import { STEMS, HIDDEN_STEMS, ELEMENTS } from './terms.js';
import { ELEMENT_GUIDE, ROLE_GUIDE, STRENGTH_GUIDE } from './guidance.js';

// Share of the chart held by each position, in per cent. The month branch sets the season, so it leads.
const STEM_WEIGHT = { year: 8, month: 12, hour: 12 };
const BRANCH_WEIGHT = { year: 4, month: 40, day: 12, hour: 12 };
// How a branch divides its weight between its main, middle and residual hidden stems.
const HIDDEN_SHARE = { 1: [1], 2: [0.7, 0.3], 3: [0.6, 0.3, 0.1] };

// Supportive share below WEAK is a weak Day Master and above STRONG a strong one.
const WEAK = 40;
const STRONG = 60;
// Beyond these limits the chart may follow a special structure (从格 or 专旺), where the usual rules reverse.
const SPECIAL_LOW = 12;
const SPECIAL_HIGH = 88;
// An element below this share counts as scarce when the season is adjusted.
const SCARCE = 15;

// Roles in generating order, starting from the Day Master's own element.
const ROLES = ['companion', 'output', 'wealth', 'officer', 'resource'];
const SEASON_STATES = {
  companion: 'prosperous (旺)', resource: 'supported (相)', output: 'resting (休)', wealth: 'confined (囚)', officer: 'exhausted (死)',
};

function elementShares(pillars) {
  const shares = Object.fromEntries(ELEMENTS.map((e) => [e, 0]));
  for (const [position, weight] of Object.entries(STEM_WEIGHT)) {
    shares[pillars[position].stem.element] += weight;
  }
  for (const [position, weight] of Object.entries(BRANCH_WEIGHT)) {
    const hidden = [...HIDDEN_STEMS[pillars[position].branch.chinese]];
    hidden.forEach((stem, i) => { shares[STEMS[stem].element] += weight * HIDDEN_SHARE[hidden.length][i]; });
  }
  return shares;
}

/** Favourable roles, most useful first, by supporting a weak Day Master and restraining a strong one (扶抑). */
function favourableRoles(strong, byRole) {
  if (strong) return byRole.resource > byRole.companion ? ['wealth', 'output'] : ['officer', 'output'];
  const pressure = ['output', 'wealth', 'officer'].reduce((a, b) => (byRole[b] > byRole[a] ? b : a));
  return pressure === 'wealth' ? ['companion', 'resource'] : ['resource', 'companion'];
}

/** Winter charts call for warmth and summer charts for moisture (调候), unless the chart already has it. */
function seasonalElement(monthBranch, shares) {
  if ('亥子丑'.includes(monthBranch) && shares.Fire < SCARCE) return { season: 'winter', element: 'Fire' };
  if ('巳午未'.includes(monthBranch) && shares.Water < SCARCE) return { season: 'summer', element: 'Water' };
  return null;
}

/**
 * Judge the strength of the Day Master, choose the favourable elements and add practical guidance.
 * Needs all four pillars. The method is one common convention; schools of BaZi differ.
 */
export function analyse(pillars) {
  const dayElement = pillars.day.stem.element;
  const start = ELEMENTS.indexOf(dayElement);
  const elementOf = Object.fromEntries(ROLES.map((role, i) => [role, ELEMENTS[(start + i) % 5]]));
  const roleOf = Object.fromEntries(ROLES.map((role) => [elementOf[role], role]));

  const shares = elementShares(pillars);
  const byRole = Object.fromEntries(ROLES.map((role) => [role, shares[elementOf[role]]]));
  const support = byRole.companion + byRole.resource;
  const rounded = Object.fromEntries(ELEMENTS.map((e) => [e, Math.round(shares[e])]));

  const base = {
    shares: rounded,
    supportPercent: Math.round(support),
    // The state of the Day Master in its birth month, from the main element of the month branch.
    seasonState: SEASON_STATES[roleOf[pillars.month.branch.element]],
  };

  if (support <= SPECIAL_LOW || support >= SPECIAL_HIGH) {
    return { ...base, strength: 'special', summary: STRENGTH_GUIDE.special, favourable: [], moderate: [], seasonal: null };
  }

  const strong = support >= 50;
  const strength = support < WEAK ? 'weak' : support > STRONG ? 'strong' : 'balanced';
  const guide = (role) => {
    const element = elementOf[role];
    return { element, role, roleName: ROLE_GUIDE[role].name, meaning: ROLE_GUIDE[role].meaning, actions: ROLE_GUIDE[role].actions, ...ELEMENT_GUIDE[element] };
  };
  const roles = favourableRoles(strong, byRole);
  const heavy = (strong ? ['companion', 'resource'] : ['output', 'wealth', 'officer'])
    .sort((a, b) => byRole[b] - byRole[a])[0];
  const seasonal = seasonalElement(pillars.month.branch.chinese, shares);

  return {
    ...base,
    strength,
    leaning: strong ? 'strong' : 'weak',
    summary: STRENGTH_GUIDE[strength === 'balanced' ? `balanced-${strong ? 'strong' : 'weak'}` : strength],
    favourable: roles.map(guide),
    moderate: [{ element: elementOf[heavy], role: heavy, roleName: ROLE_GUIDE[heavy].name, advice: ROLE_GUIDE[heavy].excess }],
    seasonal: seasonal && {
      ...seasonal,
      // When false, strength and season point to different elements and a practitioner weighs the two.
      agrees: roles.some((role) => elementOf[role] === seasonal.element),
    },
  };
}
