"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { AppState } from "@/lib/domain/types";
import type { DataSource } from "./data-source";
import { createLocalStorageSource } from "./mock/local-storage-source";

// Swap this for an HTTP implementation once the backend exists,
// e.g. based on process.env.NEXT_PUBLIC_DATA_SOURCE.
function createDataSource(): DataSource {
  return createLocalStorageSource();
}

// Creating the source touches no browser APIs, so one module-level instance is safe.
const source = createDataSource();

type Actions = Omit<DataSource, "load">;

interface DataContextValue {
  state: AppState | null;
  actions: { [K in keyof Actions]: (...args: Parameters<Actions[K]>) => Promise<void> };
}

const DataContext = createContext<DataContextValue | null>(null);

export function DataProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AppState | null>(null);

  useEffect(() => {
    source.load().then(setState);
  }, []);

  const run = useCallback(
    <A extends unknown[]>(fn: (...args: A) => Promise<AppState>) =>
      async (...args: A) => setState(await fn(...args)),
    [],
  );

  const actions = useMemo(
    () => ({
      addJob: run(source.addJob),
      updateJob: run(source.updateJob),
      setJobStage: run(source.setJobStage),
      addContact: run(source.addContact),
      addReferral: run(source.addReferral),
      setReferralStage: run(source.setReferralStage),
      reset: run(source.reset),
    }),
    [run],
  );

  return <DataContext.Provider value={{ state, actions }}>{children}</DataContext.Provider>;
}

export function useData(): DataContextValue {
  const ctx = useContext(DataContext);
  if (!ctx) throw new Error("useData must be used inside <DataProvider>");
  return ctx;
}
