// China mainland working-day logic incl. 调休 makeup workdays.
// Data: ../data/holidays.json (official State Council notices, 2025-2027).
import data from '../data/holidays.json' with { type: 'json' };

export const SUPPORTED_YEARS = data.supportedYears;
export const HOLIDAYS = data.holidays;
export const DATA_SOURCE = data.source;

const DAY_MS = 86400000;
const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export function parseDate(str) {
  if (typeof str !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(str.trim())) return null;
  const [y, m, d] = str.trim().split('-').map(Number);
  const t = Date.UTC(y, m - 1, d);
  const dt = new Date(t);
  if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== m - 1 || dt.getUTCDate() !== d) return null;
  return t;
}
export const formatDate = (t) => new Date(t).toISOString().slice(0, 10);
const unsupported = (y) => `Year ${y} not supported yet (supported: ${SUPPORTED_YEARS.join(', ')}). Official schedules are announced each autumn for the following year.`;

function holidayFor(t) {
  const year = new Date(t).getUTCFullYear();
  for (const h of HOLIDAYS[year] || []) if (t >= parseDate(h.start) && t <= parseDate(h.end)) return h;
  return null;
}
function makeupFor(t) {
  const ds = formatDate(t);
  for (const year of SUPPORTED_YEARS) for (const h of HOLIDAYS[year]) if (h.makeupWorkdays.includes(ds)) return h;
  return null;
}

export function checkDate(dateStr) {
  const t = parseDate(dateStr);
  if (t === null) return { date: dateStr ?? null, status: 'error', error: 'Invalid date, expected YYYY-MM-DD' };
  const year = new Date(t).getUTCFullYear();
  if (!SUPPORTED_YEARS.includes(year)) return { date: formatDate(t), status: 'error', error: unsupported(year) };
  const dow = new Date(t).getUTCDay();
  const isWeekend = dow === 0 || dow === 6;
  const holiday = holidayFor(t);
  const makeup = makeupFor(t);
  let dayType, isWorkingDay;
  if (holiday) { dayType = 'public_holiday'; isWorkingDay = false; }
  else if (makeup) { dayType = 'makeup_workday'; isWorkingDay = true; }
  else if (isWeekend) { dayType = 'weekend'; isWorkingDay = false; }
  else { dayType = 'working_day'; isWorkingDay = true; }
  return {
    date: formatDate(t), weekday: WEEKDAYS[dow], isWorkingDay,
    isPublicHoliday: Boolean(holiday), isMakeupWorkday: Boolean(makeup), isWeekend, dayType,
    holidayNameEn: holiday?.nameEn ?? null, holidayNameZh: holiday?.nameZh ?? null,
    makeupForHolidayEn: makeup?.nameEn ?? null, makeupForHolidayZh: makeup?.nameZh ?? null,
    status: 'ok',
  };
}

export function nextWorkday(dateStr, inclusive = false) {
  const t0 = parseDate(dateStr);
  if (t0 === null) return { status: 'error', error: 'date must be YYYY-MM-DD' };
  let t = inclusive ? t0 : t0 + DAY_MS;
  for (let i = 0; i < 370; i++, t += DAY_MS) {
    const y = new Date(t).getUTCFullYear();
    if (!SUPPORTED_YEARS.includes(y)) return { status: 'error', error: unsupported(y) };
    const r = checkDate(formatDate(t));
    if (r.isWorkingDay) return { fromDate: formatDate(t0), inclusive, nextWorkday: r.date, weekday: r.weekday, dayType: r.dayType, isMakeupWorkday: r.isMakeupWorkday, status: 'ok' };
  }
  return { status: 'error', error: 'No working day found within 370 days' };
}

export function countWorkingDays(startStr, endStr) {
  const s = parseDate(startStr), e = parseDate(endStr);
  if (s === null || e === null) return { status: 'error', error: 'start and end must be YYYY-MM-DD' };
  if (e < s) return { status: 'error', error: 'end is before start' };
  if ((e - s) / DAY_MS > 1096) return { status: 'error', error: 'Range too large (max ~3 years)' };
  for (const t of [s, e]) { const y = new Date(t).getUTCFullYear(); if (!SUPPORTED_YEARS.includes(y)) return { status: 'error', error: unsupported(y) }; }
  let working = 0, holidays = 0, makeup = 0, weekends = 0;
  for (let t = s; t <= e; t += DAY_MS) {
    const r = checkDate(formatDate(t));
    if (r.isWorkingDay) working++;
    if (r.isPublicHoliday) holidays++;
    if (r.isMakeupWorkday) makeup++;
    if (r.dayType === 'weekend') weekends++;
  }
  return { startDate: formatDate(s), endDate: formatDate(e), calendarDays: Math.round((e - s) / DAY_MS) + 1, workingDays: working, publicHolidayDays: holidays, makeupWorkdays: makeup, weekendDays: weekends, status: 'ok' };
}

export function addWorkingDays(startStr, n) {
  const s = parseDate(startStr);
  if (s === null) return { status: 'error', error: 'date must be YYYY-MM-DD' };
  if (!Number.isInteger(n) || Math.abs(n) > 730) return { status: 'error', error: 'days must be an integer between -730 and 730' };
  const y0 = new Date(s).getUTCFullYear();
  if (!SUPPORTED_YEARS.includes(y0)) return { status: 'error', error: unsupported(y0) };
  if (n === 0) return { startDate: formatDate(s), workingDaysAdded: 0, resultDate: formatDate(s), result: checkDate(formatDate(s)), status: 'ok' };
  const step = n > 0 ? DAY_MS : -DAY_MS;
  let remaining = Math.abs(n), t = s;
  while (remaining > 0) {
    t += step;
    const y = new Date(t).getUTCFullYear();
    if (!SUPPORTED_YEARS.includes(y)) return { status: 'error', error: unsupported(y) };
    if (checkDate(formatDate(t)).isWorkingDay) remaining--;
  }
  return { startDate: formatDate(s), workingDaysAdded: n, resultDate: formatDate(t), result: checkDate(formatDate(t)), status: 'ok' };
}

export function listHolidays(year) {
  if (!SUPPORTED_YEARS.includes(year)) return { status: 'error', error: unsupported(year) };
  return {
    year, status: 'ok',
    holidays: HOLIDAYS[year].map((h) => ({
      holidayNameEn: h.nameEn, holidayNameZh: h.nameZh, startDate: h.start, endDate: h.end,
      restDays: Math.round((parseDate(h.end) - parseDate(h.start)) / DAY_MS) + 1,
      makeupWorkdays: h.makeupWorkdays,
    })),
  };
}

export function nextHoliday(fromStr) {
  const f = parseDate(fromStr);
  if (f === null) return { status: 'error', error: 'date must be YYYY-MM-DD' };
  const y0 = new Date(f).getUTCFullYear();
  if (!SUPPORTED_YEARS.includes(y0)) return { status: 'error', error: unsupported(y0) };
  for (const year of SUPPORTED_YEARS) for (const h of HOLIDAYS[year]) {
    if (parseDate(h.end) >= f) return {
      fromDate: formatDate(f), holidayNameEn: h.nameEn, holidayNameZh: h.nameZh,
      startDate: h.start, endDate: h.end,
      restDays: Math.round((parseDate(h.end) - parseDate(h.start)) / DAY_MS) + 1,
      makeupWorkdays: h.makeupWorkdays,
      daysUntilStart: Math.max(0, Math.round((parseDate(h.start) - f) / DAY_MS)),
      isOngoing: f >= parseDate(h.start) && f <= parseDate(h.end), status: 'ok',
    };
  }
  return { fromDate: formatDate(f), status: 'error', error: 'No upcoming holiday in supported years; next official schedule not yet announced' };
}
