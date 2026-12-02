# skills

Public Claude skills, one folder per skill under `skills/`, installable as Claude Code plugins from `.claude-plugin/marketplace.json`.

**Tier:** 0 (gates per the agent kit's `code/AGENTS.md`). Created 2026-12-02 from two single-skill repos, `design-harness` and `plan-board`, both archived on GitHub with their full history.

## Run and verify

- Run: `/plugin marketplace add dazuck/skills`, then `/plugin install <skill>@dazuck-skills`; or link `skills/<skill>` into `~/.claude/skills/`. The author's own `~/.claude/skills/designing` and `~/.claude/agents/design-critic.md` are links into this checkout, so an edit here is live.
- Verify, the definition of done: `scripts/verify`. It is the maintainer's gate (it needs the private term list), so it fails elsewhere by design. Outside contributors check with `claude plugin validate .`, `node --check` on the `.mjs` files and `bash -n` on the shell files.

## Rules

Only what an agent can't discover from the code. Keep this short, and delete lines that go stale.

- **Everything a skill needs lives in its folder**, its agents included (`skills/designing/agents/`). Each skill is a plugin entry in `marketplace.json` with explicit `skills` and `agents` lists. Never add a root `agents/`, `commands/` or `hooks/` folder: every plugin entry would load it (tested 2026-12-02, when plan-board picked up the design critic).
- **Nothing personal goes in this repo.** It is public and it is the working copy of skills its author runs. No names beyond the author credit (LICENSE and the manifest), no home or vault paths, no accounts, no dated rules or quotes from real sessions, no examples from real projects. Those live in each person's private context file, `~/.claude/skills-context/<skill>.md` (for designing, or `$DESIGNING_CONTEXT`). `scripts/privacy-check` blocks the terms in the private list at `~/.config/oss-guard/terms.txt`; it can't read images, so look at every screenshot before it goes in.
- A lesson from real use that is generic method goes in the skill with its date, story and wording dropped; the dated quote goes in the context file.
- Write for "the owner" or "the user" (they/their) with neutral examples, in plain, direct prose.
- Scripts read keys from the environment only. No key file, no machine-specific path.
- A new skill gets a folder, a short README, a `marketplace.json` entry and a line in the root README's table. Keep its own build tooling, demos and video out unless the skill needs them to run.

## designing

- `agents/design-critic.md` is never handed code, the seed, earlier critiques or the context file. A change to it changes the critic for every user; propose one with the calibration rows that motivate it. Registered agents load at session start, so an edit is not live until a new session.
- Third-party text: the source article (credited at the top of `references/process.md`) is paraphrased, never quoted at length; at most two or three one-sentence quotes in the whole skill, each where the exact words are the tool. Anything adapted from an Apache-2.0 source is listed in `NOTICE` with what changed, and the file says so.
