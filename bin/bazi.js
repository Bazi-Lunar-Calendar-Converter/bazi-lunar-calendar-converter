#!/usr/bin/env node
import { parseArgs } from 'node:util';
import { convert } from '../src/index.js';

const { values } = parseArgs({
  options: {
    date: { type: 'string' },
    time: { type: 'string' },
    zone: { type: 'string' },
    longitude: { type: 'string' },
    'day-boundary': { type: 'string' },
  },
});

try {
  const result = convert({
    date: values.date,
    time: values.time,
    timeZone: values.zone,
    longitude: values.longitude === undefined ? undefined : Number(values.longitude),
    dayBoundary: values['day-boundary'],
  });
  console.log(JSON.stringify(result, null, 2));
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
