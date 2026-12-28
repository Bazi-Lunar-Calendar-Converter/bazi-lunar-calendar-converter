import test from 'node:test';
import assert from 'node:assert/strict';
import { EarthBranch } from 'tyme4ts';
import { analyse } from '../src/analysis.js';
import { convert } from '../src/index.js';
import { STEMS, BRANCHES, HIDDEN_STEMS } from '../src/terms.js';

const chart = (text) => {
  const [year, month, day, hour] = text.split(' ').map(([s, b]) => ({
    stem: { chinese: s, ...STEMS[s] },
    branch: { chinese: b, ...BRANCHES[b] },
  }));
  return analyse({ year, month, day, hour });
};
const elements = (list) => list.map((x) => x.element);

test('hidden stems match the calendar library', () => {
  for (const [name, stems] of Object.entries(HIDDEN_STEMS)) {
    const b = EarthBranch.fromName(name);
    const expected = [b.getHideHeavenStemMain(), b.getHideHeavenStemMiddle(), b.getHideHeavenStemResidual()]
      .filter(Boolean).map((s) => s.getName()).join('');
    assert.equal(stems, expected, name);
  }
});

test('weighs positions and hidden stems', () => {
  // By hand: Wood 2.4, Fire 8 + 1.2 + 24 + 8.4, Earth 0.4 + 4 + 3.6 + 1.2, Metal 12 + 12 + 12 + 7.2, Water 3.6.
  assert.deepEqual(chart('丙寅 辛巳 甲午 庚申').shares, { Wood: 2, Fire: 42, Earth: 9, Metal: 43, Water: 4 });
});

test('supports a weak Day Master', () => {
  // Wood born in a Metal month, pressed mainly by Metal: Water bridges it, then Wood.
  const r = chart('庚子 乙酉 甲戌 庚午');
  assert.equal(r.strength, 'weak');
  assert.equal(r.seasonState, 'exhausted (死)');
  assert.deepEqual(elements(r.favourable), ['Water', 'Wood']);
  assert.deepEqual(elements(r.moderate), ['Metal']);
});

test('restrains a strong Day Master', () => {
  // Wood born in a Wood month with Wood leading: Metal, then Fire.
  const r = chart('甲子 丁卯 甲寅 甲子');
  assert.equal(r.strength, 'strong');
  assert.equal(r.seasonState, 'prosperous (旺)');
  assert.deepEqual(elements(r.favourable), ['Metal', 'Fire']);
  assert.deepEqual(elements(r.moderate), ['Wood']);
});

test('asks for warmth in winter and moisture in summer', () => {
  assert.equal(chart('庚子 戊子 甲子 甲子').seasonal.element, 'Fire');
  assert.equal(chart('丙寅 甲午 庚午 丙戌').seasonal.element, 'Water');
  assert.equal(chart('庚子 乙酉 甲戌 庚午').seasonal, null);
});

test('gives no favourable element for a possible special structure', () => {
  const r = chart('甲寅 乙卯 甲寅 乙亥');
  assert.equal(r.strength, 'special');
  assert.deepEqual(r.favourable, []);
});

test('is part of a conversion only when the hour is known', () => {
  const birth = { date: '1990-05-15', timeZone: 'Europe/Berlin' };
  assert.equal(convert(birth).charts[0].analysis, null);
  const { analysis } = convert({ ...birth, time: '10:30' }).charts[0];
  assert.equal(analysis.favourable.length, 2);
  for (const item of analysis.favourable) assert.equal(item.actions.length, 3);
});
