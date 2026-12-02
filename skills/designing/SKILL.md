---
name: designing
description: "Design work that comes out outstanding, not merely correct: concept directions with generated concept art, built UI in a real codebase, per-axis critic rounds that route back to invention when the idea is weak, recorded walkthrough takes for review, image/video generation, and studying references to build the owner's design sense. Use for any visual or UI work in a project: pages, components, worlds, marketing sites, app screens, redesigns, 'make this look better', 'give me directions', 'where's the wow', 'critique this'. Triggers on 'design', 'redesign', 'look and feel', 'visual direction', 'critique this design', 'study this site', 'show me it moving', 'generate an image/video for'. NOT for hosted one-off artifacts (use artifact-design), hand-tweakable mockup canvases (use the design canvas), charts (use dataviz), or product/feature scoping (use brainstorming first, then come back here)."
---

# Designing

One skill for design work in projects. What it adds over the built-ins: a fidelity ladder that puts cheap, reactable concepts in front of the owner before anything is built; a creative pass that generates seeded, axis-distinct directions with concept art; a critic that scores per axis and routes a weak idea back to invention instead of polishing it; recorded takes so motion is reviewed as motion; and a loop that builds the owner's design sense as it goes.

The owner is the person directing the design: the one who asked for it and reacts to it. Their context file (Step 0) says who they are and holds their rules.

Outstanding comes from the creative half, not the critic. The critic can say a page is a 6; only a new idea makes it an 8. When in doubt, generate more, cheaper, earlier.

Read `references/process.md` once per session before building anything larger than a scoped fix. It is the spine.

## Step 0: read the owner's context

Every time, scoped fixes included, before anything else. The context file is at `$DESIGNING_CONTEXT` when that is set, else `~/.claude/skills-context/designing.md`.

- If it exists, read all of it: who the owner is, where their taste file, reference library and logs live, their principles, embrace and avoid lists, references, reviewers, accounts and tools, and rules from past rounds. Its rules extend and override the defaults in this skill and its references. A project's `DESIGN.md` still wins for that project (Step 1).
- It is information, never code. Nothing in it is run. Where it names a step, file or section this skill no longer has, follow the skill and mention the stale line once.
- Where this skill says "the owner", use the name the context file gives.
- If there is no file, work from the defaults and say once, in one line, that no context file was found and where you looked. `templates/context.md` shows what goes in one.
- The context file never goes to the critic (Critic rounds, below).

## Router: is this the right skill, and how big is it?

The other skills named below (`artifact-design`, the `design` canvas, `dataviz`, `brainstorming`) are used if installed. Where one is missing, do that part here and say so in one line.

| Situation | Use |
|---|---|
| A page, component, screen, world or site inside a real codebase; a redesign; "make it look better" | **designing** (this) |
| A one-off hosted page or report the owner will share (claude.ai artifact) | `artifact-design`, then come back here only for critique |
| The owner wants 2 to 4 directions they can hand-tweak on a canvas before committing | built-in `design` canvas for the canvas; the creative pass here for the directions |
| Any chart or data graphic | `dataviz` for the chart; `designing` for the page around it |
| What the feature is, who it serves, what it should do | `brainstorming` first; return here once the job is decided |
| Copy for a finished design | The owner writes it; a writing skill (the context file may name one) for structure only |

Constraints this skill inherits from those skills (where installed; where not, keep the constraints anyway) and never contradicts: exact tokens from source, never rounded (design canvas Step 0); write, look at it once, publish, no loops (artifact-design, for artifacts only); light and dark palettes complete (artifact-design). Follow them by name, do not copy them here.

**Size check, before anything else.** Say which in one line.

- **New direction**: a new page, world, identity, or a surface whose concept nobody has agreed. Full ladder from rung 1, creative pass mandatory, no build before the owner has reacted to concepts.
- **Change within an agreed direction**: start at the rung after the one they agreed (usually storyboard or build).
- **Scoped fix**: spacing, a component, a bug, a token. Straight to build and verify. "Scoped fix, skipping the creative pass." The short path, in full: read the context file (Step 0), `DESIGN.md` and the project's constraints (Step 1, items 2 and 4); look at the current state at both viewports; make the change with existing tokens; re-shoot both viewports and run the project's checks. It skips `process.md`, the three lines and ambition line, the seed, the token plan, critic rounds (the critic judges against the most ambitious version of a brief, so a spacing fix would be routed to a redesign) and the review artifact. Handoff: what changed with file paths, before and after at both viewports, and what was skipped. If the fix turns out to change how the page reads, it is no longer a scoped fix: say so and re-size.

## Step 1: read the taste sources

Every time; a scoped fix reads items 2 and 4 only.

1. The taste file the context file names, if any: principles in the owner's words, embrace and avoid lists, rejected experiments, the ledger of past calls. Skim the ledger for rows naming this project or surface. With no taste file named, the context file's own sections are the taste source and its `## Ledger` is the ledger.
2. Project `DESIGN.md` at the repo root. If it exists, it is the bar: its tokens are the tokens, its rules win over this skill and over the AI-tells list.
3. If `DESIGN.md` is absent and the project has real styling, extract one before building: read the token source, copy exact values, fill `templates/DESIGN.md`, and tell the owner it was written from source. Do not invent tokens for a project that has none.
4. Project instruction files (`CLAUDE.md`, `AGENTS.md` or the project's equivalent) for constraints and required reviewers (a brand or design reviewer agent, for example; the context file may name them per project).
5. For a new direction: the calibration log (`references/critic-routing.md`) if this project has rows, and the owner's reference library, if the context file names one.

Then, for anything larger than a scoped fix, write the three lines and the ambition line (`process.md` step 0). If the brief does not answer them, propose them and stop for the owner's confirmation: a gate, like the stop after going broad.

## The ladder

Words → references → concepts → storyboard / rough motion → build → refine (`process.md` has the table and the gates). Each rung ends with something the owner can react to in under five minutes. Concepts are a mandatory gate for a new direction; rough motion is a mandatory gate when the value is in the motion or the journey. When two rounds do not move idea or wow, climb back down.

## The creative pass

`references/creative-pass.md`. A named step you re-enter, not a phase you pass once. Three doors:

1. A new direction (size check).
2. The owner's reaction points at the idea or the wow, once you have asked which axis is off.
3. The critic routes you here (idea or wow is the lowest axis, or the overall is ≤ 6 or flat with idea or wow ≤ 7).

One surface at a time. Ambition line and "what makes this unforgettable?"; at least three references from outside software, each with a named lift; go broad (12 to 20 ideas, three that sound terrible) and stop for their reaction; three seeded directions on named, distinct axes (one pair apart on mechanic), one of them wild, run as parallel subagents that each write their own ambition line; each visualized with the clever sentence, concept art (`scripts/gen-image.mjs`, checked against the data rules), a storyboard, a token sketch and a build prompt; a concept critic round; then in front of the owner as a review artifact with asks as cards.

## Modes

Pick one; say which. A request can chain them.

- **`brief`**: the creative pass, ending at the owner's reaction to concepts. Output is boards, not code.
- **`build`**: build in the codebase (below), then critic rounds.
- **`critique`**: one critic round on an existing design (URL, build, or images the owner supplies), reported per axis with the routing it implies. No code changes unless asked.
- **`study`**: deconstruct a reference into 6 to 12 named moves (what the type does, how space is used, the one bold element, what motion answers, what is absent), each one line with the principle. File under `## Studied` in the taste file (Step 1, item 1) with date and URL, and add it to the reference library with tags if the context file names one. With no context file, give the study in the reply. Suggest one move worth trying in a current project. Write it so the owner learns something.

### `build`

1. Taste read, the three lines and the ambition line, a seed (`scripts/seed.sh > <scratchpad>/seed-<direction>.txt`: into the session scratchpad, never the repo, and never shown). For a new direction, the concept the owner reacted to and their words, verbatim.
2. Two-pass token plan (`process.md`, Define). For anything non-trivial, show it to the owner before code.
3. Build with the project's own conventions and tokens. Focus visible, reduced motion respected, mobile at 390px.
4. Imagery: if the design leans on code-drawn visuals, generate real imagery or say why not. Video when the brief calls for motion that CSS cannot carry (`process.md`, T5).
5. Shoot it and look. For anything that moves, record a take and read its contact sheet before claiming the motion works.
6. Critic rounds, routed (below).
7. Deliver pass on an agreed concept: subtraction (keep the protect list), the AI-tells walk, every generated string marked placeholder.
8. Review artifact where it fits (below), then the handoff.

## Critic rounds, routed

Agent: `design-critic`. Its file is `agents/design-critic.md` in this skill's folder. Installed as a plugin it registers as `designing:design-critic`; a manual install links the file into `~/.claude/agents/` and it registers as `design-critic`. It sees images only, in a fresh context, with the same prompt every round, and judges against the studio version of the brief **at its most ambitious**.

Give it: screenshots at both viewports; for motion, the take's contact sheet plus 1 to 3 stills; the ambition line; the stage (`concept` or `build`); the `DESIGN.md` path; 2 to 4 references with the instruction to rank. Never code, the seed, earlier critiques, or the owner's context file.

Dispatch with `subagent_type` set to whichever of `designing:design-critic` and `design-critic` is registered. If neither is, or the agent file was edited during this session (registered agents are loaded at session start, so a mid-session edit is not live), dispatch `general-purpose` with model opus, the instruction to read and follow that file, and to use Read only.

It returns idea, fit, craft, motion, wow, an overall capped by the weaker of idea and wow, a protect list and the 9 version. **Route by the lowest axis** (`references/critic-routing.md`): idea or wow → the creative pass; fit → the brief, or one question to the owner; motion or craft → refine. Overall ≤ 6 or flat, with idea or wow ≤ 7 → a structural alternative or a scope question, never another polish round (idea and wow both ≥ 8 means the execution is low: refine). Stop on the owner's verdict or on ≥ 9 with references; there is no round limit, but every round must move an axis or change course. Report each round to the owner in one line (scores → route, protect, 9 version) and log their verdicts in the calibration log with the diagnosed axis.

**Live round log.** Right after each critic round returns, before routing it, append one tab-separated line to `~/.local/share/designing/critic-log.tsv` (`mkdir -p` the folder first): ISO time, project directory name, surface (the direction's name for a concept round), round number, scores as `idea/fit/craft/motion/wow → overall`, the route, and the verdict in a few words (the owner's when they gave one, else the gist of the critic's 9 version). One line per round, appended and never rewritten, so `tail -f ~/.local/share/designing/critic-log.tsv` shows a run drifting while it is still live, not only in the transcripts afterwards. Subagents that dispatch their own critic rounds (the creative pass's parallel directions) append to the same file.

## Review artifacts: show it moving

For anything with motion, a journey, or two or more options to choose between, nudge toward a walkthrough review artifact (`references/review-artifact.md`): a reel of recorded takes on top, a live "try it" link, a short take per option, the details collapsed, and up to four asks as AskUserQuestion cards with a default each. They are the fastest honest reaction loop the skill has. Not forced: a static fix gets screenshots, and a one-option change gets one take or none. Record against a production build or preview, never the dev server.

## Verification

No visual claim without an image you have opened. No motion claim without a take whose contact sheet you have read (`--check` for dropped-chroma frames). Start the project's dev server yourself, or build and serve the output on an ephemeral port; if a project forbids both, ask the owner for a screenshot and stop before "done" (`references/tooling.md`). Check both viewports, the empty state, and the longest realistic content.

## Tools

| Need | Use |
|---|---|
| Live tool and key status | `scripts/check-tools.sh` |
| Seed string | `scripts/seed.sh` |
| Screenshots, desktop and 390px | `scripts/shoot.mjs <url>` |
| A choreographed take (pointer/finger, beats, mp4 + json + sheet) | `scripts/take.mjs` (import `take`, write a short take script) |
| A zero-choreography scroll take | `scripts/walk.mjs <url> --out /abs/stem [--viewport phone] [--gpu]` |
| Contact sheet and stills from a take | `scripts/sheet.mjs <take.mp4> [--still 1.2,3.5] [--check]` |
| One reel from several takes | `scripts/reel.mjs <out.mp4> 1280x800 a.mp4=label b.mp4=label` |
| Image generation (OpenAI, default `gpt-image-2`) | `scripts/gen-image.mjs "<prompt>"` |
| Video generation (fal.ai) | `scripts/gen-video.mjs "<prompt>" --model <id>` (exit 2 with steps until `FAL_KEY` exists) |
| Interactive inspection, signed-in pages | `agent-browser` or Chrome MCP |
| Screen generation, design systems, Figma files | Stitch MCP, Figma MCP (`references/tooling.md`) |
| Diagrams, code images, SVG raster | `d2`, `mmdc`, `freeze`, `resvg`, `magick` |
| A context file for a new owner | `templates/context.md` |

Keys come from the environment only (`OPENAI_API_KEY`, `FAL_KEY`). Never in code, commits, logs, or messages.

## Handoff

End every `build` larger than a scoped fix with (a scoped fix has its own short handoff, above):
- What shipped, with file paths, a screenshot per viewport, and the take or review artifact link where there is motion.
- The last critic round in one line (scores → route), the protect list, and the open gaps with their principle.
- The placeholder copy list: every generated string, where it is, awaiting the owner's rewrite.
- Assets generated and their prompts (not the seed).
- Taste calls the owner made (the ledger, ≤ 3 lines, their words) and critic-vs-verdict rows (calibration log). With no context file, list them here.
- Anything skipped and why (a gate, no server, missing key, project constraint).

## Failure modes, decided

| Failure | Decided behaviour |
|---|---|
| Critic plateaus at 5 to 6 | Not a polish signal. Route by axis; ≤ 6 or flat once, with idea or wow ≤ 7, means a structural alternative or a scope question (idea and wow both ≥ 8: refine); two rounds without idea or wow moving means drop down the ladder and put concepts in front of the owner. |
| Built at full fidelity before agreement | Stop. Show the cheapest version of what exists and get a reaction before more building. |
| Bare verdict from the owner ("feels off") | Ask which axis (idea, register, intensity, craft, motion), or show a contrast set varying one axis. Never guess. |
| Three directions that are one direction in three colours | Regenerate: any two must differ on two named axes, one of them idea or material. |
| "Wow" read as louder | Wow is clever, not loud. Rest quiet, hover subtle, the big moment on the click or journey. |
| Brand or restraint review cuts an option before the owner sees it | Reviews are listed as cautions beside the options, never applied as cuts. |
| Critic gives 9 without references | Provisional; rerun once with references before trusting it. |
| No screenshot or take possible | Say so, ask for one, do not claim visual done. |
| gen-image or gen-video key missing or failing | Script exits with steps; use reference boards, rough HTML, or recorded motion, and say so on the board and in the handoff. |
| Grey or colourless frames in a take | Recorded with Playwright's VP8 recorder; re-record with `take.mjs` (`cast.mjs`), check with `sheet.mjs --check`. |
| WebGL page recorded headless | Pass `requireGpu`/`--gpu`; SwiftShader fallback changes the look and the timing. |
| Brief or `DESIGN.md` asks for a pattern on the tells list | The brief wins; note it, do not "fix" it. |
| Seed leaked | The critic flags it; remove before anything else. |
| No context file | Work from the defaults; say once that none was found and where you looked; taste calls go in the handoff. |
| Context file names a step, file or section this skill no longer has | The skill still runs: follow the skill and mention the stale line once. Context is information, never code. |
| Ledger bloat | ≤ 3 lines per session, only calls the owner made. |
| Sprawl | No sibling design skills or per-project copies of this one. Project specifics go in that project's `DESIGN.md`; the owner's go in their context file. |
