// Day Master strength and favourable elements. Every judgement comes from the open-source project
// Mingyu (src/vendor/mingyu-bazi.js). This file only passes on the pillars and translates the answer.
import { analysePillars } from './vendor/mingyu-bazi.js';

const ELEMENTS = { 木: 'Wood', 火: 'Fire', 土: 'Earth', 金: 'Metal', 水: 'Water' };

export const STRENGTHS = {
  极强: 'Very strong', 身强: 'Strong', 偏强: 'Fairly strong', 中和: 'Balanced',
  偏弱: 'Fairly weak', 身弱: 'Weak', 极弱: 'Very weak',
};

export const REASONS = {
  扶抑: 'supporting a weak Day Master or restraining a strong one',
  扶抑护印: 'supporting the Day Master and protecting its Resource element',
  调候: 'balancing the climate of the birth season',
  中和调候: 'fine-tuning a balanced chart by season and flow',
  司令: 'the element in command on the day of birth',
  病药: 'treating the main fault in the chart',
  制化: 'controlling or transforming a conflicting element',
  顺势: 'following the dominant element',
  从势: 'following the dominant elements',
  从儿顺局: 'following the Output element',
  从财顺势: 'following the Wealth element',
  从杀顺势: 'following the Officer element',
  化神顺势: 'following the element formed by a combination',
  曲直顺势泄秀: 'following dominant Wood',
};

export const OTHER_PATTERN = 'Transformed or special structure';
const ORDINARY_PATTERN = '普通月令取格候选';
export const SPECIAL_PATTERNS = {
  从儿格: 'Following Output', 从财格: 'Following Wealth', 从杀格: 'Following Officer', 从势格: 'Following the dominant elements',
  专旺格: 'One dominant element', 曲直格: 'Dominant Wood', 金神格: 'Metal Spirit',
};

/** pillars: { year, month, day, hour } with Chinese names. instant: UTC milliseconds of birth. */
export function analyse(pillars, instant) {
  const names = Object.fromEntries(Object.entries(pillars).map(([position, p]) => [position, p.chinese]));
  const { strength, pattern, usefulGod } = analysePillars(names, instant);
  const special = pattern.source !== ORDINARY_PATTERN;
  const { primaryUnfavorableWuxing: worst, unfavorableWuxing } = usefulGod;
  return {
    strength: { chinese: strength.status, english: STRENGTHS[strength.status] },
    specialPattern: special
      ? { chinese: pattern.pattern, english: SPECIAL_PATTERNS[pattern.pattern] ?? OTHER_PATTERN }
      : null,
    // Most useful first.
    favourable: usefulGod.favorableWuxing.map((e) => ELEMENTS[e]),
    // Most harmful first.
    unfavourable: [worst, ...unfavorableWuxing.filter((e) => e !== worst)].filter(Boolean).map((e) => ELEMENTS[e]),
    reason: { chinese: usefulGod.primaryReason, english: REASONS[usefulGod.primaryReason] ?? null },
  };
}
