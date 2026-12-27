import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { checkRewrite } from "../lib/cv/guard";
import { parseJobDescription } from "../lib/cv/jd-parser";
import { resumeToMarkdown, tailorReportMarkdown } from "../lib/cv/markdown";
import { proposedRewriter } from "../lib/cv/rewriter";
import { defaultPresets, sampleJobDescription, sampleRepository } from "../lib/cv/sample";
import { tailorResume } from "../lib/cv/tailor";
import { checkRepository } from "../lib/cv/validate";
import { main } from "./cv-tailor";

describe("checkRepository", () => {
  it("accepts the sample repository unchanged", () => {
    const check = checkRepository(sampleRepository);
    expect(check.errors).toEqual([]);
    expect(check.idsGenerated).toBe(false);
    expect(check.repository.roles.map((r) => r.bullets.length)).toEqual(sampleRepository.roles.map((r) => r.bullets.length));
  });

  it("turns strings into items with ids that don't clash with existing ones", () => {
    const check = checkRepository({
      profile: { name: "A" },
      roles: [{ title: "Dev", employer: "X", start: "2021", bullets: [{ id: "b-1", text: "One" }, "Two"] }],
      skills: ["Go"],
    });
    expect(check.errors).toEqual([]);
    expect(check.idsGenerated).toBe(true);
    expect(check.repository.roles[0].bullets.map((b) => b.id)).toEqual(["b-1", "b-2"]);
    expect(check.repository.skills[0]).toEqual({ id: "skill-1", name: "Go", lastUsed: undefined });
  });

  it("reports missing fields, duplicate ids and odd dates", () => {
    const check = checkRepository({
      profile: {},
      roles: [{ id: "r", title: "Dev", start: "Jan 2021", bullets: [] }],
      projects: [{ id: "r", name: "P" }],
    });
    expect(check.errors).toEqual(expect.arrayContaining([`"profile.name" is empty.`, `Dev: "employer" is empty.`, `The id "r" is used 2 times; ids must be unique.`]));
    expect(check.warnings.some((w) => w.includes(`"Jan 2021" isn't YYYY or YYYY-MM`))).toBe(true);
  });
});

describe("guard with repository skills", () => {
  const repo = { ...sampleRepository, skills: [...sampleRepository.skills, { id: "s-x", name: "Snowflake" }] };

  it("blocks a skill the dictionary doesn't know but the repository lists", () => {
    expect(checkRewrite("Built ETL jobs in Python.", "Built ETL jobs in Python and Snowflake.", repo)).toEqual([
      `Adds "Snowflake", which the source bullet doesn't mention`,
    ]);
  });

  it("allows it when the source already mentions it", () => {
    expect(checkRewrite("Built Snowflake ETL jobs in Python.", "Built ETL jobs in Python on Snowflake.", repo)).toEqual([]);
  });
});

describe("proposedRewriter", () => {
  const jd = parseJobDescription(sampleJobDescription);

  it("uses proposals by bullet id and still guards them", async () => {
    const resume = await tailorResume(
      sampleRepository,
      defaultPresets[0],
      jd,
      proposedRewriter({
        "b-4": "Mentored 3 junior engineers through code reviews and pair programming.",
        "b-3": "Set up CI/CD with GitHub Actions, Jest and GraphQL, bringing unit test coverage from 35% to 95%.",
      }),
    );
    const bullets = resume.roles.flatMap((r) => r.bullets);
    expect(bullets.find((b) => b.sourceId === "b-4")?.text).toBe("Mentored 3 junior engineers through code reviews and pair programming.");
    const b3 = bullets.find((b) => b.sourceId === "b-3");
    expect(b3?.changed).toBe(false);
    expect(resume.rejectedRewrites.map((r) => r.sourceId)).toEqual(["b-3"]);
    // Bullets without a proposal still get the built-in spelling alignment.
    expect(bullets.find((b) => b.sourceId === "b-1")?.text).toContain("React.js");
  });
});

describe("markdown", () => {
  it("renders the resume in the preset's section order and traces bullets in the report", async () => {
    const jd = parseJobDescription(sampleJobDescription);
    const resume = await tailorResume(sampleRepository, defaultPresets[1], jd);
    const md = resumeToMarkdown(resume);
    expect(md.startsWith("# Sample Candidate")).toBe(true);
    expect(md.indexOf("## Skills")).toBeLessThan(md.indexOf("## Experience"));
    const report = tailorReportMarkdown(resume, jd);
    expect(report).toContain("`b-1`");
    expect(report).toContain("**GraphQL** (required)");
    expect(report).toContain("  - was: Led the migration");
  });
});

describe("cli", () => {
  let dir: string;
  let out: string[];

  beforeEach(async () => {
    dir = await mkdtemp(path.join(tmpdir(), "cv-tailor-"));
    out = [];
    vi.spyOn(process.stdout, "write").mockImplementation((s) => (out.push(String(s)), true));
    vi.spyOn(process.stderr, "write").mockImplementation((s) => (out.push(String(s)), true));
  });
  afterEach(async () => {
    vi.restoreAllMocks();
    await rm(dir, { recursive: true, force: true });
  });

  const f = (name: string) => path.join(dir, name);

  it("runs example, tailor and check end to end", async () => {
    expect(await main(["example", dir, "--force"])).toBe(0);
    expect(await main(["tailor", f("career.json"), f("jd.txt"), "--out", f("out")])).toBe(0);
    const resume = await readFile(f("out/resume.md"), "utf8");
    expect(resume).toContain("React.js");
    const docx = await readFile(f("out/resume.docx"));
    expect(docx.subarray(0, 2).toString()).toBe("PK");

    // A second run refuses to overwrite.
    expect(await main(["tailor", f("career.json"), f("jd.txt"), "--out", f("out")])).toBe(1);
    expect(out.join("")).toContain("already exists");

    await writeFile(f("rw.json"), JSON.stringify({ "b-4": "Mentored 3 junior engineers.", "b-1": "Led a migration that cut load time by 60%." }));
    expect(await main(["check", f("career.json"), f("rw.json")])).toBe(2);
    expect(out.join("")).toContain(`✗ b-1: Adds or changes the number "60%"`);
  });

  it("imports a text resume into a valid career file", async () => {
    await writeFile(
      f("resume.txt"),
      ["Priya Test", "priya@example.com", "", "Experience", "Software Engineer | Demo Labs", "Jun 2019 - Present", "- Wrote Python ETL jobs", "", "Skills", "Python, PostgreSQL"].join("\n"),
    );
    expect(await main(["import", f("resume.txt"), "-o", f("career.json")])).toBe(0);
    const check = checkRepository(JSON.parse(await readFile(f("career.json"), "utf8")));
    expect(check.errors).toEqual([]);
    expect(check.idsGenerated).toBe(false);
    expect(check.repository.roles[0]).toMatchObject({ id: "role-1", title: "Software Engineer", employer: "Demo Labs", start: "2019-06" });
    expect(check.repository.roles[0].bullets).toEqual([{ id: "b-1", text: "Wrote Python ETL jobs" }]);
  });

  it("reports an unknown command", async () => {
    expect(await main(["frob"])).toBe(1);
    expect(out.join("")).toContain(`Unknown command "frob"`);
  });
});
