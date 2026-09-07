# Public navigation audit

September 2026

## Destination behavior

| Entry | Destination |
| --- | --- |
| Top stories | Latest source summaries and published newsroom articles |
| Breaking / analysis / opinion / transfers | Separate headings, filtered collections and category layouts |
| West Nile | Regional keyword filter; club and district searches retain their query |
| Sport desks | Sport-specific feeds and internal source-summary reading |
| Trending | Published newsroom articles ranked by stored view counts |
| All competitions | Five-level league directory |
| Individual league | That league's fixtures, results and standings |
| Live / fixtures / results / tables | Separate match views; fixture cards expand inside the site |
| Club profile | Club reporting, squad records and club-filtered fixtures |
| Following | Browser-persisted club selection and club coverage links |
| Hot Takes | Private argument notebook |
| Predictions | Private score-prediction notebook |
| Referee review | Private match/referee notes and consistency rating |
| Fan Voice | Microphone recording, preview and download; ten-second limit |
| Badges | Milestones calculated from the browser's saved supporter activity |
| Venue guides | Arrival checklist, away-day planning and Namboole reference |

Unknown section and supporter routes no longer silently reuse unrelated content. Related-reading links lead to results, fixtures and analysis separately. The homepage supporter section precedes latest reporting and no longer shows pretend public reaction counts.

## Content boundaries

News cards open internal summaries with publisher attribution. Original-source references remain available for verification; the application does not copy full third-party articles. Man Chocho's supplied references remain clearly marked as unverified links because Facebook prevented retrieval and republication permission was not supplied.

The Namboole western-gate photograph is by Ssemmanda will, dated 6 February 2025, from Wikimedia Commons under CC0. It was resized to 1600px and converted to WebP. `/image-credits` records the source and licence. Other existing editorial assets were retained.

Supporter tools save privately in browser storage. They do not submit public community votes, publish audio, or provide server-scored predictions. Empty editorial categories remain empty rather than recycling unrelated stories.

## Checks

Run `npm run build`, `npm run lint` and `npm run test:e2e`.

The Playwright suite covers distinct destinations, category filtering, internal news links, browser-persisted following, supporter placement, 16-card match pagination, venue guides and mobile overflow. It uses installed Chrome and starts the production build on port 3120. Feed fixtures are mocked in deterministic UI tests; live-source availability is a separate runtime check.

Authenticated administration, payments and externally published community activity are outside this public navigation change. No credentials or environment files are included in the commit.
