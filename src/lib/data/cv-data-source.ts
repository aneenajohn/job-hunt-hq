// Contract for CV tailoring data, mirroring DataSource for the trackers.
// Today: localStorage. Later: the backend.

import type { CareerRepository, CvState, InstructionPreset, ParsedJD, ResumeVersion, TailoredResume } from "@/lib/cv/types";

export interface NewResumeVersion {
  jobId: string;
  /** e.g. "Northwind Labs – Senior Frontend Engineer"; the label becomes "Resume: v2 for <jobLabel>". */
  jobLabel: string;
  presetId: string;
  jd: ParsedJD;
  resume: TailoredResume;
}

export interface CvDataSource {
  load(): Promise<CvState>;
  saveRepository(repository: CareerRepository): Promise<CvState>;
  savePreset(preset: InstructionPreset): Promise<CvState>;
  deletePreset(presetId: string): Promise<CvState>;
  saveVersion(input: NewResumeVersion): Promise<CvState>;
  deleteVersion(versionId: string): Promise<CvState>;
  /** Restore the sample repository and default presets. Mock-only convenience. */
  reset(): Promise<CvState>;
}

export type { ResumeVersion };
