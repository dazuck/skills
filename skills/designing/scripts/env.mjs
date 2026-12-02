// Shared helpers for the scripts: key lookup and flag parsing.
// Keys come from the environment only; no key file is read. Never logs values.

export function loadKey(name) {
  if (process.env[name]) return { value: process.env[name], source: 'environment' };
  return null;
}

export function parseArgs(argv, spec) {
  // spec: { flag: 'string'|'number'|'boolean' }
  const out = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith('--')) {
      const key = a.slice(2);
      if (!(key in spec)) throw new Error(`unknown flag --${key}`);
      if (spec[key] === 'boolean') out[key] = true;
      else {
        const v = argv[++i];
        if (v === undefined) throw new Error(`--${key} needs a value`);
        out[key] = spec[key] === 'number' ? Number(v) : v;
        if (spec[key] === 'number' && !Number.isFinite(out[key])) throw new Error(`--${key} must be a number`);
      }
    } else out._.push(a);
  }
  return out;
}
