# Plan Board

A month-by-month planning page you build for yourself with Claude. One row per month, with columns for local outings, trips away and classes. A card's size is how long the thing is, its shade is how sure you are, and each month counts its escapes. A Month view puts plans on days, and an Events view collects suggestions from an events newsletter or your calendar for you to add or pass on. An Ideas view holds the things with no date (your own list, shows that are open for a while) with up to three picked for right now and why, and a "Book ahead" strip shows what to buy or reserve before it sells out.

![The Outlook view: months as rows, trips sized by length and shaded by certainty](media/plan-board-outlook.webp)

It isn't an app to sign up for. It's a page Claude publishes as your own [claude.ai artifact](https://claude.ai), with its own small database, seeded from your notes. The screenshots use sample data.

## Make your own

**With Claude Code:** install the plugin, then ask for a board.

```
/plugin marketplace add dazuck/skills
/plugin install plan-board@dazuck-skills
```

Then: "Make me a plan board from these notes: …"

**In claude.ai:** paste [`SKILL.md`](SKILL.md) and [`index.html`](index.html) into a chat and ask Claude to follow the skill.

## What's here

- `SKILL.md`: how Claude builds and updates a board.
- `index.html`: the page itself.
- `feeders/`: optional scheduled jobs that turn an events digest into suggestions and mirror a Google Calendar. Mac examples; see its README.
- `media/`: the screenshots.

## Make it yours

The first board was built in one evening for one family's way of planning: a thing a month to look forward to, trips sized by how long they are. Yours will want changes. Ask Claude to make them in your copy of the page.
