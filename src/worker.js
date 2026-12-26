// Cloudflare Worker entry. Deploy: npx wrangler deploy (free tier).
// Optional env: API_KEYS="key1,key2" -> /v1/* requires X-Api-Key header.
// Landing page is served from public/ via wrangler [assets]; API paths handled here.
import { checkDate, nextWorkday, countWorkingDays, addWorkingDays, listHolidays, nextHoliday, SUPPORTED_YEARS, DATA_SOURCE } from './calendar.js';
import holidaysData from '../data/holidays.json' with { type: 'json' };

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, X-Api-Key',
};
const json = (obj, status = 200, extra = {}) =>
  new Response(JSON.stringify(obj, null, 2), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'public, max-age=86400', ...CORS, ...extra } });
const err = (msg, status = 400) => json({ status: 'error', error: msg }, status, { 'Cache-Control': 'no-store' });
const wrap = (r) => (r.status === 'error' ? err(r.error) : json(r));

export async function handleRequest(request, env = {}) {
  const url = new URL(request.url);
  const p = url.pathname.replace(/\/+$/, '') || '/';
  const q = url.searchParams;
  if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS });
  if (request.method !== 'GET') return err('Method not allowed', 405);

  if (p === '/' || p === '/health') {
    // In production the landing page asset wins for '/'; this is the API index / health check.
    if (p === '/health') return json({ status: 'ok', service: 'china-workday-api', supportedYears: SUPPORTED_YEARS, source: DATA_SOURCE });
    if (env.ASSETS) { const r = await env.ASSETS.fetch(request); if (r.status !== 404) return r; }
    return json({ status: 'ok', service: 'China Workday API', docs: '/docs', endpoints: ['/v1/is-workday?date=YYYY-MM-DD', '/v1/next-workday?date=YYYY-MM-DD', '/v1/count?start=&end=', '/v1/add?date=&days=', '/v1/holidays?year=', '/v1/next-holiday?date=', '/v1/calendar/{year}.json'] });
  }

  if (p.startsWith('/v1/')) {
    const keys = (env.API_KEYS || '').split(',').map((s) => s.trim()).filter(Boolean);
    if (keys.length && !keys.includes(request.headers.get('x-api-key') || '')) {
      return err('Missing or invalid X-Api-Key. Free tier: 100 req/month; Pro $9/month: 10,000 req/month + change webhooks.', 401);
    }
    switch (p) {
      case '/v1/is-workday': return wrap(checkDate(q.get('date')));
      case '/v1/next-workday': return wrap(nextWorkday(q.get('date'), q.get('inclusive') === 'true'));
      case '/v1/count': return wrap(countWorkingDays(q.get('start'), q.get('end')));
      case '/v1/add': return wrap(addWorkingDays(q.get('date'), Number(q.get('days'))));
      case '/v1/holidays': return wrap(listHolidays(Number(q.get('year'))));
      case '/v1/next-holiday': return wrap(nextHoliday(q.get('date')));
      default: {
        const m = p.match(/^\/v1\/calendar\/(\d{4})\.json$/);
        if (m) {
          const year = Number(m[1]);
          if (!SUPPORTED_YEARS.includes(year)) return err(`Year ${year} not supported (supported: ${SUPPORTED_YEARS.join(', ')})`);
          return json({ country: 'CN', year, source: DATA_SOURCE, holidays: holidaysData.holidays[year] });
        }
        return err(`Unknown endpoint ${p}. See / for the endpoint list.`, 404);
      }
    }
  }
  if (env.ASSETS) return env.ASSETS.fetch(request);
  return err('Not found', 404);
}

export default { fetch: (request, env) => handleRequest(request, env) };
