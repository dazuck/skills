#!/usr/bin/env bash
# Print the live state of every tool the designing skill leans on.
# Exit 0 when the required set is present, 1 otherwise. Never prints key values.
set -uo pipefail
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
missing_required=0

row() { printf '%-9s %-22s %s\n' "$1" "$2" "$3"; }

check_bin() { # name required(1/0) note
  if command -v "$1" >/dev/null 2>&1; then
    v="$("$1" --version 2>/dev/null | head -1 | cut -c1-40)"
    row ready "$1" "${v:-present}"
  else
    if [ "$2" = 1 ]; then row MISSING "$1" "$3"; missing_required=1; else row missing "$1" "$3"; fi
  fi
}

echo "== verification"
check_bin node 1 "install Node (brew install node)"
if [ -d "$HERE/node_modules/playwright" ]; then
  v="$(node -e "console.log(require('$HERE/node_modules/playwright/package.json').version)" 2>/dev/null)"
  row ready playwright "$v (skill-local)"
  # Playwright's browser cache: PLAYWRIGHT_BROWSERS_PATH, else the platform default.
  if [ -n "${PLAYWRIGHT_BROWSERS_PATH:-}" ]; then PW_CACHE="$PLAYWRIGHT_BROWSERS_PATH"
  elif [ "$(uname -s)" = Darwin ]; then PW_CACHE="$HOME/Library/Caches/ms-playwright"
  else PW_CACHE="${XDG_CACHE_HOME:-$HOME/.cache}/ms-playwright"; fi
  if ls "$PW_CACHE" 2>/dev/null | grep -q '^chromium-'; then
    row ready chromium "$(ls "$PW_CACHE" | grep '^chromium-' | tr '\n' ' ')"
  else
    row MISSING chromium "cd $HERE && npx playwright install chromium"; missing_required=1
  fi
else
  row MISSING playwright "cd $HERE && npm install && npx playwright install chromium"; missing_required=1
fi
check_bin agent-browser 0 "npm i -g agent-browser (optional)"
check_bin magick 0 "brew install imagemagick (optional, for ad-hoc pixel work)"

echo "== recording (take.mjs, walk.mjs, sheet.mjs, reel.mjs)"
if command -v ffmpeg >/dev/null 2>&1; then
  ffmpeg -hide_banner -encoders 2>/dev/null | grep -q ' libx264 ' && row ready libx264 "ffmpeg encoder" || { row MISSING libx264 "takes need an ffmpeg built with libx264"; missing_required=1; }
  ffmpeg -hide_banner -filters 2>/dev/null | grep -q ' xfade ' && row ready xfade "ffmpeg filter (reel crossfades)" || row missing xfade "reel.mjs needs it; use --fade 0"
  command -v ffprobe >/dev/null 2>&1 && row ready ffprobe "take, sheet and reel durations" || { row MISSING ffprobe "ships with ffmpeg; takes, sheets and reels need it"; missing_required=1; }
else
  row MISSING ffmpeg "brew install ffmpeg (takes, sheets, reels)"; missing_required=1
fi

echo "== generation (keys from the environment only)"
if [ -n "${OPENAI_API_KEY:-}" ]; then row ready OPENAI_API_KEY "in environment"
else row missing OPENAI_API_KEY "set it in the environment; gen-image.mjs will exit 2 with steps"; fi
if [ -n "${FAL_KEY:-}" ]; then row ready FAL_KEY "in environment"
else row missing FAL_KEY "set it in the environment; gen-video.mjs will exit 2 with steps"; fi

echo "== diagrams and rendering"
check_bin d2 0 "brew install d2"
check_bin mmdc 0 "npm i -g @mermaid-js/mermaid-cli"
check_bin dot 0 "brew install graphviz"
check_bin freeze 0 "brew install charmbracelet/tap/freeze"
check_bin vhs 0 "brew install vhs"
check_bin rsvg-convert 0 "brew install librsvg"
check_bin resvg 0 "cargo install resvg"

echo "== not required (install only when a task needs one)"
for t in gifski svgo sharp remotion agy openai; do
  command -v "$t" >/dev/null 2>&1 && row ready "$t" "" || row absent "$t" "install only when a task needs it"
done

if [ "$missing_required" = 1 ]; then echo; echo "Required tools missing (see MISSING rows)."; exit 1; fi
exit 0
