import { seedCvState } from "@/lib/cv/sample";
import type { CvState } from "@/lib/cv/types";
import type { CvDataSource } from "../cv-data-source";

const STORAGE_KEY = "job-hunt-hq:cv:v1";

function read(): CvState {
  const raw = window.localStorage.getItem(STORAGE_KEY);
  if (!raw) return structuredClone(seedCvState);
  try {
    return JSON.parse(raw) as CvState;
  } catch {
    return structuredClone(seedCvState);
  }
}

function write(state: CvState): CvState {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  return state;
}

/** Mock backend for CV data: lives in this browser's localStorage. */
export function createCvLocalStorageSource(): CvDataSource {
  return {
    async load() {
      return read();
    },

    async saveRepository(repository) {
      return write({ ...read(), repository });
    },

    async savePreset(preset) {
      const s = read();
      const exists = s.presets.some((p) => p.id === preset.id);
      return write({
        ...s,
        presets: exists ? s.presets.map((p) => (p.id === preset.id ? preset : p)) : [...s.presets, preset],
      });
    },

    async deletePreset(presetId) {
      const s = read();
      return write({ ...s, presets: s.presets.filter((p) => p.id !== presetId) });
    },

    async saveVersion({ jobId, jobLabel, presetId, jd, resume }) {
      const s = read();
      const version = s.versions.filter((v) => v.jobId === jobId).reduce((max, v) => Math.max(max, v.version), 0) + 1;
      return write({
        ...s,
        versions: [
          ...s.versions,
          {
            id: crypto.randomUUID(),
            jobId,
            version,
            label: `Resume: v${version} for ${jobLabel}`,
            createdAt: new Date().toISOString(),
            presetId,
            jd,
            resume,
          },
        ],
      });
    },

    async deleteVersion(versionId) {
      const s = read();
      return write({ ...s, versions: s.versions.filter((v) => v.id !== versionId) });
    },

    async reset() {
      return write(structuredClone(seedCvState));
    },
  };
}
