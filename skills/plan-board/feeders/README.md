# Feeders (optional)

Two scheduled jobs that keep a Plan Board filled without you typing. Both are examples from a Mac setup: zsh, launchd, the [Claude Code](https://claude.com/claude-code) CLI, and [gog](https://github.com/openclaw/gogcli) for Google Calendar. Adapt them to your own tools.

Only a Claude session can write to an artifact's database, so each job does the cheap part itself (finding new files, building a calendar snapshot) and starts a background Claude session (`claude --bg`) only when there is something new to write.

Setup: copy `config.example.env` to `config.env` and fill it in, run each script once by hand (`FORCE=1 zsh events-import.sh`), check the board, then schedule them with the examples in `launchd/`.

## Events digest → suggestions

`events-import.sh` watches folders for files named `events-YYYY-MM-DD.md`: a digest of upcoming events, from a newsletter roundup, an agent that reads your inbox, or your own notes. For each new one it starts a session with `events-prompt.md`, which adds each dated, upcoming event to the board as a suggestion, skipping duplicates and anything you already passed on. The board's "Digest feed: off" button stops it.

## Google Calendar → mirror and suggestions

`calendar-sync.sh` runs `calendar-mirror.py`, which reads your calendars through gog and writes a read-only snapshot (all-day items as bars, timed items as a count per day). When the snapshot changes, a session with `calendar-prompt.md` copies it onto the board and suggests the calendar's one-off occasions (parties, shows, trips) for the Events view. Appointments, meetings, reminders and chores are left out. The board never writes to your calendar.
