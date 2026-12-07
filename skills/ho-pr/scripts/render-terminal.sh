#!/usr/bin/env bash
# Renders captured ANSI terminal output as a PNG in a terminal window frame.
# Usage: render-terminal.sh <input.ansi> <output.png>
set -euo pipefail

input=$1
output=$2
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT

# freeze's bundled font has no glyph for U+23AF, which test runners use for separator lines
sed 's/⎯/─/g' "$input" > "$tmp/input.ansi"
# freeze waits on stdin when it is not a terminal
freeze "$tmp/input.ansi" --language ansi --window -o "$tmp/output.png" < /dev/null > /dev/null
# freeze renders PNGs at 3x
magick "$tmp/output.png" -resize 33.333% "$output"
