#!/usr/bin/env node
// Generate image(s) with the OpenAI Images API. Key from OPENAI_API_KEY in the environment.
// Usage: gen-image.mjs "<prompt>" [--out FILE.png] [--model gpt-image-2] [--size 1024x1024] [--quality low|medium|high|auto]
//                      [--background transparent|opaque|auto] [--n 1] [--format png|jpeg|webp]
// Prints one absolute file path per image. Exit 2 = key missing, 1 = API or write failure.
import { writeFileSync, mkdirSync } from 'node:fs';
import { resolve, dirname, extname } from 'node:path';
// OPENAI_BASE_URL (default https://api.openai.com/v1) is honoured, same as the official SDKs (a local mock, or another compatible endpoint).
import { loadKey, parseArgs } from './env.mjs';

let a;
try {
  a = parseArgs(process.argv.slice(2), { out: 'string', model: 'string', size: 'string', quality: 'string', background: 'string', n: 'number', format: 'string', help: 'boolean' });
} catch (e) { console.error(e.message); process.exit(1); }
if (a.help || !a._.length) {
  console.error('usage: gen-image.mjs "<prompt>" [--out FILE] [--model gpt-image-2] [--size WxH|auto] [--quality low|medium|high|auto] [--background transparent|opaque|auto] [--n 1] [--format png|jpeg|webp]');
  process.exit(a.help ? 0 : 1);
}
const prompt = a._.join(' ');
const model = a.model ?? 'gpt-image-2';
const size = a.size ?? '1024x1024';
const quality = a.quality ?? 'medium';
const n = a.n ?? 1;
const format = a.format ?? 'png';
if (!['png', 'jpeg', 'webp'].includes(format)) { console.error('--format must be png, jpeg, or webp'); process.exit(1); }
if (!Number.isInteger(n) || n < 1 || n > 10) { console.error('--n must be an integer 1..10'); process.exit(1); }
if (!/^(\d{3,4}x\d{3,4}|auto)$/.test(size)) { console.error('--size must be WxH (e.g. 1536x1024) or auto'); process.exit(1); }

const key = loadKey('OPENAI_API_KEY');
if (!key) {
  console.error([
    'OPENAI_API_KEY not found in the environment.',
    'Setup: create a key with a spend limit at platform.openai.com/api-keys, then set OPENAI_API_KEY',
    'in the environment Claude Code starts from (a private file your shell profile sources, or your',
    "terminal's environment settings). Keep it out of commits, logs and chats. See references/tooling.md.",
  ].join('\n'));
  process.exit(2);
}

const body = { model, prompt, size, quality, n, output_format: format };
if (a.background) body.background = a.background;

const t0 = Date.now();
let res;
try {
  res = await fetch(`${(process.env.OPENAI_BASE_URL ?? 'https://api.openai.com/v1').replace(/\/$/, '')}/images/generations`, {
    method: 'POST',
    headers: { 'Authorization': `Bearer ${key.value}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
} catch (e) { console.error(`network error: ${e.message}`); process.exit(1); }

const text = await res.text();
let json;
try { json = JSON.parse(text); } catch { json = null; }
if (!res.ok) {
  const msg = json?.error?.message ?? text.slice(0, 400);
  console.error(`OpenAI ${res.status}: ${msg}`);
  if (res.status === 401) console.error('Key rejected. Check OPENAI_API_KEY in the ' + key.source + ' (value not shown).');
  process.exit(1);
}
const images = json?.data ?? [];
if (!images.length) { console.error('no images in response'); process.exit(1); }

const wantExt = `.${format === 'jpeg' ? 'jpg' : format}`;
let outBase;
if (a.out) {
  outBase = resolve(a.out);
  if (a.out.endsWith('/') || a.out.endsWith('\\')) { console.error('--out must be a file path, not a directory'); process.exit(1); }
  const ext = extname(outBase).toLowerCase();
  if (!ext) outBase += wantExt;
  else if (ext !== wantExt && !(ext === '.jpeg' && format === 'jpeg')) { console.error(`--out extension ${ext} does not match --format ${format} (${wantExt})`); process.exit(1); }
} else {
  outBase = resolve(process.cwd(), `gen-${Date.now()}${wantExt}`);
}
const missing = images.findIndex(img => !img.b64_json);
if (missing !== -1) { console.error(`image ${missing + 1} of ${images.length}: no b64_json in response; nothing written`); process.exit(1); }
mkdirSync(dirname(outBase), { recursive: true });
const ext = extname(outBase);
const stem = outBase.slice(0, outBase.length - ext.length);
images.forEach((img, i) => {
  const file = images.length > 1 ? `${stem}-${i + 1}${ext}` : outBase;
  writeFileSync(file, Buffer.from(img.b64_json, 'base64'));
  console.log(file);
});
const u = json.usage;
console.error(`model=${model} size=${size} quality=${quality} n=${n} ${((Date.now() - t0) / 1000).toFixed(1)}s` + (u ? ` tokens in=${u.input_tokens} out=${u.output_tokens}` : ''));
