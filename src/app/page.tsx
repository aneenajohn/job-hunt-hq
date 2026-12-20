"use client";

import { useData } from "@/lib/data/data-provider";
import { JOB_STAGES, JOB_STAGE_LABELS } from "@/lib/domain/types";

export default function DashboardPage() {
  const { state, actions } = useData();
  if (!state) return <p className="text-zinc-500">Loading…</p>;

  const openReminders = state.reminders
    .filter((r) => !r.done)
    .sort((a, b) => a.dueAt.localeCompare(b.dueAt));

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Dashboard</h1>
        <button
          onClick={() => actions.reset()}
          className="text-sm text-zinc-500 underline hover:text-zinc-800"
        >
          Reset sample data
        </button>
      </div>

      <section>
        <h2 className="mb-3 text-sm font-medium text-zinc-500">Pipeline</h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
          {JOB_STAGES.map((stage) => (
            <div key={stage} className="rounded-lg border border-zinc-200 bg-white p-4">
              <div className="text-2xl font-semibold">
                {state.jobs.filter((j) => j.stage === stage).length}
              </div>
              <div className="text-sm text-zinc-500">{JOB_STAGE_LABELS[stage]}</div>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h2 className="mb-3 text-sm font-medium text-zinc-500">Upcoming reminders</h2>
        {openReminders.length === 0 ? (
          <p className="text-sm text-zinc-500">Nothing due.</p>
        ) : (
          <ul className="divide-y divide-zinc-200 rounded-lg border border-zinc-200 bg-white">
            {openReminders.map((r) => (
              <li key={r.id} className="flex justify-between px-4 py-3 text-sm">
                <span>{r.note}</span>
                <span className="text-zinc-500">{new Date(r.dueAt).toLocaleDateString("en-IN")}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
