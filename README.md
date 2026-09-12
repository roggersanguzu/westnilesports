# West Nile Sports

West Nile Sports is a responsive regional sports newsroom for West Nile, Uganda. The public experience prioritises the FUFA Big League, West Nile Regional League, Fourth Division, district fifth divisions, local clubs, schools and community sport.

## Local competition centre

The league centre provides:

- Uganda Premier League, FUFA Big League and West Nile competition navigation
- summary, news, results, fixtures, standings, transfers and responsible odds views
- selectable fifth division desks for every West Nile district
- attributed records with clear newsroom-managed states where a source has not published data
- automatic refresh with CDN-friendly server caching

Published results and tables are read from Uganda Football and cross-checked through FUFA, official club channels and the linked Flashscore Uganda page. Flashscore data is not republished through an unofficial scraper.

## Run locally

```bash
npm install
npm run env:check
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Use `.env.example` as the configuration reference. Keep real MongoDB, Cloudinary, cron and superadmin values only in `.env.local` or the deployment provider's encrypted environment settings.

## Verification

```bash
npm run lint
npm run test:unit
npx tsc --noEmit
npm run build
npm run test:e2e
npm run stress
```

The stress runner accepts `STRESS_BASE_URL`, `STRESS_REQUESTS` and `STRESS_CONCURRENCY`.

The browser suite starts the production build on port 3120 and uses Google Chrome. It creates a uniquely named `wns_e2e_*` MongoDB database and removes that database afterwards; the configured database user must be allowed to create and drop this test database. Run `npm run build` before the suite. Test session tokens and screenshots stay in the git-ignored `test-results` directory.

## Deployment

Configure the values from `.env.example` in the hosting provider, using the public HTTPS domain for `NEXT_PUBLIC_APP_URL`, a strong `AUTH_SECRET`, and production MongoDB and Cloudinary credentials. Keep secrets out of Git. Use `npm ci`, `npm run build`, and `npm start` on a Node.js host, or use the included Vercel configuration. Configure `CRON_SECRET` for the scheduled source jobs.

For a fresh database, run `node scripts/seed-database.cjs` from an environment with the deployment credentials. This inserts missing newsroom definitions and labelled editorial guides without replacing existing edits, then imports available source reports. Verify `/api/health` returns `ready` and `connected` on the deployed domain, then check account login, publishing and media uploads there.

The supplied official logo is `public/images/official-logo-source.png`. The leopard favicon derivative supplies browser, Apple touch and manifest icons. Homepage reporting combines newsroom and archived reports by publication date, newest first, and refreshes every minute. Draft newsroom reports receive their publication date when first published; ordinary edits preserve that date.

## Source policy

Third-party links remain attributed to their publishers. Missing local results are never guessed. Authorised newsroom users can publish verified competition, team, venue and homepage content through the role-based dashboard.
