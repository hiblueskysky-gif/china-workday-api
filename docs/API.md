# China Workday API — Reference

Base URL (after deploy): `https://china-workday-api.<account>.workers.dev`
All dates `YYYY-MM-DD`, timezone Asia/Shanghai (dates are calendar dates, no time component).
Supported years: **2025, 2026, 2027** (official schedules; next year added each autumn).
Auth: free demo open; paid keys via `X-Api-Key` header once `API_KEYS` secret is set.
Errors: HTTP 400/401/404 with `{"status":"error","error":"..."}`. CORS open (`*`).

## GET /v1/is-workday?date=2026-02-14
```json
{"date":"2026-02-14","weekday":"Saturday","isWorkingDay":true,"isPublicHoliday":false,
 "isMakeupWorkday":true,"isWeekend":true,"dayType":"makeup_workday","holidayNameEn":null,
 "holidayNameZh":null,"makeupForHolidayEn":"Spring Festival (Chinese New Year)",
 "makeupForHolidayZh":"春节","status":"ok"}
```
`dayType`: `working_day` | `weekend` | `public_holiday` | `makeup_workday`.

## GET /v1/next-workday?date=2026-02-14[&inclusive=true]
Next working day strictly after `date` (or on/after with `inclusive=true`).
`{"fromDate":"2026-02-14","nextWorkday":"2026-02-24","weekday":"Tuesday","dayType":"working_day","isMakeupWorkday":false,"status":"ok"}`

## GET /v1/count?start=2026-09-25&end=2026-10-10
Inclusive range counts: `calendarDays, workingDays, publicHolidayDays, makeupWorkdays, weekendDays`.

## GET /v1/add?date=2026-02-13&days=2
Add N working days (negative allowed, |N| ≤ 730) → `resultDate` + full `result` day object.
Example: Fri 2026-02-13 +2 = Tue 2026-02-24 (Sat 02-14 is a makeup workday, then Spring Festival).

## GET /v1/holidays?year=2027
All holiday periods: name EN/ZH, start/end, restDays, makeupWorkdays[].

## GET /v1/next-holiday?date=2026-12-14
Next or ongoing holiday period, `daysUntilStart`, `isOngoing`.

## GET /v1/calendar/{year}.json
Static JSON of that year's periods for offline bundling.

## GET /health
`{"status":"ok","supportedYears":[2025,2026,2027],"source":"..."}`

## Pricing
| Tier | Price | Quota | Extras |
|---|---|---|---|
| Free | $0 | 100 req/month | all endpoints |
| Pro | $9/month | 10,000 req/month | schedule-change webhooks, priority support |

## Data provenance & limits
Transcribed from 国务院办公厅 notices: 2025 国办发明电〔2024〕12号， 2026 国办发明电〔2025〕7号， 2027 国办发明电〔2026〕10号. Mainland China only (not HK/TW). Emergency schedule changes （临时调休） are reflected via webhook + data update on Pro. Confirm critical payroll runs against the official notice.
