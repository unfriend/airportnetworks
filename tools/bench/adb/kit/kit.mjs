// The event kit (tools/bench/SPEC.md 42.15): what the launchers (event-kit.sh on macOS and Linux, event-kit.ps1 on Windows) run
// once they have put the pinned Node in place. The owner, 16 December 2026: "Event setup streamline, like no manual commands etc,
// maybe one command then it opens a webpage and the rest can be done from there ... preferably a launcher or something so noobs
// can handle it". Everything goes into one folder of this user's (no admin, no Homebrew, no git, no shell profile touched):
//   <kit>/node-v<version>-<os>-<arch>/   Node, put there by the launcher (its SHA-256 checked against nodejs.org's SHASUMS256.txt)
//   <kit>/app/                           the tools, as the manifest lists them, from the main branch (laid out as in the repository)
//   <kit>/platform-tools/                adb, Google's Android SDK Platform-Tools (its SHA-1 checked against Google's own list)
//   <kit>/fleet, <kit>/fleet.cmd         the runbook's fleet commands for this kit (fleet ready, fleet setup ...)
// Then: ~/fleet-passwords.txt made when missing (labels only, never a value; yours alone) and opened in a plain editor, a
// shortcut for later days (a Desktop .command on macOS, a Desktop .cmd on Windows, an applications-menu entry on Linux), the
// cable setup offered while no headset is named, and the console started with --open-browser (the default browser opened at
// its one-time address). Run again (the shortcut does), it brings each part up to date; offline it starts what it has.
//   node kit.mjs --kit <dir> [--base <url>] [--commit <sha>] [--desktop <dir>] [--offline] [--no-console] [--no-shortcut] [--site <url>]
// --base: where the manifest and the tools come from (the main branch's raw files by default; EVENT_KIT_BASE in the launchers).
// Nothing here reads, prints or writes a password: the passwords file is made with its labels alone and read by fleet.mjs's
// parser for which lines hold a value.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import zlib from 'node:zlib';
import { spawn, spawnSync } from 'node:child_process';
import { createInterface } from 'node:readline';
import { pathToFileURL, fileURLToPath } from 'node:url';

// (the owner, 17 December 2026, asked where the one line should point: "The main branch"; main moves only when the owner says)
export const DEFAULT_BASE = 'https://raw.githubusercontent.com/unfriend/airportnetworks/main/';
// (dev's raw files: EVENT_KIT_BASE set to it tries a change to the kit before main moves; a shortcut never keeps it, below)
export const DEV_BASE = DEFAULT_BASE.replace(/main\/$/, 'dev/');
export const EVENT_SITE = 'https://stories.lbi-netmed.com/';
export const MANIFEST = 'tools/bench/adb/kit/manifest.txt';
// (EV kit review, finding 2) the run's files from one commit: the launchers ask GitHub which commit the main branch is at
// (api.github.com, one request) and give it as --commit; the manifest, kit.mjs and every tool then come from that commit's raw
// files, never a mix of two pushes (raw.githubusercontent.com's cache can serve a file of the push before for a few minutes).
// A base ending in /dev/ is pinned the same way, so EVENT_KIT_BASE pointed at dev's raw files for a trial runs as main will.
// What it does not do: say whether that commit is good. Whoever can push to main runs code on every event laptop at its next
// launch; main moves only when the owner says (SPEC 42.15, "Whose code it runs").
const BRANCH = /\/(main|dev)\/$/;
export const branchOf = (base) => (BRANCH.exec(base) || [])[1] || '';
export const atCommit = (base, sha) => (/^[0-9a-f]{40}$/.test(sha || '') && BRANCH.test(base) ? base.replace(BRANCH, '/' + sha + '/') : base);
// (EVENT_KIT_SDK: another place for Google's list and its archives, http on this computer alone: the test's stand-in)
const SDK = /^http:\/\/127\.0\.0\.1:\d+\/([\w-]+\/)*$/.test(process.env.EVENT_KIT_SDK || '') ? process.env.EVENT_KIT_SDK : 'https://dl.google.com/android/repository/';
const REPO_XML = SDK + 'repository2-1.xml', REPO_DL = SDK;
const PT_TERMS = 'https://developer.android.com/studio/terms';
const WIN = process.platform === 'win32';

class Fail extends Error {}
const say = (m) => console.log(m);
const step = (m) => console.log('\n' + (process.stdout.isTTY ? '\x1b[1m' + m + '\x1b[0m' : m));
const warn = (m) => console.error('  ' + m);

// ---------- the manifest ----------
// Lines: "node <x.y.z>" (the Node the launchers put in place), "file <path>" (a file of the repository the kit needs, by its path
// there, laid out the same way under <kit>/app), "# ..." notes. A path is relative, forward slashes, no "..", plain characters.
export function parseManifest(text) {
  const out = { node: '', files: [] }, bad = [];
  String(text || '').split(/\r?\n/).forEach((raw, i) => {
    const l = raw.trim();
    if (!l || l[0] === '#') return;
    const m = /^(node|file)\s+(\S+)$/.exec(l);
    if (!m) return bad.push('line ' + (i + 1) + ': not "node <version>" or "file <path>"');
    if (m[1] === 'node') { if (!/^22\.\d+\.\d+$/.test(m[2])) bad.push('line ' + (i + 1) + ': node is 22.x.y'); else out.node = m[2]; return; }
    const p = m[2];
    if (!/^[A-Za-z0-9._-]+(\/[A-Za-z0-9._-]+)*$/.test(p) || p.split('/').some((x) => x === '..' || x === '.')) return bad.push('line ' + (i + 1) + ': not a plain relative path');
    if (out.files.includes(p)) return bad.push('line ' + (i + 1) + ': listed twice');
    out.files.push(p);
  });
  if (!out.node) bad.push('no node line');
  if (!out.files.length) bad.push('no file line');
  if (bad.length) throw new Fail('The manifest does not read: ' + bad.join('; ') + '.');
  return out;
}

// ---------- downloads ----------
// (EV kit: a proxy named in HTTPS_PROXY is used when the launcher sets NODE_USE_ENV_PROXY; nothing else of the environment)
export async function get(url, { ms = 120000, what = url } = {}) {
  let r;
  try { r = await fetch(url, { cache: 'no-store', redirect: 'follow', signal: AbortSignal.timeout(ms) }); }
  catch (e) { throw new Fail(what + ' could not be downloaded (' + ((e && e.cause && e.cause.code) || (e && e.name) || 'no answer') + '): is this computer online?'); }
  if (r.status !== 200) throw new Fail(what + ' could not be downloaded (the server answered ' + r.status + ').');
  return Buffer.from(await r.arrayBuffer());
}

// ---------- a zip, read without any tool of the system's (platform-tools comes as one) ----------
// Stored and deflated entries, no zip64 (the archive is a few MB). Every entry's path checked to stay inside dest; a Unix mode in
// the entry kept (adb's x bit); a symbolic link made as one; each entry's CRC-32 checked where this Node has zlib.crc32
export function unzip(buf, dest) {
  let eocd = -1;
  for (let i = buf.length - 22; i >= Math.max(0, buf.length - 65557); i--) if (buf.readUInt32LE(i) === 0x06054b50) { eocd = i; break; }
  if (eocd < 0) throw new Fail('not a zip archive');
  const n = buf.readUInt16LE(eocd + 10);
  let p = buf.readUInt32LE(eocd + 16);
  const root = path.resolve(dest), made = [];
  fs.mkdirSync(root, { recursive: true });
  for (let k = 0; k < n; k++) {
    if (buf.readUInt32LE(p) !== 0x02014b50) throw new Fail('the zip\'s directory does not read');
    const method = buf.readUInt16LE(p + 10), crc = buf.readUInt32LE(p + 16), csize = buf.readUInt32LE(p + 20), usize = buf.readUInt32LE(p + 24);
    const nlen = buf.readUInt16LE(p + 28), xlen = buf.readUInt16LE(p + 30), clen = buf.readUInt16LE(p + 32), attr = buf.readUInt32LE(p + 38), off = buf.readUInt32LE(p + 42);
    const name = buf.toString('utf8', p + 46, p + 46 + nlen);
    p += 46 + nlen + xlen + clen;
    if (csize === 0xffffffff || usize === 0xffffffff || off === 0xffffffff) throw new Fail('a zip64 entry (not expected here)');
    const to = path.resolve(root, name);
    if (name.includes('\\') || path.isAbsolute(name) || (to !== root && !to.startsWith(root + path.sep))) throw new Fail('an entry outside the folder: ' + JSON.stringify(name.slice(0, 80)));
    if (name.endsWith('/')) { fs.mkdirSync(to, { recursive: true }); continue; }
    if (buf.readUInt32LE(off) !== 0x04034b50) throw new Fail('an entry does not read');
    const start = off + 30 + buf.readUInt16LE(off + 26) + buf.readUInt16LE(off + 28), raw = buf.subarray(start, start + csize);
    const data = method === 0 ? raw : method === 8 ? zlib.inflateRawSync(raw) : null;
    if (!data) throw new Fail('an entry packed in a way this reader does not know (' + method + ')');
    if (data.length !== usize || (typeof zlib.crc32 === 'function' && (zlib.crc32(data) >>> 0) !== crc)) throw new Fail('an entry is damaged: ' + JSON.stringify(name.slice(0, 80)));
    fs.mkdirSync(path.dirname(to), { recursive: true });
    const mode = (attr >>> 16) & 0xffff;
    if ((mode & 0o170000) === 0o120000 && !WIN) {
      const target = data.toString('utf8'), at = path.resolve(path.dirname(to), target);
      if (path.isAbsolute(target) || !(at === root || at.startsWith(root + path.sep))) throw new Fail('a link outside the folder: ' + JSON.stringify(name.slice(0, 80)));
      fs.symlinkSync(target, to);
    } else {
      fs.writeFileSync(to, data);
      if (!WIN && mode & 0o777) fs.chmodSync(to, mode & 0o755);
    }
    made.push(name);
  }
  return made;
}

// ---------- platform-tools from Google's list ----------
// The stable channel's newest platform-tools for this computer, from repository2-1.xml (as sdkmanager reads it): { rev, url,
// size, sha1 }, or null
export function pickPlatformTools(xml, host) {
  const ch = {};
  for (const m of String(xml).matchAll(/<channel id="([^"]+)">([^<]*)<\/channel>/g)) ch[m[1]] = m[2].trim();
  const found = [];
  for (const m of String(xml).matchAll(/<remotePackage path="platform-tools">([\s\S]*?)<\/remotePackage>/g)) {
    const b = m[1], cr = (/<channelRef ref="([^"]+)"/.exec(b) || [])[1];
    if (ch[cr] !== 'stable') continue;
    const rv = ['major', 'minor', 'micro'].map((k) => +((new RegExp('<' + k + '>(\\d+)</' + k + '>').exec(b) || [])[1] || 0));
    for (const a of b.matchAll(/<archive>([\s\S]*?)<\/archive>/g)) {
      if (!new RegExp('<host-os>' + host + '</host-os>').test(a[1])) continue;
      const size = +((/<size>(\d+)<\/size>/.exec(a[1]) || [])[1] || 0), sha1 = (/<checksum(?: type="sha1")?>([0-9a-f]{40})<\/checksum>/.exec(a[1]) || [])[1], url = (/<url>([^<]+)<\/url>/.exec(a[1]) || [])[1];
      if (size && sha1 && /^platform-tools_r[\w.-]+\.zip$/.test(url || '')) found.push({ rv, rev: rv.join('.'), size, sha1, url });
    }
  }
  found.sort((x, y) => y.rv[0] - x.rv[0] || y.rv[1] - x.rv[1] || y.rv[2] - x.rv[2]);
  return found[0] || null;
}
const ptHost = () => (process.platform === 'darwin' ? 'macosx' : WIN ? 'windows' : 'linux');
const ptRev = (dir) => { try { return (/^Pkg\.Revision\s*=\s*(\S+)/m.exec(fs.readFileSync(path.join(dir, 'source.properties'), 'utf8')) || [])[1] || ''; } catch { return ''; } };
export const adbIn = (kit) => path.join(kit, 'platform-tools', WIN ? 'adb.exe' : 'adb');

// a folder put in place whole: the new one beside it, the old one moved aside and removed
function swapIn(fresh, dir) {
  const old = dir + '.old-' + process.pid;
  if (fs.existsSync(dir)) fs.renameSync(dir, old);
  try { fs.renameSync(fresh, dir); } catch (e) { if (fs.existsSync(old)) fs.renameSync(old, dir); throw e; }
  fs.rmSync(old, { recursive: true, force: true });
}

// ---------- asking (only in a terminal) ----------
const tty = () => !!(process.stdin.isTTY && process.stdout.isTTY);
let RL = null;
function ask(q, yes = true) {
  if (!tty()) return Promise.resolve(yes);
  RL = RL || createInterface({ input: process.stdin, output: process.stdout });
  return new Promise((res) => RL.question(q + (yes ? ' [Y/n] ' : ' [y/N] '), (a) => { a = String(a || '').trim(); res(a ? /^y/i.test(a) : yes); }));
}
const pause = (q) => { if (!tty()) return Promise.resolve(); RL = RL || createInterface({ input: process.stdin, output: process.stdout }); return new Promise((res) => RL.question(q + ' ', () => res())); };
const letGo = () => { if (RL) { RL.close(); RL = null; } };

// ---------- the passwords file ----------
export const PW_TEMPLATE = [
  "# fleet-passwords.txt: the event's passwords, read by the headset tools (fleet watch alone writes relay-password).",
  '# Keep it here, outside any repository, and delete it after the event.',
  '# Write each value after its colon, on the same line. Lines starting with # are notes.',
  '# A line you would rather be asked for each time: delete it. While a line here is empty, the tools take nothing from',
  '# this file, its filled lines neither: fill each one, or delete it.',
  'wifi:',
  'wifi-password:',
  'relay-password:',
  ''].join(WIN ? '\r\n' : '\n');
// where it is: FLEET_PASSWORD_FILE when set (as the tools read it), else fleet-passwords.txt in the home folder
export const pwPath = (env = process.env) => { const e = String(env.FLEET_PASSWORD_FILE || '').trim(); return e ? path.resolve(e.replace(/^~(?=$|[\\/])/, os.homedir())) : path.join(os.homedir(), 'fleet-passwords.txt'); };
// yours alone: chmod 600; on Windows the inherited rights taken off and this user's alone given (icacls, by the user's SID)
function ownOnly(file) {
  if (!WIN) { fs.chmodSync(file, 0o600); return ''; }
  const w = spawnSync('whoami', ['/user', '/fo', 'csv', '/nh'], { encoding: 'utf8', windowsHide: true });
  const sid = (/S-1-[0-9-]+/.exec(String(w.stdout || '')) || [])[0];
  if (!sid) return 'its rights left as your profile folder gives them (whoami did not name your account)';
  const r = spawnSync('icacls', [file, '/inheritance:r', '/grant:r', '*' + sid + ':F'], { encoding: 'utf8', windowsHide: true });
  return r.status === 0 ? '' : 'its rights left as your profile folder gives them (icacls refused)';
}
// the labels in it and whether each holds a value, by fleet.mjs's own parser: never a value
export function pwReport(text, parse) {
  const p = parse(text), lines = [];
  for (const k of ['wifi', 'wifi-password', 'wifi-security', 'relay-password', 'relay']) if (p.v[k] != null) lines.push(k + ': filled');
  for (const f of p.faults) lines.push('line ' + f.line + (f.label ? ' (' + f.label + ')' : '') + ': ' + (f.why === 'empty' ? 'EMPTY: write its value, or delete the line' : f.why));
  // (EV kit review, finding 1: one faulty line keeps the whole file out, the filled lines too, as fleet.mjs reads it)
  if (p.faults.length) lines.push('Until every line above is fixed, the tools take nothing from this file, its filled lines neither.');
  return { lines, ok: !p.faults.length, legacy: p.legacy };
}
function editor(file) {
  const has = (c) => spawnSync(WIN ? 'where' : 'sh', WIN ? [c] : ['-c', 'command -v ' + c], { stdio: 'ignore', windowsHide: true }).status === 0;
  if (WIN) {
    say('  Notepad opens it: write each value after its colon, then File, Save (Ctrl+S) and close Notepad.');
    const t = Date.now(); spawnSync('notepad.exe', [file], { stdio: 'ignore' });
    return Date.now() - t < 3000 ? pause('  Press Enter here once you have saved it.') : Promise.resolve();
  }
  if (tty() && has('nano')) {
    say('  nano opens it in this window: write each value after its colon. Ctrl+O then Enter saves; Ctrl+X leaves.');
    say('  (nano rather than TextEdit: TextEdit can change a quote or a dash in a password without showing it.)');
    letGo(); spawnSync('nano', [file], { stdio: 'inherit' });
    return Promise.resolve();
  }
  const o = process.platform === 'darwin' ? ['open', ['-t', file]] : has('xdg-open') ? ['xdg-open', [file]] : null;
  if (!o) { say('  Open it in a text editor and write each value after its colon: ' + file); return pause('  Press Enter here once you have saved it.'); }
  spawn(o[0], o[1], { stdio: 'ignore', detached: true }).on('error', () => {}).unref();
  return pause('  Press Enter here once you have written it and saved it.');
}
async function passwords(parse) {
  const file = pwPath();
  step('3/5 The passwords file (' + file + ')');
  let st = null;
  try { st = fs.statSync(file); } catch {}
  let made = false;
  if (!st || st.size === 0) {
    fs.mkdirSync(path.dirname(file), { recursive: true });
    // (made empty and yours alone first, then the labels written: on Windows icacls has taken the inherited rights off before
    // anything is in it; EV kit review, finding 4)
    fs.writeFileSync(file, '', { flag: st ? 'w' : 'wx', mode: 0o600 });
    const why = ownOnly(file);
    fs.writeFileSync(file, PW_TEMPLATE);
    say('  Made with its labels only (yours alone' + (why ? ': ' + why : '') + '): write the venue Wi-Fi\'s name and password and the relay\'s password.');
    made = true;
  } else if (!WIN && st.mode & 0o077) { fs.chmodSync(file, 0o600); say('  Made yours alone (others could read it).'); }
  for (let first = true; ; first = false) {
    if (made && first && tty()) await editor(file);
    let rep;
    try { rep = pwReport(fs.readFileSync(file, 'utf8'), parse); } catch (e) { warn('It does not read: ' + e.code); return; }
    for (const l of rep.lines) say('  ' + l);
    if (rep.ok && rep.lines.length) { say('  The tools read it (which lines hold a value is all that is said here, never a value).'); return; }
    if (!tty()) { say(made ? '  Not in a terminal: write it later, then run this again.' : '  The tools refuse it until each line above is fixed.'); return; }
    if (!(await ask('  Open it again to fix it?'))) { say('  Left as it is: the console says what it lacks.'); return; }
    await editor(file);
  }
}

// ---------- the shortcut for later days, and the fleet commands ----------
const shq = (t) => "'" + String(t).replace(/'/g, "'\\''") + "'";
function writeIfNew(file, text, mode) {
  let was = null;
  try { was = fs.readFileSync(file, 'utf8'); } catch {}
  if (was !== text) { fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, text, mode ? { mode } : {}); }
  if (mode && !WIN) fs.chmodSync(file, mode);
  return was !== text;
}
export function shortcuts(kit, { base, desktop, defaultKit }) {
  const app = path.join(kit, 'app', 'tools', 'bench', 'adb'), out = [];
  // (another base is kept in the shortcut, but never dev's: a trial on dev is the line each time, never written down. A laptop
  // set up while dev was the default has no base in its shortcut; its kept launcher still defaults to dev, refreshes itself from
  // dev at the next launch and defaults to main only from then: it moves to main at its second launch, once dev holds this kit)
  const keepBase = base !== DEFAULT_BASE && base !== DEV_BASE;
  const env = (kit !== defaultKit ? 'EVENT_KIT_HOME=' + shq(kit) + ' ' : '') + (keepBase ? 'EVENT_KIT_BASE=' + shq(base) + ' ' : '');
  if (WIN) {
    const ps1 = path.join(app, 'kit', 'event-kit.ps1'), local = process.env.LOCALAPPDATA ? path.join(process.env.LOCALAPPDATA, 'networks-event-kit') : '';
    const at = kit === local ? '%LOCALAPPDATA%\\networks-event-kit\\app\\tools\\bench\\adb\\kit\\event-kit.ps1' : ps1;
    const lines = ['@echo off', 'rem The event console (made by the event kit, tools/bench/SPEC.md 42.15): the tools brought up to date, then the console.'];
    if (kit !== defaultKit) lines.push('set "EVENT_KIT_HOME=' + kit + '"');
    if (keepBase) lines.push('set "EVENT_KIT_BASE=' + base + '"');
    lines.push('powershell -NoProfile -ExecutionPolicy Bypass -File "' + at + '"', 'pause', '');
    const f = path.join(desktop || path.join(os.homedir(), 'Desktop'), 'Event console.cmd');
    writeIfNew(f, lines.join('\r\n')); out.push(f);
    const node = process.execPath;
    writeIfNew(path.join(kit, 'fleet.cmd'), ['@echo off', 'rem The runbook\'s fleet commands with this kit (fleet ready, fleet setup ...): ' + path.join(kit, 'fleet') + ' ready', 'set "PATH=' + path.join(kit, 'platform-tools') + ';%PATH%"',
      '"' + node + '" "' + path.join(app, 'adb.mjs') + '" fleet %*', ''].join('\r\n'));
    return out;
  }
  const sh = path.join(app, 'kit', 'event-kit.sh');
  const script = '#!/bin/sh\n# The event console (made by the event kit, tools/bench/SPEC.md 42.15): the tools brought up to date, then the console.\n' + env + 'exec /bin/sh ' + shq(sh) + ' "$@"\n';
  writeIfNew(path.join(kit, 'fleet'), '#!/bin/sh\n# The runbook\'s fleet commands with this kit: ' + path.join(kit, 'fleet') + ' ready, ... setup, ... prox off all\nPATH=' + shq(path.join(kit, 'platform-tools')) + ':"$PATH" exec ' + shq(process.execPath) + ' ' + shq(path.join(app, 'adb.mjs')) + ' fleet "$@"\n', 0o755);
  if (process.platform === 'darwin') {
    const f = path.join(desktop || path.join(os.homedir(), 'Desktop'), 'Event console.command');
    writeIfNew(f, script, 0o755); out.push(f);
    return out;
  }
  const f = path.join(kit, 'event-console.sh');
  writeIfNew(f, script, 0o755); out.push(f);
  const dq = (t) => '"' + String(t).replace(/(["`$\\])/g, '\\$1') + '"';
  const apps = path.join(process.env.XDG_DATA_HOME || path.join(os.homedir(), '.local', 'share'), 'applications', 'networks-event-console.desktop');
  writeIfNew(apps, ['[Desktop Entry]', 'Type=Application', 'Name=Event console', 'Comment=The headsets\' console for the event (the tools brought up to date first)', 'Exec=' + dq(f), 'Terminal=true', 'Categories=Utility;', ''].join('\n'), 0o644);
  out.push(apps);
  return out;
}

// ---------- the console's lock: a console running already is never updated under it ----------
export function consoleRunning(env = process.env) {
  const base = WIN ? (env.APPDATA || path.join(os.homedir(), 'AppData', 'Roaming')) : (env.XDG_CONFIG_HOME || path.join(os.homedir(), '.config'));
  try {
    const o = JSON.parse(fs.readFileSync(path.join(base, 'airportnetworks-bench', 'console.lock'), 'utf8'));
    if (!Number.isInteger(o.pid)) return null;
    try { process.kill(o.pid, 0); } catch (e) { if (e.code !== 'EPERM') return null; }
    return o;
  } catch { return null; }
}

// ---------- the whole run ----------
function args(argv) {
  const o = { kit: '', base: process.env.EVENT_KIT_BASE || DEFAULT_BASE, commit: '', desktop: '', offline: false, console: true, shortcut: true, site: process.env.EVENT_KIT_SITE || EVENT_SITE };
  for (let i = 0; i < argv.length; i++) {
    const x = argv[i], v = () => { const y = argv[++i]; if (y == null) throw new Fail(x + ' needs a value.'); return y; };
    if (x === '--kit') o.kit = path.resolve(v());
    else if (x === '--base') o.base = v();
    else if (x === '--commit') { o.commit = v(); if (!/^[0-9a-f]{40}$/.test(o.commit)) throw new Fail('--commit is a commit\'s 40 hexadecimal digits.'); }
    else if (x === '--desktop') o.desktop = v();
    else if (x === '--site') o.site = v();
    else if (x === '--offline') o.offline = true;
    else if (x === '--no-console') o.console = false;
    else if (x === '--no-shortcut') o.shortcut = false;
    else throw new Fail('Not understood: ' + x);
  }
  if (!o.kit) throw new Fail('--kit <folder> is needed (the launchers give it).');
  if (!/^https:\/\/|^http:\/\/(127\.0\.0\.1|localhost)[:/]/.test(o.base)) throw new Fail('--base is an https address (or http on this computer, for a test).');
  if (!o.base.endsWith('/')) o.base += '/';
  return o;
}
export function defaultKit(env = process.env) {
  if (WIN) return path.join(env.LOCALAPPDATA || path.join(os.homedir(), 'AppData', 'Local'), 'networks-event-kit');
  if (process.platform === 'darwin') return path.join(os.homedir(), 'Library', 'Application Support', 'networks-event-kit');
  return path.join(env.XDG_DATA_HOME || path.join(os.homedir(), '.local', 'share'), 'networks-event-kit');
}

async function main(argv) {
  const O = args(argv), K = O.kit, APP = path.join(K, 'app');
  fs.mkdirSync(K, { recursive: true });
  const c = consoleRunning();
  if (c) {
    say('\nA console runs already on this computer (pid ' + c.pid + (c.port ? ', port ' + c.port : '') + '): use its browser tab, or press Enter in its window for a new address.');
    say('To bring the tools up to date first, stop it (Ctrl+C in its window, or close the window) and run this again.');
    return 0;
  }

  const FROM = atCommit(O.base, O.commit);
  step('1/5 The tools (' + O.base + (FROM !== O.base ? ', at commit ' + O.commit.slice(0, 12) : '') + ')');
  let man;
  try { man = parseManifest(fs.readFileSync(path.join(K, 'manifest.txt'), 'utf8')); } catch (e) { throw new Fail('The manifest ' + path.join(K, 'manifest.txt') + ' does not read: ' + e.message); }
  if (O.offline) {
    if (!fs.existsSync(path.join(APP, 'tools', 'bench', 'adb', 'adb.mjs'))) throw new Fail('Offline, and no tools here yet: connect this computer to the internet and run it again.');
    say('  Offline: the tools as they were (' + path.join(APP) + ').');
  } else {
    const fresh = APP + '.new-' + process.pid;
    try {
      const got = [];
      for (const f of man.files) got.push([f, await get(FROM + f, { what: f, ms: 60000 })]);
      for (const [f, b] of got) { const to = path.join(fresh, ...f.split('/')); fs.mkdirSync(path.dirname(to), { recursive: true }); fs.writeFileSync(to, b); }
      swapIn(fresh, APP);
      say('  ' + man.files.length + ' files, up to date' + (FROM !== O.base ? ' (the ' + branchOf(O.base) + ' branch at ' + O.commit.slice(0, 12) + ')' : '') + '.');
    } catch (e) {
      fs.rmSync(fresh, { recursive: true, force: true });
      if (!fs.existsSync(path.join(APP, 'tools', 'bench', 'adb', 'adb.mjs'))) throw e;
      warn(e.message + ' Going on with the tools as they were.');
    }
  }
  const fleet = await import(pathToFileURL(path.join(APP, 'tools', 'bench', 'adb', 'fleet.mjs')).href);

  step('2/5 adb (Google\'s Android SDK Platform-Tools)');
  const PT = path.join(K, 'platform-tools'), had = ptRev(PT);
  try {
    if (O.offline) throw new Fail('offline');
    const xml = (await get(REPO_XML, { what: "Google's list of SDK packages", ms: 60000 })).toString('utf8');
    const pick = pickPlatformTools(xml, ptHost());
    if (!pick) throw new Fail("Google's list names no platform-tools for this computer");
    if (had === pick.rev && fs.existsSync(adbIn(K))) say('  ' + pick.rev + ', up to date.');
    else {
      if (!had) {
        say('  adb comes from Google (dl.google.com), under the Android Software Development Kit terms: ' + PT_TERMS);
        if (!(await ask('  Download it (about ' + Math.round(pick.size / 1e6) + ' MB)?'))) throw new Fail('not downloaded: the headsets cannot be reached without adb');
      }
      const z = await get(REPO_DL + pick.url, { what: pick.url, ms: 300000 });
      const sha1 = crypto.createHash('sha1').update(z).digest('hex');
      if (z.length !== pick.size || sha1 !== pick.sha1) throw new Fail(pick.url + ' does not match Google\'s list (size or SHA-1): not used');
      const fresh = PT + '.new-' + process.pid, tmp = fresh + '-x';
      try { unzip(z, tmp); fs.renameSync(path.join(tmp, 'platform-tools'), fresh); swapIn(fresh, PT); } finally { fs.rmSync(tmp, { recursive: true, force: true }); fs.rmSync(fresh, { recursive: true, force: true }); }
      say('  ' + pick.rev + (had ? ' (was ' + had + ')' : '') + ', its SHA-1 as Google lists it.');
    }
  } catch (e) {
    if (!fs.existsSync(adbIn(K))) throw new Fail('adb: ' + e.message + '. Run this again once it can be downloaded.');
    say('  ' + (had || 'the one here') + ', kept (' + e.message + ').');
  }
  const scr = path.join(K, 'scrcpy', WIN ? 'scrcpy.exe' : 'scrcpy');
  const env = Object.assign({}, process.env, { PATH: path.join(K, 'platform-tools') + path.delimiter + (process.env.PATH || ''), ADB: adbIn(K) });
  delete env.NODE_USE_ENV_PROXY;

  await passwords(fleet.pwFileParse);

  step('4/5 The shortcut for later days');
  if (O.shortcut) {
    try {
      const made = shortcuts(K, { base: O.base, desktop: O.desktop, defaultKit: defaultKit() });
      for (const f of made) say('  ' + f);
      say('  ' + (process.platform === 'darwin' ? 'Each morning: double-click Event console on the Desktop.' : WIN ? 'Each morning: double-click Event console on the Desktop.' : 'Each morning: Event console in the applications menu, or ' + made[0] + '.'));
      say('  The runbook\'s fleet commands: ' + path.join(K, WIN ? 'fleet.cmd' : 'fleet') + ' ready (and setup, prox, open ...).');
    } catch (e) { warn('Not made (' + e.message + '): run the one line again each morning instead.'); }
  } else say('  Left out (--no-shortcut).');

  step('5/5 The headsets and the console');
  let named = 0;
  try { named = Object.keys(fleet.fleetCfg()).length; } catch (e) { warn(e.message); }
  if (!named) {
    say('  No headset is named on this computer yet. Each one needs the cable once: put it on, allow USB debugging, tick Always allow.');
    if (tty() && (await ask('  Set them up on the cable now (one at a time; Enter alone at the name question ends it)?'))) {
      letGo();
      spawnSync(process.execPath, [path.join(APP, 'tools', 'bench', 'adb', 'adb.mjs'), 'fleet', 'setup', '--site', O.site], { stdio: 'inherit', env });
    }
  } else say('  ' + named + ' headset' + (named > 1 ? 's' : '') + ' named.');
  letGo();
  if (!O.console) { say('  The console is not started (--no-console).'); return 0; }
  if (!fs.existsSync(scr)) say('  Mirror needs scrcpy (optional): tools/bench/adb/README.md says how to get it' + (WIN ? '' : process.platform === 'darwin' ? ' (brew install scrcpy)' : '') + '; or put it in ' + path.dirname(scr) + '.');
  say('  The console starts: your browser opens it. Keep this window open all day; Ctrl+C here (or closing it) stops the console.\n');
  const ch = spawn(process.execPath, [path.join(APP, 'tools', 'bench', 'adb', 'adb.mjs'), 'fleet', 'console', '--site', O.site, '--open-browser'].concat(fs.existsSync(scr) ? ['--scrcpy', scr] : []), { stdio: 'inherit', env });
  process.on('SIGINT', () => {});   // (Ctrl+C reaches the console too: this one waits for it to end)
  for (const sg of ['SIGTERM', 'SIGHUP']) process.on(sg, () => { try { ch.kill(sg); } catch {} });   // (a window closed, or a stop asked: passed on)
  return await new Promise((res) => ch.on('exit', (code) => res(code == null ? 130 : code)));
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main(process.argv.slice(2)).then((c) => process.exit(c), (e) => { console.error('\nStopped: ' + (e instanceof Fail ? e.message : (e && e.stack) || e)); process.exit(1); });
}
