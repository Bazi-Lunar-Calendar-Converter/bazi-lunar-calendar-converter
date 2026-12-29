#!/bin/sh
# Packs the service with its libraries, ready for deploy/install.sh on a server.
set -e
root=$(cd "$(dirname "$0")/.." && pwd)
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
app="$work/bazi-converter"
mkdir "$app"
(cd "$root" && git archive HEAD package.json package-lock.json src web scripts server deploy) | tar -x -C "$app"
(cd "$app" && npm ci --omit=dev --silent && npm ci --omit=dev --silent --prefix server && npm run --silent build)
rm -rf "$app/web" "$app/scripts" "$app/server/test"
tar -czf "$root/bazi-server.tar.gz" -C "$work" bazi-converter
echo "$root/bazi-server.tar.gz"
