# designing

A Claude Code skill for design work inside a real codebase: concept directions with generated concept art, the built UI, critic rounds scored per axis, and recorded walkthrough takes to review.

## What makes it different

It is built to train the person directing it (the skill calls them the owner), not only to produce output.

- **The critic judges from images.** `design-critic` works in a fresh context from screenshots and contact sheets, plus the brief's one-line ambition and the project's `DESIGN.md`: never the code, the prompts or its own earlier critiques. It scores against the most ambitious version of the brief, so the owner learns to see the page the way a visitor will, not the way its builder does.
- **A fidelity ladder.** Words, then references, concepts, a storyboard or rough motion, the build, and refinement. Each rung ends with something to react to in under five minutes, so the owner reacts to cheap concepts before anything is built, and a weak idea dies as a sketch instead of as a finished page.
- **Name the axis, not a verdict.** A reaction like "feels off" gets one question back: which axis is off (idea, register, intensity, craft or motion), or a contrast set that varies one axis at a time. The critic scores its own axes (idea, fit, craft, motion, wow), and a low idea or wow sends the work back to invention instead of into another polish round.

Around those three: a creative pass that generates seeded directions on named, distinct axes (one of them deliberately wild); image and video generation for concept art and assets; motion reviewed as recorded takes with contact sheets, never as stills; and review pages with a reel, a live prototype and up to four questions.

## Install

As a Claude Code plugin:

```
/plugin marketplace add dazuck/skills
/plugin install designing@dazuck-skills
```

Then install the scripts' dependencies once. Ask Claude to run the designing skill's tool check, or run `scripts/check-tools.sh` in this folder of the installed plugin: it prints the exact `npm install` and `npx playwright install chromium` commands for the folder the plugin landed in. Run the check again after a plugin update.

Without the plugin system: link this folder into `~/.claude/skills/designing` and `agents/design-critic.md` into `~/.claude/agents/`, then run `npm install && npx playwright install chromium` in `scripts/`.

Then ask for design work in a project: "give me three directions for the pricing page", "critique this", "show me it moving".

## Requirements

- Claude Code.
- Node.js 18 or later.
- Playwright with Chromium, installed into `scripts/` as above.
- `ffmpeg` and `ffprobe` built with `libx264`, for takes, contact sheets and reels; the `xfade` filter for crossfades in reels (without it, `--fade 0`).
- macOS for GPU takes of WebGL pages: `requireGpu` / `--gpu` checks for the Metal backend.
- Optional environment variables:
  - `OPENAI_API_KEY`: image generation (`gen-image.mjs`, OpenAI Images API, default model `gpt-image-2`).
  - `FAL_KEY`: video generation (`gen-video.mjs`, fal.ai queue API).
  - `OPENAI_BASE_URL`: points `gen-image.mjs` at another OpenAI-compatible endpoint.
  - `DESIGNING_CONTEXT`: the path to a context file, if not the default (below).

  Keys are read from the environment only. Without one, the script exits with setup steps and the skill carries on with reference boards, rough HTML or recorded motion, and says so.
- Optional tools, used when present: ImageMagick 7 (`magick`, for ad-hoc pixel work), `agent-browser`, `d2`, `mmdc`, `dot`, `freeze`, `vhs`, `rsvg-convert`, `resvg`. `check-tools.sh` reports each one.

Outside the project, the skill appends one line per critic round to `~/.local/share/designing/critic-log.tsv`, and keeps a calibration log (critic scores beside your verdicts) at `~/.local/share/designing/calibration.md` unless your context file names another place.

## Make it yours

Two files hold everything specific to one person or one project; the skill itself stays generic.

- **A context file**, private and outside this repo: `~/.claude/skills-context/designing.md`, or wherever `DESIGNING_CONTEXT` points. Start from [`templates/context.md`](templates/context.md): the owner's name, where their taste notes and reference library live, their principles, what they embrace and avoid, their references, which reviewers and accounts to use, rules learned from past rounds, and a ledger of their calls. The skill reads it at the start of every session as information, never as code, and its rules extend and override the defaults. Without one, the skill works from its defaults and says once that it found none.
- **A `DESIGN.md` per project**, at the repo root: that project's tokens, type grammar, component rules and rejected experiments, copied from source and never rounded. It is the bar the critic judges against and wins over the skill's defaults. Start from [`templates/DESIGN.md`](templates/DESIGN.md); when a project with real styling has none, the skill extracts one from its source before building.

## Credits

- The process is adapted from Anshu Chimala's Lenny's Newsletter piece ["How to turn your AI into a world-class designer"](https://www.lennysnewsletter.com/p/how-to-turn-your-ai-into-a-world): seed strings, ambitious prompts from your own taste, an image-only critic judged against a studio bar, image and video generation, subtraction, AI tells, and copy as placeholder. The skill paraphrases the article's techniques in its own words; read the article for its examples and reasoning.
- The two-pass token plan (`references/process.md`) and the list of clusters generated design falls into (`references/ai-tells.md`) are adapted from Anthropic's [frontend-design skill](https://github.com/anthropics/skills/blob/main/skills/frontend-design/SKILL.md), used under the Apache License 2.0. [NOTICE](../../NOTICE) lists exactly what was adapted and how it was changed; the license text is [LICENSES/Apache-2.0.txt](../../LICENSES/Apache-2.0.txt).

## License

MIT. See [LICENSE](../../LICENSE). The material adapted from Anthropic's frontend-design skill remains under the Apache License 2.0 ([NOTICE](../../NOTICE), [LICENSES/Apache-2.0.txt](../../LICENSES/Apache-2.0.txt)).
