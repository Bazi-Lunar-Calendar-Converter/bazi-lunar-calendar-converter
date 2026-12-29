#!/bin/bash
# Connects bazi.fengshuihaven.com to the converter through the nginx that already runs, with a free HTTPS certificate.
# It adds one nginx file and never edits existing ones. If anything fails, it removes that file again.
# By running it you accept the Let's Encrypt terms: https://letsencrypt.org/repository/
set -euo pipefail
DOMAIN=${DOMAIN:-bazi.fengshuihaven.com}
CA=${ACME_SERVER:-letsencrypt}
BASE=/opt/bazi-converter
ACME_SUM=b605e8d65db2002d4c54d1f065d67c3317b7758cf1fe2ebb61bbefc5635d2c7b
ACME_URL=https://raw.githubusercontent.com/acmesh-official/acme.sh/3.1.8/acme.sh
say() { echo "== $*"; }
die() { echo "STOPPED: $*"; exit 1; }

[ "$(id -u)" = 0 ] || die "please run this as root."
curl -fs --noproxy '*' http://127.0.0.1:3100/health >/dev/null || die "the converter is not running on port 3100. Run install.sh first."
PID=$(pgrep -o -x nginx) || die "nginx is not running."
BIN=$(readlink -f "/proc/$PID/exe"); BIN=${BIN% (deleted)}
# Use the same configuration file as the running nginx.
ARGS=(); CONF=$(tr '\0' '\n' < "/proc/$PID/cmdline" | tr ' ' '\n' | grep -A1 -x -- '-c' | tail -1 || true)
[ -n "$CONF" ] && ARGS=(-c "$CONF")
"$BIN" -t "${ARGS[@]}" 2>/dev/null || die "the existing nginx configuration already has an error. Nothing was changed. See: $BIN -t"
DUMP=$("$BIN" -T "${ARGS[@]}" 2>/dev/null)
MAIN=$(sed -n 's/^# configuration file \(.*\):$/\1/p' <<<"$DUMP" | head -1)

# The folder that holds the existing sites.
DIR=
while read -r glob; do
  [[ $glob = /* ]] || glob="$(dirname "$MAIN")/$glob"
  d=$(dirname "$glob")
  [[ $glob = */\*.conf || $glob = */\* ]] && [ -d "$d" ] || continue
  if grep -qsE '^[[:space:]]*server_name[[:space:]]' "$d"/*; then DIR=$d; break; fi
done < <(sed -nE 's/^[[:space:]]*include[[:space:]]+"?([^";]+)"?;.*/\1/p' <<<"$DUMP")
[ -n "$DIR" ] || { grep -qE 'include[[:space:]]+/etc/nginx/conf\.d/\*\.conf;' <<<"$DUMP" && DIR=/etc/nginx/conf.d; } || die "could not find the folder for nginx sites. Nothing was changed."
# Last in the folder, so that it never becomes the default site.
SITE=$DIR/zz-bazi-converter.conf
if grep -E '^[[:space:]]*server_name[[:space:]]' <<<"$DUMP" | grep -qF "$DOMAIN" && [ ! -f "$SITE" ]; then die "$DOMAIN is already set up in nginx. Nothing was changed."; fi
if [ "$(getenforce 2>/dev/null || true)" = Enforcing ] && ! getsebool httpd_can_network_connect | grep -q 'on$'; then
  die "SELinux keeps nginx from reaching the converter. Nothing was changed. Send this message to Claude."
fi
IP=$(getent ahostsv4 "$DOMAIN" | awk 'NR==1{print $1}' || true)
[ -n "$IP" ] || die "$DOMAIN does not resolve yet. Wait a few minutes and run this again. Nothing was changed."
say "nginx: $BIN, sites in $DIR, $DOMAIN -> $IP"

NAMES=$(sed -nE 's/^[[:space:]]*server_name[[:space:]]+([^;]*);.*/\1/p' <<<"$DUMP" | tr -s ' \t' '\n' | grep -E '^[A-Za-z0-9][A-Za-z0-9.-]*\.[A-Za-z]+$' | grep -vxF "$DOMAIN" | sort -u || true)
probe() {
  local n
  for n in $NAMES; do
    echo "$n http $(curl -sk -m 10 --noproxy '*' -o /dev/null -w '%{http_code}' --resolve "$n:80:127.0.0.1" "http://$n/" || true)"
    echo "$n https $(curl -sk -m 10 --noproxy '*' -o /dev/null -w '%{http_code}' --resolve "$n:443:127.0.0.1" "https://$n/" || true)"
  done
}
BEFORE=$(probe)
WORK=$(mktemp -d); OLD=; [ -f "$SITE" ] && OLD=$WORK/old && cp "$SITE" "$OLD"
restore() {
  local code=$?
  if [ $code != 0 ]; then
    if [ -n "$OLD" ]; then cp "$OLD" "$SITE"; else rm -f "$SITE"; fi
    "$BIN" -t "${ARGS[@]}" 2>/dev/null && kill -HUP "$PID" || true
    echo "nginx is back to how it was before."
  fi
  rm -rf "$WORK"
}
trap restore EXIT
reload() { "$BIN" -t "${ARGS[@]}" 2>"$WORK/err" || { cat "$WORK/err"; die "nginx refused the new site."; }; kill -HUP "$PID"; sleep 2; }

mkdir -p "$BASE/acme-web/.well-known/acme-challenge" "$BASE/tls" "$BASE/acme"
chmod 755 "$BASE/acme-web" "$BASE/acme-web/.well-known" "$BASE/acme-web/.well-known/acme-challenge"; chmod 700 "$BASE/tls" "$BASE/acme"
command -v restorecon >/dev/null && restorecon -R "$BASE" || true
http_site() {
  cat <<N
# BaZi & Lunar Calendar Converter. Requests can carry birth details, so access is not logged.
server {
    listen 80;
    server_name $DOMAIN;
    access_log off;
    location ^~ /.well-known/acme-challenge/ { root $BASE/acme-web; default_type text/plain; }
    location / { return 301 https://\$host\$request_uri; }
}
N
}
https_site() {
  cat <<N
server {
    listen 443 ssl;
    server_name $DOMAIN;
    ssl_certificate $BASE/tls/fullchain.pem;
    ssl_certificate_key $BASE/tls/key.pem;
    access_log off;
    client_max_body_size 100k;
    # Some panels turn a cache on for every site.
    proxy_cache off;
    location / {
        proxy_pass http://127.0.0.1:3100;
        proxy_http_version 1.1;
        proxy_set_header Host \$host;
    }
}
N
}

if [ -z "$OLD" ]; then http_site > "$SITE"; reload; fi
echo ok > "$BASE/acme-web/.well-known/acme-challenge/test"
[ "$(curl -s -m 10 --noproxy '*' --resolve "$DOMAIN:80:127.0.0.1" "http://$DOMAIN/.well-known/acme-challenge/test")" = ok ] || die "nginx does not serve the new site."
rm "$BASE/acme-web/.well-known/acme-challenge/test"

say "Getting the certificate"
A=$BASE/acme/acme.sh
if ! echo "$ACME_SUM  $A" | sha256sum -c --quiet 2>/dev/null; then
  curl -fsSL -o "$A.new" "$ACME_URL"; echo "$ACME_SUM  $A.new" | sha256sum -c --quiet || die "the certificate tool did not match its checksum."
  mv "$A.new" "$A"; chmod 700 "$A"
fi
RELOAD='kill -HUP $(pgrep -o -x nginx)'
code=0; "$A" --home "$BASE/acme" --issue -d "$DOMAIN" -w "$BASE/acme-web" --server "$CA" --keylength ec-384 > "$WORK/acme.log" 2>&1 || code=$?
# 2 means that the certificate is still valid.
[ $code = 0 ] || [ $code = 2 ] || { tail -15 "$WORK/acme.log"; die "no certificate. Is port 80 open in the cloud firewall?"; }
{ http_site; https_site; } > "$WORK/site"
"$A" --home "$BASE/acme" --install-cert -d "$DOMAIN" --ecc --fullchain-file "$BASE/tls/fullchain.pem" --key-file "$BASE/tls/key.pem" --reloadcmd "$RELOAD" >> "$WORK/acme.log" 2>&1 || { tail -15 "$WORK/acme.log"; die "the certificate could not be installed."; }
cp "$WORK/site" "$SITE"; reload

for path in / /privacy /terms /support; do
  c=$(curl -sk -m 10 --noproxy '*' -o /dev/null -w '%{http_code}' --resolve "$DOMAIN:443:127.0.0.1" "https://$DOMAIN$path" || true)
  [ "$c" = 200 ] || die "https://$DOMAIN$path answered $c."
done
ANSWER=$(curl -sk -m 20 --noproxy '*' --resolve "$DOMAIN:443:127.0.0.1" "https://$DOMAIN/mcp" -H 'content-type: application/json' -H 'accept: application/json, text/event-stream' \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/call","params":{"name":"convert_birth_date","arguments":{"date":"1990-05-15","time":"10:30","timeZone":"Europe/Berlin","longitude":13.4}}}' || true)
grep -q '"zodiac":"Horse"' <<<"$ANSWER" || die "the converter does not answer through nginx. A firewall such as BaoTa WAF may block it. Answer: ${ANSWER:0:300}"
AFTER=$(probe)
if grep -E ' (000|5[0-9][0-9])$' <<<"$AFTER" | grep -vxFf <(echo "$BEFORE") | grep -q .; then
  diff <(echo "$BEFORE") <(echo "$AFTER") || true; die "an existing site stopped answering."
fi

cat > /etc/systemd/system/bazi-certificate.service <<N
[Unit]
Description=Renew the certificate of $DOMAIN
[Service]
Type=oneshot
ExecStart=$A --cron --home $BASE/acme
N
cat > /etc/systemd/system/bazi-certificate.timer <<N
[Unit]
Description=Check the certificate of $DOMAIN every day
[Timer]
OnCalendar=daily
RandomizedDelaySec=6h
Persistent=true
[Install]
WantedBy=timers.target
N
systemctl daemon-reload; systemctl enable --quiet --now bazi-certificate.timer
say "Existing sites (before | after)"; paste -d'|' <(echo "$BEFORE") <(echo "$AFTER")
echo "OK: https://$DOMAIN is connected. The certificate renews by itself."
