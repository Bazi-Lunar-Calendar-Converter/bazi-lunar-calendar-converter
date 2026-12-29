// One small service for every platform: the MCP endpoint, the web page, and the pages the directories ask for.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js';
import { pages } from './pages.js';
import { createMcpServer } from './tool.js';

const DIST = new URL('../dist/', import.meta.url);
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.txt': 'text/plain; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.json': 'application/json' };
const MAX_BODY = 64 * 1024;

function send(res, status, type, body) {
  res.writeHead(status, { 'content-type': type, 'x-content-type-options': 'nosniff' }).end(body);
}

const rpcError = (res, status, message) => send(res, status, TYPES['.json'], JSON.stringify({ jsonrpc: '2.0', error: { code: -32000, message }, id: null }));

async function readBody(req) {
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > MAX_BODY) return null;
    chunks.push(chunk);
  }
  return Buffer.concat(chunks).toString();
}

async function handleMcp(req, res) {
  // Every call stands alone, so there are no sessions to open (GET) or close (DELETE).
  if (req.method !== 'POST') {
    res.setHeader('allow', 'POST');
    return rpcError(res, 405, 'Method not allowed.');
  }
  const text = await readBody(req);
  if (text === null) return rpcError(res, 413, 'Request too large.');
  let body;
  try {
    body = JSON.parse(text);
  } catch {
    return rpcError(res, 400, 'Request is not valid JSON.');
  }
  // One calculation per request, so that a batch cannot occupy the server.
  if (Array.isArray(body)) return rpcError(res, 400, 'Batch requests are not supported.');
  const server = createMcpServer();
  const transport = new StreamableHTTPServerTransport({ sessionIdGenerator: undefined, enableJsonResponse: true });
  res.on('close', () => { transport.close(); server.close(); });
  await server.connect(transport);
  return transport.handleRequest(req, res, body);
}

async function handleFile(res, path) {
  const url = new URL(`.${path === '/' ? '/index.html' : path}`, DIST);
  if (!url.href.startsWith(DIST.href)) return send(res, 404, TYPES['.txt'], 'Not found');
  try {
    return send(res, 200, TYPES[extname(url.pathname)] ?? 'application/octet-stream', await readFile(fileURLToPath(url)));
  } catch {
    return send(res, 404, TYPES['.txt'], 'Not found');
  }
}

/** settings: { operator, address, email, openaiChallenge, googleChallenge }. The challenges are the tokens the platforms hand out. */
export function createApp(settings) {
  const legal = pages(settings);
  return createServer(async (req, res) => {
    try {
      const path = new URL(req.url, 'http://localhost').pathname;
      if (path === '/mcp') return await handleMcp(req, res);
      if (req.method !== 'GET' && req.method !== 'HEAD') return send(res, 405, TYPES['.txt'], 'Method not allowed');
      if (path === '/health') return send(res, 200, TYPES['.txt'], 'ok');
      if (path === '/.well-known/openai-apps-challenge' && settings.openaiChallenge) return send(res, 200, TYPES['.txt'], settings.openaiChallenge);
      if (path === '/.well-known/google-connected-apps' && settings.googleChallenge) {
        return send(res, 200, TYPES['.json'], JSON.stringify({ verification_tokens: [settings.googleChallenge] }));
      }
      if (legal[path]) return send(res, 200, TYPES['.html'], legal[path]);
      return await handleFile(res, path);
    } catch (error) {
      // The message only, so that no birth details reach the log.
      console.error('Request failed:', error.name);
      if (!res.headersSent) return send(res, 500, TYPES['.txt'], 'Something went wrong');
      return res.end();
    }
  });
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const required = { operator: 'OPERATOR_NAME', address: 'OPERATOR_ADDRESS', email: 'CONTACT_EMAIL' };
  const settings = Object.fromEntries(Object.entries(required).map(([key, name]) => [key, process.env[name]?.replaceAll('\\n', '\n')]));
  const missing = Object.entries(required).filter(([key]) => !settings[key]).map(([, name]) => name);
  if (missing.length) {
    console.error(`Please set ${missing.join(', ')}. The privacy policy and terms show them.`);
    process.exit(1);
  }
  const port = Number(process.env.PORT ?? 3000);
  createApp({ ...settings, openaiChallenge: process.env.OPENAI_CHALLENGE, googleChallenge: process.env.GOOGLE_CHALLENGE })
    .listen(port, process.env.HOST ?? '0.0.0.0', () => console.log(`Listening on port ${port}`));
}
