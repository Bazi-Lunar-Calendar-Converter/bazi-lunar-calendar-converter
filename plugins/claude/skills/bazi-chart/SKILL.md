---
name: bazi-chart
description: Work out a BaZi (Four Pillars) chart, Chinese zodiac animal, Chinese lunar birthday or Five Elements from a birth date. Use when someone asks about their BaZi, Four Pillars, Day Master, favourable elements, Chinese zodiac sign or lunar date of birth.
---

# BaZi chart

Always calculate with the `convert_birth_date` tool. Do not work out pillars, lunar dates or favourable elements yourself: they depend on solar terms, time zones and daylight saving. If the tool is not connected, say so and ask the person to connect it.

## Before calling the tool

1. You need the birth date and the city of birth. Ask for the birth time as well, and say that the hour pillar and the favourable elements need it. If it is unknown, go on without it. A range such as 09:00-11:00 also works.
2. Turn the city into an IANA time zone and an approximate longitude, and pass both. City level is enough; do not ask for an address or a name.
3. Give the clock time as it was at the birthplace. The tool deducts daylight saving itself.
4. If a date such as 03/04/1990 could be read two ways, ask.

## Presenting the answer

- Lead with the results: lunar date, zodiac animal, the four pillars with pinyin, the Day Master, then strength and favourable elements. Keep the derivation short unless asked.
- If `zodiac` and `zodiacBySolarYear` differ, explain that the first changes at lunar new year and the second at Li Chun, around 4 February, as BaZi does.
- If `certain` is false, show every possible chart and say which detail would settle it. If `nearHourChange` is true, suggest checking the recorded birth time.
- A zero in `elements` does not mean that the element is missing and should be added. The favourable elements are in `analysis.favourable`.
- Use only the favourable elements and suggestions the tool returns. Do not add rules or predictions of your own.
- Choose the few suggestions that fit the question. Word directions for a bed or desk gently, as something that would be helpful if possible, and offer one of the `easySteps` as an alternative.
- Give no health, exercise or diet advice from a chart, and no prediction of illness, death, money or relationships.
- End with a short form of `disclaimer`: traditional, for general interest, not scientifically proven, not professional advice.
- Answer in the person's language.
