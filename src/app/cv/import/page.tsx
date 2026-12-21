"use client";

import Link from "next/link";
import { useState } from "react";
import { Field, Loading, buttonClass, cardClass, inputClass, secondaryButtonClass } from "@/components/ui";
import { formatRange } from "@/lib/cv/dates";
import { parseResumeText, type ImportCandidate } from "@/lib/cv/resume-import";
import { sameSkill } from "@/lib/cv/skills-dictionary";
import type { CareerRepository, Role } from "@/lib/cv/types";
import { useCv } from "@/lib/data/cv-provider";

type Decision = "approved" | "rejected";

const KIND_LABELS: Record<ImportCandidate["kind"], string> = {
  profile: "Profile",
  role: "Role",
  project: "Project",
  skill: "Skill",
  education: "Education",
  certification: "Certification",
};

function summary(c: ImportCandidate): string {
  switch (c.kind) {
    case "profile":
      return [c.data.name, c.data.headline, c.data.email, c.data.phone].filter(Boolean).join(" · ");
    case "project":
      return `${c.data.name}${c.data.url ? ` (${c.data.url})` : ""} · ${c.data.bullets.length} bullets`;
    case "skill":
      return c.data.name;
    case "education":
      return `${c.data.degree}${c.data.institution ? `, ${c.data.institution}` : ""} ${formatRange(c.data.start, c.data.end, "YYYY")}`;
    case "certification":
      return `${c.data.name}${c.data.issuer ? `, ${c.data.issuer}` : ""}${c.data.date ? ` (${c.data.date})` : ""}`;
    case "role":
      return `${c.data.title}, ${c.data.employer}`;
  }
}

/** Adds approved items to the repository. Skills already present are skipped. */
function merge(repo: CareerRepository, items: ImportCandidate[]): CareerRepository {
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

export default function ImportPage() {
  const { cv, cvActions } = useCv();
  const [text, setText] = useState("");
  const [items, setItems] = useState<ImportCandidate[] | null>(null);
  const [decisions, setDecisions] = useState<Record<string, Decision>>({});
  const [added, setAdded] = useState<number | null>(null);

  if (!cv) return <Loading />;

  const approved = items?.filter((c) => decisions[c.id] === "approved") ?? [];
  const pending = items?.filter((c) => !decisions[c.id]).length ?? 0;

  function extract() {
    setItems(parseResumeText(text, () => crypto.randomUUID()));
    setDecisions({});
    setAdded(null);
  }

  function updateRole(id: string, fn: (r: Role) => void) {
    setItems((list) =>
      list!.map((c) => {
        if (c.id !== id || c.kind !== "role") return c;
        const data = structuredClone(c.data);
        fn(data);
        return { ...c, data };
      }),
    );
  }

  async function addApproved() {
    await cvActions.saveRepository(merge(cv!.repository, approved));
    setAdded(approved.length);
    setItems(null);
    setText("");
  }

  const decide = (id: string, d: Decision) => setDecisions((x) => ({ ...x, [id]: d }));

  return (
    <div className="space-y-6">
      <div className={`${cardClass} space-y-3`}>
        <p className="text-sm text-zinc-600">
          Paste your old resume as plain text (copy it from the PDF or Word file). Items are extracted as proposals. Nothing
          is added to your repository until you approve it.
        </p>
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={12}
          placeholder={"Your Name\nHeadline\nemail · phone\n\nExperience\nSoftware Engineer, Company  Jan 2021 – Present\n- Built …\n\nSkills\nReact, TypeScript, …"}
          className={`${inputClass} font-mono text-xs`}
        />
        <button onClick={extract} disabled={!text.trim()} className={buttonClass}>
          Extract items
        </button>
      </div>

      {added !== null && (
        <p className="rounded-md bg-emerald-50 p-3 text-sm text-emerald-900">
          Added {added} item{added === 1 ? "" : "s"} to your{" "}
          <Link href="/cv" className="underline">
            career repository
          </Link>
          .
        </p>
      )}

      {items && (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm text-zinc-600">
              {items.length} items found · {approved.length} approved · {pending} to review
            </p>
            <div className="flex gap-2">
              <button
                onClick={() => setDecisions(Object.fromEntries(items.map((c) => [c.id, "approved"])))}
                className={secondaryButtonClass}
              >
                Approve all
              </button>
              <button onClick={addApproved} disabled={approved.length === 0} className={buttonClass}>
                Add {approved.length} approved to repository
              </button>
            </div>
          </div>

          {items.length === 0 && (
            <p className="text-sm text-zinc-500">
              Nothing recognised. Make sure section headings such as Experience, Skills and Education are on their own lines.
            </p>
          )}

          {items.map((c) => {
            const d = decisions[c.id];
            return (
              <div
                key={c.id}
                className={`${cardClass} space-y-2 ${d === "approved" ? "border-emerald-300" : d === "rejected" ? "opacity-50" : ""}`}
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <span className="text-xs font-medium uppercase tracking-wide text-zinc-500">{KIND_LABELS[c.kind]}</span>
                    <p className="text-sm">{summary(c)}</p>
                  </div>
                  <div className="flex shrink-0 gap-2">
                    <button onClick={() => decide(c.id, "approved")} className={d === "approved" ? buttonClass : secondaryButtonClass}>
                      Approve
                    </button>
                    <button onClick={() => decide(c.id, "rejected")} className={secondaryButtonClass}>
                      Reject
                    </button>
                  </div>
                </div>

                {c.kind === "role" && d !== "rejected" && (
                  <div className="space-y-2">
                    <div className="grid gap-2 sm:grid-cols-4">
                      <Field label="Title" value={c.data.title} onChange={(v) => updateRole(c.id, (r) => void (r.title = v))} />
                      <Field label="Employer" value={c.data.employer} onChange={(v) => updateRole(c.id, (r) => void (r.employer = v))} />
                      <Field label="Start (YYYY-MM)" value={c.data.start} onChange={(v) => updateRole(c.id, (r) => void (r.start = v))} />
                      <Field
                        label="End (blank = Present)"
                        value={c.data.end}
                        onChange={(v) => updateRole(c.id, (r) => void (r.end = v || undefined))}
                      />
                    </div>
                    <ul className="space-y-1 text-sm">
                      {c.data.bullets.map((b) => (
                        <li key={b.id} className="flex items-start gap-2">
                          <button
                            onClick={() => updateRole(c.id, (r) => void (r.bullets = r.bullets.filter((x) => x.id !== b.id)))}
                            className="text-xs text-red-600"
                            title="Drop this bullet"
                          >
                            ✕
                          </button>
                          <span>{b.text}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                {c.kind === "project" && d !== "rejected" && (
                  <ul className="ml-4 list-disc text-sm text-zinc-700">
                    {c.data.bullets.map((b) => (
                      <li key={b.id}>{b.text}</li>
                    ))}
                  </ul>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
