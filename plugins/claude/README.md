# BaZi & Lunar Calendar Converter

Converts a Gregorian birth date and time into the Chinese lunar date, zodiac animal, Four Pillars of Destiny (BaZi, 八字) and Five Elements. With a birth time it also gives the strength of the Day Master, the favourable elements, and general suggestions for career, everyday life, relationships and feng shui.

It is free, and no account is needed.

## Use it

Connect the converter on the plugin's Connectors tab, then ask in your own words:

- "What is my BaZi chart? I was born on 15 May 1990 at 10:30 in Berlin."
- "Which Chinese zodiac animal am I? I was born on 2 February 1992 in Paris."
- "What was the Chinese lunar date on 8 August 1988 in Lisbon?"

## What it contains

- One skill, `bazi-chart`, which tells Claude what to ask and how to present the result.
- One remote MCP server, `https://bazi.fengshuihaven.com/mcp`, with one read-only tool, `convert_birth_date`.

## Data

The plugin sends the birth date and, where given, the birth time, time zone, approximate longitude of the birth city and day boundary to `bazi.fengshuihaven.com`, only to calculate the answer. Birth details are not stored or logged. See the [privacy policy](https://bazi.fengshuihaven.com/privacy).

## Please note

BaZi is a Chinese tradition. The results are for general information and personal interest, are not scientifically proven, and are not medical, legal, financial or career advice.

The developer also plans paid feng shui consultations on its own website. The plugin does not advertise them.

Support: https://bazi.fengshuihaven.com/support
