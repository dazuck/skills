#!/bin/zsh
# Events digest -> Plan Board. For each events-YYYY-MM-DD.md digest not yet imported, start one
# background Claude session that writes its dated events into the board's Events view as
# suggestions (events-prompt.md). Costs nothing when no new digest has landed.
# Run it hourly (feeders/launchd/ has an example). Turn it off from the board: "Digest feed: off".
set -u
HERE=${0:A:h}
source $HERE/config.env || { echo "events-import: copy config.example.env to config.env first" >&2; exit 1; }
STATE=$STATE_DIR/events
LOG=$STATE_DIR/events.log
mkdir -p $STATE
hour=$(date +%H); [[ -z ${FORCE:-} ]] && (( 10#$hour < ACTIVE_FROM || 10#$hour > ACTIVE_TO )) && exit 0
today=$(date +%Y-%m-%d)
for dir in ${=DIGEST_DIRS}; do
  for f in $dir/events-20??-??-??.md(N); do
    base=${f:t:r}
    [[ -e $STATE/$base.done || -e $STATE/$base.started ]] && continue
    # Only digests from the last 10 days; older ones have nothing upcoming worth importing.
    d=${base#events-}
    (( ( $(date -j -f %Y-%m-%d $today +%s) - $(date -j -f %Y-%m-%d $d +%s) ) / 86400 > 10 )) && { echo "old" > $STATE/$base.done; continue; }
    touch $STATE/$base.started
    prompt="$(cat $HERE/events-prompt.md)

BOARD_URL: $BOARD_URL
DIGEST_PATH: $f
TODAY: $today
MARKER: $STATE/$base.done"
    echo "$(date '+%F %T') start $base" >> $LOG
    ( cd $WORKDIR && $CLAUDE_BIN --bg -n "events → board $d" --allowedTools=Artifact,Read,Write "$prompt" ) >> $LOG 2>&1
  done
done
# A session that never wrote its marker within 2 hours: clear .started so the next run retries.
for s in $STATE/*.started(N); do
  b=${s:r}; [[ -e $b.done ]] && { rm -f $s; continue; }
  [[ -n $(find $s -mmin +120) ]] && { echo "$(date '+%F %T') retry ${b:t}" >> $LOG; rm -f $s; }
done
exit 0
