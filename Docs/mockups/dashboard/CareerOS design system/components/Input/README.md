# Input

Text inputs, search, selects and textareas share one 34px control with a `border-control` outline (3.1:1) and a 2px `focus-ring` on focus.

**Consumer provides:** a `.field` label wrapper with `.field-label`, the control (`.input`, `.select`, `.textarea`), and optional `.field-help` or `.field-error`.

- Always show a visible label above the control; placeholders are examples, not labels.
- Search: wrap in `.input-wrap` with a leading search `.ico`; global search shows the `⌘K` `.kbd` hint.
- Errors: add `is-invalid` to the control and replace help text with `.field-error` that says how to fix it ("Enter a complete URL, starting with https://").
- Validate on blur, not on every keystroke.
- Disabled fields use `bg-subtle`; prefer read-only text over disabled inputs when a value can't change.
