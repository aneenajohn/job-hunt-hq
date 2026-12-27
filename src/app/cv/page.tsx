"use client";

import Link from "next/link";
import { useState } from "react";
import { Chip, Field, Loading, buttonClass, cardClass, dangerLinkClass, inputClass, secondaryButtonClass } from "@/components/ui";
import { emptyRepository } from "@/lib/cv/sample";
import { extractSkills } from "@/lib/cv/skills-dictionary";
import type { Bullet, CareerRepository } from "@/lib/cv/types";
import { useCv } from "@/lib/data/cv-provider";

const newId = () => crypto.randomUUID();

export default function RepositoryPage() {
  const { cv, cvActions } = useCv();
  const [revision, setRevision] = useState(0);
  if (!cv) return <Loading />;

  return (
    <RepositoryEditor
      key={revision}
      initial={cv.repository}
      onSave={cvActions.saveRepository}
      onReplace={async (repo) => {
        await cvActions.saveRepository(repo);
        setRevision((r) => r + 1);
      }}
      onReset={async () => {
        await cvActions.reset();
        setRevision((r) => r + 1);
      }}
    />
  );
}

function BulletList({ bullets, onChange }: { bullets: Bullet[]; onChange: (bullets: Bullet[]) => void }) {
  return (
    <div className="space-y-2">
      {bullets.map((b, i) => {
        const skills = extractSkills(b.text);
        return (
          <div key={b.id} className="flex gap-2">
            <span className="pt-2 text-zinc-400">•</span>
            <div className="flex-1 space-y-1">
              <textarea
                value={b.text}
                rows={2}
                onChange={(e) => onChange(bullets.map((x, j) => (j === i ? { ...x, text: e.target.value } : x)))}
                className={inputClass}
              />
              <div className="flex flex-wrap items-center gap-1">
                {skills.map((s) => (
                  <Chip key={s} tone="info">
                    {s}
                  </Chip>
                ))}
                <span className="text-xs text-zinc-400">id {b.id.slice(0, 8)}</span>
              </div>
            </div>
            <button onClick={() => onChange(bullets.filter((_, j) => j !== i))} className={`${dangerLinkClass} self-start pt-2`}>
              Remove
            </button>
          </div>
        );
      })}
      <button onClick={() => onChange([...bullets, { id: newId(), text: "" }])} className="text-sm text-zinc-600 hover:underline">
        + Add bullet
      </button>
    </div>
  );
}

function Section({ title, hint, children, onAdd }: { title: string; hint?: string; children: React.ReactNode; onAdd?: () => void }) {
  return (
    <section className="space-y-3">
      <div className="flex items-baseline justify-between">
        <div>
          <h2 className="text-lg font-semibold">{title}</h2>
          {hint && <p className="text-xs text-zinc-500">{hint}</p>}
        </div>
        {onAdd && (
          <button onClick={onAdd} className={secondaryButtonClass}>
            + Add
          </button>
        )}
      </div>
      {children}
    </section>
  );
}

function RepositoryEditor({
  initial,
  onSave,
  onReplace,
  onReset,
}: {
  initial: CareerRepository;
  onSave: (repo: CareerRepository) => Promise<void>;
  onReplace: (repo: CareerRepository) => Promise<void>;
  onReset: () => Promise<void>;
}) {
  const [draft, setDraft] = useState(initial);
  const [saved, setSaved] = useState(initial);
  const dirty = JSON.stringify(draft) !== JSON.stringify(saved);

  const edit = (fn: (d: CareerRepository) => void) =>
    setDraft((d) => {
      const copy = structuredClone(d);
      fn(copy);
      return copy;
    });

  async function save() {
    await onSave(draft);
    setSaved(draft);
  }

  const p = draft.profile;

  return (
    <div className="space-y-8 pb-20">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-zinc-600">
          Your background as structured items. Every resume line is picked from here.{" "}
          <Link href="/cv/import" className="underline">
            Import an old resume
          </Link>{" "}
          to fill it faster.
        </p>
        <div className="flex gap-2">
          <button onClick={onReset} className={secondaryButtonClass}>
            Load sample profile
          </button>
          <button
            onClick={() => {
              if (window.confirm("Clear the whole career repository? Saved resume versions are kept.")) onReplace(emptyRepository);
            }}
            className={secondaryButtonClass}
          >
            Clear repository
          </button>
        </div>
      </div>

      <Section title="Profile">
        <div className={`${cardClass} grid gap-3 sm:grid-cols-2`}>
          <Field label="Name" value={p.name} onChange={(v) => edit((d) => void (d.profile.name = v))} />
          <Field label="Headline" value={p.headline} onChange={(v) => edit((d) => void (d.profile.headline = v))} />
          <Field label="Email" value={p.email} onChange={(v) => edit((d) => void (d.profile.email = v))} />
          <Field label="Phone" value={p.phone} onChange={(v) => edit((d) => void (d.profile.phone = v))} />
          <Field label="Location" value={p.location} onChange={(v) => edit((d) => void (d.profile.location = v))} />
          <Field
            label="Links"
            hint="Comma-separated"
            value={(p.links ?? []).join(", ")}
            onChange={(v) => edit((d) => void (d.profile.links = v.split(",").map((x) => x.trim()).filter(Boolean)))}
          />
        </div>
      </Section>

      <Section
        title="Roles"
        hint="Your achievements live in each role's bullet bank. Dates as YYYY-MM; leave End empty for your current role."
        onAdd={() => edit((d) => void d.roles.unshift({ id: newId(), employer: "", title: "", start: "", bullets: [] }))}
      >
        {draft.roles.map((r, i) => (
          <div key={r.id} className={`${cardClass} space-y-3`}>
            <div className="grid gap-3 sm:grid-cols-5">
              <Field label="Title" value={r.title} onChange={(v) => edit((d) => void (d.roles[i].title = v))} />
              <Field label="Employer" value={r.employer} onChange={(v) => edit((d) => void (d.roles[i].employer = v))} />
              <Field label="Location" value={r.location} onChange={(v) => edit((d) => void (d.roles[i].location = v))} />
              <Field label="Start" placeholder="2021-03" value={r.start} onChange={(v) => edit((d) => void (d.roles[i].start = v))} />
              <Field label="End" placeholder="Present" value={r.end} onChange={(v) => edit((d) => void (d.roles[i].end = v || undefined))} />
            </div>
            <BulletList bullets={r.bullets} onChange={(bullets) => edit((d) => void (d.roles[i].bullets = bullets))} />
            <button onClick={() => edit((d) => void d.roles.splice(i, 1))} className={dangerLinkClass}>
              Remove role
            </button>
          </div>
        ))}
      </Section>

      <Section title="Projects" onAdd={() => edit((d) => void d.projects.push({ id: newId(), name: "", bullets: [] }))}>
        {draft.projects.map((pr, i) => (
          <div key={pr.id} className={`${cardClass} space-y-3`}>
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Name" value={pr.name} onChange={(v) => edit((d) => void (d.projects[i].name = v))} />
              <Field label="URL" value={pr.url} onChange={(v) => edit((d) => void (d.projects[i].url = v || undefined))} />
            </div>
            <BulletList bullets={pr.bullets} onChange={(bullets) => edit((d) => void (d.projects[i].bullets = bullets))} />
            <button onClick={() => edit((d) => void d.projects.splice(i, 1))} className={dangerLinkClass}>
              Remove project
            </button>
          </div>
        ))}
      </Section>

      <Section
        title="Skills"
        hint="Last used (YYYY) drives recency. Only skills listed here can ever appear in a resume's skills section."
        onAdd={() => edit((d) => void d.skills.push({ id: newId(), name: "" }))}
      >
        <div className={`${cardClass} grid gap-x-6 gap-y-2 sm:grid-cols-2 lg:grid-cols-3`}>
          {draft.skills.map((s, i) => (
            <div key={s.id} className="flex items-end gap-2">
              <Field className="flex-1" label="Skill" value={s.name} onChange={(v) => edit((d) => void (d.skills[i].name = v))} />
              <Field
                className="w-24"
                label="Last used"
                placeholder="2026"
                value={s.lastUsed}
                onChange={(v) => edit((d) => void (d.skills[i].lastUsed = v || undefined))}
              />
              <button onClick={() => edit((d) => void d.skills.splice(i, 1))} className={`${dangerLinkClass} pb-2`}>
                ✕
              </button>
            </div>
          ))}
        </div>
      </Section>

      <Section title="Education" onAdd={() => edit((d) => void d.education.push({ id: newId(), institution: "", degree: "" }))}>
        {draft.education.map((e, i) => (
          <div key={e.id} className={`${cardClass} grid items-end gap-3 sm:grid-cols-[2fr_2fr_1fr_1fr_auto]`}>
            <Field label="Degree" value={e.degree} onChange={(v) => edit((d) => void (d.education[i].degree = v))} />
            <Field label="Institution" value={e.institution} onChange={(v) => edit((d) => void (d.education[i].institution = v))} />
            <Field label="Start" value={e.start} onChange={(v) => edit((d) => void (d.education[i].start = v || undefined))} />
            <Field label="End" value={e.end} onChange={(v) => edit((d) => void (d.education[i].end = v || undefined))} />
            <button onClick={() => edit((d) => void d.education.splice(i, 1))} className={`${dangerLinkClass} pb-2`}>
              Remove
            </button>
          </div>
        ))}
      </Section>

      <Section title="Certifications" onAdd={() => edit((d) => void d.certifications.push({ id: newId(), name: "" }))}>
        {draft.certifications.map((c, i) => (
          <div key={c.id} className={`${cardClass} grid items-end gap-3 sm:grid-cols-[2fr_2fr_1fr_auto]`}>
            <Field label="Name" value={c.name} onChange={(v) => edit((d) => void (d.certifications[i].name = v))} />
            <Field label="Issuer" value={c.issuer} onChange={(v) => edit((d) => void (d.certifications[i].issuer = v || undefined))} />
            <Field label="Date" value={c.date} onChange={(v) => edit((d) => void (d.certifications[i].date = v || undefined))} />
            <button onClick={() => edit((d) => void d.certifications.splice(i, 1))} className={`${dangerLinkClass} pb-2`}>
              Remove
            </button>
          </div>
        ))}
      </Section>

      <div className="fixed inset-x-0 bottom-0 border-t border-zinc-200 bg-white/95 py-3 backdrop-blur print:hidden">
        <div className="mx-auto flex max-w-7xl items-center justify-end gap-3 px-6">
          <span className="text-sm text-zinc-500">{dirty ? "Unsaved changes" : "All changes saved"}</span>
          <button onClick={() => setDraft(saved)} disabled={!dirty} className={secondaryButtonClass}>
            Discard
          </button>
          <button onClick={save} disabled={!dirty} className={buttonClass}>
            Save repository
          </button>
        </div>
      </div>
    </div>
  );
}
