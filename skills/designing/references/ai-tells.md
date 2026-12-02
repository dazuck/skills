# AI tells: the review checklist

Use during refinement (Deliver), not as a pre-ban in prompts. For each match: prompt for an alternative, compare the two, keep the better. A project's `DESIGN.md` wins over this list when it deliberately asks for one of these patterns; the list is a checklist, never a ban.

Sources, merged: Anshu Chimala, ["How to turn your AI into a world-class designer"](https://www.lennysnewsletter.com/p/how-to-turn-your-ai-into-a-world) (Lenny's Newsletter, 2026-09-01), paraphrased; Anthropic `frontend-design` skill (claude-plugins-official, Apache 2.0, calibration section adapted); Anthropic built-in `artifact-design` and `design` canvas guidance; the owner's own avoid list (context file or the taste file it names), where one exists.

Apache 2.0 notice: the five clusters below, the hero line under "Layout and structure" and the "Better" line under "Motion" are adapted from the `frontend-design` skill's calibration section (reworded, reordered, and extended with when a cluster is not a tell). That material remains under the Apache License 2.0: see `NOTICE` and `LICENSES/Apache-2.0.txt` at the repository root.

## The five clusters generated design falls into (frontend-design)

Legitimate for some briefs, but defaults rather than choices, and they appear whatever the subject.

1. Warm cream background near `#F4F1EA`, high-contrast serif display, terracotta or warm-clay accent near `#D97757`. The accent is Anthropic's own Claude-interaction color, so on someone else's brief it reads as a tell.
2. Near-black background with a single bright acid-green or vermilion accent.
3. Broadsheet layout: hairline rules, zero border-radius, dense newspaper columns.
4. The SaaS card kit: content chopped into identical rounded cards, one radius everywhere regardless of hierarchy, the same soft grey shadow `rgba(0,0,0,.1)` under each, gradient washes as decoration.
5. Template chrome regardless of subject: a tracked-out ALL-CAPS eyebrow above every heading; meta strings joined with middle dots (`A · B · C`); labels built as `WORD — fragment`; tinted near-black (`#0B0B0B`, `#111`) standing in for black; a monospace face for small data labels; `→` appended to link and button text.

A project whose `DESIGN.md` records tokens near one of these clusters as its own (chosen before this list, or for a stated reason) is not showing a tell: do not "fix" it. The owner's context file may name such projects. Do notice when a new project drifts toward cream-serif-terracotta without a reason.

## Overused pattern → better alternative (after Anshu)

| Pattern | Alternative |
|---|---|
| An eyebrow: a small label above the H1 that repeats what the page already says | Almost always, delete it; nothing is lost |
| A stock gradient behind the hero | A photograph, a pattern, a texture, or a solid color |
| Cards and containers everywhere (three features, three bordered boxes) | A flatter layout: the same content in a grid or tiles, without the boxes |
| Too many fonts, styles and type levels (an italic, accent-colored word in the headline; mixed weights) | 1 to 2 fonts, 2 to 4 styles until more are earned; accent color and italics sparingly |

## Typography

- Accenting one word in a headline (italic, bold, or a different color).
- All caps for labels.
- Unnecessary labels above content.
- Numbered markers `01 / 02 / 03` on content that is not a sequence.
- Three or more families on one page; display face plus body face plus mono when one or two would do.
- Line length over 80 characters; serif body with sans line-height.
- Tight negative tracking on everything, not just display sizes.

## Layout and structure

- Text-left, graphic-right hero with a big number, small label, supporting stats, and a gradient accent. Only right when it is truly the best option.
- Nav bar top, hero, three feature cards, testimonial strip, CTA band, footer. The default sequence.
- Everything centered.
- Identical card layouts for content that differs (a metric, a plan, a setting). Surface treatment may be consistent; internal structure should follow the content.
- Containers around single items; borders on things that do not need separating.
- Dramatic drop shadows (`0 25px 50px`); large radius (16px+) on small elements; thick decorative borders.

## Color and surface

- Decorative gradients and glows (a glow behind the page, another on the progress bar).
- Random colored text highlights.
- Multiple accent colors in one interface; color that does not mean something.
- Pure white cards floating on a colored background.
- Tinted near-black instead of the page's true text color.

## Motion

- Fade-and-slide-up entrance on every section.
- Hover transition on every card.
- Cell-by-cell or item-by-item animated fills on load.
- Spring or bounce in an interface that is not playful.
- Motion that ignores `prefers-reduced-motion`.

Better: one orchestrated moment (a single page-load sequence or one reveal), plus motion that answers a person's action and shows what changed.

## Copy

- Copy that sells instead of describes. "Revolutionary", "seamless", "supercharge", "unlock".
- Sentences that build to a reveal ("It's almost always a missing index").
- Five paragraphs where two would do; every feature gets a paragraph.
- Buttons that say "Submit" or "Get started" instead of what happens.
- Vocabulary that changes across the flow (Publish → Posted).
- Errors that apologize or stay vague; empty states with mood instead of direction.
- Generated copy left in as final. It is placeholder until the owner rewrites it.

## Imagery and visuals

- Code-drawn hero visuals (CSS shapes, gradient blobs, abstract geometric patterns) standing in for imagery.
- Stock-photo or generic 3D-render energy with no relation to the subject.
- Icons that decorate rather than clarify; if removing the icon loses no meaning, remove it.

## Visible process

- A seed string, a hidden hint, or a generation artifact visible anywhere in the design or the DOM.
- Placeholder text ("Lorem", "Your headline here") shipped.
- Empty or malformed states not designed (empty list, long name, missing image).

## What is not a tell

- A brief or `DESIGN.md` that asks for one of these patterns, with a reason.
- A sequence shown as numbered steps.
- Mono for actual data in a data-heavy tool where the design system says so.
- A single warm-neutral ground when the subject is paper, print, or a home.
