# Sidebar

The sidebar is the app's only primary navigation: brand, the four job-search workspaces, the "Career kit" group, and the account at the bottom.

**Consumer provides:** a `<nav class="sidebar" aria-label="Main">` containing `.sb-brand`, `.sb-item` links (icon + label + optional `.sb-count`), `.sb-group` labels, and `aria-current="page"` plus `is-active` on the current item.

Order is fixed, so people build muscle memory:
1. Dashboard · Applications · Referrals · Contacts
2. **Career kit:** Career repository · Resume builder · Job fit analysis · Interview prep
3. Account (bottom)

Responsive: `sidebar-width` (240px) at ≥1024px; icon-only `sidebar-collapsed` (60px) with tooltips at 768–1023px; below 768px it becomes an off-canvas drawer opened from the top bar's menu button, plus a bottom tab bar for Dashboard, Applications, Referrals and a "More" tab.

- Counts show open work only (active applications, pending referrals), never totals.
- Don't add more than 10 items; new areas go inside an existing page as tabs.
