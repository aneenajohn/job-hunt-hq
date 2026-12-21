// Enforces the hard rules on every rewritten bullet, whoever wrote it
// (the built-in rewriter today, an AI model later). A rewrite that breaks a
// rule is thrown away and the original bullet is used instead.

import { extractSkills } from "./skills-dictionary";
import type { CareerRepository } from "./types";

const NUMBER = /\d+(?:[.,]\d+)*(?:\s*(?:%|x|k|m|cr|lakh|lpa)(?![a-z]))?/gi;

function numbers(text: string): string[] {
  return (text.match(NUMBER) ?? []).map((n) => n.replace(/\s+/g, "").replace(/,/g, "").toLowerCase());
}

/** Returns the rule violations; an empty list means the rewrite is allowed. */
export function checkRewrite(source: string, rewritten: string, repo: CareerRepository): string[] {
  const reasons: string[] = [];

  const sourceNumbers = new Set(numbers(source));
  for (const n of numbers(rewritten)) {
    if (!sourceNumbers.has(n)) reasons.push(`Adds or changes the number "${n}"`);
  }

  const sourceSkills = new Set(extractSkills(source));
  for (const s of extractSkills(rewritten)) {
    if (!sourceSkills.has(s)) reasons.push(`Adds "${s}", which the source bullet doesn't mention`);
  }

  const lowerSource = source.toLowerCase();
  const lowerOut = rewritten.toLowerCase();
  for (const role of repo.roles) {
    const employer = role.employer.trim().toLowerCase();
    if (employer && lowerOut.includes(employer) && !lowerSource.includes(employer)) {
      reasons.push(`Mentions the employer "${role.employer}", which the source bullet doesn't`);
    }
  }

  return reasons;
}
