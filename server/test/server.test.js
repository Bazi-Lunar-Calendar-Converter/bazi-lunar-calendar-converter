import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { after, before, test } from 'node:test';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StreamableHTTPClientTransport } from '@modelcontextprotocol/sdk/client/streamableHttp.js';
import { convert } from '../../src/index.js';
import { createApp } from '../index.js';

const settings = { operator: 'Example <GmbH>', address: 'Street 1\n12345 Town', email: 'a@example.com', openaiChallenge: 'tok-o', googleChallenge: 'tok-g' };
const birth = { date: '1990-05-15', time: '10:30', timeZone: 'Europe/Berlin', longitude: 13.4 };
let app;
let base;
let client;

before(async () => {
  app = createApp(settings);
  await new Promise((done) => app.listen(0, done));
  base = `http://127.0.0.1:${app.address().port}`;
  client = new Client({ name: 'test', version: '1' });
  await client.connect(new StreamableHTTPClientTransport(new URL(`${base}/mcp`)));
});
after(async () => { await client.close(); app.close(); });

const call = (args) => client.callTool({ name: 'convert_birth_date', arguments: args });

test('offers one read-only tool with a title and all hints', async () => {
  const { tools } = await client.listTools();
  assert.equal(tools.length, 1);
  assert.ok(tools[0].title);
  assert.deepEqual(tools[0].annotations, { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false });
});

test('gives the same answer as the converter, with the disclaimer', async () => {
  const { structuredContent: { disclaimer, ...result }, content } = await call(birth);
  assert.deepEqual(result, JSON.parse(JSON.stringify(convert(birth))));
  assert.match(disclaimer, /not scientifically proven/);
  assert.deepEqual(JSON.parse(content[0].text), { disclaimer, ...result });
});

test('works without a birth time', async () => {
  const { structuredContent } = await call({ date: birth.date, timeZone: birth.timeZone });
  assert.equal(structuredContent.charts[0].pillars.hour, null);
});

test('explains invalid input', async () => {
  for (const [args, message] of [
    [{ ...birth, date: '1990-02-30' }, /does not exist/],
    [{ ...birth, date: '1850-01-01' }, /1900 to 2100/],
    [{ ...birth, time: '25:00' }, /HH:MM/],
    [{ ...birth, timeZone: 'Berlin' }, /time zone/i],
  ]) {
    const answer = await call(args);
    assert.equal(answer.isError, true);
    assert.match(answer.content[0].text, message);
  }
});

test('refuses batches, bad JSON, large bodies and GET on the endpoint', async () => {
  const post = (body) => fetch(`${base}/mcp`, { method: 'POST', body, headers: { 'content-type': 'application/json', accept: 'application/json, text/event-stream' } });
  assert.equal((await post('[]')).status, 400);
  assert.equal((await post('{')).status, 400);
  assert.equal((await post('x'.repeat(70_000))).status, 413);
  assert.equal((await fetch(`${base}/mcp`)).status, 405);
});

test('serves the verification tokens in each platform\'s format', async () => {
  assert.equal(await (await fetch(`${base}/.well-known/openai-apps-challenge`)).text(), 'tok-o');
  assert.deepEqual(await (await fetch(`${base}/.well-known/google-connected-apps`)).json(), { verification_tokens: ['tok-g'] });
});

test('serves the legal pages with the operator, escaped', async () => {
  for (const path of ['/privacy', '/terms', '/support']) {
    const res = await fetch(base + path);
    assert.equal(res.status, 200);
    assert.match(await res.text(), /Example &#60;GmbH&#62;/);
  }
});

test('does not serve files outside the web page folder', async () => {
  assert.equal((await fetch(`${base}/..%2fpackage.json`)).status, 404);
  assert.equal((await fetch(`${base}/%2e%2e/package.json`)).status, 404);
});

test('serves the logo at the fixed address given to the directories', async () => {
  const res = await fetch(`${base}/logo.png`);
  assert.equal(res.status, 200);
  assert.equal(res.headers.get('content-type'), 'image/png');
  const bytes = Buffer.from(await res.arrayBuffer());
  for (const copy of ['../../plugins/claude/.claude-plugin/icon.png', '../../plugins/openai/assets/logo.png']) {
    assert.ok(bytes.equals(await readFile(new URL(copy, import.meta.url))), copy);
  }
});
