#!/usr/bin/env node
// The adb helper's test (tools/bench/SPEC.md, sections 9.7, 26.6, 27.4, 29.3, 36, 38, 39 and 40): no headset, no phone. A stand-in adb (shim/adb.mjs, behind an
// executable `adb` the test writes into its temporary folder), a local headless Chromium with a remote-debugging port
// standing in for Quest Browser's DevTools, and a stand-in relay on a free port that also serves a stand-in bench page
// (HOST.bench.state() and #benchEnter, recording whether the press was trusted).
//   node tools/bench/adb/test.mjs [--tmp <folder>] [--only <round,round>]   (PLAYWRIGHT_MODULE where Playwright is not found by name)
// Rounds: parse, find, open, watch, relayid, zoom, wireless, phone, traces, record, sleep (SPEC 45), systrace (SPEC 38; its raw text to the relay,
// SPEC 40.1), care (L5, SPEC 39; the preflight step, SPEC 40.3), fleet (L3 and L5's preflight; its table to the relay, SPEC 40.2),
// EV's (SPEC 42: fleetopen ... relaypw; pwfile, the passwords file, SPEC 42.13; kit, the event kit and the console's Start a room,
// End of day and --open-browser, SPEC 42.15), watchpw (fleet watch's relay password, SPEC 42.16), password.
// Every real-device behaviour stays untested here.
import http from 'node:http';
import net from 'node:net';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawn, execFileSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { parseLine, splitFields, summarise, vrapiFor, parseDevices, parseSockets, pressPoint, parseBattery, batteryText, parseWifiIp, configFile, cfgRead, isNet,
  parsePower, parseThermal, phoneFor, PHONE_COLS, traceReducer, traceSendable, TRACE_UNLISTED, TRACE_NAMES, TRACE_CATS, TRACE_RECORD_ONLY,
  parseHeat, heatText, heatTop, heatHot, heatSections, heatBody, heatCell, heatKind, parseWifi, parseDf, parseFront, parseProx, parsePackage, careQuery, frontWord, careFlags, samplerScript, JOB_ID, FRONT_EVERY, VOL_EVERY, devWord, sysWaitS, exitWord, gzPack, ssidHide, localJob, holdKey, holdKept, holdOf, holdWrite, holdUrl } from './adb.mjs';
import zlib from 'node:zlib';
import { systraceReducer, parsePs, mergePs, parsePolicies, parseCats, safeName, procLabel, threadLabel, forkLabel, KGSL_FILES } from './systrace.mjs';
import { traceMd, systraceMd, careLine, preflightMd } from '../cmd/show.mjs';
import { parseMdns, mdnsHas, parseVolume, PF_REFUSED, volRead, mirrorCrop, mirrorShape, holdSince, ssidSame, pwWhy, findArExpr, clean, checkUrl, benchWord, isBenchAddr, benchOff, pwFileParse } from './fleet.mjs';
import { pageWhy } from './console.mjs';
import { makeSystrace, makeFilled } from './shim/systrace.mjs';
import { Q3_THERMAL_2026_12_18 } from './shim/thermal-q3.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const HELPER = path.join(HERE, 'adb.mjs');
const SHIM = path.join(HERE, 'shim', 'adb.mjs');
const ti = process.argv.indexOf('--tmp');
// (--only <round,round>: those rounds alone, so each run fits a command's ten minutes; the ids: parse, find, open, watch,
// relayid, zoom, wireless, phone, traces, record, sleep, systrace, care, fleet, fleetopen, hold, ready, setup, mirror, console, console2,
// rooms, cfglock, arfind, tty, password, relaypw, pwfile, kit, watchpw)
const oi = process.argv.indexOf('--only'), ONLY = oi > 0 ? String(process.argv[oi + 1] || '').split(',').filter(Boolean) : null;
const want = (k) => !ONLY || ONLY.includes(k);
// (EV kit review, finding 7) a round named without --only, or a name no round has, is refused rather than every round started
const ROUNDS = ['parse', 'find', 'open', 'watch', 'relayid', 'zoom', 'wireless', 'phone', 'traces', 'record', 'sleep', 'systrace', 'care', 'fleet', 'fleetopen', 'hold', 'ready', 'setup', 'mirror',
  'console', 'console2', 'rooms', 'cfglock', 'arfind', 'tty', 'password', 'relaypw', 'pwfile', 'kit', 'watchpw'];
{
  const a = process.argv.slice(2), stray = a.filter((x, i) => !['--tmp', '--only'].includes(x) && !['--tmp', '--only'].includes(a[i - 1]));
  const unknown = ONLY ? ONLY.filter((k) => !ROUNDS.includes(k)) : [];
  if (stray.length || unknown.length || (ONLY && !ONLY.length)) {
    console.error((stray.length ? 'Not understood: ' + stray.join(' ') + '. ' : '') + (unknown.length ? 'No such round: ' + unknown.join(', ') + '. ' : '') + (ONLY && !ONLY.length ? '--only names no round. ' : '') +
      'Rounds are chosen with --only <round,round> (the rounds: ' + ROUNDS.join(', ') + ').');
    process.exit(2);
  }
}
const TMP = ti > 0 ? path.resolve(process.argv[ti + 1]) : fs.mkdtempSync(path.join(os.tmpdir(), 'bench-adb-'));
fs.mkdirSync(TMP, { recursive: true });
const RUN = fs.mkdtempSync(path.join(TMP, 'run-'));
const TOKEN = 'pw-' + crypto.randomBytes(12).toString('hex');
const HS = 'k3v9q2ma';
// the headset's clock five minutes ahead of the computer's in the watch round (page 'sk' and the shim's logcat): the
// helper must compare a job's seconds only with the headset's clock
const HSKEW = 5 * 60 * 1000;
const MARK = 'benchSecretMark' + crypto.randomBytes(4).toString('hex');   // (a page's own mark name: never in a trace's table)
const PHONE = '3A281FDH2000PX';

let pass = 0, failed = 0;
const ok = (c, name, info) => { if (c) { pass++; console.log('  ok   ' + name); } else { failed++; console.log('  FAIL ' + name + (info ? '\n       ' + String(info).slice(0, 1500).replace(/\n/g, '\n       ') : '')); } };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// ---------- the stand-in adb ----------
let ADB = SHIM;
if (process.platform !== 'win32') {
  ADB = path.join(RUN, 'bin', 'adb');
  fs.mkdirSync(path.dirname(ADB), { recursive: true });
  fs.writeFileSync(ADB, '#!/bin/sh\nexec "' + process.execPath + '" "' + SHIM + '" "$@"\n', { mode: 0o755 });
}
const ADBLOG = path.join(RUN, 'adb.log');
const adbLog = () => (fs.existsSync(ADBLOG) ? fs.readFileSync(ADBLOG, 'utf8') : '');
const adbCmds = (from) => adbLog().slice(from).split('\n').filter(Boolean).map((l) => { try { return JSON.parse(l).join(' '); } catch { return ''; } });
// (the helper's own config place: a home of the test's, so the remembered Wi-Fi address is never the real user's)
const HOME = path.join(RUN, 'home');
// (EV, SPEC 42.13: FLEET_PASSWORD_FILE emptied, so a passwords file named in the shell that runs the test is never read; the
// home folder is the run's, so ~/fleet-passwords.txt is none of the owner's)
const CENV = { HOME, USERPROFILE: HOME, XDG_CONFIG_HOME: '', APPDATA: path.join(HOME, 'AppData'), FLEET_PASSWORD_FILE: '' };
const CFG = configFile(CENV, process.platform, HOME);
const NETF = path.join(RUN, 'net.json');
const setNet = (o) => fs.writeFileSync(NETF, JSON.stringify(o));
const shim = (...args) => { try { execFileSync(process.execPath, [SHIM].concat(args), { env: Object.assign({}, process.env, { SHIM_DIR: RUN }) }); } catch {} };

// ---------- the stand-in bench page ----------
const PAGE = `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>bench stand-in</title>
<body style="margin:0;background:#123">
<button id="benchEnter" style="position:fixed;left:140px;top:160px;width:220px;height:90px">Enter AR</button>
<script>
const mode = location.pathname.split('/')[1], skew = mode === 'sk' ? ${HSKEW} : 0;
// ('tr': frames with a page's own mark each, which a trace must never carry off; 'ph': a phone's page, no Enter wanted)
if (mode === 'tr') { const f = () => { performance.mark('${MARK}'); requestAnimationFrame(f); }; requestAnimationFrame(f); }
const press = { n: 0, trusted: false, at: 0, err: '' };
let xr = '';
// ('ov': bench mode switched off from the headset overview while the address has &ovoff, on again without it, HO: the helper
// holds its reopen; 'jb': the page runs a job, its id the address's &job=, HO fix: the helper's refusals name it; &nojob: none
// now, HO review; &hs=<id>: a page of another id, as after its storage was wiped, HO fix 2; &offhand: off with no reason, as
// switched off by hand or reloaded after the overview's off, which forgets its word, HO fix round)
const ovOff = () => mode === 'ov' && /[#&]ovoff(&|$)/.test(location.hash), pj = () => decodeURIComponent((location.hash.match(/[#&]job=([^&]*)/) || [])[1] || '');
const noJob = () => /[#&]nojob(&|$)/.test(location.hash), offHand = () => mode === 'ov' && /[#&]offhand(&|$)/.test(location.hash);
const inAr = () => mode === 'jb' || (mode === 'ov' && !ovOff() && !offHand());   // (in AR already: no Enter pressed)
window.HOST = { bench: { state: () => ({ on: !ovOff() && !offHand(), phase: ovOff() || offHand() ? 'off' : mode === 'jb' ? 'busy' : mode === 'pw' ? 'held' : xr || inAr() || mode === 'ph' ? 'idle' : 'enter', why: ovOff() ? 'switched off from the overview' : mode === 'pw' ? 'the relay wants its password' : '',
  hs: (location.hash.match(/[#&]hs=([a-z0-9]{8})/) || [])[1] || '${HS}', xr: inAr() ? 'ar' : xr, want: 'ar', job: mode === 'jb' && !noJob() ? { id: pj(), step: 0, of: 2 } : null, press: Object.assign({}, press), rel: 'networks-v232', url: location.href, now: Date.now() + skew }) } };
document.querySelector('#benchEnter').addEventListener('click', (e) => {
  press.n++; press.trusted = e.isTrusted; press.at = Date.now(); press.err = '';
  if (mode === 'ok' || mode === 'sk' || mode === 'tr') { if (e.isTrusted) xr = 'ar'; else press.err = 'not a user gesture'; }
  else if (mode === 'err') (navigator.xr ? navigator.xr.requestSession('immersive-ar') : Promise.reject(new Error('WebXR is not available here')))
    .then(() => { xr = 'ar'; }, (er) => { press.err = String(er && er.message || er); });
  else if (mode === 'dialog') setTimeout(() => alert('Allow this site to use AR?'), 0);
  // 'ask': nothing more happens: a question the page cannot see never resolves
});
</script>`;

// ---------- the stand-in room page of four headsets (fleet, L3) ----------
// Each headset's page knows which it is by window.__dev (an init script of its own Playwright page); its HOST as shared.js
// gives it: collab's code, status, name, guide() and staff(), room's realignNow(), bench's state(), the release, the session.
// HOST is a const at the top of its script, as index.html declares it (no property of window: EV look, the owner's check of 10
// December). #s=ABC in the address: in that room; &inar: in AR from the start; else #btnAR starts the session on a trusted
// press; &busy: its bench page runs a job (EV: fleet open leaves it alone unless --force); &nobtn: #btnAR hidden (the browser
// has not said it offers AR); &oldrel: bench=off not read (an older release). Bench mode as the app keeps it (bench.js, index.html): #bench=on stores benchOn for 12 hours,
// #bench=off turns it off at this load and leaves a kept one as it is (set(false) of a page that was not on), no bench word
// takes the kept one; on, #benchBar is drawn over the top of the page, #btnAR under it. The four pages share one storage, as
// tabs of one browser: a check puts one page at a time in bench mode. window.__addr: the address this load was opened with.
// (EV rooms) room NOR is no room on its relay: the page leaves it as shared.js does after a 4004 (code '', endWhy 'no room',
// joins() naming it); &needpw: the relay waits for its password (status auth). (EV review of the second fix round) &slowxr: the
// session starts 2.5 s after a person's press, not at once; &noshell: no HOST.shell (not this app's page, as a redirect would be)
const FPAGE = `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>fleet stand-in</title>
<body style="margin:0;background:#231">
<button id="btnAR" style="position:fixed;left:100px;top:120px;width:200px;height:80px">Enter AR</button>
<script>
const dev = window.__dev || '', h = location.hash, hp = new URLSearchParams(h.slice(1));
window.__addr = location.href;
const D = ({ q3a: { hs: 'fq3a0001', who: 'Glitch', st: 'open', k: 'ok', h: 'shared', ck: 'a', c: 2, cm: 3, text: 'Lined up with the shared space' },
  q3b: { hs: 'fq3b0002', who: 'Nova', st: 'open', k: 'ok', h: 'marks', ck: 'e', cm: 1, text: 'Lined up on your own spots' },
  q2a: { hs: 'fq2a0003', who: 'Cipher', st: 'open', k: 'wait', h: 'shared', ck: '', text: 'Lining up: look at the floor' },
  q2b: { hs: 'fq2b0004', who: 'Pixel', st: 'connecting', k: 'ok', h: 'shared', ck: 'b', c: 4, cm: 5, text: 'Lined up with the shared space' } })[dev] || { hs: 'nonedev0' };
const busy = /[#&]busy\\b/.test(h);
let kept = null; try { kept = JSON.parse(localStorage.getItem('benchOn') || 'null'); } catch (e) {}
let bon = hp.has('bench') && !/[#&]oldrel\\b/.test(h) ? hp.get('bench') !== 'off' : !!(kept && +kept.until > Date.now());
if (hp.has('bench') && bon) localStorage.setItem('benchOn', JSON.stringify({ until: Date.now() + 12 * 3600e3 }));
if (busy) bon = true;
const code0 = bon ? '' : (h.match(/[#&]s=([A-Za-z]{3})/) || [])[1] || '', noroom = code0.toUpperCase() === 'NOR', code = noroom ? '' : code0, inar = /[#&]inar\\b/.test(h);
if (/[#&]needpw\\b/.test(h)) D.st = 'auth';
const HOST = { shell: /[#&]noshell\\b/.test(h) ? null : { n: 334 }, curKey: 'tutorial', session: inar ? {} : null, mode: inar ? 'immersive-ar' : '' };
const H = HOST;
window.__realigned = 0; window.__press = null;
H.bench = { state: () => ({ on: bon, phase: busy ? 'busy' : bon ? 'idle' : 'off', why: '', hs: D.hs, xr: H.session ? 'ar' : '', want: 'ar', job: null, press: { n: 0, trusted: false, at: 0, err: '' }, rel: 'networks-v334', url: location.href, now: Date.now() }) };
if (code) H.collab = { code, status: D.st, name: D.who, via: 'relay', endWhy: '', joins: () => ({ n: 1, code, how: 'link' }), guide: () => ({ status: { k: D.k, h: D.h, w: '', c: D.c == null ? null : D.c, text: D.text }, lined: [] }),
  staff: () => ({ lu: Object.assign({ k: D.k, h: D.h, ck: D.ck }, D.c == null ? {} : { c: D.c }, D.cm == null ? {} : { cm: D.cm }) }) };
else if (noroom) H.collab = { code: '', status: 'off', name: D.who, via: '', endWhy: 'no room', joins: () => ({ n: 1, code: 'NOR', how: 'link' }), guide: () => null, staff: () => null };
H.room = { state: code ? 'joined' : 'off', aligned: D.k === 'ok', src: D.h || '', realignNow() { window.__realigned++; D.k = 'wait'; D.text = 'Re-aligning: look at the floor'; } };
if (/[#&]nobtn\\b/.test(h)) document.querySelector('#btnAR').hidden = true;
if (bon) { const bar = document.createElement('div'); bar.id = 'benchBar'; bar.style.cssText = 'position:fixed;left:0;right:0;top:0;height:240px;z-index:60;background:#4a2a00;color:#ffe2b0'; bar.innerHTML = '<span>Bench mode is on (' + D.hs + '): the cloud may run tests here.</span>'; document.body.append(bar); }
document.querySelector('#btnAR').addEventListener('click', (e) => { window.__press = { trusted: e.isTrusted }; if (e.isTrusted) { const on = () => { H.session = {}; H.mode = 'immersive-ar'; }; if (/[#&]slowxr\\b/.test(h)) setTimeout(on, 2500); else on(); } });
</script>`;

// (the shim's other app in front: its name stays on this computer; SPEC 38's made-up trace is shim/systrace.mjs)
const SECRET_APP = 'com.secret.other';

// ---------- the stand-in relay (SPEC section 4.2, the parts the helper uses) ----------
const jobs = new Map();
const reqs = [];
// (SPEC 40: preflight's tables as posted, and each raw trace by '<id>/<step>/<part>'; OLD.on: an older relay, which has neither)
const pfPosts = [], sysraw = new Map(), OLD = { on: false };
// (SPEC 40.3: RUNS.fail: GET /api/bench/jobs answers 500; RUNS.extra(): running jobs added to its answer, asked at each call)
const RUNS = { fail: false, extra: null };
// (HO fix 2: STRICT.on: a job for a headset only to an ask with that id, as the real relay's fits(); off, as before, any helper's)
const STRICT = { on: false };
let sysSeq = 0;
let seq = 0, heads = null;   // (heads: the pages GET /api/bench lists, when a check sets them; else HS's alone)
let helpers = null;   // (HO fix round: the helpers GET /api/bench lists as adb, when a check sets them; else none)
const newId = () => '20261128-' + String(142210 + (seq++)) + '-t' + crypto.randomBytes(2).toString('hex').slice(0, 3);   // (the relay's own shape: the helper takes no other)
let FLVER = 'networks-v334';   // (the stand-in site's release, as its pages say)
const summary = (j) => ({ id: j.id, label: j.label, state: j.state, why: j.why || '', at: j.at, ended: j.ended || 0, hs: j.hs || '', steps: j.steps.length, ok: j.result ? j.result.ok : null, to: j.to });
const body = (req) => new Promise((res) => { const b = []; req.on('data', (c) => b.push(c)); req.on('end', () => res(Buffer.concat(b))); });
const relay = http.createServer(async (req, res) => {
  const u = new URL(req.url, 'http://x');
  const send = (code, obj) => { res.writeHead(code, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }); res.end(obj === undefined ? '' : JSON.stringify(obj)); };
  if (!u.pathname.startsWith('/api/')) {
    if (/^\/(ok|sk|ask|err|dialog|pw|tr|ph|ov|jb)\/$/.test(u.pathname)) { res.writeHead(200, { 'Content-Type': 'text/html' }); res.end(PAGE); return; }
    if (u.pathname === '/fl/') { res.writeHead(200, { 'Content-Type': 'text/html' }); res.end(FPAGE); return; }
    // (EV, SPEC 42.11: the app's copy offering the stand-in relay that wants a password, /pwh/, and one offering none, /pwn/)
    if (u.pathname === '/pwh/' || u.pathname === '/pwn/') { PWR.log.push({ m: req.method, url: req.url, page: true, how: 'site' }); res.writeHead(200, { 'Content-Type': 'text/html' }); res.end(PWPAGE.replace('__HOME__', u.pathname === '/pwh/' ? JSON.stringify(PWB) : "''")); return; }
    if (u.pathname === '/fl/version.json') { res.writeHead(200, { 'Content-Type': 'application/json' }); res.end(JSON.stringify({ version: FLVER })); return; }   // (fleet ready's release)
    res.writeHead(404); res.end(); return;
  }
  reqs.push(req.method + ' ' + req.url + ' ' + JSON.stringify(Object.keys(req.headers)));
  if (req.headers.authorization !== 'Bearer ' + TOKEN) return send(401, { error: 'password' });
  if (u.pathname === '/api/ping' && req.method === 'GET') return send(200, { now: Date.now(), proto: 1 });   // (SPEC 42.16: fleet watch's check)
  const raw = await body(req);
  const json = () => { try { return JSON.parse(raw.toString() || '{}'); } catch { return {}; } };
  const p = u.pathname;
  if (p === '/api/bench' && req.method === 'GET') return send(200, { now: Date.now(), headsets: heads || [{ hs: HS, seen: Date.now(), ago: 1 }], adb: helpers || [], queued: [...jobs.values()].filter((j) => j.state === 'queued').length, running: 0 });
  if (p === '/api/bench/next') {
    const adb = u.searchParams.get('role') === 'adb', hs = u.searchParams.get('hs') || '';
    // (as the real relay: an eight-character id, or 'adb' for a helper that has not read the page's yet)
    if (!/^[a-z0-9]{8}$/.test(hs) && !(adb && hs === 'adb')) return send(400, { error: 'hs: the headset\'s id' });
    const end = Date.now() + Math.min(+u.searchParams.get('wait') || 0, 1) * 1000;
    for (;;) {
      // (SPEC 26.3: an adb job for no headset in particular only to a helper of its kind, quest when either says none)
      const kind = u.searchParams.get('kind') || 'quest';
      // (EV fix round: an asker that has gone, a helper stopped while its 1 s ask was still waiting here, takes no job: it never
      // runs it, and the job left running made the next round's preflights refuse as a measuring job, a flake since HO)
      if (req.socket.destroyed) return;
      const j = [...jobs.values()].find((x) => x.state === 'queued' && (x.to === 'adb') === adb && (!adb || x.hs || (x.kind || 'quest') === kind) && (!STRICT.on || !x.hs || x.hs === hs));
      if (j) { j.state = 'running'; j.hs = j.hs || u.searchParams.get('hs') || ''; j.taken = Date.now(); return send(200, { job: j }); }
      if (Date.now() >= end) return send(204);
      await sleep(100);
    }
  }
  if (p === '/api/bench/jobs' && req.method === 'POST') { const j = json(); j.id = newId(); j.state = 'queued'; j.at = Date.now(); j.to = j.to || 'page'; j.steps = j.steps || []; jobs.set(j.id, j); return send(201, { id: j.id }); }
  if (p === '/api/bench/jobs' && req.method === 'GET') {
    const st = u.searchParams.get('state');
    if (RUNS.fail) return send(500, { error: 'cannot read or write the bench\'s jobs' });
    const more = st === 'running' && RUNS.extra ? RUNS.extra() : [];
    return send(200, { jobs: [...jobs.values()].filter((j) => !st || j.state === st).reverse().map(summary).concat(more) });
  }
  if (p === '/api/bench/preflight') {
    if (OLD.on) return send(404, { error: 'no such endpoint' });
    if (req.method === 'POST') { const b = json(); pfPosts.push({ body: b, raw: raw.toString(), type: req.headers['content-type'] }); return send(200, { ok: true, rows: (b.rows || []).length, kept: 1 }); }
    return send(200, { now: Date.now(), rows: pfPosts.length ? pfPosts[pfPosts.length - 1].body.rows : [] });
  }
  const sr = p.match(/^\/api\/bench\/jobs\/([\w-]+)\/systrace\/(\d+)\/(raw|names)$/);
  if (sr) {
    if (OLD.on) return send(404, { error: 'no such endpoint' });
    const jj = jobs.get(sr[1]);
    if (!jj) return send(404, { error: 'no such job' });
    if (req.method === 'POST') { sysraw.set(sr[1] + '/' + sr[2] + '/' + sr[3], { buf: raw, type: req.headers['content-type'], state: jj.state, note: jj.progress && jj.progress.note, seq: ++sysSeq }); return send(200, { ok: true, bytes: raw.length, days: 7 }); }
    const e = sysraw.get(sr[1] + '/' + sr[2] + '/' + sr[3]);
    if (!e) return send(404, { error: 'none' });
    res.writeHead(200, { 'Content-Type': 'application/gzip' }); res.end(e.buf); return;
  }
  const m = p.match(/^\/api\/bench\/jobs\/([\w-]+)(?:\/(progress|result|adb|devshot|pic|cancel))?$/);
  const j = m && jobs.get(m[1]);
  if (!j) return send(404, { error: 'no such job' });
  if (!m[2] && req.method === 'GET') return send(200, j);
  if (m[2] === 'progress') { j.progress = Object.assign(json(), { at: Date.now() }); return send(200, { ok: true, cancel: j.state === 'cancelled' }); }
  if (m[2] === 'result') { if (j.state !== 'running') return send(409, { error: 'not running' }); j.result = json(); j.state = j.result.ok ? 'done' : 'failed'; j.why = j.result.why || ''; j.ended = Date.now(); return send(200, { ok: true }); }
  if (m[2] === 'adb') { j.adb = json(); return send(200, { ok: true }); }
  if (m[2] === 'devshot') { j.devshots = j.devshots || []; j.devshots.push({ n: +u.searchParams.get('n'), bytes: raw.length, type: req.headers['content-type'], png: raw[0] === 0x89 && raw[1] === 0x50 }); return send(200, { ok: true, n: +u.searchParams.get('n') }); }
  return send(404, { error: 'not here' });
});
await new Promise((r) => relay.listen(0, '127.0.0.1', r));
const RPORT = relay.address().port;
const BASE = 'http://127.0.0.1:' + RPORT;
// ---------- EV: another site's page (wwiznet's stand-in, another origin: its own port) ----------
// /wz/?btn=<words> (START AR by default; &three=1 gives it three.js's id ARButton), &btn2=<words> (a second AR button), &xr=ok
// (a session, visible), hidden (a session its headset hides), vr (the page asks for immersive-vr), hang (never settles), no
// (NotSupportedError), &none=1 (no AR button), &menu=1 (a Show options button that asks for nothing), &late=<s> (the buttons
// drawn s seconds late), &decoy=1 (before them: a link saying Enter AR to another page, a Learn about AR button, an Enter VR
// button that asks for nothing), &noask=1&stop=1 (the button asks for nothing, then says STOP AR), &lead=1 (first: buttons
// saying Try AR filters and Start AR tutorial, EV review), &cover=1 (a cookie banner over the top of the page, its link to
// another page on the first button's centre, EV review), &leave=1 (the button leaves for another page, EV look pw-3),
// &unsaved=1 (a question before the page is left, once someone pressed in it: EV look pw-8), &xr=deny1 (the first ask refused
// for want of a gesture, SecurityError; a later one only with the page's user activation on: EV look pw-9), &xr=denyonly (the
// first ask refused so, and a later press asks for nothing: EV review of the second fix round). The page's own stub of
// XRSystem.prototype.requestSession, set by its script as wwiznet's polyfill would be. Each press in window.__presses
const WZPAGE = `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>wwiznet stand-in</title>
<body style="margin:0;background:#202;color:#fff">
<script>
const q = new URLSearchParams(location.search), xr = q.get('xr') || 'ok';
window.__presses = []; window.__session = ''; window.__err = '';
let asks = 0;
if (window.XRSystem && xr !== 'native') XRSystem.prototype.requestSession = function (mode, opts) {
  asks++;
  if (xr === 'deny1' && (asks === 1 || !(navigator.userActivation && navigator.userActivation.isActive))) return Promise.reject(new DOMException('The requested session requires user activation.', 'SecurityError'));
  if (xr === 'denyonly') return Promise.reject(new DOMException('The requested session requires user activation.', 'SecurityError'));
  if (xr === 'hang') return new Promise(() => {});
  if (xr === 'no') return Promise.reject(new DOMException('The specified session configuration is not supported.', 'NotSupportedError'));
  const s = new EventTarget(); s.visibilityState = xr === 'hidden' ? 'hidden' : 'visible'; s.mode = mode; s.end = () => Promise.resolve();
  return Promise.resolve(s);
};
const add = (html) => { const d = document.createElement('div'); d.innerHTML = html; const e = d.firstElementChild; e.style.cssText = 'display:block;margin:16px;width:240px;height:56px'; document.body.appendChild(e); return e; };
const draw = () => {
  if (q.get('decoy')) { add('<a href="/elsewhere/">Enter AR</a>'); add('<button>Learn about AR</button>').onclick = (e) => window.__presses.push({ what: 'learn', trusted: e.isTrusted }); add('<button>Enter VR</button>').onclick = (e) => window.__presses.push({ what: 'vr', trusted: e.isTrusted }); }
  if (q.get('menu')) { add('<button>Show options</button>').onclick = (e) => window.__presses.push({ what: 'menu', trusted: e.isTrusted }); return; }
  if (q.get('lead')) for (const [w, t] of [['lead1', 'Try AR filters'], ['lead2', 'Start AR tutorial']]) add('<button>' + t + '</button>').onclick = (e) => window.__presses.push({ what: w, trusted: e.isTrusted });
  if (q.get('none')) return;
  const go = (what) => (e) => {
    window.__presses.push({ what, trusted: e.isTrusted });
    if (q.get('leave')) { location.href = '/elsewhere/'; return; }
    if (q.get('noask')) { if (q.get('stop')) e.target.textContent = 'STOP AR'; return; }
    if (xr === 'denyonly' && asks) return;
    navigator.xr.requestSession(xr === 'vr' ? 'immersive-vr' : 'immersive-ar', { requiredFeatures: ['local-floor'], optionalFeatures: ['hit-test'] }).then((s) => { window.__session = s.mode; }, (er) => { window.__err = er.name; });
  };
  const b = add('<button>' + (q.get('btn') || 'START AR') + '</button>'); if (q.get('three')) b.id = 'ARButton'; b.onclick = go('b1');
  if (q.get('btn2')) add('<button>' + q.get('btn2') + '</button>').onclick = go('b2');
  if (q.get('cover')) { const c = document.createElement('div'); c.style.cssText = 'position:fixed;left:0;top:0;width:100%;height:110px;z-index:9;background:#eee'; c.innerHTML = '<a href="/elsewhere/" style="display:block;height:100%;color:#000">Accept cookies</a>'; document.body.appendChild(c); }
};
setTimeout(draw, (+q.get('late') || 0) * 1000);
if (q.get('unsaved')) addEventListener('beforeunload', (e) => { e.preventDefault(); e.returnValue = ''; });
</script>`;
const wzSrv = http.createServer((req, res) => {
  const u = new URL(req.url, 'http://x');
  if (u.pathname === '/wz/' || u.pathname === '/elsewhere/') { res.writeHead(200, { 'Content-Type': 'text/html' }); res.end(u.pathname === '/wz/' ? WZPAGE : '<title>elsewhere</title>'); return; }
  res.writeHead(404); res.end();
});
await new Promise((r) => wzSrv.listen(0, '127.0.0.1', r));
const WZ = 'http://127.0.0.1:' + wzSrv.address().port + '/wz/';
// ---------- EV, SPEC 42.11: the relay's password (fleet password) ----------
// A stand-in of the app's Shared dialog as networks-v331's shared.js has it, its password parts written again from it: the
// relay offered (HOME_RELAY: here injected by the server, __HOME__), its field #shHome and Enter (homeTry: /api/ping with the
// password, kept once the answer is ok with proto, the relay used from then on); a relay that asks (a page it serves, detect's 401,
// or one named by #relay=, listRooms' 401: AUTH need) and #shPass with Enter (authTry, authSaw); Forget the password
// (authForget); the dialog's listeners bound at its first opening (dialog(true)); the fields emptied only once accepted; relaySaw
// on HOST.collab (an answer from the relay told to the page, as v331's studio calls tell it: a 401 to the kept word makes it
// 'stale', let go). HOST a const at the top of the script, as index.html declares it. window.__pw: how many checks the page sent
// with a password (homeTry and authTry only).
const PWPAGE = `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>pw stand-in</title>
<body style="margin:0;background:#122;color:#fff">
<button id="btnShared" type="button" data-open-shared>Shared</button>
<div id="shared" hidden>
  <p class="sh-status"></p>
  <div class="sh-pass" hidden><input id="shPass" type="password" autocomplete="off"><button type="button" data-sh="pass">Use</button><p class="sh-passnote"></p></div>
  <div class="sh-out"><div class="sh-home" hidden><input id="shHome" type="password" autocomplete="off"><button type="button" data-sh="home">Use</button><p class="sh-homenote"></p></div>
  <div class="sh-relay"><button type="button" data-sh="forget" hidden>Forget the password</button></div></div>
</div>
<script>
const HOME_OFFER = __HOME__;
const get = (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } };
const put = (k, v) => { try { if (v == null || v === '') localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) {} };
const norm = (s) => { s = String(s || '').trim(); if (!s) return ''; if (!/^[a-z]+:\\/\\//i.test(s)) s = location.protocol + '//' + s; return s.replace(/^ws(s?):\\/\\//i, 'http$1://').replace(/[?#].*$/, '').replace(/\\/+$/, '').replace(/\\/api(\\/ws)?$/, ''); };
const originOf = (u) => { try { return new URL(u).origin; } catch (e) { return ''; } };
const C = { relay: get('collabRelay') || '', served: null, linked: false, code: '', status: 'off', detecting: null };
const AUTH = { at: '', base: '', state: '', tryT: '', tryAt: '' }, HOME = { state: '' }, DLG = { el: null, bound: false, open: false };
window.__pw = { checks: 0 };
const tokens = () => { try { const o = JSON.parse(get('relayTokens') || '{}'); return o && typeof o === 'object' && !Array.isArray(o) ? o : {}; } catch (e) { return {}; } };
function tokenKeep(o, t) { const all = tokens(); if (t) all[o] = t; else delete all[o]; put('relayTokens', Object.keys(all).length ? JSON.stringify(all) : ''); }
const tokenFor = (base) => { const o = originOf(base); if (!o) return ''; if (AUTH.tryT && AUTH.tryAt === o) return AUTH.tryT; const t = tokens()[o]; return typeof t === 'string' ? t : ''; };
const authAsk = () => !!AUTH.state && !!AUTH.at;
function setRelay(s, why) {
  s = norm(s); if (why === 'link') C.linked = !!s; if (s === C.relay) return;
  C.relay = s; if (AUTH.at && AUTH.at !== originOf(s)) Object.assign(AUTH, { at: '', base: '', state: '', tryT: '', tryAt: '' });
  if (why !== 'served') put('collabRelay', s); render();
}
const homeOffer = () => (!C.relay && !C.served && HOME_OFFER ? norm(HOME_OFFER) : '');
function authSaw(base, status, sent, j) {
  const o = originOf(base); if (!o) return;
  if (status === 401) {
    const now = tokenFor(base); if (now && sent !== now) return;
    const was = AUTH.at === o ? AUTH.state : ''; let st = 'need';
    if (sent && AUTH.tryT === sent && AUTH.tryAt === o) { st = 'wrong'; AUTH.tryT = ''; }
    else if (sent && tokens()[o] === sent) { tokenKeep(o, ''); st = 'stale'; }
    else if (was === 'wrong' || was === 'stale' || was === 'limit') st = was;
    Object.assign(AUTH, { at: o, base: was ? AUTH.base || base : base, state: st }); render(); return;
  }
  if (AUTH.at !== o) return;
  if (status === 429 && j && /failed attempts/.test(j.error || '')) { if (AUTH.tryT === sent) AUTH.tryT = ''; AUTH.state = 'limit'; render(); return; }
  if (status < 200 || status >= 300) return;
  const t = sent && AUTH.tryT === sent && AUTH.tryAt === o ? sent : '';
  if (t) tokenKeep(o, t);
  const ho = t ? homeOffer() : '';
  Object.assign(AUTH, { at: '', base: '', state: '', tryT: '', tryAt: '' });
  if (ho && originOf(ho) === o) setRelay(ho, 'offered');
  const f = document.getElementById('shPass'); if (f) f.value = '';
  render();
}
function authTry(t) {
  t = String(t || '').trim();
  if (!t || !AUTH.at || AUTH.state === 'checking') return false;
  const base = AUTH.base || AUTH.at, ab = new AbortController(), to = setTimeout(() => ab.abort(), 8000);
  Object.assign(AUTH, { tryT: t, tryAt: AUTH.at, state: 'checking' }); render(); window.__pw.checks++;
  fetch(base.replace(/\\/+$/, '') + '/api/ping', { cache: 'no-store', headers: { Authorization: 'Bearer ' + t }, signal: ab.signal }).finally(() => clearTimeout(to))
    .then(async (r) => { let j = null; try { j = await r.json(); } catch (e) {} authSaw(base, r.status, t, j); if (AUTH.state === 'checking') { AUTH.state = 'away'; AUTH.tryT = ''; render(); } },
      () => { if (AUTH.tryT === t) { Object.assign(AUTH, { tryT: '', state: 'away' }); render(); } });
  return true;
}
function homeTry(t) {
  t = String(t || '').trim();
  const base = homeOffer();
  if (!t || !base || HOME.state === 'checking') return false;
  const ab = new AbortController(), to = setTimeout(() => ab.abort(), 8000);
  HOME.state = 'checking'; render(); window.__pw.checks++;
  fetch(base + '/api/ping', { cache: 'no-store', headers: { Authorization: 'Bearer ' + t }, signal: ab.signal }).finally(() => clearTimeout(to))
    .then(async (r) => {
      let j = null; try { j = await r.json(); } catch (e) {}
      if (r.ok && j && j.proto) { tokenKeep(originOf(base), t); HOME.state = ''; const f = document.getElementById('shHome'); if (f) f.value = ''; setRelay(base, 'offered'); }
      else HOME.state = r.status === 401 ? 'wrong' : r.status === 429 ? 'limit' : 'away';
      render();
    }, () => { HOME.state = 'away'; render(); });
  return true;
}
function authForget() {
  const o = originOf(C.relay) || AUTH.at; if (!o) return false;
  tokenKeep(o, ''); Object.assign(AUTH, { at: '', base: '', state: '', tryT: '', tryAt: '' });
  if (!C.code && C.relay && HOME_OFFER && C.relay === norm(HOME_OFFER) && !C.served) { C.linked = false; setRelay('', 'forget'); }
  render(); return true;
}
function detect() {
  if (C.detecting) return C.detecting;
  const base = location.origin + location.pathname.replace(/[^/]*$/, ''), t = tokenFor(base);
  C.detecting = fetch(base + 'api/ping', { cache: 'no-store', headers: t ? { Authorization: 'Bearer ' + t } : {} })
    .then(async (r) => { const j = await r.json().catch(() => null); return r.ok ? j : r.status === 401 && j && j.error === 'missing or wrong token' ? { proto: 3, auth: true } : null; })
    .catch(() => null).then((j) => { C.served = !!(j && j.proto); if (C.served && !C.linked) setRelay(base, 'served'); if (j) authSaw(base, j.auth ? 401 : 200, t); render(); return C.served; });
  return C.detecting;
}
function listRooms() {
  if (!C.relay) return;
  const t = tokenFor(C.relay);
  fetch(C.relay + '/api/rooms', { cache: 'no-store', headers: t ? { Authorization: 'Bearer ' + t } : {} }).then(async (r) => { const j = await r.json().catch(() => null); authSaw(C.relay, r.status, t, j); }, () => {});
}
const $ = (q) => DLG.el.querySelector(q);
function dialog(open) {
  DLG.el = DLG.el || document.getElementById('shared'); DLG.open = open; DLG.el.hidden = !open;
  if (!open) return;
  if (!DLG.bound) bindDialog();
  detect().then(() => { if (!C.code) listRooms(); render(); });
  render();
  setTimeout(() => { const f = $(C.relay ? '[data-sh="close"]' : homeOffer() ? '#shHome' : '#shPass'); if (f) f.focus(); }, 50);
}
function bindDialog() {
  DLG.bound = true;
  DLG.el.addEventListener('click', (ev) => {
    const b = ev.target.closest('[data-sh]'); if (!b) return;
    const act = b.dataset.sh;
    if (act === 'pass') { const f = $('#shPass'); if (f && f.value.trim()) authTry(f.value); }
    else if (act === 'forget') authForget();
    else if (act === 'home') { const f = $('#shHome'); if (f && f.value.trim()) homeTry(f.value); }
    render();
  });
  $('#shPass').addEventListener('keydown', (ev) => { if (ev.key === 'Enter' && ev.target.value.trim()) authTry(ev.target.value); });
  $('#shHome').addEventListener('keydown', (ev) => { if (ev.key === 'Enter' && ev.target.value.trim()) homeTry(ev.target.value); });
}
function render() {
  if (!DLG.open || !DLG.el) return;
  const kept = !!(C.relay && tokens()[originOf(C.relay)]);
  $('.sh-pass').hidden = !authAsk(); $('.sh-passnote').textContent = AUTH.state;
  const ho = homeOffer(); $('.sh-home').hidden = !ho || !!C.code || authAsk(); $('.sh-homenote').textContent = HOME.state;
  $('[data-sh="forget"]').hidden = !kept;
}
const hp = new URLSearchParams(location.hash.slice(1));
if (hp.get('relay')) setRelay(hp.get('relay'), 'link');
document.getElementById('btnShared').addEventListener('click', () => dialog(true));
const HOST = { shell: { n: 331 }, curKey: '', session: null, mode: '', collab: {
  get relay() { return C.relay; }, get code() { return C.code; }, get status() { return C.status; }, get name() { return 'Pixel'; }, get via() { return ''; }, get endWhy() { return ''; },
  joins: () => ({ n: 0, code: '', how: '' }), guide: () => null, staff: () => null, dialog,
  auth: () => ({ state: AUTH.state, at: AUTH.at, kept: !!(C.relay && tokens()[originOf(C.relay)]), waiting: C.status === 'auth', create: false, home: HOME.state, offer: homeOffer() }),
  authTry: (t) => authTry(t), authForget: () => authForget(), internals: () => C,
  relaySaw: (b, st, sent, j) => authSaw(norm(b), +st, typeof sent === 'string' ? sent : '', j || null) } };
</script>`;
// The stand-in relay that wants a password (relay/api/rooms.mjs's /api/ping and /api/rooms as far as the page and the laptop use
// them, with CORS for the pages of the other origin): right (200 { now, proto }), wrong (401 'missing or wrong token'), none
// (401, never counted), limit (429 'too many failed attempts, wait a minute' after PWR.max wrong ones, or PWR.limit). Its own
// page at / (a relay serving the app: it asks). PWR.pageWrong: the pages' tries (Chromium's) refused as wrong though right;
// PWR.pageLimit, PWR.pageAway (their connection dropped), PWR.laptopAway (this computer's, Node's, dropped), PWR.pageSlow (ms: the
// pages' calls with a password answered that much later). Each request kept by method, path and the outcome only (never a
// header's value)
const PWR = { pw: 'relay-pw-' + crypto.randomBytes(9).toString('hex'), max: 20, fails: 0, limit: false, pageWrong: false, pageLimit: false, pageAway: false, laptopAway: false, pageSlow: 0, log: [], rooms: [] };
const pwSrv = http.createServer(async (req, res) => {
  const u = new URL(req.url, 'http://x'), page = /Chrome/.test(String(req.headers['user-agent'] || ''));
  const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'Authorization', 'Access-Control-Allow-Methods': 'GET', 'Cache-Control': 'no-store' };
  const json = (code, o) => { res.writeHead(code, Object.assign({ 'Content-Type': 'application/json' }, cors)); res.end(JSON.stringify(o)); };
  if (req.method === 'OPTIONS') { res.writeHead(204, cors); res.end(); return; }
  if (u.pathname === '/') { PWR.log.push({ m: req.method, url: req.url, page, how: 'page' }); res.writeHead(200, { 'Content-Type': 'text/html' }); res.end(PWPAGE.replace('__HOME__', "''")); return; }
  if (!/^\/api\/(ping|rooms)$/.test(u.pathname)) { res.writeHead(404); res.end(); return; }
  if ((page && PWR.pageAway) || (!page && PWR.laptopAway)) { PWR.log.push({ m: req.method, url: req.url, page, how: 'dropped' }); req.socket.destroy(); return; }
  const given = (/^Bearer\s+(.+)$/i.exec(String(req.headers.authorization || '')) || [])[1] || '';
  if (page && given && PWR.pageSlow) await sleep(PWR.pageSlow);
  const L = (how) => PWR.log.push({ m: req.method, url: req.url, page, how });
  if (PWR.limit || PWR.fails >= PWR.max || (page && PWR.pageLimit && given)) { L('limit'); return json(429, { error: 'too many failed attempts, wait a minute' }); }
  if (given !== PWR.pw || (page && PWR.pageWrong)) { if (given) PWR.fails++; L(given ? 'wrong' : 'none'); return json(401, { error: 'missing or wrong token' }); }
  L('right');
  // (EV kit, SPEC 42.15: POST /api/rooms makes a room, as relay/api/rooms.mjs's createRoom: 201 { code }; its body kept)
  if (u.pathname === '/api/rooms' && req.method === 'POST') {
    let b = '';
    for await (const c of req) b += c;
    const code = Array.from({ length: 3 }, () => String.fromCharCode(65 + crypto.randomInt(26))).join('');
    PWR.rooms.push({ code, body: b, type: String(req.headers['content-type'] || '') });
    return json(201, { code });
  }
  return u.pathname === '/api/ping' ? json(200, { now: Date.now(), proto: 3, net: 'n1' }) : json(200, []);
});
await new Promise((r) => pwSrv.listen(0, '127.0.0.1', r));
const PWB = 'http://127.0.0.1:' + pwSrv.address().port;

const api = async (p, json) => {
  const r = await fetch(BASE + p, { method: json ? 'POST' : 'GET', headers: { Authorization: 'Bearer ' + TOKEN, 'Content-Type': 'application/json' }, body: json ? JSON.stringify(json) : undefined });
  return r.status === 204 ? null : r.json();
};

// ---------- the stand-in browser ----------
const freePort = () => new Promise((res) => { const s = http.createServer(); s.listen(0, '127.0.0.1', () => { const { port } = s.address(); s.close(() => res(port)); }); });
let pw;
try { pw = await import(process.env.PLAYWRIGHT_MODULE ? pathToFileURL(process.env.PLAYWRIGHT_MODULE).href : 'playwright'); }
catch { pw = await import(pathToFileURL('/opt/node-tools/node_modules/playwright/index.mjs').href); }
const DT = await freePort();
const browser = await pw.chromium.launch({ headless: true, args: ['--remote-debugging-port=' + DT] });
const ctx = await browser.newContext({ viewport: { width: 800, height: 600 } });
const page = await ctx.newPage();
await page.goto('about:blank');

// ---------- running the helper ----------
// (outputs: each run's whole output as it ends; SPAWNED: every run as it starts, its output so far, so the secrecy proof also reads
// a run still going or cut off: EV review of fleet password)
const outputs = [], SPAWNED = [];
function helper(args, env = {}, ms = 60000) {
  const ch = spawn(process.execPath, [HELPER, '--adb', ADB, '--relay', BASE].concat(args), {
    env: Object.assign({}, process.env, CENV, { NOTES_TOKEN: TOKEN, SHIM_DIR: RUN, SHIM_DEVTOOLS: String(DT), SHIM_DEVICES: 'one', SHIM_LOG_SEC: '120' }, env),
    stdio: ['ignore', 'pipe', 'pipe'] });
  const run = { ch, out: '', code: null };
  SPAWNED.push(run);
  ch.stdout.on('data', (d) => { run.out += d; });
  ch.stderr.on('data', (d) => { run.out += d; });
  const timer = setTimeout(() => { try { ch.kill('SIGINT'); } catch {} }, ms);
  run.done = new Promise((r) => ch.on('exit', (code) => { clearTimeout(timer); run.code = code; outputs.push(run.out); r(run); }));
  return run;
}
const until = async (fn, ms, step = 200) => { const end = Date.now() + ms; while (Date.now() < end) { if (await fn()) return true; await sleep(step); } return false; };
const pressOf = () => page.evaluate(() => window.HOST && window.HOST.bench.state().press).catch(() => null);
const site = (m) => BASE + '/' + m + '/';

// ---------- the four stand-in headsets of the fleet rounds (L3; EV's open, setup, ready, console and mirror) ----------
// Each headset's page its own Playwright page with a DevTools stand-in of its own (a proxy listing that page alone), its
// serial number's port in SHIM_DEVTOOLS_MAP; fleet(args) runs fleet.mjs against the stand-in adb with the test's home
const FL = { q3a: '2G0YC1ZF8B0123', q3b: '2G0YC1ZF8B0456', q2a: '1WMHH81A2B0001', q2b: '1WMHH81A2B0002' };
// (EV, SPEC 42.11: own, each headset's page in a browser context of its own, so each keeps its own storage as a headset does)
async function fleetFix({ own = false } = {}) {
  const FNET = path.join(RUN, 'fleet-net.json'), FSHOTS = path.join(RUN, 'fleet-shots.jsonl'), FSITE = BASE + '/fl/';
  const setFleet = (o) => fs.writeFileSync(FNET, JSON.stringify(o));
  const readCfg = () => { try { return JSON.parse(fs.readFileSync(CFG, 'utf8')); } catch { return {}; } };
  const fctx = await browser.newContext({ viewport: { width: 800, height: 600 } }), ctxs = [];
  const fpages = {}, proxies = [], MAP = {};
  // (EV review of the second fix round: each page's DevTools connections through its proxy, so a check can drop them as a
  // browser may when a session starts)
  const SOCKS = {};
  const drop = (n) => { const k = SOCKS[n].size; for (const [a, b] of SOCKS[n]) { a.destroy(); b.destroy(); } SOCKS[n].clear(); return k; };
  for (const n of Object.keys(FL)) {
    SOCKS[n] = new Set();
    const c = own ? await browser.newContext({ viewport: { width: 800, height: 600 } }) : fctx;
    if (own) ctxs.push(c);
    const p = await c.newPage();
    await p.addInitScript((dev) => { window.__dev = dev; }, n);
    const cs = await c.newCDPSession(p);
    const id = (await cs.send('Target.getTargetInfo')).targetInfo.targetId;
    await cs.detach();
    const srv = http.createServer(async (req, res) => {
      try {
        let j = await (await fetch('http://127.0.0.1:' + DT + req.url)).json();
        if (/^\/json(\/list)?\/?$/.test(req.url)) j = j.filter((t) => t.id === id);
        if (req.url.startsWith('/json/version')) j['Android-Package'] = 'com.oculus.browser';
        res.writeHead(200, { 'Content-Type': 'application/json' }); res.end(JSON.stringify(j));
      } catch { res.writeHead(502); res.end(); }
    });
    srv.on('upgrade', (req, sock, head) => {
      if (!req.url.endsWith('/' + id)) { sock.destroy(); return; }
      const up = net.connect(DT, '127.0.0.1', () => {
        up.write(req.method + ' ' + req.url + ' HTTP/1.1\r\n' + Object.entries(req.headers).map(([k, v]) => k + ': ' + v).join('\r\n') + '\r\n\r\n');
        if (head && head.length) up.write(head);
        up.pipe(sock); sock.pipe(up);
      });
      up.on('error', () => sock.destroy()); sock.on('error', () => up.destroy());
      const pair = [sock, up]; SOCKS[n].add(pair); sock.on('close', () => SOCKS[n].delete(pair));
    });
    await new Promise((r) => srv.listen(0, '127.0.0.1', r));
    proxies.push(srv); MAP[FL[n]] = srv.address().port; fpages[n] = p;
    await p.goto(FSITE + '#s=ABC&inar');
  }
  const fenv = { SHIM_DEVICES: 'fleet', SHIM_DEVTOOLS_MAP: JSON.stringify(MAP) };
  // (input: text written to its stdin, then closed; or [[ms, text], ...] each written at its time, [ms, null] closing it; else stdin ignored)
  const fleet = (args, env = {}, ms = 90000, input = null) => {
    // (EV, SPEC 42.11: a check that names --site keeps its own)
    const ch = spawn(process.execPath, [HELPER, 'fleet'].concat(args, ['--adb', ADB], args.includes('--site') ? [] : ['--site', FSITE], ['--bench-site', FSITE]), {
      env: Object.assign({}, process.env, CENV, { NOTES_TOKEN: TOKEN, NOTES_RELAY: '', SHIM_DIR: RUN, SHIM_LOG_SEC: '120' }, fenv, env), stdio: [input == null ? 'ignore' : 'pipe', 'pipe', 'pipe'] });
    const run = { ch, out: '', so: '', code: null };
    SPAWNED.push(run);
    ch.stdout.on('data', (d) => { run.out += d; run.so += d; });
    ch.stderr.on('data', (d) => { run.out += d; });
    if (Array.isArray(input)) { ch.stdin.on('error', () => {}); for (const [t, x] of input) setTimeout(() => { try { if (x == null) ch.stdin.end(); else ch.stdin.write(x); } catch {} }, t); }
    else if (input != null) { ch.stdin.on('error', () => {}); ch.stdin.end(input); }
    const timer = setTimeout(() => { try { ch.kill('SIGINT'); } catch {} }, ms);
    run.done = new Promise((r) => ch.on('exit', (code) => { clearTimeout(timer); run.code = code; outputs.push(run.out); r(run); }));
    return run;
  };
  // (the four named and reachable as the fleet round leaves them, for a round run alone: tcpip on 5555, q2b paired; no hold)
  const named = () => {
    fs.mkdirSync(path.dirname(CFG), { recursive: true });
    fs.writeFileSync(path.join(RUN, 'fleet-state.json'), JSON.stringify({ tcpip: { [FL.q3a]: 5555, [FL.q3b]: 5555, [FL.q2a]: 5555 }, paired: [FL.q2b], connected: [], woken: [], care: {} }));
    const at = '2026-12-08T10:00:00.000Z';
    fs.writeFileSync(CFG, JSON.stringify({ fleet: { q3a: { addr: '192.168.1.31:5555', serial: FL.q3a, model: 'Quest 3', how: 'tcpip', at }, q3b: { addr: '192.168.1.32:5555', serial: FL.q3b, model: 'Quest 3', how: 'tcpip', at },
      q2a: { addr: '192.168.1.33:5555', serial: FL.q2a, model: 'Quest 2', how: 'tcpip', at }, q2b: { addr: '192.168.1.34:37123', serial: FL.q2b, model: 'Quest 2', how: 'pair', at } } }, null, 2));
    setFleet({});
  };
  const close = async () => { await fctx.close().catch(() => {}); for (const c of ctxs) await c.close().catch(() => {}); for (const s of proxies) { s.closeAllConnections(); s.close(); } };
  return { FL, FNET, FSHOTS, FSITE, setFleet, readCfg, fctx, fpages, proxies, MAP, fleet, named, close, drop };
}

try {
  if (want('parse')) {
    console.log('Parsing (no device)');
    // (EV look, wifi-password pw-4, pw-8) the venue network's name compared as the headset reports it; the password's length in bytes
    ok(ssidSame('Venue Hall', 'Venue Hall') && ssidSame('Caf\u0065\u0301', 'Caf\u00e9') && ssidSame('0x' + Buffer.from('Café', 'utf8').toString('hex'), 'Café') && ssidSame('"Venue"', 'Venue') &&
      !ssidSame('Venue Hall 2', 'Venue Hall') && !ssidSame('', '') && !ssidSame('0x4142', 'Venue') && pwWhy('12345678') === '' && /8 to 63 bytes \(this one is 7\)/.test(pwWhy('1234567')) &&
      /8 to 63 bytes \(this one is 64\)/.test(pwWhy('é'.repeat(32))) && pwWhy('x'.repeat(63)) === '' && /64-digit hex key/.test(pwWhy('0f'.repeat(32))),
      'the venue network compared after Unicode\'s normal form and from hex; a WPA password counted in bytes (8 to 63), a 64-digit hex key said not taken (pw-4, pw-8)');
    // (L3 fix round: an mDNS entry matched to a remembered serial by its whole instance name, so a serial that itself ends in
    // - and six letters or digits is found, though parseMdns's cut takes it for a shorter one)
    const md = parseMdns('List of discovered mdns services\nadb-2G0YC1ZF8B0123-AbCdEf\t_adb-tls-connect._tcp\t192.168.1.31:37000\nadb-QX-123456\t_adb._tcp\t192.168.1.40:5555\nadb-QX-123456-xY9z0Q\t_adb-tls-connect._tcp\t192.168.1.41:40001\n');
    ok(md.length === 3 && mdnsHas(md[0], '2G0YC1ZF8B0123') && !mdnsHas(md[0], '2G0YC1ZF8B012') && mdnsHas(md[1], 'QX-123456') && md[1].serial !== 'QX-123456' && mdnsHas(md[2], 'QX-123456') && !mdnsHas(md[2], 'QX') && !mdnsHas(md[0], ''),
      'mDNS: an instance matched to a serial by its whole name (adb-<serial>, or with -<6>), a serial ending in -<6> never cut short', JSON.stringify(md));
    const a = parseLine('  1795850001.250  1234  1290 I VrApi   : FPS=72/72,Prd=45ms,Stale=1,CPU4/GPU=4/3,2419/525MHz,Free=1520MB,Temp=36.5C/0.0C,LCnt=1(DR72,LM0),GPU%=0.88,CPU%=0.41(W0.45)');
    ok(a && a.t === 1795850001250 && a.fps === 72 && a.stale === 1 && a.cpuLvl === 4 && a.gpuLvl === 3 && a.cpuPct === 0.41 && a.gpuPct === 0.88 && a.tempC === 36.5 && a.freeMB === 1520, 'a recent VrApi line is read', JSON.stringify(a));
    const b = parseLine('1795850002.000  10  11 I VrApi   : FPS=60,Prd=38ms,Stale=2,CPU/GPU=3/2,1478/490MHz,Temp=34.0C/0.0C');
    ok(b && b.fps === 60 && b.cpuLvl === 3 && b.gpuLvl === 2 && b.cpuPct === null, 'an older VrApi line (no loads) is read', JSON.stringify(b));
    const c = parseLine('1795850003.000 10 11 I VrApi: FPS=90/90,Stale=0,CPU4/GPU=2/2,Temp=33.5C,GPU%=62,NewField=7');
    ok(c && c.gpuPct === 0.62 && c.f.NewField === '7', 'a line with a percentage and an unknown field keeps the field', JSON.stringify(c));
    ok(splitFields('a=1,b=2(x,y),c=3,loose').b === '2(x,y)' && splitFields('a=1,b=2(x,y),c=3,loose').c === '3,loose', 'fields split around brackets');
    let threw = false, bad = 0;
    const junk = ['', 'VrApi : FPS=', '1795850003.000 10 11 I VrApi : FPS=abc', 'VrApi FPS=72 garbled', '\u0000￿', '1795850003 x y I VrApi : FPS=72', '9'.repeat(5000) + ' VrApi FPS=', null, undefined, 42, '1795850003.000 10 11 I VrApi : Some other message'];
    for (let i = 0; i < 300; i++) junk.push(crypto.randomBytes(1 + (i % 90)).toString(i % 2 ? 'latin1' : 'base64') + (i % 3 ? ' VrApi : FPS=' : ''));
    for (const j of junk) { try { const r = parseLine(j); if (r && r.bad) bad++; } catch { threw = true; } }
    ok(!threw && bad >= 3, 'malformed lines never throw and are counted as unreadable (' + bad + ')');
    ok(parseLine('1795850003.000 10 11 I OtherTag: FPS=72') === null && parseLine('1795850003.000 10 11 I VrApi : layer submitted') === null, 'other tags and other VrApi messages are not statistics');
    const rows = [a, b, c].filter(Boolean);
    const s = summarise(rows);
    ok(s.n === 3 && s.fpsMin === 60 && s.stale === 3 && s.cpuLvl === 4 && s.tempC === 36.5, 'a stretch is summed up', JSON.stringify(s));
    const v = vrapiFor(rows, [1795850002500], 1795850001000, 1795850002600, [{ i: 0, t0: 1795850001000, t1: 1795850001500 }, { i: 1, t0: 0, t1: 0 }]);
    ok(v.vrapi && v.vrapi.n === 2 && v.vrapi.per.length === 1 && v.vrapi.per[0].n === 1 && /1 unreadable/.test(v.notes) && v.vrapi.cols.length === v.vrapi.rows[0].length, "the job's seconds and one entry a step", JSON.stringify(v));
    ok(vrapiFor(rows, [], 1, 2, []).vrapi === null, 'no lines in the window: vrapi null and a note');
    ok(parseDevices('List of devices attached\nABC\tunauthorized usb:1 transport_id:2\n').map((d) => d.state).join() === 'unauthorized', 'adb devices -l is read');
    const pp = pressPoint({ left: 140, top: 160, width: 220, height: 90, vw: 800, vh: 600, scale: 2, ox: 100, oy: 100, w: 400, h: 300 });
    ok(pp.x === 250 && pp.y === 205 && pp.alt.x === 300 && pp.alt.y === 210 && /zoomed in 200 %/.test(pp.zoom), 'a pinch-zoomed page: the press at the layout\'s place, the visual viewport\'s as the other try', JSON.stringify(pp));
    ok(/out of view/.test(pressPoint({ left: 140, top: 700, width: 220, height: 90, vw: 800, vh: 600, scale: 1, ox: 0, oy: 0, w: 800, h: 600 }).why || ''), 'a button below the window: out of view, no press');
    ok(parseSockets('0: 1 @webview_devtools_remote_12\n0: 1 @chrome_devtools_remote\n0: 1 /dev/x').join() === 'chrome_devtools_remote,webview_devtools_remote_12', "the browser's DevTools socket comes first");
    const b1 = parseBattery('Current Battery Service state:\n  AC powered: true\n  USB powered: false\n  status: 2\n  health: 2\n  level: 64\n  scale: 100\n  temperature: 338\n');
    const b2 = parseBattery('  AC powered: false\n  USB powered: true\n  status: 3\n  level: 22\n  temperature: 301\n');
    ok(b1 && b1.level === 64 && b1.charging && b1.plugged === 'AC' && b1.tempC === 33.8 && b2 && !b2.charging && b2.plugged === 'USB' && /on USB power but not charging/.test(batteryText(b2)) && parseBattery('nothing') === null,
      'dumpsys battery: level, charging, the power source and the temperature', JSON.stringify([b1, b2]));
    ok(parseWifiIp('35: wlan0: <UP>\n    inet 10.0.0.7/24 brd 10.0.0.255 scope global wlan0') === '10.0.0.7' && parseWifiIp('192.168.1.0/24 dev wlan0 proto kernel scope link src 192.168.1.40\n') === '192.168.1.40' &&
      parseWifiIp('10.1.2.3\n') === '10.1.2.3' && parseWifiIp('35: wlan0: <NO-CARRIER>') === '' && parseWifiIp('    inet 169.254.3.4/16') === '' && parseWifiIp('') === '', "the headset's Wi-Fi address from ip addr, ip route or getprop; none when it has none");
    ok(configFile({}, 'darwin', '/Users/o') === path.join('/Users/o', '.config', 'airportnetworks-bench', 'adb.json') && configFile({ XDG_CONFIG_HOME: '/x/c' }, 'linux', '/h') === path.join('/x/c', 'airportnetworks-bench', 'adb.json') &&
      configFile({ APPDATA: 'C:/U/o/AppData/Roaming' }, 'win32', 'C:/U/o').startsWith('C:/U/o/AppData/Roaming') && !configFile({}, 'linux', '/h').startsWith(path.resolve(HERE, '..', '..', '..')), "the remembered address lives in the user's own config place, outside the repository");
    {
      // (L5 fix round: a file there that does not read is told from a missing one, so no writer puts a near-empty file over it)
      const cd = path.join(RUN, 'cfgread'), cf = path.join(cd, 'adb.json');
      fs.mkdirSync(cd, { recursive: true });
      const r0 = cfgRead(cf);
      fs.writeFileSync(cf, '{"fleet": {"q3a": {"addr": "192.168.1.31:5555"'); const r1 = cfgRead(cf);
      fs.writeFileSync(cf, '[1, 2]'); const r2 = cfgRead(cf);
      fs.writeFileSync(cf, '{"addr": "192.168.1.31:5555"}'); const r3 = cfgRead(cf);
      ok(r0.bad === '' && !Object.keys(r0.c).length && r1.bad === 'not JSON' && r2.bad === 'not an object' && r3.bad === '' && r3.c.addr === '192.168.1.31:5555',
        "adb.json's read: missing (nothing to keep), cut off or not an object (kept: never written over), whole", JSON.stringify([r0, r1, r2, r3]));
    }
    ok(isNet('192.168.1.23:5555') && isNet('adb-2G0YC1ZF8B0123-AbCd._adb-tls-connect._tcp') && !isNet('2G0YC1ZF8B0123') && !isNet('emulator-5554'), 'a Wi-Fi device is told from a cable one by its name');
    // (SPEC 26.4, 26.5: a phone's power, thermal status and rows)
    const pa = parsePower('Power Manager State:\n  mWakefulness=Asleep\n\nDisplay Power: state=OFF\n'), pb = parsePower('  mWakefulness=Awake\nDisplay Power: state=ON\n');
    ok(pa && pa.asleep && pb && !pb.asleep && parsePower('  mWakefulness=Dozing\n').asleep && parsePower('nothing') === null, 'dumpsys power: asleep, dozing and awake told apart', JSON.stringify([pa, pb]));
    ok(parseThermal('IsStatusOverride: false\nThermal Status: 3\nCached temperatures:\n') === 3 && parseThermal('Thermal Status: x') === null && parseThermal('') === null, 'dumpsys thermalservice: its Thermal Status');
    const rowsP = [[1000, 80, 31.5, 0], [6000, 80, 33, 2], [11000, 79, 36.2, 1], [99000, 70, 40, 6]];
    const ph = phoneFor(rowsP, 500, 12000);
    ok(ph.vrapi === null && ph.phone && ph.phone.n === 3 && ph.phone.cols.join() === PHONE_COLS.join() && ph.phone.all.tempC0 === 31.5 && ph.phone.all.tempC1 === 36.2 && ph.phone.all.thermalMax === 2 && ph.phone.all.level0 === 80 && ph.phone.all.level1 === 79 && /3 rows/.test(ph.notes),
      "a phone's rows for a job's seconds: vrapi null, start and end, the thermal status at most", JSON.stringify(ph));
    ok(phoneFor(rowsP, 20000, 30000).phone === null, 'no rows in the window: phone null and a note');
    // (SPEC 27.2: only Chromium's own names leave the computer; busy time summed, frames counted)
    const R = traceReducer();
    R.feed([{ ph: 'M', name: 'process_name', pid: 1, args: { name: 'Renderer' } }, { ph: 'M', name: 'thread_name', pid: 1, tid: 2, args: { name: 'CrRendererMain' } },
      { ph: 'M', name: 'process_name', pid: 3, args: { name: 'https://secret.example/ page' } }, { ph: 'M', name: 'thread_name', pid: 3, tid: 4, args: { name: 'MyOwnThread-' + MARK } },
      { ph: 'X', name: 'RunTask', cat: 'devtools.timeline', pid: 1, tid: 2, ts: 1000, dur: 10000 }, { ph: 'X', name: 'FireAnimationFrame', cat: 'devtools.timeline', pid: 1, tid: 2, ts: 2000, dur: 4000, args: { data: { url: 'https://secret.example/' } } },
      { ph: 'X', name: MARK, cat: 'blink.user_timing', pid: 1, tid: 2, ts: 3000, dur: 1000 }, { ph: 'B', name: 'MajorGC', cat: 'v8', pid: 1, tid: 2, ts: 20000 }, { ph: 'E', pid: 1, tid: 2, ts: 22000 },
      { ph: 'X', name: 'FireAnimationFrame', pid: 1, tid: 2, ts: 30000, dur: 6000 }, { ph: 'X', name: 'Whatever', pid: 3, tid: 4, ts: 0, dur: 5000 }]);
    const tb = R.table(100), tbs = JSON.stringify(tb), rm = tb.threads.find((t) => t.name === 'CrRendererMain');
    ok(rm && rm.proc === 'Renderer' && rm.busyMs === 18 && rm.pct === 18 && tb.frame.raf === 2 && tb.frame.rafMs === 5 && tb.frame.gcMs === 2 && tb.frame.gpuMainMs === null && rm.top.some((x) => x[0] === 'other' && x[2] === 1) &&
      tb.threads.some((t) => t.name === 'other' && t.proc === 'other') && !tbs.includes(MARK) && !tbs.includes('secret.example') && /CrGpuMain/.test(tb.notes.join()),
      "a trace reduced: busy time (its top-level events), animation frames, GC, a page's own names and arguments never kept (other)", tbs);
    ok(tb.frame.kind === 'animation' && tb.frame.xr === 0, 'a page outside a session: its animation frames counted (kind animation)', JSON.stringify(tb.frame));
    // (an immersive session: no animation frames, the XR frame provider's instead, as on the Quest)
    const RX = traceReducer();
    RX.feed([{ ph: 'M', name: 'thread_name', pid: 1, tid: 2, args: { name: 'CrRendererMain' } }, { ph: 'M', name: 'process_name', pid: 1, args: { name: 'Renderer' } },
      ...[0, 1, 2, 3].map((k) => ({ ph: 'X', name: 'XRFrameProvider::ProcessScheduledFrame', pid: 1, tid: 2, ts: k * 8000, dur: 2000 + k * 1000 }))]);
    const fx = RX.table(40).frame;
    ok(fx.kind === 'xr' && fx.raf === 4 && fx.anim === 0 && fx.xr === 4 && fx.rafMs === 3.5, 'an immersive session: the XR frame provider\'s frames counted (kind xr)', JSON.stringify(fx));
    // (many separate tasks on one thread: joined rarely, the old ones summed, so it stays quick and the busy time exact)
    const R2 = traceReducer(), N2 = 80000, ts2 = Date.now();
    for (let i = 0; i < N2; i += 1000) R2.feed(Array.from({ length: 1000 }, (_, k) => ({ ph: 'X', name: 'RunTask', pid: 9, tid: 9, ts: (i + k) * 200, dur: 50 })));
    R2.feed([{ ph: 'X', name: 'RunTask', pid: 9, tid: 9, ts: (N2 - 10) * 200, dur: 400 }]);   // (a late one over its neighbours: counted once)
    const t2 = R2.table(N2 * 0.2), ms2 = Date.now() - ts2;
    ok(t2.threads[0] && t2.threads[0].busyMs === 4000.3 && ms2 < 5000, '80,000 separate tasks on a thread reduced in ' + ms2 + ' ms, busy time exact', JSON.stringify(t2.threads[0]));
    // (self times, script and script a frame: the Quest's second trace had script outside the XR frame event, names summed
    // inclusive past the thread's busy time, and the busy share called script)
    {
      const X = (name, ts, dur, tid = 2, pid = 1) => ({ ph: 'X', name, pid, tid, ts, dur });
      // frame k at b = 10 ms k: a task [b, b+0.5] holding the XR frame event [b+0.05, b+0.15]; the story's task [b+1, b+4]
      // (a begin/end pair in frame 1) holding FunctionCall and v8.callFunction on the same 2 ms [b+1.1, b+3.1] (script
      // counted once), with a MinorGC pair [b+1.5, b+1.7] in it; frame 2 also a TimerFire [b+5, b+6] with a FunctionCall
      // [b+5.1, b+5.9] in it. Fed out of order (frame 3 first).
      const frame = (k) => {
        const b = k * 10000, L = [X('RunTask', b, 500), X('XRFrameProvider::ProcessScheduledFrame', b + 50, 100)];
        L.push(k === 1 ? { ph: 'B', name: 'RunTask', pid: 1, tid: 2, ts: b + 1000 } : X('RunTask', b + 1000, 3000));
        L.push(X('FunctionCall', b + 1100, 2000), X('v8.callFunction', b + 1100, 2000), { ph: 'B', name: 'MinorGC', pid: 1, tid: 2, ts: b + 1500 }, { ph: 'E', pid: 1, tid: 2, ts: b + 1700 });
        if (k === 1) L.push({ ph: 'E', pid: 1, tid: 2, ts: b + 4000 });
        if (k === 2) L.push(X('TimerFire', b + 5000, 1000), X('FunctionCall', b + 5100, 800));
        return L;
      };
      const RS = traceReducer();
      RS.feed([{ ph: 'M', name: 'thread_name', pid: 1, tid: 2, args: { name: 'CrRendererMain' } }, { ph: 'M', name: 'process_name', pid: 1, args: { name: 'Renderer' } },
        { ph: 'M', name: 'thread_name', pid: 5, tid: 6, args: { name: 'DedicatedWorker thread' } }, { ph: 'M', name: 'process_name', pid: 5, args: { name: 'Renderer' } }]);
      RS.feed(frame(3)); RS.feed([...frame(0), ...frame(1)]); RS.feed(frame(2));
      // a frame-less thread: a task [0, 1] holding EvaluateScript [0.1, 0.9] holding v8.compile [0.2, 0.3], and a Layout
      // [0.9, 1.2] that overruns the task (counted to its end, 0.1)
      RS.feed([X('RunTask', 0, 1000, 6, 5), X('EvaluateScript', 100, 800, 6, 5), X('v8.compile', 200, 100, 6, 5), X('Layout', 900, 300, 6, 5)]);
      const ts = RS.table(40), m = ts.threads.find((t) => t.name === 'CrRendererMain'), wk = ts.threads.find((t) => t.name === 'DedicatedWorker thread'), F = ts.frame;
      const self = (t) => Object.fromEntries(t.top.map((x) => [x[0], [x[1], x[2]]])), sum = (t) => Math.round(t.top.reduce((a, x) => a + x[1], 0) * 10) / 10;
      // (by hand: a frame's tasks 0.5 + 3 ms busy, frame 2 also 1 ms: 15 ms; self: RunTask 4 x (0.4 + 1) = 5.6 (8),
      // v8.callFunction 4 x 1.8 = 7.2, FunctionCall 0 x 4 + 0.8 = 0.8 (5), MinorGC 0.8, the XR event 0.4, TimerFire 0.2)
      const sm = self(m);
      ok(ts.self === true && m.busyMs === 15 && m.pct === 37.5 && sum(m) === 15 && String(sm.RunTask) === '5.6,8' && String(sm['v8.callFunction']) === '7.2,4' && String(sm.FunctionCall) === '0.8,5' &&
        String(sm.MinorGC) === '0.8,4' && String(sm['XRFrameProvider::ProcessScheduledFrame']) === '0.4,4' && String(sm.TimerFire) === '0.2,1',
        'self times: a nested event\'s time taken from its parent, so the names add up to the busy time (begin/end pairs and out of order too)', JSON.stringify(m));
      ok(wk && wk.busyMs === 1 && wk.scriptMs === 0.8 && sum(wk) === 1 && String(self(wk).RunTask) === '0.1,1' && String(self(wk).EvaluateScript) === '0.7,1' && String(self(wk)['v8.compile']) === '0.1,1' && String(self(wk).Layout) === '0.1,1',
        'a frame-less thread: self times, script once (compile inside EvaluateScript), an overrun counted to its parent\'s end', JSON.stringify(wk));
      // (script 4 x 2 + 0.8 = 8.8 ms of 40: 22 %; frame k's interval runs from its XR event at b+0.05, so frame k+1's first
      // task (at b+10) is frame k's: intervals 0 and 1 hold 2 ms script and 3.5 busy, interval 2 2.8 and 4.5, the last (3)
      // left out: mean 2.27 and 3.83, p95 2.8 and 4.5, over the same three; the XR event itself 0.1 ms)
      ok(F.kind === 'xr' && F.raf === 4 && F.mainMs === 15 && F.mainPct === 37.5 && F.scriptMs === 8.8 && F.scriptPct === 22 && F.scriptFrameMs === 2.27 && F.busyFrameMs === 3.83 &&
        F.intervals === 3 && F.scriptFrameP95 === 2.8 && F.busyFrameP95 === 4.5 && F.gcMs === 0.8 && F.rafMs === 0.1,
        'script its own figure beside the busy share, and a frame\'s script and busy time over the XR frames, p95 by the frames\' intervals', JSON.stringify(F));
    }
    // (the review of the trace table: an overrun cut by every parent, a frame's mean and p95 over the same intervals, no
    // share past 100 %, a bad timestamp and late events said, script at one extent split the same however fed)
    {
      const M = [{ ph: 'M', name: 'thread_name', pid: 1, tid: 2, args: { name: 'CrRendererMain' } }], X = (name, ts, dur) => ({ ph: 'X', name, pid: 1, tid: 2, ts, dur });
      const one = (L, ms) => { const R = traceReducer(); for (let i = 0; i < L.length; i += 1000) R.feed(L.slice(i, i + 1000)); return R.table(ms); };
      let t = one([...M, X('RunTask', 0, 10000), X('Layout', 5000, 15000), X('FunctionCall', 6000, 13000)], 100), m = t.threads[0];
      ok(m.busyMs === 10 && m.top.reduce((a, x) => a + x[1], 0) === 10 && m.scriptMs === 4 && t.frame.scriptMs <= t.frame.mainMs,
        'a grandchild overrunning a parent its own parent cut: cut by the whole chain, the names add up to busy, script within it', JSON.stringify(t));
      const L = [...M, X('FunctionCall', 0, 1e6)];
      for (let k = 0; k < 100; k++) { const b = 1e6 + k * 10000; L.push(X('XRFrameProvider::ProcessScheduledFrame', b, 10), X('FunctionCall', b + 100, 1000)); }
      const F = one(L, 2000).frame;
      ok(F.scriptFrameMs === 1 && F.scriptFrameP95 === 1 && F.intervals === 99, 'a second of script before the first frame: a frame\'s mean and p95 over the same intervals (1 and 1, not 11 and 1)', JSON.stringify(F));
      t = one([...M, ...Array.from({ length: 1050 }, (_, k) => X('FunctionCall', k * 10000, 10000))], 10000);
      ok(t.threads[0].pct === 100 && t.frame.scriptPct === 100, 'events past the wait (tracing starts before it): shares of the events\' own stretch, never past 100 %', JSON.stringify(t.frame));
      const L4 = [...M]; for (let k = 0; k < 40000; k++) { L4.push(X('FunctionCall', k * 500, 400)); if (k === 20000) L4.push(X('RunTask', 1e11, 1)); }
      L4.splice(30000, 0, X('RunTask', 5000, 50));
      t = one(L4, 20000);
      ok(t.threads[0].busyMs === 16000 && t.notes.some((n) => /^1 event timed over 10 min past the rest ignored/.test(n)) && t.notes.some((n) => /^1 event came over 5 s behind the rest of their thread: 1 dropped/.test(n)),
        'a timestamp far ahead ignored (busy exact) and an event 5 s late dropped, each said in the notes', JSON.stringify(t.notes));
      const L8 = [...M]; for (let k = 0; k < 400; k++) { const p = [X('FunctionCall', k * 3500, 2000), X('v8.callFunction', k * 3500, 2000)]; if (k % 3) p.reverse(); L8.push(...p); }
      t = one(L8, 1400);
      ok(String(t.threads[0].top) === 'v8.callFunction,800,400,FunctionCall,0,400', 'FunctionCall and v8.callFunction at one extent: v8.callFunction the child however fed', JSON.stringify(t.threads[0].top));
    }
    // (discovery, the owner's decision of 1 December 2026: per thread the 12 largest unlisted names by self time, only those
    // safe to send: Chromium's identifier shape and every category one the helper asks for; the rest counted)
    {
      const S = (n, c) => traceSendable(n, c);
      ok(TRACE_UNLISTED === 12 && S('CommandBufferService:PutChanged', 'gpu') === 0 && S('Receive mojo message', 'devtools.timeline') === 0 && S('V8.GC_MC_MARK', 'v8') === 0 &&
        S('Graphics.Pipeline', 'viz') === 0 && S('ThreadControllerImpl::RunTask', 'devtools.timeline,v8') === 0 && S('BlinkGC.AtomicPhase', 'disabled-by-default-devtools.timeline.frame') === 0,
        "Chromium's own shapes are sendable: a single colon after an upper-case word, ::, spaces between words, dots before long words, several asked-for categories");
      const bad = { url: 'https://secret.example/x', host: 'stories.example.com', file: 'secret-file.js', fileMid: 'Load main.mjs now', scheme: 'javascript:alert', about: 'about:blank', upperScheme: 'HTTPS:x',
        long: 'A'.repeat(65), short: 'ab', digits: 'Account12345', twoSpaces: 'Two  Spaces', lead: ' Lead', trail: 'Trail ', digitFirst: '9Start', slash: 'a/b/c', at: 'me@example', quote: "it's", empty: '', notString: 42 };
      const badOut = Object.entries(bad).filter(([, n]) => S(n, 'devtools.timeline') !== 1).map(([k]) => k);
      ok(!badOut.length, 'not sendable by their name: a URL, a host, a file, a scheme, too long or short, a digit run of 5, two spaces, a leading digit, a slash (' + badOut.join() + ')');
      ok(S('ForeignName', 'blink.user_timing') === 2 && S('MixedName', 'devtools.timeline,blink.console') === 2 && S('MixedName', 'gpu,blink.user_timing') === 2 && S('NoCat', undefined) === 2 && S('NoCat', '') === 2 &&
        S('Bench', 'benchmark') === 2 && S('Other', 'gpu,somethingElse') === 2,
        'not sendable by their category: a page\'s own (marks, console labels), alone or beside an asked-for one; Chromium\'s internal ones alone; none');
      ok(S('CommandBuffer::Flush', 'gpu,toplevel.flow') === 0 && S('DirectRenderer::DrawFrame ProcessForOverlays', 'viz,benchmark') === 0 && S('Parallel scavenge started', 'devtools.timeline,disabled-by-default-v8.gc') === 0,
        "an asked-for category beside one of Chromium's internal ones (as headless Chromium's trace has them): sendable");
      ok(S('A'.repeat(64), 'gpu') === 0 && S('A'.repeat(64) + 'b', 'gpu') === 1 && S('Abc', 'gpu') === 0 && S('Run1234', 'gpu') === 0, '3 to 64 characters, a digit run of 4 kept');
      const X = (name, ts, dur, cat, tid = 2, pid = 1) => ({ ph: 'X', name, cat, pid, tid, ts, dur });
      const L = [{ ph: 'M', name: 'thread_name', pid: 1, tid: 2, args: { name: 'CrRendererMain' } }, { ph: 'M', name: 'process_name', pid: 1, args: { name: 'Renderer' } },
        { ph: 'M', name: 'thread_name', pid: 3, tid: 4, args: { name: 'CrGpuMain' } }, { ph: 'M', name: 'process_name', pid: 3, args: { name: 'GPU Process' } },
        X('RunTask', 0, 200000, 'devtools.timeline'),
        // (an unlisted name holding a listed one: its self time 4 ms, the FunctionCall's 6 ms taken out)
        X('Outer::Wrap', 1000, 10000, 'gpu'), X('FunctionCall', 3000, 6000, 'devtools.timeline'),
        X('Some Chromium Task', 140000, 3500, 'viz'),
        { ph: 'B', name: 'Paired::Event', cat: 'v8', pid: 1, tid: 2, ts: 170000 }, { ph: 'E', pid: 1, tid: 2, ts: 170500 },
        X('GpuOnly::Thing', 0, 2000, 'gpu', 4, 3)];
      // (14 sendable names, each twice, 0.2 ms to 2.8 ms in all)
      const LET = 'ABCDEFGHIJKLMN';
      for (let k = 0; k < 14; k++) for (const o of [0, 4000]) L.push(X('Unlisted::Name' + LET[k], 20000 + k * 8000 + o, (k + 1) * 100, 'gpu'));
      // (9 not sendable, 1 ms each: six by their name, three by their category)
      const unsafe = [[bad.url, 'devtools.timeline'], [bad.file, 'devtools.timeline'], ['Long' + 'x'.repeat(61) + MARK, 'v8'], [bad.digits, 'gpu'], [bad.scheme, 'viz'], [bad.twoSpaces, 'gpu'],
        ['ForeignCategoryName', 'blink.user_timing'], ['MixedCategoryName', 'devtools.timeline,blink.console'], ['NoCategoryName', undefined]];
      unsafe.forEach(([n, c], i) => L.push(X(n, 150000 + i * 2000, 1000, c)));
      L.push(X('Layout', 168000, 1000, 'devtools.timeline'));   // (a listed name: in top, never in unl)
      // (complete events fed in reverse, the begin/end pair in its order)
      const R = traceReducer(); R.feed([...L.filter((e) => e.ph !== 'B' && e.ph !== 'E').reverse(), ...L.filter((e) => e.ph === 'B' || e.ph === 'E')]);
      const tb = R.table(1000), tbs = JSON.stringify(tb), m = tb.threads.find((t) => t.name === 'CrRendererMain'), g = tb.threads.find((t) => t.name === 'CrGpuMain');
      const want = [['Outer::Wrap', 4, 1], ['Some Chromium Task', 3.5, 1], ...[13, 12, 11, 10, 9, 8, 7, 6, 5, 4].map((k) => ['Unlisted::Name' + LET[k], Math.round((k + 1) * 2) / 10, 2])];
      ok(m && JSON.stringify(m.unl) === JSON.stringify(want), 'the 12 largest sendable unlisted names by self time, ms and count (a name holding a listed one its own time only)', JSON.stringify(m && m.unl));
      ok(m && String(m.unlRest) === '5,2.5' && String(m.unsafe) === '9,9,3', 'the rest counted: 5 sendable names not named (2.5 ms, a begin/end pair among them), 9 not sendable (9 ms, 3 by their category)', JSON.stringify(m));
      const oth = m && m.top.find((x) => x[0] === 'other');
      ok(oth && oth[1] === 38 && oth[2] === 40 && m.busyMs === 200 && Math.round(m.top.reduce((a, x) => a + x[1], 0) * 10) / 10 === 200 && m.top.some((x) => x[0] === 'Layout') && !m.unl.some((x) => x[0] === 'Layout'),
        'other still sums every unlisted name (38 ms, 40 events), the names still add up to busy, a listed name only in top', JSON.stringify(m && m.top));
      ok(g && JSON.stringify(g.unl) === '[["GpuOnly::Thing",2,1]]' && !('unsafe' in g) && !('unlRest' in g) && !m.unl.some((x) => x[0] === 'GpuOnly::Thing'), 'per thread: the GPU main thread\'s unlisted name on its own row', JSON.stringify(g));
      const leaks = ['secret', MARK, 'javascript', '12345', 'ForeignCategoryName', 'MixedCategoryName', 'NoCategoryName', 'Two  Spaces', 'xxxxxxxx'].filter((s) => tbs.includes(s));
      ok(!leaks.length, 'nothing not sendable in the table: no URL, file, long, digit, scheme or foreign-category name (' + leaks.join() + ')', tbs.slice(0, 600));
      // (24 threads of 20 unlisted names of 64 characters: the table stays far inside 64 KB)
      const B = [];
      for (let th = 0; th < 30; th++) {
        B.push({ ph: 'M', name: 'thread_name', pid: 7, tid: 100 + th, args: { name: 'ThreadPoolForegroundWorker' } });
        for (let k = 0; k < 20; k++) B.push(X('W'.repeat(55) + '::Name' + LET[k % 14] + LET[th % 14] + LET[(k + th) % 14], k * 1000, 500, 'gpu', 100 + th, 7));
        for (let k = 0; k < 8; k++) B.push(X([...TRACE_NAMES][40 + k], 30000 + k * 1000, 500, 'devtools.timeline', 100 + th, 7));
      }
      const RB = traceReducer(); RB.feed(B);
      const tB = RB.table(100), nB = JSON.stringify(tB).length;
      ok(tB.threads.length === 24 && tB.threads.every((t) => t.unl.length === 12 && t.unl[0][0].length === 64) && nB < 64000, '24 rows of 12 unlisted names of 64 characters: ' + nB + ' bytes, within 64 KB');
    }
    // (the categories of 1 December 2026, SPEC 27.2: each asked-for one argued; blink recorded, never a reason to send)
    {
      const S = (n, c) => traceSendable(n, c), add = ['xr', 'toplevel', 'mojom', 'disabled-by-default-mojom', 'ipc', 'input', 'base', 'blink'];
      ok(add.every((c) => TRACE_CATS.includes(c)) && !['blink.user_timing', 'blink.console', 'disabled-by-default-toplevel.flow', 'toplevel.flow', 'cc', 'benchmark'].some((c) => TRACE_CATS.includes(c)) &&
        [...TRACE_RECORD_ONLY].join() === 'blink', 'the categories asked for: the eight new ones, none of a page\'s own, none refused; blink alone recorded only', TRACE_CATS.join());
      const yes = { xr: 'XRSession::SomeFrameStep', toplevel: 'EpollEventThing', mojom: 'Receive device.mojom.XRFrameDataProvider', 'disabled-by-default-mojom': 'device.mojom.XRSessionClient',
        ipc: 'ChannelProxy::SomeSend', input: 'InputRouterImpl::SomethingNew', base: 'ScopedBlockingCallSomething', 'input,input.scrolling': 'WidgetInputHandlerImpl::Other',
        'toplevel,mojom': 'Receive mojo message two', 'base,toplevel.flow': 'Base::WithFlow' };
      const yesOut = Object.entries(yes).filter(([c, n]) => S(n, c) !== 0).map(([c]) => c);
      ok(!yesOut.length, "Chromium's own categories send their unlisted names: xr, toplevel, mojom, disabled-by-default-mojom, ipc, input, base (" + yesOut.join() + ')');
      ok(S('LocalFrameView::SomethingNew', 'blink') === 2 && S('UpdateLayoutTree', 'blink,devtools.timeline') === 2 && S('CullRectThing', 'blink,benchmark') === 2 && S('AnimName', 'blink.animations') === 2,
        'blink never sends an unlisted name, alone or beside an asked-for category; nor blink.animations');
      // (recorded all the same: a blink event takes its time from its parent, and a listed blink name is named)
      const X = (name, ts, dur, cat) => ({ ph: 'X', name, cat, pid: 1, tid: 2, ts, dur });
      const R = traceReducer(); R.feed([{ ph: 'M', name: 'thread_name', pid: 1, tid: 2, args: { name: 'CrRendererMain' } }, X('RunTask', 0, 10000, 'devtools.timeline'),
        X('LocalFrameView::UpdateStyleAndLayout', 1000, 3000, 'blink'), X('pageNamedThing', 5000, 2000, 'blink'), { ph: 'B', name: 'ThreadController active', cat: 'base', pid: 1, tid: 2, ts: 0 },
        X('ThreadController active', 0, 30000, 'base'), { ph: 'X', name: 'Layout', cat: 'devtools.timeline', pid: 1, tid: 2, ts: 20000, dur: 1000 }, { ph: 'E', pid: 1, tid: 2, ts: 40000 }]);
      const m = R.table(100).threads[0], sm = Object.fromEntries(m.top.map((x) => [x[0], x[1]]));
      ok(m.busyMs === 11 && sm.RunTask === 5 && sm['LocalFrameView::UpdateStyleAndLayout'] === 3 && sm.other === 2 && !m.unl.length && String(m.unsafe) === '1,2,1' && !JSON.stringify(m).includes('pageNamedThing'),
        "a blink event recorded: its time taken from its parent, a listed one named, an unlisted one in other, never sent; base's ThreadController active (complete or a begin/end pair) left out, so busy stays busy", JSON.stringify(m));
    }
    // (CPU self time, SPEC 27.2: tdur, or tts at a begin and its end; own less the children's, never below 0)
    {
      const X = (name, ts, dur, tdur, tid = 2) => { const e = { ph: 'X', name, cat: 'devtools.timeline', pid: 1, tid, ts, dur }; if (tdur != null) e.tdur = tdur; return e; };
      const M = [{ ph: 'M', name: 'thread_name', pid: 1, tid: 2, args: { name: 'CrRendererMain' } }, { ph: 'M', name: 'thread_name', pid: 1, tid: 3, args: { name: 'Compositor' } }];
      const R = traceReducer();
      // (RunTask 10 ms wall, 4 ms CPU, holding a wait 6 ms wall, 1 ms CPU: RunTask's own 4 and 3; a Layout pair, 0.5 ms of
      // CPU by its tts; a child whose CPU passes its parent's: the parent's own CPU 0, not below; on thread 3 no thread time)
      R.feed([...M, X('RunTask', 0, 10000, 4000), X('CommandBufferProxyImpl::WaitForGetOffset', 2000, 6000, 1000),
        { ph: 'B', name: 'Layout', cat: 'devtools.timeline', pid: 1, tid: 2, ts: 20000, tts: 100 }, { ph: 'E', pid: 1, tid: 2, ts: 22000, tts: 600 },
        X('TimerFire', 30000, 2000, 300), X('Paint', 30500, 1000, 900),
        X('RunTask', 0, 5000, null, 3), X('Paint', 1000, 1000, null, 3)]);
      const tb = R.table(100), m = tb.threads.find((t) => t.name === 'CrRendererMain'), c = tb.threads.find((t) => t.name === 'Compositor');
      const by = (t) => Object.fromEntries(t.top.map((x) => [x[0], x.slice(1)]));
      const b = by(m);
      ok(String(b.RunTask) === '4,1,3' && String(b['CommandBufferProxyImpl::WaitForGetOffset']) === '6,1,1' && String(b.Layout) === '2,1,0.5' && String(b.TimerFire) === '1,1,0' && String(b.Paint) === '1,1,0.9' && m.cpuMs === 4.8 && m.busyMs === 14,
        'CPU self time beside the wall self time: own less the children\'s (never below 0), from tdur or a begin/end pair\'s tts, and the thread\'s CPU over its top-level events', JSON.stringify(m));
      ok(c && !('cpuMs' in c) && c.top.every((x) => x.length === 3), 'no thread time in the events: rows stay [name, ms, count], no cpuMs', JSON.stringify(c));
      // (a name whose events with thread time hold under 90 % of its time: no CPU figure rather than a part of one)
      const R2 = traceReducer(); R2.feed([M[0], X('Paint', 0, 1000, 500), X('Paint', 2000, 9000, null)]);
      const p2 = R2.table(100).threads[0];
      ok(p2.top[0].length === 3 && !('cpuMs' in p2), 'thread time on under 90 % of a name\'s time: no CPU figure for it', JSON.stringify(p2));
      // (a begin without tts and its end with one: no CPU (not the end's tts less 0), so no figure rather than "fully busy")
      const R3 = traceReducer(); R3.feed([M[0], { ph: 'B', name: 'OnFrame', cat: 'gpu', pid: 1, tid: 2, ts: 1000 }, { ph: 'E', pid: 1, tid: 2, ts: 3000, tts: 5000000 }]);
      const p3 = R3.table(100).threads[0];
      ok(String(p3.top[0]) === 'OnFrame,2,1' && !('cpuMs' in p3), 'a begin without tts and an end with one: no CPU figure', JSON.stringify(p3));
      // (a parent with thread time holding a child without: the child takes nothing from the parent's CPU (a wait without
      // thread time must not wipe out its parent's), so the parent's own CPU is at most its wall self time)
      const R4 = traceReducer(); R4.feed([M[0], X('RunTask', 0, 4000, 1500), X('CommandBufferProxyImpl::WaitForGetOffset', 1000, 2000, null)]);
      const b4 = by(R4.table(100).threads[0]);
      ok(String(b4.RunTask) === '2,1,1.5' && String(b4['CommandBufferProxyImpl::WaitForGetOffset']) === '2,1', 'a child without thread time takes nothing from its parent\'s CPU; the parent\'s stays within its wall self time', JSON.stringify(b4));
    }
    // (`in`, SPEC 27.2: what ran inside the main thread's largest name by its whole time, not script, not a wrapper)
    {
      const X = (name, ts, dur, cat = 'devtools.timeline', tid = 2) => ({ ph: 'X', name, cat, pid: 1, tid, ts, dur, tdur: Math.round(dur / 10) });
      const R = traceReducer();
      const L = [{ ph: 'M', name: 'thread_name', pid: 1, tid: 2, args: { name: 'CrRendererMain' } }, { ph: 'M', name: 'thread_name', pid: 1, tid: 4, args: { name: 'Compositor' } }];
      for (let k = 0; k < 10; k++) {
        const b = k * 100000;
        // (a task holding OnFrame (10 ms) holding a wait 5 ms, an unlisted sendable name 2 ms holding a listed one 1 ms, a
        // page's name 1 ms, and OnFrame inside itself 0.5 ms (counted once); then script 30 ms, larger by its own time)
        L.push(X('RunTask', b, 60000), { ph: 'X', name: 'OnFrame', cat: 'gpu', pid: 1, tid: 2, ts: b + 1000, dur: 10000 }, X('ScopedBlockingCallWithBaseSyncPrimitives', b + 1500, 5000, 'base'),
          X('Quest::InnerStep', b + 7000, 2000, 'xr'), X('CommandBufferProxyImpl::WaitForGetOffset', b + 7500, 1000, 'gpu'), X(MARK, b + 9100, 800, 'blink.user_timing'),
          { ph: 'X', name: 'OnFrame', cat: 'gpu', pid: 1, tid: 2, ts: b + 10000, dur: 500 }, X('FunctionCall', b + 20000, 30000));
        L.push(X('OnFrame', b, 9000, 'gpu', 4), X('Paint', b + 100, 1000, 'devtools.timeline', 4));
      }
      R.feed(L);
      const tb = R.table(1000), m = tb.threads.find((t) => t.name === 'CrRendererMain'), cp = tb.threads.find((t) => t.name === 'Compositor');
      const I = m.in;
      ok(I && I.name === 'OnFrame' && String(I.own) === '22,20' && JSON.stringify(I.top) === JSON.stringify([['ScopedBlockingCallWithBaseSyncPrimitives', 50, 10, 5], ['CommandBufferProxyImpl::WaitForGetOffset', 10, 10, 1], ['Quest::InnerStep', 10, 10, 1]]) &&
        String(I.unsafe) === '8,10' && !('rest' in I) && !JSON.stringify(tb).includes(MARK),
        "inside OnFrame: its descendants by self time with CPU (listed and sendable unlisted by name, a page's own name only summed), itself nested once; script and the task not chosen", JSON.stringify(I));
      // (the Inside line adds up: its own time, top, rest and the names not sendable make OnFrame's whole time, 10 x 10 ms)
      const inSum = I.own[0] + I.top.reduce((a, x) => a + x[1], 0) + (I.rest ? I.rest[1] : 0) + (I.unsafe ? I.unsafe[0] : 0);
      ok(Math.abs(inSum - 100) < 0.01, 'inside OnFrame: its own time, top, rest and the names not sendable add up to its whole time', String(inSum));
      ok(!('in' in cp), 'only a main thread\'s row has in', JSON.stringify(cp));
    }
    // (`blocked`, SPEC 27.2: each wait's self time to its chain of callers, and when in the page's frame it came)
    {
      const X = (name, ts, dur, tdur, cat = 'gpu', tid = 2) => { const e = { ph: 'X', name, cat, pid: 1, tid, ts, dur }; if (tdur != null) e.tdur = tdur; return e; };
      const M = [{ ph: 'M', name: 'thread_name', pid: 1, tid: 2, args: { name: 'CrRendererMain' } }, { ph: 'M', name: 'thread_name', pid: 1, tid: 3, args: { name: 'Compositor' } },
        { ph: 'M', name: 'thread_name', pid: 1, tid: 4, args: { name: 'ThreadPoolForegroundWorker' } }];
      // (ten frames 10 ms apart from 50 ms, OnFrame holding the XR frame provider's event, so the frame starts at OnFrame:
      // a sync mojo wait in OnFrame before the script; gl.readPixels in script, its wait two markers deep behind the
      // command buffer's plumbing (the script cut off: three callers); script in script (one 'script') holding a wait; after
      // the script a fence call with little CPU under a page's own name and a task; a short low-CPU call (under 0.2 ms) not
      // counted. Before the first frame a marker with no frame. tc: with thread time or not)
      const stream = (tc) => {
        const c = (v) => (tc ? v : null), L = [...M, X('ScopedBlockingCall', 1000, 2000, c(10), 'base')];
        for (let k = 0; k < 10; k++) {
          const b = 50000 + k * 10000;
          L.push(X('OnFrame', b, 3000, c(3000)), X('device.mojom.XRFrameDataProvider', b + 100, 1500, c(1500), 'disabled-by-default-mojom'),
            X('ScopedBlockingCallWithBaseSyncPrimitives', b + 200, 1000, c(10), 'base'), X('XRFrameProvider::ProcessScheduledFrame', b + 2000, 500, c(500), 'xr'),
            X('FunctionCall', b + 4000, 3000, c(3000), 'devtools.timeline'), X('v8.callFunction', b + 4100, 500, c(500), 'v8'), X('ScopedBlockingCall', b + 4200, 300, c(5), 'base'),
            X('GLES2::ReadPixels', b + 5000, 1000, c(1000)), X('ImplementationBase::WaitForCmd', b + 5010, 980, c(980)), X('CommandBufferHelper::Finish', b + 5020, 960, c(960)),
            X('CommandBufferProxyImpl::WaitForGetOffset', b + 5030, 940, c(940)), X('ScopedAllowBaseSyncPrimitivesOutsideBlockingScope', b + 5040, 920, c(920), 'base'),
            X('GpuChannel::WaitForGetOffsetInRange', b + 5050, 900, c(900), 'mojom'), X('ScopedBlockingCallWithBaseSyncPrimitives', b + 5100, 800, c(20), 'base'),
            X('ScopedBlockingCallWithBaseSyncPrimitives', b + 5200, 600, c(10), 'base'),
            X('RunTask', b + 7800, 1500, c(1500), 'toplevel'), X(MARK, b + 7900, 1000, c(900), 'blink.user_timing'), X('CommandBuffer::GetGpuFenceHandle', b + 8000, 600, c(30)),
            X('GLES2::Flush', b + 9500, 150, c(1)));
        }
        // (the compositor waits 1 ms (under 5 % of the stretch: no row); a worker 20 ms (over it: a row of its own))
        L.push(X('ScopedBlockingCall', 60000, 1000, c(5), 'base', 3), X('ThreadPool_RunTask', 60000, 21000, c(21000), 'toplevel', 4), X('WaitableEvent::Wait', 60500, 20000, c(5), 'base', 4));
        const R = traceReducer(); R.feed(L); return R.table(100);
      };
      const tb = stream(true), m = tb.threads.find((t) => t.name === 'CrRendererMain'), B = m.blocked, by = Object.fromEntries(B.top.map((x) => [x[0], x.slice(1)]));
      const A = 'OnFrame > device.mojom.XRFrameDataProvider > ScopedBlockingCallWithBaseSyncPrimitives';
      const P = 'GLES2::ReadPixels > CommandBufferProxyImpl::WaitForGetOffset > GpuChannel::WaitForGetOffsetInRange > ScopedBlockingCallWithBaseSyncPrimitives';
      const C = 'RunTask > (not sendable) > CommandBuffer::GetGpuFenceHandle', D = 'script > ScopedBlockingCall';
      ok(JSON.stringify(B.top.map((x) => x[0])) === JSON.stringify([A, P, C, D, 'ScopedBlockingCall']) && B.ms === 29 && B.n === 51 && !('rest' in B),
        'blocked: each wait to its chain, largest first: a sync mojo call in OnFrame, gl.readPixels\'s wait (plumbing and scopes left out, two markers deep as one, cut at three callers), a low-CPU call under a page\'s own name (not sendable), script in script as one, a marker before any frame', JSON.stringify(B));
      ok(String(by[A].slice(0, 5)) === '10,10,1,1,0.1' && String(by[P].slice(0, 5)) === '8,20,0.4,0.6,0.2' && String(by[C].slice(0, 5)) === '6,10,0.6,0.6,0.3' && String(by[D].slice(0, 5)) === '3,10,0.3,0.3,0.1',
        'blocked: ms, count, mean, longest and CPU per chain', JSON.stringify(B.top));
      ok(String(by[A][5]) === '0.2,10,0,0,0' && Math.abs(by[P][5][0] - 5.15) < 0.011 && String(by[P][5].slice(1)) === '0,20,0,0' && String(by[C][5]) === '8,0,0,10,0' && String(by[D][5]) === '4.2,0,10,0,0' &&
        by.ScopedBlockingCall[5] === null && tb.frame.anchor === 'OnFrame' && tb.frame.anchorN === 10,
        'when: the offset from OnFrame (it holds the XR frame event), before, during or after the frame\'s script; a wait before the first frame has none', JSON.stringify(B.top) + ' ' + JSON.stringify(tb.frame));
      const cp = tb.threads.find((t) => t.name === 'Compositor'), wk = tb.threads.find((t) => t.name === 'ThreadPoolForegroundWorker');
      ok(!('blocked' in cp) && wk.blocked && wk.blocked.top[0][0] === 'ThreadPool_RunTask > WaitableEvent::Wait' && wk.blocked.ms === 20 && !JSON.stringify(tb).includes(MARK),
        'a thread blocked under 5 % of the stretch has no row of it, one over it has; the page\'s own name never in the table', JSON.stringify(wk.blocked));
      // (without thread time: the markers still count, the low-CPU rule cannot, and no CPU figure)
      const tn = stream(false), Bn = tn.threads.find((t) => t.name === 'CrRendererMain').blocked;
      ok(Bn && !Bn.top.some((x) => x[0] === C) && Bn.top.some((x) => x[0] === P) && Bn.top.every((x) => x[5] === null) && Bn.ms === 23,
        'no thread time: the markers counted, the low-CPU call not, no CPU figure', JSON.stringify(Bn));
      // (the Quest's other nesting: XR frames with no OnFrame round them start the frame)
      const R2 = traceReducer(); R2.feed([M[0], X('XRFrameProvider::ProcessScheduledFrame', 10000, 500, 500, 'xr'), X('ScopedBlockingCall', 10800, 400, 4, 'base'),
        X('XRFrameProvider::ProcessScheduledFrame', 20000, 500, 500, 'xr'), X('ScopedBlockingCall', 20800, 400, 4, 'base')]);
      const t2 = R2.table(100);
      ok(t2.frame.anchor === 'XRFrameProvider::ProcessScheduledFrame' && String(t2.threads[0].blocked.top[0][6]) === '0.8,0,0,0,2', 'no OnFrame round the XR frame events: they start the frame; a frame with no script said so', JSON.stringify(t2));
      // (more than 8 chains: the 8 largest, the rest summed)
      const R3 = traceReducer(), L3 = [M[0]];
      const N3 = ['TimerFire', 'TimerInstall', 'TimerRemove', 'FireIdleCallback', 'RequestIdleCallback', 'CancelIdleCallback', 'XHRReadyStateChange', 'XHRLoad', 'ParseHTML', 'ParseAuthorStyleSheet', 'Layout'];
      for (let k = 0; k < 11; k++) L3.push(X(N3[k], k * 10000, 5000, 5000), X('ScopedBlockingCall', k * 10000 + 100, 1000 + k * 100, 5, 'base'));
      R3.feed(L3);
      const B3 = R3.table(100).threads[0].blocked;
      ok(B3.top.length === 8 && String(B3.rest) === '3,3.3,3' && B3.n === 11 && B3.top[0][1] === 2, 'over 8 chains: the 8 largest, the rest counted (chains, ms, waits)', JSON.stringify(B3));
    }
    // (64 KB at the worst: 24 main-thread rows, each name 64 characters with a CPU figure, 12 unlisted, in on three rows)
    {
      const long = [...TRACE_NAMES].filter((n) => !/^(RunTask|FunctionCall)$/.test(n)).sort((a, b) => b.length - a.length).slice(0, 9);
      const B = [];
      for (let th = 0; th < 30; th++) {
        const tid = 200 + th, X = (name, ts, dur, cat = 'gpu') => ({ ph: 'X', name, cat, pid: 8, tid, ts: 1e9 + ts, dur, tdur: dur - 7 });
        B.push({ ph: 'M', name: 'thread_name', pid: 8, tid, args: { name: 'CrRendererMain' } }, X(long[0], 0, 9e7));
        for (let k = 1; k < 9; k++) B.push(X(long[k], k * 1e6 + 1, 123457 + k));
        for (let k = 0; k < 20; k++) B.push(X('Q'.repeat(55) + '::Name' + String.fromCharCode(65 + k) + String.fromCharCode(65 + (th % 26)) + 'x', 2e7 + k * 1e6 + 1, 123451 + k));
        // (blocked at its largest: 10 chains of four long names each, the innermost waiting with little CPU, under a frame)
        B.push(X('FireAnimationFrame', 4.9e7, 1000, 'devtools.timeline'));
        for (let j = 0; j < 10; j++) {
          const s = 5e7 + j * 1e6 + 1, nm = (i) => long[(j + i * 2) % 9], W = (name, ts, dur, td) => ({ ph: 'X', name, cat: 'gpu', pid: 8, tid, ts: 1e9 + ts, dur, tdur: td });
          B.push(W(nm(0), s, 900000, 899990), W(nm(1), s + 1, 800000, 799990), W(nm(2), s + 2, 700000, 699990), W(nm(3), s + 3, 600000 + j, 5));
        }
      }
      const RB = traceReducer(); RB.feed(B);
      const tB = RB.table(1000), nB = JSON.stringify(tB).length;
      ok(tB.threads.length === 24 && tB.threads.filter((t) => t.in).length === 3 && tB.threads.every((t) => t.top.length === 8 && t.unl.length === 12 && t.unl[0][0].length === 64 && t.top[2][0].length >= 55 && t.top[2].length === 4) &&
        tB.threads[0].in.top.length === 8 && nB < 64000, '24 main-thread rows of names of 55 to 64 characters with CPU, 12 unlisted each, in on three: ' + nB + ' bytes, within 64 KB');
      const bR = tB.threads.filter((t) => t.blocked);
      ok(bR.length === 4 && bR.every((t) => t.blocked.top.length === 8 && t.blocked.rest && t.blocked.top[0][0].split(' > ').length === 4 && t.blocked.top[0][0].length > 200 && Array.isArray(t.blocked.top[0][6])) && nB < 64000,
        'blocked at its largest: on four rows only, 8 chains of four names of about 60 characters each and the rest, all within the same 64 KB (' + nB + ' bytes)', JSON.stringify(bR[0] && bR[0].blocked).slice(0, 600));
    }
    // (an older record still prints: rows of [name, ms, count], no cpu, no in)
    {
      const old = { sec: 10, events: 5, self: true, threads: [{ proc: 'Renderer', name: 'CrRendererMain', busyMs: 100, pct: 10, scriptMs: 20, top: [['OnFrame', 50, 12], ['other', 3, 4]], unl: [] }], frame: { kind: 'xr', raf: 12, intervals: 11 } };
      const md = traceMd(old, 0), nw = JSON.parse(JSON.stringify(old));
      ok(/OnFrame 50 \(12\), other 3 \(4\)/.test(md) && !/cpu/.test(md) && !/Inside/.test(md) && !/Blocked/.test(md), 'an older record prints as before: no cpu column, no Inside line, no Blocked table', md.slice(0, 600));
      nw.threads[0].cpuMs = 30; nw.threads[0].top[0].push(5); nw.threads[0].in = { name: 'OnFrame', own: [50, 12, 5], top: [['ScopedBlockingCallWithBaseSyncPrimitives', 40, 12, 1]], unsafe: [1, 2] };
      const md2 = traceMd(nw, 0);
      ok(/\| busy ms \| cpu ms \|/.test(md2) && /\| 100 \| 30 \|/.test(md2) && /OnFrame 50 \(12; cpu 5\), other 3 \(4\)/.test(md2) &&
        /Inside OnFrame \(CrRendererMain; its own time 50 ms over 12, cpu 5\): ScopedBlockingCallWithBaseSyncPrimitives 40 \(12; cpu 1\), names not sendable 1 ms \(2 events\)\./.test(md2) && /was mostly waiting/.test(md2),
        'a new record: cpu beside the time, the Inside line, the legend says what a low cpu means', md2.slice(0, 1200));
      // (blocked: a short table under the trace table, a frame by the anchor's frames, when as shares; a chain without CPU or
      // a frame says so with a dash)
      nw.threads[0].blocked = { ms: 2216.5, n: 4806, top: [['OnFrame > device.mojom.XRFrameDataProvider > ScopedBlockingCallWithBaseSyncPrimitives', 1800.2, 1198, 1.5, 6.25, 40.1, [0.31, 1198, 0, 0, 0]],
        ['script > GLES2::ReadPixels > CommandBufferProxyImpl::WaitForGetOffset > ScopedBlockingCallWithBaseSyncPrimitives', 300.4, 2396, 0.13, 2.2, null, null]], rest: [5, 115.9, 1212] };
      nw.frame.anchor = 'OnFrame'; nw.frame.anchorN = 1198;
      const md3 = traceMd(nw, 0);
      ok(/Blocked \(CrRendererMain\): 2216\.5 ms over 4806 waits; 5 more chains 115\.9 ms \(1212 waits\)\./.test(md3) && /\| chain \| ms \| a frame \| count \| mean \| longest \| cpu \| when \|/.test(md3) &&
        /\| OnFrame > device\.mojom\.XRFrameDataProvider > ScopedBlockingCallWithBaseSyncPrimitives \| 1800\.2 \| 1 \| 1198 \| 1\.5 \| 6\.25 \| 40\.1 \| \+0\.3 ms; before 100 %, during 0 %, after 0 % \|/.test(md3) &&
        /\| script > GLES2::ReadPixels [^|]*\| 300\.4 \| 2 \| 2396 \| 0\.13 \| 2\.2 \| - \| - \|/.test(md3) && /waits per OnFrame frame \(1198\)/.test(md3),
        'a record with blocked: the Blocked table under the trace table, a frame by OnFrame\'s frames, when as shares, dashes where nothing was sent', md3.slice(md3.indexOf('Blocked'), md3.indexOf('Blocked') + 1200));
    }
  }

  if (want('find')) {
    console.log('Finding the headset');
    let r = await helper(['check'], { SHIM_DEVICES: 'none' }).done;
    ok(r.code === 3 && /No headset found by adb/.test(r.out) && /allow USB debugging/.test(r.out), 'no device: exit 3 and what to do', r.out);
    r = await helper(['check'], { SHIM_DEVICES: 'two' }).done;
    ok(r.code === 3 && /more than one device/.test(r.out) && /--serial/.test(r.out), 'two devices: exit 3, asks for --serial', r.out);
    r = await helper(['check', '--serial', '2G0YC1ZF8B9999'], { SHIM_DEVICES: 'two' }).done;
    ok(r.code === 0 && /Headset: 2G0YC1ZF8B9999/.test(r.out), 'two devices and --serial: that one', r.out);
    r = await helper(['check'], { SHIM_DEVICES: 'unauth' }).done;
    ok(r.code === 3 && /has not allowed this computer/.test(r.out), 'unauthorised: exit 3 and what to do', r.out);
    r = await helper(['check'], { SHIM_DEVICES: 'other' }).done;
    ok(r.code === 3 && /does not say it is a Quest/.test(r.out), 'a device that is not a Quest is not taken unasked', r.out);
    r = await helper(['check', '--adb', path.join(RUN, 'no-such-adb')]).done;
    ok(r.code === 3 && /adb was not found/.test(r.out), 'no adb: exit 3 and where to get it', r.out);
    r = await helper(['check']).done;
    ok(r.code === 0 && /Headset: 2G0YC1ZF8B0123 \(Quest_3\)/.test(r.out) && /Battery: 87 %, charging \(AC\), 31\.2 C\./.test(r.out) && /No bench page yet/.test(r.out) && /1 headset listening/.test(r.out), 'one Quest: found, its battery (charging, the temperature), no page yet, the relay', r.out);
    r = await helper(['check'], { SHIM_BATTERY: 'low' }).done;
    ok(r.code === 0 && /Battery: 15 %, on USB power but not charging/.test(r.out) && /below 20 % and not charging: put the headset on its charger/.test(r.out), 'check: a low battery on a weak USB port is said, with what to do', r.out);
  }

  if (want('open')) {
    console.log('Opening and pressing Enter');
    let r = await helper(['open', '--site', site('ok')]).done;
    await until(async () => page.url().includes('/ok/'), 5000);
    ok(r.code === 0 && page.url() === site('ok') + '#dev=on&bench=on&benchxr=ar', 'open: Quest Browser (the stand-in) shows the bench address', page.url() + '\n' + r.out);
    ok(/am start -a android\.intent\.action\.VIEW -d '[^']+#dev=on&bench=on&benchxr=ar' com\.oculus\.browser/.test(adbLog().split('\n').map((l) => { try { return JSON.parse(l).join(' '); } catch { return ''; } }).join('\n')), 'the address goes to the remote shell in single quotes');
    // (v239, the owner's v238 run: open came back done and the page stayed in its room) a page of the site already open,
    // its address naming a room: am start (Page.navigate) to an address that differs only after the # never reloads it, so
    // the helper reloads that page at the bench address (no room in it) through DevTools instead
    await page.goto(site('ok') + '#s=ABC&dev=on');
    await page.evaluate(() => { window.__mark = 1; });
    const amBefore = (adbLog().match(/am","start/g) || []).length;
    r = await helper(['open', '--site', site('ok')]).done;
    const fresh = await until(async () => page.url() === site('ok') + '#dev=on&bench=on&benchxr=ar' && (await page.evaluate(() => window.__mark).catch(() => 1)) === undefined, 8000);
    ok(r.code === 0 && fresh && /Reloaded the open page at [^ ]+#dev=on&bench=on&benchxr=ar/.test(r.out) && (adbLog().match(/am","start/g) || []).length === amBefore,
      'open with a page of the site open (in a room): that page reloaded at the bench address, no room in it', page.url() + '\n' + r.out);
    // (the same open as a relay job --to adb: its step's out says how, so the cloud's tool says what the helper did)
    {
      await page.goto(site('ok') + '#s=ABC'); await page.evaluate(() => { window.__mark = 1; });
      const oj = await api('/api/bench/jobs', { v: 1, label: 'open', to: 'adb', steps: [{ cmd: 'open' }] });
      const w = helper(['watch', '--once', '--site', site('ok'), '--no-awake'], {}, 40000);
      await until(() => jobs.get(oj.id).state === 'done' || jobs.get(oj.id).state === 'failed', 30000);
      await w.done;
      const st = jobs.get(oj.id).result && jobs.get(oj.id).result.steps[0];
      ok(st && st.ok && st.out && st.out.how === 'reloaded' && /#dev=on&bench=on&benchxr=ar$/.test(st.out.url) && !/s=/.test(page.url()), 'an open job --to adb: taken by the helper, the page reloaded with no room (' + JSON.stringify(st) + ')', w.out);
      // (EV fix round: the helper's reload comes 50 ms after its address change, and the helper may end first: wait for it, or
      // the next goto is cut by it, 'interrupted by another navigation', a flake this round had since HO)
      await until(async () => (await page.evaluate(() => window.__mark).catch(() => 1)) === undefined, 8000);
    }
    // (HO, SPEC 41.5: a screenshot and an open refused while a job runs on the headset, here the relay's running page job)
    {
      await page.goto(site('ok') + '#dev=on&bench=on&benchxr=ar');
      const tb = newId();
      jobs.set(tb, { id: tb, label: 'a page job', state: 'running', to: 'page', hs: HS, at: Date.now(), steps: [{ cmd: 'wait' }] });
      const dj = await api('/api/bench/jobs', { v: 1, label: 'devshot, busy', to: 'adb', hs: HS, steps: [{ cmd: 'devshot', n: 1 }] });
      await helper(['watch', '--once', '--site', site('ok'), '--no-awake'], {}, 40000).done;
      const oj = await api('/api/bench/jobs', { v: 1, label: 'open, busy', to: 'adb', hs: HS, steps: [{ cmd: 'open' }] });
      await page.evaluate(() => { window.__mark = 2; });
      const nA = adbLog().length;
      await helper(['watch', '--once', '--site', site('ok'), '--no-awake'], {}, 40000).done;
      jobs.get(tb).state = 'done';
      const D = jobs.get(dj.id), J = jobs.get(oj.id), busy = new RegExp('a job runs on this headset \\(job ' + tb + '\\)');
      ok(D.state === 'failed' && busy.test(D.why) && /no screenshot now/.test(D.why) && !(D.devshots || []).length && J.state === 'failed' && busy.test(J.why) && /not opened again now/.test(J.why) &&
        (await page.evaluate(() => window.__mark).catch(() => 0)) === 2 && !adbCmds(nA).some((l) => /am start/.test(l)),
        'a screenshot and an open while a job runs on the headset: refused naming the job, no picture taken, the page not reloaded', D.why + ' / ' + J.why);
    }
    // (HO fix, SPEC 41.5: the helper's own word names the job too. The page's job (its state's job.id): a screenshot, an open and
    // preflight refused naming it though the relay cannot say; a page job whose id the helper cannot read: the relay's running
    // list names it; neither: refused all the same, even a screenshot)
    {
      const PJ = newId(), once = () => helper(['watch', '--once', '--site', site('jb'), '--no-awake'], {}, 40000).done;
      const post = (label, step) => api('/api/bench/jobs', { v: 1, label, to: 'adb', hs: HS, steps: [step] });
      await page.goto(site('jb') + '#dev=on&bench=on&benchxr=ar&job=' + PJ);
      RUNS.fail = true;
      const d1 = await post('devshot, the page busy', { cmd: 'devshot', n: 1 }); await once();
      const o1 = await post('open, the page busy', { cmd: 'open' }); await once();
      const p1 = await post('preflight, the page busy', { cmd: 'preflight' }); await once();
      RUNS.fail = false;
      const named = new RegExp('runs on this headset \\(job ' + PJ + '\\): ');
      const D1 = jobs.get(d1.id), O1 = jobs.get(o1.id), P1 = jobs.get(p1.id);
      ok(D1.state === 'failed' && named.test(D1.why) && /^a job runs on this headset \(job [^)]+\): no screenshot now, try again when it has ended$/.test(D1.why) && !(D1.devshots || []).length &&
        O1.state === 'failed' && named.test(O1.why) && /bench mode is not opened again now/.test(O1.why) && P1.state === 'failed' && named.test(P1.why) &&
        /^a measuring job runs on this headset \(job [^)]+\): preflight waits until it has ended \(send it again then\)$/.test(P1.why) && !/could not say/.test(D1.why + O1.why + P1.why) &&
        (await page.evaluate(() => location.hash).catch(() => '')).includes('job=' + PJ),
        'the page runs a job: a screenshot, an open and preflight refused naming the page\'s job, though the relay cannot say', [D1.why, O1.why, P1.why].join(' / '));
      await page.goto(site('jb') + '#dev=on&bench=on&benchxr=ar&job=not-an-id');
      const tb = newId();
      jobs.set(tb, { id: tb, label: 'a page job', state: 'running', to: 'page', hs: HS, at: Date.now(), steps: [{ cmd: 'wait' }] });
      const d2 = await post('devshot, the page busy, no id', { cmd: 'devshot', n: 1 }); await once();
      const p2 = await post('preflight, the page busy, no id', { cmd: 'preflight' }); await once();
      jobs.get(tb).state = 'done';
      RUNS.fail = true;
      const d3 = await post('devshot, the page busy, the relay cannot say', { cmd: 'devshot', n: 1 }); await once();
      const p3 = await post('preflight, the page busy, the relay cannot say', { cmd: 'preflight' }); await once();
      RUNS.fail = false;
      const D2 = jobs.get(d2.id), P2 = jobs.get(p2.id), D3 = jobs.get(d3.id), P3 = jobs.get(p3.id), byRelay = new RegExp('runs on this headset \\(job ' + tb + '\\): ');
      ok(D2.state === 'failed' && byRelay.test(D2.why) && P2.state === 'failed' && byRelay.test(P2.why) && !/not-an-id/.test(D2.why + P2.why),
        'the page runs a job whose id the helper cannot read: the relay\'s running list names it', D2.why + ' / ' + P2.why);
      ok(D3.state === 'failed' && D3.why === 'a job runs on this headset: no screenshot now, try again when it has ended' && !(D3.devshots || []).length &&
        P3.state === 'failed' && P3.why === 'a measuring job runs on this headset: preflight waits until it has ended (send it again then)',
        'neither the page nor the relay can name it: still refused (a screenshot too, though the relay cannot say)', D3.why + ' / ' + P3.why);
      // (HO review: the page's job has ended: its id goes at the helper's next look, so a refusal in the 15 s after never names
      // it; refused all the same, naming the relay's running job, here none)
      await page.goto(site('jb') + '#dev=on&bench=on&benchxr=ar&job=' + PJ);
      const wj = helper(['watch', '--site', site('jb'), '--no-awake'], {}, 90000);
      const sawJob = await until(() => wj.out.includes('job ' + PJ + ' step 1 of 2'), 20000);
      await page.evaluate(() => { location.hash = '#dev=on&bench=on&benchxr=ar&nojob'; });
      const sawEnd = await until(() => /Bench k3v9q2ma is busy \(in AR\), networks-v232\./.test(wj.out), 10000);
      const d4 = await post('devshot, the page\'s job just ended', { cmd: 'devshot', n: 1 });
      await until(() => ['done', 'failed'].includes(jobs.get(d4.id).state), 20000);
      wj.ch.kill('SIGINT'); await wj.done;
      const D4 = jobs.get(d4.id);
      ok(sawJob && sawEnd && D4.state === 'failed' && D4.why === 'a job runs on this headset: no screenshot now, try again when it has ended' && !(D4.devshots || []).length,
        'the page\'s job ended within 15 s: refused all the same, the ended job not named', [sawJob, sawEnd, D4.state, D4.why].join(' / ') + '\n' + wj.out.slice(-500));
      await page.goto(site('ok') + '#dev=on&bench=on&benchxr=ar');
    }
    // (HO, SPEC 41.5: bench mode switched off from the overview: no reopen after the minutes without a page until an open asks;
    // first the reopen as it was, with bench mode on, so the check below would see one. The bench page is a second tab, closed
    // as a person closes it; the stand-in's am start opens the address in the first tab)
    {
      await page.goto('about:blank');
      const cfgBefore = fs.existsSync(CFG);   // (HO review: whether adb.json was there before the hold was kept in it)
      const tab = async (m) => { const t = await ctx.newPage(); await t.goto(site(m) + '#dev=on&bench=on&benchxr=ar'); return t; };
      let t0 = await tab('ok');
      const w0 = helper(['watch', '--site', site('ok'), '--no-awake'], { BENCH_ADB_REOPEN_MS: '1000' }, 60000);
      await until(() => /Bench k3v9q2ma is/.test(w0.out), 20000);
      await t0.close();
      ok(await until(() => page.url().startsWith(site('ok')), 25000), 'with bench mode on: a bench page closed is opened again after the wait (here 1 s)', w0.out.slice(-600));
      w0.ch.kill('SIGINT'); await w0.done;
      await page.goto('about:blank');
      t0 = await ctx.newPage(); await t0.goto(site('ov') + '#dev=on&bench=on&benchxr=ar&ovoff');
      // (HO fix: held=1 with each ask while the helper holds its reopen, so the overview still says why once the silent page has
      // left the relay's list; none once bench mode is on again by hand or after an open job)
      const asksFrom = (n) => reqs.slice(n).filter((x) => /\/next\?role=adb/.test(x)), heldAsk = (x) => /&held=1&/.test(x);
      const HOLD = /Bench mode was switched off from the overview: this helper opens the bench page again only when asked \(open\)\./g;
      const nR0 = reqs.length;
      const w = helper(['watch', '--site', site('ov'), '--no-awake'], { BENCH_ADB_REOPEN_MS: '1000' }, 120000);
      ok(await until(() => (w.out.match(HOLD) || []).length === 1, 25000), 'switched off from the overview: the helper says it holds its reopen', w.out.slice(-600));
      ok(await until(() => asksFrom(nR0).some(heldAsk), 15000), 'held: its asks for a job carry held=1', asksFrom(nR0).slice(-1).join('\n'));
      await t0.evaluate(() => { location.hash = '#dev=on&bench=on&benchxr=ar'; });
      ok(await until(() => /Bench k3v9q2ma is idle \(in AR\)/.test(w.out), 15000), 'bench mode on again by hand: the helper reads it', w.out.slice(-400));
      const nR1 = reqs.length;
      ok(await until(() => asksFrom(nR1).length >= 3, 15000) && !asksFrom(nR1).some(heldAsk), 'bench mode on again by hand: the hold ends, no held=1 with its asks', asksFrom(nR1).slice(-1).join('\n'));
      await t0.evaluate(() => { location.hash = '#dev=on&bench=on&benchxr=ar&ovoff'; });
      ok(await until(() => (w.out.match(HOLD) || []).length === 2, 15000), 'switched off from the overview again: held again', w.out.slice(-400));
      // (HO review: the hold kept in adb.json by the headset's serial number (the helper has no --name here), so a helper started
      // again keeps it; gone again once it ends)
      const KEY = 'hw:2G0YC1ZF8B0123', keptOf = () => { try { return JSON.parse(fs.readFileSync(CFG, 'utf8')).held || {}; } catch { return {}; } };
      // (HO fix 2: { at, hs }, the page's id beside the time it began)
      const keptAt = (k) => { const v = keptOf()[k]; return v && typeof v === 'object' && Number.isFinite(v.at) ? v : null; };
      ok(keptAt(KEY) && keptAt(KEY).hs === HS, 'the hold kept in adb.json by the headset\'s serial number, with its page\'s id', JSON.stringify(keptOf()));
      const nA = adbLog().length, nR2 = reqs.length;
      await t0.close();
      await sleep(9000);
      ok(page.url() === 'about:blank' && !adbCmds(nA).some((l) => /am start/.test(l)) && asksFrom(nR2).length >= 2 && asksFrom(nR2).every(heldAsk), 'held: the page closed for 9 s, nothing opened, held=1 with every ask meanwhile',
        page.url() + '\n' + adbCmds(nA).filter((l) => /am /.test(l)).join('\n') + '\n' + asksFrom(nR2).filter((x) => !heldAsk(x)).slice(0, 2).join('\n'));
      const oj = await api('/api/bench/jobs', { v: 1, label: 'open from the overview', to: 'adb', hs: HS, steps: [{ cmd: 'open' }] });
      ok(await until(() => jobs.get(oj.id).state === 'done', 30000) && /The reopen held since bench mode was switched off from the overview ends/.test(w.out) && await until(() => page.url().startsWith(site('ov')), 10000),
        'an open job ends the hold and opens the bench address', (jobs.get(oj.id).why || jobs.get(oj.id).state) + '\n' + w.out.slice(-600));
      const nR3 = reqs.length;
      ok(await until(() => asksFrom(nR3).length >= 3, 15000) && !asksFrom(nR3).some(heldAsk), 'after the open job: no held=1 with its asks', asksFrom(nR3).slice(-1).join('\n'));
      ok(!(KEY in keptOf()), 'after the open job: no hold kept in adb.json', JSON.stringify(keptOf()));
      w.ch.kill('SIGINT'); await w.done;
      // (HO review: a --once helper on a page switched off from the overview holds (the hold kept) but never sends held=1)
      await page.goto('about:blank');
      t0 = await ctx.newPage(); await t0.goto(site('ov') + '#dev=on&bench=on&benchxr=ar&ovoff');
      const nR4 = reqs.length;
      const wo = await helper(['watch', '--once', '--site', site('ov'), '--no-awake'], {}, 40000).done;
      ok((wo.out.match(HOLD) || []).length === 1 && asksFrom(nR4).length >= 1 && !asksFrom(nR4).some(heldAsk) && !!keptAt(KEY),
        'a --once helper on a page switched off from the overview: it holds (kept in adb.json) but sends no held=1', asksFrom(nR4).join('\n') + '\n' + wo.out.slice(-400));
      // (HO review, SPEC 41.5: a helper started again with the hold kept and the page gone: nothing opened at its start nor after
      // the wait, held=1 from its first ask; an open job ends it there too)
      await t0.close();
      const nA5 = adbLog().length, nR5 = reqs.length;
      const w2 = helper(['watch', '--site', site('ov'), '--no-awake'], { BENCH_ADB_REOPEN_MS: '1000' }, 120000);
      ok(await until(() => /is kept from before this helper started: it opens the bench page again only when asked \(open\)/.test(w2.out), 20000), 'started again with the hold kept: it says so', w2.out.slice(-600));
      await sleep(8000);
      ok(page.url() === 'about:blank' && !adbCmds(nA5).some((l) => /am start/.test(l)) && asksFrom(nR5).length >= 2 && asksFrom(nR5).every(heldAsk),
        'started again, the page gone: nothing opened at its start nor after the wait, held=1 with every ask', page.url() + '\n' + adbCmds(nA5).filter((l) => /am /.test(l)).join('\n') + '\n' + asksFrom(nR5).filter((x) => !heldAsk(x)).slice(0, 2).join('\n'));
      const oj2 = await api('/api/bench/jobs', { v: 1, label: 'open from the overview, after a restart', to: 'adb', hs: HS, steps: [{ cmd: 'open' }] });
      ok(await until(() => jobs.get(oj2.id).state === 'done', 30000) && await until(() => page.url().startsWith(site('ov')), 10000) && !(KEY in keptOf()),
        'an open job ends the kept hold: the bench address opened, no hold kept in adb.json', (jobs.get(oj2.id).why || jobs.get(oj2.id).state) + '\n' + JSON.stringify(keptOf()) + '\n' + w2.out.slice(-600));
      w2.ch.kill('SIGINT'); await w2.done;
      // (HO fix 2, 10 December 2026, SPEC 41.5: the hold saved with its page's id. On q3u a helper started again with the page
      // closed asked as adb, so neither the overview's Bench mode on nor a job by name or id reached it. Here a named helper, as
      // fleet watch runs it, which never takes the page's id from the relay's list; the stand-in relay as strict as the real
      // one: a job for a headset only to an ask with that id)
      {
        const NK = 'name:q3h', keptN = () => keptAt(NK), T0 = Date.now() - 60000, OTHER = 'p4g3x2id';
        const named = () => helper(['watch', '--name', 'q3h', '--site', site('ov'), '--no-awake'], { BENCH_ADB_REOPEN_MS: '1000' }, 120000);
        const hsOf = (x) => (x.match(/[?&]hs=([^&]*)/) || [])[1] || '', byName = (x) => /&name=q3h(&|$)/.test(x);
        const putHeld = (v, k = NK) => { let c = {}; try { c = JSON.parse(fs.readFileSync(CFG, 'utf8')); } catch {} c.held = Object.assign(c.held || {}, { [k]: v }); fs.mkdirSync(path.dirname(CFG), { recursive: true }); fs.writeFileSync(CFG, JSON.stringify(c, null, 2) + '\n'); };
        await page.goto('about:blank');
        let t1 = await ctx.newPage(); await t1.goto(site('ov') + '#dev=on&bench=on&benchxr=ar&ovoff');
        const h1 = named();
        ok(await until(() => (h1.out.match(HOLD) || []).length === 1, 25000) && await until(() => keptN() && keptN().hs === HS, 5000),
          'a named helper: the hold saved with its page\'s id ({ at, hs })', JSON.stringify(keptOf()) + '\n' + h1.out.slice(-400));
        h1.ch.kill('SIGINT'); await h1.done;
        await t1.close();
        // (started again with the page closed: it asks as the saved id, held=1 with its name; an open job for that id reaches it)
        STRICT.on = true;
        const nA6 = adbLog().length, nR6 = reqs.length;
        const h2 = named();
        ok(await until(() => /No bench page found: asking for jobs as its page's id k3v9q2ma, saved with the hold/.test(h2.out), 20000), 'started again with the page closed: it says it asks as the page\'s id saved with the hold', h2.out.slice(-600));
        await sleep(5000);
        const a6 = asksFrom(nR6);
        ok(page.url() === 'about:blank' && !adbCmds(nA6).some((l) => /am start/.test(l)) && a6.length >= 2 && a6.every((x) => hsOf(x) === HS && heldAsk(x) && byName(x)),
          'no page: nothing opened, every ask as the page\'s id, with its name and held=1', page.url() + '\n' + a6.slice(0, 3).join('\n'));
        const oj3 = await api('/api/bench/jobs', { v: 1, label: 'Bench mode on (overview), the helper asking as the saved id', to: 'adb', hs: HS, from: 'overview', steps: [{ cmd: 'open' }] });
        ok(await until(() => jobs.get(oj3.id).state === 'done', 30000) && await until(() => page.url().startsWith(site('ov')), 10000) && !(NK in keptOf()),
          'an open job for the page\'s id reaches it (the relay as strict as the real one): the bench address opened, the hold ended, gone from adb.json', (jobs.get(oj3.id).why || jobs.get(oj3.id).state) + '\n' + JSON.stringify(keptOf()) + '\n' + h2.out.slice(-500));
        const nR7 = reqs.length;
        ok(await until(() => asksFrom(nR7).length >= 3, 15000) && !asksFrom(nR7).some(heldAsk), 'after it: no held=1 with its asks', asksFrom(nR7).slice(-1).join('\n'));
        h2.ch.kill('SIGINT'); await h2.done;
        STRICT.on = false;
        // (a page found with another id, as after its storage was wiped: its own id wins, and the hold, going on, follows it into
        // adb.json with its start kept; bench mode on there by hand ends it)
        await page.goto('about:blank');
        putHeld({ at: T0, hs: HS });
        t1 = await ctx.newPage(); await t1.goto(site('ov') + '#dev=on&bench=on&benchxr=ar&ovoff&hs=' + OTHER);
        const nR8 = reqs.length;
        const h3 = named();
        ok(await until(() => keptN() && keptN().hs === OTHER, 25000) && keptN().at === T0 && await until(() => asksFrom(nR8).some((x) => hsOf(x) === OTHER && heldAsk(x)), 15000),
          'a page found with another id: its id wins (asked as, held=1), the saved hold follows it, its start kept', JSON.stringify(keptOf()) + '\n' + asksFrom(nR8).slice(-2).join('\n') + '\n' + h3.out.slice(-400));
        // (HO fix round: started again after the hold followed the other id, the page closed: every ask as the new id; the page
        // then found off with no reason (switched off by hand, or reloaded, which forgets the overview's word): the hold goes on,
        // said; bench mode on there by hand ends it)
        h3.ch.kill('SIGINT'); await h3.done;
        await t1.close();
        const nRa = reqs.length;
        const h3b = named();
        ok(await until(() => h3b.out.includes('No bench page found: asking for jobs as its page\'s id ' + OTHER + ', saved with the hold'), 20000) && await until(() => asksFrom(nRa).length >= 2, 10000) &&
          asksFrom(nRa).every((x) => hsOf(x) === OTHER && heldAsk(x) && byName(x)),
          'started again after the hold followed the other id, the page closed: every ask as the new id, with its name and held=1', asksFrom(nRa).slice(0, 3).join('\n') + '\n' + h3b.out.slice(-500));
        t1 = await ctx.newPage(); await t1.goto(site('ov') + '#dev=on&bench=on&benchxr=ar&offhand&hs=' + OTHER);
        ok(await until(() => /The bench page is off, but not by the overview \(switched off by hand, or reloaded/.test(h3b.out), 15000) && !!keptN() && keptN().hs === OTHER && keptN().at === T0,
          'the page found off with no reason (by hand, or reloaded): the hold goes on, said, still kept in adb.json', JSON.stringify(keptOf()) + '\n' + h3b.out.slice(-500));
        const nRb = reqs.length;
        ok(await until(() => asksFrom(nRb).length >= 2, 15000) && asksFrom(nRb).every((x) => hsOf(x) === OTHER && heldAsk(x)), 'meanwhile every ask still with held=1', asksFrom(nRb).slice(0, 2).join('\n'));
        await t1.evaluate((o) => { location.hash = '#dev=on&bench=on&benchxr=ar&hs=' + o; }, OTHER);
        ok(await until(() => !(NK in keptOf()), 15000), 'bench mode on there by hand: the hold ends, gone from adb.json', JSON.stringify(keptOf()));
        h3b.ch.kill('SIGINT'); await h3b.done;
        await t1.close();
        // (the older number-only form: still read, as a hold without a page's id: it asks as adb with held=1 and says how to open
        // the page by hand; an open job for no headset in particular still reaches it and ends the hold)
        putHeld(T0);
        const nA9 = adbLog().length, nR9 = reqs.length;
        const h4 = named();
        ok(await until(() => /kept without its page's id: it asks as adb/.test(h4.out) && /adb\.mjs open --serial \S+/.test(h4.out), 20000), 'the older number-only form read as a hold without a page\'s id: said, with how to open the page by hand', h4.out.slice(-600));
        await sleep(4000);
        const a9 = asksFrom(nR9);
        ok(page.url() === 'about:blank' && !adbCmds(nA9).some((l) => /am start/.test(l)) && a9.length >= 2 && a9.every((x) => hsOf(x) === 'adb' && heldAsk(x)), 'the number-only form: nothing opened, every ask as adb with held=1', page.url() + '\n' + a9.slice(0, 2).join('\n'));
        const oj4 = await api('/api/bench/jobs', { v: 1, label: 'open, for no headset in particular', to: 'adb', steps: [{ cmd: 'open' }] });
        ok(await until(() => jobs.get(oj4.id).state === 'done', 30000) && await until(() => page.url().startsWith(site('ov')), 10000) && !(NK in keptOf()),
          'an open job for no headset in particular ends it: the address opened, gone from adb.json', (jobs.get(oj4.id).why || jobs.get(oj4.id).state) + '\n' + JSON.stringify(keptOf()));
        h4.ch.kill('SIGINT'); await h4.done;
        // (HO fix round, SPEC 41.5: the number-only form, the relay's list still naming the id this helper asked as before it
        // started again (it keeps a name's entry ten minutes): that id taken, once, before the first ask, and saved with the hold;
        // another name's entry and its own entry as adb never taken. An overview open job for that id then reaches it)
        await page.goto('about:blank');
        putHeld(T0);
        const ID5 = 'q5n7m3rx';
        helpers = [{ hs: 'zzzz9999', kind: 'quest', name: 'q3z', ago: 1 }, { hs: 'adb', kind: 'quest', name: 'q3h', ago: 2 }, { hs: ID5, kind: 'quest', name: 'q3h', ago: 40 }];
        const nRc = reqs.length;
        const h5 = named();
        ok(await until(() => h5.out.includes('the relay last heard this helper (q3h) as the page ' + ID5), 20000) && await until(() => keptN() && keptN().hs === ID5 && keptN().at === T0, 5000) &&
          await until(() => asksFrom(nRc).length >= 2, 10000) && asksFrom(nRc).every((x) => hsOf(x) === ID5 && heldAsk(x) && byName(x)),
          'the number-only form, the relay listing this name beside an id: that id taken (not another name\'s), saved with the hold, every ask as it with held=1', JSON.stringify(keptOf()) + '\n' + asksFrom(nRc).slice(0, 2).join('\n') + '\n' + h5.out.slice(-500));
        helpers = null;
        STRICT.on = true;
        const oj5 = await api('/api/bench/jobs', { v: 1, label: 'Bench mode on (overview), the id from the relay\'s list', to: 'adb', hs: ID5, from: 'overview', steps: [{ cmd: 'open' }] });
        ok(await until(() => jobs.get(oj5.id).state === 'done', 30000) && await until(() => page.url().startsWith(site('ov')), 10000) && !(NK in keptOf()),
          'an overview open job for that id reaches it: the address opened, the hold ended, gone from adb.json', (jobs.get(oj5.id).why || jobs.get(oj5.id).state) + '\n' + JSON.stringify(keptOf()));
        STRICT.on = false;
        h5.ch.kill('SIGINT'); await h5.done;
        // (HO fix round: a helper without a name, the number-only form, the page closed and no headset heard by the relay at its
        // start: it asks as adb, saying so; once the relay hears from one headset alone (asked every 30 s, hsFromRelay) its id is
        // taken and saved with the hold, so a helper started again with the page closed asks as it)
        await page.goto('about:blank');
        putHeld(T0, KEY);
        heads = [];
        const h6 = helper(['watch', '--site', site('ov'), '--no-awake'], { BENCH_ADB_REOPEN_MS: '1000' }, 150000);
        ok(await until(() => /kept without its page's id: it asks as adb until the relay hears from one headset alone/.test(h6.out), 20000) && !keptAt(KEY) && keptOf()[KEY] === T0,
          'a helper without a name, the number-only form, no headset heard: it asks as adb until the relay hears from one, said; the hold kept as it was', JSON.stringify(keptOf()) + '\n' + h6.out.slice(-500));
        heads = null;
        ok(await until(() => /The headset k3v9q2ma is the one the relay hears from/.test(h6.out), 40000) && await until(() => keptAt(KEY) && keptAt(KEY).hs === HS && keptAt(KEY).at === T0, 5000),
          'then the relay hears from one headset: its id taken and saved with the hold, its start kept', JSON.stringify(keptOf()) + '\n' + h6.out.slice(-500));
        const nRd = reqs.length;
        ok(await until(() => asksFrom(nRd).length >= 2, 10000) && asksFrom(nRd).every((x) => hsOf(x) === HS && heldAsk(x)), 'every ask as it since, with held=1', asksFrom(nRd).slice(0, 2).join('\n'));
        const oj6 = await api('/api/bench/jobs', { v: 1, label: 'open, the id from the relay', to: 'adb', hs: HS, steps: [{ cmd: 'open' }] });
        ok(await until(() => jobs.get(oj6.id).state === 'done', 30000) && await until(() => page.url().startsWith(site('ov')), 10000) && !(KEY in keptOf()),
          'an open job for it ends the hold: the address opened, gone from adb.json', (jobs.get(oj6.id).why || jobs.get(oj6.id).state) + '\n' + JSON.stringify(keptOf()));
        h6.ch.kill('SIGINT'); await h6.done;
      }
      // (whatever happened above, no hold left for the later rounds' helpers, which open the bench address at their start)
      // (the helper takes the file away when nothing is left in it, as forgetCfg does; the wireless round expects none)
      ok(cfgBefore || !fs.existsSync(CFG), 'no adb.json before: gone again once the hold ended (nothing left in it)', fs.existsSync(CFG) ? fs.readFileSync(CFG, 'utf8') : '');
      try { const c = JSON.parse(fs.readFileSync(CFG, 'utf8')); if (c.held) { delete c.held; if (Object.keys(c).length) fs.writeFileSync(CFG, JSON.stringify(c, null, 2) + '\n'); else fs.rmSync(CFG, { force: true }); } } catch {}
      await page.goto(site('ok') + '#dev=on&bench=on&benchxr=ar');
    }
    r = await helper(['check', '--site', site('ok')]).done;
    ok(r.code === 0 && new RegExp('Bench ' + HS + ' is enter \\(no session\\)').test(r.out), 'check: the page waits for Enter', r.out);
    r = await helper(['enter', '--site', site('ok')]).done;
    const p = await pressOf();
    ok(r.code === 0 && /the page is in AR \(a trusted press\)/.test(r.out) && p && p.n === 1 && p.trusted === true, 'enter: a trusted press at the button, the session (stand-in) starts', r.out + '\n' + JSON.stringify(p));

    await page.goto(site('err') + '#dev=on&bench=on&benchxr=ar');
    r = await helper(['enter', '--site', site('err')]).done;
    const q = await pressOf();
    ok(r.code === 4 && /a trusted press\), but the page could not start the session: /.test(r.out) && q.trusted, 'enter with no WebXR (headless): the press is trusted, the error is said', r.out);

    await page.goto(site('ask') + '#dev=on&bench=on&benchxr=ar');
    r = await helper(['enter', '--site', site('ask')]).done;
    ok(r.code === 4 && /may be asking a question on the headset \(to allow AR for this site\)\. Put it on and allow it once/.test(r.out), 'a permission question that never resolves: said plainly', r.out);

    await page.goto(site('pw') + '#dev=on&bench=on&benchxr=ar');
    r = await helper(['check', '--site', site('pw')]).done;
    ok(r.code === 0 && /is held: the relay wants its password/.test(r.out) && /enter the relay's password in the menu/.test(r.out), "a page waiting for the relay's password: said plainly", r.out);

    await page.goto(site('dialog') + '#dev=on&bench=on&benchxr=ar');
    let dlg = null;
    page.on('dialog', (d) => { dlg = d; });   // a listener keeps Playwright from answering it: the page stays blocked
    r = await helper(['enter', '--site', site('dialog')]).done;
    ok(r.code === 4 && /dialog box/.test(r.out) && /never answers it/.test(r.out), 'a dialog box on the page: reported, not answered', r.out);
    ok(dlg !== null, 'the dialog was still open after the helper left');
    if (dlg) await dlg.dismiss().catch(() => {});
    page.removeAllListeners('dialog');
  }

  if (want('hold')) {
    console.log('A page opened from this computer held against a running helper (EV, SPEC 42.2)');
    const NK = 'name:q3o', HK = 'hw:2G0YC1ZF8B0123', cfgWas = fs.existsSync(CFG);
    const cfgNow = () => { try { return JSON.parse(fs.readFileSync(CFG, 'utf8')); } catch { return {}; } }, heldNow = () => cfgNow().held || {};
    const writeCfgT = (c) => { fs.mkdirSync(path.dirname(CFG), { recursive: true }); fs.writeFileSync(CFG, JSON.stringify(c, null, 2) + '\n'); };
    // (as fleet open writes it: under the name's key and the serial number's, by laptop, the address's origin and path)
    const putLaptop = () => { const c = cfgNow(), v = { at: Date.now(), hs: HS, by: 'laptop', url: 'http://wz.example/view' }; c.held = Object.assign(c.held || {}, { [NK]: v, [HK]: v }); writeCfgT(c); };
    const dropHold = () => { const c = cfgNow(); if (c.held) { delete c.held[NK]; delete c.held[HK]; if (!Object.keys(c.held).length) delete c.held; } writeCfgT(c); };
    const asksFrom = (n) => reqs.slice(n).filter((x) => /\/next\?role=adb/.test(x)), heldAsk = (x) => /&held=1&/.test(x);
    const LAP = /A page was opened from this computer at \d\d:\d\d \(http:\/\/wz\.example\/view\): this helper leaves the headset alone \(no bench page opened, no Enter pressed\) until fleet open --bench q3o, the overview's Bench mode on, or the cloud's send open --to adb\./g;
    const nLap = (w) => (w.out.match(LAP) || []).length;
    // the record's shapes (holdOf, holdWrite, holdUrl)
    const raw = {};
    holdWrite(raw, 'name:a', { at: 5, hs: 'abcdefgh', by: 'laptop', url: holdUrl('https://wz.example/v/x?room=1#s=ABC') });
    const r1 = JSON.stringify(raw);
    holdWrite(raw, 'name:a', null);
    ok(r1 === '{"held":{"name:a":{"at":5,"hs":"abcdefgh","by":"laptop","url":"https://wz.example/v/x"}}}' && JSON.stringify(raw) === '{}' &&
      JSON.stringify(holdOf(JSON.parse(r1), 'name:a')) === '{"at":5,"hs":"abcdefgh","by":"laptop","url":"https://wz.example/v/x"}' && JSON.stringify(holdOf({ held: { k: 7 } }, 'k')) === '{"at":7,"hs":"","by":"overview","url":""}' &&
      holdOf({ held: { k: { at: 7, by: 'someone' } } }, 'k').by === 'overview' && holdOf({ held: { k: { by: 'laptop' } } }, 'k') === null,
      'the hold\'s record: { at, hs, by, url }, a laptop\'s address without its query or hash; the older forms read as the overview\'s; taken away whole', r1 + ' ' + JSON.stringify(raw));
    await page.goto('about:blank');
    // (the helper's own site throughout: a page of it waiting for Enter, which the helper presses before the hold)
    let t0 = await ctx.newPage(); await t0.goto(site('ok') + '#dev=on&bench=on&benchxr=ar');
    const named = () => helper(['watch', '--name', 'q3o', '--site', site('ok'), '--no-awake'], { BENCH_ADB_REOPEN_MS: '1000' }, 150000);
    let w = named();
    await until(() => /Bench k3v9q2ma is idle \(in AR\)/.test(w.out), 20000);
    putLaptop();
    ok(await until(() => nLap(w) === 1, 10000), 'a laptop hold written while the helper runs: taken up within a look, said once', w.out.slice(-600));
    const nA = adbLog().length, nR = reqs.length;
    await t0.close();
    await sleep(8000);
    ok(page.url() === 'about:blank' && !adbCmds(nA).some((l) => /am start/.test(l)) && asksFrom(nR).length >= 2 && asksFrom(nR).every(heldAsk) && nLap(w) === 1,
      'held: its bench page closed for 8 s (the reopen\'s wait here 1 s): nothing opened, held=1 with every ask, the line said once', page.url() + '\n' + adbCmds(nA).filter((l) => /am /.test(l)).join('\n') + '\n' + w.out.slice(-500));
    // (a bench page waiting for Enter, found on while held: never pressed, and it does not end the laptop's hold)
    t0 = await ctx.newPage(); await t0.goto(site('ok') + '#dev=on&bench=on&benchxr=ar');
    await sleep(6000);
    const pn = await t0.evaluate(() => window.HOST.bench.state().press.n);
    ok(pn === 0 && heldNow()[NK] && heldNow()[HK] && !/ends/.test(w.out.split(LAP).pop()), 'a bench page waiting for Enter while held: never pressed, the hold goes on (both keys in adb.json)', pn + '\n' + JSON.stringify(heldNow()) + '\n' + w.out.slice(-500));
    // (the hold taken away on this computer, as fleet open --bench does: released, said; the helper opens nothing itself)
    const nA2 = adbLog().length;
    dropHold();
    ok(await until(() => /The hold was ended on this computer: this helper looks after the bench page again\./.test(w.out), 12000) && !adbCmds(nA2).some((l) => /am start/.test(l)) &&
      await until(async () => (await t0.evaluate(() => window.HOST.bench.state().press.n)) === 1, 15000),
      'the hold taken away in adb.json: released and said, nothing opened by the helper; it looks after the bench page again (its Enter pressed)', w.out.slice(-600));
    // (an open job ends a laptop's hold: both keys gone)
    putLaptop();
    ok(await until(() => nLap(w) === 2, 10000), 'held again', w.out.slice(-300));
    const oj = await api('/api/bench/jobs', { v: 1, label: 'open, the cloud\'s send open --to adb', to: 'adb', hs: HS, steps: [{ cmd: 'open' }] });
    ok(await until(() => jobs.get(oj.id).state === 'done', 30000) && /The hold of a page opened from this computer ends: the overview \(or the cloud\) asked to open the bench page\./.test(w.out) && !heldNow()[NK] && !heldNow()[HK],
      'an open job ends a laptop\'s hold: said, both keys gone from adb.json', (jobs.get(oj.id).why || jobs.get(oj.id).state) + '\n' + JSON.stringify(heldNow()) + '\n' + w.out.slice(-500));
    w.ch.kill('SIGINT'); await w.done;
    // (a helper started with a laptop's hold kept: its line, nothing opened)
    await t0.close();
    for (const p of ctx.pages()) if (p !== page) await p.close();
    await page.goto('about:blank');
    putLaptop();
    const nA3 = adbLog().length, nR3 = reqs.length;
    w = named();
    ok(await until(() => nLap(w) === 1, 20000), 'started with a laptop\'s hold kept: its line at the start', w.out.slice(-600));
    await sleep(6000);
    ok(page.url() === 'about:blank' && !adbCmds(nA3).some((l) => /am start/.test(l)) && asksFrom(nR3).length >= 2 && asksFrom(nR3).every(heldAsk), 'nothing opened at its start nor after the wait, held=1 with every ask',
      page.url() + '\n' + adbCmds(nA3).filter((l) => /am /.test(l)).join('\n') + '\n' + w.out.slice(-400));
    w.ch.kill('SIGINT'); await w.done;
    dropHold();
    // (EV look, hold-lock hold-4) a helper without --name, its headset named q3o in the fleet: an open job ends the laptop's hold
    // under both keys, the name's too
    { const c = cfgNow(); c.fleet = { q3o: { addr: '192.168.1.31:5555', serial: HK.slice(3), model: 'Quest 3', how: 'tcpip', at: '2026-12-08T10:00:00.000Z' } }; writeCfgT(c); }
    putLaptop();
    t0 = await ctx.newPage(); await t0.goto(site('ok') + '#dev=on&bench=on&benchxr=ar');
    w = helper(['watch', '--site', site('ok'), '--no-awake'], { BENCH_ADB_REOPEN_MS: '1000' }, 150000);
    await until(() => /A page was opened from this computer/.test(w.out), 20000);
    const oj2 = await api('/api/bench/jobs', { v: 1, label: 'open, unnamed', to: 'adb', hs: HS, steps: [{ cmd: 'open' }] });
    ok(await until(() => jobs.get(oj2.id).state === 'done', 30000) && !heldNow()[NK] && !heldNow()[HK],
      'a helper without --name: an open job ends the laptop\'s hold under the serial number\'s key and the fleet name\'s (hold-lock hold-4)', JSON.stringify(heldNow()) + '\n' + w.out.slice(-400));
    w.ch.kill('SIGINT'); await w.done;
    await t0.close();
    for (const p of ctx.pages()) if (p !== page) await p.close();
    // (hold-lock hold-10) adb.json that does not read at the helper's start: the hold unknown, no bench page opened at the start
    await page.goto('about:blank');
    const goodC = fs.readFileSync(CFG, 'utf8');
    fs.writeFileSync(CFG, '{');
    const nA4 = adbLog().length;
    w = helper(['watch', '--site', site('ok'), '--no-awake'], { BENCH_ADB_REOPEN_MS: '1000' }, 150000);
    await until(() => /whether a hold stands is not known, so no bench page is opened at the start/.test(w.out), 20000);
    await sleep(4000);
    const noOpen = !adbCmds(nA4).some((l) => /am start/.test(l));
    w.ch.kill('SIGINT'); await w.done;
    fs.writeFileSync(CFG, goodC);
    ok(noOpen && /could not be read \(not JSON\): whether a hold stands is not known, so no bench page is opened at the start/.test(w.out),
      'adb.json that does not read at the helper\'s start (read again after 200 ms): the hold unknown, said, no bench page opened at the start (hold-lock hold-10)', w.out.slice(-500));
    { const c = cfgNow(); delete c.fleet; writeCfgT(c); }
    { const c = cfgNow(); if (!cfgWas && !Object.keys(c).length) fs.rmSync(CFG, { force: true }); }
    await page.goto(site('ok') + '#dev=on&bench=on&benchxr=ar');
  }

  if (want('watch')) {
    console.log('Watching (awake, Enter after each load, jobs, statistics, Ctrl+C)');
    await page.goto('about:blank');
    const before = adbLog().length;
    // (an adb job queued before the helper has seen any page: taken at its first ask, as 'adb')
    const early = await api('/api/bench/jobs', { v: 1, label: 'early', to: 'adb', steps: [{ cmd: 'devshot', n: 1 }] });
    const w = helper(['watch', '--site', site('sk'), '--press-gap', '2'], { SHIM_SKEW_MS: String(HSKEW) }, 120000);
    ok(await until(() => jobs.get(early.id).state === 'done', 15000) && !reqs.some((x) => /\/next\?[^ ]*hs=(&| )/.test(x)), 'an adb job before any page is known: taken within seconds, never asked with an empty id', w.out + '\n' + reqs.filter((x) => /next/.test(x)).slice(0, 3).join('\n'));
    const entered = (k) => until(async () => (w.out.match(/the page is in AR/g) || []).length >= k, 25000);
    ok(await entered(1), 'watch: opens the address and presses Enter', w.out);
    await page.reload();
    ok(await entered(2) && (await pressOf()).trusted === true, 're-entry after a reload: pressed again, trusted', w.out);

    // a page job, as the page posts it: taken, a result with its seconds (on the headset's clock)
    const now = Date.now() + HSKEW;
    const pj = await api('/api/bench/jobs', { v: 1, label: 'stand-in page job', to: 'page', need: 'any', steps: [{ cmd: 'measure', sec: 2 }, { cmd: 'wait', sec: 1 }] });
    const taken = await api('/api/bench/next?hs=' + HS + '&xr=ar&wait=1');
    ok(taken && taken.job && taken.job.id === pj.id, 'the page job is taken by the stand-in page');
    await api('/api/bench/jobs/' + pj.id + '/result', { hs: HS, ok: true, why: '', t0: now - 6000, t1: now - 500, report: {},
      steps: [{ i: 0, cmd: 'measure', ok: true, t0: now - 6000, t1: now - 3000, out: {} }, { i: 1, cmd: 'wait', ok: true, t0: now - 3000, t1: now - 500, out: {} }] });
    const skip = await api('/api/bench/jobs', { v: 1, label: 'no statistics wanted', adb: false, steps: [{ cmd: 'report' }] });
    await api('/api/bench/next?hs=' + HS + '&xr=ar&wait=1');
    await api('/api/bench/jobs/' + skip.id + '/result', { hs: HS, ok: true, why: '', t0: now - 4000, t1: now - 1000, steps: [] });
    // the helper's own job
    const target = await api('/api/bench/jobs', { v: 1, label: 'statistics asked for later', need: 'vr', steps: [{ cmd: 'report' }] });
    const aj = await api('/api/bench/jobs', { v: 1, label: 'devshot', to: 'adb', steps: [{ cmd: 'devshot', n: 2 }, { cmd: 'vrapi', from: now - 4000, to: now }, { cmd: 'nonsense', soft: true }, { cmd: 'vrapi', from: now - 4000, to: now, job: target.id }, { cmd: 'vrapi', sec: 5 }, { cmd: 'vrapi' }] });

    ok(await until(() => jobs.get(pj.id).adb, 20000), 'frame statistics attached to the page job', w.out);
    const A = jobs.get(pj.id).adb || {};
    ok(A.vrapi && A.vrapi.n >= 3 && A.vrapi.per.length === 2 && A.vrapi.all.fps > 50 && A.vrapi.rows.length === A.vrapi.n && /[1-9]\d* unreadable/.test(A.notes) && A.vrapi.fields.includes('NewField'),
      'the statistics: lines of the three shapes in the job\'s seconds, one entry a step, unreadable lines counted, unknown fields named', JSON.stringify(A).slice(0, 800));
    ok(/battery 87 %, charging \(AC\), 31\.2 C/.test(A.notes || '') && A.vrapi && A.vrapi.battery && A.vrapi.battery.level === 87 && A.vrapi.battery.charging === true, 'the battery and charging go with the statistics (in the notes and as vrapi.battery)', A.notes);
    ok(await until(() => jobs.get(aj.id).state !== 'running' && jobs.get(aj.id).state !== 'queued', 20000), 'the helper\'s own job ends', w.out);
    const J = jobs.get(aj.id);
    const ds = (J.devshots || [])[0];
    ok(J.state === 'done' && ds && ds.png && ds.n === 2 && J.result.steps[0].out.how === 'screencap', 'devshot: the capture service refused, the screencap posted as a PNG', JSON.stringify(J.result));
    ok(J.result.steps[1].ok && J.adb && J.adb.vrapi && J.result.steps[2].ok === false && /not a helper command/.test(J.result.steps[2].err), 'vrapi step posted; an unknown command fails softly', JSON.stringify(J.result.steps));
    const T = jobs.get(target.id), s3 = J.result.steps[3] || {};
    ok(s3.ok && s3.out.onto === target.id && T.adb && T.adb.vrapi && T.adb.vrapi.n >= 3 && s3.out.all && s3.out.all.fps > 50, 'vrapi with job: the statistics go onto that job, the summary into the step', JSON.stringify(s3));
    // (v238: a vrapi step without from and to: the last sec seconds, 30 by default, on the headset's clock)
    const s4 = J.result.steps[4] || {}, s5 = J.result.steps[5] || {};
    ok(s4.ok && s4.out.to - s4.out.from === 5000 && Math.abs(s4.out.to - (Date.now() + HSKEW)) < 60000 && s5.ok && s5.out.to - s5.out.from === 30000 && s5.out.n >= 3, 'vrapi without from and to: the last sec seconds (5), else the last 30, on the headset\'s clock', JSON.stringify([s4, s5]).slice(0, 600));
    await sleep(6000);
    ok(jobs.get(skip.id).adb === false, 'a job with adb: false gets no statistics');

    w.ch.kill('SIGINT');
    const r = await w.done;
    const log = adbLog().slice(before).split('\n').filter(Boolean).map((l) => JSON.parse(l).join(' '));
    const iOn = log.findIndex((l) => /prox_close/.test(l)), iOff = log.findIndex((l) => /automation_disable/.test(l));
    ok(r.code === 130 && iOn >= 0 && iOff > iOn && /The headset may sleep again/.test(r.out), 'Ctrl+C: the awake setting is put back', 'code ' + r.code + '\n' + log.join('\n'));
    ok(log.some((l) => /forward --remove tcp:\d+/.test(l)), 'Ctrl+C: the port forward is removed');
  }

  if (want('relayid')) {
    console.log('The page\'s id from the relay when the page cannot be read (v238)');
    await page.goto('about:blank');
    const n0 = reqs.length;
    const r = await helper(['watch', '--once', '--no-awake', '--site', site('none')]).done;
    const asks = reqs.slice(n0).filter((x) => /\/next\?role=adb/.test(x));
    ok(/The headset k3v9q2ma is the one the relay hears from/.test(r.out) && asks.length && asks.every((x) => x.includes('hs=' + HS + '&')), 'no page to read: the helper takes the one headset the relay hears from and asks for its jobs as its helper', r.out + '\n' + asks.join('\n'));
    // (v251: a phone's page is no headset's: the one page heard is a phone's, so the helper keeps asking as adb)
    heads = [{ hs: 'phonpg01', seen: Date.now(), ago: 1, report: { device: 'phone' } }];
    const n1 = reqs.length;
    const r2 = await helper(['watch', '--once', '--no-awake', '--site', site('none')]).done;
    heads = null;
    const asks2 = reqs.slice(n1).filter((x) => /\/next\?role=adb/.test(x));
    ok(!/is the one the relay hears from/.test(r2.out) && asks2.length && asks2.every((x) => x.includes('hs=adb&')), "the one page heard is a phone's: not taken for the headset, the helper asks as adb", r2.out + '\n' + asks2.join('\n'));
  }

  if (want('zoom')) {
    console.log('A page at twice the pixels, and pinch-zoomed');
    await page.goto('about:blank');
    const ctx2 = await browser.newContext({ viewport: { width: 800, height: 600 }, deviceScaleFactor: 2 });
    const p2 = await ctx2.newPage();
    const pressOf2 = () => p2.evaluate(() => window.HOST.bench.state().press).catch(() => null);
    await p2.goto(site('ok') + '#dev=on&bench=on&benchxr=ar');
    let r = await helper(['enter', '--site', site('ok')]).done;
    ok(r.code === 0 && (await pressOf2()).trusted === true, 'device pixel ratio 2: the press lands, trusted', r.out);
    const cdp = await ctx2.newCDPSession(p2);
    await p2.reload();
    await cdp.send('Emulation.setPageScaleFactor', { pageScaleFactor: 1.5 });
    await sleep(300);
    r = await helper(['enter', '--site', site('ok')]).done;
    const z = await pressOf2();
    ok(r.code === 0 && z.n === 1 && z.trusted === true, 'pinch-zoomed 150 % with the button in view: the press lands', r.out + '\n' + JSON.stringify(z) + ' ' + JSON.stringify(await p2.evaluate(() => [visualViewport.scale, visualViewport.offsetLeft, visualViewport.offsetTop])));
    await p2.reload();
    await cdp.send('Emulation.setPageScaleFactor', { pageScaleFactor: 4 });
    await sleep(300);
    r = await helper(['enter', '--site', site('ok')]).done;
    ok(r.code === 4 && /out of view \(the page is zoomed in 400 %/.test(r.out) && (await pressOf2()).n === 0, 'zoomed in so far the button is out of view: said, no press', r.out);
    await ctx2.close();
  }

  if (want('wireless')) {
    console.log('Wireless (so the headset can charge)');
    setNet({});
    const ADDR = '192.168.1.23:5555';
    let n0 = adbLog().length;
    let r = await helper(['wireless'], { SHIM_WIFI: 'none' }).done;
    ok(r.code === 3 && /on no Wi-Fi/.test(r.out) && /join the same Wi-Fi/.test(r.out) && !adbCmds(n0).some((l) => /tcpip/.test(l)) && !fs.existsSync(CFG), 'wireless on no Wi-Fi: said plainly, nothing switched, nothing remembered', r.out);
    r = await helper(['wireless'], { SHIM_WIFI_AUTH: 'unauth' }).done;
    ok(r.code === 3 && /answered over Wi-Fi at 192\.168\.1\.23:5555 but has not allowed this computer/.test(r.out) && /look for the question about debugging/.test(r.out) && !fs.existsSync(CFG), 'wireless, the headset not allowing this computer over Wi-Fi: what to do, nothing remembered', r.out);
    shim('disconnect');
    n0 = adbLog().length;
    r = await helper(['wireless']).done;
    const cfgText = fs.existsSync(CFG) ? fs.readFileSync(CFG, 'utf8') : '{}', cfg = JSON.parse(cfgText), L = adbCmds(n0);
    ok(r.code === 0 && L.includes('-s 2G0YC1ZF8B0123 shell ip -f inet addr show wlan0') && L.includes('-s 2G0YC1ZF8B0123 tcpip 5555') && L.includes('connect ' + ADDR) &&
      cfg.addr === ADDR && cfg.serial === '2G0YC1ZF8B0123' && !cfgText.includes(TOKEN) && !/NOTES|token|password/i.test(cfgText) &&
      /Unplug the cable and put the headset on its charger/.test(r.out) && /Run: node tools\/bench\/adb\/adb\.mjs watch/.test(r.out) && /After a headset restart wireless adb is off/.test(r.out),
      'wireless: its Wi-Fi address, tcpip, connect, remembered outside the repository (no password), the next steps said', r.out + '\n' + L.join('\n') + '\n' + cfgText);
    r = await helper(['check']).done;
    ok(r.code === 0 && /Headset: 192\.168\.1\.23:5555 \(Quest_3, over Wi-Fi; also on the cable\)/.test(r.out) && !/more than one/.test(r.out), 'one headset on the cable and over Wi-Fi: one headset, the remembered Wi-Fi one taken', r.out);
    r = await helper(['check', '--serial', '2G0YC1ZF8B0123']).done;
    ok(r.code === 0 && /Headset: 2G0YC1ZF8B0123 \(Quest_3\)/.test(r.out), '--serial still wins', r.out);
    r = await helper(['check'], { SHIM_WIFI_SERIAL: 'OTHERSERIAL1' }).done;
    ok(r.code === 0 && /Headset: 192\.168\.1\.23:5555 \(Quest_3, over Wi-Fi; also on the cable\)/.test(r.out) && !/more than one/.test(r.out), 'another serial number over Wi-Fi: the remembered headset on the cable and its remembered address are still one headset', r.out);
    r = await helper(['check'], { SHIM_DEVICES: 'two' }).done;
    ok(r.code === 3 && /more than one device/.test(r.out) && /--serial/.test(r.out), 'a second Quest on the cable beside the remembered pair: more than one device, say --serial', r.out);
    // (the cable out and adb's server no longer connected to it, as after the computer restarted)
    shim('disconnect');
    n0 = adbLog().length;
    r = await helper(['check'], { SHIM_DEVICES: 'wifi' }).done;
    ok(r.code === 0 && /Headset: 192\.168\.1\.23:5555 \(Quest_3, over Wi-Fi\)/.test(r.out) && adbCmds(n0).includes('connect ' + ADDR), 'no cable: the remembered address connected to first, quietly, then on as before', r.out);
    shim('disconnect');
    setNet({ restart: true });
    r = await helper(['check'], { SHIM_DEVICES: 'wifi' }).done;
    ok(r.code === 3 && /Wireless adb is off after a restart: plug the cable in once and run: node tools\/bench\/adb\/adb\.mjs wireless/.test(r.out), 'after a headset restart (connection refused): plug the cable in once and run wireless', r.out);
    setNet({});

    await page.goto(site('ok') + '#dev=on&bench=on&benchxr=ar');
    const w = helper(['watch', '--no-awake', '--site', site('ok')], { SHIM_DEVICES: 'wifi' }, 200000);
    const count = (re) => (w.out.match(re) || []).length;
    ok(await until(() => /the page is in AR/.test(w.out), 25000) && /Watching 192\.168\.1\.23:5555/.test(w.out), 'watch over Wi-Fi: the headset found by itself, Enter pressed', w.out);
    ok(/Battery: 87 %, charging \(AC\), 31\.2 C\./.test(w.out), 'watch: the battery in the log at the start', w.out);
    setNet({ down: true });
    ok(await until(() => /Lost the headset 192\.168\.1\.23:5555/.test(w.out), 15000), 'the headset drops: one line', w.out);
    const lj = await api('/api/bench/jobs', { v: 1, label: 'while lost', to: 'adb', steps: [{ cmd: 'devshot', n: 1 }] });
    await sleep(4000);
    // (queued at the relay, or taken by a long ask already under way and held until the headset is back)
    ok(/^(queued|running)$/.test(jobs.get(lj.id).state) && !jobs.get(lj.id).devshots && count(/Lost the headset/g) === 1, "while lost: the helper's jobs wait, and the loss is said once", jobs.get(lj.id).state + '\n' + w.out);
    const nBack = adbLog().length;
    setNet({ battery: { level: 15, status: 3, ac: false, usb: false } });
    ok(await until(() => /The headset is back: 192\.168\.1\.23:5555 over Wi-Fi/.test(w.out), 30000), 'it comes back: reconnected by itself, one line', w.out);
    ok(await until(() => adbCmds(nBack).some((l) => /forward tcp:0 localabstract:chrome_devtools_remote/.test(l)), 15000), 'after the reconnect the DevTools forward is set up again', adbCmds(nBack).join('\n'));
    ok(await until(() => jobs.get(lj.id).state === 'done', 20000), 'the job that waited runs once the headset is back', jobs.get(lj.id).state + '\n' + w.out);
    ok(/Battery: 15 %, not charging, 31\.2 C\./.test(w.out) && /below 20 % and not charging/.test(w.out), 'a battery change of 5 % or more and the charging: logged; below 20 % not charging: a warning', w.out);
    setNet({ down: true });
    ok(await until(() => count(/Lost the headset/g) === 2, 15000), 'a second drop: one line again', w.out);
    setNet({ restart: true });
    ok(await until(() => /Wireless adb is off after a restart: plug the cable in once and run: node tools\/bench\/adb\/adb\.mjs wireless/.test(w.out), 30000), 'a headset restart while watching: said what to do', w.out);
    setNet({});   // (the owner plugged the cable in once and ran wireless)
    ok(await until(() => count(/The headset is back/g) === 2, 70000) && count(/Wireless adb is off after a restart/g) === 1, 'back after the restart; the restart said once', w.out);
    w.ch.kill('SIGINT');
    const wr = await w.done;
    ok(wr.code === 130 && !/\] Error:|TypeError|ReferenceError|uncaught/.test(wr.out), 'never a crash through all of it', 'code ' + wr.code + '\n' + w.out);

    n0 = adbLog().length;
    r = await helper(['wireless', 'off']).done;
    ok(r.code === 0 && adbCmds(n0).includes('-s ' + ADDR + ' usb') && adbCmds(n0).includes('disconnect ' + ADDR) && !fs.existsSync(CFG) && /Forgot the Wi-Fi address 192\.168\.1\.23:5555/.test(r.out), 'wireless off: adb usb, disconnect, the address forgotten', r.out + '\n' + adbCmds(n0).join('\n'));
    n0 = adbLog().length;
    r = await helper(['check']).done;
    ok(r.code === 0 && /Headset: 2G0YC1ZF8B0123 \(Quest_3\)/.test(r.out) && !adbCmds(n0).some((l) => /^connect/.test(l)), 'after wireless off: the cable, no connect tried', r.out);
  }

  // (the stand-in hands a page job to whichever page asks first: what earlier rounds left queued is cancelled first)
  const clearQueue = () => { for (const j of jobs.values()) if (j.state === 'queued') j.state = 'cancelled'; };

  if (want('phone')) {
    console.log('A phone on the helper (SPEC 26)');
    setNet({}); clearQueue();
    let r = await helper(['check'], { SHIM_DEVICES: 'phone' }).done;
    ok(r.code === 3 && /does not say it is a Quest/.test(r.out), 'a lone phone without --phone: still refused, as before', r.out);
    r = await helper(['check'], { SHIM_DEVICES: 'both' }).done;
    ok(r.code === 0 && /Headset: 2G0YC1ZF8B0123 \(Quest_3\)/.test(r.out), 'a Quest and a phone, no --phone: the Quest is taken', r.out);
    r = await helper(['check', '--phone'], { SHIM_DEVICES: 'both' }).done;
    ok(r.code === 0 && new RegExp('Phone: ' + PHONE + ' \\(Pixel_8\\)').test(r.out) && /Thermal status: 1 /.test(r.out) && /the browser: Chrome\./.test(r.out) && /The phone is awake/.test(r.out), '--phone beside a Quest: the phone found, the Quest ignored; its thermal status and whether it is awake', r.out);
    r = await helper(['check', '--phone'], { SHIM_DEVICES: 'one' }).done;
    ok(r.code === 3 && /No phone found by adb \(it sees only 2G0YC1ZF8B0123/.test(r.out), '--phone with only a Quest: no phone, exit 3', r.out);

    await page.goto('about:blank');
    let n0 = adbLog().length;
    r = await helper(['open', '--phone', '--site', site('ph')], { SHIM_DEVICES: 'both' }).done;
    await until(async () => page.url().includes('/ph/'), 5000);
    ok(r.code === 0 && adbCmds(n0).some((l) => l === '-s ' + PHONE + " shell am start -a android.intent.action.VIEW -d '" + site('ph') + "#dev=on&bench=on' com.android.chrome") && page.url() === site('ph') + '#dev=on&bench=on',
      "open --phone: Chrome (com.android.chrome) started at the bench address, no benchxr", adbCmds(n0).join('\n') + '\n' + r.out);
    await page.goto('about:blank');
    n0 = adbLog().length;
    r = await helper(['open', '--phone', '--browser', 'com.chrome.beta', '--site', site('ph')], { SHIM_DEVICES: 'both' }).done;
    ok(r.code === 0 && adbCmds(n0).some((l) => /am start .* com\.chrome\.beta$/.test(l)) && /in Chrome Beta\./.test(r.out), 'open --phone --browser com.chrome.beta: that browser', r.out);
    ok((await helper(['check', '--phone', '--browser', "it's not a package"], { SHIM_DEVICES: 'both' }).done).code === 1, '--browser takes a package name only');
    // (SPEC 26.2: a DevTools socket that cannot be tied to the --browser given is left alone; the stand-in's names no package)
    await page.goto(site('ph') + '#dev=on&bench=on');
    r = await helper(['check', '--phone', '--browser', 'com.chrome.beta', '--site', site('ph')], { SHIM_DEVICES: 'both' }).done;
    const r2 = await helper(['check', '--phone', '--site', site('ph')], { SHIM_DEVICES: 'both' }).done;
    ok(/chrome_devtools_remote \(not tied to com\.chrome\.beta\)/.test(r.out) && !/not tied/.test(r2.out), "--browser com.chrome.beta: the plain Chrome socket, not tied to it, left alone (without --browser it is used)", r.out + '\n' + r2.out);
    await page.goto('about:blank');

    // asleep: the wake-up key and the keyguard at the start of a watch
    setNet({ asleep: true });
    n0 = adbLog().length;
    await page.goto(site('ph') + '#dev=on&bench=on');
    r = await helper(['watch', '--once', '--phone', '--site', site('ph')], { SHIM_DEVICES: 'both' }, 40000).done;
    const L0 = adbCmds(n0);
    ok(L0.includes('-s ' + PHONE + ' shell input keyevent KEYCODE_WAKEUP') && L0.includes('-s ' + PHONE + ' shell wm dismiss-keyguard') && /The phone was asleep \(Asleep\): woken/.test(r.out) && !L0.some((l) => /prox_close|vrpowermanager/.test(l)),
      'the phone asleep: woken and its keyguard dismissed (no Quest broadcast, no setting changed)', L0.join('\n') + '\n' + r.out);
    setNet({});

    // the watch: its page's own hs and kind=phone, a devshot through DevTools, record refused, a Quest's job left alone,
    // its rows onto its page's job
    const qj = await api('/api/bench/jobs', { v: 1, label: "the Quest's", to: 'adb', steps: [{ cmd: 'devshot', n: 1 }] });
    const n1 = adbLog().length, q0 = reqs.length, t0w = Date.now();
    const w = helper(['watch', '--phone', '--site', site('ph')], { SHIM_DEVICES: 'both' }, 120000);
    ok(await until(() => reqs.slice(q0).some((x) => x.includes('/next?role=adb&hs=' + HS + '&kind=phone')), 20000), "the phone's helper asks with its page's own hs and kind=phone", reqs.slice(q0).filter((x) => /next/.test(x)).join('\n') + '\n' + w.out);
    const dj = await api('/api/bench/jobs', { v: 1, label: 'phone devshot', to: 'adb', kind: 'phone', steps: [{ cmd: 'devshot', n: 1 }] });
    const rj = await api('/api/bench/jobs', { v: 1, label: 'phone record', to: 'adb', kind: 'phone', steps: [{ cmd: 'record' }] });
    ok(await until(() => /^(done|failed)$/.test(jobs.get(dj.id).state) && /^(done|failed)$/.test(jobs.get(rj.id).state), 30000), "the phone's jobs end", w.out);
    const D = jobs.get(dj.id), Rj = jobs.get(rj.id), Ln = adbCmds(n1);
    ok(D.state === 'done' && D.devshots && D.devshots[0].png && D.result.steps[0].out.how === 'devtools' && !Ln.some((l) => /screencap|metacam/.test(l)), "devshot on the phone: the bench page's picture through DevTools, never screencap or a capture service", JSON.stringify(D.result) + '\n' + Ln.join('\n'));
    ok(Rj.state === 'failed' && /not on a phone/.test(Rj.result.steps[0].err) && !Ln.some((l) => /screenrecord/.test(l)), 'record on the phone: refused (not on a phone)', JSON.stringify(Rj.result));
    ok(jobs.get(qj.id).state === 'queued', "a Quest's adb job (kind quest) is left to the Quest's helper", jobs.get(qj.id).state);
    jobs.get(qj.id).state = 'cancelled';
    ok(!Ln.some((l) => /logcat|prox_close/.test(l)) && !/the relay hears from/.test(w.out), 'no VrApi log read on the phone, no Quest broadcast, and its id never taken from the relay', Ln.filter((l) => /logcat|prox/.test(l)).join('\n'));
    // (a page job of the phone's page: taken and ended by the stand-in page; the rows of its seconds attached as phone)
    await until(() => Date.now() - t0w > 20000, 25000);
    const pj = await api('/api/bench/jobs', { v: 1, label: 'phone page job', to: 'page', need: 'page', steps: [{ cmd: 'measure', sec: 2 }] });
    await api('/api/bench/next?hs=' + HS + '&wait=1');
    const e1 = Date.now() - 6500;
    await api('/api/bench/jobs/' + pj.id + '/result', { hs: HS, ok: true, why: '', t0: t0w, t1: e1, steps: [{ i: 0, cmd: 'measure', ok: true, t0: t0w, t1: e1, out: {} }] });
    ok(await until(() => jobs.get(pj.id).adb, 20000), "the phone's statistics attached to its page's job", w.out);
    const PA = jobs.get(pj.id).adb || {};
    ok(PA.vrapi === null && PA.phone && PA.phone.n >= 2 && PA.phone.cols.join() === 't,level,tempC,thermal' && PA.phone.all.tempC0 === 31.2 && PA.phone.all.thermalMax === 1 && PA.phone.all.level0 === 87 && PA.phone.rows.every((x) => x[0] >= t0w && x[0] <= e1),
      "the phone's rows: battery and thermal status every 5 s in the job's seconds, vrapi null", JSON.stringify(PA).slice(0, 600));
    w.ch.kill('SIGINT');
    const wr = await w.done;
    ok(wr.code === 130 && !adbCmds(n1).some((l) => /automation_disable/.test(l)) && !/\] Error:|TypeError|ReferenceError/.test(wr.out), "Ctrl+C: the phone's helper stops, nothing to put back", wr.out);
  }

  if (want('traces')) {
    console.log('Traces (SPEC 27)');
    setNet({}); clearQueue();
    const KEEP = path.join(RUN, 'traces'), TMPD = path.join(RUN, 'tmp-trace');
    fs.mkdirSync(TMPD, { recursive: true });
    await page.goto(site('tr') + '#dev=on&bench=on&benchxr=ar');
    // a page job at its step 0; the trace waits for step 1, then traces 2 s
    const pj = await api('/api/bench/jobs', { v: 1, label: 'traced page job', to: 'page', need: 'any', steps: [{ cmd: 'wait', sec: 5 }, { cmd: 'measure', sec: 2 }] });
    await api('/api/bench/next?hs=' + HS + '&wait=1');
    await api('/api/bench/jobs/' + pj.id + '/progress', { hs: HS, step: 0, of: 2, note: 'wait' });
    const tj = await api('/api/bench/jobs', { v: 1, label: 'trace', to: 'adb', steps: [{ cmd: 'trace', sec: 2, job: pj.id, step: 1 }] });
    const w = helper(['watch', '--once', '--no-awake', '--site', site('tr'), '--keep-traces', KEEP], { TMPDIR: TMPD }, 90000);
    await until(() => /Trace: waiting for job/.test(w.out), 20000);
    await sleep(2500);
    const p1 = Date.now();
    await api('/api/bench/jobs/' + pj.id + '/progress', { hs: HS, step: 1, of: 2, note: 'measure' });
    ok(await until(() => /^(done|failed)$/.test(jobs.get(tj.id).state), 40000), 'the trace job ends', w.out);
    await w.done;
    const T = jobs.get(tj.id), o = (T.result && T.result.steps[0] && T.result.steps[0].out) || {}, os_ = JSON.stringify(o), main = (o.threads || []).find((t) => t.name === 'CrRendererMain');
    ok(T.state === 'done' && o.t0 >= p1 - 100 && o.t0 - p1 < 3000 && o.sec >= 1.8 && o.sec < 4, "started on the page job's progress reaching the step, then traced its seconds", JSON.stringify(T.result).slice(0, 600) + '\n' + w.out);
    ok(main && main.busyMs > 0 && o.frame && o.frame.raf > 0 && o.frame.rafMs != null && o.events > 0 && Array.isArray(o.cats) && o.cats.includes('devtools.timeline') && !o.cats.includes('blink.user_timing') && os_.length <= 64 * 1024,
      'reduced to a table: CrRendererMain busy, animation frames above 0, within 64 KB (' + os_.length + ' bytes; categories ' + (o.cats || []).join(', ') + ')', os_.slice(0, 1500));
    ok(!JSON.stringify(T).includes(MARK) && !/secret|127\.0\.0\.1|http/.test(os_), "the page's own mark name, addresses and arguments are in nothing sent to the relay", os_.slice(0, 600));
    const kept = fs.existsSync(KEEP) ? fs.readdirSync(KEEP) : [];
    ok(kept.length === 1 && kept[0] === tj.id + '.trace.json' && JSON.parse(fs.readFileSync(path.join(KEEP, kept[0]), 'utf8')).traceEvents.length === o.events && new RegExp('The raw trace is kept in ').test(w.out),
      '--keep-traces: the raw trace saved there, every event', kept.join());
    // (without --keep-traces: no raw trace anywhere; a trace with no job starts at once)
    const tj2 = await api('/api/bench/jobs', { v: 1, label: 'trace now', to: 'adb', steps: [{ cmd: 'trace', sec: 1 }] });
    await helper(['watch', '--once', '--no-awake', '--site', site('tr')], { TMPDIR: TMPD }, 60000).done;
    const T2 = jobs.get(tj2.id);
    const rawAnywhere = (d) => fs.readdirSync(d, { recursive: true }).some((f) => /\.trace\.json$/.test(String(f)));
    ok(T2.state === 'done' && T2.result.steps[0].out.events > 0 && !rawAnywhere(TMPD) && fs.readdirSync(KEEP).length === 1, 'a trace with no job: at once; without --keep-traces no raw trace is written', JSON.stringify(T2.result).slice(0, 400));
    // (v251: a --keep-traces folder this computer refuses, here under a file: the trace still taken, the loss said)
    const NOTDIR = path.join(RUN, 'a-file');
    fs.writeFileSync(NOTDIR, 'x');
    const tjk = await api('/api/bench/jobs', { v: 1, label: 'trace kept nowhere', to: 'adb', steps: [{ cmd: 'trace', sec: 1 }] });
    const wk = await helper(['watch', '--once', '--no-awake', '--site', site('tr'), '--keep-traces', path.join(NOTDIR, 'traces')], { TMPDIR: TMPD }, 60000).done;
    const TK = jobs.get(tjk.id), ok_ = TK.result && TK.result.steps[0];
    ok(TK.state === 'done' && ok_.out.events > 0 && /the raw trace could not be kept/.test(ok_.out.notes) && /The raw trace could not be kept in /.test(wk.out), '--keep-traces refused by this computer: the trace taken, the raw trace\'s loss said', JSON.stringify(TK.result).slice(0, 400) + '\n' + wk.out);
    // a job that ended before the step
    const pj3 = await api('/api/bench/jobs', { v: 1, label: 'ends early', to: 'page', need: 'any', steps: [{ cmd: 'report' }, { cmd: 'report' }, { cmd: 'report' }] });
    await api('/api/bench/next?hs=' + HS + '&wait=1');
    await api('/api/bench/jobs/' + pj3.id + '/result', { hs: HS, ok: true, why: '', t0: Date.now() - 1000, t1: Date.now(), steps: [] });
    const tj3 = await api('/api/bench/jobs', { v: 1, label: 'trace late', to: 'adb', steps: [{ cmd: 'trace', sec: 1, job: pj3.id, step: 2 }] });
    await helper(['watch', '--once', '--no-awake', '--site', site('tr')], { TMPDIR: TMPD }, 60000).done;
    ok(jobs.get(tj3.id).state === 'failed' && /the job ended before step 3/.test(jobs.get(tj3.id).why), 'a page job that ended first: the job ended before step n', jobs.get(tj3.id).why);
    // a job that never gets there: 60 s, then said
    const pj4 = await api('/api/bench/jobs', { v: 1, label: 'stuck', to: 'page', need: 'any', steps: [{ cmd: 'report' }, { cmd: 'report' }] });
    await api('/api/bench/next?hs=' + HS + '&wait=1');
    await api('/api/bench/jobs/' + pj4.id + '/progress', { hs: HS, step: 0, of: 2, note: 'report' });
    const tj4 = await api('/api/bench/jobs', { v: 1, label: 'trace never', to: 'adb', steps: [{ cmd: 'trace', sec: 1, job: pj4.id, step: 1 }] });
    const s4 = Date.now();
    await helper(['watch', '--once', '--no-awake', '--site', site('tr')], { TMPDIR: TMPD }, 110000).done;
    ok(jobs.get(tj4.id).state === 'failed' && /the job had not reached step 2 in 60 s/.test(jobs.get(tj4.id).why) && Date.now() - s4 >= 59000, 'a job that never reaches the step: given up after 60 s, said', jobs.get(tj4.id).why);
    jobs.get(pj4.id).state = 'cancelled';
    // (the traced page job ends here too: left running, it made the care section's preflight refuse as a measuring job, SPEC 40)
    jobs.get(pj.id).state = 'cancelled';
  }

  if (want('record')) {
    console.log('Screen recording, an experiment (SPEC 29)');
    setNet({}); clearQueue();
    const TMPD = path.join(RUN, 'tmp-rec'), BIN0 = path.join(RUN, 'emptybin');
    fs.mkdirSync(TMPD, { recursive: true }); fs.mkdirSync(BIN0, { recursive: true });
    const DEVF = path.join(RUN, 'device', 'sdcard__Download__airportnetworks-bench.mp4');
    let hasFf = true;
    try { execFileSync('ffmpeg', ['-version'], { stdio: 'ignore' }); execFileSync('ffprobe', ['-version'], { stdio: 'ignore' }); } catch { hasFf = false; }
    const rec = async (env, steps) => {
      const j = await api('/api/bench/jobs', { v: 1, label: 'record', to: 'adb', steps: steps || [{ cmd: 'record', sec: 2 }] });
      const n0 = adbLog().length;
      const r = await helper(['watch', '--once', '--no-awake', '--site', site('none')], Object.assign({ TMPDIR: TMPD }, env), 90000).done;
      const J = jobs.get(j.id);
      return { J, o: (J.result && J.result.steps[0] && J.result.steps[0].out) || {}, L: adbCmds(n0), out: r.out };
    };
    let x = await rec({ SHIM_RECORD: 'ok' });
    const file = path.join(TMPD, 'airportnetworks-bench', x.J.id + '.mp4');
    const iCat = x.L.findIndex((l) => l.startsWith('-s 2G0YC1ZF8B0123 pull /sdcard/Download/airportnetworks-bench.mp4 ' + file)), iRm = x.L.indexOf('-s 2G0YC1ZF8B0123 shell rm /sdcard/Download/airportnetworks-bench.mp4');
    ok(x.J.state === 'done' && x.o.tried.length === 1 && x.o.tried[0].how === 'screenrecord' && x.o.tried[0].ok && x.o.used === 'screenrecord' && !x.L.some((l) => /CAPTURE/.test(l)),
      'auto: screenrecord first, used; the capture service not asked', JSON.stringify(x.o));
    ok(x.o.file === x.J.id + '.mp4' && fs.existsSync(file) && fs.statSync(file).size === x.o.bytes && x.o.bytes > 10240 && x.out.includes(file), "the video saved in the temporary folder (its name only in out), its size read back, the path printed", JSON.stringify(x.o) + '\n' + x.out);
    ok(iCat >= 0 && iRm > iCat && !fs.existsSync(DEVF) && !fs.existsSync(file + '.part'), 'pulled to disk with adb pull, then the file on the headset deleted, by its full name', x.L.join('\n'));
    if (hasFf) ok(x.o.w === 64 && x.o.h === 48 && x.o.sec > 0.5 && x.o.still === 1 && x.J.devshots && x.J.devshots[0].type === 'image/jpeg' && x.o.luma > 100 && x.o.luma < 160, 'with ffmpeg: its size and length, the middle frame posted as the job\'s devshot, its brightness', JSON.stringify(x.o) + ' ' + JSON.stringify(x.J.devshots));
    else ok(x.o.still === null && /no ffprobe/.test(x.o.notes), 'no ffmpeg here: no still, said (the still is untested on this machine)', x.o.notes);
    x = await rec({ SHIM_RECORD: 'ok', PATH: BIN0 });
    ok(x.J.state === 'done' && x.o.used === 'screenrecord' && x.o.still === null && x.o.w === null && /no ffprobe on this computer/.test(x.o.notes) && !x.J.devshots, 'no ffmpeg or ffprobe on the PATH: the video kept, no still, said', JSON.stringify(x.o));
    x = await rec({ SHIM_RECORD: 'none' }, [{ cmd: 'record', sec: 1, how: 'screenrecord' }]);
    ok(x.J.state === 'done' && x.o.used === null && x.o.tried.length === 1 && /screenrecord: .*unable to create video encoder/.test(x.o.tried[0].err) && !x.L.some((l) => / pull |shell rm/.test(l)), 'screenrecord failing: tried and said, nothing pulled or deleted', JSON.stringify(x.o));
    x = await rec({ SHIM_RECORD: 'empty' }, [{ cmd: 'record', sec: 1, how: 'screenrecord' }]);
    ok(x.o.used === null && /0 bytes/.test(x.o.tried[0].err) && x.L.some((l) => / pull /.test(l)) && !x.L.some((l) => /shell rm/.test(l)) && fs.existsSync(DEVF) && !fs.readdirSync(path.join(TMPD, 'airportnetworks-bench')).some((f) => /\.part$/.test(f)), 'an empty file: the pull gave no video, the device file not deleted', JSON.stringify(x.o) + '\n' + x.L.join('\n'));
    x = await rec({ SHIM_RECORD: 'ok' }, [{ cmd: 'record', sec: 1, how: 'metacam' }]);
    ok(x.o.used === null && x.o.tried.length === 1 && x.o.tried[0].how === 'metacam' && /capture service refused/.test(x.o.tried[0].err), 'how=metacam alone: its error reported, not fatal', JSON.stringify(x.o));
    // (a capture the helper started is always stopped: a refused stop asked twice and the step failed; Ctrl+C mid-capture stops it)
    // (v251: screenrecord failing, auto falls back to Meta's capture; its file, in the folder that holds the owner's own
    // videos, pulled and never deleted)
    x = await rec({ SHIM_RECORD: 'none', SHIM_METACAM: 'file' });
    const shots = fs.readdirSync(path.join(RUN, 'device')).filter((f) => /^sdcard__Oculus__VideoShots__/.test(f));
    ok(x.J.state === 'done' && x.o.tried.length === 2 && x.o.tried[0].how === 'screenrecord' && !x.o.tried[0].ok && x.o.used === 'metacam' && x.o.bytes > 10240 && fs.existsSync(path.join(TMPD, 'airportnetworks-bench', x.J.id + '.mp4')) &&
      x.L.some((l) => / pull \/sdcard\/Oculus\/VideoShots\//.test(l)) && !x.L.some((l) => /shell rm/.test(l)) && shots.length === 1 && /left on the headset/.test(x.o.notes),
      "auto: screenrecord failing, Meta's capture used; its file pulled and left in VideoShots, said", JSON.stringify(x.o) + '\n' + x.L.join('\n'));
    x = await rec({ SHIM_METACAM: 'nostop' }, [{ cmd: 'record', sec: 2, how: 'metacam' }]);
    ok(x.J.state === 'failed' && /capture service would not stop/.test(x.J.why || JSON.stringify(x.J.result)) && x.L.filter((l) => /STOP_CAPTURE/.test(l)).length >= 2 && !x.L.some((l) => /screenrecord/.test(l)),
      'STOP_CAPTURE refused: asked again, the step failed', JSON.stringify([x.J.why, x.J.result]) + '\n' + x.L.join('\n'));
    const cj = await api('/api/bench/jobs', { v: 1, label: 'record stop', to: 'adb', steps: [{ cmd: 'record', sec: 30, how: 'metacam' }] });
    const nC = adbLog().length;
    const wc = helper(['watch', '--once', '--no-awake', '--site', site('none')], { TMPDIR: TMPD, SHIM_METACAM: 'ok' }, 90000);
    const capOn = await until(() => adbCmds(nC).some((l) => /START_CAPTURE/.test(l)), 20000);
    await sleep(1000);
    wc.ch.kill('SIGINT');
    const wr = await wc.done, LC = adbCmds(nC);
    ok(capOn && LC.findIndex((l) => /STOP_CAPTURE/.test(l)) > LC.findIndex((l) => /START_CAPTURE/.test(l)) && /Stopped the screen capture this helper started/.test(wr.out), 'Ctrl+C during a capture: STOP_CAPTURE sent before the helper ends', LC.join('\n') + '\n' + wr.out);
    if (jobs.get(cj.id)) jobs.get(cj.id).state = 'cancelled';
  }

  if (want('sleep')) {
    // (plan row OL, SPEC 45: the sleep step: the hold let go as the headset taken off, then held again (or given back) and woken)
    console.log('The sleep step (SPEC 45)');
    setNet({}); clearQueue();
    const nap = async (steps, args, env, mid) => {
      const j = await api('/api/bench/jobs', { v: 1, label: 'sleep', to: 'adb', limit: 300, steps });
      const n0 = adbLog().length;
      const h = helper(['watch', '--once', '--site', site('none')].concat(args || ['--no-awake']), env || {}, 90000);
      if (mid) await mid(n0);
      const r = await h.done;
      const J = jobs.get(j.id);
      return { J, o: (J.result && J.result.steps[0] && J.result.steps[0].out) || {}, e: (J.result && J.result.steps[0] && J.result.steps[0].err) || '', L: adbCmds(n0), out: r.out };
    };
    const at = (L, re) => L.findIndex((l) => re.test(l));
    let x = await nap([{ cmd: 'sleep', sec: 5, after: 0 }]);
    let iD0 = at(x.L, /vrpowermanager\.automation_disable/), iO = at(x.L, /vrpowermanager\.prox_open/), iD = x.L.findIndex((l, k) => k > iO && /vrpowermanager\.automation_disable/.test(l)), iW = at(x.L, /KEYCODE_WAKEUP/);
    ok(x.J.state === 'done' && x.o.how === 'prox' && x.o.sec === 5 && x.o.held === false && Array.isArray(x.o.sent) && x.o.sent.length === 2 && x.o.sent.every((y) => y.ok) && x.o.slept === true && x.o.by === 'prox'
      && x.o.asleep && x.o.asleep.prox === 'OPEN' && x.o.asleep.power && x.o.asleep.power.asleep && x.o.woke && x.o.woke.ok && x.o.after2.prox === 'DISABLED' && x.o.after2.power && !x.o.after2.power.asleep && x.o.t1 - x.o.t0 >= 4500,
      'no hold (--no-awake): let go as taken off (OPEN, asleep as dumpsys power says), given back to the sensor and woken after its seconds', JSON.stringify(x.o));
    ok(iD0 >= 0 && iO > iD0 && iD > iO && iW > iD && !x.L.some((l) => /KEYCODE_SLEEP|prox_close/.test(l)), 'in order: automation_disable and prox_open, then automation_disable again and the wake-up key; no sleep key, no hold', x.L.join('\n'));
    // (a build that ignores prox_open: automation_disable alone lets it sleep; one that sleeps only by the key: the key once;
    // one that never sleeps: the step fails at once, saying so, and the headset is woken and given back)
    setNet({ care: { sleepBy: 'disable' } });
    x = await nap([{ cmd: 'sleep', sec: 5, after: 0 }]);
    ok(x.J.state === 'done' && x.o.slept === true && x.o.by === 'prox' && x.o.asleep.prox === 'DISABLED' && !x.L.some((l) => /KEYCODE_SLEEP/.test(l)), 'prox_open ignored: automation_disable lets it sleep, no sleep key', JSON.stringify(x.o));
    setNet({ care: { sleepBy: 'key' } });
    x = await nap([{ cmd: 'sleep', sec: 5, after: 0 }]);
    ok(x.J.state === 'done' && x.o.slept === true && x.o.by === 'key' && x.o.sent.length === 3 && at(x.L, /KEYCODE_SLEEP/) > at(x.L, /prox_open/) && at(x.L, /KEYCODE_WAKEUP/) > at(x.L, /KEYCODE_SLEEP/) && x.o.t1 - x.o.t0 >= 4500,
      'neither broadcast lets it sleep: the sleep key once, then its seconds and the wake', JSON.stringify(x.o) + '\n' + x.L.join('\n'));
    setNet({ care: { sleepBy: 'never' } });
    const tN = Date.now();
    x = await nap([{ cmd: 'sleep', sec: 60, after: 0 }]);
    ok(x.J.state === 'failed' && /the headset did not sleep \(dumpsys power still says Awake after .*sleep key\): woken and given back/.test(x.e) && Date.now() - tN < 45000
      && at(x.L, /KEYCODE_WAKEUP/) > at(x.L, /KEYCODE_SLEEP/) && x.L.findIndex((l, k) => k > at(x.L, /KEYCODE_SLEEP/) && /automation_disable/.test(l)) >= 0,
      'never asleep: the step fails within the look, not after its 60 s, and the headset is given back and woken', x.e + '\n' + x.L.join('\n'));
    setNet({});
    x = await nap([{ cmd: 'sleep', sec: 5, after: 0, how: 'key' }], []);
    const iC0 = at(x.L, /prox_close/), iO2 = at(x.L, /prox_open/), iK = at(x.L, /KEYCODE_SLEEP/), iC1 = x.L.findIndex((l, k) => k > iO2 && /prox_close/.test(l)), iW2 = at(x.L, /KEYCODE_WAKEUP/);
    ok(x.J.state === 'done' && x.o.how === 'key' && x.o.held === true && x.o.slept === true && x.o.by === 'key' && x.o.sent.length === 3 && x.o.sent[2].what === 'sleep key' && iC0 >= 0 && iO2 > iC0 && iK > iO2 && iC1 > iK && iW2 > iC1 && x.o.after2.prox === 'CLOSE',
      'held (watch keeps it awake): how=key also the sleep key; held again (CLOSE) and woken after', JSON.stringify(x.o) + '\n' + x.L.join('\n'));
    // (from a page job's step: nothing until the page job reaches it, then after its seconds)
    const pg = await api('/api/bench/jobs', { v: 1, label: 'page', steps: [{ cmd: 'report' }, { cmd: 'wait', sec: 1 }, { cmd: 'probe', name: 'occlsleep' }] });
    const P = jobs.get(pg.id); P.state = 'running'; P.progress = { step: 0, at: Date.now() };
    let early = null;
    x = await nap([{ cmd: 'sleep', sec: 5, after: 1, job: pg.id, step: 2 }], null, null, async (n0) => {
      await sleep(3000);
      early = adbCmds(n0).some((l) => /prox_open/.test(l));
      P.progress = { step: 2, at: Date.now() };
    });
    ok(early === false && x.J.state === 'done' && x.L.some((l) => /prox_open/.test(l)) && x.o.after === 1, 'job and step: nothing while the page job is before its step; then the sleep, after its seconds', JSON.stringify({ early, o: x.o }));
    P.state = 'done'; P.progress = { step: 0, at: Date.now() };
    x = await nap([{ cmd: 'sleep', sec: 5, after: 0, job: pg.id, step: 2 }]);
    ok(x.J.state === 'failed' && /ended before step 3/.test(x.e) && !x.L.some((l) => /prox_open|KEYCODE/.test(l)), 'a page job that ended before the step: no sleep, the step fails saying why', JSON.stringify([x.e, x.L]));
    x = await nap([{ cmd: 'sleep', sec: 5, job: pg.id }]);
    ok(x.J.state === 'failed' && /job and step together/.test(x.e), 'job without step refused', x.e);
    // (stopped mid-sleep: the headset woken before the helper ends)
    const sj = await api('/api/bench/jobs', { v: 1, label: 'sleep stop', to: 'adb', limit: 300, steps: [{ cmd: 'sleep', sec: 60, after: 0 }] });
    const nS = adbLog().length;
    const ws = helper(['watch', '--once', '--no-awake', '--site', site('none')], {}, 90000);
    const slept = await until(() => adbCmds(nS).some((l) => /prox_open/.test(l)), 20000);
    await sleep(1000);
    ws.ch.kill('SIGINT');
    const wr = await ws.done, LS = adbCmds(nS);
    ok(slept && at(LS, /KEYCODE_WAKEUP/) > at(LS, /prox_open/) && LS.findIndex((l, k) => k > at(LS, /prox_open/) && /automation_disable/.test(l)) >= 0 && /Woke the headset this helper had let sleep/.test(wr.out), 'Ctrl+C mid-sleep: the headset given back and woken before the helper ends', LS.join('\n') + '\n' + wr.out.slice(-400));
    if (jobs.get(sj.id)) jobs.get(sj.id).state = 'cancelled';
  }

  // (L3, tools/bench/SPEC.md 36: several headsets by name over Wi-Fi; the stand-in adb's fleet mode, two Quest 3 and two
  // Quest 2, each with its own DevTools: a page of the local Chromium behind a stand-in that lists only that page and names
  // Quest Browser as its package)
  // (SPEC 38: the system trace, atrace and kgsl reduced on the helper's computer; a made-up trace, then a job through the
  // stand-in adb)
  if (want('systrace')) {
    console.log('The system trace (SPEC 38)');
    setNet({}); clearQueue();
    const G = makeSystrace();
    const pol = parsePolicies('policy0 0 1 2 3 / 2016000 1785600\npolicy4 4 5 6 7 / 2841600 2016000\nnot a policy line\n');
    ok(pol.length === 2 && pol[1].cpus.join() === '4,5,6,7' && pol[1].maxKHz === 2841600 && pol[1].curKHz === 2016000 && parseCats('         sched - CPU Scheduling\n  memreclaim - Kernel Memory Reclaim\n').has('memreclaim'),
      'the clusters and atrace\'s categories read', JSON.stringify(pol));
    const red = systraceReducer({ cpus: 8, policies: pol });
    for (const l of G.text.split('\n')) red.feedLine(l);
    for (const l of G.kgsl.split('\n')) red.feedSample(l);
    const o = red.finish({ ps: parsePs(G.ps), policies: pol, sec: 2 }), os_ = JSON.stringify(o);
    ok(o.events > 2000 && o.lost === 12 && o.cpus === 8 && os_.length < 120000, 'the made-up trace: its events, the 12 the kernel lost, eight CPUs, within 120 KB (' + os_.length + ' bytes)', os_.slice(0, 400));
    ok(!/secret/i.test(os_) && !/\/data\/|SECRET-42|level /.test(os_), "no app's name, no userspace mark and no path in the record (an app's process and threads only as app and other)", os_.slice(0, 1500));
    const P = Object.fromEntries(o.procs.rows.map((r) => [r[0], r])), T = o.threads.rows.map((r) => r[0] + '/' + r[1]);
    ok(['renderer', 'gpu', 'browser', 'surfaceflinger', 'system_server', 'compositor', 'kernel', 'app'].every((k) => P[k]) && P.app[1] === 1745 && P.renderer[2] === 15 && P.gpu[1] === 336,
      'per process: busy and longest run, the named ones by their fixed labels (renderer, gpu, browser, compositor, surfaceflinger, system_server), the app as app', JSON.stringify(o.procs.rows));
    ok(['renderer/CrRendererMain', 'gpu/CrGpuMain', 'system_server/binder:#_#', 'kernel/kworker', 'compositor/TimeWarp', 'app/other'].every((k) => T.includes(k)) &&
      o.threads.rows.find((r) => r[1] === 'CrRendererMain')[6] === 30, 'per thread: Chromium\'s and the system\'s names (digits as #), the app\'s thread as other; the renderer\'s longest wait 30 ms', JSON.stringify(o.threads.rows));
    ok(o.frame && o.frame.n >= 160 && o.frame.median === 11.1 && o.frame.over20 === 1 && o.frame.longest === 50, 'frames: the renderer\'s wake-ups after 1.5 ms asleep (median 11.1 ms, one over 20 ms, 50 ms)', JSON.stringify(o.frame));
    const f = o.long[0] || {};
    ok(o.long.length === 1 && f.ms === 50 && f.wait === 30 && f.waitMax === 30 && f.run === 15 && f.s === 5 && f.top[0][0] === 'app' && f.top[0][1] === 'other' && f.top[1][1] === 'CrRendererMain' &&
      f.reclaim === 5 && f.gpuMain === 2 && f.gpuPct >= 80 && f.gpuMHz >= 560 && f.mhz.join() === '1786,2266',
      'the frame over 20 ms: its 30 ms runnable while the app ran on its CPU (what ran, by label), the direct reclaim in it, the GPU and the clocks then', JSON.stringify(f));
    ok(o.win.ms === 10 && o.win.cols.join() === 'ms,cpu %,cpu0-3 MHz,cpu4-7 MHz,gpu %,gpu MHz' && o.win.gpuFrom === 'gpu_busy_percentage' && o.win.rows.length >= 180 &&
      o.win.rows[5][3] === 2016 && o.win.rows[150][3] === 2266 && o.win.rows.some((r) => r[4] === 90 && r[5] === 587) && o.win.rows[20][4] === 40,
      'the 10 ms windows: CPU busy, each cluster\'s clock, the GPU\'s busy share and clock', JSON.stringify(o.win.rows.slice(0, 3)));
    ok(o.dBlocked.length === 1 && o.dBlocked[0][0] === '__lock_page_killable' && o.heatTrace.cpu === 46.3 && o.heatTrace.gpu === 51.2 && o.sync && o.sync.offset === 1765280000000 - 98,
      'D sleep by where (the kernel\'s function, no offsets), the hottest zones by kind, atrace\'s clock marker', JSON.stringify([o.dBlocked, o.heatTrace, o.sync]));
    // (gpubusy's counters alone: a share from their growth; a CPU's clock unknown before its first event when nothing was read)
    const r2 = systraceReducer({});
    for (const l of G.text.split('\n')) r2.feedLine(l);
    for (const l of ['s 0.50 1000 10000 - -', 's 0.51 1500 11000 - -', 's 0.52 1500 11000 - -', 's 0.53 100 1000 - -']) r2.feedSample(l);
    const o2 = r2.finish({}), gi = o2.win.cols.indexOf('gpu %');
    ok(o2.win.gpuFrom === 'gpubusy' && o2.win.rows[40][gi] === 50 && o2.win.rows[42][gi] === 50 && o2.win.rows[43][gi] === 18 && o2.win.rows[44][gi] === 10 && o2.win.rows[39][gi] === null && o2.win.rows[60][gi] === null && /told apart by their clock changes/.test(o2.notes.join()) && /process|unknown/.test(JSON.stringify(o2.procs.rows)) && !/secret/i.test(JSON.stringify(o2)),
      'no ps and no policies: processes unknown (only Chromium\'s thread names kept), clusters from their clock changes; gpubusy\'s counters give the share between two samples, nothing past 100 ms after the last', JSON.stringify(o2.win.rows.slice(40, 46)) + o2.notes.join());
    const pl = (user, name, pid = 7, ppid = 1) => procLabel({ pid, ppid, user, name });
    ok(safeName('binder:1200_5') === 'binder:#_#' && safeName('http://x/y') === '' && safeName('a'.repeat(40)) === '' && pl('u0_a150', 'com.secret.game') === 'app' &&
      pl('u0_i9', 'com.secret.game:remote') === 'app' && pl('u0_a60', 'com.oculus.browser') === 'browser' && pl('u0_a70', 'com.oculus.vrshell') === 'vrshell' && pl('root', '[kworker/u16:3]', 150, 2) === 'kernel' &&
      pl('system', '/system/bin/surfaceflinger') === 'surfaceflinger' && pl('system', 'system_server') === 'system_server' && pl('system', 'com.oculus.systemdriver') === 'compositor',
      'names: digits as #, an address or a long string refused, an app (and its isolated process) as app, the fixed labels', '');
    // (L5 review: names only from fixed lists; a number for a user, adb's shell, root, a package that looks like the system's)
    ok(pl('10150', 'com.secret.game') === 'app' && pl('1000', 'secretd') === 'system' && pl('shell', 'sh') === 'adb shell' && pl('root', '/data/local/tmp/secretd') === 'system' &&
      pl('u0_a77', 'com.oculus.secretbeta') === 'app' && pl('u0_a78', 'com.meta.secret') === 'app' && pl('u0_a79', 'com.android.secretthing') === 'app' && pl('nobody?', 'x') === 'app' &&
      pl('system', 'com.oculus.horizon') === 'com.oculus.horizon' && pl('u0_a12', 'com.oculus.horizon') === 'com.oculus.horizon' && pl('logd', '/system/bin/logd') === 'logd' &&
      pl('system', '/vendor/bin/hw/android.hardware.graphics.composer@2.4-service') === 'hal graphics.composer' && pl('system', '/vendor/bin/hw/android.hardware.secretthing@1.0-service') === 'hal' &&
      pl('u0_a80', 'android.hardware.sensors@2.0-service') === 'app' && pl('u0_a81', 'MyTimeWarpGame') === 'app',
      'names default deny: a process off the lists is system (a system user) or app (any other, a numeric uid from 10000 too), adb\'s shell as adb shell, the hardware services by kind', '');
    ok(threadLabel('SecretGameThr', 'app') === 'other' && threadLabel('CrRendererMain', 'unknown') === 'CrRendererMain' && threadLabel('x/1', 'unknown') === 'other' && threadLabel('kworker/u16:3', 'kernel') === 'kworker' &&
      threadLabel('SecretWorker', 'system') === 'other' && threadLabel('SecretWorker', 'system_server') === 'other' && threadLabel('binder:1200_5', 'system_server') === 'binder:#_#' && threadLabel('secretmod_thread', 'kernel') === 'kernel' &&
      threadLabel('irq/123-qcom,smmu', 'kernel') === 'irq' && threadLabel('kswapd0', 'kernel') === 'kswapd#' && threadLabel('crtc_commit:118', 'kernel') === 'crtc_commit' && threadLabel('HeapTaskDaemon', 'app') === 'HeapTaskDaemon',
      'thread names only from the lists (Chromium\'s, Android\'s, the kernel\'s first word), whoever\'s process: any other as other or kernel');
    const sc = samplerScript(10, KGSL_FILES), sc1 = samplerScript(4, ['gpuclk']);
    ok(!/"/.test(sc) && /read p < \$K\/gpu_busy_percentage/.test(sc) && /sleep 0\.1;/.test(sc) && /^K=\S+; echo p \$\$; /.test(sc) && /\+ 13 \)\)/.test(sc) && /b=- t=-/.test(sc1) && /p=-/.test(sc1) && /read c < \$K\/gpuclk/.test(sc1),
      'the sampler: its shell\'s pid first, every 100 ms (first run: every 20 ms made 40 short processes a second), no double quotes, only the files the GPU has read, ending by itself 3 s after the capture', sc);
    {
      // (L5 review: lines as kernels print them, not only the made-up trace's format: no tgid column, 4, 5 and 6-letter flags, a
      // <...> comm, prev_state R+, D|W and I, sched_waking with target_cpu, print and tracing_mark lines, kgsl_gpubusy and
      // gpu_frequency, thermal without flags, a lost-events line, a cut-off end)
      const sw = (cpu, ts, pc, pp, ps, nc, np, who = pc + '-' + pp, flags = 'd..2.', tg = '') => `${who.padStart(16)} ${tg}[00${cpu}] ${flags} ${ts}: sched_switch: prev_comm=${pc} prev_pid=${pp} prev_prio=120 prev_state=${ps} ==> next_comm=${nc} next_pid=${np} next_prio=120`;
      const wk = (cpu, ts, c, pid, t) => `          <idle>-0     [00${cpu}] dNh4. ${ts}: sched_waking: comm=${c} pid=${pid} prio=120 target_cpu=00${t}`;
      const R = 'CrRendererMain', frame = (w, a, b, tg) => [wk(2, w, R, 5001, 1), sw(1, a, 'swapper/1', 0, 'R', R, 5001, '<idle>-0'), sw(1, b, R, 5001, 'S', 'swapper/1', 0, tg ? '<...>-5001' : undefined, tg ? 'd..2.1' : 'd..2.', tg ? '( 5000) ' : '')];
      const RL = ['# tracer: nop', '#',
        '          atrace-1234  [000] ...1. 99.999000: print: tracing_mark_write: trace_event_clock_sync: realtime_ts=1765290000000',
        ...frame('100.000000', '100.000100', '100.002100'),
        sw(2, '100.000200', 'swapper/2', 0, 'R', 'secret.app', 7000, '<idle>-0'), sw(2, '100.010200', 'secret.app', 7000, 'S', 'sh', 8000),
        sw(2, '100.012200', 'sh', 8000, 'S', 'secretd', 8100), sw(2, '100.013200', 'secretd', 8100, 'S', 'beta', 7100),
        '            beta-7100  [002] ...1. 100.013500: print: tracing_mark_write: B|7100|SECRET-99 /data/user/0/com.oculus.secretbeta',
        sw(2, '100.014200', 'beta', 7100, 'S', 'swapper/2', 0),
        ...frame('100.010000', '100.010100', '100.012100').map((l) => l.replace('[002] dNh4.', '(-----) [002] dNh4.')), ...frame('100.020000', '100.020100', '100.022100', true),
        wk(2, '100.030000', R, 5001, 1), sw(1, '100.030100', 'swapper/1', 0, 'R', R, 5001, '<idle>-0'),
        '          <idle>-0     [004] d..2. 100.040000: gpu_frequency: state=587000 gpu_id=0',
        sw(1, '100.045000', R, 5001, 'R+', 'kworker/1:1', 77, '<...>-5001', 'd..2.1', '( 5000) '), sw(1, '100.046000', 'kworker/1:1', 77, 'I', R, 5001, undefined, 'd..3', '(-----) '),
        ' kgsl_worker_thr-300   [004] .... 100.050000: kgsl_gpubusy: d_name=kgsl-3d0 busy=8000 elapsed=10000',
        '  thermal-engine-800   [000] 100.050000: thermal_temperature: thermal_zone=skin-therm id=40 temp_prev=35000 temp=36500',
        'CPU:2 [LOST 3 EVENTS]',
        sw(1, '100.060000', R, 5001, 'S', 'swapper/1', 0), ...frame('100.070000', '100.070100', '100.072100'), ...frame('100.080000', '100.080100', '100.081100'),
        sw(3, '100.090000', 'swapper/3', 0, 'R', 'binder:600_2', 602, '<idle>-0'), sw(4, '100.090000', 'swapper/4', 0, 'R', 'android.ui', 1210, '<idle>-0'),
        sw(3, '100.100000', 'binder:600_2', 602, 'D|W', 'swapper/3', 0, undefined, 'd..2.', '(  600) '), sw(4, '100.100000', 'android.ui', 1210, 'S', 'swapper/4', 0, undefined, 'd..2.', '( 1200) '),
        wk(5, '100.099900', 'android.ui', 1210, 4), sw(4, '100.101000', 'swapper/4', 0, 'R', 'android.ui', 1210, '<idle>-0'), sw(4, '100.103000', 'android.ui', 1210, 'S', 'swapper/4', 0),
        wk(0, '100.104000', 'binder:600_2', 602, 3), '          <idle>-0     [000] dNh5. 100.104010: sched_blocked_reason: pid=602 iowait=1 caller=f2fs_wait_on_page_writeback+0x4c/0x80',
        sw(3, '100.104100', 'swapper/3', 0, 'R', 'binder:600_2', 602, '<idle>-0'), sw(3, '100.150000', 'binder:600_2', 602, 'D', 'swapper/3', 0),
        wk(0, '100.153000', 'binder:600_2', 602, 3), sw(3, '100.153100', 'swapper/3', 0, 'R', 'binder:600_2', 602, '<idle>-0'), sw(3, '100.155000', 'binder:600_2', 602, 'S', 'swapper/3', 0),
        ...frame('100.200000', '100.200100', '100.202100'), ...frame('100.210000', '100.210100', '100.212100'), ...frame('100.220000', '100.220100', '100.222100'),
        '           <...>-5001  ( 5000) [001] d..2.1  100.2235', '  CrRendererMain-5001  [001] d..2. 100.224000: sched_switch: prev_comm=CrRende'];
      const rps = parsePs(['USER PID PPID TID NAME CMD', 'u0_i9 5000 700 5000 com.oculus.browser:sandboxed_process0:org.chromium.content.app.SandboxedProcessService0:0 CrRendererMain',
        'u0_i9 5000 700 5001 com.oculus.browser:sandboxed_process0:org.chromium.content.app.SandboxedProcessService0:0 CrRendererMain', 'system 600 1 600 /system/bin/surfaceflinger surfaceflinger',
        'system 600 1 602 /system/bin/surfaceflinger binder:600_2', 'system 1200 700 1210 system_server android.ui', 'root 77 2 77 [kworker/1:1] kworker/1:1', '10150 7000 700 7000 com.secret.app secret.app',
        'shell 8000 1 8000 sh sh', 'root 8100 1 8100 /data/local/tmp/secretd secretd', 'u0_a77 7100 700 7100 com.oculus.secretbeta beta'].join('\n'));
      const rr = systraceReducer({});
      for (const l of RL) rr.feedLine(l);
      const ro = rr.finish({ ps: rps }), rs = JSON.stringify(ro), RP = Object.fromEntries(ro.procs.rows.map((r) => [r[0], r])), RT = Object.fromEntries(ro.threads.rows.map((r) => [r[0] + '/' + r[1], r]));
      const empty = systraceReducer({}), hdr = systraceReducer({});
      for (const l of ['# tracer: nop', 'capturing trace... done', 'TRACE:']) hdr.feedLine(l);
      ok(ro.lost === 3 && ro.frame && ro.frame.n === 6 && ro.frame.median === 10 && ro.frame.over20 === 1 && ro.frame.longest === 40 && ro.frame.asleep === 1 && ro.frame.asleepLongest === 120 &&
        ro.long.length === 1 && ro.long[0].ms === 40 && ro.long[0].run === 28.9 && ro.long[0].wait === 1.1 && ro.gaps.length === 1 && ro.gaps[0].ms === 120 && ro.gaps[0].s === 118.9,
        'real-format lines: the frames read (no tgid, 4 to 6-letter flags, <...>, R+ and I, target_cpu); a 40 ms frame the renderer was busy in is long, a 120 ms gap it slept through is counted apart', JSON.stringify([ro.frame, ro.long, ro.gaps]).slice(0, 900));
      ok(JSON.stringify(ro.dBlocked) === '[["f2fs_wait_on_page_writeback",1,4]]' && RT['surfaceflinger/binder:#_#'] && RT['surfaceflinger/binder:#_#'][7] === 7 && RT['system_server/android.ui'] && RT['system_server/android.ui'][5] === 1 && RT['system_server/android.ui'][2] === 12,
        'the blocked reason said after the wake names the D sleep that ended (4 ms), never a later one without its own (3 ms not charged); a wake stamped before the switch-out counts nothing (runnable 1 ms, not 1.1)', JSON.stringify([ro.dBlocked, RT['surfaceflinger/binder:#_#'], RT['system_server/android.ui']]));
      ok(ro.win.gpuFrom === 'kgsl_gpubusy events' && ro.win.rows.some((r) => r[r.length - 2] === 80 && r[r.length - 1] === 587) && ro.heatTrace.skin === 36.5 && ro.sync && ro.sync.offset === 1765290000000 - 99999 &&
        ['renderer', 'surfaceflinger', 'system_server', 'kernel', 'app', 'adb shell', 'system'].every((k) => RP[k]) && RP.app[3] === 2 && RT['kernel/kworker'] && RT['renderer/CrRendererMain'],
        'kgsl_gpubusy (80 %) and gpu_frequency (kHz, 587 MHz), thermal without flags, print\'s clock marker; the processes by label: the numeric uid and the look-alike package as app, root\'s binary as system, adb\'s shell apart', JSON.stringify([ro.win.rows.slice(4, 6), ro.procs.rows]));
      ok(!/secret|beta|10150|\/data\//i.test(rs) && empty.finish({}).events === 0 && hdr.finish({}).events === 0 && /atrace gave no events/.test(hdr.finish({}).notes.join()),
        "none of the app's, the root binary's or the mark's names in the record; an empty trace and a header alone: no events, said", rs.slice(0, 600));
    }
    {
      // (the first real run's failure as fixed data, shim/systrace.mjs makeFilled, SPEC 38.7: each CPU's buffer kept only its first
      // events; CPU 3 filled at about half the trace on a kworker just switched in, CPU 2 later on statsd's binder; the renderer
      // woken from CPU 0 and switched in on the full CPU. The reducer before the fix showed that kworker running 1,482 ms, statsd's
      // binder 450 ms, the renderer runnable 1,159 ms and 40 frames over 20 ms, and 33 threads unknown)
      const g = makeFilled(), feed = (ps) => { const r = systraceReducer({ cpus: 6 }); for (const l of g.text.split('\n')) r.feedLine(l); for (const l of g.kgsl.split('\n')) r.feedSample(l); return [r, r.finish({ ps, sec: 3 })]; };
      const [fr, fo] = feed(mergePs(parsePs(g.psBefore), parsePs(g.psAfter))), fs_ = JSON.stringify(fo), fn = fo.notes.join('\n');
      const FT = Object.fromEntries(fo.threads.rows.map((r) => [r[0] + '/' + r[1], r])), FP = Object.fromEntries(fo.procs.rows.map((r) => [r[0], r])), FK = Object.fromEntries(fo.kinds);
      const c3 = fo.cpuSpan.rows.find((r) => r[0] === 3) || [];
      ok(fo.events === g.held && fo.lost === 0 && fo.buffer && fo.buffer.held === g.held && fo.buffer.written === g.held && fo.buffer.cpus === 6 && fo.cut && fo.cut.end === 3 && fo.cut.start === null && fo.cut.from === 0 &&
        Math.abs(fo.cut.to - g.fullAt) < 0.11 && fo.span === fo.cut.to && c3[1] <= g.cap && c3[3] === fo.cut.to && fo.cpuSpan.rows.length === 6 && /CPU 3's trace buffer filled 1\.6 s into the 3\.1 s trace \(atrace keeps no ring/.test(fn),
        'a full buffer (no ring, nothing lost, as many written as held): the figures stop where the first busy CPU\'s buffer stopped (CPU 3), each CPU\'s events, first and last, said', JSON.stringify([fo.cut, fo.cpuSpan.rows, fo.buffer]) + '\n' + fn);
      ok(FT['kernel/kworker'] && FT['kernel/kworker'][3] <= 0.5 && FT['statsd/binder:#_#'] && FT['statsd/binder:#_#'][3] <= 0.3 && FT['renderer/CrRendererMain'] && FT['renderer/CrRendererMain'][6] <= 1 &&
        fo.frame && fo.frame.n >= 150 && fo.frame.median === 8.3 && fo.frame.over20 === 0 && fo.long.length === 0,
        'no ghosts: the kworker and statsd\'s binder each ran their own short runs (not to the end), the renderer waited 1 ms at most, its frames 8.3 ms and none over 20 ms', JSON.stringify([fo.threads.rows, fo.frame]));
      ok(FP['adb shell'] && !FP.unknown && FT['adb shell/other'] && FT['adb shell/other'][8] >= 15 && FT['renderer/ThreadPoolForeg'] && fo.frame.thread === 'CrRendererMain' && /this helper's sampler \(its shell and the short processes it starts\) is in adb shell/.test(fn) &&
        forkLabel('adb shell') === 'adb shell' && forkLabel('kernel') === 'kernel' && forkLabel('browser child') === 'app' && forkLabel('statsd') === 'system' && forkLabel('unknown') === 'unknown',
        'no unknown threads: the sampler (its pid on its first line) and its short processes (task_newtask) as adb shell, the renderer\'s new thread (gone before ps, a CLONE_THREAD) as the renderer\'s, logcat (only in the ps before) as adb shell', JSON.stringify(fo.procs.rows));
      const [, fa] = feed(parsePs(g.psAfter));
      ok(fa.procs.rows.some((r) => r[0] === 'unknown' && r[3] === 1) && /1 threads \([\d.]+ ms busy\) of processes neither ps listing names nor the trace saw made: unknown/.test(fa.notes.join()),
        'with the ps after alone, logcat (gone by then) is unknown, said', JSON.stringify(fa.procs.rows));
      ok(FK.sched_switch > 5000 && FK['clk_*'] === 21 && FK.other === 1 && FK.task_newtask === 31 && /1 lines came over 1 ms out of time order/.test(fn) &&
        JSON.stringify(fo.dBlocked) === '[["cam_isp_ul_retrieve_results",3,90],["rwsem_down_write_slowpath",1,1.2]]' && FT['kernel/kworker'][7] === 90,
        'the events by kind (a family\'s first word, any other kind as other), a line out of time order said; the D sleep\'s reason said after the wake charged to it (a camera driver\'s 30 ms, the renderer\'s write lock)', JSON.stringify([fo.kinds, fo.dBlocked]));
      ok(JSON.stringify(fo.heatTrace) === '{"cpu":67.2,"gpu":64.4,"battery":41,"other":62.8}' && fo.win.gpuFrom === 'gpu_busy_percentage' && fo.win.rows.every((r) => r[4] === 44 && r[5] === 456 && r[2] === 1920 && r[3] === 2054) &&
        fo.win.rows.length === Math.ceil(fo.span / 10) && fo.sync && fo.sync.offset === 1765287000000 - 199998,
        'the hottest zones by kind (the cell 41 C, a board sensor as other), the pinned clocks and the GPU\'s flat 456 MHz in every window up to the cut, atrace\'s clock marker', JSON.stringify([fo.heatTrace, fo.win.rows.slice(0, 2), fo.win.rows.length]));
      const nt = fr.names();
      ok(!/secret|sdr0|SensorThread|vendor|logcat|cpu-1-0-usr/i.test(fs_) && fs_.length < 120000 && /secretsensord/.test(nt) && /SensorThread/.test(nt) && /\tsdr0\t62\.8/.test(nt) && /cpu-1-0-usr\t67\.2/.test(nt) &&
        /\(this helper's sampler, or a process it started\)/.test(nt) && /\/vendor\/bin\/secretsensord/.test(nt) && /^# The names behind a system trace's labels: on this computer only/.test(nt),
        "the names behind the labels (processes as ps names them, threads labelled other, the thermal zones) only in names(), for the owner's computer; none of them in the record", nt.slice(0, 900));
      const md = systraceMd(Object.assign({ cats: ['sched'], bufKB: 4096, kgsl: ['gpu_busy_percentage', 'gpuclk'] }, fo), 0);
      ok(/, 4096 KB a CPU/.test(md) && /the figures 0 to [\d.]+ ms of 3051\.7 \(CPU 3's buffer filled\)/.test(md) && /### Each CPU's events \(ms from the trace's first line; the figures keep to 0 to [\d.]+ ms/.test(md) &&
        /\| 3 \| \d+ \| 1 \| [\d.]+ \|/.test(md) && /Events by kind \(what fills the buffer\): sched_switch \d+/.test(md) && /the buffers held \d+ of \d+ written/.test(md) && /The GPU's kgsl files read: gpu_busy_percentage, gpuclk\./.test(md),
        'show: the cut, each CPU\'s events, the kinds and the buffer, the kgsl files read', md.slice(0, 1600));
    }
    {
      // (the L5 and M5 review: the cut's rule. Two busy CPUs, a thread switched in and out every millisecond on each; CPU 1 quiet for
      // the last 100 ms of a 2 s trace after a 200 ms quiet stretch in the middle (a tickless CPU, idle: nothing cut, said), or
      // stopping 600 ms before the end with no quiet stretch before (a full buffer: cut there))
      const TG = { 102: 1200 };   // (the trace's tgid column: only for thread 102)
      const sw = (ms, c, p, n) => `${(p ? 'w' + p : '<idle>').padStart(16)}-${p} (${TG[p] || '-----'}) [00${c}] d..2 ${(ms / 1000).toFixed(6)}: sched_switch: prev_comm=${p ? 'w' + p : 'swapper/' + c} prev_pid=${p} prev_prio=120 prev_state=${p ? 'S' : 'R'} ==> next_comm=${n ? 'w' + n : 'swapper/' + c} next_pid=${n} next_prio=120`;
      const two = (keep1) => { const ev = []; for (let t = 1000; t < 3000; t++) { ev.push([t, sw(t, 0, 0, 100)], [t + 0.5, sw(t + 0.5, 0, 100, 0)]); if (keep1(t)) ev.push([t + 0.2, sw(t + 0.2, 1, 0, 101)], [t + 0.7, sw(t + 0.7, 1, 101, 0)]); }
        const r = systraceReducer({ cpus: 2 }); for (const [, l] of ev.sort((x, y) => x[0] - y[0])) r.feedLine(l); return r.finish({ sec: 2 }); };
      const qo = two((t) => t < 2900 && (t < 1500 || t >= 1700)), qn = qo.notes.join('\n');
      const fo2 = two((t) => t < 2400), fn2 = fo2.notes.join('\n');
      ok(qo.cut === null && qo.span >= 1999 && /CPU 1 has no events in the last 0\.1 s, no more than 4 times its longest quiet stretch before \(200\.\d ms\): taken as idle, not a full buffer/.test(qn) && !/buffer filled/.test(qn) &&
        fo2.cut && fo2.cut.end === 1 && Math.abs(fo2.cut.to - 1399.7) < 0.2 && /CPU 1's trace buffer filled 1\.4 s into the 2 s trace/.test(fn2),
        'a busy CPU quiet at the end no longer than it was quiet before: idle, nothing cut, said; one that stops 600 ms early with no quiet stretch before: a full buffer, cut there', JSON.stringify([qo.cut, qo.span, fo2.cut]) + '\n' + qn + '\n' + fn2);
      // (a tid in the ps from before the wait only, given to a new thread since (another name in the trace, no tgid column): that
      // entry is not taken; the same tid and name: taken; the trace's tgid wins over a listing, even the one after)
      const pb = parsePs(['USER PID PPID TID NAME CMD', 'u0_i9 6000 700 6000 com.oculus.browser:sandboxed_process9 CrRendererMain', 'u0_i9 6000 700 101 com.oculus.browser:sandboxed_process9 Chrome_ChildIOT',
        'system 1200 700 100 system_server w100'].join('\n'));
      const mp = mergePs(pb, parsePs('USER PID PPID TID NAME CMD\nsystem 1200 700 1200 system_server system_server\nu0_i9 6000 700 102 com.oculus.browser:sandboxed_process9 w102\n'));
      const rr2 = systraceReducer({ cpus: 2 }), ev2 = [];
      for (let t = 1000; t < 1300; t++) ev2.push([t, sw(t, 0, 0, 100)], [t + 0.4, sw(t + 0.4, 0, 100, 102)], [t + 0.6, sw(t + 0.6, 0, 102, 0)], [t + 0.2, sw(t + 0.2, 1, 0, 101)], [t + 0.7, sw(t + 0.7, 1, 101, 0)]);
      for (const [, l] of ev2.sort((x, y) => x[0] - y[0])) rr2.feedLine(l);
      const mo = rr2.finish({ ps: mp }), MP = Object.fromEntries(mo.procs.rows.map((r) => [r[0], r[3]]));
      ok(mp.threads.get(101).old === true && !mp.threads.get(1200).old && !mp.threads.get(102).old && JSON.stringify(MP) === JSON.stringify({ system_server: 2, unknown: 1 }) &&
        /2 threads whose ps entry the trace contradicts \(another tgid, or another name in the listing from before the wait\): that entry not taken/.test(mo.notes.join()),
        'a tid only the ps before the wait names, its name in the trace another (w101, not Chrome_ChildIOT): not taken as the browser\'s (unknown), said; one whose name agrees (w100): taken; the trace\'s tgid (1200) over the ps after\'s pid (6000): system_server', JSON.stringify([mo.procs.rows, mo.notes]));
    }
    ok(/^## System trace \(step 1\): 2 s/.test(systraceMd(o, 0)) && /\| app \| other \| 1745 \|/.test(systraceMd(o, 0)) && /Frames over 20 ms/.test(systraceMd(o, 0)) && /Windows around the 50 ms frame/.test(systraceMd(o, 0)),
      'show: the tables (processes, threads, the long frames, the windows around them)', systraceMd(o, 0).slice(0, 800));

    // through the stand-in adb: armed, timed to a page job's step, the raw text kept only with --keep-traces (the shim's Wi-Fi
    // network's name, BenchNet, in a line of the trace: kept here whole, sent to the relay as <wifi>, SPEC 40.4)
    fs.writeFileSync(path.join(RUN, 'systrace.txt'), G.text.replace('# tracer: nop', '# tracer: nop (BenchNet)')); fs.writeFileSync(path.join(RUN, 'kgsl.txt'), G.kgsl); fs.writeFileSync(path.join(RUN, 'ps.txt'), G.ps);
    fs.writeFileSync(path.join(RUN, 'ps-before.txt'), G.ps + 'shell 8500 8400 8500 logcat logcat\n');
    const KEEP = path.join(RUN, 'systraces');
    await page.goto(site('ok') + '#dev=on&bench=on&benchxr=ar');
    const pj = await api('/api/bench/jobs', { v: 1, label: 'systraced page job', to: 'page', need: 'any', steps: [{ cmd: 'wait', sec: 5 }, { cmd: 'measure', sec: 2 }] });
    await api('/api/bench/next?hs=' + HS + '&wait=1');
    await api('/api/bench/jobs/' + pj.id + '/progress', { hs: HS, step: 0, of: 2, note: 'wait' });
    const sj = await api('/api/bench/jobs', { v: 1, label: 'systrace', to: 'adb', steps: [{ cmd: 'systrace', sec: 2, job: pj.id, step: 1 }] });
    const nA = adbLog().length;
    const w = helper(['watch', '--once', '--no-awake', '--site', site('ok'), '--keep-traces', KEEP], {}, 90000);
    ok(await until(() => /System trace: armed, waiting for job/.test(w.out), 25000), 'armed first (categories, the GPU\'s files, the clusters, the heat), then waiting for the step', w.out);
    await sleep(1500);
    const L0 = adbCmds(nA);
    ok(!L0.some((l) => /atrace -t/.test(l)) && L0.some((l) => /shell atrace --list_categories/.test(l)) && L0.some((l) => /shell ls \/sys\/class\/kgsl\/kgsl-3d0/.test(l)) && L0.some((l) => /shell ps -A -T/.test(l)) &&
      /waiting for job \S+ to reach step 2 \(step=1; at most 178 s, its time in the queue included\)/.test(w.out), 'nothing captured before the step (the processes listed before it); the wait says the step both ways and counts the page job\'s time in the queue', L0.join('\n') + '\n' + w.out);
    await api('/api/bench/jobs/' + pj.id + '/progress', { hs: HS, step: 1, of: 2, note: 'measure' });
    ok(await until(() => /^(done|failed)$/.test(jobs.get(sj.id).state), 40000), 'the system trace job ends', w.out);
    await w.done;
    const S = jobs.get(sj.id), so = (S.result && S.result.steps[0] && S.result.steps[0].out) || {}, L = adbCmds(nA);
    const at = fs.existsSync(path.join(RUN, 'atrace.log')) ? fs.readFileSync(path.join(RUN, 'atrace.log'), 'utf8').trim().split('\n').pop() : '';
    const iAt = L.findIndex((l) => /shell atrace -t/.test(l)), iPs = L.map((l, k) => (l.endsWith('shell ps -A -T -o USER,PID,PPID,TID,NAME,CMD') ? k : -1)).filter((k) => k >= 0);
    const psl = fs.existsSync(path.join(RUN, 'ps.log')) ? fs.readFileSync(path.join(RUN, 'ps.log'), 'utf8').trim().split('\n').slice(-2).join() : '';
    ok(S.state === 'done' && so.tool === 'atrace' && so.cats.join() === 'sched,freq,thermal,memreclaim' && at === JSON.stringify(['atrace', '-t', '2', '-b', '4096', 'sched', 'freq', 'thermal', 'memreclaim']) && so.bufKB === 4096 &&
      so.kgsl.join() === KGSL_FILES.join() && !L.some((l) => /async_stop/.test(l)) && /the kgsl sampler read every 100 ms or so, about 10 short processes a second of its own \(adb shell\)/.test(so.notes) &&
      L.some((l) => /kgsl-3d0; echo p \$\$; read u x < \/proc\/uptime/.test(l)) && iPs.length === 2 && iPs[0] < iAt && iPs[1] > iAt && psl === 'before,after' && /the GPU's kgsl files here: gpubusy, gpu_busy_percentage, gpuclk/.test(so.notes),
      'atrace with the categories the headset lists (no gfx), its buffer, the kgsl sampler beside it (every 100 ms), ps before and after', JSON.stringify(so).slice(0, 500) + '\n' + at + '\n' + psl);
    ok(so.t0 === 1765280000000 && so.t1 > so.t0 && so.frame && so.frame.over20 === 1 && so.long.length === 1 && so.win.gpuFrom === 'gpu_busy_percentage' && so.policies.length === 2 && so.heat && so.heat.before && so.heat.before.cpu === 36.4 && !('first' in so) && !('sync' in so),
      'the record: the headset\'s clock from atrace\'s marker, the frames, the windows, the clusters, the heat before and after', JSON.stringify(so).slice(0, 600));
    ok(!/secret/i.test(JSON.stringify(S)) && !/\/data\//.test(JSON.stringify(S)), 'nothing of the app or of a path in what the relay got');
    const kept = fs.existsSync(KEEP) ? fs.readdirSync(KEEP).sort() : [], kt = fs.existsSync(path.join(KEEP, sj.id + '.systrace.txt')) ? fs.readFileSync(path.join(KEEP, sj.id + '.systrace.txt'), 'utf8') : '';
    const kn = fs.existsSync(path.join(KEEP, sj.id + '.systrace-names.txt')) ? fs.readFileSync(path.join(KEEP, sj.id + '.systrace-names.txt'), 'utf8') : '';
    ok(kept.join() === [sj.id + '.systrace-names.txt', sj.id + '.systrace.txt'].join() && kt.includes('SecretGameThr') && /^s 0\.\d+ - - 40 /m.test(kt) && /^app\tcom\.secret\.game\t/m.test(kn) && /^app\tSecretGameThr\t/m.test(kn) && /gpuss-0-usr/.test(kn) &&
      /The raw system trace is kept in .*, the names behind its labels beside it/.test(w.out) && /the raw trace and the names behind the labels are kept on the owner's computer/.test(so.notes),
      '--keep-traces: the raw text, the sampler\'s lines and the names behind the labels on this computer only, said', kept.join() + '\n' + kn.slice(0, 600) + '\n' + w.out);
    // (SPEC 40.1: the same raw text and names to the relay, gzip-compressed, beside the step's record, said; the record keeps numbers)
    {
      const R = sysraw.get(sj.id + '/0/raw'), N = sysraw.get(sj.id + '/0/names');
      const rt = R ? zlib.gunzipSync(R.buf).toString() : '', nt = N ? zlib.gunzipSync(N.buf).toString() : '';
      ok(R && N && R.type === 'application/gzip' && N.type === 'application/gzip' && kt.includes('# tracer: nop (BenchNet)') && rt === kt.replace('(BenchNet)', '(<wifi>)') && !rt.includes('BenchNet') && nt === kn &&
        R.state === 'running' && R.note === 'systrace: sending the raw trace' && N.state === 'running' && N.note === 'systrace: sending the names behind the labels' && N.seq < R.seq &&
        so.raw && so.raw.sent === true && so.raw.bytes === R.buf.length && so.raw.names === N.buf.length &&
        /The raw system trace went to the relay \(\d+\.\d MB compressed, its names beside it; kept 7 days; it names every process and thread and holds any text a program wrote into the trace\): node tools\/bench\/bench\.mjs systrace-raw \S+ --step 0 --out <folder>\./.test(w.out) &&
        /the raw trace and the names behind the labels went to the relay \(every name in them, and any text a program wrote into the trace; kept 7 days: bench\.mjs systrace-raw\)/.test(so.notes),
        'the names, then the raw text to the relay: gzip, the same bytes as the kept files once unpacked (the Wi-Fi network\'s name as <wifi>), each sent while the job runs after a word to the relay; the record says sent and the sizes', JSON.stringify(so.raw) + '\n' + (R ? R.type + ' ' + R.state + ' ' + R.note + ' ' + R.seq : 'none') + ' / ' + (N ? N.note + ' ' + N.seq : 'none') + ' / Wi-Fi name sent ' + rt.includes('BenchNet') + ', <wifi> sent ' + rt.includes('(<wifi>)') + ', kept ' + kt.includes('(BenchNet)') + ', same otherwise ' + (rt === kt.replace('(BenchNet)', '(<wifi>)')) + ', names same ' + (nt === kn) + '\n' + w.out.slice(-800));
      // (gzPack: the lines compressed as they come; past its limit nothing kept, said as over)
      const g1 = gzPack(1 << 20); for (let k = 0; k < 500; k++) g1.add('line ' + k);
      const e1 = await g1.end();
      const g2 = gzPack(64); for (let k = 0; k < 5000; k++) g2.add(crypto.randomBytes(16).toString('hex'));
      const e2 = await g2.end();
      ok(e1.buf && zlib.gunzipSync(e1.buf).toString() === Array.from({ length: 500 }, (x, k) => 'line ' + k + '\n').join('') && e1.bytes === e1.buf.length && e2.over === true && !e2.buf,
        'gzPack: the lines gzip-compressed in order; past its limit: over, nothing kept', JSON.stringify([e1.bytes, e2]));
      // (the review: a line a write left zlib's queue 88 s to drain for two million lines; about 64 KB a write drains at once)
      const big = 'x'.repeat(80), t0 = Date.now(), g3 = gzPack(); for (let k = 0; k < 300000; k++) g3.add(big + k);
      const e3 = await g3.end(), dt = Date.now() - t0, t3 = e3.buf ? zlib.gunzipSync(e3.buf).toString() : '';
      ok(e3.buf && t3.length === 300000 * 81 + Array.from({ length: 300000 }, (x, k) => String(k).length).reduce((a, b) => a + b, 0) && t3.startsWith(big + '0\n') && t3.endsWith(big + '299999\n') && dt < 15000,
        'gzPack: 300,000 lines handed on in batches, every line in order, packed in ' + dt + ' ms', String(dt));
      const hd = ssidHide('BenchNet');
      ok(hd('  wpa-900 [001] 1.5: tracing_mark_write: B|900|connect BenchNet ok') === '  wpa-900 [001] 1.5: tracing_mark_write: B|900|connect <wifi> ok' && hd('"BenchNet"') === '"<wifi>"' &&
        hd('BenchNetX BenchNet-5 aBenchNet') === 'BenchNetX BenchNet-5 aBenchNet' && ssidHide('a.b(c')('x a.b(c y') === 'x <wifi> y' && ssidHide('ab')('ab cd') === 'ab cd' && ssidHide('')('x') === 'x' && ssidHide(null)('x') === 'x',
        'the Wi-Fi network\'s name kept out of the raw text sent: a whole word only (not inside another name), its characters taken as they are, fewer than 3 characters left', hd('"BenchNet" BenchNet-5'));
    }
    // (the page job cancelled while the system trace waits for it: said both ways, with where it had got to)
    {
      const pc = await api('/api/bench/jobs', { v: 1, label: 'systraced page job, cancelled', to: 'page', need: 'any', steps: [{ cmd: 'wait', sec: 5 }, { cmd: 'measure', sec: 2 }] });
      jobs.get(pc.id).state = 'running'; jobs.get(pc.id).progress = { step: 0, of: 2, note: 'wait' };
      const sc2 = await api('/api/bench/jobs', { v: 1, label: 'systrace, its page job cancelled', to: 'adb', steps: [{ cmd: 'systrace', sec: 2, job: pc.id, step: 1 }] });
      const wc = helper(['watch', '--once', '--no-awake', '--site', site('ok')], {}, 60000);
      ok(await until(() => /System trace: armed, waiting for job/.test(wc.out), 25000), 'armed, waiting for the cancelled job\'s step', wc.out);
      jobs.get(pc.id).state = 'cancelled';
      await wc.done;
      ok(jobs.get(sc2.id).state === 'failed' && /the job ended before step 2 \(step=1\): it was cancelled at step 1 \(step=0\)/.test(jobs.get(sc2.id).why || ''),
        'a page job cancelled while the system trace waits: the step fails, both numbers said and where it had got to', jobs.get(sc2.id).why);
    }
    // (no atrace on the headset: a clear line, the step failed)
    setNet({ care: { noatrace: true } });
    const nj = await api('/api/bench/jobs', { v: 1, label: 'no atrace', to: 'adb', steps: [{ cmd: 'systrace', sec: 1 }] });
    await helper(['watch', '--once', '--no-awake', '--site', site('ok')], {}, 60000).done;
    ok(jobs.get(nj.id).state === 'failed' && /this headset has no atrace that lists its categories \(not found, exit 127\)$/.test(jobs.get(nj.id).why),
      'a build without atrace: the step fails with a clear line, in fixed words (the shell\'s own words on this computer\'s console only)', jobs.get(nj.id).why);
    // (L5 review: an atrace that does not end by itself: tracing stopped on the headset afterwards, said)
    setNet({ care: { atraceExit: 1 } });
    const ej = await api('/api/bench/jobs', { v: 1, label: 'atrace ends in an error', to: 'adb', steps: [{ cmd: 'systrace', sec: 1 }] });
    await helper(['watch', '--once', '--no-awake', '--site', site('ok')], {}, 60000).done;
    const eo = (jobs.get(ej.id).result && jobs.get(ej.id).result.steps[0].out) || {}, alog = fs.readFileSync(path.join(RUN, 'atrace.log'), 'utf8').trim().split('\n');
    ok(jobs.get(ej.id).state === 'done' && /atrace did not end by itself: stopped afterwards \(atrace --async_stop\)/.test(eo.notes || '') && alog[alog.length - 1] === JSON.stringify(['atrace', '--async_stop']),
      'an atrace that ends in an error: its events kept, tracing stopped on the headset (atrace --async_stop), said in the notes', (eo.notes || '') + '\n' + alog.slice(-2).join('\n'));
    // (the L5 and M5 review: a buffer the headset refuses at once, nothing traced: asked again at 5120 KB, said in fixed words; atrace's
    // own words, which here name an app's package, only on this computer's console)
    setNet({ care: { atraceMaxKB: 5120 } });
    const bj = await api('/api/bench/jobs', { v: 1, label: 'atrace refuses the buffer', to: 'adb', steps: [{ cmd: 'systrace', sec: 10 }] });
    const bwr = await helper(['watch', '--once', '--no-awake', '--site', site('ok')], {}, 60000).done;
    const B = jobs.get(bj.id), bo = (B.result && B.result.steps[0] && B.result.steps[0].out) || {}, blog = fs.readFileSync(path.join(RUN, 'atrace.log'), 'utf8').trim().split('\n').map((l) => JSON.parse(l)).filter((x) => x[1] === '-t').slice(-2);
    ok(B.state === 'done' && blog.length === 2 && blog[0][4] === '12288' && blog[1][4] === '5120' && bo.bufKB === 5120 && /atrace refused a 12288 KB buffer a CPU \(exit 1\): asked again with 5120 KB/.test(bo.notes || '') &&
      !/secret|Cannot allocate/i.test(JSON.stringify(B)) && /atrace -b 12288 said \(on this computer only, never sent\): atrace: error setting buffer_size_kb for com\.secret\.other/.test(bwr.out),
      'a 12 MB buffer refused at once (10 s on eight CPUs): asked again with 5120 KB, the record\'s note in fixed words (exit 1), atrace\'s own words (an app\'s name) on this computer\'s console only', JSON.stringify(blog) + '\n' + (bo.notes || '') + '\n' + (B.why || ''));
    setNet({});
    // (the wait for the step, sysWaitS: the job's limit less the capture and 120 s, at least 60 s where the limit allows, never past
    // the limit less the capture, at least 5 s; and atrace's failures in fixed words)
    ok(sysWaitS(300, 30) === 150 && sysWaitS(300, 2) === 178 && sysWaitS(undefined, 10) === 170 && sysWaitS(60, 10) === 50 && sysWaitS(200, 10) === 70 && sysWaitS(1, 30) === 5 && sysWaitS(3600, 10) === 900 &&
      exitWord({ ok: false, code: 127, err: '/system/bin/sh: atrace: inaccessible or not found' }) === 'not found, exit 127' && exitWord({ ok: false, code: 1, err: 'com.secret.other' }) === 'exit 1' &&
      exitWord({ ok: false, late: true, err: 'no end within 100 s' }) === 'no end within 100 s' && exitWord({ ok: false, killed: true, code: null, err: 'x' }) === 'no end in time' && exitWord(null) === 'no answer',
      'the wait for the step at limits 300 (sec 30: 150 s; sec 2: 178 s), 60 (50 s, not past the limit), 1 (5 s); a failure\'s fixed words (never its text)',
      JSON.stringify([sysWaitS(300, 30), sysWaitS(300, 2), sysWaitS(60, 10), sysWaitS(200, 10), sysWaitS(1, 30)]));
    // (L5 review: a job id of another shape names no file and reaches no path: left alone)
    ok(JOB_ID.test('20261209-121500-ab12') && !JOB_ID.test('../../x') && !JOB_ID.test('20261209-121500-ab12/../x') && !JOB_ID.test(''), "a job id: the relay's shape only");
    jobs.set('../evil', { id: '../evil', state: 'queued', to: 'adb', at: Date.now(), steps: [{ cmd: 'systrace', sec: 1 }] });
    const bw = await helper(['watch', '--once', '--no-awake', '--site', site('ok'), '--keep-traces', KEEP], {}, 60000).done;
    ok(/A job whose id is not a bench job id was left alone \(nothing run, nothing written\)\./.test(bw.out) && fs.readdirSync(KEEP).length === 2 && !fs.existsSync(path.join(RUN, 'evil.systrace.txt')), 'a job whose id is not the relay\'s shape: left alone, no file', bw.out);
    jobs.get('../evil').state = 'cancelled';
    // (SPEC 40.1: an older relay, which takes no raw traces: said once for two steps, each step done, the trace still kept here)
    {
      OLD.on = true;
      const KEEP2 = path.join(RUN, 'systraces-old'), oj = await api('/api/bench/jobs', { v: 1, label: 'systrace, an older relay', to: 'adb', steps: [{ cmd: 'systrace', sec: 1 }, { cmd: 'systrace', sec: 1 }] });
      const ow = await helper(['watch', '--once', '--no-awake', '--site', site('ok'), '--keep-traces', KEEP2], {}, 90000).done;
      OLD.on = false;
      const O = jobs.get(oj.id), os0 = (O.result && O.result.steps) || [];
      ok(O.state === 'done' && os0.length === 2 && os0.every((x) => x.ok && x.out.raw && x.out.raw.sent === false && /older relay/.test(x.out.raw.why) && /the raw trace was not sent to the relay: the relay takes none yet \(an older relay\)/.test(x.out.notes)) &&
        (ow.out.match(/takes no raw system traces yet \(an older relay\)/g) || []).length === 1 && /It is kept in /.test(ow.out) && fs.existsSync(path.join(KEEP2, oj.id + '.systrace.txt')) && !sysraw.has(oj.id + '/0/raw'),
        'an older relay: the refusal said once for two steps, each step done with sent false and why, the raw text still kept with --keep-traces', JSON.stringify(os0.map((x) => x.out && x.out.raw)) + '\n' + ow.out.slice(-1200));
    }
    // (L5 review: while a job runs the minute's looks leave the headset alone, the activities at most every five minutes; a closed
    // terminal (SIGHUP) gives the override back as Ctrl+C does)
    const nM = adbLog().length;
    const mj = await api('/api/bench/jobs', { v: 1, label: 'systrace, the looks held', to: 'adb', steps: [{ cmd: 'systrace', sec: 2 }] });
    const wm = helper(['watch', '--site', site('ok')], { BENCH_ADB_LOOK_MS: '400' }, 90000);
    ok(await until(() => /^(done|failed)$/.test(jobs.get(mj.id).state), 40000), 'the job ends', wm.out);
    await sleep(2500);
    wm.ch.kill('SIGHUP');
    const wmr = await wm.done, LM = adbCmds(nM), iA = LM.findIndex((l) => /shell atrace -t/.test(l)), iP = LM.findIndex((l, k) => k > iA && /shell ps -A -T/.test(l));   // (the ps after the capture: one runs before it too)
    ok(jobs.get(mj.id).state === 'done' && iA > 0 && iP > iA && !LM.slice(iA, iP).some((l) => /shell dumpsys (vrpowermanager|activity activities|wifi|audio)|shell cmd wifi status|shell df \/|random\/boot_id|media_session volume|shell media volume/.test(l)) &&
      LM.filter((l) => /shell cmd media_session volume --stream 3 --get/.test(l)).length === 1 && VOL_EVERY === 300000 &&
      LM.slice(iP).some((l) => /shell dumpsys vrpowermanager/.test(l)) && LM.slice(iP).some((l) => /shell df \/sdcard/.test(l)) && LM.filter((l) => /shell dumpsys activity activities/.test(l)).length === 1 && FRONT_EVERY === 300000,
      'while the job ran: no fleet care read, no proximity look, no volume (each every 0.4 s here, back after it); the activities and the volume read once (at most every five minutes)', LM.join('\n').slice(-3000));
    ok(wmr.code === 129 && /The headset may sleep again as it is set to/.test(wmr.out), 'SIGHUP (a closed terminal): the override given back, exit 129', wmr.out.slice(-600));
    // (a phone's helper: not on a phone)
    await page.goto(site('ph') + '#dev=on&bench=on');
    const pj2 = await api('/api/bench/jobs', { v: 1, label: 'systrace on a phone', to: 'adb', kind: 'phone', steps: [{ cmd: 'systrace', sec: 1 }] });
    await helper(['watch', '--once', '--no-awake', '--phone', '--site', site('ph')], { SHIM_DEVICES: 'both' }, 60000).done;
    ok(jobs.get(pj2.id).state === 'failed' && /not on a phone/.test(jobs.get(pj2.id).why), "a phone's helper refuses it: the Quest's helper only", jobs.get(pj2.id).why);
    jobs.get(pj.id).state = 'cancelled';
  }

  // (L5, SPEC 39: fleet care on one headset: the readers, check, watch's proximity read-back, a restart, a new address)
  if (want('care')) {
    console.log('Fleet care (L5, SPEC 39)');
    setNet({}); clearQueue();
    const h = parseHeat('Thermal Status: 2\nCached temperatures:\n\tTemperature{mValue=44.25, mType=0, mName=cpu-0, mStatus=0}\n\tTemperature{mValue=47.1, mType=0, mName=cpu-4, mStatus=0}\n\tTemperature{mValue=41, mType=1, mName=gpu, mStatus=0}\n\tTemperature{mValue=33.1, mType=2, mName=battery, mStatus=0}\n\tTemperature{mValue=36.0, mType=3, mName=skin, mStatus=0}\n');
    ok(h.status === 2 && h.cpu === 47.1 && h.gpu === 41 && h.battery === 33.1 && h.skin === 36 && heatTop(h) === 47.1 && parseHeat('nothing here') === null && parseHeat('Thermal Status: 0\n').status === 0, 'heat: the thermal status and the hottest of each kind', JSON.stringify(h));
    // (18 December 2026: q3u's CPU 87 C and GPU 86.9 C, unmoved for five hours. The current section from the HAL when it lists a
    // reading, and only it; else the cached one, said as cached. Headings with more words, either order, Windows line ends)
    const HAL = 'Current temperatures from HAL:\n\tTemperature{mValue=55.0, mType=0, mName=cpu-1-0, mStatus=0}\n\tTemperature{mValue=53, mType=1, mName=gpu0, mStatus=0}\n\tTemperature{mValue=41.5, mType=3, mName=skin, mStatus=0}\n';
    const CACHED = 'Cached temperatures:\n\tTemperature{mValue=87.0, mType=0, mName=cpu-1-0, mStatus=0}\n\tTemperature{mValue=86.9, mType=1, mName=gpu0, mStatus=0}\n\tTemperature{mValue=44.1, mType=3, mName=skin, mStatus=0}\n';
    const TAIL = 'HAL Ready: true\nHAL connection:\n\tThermalHAL 2.0 connected: yes\n', COOL = 'Current cooling devices from HAL:\n\tCoolingDevice{mValue=0, mType=2, mName=gpu}\nTemperature static thresholds from HAL:\n\tTemperatureThreshold{mType=0, mName=cpu-1-0, mHotThrottlingThresholds=[95.0]}\n';
    const hc = [parseHeat('IsStatusOverride: false\nThermal Status: 0\n' + CACHED + TAIL + HAL + COOL), parseHeat('Thermal Status: 0\n' + HAL + COOL + CACHED + TAIL),
      parseHeat(('Thermal Status: 0\n' + CACHED + TAIL + HAL.replace('from HAL:', 'from HAL (2 sensors):') + COOL).replace(/\n/g, '\r\n'))];
    const hn = parseHeat('Thermal Status: 1\n' + CACHED + TAIL), he = parseHeat('Thermal Status: 1\n' + CACHED + TAIL + 'Current temperatures from HAL:\n' + COOL), hs = parseHeat('Thermal Status: 0\nCurrent temperatures from HAL:\n' + CACHED + 'HAL Ready: false\n');
    ok(hc.every((x) => x.cpu === 55 && x.gpu === 53 && x.skin === 41.5 && x.battery === null && x.status === 0 && x.from === 'hal') && parseHeat('Thermal Status: 0\n' + HAL).from === 'hal',
      'heat: the current section from the HAL alone when it lists a reading (an old cached 87 C never wins), in either order, a longer heading, CRLF', JSON.stringify([hc[0], hc[1], hc[2]]));
    ok(hn.cpu === 87 && hn.gpu === 86.9 && hn.skin === 44.1 && hn.status === 1 && hn.from === 'cached' && h.from === 'cached', 'heat: no current section, the cached readings, said as cached', JSON.stringify([hn, h]));
    ok(he.cpu === 87 && he.from === 'cached' && hs.cpu === 87 && hs.from === 'cached' && parseHeat('Thermal Status: 0\n').from === null,
      'heat: a current section with no reading (empty, or only cooling devices) gives the cached readings; a status alone, from nothing', JSON.stringify([he, hs]));
    ok(/^CPU 55 C, GPU 53 C, skin 41\.5 C, thermal status 0/.test(heatText(hc[0])) && /^CPU 87 C, GPU 86\.9 C, skin 44\.1 C \(cached: the system listed no current readings\), thermal status 1/.test(heatText(hn)),
      'heat: the printed line says cached only when that is all there was', heatText(hc[0]) + ' / ' + heatText(hn));
    // (q3u's real report of 18 December 2026, shim/thermal-q3.mjs: until that day the helper said CPU 87 C, GPU 86.9 C, skin
    // 60.2 C, battery 57.8 C from it. The current section's CPU 68.9 and GPU 66.5; the surface estimate, surf-virt-usr, by its
    // name; the hottest other type 3 a board sensor, soc-usr; the cell, battery 41.0, beside the power chip's zone, pm8550b_tz)
    const Q = Q3_THERMAL_2026_12_18, q = parseHeat(Q), qs = heatSections(Q), qc = parseHeat(Q.replace(/Current temperatures from HAL:[^]*?(?=Current cooling)/, ''));
    ok(q.from === 'hal' && q.status === 0 && q.cpu === 68.9 && q.gpu === 66.5 && q.surface === 39.6 && q.skin === 60.2 && q.skinName === 'soc-usr' && q.battery === 41 && q.power === 57.8,
      'heat, q3u\'s real report: CPU 68.9 and GPU 66.5 from the HAL (not the cached 87 and 86.9), surface 39.6, board soc-usr 60.2, the cell 41, the power chip 57.8', JSON.stringify(q));
    ok(heatText(q) === 'surface 39.6 C, CPU 68.9 C, GPU 66.5 C, board 60.2 C (soc-usr), battery 41 C, power chip 57.8 C, thermal status 0 (none)' && heatBody(q) === 39.6 && heatTop(q) === 68.9 &&
      heatKind(q) === 'CPU' && heatCell(q) === '39.6 C surface, 68.9 C CPU' && careQuery({ heat: q }, null) === '&heat=40&soc=69&therm=0',
      'heat, q3u\'s real report: the line names the surface and the board for what they are; heat sent is the surface (40), soc the chip (69)', heatText(q) + ' / ' + careQuery({ heat: q }, null));
    // (the section finder on the real shape: HAL Ready and HAL connection with its indented line between the two lists; the
    // cooling devices and the static thresholds after them, never read; the types 6, 7 and 9 never read as a temperature)
    const qx = parseHeat('Thermal Status: 0\nCurrent temperatures from HAL:\n' + (Q.match(/\tTemperature\{[^\n]*mType=[679],[^\n]*\n/g) || []).join('') + Q.slice(Q.indexOf('Current cooling')));
    ok(qs.hal != null && qs.cached != null && !/HAL Ready|ThermalHAL|CoolingDevice|TemperatureThreshold/.test(qs.hal + qs.cached) && (qs.hal.match(/Temperature\{/g) || []).length === 53 &&
      (qs.cached.match(/Temperature\{/g) || []).length === 53 && /^\s*Temperature\{mValue=40\.691, mType=2, mName=batt-virt-usr/.test(qs.hal) && /mName=usb-conn, mStatus=0\}\n$/.test(qs.hal) &&
      qx && qx.from === null && qx.cpu === null && qx.battery === null && qx.surface === null,
      'heat, the real shape: each list alone between its heading and the next (HAL Ready, HAL connection, cooling devices, thresholds never in one); types 6, 7 and 9 (0.0, -93.0, 1125.0) never a temperature', JSON.stringify([qs.hal && qs.hal.slice(-80), qx]));
    ok(qc.from === 'cached' && qc.cpu === 87 && qc.gpu === 86.9 && qc.surface === 30.8 && qc.skinName === 'soc-usr' && qc.battery === 33 && qc.power === 34.3 && /^surface 30\.8 C, CPU 87 C, GPU 86\.9 C, board 35\.2 C \(soc-usr\), battery 33 C, power chip 34\.3 C \(cached/.test(heatText(qc)),
      'heat, the same report without its current list: the cached readings, said as cached, named the same way', heatText(qc));
    // (no surface estimate named, as a Quest 2's may be (none of its reports seen yet): heat as before, the hottest skin or battery
    // kind; the cell by the fuel gauge's or the virtual name when no battery; a long or odd sensor name left out)
    const qn = parseHeat('Thermal Status: 0\nCurrent temperatures from HAL:\n\tTemperature{mValue=50.5, mType=3, mName=skin-therm, mStatus=0}\n\tTemperature{mValue=44, mType=2, mName=pm7250b_tz, mStatus=0}\n\tTemperature{mValue=38.2, mType=2, mName=batt-virt-usr, mStatus=0}\n\tTemperature{mValue=39.1, mType=2, mName=bq27z561-0, mStatus=0}\n');
    const qo = parseHeat('Current temperatures from HAL:\n\tTemperature{mValue=45, mType=3, mName=a-very-long-sensor-name-0, mStatus=0}\n\tTemperature{mValue=30, mType=3, mName=surf-virt-usr, mStatus=0}\n');
    ok(qn.surface === null && qn.skin === 50.5 && qn.battery === 39.1 && qn.power === 44 && heatBody(qn) === 50.5 && heatText(qn) === 'skin 50.5 C, battery 39.1 C, power chip 44 C, thermal status 0 (none)' && heatCell(qn) === '50.5 C skin' &&
      heatBody({ skin: 40, battery: 41, power: 45 }) === 45 && qo.skinName === null && heatText(qo) === 'surface 30 C, board 45 C' && heatKind(qo) === 'board',
      'heat, no surface estimate named: the hottest skin or battery kind sent, as before; the fuel gauge\'s reading as the cell; a long name left out', heatText(qn) + ' / ' + heatText(qo));
    // (show's heat before and after a system trace says the same words: the surface first, board, power chip, cached said so)
    const qm = (systraceMd({ sec: 2, events: 1, heat: { before: q, after: qc } }, 0).match(/^Heat before: .*$/m) || [''])[0], qm2 = (systraceMd({ sec: 2, events: 1, heat: { before: qn, after: null } }, 0).match(/^Heat before: .*$/m) || [''])[0];
    ok(qm === 'Heat before: surface 39.6 C, cpu 68.9 C, gpu 66.5 C, board 60.2 C, battery 41 C, power chip 57.8 C, thermal status 0; after: surface 30.8 C, cpu 87 C, gpu 86.9 C, board 35.2 C, battery 33 C, power chip 34.3 C (cached), thermal status 0.' &&
      qm2 === 'Heat before: skin 50.5 C, battery 39.1 C, power chip 44 C, thermal status 0; after: unknown.',
      'show: a system trace\'s heat before and after, the surface first and the board said so; no surface named, skin as before', qm + ' / ' + qm2);
    const w1 = parseWifi('Wifi is enabled\nWifi is connected to "Lab 5G"\nWifiInfo: SSID: "Lab 5G", BSSID: 02:00:00:00:00:00, Supplicant state: COMPLETED, RSSI: -61, Link speed: 866Mbps, Tx Link speed: 866Mbps, Frequency: 5500MHz, Net ID: 0\n');
    const w2 = parseWifi('Wi-Fi is enabled\nmWifiInfo SSID: "Guest", BSSID: 02:00:00:00:00:00, Supplicant state: COMPLETED, RSSI: -74, Link speed: 433Mbps, Frequency: 2437MHz, Net ID: 0\n');
    const w3 = parseWifi('Wifi is disabled\n'), w4 = parseWifi('Wifi is enabled\nWifi is not connected\n'), w5 = parseWifi('Unknown command: status');
    ok(w1.ssid === 'Lab 5G' && w1.rssi === -61 && w1.mbps === 866 && w1.mhz === 5500 && w1.connected && w2.ssid === 'Guest' && w2.rssi === -74 && w3.on === false && w4.on && !w4.connected && w5 === null,
      'Wi-Fi: cmd wifi status and dumpsys wifi (an older build), off, not connected, refused', JSON.stringify([w1, w2, w3, w4, w5]));
    const d1 = parseDf('Filesystem       1K-blocks     Used Available Use% Mounted on\n/dev/fuse        110000000 66700000  43300000  61% /storage/emulated\n'), d2 = parseDf('Filesystem             Size   Used   Free   Blksize\n/sdcard                108.4G  64.1G  44.3G   4096\n');
    ok(d1.freeGB === 41.3 && d1.totalGB === 104.9 && d2.freeGB === 44.3 && d2.totalGB === 108.4 && parseDf('df: /sdcard: No such file') === null, 'storage: toybox\'s df and an older one\'s', JSON.stringify([d1, d2]));
    const A12 = '  * Task{a1 #42 type=standard A=10060:com.oculus.browser U=0 visible=true visibleRequested=true mode=fullscreen sz=1}\n    * Hist  #0: ActivityRecord{d4 u0 com.oculus.browser/.PanelActivity t42}\n  * Task{0f #2 type=home A=1000:com.oculus.vrshell U=0 visible=true sz=1}\n    * Hist  #0: ActivityRecord{ab u0 com.oculus.vrshell/.MainActivity t2}\n  * Task{11 #7 type=standard A=10150:com.example.game U=0 visible=false sz=1}\n    * Hist  #0: ActivityRecord{22 u0 com.example.game/.Main t7}\n  ResumedActivity: ActivityRecord{d4 u0 com.oculus.browser/.PanelActivity t42}\n';
    const A10 = '  Stack #12: type=standard mode=fullscreen\n    * TaskRecord{4a1 #42 A=com.example.game U=0 StackId=12 sz=1}\n      * Hist #0: ActivityRecord{5b2 u0 com.example.game/.Main t42}\n          visible=true sleeping=false\n  mResumedActivity: ActivityRecord{5b2 u0 com.example.game/.Main t42}\n';
    const AS = '  * Task{0f #2 type=home A=1000:com.oculus.vrshell U=0 visible=true sz=1}\n    * Hist  #0: ActivityRecord{ab u0 com.oculus.vrshell/.MainActivity t2}\n  ResumedActivity: ActivityRecord{ab u0 com.oculus.vrshell/.MainActivity t2}\n';
    const f12 = parseFront(A12), f10 = parseFront(A10), fs_ = parseFront(AS);
    ok(f12.front === 'com.oculus.browser' && f12.visible.join() === 'com.oculus.browser' && f10.front === 'com.example.game' && fs_.front === '' && parseFront('no activities') === null &&
      frontWord(f12, 'com.oculus.browser', true) === 'page' && frontWord(f12, 'com.oculus.browser', false) === 'browser' && frontWord(f10, 'com.oculus.browser', true) === 'other' && frontWord(fs_, 'com.oculus.browser', true) === 'shell',
      'the app in front: Android 12\'s and 10\'s lists, the shell\'s own windows left out; to the relay only a fixed word', JSON.stringify([f12, f10, fs_]));
    const pk = parsePackage('Packages:\n  Package [com.oculus.browser] (3f):\n    versionName=39.2.0.10.65\n      runtime permissions:\n        android.permission.CAMERA: granted=false, flags=[ ]\n        horizonos.permission.HEADSET_CAMERA: granted=true, flags=[ ]\n');
    ok(parseProx('  Virtual proximity state: CLOSE\n') === 'CLOSE' && parseProx('mHeadsetMounted=false') === null && pk.version === '39.2.0.10.65' && pk.perms['android.permission.CAMERA'] === false && pk.perms['horizonos.permission.HEADSET_CAMERA'] === true && parsePackage('Unable to find package: x') === null,
      'the proximity override\'s state, a package\'s version and permissions', JSON.stringify(pk));
    const cq = careQuery({ heat: h, wifi: w1, disk: d1, front: f10, prox: 'CLOSE', browser: 'com.oculus.browser' }, true);
    ok(cq === '&heat=36&soc=47&therm=2&rssi=-61&free=41.3&front=other&prox=close' && careQuery(null) === '' && careQuery({ heat: null, wifi: null, disk: null, front: null, prox: null, browser: 'x' }, null) === '&prox=none',
      'to the relay: numbers and fixed words only, never the network\'s or an app\'s name', cq);
    // (HO, SPEC 39.4: the overview's readings after the care numbers; the reading's age only with care; the owner's mark and the device's word)
    const T9 = 1796900000000, cx = careQuery({ heat: h, wifi: w1, disk: d1, front: f10, prox: 'CLOSE', browser: 'com.oculus.browser' }, true, { bat: { level: 86.6, charging: false, full: true }, vol: { pct: 33.3, muted: true }, at: T9 - 12400, now: T9, own: true, dev: 'quest-3' });
    ok(cx === cq + '&bat=87&chg=1&vol=33&mute=1&look=12&own=1&dev=quest-3' && careQuery(null, null, { bat: { level: 40, charging: false }, at: T9, dev: 'quest-2' }) === '&bat=40&chg=0&dev=quest-2' &&
      careQuery(null, null, { bat: null, vol: { pct: NaN } }) === '' && careQuery(null, null, { vol: { pct: 120 } }) === '&vol=100',
      'the overview\'s readings: battery (full counts as charging), volume and mute, the age only beside care, the mark and the device\'s word', cx);
    const cy = careQuery(null, null, { bat: { level: 50, charging: false, at: T9 - 61000 }, vol: { pct: 20, muted: false }, volAt: T9 - 240400, now: T9 });
    ok(cy === '&bat=50&chg=0&vol=20&mute=0&blook=61&vlook=240', 'the battery\'s and the volume\'s own ages beside them (blook, vlook)', cy);
    // (HO fix, SPEC 41.5: held=1 only while the helper holds its reopen, after the other readings)
    const ch1 = careQuery(null, null, { own: true, dev: 'quest-3', held: true }), ch0 = careQuery(null, null, { dev: 'quest-3', held: false });
    ok(ch1 === '&own=1&dev=quest-3&held=1' && ch0 === '&dev=quest-3' && careQuery(null, null, { held: true }) === '&held=1', 'held=1 while the reopen is held, nothing when not', ch1 + ' / ' + ch0);
    // (HO fix, SPEC 41.5: the job the helper's own word names: another of its own adb jobs first, else the page's job within 15 s
    // by its id ('' when the page gave none), else none)
    const JA = '20261210-101010-aaaa', JB = '20261210-101011-bbbb', JP = '20261210-101012-pppp', T0 = 1796900000000;
    const lj = [localJob(JA, new Set([JA, JB]), { id: JP, at: T0 }, T0), localJob(JA, new Set([JA]), { id: JP, at: T0 - 14000 }, T0), localJob(JA, new Set([JA]), { id: '', at: T0 - 1000 }, T0),
      localJob(JA, new Set([JA]), { id: JP, at: T0 - 15000 }, T0), localJob(JA, new Set([JA]), { id: '', at: 0 }, T0), localJob(JA, [], null, T0)];
    ok(JSON.stringify(lj) === JSON.stringify([{ id: JB }, { id: JP }, { id: '' }, null, null, null]), 'its own word names the job: another adb job of its own first, the page\'s job seen within 15 s, an unnamed one as \'\', else none', JSON.stringify(lj));
    // (HO review: the page's job left out when it is the asking job itself, as its own ids are; a page job of another id still
    // named. A helper takes one adb job at a time (its watch loop waits for each before asking again), so two of its own at once
    // are this unit check's alone: no round can run them)
    const ls = [localJob(JP, new Set([JP]), { id: JP, at: T0 - 1000 }, T0), localJob(JP, new Set([JP]), { id: JB, at: T0 - 1000 }, T0), localJob(JP, new Set([JP, JA]), { id: JP, at: T0 }, T0)];
    ok(JSON.stringify(ls) === JSON.stringify([null, { id: JB }, { id: JA }]), 'a job never refuses itself: the page\'s job of the same id left out, another named', JSON.stringify(ls));
    // (HO review, SPEC 41.5: the reopen's hold kept in adb.json's held by the helper's name, else its headset's serial number)
    ok(holdKey('q3x', '2G0YC1ZF8B0123') === 'name:q3x' && holdKey('', '2G0YC1ZF8B0123') === 'hw:2G0YC1ZF8B0123' && holdKey('', '') === '' &&
      holdKept({ held: { 'name:q3x': 1796900000000 } }, 'name:q3x') && !holdKept({ held: { 'name:q3x': 1 } }, 'name:q2s') && !holdKept({ held: { 'name:q3x': 'x' } }, 'name:q3x') && !holdKept({ held: [] }, '0') && !holdKept({}, 'name:q3x') && !holdKept({ held: { '': 1 } }, ''),
      'the hold kept by name, else serial number; only a time counts as kept', [holdKey('q3x', 'S'), holdKey('', 'S')].join());
    // (HO fix 2: the page's id saved beside the time, { at, hs }; the older number-only form read as a hold without one; an id not
    // a page's dropped; no time, no hold)
    const hq = (v) => JSON.stringify(holdOf({ held: { 'name:q3u': v } }, 'name:q3u'));
    // (EV, SPEC 42.2: with who set it, by, and a laptop's address, url; every form written before reads as the overview's)
    ok(hq({ at: 1796900000000, hs: 'qt3r5nuh' }) === '{"at":1796900000000,"hs":"qt3r5nuh","by":"overview","url":""}' && hq(1796900000000) === '{"at":1796900000000,"hs":"","by":"overview","url":""}' && hq({ at: 5, hs: 'adb' }) === '{"at":5,"hs":"","by":"overview","url":""}' &&
      hq({ hs: 'qt3r5nuh' }) === 'null' && hq([5]) === 'null' && holdKept({ held: { 'name:q3u': { at: 5, hs: 'qt3r5nuh' } } }, 'name:q3u') && !holdKept({ held: { 'name:q3u': { at: 'x' } } }, 'name:q3u'),
      'the hold with its page\'s id ({ at, hs }); the number-only form read as one without; a bad id dropped; no time, no hold', [hq({ at: 1, hs: 'qt3r5nuh' }), hq(1), hq({ hs: 'qt3r5nuh' })].join(' / '));
    ok(devWord('Quest_3') === 'quest-3' && devWord('Quest 3S') === 'quest-3s' && devWord('Quest_2') === 'quest-2' && devWord('Quest Pro') === 'quest-pro' && devWord('Pixel_8') === 'other' && devWord('') === '',
      'the device\'s word from adb\'s model name', [devWord('Quest_3'), devWord('Quest 3S'), devWord('Quest_2'), devWord('Pixel_8')].join());
    ok(careFlags({ heat: h, wifi: w2, disk: { freeGB: 1.2, totalGB: 100 }, front: fs_, browser: 'com.oculus.browser' }, {}).map((x) => x.split(':')[0]).join() === 'HOT,Wi-Fi weak,storage LOW,NOT in front' &&
      careLine({ name: 'q3x', care: { heat: 52, therm: 2, rssi: -75, free: 1.5, front: 'other', prox: 'open', at: Date.now() - 300000 } }, Date.now()) === 'q3x: 52 C (thermal 2) HOT, Wi-Fi -75 dBm weak, 1.5 GB free LOW, NOT in front: another app, proximity NOT held (5 min old)',
      'the flags in the helper\'s log and in status\'s line', careLine({ name: 'q3x', care: { heat: 52, therm: 2, rssi: -75, free: 1.5, front: 'other', prox: 'open', at: Date.now() - 300000 } }, Date.now()));
    // (SPEC 39.3: HOT from the thermal status 2 or more alone. 9 December 2026: the four bench headsets, mostly idle at thermal
    // status 0, read skin or battery 53 to 64 C and CPU or GPU 58 to 87 C; the first system trace, skin 62 to 67 C, battery type 58
    // to 63 C (the cell 41 C), CPU 64 to 71 C, GPU 62 to 68 C: none of them HOT, every one of them HOT by the old 48 C and 85 C)
    const dec9 = [{ cpu: 87, gpu: 80, skin: 64, battery: 63, status: 0 }, { cpu: 58, gpu: 60, skin: 53, battery: 55, status: 0 }, { cpu: 71.4, gpu: 67.6, skin: 66.9, battery: 62.9, status: 0 }, { cpu: 86, gpu: 70, skin: 60, battery: 61, status: 1 }];
    const dec9a = parseHeat('Thermal Status: 0\nCurrent temperatures from HAL:\n\tTemperature{mValue=67.2, mType=0, mName=cpu-1-0, mStatus=0}\n\tTemperature{mValue=64.4, mType=1, mName=gpu0, mStatus=0}\n\tTemperature{mValue=60.8, mType=2, mName=battery, mStatus=0}\n\tTemperature{mValue=64.2, mType=3, mName=skin, mStatus=0}\n');
    ok(dec9.every((x) => !heatHot(x)) && !heatHot(dec9a) && dec9a.cpu === 67.2 && dec9a.skin === 64.2 && heatHot({ status: 2 }) && heatHot({ status: 3, cpu: 50, skin: 30 }) && !heatHot(null) && !heatHot({}) && !heatHot({ cpu: 99 }) &&
      careLine({ name: 'q3a', care: { heat: 36, soc: 70, therm: 1 } }) === 'q3a: 36 C, CPU/GPU 70 C (thermal 1)' && careLine({ name: 'q3u', care: { heat: 64, soc: 87, therm: 0 } }) === 'q3u: 64 C, CPU/GPU 87 C (thermal 0)' &&
      careLine({ name: 'q3a', care: { heat: 49 } }) === 'q3a: 49 C' && careLine({ name: 'q3a', care: { heat: 40, soc: 60, therm: 2 } }) === 'q3a: 40 C, CPU/GPU 60 C (thermal 2) HOT' &&
      careFlags({ heat: dec9[0], wifi: null, disk: null, front: null, browser: 'com.oculus.browser' }, {}).length === 0,
      'HOT: the thermal status 2 or more alone; 9 December\'s readings at thermal status 0 (up to 64 C skin, 87 C CPU) shown and never flagged', careLine({ name: 'q3u', care: { heat: 64, soc: 87, therm: 0 } }));

    // (SPEC 40.3: preflight from the cloud, for this headset alone: read only, then with fix; its row to the relay, never the
    // network's name; refused while a measuring job runs on the headset)
    {
      await page.goto(site('ok') + '#dev=on&bench=on&benchxr=ar');
      setNet({ care: { zen: 1, timeout: 15000, saver: 0, vol: 2, wifi: { ssid: 'BenchNet', rssi: -60, mbps: 866, mhz: 5180 } } });
      const nP = adbLog().length, nF = pfPosts.length;
      const j1 = await api('/api/bench/jobs', { v: 1, label: 'preflight', to: 'adb', hs: HS, steps: [{ cmd: 'preflight' }] });
      let r = await helper(['watch', '--once', '--no-awake', '--name', 'q3t', '--site', site('ok')], {}, 60000).done;
      const J1 = jobs.get(j1.id), o1 = (J1.result && J1.result.steps[0] && J1.result.steps[0].out) || {}, P1 = pfPosts[nF], L1 = adbCmds(nP);
      ok(J1.state === 'done' && o1.name === 'q3t' && o1.how === 'job' && o1.job === j1.id && o1.fix === false && o1.sent === true && o1.dnd.ok === false && o1.vol.ok === false && o1.timeout.ok === false && o1.saver.ok === true &&
        o1.wifi.on === true && o1.wifi.connected === true && o1.wifi.rssi === -60 && o1.wifi.same === null && o1.wifi.ok === true && ['dnd', 'vol', 'timeout'].every((k) => o1.problems.includes(k)) && !o1.problems.includes('saver') && !o1.fixed.length && !o1.refused.length &&
        P1 && P1.body.rows.length === 1 && P1.body.rows[0].name === 'q3t' && !/BenchNet|192\.168|ssid/i.test(P1.raw) && !/BenchNet/.test(JSON.stringify(J1)) &&
        !L1.some((l) => /settings put|set_dnd|set-mode|pm grant|--set|prox_close/.test(l)) && /Preflight's table went to the relay/.test(r.out),
        'the preflight step: this headset\'s settings read, nothing written, the row by its name to the relay (the Wi-Fi as its signal, its network not compared), the step\'s out the same row', JSON.stringify(o1).slice(0, 900) + '\n' + r.out.slice(-800));
      const j2 = await api('/api/bench/jobs', { v: 1, label: 'preflight with fixes', to: 'adb', hs: HS, steps: [{ cmd: 'preflight', fix: true }] });
      const nQ = adbLog().length;
      r = await helper(['watch', '--once', '--no-awake', '--site', site('ok')], {}, 60000).done;
      const o2 = (jobs.get(j2.id).result && jobs.get(j2.id).result.steps[0].out) || {}, L2 = adbCmds(nQ);
      ok(jobs.get(j2.id).state === 'done' && o2.name === HS && o2.fix === true && /^dnd,timeout(,prox)?$/.test(o2.fixed.join()) && o2.problems.join() === 'vol' && o2.dnd.ok === true && o2.vol.ok === false &&
        L2.some((l) => l.endsWith(' shell cmd notification set_dnd off')) && L2.some((l) => l.endsWith(' shell settings put system screen_off_timeout 14400000')) &&
        !L2.some((l) => /media_session volume --stream 3 --set|media volume --stream 3 --set|set_dnd on|cmd power/.test(l)) && pfPosts.length === nF + 2 && pfPosts[nF + 1].body.rows[0].fix === true,
        'fix=true: the same fixes as fleet preflight --fix (Do Not Disturb off, the timeout, the override), the volume only read; without --name the page\'s id names the row', JSON.stringify(o2).slice(0, 700) + '\n' + L2.join('\n'));
      // (the review: the step's row by the name the cloud read from the relay's list, else by the name fleet add gave the headset
      // (adb.json's fleet, by its serial number), not by the page's id)
      const j2n = await api('/api/bench/jobs', { v: 1, label: 'preflight, named by the cloud', to: 'adb', hs: HS, steps: [{ cmd: 'preflight', name: 'q3n' }] });
      await helper(['watch', '--once', '--no-awake', '--site', site('ok')], {}, 60000).done;
      const cfg0 = fs.existsSync(CFG) ? fs.readFileSync(CFG, 'utf8') : null, c0 = cfg0 ? JSON.parse(cfg0) : {};
      fs.mkdirSync(path.dirname(CFG), { recursive: true });
      fs.writeFileSync(CFG, JSON.stringify(Object.assign({}, c0, { fleet: Object.assign({}, c0.fleet || {}, { q3f: { serial: '2G0YC1ZF8B0123', addr: '192.168.1.31:5555', model: 'Quest 3' } }) })));
      const j2f = await api('/api/bench/jobs', { v: 1, label: 'preflight, named by fleet add', to: 'adb', hs: HS, steps: [{ cmd: 'preflight' }] });
      await helper(['watch', '--once', '--no-awake', '--site', site('ok')], {}, 60000).done;
      if (cfg0 == null) fs.rmSync(CFG, { force: true }); else fs.writeFileSync(CFG, cfg0);
      const on = (j) => (jobs.get(j.id).result && jobs.get(j.id).result.steps[0].out) || {};
      ok(jobs.get(j2n.id).state === 'done' && on(j2n).name === 'q3n' && jobs.get(j2f.id).state === 'done' && on(j2f).name === 'q3f' && pfPosts.slice(-2).map((x) => x.body.rows[0].name).join() === 'q3n,q3f',
        'a helper without --name: its row by the name the cloud sent with the step, else by its fleet name (adb.json, by its serial number)', [on(j2n).name, on(j2f).name, jobs.get(j2n.id).why, jobs.get(j2f.id).why].join(' / '));
      const nF2 = pfPosts.length;
      const tb = newId();
      jobs.set(tb, { id: tb, label: 'a page job', state: 'running', to: 'page', hs: HS, at: Date.now(), steps: [{ cmd: 'wait' }] });
      const j3 = await api('/api/bench/jobs', { v: 1, label: 'preflight, busy', to: 'adb', hs: HS, steps: [{ cmd: 'preflight', fix: true }] });
      const nB = adbLog().length;
      await helper(['watch', '--once', '--no-awake', '--site', site('ok')], {}, 60000).done;
      jobs.get(tb).state = 'done';
      ok(jobs.get(j3.id).state === 'failed' && new RegExp('^a measuring job runs on this headset \\(job ' + tb + '\\): preflight waits until it has ended \\(send it again then\\)$').test(jobs.get(j3.id).why) &&
        !adbCmds(nB).some((l) => /settings put|set_dnd|pm grant|prox_close/.test(l)) && pfPosts.length === nF2,
        'a page job running on the headset (the relay\'s running jobs): refused, nothing read or written, nothing posted', jobs.get(j3.id).why);
      // (the review: a relay that cannot say whether a job runs counts as busy; a job taken while the settings are read stops the fixes)
      RUNS.fail = true;
      const j4 = await api('/api/bench/jobs', { v: 1, label: 'preflight, the relay cannot say', to: 'adb', hs: HS, steps: [{ cmd: 'preflight', fix: true }] });
      const nC = adbLog().length;
      await helper(['watch', '--once', '--no-awake', '--site', site('ok')], {}, 60000).done;
      RUNS.fail = false;
      const LC = adbCmds(nC);
      // (the settings as they were before the fixes above: the shim keeps what a command changed in shim-state.json's care)
      { const SST = path.join(RUN, 'shim-state.json'), x = JSON.parse(fs.readFileSync(SST, 'utf8')); delete x.care; fs.writeFileSync(SST, JSON.stringify(x)); }
      let calls = 0;
      RUNS.extra = () => (++calls > 1 ? [{ id: '20261128-142298-tlat', state: 'running', hs: HS, to: 'page', steps: 1 }] : []);
      const j5 = await api('/api/bench/jobs', { v: 1, label: 'preflight, a job taken meanwhile', to: 'adb', hs: HS, steps: [{ cmd: 'preflight', fix: true }] });
      const nD = adbLog().length;
      await helper(['watch', '--once', '--no-awake', '--site', site('ok')], {}, 60000).done;
      RUNS.extra = null;
      const LD = adbCmds(nD);
      ok(jobs.get(j4.id).state === 'failed' && /the relay could not say whether a measuring job runs on this headset \(it answered 500\): preflight waits/.test(jobs.get(j4.id).why) && !LC.some((l) => /settings (get|put)|set_dnd|pm grant|prox_close|media_session/.test(l)),
        'the relay cannot say: refused before anything is read or written', jobs.get(j4.id).why + '\n' + LC.filter((l) => /settings|set_dnd|pm grant|prox_close|media_session/.test(l)).join('\n'));
      ok(jobs.get(j5.id).state === 'failed' && /^a measuring job runs on this headset \(job 20261128-142298-tlat\): preflight waits until it has ended \(send it again then\); stopped before dnd's fix/.test(jobs.get(j5.id).why) && LD.some((l) => /settings get global zen_mode/.test(l)) && !LD.some((l) => /settings put|set_dnd|pm grant|prox_close|cmd power/.test(l)) && pfPosts.length === nF2,
        'a page job taken while the settings were read: the fixes stop before the first, nothing written, nothing posted', jobs.get(j5.id).why + ' / posts ' + (pfPosts.length - nF2) + '\n' + LD.filter((l) => /settings|set_dnd|pm grant|prox_close|cmd power/.test(l)).join('\n'));
      const md = preflightMd([o1, o2], Date.now());
      ok(/\| q3t \| now \| from the cloud \| ON \| 2\/15 \(13 %, LOW\) \|/.test(md) && /\| k3v9q2ma \| now \| from the cloud, with fixes \| off \(fixed\) \|/.test(md) && /-60 dBm/.test(md) && /set by hand/.test(md) && !/BenchNet/.test(md),
        'show and preflight\'s table: when and how, the cells, a fix beside its cell, the Wi-Fi as its signal', md);
      setNet({});
    }

    // check on a headset over Wi-Fi: each a line
    shim('disconnect');
    let r = await helper(['wireless']).done;
    ok(r.code === 0 && JSON.parse(fs.readFileSync(CFG, 'utf8')).addr === '192.168.1.23:5555', 'the headset switched to Wi-Fi first (wireless)', r.out);
    await page.goto(site('ok') + '#dev=on&bench=on&benchxr=ar');
    r = await helper(['check', '--site', site('ok')], { SHIM_DEVICES: 'wifi' }).done;
    ok(r.code === 0 && /Heat: surface 31\.2 C, CPU 36\.4 C, battery 33\.1 C, thermal status 1 \(light\)\./.test(r.out) && /Wi-Fi: "BenchNet", -52 dBm \(good\), 1201 Mbit\/s, 5 GHz\./.test(r.out) &&
      /Storage: 41\.3 GB free of 104\.9 GB\./.test(r.out) && /In front: Quest Browser\./.test(r.out) && /Proximity: /.test(r.out) && !/Fleet care:/.test(r.out),
      'check: heat, Wi-Fi, storage, the app in front and the proximity override, a line each, nothing flagged', r.out);
    setNet({ thermal: 3, care: { front: SECRET_APP, wifi: { ssid: 'Guest', rssi: -80, mbps: 72, mhz: 2437 }, freeKB: 1048576, noprox: true } });
    r = await helper(['check', '--site', site('ok')], { SHIM_DEVICES: 'wifi' }).done;
    ok(r.code === 0 && /In front: com\.secret\.other \(NOT Quest Browser: the headset has left the page\)\./.test(r.out) && /Fleet care: HOT/.test(r.out) && /Fleet care: Wi-Fi weak: -80 dBm/.test(r.out) && /Fleet care: storage LOW: 1 GB free/.test(r.out) &&
      /Fleet care: NOT in front: com\.secret\.other is in front/.test(r.out) && /Proximity: not reported by this build/.test(r.out) && /2\.4 GHz/.test(r.out),
      'check flags what needs a look: hot, weak Wi-Fi, little storage, another app in front; a build without the override said so', r.out);
    setNet({ care: { old: true } });
    r = await helper(['check', '--site', site('ok')], { SHIM_DEVICES: 'wifi' }).done;
    ok(r.code === 0 && /Wi-Fi: "BenchNet", -52 dBm \(good\)/.test(r.out) && /In front: Quest Browser\./.test(r.out) && !/TypeError|ReferenceError/.test(r.out), 'an older build (Android 10): Wi-Fi from dumpsys wifi, its activity list read', r.out);

    // watch: the override read back, the care numbers with each ask, a restart, a new address
    setNet({});
    const nR = reqs.length, nA = adbLog().length;
    const w = helper(['watch', '--site', site('ok')], { SHIM_DEVICES: 'wifi' }, 240000);
    const asks = () => reqs.slice(nR).filter((x) => /\/next\?role=adb/.test(x));
    ok(await until(() => /Read back: the headset reports "Virtual proximity state: CLOSE" \(held as worn\)\./.test(w.out) && /Care: Heat: surface 31\.2 C, CPU 36\.4 C/.test(w.out), 25000), 'watch: the override sent and read back (CLOSE), the care numbers in the log at the start', w.out);
    ok(await until(() => asks().some((x) => /&heat=31&soc=36&therm=1&rssi=-52&free=41\.3&front=page&prox=close&/.test(x)), 30000) && !asks().some((x) => /BenchNet|com\.|oculus/i.test(x.split(' ')[1])),
      'each ask for a job carries the care numbers and fixed words (front=page once the page is seen), never a name', asks().slice(-2).join('\n'));
    // (HO, SPEC 39.4: the battery and whether it charges, the media volume and mute (5 of 15 here), the reading's age in s and the device's word)
    ok(asks().some((x) => /&prox=close&bat=87&chg=1&vol=33&mute=0&look=\d{1,4}&blook=\d{1,4}&vlook=\d{1,4}&dev=quest-3&wait=/.test(x)) && !asks().some((x) => /own=/.test(x)),
      'and the overview\'s readings: battery 87 % charging, volume 33 % not muted, the reading\'s age, the device\'s word; no owner\'s mark without one', asks().slice(-1).join('\n'));
    // (a restart: the link lost, the headset back with a new boot id: the override put on again)
    setNet({ down: true });
    ok(await until(() => /Lost the headset 192\.168\.1\.23:5555/.test(w.out), 15000), 'the headset drops', w.out);
    const nB = adbLog().length;
    setNet({ care: { boot: 'cccccccc-0000-4000-8000-000000000002' } });
    ok(await until(() => /The headset restarted \(its boot id changed\): a restart drops the proximity override, so it is put on again\./.test(w.out), 40000) &&
      await until(() => adbCmds(nB).some((l) => /shell am broadcast -a com\.oculus\.vrpowermanager\.prox_close/.test(l)) && (w.out.match(/held as worn/g) || []).length === 2, 15000),
      'back with a new boot id: the restart said, the override sent again and read back', w.out.slice(-1500));
    // (a new address from the Wi-Fi: found again by its serial number in adb's mDNS, the new address remembered)
    setNet({ care: { boot: 'cccccccc-0000-4000-8000-000000000002' }, ip: '192.168.1.40', mdns: true });
    ok(await until(() => /The headset 2G0YC1ZF8B0123 answers at 192\.168\.1\.40:5555 now \(was 192\.168\.1\.23:5555; remembered in /.test(w.out), 40000) &&
      await until(() => /The headset is back: 192\.168\.1\.40:5555 over Wi-Fi/.test(w.out), 10000) && JSON.parse(fs.readFileSync(CFG, 'utf8')).addr === '192.168.1.40:5555' &&
      adbCmds(nA).includes('mdns services') && adbCmds(nA).includes('connect 192.168.1.40:5555'),
      'a new address: found by its serial number in adb\'s mDNS, connected, remembered, back', w.out.slice(-1500));
    const nJ = await api('/api/bench/jobs', { v: 1, label: 'after the move', to: 'adb', steps: [{ cmd: 'devshot', n: 1 }] });
    ok(await until(() => jobs.get(nJ.id).state === 'done', 30000) && adbCmds(nA).slice(-12).some((l) => l.startsWith('-s 192.168.1.40:5555 ')) && !adbCmds(nA).slice(-12).some((l) => l.startsWith('-s 192.168.1.23:5555 ')), 'its jobs go on at the new address', jobs.get(nJ.id).state);
    w.ch.kill('SIGINT');
    const wr = await w.done;
    ok(wr.code === 130 && /The headset may sleep again as it is set to \(its proximity state reads DISABLED\)\./.test(wr.out) && !/\] Error:|TypeError|ReferenceError|uncaught/.test(wr.out), 'Ctrl+C: the override given back and read back; never a crash', wr.out.slice(-800));
    // (HO, SPEC 41.2: the owner's mark, fleet mark's owner: true in adb.json's fleet record for --name, sent as own=1)
    {
      const c0 = fs.readFileSync(CFG, 'utf8'), n = reqs.length;
      fs.writeFileSync(CFG, JSON.stringify(Object.assign({}, JSON.parse(c0), { fleet: { q3o: { serial: '2G0YC1ZF8B0123', addr: '192.168.1.40:5555', model: 'Quest 3', owner: true } } })));
      const ro = await helper(['watch', '--once', '--no-awake', '--name', 'q3o', '--site', site('ok')], { SHIM_DEVICES: 'wifi' }, 60000).done;
      fs.writeFileSync(CFG, c0);
      const a = reqs.slice(n).filter((x) => /\/next\?role=adb/.test(x));
      ok(a.some((x) => /name=q3o/.test(x) && /&bat=87&chg=1&look=\d{1,4}&blook=\d{1,4}&own=1&dev=quest-3&wait=/.test(x)) && !a.some((x) => /vol=|vlook=/.test(x)),
        'a helper named as the owner\'s headset: own=1 with its asks (a --once helper reads no volume)', a.slice(-1).join('\n') + '\n' + ro.out.slice(-400));
    }
    // (a Quest 2's build without the override: said once, sent every five minutes unread, nothing breaks)
    setNet({ ip: '192.168.1.40', care: { noprox: true, boot: 'dddddddd-0000-4000-8000-000000000003' } });
    r = await helper(['watch', '--once', '--site', site('ok')], { SHIM_DEVICES: 'wifi' }, 60000).done;
    ok(r.code === 0 && /This headset does not report its proximity state \(no "Virtual proximity state" in dumpsys vrpowermanager: a Quest 2 or an older build\)/.test(r.out) && /The headset may sleep again as it is set to\./.test(r.out) && !/TypeError|ReferenceError/.test(r.out),
      'a build without the override: a clear line, the helper carries on', r.out);
    setNet({ ip: '192.168.1.40', care: { proxStuck: true } });
    r = await helper(['watch', '--once', '--site', site('ok')], { SHIM_DEVICES: 'wifi' }, 60000).done;
    ok(r.code === 0 && /The proximity override reads (FAR|DISABLED) even after sending it again: this build does not take it/.test(r.out), 'an override the build does not take: said, carrying on', r.out);
    // (the single headset back on the cable for the rounds after: wireless off while it still answers at its new address)
    setNet({ ip: '192.168.1.40' });
    r = await helper(['wireless', 'off']).done;
    ok(r.code === 0 && !fs.existsSync(CFG), 'wireless off at the new address: forgotten', r.out);
    setNet({}); shim('disconnect');
  }

  if (want('fleet')) {
    console.log('Several headsets by name over Wi-Fi (fleet, L3)');
    clearQueue();
    const { FL, FNET, FSHOTS, FSITE, setFleet, readCfg, fctx, fpages, proxies, MAP, fleet } = await fleetFix();
    try {
      // (the single headset's address remembered before: it stays beside the names)
      fs.mkdirSync(path.dirname(CFG), { recursive: true });
      fs.writeFileSync(CFG, JSON.stringify({ addr: '192.168.1.23:5555', serial: '2G0YC1ZF8B0123', model: 'Quest_3', at: '2026-12-08T10:00:00.000Z' }));

      // add on the cable, one and then several; pair
      setFleet({ cable: [FL.q3a] });
      let n0 = adbLog().length;
      let r = await fleet(['add', 'q3a']).done, c = readCfg(), L = adbCmds(n0);
      ok(r.code === 0 && /q3a: Quest 3 on the cable, 2G0YC1ZF8B0123\./.test(r.out) && /q3a: Quest 3, 2G0YC1ZF8B0123, answers at 192\.168\.1\.31:5555 \(remembered in /.test(r.out) &&
        L.includes('-s 2G0YC1ZF8B0123 tcpip 5555') && L.includes('connect 192.168.1.31:5555') && c.fleet && c.fleet.q3a && c.fleet.q3a.addr === '192.168.1.31:5555' && c.fleet.q3a.how === 'tcpip' &&
        c.fleet.q3a.model === 'Quest 3' && c.addr === '192.168.1.23:5555', 'add on the cable: adb tcpip 5555, adb connect, the name remembered beside the single headset\'s address', r.out + '\n' + JSON.stringify(c));
      // (HO, SPEC 41.2: fleet mark: the owner's headset marked in its record and unmarked, nothing else changed; an unknown name refused)
      r = await fleet(['mark', 'q3a', 'owner']).done; c = readCfg();
      const m1 = r.code === 0 && c.fleet.q3a.owner === true && c.fleet.q3a.addr === '192.168.1.31:5555' && /marked as the owner's headset/.test(r.out);
      r = await fleet(['mark', 'q3a', 'none']).done; c = readCfg();
      const m2 = r.code === 0 && !('owner' in c.fleet.q3a) && c.fleet.q3a.addr === '192.168.1.31:5555' && c.addr === '192.168.1.23:5555';
      const r3 = await fleet(['mark', 'nobody', 'owner']).done;
      ok(m1 && m2 && r3.code !== 0 && /Usage: fleet mark <name> owner\|none \(named: q3a\)/.test(r3.out), 'fleet mark: owner set on the record and taken off again, the rest kept; an unknown name refused', r.out + '\n' + r3.out + '\n' + JSON.stringify(c.fleet.q3a));
      setFleet({ cable: [FL.q3b, FL.q2a] });
      r = await fleet(['add', 'q3b']).done;
      ok(r.code === 3 && /Several Quests on the cable: 2G0YC1ZF8B0456 \(Quest 3\); 1WMHH81A2B0001 \(Quest 2\)\. Say which with --serial <serial>\./.test(r.out), 'two Quests on the cable: say which, nothing switched', r.out);
      r = await fleet(['add', 'q3b', '--serial', FL.q3b]).done;
      const r2 = await fleet(['add', 'q2a', '--serial', FL.q2a]).done;
      c = readCfg();
      ok(r.code === 0 && r2.code === 0 && /answers at 192\.168\.1\.32:5555/.test(r.out) && /q2a: Quest 2, 1WMHH81A2B0001, answers at 192\.168\.1\.33:5555/.test(r2.out) && c.fleet.q2a.model === 'Quest 2' && c.fleet.q3b.model === 'Quest 3',
        'add --serial: each of two on the cable, a Quest 2 known as a Quest 2 (hollywood)', r.out + r2.out);
      r = await fleet(['add', 'q3x', '--serial', FL.q3b]).done;
      const rb = await fleet(['add', 'k3v9q2ma', '--serial', FL.q3b]).done, rc = await fleet(['add', 'q2a', '--serial', FL.q3b]).done;
      ok(r.code === 1 && /This headset \(2G0YC1ZF8B0456\) is already q3b/.test(r.out) && rb.code === 1 && /reads as a bench page's id/.test(rb.out) && rc.code === 1 && /q2a is already another headset/.test(rc.out),
        'a headset named twice, a name that reads as a page id, a name already another headset\'s: refused', r.out + rb.out + rc.out);
      setFleet({});   // (the cables out)
      r = await fleet(['pair', 'q2b', '192.168.1.34:41234', '111111']).done;
      ok(r.code === 3 && /The pairing was refused \(Failed: Wrong password or connection was dropped\.\)/.test(r.out) && !r.out.includes('111111') && !readCfg().fleet.q2b, 'pair with a wrong code: refused, what to do, the code never printed', r.out);
      n0 = adbLog().length;
      r = await fleet(['pair', 'q2b', '192.168.1.34:41234', '482913']).done;
      c = readCfg(); L = adbCmds(n0);
      ok(r.code === 0 && /q2b: paired with 192\.168\.1\.34:41234 \(adb-1WMHH81A2B0002-AbCdEf\)\./.test(r.out) && /q2b: Quest 2, 1WMHH81A2B0002, answers at 192\.168\.1\.34:37123/.test(r.out) && !r.out.includes('482913') &&
        L.includes('mdns services') && L.includes('connect 192.168.1.34:37123') && c.fleet.q2b && c.fleet.q2b.how === 'pair' && c.fleet.q2b.addr === '192.168.1.34:37123',
        'pair: paired with the code, its TLS address found by adb\'s mDNS, connected, remembered (the code never printed)', r.out + '\n' + L.join('\n'));
      const cfgText = fs.readFileSync(CFG, 'utf8');
      ok(Object.keys(c.fleet).sort().join() === 'q2a,q2b,q3a,q3b' && !cfgText.includes(TOKEN) && !cfgText.includes('482913') && (process.platform === 'win32' || (fs.statSync(CFG).mode & 0o077) === 0),
        'the four names in the helper\'s own config (outside the repository, this user\'s alone), no password, no pairing code', cfgText);

      // list
      setFleet({ asleep: [FL.q2a] });
      r = await fleet(['list']).done;
      ok(r.code === 0 && /\| q3a \| 2G0YC1ZF8B0123 \| Quest 3 \| Wi-Fi 192\.168\.1\.31:5555 \| 87 %, charging \| awake \| 28\.4 C surface, 41\.5 C CPU \| "BenchNet" -52 dBm \| 41\.3 GB \| Quest Browser \| fq3a0001 \| networks-v334 \| ar \| ABC \| yes \(the shared space\) \|/.test(r.out) &&
        /\| q3b \| 2G0YC1ZF8B0456 \| Quest 3 \| Wi-Fi 192\.168\.1\.32:5555 \| 64 % \| awake \| 31\.5 C surface, 52\.5 C CPU \(thermal 2\) \| "BenchNet" -61 dBm \| 12 GB \| Quest Browser \| fq3b0002 \| networks-v334 \| ar \| ABC \| yes \(its own spots\) \|/.test(r.out) &&
        /\| q2a \| 1WMHH81A2B0001 \| Quest 2 \| Wi-Fi 192\.168\.1\.33:5555 \| 41 % \| asleep \| 38 C CPU \| "Guest" -74 dBm \| 1\.5 GB \| shell only \| fq2a0003 \| networks-v334 \| ar \| ABC \| lining up \(the shared space\) \|/.test(r.out) &&
        /\| q2b \| 1WMHH81A2B0002 \| Quest 2 \| Wi-Fi 192\.168\.1\.34:37123 \| 15 % \| awake \| 40 C CPU \| "BenchNet" -58 dBm \| 20 GB \| NOT: com\.secret\.other \| fq2b0004 \| networks-v334 \| ar \| ABC \| yes \(the shared space\) \|/.test(r.out),
        'list: each by its name, serial, model (two Quest 3, two Quest 2), Wi-Fi address, battery, awake, heat, Wi-Fi, storage and the app in front (L5), its bench id, release, session, room and line-up', r.out);
      ok(/^q3b: HOT: surface 31\.5 C, CPU 52\.5 C, GPU 50 C, board 33 C \(soc-usr\), battery 34 C, thermal status 2 \(moderate\)/m.test(r.out) && /^q2a: Wi-Fi weak: -74 dBm/m.test(r.out) && /^q2a: storage LOW: 1\.5 GB free/m.test(r.out) &&
        /^q2a: NOT in front: only the system shell shows, Quest Browser is not in front/m.test(r.out) && /^q2b: NOT in front: com\.secret\.other is in front, not Quest Browser/m.test(r.out) && !/^q3a: /m.test(r.out),
        'list (L5): a line for each thing to look at: hot, a weak network, little storage, another app or only the shell in front', r.out);
      r = await fleet(['list', '--json']).done;
      let J = null;
      try { J = JSON.parse(r.so); } catch {}
      ok(r.code === 0 && Array.isArray(J) && J.length === 4 && J.map((x) => x.name + ' ' + x.model).join() === 'q2a Quest 2,q2b Quest 2,q3a Quest 3,q3b Quest 3' && J.every((x) => /^f.{7}$/.test(x.bench)) &&
        J.find((x) => x.name === 'q3b').heat === '31.5 C surface, 52.5 C CPU (thermal 2)' && J.find((x) => x.name === 'q2a').front === 'shell only' && J.find((x) => x.name === 'q2a').flags.length === 3 && J.find((x) => x.name === 'q3a').flags.length === 0,
        'list --json: the same as JSON, alone on stdout (with the care columns and flags)', r.out);
      // one off the network, one restarted, one whose wireless debugging port changed
      setFleet({ down: [FL.q3b], restart: [FL.q2a], wdPort: 37999 });
      r = await fleet(['list']).done;
      c = readCfg();
      ok(r.code === 3 && /q3b \(Quest 3, 2G0YC1ZF8B0456\): cannot be reached: it does not answer at 192\.168\.1\.32:5555 \(failed to connect to '192\.168\.1\.32:5555': No route to host\): is it switched on, awake and on the same Wi-Fi as this computer\?/.test(r.out) &&
        /q2a \(Quest 2, 1WMHH81A2B0001\): cannot be reached: 192\.168\.1\.33:5555 refused \([^)]*Connection refused\): wireless adb is off after a restart\. Plug it in once and run: node tools\/bench\/adb\/adb\.mjs fleet add q2a/.test(r.out) &&
        /q2b: found again at 192\.168\.1\.34:37999 \(was 192\.168\.1\.34:37123; remembered\)\./.test(r.out) && c.fleet.q2b.addr === '192.168.1.34:37999' &&
        /\| q3b \| 2G0YC1ZF8B0456 \| Quest 3 \| NOT REACHED \|/.test(r.out) && /\| q3a \| [^\n]*\| fq3a0001 \|/.test(r.out) && /\| q2b \| [^\n]*Wi-Fi 192\.168\.1\.34:37999 [^\n]*\| fq2b0004 \|/.test(r.out),
        'a dropped address and a restarted headset: a clear line each, exit 3, the others listed; a paired one whose port changed found again by mDNS and remembered', r.out + '\n' + JSON.stringify(c.fleet));
      setFleet({ wdPort: 37999 });
      r = await fleet(['list']).done;
      ok(r.code === 0 && !/NOT REACHED/.test(r.out) && (r.out.match(/\| networks-v334 \|/g) || []).length === 4, 'back on the network: every headset reached again by itself', r.out);

      // preflight (L5, SPEC 39.5): the settings a bench run needs, one table, a line per problem; --fix sets what it may.
      // (the owner's rule, 9 December 2026: Do Not Disturb OFF on every headset, the media volume about 30 % and not muted)
      const vA12 = '- STREAM_MUSIC:\n   Muted: false\n   Muted Internally: false\n   Min: 0\n   Max: 15\n   streamVolume:5\n   Current: 2 (speaker): 5, 4000000 (usb_headset): 3, 40000000 (default): 9\n   Devices: speaker\n- STREAM_ALARM:\n   Muted: false\n   Min: 1\n   Max: 7\n';
      const vA10 = '- STREAM_MUSIC:\n   Mute count: 1\n   Min: 0\n   Max: 15\n   Current: 2 (speaker): 7, 40000000 (default): 9\n   Devices: speaker\n';
      const pv1 = parseVolume('[V] will get volume\n[V] Connecting to AudioService\n[V] volume is 5 in range [0..15]\n', vA12), pv2 = parseVolume('', vA10), pv3 = parseVolume('[V] volume is 0 in range [0..15]\n', vA10);
      ok(pv1 && pv1.v === 5 && pv1.max === 15 && pv1.min === 0 && pv1.muted === false && pv2 && pv2.v === 7 && pv2.muted === true && pv2.max === 15 && pv3 && pv3.v === 7 && pv3.muted === true &&
        parseVolume('', '') === null && parseVolume('[V] volume is 4 in range [0..15]', '') && parseVolume('[V] volume is 4 in range [0..15]', '').muted === null && parseVolume('', '- STREAM_ALARM:\n   Max: 7\n   streamVolume:3\n') === null &&
        PF_REFUSED.test("cmd: Can't find service: media_session") && PF_REFUSED.test('Unknown command: set_dnd') && PF_REFUSED.test('/system/bin/sh: media: inaccessible or not found') &&
        !PF_REFUSED.test('Broadcasting: Intent { act=com.oculus.vrpowermanager.prox_close flg=0x400000 }\nBroadcast completed: result=0') && !PF_REFUSED.test('[V] will set volume to index=5\n[V] Connecting to AudioService') && !PF_REFUSED.test(''),
        "preflight's volume read: cmd media_session's line, dumpsys audio's block (Android 12's Muted, Android 10's Mute count; the index kept under a mute), nothing readable null; a refused try told from benign output", JSON.stringify([pv1, pv2, pv3]));
      // (HO review: the helper's own volume read on an Android 10 Quest 2, where cmd media_session has no service and only the
      // older media volume answers, and on one where neither form answers: read from the older form, or null, never a throw)
      const vrun = (forms) => async (args) => {
        const a = args.slice(1).join(' ');
        if (/^cmd media_session volume/.test(a)) return forms.ms ? { ok: true, out: '[V] volume is 4 in range [0..15]\n' } : { ok: true, out: "cmd: Can't find service: media_session\n" };
        if (/^media volume --stream 3 --get/.test(a)) return forms.mv ? { ok: true, out: '[V] will get volume\n[V] volume is 6 in range [0..15]\n' } : { ok: false, out: '/system/bin/sh: media: inaccessible or not found\n' };
        if (/dumpsys audio/.test(a)) return forms.dump ? { ok: true, out: forms.dump } : { ok: false, out: '' };
        return { ok: false, out: '' };
      };
      const vq2 = await volRead(vrun({ mv: true, dump: vA10.replace('Mute count: 1', 'Mute count: 0') })).catch((e) => ({ err: String(e) }));
      const vno = await volRead(vrun({})).catch((e) => ({ err: String(e) }));
      ok(vq2.v && vq2.v.v === 6 && vq2.v.pct === 40 && vq2.v.muted === false && vno.v === null && !vno.err,
        "the helper's volume read on an Android 10 Quest 2: the older media volume form (6 of 15, 40 %); neither form: null, no throw", JSON.stringify([vq2, vno]));
      r = await fleet(['preflight']).done;
      ok(r.code === 5 && /\| q3a \| off \| 5\/15 \(33 %\) \| 240 min \| off \| CAMERA, HEADSET_CAMERA \| FAR \(not held\) \| "BenchNet" -52 dBm \| 39\.2\.0\.10\.65 \| on \|/.test(r.out) &&
        /\| q3b \| ON \| 1\/15 \(7 %, LOW\) \| 15 s \(SHORT\) \| ON \| CAMERA NOT granted, HEADSET_CAMERA NOT granted \| FAR \(not held\) \| "BenchNet" -61 dBm \| 39\.2\.0\.10\.65 \| paused \|/.test(r.out) &&
        /\| q2a \| ON \| 15\/15 \(100 %, LOUD\) \| 60 min \| off \| not asked for \| not reported \| "Guest" -74 dBm \| 39\.2\.0\.10\.65 \| not reported \|/.test(r.out) &&
        /\| q2b \| ON \| MUTED, 6\/15 \(40 %\) \| 240 min \| off \| CAMERA, HEADSET_CAMERA \| FAR \(not held\) \| "BenchNet" -58 dBm \| 38\.1\.0\.7\.52 \| not reported \|/.test(r.out),
        'preflight: Do Not Disturb, the media volume, the screen timeout, battery saver, the camera permission, the proximity override, the Wi-Fi, the browser and the guardian, a row each', r.out);
      ok(!/^q3a: Do Not Disturb/m.test(r.out) && !/^q3a: the media volume/m.test(r.out) && /^q3b: Do Not Disturb is on: .*--fix switches it off\.$/m.test(r.out) &&
        /^q3b: the media volume is 1\/15 \(7 %, LOW\): too low, .*about 30 %\)\. Set it with the volume buttons to about a third \(5 of 15\): a Quest keeps its volume against adb's commands, so preflight only reads it\.$/m.test(r.out) && /^q2a: the media volume is 15\/15 \(100 %, LOUD\): too loud, /m.test(r.out) &&
        /^q2b: the media volume is MUTED, 6\/15 \(40 %\): muted, .*about a third \(5 of 15, unmuted\): a Quest keeps its volume/m.test(r.out) && /^q2a: Do Not Disturb is on/m.test(r.out) && /^q2b: Do Not Disturb is on/m.test(r.out) &&
        /^q3a: the proximity override is not held \(FAR\)/m.test(r.out) && /^q3b: the screen timeout is 15 s: .*--fix sets it to 4 hours\.$/m.test(r.out) &&
        /^q3b: battery saver is on: .*--fix switches it off\.$/m.test(r.out) && /^q3b: Quest Browser lacks its camera permission \(CAMERA NOT granted, HEADSET_CAMERA NOT granted\)/m.test(r.out) &&
        /^q3b: note: the guardian is paused \(debug\.oculus\.guardian_pause\): read only, left as it is\.$/m.test(r.out) &&
        /^q2a: Wi-Fi is on "Guest", not "BenchNet" like the others: connect it in its Wi-Fi settings \(preflight never changes the network\)\.$/m.test(r.out) &&
        /^q2a: note: the proximity override could not be read on this headset \(not reported\); not counted\.$/m.test(r.out) &&
        /^q2b: Quest Browser is 38\.1\.0\.7\.52, the others 39\.2\.0\.10\.65: update it/m.test(r.out) && /^14 problems left: run again with --fix for the ones it can set\.$/m.test(r.out),
        'preflight: a clear line per problem (Do Not Disturb on, the volume low, loud or muted, set by hand), what --fix would do, notes for the guardian and what a Quest 2 cannot report; exit 5', r.out);
      // (SPEC 40.2: the table to the relay too: numbers, true or false and fixed words, the Wi-Fi as its signal, never its network's
      // name or a headset's address)
      {
        const P = pfPosts[pfPosts.length - 1], rows = P ? P.body.rows : [], q2a = rows.find((x) => x.name === 'q2a'), q3b = rows.find((x) => x.name === 'q3b');
        ok(P && P.type === 'application/json' && rows.length === 4 && rows.every((x) => x.how === 'fleet' && x.fix === false && x.at > 0) && q2a.wifi.same === false && q2a.wifi.ok === false && q2a.wifi.rssi === -74 &&
          q3b.problems.join() === 'dnd,vol,timeout,saver,camera,prox' && q3b.vol.say === '1/15 (7 %, LOW)' && rows.find((x) => x.name === 'q2b').browser.ok === false && q2a.unknown.join() === 'prox' &&
          !/BenchNet|Guest|192\.168|ssid|address/.test(P.raw) && /Preflight's table went to the relay \(no Wi-Fi network's name\): node tools\/bench\/bench\.mjs preflight shows it\./.test(r.out),
          'preflight\'s table to the relay: a row a headset (the problems, the Wi-Fi as signal and whether it is the others\' network), never the network\'s name or an address; said', (P ? P.raw.slice(0, 900) : 'nothing posted') + '\n' + r.out.slice(-400));
      }
      n0 = adbLog().length;
      r = await fleet(['preflight', '--fix']).done;
      let LP = adbCmds(n0);
      const iD = LP.indexOf('-s 192.168.1.33:5555 shell cmd notification set_dnd off'), iZ = LP.indexOf('-s 192.168.1.33:5555 shell settings put global zen_mode 0');
      ok(r.code === 5 && LP.includes('-s 192.168.1.32:5555 shell cmd notification set_dnd off') && LP.includes('-s 192.168.1.34:37999 shell cmd notification set_dnd off') &&
        !LP.some((l) => /media_session volume --stream 3 --set|media volume --stream 3 --set/.test(l)) &&
        !LP.some((l) => /^-s 192\.168\.1\.31:5555 shell (cmd notification|settings put global zen_mode)/.test(l)) &&
        iD >= 0 && iZ > iD && !LP.some((l) => /set_dnd on|zen_mode [1-9]/.test(l)) &&
        LP.includes('-s 192.168.1.32:5555 shell settings put system screen_off_timeout 14400000') &&
        LP.includes('-s 192.168.1.32:5555 shell cmd power set-mode 0') && LP.includes('-s 192.168.1.32:5555 shell pm grant com.oculus.browser android.permission.CAMERA') &&
        LP.includes('-s 192.168.1.32:5555 shell pm grant com.oculus.browser horizonos.permission.HEADSET_CAMERA') &&
        ['192.168.1.31:5555', '192.168.1.32:5555', '192.168.1.34:37999'].every((a) => LP.includes('-s ' + a + ' shell am broadcast -a com.oculus.vrpowermanager.prox_close')) &&
        !LP.some((l) => /^-s 192\.168\.1\.33:5555 shell (cmd power|pm grant|am broadcast)/.test(l)) &&
        !LP.some((l) => /setprop|svc wifi|cmd wifi (connect|add|set|forget)|settings put global wifi|pm install|guardian_pause [01]/.test(l)) &&
        /\| q3a \| off \| 5\/15 \(33 %\) \| 240 min \| off \| CAMERA, HEADSET_CAMERA \| held \(fixed\) \|/.test(r.out) &&
        /\| q3b \| off \(fixed\) \| 1\/15 \(7 %, LOW\) \| 240 min \(fixed\) \| off \(fixed\) \| CAMERA, HEADSET_CAMERA \(fixed\) \| held \(fixed\) \|/.test(r.out) &&
        /\| q2a \| off \(fixed\) \| 15\/15 \(100 %, LOUD\) \| 60 min \| off \|/.test(r.out) && /\| q2b \| off \(fixed\) \| MUTED, 6\/15 \(40 %\) \| 240 min \| off \|/.test(r.out) &&
        /^5 problems left after --fix\.$/m.test(r.out) && /^q2a: Wi-Fi is on "Guest"/m.test(r.out) && /^q2b: Quest Browser is 38\.1\.0\.7\.52/m.test(r.out) && /^q3b: the media volume is 1\/15 \(7 %, LOW\): .*so preflight only reads it\.$/m.test(r.out),
        'preflight --fix: Do Not Disturb off (never on), the timeout 4 hours, battery saver off, the camera granted, the override held, each read back; an older build: cmd refused, the setting instead; the volume never set (a Quest keeps its own), never the Wi-Fi, the browser or the guardian; the five left said', r.out + '\n' + LP.join('\n'));
      ok(pfPosts[pfPosts.length - 1].body.rows.every((x) => x.fix === true) && pfPosts[pfPosts.length - 1].body.rows.find((x) => x.name === 'q3b').fixed.join() === 'dnd,timeout,saver,prox,camera',
        '--fix\'s table to the relay: fix true, the fixes made by key', JSON.stringify(pfPosts[pfPosts.length - 1].body.rows.map((x) => [x.name, x.fixed, x.refused])));
      // (a Quest 2 on Android 10: no set-mode; the setting itself written instead; the Wi-Fi asked by name)
      setFleet({ wdPort: 37999, care: { [FL.q2a]: { saver: 1 } } });
      n0 = adbLog().length;
      r = await fleet(['preflight', 'q2a', '--fix', '--ssid', 'Guest']).done;
      LP = adbCmds(n0);
      const iM = LP.indexOf('-s 192.168.1.33:5555 shell cmd power set-mode 0'), iL = LP.indexOf('-s 192.168.1.33:5555 shell settings put global low_power 0');
      ok(r.code === 5 && iM >= 0 && iL > iM && /\| q2a \| off \| 15\/15 \(100 %, LOUD\) \| 60 min \| off \(fixed\) \|/.test(r.out) && /^1 problem left after --fix\.$/m.test(r.out) && !/^q2a: Wi-Fi/m.test(r.out) && !/\| q3a \|/.test(r.out),
        'preflight on an older build: cmd refused, the setting written instead; --ssid Guest: its network is the one asked for; the volume left (exit 5)', r.out + '\n' + LP.join('\n'));
      // (an older relay: said, the table stays here, the exit as before)
      OLD.on = true;
      r = await fleet(['preflight', 'q2a']).done;
      OLD.on = false;
      ok(r.code === 5 && /Preflight's table was not sent: the relay takes no preflight tables yet \(an older relay\); it stays on this computer\./.test(r.out), 'an older relay: said, nothing else changes', r.out.slice(-500));
      // (a build that answers neither the volume command nor dumpsys audio: said, not counted)
      setFleet({ wdPort: 37999, care: { [FL.q3a]: { novol: true } } });
      r = await fleet(['preflight', 'q3a', '--json']).done;
      J = null;
      try { J = JSON.parse(r.so); } catch {}
      ok(r.code === 0 && Array.isArray(J) && J.length === 1 && J[0].name === 'q3a' && J[0].dnd.ok === true && J[0].vol.ok === null && J[0].prox.say === 'held' && J[0].guardian.say === 'on' && J[0].wifi.ok === true &&
        /q3a: note: the media volume could not be read on this headset \(unknown\); not counted\./.test(r.out) && /Preflight's table went to the relay/.test(r.out) && !/Preflight's table/.test(r.so) &&
        pfPosts[pfPosts.length - 1].body.rows[0].unknown.join() === 'vol',
        'preflight --json: alone on stdout; a volume no command answers: a note, not counted', r.out);
      setFleet({ wdPort: 37999 });

      // shot: each at once, a folder with the contact sheet
      const SD = path.join(RUN, 'fleet-shot'), nS = fs.existsSync(FSHOTS) ? fs.readFileSync(FSHOTS, 'utf8').split('\n').filter(Boolean).length : 0;
      r = await fleet(['shot', '--out', SD]).done;
      const files = fs.existsSync(SD) ? fs.readdirSync(SD) : [], idx = fs.existsSync(path.join(SD, 'index.html')) ? fs.readFileSync(path.join(SD, 'index.html'), 'utf8') : '';
      const S = (fs.existsSync(FSHOTS) ? fs.readFileSync(FSHOTS, 'utf8').split('\n').filter(Boolean).slice(nS) : []).map((l) => JSON.parse(l));
      const pngs = files.filter((f) => /\.png$/.test(f));
      ok(r.code === 0 && Object.keys(FL).every((n) => pngs.some((f) => new RegExp('^' + n + '-\\d{6}\\.png$').test(f))) && pngs.every((f) => fs.readFileSync(path.join(SD, f)).subarray(0, 4).toString('hex') === '89504e47') &&
        /4 of 4 captured/.test(idx) && Object.keys(FL).every((n) => idx.includes('<b>' + n + '</b>')) && /<b>q2a<\/b> Quest 2 &middot; \d\d:\d\d:\d\d &middot; screencap/.test(idx) &&
        /<b>q3a<\/b> Quest 3 &middot; \d\d:\d\d:\d\d &middot; capture service<br>room ABC, lined up: yes \(the shared space\), checked: 2 cm at spot A\. Lined up with the shared space/.test(idx) &&
        new RegExp('The contact sheet: ' + SD.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '[\\\\/]index\\.html').test(r.out),
        'shot: a picture of each (the capture service, a Quest 2 that refuses it by screencap), index.html with each name, time and line-up', r.out + '\n' + files.join(', ') + '\n' + idx.slice(0, 2000));
      ok(S.length === 4 && S.filter((s) => s.how === 'metacam').length === 3 && S.find((s) => s.hw === FL.q2a).how === 'screencap' && Math.max(...S.map((s) => s.t0)) < Math.min(...S.map((s) => s.t1)),
        'shot: the four captures at once (each 1.5 s, all four overlapping)', JSON.stringify(S));

      // lu
      r = await fleet(['lu']).done;
      ok(r.code === 0 && /\| q3a \| ABC \| connected \| ar \| yes \| the shared space \| 2 cm at spot A \| 3 cm from another's calibration \| Lined up with the shared space \| Glitch \|/.test(r.out) &&
        /\| q3b \| ABC \| connected \| ar \| yes \| its own spots \| by eye \| 1 cm from another's calibration \|/.test(r.out) && /\| q2a \| ABC \| connected \| ar \| lining up \| the shared space \| not yet \|/.test(r.out) &&
        /\| q2b \| ABC \| LOST: reconnecting \| ar \| yes \| the shared space \| 4 cm at spot B \|/.test(r.out) && /Room connection lost on q2b: each reconnects by itself/.test(r.out),
        'lu: each page\'s line-up over DevTools, also with its room connection lost (q2b)', r.out);
      r = await fleet(['lu', 'q2b', '--json']).done;
      J = null;
      try { J = JSON.parse(r.so); } catch {}
      ok(r.code === 0 && Array.isArray(J) && J.length === 1 && J[0].name === 'q2b' && J[0].page && J[0].page.hs === 'fq2b0004' && J[0].page.status === 'connecting' && J[0].words.conn === 'LOST: reconnecting', 'lu <name> --json', r.out);

      // realign
      const realigned = async () => Object.fromEntries(await Promise.all(Object.keys(FL).map(async (n) => [n, await fpages[n].evaluate(() => window.__realigned)])));
      r = await fleet(['realign']).done;
      ok(r.code === 1 && /Say which: a name, several, or all \(q2a, q2b, q3a, q3b\)/.test(r.out) && Object.values(await realigned()).every((v) => v === 0), 'realign with no name: refused, nothing done', r.out);
      r = await fleet(['realign', 'q3a']).done;
      let ra = await realigned();
      ok(r.code === 0 && /Re-align acts AT ONCE, WITHOUT ASKING THE WEARER/.test(r.out) && /q3a: re-aligned \(room ABC\); 3 s later it says: Re-aligning: look at the floor\./.test(r.out) && ra.q3a === 1 && ra.q3b === 0 && ra.q2a === 0 && ra.q2b === 0,
        'realign <name>: HOST.room.realignNow() on that page only, said to act without asking the wearer, its line-up 3 s later', r.out + JSON.stringify(ra));
      r = await fleet(['realign', 'all']).done;
      ra = await realigned();
      ok(r.code === 0 && (r.out.match(/: re-aligned \(room ABC\)/g) || []).length === 4 && ra.q3a === 2 && ra.q3b === 1 && ra.q2a === 1 && ra.q2b === 1, 'realign all: every page at once', r.out + JSON.stringify(ra));

      // reopen
      r = await fleet(['reopen', 'q3b', FSITE + '#s=XYZ"x']).done;
      const rj = await fleet(['reopen', 'q3b', 'javascript:alert(1)']).done, rn = await fleet(['reopen', 'q9z', FSITE + '#s=XYZ']).done;
      ok(r.code === 1 && /may not contain double quotes/.test(r.out) && rj.code === 1 && /must be http or https/.test(rj.out) && rn.code === 1 && /Usage: fleet reopen <name> <room link> \(named: q2a, q2b, q3a, q3b\)/.test(rn.out), 'reopen: a link with a quote, not http(s), an unknown name: refused before anything is done', r.out + rj.out + rn.out);
      n0 = adbLog().length;
      r = await fleet(['reopen', 'q3b', FSITE + '#s=XYZ']).done;
      L = adbCmds(n0);
      const iK = L.indexOf('-s 192.168.1.32:5555 shell am force-stop com.oculus.browser'), iS = L.indexOf("-s 192.168.1.32:5555 shell am start -a android.intent.action.VIEW -d '" + FSITE + "#s=XYZ&bench=off' com.oculus.browser");
      const pr = await fpages.q3b.evaluate(() => window.__press);
      ok(r.code === 0 && iK >= 0 && iS > iK && pr && pr.trusted === true && fpages.q3b.url() === FSITE + '#s=XYZ&bench=off' && /the wearer loses AR and the shared space for 10 to 30 s/.test(r.out) &&
        /q3b: Quest Browser force-stopped\./.test(r.out) && /q3b: opened 127\.0\.0\.1:\d+\/fl\/ in Quest Browser\./.test(r.out) && /q3b: the page is up \(room XYZ, networks-v334\)\./.test(r.out) &&
        /q3b: pressed Enter AR \(btnAR, a real input event\)\./.test(r.out) && /q3b: in AR, room XYZ \(connected\)\./.test(r.out) && !L.some((l) => /^-s 192\.168\.1\.(31|33|34)/.test(l) && /am (force-stop|start)/.test(l)),
        'reopen: Quest Browser force-stopped, the link opened (in single quotes), Enter AR pressed with a real input event, each step said; no other headset touched', r.out + '\n' + L.join('\n'));
      await fpages.q3b.goto('about:blank'); await fpages.q3b.goto(FSITE + '#s=ABC&inar');   // (a new load: a change of the hash alone keeps the page)

      // (L5 fix round: adb.json written whole, a temporary file renamed over it; one that does not read is never written over)
      const cfgWhole = fs.readFileSync(CFG, 'utf8');
      fs.writeFileSync(CFG, cfgWhole.slice(0, 40));
      r = await fleet(['forget', 'q3b']).done;
      const cut = fs.readFileSync(CFG, 'utf8');
      fs.writeFileSync(CFG, cfgWhole);
      ok(r.code === 1 && /adb\.json could not be read \(not JSON\): left as it is, nothing written; fix or remove it by hand\./.test(r.out) && cut === cfgWhole.slice(0, 40) &&
        !fs.readdirSync(path.dirname(CFG)).some((f) => /\.tmp-/.test(f)), 'a cut-off adb.json: forget refuses and leaves it as it is; no temporary file left by the writes before', r.out + '\n' + fs.readdirSync(path.dirname(CFG)).join(' '));
      // forget, and add by an address adb reaches already
      r = await fleet(['forget', 'q3b']).done;
      c = readCfg();
      const rl = await fleet(['list']).done;
      ok(r.code === 0 && /Forgot q3b \(Quest 3, 2G0YC1ZF8B0456\) at 192\.168\.1\.32:5555/.test(r.out) && !c.fleet.q3b && c.fleet.q3a && rl.code === 0 && !/\| q3b \|/.test(rl.out) && (rl.out.match(/\| networks-v334 \|/g) || []).length === 3,
        'forget: the name gone (adb disconnect), the others kept', r.out + rl.out);
      r = await fleet(['add', 'q3b', '--connect', '192.168.1.32:5555']).done;
      c = readCfg();
      ok(r.code === 0 && c.fleet.q3b && c.fleet.q3b.addr === '192.168.1.32:5555' && c.fleet.q3b.how === 'tcpip' && c.fleet.q3b.serial === FL.q3b, 'add --connect: a headset adb reaches over Wi-Fi already, named without the cable', r.out);

      // watch: one helper per headset, each asking by its name and its own page's id
      const nR = reqs.length, nW = adbLog().length;
      const w = fleet(['watch', 'q3a', 'q2a', '--relay', BASE], {}, 150000);
      const asks = () => reqs.slice(nR).filter((x) => /\/next\?role=adb/.test(x));
      ok(await until(() => asks().some((x) => x.includes('hs=fq3a0001&kind=quest&name=q3a&')) && asks().some((x) => x.includes('hs=fq2a0003&kind=quest&name=q2a&')), 40000) &&
        /^q3a \| .*Watching 192\.168\.1\.31:5555 \(Quest_3\)/m.test(w.out) && /^q2a \| .*Watching 192\.168\.1\.33:5555 \(Quest_2\)/m.test(w.out) && !asks().some((x) => /name=q(3b|2b)/.test(x)),
        'watch: one helper per named headset, its lines marked with its name, each asking the relay by its name with its own page\'s id', w.out + '\n' + asks().slice(0, 6).join('\n'));
      setFleet({ wdPort: 37999, down: [FL.q3a] });
      ok(await until(() => /^q3a \| .*Lost the headset 192\.168\.1\.31:5555/m.test(w.out), 20000), 'watch: one headset drops, its line says so', w.out);
      setFleet({ wdPort: 37999 });
      ok(await until(() => /^q3a \| .*The headset is back: 192\.168\.1\.31:5555 over Wi-Fi/m.test(w.out), 45000) && !/^q2a \| .*Lost the headset/m.test(w.out), 'it comes back by itself; the other headset never noticed', w.out);
      w.ch.kill('SIGINT');
      const wr = await w.done, LW = adbCmds(nW);
      ok(wr.code === 130 && ['192.168.1.31:5555', '192.168.1.33:5555'].every((a) => LW.some((l) => l.startsWith('-s ' + a + ' shell am broadcast') && /automation_disable/.test(l))) &&
        (wr.out.match(/The headset may sleep again/g) || []).length === 2 && !/TypeError|ReferenceError|uncaught/.test(wr.out),
        'Ctrl+C: every helper puts its headset\'s sleep back, then the launcher ends (130)', 'code ' + wr.code + '\n' + wr.out.slice(-3000));

      // the single headset's way beside the names
      shim('disconnect');
      const keep = JSON.stringify(readCfg().fleet);
      r = await helper(['wireless']).done;
      c = readCfg();
      const rk = await helper(['check']).done;
      const ro = await helper(['wireless', 'off']).done, co = readCfg();
      const rk2 = await helper(['check']).done;
      ok(r.code === 0 && c.addr === '192.168.1.23:5555' && JSON.stringify(c.fleet) === keep && rk.code === 0 && /Headset: 192\.168\.1\.23:5555 \(Quest_3, over Wi-Fi; also on the cable\)/.test(rk.out) &&
        ro.code === 0 && !co.addr && JSON.stringify(co.fleet) === keep && rk2.code === 0 && /Headset: 2G0YC1ZF8B0123 \(Quest_3\)/.test(rk2.out),
        'the single headset\'s wireless, check and wireless off work as before; the names stay in the config', [r.out, rk.out, ro.out, rk2.out].join('\n'));
      r = await helper(['check'], { SHIM_DEVICES: 'two' }).done;
      ok(r.code === 3 && /more than one device/.test(r.out) && /--serial/.test(r.out) && /node tools\/bench\/adb\/adb\.mjs fleet watch/.test(r.out), 'two Quests without --serial: as before, and the fleet named as the way to serve both', r.out);
    } finally {
      await fctx.close().catch(() => {});
      for (const s of proxies) { s.closeAllConnections(); s.close(); }
    }
  }

  if (want('fleetopen')) {
    console.log('An address on every headset, in AR, held against the helpers (fleet open, EV, SPEC 42.1 and 42.2)');
    const X = await fleetFix(), { fpages, fleet, readCfg, setFleet, FSITE } = X;
    try {
      X.named();
      const presses = async (n) => fpages[n].evaluate(() => window.__presses || null).catch(() => null);
      const held = (n) => { const h = readCfg().held || {}; return [h['name:' + n], h['hw:' + FL[n]]]; };
      const wzOrigin = new URL(WZ).origin;
      // refused before anything is done: a bad address, an unknown name, no name, several without --yes in a script
      let n0 = adbLog().length;
      const bad = await Promise.all([fleet(['open', WZ + '?x="1', 'q3a']).done, fleet(['open', 'javascript:alert(1)', 'q3a']).done, fleet(['open', WZ, 'q9z']).done, fleet(['open', WZ]).done,
        fleet(['open', WZ, 'q3a', 'q3b']).done, fleet(['open', WZ, 'q3a', '--press', 'x'.repeat(61)]).done]);
      ok(bad.every((r) => r.code === 1) && /may not contain double quotes/.test(bad[0].out) && /must be http or https/.test(bad[1].out) && /Not a named headset: q9z\. Named: q2a, q2b, q3a, q3b\./.test(bad[2].out) &&
        /Say which: a name, several, or all \(q2a, q2b, q3a, q3b\)/.test(bad[3].out) && /Opening on 2 headsets asks first: run it in a terminal, or add --yes \(in a script\)\. Nothing was opened\./.test(bad[4].out) &&
        /--press takes the button's words, 1 to 60 printable characters/.test(bad[5].out) && adbCmds(n0).length === 0 && !readCfg().held,
        'open: a double quote in the address, not http(s), an unknown name, no name, two in a script without --yes, a --press of 61 characters: refused before adb is asked anything, no hold written', bad.map((r) => r.out).join('\n') + '\n' + adbCmds(n0).join('\n'));
      // every headset at once, in AR: each page navigated in place, START AR pressed as a person would, the session seen, held
      setFleet({ asleep: [FL.q2a] });
      n0 = adbLog().length;
      let r = await fleet(['open', WZ + '?xr=ok&t=1', 'all', '--ar', '--yes', '--stagger', '0']).done, L = adbCmds(n0);
      const P = Object.fromEntries(await Promise.all(Object.keys(FL).map(async (n) => [n, await presses(n)])));
      const iW = L.indexOf('-s 192.168.1.33:5555 shell input keyevent KEYCODE_WAKEUP'), iC = L.indexOf('-s 192.168.1.33:5555 shell am broadcast -a com.oculus.vrpowermanager.prox_close');
      ok(r.code === 0 && Object.keys(FL).every((n) => fpages[n].url() === WZ + '?xr=ok&t=1' && P[n] && P[n].length === 1 && P[n][0].what === 'b1' && P[n][0].trusted === true) &&
        Object.keys(FL).every((n) => new RegExp('^\\[[\\d:]+\\] ' + n + ': in AR \\(as the page\'s own record says; fleet shot ' + n + ' shows it for sure\\)\\.$', 'm').test(r.out) && new RegExp('^\\[[\\d:]+\\] ' + n + ': pressed "START AR" \\(button, a real input event\\)\\.$', 'm').test(r.out) &&
          new RegExp('\\| ' + n + ' \\| in place \\| 127\\.0\\.0\\.1:\\d+/wz/ "wwiznet stand-in" \\| yes \\| - \\|').test(r.out)) &&
        !L.some((l) => /am (start|force-stop)/.test(l)) && /q3a: opened \S+ in the tab it showed \(127\.0\.0\.1:\d+\/fl\/\)\./.test(r.out),
        'open <address> all --ar: every page navigated in place (no am start), START AR pressed with a real input event, the session seen by the hook, a row each, exit 0', r.out + '\n' + JSON.stringify(P) + '\n' + L.filter((l) => /am |input/.test(l)).join('\n'));
      ok(iW >= 0 && iC > iW && /q2a: was asleep \(Asleep\): woken\./.test(r.out) && /q2a: the proximity override sent \(this build does not report it: not read back\)\./.test(r.out) &&
        /q3a: held as worn \(the proximity override\): it stays until a restart or fleet prox off q3a\./.test(r.out) && L.includes('-s 192.168.1.31:5555 shell am broadcast -a com.oculus.vrpowermanager.prox_close'),
        'with --ar: an asleep headset woken, then the proximity override held and read back (a build that does not report it: sent, said)', L.filter((l) => /192\.168\.1\.33/.test(l)).join('\n') + '\n' + r.out);
      const h3 = held('q3a');
      ok(Object.keys(FL).every((n) => { const [a, b] = held(n); return a && b && a.by === 'laptop' && b.by === 'laptop' && a.url === wzOrigin + '/wz/' && Number.isFinite(a.at); }) && h3[0].hs === 'fq3a0001' &&
        !JSON.stringify(readCfg().held).includes('xr=ok') && /Held from this computer: q2a, q2b, q3a, q3b \(no bench helper opens its page over these or presses anything, until fleet open --bench <name>\)\./.test(r.out),
        'each held from this computer under its name and its serial number, by laptop, the address without its query, the replaced bench page\'s id', JSON.stringify(readCfg().held));
      r = await fleet(['list', 'q3a']).done;
      ok(/^q3a: held since \d\d:\d\d \(a page opened from this computer: http:\/\/127\.0\.0\.1:\d+\/wz\/\): its helper leaves it alone; fleet open --bench q3a gives it back to the bench\.$/m.test(r.out), 'list: the held line', r.out.slice(-600));
      // this app's room link on one: its own Enter AR, the room line; the others untouched
      setFleet({});
      r = await fleet(['open', FSITE + '#s=XYZ', 'q3a', '--ar']).done;
      ok(r.code === 0 && /q3a: the page is up \(room XYZ, networks-v334\)\./.test(r.out) && /q3a: pressed Enter AR \(btnAR, a real input event\)\./.test(r.out) && /q3a: in AR, room XYZ \(connected\)\. It lines up by itself/.test(r.out) &&
        fpages.q3a.url() === FSITE + '#s=XYZ&bench=off' && ['q3b', 'q2a', 'q2b'].every((n) => fpages[n].url() === WZ + '?xr=ok&t=1'), 'this app\'s room link on one headset: its Enter AR pressed, in AR in room XYZ, bench=off said in its address; the others untouched', r.out);
      // an address that differs only after the #: a reload follows (the app reads its # only when it loads)
      r = await fleet(['open', FSITE + '#s=QRS', 'q3a']).done;
      const nav = await fpages.q3a.evaluate(() => ({ type: performance.getEntriesByType('navigation')[0].type, code: HOST.collab && HOST.collab.code, win: typeof window.HOST }));
      ok(r.code === 0 && nav.type === 'reload' && nav.code === 'QRS' && nav.win === 'undefined' && /q3a: the page is up \(room QRS, networks-v334\)\./.test(r.out), 'an address that differs only after the #: reloaded, so the app reads it (room QRS); its HOST read as the app declares it, no property of window', r.out + JSON.stringify(nav));
      // --fresh: Quest Browser force-stopped, then am start with the address in single quotes
      n0 = adbLog().length;
      r = await fleet(['open', FSITE + '#s=XYZ', 'q3b', '--fresh']).done; L = adbCmds(n0);
      const iK = L.indexOf('-s 192.168.1.32:5555 shell am force-stop com.oculus.browser'), iS = L.indexOf("-s 192.168.1.32:5555 shell am start -a android.intent.action.VIEW -d '" + FSITE + "#s=XYZ&bench=off' com.oculus.browser");
      ok(r.code === 0 && iK >= 0 && iS > iK && /q3b: Quest Browser force-stopped\./.test(r.out) && /\| q3b \| fresh \|/.test(r.out), '--fresh: force-stopped, then am start in single quotes', r.out + '\n' + L.join('\n'));
      // (EV, the owner's check of 10 December: the test site on a headset in bench mode, kept from the bench) bench mode off at
      // this load (bench=off in the address), the kept one forgotten, Enter AR pressed with no bench bar over it; a reload keeps it
      // off; a page that does not take bench=off (an older release): the bench bar named, nothing pressed; the bench page puts it back
      await fpages.q3b.goto('about:blank'); await fpages.q3b.goto(FSITE + '#dev=on&bench=on'); await fpages.q3b.goto('about:blank'); await fpages.q3b.goto(FSITE + '#s=ABC');
      const bb0 = await fpages.q3b.evaluate(() => ({ on: HOST.bench.state().on, bar: !!document.getElementById('benchBar') }));
      r = await fleet(['open', FSITE, 'q3b', '--ar']).done;
      const bb1 = await fpages.q3b.evaluate(() => ({ on: HOST.bench.state().on, bar: !!document.getElementById('benchBar'), kept: localStorage.getItem('benchOn'), press: window.__press, xr: !!HOST.session, addr: window.__addr }));
      await fpages.q3b.goto('about:blank'); await fpages.q3b.goto(FSITE + '#s=ABC');
      const bb2 = await fpages.q3b.evaluate(() => ({ on: HOST.bench.state().on, bar: !!document.getElementById('benchBar'), code: HOST.collab && HOST.collab.code }));
      ok(bb0.on && bb0.bar && r.code === 0 && bb1.addr === FSITE + '#bench=off' && /q3b: bench mode was kept on this headset for this site \(from the bench\): off at this load and forgotten, so a reload keeps it off \(Bench page puts it back\)\./.test(r.out) &&
        /q3b: pressed Enter AR \(btnAR, a real input event\)\./.test(r.out) && !bb1.on && !bb1.bar && bb1.kept === null && bb1.press && bb1.press.trusted && bb1.xr && !bb2.on && !bb2.bar && bb2.code === 'ABC',
        'the test site on a headset in bench mode (the owner\'s check of 10 December): bench=off in its address, the kept bench mode forgotten, Enter AR pressed with no bench bar; a reload stays off and joins its room', r.out.slice(-900) + '\n' + JSON.stringify([bb0, bb1, bb2]));
      await fpages.q3b.goto('about:blank'); await fpages.q3b.goto(FSITE + '#dev=on&bench=on'); await fpages.q3b.goto('about:blank');
      r = await fleet(['open', FSITE + '#oldrel', 'q3b', '--ar']).done;
      const rh2 = await fleet(['open', FSITE + '#nobtn', 'q2b', '--ar']).done;
      ok(r.code === 4 && /q3b: the page is in bench mode still \(it did not take bench=off: an older release\?\)/.test(r.out) && /q3b: Enter AR is under the bench bar: the page is in bench mode \(kept on this headset from the bench\): nothing pressed\. Open the app again from this computer/.test(r.out) &&
        !(await fpages.q3b.evaluate(() => window.__press)) && rh2.code === 4 && /q2b: no Enter AR to press: its Enter AR is still hidden: the shell shows it only once the headset's browser says it offers AR here/.test(rh2.out),
        'a page that does not take bench=off: still in bench mode said, the bench bar over Enter AR named, nothing pressed; a hidden Enter AR said as such (the second try\'s "no button")', r.out.slice(-700) + '\n' + rh2.out.slice(-500));
      await fpages.q3b.goto(FSITE + '#bench=off'); await fpages.q3b.evaluate(() => localStorage.removeItem('benchOn'));
      // the buttons: none (exit 4, nothing pressed); a decoy link and Learn about AR never pressed; --press names another; one absent
      const [rn, rd, rp, ra] = await Promise.all([fleet(['open', WZ + '?none=1', 'q3a', '--ar']).done, fleet(['open', WZ + '?decoy=1', 'q3b', '--ar']).done,
        fleet(['open', WZ + '?btn2=Mixed%20reality%20view', 'q2a', '--press', 'Mixed reality view']).done, fleet(['open', WZ + '?btn2=Mixed%20reality%20view&a=2', 'q2b', '--press', 'Nothing here']).done]);
      const pp = { q3a: await presses('q3a'), q3b: await presses('q3b'), q2a: await presses('q2a'), q2b: await presses('q2b') };
      ok(rn.code === 4 && /q3a: no button saying AR on 127\.0\.0\.1:\d+\/wz\/ \(looked for Enter AR, Start AR, View in AR, AR, mixed reality, passthrough/.test(rn.out) && /--press '<text>', or look: fleet shot q3a/.test(rn.out) && pp.q3a.length === 0 && /\| q3a \| in place \| [^|]+ \| NO \|/.test(rn.out),
        'no button saying AR: exit 4, nothing pressed, what to do', rn.out);
      ok(rd.code === 0 && pp.q3b.length === 1 && pp.q3b[0].what === 'b1' && /q3b: pressed "START AR" \(button, a real input event\)\. Also saw "Enter AR \(a link\)", "Learn about AR", "Enter VR" \(not pressed\)\./.test(rd.out) && fpages.q3b.url().startsWith(WZ),
        'a link saying Enter AR, a Learn about AR and an Enter VR button: none pressed, START AR pressed, the others said', rd.out + JSON.stringify(pp.q3b));
      ok(rp.code === 0 && pp.q2a.length === 1 && pp.q2a[0].what === 'b2' && /q2a: pressed "Mixed reality view"/.test(rp.out) && /q2a: in AR \(as the page's own record says/.test(rp.out) &&
        ra.code === 4 && pp.q2b.length === 0 && /q2b: no button saying "Nothing here" on 127\.0\.0\.1:\d+\/wz\/ .*nothing pressed\. Also saw "START AR", "Mixed reality view" \(not pressed\)\./.test(ra.out),
        "--press names the button (Mixed reality view pressed, START AR not); --press words no button has: exit 4, nothing pressed", rp.out + ra.out + JSON.stringify(pp));
      ok(/Held from this computer: q3a \(no bench helper opens its page over it/.test(rn.out), 'a failed open after the page opened: the hold stands, and the note says so (EV review)', rn.out.slice(-400));
      // (EV review) a button only beginning with the words is never pressed; one with a short word after them is; a banner over the button: nothing pressed
      const [rL, rM, rC] = await Promise.all([fleet(['open', WZ + '?lead=1&none=1', 'q3a', '--ar']).done, fleet(['open', WZ + '?lead=1&btn=Enter%20AR%20mode', 'q3b', '--ar']).done, fleet(['open', WZ + '?cover=1', 'q2a', '--ar']).done]);
      const pq = { q3a: await presses('q3a'), q3b: await presses('q3b'), q2a: await presses('q2a') };
      ok(rL.code === 4 && pq.q3a.length === 0 && /Also saw "Try AR filters", "Start AR tutorial" \(not pressed\)\./.test(rL.out) &&
        rM.code === 0 && pq.q3b.length === 1 && pq.q3b[0].what === 'b1' && /q3b: pressed "Enter AR mode" \(button, a real input event\)\. Also saw "Try AR filters", "Start AR tutorial" \(not pressed\)\./.test(rM.out),
        'buttons saying Try AR filters and Start AR tutorial: never pressed, only said (exit 4); Enter AR mode beside them: pressed', rL.out + '\n' + rM.out + '\n' + JSON.stringify(pq));
      ok(rC.code === 4 && pq.q2a.length === 0 && fpages.q2a.url() === WZ + '?cover=1' && /q2a: The button "START AR" is covered by a "Accept cookies" at its centre \(a banner or a box over it would take the press\): nothing pressed\. Close it on the headset, or look: fleet shot q2a\./.test(rC.out),
        'a cookie banner over the button, a link on its centre: nothing pressed (the link not followed), exit 4, what covers it said', rC.out + '\n' + fpages.q2a.url());
      // (EV look) a press that leaves the page (pw-3); a link named by --press said as data, no command built from it (sec-1); an
      // address with ' and $ reaching the page as it is, through am start and in place (sec-12)
      const ADDR = WZ + "?x='1&y=$2#a'b$", ADDR2 = WZ + "?k='3$";
      n0 = adbLog().length;
      const [rG, rK, rQ, rQ2] = await Promise.all([fleet(['open', WZ + '?leave=1', 'q3a', '--ar']).done, fleet(['open', WZ + '?decoy=1&k=1', 'q3b', '--press', 'Enter AR']).done,
        fleet(['open', ADDR, 'q2a', '--fresh']).done, fleet(['open', ADDR2, 'q2b']).done]);
      L = adbCmds(n0);
      ok(rG.code === 4 && /q3a: the press left the page: it shows 127\.0\.0\.1:\d+\/elsewhere\/ now, not an AR start\./.test(rG.out) && fpages.q3a.url().endsWith('/elsewhere/') && /\| q3a \| in place \| 127\.0\.0\.1:\d+\/elsewhere\/ /.test(rG.out),
        'a press whose button leaves for another page: said, exit 4, the row names where the headset is now (ar-press pw-3)', rG.out.slice(-900));
      ok(rK.code === 4 && /q3b: "Enter AR" is a link to another page \("http:\/\/127\.0\.0\.1:\d+\/elsewhere\/"\): not pressed/.test(rK.out) && !/fleet open http/.test(rK.out) && (await presses('q3b')).length === 0,
        "--press naming a link to another page: its address said in quotes as data, no command to copy built from the page's words (console-lockdown sec-1)", rK.out.slice(-700));
      ok(rQ.code === 0 && rQ2.code === 0 && L.includes('-s 192.168.1.33:5555 shell am start -a android.intent.action.VIEW -d ' + "'" + ADDR.replace(/'/g, "'\\''") + "'" + ' com.oculus.browser') &&
        fpages.q2a.url() === new URL(ADDR).href && fpages.q2b.url() === new URL(ADDR2).href,
        "an address with ' and $: am start gets it sh-quoted whole, and the page shows it as asked (fresh and in place: console-lockdown sec-12)", rQ.out.slice(-500) + '\n' + rQ2.out.slice(-300) + '\n' + L.filter((l) => /am start/.test(l)).join('\n') + '\n' + fpages.q2a.url() + ' ' + fpages.q2b.url());
      // (pw-8) a question before leaving: answered yes for this open's own navigate, and said
      await fleet(['open', WZ + '?unsaved=1&noask=1', 'q3b', '--ar']).done;
      const rU = await fleet(['open', WZ + '?t=after', 'q3b']).done;
      ok(rU.code === 0 && /q3b: the page asked before being left \(unsaved changes on the headset\?\): answered yes, as this open replaces it\./.test(rU.out) && fpages.q3b.url() === WZ + '?t=after',
        'a page that asks before being left: answered yes only for the open\'s own navigate, and said (ar-press pw-8)', rU.out.slice(-600) + ' ' + fpages.q3b.url());
      // what the session did: a question never answered, refused, VR, hidden, a late button
      const [rh, rr, rv, rl] = await Promise.all([fleet(['open', WZ + '?xr=hang', 'q3a', '--ar']).done, fleet(['open', WZ + '?xr=no', 'q3b', '--ar']).done,
        fleet(['open', WZ + '?xr=vr&btn=Enter%20AR', 'q2a', '--ar']).done, fleet(['open', WZ + '?xr=hidden&late=3&three=1', 'q2b', '--ar']).done]);
      ok(rh.code === 4 && /q3a: the page asked for immersive-ar and nothing answered in 8 s: Quest Browser is most likely asking a question on the headset/.test(rh.out) &&
        rr.code === 4 && /q3b: the page asked for immersive-ar and was refused: NotSupportedError: The specified session configuration is not supported\. \(features asked: local-floor, hit-test\)\./.test(rr.out) &&
        rv.code === 4 && /q2a: in VR, not AR: this button starts VR\./.test(rv.out) && /\| q2a \| in place \| [^|]+ \| VR \|/.test(rv.out) &&
        rl.code === 0 && /q2b: pressed "START AR" \(#ARButton, a real input event\)\./.test(rl.out) && /q2b: in AR, but hidden: the headset thinks nobody wears it/.test(rl.out) && /\| q2b \| in place \| [^|]+ \| hidden \|/.test(rl.out),
        'the session as the hook saw it: asked and never answered (a question in the headset), refused (its error and features), VR not AR, hidden; a button drawn 3 s late found (three.js\'s #ARButton)', [rh.out, rr.out, rv.out, rl.out].join('\n'));
      // (EV look, ar-press pw-9: refused for want of a person's gesture: pressed once more as one, then in AR; owners-day ow-4: the
      // proximity override held, said once at the end; ow-7: all leaves the owner's headset out unless named)
      const rD = await fleet(['open', WZ + '?xr=deny1', 'q3a', '--ar']).done;
      const pD = await fpages.q3a.evaluate(() => [window.__presses, window.__session]).catch(() => null);
      ok(rD.code === 0 && /q3a: the page asked for immersive-ar and was refused \(SecurityError[^)]*\): pressed once more, as a person's gesture\./.test(rD.out) && /q3a: in AR \(as the page's own record says/.test(rD.out) &&
        pD && pD[0].length === 2 && pD[0][1].trusted === false && pD[1] === 'immersive-ar' && /^The proximity override is held on q3a: it stays awake when put down \(battery, heat\) until a restart or fleet prox off q3a \(the end of the day\)\.$/m.test(rD.out),
        'a session refused for want of a gesture: the button pressed once more as a person\'s gesture (a script click with DevTools\' userGesture), then in AR; the proximity override said once at the end (pw-9, ow-4)', rD.out.slice(-900) + '\n' + JSON.stringify(pD));
      // (EV review of the second fix round: refused, and the press once more as a person's gesture asked for nothing new: the
      // refusal said, not a question on the headset or a button that asks for no session)
      const rDo = await fleet(['open', WZ + '?xr=denyonly', 'q3a', '--ar']).done;
      const pDo = await presses('q3a');
      ok(rDo.code === 4 && /q3a: the page asked for immersive-ar and was refused \(SecurityError[^)]*\): pressed once more, as a person's gesture\./.test(rDo.out) &&
        /q3a: the page asked for immersive-ar and was refused \(SecurityError[^)]*\); pressed once more as a person's gesture, it asked for nothing new in 12 s: the press did not count as a person's\. Press it on the headset, or try again\./.test(rDo.out) &&
        !/nothing answered in 8 s|asked for no session/.test(rDo.out) && pDo && pDo.length === 2,
        "refused, pressed once more as a person's gesture, and nothing new asked: the refusal said, not a question on the headset (review of the second fix round)", rDo.out.slice(-900) + '\n' + JSON.stringify(pDo));
      // (EV review of the second fix round: DevTools' connection dropped after the press with no navigation, as a browser may do
      // as a session starts: the page found again by its address and read on, never said as a leave)
      const rS = fleet(['open', FSITE + '#s=ABC&slowxr', 'q3a', '--ar']);
      const tS = Date.now();
      while (Date.now() - tS < 60000 && rS.code === null && !(await fpages.q3a.evaluate(() => window.__press).catch(() => null))) await sleep(150);
      await sleep(300);
      const nDrop = X.drop('q3a');
      const rSd = await rS.done;
      ok(rSd.code === 0 && nDrop >= 1 && /q3a: DevTools lost the page after the press; found it again \(127\.0\.0\.1:\d+\/fl\/\) and read on\./.test(rSd.out) && /q3a: in AR, room ABC/.test(rSd.out) && !/left the page|did not find it again/.test(rSd.out),
        "DevTools' connection dropped after the press, no navigation: the page found again and read on, in AR (review of the second fix round)", 'dropped ' + nDrop + '\n' + rSd.out.slice(-900));
      await fleet(['mark', 'q2b', 'owner']).done;
      const [po, po2] = [await fleet(['prox', 'on', 'all']).done, await fleet(['prox', 'on', 'all', 'q2b']).done];
      await fleet(['mark', 'q2b', 'none']).done;
      ok(po.code === 0 && /q2b is marked as the owner's headset: left out \(name it with all to include it: fleet prox \.\.\. all q2b\)\./.test(po.out) && !/q2b: held as worn/.test(po.out) && /q3a: held as worn/.test(po.out) &&
        po2.code === 0 && /q2b: held as worn/.test(po2.out) && !/left out/.test(po2.out),
        "all leaves the owner's headset out, said; named beside all, it is in (owners-day ow-7)", po.out + '\n' + po2.out);
      // a bench page running a job: skipped, then opened with --force
      await fpages.q3b.goto('about:blank'); await fpages.q3b.goto(FSITE + '#s=ABC&busy');
      r = await fleet(['open', WZ + '?t=busy', 'q3b']).done;
      const busyUrl = fpages.q3b.url();
      const rf = await fleet(['open', WZ + '?t=busy', 'q3b', '--force']).done;
      ok(r.code === 4 && /q3b: runs a bench job: not opened \(--force opens it anyway; the job is lost\)\./.test(r.out) && /\| q3b \| skipped \|/.test(r.out) && busyUrl === FSITE + '#s=ABC&busy' &&
        rf.code === 0 && fpages.q3b.url() === WZ + '?t=busy', 'a bench page running a job: skipped (exit 4), then opened with --force', r.out + rf.out);
      // an address that does not load
      r = await fleet(['open', 'http://127.0.0.1:' + await freePort() + '/x/', 'q2a']).done;
      ok(r.code === 4 && /q2a: the address did not load \(net::ERR_CONNECTION_REFUSED\): no network there, or the address is wrong\./.test(r.out), 'an address that does not load: its error and why, exit 4', r.out);
      // --json, an old helper, the stagger
      const dummy = spawn(process.execPath, ['-e', 'setTimeout(() => {}, 20000)', 'adb.mjs', 'watch'], { stdio: 'ignore' });
      await sleep(300);
      r = await fleet(['open', WZ + '?t=json', 'q3a', 'q3b', '--yes', '--json', '--stagger', '2'], { BENCH_FLEET_BUILT: String(Date.now() + 60000) }).done;
      dummy.kill();
      let J = null;
      try { J = JSON.parse(r.so); } catch {}
      const [ta, tb] = await Promise.all(['q3a', 'q3b'].map((n) => fpages[n].evaluate(() => performance.timeOrigin)));
      ok(r.code === 0 && Array.isArray(J) && J.map((x) => x.name + ' ' + x.opened + ' ' + x.code).join() === 'q3a in place 0,q3b in place 0' && J[0].title === 'wwiznet stand-in' && tb - ta >= 1500 &&
        new RegExp('A bench helper that knows no hold set from this computer runs \\(pid ' + dummy.pid + ', since \\d\\d:\\d\\d, started before these tools were updated\\)').test(r.out) && !/A bench helper/.test(r.so),
        '--json: the rows alone on stdout; --stagger 2: the second 2 s after the first; a helper started before the tools changed: said (on stderr)', r.out + '\n' + (tb - ta));
      // --bench: the bench address in place, the holds gone, nothing pressed
      n0 = adbLog().length;
      r = await fleet(['open', '--bench', 'all', '--yes', '--stagger', '0']).done; L = adbCmds(n0);
      const bon = await Promise.all(Object.keys(FL).map((n) => fpages[n].evaluate(() => HOST.bench.state().on)));
      ok(r.code === 0 && bon.every(Boolean) && Object.keys(FL).every((n) => fpages[n].url() === FSITE + '#dev=on&bench=on' && !held(n)[0] && !held(n)[1]) && !readCfg().held && !L.some((l) => /am start/.test(l)) &&
        /q3a: no helper runs for it: the bench page waits for Enter \(fleet watch, or add --ar\)\./.test(r.out) && !/Held from this computer/.test(r.out),
        'open --bench all: the bench address in place on each, every hold gone from adb.json, nothing pressed, said that no helper runs', r.out + '\n' + JSON.stringify(readCfg().held));
      // (EV review) an open that fails before anything opened puts the holds back as they were: none, then an earlier one
      setFleet({ nostart: [FL.q3a] });
      const rN = await fleet(['open', WZ + '?t=no', 'q3a', '--fresh']).done;
      setFleet({});
      const h0 = held('q3a');
      await fleet(['open', WZ + '?t=h1', 'q3a']).done;
      const h1 = held('q3a')[0];
      setFleet({ nostart: [FL.q3a] });
      const rN2 = await fleet(['open', FSITE + '#s=XYZ', 'q3a', '--fresh']).done;
      setFleet({});
      const h2 = held('q3a');
      ok(rN.code === 4 && /q3a: Quest Browser did not open the address: Error: Activity not started/.test(rN.out) && !h0[0] && !h0[1] && !/Held from this computer/.test(rN.out) &&
        rN2.code === 4 && h1 && h2[0] && h2[1] && JSON.stringify(h2[0]) === JSON.stringify(h1) && h2[0].url === wzOrigin + '/wz/' && !/Held from this computer/.test(rN2.out),
        'an open that fails before anything opened (Quest Browser does not take the address): no hold left; an earlier hold put back as it was', rN.out + '\n' + rN2.out + '\n' + JSON.stringify([h0, h1, h2]));
      await fleet(['open', '--bench', 'q3a']).done;
      // (EV look, hold-lock hold-12) stopped with Ctrl+C between its hold and its page: the hold put back; the bench address in
      // another order of its # words is the bench page too (no hold written)
      setFleet({ slowstart: [FL.q3a] });
      const hI0 = held('q3a');
      const rI = await fleet(['open', WZ + '?t=int', 'q3a', '--fresh'], {}, 3500).done;
      setFleet({});
      const hI1 = held('q3a');
      await sleep(6000);   // (the stand-in's slow am start ends meanwhile)
      const rB = await fleet(['open', FSITE + '#bench=on&dev=on', 'q3a']).done;
      ok(rI.code === 130 && /q3a: stopped before anything was opened: its hold put back as it was\./.test(rI.out) && !hI0[0] && !hI1[0] && !hI1[1] &&
        rB.code === 0 && !held('q3a')[0] && !/Held from this computer/.test(rB.out) && fpages.q3a.url() === FSITE + '#dev=on&bench=on',
        'Ctrl+C between the hold and the page: the hold put back as it was; the bench address with its # words in another order is the bench page (nothing held)', rI.out.slice(-500) + '\n' + rB.out.slice(-400) + '\n' + JSON.stringify([hI0, hI1]));
      // prox on and off
      const pon = await fleet(['prox', 'on', 'q3a']).done, pof = await fleet(['prox', 'off', 'q3a']).done, px = await fleet(['prox', 'maybe']).done;
      ok(pon.code === 0 && /q3a: held as worn \(the proximity override\): it never sleeps unworn, until a restart or fleet prox off q3a\./.test(pon.out) && pof.code === 0 && /q3a: given back \(it reads DISABLED\): it sleeps when put down/.test(pof.out) && px.code === 1 && /Usage: fleet prox on\|off/.test(px.out),
        'prox on and off: the override held and given back, each read back', pon.out + pof.out + px.out);
    } finally { await X.close(); }
  }

  if (want('ready')) {
    console.log('The morning check (fleet ready, EV, SPEC 42.4)');
    const X = await fleetFix(), { fleet, setFleet } = X;
    try {
      X.named();
      let r = await fleet(['ready', 'all', '--ssid', 'BenchNet']).done;
      const row = (n) => (r.out.match(new RegExp('^\\| ' + n + ' \\|.*$', 'm')) || [''])[0];
      ok(r.code === 5 && /\| RED 15 % \|/.test(row('q2b')) && /\| RED 38\.1\.0\.7\.52 \|/.test(row('q2b')) && /muted/.test(row('q2b')) && /\| RED on "Guest" \| amber 1\.5 GB \|/.test(row('q2a')) && /\| Quest 2 \|/.test(row('q2a')) &&
        /\| RED Do Not Disturb, /.test(row('q3b')) && /\| amber 31\.5 C surface, 52\.5 C CPU, thermal 2 \|/.test(row('q3b')) && /\| 87 %, charging \| amber the proximity override \|/.test(row('q3a')) && /\| networks-v334 \|$/.test(row('q3a')) &&
        /q2b: battery 15 %: charge it before visitors put it on/.test(r.out) && /q2a: Wi-Fi is on "Guest", not "BenchNet" as asked/.test(r.out) && /q3b: HOT \(thermal status 2\)/.test(r.out) &&
        /Ready: none\. Not ready: q2a \(/.test(r.out) && !/\x1b\[/.test(r.out),
        'ready all --ssid BenchNet: each cell\'s colour in words (q2b\'s 15 % and other browser red, q2a on Guest red and 1.5 GB amber, Do Not Disturb red, HOT amber), a line each with what to do, no colour codes off a terminal, exit 5', r.out);
      r = await fleet(['ready', 'q3a', '--fix', '--json']).done;
      let J = null;
      try { J = JSON.parse(r.so); } catch {}
      ok(r.code === 0 && J && J.length === 1 && J[0].overall === 'green' && Object.keys(J[0].cells).join() === 'reached,battery,settings,browser,wifi,free,heat,awake,release' && Object.values(J[0].cells).every((c) => c.c === 'green') &&
        /Ready: q3a\./.test(r.out) && !/Ready/.test(r.so), 'ready q3a --fix --json: the proximity override held, every cell green, exit 0; the JSON alone on stdout', r.out);
      FLVER = 'networks-v361';
      r = await fleet(['ready', 'q3a', '--json']).done;
      try { J = JSON.parse(r.so); } catch { J = null; }
      FLVER = 'networks-v334';
      ok(r.code === 5 && J && J[0].cells.release.c === 'red' && J[0].cells.release.say === 'networks-v334' && /its page runs networks-v334, the site serves networks-v361: reload it/.test(J[0].lines.join('\n')),
        'the site serves a newer release than the page runs: release red, reload it, exit 5', r.out);
      setFleet({ down: [FL.q2b] });
      r = await fleet(['ready', 'q2b', 'q3a']).done;
      setFleet({});
      ok(r.code === 3 && /\| q2b \| Quest 2 \| RED NOT reached \|/.test(r.out) && /q2b: not reached \(.*\): after a restart its adb is off Wi-Fi; plug it in and run fleet setup \(Enter keeps its name\)\./.test(r.out) && /Ready: q3a\. Not ready: q2b \(not reached\)\./.test(r.out),
        'a headset down: reached red, plug it in and run fleet setup, exit 3', r.out);
    } finally { await X.close(); }
  }

  if (want('setup')) {
    console.log('One headset after another on the cable (fleet setup, EV, SPEC 42.3)');
    const X = await fleetFix(), { fleet, readCfg, setFleet } = X;
    const PW = 'dummy-venue-pass-7Q', SF = path.join(RUN, 'fleet-state.json');
    const st = () => { try { return JSON.parse(fs.readFileSync(SF, 'utf8')); } catch { return {}; } };
    const idx = (L, s) => L.indexOf(s), any = (L, re) => L.findIndex((l) => re.test(l));
    try {
      // nothing named yet, the shim's state fresh: two Quest 3 on the cable, the venue's network joined from adb with one password
      fs.mkdirSync(path.dirname(CFG), { recursive: true });
      fs.writeFileSync(CFG, JSON.stringify({}));
      fs.writeFileSync(SF, JSON.stringify({ tcpip: {}, paired: [], connected: [], woken: [], care: {} }));
      setFleet({ cable: [FL.q3a, FL.q3b] });
      let n0 = adbLog().length;
      let r = await fleet(['setup', '--ssid', 'Venue Hall'], {}, 150000, '\n' + PW + '\n\n\n').done, c = readCfg(), L = adbCmds(n0), S = st();
      const a3 = idx(L, '-s 2G0YC1ZF8B0123 shell -T'), at = idx(L, '-s 2G0YC1ZF8B0123 tcpip 5555'), b3 = idx(L, '-s 2G0YC1ZF8B0456 shell -T'), bt = idx(L, '-s 2G0YC1ZF8B0456 tcpip 5555');
      const bfix = any(L, /^-s 2G0YC1ZF8B0456 shell settings put system screen_off_timeout/);
      ok(r.code === 5 && /On the cable: Quest 3, 2G0YC1ZF8B0123, not named yet\./.test(r.out) && /Its name \[q3a\]: /.test(r.out) && /Its name \[q3b\]: /.test(r.out) &&
        (r.out.match(/The password of "Venue Hall"/g) || []).length === 1 && /q3a: joined "Venue Hall" \(192\.168\.1\.31, -48 dBm\)\./.test(r.out) && /q3b: joined "Venue Hall"/.test(r.out) &&
        c.fleet && c.fleet.q3a && c.fleet.q3a.addr === '192.168.1.31:5555' && c.fleet.q3b && c.fleet.q3b.addr === '192.168.1.32:5555' && S.care && S.care[FL.q3a].wifi.ssid === 'Venue Hall' && S.care[FL.q3b].wifi.ssid === 'Venue Hall' &&
        a3 >= 0 && at > a3 && b3 >= 0 && bfix > b3 && bt > bfix && /\| q3a \| Quest 3 \| 2G0YC1ZF8B0123 \| 192\.168\.1\.31:5555 \| Venue Hall \| none \|/.test(r.out) &&
        /\| q3b \| Quest 3 \| 2G0YC1ZF8B0456 \| 192\.168\.1\.32:5555 \| Venue Hall \| the media volume \|/.test(r.out) && /q3b: the media volume is /.test(r.out) && /Write q3a on tape on its strap\./.test(r.out),
        'setup --ssid with a space: two on the cable named q3a and q3b, the venue\'s network joined from adb (asked once for the password), the day\'s settings fixed before adb leaves the cable, the end table (the volume left: exit 5)', r.out + '\n' + L.join('\n'));
      // --site: the site opened in 2D on each, held from this computer
      const h = readCfg().held || {};
      ok(['q3a', 'q3b'].every((n) => h['name:' + n] && h['name:' + n].by === 'laptop' && h['name:' + n].url === X.FSITE && X.fpages[n].url().startsWith(X.FSITE)), 'setup --site: the site opened on each headset, held from this computer', JSON.stringify(h) + '\n' + r.out);
      // a Quest 2 too old for the command, and one that refuses it: by hand, the Wi-Fi settings opened; a bad name asked again
      setFleet({ cable: [FL.q2a, FL.q2b], nowifi: [FL.q2b] });
      n0 = adbLog().length;
      r = await fleet(['setup', '--ssid', 'Venue Hall', '--no-fix'], {}, 150000, '\n' + PW + '\n\n\nBad Name!\nq2b\n\n\n\n').done; c = readCfg(); L = adbCmds(n0);
      ok(r.code === 5 && /q2a: this headset does not take the network from adb \(Unknown command: connect-network\): join it by hand on the headset/.test(r.out) &&
        /q2b: this headset does not take the network from adb \(Exception occurred while executing 'connect-network':\): join it by hand/.test(r.out) && /A name is a letter, then up to 15 letters/.test(r.out) &&
        L.includes('-s 1WMHH81A2B0001 shell am start -a android.settings.WIFI_SETTINGS') && L.includes('-s 1WMHH81A2B0002 shell am start -a android.settings.WIFI_SETTINGS') &&
        /\| q2a \| Quest 2 \| 1WMHH81A2B0001 \| 192\.168\.1\.33:5555 \| NOT Venue Hall \|/.test(r.out) && /\| q2b \| Quest 2 \| 1WMHH81A2B0002 \| 192\.168\.1\.34:5555 \| NOT Venue Hall \|/.test(r.out) &&
        /Not on "Venue Hall" \(on "Guest"\): join it by hand\./.test(r.out) && !L.some((l) => /set_dnd|settings put/.test(l)) && c.fleet.q2a && c.fleet.q2b,
        'an Android 10 Quest 2 and one that refuses connect-network: joined by hand (its Wi-Fi settings opened, Enter twice skips), a bad name asked again, --no-fix changes nothing, the table says NOT Venue Hall', r.out + '\n' + L.join('\n'));
      // a known headset not yet allowed on the cable: waited for; its owner's mark kept; no --ssid: the network only read
      await fleet(['mark', 'q3a', 'owner']).done;
      setFleet({ cable: [FL.q3a], unauth: [FL.q3a] });
      const tm = setTimeout(() => setFleet({ cable: [FL.q3a] }), 2500);
      r = await fleet(['setup'], {}, 120000, [[5000, '\n'], [9000, '\n'], [60000, null]]).done; clearTimeout(tm); c = readCfg();
      ok(r.code === 0 && /has not allowed this computer yet\. Put it on and allow USB debugging/.test(r.out) && /On the cable: Quest 3, 2G0YC1ZF8B0123, known as q3a \(added 10 December\)\./.test(r.out.replace(/added \d+ \w+/, 'added 10 December')) &&
        /Its name \[q3a\]: /.test(r.out) && !/The password of/.test(r.out) && c.fleet.q3a.owner === true && c.fleet.q3a.addr === '192.168.1.31:5555' && /\| q3a \| Quest 3 \| 2G0YC1ZF8B0123 \| 192\.168\.1\.31:5555 \| Venue Hall \| none \|/.test(r.out),
        'a headset not yet allowed: waited for until it is; known by its serial, its name suggested and its owner\'s mark kept; without --ssid the network read, not changed', r.out);
      // --name renames a known headset (the old name gone); the input ending at a question stops there (exit 1)
      setFleet({ cable: [FL.q3b] });
      r = await fleet(['setup', '--name', 'q3z'], {}, 90000, '').done; c = readCfg();
      setFleet({ cable: [FL.q2a] });
      const re = await fleet(['setup', '--ssid', 'Venue Hall'], {}, 60000, '').done;
      ok(r.code === 5 && c.fleet.q3z && c.fleet.q3z.serial === FL.q3b && !c.fleet.q3b && /known as q3b/.test(r.out) && !/Unplug q3z/.test(r.out) &&
        re.code === 1 && /The input ended: stopped here/.test(re.out) && /No headset was set up\./.test(re.out),
        'setup --name q3z: one headset renamed (q3b gone; its volume left: exit 5), no next asked; the input ending at the name question: stopped, exit 1', r.out + '\n' + re.out);
      // (EV review) a rename whose add fails (the headset does not answer over Wi-Fi): the old name stays, the new one is not saved
      setFleet({ cable: [FL.q3b], down: [FL.q3b] });
      r = await fleet(['setup', '--name', 'q3w', '--no-fix'], {}, 90000, '').done; c = readCfg();
      ok(r.code === 3 && c.fleet.q3z && c.fleet.q3z.serial === FL.q3b && !c.fleet.q3w && /\| q3w \| Quest 3 \| 2G0YC1ZF8B0456 \| NOT over Wi-Fi \|/.test(r.out),
        'a rename whose add fails: the old name (q3z) kept whole, the new one (q3w) never saved, exit 3', r.out.slice(-900) + '\n' + JSON.stringify(Object.keys(c.fleet || {})));
      // (EV review; EV look, wifi-password pw-5) a password that did not join: asked again at once for the same headset (q3a, the
      // first; the last or only one too), the new one joins it and is used for the next
      const WRONG = 'dummy-wrong-pass-4K';
      fs.writeFileSync(CFG, JSON.stringify({}));
      fs.writeFileSync(SF, JSON.stringify({ tcpip: {}, paired: [], connected: [], woken: [], care: {} }));
      setFleet({ cable: [FL.q3a, FL.q3b], wifipw: crypto.createHash('sha256').update(PW).digest('hex') });
      r = await fleet(['setup', '--ssid', 'Venue Hall', '--no-fix'], {}, 150000, '\n' + WRONG + '\n' + PW + '\n\n\n').done; c = readCfg();
      ok((r.out.match(/The password of "Venue Hall" \(this input is not a terminal: what you type may SHOW here/g) || []).length === 1 &&
        (r.out.match(/q3a did not join "Venue Hall" in 30 s: the password may be wrong\. Type it again \(this input is not a terminal/g) || []).length === 1 &&
        /q3a: joining "Venue Hall" again with the password typed now/.test(r.out) && /q3a: joined "Venue Hall"/.test(r.out) && /q3b: joined "Venue Hall"/.test(r.out) && !/did not join "Venue Hall" in 30 s[^\n]*\n[^]*q3b did not join/.test(r.out) &&
        /\| q3a \| Quest 3 \| 2G0YC1ZF8B0123 \| 192\.168\.1\.31:5555 \| Venue Hall \|/.test(r.out) && /\| q3b \| Quest 3 \| 2G0YC1ZF8B0456 \| 192\.168\.1\.32:5555 \| Venue Hall \|/.test(r.out),
        'a wrong password: q3a not joined in 30 s, asked again at once for q3a (not at the next headset), the new one joins q3a and then q3b; where the input is not a terminal the question says the typing may show (wifi-password pw-2, pw-5)', r.out.slice(-1800));
      // (pw-4) a 64-digit hex key: not sent, said, the Wi-Fi step skipped; (pw-8) the network's name counted in bytes
      const HEX = 'ab'.repeat(32);
      fs.writeFileSync(CFG, JSON.stringify({}));
      fs.writeFileSync(SF, JSON.stringify({ tcpip: {}, paired: [], connected: [], woken: [], care: {} }));
      setFleet({ cable: [FL.q3a] });
      n0 = adbLog().length;
      r = await fleet(['setup', '--ssid', 'Venue Hall', '--no-fix', '--name', 'q3a'], {}, 90000, HEX + '\n').done; L = adbCmds(n0);
      const rb = await fleet(['setup', '--ssid', 'é'.repeat(17)], {}, 20000, '').done;
      ok(/A 64-digit hex key is not taken from adb \(Android reads it as a passphrase\): the Wi-Fi step is skipped in this run/.test(r.out) && !L.some((l) => /shell -T/.test(l)) && !r.out.includes(HEX) &&
        rb.code === 1 && /--ssid is the network's name, 1 to 32 bytes/.test(rb.out),
        'a 64-digit hex key: never sent, the reason said, the step skipped; a network name of 17 é (34 bytes) refused (wifi-password pw-4, pw-8)', r.out.slice(-900) + '\n' + rb.out + '\n' + L.join('\n'));
      // (EV look, wifi-password pw-2) where the typing would show: the password from FLEET_WIFI_PASSWORD or --password-file's
      // first line, never asked, never shown; an empty one refused before anything is done
      const PWF = path.join(RUN, 'venue-pw.txt'), fresh = () => { fs.writeFileSync(CFG, JSON.stringify({})); fs.writeFileSync(SF, JSON.stringify({ tcpip: {}, paired: [], connected: [], woken: [], care: {} })); };
      fs.writeFileSync(PWF, PW + '\r\nsecond line\n');
      fresh(); setFleet({ cable: [FL.q3a], wifipw: crypto.createHash('sha256').update(PW).digest('hex') });
      const rE = await fleet(['setup', '--ssid', 'Venue Hall', '--no-fix', '--name', 'q3a'], { FLEET_WIFI_PASSWORD: PW }, 90000, '').done;
      fresh(); setFleet({ cable: [FL.q3b], wifipw: crypto.createHash('sha256').update(PW).digest('hex') });
      const rF = await fleet(['setup', '--ssid', 'Venue Hall', '--no-fix', '--name', 'q3b', '--password-file', PWF], {}, 90000, '').done;
      n0 = adbLog().length;
      const r0 = await fleet(['setup', '--ssid', 'Venue Hall', '--name', 'q3b'], { FLEET_WIFI_PASSWORD: '' }, 20000, '').done;
      ok(!/The password of "Venue Hall" \(/.test(rE.out + rF.out) && /The password of "Venue Hall" is taken from the environment \(FLEET_WIFI_PASSWORD\): never shown/.test(rE.out) &&
        rF.out.includes('From ' + PWF + ": the Wi-Fi's password (read as the old file without labels: its first line).") && /q3a: joined "Venue Hall"/.test(rE.out) && /q3b: joined "Venue Hall"/.test(rF.out) &&
        r0.code === 1 && /The password given is empty \(from the environment/.test(r0.out) && adbCmds(n0).length === 0 && fs.readFileSync(PWF, 'utf8').startsWith(PW),
        'the password from FLEET_WIFI_PASSWORD or --password-file (its first line): never asked, joined; an empty one refused before adb is asked anything; the file left as it is (wifi-password pw-2)', rE.out.slice(-700) + '\n' + rF.out.slice(-700) + '\n' + r0.out);
      // (EV review of the second fix round: a password given where none is used, without --ssid or for an open network: said, never sent)
      fresh(); setFleet({ cable: [FL.q3a] });
      n0 = adbLog().length;
      const rU = await fleet(['setup', '--no-fix', '--name', 'q3a'], { FLEET_WIFI_PASSWORD: PW }, 90000, '').done;
      fresh(); setFleet({ cable: [FL.q3b] });
      const rO = await fleet(['setup', '--ssid', 'Open Hall', '--security', 'open', '--no-fix', '--name', 'q3b', '--password-file', PWF], {}, 90000, '').done;
      ok(/The password given \(FLEET_WIFI_PASSWORD\) is not used: without --ssid <venue> this setup joins no Wi-Fi \(it only reads the network each headset is on\)\./.test(rU.out) &&
        /The password given \(--password-file\) is not used: "Open Hall" is open \(--security open\)\./.test(rO.out) && !adbLog().slice(n0).includes(PW) && !/The password of /.test(rU.out + rO.out),
        'a password given where none is used (no --ssid; --security open): said, not asked for, never sent (review of the second fix round)', rU.out.slice(-700) + '\n' + rO.out.slice(-700));
      setFleet({});
      // the password: in no output, no adb command, not in adb.json nor the shim's state
      const all = outputs.join('\n') + adbLog() + fs.readFileSync(CFG, 'utf8') + fs.readFileSync(SF, 'utf8');
      ok(!all.includes(PW) && !all.includes('venue-pass') && !all.includes(WRONG) && !all.includes('wrong-pass') && !all.includes(HEX), 'the Wi-Fi passwords (the wrong one and the hex key too): in no output, no adb command line, not in adb.json nor the headsets\' state');
      setFleet({});
    } finally { await X.close(); }
  }

  if (want('mirror')) {
    console.log("One headset's eye in a window (fleet mirror, EV, SPEC 42.6)");
    const X = await fleetFix(), { fleet } = X;
    const SCR = path.join(path.dirname(SHIM), 'scrcpy.mjs'), SLOG = path.join(RUN, 'scrcpy.log');
    const last = () => { try { return JSON.parse(fs.readFileSync(SLOG, 'utf8').trim().split('\n').pop()); } catch { return null; } };
    const has = (A, ...w) => A && w.every((x, i) => i % 2 || A.indexOf(x) >= 0 && (w[i + 1] === undefined || A[A.indexOf(x) + 1] === w[i + 1]));
    try {
      X.named();
      const env = { SHIM_SCRCPY_MS: '1500' };   // (each stand-in window gone before the next Mirror of the same headset: one a headset)
      let r = await fleet(['mirror', 'q3a', '--scrcpy', SCR], env).done, l = last();
      ok(r.code === 0 && l && has(l.args, '-s', '192.168.1.31:5555', '--window-title', 'q3a', '--crop', '2064:2208:0:0', '--angle', '22', '--max-fps', '24', '--max-size', '1024') && l.args.includes('--no-control') && l.args.includes('--no-audio') &&
        l.ADB === path.resolve(ADB) && /q3a: mirrored in a window of its own \(scrcpy 4\.0, the left eye, crop 2064:2208:0:0, turned 22 degrees; no sound, no control\)\. Close the window to stop\. It costs the headset some frame time/.test(r.out),
        'mirror a Quest 3: the left eye (half of wm size), turned 22 degrees, no control, no sound, 24 frames at 1024 px, ADB set to fleet\'s adb', r.out + '\n' + JSON.stringify(l));
      // (EV review) a screen that reads as one eye: shown whole, said; a window whose picture is not the part's shape: said; the --eye both way out
      const cw = mirrorCrop('Quest 3', 'Physical size: 2064x2208'), cn = mirrorCrop('Quest 3', 'Physical size: 4128x2208');
      ok(cw.whole && cw.crop === '' && cw.angle === 0 && !cn.whole && cn.crop === '2064:2208:0:0' && /1024x540/.test(mirrorShape('INFO: Texture: 1024x540', cn)) && mirrorShape('INFO: Texture: 957x1024', cn) === '' && mirrorShape('', cn) === '' &&
        /run fleet mirror q3a --eye both/.test(r.out), 'mirrorCrop: a size narrower than two eyes is shown whole (no crop, no angle); mirrorShape: a window of another shape said, the right shape or no size line not; the line names --eye both', JSON.stringify([cw, cn]));
      X.setFleet({ wmsize: { [FL.q3a]: '2064x2208' } });
      const rw = await fleet(['mirror', 'q3a', '--scrcpy', SCR], Object.assign({ SHIM_SCRCPY_TEXTURE: '1024x540' }, env)).done, lw = last();
      X.setFleet({});
      ok(rw.code === 0 && !lw.args.includes('--crop') && !lw.args.includes('--angle') && /the whole screen \(it reads 2064x2208, not two eyes side by side: no crop\)/.test(rw.out) &&
        /The window's picture is 1024x540, not the shape of the part asked for \(2064x2208\): the crop may not fit this headset\./.test(rw.out),
        'a headset whose screen reads 2064x2208: mirrored whole, said; scrcpy\'s first frame 1024x540: the shape that does not fit said', rw.out);
      const rr = await fleet(['mirror', 'q3a', '--scrcpy', SCR, '--eye', 'right'], env).done, lr = last();
      const r2 = await fleet(['mirror', 'q2a', '--scrcpy', SCR], env).done, l2 = last();
      const rb = await fleet(['mirror', 'q2a', '--scrcpy', SCR, '--eye', 'both'], env).done, lb = last();
      ok(rr.code === 0 && has(lr.args, '--crop', '2064:2208:2064:0') && r2.code === 0 && has(l2.args, '-s', '192.168.1.33:5555', '--crop', '1832:1920:0:0') && !l2.args.includes('--angle') &&
        rb.code === 0 && !lb.args.includes('--crop') && !lb.args.includes('--angle') && /both eyes/.test(rb.out),
        'the right eye 2064:2208:2064:0; a Quest 2 1832:1920:0:0 with no angle; both eyes: no crop', [rr.out, r2.out, rb.out].join('\n'));
      const n0 = fs.existsSync(SLOG) ? fs.readFileSync(SLOG, 'utf8').length : 0;
      const rm = await fleet(['mirror', 'q3a', '--scrcpy', path.join(RUN, 'no-such-scrcpy')]).done;
      const ro = await fleet(['mirror', 'q3a', '--scrcpy', SCR], { SHIM_SCRCPY_VERSION: '3.3', SHIM_SCRCPY_MS: '1500' }).done;
      const rf = await fleet(['mirror', 'q3a', '--scrcpy', SCR], { SHIM_SCRCPY_FAIL: 'Could not find any ADB device' }).done;
      const ru = await fleet(['mirror', 'q9z', '--scrcpy', SCR]).done, rt = await fleet(['mirror', 'q3a', 'q3b', '--scrcpy', SCR]).done;
      ok(rm.code === 1 && /scrcpy is not installed\. macOS: brew install scrcpy\. Windows: winget install --exact Genymobile\.scrcpy/.test(rm.out) && ro.code === 0 && /older than 4\.0, which fixed mirroring a Quest/.test(ro.out) &&
        rf.code === 4 && /scrcpy ended at once: ERROR: Could not find any ADB device/.test(rf.out) && ru.code === 1 && /Not a named headset: q9z/.test(ru.out) && rt.code === 1 && /\(one headset\)/.test(rt.out) &&
        fs.readFileSync(SLOG, 'utf8').slice(n0).trim().split('\n').length === 2,
        'scrcpy missing: the install lines (exit 1); version 3.3: the warning; one that ends at once: its words (exit 4); an unknown name or two names: refused', [rm.out, ro.out, rf.out, ru.out, rt.out].join('\n'));
      // (EV look, owners-day ow-12 and console-lockdown sec-10) a second Mirror of a headset whose window is open: said, not
      // started; the log beside adb.json, this user's alone
      const m1 = await fleet(['mirror', 'q3b', '--scrcpy', SCR], { SHIM_SCRCPY_MS: '6000' }).done;
      const m2 = await fleet(['mirror', 'q3b', '--scrcpy', SCR], { SHIM_SCRCPY_MS: '6000' }).done;
      const mdir = path.join(path.dirname(CFG), 'mirror'), mst = fs.statSync(path.join(mdir, 'q3b.log'));
      ok(m1.code === 0 && m2.code === 4 && /q3b: already mirrored in a window of its own since \d\d:\d\d \(scrcpy, pid \d+\): close that window first/.test(m2.out) && new RegExp(mdir.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).test(m1.out) &&
        (process.platform === 'win32' || ((mst.mode & 0o777) === 0o600 && (fs.statSync(mdir).mode & 0o777) === 0o700)),
        'a second Mirror while its window is open: said, nothing started (exit 4); the log beside adb.json, 0600 in a 0700 folder', m1.out.slice(-300) + '\n' + m2.out);
      await new Promise((res) => setTimeout(res, 6200));   // (the stand-in windows end by themselves)
      // (EV review of the second fix round: the pid kept is now another program's, as a pid used again: the window counts as
      // closed, the new one started; the stand-in program ends by itself)
      const other = spawn(process.execPath, ['-e', 'setTimeout(() => {}, 9000)'], { stdio: 'ignore' });
      const pf = path.join(mdir, 'q2a.pid');
      fs.writeFileSync(pf, JSON.stringify({ pid: other.pid, at: Date.now() }), { mode: 0o600 });
      const m3 = await fleet(['mirror', 'q2a', '--scrcpy', SCR], env).done;
      let kept3 = null;
      try { kept3 = JSON.parse(fs.readFileSync(pf, 'utf8')); } catch {}
      ok(m3.code === 0 && /q2a: mirrored in a window of its own/.test(m3.out) && !/already mirrored/.test(m3.out) && (!kept3 || kept3.pid !== other.pid),
        'a pid kept for a window that is now another program\'s (not scrcpy): the window counts as closed, a new one started (review of the second fix round)', m3.out + '\n' + JSON.stringify(kept3) + ' other ' + other.pid);
      await new Promise((res) => other.exitCode !== null ? res() : other.once('exit', res));
    } finally { await X.close(); }
  }

  // (the console: started, its address read from its first line; raw requests with any Host, Origin or type)
  const consoleStart = async (fleet, args = [], input = null) => {
    const c = fleet(['console', '--every', '2', '--scrcpy', path.join(path.dirname(SHIM), 'scrcpy.mjs')].concat(args), { SHIM_SCRCPY_MS: '1500' }, 400000, input);
    for (let i = 0; i < 100 && !/Console: (http:\/\/127\.0\.0\.1:(\d+))\/c\/([0-9a-f]{48})\//.test(c.so) && c.code == null; i++) await sleep(200);
    const m = /Console: (http:\/\/127\.0\.0\.1:(\d+))\/c\/([0-9a-f]{48})\//.exec(c.so);
    return Object.assign(c, m ? { base: m[1], port: +m[2], token: m[3], addr: m[1] + '/c/' + m[3] + '/' } : {});
  };
  const raw = (port, method, p, headers = {}, body = null) => new Promise((res) => {
    const q = http.request({ host: '127.0.0.1', port, method, path: p, headers }, (r) => { let b = ''; r.on('data', (d) => { b += d; }); r.on('end', () => res({ status: r.statusCode, h: r.headers, body: b })); });
    q.on('error', (e) => res({ status: 0, body: e.message }));
    if (body != null) q.write(body);
    q.end();
  });
  const CONSOLE_LOCK = path.join(path.dirname(CFG), 'console.lock'), CONSOLE_JSON = path.join(path.dirname(CFG), 'console.json');

  if (want('console')) {
    console.log('The console: who may use it, what it reads, presets, one per computer (fleet console, EV, SPEC 42.5)');
    const X = await fleetFix(), { fleet, readCfg } = X;
    let c = null, dummy = null, dummy2 = null;
    try {
      X.named();
      // (EV look, hold-lock hold-11: a lock left empty by a console that died while writing it, 30 s ago: taken; hold-1: a bench
      // helper from before these tools, started by fleet watch without --holds: said in the terminal and the page's banner)
      fs.writeFileSync(CONSOLE_LOCK, ''); fs.utimesSync(CONSOLE_LOCK, new Date(Date.now() - 30000), new Date(Date.now() - 30000));
      dummy = spawn(process.execPath, ['-e', 'setTimeout(() => {}, 60000)', 'adb.mjs', 'watch', '--name', 'q3z'], { stdio: 'ignore' });
      // (EV review of the second fix round: a helper of these tools started by fleet watch leaves its own word as it starts,
      // helpers/<pid>.json beside adb.json: never said as old, whatever its command line)
      dummy2 = spawn(process.execPath, ['-e', 'setTimeout(() => {}, 60000)', 'adb.mjs', 'watch', '--name', 'q3y'], { stdio: 'ignore' });
      const HDIR = path.join(path.dirname(CFG), 'helpers');
      fs.mkdirSync(HDIR, { recursive: true });
      await sleep(300);
      fs.writeFileSync(path.join(HDIR, dummy2.pid + '.json'), JSON.stringify({ pid: dummy2.pid, at: Date.now(), holds: 2 }));
      c = await consoleStart(fleet, [], []);
      const port = c.port, H0 = { Host: '127.0.0.1:' + port };
      ok(c.port > 0 && /this computer only; whoever opens it acts on every headset: it opens the console for 30 s after its first use, and Enter here prints a new one/.test(c.out) && JSON.parse(fs.readFileSync(CONSOLE_LOCK, 'utf8')).port === port &&
        !fs.readFileSync(CONSOLE_LOCK, 'utf8').includes(c.token), 'console --port 0: a free port on 127.0.0.1, the address printed once, the lock beside adb.json (its port, never the token)', c.out);
      // the token traded for a cookie; without either, or another Host, nothing
      const t0 = await raw(port, 'GET', '/c/' + c.token + '/', H0);
      const ck = String((t0.h['set-cookie'] || [])[0] || '').split(';')[0], HC = Object.assign({ Cookie: ck }, H0);
      // (EV look, console-lockdown sec-7, owners-day ow-9: the cookie named for this port, kept 12 hours; another of its name
      // beside it, or one for another port, does not lock the page out)
      const [n1, n2, n3, n4, h1, g1, g2, g3] = await Promise.all([raw(port, 'GET', '/c/', H0), raw(port, 'GET', '/c/' + 'a'.repeat(48) + '/', H0), raw(port, 'GET', '/', H0), raw(port, 'GET', '/c/api/state', H0),
        raw(port, 'GET', '/c/', { Host: 'evil.example', Cookie: ck }), raw(port, 'GET', '/c/', HC), raw(port, 'GET', '/c/api/state', Object.assign({}, H0, { Cookie: 'fleetc-' + port + '=' + 'b'.repeat(64) + '; ' + ck })),
        raw(port, 'GET', '/c/api/state', Object.assign({}, H0, { Cookie: ck.replace('fleetc-' + port, 'fleetc-' + (port + 1)) }))]);
      const HINT_RE = /This is the headsets' console on this computer \(fleet console\)\. Open the address its terminal printed; an address works once, for 30 s\. For a new one press Enter in the terminal/;
      ok(t0.status === 303 && t0.h.location === '/c/' && ck.startsWith('fleetc-' + port + '=') && /HttpOnly/.test(t0.h['set-cookie'][0]) && /SameSite=Strict/.test(t0.h['set-cookie'][0]) && /Max-Age=43200/.test(t0.h['set-cookie'][0]) &&
        [n1, n2, n3].every((r) => r.status === 404 && HINT_RE.test(r.body) && !r.body.includes(c.token)) && n4.status === 404 && n4.body === '' &&
        h1.status === 421 && g1.status === 200 && /<title>Headsets at the event<\/title>/.test(g1.body) && g1.h['cache-control'] === 'no-store' && /frame-ancestors 'none'/.test(g1.h['content-security-policy']) &&
        g1.h['x-frame-options'] === 'DENY' && g1.h['x-content-type-options'] === 'nosniff' && g1.h['referrer-policy'] === 'no-referrer' && g1.h['cross-origin-resource-policy'] === 'same-origin' && g2.status === 200 && g3.status === 404,
        'the token traded for a cookie named for this port (HttpOnly, SameSite=Strict, 12 hours) and a redirect to /c/; 404 without it or with a wrong one, a page asking for the address (never the token), the API bare; 421 for Host evil.example; the page with no-store, the CSP, DENY, CORP; a stray cookie of the name beside it no harm, one for another port nothing',
        [t0, n1, n4, h1, g1, g2, g3].map((r) => r.status + ' ' + JSON.stringify(r.h) + ' ' + r.body.slice(0, 120)).join('\n'));
      // (sec-6: the token trades again within 30 s (a second tab); Enter in the terminal: a new address, the old one spent at once)
      const t1 = await raw(port, 'GET', '/c/' + c.token + '/', H0);
      c.ch.stdin.write('\n');
      let nt = null;
      for (let i = 0; i < 50 && !nt; i++) { const mm = /Console, a new address: http:\/\/127\.0\.0\.1:\d+\/c\/([0-9a-f]{48})\/ \(the one before no longer opens it\)\./.exec(c.so); if (mm) nt = mm[1]; else await sleep(100); }
      const [t2, t3, t4] = await Promise.all([raw(port, 'GET', '/c/' + c.token + '/', H0), raw(port, 'GET', '/c/' + nt + '/', H0), raw(port, 'GET', '/c/api/state', HC)]);
      ok(t1.status === 303 && nt && nt !== c.token && t2.status === 404 && HINT_RE.test(t2.body) && t3.status === 303 && t4.status === 200,
        'the printed address trades again within its 30 s; Enter in the terminal prints a new one, the old one opens nothing at once, a page already open keeps working (console-lockdown sec-6)', [t1, t2, t3, t4].map((r) => r.status).join() + '\n' + c.so.slice(-300));
      // posts only from its own page, as JSON, confirmed
      const J = { 'Content-Type': 'application/json' }, own = 'http://127.0.0.1:' + port, body = JSON.stringify({ sure: true, names: ['q3a'], what: 'shot' });
      const [p1, p2, p3, p4, p5, p6] = await Promise.all([raw(port, 'POST', '/c/api/act', Object.assign({}, HC, J), body), raw(port, 'POST', '/c/api/act', Object.assign({ Origin: 'http://evil.example' }, HC, J), body),
        raw(port, 'POST', '/c/api/act', Object.assign({ Origin: own, 'Content-Type': 'text/plain' }, HC), body), raw(port, 'POST', '/c/api/act', Object.assign({ Origin: own }, HC, J), JSON.stringify({ names: ['q3a'], what: 'shot' })),
        raw(port, 'POST', '/c/api/act', Object.assign({ Origin: own, 'Sec-Fetch-Site': 'cross-site' }, HC, J), body), raw(port, 'POST', '/c/api/act', Object.assign({ Origin: own }, H0, J), body)]);
      const P = (b) => raw(port, 'POST', '/c/api/act', Object.assign({ Origin: own }, HC, J), JSON.stringify(Object.assign({ sure: true }, b)));
      const [b1, b2, b3, b4] = await Promise.all([P({ names: ['q9z'], what: 'shot' }), P({ names: ['q3a'], what: 'open', url: 'javascript:alert(1)' }), P({ names: ['q3a'], what: 'format' }), P({ names: ['q3a', 'q3b'], what: 'mirror' })]);
      ok(p1.status === 403 && p2.status === 403 && p3.status === 415 && p4.status === 400 && p5.status === 403 && p6.status === 404 && [b1, b2, b3, b4].every((r) => r.status === 400) &&
        /each a named one \(q2a, q2b, q3a, q3b\)/.test(b1.body) && /must be http or https/.test(b2.body) && /Not an action/.test(b3.body) && /one headset at a time/.test(b4.body),
        'a post without Origin or from another, as text/plain, cross-site, without its cookie, or without sure: refused (403, 415, 400, 404); an unknown name, a javascript: address, an unknown action, mirror of two: 400', [p1, p2, p3, p4, p5, p6, b1, b2, b3, b4].map((r) => r.status + ' ' + r.body).join('\n'));
      // (EV look, console-lockdown sec-5: names and actions an object has by inheritance are neither; owners-day ow-8: no cap but
      // the fleet's size)
      const [i1, i2, i3, i4] = await Promise.all([P({ names: ['constructor'], what: 'shot' }), P({ names: ['__proto__'], what: 'shot' }), P({ names: ['q3a'], what: 'constructor' }), P({ names: ['q3a'], what: 'toString' })]);
      const [i5] = await Promise.all([P({ names: ['q2a', 'q2b', 'q3a', 'q3b', 'q9a'], what: 'shot' })]);
      const Si = JSON.parse((await raw(port, 'GET', '/c/api/state', HC)).body);
      ok([i1, i2, i3, i4, i5].every((r) => r.status === 400) && /each a named one/.test(i1.body) && /Not an action/.test(i3.body) && /More names \(5\) than named headsets \(4\)/.test(i5.body) && !Si.rows.some((r) => /constructor|proto/.test(r.name)),
        'names constructor and __proto__, actions constructor and toString: refused, no row made for them; five names with four named: said as such (sec-5, ow-8)', [i1, i2, i3, i4, i5].map((r) => r.status + ' ' + r.body).join('\n'));
      // what it reads: four rows, battery, page and AR (this app's page in AR by its own word)
      let S = null;
      for (let i = 0; i < 60; i++) { S = JSON.parse((await raw(port, 'GET', '/c/api/state', HC)).body); if (S.rows.length === 4 && S.rows.every((r) => r.battery && r.page) && S.rows.find((r) => r.name === 'q3a').xr) break; await sleep(500); }
      const q = (n) => S.rows.find((r) => r.name === n) || {};
      ok(S.rows.map((r) => r.name).sort().join() === 'q2a,q2b,q3a,q3b' && q('q3a').battery.level === 87 && q('q2b').battery.level === 15 && q('q3a').page.short === new URL(X.FSITE).host + '/fl/' && q('q3a').xr === 'ar' &&
        q('q3a').room === 'ABC' && q('q3a').reached === 'wifi' && S.every === 2 && S.presets.some((p) => p.name === 'This app: event site') && S.presets.some((p) => p.url === X.FSITE),
        'the state: the four named, each with its battery, its page and this app\'s AR and room; the built-in presets and --site', JSON.stringify(S.rows.map((r) => [r.name, r.battery, r.page && r.page.short, r.xr, r.room])));
      const oldL = new RegExp('A bench helper that knows no hold set from this computer runs \\(pid ' + dummy.pid + ',');
      const markL = new RegExp('\\(pid ' + dummy2.pid + ',');
      ok(JSON.parse(fs.readFileSync(CONSOLE_LOCK, 'utf8')).port === port && Array.isArray(S.helpers) && S.helpers.some((l) => oldL.test(l)) && oldL.test(c.out) &&
        S.helpers.some((l) => /started by fleet watch from before these tools were updated: no --holds 2\): it may open its bench page over a page opened from here, or press its Enter\. Stop fleet watch \(Ctrl\+C\) and start it again\./.test(l)) &&
        !S.helpers.some((l) => markL.test(l)) && !markL.test(c.out),
        'a console lock left empty 30 s ago: taken; a bench helper started by fleet watch without --holds: in the terminal and in the state for the page\'s banner, with why (hold-lock hold-1, hold-11); one that left its own word as it started (helpers/<pid>.json): not said (review of the second fix round)', JSON.stringify(S.helpers) + '\n' + c.out.slice(-600));
      dummy.kill(); dummy = null; dummy2.kill(); dummy2 = null;
      // (hold-lock hold-10: adb.json caught half written for a few seconds: the rows stay, read on with the names last read)
      const good = fs.readFileSync(CFG, 'utf8');
      fs.writeFileSync(CFG, '{');
      await sleep(4500);
      const Sb = JSON.parse((await raw(port, 'GET', '/c/api/state', HC)).body);
      fs.writeFileSync(CFG, good);
      ok(Sb.rows.length === 4 && Sb.rows.every((r) => r.reached), 'adb.json that does not read for a few seconds: every row kept, still read (the names last read)', JSON.stringify(Sb.rows.map((r) => [r.name, r.reached])));
      // (EV review) a headset that drops off: none of its last readings kept, why in words without adb's own or the port; an action on it FAILED
      const pw0 = pageWhy("it does not answer at 192.168.1.34:37123 (failed to connect to '192.168.1.34:37123': No route to host): is it switched on, awake and on the same Wi-Fi as this computer?");
      const pw1 = pageWhy("192.168.1.34:37123 refused (failed to connect to '192.168.1.34:37123': Connection refused): wireless adb is off after a restart. Plug it in once and run: node tools/bench/adb/adb.mjs fleet add q2b");
      ok(pw0 === 'it does not answer: is it switched on, awake and on the same Wi-Fi as this computer?' && pw1 === 'it refused: wireless adb is off after a restart. Plug it in once and run: node tools/bench/adb/adb.mjs fleet add q2b.',
        "pageWhy: adb's own words and the address left out, no full stop after a question", pw0 + '\n' + pw1);
      X.setFleet({ down: [FL.q2b] });
      for (let i = 0; i < 40; i++) { S = JSON.parse((await raw(port, 'GET', '/c/api/state', HC)).body); if (!q('q2b').reached) break; await sleep(500); }
      const dn = q('q2b');
      const sh = await P({ names: ['q2b'], what: 'shot' });
      let E = null;
      for (let i = 0; i < 60; i++) { S = JSON.parse((await raw(port, 'GET', '/c/api/state', HC)).body); E = S.log.find((e) => e.id === JSON.parse(sh.body).id); if (E && E.done) break; await sleep(500); }
      X.setFleet({});
      ok(dn.reached === '' && dn.battery === null && dn.page === null && dn.xr === '' && dn.awake === '' && dn.room === '' && dn.seen > 0 && !/192\.168|:\d{4,5}|\?\./.test(dn.why) && /^it stopped answering: is it switched on, awake and on the same Wi-Fi as this computer\?$/.test(dn.why),
        'a headset that drops off: reached empty, no battery, page, AR, awake or room kept from before, its last time seen kept; why in words (no address, no port)', JSON.stringify(dn));
      ok(sh.status === 202 && E && E.done && E.failed.join() === 'q2b' && E.lines.some((l) => /^q2b: cannot be reached: it does not answer: is it switched on, awake and on the same Wi-Fi as this computer\?$/.test(l)) && /Screenshot FAILED on q2b/.test(c.out),
        'Screenshot on a headset not reached: the log entry failed (not done), its line without a stray full stop, the terminal says FAILED', JSON.stringify(E) + '\n' + c.out.slice(-400));
      // a preset saved in console.json, adb.json untouched
      const before = fs.readFileSync(CFG, 'utf8');
      const ps = await raw(port, 'POST', '/c/api/presets', Object.assign({ Origin: own }, HC, J), JSON.stringify({ sure: true, name: 'wwiznet', url: WZ + '?xr=ok' }));
      const pb = await raw(port, 'POST', '/c/api/presets', Object.assign({ Origin: own }, HC, J), JSON.stringify({ sure: true, name: 'This app: test site', url: WZ }));
      // (EV look, console-lockdown sec-8: a built-in's name with a space before it, and a name with a right-to-left override: refused)
      const pb2 = await raw(port, 'POST', '/c/api/presets', Object.assign({ Origin: own }, HC, J), JSON.stringify({ sure: true, name: ' This app: event site ', url: WZ }));
      const pb3 = await raw(port, 'POST', '/c/api/presets', Object.assign({ Origin: own }, HC, J), JSON.stringify({ sure: true, name: 'ab\u202ecd', url: WZ }));
      const pb4 = await raw(port, 'POST', '/c/api/presets', Object.assign({ Origin: own }, HC, J), JSON.stringify({ sure: true, name: '  spaced  ', url: WZ }));
      const cj = JSON.parse(fs.readFileSync(CONSOLE_JSON, 'utf8'));
      ok(ps.status === 200 && JSON.parse(ps.body).presets.some((p) => p.name === 'wwiznet') && cj.presets.length === 2 && cj.presets[0].url === WZ + '?xr=ok' && cj.presets[1].name === 'spaced' && fs.readFileSync(CFG, 'utf8') === before && pb.status === 400 &&
        pb2.status === 400 && /built-in preset/.test(pb2.body) && pb3.status === 400 && /no control or direction marks/.test(pb3.body) && pb4.status === 200,
        'a preset saved in console.json (adb.json untouched), its name trimmed; a built-in name refused, with spaces round it too; a right-to-left override refused (sec-8)', [ps, pb, pb2, pb3, pb4].map((r) => r.status + ' ' + r.body.slice(0, 160)).join('\n'));
      // one console per computer
      const c2 = await fleet(['console', '--every', '2']).done;
      ok(c2.code === 1 && new RegExp('A console already runs on port ' + port + ' \\(pid \\d+, since \\d\\d:\\d\\d\\): use its window, or stop it with Ctrl\\+C there\\.').test(c2.out) && JSON.parse(fs.readFileSync(CONSOLE_LOCK, 'utf8')).port === port,
        'a second console refused (the lock: its port and pid), the first one\'s lock kept', c2.out);
      // Ctrl+C: the lock removed; the token in no line but the first
      c.ch.kill('SIGINT');
      await c.done;
      ok(c.code === 130 && !fs.existsSync(CONSOLE_LOCK) && /Stopping: the reading ends/.test(c.out) && c.out.split(c.token).length === 2,
        'Ctrl+C: the console stops, its lock removed; the token in its start line alone', c.out.slice(-600));
      c = null;
    } finally { if (dummy) dummy.kill(); if (dummy2) dummy2.kill(); if (c) { c.ch.kill('SIGINT'); await c.done; } await X.close(); }
  }

  if (want('console2')) {
    console.log('The console\'s page: open, Enter AR, a screenshot, mirror, one action at a time (fleet console, EV, SPEC 42.5)');
    const X = await fleetFix(), { fleet, fpages, readCfg } = X;
    let c = null, cx = null;
    try {
      X.named();
      await fpages.q2a.goto(WZ + '?t=late');   // (EV review: another site's page loaded before the console looks: watched since then, said)
      c = await consoleStart(fleet);
      cx = await browser.newContext({ viewport: { width: 1400, height: 900 } });
      const pg = await cx.newPage();
      const errs = [];
      pg.on('pageerror', (e) => errs.push(e.message));
      pg.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
      await pg.goto(c.addr);
      await pg.waitForFunction(() => document.querySelectorAll('#rows tr').length === 4 && [...document.querySelectorAll('#rows td.bat')].every((td) => td.textContent.trim()), null, { timeout: 30000 });
      const rowText = (n) => pg.evaluate((n) => { const tr = document.querySelector('#rows tr[data-name="' + n + '"]'); return tr ? [...tr.children].map((td) => td.textContent.trim()).join(' | ') : ''; }, n);
      const q3a = await rowText('q3a');
      ok(new URL(pg.url()).pathname === '/c/' && !pg.url().includes(c.token) && /87 %/.test(q3a) && /AR/.test(q3a) && /15 %/.test(await rowText('q2b')) && errs.length === 0,
        'the page: the token gone from the address bar, a row a headset with its battery and AR, no console error', q3a + '\n' + errs.join('\n'));
      // Open on one row: Cancel does nothing; Yes opens it in AR there alone
      const url0 = Object.fromEntries(Object.keys(fpages).map((n) => [n, fpages[n].url()]));
      await pg.selectOption('#preset', '\u0000typed');
      await pg.fill('#typed', WZ + '?xr=ok');
      await pg.click('#rows tr[data-name="q3a"] button[data-act="open"]');
      await pg.waitForSelector('#ask:not([hidden])');
      const askT = await pg.textContent('#askText');
      await pg.click('#askNo');
      await sleep(1500);
      const cancelled = fpages.q3a.url() === url0.q3a && /Cancelled: nothing was done/.test(await pg.textContent('#state'));
      await pg.click('#rows tr[data-name="q3a"] button[data-act="open"]');
      await pg.click('#askYes');
      let seenAr = false;
      for (let i = 0; i < 80 && !seenAr; i++) { await sleep(500); seenAr = fpages.q3a.url().startsWith(WZ) && /\| AR(as the page says)? \|/.test(await rowText('q3a')) && !/runs:/.test(await rowText('q3a')); }
      const pr = await fpages.q3a.evaluate(() => window.__presses || null).catch(() => null), h = (readCfg().held || {})['name:q3a'];
      ok(cancelled && /Open http:\/\/127\.0\.0\.1:\d+\/wz\/\?xr=ok on q3a, in AR\? Whoever wears it loses what they see now\./.test(askT) && seenAr && pr && pr.length >= 1 && pr[0].trusted &&
        ['q3b', 'q2a', 'q2b'].every((n) => fpages[n].url() === url0[n]) && h && h.by === 'laptop',
        'Open from a row: asked first (Cancel: nothing), then the address in AR on q3a alone (a trusted press, the row says AR, held from this computer)', askT + '\n' + (await rowText('q3a')) + '\n' + JSON.stringify(pr));
      // one action a headset at a time: two at once, the second refused naming the first
      const two = await pg.evaluate(async () => {
        const by = sessionStorage.getItem('fleetBy');
        const p = () => fetch('api/act', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ sure: true, by, names: ['q3b'], what: 'shot' }) }).then(async (r) => [r.status, await r.json()]);
        return Promise.all([p(), p()]);
      });
      const st = two.map((x) => x[0]).sort().join();
      const busy = two.find((x) => x[0] === 409);
      ok(st === '202,409' && busy && busy[1].busy[0].name === 'q3b' && busy[1].busy[0].what === 'Screenshot', 'two actions on q3b in the same moment: one started, the other 409 naming what runs', JSON.stringify(two));
      // the screenshot shown under the table
      await pg.waitForFunction(() => { const i = document.querySelector('#shots img'); return i && i.complete && i.naturalWidth > 0; }, null, { timeout: 30000 });
      const cap = await pg.textContent('#shots figcaption');
      ok(/q3b at \d\d:\d\d:\d\d \(may show the room\)/.test(cap), 'Screenshot: the picture shown under the table, with its time and that it may show the room', cap);
      // Enter AR from the bar on a page someone opened by hand (another origin)
      await fpages.q3b.goto(WZ + '?xr=ok&btn=View%20in%20AR');
      await pg.waitForFunction(() => !/runs:/.test(document.querySelector('#rows tr[data-name="q3b"]').textContent), null, { timeout: 30000 });
      const offBefore = await pg.$eval('button[data-sel][data-act="enter"]', (b) => [b.disabled, b.title]);
      await pg.check('#rows tr[data-name="q3b"] td.pick input');
      const offAfter = await pg.$eval('button[data-sel][data-act="enter"]', (b) => [b.disabled, b.title]);
      ok(offBefore[0] === true && offBefore[1] === 'Tick a headset first' && offAfter[0] === false && /Press the AR button/.test(offAfter[1]), "the bar's buttons off while nothing is ticked, on once one is (EV review)", JSON.stringify([offBefore, offAfter]));
      await pg.click('button[data-sel][data-act="enter"]');
      const askE = await pg.textContent('#askText');
      await pg.click('#askYes');
      let inAr = false;
      for (let i = 0; i < 80 && !inAr; i++) { await sleep(500); inAr = /\| ARas the page says \|/.test(await rowText('q3b')) && !/runs:/.test(await rowText('q3b')); }
      const pb = await fpages.q3b.evaluate(() => window.__presses || null).catch(() => null);
      ok(/Press the AR button on the page q3b shows now\?/.test(askE) && inAr && pb && pb.length === 1 && fpages.q3b.url().includes('btn=View'), 'Enter AR from the bar: the page left as it is, its button pressed, the row says AR, as another site\'s own claim (console-lockdown sec-11)', askE + '\n' + (await rowText('q3b')));
      // Mirror: the stand-in scrcpy's arguments and the ADB it was given
      await pg.click('#rows tr[data-name="q3a"] details.more summary');   // (EV look: Mirror under More)
      await pg.click('#rows tr[data-name="q3a"] button[data-act="mirror"]');
      await pg.click('#askYes');
      let ml = null;
      for (let i = 0; i < 40 && !ml; i++) { await sleep(500); try { ml = fs.readFileSync(path.join(RUN, 'scrcpy.log'), 'utf8').trim().split('\n').map((l) => JSON.parse(l)).find((x) => x.args.includes('q3a')); } catch {} }
      await pg.waitForFunction(() => /mirrored in a window of its own/.test(document.querySelector('#log').textContent), null, { timeout: 20000 }).catch(() => {});
      const logT = await pg.textContent('#log');
      ok(ml && ml.args.join(' ').includes('-s 192.168.1.31:5555 --window-title q3a --crop 2064:2208:0:0') && ml.ADB === path.resolve(ADB) && /q3a: mirrored in a window of its own/.test(logT) && /Open on q3a/.test(logT),
        'Mirror from a row: scrcpy with -s, the window title and the crop, ADB set to fleet\'s adb; the log panel shows each action\'s lines', JSON.stringify(ml) + '\n' + logT.slice(0, 800));
      // (EV review) another site's page loaded before the console looked: none, watched since then; once it loads again, none alone
      const xrCell = (n) => pg.evaluate((n) => document.querySelector('#rows tr[data-name="' + n + '"] td.xr').textContent, n);
      await pg.waitForFunction(() => /watched since/.test(document.querySelector('#rows tr[data-name="q2a"] td.xr').textContent), null, { timeout: 30000 }).catch(() => {});
      const late = await xrCell('q2a');
      await fpages.q2a.reload();
      await pg.waitForFunction(() => document.querySelector('#rows tr[data-name="q2a"] td.xr').textContent === 'none', null, { timeout: 30000 }).catch(() => {});
      const fresh = await xrCell('q2a');
      const lateTip = await pg.evaluate(() => document.querySelector('#rows tr[data-name="q2a"] td.xr').title);
      ok(/^nonewatched since \d\d:\d\d$/.test(late) && fresh === 'none', "a page loaded before the console looked: 'none, watched since hh:mm' (why in its tooltip); after it loads again with the console's hook: 'none'", late + ' / ' + fresh + ' / ' + lateTip);
      // (EV review) Reopen asks per headset as it will do it: in AR only the one in AR; a 2D page reopened in 2D, nothing pressed
      await pg.click('#rows tr[data-name="q3a"] details.more summary');
      await pg.click('#rows tr[data-name="q3a"] button[data-act="reopen"]');
      const askR = await pg.textContent('#askText');
      await pg.click('#askNo');
      await pg.click('#rows tr[data-name="q2a"] details.more summary');
      await pg.click('#rows tr[data-name="q2a"] button[data-act="reopen"]');
      const askR2 = await pg.textContent('#askText');
      await pg.click('#askYes');
      let reo = '';
      for (let i = 0; i < 80; i++) { await sleep(500); reo = await pg.textContent('#log'); if (/q2a: reopened in 2D/.test(reo) && !/runs:/.test(await rowText('q2a'))) break; }
      const pr2 = await fpages.q2a.evaluate(() => window.__presses || null).catch(() => null);
      ok(/q3a 127\.0\.0\.1:\d+\/wz\/, in AR \(it is in AR now\)/.test(askR) && /q2a 127\.0\.0\.1:\d+\/wz\/, not in AR \(it is not seen in AR now\)/.test(askR2) &&
        /q2a: reopened in 2D \(it was not seen in AR\)\./.test(reo) && /q2a: opened 127\.0\.0\.1:\d+\/wz\/ in Quest Browser\./.test(reo) && pr2 && pr2.length === 0 && fpages.q2a.url() === WZ + '?t=late',
        'Reopen: the question says per headset whether in AR (q3a in AR, q2a not); q2a reopened in 2D (Quest Browser closed and opened), nothing pressed', askR + '\n' + askR2 + '\n' + reo.slice(0, 900));
      // (EV look, hold-lock hold-3) a bench page whose address no longer says bench=on (the app rewrites its #): told by its own
      // bench phase, so Reopen reopens the bench page, held by no one
      await fpages.q3b.goto('about:blank'); await fpages.q3b.goto(X.FSITE + '#dev=on&bench=on'); await fpages.q3b.goto('about:blank'); await fpages.q3b.goto(X.FSITE + '#tutorial');
      await pg.waitForFunction(() => /\/fl\//.test(document.querySelector('#rows tr[data-name="q3b"] td.page').textContent) && !/runs:/.test(document.querySelector('#rows tr[data-name="q3b"]').textContent), null, { timeout: 30000 }).catch(() => {});
      await sleep(4500);   // (the row's line-up read once more, with its bench phase)
      await pg.click('#rows tr[data-name="q3b"] details.more summary');
      await pg.click('#rows tr[data-name="q3b"] button[data-act="reopen"]');
      const askR3 = await pg.textContent('#askText');
      await pg.click('#askYes');
      let reo3 = '';
      for (let i = 0; i < 80; i++) { await sleep(500); reo3 = await pg.textContent('#log'); if (/q3b: reopened as the bench page/.test(reo3) && !/runs:/.test(await rowText('q3b'))) break; }
      const h3b = (readCfg().held || {})['name:q3b'];
      ok(/q3b the bench page again/.test(askR3) && /q3b: reopened as the bench page\./.test(reo3) && fpages.q3b.url() === X.FSITE + '#dev=on&bench=on' && !h3b,
        'Reopen of a bench page whose address lost bench=on: told by its bench phase, the question says so, the bench address opened, no hold (hold-lock hold-3)', askR3 + '\n' + reo3.slice(0, 600) + '\n' + fpages.q3b.url() + ' ' + JSON.stringify(h3b));
      // (EV review) a headset that drops off: NOT REACHED where its page was, nothing it read before; a Screenshot on it FAILED, said in red
      X.setFleet({ down: [FL.q2b] });
      await pg.waitForFunction(() => /NOT REACHED/.test(document.querySelector('#rows tr[data-name="q2b"] td.page').textContent), null, { timeout: 30000 }).catch(() => {});
      const q2bRow = await rowText('q2b'), q2bStale = await pg.$eval('#rows tr[data-name="q2b"]', (tr) => tr.classList.contains('stale'));
      const q2bCells = await pg.$eval('#rows tr[data-name="q2b"]', (tr) => ['bat', 'awake', 'xr', 'room'].map((k) => tr.querySelector('td.' + k).textContent).join(''));
      await pg.click('#rows tr[data-name="q2b"] button[data-act="shot"]');
      await pg.click('#askYes');
      await pg.waitForFunction(() => !document.querySelector('#msg').hidden && /FAILED on q2b/.test(document.querySelector('#msg').textContent), null, { timeout: 30000 }).catch(() => {});
      const msgT = await pg.$eval('#msg', (m) => (m.hidden ? '' : m.textContent)), logF = await pg.textContent('#log');
      const stT = await pg.$eval('#state', (m) => [m.textContent, m.classList.contains('bad')]);
      X.setFleet({});
      ok(/NOT REACHED/.test(q2bRow) && q2bCells === '' && q2bStale && /^Screenshot FAILED on q2b: cannot be reached: it does not answer: is it switched on, awake and on the same Wi-Fi as this computer\? \(more under What was done\)\.$/.test(msgT) &&
        /Screenshot on q2b \(this window\) FAILED on q2b/.test(logF) &&
        /^\d\d:\d\d Screenshot FAILED on q2b: cannot be reached: it does not answer: is it switched on, awake and on the same Wi-Fi as this computer\?$/.test(stT[0]) && stT[1],
        'a headset not reached: NOT REACHED, greyed, no battery, AR or room from before; a Screenshot on it: FAILED in red and in the log, never done; the line beside the heading follows it to its end (FAILED, in red: review of the second fix round)', q2bRow + '\n' + msgT + '\n' + JSON.stringify(stT) + '\n' + logF.slice(0, 400));
      await pg.screenshot({ path: path.join(RUN, 'console.png') }).catch(() => {});   // (a picture of the page, for a look by eye)
      const errs2 = errs.filter((m) => !/status of 409/.test(m));   // (the 409 asked for above, which the browser logs)
      ok(errs2.length === 0 && c.out.split(c.token).length === 2, 'no console error in the page (but the 409 asked for); the token in the console\'s start line alone', errs2.join('\n'));
      c.ch.kill('SIGINT'); await c.done; c = null;
      await sleep(1600);   // (the stand-in window ends by itself)
    } finally { if (cx) await cx.close().catch(() => {}); if (c) { c.ch.kill('SIGINT'); await c.done; } await X.close(); }
  }

  if (want('rooms')) {
    console.log('Every headset into one shared room: fleet open --room, --defaults, the console\'s Room box and Room column (EV rooms, SPEC 42.1 and 42.5)');
    const X = await fleetFix(), { fpages, fleet, readCfg, FSITE } = X;
    let c = null, cx = null;
    try {
      X.named();
      const addrOf = (n) => fpages[n].evaluate(() => window.__addr).catch(() => '');
      const codeOf = (n) => fpages[n].evaluate(() => (HOST.collab ? HOST.collab.code : null)).catch(() => null);
      // refused before anything is done: another site, a code that is not three letters, --defaults alone, the bench page
      let n0 = adbLog().length;
      const bad = await Promise.all([fleet(['open', WZ, 'q3a', '--room', 'xyz']).done, fleet(['open', FSITE, 'q3a', '--room', 'XY1']).done,
        fleet(['open', FSITE, 'q3a', '--defaults']).done, fleet(['open', '--bench', 'q3a', '--room', 'XYZ']).done]);
      ok(bad.every((r) => r.code === 1) && /A room is for this app's addresses \([^)]*127\.0\.0\.1:\d+\/fl\/[^)]*\): 127\.0\.0\.1:\d+\/wz\/ is another site, whose rooms these tools do not know\. Nothing was opened\./.test(bad[0].out) &&
        /A room code is three letters, A to Z \(such as ABC\): "XY1" is not one\./.test(bad[1].out) && /--defaults goes with a room: --room XYZ/.test(bad[2].out) &&
        /--room and --defaults are not for the bench page: bench mode holds the address's room back\. Nothing was opened\./.test(bad[3].out) && adbCmds(n0).length === 0 && !readCfg().held,
        'open --room: another site, a code of three that is not letters, --defaults without a room, the bench page: refused before adb is asked anything, no hold', bad.map((r) => r.out).join('\n'));
      // every headset into room XYZ in AR, each one's settings back to the defaults: s=XYZ first in the #, the other words kept,
      // an older s= dropped, fresh and bench=off added; each in room XYZ, said in the table and the closing line
      let r = await fleet(['open', FSITE + '#dev=on&s=abc', 'all', '--room', 'xyz', '--defaults', '--ar', '--yes', '--stagger', '0']).done;
      const A = {}, K = {};
      for (const n of Object.keys(FL)) { A[n] = await addrOf(n); K[n] = await codeOf(n); }
      ok(r.code === 0 && Object.keys(FL).every((n) => A[n] === FSITE + '#s=XYZ&dev=on&fresh&bench=off' && K[n] === 'XYZ' && new RegExp('\\| ' + n + ' \\| in place \\| [^|]+\\| yes( \\(not seen\\))? \\| yes \\|').test(r.out)) &&
        /\| name \| opened \| page \| AR \| room XYZ \| note \|/.test(r.out) && /^In room XYZ: q2a, q2b, q3a, q3b\. Each ends on the address #s=XYZ \(and its relay, if one is named\): a reload stays in the room\.$/m.test(r.out),
        'open --room xyz --defaults all --ar: every address #s=XYZ first, dev=on kept, the old s=abc dropped, fresh and bench=off added; each in room XYZ and in AR, a room column, the closing line', r.out.slice(-2500) + '\n' + JSON.stringify(A));
      // (EV review of the second fix round: &fresh is read at every load, so once the join is seen it leaves the address: a reload
      // never resets again; the stand-in does not rewrite its address at the join as the app does, so this is fleet open's own)
      const HS = {};
      for (const n of Object.keys(FL)) HS[n] = await fpages[n].evaluate(() => location.hash).catch(() => '');
      ok(Object.keys(FL).every((n) => HS[n] === '#s=XYZ&dev=on&bench=off' && r.out.includes(n + ': its settings went back to the defaults as it joined; &fresh taken out of its address now, so a reload does not do it again.')),
        '--defaults: once each is seen in the room, &fresh is taken out of its address (a reload does not reset it again), said a line each (review of the second fix round)', JSON.stringify(HS) + '\n' + r.out.slice(0, 2500));
      // the relay has no such room (4004: the page leaves it): said, a room must exist first, nothing pressed, exit 4
      r = await fleet(['open', FSITE, 'q3a', '--room', 'nor', '--ar']).done;
      const pn = await fpages.q3a.evaluate(() => window.__press).catch(() => 'x');
      ok(r.code === 4 && /q3a: there is no room NOR on its relay \(the relay said no such room; the page left it\): a room must exist first\. Start it on one device \(Shared, Start a room\) and use its code, then open again\. Nothing pressed\./.test(r.out) &&
        pn === null && /\| q3a \| in place \| [^|]+\| NO \| NO \|/.test(r.out) && !/^In room/m.test(r.out),
        'a room the relay does not have: the page left it, said (a room must exist first), Enter AR not pressed, exit 4', r.out.slice(-900));
      // (EV review of the second fix round: a room asked for on a page that is not this app's (a redirect, another site's error
      // page): said at once, nothing pressed, not hidden behind a later 'no button saying AR')
      r = await fleet(['open', FSITE + '#noshell', 'q3a', '--room', 'XYZ', '--ar']).done;
      const pns = await fpages.q3a.evaluate(() => window.__press).catch(() => 'x');
      ok(r.code === 4 && /q3a: not this app's page \(127\.0\.0\.1:\d+\/fl\/ "fleet stand-in"\): no room joined, nothing pressed\. Look \(fleet shot q3a\)\./.test(r.out) && pns === null && !/no button saying AR/.test(r.out),
        "a room asked for on a page that is not this app's: said at once, nothing pressed, exit 4 (review of the second fix round)", r.out.slice(-900));
      // the relay's password asked for: its box may cover Enter AR; a page held in bench mode (an older release): its room held back
      r = await fleet(['open', FSITE + '#needpw', 'q3b', '--room', 'XYZ', '--ar']).done;
      const pw = await fpages.q3b.evaluate(() => window.__press).catch(() => 'x');
      await fpages.q2a.goto('about:blank'); await fpages.q2a.goto(FSITE + '#dev=on&bench=on'); await fpages.q2a.goto('about:blank');
      const rb = await fleet(['open', FSITE + '#oldrel', 'q2a', '--room', 'XYZ', '--ar']).done;
      await fpages.q2a.goto(FSITE + '#bench=off'); await fpages.q2a.evaluate(() => localStorage.removeItem('benchOn'));
      ok(r.code === 4 && /q3b: waits for the relay's password before it joins room XYZ: enter it once on the headset \(its box may cover Enter AR\): nothing pressed\./.test(r.out) && pw === null &&
        rb.code === 4 && /q2a: bench mode holds room XYZ back \(bench mode idle\): nothing pressed\. Open the app again from this computer\./.test(rb.out),
        "a page waiting for the relay's password, a page held in bench mode: each said before AR, nothing pressed, exit 4", r.out.slice(-600) + '\n' + rb.out.slice(-600));
      // the console: a room only with Open and this app's addresses, three letters; the defaults only with a room
      c = await consoleStart(fleet);
      const port = c.port, H0 = { Host: '127.0.0.1:' + port };
      const t0 = await raw(port, 'GET', '/c/' + c.token + '/', H0);
      const HC = Object.assign({ Cookie: String((t0.h['set-cookie'] || [])[0] || '').split(';')[0] }, H0), J = { 'Content-Type': 'application/json' }, own = 'http://127.0.0.1:' + port;
      const P = (b) => raw(port, 'POST', '/c/api/act', Object.assign({ Origin: own }, HC, J), JSON.stringify(Object.assign({ sure: true }, b)));
      const pr = await Promise.all([P({ names: ['q3a'], what: 'open', url: WZ, room: 'xyz' }), P({ names: ['q3a'], what: 'open', url: FSITE, room: 'x1z' }), P({ names: ['q3a'], what: 'shot', room: 'XYZ' }),
        P({ names: ['q3a'], what: 'open', url: FSITE, defaults: true }), P({ names: ['q3a'], what: 'open', url: FSITE, room: 'XYZ', defaults: 'yes' }), P({ names: ['q3a'], what: 'open', url: FSITE + '#dev=on&bench=on', room: 'XYZ' })]);
      const S0 = JSON.parse((await raw(port, 'GET', '/c/api/state', HC)).body);
      ok(pr.every((x) => x.status === 400) && /A room is for this app's addresses/.test(pr[0].body) && /three letters, A to Z/.test(pr[1].body) && /A room goes with Open/.test(pr[2].body) &&
        /goes with a room: type its three letters/.test(pr[3].body) && /defaults is true or false/.test(pr[4].body) && /not for the bench page/.test(pr[5].body) && Array.isArray(S0.apps) && S0.apps.includes(FSITE),
        "the console's API: a room for another site, a code not of letters, a room with Screenshot, the defaults alone or not true or false, a room on the bench page: 400 each; the state names this app's addresses", pr.map((x) => x.status + ' ' + x.body).join('\n'));
      // (EV review of the second fix round, hold-lock hold-12: an Open of a bench address, bench=1 or a bare bench too, is the bench
      // page as fleet open tells it: opened at the bench address, no hold, marked so in the terminal; Press with it refused)
      const pb1 = await P({ names: ['q2b'], what: 'open', url: FSITE + '#dev=on&bench=1', ar: true, press: 'Enter AR' });
      const pb2 = await P({ names: ['q2b'], what: 'open', url: FSITE + '#bench' });
      let EB = null;
      for (let i = 0; i < 80 && pb2.status === 202; i++) { const Sx = JSON.parse((await raw(port, 'GET', '/c/api/state', HC)).body); EB = Sx.log.find((e) => e.id === JSON.parse(pb2.body).id); if (EB && EB.done) break; await sleep(500); }
      const urlB = fpages.q2b.url(), hB = (readCfg().held || {})['name:q2b'];
      await fpages.q2b.goto(FSITE + '#bench=off'); await fpages.q2b.evaluate(() => localStorage.removeItem('benchOn'));
      ok(pb1.status === 400 && /Press is not for the bench page: in AR its own Enter is pressed/.test(pb1.body) && pb2.status === 202 && EB && EB.done && !EB.failed.length &&
        urlB === FSITE + '#dev=on&bench=on' && !hB && /Open 127\.0\.0\.1:\d+\/fl\/ \(the bench page\) on q2b \(from the console\)\./.test(c.out),
        "the console's Open of a bench address (a bare bench): the bench page opened at its own address, no hold, said as the bench page; with Press: 400 (review of the second fix round)", pb1.status + ' ' + pb1.body + '\n' + JSON.stringify(EB) + '\n' + urlB + ' ' + JSON.stringify(hB) + '\n' + c.out.slice(-600));
      // the page: the Room box only for this app's addresses; a bad code said before asking; the question names the room; both rows
      // in room QRS and lined up, said in the Room column
      cx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
      const pg = await cx.newPage();
      const errs = [];
      pg.on('pageerror', (e) => errs.push(e.message));
      pg.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
      await pg.goto(c.addr);
      await pg.waitForFunction(() => document.querySelectorAll('#rows tr').length === 4 && [...document.querySelectorAll('#rows td.bat')].every((td) => td.textContent.trim()), null, { timeout: 30000 });
      await pg.selectOption('#preset', '\u0000typed'); await pg.fill('#typed', WZ);
      const hidWz = await pg.$eval('#roomBox', (e) => e.hidden);
      await pg.selectOption('#preset', FSITE);
      const shownFl = await pg.$eval('#roomBox', (e) => !e.hidden);
      await pg.check('#rows tr[data-name="q3a"] td.pick input'); await pg.check('#rows tr[data-name="q3b"] td.pick input');
      await pg.fill('#room', 'ab1');
      await pg.click('button[data-sel][data-act="open"]');
      const m1 = await pg.$eval('#msg', (m) => (m.hidden ? '' : m.textContent)), asked1 = await pg.$eval('#ask', (e) => !e.hidden);
      await pg.fill('#room', 'qrs'); await pg.check('#defaults');
      await pg.click('button[data-sel][data-act="open"]');
      await pg.waitForSelector('#ask:not([hidden])');
      const askT = await pg.textContent('#askTitle'), askX = await pg.textContent('#askText');
      await pg.click('#askYes');
      const cell = (n) => pg.evaluate((n) => { const td = document.querySelector('#rows tr[data-name="' + n + '"] td.room'); return td ? [td.textContent, td.querySelector('span').className, td.title] : ['', '', '']; }, n);
      let rq = null;
      for (let i = 0; i < 80; i++) { await sleep(500); rq = [await cell('q3a'), await cell('q3b')]; if (rq.every((x) => x[0] === 'QRSlined up') && !/runs:/.test(await pg.textContent('#rows'))) break; }
      const aq = await addrOf('q3a');
      ok(hidWz && shownFl && /^A room is three letters, A to Z \(such as ABC\): nothing was opened\.$/.test(m1) && !asked1 && askT === 'Open on q3a, q3b (2 headsets), into room QRS?' &&
        /, into room QRS \(each one's settings back to the defaults once, as it joins; a reload later does not do it again\)\? Whoever wears them loses what they see now\. The room must be started already \(Start a room beside the Room box, or on one device: Shared, Start a room\)\./.test(askX) &&
        rq.every((x) => x[0] === 'QRSlined up' && x[1] === 'good' && /^In room QRS, as asked \(connected\)\. Lined up with the room\.$/.test(x[2])) && aq === FSITE + '#s=QRS&fresh&bench=off',
        "the page: the Room box for this app's address alone; ab1 refused before asking; the question names room QRS and the defaults; both rows QRS, lined up (green), the address #s=QRS&fresh",
        [hidWz, shownFl, m1, asked1, askT, askX, aq].join('\n') + '\n' + JSON.stringify(rq));
      // a room the relay does not have, from the page: NOT in NOR in red, why under it; the failure in red; Reopen goes back into it
      await pg.uncheck('#rows tr[data-name="q3b"] td.pick input');
      await pg.fill('#room', 'nor'); await pg.uncheck('#defaults');
      await pg.click('button[data-sel][data-act="open"]');
      await pg.click('#askYes');
      let nr = null;
      for (let i = 0; i < 80; i++) { await sleep(500); nr = await cell('q3a'); if (nr[0] === 'NOT in NORno such room' && !/runs:/.test(await pg.textContent('#rows tr[data-name="q3a"]'))) break; }
      await pg.waitForFunction(() => !document.querySelector('#msg').hidden && /FAILED on q3a/.test(document.querySelector('#msg').textContent), null, { timeout: 30000 }).catch(() => {});
      const m2 = await pg.$eval('#msg', (m) => (m.hidden ? '' : m.textContent));
      await pg.click('#rows tr[data-name="q3b"] details.more summary');
      await pg.click('#rows tr[data-name="q3b"] button[data-act="reopen"]');
      const askR = await pg.textContent('#askText');
      await pg.click('#askNo');
      ok(nr && nr[0] === 'NOT in NORno such room' && nr[1] === 'bad' && /its relay has no such room\)\. A room must be started first/.test(nr[2]) && /^Open FAILED on q3a: there is no room NOR on its relay/.test(m2) && /q3b 127\.0\.0\.1:\d+\/fl\/, in AR \(it is in AR now\), into room QRS/.test(askR),
        'a room the relay does not have, from the page: NOT in NOR (red), no such room under it, the failure in red; Reopen\'s question names the room asked for', JSON.stringify(nr) + '\n' + m2 + '\n' + askR);
      await pg.screenshot({ path: path.join(RUN, 'console-rooms.png') }).catch(() => {});
      ok(errs.length === 0, 'no console error in the page', errs.join('\n'));
      c.ch.kill('SIGINT'); await c.done; c = null;
    } finally { if (cx) await cx.close().catch(() => {}); if (c) { c.ch.kill('SIGINT'); await c.done; } await X.close(); }
  }

  if (want('cfglock')) {
    console.log("adb.json's lock: several writers at once, a lock left by a writer that died, one that never comes free (EV review, SPEC 42.2)");
    // (a writer in a process of its own: cfgUpdate on keys of its own, or fleet's saveHeld; its result as JSON on its last line)
    const CHILD = "const id = process.env.ID, n = +process.env.N; let wrote = 0; const bad = []; let say = '';" +
      "if (process.env.HOLD) { const { saveHeld } = await import(process.env.FLEET_URL); for (let i = 0; i < n; i++) { try { saveHeld({ name: 'n' + id, rec: { serial: 'S' + id + '-' + i } }, { at: Date.now(), by: 'laptop', url: '' }); wrote++; } catch (e) { bad.push(e.message); } } }" +
      "else { const { cfgUpdate, cfgSay } = await import(process.env.ADB_URL); for (let i = 0; i < n; i++) { const r = cfgUpdate((raw) => { raw['k' + id + '_' + i] = i; }); if (r.wrote) wrote++; else { bad.push(r.bad); say = cfgSay(r.bad); } } }" +
      "console.log(JSON.stringify({ wrote, bad, say }));";
    const child = (env) => new Promise((res) => {
      const ch = spawn(process.execPath, ['--input-type=module', '-e', CHILD], { env: Object.assign({}, process.env, CENV, { ADB_URL: pathToFileURL(HELPER).href, FLEET_URL: pathToFileURL(path.join(HERE, 'fleet.mjs')).href }, env), stdio: ['ignore', 'pipe', 'pipe'] });
      let out = '', err = '';
      ch.stdout.on('data', (d) => { out += d; }); ch.stderr.on('data', (d) => { err += d; });
      const t0 = Date.now();
      ch.on('exit', (code) => { let j = null; try { j = JSON.parse(out.trim().split('\n').pop()); } catch {} res({ code, j, err, ms: Date.now() - t0 }); });
    });
    const LOCKF = CFG + '.lock', dir = path.dirname(CFG), keep = fs.existsSync(CFG) ? fs.readFileSync(CFG) : null;
    const readC = () => { try { return JSON.parse(fs.readFileSync(CFG, 'utf8')); } catch { return {}; } };
    const asides = () => fs.readdirSync(dir).filter((f) => f.startsWith(path.basename(CFG) + '.'));
    try {
      fs.mkdirSync(dir, { recursive: true });
      fs.writeFileSync(CFG, JSON.stringify({ fleet: { q3a: { addr: '192.168.1.31:5555', serial: FL.q3a, model: 'Quest 3', how: 'tcpip', at: '2026-12-08T10:00:00.000Z' } } }));
      // nine processes at once: six on keys of their own (30 each), three writing laptop holds (20 each): nothing lost
      const R = await Promise.all([...[1, 2, 3, 4, 5, 6].map((i) => child({ ID: String(i), N: '30' })), ...[7, 8, 9].map((i) => child({ ID: String(i), N: '20', HOLD: '1' }))]);
      let c = readC();
      const lostK = [];
      for (let i = 1; i <= 6; i++) for (let k = 0; k < 30; k++) if (c['k' + i + '_' + k] !== k) lostK.push(i + '_' + k);
      for (let i = 7; i <= 9; i++) { if (!(c.held || {})['name:n' + i]) lostK.push('name:n' + i); for (let k = 0; k < 20; k++) if (!(c.held || {})['hw:S' + i + '-' + k]) lostK.push('hw:S' + i + '-' + k); }
      ok(R.every((r) => r.code === 0 && r.j && r.j.bad.length === 0) && R.slice(0, 6).every((r) => r.j.wrote === 30) && R.slice(6).every((r) => r.j.wrote === 20) && lostK.length === 0 && c.fleet && c.fleet.q3a &&
        !fs.existsSync(LOCKF) && !asides().some((f) => /\.lock|\.tmp-/.test(f)),
        'nine writers at once (six on their own keys, three writing holds through saveHeld): all 240 changes kept, the fleet kept, no lock left', 'lost ' + lostK.slice(0, 20).join(',') + ' of ' + lostK.length + '\n' + R.map((r) => JSON.stringify(r.j) + r.err.slice(0, 200)).join('\n') + '\n' + asides().join(','));
      // a lock left by a writer that died (its words, and an older build's empty one), 30 s old: taken over at once, by two writers at once too
      for (const words of ['12345 deadwriter', '']) {
        fs.writeFileSync(LOCKF, words);
        const old = (Date.now() - 30000) / 1000;
        fs.utimesSync(LOCKF, old, old);
        const R2 = await Promise.all([child({ ID: 'a' + words.length, N: '5' }), child({ ID: 'b' + words.length, N: '5' })]);
        c = readC();
        ok(R2.every((r) => r.code === 0 && r.j && r.j.wrote === 5 && r.j.bad.length === 0 && r.ms < 4000) && [0, 1, 2, 3, 4].every((k) => c['ka' + words.length + '_' + k] === k && c['kb' + words.length + '_' + k] === k) &&
          !fs.existsSync(LOCKF) && !asides().some((f) => /\.lock/.test(f)),
          'a lock left by a dead writer 30 s ago (' + (words ? 'its words in it' : 'an older build\'s, empty') + '): taken over at once by two writers at once, both writes kept, nothing left behind', R2.map((r) => JSON.stringify(r.j) + ' ' + r.ms + ' ms').join('\n') + '\n' + asides().join(','));
      }
      // a lock that stays fresh (another writer, kept alive): nothing written after 6 s, said, never gone around
      fs.writeFileSync(LOCKF, '54321 alive');
      const touch = setInterval(() => { try { const t = Date.now() / 1000; fs.utimesSync(LOCKF, t, t); } catch {} }, 300);
      const before = fs.readFileSync(CFG, 'utf8');
      const R3 = await child({ ID: 'z', N: '1' });
      clearInterval(touch);
      const after = fs.readFileSync(CFG, 'utf8'), stood = fs.existsSync(LOCKF) && fs.readFileSync(LOCKF, 'utf8') === '54321 alive';
      fs.rmSync(LOCKF, { force: true });   // (the test's own stand-in lock)
      ok(R3.code === 0 && R3.j && R3.j.wrote === 0 && R3.j.bad.join() === 'locked' && R3.ms >= 5500 && after === before && stood &&
        R3.j.say === 'stayed locked by another of these tools for 6 s (adb.json.lock)',
        'a lock kept fresh by another writer: after 6 s nothing written (the file as it was, the other\'s lock untouched), the reason in words', JSON.stringify(R3.j) + ' ' + R3.ms + ' ms');
      // (EV review of the second fix round: the console's lock in a folder that takes no hard link (FAT or exFAT, some synced
      // folders): created whole in place instead; a stale one there (a console that died) put aside and taken too)
      const LCHILD = "const fs = (await import('node:fs')).default; fs.linkSync = () => { const e = new Error('EPERM: operation not permitted, link'); e.code = 'EPERM'; throw e; };" +
        "const { lockTake, lockDrop } = await import(process.env.CON_URL); const f = process.env.LOCKP; let r = '', at = null;" +
        "try { await lockTake(+process.env.PORTN); r = 'took'; at = JSON.parse(fs.readFileSync(f, 'utf8')); } catch (e) { r = e.message; }" +
        "const left = fs.readdirSync(process.env.DIRP).filter((x) => x.startsWith('console.lock.'));" +
        "lockDrop(); console.log(JSON.stringify({ r, at, left, gone: !fs.existsSync(f), pid: process.pid }));";
      const lchild = (port) => new Promise((res) => {
        const ch = spawn(process.execPath, ['--input-type=module', '-e', LCHILD], { env: Object.assign({}, process.env, CENV, { CON_URL: pathToFileURL(path.join(HERE, 'console.mjs')).href, LOCKP: CONSOLE_LOCK, DIRP: dir, PORTN: String(port) }), stdio: ['ignore', 'pipe', 'pipe'] });
        let out = '', err = '';
        ch.stdout.on('data', (d) => { out += d; }); ch.stderr.on('data', (d) => { err += d; });
        ch.on('exit', (code) => { let j = null; try { j = JSON.parse(out.trim().split('\n').pop()); } catch {} res({ code, j, err }); });
      });
      const L1 = await lchild(41001);
      const dead = spawn(process.execPath, ['-e', ''], { stdio: 'ignore' });
      await new Promise((r) => dead.once('exit', r));
      fs.writeFileSync(CONSOLE_LOCK, JSON.stringify({ pid: dead.pid, port: 1, at: new Date(Date.now() - 60000).toISOString() }));
      const L2 = await lchild(41002);
      ok(L1.code === 0 && L1.j && L1.j.r === 'took' && L1.j.at && L1.j.at.port === 41001 && L1.j.at.pid === L1.j.pid && L1.j.left.length === 0 && L1.j.gone &&
        L2.code === 0 && L2.j && L2.j.r === 'took' && L2.j.at && L2.j.at.port === 41002 && L2.j.left.length === 0 && L2.j.gone && !fs.existsSync(CONSOLE_LOCK),
        "the console's lock where no hard link can be made: taken whole in place (its port and pid), a dead console's lock there put aside and taken, nothing left behind (review of the second fix round)", JSON.stringify([L1, L2]));
    } finally { if (keep) fs.writeFileSync(CFG, keep); else fs.rmSync(CFG, { force: true }); }
  }

  if (want('arfind')) {
    console.log('Which button fleet open presses for AR, and which never (EV look, ar-press, SPEC 42.1)');
    const pg = await browser.newPage({ viewport: { width: 800, height: 600 } });
    try {
      await pg.goto(WZ + '?none=1');
      const wzo = new URL(WZ).origin;
      // (a body of buttons, then FIND_AR as fleet open evaluates it; o as fleet open sends it)
      const find = async (html, o = {}, after) => {
        await pg.evaluate((h) => { document.body.innerHTML = h; for (const e of document.querySelectorAll('[data-shadow]')) { const r = e.attachShadow({ mode: 'open' }); r.innerHTML = e.getAttribute('data-shadow'); } }, html);
        if (after) await pg.evaluate(after);
        return JSON.parse(await pg.evaluate(findArExpr(o)));
      };
      const B = (w, a = '') => '<button ' + a + ' style="display:block;margin:12px;width:220px;height:48px">' + w + '</button>';
      let f = await find('<a href="/ar-viewer">' + B('Enter AR') + '</a><a href="/x"><div role="button" style="display:block;width:200px;height:40px">Start AR</div></a>');
      const fp = await find('<a href="/ar-viewer">' + B('Enter AR') + '</a>', { press: 'Enter AR' });
      ok(f.how === '' && f.others.join() === 'Enter AR (a link),Start AR (a link)' && fp.how === '' && fp.link === wzo + '/ar-viewer',
        'a button or a role=button inside a link is a link: never pressed without --press, and with it said as a link to another page (ar-press pw-1)', JSON.stringify([f, fp]));
      const fl = await find('<nav>' + B('EN') + B('DE') + B('AR') + '</nav>'), fc = await find('<div class="lang-switch">' + B('AR') + '</div>'), fa = await find(B('AR', 'lang="ar"'));
      const fb = await find(B('AR')), fw = await find(B('ar'));
      ok(fl.how === '' && fl.others.join() === 'AR (a language switch)' && fc.how === '' && fa.how === '' && fb.how === 'words' && fb.text === 'AR' && fw.how === '',
        'a bare AR beside EN and DE, in a language switcher or with lang: a language switch, not pressed; a bare AR alone: pressed; a bare lower-case ar: not (ar-press pw-2)', JSON.stringify([fl, fc, fa, fb.how, fw.how]));
      const s1 = await find(B('AR View')), s2 = await find(B('Learn about AR') + B('Show in AR')), s3 = await find(B('See it in AR') + B('AR View')), s4 = await find(B('Enter MR'));
      const s5 = await find(B('AR off')), s6 = await find(B('AR glasses shop')), s7 = await find(B('Enter immersive AR'));
      ok(s1.how === 'words' && s1.text === 'AR View' && s2.how === 'words' && s2.text === 'Show in AR' && s3.how === '' && s4.how === 'words' && s5.how === '' && s6.how === '' && s7.how === 'words',
        "the owner's 'any button saying AR': AR View, Show in AR (beside Learn about AR), Enter MR, Enter immersive AR pressed; two such buttons, AR off, AR glasses shop: none (owners-day ow-5)", JSON.stringify([s1, s2, s3, s4, s5, s6, s7].map((x) => x.how + ':' + x.text)));
      const p1 = await find('<a href="/ar" style="display:block">AR</a>' + B('AR'), { press: 'AR' }), p2 = await find(B('AR tutorial'), { press: 'AR' }), p3 = await find(B('AR experience'), { press: 'AR' });
      ok(p1.how === 'press' && p1.tag === 'button' && !p1.link && p2.how === '' && p3.how === 'press',
        '--press AR: the button before a link with the same words; AR tutorial (a help word after the words) never, AR experience yes (ar-press pw-4)', JSON.stringify([p1, p2, p3]));
      // (EV review of the second fix round: a button that takes something away or turns it off is never an AR start, even as the
      // only button saying AR; a link whose words equal --press never wins over a button that leads with them)
      const nope = [];
      for (const w of ['Remove AR', 'Cancel AR', 'Hide AR', 'Reset AR', 'Dismiss AR', 'Delete AR model', 'Share AR', 'Download AR']) nope.push(w + ':' + (await find(B(w))).how);
      const p4 = await find('<a href="/x" style="display:block">AR</a>' + B('AR experience'), { press: 'AR' }), p5 = await find(B('AR reset'), { press: 'AR' });
      const k1 = await find(B('AR View'));
      ok(nope.every((x) => /:$/.test(x)) && p4.how === 'press' && p4.tag === 'button' && p4.text === 'AR experience' && !p4.link && p5.how === '' && k1.how === 'words',
        "lone Remove, Cancel, Hide, Reset, Dismiss, Delete, Share, Download AR: never pressed (AR View still is); --press AR: a button AR experience before a link AR, AR reset never (review of the second fix round)", JSON.stringify([nope, p4, p5.how, k1.how]));
      const h = [await find('<div style="opacity:0.03">' + B('Enter AR') + '</div>'), await find(B('Enter AR', 'aria-disabled="true"')), await find('<div inert>' + B('Enter AR') + '</div>'), await find('<div aria-hidden="true">' + B('Enter AR') + '</div>'),
        await find('<fieldset disabled>' + B('Enter AR') + '</fieldset>')];
      ok(h.every((x) => x.how === ''), 'a button in a faded-out box, aria-disabled, inert, aria-hidden or in a disabled fieldset: not shown, never pressed (ar-press pw-5)', JSON.stringify(h));
      const w1 = await find('<div id="wrap" style="display:block;width:240px;height:60px;cursor:pointer">' + B('Enter AR', 'style="pointer-events:none;width:200px;height:40px"') + '</div>');
      const w2 = await find(B('Enter AR', 'style="pointer-events:none;display:block;width:200px;height:40px"'));
      await find(B('Enter AR'));
      const before = JSON.parse(await pg.evaluate(findArExpr({ check: { left: 12, top: 12 } })));
      await pg.evaluate(() => { const c = document.createElement('div'); c.style.cssText = 'position:fixed;left:0;top:0;width:100%;height:120px;background:#eee;z-index:9'; c.textContent = 'Cookies'; document.body.appendChild(c); });
      const r1 = JSON.parse(await pg.evaluate(findArExpr({ check: { left: 12, top: 12 } })));
      ok(w1.how === 'words' && w1.covered === '' && /the page itself/.test(w2.covered) && before.covered === '' && !before.moved && /div "Cookies"/.test(r1.covered),
        'a button that lets the press through to its own wrapper: pressed; to the page itself: said; the check just before the press sees a banner that came over it (ar-press pw-6)', JSON.stringify([w1.covered, w2.covered, before, r1]));
      const d1 = await find('<div data-shadow="' + B('Enter AR').replace(/"/g, '&quot;') + '"></div>'), d2 = await find('<iframe src="/elsewhere/?x=1" style="width:300px;height:200px"></iframe>');
      ok(d1.how === 'words' && d1.text === 'Enter AR' && d1.covered === '' && d2.how === '' && d2.frames.join() === wzo + '/elsewhere/',
        'a button in an open shadow root: found, its hit test through the shadow root; a frame: its address said (origin and path), its buttons not looked at (ar-press pw-7)', JSON.stringify([d1, d2]));
      const LAB = 'https://stories.lab.lbi-netmed.com/', MAIN = 'https://stories.lbi-netmed.com/';
      const bw = [benchWord('#bench=1'), benchWord('#bench'), benchWord('#dev=on&bench=on'), benchWord('#dev=on&bench=off'), benchWord('#dev=on'), benchWord('')];
      const ba = [isBenchAddr(LAB + '#bench=1'), isBenchAddr(LAB + '#dev=on&bench'), isBenchAddr(LAB + '#bench=on'), isBenchAddr(LAB + '#bench=off'), isBenchAddr(LAB + '#dev=on'), isBenchAddr('https://x.example/#bench=on')];
      const bo = [benchOff(LAB + '#dev=on&bench=1'), benchOff(LAB + '#bench'), benchOff(LAB + '#dev=on'), benchOff(LAB + '#bench=off'), benchOff(MAIN + '#bench=on'), benchOff('https://x.example/#a')];
      ok(bw.join() === 'on,on,on,off,,' && ba.join() === 'true,true,true,false,false,false' &&
        bo.join(' ') === [LAB + '#dev=on&bench=off', LAB + '#bench=off', LAB + '#dev=on&bench=off', LAB + '#bench=off', MAIN + '#bench=on', 'https://x.example/#a'].join(' '),
        'the bench words as the page reads them: bench=1 and a bare bench turn bench mode on as bench=on does (the bench page); opened as the app, each becomes bench=off; the event site and other sites untouched (review of the second fix round)', JSON.stringify([bw, ba, bo]));
      ok(clean('a\u001b]52;c;aGk=\u0007b‮') === 'a?]52;c;aGk=?b?' && /control character/.test((() => { try { checkUrl('https://x.example/a\u0000b'); return ''; } catch (e) { return e.message; } })()) &&
        checkUrl("https://x.example/john's-net#node$12").host === 'x.example',
        "a page's words cleaned of escape and bidi controls before a line; an address with a NUL refused, one with ' and $ taken (console-lockdown sec-2, sec-3, sec-12)");
    } finally { await pg.close().catch(() => {}); }
  }

  if (want('tty')) {
    console.log("fleet setup's questions at a real terminal: no history, nothing typed ahead shown, a stray Enter dropped, Ctrl+C (EV look, SPEC 42.9)");
    // (a pty from script(1), Linux only: the questions of lineIn as fleet setup asks them, the keys typed as a person would)
    if (process.platform !== 'linux' || !fs.existsSync('/usr/bin/script')) console.log('  (skipped: needs Linux and script(1) for a pty)');
    else {
      const KID = path.join(RUN, 'tty-kid.mjs');
      fs.writeFileSync(KID, "const { lineIn } = await import(process.env.FLEET_URL);\nconst w = (ms) => new Promise((r) => setTimeout(r, ms));\n" +
        "const IN = lineIn(() => { process.stdout.write('[INT]\\n'); process.exit(130); });\n" +
        "const a = await IN.next('Name? '); process.stdout.write('[A=' + JSON.stringify(a) + ']\\n'); process.stdout.write('[GAP]\\n'); await w(1500);\n" +
        "const p = await IN.next('Password (not shown): ', { hidden: true }); process.stdout.write('[P=' + (p == null ? 'null' : p.length) + ']\\n');\n" +
        "const b = await IN.next('Again? '); process.stdout.write('[B=' + JSON.stringify(b) + ']\\n'); process.stdout.write('[GAP2]\\n'); await w(1500);\n" +
        "const c = await IN.next('Last? '); process.stdout.write('[C=' + JSON.stringify(c) + ']\\n'); IN.close(); process.exit(0);\n");
      const pty = (steps) => new Promise((res) => {
        const ch = spawn('script', ['-qfec', process.execPath + ' ' + KID, '/dev/null'], { env: Object.assign({}, process.env, { FLEET_URL: pathToFileURL(path.join(HERE, 'fleet.mjs')).href, TERM: 'dumb' }), stdio: ['pipe', 'pipe', 'pipe'] });
        let out = '', i = 0;
        const go = () => { while (i < steps.length && out.includes(steps[i][0])) { const k = steps[i][1]; i++; setTimeout(() => { try { ch.stdin.write(k); } catch {} }, 150); } };
        ch.stdout.on('data', (d) => { out += d; go(); });
        const t = setTimeout(() => { try { ch.stdin.end(); } catch {} }, 20000);
        ch.on('exit', (code) => { clearTimeout(t); res({ code, out }); });
      });
      const SEC = 'dummy-hidden-9Z';
      let r = await pty([['Name? ', 'q3a\r'], ['[GAP]', SEC.slice(0, 6)], ['Password (not shown): ', SEC.slice(6) + '\r'], ['Again? ', '\x1b[A\x1b[A\r'], ['[GAP2]', 'stray-line\r'], ['Last? ', 'z\r']]);
      ok(r.code === 0 && /\[A="q3a"\]/.test(r.out) && r.out.includes('[P=' + SEC.length + ']') && /\[B=""\]/.test(r.out) && /\[C="z"\]/.test(r.out) && !r.out.includes('dummy') && !r.out.includes('hidden-9Z') && !r.out.includes('stray'),
        'at a terminal: the password typed partly ahead of its question never shown, the Up arrow brings nothing back (no history), a line typed while nothing is asked dropped and never echoed (wifi-password pw-1, pw-6, owners-day ow-12)', JSON.stringify(r.out));
      r = await pty([['Name? ', 'q3a\r'], ['Password (not shown): ', 'abc\x03']]);
      ok(r.code === 130 && /Password \(not shown\): \r?\n\[INT\]/.test(r.out) && !r.out.includes('abc'),
        'Ctrl+C at the hidden question: its line ended before the next words, nothing typed shown (pw-7)', JSON.stringify(r.out));
    }
  }

  if (want('relaypw')) {
    console.log("The relay's password given from this computer (fleet password, EV, SPEC 42.11)");
    const X = await fleetFix({ own: true }), { fleet, setFleet, fpages } = X;
    const PW = PWR.pw, WRONG = 'relay-wrong-' + crypto.randomBytes(9).toString('hex');
    // (EV review of fleet password, finding 6: the relay's second password, from its change on, holds quotes, a backslash, a dollar,
    // a space, a per cent sign and an accented letter, so the secrecy proof looks for its escaped forms too)
    const PW2 = 'r\'el"ay \\pw$ 50%-café-' + crypto.randomBytes(4).toString('hex');
    const sha = (p) => crypto.createHash('sha256').update(p).digest('hex'), SHA = [PW, PW2].map(sha).join(','), SEEN = path.join(RUN, 'secret-seen.log');
    const HSITE = BASE + '/pwh/', NSITE = BASE + '/pwn/', PSITE = PWB + '/';
    const env = (pw) => Object.assign({ SHIM_SECRET_SHA: SHA }, pw == null ? {} : { FLEET_RELAY_PASSWORD: pw });
    // (every address each headset's page was given, kept for the secrecy proof)
    const urls = [];
    for (const n of Object.keys(fpages)) fpages[n].on('framenavigated', (f) => { if (f === fpages[n].mainFrame()) urls.push(f.url()); });
    const kept = (n, o = PWB) => fpages[n].evaluate((x) => { try { return (JSON.parse(localStorage.getItem('relayTokens') || '{}'))[x] || ''; } catch { return ''; } }, o).catch(() => '');
    const relayIn = (n) => fpages[n].evaluate(() => localStorage.getItem('collabRelay') || '').catch(() => '');
    const at = (n) => fpages[n].url();
    const logFrom = (i) => PWR.log.slice(i);
    // (EV review of fleet password: the adb commands that reach a page, DevTools' forward, a page opened, the browser's sockets
    // read; reaching a headset (devices, connect, its serial number) touches no page)
    const touched = (L) => L.filter((l) => /\bforward\b|\bam start\b|\/proc\/net\/unix/.test(l));
    // (the secrecy proof's page side: every console message and page error of the stand-in headsets' pages, and the files new in
    // this computer's temporary folder during the round)
    const pageLog = [], tmp0 = new Set(fs.readdirSync(os.tmpdir()));
    for (const n of Object.keys(fpages)) { fpages[n].on('console', (m) => pageLog.push(m.text())); fpages[n].on('pageerror', (e) => pageLog.push(String(e && e.message))); }
    // (whether each field holds anything, never what: 'home,pass,dialog hidden')
    const fieldsOf = (n) => fpages[n].evaluate(() => [!!document.getElementById('shHome').value, !!document.getElementById('shPass').value, document.getElementById('shared').hidden].join()).catch(() => '?');
    let RPW = PW;   // (the relay's password now: PW, then PW2 once it changes)
    try {
      X.named();
      // (the probe itself: the stand-in adb notes the password when it is in its environment, so its silence below means something)
      const PROBE = path.join(RUN, 'probe');
      fs.mkdirSync(PROBE, { recursive: true });
      try { execFileSync(process.execPath, [SHIM, 'version', PW2], { env: Object.assign({}, process.env, { SHIM_DIR: PROBE, SHIM_SECRET_SHA: SHA, FLEET_RELAY_PASSWORD: PW }) }); } catch {}
      const probe = fs.existsSync(path.join(PROBE, 'secret-seen.log')) ? fs.readFileSync(path.join(PROBE, 'secret-seen.log'), 'utf8') : '';
      ok(/env:FLEET_RELAY_PASSWORD/.test(probe) && /arg:1/.test(probe) && !probe.includes(PW) && !probe.includes('caf'), 'the stand-in adb sees either password in its environment or an argument when it is there (the probe of the secrecy proof), and notes only the name or the place', probe);
      // a wrong word: stopped at this computer's own check, before any headset (no adb command at all, no page asked)
      let n0 = adbLog().length, l0 = PWR.log.length;
      let r = await fleet(['password', 'q3a', 'q3b', '--site', HSITE, '--relay', PWB, '--yes'], env(WRONG)).done;
      const lw = logFrom(l0);
      ok(r.code === 1 && /says this is not its password \(checked from this computer\): no headset was touched/.test(r.out) && adbCmds(n0).length > 0 && touched(adbCmds(n0)).length === 0 &&
        lw.length === 2 && lw.every((x) => !x.page) && lw[0].how === 'none' && lw[1].how === 'wrong' && !r.out.includes(WRONG),
        'a wrong word: the headsets reached first (adb only), then one check from this computer (first with none, which never counts, then the word: one wrong try), stopped there; no page touched (no DevTools forward, nothing opened)', r.out + '\n' + JSON.stringify(lw) + '\n' + adbCmds(n0).join('\n'));
      // no password where the typing could show: never read from a pipe; an empty one; --relay with a password or a query refused
      n0 = adbLog().length;
      const rT = await fleet(['password', 'q3a', '--site', HSITE, '--relay', PWB], env(null), 30000, PW + '\n').done;
      const rE = await fleet(['password', 'q3a', '--site', HSITE, '--relay', PWB], env('   ')).done;
      const rQ = await fleet(['password', 'q3a', '--site', HSITE, '--relay', PWB + '/?token=abcd'], env(PW)).done;
      ok(rT.code === 1 && /never read from an input that is not a terminal/.test(rT.out) && /FLEET_RELAY_PASSWORD/.test(rT.out) && /Read-Host -MaskInput/.test(rT.out) && /read -rs/.test(rT.out) &&
        rE.code === 1 && /No password: nothing was done/.test(rE.out) && rQ.code === 1 && /--relay takes the relay's address alone/.test(rQ.out) && adbCmds(n0).length === 0,
        'the password never read from a pipe (the way through FLEET_RELAY_PASSWORD said for PowerShell and bash), an empty one refused, --relay with a ? refused; adb never asked', rT.out + '\n' + rE.out + '\n' + rQ.out);
      // over Wi-Fi: said once and asked; no stops it before any page changes
      const was3a = at('q3a');
      r = await fleet(['password', 'q3a', '--site', HSITE, '--relay', PWB], env(PW), 60000, 'n\n').done;
      ok(r.code === 1 && /adb over Wi-Fi is not encrypted \(adb tcpip\): the password crosses this network in the clear on its way to q3a\. Safer: on the cable/.test(r.out) &&
        (r.out.match(/not encrypted/g) || []).length === 1 && /Give the relay's password to q3a \(over Wi-Fi: q3a\)\?/.test(r.out) && /Nothing was given\./.test(r.out) && at('q3a') === was3a && !(await kept('q3a')),
        'over Wi-Fi: the line said once, asked first; answered no: nothing opened or given', r.out);
      // yes: the event site's way, the relay it offers (#shHome, homeTry): kept and accepted, the relay in use, held, the page in 2D
      l0 = PWR.log.length;
      r = await fleet(['password', 'q3a', '--site', HSITE, '--relay', PWB], env(PW), 60000, 'y\n').done;
      const ok3a = await kept('q3a'), h3a = (X.readCfg().held || {})['name:q3a'];
      ok(r.code === 0 && ok3a === PW && (await relayIn('q3a')) === PWB && /q3a: the password typed into the page's Shared dialog \(the relay it offers, 127\.0\.0\.1:\d+\)/.test(r.out) &&
        /q3a: kept and accepted: the page checked it on 127\.0\.0\.1:\d+ and uses that relay now\./.test(r.out) && /\| q3a \| kept and accepted \| yes \|/.test(r.out) &&
        at('q3a').startsWith(HSITE) && !(await fpages.q3a.evaluate(() => HOST.session)) && h3a && h3a.by === 'laptop' && /Held from this computer: q3a/.test(r.out) &&
        (await fieldsOf('q3a')) === 'false,false,true' &&
        logFrom(l0).filter((x) => x.page && x.how === 'right').length === 1,
        'yes: the site opened in place in 2D (held from this computer), the offered relay\'s field and Enter: kept and accepted on q3a, the page uses that relay; both fields empty, the dialog closed again', r.out);
      // --check: kept or not, never the word; a headset with no page of the site says so (nothing opened)
      r = await fleet(['password', 'q3a', 'q3b', '--site', HSITE, '--relay', PWB, '--check'], env(null)).done;
      ok(r.code === 4 && /\| q3a \| yes, the relay takes it \| yes \|/.test(r.out) && /\| q3b \| no page of the site \|/.test(r.out) && /q3a: keeps a password for 127\.0\.0\.1:\d+, and the relay takes it \(the page checked it just now\); uses that relay: yes \(read on/.test(r.out) && at('q3b').startsWith(X.FSITE),
        '--check: q3a keeps one, the relay takes it (the page checked it), and it uses the relay (read where it is); q3b shows no page of the site: said, nothing opened', r.out);
      // kept already: checked on the relay by the page, taken, left (nothing typed); --replace: the page's own Forget first, then given again
      let c0 = 0;
      r = await fleet(['password', 'q3a', '--site', HSITE, '--relay', PWB, '--yes'], env(PW)).done;
      c0 = await fpages.q3a.evaluate(() => window.__pw.checks);
      const rR = await fleet(['password', 'q3a', '--site', HSITE, '--relay', PWB, '--yes', '--replace'], env(PW)).done;
      ok(r.code === 0 && /keeps a password for 127\.0\.0\.1:\d+ already, uses that relay, and the relay takes it \(the page checked it just now\): left as it is \(--replace gives it again\)/.test(r.out) && /\| q3a \| kept already, the relay takes it \(left\) \| yes \|/.test(r.out) && c0 === 0 &&
        rR.code === 0 && /forgotten first \(--replace\)/.test(rR.out) && /kept and accepted/.test(rR.out) && (await kept('q3a')) === PW,
        'kept already: checked on the relay by the page (taken) and left as it is (nothing typed); --replace: forgotten by the page\'s own Forget the password, then given again', r.out + '\n' + rR.out);
      // a word right at this computer but refused on a headset: that headset WRONG, the rest stopped (not touched), exit 4
      PWR.pageWrong = true;
      const before = { q2a: at('q2a'), q2b: at('q2b') };
      l0 = PWR.log.length;
      r = await fleet(['password', 'q3b', 'q2a', 'q2b', '--site', HSITE, '--relay', PWB, '--yes'], env(PW), 90000).done;
      PWR.pageWrong = false;
      ok(r.code === 4 && /takes this password \(checked once from this computer\)/.test(r.out) && /q3b: the relay refused it from this headset/.test(r.out) && /Stopped: the rest are not given it/.test(r.out) &&
        /\| q3b \| WRONG on this headset \|/.test(r.out) && /\| q2a \| not given \(stopped\) \|/.test(r.out) && /\| q2b \| not given \(stopped\) \|/.test(r.out) &&
        at('q2a') === before.q2a && at('q2b') === before.q2b && logFrom(l0).filter((x) => x.page && x.how === 'wrong').length === 1 && !(await kept('q3b')),
        'right at this computer, refused on q3b: q3b WRONG, q2a and q2b stopped (their pages untouched), one wrong try from a headset in all; exit 4', r.out);
      // too many wrong tries from the headsets' network: limit, the rest stopped; the relay not reached from a headset: away, the rest go on
      PWR.pageLimit = true;
      r = await fleet(['password', 'q3b', 'q2a', '--site', HSITE, '--relay', PWB, '--yes'], env(PW), 90000).done;
      PWR.pageLimit = false; PWR.pageAway = true;
      const rA = await fleet(['password', 'q3b', 'q2a', '--site', HSITE, '--relay', PWB, '--yes'], env(PW), 90000).done;
      PWR.pageAway = false;
      ok(r.code === 4 && /\| q3b \| too many wrong tries \(this network\) \|/.test(r.out) && /\| q2a \| not given \(stopped\) \|/.test(r.out) &&
        rA.code === 4 && /\| q3b \| NOT kept: the relay not reached \|/.test(rA.out) && /\| q2a \| NOT kept: the relay not reached \|/.test(rA.out) && /q2a: the headset could not reach 127\.0\.0\.1:\d+/.test(rA.out) && !(await kept('q2a')),
        'the network held back on q3b: limit, q2a stopped; the relay not reached from the headsets: away on each, the next still tried (its own network)', r.out + '\n' + rA.out);
      // the relay not reached from this computer: said, asked (no: nothing done); --yes goes on, and the headset reaches it
      PWR.laptopAway = true;
      n0 = adbLog().length;
      r = await fleet(['password', 'q3b', '--site', HSITE, '--relay', PWB], env(PW), 60000, 'n\n').done;
      const nA = touched(adbCmds(n0)).length;
      const rY = await fleet(['password', 'q3b', '--site', HSITE, '--relay', PWB, '--yes'], env(PW), 60000).done;
      PWR.laptopAway = false;
      ok(r.code === 1 && /was not reached from this computer \(/.test(r.out) && /Go on with the headsets\? \[y\/N\]/.test(r.out) && nA === 0 &&
        rY.code === 0 && /--yes: going on\./.test(rY.out) && (await kept('q3b')) === PW,
        'the relay not reached from this computer: said and asked (no: no page touched); --yes goes on, and q3b, which reaches it, keeps it', r.out + '\n' + rY.out);
      // a relay that asks (its own page, #shPass and authTry): no --relay, the site's own relay
      r = await fleet(['password', 'q2a', '--site', PSITE, '--yes'], env(PW), 60000).done;
      ok(r.code === 0 && /q2a: the password typed into the page's Shared dialog \(127\.0\.0\.1:\d+ asks for it\)/.test(r.out) && /\| q2a \| kept and accepted \| yes \|/.test(r.out) && (await kept('q2a')) === PW && at('q2a').startsWith(PSITE),
        'a relay that asks for it (its own page: detect\'s 401, #shPass and Enter): kept and accepted on q2a', r.out);
      // a copy that offers no relay, --relay naming one: opened again with #relay=<it> (never the password), then #shPass
      r = await fleet(['password', 'q2b', '--site', NSITE, '--relay', PWB, '--yes'], env(PW), 60000).done;
      ok(r.code === 0 && /q2b: the page neither offers nor uses 127\.0\.0\.1:\d+: opened again with that relay named in its address/.test(r.out) && /\| q2b \| kept and accepted \| yes \|/.test(r.out) &&
        (await kept('q2b')) === PW && (await relayIn('q2b')) === PWB && new URL(at('q2b')).hash.includes('relay=' + encodeURIComponent(PWB)),
        'a copy that offers no relay, --relay naming one: the page opened with #relay=<that relay> (as a room link names one), then its question: kept and accepted on q2b', r.out);
      // --forget: the page's own Forget the password; --check then says no
      r = await fleet(['password', 'q2a', '--site', PSITE, '--forget'], env(null), 60000).done;
      const rC = await fleet(['password', 'q2a', '--site', PSITE, '--check'], env(null), 60000).done;
      ok(r.code === 0 && /q2a: the password for 127\.0\.0\.1:\d+ forgotten \(the page's own Forget the password\)/.test(r.out) && /\| q2a \| forgotten \|/.test(r.out) && !(await kept('q2a')) &&
        rC.code === 0 && /\| q2a \| no \|/.test(rC.out),
        '--forget: the page\'s own Forget the password pressed, nothing kept after; --check then says no', r.out + '\n' + rC.out);
      // on the cable: the cable taken over Wi-Fi, no question (no --yes, nothing on the input)
      await fleet(['password', 'q3a', '--site', HSITE, '--relay', PWB, '--forget'], env(null), 60000).done;
      setFleet({ cable: [FL.q3a] });
      n0 = adbLog().length;
      r = await fleet(['password', 'q3a', '--site', HSITE, '--relay', PWB], env(PW), 60000).done;
      const Lc = adbCmds(n0);
      setFleet({});
      ok(r.code === 0 && /q3a: on the cable too: the password goes over the cable\./.test(r.out) && !/not encrypted|\[y\/N\]/.test(r.out) && /\| q3a \| kept and accepted \|/.test(r.out) && (await kept('q3a')) === PW &&
        Lc.some((l) => l.startsWith('-s ' + FL.q3a + ' forward ')) && !Lc.some((l) => /^-s 192\.168\.1\.31:5555 forward /.test(l)),
        'on the cable: the cable taken (DevTools forwarded over it, never over Wi-Fi), no question asked; kept and accepted', r.out + '\n' + Lc.join('\n'));
      // at a terminal (script(1)'s pty, Linux): asked once, hidden; nothing typed shown
      if (process.platform === 'linux' && fs.existsSync('/usr/bin/script')) {
        const cmd = [process.execPath, HELPER, 'fleet', 'password', 'q3b', '--site', HSITE, '--relay', PWB, '--replace', '--adb', ADB, '--bench-site', X.FSITE].join(' ');
        const pty = await new Promise((res) => {
          const ch = spawn('script', ['-qfec', cmd, '/dev/null'], { env: Object.assign({}, process.env, CENV, { NOTES_TOKEN: TOKEN, NOTES_RELAY: '', SHIM_DIR: RUN, SHIM_LOG_SEC: '120', TERM: 'dumb', SHIM_DEVICES: 'fleet', SHIM_DEVTOOLS_MAP: JSON.stringify(X.MAP), SHIM_SECRET_SHA: SHA }), stdio: ['pipe', 'pipe', 'pipe'] });
          let out = '', step = 0;
          ch.stdout.on('data', (d) => {
            out += d;
            if (step === 0 && out.includes('(not shown, held only until this command ends')) { step = 1; setTimeout(() => ch.stdin.write(PW + '\r'), 200); }
            if (step === 1 && /\[y\/N\] $/.test(out)) { step = 2; setTimeout(() => ch.stdin.write('y\r'), 200); }
          });
          const t = setTimeout(() => { try { ch.stdin.end(); } catch {} }, 80000);
          ch.on('exit', (code) => { clearTimeout(t); outputs.push(out); res({ code, out }); });
        });
        ok(pty.code === 0 && /The password of the relay 127\.0\.0\.1:\d+ \(not shown/.test(pty.out) && /\| q3b \| kept and accepted \|/.test(pty.out) && !pty.out.includes(PW) && !pty.out.includes(PW.slice(0, 12)),
          'at a terminal: the password asked once, hidden (nothing of it shown), then the Wi-Fi question; kept and accepted', pty.out.slice(-1500));
      } else console.log('  (skipped: the terminal check needs Linux and script(1))');
      // fleet setup --relay-password (SPEC 42.11): asked once for the whole setup (here FLEET_RELAY_PASSWORD), checked once from this
      // computer, given to each page while its headset is on the cable (before adb goes over Wi-Fi), the table's column; a refusal
      // stops it for the rest of that setup; a wrong word stops before any headset; without the switch the variable is said, not used
      await fleet(['password', 'q3a', 'q3b', '--site', HSITE, '--relay', PWB, '--forget', '--yes'], env(null), 90000).done;
      X.named();
      setFleet({ cable: [FL.q3a, FL.q3b] });
      n0 = adbLog().length;
      r = await fleet(['setup', '--no-fix', '--site', HSITE, '--relay', PWB, '--relay-password'], env(PW), 300000, '\n\n\n').done;
      let Ls = adbCmds(n0);
      const fA = Ls.findIndex((l) => l.startsWith('-s ' + FL.q3a + ' forward ')), tA = Ls.indexOf('-s ' + FL.q3a + ' tcpip 5555');
      const fB = Ls.findIndex((l) => l.startsWith('-s ' + FL.q3b + ' forward ')), tB = Ls.indexOf('-s ' + FL.q3b + ' tcpip 5555');
      ok((r.out.match(/takes this password \(checked once from this computer\)/g) || []).length === 1 && /\| relay password \|/.test(r.out) &&
        /\| q3a \|[^\n]*\| kept and accepted \|/.test(r.out) && /\| q3b \|[^\n]*\| kept and accepted \|/.test(r.out) && (await kept('q3a')) === PW && (await kept('q3b')) === PW &&
        !/not encrypted|\[y\/N\]/.test(r.out) && !/the relay's password if any/.test(r.out) && fA >= 0 && tA > fA && fB >= 0 && tB > fB &&
        /Held from this computer: q3a, q3b \(each page stays on 127\.0\.0\.1:\d+\/pwh\/, in 2D; .*fleet open --bench <name>, or the console's Bench page\)/.test(r.out),
        'setup --relay-password: asked once, checked once from this computer, given to q3a and q3b on the cable (DevTools over the cable, before adb goes over Wi-Fi; no Wi-Fi question), the table\'s relay password column, the held line at its end', r.out.slice(-2500) + '\n' + Ls.join('\n'));
      await fleet(['password', 'q3a', 'q3b', '--site', HSITE, '--relay', PWB, '--forget', '--yes'], env(null), 90000).done;
      X.named();
      PWR.pageWrong = true;
      setFleet({ cable: [FL.q3a, FL.q3b] });
      r = await fleet(['setup', '--no-fix', '--site', HSITE, '--relay', PWB, '--relay-password'], env(PW), 300000, '\n\n\n').done;
      PWR.pageWrong = false;
      ok(r.code === 5 && /\| q3a \|[^\n]*\| WRONG on this headset \|/.test(r.out) && /\| q3b \|[^\n]*\| not given \(stopped\) \|/.test(r.out) && /Relay password not given \(stopped after q3a's refusal\)/.test(r.out) &&
        /the relay's password if any \(or fleet password q3b\)/.test(r.out) && !(await kept('q3a')) && !(await kept('q3b')) && /\| q3b \| Quest 3 \| 2G0YC1ZF8B0456 \| 192\.168\.1\.32:5555 \|/.test(r.out),
        'setup --relay-password refused on q3a: q3a WRONG, q3b not given (the rest of the setup goes on: named, over Wi-Fi), exit 5', r.out.slice(-2500));
      setFleet({ cable: [FL.q3a] });
      n0 = adbLog().length;
      r = await fleet(['setup', '--no-fix', '--site', HSITE, '--relay', PWB, '--relay-password'], env(WRONG), 60000, '\n\n').done;
      const nW = adbCmds(n0).length;
      setFleet({});
      const rU = await fleet(['setup', '--no-fix'], env(PW), 60000, '').done;
      ok(r.code === 1 && /says this is not its password \(checked from this computer\): no headset was touched/.test(r.out) && /No headset was set up\./.test(r.out) && nW === 0 &&
        /FLEET_RELAY_PASSWORD is set but not used: --relay-password gives it to each headset on the cable\./.test(rU.out) && /No headset was set up\./.test(rU.out) && !/takes this password/.test(rU.out),
        'setup --relay-password with a wrong word: stopped before any headset (adb never asked); setup without the switch: FLEET_RELAY_PASSWORD said and left unused', r.out + '\n' + rU.out);
      // (EV review of fleet password) a kept word checked on the relay by the page. The relay's password changed: --check says
      // REFUSED (the page told nothing, one try on the relay), a plain run lets the page drop the old one itself (its relaySaw:
      // 'stale') and gives the new one; a kept word the headset cannot check is left and said; --replace needs this computer's
      // check; several headsets on the cable: no question. The new password holds quotes, a backslash, a dollar, a space, a per cent
      // sign and an accented letter, so the secrecy proof also looks for its escaped forms
      X.named(); PWR.fails = 0;
      r = await fleet(['password', 'q3a', '--site', HSITE, '--relay', PWB, '--yes'], env(PW)).done;
      const k0 = await kept('q3a');
      PWR.pw = PW2; RPW = PW2;
      l0 = PWR.log.length;
      const rS = await fleet(['password', 'q3a', '--site', HSITE, '--relay', PWB, '--check'], env(null)).done;
      const lS = logFrom(l0).filter((x) => x.page);
      ok(r.code === 0 && k0 === PW && rS.code === 4 && /\| q3a \| yes, REFUSED by the relay \| yes \|/.test(rS.out) && /q3a: keeps a password for 127\.0\.0\.1:\d+, but the relay REFUSES it now \(its password changed since\?\)/.test(rS.out) &&
        (await kept('q3a')) === PW && lS.length === 1 && lS[0].how === 'wrong',
        '--check after the relay\'s password changed: the page checks the word it keeps on the relay (one try), REFUSED said, exit 4; the page told nothing (it still keeps it)', rS.out + '\n' + JSON.stringify(lS));
      l0 = PWR.log.length;
      r = await fleet(['password', 'q3a', '--site', HSITE, '--relay', PWB, '--yes'], env(PW2)).done;
      const lG = logFrom(l0).filter((x) => x.page && x.url.endsWith('/api/ping'));
      ok(r.code === 0 && /q3a: the password it kept for 127\.0\.0\.1:\d+ is refused by the relay now \(its password changed since\?\): the page let it go; giving the new one\./.test(r.out) &&
        /q3a: the password typed into the page's Shared dialog \(127\.0\.0\.1:\d+ asks for it\)/.test(r.out) && /\| q3a \| kept and accepted \| yes \|/.test(r.out) && (await kept('q3a')) === PW2 && (await fieldsOf('q3a')) === 'false,false,true' &&
        lG.map((x) => x.how).join() === 'wrong,right',
        'a plain run after the relay\'s password changed: the page checks its kept word (refused), lets it go itself (the dialog asks again: stale) and is given the new one through #shPass: kept and accepted; both fields empty, the dialog closed', r.out + '\n' + JSON.stringify(lG));
      PWR.pageAway = true;
      const rV = await fleet(['password', 'q3a', '--site', HSITE, '--relay', PWB, '--yes'], env(PW2)).done;
      PWR.pageAway = false; PWR.laptopAway = true;
      n0 = adbLog().length;
      const rX = await fleet(['password', 'q3a', '--site', HSITE, '--relay', PWB, '--yes', '--replace'], env(PW2)).done;
      const nX = touched(adbCmds(n0)).length;
      PWR.laptopAway = false;
      ok(rV.code === 0 && /\| q3a \| kept already, NOT checked \(left\) \| yes \|/.test(rV.out) && /could not be checked \(the relay was not reached from the headset\): left as it is/.test(rV.out) &&
        rX.code === 1 && /--replace forgets the password each headset keeps before it gives this one, so this computer's check must pass first: nothing was done/.test(rX.out) && nX === 0 && (await kept('q3a')) === PW2,
        'a kept word the headset cannot check (the relay not reached from it): left and said; --replace with this computer\'s check not reached: refused before any page (the kept word stays)', rV.out + '\n' + rX.out);
      // several on the cable: no question (no --yes, nothing on the input), what happens to the pages said as a line
      setFleet({ cable: [FL.q3a, FL.q3b] });
      r = await fleet(['password', 'q3a', 'q3b', '--site', HSITE, '--relay', PWB], env(PW2), 90000).done;
      setFleet({});
      ok(r.code === 0 && !/\[y\/N\]|not encrypted/.test(r.out) && /Each page goes to 127\.0\.0\.1:\d+\/pwh\/ in 2D, one headset after another: a headset in AR or in a room is taken out of it/.test(r.out) &&
        /\| q3a \| kept already, the relay takes it \(left\) \|/.test(r.out) && /\| q3b \| kept and accepted \|/.test(r.out) && (await kept('q3b')) === PW2 && /is on plain http \(the local network\)/.test(r.out),
        'two headsets on the cable: no question, the pages\' fate said as a line; q3a kept already (checked), q3b kept and accepted; the plain-http relay on this computer said once', r.out);
      // refused before anything: a relay on plain http elsewhere, a password under 4 characters, one with a character above U+00FF
      n0 = adbLog().length;
      const rH = await fleet(['password', 'q3a', '--relay', 'http://relay.example.com', '--yes'], env(PW2)).done;
      const r3 = await fleet(['password', 'q3a', '--site', HSITE, '--relay', PWB, '--yes'], env('ab1')).done;
      const rU8 = await fleet(['password', 'q3a', '--site', HSITE, '--relay', PWB, '--yes'], env('caf€-word')).done;
      ok(rH.code === 1 && /The relay relay\.example\.com is on plain http: its password would cross the internet in the clear/.test(rH.out) && r3.code === 1 && /shorter than 4 characters/.test(r3.out) && !r3.out.includes('ab1') &&
        rU8.code === 1 && /a character an HTTP header cannot carry \(above U\+00FF/.test(rU8.out) && !rU8.out.includes('caf€') && adbCmds(n0).length === 0,
        'refused before adb: a relay on plain http on the internet, a password under 4 characters, one with the euro sign (an HTTP header cannot carry it); none of them printed', rH.out + '\n' + r3.out + '\n' + rU8.out);
      // Ctrl+C while the page checks the password: the field emptied and the dialog closed before the process ends
      PWR.pageSlow = 3500;
      let rc = fleet(['password', 'q2a', '--site', HSITE, '--relay', PWB, '--yes'], env(PW2), 90000);
      await until(() => /q2a: the password typed into the page's Shared dialog/.test(rc.out) || rc.code != null, 60000);
      const typedSeen = /q2a: the password typed into the page's Shared dialog/.test(rc.out), during = await fieldsOf('q2a');
      try { rc.ch.kill('SIGINT'); } catch {}
      await rc.done;
      const afterInt = await fieldsOf('q2a');
      // DevTools' link dropped while the page checks it (q2b's kept word refused first): found again, the outcome read, the fields emptied
      const rd = fleet(['password', 'q2b', '--site', HSITE, '--relay', PWB, '--yes'], env(PW2), 90000);
      await until(() => /q2b: the password typed into the page's Shared dialog/.test(rd.out) || rd.code != null, 60000);
      const dropped = X.drop('q2b');
      await rd.done;
      PWR.pageSlow = 0;
      await until(async () => (await fpages.q2a.evaluate(() => (typeof AUTH !== 'undefined' ? AUTH.state : '') + (typeof HOME !== 'undefined' ? HOME.state : '')).catch(() => 'x')) === '', 15000);
      ok(typedSeen && /^(true,false|false,true),false$/.test(during) && rc.code === 130 && /q2a: stopped while its page held the password in its Shared dialog: the field emptied and the dialog closed\./.test(rc.out) && afterInt === 'false,false,true' &&
        dropped > 0 && rd.code === 0 && /\| q2b \| kept and accepted \|/.test(rd.out) && (await kept('q2b')) === PW2 && (await fieldsOf('q2b')) === 'false,false,true' && !/could not be emptied/.test(rd.out),
        'Ctrl+C while the page checks the password: the field (typed, the dialog open) emptied and the dialog closed before the process ends (130); DevTools dropped meanwhile on q2b: found again, kept and accepted read, the fields emptied',
        during + ' | ' + afterInt + '\n' + rc.out.slice(-1500) + '\n' + rd.out.slice(-1500));
      // the console's Relay password (fleet console, SPEC 42.11): typed in its own dialog (a password field, emptied as it closes),
      // posted to the console's own server under its cookie and Origin rules, checked once from this computer, given one headset
      // after another; What was done and the state say outcomes only; FLEET_RELAY_PASSWORD never taken by the console
      await fleet(['password', 'q3a', 'q3b', 'q2a', '--site', HSITE, '--relay', PWB, '--forget', '--yes'], env(null), 90000).done;
      X.named();
      await fpages.q2b.goto(X.FSITE + '#s=PWQ&needpw');
      const cc = fleet(['console', '--every', '2', '--site', HSITE, '--relay', PWB], env(RPW), 400000, null);
      for (let i = 0; i < 100 && !/Console: http:\/\/127\.0\.0\.1:\d+\/c\/[0-9a-f]{48}\//.test(cc.so) && cc.code == null; i++) await sleep(200);
      const cm = /Console: (http:\/\/127\.0\.0\.1:(\d+))\/c\/([0-9a-f]{48})\//.exec(cc.so);
      const cxp = await browser.newContext({ viewport: { width: 1400, height: 900 } });
      try {
        const pg = await cxp.newPage(), errs = [], posts = [];
        pg.on('pageerror', (e) => errs.push(e.message));
        pg.on('console', (m) => pageLog.push(m.text()));
        pg.on('request', (q) => { if (q.method() === 'POST') posts.push(q.url() + ' ' + (q.postData() || '').length); });
        await pg.goto(cm[1] + '/c/' + cm[3] + '/');
        await pg.waitForFunction(() => document.querySelectorAll('#rows tr').length === 4 && [...document.querySelectorAll('#rows td.bat')].every((td) => td.textContent.trim()), null, { timeout: 30000 });
        const stateOf = () => pg.evaluate(() => fetch('api/state', { cache: 'no-store' }).then((r) => r.text()));
        const entry = async (k, ms = 60000) => { for (let t = Date.now(); Date.now() - t < ms;) { const S = JSON.parse(await stateOf()); const e = S.log.find((x) => x.what === 'Relay password' && x.id > k && x.done); if (e) return e; await sleep(500); } return null; };
        const lastId = async () => { const S = JSON.parse(await stateOf()); return S.log.length ? S.log[0].id : 0; };
        // the hint where the Shared room column says the relay waits for its password
        await pg.waitForFunction(() => /More, Relay password gives it from here/.test((document.querySelector('#rows tr[data-name="q2b"] td.room') || {}).textContent || ''), null, { timeout: 30000 }).catch(() => {});
        const hint = await pg.$eval('#rows tr[data-name="q2b"] td.room', (td) => [td.textContent, td.title]);
        ok(/waits for the relay's password/.test(hint[0]) && /More, Relay password gives it from here/.test(hint[0]) && /Its relay waits for the password: More, Relay password gives it from here/.test(hint[1]),
          'the console: where the Shared room column says the relay waits for its password, the hint where to give it from (read only)', JSON.stringify(hint));
        // the site chosen in Open; a row's More, Relay password: the dialog's field a password field made as it opens (autocomplete
        // new-password, the password managers' ignore marks), taken out of the page by Escape and as it is sent
        await pg.selectOption('#preset', '\u0000typed');
        await pg.fill('#typed', HSITE + '#s=XYZ');
        const openMore = async (n) => { await pg.click('#rows tr[data-name="' + n + '"] details.more summary'); await pg.click('#rows tr[data-name="' + n + '"] details.more button[data-act="password"]'); await pg.waitForSelector('#ask:not([hidden])'); };
        await openMore('q3a');
        const fld = await pg.$eval('#askPw', (f) => [f.type, f.getAttribute('autocomplete'), !document.getElementById('askPwL').hidden, document.activeElement === f, document.getElementById('askText').textContent, f.getAttribute('data-lpignore'), !!f.closest('form'), document.querySelectorAll('input[type="password"]').length]);
        await pg.fill('#askPw', RPW);
        await pg.keyboard.press('Escape');
        const afterEsc = await pg.$('#askPw');
        let k = await lastId();
        await openMore('q3a');
        await pg.fill('#askPw', RPW);
        const p0 = posts.length;
        await pg.keyboard.press('Enter');
        const afterYes = await pg.$('#askPw');
        let E = await entry(k);
        ok(fld[0] === 'password' && fld[1] === 'new-password' && fld[2] && fld[3] && fld[5] === 'true' && !fld[6] && fld[7] === 1 && /Type the password of the relay 127\.0\.0\.1:\d+ \(the console's --relay\)\. It is checked once from this computer first/.test(fld[4]) &&
          /it goes to http:\/\/127\.0\.0\.1:\d+\/pwh\/ in 2D \(a headset in AR or in a room is taken out of it\)/.test(fld[4]) && /checked on the relay by the page first, and replaced only when the relay refuses it/.test(fld[4]) && /Over Wi-Fi adb is not encrypted/.test(fld[4]) &&
          afterEsc === null && afterYes === null && posts.length === p0 + 1 && E && !E.failed.length && E.lines.includes('q3a: relay password: kept and accepted, the page uses ' + new URL(PWB).host + ' now.') &&
          (await kept('q3a')) === RPW && at('q3a').startsWith(HSITE) && !at('q3a').includes('XYZ') && !(await kept('q3b')),
          'the console: More, Relay password on q3a: a password field made as the dialog opens (autocomplete new-password, no form, the only password field), taken out of the page by Escape and as it is sent; Enter sends it; kept and accepted on q3a alone, its page at the site\'s own path (the room in Open left out)',
          JSON.stringify(fld) + '\n' + JSON.stringify(E));
        // a wrong one: refused at this computer, no headset touched; refused on a headset: the rest stopped
        await pg.check('#rows tr[data-name="q3b"] td.pick input'); await pg.check('#rows tr[data-name="q2a"] td.pick input');
        const was = [at('q3b'), at('q2a')];
        k = await lastId();
        await pg.click('button[data-sel][data-act="password"]'); await pg.waitForSelector('#ask:not([hidden])');
        const tt = await pg.textContent('#askText');
        await pg.fill('#askPw', WRONG); await pg.click('#askYes');
        const Ew = await entry(k);
        PWR.pageWrong = true;
        k = await lastId();
        await pg.click('button[data-sel][data-act="password"]'); await pg.waitForSelector('#ask:not([hidden])');
        await pg.fill('#askPw', RPW); await pg.click('#askYes');
        const Es = await entry(k, 90000);
        PWR.pageWrong = false;
        await pg.waitForFunction(() => /Relay password FAILED on q2a, q3b: relay password: WRONG/.test(document.getElementById('msg').textContent), null, { timeout: 15000 }).catch(() => {});
        const red = await pg.textContent('#msg');
        ok(/each page in turn/.test(tt) && /a headset in AR or in a room is taken out of it/.test(tt) && /A refusal on one stops the rest\./.test(tt) && Ew && Ew.failed.join() === 'q2a,q3b' && Ew.lines.some((l) => /says this is not its password \(checked from this computer; it is case-sensitive\): no headset was touched/.test(l)) &&
          Es && Es.failed.join() === 'q2a,q3b' && Es.lines.some((l) => /^q2a: relay password: WRONG on this headset: the relay refused it from this headset/.test(l)) && Es.lines.includes("q3b: relay password: not given (stopped after q2a's refusal).") &&
          at('q3b') === was[0] && !(await kept('q3b')) && !(await kept('q2a')) && /FAILED on q2a, q3b: relay password: WRONG on this headset/.test(red),
          'the console, two ticked: a wrong word refused at this computer (no headset touched); right here but refused on q2a (the first in the table): q2a WRONG, q3b stopped (its page untouched); the red line says so',
          tt + '\n' + JSON.stringify(Ew) + '\n' + JSON.stringify(Es) + '\n' + red);
        // the post's rules (its cookie, Origin, JSON) as every action's; the password out of every answer, the state and the terminal
        const S = await stateOf();
        const post = (b) => pg.evaluate((x) => fetch('api/act', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(x) }).then(async (r) => [r.status, await r.text()]), b);
        const bad = await Promise.all([raw(+cm[2], 'POST', '/c/api/act', { Host: '127.0.0.1:' + cm[2], 'Content-Type': 'application/json', Origin: cm[1] }, JSON.stringify({ sure: true, names: ['q3a'], what: 'password', url: HSITE, pw: RPW })),
          post({ sure: true, names: ['q3a'], what: 'password', url: HSITE, pw: '  ' }), post({ sure: true, names: ['q3a'], what: 'password', url: HSITE, pw: RPW, room: 'ABC' }),
          post({ sure: true, names: ['q3a'], what: 'password', url: HSITE, pw: 'ab1' }), post({ sure: true, names: ['q3a'], what: 'password', url: HSITE, pw: 'caf\u20ac-word' })]);
        ok(bad[0].status === 404 && bad[1][0] === 400 && /Type the relay's password: nothing was given/.test(bad[1][1]) && bad[2][0] === 400 && /takes the site alone/.test(bad[2][1]) && !bad[2][1].includes(RPW) &&
          bad[3][0] === 400 && /shorter than 4 characters/.test(bad[3][1]) && !bad[3][1].includes('ab1') && bad[4][0] === 400 && /an HTTP header cannot carry/.test(bad[4][1]) && !bad[4][1].includes('caf\u20ac') &&
          ![PW, RPW, WRONG].some((w) => S.includes(w) || cc.out.includes(w)) && errs.length === 0,
          'the console: a post without its cookie refused (404); an empty password, one with a room, one under 4 characters, one with the euro sign refused (400, never echoing it); the state, What was done and the terminal hold no password; no page error',
          JSON.stringify(bad) + '\n' + errs.join('\n'));
      } finally { await cxp.close(); try { cc.ch.kill('SIGINT'); } catch {} await cc.done; }
      // THE SECRECY PROOF: each password of the round (PW; PW2, the relay's after its change, with quotes, a backslash, a dollar, a
      // space, a per cent sign and an accented letter; the wrong word), in each form it could come back in (as typed, JSON-escaped,
      // as an address part, sh-quoted, its inside sh-escaped, backslash-escaped, base64 of its UTF-8 and of its Latin-1 bytes, and
      // each file read for both byte forms), in no stdout or stderr of any run (one still going or cut off included), no adb
      // command line, no adb's environment or argument (FLEET_RELAY_PASSWORD never inherited: the stand-in adb's own probe, so this
      // covers adb's children only), no address any page was given or either relay saw, no console message or error of any page
      // (the headsets' and the console's), no file under the run's folders (adb.json, its holds, logs, the console's files, the
      // shim's state), no file new in this computer's temporary folder during the round (the headless browser's own profile left
      // out: it stands for the headsets' storage, where the page keeps the password by design)
      const formsOf = (p) => [...new Set([p, JSON.stringify(p).slice(1, -1), encodeURIComponent(p), "'" + p.replace(/'/g, "'\\''") + "'", p.replace(/'/g, "'\\''"),
        p.replace(/([\\'"$`\s])/g, '\\$1'), Buffer.from(p).toString('base64'), Buffer.from(p, 'latin1').toString('base64')])];
      const FORMS = [PW, PW2, WRONG].flatMap(formsOf), hit = (t) => FORMS.some((f) => String(t).includes(f));
      const bytes = FORMS.flatMap((f) => [Buffer.from(f), Buffer.from(f, 'latin1')]);
      const fileHit = (f) => { try { if (fs.statSync(f).size > (32 << 20)) return false; const b = fs.readFileSync(f); return bytes.some((x) => b.includes(x)); } catch { return false; } };
      const walk = (d, L, cap) => { let es = []; try { es = fs.readdirSync(d, { withFileTypes: true }); } catch { return; } for (const e of es) { if (L.length >= cap) return; const f = path.join(d, e.name); if (e.isDirectory()) walk(f, L, cap); else if (e.isFile()) L.push(f); } };
      const outs = outputs.concat(SPAWNED.map((x) => x.out)).join('\n'), files = [], tmpNew = [];
      walk(RUN, files, 50000);
      for (const e of fs.readdirSync(os.tmpdir())) {
        if (tmp0.has(e) || /playwright|chromium/i.test(e)) continue;
        const f = path.join(os.tmpdir(), e);
        try { const st = fs.lstatSync(f); if (st.isDirectory()) walk(f, tmpNew, 5000); else if (st.isFile()) tmpNew.push(f); } catch {}
      }
      // (the probe's own folder left out: the test gave the stand-in adb the second password as an argument there, on purpose)
      const inFiles = files.filter((f) => !f.startsWith(PROBE + path.sep)).filter(fileHit).map((f) => path.relative(RUN, f)), inTmp = tmpNew.filter(fileHit);
      const seen = fs.existsSync(SEEN) ? fs.readFileSync(SEEN, 'utf8') : '';
      const addrs = urls.concat(PWR.log.map((x) => x.url), reqs);
      const esc = formsOf(PW2).filter((f) => f !== PW2);
      ok(!hit(outs) && !hit(adbLog()) && seen === '' && !addrs.some(hit) && !pageLog.some(hit) && !inFiles.length && !inTmp.length &&
        files.some((f) => f.endsWith('adb.json')) && urls.length > 5 && esc.length >= 6 && SPAWNED.length > 20,
        'THE SECRECY PROOF: three words (one with quotes, a backslash, a dollar, a space, a per cent sign and an accented letter), each in up to ' + formsOf(PW2).length + ' forms, in no stdout or stderr of ' + SPAWNED.length + ' runs, no adb command line, no adb\'s environment or argument (FLEET_RELAY_PASSWORD never inherited by adb), no address a page was given or a relay saw, no message of ' + pageLog.length + ' from the pages, no file under the run\'s folders (' + files.length + ' files), no file new in the temporary folder (' + tmpNew.length + ')',
        JSON.stringify({ out: hit(outs), adb: hit(adbLog()), seen, addrs: addrs.filter(hit).length, page: pageLog.filter(hit).length, inFiles, inTmp }));
    } finally { await X.close(); }
  }

  if (want('pwfile')) {
    console.log("The passwords file: the venue Wi-Fi and the relay's password written once on this computer (EV, SPEC 42.13)");
    const X = await fleetFix({ own: true }), { setFleet, fpages, readCfg } = X;
    const hex = () => crypto.randomBytes(4).toString('hex');
    // (the round's own words: the Wi-Fi's password (a space and a # inside), the relay's (quotes, a backslash, a dollar, a space, a
    // per cent sign and an accented letter), an old password kept on a comment line and on the faulty files' mistyped lines, and a
    // wrong one given in FLEET_RELAY_PASSWORD)
    // (EV review of the passwords file, finding 2: each word starts with six characters of its own, so a cut-off or partly masked
    // copy is found by its start or its random end too)
    const WPW = 'wQ9 venue#pw-' + hex(), RPW = 'pF\'r"elay \\pw$ 50%-café-' + hex(), OLD = 'oX7-old-secret-' + hex(), ENVW = 'eZ4-env-wrong-' + hex();
    // (the stand-in adb given each word's sha256, length and rolling hash, so it notes one inside a longer variable, argument or
    // adb shell -T's standard input too; the Wi-Fi's password alone allowed on that input, the way it is meant to arrive)
    const sha = (p) => crypto.createHash('sha256').update(p).digest('hex');
    const rkOf = (b) => { let x = 0; for (const c of b) x = (x * 256 + c) % 1000000007; return x; };
    const shimWord = (p) => { const b = Buffer.from(p); return sha(b) + ':' + b.length + ':' + rkOf(b); };
    const SHA = [WPW, RPW, OLD, ENVW].map(shimWord).join(','), STDIN_OK = sha(WPW);
    const DIR = path.join(RUN, 'pwfile'), HSITE = BASE + '/pwh/', SF = path.join(RUN, 'fleet-state.json'), SEEN = path.join(RUN, 'secret-seen.log');
    fs.mkdirSync(DIR, { recursive: true });
    const seen0 = fs.existsSync(SEEN) ? fs.readFileSync(SEEN, 'utf8').length : 0, PW0 = PWR.pw, tmp0 = new Set(fs.readdirSync(os.tmpdir())), runs0 = SPAWNED.length;
    // (each passwords file the round writes: its bytes and modification time read again after every run of the round; the
    // secrecy proof leaves these files alone out of its search)
    // (EV review of the passwords file, finding 2: its change time too, and each passwords file's folder listed before and after
    // every run, so no backup, copy or sibling file is left beside it, secret or not; the access time is left out: reading moves it)
    const PWFILES = [], stamp = new Map();
    let changed = '', snap = new Map();
    const write = (f, text, mode = 0o600) => {
      fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, text, { mode }); fs.chmodSync(f, mode);
      PWFILES.push(f); const s0 = fs.statSync(f); stamp.set(f, { b: fs.readFileSync(f), m: s0.mtimeMs, c: s0.ctimeMs }); return f;
    };
    const listing = (d) => { try { return fs.readdirSync(d).sort().join('\n'); } catch { return '?'; } };
    const resnap = () => { snap = new Map([...new Set(PWFILES.map((f) => path.dirname(f)))].map((d) => [d, listing(d)])); };
    const same = () => {
      for (const [f, s] of stamp) { try { const st = fs.statSync(f); if (st.mtimeMs !== s.m || st.ctimeMs !== s.c || !fs.readFileSync(f).equals(s.b)) changed = changed || f; } catch { changed = changed || f; } }
      for (const [d, l] of snap) if (listing(d) !== l) changed = changed || 'the folder ' + d;
    };
    // (every run: the stand-in adb given the words, so it notes any of them in its arguments, environment or standard input; the
    // files and their folders checked after it ends)
    const run = (args, env = {}, ms = 90000, input = null) => { resnap(); const r = X.fleet(args, Object.assign({ SHIM_SECRET_SHA: SHA, SHIM_STDIN_OK: STDIN_OK }, env), ms, input); r.done = r.done.then((x) => { same(); return x; }); return r; };
    const st = () => { try { return JSON.parse(fs.readFileSync(SF, 'utf8')); } catch { return {}; } };
    const kept = (n) => fpages[n].evaluate((x) => { try { return (JSON.parse(localStorage.getItem('relayTokens') || '{}'))[x] || ''; } catch { return ''; } }, PWB).catch(() => '');
    const touched = (L) => L.filter((l) => /\bforward\b|\bam start\b|\/proc\/net\/unix/.test(l));
    const urls = [], pageLog = [], states = [], pageSeen = [];
    for (const n of Object.keys(fpages)) {
      fpages[n].on('framenavigated', (f) => { if (f === fpages[n].mainFrame()) urls.push(f.url()); });
      fpages[n].on('console', (m) => pageLog.push(m.text())); fpages[n].on('pageerror', (e) => pageLog.push(String(e && e.message)));
    }
    // (every question setup and password may ask: a name, the Wi-Fi's password, the relay's, the Wi-Fi caveat's, a retry)
    const QUESTIONS = /Its name \[|The password of ("[^"\n]*"|the relay \S+) \(|\(not shown|\[y\/N\]|Type it again|Joined by hand/;
    const MAIN = write(path.join(DIR, 'fleet-passwords.txt'), '﻿# the event\'s passwords: keep this file outside the repository\r\n# the old one: ' + OLD + '\r\n\r\nWiFi: Venue Hall\r\n' +
      'wifi-password:   ' + WPW + '  \r\nWifi-Security: WPA2\r\n\r\nrelay-password: ' + RPW + '\r\nRelay: ' + PWB + '\r\n');
    const PWH = new URL(PWB).host, FROM_ALL = 'From ' + MAIN + ": the Wi-Fi's name, password and security, the relay's password and address (" + PWH + ').';
    PWR.pw = RPW; PWR.fails = 0;
    try {
      X.named();
      // parsing: labels, a BOM, CRLF, comments, blanks, values trimmed; the file of before (no label: its first line)
      const P = pwFileParse(fs.readFileSync(MAIN, 'utf8')), L1 = pwFileParse('abcdefgh12\r\nsecond line\n'), LB = pwFileParse('\uFEFF' + WPW + '\n# a note after it\n');
      ok(!P.legacy && !P.faults.length && P.v.wifi === 'Venue Hall' && P.v['wifi-password'] === WPW && P.v['wifi-security'] === 'wpa2' && P.v['relay-password'] === RPW && P.v.relay === PWB &&
        Object.keys(P.v).length === 5 && P.at.wifi === 4 && P.at.relay === 9 && L1.legacy && L1.v['wifi-password'] === 'abcdefgh12' && LB.legacy && LB.v['wifi-password'] === WPW,
        'parsing: labels in any case, a BOM, CRLF line ends, comments and blank lines skipped, each value trimmed (a space, a #, quotes, a backslash, a dollar, a per cent sign and an accented letter inside kept); a file with no label: its first line is the Wi-Fi password, as --password-file read it before (a BOM taken off, a comment or a line with no colon after it allowed)',
        JSON.stringify({ at: P.at, f: P.faults }));
      // (EV review of the passwords file, findings 1, 8 and 13) no label spelt right, an empty file, a comment first, several lines,
      // a "word:" start, a control character, a file that is not UTF-8: refused line by line, never a Wi-Fi password
      const PZ = (t) => pwFileParse(t), lf = (r) => r.faults.map((f) => f.line + ':' + f.label).join();
      const LM = PZ('Wi-Fi: Venue Hall\nWi-Fi password: ' + OLD + '\nrelay password: ' + OLD + '\n'), LE = PZ(''), LC = PZ('# the event\'s passwords\nwifi-pasword: ' + OLD + '\nrelay-pasword: ' + OLD + '\n');
      const LS = PZ(OLD + '\nthe venue: Hall\n'), LW = PZ('Summer:' + OLD), LT = PZ('abcdefgh\t' + OLD), LN = PZ('# comments\n\n# alone\n');
      const LU = PZ(Buffer.from('\uFEFFwifi: Venue Hall\nwifi-password: ' + OLD + '\n', 'utf16le').toString('utf8')), LZ = PZ('wifi: Venue\u0000Hall\n');
      const allNo = [LM, LE, LC, LS, LW, LT, LN, LU, LZ];
      ok(allNo.every((r) => (r === LT || !r.legacy) && r.faults.length && !Object.keys(r.v).length) && lf(LM) === '1:,2:,3:' && LM.nolabel && lf(LE) === '1:' && lf(LC) === '2:,3:' && lf(LS) === '1:,2:' && lf(LW) === '1:' &&
        lf(LT) === '1:wifi-password' && /control character/.test(LT.faults[0].why) && lf(LN) === '1:' && /no label: value line at all/.test(LE.faults[0].why) && LU.faults.length === 1 && /save it as UTF-8/.test(LU.faults[0].why) && /save it as UTF-8/.test(LZ.faults[0].why) &&
        !JSON.stringify(allNo).includes(OLD),
        'never the file of before by mistake: every label misspelt (Wi-Fi:, Wi-Fi password:, relay password:), an empty file, a comment first with misspelt labels, a password line with a "word:" line after it, a "word:" start, a control character, comments alone, UTF-16 and a NUL: each refused by line (and label where it names one), nothing taken, no line\'s text kept',
        allNo.map(lf).join(' / '));
      // (the probe of the stand-in adb's new looks: a word inside a longer variable, an argument and adb shell -T's input noted by
      // place alone; the Wi-Fi's password on that input allowed)
      const PROBE = path.join(RUN, 'pwprobe');
      fs.mkdirSync(PROBE, { recursive: true });
      const penv = (o) => Object.assign({}, process.env, { SHIM_DIR: PROBE, SHIM_SECRET_SHA: SHA, SHIM_STDIN_OK: STDIN_OK }, o);
      try { execFileSync(process.execPath, [SHIM, 'shell', '-T'], { input: 'echo x' + RPW + 'y\nexit\n', env: penv({ EMBED: 'pre' + ENVW + 'post' }) }); } catch {}
      try { execFileSync(process.execPath, [SHIM, 'shell', '-T'], { input: 'echo ' + WPW + '\nexit\n', env: penv({}) }); } catch {}
      try { execFileSync(process.execPath, [SHIM, 'version', '--x=' + OLD + '.'], { env: penv({}) }); } catch {}
      const pr = fs.existsSync(path.join(PROBE, 'secret-seen.log')) ? fs.readFileSync(path.join(PROBE, 'secret-seen.log'), 'utf8').trim().split('\n') : [];
      ok(pr.length === 2 && /"env:EMBED"/.test(pr[0]) && /"stdin"/.test(pr[0]) && pr[1] === '["arg:1"]' && ![OLD, RPW, ENVW, WPW, 'oX7', 'pF\'r', 'eZ4'].some((w) => pr.join().includes(w)),
        'the stand-in adb notes a word inside a longer variable, inside an argument, and on adb shell -T\'s standard input (the Wi-Fi\'s password there allowed), by place alone (the probe of the secrecy proof)', pr.join(' / '));
      // each fault by its line number and label, never the line's text; the command stops before anything (no adb)
      const BADF = write(path.join(DIR, 'faulty.txt'), 'wifi: Venue Hall\n' + OLD + '\nrelay-pasword: ' + OLD + '\nwifi: Other-' + OLD + '\nrelay-password:   \nwifi-password: sh0rt\nrelay: ' + OLD + '\nwifi-security: wep\n');
      const FP = pwFileParse(fs.readFileSync(BADF, 'utf8'));
      let n0 = adbLog().length;
      const b1 = await run(['password', 'q3a', '--site', HSITE, '--password-file', BADF, '--yes']).done;
      const b2 = await run(['setup', '--no-fix'], { FLEET_PASSWORD_FILE: BADF }, 30000, '').done;
      // (EV review of the passwords file, findings 1 and 8: a file whose every label is misspelt, and one in UTF-16, refused too)
      const MIS = write(path.join(DIR, 'misspelt.txt'), "# the event's passwords\nWi-Fi: Venue Hall\nWi-Fi password: " + OLD + '\nrelay pasword: ' + OLD + '\n');
      const U16 = path.join(DIR, 'utf16.txt');
      fs.writeFileSync(U16, Buffer.from('\uFEFFwifi: Venue Hall\nrelay-password: ' + OLD + '\n', 'utf16le'), { mode: 0o600 }); PWFILES.push(U16); stamp.set(U16, { b: fs.readFileSync(U16), m: fs.statSync(U16).mtimeMs, c: fs.statSync(U16).ctimeMs });
      const b4 = await run(['setup', '--no-fix', '--ssid', 'Venue Hall', '--password-file', MIS], {}, 30000, '').done;
      const b5 = await run(['password', 'q3a', '--site', HSITE, '--yes'], { FLEET_PASSWORD_FILE: U16 }).done;
      const nB = adbCmds(n0).length;
      // (findings 4 and 15: ready, preflight, --check and --forget say the fault and go on without the file)
      const b3 = await run(['ready', 'q3a', '--password-file', BADF]).done, b6 = await run(['password', 'q3a', '--site', HSITE, '--check', '--password-file', MIS]).done;
      const faultWords = ['line 2: no colon', 'line 3: not one of the labels (wifi, wifi-password, wifi-security, relay-password, relay)', 'line 4 (wifi): given twice (first on line 1)', 'line 5 (relay-password): empty',
        'line 6 (wifi-password): A WPA password is 8 to 63 bytes (this one is 5)', "line 7 (relay): the relay's address written whole", 'line 8 (wifi-security): wpa2, wpa3 or open'];
      const bo = b1.out + b2.out + b3.out + b4.out + b5.out + b6.out;
      const misWords = ['line 2: not one of the labels', 'line 3: not one of the labels', 'line 4: not one of the labels', 'The file of before, with no label, has the Wi-Fi password on its first line'];
      ok(FP.faults.map((f) => f.line + ':' + f.label).join() === '2:,3:,4:wifi,5:relay-password,6:wifi-password,7:relay,8:wifi-security' && [b1, b2].every((r) => r.code === 1 && /is not taken: /.test(r.out) && /never its text/.test(r.out) && faultWords.every((w) => r.out.includes(w)) && /Nothing was done\./.test(r.out)) &&
        b4.code === 1 && misWords.every((w) => b4.out.includes(w)) && /Nothing was done\./.test(b4.out) && !/joining|joined/.test(b4.out) && b5.code === 1 && /line 1: not plain UTF-8 text .*save it as UTF-8/.test(b5.out) && nB === 0 &&
        b3.code !== 1 && faultWords.every((w) => b3.out.includes(w)) && /Going on without it/.test(b3.out) && /\| q3a \|/.test(b3.out) && b6.code !== 1 && misWords.slice(0, 3).every((w) => b6.out.includes(w)) && /Going on without it/.test(b6.out) && /\| q3a \|/.test(b6.out) &&
        !bo.includes(OLD) && !/pasword|sh0rt|Other-|\bwep\b|Wi-Fi password:/.test(bo) && !JSON.stringify(FP.faults).includes(OLD),
        'a faulty file (no colon, an unknown label, a label twice, an empty value, a short Wi-Fi password, a relay that is not an address, a security that is none of the three), one whose every label is misspelt (no longer the old one-line file: a Wi-Fi password never taken from it) and one in UTF-16: password and setup refuse each whole, each fault by line number and label alone (the misspelt lines\' text, an old password, never said), before adb is asked anything; ready and password --check say it and go on without the file',
        JSON.stringify({ c: [b1, b2, b3, b4, b5, b6].map((r) => r.code), nB, b3t: /\| q3a \|/.test(b3.out), b6t: /\| q3a \|/.test(b6.out), b6g: /Going on without it/.test(b6.out), old: bo.includes(OLD), w: (/pasword|sh0rt|Other-|\bwep\b|Wi-Fi password:/.exec(bo) || [''])[0] }) + '\n' + b5.out.slice(-500) + '\n' + b6.out.slice(-900));
      // where it comes from: --password-file, else FLEET_PASSWORD_FILE, else ~/fleet-passwords.txt (here HOME and USERPROFILE a
      // folder of the round's, the fleet's own file where it was); --no-password-file none; a ~ taken as the home folder
      const FA = write(path.join(DIR, 'a.txt'), 'wifi: NetA\n'), FE = write(path.join(DIR, 'e.txt'), 'wifi: NetE\n');
      const ALT = path.join(DIR, 'home'), FH = write(path.join(ALT, 'fleet-passwords.txt'), 'wifi: NetH\n'), FT = write(path.join(ALT, 'tilde.txt'), 'wifi: NetT\n');
      const alt = (o = {}) => Object.assign({ HOME: ALT, USERPROFILE: ALT, XDG_CONFIG_HOME: path.join(HOME, '.config') }, o);
      const fromW = (r, f) => r.out.includes('From ' + f + ": the Wi-Fi's name.");
      const asked = (r, net) => r.out.includes('q3a: Wi-Fi is on "BenchNet", not "' + net + '" as asked');
      const o1 = await run(['ready', 'q3a', '--password-file', FA], alt({ FLEET_PASSWORD_FILE: FE })).done;
      const o2 = await run(['ready', 'q3a'], alt({ FLEET_PASSWORD_FILE: FE })).done;
      const o3 = await run(['ready', 'q3a'], alt()).done;
      const o4 = await run(['ready', 'q3a', '--no-password-file'], alt({ FLEET_PASSWORD_FILE: FE })).done;
      const o5 = await run(['ready', 'q3a']).done;
      const o6 = await run(['ready', 'q3a', '--ssid', 'BenchNet', '--password-file', FA]).done;
      const o7 = await run(['ready', 'q3a'], alt({ FLEET_PASSWORD_FILE: '~/tilde.txt' })).done;
      const o8 = await run(['ready', 'q3a'], { FLEET_PASSWORD_FILE: path.join(DIR, 'none.txt') }).done;
      const o9 = await run(['ready', 'q3a', '--password-file', FA, '--no-password-file']).done;
      ok(fromW(o1, FA) && asked(o1, 'NetA') && fromW(o2, FE) && asked(o2, 'NetE') && fromW(o3, FH) && asked(o3, 'NetH') && !/From /.test(o4.out + o5.out + o6.out) && !/as asked/.test(o4.out + o5.out + o6.out) &&
        fromW(o7, FT) && asked(o7, 'NetT') && o8.code !== 1 && /The passwords file .*none\.txt \(FLEET_PASSWORD_FILE\) does not read \(ENOENT\)\. Going on without it/.test(o8.out) && /\| q3a \|/.test(o8.out) && o9.code === 1 && /--password-file or --no-password-file, not both/.test(o9.out) &&
        o6.out.includes('Not taken from ' + FA + ': --ssid wins over its wifi.'),
        'where the file comes from: --password-file over FLEET_PASSWORD_FILE over ~/fleet-passwords.txt, each said (From <file>: the Wi-Fi\'s name.) and its wifi the network asked for; --no-password-file and none: nothing read; --ssid wins (said by label); a ~ in the variable is the home folder; a file named that is not there: ready says so and goes on without it; --password-file with --no-password-file refused',
        [o1, o2, o3, o4, o7, o8].map((r) => r.out.split('\n').filter((l) => /From |as asked|passwords file/.test(l)).join(' / ')).join('\n'));
      // preflight takes the file's wifi too
      const FB = write(path.join(DIR, 'bench.txt'), '# no passwords here\nwifi: BenchNet\n');
      const pf = await run(['preflight', 'q3a', 'q2a', '--password-file', FB]).done;
      ok(fromW(pf, FB) && pf.out.includes('q2a: Wi-Fi is on "Guest", not "BenchNet" as asked') && !/q3a: Wi-Fi is on/.test(pf.out), 'preflight: the file\'s wifi the network asked for (q2a on Guest said, q3a on it fine)', pf.out.slice(-1200));
      // a file inside a git working tree (a .git folder, a worktree's .git file, a link into one) refused, before adb
      const REPO = path.join(DIR, 'repo'), WT = path.join(DIR, 'wt');
      fs.mkdirSync(path.join(REPO, '.git'), { recursive: true }); fs.mkdirSync(WT, { recursive: true }); fs.writeFileSync(path.join(WT, '.git'), 'gitdir: /nowhere/.git/worktrees/wt\n');
      const FG = write(path.join(REPO, 'sub', 'fleet-passwords.txt'), 'wifi: NetG\nrelay-password: ' + RPW + '\n'), FW = write(path.join(WT, 'deep', 'er', 'pw.txt'), 'wifi: NetW\n');
      let FLINK = path.join(DIR, 'link.txt');
      try { fs.symlinkSync(FG, FLINK); } catch { FLINK = ''; }
      n0 = adbLog().length;
      // (EV review of the passwords file, findings 3 and 11: a home folder that is itself a git working tree, a dotfiles repository,
      // refuses the default file, and the words name a place outside it, never the home folder; a broken link at the default place
      // is said, not taken for no file)
      const GH = path.join(DIR, 'gh'), BL = path.join(DIR, 'bl');
      fs.mkdirSync(path.join(GH, '.git'), { recursive: true }); fs.mkdirSync(BL, { recursive: true });
      const FGH = write(path.join(GH, 'fleet-passwords.txt'), 'wifi: NetGH\n');
      let blink = true;
      try { fs.symlinkSync(path.join(BL, 'gone.txt'), path.join(BL, 'fleet-passwords.txt')); } catch { blink = false; }
      const homeAt = (d) => ({ HOME: d, USERPROFILE: d, XDG_CONFIG_HOME: path.join(HOME, '.config') });
      const g1 = await run(['password', 'q3a', '--site', HSITE, '--yes', '--password-file', FG]).done, g2 = await run(['setup', '--no-fix', '--password-file', FW], {}, 30000, '').done;
      const g3 = FLINK ? await run(['password', 'q3a', '--site', HSITE, '--yes'], { FLEET_PASSWORD_FILE: FLINK }).done : null;
      const g5 = await run(['setup', '--no-fix'], homeAt(GH), 30000, '').done, g6 = blink ? await run(['setup', '--no-fix'], homeAt(BL), 30000, '').done : null;
      const nG = adbCmds(n0).length;
      const g4 = await run(['ready', 'q3a', '--password-file', FG]).done, g7 = blink ? await run(['ready', 'q3a'], homeAt(BL)).done : null;
      const inTree = (r, d) => r.code === 1 && r.out.includes('lies inside a git working tree (' + fs.realpathSync(d) + '): keep it outside the repository') && /so it can never be committed[^\n]*\. Nothing was done\./.test(r.out);
      ok(inTree(g1, REPO) && g1.out.includes('such as ~/fleet-passwords.txt in your home folder') && inTree(g2, WT) && (!g3 || (inTree(g3, REPO) && g3.out.includes('which is ' + fs.realpathSync(FG)))) &&
        inTree(g5, GH) && g5.out.includes('your home folder is inside that tree too (a dotfiles repository?), so ~/fleet-passwords.txt is no way out. Keep it in a folder outside ' + fs.realpathSync(GH)) && /--password-file <file> or FLEET_PASSWORD_FILE/.test(g5.out) && !g5.out.includes('in your home folder (read by default)') &&
        (!g6 || (g6.code === 1 && /The passwords file \S+fleet-passwords\.txt \(the one in your home folder; --no-password-file reads none\) does not read \(ENOENT\)\. Nothing was done\./.test(g6.out))) && nG === 0 &&
        g4.code !== 1 && /lies inside a git working tree/.test(g4.out) && /Going on without it/.test(g4.out) && /\| q3a \|/.test(g4.out) && (!g7 || (/does not read \(ENOENT\)\. Going on without it/.test(g7.out) && /\| q3a \|/.test(g7.out))) &&
        !/NetG|NetW|NetGH/.test(g1.out + g2.out + g4.out + g5.out),
        'a file inside a git working tree refused before anything (a .git folder above it; a worktree\'s .git file; ' + (FLINK ? 'a link outside pointing into one, said with its real place' : 'links not made here') + '): keep it outside the repository, the home folder suggested; a home folder that is a git tree itself: a folder outside it suggested, never the home folder; ' + (blink ? 'a broken link at the default place said, not taken for none; ' : '') + 'ready says each and goes on without the file',
        g1.out.slice(0, 500) + '\n' + g5.out.slice(0, 700) + '\n' + (g6 ? g6.out.slice(0, 400) : '') + '\n' + g4.out.slice(0, 500));
      // (macOS, Linux) a file others may read: warned of, the exact chmod line; one of the owner's alone: not
      if (process.platform !== 'win32') {
        const FM = write(path.join(DIR, 'readable.txt'), 'wifi: NetM\n', 0o644);
        const m1 = await run(['ready', 'q3a', '--password-file', FM]).done;
        ok(/may be read by other users of this computer\. Make it yours alone:/.test(m1.out) && m1.out.split(/\r?\n/).includes('chmod 600 ' + FM) && fromW(m1, FM) && !/other users/.test(o1.out + o3.out),
          'a file others may read: said with the line chmod 600 <file> (the command goes on); a file of the owner\'s alone: no word', m1.out.slice(0, 600));
        // (EV review of the passwords file, finding 5: a file of another user's, and one in a folder others may change (no sticky
        // bit), warned of; a folder others may write with the sticky bit, as /tmp or /Users/Shared: no word)
        const WD = path.join(DIR, 'wdir'), SD = path.join(DIR, 'sdir');
        const FWD = write(path.join(WD, 'pw.txt'), 'wifi: NetWD\n'), FSD = write(path.join(SD, 'pw.txt'), 'wifi: NetSD\n');
        fs.chmodSync(WD, 0o777); fs.chmodSync(SD, 0o1777);
        const me = typeof process.getuid === 'function' ? process.getuid() : -1;
        let FOU = '';
        if (me === 0) { FOU = write(path.join(DIR, 'others.txt'), 'wifi: NetOU\n'); fs.chownSync(FOU, 4242, 4242); stamp.get(FOU).c = fs.statSync(FOU).ctimeMs; }
        const m2 = await run(['ready', 'q3a', '--password-file', FWD]).done, m3 = await run(['ready', 'q3a', '--password-file', FSD]).done;
        const m4 = FOU ? await run(['ready', 'q3a', '--password-file', FOU]).done : null;
        ok(m2.out.includes('is in a folder other users of this computer may change (' + WD + '): they could put another file in its place') && fromW(m2, FWD) && !/other users/.test(m3.out) && fromW(m3, FSD) &&
          (!m4 || (m4.out.includes('belongs to another user of this computer (user id 4242), who could change it') && fromW(m4, FOU))),
          'a file in a folder others may change (no sticky bit): warned of, the command goes on; the sticky bit (as /tmp): no word' + (m4 ? '; a file of another user\'s: warned of' : ' (a file of another user\'s: not made, this test is not root)'), m2.out.slice(0, 500) + '\n' + (m4 ? m4.out.slice(0, 500) : ''));
      }
      // setup with the file: nothing asked but each headset's name; the file's network joined with its password, the relay's
      // password given on the cable (DevTools over the cable, before adb goes over Wi-Fi), the day's plan said first
      const fresh = () => { fs.writeFileSync(CFG, JSON.stringify({})); fs.writeFileSync(SF, JSON.stringify({ tcpip: {}, paired: [], connected: [], woken: [], care: {} })); };
      fresh(); setFleet({ cable: [FL.q3a, FL.q3b], wifipw: sha(WPW) });
      n0 = adbLog().length;
      let r = await run(['setup', '--no-fix', '--site', HSITE, '--password-file', MAIN], {}, 300000, '\n\n\n').done;
      let Ls = adbCmds(n0), S = st();
      const fA = Ls.findIndex((l) => l.startsWith('-s ' + FL.q3a + ' forward ')), tA = Ls.indexOf('-s ' + FL.q3a + ' tcpip 5555');
      const fB = Ls.findIndex((l) => l.startsWith('-s ' + FL.q3b + ' forward ')), tB = Ls.indexOf('-s ' + FL.q3b + ' tcpip 5555');
      // (EV review of the passwords file, findings 8 and 9: the plan says the relay's password is checked from here first, and that
      // each page is held on the site in 2D for it, and how not to)
      const plan = /For each headset on the cable: its name \(Enter takes the one suggested\); joins "Venue Hall" \(wpa2, the password given\); the relay's password given on the cable \(127\.0\.0\.1:\d+, checked once from this computer before the first headset\): its page opened on 127\.0\.0\.1:\d+\/pwh\/ in 2D for it and held from this computer \(a bench headset leaves bench mode; --no-relay-password: none of this\); the day's settings read, not set \(--no-fix\); adb over Wi-Fi; 127\.0\.0\.1:\d+\/pwh\/ opened\./;
      const SITE_LINE = "The passwords file's relay (" + PWH + ') is used, not the relay of --site ' + new URL(HSITE).host + '/pwh/ (';
      ok(r.out.includes(FROM_ALL) && plan.test(r.out) && r.out.indexOf(FROM_ALL) < r.out.indexOf('Plug a headset in') && (r.out.match(/Its name \[/g) || []).length === 2 && !/The password of|\(not shown|\[y\/N\]|Type it again|Joined by hand/.test(r.out) &&
        S.care && S.care[FL.q3a] && S.care[FL.q3a].wifi.ssid === 'Venue Hall' && S.care[FL.q3b].wifi.ssid === 'Venue Hall' && (await kept('q3a')) === RPW && (await kept('q3b')) === RPW &&
        /\| q3a \|[^\n]*\| Venue Hall \|[^\n]*\| kept and accepted \|/.test(r.out) && /\| q3b \|[^\n]*\| Venue Hall \|[^\n]*\| kept and accepted \|/.test(r.out) && fA >= 0 && tA > fA && fB >= 0 && tB > fB,
        'setup with the file: From <file> (the Wi-Fi\'s name, password and security, the relay\'s password and address) and the plan for each headset said first; nothing asked but each name; both join "Venue Hall" (the file\'s password, which the stand-in checks), the relay\'s password given on the cable before adb goes over Wi-Fi, kept and accepted',
        r.out.slice(-2500) + '\n' + Ls.join('\n'));
      // fleet password --forget with the file: its relay taken (said), nothing asked
      r = await run(['password', 'q3b', '--site', HSITE, '--password-file', MAIN, '--forget'], {}, 60000).done;
      ok(r.code === 0 && r.out.includes('From ' + MAIN + ": the relay's address (" + PWH + ').') && r.out.includes(SITE_LINE) && /\| q3b \| forgotten \|/.test(r.out) && !(await kept('q3b')),
        '--forget with the file: its relay taken (From <file>: the relay\'s address (its host).), said to win over the relay of --site, the password forgotten', r.out.slice(-800));
      // --no-relay-password: not given; FLEET_WIFI_PASSWORD and --security win over the file (the From line names only the network)
      fresh(); setFleet({ cable: [FL.q3b], wifipw: sha(WPW) });
      r = await run(['setup', '--no-fix', '--name', 'q3b', '--security', 'wpa2', '--site', HSITE, '--password-file', MAIN, '--no-relay-password'], { FLEET_WIFI_PASSWORD: WPW }, 150000, '').done;
      ok(r.out.includes('From ' + MAIN + ": the Wi-Fi's name.") && /The password of "Venue Hall" is taken from the environment \(FLEET_WIFI_PASSWORD\)/.test(r.out) && /the relay's password not given \(--no-relay-password\)/.test(r.out) &&
        r.out.includes('Not taken from ' + MAIN + ': --security wins over its wifi-security; FLEET_WIFI_PASSWORD wins over its wifi-password.') &&
        !/\| relay password \|/.test(r.out) && !(await kept('q3b')) && /q3b: joined "Venue Hall"/.test(r.out) && !QUESTIONS.test(r.out),
        'setup --no-relay-password: the relay\'s password not given; FLEET_WIFI_PASSWORD and --security win over the file, said by label (From names the network alone); one headset by --name: nothing asked at all', r.out.slice(-1800));
      // one headset, the file from FLEET_PASSWORD_FILE: nothing asked at all; a word kept already checked by the page and left
      fresh(); setFleet({ cable: [FL.q3a], wifipw: sha(WPW) });
      r = await run(['setup', '--no-fix', '--name', 'q3a', '--site', HSITE], { FLEET_PASSWORD_FILE: MAIN }, 150000, '').done;
      ok(r.out.includes(FROM_ALL) && !QUESTIONS.test(r.out) && /q3a: joined "Venue Hall"/.test(r.out) && /\| q3a \|[^\n]*\| kept already, the relay takes it \(left\) \|/.test(r.out) && (await kept('q3a')) === RPW,
        'setup --name q3a with the file named in FLEET_PASSWORD_FILE: no question at all; joined; the word the page kept checked on the relay and left', r.out.slice(-1500));
      // (EV review of the passwords file, finding 16) an open network from the file (wifi-security: open): joined, nothing asked
      const OPENF = write(path.join(DIR, 'open.txt'), 'wifi: Open Hall\nwifi-security: OPEN\n');
      fresh(); setFleet({ cable: [FL.q3b] });
      r = await run(['setup', '--no-fix', '--name', 'q3b', '--password-file', OPENF], {}, 150000, '').done;
      ok(r.out.includes('From ' + OPENF + ": the Wi-Fi's name and security.") && r.out.includes('joins "Open Hall" (open)') && /q3b: joined "Open Hall"/.test(r.out) && !QUESTIONS.test(r.out) && (st().care || {})[FL.q3b] && st().care[FL.q3b].wifi.ssid === 'Open Hall',
        'setup with wifi-security: open in the file: the open network joined, no password asked or sent, nothing asked at all', r.out.slice(-1200));
      // (findings 9 and 16) a stale relay-password in the file: stopped by this computer's check before the first headset, with how
      // to go on without it; FLEET_RELAY_PASSWORD wins over it (said by label) and is the one given
      const STALE = write(path.join(DIR, 'stale.txt'), 'wifi: Venue Hall\nwifi-password: ' + WPW + '\nrelay-password: ' + OLD + '\nrelay: ' + PWB + '\n');
      fresh(); setFleet({ cable: [FL.q3a], wifipw: sha(WPW) });
      n0 = adbLog().length;
      const rS = await run(['setup', '--no-fix', '--name', 'q3a', '--site', HSITE, '--password-file', STALE], {}, 60000, '').done;
      const nS = touched(adbCmds(n0)).length;
      PWR.fails = 0;
      const rE = await run(['setup', '--no-fix', '--name', 'q3a', '--site', HSITE, '--password-file', STALE], { FLEET_RELAY_PASSWORD: RPW }, 150000, '').done;
      ok(rS.code === 1 && /says this is not its password \(checked from this computer\): no headset was touched/.test(rS.out) && rS.out.includes('Run again with --no-relay-password to set up the headsets without it (or correct relay-password in ' + STALE + ').') &&
        !/joining|joined/.test(rS.out) && nS === 0 && rE.out.includes('Not taken from ' + STALE + ': FLEET_RELAY_PASSWORD wins over its relay-password.') && /q3a: joined "Venue Hall"/.test(rE.out) &&
        /\| q3a \|[^\n]*\| (kept and accepted|kept already, the relay takes it \(left\)) \|/.test(rE.out) && (await kept('q3a')) === RPW && !QUESTIONS.test(rS.out + rE.out),
        'a stale relay-password in the file: setup stops at this computer\'s check before any headset, saying to run again with --no-relay-password (or to correct the file); FLEET_RELAY_PASSWORD wins over it, said by label, and is the one kept',
        rS.out.slice(-700) + '\n' + rE.out.slice(-900));
      PWR.fails = 0;
      // (findings 1 and 16) the old one-line file (no label) still read by setup, said as such; fleet password takes nothing from it
      const LEG = write(path.join(DIR, 'legacy.txt'), WPW + '\n');
      fresh(); setFleet({ cable: [FL.q3b], wifipw: sha(WPW) });
      r = await run(['setup', '--no-fix', '--name', 'q3b', '--ssid', 'Venue Hall', '--password-file', LEG], {}, 150000, '').done;
      const rL = await run(['password', 'q3b', '--site', HSITE, '--yes', '--password-file', LEG], {}, 30000, '').done;
      ok(r.out.includes('From ' + LEG + ": the Wi-Fi's password (read as the old file without labels: its first line).") && /q3b: joined "Venue Hall"/.test(r.out) && !QUESTIONS.test(r.out) &&
        rL.code === 1 && /never read from an input that is not a terminal/.test(rL.out) && !/From /.test(rL.out),
        'the old one-line file: setup joins with its line as the Wi-Fi password, said as the old one-line file, nothing asked; fleet password takes nothing from it (no From line; no terminal here, so refused as before)', r.out.slice(-900) + '\n' + rL.out.slice(-500));
      // fleet password with the file: no question with --yes; over Wi-Fi without it only the caveat's; FLEET_RELAY_PASSWORD and
      // --relay win (the variable's word is the one checked: wrong here, stopped at this computer)
      X.named();
      r = await run(['password', 'q3b', '--site', HSITE, '--password-file', MAIN, '--yes']).done;
      const rW = await run(['password', 'q2a', '--site', HSITE], { FLEET_PASSWORD_FILE: MAIN }, 60000, 'y\n').done;
      n0 = adbLog().length;
      const rV = await run(['password', 'q2b', '--site', HSITE, '--relay', PWB, '--password-file', MAIN, '--yes'], { FLEET_RELAY_PASSWORD: ENVW }).done;
      ok(r.code === 0 && r.out.includes('From ' + MAIN + ": the relay's password and address (" + PWH + ').') && r.out.includes(SITE_LINE) && !QUESTIONS.test(r.out) && /\| q3b \| kept and accepted \|/.test(r.out) && (await kept('q3b')) === RPW &&
        rW.code === 0 && (rW.out.match(/\[y\/N\]/g) || []).length === 1 && /Give the relay's password to q2a \(over Wi-Fi: q2a\)\?/.test(rW.out) && !/\(not shown/.test(rW.out) && (await kept('q2a')) === RPW &&
        rV.code === 1 && /says this is not its password \(checked from this computer\)/.test(rV.out) && !rV.out.includes('From ') && rV.out.includes('Not taken from ' + MAIN + ': --relay wins over its relay; FLEET_RELAY_PASSWORD wins over its relay-password.') &&
        touched(adbCmds(n0)).length === 0 && !(await kept('q2b')),
        'fleet password with the file: --yes asks nothing; over Wi-Fi without it the caveat\'s question alone; FLEET_RELAY_PASSWORD and --relay win over the file (nothing taken from it, the variable\'s wrong word stopped at this computer)', r.out.slice(-900) + '\n' + rW.out.slice(-900) + '\n' + rV.out.slice(-600));
      // the console: the file read as it starts; Relay password's question offers it as a button that sends no password
      await run(['password', 'q3a', 'q3b', '--site', HSITE, '--password-file', MAIN, '--forget', '--yes'], {}, 90000).done;
      X.named();
      const cstart = async (args) => {
        const c = run(['console', '--every', '2', '--site', HSITE].concat(args), {}, 400000, null);
        for (let i = 0; i < 100 && !/Console: http:\/\/127\.0\.0\.1:\d+\/c\/[0-9a-f]{48}\//.test(c.so) && c.code == null; i++) await sleep(200);
        return Object.assign(c, { m: /Console: (http:\/\/127\.0\.0\.1:(\d+))\/c\/([0-9a-f]{48})\//.exec(c.so) });
      };
      for (const withFile of [true, false]) {
        const cc = await cstart(withFile ? ['--password-file', MAIN] : ['--no-password-file', '--relay', PWB]);
        const cxp = await browser.newContext({ viewport: { width: 1400, height: 900 } });
        try {
          const pg = await cxp.newPage(), posts = [];
          pg.on('console', (m) => pageLog.push(m.text())); pg.on('pageerror', (e) => pageLog.push(String(e && e.message)));
          pg.on('request', (q) => { if (q.method() === 'POST') posts.push(q.postData() || ''); });
          await pg.goto(cc.m[1] + '/c/' + cc.m[3] + '/');
          await pg.waitForFunction(() => document.querySelectorAll('#rows tr').length === 4, null, { timeout: 30000 });
          const stateOf = () => pg.evaluate(() => fetch('api/state', { cache: 'no-store' }).then((x) => x.text()));
          const S0 = await stateOf(); states.push(S0);
          const J0 = JSON.parse(S0);
          await pg.selectOption('#preset', '\u0000typed');
          await pg.fill('#typed', HSITE);
          await pg.click('#rows tr[data-name="q3a"] details.more summary'); await pg.click('#rows tr[data-name="q3a"] details.more button[data-act="password"]'); await pg.waitForSelector('#ask:not([hidden])');
          const dlg = await pg.evaluate(() => { const b = document.getElementById('askFile'); return { shown: !b.hidden, text: b.textContent, focus: document.activeElement === b, field: !!document.getElementById('askPw'), q: document.getElementById('askText').textContent }; });
          // (EV review of the passwords file, finding 2: the console page's own text and every field's value, read for the secrecy
          // proof with the dialog open and again at the end)
          const pageText = () => pg.evaluate(() => document.body.innerText + '\n' + [...document.querySelectorAll('input, textarea, select')].map((e) => e.value).join('\n')).catch(() => '');
          pageSeen.push(await pageText());
          const post = (b) => pg.evaluate((x) => fetch('api/act', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(x) }).then(async (q) => [q.status, await q.text()]), b);
          if (withFile) {
            const k = J0.log.length ? J0.log[0].id : 0, p0 = posts.length;
            await pg.click('#askFile');
            let E = null;
            for (let t = Date.now(); !E && Date.now() - t < 60000; await sleep(500)) { const T = await stateOf(); states.push(T); E = JSON.parse(T).log.find((x) => x.what === 'Relay password' && x.id > k && x.done) || null; }
            const sent = posts.slice(p0).filter((x) => /"what":"password"/.test(x));
            const both = await post({ sure: true, names: ['q3b'], what: 'password', url: HSITE, fromFile: true, pw: 'abcd1234' });
            ok(J0.pwFile === MAIN && J0.pwFileName === 'fleet-passwords.txt' && J0.pwRelay === new URL(PWB).host && dlg.shown && dlg.text === 'Use the password from fleet-passwords.txt' && dlg.focus && dlg.field && dlg.q.includes('or use the one in ' + MAIN) &&
              cc.out.includes('From ' + MAIN + ": the relay's password and address (" + PWH + '). Relay password offers it as a button') && cc.out.includes(SITE_LINE) && sent.length === 1 && JSON.parse(sent[0]).fromFile === true && !('pw' in JSON.parse(sent[0])) &&
              E && !E.failed.length && E.lines.includes('q3a: relay password: kept and accepted, the page uses ' + new URL(PWB).host + ' now.') && (await kept('q3a')) === RPW && !(await pg.$('#askPw')) &&
              both[0] === 400 && /The password typed or the passwords file's, not both/.test(both[1]) && !(await kept('q3b')),
              'the console with the file: read as it starts (its path in the state, never the password); Relay password\'s question offers "Use the password from fleet-passwords.txt" (focused, the typed field beside it); pressed: the post carries no password, the console gives its own copy: kept and accepted on q3a; a post with both refused',
              JSON.stringify(dlg) + '\n' + JSON.stringify(E) + '\n' + sent.join('\n') + '\n' + JSON.stringify(both));
          } else {
            const no = await post({ sure: true, names: ['q3b'], what: 'password', url: HSITE, fromFile: true });
            ok(J0.pwFile === '' && !dlg.shown && dlg.field && !dlg.q.includes('or use the one in') && no[0] === 400 && /read no relay-password from a passwords file as it started: type the password/.test(no[1]) && !/From /.test(cc.out),
              'the console with --no-password-file: no file read, no button (the typed field alone); a post asking for the file\'s refused', JSON.stringify(dlg) + '\n' + JSON.stringify(no));
            await pg.keyboard.press('Escape');
          }
          states.push(await stateOf());
          pageSeen.push(await pageText(), ...posts);
        } finally { await cxp.close(); try { cc.ch.kill('SIGINT'); } catch {} await cc.done; }
      }
      // (finding 16) the console with the old one-line file: nothing taken from it (no From line), no button; it starts as before
      const cl = await cstart(['--password-file', LEG]);
      const clOk = !!cl.m && !/From /.test(cl.out);
      try { cl.ch.kill('SIGINT'); } catch {}
      await cl.done;
      ok(clOk, 'the console with the old one-line file: it starts, nothing taken from the file (it holds no relay-password)', cl.out.slice(-600));
      // THE SECRECY PROOF, extended to the file: its four words (the Wi-Fi's password, the relay's with quotes, a backslash, a
      // dollar, a space, a per cent sign and an accented letter, the old one on a comment and the faulty lines, the wrong one in
      // FLEET_RELAY_PASSWORD), each in the relaypw round's forms, in no output of the round's runs, adb command line, adb's
      // environment or argument, address a page was given or a relay saw, message of the pages or the console's, console state or
      // What was done, file under the run's folders or new in the temporary folder, but the passwords files themselves; and each
      // passwords file's bytes and modification time unchanged after every run
      const formsOf = (p) => [...new Set([p, JSON.stringify(p).slice(1, -1), encodeURIComponent(p), "'" + p.replace(/'/g, "'\\''") + "'", p.replace(/'/g, "'\\''"),
        p.replace(/([\\'"$`\s])/g, '\\$1'), Buffer.from(p).toString('base64'), Buffer.from(p, 'latin1').toString('base64')])];
      // (EV review of the passwords file, finding 2: a cut-off, partly masked or case-changed copy too: each word's first six
      // characters, its random end, and the whole word in lower and upper case)
      const partsOf = (p) => [p.slice(0, 6), p.slice(-9), p.toLowerCase(), p.toUpperCase()];
      const FORMS = [WPW, RPW, OLD, ENVW].flatMap((p) => formsOf(p).concat(partsOf(p))), hit = (t) => FORMS.some((f) => String(t).includes(f));
      const bytes = FORMS.flatMap((f) => [Buffer.from(f), Buffer.from(f, 'latin1')]);
      const fileHit = (f) => { try { if (fs.statSync(f).size > (32 << 20)) return false; const b = fs.readFileSync(f); return bytes.some((x) => b.includes(x)); } catch { return false; } };
      const walk = (d, L, cap) => { let es = []; try { es = fs.readdirSync(d, { withFileTypes: true }); } catch { return; } for (const e of es) { if (L.length >= cap) return; const f = path.join(d, e.name); if (e.isDirectory()) walk(f, L, cap); else if (e.isFile()) L.push(f); } };
      const outs = SPAWNED.slice(runs0).map((x) => x.out).join('\n'), files = [], tmpNew = [];
      walk(RUN, files, 50000);
      for (const e of fs.readdirSync(os.tmpdir())) {
        if (tmp0.has(e) || /playwright|chromium/i.test(e)) continue;
        const f = path.join(os.tmpdir(), e);
        try { const s2 = fs.lstatSync(f); if (s2.isDirectory()) walk(f, tmpNew, 5000); else if (s2.isFile()) tmpNew.push(f); } catch {}
      }
      const inFiles = files.filter((f) => !PWFILES.includes(f) && !f.startsWith(PROBE + path.sep)).filter(fileHit).map((f) => path.relative(RUN, f)), inTmp = tmpNew.filter(fileHit);
      const seen = fs.existsSync(SEEN) ? fs.readFileSync(SEEN, 'utf8').slice(seen0) : '';
      const addrs = urls.concat(PWR.log.map((x) => x.url), reqs);
      ok(!hit(outs) && !hit(adbLog()) && seen === '' && !addrs.some(hit) && !pageLog.some(hit) && !states.some(hit) && !pageSeen.some(hit) && !inFiles.length && !inTmp.length && !changed &&
        PWFILES.length >= 10 && files.some((f) => f.endsWith('adb.json')) && urls.length > 5 && SPAWNED.length - runs0 > 25 && formsOf(RPW).length >= 8 && pageSeen.length >= 4,
        'THE SECRECY PROOF with the passwords file: four words, each in up to ' + (formsOf(RPW).length + 4) + ' forms (its first six characters, its random end, lower and upper case among them), in no output of ' + (SPAWNED.length - runs0) + ' runs, no adb command line, adb\'s environment, argument or standard input (inside a longer value too), no address a page was given or a relay saw, no message of ' + pageLog.length + ' from the pages, no console state or What was done (' + states.length + ' read), no text, field or post of the console page (' + pageSeen.length + '), no file under the run\'s folders but the ' + PWFILES.length + ' passwords files (' + files.length + ' files), none new in the temporary folder (' + tmpNew.length + '); each passwords file\'s bytes, modification and change times unchanged and nothing new beside it after every run',
        JSON.stringify({ out: hit(outs), adb: hit(adbLog()), seen, addrs: addrs.filter(hit).length, page: pageLog.filter(hit).length, states: states.filter(hit).length, pageSeen: pageSeen.filter(hit).length, inFiles, inTmp, changed }));
    } finally { PWR.pw = PW0; PWR.fails = 0; setFleet({}); await X.close(); }
  }

  if (want('kit')) {
    console.log('The event kit: its manifest, its parts, a whole run from stand-ins, and the console\'s Start a room, End of day and --open-browser (EV kit, SPEC 42.15)');
    const KITD = path.join(HERE, 'kit'), ROOTD = path.resolve(HERE, '..', '..', '..');
    const K = await import(pathToFileURL(path.join(KITD, 'kit.mjs')).href);
    const FLM = await import(pathToFileURL(path.join(HERE, 'fleet.mjs')).href);
    // (1) the manifest against what the tools import and serve, and the launchers against the manifest
    const man = K.parseManifest(fs.readFileSync(path.join(KITD, 'manifest.txt'), 'utf8'));
    const rel = (p) => path.relative(ROOTD, p).split(path.sep).join('/');
    const need = new Set(['tools/bench/adb/kit/manifest.txt', 'tools/bench/adb/kit/kit.mjs', 'tools/bench/adb/kit/event-kit.sh', 'tools/bench/adb/kit/event-kit.ps1', 'tools/bench/adb/kit/event-kit.cmd']);
    const seenMods = new Set(), walk = (f) => {
      if (seenMods.has(f)) return; seenMods.add(f); need.add(rel(f));
      const t = fs.readFileSync(f, 'utf8');
      for (const m of t.matchAll(/(?:from\s+|import\()\s*'(\.\.?\/[^']+)'/g)) walk(path.resolve(path.dirname(f), m[1]));
    };
    walk(path.join(HERE, 'adb.mjs')); walk(path.join(HERE, 'console.mjs')); walk(path.join(KITD, 'kit.mjs'));
    const cm = fs.readFileSync(path.join(HERE, 'console.mjs'), 'utf8'), fb = /const FILES = \{([\s\S]*?)\n\};/.exec(cm)[1];
    for (const m of fb.matchAll(/path\.join\((HERE|ROOT), ([^\]]+?)\)/g)) need.add(rel(path.join(m[1] === 'HERE' ? HERE : ROOTD, ...[...m[2].matchAll(/'([^']+)'/g)].map((x) => x[1]))));
    for (const m of fs.readFileSync(path.join(ROOTD, 'headsets.css'), 'utf8').matchAll(/url\(([^)]+)\)/g)) need.add(m[1].replace(/['"]/g, ''));
    const missing = [...need].filter((f) => !man.files.includes(f)), absent = man.files.filter((f) => !fs.existsSync(path.join(ROOTD, f)));
    const SH = fs.readFileSync(path.join(KITD, 'event-kit.sh'), 'utf8'), PS = fs.readFileSync(path.join(KITD, 'event-kit.ps1'), 'utf8'), CMD = fs.readFileSync(path.join(KITD, 'event-kit.cmd'), 'utf8');
    const ascii = (t) => !/[^\x09\x0a\x0d\x20-\x7e]/.test(t);
    const shOk = (() => { try { execFileSync('sh', ['-n', path.join(KITD, 'event-kit.sh')], { stdio: 'pipe' }); return true; } catch { return false; } })();
    const psCode = PS.split('\n').filter((l) => !/^\s*#/.test(l)).join('\n');
    ok(!missing.length && !absent.length && /^22\.\d+\.\d+$/.test(man.node) && man.files.length === new Set(man.files).size &&
      SH.includes(K.DEFAULT_BASE) && PS.includes(K.DEFAULT_BASE) && CMD.includes(K.DEFAULT_BASE + 'tools/bench/adb/kit/event-kit.ps1') && SH.includes('tools/bench/adb/kit/manifest.txt') && PS.includes('tools/bench/adb/kit/manifest.txt') &&
      ascii(SH) && ascii(PS) && ascii(CMD) && shOk && !/\bexit\b/i.test(psCode) && /^event_kit_main "\$@"\s*$/m.test(SH.trim().split('\n').pop()),
      'the manifest lists every module the tools import, every file the console serves and the stylesheet names, each in the repository, Node 22 pinned; the launchers fetch it from the same branch as kit.mjs, plain ASCII, sh -n clean, no exit in the PowerShell (iex), the sh one function called on its last line',
      JSON.stringify({ missing, absent, node: man.node, shOk }));
    let badMan = 0;
    for (const t of ['node 22.1.0\nfile ../x', 'node 22.1.0\nfile /etc/passwd', 'node 20.1.0\nfile a', 'file a', 'node 22.1.0\nfile a\nfile a', 'node 22.1.0\nfile a\\b']) { try { K.parseManifest(t); } catch { badMan++; } }
    ok(badMan === 6, 'the manifest: a path up or absolute, another Node, no node line, a file twice, a backslash: each refused');
    // (EV kit review, findings 2 and 3) one commit for the whole run; Node unpacked beside and renamed into place
    // (the owner, 17 December 2026: the kit from "The main branch"; dev's raw files only through EVENT_KIT_BASE, for a trial)
    const FAKE = 'c0ffee'.repeat(6) + 'c0ff', GHAPI = 'https://api.github.com/repos/unfriend/airportnetworks/commits/';
    const code = (t) => t.split('\n').filter((l) => !/^\s*(#|rem\b)/.test(l)).join('\n');
    ok(K.DEFAULT_BASE === 'https://raw.githubusercontent.com/unfriend/airportnetworks/main/' && K.DEV_BASE === 'https://raw.githubusercontent.com/unfriend/airportnetworks/dev/' &&
      K.atCommit(K.DEFAULT_BASE, FAKE) === K.DEFAULT_BASE.replace(/main\/$/, FAKE + '/') && K.atCommit(K.DEV_BASE, FAKE) === K.DEV_BASE.replace(/dev\/$/, FAKE + '/') && K.atCommit('https://example.org/files/', FAKE) === 'https://example.org/files/' && K.atCommit(K.DEFAULT_BASE, 'main') === K.DEFAULT_BASE &&
      K.branchOf(K.DEFAULT_BASE) === 'main' && K.branchOf(K.DEV_BASE) === 'dev' && K.branchOf('https://example.org/files/') === '' &&
      ![SH, PS, CMD].some((t) => /airportnetworks\/dev\b/.test(code(t))) && SH.includes('sh -c "$(curl -fsSL ' + K.DEFAULT_BASE + 'tools/bench/adb/kit/event-kit.sh)"') && PS.includes('irm -UseBasicParsing ' + K.DEFAULT_BASE + 'tools/bench/adb/kit/event-kit.ps1 | iex') &&
      SH.includes('sha_of_branch "' + GHAPI + '$BR"') && SH.includes('case $BASE in "$DEFAULT") BR=main ;; "${DEFAULT%main/}dev/") BR=dev ;; esac') && SH.includes('FROM=${BASE%"$BR"/}$c/') &&
      PS.includes("-Uri ('" + GHAPI + "' + $br)") && PS.includes("if ($base -eq $default) { $br = 'main' } elseif ($base -eq ($default.Substring(0, $default.Length - 5) + 'dev/')) { $br = 'dev' }") &&
      /--commit "\$COMMIT"/.test(SH) && /\$a \+= @\('--commit', \$commit\)/.test(PS) &&
      /-C "\$UN"/.test(SH) && /mv "\$UN\/node-v/.test(SH) && /! "\$NODE" -v/.test(SH) && /-C \$un;/.test(PS) && /Move-Item -Path \(Join-Path \$un/.test(PS),
      'one commit for the whole run: the launchers ask GitHub which commit main is at (dev when EVENT_KIT_BASE names dev\'s raw files, a trial) and fetch the manifest and kit.mjs from it, kit.mjs takes it as --commit (only on a main or dev base); no launcher\'s code names dev\'s files; Node unpacked beside and renamed into place, one that does not answer fetched again');
    // (a shortcut never keeps dev's base: a trial is the line each time, and a laptop set up while the default was dev goes over to main)
    const SCK = path.join(RUN, 'kitsc'), xdg0 = process.env.XDG_DATA_HOME, scRead = (b) => K.shortcuts(SCK, { base: b, desktop: path.join(RUN, 'kitscdesk'), defaultKit: SCK }).map((f) => fs.readFileSync(f, 'utf8')).join('\n');
    let scDev = '', scMain = '', scOther = '';
    process.env.XDG_DATA_HOME = path.join(RUN, 'kitscdata');
    try { fs.mkdirSync(SCK, { recursive: true }); scDev = scRead(K.DEV_BASE); scMain = scRead(K.DEFAULT_BASE); scOther = scRead('https://example.org/kit/'); } finally { if (xdg0 === undefined) delete process.env.XDG_DATA_HOME; else process.env.XDG_DATA_HOME = xdg0; }
    ok(scDev && !scDev.includes('EVENT_KIT_BASE') && scMain && !scMain.includes('EVENT_KIT_BASE') && scOther.includes('EVENT_KIT_BASE') && scOther.includes('https://example.org/kit/'),
      'the shortcut: dev\'s base and main\'s never kept in it (it takes main), another base kept', JSON.stringify({ scDev, scOther }));
    const pwsh = (() => { for (const p of [process.env.PWSH || '', 'pwsh']) { if (!p) continue; try { execFileSync(p, ['-NoProfile', '-Command', '1'], { stdio: 'pipe', env: Object.assign({}, process.env, { DOTNET_SYSTEM_GLOBALIZATION_INVARIANT: '1' }) }); return p; } catch {} } return ''; })();
    if (pwsh) {
      const r = execFileSync(pwsh, ['-NoProfile', '-Command', "$e = $null; $t = $null; [void][System.Management.Automation.Language.Parser]::ParseFile('" + path.join(KITD, 'event-kit.ps1').replace(/'/g, "''") + "', [ref]$t, [ref]$e); $e.Count"], { encoding: 'utf8', env: Object.assign({}, process.env, { DOTNET_SYSTEM_GLOBALIZATION_INVARIANT: '1' }) }).trim();
      ok(r === '0', 'event-kit.ps1 parses in PowerShell (' + pwsh + ') with no error', r);
    } else console.log('  (no pwsh here: event-kit.ps1 checked as text only; PWSH=<path> names one)');
    // (2) the zip reader: stored and deflated entries, a mode, a link; an entry outside the folder refused
    const zipOf = (entries) => {
      const loc = [], cen = [];
      let off = 0;
      for (const e of entries) {
        const name = Buffer.from(e.name), data = Buffer.from(e.data || ''), def = e.deflate ? zlib.deflateRawSync(data) : data, crc = zlib.crc32 ? zlib.crc32(data) >>> 0 : 0;
        const h = Buffer.alloc(30); h.writeUInt32LE(0x04034b50, 0); h.writeUInt16LE(20, 4); h.writeUInt16LE(e.deflate ? 8 : 0, 8); h.writeUInt32LE(crc, 14); h.writeUInt32LE(def.length, 18); h.writeUInt32LE(data.length, 22); h.writeUInt16LE(name.length, 26);
        const c = Buffer.alloc(46); c.writeUInt32LE(0x02014b50, 0); c.writeUInt16LE(0x031e, 4); c.writeUInt16LE(20, 6); c.writeUInt16LE(e.deflate ? 8 : 0, 10); c.writeUInt32LE(crc, 16); c.writeUInt32LE(def.length, 20); c.writeUInt32LE(data.length, 24);
        c.writeUInt16LE(name.length, 28); c.writeUInt32LE(((e.mode || 0o100644) << 16) >>> 0, 38); c.writeUInt32LE(off, 42);
        loc.push(h, name, def); cen.push(c, name); off += 30 + name.length + def.length;
      }
      const cd = Buffer.concat(cen), end = Buffer.alloc(22); end.writeUInt32LE(0x06054b50, 0); end.writeUInt16LE(entries.length, 8); end.writeUInt16LE(entries.length, 10); end.writeUInt32LE(cd.length, 12); end.writeUInt32LE(off, 16);
      return Buffer.concat([...loc, cd, end]);
    };
    const ZD = path.join(RUN, 'kitzip');
    const made = K.unzip(zipOf([{ name: 'platform-tools/', mode: 0o40755 }, { name: 'platform-tools/adb', data: '#!/bin/sh\necho adb\n', deflate: true, mode: 0o100755 }, { name: 'platform-tools/source.properties', data: 'Pkg.Revision=37.0.3\n' },
      { name: 'platform-tools/lib/l.so', data: 'x'.repeat(5000), deflate: true }, { name: 'platform-tools/adb2', data: 'adb', mode: 0o120777 }]), ZD);
    let outside = '', linkOut = '';
    try { K.unzip(zipOf([{ name: '../evil', data: 'x' }]), path.join(RUN, 'kitzip2')); } catch (e) { outside = e.message; }
    try { K.unzip(zipOf([{ name: 'l', data: '../../etc', mode: 0o120777 }]), path.join(RUN, 'kitzip3')); } catch (e) { linkOut = e.message; }
    const st = fs.statSync(path.join(ZD, 'platform-tools', 'adb'));
    ok(made.length === 4 && fs.readFileSync(path.join(ZD, 'platform-tools', 'lib', 'l.so'), 'utf8') === 'x'.repeat(5000) && (process.platform === 'win32' || ((st.mode & 0o777) === 0o755 && fs.readlinkSync(path.join(ZD, 'platform-tools', 'adb2')) === 'adb')) &&
      /outside the folder/.test(outside) && /outside the folder/.test(linkOut) && !fs.existsSync(path.join(RUN, 'evil')),
      'the zip reader: stored and deflated entries, adb\'s x bit, a link kept; an entry or a link outside the folder refused', JSON.stringify({ made, outside, linkOut }));
    // (3) Google's list: the stable channel's newest for this system, never a preview
    const XML = (rows) => '<sdk:sdk-repository><channel id="channel-0">stable</channel><channel id="channel-2">dev</channel>' + rows.map(([ch, rv, host, sha]) =>
      '<remotePackage path="platform-tools"><revision><major>' + rv[0] + '</major><minor>' + rv[1] + '</minor><micro>' + rv[2] + '</micro></revision><channelRef ref="' + ch + '"/><archives><archive><complete><size>123</size><checksum>' + sha + '</checksum><url>platform-tools_r' + rv.join('.') + '-' + host + '.zip</url></complete><host-os>' + host + '</host-os></archive></archives></remotePackage>').join('') +
      '<remotePackage path="build-tools;1"><channelRef ref="channel-0"/></remotePackage></sdk:sdk-repository>';
    const sha40 = (c) => c.repeat(40);
    const pk = K.pickPlatformTools(XML([['channel-2', [38, 0, 0], 'linux', sha40('a')], ['channel-0', [37, 0, 3], 'linux', sha40('b')], ['channel-0', [36, 9, 9], 'linux', sha40('c')], ['channel-0', [37, 0, 9], 'darwin', sha40('d')]]), 'linux');
    ok(pk && pk.rev === '37.0.3' && pk.sha1 === sha40('b') && pk.url === 'platform-tools_r37.0.3-linux.zip' && K.pickPlatformTools(XML([['channel-2', [38, 0, 0], 'windows', sha40('a')]]), 'windows') === null,
      "Google's list: the stable channel's newest for this system (a newer preview and another system's left), none when only a preview has it", JSON.stringify(pk));
    // (4) the passwords file's report: which labels hold a value, never a value
    const SECRET = 'kQ7-kit-secret-' + crypto.randomBytes(4).toString('hex');
    const r0 = K.pwReport(K.PW_TEMPLATE, FLM.pwFileParse), r1 = K.pwReport(K.PW_TEMPLATE.replace('wifi:', 'wifi: Venue').replace('wifi-password:', 'wifi-password: ' + SECRET).replace('relay-password:', 'relay-password: ' + SECRET + 'r'), FLM.pwFileParse);
    ok(!r0.ok && r0.lines.filter((l) => /EMPTY/.test(l)).length === 3 && r0.lines[r0.lines.length - 1] === 'Until every line above is fixed, the tools take nothing from this file, its filled lines neither.' && r1.ok && r1.lines.join() === 'wifi: filled,wifi-password: filled,relay-password: filled' && !JSON.stringify(r1).includes(SECRET) && !/[^\x09\x0a\x0d\x20-\x7e]/.test(K.PW_TEMPLATE),
      'the passwords file made with its labels alone: each said EMPTY, and that nothing in it is taken until each is fixed; filled: each said filled, no value anywhere in the report', JSON.stringify([r0, r1]));
    // (5) a whole run from stand-ins: the files from a local server (as the main branch would serve them), Google's list and a
    // platform-tools zip of the test's, a home of the run's; no terminal, so nothing is asked and no editor opened
    const KH = path.join(RUN, 'kithome'), KK = path.join(KH, 'kit'), SDKZ = zipOf([{ name: 'platform-tools/', mode: 0o40755 }, { name: 'platform-tools/adb', data: '#!/bin/sh\necho "Android Debug Bridge (stand-in)"\n', mode: 0o100755 }, { name: 'platform-tools/source.properties', data: 'Pkg.Revision=37.0.3\n' }]);
    const SDKSHA = crypto.createHash('sha1').update(SDKZ).digest('hex'), served = [];
    const ksrv = http.createServer((req, res) => {
      const u = decodeURIComponent(req.url.split('?')[0]); served.push(u);
      if (u === '/sdk/repository2-1.xml') { res.writeHead(200); return res.end(XML([['channel-0', [37, 0, 3], { darwin: 'macosx', win32: 'windows' }[process.platform] || 'linux', SDKSHA]]).replace('<size>123</size>', '<size>' + SDKZ.length + '</size>')); }
      if (/^\/sdk\/platform-tools_r37\.0\.3-\w+\.zip$/.test(u)) { res.writeHead(200); return res.end(SDKZ); }
      const f = path.join(ROOTD, ...u.replace(/^\/[^/]+\//, '').split('/'));
      const pre = u.startsWith('/main/') ? '/main/' : u.startsWith('/' + FAKE + '/') ? '/' + FAKE + '/' : '';
      if (!pre || !man.files.includes(u.slice(pre.length)) || !fs.existsSync(path.join(ROOTD, ...u.slice(pre.length).split('/')))) { res.writeHead(404); return res.end(); }
      res.writeHead(200); res.end(fs.readFileSync(f));
    });
    await new Promise((r) => ksrv.listen(0, '127.0.0.1', r));
    const KB = 'http://127.0.0.1:' + ksrv.address().port + '/';
    fs.mkdirSync(KK, { recursive: true });
    fs.copyFileSync(path.join(KITD, 'manifest.txt'), path.join(KK, 'manifest.txt'));
    const kitRun = (more = [], env = {}) => new Promise((res) => {
      const ch = spawn(process.execPath, [path.join(KITD, 'kit.mjs'), '--kit', KK, '--base', KB + 'main/', '--no-console'].concat(more), { stdio: ['ignore', 'pipe', 'pipe'],
        env: Object.assign({}, process.env, { HOME: KH, USERPROFILE: KH, XDG_DATA_HOME: '', XDG_CONFIG_HOME: '', APPDATA: path.join(KH, 'AppData'), LOCALAPPDATA: path.join(KH, 'Local'), FLEET_PASSWORD_FILE: '', EVENT_KIT_SDK: KB + 'sdk/' }, env) });
      let out = ''; ch.stdout.on('data', (d) => { out += d; }); ch.stderr.on('data', (d) => { out += d; });
      ch.on('exit', (code) => { outputs.push(out); res({ code, out }); });
    });
    try {
      const k1 = await kitRun([], {});
      const PWF = path.join(KH, 'fleet-passwords.txt'), pst = fs.existsSync(PWF) ? fs.statSync(PWF) : null;
      const appOk = man.files.every((f) => fs.existsSync(path.join(KK, 'app', ...f.split('/'))) && fs.readFileSync(path.join(KK, 'app', ...f.split('/'))).equals(fs.readFileSync(path.join(ROOTD, ...f.split('/')))));
      const adbx = K.adbIn(KK), sc = process.platform === 'darwin' ? path.join(KH, 'Desktop', 'Event console.command') : process.platform === 'win32' ? path.join(KH, 'Desktop', 'Event console.cmd') : path.join(KK, 'event-console.sh');
      const desk = path.join(KH, '.local', 'share', 'applications', 'networks-event-console.desktop');
      const scT = fs.existsSync(sc) ? fs.readFileSync(sc, 'utf8') : '', fw = fs.existsSync(path.join(KK, 'fleet')) ? fs.readFileSync(path.join(KK, 'fleet'), 'utf8') : '';
      ok(k1.code === 0 && appOk && fs.existsSync(adbx) && pst && fs.readFileSync(PWF, 'utf8') === K.PW_TEMPLATE && (process.platform === 'win32' || (pst.mode & 0o777) === 0o600) &&
        (k1.out.match(/: EMPTY: write its value, or delete the line/g) || []).length === 3 && /Made with its labels only \(yours alone\)/.test(k1.out) && /Not in a terminal: write it later, then run this again\./.test(k1.out) && /37\.0\.3, its SHA-1 as Google lists it\./.test(k1.out) &&
        scT.includes(path.join(KK, 'app', 'tools', 'bench', 'adb', 'kit', 'event-kit.sh')) && scT.includes('EVENT_KIT_HOME=') && scT.includes('EVENT_KIT_BASE=') && (process.platform !== 'linux' || /Exec=".*event-console\.sh"/.test(fs.readFileSync(desk, 'utf8'))) &&
        /fleet "\$@"/.test(fw) && served.includes('/sdk/repository2-1.xml') && served.some((u) => /^\/sdk\/platform-tools_r37\.0\.3-\w+\.zip$/.test(u)) && /No headset is named on this computer yet/.test(k1.out) && /The console is not started \(--no-console\)/.test(k1.out) && !fs.readdirSync(KK).some((f) => /\.(new|old)-\d+$/.test(f)),
        'a whole run from stand-ins: every file of the manifest as served, adb from the list (its SHA-1 checked), the passwords file made with its labels alone (600), not opened without a terminal; the shortcut and the fleet command made; no headset named, said; nothing left aside',
        k1.out.slice(-2500));
      // again: everything up to date; then a damaged zip refused (adb kept); then the files' server gone: the tools as they were
      const s2 = served.length, k2 = await kitRun(['--commit', FAKE]), s2f = served.slice(s2).filter((u) => !u.startsWith('/sdk/'));
      const kBad = await kitRun(['--commit', 'main']);
      fs.writeFileSync(path.join(KK, 'platform-tools', 'source.properties'), 'Pkg.Revision=36.0.0\n');
      const SDK0 = SDKZ[SDKZ.length - 30]; SDKZ[SDKZ.length - 30] ^= 0xff;
      const k3 = await kitRun();
      SDKZ[SDKZ.length - 30] = SDK0;
      const k4 = await kitRun([], { EVENT_KIT_SDK: 'http://127.0.0.1:1/' });
      fs.writeFileSync(PWF, K.PW_TEMPLATE.replace('wifi:', 'wifi: Venue').replace('wifi-password:', 'wifi-password: ' + SECRET).replace('relay-password:', 'relay-password: ' + SECRET + 'r'));
      fs.chmodSync(PWF, 0o644);
      const k5 = await kitRun(['--offline']);
      ok(k2.code === 0 && /\d+ files, up to date \(the main branch at c0ffeec0ffee\)\./.test(k2.out) && s2f.length === man.files.length && s2f.every((u) => u.startsWith('/' + FAKE + '/')) && kBad.code === 1 && /--commit is a commit's 40 hexadecimal digits/.test(kBad.out) && /37\.0\.3, up to date\./.test(k2.out) && !/Made with its labels/.test(k2.out) &&
        k3.code === 0 && /does not match Google's list \(size or SHA-1\): not used/.test(k3.out) && fs.existsSync(adbx) &&
        k4.code === 0 && /kept \(Google's list of SDK packages could not be downloaded/.test(k4.out) &&
        k5.code === 0 && /Offline: the tools as they were/.test(k5.out) && /wifi: filled/.test(k5.out) && /relay-password: filled/.test(k5.out) && (process.platform === 'win32' || (fs.statSync(PWF).mode & 0o777) === 0o600) &&
        !outputs.some((o) => o.includes(SECRET)),
        'run again with --commit: every file from that commit, up to date (a --commit that is no commit refused); a platform-tools archive that does not match the list refused, adb kept; Google not reached: adb kept; offline: the tools as they were, the filled file said by label alone and made yours alone again; no value in any output',
        JSON.stringify([k2.code, /\d+ files, up to date \(the main branch at c0ffeec0ffee\)\./.test(k2.out), s2f.length, s2f.every((u) => u.startsWith('/' + FAKE + '/')), kBad.code, /37\.0\.3, up to date\./.test(k2.out), k3.code, /does not match Google's list \(size or SHA-1\): not used/.test(k3.out), k4.code, /kept \(Google's list of SDK packages could not be downloaded/.test(k4.out),
          k5.code, /Offline: the tools as they were/.test(k5.out), /wifi: filled/.test(k5.out), /relay-password: filled/.test(k5.out), !outputs.some((o) => o.includes(SECRET))]) + '\n' + [k2.out, k3.out, k4.out, k5.out].map((x) => x.split('3/5')[0].slice(-500)).join('\n----\n'));
    } finally { ksrv.closeAllConnections(); ksrv.close(); }

    // (6) the console: --open-browser with a stand-in opener; Start a room on the passwords file's relay; End of day; its page
    const X = await fleetFix(), { fleet, fpages, readCfg } = X;
    let c = null, c2 = null, cx = null;
    const OLOG = path.join(RUN, 'opener.log'), OPENER = path.join(RUN, 'opener.mjs');
    fs.writeFileSync(OPENER, "import fs from 'node:fs'; import http from 'node:http';\n" +
      "const L = (o) => fs.appendFileSync(process.env.OPENER_LOG, JSON.stringify(o) + '\\n'); L({ argv: process.argv.slice(2) });\n" +
      "const u = new URL(process.argv[2]); http.get({ host: u.hostname, port: u.port, path: u.pathname, headers: { Host: u.host } }, (r) => { L({ status: r.statusCode, cookie: !!(r.headers['set-cookie'] || []).length, to: r.headers.location }); r.resume(); });\n");
    const kitConsole = async (args, env) => {
      const k = fleet(['console', '--every', '2'].concat(args), env, 400000, []);
      for (let i = 0; i < 100 && !/Console: (http:\/\/127\.0\.0\.1:(\d+))\/c\/([0-9a-f]{48})\//.test(k.so) && k.code == null; i++) await sleep(200);
      const m = /Console: (http:\/\/127\.0\.0\.1:(\d+))\/c\/([0-9a-f]{48})\//.exec(k.so);
      return Object.assign(k, m ? { base: m[1], port: +m[2], token: m[3], addr: m[1] + '/c/' + m[3] + '/' } : {});
    };
    const opened = () => (fs.existsSync(OLOG) ? fs.readFileSync(OLOG, 'utf8').trim().split('\n').filter(Boolean).map((l) => JSON.parse(l)) : []);
    const PD = path.join(RUN, 'kitpw'), PF2 = path.join(PD, 'fleet-passwords.txt');
    fs.mkdirSync(PD, { recursive: true, mode: 0o700 });
    fs.writeFileSync(PF2, 'wifi: Venue\nrelay: ' + PWB + '\nrelay-password: ' + PWR.pw + '\n', { mode: 0o600 });
    const PW0 = PWR.pw;
    try {
      X.named();
      const cr = JSON.parse(fs.readFileSync(CFG, 'utf8'));
      cr.fleet.q2b.owner = true;
      holdWrite(cr, holdKey('q3b', ''), { at: Date.now(), hs: 'abcd1234', by: 'laptop', url: X.FSITE });
      holdWrite(cr, holdKey('q2a', ''), { at: Date.now(), by: 'laptop', url: X.FSITE });
      fs.writeFileSync(CFG, JSON.stringify(cr, null, 2));
      c = await kitConsole(['--open-browser'], { FLEET_BROWSER_OPENER: OPENER, OPENER_LOG: OLOG, FLEET_PASSWORD_FILE: PF2 });
      for (let i = 0; i < 50 && opened().length < 2; i++) await sleep(100);
      const o1 = opened();
      c.ch.stdin.write('\n');
      let nt = null;
      for (let i = 0; i < 50 && !nt; i++) { const mm = /Console, a new address: (http:\/\/127\.0\.0\.1:\d+\/c\/[0-9a-f]{48}\/)/.exec(c.so); if (mm) nt = mm[1]; else await sleep(100); }
      for (let i = 0; i < 50 && opened().length < 4; i++) await sleep(100);
      const o2 = opened().slice(2);
      ok(c.port > 0 && o1.length === 2 && o1[0].argv.length === 1 && o1[0].argv[0] === c.addr && o1[1].status === 303 && o1[1].cookie && o1[1].to === '/c/' &&
        /The address opened in this computer's default browser/.test(c.out) && nt && o2.length === 2 && o2[0].argv[0] === nt && o2[1].status === 303,
        '--open-browser: the opener given the one-time address alone, which it trades for the cookie as a browser does; Enter: a new address, opened again', JSON.stringify([o1, o2]) + '\n' + c.out.slice(-600));
      const H0 = { Host: '127.0.0.1:' + c.port }, t = await raw(c.port, 'GET', new URL(nt).pathname, H0);
      ok(t.status === 303, 'the address the opener used still trades within its 30 s (a second tab), as before', t.status);
      const ck = String((t.h['set-cookie'] || [])[0] || '').split(';')[0], HC = Object.assign({ Cookie: ck }, H0), J = { 'Content-Type': 'application/json', Origin: 'http://127.0.0.1:' + c.port };
      const P = (p, b) => raw(c.port, 'POST', '/c/' + p, Object.assign({}, HC, J), JSON.stringify(Object.assign({ sure: true }, b)));
      const ST = async () => JSON.parse((await raw(c.port, 'GET', '/c/api/state', HC)).body);
      let S = await ST();
      ok(S.none === false && S.pw && S.pw.file === PF2 && S.pw.filled.join() === 'wifi,relay-password,relay' && S.pw.missing.join() === 'wifi-password,wifi-security' && !JSON.stringify(S).includes(PW0) &&
        S.endday.prox.join() === 'q2a,q3a,q3b' && S.endday.bench.join() === 'q3b' && S.roomRelay === new URL(PWB).host,
        "the state: the passwords file's line by label alone (no value); End of day's lists (the owner's left out, the bench headset by its hold's bench id); Start a room's relay", JSON.stringify({ none: S.none, pw: S.pw, endday: S.endday, roomRelay: S.roomRelay }));
      // Start a room, from the API: the relay asked with the file's password, the code given back; a refusal said
      const n0 = PWR.rooms.length, rm = await P('api/room', {}), rj = JSON.parse(rm.body);
      const made1 = PWR.rooms[n0];
      PWR.pw = 'another-' + crypto.randomBytes(6).toString('hex');
      const rw = await P('api/room', {});
      PWR.pw = PW0;
      const rn = await raw(c.port, 'POST', '/c/api/room', Object.assign({}, HC, J), JSON.stringify({}));
      S = await ST();
      const Ls = S.log.filter((e) => e.what === 'Start a room');
      ok(rm.status === 200 && /^[A-Z]{3}$/.test(rj.code) && made1 && made1.code === rj.code && JSON.parse(made1.body).app === 'networks' && JSON.parse(made1.body).version === undefined && /application\/json/.test(made1.type) &&
        rw.status === 502 && /says the relay-password in .*fleet-passwords\.txt is not its password/.test(JSON.parse(rw.body).error) && rn.status === 400 &&
        Ls.length === 2 && Ls[1].code === rj.code && Ls[0].bad && !Ls[1].bad && new RegExp('Room ' + rj.code + ' started on the relay at ' + new URL(PWB).host.replace(/\./g, '\\.')).test(c.out) && !c.out.includes(PW0) && !JSON.stringify(S).includes(PW0),
        "Start a room: POST /api/rooms on the passwords file's relay with its password (no version: the first device's), the code given back and logged; a refused password said, nothing started; an unconfirmed post refused; the password nowhere",
        rm.body + '\n' + rw.body + '\n' + JSON.stringify(Ls));
      // the page: the passwords line, Start a room into the Room box, End of day asked and done
      cx = await browser.newContext({ viewport: { width: 1400, height: 900 } });
      const pg = await cx.newPage();
      const errs = [];
      pg.on('pageerror', (e) => errs.push(e.message));
      c.ch.stdin.write('\n');
      let nt2 = null;
      for (let i = 0; i < 50 && !nt2; i++) { const mm = [...c.so.matchAll(/Console, a new address: (http:\/\/127\.0\.0\.1:\d+\/c\/[0-9a-f]{48}\/)/g)]; if (mm.length >= 2) nt2 = mm[1][1]; else await sleep(100); }
      await pg.goto(nt2);
      await pg.waitForFunction(() => document.querySelectorAll('#rows tr').length === 4 && !document.getElementById('pwline').hidden, null, { timeout: 30000 });
      const pwl = await pg.textContent('#pwline');
      await pg.selectOption('#preset', X.FSITE);
      await pg.click('#roomNew');
      await pg.waitForFunction(() => /^[A-Z]{3}$/.test(document.getElementById('room').value), null, { timeout: 15000 });
      const roomV = await pg.inputValue('#room'), last = PWR.rooms[PWR.rooms.length - 1];
      ok(/Passwords file .*fleet-passwords\.txt \(read as the console started\): the Wi-Fi's name, the relay's password and the relay's address filled\. Not in it: the Wi-Fi's password\./.test(pwl) && last && roomV === last.code &&
        /Room [A-Z]{3} started on the relay at .*: it is in the Room box\./.test(await pg.textContent('#state')),
        "the page: the passwords file's line (labels in words, the Wi-Fi's password said missing); Start a room puts the new code in the Room box", pwl + '\n' + roomV);
      const from = adbLog().length;
      await pg.click('#endday');
      await pg.waitForSelector('#ask:not([hidden])');
      const askT = await pg.textContent('#askText'), askM = await pg.textContent('#askMark');
      await pg.click('#askYes');
      let E = null;
      for (let i = 0; i < 120; i++) { S = await ST(); E = S.log.find((e) => e.what === 'End of day'); if (E && E.done) break; await sleep(500); }
      const cmds = adbCmds(from), off = (a) => cmds.some((l) => l.includes('-s ' + a) && l.includes('vrpowermanager.automation_disable'));
      const held = readCfg().held || {};
      ok(/Give the proximity override back on q2a, q3a, q3b .*then send q3b to the bench page/.test(askT) && /q2b is the owner's: left out/.test(askM) && E && E.done && !E.failed.length &&
        off('192.168.1.33:5555') && off('192.168.1.31:5555') && off('192.168.1.32:5555') && !off('192.168.1.34:37123') && fpages.q3b.url() === X.FSITE + '#dev=on&bench=on' && !held['name:q3b'] && !!held['name:q2a'] &&
        E.lines.some((l) => /^q3a: given back \(it reads DISABLED\)/.test(l)) && E.lines.some((l) => l.startsWith('Left by hand: delete the passwords file ' + PF2)) && E.lines.some((l) => /then stop this console: Ctrl\+C in its window/.test(l)) &&
        errs.length === 0 && !(await pg.content()).includes(PW0),
        "End of day from the page: asked with its two lists; the proximity override given back on all but the owner's, the bench headset (its hold's bench id) back on its bench page and its hold ended; what is left by hand said, the passwords file first; no page error, no password in the page",
        askT + '\n' + askM + '\n' + JSON.stringify(E) + '\n' + cmds.filter((l) => /vrpower/.test(l)).join('\n'));
      await pg.screenshot({ path: path.join(RUN, 'console-kit.png') }).catch(() => {});
      c.ch.kill('SIGINT'); await c.done; c = null;
      // no passwords file, no headset named: the console starts all the same, Start a room says what is missing, End of day refused
      fs.writeFileSync(CFG, '{}');
      const n4 = opened().length;
      c2 = await kitConsole(['--no-password-file', '--relay', PWB, '--open-browser'], { FLEET_BROWSER_OPENER: path.join(RUN, 'no-such-opener'), OPENER_LOG: OLOG });
      for (let i = 0; i < 50 && !/No browser was opened/.test(c2.out); i++) await sleep(100);
      const H2 = { Host: '127.0.0.1:' + c2.port }, tk = await raw(c2.port, 'GET', new URL(c2.addr).pathname, H2);
      const HC2 = Object.assign({ Cookie: String((tk.h['set-cookie'] || [])[0] || '').split(';')[0] }, H2), J2 = { 'Content-Type': 'application/json', Origin: 'http://127.0.0.1:' + c2.port };
      const S2 = JSON.parse((await raw(c2.port, 'GET', '/c/api/state', HC2)).body);
      const r2 = await raw(c2.port, 'POST', '/c/api/room', Object.assign({}, HC2, J2), JSON.stringify({ sure: true })), e2 = await raw(c2.port, 'POST', '/c/api/endday', Object.assign({}, HC2, J2), JSON.stringify({ sure: true }));
      ok(c2.port > 0 && /No browser was opened \(no-such-opener: ENOENT\): open the address above in a browser on this computer/.test(c2.out) && opened().length === n4 && tk.status === 303 &&
        /No headset named yet: plug one in and run fleet setup/.test(c2.out) && S2.none === true && S2.rows.length === 0 && S2.pw && S2.pw.off === true &&
        r2.status === 502 && /wants its password: write it on the line relay-password: in .*fleet-passwords\.txt and start the console again/.test(JSON.parse(r2.body).error) && e2.status === 400 && /No headset is named yet/.test(e2.body),
        'no browser opener: said, the printed address works as before; no headset named: the console starts all the same (said, and in the state); with no passwords file, Start a room says where the relay\'s password goes; End of day: nothing to do', c2.out.slice(-800) + '\n' + r2.body + '\n' + e2.body);
      c2.ch.kill('SIGINT'); await c2.done; c2 = null;
      // a passwords file the tools refuse (as the launcher leaves it before it is filled, and a mistyped label): the console starts
      // all the same, takes nothing from it and says why by line and label, never a line's text
      const PF3 = path.join(PD, 'faulty.txt'), SEC3 = 'Typo-secret-' + crypto.randomBytes(4).toString('hex');
      fs.writeFileSync(PF3, '# the Wi-Fi\nwifi:\nrelay-pasword: ' + SEC3 + '\n', { mode: 0o600 });
      c2 = await kitConsole(['--relay', PWB], { FLEET_PASSWORD_FILE: PF3 });
      const H3 = { Host: '127.0.0.1:' + c2.port }, tk3 = await raw(c2.port, 'GET', new URL(c2.addr).pathname, H3);
      const HC3 = Object.assign({ Cookie: String((tk3.h['set-cookie'] || [])[0] || '').split(';')[0] }, H3);
      const S3b = (await raw(c2.port, 'GET', '/c/api/state', HC3)).body, S3 = JSON.parse(S3b);
      ok(c2.port > 0 && /faulty\.txt \(FLEET_PASSWORD_FILE\) is not taken: line 2 \(wifi\): .*line 3/.test(c2.out) && /The console starts without it/.test(c2.out) &&
        S3.pw && S3.pw.file === PF3 && /line 2 \(wifi\)/.test(S3.pw.bad || '') && !S3.pw.filled && !c2.out.includes(SEC3) && !S3b.includes(SEC3),
        'a passwords file with faults (an empty line, a mistyped label): the console starts all the same, nothing taken; the terminal and the page\'s line say why by line and label, never the line\'s text',
        c2.out.slice(-800) + '\n' + JSON.stringify(S3.pw));
      c2.ch.kill('SIGINT'); await c2.done; c2 = null;
      // (EV kit review, finding 5) a relay on plain http on the local network: Start a room does not send the password over it
      c2 = await kitConsole(['--relay', 'http://192.168.77.1:8787'], { FLEET_PASSWORD_FILE: PF2 });
      const H4 = { Host: '127.0.0.1:' + c2.port }, tk4 = await raw(c2.port, 'GET', new URL(c2.addr).pathname, H4);
      const HC4 = Object.assign({ Cookie: String((tk4.h['set-cookie'] || [])[0] || '').split(';')[0] }, H4), J4 = { 'Content-Type': 'application/json', Origin: 'http://127.0.0.1:' + c2.port };
      const t4 = Date.now(), r4 = await raw(c2.port, 'POST', '/c/api/room', Object.assign({}, HC4, J4), JSON.stringify({ sure: true })), ms4 = Date.now() - t4;
      ok(r4.status === 502 && /the relay at 192\.168\.77\.1:8787 is on plain http \(the local network\): its password would cross that network in the clear, so it is not sent from here/.test(JSON.parse(r4.body).error) && ms4 < 3000 && !c2.out.includes(PW0) && !r4.body.includes(PW0),
        'Start a room with the relay on plain http on the local network: refused before anything is sent, the password not sent over it (a relay on this computer itself still takes it)', r4.body + ' ' + ms4 + ' ms');
      c2.ch.kill('SIGINT'); await c2.done; c2 = null;
    } finally {
      PWR.pw = PW0;
      if (c) { c.ch.kill('SIGINT'); await c.done; }
      if (c2) { c2.ch.kill('SIGINT'); await c2.done; }
      if (cx) await cx.close().catch(() => {});
      await X.close();
    }
  }

  if (want('watchpw')) {
    console.log("fleet watch's relay password: NOTES_TOKEN, else the passwords file's, else asked hidden and kept there (SPEC 42.16)");
    const X = await fleetFix(), { fleet } = X;
    const D = path.join(RUN, 'watchpw'), GITD = path.join(D, 'repo');
    fs.mkdirSync(path.join(GITD, '.git'), { recursive: true });
    const WRONG = 'watch-wrong-' + crypto.randomBytes(6).toString('hex'), OLD = 'watch-old-' + crypto.randomBytes(6).toString('hex');
    const sha = (p) => crypto.createHash('sha256').update(p).digest('hex'), SEEN = path.join(RUN, 'secret-seen.log');
    const SENV = { SHIM_SECRET_SHA: [TOKEN, WRONG, OLD].map(sha).join(',') };
    const seen0 = fs.existsSync(SEEN) ? fs.readFileSync(SEEN, 'utf8').length : 0;
    // (a closed port: the relay not reached)
    const AWAY = await new Promise((r) => { const s = net.createServer(); s.listen(0, '127.0.0.1', () => { const p = s.address().port; s.close(() => r('http://127.0.0.1:' + p)); }); });
    const PROMPT = "The relay's password for the helpers (";
    // the helper's command lines and environments while it runs (Linux: /proc), for the proof that the password is only in its
    // environment
    const procs = [];
    const look = () => {
      if (process.platform !== 'linux') return;
      for (const p of fs.readdirSync('/proc').filter((x) => /^\d+$/.test(x))) {
        let a = '';
        try { a = fs.readFileSync('/proc/' + p + '/cmdline', 'utf8'); } catch { continue; }
        if (!a.includes(HELPER) || !a.includes('\0watch\0') || !a.includes('\0--name\0q3a')) continue;
        let e = '';
        try { e = fs.readFileSync('/proc/' + p + '/environ', 'utf8'); } catch {}
        procs.push({ args: a, tok: (e.split('\0').find((x) => x.startsWith('NOTES_TOKEN=')) || '').slice(12) });
      }
    };
    // the helper's lines once it has asked the relay for a job (with the password: no 401 said within 2 s)
    const served = (o) => /^q3a \| .*Watching 192\.168\.1\.31:5555/m.test(o);
    const settled = async (r, nR) => {
      await until(() => served(r.out) && reqs.slice(nR).some((x) => /\/next\?role=adb/.test(x)), 40000);
      await sleep(2500);
      look();
    };
    const has = (o) => /^q3a \| .*Watching .*\(password set\)\./m.test(o) && !/^q3a \| .*The relay wants its password/m.test(o);
    const lacks = (o) => /^q3a \| .*Watching .*\(no NOTES_TOKEN and none from the passwords file/m.test(o) && /^q3a \| .*The relay wants its password/m.test(o);
    const base = (file, o = {}) => Object.assign({ NOTES_TOKEN: '', FLEET_PASSWORD_FILE: file }, SENV, o);
    // without a terminal: started, served, Ctrl+C
    const plain = async (args, env) => {
      const nR = reqs.length, r = fleet(['watch', 'q3a', ...args], env, 120000);
      await settled(r, nR);
      r.ch.kill('SIGINT');
      return Object.assign(await r.done, { reqs: reqs.slice(nR) });
    };
    // at a terminal (script(1)'s pty): each password question answered with the next of typed (and at at each question, the file's
    // state then), Ctrl+C once the helper is served
    const tty = (args, env, typed = []) => new Promise((res) => {
      const nR = reqs.length, cmd = [process.execPath, HELPER, 'fleet', 'watch', 'q3a', ...args, '--adb', ADB, '--site', X.FSITE, '--bench-site', X.FSITE].map((t) => "'" + t + "'").join(' ');
      const ch = spawn('script', ['-qfec', cmd, '/dev/null'], { env: Object.assign({}, process.env, CENV, { NOTES_RELAY: '', SHIM_DIR: RUN, SHIM_LOG_SEC: '120', TERM: 'dumb', SHIM_DEVICES: 'fleet', SHIM_DEVTOOLS_MAP: JSON.stringify(X.MAP) }, env), stdio: ['pipe', 'pipe', 'pipe'] });
      let out = '', asked = 0, ended = false;
      const files = [];
      const go = async () => {
        const n = out.split(PROMPT).length - 1;
        while (asked < n) {
          const f = env.FLEET_PASSWORD_FILE;
          files.push(fs.existsSync(f) ? fs.readFileSync(f, 'utf8') : null);
          const t = typed[asked++];
          setTimeout(() => { try { ch.stdin.write((t == null ? '' : t) + '\r'); } catch {} }, 200);
        }
        if (!ended && served(out)) { ended = true; await settled({ out }, nR); setTimeout(() => { try { ch.stdin.write('\x03'); } catch {} }, 100); }
      };
      ch.stdout.on('data', (d) => { out += d; go(); });
      const t = setTimeout(() => { try { ch.stdin.end(); } catch {} }, 110000);
      ch.on('exit', (code) => { clearTimeout(t); outputs.push(out); res({ code, out: out.replace(/\r/g, ''), asked, files, reqs: reqs.slice(nR) }); });
    });
    const runs = [];
    const keep = (r) => { runs.push(r); return r; };
    const pings = (r) => r.reqs.filter((x) => x.startsWith('GET /api/ping'));
    const ttyOk = process.platform === 'linux' && fs.existsSync('/usr/bin/script');
    try {
      X.named();
      // (i) NOTES_TOKEN set: it wins; the file is not read (its wrong relay-password never taken), nothing asked or written
      const FI = path.join(D, 'i.txt'), TI = 'relay-password: ' + WRONG + '\n';
      fs.writeFileSync(FI, TI, { mode: 0o600 });
      let r = keep(await plain(['--relay', BASE], base(FI, { NOTES_TOKEN: TOKEN })));
      ok(/The relay's password for the helpers: NOTES_TOKEN \(the passwords file is not read for it\)\./.test(r.out) && !r.out.includes(PROMPT) && !r.out.includes(FI) && pings(r).length === 0 && has(r.out) && fs.readFileSync(FI, 'utf8') === TI,
        'NOTES_TOKEN set: said by its name and taken; the passwords file not read (its wrong one unused), nothing asked, nothing written, no check on the relay', r.out.slice(-1500));
      // (a) the file's relay-password, which the relay takes: nothing asked; the file byte for byte as it was (comments, CRLF)
      const FA = path.join(D, 'a.txt'), TA = '# the owner\'s own note\r\nwifi: Venue Hall\r\n\r\nrelay-password: ' + TOKEN + '\r\n# end\r\n';
      fs.writeFileSync(FA, TA, { mode: 0o600 });
      r = keep(await plain(['--relay', BASE], base(FA)));
      ok(r.out.includes('From ' + FA + ": the relay's password.") && /takes the passwords file's relay-password \(checked once from this computer\)/.test(r.out) && !r.out.includes(PROMPT) && has(r.out) && fs.readFileSync(FA, 'utf8') === TA &&
        pings(r).length === 2 && !r.out.includes(TOKEN),
        "the passwords file's relay-password: said by its label, checked once on the relay, given to the helper (it asks with it), nothing asked; the file byte for byte as it was", r.out.slice(-1500));
      // (e) no terminal and no password anywhere: nothing asked, the helpers start without it, and the line says how to give it
      const FE = path.join(D, 'e.txt');
      r = keep(await plain(['--relay', BASE], base(FE)));
      ok(/The helpers start without the relay's password \(jobs and statistics need it\): NOTES_TOKEN is not set, the passwords file holds none for 127\.0\.0\.1:\d+, and this input is not a terminal, so none is asked\. Run fleet watch once in a terminal \(it asks, hidden, and keeps it in /.test(r.out) &&
        r.out.includes(FE + '), or write relay-password: <the password> into that file.') && !r.out.includes(PROMPT) && lacks(r.out) && !fs.existsSync(FE),
        'no terminal, no password: nothing asked, the helpers start without it (as before), the line says how to give it; no file made', r.out.slice(-1500));
      if (!ttyOk) console.log('  (the checks at a terminal skipped: they need Linux and script(1))');
      else {
        // (b) no file: asked hidden, the relay takes it, the file made (600, one comment line and the line); a second start asks nothing
        const FB = path.join(D, 'b.txt');
        r = keep(await tty(['--relay', BASE], base(FB), [TOKEN]));
        const mb = fs.existsSync(FB) ? fs.statSync(FB).mode & 0o777 : -1, tb = fs.existsSync(FB) ? fs.readFileSync(FB, 'utf8') : '';
        const r2 = keep(await tty(['--relay', BASE], base(FB), []));
        ok(r.asked === 1 && r.files[0] === null && /The relay at 127\.0\.0\.1:\d+ takes the password typed/.test(r.out) && r.out.includes('Made ' + FB + ' (yours alone: mode 600) with the line relay-password') && mb === 0o600 &&
          tb === "# fleet-passwords.txt: the event's passwords for the headset tools (tools/bench/SPEC.md 42.13). Keep it outside any repository, yours alone.\nrelay-password: " + TOKEN + '\n' && has(r.out) &&
          r2.asked === 0 && r2.out.includes('From ' + FB + ": the relay's password.") && has(r2.out) && fs.readFileSync(FB, 'utf8') === tb,
          'no file, at a terminal: asked once, hidden, taken by the relay, the file made (mode 600, one comment line, the line), the helper has it; the next start asks nothing and changes nothing',
          r.out.slice(-1500) + '\n---\n' + r2.out.slice(-800) + '\nmode ' + mb.toString(8));
        // (c) a wrong one typed: said, asked again, nothing written until one is taken; three wrong: the helpers start without, nothing written
        const FC = path.join(D, 'c.txt'), FC3 = path.join(D, 'c3.txt');
        r = keep(await tty(['--relay', BASE], base(FC), [WRONG, TOKEN]));
        const r3 = keep(await tty(['--relay', BASE], base(FC3), [WRONG, 'abc', WRONG]));
        ok(r.asked === 2 && r.files.every((x) => x === null) && /refused the password typed: try again \(it is case-sensitive\)\./.test(r.out) && fs.existsSync(FC) && fs.readFileSync(FC, 'utf8').endsWith('relay-password: ' + TOKEN + '\n') && has(r.out) &&
          r3.asked === 3 && /shorter than 4 characters/.test(r3.out) && /3 tries, none taken: the helpers start without the relay's password \(jobs and statistics need it\); nothing was kept\./.test(r3.out) && !fs.existsSync(FC3) && lacks(r3.out),
          'a wrong one typed: said and asked again, nothing written before one is taken; three wrong (one too short): the helpers start without it, nothing written', r.out.slice(-1200) + '\n---\n' + r3.out.slice(-1200));
        // (d) the file's relay-password refused: said, asked, its line replaced; every other line, comment and line end as it was, its mode kept
        const FD = path.join(D, 'd.txt'), TD = '# venue passwords\r\nwifi: Venue Hall\r\nwifi-password: venue-pass-123\r\n  Relay-Password :  ' + OLD + '\r\n# keep me\r\nrelay: ' + BASE + '\r\n';
        fs.writeFileSync(FD, TD); fs.chmodSync(FD, 0o640);
        r = keep(await tty(['--relay', BASE], base(FD), [TOKEN]));
        ok(r.asked === 1 && r.files[0] === TD && r.out.includes("refused the passwords file's relay-password (" + FD + ').') && r.out.includes('Wrote into ' + FD + ', replacing the refused one, (its other lines as they were)') &&
          fs.readFileSync(FD, 'utf8') === TD.replace('  Relay-Password :  ' + OLD, 'relay-password: ' + TOKEN) && (fs.statSync(FD).mode & 0o777) === 0o640 && has(r.out),
          "the file's relay-password refused: said, asked, its line replaced; every other line, comment and CRLF byte for byte, the file's mode kept", r.out.slice(-1500));
        // (f) the file inside a git working tree: refused as today, not taken from or written; the password typed is used for this run
        const FF = path.join(GITD, 'fleet-passwords.txt'), TF = 'relay-password: ' + TOKEN + '\n';
        fs.writeFileSync(FF, TF, { mode: 0o600 });
        r = keep(await tty(['--relay', BASE], base(FF), [TOKEN]));
        ok(r.asked === 1 && /lies inside a git working tree \(.*repo\): keep it outside the repository/.test(r.out) && /Nothing is taken from it or written into it\./.test(r.out) && /not kept: the passwords file is not taken \(above\)\./.test(r.out) &&
          !/Wrote into|Made /.test(r.out) && fs.readFileSync(FF, 'utf8') === TF && has(r.out),
          'the file inside a git working tree: refused as before, nothing taken or written; asked, the helper has the password for this run', r.out.slice(-1500));
        // (g) the file's relay names another relay: its relay-password neither taken nor replaced, said; asked each start
        const FG = path.join(D, 'g.txt'), TG = 'relay: https://other.example.org\nrelay-password: ' + OLD + '\n';
        fs.writeFileSync(FG, TG, { mode: 0o600 });
        r = keep(await tty(['--relay', BASE], base(FG), [TOKEN]));
        ok(r.asked === 1 && r.out.includes('Not taken from ' + FG + ': its relay-password belongs to the relay on its relay line (other.example.org), not ') && /names another relay, whose password it keeps or will keep \(so it is asked here at each start/.test(r.out) &&
          fs.readFileSync(FG, 'utf8') === TG && has(r.out),
          "the file's relay line names another relay: its relay-password not taken, not replaced, why said; asked, the helper has the one typed", r.out.slice(-1500));
        // (h) the relay not reached: the password typed kept for this run, said as not checked, not saved
        const FH = path.join(D, 'h.txt');
        r = keep(await tty(['--relay', AWAY], base(FH), [TOKEN]));
        ok(r.asked === 1 && /was not checked \(nothing answers there\): the password typed is given to the helpers for this run and not kept\./.test(r.out) && !fs.existsSync(FH) && /^q3a \| .*Watching .*\(password set\)\./m.test(r.out),
          'the relay not reached: the password typed given to the helper for this run, said as not checked, not saved', r.out.slice(-1500));
        // (g2) review finding 1: the file's relay names another relay and it holds no relay-password: still that relay's file, not
        // written (else this relay's password would sit under the other's name and be asked again at every start)
        const FG2 = path.join(D, 'g2.txt'), TG2 = '# venue\nwifi: Venue Hall\nrelay: https://other.example.org\n';
        fs.writeFileSync(FG2, TG2, { mode: 0o600 });
        r = keep(await tty(['--relay', BASE], base(FG2), [TOKEN]));
        ok(r.asked === 1 && r.out.includes('Nothing written into ' + FG2 + ': it is kept for the relay on its relay line (other.example.org), not ') && /names another relay, whose password it keeps or will keep/.test(r.out) &&
          !/Wrote into|Made /.test(r.out) && fs.readFileSync(FG2, 'utf8') === TG2 && has(r.out),
          "the file's relay line names another relay and it holds no relay-password: not written, why said; asked, the helper has the one typed", r.out.slice(-1500));
        // (k) --no-save-password and --no-password-file: asked, used for this run, nothing written (the file there not even read)
        const FK = path.join(D, 'k.txt'), FK2 = path.join(D, 'k2.txt'), TK2 = 'relay-password: ' + WRONG + '\n';
        fs.writeFileSync(FK2, TK2, { mode: 0o600 });
        r = keep(await tty(['--relay', BASE, '--no-save-password'], base(FK), [TOKEN]));
        const rk = keep(await tty(['--relay', BASE, '--no-password-file'], base(FK2), [TOKEN]));
        ok(r.asked === 1 && /not kept: --no-save-password\./.test(r.out) && !fs.existsSync(FK) && has(r.out) &&
          rk.asked === 1 && /not kept: --no-password-file\./.test(rk.out) && !rk.out.includes(FK2) && fs.readFileSync(FK2, 'utf8') === TK2 && has(rk.out),
          '--no-save-password and --no-password-file: asked, the helper has it for this run, nothing made or written (with --no-password-file the file is not read)', r.out.slice(-800) + '\n---\n' + rk.out.slice(-800));
        // (l) the event kit's file with its empty relay-password: line, and an empty file (touch, review finding 5): filled, the rest as it was
        const FL = path.join(D, 'l.txt'), TL = '# the event kit\nwifi: Venue Hall\nrelay-password:\n# end\n', FL2 = path.join(D, 'l2.txt'), TL2 = '# only a comment\n';
        fs.writeFileSync(FL, TL, { mode: 0o600 }); fs.writeFileSync(FL2, TL2, { mode: 0o600 });
        r = keep(await tty(['--relay', BASE], base(FL), [TOKEN]));
        const rl = keep(await tty(['--relay', BASE], base(FL2), [TOKEN]));
        ok(r.asked === 1 && r.out.includes('Wrote into ' + FL) && fs.readFileSync(FL, 'utf8') === TL.replace('relay-password:', 'relay-password: ' + TOKEN) && has(r.out) &&
          rl.asked === 1 && !/is not taken/.test(rl.out) && rl.out.includes('Wrote into ' + FL2) && fs.readFileSync(FL2, 'utf8') === TL2 + 'relay-password: ' + TOKEN + '\n' && has(rl.out),
          "the event kit's empty relay-password: line filled, and a file with comments alone given the line; every other line as it was", r.out.slice(-800) + '\n---\n' + rl.out.slice(-800));
        // (m) the old file without labels (its first line the Wi-Fi password): not written, said why
        const FM = path.join(D, 'm.txt'), TM = 'venue-pass-123\n';
        fs.writeFileSync(FM, TM, { mode: 0o600 });
        r = keep(await tty(['--relay', BASE], base(FM), [TOKEN]));
        ok(r.asked === 1 && /not kept: the passwords file is the old one without labels/.test(r.out) && !/Wrote into|Made /.test(r.out) && fs.readFileSync(FM, 'utf8') === TM && has(r.out),
          'the old file without labels: asked, used for this run, not written, why said', r.out.slice(-1200));
      }
      // (n) the same reading for the helper run by hand and preflight's table (no asking, no writing): adb.mjs check --password-file
      // sends the file's relay-password to the relay, and fleet preflight posts its table with it
      const FN = path.join(D, 'n.txt'), TN = 'relay-password: ' + TOKEN + '\n';
      fs.writeFileSync(FN, TN, { mode: 0o600 });
      let nR = reqs.length;
      const hc = await helper(['check', '--password-file', FN], { NOTES_TOKEN: '' }).done;
      const hcR = reqs.slice(nR);
      const hc0 = await helper(['check', '--no-password-file'], { NOTES_TOKEN: '', FLEET_PASSWORD_FILE: FN }).done;
      ok(hc.out.includes('From ' + FN + ": the relay's password.") && !/The relay wants its password/.test(hc.out) && hcR.some((x) => /^GET \/api\/bench/.test(x) && /"authorization"/.test(x)) &&
        /The relay wants its password/.test(hc0.out) && !hc0.out.includes('From ' + FN) && fs.readFileSync(FN, 'utf8') === TN,
        "adb.mjs check run by hand: the passwords file's relay-password taken (said by label) and sent, the relay content; --no-password-file: none, the 401 said; the file unchanged", hc.out.slice(-800) + '\n---\n' + hc0.out.slice(-600));
      const pf0 = pfPosts.length;
      const pf = await fleet(['preflight', 'q3a', '--relay', BASE, '--password-file', FN], { NOTES_TOKEN: '' }).done;
      ok(pf.out.includes('From ' + FN) && pfPosts.length > pf0 && fs.readFileSync(FN, 'utf8') === TN,
        "fleet preflight without NOTES_TOKEN: the passwords file's relay-password taken and its table posted to the relay with it", pf.out.slice(-1000));
      // (j) the password in no printed line, no child's arguments (adb's, and the helper's own command line), no adb.json, no address
      const seen = fs.existsSync(SEEN) ? fs.readFileSync(SEEN, 'utf8').slice(seen0) : '';
      const all = runs.map((x) => x.out).join('\n'), cfg = fs.existsSync(CFG) ? fs.readFileSync(CFG, 'utf8') : '', urls = runs.flatMap((x) => x.reqs).map((x) => x.split(' ')[1]);
      const hits = seen.split('\n').filter(Boolean).flatMap((l) => JSON.parse(l));
      ok(![TOKEN, WRONG, OLD].some((p) => all.includes(p) || cfg.includes(p) || adbLog().includes(p) || urls.some((u) => u.includes(p))) && !hits.some((h) => h !== 'env:NOTES_TOKEN') &&
        (process.platform !== 'linux' || (procs.length > 0 && procs.every((p) => ![TOKEN, WRONG, OLD].some((x) => p.args.includes(x)) && p.args.includes('\0--no-password-file\0')) && procs.some((p) => p.tok === TOKEN))),
        "the password in no printed line, adb.json, adb command, argument or request's address; the helper has it only as NOTES_TOKEN in its environment (its command line read while it ran)",
        JSON.stringify({ hits, procs: procs.map((p) => ({ args: p.args.replace(/\0/g, ' ').slice(-160), tok: p.tok ? (p.tok === TOKEN ? 'TOKEN' : 'other') : '' })) }));
    } finally { await X.close(); }
  }

  if (want('password')) {
    console.log('The password');
    const all = outputs.join('\n') + adbLog() + reqs.join('\n');
    ok(!all.includes(TOKEN) && !reqs.some((x) => /token|password/i.test(x.split(' ')[1])), 'the password is in no output, no adb command and no address');
    const r = await helper(['check'], { NOTES_TOKEN: 'wrong-password-123' }).done;
    ok(/The relay wants its password: set NOTES_TOKEN/.test(r.out) && !r.out.includes('wrong-password-123'), 'a wrong password: said, never printed', r.out);
  }
} catch (e) {
  failed++;
  console.log('  FAIL the test itself threw: ' + (e && e.stack || e));
} finally {
  await browser.close().catch(() => {});
  wzSrv.closeAllConnections(); wzSrv.close();
  pwSrv.closeAllConnections(); pwSrv.close();
  relay.closeAllConnections();
  await new Promise((r) => relay.close(r));
}
console.log('\n' + pass + ' passed, ' + failed + ' failed. (Temporary files: ' + RUN + ')');
process.exit(failed ? 1 : 0);
