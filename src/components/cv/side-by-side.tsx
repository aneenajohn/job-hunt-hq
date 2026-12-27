import { Chip } from "@/components/ui";
import { diffWords } from "@/lib/cv/diff";
import type { CareerRepository, TailoredBullet, TailoredResume } from "@/lib/cv/types";

function Diff({ before, after }: { before: string; after: string }) {
  return (
    <>
      {diffWords(before, after).map((part, i) =>
        part.type === "same" ? (
          <span key={i}>{part.text}</span>
        ) : part.type === "added" ? (
          <ins key={i} className="rounded bg-emerald-100 px-0.5 text-emerald-900 no-underline">
            {part.text}
          </ins>
        ) : (
          <del key={i} className="rounded bg-red-50 px-0.5 text-red-700">
            {part.text}
          </del>
        ),
      )}
    </>
  );
}

function Row({ source, tailored }: { source: string; tailored?: TailoredBullet }) {
  return (
    <div className="grid grid-cols-2 gap-4 border-t border-zinc-100 py-2 text-sm first:border-t-0">
      <p className={tailored ? "text-zinc-800" : "text-zinc-400"}>
        {source}
        {!tailored && <span className="ml-1 text-xs">(not selected)</span>}
      </p>
      {tailored ? (
        <div className="space-y-1">
          <p>{tailored.changed ? <Diff before={tailored.sourceText} after={tailored.text} /> : tailored.text}</p>
          <div className="flex flex-wrap gap-1">
            {tailored.matchedSkills.map((s) => (
              <Chip key={s} tone="good">
                {s}
              </Chip>
            ))}
            <Chip title="Every output line points back to the repository item it came from">
              from {tailored.sourceId}
            </Chip>
          </div>
          {tailored.changes.map((c) => (
            <p key={c} className="text-xs text-zinc-500">
              {c}
            </p>
          ))}
        </div>
      ) : (
        <span />
      )}
    </div>
  );
}

/**
 * Repository text on the left, tailored text on the right, with changes highlighted.
 * Pass the repository to also list bullets that weren't selected.
 */
export function SideBySide({ resume, repository }: { resume: TailoredResume; repository?: CareerRepository }) {
  const groups = [
    ...resume.roles.map((r) => ({
      id: r.sourceId,
      title: `${r.title}, ${r.employer}`,
      meta: r.dates,
      bullets: r.bullets,
      source: repository?.roles.find((x) => x.id === r.sourceId)?.bullets,
    })),
    ...resume.projects.map((p) => ({
      id: p.sourceId,
      title: `Project: ${p.name}`,
      meta: "",
      bullets: p.bullets,
      source: repository?.projects.find((x) => x.id === p.sourceId)?.bullets,
    })),
  ];

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4 text-xs font-medium uppercase tracking-wide text-zinc-500">
        <span>Career repository (source)</span>
        <span>Tailored resume</span>
      </div>
      {groups.map((g) => {
        const byId = new Map(g.bullets.map((b) => [b.sourceId, b]));
        const rows = g.source
          ? [
              // Selected bullets in output order, then the ones left out.
              ...g.bullets.map((b) => ({ id: b.sourceId, text: b.sourceText })),
              ...g.source.filter((b) => !byId.has(b.id)),
            ]
          : g.bullets.map((b) => ({ id: b.sourceId, text: b.sourceText }));
        return (
          <section key={g.id} className="rounded-lg border border-zinc-200 bg-white p-4">
            <h3 className="mb-1 flex justify-between text-sm font-semibold">
              {g.title}
              <span className="font-normal text-zinc-500">{g.meta}</span>
            </h3>
            {rows.map((row) => (
              <Row key={row.id} source={row.text} tailored={byId.get(row.id)} />
            ))}
            {rows.length === 0 && <p className="text-sm text-zinc-400">No bullets in the repository for this item.</p>}
          </section>
        );
      })}
    </div>
  );
}
