# Bazi & Lunar Calendar Converter

Converts a Gregorian birth date and time into the Chinese lunar date, zodiac animal, Four Pillars of Destiny (BaZi, 八字) and Five Elements (五行). It also gives the strength of the Day Master (旺衰) and the favourable elements (喜用神), with suggestions for career, everyday life, relationships and feng shui.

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

`charts[].analysis` is present when the hour is known. The judgement comes from the open-source project [Mingyu](https://github.com/Brhiza/mingyu), which covers strength, special structures (从格, 专旺, 化气), season (调候), support and restraint (扶抑) and remedies (病药). This repository adds no rules of its own: `src/analysis.js` only translates the answer.

`src/vendor/mingyu-bazi.js` is generated. To rebuild it, check out Mingyu at the commit named in `scripts/build-mingyu.js` and run `node scripts/build-mingyu.js <path to the checkout>`.

## Suggestions

`charts[].advice` follows the favourable elements. Any product that shows it should also show `DISCLAIMER` from `src/advice.js`.

Most phrases are translated from the open-source project [mingpan](https://github.com/ChesterRa/mingpan). `easySteps` is worded by this repository, and the source notes in `src/advice.js` say which steps build on a mingpan phrase and which on general Five Elements associations. Plants belong to Wood, so they are left out when Wood is unfavourable. There is no health, exercise or diet advice, by decision of the owner.

## Web page

`npm run build` writes the complete web page to `dist/`. Upload that folder to any static web host. It needs no server program, and birth details stay in the visitor's browser. To try it locally, serve `dist/` with any static web server.

The page is available in English, German, French, Spanish, European Portuguese and Dutch. It opens in the language of `?lang=` in its address, such as `?lang=de`, then the visitor's last choice, then the browser's language, and otherwise in English. The texts are in `src/i18n/`; the tests fail if a language misses one.

Once Feng Shui Haven has a public address, set `FENG_SHUI_HAVEN_URL` in `web/index.html` to turn its name into a link.

## Test

```sh
npm test
```

## Credits

Calendar calculations come from [tyme4ts](https://github.com/6tail/tyme4ts) by 6tail, MIT licence. Strength and favourable elements come from [Mingyu](https://github.com/Brhiza/mingyu) by Brhiza, MIT licence. Suggestions are adapted from [mingpan](https://github.com/ChesterRa/mingpan), Apache License 2.0. `skills/bazi-skill` is by XueMian (ICT.RUN), Apache License 2.0; see [skills/README.md](skills/README.md).
