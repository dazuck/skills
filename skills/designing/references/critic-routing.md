# Critic routing: what a score sends you to do next

The critic judges; this file decides. None of it goes in the critic's prompt: the critic stays objective, and the rules for stopping and routing live with the implementer (Anshu Chimala's technique 3, `process.md`: the stop rule never goes in the critic's prompt).

The old loop treated every score as a polish request and stopped at round 3. A plateau is usually polish applied to a concept nobody has agreed, scored 5 to 6 round after round. A low score is a diagnosis. Read which axis is low and go where it points.

## Inputs to a round

- Screenshots at both viewports (`scripts/shoot.mjs`).
- For anything that moves: the take's contact sheet (`scripts/sheet.mjs`, written by `take.mjs` automatically) plus 1 to 3 key stills. Never judge motion from a single still.
- The aesthetic **at its most ambitious**, in one line, written from the brief, not from the build. "A record shop you walk into from an album sleeve", not "a clean album page". Name the state that carries the big moment ("on click", "while held"): without it, the critic can accept a big moment that fires on hover when the brief wanted it on the click.
- The stage: `concept` or `build`.
- `DESIGN.md` path if one exists.
- 2 to 4 reference images where they exist, with the instruction to rank. Pull them from the owner's reference library (named in the context file) by tag first, then `references/inspiration.md`.

Never: code, the seed, earlier critiques, the owner's context file, how long it took.

## Routing table

Read the per-axis scores, lowest first.

| Lowest axis (score ≤ 7) | Means | Go to |
|---|---|---|
| **idea** | No legible idea, or one any site could wear | The creative pass (`references/creative-pass.md`) for this surface: new seeded directions, or the critic's "9 version" as one of them. Do not polish. |
| **wow** | The idea is there but nobody would send it to a friend | The creative pass, aimed at the moment: where is the "oh, that's clever"? Keep the idea, invent the moment (usually the click or journey, not the rest state). |
| **fit** | Distinctive but serves the wrong job, audience or system | Back to the three lines and `DESIGN.md`. If the brief is what is wrong, ask the owner one question. |
| **motion** | Meaning, timing or landing is off | Refine: storyboard the beat that fails, fix it, record a new take. |
| **craft** | Idea and moment land; execution has gaps | Refine: fix the top gaps, keep everything on the protect list, re-shoot. |
| none (every axis ≥ 8, overall < 9) | Authored and distinctive; one moment or detail short | Refine toward the critic's 9 version on its weakest axis, then rerun with references. If it does not move, put it in front of the owner: it may be done. |

Ties go to the higher row. Idea and wow outrank craft: polishing a weak idea is the plateau this table exists to prevent.

Always, whatever the axis: fix blocking defects (visible seed, placeholder, broken frame) before anything else; carry the **protect** list into the next brief verbatim, so refinement does not sand off what works.

## When to stop, and when to change course

- **Stop** when the owner gives a verdict, or when the critic gives overall ≥ 9 **with references supplied** and a ranking that puts the design at or above them. A 9 without references is provisional: rerun once with references before trusting it.
- **Overall ≤ 6, or flat** (no axis up by 1 or more since the last round), **with idea or wow ≤ 7**: do not run another refine round. Either take the structural alternative (the critic's 9 version when it says "a different idea", or a new direction from the creative pass), or ask the owner one scope question: is the brief too big for this pass, or is the ambition line wrong? When idea and wow are both ≥ 8, a low overall is execution: refine by the table, and the next bullet still applies if it stays flat.
- **Two rounds on the same surface without movement** on idea or wow: stop building at full fidelity. Drop down the ladder to concepts or storyboard (`references/process.md`, the fidelity ladder) and put something cheap in front of the owner.
- There is no round limit. There is a movement requirement: every round must move an axis or change course.

## Reporting a round to the owner

One line per round, so the loop teaches:

```
Round 2: idea 6, fit 8, craft 7, motion 6, wow 5 → creative pass (wow). Protect: the sleeve-to-crate travel. 9 version: the crate is real, records the shop actually stocks, found by catalogue number.
```

Name the principle behind the top gap in plain words. Do not paste the critic's whole report unless they ask.

## Calibration log

The calibration log pairs critic scores with the owner's verdicts. It lives where the context file says; with none named, keep it at `~/.local/share/designing/calibration.md` (`mkdir -p` the folder first), beside the live round log. After any round the owner reacts to, add one row:

| date | surface | critic (idea/fit/craft/motion/wow, overall) | the owner's verdict, their words | diagnosed axis |

The diagnosed axis is one of idea, register, intensity, craft, motion. If their verdict does not name one ("feels off"), ask which, once, before logging; a bare verdict carries their ambiguity forward into the calibration.

Read the log before a critic round on a project that has rows. Drift to act on:
- The critic scores an axis ≥ 7 that the owner then diagnoses as the miss: say so in the round report and weight their diagnosis.
- Two or more rows where critic and owner diverge on the same axis: the critic prompt needs retuning (anchors or persona in `agents/design-critic.md` in the skill's folder). Propose the change; do not quietly discount the critic.
