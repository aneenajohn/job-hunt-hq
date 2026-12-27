# Job Hunt HQ

A personal job-search command center for software and IT roles: track applications and referrals, check job fit, tailor your CV and prep for interviews. Built for my own search first, then to be opened up to job seekers in India.

> **Status:** early frontend. There is no backend yet. All data lives in your browser's `localStorage` through a mock data layer, so the app is usable today and the real API can be swapped in later.

## Getting started

```bash
npm install
npm run dev      # http://localhost:3000
npm test         # tracker rules and CV pipeline tests (Vitest)
npm run lint
npm run build
npm run build:skill   # rebuild the agent skill's bundled CLI after changing src/lib/cv or src/cli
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
- **CV tailoring** (the **CV** tab), described below. Job cards show their latest tailored CV, and each referral card attaches it as a DOCX for the referral packet.

## CV tailoring

Career repository → AI instructions → job description → tailored resume. The resume is always generated from the repository and never edited directly.

1. **Career repository** (`/cv`): roles with a bullet bank, projects, skills with last-used year, education and certifications. Each bullet shows which skills it counts as evidence for. **Import old resume** (`/cv/import`) extracts items from pasted plain text; nothing is added until you approve each one, and you can fix role fields and drop bullets first.
2. **AI instructions** (`/cv/presets`): presets for length, bullets per role, project and skill limits, section order, date format, tone, and dos and don'ts. The hard rules are always on and can't be edited.
3. **Job description** (`/cv/tailor`): pick a job from your applications, paste the JD (optionally saving it to the job), and parse it into required and preferred skills, responsibilities and seniority. You confirm the list: remove, move or add skills.
4. **Matching and tailoring**: scores the fit, ranks bullets by the JD's skills and responsibilities, picks the best ones per role within the page budget, and lists a **gap report** of requirements with no evidence. Gaps are never filled in. Every output bullet keeps the id of the repository bullet it came from.
5. **Output**: side-by-side view with changes highlighted, a resume preview, **Export DOCX**, **Export PDF** (the browser's print dialog; only the resume prints), and versions saved per job as "Resume: v2 for <job>" (`/cv/versions`).

### How rewriting stays honest

- The built-in rewriter (`src/lib/cv/rewriter.ts`) only respells skills your bullet already shows to match the JD ("ReactJS" → "React.js"). It never swaps in a different word ("WCAG" stays "WCAG"), and it never adds content.
- Every rewrite, from any rewriter, goes through the guard (`src/lib/cv/guard.ts`). A rewrite that adds or changes a number, mentions a skill the source bullet doesn't, or names an employer the source doesn't, is thrown away, and the original bullet is used. Blocked rewrites are listed in the fit report.
- Skills come only from the repository's skills list. Employers, titles and dates are copied straight from the repository.
- Tone and dos/don'ts are saved with each preset for a future AI rewriter: implement the `Rewriter` interface and pass it to `tailorResume()`. Its output still goes through the guard.

Skill detection uses a dictionary of software and IT skills with common spellings (`src/lib/cv/skills-dictionary.ts`). Add entries there when a skill isn't recognised. The guard also checks the names in your own skills list, so a skill the dictionary doesn't know (for example "Snowflake") still can't be slipped into a bullet.

## Agent skill: honest-cv-tailor

[`skills/honest-cv-tailor/`](skills/honest-cv-tailor/) packages the CV pipeline as a skill for AI coding agents such as Claude Code. It is self-contained: `SKILL.md` tells the agent how to run the workflow, and `scripts/cv-tailor.mjs` is the whole pipeline bundled into one Node file, with no install step and no network access.

```bash
node skills/honest-cv-tailor/scripts/cv-tailor.mjs example demo
node skills/honest-cv-tailor/scripts/cv-tailor.mjs fit demo/career.json demo/jd.txt
node skills/honest-cv-tailor/scripts/cv-tailor.mjs tailor demo/career.json demo/jd.txt --out demo/out
```

The agent proposes rewrites as `{"bullet-id": "new text"}`. The CLI runs them through the same guard as the web app, and the agent only keeps the ones that pass and that you approve. The CLI source is `src/cli/cv-tailor.ts`. The bundle is generated, so run `npm run build:skill` after changing it or anything in `src/lib/cv`, and commit the result.

To try it in Claude Code, copy the folder to `~/.claude/skills/honest-cv-tailor/` (or `.claude/skills/` in a project).

## Project structure

```
src/
  app/                    Next.js App Router pages (dashboard, jobs, referrals, contacts, cv/*)
  components/             Shared UI; components/cv/ for the resume preview, diff view and exports
  lib/
    domain/               Tracker types and pure business rules, no I/O
    cv/                   CV pipeline, pure functions: JD parser, matcher and tailor, guard,
                          rewriter, resume import, validation, DOCX and Markdown export, sample data
    data/
      data-source.ts      DataSource interface for the trackers
      cv-data-source.ts   CvDataSource interface for the repository, presets and versions
      data-provider.tsx   React contexts that expose state and actions
      cv-provider.tsx
      mock/               localStorage implementations and seed data
  cli/                    cv-tailor command-line front end, bundled into the agent skill
skills/honest-cv-tailor/  The agent skill: SKILL.md, references, bundled CLI (generated)
scripts/build-skill.mjs   Bundles src/cli/cv-tailor.ts with Rolldown
```

### Swapping in the backend later

The UI only knows about the `DataSource` and `CvDataSource` interfaces. To move to a real API, write HTTP implementations and return them from `src/lib/data/data-provider.tsx` and `src/lib/data/cv-provider.tsx`, for example by switching on `NEXT_PUBLIC_DATA_SOURCE`. The code in `src/lib/domain` and `src/lib/cv` is pure functions, so the backend can reuse it as it is.

## Roadmap

### P1: MVP
- [x] Application tracker: kanban pipeline
- [ ] Application tracker: follow-up reminders, interview round log, notes per company
- [x] Referral tracker: board, badge on job cards, contacts list
- [ ] Referral tracker: nudge reminders, optional LinkedIn connections import
- [x] Job-fit match: score, matched skills, missing skills (in the CV tailor screen)
- [x] CV tailoring from a career repository (see above)
- [ ] Interview question bank by role and stack
- [ ] Manual job intake: paste a JD or add a job by hand (basic add works; a JD can be pasted and saved to a job from the CV tailor screen)

### P2: Stronger workflow
Saved searches and alerts, ATS check, bullet rewriter, company watchlist, outreach drafts, mock interviews, STAR story bank, skill growth path, offer comparison, funnel insights.

### P3: Later
Multi-source job aggregation, ghost-job detection, referral reciprocity log, GitHub/portfolio import, company-specific prep, multiple CV versions, cover-letter generator, rejection log and streaks, assisted outreach.

## Open questions
- Should a second referral for the same contact and job be blocked?
- Should deleting a job delete its referrals, or keep them as history? (The same question applies to its saved resume versions.)
- Which AI model and prompt should the future rewriter use, and should it run on the backend so API keys stay off the client?

## Tech
Next.js (App Router) · TypeScript · Tailwind CSS · Vitest · docx
