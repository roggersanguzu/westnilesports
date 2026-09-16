# Release validation - 16 September 2026

The public homepage now opens with its hero, then newest-first reporting, match centre, standings, regional coverage, sport desks and supporter tools. Shared navigation connects public pages. Duplicate report titles and destinations are removed, and repeated story images are suppressed. The supplied logo and derived favicon remain installed.

Ten distinct Ugandan archive photographs replace generic fallback imagery. Locally served WebP files have documented authors, sources, licences and edit notices in `src/lib/photoCredits.json` and on `/image-credits`. Archive photographs illustrate their sport or place rather than unrelated news events.

## Verification

- Production build and TypeScript: passed.
- ESLint: passed.
- Unit tests: 4 passed, covering feed ordering, duplicate suppression, photo uniqueness/attribution and database connection regressions.
- Playwright against the production build: 19 passed in 3.5 minutes; isolated integration database removed.
- Browser checks include hero-first order, unique reports and images, desktop/mobile layouts, eight sport desks, photo credits, account and publishing workflows, permissions and supporter features.
- Desktop and mobile screenshots inspected. Final follow-up corrects punctuation in header/loading text only.

This validates the local production build. No hosting deployment was performed. Production secrets, database connectivity, external media services and performance still need verification in the hosting environment; see the README deployment instructions. The 12 September report records earlier environment, dependency and load checks and should not be read as a new run of those checks.

## Photo-card follow-up

Eight homepage sport cards now use the existing distinct, credited Ugandan archive images. Their photos are reserved in the homepage feed to prevent repetition across sections. Card text wraps, the smallest screens use one column, keyboard focus is visible, and entrance/hover effects respect reduced-motion preferences. Facebook profile and photo URLs could not be retrieved (fetch failure/throttling); no Man Chocho photographs or unverified post claims were imported.

Validation: production build, ESLint and four unit tests passed. Three targeted browser tests passed, covering homepage uniqueness, eight sport desks, credit links, card text at 320/390/768/1024/1440px, image loading, keyboard focus and motion preferences. Temporary Playwright output is now excluded from ESLint to avoid a directory-removal race during concurrent checks. The earlier full 19-test result above belongs to the preceding redesign run.
