#!/bin/zsh
# Plan Board calendar mirror: copies your Google Calendar (plus public holidays) onto the board,
# read-only, and suggests the calendar's one-off events (parties, shows, talks, trips) for the
# Events view. calendar-mirror.py builds the snapshot and the list of not-yet-judged one-off items
# with gog (no tokens); only when the snapshot changed or there are new items does a background
# Claude session write to the board's database, because only Claude sessions can reach it.
# Run it a few times a day (feeders/launchd/ has an example). Needs gog signed in to your Google account.
set -u
HERE=${0:A:h}
source $HERE/config.env || { echo "calendar-sync: copy config.example.env to config.env first" >&2; exit 1; }
export GOG_ACCOUNT GOG_BIN CALENDARS
STATE=$STATE_DIR/calendar
LOG=$STATE_DIR/calendar.log
mkdir -p $STATE
snap=$STATE/calendar-snapshot.json
cands=$STATE/calendar-candidates.json
sent=$STATE/calendar-candidates.sent.json
judged=$STATE/calendar-judged.json
result=$STATE/calendar.result

# Settle the previous run. OK: its candidates count as judged. FAIL: retry everything.
# No result after 120 minutes: treat as failed. No result yet: a session is still working, leave it.
if [[ -e $sent ]]; then
  if [[ -e $result ]] && grep -q '^OK' $result; then
    /usr/bin/python3 -I -c 'import json,os,sys; j,s=sys.argv[1:]; old=json.load(open(j)) if os.path.exists(j) else []; json.dump(sorted(set(old)|{c["key"] for c in json.load(open(s))}),open(j,"w"),ensure_ascii=False,indent=0)' $judged $sent
    rm -f $sent
  elif [[ -e $result || -n $(find $sent -mmin +120) ]]; then
    rm -f $sent $STATE/calendar.hash
  else
    exit 0
  fi
fi
if [[ -e $result ]] && ! grep -q '^OK' $result; then rm -f $STATE/calendar.hash; fi
if [[ ! -e $result && -e $STATE/calendar.hash && -n $(find $STATE/calendar.hash -mmin +120) ]]; then rm -f $STATE/calendar.hash; fi

hash=$(/usr/bin/python3 -I $HERE/calendar-mirror.py $snap $cands $judged) || { echo "$(date '+%F %T') gog/snapshot failed" >> $LOG; exit 1; }
ncand=$(/usr/bin/python3 -I -c 'import json,sys; print(len(json.load(open(sys.argv[1]))))' $cands)
[[ $ncand == 0 && -e $STATE/calendar.hash && $(cat $STATE/calendar.hash) == $hash ]] && exit 0

cp $snap $STATE/calendar-upload.json
echo $hash > $STATE/calendar.hash; rm -f $result
model=haiku
if [[ $ncand != 0 ]]; then cp $cands $sent; model=sonnet; fi
echo "$(date '+%F %T') writing snapshot $hash, $ncand new calendar items to sort ($model)" >> $LOG
prompt="$(cat $HERE/calendar-prompt.md)

SNAPSHOT: $STATE/calendar-upload.json
CANDIDATES: $( [[ $ncand != 0 ]] && echo $sent || echo none )
BOARD_URL: $BOARD_URL
TODAY: $(date +%F)
MARKER: $result"
( cd $WORKDIR && $CLAUDE_BIN --bg --model $model -n "plan board: calendar sync" --allowedTools=Artifact,Read,Write "$prompt" ) >> $LOG 2>&1
