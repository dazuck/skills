// Choreographed walkthrough takes: a real pointer (or finger) moving through a page, recorded with
// cast.mjs, logged as timed beats. The take script is yours; this is the harness around it.
//
//   import { take } from '<skill>/scripts/take.mjs';     // absolute path to this file in real use
//   const t = await take({ url: 'http://127.0.0.1:4321/archive/', out: '/abs/takes/archive-desktop' });
//   await t.rest(1200, 'arrive');                       // let it be seen at rest first
//   await t.moveTo('.album-card >> nth=3', 600);         // eased pointer, 16ms steps
//   await t.rest(1500, 'hover card');
//   await t.click('.album-card >> nth=3', 'pick up');    // beat is logged before the click
//   await t.rest(1800);
//   const info = await t.finish();                        // → out.mp4, out.json, out-sheet.jpg
//
// Options: viewport 'desktop' (1280x800@2) | 'phone' (390x844@3, touch) | {width,height,scale,touch};
// requireGpu: throw unless WebGL runs on Metal (set it for any page with WebGL — headless silently
// falls back to SwiftShader and the timing and look are wrong); stub: RegExp of URLs to fulfil with
// a blank page so links never leave the machine; init: function run in every page before its
// scripts (hide a review panel, pin a clock); time: fixed Date for page.clock; colorScheme, reducedMotion.
// Phone takes draw a grey ring where each tap lands (harness only, like iOS "show touches"); the
// json says so, so nobody mistakes it for the site.
import { chromium } from './node_modules/playwright/index.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { cast, stopCast } from './cast.mjs';
import { sheet } from './sheet.mjs';

const VIEWPORTS = {
  desktop: { width: 1280, height: 800, scale: 2, touch: false },
  phone: { width: 390, height: 844, scale: 3, touch: true },
};
const GPU_ARGS = ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist', '--enable-gpu-rasterization'];

function tapRing() {
  addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'touch') return;
    const d = document.createElement('div');
    d.style.cssText = `position:fixed;left:${e.clientX - 16}px;top:${e.clientY - 16}px;width:32px;height:32px;border-radius:50%;` +
      'border:2px solid rgba(60,60,60,.55);background:rgba(60,60,60,.12);pointer-events:none;z-index:2147483647;transition:opacity .45s ease .15s';
    document.documentElement.appendChild(d);
    requestAnimationFrame(() => requestAnimationFrame(() => { d.style.opacity = '0'; }));
    setTimeout(() => d.remove(), 800);
  }, { capture: true, passive: true });
}

export async function take({
  url, out, viewport = 'desktop', requireGpu = false, stub = null, init = null, time = null,
  colorScheme = 'light', reducedMotion = 'no-preference', fps = 25, makeSheet = true,
  // 'load' for pages that stream video or poll and so never go network-idle.
  waitUntil = 'networkidle',
} = {}) {
  if (!url || !out) throw new Error('take(): url and out are required');
  if (!['networkidle', 'load', 'domcontentloaded'].includes(waitUntil)) throw new Error('take(): waitUntil must be networkidle | load | domcontentloaded');
  if (!path.isAbsolute(out)) throw new Error('take(): out must be an absolute path stem (no extension)');
  const vp = typeof viewport === 'string' ? VIEWPORTS[viewport] : viewport;
  if (!vp) throw new Error(`take(): viewport must be ${Object.keys(VIEWPORTS).join(' | ')} or {width,height,scale,touch}`);
  fs.mkdirSync(path.dirname(out), { recursive: true });

  const browser = await chromium.launch({ headless: true, args: GPU_ARGS });
  const ctx = await browser.newContext({
    viewport: { width: vp.width, height: vp.height }, deviceScaleFactor: vp.scale ?? 1,
    hasTouch: !!vp.touch, isMobile: !!vp.touch, colorScheme, reducedMotion,
  });
  if (stub) await ctx.route(stub, (r) => r.fulfill({ contentType: 'text/html', body: '<!doctype html><title>stub</title>' }));
  if (vp.touch) await ctx.addInitScript(tapRing);
  if (init) await ctx.addInitScript(init);
  const page = await ctx.newPage();
  if (time) await page.clock.setFixedTime(time);
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });

  const resp = await page.goto(url, { waitUntil, timeout: 45000 });
  if (resp && resp.status() >= 400) { await browser.close(); throw new Error(`take(): HTTP ${resp.status()} for ${url}`); }
  await page.evaluate(() => document.fonts && document.fonts.ready);
  const gpu = await page.evaluate(() => {
    const gl = document.createElement('canvas').getContext('webgl2');
    const d = gl && gl.getExtension('WEBGL_debug_renderer_info');
    return gl ? (d ? gl.getParameter(d.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER)) : 'no webgl2';
  });
  if (requireGpu && !/Metal/.test(gpu)) { await browser.close(); throw new Error('take(): not on the GPU: ' + gpu); }

  let cur = [vp.width - 24, Math.round(vp.height * 0.3)];
  if (!vp.touch) await page.mouse.move(...cur);
  const rec = await cast(page, { fps, scale: vp.touch ? Math.min(2, vp.scale ?? 1) : 1 });
  const beats = [];
  const beat = (name) => beats.push([name, Date.now() / 1000]);

  // A target is [x, y] or a selector; a selector resolves to a point inside its box (fx, fy fractions).
  // Without fy the point sits at most 28px below the top edge, so a tall card is taken by its head.
  async function point(target, fx = 0.5, fy) {
    if (Array.isArray(target)) return target;
    const b = await page.locator(target).first().boundingBox();
    if (!b) throw new Error(`take(): no visible box for ${target}`);
    return [Math.round(b.x + b.width * fx), Math.round(b.y + (fy == null ? Math.min(b.height * 0.5, 28) : b.height * fy))];
  }

  const t = {
    page, ctx, beat,
    /** Wait, optionally logging a beat first. Rest is what lets a viewer see a state. */
    async rest(ms, name) { if (name) beat(name); await page.waitForTimeout(ms); },
    /** Eased (or linear, for a sweeping hand) pointer move. */
    async moveTo(target, ms = 500, { linear = false, fx, fy, name } = {}) {
      if (vp.touch) throw new Error('take(): moveTo on a touch viewport; use tap');
      const to = await point(target, fx, fy);
      if (name) beat(name);
      const [a, b] = [cur, to], n = Math.max(2, Math.round(ms / 16));
      for (let i = 1; i <= n; i++) {
        const k = i / n, e = linear ? k : k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
        await page.mouse.move(a[0] + (b[0] - a[0]) * e, a[1] + (b[1] - a[1]) * e);
        await page.waitForTimeout(12);
      }
      cur = to;
    },
    /** Move there (desktop) and click, or tap (touch). */
    async click(target, name, { ms = 450, fx, fy } = {}) {
      const to = await point(target, fx, fy);
      if (vp.touch) { cur = to; if (name) beat(name); await page.touchscreen.tap(...to); return; }
      await t.moveTo(to, ms);
      if (name) beat(name);
      await page.mouse.click(...to);
    },
    async tap(target, name, opts) { return t.click(target, name, opts); },
    /** Smooth scroll by dy px, or to a selector's top minus offset; waits for it to land. */
    async scroll(by, name, { offset = 120, ms = 1100 } = {}) {
      if (name) beat(name);
      if (typeof by === 'number') await page.evaluate((dy) => scrollBy({ top: dy, behavior: 'smooth' }), by);
      else await page.evaluate(([sel, off]) => {
        const el = document.querySelector(sel);
        if (!el) throw new Error('no element ' + sel);
        scrollBy({ top: el.getBoundingClientRect().top - off, behavior: 'smooth' });
      }, [by, offset]);
      await page.waitForTimeout(ms);
    },
    async back(name) { if (name) beat(name); await page.goBack({ waitUntil }); },
    /** Stop, encode, write out.mp4 + out.json (+ out-sheet.jpg), close the browser. */
    async finish() {
      const mp4 = `${out}.mp4`;
      const t0 = rec.frames[0]?.t ?? rec.started;
      try { await stopCast(rec, mp4); } finally { await ctx.close(); await browser.close(); }
      const dur = +String(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', mp4])).trim();
      const info = {
        take: path.basename(out), url, viewport: `${vp.width}x${vp.height}@${vp.scale ?? 1}${vp.touch ? ' touch' : ''}`,
        gpu, dur: +dur.toFixed(2), beats: beats.map(([n, s]) => [n, +(s - t0).toFixed(2)]), errors,
        harness: vp.touch ? 'grey tap ring drawn by the harness, not the site' : undefined,
        mp4, sheet: makeSheet ? await sheet(mp4) : undefined,
      };
      fs.writeFileSync(`${out}.json`, JSON.stringify(info, null, 1));
      return info;
    },
  };
  return t;
}
