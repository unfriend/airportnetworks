// node tools/logbook/pull.mjs <relay> <folder> [--dry]
// The developer logbook's folder (tools/logbook/README.md) brought down from a relay into a folder on this computer, through
// the relay itself: for a session that has the relay's password but not the bucket's keys (a fresh cloud session;
// tools/studio/r2sync.mjs pull needs those). It lists the relay's scene 'logbook' (GET /api/scenes/logbook) and fetches
// every file a logbook may hold, originals/data.json and img/<picture> (the same rule as tools/logbook/check.mjs and the
// page's), each through the signed link the listing gives (R2, as logbook.js reads it), else through the relay's own
// /scenes/logbook/<path>. Nothing else is written: a listed file of another name is left and said. A file already in the
// folder with the same size and the same bytes is kept (by the relay's sum where it gives one, else by the bytes
// fetched); a file that differs is written over. It never deletes. The folder must lie outside the repository (the
// logbook is for the team only and never goes into it). --dry says what it would fetch and writes nothing.
// Node's own modules only (fetch); through a proxy, NODE_USE_ENV_PROXY=1 has Node's fetch take HTTPS_PROXY.
// Plain http only to this computer (localhost, 127.0.0.1, ::1: the local test), so the password never crosses a network
// in clear text; redirects are followed by hand, never to plain http elsewhere, and the password only to the relay's own
// origin. A listed file is refused when its size is not a whole number or above the cap (a picture 2 MB as check.mjs,
// data.json 8 MB), and a download stops at the cap. Each file is written to a new <name>.part-... beside it and renamed
// into place, so a cut-off run leaves no half file; a folder img/ or originals/ that is a link is refused.
//
// The password: COLLAB_TOKEN in the environment, else asked for when the relay wants one (hidden; piped input: its first
// line), as tools/studio/push.mjs. It goes only into the Authorization header to the relay (never to a signed link, never
// into an address) and is never printed or kept.
import fs from 'node:fs';
import path from 'node:path';
import readline from 'node:readline';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const SCENE = 'logbook', DATA = 'originals/data.json';
// a picture's path: the same rule as check.mjs's PIC and logbook.js's
const PIC = /^img\/[A-Za-z0-9][A-Za-z0-9._-]{0,150}\.(jpe?g|png)$/i;
const takes = p => p === DATA || PIC.test(p);
const MAX_PIC = 2 << 20, MAX_DATA = 8 << 20, capOf = p => (p === DATA ? MAX_DATA : MAX_PIC);
const LOCAL = h => h === 'localhost' || h === '127.0.0.1' || h === '[::1]' || h === '::1';
const safe = u => u.protocol === 'https:' || (u.protocol === 'http:' && LOCAL(u.hostname));
const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');

const argv = process.argv.slice(2), flag = n => argv.includes('--' + n), pos = argv.filter(a => !a.startsWith('--'));
const DRY = flag('dry');
const USAGE = `usage: node tools/logbook/pull.mjs <relay> <folder> [--dry]
  <relay>   the relay's address, e.g. https://relay.example.org
  <folder>  where the logbook goes (originals/data.json and img/), outside the repository
  --dry     say what would be fetched, write nothing
The password from COLLAB_TOKEN, else asked for here (hidden). Through a proxy: NODE_USE_ENV_PROXY=1.`;
const die = (msg, code = 1) => { console.error(msg); process.exit(code); };
if (flag('help') || pos.length !== 2 || argv.some(a => a.startsWith('--') && a !== '--dry')) die(USAGE, 2);

let BASE;
try {
  const u = new URL(/^[a-z]+:\/\//i.test(pos[0]) ? pos[0] : 'https://' + pos[0]);
  u.protocol = u.protocol === 'ws:' ? 'http:' : u.protocol === 'wss:' ? 'https:' : u.protocol;
  if (!/^https?:$/.test(u.protocol) || u.username || u.password || u.search) throw new Error();
  BASE = u.origin + u.pathname.replace(/\/+$/, '');
} catch { die(`not a relay address: ${pos[0]}`, 2); }
if (!safe(new URL(BASE))) die(`${BASE}: plain http only to this computer (localhost, 127.0.0.1); elsewhere the password would cross the network in clear text. Use https.`, 2);

// the folder: never inside this checkout, nor the main checkout that holds it when this is a git worktree (each by its
// real path; as tools/nets/convert.mjs guards its --out)
const real = p => { try { return fs.realpathSync(p); } catch { return path.resolve(p); } };
function realOf(p) {
  let a = path.resolve(p);
  const rest = [];
  while (!fs.existsSync(a)) { const d = path.dirname(a); if (d === a) break; rest.unshift(path.basename(a)); a = d; }
  return path.join(real(a), ...rest);
}
function guarded() {
  const out = [real(REPO)];
  try {
    const g = path.join(REPO, '.git');
    if (fs.statSync(g).isFile()) {
      const m = /^gitdir:\s*(.+)$/m.exec(fs.readFileSync(g, 'utf8')), gd = m ? path.resolve(REPO, m[1].trim()).split(path.sep) : [], i = gd.lastIndexOf('.git');
      if (i > 0) out.push(real(gd.slice(0, i).join(path.sep) || path.sep));
    }
  } catch { /* no .git: only this copy is guarded */ }
  return out;
}
const caseless = process.platform === 'win32' || process.platform === 'darwin' ? x => x.toLowerCase() : x => x;
const inside = p => { const x = caseless(realOf(p)); return guarded().some(r => { r = caseless(r); return x === r || x.startsWith(r.endsWith(path.sep) ? r : r + path.sep); }); };
const DIR = path.resolve(pos[1]);
if (inside(DIR)) die(`${DIR} lies inside the repository: the logbook never goes into it (pick a folder outside it)`, 2);
const st0 = fs.statSync(DIR, { throwIfNoEntry: false });
if (st0 && !st0.isDirectory()) die(`not a folder: ${DIR}`, 2);

let TOKEN = process.env.COLLAB_TOKEN || '';
function hidden(question) {
  process.stderr.write(question);
  const stdin = process.stdin;
  if (!stdin.isTTY) {   // piped: the first line
    const rl = readline.createInterface({ input: stdin });
    return new Promise(resolve => {
      let got = false;
      rl.once('line', l => { got = true; rl.close(); process.stderr.write('\n'); resolve(l.trim()); });
      rl.once('close', () => { if (!got) resolve(''); });
    });
  }
  return new Promise(resolve => {
    let s = '';
    const done = () => { stdin.removeListener('data', on); stdin.setRawMode(false); stdin.pause(); process.stderr.write('\n'); };
    const on = chunk => {
      for (const c of chunk) {
        if (c === '\r' || c === '\n') { done(); return resolve(s); }
        if (c === '\u0003') { done(); process.exit(130); }          // Ctrl+C
        if (c === '\u007f' || c === '\b') s = s.slice(0, -1); else if (c >= ' ') s += c;
      }
    };
    stdin.setRawMode(true); stdin.setEncoding('utf8'); stdin.resume(); stdin.on('data', on);
  });
}
// why a fetch failed: the error's code, else its message with any address cut out (a signed link's never printed), and a
// hint about the proxy where one may be the cause
const PROXIED = !!(process.env.HTTPS_PROXY || process.env.https_proxy), ENV_PROXY = process.env.NODE_USE_ENV_PROXY === '1';
function reach(e) {
  const code = e.cause?.code || e.cause?.errors?.[0]?.code || '';
  const why = (code || e.cause?.message || e.message || 'failed').replace(/\b[a-z][a-z0-9+.-]*:\/\/\S+/gi, '<address>');
  const hint = PROXIED && !ENV_PROXY ? ': this computer goes out through a proxy (HTTPS_PROXY); set NODE_USE_ENV_PROXY=1, as in a cloud session'
    : !ENV_PROXY && /ECONNREFUSED|ETIMEDOUT|ENOTFOUND|EAI_AGAIN|ECONNRESET|CONNECT_TIMEOUT|407/.test(why) ? ': in a cloud session set NODE_USE_ENV_PROXY=1' : '';
  return why + hint;
}
// a GET that follows redirects by hand: at most five, never to plain http (but this computer's), the password only while
// on the first address's origin (dropped for good once a redirect leaves it)
async function get(url, auth) {
  let u = new URL(url);
  for (let hops = 0; ; hops++) {
    const r = await fetch(u, { headers: auth ? { Authorization: 'Bearer ' + TOKEN } : {}, redirect: 'manual' });
    if (![301, 302, 303, 307, 308].includes(r.status)) return r;
    const loc = r.headers.get('location');
    try { await r.body?.cancel(); } catch {}
    if (!loc) throw new Error(`${r.status} with no address to go to`);
    if (hops >= 5) throw new Error('more than five redirects');
    const n = new URL(loc, u);
    if (!safe(n)) throw new Error(`a redirect to ${n.protocol}//${n.host} refused (plain http)`);
    if (n.origin !== u.origin) auth = false;
    u = n;
  }
}
// a response's bytes, stopped once they pass the cap
async function capped(r, cap) {
  const len = Number(r.headers.get('content-length'));
  if (len > cap) { try { await r.body?.cancel(); } catch {} throw new Error(`${len} bytes, more than the cap of ${cap}`); }
  if (!r.body) return Buffer.alloc(0);
  const parts = [], rd = r.body.getReader();
  let n = 0;
  for (;;) {
    const { done, value } = await rd.read();
    if (done) break;
    n += value.length;
    if (n > cap) { try { await rd.cancel(); } catch {} throw new Error(`more than the cap of ${cap} bytes came`); }
    parts.push(value);
  }
  return Buffer.concat(parts.map(v => Buffer.from(v.buffer, v.byteOffset, v.length)));
}

// a GET from the relay, the password in its header; asks for the password once on the first 401. A failure to reach it
// ends the run while listing; for one file (soft) it fails only that file
async function relay(rel, soft = false) {
  for (let tries = 0; ; tries++) {
    let res;
    try {
      res = await get(BASE + rel, !!TOKEN);
    } catch (e) {
      if (soft) throw new Error(e.cause ? `could not reach the relay (${reach(e)})` : `the relay: ${e.message}`);
      die(e.cause ? `could not reach ${BASE}: ${reach(e)}` : `${BASE}: ${e.message}. Nothing written.`);
    }
    if (res.status === 401 && tries === 0) {
      if (TOKEN) die('That is not this relay\'s password (COLLAB_TOKEN). Nothing written.');
      TOKEN = await hidden('This relay needs its password: ');
      if (!TOKEN) die('No password given. Nothing written.');
      continue;
    }
    if (res.status === 401) die('That is not this relay\'s password. Nothing written.');
    if (res.status === 429) die(`${BASE} is holding this address back after too many wrong passwords: wait a minute. Nothing written.`);
    return res;
  }
}
async function relayJson(rel) {
  const r = await relay(rel);
  let text = '';
  try { text = (await capped(r, MAX_DATA)).toString('utf8'); } catch (e) { die(`${BASE}: the listing, ${e.message}. Nothing written.`); }
  let json = null;
  try { json = JSON.parse(text); } catch {}
  return { status: r.status, json, text };
}
const why = r => r.json?.error || `${r.status} ${r.text.slice(0, 120)}`;
const enc = encodeURIComponent, encPath = p => p.split('/').map(enc).join('/');

async function listing(q = '') {
  const r = await relayJson(`/api/scenes/${SCENE}${q}`);
  if (r.status === 404 && r.json?.error === 'no such scene') die(`${BASE} keeps no logbook folder (no scene "${SCENE}"). Nothing written.`);
  if (r.status !== 200 || !Array.isArray(r.json?.files)) die(`${BASE} answered ${why(r)} for the logbook's listing: is it a relay with --scenes? Nothing written.`);
  return new Map(r.json.files.filter(f => f && typeof f.path === 'string').map(f => [f.path, f]));
}
let files = await listing();
// a listed size must be a whole number of bytes under the file's cap: anything else is refused, never fetched
const sized = f => Number.isInteger(f.bytes) && f.bytes >= 0 && f.bytes <= capOf(f.path);
const all = [...files.values()].filter(f => takes(f.path)), left = [...files.keys()].filter(p => !takes(p));
const want = all.filter(sized), refused = all.filter(f => !sized(f));
// no folder img/ or originals/ that is a link (a write through it would land elsewhere, perhaps in the repository)
for (const d of ['img', 'originals']) {
  const l = fs.lstatSync(path.join(DIR, d), { throwIfNoEntry: false });
  if (l && !l.isDirectory()) die(`${path.join(DIR, d)} is ${l.isSymbolicLink() ? 'a link' : 'not a folder'}: refused. Nothing written.`, 2);
}
if (!want.some(f => f.path === DATA) && !refused.some(f => f.path === DATA)) die(`The logbook on ${BASE} has no ${DATA}. Nothing written.`);

// the relay's sums for the files of the same size here (?sums=1: R2 md5, a folder of scenes the first 16 hex digits of the
// SHA-256), asked a few paths at a time as push.mjs asks
const local = p => path.join(DIR, ...p.split('/'));
const sizeHere = p => { const s = fs.statSync(local(p), { throwIfNoEntry: false }); return s && s.isFile() ? s.size : -1; };
const ask = want.filter(f => sizeHere(f.path) === f.bytes);
for (let i = 0; i < ask.length;) {
  let q = '?sums=1';
  for (let k = 0; i < ask.length; i++, k++) { const add = '&path=' + enc(ask[i].path); if (k && q.length + add.length > 3000) break; q += add; }
  for (const [p, f] of await listing(q)) if (files.has(p) && (f.md5 || f.sha256)) files.set(p, { ...files.get(p), md5: f.md5, sha256: f.sha256 });
}
const sumOf = (buf, algo) => { const d = crypto.createHash(algo).update(buf).digest('hex'); return algo === 'sha256' ? d.slice(0, 16) : d; };
// the same here as there? true, false, or null (the same size, the relay gives no sum)
function sameHere(f) {
  if (sizeHere(f.path) !== f.bytes) return false;
  const algo = typeof f.md5 === 'string' && f.md5 ? 'md5' : typeof f.sha256 === 'string' && f.sha256 ? 'sha256' : '';
  if (!algo) return null;
  return sumOf(fs.readFileSync(local(f.path)), algo) === f[algo];
}

// a file's bytes: by its signed link (no password: the link carries its own signature; listed again once when refused, as
// the page does), else by the relay's own address for it (the password in the header)
async function bytesOf(p) {
  for (let tries = 0; ; tries++) {
    const f = files.get(p), signed = f && typeof f.url === 'string' && /^https:\/\//.test(f.url);
    let r;
    if (signed) {
      try { r = await get(f.url, false); } catch (e) { throw new Error(e.cause ? `could not reach the bucket's link (${reach(e)})` : `the bucket's link: ${e.message}`); }
      if (!r.ok && (r.status === 403 || r.status === 400) && tries === 0) { files = await listing(); continue; }
    } else r = await relay(`/scenes/${SCENE}/${encPath(p)}`, true);
    if (!r.ok) { try { await r.body?.cancel(); } catch {} throw new Error(`${r.status}${signed ? ' from the bucket\'s link' : ' from the relay'}`); }
    return capped(r, capOf(p));
  }
}

const kb = n => (n < 1e6 ? (n / 1e3).toFixed(1) + ' kB' : (n / 1e6).toFixed(2) + ' MB');
console.log(`${BASE} scene "${SCENE}" -> ${DIR}${DRY ? ' (dry: nothing written)' : ''}`);
for (const p of left) console.log(`  not part of a logbook, left there: ${p}`);
let kept = 0, wrote = 0, failed = 0, would = 0;
for (const f of refused) { failed++; console.log(`  ${f.path} REFUSED: the listing gives ${Number.isInteger(f.bytes) ? f.bytes + ' bytes, more than the cap of ' + capOf(f.path) : 'no whole number of bytes'}; not fetched`); }
for (const f of want) {
  const s = sameHere(f);
  if (s) { kept++; continue; }
  if (DRY) { would++; console.log(`  would fetch ${f.path} (${kb(f.bytes)})${s === null ? ': the same size here, compared by its bytes' : sizeHere(f.path) >= 0 ? ': different here' : ''}`); continue; }
  let buf;
  try { buf = await bytesOf(f.path); } catch (e) { failed++; console.log(`  ${f.path} FAILED: ${e.message}`); continue; }
  if (buf.length !== f.bytes) { failed++; console.log(`  ${f.path} FAILED: ${buf.length} bytes came, the listing says ${f.bytes}; not written`); continue; }
  const to = local(f.path), had = sizeHere(f.path) >= 0, old = sizeHere(f.path) === buf.length ? fs.readFileSync(to) : null;
  if (old && old.equals(buf)) { kept++; continue; }
  fs.mkdirSync(path.dirname(to), { recursive: true });
  const part = `${to}.part-${process.pid}-${crypto.randomBytes(4).toString('hex')}`;
  try { fs.writeFileSync(part, buf, { flag: 'wx' }); fs.renameSync(part, to); }
  catch (e) { try { fs.unlinkSync(part); } catch {} failed++; console.log(`  ${f.path} FAILED: not written (${e.code || e.message})`); continue; }
  wrote++;
  console.log(`  ${f.path} (${kb(buf.length)})${had ? ', written over the one here' : ''}`);
}
console.log(DRY ? `${would} to fetch, ${kept} the same here${failed ? `, ${failed} REFUSED` : ''}` : `${wrote} written, ${kept} the same here (kept)${failed ? `, ${failed} FAILED` : ''}` +
  (failed ? '' : `: check it with node tools/logbook/check.mjs ${DIR}`));
process.exit(failed ? 1 : 0);
