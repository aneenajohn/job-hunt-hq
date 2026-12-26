# Badge

Badges label status and metadata in 12px text on a tinted ground; every badge carries a word, never colour alone.

**Consumer provides:** a `<span class="badge …">` with a short label and an optional leading `<span class="dot">`.

Pipeline stages always use the same mapping, everywhere (kanban, tables, job details):

| Stage | Class | Tokens |
| --- | --- | --- |
| Saved | `stage-saved` | `neutral-fg` on `neutral-bg` |
| Applied | `stage-applied` | `blue-700` on `blue-50` |
| Referral | `stage-referral` | `teal-fg` on `teal-bg` |
| Interviewing | `stage-interview` | `warning-fg` on `warning-bg` |
| Offer | `stage-offer` | `success-fg` on `success-bg` |
| Rejected | `stage-rejected` | `danger-fg` on `danger-bg` |

Other variants: `badge-ai` (AI output such as fit scores), `badge-warning` / `badge-danger` (time-sensitive: "Follow up today", "Overdue"), `badge-outline` (neutral facts: location, salary, tags).

- Keep labels to one to three words.
- Don't invent new stage colours; add a stage only by extending this table.
