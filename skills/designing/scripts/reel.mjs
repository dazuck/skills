#!/usr/bin/env node
// One reel from several takes: each clip letterboxed to one size, a small label in its corner,
// joined by short crossfades (hard cuts with --fade 0), plus a poster frame. The reel is the top of a review artifact.
// Usage: reel.mjs <out.mp4> <W>x<H> <clip.mp4>=<label> [<clip.mp4>=<label> ...] [--fade SEC]
// Labels are rendered by headless Chromium (many ffmpeg builds have no drawtext and many
// ImageMagick builds have no freetype). stdout: the reel path, then the poster path. Exit 1 on failure.
import { chromium } from './node_modules/playwright/index.mjs';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { parseArgs } from './env.mjs';
import { duration } from './sheet.mjs';

const USAGE = 'usage: reel.mjs <out.mp4> <W>x<H> <clip.mp4>=<label> ... [--fade SEC]';
let a;
try { a = parseArgs(process.argv.slice(2), { fade: 'number', help: 'boolean' }); }
catch (e) { console.error(e.message); console.error(USAGE); process.exit(1); }
const [out, size, ...pairs] = a._;
if (a.help || !out || !/^\d+x\d+$/.test(size ?? '') || !pairs.length) { console.error(USAGE); process.exit(a.help ? 0 : 1); }
const [W, H] = size.split('x').map((n) => +n - (+n % 2));
const FADE = a.fade ?? 0.35;
const ff = (args) => execFileSync('ffmpeg', ['-y', '-loglevel', 'error', ...args]);
const clips = pairs.map((p) => {
  const at = p.lastIndexOf('=');
  if (at < 1) throw new Error(`clip must be <file>=<label>: ${p}`);
  const file = path.resolve(p.slice(0, at));
  if (!fs.existsSync(file)) throw new Error(`not found: ${file}`);
  return { file, label: p.slice(at + 1) };
});

const tmp = fs.mkdtempSync(path.join(path.dirname(path.resolve(out)), '.reel-'));
try {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({ deviceScaleFactor: 1 });
    const px = Math.round((W < 600 ? 13 : 16));
    for (const [i, c] of clips.entries()) {
      await page.setContent(`<html><body style="margin:0;background:transparent"><span id=l style="display:inline-block;
        font:${px}px/1.2 'Courier New',monospace;color:#f7f2e8;background:rgba(33,28,22,.85);padding:${px * 0.4}px ${px * 0.7}px;
        border-radius:3px">${c.label.replace(/[<&]/g, (m) => ({ '<': '&lt;', '&': '&amp;' })[m])}</span></body></html>`);
      c.png = path.join(tmp, `label-${i}.png`);
      await page.locator('#l').screenshot({ path: c.png, omitBackground: true });
    }
  } finally { await browser.close(); }

  for (const [i, c] of clips.entries()) {
    c.norm = path.join(tmp, `clip-${i}.mp4`);
    ff(['-i', c.file, '-i', c.png, '-filter_complex',
      `[0:v]scale=${W}:${H}:force_original_aspect_ratio=decrease,pad=${W}:${H}:(ow-iw)/2:(oh-ih)/2:color=white,fps=30,format=yuv420p[v];[v][1:v]overlay=16:H-h-16`,
      '-an', '-c:v', 'libx264', '-crf', '18', '-preset', 'slow', c.norm]);
    c.d = duration(c.norm);
    if (FADE > 0 && c.d <= FADE * 2) throw new Error(`clip shorter than two fades: ${c.file}`);
  }

  const args = [];
  clips.forEach((c) => args.push('-i', c.norm));
  if (clips.length === 1) args.push('-map', '0:v');
  else if (FADE <= 0) {
    // Hard cuts: the concat filter, so a machine without xfade can still make a reel.
    args.push('-filter_complex', `${clips.map((_, i) => `[${i}:v]`).join('')}concat=n=${clips.length}:v=1:a=0[out]`, '-map', '[out]');
  } else {
    let chain = '', prev = '[0:v]', t = 0;
    for (let i = 1; i < clips.length; i++) {
      t += clips[i - 1].d - FADE;
      const o = i === clips.length - 1 ? '[out]' : `[x${i}]`;
      chain += `${prev}[${i}:v]xfade=transition=fade:duration=${FADE}:offset=${t.toFixed(3)}${o};`;
      prev = o;
    }
    args.push('-filter_complex', chain.replace(/;$/, ''), '-map', '[out]');
  }
  ff([...args, '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '23', '-preset', 'slow', '-movflags', '+faststart', out]);
} finally { fs.rmSync(tmp, { recursive: true, force: true }); }
const poster = out.replace(/\.mp4$/, '') + '-poster.jpg';
ff(['-ss', String(Math.min(1.5, duration(out) / 2)), '-i', out, '-frames:v', '1', '-q:v', '3', poster]);
console.log(path.resolve(out));
console.log(path.resolve(poster));
console.error(`${duration(out).toFixed(1)}s, ${(fs.statSync(out).size / 1e6).toFixed(1)}MB`);
