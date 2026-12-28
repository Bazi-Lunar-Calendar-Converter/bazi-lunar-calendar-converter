# Bazi & Lunar Calendar Converter

Converts a Gregorian birth date and time into the Chinese lunar date, zodiac animal, Four Pillars of Destiny (BaZi, 八字) and Five Elements (五行). It then judges the strength of the Day Master, chooses the favourable elements (喜用神) and gives practical guidance in English.

## Use

Requires Node.js 20 or later.

```sh
npm install
node bin/bazi.js --date 1990-05-15 --time 10:30 --zone Europe/Berlin
```

```js
import { convert } from './src/index.js';

convert({ date: '1990-05-15', time: '09:00-11:00', timeZone: 'Europe/Berlin' });
```

| Input | Meaning |
|---|---|
| `date` | Gregorian date at the birthplace, `YYYY-MM-DD`, 1900 to 2100 |
| `time` | `HH:MM`, or a range `HH:MM-HH:MM` with the end excluded. Omit it if unknown |
| `timeZone` | Birthplace zone, such as `America/New_York` |
| `longitude` | Optional, east positive. Switches the day and hour to true solar time, which traditional BaZi expects |
| `dayBoundary` | `zi` (default): the day pillar changes at 23:00. `midnight`: at 00:00 |

The command line uses `--zone` and `--day-boundary` for the last two names.

If a time range, an unknown time or a repeated clock hour allows more than one chart, `certain` is `false` and `charts` lists each one. A range past midnight, such as `23:00-01:00`, covers both ends of the given date. With an unknown time, the hour pillar is `null`.

`daylightSavingMinutes` shows the daylight saving that was deducted. For an exact time, `timesUsed` shows the resulting standard or true solar time.

## Rules used

- **Lunar date** follows the date in standard time at the birthplace, so a birth just after midnight in summer falls on the previous day. It does not change at 23:00. If the input covers two dates in standard time, the given date is used.
- **Zodiac animal** is given twice: `zodiac` changes at lunar new year, and `zodiacBySolarYear` changes at Li Chun (立春, about 4 February), as BaZi does.
- **Year and month pillars** change at the exact moment of the solar term, converted from the birthplace zone.
- **Day and hour pillars** use local standard time, with daylight saving deducted, or true solar time when `longitude` is given.
- **Five Elements** counts the visible stems and branches. Hidden stems are not counted.

The moments of all 2,412 solar terms that start a BaZi month from 1900 to 2100 were compared with the PyEphem astronomy library. The largest difference was under one minute.

Daylight saving is estimated from the zone's January and July offsets, so it can be wrong for a year in which a country changed its standard time.

## Strength and favourable elements

`charts[].analysis` is present when the hour is known. `src/analysis.js` holds the rules and `src/guidance.js` the English texts.

1. Each position gets a share of the chart: year stem 8, year branch 4, month stem 12, month branch 40, day branch 12, hour stem 12 and hour branch 12. Branches divide their share among their hidden stems.
2. The shares of the Day Master's own element and the element that feeds it are added. Below 40 the Day Master is weak, above 60 strong, and in between balanced.
3. A weak Day Master is supported and a strong one is restrained (扶抑). A winter chart with little Fire or a summer chart with little Water also gets a seasonal note (调候).
4. If support is 12 or less, or 88 or more, the chart may follow a special structure (从格 or 专旺). The result then names no favourable element.

This is one common convention, simplified. It ignores combinations and clashes between branches and luck periods, and schools of BaZi differ.

## Web page

`npm run build` writes the complete web page to `dist/`. Upload that folder to any static web host. It needs no server program, and birth details stay in the visitor's browser. To try it locally, serve `dist/` with any static web server.

## Test

```sh
npm test
```

## Credits

Calendar calculations come from [tyme4ts](https://github.com/6tail/tyme4ts) by 6tail, MIT licence. `skills/bazi-skill` is by XueMian (ICT.RUN), Apache License 2.0; see [skills/README.md](skills/README.md).
