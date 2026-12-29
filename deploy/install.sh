#!/bin/bash
# Installs or updates the converter as a systemd service, without Docker. Run as root on the server.
# It writes only to /opt/bazi-converter and one systemd unit, and does not change nginx or any other site.
set -euo pipefail
VERSION=v22.24.0
HOME_DIR=/opt/bazi-converter
UNIT=/etc/systemd/system/bazi-converter.service
SOURCE=$(cd "$(dirname "$0")/.." && pwd)

[ "$(id -u)" = 0 ] || { echo "Please run this as root."; exit 1; }
[ -d "$SOURCE/server/node_modules" ] || { echo "This needs the server package, which contains the libraries."; exit 1; }
if ! systemctl is-active --quiet bazi-converter && ss -ltn | grep -q ':3100 '; then
  echo "Port 3100 is already in use. Nothing was changed."; exit 1
fi
case $(uname -m) in
  x86_64) ARCH=x64; SUM=041b90ba23e6cdf953295aa9eb437e4eba1e161eb492d52b63c1860ae428a463 ;;
  aarch64) ARCH=arm64; SUM=c43161714546e5d65752727747aa2cec49248b03429bc26d406a8c1b097cee85 ;;
  *) echo "Unsupported processor: $(uname -m)"; exit 1 ;;
esac

mkdir -p "$HOME_DIR"
if [ "$("$HOME_DIR/node/bin/node" --version 2>/dev/null || true)" != "$VERSION" ]; then
  echo "Downloading Node.js $VERSION, used by this service only..."
  WORK=$(mktemp -d); trap 'rm -rf "$WORK"' EXIT
  curl -fsSL -o "$WORK/node.tar.gz" "https://nodejs.org/dist/$VERSION/node-$VERSION-linux-$ARCH.tar.gz"
  echo "$SUM  $WORK/node.tar.gz" | sha256sum -c --quiet
  mkdir "$WORK/node" && tar -xzf "$WORK/node.tar.gz" -C "$WORK/node" --strip-components=1
  rm -rf "$HOME_DIR/node" && mv "$WORK/node" "$HOME_DIR/node"
fi

rm -rf "$HOME_DIR/app.new" && mkdir "$HOME_DIR/app.new"
cp -R "$SOURCE"/{package.json,src,dist,server,node_modules} "$HOME_DIR/app.new/"
rm -rf "$HOME_DIR/app" && mv "$HOME_DIR/app.new" "$HOME_DIR/app"
[ -f "$HOME_DIR/.env" ] || cp "$SOURCE/deploy/.env.example" "$HOME_DIR/.env"
chown -R root:root "$HOME_DIR" && chmod -R a+rX "$HOME_DIR"
cp "$SOURCE/deploy/bazi-converter.service" "$UNIT"
command -v restorecon >/dev/null && restorecon -R "$HOME_DIR" "$UNIT" || true
systemctl daemon-reload
systemctl enable --quiet bazi-converter
systemctl restart bazi-converter

for _ in 1 2 3 4 5 6 7 8 9 10; do
  if curl -fs --noproxy '*' http://127.0.0.1:3100/health >/dev/null; then echo "OK: the converter is running on this server."; exit 0; fi
  sleep 1
done
echo "The converter did not start:"; journalctl -u bazi-converter -n 20 --no-pager; exit 1
