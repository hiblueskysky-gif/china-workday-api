// Precompute static JSON for GitHub Pages (no server / query params needed).
import { readFileSync, writeFileSync } from 'node:fs';
import { createCalendar } from '../china-workday.js';
const data = JSON.parse(readFileSync(new URL('../data/holidays.json', import.meta.url), 'utf8'));
const cal = createCalendar(data);
for (const year of data.supportedYears) {
  const days = {};
  for (let t = Date.UTC(year,0,1); new Date(t).getUTCFullYear()===year; t += 86400000) {
    const ds = cal.formatDate(t); const r = cal.checkDate(ds);
    days[ds] = { weekday:r.weekday, isWorkingDay:r.isWorkingDay, dayType:r.dayType,
      ...(r.holidayNameEn?{holidayNameEn:r.holidayNameEn,holidayNameZh:r.holidayNameZh}:{}),
      ...(r.isMakeupWorkday?{makeupForHolidayEn:r.makeupForHolidayEn,makeupForHolidayZh:r.makeupForHolidayZh}:{}) };
  }
  const working = Object.values(days).filter(d=>d.isWorkingDay).length;
  writeFileSync(new URL(`../data/calendar-${year}.json`, import.meta.url),
    JSON.stringify({country:'CN',year,timezone:data.timezone,source:data.source,workingDays:working,days},null,1)+'\n');
  writeFileSync(new URL(`../data/holidays-${year}.json`, import.meta.url),
    JSON.stringify({country:'CN',...cal.listHolidays(year),source:data.source},null,2)+'\n');
  console.log(year, Object.keys(days).length, 'days,', working, 'working');
}
