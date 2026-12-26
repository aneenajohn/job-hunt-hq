# Skeleton

Skeletons hold the shape of content while it loads, so the page doesn't jump when data arrives.

**Consumer provides:** `.skel` blocks sized like the real content (`skel-title` 14px, `skel-text` 10px, `skel-circle` for avatars) inside the real container, with `aria-busy="true"` on the container.

- Show skeletons after 150ms; under that, show nothing.
- Mirror the real layout: same card, same rows, varied widths (35–70%).
- Lists and tables: 3–5 skeleton rows, not more.
- AI work that takes seconds (resume tailoring, fit analysis) uses a step-by-step progress message instead ("Reading the job description… Matching your experience…").
- Under reduced motion the shimmer stops and the blocks stay static.
