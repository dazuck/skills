#!/usr/bin/env node
// The zero-choreography take: arrive, rest, scroll the page top to bottom in viewport steps, rest,
// come back up. For "show me the page moving" when nothing needs a pointer. Anything with hover,
// click or a journey gets its own take script built on take.mjs instead.
// Usage: walk.mjs <url> --out /abs/stem [--viewport desktop|phone] [--step-ms N] [--gpu] [--wait-until load]
// stdout: the take's json (mp4, sheet, beats, errors). Exit 1 on failure.
import { take } from './take.mjs';
import { parseArgs } from './env.mjs';

const USAGE = 'usage: walk.mjs <url> --out /abs/stem [--viewport desktop|phone] [--step-ms N] [--gpu] [--wait-until networkidle|load|domcontentloaded]';
let a;
try { a = parseArgs(process.argv.slice(2), { out: 'string', viewport: 'string', 'step-ms': 'number', gpu: 'boolean', 'wait-until': 'string', help: 'boolean' }); }
catch (e) { console.error(e.message); console.error(USAGE); process.exit(1); }
if (a.help || a._.length !== 1 || !a.out) { console.error(USAGE); process.exit(a.help ? 0 : 1); }

const t = await take({ url: a._[0], out: a.out, viewport: a.viewport ?? 'desktop', requireGpu: !!a.gpu, waitUntil: a['wait-until'] ?? 'networkidle' });
const stepMs = a['step-ms'] ?? 1400;
await t.rest(1500, 'arrive');
const [inner, total] = await t.page.evaluate(() => [innerHeight, document.documentElement.scrollHeight]);
for (let y = 0, i = 1; y + inner < total; y += Math.round(inner * 0.8), i++) await t.scroll(Math.round(inner * 0.8), `screen ${i + 1}`, { ms: stepMs });
await t.rest(1200, 'bottom');
await t.page.evaluate(() => scrollTo({ top: 0, behavior: 'smooth' }));
await t.rest(1400, 'back to top');
const info = await t.finish();
console.log(JSON.stringify(info, null, 1));
if (info.errors.length) { console.error(`page errors during take: ${info.errors.length}`); process.exit(1); }
