import assert from 'node:assert';
import { handleRequest } from '../src/worker.js';

let passed = 0;
async function get(path, env = {}, headers = {}) {
  const r = await handleRequest(new Request('http://test' + path, { headers }), env);
  return { status: r.status, body: await r.json(), headers: r.headers };
}
const eq = (a, b, msg) => { assert.equal(a, b, msg); passed++; };

// Health + index
let r = await get('/health'); eq(r.status, 200); eq(r.body.status, 'ok');
r = await get('/'); eq(r.body.service, 'China Workday API');

// Makeup workday Saturday (Spring Festival swap) — the core differentiator
r = await get('/v1/is-workday?date=2026-02-14');
eq(r.body.dayType, 'makeup_workday'); eq(r.body.isWorkingDay, true); eq(r.body.weekday, 'Saturday');
assert.match(r.body.makeupForHolidayEn, /Spring Festival/); passed++;

// Holiday / weekend / normal / invalid / unsupported
r = await get('/v1/is-workday?date=2026-02-17'); eq(r.body.dayType, 'public_holiday'); eq(r.body.isWorkingDay, false);
r = await get('/v1/is-workday?date=2026-12-13'); eq(r.body.dayType, 'weekend');
r = await get('/v1/is-workday?date=2026-12-14'); eq(r.body.dayType, 'working_day');
r = await get('/v1/is-workday?date=2026-02-30'); eq(r.status, 400);
r = await get('/v1/is-workday?date=2028-01-01'); eq(r.status, 400);
r = await get('/v1/is-workday'); eq(r.status, 400);

// Next workday across Spring Festival: Fri 2026-02-13 -> Sat 02-14 makeup; from 02-14 -> Tue 02-24
r = await get('/v1/next-workday?date=2026-02-13'); eq(r.body.nextWorkday, '2026-02-14'); eq(r.body.isMakeupWorkday, true);
r = await get('/v1/next-workday?date=2026-02-14'); eq(r.body.nextWorkday, '2026-02-24');
r = await get('/v1/next-workday?date=2026-02-14&inclusive=true'); eq(r.body.nextWorkday, '2026-02-14');

// Count Sep25-Oct10 2026: working 6 (Sep28-30, Oct8-9, Oct10 makeup), holiday 10
r = await get('/v1/count?start=2026-09-25&end=2026-10-10');
eq(r.body.workingDays, 6); eq(r.body.publicHolidayDays, 10); eq(r.body.makeupWorkdays, 1);
r = await get('/v1/count?start=2026-10-10&end=2026-09-25'); eq(r.status, 400);

// Add working days both directions
r = await get('/v1/add?date=2026-02-13&days=2'); eq(r.body.resultDate, '2026-02-24');
r = await get('/v1/add?date=2026-02-24&days=-2'); eq(r.body.resultDate, '2026-02-13');
r = await get('/v1/add?date=2026-02-13&days=abc'); eq(r.status, 400);

// Holidays list + next holiday + static JSON
r = await get('/v1/holidays?year=2027'); eq(r.body.holidays.length, 7);
eq(r.body.holidays.reduce((a, h) => a + h.makeupWorkdays.length, 0), 5);
r = await get('/v1/holidays?year=2030'); eq(r.status, 400);
r = await get('/v1/next-holiday?date=2026-12-14'); eq(r.body.startDate, '2027-01-01'); eq(r.body.daysUntilStart, 18);
r = await get('/v1/calendar/2026.json'); eq(r.status, 200); eq(r.body.holidays.length, 7);
r = await get('/v1/calendar/2030.json'); eq(r.status, 400);
r = await get('/v1/nope'); eq(r.status, 404);

// CORS preflight
const pre = await handleRequest(new Request('http://test/v1/is-workday', { method: 'OPTIONS' }), {});
eq(pre.status, 204); eq(pre.headers.get('access-control-allow-origin'), '*');

// API-key gate when API_KEYS set
r = await get('/v1/is-workday?date=2026-12-14', { API_KEYS: 'secret1,secret2' }); eq(r.status, 401);
r = await get('/v1/is-workday?date=2026-12-14', { API_KEYS: 'secret1' }, { 'x-api-key': 'secret1' }); eq(r.status, 200);
r = await get('/health', { API_KEYS: 'secret1' }); eq(r.status, 200);

console.log(`All ${passed} assertions passed.`);

// GitHub Pages SDK (static JSON + client-side calc)
import { createCalendar } from '../china-workday.js';
import { readFileSync } from 'node:fs';
const cal = createCalendar(JSON.parse(readFileSync(new URL('../data/holidays.json', import.meta.url), 'utf8')));
eq(cal.checkDate('2026-02-14').dayType, 'makeup_workday');
eq(cal.nextWorkday('2026-02-14').nextWorkday, '2026-02-24');
eq(cal.countWorkingDays('2026-09-25','2026-10-10').workingDays, 6);
const cal2026 = JSON.parse(readFileSync(new URL('../data/calendar-2026.json', import.meta.url), 'utf8'));
eq(Object.keys(cal2026.days).length, 365); eq(cal2026.days['2026-02-14'].isWorkingDay, true);
console.log(`SDK assertions included; total ${passed}`);
