import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import { DISCLAIMER } from '../src/advice.js';
import { convert } from '../src/index.js';

const DESCRIPTION = 'Converts a Gregorian birth date and time into the Chinese lunar date, zodiac animal, Four Pillars (BaZi) and Five Elements. '
  + 'With a birth time it also returns the Day Master strength, the favourable elements, and general suggestions for career, everyday life, relationships and feng shui. '
  + 'Use it when someone asks for their BaZi chart, Chinese zodiac animal, lunar birthday or Five Elements. '
  + 'A count of zero for an element does not mean that the element should be added; favourable elements are listed separately. '
  + 'If certain is false, the birth details fit more than one chart and every possible chart is listed.';

const inputSchema = {
  date: z.string().describe('Gregorian birth date at the birthplace, YYYY-MM-DD, from 1900 to 2100.'),
  time: z.string().optional().describe('Clock time of birth, HH:MM in 24-hour form, or a range such as 09:00-11:00. Leave out if unknown.'),
  timeZone: z.string().describe('IANA time zone of the birthplace, such as Europe/Berlin.'),
  longitude: z.number().min(-180).max(180).optional()
    .describe('Longitude of the birth city in degrees, east positive, such as 13.4 for Berlin. City level is enough. Used for true solar time, which traditional BaZi expects.'),
  dayBoundary: z.enum(['zi', 'midnight']).optional().describe('When the day pillar changes: zi (23:00, the default) or midnight.'),
};

export function createMcpServer() {
  const server = new McpServer({ name: 'bazi-lunar-calendar-converter', title: 'BaZi & Lunar Calendar Converter', version: '0.1.0' });
  server.registerTool('convert_birth_date', {
    title: 'Convert birth date to BaZi and lunar date',
    description: DESCRIPTION,
    inputSchema,
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
  }, (birth) => {
    try {
      const result = { ...convert(birth), disclaimer: DISCLAIMER.join(' ') };
      return { content: [{ type: 'text', text: JSON.stringify(result) }], structuredContent: result };
    } catch (error) {
      if (!(error instanceof RangeError)) throw error;
      return { isError: true, content: [{ type: 'text', text: error.message }] };
    }
  });
  return server;
}
