"use client";

import { downloadBlob, resumeToDocx } from "@/lib/cv/docx-export";
import type { ResumeVersion } from "@/lib/cv/types";

/** Attaches the job's latest tailored CV to a referral, ready to send to the contact. */
export function ReferralPacket({ version }: { version: ResumeVersion }) {
  return (
    <button
      onClick={async () =>
        downloadBlob(await resumeToDocx(version.resume), `${version.label.replace(/[^\w]+/g, "-").toLowerCase()}.docx`)
      }
      className="flex w-full items-center justify-between rounded border border-dashed border-zinc-300 px-2 py-1 text-left text-xs text-zinc-600 hover:bg-zinc-50"
      title={version.label}
    >
      <span>📎 CV v{version.version} attached</span>
      <span className="underline">DOCX</span>
    </button>
  );
}
