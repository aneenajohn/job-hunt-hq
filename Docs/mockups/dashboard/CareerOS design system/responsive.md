# Responsive

CareerOS is designed desktop-first at 1440px and must work down to 375px.

## Breakpoints

| Name | Width | Shell | Grid |
| --- | --- | --- | --- |
| Wide | ≥ 1440px | Sidebar `sidebar-width`, content centred at `content-max` | 12 columns, `space-6` gutters |
| Desktop | 1024–1439px | Sidebar `sidebar-width` | 12 columns, `space-6` gutters |
| Tablet | 768–1023px | Icon-only sidebar `sidebar-collapsed` with tooltips | 8 columns, `space-4` gutters |
| Mobile | < 768px | Top bar with menu button; off-canvas drawer; bottom tab bar | 4 columns, `space-4` gutters |

## Rules per pattern

- **Stat cards:** 4 across → 2 across (tablet) → a horizontally scrolling row (mobile).
- **Dashboard columns:** main 8 / side 4 → stacked; the "Next actions" card moves to the top on mobile.
- **Kanban:** columns stay 280px and the board scrolls horizontally at every size; on mobile one column fills the screen with a stage switcher above it.
- **Tables:** at < 768px become stacked cards showing name, one status badge and one date.
- **Detail pages (Job details):** two-column (content + 320px side panel) → side panel moves below content.
- **Modals:** full-screen sheets on mobile, with the primary action pinned at the bottom.
- **Touch:** controls grow to `control-lg` (40px) and hit areas to at least 44px on mobile.
- Page titles shrink from `heading-1` to `heading-2` on mobile; `display` drops to `heading-1`.
