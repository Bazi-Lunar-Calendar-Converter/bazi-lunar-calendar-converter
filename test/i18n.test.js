import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ADVICE, COMMUNICATION, DIRECTIONS, EASY_STEPS, FENG_SHUI } from '../src/advice.js';
import { OTHER_PATTERN, REASONS, SPECIAL_PATTERNS, STRENGTHS } from '../src/analysis.js';
import { BRANCHES, ELEMENTS } from '../src/terms.js';
import de from '../src/i18n/de.js';
import en from '../src/i18n/en.js';
import es from '../src/i18n/es.js';
import fr from '../src/i18n/fr.js';
import nl from '../src/i18n/nl.js';
import pt from '../src/i18n/pt.js';

const TRANSLATIONS = { de, fr, es, pt, nl };
const page = readFileSync(new URL('../web/index.html', import.meta.url), 'utf8');

/** Every English text that the converter can answer with. */
const answers = new Set([
  ...ELEMENTS,
  ...Object.values(BRANCHES).map((b) => b.animal),
  ...[STRENGTHS, REASONS, SPECIAL_PATTERNS].flatMap(Object.values),
  OTHER_PATTERN,
  ...[ADVICE, COMMUNICATION, FENG_SHUI].flatMap((table) => Object.values(table).flatMap((group) => Object.values(group).flat().map(([, english]) => english))),
  ...Object.values(DIRECTIONS).flatMap(({ sleep, other }) => [sleep, other].filter(Boolean).map(([, english]) => english)),
  ...Object.values(EASY_STEPS).flat().map(({ text }) => text),
]);

for (const [code, { ui, terms, cities }] of Object.entries(TRANSLATIONS)) {
  test(`${code} translates every answer of the converter, and nothing else`, () => {
    assert.deepEqual(Object.keys(terms).sort(), [...answers].sort());
    assert.ok(Object.values(terms).every((text) => text.trim()));
  });

  test(`${code} has the same page texts as English`, () => {
    assert.deepEqual(Object.keys(ui).sort(), Object.keys(en.ui).sort());
    assert.deepEqual(Object.keys(ui.errors).sort(), Object.keys(en.ui.errors).sort());
    assert.equal(ui.disclaimerText.length, en.ui.disclaimerText.length);
    for (const [key, text] of Object.entries(ui)) assert.equal(typeof text, typeof en.ui[key], key);
  });

  test(`${code} names only cities on the page`, () => {
    for (const city of Object.keys(cities)) assert.ok(page.includes(`['${city}', `), city);
  });
}

test('the page uses only texts that exist', () => {
  const keys = [...page.matchAll(/data-i18n(?:-label|-placeholder)?="(\w+)"|\bui\.(\w+)/g)].map((m) => m[1] ?? m[2]);
  assert.ok(keys.length > 80);
  for (const key of keys) assert.ok(key in en.ui, key);
});
