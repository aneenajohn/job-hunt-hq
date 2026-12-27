"use client";

import { ReferralPacket } from "@/components/cv/referral-packet";
import { latestVersionFor } from "@/lib/cv/versions";
import { useCv } from "@/lib/data/cv-provider";
import { useData } from "@/lib/data/data-provider";
import { REFERRAL_STAGES, REFERRAL_STAGE_LABELS, type ReferralStage } from "@/lib/domain/types";

export default function ReferralsPage() {
  const { state, actions } = useData();
  const { cv } = useCv();
  if (!state) return <p className="text-zinc-500">Loading…</p>;

  const jobById = new Map(state.jobs.map((j) => [j.id, j]));
  const contactById = new Map(state.contacts.map((c) => [c.id, c]));

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Referrals</h1>
      <div className="flex gap-4 overflow-x-auto pb-4">
        {REFERRAL_STAGES.map((stage) => {
          const referrals = state.referrals.filter((r) => r.stage === stage);
          return (
            <section key={stage} className="w-64 shrink-0 rounded-lg bg-zinc-100 p-3">
              <h2 className="mb-3 flex justify-between text-sm font-medium">
                {REFERRAL_STAGE_LABELS[stage]}
                <span className="text-zinc-500">{referrals.length}</span>
              </h2>
              <ul className="space-y-2">
                {referrals.map((r) => {
                  const job = jobById.get(r.jobId);
                  const contact = contactById.get(r.contactId);
                  const cvVersion = cv ? latestVersionFor(cv.versions, r.jobId) : undefined;
                  return (
                    <li key={r.id} className="space-y-2 rounded-md border border-zinc-200 bg-white p-3">
                      <div>
                        <div className="text-sm font-medium">{contact?.name ?? "Unknown contact"}</div>
                        <div className="text-xs text-zinc-500">
                          {job ? `${job.title} · ${job.company}` : "Job removed"}
                        </div>
                      </div>
                      {cvVersion && <ReferralPacket version={cvVersion} />}
                      <select
                        aria-label={`Referral stage for ${contact?.name ?? "contact"}`}
                        value={r.stage}
                        onChange={(e) => actions.setReferralStage(r.id, e.target.value as ReferralStage)}
                        className="w-full rounded border border-zinc-300 px-2 py-1 text-xs"
                      >
                        {REFERRAL_STAGES.map((s) => (
                          <option key={s} value={s}>
                            {REFERRAL_STAGE_LABELS[s]}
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
