// Plain-text renderings of the pipeline's output, for the CLI and agent skill:
// the resume itself, a fit report, and a tailoring report that traces every
// line back to the repository.

import { HARD_RULES, type ParsedJD, type RequirementMatch, type SectionKey, type TailoredBullet, type TailoredResume } from "./types";

const SENIORITY: Record<ParsedJD["seniority"], string> = {
  intern: "Intern",
  junior: "Junior",
  mid: "Mid-level",
  senior: "Senior",
  lead: "Lead / Staff",
  unknown: "Not stated",
};

export function resumeToMarkdown(resume: TailoredResume): string {
  const { profile } = resume;
  const contact = [profile.email, profile.phone, profile.location, ...(profile.links ?? [])].filter(Boolean).join(" · ");
  const head = [`# ${profile.name}`, profile.headline, contact].filter(Boolean).join("\n\n");

  const sections: Record<SectionKey, string> = {
    experience: resume.roles.length
      ? "## Experience\n\n" +
        resume.roles
          .map((r) => [`**${r.title}, ${r.employer}${r.location ? `, ${r.location}` : ""}** · ${r.dates}`, ...r.bullets.map((b) => `- ${b.text}`)].join("\n"))
          .join("\n\n")
      : "",
    projects: resume.projects.length
      ? "## Projects\n\n" +
        resume.projects.map((p) => [`**${p.name}**${p.url ? ` · ${p.url}` : ""}`, ...p.bullets.map((b) => `- ${b.text}`)].join("\n")).join("\n\n")
      : "",
    skills: resume.skills.length ? `## Skills\n\n${resume.skills.map((s) => s.name).join(", ")}` : "",
    education: resume.education.length
      ? "## Education\n\n" + resume.education.map((e) => `- ${[e.degree, e.institution].filter(Boolean).join(", ")}${e.dates ? ` · ${e.dates}` : ""}`).join("\n")
      : "",
    certifications: resume.certifications.length
      ? "## Certifications\n\n" +
        resume.certifications.map((c) => `- ${c.name}${c.issuer ? `, ${c.issuer}` : ""}${c.date ? ` · ${c.date}` : ""}`).join("\n")
      : "",
  };

  return [head, ...resume.sectionOrder.map((k) => sections[k])].filter(Boolean).join("\n\n") + "\n";
}

function requirementRows(matches: RequirementMatch[]): string {
  if (!matches.length) return "_The job description lists no skills this tool recognises. Read it yourself before relying on the score._";
  const rows = matches.map((m) => {
    const evidence = m.evidence.length ? m.evidence.map((e) => `${e.label} (\`${e.itemId}\`)`).join("; ") : "**No evidence: gap**";
    return `| ${m.skill} | ${m.importance} | ${evidence} |`;
  });
  return ["| Skill | Importance | Evidence in your history |", "| --- | --- | --- |", ...rows].join("\n");
}

function gapList(gaps: RequirementMatch[]): string {
  if (!gaps.length) return "None. Every listed skill has evidence in your history.";
  return [
    ...gaps.map((g) => `- **${g.skill}** (${g.importance})`),
    "",
    "These were not added to the resume. If you do have this experience, add it to your career file with a real bullet, then tailor again.",
  ].join("\n");
}

export function fitReportMarkdown(jd: ParsedJD, matches: RequirementMatch[], score: number): string {
  return [
    `# Fit report: ${jd.title ?? "Job description"}`,
    `**Fit score: ${score}/100** (required skills count 3×, preferred 1×) · Seniority: ${SENIORITY[jd.seniority]}`,
    "## Requirements",
    requirementRows(matches),
    "## Gaps",
    gapList(matches.filter((m) => !m.evidence.length)),
    jd.responsibilities.length ? "## Responsibilities in the JD\n\n" + jd.responsibilities.map((r) => `- ${r}`).join("\n") : "",
  ]
    .filter(Boolean)
    .join("\n\n") + "\n";
}

function bulletLine(b: TailoredBullet): string {
  const tags = [b.matchedSkills.length ? `matches ${b.matchedSkills.join(", ")}` : "", ...b.changes].filter(Boolean);
  const lines = [`- \`${b.sourceId}\` ${b.text}${tags.length ? ` _(${tags.join("; ")})_` : ""}`];
  if (b.changed) lines.push(`  - was: ${b.sourceText}`);
  return lines.join("\n");
}

export function tailorReportMarkdown(resume: TailoredResume, jd: ParsedJD, notes: string[] = []): string {
  const used = [
    ...resume.roles.map((r) =>
      [`### ${r.title} at ${r.employer}`, ...(r.bullets.length ? r.bullets.map(bulletLine) : ["_No bullets fit the page budget._"]), r.omittedBullets ? `_${r.omittedBullets} bullet(s) left out._` : ""]
        .filter(Boolean)
        .join("\n"),
    ),
    ...resume.projects.map((p) => [`### Project: ${p.name}`, ...p.bullets.map(bulletLine)].join("\n")),
  ].join("\n\n");

  const blocked = resume.rejectedRewrites.length
    ? resume.rejectedRewrites.map((r) => `- \`${r.sourceId}\` tried: "${r.attempted}"\n  - ${r.reasons.join("\n  - ")}`).join("\n") +
      "\n\nThe original bullet was used instead."
    : "None.";

  return [
    `# Tailoring report: ${jd.title ?? "Job description"}`,
    `**Fit score: ${resume.score}/100** · Seniority: ${SENIORITY[jd.seniority]} · Estimated length: ${resume.estimatedPages} page(s)`,
    notes.length ? notes.map((n) => `> ${n}`).join("\n") : "",
    "## Requirements",
    requirementRows(resume.matches),
    "## Gaps (not added to the resume)",
    gapList(resume.gaps),
    "## Bullets used",
    "Each line shows its id in your career file. Rewrite any of them by id, and the guard will check the new text.",
    used || "_None._",
    "## Blocked rewrites",
    blocked,
    "## Rules every rewrite must pass",
    HARD_RULES.map((r) => `- ${r}`).join("\n"),
  ]
    .filter(Boolean)
    .join("\n\n") + "\n";
}
