import { Chip, cardClass } from "@/components/ui";
import type { TailoredResume } from "@/lib/cv/types";

export function FitReport({ resume }: { resume: TailoredResume }) {
  const required = resume.matches.filter((m) => m.importance === "required");
  const preferred = resume.matches.filter((m) => m.importance === "preferred");
  const tone = resume.score >= 75 ? "text-emerald-700" : resume.score >= 50 ? "text-amber-700" : "text-red-700";

  const list = (title: string, items: typeof required) =>
    items.length > 0 && (
      <div>
        <h4 className="mb-1 text-xs font-medium text-zinc-500">{title}</h4>
        <div className="flex flex-wrap gap-1">
          {items.map((m) => (
            <Chip
              key={m.skill}
              tone={m.evidence.length ? "good" : "bad"}
              title={m.evidence.length ? m.evidence.map((e) => e.label).join("\n") : "No evidence in your repository"}
            >
              {m.evidence.length ? "✓" : "✗"} {m.skill}
            </Chip>
          ))}
        </div>
      </div>
    );

  return (
    <div className={`${cardClass} space-y-4`}>
      <div className="flex items-baseline gap-3">
        <span className={`text-3xl font-semibold ${tone}`}>{resume.score}</span>
        <span className="text-sm text-zinc-500">
          fit score · {resume.gaps.length} gap{resume.gaps.length === 1 ? "" : "s"} · about {resume.estimatedPages} page
          {resume.estimatedPages === 1 ? "" : "s"}
        </span>
      </div>
      {list("Required", required)}
      {list("Preferred", preferred)}
      {resume.matches.length === 0 && <p className="text-sm text-zinc-500">No skills recognised in the job description.</p>}

      {resume.gaps.length > 0 && (
        <div className="rounded-md bg-amber-50 p-3 text-sm text-amber-900">
          <strong>Gap report.</strong> These requirements have no evidence in your repository, so they are left out of
          the resume, not filled in: {resume.gaps.map((g) => g.skill).join(", ")}. If you do have this experience, add it
          to your repository and tailor again.
        </div>
      )}

      {resume.rejectedRewrites.length > 0 && (
        <div className="rounded-md bg-zinc-50 p-3 text-sm">
          <strong>Rewrites blocked by the hard rules</strong> (original text kept):
          <ul className="ml-4 mt-1 list-disc text-zinc-600">
            {resume.rejectedRewrites.map((r) => (
              <li key={r.sourceId}>
                {r.sourceId}: {r.reasons.join("; ")}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
