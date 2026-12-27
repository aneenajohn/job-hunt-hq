// CV tailoring domain types.
//
// Pipeline: career repository -> instruction preset -> job description -> tailored resume.
// The resume is always generated from the repository and never edited directly,
// so every output line can be traced back to a repository item.

/** "YYYY-MM" or "YYYY". */
export type YearMonth = string;

// ---------- 1. Career repository ----------

export interface Bullet {
  id: string;
  text: string;
}

export interface Role {
  id: string;
  employer: string;
  title: string;
  location?: string;
  start: YearMonth;
  /** Omit for a current role. */
  end?: YearMonth;
  bullets: Bullet[];
}

export interface Project {
  id: string;
  name: string;
  url?: string;
  bullets: Bullet[];
}

export interface Skill {
  id: string;
  name: string;
  /** Last year (or year-month) you used it. Drives recency ranking. */
  lastUsed?: YearMonth;
}

export interface Education {
  id: string;
  institution: string;
  degree: string;
  start?: YearMonth;
  end?: YearMonth;
}

export interface Certification {
  id: string;
  name: string;
  issuer?: string;
  date?: YearMonth;
}

export interface Profile {
  name: string;
  headline?: string;
  email?: string;
  phone?: string;
  location?: string;
  links?: string[];
}

export interface CareerRepository {
  profile: Profile;
  roles: Role[];
  projects: Project[];
  skills: Skill[];
  education: Education[];
  certifications: Certification[];
}

// ---------- 2. AI instructions ----------

export const SECTION_KEYS = ["experience", "projects", "skills", "education", "certifications"] as const;
export type SectionKey = (typeof SECTION_KEYS)[number];

export const SECTION_LABELS: Record<SectionKey, string> = {
  experience: "Experience",
  projects: "Projects",
  skills: "Skills",
  education: "Education",
  certifications: "Certifications",
};

export type DateFormat = "MMM YYYY" | "MM/YYYY" | "YYYY";
export type Tone = "concise" | "impact" | "technical";

export interface InstructionPreset {
  id: string;
  name: string;
  format: {
    maxPages: 1 | 2;
    maxBulletsPerRole: number;
    maxProjects: number;
    maxSkills: number;
    sectionOrder: SectionKey[];
    dateFormat: DateFormat;
  };
  tone: Tone;
  dos: string[];
  donts: string[];
}

/** Always applied, whatever the preset says. Enforced by guard.ts. */
export const HARD_RULES = [
  "Never add a skill that isn't in the career repository.",
  "Never add an employer, job title or date that isn't in the repository.",
  "Never add or change a number (metrics, percentages, team sizes).",
  "Never add a tool or technology that the source bullet doesn't already mention.",
  "Requirements with no evidence are reported as gaps, never filled in.",
] as const;

// ---------- 3. Job description ----------

export type Seniority = "intern" | "junior" | "mid" | "senior" | "lead" | "unknown";

export interface ParsedJD {
  title?: string;
  seniority: Seniority;
  /** Canonical skill names. */
  required: string[];
  preferred: string[];
  responsibilities: string[];
  /** Canonical skill -> spelling used in the JD, for vocabulary alignment. */
  terms: Record<string, string>;
}

// ---------- 4. Matching and tailoring ----------

/** Where a requirement was found in the repository. */
export interface Evidence {
  kind: "skill" | "bullet";
  itemId: string;
  label: string;
}

export interface RequirementMatch {
  skill: string;
  importance: "required" | "preferred";
  evidence: Evidence[];
}

export interface TailoredBullet {
  /** Repository bullet id this line came from. */
  sourceId: string;
  sourceText: string;
  text: string;
  changed: boolean;
  /** JD skills this bullet shows evidence for. */
  matchedSkills: string[];
  /** Why the text changed, one entry per substitution. */
  changes: string[];
}

export interface TailoredRole {
  sourceId: string;
  employer: string;
  title: string;
  location?: string;
  dates: string;
  bullets: TailoredBullet[];
  omittedBullets: number;
}

export interface TailoredProject {
  sourceId: string;
  name: string;
  url?: string;
  bullets: TailoredBullet[];
}

export interface TailoredResume {
  profile: Profile;
  sectionOrder: SectionKey[];
  roles: TailoredRole[];
  projects: TailoredProject[];
  /** Repository skills only, JD matches first. */
  skills: { sourceId: string; name: string; matched: boolean }[];
  education: { sourceId: string; institution: string; degree: string; dates: string }[];
  certifications: { sourceId: string; name: string; issuer?: string; date: string }[];
  /** 0-100: share of weighted requirements with evidence. */
  score: number;
  matches: RequirementMatch[];
  /** Requirements with no evidence. Reported, never filled. */
  gaps: RequirementMatch[];
  estimatedPages: number;
  /** Rewrites the guard rejected, kept for transparency. */
  rejectedRewrites: { sourceId: string; attempted: string; reasons: string[] }[];
}

// ---------- 5. Output ----------

export interface ResumeVersion {
  id: string;
  jobId: string;
  /** 1-based, per job. */
  version: number;
  label: string;
  createdAt: string;
  presetId: string;
  jd: ParsedJD;
  resume: TailoredResume;
}

export interface CvState {
  repository: CareerRepository;
  presets: InstructionPreset[];
  versions: ResumeVersion[];
}
