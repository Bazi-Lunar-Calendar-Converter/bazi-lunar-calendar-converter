import test from 'node:test';
import assert from 'node:assert/strict';
import { advise, DISCLAIMER } from '../src/advice.js';
import { convert } from '../src/index.js';

const ELEMENTS = ['Wood', 'Fire', 'Earth', 'Metal', 'Water'];

test('follows the favourable elements of the chart, most useful first', () => {
  const { analysis, advice } = convert({ date: '1990-06-23', time: '00:30', timeZone: 'Etc/GMT-8' }).charts[0];
  assert.deepEqual(advice.byElement.map((e) => e.element), analysis.favourable);
  assert.deepEqual(advice.elementsToAvoid, ['Fire', 'Earth']);
  assert.deepEqual(advice.communicationStyle, ['calm and down-to-earth', 'practical and concrete']);
});

test('gives the sleeping direction for the most favourable element only', () => {
  const { byElement } = advise({ favourable: ['Wood', 'Fire', 'Earth'], unfavourable: [] }, 'Wood');
  assert.deepEqual(byElement.map((e) => e.directions), [
    ['sleep with your head towards the east', 'have your desk facing east'],
    ['make use of the south area of your home'],
    [],
  ]);
});

test('leaves out plants when Wood is unfavourable', () => {
  const plant = /plant|flower|succulent/;
  for (const element of ELEMENTS.slice(1)) {
    const [without] = advise({ favourable: [element], unfavourable: ['Wood'] }, 'Metal').byElement;
    assert.equal(without.fengShui.plants, undefined);
    assert.ok(!without.easySteps.some((step) => plant.test(step)), element);
    assert.ok(advise({ favourable: [element], unfavourable: [] }, 'Metal').byElement[0].fengShui.plants.length);
  }
});

test('has no health, exercise or diet advice', () => {
  const all = ELEMENTS.map((e) => advise({ favourable: ELEMENTS, unfavourable: [] }, e));
  assert.doesNotMatch(JSON.stringify(all), /"(health|exercises|diet)"|exercise|yoga|swim|liver|heart|kidney|lung|stomach/i);
});

test('gives no advice without a birth time, and has a disclaimer', () => {
  assert.equal(convert({ date: '1990-05-15', timeZone: 'Europe/Berlin' }).charts[0].advice, null);
  assert.match(DISCLAIMER.join(' '), /not medical/);
});
