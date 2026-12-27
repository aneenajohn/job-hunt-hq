// Checks a career repository that came from a file (hand-written, imported or
// produced by an agent) and fills in what can be filled safely: missing ids and
// empty lists. Bullets and skills may be written as plain strings.

import type { CareerRepository, Certification, Education, Project, Role, Skill } from "./types";

export interface RepositoryCheck {
  repository: CareerRepository;
  errors: string[];
  warnings: string[];
  /** True when ids were generated, so the file should be saved before rewrites refer to them. */
  idsGenerated: boolean;
}

const YEAR_MONTH = /^\d{4}(-(0[1-9]|1[0-2]))?$/;

type Loose = Record<string, unknown>;

const isObject = (v: unknown): v is Loose => typeof v === "object" && v !== null && !Array.isArray(v);
const str = (v: unknown) => (typeof v === "string" ? v.trim() : undefined);

export function checkRepository(input: unknown): RepositoryCheck {
  const errors: string[] = [];
  const warnings: string[] = [];
  const used = new Set<string>();
  let idsGenerated = false;
  const counters: Record<string, number> = {};

  const nextId = (prefix: string) => {
    let id: string;
    do id = `${prefix}-${(counters[prefix] = (counters[prefix] ?? 0) + 1)}`;
    while (used.has(id));
    used.add(id);
    idsGenerated = true;
    return id;
  };

  // Ids are collected first so generated ones never collide with written ones.
  const seen = new Map<string, number>();
  const collect = (v: unknown) => {
    if (!isObject(v)) return;
    const id = str(v.id);
    if (id) seen.set(id, (seen.get(id) ?? 0) + 1);
  };

  if (!isObject(input)) {
    return { repository: emptyRepo(), errors: ["The career file must be a JSON object."], warnings, idsGenerated };
  }

  const list = (key: string): unknown[] => {
    const v = input[key];
    if (v === undefined) return [];
    if (!Array.isArray(v)) {
      errors.push(`"${key}" must be a list.`);
      return [];
    }
    return v;
  };

  const rawRoles = list("roles");
  const rawProjects = list("projects");
  for (const r of [...rawRoles, ...rawProjects]) {
    collect(r);
    if (isObject(r) && Array.isArray(r.bullets)) r.bullets.forEach(collect);
  }
  for (const key of ["skills", "education", "certifications"]) list(key).forEach(collect);
  for (const [id, count] of seen) {
    used.add(id);
    if (count > 1) errors.push(`The id "${id}" is used ${count} times; ids must be unique.`);
  }

  const idOf = (v: Loose, prefix: string) => str(v.id) || nextId(prefix);

  const date = (v: unknown, where: string) => {
    const d = str(v);
    if (d === undefined || d === "") return undefined;
    if (!YEAR_MONTH.test(d)) warnings.push(`${where}: "${d}" isn't YYYY or YYYY-MM, so it may sort or print wrongly.`);
    return d;
  };

  const bullets = (v: unknown, where: string) => {
    if (v === undefined) return [];
    if (!Array.isArray(v)) {
      errors.push(`${where}: "bullets" must be a list.`);
      return [];
    }
    return v.flatMap((b, i) => {
      if (typeof b === "string") return b.trim() ? [{ id: nextId("b"), text: b.trim() }] : [];
      if (isObject(b) && str(b.text)) return [{ id: idOf(b, "b"), text: str(b.text)! }];
      errors.push(`${where}: bullet ${i + 1} has no text.`);
      return [];
    });
  };

  // ---- Profile ----
  const p = isObject(input.profile) ? input.profile : {};
  if (!isObject(input.profile)) errors.push(`"profile" is missing.`);
  const links = Array.isArray(p.links) ? p.links.map(str).filter((l): l is string => !!l) : undefined;
  const profile = {
    name: str(p.name) ?? "",
    headline: str(p.headline) || undefined,
    email: str(p.email) || undefined,
    phone: str(p.phone) || undefined,
    location: str(p.location) || undefined,
    links: links?.length ? links : undefined,
  };
  if (!profile.name) errors.push(`"profile.name" is empty.`);

  // ---- Roles ----
  const roles: Role[] = rawRoles.flatMap((r, i) => {
    const where = `Role ${i + 1}`;
    if (!isObject(r)) {
      errors.push(`${where} isn't an object.`);
      return [];
    }
    const employer = str(r.employer) ?? "";
    const title = str(r.title) ?? "";
    const label = [title, employer].filter(Boolean).join(" at ") || where;
    if (!employer) errors.push(`${label}: "employer" is empty.`);
    if (!title) errors.push(`${label}: "title" is empty.`);
    const start = date(r.start, label);
    if (!start) warnings.push(`${label}: no start date.`);
    const role: Role = {
      id: idOf(r, "role"),
      employer,
      title,
      location: str(r.location) || undefined,
      start: start ?? "",
      end: date(r.end, label),
      bullets: bullets(r.bullets, label),
    };
    if (!role.bullets.length) warnings.push(`${label}: no bullets, so the role will show only its title.`);
    return [role];
  });

  // ---- Projects ----
  const projects: Project[] = rawProjects.flatMap((r, i) => {
    if (!isObject(r) || !str(r.name)) {
      errors.push(`Project ${i + 1} has no name.`);
      return [];
    }
    return [{ id: idOf(r, "project"), name: str(r.name)!, url: str(r.url) || undefined, bullets: bullets(r.bullets, `Project ${str(r.name)}`) }];
  });

  // ---- Skills, education, certifications ----
  const skills: Skill[] = list("skills").flatMap((s, i) => {
    if (typeof s === "string") return s.trim() ? [{ id: nextId("skill"), name: s.trim() }] : [];
    if (isObject(s) && str(s.name)) return [{ id: idOf(s, "skill"), name: str(s.name)!, lastUsed: date(s.lastUsed, `Skill ${str(s.name)}`) }];
    errors.push(`Skill ${i + 1} has no name.`);
    return [];
  });

  const education: Education[] = list("education").flatMap((e, i) => {
    if (!isObject(e) || !(str(e.institution) || str(e.degree))) {
      errors.push(`Education ${i + 1} needs an institution or a degree.`);
      return [];
    }
    const where = `Education ${str(e.institution) ?? i + 1}`;
    return [{ id: idOf(e, "edu"), institution: str(e.institution) ?? "", degree: str(e.degree) ?? "", start: date(e.start, where), end: date(e.end, where) }];
  });

  const certifications: Certification[] = list("certifications").flatMap((c, i) => {
    if (!isObject(c) || !str(c.name)) {
      errors.push(`Certification ${i + 1} has no name.`);
      return [];
    }
    return [{ id: idOf(c, "cert"), name: str(c.name)!, issuer: str(c.issuer) || undefined, date: date(c.date, `Certification ${str(c.name)}`) }];
  });

  if (!roles.length && !projects.length) errors.push("The file has no roles or projects, so there is nothing to tailor.");

  return { repository: { profile, roles, projects, skills, education, certifications }, errors, warnings, idsGenerated };
}

function emptyRepo(): CareerRepository {
  return { profile: { name: "" }, roles: [], projects: [], skills: [], education: [], certifications: [] };
}
