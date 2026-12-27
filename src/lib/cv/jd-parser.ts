// Turns a pasted job description into required/preferred skills, responsibilities
// and seniority. The result is a proposal: the user confirms or edits it.

import { findSkillMentions } from "./skills-dictionary";
import type { ParsedJD, Seniority } from "./types";

type Section = "intro" | "required" | "preferred" | "responsibilities" | "other";

const HEADING_PATTERNS: [Section, RegExp][] = [
  // Preferred first: "Preferred qualifications" must not count as required.
  ["preferred", /(nice[\s-]to[\s-]have|preferred|bonus|good[\s-]to[\s-]have|desired|added advantage|plus points?)/i],
  ["required", /(requirements?|qualifications?|must[\s-]haves?|what you('|’)ll need|what we('|’)re looking for|who you are|you have|you bring|skills|experience required|eligibility)/i],
  ["responsibilities", /(responsibilit|what you('|’)ll do|what you will do|the role|your role|day[\s-]to[\s-]day|duties|key result areas|in this role)/i],
  ["other", /(about us|about the company|benefits|perks|why join|what we offer|compensation|salary|location|how to apply|equal opportunity)/i],
];

const INLINE_PREFERRED = /(nice to have|preferred|is a plus|are a plus|a bonus|bonus points|good to have|added advantage|optional)/i;
const BULLET = /^\s*(?:[-*•▪●◦·]|\d+[.)])\s+/;

function headingOf(line: string): Section | undefined {
  const t = line.trim().replace(/[:\-–—]+$/, "").trim();
  // Headings are short and aren't bullets.
  if (!t || t.length > 60 || BULLET.test(line)) return undefined;
  if (t.split(/\s+/).length > 7) return undefined;
  for (const [section, re] of HEADING_PATTERNS) if (re.test(t)) return section;
  return undefined;
}

function detectSeniority(title: string | undefined, text: string): Seniority {
  const t = (title ?? "").toLowerCase();
  if (/\bintern(ship)?\b/.test(t)) return "intern";
  if (/\b(principal|staff|lead|architect|head of|manager)\b/.test(t)) return "lead";
  if (/\b(senior|sr\.?|sde[\s-]?(iii|3))\b/.test(t)) return "senior";
  if (/\b(junior|jr\.?|associate|entry[\s-]level|graduate|fresher|trainee)\b/.test(t)) return "junior";
  if (/\b(mid|ii|2|sde[\s-]?(ii|2))\b/.test(t)) return "mid";

  const years = text.match(/(\d{1,2})\s*\+?\s*(?:-|–|to)?\s*(?:\d{1,2})?\s*\+?\s*years?/i);
  if (years) {
    const n = Number(years[1]);
    if (n <= 1) return "junior";
    if (n <= 4) return "mid";
    if (n <= 7) return "senior";
    return "lead";
  }
  return "unknown";
}

export function parseJobDescription(text: string): ParsedJD {
  const lines = text.split(/\r?\n/);
  const firstLine = lines.find((l) => l.trim())?.trim();
  const title =
    firstLine && firstLine.length <= 80 && !headingOf(firstLine) && !BULLET.test(firstLine) ? firstLine : undefined;

  const required = new Set<string>();
  const preferred = new Set<string>();
  const responsibilities: string[] = [];
  /** Skill name as the JD spells it, for vocabulary alignment. */
  const terms: Record<string, string> = {};

  let section: Section = "intro";
  for (const line of lines) {
    const heading = headingOf(line);
    if (heading) {
      section = heading;
      continue;
    }
    const clean = line.replace(BULLET, "").trim();
    if (!clean) continue;

    if (section === "responsibilities" && responsibilities.length < 12) responsibilities.push(clean);
    if (section === "other") continue;

    const isPreferred = section === "preferred" || INLINE_PREFERRED.test(clean);
    for (const mention of findSkillMentions(clean)) {
      terms[mention.skill] ??= mention.text;
      (isPreferred ? preferred : required).add(mention.skill);
    }
  }

  // A skill named as both is required.
  for (const s of required) preferred.delete(s);

  return {
    title,
    seniority: detectSeniority(title, text),
    required: [...required],
    preferred: [...preferred],
    responsibilities,
    terms,
  };
}
