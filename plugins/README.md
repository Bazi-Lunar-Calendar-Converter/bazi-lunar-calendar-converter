# Plugins

Every platform uses the same service: `server/` offers the converter as one MCP tool at `/mcp`, and serves the web page, `/privacy`, `/terms` and `/support`.

- `claude/`: the Claude plugin. In the developer portal, give `plugins/claude` as the plugin path; without it, the portal checks the whole repository and refuses it. Submit `https://bazi.fengshuihaven.com/mcp` as an MCP connector too.
- `openai/`: the ChatGPT plugin. `sh scripts/build-openai-plugin.sh` packs the ZIP to upload.
- Gemini: no files. The service address goes into Google Connected Console.

If the address `bazi.fengshuihaven.com` changes, replace it in both folders, in `deploy/.env` and in `deploy/nginx-bazi.conf`.

## Run the service

**Without Docker** (systemd): `sh scripts/build-server-package.sh` packs everything into one archive. On the server, unpack it and run `bash bazi-converter/deploy/install.sh` as root. Run it again with a newer package to update. `/opt/bazi-converter/.env` is kept. Then `bash bazi-converter/deploy/connect-nginx.sh` adds the site and a certificate to the nginx that already runs, and undoes its change if anything fails.

**With Docker:** needs a server with Docker, and a DNS record that points the address to it. The service listens only on the server itself, on port 3100, so it can share a server with other sites.

```sh
cd deploy
cp .env.example .env   # check the details
docker compose up -d --build
```

Then let the existing web server pass `bazi.fengshuihaven.com` on to port 3100. For nginx, use `deploy/nginx-bazi.conf` and add HTTPS with certbot. On a server with no other web server, run `docker compose --profile own-https up -d --build` instead.

After adding a verification token to `.env`, run `docker compose up -d` or `systemctl restart bazi-converter`. To test without Docker: `npm ci && npm run build`, then `cd server && npm ci && npm test`.

The texts in `server/pages.js` are drafts and have not been checked by a lawyer.
