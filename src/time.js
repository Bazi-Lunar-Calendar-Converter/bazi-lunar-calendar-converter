const MINUTE = 60_000;
const formatters = new Map();

function formatter(timeZone) {
  if (!formatters.has(timeZone)) {
    formatters.set(timeZone, new Intl.DateTimeFormat('en-US', {
      timeZone, hourCycle: 'h23', era: 'short',
      year: 'numeric', month: 'numeric', day: 'numeric',
      hour: 'numeric', minute: 'numeric', second: 'numeric',
    }));
  }
  return formatters.get(timeZone);
}

/** Offset from UTC in milliseconds, east positive. */
export function offsetAt(timeZone, instant) {
  const p = Object.fromEntries(formatter(timeZone).formatToParts(instant).map((x) => [x.type, x.value]));
  return Date.UTC(+p.year, p.month - 1, +p.day, +p.hour, +p.minute, +p.second) - instant;
}

/** Every UTC instant at which clocks in the zone showed this local time: none, one or two. */
export function instantsFor(timeZone, local) {
  const day = 24 * 60 * MINUTE;
  const offsets = new Set([offsetAt(timeZone, local - day), offsetAt(timeZone, local + day)]);
  return [...offsets]
    .map((offset) => local - offset)
    .filter((instant) => offsetAt(timeZone, instant) === local - instant)
    .sort((a, b) => a - b);
}

/**
 * Standard-time offset for the year. Daylight saving is taken as the difference between
 * the January and July offsets, so a year in which a zone changed its standard time is approximate.
 */
export function standardOffset(timeZone, year) {
  return Math.min(offsetAt(timeZone, Date.UTC(year, 0, 1)), offsetAt(timeZone, Date.UTC(year, 6, 1)));
}

/** Offset of apparent (true) solar time from UTC, in milliseconds; good to about a minute. */
export function solarOffset(longitude, instant) {
  const year = new Date(instant).getUTCFullYear();
  const dayOfYear = (instant - Date.UTC(year, 0, 1)) / (24 * 60 * MINUTE) + 1;
  const b = (2 * Math.PI * (dayOfYear - 81)) / 364;
  const equationOfTime = 9.87 * Math.sin(2 * b) - 7.53 * Math.cos(b) - 1.5 * Math.sin(b);
  return (longitude * 4 + equationOfTime) * MINUTE;
}
