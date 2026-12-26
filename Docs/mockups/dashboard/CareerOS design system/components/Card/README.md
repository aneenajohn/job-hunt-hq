# Card

Cards group related content on `bg-page`: white `bg-surface`, a 1px `border`, `radius-lg` and `shadow-xs`.

**Consumer provides:** `.card` with optional `.card-head` (title in `.card-title`, a `.card-sub` line, one ghost action on the right), `.card-body` and `.card-foot`.

- **Stat card** (`.card.stat`): `.stat-label`, `.stat-value` (the `metric` style) and `.stat-delta` with `.up` / `.down`. Four per row on desktop, two on tablet, one horizontal-scroll row on mobile.
- **Interactive card** (`.card-interactive`): whole card is clickable (kanban cards, job lists); it lifts to `shadow-sm` and `border-control` on hover. Use a real link or button inside for keyboard access.
- Pad cards with `space-5`; dense cards (kanban) with `space-3`.
- Don't nest cards inside cards; use dividers (`border-subtle`) instead.
- Don't add coloured left borders or gradients for emphasis; use a badge.
