CareerOS is a calm, focused workspace for one person running a job search. The interface stays quiet — navy, blue and neutrals on white — so the user's own data (companies, stages, deadlines) carries the colour and the meaning.

## Principles

1. **Clarity over decoration.** Every screen answers "what should I do next?" before anything else. No gradients, illustrations or ornamental colour.
2. **One primary action per view.** One `btn-primary`; everything else is secondary or ghost.
3. **Same thing, same look, everywhere.** A pipeline stage has one badge colour in the kanban, tables and job details (see Badge).
4. **AI is a tool, labelled as such.** AI actions use `btn-ai` and `badge-ai` (`violet-fg` on `violet-bg`) and always show what they changed, with undo.
5. **Dense but breathable.** 14px body, 4px grid, generous card padding; tables and kanban can be dense, dashboards should breathe.

## Content fundamentals

- Voice: a supportive, plain-spoken coach. Second person ("Your referral was viewed"), never "we" or "the user".
- Sentence case for everything: titles, buttons, nav ("Job fit analysis", not "Job Fit Analysis").
- Buttons are verb + noun: "Add application", "Request referral", "Tailor resume".
- Dates are relative under a week ("2 days ago", "Tomorrow, 10:00"), absolute after ("12 Nov").
- Numbers are specific: "3 follow-ups due today", not "Some follow-ups".
- No emoji, no exclamation marks in system copy, no "Oops". Errors say what happened and how to fix it.

## Colour

- Canvas `bg-page`; cards, tables, inputs and the top bar `bg-surface`; table headers and kanban columns `bg-subtle`; sidebar `bg-sidebar`.
- Text: `text-primary` for headings and body, `text-secondary` for supporting copy and table cells, `text-muted` for metadata — never lighter than `text-muted` for anything that carries information.
- Action: `primary` (`blue-600`) for the primary button, links, active tabs and checked controls; `primary-hover` on hover. Brand navy (`navy-900`) is for the logo mark and the active sidebar indicator, not for buttons.
- Selected states: `blue-100` ground with `blue-700` text (nav, chips, selected rows use `blue-50`).
- Status: `success-*`, `warning-*`, `danger-*` pairs, always with a word or icon, never colour alone. Pipeline stages map to fixed badge pairs (Badge guidelines).
- AI: `violet-fg` / `violet-bg` only for AI-generated content and AI actions.
- Borders: `border` for card outlines, `border-subtle` for dividers inside cards, `border-control` (3.1:1) for every input, select and secondary button.
- Charts: `navy-800`, `blue-500`, `blue-200`, `teal-fg`, in that order.

## Typography

- **Geist** (Google Fonts) for all UI; **Geist Mono** for shortcuts, IDs and code-like values. Tabular figures on throughout.
- **Instrument Serif** is the human voice: the greeting (`greeting`) and quotes (`quote`, italic). Never for UI labels, data or buttons.
- Page title `heading-1`; card titles `heading-2`; list and kanban titles `heading-3`; body `body`; metadata `body-sm` and `caption`; sidebar groups and table headers `overline`; stat values `metric`. `display` is for the dashboard greeting only.
- Weights 400, 500, 600 only. Italics only in serif quotes.

## Spacing, radius, elevation

- 4px grid: `space-1` … `space-12`. Card padding `space-5`; kanban card padding `space-3`; gaps between dashboard cards `space-6`; page gutters `space-8` desktop, `space-6` tablet, `space-4` mobile.
- Radii: `radius-sm` badges, `radius-md` controls, `radius-lg` cards and tables, `radius-xl` modals, `radius-full` avatars and progress.
- Elevation is borders first, shadows second: cards `shadow-xs`; hover and sticky headers `shadow-sm`; menus and dragged cards `shadow-md`; modals and the command palette `shadow-lg`.

## States

- Hover: `bg-hover` on rows, nav and ghost buttons; primary darkens to `primary-hover`.
- Focus: a 2px solid `focus-ring` with 2px offset on every focusable element (5.6:1 on every neutral ground). Never remove it.
- Loading: `Skeleton` blocks in the real layout after 150ms; buttons use `is-loading`; long AI tasks show named steps.
- Empty: every list, table and card has an `EmptyState` with one clear action.
- Motion: 120ms colour and shadow transitions only; nothing slides or bounces. Reduced motion stops shimmer and spinners.

## Iconography

- Lucide-style line icons on a 24px grid, drawn at 16px with a 1.75 stroke, `currentColor`; 20px in empty states. The previews inline them as SVG.
- Icons sit beside a label; icon-only buttons need an `aria-label` and a tooltip.
- The logo mark is a placeholder: a `navy-900` rounded tile (`radius-md`) with a white rising line, beside "CareerOS" set in Geist 600. No final logo exists yet.

## Imagery & voice

- **Illustrations**: flat, friendly line-and-fill scenes (a desk, a paper plane, a calendar with a mug, chat bubbles, a summit flag) in navy, blue and the warm `sand` and `peach` accents, with a `leaf` plant for life. They live in the greeting hero, empty states and celebrations, never inside data tables.
- **People**: illustrated, faceless avatars in varied skin tones and hair. Show the person wherever the work involves one: who referred you, who interviews you, who to follow up with.
- **Warm surfaces**: `sand-100` for the greeting hero and celebration cards; `peach-100` for kind notes. Everything else stays on the neutral greys.
- **Quotes**: one rotating quote card on the dashboard, mixing well-known lines with notes from the user's own contacts.
- **Voice**: talk like a supportive friend who is good at this. Say "Good morning, Priya.", "9 didn't work out, which is normal", "Send a gentle nudge". Avoid hype, exclamation-mark overload, and anything that sounds like a system log. Name people, not records.

## Layout

App shell = `Sidebar` (left) + top bar (`topbar-height`, page title, search, primary action) + scrolling content capped at `content-max`. Breakpoints and responsive rules are in the Responsive section.
