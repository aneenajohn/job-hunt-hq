# Button

Buttons trigger actions; use exactly one `btn-primary` per view, for the action that moves the job search forward.

**Consumer provides:** a `<button>` (or `<a>` for navigation) with `class="btn btn-<variant>"`, an optional leading `.ico` SVG, and a short verb-first label.

| Variant | Use for |
| --- | --- |
| `btn-primary` | The main action: *Add application*, *Save changes*, *Send request* |
| `btn-secondary` | Alternatives beside a primary: *Import from URL*, *Export* |
| `btn-ghost` | Low-emphasis: *Cancel*, toolbar actions, icon-only buttons in rows |
| `btn-ai` | AI-powered actions only: *Tailor resume*, *Analyze fit*, *Generate answers* |
| `btn-danger` | Destructive actions: *Withdraw*, *Delete contact*. Always confirm. |

Sizes: `btn-sm` (28px, tables and toolbars), default (34px), `btn-lg` (40px, form submits and mobile). `btn-icon` makes a square icon button; give it an `aria-label`.

States: hover darkens; `:focus-visible` shows the 2px `focus-ring`; `is-loading` keeps the width and shows a spinner (disable the click); `disabled` greys out — prefer explaining *why* with helper text.

- Do label with a verb + noun: "Add contact", not "New" or "Submit".
- Do pair `btn-primary` right-most in dialogs and forms.
- Don't place two primary buttons side by side.
- Don't use `btn-ai` for anything that is not AI-generated.
