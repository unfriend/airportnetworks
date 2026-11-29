#!/usr/bin/env node
// The adb helper's test (tools/bench/SPEC.md, section 9.7): no headset. A stand-in adb (shim/adb.mjs, behind an
// executable `adb` the test writes into its temporary folder), a local headless Chromium with a remote-debugging port
// standing in for Quest Browser's DevTools, and a stand-in relay on a free port that also serves a stand-in bench page
// (HOST.bench.state() and #benchEnter, recording whether the press was trusted).
//   node tools/bench/adb/test.mjs [--tmp <folder>]     (PLAYWRIGHT_MODULE where Playwright is not found by name)
// Every real-device behaviour stays untested here.
import http from 'node:http';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawn, execFileSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { parseLine, splitFields, summarise, vrapiFor, parseDevices, parseSockets, pressPoint, parseBattery, batteryText, parseWifiIp, configFile, isNet } from './adb.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const HELPER = path.join(HERE, 'adb.mjs');
const SHIM = path.join(HERE, 'shim', 'adb.mjs');
const ti = process.argv.indexOf('--tmp');
const TMP = ti > 0 ? path.resolve(process.argv[ti + 1]) : fs.mkdtempSync(path.join(os.tmpdir(), 'bench-adb-'));
fs.mkdirSync(TMP, { recursive: true });
const RUN = fs.mkdtempSync(path.join(TMP, 'run-'));
const TOKEN = 'pw-' + crypto.randomBytes(12).toString('hex');
const HS = 'k3v9q2ma';
// the headset's clock five minutes ahead of the computer's in the watch round (page 'sk' and the shim's logcat): the
// helper must compare a job's seconds only with the headset's clock
const HSKEW = 5 * 60 * 1000;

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
const CENV = { HOME, USERPROFILE: HOME, XDG_CONFIG_HOME: '', APPDATA: path.join(HOME, 'AppData') };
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
const press = { n: 0, trusted: false, at: 0, err: '' };
let xr = '';
window.HOST = { bench: { state: () => ({ on: true, phase: mode === 'pw' ? 'held' : xr ? 'idle' : 'enter', why: mode === 'pw' ? 'the relay wants its password' : '',
  hs: '${HS}', xr, want: 'ar', job: null, press: Object.assign({}, press), rel: 'networks-v232', url: location.href, now: Date.now() + skew }) } };
document.querySelector('#benchEnter').addEventListener('click', (e) => {
  press.n++; press.trusted = e.isTrusted; press.at = Date.now(); press.err = '';
  if (mode === 'ok' || mode === 'sk') { if (e.isTrusted) xr = 'ar'; else press.err = 'not a user gesture'; }
  else if (mode === 'err') (navigator.xr ? navigator.xr.requestSession('immersive-ar') : Promise.reject(new Error('WebXR is not available here')))
    .then(() => { xr = 'ar'; }, (er) => { press.err = String(er && er.message || er); });
  else if (mode === 'dialog') setTimeout(() => alert('Allow this site to use AR?'), 0);
  // 'ask': nothing more happens: a question the page cannot see never resolves
});
</script>`;

// ---------- the stand-in relay (SPEC section 4.2, the parts the helper uses) ----------
const jobs = new Map();
const reqs = [];
let seq = 0;
const newId = () => '20261128-1422' + String(10 + (seq++)).padStart(2, '0') + '-t' + crypto.randomBytes(2).toString('hex').slice(0, 3);
const summary = (j) => ({ id: j.id, label: j.label, state: j.state, why: j.why || '', at: j.at, ended: j.ended || 0, hs: j.hs || '', steps: j.steps.length, ok: j.result ? j.result.ok : null });
const body = (req) => new Promise((res) => { const b = []; req.on('data', (c) => b.push(c)); req.on('end', () => res(Buffer.concat(b))); });
const relay = http.createServer(async (req, res) => {
  const u = new URL(req.url, 'http://x');
  const send = (code, obj) => { res.writeHead(code, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }); res.end(obj === undefined ? '' : JSON.stringify(obj)); };
  if (!u.pathname.startsWith('/api/')) {
    if (/^\/(ok|sk|ask|err|dialog|pw)\/$/.test(u.pathname)) { res.writeHead(200, { 'Content-Type': 'text/html' }); res.end(PAGE); return; }
    res.writeHead(404); res.end(); return;
  }
  reqs.push(req.method + ' ' + req.url + ' ' + JSON.stringify(Object.keys(req.headers)));
  if (req.headers.authorization !== 'Bearer ' + TOKEN) return send(401, { error: 'password' });
  const raw = await body(req);
  const json = () => { try { return JSON.parse(raw.toString() || '{}'); } catch { return {}; } };
  const p = u.pathname;
  if (p === '/api/bench' && req.method === 'GET') return send(200, { now: Date.now(), headsets: [{ hs: HS, seen: Date.now(), ago: 1 }], queued: [...jobs.values()].filter((j) => j.state === 'queued').length, running: 0 });
  if (p === '/api/bench/next') {
    const adb = u.searchParams.get('role') === 'adb', hs = u.searchParams.get('hs') || '';
    // (as the real relay: an eight-character id, or 'adb' for a helper that has not read the page's yet)
    if (!/^[a-z0-9]{8}$/.test(hs) && !(adb && hs === 'adb')) return send(400, { error: 'hs: the headset\'s id' });
    const end = Date.now() + Math.min(+u.searchParams.get('wait') || 0, 1) * 1000;
    for (;;) {
      const j = [...jobs.values()].find((x) => x.state === 'queued' && (x.to === 'adb') === adb);
      if (j) { j.state = 'running'; j.hs = j.hs || u.searchParams.get('hs') || ''; j.taken = Date.now(); return send(200, { job: j }); }
      if (Date.now() >= end) return send(204);
      await sleep(100);
    }
  }
  if (p === '/api/bench/jobs' && req.method === 'POST') { const j = json(); j.id = newId(); j.state = 'queued'; j.at = Date.now(); j.to = j.to || 'page'; j.steps = j.steps || []; jobs.set(j.id, j); return send(201, { id: j.id }); }
  if (p === '/api/bench/jobs' && req.method === 'GET') {
    const st = u.searchParams.get('state');
    return send(200, { jobs: [...jobs.values()].filter((j) => !st || j.state === st).reverse().map(summary) });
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
const outputs = [];
function helper(args, env = {}, ms = 60000) {
  const ch = spawn(process.execPath, [HELPER, '--adb', ADB, '--relay', BASE].concat(args), {
    env: Object.assign({}, process.env, CENV, { NOTES_TOKEN: TOKEN, SHIM_DIR: RUN, SHIM_DEVTOOLS: String(DT), SHIM_DEVICES: 'one', SHIM_LOG_SEC: '120' }, env),
    stdio: ['ignore', 'pipe', 'pipe'] });
  const run = { ch, out: '', code: null };
  ch.stdout.on('data', (d) => { run.out += d; });
  ch.stderr.on('data', (d) => { run.out += d; });
  const timer = setTimeout(() => { try { ch.kill('SIGINT'); } catch {} }, ms);
  run.done = new Promise((r) => ch.on('exit', (code) => { clearTimeout(timer); run.code = code; outputs.push(run.out); r(run); }));
  return run;
}
const until = async (fn, ms, step = 200) => { const end = Date.now() + ms; while (Date.now() < end) { if (await fn()) return true; await sleep(step); } return false; };
const pressOf = () => page.evaluate(() => window.HOST && window.HOST.bench.state().press).catch(() => null);
const site = (m) => BASE + '/' + m + '/';

try {
  console.log('Parsing (no device)');
  {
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
    ok(isNet('192.168.1.23:5555') && isNet('adb-2G0YC1ZF8B0123-AbCd._adb-tls-connect._tcp') && !isNet('2G0YC1ZF8B0123') && !isNet('emulator-5554'), 'a Wi-Fi device is told from a cable one by its name');
  }

  console.log('Finding the headset');
  {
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

  console.log('Opening and pressing Enter');
  {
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

  console.log('Watching (awake, Enter after each load, jobs, statistics, Ctrl+C)');
  {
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

  console.log('The page\'s id from the relay when the page cannot be read (v238)');
  {
    await page.goto('about:blank');
    const n0 = reqs.length;
    const r = await helper(['watch', '--once', '--no-awake', '--site', site('none')]).done;
    const asks = reqs.slice(n0).filter((x) => /\/next\?role=adb/.test(x));
    ok(/The headset k3v9q2ma is the one the relay hears from/.test(r.out) && asks.length && asks.every((x) => x.includes('hs=' + HS + '&')), 'no page to read: the helper takes the one headset the relay hears from and asks for its jobs as its helper', r.out + '\n' + asks.join('\n'));
  }

  console.log('A page at twice the pixels, and pinch-zoomed');
  {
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

  console.log('Wireless (so the headset can charge)');
  {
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

  console.log('The password');
  {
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
  relay.closeAllConnections();
  await new Promise((r) => relay.close(r));
}
console.log('\n' + pass + ' passed, ' + failed + ' failed. (Temporary files: ' + RUN + ')');
process.exit(failed ? 1 : 0);
