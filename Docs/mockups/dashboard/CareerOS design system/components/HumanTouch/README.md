# Human touch

The warm layer that keeps CareerOS from feeling like a spreadsheet. Use it sparingly: one quote card and one sand hero per page at most.

- **Quote card** (`.quote`): navy-900 card, serif italic quote (`quote` type token), attribution with an optional avatar. Rotate through a short set with "Another one". Mix well-known quotes with notes from the user's own people.
- **Avatars** (`.av`, `.av-20`, `.av-36`, `.av-stack`): illustrated, faceless portraits in varied skin tones. Use them wherever a real person is involved (recruiters, referrers, interviewers) instead of initials.
- **Icon tiles** (`.itile` + `it-blue|green|peach|teal|violet`, `.it-sm`): a 40px tinted square behind a 16px line icon. They give lists and stats a quick visual anchor.
- **Chips** (`.chip`): white pills on the sand hero, used for today's small wins and to-dos.
- **Messages** (`.msg`, `.bubble`): quoted words from contacts, kept short.
- **Kind note** (`.note`): peach-tinted, heart icon. Use it to frame setbacks (rejections, silence) as normal.

Accessibility: quote text on navy is 14:1; `text-muted` on `sand-100` is 4.71:1; `peach-700` on `peach-100` is 5.22:1. Avatars are decorative (`alt=""`) when the name is printed beside them.
