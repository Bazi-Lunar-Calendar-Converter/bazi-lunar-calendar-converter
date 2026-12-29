#!/bin/bash
# Reads how nginx is set up on this server. It changes nothing.
PID=$(pgrep -o -x nginx) || { echo "nginx is not running"; exit 1; }
BIN=$(readlink -f "/proc/$PID/exe")
echo "nginx: $BIN"
tr '\0' ' ' < "/proc/$PID/cmdline"; echo
[ -d /www/server/panel ] && echo "panel: BaoTa"
echo "selinux: $(getenforce 2>/dev/null || echo none)"
echo "certbot: $(command -v certbot || echo none)"; ls -d /root/.acme.sh 2>/dev/null
echo "dns: $(getent ahostsv4 bazi.fengshuihaven.com | awk 'NR==1{print $1}')"
echo "--- sites"
"$BIN" -T 2>/dev/null | grep -E '^# configuration file|^[[:space:]]*(server_name|listen|include|ssl_certificate)[[:space:]]' | grep -v mime
