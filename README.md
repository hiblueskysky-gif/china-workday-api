# China Workday API

Mainland-China working days that get **调休 (makeup workdays)** right — the Saturdays/Sundays swapped into workdays around Spring Festival, Golden Week etc. Generic holiday APIs miss these; payroll, SLA clocks and shipping cut-offs break.

**Live (free, no key): https://hiblueskysky-gif.github.io/china-workday-api/**

- Data: official State Council General Office notices （国办发明电）, 2025–2027, in [`data/holidays.json`](data/holidays.json)
- Static edition: precomputed JSON + browser/Node ESM SDK, hosted on GitHub Pages
- Hosted Pro ($9/month: API keys, quotas, schedule-change webhooks) — opening soon

## Use the SDK

```js
import { loadCalendar } from 'https://hiblueskysky-gif.github.io/china-workday-api/china-workday.js';
const cal = await loadCalendar();
cal.checkDate('2026-02-14');
// Saturday, but a 调休 makeup workday:
// { date:'2026-02-14', weekday:'Saturday', isWorkingDay:true, dayType:'makeup_workday', ... }
cal.nextWorkday('2026-02-14');                 // 2026-02-24 (skips Spring Festival)
cal.countWorkingDays('2026-09-25','2026-10-10'); // workingDays: 6
cal.addWorkingDays('2026-02-13', 2);           // 2026-02-24
cal.listHolidays(2027); cal.nextHoliday('2026-12-14');
```

(Browser/Deno import the URL directly; Node: download `china-workday.js` + `data/holidays.json`.) Or bundle the data yourself: `createCalendar(data)` with your copy of `holidays.json`.

## Static JSON

| File | Contents |
|---|---|
| `data/holidays.json` | All periods + makeup workdays, 2025–2027 |
| `data/calendar-{2025,2026,2027}.json` | Every day classified (`working_day`/`weekend`/`public_holiday`/`makeup_workday`) |
| `data/holidays-{year}.json` | One year's periods with rest days |

Regenerate after a data update: `node scripts/generate-static.mjs`

## Local dev / hosted API

```bash
npm test            # endpoint + SDK test suite
npm run serve       # http://localhost:8787 (landing + Worker API)
```

The Cloudflare Worker edition (`src/worker.js`, `/v1/*` endpoints, optional `X-Api-Key` gate) is the future Pro runtime; see [docs/API.md](docs/API.md) and [STATUS.md](STATUS.md).

Data provenance: 国务院办公厅 notices 2025 国办发明电〔2024〕12号； 2026 国办发明电〔2025〕7号； 2027 国办发明电〔2026〕10号. Mainland China only (not HK/TW). Confirm critical payroll runs against the official notice.
