// The contract between the UI and wherever data lives.
// Today: a mock that persists to localStorage. Later: an HTTP client for the
// real backend, implementing this same interface.

import type { AppState, Contact, Job, JobStage, ReferralStage } from "@/lib/domain/types";

export type NewJob = Pick<Job, "company" | "title"> &
  Partial<Pick<Job, "location" | "url" | "description" | "notes" | "stage">>;

export type NewContact = Omit<Contact, "id">;

export type JobPatch = Partial<Pick<Job, "company" | "title" | "location" | "url" | "description" | "notes">>;

export interface DataSource {
  load(): Promise<AppState>;
  addJob(input: NewJob): Promise<AppState>;
  updateJob(jobId: string, patch: JobPatch): Promise<AppState>;
  setJobStage(jobId: string, stage: JobStage): Promise<AppState>;
  addContact(input: NewContact): Promise<AppState>;
  addReferral(jobId: string, contactId: string): Promise<AppState>;
  setReferralStage(referralId: string, stage: ReferralStage): Promise<AppState>;
  /** Restore the sample data. Mock-only convenience. */
  reset(): Promise<AppState>;
}
