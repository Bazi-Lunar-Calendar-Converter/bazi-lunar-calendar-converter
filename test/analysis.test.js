import test from 'node:test';
import assert from 'node:assert/strict';
import { convert } from '../src/index.js';

const analysisOf = (date, time) => convert({ date, time, timeZone: 'Etc/GMT-8' }).charts[0].analysis;

// Expected values are Mingyu's own answers for these births.
test('passes on a strong chart', () => {
  assert.deepEqual(analysisOf('1990-06-23', '00:30'), {
    strength: { chinese: '身强', english: 'Strong' },
    specialPattern: null,
    favourable: ['Metal', 'Water', 'Wood'],
    unfavourable: ['Fire', 'Earth'],
    reason: { chinese: '调候', english: 'balancing the climate of the birth season' },
  });
});

test('passes on a weak chart', () => {
  const a = analysisOf('2000-01-01', '12:00');
  assert.equal(a.strength.english, 'Weak');
  assert.deepEqual([a.favourable, a.unfavourable[0]], [['Fire', 'Earth'], 'Water']);
});

test('translates every answer and never lists an element twice', () => {
  const special = new Set();
  for (let t = Date.UTC(1950, 0, 1, 1); t < Date.UTC(2010, 0, 1); t += 211.3 * 3600e3) {
    const iso = new Date(t).toISOString();
    const a = analysisOf(iso.slice(0, 10), iso.slice(11, 16));
    assert.ok(a.strength.english && a.reason.english, `${iso} ${JSON.stringify(a)}`);
    const all = [...a.favourable, ...a.unfavourable];
    assert.ok(a.favourable.length && all.every(Boolean) && new Set(all).size === all.length, iso);
    if (a.specialPattern) special.add(a.specialPattern.chinese);
  }
  assert.ok(special.has('从儿格'));
});

test('gives no analysis without a birth time', () => {
  assert.equal(convert({ date: '1990-05-15', timeZone: 'Europe/Berlin' }).charts[0].analysis, null);
});
