// The event's console (fleet console; EV, tools/bench/SPEC.md 42.5): a live table of every named headset, on this computer only,
// and actions on one headset or several, each asked first in the page: open an address (a preset or a typed one, in AR or not,
// a button named), Enter AR on the tab shown, a screenshot, mirror, reload, reopen, the bench page again. Started by fleet.mjs
// (fleet console). The actions are fleet's own functions (openOn, mirrorOn, devshot): the console and the CLI do the same
// thing the same way, and the hold from this computer (SPEC 42.2) is written as fleet open writes it.
//
// Who may use it: this computer alone (127.0.0.1), with the address printed at the start. The address carries a random token,
// traded at the first request for a cookie (HttpOnly, SameSite=Strict, named for this port, kept 12 hours) and a redirect to
// /c/, so the token leaves the address bar; the token trades for 30 s after its first use and is spent then (EV look,
// console-lockdown sec-6: a copy in the scrollback, a recording or the browser's history opens nothing later), and Enter in the
// console's terminal prints a new one. Host must be this server's (against DNS rebinding), a post must come from its own page
// (Origin, Sec-Fetch-Site) as JSON (another site's form cannot send it). `sure: true` in each post is only the page's
// confirmation, not a lock.
// What it reads, every --every seconds (10 by default, light: visitors wear the headsets, and a dumpsys can hitch a frame, SPEC
// 39.3): over DevTools the tabs' addresses and titles (/json/list), the AR hook's record on the tab shown (EXPR_XRSEEN; the hook
// set on each new document through one DevTools connection kept open, Page.addScriptToEvaluateOnNewDocument), this app's line-up
// on its own pages only (EXPR_LU), and dumpsys battery; every 60 s dumpsys power and the care reading (heat, Wi-Fi, storage; the
// app in front every 5 minutes). --light: DevTools and the battery alone. Nothing while an action runs on that headset; a
// headset not reached is looked for again every 30 s. One console per computer (console.lock beside adb.json); presets in
// console.json beside it (adb.json's writers keep only their own keys).
import http from 'node:http';
import net from 'node:net';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawn } from 'node:child_process';
import { F, fleetCfg, reach, runOf, openOn, fwdScope, pagesOf, wsOf, evalOn, EXPR_VIS, EXPR_LU, EXPR_XRHOOK, EXPR_XRSEEN, luWords, mirrorOn,
  holdsNow, checkUrl, pressWhy, benchAddr, shortUrl, ourApp, isBenchAddr, oldHelpers, OLD_LINE, PROCS_LINE, holdsInFlightBack, clean, proxLine,
  MAIN_SITE, LAB_SITE, roomCode, roomAddr, roomOfAddr, relayFor, relayPing, pwOn, pwCable, PW_WORDS, PW_OK, PW_PLAIN_LINE, relayPwWhy, pwLiveEnd, secretAdd, secretDrop, scrub as fscrub,
  pwFileLoad, pwFileLine, pwFileWins, pwFileSiteLine, pwFileWhere, PWF_NAME, PWF_LABELS, proxSet } from './fleet.mjs';
import { Fail, Cdp, configFile, parseBattery, parsePower, careOf, heatTop, heatKind, heatHot, devshot, modelName } from './adb.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.resolve(HERE, '..', '..', '..');
// the files served, a fixed list (the overview's look: headsets.css, the app's font and icon)
const FILES = {
  '': [path.join(HERE, 'console', 'console.html'), 'text/html; charset=utf-8'],
  'console.js': [path.join(HERE, 'console', 'console.js'), 'text/javascript; charset=utf-8'],
  'console.css': [path.join(HERE, 'console', 'console.css'), 'text/css; charset=utf-8'],
  'headsets.css': [path.join(ROOT, 'headsets.css'), 'text/css; charset=utf-8'],
  'fonts/B612-Regular.woff2': [path.join(ROOT, 'fonts', 'B612-Regular.woff2'), 'font/woff2'],
  'fonts/B612-Bold.woff2': [path.join(ROOT, 'fonts', 'B612-Bold.woff2'), 'font/woff2'],
  'icons/favicon-32.png': [path.join(ROOT, 'icons', 'favicon-32.png'), 'image/png'],
};
export const HEAD = { 'Cache-Control': 'no-store', 'X-Frame-Options': 'DENY', 'Referrer-Policy': 'no-referrer', 'X-Content-Type-Options': 'nosniff', 'Cross-Origin-Resource-Policy': 'same-origin',
  'Content-Security-Policy': "default-src 'none'; script-src 'self'; style-src 'self'; font-src 'self'; img-src 'self'; connect-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'" };
const BUILT_IN = [{ name: 'This app: event site', url: 'https://stories.lbi-netmed.com/' }, { name: 'This app: test site', url: 'https://stories.lab.lbi-netmed.com/' }];
const WHAT = { open: 'Open', enter: 'Enter AR', shot: 'Screenshot', mirror: 'Mirror', reload: 'Reload', reopen: 'Reopen', bench: 'Bench page', password: 'Relay password' };
// (SPEC 42.15: the log's words for the two that act on no ticked headset; never actions of api/act)
const WORDS = Object.assign({ room: 'Start a room', endday: 'End of day' }, WHAT);
const TOKEN_ENV = process.env.NOTES_TOKEN || '';
// (EV look, console-lockdown sec-2: a page's title, a button's words or a dialog's text reach the terminal with no control
// character in them, fleet's clean: no escape sequence of a page's can write the clipboard or rewrite earlier lines. EV, SPEC
// 42.13: fleet's scrub too, so a password held from the passwords file is kept out of every line)
const scrub = (s) => { s = fscrub(clean(s)); return TOKEN_ENV && TOKEN_ENV.length >= 4 ? s.split(TOKEN_ENV).join('***') : s; };
// (EV, SPEC 42.13) the passwords file's relay-password, read once as the console starts and held in memory for its run (in fleet's
// scrub list meanwhile); the page is told only the file's path, Relay password's question offers it as a button that sends none
const FILE_PW = { v: null, file: '' };
const stamp = () => new Date().toTimeString().slice(0, 8);
const say = (m) => console.log(scrub('[' + stamp() + '] ' + m)), warn = (m) => console.error(scrub('[' + stamp() + '] ' + m));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const first = (r) => (String(r.err || '').trim() || String(r.out || '').trim()).split(/\r?\n/)[0] || 'no answer';
// (EV review) a sentence's end: a full stop unless it ends in one, a question or an exclamation mark already
export const ended = (t) => (/[.?!]$/.test(String(t).trim()) ? String(t).trim() : String(t).trim() + '.');
// (EV review) why a headset is not reached, for the page: adb's own words (in brackets with a colon or a quote) and the address
// and port left out (the terminal keeps them)
export const pageWhy = (t) => ended(String(t || 'not reached').replace(/\s*\([^()]*[:'][^()]*\)/g, '').replace(/^\d{1,3}(\.\d{1,3}){3}:\d+ /, 'it ').replace(/ at \d{1,3}(\.\d{1,3}){3}:\d+/g, ''));

// ---------- the lock and the presets, beside adb.json ----------
const LOCK = () => path.join(path.dirname(configFile()), 'console.lock');
const CFILE = () => path.join(path.dirname(configFile()), 'console.json');
const alive = (pid) => { try { process.kill(pid, 0); return true; } catch (e) { return e.code === 'EPERM'; } };
const answers = (port) => new Promise((res) => {
  const s = net.connect(port, '127.0.0.1'), t = setTimeout(() => { s.destroy(); res(false); }, 1500);
  s.on('connect', () => { clearTimeout(t); s.end(); res(true); }); s.on('error', () => { clearTimeout(t); res(false); });
});
// (another console's lock stands while its pid lives and its port answers, so a pid used again by another program does not keep
// it; the token is never written there. EV look, hold-lock hold-11 and console-lockdown sec-9: the lock is written whole to a
// file of this process's own and linked into place, so it is never seen empty; one that does not read is a console writing it,
// waited for up to 2 s, then stale; a stale one is renamed aside, a rename only one console wins, and put back when the one put aside is not the one
// judged stale)
export async function lockTake(port) {
  const f = LOCK(), mine = JSON.stringify({ pid: process.pid, port, at: new Date().toISOString() });
  fs.mkdirSync(path.dirname(f), { recursive: true, mode: 0o700 });
  for (let i = 0; i < 12; i++) {
    const tmp = f + '.new-' + process.pid;
    let took = false;
    try { fs.writeFileSync(tmp, mine, { mode: 0o600 }); fs.linkSync(tmp, f); took = true; }
    catch (e) {
      // (EV review of the second fix round: a folder that takes no hard link, a FAT or exFAT stick, some synced or network
      // folders on Windows: the lock created whole in place with 'wx' instead, the way before the link; taken, or there already)
      if (e.code !== 'EEXIST') {
        try { fs.writeFileSync(f, mine, { flag: 'wx', mode: 0o600 }); took = true; }
        catch (e2) { if (e2.code !== 'EEXIST') { try { fs.rmSync(tmp, { force: true }); } catch {} throw e2; } }
      }
    }
    try { fs.rmSync(tmp, { force: true }); } catch {}
    if (took) return;
    let was = null, o = null, st = null;
    try { st = fs.statSync(f); was = fs.readFileSync(f, 'utf8'); o = JSON.parse(was); } catch {}
    if (!st) continue;   // (let go meanwhile: tried again at once)
    if (!o && Date.now() - st.mtimeMs < 2000) { await sleep(150); continue; }   // (being written: an older console's own way)
    if (o && o.pid !== process.pid && alive(o.pid) && o.port && await answers(o.port)) {
      throw new Fail('A console already runs on port ' + o.port + ' (pid ' + o.pid + (o.at ? ', since ' + new Date(o.at).toTimeString().slice(0, 5) : '') + '): use its window, or stop it with Ctrl+C there.');
    }
    // (a console that ended without removing it)
    const aside = f + '.old-' + process.pid;
    try { fs.renameSync(f, aside); } catch { continue; }
    let now = null;
    try { now = fs.readFileSync(aside, 'utf8'); } catch {}
    if (now !== was) { try { fs.linkSync(aside, f); } catch (e) { if (e.code !== 'EEXIST') { try { fs.writeFileSync(f, now, { flag: 'wx', mode: 0o600 }); } catch {} } } }
    try { fs.rmSync(aside, { force: true }); } catch {}
  }
  throw new Fail('The console lock ' + f + ' could not be taken.');
}
export function lockDrop() { try { const o = JSON.parse(fs.readFileSync(LOCK(), 'utf8')); if (o.pid === process.pid) fs.unlinkSync(LOCK()); } catch {} }
export function cRead() {
  try {
    const o = JSON.parse(fs.readFileSync(CFILE(), 'utf8'));
    return { presets: Array.isArray(o.presets) ? o.presets.filter((p) => p && typeof p.name === 'string' && typeof p.url === 'string') : [], last: typeof o.last === 'string' ? o.last : '' };
  } catch { return { presets: [], last: '' }; }
}
function cWrite(o) {
  const f = CFILE();
  fs.mkdirSync(path.dirname(f), { recursive: true, mode: 0o700 });
  const t = f + '.tmp-' + process.pid;
  fs.writeFileSync(t, JSON.stringify(o, null, 2) + '\n', { mode: 0o600 });
  fs.renameSync(t, f);
}
// (EV look, console-lockdown sec-8: a name is judged trimmed, as it is saved; no control or format character, such as a
// right-to-left override, so a preset never looks like another; a built-in's name, trimmed or not, is the built-in's)
const presetWhy = (n) => (typeof n !== 'string' || !n.trim() || n.trim().length > 40 || /[<>\p{Cc}\p{Cf}\p{Zl}\p{Zp}]/u.test(n.trim()) ? "a preset's name is 1 to 40 characters, no control or direction marks, no < or >" : '');
const builtInName = (n) => BUILT_IN.some((p) => p.name.toLowerCase() === String(n).trim().toLowerCase()) || String(n).trim().toLowerCase() === ('This app: ' + shortUrl(F.site)).toLowerCase();
function presetsAll() {
  const own = BUILT_IN.slice();
  if (!own.some((p) => p.url === F.site)) own.push({ name: 'This app: ' + shortUrl(F.site), url: F.site });
  return own.map((p) => Object.assign({ builtIn: true }, p)).concat(cRead().presets.filter((p) => !presetWhy(p.name) && !builtInName(p.name)));
}
function presetSave(name, url) {
  name = name.trim();
  const c = cRead(), i = c.presets.findIndex((p) => p.name === name);
  if (url == null) { if (i >= 0) c.presets.splice(i, 1); } else if (i >= 0) c.presets[i].url = url; else c.presets.push({ name, url });
  cWrite(c);
}

// ---------- the headsets, read ----------
const H = new Map();
let paused = false, stopped = false, seq = 0;
const log = [];
// (this app's page: the event site, the test site, --site or --bench-site, fleet.mjs's ourApp; its line-up read there alone)
const appUrl = (u) => ourApp(u);
function hOf(name) {
  let h = H.get(name);
  if (!h) { h = { name, d: null, why: 'not looked for yet', looked: 0, fw: fwdScope(), cdp: null, cdpId: '', tabIds: '', tabId: '', page: null, pageWhy: '', xr: '', xrHidden: false, late: null, lu: null, bat: null, awake: '', care: null, careAt: 0, frontAt: 0, shot: null, busy: null, seen: 0, press: null, roomAsked: '' }; H.set(name, h); }
  return h;
}
function closeCdp(h) { if (h.cdp) { try { h.cdp.close(); } catch {} } h.cdp = null; h.cdpId = ''; }
// (EV review: a headset not reached keeps none of its last readings, so its row never shows an AR, a page or a battery that
// may be gone; seen keeps the time it was last read)
function blank(h) { h.bat = null; h.awake = ''; h.page = null; h.pageWhy = ''; h.xr = ''; h.xrHidden = false; h.late = null; h.lu = null; h.care = null; h.careAt = 0; h.frontAt = 0; }
function lost(h, why) { h.d = null; h.why = why; h.looked = Date.now(); closeCdp(h); h.tabIds = ''; blank(h); h.fw.done().catch(() => {}); }
// the tab the wearer sees, of several: the focused one, else a visible one, else the first
async function pickShown(pages) {
  const look = await Promise.all(pages.map(async (p) => {
    let c = null;
    try { c = await Cdp.open(wsOf(p), 4000); return (await evalOn(c, EXPR_VIS, 3000)).v || null; } catch { return null; } finally { if (c) c.close(); }
  }));
  let i = look.findIndex((x) => x && x.f);
  if (i < 0) i = look.findIndex((x) => x && x.v === 'visible');
  return pages[Math.max(0, i)].id;
}
async function readOne(h) {
  if (h.busy || paused || stopped) return;
  const now = Date.now();
  if (!h.d) {
    if (now - h.looked < 30000) return;
    h.looked = now;
    const R = await reach([h.name]).catch((e) => ({ items: [{ why: e.message }] }));
    const it = R.items[0];
    if (!it || !it.d) { h.why = (it && it.why) || 'not reached'; blank(h); return; }
    h.d = it.d; h.why = '';
  }
  if (h.busy) return;
  const run = runOf(h.d);
  const b = await run(['shell', 'dumpsys', 'battery'], { timeout: 8000 });
  if (!b.ok) { lost(h, 'it stopped answering (adb: ' + first(b) + '): is it switched on, awake and on the same Wi-Fi as this computer?'); return; }
  h.bat = Object.assign(parseBattery(b.out) || {}, { at: now });
  // the page: the tabs from /json/list; the tab shown kept while the same tabs stay open
  const P = await pagesOf(run, h.fw);
  if (!P.pages.length) { h.page = null; h.pageWhy = P.why; h.xr = ''; h.xrHidden = false; h.late = null; h.lu = null; closeCdp(h); h.tabIds = ''; }
  else {
    const ids = P.pages.map((p) => p.id).sort().join();
    if (ids !== h.tabIds || !P.pages.some((p) => p.id === h.tabId)) { h.tabIds = ids; h.tabId = P.pages.length === 1 ? P.pages[0].id : await pickShown(P.pages); }
    const p = P.pages.find((q) => q.id === h.tabId) || P.pages[0];
    h.page = { url: p.url, short: shortUrl(p.url), title: p.title, tabs: P.pages.length }; h.pageWhy = '';
    if (!h.cdp || h.cdp.closed || h.cdpId !== p.id) {
      closeCdp(h);
      try {
        h.cdp = await Cdp.open(wsOf(p), 4000); h.cdpId = p.id;
        // (the Page domain on first: without it Chromium keeps the script but runs it in no new document, EV review's test)
        await h.cdp.send('Page.enable', {}, 4000).catch(() => {});
        await h.cdp.send('Page.addScriptToEvaluateOnNewDocument', { source: EXPR_XRHOOK }, 4000).catch(() => {});
      } catch { h.cdp = null; }
    }
    if (h.cdp && !h.busy) {
      let seen = (await evalOn(h.cdp, EXPR_XRSEEN, 3000).catch(() => ({}))).v;
      // (no record: a document from before this connection, hooked now. A document hooked after its own scripts ran, by this
      // console or another tool, with no call seen since: '?', a session it started before is not seen; the page says 'none'
      // and since when it is watched, h.late, this computer's time, from the hook's own age: EV review)
      if (seen === null) { await evalOn(h.cdp, EXPR_XRHOOK, 3000).catch(() => {}); seen = { early: false, calls: 0, state: '', hookedAgo: 0 }; }
      h.late = !seen.early && !seen.calls ? Date.now() - (Number.isFinite(seen.hookedAgo) ? seen.hookedAgo : 0) : null;
      const x = appUrl(p.url) ? (await evalOn(h.cdp, EXPR_LU, 4000).catch(() => ({}))).v || null : null;
      h.lu = x;
      h.xr = x ? x.xr || '' : !seen ? h.xr : seen.state === 'on' ? (/vr/.test(seen.mode) ? 'vr' : 'ar') : h.late ? '?' : '';
      h.xrHidden = !x && !!seen && seen.state === 'on' && seen.vis === 'hidden';
    }
  }
  // every 60 s: awake, heat, Wi-Fi, storage; the app in front every 5 minutes
  if (!F.light && now - h.careAt >= 60000 && !h.busy) {
    h.careAt = now;
    const pw = await run(['shell', 'dumpsys', 'power'], { timeout: 8000 });
    const s = pw.ok ? parsePower(pw.out) : null;
    if (s) h.awake = s.asleep ? 'asleep' : 'awake';
    const front = now - h.frontAt >= 300000;
    const c = await careOf(run, { browser: 'com.oculus.browser', front, prox: false }).catch(() => null);
    if (c) { if (front) h.frontAt = now; else c.front = h.care ? h.care.front : null; h.care = c; }
  }
  h.seen = Date.now();
}
function rowOf(h, fl, holds) {
  const r = fl[h.name] || {}, on = !!h.d, c = on && h.care ? h.care : {}, top = c.heat ? heatTop(c.heat) : null, x = on ? h.lu : null, w = luWords(x);
  const f = c.front;
  return { name: h.name, model: (h.d && modelName(h.d)) || r.model || '', owner: !!r.owner, reached: h.d ? (h.d.net ? 'wifi' : 'cable') : '', why: h.d ? '' : pageWhy(h.why),
    battery: on && h.bat && h.bat.level != null ? { level: h.bat.level, charging: !!h.bat.charging, at: h.bat.at } : null, awake: on ? h.awake : '',
    front: !f ? '' : !f.front ? 'the shell' : f.front === 'com.oculus.browser' ? 'Quest Browser' : f.front,
    page: on ? h.page : null, pageWhy: on ? h.pageWhy : '', xr: on && h.page ? h.xr : '', xrHidden: on && h.page && h.xr === 'ar' ? h.xrHidden : false, xrSince: on && h.page && h.xr === '?' && h.late ? h.late : 0,
    // (EV look, console-lockdown sec-11: AR on another site is read from a record the page itself can write: shown as its claim)
    xrClaim: on && !!h.page && !x && (h.xr === 'ar' || h.xr === 'vr'),
    room: x && x.code ? w.room : '', lined: x && x.code ? w.lined : '', bench: x && x.bench ? x.bench : '',
    // (EV rooms: the room the last Open or Reopen from here asked for, beside the one the page is in, its connection, and the
    // relay's word when it had no such room; app: this app's page, read)
    roomAsked: h.roomAsked || '', roomConn: x && x.code ? w.conn : '', roomEnd: x && !x.code ? String(x.end || '') : '', app: !!x,
    heat: top != null ? { c: Math.round(top), kind: heatKind(c.heat, top), surface: c.heat.surface != null ? Math.round(c.heat.surface) : null, status: Number.isInteger(c.heat.status) ? c.heat.status : null, cached: c.heat.from === 'cached' } : null, hot: heatHot(c.heat),
    held: holds[h.name] || null, shot: h.shot ? { at: h.shot.at } : null, busy: h.busy ? { what: WORDS[h.busy.what], at: h.busy.at, by: h.busy.by } : null, seen: h.seen };
}
const pwRelayHost = () => { try { return F.relay ? relayFor(F.site, F.relay).host : ''; } catch { return ''; } };
function state() {
  const fl = fleetCfgSafe();
  let holds = {};
  try { holds = holdsNow(fl); } catch {}
  for (const n of Object.keys(fl)) hOf(n);
  return { now: Date.now(), site: F.site, presets: presetsAll(), last: cRead().last, every: F.every, paused, helpers: HELPERS.lines,
    // (EV rooms: this app's addresses, where the Open bar offers a room)
    apps: [...new Set([MAIN_SITE, LAB_SITE, F.site, F.benchSite])],
    // (EV, SPEC 42.11: the relay --relay names for Relay password, by its host, else '': the site's own)
    pwRelay: pwRelayHost(),
    // (EV, SPEC 42.13: the passwords file the console holds a relay's password from, its path alone; '' when none)
    pwFile: FILE_PW.v ? FILE_PW.file : '', pwFileName: FILE_PW.v ? path.basename(FILE_PW.file) : '',
    rows: [...H.values()].filter((h) => fl[h.name]).map((h) => rowOf(h, fl, holds)),
    // (SPEC 42.15: no headset named yet, said in the page; the passwords file's line, its labels alone; End of day's two lists;
    // Start a room's relay, by its host)
    none: !Object.keys(fl).length, pw: PWLINE.v, endday: endLists(fl, holds), roomRelay: pwRelayHostOf(),
    log: log.map((e) => ({ id: e.id, at: e.at, by: e.by, names: e.names, what: WORDS[e.what], lines: e.lines, done: e.done || 0, failed: e.failed || [], bad: !!e.bad, code: e.code || '' })) };
}

// ---------- the event kit's parts (SPEC 42.15) ----------
// Start a room's relay by its host (the site's own, or --relay's, or the passwords file's), '' when it is not one these tools take
const pwRelayHostOf = () => { try { return relayFor(F.site, F.relay).host; } catch { return ''; } };
// The passwords file's line for the page: which labels hold a value, never a value. Read once, as the console starts (the
// relay's password is held from then on), so a change shows after a restart: { file, filled: [labels], missing: [labels],
// legacy } or { file, none: true } (no file: where it would be) or { file, bad } (refused: why, by line and label alone) or { off:
// true } (--no-password-file)
const PWLINE = { v: null };
export function pwLineOf(PF, bad = '') {
  if (F.noPwFile) return { off: true };
  if (bad) { const w = pwFileWhere(); return { file: w ? w.file : path.join(os.homedir(), PWF_NAME), bad }; }
  if (!PF) { const w = pwFileWhere(); return { file: w ? w.file : path.join(os.homedir(), PWF_NAME), none: true }; }
  const filled = PWF_LABELS.filter((k) => PF.v[k] != null);
  return { file: PF.file, filled, missing: PWF_LABELS.filter((k) => !filled.includes(k)), legacy: !!PF.legacy };
}
// End of day's two lists: the proximity override given back on every headset but the owner's (the owner's too when this computer
// opened something on it), as fleet prox off all; the bench page for each headset this computer took from its bench page (its
// hold names the bench id the page had, 42.2), as fleet open --bench
export function endLists(fl, holds) {
  const all = Object.keys(fl).sort(), mine = (n) => !!(holds[n] && holds[n].by === 'laptop');
  return { prox: all.filter((n) => !fl[n].owner || mine(n)), bench: all.filter((n) => mine(n) && /^[a-z0-9]{8}$/.test(holds[n].hs || '')) };
}
// --open-browser: the program that opens this computer's default browser at an address. FLEET_BROWSER_OPENER names another (a
// test's stand-in; a .mjs or .js is run by this Node); else open (macOS), the URL handler of rundll32 (Windows: no shell, so
// nothing in the address is read as a command) or xdg-open (Linux). [command, args]
export function opener(url, env = process.env, plat = process.platform) {
  const o = env.FLEET_BROWSER_OPENER;
  if (o) return /\.m?js$/i.test(o) ? [process.execPath, [o, url]] : [o, [url]];
  if (plat === 'darwin') return ['open', [url]];
  if (plat === 'win32') return ['rundll32.exe', ['url.dll,FileProtocolHandler', url]];
  return ['xdg-open', [url]];
}
// the browser opened (true), or why not said and false: the program not found, or it ended with an error within 5 s
export function openBrowser(url, tell) {
  const [cmd, args] = opener(url);
  const no = (why) => tell('No browser was opened (' + why + '): open the address above in a browser on this computer (it works once, for 30 s after its first use; Enter here prints a new one).');
  return new Promise((res) => {
    let ch, done = false;
    const end = (v, why) => { if (done) return; done = true; if (!v) no(why); res(v); };
    try { ch = spawn(cmd, args, { stdio: 'ignore', windowsHide: true }); } catch (e) { return end(false, path.basename(cmd) + ': ' + ((e && e.code) || 'not started')); }
    ch.on('error', (e) => end(false, path.basename(cmd) + ': ' + ((e && e.code) || 'not started')));
    ch.on('exit', (c) => end(c === 0, path.basename(cmd) + ' ended with ' + c));
    const t = setTimeout(() => { ch.unref(); end(true); }, 5000); t.unref();
    ch.on('spawn', () => tell('The address opened in this computer\'s default browser (it works there once; Enter here opens a new one).'));
  });
}
// Start a room: POST /api/rooms on the site's relay (or --relay's, or the passwords file's), with the passwords file's
// relay-password when there is one (never shown, never sent to the page): the relay makes a code; a room made without a
// version takes the first device's (relay/api/rooms.mjs, createRoom; relay/server.mjs, hello). [status, { code, relay } or { error }]
let ROOM_BUSY = false;
export async function roomStart(by) {
  let RL;
  try { RL = relayFor(F.site, F.relay); } catch (e) { return [400, { error: e.message }]; }
  if (ROOM_BUSY) return [409, { error: 'A room is being started already: wait for its line.' }];
  ROOM_BUSY = true;
  const e = { id: ++seq, at: Date.now(), by, names: [], what: 'room', lines: [], failed: [], prox: [] };
  log.unshift(e); log.splice(50);
  const line = (m) => { const t = fscrub(m); e.lines.push(t); say(t); };
  const pw = FILE_PW.v;
  const bad = (m) => { e.bad = true; line('Start a room: ' + m); return [502, { error: m, id: e.id }]; };
  try {
    // (EV kit review, finding 5: on plain http the password would cross the local network in the clear, so Start a room never
    // sends it there; only a relay on this computer itself takes it over http. The headsets' own pages are another matter: 42.13)
    if (RL.plain && pw && !/^(127\.\d+\.\d+\.\d+|localhost|\[::1\])(:\d+)?$/i.test(RL.host)) return bad('the relay at ' + RL.host + ' is on plain http (the local network): its password would cross that network in the clear, so it is not sent from here. Give the relay\'s https address (node relay/server.mjs --lan serves one; --relay https://...), or start the room on the relay\'s own page. Nothing was started.');
    let r, j = null;
    try {
      r = await fetch(RL.base + '/api/rooms', { method: 'POST', headers: Object.assign({ 'Content-Type': 'application/json' }, pw ? { Authorization: 'Bearer ' + pw } : {}),
        body: JSON.stringify({ app: 'networks' }), cache: 'no-store', redirect: 'manual', signal: AbortSignal.timeout(10000) });
      try { j = await r.json(); } catch {}
    } catch (x) { return bad('the relay at ' + RL.host + ' was not reached from this computer (' + ((x && x.cause && x.cause.code) || (x && x.name) || 'no answer') + '): is this computer online? Nothing was started.'); }
    const code = j && typeof j.code === 'string' && /^[A-Z]{3}$/.test(j.code) ? j.code : '';
    if (r.status === 201 && code) {
      e.code = code;
      line('Room ' + code + ' started on the relay at ' + RL.host + (pw ? ' (with the relay-password from ' + path.basename(FILE_PW.file) + ')' : '') + ': it is in the Room box now. Open with it puts the ticked headsets into it; it waits empty until the first one comes (a relay forgets an empty room after some hours, 6 by default).');
      return [200, { code, relay: RL.host, id: e.id }];
    }
    if (r.status === 401) return bad(pw ? 'the relay at ' + RL.host + ' says the relay-password in ' + FILE_PW.file + ' is not its password (it is case-sensitive): correct that line and start the console again. Nothing was started.'
      : 'the relay at ' + RL.host + ' wants its password: write it on the line relay-password: in ' + (PWLINE.v && PWLINE.v.file ? PWLINE.v.file : '~/' + PWF_NAME) + ' and start the console again (the launcher does). Nothing was started.');
    if (r.status === 429) return bad('the relay at ' + RL.host + ' holds this network back for a minute (too many tries): wait a minute. Nothing was started.');
    if (r.status === 503) return bad('the relay at ' + RL.host + ' holds as many rooms as it takes. Nothing was started.');
    return bad('the relay at ' + RL.host + ' answered ' + r.status + ', not as this app\'s relay does. Nothing was started.');
  } finally { ROOM_BUSY = false; e.done = Date.now(); }
}
// End of day: the proximity override given back (all at once), then the bench headsets to the bench page one after another (as
// Bench page does), then what is left by hand. [status, { id } or { error } or { busy }]
export function endDayStart(by) {
  let fl, holds = {};
  try { fl = fleetCfg(); } catch (x) { return [400, { error: x.message }]; }
  try { holds = holdsNow(fl); } catch {}
  const L = endLists(fl, holds), names = [...new Set(L.prox.concat(L.bench))].sort();
  if (!names.length) return [400, { error: Object.keys(fl).length ? 'Nothing to do: the only headset named is the owner\'s, and nothing was opened on it from here.' : 'No headset is named yet: nothing to do.' }];
  const busy = names.map((n) => hOf(n)).filter((h) => h.busy);
  if (busy.length) return [409, { busy: busy.map((h) => ({ name: h.name, what: WORDS[h.busy.what], by: h.busy.by })) }];
  const e = { id: ++seq, at: Date.now(), by, names, what: 'endday', lines: [], failed: [], prox: [] };
  log.unshift(e); log.splice(50);
  for (const n of names) hOf(n).busy = { what: 'endday', at: e.at, by, id: e.id };
  const line = (m) => { const t = fscrub(m); e.lines.push(t); say(t); };
  const failed = new Set();
  say('End of day on ' + names.join(', ') + ' (from the console): the proximity override given back' + (L.bench.length ? ', then ' + L.bench.join(', ') + ' to the bench page' : '') + '.');
  (async () => {
    try {
      await Promise.all(L.prox.map(async (n) => {
        const h = hOf(n);
        try {
          if (!h.d) {
            const R = await reach([n]).catch((x) => ({ items: [{ why: x.message }] })), it = R.items[0];
            if (!it || !it.d) { h.why = (it && it.why) || 'not reached'; blank(h); failed.add(n); e.lines.push(n + ': proximity override not given back: cannot be reached: ' + pageWhy(h.why) + ' It ends by itself at its next restart.'); return; }
            h.d = it.d; h.why = '';
          }
          const r = await proxSet(runOf(h.d), n, 'off');
          line(r.line);
          if (!r.ok) failed.add(n);
        } catch (x) { failed.add(n); line(n + ': proximity override: ' + ended(x.message)); }
      }));
      for (let i = 0; i < L.bench.length; i++) {
        const n = L.bench[i];
        if (i) await sleep(2000);
        let ok = false;
        try { ok = await doOne(hOf(n), { what: 'bench' }, e); } catch (x) { line(n + ': ' + ended(x.message)); }
        if (!ok) failed.add(n);
      }
      if (!L.bench.length) line('No headset was taken from its bench page from this computer (no hold names a bench id): a bench headset that is not on its bench page gets Bench page from its row (More).');
      e.failed = names.filter((n) => failed.has(n));
      const pwf = PWLINE.v && PWLINE.v.file && !PWLINE.v.none ? PWLINE.v.file : '';
      line('Left by hand: ' + [
        pwf ? 'delete the passwords file ' + pwf + ' (it holds the venue Wi-Fi\'s and the relay\'s passwords; ' + (process.platform === 'win32' ? 'in the Explorer, or del "' + pwf + '" in cmd' : process.platform === 'darwin' ? 'drag it to the Bin and empty it, or rm ' + pwf + ' in Terminal' : 'rm ' + pwf) + '), and change those passwords if a backup of this computer may hold it' : '',
        e.failed.length ? 'the headsets that failed above (' + e.failed.join(', ') + '): their override ends at a restart, Bench page from their row' : '',
        'the owner\'s headset and any headset still in a story: Exit in the headset',
        'then stop this console: Ctrl+C in its window, or close the window'].filter(Boolean).join('; ') + '.');
    } finally {
      for (const n of names) { const h = hOf(n); h.busy = null; h.tabIds = ''; h.careAt = 0; }
      e.done = Date.now();
      if (e.failed.length) warn('End of day FAILED on ' + e.failed.join(', ') + ' (the lines above say why).');
    }
  })();
  return [202, { id: e.id }];
}

// ---------- actions ----------
// an address's origin and path (a page's # changes as it runs)
const pathOf = (u) => { try { const x = new URL(u); return x.origin + x.pathname; } catch { return ''; } };
// what Reopen does on a headset now: { url, ar, bench, press } (EV review: in AR only when it was seen in AR, the bench page as
// the bench page; the page's confirmation says the same per headset, from the row it shows). The bench page is told by its own
// word, the line-up's bench phase (EV look, hold-lock hold-3: the app rewrites its # as it runs, so a live bench page's address
// almost never says bench=on), else by its address; it is reopened at the bench address, held by no one
// (EV rooms: into the room its last Open from here asked for, on this app's page, whatever room the page shows now)
export function reopenOf(h) {
  const u = h.page && /^https?:/.test(h.page.url) ? h.page.url : cRead().last || F.site;
  const bench = !!(h.lu && h.lu.bench && ourApp(u)) || isBenchAddr(u);
  const room = !bench && h.roomAsked && ourApp(u) ? h.roomAsked : '';
  return { url: bench ? benchAddr(F.benchSite) : room ? roomAddr(u, room) : u, ar: !bench && h.xr === 'ar', bench, room, press: !bench && h.press && h.press.at === pathOf(u) ? h.press.text : null };
}
// (EV look, hold-lock hold-1 and owners-day ow-10: a bench helper started before these tools were updated knows no hold set
// from here, and may open its bench page over a page opened from the console: looked for at the start and every minute, each
// said once in the terminal, and shown in the page's banner and in each Open's question; a process list that cannot be read
// said so)
const HELPERS = { lines: [], said: new Set(), at: 0 };
async function helpersLook() {
  const o = await oldHelpers().catch(() => ({ list: null, old: [] }));
  HELPERS.lines = !o.list ? [PROCS_LINE] : o.old.map(OLD_LINE);
  HELPERS.at = Date.now();
  for (const l of HELPERS.lines) if (!HELPERS.said.has(l)) { HELPERS.said.add(l); warn(l); }
}
// one headset's action, its lines into the log entry; true when it did what was asked (EV review: the log says failed, not
// done, when one did not). o: the post's fields
async function doOne(h, b, e) {
  const line = (m) => { e.lines.push(m); say(m); };
  const n = h.name;
  if (!h.d) {
    const R = await reach([n]).catch((x) => ({ items: [{ why: x.message }] }));
    const it = R.items[0];
    if (!it || !it.d) { h.why = (it && it.why) || 'not reached'; blank(h); e.lines.push(n + ': cannot be reached: ' + pageWhy(h.why)); say(n + ': cannot be reached: ' + ended(h.why)); return false; }
    h.d = it.d; h.why = '';
  }
  const it = { name: n, rec: fleetCfg()[n], d: h.d }, fw = fwdScope();
  const o = { fw, site: F.site, say: (m) => line(n + ': ' + m), warn: (m) => line(n + ': ' + m), awake: true };
  try {
    // (EV look, owners-day ow-3: the button named in Press, kept for this page's address, so a Reopen in AR presses it again)
    const kept = (row) => { if (!row.code && b.press && row.pressed) h.press = { at: pathOf(row.url), text: b.press }; if (row.prox) e.prox.push(n); return !row.code; };
    // (EV review of the second fix round, hold-lock hold-12: an Open of the bench page's address is the bench page, as fleet open
    // tells it: opened at the bench address, marked bench, no hold, its own Enter pressed in AR)
    if (b.what === 'open' && b.bench) { h.roomAsked = ''; return !(await openOn(it, Object.assign(o, { url: benchAddr(F.benchSite), bench: true, ar: !!b.ar }))).code; }
    if (b.what === 'open') { h.roomAsked = b.room || ''; return kept(await openOn(it, Object.assign(o, { url: b.go || b.url, ar: !!b.ar, press: b.press || null, fresh: !!b.fresh, room: b.room || '' }))); }
    if (b.what === 'enter') return kept(await openOn(it, Object.assign(o, { stay: true, ar: true, press: b.press || null })));
    if (b.what === 'bench') { h.roomAsked = ''; return !(await openOn(it, Object.assign(o, { url: benchAddr(F.benchSite), bench: true }))).code; }
    if (b.what === 'reopen') {
      let ro;
      try { ro = reopenOf(h); checkUrl(ro.url); } catch (x) { line(n + ': not reopened: ' + x.message); return false; }
      line(n + ': reopened ' + (ro.bench ? 'as the bench page' : ro.ar ? 'in AR (it was in AR)' + (ro.press ? ', pressing "' + ro.press + '" as its last open did' : '') : 'in 2D (it was not seen in AR)') + (ro.room ? ', into room ' + ro.room : '') + '.');
      const row = await openOn(it, Object.assign(o, { url: ro.url, ar: ro.ar, bench: ro.bench, press: ro.press, fresh: true, force: true, room: ro.room }));
      if (row.prox && !ro.bench) e.prox.push(n);
      return !row.code;
    }
    if (b.what === 'shot') {
      const s = await devshot(runOf(h.d)).catch((x) => ({ err: x.message }));
      if (s.err) { line(n + ': no screenshot: ' + ended(s.err)); return false; }
      h.shot = { buf: s.buf, type: s.type, at: Date.now() };
      line(n + ': screenshot taken (' + (s.how === 'metacam' ? 'the capture service' : s.how) + '), shown under the table: it may show the room (kept in memory only; Clear removes it).');
      return true;
    }
    if (b.what === 'mirror') {
      const m = await mirrorOn(it, { eye: F.eye, angle: F.angle, scrcpy: F.scrcpy || 'scrcpy' });
      line(n + ': ' + (m.ok ? m.line + (m.old ? m.old : '') : m.why));
      return !!m.ok;
    }
    if (b.what === 'reload') {
      const P = await pagesOf(runOf(h.d), fw), p = P.pages.find((q) => q.id === h.tabId) || P.pages[0];
      if (!p) { line(n + ': nothing to reload: ' + ended(P.why)); return false; }
      let c = null;
      try { c = await Cdp.open(wsOf(p), 4000); await c.send('Page.reload', {}, 10000); line(n + ': reloaded ' + shortUrl(p.url) + '.'); return true; }
      catch (x) { line(n + ': not reloaded (DevTools: ' + x.message + ').'); return false; } finally { if (c) c.close(); }
    }
    return false;
  } finally { await fw.end(); }
}
// (EV, SPEC 42.11) Relay password: the relay's password, typed in the page's dialog, to each headset named in turn, as fleet
// password gives it: checked once from this computer (a wrong one, or the network held back, touches no headset), then each
// page opened at the site in 2D and given it in its Shared dialog; a refusal on one stops the rest. The password is held in
// job.pw for this action alone (never in the log entry, the state, a file or a line: its forms scrubbed from every line while it
// runs) and let go at its end. What was done gets one line a headset, '<name>: relay password: <outcome>'
async function pwRun(e, names, RL, site, job) {
  const line = (m) => { const t = fscrub(m); e.lines.push(t); say(t); };
  const end = (n, ok) => { const h = hOf(n); h.busy = null; h.tabIds = ''; h.careAt = 0; if (!ok) e.failed.push(n); };
  secretAdd(job.pw);
  const left = new Set(names);
  try {
    if (RL.plain) line('Relay password: ' + PW_PLAIN_LINE(RL));
    const c = await relayPing(RL, job.pw);
    if (c.st === 'wrong' || c.st === 'limit' || c.st === 'odd' || c.st === 'badchars') {
      line('Relay password: ' + (c.st === 'wrong' ? 'the relay at ' + RL.host + ' says this is not its password (checked from this computer; it is case-sensitive)' : c.st === 'limit' ? 'the relay at ' + RL.host + ' ' + c.why + '; wait a minute' : c.st === 'badchars' ? 'the password ' + c.why : RL.base + ' ' + c.why) + ': no headset was touched.');
      for (const n of names) { left.delete(n); e.lines.push(n + ': relay password: not given.'); end(n, false); }
      return;
    }
    if (c.st === 'open') { line('Relay password: the relay at ' + RL.host + ' wants none (' + c.why + '): nothing to give.'); for (const n of names) { left.delete(n); end(n, true); } return; }
    line(c.st === 'right' ? 'Relay password: the relay at ' + RL.host + ' takes it (checked once from this computer).'
      : 'Relay password: ' + RL.host + ' was not reached from this computer (' + c.why + '), so it is not checked here; each headset checks it itself, and the first refusal stops the rest.');
    let stop = '';
    for (const n of names) {
      left.delete(n);
      if (stop) { e.lines.push(n + ': relay password: not given (stopped after ' + stop + '\'s refusal).'); end(n, false); continue; }
      const h = hOf(n), fw = fwdScope();
      let ok = false;
      try {
        if (!h.d) {
          const R = await reach([n]).catch((x) => ({ items: [{ why: x.message }] })), it = R.items[0];
          if (!it || !it.d) { h.why = (it && it.why) || 'not reached'; blank(h); e.lines.push(n + ': relay password: not given: cannot be reached: ' + pageWhy(h.why)); continue; }
          h.d = it.d; h.why = '';
        }
        const it = { name: n, rec: fleetCfg()[n], d: h.d };
        await pwCable([it], say);
        if (it.d.net) say(n + ': over Wi-Fi: adb is not encrypted, the password crosses this network in the clear.');
        const x = await pwOn(it, 'give', { RL, site, pw: job.pw, fw, say: (m) => say(fscrub(n + ': ' + m)), warn: (m) => warn(fscrub(n + ': ' + m)) });
        ok = PW_OK.includes(x.st);
        e.lines.push(fscrub(n + ': relay password: ' + (PW_WORDS[x.st] || x.st) + (x.st === 'kept' ? ', the page uses ' + RL.host + ' now' : '') + (ok ? '.' : ': ' + ended(x.why || 'not given'))));
        if (x.stop) stop = n;
      } catch (x) { e.lines.push(n + ': relay password: not given: ' + ended(fscrub(x.message))); }
      finally { await fw.end(); end(n, ok); }
    }
    const kept = names.filter((n) => !e.failed.includes(n));
    if (kept.length) line('Relay password: kept on ' + kept.join(', ') + ' for ' + RL.host + ' (until Forget the password, or the site\'s data is cleared); this console keeps nothing.');
  } catch (x) {
    e.lines.push('Relay password: ' + ended(fscrub(x.message)));
    for (const n of left) end(n, false);
  } finally { secretDrop(job.pw); job.pw = null; }
}
// a post to act: refused whole (400) or, when a headset named runs an action, nothing started (409, naming who); else 202 { id }
export function actStart(b, by) {
  // (EV, SPEC 42.11: the relay's password out of the post at once, kept only for Relay password, in job.pw. EV, SPEC 42.13:
  // fromFile, the passwords file's, which the page never had: the console's own copy)
  const job = { pw: b && b.what === 'password' && typeof b.pw === 'string' ? b.pw.trim() : null, file: !!(b && b.what === 'password' && b.fromFile === true) };
  if (b && typeof b === 'object') { delete b.pw; delete b.fromFile; }
  let fl;
  try { fl = fleetCfg(); } catch (e) { return [400, { error: e.message }]; }
  // (EV look, console-lockdown sec-5: a name and an action are looked up as the object's own, so constructor or __proto__ are
  // neither; owners-day ow-8: as many names as there are named headsets, no other cap)
  const names = Array.isArray(b.names) ? [...new Set(b.names.map((x) => String(x).toLowerCase()))] : [];
  const all = Object.keys(fl).sort();
  if (names.length > all.length) return [400, { error: 'More names (' + names.length + ') than named headsets (' + all.length + ').' }];
  if (!names.length || names.some((n) => !Object.hasOwn(fl, n))) return [400, { error: 'Name one headset or more, each a named one (' + all.join(', ') + ').' }];
  if (typeof b.what !== 'string' || !Object.hasOwn(WHAT, b.what)) return [400, { error: 'Not an action: ' + clean(String(b.what)).slice(0, 20) + '.' }];
  if (b.what === 'mirror' && names.length > 1) return [400, { error: 'Mirror takes one headset at a time.' }];
  let RL = null, site = '';
  try {
    // (the relay of the address in the Open bar: the console's --relay, else the event site's home relay, else the site's own; the
    // site opened at its own path)
    if (b.what === 'password') {
      if (job.file && job.pw) throw new Fail("The password typed or the passwords file's, not both: nothing was given.");
      if (job.file) { if (!FILE_PW.v) throw new Fail('The console read no relay-password from a passwords file as it started: type the password. Nothing was given.'); job.pw = FILE_PW.v; }
      if (!job.pw) throw new Fail("Type the relay's password: nothing was given.");
      // (EV review of fleet password, findings 2 and 4: under 4 characters, or a character above U+00FF, refused as fleet password
      // refuses it; the words never name it)
      const why = relayPwWhy(job.pw);
      if (why) throw new Fail(why + ': nothing was given.');
      if (typeof b.url !== 'string') throw new Fail('Choose the site in Open first.');
      checkUrl(b.url);
      const u = new URL(b.url);
      site = u.origin + u.pathname; RL = relayFor(site, F.relay);
      if (b.room || b.defaults || b.press || b.ar) throw new Fail('Relay password takes the site alone: no room, AR or Press.');
    }
    if (b.what === 'open') { if (typeof b.url !== 'string') throw new Fail('Give an address.'); checkUrl(b.url); }
    // (EV rooms: a room, three letters as shared.js takes them, and the defaults as each joins, only with Open and only for this
    // app's addresses; an address naming s=XYZ itself is checked as that room)
    const rm = b.room == null || b.room === '' ? '' : b.room, df = b.defaults == null ? false : b.defaults;
    if (typeof df !== 'boolean') throw new Fail('defaults is true or false.');
    if ((rm || df) && b.what !== 'open') throw new Fail('A room goes with Open.');
    b.room = ''; b.defaults = false; b.go = b.url; b.bench = b.what === 'open' && isBenchAddr(b.url);
    if (b.what === 'open' && (rm || df)) {
      if (isBenchAddr(b.url)) throw new Fail('A room is not for the bench page: bench mode holds the address\'s room back. Nothing was opened.');
      b.room = rm ? roomCode(typeof rm === 'string' ? rm : '') : roomOfAddr(b.url);
      if (!b.room) throw new Fail('Settings back to the defaults goes with a room: type its three letters.');
      b.defaults = df; b.go = roomAddr(b.url, b.room, df);
    } else if (b.what === 'open' && !isBenchAddr(b.url)) b.room = roomOfAddr(b.url);
    if (b.press != null && b.press !== '') { if (typeof b.press !== 'string') throw new Fail('--press is text.'); const w = pressWhy(b.press); if (w) throw new Fail(w); } else b.press = null;
    if (b.bench && b.press) throw new Fail('Press is not for the bench page: in AR its own Enter is pressed. Empty the Press box, or use Bench page.');
  } catch (e) { return [400, { error: e.message }]; }
  const busy = names.map((n) => hOf(n)).filter((h) => h.busy);
  if (busy.length) return [409, { busy: busy.map((h) => ({ name: h.name, what: WORDS[h.busy.what], by: h.busy.by })) }];
  const e = { id: ++seq, at: Date.now(), by, names, what: b.what, lines: [], failed: [], prox: [] };
  log.unshift(e); log.splice(50);
  if (b.what === 'open') { const c = cRead(); c.last = b.url; cWrite(c); }
  for (const n of names) hOf(n).busy = { what: b.what, at: e.at, by, id: e.id };
  if (b.what === 'password') {
    say('Relay password for ' + shortUrl(site) + ' (its relay ' + RL.host + ') on ' + names.join(', ') + ', one after another (from the console' + (job.file ? '; the password from ' + FILE_PW.file : '') + ').');
    pwRun(e, names, RL, site, job).finally(() => { e.done = Date.now(); if (e.failed.length) warn('Relay password FAILED on ' + e.failed.join(', ') + ' (the lines above say why).'); });
    return [202, { id: e.id }];
  }
  say(WHAT[b.what] + (b.url ? ' ' + shortUrl(b.url) + (b.bench ? ' (the bench page)' : '') : '') + (b.ar ? ' in AR' : '') + (b.room ? ', into room ' + b.room + (b.defaults ? ' (settings back to the defaults as each joins)' : '') : '') + ' on ' + names.join(', ') + ' (from the console).');
  const gap = ['open', 'reopen', 'bench', 'enter'].includes(b.what) ? 2000 : 0;   // (one after another, as fleet open's --stagger)
  (async () => {
    await Promise.all(names.map(async (n, i) => {
      const h = hOf(n);
      let ok = false;
      try { if (i && gap) await sleep(i * gap); ok = await doOne(h, b, e); }
      catch (x) { e.lines.push(n + ': ' + x.message); warn(n + ': ' + x.message); }
      finally { h.busy = null; h.tabIds = ''; h.careAt = 0; if (!ok) e.failed.push(n); }
    }));
    // (EV look, owners-day ow-4: the proximity override held by this action, said once at its end)
    if (e.prox.length) { const l = proxLine(names.filter((n) => e.prox.includes(n))); e.lines.push(l); say(l); }
    e.done = Date.now();
    if (e.failed.length) warn(WHAT[b.what] + ' FAILED on ' + e.failed.join(', ') + ' (the lines above say why).');
  })();
  return [202, { id: e.id }];
}

// ---------- the server ----------
export async function runConsole() {
  if (F.args.length) throw new Fail('Usage: fleet console [--port <n>] [--preset <name>=<url> ...] [--every <s>] [--light] [--scrcpy <path>] [--relay <url>].');
  for (const p of F.presets) {
    const w = presetWhy(p.name);
    if (w) throw new Fail('--preset: ' + w + '.');
    if (builtInName(p.name)) throw new Fail('--preset: ' + JSON.stringify(p.name) + ' is a built-in preset\'s name.');
    checkUrl(p.url, '--preset ' + p.name + "'s address");
  }
  // (EV, SPEC 42.13) the passwords file, read once now: its relay (unless --relay) for Relay password, its relay-password held for
  // the run (counted in fleet's scrub list, so no action's end lets it into a line)
  // (SPEC 42.15: a passwords file the tools refuse (an empty line, a mistyped label) no longer stops the console, which the
  // launcher starts before the file may be filled: nothing is taken from it, the terminal and the page's line say why, by line and
  // label alone, and Relay password asks for the password, Start a room goes without one)
  let PF = null, pfBad = '';
  try { PF = pwFileLoad({ counted: true }); }
  catch (e) {
    if (!(e instanceof Fail)) throw e;
    pfBad = e.message.replace(/ Fix the file, or run with --no-password-file\. Nothing was done\.$/, '').replace(/ Nothing was done\.$/, '');
    warn(pfBad + ' The console starts without it: fix the file, then start the console again (the launcher\'s shortcut does).');
  }
  const took = [];
  if (PF) {
    const relayCli = !!F.relay;
    if (!F.relay && PF.v.relay != null) { F.relay = PF.v.relay; took.push('relay'); }
    if (PF.v['relay-password'] != null) { FILE_PW.v = PF.v['relay-password']; FILE_PW.file = PF.file; took.push('relay-password'); }
    if (took.length) say(pwFileLine(PF, took) + (FILE_PW.v ? ' Relay password offers it as a button (the page never holds it).' : ''));
    // (EV review of the passwords file, findings 7 and 10: --relay over the file's relay, and the file's over --site's own, said)
    const wins = pwFileWins(PF, relayCli ? [['relay', '--relay']] : []), siteLine = took.includes('relay') ? pwFileSiteLine(relayFor(F.site, F.relay), F.siteGiven ? F.site : '') : '';
    for (const l of [wins, siteLine]) if (l) say(l);
  }
  if (F.relay) relayFor(F.site, F.relay);   // (EV, SPEC 42.11: --relay, Relay password's relay, checked before the console starts)
  const fl = fleetCfg();
  // (SPEC 42.15: the console starts with no headset named too, so the launcher's first run opens it: the table fills as headsets
  // are named, looked for every 30 s)
  if (!Object.keys(fl).length) say('No headset named yet: plug one in and run fleet setup (on the cable), or fleet add <name>; the table fills in as they are named.');
  PWLINE.v = pwLineOf(PF, pfBad);
  // (EV look, console-lockdown sec-6: the printed token trades for the cookie for 30 s after its first use, then it is spent;
  // Enter in this terminal prints a new one. The cookie stays the same, so a page already open goes on working)
  const tok = { t: crypto.randomBytes(24).toString('hex'), used: 0 }, KEY = crypto.randomBytes(32).toString('hex');
  const same = (a, b) => typeof a === 'string' && a.length === b.length && crypto.timingSafeEqual(Buffer.from(a), Buffer.from(b));
  // (sec-7 and owners-day ow-9: named for this port, so a server on another port of this computer neither gets nor replaces it,
  // kept 12 hours, so a browser that restarts keeps it; any cookie of that name that matches counts, so a stray one does not lock
  // the page out)
  const CNAME = () => 'fleetc-' + srv.address().port;
  const cookieOf = (req) => { const re = new RegExp('(?:^|;\\s*)' + CNAME() + '=([0-9a-f]{64})(?=;|$)', 'g'), c = String(req.headers.cookie || ''); let m; while ((m = re.exec(c))) if (same(m[1], KEY)) return true; return false; };
  const HINT = 'This is the headsets\' console on this computer (fleet console). Open the address its terminal printed; an address works once, for 30 s. For a new one press Enter in the terminal where the console runs.\n';
  const srv = http.createServer((req, res) => {
    const port = srv.address().port, host = String(req.headers.host || '');
    const send = (code, body = '', type = 'text/plain; charset=utf-8', extra = {}) => { res.writeHead(code, Object.assign({}, HEAD, { 'Content-Type': type }, extra)); res.end(body); };
    const json = (code, o) => send(code, JSON.stringify(o), 'application/json; charset=utf-8');
    if (host !== '127.0.0.1:' + port && host !== 'localhost:' + port) return send(421, 'Misdirected request');
    const u = String(req.url || '').split('?')[0];
    const t = /^\/c\/([0-9a-f]{48})\/$/.exec(u);
    if (t && req.method === 'GET') {
      if (!same(t[1], tok.t) || (tok.used && Date.now() - tok.used > 30000)) return send(404, HINT);
      if (!tok.used) tok.used = Date.now();
      return send(303, '', 'text/plain; charset=utf-8', { Location: '/c/', 'Set-Cookie': CNAME() + '=' + KEY + '; HttpOnly; SameSite=Strict; Path=/c/; Max-Age=43200' });
    }
    if (!u.startsWith('/c/') || !cookieOf(req)) return send(404, req.method === 'GET' && (u === '/' || u === '/c/' || u === '/c') ? HINT : '');
    const sub = u.slice(3);
    if (req.method === 'GET') {
      if (FILES[sub]) { let b; try { b = fs.readFileSync(FILES[sub][0]); } catch { return send(404); } return send(200, b, FILES[sub][1]); }
      if (sub === 'api/state') return json(200, state());
      const m = /^api\/shot\/([a-z][a-z0-9-]{0,15})$/.exec(sub), h = m && H.get(m[1]);
      if (h && h.shot) return send(200, h.shot.buf, h.shot.type);
      return send(404);
    }
    if (req.method !== 'POST') return send(405);
    if (!/^application\/json\b/i.test(String(req.headers['content-type'] || ''))) return send(415);
    if (req.headers.origin !== 'http://' + host) return send(403);
    const sfs = req.headers['sec-fetch-site'];
    if (sfs && sfs !== 'same-origin') return send(403);
    let n = 0;
    const parts = [];
    req.on('data', (c) => { n += c.length; if (n <= 8192) parts.push(c); });
    req.on('end', () => {
      if (n > 8192) return json(400, { error: 'too long' });
      let b;
      try { b = JSON.parse(Buffer.concat(parts).toString('utf8')); } catch { return json(400, { error: 'not JSON' }); }
      if (!b || typeof b !== 'object' || b.sure !== true) return json(400, { error: 'not confirmed' });
      const by = typeof b.by === 'string' && /^[a-z]{8}$/.test(b.by) ? b.by : '';
      if (sub === 'api/act') { const [code, o] = actStart(b, by); return json(code, o); }
      // (SPEC 42.15) a room on the site's relay; the end of the day on every headset
      if (sub === 'api/room') { roomStart(by).then(([code, o]) => json(code, o), (e) => json(500, { error: String(e && e.message) })); return; }
      if (sub === 'api/endday') { const [code, o] = endDayStart(by); return json(code, o); }
      if (sub === 'api/presets') {
        const w = presetWhy(b.name);
        if (w) return json(400, { error: w[0].toUpperCase() + w.slice(1) + '.' });
        if (builtInName(b.name)) return json(400, { error: 'That name is a built-in preset.' });
        if (b.url !== null) { try { checkUrl(b.url); } catch (e) { return json(400, { error: e.message }); } }
        const nm = b.name.trim();
        presetSave(nm, b.url);
        say('Preset ' + (b.url === null ? 'removed: ' + nm : 'saved: ' + nm + ' (' + shortUrl(b.url) + ')') + '.');
        return json(200, { presets: presetsAll() });
      }
      if (sub === 'api/pause') { paused = !!b.paused; say(paused ? 'Reading paused from the page.' : 'Reading again.'); return json(200, { paused }); }
      if (sub === 'api/clearshot') { for (const h of H.values()) if (b.name === 'all' || b.name === h.name) h.shot = null; return json(200, { ok: true }); }
      return json(404, { error: 'no such endpoint' });
    });
  });
  // (owners-day ow-9: a port taken by a console of ours says so, as the lock would; by another program, that)
  try { await new Promise((res, rej) => { srv.once('error', rej); srv.listen(F.port, '127.0.0.1', res); }); }
  catch (e) {
    if (e.code !== 'EADDRINUSE') throw e;
    let o = null;
    try { o = JSON.parse(fs.readFileSync(LOCK(), 'utf8')); } catch {}
    if (o && o.port === F.port && alive(o.pid)) throw new Fail('A console already runs on port ' + o.port + ' (pid ' + o.pid + (o.at ? ', since ' + new Date(o.at).toTimeString().slice(0, 5) : '') + '): use its window, or stop it with Ctrl+C there.');
    throw new Fail('Port ' + F.port + ' is taken by another program on this computer: start the console with another --port, or without --port (a free one is taken).');
  }
  const port = srv.address().port;
  try { await lockTake(port); } catch (e) { srv.close(); throw e; }
  process.on('exit', lockDrop);
  process.on('SIGTERM', () => process.exit(143));
  process.removeAllListeners('SIGINT');
  process.on('SIGINT', async () => {
    stopped = true;
    say('Stopping: the reading ends, each DevTools connection and forward closed, the lock removed (mirror windows stay open).');
    holdsInFlightBack(say);   // (EV look, hold-lock hold-12: an open stopped before its page opened leaves no hold)
    await pwLiveEnd(say);   // (EV review of fleet password, finding 1: a page holding the password in its Shared dialog emptied first)
    for (const h of H.values()) { closeCdp(h); await h.fw.end().catch(() => {}); }
    srv.close();
    process.exit(130);
  });
  for (const p of F.presets) presetSave(p.name, p.url);
  const addr = () => 'http://127.0.0.1:' + port + '/c/' + tok.t + '/';
  console.log('Console: ' + addr() + ' (this computer only; whoever opens it acts on every headset: it opens the console for 30 s after its first use, and Enter here prints a new one). Ctrl+C stops it.');
  // (SPEC 42.15: --open-browser, the launcher's way: the default browser opened at the one-time address; each new one too)
  const show = () => { if (F.openBrowser) openBrowser(addr(), say); };
  show();
  // (sec-6: Enter, a line on stdin, makes a new address; the one before is spent at once. stdin closed: nothing)
  if (process.stdin && !process.stdin.destroyed) {
    process.stdin.setEncoding('utf8');
    process.stdin.on('data', (d) => { if (!/\n/.test(d)) return; tok.t = crypto.randomBytes(24).toString('hex'); tok.used = 0; console.log('Console, a new address: ' + addr() + ' (the one before no longer opens it).'); show(); });
    process.stdin.on('error', () => {});
  }
  say('Reading ' + Object.keys(fl).length + ' headset' + (Object.keys(fl).length !== 1 ? 's' : '') + ' every ' + F.every + ' s' + (F.light ? ' (light: DevTools and the battery only)' : '') + '. A fleet command in a terminal beside it is not locked out: one at a time is up to you.');
  // the reading loops, one per headset, spread over the period; new names (a fleet setup beside it) picked up
  const loops = new Set();
  const loopOne = async (h, delay) => {
    await sleep(delay);
    while (!stopped) {
      if (!fleetCfgSafe()[h.name]) { H.delete(h.name); closeCdp(h); loops.delete(h.name); return; }
      const t0 = Date.now();
      try { await readOne(h); } catch (e) { h.why = e.message; }
      await sleep(Math.max(500, F.every * 1000 - (Date.now() - t0)));
    }
  };
  const start = () => {
    const names = Object.keys(fleetCfgSafe()).sort();
    names.forEach((n, i) => { if (!loops.has(n)) { loops.add(n); loopOne(hOf(n), Math.round(i * F.every * 1000 / Math.max(1, names.length))); } });
  };
  start();
  const t = setInterval(start, 30000); t.unref();
  helpersLook();
  const th = setInterval(() => { helpersLook(); }, 60000); th.unref();
  return new Promise(() => {});   // (until Ctrl+C)
}
// (EV look, hold-lock hold-10: adb.json caught half written, or locked, keeps the last good names, so no headset's row, reading
// or action is dropped for a read that failed)
let FL_GOOD = null;
const fleetCfgSafe = () => { try { FL_GOOD = fleetCfg(); } catch {} return FL_GOOD || {}; };
