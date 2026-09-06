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
npx tsc --noEmit
npm run build
npm run stress
```

The stress runner accepts `STRESS_BASE_URL`, `STRESS_REQUESTS` and `STRESS_CONCURRENCY`.

## Source policy

Third-party links remain attributed to their publishers. Missing local results are never guessed. Authorised newsroom users can publish verified competition, team, venue and homepage content through the role-based dashboard.
