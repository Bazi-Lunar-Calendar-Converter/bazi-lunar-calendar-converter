import { SolarTime } from 'tyme4ts';
import { advise } from './advice.js';
import { analyse } from './analysis.js';
import { STEMS, BRANCHES, ELEMENTS } from './terms.js';
import { instantsFor, offsetAt, solarOffset, standardOffset } from './time.js';

const MINUTE = 60_000;
const CHINA_OFFSET = 8 * 60 * MINUTE;

function solarTime(ms) {
  const d = new Date(ms);
  return SolarTime.fromYmdHms(
    d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate(),
    d.getUTCHours(), d.getUTCMinutes(), d.getUTCSeconds(),
  );
}

/** An input error. code names the cases a page may want to word itself. */
const inputError = (code, message) => Object.assign(new RangeError(message), { code });

function parseDate(date) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date ?? '');
  if (!m) throw new RangeError('date must be YYYY-MM-DD');
  const [year, month, day] = m.slice(1).map(Number);
  const ms = Date.UTC(year, month - 1, day);
  if (new Date(ms).toISOString().slice(0, 10) !== date) throw new RangeError(`date does not exist: ${date}`);
  if (year < 1900 || year > 2100) throw inputError('year', 'year must be from 1900 to 2100');
  return { year, midnight: ms };
}

function parseClock(text) {
  const m = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(text);
  if (!m) throw new RangeError('time must be HH:MM or HH:MM-HH:MM');
  return m[1] * 60 + +m[2];
}

/** Minutes of the birth date covered by the input. A range past midnight wraps within the same date. */
function minutesOf(time) {
  if (time == null) return Array.from({ length: 1440 }, (_, i) => i);
  const [from, to] = time.split('-').map(parseClock);
  if (to === undefined) return [from];
  if (time.split('-').length > 2 || from === to) throw new RangeError('time must be HH:MM or HH:MM-HH:MM');
  const range = (a, b) => Array.from({ length: b - a }, (_, i) => a + i);
  return from < to ? range(from, to) : [...range(0, to), ...range(from, 1440)];
}

function describePillar(name) {
  const [s, b] = name;
  return {
    chinese: name,
    pinyin: `${STEMS[s].pinyin} ${BRANCHES[b].pinyin}`,
    stem: { chinese: s, ...STEMS[s] },
    branch: { chinese: b, ...BRANCHES[b] },
  };
}

function pillarsAt(instant, localMs, dayBoundary) {
  // Solar terms are moments in absolute time, and tyme4ts tabulates them in China time.
  const absolute = solarTime(instant + CHINA_OFFSET).getLunarHour().getEightChar();
  // The day and hour follow the sun at the birthplace.
  const local = solarTime(localMs);
  const chart = local.getLunarHour().getEightChar();
  const day = dayBoundary === 'midnight'
    ? local.getSolarDay().getLunarDay().getSixtyCycle()
    : chart.getDay();
  return [absolute.getYear(), absolute.getMonth(), day, chart.getHour()].map((p) => p.getName());
}

function buildChart({ names, instant }) {
  const [year, month, day, hour] = names.map(describePillar);
  const pillars = { year, month, day, hour: hour ?? null };
  const elements = Object.fromEntries(ELEMENTS.map((e) => [e, 0]));
  for (const p of [year, month, day, hour]) {
    if (!p) continue;
    elements[p.stem.element] += 1;
    elements[p.branch.element] += 1;
  }
  // Strength depends on the hour, so there is no analysis or advice without it.
  const analysis = hour ? analyse(pillars, instant) : null;
  return {
    pillars,
    dayMaster: day.stem,
    zodiacBySolarYear: year.branch.animal,
    elements,
    analysis,
    advice: analysis && advise(analysis, day.stem.element),
  };
}

/** Minutes from a time to the nearest change of double-hour, which falls on every odd hour. */
function minutesToHourChange(local) {
  const minutes = Number(local.slice(11, 13)) * 60 + Number(local.slice(14, 16));
  const past = (minutes + 60) % 120;
  return Math.min(past, 120 - past);
}

function lunarDateOf(midnight) {
  const lunarDay = solarTime(midnight).getSolarDay().getLunarDay();
  const lunarMonth = lunarDay.getLunarMonth();
  const lunarYear = lunarMonth.getLunarYear();
  const yearPillar = describePillar(lunarYear.getSixtyCycle().getName());
  return {
    lunarDate: {
      year: lunarYear.getYear(),
      month: Math.abs(lunarMonth.getMonthWithLeap()),
      day: lunarDay.getDay(),
      isLeapMonth: lunarMonth.isLeap(),
      chinese: lunarDay.toString(),
      yearPillar,
    },
    zodiac: yearPillar.branch.animal,
  };
}

/**
 * Convert a birth date and time to the lunar date, zodiac animal, Four Pillars and Five Elements.
 *
 * @param {object} birth
 * @param {string} birth.date Gregorian date at the birthplace, YYYY-MM-DD.
 * @param {string} [birth.time] Clock time HH:MM, or a range HH:MM-HH:MM (end excluded). Omit if unknown.
 * @param {string} birth.timeZone IANA zone of the birthplace, such as Europe/Berlin.
 * @param {number} [birth.longitude] Degrees, east positive. When given, day and hour use true solar time.
 * @param {'zi'|'midnight'} [birth.dayBoundary] Whether the day pillar changes at 23:00 (default) or 00:00.
 */
export function convert({ date, time, timeZone, longitude, dayBoundary = 'zi' }) {
  const { year, midnight } = parseDate(date);
  if (!timeZone) throw new RangeError('timeZone is required, for example Europe/Berlin');
  if (!['zi', 'midnight'].includes(dayBoundary)) throw new RangeError("dayBoundary must be 'zi' or 'midnight'");
  if (longitude !== undefined && !(Number.isFinite(longitude) && Math.abs(longitude) <= 180)) {
    throw inputError('longitude', 'longitude must be from -180 to 180');
  }

  const standard = standardOffset(timeZone, year);
  const found = new Map();
  const daylightSaving = new Set();
  const timesUsed = new Set();
  const standardDates = new Set();
  for (const minute of minutesOf(time)) {
    for (const instant of instantsFor(timeZone, midnight + minute * MINUTE)) {
      const offset = longitude === undefined ? standard : solarOffset(longitude, instant);
      const names = pillarsAt(instant, instant + offset, dayBoundary);
      standardDates.add(Date.parse(new Date(instant + standard).toISOString().slice(0, 10)));
      daylightSaving.add((offsetAt(timeZone, instant) - standard) / MINUTE);
      timesUsed.add(new Date(instant + offset).toISOString().slice(0, 16));
      if (time == null) names.pop();
      // The first moment that gives a chart stands for it.
      if (!found.has(names.join(' '))) found.set(names.join(' '), { names, instant });
    }
  }
  if (found.size === 0) throw inputError('skipped', `${date} ${time} was skipped by a clock change in ${timeZone}`);

  const charts = [...found.values()].map(buildChart);
  const exactTimes = /^\d\d:\d\d$/.test(time ?? '') ? [...timesUsed] : [];
  return {
    // Just after midnight in summer, standard time is still on the previous day.
    ...lunarDateOf(standardDates.size === 1 ? [...standardDates][0] : midnight),
    // Minutes of daylight saving in force. Two values mean the clocks changed within the input.
    daylightSavingMinutes: [...daylightSaving],
    // Standard or true solar time behind the day and hour pillars, for an exact birth time.
    timesUsed: exactTimes,
    // An exact time this close to a change of double-hour deserves a second look at the birth record.
    nearHourChange: exactTimes.some((t) => minutesToHourChange(t) <= 15),
    certain: charts.length === 1,
    charts,
  };
}
