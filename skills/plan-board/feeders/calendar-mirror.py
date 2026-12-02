#!/usr/bin/env python3
"""Build the Plan Board's read-only calendar mirror from Google Calendar via gog.

Writes OUT (argv[1]) as JSON: {syncedAt, from, to, allDay:[{s,e,t,h}], timed:[{d,h,t}]}
  allDay: all-day and multi-day items, s/e inclusive YYYY-MM-DD, h=1 for public holidays
  timed:  same-day timed items, d=date, h="HH:MM"
Prints the content hash (without syncedAt) so the caller can skip unchanged syncs.
Range: first of this month through 8 months ahead. Skips cancelled and declined events,
and collapses exact duplicates (an invite on several calendars shows up once).

With CANDIDATES (argv[2]) and JUDGED (argv[3]): also writes to CANDIDATES the upcoming one-off items
not yet judged (a list of {key,s,e,h,t,loc}) for the sync session to sort into event suggestions.
Not candidates: recurring events, Reclaim-made blocks (travel buffers), holidays, focus/OOO blocks.
JUDGED is a JSON list of keys ("start|title") already sent once; the shell script maintains it.
"""
import datetime as dt, hashlib, json, os, subprocess, sys

# From feeders/config.env (calendar-sync.sh exports them).
ACCOUNT = os.environ["GOG_ACCOUNT"]
GOG = os.environ.get("GOG_BIN", "gog")
CALS = [(c.rsplit(":", 1)[0], int(c.rsplit(":", 1)[1])) for c in os.environ["CALENDARS"].split()]
# Holidays that only add noise on a planning board.
SKIP_HOLIDAYS = ("Daylight Saving", "Valentine", "St. Patrick", "Black Friday", "Easter Monday", "Groundhog",
                 "Cinco de Mayo", "Tax Day", "Halloween", "Christmas Eve", "New Year's Eve", "Flag Day", "Election Day")

def fetch(cal, start, end):
    out, token = [], None
    while True:
        cmd = [GOG, f"--account={ACCOUNT}", "--no-input", "--json", "calendar", "events", cal,
               "--from", start, "--to", end, "--max", "500"]
        if token: cmd += ["--page", token]
        d = json.loads(subprocess.run(cmd, check=True, capture_output=True, text=True).stdout)
        out += d.get("events") or []
        token = d.get("nextPageToken")
        if not token: return out

def main(path, cand_path=None, judged_path=None):
    today = dt.date.today()
    judged = set(json.load(open(judged_path))) if judged_path and os.path.exists(judged_path) else set()
    cands = {}
    start = today.replace(day=1)
    y, m = start.year, start.month + 8
    end = dt.date(y + (m - 1) // 12, (m - 1) % 12 + 1, 1)
    all_day, timed = [], []
    for cal, holiday in CALS:
        for e in fetch(cal, start.isoformat(), end.isoformat()):
            if e.get("status") == "cancelled": continue
            if any(a.get("self") and a.get("responseStatus") == "declined" for a in e.get("attendees") or []): continue
            title = (e.get("summary") or "(busy)").strip()[:80]
            if holiday and title.startswith(SKIP_HOLIDAYS): continue
            s, en = e.get("start") or {}, e.get("end") or {}
            if "date" in s:
                last = (dt.date.fromisoformat(en.get("date", s["date"])) - dt.timedelta(days=1)).isoformat()
                item = {"s": s["date"], "e": max(last, s["date"]), "t": title, "h": holiday}
                all_day.append(item); c = {"s": item["s"], "e": item["e"], "h": ""}
            elif "dateTime" in s:
                a, b = dt.datetime.fromisoformat(s["dateTime"]), dt.datetime.fromisoformat(en.get("dateTime", s["dateTime"]))
                if b.date() > a.date() and (b - a) >= dt.timedelta(hours=20):
                    all_day.append({"s": a.date().isoformat(), "e": b.date().isoformat(), "t": title, "h": 0})
                    c = {"s": a.date().isoformat(), "e": b.date().isoformat(), "h": ""}
                else:
                    timed.append({"d": a.date().isoformat(), "h": a.strftime("%H:%M"), "t": title})
                    c = {"s": a.date().isoformat(), "e": a.date().isoformat(), "h": a.strftime("%H:%M")}
            else:
                continue
            one_off = not holiday and not e.get("recurringEventId") and e.get("eventType", "default") in ("default", "fromGmail") \
                and "reclaim.ai" not in (e.get("description") or "") and c["e"] >= today.isoformat()
            key = f'{c["s"]}|{title}'
            if one_off and key not in judged:
                cands[key] = dict(key=key, t=title, loc=(e.get("location") or "")[:120], **c)
    dedup = lambda xs: [json.loads(k) for k in dict.fromkeys(json.dumps(x, sort_keys=True) for x in xs)]
    all_day = sorted(dedup(all_day), key=lambda x: (x["s"], x["t"])); timed = sorted(dedup(timed), key=lambda x: (x["d"], x["h"], x["t"]))
    if cand_path:
        with open(cand_path, "w") as f: json.dump(sorted(cands.values(), key=lambda x: x["key"]), f, ensure_ascii=False, indent=1)
    body = {"from": start.isoformat(), "to": end.isoformat(), "allDay": all_day, "timed": timed}
    digest = hashlib.sha256(json.dumps(body, sort_keys=True).encode()).hexdigest()[:16]
    body["syncedAt"] = dt.datetime.now(dt.timezone.utc).isoformat(timespec="seconds")
    with open(path, "w") as f: json.dump(body, f, ensure_ascii=False)
    print(digest)

if __name__ == "__main__":
    main(*sys.argv[1:4])
