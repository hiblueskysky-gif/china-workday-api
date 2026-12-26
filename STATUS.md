# China Workday API — STATUS 2026-12-26

**DEPLOYED 2026-12-26 (GitHub Pages, zero paid): https://hiblueskysky-gif.github.io/china-workday-api/**
Repo: https://github.com/hiblueskysky-gif/china-workday-api (public, MIT)
Static edition: root `index.html` landing + live demo (local JS calc), `china-workday.js` ESM SDK,
`data/holidays.json` + precomputed `data/calendar-{2025,2026,2027}.json` / `holidays-{year}.json`
(regenerate: `node scripts/generate-static.mjs`). Pages source: main / root, https enforced.
QA: 44 assertions pass; local multi-size screenshots qa/pages-{390x844,1280x900}.png reviewed
(demo verdict ✓ makeup workday); live index/SDK/calendar JSON curl 200 + visitor fetch verified.
Note: headless Chromium in VM cannot reach external sites (proxy), so live screenshot not captured;
live demo JS is identical to locally screenshot-verified build.

## Done
- `data/holidays.json` — 2025–2027 official schedules incl. makeup workdays (reused Apify asset data)
- `src/calendar.js` + `src/worker.js` — Cloudflare Worker, 7 endpoints + /health, CORS, optional X-Api-Key gate
- `public/index.html` — landing page with live demo (visible button, mobile layout)
- `docs/API.md`, `README.md`, `wrangler.toml`, local server `scripts/serve.mjs`
- Tests: `npm test` (endpoint suite incl. 调休 cases, errors, auth gate)

## Next — needs parent-agent browser / user (not done here)
1. ~~Cloudflare deploy~~ superseded by GitHub Pages static edition; Worker kept for Pro runtime when paying users appear
2. Creem merchant signup (individual, Alipay payout) → $9/month Pro product + checkout link on landing page; key issuance flow (manual keys in API_KEYS secret for first customers)
3. RapidAPI provider listing (free) pointing at deployed Worker; pricing tiers mirror Free/Pro
4. Distribution: dev.to post + GitHub public repo/SDK + SEO pages ("china makeup workday 2026" etc.)
5. Webhook change-alerts: manual send when new 国办 notice drops (automate later)

## Odds (from REPORT.md)
90-day first paying customer 15–25%; $100 MRR 5–10%. Bottleneck is distribution, not build.
