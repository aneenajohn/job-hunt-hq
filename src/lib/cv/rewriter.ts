// Bullet rewriting is pluggable. The built-in rewriter only aligns vocabulary:
// if your bullet says "ReactJS" and the JD says "React.js", it uses the JD's
// spelling. It never adds content. An AI rewriter can implement the same
// interface later; its output still goes through the guard in guard.ts.

import { findSkillMentions } from "./skills-dictionary";
import type { InstructionPreset } from "./types";

export interface RewriteContext {
  /** Canonical JD skills (required and preferred). */
  jdSkills: string[];
  /** Canonical skill -> spelling used in the JD. */
  terms: Record<string, string>;
  preset: InstructionPreset;
  /** Repository id of the bullet being rewritten. */
  sourceId?: string;
}

export interface RewriteResult {
  text: string;
  /** Human-readable reason for each change. */
  changes: string[];
}

export interface Rewriter {
  name: string;
  rewrite(text: string, ctx: RewriteContext): Promise<RewriteResult>;
}

/**
 * Two spellings of the same word: "ReactJS" / "React.js" / "React", "Node" / "Node.js".
 * Different words for the same skill ("WCAG" / "accessibility", "k8s" / "Kubernetes")
 * are not swapped, because that would change what the bullet says.
 */
export function sameSpelling(a: string, b: string): boolean {
  const key = (s: string) => s.toLowerCase().replace(/[^a-z0-9+#]/g, "").replace(/js$/, "");
  return key(a) === key(b);
}

export const vocabularyRewriter: Rewriter = {
  name: "Vocabulary alignment (built-in)",
  async rewrite(text, ctx) {
    const wanted = new Set(ctx.jdSkills);
    const changes: string[] = [];
    let out = "";
    let cursor = 0;
    for (const m of findSkillMentions(text)) {
      const term = ctx.terms[m.skill];
      out += text.slice(cursor, m.index);
      // Only where the bullet already shows this skill, so no new claims appear.
      if (wanted.has(m.skill) && term && term !== m.text && sameSpelling(term, m.text)) {
        out += term;
        changes.push(`"${m.text}" → "${term}" to match the job description`);
      } else {
        out += m.text;
      }
      cursor = m.index + m.text.length;
    }
    out += text.slice(cursor);
    return { text: out, changes };
  },
};

/**
 * Uses rewrites proposed ahead of time (for example by an AI agent), keyed by
 * bullet id. Bullets without a proposal fall back to `fallback`. The tailoring
 * pipeline still runs every result through the guard.
 */
export function proposedRewriter(proposals: Record<string, string>, fallback: Rewriter = vocabularyRewriter): Rewriter {
  return {
    name: "Proposed rewrites",
    async rewrite(text, ctx) {
      const proposal = ctx.sourceId ? proposals[ctx.sourceId]?.trim() : undefined;
      if (proposal && proposal !== text) return { text: proposal, changes: ["Reworded (proposed rewrite)"] };
      return fallback.rewrite(text, ctx);
    },
  };
}
