# honest-cv-tailor

An agent skill that tailors your resume to a job description without making anything up.

- **Picks and orders your real bullets** for the job, within a one- or two-page budget.
- **Uses the JD's wording** only where it means the same thing ("ReactJS" becomes "React.js").
- **Reports gaps** instead of filling them, with a fit score weighted toward required skills.
- **Blocks dishonest rewrites**: every rewrite is checked for new numbers, new skills and new employers.
- **Traces every line** on the resume back to an item in your career history.
- **Exports DOCX and Markdown**, plus a report of what was chosen, changed and left out.
- **Runs offline.** Your resume never leaves your machine.

## Requirements

Node.js 20 or newer. Nothing to install: the CLI is one bundled file in `scripts/`.

## Try it

```bash
node scripts/cv-tailor.mjs example demo
node scripts/cv-tailor.mjs fit demo/career.json demo/jd.txt
node scripts/cv-tailor.mjs tailor demo/career.json demo/jd.txt --out demo/out
```

In an agent, ask something like "tailor my resume to this job" and share your resume and the JD.

## Source

Built from the CV pipeline in [job-hunt-hq](https://github.com/aneenajohn/job-hunt-hq). `scripts/cv-tailor.mjs` is generated: edit `src/cli/cv-tailor.ts` and run `npm run build:skill`.
