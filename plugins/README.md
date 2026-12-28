# Plugins

Every platform uses the same service: `server/` offers the converter as one MCP tool at `/mcp`, and serves the web page, `/privacy`, `/terms` and `/support`.

- `claude/`: the Claude plugin. In the developer portal, give `plugins/claude` as the plugin path. Submit `https://bazi.fengshuihaven.com/mcp` as an MCP connector too.
- `openai/`: the ChatGPT plugin. `sh scripts/build-openai-plugin.sh` packs the ZIP to upload.
- Gemini: no files. The service address goes into Google Connected Console.

The address `bazi.fengshuihaven.com` is an assumption. If it changes, replace it in both folders and in `deploy/.env`.

## Run the service

Needs a server with Docker, and a DNS record that points the address to it.

```sh
cd deploy
cp .env.example .env   # fill in
docker compose up -d --build
```

After adding a verification token to `.env`, run `docker compose up -d` again. To test without Docker: `npm ci && npm run build`, then `cd server && npm ci && npm test`.

The texts in `server/pages.js` are drafts and have not been checked by a lawyer.
