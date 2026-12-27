"use client";

import Link from "next/link";
import { useState } from "react";
import { ReferralBadge } from "@/components/referral-badge";
import { latestVersionFor } from "@/lib/cv/versions";
import { useCv } from "@/lib/data/cv-provider";
import { useData } from "@/lib/data/data-provider";
import { latestReferralStage } from "@/lib/domain/rules";
import { JOB_STAGES, JOB_STAGE_LABELS, type JobStage } from "@/lib/domain/types";

export default function JobsPage() {
  const { state, actions } = useData();
  const { cv } = useCv();
  const [company, setCompany] = useState("");
  const [title, setTitle] = useState("");

  if (!state) return <p className="text-zinc-500">Loading…</p>;

  async function onAdd(e: React.FormEvent) {
    e.preventDefault();
    if (!company.trim() || !title.trim()) return;
    await actions.addJob({ company: company.trim(), title: title.trim() });
    setCompany("");
    setTitle("");
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Applications</h1>

      <form onSubmit={onAdd} className="flex flex-wrap gap-2">
        <input
          value={company}
          onChange={(e) => setCompany(e.target.value)}
          placeholder="Company"
          className="rounded-md border border-zinc-300 bg-white px-3 py-1.5 text-sm"
        />
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Role title"
          className="rounded-md border border-zinc-300 bg-white px-3 py-1.5 text-sm"
        />
        <button className="rounded-md bg-zinc-900 px-3 py-1.5 text-sm text-white">Add job</button>
      </form>

      <div className="flex gap-4 overflow-x-auto pb-4">
        {JOB_STAGES.map((stage) => {
          const jobs = state.jobs.filter((j) => j.stage === stage);
          return (
            <section key={stage} className="w-64 shrink-0 rounded-lg bg-zinc-100 p-3">
              <h2 className="mb-3 flex justify-between text-sm font-medium">
                {JOB_STAGE_LABELS[stage]}
                <span className="text-zinc-500">{jobs.length}</span>
              </h2>
              <ul className="space-y-2">
                {jobs.map((job) => {
                  const referral = latestReferralStage(state.referrals, job.id);
                  const cvVersion = cv ? latestVersionFor(cv.versions, job.id) : undefined;
                  return (
                    <li key={job.id} className="space-y-2 rounded-md border border-zinc-200 bg-white p-3">
                      <div>
                        <div className="text-sm font-medium">{job.title}</div>
                        <div className="text-xs text-zinc-500">
                          {job.company}
                          {job.location ? ` · ${job.location}` : ""}
                        </div>
                      </div>
                      <div className="flex flex-wrap gap-1">
                        {referral && <ReferralBadge stage={referral} />}
                        {cvVersion && (
                          <Link
                            href="/cv/versions"
                            className="inline-flex rounded-full bg-violet-100 px-2 py-0.5 text-xs font-medium text-violet-800 hover:underline"
                          >
                            CV v{cvVersion.version}
                          </Link>
                        )}
                      </div>
                      <select
                        aria-label={`Stage for ${job.title} at ${job.company}`}
                        value={job.stage}
                        onChange={(e) => actions.setJobStage(job.id, e.target.value as JobStage)}
                        className="w-full rounded border border-zinc-300 px-2 py-1 text-xs"
                      >
                        {JOB_STAGES.map((s) => (
                          <option key={s} value={s}>
                            {JOB_STAGE_LABELS[s]}
                          </option>
                        ))}
                      </select>
                    </li>
                  );
                })}
              </ul>
            </section>
          );
        })}
      </div>
    </div>
  );
}
