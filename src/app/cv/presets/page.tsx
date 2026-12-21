"use client";

import { useState } from "react";
import { Field, Loading, buttonClass, cardClass, dangerLinkClass, inputClass, secondaryButtonClass } from "@/components/ui";
import { vocabularyRewriter } from "@/lib/cv/rewriter";
import {
  HARD_RULES,
  SECTION_KEYS,
  SECTION_LABELS,
  type DateFormat,
  type InstructionPreset,
  type SectionKey,
  type Tone,
} from "@/lib/cv/types";
import { useCv } from "@/lib/data/cv-provider";

const DATE_FORMATS: DateFormat[] = ["MMM YYYY", "MM/YYYY", "YYYY"];
const TONES: { value: Tone; label: string }[] = [
  { value: "impact", label: "Impact first (outcomes and numbers)" },
  { value: "concise", label: "Concise" },
  { value: "technical", label: "Technical (tools and depth)" },
];

function blankPreset(from?: InstructionPreset): InstructionPreset {
  const base = from ?? {
    id: "",
    name: "",
    format: { maxPages: 1, maxBulletsPerRole: 4, maxProjects: 2, maxSkills: 14, sectionOrder: [...SECTION_KEYS], dateFormat: "MMM YYYY" },
    tone: "impact",
    dos: [],
    donts: [],
  };
  return { ...structuredClone(base), id: crypto.randomUUID(), name: from ? `${from.name} (copy)` : "New preset" };
}

export default function PresetsPage() {
  const { cv, cvActions } = useCv();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [draft, setDraft] = useState<InstructionPreset | null>(null);

  if (!cv) return <Loading />;

  const selected = draft ?? cv.presets.find((p) => p.id === selectedId) ?? cv.presets[0] ?? null;
  const saved = cv.presets.find((p) => p.id === selected?.id);
  const dirty = !!draft && JSON.stringify(draft) !== JSON.stringify(saved);

  function select(id: string) {
    setSelectedId(id);
    setDraft(null);
  }

  function edit(fn: (p: InstructionPreset) => void) {
    const copy = structuredClone(selected!);
    fn(copy);
    setDraft(copy);
  }

  const num = (v: string, min: number, max: number) => Math.min(max, Math.max(min, Number(v) || min));

  return (
    <div className="grid gap-6 lg:grid-cols-[240px_1fr]">
      <aside className="space-y-2">
        {cv.presets.map((p) => (
          <button
            key={p.id}
            onClick={() => select(p.id)}
            className={`block w-full rounded-md px-3 py-2 text-left text-sm ${
              p.id === selected?.id ? "bg-zinc-900 text-white" : "bg-white text-zinc-700 hover:bg-zinc-100"
            }`}
          >
            {p.name}
          </button>
        ))}
        <button onClick={() => setDraft(blankPreset())} className={`${secondaryButtonClass} w-full`}>
          + New preset
        </button>

        <div className={`${cardClass} mt-4 space-y-2`}>
          <h3 className="text-sm font-semibold">Hard rules (always on)</h3>
          <ul className="ml-4 list-disc space-y-1 text-xs text-zinc-600">
            {HARD_RULES.map((r) => (
              <li key={r}>{r}</li>
            ))}
          </ul>
        </div>
      </aside>

      {selected ? (
        <div className="space-y-4">
          <div className={`${cardClass} space-y-4`}>
            <Field label="Preset name" value={selected.name} onChange={(v) => edit((p) => void (p.name = v))} />

            <div>
              <h3 className="mb-2 text-sm font-semibold">Format</h3>
              <div className="grid gap-3 sm:grid-cols-5">
                <label className="block space-y-1">
                  <span className="text-xs font-medium text-zinc-600">Length</span>
                  <select
                    value={selected.format.maxPages}
                    onChange={(e) => edit((p) => void (p.format.maxPages = Number(e.target.value) as 1 | 2))}
                    className={inputClass}
                  >
                    <option value={1}>1 page</option>
                    <option value={2}>2 pages</option>
                  </select>
                </label>
                <Field
                  label="Bullets per role"
                  value={String(selected.format.maxBulletsPerRole)}
                  onChange={(v) => v.trim() && edit((p) => void (p.format.maxBulletsPerRole = num(v, 1, 12)))}
                />
                <Field
                  label="Max projects"
                  value={String(selected.format.maxProjects)}
                  onChange={(v) => v.trim() && edit((p) => void (p.format.maxProjects = num(v, 0, 10)))}
                />
                <Field
                  label="Max skills"
                  value={String(selected.format.maxSkills)}
                  onChange={(v) => v.trim() && edit((p) => void (p.format.maxSkills = num(v, 0, 50)))}
                />
                <label className="block space-y-1">
                  <span className="text-xs font-medium text-zinc-600">Date format</span>
                  <select
                    value={selected.format.dateFormat}
                    onChange={(e) => edit((p) => void (p.format.dateFormat = e.target.value as DateFormat))}
                    className={inputClass}
                  >
                    {DATE_FORMATS.map((f) => (
                      <option key={f}>{f}</option>
                    ))}
                  </select>
                </label>
              </div>
            </div>

            <div>
              <h3 className="mb-2 text-sm font-semibold">Section order</h3>
              <SectionOrder order={selected.format.sectionOrder} onChange={(order) => edit((p) => void (p.format.sectionOrder = order))} />
            </div>

            <div>
              <h3 className="mb-2 text-sm font-semibold">Tone</h3>
              <select value={selected.tone} onChange={(e) => edit((p) => void (p.tone = e.target.value as Tone))} className={`${inputClass} sm:w-80`}>
                {TONES.map((t) => (
                  <option key={t.value} value={t.value}>
                    {t.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <LinesField key={`${selected.id}-dos`} label="Dos (one per line)" lines={selected.dos} onChange={(lines) => edit((p) => void (p.dos = lines))} />
              <LinesField key={`${selected.id}-donts`} label="Don'ts (one per line)" lines={selected.donts} onChange={(lines) => edit((p) => void (p.donts = lines))} />
            </div>

            <p className="rounded-md bg-sky-50 p-3 text-xs text-sky-900">
              Rewriter in use: <strong>{vocabularyRewriter.name}</strong>. It only swaps your skill spellings for the job
              description&apos;s where your bullet already shows that skill. Tone and dos/don&apos;ts are saved now and will
              be passed to an AI rewriter once one is connected. The hard rules check every rewrite either way.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={async () => {
                await cvActions.savePreset(selected);
                setSelectedId(selected.id);
                setDraft(null);
              }}
              disabled={!dirty}
              className={buttonClass}
            >
              Save preset
            </button>
            <button onClick={() => setDraft(blankPreset(selected))} className={secondaryButtonClass}>
              Duplicate
            </button>
            {dirty && (
              <button onClick={() => setDraft(null)} className={secondaryButtonClass}>
                Discard changes
              </button>
            )}
            {saved && cv.presets.length > 1 && (
              <button
                onClick={async () => {
                  await cvActions.deletePreset(saved.id);
                  select(cv.presets.find((p) => p.id !== saved.id)!.id);
                }}
                className={dangerLinkClass}
              >
                Delete preset
              </button>
            )}
          </div>
        </div>
      ) : (
        <p className="text-sm text-zinc-500">No presets yet.</p>
      )}
    </div>
  );
}

function LinesField({ label, lines, onChange }: { label: string; lines: string[]; onChange: (lines: string[]) => void }) {
  // Keep the raw text while typing so blank lines don't vanish mid-edit.
  const [text, setText] = useState(lines.join("\n"));
  return (
    <label className="block space-y-1">
      <span className="text-xs font-medium text-zinc-600">{label}</span>
      <textarea
        rows={4}
        value={text}
        onChange={(e) => {
          setText(e.target.value);
          onChange(e.target.value.split("\n").map((l) => l.trim()).filter(Boolean));
        }}
        className={inputClass}
      />
    </label>
  );
}

function SectionOrder({ order, onChange }: { order: SectionKey[]; onChange: (order: SectionKey[]) => void }) {
  const hidden = SECTION_KEYS.filter((k) => !order.includes(k));
  const move = (i: number, delta: number) => {
    const next = [...order];
    const [item] = next.splice(i, 1);
    next.splice(i + delta, 0, item);
    onChange(next);
  };
  return (
    <div className="space-y-1">
      {order.map((key, i) => (
        <div key={key} className="flex items-center gap-2 rounded-md border border-zinc-200 px-3 py-1.5 text-sm">
          <span className="w-5 text-zinc-400">{i + 1}.</span>
          <span className="flex-1">{SECTION_LABELS[key]}</span>
          <button onClick={() => move(i, -1)} disabled={i === 0} className="px-1 text-zinc-500 disabled:opacity-30" aria-label={`Move ${SECTION_LABELS[key]} up`}>
            ↑
          </button>
          <button
            onClick={() => move(i, 1)}
            disabled={i === order.length - 1}
            className="px-1 text-zinc-500 disabled:opacity-30"
            aria-label={`Move ${SECTION_LABELS[key]} down`}
          >
            ↓
          </button>
          <button onClick={() => onChange(order.filter((k) => k !== key))} className={dangerLinkClass}>
            Hide
          </button>
        </div>
      ))}
      {hidden.map((key) => (
        <div key={key} className="flex items-center gap-2 rounded-md border border-dashed border-zinc-200 px-3 py-1.5 text-sm text-zinc-400">
          <span className="w-5" />
          <span className="flex-1">{SECTION_LABELS[key]} (hidden)</span>
          <button onClick={() => onChange([...order, key])} className="text-xs text-zinc-600 hover:underline">
            Show
          </button>
        </div>
      ))}
    </div>
  );
}
