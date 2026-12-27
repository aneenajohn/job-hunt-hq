"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const TABS = [
  { href: "/cv", label: "1. Career repository" },
  { href: "/cv/import", label: "Import old resume" },
  { href: "/cv/presets", label: "2. AI instructions" },
  { href: "/cv/tailor", label: "3–4. Tailor for a job" },
  { href: "/cv/versions", label: "5. Saved versions" },
];

export function CvTabs() {
  const pathname = usePathname();
  return (
    <nav className="mb-6 flex flex-wrap gap-1 border-b border-zinc-200 print:hidden">
      {TABS.map((t) => {
        const active = t.href === "/cv" ? pathname === "/cv" : pathname.startsWith(t.href);
        return (
          <Link
            key={t.href}
            href={t.href}
            className={`-mb-px border-b-2 px-3 py-2 text-sm ${
              active ? "border-zinc-900 font-medium text-zinc-900" : "border-transparent text-zinc-500 hover:text-zinc-800"
            }`}
          >
            {t.label}
          </Link>
        );
      })}
    </nav>
  );
}
