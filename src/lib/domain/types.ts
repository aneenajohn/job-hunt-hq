// Core domain types. These are the shapes the future backend API will return,
// so keep them free of UI concerns.

export const JOB_STAGES = [
  "saved",
  "applied",
  "screening",
  "interviewing",
  "offer",
  "rejected",
  "ghosted",
] as const;
export type JobStage = (typeof JOB_STAGES)[number];

export const REFERRAL_STAGES = [
  "identified",
  "asked",
  "waiting",
  "referred",
  "replied",
  "closed",
] as const;
export type ReferralStage = (typeof REFERRAL_STAGES)[number];

/** ISO-8601 timestamp string. */
export type ISODate = string;

export interface Job {
  id: string;
  company: string;
  title: string;
  location?: string;
  url?: string;
  /** Raw job description as pasted by the user. */
  description?: string;
  stage: JobStage;
  appliedAt?: ISODate;
  notes?: string;
  createdAt: ISODate;
  updatedAt: ISODate;
}

export interface Contact {
  id: string;
  name: string;
  company?: string;
  role?: string;
  linkedinUrl?: string;
  email?: string;
  notes?: string;
}

/** Links one job to one contact, with its own pipeline stage. */
export interface Referral {
  id: string;
  jobId: string;
  contactId: string;
  stage: ReferralStage;
  createdAt: ISODate;
  updatedAt: ISODate;
}

export type ReminderKind = "follow-up" | "nudge" | "thank-you";

export interface Reminder {
  id: string;
  kind: ReminderKind;
  dueAt: ISODate;
  note: string;
  done: boolean;
  jobId?: string;
  referralId?: string;
  contactId?: string;
}

/** Everything the app tracks. The mock data source persists this as one blob. */
export interface AppState {
  jobs: Job[];
  contacts: Contact[];
  referrals: Referral[];
  reminders: Reminder[];
}

export const JOB_STAGE_LABELS: Record<JobStage, string> = {
  saved: "Saved",
  applied: "Applied",
  screening: "Screening",
  interviewing: "Interviewing",
  offer: "Offer",
  rejected: "Rejected",
  ghosted: "Ghosted",
};

export const REFERRAL_STAGE_LABELS: Record<ReferralStage, string> = {
  identified: "Identified",
  asked: "Asked",
  waiting: "Waiting",
  referred: "Referred",
  replied: "Replied",
  closed: "Closed",
};
