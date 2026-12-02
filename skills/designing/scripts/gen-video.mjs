#!/usr/bin/env node
// Generate a video through the fal.ai queue API. Key from FAL_KEY in the environment.
// Usage: gen-video.mjs "<prompt>" --model <fal model id> [--out FILE.mp4] [--image URL|PATH] [--duration N] [--timeout SEC] [--arg key=value ...]
// Model ids come from fal.ai/models (e.g. text-to-video, image-to-video, keyframe interpolation, background removal).
// Exit 2 = key missing or no model, 1 = API failure or timeout. Prints the absolute output path.
import { writeFileSync, readFileSync, mkdirSync, existsSync } from 'node:fs';
import { resolve, dirname, extname } from 'node:path';
import { loadKey, parseArgs } from './env.mjs';

let a;
try {
  a = parseArgs(process.argv.slice(2), { model: 'string', out: 'string', image: 'string', duration: 'number', timeout: 'number', arg: 'string', help: 'boolean' });
} catch (e) { console.error(e.message); process.exit(1); }
if (a.help || !a._.length) {
  console.error('usage: gen-video.mjs "<prompt>" --model <fal model id> [--out FILE.mp4] [--image URL|PATH] [--duration N] [--timeout SEC]');
  process.exit(a.help ? 0 : 1);
}
const key = loadKey('FAL_KEY');
if (!key) {
  console.error([
    'FAL_KEY not found in the environment. Video generation is not set up yet.',
    'Setup:',
    '  1. Create an account and a key at https://fal.ai/dashboard/keys (set a spend limit).',
    '  2. Set FAL_KEY in the environment Claude Code starts from. See references/tooling.md for a way that keeps the key out of logs.',
    '  3. Pick a model id at https://fal.ai/models and pass it with --model.',
    'Until then: fall back to CSS motion or a static image, and say so in the handoff.',
  ].join('\n'));
  process.exit(2);
}
if (!a.model) {
  console.error('--model is required: a fal model id from https://fal.ai/models (e.g. a Seedance or Kling endpoint). Check the model page for its input fields; pass extras with --arg key=value.');
  process.exit(2);
}
const timeoutSec = a.timeout ?? 600;
const input = { prompt: a._.join(' ') };
if (a.duration !== undefined) input.duration = a.duration;
if (a.image) {
  if (/^https?:\/\//.test(a.image)) input.image_url = a.image;
  else {
    const p = resolve(a.image);
    if (!existsSync(p)) { console.error(`image not found: ${a.image}`); process.exit(1); }
    const ext = extname(p).slice(1).toLowerCase();
    const mime = ext === 'jpg' ? 'image/jpeg' : `image/${ext || 'png'}`;
    input.image_url = `data:${mime};base64,${readFileSync(p).toString('base64')}`;
    console.error('note: local image sent inline as a data URI; large files may be rejected, host them instead');
  }
}
for (const kv of process.argv.slice(2).flatMap((x, i, arr) => (x === '--arg' ? [arr[i + 1]] : []))) {
  const eq = kv.indexOf('=');
  if (eq === -1) { console.error(`--arg needs key=value, got ${kv}`); process.exit(1); }
  const v = kv.slice(eq + 1);
  input[kv.slice(0, eq)] = /^-?\d+(\.\d+)?$/.test(v) ? Number(v) : v === 'true' ? true : v === 'false' ? false : v;
}

const headers = { 'Authorization': `Key ${key.value}`, 'Content-Type': 'application/json' };
const base = `https://queue.fal.run/${a.model}`;

async function call(url, init) {
  let res;
  try { res = await fetch(url, init); } catch (e) { console.error(`network error: ${e.message}`); process.exit(1); }
  const text = await res.text();
  let json = null; try { json = JSON.parse(text); } catch {}
  if (!res.ok) {
    console.error(`fal ${res.status} ${url}: ${json?.detail ? JSON.stringify(json.detail).slice(0, 400) : text.slice(0, 400)}`);
    if (res.status === 401 || res.status === 403) console.error('Key rejected. Check FAL_KEY in the ' + key.source + ' (value not shown).');
    if (res.status === 404) console.error('Model id not found. Copy the exact id from the model page at fal.ai/models.');
    process.exit(1);
  }
  return json;
}

const submit = await call(base, { method: 'POST', headers, body: JSON.stringify(input) });
const id = submit.request_id;
if (!id) { console.error('no request_id in submit response'); process.exit(1); }
console.error(`submitted ${id}` + (submit.queue_position !== undefined ? ` (queue position ${submit.queue_position})` : ''));

const deadline = Date.now() + timeoutSec * 1000;
let status;
for (;;) {
  status = await call(`${base}/requests/${id}/status?logs=1`, { headers });
  if (status.status === 'COMPLETED') break;
  if (status.status && !['IN_QUEUE', 'IN_PROGRESS'].includes(status.status)) {
    console.error(`request ended with status ${status.status}: ${status.error ?? ''}`);
    process.exit(1);
  }
  if (Date.now() > deadline) { console.error(`timed out after ${timeoutSec}s; request ${id} may still finish. Cancel: PUT ${base}/requests/${id}/cancel`); process.exit(1); }
  await new Promise(r => setTimeout(r, 3000));
}

const result = await call(`${base}/requests/${id}`, { headers });
function findVideoUrl(o) {
  if (!o || typeof o !== 'object') return null;
  if (typeof o.url === 'string' && /^https?:\/\//.test(o.url) && (o.content_type?.startsWith('video/') || /\.(mp4|webm|mov)(\?|$)/i.test(o.url))) return o.url;
  for (const v of Object.values(o)) { const f = findVideoUrl(v); if (f) return f; }
  return null;
}
const url = findVideoUrl(result) ?? (typeof result.video_url === 'string' ? result.video_url : null);
if (!url) { console.error('no video url found in result: ' + JSON.stringify(result).slice(0, 600)); process.exit(1); }
const out = resolve(a.out ?? `gen-${Date.now()}${extname(new URL(url).pathname) || '.mp4'}`);
mkdirSync(dirname(out), { recursive: true });
const dl = await fetch(url);
if (!dl.ok) { console.error(`download failed: HTTP ${dl.status}`); process.exit(1); }
writeFileSync(out, Buffer.from(await dl.arrayBuffer()));
console.log(out);
if (result?.video?.file_size) console.error(`${result.video.file_size} bytes`);
