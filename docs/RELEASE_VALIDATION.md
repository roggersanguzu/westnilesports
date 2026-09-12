# Release validation — 12 September 2026

The official supplied logo is installed on the homepage, authentication pages, account and dashboard. A leopard-head derivative supplies the favicon, Apple touch icon and manifest icons. Latest reporting appears before the homepage hero, merges newsroom and archived news by publication date, and refreshes every minute. Draft reports receive their publication timestamp when published; editing a published report preserves its position.

The release includes the existing database-backed supporter, news archive, newsletter, analytics and admin editing work. Verification found and fixed concurrent MongoDB DNS fallback attempts, stale live text restored by the language helper, and the publication-date issue.

## Checks completed

| Check | Result |
| --- | --- |
| Production build, including TypeScript | Passed on Next.js 16.3.5 |
| ESLint | Passed |
| Connection regression tests | 2 passed; concurrent fallback, unavailable resolver and retry behavior |
| Playwright against production build | 17 passed in 3.5 minutes; isolated database removed |
| Environment audit | 0 errors, 0 warnings; no values displayed |
| Production dependency audit | 0 known vulnerabilities |
| HTTP load check | 120 requests, 20 concurrent, 0 failures |
| Configured database smoke check | Health ready/connected; 114 published archive reports and 6 supporter features |
| Staged diff | Whitespace check passed; environment files and test credentials excluded |

Browser and API checks cover registration, login, role restrictions, draft publication, latest-first ordering, owner-scoped submissions, idempotency, editing conflicts, contact/newsletter persistence, dataset edits, analytics access, mobile layout, icon responses, microphone recording, audio persistence and owner/admin access restrictions.

Next.js was upgraded from 16.3.0 after the dependency audit identified the [Windows server advisory](https://github.com/advisories/GHSA-p293-qw3h-jr36) and [image optimization advisory](https://github.com/advisories/GHSA-2xp9-vwfh-vxw4).

## Deployment limits

These are local production-build checks, not validation of a deployed domain or every possible workflow. Atlas/DNS connectivity was intermittent during earlier runs. The final HTTP load run passed, but p50 was 1,209 ms, p95 15,755 ms and maximum 25,400 ms, so this is not a production performance guarantee. Measure latency from the actual hosting region before launch.

Next.js logged interrupted response streams during rapid browser navigation and Mongoose logged deprecated `new` options; these did not fail the final suite. External sports-provider availability and Cloudinary uploads require checks in the target hosting environment.

Follow the README deployment steps, configure the production HTTPS domain and secrets, verify database network access and cron configuration, and smoke-test publishing, accounts and media on the deployed domain. No hosting deployment was performed in this release task.
