// The headset bench's overlay (--bench-overlay; tools/bench/SPEC.md 22): a story package's uncommitted files served to a
// page in bench mode without a deploy. In memory only (a restart, i.e. every deploy, clears it); nothing is written into
// the app's folders. Every overlaid answer needs the cookie benchOv=<tok>, the overlay's random token, handed only in
// GET /api/bench/next's answers to a page (behind the password); anyone else gets exactly the checkout's answers. Node's
// own modules only. Log lines name keys, fingerprints and times, never a file's bytes, a path beyond the key, or the token.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

// (tools/packages/scan.mjs's own rule, kept here as tools/ is not in the relay's image; relay/test.mjs compares the two)
export const TEXT = /\.(js|mjs|json|md|txt|css|html|svg|csv|tsv|xml|gltf|obj|mtl|glsl|vert|frag|ya?ml)$/i;
export const MAX_BLOB = 16 << 20, MAX_ALL = 64 << 20, BLOB_MS = 15 * 60000, TTL_MIN = 10, TTL_MAX = 43200, TTL_DEFAULT = 7200, MAX_ENTRY = 1 << 20;
const KEY = /^[a-z][a-z0-9-]{0,31}$/, SEG = /^[A-Za-z0-9._-]{1,128}$/;
const isObj = v => !!v && typeof v === 'object' && !Array.isArray(v);
// a path inside a package as an overlay takes it: segments of [A-Za-z0-9._-], none starting with a dot, at most five, no src first
export const nameOk = n => { const s = typeof n === 'string' ? n.split('/') : []; return s.length >= 1 && s.length <= 5 && s.every(x => SEG.test(x) && !x.startsWith('.')) && s[0] !== 'src'; };
const rule = name => (TEXT.test(name) ? 't' : 'b');
// a file's fingerprint as scan.mjs's fileFp: text by the name's extension (utf8, BOM stripped), else latin1
export const fileFp = (buf, name, fingerprint) => fingerprint(rule(name) === 't' ? buf.toString('utf8').replace(/^﻿/, '') : buf.toString('latin1'));
// two parsed JSON values the same (objects by their keys, in any order)
const same = (a, b) => {
  if (a === b) return true;
  if (Array.isArray(a)) return Array.isArray(b) && a.length === b.length && a.every((x, i) => same(x, b[i]));
  if (isObj(a)) { if (!isObj(b)) return false; const ka = Object.keys(a), kb = Object.keys(b); return ka.length === kb.length && ka.every(k => Object.prototype.hasOwnProperty.call(b, k) && same(a[k], b[k])); }
  return false;
};
const hhmm = t => new Date(t).toISOString().slice(11, 16);

export function makeOverlay({ root, log = () => {}, fingerprint, typeOf = () => 'application/octet-stream' }) {
  const blobs = new Map();   // (<fp><t|b> -> { buf, at }: kept by content, never by name)
  const keys = new Map();    // (<key> -> { fp, base, at, until, entry, files: Map path -> buf (the uploaded ones), bytes, sent })
  let tok = '', gen = 0;
  const fresh = () => { tok = crypto.randomBytes(16).toString('hex'); gen++; };
  fresh();
  const bytesNow = () => [...blobs.values()].reduce((n, b) => n + b.buf.length, 0) + [...keys.values()].reduce((n, k) => n + k.bytes, 0);
  const readJson = async rel => { try { return JSON.parse((await fs.promises.readFile(path.join(root, rel), 'utf8')).replace(/^﻿/, '')); } catch { return null; } };
  const deployed = async () => { const j = await readJson('packages/index.json'); return j && Array.isArray(j.packages) ? j : null; };
  const pub = withTok => (keys.size ? { ...(withTok ? { tok } : {}), gen, until: Math.min(...[...keys.values()].map(k => k.until)), keys: Object.fromEntries([...keys].map(([k, v]) => [k, { fp: v.fp, base: v.base }])) } : null);
  function cookieOk(req) {
    if (!keys.size) return false;
    const m = /(?:^|;\s*)benchOv=([^;]*)/.exec(String(req.headers.cookie || ''));
    if (!m) return false;
    const a = Buffer.from(m[1].trim()), b = Buffer.from(tok);
    return a.length === b.length && crypto.timingSafeEqual(a, b);
  }
  function drop(k, why) { if (!keys.delete(k)) return false; fresh(); log(`overlay ${k} ${why}`); return true; }

  // the routes (after the password): io.json(res, status, obj), io.body(req, res, max, error) a Buffer or null (answered)
  async function api(req, res, url, io) {
    const m = /^\/api\/overlay(?:\/(blob|clear|[a-z][a-z0-9-]{0,31})(?:\/(clear))?)?$/.exec(url.pathname);
    if (!m) return io.json(res, 404, { error: 'no such endpoint' });
    const [, a, b] = m;
    if (!a) {
      if (req.method !== 'GET') return io.json(res, 405, { error: 'method not allowed' }, { Allow: 'GET' });
      return io.json(res, 200, { on: keys.size > 0, gen, keys: Object.fromEntries([...keys].map(([k, v]) => [k, { fp: v.fp, base: v.base, at: v.at, until: v.until, files: Object.keys(v.entry.files).length, bytes: v.entry.bytes, sent: v.sent, main: v.entry.files['main.js'] || null, has: Object.fromEntries(v.sent.map(p => [p, v.entry.files[p]])) }])), blobs: blobs.size, bytes: bytesNow() });
    }
    if (req.method !== 'POST') return io.json(res, 405, { error: 'method not allowed' }, { Allow: 'POST' });
    if (a === 'blob' && !b) {
      const name = url.searchParams.get('name') || '';
      if (!nameOk(name)) return io.json(res, 400, { error: 'name: the file\'s path inside the package (segments of A-Z a-z 0-9 . _ -, none starting with a dot, at most five, not under src/)' });
      const buf = await io.body(req, res, MAX_BLOB, `a file is at most ${MAX_BLOB >> 20} MB`);
      if (buf === null) return;
      const fp = fileFp(buf, name, fingerprint), id = fp + rule(name), had = blobs.get(id);
      // (the same bytes uploaded again replace their blob: counted once)
      if (bytesNow() - (had ? had.buf.length : 0) + buf.length > MAX_ALL) return io.json(res, 413, { error: `an overlay's files and uploads are at most ${MAX_ALL >> 20} MB together: clear one (tools/bench/bench.mjs overlay clear)` });
      blobs.set(id, { buf, at: Date.now() });
      return io.json(res, 200, { fp, bytes: buf.length });
    }
    if (a === 'clear' && !b) {
      const cleared = [...keys.keys()];
      for (const k of cleared) keys.delete(k);
      fresh();
      for (const k of cleared) log(`overlay ${k} cleared`);
      return io.json(res, 200, { ok: true, cleared });
    }
    if (b === 'clear') { const had = drop(a, 'cleared'); if (!had) fresh(); return io.json(res, 200, { ok: true, cleared: had ? [a] : [] }); }
    if (a === 'blob') return io.json(res, 404, { error: 'no such endpoint' });
    // POST /api/overlay/<key> { entry, ttl, fresh }
    const text = await io.body(req, res, MAX_ENTRY, `an entry is at most ${MAX_ENTRY >> 20} MB`);
    if (text === null) return;
    let body = null;
    try { body = JSON.parse(String(text)); } catch { return io.json(res, 400, { error: 'the body is not JSON' }); }
    if (!isObj(body) || !isObj(body.entry) || !isObj(body.entry.files)) return io.json(res, 400, { error: 'the body is { entry, ttl }: entry the package\'s entry as tools/packages/scan.mjs wrote it' });
    const ttl = body.ttl === undefined ? TTL_DEFAULT : body.ttl;
    if (!(typeof ttl === 'number' && isFinite(ttl) && ttl >= TTL_MIN && ttl <= TTL_MAX)) return io.json(res, 400, { error: `ttl: ${TTL_MIN} to ${TTL_MAX} seconds` });
    const key = a, E = body.entry, no = error => io.json(res, 409, { error });
    const idx = await deployed(), D = idx && idx.packages.find(p => p && p.key === key);
    // (fresh: a story this deploy does not have, asked for by name, 23 December 2026: every file is an upload, its base is '',
    // and it stands after the deploy's own in the index a page with the token reads; without the word it is refused as ever)
    if (!KEY.test(key) || (!D && body.fresh !== true)) return no(`${key}: not a package of this deploy`);
    if (!D && !idx) return no('the deploy has no packages/index.json');
    const held = keys.get(key), got = new Map();   // (path -> { buf } from a blob or this key's overlay, or { size } the deployed file)
    for (const [p, fp] of Object.entries(E.files)) {
      if (!nameOk(p) || typeof fp !== 'string') return no(`${String(p).slice(0, 80)}: neither uploaded nor the deployed file`);
      // (the deployed file first: the same bytes, served from the checkout, nothing copied)
      if (D && D.files && D.files[p] === fp) {
        let st = null;
        try { st = await fs.promises.stat(path.join(root, 'packages', key, ...p.split('/'))); } catch { st = null; }
        if (st && st.isFile()) { got.set(p, { size: st.size }); continue; }
      }
      const bl = blobs.get(fp + rule(p));
      if (bl) { got.set(p, { buf: bl.buf }); continue; }
      // (or the file this key's overlay already holds: a second put sends only what changed since the first)
      if (held && held.entry.files[p] === fp && held.files.has(p)) { got.set(p, { buf: held.files.get(p) }); continue; }
      return no(`${p}: neither uploaded nor the deployed file`);
    }
    if (E.fp !== fingerprint(Object.entries(E.files).map(([p, v]) => p + ' ' + v).join('\n'))) return no('the entry\'s fingerprint does not match its files');
    const sum = [...got.values()].reduce((n, g) => n + (g.buf ? g.buf.length : g.size), 0);
    if (E.bytes !== sum) return no(`the entry's bytes (${E.bytes}) are not its files' sizes (${sum})`);
    let sj = null;
    const sg = got.get('story.json');
    try { sj = sg ? JSON.parse((sg.buf ? sg.buf.toString('utf8') : await fs.promises.readFile(path.join(root, 'packages', key, 'story.json'), 'utf8')).replace(/^﻿/, '')) : null; } catch { sj = null; }
    const rest = Object.fromEntries(Object.entries(E).filter(([k]) => k !== 'fp' && k !== 'bytes' && k !== 'files'));
    // (story.json's order is not in the entry: the scan leaves it out, the index's order list carries it, v274. So it is
    // compared without it, as the scan writes it; an overlay keeps the deploy's order list. Before, every story with an
    // order was refused here: the bench, 4 December 2026)
    const sjE = isObj(sj) ? Object.fromEntries(Object.entries(sj).filter(([k]) => k !== 'order')) : null;
    if (!isObj(sjE) || !same(rest, sjE)) return no('story.json and the entry differ');
    if (E.key !== key) return no('story.json and the entry differ');
    if (D ? E.api !== D.api : !idx.packages.some(p => p && p.api === E.api)) return no(`the entry's api (${E.api}) is not the deployed one (${D ? D.api : 'no story here has it'})`);
    if (!D && !(E.files['main.js'] && E.files['story.json'])) return no(`${key}: a new story needs its main.js and its story.json`);
    if (E.needs !== undefined) {
      const v = await readJson('version.json'), n = v && v.shell && +v.shell.n;
      if (!(Number.isInteger(E.needs) && n && E.needs <= n)) return no(`${key} needs shell ${E.needs}, this deploy serves ${n || 'no known shell'}`);
    }
    const copy = new Map();
    for (const [p, g] of got) if (g.buf) copy.set(p, Buffer.from(g.buf));
    const add = [...copy.values()].reduce((n, x) => n + x.length, 0), old = keys.get(key);
    // (the uploads this commit takes are dropped below: counted once, not with their copies as well, or a new story over half
    // the cap could never be put, and its uploads would stand in another's way meanwhile; the review, 23 December 2026)
    const mine = new Set([...copy.keys()].map(p => E.files[p] + rule(p))), taken = [...mine].reduce((n, id) => n + (blobs.has(id) ? blobs.get(id).buf.length : 0), 0);
    if (bytesNow() - taken - (old ? old.bytes : 0) + add > MAX_ALL) return io.json(res, 413, { error: `an overlay's files and uploads are at most ${MAX_ALL >> 20} MB together: clear one (tools/bench/bench.mjs overlay clear)` });
    const now = Date.now(), until = now + Math.round(ttl * 1000);
    const base = D ? D.fp : '';
    keys.set(key, { fp: E.fp, base, at: now, until, entry: JSON.parse(JSON.stringify(E)), files: copy, bytes: add, sent: [...copy.keys()] });
    // (the uploads this commit copied are done with: dropped now, not by the sweep 15 minutes on, so status no longer says an
    // upload is waiting after a put and a clear: the Quest's first run. An upload it did not copy, the deployed file taken
    // instead, may be another put's at the same moment (blobs are kept by content): the sweep's)
    for (const id of mine) blobs.delete(id);
    fresh();
    log(`overlay ${key} ${D ? '' : '(new) '}on ${String(E.fp).slice(0, 8)} (${copy.size} files, ${Math.round(add / 1024)} KB) until ${hhmm(until)}`);
    return io.json(res, 200, { key, fp: E.fp, base, until, files: Object.keys(E.files).length, bytes: E.bytes });
  }

  // serve()'s segments (after its dot, backslash, NUL and appFile checks): { buf, type, fp }, { status: 404 }, or null (the
  // checkout's answer, as without an overlay)
  async function lookup(segs, url, req) {
    if (segs[0] !== 'packages' || !keys.size || !cookieOk(req)) return null;
    if (segs.length === 2 && segs[1] === 'index.json') {
      const j = await deployed();
      if (!j) return null;
      const have = new Set(j.packages.map(p => p && p.key));
      j.packages = j.packages.map(p => (p && keys.has(p.key) ? keys.get(p.key).entry : p)).concat([...keys].filter(([k]) => !have.has(k)).map(([, v]) => v.entry));   // (a new story after the deploy's own)
      const buf = Buffer.from(JSON.stringify(j, null, 2) + '\n');
      return { buf, type: typeOf('index.json'), fp: fingerprint(buf.toString('utf8')) };
    }
    const K = keys.get(segs[1]);
    if (!K || segs.length < 3) return null;
    const p = segs.slice(2).join('/'), fp = K.entry.files[p];
    if (fp === undefined) return { status: 404 };
    const buf = K.files.get(p);
    if (!buf) return null;   // (the deployed file, the same bytes)
    const v = url.searchParams.get('v');
    if (v !== null && v !== fp && !(p === 'main.js' && v === K.fp)) return null;   // (an address names its bytes: another v is the checkout's)
    return { buf, type: typeOf(p), fp };
  }

  // every 5 s with the bench's sweep: a key past its until goes (a new token); uploads 15 minutes old are dropped
  function sweep(now = Date.now()) {
    for (const [k, v] of [...keys]) if (now >= v.until) drop(k, 'expired');
    let n = 0;
    for (const [id, b] of [...blobs]) if (now - b.at > BLOB_MS) { blobs.delete(id); n++; }
    if (n) log(`overlay dropped ${n} blobs`);
  }
  return { api, lookup, sweep, ping: () => pub(false), next: () => pub(true) };
}
