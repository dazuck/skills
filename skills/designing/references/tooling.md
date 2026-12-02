# Tooling: what the scripts need, how to use them, where keys come from

Run `scripts/check-tools.sh` at the start of a session to see the live state; it prints one line per tool and exits non-zero if a required tool is missing. The owner's context file may record what is installed on their machine and which accounts the adjacent MCPs use; read it before assuming a tool is there.

## Setup

Once, in the skill's `scripts/` folder: `npm install`, then `npx playwright install chromium`. `check-tools.sh` prints the commands with the real path when either is missing (a plugin update installs into a new folder, so run it again after one). Required: Node 18 or later, Playwright's Chromium, `ffmpeg` and `ffprobe` with `libx264`. Everything else (ImageMagick included) in the check is optional.

## Verification: screenshots

Screenshots are the verification primitive. No visual claim without one you have looked at.

- `scripts/shoot.mjs <url|path> [--out DIR] [--name NAME] [--full] [--wait MS] [--scale N] [--only desktop|mobile] [--reduced-motion] [--wait-until load]` captures desktop (1440×900) and mobile (390×844) PNGs with Playwright Chromium. Playwright is installed skill-locally (`scripts/package.json`, `scripts/node_modules/`), so this works from any directory. The browser build lives in Playwright's cache (`~/Library/Caches/ms-playwright/` on macOS, `~/.cache/ms-playwright/` on Linux, or `$PLAYWRIGHT_BROWSERS_PATH`). Successful captures print their path on stdout; an HTTP error page is saved as `NAME-VIEWPORT-error.png`, reported on stderr, exit 1. `--reduced-motion` captures the `prefers-reduced-motion: reduce` state; shoot both when motion is part of the design.
- `agent-browser`, where installed (`agent-browser open <url>`, `screenshot`, `skills get core`), for interactive sessions: hover states, clicks, scroll positions.
- Chrome MCP tools (`mcp__claude-in-chrome__*`) can screenshot the owner's signed-in Chrome when a page needs auth. Call `tabs_context_mcp` first.

Local dev servers: start one yourself in the background (reuse one already running; stop yours when done) unless the project's instruction files forbid it. For takes, and where a project forbids a dev server, build and serve the static output on an ephemeral port (`python3 -m http.server 0 -d dist`), shoot it, then stop the server. If no server is possible, ask the owner for a screenshot and stop before claiming done.

## Recording: takes, contact sheets, reels

Motion is reviewed as motion: a take for the owner, its contact sheet for the critic.

- `scripts/cast.mjs` is the recorder under everything: CDP `Page.screencastFrame` (JPEG q95) → constant-rate concat → one x264 encode (CRF 18, yuv420p TV range, faststart). Not Playwright's own `recordVideo`: that encodes VP8 at 1 Mbit/s with a keyframe every 128 frames, and on pale pages those keyframes can lose their colour for 1 to 15 frames. `sheet.mjs --check` flags only the encoder signature: saturation falling in one frame while the luma stays identical. A fade to a pale page or a blank frame before load is not flagged; look at the sheet for those.
- `scripts/take.mjs` is the harness for a choreographed take (`take({url, out, viewport, requireGpu, stub, init, time, colorScheme, reducedMotion, fps})` → `rest`, `moveTo`, `click`, `tap`, `scroll`, `back`, `finish`). `finish()` writes `out.mp4`, `out.json` (beats with timestamps, console errors) and `out-sheet.jpg`. Viewports: `desktop` 1280×800@2, `phone` 390×844@3 with touch.
- `scripts/walk.mjs <url> --out /abs/stem [--viewport desktop|phone] [--step-ms N] [--gpu] [--wait-until load]` is the zero-choreography take: rest, scroll the page in viewport steps, come back up. Pages that stream video or poll never go network-idle and time out at 45 s; pass `--wait-until load` (also on `shoot.mjs`, and `waitUntil` in `take()`). It exits 1 when the page logged errors (a missing favicon counts); the take is still written and the errors are listed in `out.json`, so read them before using it.
- `scripts/sheet.mjs <take.mp4> [--fps 4] [--cols N] [--width PX] [--still SEC,...] [--check]` writes the contact sheet (≤ 48 tiles) and full-size stills; `--check` exits 1 on frames whose colour drops out.
- `scripts/reel.mjs <out.mp4> <W>x<H> <clip>=<label> ... [--fade SEC]` joins takes with labels and crossfades (hard cuts with `--fade 0`, which needs no `xfade`) and writes a poster.
- GPU: headless Chromium falls back to SwiftShader for WebGL, which changes both the look and the timing. Every take launches with `--use-angle=metal --enable-gpu --ignore-gpu-blocklist --enable-gpu-rasterization` and records the renderer in `out.json`; `requireGpu: true` / `--gpu` also throws unless the renderer is Metal. That check is macOS-only: elsewhere `requireGpu` throws, so record WebGL takes on a Mac.
- Timing: each beat in `out.json` is seconds from the first captured frame (the video's 0), because `cast.mjs` timestamps frames from the browser's own screencast clock and encodes at a constant rate from those timestamps. No sync frame is needed: the beats give the offset to within a frame.
- Record against a production build or preview server, never the dev server (a dev toolbar, such as Astro's, appears in takes).
- Text is never drawn with `ffmpeg` or ImageMagick, because many builds have no `drawtext` filter or freetype delegate: `reel.mjs` renders its labels in headless Chromium.

## Generation: images

- `scripts/gen-image.mjs "<prompt>" [--out FILE] [--model gpt-image-2] [--size 1024x1024] [--quality medium] [--background transparent] [--n 1] [--format png|jpeg|webp]` calls the OpenAI Images API directly and writes the image(s). `--out` is a file path; with no extension the format extension is added, with `--n 2` or more the files are `NAME-1.png`, `NAME-2.png`. An extension that disagrees with `--format` is an error. `OPENAI_BASE_URL` is honoured (a local mock, or another compatible endpoint).
- The default model is `gpt-image-2`. To try another, list what the key can see (`GET /v1/models`) and pass `--model`. The owner's context file may record which models their key sees and which one to try next.
- `gpt-image-2` supports arbitrary sizes; `background: transparent` is accepted by the API for gpt-image models but was reported unreliable on gpt-image-2. The reliable path for cutouts is a solid, saturated background plus a chroma key in ImageMagick (`magick in.png -fuzz 8% -transparent '#00ff00' out.png`).
- Cost: roughly $0.02 to $0.20 per image depending on size and quality. Default `medium`. Use `low` for exploration, `high` for the one hero asset.
- Prompt for subject, material, light, and lens, not for "website graphic". Then place it, screenshot it, and judge it in context.

## Generation: video

- `scripts/gen-video.mjs "<prompt>" --model MODEL [--out FILE] [--image URL|PATH] [--duration N] [--timeout SEC] [--arg key=value]` (`--model` required) submits to the fal.ai queue API (`POST https://queue.fal.run/{model}`, `Authorization: Key $FAL_KEY`, poll `.../requests/{id}/status`, fetch `.../requests/{id}`), downloads the resulting video.
- Without `FAL_KEY` it exits 2 with setup steps. To enable: create a key at fal.ai/dashboard/keys (set a spend limit), then set `FAL_KEY` in the environment Claude Code starts from without it entering a chat, a log, shell history or a commit: for example, type it with `read -rs` into a `chmod 600` file that your shell profile sources, then restart Claude Code from a new shell. Rerun `check-tools.sh`. Never paste the key into a conversation.
- Model choice is a parameter; pick a current model at fal.ai/models for the job (looping clip, image-to-video, keyframe interpolation, background removal). Seedance 2.5 was the strong physics/consistency model at time of writing.
- Post-processing: `ffmpeg` for trimming, looping, chroma key (`-vf chromakey=0x00ff00:0.1:0.2`), WebM/AV1 export; `magick` for frame extraction.

## Diagrams, code images, terminal captures

- `d2`, `mmdc` (Mermaid), `dot` (Graphviz) render diagrams to SVG/PNG.
- `freeze` renders code to an image; `vhs` records terminal sessions to GIF/MP4; `svg-term-cli` renders asciinema casts to SVG.
- `rsvg-convert` and `resvg` rasterize SVG; `magick` (ImageMagick 7) for every other pixel job.
- `fc-list : family | tr ',' '\n' | sed 's/^ *//' | sort -u` lists the installed font families. Check a face exists before specifying it.

## Not required (say so rather than substitute silently)

The skill does not assume `gifski`, `svgo`, `sharp`, `remotion`, the `agy` (Antigravity) CLI for Gemini, the `openai` CLI, or any local image or video model. Install one only when a task needs it and the owner agrees.

## Keys and secrets

- Scripts read `OPENAI_API_KEY` and `FAL_KEY` from the environment only. No key file is read.
- Never write a key into code, a committed file, a screenshot, a log, or a chat message. Never print a key, a file that holds one, or the environment that holds it. Never put a key in a URL.
- On 401 or a missing key, scripts exit non-zero with setup steps; the skill carries on with reference boards, rough HTML sketches or recorded motion, and says so on the board and in the handoff.
- The owner's context file may name keys or secrets that sit in plaintext somewhere on their machine. Leave them where they are: do not print or move them without the owner.

## Adjacent MCPs

- **Figma MCP** (`mcp__claude_ai_Figma__*`, claude.ai connector): read a Figma file the owner points at (`get_design_context`, `get_screenshot`), push a built page into Figma for hand-tweaking (`html_to_figma`, after loading its `figma-use` skill), or pull a design system. The context file says which account it is signed in as and where you may and may not create files.
- **Stitch MCP** (`mcp__stitch__*`): fast screen variants (`generate_screen_from_text`, `generate_variants`) as concept-rung material once authenticated. If calls fail with an authentication error, say it is unavailable rather than routing around it silently. Test with `list_projects`.
- **Chrome MCP**: the path for authenticated screenshots of the owner's signed-in Chrome.
