import { CvTabs } from "@/components/cv/cv-tabs";

export default function CvLayout({ children }: LayoutProps<"/cv">) {
  return (
    <div>
      <div className="mb-2 print:hidden">
        <h1 className="text-2xl font-semibold">CV tailoring</h1>
        <p className="text-sm text-zinc-500">
          Career repository → AI instructions → job description → tailored resume. The resume is always generated from
          your repository and never edited directly.
        </p>
      </div>
      <CvTabs />
      {children}
    </div>
  );
}
