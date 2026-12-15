# Seva Desk — Design Notes & Critique Passes

## Aesthetic Direction: "Civic Counter"
Seva Desk rejects generic dark-purple AI chat templates in favour of an authentic Indian public-service counter ledger:
- **Surfaces & Palette**: Warm archival paper (`#F6F1E7`), elevated slip surface (`#FCF9F2`), subtle dot-grain texture, hairline sepia rules (`#D6CEC0`), ink black (`#18181B`), and a single vermilion rubber-stamp accent (`#B93822` / `#EC6B52` in Night Shift dark mode).
- **Typography**: `Fraunces` for civic headings, `Public Sans` for crisp citizen reading, and `IBM Plex Mono` with tabular numerals for token numbers (`TOKEN 001`), reference IDs, and guide dates.
- **Hand-Made Architectural SVG Artwork**: Bespoke inline elevation linework of a colonnaded civic secretariat (`SecretariatSkylineSvg`), service desk/records/shield vignettes (`ServicePavilionStripSvg`), and per-desk line icons (`ServiceIconSvg`)—zero external images, zero national emblems, and zero government logos.

---

## Three Iterative Critique & Fix Passes

### Pass 1 — Contrast, Dark Mode AA Compliance & Mobile Sticky Cap
- **Critique**: Initial vermilion fill `#E55B42` in dark mode paired with white button text yielded ~3.6:1 contrast (below WCAG AA 4.5:1 for small bold button labels). Additionally, the composer `<form>` was sticky on all viewports, risking >15% vertical height consumption on 375x667 mobile screens.
- **Fix**: Split `--stamp-vermilion` (for high-contrast text/borders: `#EC6B52` on dark cards) from `--stamp-fill` (`#B93822`, 5.65:1 with white text across both themes), and scoped sticky composer positioning to `md:sticky md:bottom-3` so mobile stays unobstructed.

### Pass 2 — Active Conversation Visual Hierarchy & Top Bar Fit
- **Critique**: At 375px mobile width, long nav labels (`Service Counter`, `System Check`) risked crowding the 3-zone top bar. Also, once a citizen started a conversation, the full-height tear-off prompt grid remained expanded above the replies, pushing the active response slip down the viewport.
- **Fix**: Tightened header spacing (`gap-3 md:gap-8`) and concise single-line labels (`Counter`, `Help & FAQ`, `Health`), and automatically collapsed the tear-off prompt grid on Token 001 once conversation history begins so replies command immediate focus.

### Pass 3 — Architectural Depth & Touch Target Ergonomics
- **Critique**: The architectural illustrations looked overly faint in light mode (`opacity-[0.14]`) and lacked a subtle vermilion ink focal accent matching the stamp system. Counter sidebar buttons also needed explicit minimum touch targets (`min-h-[44px]`).
- **Fix**: Increased architectural skyline legibility (`opacity-[0.18]` / `dark:opacity-[0.22]`), added vermilion clock-medallion and counter-number accents to the hand-made SVGs, and enforced `min-h-[44px]` on all service counter triggers.
