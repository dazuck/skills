# The creative pass

The generative half of the skill, and the part that decides whether the work is outstanding. The critic can tell you a page is a 6; only this pass gets it to a different idea. Everything here exists because a model, left alone, takes the likeliest option at every step and ends up designing by committee (Anshu Chimala's point; credit and link in `process.md`), and because restraint-scored polish loops sand off the one bold thing before anyone sees it.

## When you are here

You enter the creative pass from three doors. It is the same procedure from each.

1. **A new direction**: a new page, world, identity or surface with no agreed concept (SKILL.md router, the size check).
2. **The owner's reaction** points at the idea or the wow ("feels flat", "where's the wow", "loud but not clever"), once you have asked which axis is off (`process.md`, axis diagnosis).
3. **The critic routes you here**: idea or wow is the lowest axis, or the overall is ≤ 6 or flat with idea or wow ≤ 7 (`references/critic-routing.md`).

Do not enter it for a scoped fix (a spacing bug, a component tweak, a copy change). Say in one line that you are skipping it and why.

## One surface at a time

Run the pass for one surface (one page, one world, one moment), not the whole site at once. Generate several surfaces in one batch and one template gets stamped on every page. A second surface starts its own pass after the first has a concept the owner reacted to; it may share the system rule (one interaction grammar across every surface) but not the idea.

## The procedure

### 1. The brief at its most ambitious

Above the three lines from `process.md` step 0 (subject and audience, primary job, feeling), write one more:

- **Ambition line.** The aesthetic at its most ambitious, as a sentence a viewer would retell: "the sleeve slides out and you walk into the record shop to find the album in its crate", not "a clean album page". This line goes to the critic.

Two questions to answer in the working notes before any direction (from the design canvas guidance, kept here because they never made it into v1):

- **What makes this unforgettable?** The one thing someone remembers and tells a friend about.
- **Which extreme?** Name the end of the range this piece commits to. The middle of every range is the default.

### 2. Inspiration from outside software

Collect at least three references from outside software: a game, a building or interior, an installation, a film title sequence, a printed object, a material process, a tool. For each, one line on what to lift (a mechanic, a material, a physics, a pacing), never the surface. Then add 2 to 4 software references from the owner's reference library (named in the context file, by tag) and `references/inspiration.md`.

"Lift, don't copy" only works when the lift is named. A library handed over with "lift, don't copy" and no named lift produces work lifted straight from it.

### 3. Go broad

List 12 to 20 one-line ideas, short and high-level, deliberately lacking detail. Their job is to provoke a reaction, not to be built. At least three must sound terrible: an idea you doubt could ever work belongs on the list (`process.md`, T2). Pull from the outside-software references, not from what web pages usually do.

When the owner is in the loop (a new direction always has them), present the list and stop. They react in their own words. Do not pre-narrow to the safe ones.

### 4. Three directions, seeded, on named axes

Turn their picks and the strongest of the rest into **three** directions: one pick plus the two strongest others; two picks plus the strongest other; three or more, ask which three. Each direction states its value on these axes:

| Axis | Examples of values |
|---|---|
| **idea / metaphor** | the shop you walk into; the tide chart that fills; the workbench where it was made |
| **mechanic** | what the click does and where the journey ends: open in place, travel to a place, grow, zoom, sort, take apart; lands on the next item, on a place, back at rest |
| **material** | paper and ink; light and glass; cloth; blueprint; photograph |
| **register** | quiet editorial, playful, technical, theatrical |
| **intensity** | whisper at rest, a shout on click; loud throughout |
| **motion physics** | paper weight; liquid; camera move; instant cut |
| **composition** | single column; spread; full-bleed; spatial / 3D |

Rules:
- Any two directions differ on at least two named axes, one of them idea or material, and **at least one pair differs on mechanic**. If two share every axis but one, they are one direction in two colours: regenerate the weaker one. Check the substance, not the table: three directions can differ on five axes each on paper and still share one journey (the same thing opens, the same apparatus, the same fold to the next item, in the same order), because a shared ambition line fixed it.
- **One direction is the wild one**: the "sounds terrible" option, built in earnest. It is not a straw man for the other two.
- **Seeds.** Each direction gets its own `scripts/seed.sh` string and derives what its axes leave free (palette within the tokens, the bold element, the motion moment, imagery) from the string (`process.md`, T1). The seed is never printed, named in class names, or shown; the direction's subagent redirects it to `<dir>/seed-<direction>.txt` (the session scratchpad, never the repo) and returns nothing about it.
- **The ambition line is not shared verbatim.** Each direction gets the three lines and the binding constraints, plus the session's ambition line marked as one possible answer; it writes its own ambition line and its own "unforgettable" answer from its axes. Sent verbatim, the shared line fixes the journey and the axes only change the look.
- **Never converge across directions or across rounds.** Before writing the directions, list the earlier rounds' directions for this project: its direction log if it has one (the context file or the project's instruction files name it), the taste ledger rows for the project, and the calibration log rows. If a new direction resembles one of them, that is a finding; change an axis on purpose.

Run the directions in parallel, one subagent each, so no direction sees another's reasoning. The dispatch prompt is below.

### 5. Visualize each direction

Words do not get honest reactions; pictures do. For each direction:

- **The clever sentence.** One sentence a viewer would say when they get it: "oh, the spine colour is the year it was pressed".
- **Concept art.** 1 to 3 frames from `scripts/gen-image.mjs`, prompted for subject, material, light and lens, never "a website". The first frame is the big moment (the click or the journey), not the rest state. If no generated image is needed because a real reference exists, use the reference.
- **Check every frame against the direction's own rules** and the project's (data is real or absent, the owner's words are theirs). Image models invent text, numbers and names: prompt for no legible text, and if a frame still shows invented copy or figures, regenerate it or label it on the board as a material reference only.
- **Storyboard.** Rest → hover → click/journey → landing, 3 to 5 frames. The concept-art frames count; the rest may be rough HTML or annotated stills, and at least the big moment is an image, not words. Rest stays quiet; hover is subtle; the big moment lives on the click or journey.
- **Token sketch.** 4 to 6 values, type roles, the one bold element, the one motion moment. Inside a project's `DESIGN.md`, name which tokens it uses and what the seed varied.
- **Build prompt.** One paragraph an implementer could run to build a proof of concept (Anshu, T2 step 3).

If gen-image fails or no key exists, use reference boards and rough HTML sketches, and say so on the board.

### 6. Put the three in front of the owner

- A concept-stage critic round on the three boards (stage `concept`, scoring idea and wow; craft is not judged yet), before the owner sees them. Its scores and 9 version go on each board beside the option; they sharpen, they do not pick.
- Where the project names a required reviewer for design changes, run it on the boards here; its cautions go beside the option they concern.
- Show the boards side by side. Two or more options means a review artifact (`references/review-artifact.md`); a storyboard that moves is a take, not a still.
- Asks go to them as AskUserQuestion cards (≤ 4), each linking to the board. **No recommendation on a pure taste call**: say what each option is, not which one you like. Recommend only where there is a fact to stand on (a constraint, a cost, a past verdict of theirs).
- Reviews (a required reviewer, the critic) are listed next to the options as cautions; they do not delete an option.

### 7. Sharpen with their words, then climb

Feed their reaction back verbatim and sharpen the chosen direction (`process.md`, T2 step 2: their note, then the sharpening ask). Reflect their note in one line before acting on it. Then climb the ladder (`process.md`): rough motion (a take of a cheap prototype) before the full build. No production build and no agent swarm before a concept has passed rough motion.

If their reaction is a bare verdict, do not guess. Ask which axis is off, or show a **contrast set**: two or three variants that differ on exactly one axis (same idea, three intensities; same intensity, three materials). One axis per set, so their pick diagnoses.

## Dispatch prompt for one direction

```
You are one of three designers working in parallel on the same brief. You will not
see the others. Your job is one direction, made vivid enough to react to.

Brief: <three lines + binding constraints>
One possible ambition line (not yours; write your own from your axes): <session ambition line>
Your axes: idea=<…> mechanic=<…> material=<…> register=<…> intensity=<…> motion=<…> composition=<…>
Outside-software references to lift from (and what to lift): <…>
Project bar: <DESIGN.md path, or "none">

Procedure:
1. Run <skill>/scripts/seed.sh > <dir>/seed-<direction>.txt, then read that file. Derive
   everything your axes leave free from it: read past its surface for patterns inside
   it, telling numbers, anything that sparks an idea. Never reveal it anywhere else.
   Then write your ambition line and what makes it unforgettable.
2. Write the clever sentence: what a viewer says when they get it.
3. Generate 1-3 concept frames with <skill>/scripts/gen-image.mjs (subject, material,
   light, lens; no legible text; never "a website"). The first is the big moment. Save
   to <dir>. Check each against your rules and the project's: invented copy, figures or
   names mean regenerate, or label it a material reference.
4. Storyboard rest -> hover -> click/journey -> landing in 3-5 frames.
5. Token sketch and a one-paragraph build prompt.
Be bold. If your axis set sounds wrong, commit to it anyway; that is why it is yours.
Return: your ambition line, the sentence, the frame paths, the storyboard, the tokens,
the build prompt.
```

## Save the misses

Prompts and directions that did not work go in the project's `DESIGN.md` under "Rejected", one line each with the reason in the owner's words. Rerun them when a newer model ships; that is how you learn what it can now do.
