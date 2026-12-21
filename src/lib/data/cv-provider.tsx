"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import type { CvState } from "@/lib/cv/types";
import type { CvDataSource } from "./cv-data-source";
import { createCvLocalStorageSource } from "./mock/cv-local-storage-source";

// Swap for an HTTP implementation once the backend exists.
const source: CvDataSource = createCvLocalStorageSource();

type Actions = Omit<CvDataSource, "load">;

interface CvContextValue {
  cv: CvState | null;
  cvActions: { [K in keyof Actions]: (...args: Parameters<Actions[K]>) => Promise<void> };
}

const CvContext = createContext<CvContextValue | null>(null);

export function CvProvider({ children }: { children: React.ReactNode }) {
  const [cv, setCv] = useState<CvState | null>(null);

  useEffect(() => {
    source.load().then(setCv);
  }, []);

  const cvActions = useMemo(() => {
    const run =
      <A extends unknown[]>(fn: (...args: A) => Promise<CvState>) =>
      async (...args: A) =>
        setCv(await fn(...args));
    return {
      saveRepository: run(source.saveRepository),
      savePreset: run(source.savePreset),
      deletePreset: run(source.deletePreset),
      saveVersion: run(source.saveVersion),
      deleteVersion: run(source.deleteVersion),
      reset: run(source.reset),
    };
  }, []);

  return <CvContext.Provider value={{ cv, cvActions }}>{children}</CvContext.Provider>;
}

export function useCv(): CvContextValue {
  const ctx = useContext(CvContext);
  if (!ctx) throw new Error("useCv must be used inside <CvProvider>");
  return ctx;
}
