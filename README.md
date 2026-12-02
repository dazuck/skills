# skills

Claude skills built for one person's real work and shared as they are. Each skill is one folder under `skills/`, holding its `SKILL.md`, the files it uses and a short README.

| Skill | What it does |
|---|---|
| [designing](skills/designing) | Design work in a real codebase, built to train the person directing it: a fidelity ladder, a seeded creative pass, an image-only critic and recorded walkthrough takes. |
| [plan-board](skills/plan-board) | Builds your own month-by-month planning board as a claude.ai artifact, with trips sized by how long they are and shaded by how sure you are. |

## Install

In Claude Code, add this repo as a plugin marketplace, then install the skills you want:

```
/plugin marketplace add dazuck/skills
/plugin install designing@dazuck-skills
/plugin install plan-board@dazuck-skills
```

Without the plugin system, copy or link a skill's folder into `~/.claude/skills/`. Each skill's README covers anything else it needs.

## Your context stays yours

The skills are generic. Anything specific to you (your name, your taste, rules you've learned, where your notes live) goes in a private file outside this repo, `~/.claude/skills-context/<skill>.md`, which a skill that uses one reads at the start of a session. Without the file, the skill works from its defaults and says so once. `designing` uses one and ships a template; `plan-board` keeps everything in your board.

## License

MIT ([LICENSE](LICENSE)). Material in `skills/designing` adapted from Anthropic's frontend-design skill stays under the Apache License 2.0: see [NOTICE](NOTICE) and [LICENSES/Apache-2.0.txt](LICENSES/Apache-2.0.txt).
