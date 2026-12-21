import { setJobStage, setReferralStage } from "@/lib/domain/rules";
import type { AppState } from "@/lib/domain/types";
import type { DataSource } from "../data-source";
import { seedState } from "./seed";

const STORAGE_KEY = "job-hunt-hq:v1";

const now = () => new Date().toISOString();
const newId = () => crypto.randomUUID();

function read(): AppState {
  const raw = window.localStorage.getItem(STORAGE_KEY);
  if (!raw) return structuredClone(seedState);
  try {
    return JSON.parse(raw) as AppState;
  } catch {
    return structuredClone(seedState);
  }
}

function write(state: AppState): AppState {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  return state;
}

/** Mock backend: all data lives in this browser's localStorage. */
export function createLocalStorageSource(): DataSource {
  return {
    async load() {
      return read();
    },

    async addJob(input) {
      const s = read();
      const t = now();
      const stage = input.stage ?? "saved";
      return write({
        ...s,
        jobs: [
          ...s.jobs,
          { ...input, id: newId(), stage, appliedAt: stage === "applied" ? t : undefined, createdAt: t, updatedAt: t },
        ],
      });
    },

    async updateJob(jobId, patch) {
      const s = read();
      if (!s.jobs.some((j) => j.id === jobId)) throw new Error(`Job not found: ${jobId}`);
      return write({
        ...s,
        jobs: s.jobs.map((j) => (j.id === jobId ? { ...j, ...patch, updatedAt: now() } : j)),
      });
    },

    async setJobStage(jobId, stage) {
      return write(setJobStage(read(), jobId, stage, now(), newId));
    },

    async addContact(input) {
      const s = read();
      return write({ ...s, contacts: [...s.contacts, { ...input, id: newId() }] });
    },

    async addReferral(jobId, contactId) {
      const s = read();
      const t = now();
      return write({
        ...s,
        referrals: [
          ...s.referrals,
          { id: newId(), jobId, contactId, stage: "identified", createdAt: t, updatedAt: t },
        ],
      });
    },

    async setReferralStage(referralId, stage) {
      return write(setReferralStage(read(), referralId, stage, now()));
    },

    async reset() {
      return write(structuredClone(seedState));
    },
  };
}
