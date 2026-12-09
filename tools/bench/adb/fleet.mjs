#!/usr/bin/env node
// Several headsets at once, each by a name the owner gives, over Wi-Fi (L3, docs/plan-2026-12-08.md; tools/bench/SPEC.md,
// section 36). The owner, 8 December 2026: "adb things can be done right away ... also prepare for multiple headsets via
// wireless adb right away, i got two quest 3 for you and two quest 2 so we can also test multiplayer things".
//   node tools/bench/adb/adb.mjs fleet <add|pair|forget|mark|list|preflight|shot|lu|realign|reopen|watch> ... (or this file directly)
// L5 (fleet care, SPEC 39): list shows each headset's heat, Wi-Fi, storage and the app in front; preflight checks (and with
// --fix sets) a bench day's settings. Ideas from github.com/phfr/qfleetctrlr (GPL), written fresh: nothing copied.
// The names live beside the one Wi-Fi address adb.mjs keeps (configFile(), under `fleet`; outside the repository, never the
// relay's password). Every command first connects each named headset that is not connected (adb connect, all at once), then
// looks for any it cannot reach by adb's mDNS (a paired headset's port changes whenever its wireless debugging restarts),
// then says one line for each it still cannot reach. `watch` starts one helper per headset (adb.mjs watch --serial <its
// address> --name <name>): adb.mjs keeps one device's page, log, clock, awake setting and DevTools forwards in its own
// state, so a process each reuses all of it unchanged, and one headset's hung adb call or crash never stalls the others.
// What is evaluated in a page over DevTools: the fixed expressions below (EXPR_LU reads, EXPR_REALIGN acts, EXPR_AR finds
// the Enter AR button), nothing else; the bench page's own two stay adb.mjs's (SPEC 9.1).
import { spawn } from 'node:child_process';
import { createInterface } from 'node:readline';
import { fileURLToPath } from 'node:url';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { Fail, adbRaw, useAdb, listDevices, connectQuiet, settle, hwSerial, isNet, isQuest, modelName, parseSockets, parseBattery, parsePower,
  parseWifiIp, pressPoint, Cdp, cfgRead, writeCfg, configFile, devshot, nameWhy, parseMdns, mdnsHas, mdnsList, connectType,
  careOf, careFlags, heatTop, parseProx, parsePackage, parseWifi } from './adb.mjs';
// (L5: adb's mDNS moved into adb.mjs, so a single helper finds its headset again by itself; the test still imports them here)
export { parseMdns, mdnsHas };

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ADB_MJS = path.join(HERE, 'adb.mjs');
const BROWSER = 'com.oculus.browser';
const SUBS = ['add', 'pair', 'forget', 'mark', 'list', 'preflight', 'shot', 'lu', 'realign', 'reopen', 'watch'];
const USAGE = `Usage: node tools/bench/adb/adb.mjs fleet <command> [options]
Several headsets at once, each by a name (a letter, then up to 15 letters, digits or -, such as q3a, q2b), over Wi-Fi.
  add <name>                   with the headset on the cable: its adb switched to Wi-Fi (adb tcpip 5555, adb connect) and
                               remembered by the name; several on the cable: --serial <its serial>. Or, a headset that adb
                               reaches over Wi-Fi already: add <name> --connect <host:port>
  pair <name> <host:port> <code>   a headset that offers Wireless debugging (its developer settings, Pair device with
                               pairing code): paired with the code it shows, connected (mDNS, or --connect <host:port>
                               from its Wireless debugging screen), remembered
  forget <name>                the name forgotten (adb disconnect); the headset is left as it is
  mark <name> owner|none       the owner's own headset marked (or not) in this list: its helper sends the mark with its
                               care, and the headset overview (headsets.html) says so on its card and asks with care
                               before switching bench mode (restart watch to take it)
  list [--json]                each headset: name, serial, model, how reached, battery, awake, heat, Wi-Fi, free storage,
                               the app in front, the page's bench id and release, its session, its room and line-up when a
                               room page is open
  preflight [<name ...>|all] [--fix] [--ssid <name>]   a bench day's settings on each, one table and a line per problem:
                               Do Not Disturb (off), the media volume (about 30 %, not muted), the screen timeout,
                               battery saver, Quest Browser's camera permission, the proximity override, the Wi-Fi network
                               (against --ssid, else the same on all), Quest Browser's version (the same on all), the
                               guardian (read only); --fix sets Do Not Disturb, the timeout, battery saver, the camera and
                               the override, each read back (the volume only by hand: a Quest keeps its own); the table
                               goes to the relay too (--relay, else NOTES_RELAY, else the site's origin; with NOTES_TOKEN),
                               never the Wi-Fi network's name: node tools/bench/bench.mjs preflight shows it
  shot [<name ...>|all] [--out <dir>]   a capture of each at once (Meta's capture service, else screencap), saved in a
                               folder with index.html, a contact sheet with each name, time and line-up
  lu [<name ...>|all] [--json] each page's line-up, read over DevTools (works when its room connection is lost)
  realign <name ...|all>       HOST.room.realignNow() on each page: AT ONCE, WITHOUT ASKING THE WEARER (the laptop's
                               Re-align in Setting up a room asks first): for headsets nobody wears, or by your choice;
                               the wearer still sees a notice and, in AR, a question to check the line-up by eye
  reopen <name> <room link>    Quest Browser force-stopped, the link opened, Enter AR pressed; each step reported (the
                               wearer loses AR and the shared space for 10 to 30 s)
  watch [<name ...>|all]       one helper per headset (adb.mjs watch --serial <its address> --name <name>), started
                               again when it ends; the relay lists each by its name, so the cloud's --hs takes the name
Options: --site <url> (the pages looked at; default https://stories.lab.lbi-netmed.com/; the main site at an event:
  --site https://stories.lbi-netmed.com/), --adb <path>, --serial <s> (add), --port <n> (add, default 5555), --connect
  <host:port> (add, pair), --out <dir> (shot), --json (list, lu, preflight), --fix and --ssid <name> (preflight), --relay
  <url> (preflight's table; for watch, passed on to each helper too); for watch, passed on to each helper:
  --xr ar|vr, --no-awake, --press-gap <s>, --keep-traces <dir>.
Environment: NOTES_TOKEN (the relay's password, for watch's helpers and preflight's table; never printed), NOTES_RELAY.
Exit: 0 fine, 1 an error or usage, 3 a headset not reached (the others still served), 4 not entered (reopen), 5 a
preflight problem left (after --fix: one it cannot set).`;

const F = { sub: '', args: [], site: 'https://stories.lab.lbi-netmed.com/', adb: 'adb', serial: '', port: 5555, connect: '', out: '', json: false, fix: false, ssid: null, relay: '', pass: [] };

function parse(argv) {
  const a = argv.slice();
  const val = (f) => { const v = a.shift(); if (v == null || v.startsWith('--')) throw new Fail(f + ' needs a value.\n\n' + USAGE); return v; };
  while (a.length) {
    const x = a.shift();
    if (x === '--help' || x === '-h') { console.log(USAGE); process.exit(0); }
    else if (x === '--site') F.site = val(x);
    else if (x === '--adb') F.adb = val(x);
    else if (x === '--serial') F.serial = val(x);
    else if (x === '--port') { F.port = +val(x); if (!(Number.isInteger(F.port) && F.port >= 1024 && F.port <= 65535)) throw new Fail('--port is 1024 to 65535.'); }
    else if (x === '--connect') { F.connect = val(x); if (!hostPort(F.connect)) throw new Fail('--connect is host:port, such as 192.168.1.34:37123.'); }
    else if (x === '--out') F.out = path.resolve(val(x));
    else if (x === '--json') F.json = true;
    else if (x === '--fix') F.fix = true;
    else if (x === '--ssid') F.ssid = val(x);
    else if (['--relay', '--xr', '--press-gap', '--keep-traces'].includes(x)) { const v = val(x); F.pass.push(x, v); if (x === '--relay') F.relay = v; }
    else if (x === '--no-awake') F.pass.push(x);
    else if (x.startsWith('-')) throw new Fail('Not understood: ' + x + '\n\n' + USAGE);
    else if (!F.sub) { if (!SUBS.includes(x)) throw new Fail('Not a fleet command: ' + x + '\n\n' + USAGE); F.sub = x; }
    else F.args.push(x);
  }
  F.sub = F.sub || 'list';
  let site;
  try { site = new URL(F.site); } catch { throw new Fail('--site is not an address: ' + F.site); }
  if (!/^https?:$/.test(site.protocol)) throw new Fail('--site must be http or https.');
  site.hash = ''; site.search = '';
  F.site = site.href;
  if (/\.(cmd|bat)$/i.test(F.adb)) throw new Fail('--adb: give adb itself (adb.exe) or a .mjs stand-in, not a .cmd or .bat file.');
  if (F.adb !== 'adb') F.pass.push('--adb', F.adb);
  if (F.site !== 'https://stories.lab.lbi-netmed.com/') F.pass.push('--site', F.site);
  useAdb(F.adb);
}

// ---------- saying things (the relay's password never) ----------

const TOKEN = process.env.NOTES_TOKEN || '';
const scrub = (s) => { s = String(s); return TOKEN && TOKEN.length >= 4 ? s.split(TOKEN).join('***') : s; };
const stamp = () => new Date().toTimeString().slice(0, 8);
const say = (m) => console.log(scrub('[' + stamp() + '] ' + m));
const warn = (m) => console.error(scrub('[' + stamp() + '] ' + m));
const said = new Map();
const sayOnce = (k, m, err) => { if (said.get(k) === m) return; said.set(k, m); (err ? warn : say)(m); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const firstLine = (r) => (String(r.err || '').trim() || String(r.out || '').trim()).split(/\r?\n/)[0] || 'no answer';
const hostPort = (s) => /^(\d{1,3}\.){3}\d{1,3}:\d{1,5}$/.test(String(s || '')) && String(s).split(':')[0].split('.').every((x) => +x <= 255) && +String(s).split(':')[1] > 0 && +String(s).split(':')[1] <= 65535;
const table = (head, rows) => ['| ' + head.join(' | ') + ' |', '| ' + head.map(() => '---').join(' | ') + ' |',
  ...rows.map((r) => '| ' + r.map((c) => (c == null || c === '' ? '-' : String(c).replace(/\|/g, '/').replace(/\s+/g, ' '))).join(' | ') + ' |')].join('\n');

// ---------- the named headsets (adb.json's `fleet`, beside the one address adb.mjs keeps) ----------

export function fleetOf(raw) {
  const f = raw && raw.fleet && typeof raw.fleet === 'object' && !Array.isArray(raw.fleet) ? raw.fleet : {}, out = {};
  for (const [n, v] of Object.entries(f)) if (!nameWhy(n) && v && typeof v.addr === 'string' && typeof v.serial === 'string') out[n] = v;
  return out;
}
// (L5 fix round: a file there that does not read stops a fleet command before it guesses the names or writes anything)
const cfgBad = (bad) => new Fail(configFile() + ' could not be read (' + bad + '): left as it is, nothing written; fix or remove it by hand.');
const fleetCfg = () => { const r = cfgRead(); if (r.bad) throw cfgBad(r.bad); return fleetOf(r.c); };
// the names changed ({ name: its record, or null to forget it }) merged into the file as it is now: read again just before, so a
// helper's new address written meanwhile stays; a file there that does not read is never written over (L5 fix round)
function saveFleet(patch) {
  const r = cfgRead();
  if (r.bad) throw cfgBad(r.bad);
  const raw = r.c, fl = raw.fleet && typeof raw.fleet === 'object' && !Array.isArray(raw.fleet) ? raw.fleet : {};
  for (const [n, v] of Object.entries(patch)) { if (v) fl[n] = v; else delete fl[n]; }
  if (Object.keys(fl).length) raw.fleet = fl; else delete raw.fleet;
  writeCfg(raw);
}
const label = (n, r) => n + ' (' + [r.model, r.serial].filter(Boolean).join(', ') + ')';
// the names asked for: none or `all` every one remembered; an unknown one is an error naming the known
function namesOf(args, fl, { none = 'all' } = {}) {
  const known = Object.keys(fl).sort();
  if (!args.length || args.includes('all')) {
    if (!args.length && none === 'refuse') throw new Fail('Say which: a name, several, or all (' + (known.join(', ') || 'none named yet') + ').');
    return known;
  }
  const want = [...new Set(args.map((x) => x.toLowerCase()))], bad = want.filter((n) => !fl[n]);
  if (bad.length) throw new Fail('Not a named headset: ' + bad.join(', ') + '. Named: ' + (known.join(', ') || 'none yet (fleet add <name>)') + '.');
  return want;
}

// ---------- reaching every named headset ----------

// [{ name, rec, d (adb's entry, with hw: its serial number) or null, why (when null), note }], and the Quests no name holds
async function reach(names, { connect = true } = {}) {
  const fl = fleetCfg();
  const items = names.map((n) => ({ name: n, rec: fl[n], d: null, why: '', note: '', tried: null }));
  let all = await listDevices();
  const readyAt = (a) => all.some((d) => d.serial === a && d.state === 'device');
  if (connect) await Promise.all(items.map(async (it) => { if (it.rec.addr && !readyAt(it.rec.addr)) it.tried = await connectQuiet(it.rec.addr, 6000); }));
  if (items.some((it) => it.tried)) all = await listDevices();
  // (an address that no longer answers: the headset by its serial in adb's mDNS, at its new address)
  const lost = connect ? items.filter((it) => it.rec.addr && !readyAt(it.rec.addr)) : [];
  if (lost.length) {
    const md = await mdnsList();
    const moved = {};
    for (const it of lost) {
      const e = md.find((m) => mdnsHas(m, it.rec.serial) && connectType(m.type) && m.addr !== it.rec.addr);
      if (!e) continue;
      const c = await connectQuiet(e.addr, 6000);
      if (!c.ok) continue;
      it.note = 'found again at ' + e.addr + ' (was ' + it.rec.addr + '; remembered)';
      fl[it.name].addr = e.addr; fl[it.name].at = new Date().toISOString(); moved[it.name] = fl[it.name];
    }
    if (Object.keys(moved).length) { saveFleet(moved); all = await listDevices(); }
  }
  const ready = all.filter((d) => d.state === 'device');
  const addrs = new Set(items.map((it) => it.rec.addr));
  await Promise.all(ready.map(async (d) => { d.hw = isQuest(d) || addrs.has(d.serial) ? await hwSerial(d.serial) : ''; }));
  for (const it of items) {
    const r = it.rec;
    // (by its serial number; an entry whose number cannot be read counts only at its own remembered address. An address that
    // answers with another headset's number is another headset, whose lease took the address)
    const c = ready.filter((d) => (d.hw ? d.hw === r.serial : d.serial === r.addr || d.serial === r.serial));
    c.sort((x, y) => (y.serial === r.addr) - (x.serial === r.addr) || (y.net ? 1 : 0) - (x.net ? 1 : 0));
    it.d = c[0] || null;
    if (it.d && !it.d.net && r.addr) it.note = 'on the cable; its Wi-Fi address ' + r.addr + ' does not answer' + (it.tried ? ' (' + it.tried.text + ')' : '');
    if (!it.d) it.why = whyNot(it, all);
  }
  const held = new Set(items.filter((it) => it.d).map((it) => it.d.hw || it.d.serial)), serials = new Set(Object.values(fl).map((r) => r.serial)), seen = new Set();
  const others = ready.filter((d) => isQuest(d) && !held.has(d.hw || d.serial) && !serials.has(d.hw) && !seen.has(d.hw || d.serial) && seen.add(d.hw || d.serial));
  return { items, others };
}
function whyNot(it, all) {
  const r = it.rec, n = it.name, e = all.find((d) => d.serial === r.addr), t = it.tried;
  if (e && e.state === 'unauthorized') return 'it answers at ' + r.addr + ' but has not allowed this computer: put it on, allow the debugging question (tick Always allow), then run this again.';
  if (t && t.refused) {
    return r.how === 'pair'
      ? r.addr + ' refused (' + t.text + '): its Wireless debugging is off (after a restart, or switched off). Turn it on again in its developer settings; if it asks, pair again: node tools/bench/adb/adb.mjs fleet pair ' + n + ' <host:port> <code>'
      : r.addr + ' refused (' + t.text + '): wireless adb is off after a restart. Plug it in once and run: node tools/bench/adb/adb.mjs fleet add ' + n;
  }
  return 'it does not answer at ' + r.addr + (t ? ' (' + t.text + ')' : e ? ' (adb lists it as ' + e.state + ')' : '') + ': is it switched on, awake and on the same Wi-Fi as this computer?';
}
const runOf = (d) => (args, o) => adbRaw(['-s', d.serial].concat(args), o);
const cantLine = (it) => label(it.name, it.rec) + ': cannot be reached: ' + it.why;
// the reached ones, with a line for each not reached (code 3 when any)
async function reached(names) {
  const R = await reach(names);
  let code = 0;
  for (const it of R.items) {
    if (it.note) (F.json ? warn : say)(it.name + ': ' + it.note + '.');   // (--json: stdout holds the JSON alone)
    if (!it.d) { warn(cantLine(it)); code = 3; }
  }
  return { R, ok: R.items.filter((it) => it.d), code };
}

// ---------- DevTools, per headset (adb forward tcp:0 to Quest Browser's socket) ----------

const FWD = [];   // [run, local port]: removed before the command ends
async function unforward() { for (const [run, p] of FWD.splice(0)) await run(['forward', '--remove', 'tcp:' + p], { timeout: 5000 }).catch(() => {}); }
async function getJson(port, p, ms = 4000) {
  const r = await fetch('http://127.0.0.1:' + port + p, { signal: AbortSignal.timeout(ms) });
  if (!r.ok) throw new Error('HTTP ' + r.status);
  return r.json();
}
// the page of `site` in Quest Browser (another browser's socket never: its /json/version names its package, else the socket's
// name must be Quest Browser's); `rank` orders several pages of the site
async function pageOf(run, site, rank = () => 0) {
  const r = await run(['shell', 'cat', '/proc/net/unix'], { timeout: 8000 });
  if (!r.ok) return { why: 'adb could not read its sockets (' + firstLine(r) + ')' };
  const socks = parseSockets(r.out).filter((s) => !/webview/.test(s));
  if (!socks.length) return { why: 'Quest Browser offers no DevTools socket: it is closed' };
  let seen = 0;
  for (const s of socks) {
    const f = await run(['forward', 'tcp:0', 'localabstract:' + s], { timeout: 8000 });
    const port = parseInt(String(f.out).trim(), 10);
    if (!f.ok || !(port > 0)) continue;
    FWD.push([run, port]);
    let ver = null;
    try { ver = await getJson(port, '/json/version', 3000); } catch {}
    const pkg = ver && typeof ver['Android-Package'] === 'string' ? ver['Android-Package'] : '';
    if (pkg ? pkg !== BROWSER : !(s === 'chrome_devtools_remote' || s.startsWith(BROWSER))) continue;
    let list;
    try { list = await getJson(port, '/json/list'); } catch { continue; }
    const pages = (Array.isArray(list) ? list : []).filter((t) => t && t.type === 'page' && typeof t.url === 'string' && typeof t.id === 'string');
    seen += pages.length;
    const mine = pages.filter((t) => t.url.startsWith(site)).sort((x, y) => rank(y.url) - rank(x.url));
    if (mine[0]) return { port, target: mine[0] };
  }
  return { why: seen ? 'no page of ' + site + ' is open (Quest Browser shows ' + seen + ' other page' + (seen > 1 ? 's' : '') + ')' : 'Quest Browser has no page open' };
}
const roomFirst = (u) => (/[#&]s=[A-Za-z]{3}\b/.test(u) ? 2 : /bench=on/.test(u) ? 1 : 0);
async function evalOn(cdp, expr, ms = 6000) {
  const r = await cdp.send('Runtime.evaluate', { expression: expr, returnByValue: true }, ms);
  if (r.exceptionDetails) return { err: ((r.exceptionDetails.exception && r.exceptionDetails.exception.description) || r.exceptionDetails.text || 'an error').split('\n')[0] };
  return { v: r.result ? r.result.value : undefined };
}
async function withPage(run, site, rank, f) {
  const p = await pageOf(run, site, rank);
  if (!p.target) return { why: p.why };
  let cdp;
  try { cdp = await Cdp.open('ws://127.0.0.1:' + p.port + '/devtools/page/' + p.target.id); } catch (e) { return { why: 'DevTools: ' + e.message }; }
  try { return Object.assign({ url: p.target.url }, await f(cdp)); } catch (e) { return { why: 'DevTools: ' + e.message }; } finally { cdp.close(); }
}

// The page's line-up, read only (HOST.collab's guide() and staff(), HOST.room's state; shared.js): the room, its connection,
// the session, how this headset lines up, whether it was checked, how far it is from another's calibration; and the bench
// page's id and the release. Returned by value. Works with the room's socket lost: it is the headset's own reading.
export const EXPR_LU = "(() => { const H = window.HOST; if (!H) return null; " +
  "const g = (f, d) => { try { const v = f(); return v === undefined || v === null ? d : v; } catch (e) { return d; } }; " +
  "const C = H.collab || null, R = H.room || null, B = g(() => H.bench.state(), null), G = C ? g(() => C.guide(), null) : null, S = C ? g(() => C.staff(), null) : null, L = G && G.status ? G.status : null; " +
  "return { rel: g(() => 'networks-v' + H.shell.n, ''), hs: B && typeof B.hs === 'string' ? B.hs : '', bench: B && B.on ? String(B.phase || '') : '', " +
  "xr: H.session ? (/ar/i.test(H.mode || '') && !/vr/i.test(H.mode || '') ? 'ar' : 'vr') : '', story: String(H.curKey || ''), " +
  "code: C ? String(g(() => C.code, '') || '') : '', status: C ? String(g(() => C.status, '') || '') : '', via: C ? String(g(() => C.via, '') || '') : '', who: C ? String(g(() => C.name, '') || '') : '', " +
  "room: R ? { state: String(g(() => R.state, '') || ''), aligned: !!g(() => R.aligned, false), src: String(g(() => R.src, '') || '') } : null, " +
  "lu: L ? { k: L.k, h: L.h, w: L.w, c: L.c, text: L.text } : null, out: S && S.lu ? S.lu : null, lined: G && Array.isArray(G.lined) ? G.lined : null }; })()";
// Re-align now (the menu's Re-align, HOST.room.realignNow): acts at once, without asking the wearer
export const EXPR_REALIGN = "(() => { const H = window.HOST; if (!H || !H.room || typeof H.room.realignNow !== 'function') return { done: false, why: 'the page has no Re-align (not the app, or an older one)' }; " +
  "if (!H.collab || !H.collab.code) return { done: false, why: 'not in a shared room' }; if (!H.session) return { done: false, why: 'not in AR or VR: nothing to line up' }; " +
  "H.room.realignNow(); return { done: true }; })()";
// The page's Enter AR button: Enter AR to continue (#xrgo, when it says AR), else the bar's Enter AR (#btnAR); its rectangle
// with the window and the pinch zoom, as adb.mjs's EXPR_RECT (pressPoint reads both)
export const EXPR_AR = "(() => { const v = window.visualViewport, up = (b) => { if (!b || b.hidden) return false; const r = b.getBoundingClientRect(); return r.width >= 1 && r.height >= 1; }; " +
  "const g = document.querySelector('#xrgo'), a = document.querySelector('#btnAR'), b = g && /\\bAR\\b/.test(g.textContent || '') && up(g) ? g : up(a) ? a : null; if (!b) return null; const r = b.getBoundingClientRect(); " +
  "return JSON.stringify({ id: b.id, left: r.left, top: r.top, width: r.width, height: r.height, vw: innerWidth, vh: innerHeight, dpr: devicePixelRatio, " +
  "scale: v ? v.scale : 1, ox: v ? v.offsetLeft : 0, oy: v ? v.offsetTop : 0, w: v ? v.width : innerWidth, h: v ? v.height : innerHeight }); })()";

// the line-up in words (shared.js's lineUp: k ok, wait, no, away, alone, off; h marks, shared, origin, trackers)
const HOW = { marks: 'its own spots', shared: 'the shared space', origin: "the room's origin", trackers: "the PC's trackers" };
const CONN = { open: 'connected', connecting: 'LOST: reconnecting', auth: "waits for the relay's password", refused: 'refused', off: 'off', older: 'an older room version', newer: 'a newer room version', done: 'ended' };
export function luWords(x) {
  if (!x) return { room: '', conn: '', lined: 'not the app', how: '', checked: '', others: '', text: '' };
  const L = x.lu || {}, o = x.out || {};
  const lined = !x.code ? 'not in a room' : !x.xr ? 'no session' : { ok: 'yes', wait: 'lining up', no: 'NO', away: 'elsewhere', alone: 'on its own', off: 'no' }[L.k] || '?';
  // (how it was checked, in shared.js's luLine words less its leading "checked": a distance at spot A or B, by eye, with someone)
  const ck = Number.isFinite(o.c) ? o.c + ' cm' + (o.ck === 'a' || o.ck === 'b' ? ' at spot ' + o.ck.toUpperCase() : '') : o.ck === 'e' ? 'by eye' : o.ck === 'a' || o.ck === 'b' ? 'at spot ' + o.ck.toUpperCase() : o.ck === 'p' ? 'with someone' : x.code && x.xr ? 'not yet' : '';
  return { room: x.code || '', conn: x.code ? CONN[x.status] || x.status || '?' : '', lined, how: HOW[L.h] || '', checked: ck,
    others: Number.isFinite(o.cm) ? o.cm + ' cm from another\'s calibration' : '', text: x.code && x.xr ? String(L.text || '') : '' };
}
const luRead = (run) => withPage(run, F.site, roomFirst, async (cdp) => { const r = await evalOn(cdp, EXPR_LU); return r.err ? { why: 'the page: ' + r.err } : { x: r.v || null }; });

// ---------- add, pair, forget ----------

async function wifiIp(run) {
  for (const args of [['shell', 'ip', '-f', 'inet', 'addr', 'show', 'wlan0'], ['shell', 'ip', 'route'], ['shell', 'getprop', 'dhcp.wlan0.ipaddress']]) {
    const r = await run(args, { timeout: 8000 });
    const ip = r.ok ? parseWifiIp(r.out) : '';
    if (ip) return ip;
  }
  return '';
}
function checkName(n) {
  const w = nameWhy(String(n || '').toLowerCase());
  if (!n) throw new Fail('Give the headset a name, such as q3a.\n\n' + USAGE);
  if (w) throw new Fail(w[0].toUpperCase() + w.slice(1) + '.');
  return n.toLowerCase();
}
// the name may take this headset: refused when the name is another headset's, or this headset already has another name
function nameFree(fl, n, hw) {
  if (fl[n] && fl[n].serial !== hw) throw new Fail(n + ' is already another headset (' + label(n, fl[n]) + '). Forget it first (fleet forget ' + n + ') or choose another name.');
  const other = Object.keys(fl).find((k) => k !== n && fl[k].serial === hw);
  if (other) throw new Fail('This headset (' + hw + ') is already ' + other + '. Forget that name first (fleet forget ' + other + '), or keep it.');
}
// connect to addr, wait for it to settle, and say what stands in the way: the entry
async function connectTo(addr, what) {
  let c = null;
  for (let i = 0; i < 6; i++) { c = await connectQuiet(addr, 8000); if (c.ok) break; await sleep(1500); }
  if (!c.ok) throw new Fail(what + ' did not answer over Wi-Fi at ' + addr + ' (' + c.text + '). This computer and the headset must be on the same Wi-Fi (a guest network often keeps devices apart).', 3);
  const e = (await settle(addr, 5000)).find((x) => x.serial === addr);
  if (e && e.state === 'unauthorized') throw new Fail(what + ' answered over Wi-Fi at ' + addr + ' but has not allowed this computer yet. Put it on, look for the question about debugging, allow it (tick Always allow), then run this again.', 3);
  if (!e || e.state !== 'device') throw new Fail('adb connected to ' + addr + ' but lists it as ' + (e ? e.state : 'missing') + '. Run this again.', 3);
  return e;
}
async function remember(n, e, addr, how) {
  const hw = (await hwSerial(addr)) || e.serial;
  const fl = fleetCfg();
  nameFree(fl, n, hw);
  fl[n] = { addr, serial: hw, model: modelName(e), how, at: new Date().toISOString() };
  saveFleet({ [n]: fl[n] });
  say(n + ': ' + [fl[n].model, hw].filter(Boolean).join(', ') + ', answers at ' + addr + ' (remembered in ' + configFile() + ').');
  return 0;
}
async function cmdAdd() {
  const n = checkName(F.args[0]);
  if (F.args.length > 1) throw new Fail('add takes one name.\n\n' + USAGE);
  if (F.connect) {   // (adb reaches it over Wi-Fi already: paired before, or switched by another tool)
    const e = await connectTo(F.connect, 'The headset');
    const paired = (await mdnsList()).some((m) => m.addr === F.connect && m.type === '_adb-tls-connect._tcp');
    return await remember(n, e, F.connect, paired ? 'pair' : 'tcpip');
  }
  const all = await listDevices();
  const cable = all.filter((d) => !d.net);
  let d;
  if (F.serial) {
    d = cable.find((x) => x.serial === F.serial);
    if (!d) throw new Fail('No device ' + F.serial + ' on the cable. adb sees: ' + (all.map((x) => x.serial + ' (' + (modelName(x) || x.state) + ')').join('; ') || 'nothing') + '.', 3);
  } else {
    const q = cable.filter((x) => x.state === 'device' && isQuest(x));
    if (q.length > 1) throw new Fail('Several Quests on the cable: ' + q.map((x) => x.serial + ' (' + modelName(x) + ')').join('; ') + '. Say which with --serial <serial>.', 3);
    d = q[0] || cable.find((x) => x.state === 'unauthorized');
    if (!d) throw new Fail('No Quest on the cable. Plug the headset in with a data cable (once: after this it works over Wi-Fi), developer mode on for it, and allow USB debugging. Or, one that adb reaches over Wi-Fi already: fleet add ' + n + ' --connect <host:port>.', 3);
  }
  if (d.state === 'unauthorized') throw new Fail('The headset on the cable has not allowed this computer yet. Put it on, allow USB debugging (tick Always allow), then run this again.', 3);
  if (d.state !== 'device') throw new Fail('The headset on the cable is ' + d.state + ': unplug it and plug it in again.', 3);
  const run = runOf(d), hw = (await hwSerial(d.serial)) || d.serial;
  nameFree(fleetCfg(), n, hw);
  say(n + ': ' + modelName(d) + ' on the cable, ' + hw + '.');
  const ip = await wifiIp(run);
  if (!ip) throw new Fail('The headset is on no Wi-Fi (it has no Wi-Fi address). Put it on, join the same Wi-Fi as this computer (Settings, Wi-Fi), then run this again.', 3);
  const addr = ip + ':' + F.port;
  const t = await run(['tcpip', String(F.port)], { timeout: 15000 });
  if (!t.ok || /error/i.test(t.out + t.err)) throw new Fail('The headset did not switch its adb to Wi-Fi: ' + firstLine(t) + '.');
  say(n + ': its adb switched to Wi-Fi (port ' + F.port + '); connecting to ' + addr + ' ...');
  await sleep(2000);   // (adb on the headset restarts)
  const e = await connectTo(addr, 'The headset');
  await remember(n, Object.assign({}, d, { serial: e.serial }), addr, 'tcpip');
  console.log(['', 'The cable can go. Every fleet command finds ' + n + ' over Wi-Fi by itself; after a headset restart wireless adb is off:',
    'plug it in once and run this again. All the headsets at once: node tools/bench/adb/adb.mjs fleet list', ''].join('\n'));
  return 0;
}
async function cmdPair() {
  const n = checkName(F.args[0]), hp = F.args[1], code = F.args[2];
  if (!hostPort(hp) || !/^\d{6}$/.test(code || '') || F.args.length > 3) throw new Fail('Usage: fleet pair <name> <host:port> <code>: the address and the six-digit code its Wireless debugging shows under Pair device with pairing code.');
  const hide = (s) => String(s).split(code).join('******');
  const r = await adbRaw(['pair', hp, code], { timeout: 20000 });
  const text = hide((String(r.out) + ' ' + String(r.err)).trim().split(/\r?\n/).find((l) => /pair|fail|error/i.test(l)) || firstLine(r));
  if (!r.ok || !/successfully paired/i.test(text)) {
    throw new Fail('The pairing was refused (' + text + '). The code and the port change each time the headset shows the pairing dialog: open it again (Wireless debugging, Pair device with pairing code) and run this with what it shows now.', 3);
  }
  const guid = (text.match(/guid=([^\]\s]+)/) || [])[1] || '';
  say(n + ': paired with ' + hp + (guid ? ' (' + guid + ')' : '') + '.');
  let addr = F.connect;
  const ip = hp.split(':')[0];
  for (let i = 0; i < 6 && !addr; i++) {
    const e = (await mdnsList()).find((m) => m.type === '_adb-tls-connect._tcp' && (m.inst === guid || m.addr.split(':')[0] === ip));
    if (e) addr = e.addr; else await sleep(1000);
  }
  if (!addr) throw new Fail('Paired, but adb did not find the address to connect to. On the headset\'s Wireless debugging screen, IP address & Port names it: run node tools/bench/adb/adb.mjs fleet add ' + n + ' --connect <host:port>.', 3);
  const e = await connectTo(addr, 'The headset');
  return await remember(n, e, addr, 'pair');
}
async function cmdForget() {
  const fl = fleetCfg(), n = (F.args[0] || '').toLowerCase();
  if (!fl[n] || F.args.length !== 1) throw new Fail('Usage: fleet forget <name> (named: ' + (Object.keys(fl).sort().join(', ') || 'none') + ').');
  const r = fl[n];
  delete fl[n];
  saveFleet({ [n]: null });
  if (r.addr && (await listDevices().catch(() => [])).some((d) => d.serial === r.addr)) await adbRaw(['disconnect', r.addr], { timeout: 5000 });
  say('Forgot ' + label(n, r) + ' at ' + r.addr + '. The headset is left as it is (its adb goes back to the cable after its next restart).');
  return 0;
}

// (HO, SPEC 41.2) the owner's mark on a named headset: adb.json's fleet record gains owner: true, or loses it
async function cmdMark() {
  const fl = fleetCfg(), n = (F.args[0] || '').toLowerCase(), w = (F.args[1] || '').toLowerCase();
  if (!fl[n] || F.args.length !== 2 || !['owner', 'none'].includes(w)) throw new Fail('Usage: fleet mark <name> owner|none (named: ' + (Object.keys(fl).sort().join(', ') || 'none') + ').');
  const r = Object.assign({}, fl[n]);
  if (w === 'owner') r.owner = true; else delete r.owner;
  saveFleet({ [n]: r });
  say(label(n, r) + (w === 'owner' ? ' is marked as the owner\'s headset' : ' is no longer marked as the owner\'s') + ' (its helper sends this with its care: restart fleet watch to take it).');
  return 0;
}

// ---------- list, shot, lu ----------

async function cmdList() {
  const fl = fleetCfg(), names = namesOf(F.args, fl);
  const { R, code } = await reached(names);
  if (!names.length && !R.others.length) throw new Fail('No headset named yet, and adb sees no Quest. Name each once: node tools/bench/adb/adb.mjs fleet add <name> (on the cable), or fleet pair <name> <host:port> <code>.', 3);
  const look = async (d) => {
    const run = runOf(d), b = await run(['shell', 'dumpsys', 'battery'], { timeout: 8000 }), p = await run(['shell', 'dumpsys', 'power'], { timeout: 8000 });
    const bat = b.ok ? parseBattery(b.out) : null, pw = p.ok ? parsePower(p.out) : null, lu = await luRead(run);
    // (L5, SPEC 39.3: heat, Wi-Fi, storage, the app in front; each '' where the headset's build gives none)
    const care = await careOf(run, { browser: BROWSER, prox: false }).catch(() => null);
    return { bat, awake: pw ? (pw.asleep ? 'asleep' : 'awake') : '', lu, care };
  };
  const rows = await Promise.all(R.items.map(async (it) => Object.assign({ it }, it.d ? await look(it.d) : {})).concat(R.others.map(async (d) => Object.assign({ it: { name: '', d, rec: null } }, await look(d)))));
  await unforward();
  const out = rows.map(({ it, bat, awake, lu, care }) => {
    // (the hottest reading named by its kind: HOT itself is careFlags' own rule, SPEC 39.3)
    const x = lu && lu.x, w = luWords(x), d = it.d, c = care || {}, top = heatTop(c.heat), kind = top == null ? '' : top === c.heat.cpu ? 'CPU' : top === c.heat.gpu ? 'GPU' : 'skin';
    const pageOpen = lu ? !lu.why : null;
    return { name: it.name || '', serial: d ? d.hw || d.serial : it.rec.serial, model: d ? modelName(d) || (it.rec && it.rec.model) : it.rec.model,
      reached: d ? (d.net ? 'Wi-Fi ' + d.serial : 'cable') : 'NOT REACHED', battery: bat ? bat.level + ' %' + (bat.charging ? ', charging' : bat.full ? ', full' : '') : '', awake: awake || '',
      bench: x ? x.hs : '', release: x ? x.rel : '', session: x ? x.xr || 'none' : '', room: w.room, lined: x && x.code ? w.lined + (w.how ? ' (' + w.how + ')' : '') : '',
      heat: top != null ? top + ' C ' + kind + (c.heat.status ? ' (thermal ' + c.heat.status + ')' : '') : c.heat && c.heat.status != null ? 'thermal ' + c.heat.status : '',
      wifi: !c.wifi ? '' : !c.wifi.on ? 'off' : !c.wifi.connected ? 'not connected' : (c.wifi.ssid ? '"' + c.wifi.ssid + '" ' : '') + (c.wifi.rssi != null ? c.wifi.rssi + ' dBm' : ''),
      free: c.disk ? c.disk.freeGB + ' GB' : '',
      front: !c.front ? '' : !c.front.front ? 'shell only' : c.front.front === BROWSER ? (pageOpen === false ? 'Quest Browser, no bench page' : 'Quest Browser') : 'NOT: ' + c.front.front,
      flags: care ? careFlags(care, { pageOpen }) : [],
      page: lu && lu.why ? lu.why : '', why: it.d ? '' : it.why };
  });
  if (F.json) { console.log(JSON.stringify(out, null, 2)); return code; }
  console.log(table(['name', 'serial', 'model', 'reached', 'battery', 'awake', 'heat', 'Wi-Fi', 'free', 'in front', 'bench id', 'release', 'session', 'room', 'lined up'],
    out.map((o) => [o.name || '(no name)', o.serial, o.model, o.reached, o.battery, o.awake, o.heat, o.wifi, o.free, o.front, o.bench, o.release, o.reached === 'NOT REACHED' ? '' : o.session, o.room, o.lined])));
  for (const o of out) if (o.page && o.reached !== 'NOT REACHED') console.log((o.name || o.serial) + ': no page read: ' + o.page + '.');
  for (const o of out) for (const f of o.flags || []) console.log((o.name || o.serial) + ': ' + f + '.');
  if (R.others.length) console.log('A Quest without a name: node tools/bench/adb/adb.mjs fleet add <name> --connect <its address> (or on the cable: fleet add <name> --serial <its serial>).');
  return code;
}

const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const hhmmss = (t) => new Date(t).toTimeString().slice(0, 8);
// the contact sheet: one figure per headset, its picture (or why none), name, model, time, how and line-up; no image library
export function sheetHtml(cells, at) {
  const fig = (c) => c.file
    ? `<figure><a href="${esc(c.file)}"><img src="${esc(c.file)}" alt="${esc(c.name)}"></a><figcaption><b>${esc(c.name)}</b> ${esc(c.model)} &middot; ${esc(hhmmss(c.t))} &middot; ${esc(c.how === 'metacam' ? 'capture service' : c.how)}${c.lu ? '<br>' + esc(c.lu) : ''}</figcaption></figure>`
    : `<figure class="bad"><figcaption><b>${esc(c.name)}</b> ${esc(c.model)}: ${esc(c.why)}</figcaption></figure>`;
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Headsets at ${esc(hhmmss(at))}</title>
<style>body{margin:16px;font:14px/1.4 system-ui,sans-serif;background:#111;color:#eee}h1{font-size:18px;margin:0 0 12px}
.g{display:grid;grid-template-columns:repeat(auto-fill,minmax(420px,1fr));gap:12px}figure{margin:0;padding:8px;background:#222;border-radius:6px}
img{display:block;width:100%;height:auto;background:#000}figcaption{margin-top:6px}.bad{color:#f99}</style></head>
<body><h1>Headsets at ${esc(hhmmss(at))} (${esc(new Date(at).toISOString().slice(0, 10))}): ${cells.filter((c) => c.file).length} of ${cells.length} captured</h1>
<div class="g">
${cells.map(fig).join('\n')}
</div>
<p>These pictures may show the room through the headsets' cameras: they stay on this computer; delete the folder when done.</p>
</body></html>
`;
}
async function cmdShot() {
  const fl = fleetCfg(), names = namesOf(F.args, fl);
  if (!names.length) throw new Fail('No headset named yet: node tools/bench/adb/adb.mjs fleet add <name>.', 3);
  const { R, code } = await reached(names);
  const at = Date.now(), dir = F.out || path.join(os.tmpdir(), 'airportnetworks-fleet', new Date(at).toISOString().replace(/[:.]/g, '-').slice(0, 19));
  fs.mkdirSync(dir, { recursive: true });
  // (each headset's capture at once; its line-up beside it, for the crosses)
  const cells = await Promise.all(R.items.map(async (it) => {
    const c = { name: it.name, model: it.d ? modelName(it.d) || it.rec.model : it.rec.model, t: Date.now() };
    if (!it.d) return Object.assign(c, { why: 'cannot be reached: ' + it.why });
    const run = runOf(it.d);
    const [s, lu] = await Promise.all([devshot(run).catch((e) => ({ err: e.message })), luRead(run)]);
    if (s.err) return Object.assign(c, { why: s.err });
    c.t = Date.now(); c.how = s.how;
    c.file = it.name + '-' + hhmmss(c.t).replace(/:/g, '') + (s.type === 'image/png' ? '.png' : '.jpg');
    fs.writeFileSync(path.join(dir, c.file), s.buf);
    const w = luWords(lu && lu.x);
    if (lu && lu.x && lu.x.code) c.lu = 'room ' + w.room + ', lined up: ' + w.lined + (w.how ? ' (' + w.how + ')' : '') + (w.checked ? ', checked: ' + w.checked : '') + (w.text ? '. ' + w.text : '');
    return c;
  }));
  await unforward();
  const index = path.join(dir, 'index.html');
  fs.writeFileSync(index, sheetHtml(cells, at));
  for (const c of cells) if (c.file) say(c.name + ': ' + c.file + ' (' + (c.how === 'metacam' ? 'the capture service' : c.how) + ').'); else if (!c.why.startsWith('cannot be reached')) warn(c.name + ': no picture: ' + c.why);
  say('The contact sheet: ' + index + ' (the pictures may show the room: delete the folder when done).');
  return code || (cells.some((c) => !c.file) ? 3 : 0);
}
async function cmdLu() {
  const fl = fleetCfg(), names = namesOf(F.args, fl);
  if (!names.length) throw new Fail('No headset named yet: node tools/bench/adb/adb.mjs fleet add <name>.', 3);
  const { R, code } = await reached(names);
  const rows = await Promise.all(R.items.map(async (it) => ({ it, lu: it.d ? await luRead(runOf(it.d)) : null })));
  await unforward();
  if (F.json) { console.log(JSON.stringify(rows.map(({ it, lu }) => ({ name: it.name, reached: !!it.d, why: it.d ? (lu && lu.why) || '' : it.why, page: lu && lu.x ? lu.x : null, words: lu && lu.x ? luWords(lu.x) : null })), null, 2)); return code; }
  console.log(table(['name', 'room', 'connection', 'session', 'lined up', 'how', 'checked', 'from the others', 'the headset says', 'who'],
    rows.map(({ it, lu }) => {
      if (!it.d) return [it.name, '', 'NOT REACHED'];
      if (!lu || !lu.x) return [it.name, '', '', '', 'no page: ' + ((lu && lu.why) || 'not the app')];
      const x = lu.x, w = luWords(x);
      return [it.name, w.room || 'none', w.conn, x.xr || 'none', w.lined, w.how, w.checked, w.others, w.text, x.who];
    })));
  const lost = rows.filter(({ lu }) => lu && lu.x && lu.x.code && lu.x.status === 'connecting').map(({ it }) => it.name);
  if (lost.length) console.log('Room connection lost on ' + lost.join(', ') + ': each reconnects by itself; the line-up shown is the headset\'s own reading.');
  return code;
}

// ---------- realign, reopen ----------

async function cmdRealign() {
  const fl = fleetCfg(), names = namesOf(F.args, fl, { none: 'refuse' });
  // (fix round: realignNow is not silent in the headset: it shows its Re-aligning notice, the orange crosses while it looks for
  // its own spots, and in AR asks the wearer to check the line-up by eye once it has re-aligned, shared.js's eyeWant('realign'))
  warn('Re-align acts AT ONCE, WITHOUT ASKING THE WEARER (the laptop\'s Re-align in Setting up a room asks them first): for headsets nobody wears, or by your choice. ' +
    'The wearer still sees it: a Re-aligning notice, the orange crosses while it looks for its spots, and in AR, once it has re-aligned, a question to check the line-up by eye.');
  const { R, code } = await reached(names);
  let bad = code;
  await Promise.all(R.items.filter((it) => it.d).map(async (it) => {
    const run = runOf(it.d);
    const r = await withPage(run, F.site, roomFirst, async (cdp) => {
      const a = await evalOn(cdp, EXPR_REALIGN);
      if (a.err || !a.v || !a.v.done) return { why: a.err || (a.v && a.v.why) || 'no answer' };
      await sleep(3000);
      const b = await evalOn(cdp, EXPR_LU);
      return { x: b.v || null };
    });
    if (r.why) { warn(it.name + ': not re-aligned: ' + r.why + '.'); bad = bad || 1; return; }
    const w = luWords(r.x);
    say(it.name + ': re-aligned (room ' + w.room + '); 3 s later it says: ' + (w.text || w.lined) + '. Its crosses: fleet shot ' + it.name + '.');
  }));
  await unforward();
  return bad;
}
async function cmdReopen() {
  const fl = fleetCfg(), n = (F.args[0] || '').toLowerCase(), link = F.args[1] || '';
  if (!fl[n] || F.args.length !== 2) throw new Fail('Usage: fleet reopen <name> <room link> (named: ' + (Object.keys(fl).sort().join(', ') || 'none') + ').');
  let u;
  try { u = new URL(link); } catch { throw new Fail('Not a link: ' + link); }
  if (!/^https?:$/.test(u.protocol)) throw new Fail('The room link must be http or https.');
  if (/['"\s\\`$]/.test(link)) throw new Fail('The room link may not contain quotes, spaces, backslashes, backticks or $.');
  const site = u.origin + u.pathname;
  const { R, code } = await reached([n]);
  const it = R.items[0];
  if (!it.d) return code;
  const run = runOf(it.d), step = (m) => say(n + ': ' + m);
  warn(n + ': the wearer loses AR and the shared space for 10 to 30 s.');
  const k = await run(['shell', 'am', 'force-stop', BROWSER], { timeout: 15000 });
  if (!k.ok || /Error|Exception/.test(k.out + k.err)) throw new Fail(n + ': Quest Browser was not force-stopped: ' + firstLine(k) + '.');
  step('Quest Browser force-stopped.');
  await sleep(1000);
  // (the remote shell parses the line: the link goes in single quotes; it holds none, checked above)
  const o = await run(['shell', 'am', 'start', '-a', 'android.intent.action.VIEW', '-d', "'" + link + "'", BROWSER], { timeout: 15000 });
  if (!o.ok || /Error|Exception/.test(o.out + o.err)) throw new Fail(n + ': Quest Browser did not open the link: ' + firstLine(o) + '.');
  step('opened ' + link + ' in Quest Browser.');
  // the page, then its Enter AR button (up to 45 s: the browser starts, the app loads, the room joins)
  let p = null, why = '';
  const end = Date.now() + 45000;
  while (Date.now() < end) {
    p = await pageOf(run, site);
    if (p.target) break;
    why = p.why; await unforward(); await sleep(1500);
  }
  if (!p || !p.target) { await unforward(); throw new Fail(n + ': the page did not come up in 45 s: ' + why + '.', 4); }
  let cdp;
  try { cdp = await Cdp.open('ws://127.0.0.1:' + p.port + '/devtools/page/' + p.target.id); } catch (e) { await unforward(); throw new Fail(n + ': DevTools: ' + e.message, 4); }
  try {
    let rect = null, x = null;
    while (Date.now() < end + 20000) {
      const a = await evalOn(cdp, EXPR_AR).catch(() => ({}));
      const b = await evalOn(cdp, EXPR_LU).catch(() => ({}));
      x = b.v || x;
      if (x && x.xr) { step('the page is in ' + x.xr.toUpperCase() + ' already.'); return 0; }
      if (a.v) { try { rect = JSON.parse(a.v); } catch {} if (rect) break; }
      await sleep(1000);
    }
    if (!rect) throw new Fail(n + ': the page shows no Enter AR button (is AR offered on this headset?).', 4);
    step('the page is up' + (x ? ' (' + [x.code ? 'room ' + x.code : 'no room yet', x.rel].filter(Boolean).join(', ') + ')' : '') + '.');
    const pt = pressPoint(rect);
    if (pt.why) throw new Fail(n + ': ' + pt.why, 4);
    await cdp.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: pt.x, y: pt.y, button: 'none', buttons: 0 });
    await cdp.send('Input.dispatchMouseEvent', { type: 'mousePressed', x: pt.x, y: pt.y, button: 'left', buttons: 1, clickCount: 1 });
    await cdp.send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: pt.x, y: pt.y, button: 'left', buttons: 0, clickCount: 1 });
    step('pressed Enter AR (' + rect.id + ', a real input event).');
    for (let i = 0; i < 30; i++) {
      await sleep(500);
      const b = await evalOn(cdp, EXPR_LU).catch(() => ({}));
      if (b.v && b.v.xr) {
        const w = luWords(b.v);
        step('in ' + b.v.xr.toUpperCase() + (b.v.code ? ', room ' + b.v.code + ' (' + w.conn + ')' : '') + '. It lines up by itself (its kept spots or the shared space): fleet lu ' + n + ', fleet shot ' + n + '.');
        return 0;
      }
    }
    throw new Fail(n + ': pressed Enter AR, but no session started in 15 s. The browser may be asking a question on the headset (to allow AR for this site): someone has to answer it there once.', 4);
  } finally { cdp.close(); await unforward(); }
}

// ---------- preflight: a bench day's settings on each headset (L5, SPEC 39.5) ----------

const FOUR_H = 4 * 3600 * 1000;
const CAMERA = ['android.permission.CAMERA', 'horizonos.permission.HEADSET_CAMERA'];
const PROX_UNDO = 'adb -s <address> shell am broadcast -a com.oculus.vrpowermanager.automation_disable (or a restart)';
const vnum = (v) => String(v || '').split(/[.\-+]/).map((x) => +x || 0);
const vcmp = (a, b) => { const x = vnum(a), y = vnum(b); for (let i = 0; i < Math.max(x.length, y.length); i++) if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) - (y[i] || 0); return 0; };
// the most common value (ties: the newest version, or the first)
const usual = (vals, cmp) => { const n = new Map(); for (const v of vals) if (v) n.set(v, (n.get(v) || 0) + 1); return [...n.entries()].sort((a, b) => b[1] - a[1] || (cmp ? cmp(b[0], a[0]) : 0))[0]?.[0] || ''; };
// The media volume (STREAM_MUSIC, stream 3; the owner, 9 December 2026: "Do Not Disturb — i think this caused me a lot of
// issues with no sound in the past, so better make sure all the quests play sound and are on about 30% volume if possible"):
// `cmd media_session volume --stream 3 --get` says "volume is 5 in range [0..15]" (Android 10: `media volume`); dumpsys audio's
// STREAM_MUSIC block says whether it is muted (getStreamVolume says 0 while muted, so the index kept under the mute is
// dumpsys's: the speaker's, else streamVolume, else the default device's), and its range where the command says nothing.
// { v, min, max, muted (null when not said) } or null. Untested on a headset: the two formats are AOSP's (SPEC 39.5).
export function parseVolume(get, dump) {
  const g = String(get || '').match(/volume is (\d+) in range \[(\d+)\.\.(\d+)\]/);
  const blk = (String(dump || '').split(/^- STREAM_MUSIC:[^\S\n]*$/m)[1] || '').split(/^- STREAM_/m)[0];
  const n = (re) => { const m = blk.match(re); return m ? +m[1] : null; };
  const mu = blk.match(/^\s*Muted: (true|false)/m), mc = n(/Mute count: (\d+)/);
  const muted = mu ? mu[1] === 'true' : mc != null ? mc > 0 : null;
  const dIx = n(/\(speaker\): (\d+)/) ?? n(/streamVolume:\s*(\d+)/) ?? n(/\(default\): (\d+)/);
  const min = g ? +g[2] : n(/^\s*Min: (\d+)/m) ?? 0, max = g ? +g[3] : n(/^\s*Max: (\d+)/m);
  const v = g && !(muted && +g[1] === 0 && dIx != null) ? +g[1] : dIx;
  return v == null || max == null || !(max > min) ? null : { v, min, max, muted };
}
// (per cent of the range: fine. Read only since 9 December 2026: all four headsets read 0 of 15 on the speaker and kept it
// against cmd media_session volume --set, --adj raise and an injected volume key, so the volume is set by hand; the owner:
// "do not further go into this". target: the third it should be, for the line that says so)
export const VOL_FINE = [20, 45];
const word = (r) => (r.ok ? String(r.out).trim() : null);
// each setting's own read (the fix reads its one key back after each try): { v (what it reads), ok (true, false, or null when
// unknown), say (the cell) }
const PF_READ = {
  dnd: async (sh) => {
    const z = word(await sh(['settings', 'get', 'global', 'zen_mode'])), zi = /^\d+$/.test(z || '') ? +z : z === 'null' ? 0 : null;
    return { v: zi, ok: zi == null ? null : zi === 0, say: zi == null ? 'unknown' : zi ? 'ON' : 'off' };
  },
  vol: async (sh) => {
    const [g0, d] = await Promise.all([sh(['cmd', 'media_session', 'volume', '--stream', '3', '--get']), sh(["dumpsys audio | grep -A 12 -E '^- STREAM_MUSIC:'"], 15000)]);
    const g = g0.ok && /volume is \d+ in range/.test(g0.out) ? g0 : await sh(['media', 'volume', '--stream', '3', '--get']);
    const p = parseVolume(g.ok ? g.out : '', d.ok ? d.out : '');
    if (!p) return { v: null, ok: null, say: 'unknown' };
    const pct = Math.round((p.v - p.min) / (p.max - p.min) * 100), fine = pct >= VOL_FINE[0] && pct <= VOL_FINE[1];
    return { v: Object.assign(p, { pct, target: Math.max(p.min, 1, Math.round(0.3 * p.max)) }), ok: !p.muted && fine,
      say: (p.muted ? 'MUTED, ' : '') + p.v + '/' + p.max + ' (' + pct + ' %' + (p.muted ? '' : pct < VOL_FINE[0] ? ', LOW' : pct > VOL_FINE[1] ? ', LOUD' : '') + ')' };
  },
  timeout: async (sh) => {
    const t = word(await sh(['settings', 'get', 'system', 'screen_off_timeout'])), ti = /^\d+$/.test(t || '') ? +t : null;
    return { v: ti, ok: ti == null ? null : ti >= 3600000, say: ti == null ? 'unknown' : ti >= 3600000 ? Math.round(ti / 60000) + ' min' : Math.round(ti / 1000) + ' s (SHORT)' };
  },
  saver: async (sh) => {
    const l = word(await sh(['settings', 'get', 'global', 'low_power'])), li = /^\d$/.test(l || '') ? +l : l === 'null' ? 0 : null;
    return { v: li, ok: li == null ? null : li === 0, say: li == null ? 'unknown' : li ? 'ON' : 'off' };
  },
  prox: async (sh) => {
    const r = await sh(['dumpsys', 'vrpowermanager']), prox = r.ok ? parseProx(r.out) : null;
    return { v: prox, ok: prox == null ? null : prox === 'CLOSE', say: prox == null ? 'not reported' : prox === 'CLOSE' ? 'held' : prox + ' (not held)' };
  },
};
// (HO, SPEC 39.4: the media volume alone, as preflight reads it, for the helper's care every five minutes)
export const volRead = (run) => PF_READ.vol((args, ms = 10000) => run(['shell'].concat(args), { timeout: ms }));
// one headset's settings, each as PF_READ gives it
export async function pfRead(run) {
  const sh = (args, ms = 10000) => run(['shell'].concat(args), { timeout: ms });
  const [dnd, vol, timeout, saver, prox, pk, gp, wf] = await Promise.all([
    PF_READ.dnd(sh), PF_READ.vol(sh), PF_READ.timeout(sh), PF_READ.saver(sh), PF_READ.prox(sh),
    sh(['dumpsys', 'package', BROWSER], 20000), sh(['getprop', 'debug.oculus.guardian_pause']), sh(['cmd', 'wifi', 'status']),
  ]);
  const g = word(gp), pkg = pk.ok ? parsePackage(pk.out) : null;
  let wifi = wf.ok ? parseWifi(wf.out) : null;
  if (!wifi) { const d = await sh(["dumpsys wifi | grep -m 4 -E 'Wi-Fi is|Wifi is|mWifiInfo'"]); wifi = d.ok ? parseWifi(d.out) : null; }
  const cam = pkg ? CAMERA.filter((c) => c in pkg.perms) : [];
  return {
    dnd, vol, timeout, saver,
    camera: { v: cam, ok: !pkg ? null : cam.length ? cam.every((c) => pkg.perms[c]) : null,
      say: !pkg ? 'unknown (no ' + BROWSER + ')' : !cam.length ? 'not asked for' : cam.map((c) => c.split('.').pop() + (pkg.perms[c] ? '' : ' NOT granted')).join(', ') },
    prox,
    wifi: { v: wifi, ok: null, say: !wifi ? 'unknown' : !wifi.on ? 'OFF' : !wifi.connected ? 'NOT connected' : (wifi.ssid ? '"' + wifi.ssid + '"' : '(hidden name)') + (wifi.rssi != null ? ' ' + wifi.rssi + ' dBm' : '') },
    browser: { v: pkg ? pkg.version : '', ok: null, say: pkg ? pkg.version || '?' : 'NOT installed' },
    guardian: { v: g, ok: null, say: g == null || g === '' ? 'not reported' : g === '1' || g === 'true' ? 'paused' : 'on' },
  };
}
// the fixes (--fix): each a list of tries, in order, until the key reads right; the guardian, the Wi-Fi and the browser's version
// are never written, the volume neither (a Quest keeps its own: VOL_FINE), and Do Not Disturb is only ever switched off (the
// owner's rule above)
const PF_FIX = {
  dnd: () => [['cmd', 'notification', 'set_dnd', 'off'], ['settings', 'put', 'global', 'zen_mode', '0']],
  timeout: () => [['settings', 'put', 'system', 'screen_off_timeout', String(FOUR_H)]],
  saver: () => [['cmd', 'power', 'set-mode', '0'], ['settings', 'put', 'global', 'low_power', '0']],
  prox: () => [['am', 'broadcast', '-a', 'com.oculus.vrpowermanager.prox_close']],
};
// a try the headset refused by its words (a missing command or service, an exception, a usage text); anything else is read back
export const PF_REFUSED = /^\s*(?:Exception\b|Error:|Security exception|java\.lang\.\w+|Unknown command|usage:)|: (?:not found|inaccessible or not found)\s*$|Can't find service/im;
const PF_WHAT = { dnd: 'Do Not Disturb', vol: 'the media volume', timeout: 'the screen timeout', saver: 'battery saver', camera: "Quest Browser's camera permission", prox: 'the proximity override', wifi: 'the Wi-Fi network', browser: "Quest Browser's version", guardian: 'the guardian' };
// One headset's preflight (also the helper's preflight step, SPEC 40.3: run is how adb is asked for it): its settings read, with
// fix the fixes tried (each try read back: the next only when the headset refused it or the key still reads wrong), and read
// again after a fix, so the table says what the headset holds now, not what was asked. guard(key), when given, is awaited before
// each setting's fix (the helper's step: whether a measuring job has started since); what it throws ends the fixes there, the
// error carrying the ones made before (e.fixed). { r, before, fixed }
export async function pfOne(run, fix, guard = null) {
  const r = await pfRead(run), fixed = [];
  const ask = async (k) => { if (!guard) return; try { await guard(k); } catch (e) { e.fixed = fixed.slice(); throw e; } };
  if (fix) {
    const sh = (args, ms = 10000) => run(['shell'].concat(args), { timeout: ms });
    for (const k of ['dnd', 'timeout', 'saver', 'prox']) {
      if (r[k].ok !== false) continue;
      await ask(k);
      for (const args of PF_FIX[k](r[k])) {
        const x = await sh(args);
        if (!x.ok || PF_REFUSED.test(x.out + '\n' + x.err)) continue;
        if ((await PF_READ[k](sh)).ok) break;
      }
      fixed.push(k);
    }
    if (r.camera.ok === false) { await ask('camera'); for (const c of r.camera.v) await run(['shell', 'pm', 'grant', BROWSER, c], { timeout: 10000 }); fixed.push('camera'); }
  }
  return { r: fixed.length ? await pfRead(run) : r, before: r, fixed };
}
// the settings told across the headsets (compare): the Wi-Fi network against ssid, else the one most are on; Quest Browser's
// version the same on all. One headset alone (the helper's step: compare false): the Wi-Fi only on and connected, its network
// not compared (same null), any version fine. { ssid, ver }
export function pfFinish(rows, { ssid = null, compare = true } = {}) {
  const net = !compare ? '' : ssid != null ? ssid : usual(rows.map((x) => x.r.wifi.v && x.r.wifi.v.connected ? x.r.wifi.v.ssid : ''));
  const ver = compare ? usual(rows.map((x) => x.r.browser.v), vcmp) : '';
  for (const x of rows) {
    const w = x.r.wifi.v;
    x.r.wifi.same = !w || !compare || !net || !w.connected ? null : w.ssid === net;
    x.r.wifi.ok = !w ? null : w.on && w.connected && x.r.wifi.same !== false;
    x.r.browser.ok = !x.r.browser.v ? false : !compare || rows.length < 2 ? true : x.r.browser.v === ver;
  }
  return { ssid: net, ver };
}
export const PF_KEYS = ['dnd', 'vol', 'timeout', 'saver', 'camera', 'prox', 'wifi', 'browser', 'guardian'];
// the settings a headset could not report (a note each, not counted)
const pfUnknown = (r) => PF_KEYS.filter((k) => r[k].ok == null && !['guardian', 'wifi', 'browser'].includes(k) && !(k === 'camera' && r.camera.say === 'not asked for'));
// One headset's row for the relay (SPEC 40.2): numbers, true or false and fixed words. Each cell's own short text (only the
// characters the relay takes), the Wi-Fi as its signal alone (on, connected, dBm, whether it is the others' network: never its
// name), the problems, the fixes made and refused and what it could not read as keys
export function pfRelayRow(name, x, { fix = false, how = 'fleet', job = '' } = {}) {
  const r = x.r, w = r.wifi.v, say = (t) => String(t == null ? '' : t).replace(/[^\w .,:%()/+-]/g, '?').slice(0, 80);
  const row = { name, at: Date.now(), fix: !!fix, how, ...(job ? { job } : {}) };
  for (const k of PF_KEYS) if (k !== 'wifi') row[k] = { ok: r[k].ok, say: say(r[k].say) };
  row.wifi = { ok: r.wifi.ok, on: w ? !!w.on : null, connected: w ? !!w.connected : null, rssi: w && Number.isFinite(w.rssi) ? Math.max(-127, Math.min(0, Math.round(w.rssi))) : null, same: r.wifi.same ?? null };
  row.problems = PF_KEYS.filter((k) => r[k].ok === false);
  row.fixed = x.fixed.filter((k) => r[k].ok === true);
  row.refused = x.fixed.filter((k) => r[k].ok !== true);
  row.unknown = pfUnknown(r);
  return row;
}
// preflight's rows to the relay (SPEC 40.2): a line saying where they went, or why not; never the password. post(path, body) is
// how the relay is asked ({ status, data }); say(m) how it is said
export async function pfSend(rows, post, say) {
  let r;
  try { r = await post('/api/bench/preflight', { rows }); } catch (e) { say('Preflight\'s table was not sent: the relay could not be reached (' + (e.name === 'TimeoutError' ? 'timed out' : e.message) + '); it stays on this computer.'); return false; }
  const err = (r.data && r.data.error) || '';
  if (r.status === 200) { say('Preflight\'s table went to the relay (no Wi-Fi network\'s name): node tools/bench/bench.mjs preflight shows it.'); return true; }
  say('Preflight\'s table was not sent: ' + (r.status === 401 ? 'the relay wants its password (set NOTES_TOKEN; it is never printed)' : r.status === 404 && err === 'no such endpoint' ? 'the relay takes no preflight tables yet (an older relay)'
    : r.status === 404 && /no bench/.test(err) ? 'this relay has no bench' : 'the relay answered ' + r.status + (err ? ': ' + err : '')) + '; it stays on this computer.');
  return false;
}
async function cmdPreflight() {
  const fl = fleetCfg(), names = namesOf(F.args, fl);
  if (!names.length) throw new Fail('No headset named yet: node tools/bench/adb/adb.mjs fleet add <name>.', 3);
  const { R, code } = await reached(names);
  const rows = await Promise.all(R.items.filter((it) => it.d).map(async (it) => Object.assign({ name: it.name, d: it.d }, await pfOne(runOf(it.d), F.fix))));
  const { ssid, ver } = pfFinish(rows, { ssid: F.ssid });
  const keys = PF_KEYS;
  const cell = (x, k) => x.r[k].say + (x.fixed.includes(k) ? (x.r[k].ok ? ' (fixed)' : ' (fix refused)') : '');
  if (F.json) {
    console.log(JSON.stringify(rows.map((x) => ({ name: x.name, address: x.d.serial, fixed: x.fixed, ...Object.fromEntries(keys.map((k) => [k, { ok: x.r[k].ok, say: x.r[k].say }])) })), null, 2));
  } else {
    console.log(table(['name', 'Do Not Disturb', 'volume', 'screen timeout', 'battery saver', 'camera', 'proximity', 'Wi-Fi', 'Quest Browser', 'guardian'], rows.map((x) => [x.name, ...keys.map((k) => cell(x, k))])));
  }
  // a clear line per problem, with what fixes it
  let left = 0;
  const line = (m) => (F.json ? warn : console.log)(m);
  for (const x of rows) {
    const n = x.name, r = x.r;
    const bad = (k, m) => { left++; line(n + ': ' + m); };
    if (r.dnd.ok === false) bad('dnd', "Do Not Disturb is on: it has silenced the headsets before (the owner's rule: off on every headset). " + (F.fix ? 'The headset kept it on: switch it off in its quick settings.' : '--fix switches it off.'));
    if (r.vol.ok === false) bad('vol', 'the media volume is ' + r.vol.say + ': ' + (r.vol.v.muted ? 'muted, ' : r.vol.v.pct < VOL_FINE[0] ? 'too low, ' : 'too loud, ') + "the narration and sounds may not be heard as meant (the owner's rule: about 30 %). Set it with the volume buttons to about a third (" + r.vol.v.target + ' of ' + r.vol.v.max + (r.vol.v.muted ? ', unmuted' : '') + '): a Quest keeps its volume against adb\'s commands, so preflight only reads it.');
    if (r.timeout.ok === false) bad('timeout', 'the screen timeout is ' + r.timeout.say.replace(' (SHORT)', '') + ': an unworn headset may sleep mid-run. ' + (F.fix ? 'The headset kept it: set it to the longest in its settings (Display, or Power).' : '--fix sets it to 4 hours.'));
    if (r.saver.ok === false) bad('saver', 'battery saver is on: it slows the CPU and GPU, so frame times are not comparable. ' + (F.fix ? 'The headset kept it on: switch it off in its settings (Battery).' : '--fix switches it off.'));
    if (r.camera.ok === false) bad('camera', "Quest Browser lacks its camera permission (" + r.camera.say + '): passthrough may stay black. ' + (F.fix ? 'pm grant was refused: allow it in Settings, Apps, Quest Browser, Permissions.' : '--fix grants it (pm grant).'));
    if (r.prox.ok === false) bad('prox', 'the proximity override is not held (' + r.prox.v + '): unworn, the headset sleeps as it is set to. ' + (F.fix ? 'The headset did not take it (this build may not have it).' : '--fix holds it (undo: ' + PROX_UNDO.replace('<address>', x.d.serial) + '); watch holds it too while it runs.'));
    if (r.wifi.ok === false) bad('wifi', !r.wifi.v.on ? 'Wi-Fi is off.' : !r.wifi.v.connected ? 'Wi-Fi is not connected to a network.' : 'Wi-Fi is on "' + r.wifi.v.ssid + '", ' + (F.ssid != null ? 'not "' + F.ssid + '" as asked' : 'not "' + ssid + '" like the others') + ': connect it in its Wi-Fi settings (preflight never changes the network).');
    if (r.browser.ok === false) bad('browser', !r.browser.v ? 'Quest Browser is not installed (or not readable).' : 'Quest Browser is ' + r.browser.v + ', the others ' + ver + ': update it (Library, Updates) so every headset runs the same browser.');
    if (r.guardian.say === 'paused') line(n + ': note: the guardian is paused (debug.oculus.guardian_pause): read only, left as it is.');
    for (const k of pfUnknown(r)) line(n + ': note: ' + PF_WHAT[k] + ' could not be read on this headset (' + r[k].say + '); not counted.');
  }
  if (!F.json) console.log(left ? left + ' problem' + (left === 1 ? '' : 's') + ' left' + (F.fix ? ' after --fix.' : ': run again with --fix for the ones it can set.') : 'Every headset reached is ready' + (F.fix && rows.some((x) => x.fixed.length) ? ' (after --fix).' : '.'));
  // (SPEC 40.2: the table to the relay as well, so the cloud reads it: bench.mjs preflight)
  if (rows.length) {
    const relay = (F.relay || process.env.NOTES_RELAY || new URL(F.site).origin).replace(/\/+$/, '');
    await pfSend(rows.map((x) => pfRelayRow(x.name, x, { fix: F.fix, how: 'fleet' })), async (p, body) => {
      const res = await fetch(relay + p, { method: 'POST', headers: Object.assign({ 'Content-Type': 'application/json' }, TOKEN ? { Authorization: 'Bearer ' + TOKEN } : {}), body: JSON.stringify(body), signal: AbortSignal.timeout(15000) });
      let data = null; try { data = await res.json(); } catch {}
      return { status: res.status, data };
    }, line);
  }
  return code || (left ? 5 : 0);
}

// ---------- watch: one helper per headset ----------

async function cmdWatch() {
  const fl = fleetCfg(), names = namesOf(F.args, fl);
  if (!names.length) throw new Fail('No headset named yet: node tools/bench/adb/adb.mjs fleet add <name>.', 3);
  const w = Math.max(...names.map((n) => n.length));
  const K = new Map(names.map((n) => [n, { ch: null, tries: 0, next: 0, busy: false, serial: '', lostAt: 0, look: 0, again: false }]));
  let stopping = false;
  say('Serving ' + names.join(', ') + ': one helper each (adb.mjs watch --serial <its address> --name <its name>). Ctrl+C stops them all.');
  const pipe = (n, stream, err) => createInterface({ input: stream }).on('line', (l) => {
    const k = K.get(n);
    if (/Lost the headset/.test(l)) k.lostAt = k.lostAt || Date.now();
    if (/The headset is back/.test(l)) k.lostAt = 0;
    // (L5: the helper found its headset again at a new address by its serial number, and remembered it: the launcher follows)
    const mv = l.match(/answers at (\S+) now \(was /) || l.match(/The headset is back: (\S+?),? (?:over|on) /);
    if (mv && mv[1] !== k.serial) k.serial = mv[1];
    (err ? console.error : console.log)(n.padEnd(w) + ' | ' + scrub(l));
  });
  const start = async (n) => {
    const k = K.get(n), [it] = (await reach([n])).items;
    if (!it.d) { sayOnce('w:' + n, cantLine(it) + ' Trying again every minute.', true); k.next = Date.now() + 60000; return; }
    said.delete('w:' + n);
    if (it.note) say(n + ': ' + it.note + '.');
    const ch = spawn(process.execPath, [ADB_MJS, 'watch', '--serial', it.d.serial, '--name', n, ...F.pass], { stdio: ['ignore', 'pipe', 'pipe'], env: process.env, windowsHide: true });
    Object.assign(k, { ch, serial: it.d.serial, started: Date.now(), lostAt: 0, again: false });
    pipe(n, ch.stdout, false); pipe(n, ch.stderr, true);
    ch.on('exit', (c, sig) => {
      k.ch = null;
      if (stopping) return;
      const quick = Date.now() - k.started < 60000 && !k.again;
      k.tries = quick ? k.tries + 1 : 0;
      const wait = k.again ? 0 : Math.min(60000, 10000 * 2 ** Math.min(k.tries - 1, 3));
      k.next = Date.now() + Math.max(0, wait);
      if (!k.again) say(n + ': its helper ended (' + (sig || 'exit ' + c) + '); starting it again in ' + Math.round(wait / 1000) + ' s.');
    });
  };
  const tick = async () => {
    for (const [n, k] of K) {
      if (stopping || k.busy) continue;
      k.busy = true;
      try {
        if (!k.ch && Date.now() >= k.next) await start(n);
        // (its helper has tried the same address for two minutes: the headset may have another now; found, the helper is
        // started again there)
        else if (k.ch && k.lostAt && Date.now() - k.lostAt > 120000 && Date.now() > k.look) {
          k.look = Date.now() + 60000;
          const [it] = (await reach([n])).items;
          if (it.d && it.d.serial !== k.serial) { say(n + ': found at ' + it.d.serial + ' (its helper looked at ' + k.serial + '): starting it there.'); k.again = true; k.ch.kill('SIGINT'); }
        }
      } catch (e) { sayOnce('e:' + n, n + ': ' + e.message, true); k.next = Date.now() + 60000; }
      k.busy = false;
    }
  };
  await tick();
  const iv = setInterval(() => { tick().catch(() => {}); }, 2000);
  return await new Promise((res) => {
    const stop = (sig) => {
      if (stopping) return;
      stopping = true; clearInterval(iv);
      say('Stopping every helper (each puts its headset\'s sleep back) ...');
      // (on Windows Ctrl+C reaches each helper through the console; a kill there would end it before it puts sleep back)
      for (const k of K.values()) if (k.ch && !(process.platform === 'win32' && sig === 'SIGINT')) { try { k.ch.kill(sig); } catch {} }
      const end = Date.now() + 30000;
      const wait = setInterval(() => { if ([...K.values()].every((k) => !k.ch) || Date.now() > end) { clearInterval(wait); res(sig === 'SIGTERM' ? 143 : 130); } }, 200);
    };
    process.on('SIGINT', () => stop('SIGINT'));
    process.on('SIGTERM', () => stop('SIGTERM'));
  });
}

// ---------- start ----------

export async function main(argv) {
  try { parse(argv); } catch (e) { console.error(scrub(e.message)); return e.code || 1; }
  const quit = async () => { await unforward(); process.exit(130); };
  if (F.sub !== 'watch') process.on('SIGINT', quit);
  try {
    return await ({ add: cmdAdd, pair: cmdPair, forget: cmdForget, mark: cmdMark, list: cmdList, preflight: cmdPreflight, shot: cmdShot, lu: cmdLu, realign: cmdRealign, reopen: cmdReopen, watch: cmdWatch })[F.sub]();
  } catch (e) {
    await unforward();
    if (e && e.missing) { warn('adb was not found.'); return 3; }
    warn(e instanceof Fail ? e.message : 'Error: ' + ((e && e.message) || e));
    return e instanceof Fail ? e.code : 1;
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main(process.argv.slice(2)).then((c) => process.exit(c));
