---
name: honest-cv-tailor
description: Tailors a resume to a specific job description without inventing anything, then exports it to DOCX and Markdown with a fit score, a gap report and a line-by-line trace back to the person's real history. Use when someone wants to tailor, customise or target their resume or CV for a job posting, check how well they fit a job description, find gaps between their experience and a JD, or turn an existing resume into a structured career history. Every rewrite passes a guard that blocks new numbers, new skills and new employers.
---

# Honest CV tailor

This skill tailors a resume to one job description. It chooses and orders bullets from the person's real career history, matches the JD's wording where the meaning is the same, and reports gaps instead of covering them up.

The person's career history lives in one file, `career.json`. Every resume is generated from that file, so every line on the resume traces back to something the person actually wrote.

The bundled CLI does the parsing, matching, selection, page budgeting and DOCX export. Your job is the conversation: getting an accurate history, deciding with the person what to do about gaps, and proposing rewrites that the CLI then checks.

## Running the CLI

```bash
node <this skill's folder>/scripts/cv-tailor.mjs <command> ...
```

It needs Node.js 20 or newer and has no other dependencies. It never uses the network. Run it from the person's working folder so its output lands there. `node <cli> help` lists every command.

| Command | What it does |
| --- | --- |
| `import resume.txt -o career.json` | Turns a plain-text resume into a career file (a best guess). |
| `validate career.json [--fix]` | Checks the file. `--fix` adds missing ids. |
| `fit career.json jd.txt` | Fit score, evidence per requirement, gaps. Add `--json` for data. |
| `tailor career.json jd.txt [--preset ...] [--rewrites rw.json] [--out dir]` | Writes `resume.md`, `resume.docx`, `report.md`, `tailored.json`. |
| `check career.json rw.json` | Runs proposed rewrites through the guard. Exit code 2 means some were blocked. |
| `presets` | Prints the built-in presets as JSON. |
| `example [dir]` | Writes a fictional `career.json` and `jd.txt` to try things on. |

The CLI refuses to overwrite existing files. Pass `--force` only when you mean to replace an earlier run.

## Workflow

### 1. Get an accurate career history

- If the person already has a `career.json`, run `validate` on it. If it reports missing ids, run `validate --fix` before going further.
- If they have a resume file instead, get its text into `resume.txt`. For a PDF or DOCX, read it yourself and write out the plain text, keeping one bullet per line and each section heading on its own line. Then run `import resume.txt -o career.json`.
- The import is a guess. Open `career.json` and go through it with the person: job titles, employers, start and end dates, and anything the CLI listed under "Check these by hand". Fix it with their answers. Never guess a date, title or employer.
- To write or fix the file by hand, follow `references/career-format.md`.

### 2. Get the job description

Save the full JD text to `jd.txt`, including the requirements and "nice to have" sections. If the person gives you a link, ask them to paste the text. Don't build the JD from a summary.

### 3. Check fit and talk about gaps

Run `fit career.json jd.txt` and show the person the score and the gaps.

For each gap, ask whether they have real experience with it. If they do, ask them to describe it, write one bullet from their description, show it to them, and add it to `career.json` only after they confirm it. If they don't, leave the gap. Covering a gap with vague wording is not allowed: interviewers ask about every line.

### 4. Tailor

Run `tailor career.json jd.txt`. The default preset is `one-page`. Use `--preset two-page` for a detailed two-page CV, or pass a preset JSON file (see `references/presets.md`) if the person has their own rules.

Read `report.md`. It lists every bullet used with its id, the reason it was chosen, any wording that changed, the bullets left out, and the gaps.

### 5. Propose rewrites (optional, with the person's approval)

The CLI on its own only swaps spellings ("ReactJS" to "React.js"). To reword bullets so they read closer to the JD's responsibilities:

1. Pick bullets from the "Bullets used" section of `report.md`.
2. Write `rewrites.json` as an object from bullet id to new text: `{"b-3": "..."}`.
3. Follow the preset's tone, dos and don'ts, and the rules below.
4. Run `check career.json rewrites.json`. Fix or drop anything it blocks. Don't word your way around the guard: if it blocks a rewrite, the rewrite claimed something the source doesn't.
5. Show the person each original bullet next to its rewrite, and keep only the ones they approve.
6. Run `tailor career.json jd.txt --rewrites rewrites.json --force`.

#### Rules for rewrites

The guard blocks these automatically:

- New or changed numbers.
- Skills the source bullet doesn't mention, if the skill is in the CLI's dictionary or in the person's skills list.
- Employer names the source bullet doesn't mention.

You must enforce these yourself, because the guard can't detect them:

- Don't inflate scope or ownership. "Contributed to" stays as it is, never "Led". "Helped" never becomes "Owned".
- Don't add outcomes, users, scale or impact that the source doesn't state.
- Don't add tools or technologies, even ones the CLI doesn't recognise.
- Keep the meaning. Change the emphasis and the order of words, not the facts.
- Use the JD's term only when it means the same as the source's term.

### 6. Hand over

Tell the person:

- The output folder and files. `resume.docx` is the one to send.
- The fit score and the remaining gaps.
- Which bullets were reworded.
- Any notes from the report, such as a page estimate above the preset's limit. The page count is an estimate, so ask them to open the DOCX and check.

Suggest they keep `career.json` as their master history. Next time, add new roles and bullets there, then tailor again, rather than editing an old resume.

## Privacy

A career file holds personal data. Keep it in the person's own folder. Don't paste it into web tools or send it anywhere. The CLI works entirely offline.
