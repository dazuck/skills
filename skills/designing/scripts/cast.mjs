// Screencast recorder for walkthrough takes: CDP frames → one constant-rate H.264 encode.
//
// Why: Playwright encodes its video as VP8 at 1 Mbit/s in realtime mode, and libvpx puts a keyframe
// every 128 frames. On pale pages those keyframes starve: the whole frame loses its chroma
// (cold grey macroblocks, the margin goes r=g=b) for 1–15 frames.
// This captures the same compositor frames Playwright does (CDP Page.screencastFrame, JPEG q95) and
// encodes them once, with x264 at CRF 18, so there is no lossy intermediate.
//
//   import { cast, stopCast } from '<skill>/scripts/cast.mjs'  (absolute path in real use)
//   const rec = await cast(page);                 // after the page exists, before the take
//   ...the take...
//   await stopCast(rec, '/abs/out/take.mp4');     // before closing the context
//
// Frames arrive only when the compositor draws; the output is constant-rate (fps, default 25), each
// tick showing the latest frame drawn at or before it, which is what Playwright's recorder does.
// The video follows the page across same-target navigations (click-through, Back).
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

// scale: capture at N× the CSS viewport (needs deviceScaleFactor ≥ N); 2 keeps phone takes legible.
export async function cast(page, { fps = 25, quality = 95, scale = 1 } = {}) {
  const css = page.viewportSize();
  const vp = { width: Math.round(css.width * scale), height: Math.round(css.height * scale) };
  const cdp = await page.context().newCDPSession(page);
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'cast-'));
  const frames = [];
  let n = 0;
  cdp.on('Page.screencastFrame', ({ data, metadata, sessionId }) => {
    const file = path.join(dir, `f${String(n++).padStart(6, '0')}.jpg`);
    fs.writeFileSync(file, Buffer.from(data, 'base64'));
    if (!Number.isFinite(metadata?.timestamp)) throw new Error('cast(): screencast frame without a timestamp');
    frames.push({ file, t: metadata.timestamp });
    cdp.send('Page.screencastFrameAck', { sessionId }).catch(() => {});
  });
  await cdp.send('Page.startScreencast', { format: 'jpeg', quality, everyNthFrame: 1, maxWidth: vp.width, maxHeight: vp.height });
  return { cdp, dir, frames, fps, vp, started: Date.now() / 1000 };
}

export async function stopCast(rec, mp4) {
  await rec.cdp.send('Page.stopScreencast');
  const end = Date.now() / 1000;
  await rec.cdp.detach().catch(() => {});
  const { frames, fps, dir } = rec;
  if (!frames.length) throw new Error('stopCast(): no frames were captured');
  // Constant-rate ticks from the first frame to the stop, each showing the latest frame at or before it.
  const t0 = frames[0].t, ticks = Math.max(1, Math.round((end - t0) * fps));
  const list = [];
  let j = 0;
  for (let k = 0; k < ticks; k++) {
    const t = t0 + k / fps;
    while (j + 1 < frames.length && frames[j + 1].t <= t) j++;
    list.push(frames[j].file);
  }
  // Collapse runs of the same frame into one concat entry with a duration.
  let txt = 'ffconcat version 1.0\n';
  for (let i = 0; i < list.length;) {
    let k = i; while (k + 1 < list.length && list[k + 1] === list[i]) k++;
    txt += `file '${list[i]}'\nduration ${((k - i + 1) / fps).toFixed(6)}\n`;
    i = k + 1;
  }
  txt += `file '${list[list.length - 1]}'\n`;
  const lst = path.join(dir, 'list.ffconcat');
  fs.writeFileSync(lst, txt);
  fs.mkdirSync(path.dirname(mp4), { recursive: true });
  const { width: w, height: h } = rec.vp;
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', lst,
    '-vf', `scale=${w - (w % 2)}:${h - (h % 2)}:flags=lanczos:out_range=tv,fps=${fps},format=yuv420p`, '-c:v', 'libx264', '-pix_fmt', 'yuv420p',
    '-crf', '18', '-preset', 'slow', '-movflags', '+faststart', mp4]);
  fs.rmSync(dir, { recursive: true, force: true });
  return mp4;
}
