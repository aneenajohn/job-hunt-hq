import type { AppState } from "@/lib/domain/types";

// Sample data so the screens have something to show. Companies and people are fictional.
const T = "2026-12-01T10:00:00.000Z";

const NORTHWIND_JD = `Senior Frontend Engineer

What you'll do
- Own customer-facing features in React.js and TypeScript
- Improve web performance and accessibility across the product
- Mentor junior engineers and review code

Requirements
- 5+ years building web apps with JavaScript and React.js
- Strong TypeScript
- Experience with GraphQL APIs
- Unit testing with Jest or React Testing Library
- CI/CD pipelines

Nice to have
- Next.js
- Kubernetes
- Design systems in Storybook

About us
Northwind Labs builds logistics software for small businesses across India.`;

export const seedState: AppState = {
  jobs: [
    {
      id: "job-1",
      company: "Northwind Labs",
      title: "Senior Frontend Engineer",
      location: "Bengaluru",
      stage: "saved",
      description: NORTHWIND_JD,
      createdAt: T,
      updatedAt: T,
    },
    { id: "job-2", company: "Bluefin Pay", title: "Software Engineer II (React)", location: "Remote, India", stage: "applied", appliedAt: T, createdAt: T, updatedAt: T },
    { id: "job-3", company: "Kestrel Cloud", title: "Full Stack Developer", location: "Hyderabad", stage: "screening", appliedAt: T, createdAt: T, updatedAt: T },
    { id: "job-4", company: "Lumen Health", title: "UI Engineer", location: "Pune", stage: "interviewing", appliedAt: T, createdAt: T, updatedAt: T },
    { id: "job-5", company: "Orbit Retail", title: "Frontend Developer", location: "Chennai", stage: "ghosted", appliedAt: T, createdAt: T, updatedAt: T },
  ],
  contacts: [
    { id: "contact-1", name: "Meera Iyer", company: "Northwind Labs", role: "Engineering Manager" },
    { id: "contact-2", name: "Rahul Menon", company: "Bluefin Pay", role: "Senior SDE" },
    { id: "contact-3", name: "Sana Qureshi", company: "Lumen Health", role: "Tech Recruiter" },
  ],
  referrals: [
    { id: "ref-1", jobId: "job-1", contactId: "contact-1", stage: "asked", createdAt: T, updatedAt: T },
    { id: "ref-2", jobId: "job-2", contactId: "contact-2", stage: "referred", createdAt: T, updatedAt: T },
    { id: "ref-3", jobId: "job-4", contactId: "contact-3", stage: "waiting", createdAt: T, updatedAt: T },
  ],
  reminders: [
    { id: "rem-1", kind: "follow-up", dueAt: "2026-12-22T09:00:00.000Z", note: "Follow up with Bluefin Pay recruiter", done: false, jobId: "job-2" },
    { id: "rem-2", kind: "nudge", dueAt: "2026-12-21T09:00:00.000Z", note: "Nudge Meera about the referral", done: false, referralId: "ref-1", contactId: "contact-1" },
  ],
};
