import type { ResumeVersion } from "./types";

/** The highest-numbered saved resume for a job, if any. */
export function latestVersionFor(versions: ResumeVersion[], jobId: string): ResumeVersion | undefined {
  let latest: ResumeVersion | undefined;
  for (const v of versions) if (v.jobId === jobId && (!latest || v.version > latest.version)) latest = v;
  return latest;
}
