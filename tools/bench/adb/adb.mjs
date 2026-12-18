#!/usr/bin/env node
// The headset bench's adb helper (tools/bench/SPEC.md, section 9), for the owner's computer: Windows, macOS or Linux,
// Node 22, no packages. It finds the Quest over adb, keeps it awake (and puts that back on exit), opens the test site's
// bench address in Quest Browser, presses the page's Enter AR with a real input event after every page load (DevTools
// over adb's port forward), runs the relay's `to: 'adb'` jobs, and attaches the headset's own frame statistics (the
// VrApi log lines) to each bench job's result. Bench mode works without it; this is an extra.
// Wireless (v240): `wireless` switches the headset's adb to Wi-Fi once (on the cable), remembers its address outside the
// repository (configFile()), and every command then finds it over Wi-Fi by itself, so the headset can sit on its charger.
// The shorter loop (SPEC 26, 27, 29): `--phone` drives an Android phone's Chrome instead (its page jobs, its battery and
// thermal rows, pictures of the bench page only, through DevTools); a `trace` step reduces a DevTools trace to a small
// table on this computer; a `record` step tries the Quest's screen recording (an experiment) and keeps the video here.
// Straight to the relay (SPEC 40): a `systrace` step sends its raw text and names file there, gzip-compressed, beside its
// reduced record; a `preflight` step reads (and with fix=true sets) this headset's bench-day settings and sends the row.
//   node tools/bench/adb/adb.mjs [check|wake|open|enter|stats|shot|watch|wireless [off]] [--site url] [--relay url] ...
// NOTES_RELAY and NOTES_TOKEN as tools/notes/notes.mjs takes them: the password is never printed, logged or written. Without
// NOTES_TOKEN, watch and check take the passwords file's relay-password for the same relay (SPEC 42.16; fleet.mjs reads it).
import { execFile, spawn } from 'node:child_process';
import { createInterface } from 'node:readline';
import { fileURLToPath } from 'node:url';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import zlib from 'node:zlib';
import { systraceReducer, parseCats, parsePolicies, parsePs, mergePs, SYS_CATS, KGSL, KGSL_FILES } from './systrace.mjs';

const USAGE = `Usage: node tools/bench/adb/adb.mjs [command] [options]
Commands:
  check   find the headset (or with --phone the phone), the browser's DevTools and the bench page, and say what each is
          doing (the default); a headset's fleet care too: heat, Wi-Fi, storage, the app in front, the proximity override
  wake    keep the headset awake until Ctrl+C (the proximity override, read back every minute), then put that back
  open    open the bench address in Quest Browser
  enter   press the page's Enter AR (or VR) once and say what happened
  stats   read the headset's VrApi frame statistics for --sec seconds (default 30) and print them (a phone: its battery
          and thermal status every 5 s)
  shot    take a device screenshot (--out <file>; default the system's temporary folder; a phone: the bench page only)
  watch   all of it until Ctrl+C: awake, open, Enter after every page load, the relay's adb jobs (systrace among them:
          SPEC 38, its raw text sent to the relay too, SPEC 40.1; preflight, SPEC 40.3), frame statistics onto each bench
          job (also: --watch); reconnects by itself when the headset drops, at a new address too (found by its serial
          number); fleet care once a minute, sent with each ask for a job
  wireless      with the headset on the cable: switch its adb to Wi-Fi and remember the address, so the cable can go
                and the headset can charge; every command then finds it over Wi-Fi
  wireless off  forget the address and switch the headset's adb back to the cable
Options:
  --site <url>       the test site (default https://stories.lab.lbi-netmed.com/)
  --relay <url>      the relay (default NOTES_RELAY, else the site's origin)
  --serial <s>       which device, when adb sees more than one
  --adb <path>       adb itself (default: adb on the PATH); a .mjs or .js file is run with Node (a stand-in)
  --xr ar|vr         what the page's Enter button asks for (default ar)
  --no-awake         leave the headset's sleep alone
  --once             watch: one round, then stop
  --sec <n>          stats: how long to read (default 30)
  --out <file>       shot: where to save
  --press-gap <s>    at most one press in this many seconds on one page load (default 15)
  --port <n>         wireless: the headset's adb port on Wi-Fi (default 5555)
  --phone            an Android phone instead of the Quest: the one device that is not a Quest (or --serial); run a
                     second helper with it beside the Quest's
  --browser <pkg>    the browser's package (default com.android.chrome with --phone, else com.oculus.browser); for the
                     phone a separate one is advised: --browser com.chrome.beta
  --keep-traces <dir>  keep each trace and systrace step's raw trace there (on this computer; it covers every tab, or
                     every process); a systrace's raw text goes to the relay as well, with or without it (SPEC 40.1)
  --name <name>      watch: the name this headset goes by (fleet watch starts one helper per named headset with it); the
                     relay lists the helper by it, so the cloud's --hs takes it
  --password-file <file>, --no-password-file   watch and check without NOTES_TOKEN: the passwords file whose relay-password
                     is taken (default FLEET_PASSWORD_FILE, else ~/fleet-passwords.txt; only when its relay line is absent or
                     names this relay; SPEC 42.13, 42.16), or none (fleet watch gives its helpers the password itself)
Several headsets at once, each by a name, over Wi-Fi: node tools/bench/adb/adb.mjs fleet (add, pair, mark, list, preflight,
  shot, lu, realign, reopen, watch; at an event: open, prox, setup, ready, console, mirror; node tools/bench/adb/adb.mjs fleet --help)
Environment: NOTES_TOKEN (the relay's password; never printed; it wins over the passwords file), NOTES_RELAY, FLEET_PASSWORD_FILE.
Exit: 0 fine, 1 an error or usage, 2 the relay refused, 3 no headset or phone (none, several, or not allowed), 4 not
entered.`;

// ---------- options ----------

const HERE = path.dirname(fileURLToPath(import.meta.url));
const COMMANDS = ['check', 'wake', 'open', 'enter', 'stats', 'shot', 'watch', 'wireless'];
const O = { cmd: 'check', site: 'https://stories.lab.lbi-netmed.com/', relay: '', serial: '', adb: 'adb', xr: '',
  awake: true, once: false, sec: 30, out: '', gap: 15, port: 5555, off: false, userSerial: false, phone: false, browser: '', keep: '', name: '',
  pwFile: '', noPwFile: false };
// (L3) fleet.mjs runs adb through the same calls, with its own --adb
export function useAdb(p) { if (p) O.adb = p; }
// (L3) a headset's name: a letter, then up to 15 letters, digits or -, lower case; never eight letters and digits alone
// (that reads as a bench page's id, which the cloud's --hs also takes) nor `all`
export const NAME_RE = /^[a-z][a-z0-9-]{0,15}$/;
export const nameWhy = (n) => (!NAME_RE.test(n) ? 'a name is a letter, then up to 15 letters, digits or - (lower case), such as q3a'
  : /^[a-z0-9]{8}$/.test(n) ? 'a name of eight letters and digits reads as a bench page\'s id: choose a shorter or longer one, such as q3a'
  : n === 'all' ? '"all" means every headset: choose another name' : '');
// (SPEC 26: the device this helper drives, in what it says)
const DEV = () => (O.phone ? 'phone' : 'headset');
const BROWSER = () => (O.browser === 'com.oculus.browser' ? 'Quest Browser' : O.browser === 'com.android.chrome' ? 'Chrome' : O.browser === 'com.chrome.beta' ? 'Chrome Beta' : 'the browser (' + O.browser + ')');
// (SPEC 42.16: without NOTES_TOKEN, watch and check take the passwords file's relay-password, set in main)
let TOKEN = process.env.NOTES_TOKEN || '';

export class Fail extends Error { constructor(msg, code = 1) { super(msg); this.code = code; } }

function parseArgs(argv) {
  const a = argv.slice();
  const val = (f) => { const v = a.shift(); if (v == null || v.startsWith('--')) throw new Fail(f + ' needs a value.\n\n' + USAGE); return v; };
  let named = false;
  while (a.length) {
    const x = a.shift();
    if (x === '--help' || x === '-h') { console.log(USAGE); process.exit(0); }
    else if (x === '--watch') O.cmd = 'watch';
    else if (x === '--site') O.site = val(x);
    else if (x === '--relay') O.relay = val(x);
    else if (x === '--serial') O.serial = val(x);
    else if (x === '--adb') O.adb = val(x);
    else if (x === '--xr') { O.xr = val(x); if (!/^(ar|vr)$/.test(O.xr)) throw new Fail('--xr is ar or vr.'); }
    else if (x === '--no-awake') O.awake = false;
    else if (x === '--once') O.once = true;
    else if (x === '--sec') { O.sec = +val(x); if (!(O.sec > 0 && O.sec <= 3600)) throw new Fail('--sec is 1 to 3600.'); }
    else if (x === '--out') O.out = val(x);
    else if (x === '--press-gap') { O.gap = +val(x); if (!(O.gap >= 0)) throw new Fail('--press-gap is a number of seconds.'); }
    else if (x === '--port') { O.port = +val(x); if (!(Number.isInteger(O.port) && O.port >= 1024 && O.port <= 65535)) throw new Fail('--port is 1024 to 65535.'); }
    else if (x === '--phone') O.phone = true;
    else if (x === '--browser') { O.browser = val(x); if (!/^[a-zA-Z][\w]*(\.[a-zA-Z_][\w]*)+$/.test(O.browser) || O.browser.length > 100) throw new Fail('--browser is an Android package name, such as com.chrome.beta.'); }
    else if (x === '--keep-traces') O.keep = path.resolve(val(x));
    else if (x === '--name') { O.name = String(val(x)).toLowerCase(); const w = nameWhy(O.name); if (w) throw new Fail('--name: ' + w + '.'); }
    // (EV look, hold-lock hold-9: fleet watch's word that this helper knows a hold set from the laptop, SPEC 42.2; it changes
    // nothing here, fleet open and the console read it in the process list)
    else if (x === '--password-file') O.pwFile = val(x);
    else if (x === '--no-password-file') O.noPwFile = true;
    else if (x === '--holds') { const v = val(x); if (!/^\d{1,2}$/.test(v)) throw new Fail('--holds is a number.'); }
    else if (!x.startsWith('-') && !named && COMMANDS.includes(x)) { O.cmd = x; named = true; }
    else if (O.cmd === 'wireless' && (x === 'off' || x === 'on') && !O.off) O.off = x === 'off';
    else throw new Fail('Not understood: ' + x + '\n\n' + USAGE);
  }
  let site;
  try { site = new URL(O.site); } catch { throw new Fail('--site is not an address: ' + O.site); }
  if (!/^https?:$/.test(site.protocol)) throw new Fail('--site must be http or https.');
  site.hash = ''; site.search = '';
  O.site = site.href;
  if (/['"\s\\`$]/.test(O.site)) throw new Fail('--site may not contain quotes, spaces, backslashes, backticks or $.');
  O.relay = (O.relay || process.env.NOTES_RELAY || site.origin).replace(/\/+$/, '');
  if (O.pwFile && O.noPwFile) throw new Fail('--password-file or --no-password-file, not both.');
  O.userSerial = !!O.serial;
  // (SPEC 26.2: the phone's page opens with no benchxr unless --xr asks for one, an experiment; the Quest's with ar)
  if (!O.xr && !O.phone) O.xr = 'ar';
  O.browserGiven = !!O.browser;   // (SPEC 26.2: a socket not tied to a --browser given is never used)
  O.browser = O.browser || (O.phone ? 'com.android.chrome' : 'com.oculus.browser');
  if (/\.(cmd|bat)$/i.test(O.adb)) throw new Fail('--adb: give adb itself (adb.exe) or a .mjs stand-in, not a .cmd or .bat file.');
}

// ---------- saying things (the password never) ----------

const scrub = (s) => { s = String(s); return TOKEN && TOKEN.length >= 4 ? s.split(TOKEN).join('***') : s; };
const stamp = () => new Date().toTimeString().slice(0, 8);
const say = (m) => console.log(scrub('[' + stamp() + '] ' + m));
const warn = (m) => console.error(scrub('[' + stamp() + '] ' + m));
const said = new Map();
// a message said once until it changes (a watch loop repeats itself every two seconds)
function sayOnce(key, m, err) { if (said.get(key) === m) return; said.set(key, m); (err ? warn : say)(m); }
const forget = (key) => said.delete(key);

// ---------- adb ----------

const isScript = () => /\.(mjs|cjs|js)$/i.test(O.adb);
const adbCmd = (args) => isScript() ? [process.execPath, [O.adb].concat(args)] : [O.adb, args];
const serialArgs = () => (O.serial ? ['-s', O.serial] : []);

export function adbRaw(args, { binary = false, timeout = 20000 } = {}) {
  const [cmd, full] = adbCmd(args);
  return new Promise((res) => {
    execFile(cmd, full, { encoding: binary ? 'buffer' : 'utf8', timeout, maxBuffer: 64 << 20, windowsHide: true }, (err, out, errOut) => {
      if (err && err.code === 'ENOENT') return res({ ok: false, missing: true, out: binary ? Buffer.alloc(0) : '', err: 'adb was not found' });
      // (code: the exit code when it ended by itself, null when it was ended (killed: the timeout))
      res({ ok: !err, out: out == null ? '' : out, err: String(errOut || '') + (err && !errOut ? String(err.message || err) : ''), code: !err ? 0 : Number.isInteger(err.code) ? err.code : null, killed: !!(err && err.killed) });
    });
  });
}
// (EV, SPEC 42.3) adb with its standard input written and closed: fleet setup's Wi-Fi join sends its one command line this way
// (adb -s <serial> shell -T, the line on stdin), so the network's password never shows in this computer's process list. The
// same answer as adbRaw's; nothing of the input is kept or said here
export function adbIn(args, input, { timeout = 20000 } = {}) {
  const [cmd, full] = adbCmd(args);
  return new Promise((res) => {
    let out = '', err = '', done = false;
    const end = (r) => { if (!done) { done = true; clearTimeout(t); res(r); } };
    let ch;
    try { ch = spawn(cmd, full, { stdio: ['pipe', 'pipe', 'pipe'], windowsHide: true }); } catch (e) { return res({ ok: false, out: '', err: String(e.message || e), code: null }); }
    const t = setTimeout(() => { try { ch.kill(); } catch {} end({ ok: false, out, err: err || 'no end in time', code: null, killed: true }); }, timeout);
    ch.on('error', (e) => end(e.code === 'ENOENT' ? { ok: false, missing: true, out: '', err: 'adb was not found' } : { ok: false, out, err: String(e.message || e), code: null }));
    ch.stdout.on('data', (d) => { out += d; });
    ch.stderr.on('data', (d) => { err += d; });
    ch.on('close', (code) => end({ ok: code === 0, out, err, code }));
    ch.stdin.on('error', () => {});
    ch.stdin.end(input);
  });
}
const adb = (args, o) => adbRaw(serialArgs().concat(args), o);
function noAdb() {
  return new Fail('adb was not found. Install Android platform tools (https://developer.android.com/tools/releases/platform-tools), ' +
    'put adb on the PATH, or give --adb <path to adb>.', 3);
}

// `adb devices -l`: the headset is the one device whose model names a Quest
export function parseDevices(text) {
  const out = [];
  for (const line of String(text).split(/\r?\n/)) {
    if (!line.trim() || /^List of devices/.test(line) || line.startsWith('*')) continue;
    const m = line.match(/^(\S+)\s+(\S+)(.*)$/);
    if (!m) continue;
    const d = { serial: m[1], state: m[2] };
    for (const kv of m[3].trim().split(/\s+/)) { const i = kv.indexOf(':'); if (i > 0) d[kv.slice(0, i)] = kv.slice(i + 1); }
    out.push(d);
  }
  return out;
}

// a device over Wi-Fi: adb names it by its address (192.168.1.23:5555), or by its mDNS name when the system paired it
export const isNet = (s) => /^(\d{1,3}\.){3}\d{1,3}:\d+$|^\[[0-9a-f:]+\]:\d+$|_adb-tls-connect\._tcp/i.test(String(s || ''));
export const isQuest = (d) => /quest/i.test(d.model || '') || /eureka|hollywood|seacliff|panther|monterey/i.test(d.product || '');
// (L3, 8 December 2026: the owner's two Quest 3 and two Quest 2) which Quest, in plain words: adb's model (Quest_3, Quest_2,
// Quest_3S, Quest_Pro, Quest) with its underscore as a space, else the product's code name; '' when neither says
const QUEST_CODES = { eureka: 'Quest 3', panther: 'Quest 3S', hollywood: 'Quest 2', seacliff: 'Quest Pro', monterey: 'Quest', vr_monterey: 'Quest' };
export function modelName(d) {
  const m = String((d && d.model) || '').replace(/_/g, ' ').trim();
  if (/^(Meta |Oculus )?Quest\b/i.test(m)) return m.replace(/^(Meta |Oculus )/i, '').replace(/^quest/i, 'Quest');
  const p = String((d && (d.product || d.device)) || '').toLowerCase();
  return QUEST_CODES[p] || m || '';
}
// (SPEC 26.2: with --phone the one ready device that is not a Quest; a Quest beside it is ignored)
const isMine = (d) => (O.phone ? !isQuest(d) : isQuest(d));
const desc = (d) => d.serial + ' (' + (d.model || d.product || 'unknown model') + ', ' + (d.net ? 'Wi-Fi, ' : '') + d.state + ')';
export async function listDevices() {
  const r = await adbRaw(['devices', '-l']);
  if (r.missing) throw noAdb();
  if (!r.ok) throw new Fail('adb could not list devices: ' + r.err.trim(), 3);
  return parseDevices(r.out).map((d) => Object.assign(d, { net: isNet(d.serial) }));
}

// ---------- the remembered Wi-Fi address (outside the repository; never the relay's password) ----------

// macOS and Linux: ~/.config/airportnetworks-bench/adb.json (or $XDG_CONFIG_HOME); Windows: %APPDATA%\airportnetworks-bench
export function configFile(env = process.env, plat = process.platform, home = os.homedir()) {
  const base = plat === 'win32' ? (env.APPDATA || path.join(home, 'AppData', 'Roaming')) : (env.XDG_CONFIG_HOME || path.join(home, '.config'));
  return path.join(base, 'airportnetworks-bench', 'adb.json');
}
// (SPEC 26.2: a phone's address under `phone`, beside the headset's at the top)
// (L5 fix round: { c, bad }: bad when the file is there but does not read as an object, so that no writer puts a near-empty file
// over it: several helpers under fleet watch share it, and a write is a temporary file renamed over it, never a half-written one)
export function cfgRead(f = configFile()) {
  let t;
  try { t = fs.readFileSync(f, 'utf8'); } catch (e) { return { c: {}, bad: e.code === 'ENOENT' ? '' : e.code || 'unreadable' }; }
  try { const c = JSON.parse(t); return c && typeof c === 'object' && !Array.isArray(c) ? { c, bad: '' } : { c: {}, bad: 'not an object' }; } catch { return { c: {}, bad: 'not JSON' }; }
}
export function cfgRaw() { return cfgRead().c; }
// the file read again just before a change is merged in; null (said once) when it cannot be read: nothing is written then
function cfgFresh() {
  const r = cfgRead();
  if (!r.bad) return r.c;
  warn(configFile() + ' could not be read (' + r.bad + '): left as it is, nothing written (fix or remove it by hand).');
  return null;
}
function loadCfg() {
  const r = cfgRaw(), c = O.phone ? r.phone : r;
  return c && typeof c.addr === 'string' && isNet(c.addr) ? c : null;
}
function saveCfg(c) {
  const f = configFile();
  // (EV, SPEC 42.2: read again and written under the file's lock, so a hold or a name another process writes meanwhile stays)
  cfgUpdate((raw) => {
    const mine = { addr: c.addr, serial: c.serial || '', model: c.model || '', at: new Date().toISOString() };
    const all = O.phone ? Object.assign(pickCfg(raw), { phone: mine }) : Object.assign(mine, raw.phone ? { phone: raw.phone } : {});
    if (raw.fleet && typeof raw.fleet === 'object') all.fleet = raw.fleet;   // (L3: the named headsets stay, fleet.mjs's)
    if (raw.held && typeof raw.held === 'object') all.held = raw.held;   // (HO review: the reopen's holds stay, 41.5)
    return all;
  }, cfgWarn);
  return f;
}
const pickCfg = (r) => (typeof r.addr === 'string' ? { addr: r.addr, serial: r.serial || '', model: r.model || '', at: r.at || '' } : {});
// forget this device's address (the other's stays); the file goes when nothing is left
function forgetCfg() {
  cfgUpdate((raw) => {
    const rest = O.phone ? pickCfg(raw) : raw.phone ? { phone: raw.phone } : {};
    if (raw.fleet && typeof raw.fleet === 'object') rest.fleet = raw.fleet;   // (L3: the named headsets stay)
    if (raw.held && typeof raw.held === 'object') rest.held = raw.held;   // (HO review: the reopen's holds stay, 41.5)
    return rest;
  }, cfgWarn);
}
// (EV review) why a write did not happen, in words: the file there but not read, or its lock held by another of these tools
export const cfgSay = (bad) => (bad === 'locked' ? 'stayed locked by another of these tools for ' + LOCK_WAIT / 1000 + ' s (' + path.basename(configFile()) + '.lock)' : 'could not be read (' + bad + ')');
const cfgWarn = (bad) => warn(configFile() + ' ' + cfgSay(bad) + ': left as it is, nothing written' + (bad === 'locked' ? '; the next change tries again.' : ' (fix or remove it by hand).'));
// (EV, SPEC 42.2) Every change to adb.json from any process of these tools (each helper under fleet watch, fleet open, setup,
// mark, the console) is made under one lock, adb.json.lock beside it, created exclusively and carrying its owner's pid and a
// random word: the file read again inside the lock, the change merged, the lock checked to be still this process's, the whole
// written by a rename, the lock let go only when it is still this process's. So no two writers lose each other's change (EV's
// critique: fleet open's four holds written while a helper saves its address). A lock older than LOCK_STALE ms is a writer
// that died between its two steps: taken over by renaming it aside (a rename only one process wins), and only when the lock
// put aside is the one judged stale (its words and its file the same; a fresh one taken by mistake is linked back). A lock
// not got in LOCK_WAIT ms (longer than LOCK_STALE, so a dead writer's is always taken over first) is never gone around:
// nothing is written and bad('locked') is called (EV review). The wait is synchronous (Atomics.wait), as every writer here is.
// f(raw) returns false (nothing to write), an object (written instead of raw) or anything else (raw written as changed); an
// empty result takes the file away, as forgetCfg did. bad(why) is called, and nothing written, when the file is there but does
// not read, or stays locked. { wrote, bad }
const LOCK_STALE = 4000, LOCK_WAIT = 6000, NAP = new Int32Array(new SharedArrayBuffer(4));
const lockWords = (L) => { try { return fs.readFileSync(L, 'utf8'); } catch { return null; } };
export function cfgUpdate(f, bad) {
  const file = configFile(), L = file + '.lock', me = process.pid + ' ' + Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
  try { fs.mkdirSync(path.dirname(file), { recursive: true, mode: 0o700 }); } catch {}
  let got = false, noLock = false;
  const end = Date.now() + LOCK_WAIT;
  while (!got && Date.now() < end) {
    let fd = null;
    try { fd = fs.openSync(L, 'wx', 0o600); }
    catch (e) {
      // (EV look, hold-lock hold-5: on Windows a lock another process is removing answers EPERM, EACCES or EBUSY for a moment:
      // waited for as a lock; only a folder where no lock can be made at all is written as before, without one)
      if (['EPERM', 'EACCES', 'EBUSY'].includes(e.code)) { Atomics.wait(NAP, 0, 0, 15); continue; }
      if (e.code !== 'EEXIST') { noLock = true; break; }
      let st = null, was = null;
      try { st = fs.statSync(L); was = fs.readFileSync(L, 'utf8'); } catch { continue; }   // (let go meanwhile: tried again at once)
      if (Date.now() - st.mtimeMs > LOCK_STALE) {
        const aside = L + '.' + me.replace(' ', '-');
        try { fs.renameSync(L, aside); } catch { continue; }   // (another took it over first)
        let now = null;
        try { now = fs.statSync(aside); } catch {}
        const same = now && lockWords(aside) === was && (!st.ino || now.ino === st.ino);
        if (!same) { try { fs.linkSync(aside, L); } catch {} }   // (a fresh lock taken by mistake: put back, unless a newer one stands)
        try { fs.rmSync(aside, { force: true }); } catch {}
        continue;
      }
      Atomics.wait(NAP, 0, 0, 15);
      continue;
    }
    try { fs.writeSync(fd, me); got = true; } catch { noLock = true; } finally { try { fs.closeSync(fd); } catch {} }
    if (!got) { try { if (lockWords(L) === '') fs.rmSync(L, { force: true }); } catch {} }
  }
  if (!got && !noLock) { if (bad) bad('locked'); return { wrote: false, bad: 'locked' }; }
  try {
    const r = cfgRead(file);
    if (r.bad) { if (bad) bad(r.bad); return { wrote: false, bad: r.bad }; }
    const w = f(r.c);
    if (w === false) return { wrote: false, bad: '' };
    const all = w && typeof w === 'object' ? w : r.c;
    // (the lock still this process's: one taken over meanwhile, a process stopped for longer than LOCK_STALE, writes nothing)
    if (got && lockWords(L) !== me) { if (bad) bad('locked'); return { wrote: false, bad: 'locked' }; }
    if (Object.keys(all).length) writeCfg(all); else if (fs.existsSync(file)) fs.rmSync(file, { force: true });
    return { wrote: true, bad: '' };
  } finally { if (got && lockWords(L) === me) { try { fs.rmSync(L, { force: true }); } catch {} } }
}
export function writeCfg(all) {
  const f = configFile();
  // (v246: the folder 0700 and the file 0600, its address and serial this user's alone; chmod too, for a file or folder
  // made before with wider rights)
  fs.mkdirSync(path.dirname(f), { recursive: true, mode: 0o700 });
  try { fs.chmodSync(path.dirname(f), 0o700); } catch (e) { /* not ours to change (Windows): as it is */ }
  // (L5 fix round: written whole to a file of this process's own, then renamed over the old one, so no other helper ever reads
  // half a file)
  const tmp = f + '.tmp-' + process.pid;
  fs.writeFileSync(tmp, JSON.stringify(all, null, 2) + '\n', { mode: 0o600 });
  try { fs.chmodSync(tmp, 0o600); } catch (e) { /* as above */ }
  // (Windows, the file held open elsewhere, by a scanner for a moment: the rename tried again for about a second, EV look hold-lock
  // hold-10, and only then written in place, which a reader may find half written)
  for (let i = 0; ; i++) {
    try { fs.renameSync(tmp, f); return; }
    catch (e) { if (i < 20 && ['EPERM', 'EACCES', 'EBUSY'].includes(e.code)) { Atomics.wait(NAP, 0, 0, 50); continue; } }
    fs.writeFileSync(f, fs.readFileSync(tmp)); fs.rmSync(tmp, { force: true }); return;
  }
}
export const RESTART = 'Wireless adb is off after a restart: plug the cable in once and run: node tools/bench/adb/adb.mjs wireless';

// adb connect, quietly and briefly (adb connect may hang until the network gives up: the timeout ends it)
export async function connectQuiet(addr, ms = 6000) {
  const e = (await listDevices().catch(() => [])).find((d) => d.serial === addr);
  if (e && e.state === 'device') return { ok: true, text: 'already connected' };
  if (e && e.state === 'offline') await adbRaw(['disconnect', addr], { timeout: 4000 });   // (a stale entry blocks a new one)
  const r = await adbRaw(['connect', addr], { timeout: ms });
  const text = (String(r.out) + ' ' + String(r.err)).trim().split(/\r?\n/)[0] || (r.ok ? '' : 'no answer');
  return { ok: /connected to/i.test(text) && !/fail|cannot|unable/i.test(text), refused: /refused/i.test(text), text };
}
// a connected entry may say offline or connecting for a moment
export async function settle(addr, ms = 3000) {
  const end = Date.now() + ms;
  for (;;) {
    const all = await listDevices();
    const e = all.find((d) => d.serial === addr);
    if (!e || e.state === 'device' || e.state === 'unauthorized' || Date.now() > end) return all;
    await sleep(500);
  }
}
export async function hwSerial(s) {
  const r = await adbRaw(['-s', s, 'shell', 'getprop', 'ro.serialno'], { timeout: 6000 });
  const v = r.ok ? String(r.out).trim() : '';
  return /^[\w.-]{4,64}$/.test(v) ? v : '';
}

// ---------- adb's mDNS (a headset found again after its port or address changed; L3, moved here for L5) ----------

const hostPort = (s) => /^(\d{1,3}\.){3}\d{1,3}:\d{1,5}$/.test(String(s || '')) && String(s).split(':')[0].split('.').every((x) => +x <= 255) && +String(s).split(':')[1] > 0 && +String(s).split(':')[1] <= 65535;
// `adb mdns services`: [{ inst: 'adb-<serial>-<6 letters>', type: '_adb-tls-connect._tcp', addr: 'ip:port', serial }]
export function parseMdns(text) {
  const out = [];
  for (const line of String(text || '').split(/\r?\n/)) {
    const m = line.trim().match(/^(\S+)\s+(_adb[\w-]*\._tcp)\.?\s+(\S+)$/);
    if (!m || !hostPort(m[3])) continue;
    const s = m[1].match(/^adb-(.+?)(?:-[A-Za-z0-9]{6})?$/);
    out.push({ inst: m[1], type: m[2], addr: m[3], serial: s ? s[1] : '' });
  }
  return out;
}
// (L3 fix round) an mDNS entry for the remembered serial, its instance name matched against the serial itself (`adb-<serial>`,
// or, as adb names a paired one, `adb-<serial>-` and six letters or digits), not parseMdns's cut, which takes a serial that
// itself ends in `-` and six letters or digits for a shorter one
export function mdnsHas(m, serial) {
  if (!m || !serial) return false;
  const i = String(m.inst || ''), p = 'adb-' + serial;
  return i === p || (i.startsWith(p + '-') && /^[A-Za-z0-9]{6}$/.test(i.slice(p.length + 1)));
}
export async function mdnsList() {
  const r = await adbRaw(['mdns', 'services'], { timeout: 8000 });
  return r.ok ? parseMdns(r.out) : [];
}
export const connectType = (t) => t === '_adb-tls-connect._tcp' || t === '_adb._tcp';
// several Quest entries: one headset seen twice (the cable and Wi-Fi) is one headset, matched by its serial number (or,
// unread, by its model and the remembered address); the Wi-Fi one is taken when it is the remembered one
async function oneHeadset(quests, cfg) {
  const keys = [];
  for (const d of quests) {
    const hw = await hwSerial(d.serial);
    d.hw = hw;
    keys.push((d.model || '') + '|' + (hw || (cfg && (d.serial === cfg.addr || d.serial === cfg.serial) && cfg.serial) || d.serial));
  }
  if (new Set(keys).size !== 1) {
    // (untested whether a Quest gives the same serial over Wi-Fi: if not, the remembered pair still counts as one, i.e.
    // exactly one cable entry that is the headset `wireless` saved, and the remembered address, the same model)
    const w = quests.find((d) => d.net && cfg && d.serial === cfg.addr), u = quests.filter((d) => !d.net);
    if (!(quests.length === 2 && w && u.length === 1 && cfg.serial && (u[0].hw || u[0].serial) === cfg.serial && (w.model || '') === (u[0].model || ''))) return quests;
  }
  const pick = quests.find((d) => d.net && cfg && d.serial === cfg.addr) || quests.find((d) => !d.net) || quests[0];
  pick.twice = true;
  return [pick];
}

// The headset. usb: the cable only (for `wireless`); connect: false never tries the remembered address.
async function findDevice({ usb = false, connect = true } = {}) {
  const cfg = usb ? null : loadCfg();
  let all = await listDevices();
  if (O.serial) {
    if (usb && isNet(O.serial)) throw new Fail('--serial ' + O.serial + ' is a Wi-Fi address; this step needs the headset on the cable (give its serial, or none).', 3);
    if (connect && isNet(O.serial) && !all.some((d) => d.serial === O.serial && d.state === 'device')) {
      const c = await connectQuiet(O.serial);
      all = c.ok ? await settle(O.serial) : all;
      if (!c.ok && c.refused) sayOnce('restart', RESTART, true);
    }
    const d = all.find((x) => x.serial === O.serial);
    if (!d) throw new Fail('adb does not see the device ' + O.serial + '. It sees: ' + (all.map(desc).join('; ') || 'nothing') + '.', 3);
    if (d.state === 'unauthorized') throw unauth(d.net);
    if (d.state !== 'device') throw new Fail('The device ' + O.serial + ' is ' + d.state + (d.net ? ': is the headset awake and on the same Wi-Fi?' : ': unplug it and plug it in again.'), 3);
    if (!O.phone && !isQuest(d)) say('Note: ' + desc(d) + ' does not say it is a Quest; using it as asked.');
    if (O.phone && isQuest(d)) say('Note: ' + desc(d) + ' says it is a Quest; using it as a phone, as asked.');
    return d;
  }
  // no Quest on the cable and a remembered address not connected: adb connect to it first
  let tried = null;
  if (connect && cfg && !all.some((d) => d.state === 'device' && !d.net && isMine(d)) && !all.some((d) => d.serial === cfg.addr && d.state === 'device')) {
    tried = await connectQuiet(cfg.addr);
    if (tried.ok) all = await settle(cfg.addr);
  }
  const pool = usb ? all.filter((d) => !d.net) : all;
  const ready = pool.filter((d) => d.state === 'device');
  let quests = ready.filter(isMine);
  if (quests.length > 1) quests = await oneHeadset(quests, cfg);
  if (quests.length === 1) { O.serial = quests[0].serial; return quests[0]; }
  if (O.phone) {
    if (quests.length > 1) throw new Fail('adb sees more than one phone: ' + quests.map(desc).join('; ') + '. Say which with --serial <serial>.', 3);
    const un = pool.find((d) => d.state === 'unauthorized');
    if (un) throw unauth(un.net);
    let pre = tried && !tried.ok ? 'The phone did not answer over Wi-Fi at ' + cfg.addr + ' (' + tried.text + '). Or: ' : '';
    throw new Fail(pre + 'No phone found by adb' + (ready.length ? ' (it sees only ' + ready.map(desc).join('; ') + ')' : '') + '. Plug the phone in with a data cable, ' +
      'switch developer options and USB debugging on for it, and allow this computer when the phone asks. Then \'adb devices\' lists it.', 3);
  }
  if (quests.length > 1 || (!quests.length && ready.length > 1)) {
    throw new Fail('adb sees more than one device: ' + (quests.length ? quests : ready).map(desc).join('; ') + '. Say which with --serial <serial>' +
      (quests.length > 1 ? ', or serve every headset at once, each by a name: node tools/bench/adb/adb.mjs fleet watch (tools/bench/adb/README.md, "Several headsets over Wi-Fi")' : '') + '.', 3);
  }
  const un = pool.find((d) => d.state === 'unauthorized');
  if (un) throw unauth(un.net);
  if (ready.length === 1) throw new Fail('adb sees one device, but it does not say it is a Quest: ' + desc(ready[0]) + '. If it is the headset, give --serial ' + ready[0].serial + '.', 3);
  if (pool.length) throw new Fail('adb sees ' + pool.map(desc).join('; ') + ', but none is ready: unplug the headset and plug it in again.', 3);
  let pre = usb ? 'No headset on the cable (this step needs it, once). ' : '';
  if (tried && !tried.ok) {
    pre = 'The headset did not answer over Wi-Fi at ' + cfg.addr + ' (' + tried.text + '). ' +
      (tried.refused ? RESTART + '. ' : 'Is it awake and on the same Wi-Fi as this computer? ') + 'Or: ';
  }
  throw new Fail(pre + 'No headset found by adb. Plug the Quest in with a data cable, switch developer mode on for it in the Meta Horizon app ' +
    "(Devices, Headset settings, Developer mode), put it on and allow USB debugging (tick Always allow). Then 'adb devices' lists it.", 3);
}
const unauth = (net) => new Fail(O.phone
  ? 'The phone is connected but has not allowed this computer yet. Unlock it, allow USB debugging (tick Always allow from this computer), then run this again.'
  : net
  ? 'The headset answered over Wi-Fi but has not allowed this computer yet. Put it on, look for the question about debugging, allow it (tick Always allow), then run this again.'
  : 'The headset is connected but has not allowed this computer yet. Put it on, allow USB debugging (tick Always allow from this computer), then run this again.', 3);

// ---------- the battery (adb shell dumpsys battery) ----------

// { level (%), status (2 charging, 3 discharging, 4 not charging, 5 full), plugged ('AC', 'USB', 'Wireless' or ''),
// charging, full, tempC } or null
export function parseBattery(text) {
  const t = String(text == null ? '' : text);
  const g = (k) => { const m = t.match(new RegExp('^\\s*' + k + ':\\s*(.+?)\\s*$', 'mi')); return m ? m[1] : null; };
  const n = (k) => { const v = g(k); return v != null && /^-?\d+$/.test(v) ? +v : null; };
  const level = n('level');
  if (level == null) return null;
  const scale = n('scale') || 100, status = n('status'), temp = n('temperature');
  const plugged = ['AC', 'USB', 'Wireless', 'Dock'].find((k) => g(k + ' powered') === 'true') || '';
  return { level: Math.round(level * 100 / scale), status, plugged, charging: status === 2 || (status == null && !!plugged), full: status === 5, tempC: temp == null ? null : temp / 10 };
}
export function batteryText(b) {
  if (!b) return 'battery unknown';
  const how = b.full ? 'full' + (b.plugged ? ' (' + b.plugged + ')' : '')
    : b.charging ? 'charging' + (b.plugged ? ' (' + b.plugged + ')' : '')
    : b.plugged ? 'on ' + b.plugged + ' power but not charging (the port gives too little)' : 'not charging';
  return b.level + ' %, ' + how + (b.tempC != null ? ', ' + b.tempC + ' C' : '');
}
const batteryLow = (b) => b && b.level < 20 && !b.charging && !b.full;
const LOW = 'The battery is below 20 % and not charging: put the headset on its charger (the cable can go: node tools/bench/adb/adb.mjs wireless).';
let BAT = null;   // the last reading, with its time
// (HO review: a battery reading older than this is not sent to the relay as the battery: the reads failed since. The battery is
// read once a minute even while a job runs, unlike the care's other looks: a dumpsys battery is cheap, and a measuring job's
// statistics carry it, withBattery; tools/bench/SPEC.md 41.5)
const BAT_STALE = 5 * 60 * 1000;
async function readBattery() {
  const r = await adb(['shell', 'dumpsys', 'battery'], { timeout: 8000 });
  const b = r.ok ? parseBattery(r.out) : null;
  if (b) BAT = Object.assign(b, { at: Date.now() });
  return b;
}

// ---------- a phone's own statistics (SPEC 26.4) ----------

// `dumpsys thermalservice`'s Thermal Status (0 none ... 6 shutdown), or null
export function parseThermal(text) {
  const m = String(text == null ? '' : text).match(/^\s*Thermal Status:\s*(\d)\s*$/mi);
  return m ? +m[1] : null;
}
export const PHONE_COLS = ['t', 'level', 'tempC', 'thermal'];
const PH = { rows: [], keep: 30 * 60 * 1000 };
// every 5 s: the battery (level, temperature) and the thermal status, on the phone's clock (hNow: the page's Date.now())
async function phoneTick() {
  if (LINK.lost) return;
  const b = await readBattery().catch(() => null);
  const r = await adb(['shell', 'dumpsys', 'thermalservice'], { timeout: 8000 });
  const th = r.ok ? parseThermal(r.out) : null;
  if (!b && th == null) return;
  const t = hNow();
  PH.rows.push([t, b ? b.level : null, b ? b.tempC : null, th]);
  while (PH.rows.length && PH.rows[0][0] < t - PH.keep) PH.rows.shift();
}
// the rows of a job's seconds, as the /adb body's `phone` (vrapi null)
export function phoneFor(rows, from, to) {
  const R = rows.filter((x) => x[0] >= from && x[0] <= to);
  if (!R.length) return { vrapi: null, phone: null, notes: "no phone rows in the job's seconds (battery and thermal status are read every 5 s)" };
  const v = (k) => R.map((x) => x[PHONE_COLS.indexOf(k)]).filter((x) => typeof x === 'number');
  const first = (k) => { const a = v(k); return a.length ? a[0] : null; }, last = (k) => { const a = v(k); return a.length ? a[a.length - 1] : null; };
  const th = v('thermal');
  return { vrapi: null, phone: { from, to, n: R.length, cols: PHONE_COLS, rows: R.slice(-3600),
    all: { tempC0: first('tempC'), tempC1: last('tempC'), thermalMax: th.length ? Math.max(...th) : null, level0: first('level'), level1: last('level') } },
  notes: 'phone: ' + R.length + ' rows (battery and thermal status every 5 s)' };
}

// ---------- fleet care (L5, SPEC 39): heat, Wi-Fi, storage, the app in front, the proximity override ----------
// Ideas from github.com/phfr/qfleetctrlr (GPL), written fresh: nothing copied. Each reader answers null (or a field null)
// where a build or a Quest 2 lacks the command, never a crash; check, watch and fleet list and preflight share them.

const TEMP_KIND = { 0: 'cpu', 1: 'gpu', 2: 'battery', 3: 'skin' };
export const THERMAL_WORDS = ['none', 'light', 'moderate', 'severe', 'critical', 'emergency', 'shutdown'];
// `dumpsys thermalservice` lists temperatures under two headings: *Cached temperatures:* (what the service last kept for each
// sensor, changed only when its driver reports a change, so one can be hours old) and *Current temperatures from HAL:* (read
// as the dump is made). A heading is a line ending its words in a colon, with no braces (an entry is Temperature{...}); a
// section runs to the next heading. heatSections: { hal, cached } the text under each (null: no such heading)
const HEADING = /^\s*[A-Za-z][^{}\n]*:/;
export function heatSections(text) {
  const out = { hal: null, cached: null };
  let cur = null;
  for (const line of String(text == null ? '' : text).split(/\r?\n/)) {
    if (!/\{/.test(line) && HEADING.test(line)) {
      cur = /^\s*Current temperatures\b/i.test(line) ? 'hal' : /^\s*Cached temperatures\b/i.test(line) ? 'cached' : null;
      if (cur && out[cur] == null) out[cur] = '';
      // (an entry on the heading's own line, after its colon)
      if (cur) out[cur] += line.slice(line.indexOf(':') + 1) + '\n';
      continue;
    }
    if (cur) out[cur] += line + '\n';
  }
  return out;
}
// Sensors known by name, from real reports only (a Quest 3's of 18 December 2026, shim/thermal-q3.mjs; no Quest 2's yet):
// the headset's own estimate of its surface (type 3, beside the board sensors soc-usr, pcb*-usr, rf-usr and the cameras'); the
// cell's readings among the type-2 ones, best first (its own, the fuel gauge's, the virtual one); the power chip's zone (type 2,
// pm8550b_tz: 58 C while the cell read 41 C)
const SURFACE = new Set(['surf-virt-usr']);
const CELL = [(n) => n === 'battery', (n) => /^bq\d/.test(n), (n) => n === 'batt-virt-usr'];
const POWER_CHIP = /^pm[a-z0-9]*_tz$/;
const SHORT_NAME = /^[A-Za-z0-9_-]{1,16}$/;
// the readings of a text (Temperature{mValue=36.4, mType=0, mName=cpu-0, ...}: type 0 CPU, 1 GPU, 2 battery, 3 skin; others,
// such as 6 and 7, the current limiter's levels, never read): the hottest of each kind, but surface (the surface estimate, when
// named; then skin is the hottest other type 3, a board sensor, skinName its name), battery (the cell's reading when one is
// named, else the hottest type 2 but the power chip's) and power (the power chip's zone)
function heatTemps(t) {
  const o = { cpu: null, gpu: null, battery: null, skin: null, surface: null, power: null, skinName: null };
  const cells = [];
  let n = 0;
  for (const m of String(t || '').matchAll(/Temperature\{mValue=(-?\d+(?:\.\d+)?), mType=(\d+)(?:, mName=([^,}\s]*))?/g)) {
    const k = TEMP_KIND[m[2]], v = Math.round(+m[1] * 10) / 10, name = m[3] || '';
    if (!k || !(v > -40 && v < 200)) continue;
    n++;
    if (k === 'skin' && SURFACE.has(name)) { if (o.surface == null || v > o.surface) o.surface = v; continue; }
    if (k === 'battery' && POWER_CHIP.test(name)) { if (o.power == null || v > o.power) o.power = v; continue; }
    if (k === 'battery') { const r = CELL.findIndex((f) => f(name)); if (r >= 0) { cells.push([r, v]); continue; } }
    if (o[k] == null || v > o[k]) { o[k] = v; if (k === 'skin') o.skinName = SHORT_NAME.test(name) ? name : null; }
  }
  if (cells.length) o.battery = cells.sort((a, b) => a[0] - b[0])[0][1];
  return n ? o : null;
}
// `dumpsys thermalservice`: its Thermal Status (0 none to 6 shutdown) and the hottest reading of each kind, degrees C, from the
// current section when it lists one (from: 'hal'), else the cached section (from: 'cached': an older system, the HAL not ready,
// or its section empty), else any reading in the text (a dump without headings: 'cached' too, as nothing says it is current);
// null when neither a status nor a reading. (18 December 2026: q3u's CPU 87 C and GPU 86.9 C in every reading for five hours
// while its skin rose and fell: the hottest over both sections, as this read before, most likely kept an old cached value)
export function parseHeat(text) {
  const t = String(text == null ? '' : text), s = heatSections(t), status = parseThermal(t);
  const hal = heatTemps(s.hal), temps = hal || heatTemps(s.cached != null ? s.cached : t);
  if (status == null && !temps) return null;
  return Object.assign({ status }, temps || { cpu: null, gpu: null, battery: null, skin: null, surface: null, power: null, skinName: null }, { from: hal ? 'hal' : temps ? 'cached' : null });
}
// the hottest of CPU, GPU and skin (on a Quest 3 a board sensor; the battery warms on its charger: said apart), for a table's
// cell; heatKind says which it is (board for the skin kind when the headset names its surface estimate: then that one is not
// the surface); heatCell: the surface estimate first, when named, then that hottest
const hottest = (a) => a.filter((x) => x != null).reduce((m, x) => (m == null || x > m ? x : m), null);
export const heatTop = (h) => (h ? hottest([h.cpu, h.gpu, h.skin]) : null);
export const heatKind = (h, top = heatTop(h)) => (top == null ? '' : top === h.cpu ? 'CPU' : top === h.gpu ? 'GPU' : h.surface != null ? 'board' : 'skin');
export function heatCell(h) {
  const top = heatTop(h), s = h && h.surface != null ? h.surface + ' C surface' : '';
  return [s, top != null ? top + ' C ' + heatKind(h, top) : ''].filter(Boolean).join(', ');
}
// HOT (SPEC 39.3): the thermal status 2 (moderate) or more, the system's own word that it holds the headset back, and nothing
// else. The temperatures are shown, never judged: on 9 December 2026 all four bench headsets, mostly idle and at thermal status
// 0, read skin or battery 53 to 64 C and CPU or GPU 58 to 87 C, so the review's 48 C and 85 C lines flagged every one of them;
// and the first system trace showed why (a Quest 3's skin and battery types are board sensors: the battery type read 58 to
// 63 C while the cell read 41 C). The 87 C CPU of that day was an old cached reading: until 18 December parseHeat took the
// hottest over the cached and the current sections alike, and q3u's CPU read 87 C, unmoved, for five hours that day; its report
// of that day (shim/thermal-q3.mjs) read CPU 68.9 C and GPU 66.5 C from the HAL, and showed what the other two kinds are on a
// Quest 3: the hottest type 3 a board sensor beside the chip (soc-usr 60.2 C, the chip's own thresholds) and the headset's
// surface estimate apart (surf-virt-usr 39.6 C, thresholds from 48 C); the hottest type 2 the power chip's zone (pm8550b_tz
// 57.8 C) and the cell apart (battery 41 C). So the surface estimate, where named, is what a person reads as its heat.
export const HOT_STATUS = 2;
// (what is sent as heat: the surface estimate where the headset names one; else the hottest skin or battery kind, as before)
export const heatBody = (h) => (!h ? null : h.surface != null ? h.surface : hottest([h.skin, h.battery, h.power]));
export const heatSoc = (h) => (h ? hottest([h.cpu, h.gpu]) : null);         // (sent as soc)
export const heatHot = (h) => !!h && h.status != null && h.status >= HOT_STATUS;
export function heatText(h) {
  if (!h) return 'heat unknown (no dumpsys thermalservice)';
  // (with the surface estimate named, the skin kind is a board sensor: said so, with its name)
  const sf = h.surface != null, board = sf && h.skinName ? ' (' + h.skinName + ')' : '';
  const p = [['surface', h.surface], ['CPU', h.cpu], ['GPU', h.gpu], [sf ? 'board' : 'skin', h.skin, board], ['battery', h.battery], ['power chip', h.power]]
    .filter(([, v]) => v != null).map(([k, v, x]) => k + ' ' + v + ' C' + (x || ''));
  return (p.length ? p.join(', ') + (h.from === 'cached' ? ' (cached: the system listed no current readings)' : '') : 'no temperatures listed') + (h.status != null ? ', thermal status ' + h.status + ' (' + (THERMAL_WORDS[h.status] || '?') + ')' : '');
}
// `cmd wifi status` (Android 11 and later), else `dumpsys wifi`'s mWifiInfo line: { on, connected, ssid, rssi (dBm), mbps, mhz }
// or null. The network's name stays on this computer: it is never sent to the relay.
export function parseWifi(text) {
  const t = String(text == null ? '' : text);
  if (/Wi-?Fi is disabled/i.test(t)) return { on: false, connected: false, ssid: '', rssi: null, mbps: null, mhz: null };
  const g = (re) => { const m = t.match(re); return m ? m[1] : null; };
  let ssid = g(/Wifi is connected to "([^"\n]*)"/i) ?? g(/\bSSID: "([^"\n]*)"/) ?? g(/\bSSID: ([^,"\n]+?),/);
  if (ssid != null && /^<unknown ssid>$|^0x$/i.test(ssid.trim())) ssid = '';
  const n = (re) => { const v = g(re); return v == null ? null : +v; };
  let rssi = n(/\bRSSI: (-?\d+)/);
  if (rssi != null && !(rssi > -127 && rssi < 0)) rssi = null;   // (-127: no signal measured, not connected)
  const mbps = n(/\bLink speed: (\d+)\s*Mbps/i), mhz = n(/\bFrequency: (\d+)\s*MHz/i);
  if (ssid == null && rssi == null) return /Wi-?Fi is enabled|Wifi is not connected/i.test(t) ? { on: true, connected: false, ssid: '', rssi: null, mbps: null, mhz: null } : null;
  const connected = !/Wifi is not connected|Supplicant state: (DISCONNECTED|SCANNING|INACTIVE)/i.test(t) && (rssi != null || !!ssid);
  return { on: true, connected, ssid: String(ssid || '').replace(/[\u0000-\u001f\u007f]/g, '').slice(0, 32), rssi, mbps, mhz };
}
const bars = (r) => (r == null ? '' : r >= -55 ? 'good' : r >= -67 ? 'fair' : r >= -75 ? 'weak' : 'poor');
export function wifiText(w) {
  if (!w) return 'Wi-Fi unknown (no cmd wifi status or dumpsys wifi)';
  if (!w.on) return 'Wi-Fi off';
  if (!w.connected) return 'Wi-Fi on, not connected';
  return (w.ssid ? '"' + w.ssid + '"' : 'a network whose name is hidden') + (w.rssi != null ? ', ' + w.rssi + ' dBm (' + bars(w.rssi) + ')' : '') +
    (w.mbps ? ', ' + w.mbps + ' Mbit/s' : '') + (w.mhz ? ', ' + (w.mhz >= 5900 ? '6' : w.mhz >= 4900 ? '5' : '2.4') + ' GHz' : '');
}
// `df /sdcard` (toybox: 1K-blocks, Used, Available; older toolbox: sizes such as 25.5G): { totalGB, freeGB } or null
export function parseDf(text) {
  const L = String(text == null ? '' : text).split(/\r?\n/).filter((l) => l.trim());
  const unit = { K: 1 / 1048576, M: 1 / 1024, G: 1, T: 1024 }, gb = (v) => { const m = String(v).match(/^(\d+(?:\.\d+)?)([KMGT])$/); return m ? +m[1] * unit[m[2]] : null; };
  // (plain numbers are 1K blocks, with or without toybox's "1K-blocks" heading)
  for (const l of L.slice(1)) {
    const p = l.trim().split(/\s+/);
    if (p.length >= 4 && /^\d+$/.test(p[1]) && /^\d+$/.test(p[3])) return { totalGB: Math.round(+p[1] / 1048576 * 10) / 10, freeGB: Math.round(+p[3] / 1048576 * 10) / 10 };
    if (p.length >= 4 && gb(p[1]) != null && gb(p[3]) != null) return { totalGB: Math.round(gb(p[1]) * 10) / 10, freeGB: Math.round(gb(p[3]) * 10) / 10 };
  }
  return null;
}
// The system's own windows, never an app in front: the shell and home, the system bars and panels it draws, the lock screen, the
// guardian (L5: "the visible tasks without the shell's own (vrshell, systemux, the control bars)")
export const SHELL_APPS = /^com\.oculus\.(?:vrshell|systemux|shellenv|os\.vrlockscreen|guardian|systemdriver|vrguardianservice|os\.clearactivity|vrshell\.home)$|^com\.android\.systemui$/;
// `dumpsys activity activities`: { resumed: [packages], visible: [packages without the shell's], front: the first app in front that
// is not the shell's (resumed first, then visible), or '' when only the shell shows }, or null when it lists no activity at all
export function parseFront(text) {
  const t = String(text == null ? '' : text), resumed = [], visible = [];
  const add = (a, p) => { if (p && !a.includes(p)) a.push(p); };
  for (const m of t.matchAll(/(?:mResumedActivity|ResumedActivity|topResumedActivity|mFocusedActivity)[:=]\s*ActivityRecord\{[0-9a-f]+ u\d+ ([A-Za-z][\w.]*)\//g)) add(resumed, m[1]);
  // (Android 12 and later say visible on the task's line, Android 10 on the activity's own lines)
  let taskVis = null, cur = null, any = resumed.length > 0;
  for (const line of t.split(/\r?\n/)) {
    const task = line.match(/^\s*\*\s*Task\{.*?\svisible=(true|false)\b/);
    if (task) { taskVis = task[1] === 'true'; cur = null; continue; }
    if (/^\s*(?:Task id #|\* TaskRecord|Stack #|Display #|\* Task\{)/.test(line)) { taskVis = null; cur = null; }
    const h = line.match(/^\s*\*\s*Hist\s*#\d+:\s*ActivityRecord\{[0-9a-f]+ u\d+ ([A-Za-z][\w.]*)\//);
    if (h) { cur = h[1]; any = true; if (taskVis) add(visible, cur); continue; }
    if (cur && /(?:^|\s)(?:visible|nowVisible|mVisible)=true\b/.test(line)) add(visible, cur);
  }
  if (!any) return null;
  const mine = (p) => !SHELL_APPS.test(p);
  return { resumed, visible: visible.filter(mine), front: resumed.find(mine) || visible.find(mine) || '' };
}
// `dumpsys vrpowermanager`'s "Virtual proximity state: CLOSE": the word in capitals, or null when the build reports none
export function parseProx(text) {
  const m = String(text == null ? '' : text).match(/Virtual proximity state:\s*([A-Za-z_]+)/i);
  return m ? m[1].toUpperCase() : null;
}
// `dumpsys package <pkg>`: its versionName and its runtime permissions asked for ({ name: granted }); null when not installed
export function parsePackage(text) {
  const t = String(text == null ? '' : text), v = t.match(/\bversionName=([\w.+-]{1,64})/);
  if (!v && !/Package \[/.test(t)) return null;
  const perms = {};
  for (const m of t.matchAll(/^\s*([a-z][\w.]*\.permission\.[A-Z_]+): granted=(true|false)/gm)) perms[m[1]] = perms[m[1]] === true || m[2] === 'true';
  return { version: v ? v[1] : '', perms };
}
// (to the relay, SPEC 39.4: numbers and fixed words only, never a network's or an app's name)
export function frontWord(f, browser, pageOpen) {
  if (!f) return '';
  if (!f.front) return 'shell';
  if (f.front === browser) return pageOpen ? 'page' : 'browser';
  return 'other';
}
// One look at a headset's care (run: how adb is asked, this helper's device by default; fleet.mjs gives each headset's own).
// Each part null where its command is refused or says nothing readable.
export async function careOf(run, { browser = 'com.oculus.browser', front = true, prox = true } = {}) {
  const sh = (args, ms = 10000) => run(['shell'].concat(args), { timeout: ms });
  const [th, wf, df, act, vp] = await Promise.all([
    sh(['dumpsys', 'thermalservice']),
    sh(['cmd', 'wifi', 'status']),
    sh(['df', '/sdcard']),
    front ? sh(['dumpsys', 'activity', 'activities'], 15000) : null,
    prox ? sh(['dumpsys', 'vrpowermanager']) : null,
  ]);
  let wifi = wf.ok ? parseWifi(wf.out) : null;
  // (Android 10, a Quest 2 on an older build: no cmd wifi; dumpsys wifi's first lines of mWifiInfo, grepped on the headset)
  if (!wifi) { const d = await sh(["dumpsys wifi | grep -m 4 -E 'Wi-Fi is|Wifi is|mWifiInfo'"]); wifi = d.ok ? parseWifi(d.out) : null; }
  let disk = df.ok ? parseDf(df.out) : null;
  if (!disk) { const d = await sh(['df', '/data']); disk = d.ok ? parseDf(d.out) : null; }
  return { heat: th.ok ? parseHeat(th.out) : null, wifi, disk, front: act && act.ok ? parseFront(act.out) : null, prox: vp && vp.ok ? parseProx(vp.out) : vp ? undefined : null, browser };
}
export function careLines(c, { pageOpen = null, browserName = 'Quest Browser' } = {}) {
  const L = ['Heat: ' + heatText(c.heat) + '.', 'Wi-Fi: ' + wifiText(c.wifi) + '.', 'Storage: ' + (c.disk ? c.disk.freeGB + ' GB free of ' + c.disk.totalGB + ' GB' + (c.disk.freeGB < 2 ? ' (LOW: recordings and captures may fail)' : '') : 'unknown (df refused)') + '.'];
  if (c.front !== undefined) {
    const f = c.front;
    L.push('In front: ' + (!f ? 'unknown (dumpsys activity refused)' : !f.front ? 'only the system shell (home, library or its panels): ' + browserName + ' is not open in front'
      : f.front === c.browser ? browserName + (pageOpen === false ? ', but no bench page of the site is open' : '') : f.front + ' (NOT ' + browserName + ': the headset has left the page)') +
      (f && f.visible.length > 1 ? '; also visible: ' + f.visible.filter((p) => p !== f.front).join(', ') : '') + '.');
  }
  return L;
}

// the minute's looks (fleet care, the proximity override read back): BENCH_ADB_LOOK_MS shortens them for the helper's own test
const LOOK_MS = Math.max(200, +process.env.BENCH_ADB_LOOK_MS || 60 * 1000);
// Keeping the headset awake. The commands differ between headset software versions; each entry says where it comes
// from. None of them changes a stored setting. A command that is refused is said once, and the rest carry on.
const AWAKE = {
  on: [
    // Meta's power manager (com.oculus.vrpowermanager): behave as if the proximity sensor were covered, so the headset
    // neither sleeps nor dims while unworn. Meta's own advice for automated testing (Quest system software since about
    // v30; the owner's headset also has its sensor covered and its sleep set to four hours, so this is belt and braces).
    { what: 'proximity sensor held as covered', args: ['shell', 'am', 'broadcast', '-a', 'com.oculus.vrpowermanager.prox_close'] },
  ],
  every: 5 * 60 * 1000, // where the build cannot be read back (no "Virtual proximity state"): sent again every five minutes
  look: LOOK_MS,        // read back every minute (L5): sent again at once when it no longer reads CLOSE, and after a restart
  off: [
    // The same power manager: hand the proximity sensor back to the hardware (ends the "automation" state prox_close
    // began). Older system software used com.oculus.vrpowermanager.prox_open for this; automation_disable is the one
    // Meta documents now.
    { what: 'proximity sensor given back', args: ['shell', 'am', 'broadcast', '-a', 'com.oculus.vrpowermanager.automation_disable'] },
  ],
};
let awakeOn = false, awakeTimer = null;
// (plan row OL, 16 December 2026; SPEC 45) the sleep step: the hold let go as the headset taken off, for sec seconds, then
// held again (or given back to the sensor when this helper holds nothing, --no-awake) and the wake-up key. Which broadcast
// lets a Quest sleep differs between system software versions (AWAKE.off above), so both are sent: automation_disable (the
// one Meta documents now: the sensor given back, so an uncovered sensor reads the headset as off a head) and prox_open
// (older software: "Virtual proximity state: OPEN"); then dumpsys power is read until it says asleep, and when it does not
// the sleep key once (how 'key': the key at once too); a headset still awake after that fails the step ("the headset did
// not sleep") and is held again at once. SLEEP.on keeps the minute's read-back from holding it meanwhile; a helper stopped
// mid-sleep wakes the headset first. Untested on a Quest: which of the three works there is SPEC 45's to say once tried.
const SLEEP = { on: false, held: false };
const SLEEPS = {
  open: [
    { what: 'proximity sensor given back', args: AWAKE.off[0].args },
    { what: 'proximity sensor let go as taken off', args: ['shell', 'am', 'broadcast', '-a', 'com.oculus.vrpowermanager.prox_open'] },
  ],
  key: ['shell', 'input', 'keyevent', 'KEYCODE_SLEEP'], wake: ['shell', 'input', 'keyevent', 'KEYCODE_WAKEUP'],
};
async function sleepWake() {
  if (!SLEEP.on) return null;
  // (the link may come back slowly after a sleep over Wi-Fi: asked again for up to a minute)
  let ok = false, tries = 0;
  for (; tries < 12 && !ok; tries++) {
    if (tries) await sleep(5000);
    const r = await adb(SLEEP.held ? AWAKE.on[0].args : AWAKE.off[0].args, { timeout: 10000 });
    ok = r.ok;
  }
  const k = await adb(SLEEPS.wake, { timeout: 10000 });
  SLEEP.on = false;
  if (SLEEP.held) proxSent = Date.now();
  return { ok: ok && k.ok, tries };
}
async function sleepStep(st, job) {
  if (O.phone) throw new Error('sleep: the Quest\'s helper only');
  const sec = typeof st.sec === 'number' && st.sec >= 5 ? Math.min(1800, st.sec) : 60, how = st.how === 'key' ? 'key' : 'prox';
  const after = typeof st.after === 'number' && st.after >= 0 ? Math.min(120, st.after) : 5;
  if ((st.job === undefined) !== (st.step === undefined)) throw new Error('sleep: job and step together, or neither');
  if (st.job !== undefined && (typeof st.job !== 'string' || !JOB_ID.test(st.job) || !(Number.isInteger(st.step) && st.step >= 0))) throw new Error("sleep: job is a page job's id and step its index from 0");
  // (from a page job's step: as long as this job's limit leaves after the sleep itself)
  if (st.job !== undefined) {
    const lim = (+job.limit > 0 ? +job.limit : 300) * 1000, max = Math.max(30000, lim - (sec + after + 90) * 1000);
    const w = await waitForStep(st.job, st.step, max, true);
    if (w) throw new Error(w);
  }
  if (after) await sleep(after * 1000);
  if (quitting) throw new Error('the helper is stopping');
  const out = { how, sec, after, held: awakeOn, t0: hNow(), t1: 0, before: await proxRead().catch(() => null) };
  const power = () => adb(['shell', 'dumpsys', 'power'], { timeout: 8000 }).then((x) => (x.ok ? parsePower(x.out) : null)).catch(() => null);
  // (dumpsys power read about every second for up to ms, until it says asleep (or dozing, or its screen off))
  const asleepIn = async (ms) => { const end = Date.now() + ms; let p = null; for (;;) { p = await power(); if ((p && p.asleep) || quitting || Date.now() >= end) return p; await sleep(Math.min(1000, Math.max(0, end - Date.now()))); } };
  // (each command's answer: ok means the headset gave no error, not that it did anything; whether it slept is out.slept)
  const send = async (c) => { const r = await adb(c.args, { timeout: 10000 }); const t = (r.out + ' ' + r.err).trim(); return { what: c.what, ok: r.ok && !/Exception|Error|Security|not allowed/i.test(t) }; };
  SLEEP.on = true; SLEEP.held = awakeOn;
  const T0 = Date.now();
  let w = null, failed = '';
  try {
    out.sent = [];
    for (const c of SLEEPS.open) out.sent.push(await send(c));
    if (how === 'key') out.sent.push(await send({ what: 'sleep key', args: SLEEPS.key }));
    // (what the headset says a few seconds in: its proximity state and whether it sleeps; no sleep: the key once, if not sent)
    let p = await asleepIn(Math.min(15000, sec * 400));
    out.by = p && p.asleep ? how : '';
    if (p && !p.asleep && how !== 'key' && !quitting) {
      out.sent.push(await send({ what: 'sleep key', args: SLEEPS.key }));
      p = await asleepIn(Math.min(5000, sec * 200));
      if (p && p.asleep) out.by = 'key';
    }
    out.asleep = { prox: await proxRead().catch(() => null), power: p };
    out.slept = p ? !!p.asleep : null;   // (null: dumpsys power not read, so whether it slept is not known)
    if (p && !p.asleep) failed = 'the headset did not sleep (dumpsys power still says ' + (p.wake || 'screen ' + p.display) + ' after ' + out.sent.map((x) => x.what + (x.ok ? '' : ' (refused)')).join(', ') + '): woken' + (out.held ? ' and held again' : ' and given back to its sensor');
    if (!failed) {
      const end = T0 + sec * 1000;
      while (Date.now() < end && !quitting) await sleep(Math.min(1000, end - Date.now()));
    }
  } finally { w = await sleepWake(); }
  if (failed) { say('Sleep step: ' + failed + '.'); throw new Error(failed); }
  out.t1 = hNow();
  out.woke = w;
  await sleep(2000);
  out.after2 = { prox: await proxRead().catch(() => null), power: await power() };
  say((out.slept ? 'Slept ' + sec + ' s (by ' + (out.by === 'key' ? 'the sleep key' : 'the broadcasts') + ')' : 'Let go ' + sec + ' s (whether it slept was not read)') + ' and woke the headset' + (w && w.ok ? '' : ' (the wake was not answered: put it on or press its power button)') + '.');
  return out;
}
async function awakeRun(list) {
  for (const c of list) {
    const r = await adb(c.args, { timeout: 10000 });
    const text = (r.out + ' ' + r.err).trim();
    if (!r.ok || /Exception|Error|Security|not allowed/i.test(text)) sayOnce('awake:' + c.what, 'The headset refused "' + c.what + '" (' + (text.split('\n')[0] || 'no answer') + '); carrying on.', true);
  }
}
// A phone (SPEC 26.5): `dumpsys power` every 30 s; asleep (or dozing, or its screen off), the wake-up key and the keyguard
// dismissed (which passes only a lock without a PIN). It never sets "stay awake" or any other stored setting, so there is
// nothing to put back on exit.
export function parsePower(text) {
  const t = String(text == null ? '' : text);
  const w = t.match(/mWakefulness=(\w+)/), d = t.match(/Display Power: state=(\w+)/);
  if (!w && !d) return null;
  const wake = w ? w[1] : '', disp = d ? d[1] : '';
  return { wake, display: disp, asleep: /^(Asleep|Dozing)$/i.test(wake) || /^OFF$/i.test(disp) };
}
async function phoneAwakeTick() {
  const r = await adb(['shell', 'dumpsys', 'power'], { timeout: 8000 });
  const p = r.ok ? parsePower(r.out) : null;
  if (!p) { sayOnce('power', 'Could not read whether the phone is awake (dumpsys power); carrying on.', true); return; }
  forget('power');
  if (!p.asleep) return;
  await adb(['shell', 'input', 'keyevent', 'KEYCODE_WAKEUP'], { timeout: 8000 });
  const k = await adb(['shell', 'wm', 'dismiss-keyguard'], { timeout: 8000 });
  say('The phone was asleep (' + (p.wake || 'screen ' + p.display) + '): woken' + (k.ok ? ' and its lock screen dismissed (a lock with a PIN stays: unlock it by hand).' : '; its lock screen was not dismissed (' + ((k.err || k.out).trim().split(/\r?\n/)[0] || 'no answer') + ').'));
}
async function awakeStart() {
  if (!O.awake) return;
  if (O.phone) {
    await phoneAwakeTick();
    say('Waking the phone whenever it sleeps (checked every 30 s; no setting changed).');
    awakeTimer = setInterval(() => { phoneAwakeTick().catch(() => {}); }, 30000);
    return;
  }
  awakeOn = true;
  await awakeRun(AWAKE.on);
  proxSent = Date.now();
  say('Keeping the headset awake (put back on exit).');
  await proxTick('at the start').catch(() => {});
  // (read back every minute and sent again when it is no longer CLOSE; where the build reports nothing, sent every five minutes)
  awakeTimer = setInterval(() => { proxTick('a minute later').catch(() => {}); }, AWAKE.look);
}
// The proximity override read back (L5, SPEC 39.1): `dumpsys vrpowermanager` says "Virtual proximity state: CLOSE" while it holds.
// A restart loses it (the power manager starts afresh): the kernel's boot id tells a restart from a lost Wi-Fi link.
export async function proxRead(run = adb) {
  const r = await run(['shell', 'dumpsys', 'vrpowermanager'], { timeout: 10000 });
  return r.ok ? parseProx(r.out) : undefined;   // (undefined: not asked through, as while the link is lost; null: no such line)
}
export async function bootIdOf(run = adb) {
  const r = await run(['shell', 'cat', '/proc/sys/kernel/random/boot_id'], { timeout: 8000 });
  const m = r.ok && String(r.out).trim().match(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i);
  return m ? m[0].toLowerCase() : '';
}
let bootId = '', proxSent = 0, proxBusy = false, proxLast;
async function proxTick(why, force) {
  if (!awakeOn || O.phone || proxBusy || LINK.lost || SLEEP.on || (jobBusy() && !force)) return;   // (a job running: the next minute's look; a sleep step: never held again meanwhile)
  proxBusy = true;
  try {
    const b = await bootIdOf();
    if (b && bootId && b !== bootId) {
      say('The headset restarted (its boot id changed): a restart drops the proximity override, so it is put on again.');
      forget('prox:close'); forget('prox:stuck');
      await awakeRun(AWAKE.on);
      proxSent = Date.now();
      why = 'after the restart';
    }
    if (b) bootId = b;
    const p = await proxRead();
    if (p === undefined) return;   // (the headset did not answer: the next look tries again)
    proxLast = p;
    if (p === 'CLOSE') { forget('prox:stuck'); sayOnce('prox:close', 'Read back: the headset reports "Virtual proximity state: CLOSE" (held as worn).'); return; }
    forget('prox:close');
    if (p == null) {
      sayOnce('prox:none', 'This headset does not report its proximity state (no "Virtual proximity state" in dumpsys vrpowermanager: a Quest 2 or an older build); the override is sent every five minutes without a read-back.', true);
      if (force || Date.now() - proxSent >= AWAKE.every) { await awakeRun(AWAKE.on); proxSent = Date.now(); }
      return;
    }
    await awakeRun(AWAKE.on);
    proxSent = Date.now();
    const q = await proxRead();
    if (q !== undefined) proxLast = q;
    if (q === 'CLOSE') { forget('prox:stuck'); say('The proximity override read ' + p + ' (' + why + '): sent again, and it reads CLOSE now.'); sayOnce('prox:close', 'Read back: the headset reports "Virtual proximity state: CLOSE" (held as worn).'); return; }
    sayOnce('prox:stuck', 'The proximity override reads ' + (q || p) + ' even after sending it again: this build does not take it (the headset then sleeps as it is set to; its sleep setting or a covered sensor keeps it awake). Carrying on.', true);
  } finally { proxBusy = false; }
}
async function awakeStop() {
  if (awakeTimer) clearInterval(awakeTimer);
  awakeTimer = null;
  if (!awakeOn) return;
  awakeOn = false;
  await awakeRun(AWAKE.off);
  const p = await proxRead().catch(() => null);
  say('The headset may sleep again as it is set to' + (p ? ' (its proximity state reads ' + p + ')' : '') + '.');
}

// ---------- DevTools over adb's forward ----------

const forwards = new Set();
const fwdPorts = new Map(); // socket name -> local port
// the browser's DevTools sockets in /proc/net/unix: @chrome_devtools_remote, or a name ending _devtools_remote(_pid)
export function parseSockets(text) {
  const names = new Set();
  for (const line of String(text).split(/\r?\n/)) {
    const m = line.trim().match(/@(\S*_devtools_remote(?:_\d+)?)$/);
    if (m) names.add(m[1]);
  }
  const rank = (n) => (/oculus\.browser|^chrome_devtools_remote$/.test(n) ? 0 : /webview/.test(n) ? 2 : 1);
  return [...names].sort((a, b) => rank(a) - rank(b));
}
async function forward(sock) {
  if (fwdPorts.has(sock)) return fwdPorts.get(sock);
  // tcp:0: adb picks a free port and prints it (adb 1.0.36 and later), so no race over a port
  const r = await adb(['forward', 'tcp:0', 'localabstract:' + sock]);
  const port = parseInt(String(r.out).trim(), 10);
  if (!r.ok || !(port > 0)) throw new Fail('adb could not forward the DevTools socket ' + sock + ': ' + (r.err || r.out).trim());
  forwards.add(port); fwdPorts.set(sock, port);
  return port;
}
async function unforwardAll() {
  for (const p of forwards) await adb(['forward', '--remove', 'tcp:' + p], { timeout: 5000 });
  forwards.clear(); fwdPorts.clear();
}
async function getJson(url, ms = 4000) {
  const r = await fetch(url, { signal: AbortSignal.timeout(ms) });
  if (!r.ok) throw new Error('HTTP ' + r.status);
  return r.json();
}
const sameSite = (u) => typeof u === 'string' && u.startsWith(O.site);
// Whose is a DevTools socket (SPEC 26.2)? Chrome stable and Beta both name theirs chrome_devtools_remote, so the
// browser's own word (/json/version's Android-Package) decides; without it a socket named for the package, or one ending
// _<pid> of its process, is tied to it. 'yes', 'no' (another browser's) or '' (cannot tell)
async function socketOf(s, port) {
  let ver = null;
  try { ver = await getJson('http://127.0.0.1:' + port + '/json/version', 3000); } catch {}
  const pkg = ver && typeof ver['Android-Package'] === 'string' ? ver['Android-Package'] : '';
  if (pkg) return pkg === O.browser ? 'yes' : 'no:' + pkg;
  if (s.startsWith(O.browser)) return 'yes';
  const m = s.match(/_(\d+)$/);
  if (m) { const r = await adb(['shell', 'pidof', O.browser], { timeout: 5000 }); return r.ok && String(r.out).trim().split(/\s+/).includes(m[1]) ? 'yes' : 'no:another process'; }
  return '';
}
// the page of the site, through each DevTools socket the browser offers
async function findPage() {
  const r = await adb(['shell', 'cat', '/proc/net/unix']);
  const socks = parseSockets(r.out);
  if (!socks.length) return { why: BROWSER() + ' offers no DevTools socket: is it open on the ' + DEV() + '?' };
  const seen = [], skipped = [];
  for (const s of socks) {
    let port, list;
    try { port = await forward(s); } catch (e) { fwdPorts.delete(s); continue; }
    // (another browser's socket is never used: with --browser, one that cannot be tied to it neither)
    const own = await socketOf(s, port);
    if (own.startsWith('no') || (!own && O.browserGiven)) { skipped.push(s + (own ? ' (' + own.slice(3) + ')' : " (not tied to " + O.browser + ')')); continue; }
    try { list = await getJson('http://127.0.0.1:' + port + '/json/list'); }
    catch (e) { fwdPorts.delete(s); continue; }
    const pages = (Array.isArray(list) ? list : []).filter((t) => t.type === 'page');
    seen.push(...pages.map((t) => t.url));
    const mine = pages.filter((t) => sameSite(t.url));
    const t = mine.find((x) => /bench=on/.test(x.url)) || mine[0];
    if (t) return { port, target: t, sock: s };
  }
  const sk = skipped.length ? ' (DevTools sockets not ' + BROWSER() + "'s, left alone: " + skipped.join(', ') + ')' : '';
  return { why: (seen.length ? 'no page of ' + O.site + ' is open (the browser shows ' + seen.length + ' other page' + (seen.length > 1 ? 's' : '') + ')' : skipped.length ? BROWSER() + ' has no page open that DevTools reaches' : 'the browser has no page open') + sk };
}

export class Cdp {
  constructor(ws) {
    this.ws = ws; this.n = 0; this.wait = new Map(); this.subs = new Map(); this.closed = false;
    ws.addEventListener('message', (ev) => {
      let m; try { m = JSON.parse(typeof ev.data === 'string' ? ev.data : String(ev.data)); } catch { return; }
      if (m.id && this.wait.has(m.id)) { const w = this.wait.get(m.id); this.wait.delete(m.id); clearTimeout(w.t); m.error ? w.no(new Error(m.error.message)) : w.ok(m.result || {}); }
      else if (m.method) for (const f of this.subs.get(m.method) || []) { try { f(m.params || {}); } catch {} }
    });
    ws.addEventListener('close', () => {
      this.closed = true;
      for (const w of this.wait.values()) { clearTimeout(w.t); w.no(new Error('the DevTools connection closed')); }
      this.wait.clear();
    });
  }
  static open(url, ms = 6000) {
    return new Promise((ok, no) => {
      let ws;
      try { ws = new WebSocket(url); } catch (e) { return no(e); }
      const t = setTimeout(() => { try { ws.close(); } catch {} no(new Error('DevTools did not answer')); }, ms);
      ws.addEventListener('open', () => { clearTimeout(t); ok(new Cdp(ws)); });
      ws.addEventListener('error', () => { clearTimeout(t); no(new Error('DevTools refused the connection')); });
    });
  }
  send(method, params = {}, ms = 6000) {
    if (this.closed) return Promise.reject(new Error('the DevTools connection closed'));
    const id = ++this.n;
    return new Promise((ok, no) => {
      const t = setTimeout(() => { this.wait.delete(id); no(new Error(method + ' timed out')); }, ms);
      this.wait.set(id, { ok, no, t });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }
  on(method, f) { if (!this.subs.has(method)) this.subs.set(method, []); this.subs.get(method).push(f); return () => this.off(method, f); }
  off(method, f) { const L = this.subs.get(method); if (L) { const i = L.indexOf(f); if (i >= 0) L.splice(i, 1); } }
  close() { try { this.ws.close(); } catch {} this.closed = true; }
}

// The only two things ever evaluated in the page (SPEC section 9.1). The rectangle comes with the window's size and the
// pinch zoom (visualViewport), so a press is never sent beside the button or out of view.
const EXPR_STATE = 'HOST.bench && HOST.bench.state()';
const EXPR_RECT = "(() => { const b = document.querySelector('#benchEnter'); if (!b) return null; const r = b.getBoundingClientRect(), v = window.visualViewport; " +
  "return JSON.stringify({ left: r.left, top: r.top, width: r.width, height: r.height, vw: innerWidth, vh: innerHeight, dpr: devicePixelRatio, " +
  "scale: v ? v.scale : 1, ox: v ? v.offsetLeft : 0, oy: v ? v.offsetTop : 0, w: v ? v.width : innerWidth, h: v ? v.height : innerHeight }); })()";
// Where to press, in the CSS pixels DevTools' input takes, or why not: never out of the visible part of the page. Pinch-
// zoomed, desktop Chromium takes the layout's own pixels (tried in the test); whether Quest Browser does is unknown, so
// `alt` is the same place in the visual viewport's pixels (less the zoom's offset, times its scale), tried every other
// press. Exported for the test.
export function pressPoint(rect) {
  if (!rect || !(rect.width >= 1 && rect.height >= 1)) return { why: 'The Enter button is hidden.' };
  const scale = rect.scale > 0 ? rect.scale : 1, ox = rect.ox || 0, oy = rect.oy || 0;
  const cx = rect.left + rect.width / 2, cy = rect.top + rect.height / 2;
  const w = rect.w > 0 ? rect.w : rect.vw, h = rect.h > 0 ? rect.h : rect.vh;
  const zoom = Math.abs(scale - 1) > 0.01 ? ' (the page is zoomed in ' + Math.round(scale * 100) + ' %: pinch it back on the headset)' : '';
  if (!(cx >= ox && cx < ox + w && cy >= oy && cy < oy + h)) return { why: 'The Enter button is out of view' + (zoom || ' (the window is ' + Math.round(rect.vw) + ' x ' + Math.round(rect.vh) + ' and the button is at ' + Math.round(cx) + ', ' + Math.round(cy) + ')') + '.' };
  return { x: cx, y: cy, zoom, alt: zoom ? { x: (cx - ox) * scale, y: (cy - oy) * scale } : null };
}

let P = null;          // the page: { cdp, port, id, url }
let dialog = null;     // an open JavaScript dialog on it (reported, never answered)
let lastPress = 0;     // when we last pressed, on this page load
let zoomTries = 0;     // presses on a zoomed page (the two ways of placing them taken in turn)
async function connectPage() {
  if (P && !P.cdp.closed) return P;
  P = null;
  const f = await findPage();
  if (!f.target) return { why: f.why };
  // the address DevTools gives may name another host; through the forward it is always 127.0.0.1:<port>
  const cdp = await Cdp.open('ws://127.0.0.1:' + f.port + '/devtools/page/' + f.target.id);
  dialog = null;
  cdp.on('Page.javascriptDialogOpening', (p) => { dialog = p; say('The page opened a ' + (p.type || 'dialog') + ' box: "' + String(p.message || '').slice(0, 120) + '". This helper never answers it: put the headset on and answer it there.'); });
  cdp.on('Page.javascriptDialogClosed', () => { dialog = null; });
  cdp.on('Page.loadEventFired', () => { lastPress = 0; forget('phase'); say('The page loaded.'); });
  cdp.on('Page.frameNavigated', (p) => { if (p.frame && !p.frame.parentId) { lastPress = 0; if (P) P.url = p.frame.url; } });
  try { await cdp.send('Page.enable'); } catch {}
  P = { cdp, port: f.port, id: f.target.id, url: f.target.url };
  return P;
}
async function evalValue(cdp, expr) {
  const r = await cdp.send('Runtime.evaluate', { expression: expr, returnByValue: true }, 5000);
  if (r.exceptionDetails) return { err: (r.exceptionDetails.exception && r.exceptionDetails.exception.description || r.exceptionDetails.text || 'an error').split('\n')[0] };
  return { v: r.result ? r.result.value : undefined };
}
// The headset's clock less this computer's (ms), from the page's Date.now() over a quick round trip; else from the VrApi
// lines as they come (an underestimate by the log's delay); else 0. Logcat's times and every job's t0 and t1 are the
// headset's: the helper compares them only with hNow(), never with its own clock (SPEC 9.5).
let SKEW = null;
const hNow = () => Date.now() + (SKEW != null ? SKEW : LOG.skew != null ? LOG.skew : 0);
async function readState(cdp) {
  if (dialog) return { err: 'a dialog box is open on the page' };
  const a = Date.now(), r = await evalValue(cdp, EXPR_STATE), b = Date.now();
  if (!r.err && r.v && typeof r.v.now === 'number' && b - a < 1000) SKEW = Math.round(r.v.now - (a + b) / 2);
  if (r.err) return { err: /HOST is not defined/.test(r.err) ? 'this page is not the app' : r.err };
  if (!r.v) return { err: 'bench mode is off on the page' };
  return { s: r.v };
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// Press #benchEnter with a real mouse event at its centre (a script click is no user gesture), then read what the
// page says happened (SPEC section 9.3). Returns { ok, msg }.
async function pressEnter(cdp) {
  const b = await readState(cdp);
  if (b.err) return { ok: false, msg: 'Cannot press Enter: ' + b.err + '.' };
  const before = b.s.press || { n: 0 };
  const r = await evalValue(cdp, EXPR_RECT);
  if (r.err || !r.v) return { ok: false, msg: 'The page shows no Enter button (#benchEnter)' + (r.err ? ': ' + r.err : '') + '.' };
  let rect; try { rect = JSON.parse(r.v); } catch { return { ok: false, msg: 'The Enter button has no place on the page.' }; }
  const pt = pressPoint(rect);
  if (pt.why) { lastPress = Date.now(); return { ok: false, msg: pt.why }; }
  // (zoomed: every other press at the visual viewport's place)
  const useAlt = !!(pt.alt && (zoomTries++ % 2));
  const { x, y } = useAlt ? pt.alt : pt;
  lastPress = Date.now();
  try {
    await cdp.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y, button: 'none', buttons: 0 });
    await cdp.send('Input.dispatchMouseEvent', { type: 'mousePressed', x, y, button: 'left', buttons: 1, clickCount: 1 });
    await cdp.send('Input.dispatchMouseEvent', { type: 'mouseReleased', x, y, button: 'left', buttons: 0, clickCount: 1 });
  } catch (e) {
    if (dialog) return { ok: false, msg: 'A dialog box is open on the page; put the headset on and answer it.' };
    return { ok: false, msg: 'The press could not be sent: ' + e.message + '.' };
  }
  const want = (b.s.want || O.xr || 'ar').toUpperCase();
  const end = Date.now() + 10000;
  let s = null;
  while (Date.now() < end) {
    await sleep(400);
    if (dialog) return { ok: false, msg: 'A dialog box opened on the page; put the headset on and answer it (this helper never does).' };
    const q = await readState(cdp).catch((e) => ({ err: e.message }));
    if (q.err) continue;
    s = q.s;
    const p = s.press || { n: 0 };
    if (p.n > before.n && s.xr) return { ok: true, msg: 'Pressed Enter ' + want + ': the page is in ' + String(s.xr).toUpperCase() + (p.trusted ? ' (a trusted press).' : '.') };
    if (p.n > before.n && p.err) return { ok: false, msg: 'Pressed Enter ' + want + (p.trusted ? ' (a trusted press)' : ' (the page saw an untrusted press)') + ', but the page could not start the session: ' + p.err };
  }
  const p = (s && s.press) || before;
  if (p.n > before.n) return { ok: false, msg: 'Pressed Enter ' + want + ' (' + (p.trusted ? 'a trusted press' : 'the page saw an untrusted press') + '), but no session started in 10 s. The browser may be asking a question on the headset (to allow ' + want + ' for this site). Put it on and allow it once.' };
  return { ok: false, msg: 'Pressed Enter ' + want + ', but the press did not reach the page' + (pt.zoom ? pt.zoom + (useAlt ? ', placed for the zoom' : ', placed as unzoomed') : '') + '. The button may be covered, or the browser zoomed (Quest Browser\'s own page zoom: set it back to 100 %); a press is tried again in ' + O.gap + ' s.' };
}

// ---------- the headset's frame statistics (VrApi lines) ----------

export const COLS = ['t', 'fps', 'stale', 'cpuLvl', 'gpuLvl', 'cpuPct', 'gpuPct', 'tempC'];
const LINE = /^\s*(\d{9,11}(?:\.\d+)?)\s+\d+\s+\d+\s+[VDIWEFS]\s+([^:]*?)\s*:\s?(.*)$/;
const num = (v) => { const m = String(v == null ? '' : v).match(/-?\d+(?:\.\d+)?/); return m ? +m[0] : null; };
// "a=1,b=2/3,c=4(x5,y6),loose" -> { a: '1', b: '2/3', c: '4(x5,y6)' } (a piece without '=' joins the key before it)
export function splitFields(body) {
  const out = {}; let depth = 0, cur = '', last = null;
  const put = (part) => {
    const i = part.indexOf('=');
    if (i > 0) { last = part.slice(0, i).trim(); out[last] = part.slice(i + 1).trim(); }
    else if (last && part.trim()) out[last] += ',' + part.trim();
  };
  for (const ch of String(body)) {
    if (ch === '(') depth++; else if (ch === ')') depth = Math.max(0, depth - 1);
    if (ch === ',' && !depth) { put(cur); cur = ''; } else cur += ch;
  }
  put(cur);
  return out;
}
// One logcat line (-v epoch). null: not a frame-statistics line (other tags, other VrApi messages). { bad: true }: a
// VrApi statistics line that could not be read. Never throws. The fields vary between system versions: every field is
// kept in `f`; the ones the bench reports are read where they are found.
export function parseLine(line) {
  try {
    const s = String(line);
    const m = s.match(LINE);
    if (!m) return /VrApi/.test(s) && /FPS=/.test(s) ? { bad: true } : null;
    if (!/^VrApi$/i.test(m[2].trim())) return null;
    if (!/FPS=/.test(m[3])) return null;
    const t = Math.round(parseFloat(m[1]) * 1000);
    const f = splitFields(m[3]);
    const fps = num(f.FPS);
    if (fps == null || !(t > 0)) return { bad: true };
    const lk = Object.keys(f).find((k) => /^CPU\d*\/GPU$/i.test(k));
    const lv = lk ? String(f[lk]).split(',')[0].split('/') : [];
    let cpuPct = num(f['CPU%']), gpuPct = num(f['GPU%']);
    if (cpuPct != null && cpuPct > 1.5) cpuPct /= 100;
    if (gpuPct != null && gpuPct > 1.5) gpuPct /= 100;
    return { t, fps, stale: num(f.Stale), cpuLvl: lv.length > 1 ? num(lv[0]) : null, gpuLvl: lv.length > 1 ? num(lv[1]) : null,
      cpuPct, gpuPct, tempC: num(f.Temp), freeMB: num(f.Free), f };
  } catch { return { bad: true }; }
}
const mean = (a) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : null);
const r1 = (v) => (v == null ? null : Math.round(v * 10) / 10);
const r2 = (v) => (v == null ? null : Math.round(v * 100) / 100);
const vals = (rows, k) => rows.map((r) => r[k]).filter((v) => typeof v === 'number' && isFinite(v));
// a stretch of lines in one: fps the mean, fpsMin the lowest, stale the sum (each line counts its second), the levels
// the highest, the loads the mean, the temperature the highest, free memory the lowest
export function summarise(rows) {
  if (!rows.length) return null;
  const mx = (k) => { const v = vals(rows, k); return v.length ? Math.max(...v) : null; };
  const mn = (k) => { const v = vals(rows, k); return v.length ? Math.min(...v) : null; };
  const st = vals(rows, 'stale');
  return { n: rows.length, fps: r1(mean(vals(rows, 'fps'))), fpsMin: mn('fps'), stale: st.length ? st.reduce((a, b) => a + b, 0) : null,
    cpuLvl: mx('cpuLvl'), gpuLvl: mx('gpuLvl'), cpuPct: r2(mean(vals(rows, 'cpuPct'))), gpuPct: r2(mean(vals(rows, 'gpuPct'))),
    tempC: mx('tempC'), freeMB: mn('freeMB') };
}
// The device statistics for a job's seconds (SPEC section 9.5): from the kept lines between t0 and t1, one entry for
// each step with its own t0 and t1.
export function vrapiFor(lines, bad, from, to, steps) {
  const rows = lines.filter((r) => r.t >= from && r.t <= to);
  const unread = bad.filter((t) => t >= from && t <= to).length;
  if (!rows.length) return { vrapi: null, notes: "no VrApi lines in the job's seconds" + (unread ? '; ' + unread + ' unreadable' : '') };
  const all = summarise(rows);
  const per = [];
  for (const s of steps || []) {
    if (!(s && s.t0 > 0 && s.t1 >= s.t0)) continue;
    const x = summarise(rows.filter((r) => r.t >= s.t0 && r.t <= s.t1));
    const e = { i: s.i, t0: s.t0, t1: s.t1 };
    if (x) { delete x.freeMB; Object.assign(e, x); } else e.n = 0;
    per.push(e);
  }
  let pick = rows;
  if (pick.length > 3600) { const k = pick.length / 3600; pick = Array.from({ length: 3600 }, (_, i) => rows[Math.floor(i * k)]); }
  const keys = new Set(); for (const r of rows) for (const k of Object.keys(r.f || {})) keys.add(k);
  return { vrapi: { from, to, n: rows.length, per, all, rows: pick.map((r) => COLS.map((c) => (r[c] == null ? null : r[c]))), cols: COLS, fields: [...keys] },
    notes: 'parsed ' + rows.length + ' VrApi lines; ' + unread + ' unreadable' };
}

// the battery's last reading onto statistics posted to the relay: in the notes (which the cloud's tool prints) and as
// vrapi.battery; no relay change needed
function withBattery(v) {
  if (!BAT || Date.now() - BAT.at > 5 * 60 * 1000) return v;
  v.notes = (v.notes ? v.notes + '; ' : '') + 'battery ' + batteryText(BAT);
  if (v.vrapi) v.vrapi.battery = { level: BAT.level, charging: BAT.charging, plugged: BAT.plugged, status: BAT.status, tempC: BAT.tempC };
  return v;
}
const LOG = { lines: [], bad: [], child: null, keep: 30 * 60 * 1000, got: 0, est: [], skew: null };
let quitting = false;
function logcatStart() {
  if (LOG.child || quitting || O.phone) return;   // (a phone has no VrApi: SPEC 26.1)
  // -s VrApi: only that tag (VrApi:V *:S); -v epoch: seconds since 1970 on the headset's clock (the page's Date.now())
  const [cmd, full] = adbCmd(serialArgs().concat(['logcat', '-v', 'epoch', '-s', 'VrApi']));
  let ch;
  try { ch = spawn(cmd, full, { windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'] }); } catch (e) { sayOnce('logcat', 'Could not read the headset\'s log: ' + e.message, true); return; }
  LOG.child = ch;
  ch.on('error', (e) => sayOnce('logcat', 'Could not read the headset\'s log: ' + e.message, true));
  createInterface({ input: ch.stdout }).on('line', (line) => {
    const r = parseLine(line);
    if (!r) return;
    if (!r.bad) { LOG.est.push(r.t - Date.now()); if (LOG.est.length > 30) LOG.est.shift(); LOG.skew = Math.max(...LOG.est); }
    // (an unreadable line has no time of its own: stamped on the headset's clock as it comes)
    const now = hNow();
    if (r.bad) { LOG.bad.push(now); while (LOG.bad.length && LOG.bad[0] < now - LOG.keep) LOG.bad.shift(); return; }
    LOG.got++;
    LOG.lines.push(r);
    const cut = r.t - LOG.keep;
    while (LOG.lines.length && LOG.lines[0].t < cut) LOG.lines.shift();
  });
  ch.stderr.on('data', () => {});
  ch.on('exit', () => {
    if (LOG.child !== ch) return;
    LOG.child = null;
    if (quitting) return;
    sayOnce('logcat', "The headset's log stopped (unplugged?); reading it again in 5 s.", true);
    setTimeout(logcatStart, 5000);
  });
}
function logcatStop() { if (LOG.child) { try { LOG.child.kill(); } catch {} LOG.child = null; } }

// ---------- device screenshot ----------

const SHOTS = '/sdcard/Oculus/Screenshots';
const isPng = (b) => b && b.length > 8 && b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47;
const isJpg = (b) => b && b.length > 3 && b[0] === 0xff && b[1] === 0xd8;
async function newestShot(run = adb) {
  const r = await run(['shell', 'ls', '-t', SHOTS], { timeout: 8000 });
  if (!r.ok) return '';
  const f = String(r.out).split(/\r?\n/).map((x) => x.trim()).find((x) => /^[\w.\-]+\.(png|jpe?g)$/i.test(x));
  return f || '';
}
// (SPEC 26.1: a phone's pictures are the bench page's only, through DevTools: never screencap or a capture service, which
// would show notifications and other apps)
async function pageShot() {
  const p = await connectPage();
  if (!p.cdp) throw new Error('no bench page to take a picture of: ' + p.why);
  const r = await p.cdp.send('Page.captureScreenshot', { format: 'png' }, 20000);
  const buf = Buffer.from(String(r.data || ''), 'base64');
  if (!isPng(buf)) throw new Error('DevTools sent no picture of the page');
  return { how: 'devtools', type: 'image/png', buf };
}
// the headset's own capture service first (it sees the compositor's view), else the plain screencap
// (L3: run is how adb is asked, this helper's device by default; fleet.mjs gives each headset's own, -s <its serial>)
export async function devshot(run) {
  if (!run && O.phone) return await pageShot();
  run = run || adb;
  const before = await newestShot(run);
  const r = await run(['shell', 'am', 'startservice', '-n', 'com.oculus.metacam/.capture.CaptureService', '-a', 'TAKE_SCREENSHOT'], { timeout: 10000 });
  if (r.ok && !/Error|not found|Exception/i.test(r.out + r.err)) {
    for (let i = 0; i < 12; i++) {
      await sleep(500);
      const f = await newestShot(run);
      if (f && f !== before) {
        await sleep(400); // let it finish writing
        const g = await run(['exec-out', 'cat', SHOTS + '/' + f], { binary: true, timeout: 20000 });
        if (g.ok && (isPng(g.out) || isJpg(g.out))) return { how: 'metacam', type: isPng(g.out) ? 'image/png' : 'image/jpeg', buf: g.out };
        break;
      }
    }
  }
  const s = await run(['exec-out', 'screencap', '-p'], { binary: true, timeout: 20000 });
  if (s.ok && isPng(s.out)) return { how: 'screencap', type: 'image/png', buf: s.out };
  throw new Error('no device screenshot: ' + (String(s.err || '').trim() || 'the headset sent no picture'));
}

// ---------- the relay ----------

let relayDown = 0;
async function api(p, { method = 'GET', json, body, type, ms = 15000 } = {}) {
  const headers = {};
  if (TOKEN) headers.Authorization = 'Bearer ' + TOKEN;
  if (json !== undefined) { headers['Content-Type'] = 'application/json'; body = JSON.stringify(json); }
  else if (type) headers['Content-Type'] = type;
  const r = await fetch(O.relay + p, { method, headers, body, signal: AbortSignal.timeout(ms) });
  let data = null;
  if (r.status !== 204) { const t = await r.text(); try { data = JSON.parse(t); } catch { data = null; } }
  return { status: r.status, data };
}
// says once why the relay will not do (and true when it will)
function relayOk(r) {
  if (r.status === 401) { sayOnce('relay', 'The relay wants its password: set NOTES_TOKEN (it is never printed), or run fleet watch once in a terminal (it asks and keeps it in the passwords file).', true); return false; }
  if (r.status === 404 && r.data && /no bench/.test(r.data.error || '')) { sayOnce('relay', 'The relay ' + O.relay + ' has no bench (it is started with --bench on the test place only).', true); return false; }
  if (r.status >= 400) { sayOnce('relay', 'The relay answered ' + r.status + (r.data && r.data.error ? ': ' + r.data.error : '') + '.', true); return false; }
  if (said.has('relay')) { forget('relay'); say('The relay answers again.'); }
  return true;
}
function relayCut(e) { relayDown++; sayOnce('relay', 'The relay ' + O.relay + ' does not answer (' + (e.name === 'TimeoutError' ? 'timed out' : e.message) + '); trying again.', true); }

// ---------- traces: where the time goes (SPEC 27) ----------

// The categories asked for (no blink.user_timing: a page's own mark names); the browser may accept fewer. The second line
// (1 December 2026, the owner: "look into what OnFrame does") names what runs nested inside the XR frame's wrapper, so its
// self time splits by itself; headless Chromium went from about 9,500 events a second to about 16,000 (SPEC 27.2 argues each).
export const TRACE_CATS = ['devtools.timeline', 'v8', 'disabled-by-default-devtools.timeline.frame', 'gpu', 'viz',
  'xr', 'toplevel', 'mojom', 'disabled-by-default-mojom', 'ipc', 'input', 'base', 'blink'];
// Recorded, so what they time is taken from their parents, but never a reason to send an unlisted name: Blink runs the
// page's own things and is the one asked-for category whose names are not argued to be all Chromium's own (SPEC 27.2);
// its names reach the table only through TRACE_NAMES.
export const TRACE_RECORD_ONLY = new Set(['blink']);
const TRACE_SEND = TRACE_CATS.filter((c) => !TRACE_RECORD_ONLY.has(c));
// (base's `ThreadController active` spans a thread's whole waking stretch, the gaps between its tasks included: as a
// top-level event it would turn busy into awake, so it is left out)
const TRACE_SKIP = new Set(['ThreadController active']);
// Only Chromium's own trace event, process and thread names are kept; any other name is summed as `other`, so nothing a
// page names (marks, measures, its scripts' names) leaves this computer. Arguments, addresses and strings are never read.
// (1 December 2026, the owner: "add the names to the list", after the Quest's trace put 58 % of the main thread's busy
// time in `other`; a name that never occurs costs nothing. What is still missing, discovery names: traceSendable)
export const TRACE_NAMES = new Set([
  // tasks, the scheduler and the message loop
  'RunTask', 'ThreadControllerImpl::RunTask', 'ThreadControllerImpl::DoWork', 'ThreadControllerWithMessagePumpImpl::DoWork',
  'ThreadControllerWithMessagePumpImpl::DoWorkImpl', 'ThreadControllerWithMessagePumpImpl::DoIdleWork', 'ThreadControllerWithMessagePumpImpl::Run',
  'ThreadController active', 'ThreadController::Task', 'ThreadPool_RunTask', 'ThreadPool_PostTask', 'TaskQueueManager::ProcessTaskFromWorkQueue',
  'SequenceManager::RunTask', 'SequenceManager::DoIdleWork', 'SequenceManager DoIdleWork', 'SequenceManagerImpl::DoWork',
  'SequenceManagerImpl::TakeTask', 'SequenceManager::TakeTask', 'TaskAnnotator::RunTask', 'MessageLoop::RunTask', 'MessagePumpForUI::ScheduleWork',
  'MessagePumpAndroid::ScheduleWork', 'MessagePumpDefault::Run', 'MessagePumpLibevent::Run', 'MessagePumpEpoll::Run', 'Scheduler::RunTask',
  'MainThreadSchedulerImpl::OnTaskCompleted', 'MainThreadSchedulerImpl::UpdatePolicy', 'MainThreadSchedulerImpl::WillBeginFrame',
  'MainThreadSchedulerImpl::DidCommitFrameToCompositor', 'RendererSchedulerImpl::UpdatePolicy', 'WidgetScheduler::WillBeginFrame',
  'IdleHelper::OnIdleTaskPosted', 'IdleHelper::StartIdlePeriod', 'IdleHelper::EndIdlePeriod', 'ScheduledAction::execute', 'Closure',
  'PostTask', 'WebSchedulingTask', 'RunPostTaskCallback', 'Scheduler::FinishTask', 'Using new deadline', 'SendBeginFrameDecision',
  // (seen in headless Chromium's toplevel and base, 1 December 2026; the waits: ScopedBlockingCall*, WaitableEvent)
  'EpollEvent', 'BlinkScheduler_PerformMicrotaskCheckpoint', 'BlinkScheduler_OnTaskCompleted', 'cc::TaskGraphWorkQueue::ScheduleTasks',
  'ScopedBlockingCallWithBaseSyncPrimitives', 'ScopedAllowBaseSyncPrimitivesOutsideBlockingScope', 'ScopedBlockingCall', 'WaitableEvent::Wait',
  'WaitableEvent::TimedWait',
  // mojo and IPC
  'SimpleWatcher::OnHandleReady', 'Connector::DispatchMessage', 'Connector::ReadAllAvailableMessages', 'Connector::OnHandleReadyInternal',
  'Receive mojo message', 'Receive mojo reply', 'Send mojo message', 'Mojo::Connector::DispatchMessage', 'InterfaceEndpointClient::HandleIncomingMessage',
  'InterfaceEndpointClient::SendMessage', 'MultiplexRouter::Accept', 'MultiplexRouter::ProcessIncomingMessage', 'MultiplexRouter::ProcessTasks',
  'ChannelMojo::OnMessageReceived', 'ChannelProxy::Context::OnDispatchMessage', 'ChannelProxy::Send', 'ChannelAssociatedGroupController::Accept',
  'IPC::Channel::Send', 'IPC::SyncChannel::Send', 'NodeController::OnBroadcast', 'NodeChannel::OnChannelMessage', 'Channel::OnReadComplete',
  'WatcherDispatcher::InvokeWatchCallback', 'MojoWatcher::OnHandleReady', 'mojo::SimpleWatcher::OnHandleReady',
  // (seen in headless Chromium's mojom and disabled-by-default-mojom, 1 December 2026; the interfaces are the generated
  // names of Chromium's .mojom files, the XR ones those its WebXR code talks through)
  'mojo::Message::Message', 'ChannelAssociatedGroupController::AcceptOnEndpointThread', 'GpuChannel::WaitForGetOffsetInRange', 'Closed mojo endpoint',
  'blink.mojom.DevToolsSessionHost', 'blink.mojom.LocalFrameHost', 'blink.mojom.FrameWidget', 'blink.mojom.WidgetHost', 'blink.mojom.Widget',
  'device.mojom.XRFrameDataProvider', 'device.mojom.XRPresentationProvider', 'device.mojom.XRPresentationClient', 'device.mojom.XRSessionClient',
  'device.mojom.XREnvironmentIntegrationProvider', 'device.mojom.XRSessionController', 'device.mojom.VRService', 'device.mojom.XRInputSourceButtonListener',
  // the page's own work: events, timers, animation frames, style, layout and paint
  'FireAnimationFrame', 'RequestAnimationFrame', 'CancelAnimationFrame', 'FunctionCall', 'EvaluateScript', 'EventDispatch', 'TimerFire',
  'TimerInstall', 'TimerRemove', 'FireIdleCallback', 'RequestIdleCallback', 'CancelIdleCallback', 'RunMicrotasks', 'XHRReadyStateChange',
  'XHRLoad', 'ParseHTML', 'ParseAuthorStyleSheet', 'ScheduleStyleRecalculation', 'UpdateLayoutTree', 'RecalculateStyles', 'Layout',
  'InvalidateLayout', 'PrePaint', 'Paint', 'PaintImage', 'PaintSetup', 'UpdateLayer', 'UpdateLayerTree', 'Layerize', 'CompositeLayers', 'Commit',
  'Animation', 'HitTest', 'ScrollLayer', 'Decode Image', 'Decode LazyPixelRef', 'Draw LazyPixelRef', 'ResizeImage', 'ImageDecodeTask',
  'ImageUploadTask', 'GPUTask', 'RasterTask', 'TimeStamp', 'ConsoleTime', 'UpdateCounters', 'ComputeIntersections',
  'IntersectionObserverController::computeIntersections', 'ScheduleStyleInvalidationTracking', 'StyleRecalcInvalidationTracking',
  'StyleInvalidatorInvalidationTracking', 'LayoutInvalidationTracking', 'PaintInvalidationTracking', 'MarkDOMContent', 'MarkLoad',
  'MarkFirstPaint', 'firstPaint', 'firstContentfulPaint', 'FrameStartedLoading', 'ResourceWillSendRequest', 'ResourceSendRequest',
  'ResourceReceiveResponse', 'ResourceReceivedData', 'ResourceFinish', 'ResourceChangePriority', 'ResourceMarkAsCached',
  'WebSocketCreate', 'WebSocketSendHandshakeRequest', 'WebSocketReceiveHandshakeResponse', 'WebSocketDestroy', 'WebSocketSend',
  'WebSocketReceive', 'SchedulePostMessage', 'HandlePostMessage', 'EmbedderCallback', 'Screenshot', 'LayoutShift', 'EventTiming',
  'LocalFrameView::UpdateAllLifecyclePhases', 'LocalFrameView::RunPostLifecycleSteps', 'Document::UpdateStyleAndLayout',
  'Document::updateStyle', 'PageAnimator::serviceScriptedAnimations', 'PageAnimator::ServiceScriptedAnimations', 'ScriptedAnimationController::ServiceScriptedAnimations',
  'WebViewImpl::BeginFrame', 'WebFrameWidgetImpl::BeginMainFrame', 'WidgetBase::BeginMainFrame', 'WidgetBase::UpdateVisualState',
  'WebFrameWidgetImpl::UpdateLifecycle', 'WidgetBase::WillBeginMainFrame', 'WidgetBase::DidCommitAndDrawCompositorFrame', 'PaintArtifactCompositor::Update', 'HTMLCanvasElement::PreFinalizeFrame', 'HTMLCanvasElement::PostFinalizeFrame',
  // (seen in headless Chromium's blink and input, 1 December 2026: blink's are named only from this list, SPEC 27.2)
  'AsyncTask Run', 'AsyncTask Scheduled', 'LocalFrameView::UpdateStyleAndLayout', 'LocalFrameView::RunPrePaintLifecyclePhase', 'Blink.PrePaint.UpdateTime',
  'LocalFrameView::RunStyleAndLayoutLifecyclePhases', 'LocalFrameView::RunCompositingInputsLifecyclePhase', 'Blink.CompositingInputs.UpdateTime',
  'RootScrollerController::PerformRootScrollerSelection', 'LocalFrameView::RunPaintLifecyclePhase', 'Blink.Paint.UpdateTime',
  'LocalFrameView::pushPaintArtifactToCompositor', 'Blink.CompositingCommit.UpdateTime', 'DrawingBuffer::prepareMailbox', 'LocalFrameView::RunAccessibilitySteps',
  'Blink.Accessibility.UpdateTime', 'LocalFrameView::UpdateViewportIntersectionsForSubtree', 'Blink.IntersectionObservation.UpdateTime', 'Blink.Animate.UpdateTime',
  'AnimationTimeline::serviceAnimations', 'FrameRequestCallbackCollection::ExecuteFrameCallbacks', 'Blink.Style.UpdateTime', 'Document::recalcStyle',
  'LocalFrameView::WillStartLifecycleUpdate', 'LocalFrameView::NotifyResizeObservers', 'CullRectUpdate', 'TimerBase::run',
  'LocalFrameView::UpdateLifecyclePhases - start of lifecycle tasks', 'LayoutView::commitPendingSelection', 'LocalFrameView::DidFinishLifecycleUpdate',
  'Document::updateActiveStyle', 'SerializedScriptValueFactory::create', 'Blink.ForcedStyleAndLayout.UpdateTime', 'EventHandler::handleMouseMoveEvent',
  'LayoutView::HitTest', 'MouseEventManager::handleMouseDraggedEvent', 'Blink.UpdateViewportIntersection.UpdateTime', 'OverlayInterstitialAdDetector::MaybeFireDetection',
  'CanvasPerformanceMonitor::RecordMetrics', 'LatencyInfo.Flow', 'RenderInputRouter::GetWidgetInputHandler', 'RenderWidgetHostImpl::ForwardMouseEvent',
  'InputRouterImpl::FilterAndSendWebInputEvent', 'WidgetInputHandlerImpl::DispatchEvent', 'WidgetInputHandlerManager::DidHandleInputEventSentToCompositor',
  'MainThreadEventQueue::HandleEvent', 'WebFrameWidgetImpl::HandleInputEvent', 'WidgetInputHandlerManager::DidHandleInputEventSentToMain', 'InputRouterImpl::MouseEventHandled',
  // the compositor and its frames
  'BeginFrame', 'BeginMainThreadFrame', 'ActivateLayerTree', 'DrawFrame', 'DroppedFrame', 'NeedsBeginFrameChanged', 'RequestMainThreadFrame',
  'ProxyMain::BeginMainFrame', 'ProxyMain::BeginMainFrame::commit', 'ProxyImpl::ScheduledActionDraw', 'ProxyImpl::ScheduledActionCommit',
  'ProxyImpl::NotifyReadyToCommitOnImpl', 'ProxyImpl::ScheduledActionSendBeginMainFrame', 'SingleThreadProxy::DoCommit',
  'LayerTreeHost::UpdateLayers', 'LayerTreeHost::DoUpdateLayers', 'LayerTreeHost::AnimateLayers', 'LayerTreeHost::WillCommit',
  'LayerTreeHostImpl::PrepareToDraw', 'LayerTreeHostImpl::DrawLayers', 'LayerTreeHostImpl::BeginCommit', 'LayerTreeHostImpl::CommitComplete',
  'LayerTreeHostImpl::UpdateDrawProperties', 'LayerTreeHostImpl::WillBeginImplFrame', 'LayerTreeHostImpl::FinishCommit',
  'LayerTreeImpl::UpdateDrawProperties', 'Scheduler::BeginFrame', 'Scheduler::BeginImplFrame', 'Scheduler::BeginImplFrameWithDeadline',
  'Scheduler::OnBeginImplFrameDeadline', 'Scheduler::ProcessScheduledActions', 'Graphics.Pipeline', 'PipelineReporter', 'Frame',
  'SetLayerTreeId', 'TracingStartedInBrowser', 'TracingSessionIdForWorker', 'AsyncLayerTreeFrameSink::SubmitCompositorFrame',
  'LayerTreeFrameSink::SubmitCompositorFrame', 'TileManager::PrepareTiles', 'TileManager::CheckForCompletedTasks',
  'TileManager::AssignGpuMemoryToTiles', 'TaskGraphRunner::RunTask', 'ExternalBeginFrameSource::OnBeginFrame', 'BeginFrameObserverBase::OnBeginFrame',
  // WebXR and the headset's frames
  // seen in the Quest 3's own trace (Quest Browser, immersive AR, 1 December 2026): the headset's frame plumbing
  'ParseController', 'GetInputState', 'CommandBuffer::GetGpuFenceHandle', 'GetHandTrackingData', 'ExecuteRAFCallbacks', 'gpu.mojom.CommandBuffer',
  'GetViewerPose', 'vr::updateControllers', 'WorkerThread active', 'ChannelAssociatedGroupController::AcceptSyncMessage', 'ScopedAllowBlocking',
  'page_load_metrics.mojom.PageLoadMetrics', 'Job.WaitForParticipationOpportunity', 'V8.GC_HEAP_ENSURE_SWEEPING_COMPLETED', 'GetCumulativeCPUUsage',
  'blink.mojom.DevToolsSession', 'media.mojom.MediaPlayerObserver', 'content.mojom.RendererHost', 'content.mojom.FrameHost',
  'UkmRecorderImpl::NotifyObserversWithNewEntry', 'blink.mojom.AssociatedInterfaceProvider', 'media.mojom.MediaPlayerHost', 'CloseSocketUDP',
  'MessagePumpEpoll::WatchFileDescriptor', 
  'XRFramebufferSwapChain::Bind', 'XRTextureSwapChain::OnFrameEnd', 'OnSubmitFrameRendered', 'waitForFrameToRender',
  'XRSwapChainManager::OnFrameEnd', 'XRSwapChainBase::OnFrameEnd', 'XRSwapChainBase::OnFrameStart',
  'OnFrame', 'AsyncSubmitThread::Submit', 'FrameProvider::sendVSync', 'XRFrameProvider::SubmitLayers', 'requestAnimationFrame',
  'UpdatePresentationFrameState', 'FrameProvider::onLayersTransferred', 'WaitSync', 'GpuFence::TransferToSwapChain', 'FrameProvider::OnVSync',
  'ScheduleImmersiveFrame', 'XRDeviceLayerManager::TransferLayers', 'FrameProvider::onAsyncFrameSubmitted', 'OnImmersiveFrameData',
  'VrShellGl::SubmitFrame2', 'OnSubmitFrameTransferred', 'XRSwapChainManager::OnFrameStart', 'XRFramebufferSwapChain::OnFrameEnd',
  'FrameProvider::synthVSync', 'XRFramebufferSwapChain::OnFrameStart', 'BindColorAttachment', 'RequestFrame', 'FrameProvider::FinishDrawFrame',
  'FrameProvider::SubmitFrame', 'V8.GC_SCAVENGER_BACKGROUND_TRACED_HANDLES_RESET_PARALLEL', 'V8.GC_BACKGROUND_YOUNG_ARRAY_BUFFER_SWEEP',
  'GLES2DecoderImpl::RestoreState', 'V8.GC_MINOR_MS_BACKGROUND_SWEEPING', 'ArrayBufferSweeper Finished',
  'XRFrameProvider::OnImmersiveFrameData', 'XRFrameProvider::ProcessScheduledFrame', 'XRFrameProvider::SubmitWebGLLayer',
  'XRFrameProvider::ScheduleImmersiveFrame', 'XRFrameProvider::ScheduleNonImmersiveFrame', 'XRFrameProvider::OnNonImmersiveFrameData',
  'XRFrameProvider::RequestFrame', 'XRFrameProvider::UpdateWebGLLayerViewports', 'XRFrameProvider::OnPreDispatchCallbacks',
  'XRFrameProvider::OnRenderComplete', 'XRFrameProvider::SubmitFrameDrawnIntoTexture', 'XRFrameTransport::FrameSubmit',
  'XRFrameTransport::FrameSubmitMissing', 'XRFrameTransport::WaitForPreviousTransfer', 'XRFrameTransport::WaitForPreviousRenderToFinish',
  'XRFrameTransport::WaitForGpuFenceReceived', 'XRFrameTransport::OnSubmitFrameTransferred', 'XRFrameTransport::OnSubmitFrameRendered',
  'XRSession::OnFrame', 'XRSession::ProcessFrame', 'XRSession::UpdatePresentationFrameState', 'XRSession::UpdateInputSourceState',
  'XRSession::OnInputStateChange', 'XRSession::UpdateWorldUnderstandingState', 'XRSession::ApplyPendingRenderState',
  'XRWebGLLayer::OnFrameStart', 'XRWebGLLayer::OnFrameEnd', 'XRWebGLLayer::OnResize', 'XRWebGLDrawingBuffer::OnFrameStart',
  'XRWebGLDrawingBuffer::OnFrameEnd', 'XRWebGLDrawingBuffer::TransferToStaticBitmapImage', 'XRSystem::OnRequestSessionReturned',
  'XRInputSource::ProcessOverlayHitTest', 'XRFrame::getViewerPose', 'XRFrame::getPose', 'VRDisplayHost::SubmitFrame', 'VRDisplay::submitFrame',
  'XRDeviceImpl::RequestSession', 'BrowserXRRuntimeImpl::RequestSession', 'XRFrameDataProvider::GetFrameData', 'XRPresentationProvider::SubmitFrame',
  'XRPresentationProvider::SubmitFrameDrawnIntoTexture', 'XRPresentationProvider::SubmitFrameMissing', 'XRCompositorCommon::SubmitFrame',
  'XRCompositorCommon::GetFrameData', 'XRCompositorCommon::SubmitFrameDrawnIntoTexture', 'OpenXrRenderLoop::SubmitCompositedFrame',
  'OpenXrRenderLoop::GetNextFrameData', 'OpenXrApiWrapper::BeginFrame', 'OpenXrApiWrapper::EndFrame', 'OpenXrApiWrapper::WaitFrame',
  'OpenXrApiWrapper::UpdateAndGetSessionEnded', 'XRThread::RunTask', 'GvrSchedulerDelegate::SubmitFrame', 'GvrSchedulerDelegate::DrawFrame',
  'GvrSchedulerDelegate::OnVSync', 'ArCoreGl::GetFrameData', 'ArCoreGl::SubmitFrame', 'ArCoreGl::ProcessFrame',
  // WebGL, the drawing buffer and the command buffer's client side (the renderer)
  'WebGLRenderingContextBase::PrepareTransferableResource', 'WebGLRenderingContextBase::MarkContextChanged', 'WebGLRenderingContextBase::FinalizeFrame',
  'WebGLRenderingContextBase::PaintRenderingResultsToCanvas', 'WebGLRenderingContextBase::texImage2D', 'WebGLRenderingContextBase::texSubImage2D',
  'WebGLRenderingContextBase::readPixels', 'WebGLRenderingContextBase::linkProgram', 'WebGLRenderingContextBase::compileShader',
  'WebGLRenderingContextBase::getProgramParameter', 'WebGLRenderingContextBase::getShaderParameter', 'WebGLRenderingContextBase::finish',
  'WebGLRenderingContextBase::flush', 'WebGLRenderingContextBase::clear', 'WebGLRenderingContextBase::TexImageHelperDOMArrayBufferView',
  'WebGLRenderingContextBase::TexImageHelperHTMLImageElement', 'WebGLRenderingContextBase::TexImageHelperImageBitmap',
  'WebGL2RenderingContextBase::texImage3D', 'WebGL2RenderingContextBase::bufferSubData', 'CanvasRenderingContext::DidDraw',
  'DrawingBuffer::PrepareTransferableResource', 'DrawingBuffer::PrepareTransferableResourceInternal', 'DrawingBuffer::FinishPrepareTransferableResourceGpu',
  'DrawingBuffer::FinishPrepareTransferableResourceSoftware', 'DrawingBuffer::CopyToPlatformTexture', 'DrawingBuffer::ResolveAndPresentSwapChainIfNeeded',
  'DrawingBuffer::ResolveIfNeeded', 'DrawingBuffer::ResolveMultisampleFramebufferInternal', 'DrawingBuffer::CreateColorBuffer',
  'DrawingBuffer::Resize', 'DrawingBuffer::MarkContentsChanged', 'DrawingBuffer::SwapPreviousFrameCallback',
  'DrawingBuffer::TransferToStaticBitmapImage', 'DrawingBuffer::PaintRenderingResultsToCanvas', 'DrawingBuffer::RestoreAllState',
  'CommandBuffer::Flush', 'CommandBuffer::FlushComplete', 'CommandBuffer::OrderingBarrier', 'ImplementationBase::WaitForCmd', 'ClientSharedImage::Map',
  'TransferBuffer::Free', 'WebGL', 'CommandBufferHelper::Flush', 'CommandBufferHelper::OrderingBarrier', 'CommandBufferHelper::WaitForToken', 'CommandBufferHelper::WaitForAvailableEntries',
  'CommandBufferHelper::Finish', 'CommandBufferHelper::FlushLazy', 'CommandBufferProxyImpl::Flush', 'CommandBufferProxyImpl::OrderingBarrier',
  'CommandBufferProxyImpl::WaitForToken', 'CommandBufferProxyImpl::WaitForGetOffset', 'CommandBufferProxyImpl::WaitForTokenInRange',
  'CommandBufferProxyImpl::WaitForGetOffsetInRange', 'CommandBufferProxyImpl::SignalSyncToken', 'CommandBufferProxyImpl::CreateTransferBuffer',
  'CommandBufferProxyImpl::OnDisconnect', 'GpuChannelHost::Send', 'GpuChannelHost::EnqueueDeferredMessage', 'GpuChannelHost::EnsureFlush',
  'GpuChannelHost::VerifyFlush', 'GpuChannelHost::CreateCommandBuffer', 'GLES2Implementation::Finish', 'GLES2Implementation::FinishHelper',
  'GLES2Implementation::Flush', 'GLES2Implementation::ShallowFlushCHROMIUM', 'GLES2Implementation::ShallowFinishCHROMIUM',
  'GLES2Implementation::ReadPixels', 'GLES2Implementation::TexImage2D', 'GLES2Implementation::TexSubImage2D', 'GLES2Implementation::TexImage3D',
  'GLES2Implementation::TexSubImage3D', 'GLES2Implementation::BufferData', 'GLES2Implementation::BufferSubData',
  'GLES2Implementation::GetProgramInfoCHROMIUMHelper', 'GLES2Implementation::GetUniformBlocksCHROMIUMHelper',
  'GLES2Implementation::GetUniformsES3CHROMIUMHelper', 'GLES2Implementation::GetTransformFeedbackVaryingsCHROMIUMHelper',
  'GLES2Implementation::GetQueryObjectuivEXT', 'GLES2Implementation::GetQueryObjectui64vEXT', 'GLES2Implementation::GetError',
  'GLES2Implementation::GetIntegerv', 'GLES2Implementation::MapBufferRange', 'GLES2Implementation::UnmapBuffer',
  'GLES2Implementation::GenSyncTokenCHROMIUM', 'GLES2Implementation::GenUnverifiedSyncTokenCHROMIUM', 'GLES2Implementation::VerifySyncTokensCHROMIUM',
  'GLES2Implementation::WaitSyncTokenCHROMIUM', 'GLES2::Finish', 'GLES2::Flush', 'GLES2::ReadPixels', 'GLES2::MapBufferRange',
  // (seen in headless Chromium's sync GPU calls, gl.getError and gl.readPixels each frame, 1 December 2026: the wait is
  // the sync mojo call GpuChannel::WaitForGetOffsetInRange)
  'GLES2::GetGLError', 'GpuChannel::WaitForTokenInRange',
  'TransferBuffer::AllocUpTo', 'TransferBuffer::ReallocateRingBuffer', 'MappedMemoryManager::Alloc', 'RingBuffer::Alloc',
  'ClientSharedImageInterface::CreateSharedImage', 'SharedImageInterfaceProxy::CreateSharedImage', 'SharedImageInterfaceProxy::DestroySharedImage',
  'SharedImageInterfaceProxy::UpdateSharedImage', 'ClientDiscardableManager::LockHandle', 'ContextProviderCommandBuffer::BindToCurrentSequence',
  'WebGraphicsContext3DProviderImpl::BindToCurrentSequence', 'gpu::ContextResult', 'GpuMemoryBufferManager::CreateGpuMemoryBuffer',
  // the GPU process: its channel, scheduler and command buffer's service side
  'GpuChannel::ExecuteDeferredRequest', 'GpuChannel::HandleMessage', 'GpuChannel::OnMessageReceived', 'GpuChannel::HandleMessageOnQueue',
  'GpuChannel::FlushDeferredRequests', 'GpuChannel::Flush', 'CommandBufferStub::WaitForGetOffsetInRange', 'CommandBufferStub::WaitForTokenInRange',
  'CommandBufferStub::OnRegisterTransferBuffer', 'CommandBufferStub::OnDestroyTransferBuffer', 'SharedImageStub::CreateSharedImage',
  'SharedImageStub::OnCreateSharedImageWithBuffer', 'GLContextEGL::MakeCurrent', 'GpuChannel::CreateCommandBuffer', 'GpuChannelMessageFilter::OnMessageReceived',
  'GpuChannelMessageFilter::FlushDeferredRequests', 'GpuChannelManager::PerformImmediateCleanup', 'GpuChannel::OnCommandBufferScheduled',
  'CommandBufferStub::OnAsyncFlush', 'CommandBufferStub::ExecuteDeferredRequest', 'CommandBufferStub::OnWaitForTokenInRange',
  'CommandBufferStub::OnWaitForGetOffsetInRange', 'CommandBufferStub::OnSignalSyncToken', 'CommandBufferStub::PerformWork',
  'CommandBufferStub::OnRescheduleAfterFinished', 'GLES2CommandBufferStub::OnSwapBuffers', 'GLES2CommandBufferStub::Initialize',
  'CommandBufferService:PutChanged', 'CommandBufferService::Flush', 'CommandBufferService::PutChanged', 'CommandBufferService::SetGetBuffer',
  'GLES2DecoderImpl::DoSwapBuffers', 'GLES2DecoderImpl::DoCommands', 'GLES2DecoderImpl::HandleTexImage2D', 'GLES2DecoderImpl::HandleTexSubImage2D',
  'GLES2DecoderImpl::HandleReadPixels', 'GLES2DecoderImpl::DoFinish', 'GLES2DecoderImpl::DoFlush', 'GLES2DecoderImpl::DoDrawArrays',
  'GLES2DecoderImpl::DoDrawElements', 'GLES2DecoderImpl::DoLinkProgram', 'GLES2DecoderImpl::DoCompileShader', 'GLES2DecoderImpl::DoClear',
  'GLES2DecoderImpl::ProcessPendingQueries', 'GLES2DecoderImpl::PerformIdleWork', 'GLES2DecoderImpl::PerformPollingWork',
  'GLES2DecoderImpl::DoBufferData', 'GLES2DecoderImpl::DoBufferSubData', 'GLES2DecoderImpl::DoBlitFramebufferCHROMIUM',
  'GLES2DecoderPassthroughImpl::DoCommands', 'GLES2DecoderPassthroughImpl::DoSwapBuffers', 'GLES2DecoderPassthroughImpl::DoFinish',
  'GLES2DecoderPassthroughImpl::DoFlush', 'GLES2DecoderPassthroughImpl::ProcessQueries', 'GLES2DecoderPassthroughImpl::PerformPollingWork',
  'GLES2DecoderPassthroughImpl::ProcessReadPixels', 'GLES2DecoderPassthroughImpl::DoTexImage2D', 'GLES2DecoderPassthroughImpl::DoTexSubImage2D',
  'GLES2DecoderPassthroughImpl::DoDrawArrays', 'GLES2DecoderPassthroughImpl::DoDrawElements', 'GLES2DecoderPassthroughImpl::DoLinkProgram',
  'GLES2DecoderPassthroughImpl::DoBufferData', 'GLES2DecoderPassthroughImpl::DoBufferSubData', 'GLES2DecoderPassthroughImpl::DoReadPixels',
  'RasterDecoderImpl::DoCommands', 'RasterDecoderImpl::DoFinish', 'RasterDecoderImpl::DoEndRasterCHROMIUM', 'RasterDecoderImpl::DoCopySubTextureINTERNAL',
  'RasterDecoderImpl::DoRasterCHROMIUM', 'SwapBuffers', 'GLRenderer::SwapBuffers', 'NativeViewGLSurfaceEGL:SwapBuffers',
  'NativeViewGLSurfaceEGL::SwapBuffers', 'NativeViewGLSurfaceEGL:RealSwapBuffers', 'GLSurfaceEGL::SwapBuffers', 'eglSwapBuffers',
  'ImageTransportSurfaceOverlayMac::SwapBuffers', 'PassThroughImageTransportSurface::SwapBuffers', 'gpu::SchedulerTask',
  'Scheduler::RunNextTask', 'GpuScheduler::PutChanged', 'gpu::Scheduler::RunNextTask', 'gpu::Scheduler::ScheduleTask',
  'Scheduler::ScheduleTask', 'Scheduler::ScheduleTasks', 'SyncPointManager::Wait', 'SyncPointClientState::ReleaseFenceSync',
  'SyncPointOrderData::BeginProcessingOrderNumber', 'SharedImageStub::ExecuteDeferredRequest', 'SharedImageStub::OnCreateSharedImage',
  'SharedImageStub::OnDestroySharedImage', 'SharedImageStub::OnUpdateSharedImage', 'SharedImageFactory::CreateSharedImage',
  'SharedImageManager::ProduceGLTexture', 'SharedImageManager::ProduceSkia', 'SharedImageRepresentation::BeginAccess',
  'GpuWatchdogThread::OnWatchdogTimeout', 'GpuServiceImpl::PerformImmediateCleanup', 'GrDirectContext::flush', 'GrDirectContext::submit',
  'GrDirectContext::flushAndSubmit', 'SkiaOutputSurfaceImplOnGpu::FinishPaintCurrentFrame', 'SkiaOutputSurfaceImplOnGpu::FinishPaintRenderPass',
  'SkiaOutputSurfaceImplOnGpu::PostSubmit', 'SkiaOutputSurfaceImplOnGpu::SwapBuffers', 'SkiaOutputSurfaceImplOnGpu::CopyOutput',
  'SkiaOutputSurfaceImplOnGpu::ReleaseImageContexts', 'SkiaOutputDeviceGL::SwapBuffers', 'SkiaOutputDeviceBufferQueue::Present',
  'GLFence::ClientWait', 'GLFenceEGL::ClientWait', 'GpuFence::Wait', 'DrawAndSwap',
  // viz: the display compositor
  'Display::DrawAndSwap', 'Display::DrawAndSwap::ShouldDraw', 'DirectRenderer::DrawFrame', 'SkiaRenderer::SwapBuffers', 'SkiaRenderer::FinishDrawingFrame',
  'SkiaRenderer::DrawQuad', 'DirectRenderer::DrawRenderPass', 'DirectRenderer::DrawFrame ProcessForOverlays', 'SoftwareRenderer::DoDrawQuad',
  'SoftwareRenderer::SwapBuffers', 'SoftwareRenderer::BeginDrawingFrame', 'SoftwareRenderer::FinishDrawingFrame', 'DisplayScheduler::ScheduleBeginFrameDeadline',
  'Surface::CommitFrame', 'SurfaceManager::GarbageCollectSurfaces', 'DisplayDamageTracker::SetRootFrameMissing', 'SkiaRenderer::DrawRenderPass', 'SkiaRenderer::SwapBuffersSkipped', 'DisplayScheduler::BeginFrame',
  'DisplayScheduler::DrawAndSwap', 'DisplayScheduler::OnBeginFrameDeadline', 'DisplayScheduler::AttemptDrawAndSwap', 'SurfaceAggregator::Aggregate',
  'SurfaceAggregator::CopyPasses', 'SurfaceAggregator::PrewalkTree', 'SurfaceAggregator::CopyUndrawnSurfaces', 'Surface::ActivateFrame',
  'Surface::QueueFrame', 'SurfaceManager::SurfaceModified', 'CompositorFrameSinkSupport::SubmitCompositorFrame',
  'CompositorFrameSinkSupport::MaybeSubmitCompositorFrame', 'CompositorFrameSinkSupport::OnBeginFrame', 'CompositorFrameSinkSupport::DidReceiveCompositorFrameAck',
  'CompositorFrameSinkImpl::SubmitCompositorFrame', 'RootCompositorFrameSinkImpl::SubmitCompositorFrame', 'FrameSinkManagerImpl::OnFrameTokenChanged',
  'BeginFrameSource::OnBeginFrame', 'DelayBasedBeginFrameSource::OnTimerTick', 'ExternalBeginFrameSourceAndroid::OnVSync',
  'GpuVSyncBeginFrameSource::OnVSync', 'OverlayProcessor::ProcessForOverlays', 'OverlayProcessorUsingStrategy::ProcessForOverlays',
  'DCLayerOverlayProcessor::Process', 'SkiaOutputSurfaceImpl::SwapBuffers', 'SkiaOutputSurfaceImpl::SubmitPaint',
  'SkiaOutputSurfaceImpl::BeginPaintCurrentFrame', 'SkiaOutputSurfaceImpl::FlushGpuTasks', 'OutputSurfaceProviderImpl::CreateOutputSurface',
  'viz::Display::DrawAndSwap', 'viz::SurfaceAggregator::Aggregate', 'Graphics.Pipeline.DrawAndSwap', 'Graphics.Presentation.Feedback',
  'HitTestAggregator::Aggregate', 'HitTestManager::SubmitHitTestRegionList', 'BufferQueue::GetNextBuffer', 'BufferQueue::SwapBuffers',
  // V8: script, compiling, deoptimising and the garbage collector
  'v8.compile', 'v8.compileModule', 'v8.run', 'v8.callFunction', 'v8.evaluateModule', 'v8.produceCache', 'v8.produceModuleCache',
  'v8.parseOnBackground', 'v8.compileLazy', 'v8.newInstance', 'v8.callAsConstructor', 'v8.callModuleMethodSync', 'v8.callModuleMethodAsync',
  'v8.deserializeOnBackground', 'v8.wasm.compiledModule', 'v8.wasm.cachedModule', 'v8.wasm.streamFromResponseCallback',
  'v8.wasm.compileConsume', 'v8.wasm.compileDigestForCreate', 'V8.CompileCode', 'V8.CompileCodeBackground', 'V8.Execute', 'V8.CompileLazy',
  'V8.CompileIgnition', 'V8.CompileIgnitionFinalization', 'V8.CompileEval', 'V8.CompileScript', 'V8.CompileFullCode', 'V8.CompileSerialize',
  'V8.CompileDeserialize', 'V8.ParseProgram', 'V8.ParseFunction', 'V8.PreParse', 'V8.ScriptCompiler', 'V8.FinalizeCodeBackground',
  'V8.DeoptimizeCode', 'V8.DeoptimizeMarkedCode', 'V8.LazyDeoptimize', 'V8.OptimizeCode', 'V8.OptimizeConcurrentPrepare',
  'V8.OptimizeConcurrentFinalize', 'V8.OptimizeFinalizePipelineJob', 'V8.OptimizeNonConcurrent', 'V8.InstallOptimizedFunctions',
  'V8.TurbofanCompile', 'V8.TFCompile', 'V8.MaglevCompile', 'V8.MaglevPrepareJob', 'V8.MaglevFinalizeJob', 'V8.SparkplugCompile',
  'V8.CompileBaseline', 'V8.BaselineBatchCompilation', 'V8.OSR', 'V8.Runtime', 'V8.RuntimeStats', 'V8.External', 'V8.ExternalCallback',
  'V8.StackGuard', 'V8.HandleInterrupts', 'V8.InvokeApiInterruptCallbacks', 'V8.InvokeEmbedderCallbacks', 'V8.FinalizeMicrotasks',
  'V8.RunMicrotasks', 'V8.NewContext', 'V8.DeserializeContext', 'V8.DeserializeIsolate', 'V8.ICStats', 'V8.Builtin',
  'MajorGC', 'MinorGC', 'V8.GCScavenger', 'V8.GCCompactor', 'V8.GCFinalizeMC', 'V8.GCFinalizeMCReduceMemory', 'V8.GCIncrementalMarking',
  'V8.GCIncrementalMarkingFinalize', 'V8.GCIncrementalMarkingStart', 'V8.GCIncrementalMarkingLayoutChange', 'V8.GCMinorMC', 'V8.GCMarkCompactor',
  'V8.GCIdleNotification', 'V8.GCLowMemoryNotification', 'V8.GCDeserialize', 'V8.GCCollectGarbage', 'V8.GCEpilogue', 'V8.GCPrologue',
  'V8.GC_MC_BACKGROUND_MARKING', 'V8.GC_MC_BACKGROUND_EVACUATE_COPY', 'V8.GC_MC_BACKGROUND_EVACUATE_UPDATE_POINTERS', 'V8.GC_MC_BACKGROUND_SWEEPING',
  'V8.GC_SCAVENGER_BACKGROUND_SCAVENGE_PARALLEL', 'V8.GC_SCAVENGER', 'V8.GC_SCAVENGER_SCAVENGE', 'V8.GC_SCAVENGER_SCAVENGE_PARALLEL',
  'V8.GC_SCAVENGER_SCAVENGE_ROOTS', 'V8.GC_SCAVENGER_SCAVENGE_WEAK', 'V8.GC_SCAVENGER_SCAVENGE_UPDATE_REFS', 'V8.GC_SCAVENGER_SWEEP_ARRAY_BUFFERS',
  'V8.GC_SCAVENGER_FREE_REMEMBERED_SET', 'V8.GC_SCAVENGER_SCAVENGE_FINALIZE', 'V8.GC_MC_INCREMENTAL', 'V8.GC_MC_INCREMENTAL_START',
  'V8.GC_MC_INCREMENTAL_FINALIZE', 'V8.GC_MC_INCREMENTAL_LAYOUT_CHANGE', 'V8.GC_MC_INCREMENTAL_EMBEDDER_TRACING', 'V8.GC_MC_INCREMENTAL_SWEEPING',
  'V8.GC_MC_INCREMENTAL_EXTERNAL_PROLOGUE', 'V8.GC_MC_INCREMENTAL_EXTERNAL_EPILOGUE', 'V8.GC_MC_MARK', 'V8.GC_MC_MARK_ROOTS',
  'V8.GC_MC_MARK_MAIN', 'V8.GC_MC_MARK_FULL_CLOSURE', 'V8.GC_MC_MARK_WEAK_CLOSURE', 'V8.GC_MC_MARK_EMBEDDER_TRACING', 'V8.GC_MC_CLEAR',
  'V8.GC_MC_EVACUATE', 'V8.GC_MC_EVACUATE_COPY', 'V8.GC_MC_EVACUATE_UPDATE_POINTERS', 'V8.GC_MC_SWEEP', 'V8.GC_MC_COMPLETE_SWEEPING',
  'V8.GC_MC_COMPLETE_SWEEP_ARRAY_BUFFERS', 'V8.GC_MC_FINISH', 'V8.GC_MC_PROLOGUE', 'V8.GC_MC_EPILOGUE', 'V8.GC_MINOR_MC',
  'V8.GC_MINOR_MC_MARK', 'V8.GC_MINOR_MC_SWEEP', 'V8.GC_MINOR_MS', 'V8.GC_MINOR_MS_MARK', 'V8.GC_MINOR_MS_SWEEP',
  'V8.GC_HEAP_PROLOGUE', 'V8.GC_HEAP_EPILOGUE', 'V8.GC_HEAP_EXTERNAL_PROLOGUE', 'V8.GC_HEAP_EXTERNAL_EPILOGUE', 'V8.GC_HEAP_EXTERNAL_WEAK_GLOBAL_HANDLES',
  'V8.GC_HEAP_EMBEDDER_TRACING_EPILOGUE', 'V8.GC_HEAP_PROLOGUE_SAFEPOINT', 'V8.GC_HEAP_EPILOGUE_SAFEPOINT', 'V8.GC_SCAVENGER_SCAVENGE_PARALLEL_PHASE',
  'V8.GC_SCAVENGER_SCAVENGE_WEAK_GLOBAL_HANDLES_IDENTIFY', 'V8.GC_SCAVENGER_SCAVENGE_WEAK_GLOBAL_HANDLES_PROCESS', 'V8.GC_SCAVENGER_RESIZE_NEW_SPACE',
  'V8.GC_SCAVENGER_SCAVENGE_COLLECT_OLD_TO_NEW_PAGES', 'V8.GC_SCAVENGER_TRACED_HANDLES_COMPUTE_WEAKNESS_PARALLEL', 'V8.GC_SCAVENGER_TRACED_HANDLES_RESET_PARALLEL',
  'V8.GC_SCAVENGER_SCAVENGE_RESTORE_AND_QUARANTINE_PINNED', 'Parallel scavenge started', 'ComputeWeaknessProcessor start', 'ClearWeaknessProcessor start', 'V8.GC_TIME_TO_SAFEPOINT', 'V8.GC_TIME_TO_GLOBAL_SAFEPOINT', 'V8.GC_STOP_THE_WORLD',
  'V8.GC_BACKGROUND_ARRAY_BUFFER_FREE', 'V8.GC_BACKGROUND_UNMAPPER', 'V8.GC_UNMAPPER', 'V8.GC_MC_BACKGROUND_EVACUATE_UPDATE_POINTERS_SLOTS',
  'V8.ConcurrentMarking', 'V8.GCScavengerTask', 'V8.GCMemoryReducer', 'V8.GCFinalizeConcurrentMarking', 'V8.MemoryPressureNotification',
  'BlinkGC.AtomicPhase', 'BlinkGC.IncrementalMarkingStep', 'BlinkGC.AtomicPauseMarkEpilogue', 'BlinkGC.AtomicPauseMarkPrologue',
  'BlinkGC.AtomicPauseMarkRoots', 'BlinkGC.AtomicPauseMarkTransitiveClosure', 'BlinkGC.AtomicPauseSweepAndCompact', 'BlinkGC.CompleteSweep',
  'BlinkGC.ConcurrentMarkingStep', 'BlinkGC.IncrementalMarkingStartMarking', 'BlinkGC.LazySweepInIdle', 'BlinkGC.LazySweepOnAllocation',
  'BlinkGC.UnifiedMarkingStep', 'BlinkGC.MarkBailOutObjects', 'BlinkGC.MarkFlushEphemeronPairs', 'BlinkGC.MarkFlushV8References',
  'ThreadState::performIdleLazySweep', 'ThreadState::CompleteSweep', 'ThreadState::RunScheduledGC', 'CppGC.AtomicMark', 'CppGC.AtomicSweep',
  'CppGC.IncrementalMark', 'CppGC.IncrementalSweep', 'CppGC.ConcurrentMark', 'CppGC.ConcurrentSweep', 'CppGC.AtomicPrepareForMarking',
  'CppGC.AtomicMarkWeak', 'CppGC.AtomicFinalizeMarking', 'CppGC.SweepInvokePreFinalizers', 'CppGC.SweepFinishIfOutOfWork',
  // (seen on headless Chromium's main thread in a major GC, 1 December 2026)
  'V8.GC_MARK_COMPACTOR', 'V8.GC_MC_CLEAR_JOIN_JOB', 'V8.GC_MC_MARK_EMBEDDER_PROLOGUE', 'V8.GC_MC_EVACUATE_COPY_PARALLEL', 'V8.GC_MC_CLEAR_MAPS',
  'V8.GC_MC_CLEAR_SWEEP_EXTERNAL_POINTER_TABLE', 'V8.GC_MC_EVACUATE_UPDATE_POINTERS_POINTER_TABLES', 'V8.GC_MC_EVACUATE_UPDATE_POINTERS_TO_NEW_ROOTS',
  'V8.GC_MC_EVACUATE_UPDATE_POINTERS_SLOTS_MAIN', 'V8.GC_MC_MARK_FULL_CLOSURE_PARALLEL', 'Major concurrent marking rescheduled',
]);
// Discovery (SPEC 27.2, the owner's decision of 1 December 2026): a name outside the list is still summed as `other`, and
// besides, per thread, its 12 largest by self time are named when the name is safe to send: Chromium's own identifier
// shape (letters, digits, `: . _ -`, single spaces between words, 3 to 64 characters, a letter first; no slash, no scheme,
// no dot and 2-to-4-letter ending such as .com or .js, no dotted number such as an address, no digit run of 5) AND the
// event is in a category the helper asks for and sends names of (TRACE_CATS less TRACE_RECORD_ONLY), whose names
// are compiled into Chromium, any other category it also carries being one of Chromium's own internal ones (SEND_ALSO:
// headless Chromium's trace had `gpu,toplevel.flow`, `viz,benchmark`, `devtools.timeline,disabled-by-default-v8.gc`); a
// page's marks and console labels live in blink.user_timing and blink.console, never asked for and never accepted.
// The shape is a coarse filter only: `nas.internal` or `Alice Smith` has an identifier's shape (as `CppGC.AtomicMark`
// does), so the category is the guard that keeps a page's or person's text out (v251 review).
// 0: sendable; 1: not, by its name; 2: not, by its category alone.
const SEND_SHAPE = /^[A-Za-z][A-Za-z0-9:._-]*(?: [A-Za-z0-9:._-]+)*$/;
// (a lower-case word and one colon reads as a scheme; Chromium's `CommandBufferService:PutChanged` starts upper-case)
const SEND_SCHEME = /(?:^|[ ])[a-z][a-z0-9+.-]*:(?!:)/;
const SEND_SCHEME_I = /(?:https?|wss?|ftp|file|data|blob|javascript|about|chrome|mailto):(?!:)/i;
const SEND_ENDING = /\.[A-Za-z]{2,4}(?![A-Za-z0-9_])/;
const SEND_ALSO = new Set(['toplevel.flow', 'benchmark', 'rail', 'cc', 'gpu.capture', 'v8.execute', 'input.scrolling',
  'latencyInfo','graphics.pipeline', 'disabled-by-default-v8.gc', 'disabled-by-default-v8.compile', 'disabled-by-default-v8.runtime',
  'disabled-by-default-devtools.timeline', 'disabled-by-default-devtools.timeline.stack', 'disabled-by-default-gpu.service',
  'disabled-by-default-gpu.device', 'disabled-by-default-viz.quads', 'disabled-by-default-cc.debug', 'disabled-by-default-cc.debug.scheduler']);
export function traceSendable(name, cat) {
  if (typeof name !== 'string' || name.length < 3 || name.length > 64 || !SEND_SHAPE.test(name) || SEND_SCHEME.test(name) || SEND_SCHEME_I.test(name) || SEND_ENDING.test(name) || /\d{5}|\d\.\d+\.\d/.test(name)) return 1;
  const cs = typeof cat === 'string' ? cat.split(',') : [];
  if (!cs.some((c) => TRACE_SEND.includes(c)) || !cs.every((c) => TRACE_SEND.includes(c) || SEND_ALSO.has(c))) return 2;
  return 0;
}
export const TRACE_UNLISTED = 12;
const UNL_MAX = 4096;   // (distinct unlisted names a thread tallies; past it they are counted, not named)
export const TRACE_PROCS = new Set(['Browser', 'Renderer', 'GPU Process', 'Utility', 'Network Service', 'Storage Service', 'Audio Service', 'VizCompositor', 'Zygote', 'Service']);
const THREAD_RE = /^(CrBrowserMain|CrRendererMain|CrGpuMain|VizCompositorThread|Compositor|CompositorTileWorker|CompositorGpuThread|ThreadPoolForegroundWorker|ThreadPoolBackgroundWorker|ThreadPoolServiceThread|ThreadPoolSingleThreadForegroundBlocking|Chrome_ChildIOThread|Chrome_IOThread|Chrome_InProcGpuThread|Chrome_InProcRendererThread|DedicatedWorker thread|ServiceWorker thread|Media|AudioOutputDevice|AudioThread|GpuMemoryThread|VideoFrameCompositor|HangWatcher|GpuWatchdog|DrmThread|BrowserWatchdog)(?:\d+|\/\d+)?$/;
const keepThread = (n) => (typeof n === 'string' && THREAD_RE.test(n) ? n.replace(/(\d+|\/\d+)$/, '') : 'other');
const GC_NAMES = new Set(['MajorGC', 'MinorGC']);
// Script: the time inside any of these, counted once however they nest (what they call, GC among it, included). The
// dispatchers around them (TimerFire, FireAnimationFrame, EventDispatch ...) are not script themselves; RunMicrotasks is
// (promise callbacks run in it with no FunctionCall of their own).
export const TRACE_SCRIPT = new Set(['FunctionCall', 'v8.callFunction', 'EvaluateScript', 'v8.run', 'v8.evaluateModule', 'V8.Execute',
  'v8.compile', 'v8.compileModule', 'V8.CompileCode', 'RunMicrotasks']);
// (in an immersive session the page's frames come from the XR frame provider, not from animation frames: the Quest's first
// run had 0 FireAnimationFrame and 3609 of this in 30 s on the renderer's main thread. Its own duration is the browser's
// hand-off, not the frame's cost: the story's script runs outside it, the Quest's second trace)
const XR_FRAME = new Set(['XRFrameProvider::ProcessScheduledFrame']);
// (`in`, SPEC 27.2: what runs inside a main thread's largest name, by its whole time (its own and what ran inside it, so
// the name stays when what is inside it gets names of its own), that is neither script nor the wrapper of a task, the
// message loop or a mojo message, which would hold the whole thread)
const IN_NOT = new Set([...TRACE_SCRIPT, 'RunTask', 'ThreadControllerImpl::RunTask', 'ThreadControllerImpl::DoWork', 'ThreadPool_RunTask',
  'ThreadControllerWithMessagePumpImpl::DoWork', 'ThreadControllerWithMessagePumpImpl::DoWorkImpl', 'ThreadControllerWithMessagePumpImpl::Run',
  'ThreadController::Task', 'SequenceManager::RunTask', 'TaskAnnotator::RunTask', 'MessageLoop::RunTask', 'Scheduler::RunTask', 'EpollEvent',
  'MessagePumpDefault::Run', 'MessagePumpLibevent::Run', 'MessagePumpEpoll::Run', 'SimpleWatcher::OnHandleReady', 'mojo::SimpleWatcher::OnHandleReady',
  'Receive mojo message', 'Receive mojo reply', 'Connector::DispatchMessage', 'Mojo::Connector::DispatchMessage', 'Connector::ReadAllAvailableMessages',
  'Connector::OnHandleReadyInternal', 'InterfaceEndpointClient::HandleIncomingMessage', 'MultiplexRouter::Accept', 'MultiplexRouter::ProcessIncomingMessage',
  'MultiplexRouter::ProcessTasks', 'ChannelAssociatedGroupController::Accept', 'ChannelAssociatedGroupController::AcceptOnEndpointThread',
  'ChannelMojo::OnMessageReceived', 'ChannelProxy::Context::OnDispatchMessage']);
const inNot = (n) => n === 'other' || IN_NOT.has(n) || /^[a-z0-9_]+\.mojom\./.test(n);
const IN_THREADS = new Set(['CrRendererMain', 'CrGpuMain']);
const IN_TOP = 8, IN_MAX = 512, IN_ROWS = 3;   // (names `in` sends; distinct names a thread tallies inside one name; rows with `in`)
const IN_UNSAFE = '\u0000', IN_OVER = '\u0001';   // (the keys of the names not sendable, and of those past IN_MAX: summed, never named)
// CPU (thread) time, SPEC 27.2: a name's is reported when the events holding at least 90 % of its time carried it
const CPU_COVER = 0.9;
const cpuOf = (e) => (e[4] > 0 && e[3] >= CPU_COVER * e[0] ? r1(e[2] / 1000) : null);
const nameRow = (n, e) => { const c = cpuOf(e), x = [n, r1(e[0] / 1000), e[1]]; if (c != null) x.push(c); return x; };
const IV_CAP = 8192, IV_SLACK = 5e6;   // (events a thread keeps before nesting them; µs kept open behind the latest start)
const FRAMES_MAX = 50000;
const IV_AHEAD = 6e8;   // (µs: an event timed more than 10 min past the latest start seen is a bad timestamp, ignored)
// (at one start and end the dispatcher is the parent of script, and script events nest in TRACE_SCRIPT's order, so
// v8.callFunction is FunctionCall's child however they were fed; any other tie by name, so a split never depends on order)
const SCRIPT_RANK = new Map(['FunctionCall', 'v8.callFunction', 'EvaluateScript', 'v8.run', 'v8.evaluateModule', 'V8.Execute',
  'v8.compile', 'v8.compileModule', 'V8.CompileCode', 'RunMicrotasks'].map((n, i) => [n, i + 1]));
const SKIPPED = { a: 0, b: 0 };   // (an open begin left out: TRACE_SKIP)
// Blocked time (`blocked`, SPEC 27.2; 1 December 2026, the owner: "look into the blocking calls"). A wait is the self time of
// a blocking marker (base's names for a stretch a thread spends blocked; headless Chromium's sync GPU calls showed
// ScopedBlockingCallWithBaseSyncPrimitives, nested once in itself, and ScopedBlockingCall, Job.WaitForParticipationOpportunity
// in GC) or of any event at least 0.2 ms long by its self time whose CPU self time is under 20 % of it. Its time goes to its
// chain: the event's own name after its nearest three callers, the scopes and plumbing that always sit between a call and its
// wait left out (headless Chromium's gl.readPixels: GLES2::ReadPixels > ImplementationBase::WaitForCmd >
// CommandBufferHelper::Finish > CommandBufferProxyImpl::WaitForGetOffset > ScopedAllowBaseSyncPrimitivesOutsideBlockingScope >
// GpuChannel::WaitForGetOffsetInRange (the sync mojo call's own name) > ScopedBlockingCallWithBaseSyncPrimitives).
const BLOCK_MARK = new Set(['ScopedBlockingCallWithBaseSyncPrimitives', 'ScopedBlockingCall', 'WaitableEvent::Wait', 'WaitableEvent::TimedWait',
  'Job.WaitForParticipationOpportunity']);
const CHAIN_THROUGH = new Set([...BLOCK_MARK, 'ScopedAllowBaseSyncPrimitivesOutsideBlockingScope', 'ScopedAllowBaseSyncPrimitives', 'ScopedAllowBlocking',
  'ImplementationBase::WaitForCmd', 'CommandBufferHelper::Finish']);
const BLOCK_MIN = 200, BLOCK_CPU = 0.2, BLOCK_PCT = 5;   // (µs of self time, CPU share under which it waited; % of the stretch)
const BLOCK_DEPTH = 3, BLOCK_TOP = 8, BLOCK_MAX = 512, BLOCK_ROWS = 4, WAITS_MAX = 200000, SCRIPTS_MAX = 200000;
const NOT_SENDABLE = '(not sendable)';
// (a name in a chain: script as script, a listed name, an unlisted one only when sendable)
const chainName = (r) => (TRACE_SCRIPT.has(r.raw) ? 'script' : r.n !== 'other' ? r.n : r.u ? NOT_SENDABLE : r.raw);
// (the frame a wait is placed in: OnFrame, the Quest Browser's wrapper of an XR frame, when it holds the XR frame provider's
// event, else that event; FireAnimationFrame outside a session)
const ON_FRAME = 'OnFrame';
const byStart = (x, y) => x.a - y.a || (x.b === y.b ? x.rk - y.rk || (x.raw < y.raw ? -1 : x.raw > y.raw ? 1 : 0) : x.b > y.b ? -1 : 1);   // (by start; at one start the longer is the parent)

// Reduces trace events as they stream (fed a batch at a time; never all kept). Per thread: its busy time (its top-level
// events), each name's SELF time (a nested event's time is taken from its parent, so the names add up to the busy time),
// its script (TRACE_SCRIPT, once however nested), GC, and its frames (animation and XR) with the script and busy time of
// each frame's interval (from its frame event to the next, an event counted in the interval where it starts). Events are
// nested by a stack once they are 5 s behind the latest start (kept until then, sorted by start, so complete events and
// begin/end pairs may come in any order within that); a thread's kept events are nested when they pass the cap, which then
// doubles past what is left, so a long busy trace stays linear in time and bounded in memory. An event that overruns its
// parent counts only to the parent's end (as cut by its own parents, so every name stays within busy); a late one reaching
// back past the nested part counts only from its edge, and one wholly behind it is dropped (both said in the notes), as is
// one timed far ahead of the rest. table() is the end: it nests what is left and closes events still open at the thread's
// last time. A name outside TRACE_NAMES is summed as `other` in `top`; besides, each row names its largest sendable ones
// (`unl`, at most TRACE_UNLISTED: traceSendable), counts the rest (`unlRest`) and the names not sendable (`unsafe`: names,
// ms, those failing on their category alone). Beside each wall-clock self time the CPU self time where the events carry
// thread time (`tdur`, or `tts` at a begin and its end): own CPU less the children's, never below 0, never past the wall
// time; a thread's `cpuMs` over its top-level events. A main thread's row also says what ran inside its largest name that is
// not script (`in`), and the main threads (and any thread blocked over 5 % of the stretch) where they were blocked, by the
// chain of callers holding each wait and when in the page's frame it came (`blocked`). Exported for the test.
export function traceReducer() {
  const T = new Map(), procs = new Map(), cats = new Set();
  let events = 0, late = 0, cut = 0, ahead = 0, lead = -Infinity, lo = Infinity, hi = -Infinity;
  const th = (pid, tid) => {
    const k = pid + ':' + tid; let t = T.get(k);
    if (!t) T.set(k, t = { pid, name: '', buf: [], cap: IV_CAP, edge: -Infinity, max: -Infinity, last: 0, open: [], st: [], busy: 0, script: 0, gc: 0,
      names: new Map(), unl: new Map(), bad: new Map(), over: [0, 0], raf: [], xr: [], fa: [], fx: [], cpu: [0, 0, 0], ins: new Map(),
      blk: new Map(), bw: [], scr: [], fon: [], fpx: [], fpxIn: 0, ffa: [] });
    return t;
  };
  const bucket = (list) => { const f = { s: 0, w: 0 }; if (list.length < FRAMES_MAX) list.push(f); return f; };
  // an entry's end as its parents cut it (the earliest end along its chain)
  const effEnd = (x) => { let e = x.r.b; for (let p = x.p; p; p = p.p) if (p.r.b < e) e = p.r.b; return e; };
  // an event leaves the stack: its self time to its name, its time to its parent (or the thread's busy time)
  const close = (t, x) => {
    const st = t.st, par = st[st.length - 1];
    let end = effEnd(x);
    if (!(end < Infinity)) end = t.last;   // (a begin never ended: closed at the thread's last time)
    const dur = Math.max(0, end - x.a), nm = x.r.n;
    const self = Math.max(0, dur - x.child);
    // (CPU: its own thread time, at most its wall time as cut; its self less its children's, at most its wall self time; null
    // when it carried none)
    const cpu = x.r.c == null ? null : Math.min(x.r.c, dur), cs = cpu == null ? 0 : Math.min(self, Math.max(0, cpu - x.childC)), has = cpu == null ? 0 : 1;
    const tally = (e) => { e[0] += self; e[1]++; if (has) { e[2] += cs; e[3] += self; e[4]++; } };
    let e = t.names.get(nm); if (!e) t.names.set(nm, e = [0, 0, 0, 0, 0]); tally(e);
    // (discovery: an unlisted name's self time under its own name, kept on this computer; only sendable ones leave it)
    if (nm === 'other') {
      const M = x.r.u ? t.bad : t.unl, u = M.get(x.raw);
      if (u) tally(u); else if (M.size < UNL_MAX) { const v = [0, 0, 0, 0, 0, x.r.u]; tally(v); M.set(x.raw, v); } else { t.over[0] += self; t.over[1]++; }
    }
    // (`in`: its self time to each name it ran inside, each name once however nested; unlisted names by their own name when
    // sendable, else under one key never sent)
    if (x.p) {
      const key = nm !== 'other' ? nm : x.r.u ? IN_UNSAFE : x.raw;
      let seen = null;
      for (let p = x.p; p; p = p.p) {
        const an = p.r.n;
        if (inNot(an) || an === nm || (seen && seen.includes(an))) continue;
        (seen || (seen = [])).push(an);
        let D = t.ins.get(an); if (!D) t.ins.set(an, D = new Map());
        let d = D.get(key);
        if (!d) { const k = D.size < IN_MAX ? key : IN_OVER; if (!(d = D.get(k))) D.set(k, d = [0, 0, 0, 0, 0]); }
        tally(d);
      }
    }
    // (blocked: a marker's self time, or a long self time with little CPU, to its chain; its start and end kept for when)
    if (self > 0 && (BLOCK_MARK.has(x.raw) || (has && self >= BLOCK_MIN && cs < BLOCK_CPU * self))) {
      const L = [chainName(x.r)];
      for (let p = x.p; p && L.length <= BLOCK_DEPTH; p = p.p) { if (CHAIN_THROUGH.has(p.raw)) continue; const cn = chainName(p.r); if (cn !== L[L.length - 1]) L.push(cn); }
      const key = L.reverse().join(' > ');
      let b = t.blk.get(key);
      if (!b) { const k = t.blk.size < BLOCK_MAX ? key : IN_OVER; if (!(b = t.blk.get(k))) t.blk.set(k, b = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]); }
      b[0] += self; b[1]++; if (self > b[2]) b[2] = self; if (has) { b[3] += cs; b[4] += self; b[5]++; }
      if (t.bw.length < WAITS_MAX) t.bw.push([b, x.a, end]);
    }
    if (x.sc && !x.inSc && t.scr.length < SCRIPTS_MAX) t.scr.push([x.a, end]);
    if (par) { par.child += dur; if (has) par.childC += cpu; }
    else { t.busy += dur; if (has) { t.cpu[0] += cpu; t.cpu[1] += dur; t.cpu[2]++; } if (x.fa) x.fa.w += dur; if (x.fx) x.fx.w += dur; }
    if (x.sc && !x.inSc) { t.script += dur; if (x.fa) x.fa.s += dur; if (x.fx) x.fx.s += dur; }
    if (x.gcn && !x.inGc) t.gc += dur;
    if (x.raw === 'FireAnimationFrame' && t.raf.length < FRAMES_MAX) t.raf.push(dur);
    if (XR_FRAME.has(x.raw) && t.xr.length < FRAMES_MAX) t.xr.push(dur);
  };
  const open = (t, r) => {
    const st = t.st;
    while (st.length && effEnd(st[st.length - 1]) <= r.a) close(t, st.pop());
    // (a frame event opens its frame's interval; what starts from here on is counted in it)
    if (r.raw === 'FireAnimationFrame') t.cfa = bucket(t.fa);
    if (XR_FRAME.has(r.raw)) t.cfx = bucket(t.fx);
    const par = st[st.length - 1];
    // (the frames' starts for blocked's when: the outermost OnFrame, the outermost XR frame event (and whether an OnFrame
    // held it), each animation frame)
    const inOn = par ? par.raw === ON_FRAME || par.inOn : false, inPx = par ? XR_FRAME.has(par.raw) || par.inPx : false;
    if (r.raw === ON_FRAME && !inOn && t.fon.length < FRAMES_MAX) t.fon.push(r.a);
    if (XR_FRAME.has(r.raw) && !inPx && t.fpx.length < FRAMES_MAX) { t.fpx.push(r.a); if (inOn) t.fpxIn++; }
    if (r.raw === 'FireAnimationFrame' && t.ffa.length < FRAMES_MAX) t.ffa.push(r.a);
    st.push({ r, p: par || null, a: r.a, child: 0, childC: 0, raw: r.raw, sc: TRACE_SCRIPT.has(r.raw), gcn: GC_NAMES.has(r.raw), inSc: par ? par.sc || par.inSc : false, inGc: par ? par.gcn || par.inGc : false, inOn, inPx, fa: t.cfa || null, fx: t.cfx || null });
  };
  // nests the kept events that start before the edge
  const fold = (t, edge) => {
    t.buf.sort(byStart);
    let k = 0;
    while (k < t.buf.length && t.buf[k].a < edge) open(t, t.buf[k++]);
    if (k) t.buf = t.buf.slice(k);
    t.edge = Math.max(t.edge, edge);
    t.cap = Math.max(IV_CAP, 2 * t.buf.length);
  };
  // a complete event or a begin (b Infinity until its end comes); the raw name is compared with the fixed sets only
  const add = (t, name, ts, b, cat, c) => {
    if (!(ts >= 0) || !(b >= ts)) return null;
    if (lead > -Infinity && (ts > lead + IV_AHEAD || (b < Infinity && b > lead + IV_AHEAD))) { ahead++; return null; }
    if (ts > lead) lead = ts;
    const raw = typeof name === 'string' ? name : '';
    const n = TRACE_NAMES.has(raw) ? raw : 'other';
    const r = { n, raw, u: n === 'other' ? traceSendable(raw, cat) : 0, rk: SCRIPT_RANK.get(raw) || 0, a: Math.max(ts, t.edge), b, c: c >= 0 ? c : null };
    if (b < Infinity) t.last = Math.max(t.last, b); else t.last = Math.max(t.last, ts);
    if (ts < lo) lo = ts;
    if (t.last > hi) hi = t.last;
    if (ts < t.edge) { if (r.b <= r.a) { late++; return null; } cut++; }   // (wholly in the nested part: no time left to place)
    t.buf.push(r);
    if (ts > t.max) t.max = ts;
    if (t.buf.length > t.cap) fold(t, t.max - IV_SLACK);
    return r;
  };
  return {
    feed(list) {
      for (const ev of Array.isArray(list) ? list : []) {
        if (!ev || typeof ev !== 'object') continue;
        events++;
        if (typeof ev.cat === 'string') for (const c of ev.cat.split(',')) if (TRACE_CATS.includes(c)) cats.add(c);
        const ph = ev.ph;
        if (ph === 'M') {
          const n = ev.args && typeof ev.args.name === 'string' ? ev.args.name : '';
          if (ev.name === 'process_name') procs.set(ev.pid, TRACE_PROCS.has(n) ? n : 'other');
          else if (ev.name === 'thread_name') th(ev.pid, ev.tid).name = keepThread(n);
          continue;
        }
        // (thread time: a complete event's tdur; a begin's tts and its end's)
        if (ph === 'X') { if (!TRACE_SKIP.has(ev.name)) add(th(ev.pid, ev.tid), ev.name, +ev.ts, +ev.ts + +ev.dur, ev.cat, ev.tdur == null ? null : +ev.tdur); }
        else if (ph === 'B') {
          const t = th(ev.pid, ev.tid);
          if (t.open.length < 256) {
            // (a left-out begin still holds its place, so its end closes it and not the begin before)
            const r = TRACE_SKIP.has(ev.name) ? SKIPPED : add(t, ev.name, +ev.ts, Infinity, ev.cat, null);
            if (r) { if (r !== SKIPPED) r.tt = ev.tts == null ? null : +ev.tts; t.open.push(r); }
          }
        } else if (ph === 'E') {
          const t = th(ev.pid, ev.tid), r = t.open.pop(), ts = +ev.ts;
          if (r && r !== SKIPPED && ts >= 0) {
            if (ts > lead + IV_AHEAD) ahead++;
            else { r.b = Math.max(r.a, ts); if (r.tt != null && r.tt >= 0 && ev.tts != null && +ev.tts >= r.tt) r.c = +ev.tts - r.tt; t.last = Math.max(t.last, ts); if (ts > hi) hi = ts; }
          }
        }
      }
    },
    // the table (the end of the stream); ms: the traced wall time (for the percentages; the events' own stretch when that
    // is longer, as tracing starts before the wait and ends after it, so no thread passes 100 %)
    table(ms) {
      const span = Math.max(ms > 0 ? ms : 1, hi > lo ? (hi - lo) / 1000 : 0);
      const rows = [];
      let overNotes = 0;
      for (const t of T.values()) {
        fold(t, Infinity);
        while (t.st.length) close(t, t.st.pop());
        const busy = t.busy / 1000;
        if (!(busy > 0)) continue;
        const top = [...t.names.entries()].sort((a, b) => b[1][0] - a[1][0]).slice(0, 8).map(([n, e]) => nameRow(n, e));
        // (discovery: the largest sendable unlisted names by self time; the rest of them, and the names not sendable, only
        // counted: names and ms, and of those not sendable how many failed on their category alone)
        const un = [...t.unl.entries()].sort((a, b) => b[1][0] - a[1][0] || (a[0] < b[0] ? -1 : 1));
        const unl = un.slice(0, TRACE_UNLISTED).map(([n, e]) => nameRow(n, e));
        const row = { proc: procs.get(t.pid) || 'other', name: t.name || 'other', busyMs: r1(busy) };
        // (the thread's CPU time over its top-level events, when those holding 90 % of busy carried it)
        if (t.cpu[2] && t.cpu[1] >= CPU_COVER * t.busy) row.cpuMs = r1(t.cpu[0] / 1000);
        Object.assign(row, { pct: r1(busy * 100 / span), scriptMs: r1(t.script / 1000), top, unl });
        // (`in`: inside the main thread's largest name that is neither script nor a task's wrapper, the 8 largest names by
        // self time (listed, or unlisted and sendable), the rest counted, the names not sendable summed)
        if (IN_THREADS.has(t.name)) {
          const whole = (n, e) => { let w = e[0]; const D = t.ins.get(n); if (D) for (const d of D.values()) w += d[0]; return w; };
          const f = [...t.names.entries()].filter(([n]) => !inNot(n)).map(([n, e]) => [n, whole(n, e)]).sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1))[0];
          const D = f && t.ins.get(f[0]);
          if (D && D.size) {
            const all = [...D.entries()].filter(([k]) => k !== IN_UNSAFE && k !== IN_OVER).sort((a, b) => b[1][0] - a[1][0] || (a[0] < b[0] ? -1 : 1)), bad = D.get(IN_UNSAFE), ov = D.get(IN_OVER);
            row.in = { name: f[0], own: nameRow(f[0], t.names.get(f[0])).slice(1), top: all.slice(0, IN_TOP).map(([n, e]) => nameRow(n, e)) };
            // (the rest: names past the 8, and their ms, those past IN_MAX among them though not counted as names)
            if (all.length > IN_TOP || ov) row.in.rest = [Math.max(0, all.length - IN_TOP), r1((all.slice(IN_TOP).reduce((a, x) => a + x[1][0], 0) + (ov ? ov[0] : 0)) / 1000)];
            if (bad) row.in.unsafe = [r1(bad[0] / 1000), bad[1]];
          }
        }
        if (un.length > TRACE_UNLISTED) row.unlRest = [un.length - TRACE_UNLISTED, r1(un.slice(TRACE_UNLISTED).reduce((a, x) => a + x[1][0], 0) / 1000)];
        if (t.bad.size) { let ms = 0, byCat = 0; for (const e of t.bad.values()) { ms += e[0]; if (e[5] === 2) byCat++; } row.unsafe = [t.bad.size, r1(ms / 1000), byCat]; }
        if (t.over[1]) overNotes++;
        rows.push({ t, row });
      }
      rows.sort((a, b) => b.row.busyMs - a.row.busyMs);
      // (`in` on the busiest IN_ROWS main threads only, so 24 rows at their largest stay within 64 KB)
      let ins = 0; for (const x of rows) if (x.row.in && ++ins > IN_ROWS) delete x.row.in;
      // (the page's renderer: the renderer main thread with the most frames, animation or XR. Its frames are the XR frame
      // provider's when it has more of those than animation frames (an immersive session), else its animation frames;
      // kind says which were counted)
      const nf = (t) => Math.max(t.raf.length, t.xr.length);
      const mains = rows.filter((x) => x.row.name === 'CrRendererMain').sort((a, b) => nf(b.t) - nf(a.t));
      const R = mains[0] ? mains[0].t : null, kind = R && R.xr.length > R.raf.length ? 'xr' : 'animation';
      const raf = R ? (kind === 'xr' ? R.xr : R.raf).slice().sort((a, b) => a - b) : [];
      const p95 = (a) => a[Math.min(a.length - 1, Math.floor(a.length * 0.95))];
      // (each frame's interval, the last left out: the trace ends inside it)
      const iv = R ? (kind === 'xr' ? R.fx : R.fa).slice(0, -1) : [];
      const ivS = iv.map((f) => f.s).sort((a, b) => a - b), ivW = iv.map((f) => f.w).sort((a, b) => a - b);
      // (a frame's mean over the same intervals as its p95: script before the first frame or in the last interval is in
      // neither)
      const n = raf.length, perF = (k) => (iv.length ? r2(iv.reduce((a, f) => a + f[k], 0) / 1000 / iv.length) : null);
      const busyOf = (name) => rows.filter((x) => x.row.name === name).reduce((a, x) => a + x.row.busyMs, 0);
      const gpuMs = rows.some((x) => x.row.name === 'CrGpuMain') ? busyOf('CrGpuMain') : null;
      const vizMs = rows.some((x) => x.row.name === 'VizCompositorThread') ? busyOf('VizCompositorThread') : null;
      const frame = { kind, anim: R ? R.raf.length : 0, xr: R ? R.xr.length : 0, raf: n, rafMs: n ? r2(mean(raf) / 1000) : null, rafP95: n ? r2(p95(raf) / 1000) : null,
        mainMs: R ? r1(R.busy / 1000) : null, mainPct: R ? r1(R.busy / 10 / span) : null, scriptMs: R ? r1(R.script / 1000) : null, scriptPct: R ? r1(R.script / 10 / span) : null,
        scriptFrameMs: R ? perF('s') : null, scriptFrameP95: ivS.length ? r2(p95(ivS) / 1000) : null, busyFrameMs: R ? perF('w') : null, busyFrameP95: ivW.length ? r2(p95(ivW) / 1000) : null, intervals: iv.length,
        gcMs: R ? r1(R.gc / 1000) : null, gpuMainMs: gpuMs == null ? null : r1(gpuMs), gpuPct: gpuMs == null ? null : r1(gpuMs * 100 / span), vizMs: vizMs == null ? null : r1(vizMs) };
      // (blocked, SPEC 27.2: on the main threads that waited at all and on any thread blocked over 5 % of the stretch, the
      // page's renderer first, at most BLOCK_ROWS rows; each wait placed in the page's frame it starts in: its offset from
      // the frame's start, and whether it ends before the frame's first script starts, starts after its last script ends,
      // or neither (during), or the frame ran no script)
      const sent = rows.slice(0, 24);
      const bms = (t) => { let s = 0; for (const b of t.blk.values()) s += b[0]; return s; };
      const bl = sent.map((x) => ({ x, ms: bms(x.t) })).filter((y) => y.ms > 0 && (IN_THREADS.has(y.x.row.name) || y.ms / 1000 > BLOCK_PCT / 100 * span))
        .sort((a, b) => (b.x.t === R) - (a.x.t === R) || b.ms - a.ms).slice(0, BLOCK_ROWS);
      if (bl.length) {
        const on = R && kind === 'xr' && R.fon.length && R.fpxIn * 2 >= R.fpx.length;
        const S = R ? (kind === 'xr' ? (on ? R.fon : R.fpx) : R.ffa).slice().sort((a, b) => a - b) : [];
        if (R) { frame.anchor = kind === 'xr' ? (on ? ON_FRAME : [...XR_FRAME][0]) : 'FireAnimationFrame'; frame.anchorN = S.length; }
        const at = (v) => { let lo2 = 0, hi2 = S.length; while (lo2 < hi2) { const m = (lo2 + hi2) >> 1; if (S[m] <= v) lo2 = m + 1; else hi2 = m; } return lo2 - 1; };
        const sA = new Array(S.length).fill(Infinity), sB = new Array(S.length).fill(-Infinity);
        if (R) for (const [a, b] of R.scr) { const k = at(a); if (k >= 0) { if (a < sA[k]) sA[k] = a; if (b > sB[k]) sB[k] = b; } }
        for (const { x } of bl) {
          const t = x.t;
          for (const [b, a, e] of t.bw) {
            const k = at(a);
            if (k < 0) continue;
            b[6] += a - S[k]; b[7]++;
            if (!(sA[k] < Infinity)) b[11]++; else if (e <= sA[k]) b[8]++; else if (a >= sB[k]) b[10]++; else b[9]++;
          }
          const all = [...t.blk.entries()].filter(([k]) => k !== IN_OVER).sort((a, b) => b[1][0] - a[1][0] || (a[0] < b[0] ? -1 : 1)), ov = t.blk.get(IN_OVER);
          let ms = 0, n = 0; for (const b of t.blk.values()) { ms += b[0]; n += b[1]; }
          const one = ([k, b]) => [k, r1(b[0] / 1000), b[1], r2(b[0] / b[1] / 1000), r2(b[2] / 1000), b[5] && b[4] >= CPU_COVER * b[0] ? r1(b[3] / 1000) : null,
            b[7] ? [r2(b[6] / b[7] / 1000), b[8], b[9], b[10], b[11]] : null];
          x.row.blocked = { ms: r1(ms / 1000), n, top: all.slice(0, BLOCK_TOP).map(one) };
          if (all.length > BLOCK_TOP || ov) {
            const rest = all.slice(BLOCK_TOP).map((y) => y[1]).concat(ov ? [ov] : []);
            x.row.blocked.rest = [all.length - Math.min(all.length, BLOCK_TOP), r1(rest.reduce((a, b) => a + b[0], 0) / 1000), rest.reduce((a, b) => a + b[1], 0)];
          }
        }
      }
      const notes = [];
      if (!R) notes.push('no renderer main thread (CrRendererMain) in the trace');
      if (gpuMs == null) notes.push('no GPU process thread (CrGpuMain) named in the trace');
      const ev = (k) => k + (k === 1 ? ' event' : ' events');
      if (late || cut) notes.push(ev(late + cut) + ' came over 5 s behind the rest of their thread: ' + (late ? late + ' dropped' : '') + (late && cut ? ', ' : '') + (cut ? cut + ' cut at their start' : '') + ' (their time is missing)');
      if (ahead) notes.push(ev(ahead) + ' timed over 10 min past the rest ignored (a bad timestamp)');
      if (overNotes) notes.push(overNotes + (overNotes === 1 ? ' thread' : ' threads') + ' had over ' + UNL_MAX + ' distinct unlisted names: the rest are in other, not named');
      return { events, self: true, threads: rows.slice(0, 24).map((x) => x.row), frame, seen: [...cats], notes };
    },
  };
}

// the page job's progress: polled every 500 ms, at most `max` ms, until it reaches `step` (from 0); '' or why not. `named` (the
// system trace, SPEC 38.1): each step said as the job gives it too (step 6 (step=5): the first run's step=5 was told *step 6*),
// and how long the page job waited in the queue and where it had got to (the first run: the helper took the system trace job
// 44 s before the page took its job, so the system trace step now waits as long as its own job's limit allows, queue and all)
async function waitForStep(id, step, max, named = false) {
  const t0 = Date.now(), end = t0 + max, nm = (k) => 'step ' + (k + 1) + (named ? ' (step=' + k + ')' : '');
  let qMs = 0, prev = t0, at = -1, state = '';
  const more = () => (!named ? '' : (qMs >= 1000 ? '; it waited ' + Math.round(qMs / 1000) + ' s of them in the queue' : '') + (state === 'queued' ? ', and no headset had taken it' : at >= 0 ? '; it was at ' + nm(at) : ''));
  for (;;) {
    let r = null;
    try { const g = await api('/api/bench/jobs/' + encodeURIComponent(id)); if (g.status === 404) return 'no job ' + id + ' at the relay'; if (g.status === 200) r = g.data; } catch (e) { /* a cut: asked again */ }
    const now = Date.now();
    if (r) {
      if (r.state === 'queued') qMs += now - prev;
      state = r.state; at = r.progress && Number.isInteger(r.progress.step) ? r.progress.step : at;
      if (r.state === 'running' && at >= step) return '';
      if (/^(done|failed|cancelled)$/.test(r.state)) return at >= step ? 'the job ended before the trace could start (it was past ' + nm(step) + ')' : 'the job ended before ' + nm(step) + (named ? ': ' + ({ done: 'it finished', failed: 'it failed', cancelled: 'it was cancelled' })[r.state] + (at >= 0 ? ' at ' + nm(at) : ' before the relay had any progress from it') : '');
    }
    prev = now;
    if (now >= end) return 'the job had not reached ' + nm(step) + ' in ' + Math.round(max / 1000) + ' s' + more();
    if (quitting) return 'the helper is stopping';
    await sleep(500);
  }
}

async function traceStep(st, job) {
  const sec = num(st.sec) >= 1 ? Math.min(30, num(st.sec)) : 10;
  if ((st.job === undefined) !== (st.step === undefined)) throw new Error('trace: job and step together, or neither');
  if (st.job !== undefined && (typeof st.job !== 'string' || !/^\d{8}-\d{6}-[a-z0-9]{4}$/.test(st.job) || !(Number.isInteger(st.step) && st.step >= 0))) throw new Error("trace: job is a page job's id and step its index from 0");
  // (armed first: the page connected and its categories asked before the wait, so the trace starts within the 500 ms poll
  // of the step beginning, not after a connection made then; the Quest's first run)
  const p0 = await connectPage();
  if (!p0.cdp) throw new Error('no page to trace through: ' + p0.why);
  // (which of the categories the browser knows, when it says)
  let known = null;
  try { const k = await p0.cdp.send('Tracing.getCategories', {}, 5000); if (Array.isArray(k.categories)) known = new Set(k.categories); } catch { /* not on every target */ }
  if (st.job !== undefined) {
    say('Trace: armed, waiting for job ' + st.job + ' to reach step ' + (st.step + 1) + ' (at most 60 s).');
    const why = await waitForStep(st.job, st.step, 60000);
    if (why) throw new Error(why);
  }
  // (the same connection unless it closed meanwhile)
  const p = await connectPage();
  if (!p.cdp) throw new Error('no page to trace through: ' + p.why);
  const cdp = p.cdp;
  const red = traceReducer();
  let raw = null, rawFile = '', first = true, complete = null, lost = 0;
  // (--keep-traces: a folder or file this computer refuses, or a full disk, loses the raw trace, said in notes, never the step)
  let keepErr = '';
  const keepLost = (e) => { keepErr = String(e.message || e); if (raw != null) { try { fs.closeSync(raw); } catch {} } raw = null; rawFile = ''; };
  if (O.keep) {
    try {
      fs.mkdirSync(O.keep, { recursive: true });
      rawFile = path.join(O.keep, idFile(job, '.trace.json'));
      raw = fs.openSync(rawFile, 'w');
      fs.writeSync(raw, '{"traceEvents":[');
    } catch (e) { keepLost(e); }
  }
  const offData = cdp.on('Tracing.dataCollected', (m) => {
    const list = Array.isArray(m.value) ? m.value : [];
    red.feed(list);
    if (raw != null && list.length) { try { fs.writeSync(raw, (first ? '' : ',') + list.map((e) => JSON.stringify(e)).join(',')); first = false; } catch (e) { keepLost(e); } }
  });
  const ended = new Promise((ok) => { complete = ok; });
  const offDone = cdp.on('Tracing.tracingComplete', (m) => { lost = m && m.dataLossOccurred ? 1 : 0; complete(); });
  let t0 = 0, t1 = 0, w0 = 0, w1 = 0;
  try {
    await cdp.send('Tracing.start', { transferMode: 'ReportEvents', traceConfig: { recordMode: 'recordAsMuchAsPossible', includedCategories: TRACE_CATS } }, 10000);
    t0 = hNow(); w0 = Date.now();
    await sleep(sec * 1000);
    t1 = hNow(); w1 = Date.now();
    await cdp.send('Tracing.end', {}, 10000);
    if (await Promise.race([ended.then(() => false), sleep(30000).then(() => true)])) throw new Error('it did not finish the trace within 30 s');
  } catch (e) {
    // (tracing may still be on, buffering every tab: asked to end once more; a connection that will not is dropped,
    // which ends it, so the next trace starts on a fresh one)
    const ok = await cdp.send('Tracing.end', {}, 3000).then(() => true, () => false);
    if (!ok) { if (P && P.cdp === cdp) await dropPage(); else try { cdp.close(); } catch {} }
    throw new Error('the browser would not trace: ' + e.message);
  } finally {
    offData(); offDone();
    if (raw != null) { try { fs.writeSync(raw, ']}\n'); fs.closeSync(raw); } catch {} }
  }
  const tb = red.table(w1 - w0);
  const notes = tb.notes.slice();
  // (cats: the asked-for categories the browser lists or the events carry; a page target may list none)
  if (known && !known.size) known = null;
  const seen = new Set(tb.seen), cats = TRACE_CATS.filter((c) => (known && known.has(c)) || seen.has(c));
  if (known) { const no = TRACE_CATS.filter((c) => !known.has(c)); if (no.length) notes.push('the browser does not list ' + no.join(', ')); }
  else notes.push('the browser did not list its categories: cats are those seen in the events');
  if (lost) notes.push('the browser lost some events (its buffer filled)');
  if (keepErr) { notes.push("the raw trace could not be kept on the owner's computer"); warn('The raw trace could not be kept in ' + O.keep + ': ' + keepErr); }
  if (rawFile) { notes.push("the raw trace is kept on the owner's computer"); say('The raw trace is kept in ' + rawFile + ' (it covers every tab: never commit or share it).'); }
  const out = { sec: r1((w1 - w0) / 1000), t0, t1, events: tb.events, lost, cats, self: tb.self, threads: tb.threads, frame: tb.frame, notes: notes.join('; ') };
  while (JSON.stringify(out).length > 64000 && out.threads.length > 1) out.threads.pop();   // (at most 64 KB)
  return out;
}

// ---------- the system trace (plan row M5's tool, SPEC 38): atrace and the GPU's kgsl files, reduced on this computer ----------
// First run on a Quest 3 on 9 December 2026 (SPEC 38.7). Nothing is installed on the headset: atrace and the shell's own
// commands only. The raw text stays on this computer, only with --keep-traces.

// the cpufreq policies in one line each (policy0 0 1 2 3 / max kHz current kHz); no double quotes in a remote script
const POLICY_SH = 'for p in /sys/devices/system/cpu/cpufreq/policy*; do read r < $p/related_cpus; read m < $p/cpuinfo_max_freq; read c < $p/scaling_cur_freq; echo ${p##*/} $r / $m $c; done';
const PS_ARGS = ['shell', 'ps', '-A', '-T', '-o', 'USER,PID,PPID,TID,NAME,CMD'];
// the kgsl sampler: its shell's pid first (p <pid>: so the reducer files it and the short processes it starts under adb shell),
// then every 100 ms or so the boot clock (/proc/uptime, the same clock as atrace's: on the first run every 10 ms window had a
// sample) and the files the GPU has, until sec + 3 s have passed on the headset's own clock (it ends by itself if this computer
// goes away). Its own load: one short `sleep` process each turn, about 10 a second. (First run: every 20 ms, about 40 short
// processes a second, 2.2 to 2.5 s of CPU in a 10 s trace; gpu_busy_percentage is kgsl's own average and moved 1 to 3 points in
// a trace, so a tenth of a second loses nothing.)
export const SAMPLE_S = 0.1;
export function samplerScript(sec, files) {
  const has = (f) => files.includes(f);
  return ['K=' + KGSL, 'echo p $$', 'read u x < /proc/uptime', 'e=$(( ${u%.*} + ' + (Math.ceil(sec) + 3) + ' ))',
    'while [ ${u%.*} -lt $e ]; do read u x < /proc/uptime',
    has('gpubusy') ? 'read b t < $K/gpubusy' : 'b=- t=-',
    has('gpu_busy_percentage') ? 'read p < $K/gpu_busy_percentage' : 'p=-',
    has('gpuclk') ? 'read c < $K/gpuclk' : 'c=-',
    'p=${p%% *}', 'echo s $u ${b:--} ${t:--} ${p:--} ${c:--}', 'sleep ' + SAMPLE_S, 'done'].join('; ');
}
// atrace's buffer per CPU in KB (first run: 5 MB a CPU filled on the busiest CPU about 5 s into a 10 s trace, about 1 MB a second
// with gfx on): 1.2 MB a second, 4 to 16 MB a CPU and at most 96 MB in all. What still fills is cut by the reducer and said.
export const sysBufKB = (sec, ncpu) => Math.max(4096, Math.min(16384, Math.floor(98304 / Math.max(1, ncpu || 8)), Math.round(sec * 1229)));
// a remote command's lines as they come; resolves when it ends ({ ok, err }) or after ms (then it is ended)
function adbLines(args, onLine, ms) {
  const [cmd, full] = adbCmd(serialArgs().concat(args));
  return new Promise((res) => {
    let ch, err = '', done = false;
    const end = (r) => { if (done) return; done = true; clearTimeout(tm); res(r); };
    try { ch = spawn(cmd, full, { windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'] }); } catch (e) { res({ ok: false, err: e.message, spawn: true }); return; }
    const tm = setTimeout(() => { try { ch.kill(); } catch {} end({ ok: false, err: 'no end within ' + Math.round(ms / 1000) + ' s', late: true }); }, ms);
    createInterface({ input: ch.stdout }).on('line', (l) => { try { onLine(l); } catch {} });
    ch.stderr.on('data', (d) => { if (err.length < 2000) err += d; });
    ch.on('error', (e) => end({ ok: false, err: e.message, spawn: true }));
    ch.on('close', (code) => end({ ok: code === 0, code, err: err.trim().split(/\r?\n/)[0] || (code ? 'exit ' + code : '') }));
  });
}
// a remote command's failure in fixed words for the relay (SPEC 38.4, the L5 and M5 review): atrace's or the shell's own text may
// name anything the device chooses (a path, a package or process name, a build), so it is said on this computer's console only
// (sayRaw) and the record gets the exit code's word: 127 not found, 126 not allowed, else exit N; our own timeout as itself
export const exitWord = (r) => (!r ? 'no answer' : r.missing ? 'adb was not found' : r.spawn ? 'adb could not start' : r.late ? r.err : r.killed ? 'no end in time'
  : r.code === 127 ? 'not found, exit 127' : r.code === 126 ? 'not allowed, exit 126' : Number.isInteger(r.code) ? 'exit ' + r.code : 'no answer');
const sayRaw = (what, r) => { const t = r && !r.late ? (String(r.err || '').trim() || String(r.out || '').trim()).split(/\r?\n/)[0] : ''; if (t) warn(what + ' said (on this computer only, never sent): ' + t.slice(0, 300)); };
// tracing off on the headset and atrace's buffer back to its smallest (its dump thrown away there): '' when it went, else why
let systracing = false;
async function atraceStop() {
  const r = await adb(['shell', 'atrace --async_stop > /dev/null 2>&1'], { timeout: 15000 });
  if (!r.ok) sayRaw('atrace --async_stop', r);
  return r.ok ? '' : 'which failed (' + exitWord(r) + ')';
}
// how long the system trace step waits for its page job's step, in s (SPEC 38.1): as long as this job's limit leaves after the
// capture, 120 s kept for arming, atrace's dump, ps and the heat after (the relay expires a running job after its limit and a
// minute with no word, and this step's only word is its start); at least 60 s where the limit allows it, never past the limit
// less the capture (a limit of 60 and 10 s: 50 s), at least 5 s, at most 900
// (SPEC 40.1) the raw text's limits, the relay's own (relay/bench.mjs MAX_SYSRAW, MAX_SYSNAMES; the helper's test compares them):
// 48 MB compressed for the text (a 30 s trace at atrace's largest buffer is about 2 million lines, about 30 MB compressed), 4 MB
// for the names
export const SYSRAW_MAX = 48 << 20, SYSNAMES_MAX = 4 << 20;
// the raw text gzip-compressed as it comes (the reducer's lines, in the order --keep-traces keeps them): add(line), end() ->
// { buf, bytes } or { over: true } past max compressed (what came before let go at once), or { err }. The lines are handed to zlib
// about 64 KB at a time: one write a line (two million of them in a 30 s trace) left zlib's queue 88 s to drain and 555 MB held
export function gzPack(max = SYSRAW_MAX, batch = 64 << 10) {
  const gz = zlib.createGzip(), bufs = [];
  let bytes = 0, over = false, err = '', pend = [], plen = 0;
  gz.on('data', (b) => { if (over) return; bytes += b.length; if (bytes > max) { over = true; bufs.length = 0; } else bufs.push(b); });
  const done = new Promise((res) => { gz.on('end', res); gz.on('error', (e) => { err = String(e.message || e); res(); }); });
  const flush = () => { if (!pend.length) return; const t = pend.join(''); pend = []; plen = 0; gz.write(t); };
  return {
    add(l) { if (over || err) return; pend.push(l + '\n'); plen += l.length + 1; if (plen >= batch) flush(); },
    async end() { if (!over && !err) flush(); pend = []; gz.end(); await done; return over ? { over: true } : err ? { err } : { buf: Buffer.concat(bufs), bytes }; },
  };
}
// (SPEC 40.4) the Wi-Fi network's name the helper last read (fleet care, read once a minute) kept out of the raw text sent to the
// relay wherever it stands as a whole word (as <wifi>): the categories traced are the kernel's four, so it would come only in a
// marker some program wrote; a name of fewer than 3 characters is left (it would match ordinary text). The copy --keep-traces
// keeps on this computer is left whole. (line) -> line
export function ssidHide(ssid) {
  const s = String(ssid || '');
  if (s.length < 3) return (l) => l;
  const re = new RegExp('(?<![\\w-])' + s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(?![\\w-])', 'g');
  return (l) => (l.includes(s) ? l.replace(re, '<wifi>') : l);
}
const mbOf = (n) => (n / 1048576).toFixed(1) + ' MB';
// (SPEC 40.1) the names behind the labels and the raw text to the relay, beside the reduced record of this job's step i: every
// headset; a relay that takes none yet (an older one) said once and the step goes on (--keep-traces still keeps them here). The
// relay expires a running job after its limit and a minute with no word, so a word goes before the last of the compression and
// again before each upload; the names (at most 4 MB) go first, so they are in even when the raw text is refused or cut.
// { sent: true, bytes, names } or { sent: false, why, names }
async function sysrawSend(job, i, pack, names, notes) {
  const steps = Array.isArray(job.steps) ? job.steps : [];
  const word = async (note) => { try { await api('/api/bench/jobs/' + job.id + '/progress', { method: 'POST', json: { hs: job.hs || HS || 'adb', step: i, of: steps.length, note } }); } catch {} };
  await word('systrace: packing the raw trace');
  const got = await pack.end();
  let nbytes = 0;
  const not = (why, m) => { notes.push('the raw trace was not sent to the relay: ' + why); if (m) warn(m); return { sent: false, why, names: nbytes }; };
  const kept = O.keep ? ' It is kept in ' + O.keep + '.' : ' node tools/bench/adb/adb.mjs watch --keep-traces <folder> keeps it on this computer.';
  const post = (part, buf) => api('/api/bench/jobs/' + job.id + '/systrace/' + i + '/' + part, { method: 'POST', body: buf, type: 'application/gzip', ms: 300000 });
  const why = (r) => r.status === 401 ? 'the relay wants its password' : r.status === 413 ? 'over the relay\'s limit' + (r.data && r.data.error ? ' (' + r.data.error + ')' : '') : r.status === 409 ? 'the job had ended on the relay'
    : (r.status === 404 && r.data && r.data.error === 'no such endpoint') || r.status === 405 ? 'the relay takes none yet (an older relay)' : 'the relay answered ' + r.status + (r.data && r.data.error ? ': ' + r.data.error : '');
  const older = (w) => { sayOnce('sysraw', 'The relay ' + O.relay + ' takes no raw system traces yet (an older relay): none reaches it until it is updated (said once).' + kept, true); notes.push('the raw trace was not sent to the relay: ' + w); return { sent: false, why: w, names: 0 }; };
  let nb = null;
  try { nb = zlib.gzipSync(Buffer.from(String(names || ''))); } catch {}
  if (nb && nb.length > SYSNAMES_MAX) nb = null;
  if (nb) {
    await word('systrace: sending the names behind the labels');
    let n = null;
    try { n = await post('names', nb); } catch (e) { notes.push('the names behind the labels did not reach the relay'); }
    if (n && n.status === 200) nbytes = nb.length;
    else if (n) { const w = why(n); if (/older relay/.test(w)) return older(w); notes.push('the names behind the labels were not sent (' + w + ')'); }
  } else notes.push('the names behind the labels were not sent (' + (names ? 'over ' + mbOf(SYSNAMES_MAX) + ' compressed' : 'none') + ')');
  if (got.over) return not('over ' + mbOf(SYSRAW_MAX) + ' compressed', 'The raw system trace was over ' + mbOf(SYSRAW_MAX) + ' compressed (the relay\'s limit): not sent to the relay.' + kept);
  if (got.err) return not('it could not be compressed', 'The raw system trace could not be compressed (' + got.err + '): not sent to the relay.' + kept);
  await word('systrace: sending the raw trace');
  let r;
  try { r = await post('raw', got.buf); } catch (e) { return not('the relay could not be reached (' + (e.name === 'TimeoutError' ? 'timed out' : e.message) + ')', 'The raw system trace did not reach the relay (' + (e.name === 'TimeoutError' ? 'timed out' : e.message) + ').' + kept); }
  if (r.status !== 200) {
    const w = why(r);
    if (/older relay/.test(w)) return older(w);
    return not(w, 'The relay refused the raw system trace: ' + w + '.' + kept);
  }
  notes.push('the raw trace' + (nbytes ? ' and the names behind the labels' : '') + ' went to the relay (every name in them, and any text a program wrote into the trace; kept 7 days: bench.mjs systrace-raw)');
  say('The raw system trace went to the relay (' + mbOf(got.bytes) + ' compressed' + (nbytes ? ', its names beside it' : '') + '; kept 7 days; it names every process and thread and holds any text a program wrote into the trace): node tools/bench/bench.mjs systrace-raw ' + job.id + ' --step ' + i + ' --out <folder>.');
  return { sent: true, bytes: got.bytes, names: nbytes };
}
export const sysWaitS = (limit, sec) => { const lim = +limit > 0 ? +limit : 300; return Math.max(5, Math.min(900, Math.round(Math.max(Math.min(60, lim - sec), lim - sec - 120)))); };
async function systraceStep(st, job, i = 0) {
  if (O.phone) throw new Error('not on a phone (the Quest\'s helper only)');
  const sec = num(st.sec) >= 1 ? Math.min(30, num(st.sec)) : 10;
  if ((st.job === undefined) !== (st.step === undefined)) throw new Error('systrace: job and step together, or neither');
  if (st.job !== undefined && (typeof st.job !== 'string' || !/^\d{8}-\d{6}-[a-z0-9]{4}$/.test(st.job) || !(Number.isInteger(st.step) && st.step >= 0))) throw new Error("systrace: job is a page job's id and step its index from 0");
  // (armed first, so the capture starts within the 500 ms poll of the step beginning: atrace's categories, the GPU's files,
  // the CPU clusters, the heat and the processes before)
  const lc = await adb(['shell', 'atrace', '--list_categories'], { timeout: 15000 });
  const known = parseCats(lc.out);
  // (what the shell said first: adb's own "Command failed" line says nothing of why)
  if (!known.size) { sayRaw('atrace --list_categories', lc); throw new Error('this headset has no atrace that lists its categories (' + exitWord(lc) + ')'); }
  const cats = SYS_CATS.filter((c) => known.has(c));
  if (!cats.includes('sched')) throw new Error('atrace on this headset has no sched category (it lists ' + [...known].slice(0, 12).join(', ') + ')');
  const notes = [];
  const missing = SYS_CATS.filter((c) => !known.has(c));
  if (missing.length) notes.push('atrace here has no ' + missing.join(', '));
  const kl = await adb(['shell', 'ls', KGSL], { timeout: 8000 });
  const kfiles = kl.ok ? KGSL_FILES.filter((f) => new RegExp('(^|\\s)' + f + '(\\s|$)').test(kl.out)) : [];
  notes.push(kfiles.length ? 'the GPU\'s kgsl files here: ' + kfiles.join(', ') : 'no kgsl files to sample (' + KGSL + '): the GPU columns come from trace events only, if any');
  const pr = await adb(['shell', POLICY_SH], { timeout: 8000 });
  const policies = pr.ok ? parsePolicies(pr.out) : [];
  const h0 = await adb(['shell', 'dumpsys', 'thermalservice'], { timeout: 10000 });
  const heat0 = h0.ok ? parseHeat(h0.out) : null;
  // (the processes before as well as after: a thread that ended before the one ps after the capture was unknown, 310 to 357 of
  // them in every trace of the first run)
  const ps0r = await adb(PS_ARGS, { timeout: 20000 });
  const ps0 = ps0r.ok ? parsePs(ps0r.out) : null;
  if (st.job !== undefined) {
    // (the wait for the step: as long as this job's limit leaves after the capture, the page job's time in the queue included,
    // sysWaitS)
    const waitS = sysWaitS(job.limit, sec);
    say('System trace: armed, waiting for job ' + st.job + ' to reach step ' + (st.step + 1) + ' (step=' + st.step + '; at most ' + waitS + ' s, its time in the queue included).');
    const why = await waitForStep(st.job, st.step, waitS * 1000, true);
    if (why) throw new Error(why);
  }
  const ncpu = policies.reduce((m, p) => Math.max(m, ...p.cpus.map((c) => c + 1)), 0);
  const red = systraceReducer({ cpus: ncpu, policies });
  // (--keep-traces: the raw text and the names behind the labels on this computer, a refusal there said in notes, never the step)
  let raw = null, rawFile = '', keepErr = '';
  if (O.keep) {
    try { fs.mkdirSync(O.keep, { recursive: true }); rawFile = path.join(O.keep, idFile(job, '.systrace.txt')); raw = fs.openSync(rawFile, 'w'); }
    catch (e) { keepErr = String(e.message || e); raw = null; rawFile = ''; }
  }
  // (SPEC 40.1: the same lines, gzip-compressed as they come, for the relay; the Wi-Fi network's name kept out, SPEC 40.4)
  const pack = gzPack(), hide = ssidHide(CARE && CARE.wifi && CARE.wifi.ssid);
  const keepLine = (l) => {
    pack.add(hide(l));
    if (raw == null) return;
    try { fs.writeSync(raw, l + '\n'); } catch (e) { keepErr = String(e.message || e); try { fs.closeSync(raw); } catch {} raw = null; rawFile = ''; }
  };
  let kb = sysBufKB(sec, ncpu);
  const t0h = hNow();
  const samp = kfiles.length ? adbLines(['shell', samplerScript(sec, kfiles)], (l) => { red.feedSample(l); keepLine(l); }, (sec + 15) * 1000) : Promise.resolve({ ok: true });
  let at = null;
  systracing = true;
  try {
    const capture = () => adbLines(['shell', 'atrace', '-t', String(Math.ceil(sec)), '-b', String(kb)].concat(cats), (l) => { red.feedLine(l); keepLine(l); }, (sec + 90) * 1000);
    const tA = Date.now();
    at = await capture();
    // (a buffer the headset will not give, refused at once with nothing traced: asked again at the first run's size)
    if (!at.ok && !red.events() && kb > 5120 && Date.now() - tA < 5000) { sayRaw('atrace -b ' + kb, at); notes.push('atrace refused a ' + kb + ' KB buffer a CPU (' + exitWord(at) + '): asked again with 5120 KB'); kb = 5120; at = await capture(); }
  } finally {
    systracing = false;
    // (a capture that did not end by itself, cut by the timeout or an error: tracing off and the buffer given back on the headset)
    if (!at || !at.ok) { const st = await atraceStop(); notes.push('atrace did not end by itself: stopped afterwards (atrace --async_stop' + (st ? ', ' + st : '') + ')'); }
    // (closed and let go: a sampler line after it is never written to a closed file's number, which the system may give out again)
    if (raw != null) { try { fs.closeSync(raw); } catch {} raw = null; }
  }
  const t1h = hNow();
  const sr = await samp;
  if (!at.ok) sayRaw('atrace -t', at);
  if (!at.ok && !red.events()) { pack.end(); throw new Error('atrace would not trace (' + exitWord(at) + ')'); }
  if (!sr.ok) notes.push('the kgsl sampler stopped early');
  else if (kfiles.length) notes.push('the kgsl sampler read every ' + SAMPLE_S * 1000 + ' ms or so, about ' + Math.round(1 / SAMPLE_S) + ' short processes a second of its own (adb shell)');
  // (after: which thread is whose, with the listing before, and the heat)
  const psr = await adb(PS_ARGS, { timeout: 20000 });
  const ps = mergePs(ps0, psr.ok ? parsePs(psr.out) : null);
  if (!ps || !ps.threads.size) notes.push("ps did not list the threads: processes say unknown, threads only Chromium's own names");
  else if (!ps0 || !psr.ok) notes.push('ps listed the threads only ' + (ps0 ? 'before' : 'after') + ' the capture');
  const h1 = await adb(['shell', 'dumpsys', 'thermalservice'], { timeout: 10000 });
  const out = red.finish({ ps, policies, sec });
  // (the headset's clock: atrace's own marker of the wall clock, else this helper's reading of it around the capture. t0 and t1
  // are the stretch the figures cover, where every busy CPU recorded: out.first and out.last)
  const t0 = out.sync && out.first != null ? Math.round(out.first / 1000 + out.sync.offset) : t0h, t1 = out.sync && out.last ? Math.round(out.last / 1000 + out.sync.offset) : t1h;
  if (!out.sync) notes.push("no clock marker in the trace: t0 and t1 are this helper's reading of the headset's clock around the capture");
  delete out.first; delete out.last; delete out.sync;
  const names = red.names();
  if (rawFile) {
    // (the names behind the labels, beside the raw text: so the fixed lists can grow by hand)
    try { fs.writeFileSync(path.join(O.keep, idFile(job, '.systrace-names.txt')), names); } catch (e) { keepErr = keepErr || String(e.message || e); }
  }
  if (keepErr) { notes.push("the raw trace could not be kept on the owner's computer"); warn('The raw system trace could not be kept in ' + O.keep + ': ' + keepErr); }
  if (rawFile) { notes.push("the raw trace and the names behind the labels are kept on the owner's computer"); say('The raw system trace is kept in ' + rawFile + ', the names behind its labels beside it (they name every process and thread: never commit or share them).'); }
  // (SPEC 40.1: the raw text and the names to the relay, every name in them by the owner's choice; the reduced record above
  // still names only the fixed lists)
  const sent = await sysrawSend(job, i, pack, names, notes);
  return Object.assign({ tool: 'atrace', cats, bufKB: kb, kgsl: kfiles, t0, t1 }, out, { heat: { before: heat0, after: h1.ok ? parseHeat(h1.out) : null }, raw: sent, notes: notes.concat(out.notes || []).join('; ') });
}

// ---------- the screen recording, an experiment (SPEC 29: the Quest's helper only) ----------

const REC_DEV = '/sdcard/Download/airportnetworks-bench.mp4';
const VIDEOS = '/sdcard/Oculus/VideoShots';
const MIN_VIDEO = 10 * 1024;
const recDir = () => path.join(os.tmpdir(), 'airportnetworks-bench');
const firstLine = (r) => (String(r.err || '').trim() || String(r.out || '').trim()).split(/\r?\n/)[0] || 'no answer';
async function newestVideo() {
  const r = await adb(['shell', 'ls', '-t', VIDEOS], { timeout: 8000 });
  if (!r.ok) return '';
  return String(r.out).split(/\r?\n/).map((x) => x.trim()).find((x) => /^[\w.\-]+\.mp4$/i.test(x)) || '';
}
// pull the file to this computer (adb pull, straight to disk: a pull into memory failed past 64 MB, about 25 s of
// screenrecord, v251), then delete that one file on the headset: only after a pull that gave the video, and only the
// helper's own file (del false: a file in Meta's capture folder, which may be one of the owner's own, is never deleted).
// The file's path on this computer, or null
async function pullVideo(dev, file, t, notes, del) {
  const part = file + '.part', size = () => { try { return fs.statSync(part).size; } catch { return -1; } };
  const g = await adb(['pull', dev, part], { timeout: 120000 });
  const n = size();
  if (!g.ok || n < 0) { t.err = 'the pull failed: ' + firstLine(g); try { fs.rmSync(part, { force: true }); } catch {} return null; }
  t.bytes = n;
  if (n <= MIN_VIDEO) { t.err = 'the file was ' + n + ' bytes (10 KB or less: no video)'; try { fs.rmSync(part, { force: true }); } catch {} return null; }
  try { fs.renameSync(part, file); } catch (e) { t.err = 'the video could not be kept on this computer: ' + (e.message || e); return null; }
  if (!del) { notes.push('the video is left on the headset as ' + dev + ' (Meta\'s capture folder: the helper deletes nothing there)'); return file; }
  const d = await adb(['shell', 'rm', dev], { timeout: 10000 });
  if (!d.ok || /No such file|denied|Read-only/i.test(String(d.out) + d.err)) notes.push('the file on the headset could not be deleted (' + dev + ': ' + firstLine(d) + ')');
  return file;
}
const CAPTURE = ['shell', 'am', 'startservice', '-n', 'com.oculus.metacam/.capture.CaptureService', '-a'];
const capRefused = (r) => !r.ok || /Error|not found|Exception/i.test(String(r.out) + r.err);
let capturing = false;   // a capture this helper started and has not stopped: quit() stops it too (SPEC 29.2)
// STOP_CAPTURE, asked once more when refused: '' when it stopped, else the answer
async function stopCapture(ms = 10000) {
  let b = null;
  for (let i = 0; i < 2; i++) {
    if (i) await sleep(1000);
    b = await adb(CAPTURE.concat('STOP_CAPTURE'), { timeout: ms });
    if (!capRefused(b)) { capturing = false; return ''; }
  }
  return firstLine(b);
}
const RECORDERS = {
  // Meta's capture service (both actions are guesses: a refused start is reported, not fatal; a refused stop fails the step)
  async metacam(sec, t, notes, file) {
    const before = await newestVideo();
    const a = await adb(CAPTURE.concat('START_CAPTURE'), { timeout: 10000 });
    if (capRefused(a)) { t.err = 'the capture service refused: ' + firstLine(a); return null; }
    capturing = true;
    let no = '';
    try { await sleep(sec * 1000); } finally { no = await stopCapture(); }
    if (no) { t.err = 'STOP_CAPTURE was refused twice: ' + no; return null; }
    let f = '';
    for (let i = 0; i < 10 && !f; i++) { await sleep(500); const n = await newestVideo(); if (n && n !== before) f = n; }
    if (!f) { t.err = 'no new file in ' + VIDEOS; return null; }
    await sleep(500);   // (let it finish writing)
    return await pullVideo(VIDEOS + '/' + f, file, t, notes, false);
  },
  // Android's own recorder (it sees the system's displays)
  async screenrecord(sec, t, notes, file) {
    const a = await adb(['shell', 'screenrecord', '--time-limit', String(sec), REC_DEV], { timeout: (sec + 20) * 1000 });
    if (!a.ok || /Error|Exception|not found|inaccessible/i.test(String(a.out) + a.err)) { t.err = 'screenrecord: ' + firstLine(a); return null; }
    return await pullVideo(REC_DEV, file, t, notes, true);
  },
};
// a program on this computer (ffmpeg, ffprobe), no shell: { ok, missing, out, err }
function runLocal(cmd, args, binary = false, ms = 30000) {
  return new Promise((res) => {
    execFile(cmd, args, { encoding: binary ? 'buffer' : 'utf8', timeout: ms, maxBuffer: 32 << 20, windowsHide: true }, (err, out, errOut) => {
      res({ ok: !err, missing: !!(err && err.code === 'ENOENT'), out, err: String(errOut || (err && err.message) || '') });
    });
  });
}
async function recordStep(st, job) {
  if (O.phone) throw new Error('not on a phone');
  const sec = num(st.sec) >= 1 ? Math.min(30, Math.round(num(st.sec))) : 8;
  const how = st.how === undefined ? 'auto' : st.how;
  if (!['auto', 'screenrecord', 'metacam'].includes(how)) throw new Error('record: how is auto, screenrecord or metacam');
  const tried = [], notes = [];
  // (the video stays on this computer: only its name goes into out; the folder made first, so a refusal fails the step
  // before anything records)
  const name = idFile(job, '.mp4'), file = path.join(recDir(), name);
  try { fs.mkdirSync(recDir(), { recursive: true }); } catch (e) { throw new Error('no folder for the video on this computer (' + recDir() + '): ' + (e.message || e)); }
  let got = null, used = null;
  // (auto: screenrecord first since the Quest 3's first run, where it gave 19 MB for 8 s and Meta's capture no file)
  for (const h of how === 'auto' ? ['screenrecord', 'metacam'] : [how]) {
    const t = { how: h, ok: false, ms: 0, bytes: 0, err: '' }, s0 = Date.now();
    try { got = await RECORDERS[h](sec, t, notes, file); } catch (e) { t.err = String(e.message || e); got = null; }
    t.ms = Date.now() - s0; t.ok = !!got;
    if (t.ok) delete t.err; else if (!t.err) t.err = 'no file';
    tried.push(t);
    if (got) { used = h; break; }
    if (capturing) throw new Error('the capture service would not stop (' + t.err + '): the headset may still be recording; stop it from its own menu');
  }
  const out = { tried, used, bytes: 0, file: null, w: null, h: null, sec: null, still: null, luma: null, notes: '' };
  if (!got) { out.notes = notes.join('; '); return out; }
  out.file = name; out.bytes = fs.statSync(file).size;
  say('The recording is on this computer: ' + file + ' (' + out.bytes + ' bytes; it may show the room: delete it when done).');
  const pr = await runLocal('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height:format=duration', '-of', 'json', file]);
  if (pr.missing) notes.push('no ffprobe on this computer: no size, length or still');
  else {
    let j = null; try { j = JSON.parse(pr.out); } catch {}
    const v = j && j.streams && j.streams[0], d = j && j.format ? parseFloat(j.format.duration) : NaN;
    if (v) { out.w = +v.width || null; out.h = +v.height || null; } else notes.push('ffprobe read no video stream' + (pr.err ? ' (' + pr.err.trim().split(/\r?\n/)[0] + ')' : ''));
    out.sec = isFinite(d) ? r2(d) : null;
    const mid = String(out.sec ? out.sec / 2 : 0);
    const jp = await runLocal('ffmpeg', ['-v', 'error', '-ss', mid, '-i', file, '-frames:v', '1', '-q:v', '4', '-f', 'image2pipe', '-c:v', 'mjpeg', '-'], true);
    const gr = await runLocal('ffmpeg', ['-v', 'error', '-ss', mid, '-i', file, '-frames:v', '1', '-vf', 'scale=64:-2,format=gray', '-f', 'rawvideo', '-'], true);
    if (jp.missing) notes.push('no ffmpeg on this computer: no still');
    else {
      if (gr.ok && gr.out.length) { let sum = 0; for (const x of gr.out) sum += x; out.luma = r1(sum / gr.out.length); }
      if (jp.ok && isJpg(jp.out)) {
        // (the job's next devshot, through the existing route)
        let n = 1;
        try { const g = await api('/api/bench/jobs/' + job.id); if (g.status === 200 && g.data && Array.isArray(g.data.devshots)) n = g.data.devshots.length + 1; } catch {}
        if (n > 5) notes.push('the job has five devshots already: no still posted');
        else {
          const r = await api('/api/bench/jobs/' + job.id + '/devshot?n=' + n, { method: 'POST', body: jp.out, type: 'image/jpeg', ms: 60000 });
          if (r.status < 300) out.still = n; else notes.push('the relay refused the still (' + r.status + ')');
        }
      } else notes.push('ffmpeg made no still' + (jp.err ? ' (' + jp.err.trim().split(/\r?\n/)[0] + ')' : ''));
    }
  }
  out.notes = notes.join('; ');
  return out;
}

// ---------- the helper's own jobs (to: 'adb', SPEC section 9.4) ----------

let HS = '';
let cmdName = '';
const ADB_CMDS = {
  async devshot(st, job) {
    const b = await busyWhy(job, 'no screenshot now');
    if (b) throw new Error(b);
    const n = Number.isInteger(st.n) && st.n >= 1 && st.n <= 5 ? st.n : 1;
    const shot = await devshot();
    const r = await api('/api/bench/jobs/' + job.id + '/devshot?n=' + n, { method: 'POST', body: shot.buf, type: shot.type, ms: 60000 });
    if (r.status >= 300) throw new Error('the relay refused the screenshot (' + r.status + ')');
    return { how: shot.how, n, bytes: shot.buf.length };
  },
  async enter() {
    const p = await connectPage();
    if (!p.cdp) throw new Error('no bench page to press on: ' + p.why);
    const r = await pressEnter(p.cdp);
    if (!r.ok) throw new Error(r.msg);
    return { msg: r.msg };
  },
  // ({ url, how: reloaded (the page open) or started (am start) }; HO, SPEC 41.5: refused while a job runs on the headset, since
  // the reload would end it; it ends a reopen held since bench mode was switched off from the overview)
  async open(st, job) {
    const b = await busyWhy(job, 'bench mode is not opened again now', true);
    if (b) throw new Error(b);
    if (reopenHeld) say(heldBy === 'laptop' ? 'The hold of a page opened from this computer ends: the overview (or the cloud) asked to open the bench page.' : 'The reopen held since bench mode was switched off from the overview ends: the overview (or the cloud) asked to open it.');
    reopenHeld = false; holdKeep(false);
    return await openAddress();
  },
  // (SPEC 27.2: a trace of the browser for sec seconds, from a page job's step when job and step are given)
  async trace(st, job) { return await traceStep(st, job); },
  // (SPEC 38: the system trace, atrace and kgsl reduced here; from a page job's step when job and step are given)
  async systrace(st, job, i) { return await systraceStep(st, job, i); },
  // (SPEC 29.2: the screen recording, an experiment; the Quest's helper only)
  async record(st, job) { return await recordStep(st, job); },
  // (onto the job named by `job`, else this adb job's own record; the summary is the step's out either way)
  async vrapi(st, job) {
    // (v238: without from and to, the last sec seconds, 30 when not given, on the headset's clock as this helper has it)
    const back = st.from === undefined && st.to === undefined, sec = +st.sec > 0 ? Math.min(1800, +st.sec) : 30;
    const to = back ? hNow() : +st.to, from = back ? to - sec * 1000 : +st.from, onto = typeof st.job === 'string' && /^\d{8}-\d{6}-[a-z0-9]{4}$/.test(st.job) ? st.job : job.id;
    if (!(from > 0 && to >= from)) throw new Error('vrapi needs from and to (ms on the headset\'s clock), or neither (the last sec seconds)');
    const v = withBattery(vrapiFor(LOG.lines, LOG.bad, from, to, []));
    const r = await api('/api/bench/jobs/' + onto + '/adb', { method: 'POST', json: v });
    if (r.status >= 300) throw new Error('the relay refused the statistics for job ' + onto + ' (' + r.status + ')');
    return { onto, from, to, n: v.vrapi ? v.vrapi.n : 0, all: v.vrapi ? v.vrapi.all : null, notes: v.notes };
  },
  // (SPEC 40.3: fleet preflight from the cloud, for this headset alone: its settings read, with fix the same fixes as fleet
  // preflight --fix (the volume read only), the row to the relay; refused while a measuring job runs on this headset, since a
  // fix mid-measurement would change what it measures)
  async preflight(st, job) { return await preflightStep(st, job); },
  // (plan row OL, SPEC 45: the headset let sleep as if taken off for sec seconds, then woken; from a page job's step when job and
  // step are given, after seconds after it begins)
  async sleep(st, job) { return await sleepStep(st, job); },
};
// (SPEC 40.3) the name its row goes by: this helper's --name, else the one the cloud read from the relay's list of helpers, else
// the name fleet add gave this headset (adb.json's fleet, by its serial number), else its page's id: a helper run by hand without
// --name keeps the same headset's row under its fleet name, not beside it under the page's id
function pfName(st, job) {
  if (O.name) return O.name;
  if (typeof st.name === 'string' && !nameWhy(st.name)) return st.name;
  const f = HW ? cfgRaw().fleet : null;
  if (f && typeof f === 'object' && !Array.isArray(f)) for (const [n, x] of Object.entries(f)) if (x && typeof x === 'object' && x.serial === HW && !nameWhy(n)) return n;
  return job.hs || HS;
}
// (HO fix, SPEC 41.5) the job this helper knows runs on its headset beside job self, by its own word: another of its own adb
// jobs (own, their ids), else the page's job seen within the last 15 s (page: { id, at }, the id the page gave while its job
// ran, '' when it gave none or runs none now). { id } ('' when it cannot be named), or null when it knows of none. (HO review:
// the page's job is left out when it is job self, as its own ids are: a job never refuses itself)
export function localJob(self, own, page, now) {
  for (const id of own || []) if (id !== self) return { id: String(id) };
  if (page && now - page.at < 15000 && !(page.id && page.id === self)) return { id: page.id || '' };
  return null;
}
// (HO fix) the relay's running jobs for headset mine other than job self, asked within 8 s: { o } (the first, or null), or
// { cannot } (why the relay could not say)
async function relayRunning(self, mine) {
  let b = null;
  try { b = await api('/api/bench/jobs?state=running&limit=1000', { ms: 8000 }); } catch {}
  const L = b && b.status === 200 && b.data && Array.isArray(b.data.jobs) ? b.data.jobs : null;
  if (!L) return { cannot: b ? 'it answered ' + b.status : 'no answer' };
  return { o: L.find((x) => x && x.id !== self && mine && x.hs === mine) || null };
}
const ownJob = (job) => localJob(job.id, jobsRun, { id: pageJobId, at: pageJobAt }, Date.now());
// (SPEC 40.3) whether a measuring job runs on this headset: '' when none, else why preflight waits. This helper's own word (its
// page's job, read every 2 s; another job of its own, beside this one) and the relay's list of running jobs for the headset,
// asked each time; a relay that cannot say counts as busy, so a fix never goes on blind. HO fix: the job named wherever it is
// known (its own word's id, else the relay's); a job known to run is refused even when no id is found
async function pfBusy(job) {
  const busy = (id) => 'a measuring job runs on this headset' + (id ? ' (job ' + id + ')' : '') + ': preflight waits until it has ended (send it again then)';
  const loc = ownJob(job);
  if (loc && loc.id) return busy(loc.id);
  const r = await relayRunning(job.id, job.hs || HS);
  if (loc) return busy(r.o ? r.o.id : '');
  if (r.cannot) return 'the relay could not say whether a measuring job runs on this headset (' + r.cannot + '): preflight waits (send it again)';
  return r.o ? busy(r.o.id) : '';
}
// (HO, SPEC 41.5) whether another job runs on this headset, for devshot and open: '' when none, else why the step is refused.
// This helper's own word (another job of its own beside this one, the page's job read every 2 s) and the relay's list of
// running jobs, as pfBusy asks it. A relay that cannot say does not stop a screenshot (it only reads), but stops an open (closed:
// the reload would end a job it could not see), as pfBusy does. HO fix: the job named as pfBusy names it
async function busyWhy(job, what, closed) {
  const busy = (id) => 'a job runs on this headset' + (id ? ' (job ' + id + ')' : '') + ': ' + what + ', try again when it has ended';
  const loc = ownJob(job), mine = job.hs || HS;
  if (loc && loc.id) return busy(loc.id);
  if (!mine || mine === 'adb') return loc ? busy('') : '';
  const r = await relayRunning(job.id, mine);
  if (loc) return busy(r.o ? r.o.id : '');
  if (r.cannot) return closed ? 'the relay could not say whether a job runs on this headset (' + r.cannot + '): ' + what + ', try again' : '';
  return r.o ? busy(r.o.id) : '';
}
async function preflightStep(st, job) {
  if (O.phone) throw new Error('not on a phone (the Quest\'s helper only)');
  if (st.fix !== undefined && typeof st.fix !== 'boolean') throw new Error('preflight: fix is true or false');
  const b0 = await pfBusy(job);
  if (b0) throw new Error(b0);
  const name = pfName(st, job);
  if (!name || name === 'adb') throw new Error('this helper knows neither its name (--name) nor its page\'s id: no row to send');
  const fl = await import('./fleet.mjs');
  // (before each fix the question again: a job taken while the settings were read stops the fixes there)
  const guard = async (k) => { const w = await pfBusy(job); if (w) throw new Error(w + '; stopped before ' + k + "'s fix"); };
  let x;
  try { x = await fl.pfOne((args, o) => adb(args, o), !!st.fix, guard); }
  catch (e) { throw new Error(String(e.message || e) + (e.fixed && e.fixed.length ? ' (fixed before it: ' + e.fixed.join(', ') + ')' : '')); }
  // (one headset alone: the Wi-Fi as on and connected, its network not compared; any browser version)
  fl.pfFinish([x], { compare: false });
  const row = fl.pfRelayRow(name, x, { fix: !!st.fix, how: 'job', job: job.id });
  const sent = await fl.pfSend([row], (p, body) => api(p, { method: 'POST', json: body }), say);
  return Object.assign({ sent }, row);
}
// (L5 review: a job id goes into the relay's paths and the kept files' names, so only the relay's own shape is taken)
export const JOB_ID = /^\d{8}-\d{6}-[a-z0-9]{4}$/;
const idFile = (job, ext) => { if (!JOB_ID.test(String(job && job.id))) throw new Error('the job id is not a bench job id: nothing is kept under it'); return job.id + ext; };
async function runAdbJob(job) {
  if (!job || typeof job.id !== 'string' || !JOB_ID.test(job.id)) { warn('A job whose id is not a bench job id was left alone (nothing run, nothing written).'); return; }
  jobsRun.add(job.id);
  try { await runAdbJobSteps(job); } finally { jobsRun.delete(job.id); }
}
async function runAdbJobSteps(job) {
  const steps = Array.isArray(job.steps) ? job.steps : [];
  const hs = job.hs || HS || 'adb';
  const res = { hs, ok: true, why: '', t0: Date.now(), t1: 0, steps: [], report: BAT ? { battery: { level: BAT.level, charging: BAT.charging, plugged: BAT.plugged, tempC: BAT.tempC } } : null };
  say('Job ' + job.id + ' (' + steps.length + ' step' + (steps.length === 1 ? '' : 's') + ') taken.');
  // (taken by a long ask just as the headset dropped: it waits until the headset is back, up to the job's limit)
  if (cmdName === 'watch') {
    await linkTick();
    const end = Date.now() + (+job.limit > 0 ? +job.limit : 300) * 1000;
    if (LINK.lost) say('Job ' + job.id + ' waits for the headset.');
    while (LINK.lost && !quitting && Date.now() < end) { await sleep(1000); await linkTick(); }
  }
  for (let i = 0; i < steps.length; i++) {
    const st = steps[i] || {};
    try {
      const pr = await api('/api/bench/jobs/' + job.id + '/progress', { method: 'POST', json: { hs, step: i, of: steps.length, note: String(st.cmd || '') } });
      if (pr.data && pr.data.cancel) { res.ok = false; res.why = 'cancelled'; break; }
    } catch {}
    const e = { i, cmd: String(st.cmd || ''), ok: true, t0: Date.now(), t1: 0 };
    try {
      const f = Object.prototype.hasOwnProperty.call(ADB_CMDS, st.cmd) ? ADB_CMDS[st.cmd] : null;
      if (!f) throw new Error('not a helper command: ' + e.cmd);
      e.out = await f(st, job, i);
    } catch (err) { e.ok = false; e.err = String(err.message || err); }
    e.t1 = Date.now();
    res.steps.push(e);
    if (!e.ok && !st.soft) { res.ok = false; res.why = e.err; break; }
  }
  res.t1 = Date.now();
  try { const r = await api('/api/bench/jobs/' + job.id + '/result', { method: 'POST', json: res }); if (r.status >= 300) warn('The relay refused job ' + job.id + "'s result (" + r.status + ').'); }
  catch (e) { relayCut(e); }
  say('Job ' + job.id + (res.ok ? ' done.' : ' failed: ' + res.why));
}
// (v238) the page's id from the relay when the page could not be read (in the owner's first run status showed no helper
// beside the headset while it took jobs as 'adb': its DevTools reads of the page had not given the id): the one headset the
// relay heard from in the last minute, if there is exactly one; asked at most every 30 s
let hsAskedAt = 0;
// (v251: a page the relay lists that is no phone's, tablet's or desktop's by its report (an older page's says none), and
// whose helper is not a phone's: a phone page was taken for the one headset)
const headsetPage = (h) => { const d = h.report && h.report.device; return (!d || d === 'headset') && !(h.adb && h.adb.kind === 'phone'); };
async function hsFromRelay() {
  // (SPEC 26.3: a phone's helper reads its own page's id only; L3: so does a named one, one of several, whose one headset
  // the relay hears from may be another helper's)
  if (O.phone || O.name || HS || Date.now() - hsAskedAt < 30000) return;
  hsAskedAt = Date.now();
  try {
    const r = await api('/api/bench', { ms: 8000 });
    const L = r.status === 200 && r.data && Array.isArray(r.data.headsets) ? r.data.headsets.filter((h) => h && h.ago <= 60 && /^[a-z0-9]{8}$/.test(h.hs) && headsetPage(h)) : [];
    if (L.length === 1) { HS = L[0].hs; say('The headset ' + HS + ' is the one the relay hears from: asking for its jobs as its helper.'); }
  } catch { /* asked again later */ }
}
// (HO fix round, SPEC 41.5: a named helper started again with a hold kept without its page's id (the older form) and no page
// found: the id it asked as before it started again, from the relay's list of helpers (the relay keeps one entry a name for
// ten minutes, until this helper's own first ask drops it: so asked before that ask). '' none listed or the relay unreachable)
async function hsOfName() {
  try {
    const r = await api('/api/bench', { ms: 8000 });
    const L = r.status === 200 && r.data && Array.isArray(r.data.adb) ? r.data.adb.filter((a) => a && a.name === O.name && /^[a-z0-9]{8}$/.test(a.hs)).sort((x, y) => (+x.ago || 0) - (+y.ago || 0)) : [];
    return L.length ? L[0].hs : '';
  } catch { return ''; }
}
async function adbJobRound(wait) {
  await hsFromRelay();
  // (HO fix round, SPEC 41.5: an id learned while the hold lasts (here from the relay's list, hsFromRelay) is saved with the hold,
  // as pageRound saves one read from the page, so a helper started again with the page closed asks as it)
  if (reopenHeld && holdHs !== (/^[a-z0-9]{8}$/.test(HS) ? HS : '')) holdKeep(true);
  let r;
  // (until the page's id is known the helper asks as 'adb': it then takes the jobs for no headset in particular, an open
  // for a headset with no page of the site among them)
  // (SPEC 26.3: kind, so an adb job for no headset in particular reaches a helper of its device)
  // (L3: a named helper says its name, which the relay lists beside its headset; an older relay ignores it)
  // (HO fix, SPEC 41.5: held=1 while this helper holds its reopen, so the overview still says why once the silent page has left
  // the relay's list after ten minutes; a --once helper reopens nothing and never sends it)
  try { r = await api('/api/bench/next?role=adb&hs=' + encodeURIComponent(HS || 'adb') + '&kind=' + (O.phone ? 'phone' : 'quest') + (O.name ? '&name=' + encodeURIComponent(O.name) : '') + careQuery(CARE, P ? true : pageOk, { bat: BAT && Date.now() - BAT.at <= BAT_STALE ? BAT : null, vol: VOL, volAt, at: careAt, own: ownMark(), dev: DEVW, held: reopenHeld && !O.once }) + '&wait=' + wait, { ms: (wait + 10) * 1000 }); }
  catch (e) { relayCut(e); return 'cut'; }
  if (!relayOk(r)) return r.status === 401 || r.status === 404 ? 'no' : 'bad';
  if (r.status === 200 && r.data && r.data.job) await runAdbJob(r.data.job);
  return 'ok';
}

// ---------- frame statistics onto each bench job (SPEC section 9.5) ----------

const handled = new Set();
// (the pages a phone's helper serves: a Quest's helper that has not read its page's id leaves their jobs alone)
async function phonePages() {
  try { const r = await api('/api/bench', { ms: 8000 }); return new Set(r.status === 200 && r.data && Array.isArray(r.data.headsets) ? r.data.headsets.filter((h) => h && h.adb && h.adb.kind === 'phone').map((h) => h.hs) : []); }
  catch { return new Set(); }
}
async function attachRound() {
  // (a phone's helper attaches only to its own page's jobs: none until it has read the page's id; L3: a named one, one of
  // several, likewise, or it would put its headset's lines onto another headset's jobs)
  if ((O.phone || O.name) && !HS) return;
  const phones = !O.phone && !HS ? await phonePages() : new Set();
  for (const state of ['done', 'failed']) {
    let r;
    try { r = await api('/api/bench/jobs?state=' + state + '&limit=50'); } catch (e) { relayCut(e); return; }
    if (!relayOk(r)) return;
    for (const sm of (r.data && r.data.jobs) || []) {
      if (!sm || typeof sm.id !== 'string' || handled.has(sm.id)) continue;
      if (HS && sm.hs && sm.hs !== HS) { handled.add(sm.id); continue; }
      if (sm.hs && phones.has(sm.hs)) continue;
      let rec;
      try { const g = await api('/api/bench/jobs/' + encodeURIComponent(sm.id)); if (g.status !== 200) continue; rec = g.data; } catch { continue; }
      // the job's adb field: false asks for nothing; an object is the statistics already attached
      if (!rec || rec.adb === false || (rec.adb && typeof rec.adb === 'object') || rec.to === 'adb') { handled.add(sm.id); continue; }
      if (HS && rec.hs && rec.hs !== HS) { handled.add(sm.id); continue; }
      const res = rec.result;
      if (!res || !(res.t0 > 0)) { handled.add(sm.id); continue; }
      const t1 = res.t1 > res.t0 ? res.t1 : res.t0;
      const hn = hNow();                                                    // (the headset's clock: t1 is the page's)
      if (hn - t1 > LOG.keep) { handled.add(sm.id); continue; }             // older than the lines kept
      if (hn - t1 < (O.phone ? 6000 : 3000)) continue;                      // the log's last lines (a phone's next row) may still be coming
      let v;
      if (O.phone) v = phoneFor(PH.rows, res.t0, t1);                       // (SPEC 26.4: the phone's rows as phone, vrapi null)
      else {
        v = vrapiFor(LOG.lines, LOG.bad, res.t0, t1, res.steps);
        if (!LOG.got && !v.vrapi) v.notes = 'the helper has read no VrApi lines from the headset at all (the browser may log none on this system version)';
        withBattery(v);
      }
      try {
        const p = await api('/api/bench/jobs/' + encodeURIComponent(sm.id) + '/adb', { method: 'POST', json: v });
        if (p.status < 300) { handled.add(sm.id); say((O.phone ? "The phone's statistics" : 'Frame statistics') + ' attached to job ' + sm.id + ': ' + v.notes + (v.vrapi ? ', ' + v.vrapi.all.fps + ' fps.' : '.')); }
        else if (p.status !== 409) handled.add(sm.id);
      } catch (e) { relayCut(e); return; }
    }
  }
}

// ---------- the commands ----------

// the bench address: the site with no room in it (O.site carries no hash: parseArgs drops it), so the page the helper opens
// never joins one (v239)
// (SPEC 26.2: the phone's with no benchxr unless --xr asked for one)
const benchAddress = () => O.site + '#dev=on&bench=on' + (O.xr ? '&benchxr=' + O.xr : '');
let opened = 0;
// v239 (the owner's v238 run: open came back done twice and the page stayed in its shared room): with a page of the site
// already open, am start (as Page.navigate) to an address that differs only after the # is a move within the same page,
// which the app never reads after its load, so nothing happened. A page of the site open is therefore reloaded at the
// bench address through DevTools (the address replaced, then a real reload); am start only when none is open.
async function openAddress() {
  const url = benchAddress();
  let how = '';
  try {
    const p = await connectPage();
    if (p.cdp) {
      const was = p.url || '';
      const r = await evalValue(p.cdp, '(history.replaceState(history.state, "", ' + JSON.stringify(url) + '), setTimeout(() => location.reload(), 50), location.href)');
      if (!r.err && r.v === url) {
        how = 'reloaded';
        say('Reloaded the open page at ' + url + (was && was !== url ? ' (it showed ' + was.replace(/#.*$/, '#...') + ')' : '') + '.');
      }
    }
  } catch { /* no DevTools: am start below */ }
  if (!how) {
    // the remote shell parses the line: the address goes in single quotes (it has &); parseArgs refused quotes in it
    const r = await adb(['shell', 'am', 'start', '-a', 'android.intent.action.VIEW', '-d', "'" + url + "'", O.browser]);
    if (!r.ok || /Error|Exception/.test(r.out + r.err)) throw new Fail(BROWSER() + ' did not open the address: ' + (r.err || r.out).trim().split('\n')[0]);
    how = 'started';
    say('Opened ' + url + ' in ' + BROWSER() + '.');
  }
  opened = Date.now();
  return { url, how };
}

const HELD = {
  'the relay wants its password': "The page waits for the relay's password: put the headset on once and enter the relay's password in the menu (this helper never gives the page a password).",
  'developer mode is off': 'The page waits: developer mode is off there.',
  'in a shared room': 'The page waits: it is in a shared room (bench mode leaves it in a moment; it never runs in one).',
  'main site': 'The page waits: bench mode is refused on the main site; use the test site.',
};
function phaseLine(s) {
  const j = s.job ? ', job ' + s.job.id + ' step ' + (s.job.step + 1) + ' of ' + s.job.of : '';
  const why = s.why ? ': ' + s.why : '';
  return 'Bench ' + (s.hs || '?') + ' is ' + s.phase + why + (s.xr ? ' (in ' + String(s.xr).toUpperCase() + ')' : ' (no session)') + j + (s.rel ? ', ' + s.rel : '') + '.';
}

// one look at the page: print a change, press Enter when it waits for one. Returns the state or null.
let pageOk = null;   // (whether the last look found a bench page: null until a look has said; fleet care's "in front")
// (HO, SPEC 41.5: the reopen held, and after how long without a page the helper opens the bench address again; BENCH_ADB_REOPEN_MS
// shortens it for the helper's own test)
const OFF_OVERVIEW = 'switched off from the overview', REOPEN_MS = Math.max(1000, +process.env.BENCH_ADB_REOPEN_MS || 120000);
let reopenHeld = false;
// (HO review, SPEC 41.5: the hold kept in adb.json's held, { key: { at: when it began, ms, hs: its page's id } }, by this helper's --name, else its headset's
// serial number, so a helper started again (fleet watch restarted) keeps it: no open at its start, none after two minutes, until
// an open job or bench mode on ends it. The file read again just before each change, never written over when it does not read)
export const holdKey = (name, hw) => (name ? 'name:' + name : hw ? 'hw:' + hw : '');
// (HO fix 2, 10 December 2026, SPEC 41.5: the page's id saved with the hold, { at, hs }, so a helper started again with the
// page closed asks the relay as that page's id and the overview's Bench mode on reaches it; the older number-only form is
// still read, as a hold without a page's id. { at, hs } or null; hs '' when none was saved)
// (EV, SPEC 42.2: a hold also says who set it, by: 'laptop' for a page opened from this computer (fleet open, the console,
// setup's --site), else 'overview', which every hold written before had; and, a laptop's, the address it opened: its origin
// and path, at most 200 characters, no query or hash. { at, hs, by, url })
export function holdOf(raw, key) {
  const h = raw && raw.held, v = key && h && typeof h === 'object' && !Array.isArray(h) ? h[key] : undefined;
  if (Number.isFinite(v)) return { at: v, hs: '', by: 'overview', url: '' };
  if (v && typeof v === 'object' && !Array.isArray(v) && Number.isFinite(v.at)) {
    return { at: v.at, hs: typeof v.hs === 'string' && /^[a-z0-9]{8}$/.test(v.hs) ? v.hs : '', by: v.by === 'laptop' ? 'laptop' : 'overview', url: typeof v.url === 'string' ? v.url.slice(0, 200) : '' };
  }
  return null;
}
// (EV) one hold written into adb.json's held as read (rec { at, hs, by, url }, or null to take it away): the shape lives here
// alone, the helper's holdKeep and fleet.mjs's saveHeld both write through it. Returns raw
export function holdWrite(raw, key, rec) {
  if (!key) return raw;
  const h = raw.held && typeof raw.held === 'object' && !Array.isArray(raw.held) ? raw.held : {};
  if (rec) {
    const v = { at: Number.isFinite(rec.at) ? rec.at : Date.now() };
    if (typeof rec.hs === 'string' && /^[a-z0-9]{8}$/.test(rec.hs)) v.hs = rec.hs;
    if (rec.by === 'laptop') { v.by = 'laptop'; if (rec.url) v.url = String(rec.url).slice(0, 200); }
    h[key] = v;
  } else delete h[key];
  if (Object.keys(h).length) raw.held = h; else delete raw.held;
  return raw;
}
// (EV) an address as a laptop hold keeps it: its origin and path only (a query or a hash may carry a room or a token)
export const holdUrl = (u) => { try { const x = new URL(u); return (x.origin + x.pathname).slice(0, 200); } catch { return ''; } };
export const holdKept = (raw, key) => !!holdOf(raw, key);
let holdHs = null;   // (the page's id last saved with the hold, '' none; null: nothing saved by this helper or read at its start)
// (EV, SPEC 42.2: who set the hold this helper keeps, 'overview' or 'laptop', '' none; holdSaved: it is in adb.json, written or
// read there by this helper, so a hold found gone from the file was ended by someone, never a failed write of its own;
// holdGone: the reads in a row that found it gone; holdUrlSeen: the laptop's address last said)
let heldBy = '', holdSaved = false, holdGone = 0, holdUrlSeen = '';
function holdKeep(on) {
  const k = holdKey(O.name, HW), hs = /^[a-z0-9]{8}$/.test(HS) ? HS : '';
  holdHs = on ? hs : null;
  if (!on) { heldBy = ''; holdSaved = false; holdGone = 0; holdUrlSeen = ''; }
  if (!k) return;
  const hw = HW ? 'hw:' + HW : '';
  try {
    // (the file goes when nothing is left, as forgetCfg leaves it: cfgUpdate)
    const r = cfgUpdate((raw) => {
      const h = raw.held && typeof raw.held === 'object' && !Array.isArray(raw.held) ? raw.held : {}, was = holdOf(raw, k);
      if (!on) {
        // (EV: a laptop's hold is written under both keys, the name's and the serial number's: both go together; EV look, hold-lock
        // hold-4: a helper without --name also ends the name's key of each fleet name whose record is this serial number)
        const fl = raw.fleet && typeof raw.fleet === 'object' && !Array.isArray(raw.fleet) ? raw.fleet : {};
        const others = [hw, ...Object.keys(fl).filter((n) => HW && fl[n] && fl[n].serial === HW).map((n) => 'name:' + n)].filter((x) => x && x !== k);
        const lap = others.filter((x) => { const o = holdOf(raw, x); return o && o.by === 'laptop'; });
        if (!Object.prototype.hasOwnProperty.call(h, k) && !lap.length) return false;
        holdWrite(raw, k, null);
        for (const x of lap) holdWrite(raw, x, null);
        return true;
      }
      // (kept already with this page's id, or with one while this helper knows none: nothing to write; a page's id that differs
      // takes the saved one's place, the hold's start and its kind kept. EV look, hold-lock hold-7: a hold this helper saved or
      // read that is gone from the file was ended elsewhere (fleet open --bench), never written back; only a first one is)
      if (!was && holdSaved) return false;
      if (was && (was.hs === hs || !hs)) return false;
      holdWrite(raw, k, { at: was ? was.at : Date.now(), hs, by: was ? was.by : heldBy || 'overview', url: was ? was.url : '' });
      return true;
    }, (bad) => warn(configFile() + ' ' + cfgSay(bad) + ': the reopen\'s hold is not kept there (a helper started again forgets it).'));
    if (on && !r.bad) holdSaved = true;
  } catch (e) { warn('Could not keep the reopen\'s hold in ' + configFile() + ': ' + e.message); }
}
const hhmm = (t) => new Date(t).toTimeString().slice(0, 5);
const laptopLine = (h) => 'A page was opened from this computer at ' + hhmm(h.at) + (h.url ? ' (' + h.url + ')' : '') + ': this helper leaves the headset alone (no bench page opened, no Enter pressed) until fleet open --bench ' +
  (O.name || '<name>') + ', the overview\'s Bench mode on, or the cloud\'s send open --to adb.';
// (EV, SPEC 42.2) adb.json's hold for this helper's key, read at every look at the page (one small file, every 2 s): a hold
// set from this computer (fleet open, the console, setup's --site) taken up and said once; another kind, or a new address,
// followed; one this helper keeps but found gone twice in a row (so a read across someone's write never counts) was ended
// there: the helper looks after the bench page again and opens nothing itself (fleet open --bench has). A file that does not
// read changes nothing
function syncHold() {
  const k = holdKey(O.name, HW);
  if (!k) return;
  const r = cfgRead();
  if (r.bad) return;
  const h = holdOf(r.c, k);
  if (h) {
    holdGone = 0;
    if (!reopenHeld || h.by !== heldBy || (h.by === 'laptop' && h.url !== holdUrlSeen)) {
      const was = reopenHeld;
      reopenHeld = true; heldBy = h.by; holdSaved = true; holdUrlSeen = h.url;
      if (holdHs == null) holdHs = h.hs;
      if (!HS && h.hs && !P) HS = h.hs;
      if (h.by === 'laptop') say(laptopLine(h));
      else if (!was) say('Bench mode was switched off from the overview (read from ' + configFile() + '): this helper opens the bench page again only when asked (open).');
    }
    return;
  }
  if (!reopenHeld || !holdSaved) return;
  if (++holdGone < 2) return;
  reopenHeld = false; heldBy = ''; holdSaved = false; holdGone = 0; holdHs = null; holdUrlSeen = '';
  forget('heldoff');
  say('The hold was ended on this computer: this helper looks after the bench page again.');
}
async function pageRound(press) {
  let p;
  try { p = await connectPage(); } catch (e) { sayOnce('page', 'Could not reach the browser\'s DevTools: ' + e.message, true); P = null; return null; }
  if (!p.cdp) { pageOk = false; sayOnce('page', 'No bench page yet: ' + p.why + '.'); return null; }
  forget('page');
  let q;
  try { q = await readState(p.cdp); } catch (e) { sayOnce('state', 'The page did not answer: ' + e.message, true); if (p.cdp.closed) P = null; return null; }
  if (q.err) { sayOnce('state', 'The page: ' + q.err + '.'); return null; }
  forget('state');
  pageOk = true;
  const s = q.s;
  // (the page runs a job: fleet care waits, L5 review; HO fix: its id kept, so a refusal names it; HO review: no job on the page
  // now, its id goes, so a refusal in the 15 s after never names a job that has ended: it names the relay's running job, or none)
  if (s.job) { pageJobAt = Date.now(); pageJobId = typeof s.job.id === 'string' && JOB_ID.test(s.job.id) ? s.job.id : ''; }
  else pageJobId = '';
  if (s.hs && /^[a-z0-9]{8}$/.test(s.hs)) HS = s.hs;
  // (HO, SPEC 41.5: bench mode switched off from the overview: the reopen after two minutes without a page is held until the
  // next open (an adb job's, from the overview or the cloud), so a person who took the headset is not put back into bench
  // mode; bench mode on again by hand ends the hold too)
  // (HO fix 2: the hold saved with the page's id; a page found later with an id of its own (its storage wiped, say): that id
  // wins, as above, and a hold that goes on follows it into adb.json, while bench mode on there ends it)
  if (!s.on && s.phase === 'off' && s.why === OFF_OVERVIEW) { if (!reopenHeld) { say('Bench mode was switched off from the overview: this helper opens the bench page again only when asked (open).'); heldBy = 'overview'; holdKeep(true); } reopenHeld = true; }
  // (EV, SPEC 42.2: a bench page found on ends only the overview's hold; a laptop's, a page opened from this computer, goes on
  // while a bench tab left behind it reads on)
  else if (s.on && reopenHeld && heldBy !== 'laptop') { reopenHeld = false; holdKeep(false); }
  if (reopenHeld && holdHs !== (/^[a-z0-9]{8}$/.test(HS) ? HS : '')) holdKeep(true);
  // (HO fix round, SPEC 41.5: a page found off for another reason (no why: switched off by hand, or reloaded, which forgets the
  // overview's word, bench.js boot) while the hold lasts: the hold goes on, said once, since a page reloaded after Bench mode off
  // from the overview reads just so, and a switch-off by hand is no wish to have bench mode back; an open job or bench mode on
  // ends it)
  if (reopenHeld && heldBy !== 'laptop' && !s.on && s.why !== OFF_OVERVIEW) sayOnce('heldoff', 'The bench page is off, but not by the overview (switched off by hand, or reloaded, which forgets the overview\'s word): the hold goes on until an open job or bench mode on.');
  else forget('heldoff');
  sayOnce('phase', phaseLine(s));
  if (s.phase === 'held' && HELD[s.why]) sayOnce('held', HELD[s.why]); else forget('held');
  if (press && s.phase === 'enter' && !(reopenHeld && heldBy === 'laptop') && Date.now() - lastPress >= O.gap * 1000) {
    const r = await pressEnter(p.cdp);
    sayOnce('press', r.msg, !r.ok);
    if (r.ok) forget('press');
  }
  return s;
}

async function cmdCheck() {
  const d = await findDevice();
  say((O.phone ? 'Phone: ' : 'Headset: ') + d.serial + ' (' + (d.model || d.product || 'model unknown') + (d.net ? ', over Wi-Fi' + (d.twice ? '; also on the cable' : '') : d.twice ? ', on the cable; also over Wi-Fi' : '') + ').');
  const b = await readBattery();
  if (b) { say('Battery: ' + batteryText(b) + '.'); if (batteryLow(b) && !O.phone) warn(LOW); }
  if (O.phone) {
    const t = await adb(['shell', 'dumpsys', 'thermalservice'], { timeout: 8000 });
    const th = t.ok ? parseThermal(t.out) : null;
    say('Thermal status: ' + (th == null ? 'unknown' : th + ' (0 none to 6 shutdown)') + '; the browser: ' + BROWSER() + '.');
    const pw = await adb(['shell', 'dumpsys', 'power'], { timeout: 8000 });
    const p = pw.ok ? parsePower(pw.out) : null;
    if (p) say('The phone is ' + (p.asleep ? 'asleep (watch wakes it; a lock with a PIN stays up)' : 'awake') + '.');
  }
  const s = await pageRound(false);
  if (!O.phone) {
    // (L5, SPEC 39.3: heat, Wi-Fi, storage, the app in front and the proximity override, each a line, a missing one said so)
    const c = await careOf(adb, { browser: O.browser });
    for (const l of careLines(c, { pageOpen: !!(s || P), browserName: BROWSER() })) say(l);
    say('Proximity: ' + (c.prox === 'CLOSE' ? 'held as worn (Virtual proximity state: CLOSE)' : c.prox ? c.prox + ' (not held: watch, or fleet preflight --fix, holds it)' : c.prox === undefined ? 'unknown (dumpsys vrpowermanager did not answer)' : 'not reported by this build (no "Virtual proximity state" in dumpsys vrpowermanager)') + '.');
    for (const x of careFlags(c, { pageOpen: !!(s || P) })) warn('Fleet care: ' + x + '.');
  }
  if (!s && !P) say("Open it with: node tools/bench/adb/adb.mjs open" + (O.phone ? ' --phone' + (O.browser !== 'com.android.chrome' ? ' --browser ' + O.browser : '') : '') + (O.site !== 'https://stories.lab.lbi-netmed.com/' ? ' --site ' + O.site : ''));
  try {
    const r = await api('/api/bench', { ms: 8000 });
    if (relayOk(r)) {
      const hs = (r.data && r.data.headsets) || [];
      say('Relay ' + O.relay + ': ' + hs.length + ' headset' + (hs.length === 1 ? '' : 's') + ' listening, ' + (r.data.queued || 0) + ' queued, ' + (r.data.running || 0) + ' running.');
    } else if (r.status === 401) return 2;
  } catch (e) { relayCut(e); }
  return 0;
}

async function cmdStats() {
  await findDevice();
  if (O.phone) {
    // (a phone: its battery and thermal status every 5 s; no VrApi)
    say("Reading the phone's battery and thermal status for " + O.sec + ' s ...');
    await pageRound(false).catch(() => null);   // (the phone's clock from its page, when one is open)
    const t0 = hNow();
    for (;;) { await phoneTick(); if (hNow() - t0 >= O.sec * 1000) break; await sleep(Math.min(5000, Math.max(0, t0 + O.sec * 1000 - hNow()))); }
    const v = phoneFor(PH.rows, t0 - 1000, hNow() + 1000);
    console.log(phoneTable(v));
    return v.phone ? 0 : 1;
  }
  logcatStart();
  say('Reading the headset\'s VrApi lines for ' + O.sec + ' s ...');
  await sleep(1500);   // (the first lines give the headset's clock)
  const t0 = hNow();
  await sleep(O.sec * 1000);
  const v = vrapiFor(LOG.lines, LOG.bad, t0 - 2000, hNow(), []);
  console.log(statsTable(v));
  return v.vrapi ? 0 : 1;
}
export function phoneTable(v) {
  if (!v.phone) return '\n' + v.notes + '\n';
  const a = v.phone.all, f = (x) => (x == null ? '' : x);
  return ['', '| rows | battery % at the start | at the end | temperature C at the start | at the end | thermal status at most |',
    '| ---: | ---: | ---: | ---: | ---: | ---: |', '| ' + [v.phone.n, a.level0, a.level1, a.tempC0, a.tempC1, a.thermalMax].map(f).join(' | ') + ' |', '', v.notes, ''].join('\n');
}
export function statsTable(v) {
  if (!v.vrapi) return '\n' + v.notes + "\nIs an immersive page running? Quest Browser may also log no VrApi lines on this system version.\n";
  const a = v.vrapi.all, f = (x) => (x == null ? '' : x);
  return ['', '| lines | fps | lowest | stale | CPU level | GPU level | CPU load | GPU load | temperature | free MB |',
    '| ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |',
    '| ' + [a.n, a.fps, a.fpsMin, a.stale, a.cpuLvl, a.gpuLvl, a.cpuPct, a.gpuPct, a.tempC == null ? '' : a.tempC + ' C', a.freeMB].map(f).join(' | ') + ' |',
    '', v.notes, ''].join('\n');
}

async function cmdShot() {
  await findDevice();
  const s = await devshot();
  const out = O.out || path.join(os.tmpdir(), (O.phone ? 'phone-' : 'quest-') + new Date().toISOString().replace(/[:.]/g, '-') + (s.type === 'image/png' ? '.png' : '.jpg'));
  fs.writeFileSync(out, s.buf);
  say('Saved ' + out + ' (' + s.buf.length + ' bytes, ' + s.how + ').');
  return 0;
}

async function cmdEnter() {
  await findDevice();
  const p = await connectPage();
  if (!p.cdp) throw new Fail('No bench page to press on: ' + p.why + '. Run: node tools/bench/adb/adb.mjs open', 4);
  const r = await pressEnter(p.cdp);
  (r.ok ? say : warn)(r.msg);
  return r.ok ? 0 : 4;
}

async function cmdWake() {
  await findDevice();
  await awakeStart();
  say('Press Ctrl+C to stop.');
  await new Promise(() => {});
}

// ---------- losing the headset and finding it again (watch) ----------

// Every 5 s: is the headset still there? Lost: one line, then adb connect (Wi-Fi) and a search every 10 s, backing off to
// 60 s; back: one line, the DevTools forward, the log and the awake setting set up again. While lost, nothing else runs
// (the helper's jobs wait at the relay). Never throws.
const LINK = { lost: 0, tries: 0, next: 0, busy: false };
async function dropPage() {
  if (P) { try { P.cdp.close(); } catch {} }
  P = null; dialog = null;
  // (the forwards went with the dropped connection; removed quietly in case adb kept them)
  for (const p of forwards) await adb(['forward', '--remove', 'tcp:' + p], { timeout: 3000 }).catch(() => {});
  forwards.clear(); fwdPorts.clear();
}
// (L5, SPEC 39.2) this headset's serial number (getprop ro.serialno), read when watch starts: a headset whose Wi-Fi gave it a new
// address is found again by it, among adb's devices or in adb's mDNS, and the new address remembered
let HW = '';
async function reconnect() {
  const cfg = loadCfg();
  const addr = isNet(O.serial) ? O.serial : (cfg && cfg.addr) || '';
  let c = null;
  if (addr) c = await connectQuiet(addr, 8000);
  const keep = O.serial;
  try {
    if (!O.userSerial) O.serial = '';
    const d = await findDevice({ connect: false });
    // (an address that answers with another headset's serial number: that one's lease took the address)
    if (HW && !O.phone) {
      const hw = await hwSerial(d.serial);
      if (hw && hw !== HW) { sayOnce('other', d.serial + ' answers with another headset (' + hw + '), not ' + HW + ': looking for ' + HW + ' elsewhere.', true); throw new Fail('another headset'); }
    }
    return d;
  } catch (e) {
    O.serial = keep;
    const m = HW && !O.phone ? await movedTo(addr || keep).catch(() => null) : null;
    if (m) return m;
    if (c && c.refused) sayOnce('restart', RESTART + '.', true);
    return null;
  }
}
// the same serial number at another address adb already has (or on the cable), else in adb's mDNS (`adb-<serial>` at its new
// address and port), connected and its number read back before it counts
async function movedTo(old) {
  const all = await listDevices().catch(() => []);
  for (const d of all.filter((x) => x.state === 'device' && x.serial !== old && isMine(x))) if ((await hwSerial(d.serial)) === HW) return adopt(d, old);
  const md = await mdnsList().catch(() => []);
  for (const m of md.filter((x) => mdnsHas(x, HW) && connectType(x.type) && x.addr !== old)) {
    const c = await connectQuiet(m.addr, 6000);
    if (!c.ok) continue;
    const d = (await settle(m.addr).catch(() => [])).find((x) => x.serial === m.addr && x.state === 'device');
    if (d && (await hwSerial(d.serial)) === HW) return adopt(d, old);
  }
  return null;
}
function adopt(d, old) {
  O.serial = d.serial;
  const kept = d.net ? rememberAddr(d.serial) : false;
  say('The headset ' + HW + ' answers at ' + d.serial + ' now (was ' + (old || 'unknown') + (kept ? '; remembered in ' + configFile() : '') + ').');
  return d;
}
// a new address into adb.json: a named headset's under `fleet` (its serial number checked), else the one address adb.mjs keeps
function rememberAddr(addr) {
  if (O.name) {
    let kept = false;
    cfgUpdate((raw) => {
      const f = raw.fleet && raw.fleet[O.name];
      if (!f || typeof f !== 'object' || f.serial !== HW) return false;
      f.addr = addr; f.at = new Date().toISOString(); kept = true;
    }, cfgWarn);
    return kept;
  }
  if (cfgRead().bad) { cfgFresh(); return false; }
  const c = loadCfg();
  if (c && c.serial && c.serial !== HW) return false;
  saveCfg({ addr, serial: HW, model: (c && c.model) || '' });
  return true;
}
async function linkTick() {
  if (LINK.busy || quitting) return;
  LINK.busy = true;
  try {
    if (!LINK.lost) {
      const r = await adb(['get-state'], { timeout: 6000 });
      if (r.ok && /^device/.test(String(r.out).trim())) return;
      LINK.lost = Date.now(); LINK.tries = 0; LINK.next = 0;
      say('Lost the ' + DEV() + ' ' + O.serial + ' (' + ((r.err || r.out).trim().split(/\r?\n/)[0] || 'no answer') + '). Trying to reach it again every 10 s; the helper\'s jobs wait.');
      await dropPage();
    }
    if (Date.now() < LINK.next) return;
    const d = await reconnect();
    if (!d) { LINK.tries++; LINK.next = Date.now() + Math.min(60000, 10000 * 2 ** (LINK.tries - 1)); return; }
    say('The ' + DEV() + ' is back: ' + d.serial + (d.net ? ' over Wi-Fi' : ' on the cable') + ', after ' + Math.round((Date.now() - LINK.lost) / 1000) + ' s.');
    LINK.lost = 0;
    forget('restart'); forget('page'); forget('state'); forget('phase'); forget('logcat');
    lastPress = 0;
    await dropPage();                     // (the next look at the page forwards DevTools again)
    logcatStop(); logcatStart();          // (on the serial found now)
    if (awakeOn) await proxTick('when it came back', true).catch(() => {});
    if (O.phone && O.awake) await phoneAwakeTick().catch(() => {});
    await batteryTick(true);
    await careTick(true).catch(() => {});
  } catch (e) { sayOnce('link', 'Could not check the headset: ' + e.message, true); }
  finally { LINK.busy = false; }
}
// the battery in the watch log: on start, and once a minute when it moved by 5 % or the charging changed; a warning below
// 20 % and not charging
let batSaid = null;
async function batteryTick(force) {
  if (LINK.lost && !force) return;
  const b = await readBattery().catch(() => null);
  if (!b) return;
  if (!batSaid || Math.abs(b.level - batSaid.level) >= 5 || b.charging !== batSaid.charging || b.plugged !== batSaid.plugged) { say('Battery: ' + batteryText(b) + '.'); batSaid = b; }
  if (batteryLow(b)) sayOnce('lowbat', O.phone ? 'The battery is below 20 % and not charging: keep the phone charging.' : LOW, true); else forget('lowbat');
}

// Fleet care in the watch log (L5, SPEC 39.3): heat, Wi-Fi, storage and the app in front, once a minute; said on start and
// when a warning comes or goes. The same numbers go to the relay with each ask for a job (SPEC 39.4; never a name).
let CARE = null, careSaid = null, frontAt = 0, careAt = 0;
// (HO, SPEC 39.4: the media volume read every VOL_EVERY (as the activities, a dumpsys: never while a job runs), the owner's mark
// from the fleet's own list in adb.json, and the device's word from adb's model name)
export const VOL_EVERY = 5 * 60 * 1000;
let VOL = null, volAt = 0, DEVW = '';
export function devWord(model) {
  const m = String(model || '');
  if (!m) return '';
  return /quest[\s_-]*3s/i.test(m) ? 'quest-3s' : /quest[\s_-]*3/i.test(m) ? 'quest-3' : /quest[\s_-]*2/i.test(m) ? 'quest-2' : /quest[\s_-]*pro/i.test(m) ? 'quest-pro' : 'other';
}
// (the owner's mark: adb.json's fleet record for this helper's --name, set by fleet mark <name> owner)
function ownMark() {
  if (!O.name) return false;
  try { const f = cfgRaw().fleet, r = f && typeof f === 'object' ? f[O.name] : null; return !!(r && typeof r === 'object' && r.owner === true); } catch { return false; }
}
// (L5 review: while a job of this helper's runs, or the page runs one, the minute's looks leave the headset alone: a dumpsys of
// the activities hitches a frame and would show in a system trace; the next minute after the job looks again)
// (HO fix: the helper's own running adb jobs by id, and the page's last job's id, so a refusal can name the job)
const jobsRun = new Set();
let pageJobAt = 0, pageJobId = '';
export const FRONT_EVERY = 5 * 60 * 1000;   // dumpsys activity activities at most this often (the heaviest of the looks)
const jobBusy = () => jobsRun.size > 0 || Date.now() - pageJobAt < 15000;
export function careFlags(c, { pageOpen = null } = {}) {
  const f = [];
  if (!c) return f;
  if (heatHot(c.heat)) f.push('HOT: ' + heatText(c.heat) + ' (the system holds the headset back: frame times will suffer; let it cool)');
  if (c.wifi && c.wifi.connected && c.wifi.rssi != null && c.wifi.rssi < -70) f.push('Wi-Fi weak: ' + c.wifi.rssi + ' dBm (pictures and jobs may be cut)');
  if (c.wifi && (!c.wifi.on || !c.wifi.connected)) f.push('Wi-Fi ' + (c.wifi.on ? 'not connected' : 'off'));
  if (c.disk && c.disk.freeGB < 2) f.push('storage LOW: ' + c.disk.freeGB + ' GB free (recordings and captures may fail)');
  if (c.front && c.front.front !== c.browser) f.push('NOT in front: ' + (c.front.front ? c.front.front + ' is in front, not Quest Browser' : 'only the system shell shows, Quest Browser is not in front') + ' (the bench page cannot run jobs)');
  else if (c.front && pageOpen === false) f.push('Quest Browser is in front, but no bench page of the site is open');
  return f;
}
async function careTick(force) {
  if (O.phone || LINK.lost || jobBusy()) return;
  const front = !CARE || force || Date.now() - frontAt >= FRONT_EVERY;
  const c = await careOf(adb, { browser: O.browser, prox: false, front });
  if (front) frontAt = Date.now(); else c.front = CARE.front;
  c.prox = proxLast;
  // (HO: the media volume, every five minutes, through the same rule: nothing while a job runs; a --once helper, there for one
  // job, never reads it, so the job's own reads are the only ones)
  if (!O.once && (force || !volAt || Date.now() - volAt >= VOL_EVERY) && !jobBusy()) {
    const fl = await import('./fleet.mjs');
    const v = await fl.volRead((args, o) => adb(args, o)).catch(() => null);
    volAt = Date.now();
    VOL = v && v.v ? { pct: v.v.pct, muted: v.v.muted } : null;
  }
  CARE = c; careAt = Date.now();
  const pageOpen = P ? true : pageOk, flags = careFlags(c, { pageOpen });
  const key = flags.map((x) => x.split(':')[0]).join('|'), first = careSaid == null;
  if (first || force) say('Care: ' + careLines(c, { pageOpen, browserName: BROWSER() }).map((l) => l.replace(/\.$/, '')).join('; ') + '.');
  if (first || force || key !== careSaid) {
    for (const x of flags) warn('Fleet care: ' + x + '.');
    if (!first && !force && !flags.length) say('Fleet care: nothing to flag any more.');
  }
  careSaid = key;
}
// the numbers sent with each ask for a job (SPEC 39.4): fixed words and numbers, never the network's or an app's name. x (HO):
// { bat (parseBattery's), vol ({ pct, muted }), at (when care was read, ms), own, dev, now, held (HO fix, SPEC 41.5: the reopen
// held since bench mode was switched off from the overview) }
export function careQuery(c, pageOpen, x) {
  const e = [];
  if (x) {
    if (x.bat && Number.isFinite(x.bat.level)) e.push('bat=' + Math.max(0, Math.min(100, Math.round(x.bat.level))), 'chg=' + (x.bat.charging || x.bat.full ? 1 : 0));
    if (x.vol && Number.isFinite(x.vol.pct)) { e.push('vol=' + Math.max(0, Math.min(100, Math.round(x.vol.pct)))); if (typeof x.vol.muted === 'boolean') e.push('mute=' + (x.vol.muted ? 1 : 0)); }
    if (c && x.at > 0) e.push('look=' + Math.max(0, Math.min(9999, Math.round(((x.now || Date.now()) - x.at) / 1000))));
    // (HO review: the battery's and the volume's own ages, s, since each is read on its own clock: the battery once a minute,
    // the volume every five)
    if (x.bat && Number.isFinite(x.bat.level) && x.bat.at > 0) e.push('blook=' + Math.max(0, Math.min(9999, Math.round(((x.now || Date.now()) - x.bat.at) / 1000))));
    if (x.vol && Number.isFinite(x.vol.pct) && x.volAt > 0) e.push('vlook=' + Math.max(0, Math.min(9999, Math.round(((x.now || Date.now()) - x.volAt) / 1000))));
    if (x.own) e.push('own=1');
    if (x.dev) e.push('dev=' + x.dev);
    if (x.held) e.push('held=1');
  }
  if (!c) return e.length ? '&' + e.join('&') : '';
  // (heat: the surface estimate where named, else the skin or the battery kind; soc: the CPU or the GPU: shown, never judged;
  // HOT is the thermal status, therm, 2 or more)
  const q = [], body = heatBody(c.heat), soc = heatSoc(c.heat);
  if (body != null) q.push('heat=' + Math.round(body));
  if (soc != null) q.push('soc=' + Math.round(soc));
  if (c.heat && c.heat.status != null) q.push('therm=' + c.heat.status);
  if (c.wifi && c.wifi.connected && c.wifi.rssi != null) q.push('rssi=' + c.wifi.rssi);
  if (c.disk) q.push('free=' + c.disk.freeGB);
  const fw = frontWord(c.front, c.browser, pageOpen);
  if (fw) q.push('front=' + fw);
  if (c.prox !== undefined) q.push('prox=' + (c.prox === 'CLOSE' ? 'close' : c.prox ? 'open' : 'none'));
  q.push(...e);
  return q.length ? '&' + q.join('&') : '';
}

// (EV review of the second fix round, hold-lock hold-9) this helper's own word that it knows a hold set from the laptop, for
// fleet open and the console (fleet.mjs's oldHelpers): helpers/<pid>.json beside adb.json, written as it starts, removed as it
// stops; so a helper of these tools started by hand without --holds, or running across an update of these files, is never
// called old. Nothing else reads or acts on it
function helperMark() {
  try {
    const f = path.join(path.dirname(configFile()), 'helpers', process.pid + '.json');
    fs.mkdirSync(path.dirname(f), { recursive: true, mode: 0o700 });
    fs.writeFileSync(f, JSON.stringify({ pid: process.pid, at: Date.now(), holds: 2 }), { mode: 0o600 });
    process.on('exit', () => { try { fs.rmSync(f, { force: true }); } catch {} });
  } catch {}
}
async function cmdWatch() {
  helperMark();
  const d = await findDevice();
  if (!O.phone) HW = d.hw || (await hwSerial(d.serial)) || '';
  if (!O.phone) DEVW = devWord(modelName(d));
  say('Watching ' + d.serial + ' (' + (d.model || (O.phone ? 'phone' : 'Quest')) + (O.phone ? ', ' + BROWSER() : '') + '); the relay is ' + O.relay + (TOKEN ? ' (password set).' : ' (no NOTES_TOKEN and none from the passwords file: jobs and statistics need it).'));
  await awakeStart();
  await batteryTick(true);
  if (O.phone) await phoneTick().catch(() => {});
  logcatStart();
  if (!O.phone) await careTick(false).catch((e) => sayOnce('care', 'Could not read the fleet care numbers: ' + e.message, true));
  // (HO review, SPEC 41.5: a hold kept from before this helper started: held from the first ask, nothing opened at the start,
  // even when the page cannot be looked for, nor after two minutes without a page; with the page open its first look says)
  // (EV look, hold-lock hold-10: a file caught half written, Windows, is read again after 200 ms; one that still does not read
  // leaves the hold unknown, and no bench page is opened at the start over what may be a page opened from the laptop)
  let cr = cfgRead();
  if (cr.bad) { Atomics.wait(NAP, 0, 0, 200); cr = cfgRead(); }
  const holdUnknown = !!(cr.bad && holdKey(O.name, HW));
  if (holdUnknown) warn(configFile() + ' ' + cfgSay(cr.bad) + ': whether a hold stands is not known, so no bench page is opened at the start (it is looked at again every 2 s).');
  const kept = holdOf(cr.c, holdKey(O.name, HW));
  if (kept) {
    reopenHeld = true; holdHs = kept.hs; heldBy = kept.by; holdSaved = true; holdUrlSeen = kept.url;
    say(kept.by === 'laptop' ? laptopLine(kept) : 'The reopen held since bench mode was switched off from the overview is kept from before this helper started: it opens the bench page again only when asked (open).');
  }
  const first = await findPage().catch(() => ({}));
  // (EV look, hold-lock hold-6: the hold read again just before the bench page is opened, at the start and after two minutes
  // without a page, so a hold written while the page was looked for is never opened over; a file that does not read opens nothing)
  const holdFree = () => { if (!holdKey(O.name, HW)) return true; if (cfgRead().bad) return false; syncHold(); return !reopenHeld; };
  if (!first.target && !reopenHeld && !holdUnknown && holdFree()) await openAddress();
  // (HO fix 2, SPEC 41.5: the hold kept with its page's id and no bench page found: this helper asks the relay as that page's
  // id, as it would beside its page, so the overview's Bench mode on and the cloud's send open --to adb --hs <name or id> reach
  // it (an open job opens the address and ends the hold); a page found later gives its own id. Kept without one (the older
  // form): the id from the relay's list, once, before the first ask (a named helper: the id it asked as before it started
  // again, hsOfName; one without a name: the one headset the relay hears from, hsFromRelay), saved with the hold; none
  // listed: it asks as adb, which no job for the headset by its id or name reaches, and says how to open the page by hand)
  if (kept && !first.target && !HS) {
    if (kept.hs) { HS = kept.hs; say('No bench page found: asking for jobs as its page\'s id ' + HS + ', saved with the hold, so the overview\'s Bench mode on (or the cloud\'s send open --to adb) reaches this helper.'); }
    else {
      if (O.name) { const id = await hsOfName(); if (id) { HS = id; say('No bench page found, and the hold was kept without its page\'s id: the relay last heard this helper (' + O.name + ') as the page ' + HS + ', so it asks for jobs as that id, and the overview\'s Bench mode on (or the cloud\'s send open --to adb) reaches it.'); } }
      else await hsFromRelay();
      if (HS) holdKeep(true);
      else say('No bench page found, and the hold was kept without its page\'s id: it asks as adb' + (O.name ? '' : ' until the relay hears from one headset alone') + ', so neither the overview\'s Bench mode on nor a job for this headset by its name or id reaches it until the page is open. To open it: node tools/bench/adb/adb.mjs open --serial ' + d.serial + ' (or Quest Browser by hand).');
    }
  }
  let pageBusy = false, attachBusy = false, noPageSince = 0;
  const pageTick = async () => {
    if (pageBusy || quitting || LINK.lost) return; pageBusy = true;
    try {
      if (!O.once) syncHold();   // (EV, SPEC 42.2: a hold set or ended from this computer, read first)
      const s = await pageRound(true);
      if (!s && !P) { noPageSince = noPageSince || Date.now(); if (!reopenHeld && Date.now() - noPageSince > REOPEN_MS && Date.now() - opened > 300000 && holdFree()) await openAddress().catch((e) => warn(e.message)); }
      else noPageSince = 0;
    } catch (e) { sayOnce('page', e.message, true); }
    pageBusy = false;
  };
  const attachTick = async () => { if (attachBusy || quitting || LINK.lost) return; attachBusy = true; try { await attachRound(); } catch (e) { sayOnce('attach', e.message, true); } attachBusy = false; };
  if (O.once) {
    await sleep(2500);
    await pageTick();
    await adbJobRound(1);
    await attachTick();
    return 0;
  }
  setInterval(pageTick, 2000); pageTick();
  setInterval(attachTick, 5000);
  setInterval(linkTick, 5000);
  setInterval(() => { batteryTick(false).catch(() => {}); }, 60000);
  if (!O.phone) setInterval(() => { careTick(false).catch(() => {}); }, LOOK_MS);
  if (O.phone) setInterval(() => { phoneTick().catch(() => {}); }, 5000);   // (SPEC 26.4: every 5 s)
  for (;;) {
    if (quitting) break;
    if (LINK.lost) { await sleep(2000); continue; }   // (lost: the helper's jobs wait at the relay)
    const r = await adbJobRound(20);
    // (a cut or another refusal: 10 to 30 s; the relay wanting its password or having no bench: a minute)
    if (r === 'cut') await sleep(30000); else if (r === 'no') await sleep(60000); else if (r === 'bad') await sleep(10000);
  }
  return 0;
}

// ---------- wireless: adb over Wi-Fi, so the headset can charge ----------

// the headset's Wi-Fi address from `ip -f inet addr show wlan0`, `ip route` or getprop dhcp.wlan0.ipaddress ('' when none)
export function parseWifiIp(text) {
  const t = String(text || '');
  const ok = (ip) => ip && !/^(127|169\.254|0)\./.test(ip) && ip.split('.').every((x) => +x <= 255);
  let m = t.match(/\binet\s+(\d+\.\d+\.\d+\.\d+)\//);
  if (m && ok(m[1])) return m[1];
  for (const line of t.split(/\r?\n/)) { m = line.match(/\bdev\s+wlan0\b.*\bsrc\s+(\d+\.\d+\.\d+\.\d+)/); if (m && ok(m[1])) return m[1]; }
  m = t.trim().match(/^(\d+\.\d+\.\d+\.\d+)$/);
  return m && ok(m[1]) ? m[1] : '';
}
async function wifiIp() {
  for (const args of [['shell', 'ip', '-f', 'inet', 'addr', 'show', 'wlan0'], ['shell', 'ip', 'route'], ['shell', 'getprop', 'dhcp.wlan0.ipaddress']]) {
    const r = await adb(args, { timeout: 8000 });
    const ip = r.ok ? parseWifiIp(r.out) : '';
    if (ip) return ip;
  }
  return '';
}
async function cmdWireless() {
  if (O.off) return await wirelessOff();
  let d;
  try { d = await findDevice({ usb: true }); }
  catch (e) {
    // (already over Wi-Fi and answering: nothing to do)
    const cfg = loadCfg();
    const all = await listDevices().catch(() => []);
    const w = cfg && all.find((x) => x.serial === cfg.addr && x.state === 'device');
    if (w && !O.userSerial) { say('The headset already answers over Wi-Fi at ' + w.serial + '. To set it up again, plug the cable in and run this again.'); return 0; }
    throw e;
  }
  say('Headset on the cable: ' + d.serial + ' (' + (d.model || d.product || 'model unknown') + ').');
  const ip = await wifiIp();
  if (!ip) throw new Fail('The headset is on no Wi-Fi (it has no Wi-Fi address). Put it on, join the same Wi-Fi as this computer (Settings, Wi-Fi), then run this again.', 3);
  const hw = (await hwSerial(d.serial)) || d.serial;
  const addr = ip + ':' + O.port;
  const t = await adb(['tcpip', String(O.port)], { timeout: 15000 });
  if (!t.ok || /error/i.test(t.out + t.err)) throw new Fail('The headset did not switch its adb to Wi-Fi: ' + ((t.err || t.out).trim().split(/\r?\n/)[0] || 'no answer') + '.');
  say('Switched the headset\'s adb to Wi-Fi (port ' + O.port + '); connecting to ' + addr + ' ...');
  await sleep(2000);    // (adb on the headset restarts)
  let c = null;
  for (let i = 0; i < 6; i++) {
    c = await connectQuiet(addr, 8000);
    if (c.ok) break;
    await sleep(1500);
  }
  if (!c.ok) {
    throw new Fail('The headset did not answer over Wi-Fi at ' + addr + ' (' + c.text + '). This computer and the headset must be on the same Wi-Fi ' +
      '(a guest network often keeps devices apart). The cable still works as before.', 3);
  }
  const all = await settle(addr, 5000);
  const e = all.find((x) => x.serial === addr);
  if (e && e.state === 'unauthorized') {
    throw new Fail('The headset answered over Wi-Fi at ' + addr + ' but has not allowed this computer yet. Put it on, look for the question about debugging, ' +
      'allow it (tick Always allow), then run this again with the cable still in.', 3);
  }
  if (!e || e.state !== 'device') throw new Fail('adb connected to ' + addr + ' but lists it as ' + (e ? e.state : 'missing') + '. Run this again; if it repeats, unplug the cable and plug it in again first.', 3);
  const f = saveCfg({ addr, serial: hw, model: d.model || '' });
  say('Wireless adb is on: the headset answers at ' + addr + ' (remembered in ' + f + ').');
  console.log([
    '',
    'Next:',
    '  1. Unplug the cable and put the headset on its charger.',
    '  2. Run: node tools/bench/adb/adb.mjs watch',
    '     It finds the headset over Wi-Fi by itself.',
    'The headset and this computer stay on the same Wi-Fi. After a headset restart wireless adb is off: plug the cable in',
    'once and run: node tools/bench/adb/adb.mjs wireless',
    'To go back to the cable: node tools/bench/adb/adb.mjs wireless off',
    '',
  ].join('\n'));
  return 0;
}
async function wirelessOff() {
  const cfg = loadCfg();
  const addr = (cfg && cfg.addr) || (isNet(O.serial) ? O.serial : '');
  const all = await listDevices();
  const w = addr && all.find((x) => x.serial === addr && x.state === 'device');
  const u = all.find((x) => !x.net && x.state === 'device' && isMine(x) && (!O.userSerial || x.serial === O.serial));
  // (adb usb restarts the headset's adb on the cable only; through whichever way reaches it)
  const via = w ? addr : u ? u.serial : '';
  if (via) {
    const r = await adbRaw(['-s', via, 'usb'], { timeout: 10000 });
    if (r.ok) say('The headset\'s adb listens on the cable only again.');
    else warn('The headset did not switch back (' + ((r.err || r.out).trim().split(/\r?\n/)[0] || 'no answer') + '); it will after its next restart.');
  } else say('The headset is not reachable now; its adb goes back to the cable by itself after its next restart.');
  if (addr) await adbRaw(['disconnect', addr], { timeout: 5000 });
  forgetCfg();
  say(addr ? 'Forgot the Wi-Fi address ' + addr + '. Commands look for the headset on the cable again.' : 'No Wi-Fi address was remembered. Commands look for the headset on the cable.');
  return 0;
}

// ---------- start and stop ----------

let stopping = null;
function quit(code) {
  if (stopping) return stopping;
  quitting = true;
  stopping = (async () => {
    logcatStop();
    // (a capture the helper started never outlives it: STOP_CAPTURE first, asked twice)
    const stopCap = async () => { if (!capturing) return; const no = await stopCapture(5000); if (no) warn('The capture service would not stop (' + no + '): the headset may still be recording; stop it from its menu.'); else say('Stopped the screen capture this helper started.'); };
    const stopTrace = async () => { if (systracing) await atraceStop(); };
    // (plan row OL: a headset this helper let sleep is woken before anything else)
    const wakeUp = async () => { if (SLEEP.on) { const w = await sleepWake(); say(w && w.ok ? 'Woke the headset this helper had let sleep.' : 'The headset this helper let sleep did not answer: put it on or press its power button.'); } };
    try { await Promise.race([(async () => { await wakeUp(); await stopCap(); await stopTrace(); await awakeStop(); await unforwardAll(); })(), sleep(capturing ? 22000 : SLEEP.on ? 70000 : 10000)]); } catch {}
    if (P) P.cdp.close();
    process.exit(code);
  })();
  return stopping;
}

async function main() {
  // (L3: several headsets by name, tools/bench/adb/fleet.mjs, its own options)
  if (process.argv[2] === 'fleet') { const F = await import('./fleet.mjs'); process.exit(await F.main(process.argv.slice(3))); }
  try { parseArgs(process.argv.slice(2)); } catch (e) { console.error(scrub(e.message)); process.exit(e.code || 1); }
  process.on('SIGINT', () => { if (!stopping) say('Stopping.'); quit(130); });   // (L3: once, when Ctrl+C reaches a fleet helper twice, from the console and from fleet watch)
  process.on('SIGTERM', () => quit(143));
  // (L5 review: a closed terminal, or on Windows its window closed, puts the proximity override back as Ctrl+C does)
  process.on('SIGHUP', () => quit(129));
  if (process.platform === 'win32') process.on('SIGBREAK', () => quit(130));
  process.on('uncaughtException', (e) => { warn('Error: ' + (e && e.message || e)); quit(1); });
  process.on('unhandledRejection', (e) => { warn('Error: ' + (e && e.message || e)); quit(1); });
  let code = 0;
  cmdName = O.cmd;
  // (SPEC 42.16) no NOTES_TOKEN: the passwords file's relay-password, when its relay line is absent or names this relay (the same
  // reading as fleet watch's; a refusal of the file is said and the helper goes on without it)
  if (!TOKEN && !O.noPwFile && (O.cmd === 'watch' || O.cmd === 'check')) {
    try {
      const r = (await import('./fleet.mjs')).helperRelayPw(O.relay, O.pwFile);
      if (r.pw != null) TOKEN = r.pw;
      if (r.line) (r.pw != null ? say : warn)(r.line);
    } catch (e) { warn('The passwords file was not read: ' + (e && e.message || e)); }
  }
  try {
    code = await ({ check: cmdCheck, wake: cmdWake, open: async () => { await findDevice(); await openAddress(); return 0; },
      enter: cmdEnter, stats: cmdStats, shot: cmdShot, watch: cmdWatch, wireless: cmdWireless })[O.cmd]();
  } catch (e) {
    warn(e instanceof Fail ? e.message : 'Error: ' + (e && e.message || e));
    code = e instanceof Fail ? e.code : 1;
  }
  await quit(code);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
