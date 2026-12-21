"use client";

import Link from "next/link";
import { useState } from "react";
import { ExportButtons, PrintArea } from "@/components/cv/export-buttons";
import { FitReport } from "@/components/cv/fit-report";
import { ResumePreview } from "@/components/cv/resume-preview";
import { SideBySide } from "@/components/cv/side-by-side";
import { Chip, Field, Loading, buttonClass, cardClass, inputClass, secondaryButtonClass } from "@/components/ui";
import { parseJobDescription } from "@/lib/cv/jd-parser";
import { canonicalSkill, sameSkill } from "@/lib/cv/skills-dictionary";
import { tailorResume } from "@/lib/cv/tailor";
import type { ParsedJD, Seniority, TailoredResume } from "@/lib/cv/types";
import { useCv } from "@/lib/data/cv-provider";
import { useData } from "@/lib/data/data-provider";

const SENIORITIES: Seniority[] = ["intern", "junior", "mid", "senior", "lead", "unknown"];

export default function TailorPage() {
  const { state, actions } = useData();
  const { cv, cvActions } = useCv();

  const [jobId, setJobId] = useState("");
  const [jdText, setJdText] = useState("");
  const [jd, setJd] = useState<ParsedJD | null>(null);
  const [presetId, setPresetId] = useState("");
  const [result, setResult] = useState<TailoredResume | null>(null);
  const [view, setView] = useState<"side" | "preview">("side");
  const [savedLabel, setSavedLabel] = useState<string | null>(null);
  const [newSkill, setNewSkill] = useState("");

  if (!state || !cv) return <Loading />;

  const job = state.jobs.find((j) => j.id === jobId);
  const preset = cv.presets.find((p) => p.id === presetId) ?? cv.presets[0];
  const jdChanged = !!job && jdText !== (job.description ?? "");
  const repoEmpty = cv.repository.roles.length === 0 && cv.repository.projects.length === 0;

  /** Any change to the inputs makes the last result stale. */
  function updateJd(next: ParsedJD) {
    setJd(next);
    setResult(null);
    setSavedLabel(null);
  }

  function chooseJob(id: string) {
    setJobId(id);
    setJdText(state!.jobs.find((j) => j.id === id)?.description ?? "");
    setJd(null);
    setResult(null);
    setSavedLabel(null);
  }

  async function generate() {
    if (!jd || !preset) return;
    setResult(await tailorResume(cv!.repository, preset, jd));
    setSavedLabel(null);
  }

  async function saveVersion() {
    if (!job || !jd || !result || !preset) return;
    const jobLabel = `${job.company} – ${job.title}`;
    const next = cv!.versions.filter((v) => v.jobId === job.id).reduce((m, v) => Math.max(m, v.version), 0) + 1;
    await cvActions.saveVersion({ jobId: job.id, jobLabel, presetId: preset.id, jd, resume: result });
    setSavedLabel(`Resume: v${next} for ${jobLabel}`);
  }

  function skillList(kind: "required" | "preferred") {
    const other = kind === "required" ? "preferred" : "required";
    return (
      <div>
        <h4 className="mb-1 text-xs font-medium text-zinc-500">{kind === "required" ? "Required" : "Preferred"}</h4>
        <div className="flex flex-wrap gap-1">
          {jd![kind].map((s) => (
            <Chip key={s} tone={kind === "required" ? "info" : "neutral"}>
              {s}
              <button
                title={`Move to ${other}`}
                onClick={() => updateJd({ ...jd!, [kind]: jd![kind].filter((x) => x !== s), [other]: [...jd![other], s] })}
                className="text-zinc-500 hover:text-zinc-900"
              >
                ⇄
              </button>
              <button
                title="Remove"
                onClick={() => updateJd({ ...jd!, [kind]: jd![kind].filter((x) => x !== s) })}
                className="text-zinc-500 hover:text-red-700"
              >
                ✕
              </button>
            </Chip>
          ))}
          {jd![kind].length === 0 && <span className="text-xs text-zinc-400">None</span>}
        </div>
      </div>
    );
  }

  function addSkill(kind: "required" | "preferred") {
    const name = canonicalSkill(newSkill);
    if (!name || [...jd!.required, ...jd!.preferred].some((s) => sameSkill(s, name))) return;
    updateJd({ ...jd!, [kind]: [...jd![kind], name] });
    setNewSkill("");
  }

  return (
    <div className="space-y-6">
      {repoEmpty && (
        <p className="rounded-md bg-amber-50 p-3 text-sm text-amber-900">
          Your career repository is empty. <Link href="/cv" className="underline">Add your background</Link> or{" "}
          <Link href="/cv/import" className="underline">import an old resume</Link> first.
        </p>
      )}

      {/* Step 3: job description */}
      <section className={`${cardClass} space-y-3`}>
        <h2 className="font-semibold">Job description</h2>
        <label className="block space-y-1">
          <span className="text-xs font-medium text-zinc-600">Job (from your applications)</span>
          <select value={jobId} onChange={(e) => chooseJob(e.target.value)} className={`${inputClass} sm:w-96`}>
            <option value="">Choose a job…</option>
            {state.jobs.map((j) => (
              <option key={j.id} value={j.id}>
                {j.company} – {j.title}
              </option>
            ))}
          </select>
          <span className="block text-xs text-zinc-400">
            Versions are saved per job. Add new jobs on the <Link href="/jobs" className="underline">Applications</Link> board.
          </span>
        </label>
        <textarea
          value={jdText}
          onChange={(e) => setJdText(e.target.value)}
          rows={10}
          placeholder="Paste the job description here"
          className={`${inputClass} text-xs`}
        />
        <div className="flex gap-2">
          <button
            onClick={() => updateJd(parseJobDescription(jdText))}
            disabled={!jdText.trim()}
            className={buttonClass}
          >
            Parse job description
          </button>
          {jdChanged && (
            <button onClick={() => actions.updateJob(job!.id, { description: jdText })} className={secondaryButtonClass}>
              Save JD to this job
            </button>
          )}
        </div>
      </section>

      {/* Step 3b: confirm the parsed list */}
      {jd && (
        <section className={`${cardClass} space-y-4`}>
          <div>
            <h2 className="font-semibold">Confirm what the job asks for</h2>
            <p className="text-xs text-zinc-500">Remove anything wrong, move skills between lists, or add ones the parser missed.</p>
          </div>
          <div className="grid gap-3 sm:grid-cols-[2fr_1fr]">
            <Field label="Title" value={jd.title} onChange={(v) => updateJd({ ...jd, title: v || undefined })} />
            <label className="block space-y-1">
              <span className="text-xs font-medium text-zinc-600">Seniority</span>
              <select value={jd.seniority} onChange={(e) => updateJd({ ...jd, seniority: e.target.value as Seniority })} className={inputClass}>
                {SENIORITIES.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </label>
          </div>
          {skillList("required")}
          {skillList("preferred")}
          <div className="flex flex-wrap items-end gap-2">
            <Field className="w-56" label="Add a skill" value={newSkill} onChange={setNewSkill} placeholder="e.g. GraphQL" />
            <button onClick={() => addSkill("required")} disabled={!newSkill.trim()} className={secondaryButtonClass}>
              Add as required
            </button>
            <button onClick={() => addSkill("preferred")} disabled={!newSkill.trim()} className={secondaryButtonClass}>
              Add as preferred
            </button>
          </div>
          {jd.responsibilities.length > 0 && (
            <div>
              <h4 className="mb-1 text-xs font-medium text-zinc-500">Responsibilities (used to rank bullets)</h4>
              <ul className="space-y-1 text-sm">
                {jd.responsibilities.map((r, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <button
                      onClick={() => updateJd({ ...jd, responsibilities: jd.responsibilities.filter((_, j) => j !== i) })}
                      className="text-xs text-red-600"
                      title="Remove"
                    >
                      ✕
                    </button>
                    {r}
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="flex flex-wrap items-end gap-3 border-t border-zinc-100 pt-4">
            <label className="block space-y-1">
              <span className="text-xs font-medium text-zinc-600">AI instructions preset</span>
              <select
                value={preset?.id ?? ""}
                onChange={(e) => {
                  setPresetId(e.target.value);
                  setResult(null);
                }}
                className={`${inputClass} sm:w-72`}
              >
                {cv.presets.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </label>
            <button onClick={generate} disabled={!preset || repoEmpty} className={buttonClass}>
              Generate tailored resume
            </button>
          </div>
        </section>
      )}

      {/* Steps 4 and 5: result and output */}
      {result && (
        <section className="space-y-4">
          <FitReport resume={result} />

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex gap-1 rounded-md bg-zinc-100 p-1">
              {(["side", "preview"] as const).map((v) => (
                <button
                  key={v}
                  onClick={() => setView(v)}
                  className={`rounded px-3 py-1 text-sm ${view === v ? "bg-white shadow-sm" : "text-zinc-600"}`}
                >
                  {v === "side" ? "Side by side" : "Resume preview"}
                </button>
              ))}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <ExportButtons resume={result} filename={`${result.profile.name} ${job?.company ?? ""} resume`} />
              <button onClick={saveVersion} disabled={!job} className={buttonClass} title={job ? "" : "Choose a job to save versions"}>
                Save version
              </button>
            </div>
          </div>

          {savedLabel && (
            <p className="rounded-md bg-emerald-50 p-3 text-sm text-emerald-900">
              Saved &ldquo;{savedLabel}&rdquo;. <Link href="/cv/versions" className="underline">See saved versions</Link>
            </p>
          )}

          {view === "side" ? <SideBySide resume={result} repository={cv.repository} /> : <ResumePreview resume={result} />}
          <PrintArea>
            <ResumePreview resume={result} />
          </PrintArea>
        </section>
      )}
    </div>
  );
}
