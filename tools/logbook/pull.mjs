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
const reach = e => e.cause?.code || e.cause?.errors?.[0]?.code || e.cause?.message || e.message;

// a GET from the relay, the password in its header; asks for the password once on the first 401
async function relay(rel) {
  for (let tries = 0; ; tries++) {
    let res;
    try {
      res = await fetch(BASE + rel, { headers: TOKEN ? { Authorization: 'Bearer ' + TOKEN } : {}, redirect: 'follow' });
    } catch (e) { die(`could not reach ${BASE}: ${reach(e)}`); }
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
  const r = await relay(rel), text = await r.text();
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
const want = [...files.values()].filter(f => takes(f.path)), left = [...files.keys()].filter(p => !takes(p));
if (!files.has(DATA)) die(`The logbook on ${BASE} has no ${DATA}. Nothing written.`);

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
      try { r = await fetch(f.url, { redirect: 'follow' }); } catch (e) { throw new Error(`could not reach the bucket's link (${reach(e)})`); }
      if (!r.ok && (r.status === 403 || r.status === 400) && tries === 0) { files = await listing(); continue; }
    } else r = await relay(`/scenes/${SCENE}/${encPath(p)}`);
    if (!r.ok) throw new Error(`${r.status}${signed ? ' from the bucket\'s link' : ' from the relay'}`);
    return Buffer.from(await r.arrayBuffer());
  }
}

const kb = n => (n < 1e6 ? (n / 1e3).toFixed(1) + ' kB' : (n / 1e6).toFixed(2) + ' MB');
console.log(`${BASE} scene "${SCENE}" -> ${DIR}${DRY ? ' (dry: nothing written)' : ''}`);
for (const p of left) console.log(`  not part of a logbook, left there: ${p}`);
let kept = 0, wrote = 0, failed = 0, would = 0;
for (const f of want) {
  const s = sameHere(f);
  if (s) { kept++; continue; }
  if (DRY) { would++; console.log(`  would fetch ${f.path} (${kb(f.bytes)})${s === null ? ': the same size here, compared by its bytes' : sizeHere(f.path) >= 0 ? ': different here' : ''}`); continue; }
  let buf;
  try { buf = await bytesOf(f.path); } catch (e) { failed++; console.log(`  ${f.path} FAILED: ${e.message}`); continue; }
  if (typeof f.bytes === 'number' && buf.length !== f.bytes) { failed++; console.log(`  ${f.path} FAILED: ${buf.length} bytes came, the listing says ${f.bytes}; not written`); continue; }
  const to = local(f.path), had = sizeHere(f.path) >= 0, old = sizeHere(f.path) === buf.length ? fs.readFileSync(to) : null;
  if (old && old.equals(buf)) { kept++; continue; }
  fs.mkdirSync(path.dirname(to), { recursive: true });
  fs.writeFileSync(to, buf);
  wrote++;
  console.log(`  ${f.path} (${kb(buf.length)})${had ? ', written over the one here' : ''}`);
}
console.log(DRY ? `${would} to fetch, ${kept} the same here` : `${wrote} written, ${kept} the same here (kept)${failed ? `, ${failed} FAILED` : ''}` +
  (failed ? '' : `: check it with node tools/logbook/check.mjs ${DIR}`));
process.exit(failed ? 1 : 0);
