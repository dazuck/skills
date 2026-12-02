#!/usr/bin/env bash
# Print one random alphanumeric seed string (default 48 chars). Used by the designing skill
# as a creativity seed in the build prompt. Never print the seed to the owner or into the design.
set -uo pipefail
LEN="${1:-48}"
case "$LEN" in
  *[!0-9]*|?????*) echo "usage: seed.sh [LENGTH 1-1024]" >&2; exit 1 ;;
esac
LEN=$((10#$LEN))
if [ "$LEN" -lt 1 ] || [ "$LEN" -gt 1024 ]; then echo "usage: seed.sh [LENGTH 1-1024]" >&2; exit 1; fi
# `head` closes the pipe early; `tr` dies with SIGPIPE (141), which pipefail would surface.
# Read a bounded block with dd instead so no writer is ever cut off mid-pipe.
seed="$(LC_ALL=C dd if=/dev/urandom bs=1024 count=$(( LEN / 4 + 4 )) 2>/dev/null | LC_ALL=C tr -dc 'A-Za-z0-9' | cut -c1-"$LEN")"
if [ "${#seed}" -ne "$LEN" ]; then echo "seed.sh: could not read enough entropy" >&2; exit 1; fi
printf '%s\n' "$seed"
