# China Workday API — STATUS 2026-12-26

MVP built + QA-verified locally (see qa/). Zero paid services registered; nothing deployed yet.

## Done
- `data/holidays.json` — 2025–2027 official schedules incl. makeup workdays (reused Apify asset data)
- `src/calendar.js` + `src/worker.js` — Cloudflare Worker, 7 endpoints + /health, CORS, optional X-Api-Key gate
- `public/index.html` — landing page with live demo (visible button, mobile layout)
- `docs/API.md`, `README.md`, `wrangler.toml`, local server `scripts/serve.mjs`
- Tests: `npm test` (endpoint suite incl. 调休 cases, errors, auth gate)

## Next — needs parent-agent browser / user (not done here)
1. Cloudflare free account + `npx wrangler deploy` (Google login; no card for Workers free tier — stop if card asked)
2. Creem merchant signup (individual, Alipay payout) → $9/month Pro product + checkout link on landing page; key issuance flow (manual keys in API_KEYS secret for first customers)
3. RapidAPI provider listing (free) pointing at deployed Worker; pricing tiers mirror Free/Pro
4. Distribution: dev.to post + GitHub public repo/SDK + SEO pages ("china makeup workday 2026" etc.)
5. Webhook change-alerts: manual send when new 国办 notice drops (automate later)

## Odds (from REPORT.md)
90-day first paying customer 15–25%; $100 MRR 5–10%. Bottleneck is distribution, not build.
