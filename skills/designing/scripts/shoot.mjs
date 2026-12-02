#!/usr/bin/env node
// Screenshot a URL (or local file) at desktop 1440x900 and mobile 390x844.
// Usage: shoot.mjs <url|path> [--out DIR] [--name NAME] [--full] [--wait MS] [--scale N] [--only desktop|mobile] [--reduced-motion] [--wait-until load]
// stdout: one absolute PNG path per line, only for successful captures.
// stderr: errors. An HTTP >= 400 page is still captured, to NAME-VIEWPORT-error.png, reported on stderr only.
// Exit 1 on any failure.
import { chromium } from 'playwright';
import { mkdirSync, existsSync } from 'node:fs';
import { resolve, isAbsolute } from 'node:path';
import { pathToFileURL } from 'node:url';
import { parseArgs } from './env.mjs';

const USAGE = 'usage: shoot.mjs <url|path> [--out DIR] [--name NAME] [--full] [--wait MS] [--scale N] [--only desktop|mobile] [--reduced-motion] [--wait-until networkidle|load|domcontentloaded]';
let a;
try {
  a = parseArgs(process.argv.slice(2), { out: 'string', name: 'string', full: 'boolean', wait: 'number', scale: 'number', only: 'string', 'reduced-motion': 'boolean', 'wait-until': 'string', help: 'boolean', h: 'boolean' });
} catch (e) { console.error(e.message); console.error(USAGE); process.exit(1); }
if (a.help || a.h || a._.length !== 1) { console.error(USAGE); process.exit(a.help || a.h ? 0 : 1); }

const opt = { out: a.out ?? process.cwd(), name: a.name ?? 'shot', full: !!a.full, wait: a.wait ?? 800, scale: a.scale ?? 1, only: a.only ?? null, reduced: !!a['reduced-motion'], waitUntil: a['wait-until'] ?? 'networkidle' };
// 'load' for pages that stream video or poll and so never go network-idle.
if (!['networkidle', 'load', 'domcontentloaded'].includes(opt.waitUntil)) { console.error('--wait-until must be networkidle, load or domcontentloaded'); process.exit(1); }
let target = a._[0];
if (!/^[a-z]+:\/\//i.test(target)) {
  const p = isAbsolute(target) ? target : resolve(target);
  if (!existsSync(p)) { console.error(`not a URL and file not found: ${target}`); process.exit(1); }
  target = pathToFileURL(p).href;
}
if (opt.wait < 0) { console.error('--wait must be a non-negative number'); process.exit(1); }
if (opt.scale <= 0) { console.error('--scale must be a positive number'); process.exit(1); }
if (opt.only && !['desktop', 'mobile'].includes(opt.only)) { console.error('--only must be desktop or mobile'); process.exit(1); }
if (!opt.name || /[\/\\]/.test(opt.name)) { console.error('--name must be a plain file stem (no slashes)'); process.exit(1); }

const viewports = [
  { key: 'desktop', width: 1440, height: 900, isMobile: false },
  { key: 'mobile', width: 390, height: 844, isMobile: true },
].filter(v => !opt.only || v.key === opt.only);

mkdirSync(opt.out, { recursive: true });
const browser = await chromium.launch();
let failed = false;
try {
  for (const v of viewports) {
    const ctx = await browser.newContext({
      viewport: { width: v.width, height: v.height },
      deviceScaleFactor: opt.scale,
      isMobile: v.isMobile,
      hasTouch: v.isMobile,
      reducedMotion: opt.reduced ? 'reduce' : 'no-preference',
    });
    const page = await ctx.newPage();
    try {
      const resp = await page.goto(target, { waitUntil: opt.waitUntil, timeout: 45000 });
      const bad = resp && resp.status() >= 400;
      await page.evaluate(() => document.fonts && document.fonts.ready);
      await page.waitForTimeout(opt.wait);
      const file = resolve(opt.out, `${opt.name}-${v.key}${bad ? '-error' : ''}.png`);
      await page.screenshot({ path: file, fullPage: opt.full });
      if (bad) { console.error(`${v.key}: HTTP ${resp.status()} for ${target}; error page saved to ${file}`); failed = true; }
      else console.log(file);
    } catch (e) {
      console.error(`${v.key}: ${e.message}`);
      failed = true;
    } finally {
      await ctx.close();
    }
  }
} finally {
  await browser.close();
}
process.exit(failed ? 1 : 0);
