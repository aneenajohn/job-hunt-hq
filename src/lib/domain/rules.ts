// Pure business rules linking jobs and referrals. No I/O here, so the same
// functions can move to the backend later unchanged.

import type {
  AppState,
  JobStage,
  Referral,
  ReferralStage,
  Reminder,
} from "./types";

const CLOSED_REFERRAL_STAGES: ReadonlySet<ReferralStage> = new Set([
  "replied",
  "closed",
]);

const THANK_YOU_DELAY_DAYS = 1;

export function isReferralOpen(referral: Referral): boolean {
  return !CLOSED_REFERRAL_STAGES.has(referral.stage);
}

function addDays(iso: string, days: number): string {
  const d = new Date(iso);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString();
}

/**
 * Change a referral's stage and apply the knock-on effects:
 * - Referred: a job still in Saved moves to Applied and gets an applied date.
 *   A job already further along is left where it is.
 */
export function setReferralStage(
  state: AppState,
  referralId: string,
  stage: ReferralStage,
  now: string,
): AppState {
  const referral = state.referrals.find((r) => r.id === referralId);
  if (!referral) throw new Error(`Referral not found: ${referralId}`);

  const referrals = state.referrals.map((r) =>
    r.id === referralId ? { ...r, stage, updatedAt: now } : r,
  );

  let jobs = state.jobs;
  if (stage === "referred") {
    jobs = jobs.map((j) =>
      j.id === referral.jobId && j.stage === "saved"
        ? { ...j, stage: "applied", appliedAt: j.appliedAt ?? now, updatedAt: now }
        : j,
    );
  }

  return { ...state, referrals, jobs };
}

/**
 * Change a job's stage and apply the knock-on effects:
 * - Applied: stamps the applied date if missing.
 * - Rejected / Ghosted: every open referral for the job is closed.
 * - Offer: referrals in Referred move to Replied, and each contact gets a
 *   "thank them" reminder.
 */
export function setJobStage(
  state: AppState,
  jobId: string,
  stage: JobStage,
  now: string,
  newId: () => string,
): AppState {
  const job = state.jobs.find((j) => j.id === jobId);
  if (!job) throw new Error(`Job not found: ${jobId}`);

  const jobs = state.jobs.map((j) =>
    j.id === jobId
      ? {
          ...j,
          stage,
          appliedAt: stage === "applied" ? (j.appliedAt ?? now) : j.appliedAt,
          updatedAt: now,
        }
      : j,
  );

  let referrals = state.referrals;
  let reminders = state.reminders;

  if (stage === "rejected" || stage === "ghosted") {
    referrals = referrals.map((r) =>
      r.jobId === jobId && isReferralOpen(r)
        ? { ...r, stage: "closed", updatedAt: now }
        : r,
    );
  }

  if (stage === "offer") {
    const thanked: Reminder[] = [];
    referrals = referrals.map((r) => {
      if (r.jobId !== jobId || r.stage !== "referred") return r;
      thanked.push({
        id: newId(),
        kind: "thank-you",
        dueAt: addDays(now, THANK_YOU_DELAY_DAYS),
        note: `Thank them for the referral to ${job.company}`,
        done: false,
        jobId,
        referralId: r.id,
        contactId: r.contactId,
      });
      return { ...r, stage: "replied", updatedAt: now };
    });
    reminders = [...reminders, ...thanked];
  }

  return { ...state, jobs, referrals, reminders };
}

/** The referral state shown as a badge on a job card: the most recently updated one. */
export function latestReferralStage(
  referrals: Referral[],
  jobId: string,
): ReferralStage | undefined {
  let latest: Referral | undefined;
  for (const r of referrals) {
    if (r.jobId !== jobId) continue;
    if (!latest || r.updatedAt > latest.updatedAt) latest = r;
  }
  return latest?.stage;
}
