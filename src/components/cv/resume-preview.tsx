import type { SectionKey, TailoredResume } from "@/lib/cv/types";
import { SECTION_LABELS } from "@/lib/cv/types";

/** The resume as it will be exported. Each bullet carries its source id as a tooltip. */
export function ResumePreview({ resume }: { resume: TailoredResume }) {
  const { profile } = resume;
  const contact = [profile.email, profile.phone, profile.location, ...(profile.links ?? [])].filter(Boolean);

  const heading = (key: SectionKey) => (
    <h2 className="mb-1.5 mt-4 border-b border-zinc-300 pb-0.5 text-[11px] font-semibold uppercase tracking-wider text-zinc-700">
      {SECTION_LABELS[key]}
    </h2>
  );

  const sections: Record<SectionKey, React.ReactNode> = {
    experience: resume.roles.length > 0 && (
      <section key="experience">
        {heading("experience")}
        {resume.roles.map((r) => (
          <div key={r.sourceId} className="mb-2" title={`Source: role ${r.sourceId}`}>
            <div className="flex justify-between gap-4 text-[12px]">
              <span>
                <strong>{r.title}</strong>, {r.employer}
                {r.location ? `, ${r.location}` : ""}
              </span>
              <span className="shrink-0 text-zinc-600">{r.dates}</span>
            </div>
            <ul className="ml-4 list-disc text-[11.5px] leading-snug">
              {r.bullets.map((b) => (
                <li key={b.sourceId} title={`Source: bullet ${b.sourceId}`}>
                  {b.text}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </section>
    ),
    projects: resume.projects.length > 0 && (
      <section key="projects">
        {heading("projects")}
        {resume.projects.map((p) => (
          <div key={p.sourceId} className="mb-1.5">
            <div className="text-[12px]">
              <strong>{p.name}</strong>
              {p.url && <span className="text-zinc-600"> · {p.url}</span>}
            </div>
            <ul className="ml-4 list-disc text-[11.5px] leading-snug">
              {p.bullets.map((b) => (
                <li key={b.sourceId} title={`Source: bullet ${b.sourceId}`}>
                  {b.text}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </section>
    ),
    skills: resume.skills.length > 0 && (
      <section key="skills">
        {heading("skills")}
        <p className="text-[11.5px]">{resume.skills.map((s) => s.name).join(", ")}</p>
      </section>
    ),
    education: resume.education.length > 0 && (
      <section key="education">
        {heading("education")}
        {resume.education.map((e) => (
          <div key={e.sourceId} className="flex justify-between text-[11.5px]">
            <span>
              {e.degree}, {e.institution}
            </span>
            <span className="text-zinc-600">{e.dates}</span>
          </div>
        ))}
      </section>
    ),
    certifications: resume.certifications.length > 0 && (
      <section key="certifications">
        {heading("certifications")}
        {resume.certifications.map((c) => (
          <div key={c.sourceId} className="flex justify-between text-[11.5px]">
            <span>
              {c.name}
              {c.issuer ? `, ${c.issuer}` : ""}
            </span>
            <span className="text-zinc-600">{c.date}</span>
          </div>
        ))}
      </section>
    ),
  };

  return (
    <article className="mx-auto w-full max-w-[794px] bg-white px-10 py-8 text-zinc-900 shadow-sm print:max-w-none print:p-0 print:shadow-none">
      <header className="text-center">
        <h1 className="text-xl font-semibold">{profile.name || "Your name"}</h1>
        {profile.headline && <p className="text-[12px] text-zinc-700">{profile.headline}</p>}
        {contact.length > 0 && <p className="text-[11px] text-zinc-600">{contact.join(" · ")}</p>}
      </header>
      {resume.sectionOrder.map((key) => sections[key])}
    </article>
  );
}
