# Table

Tables list many records of one kind (contacts, referrals, questions) with sortable columns and full-row hover.

**Consumer provides:** `.table-wrap` around a `<table class="table">` with `<thead>` and `<tbody>`; mark the name cell with `.cell-primary`, numeric columns with `.num`, selected rows with `is-selected`.

- Headers use the `overline` style on `bg-subtle` and stay sticky while scrolling.
- Rows are 48px with `space-3` cell padding; clicking a row opens its detail panel.
- Right-align numbers; left-align everything else.
- Put row actions in a trailing ghost `btn-icon` that appears on hover and on focus.
- On mobile (<768px) switch to a stacked card list; never squeeze more than 3 columns.
- Empty table: replace the body with an `EmptyState`; loading: 5 `Skeleton` rows.
