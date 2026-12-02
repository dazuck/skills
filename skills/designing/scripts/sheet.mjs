#!/usr/bin/env node
// Contact sheet (and stills) from a take, so motion can be judged as motion by a reader that only
// sees images — the design-critic, or you before you claim a transition works.
// Usage: sheet.mjs <take.mp4> [--fps N] [--cols N] [--width PX] [--still SEC[,SEC...]] [--check]
//   --fps    frames sampled per second (default 4; lowered automatically to keep ≤ 48 tiles)
//   --still  also write a full-size frame at each SEC (a comma list: --still 1.2,3.5)
//   --check  flag frames whose colour drops out (the Playwright-VP8 grey-keyframe failure, or any
//            encode that starves chroma); exit 1 if any are found
// stdout: one absolute path per line (sheet first, then stills). Exit 1 on failure.
import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from './env.mjs';

const MAX_TILES = 48;
const ff = (args) => execFileSync('ffmpeg', ['-y', '-loglevel', 'error', ...args]);
export const duration = (f) => +String(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f])).trim();

export async function sheet(mp4, { fps = 4, cols = 6, width = 320, out } = {}) {
  const dur = duration(mp4);
  const rate = Math.min(fps, MAX_TILES / Math.max(dur, 0.25));
  const n = Math.max(1, Math.ceil(dur * rate));
  // One spare slot: the fps filter can emit one frame more than dur × rate, and that frame is the
  // landing. When the frames fill the grid exactly, the spare slot shows as a blank row.
  const rows = Math.ceil((n + 1) / cols);
  const file = out ?? mp4.replace(/\.mp4$/, '') + '-sheet.jpg';
  ff(['-i', mp4, '-vf', `fps=${rate.toFixed(4)},scale=${width}:-2,tile=${cols}x${rows}:padding=4:margin=4:color=white`,
    '-frames:v', '1', '-q:v', '3', file]);
  return file;
}

export function still(mp4, sec, out) {
  const file = out ?? `${mp4.replace(/\.mp4$/, '')}-${String(sec).replace('.', '_')}s.png`;
  ff(['-ss', String(sec), '-i', mp4, '-frames:v', '1', file]);
  return file;
}

// Per-frame mean saturation, each frame against the median of the frames around it (±20). The
// failure is a sudden dip lasting 1–15 frames; a local window keeps scene changes, letterboxed
// clips in a reel, and greyscale pages from reading as drops. A dip only counts when the picture
// itself did not change: the grey keyframe falls in one frame (3.1 → 0.04) with luma identical to
// the frames on either side, while a designed fade to a pale page, or a blank frame before the
// page loads, moves the luma or falls gradually. Those are motion, not encoder damage.
export function chromaDrops(mp4, { ratio = 0.6, floor = 1.5, half = 20, lumaTol = 2 } = {}) {
  const txt = String(execFileSync('ffmpeg', ['-loglevel', 'error', '-i', mp4, '-vf',
    'signalstats,metadata=print:file=-', '-f', 'null', '-'], { maxBuffer: 1 << 28 }));
  const frames = txt.split(/^frame:/m).slice(1).map((b) => ({
    s: +b.match(/SATAVG=([\d.]+)/)?.[1], y: +b.match(/YAVG=([\d.]+)/)?.[1] }));
  if (!frames.length || frames.some((f) => Number.isNaN(f.s) || Number.isNaN(f.y))) {
    throw new Error('chromaDrops(): no frames measured');
  }
  const sat = frames.map((f) => f.s);
  const median = (xs) => [...xs].sort((a, b) => a - b)[Math.floor(xs.length / 2)];
  const low = sat.map((s, i) => {
    const local = median(sat.slice(Math.max(0, i - half), i + half + 1));
    return local >= floor && s < local * ratio;
  });
  const drops = [];
  for (let i = 0; i < low.length; i++) {
    if (!low[i]) continue;
    let j = i;
    while (j + 1 < low.length && low[j + 1]) j++;
    const before = frames[i - 1], after = frames[j + 1];
    const borders = [before, after].filter(Boolean);
    const abrupt = before ? frames[i].s < before.s * ratio : after ? frames[j].s < after.s * ratio : false;
    const sameLuma = borders.length > 0 && frames.slice(i, j + 1)
      .every((f) => borders.every((b) => Math.abs(f.y - b.y) <= lumaTol));
    if (abrupt && sameLuma) for (let k = i; k <= j; k++) drops.push([k, frames[k].s]);
    i = j;
  }
  return { median: +median(sat).toFixed(2), frames: sat.length, drops };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const USAGE = 'usage: sheet.mjs <take.mp4> [--fps N] [--cols N] [--width PX] [--still SEC[,SEC...]] [--check]';
  let a;
  try { a = parseArgs(process.argv.slice(2), { fps: 'number', cols: 'number', width: 'number', still: 'string', check: 'boolean', help: 'boolean' }); }
  catch (e) { console.error(e.message); console.error(USAGE); process.exit(1); }
  if (a.help || a._.length !== 1) { console.error(USAGE); process.exit(a.help ? 0 : 1); }
  const mp4 = resolve(a._[0]);
  if (!existsSync(mp4)) { console.error(`not found: ${mp4}`); process.exit(1); }
  console.log(await sheet(mp4, { fps: a.fps, cols: a.cols, width: a.width }));
  for (const s of (a.still ?? '').split(',').filter(Boolean)) console.log(still(mp4, +s));
  if (a.check) {
    const r = chromaDrops(mp4);
    if (r.drops.length) {
      console.error(`colour drops in ${r.drops.length}/${r.frames} frames (median sat ${r.median}): ${r.drops.slice(0, 20).map(([i]) => i).join(' ')}`);
      process.exit(1);
    }
    console.error(`colour ok: ${r.frames} frames, median sat ${r.median}`);
  }
}
