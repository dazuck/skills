# Process: the ladder, and Discover → Define → Deliver

The spine of `designing`. Read the whole file once per session.

**Credit.** The method is adapted from Anshu Chimala, ["How to turn your AI into a world-class designer"](https://www.lennysnewsletter.com/p/how-to-turn-your-ai-into-a-world) (Lenny's Newsletter, 2026-09-01): seed strings, ambitious prompts from your own taste, a separate image-only critic, image and video generation, subtraction, AI tells, and copy as placeholder. What follows is this skill's own paraphrase of the article's techniques, with two short quotes where the exact words are the tool; read the article for its examples and full reasoning. The two-pass token plan in Define is adapted from Anthropic's `frontend-design` skill (Apache 2.0; see `NOTICE` at the repository root), and lessons from real design rounds are folded into the ladder.

The thesis: a model predicts the likeliest next token, so left alone it settles every design decision on whatever would offend the fewest people. Good design goes the other way: it begins from a feeling it means to provoke, and it breaks convention on purpose to surprise and delight. So the process pushes the model off its default distribution (Discover), gives the result an individual identity (Define), then subtracts and polishes (Deliver). Variety and taste come from outside the model: from a seed, from references outside software, from the owner's reactions, from the critic.

v1 of this skill carried the article's critic at full strength and its generative half diluted. The generative half is where outstanding comes from. When in doubt, generate more, cheaper, earlier.

---

## The fidelity ladder

Every non-trivial design climbs the same rungs. Each rung is cheaper than the next and ends with something the owner can react to in under five minutes. Do not build a rung's worth of fidelity before the rung below has their reaction.

| Rung | What exists | What the owner reacts to | Cost |
|---|---|---|---|
| 1. Words | Three lines + ambition line; 12–20 one-line ideas | A list; they mark favourites in their own words | minutes |
| 2. References | Outside-software and library references, each with its named lift | A board | minutes |
| 3. Concepts | Three seeded directions, each with concept art and the clever sentence (`references/creative-pass.md`) | Boards side by side | ~30 min, parallel |
| 4. Storyboard / rough motion | Rest → hover → click → landing as frames, then a cheap prototype recorded as a take | A short video and a live link | ~1 hour |
| 5. Build | The real thing in the codebase | Takes + live link | hours |
| 6. Refine | Critic rounds, subtraction, AI-tells walk, their copy | The final takes | as needed |

**Size check** (SKILL.md router): a new page, world, identity or major surface climbs from rung 1. A scoped fix starts at rung 5 and says so in one line. A design the owner has already agreed starts at the rung after the one they agreed.

**Gates.** Concepts (rung 3) are a mandatory gate for a new direction: no build until the owner has reacted to a concept. Rough motion (rung 4) is a mandatory gate for anything whose value is in its motion or journey. Other gates are skippable when the stakes are small; say which you skipped.

**Climbing down.** If two critic rounds on the same surface do not move idea or wow, or the owner's verdict is about the idea, go back down to rung 3. Polishing a concept nobody agreed is the most expensive way to fail: round after round ends at the same 6/10.

### Working with the owner's reactions

The owner is building their eye as much as the design; the loop should teach.

- **Diagnose by axis.** A verdict ("feels off", "too much") is not yet a direction. Ask which axis is off: **idea** (the concept), **register** (the kind of thing it is), **intensity** (how loud), **craft** (execution), or **motion** (timing, meaning, placement). One question, with the five as options.
- **Contrast sets.** When the axis is unclear, show two or three variants that differ on exactly one axis. Their pick is the diagnosis.
- **Reflect, then act.** Restate their note in one line before acting on it. "You want the delight in the idea, not in the volume" is checkable; acting on a misread costs a round.
- **Teach the term.** When a precise word would have sharpened their note (register, measure, easing, landing frame), use it and gloss it in a clause.
- **No recommendation on pure taste calls.** Present the options plainly. Recommend only where a fact stands behind it: a constraint, a cost, a past verdict of theirs.
- **Wow is clever, not loud.** Rest quiet, hover subtle, the big motion on the click or the journey, and one sentence a viewer would retell ("oh, the spine colour is the year it was pressed"). Intensity and invention are separate dials; turning up intensity does not buy invention.
- **Reviews advise.** A brand review and similar reviews (a project's required reviewer agent) are listed as cautions next to the options. They do not cut an option before the owner sees it.
- **Rank seeds.** When they add an idea mid-flight, ask whether it is the core or a garnish before it competes with the core.

---

## 0. Before Discover: decide what the thing is for

Write these at the top of the working notes before any layout:

- **Subject and audience.** What is this, who looks at it, in what state of mind.
- **Primary job.** The one thing the page or screen must accomplish. One sentence.
- **Feeling.** One phrase for what the viewer should feel. Not an adjective list.
- **Ambition line.** The aesthetic at its most ambitious, as a sentence a viewer would retell. This is what the critic judges against.

If the brief does not answer these, propose answers and confirm with the owner. Then read the taste sources (SKILL.md, Step 1).

---

## 1. DISCOVER: get off the default distribution

A blank screen with unlimited options is the hardest moment in design, and the way through it is breadth first, depth second. The procedure for this phase is `references/creative-pass.md`; the techniques it runs on are below.

### Technique 1: seed strings

Asking for variety does not produce it. In Anshu's test, four runs of one landing-page prompt came back as one design: the same purple gradient, copy left and graphic right, identical structure. Adding an instruction to be unique and to decide everything at random changed the surface but not the variety: the palette, the structure and even the odd metaphor repeated, because the model was predicting tokens that look random without being random. Variety has to come from outside the model (String Seed of Thought, Sakana AI).

The seed procedure, in this skill's words (paste it as written when delegating a direction):

> Follow these steps:
> 1. Run `scripts/seed.sh` to make a long string of random letters and digits.
> 2. Let the string decide the creative direction: palette, layout, type, motion, materials. Read past its surface for patterns inside it, telling numbers, anything that sparks an idea.
> 3. Then use your own judgement to realise that direction and make it look excellent.
> 4. Keep the string out of the design. It is for inspiration only.

Rules: one seed per direction; never print the seed in the design, copy, class names, or handoff; redirect it straight to a file in the session scratchpad (`scripts/seed.sh > <scratchpad>/seed-<direction>.txt`), never the repo; a direction subagent writes its own, so the orchestrator does not read it. Inside a project's `DESIGN.md`, the seed varies what the tokens leave free (composition, motion, imagery, the bold element), never the tokens.

### Technique 2: ambitious prompts, from your own taste

A distinctive idea comes from bringing your own taste in. Picture the source of inspiration first (a game, an interior, an installation, a printed object), then describe how it should shape the output. The register to aim for:

- "...as a field guide: every section an illustrated plate with its specimen label, and the whole thing still works as a landing page."
- "...drawn as a transit map, where each feature is a station and signing up is the end of the line."
- "...on a lopsided grid with clashing type and colour and more empty space than is comfortable: every rule broken on purpose, and it still has to look good."

Ask the model for ideas outright and you get the average ones anyone would get. The loop that works:

1. **Go broad, deliberately thin on detail.** The list only has to spark reactions:
   > List as many directions for a bold, distinctive design language for this as you can, one short high-level line each. Breadth, not depth.
2. **Picture the favourites, notice how you react, and ask for a sharper version.** A reaction worth feeding back reads like a designer's note, not a score: the feeling they imagine, what they pictured first and why they rejected it, what they want instead, what would bore them, and an open question. For example, on a "record crate" direction:
   > I want it to feel handled: worn card, the flick of sleeves, a needle-drop sound. My first picture was a cartoon record shop, which feels cheap; skip that. Keep the components consistent and let a few small touches carry the look. Flat brown would be dull; it needs grain. Could one colour come in without losing the shop?

   Then the ask, in Anshu's words: "Can you sharpen this one based on my tastes?"
3. **Iterate until it is right, then ask for the build prompt.**
   > Write a short prompt an agent could follow to build a first proof-of-concept page of this.

Generated ideas fed straight back to the model give what anyone could have got; steering the direction yourself gives something only you would have made.

**Try ideas that sound terrible.** Anshu's test: "If you find yourself thinking, 'There's no way this will work,' you're on the right track." The agent often does better than expected. Every concept round has one. **Keep the prompts that fail** (`DESIGN.md` "Rejected", or the owner's taste ledger) and rerun them when a newer model ships.

### Optional: four-perspective stress test (interaction models, not visual polish)

For a new feature or mode where humans and AI collaborate, run the concept past four lenses before building:

- **Spatial architect.** Does position or proximity carry meaning? What is the zoom level, what is the gesture?
- **Systems ecologist.** What does this connect to? What health does it reveal?
- **Calm humanist.** Ambient or interruptive? Strategic friction or workflow friction?
- **AI synthesizer.** What is stable vs generative? Is the AI's contribution visually subordinate to the human's?

Where the lenses agree, strong signal. Where they pull apart, a decision to raise with the owner.

---

## 2. DEFINE: give it an identity

However the prompting goes, first designs still read as generic. Even seeded ones lean on stale patterns: copy on the left with a call-to-action under it, navigation across the top, a graphic on the right. Define gives each one a personality of its own through deliberate choices.

### Personality first (one line, before the token plan)

Name the register before choosing any value. A piece may sit between two:

- **Precision and density**: tight spacing, near-monochrome, information first. Linear, Raycast, terminals.
- **Warmth and approachability**: generous spacing, soft depth, human colour. Notion, Coda.
- **Sophistication and trust**: cool tones, layered depth, gravitas. Stripe, Mercury.
- **Boldness and clarity**: high contrast, dramatic negative space, confident type. Vercel.
- **Utility and function**: muted palette, functional density, clear hierarchy. GitHub.
- **Quiet editorial**: paper, serif content, mono apparatus, one accent.

The owner's context file may say which register their own surfaces use. Charts and data-first pages belong to the `dataviz` skill. The register is a vocabulary, not a ceiling: the ambition line can pull a quiet register somewhere unexpected in its one bold moment.

### Spacing floor (applies to every register)

- Every spacing value on a 4px grid: 4, 8, 12, 16, 24, 32. Fluid `clamp()` tokens are fine if their endpoints sit on the grid.
- Padding symmetrical unless the content creates the balance; asymmetry is a decision, stated in the plan.
- One radius system per piece: sharp (2/4/6), standard (4/6/8), or soft (8/12). Never mixed.
- Borders before shadows in editorial and utility work; never both on one element.
- A `DESIGN.md` scale wins over this floor.

### Two-pass token plan (before any code)

Pass one, a compact plan:

- **Color.** 4 to 6 named hex values; a `DESIGN.md`'s verbatim, naming which this piece uses.
- **Type.** Typefaces and roles. One family, or two clearly distinct. 2 to 4 styles until more are earned.
- **Layout.** One-sentence concept plus an ASCII wireframe. State alignment.
- **Principles.** Three lines on what makes this piece not interchangeable with any other.
- **The one bold element.** Spend boldness once, and spend it fully.
- **Motion.** One orchestrated moment, where the viewer asked for it (the click, the journey), plus motion that answers user actions.

Pass two: write down what a generic prompt with no brief would produce. Any part of the plan that matches it is a default, not a choice. Revise and say what changed. Only then code.

### Technique 3: the critic loop

Asking the building agent to review and improve its own design does not work: it is not objective, because it is reading its own code, its own earlier decisions and its own reasons for them. So a second agent, the `design-critic`, judges images only, in a fresh context, with the same prompt every round. Its persona is the studio best known for this brief's aesthetic **at its most ambitious**, bold and opinionated rather than safe (v1 gave it a restraint persona, which is the opposite of Anshu's guidance and scored every bold round down).

Per round:

1. Capture: `scripts/shoot.mjs` at both viewports; for anything that moves, a take (`scripts/take.mjs` or `walk.mjs`) and its contact sheet. Never judge motion from a still.
2. Invoke `design-critic` with the images, the ambition line, the stage, the `DESIGN.md` path, and 2 to 4 references with an instruction to rank. Never the code, the seed, earlier critiques, or the owner's context file.
3. It returns per-axis scores (idea, fit, craft, motion, wow), a protect list, the 9 version, ranked gaps.
4. **Route** by the lowest axis (`references/critic-routing.md`): idea or wow back to the creative pass; craft or motion to refine; ≤ 6 or flat with idea or wow ≤ 7 means a structural alternative or a scope question to the owner, never another polish round (idea and wow both ≥ 8: refine).

Anshu's setup notes, which v1 under-weighted:

- Give the critic criteria that are concrete and checkable. Weak: ask whether the design looks beautiful and not machine-made; a judgement that loose scores differently every run. Better: have it describe the aesthetic, picture how a leading studio would carry it out, and judge against that; a consistent frame, though still soft. Best: give it a handful of professional examples plus ours and ask for a ranking on polish and taste; concrete, with a visual baseline.
- Show the quality you are aiming for with example images: screenshots you admire or generated concept art, framed as a reference point or a mood, never something to copy.
- Choose the stop rule with care, or the critic never calls the design finished and the agent burns tokens trying to satisfy it. Do one or two rounds and check it is converging before adding more. Never put the stop rule in the critic's prompt.
- Big model for the critic, a capable one for implementation; in the article's runs the critic used under a tenth of the output tokens.

### Technique 4: image generation

Coding agents reach for code rather than images: gradients, shapes and simple patterns, the easy substitutes and some of the clearest signs of a generated design. Agents that have image tools rarely use them until told to.

Two uses here: **concept art** at rung 3 (the cheapest way to make a direction reactable) and **assets** in the build. A build prompt for the second, in this skill's words:

> This design is too plain. Give it character with generated images, combined with shaders or 3D effects where they help. Then check the result frame by frame in the browser.

Use `scripts/gen-image.mjs`. Prompt for subject, material, light and lens, never "a website graphic". Place it, shoot it, judge it in context. Keys come from the environment only (`references/tooling.md`).

### Technique 5: video generation

Video models are now strong enough for everyday design work, not only ads and novelty clips. Via `scripts/gen-video.mjs` (fal.ai queue API, one key, many models):

- **Animated graphics.** Generate a looping clip on a solid background, then key the background out (chroma key) or strip it with a video-matting model. The result is an animation that sits anywhere in the UI without reading as a video. For glass, render it over the page's own background colours first so the refraction is baked in, then matte the background out.
- **Fluid transitions between states.** Make the first frame with image generation, generate a clip from it to the next state, and start each following transition from the last frame of the clip before, so the sequence runs on without a seam; then play it on navigation or scrub it on scroll. Use a model known for consistent, physically plausible motion (Seedance 2.5 at time of writing).

Without `FAL_KEY` the script exits 2 with setup steps; carry on with image generation plus recorded motion and say so in the handoff.

### Show motion as motion

Any claim about motion is shown as a take, not described and not shown as a still (`references/review-artifact.md`). The same take feeds the owner (the video) and the critic (its contact sheet).

---

## 3. DELIVER: subtract and polish

Here judgement decides whether the design is coherent, reads in a sensible order, and does its practical job. Run Deliver only on a concept the owner has agreed; subtraction on an unagreed concept just makes a quieter wrong thing. Keep the critic's **protect** list in front of you through all of it.

### Technique 6: cut what does not add value

Models add and almost never remove, and restraint is what makes a design look premium. In Anshu's calorie tracker, a request for a clean, minimal design still came back with glows on the background and the progress bar, stray coloured highlights in the text, redundant labels and padding where the food photos already said enough, and custom controls that were worse than the native iOS ones. The fix was a short brief: an image-led grid; no gradients, glows or extra containers; a properly minimal, native feel. Models do not make these cuts on their own, because deleting code feels risky to them; they need the push from you.

Subtraction applies to chrome, not to the idea. Removing the bold element is not restraint; it is the plateau.

### Technique 7: AI tells

Walk `references/ai-tells.md` during refinement; never pre-ban the list in a prompt, because a model told to avoid them overthinks and reaches for stranger patterns instead. For each match, prompt for an alternative, compare, keep the better. A `DESIGN.md` that asks for a pattern wins.

### Technique 8: copy is placeholder

Treat generated copy the way designers treat lorem ipsum: it shows the structure, and it is a placeholder. The owner rewrites it; their version is nearly always shorter, plainer and less cringe-making. Mark every generated string in the handoff. Never certify copy as final.

### Close the session

- Shoot the final state and look at it; for motion, record the final takes. No visual claim without one you have opened.
- Handoff (SKILL.md).
- Log any taste call the owner made (the taste ledger, SKILL.md Step 1; ≤ 3 lines, their words) and any critic-vs-verdict pair (calibration log, `references/critic-routing.md`).

Fonts, colours and layout are there to make someone feel something, not to make a composition. Aim at the feeling and the design stands out.
