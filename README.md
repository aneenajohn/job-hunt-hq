# Job Hunt HQ

A personal job-search command center for software and IT roles: track applications and referrals, check job fit, tailor your CV and prep for interviews. Built for my own search first, then to be opened up to job seekers in India.

> **Status:** early frontend. There is no backend yet. All data lives in your browser's `localStorage` through a mock data layer, so the app is usable today and the real API can be swapped in later.

## Getting started

```bash
npm install
npm run dev      # http://localhost:3000
npm test         # domain rule tests (Vitest)
npm run lint
npm run build
```

Requires Node.js 22.12 or later.

## What works now

- **Applications board**: kanban across Saved, Applied, Screening, Interviewing, Offer, Rejected and Ghosted, with a referral badge on each card.
- **Referrals board**: Identified, Asked, Waiting, Referred, Replied and Closed.
- **Contacts list**.
- **Dashboard**: pipeline counts and upcoming reminders.
- **Job and referral rules** (see `src/lib/domain/rules.ts`):
  - Marking a referral *Referred* moves a job that is still *Saved* to *Applied* and stamps the date. A job that is already further along stays where it is.
  - Moving a job to *Rejected* or *Ghosted* closes its open referrals.
  - Moving a job to *Offer* marks its *Referred* referrals as *Replied* and adds a "thank them" reminder.

## Project structure

```
src/
  app/                  Next.js App Router pages (dashboard, jobs, referrals, contacts)
  components/           Shared UI
  lib/
    domain/             Types and pure business rules, no I/O (moves to the backend unchanged)
    data/
      data-source.ts    The DataSource interface the UI talks to
      data-provider.tsx React context that exposes state and actions
      mock/             localStorage implementation and seed data
```

### Swapping in the backend later

The UI only knows about the `DataSource` interface. To move to a real API, write an HTTP implementation of `DataSource` and return it from `createDataSource()` in `src/lib/data/data-provider.tsx`, for example by switching on `NEXT_PUBLIC_DATA_SOURCE`. The rules in `src/lib/domain` are pure functions, so the backend can reuse them as they are.

## Roadmap

### P1: MVP
- [x] Application tracker: kanban pipeline
- [ ] Application tracker: follow-up reminders, interview round log, notes per company
- [x] Referral tracker: board, badge on job cards, contacts list
- [ ] Referral tracker: nudge reminders, optional LinkedIn connections import
- [ ] Job-fit match: score, matched skills, missing skills
- [ ] CV tailoring from a career repository (details below)
- [ ] Interview question bank by role and stack
- [ ] Manual job intake: paste a JD or add a job by hand (basic add works; JD paste pending)

### P2: Stronger workflow
Saved searches and alerts, ATS check, bullet rewriter, company watchlist, outreach drafts, mock interviews, STAR story bank, skill growth path, offer comparison, funnel insights.

### P3: Later
Multi-source job aggregation, ghost-job detection, referral reciprocity log, GitHub/portfolio import, company-specific prep, multiple CV versions, cover-letter generator, rejection log and streaks, assisted outreach.

### CV tailoring pipeline (planned)
1. **Career repository**: roles, a bullet bank of achievements, projects, skills with recency, education and certifications as structured items. The resume is generated from this and never edited directly. An old resume can be imported, with each extracted item approved.
2. **AI instructions**: saved presets for format, tone, and dos and don'ts. Hard rule: never add a skill, employer, date, number or tool that isn't in the repository.
3. **Job description**: pasted, then parsed into required and preferred skills, responsibilities and seniority, which you confirm.
4. **Matching and tailoring**: picks the best items within the page limit, reports gaps without filling them, rewrites bullets in the JD's vocabulary only where the evidence supports it, and traces every bullet to its source.
5. **Output**: side-by-side diff, PDF or DOCX export, and versions saved per job.

## Open questions
- Should a second referral for the same contact and job be blocked?
- Should deleting a job delete its referrals, or keep them as history?

## Tech
Next.js (App Router) · TypeScript · Tailwind CSS · Vitest
