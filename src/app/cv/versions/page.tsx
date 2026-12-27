"use client";

import Link from "next/link";
import { useState } from "react";
import { ExportButtons, PrintArea } from "@/components/cv/export-buttons";
import { FitReport } from "@/components/cv/fit-report";
import { ResumePreview } from "@/components/cv/resume-preview";
import { SideBySide } from "@/components/cv/side-by-side";
import { Loading, cardClass, dangerLinkClass } from "@/components/ui";
import { useCv } from "@/lib/data/cv-provider";
import { useData } from "@/lib/data/data-provider";

export default function VersionsPage() {
  const { state } = useData();
  const { cv, cvActions } = useCv();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [view, setView] = useState<"preview" | "side">("preview");

  if (!state || !cv) return <Loading />;

  if (cv.versions.length === 0) {
    return (
      <p className="text-sm text-zinc-500">
        No saved versions yet. <Link href="/cv/tailor" className="underline">Tailor a resume for a job</Link> and save it.
      </p>
    );
  }

  const jobsById = new Map(state.jobs.map((j) => [j.id, j]));
  const groups = [...new Set(cv.versions.map((v) => v.jobId))].map((jobId) => ({
    jobId,
    job: jobsById.get(jobId),
    versions: cv.versions.filter((v) => v.jobId === jobId).sort((a, b) => b.version - a.version),
  }));
  const selected = cv.versions.find((v) => v.id === selectedId) ?? groups[0].versions[0];
  const presetName = (id: string) => cv.presets.find((p) => p.id === id)?.name ?? "Deleted preset";

  return (
    <div className="grid gap-6 lg:grid-cols-[280px_1fr]">
      <aside className="space-y-4">
        {groups.map((g) => (
          <div key={g.jobId} className="space-y-1">
            <h3 className="text-sm font-semibold">{g.job ? `${g.job.company} – ${g.job.title}` : "Deleted job"}</h3>
            {g.versions.map((v) => (
              <button
                key={v.id}
                onClick={() => setSelectedId(v.id)}
                className={`block w-full rounded-md px-3 py-2 text-left text-sm ${
                  v.id === selected.id ? "bg-zinc-900 text-white" : "bg-white text-zinc-700 hover:bg-zinc-100"
                }`}
              >
                <span className="block font-medium">v{v.version} · score {v.resume.score}</span>
                <span className="block text-xs opacity-75">
                  {new Date(v.createdAt).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}
                </span>
              </button>
            ))}
          </div>
        ))}
      </aside>

      <div className="space-y-4">
        <div className={`${cardClass} flex flex-wrap items-center justify-between gap-3`}>
          <div>
            <h2 className="font-semibold">{selected.label}</h2>
            <p className="text-xs text-zinc-500">
              Preset: {presetName(selected.presetId)} · Job title in JD: {selected.jd.title ?? "not detected"} · Seniority:{" "}
              {selected.jd.seniority}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <ExportButtons resume={selected.resume} filename={selected.label} />
            <button
              onClick={async () => {
                if (window.confirm(`Delete "${selected.label}"?`)) {
                  await cvActions.deleteVersion(selected.id);
                  setSelectedId(null);
                }
              }}
              className={dangerLinkClass}
            >
              Delete
            </button>
          </div>
        </div>

        <FitReport resume={selected.resume} />

        <div className="flex gap-1 rounded-md bg-zinc-100 p-1 w-fit">
          {(["preview", "side"] as const).map((v) => (
            <button
              key={v}
              onClick={() => setView(v)}
              className={`rounded px-3 py-1 text-sm ${view === v ? "bg-white shadow-sm" : "text-zinc-600"}`}
            >
              {v === "side" ? "Changes" : "Resume preview"}
            </button>
          ))}
        </div>
        {view === "preview" ? <ResumePreview resume={selected.resume} /> : <SideBySide resume={selected.resume} />}
        <PrintArea>
          <ResumePreview resume={selected.resume} />
        </PrintArea>
      </div>
    </div>
  );
}
