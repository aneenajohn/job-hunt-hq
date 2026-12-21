// Builds a .docx from a tailored resume. Loaded on demand so the docx
// library only downloads when someone exports.

import type { SectionKey, TailoredResume } from "./types";

export async function resumeToDocx(resume: TailoredResume): Promise<Blob> {
  const { Document, HeadingLevel, Packer, Paragraph, TextRun, AlignmentType } = await import("docx");

  const heading = (text: string) =>
    new Paragraph({ heading: HeadingLevel.HEADING_2, spacing: { before: 200, after: 80 }, children: [new TextRun(text)] });
  const bullet = (text: string) => new Paragraph({ bullet: { level: 0 }, children: [new TextRun(text)] });
  const line = (left: string, right?: string, bold = false) =>
    new Paragraph({
      children: [new TextRun({ text: left, bold }), ...(right ? [new TextRun({ text: `   ${right}`, italics: true })] : [])],
    });

  const { profile } = resume;
  const contact = [profile.email, profile.phone, profile.location, ...(profile.links ?? [])].filter(Boolean).join(" · ");

  const sections: Record<SectionKey, InstanceType<typeof Paragraph>[]> = {
    experience: resume.roles.length
      ? [
          heading("Experience"),
          ...resume.roles.flatMap((r) => [
            line(`${r.title}, ${r.employer}${r.location ? `, ${r.location}` : ""}`, r.dates, true),
            ...r.bullets.map((b) => bullet(b.text)),
          ]),
        ]
      : [],
    projects: resume.projects.length
      ? [
          heading("Projects"),
          ...resume.projects.flatMap((p) => [line(p.name, p.url, true), ...p.bullets.map((b) => bullet(b.text))]),
        ]
      : [],
    skills: resume.skills.length ? [heading("Skills"), line(resume.skills.map((s) => s.name).join(", "))] : [],
    education: resume.education.length
      ? [heading("Education"), ...resume.education.map((e) => line(`${e.degree}, ${e.institution}`, e.dates))]
      : [],
    certifications: resume.certifications.length
      ? [
          heading("Certifications"),
          ...resume.certifications.map((c) => line(`${c.name}${c.issuer ? `, ${c.issuer}` : ""}`, c.date)),
        ]
      : [],
  };

  const doc = new Document({
    sections: [
      {
        children: [
          new Paragraph({ heading: HeadingLevel.TITLE, alignment: AlignmentType.CENTER, children: [new TextRun(profile.name)] }),
          ...(profile.headline ? [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun(profile.headline)] })] : []),
          ...(contact ? [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun(contact)] })] : []),
          ...resume.sectionOrder.flatMap((key) => sections[key]),
        ],
      },
    ],
  });
  return Packer.toBlob(doc);
}

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
