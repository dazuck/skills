# Review artifacts: show it moving

The fastest honest reaction loop the skill has. The owner watches a 30-to-60-second reel, opens the live prototype, and answers a few cards; they do not read a report or clone a branch. Two habits weaken these pages: a long list of "small calls" under the asks, and "my read" recommendations on taste questions. This file keeps the reel, the prototype and the cards, and drops both habits.

## When to make one

| Situation | Review artifact? |
|---|---|
| The value is in motion, a transition, or a journey | Yes. A still cannot show it. |
| Two or more concepts or options to choose between | Yes. Side by side, each with its take or board. |
| A new direction at the concept rung | Yes, as boards (concept art, storyboard frames, the clever sentence); takes once rough motion exists. |
| A one-option build with motion | Usually one take linked in the handoff is enough; a page only if there are asks. |
| A static fix (spacing, a token, a component) | No. Screenshots in the handoff. |

It is a nudge, not a gate. If you skip it where the table says yes, say why in one line.

## The page

One HTML page published with the Artifact tool (load `artifact-design` first, as the tool requires). Top to bottom:

1. **Title and one paragraph.** What this round is, in plain words: what changed and what to look for. Link the previous round's artifact.
2. **The reel.** One video, 30 to 60 seconds, every option or surface in order, each held at rest, then interacted with. `controls muted playsinline preload="metadata"`, a poster frame, and a one-line caption saying what plays in what order.
3. **Try it.** Links to the built prototype, published alongside the page (`site/...`), with one line per surface on how to drive it (hold to peek, click to travel, Esc to go back) and what is not real (links that go to the live site, a debug panel).
4. **Per option or surface: the take.** A short take per option or surface with two or three lines: the clever sentence, what the critic said in one line (scores → route), what is not done.
5. **The asks** (below), restated on the page so the cards and the page agree.
6. **Details, collapsed.** `<details>` for everything else: critic reports, weights, data checks, known gaps. Never above the asks.

Keep the page itself in a neutral register (system type, the page's own tokens), so the work under review is the only designed thing on it.

## Takes

Record against a production build or a preview server, never the dev server: the Astro dev toolbar (and its equivalents) shows up in takes, and dev builds time differently.

- **Choreographed take** (`scripts/take.mjs`): write a short take script per surface. Arrive and rest 1 to 1.5 seconds so the rest state is seen, move the pointer with easing, hold on the hover long enough to read it, click, let the journey finish and hold on the landing for at least a second. Log every beat (`t.rest(ms, 'label')`, `t.click(sel, 'label')`); the json is how you check the timing afterwards.
- **Zero-choreography take** (`scripts/walk.mjs`): for "show me the page" when nothing needs a pointer.
- **Viewports**: desktop (1280×800@2) for the reel; phone (390×844@3, touch) as its own take when touch behaves differently. Phone takes draw a ring where each tap lands; the caption says it is the harness, not the site.
- **WebGL or canvas**: `requireGpu: true` (`--gpu`). Every take asks for the GPU, but headless can still fall back to SwiftShader silently, which makes both the look and the timing wrong; `requireGpu` turns that fallback into an error.
- **Links that leave**: `stub: /…/` so a click never reaches the network.
- **Check every take** before it goes on the page: open its contact sheet, run `sheet.mjs --check` for dropped-colour frames, and confirm the first frame is the loaded page (not a blank or half-painted one) and the last is a designed state, not a leftover.
- **Reel**: `scripts/reel.mjs out.mp4 1280x800 home.mp4=Home archive.mp4=/archive ...` letterboxes, labels and crossfades the takes and writes a poster.

The same take feeds the critic: its contact sheet (4 fps) and one to three stills go to `design-critic`; the video goes to the owner.

## Publishing

- Build the page in a scratch directory with the prototype under `site/` and the videos under `v/`. Publish with `file_path` for the page plus `root` and `files` for everything else (the built site, `v/*.mp4`, posters). Check the Artifact tool's per-file and per-publish size limits; a large prototype goes up over several publishes to the same URL.
- **Republish to the same URL** for fixes within a round (same file path, or `url`). A new round is a new artifact that links the last one.
- The built site inside the artifact cannot reach the network: say which images or links will not load there.
- Test the "try it" links in the published artifact before sending it.

## The asks

- **At most four**, sent as AskUserQuestion cards at the same time the link goes out, and restated on the page. If there are more than four open questions, ask the four that block the next step; the rest wait for the next gate. Do not list them on the page as small calls with defaults: that is the long list this file drops.
- **Each ask has a default**: what happens if they say nothing.
- **No recommendation on a pure taste call.** Say what each option is and what it costs. Recommend only where a fact stands behind it (a constraint, a measured cost, a past verdict of theirs), and name the fact.
- **Cautions from a required reviewer and from the critic** go beside the option they concern, not as a cut.
- **The first ask after a new round is diagnostic**: which axis is off, if any (idea, register, intensity, craft, motion). Their answer goes in the calibration log (`references/critic-routing.md`).

## Afterwards

Feed their answers back verbatim into the next creative pass or refine step, reflect each in one line before acting, and log the taste calls (the taste ledger, SKILL.md Step 1; ≤ 3 lines) and the critic-vs-verdict row (calibration log).
