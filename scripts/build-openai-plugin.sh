#!/bin/sh
# Packs the ChatGPT plugin: the files in plugins/openai plus the skill it shares with the Claude plugin.
set -e
root=$(cd "$(dirname "$0")/.." && pwd)
out="$root/bazi-converter-openai.plugin.zip"
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
cp -R "$root/plugins/openai/." "$work/"
cp -R "$root/plugins/claude/skills" "$work/skills"
rm -f "$out" "$work/assets/icon.svg"
(cd "$work" && zip -qrX "$out" .)
echo "$out"
