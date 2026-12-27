import type { CareerRepository, CvState, InstructionPreset } from "./types";

// A fictional profile so the CV screens have something to show.
// Replace it with your own, or import your old resume.
export const sampleRepository: CareerRepository = {
  profile: {
    name: "Sample Candidate",
    headline: "Frontend Engineer · React, TypeScript",
    email: "sample.candidate@example.com",
    location: "Bengaluru, India",
    links: ["github.com/sample-candidate"],
  },
  roles: [
    {
      id: "role-1",
      employer: "Fintrail Systems",
      title: "Software Engineer II",
      location: "Bengaluru",
      start: "2023-04",
      bullets: [
        { id: "b-1", text: "Led the migration of the merchant dashboard from AngularJS to ReactJS and TypeScript, cutting page load time by 40%." },
        { id: "b-2", text: "Built a shared component library in Storybook used by 6 product teams." },
        { id: "b-3", text: "Set up CI/CD with GitHub Actions and Jest, bringing unit test coverage from 35% to 80%." },
        { id: "b-4", text: "Mentored 3 junior engineers through code reviews and pairing sessions." },
        { id: "b-5", text: "Worked with designers in Figma to ship an accessible onboarding flow meeting WCAG 2.1 AA." },
      ],
    },
    {
      id: "role-2",
      employer: "Cartwheel Commerce",
      title: "Frontend Developer",
      location: "Pune",
      start: "2020-07",
      end: "2023-03",
      bullets: [
        { id: "b-6", text: "Developed checkout pages in React and Redux serving 2 lakh monthly users." },
        { id: "b-7", text: "Integrated REST APIs built in Node.js and Express with the storefront." },
        { id: "b-8", text: "Improved Lighthouse performance score from 52 to 91 by code-splitting with Webpack." },
        { id: "b-9", text: "Wrote end-to-end tests in Cypress for the payment flow." },
      ],
    },
  ],
  projects: [
    {
      id: "proj-1",
      name: "Expense Splitter",
      url: "github.com/sample-candidate/expense-splitter",
      bullets: [
        { id: "b-10", text: "Next.js app with PostgreSQL and Prisma for splitting group expenses." },
        { id: "b-11", text: "Deployed on AWS with Docker; used by 150 friends and colleagues." },
      ],
    },
    {
      id: "proj-2",
      name: "Habit Tracker PWA",
      bullets: [{ id: "b-12", text: "Offline-first habit tracker built with Vue.js and IndexedDB." }],
    },
  ],
  skills: [
    { id: "s-1", name: "React", lastUsed: "2026" },
    { id: "s-2", name: "TypeScript", lastUsed: "2026" },
    { id: "s-3", name: "JavaScript", lastUsed: "2026" },
    { id: "s-4", name: "Next.js", lastUsed: "2025" },
    { id: "s-5", name: "Redux", lastUsed: "2023" },
    { id: "s-6", name: "Node.js", lastUsed: "2023" },
    { id: "s-7", name: "Jest", lastUsed: "2026" },
    { id: "s-8", name: "Cypress", lastUsed: "2023" },
    { id: "s-9", name: "Storybook", lastUsed: "2026" },
    { id: "s-10", name: "GitHub Actions", lastUsed: "2026" },
    { id: "s-11", name: "PostgreSQL", lastUsed: "2025" },
    { id: "s-12", name: "Docker", lastUsed: "2025" },
    { id: "s-13", name: "AngularJS", lastUsed: "2023" },
    { id: "s-14", name: "Vue.js", lastUsed: "2022" },
    { id: "s-15", name: "Figma", lastUsed: "2026" },
  ],
  education: [
    { id: "edu-1", institution: "College of Engineering, Pune", degree: "B.Tech, Computer Engineering", start: "2016", end: "2020" },
  ],
  certifications: [{ id: "cert-1", name: "AWS Certified Cloud Practitioner", issuer: "Amazon Web Services", date: "2024-08" }],
};

export const defaultPresets: InstructionPreset[] = [
  {
    id: "preset-one-page",
    name: "One page, impact first",
    format: {
      maxPages: 1,
      maxBulletsPerRole: 4,
      maxProjects: 2,
      maxSkills: 14,
      sectionOrder: ["experience", "skills", "projects", "education", "certifications"],
      dateFormat: "MMM YYYY",
    },
    tone: "impact",
    dos: ["Lead with outcomes and numbers", "Use the job description's terms for skills I have"],
    donts: ["No first-person pronouns", "No soft-skill buzzwords without evidence"],
  },
  {
    id: "preset-two-page",
    name: "Two pages, detailed",
    format: {
      maxPages: 2,
      maxBulletsPerRole: 6,
      maxProjects: 3,
      maxSkills: 24,
      sectionOrder: ["skills", "experience", "projects", "education", "certifications"],
      dateFormat: "MM/YYYY",
    },
    tone: "technical",
    dos: ["Name the tools used in each bullet"],
    donts: ["No paragraphs longer than two lines"],
  },
];

export const emptyRepository: CareerRepository = {
  profile: { name: "" },
  roles: [],
  projects: [],
  skills: [],
  education: [],
  certifications: [],
};

export const seedCvState: CvState = {
  repository: sampleRepository,
  presets: defaultPresets,
  versions: [],
};

/** Fictional job description used by the demo data and the CLI's example command. */
export const sampleJobDescription = `Senior Frontend Engineer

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
