"use client";

import { useState } from "react";
import { secondaryButtonClass } from "@/components/ui";
import { downloadBlob, resumeToDocx } from "@/lib/cv/docx-export";
import type { TailoredResume } from "@/lib/cv/types";

function slug(s: string) {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "resume";
}

/**
 * DOCX downloads directly. PDF uses the browser's print dialog ("Save as PDF"),
 * which prints only the element marked .print-area on the page.
 */
export function ExportButtons({ resume, filename }: { resume: TailoredResume; filename: string }) {
  const [busy, setBusy] = useState(false);

  async function onDocx() {
    setBusy(true);
    try {
      downloadBlob(await resumeToDocx(resume), `${slug(filename)}.docx`);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex gap-2">
      <button onClick={onDocx} disabled={busy} className={secondaryButtonClass}>
        {busy ? "Building…" : "Export DOCX"}
      </button>
      <button onClick={() => window.print()} className={secondaryButtonClass} title="Opens the print dialog: choose Save as PDF">
        Export PDF
      </button>
    </div>
  );
}

/** Hidden on screen; the only thing printed when exporting to PDF. */
export function PrintArea({ children }: { children: React.ReactNode }) {
  return <div className="print-area hidden print:block">{children}</div>;
}
