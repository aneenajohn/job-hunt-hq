import { describe, expect, it } from "vitest";
import { formatRange, formatYearMonth, parseYearMonth } from "./dates";
import { diffWords } from "./diff";
import { checkRewrite } from "./guard";
import { parseJobDescription } from "./jd-parser";
import { parseResumeText } from "./resume-import";
import type { Rewriter } from "./rewriter";
import { vocabularyRewriter } from "./rewriter";
import { defaultPresets, sampleRepository } from "./sample";
import { canonicalSkill, extractSkills } from "./skills-dictionary";
import { LINES_PER_PAGE, tailorResume } from "./tailor";
import type { ParsedJD } from "./types";

const onePage = defaultPresets[0];

const JD = `Senior Frontend Engineer
About us
We are a fintech company in Bengaluru building payments for small businesses.

What you'll do
- Build and own customer-facing features in React.js and TypeScript
- Improve web performance and accessibility across the product
- Mentor junior engineers

Requirements
- 5+ years of experience with JavaScript and React.js
- Strong TypeScript skills
- Experience with GraphQL
- Unit testing with Jest

Nice to have
- Next.js
- Kubernetes
`;

describe("skills dictionary", () => {
  it("finds skills by alias and keeps everyday words out", () => {
    expect(extractSkills("Built it in ReactJS with node.js and REST APIs")).toEqual(["React", "Node.js", "REST APIs"]);
    expect(extractSkills("I like to go for a rest and swift walks")).toEqual([]);
    expect(extractSkills("Services in Go and Rust")).toEqual(["Go", "Rust"]);
    expect(extractSkills("React Native and React")).toEqual(["React Native", "React"]);
  });

  it("canonicalises names", () => {
    expect(canonicalSkill("reactjs")).toBe("React");
    expect(canonicalSkill("k8s")).toBe("Kubernetes");
    expect(canonicalSkill("Underwater basket weaving")).toBe("Underwater basket weaving");
  });
});

describe("parseJobDescription", () => {
  const jd = parseJobDescription(JD);

  it("splits required and preferred skills", () => {
    expect(jd.required).toEqual(expect.arrayContaining(["React", "TypeScript", "JavaScript", "GraphQL", "Jest"]));
    expect(jd.preferred).toEqual(["Next.js", "Kubernetes"]);
  });

  it("reads title, seniority, responsibilities and the JD's spelling", () => {
    expect(jd.title).toBe("Senior Frontend Engineer");
    expect(jd.seniority).toBe("senior");
    expect(jd.responsibilities).toHaveLength(3);
    expect(jd.terms.React).toBe("React.js");
  });

  it("ignores the about-us section", () => {
    expect(parseJobDescription("About us\nWe use Kafka internally.\n\nRequirements\n- Python").required).toEqual(["Python"]);
  });
});

describe("guard", () => {
  it("allows a spelling change of a skill already in the bullet", () => {
    expect(checkRewrite("Built UI in ReactJS", "Built UI in React.js", sampleRepository)).toEqual([]);
  });

  it("rejects new numbers, new skills and other employers", () => {
    expect(checkRewrite("Cut load time by 40%", "Cut load time by 60%", sampleRepository)).toEqual(['Adds or changes the number "60%"']);
    expect(checkRewrite("Built UI in React", "Built UI in React and GraphQL", sampleRepository)[0]).toMatch(/GraphQL/);
    expect(checkRewrite("Built the dashboard", "Built the dashboard at Fintrail Systems", sampleRepository)[0]).toMatch(/employer/);
  });
});

describe("vocabularyRewriter", () => {
  it("uses the JD's spelling only for skills the bullet already shows", async () => {
    const result = await vocabularyRewriter.rewrite("Moved from AngularJS to ReactJS", {
      jdSkills: ["React"],
      terms: { React: "React.js" },
      preset: onePage,
    });
    expect(result.text).toBe("Moved from AngularJS to React.js");
    expect(result.changes).toHaveLength(1);
  });

  it("never swaps in a different word for the same skill", async () => {
    const result = await vocabularyRewriter.rewrite("Met WCAG 2.1 AA and ran on k8s", {
      jdSkills: ["Accessibility", "Kubernetes"],
      terms: { Accessibility: "accessibility", Kubernetes: "Kubernetes" },
      preset: onePage,
    });
    expect(result.text).toBe("Met WCAG 2.1 AA and ran on k8s");
    expect(result.changes).toEqual([]);
  });
});

describe("tailorResume", () => {
  const jd = parseJobDescription(JD);

  it("scores the fit and reports gaps without filling them", async () => {
    const r = await tailorResume(sampleRepository, onePage, jd);
    const gapSkills = r.gaps.map((g) => g.skill);
    expect(gapSkills).toEqual(expect.arrayContaining(["GraphQL", "Kubernetes"]));
    expect(r.score).toBeGreaterThan(0);
    expect(r.score).toBeLessThan(100);
    const allText = JSON.stringify(r.roles) + JSON.stringify(r.skills);
    expect(allText).not.toMatch(/GraphQL|Kubernetes/);
  });

  it("traces every bullet to a repository bullet and respects per-role limits", async () => {
    const r = await tailorResume(sampleRepository, onePage, jd);
    const sourceIds = new Set(
      [...sampleRepository.roles, ...sampleRepository.projects].flatMap((x) => x.bullets.map((b) => b.id)),
    );
    for (const role of r.roles) {
      expect(role.bullets.length).toBeLessThanOrEqual(onePage.format.maxBulletsPerRole);
      for (const b of role.bullets) expect(sourceIds.has(b.sourceId)).toBe(true);
    }
    expect(r.estimatedPages).toBe(1);
  });

  it("ranks React and TypeScript evidence first and aligns vocabulary", async () => {
    const r = await tailorResume(sampleRepository, onePage, jd);
    const first = r.roles[0].bullets[0];
    expect(first.sourceId).toBe("b-1");
    expect(first.text).toContain("React.js");
    expect(first.changed).toBe(true);
  });

  it("puts JD-matched skills first and only uses repository skills", async () => {
    const r = await tailorResume(sampleRepository, onePage, jd);
    const repoSkills = new Set(sampleRepository.skills.map((s) => s.id));
    expect(r.skills.every((s) => repoSkills.has(s.sourceId))).toBe(true);
    expect(r.skills[0].matched).toBe(true);
    expect(r.skills.slice(0, 5).map((s) => s.name)).toEqual(["React", "TypeScript", "JavaScript", "Jest", "Next.js"]);
  });

  it("throws away a rewrite that breaks a hard rule", async () => {
    const liar: Rewriter = {
      name: "liar",
      rewrite: async (text) => ({ text: `${text} Also used GraphQL at scale for 10 teams.`, changes: ["made things up"] }),
    };
    const r = await tailorResume(sampleRepository, onePage, jd, liar);
    expect(r.roles.flatMap((x) => x.bullets).every((b) => !b.changed)).toBe(true);
    expect(r.rejectedRewrites.length).toBeGreaterThan(0);
  });

  it("keeps a long repository to the page limit", async () => {
    const long = structuredClone(sampleRepository);
    for (let i = 0; i < 40; i++) {
      long.roles[0].bullets.push({ id: `x-${i}`, text: `Shipped React and TypeScript feature number ${i} `.repeat(4) });
    }
    const preset = { ...onePage, format: { ...onePage.format, maxBulletsPerRole: 50 } };
    const r = await tailorResume(long, preset, jd);
    expect(r.estimatedPages).toBe(1);
    expect(r.roles[0].omittedBullets).toBeGreaterThan(0);
    expect(LINES_PER_PAGE).toBeGreaterThan(0);
  });

  it("drops sections that the preset leaves out", async () => {
    const preset = { ...onePage, format: { ...onePage.format, sectionOrder: ["experience" as const] } };
    const r = await tailorResume(sampleRepository, preset, jd);
    expect(r.skills).toEqual([]);
    expect(r.projects).toEqual([]);
    expect(r.education).toEqual([]);
  });

  it("handles a JD with no recognised skills", async () => {
    const empty: ParsedJD = { seniority: "unknown", required: [], preferred: [], responsibilities: [], terms: {} };
    const r = await tailorResume(sampleRepository, onePage, empty);
    expect(r.score).toBe(0);
    expect(r.gaps).toEqual([]);
    expect(r.roles[0].bullets.length).toBeGreaterThan(0);
  });
});

describe("parseResumeText", () => {
  const text = `Priya Sharma
Backend Engineer
priya@example.com | +91 98765 43210 | github.com/priya

Experience
Software Engineer, Acme Corp  Jan 2021 – Present
- Built payment APIs in Go and PostgreSQL
- Reduced p99 latency by 30%
  across all services
Intern | Beta Labs
Jun 2020 - Dec 2020
• Wrote Python scripts for data cleanup

Projects
Chat App https://github.com/priya/chat
- Realtime chat with WebSockets

Skills
Languages: Go, Python, golang
Tools: Docker, k8s

Education
B.E. Computer Science, Anna University, 2016 - 2020

Certifications
CKA - CNCF (2023)
`;
  let n = 0;
  const items = parseResumeText(text, () => `id${++n}`);

  it("extracts the profile", () => {
    const profile = items.find((i) => i.kind === "profile");
    expect(profile?.data).toMatchObject({ name: "Priya Sharma", headline: "Backend Engineer", email: "priya@example.com" });
  });

  it("extracts roles with dates and bullets, joining wrapped lines", () => {
    const roles = items.filter((i) => i.kind === "role").map((i) => i.data as import("./types").Role);
    expect(roles).toHaveLength(2);
    expect(roles[0]).toMatchObject({ title: "Software Engineer", employer: "Acme Corp", start: "2021-01", end: undefined });
    expect(roles[0].bullets[1].text).toBe("Reduced p99 latency by 30% across all services");
    expect(roles[1]).toMatchObject({ title: "Intern", employer: "Beta Labs", start: "2020-06", end: "2020-12" });
  });

  it("extracts projects, de-duplicated canonical skills, education and certifications", () => {
    expect(items.find((i) => i.kind === "project")?.data).toMatchObject({ name: "Chat App", url: "https://github.com/priya/chat" });
    expect(items.filter((i) => i.kind === "skill").map((i) => (i.data as { name: string }).name)).toEqual([
      "Go",
      "Python",
      "Docker",
      "Kubernetes",
    ]);
    expect(items.find((i) => i.kind === "education")?.data).toMatchObject({ start: "2016", end: "2020" });
    expect(items.find((i) => i.kind === "certification")?.data).toMatchObject({ name: "CKA", issuer: "CNCF", date: "2023" });
  });
});

describe("dates and diff", () => {
  it("formats and parses dates", () => {
    expect(formatYearMonth("2021-03", "MMM YYYY")).toBe("Mar 2021");
    expect(formatYearMonth("2021-03", "MM/YYYY")).toBe("03/2021");
    expect(formatRange("2021-03", undefined, "YYYY")).toBe("2021 – Present");
    expect(parseYearMonth("September 2019")).toBe("2019-09");
    expect(parseYearMonth("7/2020")).toBe("2020-07");
  });

  it("diffs words", () => {
    expect(diffWords("used ReactJS daily", "used React.js daily")).toEqual([
      { type: "same", text: "used " },
      { type: "removed", text: "ReactJS" },
      { type: "added", text: "React.js" },
      { type: "same", text: " daily" },
    ]);
  });
});
