// Matching and tailoring: picks the best repository items for a JD within the
// preset's page limit, reports gaps without filling them, rewrites bullets
// only through the guard, and keeps a source id on every output line.

import { dateKey, formatRange, formatYearMonth } from "./dates";
import { checkRewrite } from "./guard";
import { vocabularyRewriter, type Rewriter } from "./rewriter";
import { extractSkills, sameSkill } from "./skills-dictionary";
import type {
  Bullet,
  CareerRepository,
  Evidence,
  InstructionPreset,
  ParsedJD,
  RequirementMatch,
  TailoredBullet,
  TailoredResume,
} from "./types";

const WEIGHT = { required: 3, preferred: 1 } as const;

// Rough page model: enough to keep a one-pager to one page.
export const LINES_PER_PAGE = 46;
const CHARS_PER_LINE = 100;
const MAX_BULLETS_PER_PROJECT = 2;

const STOPWORDS = new Set(
  "about above after again against their there these those which while with within without would could should other every where years using build built across ensure strong work working team teams experience including".split(
    " ",
  ),
);

function keywords(text: string): Set<string> {
  return new Set(
    text
      .toLowerCase()
      .split(/[^a-z0-9]+/)
      .filter((w) => w.length >= 5 && !STOPWORDS.has(w)),
  );
}

const lineCost = (text: string) => Math.max(1, Math.ceil(text.length / CHARS_PER_LINE));

/** Every place in the repository that shows evidence of a skill. */
export function findEvidence(repo: CareerRepository, skill: string): Evidence[] {
  const evidence: Evidence[] = [];
  for (const s of repo.skills) {
    if (sameSkill(s.name, skill)) evidence.push({ kind: "skill", itemId: s.id, label: `Skills: ${s.name}` });
  }
  for (const role of repo.roles) {
    for (const b of role.bullets) {
      if (extractSkills(b.text).some((x) => sameSkill(x, skill))) {
        evidence.push({ kind: "bullet", itemId: b.id, label: `${role.title} at ${role.employer}` });
      }
    }
  }
  for (const project of repo.projects) {
    for (const b of project.bullets) {
      if (extractSkills(b.text).some((x) => sameSkill(x, skill))) {
        evidence.push({ kind: "bullet", itemId: b.id, label: `Project: ${project.name}` });
      }
    }
  }
  return evidence;
}

export function matchRequirements(repo: CareerRepository, jd: ParsedJD): RequirementMatch[] {
  return [
    ...jd.required.map((skill) => ({ skill, importance: "required" as const, evidence: findEvidence(repo, skill) })),
    ...jd.preferred.map((skill) => ({ skill, importance: "preferred" as const, evidence: findEvidence(repo, skill) })),
  ];
}

/** 0-100: weighted share of requirements that have evidence. */
export function fitScore(matches: RequirementMatch[]): number {
  const total = matches.reduce((sum, m) => sum + WEIGHT[m.importance], 0);
  if (total === 0) return 0;
  const met = matches.reduce((sum, m) => sum + (m.evidence.length ? WEIGHT[m.importance] : 0), 0);
  return Math.round((100 * met) / total);
}

interface Candidate {
  bullet: Bullet;
  ownerKind: "role" | "project";
  ownerId: string;
  /** Position of the owner (0 = most recent role / first project). */
  ownerIndex: number;
  position: number;
  relevance: number;
  matchedSkills: string[];
  lines: number;
}

export async function tailorResume(
  repo: CareerRepository,
  preset: InstructionPreset,
  jd: ParsedJD,
  rewriter: Rewriter = vocabularyRewriter,
): Promise<TailoredResume> {
  const { format } = preset;
  const include = new Set(format.sectionOrder);
  const matches = matchRequirements(repo, jd);
  const jdSkills = [...jd.required, ...jd.preferred];
  const weightOf = (skill: string) => (jd.required.some((r) => sameSkill(r, skill)) ? WEIGHT.required : WEIGHT.preferred);
  const respWords = keywords(jd.responsibilities.join(" "));

  const roles = [...repo.roles].sort(
    (a, b) => dateKey(b.end).localeCompare(dateKey(a.end)) || dateKey(b.start, "0").localeCompare(dateKey(a.start, "0")),
  );

  function score(bullet: Bullet, ownerIndex: number, kind: "role" | "project") {
    const matched = extractSkills(bullet.text).filter((s) => jdSkills.some((j) => sameSkill(j, s)));
    const skillScore = matched.reduce((sum, s) => sum + weightOf(s), 0);
    let overlap = 0;
    for (const w of keywords(bullet.text)) if (respWords.has(w)) overlap++;
    const recency = kind === "role" ? [0.5, 0.3][ownerIndex] ?? 0.1 : 0;
    return { matched, relevance: skillScore + Math.min(1, overlap * 0.25) + recency };
  }

  const roleCandidates: Candidate[] = include.has("experience")
    ? roles.flatMap((role, ownerIndex) =>
        role.bullets.map((bullet, position) => {
          const { matched, relevance } = score(bullet, ownerIndex, "role");
          return { bullet, ownerKind: "role" as const, ownerId: role.id, ownerIndex, position, relevance, matchedSkills: matched, lines: lineCost(bullet.text) };
        }),
      )
    : [];

  // Most relevant projects first; ties keep repository order.
  const projectRank = repo.projects
    .map((p, i) => ({ p, i, rel: p.bullets.reduce((sum, b) => sum + score(b, 0, "project").relevance, 0) }))
    .sort((a, b) => b.rel - a.rel || a.i - b.i)
    .slice(0, include.has("projects") ? format.maxProjects : 0);

  const projectCandidates: Candidate[] = projectRank.flatMap(({ p }, ownerIndex) =>
    p.bullets.map((bullet, position) => {
      const { matched, relevance } = score(bullet, ownerIndex, "project");
      return { bullet, ownerKind: "project" as const, ownerId: p.id, ownerIndex, position, relevance, matchedSkills: matched, lines: lineCost(bullet.text) };
    }),
  );

  // ---- Skills (repository only, JD matches first) ----
  const skills = include.has("skills")
    ? repo.skills
        .map((s) => ({
          sourceId: s.id,
          name: s.name,
          matched: jdSkills.some((j) => sameSkill(j, s.name)),
          jdIndex: jdSkills.findIndex((j) => sameSkill(j, s.name)),
          lastUsed: dateKey(s.lastUsed, "0"),
        }))
        .sort((a, b) =>
          a.matched !== b.matched
            ? Number(b.matched) - Number(a.matched)
            : a.matched
              ? a.jdIndex - b.jdIndex
              : b.lastUsed.localeCompare(a.lastUsed),
        )
        .slice(0, format.maxSkills)
        .map(({ sourceId, name, matched }) => ({ sourceId, name, matched }))
    : [];

  const education = include.has("education")
    ? repo.education.map((e) => ({ sourceId: e.id, institution: e.institution, degree: e.degree, dates: formatRange(e.start, e.end, format.dateFormat) }))
    : [];
  const certifications = include.has("certifications")
    ? repo.certifications.map((c) => ({ sourceId: c.id, name: c.name, issuer: c.issuer, date: formatYearMonth(c.date, format.dateFormat) }))
    : [];

  // ---- Page budget ----
  const budget = format.maxPages * LINES_PER_PAGE;
  let used = 3; // name and contact lines
  if (include.has("experience") && roles.length) used += 2 + roles.length * 2;
  if (skills.length) used += 2 + lineCost(skills.map((s) => s.name).join(", "));
  if (education.length) used += 2 + education.length;
  if (certifications.length) used += 2 + certifications.length;

  const chosen = new Set<Candidate>();
  const perOwner = new Map<string, number>();
  let projectsShown = 0;

  function tryAdd(c: Candidate): boolean {
    if (chosen.has(c)) return false;
    const cap = c.ownerKind === "role" ? format.maxBulletsPerRole : MAX_BULLETS_PER_PROJECT;
    const count = perOwner.get(c.ownerId) ?? 0;
    if (count >= cap) return false;
    // A project's heading and the Projects section heading cost lines the first time.
    const extra = c.ownerKind === "project" && count === 0 ? 1 + (projectsShown === 0 ? 2 : 0) : 0;
    if (used + c.lines + extra > budget) return false;
    used += c.lines + extra;
    if (extra) projectsShown++;
    chosen.add(c);
    perOwner.set(c.ownerId, count + 1);
    return true;
  }

  const byRelevance = (a: Candidate, b: Candidate) =>
    b.relevance - a.relevance || a.ownerIndex - b.ownerIndex || a.position - b.position;

  // Pass 1: the best bullet of every role, most recent role first.
  for (const role of roles) {
    const best = roleCandidates.filter((c) => c.ownerId === role.id).sort(byRelevance)[0];
    if (best) tryAdd(best);
  }
  // Pass 2: everything else by relevance until the page budget runs out.
  for (const c of [...roleCandidates, ...projectCandidates].sort(byRelevance)) tryAdd(c);

  // ---- Rewrite chosen bullets, through the guard ----
  const ctx = { jdSkills, terms: jd.terms, preset };
  const rejectedRewrites: TailoredResume["rejectedRewrites"] = [];

  async function render(c: Candidate): Promise<TailoredBullet> {
    const source = c.bullet.text;
    const result = await rewriter.rewrite(source, { ...ctx, sourceId: c.bullet.id });
    let text = source;
    let changes: string[] = [];
    if (result.text !== source) {
      const reasons = checkRewrite(source, result.text, repo);
      if (reasons.length) rejectedRewrites.push({ sourceId: c.bullet.id, attempted: result.text, reasons });
      else {
        text = result.text;
        changes = result.changes;
      }
    }
    return { sourceId: c.bullet.id, sourceText: source, text, changed: text !== source, matchedSkills: c.matchedSkills, changes };
  }

  async function bulletsFor(ownerId: string) {
    const picked = [...chosen].filter((c) => c.ownerId === ownerId).sort(byRelevance);
    return Promise.all(picked.map(render));
  }

  const tailoredRoles = include.has("experience")
    ? await Promise.all(
        roles.map(async (role) => {
          const bullets = await bulletsFor(role.id);
          return {
            sourceId: role.id,
            employer: role.employer,
            title: role.title,
            location: role.location,
            dates: formatRange(role.start, role.end, format.dateFormat),
            bullets,
            omittedBullets: role.bullets.length - bullets.length,
          };
        }),
      )
    : [];

  const tailoredProjects = (
    await Promise.all(
      projectRank.map(async ({ p }) => ({ sourceId: p.id, name: p.name, url: p.url, bullets: await bulletsFor(p.id) })),
    )
  ).filter((p) => p.bullets.length > 0);

  return {
    profile: repo.profile,
    sectionOrder: format.sectionOrder,
    roles: tailoredRoles,
    projects: tailoredProjects,
    skills,
    education,
    certifications,
    score: fitScore(matches),
    matches,
    gaps: matches.filter((m) => m.evidence.length === 0),
    estimatedPages: Math.max(1, Math.ceil(used / LINES_PER_PAGE)),
    rejectedRewrites,
  };
}
