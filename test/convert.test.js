import test from 'node:test';
import assert from 'node:assert/strict';
import { convert } from '../src/index.js';

const CHINA = 'Asia/Shanghai';
const pillars = (chart) => Object.values(chart.pillars).filter(Boolean).map((p) => p.chinese).join(' ');
const only = (birth) => {
  const result = convert(birth);
  assert.equal(result.certain, true);
  return pillars(result.charts[0]);
};

test('converts a birth in China', () => {
  const r = convert({ date: '2000-01-01', time: '12:00', timeZone: CHINA });
  assert.equal(pillars(r.charts[0]), '己卯 丙子 戊午 戊午');
  const { yearPillar, ...lunarDate } = r.lunarDate;
  assert.deepEqual(lunarDate, { year: 1999, month: 11, day: 25, isLeapMonth: false, chinese: '农历己卯年十一月廿五' });
  assert.equal(yearPillar.pinyin, 'Ji Mao');
  assert.equal(r.zodiac, 'Rabbit');
  assert.equal(r.charts[0].dayMaster.element, 'Earth');
  assert.deepEqual(r.charts[0].elements, { Wood: 1, Fire: 3, Earth: 3, Metal: 0, Water: 1 });
});

test('marks leap months', () => {
  const { lunarDate } = convert({ date: '2023-04-10', time: '12:00', timeZone: CHINA });
  assert.deepEqual([lunarDate.month, lunarDate.day, lunarDate.isLeapMonth], [2, 20, true]);
});

test('reports both zodiac conventions between lunar new year and Li Chun', () => {
  const r = convert({ date: '1984-02-03', time: '12:00', timeZone: CHINA });
  assert.equal(r.zodiac, 'Rat');
  assert.equal(r.charts[0].zodiacBySolarYear, 'Pig');
});

test('uses the birthplace zone for solar terms', () => {
  // Li Chun 1984 fell at 23:19 on 4 February in China, which was 16:19 in Berlin.
  assert.match(only({ date: '1984-02-04', time: '16:00', timeZone: 'Europe/Berlin' }), /^癸亥 乙丑/);
  assert.match(only({ date: '1984-02-04', time: '17:00', timeZone: 'Europe/Berlin' }), /^甲子 丙寅/);
});

test('deducts daylight saving time', () => {
  // 13:20 summer time in Berlin is 12:20 standard time, the Wu hour.
  const r = convert({ date: '1990-07-15', time: '13:20', timeZone: 'Europe/Berlin' });
  assert.equal(r.charts[0].pillars.hour.branch.pinyin, 'Wu');
});

test('reports the daylight saving deducted in each country', () => {
  const cases = [
    ['1990-07-15', 'Europe/Berlin', 60, '1990-07-15T09:30'],
    ['1990-01-15', 'Europe/Berlin', 0, '1990-01-15T10:30'],
    ['1990-07-15', 'America/New_York', 60, '1990-07-15T09:30'],
    ['1990-07-15', 'America/Phoenix', 0, '1990-07-15T10:30'],
    ['1990-01-15', 'Australia/Sydney', 60, '1990-01-15T09:30'],
    ['1990-07-15', 'Australia/Sydney', 0, '1990-07-15T10:30'],
    ['1990-07-15', 'Europe/Dublin', 60, '1990-07-15T09:30'],
    ['1975-07-15', 'Europe/Berlin', 0, '1975-07-15T10:30'],
    ['1990-07-15', 'Asia/Shanghai', 60, '1990-07-15T09:30'],
    ['2000-07-15', 'Asia/Shanghai', 0, '2000-07-15T10:30'],
  ];
  for (const [date, timeZone, minutes, used] of cases) {
    const r = convert({ date, time: '10:30', timeZone });
    assert.deepEqual([r.daylightSavingMinutes, r.timesUsed], [[minutes], [used]], `${date} ${timeZone}`);
  }
});

test('uses the previous day when daylight saving crosses midnight', () => {
  const r = convert({ date: '1990-07-15', time: '00:30', timeZone: 'Europe/Berlin', dayBoundary: 'midnight' });
  assert.deepEqual(r.timesUsed, ['1990-07-14T23:30']);
  const previous = convert({ date: '1990-07-14', time: '12:00', timeZone: 'Europe/Berlin' });
  assert.deepEqual(r.lunarDate, previous.lunarDate);
});

test('applies true solar time when longitude is given', () => {
  // Madrid lies far west of its zone meridian: 11:30 on the clock is about 10:10 by the sun.
  const birth = { date: '1990-01-15', time: '11:30', timeZone: 'Europe/Madrid' };
  assert.equal(convert(birth).charts[0].pillars.hour.branch.pinyin, 'Wu');
  assert.equal(convert({ ...birth, longitude: -3.7 }).charts[0].pillars.hour.branch.pinyin, 'Si');
});

test('supports both day boundaries', () => {
  const birth = { date: '2000-01-01', time: '23:30', timeZone: CHINA };
  assert.equal(only(birth), '己卯 丙子 己未 甲子');
  assert.equal(only({ ...birth, dayBoundary: 'midnight' }), '己卯 丙子 戊午 甲子');
});

test('returns every possible chart for a time range', () => {
  assert.equal(convert({ date: '2000-01-01', time: '09:00-11:00', timeZone: CHINA }).charts.length, 1);
  assert.equal(convert({ date: '2000-01-01', time: '10:00-12:00', timeZone: CHINA }).charts.length, 2);
  assert.equal(convert({ date: '2000-01-01', time: '23:00-01:00', timeZone: CHINA }).charts.length, 2);
});

test('omits the hour pillar when the time is unknown', () => {
  const r = convert({ date: '2000-01-01', timeZone: CHINA, dayBoundary: 'midnight' });
  assert.equal(r.certain, true);
  assert.equal(r.charts[0].pillars.hour, null);
  assert.equal(Object.values(r.charts[0].elements).reduce((a, b) => a + b), 6);
});

test('rejects invalid input', () => {
  assert.throws(() => convert({ date: '2001-02-29', time: '12:00', timeZone: CHINA }), /does not exist/);
  assert.throws(() => convert({ date: '2001-02-20', time: '24:00', timeZone: CHINA }), /HH:MM/);
  assert.throws(() => convert({ date: '2001-02-20', time: '12:00' }), /timeZone is required/);
  assert.throws(() => convert({ date: '2024-03-31', time: '02:30', timeZone: 'Europe/Berlin' }), /skipped/);
});

test('flags an exact time close to a change of double-hour', () => {
  const at = (time) => convert({ date: '2000-01-01', time, timeZone: CHINA }).nearHourChange;
  assert.deepEqual(['10:46', '11:10', '10:30', '23:55'].map(at), [true, true, false, false]);
});
