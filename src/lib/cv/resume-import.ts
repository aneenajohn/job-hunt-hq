// Turns a pasted plain-text resume into proposed repository items.
// Nothing goes into the repository until the user approves each item,
// because these heuristics will sometimes guess wrong.

import { parseYearMonth } from "./dates";
import { canonicalSkill, sameSkill } from "./skills-dictionary";
import type { CareerRepository, Certification, Education, Profile, Project, Role, Skill } from "./types";

export type ImportCandidate =
  | { id: string; kind: "profile"; data: Profile }
  | { id: string; kind: "role"; data: Role }
  | { id: string; kind: "project"; data: Project }
  | { id: string; kind: "skill"; data: Skill }
  | { id: string; kind: "education"; data: Education }
  | { id: string; kind: "certification"; data: Certification };

type Section = "header" | "experience" | "projects" | "skills" | "education" | "certifications" | "other";

const SECTION_HEADINGS: [Section, RegExp][] = [
  ["experience", /^(work |professional |employment )?(experience|history)$|^employment$|^work$/i],
  ["projects", /^(personal |side |key )?projects$/i],
  ["skills", /^(technical |core |key )?(skills|competencies)( & tools| and tools)?$|^tech(nical)? stack$/i],
  ["education", /^education( & training)?$|^academics?$/i],
  ["certifications", /^(certifications?|certificates|licen[cs]es( & certifications)?)$/i],
  ["other", /^(summary|profile|objective|about me|interests|hobbies|languages|references|achievements|awards)$/i],
];

const BULLET = /^\s*(?:[-*•▪●◦·]|\d+[.)])\s+/;
const MONTH = "(?:jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)[a-z]*\\.?";
const DATE = `(?:${MONTH}\\s+\\d{4}|\\d{1,2}/\\d{4}|\\d{4})`;
const RANGE = new RegExp(`(${DATE})\\s*(?:-|–|—|to)\\s*(${DATE}|present|current|now|till date|ongoing)`, "i");
const SINGLE_DATE = new RegExp(DATE, "i");

function sectionOf(line: string): Section | undefined {
  const t = line.trim().replace(/[:\s]+$/, "");
  if (!t || t.length > 40) return undefined;
  for (const [section, re] of SECTION_HEADINGS) if (re.test(t)) return section;
  return undefined;
}

function splitTitleEmployer(header: string): { title: string; employer: string; location?: string } {
  const parts = header
    .split(/\s+(?:at|@)\s+|\s*[|,–—]\s*|\s+-\s+/)
    .map((p) => p.trim())
    .filter(Boolean);
  return { title: parts[0] ?? "", employer: parts[1] ?? "", location: parts[2] };
}

export function parseResumeText(text: string, newId: () => string): ImportCandidate[] {
  const lines = text.split(/\r?\n/).map((l) => l.replace(/\s+$/, ""));
  const out: ImportCandidate[] = [];

  const profile: Profile = { name: "" };
  let section: Section = "header";
  let role: Role | undefined;
  let project: Project | undefined;
  let lastBullet: { text: string } | undefined;
  let pendingHeader: string | undefined;

  const flush = () => {
    if (role) out.push({ id: newId(), kind: "role", data: role });
    if (project) out.push({ id: newId(), kind: "project", data: project });
    role = undefined;
    project = undefined;
    lastBullet = undefined;
    pendingHeader = undefined;
  };

  for (const raw of lines) {
    const line = raw.trim();
    if (!line) continue;

    const next = sectionOf(line);
    if (next) {
      flush();
      section = next;
      continue;
    }

    if (section === "header") {
      const email = line.match(/[\w.+-]+@[\w-]+\.[\w.]+/);
      const phone = line.match(/\+?\d[\d\s-]{8,}\d/);
      const links = line.match(/(https?:\/\/\S+|(?:www\.)?(?:linkedin|github)\.com\/\S+)/gi);
      if (email) profile.email ??= email[0];
      if (phone) profile.phone ??= phone[0].trim();
      if (links) profile.links = [...(profile.links ?? []), ...links];
      if (!profile.name && !email && !phone && !links && line.length <= 50) profile.name = line;
      else if (profile.name && !profile.headline && !email && !phone && !links && line.length <= 120) profile.headline = line;
      continue;
    }

    const isBullet = BULLET.test(raw);
    const content = line.replace(BULLET, "").trim();

    if (section === "experience") {
      const range = content.match(RANGE);
      if (!isBullet && range) {
        // "Title, Employer  Jan 2020 – Present" or a date line under a header line.
        const pending = pendingHeader;
        flush();
        const header = content.replace(range[0], "").replace(/[\s|,–—-]+$/, "").trim() || pending || "";
        const { title, employer, location } = splitTitleEmployer(header);
        const end = /present|current|now|till date|ongoing/i.test(range[2]) ? undefined : parseYearMonth(range[2]);
        role = { id: newId(), title, employer, location, start: parseYearMonth(range[1]) ?? "", end, bullets: [] };
        continue;
      }
      if (isBullet && role) {
        lastBullet = { text: content };
        role.bullets.push({ id: newId(), text: content });
        continue;
      }
      if (!isBullet && role && lastBullet && (/^\s/.test(raw) || /^[a-z]/.test(content))) {
        // Wrapped bullet line: indented, or carries on mid-sentence.
        const b = role.bullets[role.bullets.length - 1];
        b.text = `${b.text} ${content}`;
        continue;
      }
      if (!isBullet) {
        // A header line whose dates come on the next line, or a second header line.
        if (role && role.bullets.length === 0 && !role.employer) {
          role.employer = content;
          continue;
        }
        flush();
        pendingHeader = content;
      }
      continue;
    }

    if (section === "projects") {
      if (!isBullet) {
        flush();
        const url = content.match(/https?:\/\/\S+/)?.[0];
        project = { id: newId(), name: content.replace(url ?? "", "").replace(/[\s|–—-]+$/, "").trim(), url, bullets: [] };
        continue;
      }
      if (project) project.bullets.push({ id: newId(), text: content });
      continue;
    }

    if (section === "skills") {
      const body = content.includes(":") ? content.slice(content.indexOf(":") + 1) : content;
      for (const piece of body.split(/[,;|•·]|\s{2,}/)) {
        const name = piece.trim();
        if (name && name.length <= 40) out.push({ id: newId(), kind: "skill", data: { id: newId(), name: canonicalSkill(name) } });
      }
      continue;
    }

    if (section === "education") {
      const range = content.match(RANGE);
      const single = range ? undefined : content.match(SINGLE_DATE);
      const rest = content.replace(range?.[0] ?? single?.[0] ?? "", "").replace(/[\s|,–—-]+$/, "").trim();
      const [degree, institution] = rest.split(/\s*[|,–—]\s*|\s+-\s+|\s+at\s+/);
      out.push({
        id: newId(),
        kind: "education",
        data: {
          id: newId(),
          degree: degree ?? rest,
          institution: institution ?? "",
          start: range ? parseYearMonth(range[1]) : undefined,
          end: range ? parseYearMonth(range[2]) : single ? parseYearMonth(single[0]) : undefined,
        },
      });
      continue;
    }

    if (section === "certifications") {
      const date = content.match(SINGLE_DATE)?.[0];
      const rest = content.replace(date ?? "", "").replace(/[\s|,–—()-]+$/, "").trim();
      const [name, issuer] = rest.split(/\s*[|,–—]\s*|\s+-\s+/);
      out.push({ id: newId(), kind: "certification", data: { id: newId(), name: name ?? rest, issuer, date: date ? parseYearMonth(date) : undefined } });
    }
  }
  flush();

  if (profile.name || profile.email) out.unshift({ id: newId(), kind: "profile", data: profile });

  // De-duplicate skills by name.
  const seen = new Set<string>();
  return out.filter((c) => {
    if (c.kind !== "skill") return true;
    const key = c.data.name.toLowerCase();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

/** Adds approved items to the repository. Skills already present are skipped. */
export function mergeCandidates(repo: CareerRepository, items: ImportCandidate[]): CareerRepository {
  const next = structuredClone(repo);
  for (const c of items) {
    if (c.kind === "profile") {
      const filled = Object.fromEntries(Object.entries(c.data).filter(([, v]) => (Array.isArray(v) ? v.length : v)));
      next.profile = { ...next.profile, ...filled };
    }
    if (c.kind === "role") next.roles.push(c.data);
    if (c.kind === "project") next.projects.push(c.data);
    if (c.kind === "skill" && !next.skills.some((s) => sameSkill(s.name, c.data.name))) next.skills.push(c.data);
    if (c.kind === "education") next.education.push(c.data);
    if (c.kind === "certification") next.certifications.push(c.data);
  }
  return next;
}
