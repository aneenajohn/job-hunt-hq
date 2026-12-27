# Presets

A preset sets the format rules for one kind of resume. Built in:

- `one-page`: 1 page, up to 4 bullets per role, 2 projects, 14 skills, experience first, dates like "Apr 2023".
- `two-page`: 2 pages, up to 6 bullets per role, 3 projects, 24 skills, skills first, dates like "04/2023".

Run `presets` to print both as JSON. To make your own, save one of them to a file, edit it, and pass `--preset my-preset.json`. Fields you leave out keep the `one-page` values.

```json
{
  "id": "frontend-1p",
  "name": "Frontend, one page",
  "format": {
    "maxPages": 1,
    "maxBulletsPerRole": 3,
    "maxProjects": 2,
    "maxSkills": 12,
    "sectionOrder": ["experience", "projects", "skills", "education"],
    "dateFormat": "MMM YYYY"
  },
  "tone": "impact",
  "dos": ["Lead with the outcome"],
  "donts": ["No first-person pronouns"]
}
```

| Field | Values |
| --- | --- |
| `maxPages` | `1` or `2` |
| `sectionOrder` | Any of `experience`, `projects`, `skills`, `education`, `certifications`. A section left out of the list is left off the resume. |
| `dateFormat` | `MMM YYYY`, `MM/YYYY` or `YYYY` |
| `tone` | `concise`, `impact` or `technical`. The CLI doesn't use it; it guides the rewrites you propose. |
| `dos`, `donts` | Instructions for your rewrites. They never override the hard rules. |
