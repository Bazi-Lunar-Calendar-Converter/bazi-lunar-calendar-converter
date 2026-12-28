// Connects this converter's pillars to Mingyu's own functions, in the order used by its calculateBaziPillars.
// It adds no rules. Bundled into src/vendor/mingyu-bazi.js by scripts/build-mingyu.js.
import climateRulesData from 'mingyu/systems/bazi/climate-rules.json';
import { ensureClimateRulesLoaded } from 'mingyu/systems/bazi/climate';
import { buildNatalDirections, buildNatalPatterns } from 'mingyu/systems/bazi/natal-analysis';
import { buildPatternEvidence } from 'mingyu/systems/bazi/pattern-evidence';
import { buildPillarFacts } from 'mingyu/systems/bazi/pillars';
import { getMonthCommanderAt } from 'mingyu/systems/bazi/season';
import { determineUsefulGod } from 'mingyu/systems/bazi/useful-god';
import { getSolarTermName } from 'mingyu/systems/calendar';
import { resolveBaziRules } from 'mingyu/systems/defaults';

const rules = resolveBaziRules();
const climateRules = await ensureClimateRulesLoaded(async () => climateRulesData);

/** names: { year, month, day, hour } in Chinese. instant: UTC milliseconds of birth. */
export function analysePillars(names, instant) {
  const pillars = buildPillarFacts(names, rules.earthRule);
  const monthCommander = getMonthCommanderAt(instant, rules.commanderMode);
  const patterns = buildNatalPatterns(pillars, monthCommander.stem, rules.patternMode);
  const directions = buildNatalDirections(pillars, patterns, monthCommander.stem, getSolarTermName(instant), climateRules);
  const patternEvidence = buildPatternEvidence(pillars, patterns.patternOverview, monthCommander.stem, patterns.strength.status);
  const usefulGod = determineUsefulGod({ pillars, ...patterns, ...directions, patternEvidence, monthCommander });
  return { strength: patterns.strength, pattern: patterns.patternOverview, usefulGod };
}
