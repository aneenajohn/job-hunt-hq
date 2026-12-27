import { describe, expect, it } from "vitest";
import { latestReferralStage, setJobStage, setReferralStage } from "./rules";
import type { AppState } from "./types";

const T0 = "2026-01-01T00:00:00.000Z";
const NOW = "2026-01-10T09:00:00.000Z";

function fixture(): AppState {
  return {
    jobs: [
      { id: "j1", company: "Acme", title: "SDE II", stage: "saved", createdAt: T0, updatedAt: T0 },
      { id: "j2", company: "Globex", title: "Frontend", stage: "interviewing", createdAt: T0, updatedAt: T0 },
    ],
    contacts: [
      { id: "c1", name: "Priya" },
      { id: "c2", name: "Arjun" },
    ],
    referrals: [
      { id: "r1", jobId: "j1", contactId: "c1", stage: "asked", createdAt: T0, updatedAt: T0 },
      { id: "r2", jobId: "j2", contactId: "c2", stage: "referred", createdAt: T0, updatedAt: T0 },
      { id: "r3", jobId: "j2", contactId: "c1", stage: "waiting", createdAt: T0, updatedAt: T0 },
    ],
    reminders: [],
  };
}

let seq = 0;
const newId = () => `id${++seq}`;

describe("setReferralStage", () => {
  it("moves a saved job to applied and stamps the date when referred", () => {
    const s = setReferralStage(fixture(), "r1", "referred", NOW);
    const job = s.jobs.find((j) => j.id === "j1")!;
    expect(job.stage).toBe("applied");
    expect(job.appliedAt).toBe(NOW);
  });

  it("does not move a job backwards", () => {
    const s = setReferralStage(fixture(), "r3", "referred", NOW);
    expect(s.jobs.find((j) => j.id === "j2")!.stage).toBe("interviewing");
  });
});

describe("setJobStage", () => {
  it("closes open referrals when a job is rejected", () => {
    const s = setJobStage(fixture(), "j2", "rejected", NOW, newId);
    const stages = s.referrals.filter((r) => r.jobId === "j2").map((r) => r.stage);
    expect(stages).toEqual(["closed", "closed"]);
  });

  it("closes open referrals when a job is ghosted", () => {
    const s = setJobStage(fixture(), "j1", "ghosted", NOW, newId);
    expect(s.referrals.find((r) => r.id === "r1")!.stage).toBe("closed");
  });

  it("marks referrers replied and adds a thank-you reminder on offer", () => {
    const s = setJobStage(fixture(), "j2", "offer", NOW, newId);
    expect(s.referrals.find((r) => r.id === "r2")!.stage).toBe("replied");
    expect(s.referrals.find((r) => r.id === "r3")!.stage).toBe("waiting");
    expect(s.reminders).toHaveLength(1);
    expect(s.reminders[0]).toMatchObject({ kind: "thank-you", contactId: "c2", jobId: "j2" });
  });
});

describe("latestReferralStage", () => {
  it("returns the most recently updated referral for the job", () => {
    const s = setReferralStage(fixture(), "r3", "asked", NOW);
    expect(latestReferralStage(s.referrals, "j2")).toBe("asked");
    expect(latestReferralStage(s.referrals, "missing")).toBeUndefined();
  });
});
