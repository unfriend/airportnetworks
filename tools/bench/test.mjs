// The headset bench's test (tools/bench/SPEC.md 11): node tools/bench/test.mjs [--shots <dir>] [--unreleased] [--three <rev>] [--only studio|datanet|floor|ghost|whole|overlay|ab|budget|replay|wake|deaf|rooms|crowd|together|room-faults|short|auto|adb|overview|three|start|folder|idle-empty]
// Starts its own relay (relay/server.mjs on a free port, loopback only, --static . --bench --token <random> --notes <a
// temporary folder>), opens the app in headless Chromium as the smoke test's pretend Quest (XR_SEAT and FPS_FAKE,
// imported from tools/lib/fakexr.mjs as tools/perf.mjs does; its frames driven by a timer) at #dev=on&bench=on, and drives it
// only through tools/bench/bench.mjs, as the cloud would: status, a report, two stories opened, explore mode measured
// with pretend moving rays (the pick's cost a frame), a setting borrowed and put back (after a reload in the middle of a
// job too), the left eye's picture, a probe, a short plan, a cancel; then the refusals: no password, a shared room left (v239), the
// main site (its host mapped to this machine), a relay without --bench; then script jobs (SPEC 14) on a second relay with
// --bench-scripts: refused without the flag, a script's JSON, its throw, its limit, a plan's script file, the page's own
// refusal when the relay says scripts are off, a log without the code. console.error must stay clean. Needs Playwright
// (PLAYWRIGHT_MODULE, CHROMIUM_PATH as tools/smoke.mjs). Exits 1 on a failure. Pictures (640 wide) go to --shots.
import { spawn, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import net from 'node:net';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { routeThree, threeArg } from '../lib/three.mjs';
import { fingerprint } from '../lib/fingerprint.mjs';
import { XR_SEAT, XR_SEATS, FPS_FAKE } from '../lib/fakexr.mjs';
import { stories as storiesOf } from '../stories.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.resolve(HERE, '..', '..');
const arg = n => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : ''; };
const UNRELEASED = process.argv.includes('--unreleased');   // (see page(): the shell's modules taken as they come)
const SHOTS = arg('--shots') || fs.mkdtempSync(path.join(os.tmpdir(), 'bench-shots-'));
fs.mkdirSync(SHOTS, { recursive: true });
const sleep = ms => new Promise(r => setTimeout(r, ms));
let passed = 0, failed = 0;
const ok = (c, what) => { if (c) { passed++; console.log('  ok  ', what); } else { failed++; console.log('  FAIL', what); } };
const T0 = Date.now(), el = () => ((Date.now() - T0) / 1000).toFixed(0) + ' s';

// ---- relays (each ends by itself as this test ends: killed in the finally, as relay/test.mjs does)
const procs = [];
async function relay(args, env = {}) {
  const p = spawn(process.execPath, [path.join(ROOT, 'relay', 'server.mjs'), '--port', '0', '--host', '127.0.0.1', '--static', ROOT, ...args],
    { stdio: ['ignore', 'pipe', 'pipe'], env: { ...process.env, RELAY_ARGS: '', COLLAB_SCENES: '', COLLAB_TOKEN: '', RELAY_LOG_TOKEN: '', ...env } });
  procs.push(p);
  p.out = '';
  p.stderr.on('data', d => { p.out += d; });
  p.port = await new Promise((res, rej) => {
    p.stdout.on('data', d => { p.out += d; const m = /listening on https?:\/\/[^\s]+:(\d+)/.exec(p.out); if (m) res(+m[1]); });
    p.on('exit', c => rej(new Error('relay exited with ' + c + ': ' + p.out.slice(-300))));
    setTimeout(() => rej(new Error('relay did not start')), 8000);
  });
  return p;
}
// the cloud's tool, as the cloud runs it
function bench(args, o = {}) {
  const r = spawnSync(process.execPath, [path.join(HERE, 'bench.mjs'), ...args], { encoding: 'utf8', timeout: (o.timeout || 300) * 1000,
    env: { ...process.env, NOTES_RELAY: o.relay || BASE, NOTES_TOKEN: o.token === undefined ? PASS : o.token } });
  return { code: r.status, out: r.stdout || '', err: r.stderr || '' };
}
// (the same, not blocking this process: while a Playwright route of ours must answer the page)
function benchAsync(args, o = {}) {
  return new Promise(res => {
    const p = spawn(process.execPath, [path.join(HERE, 'bench.mjs'), ...args], { stdio: ['ignore', 'pipe', 'pipe'], env: { ...process.env, NOTES_RELAY: o.relay || BASE, NOTES_TOKEN: o.token === undefined ? PASS : o.token } });
    let out = '', err = '';
    p.stdout.on('data', d => { out += d; }); p.stderr.on('data', d => { err += d; });
    const t = setTimeout(() => p.kill(), (o.timeout || 300) * 1000);
    p.on('exit', code => { clearTimeout(t); res({ code, out, err }); });
  });
}
const jobOf = r => JSON.parse(r.out);
// (why a job's check failed, for its line: the tool's exit and error, or the step's own error)
const whyNot = (r, j) => { if (!j || !j.result) try { j = JSON.parse(r.out); } catch (e) { /* not JSON */ } return whyNot2(r, j); };
const whyNot2 = (r, j) => 'exit ' + r.code + ': ' + ((j && j.result && j.result.steps && j.result.steps.map(x => x.err).filter(Boolean).join('; ')) || (j && j.why) || (r.err || r.out || '').trim().slice(-300));

const PASS = 'benchpass' + crypto.randomBytes(6).toString('hex');
const NOTES = fs.mkdtempSync(path.join(os.tmpdir(), 'bench-notes-')), notesDirs = [];
const R = await relay(['--bench', '--token', PASS, '--notes', NOTES]);
const BASE = `http://127.0.0.1:${R.port}`;
console.log('relay with --bench on ' + BASE);

// ---- the pretend headset: the smoke test's own fakes (tools/lib/fakexr.mjs)
const SEAT = String(XR_SEAT), FAKE = String(FPS_FAKE);
// (v233, the fixed view: smoke's fake answers every space alike, so spaces made by getOffsetReferenceSpace are added here,
// answered as WebXR does: a pose in an offset space is the offset's inverse times the pose in its base)
function XR_OFFSETS() {
  const F = window.__fp;
  if (!F || !window.XRSession) return;
  const mul = (a, b) => { const o = new Float32Array(16); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { let v = 0; for (let k = 0; k < 4; k++) v += a[k * 4 + j] * b[i * 4 + k]; o[i * 4 + j] = v; } return o; };
  const rt = (p, q) => { const { x, y, z, w } = q, m = new Float32Array([1 - 2 * (y * y + z * z), 2 * (x * y + z * w), 2 * (x * z - y * w), 0, 2 * (x * y - z * w), 1 - 2 * (x * x + z * z), 2 * (y * z + x * w), 0, 2 * (x * z + y * w), 2 * (y * z - x * w), 1 - 2 * (x * x + y * y), 0, p.x, p.y, p.z, 1]); return m; };
  const inv = m => { const o = new Float32Array(16); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) o[i * 4 + j] = m[j * 4 + i]; for (let j = 0; j < 3; j++) o[12 + j] = -(o[j] * m[12] + o[4 + j] * m[13] + o[8 + j] * m[14]); o[15] = 1; return o; };
  const quat = m => {
    const t = m[0] + m[5] + m[10];
    if (t > 0) { const k = 0.5 / Math.sqrt(t + 1); return { x: (m[6] - m[9]) * k, y: (m[8] - m[2]) * k, z: (m[1] - m[4]) * k, w: 0.25 / k }; }
    if (m[0] > m[5] && m[0] > m[10]) { const k = 2 * Math.sqrt(1 + m[0] - m[5] - m[10]); return { x: 0.25 * k, y: (m[4] + m[1]) / k, z: (m[8] + m[2]) / k, w: (m[6] - m[9]) / k }; }
    if (m[5] > m[10]) { const k = 2 * Math.sqrt(1 + m[5] - m[0] - m[10]); return { x: (m[4] + m[1]) / k, y: 0.25 * k, z: (m[9] + m[6]) / k, w: (m[8] - m[2]) / k }; }
    const k = 2 * Math.sqrt(1 + m[10] - m[0] - m[5]); return { x: (m[8] + m[2]) / k, y: (m[9] + m[6]) / k, z: 0.25 * k, w: (m[1] - m[4]) / k };
  };
  const posed = m => ({ matrix: m, position: { x: m[12], y: m[13], z: m[14], w: 1 }, orientation: quat(m) });
  if (typeof window.XRRigidTransform !== 'function') window.XRRigidTransform = class { constructor(p = {}, o = {}) { this.position = { x: p.x || 0, y: p.y || 0, z: p.z || 0, w: 1 }; this.orientation = { x: o.x || 0, y: o.y || 0, z: o.z || 0, w: o.w === undefined ? 1 : o.w }; } };
  const offsetable = sp => { sp.getOffsetReferenceSpace = t => offsetable(Object.assign({ addEventListener() {}, removeEventListener() {} }, { type: sp.type, floor: sp.floor, off: sp.off ? mul(sp.off, rt(t.position, t.orientation)) : rt(t.position, t.orientation) })); return sp; };
  const P = window.XRSession.prototype, rq = P.requestReferenceSpace;
  P.requestReferenceSpace = async function (type) { return offsetable(await rq.call(this, type)); };
  // (v234: as the Quest's browser does, every frame is the same XRFrame object, its methods on its prototype answering for
  // the frame of the moment: a shell that dressed it once, or waited for a frame it had not dressed yet, sees what the
  // Quest showed. Smoke's fake makes a new object a frame, which hid v233's fault)
  const f0 = F.frame, PR = {}, ONE = Object.create(PR);
  let cur = null;
  F.frame = () => {
    const fr = f0(), gv = fr.getViewerPose, gp = fr.getPose;
    const into = (b, t) => posed(mul(inv(b.off), t.matrix));
    fr.getViewerPose = b => { const vp = gv.call(fr, b); return vp && b && b.off ? { transform: into(b, vp.transform), views: vp.views.map(v => Object.assign({}, v, { transform: into(b, v.transform) })) } : vp; };
    fr.getPose = (sp, b) => { const p = gp.call(fr, sp, b); return p && b && b.off ? { transform: into(b, p.transform) } : p; };
    cur = fr;
    for (const k of Object.keys(fr)) {
      if (Object.prototype.hasOwnProperty.call(PR, k)) continue;
      if (typeof fr[k] === 'function') PR[k] = function (...a) { return cur[k].apply(cur, a); };
      else Object.defineProperty(PR, k, { get: () => cur[k], configurable: true });
    }
    return ONE;
  };
}
// (v234) a pretend headset that moves: window.__shake { until, forever, amp, rest } adds to the head's place a wobble of amp
// metres while it moves (until a time on the page's clock, or forever), and rest [x, y, z] once it lies still
function XR_SHAKE() {
  const S = window.__xrSeat;
  if (!S) return;
  const K = window.__shake = { until: 0, forever: false, amp: 0.03, rest: [0, 0, 0] }, m0 = S.m;
  S.m = (m, lift) => {
    const o = m0(m, lift), t = performance.now();
    if (K.forever || t < K.until) { const a = Math.sin(t / 70) * K.amp; o[12] += a; o[13] += a * 0.5; o[14] -= a; } else { o[12] += K.rest[0]; o[13] += K.rest[1]; o[14] += K.rest[2]; }
    return o;
  };
}
// a pretend headset lying on a desk (in place of XR_SEAT): [x, height, z, yaw, pitch, roll] in degrees, never at the origin;
// its head, eyes and controllers through window.__xrSeat as XR_SEAT's, with H 0 (the height is in M)
function XR_LYING(at) {
  const [x, y, z, yd, pd, rd] = at, R = Math.PI / 180;
  const mul = (a, b) => { const o = new Float32Array(16); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { let v = 0; for (let k = 0; k < 4; k++) v += a[k * 4 + j] * b[i * 4 + k]; o[i * 4 + j] = v; } return o; };
  const c = Math.cos, s = Math.sin, a = yd * R, b = pd * R, g = rd * R;
  const Ry = new Float32Array([c(a), 0, -s(a), 0, 0, 1, 0, 0, s(a), 0, c(a), 0, 0, 0, 0, 1]), Rx = new Float32Array([1, 0, 0, 0, 0, c(b), s(b), 0, 0, -s(b), c(b), 0, 0, 0, 0, 1]);
  const Rz = new Float32Array([c(g), s(g), 0, 0, -s(g), c(g), 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]), Tm = new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1]);
  const M = mul(Tm, mul(Ry, mul(Rx, Rz)));
  const quat = m => {
    const t = m[0] + m[5] + m[10];
    if (t > 0) { const k = 0.5 / Math.sqrt(t + 1); return { x: (m[6] - m[9]) * k, y: (m[8] - m[2]) * k, z: (m[1] - m[4]) * k, w: 0.25 / k }; }
    if (m[0] > m[5] && m[0] > m[10]) { const k = 2 * Math.sqrt(1 + m[0] - m[5] - m[10]); return { x: 0.25 * k, y: (m[4] + m[1]) / k, z: (m[8] + m[2]) / k, w: (m[6] - m[9]) / k }; }
    if (m[5] > m[10]) { const k = 2 * Math.sqrt(1 + m[5] - m[0] - m[10]); return { x: (m[4] + m[1]) / k, y: 0.25 * k, z: (m[9] + m[6]) / k, w: (m[8] - m[2]) / k }; }
    const k = 2 * Math.sqrt(1 + m[10] - m[0] - m[5]); return { x: (m[8] + m[2]) / k, y: (m[9] + m[6]) / k, z: 0.25 * k, w: (m[1] - m[4]) / k };
  };
  const Q = quat(M), qm = (p, q) => ({ x: p.w * q.x + p.x * q.w + p.y * q.z - p.z * q.y, y: p.w * q.y - p.x * q.z + p.y * q.w + p.z * q.x, z: p.w * q.z + p.x * q.y - p.y * q.x + p.z * q.w, w: p.w * q.w - p.x * q.x - p.y * q.y - p.z * q.z });
  window.__xrSeat = { x, z, yaw: a, deg: yd, H: 0, origin: false, M, mul, quat, lying: true,
    m: (m, lift) => { const o = new Float32Array(m); o[13] += lift || 0; return mul(M, o); },
    p: v => ({ x: M[0] * v.x + M[4] * v.y + M[8] * v.z + M[12], y: M[1] * v.x + M[5] * v.y + M[9] * v.z + M[13], z: M[2] * v.x + M[6] * v.y + M[10] * v.z + M[14] }),
    q: v => qm(Q, v),
    pose: m => ({ matrix: m, position: { x: m[12], y: m[13], z: m[14], w: 1 }, orientation: quat(m) }) };
}
// ------------------------------------------------------------ the whole-story run (SPEC 20, 30 November 2026), without a page
// node tools/bench/test.mjs --only whole runs this alone (no browser, a few seconds): the jobs whole posts (--dry), the
// refusals, whole-step.js's function driven by a pretend api, and --read and --against on records written here
function wholeChecks() {
  const idx = JSON.parse(fs.readFileSync(path.join(ROOT, 'packages', 'index.json'), 'utf8')), order = idx.order || [];
  const want = [...order, ...idx.packages.filter(p => p.list === 'experiments' && !order.includes(p.key)).map(p => p.key)];
  let r = bench(['whole', 'all', '--dry']);
  const lines = r.out.trim().split('\n');
  ok(r.code === 0 && lines.length === want.length && lines.every((l, i) => l.startsWith('whole story: ' + want[i] + ': open, seek, script, pic; cap 1500 s') && /need xr, borrows occl=off,auto=false,hz=120,fps=false,fov=story/.test(l)), 'whole all --dry: one job a story, order.json\'s then the rest of the Experiments set, the fair settings borrowed (' + lines.length + ' of ' + want.length + ')');
  r = bench(['whole', 'nosuchstory', '--dry']);
  ok(r.code === 1 && /No such story: nosuchstory/.test(r.err), 'whole with a story the index lacks: refused');
  r = bench(['whole', 'airports', '--cap', '5', '--dry']);
  ok(r.code === 1 && /--cap 10 to 2600/.test(r.err), 'whole --cap under 10 s: refused');
  // the step's function, as the page runs it, on a pretend story: 3 chapters of 12 s, each measure 1 s late, then explore
  const fn = new (Object.getPrototypeOf(async function () {}).constructor)('api', 'args', fs.readFileSync(path.join(HERE, 'whole-step.js'), 'utf8') + '\nreturn wholeStep(api, args);');
  const run = async (o) => {
    let t = 0;
    const app = () => ({ mode: t >= o.end ? 'explore' : 'story', t: o.stand && t > 20 ? 21 : t, playing: true, chapter: Math.min(2, Math.floor(t / 12)) });
    const api = { app, story: () => 'pretend', measure: async sec => { t += 1; const m = t >= 24 && t < 30 ? 11 : 8.4; t += sec; return { n: sec * 110, mean: m, p95: m + 1, max: m * 3, miss: m > 9 ? 40 : 1, js: 1 }; } };
    return fn(api, { cap: 60 });
  };
  return (async () => {
    const w = await run({ end: 36 }), c = w.chapters;
    ok(w.why === 'mode explore' && c.length === 3 && c.every(x => x.sec > 0 && x.n > 0) && c[1].gap > 0 && c[0].cross >= 1 && w.bad.length >= 1 && w.bad.every(s => s[2] > 8.6 || s[3] >= 5),
      'whole-step.js: ends as explore opens, figures by chapter, the seconds between slices and the slices that ran into the next chapter counted, the bad slices listed (' + JSON.stringify({ why: w.why, ch: c.map(x => [x.ch, x.sec, x.gap, x.cross, x.mean]), bad: w.bad.length }) + ')');
    const s2 = await run({ end: 999, stand: true });
    ok(s2.why === 'time stands', 'whole-step.js: a story whose time stands ends the run (' + s2.why + ')');
    // two records as show --json writes them: before and after, the second with the helper's VrApi rows
    const D = fs.mkdtempSync(path.join(os.tmpdir(), 'bench-whole-')); notesDirs.push(D);
    const rec = (id, w, rows) => ({ id, label: 'whole story: pretend', state: 'done', steps: [], result: { steps: [{ i: 0, cmd: 'open', ok: true }, { i: 1, cmd: 'seek', ok: true }, { i: 2, cmd: 'script', ok: true, out: w }] }, adb: rows ? { vrapi: { cols: ['t', 'fps', 'stale', 'cpuLvl', 'gpuLvl', 'cpuPct', 'gpuPct', 'tempC'], rows, per: [] } } : undefined });
    const w0 = Date.now();
    const after = JSON.parse(JSON.stringify(w)); after.chapters.forEach((x, i) => { x.w0 = w0 + i * 1000; x.w1 = w0 + i * 1000 + 900; x.mean = 8.4; x.miss = 2; });
    fs.writeFileSync(path.join(D, 'before.json'), JSON.stringify(rec('20261130-000000-aaaa', w)));
    fs.writeFileSync(path.join(D, 'after.json'), JSON.stringify(rec('20261130-000001-bbbb', after, [[w0 + 100, 120, 0, 2, 2, 0.3, 0.5, 40], [w0 + 1100, 120, 0, 2, 2, 0.3, 0.9, 40]])));
    const rd = bench(['whole', '--read', path.join(D, 'after.json'), '--against', path.join(D, 'before.json')]);
    const row = rd.out.split('\n').find(l => /^\| pretend \|/.test(l)) || '';
    ok(rd.code === 0 && /\| 20261130-000001-bbbb \|/.test(row) && /\| mode explore \|/.test(row) && /\| 30 \(\d+ between\) \|/.test(row) && /\| 70 \|/.test(row) && /chapter 1 \(0 s on\)/.test(row) && /GPU 50 %/.test(row),
      'whole --read: one row a run, how it ended, the GPU busy from the helper\'s rows, the weakest chapter counted from 1 (' + row + ')');
    ok(/## pretend: 20261130-000000-aaaa \(before\) and 20261130-000001-bbbb \(after\)/.test(rd.out) && /\| 3 \| 10 \| 9\.\d+ \| [\d.]+ \| 10 \| 8\.4 \| [\d.]+ \| -[\d.]+ \|/.test(rd.out),
      'whole --read --against: each chapter before and after (' + (rd.out.split('\n').filter(l => /^\| 3 \|/.test(l))[0] || rd.err.trim().slice(-200)) + ')');
    // (26 December 2026: two runs drawn at different eye sizes read as a slower release)
    const sized = (id, w, eye) => { const r = rec(id, w); r.result.report = { eyeW: eye[0], eyeH: eye[1], xr: 'ar' }; return JSON.stringify(r); };
    fs.writeFileSync(path.join(D, 'small.json'), sized('20261130-000002-cccc', w, [1512, 1584])); fs.writeFileSync(path.join(D, 'full.json'), sized('20261130-000003-dddd', after, [1680, 1760]));
    const un = bench(['whole', '--read', path.join(D, 'full.json'), '--against', path.join(D, 'small.json')]), eq = bench(['whole', '--read', path.join(D, 'full.json'), '--against', path.join(D, 'full.json')]);
    ok(/Not like for like.*1512 x 1584 before and 1680 x 1760 after \(\+23 % pixels/.test(un.out) && !/Not like for like/.test(eq.out + rd.out), 'whole --read --against: two runs drawn at different eye sizes are said not to be like for like, two of one size and two that do not say are not (' + un.out.split('\n').filter(l => /Not like/.test(l)).join('').slice(0, 200) + ')');
  })();
}
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined,
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--host-resolver-rules=MAP stories.lbi-netmed.com 127.0.0.1',
    '--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream',   // (the replay round's note: Chromium's fake microphone)
    // (--unreleased: a page whose index.html a route of ours answered has no address space of its own, and Chromium's local
    // network checks then block its socket to this machine's relay)
    ...(UNRELEASED ? ['--disable-features=LocalNetworkAccessChecks'] : [])] });
// (three.js stage 1, plan row TJ) --three 128: every context's /three.min.js answered with r128 and three-compat.js
// (tools/lib/three.mjs; 187, the default since the flip, routes nothing); browser.newPage makes its context through newContext
const BENCH_THREE = threeArg(process.argv), newCtx = browser.newContext.bind(browser);
browser.newContext = async o => { const c = await newCtx(o); await routeThree(c, BENCH_THREE, ROOT); return c; };
const errors = [];
// (--unreleased) the tree's studio file as version.json names it: its fingerprint (index.html's HOST.fingerprint, the same
// function as tools/release.mjs's) and its build stamp (STUDIO_BUILD), read once
let studioRead;
function studioNow() {
  if (studioRead !== undefined) return studioRead;
  const t = fs.readFileSync(path.join(ROOT, 'stories', 'studio.js'), 'utf8'), m = /const STUDIO_BUILD = '([0-9a-f]{16})';/.exec(t);
  return (studioRead = m ? { fp: fingerprint(t), build: m[1] } : null);
}
async function page(url, o = {}) {
  // (o.ctx: another page of the same device, its storage shared, the context's scripts as they are; o.limited: no collabMenus
  // full, so in a room the page shows the room's limited menu as a real bench headset does: the together round, L4's fix)
  const ctx = o.ctx || await browser.newContext({ viewport: o.viewport || { width: 1280, height: 800 }, serviceWorkers: 'block' });
  if (!o.ctx) await ctx.addInitScript(([origin, pass, menus]) => {
    try {
      for (const k of ['collabAutoAll', 'collabAutoWelcome', 'tutorialHold', 'runAuto']) localStorage.setItem(k, 'off');
      localStorage.setItem('collabAskDefault', 'walk'); if (!menus) localStorage.setItem('collabMenus', 'full'); localStorage.setItem('devSeen', 'networks-v999');
      localStorage.setItem('relayTokens', JSON.stringify({ [origin]: pass }));
    } catch (e) { /* storage blocked */ }
  }, [new URL(url).origin, PASS, !!o.limited]);
  // (the rooms round, R1: no peer to peer at all, so nothing ever asks PeerJS's public server)
  if (o.peerOff && !o.ctx) await ctx.addInitScript(() => { try { localStorage.setItem('collabPeer', 'off'); } catch (e) { /* storage blocked */ } });
  if (o.mic) await ctx.grantPermissions(['microphone'], { origin: new URL(url).origin }).catch(() => {});
  // (the wake round: navigator.wakeLock stubbed, window.__wake.mode 'ok' grants it, anything else refuses)
  if (o.wake) await ctx.addInitScript(() => { const W = window.__wake = { mode: 'ok', n: 0, lock: null }; Object.defineProperty(navigator, 'wakeLock', { configurable: true, value: { request: async () => { W.n++; if (W.mode !== 'ok') throw new Error('stubbed refusal'); const l = { released: false, release: async () => { l.released = true; }, addEventListener() {} }; W.lock = l; return l; } } }); });
  if (o.xr !== false && !o.ctx) {
    await ctx.addInitScript(o.lying ? `(${XR_LYING})(${JSON.stringify(o.lying)});` : `(${SEAT})(${JSON.stringify(XR_SEATS[0])});`);
    if (o.shake) await ctx.addInitScript(`(${XR_SHAKE})();`);
    if (o.turn) await ctx.addInitScript(`(${XR_TURN})();`);
    await ctx.addInitScript(`(${FAKE})();`);
    // (o.limited: smoke's FPS_FAKE asks for the full menu, as every test page does; taken back after it, L4's fix)
    if (o.limited) await ctx.addInitScript(() => { try { localStorage.removeItem('collabMenus'); } catch (e) { /* storage blocked */ } });
    if (o.anchors) await ctx.addInitScript(`(${XR_ANCHORS})();`);   // (v295: the device's saved anchors, the rooms round)
    await ctx.addInitScript(`(${XR_OFFSETS})();`);
    // (the pretend headset's frames: a timer steps its session, as the headset's own display would, on the page's clock as
    // a real session's frame times are)
    await ctx.addInitScript(() => { setInterval(() => { const F = window.__fp; if (F && F.session && !F.session.ended && F.session.cbs.size) { F.time = performance.now() - 1000 / 72; F.step(1); } }, 15); });
  }
  // (--unreleased: a builder's run before the release, tools/release.mjs being the main conversation's: index.html's MODS_FP
  // names the last release's bench.js, which the page refuses; served unstamped, as an unreleased checkout's, it takes the
  // shell's modules as they come)
  if (UNRELEASED && !o.ctx) await ctx.route(u => /^\/(index\.html)?$/.test(u.pathname), async route => { const r = await route.fetch(); await route.fulfill({ response: r, body: (await r.text()).replace(/const MODS_FP = \{[^}\n]*\};/, 'const MODS_FP = {};') }); });
  // (and its version.json names the tree's studio file, its fingerprint and build stamp, as tools/release.mjs will write them
  // (V1c): a builder's rebuilt studio is then the one the site serves, and a job that opens a scene is not refused with
  // 'reload the page'. A section's own route for version.json, added later, still answers first)
  if (UNRELEASED && !o.ctx) await ctx.route(u => u.pathname === '/version.json', async route => { try { const res = await route.fetch(), b = await res.json(), S = studioNow(); if (S) b.stories = Object.assign({}, b.stories, { studio: Object.assign({}, b.stories && b.stories.studio, S) }); await route.fulfill({ response: res, json: b }); } catch (e) { /* the page went on meanwhile */ } });
  const p = await ctx.newPage();
  p.setDefaultTimeout(120000);
  const tag = o.tag || 'page';
  p.on('pageerror', e => errors.push(tag + ': page error: ' + (e.stack || e.message).slice(0, 300)));
  p.on('console', m => { if (m.type() === 'error' && !/404|Failed to load resource/.test(m.text())) errors.push(tag + ': console.error: ' + m.text().slice(0, 300)); });
  await p.goto(url);
  return { ctx, p };
}
const state = p => p.evaluate(() => (typeof HOST !== 'undefined' && HOST.bench ? HOST.bench.state() : null));
const waitPhase = (p, ph, ms = 60000) => p.waitForFunction(ph => typeof HOST !== 'undefined' && HOST.bench && HOST.bench.state().phase === ph, ph, { timeout: ms, polling: 250 });   // (by time: a fresh page's animation frames may not come while the software GPU is busy elsewhere)

// ------------------------------------------------------------ v241: the studio's editing, a dry run (SPEC 19)
// node tools/bench/test.mjs --only studio runs this section alone. bench/plans/studio-edit.json, its stretches shortened
// and its pictures but one left out, on a pretend headset of its own: every step runs, an object moves while held and is
// back after Undo, no request that writes leaves the page for the relay's scenes, the choke point refuses one asked for
// during the job, nothing is stored on the device, and the dry run is over after the job
const ONLY = arg('--only'), ONLY_DONE = new Error('only');
// (HO, SPEC 41.4 and 5.5: the headset overview's page steps on a real page: renew moves bench mode's end, the report says
// until and depth, benchoff ends its job done and the next hello reads off, switched off from the overview)
async function overviewRound() {
  const H = { Authorization: 'Bearer ' + PASS, 'Content-Type': 'application/json' };
  const api = (p, b) => fetch(BASE + p, { method: b ? 'POST' : 'GET', headers: H, body: b ? JSON.stringify(b) : undefined }).then(async x => ({ status: x.status, json: await x.json().catch(() => ({})) }));
  const O = await page(`${BASE}/index.html#dev=on&bench=on&benchplan=none`, { tag: 'overview' });
  await waitPhase(O.p, 'enter');
  const hs = (await state(O.p)).hs;
  const ended = async id => { for (let i = 0; i < 120; i++) { const j = (await api('/api/bench/jobs/' + id)).json; if (j.state && !['queued', 'running'].includes(j.state)) return j; await sleep(500); } return {}; };
  const ov = (label, cmd) => api('/api/bench/jobs', { v: 1, label: label + ' (overview)', to: 'page', hs, from: 'overview', ttl: 60, steps: [{ cmd }] });
  const r0 = (await api('/api/bench/jobs', { label: 'report', hs, need: 'any', steps: [{ cmd: 'report' }] })).json.id;
  const j0 = await ended(r0), rep0 = ((j0.result || {}).steps || [])[0] || {};
  const u0 = rep0.out && rep0.out.until;
  ok(j0.state === 'done' && u0 > Date.now() + 11 * 3600e3 && rep0.out && 'depth' in rep0.out, 'the report says until (twelve hours on) and depth (' + JSON.stringify(rep0.out && { until: u0, depth: rep0.out.depth }) + ')');
  // (depth's four states from a stand-in HOST.occlusion whose only member is state(): what is read is recorded, so a call of
  // anything else (a start, a pause) shows; the real module put back afterwards)
  const dz = await O.p.evaluate(() => {
    const real = HOST.occlusion, used = [], out = {};
    const shapes = {
      noar: { session: false, ar: false, depth: null },
      vr: { session: true, ar: false, depth: { enabled: true, frames: 9, valid: 9 } },
      granted: { session: true, ar: true, depth: { enabled: true, frames: 50, valid: 7 }, lastDepthAt: performance.now() - 400 },
      less: { session: true, ar: true, depth: { enabled: false, why: 'not asked for: AR asks for less' } },
      none: { session: true, ar: true, depth: { enabled: false, why: 'not given by the browser' } },
    };
    try {
      for (const [k, st] of Object.entries(shapes)) {
        HOST.occlusion = new Proxy({ state: () => JSON.parse(JSON.stringify(st)) }, { get(t, p) { used.push(String(p)); return t[p]; } });
        out[k] = HOST.bench.depth();
      }
      HOST.occlusion = null; out.gone = HOST.bench.depth();
    } finally { HOST.occlusion = real; }
    return { out, used: [...new Set(used)] };
  });
  const D = dz.out;
  ok(D.noar.s === 'noar' && D.vr.s === 'noar' && D.granted.s === 'granted' && D.granted.n === 7 && D.granted.ago >= 300 && D.granted.ago < 5000 && D.less.s === 'less' && D.none.s === 'none' && D.gone === null,
    'depth\'s four states: noar (no session, or VR), granted (n the valid depth frames, ago in ms), less, none; null with no occlusion (' + JSON.stringify(D) + ')');
  ok(dz.used.every(k => k === 'state'), 'depth only reads HOST.occlusion.state(): nothing started or paused (' + dz.used.join(', ') + ')');
  await sleep(1200);
  const pr = await ov('Renew', 'renew');
  const jr = pr.status === 201 ? await ended(pr.json.id) : {}, rr = ((jr.result || {}).steps || [])[0] || {};
  ok(jr.state === 'done' && rr.out && rr.out.was === u0 && rr.out.until > u0, 'renew from the overview: done, bench mode\'s end moved on (' + pr.status + ' ' + jr.state + ' ' + JSON.stringify(rr.out) + ')');
  const st1 = await state(O.p);
  const kept = await O.p.evaluate(() => { try { return JSON.parse(localStorage.getItem('benchOn')).until; } catch (e) { return 0; } });
  ok(st1.on && st1.phase === 'enter' && kept === rr.out.until, 'the page stays on, the new end kept as a switch-on keeps it (' + st1.phase + ', ' + kept + ')');
  await sleep(10500);   // (one overview job every 10 s a headset)
  const po = await ov('Bench mode off', 'benchoff');
  const jo = po.status === 201 ? await ended(po.json.id) : {}, ro = ((jo.result || {}).steps || [])[0] || {};
  ok(jo.state === 'done' && ro.out && ro.out.off === true, 'benchoff from the overview: its job ends done (' + po.status + ' ' + jo.state + ' ' + JSON.stringify(ro.out) + ')');
  await O.p.waitForFunction(() => !HOST.bench.state().on, null, { timeout: 20000 }).catch(() => {});
  const st2 = await state(O.p);
  ok(!st2.on && st2.phase === 'off' && st2.why === 'switched off from the overview', 'the page: bench mode off, switched off from the overview (' + st2.phase + ', ' + st2.why + ')');
  let row = null;
  for (let i = 0; i < 40; i++) { row = ((await api('/api/bench')).json.headsets || []).find(x => x.hs === hs); if (row && row.phase === 'off') break; await sleep(500); }
  ok(row && row.phase === 'off' && row.report && row.report.why === 'switched off from the overview' && row.report.until === 0, 'the next hello reads off, why and no end (' + JSON.stringify(row && { phase: row.phase, why: row.report && row.report.why, until: row.report && row.report.until }) + ')');
  const pb = await api('/api/bench/jobs', { label: 'benchoff in the middle', hs, need: 'any', steps: [{ cmd: 'benchoff' }, { cmd: 'report' }] });
  ok(pb.status === 400 && /benchoff/.test(pb.json.error || ''), 'benchoff only as a job\'s last step (' + pb.status + ' ' + (pb.json.error || '') + ')');
  await O.ctx.close();
}
// (30 November 2026) a whole-story run on a page, as the headset runs it, shortened by its cap: a relay with --bench-scripts of its own
async function wholeLive() {
  const ND = fs.mkdtempSync(path.join(os.tmpdir(), 'bench-notes-'));
  notesDirs.push(ND);
  const RW = await relay(['--bench', '--bench-scripts', '--token', PASS, '--notes', ND]);
  const so = { relay: `http://127.0.0.1:${RW.port}`, timeout: 400 };
  const WP = await page(`${so.relay}/index.html#dev=on&bench=on&benchplan=none`, { tag: 'whole', viewport: { width: 640, height: 400 }, xr: false });
  await waitPhase(WP.p, 'enter');
  const r = bench(['whole', 'airports', '--cap', '16', '--need', 'page'], so);
  const row = r.out.split('\n').find(l => /^\| airports \|/.test(l)) || '';
  ok(r.code === 0 && /\| (cap|mode explore) \|/.test(row) && /chapter \d+ \(\d+ s on\)/.test(row) && /\| [1-9]\d* \| /.test(row),
    'whole airports --cap 16 on a page: played from its start, measured in slices, read back as a row (' + (row || 'exit ' + r.code + ': ' + (r.err || r.out).trim().slice(-300)) + ')');
  await WP.ctx.close();
}
// ------------------------------------------------------------ three.js per device (SPEC 44, TJ stage 1, v364)
// node tools/bench/test.mjs --only three runs this alone. threeChecks, without a page: whole-step.js's pictures on the pretend
// story (the slices' times with and without), three-ab's order and next due thing, and three-ab --read's arithmetic on records
// written here (a job of the wrong revision left out); threeLive, a page on a relay of its own: the relay's and the page's
// refusals, three 187 and back, --three's wait before it posts, three-ab from the first arm to done
async function threeChecks() {
  const fn = new (Object.getPrototypeOf(async function () {}).constructor)('api', 'args', fs.readFileSync(path.join(HERE, 'whole-step.js'), 'utf8') + '\nreturn wholeStep(api, args);');
  // (the pretend story of wholeChecks: 3 chapters of 12 s, each measure 1 s late; a picture takes 0.7 s of story time)
  const run = async pics => {
    let t = 0;
    const app = () => ({ mode: t >= 36 ? 'explore' : 'story', t, playing: true, chapter: Math.min(2, Math.floor(t / 12)) });
    let n = 0;
    const api = { app, story: () => 'pretend', peek: () => [0, 12, 24], pic: async () => { t += 0.7; return { n: ++n }; },
      measure: async sec => { t += 1; t += sec; return { n: Math.round(sec * 110), mean: 8.4, p95: 9, max: 30, miss: 1, js: 1, h25: 2, three: { glErr: 1 } }; } };
    return fn(api, pics ? { cap: 60, pics } : { cap: 60 });
  };
  const w0 = await run(0), w3 = await run(3), near = (a, b) => Math.abs(a - b) < 1e-6;
  const end = s => s[0] + 1 + s[7];
  const after = new Set((w3.pics || []).map(p => p.t));
  const moved = w3.slices.filter((s, i) => !near(s[0], (w0.slices[i] || [])[0]));
  ok(w3.pics && w3.pics.length === 3 && w3.pics.every(p => p.n && !p.err) && w3.pics.map(p => p.ch).join() === '0,1,2' && w3.pics.map(p => p.at).join() === '6,18,30',
    'whole-step.js --pics 3: one picture in the middle of each chapter (' + JSON.stringify(w3.pics) + ')');
  ok(w0.slices.length === w3.slices.length && w3.slices.every((s, i) => near(end(s), end(w0.slices[i]))) && moved.length === 3 && moved.every(s => near(s[7], 4.3)) && !w0.pics,
    'whole-step.js: the pictures do not move the 5 s slices: every slice ends where it ends without pictures, the three after a picture start 0.7 s later and run 4.3 s (' + JSON.stringify({ without: w0.slices.map(s => [s[0], s[7]]), with: w3.slices.map(s => [s[0], s[7]]) }) + ')');
  ok(w3.chapters.every(c => c.h25 > 0 && c.gl > 0) && w0.chapters.reduce((a, c) => a + c.h25, 0) === w0.slices.length * 2, 'whole-step.js: frames over 25 ms and GL errors counted per chapter (' + JSON.stringify(w3.chapters.map(c => [c.h25, c.gl])) + ')');
  const w1 = await run(1);
  ok(w1.pics && w1.pics.length === 1 && w1.pics[0].ch === 1, 'whole-step.js --pics 1: the middle chapter (' + JSON.stringify(w1.pics) + ')');
  // three-ab's order and next due thing, as cmd/three.mjs has them
  const T3 = await import(path.join(HERE, 'cmd', 'three.mjs'));
  const st = T3.stateNew({ what: 'p.json', hs: 'abcd1234', order: 'abba' }), seen = [];
  for (let i = 0; i < 5; i++) { const d = T3.nextDue(st, ['done']); seen.push(d.do === 'arm' ? d.arm + d.rev : d.do); if (d.do === 'arm') st.arms.push({ k: d.k, arm: d.arm, rev: d.rev, jobs: ['x'] }); }
  ok(seen.join() === 'A128,B187,B187,A128,reset' && T3.nextDue(st, ['running']).do === 'wait' && T3.nextDue(Object.assign({}, st, { done: true }), []).do === 'done' && T3.nextDue(T3.stateNew({ order: 'baab' }), []).arm === 'B',
    'three-ab: abba is r128, r187, r187, r128, then three default; a running arm waits; baab starts with r187 (' + seen.join() + ')');
  ok(T3.stateClash(st, { what: 'p.json', hs: 'abcd1234', order: 'baab' }) !== '' && T3.stateClash(st, { what: 'p.json', hs: 'abcd1234', order: 'abba' }) === '', 'three-ab: a state file of another order (or plan, or headset) refused');
  // --read on records written here: whole runs of one story, two arms each, and a fifth job that ran r128 in a B arm
  const D = fs.mkdtempSync(path.join(os.tmpdir(), 'bench-three-')); notesDirs.push(D);
  const rec = (id, rev, mean, miss, h25) => ({ id, label: 'whole story: pretend', state: 'done', result: { report: { three: { rev, repairs: rev === '187' ? 8 : 0 } },
    steps: [{ i: 2, cmd: 'script', ok: true, out: { story: 'pretend', chapters: [{ ch: 0, sec: 10, n: 1000, mean, miss, max: 20, h25, gl: 0 }] } }] } });
  const J = [['a1', '128', 8.4, 2, 1], ['b1', '187', 8.6, 4, 3], ['b2', '187', 8.8, 6, 5], ['a2', '128', 8.2, 4, 3], ['bad', '128', 50, 900, 99]];
  for (const [id, rev, m, x, h] of J) fs.writeFileSync(path.join(D, id + '.json'), JSON.stringify(rec(id, rev, m, x, h)));
  const f = n => path.join(D, n + '.json');
  const S = { v: 1, what: 'whole:pretend', hs: 'abcd1234', order: 'abba', pics: 0, view: '', done: true, reset: 'r', arms: [
    { k: 0, arm: 'A', rev: '128', jobs: [f('a1')] }, { k: 1, arm: 'B', rev: '187', jobs: [f('b1'), f('bad')] }, { k: 2, arm: 'B', rev: '187', jobs: [f('b2')] }, { k: 3, arm: 'A', rev: '128', jobs: [f('a2')] }] };
  fs.writeFileSync(path.join(D, 'state.json'), JSON.stringify(S));
  const r = bench(['three-ab', '--read', path.join(D, 'state.json'), '--md', path.join(D, 'out.md')]);
  const row = k => r.out.split('\n').find(l => l.startsWith('| pretend: ' + k + ' |')) || '';
  ok(r.code === 0 && /\| pretend: mean ms \| 8\.4 \| 8\.2 \| 8\.6 \| 8\.8 \| 8\.3 \| 8\.7 \| \+0\.4 \| 0\.2 \|/.test(row('mean ms')) && /\| pretend: missed\/s \| 0\.2 \| 0\.4 \| 0\.4 \| 0\.6 \| 0\.3 \| 0\.5 \| \+0\.2 \| 0\.2 \|/.test(row('missed/s'))
    && /\| pretend: over 25 ms \| 1 \| 3 \| 3 \| 5 \| 2 \| 4 \| \+2 \| 2 \|/.test(row('over 25 ms')) && fs.existsSync(path.join(D, 'out.md')),
    'three-ab --read: each row as A1, A2, B1, B2, their means, B minus A and the spread (' + [row('mean ms'), row('missed/s'), row('over 25 ms')].join(' / ') + ')');
  ok(/Left out: .*bad\.json \(arm 2, B\): runs r128, not its arm's r187/.test(r.out) && (r.out.match(/ \| done \| r(128|187) \| /g) || []).length === 5,
    'three-ab --read: every job\'s three.js listed; a job of the wrong revision named and left out (' + ((r.out.match(/Left out:.*/) || [''])[0].slice(0, 200)) + ')');
}
async function threeLive() {
  const ND = fs.mkdtempSync(path.join(os.tmpdir(), 'bench-notes-'));
  notesDirs.push(ND);
  const RT = await relay(['--bench', '--token', PASS, '--notes', ND]);
  const so = { relay: `http://127.0.0.1:${RT.port}`, timeout: 300 };
  const post = b => fetch(so.relay + '/api/bench/jobs', { method: 'POST', headers: { Authorization: 'Bearer ' + PASS, 'Content-Type': 'application/json' }, body: JSON.stringify(b) }).then(async x => ({ status: x.status, j: await x.json().catch(() => ({})) }));
  const get = id => fetch(so.relay + '/api/bench/jobs/' + id, { headers: { Authorization: 'Bearer ' + PASS } }).then(x => x.json());
  // the relay's refusals: no last reload, a revision it does not know, an automatic plan; a dotted setting taken
  const p1 = await post({ need: 'any', steps: [{ cmd: 'three', rev: '187' }] }), p2 = await post({ need: 'any', steps: [{ cmd: 'three', rev: '150' }, { cmd: 'reload' }] });
  const p3 = await post({ need: 'any', from: 'auto', steps: [{ cmd: 'three', rev: '187' }, { cmd: 'reload' }] }), p4 = await post({ need: 'page', with: { 'three.zdepth': 'ours' }, steps: [{ cmd: 'report' }] });
  ok(p1.status === 400 && /three only in a job whose last step is reload/.test(p1.j.error) && p2.status === 400 && /rev: 128, 187 or default/.test(p2.j.error) && p3.status === 400 && /never holds a three step/.test(p3.j.error) && p4.status === 201,
    'the relay: a three step only with reload last, only 128, 187 or default, never in an automatic plan; three.zdepth a setting\'s name (' + [p1, p2, p3, p4].map(x => x.status + ' ' + (x.j.error || '')).join(' | ') + ')');
  if (p4.j.id) bench(['cancel', p4.j.id], so);
  const TP = await page(`${so.relay}/index.html#dev=on&bench=on&benchplan=none`, { tag: 'three', viewport: { width: 640, height: 400 }, xr: false });
  await waitPhase(TP.p, 'enter');
  const hs = (await state(TP.p)).hs;
  let loads = 0;
  TP.p.on('load', () => { loads++; });
  // (read once the page asks again: a reload's new page, its bench mode back on)
  const rev = async () => { for (let i = 0; i < 3; i++) { try { await waitPhase(TP.p, 'enter', 30000); return await TP.p.evaluate(() => ({ rev: THREE.REVISION, compat: !!THREE.COMPAT, want: localStorage.getItem('threeRev'), asked: self.THREE_ASKED })); } catch (e) { if (i === 2) return { err: e.message }; await sleep(1000); } } };
  let st = bench(['status'], so), srow = st.out.split('\n').find(l => l.includes(hs)) || '';
  ok(/\| r187 \(\d+ repairs\) \|/.test(srow), 'status: the three column says r187, the default since the flip, and its repairs (' + srow.trim() + ')');
  // three 128: the page reloads into r128 (its own chooser, threeRev 128 with developer mode on: three-r128.min.js)
  let l0 = loads;
  let r = bench(['three', '128', '--hs', hs, '--wait', '120'], so);
  let v = await rev();
  ok(r.code === 0 && new RegExp(hs + ' runs three\\.js r128').test(r.out + r.err) && v.rev === '128' && v.compat && v.want === '128' && v.asked === '128',
    'three 128: the job of three and reload, the page loaded again with r128 and three-compat.js, said (' + (r.out.trim() || r.err.trim().slice(-300)) + ' ' + JSON.stringify(v) + ', ' + (loads - l0) + ' loads)');
  for (let i = 0; i < 20 && !/\| r128 \(0 repairs\) \|/.test(srow); i++) { await sleep(1000); srow = bench(['status'], so).out.split('\n').find(l => l.includes(hs)) || ''; }
  ok(/\| r128 \(0 repairs\) \|/.test(srow), 'status: the three column says r128 and its repairs (' + srow.trim() + ')');
  // three.zdepth refused on r128, the page's own check of a three step without a reload (the relay never sends one)
  r = bench(['send', 'set', 'name=three.zdepth', 'value=three', '--need', 'page', '--hs', hs, '--json'], so);
  let j = r.code !== undefined ? (() => { try { return jobOf(r); } catch (e) { return {}; } })() : {};
  ok(r.code === 1 && /three\.zdepth only on r187 \(this page runs r128\)/.test(JSON.stringify(j.result || {}) + r.err), 'set three.zdepth on r128: refused, said (' + whyNot(r, j).slice(0, 160) + ')');
  // three 187: the page reloads into r187 (its own chooser, threeRev 187 with developer mode on), status and the command say so
  l0 = loads;
  r = bench(['three', '187', '--hs', hs, '--wait', '120'], so);
  v = await rev();
  ok(r.code === 0 && new RegExp(hs + ' runs three\\.js r187').test(r.out) && v.rev === '187' && v.compat && v.want === '187' && v.asked === '187',
    'three 187: the job of three and reload, the page loaded again with r187 and three-compat.js, said (' + (r.out.trim() || r.err.trim().slice(-300)) + ' ' + JSON.stringify(v) + ', ' + (loads - l0) + ' loads)');
  for (let i = 0; i < 20 && !/\| r187 \(\d+ repairs\) \|/.test(srow); i++) { await sleep(1000); srow = bench(['status'], so).out.split('\n').find(l => l.includes(hs)) || ''; }
  ok(/\| r187 \(\d+ repairs\) \|/.test(srow), 'status: r187 with its repairs (' + srow.trim() + ')');
  // three.zdepth on r187: borrowed and put back at the job's end
  r = bench(['send', 'set', 'name=three.zdepth', 'value=three', '--need', 'page', '--hs', hs, '--json'], so);
  j = (() => { try { return jobOf(r); } catch (e) { return {}; } })();
  const zd = await TP.p.evaluate(() => THREE.COMPAT.ownDepth);
  ok(r.code === 0 && j.result && j.result.steps[0].out && j.result.steps[0].out.was === 'ours' && j.result.steps[0].out.now === 'three' && zd === false,
    'set three.zdepth=three on r187: COMPAT.ownDepth on for the job, put back after it (' + whyNot(r, j).slice(0, 120) + ', after: ' + zd + ')');
  // --three 128 before a plan: the plan's job posted only once the page has reloaded into r128 and asks again
  const plan = path.join(SHOTS, 'three-tiny.json');
  // (a story open: a page with none draws no frames, and a measure then waits for its watchdog)
  fs.writeFileSync(plan, JSON.stringify({ v: 1, label: 'three tiny', need: 'page', steps: [{ cmd: 'open', story: 'hello' }, { cmd: 'wait', sec: 3 }, { cmd: 'measure', sec: 1, name: 'm' }] }));
  r = bench(['run', plan, '--hs', hs, '--three', '128', '--no-wait', '--wait', '120'], so);
  const pid = (r.out.trim().split('\n').pop() || '').trim(), tid = ((r.err.match(/Job (\S+) queued: three\.js r128/) || [])[1]) || '';
  let pj = pid ? await get(pid) : {};
  for (let i = 0; i < 40 && pj && !['done', 'failed', 'cancelled', 'expired'].includes(pj.state); i++) { await sleep(1000); pj = await get(pid); }
  const tj = tid ? await get(tid) : {};
  ok(r.code === 0 && tj.state === 'done' && pj.state === 'done' && pj.at > tj.ended && pj.result.report.three.rev === '128' && pj.result.steps[2].out.three && pj.result.steps[2].out.three.rev === '128',
    'run --three 128: the three job done and the page back on r128 before the plan\'s job was posted; the job and its stretch say r128 (' + JSON.stringify({ code: r.code, three: tj.state, ended: tj.ended, at: pj.at, state: pj.state, err: r.err.trim().slice(-200) }) + ')');
  const seg = pj.result && pj.result.steps[2] && pj.result.steps[2].out, t3 = seg && seg.three;
  ok(t3 && t3.prog > 0 && Number.isInteger(t3.glErr) && t3.settled === 0 && t3.layer === null && t3.depthSensing === null && 'fov' in t3 && Number.isInteger(seg.h25),
    'a measured stretch records three.js: revision, repairs, GL errors, programs, the session\'s mends, the layer, depth sensing, foveation, and frames over 25 ms (' + JSON.stringify(t3) + ', h25 ' + (seg && seg.h25) + ')');
  // three-ab: abba from the first arm to done, a call at a time
  const SF = path.join(SHOTS, 'three-ab-' + hs + '.json'), said = [];   // (the page's id: a state of an earlier run with --shots is another run's)
  let done = false;
  for (let i = 0; i < 90 && !done; i++) {
    const x = bench(['three-ab', plan, '--hs', hs, '--order', 'abba', '--state', SF, '--wait', '120'], so);
    const line = (x.out.trim() || x.err.trim()).split('\n').pop();
    said.push(x.code + ' ' + (x.code !== 0 ? line.slice(0, 160) : /still running/.test(line) ? 'still' : /posted/.test(line) ? 'posted' : /done/.test(line) ? 'done' : line.slice(0, 120)));
    if (x.code !== 0) break;
    if (/done/.test(line) && !/posted/.test(line)) done = true;
    else if (/still running/.test(line)) await sleep(2000);
  }
  const S = fs.existsSync(SF) ? JSON.parse(fs.readFileSync(SF, 'utf8')) : {};
  v = await rev();
  ok(done && S.done && S.reset && (S.arms || []).map(a => a.arm + a.ran).join() === 'A128,B187,B187,A128' && said.includes('0 still') && v.rev === '187' && v.want === null,
    'three-ab abba: one arm a call, each waited for while still running, r128 r187 r187 r128, then three default (the page back on r187, the default since the flip, threeRev gone) (' + said.join(', ') + '; ' + JSON.stringify(v) + ')');
  const again = bench(['three-ab', plan, '--hs', hs, '--order', 'abba', '--state', SF], so), clash = bench(['three-ab', plan, '--hs', hs, '--order', 'baab', '--state', SF], so);
  ok(again.code === 0 && /done/.test(again.out) && clash.code === 1 && /another run's/.test(clash.err), 'three-ab after done says done; the same state with another order refused (' + again.out.trim().slice(0, 100) + ' | ' + clash.err.trim().slice(0, 100) + ')');
  // --read: every arm's job ran its arm's three.js; each row's A and B the mean of its two runs, the spread their larger gap
  const rd = bench(['three-ab', '--read', SF], so), recs = {};
  for (const a of S.arms || []) for (const id of a.jobs) recs[id] = await get(id);
  const m = a => { const g = ((recs[a.jobs[0]] && recs[a.jobs[0]].result && recs[a.jobs[0]].result.steps) || []).find(x => x.cmd === 'measure'); return g && g.out ? g.out.mean : NaN; };
  const A = (S.arms || []).filter(a => a.arm === 'A').map(m), B = (S.arms || []).filter(a => a.arm === 'B').map(m), r2x = x => Math.round(x * 100) / 100;
  const want = `| ${r2x(A[0])} | ${r2x(A[1])} | ${r2x(B[0])} | ${r2x(B[1])} | ${r2x((A[0] + A[1]) / 2)} | ${r2x((B[0] + B[1]) / 2)} |`;
  const mrow = rd.out.split('\n').find(l => /: mean ms \|/.test(l)) || '';
  ok(rd.code === 0 && !/Left out/.test(rd.out) && mrow.includes(want) && (rd.out.match(/ \| done \| r(128|187) \| /g) || []).length === 4,
    'three-ab --read on the live run: four jobs, each of its arm\'s three.js, the mean row as A1 A2 B1 B2 A B (' + mrow + ' want ' + want + ')');
  await TP.ctx.close();
}
async function studioSection() {
  const S = await page(`${BASE}/index.html#dev=on&bench=on&benchplan=none`, { tag: 'studio' });
  const writes = [], dryLog = [];
  S.p.on('request', q => { if (/\/api\/scenes/.test(q.url()) && !['GET', 'HEAD'].includes(q.method())) writes.push(q.method() + ' ' + q.url().replace(/\?.*$/, '')); });
  S.p.on('console', m => { if (/^bench: not saved/.test(m.text())) dryLog.push(m.text()); });
  await waitPhase(S.p, 'enter');
  const hs = (await state(S.p)).hs;
  await S.p.evaluate(() => HOST.bench.test({ stillMs: 300, stillMax: 3000 }));
  await S.p.click('#benchEnter');
  await S.p.waitForFunction(() => !!HOST.session, null, { timeout: 30000 });
  const keys = () => S.p.evaluate(() => Object.keys(localStorage).filter(k => !/^bench/.test(k)).sort().map(k => k + '=' + String(localStorage.getItem(k)).slice(0, 40)));
  const k0 = await keys();
  const plan = JSON.parse(fs.readFileSync(path.join(ROOT, 'bench', 'plans', 'studio-edit.json'), 'utf8'));
  let pics = 0;
  const steps = plan.steps.filter(x => x.cmd !== 'pic' || !pics++).map(x => (x.sec ? Object.assign({}, x, { sec: Math.min(x.sec, x.cmd === 'wait' ? 1 : 3) }) : x));
  const wi = steps.findIndex(x => x.cmd === 'edit' && x.do === 'off');
  steps.splice(wi, 0, { cmd: 'wait', sec: 6, label: 'the test asks for a save here' });
  const f = path.join(SHOTS, 'test-studio-edit.json');
  fs.writeFileSync(f, JSON.stringify(Object.assign({}, plan, { steps })));
  const rr = bench(['run', f, '--hs', hs, '--no-wait', '--any-fp']), id = rr.out.trim();
  ok(/^\d{8}-\d{6}-[a-z0-9]{4}$/.test(id), 'the shortened studio-edit plan posted (' + (id || rr.err.trim().slice(-300)) + ')');
  // during the job: the move's object away from where it stood while held; then a save asked for through the studio's own call
  let heldAway = 0, asked = null, dryOn = false;
  const t0 = Date.now();
  for (; Date.now() - t0 < 600000;) {
    const b = await S.p.evaluate(() => { const s = HOST.bench.state(); return { job: s.job, dry: HOST.bench.dry(), held: HOST.curKey === 'studio' && HOST.cur ? HOST.cur.peek('STUDIO.bench.state().held') : null }; });
    if (!b.job) { if (Date.now() - t0 > 20000) break; await sleep(300); continue; }
    if (b.held && b.held.some(h => /^item:/.test(h))) heldAway++;
    if (b.job.step === wi && asked === null) {
      dryOn = b.dry;
      asked = await S.p.evaluate(() => HOST.cur.peek("getJSON(location.origin + '/api/scenes/bliss-xp/layout', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' }).then(() => 'sent', e => e.message)"));
    }
    await sleep(250);
  }
  const r = bench(['show', id, '--json']);
  const j = r.code === 0 ? jobOf(r) : {};
  const st = (j.result && j.result.steps) || [];
  const hard = st.filter(x => !x.ok && !steps[x.i].soft), soft = st.filter(x => !x.ok && steps[x.i].soft);
  ok(j.state === 'done' && j.result.ok && !hard.length && st.length === steps.length, 'studio-edit (shortened): every step ran (' + j.state + ', ' + st.length + ' of ' + steps.length + (hard.length ? '; ' + hard.map(x => (x.i + 1) + ' ' + x.err).join('; ') : '') + (soft.length ? '; soft: ' + soft.map(x => (x.i + 1) + ' ' + (steps[x.i].do || x.cmd) + ': ' + x.err).join('; ') : '') + ')');
  const out = (d, n = 0) => (st.filter(x => x.cmd === 'edit' && steps[x.i].do === d)[n] || {}).out || null;
  const on = out('on'), mv = out('move'), un = out('undo'), pt = out('point'), sl = out('select'), cy = out('cycle'), pn = out('panel');
  ok(on && on.was === false && on.edit === true, 'edit on: the Edit button pressed with the pretend ray turned editing on (' + JSON.stringify(on) + ')');
  ok(pt && pt.reached > 1 && pt.hovers > 0, 'edit point: the ray swept across ' + (pt && pt.reached) + ' items in reach, hovering ' + (pt && pt.hovers) + ' frames');
  ok(sl && sl.sel === sl.id && sl.tab === 'item', 'edit select: the trigger on ' + (sl && sl.name) + ' selected it, its Item pane shown (' + JSON.stringify(sl && { sel: sl.sel, id: sl.id, tab: sl.tab }) + ')');
  ok(cy && cy.pressed >= 2 && cy.want.includes(cy.sel), 'edit cycle: items selected in turn, the last the one pointed at (' + JSON.stringify(cy && { pressed: cy.pressed, sel: cy.sel, want: cy.want }) + ')');
  ok(mv && mv.gripped === 1 && mv.changed && mv.far > 0.03 && heldAway > 0, 'edit move: ' + (mv && mv.name) + ' taken with the grip and moved while held (' + JSON.stringify(mv && { far: mv.far, gripped: mv.gripped, polls: heldAway }) + ')');
  ok(un && un.back === true && un.id === (mv && mv.id) && un.undo[1] === un.undo[0] - 1, 'edit undo: the Undo button pressed with the ray, the object back as it was (' + JSON.stringify(un) + ')');
  ok(pn && pn.tab === 'item' && pn.hovers > 0, 'edit panel: the Item pane, the ray on the panel (' + JSON.stringify(pn && { tab: pn.tab, hovers: pn.hovers }) + ')');
  const segs = st.filter(x => x.cmd === 'edit' && x.out && x.out.seg).map(x => x.out.seg);
  ok(segs.length >= 6 && segs.every(g => g.n > 0 && g.calls > 0 && g.tri > 0 && g.js > 0 && 'lines' in g && 'pts' in g && /^edit /.test(g.key) && g.story === 'studio'), 'the editing stretches are measured as stories are: calls, tris, lines, pts, js (' + segs.map(g => g.key + ' ' + g.calls + '/' + g.tri).join(', ') + ')');
  const md = bench(['show', id]).out;
  ok(/edit move/.test(md.split('## Measured')[1] || ''), 'show: the editing stretches in the measured table');
  ok(dryOn && asked === 'bench: not saved', 'during the job a save through the studio\'s own call is refused at the choke point (' + JSON.stringify({ dryOn, asked }) + ')');
  ok(writes.length === 0, 'no request that writes went to the relay\'s scenes (' + writes.join(', ') + ')');
  ok(dryLog.length > 0, 'the studio said bench: not saved (' + dryLog.length + ' times, e.g. ' + (dryLog[0] || '') + ')');
  const k1 = await keys(), after = await S.p.evaluate(() => ({ dry: HOST.bench.dry(), st: HOST.cur.peek('STUDIO.bench.state()') }));
  ok(JSON.stringify(k0) === JSON.stringify(k1), 'nothing stored on the device by the job (no draft, Edit\'s switch, last scene)' + (JSON.stringify(k0) === JSON.stringify(k1) ? '' : ': ' + JSON.stringify(k1.filter(k => !k0.includes(k)))));
  ok(after.dry === false && after.st.edit === false && !after.st.sel && !after.st.held.some(Boolean), 'after the job: no dry run, editing off and nothing selected or held, as before (' + JSON.stringify({ dry: after.dry, edit: after.st.edit, sel: after.st.sel }) + ')');
  console.log(md.split('\n').filter(l => /^\| \d+ (edit|measure)/.test(l)).join('\n'));
  // (v244) the studio's frame switches (window.__studioDev, developer mode and the bench only) and the profile's split render
  const peek = e => S.p.evaluate(x => HOST.cur.peek(x), e);
  const setDev = async d => { const f0 = await S.p.evaluate(x => { window.__studioDev = x; return window.__frames || 0; }, d); await S.p.waitForFunction(f => (window.__frames || 0) > f + 3, f0, { timeout: 30000, polling: 100 }); return peek('STUDIO.bench.dev()'); };
  let dv = await setDev({ looks: false, loops: { poses: false, sounds: false, nope: false }, walk: 'none', models: 3, bogus: 1 });
  ok(dv && dv.on && dv.looks === false && dv.walk === 'none' && dv.models === 3 && dv.loops && dv.loops.poses === false && dv.loops.sounds === false && /bogus/.test(dv.why) && /loops\.nope/.test(dv.why), 'the switches are read, checked field by field, an unknown one ignored and named (' + JSON.stringify(dv) + ')');
  dv = await setDev({ flat: true, freeze: true });
  ok(dv && dv.flat === true && dv.freeze === true && dv.flatMeshes > 0, 'flat: the models drawn as copies of their meshes in one holder (' + JSON.stringify(dv) + ')');
  dv = await setDev({ nothing: true });
  ok(dv && dv.nothing === true, 'nothing: the frame only renders, and frames go on (' + JSON.stringify(dv) + ')');
  await setDev({ marks: false });
  await peek('STUDIO.bench.prof(true, 400)');
  await sleep(1500);
  const pr = await peek('STUDIO.bench.prof(false)');
  ok(pr && pr.ms && 'render: three.js matrix walk' in pr.ms && 'render (three.js: project, sort, draw)' in pr.ms && pr.scene && pr.scene.nodes && pr.scene.nodes.Mesh && pr.scene.list && pr.per && 'items: stale marks dropped' in pr.per && pr.why,
    'the profile splits the render (matrix walk apart) and counts the scene (' + JSON.stringify(pr && { walk: pr.ms['render: three.js matrix walk'], draw: pr.ms['render (three.js: project, sort, draw)'], list: pr.scene && pr.scene.list, made: pr.per['items: world matrices made'], dropped: pr.per['items: stale marks dropped'], why: pr.why }) + ')');
  // (v245) the stale check: after the job (moves, Undo, selections) and under each of v245's switches, no node's kept world
  // matrix differs from one made afresh
  const stale = [];
  for (const d of [null, { still: false }, { proxies: false }, { lists: false, pickmemo: false }]) { const x = await setDev(d); const r = await peek('STUDIO.bench.stale()'); stale.push([JSON.stringify(x && d ? Object.keys(d) : 'none'), r && r.checked, r && r.stale, r && r.nodes && r.nodes.slice(0, 3)]); }
  ok(stale.every(x => x[1] > 0 && x[2] === 0), 'no stale world matrix after the job and under each of v245\'s switches (' + JSON.stringify(stale) + ')');
  dv = await setDev(null);
  const back = await peek('STUDIO.bench.dev()');
  ok(back && back.on === false && Object.keys(back).length === 2, 'no switches: the studio as ever (' + JSON.stringify(back) + ')');
  // (v246) what v246 keeps: no root moved that no mover touched, the editing looks' kept lists and buffers as fresh ones,
  // after the job and under each of v246's switches
  const kept = [];
  for (const d of [null, { roots: false }, { keep: false, hide: false }, { steps: false }]) { await setDev(d); const r = await peek('STUDIO.bench.stale()'); const k = r && r.kept && r.kept.looks; kept.push([d ? Object.keys(d).join('+') : 'none', r && r.stale, r && r.roots && r.roots.missed, k && [k.lists, k.tags, k.lines, k.instances, k.hidden, k.wrong]]); }
  await setDev(null);
  ok(kept.every(x => x[1] === 0 && x[2] === 0 && ((x[0].includes('keep') && x[3] === null) || (x[3] && x[3][0] === true && x[3].slice(1).every(n => n === 0)))), 'v246: no root moved untouched (the sweep found none), the looks kept match fresh ones (none kept with keep: false), after the job and under each switch (' + JSON.stringify(kept) + ')');
  // (v247) asked WHILE things move, under no switch and with v247's all off: an object with a cut-out carried, a selected
  // shape, painting and screen sized, a member of a selected group moving; each frame no stale world matrix and no move
  // the sweep found untouched (each item made here taken back by Undo after)
  const moving = [];
  await peek('STUDIO.bench.edit(true)');
  const mk = await peek(`(() => {
    const out = { n: 0 };
    const ob = [...STU.items.values()].find(it => it.kind === 'o' && it.model && !it.rec.motion && !it.rec.behaviour && !it.rec.path && !it.rec.locked && it.holder.visible);
    out.ob = ob ? ob.id : ''; out.cut = ob ? addCut(ob.id) : ''; if (out.cut) out.n++;
    out.shape = addShape('cube'); if (out.shape) out.n++;
    let id = newId(); change(() => putItem(id, 'd', norm('d', { name: 'Test painting', p: [0.4, 1.2, -0.6], strokes: [] }))); out.paint = STU.items.has(id) ? id : ''; if (out.paint) out.n++;
    const vid = [...STU.fileMap.keys()].find(p => /\\.(mp4|webm|mp3|ogg|wav)$/i.test(p));
    id = newId(); change(() => putItem(id, 'v', norm('v', { name: 'Test screen', look: 'screen', p: [-0.4, 1.4, -0.6], q: [0, 0, 0, 1], list: [vid || 'x.mp4'] }))); out.screen = STU.items.has(id) ? id : ''; if (out.screen) out.n++;
    const g = [...STU.items.values()].find(it => it.kind === 'g' && !it.rec.locked && members(it).some(m => m.kind === 'o' && !m.rec.motion && !m.rec.behaviour && !m.rec.locked));
    out.group = g ? g.id : ''; out.member = g ? members(g).find(m => m.kind === 'o' && !m.rec.motion && !m.rec.behaviour && !m.rec.locked).id : '';
    return out; })()`);
  const frame1 = async () => { const f0 = await S.p.evaluate(() => window.__frames || 0); await S.p.waitForFunction(f => (window.__frames || 0) > f, f0, { timeout: 30000, polling: 20 }); };
  for (const d of [null, { quiet: false, tagruns: false, fillfast: false, behfast: false, scenewalk: false }]) {
    await setDev(d);
    for (const [label, id, sel, how] of [['cut-out object', mk.ob, mk.cut, 'H.position.x += 0.03; H.position.z -= 0.02'], ['cut-out object, it selected', mk.ob, mk.ob, 'H.position.y += 0.02'], ['shape sized', mk.shape, mk.shape, 'H.scale.multiplyScalar(1.05)'],
      ['painting sized', mk.paint, mk.paint, 'H.scale.multiplyScalar(1.05)'], ['screen sized', mk.screen, mk.screen, 'H.scale.multiplyScalar(1.05); H.position.x += 0.01'], ['group member moving', mk.member, mk.group, 'H.position.x += 0.03']]) {
      if (!id) { moving.push([label, 'not made']); continue; }
      await peek(`STUDIO.bench.sel(${JSON.stringify(sel)})`);
      let m0 = (await peek('STUDIO.bench.stale()')).roots.missed, bad = 0, n = 0;
      await peek(`(() => { STU.items.get(${JSON.stringify(id)}).carry = true; return 1; })()`);
      for (let i = 0; i < 6; i++) {
        await peek(`(() => { const H = STU.items.get(${JSON.stringify(id)}).holder; ${how}; wkTouch(H); return 1; })()`);
        await frame1();
        const r = await peek('STUDIO.bench.stale()'); n++;
        if (r.stale || r.roots.missed !== m0) bad++;
        m0 = r.roots.missed;
      }
      await peek(`(() => { const it = STU.items.get(${JSON.stringify(id)}); it.carry = false; return 1; })()`);
      moving.push([(d ? 'off: ' : '') + label, n, bad]);
    }
  }
  await setDev(null);
  for (let i = 0; i < mk.n + 6; i++) await peek('STUDIO.bench.undo()');
  await peek('STUDIO.bench.sel(""); STUDIO.bench.edit(false)');
  ok(moving.length === 12 && moving.every(x => x[1] === 6 && x[2] === 0), 'v247: no stale world matrix and no untouched move while a cut-out\'s object, a sized shape, painting and screen and a group\'s member move, with v247\'s switches on and off (' + JSON.stringify(moving) + ')');
  const k7 = [];
  for (const d of [null, { quiet: false }, { tagruns: false, fillfast: false }, { behfast: false, scenewalk: false }]) { await setDev(d); const r = await peek('STUDIO.bench.stale()'); const k = r && r.kept && r.kept.looks; k7.push([d ? Object.keys(d).join('+') : 'none', r && r.stale, r && r.roots && r.roots.missed, k && [k.lists, k.tags, k.lines, k.instances, k.hidden, k.wrong], r && r.kept && r.kept.cubes]); }
  await setDev(null);
  ok(k7.every(x => x[1] === 0 && x[2] === 0 && x[3] && x[3][0] === true && x[3].slice(1).every(n => n === 0) && x[4] === 0), 'v247: none stale and the looks kept as fresh ones under each of v247\'s switches; v248: no cube\'s kept inside differs from its kept head\'s (' + JSON.stringify(k7) + ')');
  // (v246) a studio file newer than the one on show: the site's version.json names another build, the studio running is
  // started again for a scene with the site's file (HOST.rerun), never its own; the job's report and the open name the build
  // running; a build the site never serves fails the open, naming --any-fp
  const sj = fs.readFileSync(path.join(ROOT, 'stories', 'studio.js'), 'utf8'), NB = 'feedfacefeedface';
  const sj2 = sj.replace(/const STUDIO_BUILD = '[0-9a-f]{16}';/, `const STUDIO_BUILD = '${NB}';`);
  ok(sj2 !== sj, 'the studio file carries its build stamp (STUDIO_BUILD)');
  const fp2 = await S.p.evaluate(t => HOST.fingerprint(t), sj2);
  await S.ctx.route('**/stories/studio.js*', route => route.fulfill({ status: 200, contentType: 'text/javascript', body: sj2 }).catch(() => {}));
  const vjr = async route => { try { const res = await route.fetch(); const b = await res.json(); b.stories = Object.assign({}, b.stories, { studio: Object.assign({}, b.stories && b.stories.studio, { fp: fp2, build: NB }) }); await route.fulfill({ response: res, json: b }); } catch (e) { /* the page went on meanwhile */ } };
  await S.ctx.route('**/version.json*', vjr);
  const b0 = await peek('STUDIO.build');
  await S.p.evaluate(() => HOST.bench.test({ expect: 4000, expectEvery: 500 }));
  // (benchAsync: this process's routes must answer the page while the job runs)
  let r2 = await benchAsync(['send', 'open', 'scene=bliss-xp', 'src=examples', '--hs', hs, '--need', 'xr', '--fp', 'studio=' + NB, '--json'], { timeout: 600 });
  let j2 = null; try { j2 = JSON.parse(r2.out); } catch (e) { /* below */ }
  const o2 = j2 && j2.result && j2.result.steps && j2.result.steps[0] && j2.result.steps[0].out, b1 = await peek('STUDIO.build');
  ok(j2 && j2.state === 'done' && j2.result.ok && o2 && o2.build === NB.slice(0, 8) && b1 === NB && b0 !== NB, 'a newer studio file on the site: the studio on show started again with it for the scene (' + JSON.stringify({ before: b0, after: b1, out: o2 && o2.build, why: j2 ? (j2.why || (j2.result && j2.result.why)) : 'exit ' + r2.code + ': ' + (r2.err || r2.out).trim().slice(-300) }) + ')');
  ok(/Studio running: build feedface/.test((await benchAsync(['send', 'report', '--hs', hs, '--need', 'any'], { timeout: 120 })).out), 'the report names the studio build running');
  r2 = await benchAsync(['send', 'open', 'scene=bliss-xp', 'src=examples', '--hs', hs, '--need', 'xr', '--fp', 'studio=abcdabcdabcdabcd', '--json'], { timeout: 600 });
  j2 = null; try { j2 = JSON.parse(r2.out); } catch (e) { /* below */ }
  const e2 = j2 && j2.result && j2.result.steps && j2.result.steps[0] && j2.result.steps[0].err || '';
  ok(j2 && /^(done|failed)$/.test(j2.state) && !j2.result.ok && /expects abcdabcd/.test(e2) && /--any-fp/.test(e2), 'a studio build the site never serves: the open fails saying both and --any-fp (' + e2.slice(0, 160) + ')');
  await S.p.evaluate(() => HOST.bench.test({ expect: 120000, expectEvery: 5000 }));
  await S.ctx.unroute('**/stories/studio.js*'); await S.ctx.unroute('**/version.json*', vjr);
  // (v244) the release a page runs: the site's own name when it serves the shell this page runs (compared by its id), though
  // version.json's shell number is that of the last release that changed the shell (the page says hello again a minute on)
  await S.ctx.route('**/version.json*', async route => { const res = await route.fetch(); const b = await res.json(); b.version = 'networks-v998'; await route.fulfill({ response: res, json: b }); });
  let srow = '';
  for (let i = 0; i < 80 && !/networks-v998/.test(srow); i++) { await sleep(1000); srow = (bench(['status']).out.split('\n').find(l => l.includes(hs)) || ''); }
  ok(/\| networks-v998 \|/.test(srow) && !/not reloaded/.test(srow), 'status names the site\'s release when the page runs the shell it serves (' + srow.trim() + ')');
  await S.ctx.close();
}
// ------------------------------------------------------------ the studio's data networks (slice N2): bench/plans/datanet.json
// node tools/bench/test.mjs --only datanet runs this alone: a relay of its own with --scenes (a copy of the studio's test
// scene datanet, read only), the plan shortened (its stretches 2 s, one picture) on a pretend headset: every step runs; the
// datanet probe says the network drawn with every picture page, a node the pretend hand points at named over it and
// selected by its trigger (its links lit, its card), the selection let go, the same from the near view; the budget step runs
async function datanetSection() {
  const SC = fs.mkdtempSync(path.join(os.tmpdir(), 'bench-scenes-')), ND = fs.mkdtempSync(path.join(os.tmpdir(), 'bench-notes-'));
  notesDirs.push(ND, SC);
  fs.cpSync(path.join(ROOT, 'tools', 'studio', 'test', 'scenes', 'datanet'), path.join(SC, 'datanet'), { recursive: true });
  const RD = await relay(['--bench', '--token', PASS, '--notes', ND, '--scenes', SC, '--scenes-readonly']);
  const so = { relay: `http://127.0.0.1:${RD.port}` };
  const S = await page(`${so.relay}/index.html#dev=on&bench=on&benchplan=none`, { tag: 'datanet' });
  await waitPhase(S.p, 'enter');
  const hs = (await state(S.p)).hs;
  await S.p.evaluate(() => HOST.bench.test({ stillMs: 300, stillMax: 3000 }));
  await S.p.click('#benchEnter');
  await S.p.waitForFunction(() => !!HOST.session, null, { timeout: 30000 });
  const plan = JSON.parse(fs.readFileSync(path.join(ROOT, 'bench', 'plans', 'datanet.json'), 'utf8'));
  let pics = 0;
  const short = x => Object.assign({}, x, x.sec ? { sec: Math.min(x.sec, x.cmd === 'wait' ? 1 : 2) } : {}, x.cmd === 'probe' && x.args && x.args.measure ? { args: Object.assign({}, x.args, { measure: 2 }) } : {});
  const steps = plan.steps.filter(x => x.cmd !== 'pic' || !pics++).map(short);
  const f = path.join(SHOTS, 'test-datanet.json');
  fs.writeFileSync(f, JSON.stringify(Object.assign({}, plan, { steps })));
  const rr = bench(['run', f, '--hs', hs, '--no-wait', '--any-fp'], so), id = rr.out.trim();
  ok(/^\d{8}-\d{6}-[a-z0-9]{4}$/.test(id), 'the shortened datanet plan posted (' + (id || rr.err.trim().slice(-300)) + ')');
  let j = {};
  for (const t0 = Date.now(); /^\d{8}-\d{6}-[a-z0-9]{4}$/.test(id) && Date.now() - t0 < 480000;) {
    const r = bench(['show', id, '--json'], so);
    j = r.code === 0 ? jobOf(r) : {};
    if (/^(done|failed|cancelled|lost|expired)$/.test(j.state || '')) break;
    await sleep(1000);
  }
  const st = (j.result && j.result.steps) || [];
  const hard = st.filter(x => !x.ok && !steps[x.i].soft), soft = st.filter(x => !x.ok && steps[x.i].soft);
  ok(j.state === 'done' && j.result.ok && !hard.length && st.length === steps.length, 'datanet (shortened): every step ran (' + j.state + ', ' + st.length + ' of ' + steps.length + (hard.length ? '; ' + hard.map(x => (x.i + 1) + ' ' + x.err).join('; ') : '') + ')');
  ok(!soft.length, 'no soft step failed (' + soft.map(x => (x.i + 1) + ' ' + steps[x.i].cmd + ': ' + x.err).join('; ') + ')');
  const probes = (d, n = 0) => (st.filter(x => x.cmd === 'probe' && steps[x.i].name === 'datanet' && (steps[x.i].args || {}).do === d)[n] || {}).out || null;
  const ld = probes('load'), s1 = probes('select'), c1 = probes('clear'), s2 = probes('select', 1), c2 = probes('clear', 1), end = probes('load', 1);
  ok(ld && ld.state === 'ready' && ld.n === 2000 && ld.stats && ld.stats.pages > 0 && ld.stats.loaded === ld.stats.pages && ld.seg && ld.seg.n > 0 && ld.stages && ld.stages.verifyFrames >= 1 && 'read' in ld.stages && 'make' in ld.stages && ld.pagesMB > 0, 'the probe: the test set drawn with every picture page, its loading measured, its stages\' times and pages\' memory said (' + JSON.stringify(ld && { state: ld.state, n: ld.n, ms: ld.ms, stats: ld.stats, seg: ld.seg && ld.seg.n, stages: ld.stages, pagesMB: ld.pagesMB }) + ')');
  ok(s1 && Number.isInteger(s1.node) && s1.sel.length === 1 && s1.sel[0] === s1.node && s1.hovered && s1.tip === s1.name && s1.pressed === 1 && s1.card && s1.lit > 0, 'a pick and a selection: the pretend hand on node ' + (s1 && s1.node) + ', its name over it, the trigger selects it, its links lit and its card (' + JSON.stringify(s1 && { node: s1.node, name: s1.name, tip: s1.tip, hovered: s1.hovered, sel: s1.sel, lit: s1.lit, card: s1.card, hovers: s1.hovers }) + ')');
  ok(c1 && c1.was.length === 1 && c1.was[0] === (s1 && s1.node) && c1.how === 'pressed again', 'the selection let go by pressing the node again (' + JSON.stringify(c1) + ')');
  ok(s2 && s2.sel.length === 1 && c2 && /pressed again|Clear the selection/.test(c2.how), 'near: a node picked, selected and let go (' + JSON.stringify({ s2: s2 && { node: s2.node, dist: s2.dist, sel: s2.sel }, c2: c2 && c2.how }) + ')');
  ok(end && end.state === 'ready' && end.stats && end.stats.sel === 0, 'at the end: still drawn, nothing selected (' + JSON.stringify(end && { state: end.state, sel: end.stats && end.stats.sel }) + ')');
  const segs = st.filter(x => x.out && (x.cmd === 'measure' || (x.cmd === 'rays' && x.out.seg))).map(x => x.out.seg || x.out);
  ok(segs.length >= 6 && segs.every(g => g && g.n > 0 && g.calls > 0), 'the measured stretches (fixed, pointing, selected, near): calls an eye in each (' + segs.map(g => g && (g.key || g.name) + ' ' + g.calls).join(', ') + ')');
  const bg = (st.find(x => x.cmd === 'budget') || {}).out;
  ok(bg && bg.story === 'studio' && bg.explore && bg.explore.calls > 0, 'the budget step: the scene\'s draws an eye (' + JSON.stringify(bg && { explore: bg.explore && { calls: bg.explore.calls, tri: bg.explore.tri, pts: bg.explore.pts }, run: bg.run }) + ')');
  await S.ctx.close();
}
// ------------------------------------------------------------ the studio's floor in the fixed view (plan row V1c, SPEC 15)
// node tools/bench/test.mjs --only floor runs this alone. A headset lying near the floor (0.45 m, pitched and rolled, as
// the fixed view's test lies) whose session's local-floor is 1.6 m under 'local''s origin (smoke's fake: the seat's H less
// 1.6), so the real floor read in three.js's space is not the fixed view's: the studio's scene (dub-techno) opened in the
// fixed view stands on the fixed view's own floor, 1.6 m straight under the head (not the real floor's -1.6 there, 3.2 m
// under it); after the job, on the real floor again; a later job's fixed view moves the scene placed meanwhile onto it;
// then local-floor refused (no floor known, null; 0 in a fixed view all the same) and the session ended while a fixed
// view holds (no floor left behind)
async function floorSection() {
  const L = await page(`${BASE}/index.html#dev=on&bench=on&benchplan=none`, { tag: 'floor', lying: [-1.8, 0.45, -1.7, -128, -70, 35] });
  await waitPhase(L.p, 'enter');
  await L.p.evaluate(() => HOST.bench.test({ stillMs: 300, stillMax: 3000 }));
  await L.p.click('#benchEnter');
  await L.p.waitForFunction(() => !!HOST.session && HOST.bench.state().phase === 'idle', null, { polling: 250, timeout: 60000 });
  const hs = (await state(L.p)).hs;
  // (the scene's root, GL.world, in three.js's space, and the studio's two floors: the one it stands on and the real one)
  const at = () => L.p.evaluate(() => { const P = e => { try { return HOST.cur.peek(e); } catch (x) { return null; } }; return { story: HOST.curKey, bv: HOST.xr.benchViewOn(), y: P('Math.round(GL.world.matrixWorld.elements[13] * 1000) / 1000'), floorY: P('XR.floorY'), real: P('XR.floorReal') }; });
  const r = await benchAsync(['send', 'open', 'scene=dub-techno', 'src=examples', '--hs', hs, '--need', 'xr', '--any-fp', '--json'], { timeout: 400 });   // (the smallest example, no files; --any-fp: a builder's studio before its release; not blocking: --unreleased's route answers the page)
  const j = r.code === 0 ? jobOf(r) : {}, o = (j.result && j.result.steps && j.result.steps[0] && j.result.steps[0].out) || {}, v = o.view || {}, w = v.world || {};
  ok(r.code === 0 && v.applied && v.mode === 'fixed' && Math.abs(v.pitch + 70) < 1 && w.d !== undefined && Math.abs(w.d - 1.6) < 0.02 && Math.abs(w.elev + 90) < 0.5,
    'the studio in the fixed view on the lying headset: its scene\'s root 1.6 m straight under the head, the fixed view\'s own floor, not the real one (' + JSON.stringify({ world: w, head: v.head, y: v.y, pitch: v.pitch }) + (r.code ? '; ' + whyNot(r, j) : '') + '; ' + el() + ')');
  const vl = (j.id ? bench(['show', j.id]).out : '').split('\n').find(l => /^- View:/.test(l)) || '';
  ok(/; the scene 1\.6 m away, bearing 0, elevation -90 degrees/.test(vl), 'bench.mjs show\'s View line: the studio\'s scene 1.6 m away, straight down (' + vl.trim() + ')');
  // after the job: the fixed view let go, the studio recentred in front of the real head, its scene on the real floor again
  await L.p.waitForFunction(() => !HOST.bench.state().job && !HOST.xr.benchViewOn(), null, { polling: 250, timeout: 30000 }).catch(() => {});
  await L.p.waitForFunction(() => { try { return Math.abs(HOST.cur.peek('GL.world.matrixWorld.elements[13]') + 1.6) < 0.01; } catch (e) { return false; } }, null, { polling: 250, timeout: 10000 }).catch(() => {});
  const a1 = await at();
  ok(a1.story === 'studio' && !a1.bv && Math.abs(a1.y + 1.6) < 0.01 && Math.abs(a1.floorY + 1.6) < 0.01 && Math.abs(a1.real + 1.6) < 0.01, 'after the job the studio\'s scene stands on the session\'s real floor again (-1.6 m in three.js\'s own space: ' + JSON.stringify(a1) + ')');
  // a later job's fixed view (a measure's placement) moves the scene placed meanwhile onto the fixed floor, y = 0
  await benchAsync(['send', 'measure', 'sec=4', '--hs', hs, '--no-wait']);
  const held = await L.p.waitForFunction(() => { try { return HOST.xr.benchViewOn() && HOST.cur.peek('XR.floorY') === 0 && Math.abs(HOST.cur.peek('GL.world.matrixWorld.elements[13]')) < 0.01; } catch (e) { return false; } }, null, { polling: 100, timeout: 20000 }).then(() => true).catch(() => false);
  const a2 = await at();
  ok(held && Math.abs(a2.real + 1.6) < 0.01, 'a measure\'s fixed view: the scene placed before it moved onto the fixed floor (y 0), the real floor still read beside it (' + JSON.stringify(a2) + ')');
  await L.p.waitForFunction(() => !HOST.bench.state().job && !HOST.xr.benchViewOn(), null, { polling: 250, timeout: 30000 }).catch(() => {});
  // (V1c's fix round) a session whose local-floor is refused, as on a headset without one: the studio asks again (xrFloor)
  // and gets none, so no floor known (XR.floorY null: the scene a standing eye height under the rig); a fixed view puts it on
  // the fixed floor all the same (y 0), and a session that ends while the view holds leaves no floor behind (the studio's
  // xrEnded), so nothing stays at 0 for the next session
  await L.p.evaluate(() => { const P = XRSession.prototype, rq = P.requestReferenceSpace; P.requestReferenceSpace = function (type) { return type === 'local-floor' ? Promise.reject(new DOMException('local-floor refused by the test', 'NotSupportedError')) : rq.call(this, type); }; });
  const fl = () => L.p.evaluate(() => { try { return HOST.cur.peek('({ on: XR.on, bv: HOST.xr.benchViewOn(), space: !!XR.floorSpace, floorY: XR.floorY, real: XR.floorReal, y: Math.round(GL.world.matrixWorld.elements[13] * 1000) / 1000, rig: Math.round(GL.rig.matrixWorld.elements[13] * 1000) / 1000 })'); } catch (e) { return { err: String(e && e.message || e) }; } });
  const flWait = (src, ms) => L.p.waitForFunction(src => { try { return !!HOST.cur.peek(src); } catch (e) { return false; } }, src, { polling: 100, timeout: ms }).then(() => true).catch(() => false);
  await L.p.evaluate(() => HOST.cur.peek('xrFloor(XR.session), 0'));
  const none = await flWait('!HOST.xr.benchViewOn() && !XR.floorSpace && XR.floorY === null && XR.floorReal === null && Math.abs(GL.rig.matrixWorld.elements[13] - GL.world.matrixWorld.elements[13] - 1.6) < 0.01', 10000);
  ok(none, 'local-floor refused: no floor known (XR.floorY null), the scene 1.6 m under the rig (' + JSON.stringify(await fl()) + ')');
  await benchAsync(['send', 'measure', 'sec=4', '--hs', hs, '--no-wait']);
  const held0 = await flWait('HOST.xr.benchViewOn() && XR.floorY === 0 && XR.floorReal === null && Math.abs(GL.world.matrixWorld.elements[13]) < 0.01', 20000);
  ok(held0, 'local-floor refused, a measure\'s fixed view: the scene on the fixed floor all the same (XR.floorY 0, y 0: ' + JSON.stringify(await fl()) + ')');
  await L.p.evaluate(() => HOST.session && HOST.session.end()).catch(() => {});
  const ended = await flWait('!HOST.session && !XR.on && !XR.floorSpace && XR.floorY === null && XR.floorReal === null', 10000);
  ok(held0 && ended, 'the session ended while the fixed view held: no floor left behind, XR.floorY and XR.floorReal null (' + JSON.stringify(await fl()) + ')');
  await L.p.waitForFunction(() => !HOST.bench.state().job, null, { polling: 250, timeout: 30000 }).catch(() => {});
  await L.ctx.close();
}

// ------------------------------------------------------------ the shorter loop (SPEC 30.1, 30 November 2026): the page's rounds
// node tools/bench/test.mjs --only overlay|ab|budget|replay|wake|deaf runs one of them alone; the whole test runs all six
const jobId = r => ((/Job (\d{8}-\d{6}-[a-z0-9]{4}) queued/.exec(r.err || '') || [])[1]) || '';
const recOf = (id, o) => { const r = bench(['show', id || 'none', '--json'], o); return r.code === 0 || r.code === 1 ? (() => { try { return JSON.parse(r.out); } catch (e) { return null; } })() : null; };
const stepOf = (rec, cmd) => ((rec && rec.result && rec.result.steps) || []).find(x => x.cmd === cmd) || null;
async function untilOk(fn, ms, every = 500) { const t0 = Date.now(); for (;;) { let v = null; try { v = await fn(); } catch (e) { v = null; } if (v) return v; if (Date.now() - t0 > ms) return null; await sleep(every); } }
// a page in a pretend session, bench mode listening there, its waits shortened
async function sessionPage(url, tag, o = {}) {
  const P = await page(url, Object.assign({ tag }, o));
  await waitPhase(P.p, 'enter');
  const hs = (await state(P.p)).hs;
  await P.p.evaluate(() => HOST.bench.test({ stillMs: 300, stillMax: 3000 }));
  await P.p.click('#benchEnter');
  await P.p.waitForFunction(() => !!HOST.session, null, { timeout: 30000 });
  await waitPhase(P.p, 'idle');
  return Object.assign(P, { hs });
}
// ---- overlay (SPEC 22.3): a relay with --bench --bench-overlay; the page takes the token as its cookie, opens the overlaid
// hello, posts no automatic plan, drops the cookie as the overlay ends and as bench mode goes off
async function overlayRound() {
  const ND = fs.mkdtempSync(path.join(os.tmpdir(), 'bench-notes-'));
  notesDirs.push(ND);
  const RO = await relay(['--bench', '--bench-overlay', '--token', PASS, '--notes', ND]);
  const so = { relay: `http://127.0.0.1:${RO.port}`, timeout: 400 };
  // the scratch copy: hello's main.js changed and scanned (as tools/bench/test-tool.mjs makes it)
  const T = fs.mkdtempSync(path.join(os.tmpdir(), 'bench-ov-'));
  notesDirs.push(T);
  const C = path.join(T, 'copy');
  fs.cpSync(path.join(ROOT, 'packages', 'hello'), path.join(C, 'packages', 'hello'), { recursive: true });
  for (const f of ['stories/list.js', 'tools/packages/SPEC.md', 'version.json']) { fs.mkdirSync(path.dirname(path.join(C, f)), { recursive: true }); fs.copyFileSync(path.join(ROOT, f), path.join(C, f)); }
  fs.appendFileSync(path.join(C, 'packages', 'hello', 'main.js'), '\n// changed for the bench test\'s overlay round ' + crypto.randomBytes(4).toString('hex') + '\n');
  spawnSync(process.execPath, [path.join(ROOT, 'tools', 'packages', 'scan.mjs'), '--root', C], { encoding: 'utf8' });
  const local = JSON.parse(fs.readFileSync(path.join(C, 'packages', 'index.json'), 'utf8')).packages.find(p => p.key === 'hello');
  const deployed = JSON.parse(fs.readFileSync(path.join(ROOT, 'packages', 'index.json'), 'utf8')).packages.find(p => p.key === 'hello');
  // (the automatic plan on: an overlay or its end must not post it)
  const P = await page(`${so.relay}/index.html#hello&dev=on&bench=on`, { tag: 'overlay', viewport: { width: 640, height: 400 }, xr: false });
  await waitPhase(P.p, 'enter');
  const hs = (await state(P.p)).hs;
  const ck = () => P.p.evaluate(() => (/(?:^|;\s*)benchOv=([^;]*)/.exec(document.cookie) || [])[1] || '');
  const autos = async () => { const a = await fetch(so.relay + '/api/bench/jobs?limit=1000', { headers: { Authorization: 'Bearer ' + PASS } }).then(x => x.json()).catch(() => ({})); return (a.jobs || []).filter(x => x.from === 'auto').length; };
  ok(!(await ck()), 'overlay: no cookie before an overlay holds');
  let r = bench(['overlay', 'put', 'hello', '--root', C, '--ttl', '30m'], so);
  ok(r.code === 0 && local.fp !== deployed.fp, 'overlay put hello from a scratch copy (' + (r.code ? r.err.trim().slice(-200) : 'overlay ' + local.fp.slice(0, 8) + ', deploy ' + deployed.fp.slice(0, 8)) + ')');
  // (an answer comes at most 20 s apart; a page on a busy software GPU may be slower to ask again)
  const tok = await untilOk(async () => { const t = await ck(); return /^[0-9a-f]{32}$/.test(t) ? t : null; }, 90000);
  const idxSeen = tok ? await P.p.evaluate(async () => { const j = await (await fetch('packages/index.json', { cache: 'no-store' })).json(); return j.packages.find(p => p.key === 'hello').fp; }) : '';
  ok(!!tok && idxSeen === local.fp, 'the page set benchOv to next\'s token within an answer: with it the relay serves the overlaid index (' + JSON.stringify({ cookie: !!tok, fp: String(idxSeen).slice(0, 8) }) + ')');
  ok(!!(await untilOk(() => P.p.evaluate(f => HOST.packages.get('hello').fp === f, local.fp), 15000)), 'the page read the package index again as the overlay came (hello\'s fingerprint the overlay\'s)');
  const line = await P.p.evaluate(() => HOST.bench.line());
  ok(/overlay: hello until \d\d:\d\d/.test(line), 'the bench line names the overlay (' + line + ')');
  r = bench(['send', 'open', 'story=hello', '--hs', hs, '--need', 'page', '--fp', 'hello=' + local.fp, '--json'], so);
  let j = r.code === 0 ? jobOf(r) : {};
  let o = j.result && j.result.steps[0] && j.result.steps[0].out;
  const ran = await P.p.evaluate(() => HOST.packages.ran('hello'));
  ok(r.code === 0 && o && o.ov === true && o.fp === local.fp.slice(0, 8) && ran === local.fp, 'send open story=hello: the overlay\'s files, ov true, the story on show swapped to them (' + JSON.stringify(o || r.err.trim().slice(-200)) + ', ran ' + String(ran).slice(0, 8) + ')');
  const rep = j.result && j.result.report;
  const tokNow = tok || await ck();
  ok(rep && rep.overlay && rep.overlay.keys && rep.overlay.keys.hello && rep.overlay.keys.hello.fp === local.fp.slice(0, 8) && !!tokNow && !JSON.stringify(rep).includes(tokNow), 'the report names the overlay, fingerprints cut to 8, never the token (' + JSON.stringify(rep && rep.overlay) + ')');
  await sleep(25000);   // (the automatic plan waits 20 s idle: none must come)
  ok((await autos()) === 0, 'the overlay posted no automatic plan');
  r = bench(['overlay', 'clear', 'hello'], so);
  const gone = await untilOk(async () => !(await ck()), 90000);
  ok(r.code === 0 && !!gone, 'overlay clear: the cookie cleared within one answer');
  r = bench(['send', 'open', 'story=hello', '--hs', hs, '--need', 'page', '--fp', 'hello=' + deployed.fp, '--json'], so);
  j = r.code === 0 ? jobOf(r) : {};
  o = j.result && j.result.steps[0] && j.result.steps[0].out;
  ok(r.code === 0 && o && !o.ov && o.fp === deployed.fp.slice(0, 8) && (await P.p.evaluate(() => HOST.packages.ran('hello'))) === deployed.fp, 'the next open swaps back to the deploy\'s files (' + JSON.stringify(o || r.err.trim().slice(-200)) + ')');
  await sleep(25000);
  ok((await autos()) === 0, 'the overlay\'s end posted no automatic plan');
  // a story the deploy does not have (--new, 23 December 2026): in the page's list while it holds, opened by a job, and no
  // automatic plan for its coming or its going
  const K = path.join(C, 'packages', 'newtale');
  fs.mkdirSync(K, { recursive: true });
  for (const f of ['main.js', 'icon.png', 'README.md']) fs.copyFileSync(path.join(ROOT, 'packages', 'hello', f), path.join(K, f));
  fs.writeFileSync(path.join(K, 'main.js'), fs.readFileSync(path.join(K, 'main.js'), 'utf8').replace("HOST.register('hello'", "HOST.register('newtale'"));
  const nj = JSON.parse(fs.readFileSync(path.join(ROOT, 'packages', 'hello', 'story.json'), 'utf8')); delete nj.minis; delete nj.icon; nj.key = 'newtale';
  fs.writeFileSync(path.join(K, 'story.json'), JSON.stringify(nj, null, 2) + '\n');
  spawnSync(process.execPath, [path.join(ROOT, 'tools', 'packages', 'scan.mjs'), '--root', C], { encoding: 'utf8' });
  const nfp = JSON.parse(fs.readFileSync(path.join(C, 'packages', 'index.json'), 'utf8')).packages.find(p => p.key === 'newtale').fp;
  r = bench(['overlay', 'put', 'newtale', '--new', '--root', C, '--ttl', '30m'], so);
  ok(r.code === 0 && !!(await untilOk(() => P.p.evaluate(f => !!HOST.packages.get('newtale') && HOST.packages.get('newtale').fp === f, nfp), 90000)), 'overlay put newtale --new: the page lists a story the deploy does not have (' + (r.code ? r.err.trim().slice(-200) : nfp.slice(0, 8)) + ')');
  r = bench(['send', 'open', 'story=newtale', '--hs', hs, '--need', 'page', '--fp', 'newtale=' + nfp, '--json'], so);
  j = r.code === 0 ? jobOf(r) : {};
  o = j.result && j.result.steps[0] && j.result.steps[0].out;
  ok(r.code === 0 && o && o.ov === true && o.fp === nfp.slice(0, 8) && (await P.p.evaluate(() => HOST.curKey)) === 'newtale', 'send open story=newtale: it runs, ov true (' + JSON.stringify(o || r.err.trim().slice(-200)) + ')');
  await sleep(25000);
  ok((await autos()) === 0, 'a new story\'s overlay posted no automatic plan');
  r = bench(['overlay', 'clear', 'newtale'], so);
  ok(r.code === 0 && !!(await untilOk(async () => !(await ck()), 90000)), 'its overlay cleared');
  await sleep(25000);
  ok((await autos()) === 0, 'its end posted none either, the story still on show');
  // (the same story, the very files, deployed afterwards: a change like any other. The index with it is served by the test's own
  // route; the page has been idle, so the plan may be wanted and posted in one pass: the posted job says for which story)
  const nent = JSON.parse(fs.readFileSync(path.join(C, 'packages', 'index.json'), 'utf8')).packages.find(p => p.key === 'newtale'), IX = /\/packages\/index\.json/;
  const posted = async () => ((await fetch(so.relay + '/api/bench/jobs?limit=1000', { headers: { Authorization: 'Bearer ' + PASS } }).then(x => x.json()).catch(() => ({}))).jobs || []).filter(x => x.from === 'auto');
  await P.p.route(IX, async route => { const r0 = await route.fetch(), jx = await r0.json(); if (!jx.packages.some(p => p.key === 'newtale')) jx.packages.push(nent); await route.fulfill({ response: r0, json: jx }); });
  await P.p.evaluate(() => HOST.packages.read());
  const want = await untilOk(async () => (await posted())[0] || null, 90000);
  const seen = want ? null : await P.p.evaluate(() => ({ want: localStorage.getItem('benchWant'), sig: /newtale/.test(localStorage.getItem('benchSig') || ''), listed: !!HOST.packages.get('newtale') }));
  await P.p.unroute(IX);
  for (const x of await posted()) bench(['cancel', x.id], so);
  await P.p.evaluate(() => localStorage.removeItem('benchWant'));
  ok(!!want && /newtale/.test(JSON.stringify(want)), 'deployed afterwards with the very files its overlay had: the automatic plan is posted for it (' + (want ? JSON.stringify(want).slice(0, 160) : JSON.stringify(seen)) + ')');
  // bench off clears the cookie
  r = bench(['overlay', 'put', 'hello', '--root', C, '--ttl', '30m'], so);
  const tok2 = await untilOk(async () => { const t = await ck(); return /^[0-9a-f]{32}$/.test(t) && t !== tokNow ? t : null; }, 90000);
  await P.p.evaluate(() => HOST.bench.set(false));
  const after = await ck();
  ok(r.code === 0 && !!tok2 && tok2 !== tokNow && !after, 'a new commit, a new token; bench mode off clears the cookie at once (' + JSON.stringify({ again: !!tok2, newTok: tok2 !== tok, after: !!after }) + ')');
  ok(!!tokNow && !RO.out.includes(tokNow) && !RO.out.includes(String(tok2)), 'the relay\'s log holds no token');
  bench(['overlay', 'clear'], so);
  await P.ctx.close();
}
// ---- A/B (SPEC 23.2): hello's hello.many 0 against 200 in a pretend session, ABBAABBA; B draws more; the build wait seen;
// the switch back to its default after the job and after a cancel
async function abRound() {
  const P = await sessionPage(`${BASE}/index.html#hello&dev=on&bench=on&benchplan=none`, 'ab');
  const dflt = await P.p.evaluate(() => [HOST.bench.ab('hello.many', 0), HOST.bench.ab('hello.many', 7)]);
  ok(dflt[0] === 0 && dflt[1] === 7, 'outside a job a switch is its default (' + JSON.stringify(dflt) + ')');
  let r = bench(['ab', 'hello', 'hello.many', '0', '200', '--sec', '2', '--settle', '0', '--hs', P.hs], { timeout: 600 });
  const rec = recOf(jobId(r)), st = stepOf(rec, 'ab'), o = st && st.out;
  const segs = (o && o.segs) || [], A = o && o.arms && o.arms.a, Bm = o && o.arms && o.arms.b;
  ok(r.code === 0 && o && o.order === 'ABBAABBA' && segs.length === 8 && segs.map(x => x.arm).join('') === 'abbaabba' && segs.every(x => x.n > 0 && x.w1 > x.w0 && x.settled), 'ab: eight stretches ABBAABBA, each measured and settled (' + (o ? o.order + ' ' + segs.map(x => x.n).join(',') : 'exit ' + r.code + ': ' + (r.err || r.out).trim().slice(-300)) + ')');
  ok(A && Bm && Bm.calls - A.calls >= 150 && segs.filter(x => x.arm === 'b').every(x => x.calls > segs.filter(y => y.arm === 'a').reduce((m, y) => Math.max(m, y.calls), 0)), 'B draws the 200 cubes: calls an eye higher in every B stretch (' + JSON.stringify({ a: A && A.calls, b: Bm && Bm.calls }) + ')');
  ok(segs.some(x => x.arm === 'b' && x.built), 'the build wait saw the switch rebuild (' + JSON.stringify(segs.map(x => [x.arm, x.built, x.build])) + ')');
  ok(/B - A/.test(r.out) && /missed/.test(r.out), 'the tool prints the table and the verdict');
  const back = await P.p.evaluate(() => [HOST.bench.ab('hello.many', 0), HOST.cur.peek('MANY.made.filter(m => m.visible).length')]);
  ok(back[0] === 0 && back[1] === 0, 'after the job the switch is back to its default, no cube drawn (' + JSON.stringify(back) + ')');
  // a cancel in the middle of a stretch
  r = bench(['ab', 'hello', 'hello.many', '0', '200', '--sec', '60', '--rounds', '1', '--settle', '0', '--hs', P.hs, '--no-wait']);
  const cid = r.out.trim();
  const on = await untilOk(() => P.p.evaluate(() => HOST.bench.ab('hello.many', 0) === 200), 120000);
  bench(['cancel', cid]);
  const off = await untilOk(() => P.p.evaluate(() => !HOST.bench.state().job && HOST.bench.ab('hello.many', 0) === 0), 60000);
  const cr = recOf(cid);
  ok(!!on && !!off && cr && /^(cancelled|failed)$/.test(cr.state), 'a cancel during B: the job ends and the switch is back to its default (' + JSON.stringify({ on: !!on, off: !!off, state: cr && cr.state }) + ')');
  await P.ctx.close();
}
// ---- budgets (SPEC 25.2): airports in a pretend session, a row a chapter, views 2 and calls an eye half the frame's, the
// run's row with uploads; a chapter list gives no run row; a page's views 1
async function budgetRound() {
  const P = await sessionPage(`${BASE}/index.html#dev=on&bench=on&benchplan=none`, 'budget');
  // (v313) the Stories cards' warming held while the run counts: a watcher on the page sees HOST.home.warm false meanwhile
  await P.p.evaluate(() => { window.__wOff = 0; window.__wT = setInterval(() => { if (HOST.home && HOST.home.warm === false) window.__wOff++; }, 100); });
  let r = bench(['budget', 'airports', '--sec', '1', '--settle', '0', '--hs', P.hs], { timeout: 900 });
  const rec = recOf(jobId(r)), o = stepOf(rec, 'budget') && stepOf(rec, 'budget').out;
  const nch = await P.p.evaluate(() => (HOST.curKey === 'airports' ? HOST.cur.peek('CH.length') : -1));
  ok(o && o.story === 'airports' && Array.isArray(o.chapters) && o.chapters.length === nch && nch > 0 && o.chapters.every((c, i) => c.ch === i && c.n > 0 && c.calls > 0 && c.callsMax >= c.calls && c.tri > 0), 'budget airports: one row a chapter (' + (o ? o.chapters.length + ' of ' + nch : 'exit ' + r.code + ': ' + (r.err || r.out).trim().slice(-300)) + ')');
  ok(o && o.views === 2 && o.device && o.eyeW > 0 && o.view === 'fixed', 'the budget: views 2, the device, the eye, the fixed view (' + JSON.stringify(o && { views: o.views, device: o.device, eyeW: o.eyeW, eyeH: o.eyeH, scale: o.scale, view: o.view }) + ')');
  ok(o && o.explore && o.explore.ch === null && o.explore.n > 0 && o.explore.calls > 0, 'the budget: explore\'s row (' + JSON.stringify(o && o.explore) + ')');
  ok(o && o.run && o.run.upKB > 0 && o.run.progs >= 0 && o.run.tex > 0 && o.run.geo > 0, 'the budget: the run\'s row, uploads above 0 (' + JSON.stringify(o && o.run) + ')');
  ok(/airports/.test(r.out) && /run/.test(r.out), 'the tool prints the table');
  // (7 December 2026, SPEC 25.2) the uploads by kind and a row's up: the top rows' KB at most the run's and at least half of it
  const R = o && o.run, by = R && Array.isArray(R.by) ? R.by : [], sumBy = by.reduce((t, b) => t + (+b.KB || 0), 0);
  const byS = by.map(b => `${b.fn} ${b.src} ${b.bytes !== undefined ? b.bytes + ' B' : b.w + 'x' + b.h} n ${b.n} objs ${b.objs} ${b.KB} KB`).join('; ');
  ok(R && by.length > 0 && by.length <= 12 && R.kinds >= by.length && by.every(b => typeof b.fn === 'string' && typeof b.src === 'string' && b.n > 0 && b.objs >= 1 && b.objs <= b.n && b.KB >= 0 && (b.bytes !== undefined || (b.w >= 0 && b.h >= 0)) && b.at === undefined) && sumBy <= R.upKB && sumBy >= R.upKB / 2 && by.some(b => b.objs >= 2),
    'the budget: run.by, the top kinds by bytes, their KB ' + sumBy + ' of ' + (R && R.upKB) + ', of ' + (R && R.kinds) + ' kinds, objects from 1 to the calls and some kind sent to 2 or more, no stack lines unasked (' + byS + ')');
  const ups = o ? o.chapters.map(c => c.up).concat(o.explore ? [o.explore.up] : []) : [], sumUp = ups.reduce((t, u) => t + (+u || 0), 0);
  ok(R && ups.length && ups.every(u => typeof u === 'number' && u >= 0) && sumUp <= R.upKB, 'the budget: a chapter\'s and explore\'s up, KB, ' + sumUp + ' in all of ' + (R && R.upKB) + ' (' + ups.join(', ') + ')');
  ok(/Uploads of airports by kind/.test(r.out) && /Uploads of airports by chapter/.test(r.out), 'the tool prints the uploads by kind and by chapter under the table');
  const hw = await P.p.evaluate(() => { clearInterval(window.__wT); return { home: !!HOST.home, warm: HOST.home ? HOST.home.warm : null, off: window.__wOff, of: HOST.home ? HOST.home.state().warm.of : null }; });
  const W = o && o.warm;
  ok(hw.home && W && W.held === true && W.was === 'on' && hw.off > 0 && typeof W.of === 'number' && W.of === hw.of && W.done >= 0 && W.done <= W.of, 'the budget: the Stories cards\' warming held while the run counted, of the page\'s cards (' + JSON.stringify({ page: hw, warm: W }) + ')');
  ok(hw.home && hw.warm === true, 'the budget: HOST.home.warm back on after the job (' + JSON.stringify(hw) + ')');
  const gl = await P.p.evaluate(() => { const g = HOST.renderer.getContext(); return ['texImage2D', 'bufferData', 'linkProgram'].filter(n => Object.prototype.hasOwnProperty.call(g, n)); });
  ok(gl.length === 0, 'the upload counter is gone from the context after the step (' + gl.join(', ') + ')');
  r = bench(['send', 'measure', 'sec=1', '--hs', P.hs, '--json']);
  let j = r.code === 0 ? jobOf(r) : {};
  const m = j.result && j.result.steps[0].out;
  ok(m && m.views === 2 && m.calls > 0 && Math.abs(m.calls * 2 - m.callsFrame) <= 1 && m.tri > 0 && Math.abs(m.tri * 2 - m.triFrame) <= 2, 'measure\'s out: views 2, calls and triangles an eye half the frame\'s (' + (m ? JSON.stringify({ views: m.views, calls: m.calls, callsFrame: m.callsFrame, tri: m.tri, triFrame: m.triFrame }) : 'exit ' + r.code + ': ' + (r.err || r.out).trim().slice(-300)) + ')');
  // (why: true) a stack line for the top kinds, outside three.js and bench.js (every chapter, for run.by; with explore: the
  // run left in story mode made the cancel below never end in the test, 7 December 2026, cause not found)
  r = bench(['send', 'budget', 'why=true', 'sec=1', 'settle=0', '--limit', '900', '--hs', P.hs, '--json'], { timeout: 900 });
  const ow = (r.code === 0 ? jobOf(r) : {}).result, wby = (ow && ow.steps[0].out && ow.steps[0].out.run && ow.steps[0].out.run.by) || [];
  ok(wby.length > 0 && wby.some(b => typeof b.at === 'string' && b.at.length > 0 && !/three\.min\.js|bench\.js/.test(b.at)), 'why: true: a stack line for the top kinds (' + (wby.length ? wby.slice(0, 4).map(b => b.fn + ' ' + b.src + ': ' + b.at).join(' | ') : r.err.trim().slice(-200)) + ')');
  // (v313) the warming already off: a chapter list's step leaves it off and says was 'off', held false
  await P.p.evaluate(() => { HOST.home.warm = false; });
  r = bench(['send', 'budget', 'chapters=[0,1]', 'explore=false', 'sec=1', 'settle=0', '--hs', P.hs, '--json']);
  j = r.code === 0 ? jobOf(r) : {};
  const o2 = j.result && j.result.steps[0].out;
  ok(o2 && o2.chapters.length === 2 && !o2.run && !o2.explore && o2.chapters.every(c => typeof c.up === 'number' && c.up >= 0), 'a chapter list: those rows with their up, no run row, no explore (' + JSON.stringify(o2 ? { n: o2.chapters.length, up: o2.chapters.map(c => c.up), run: o2.run, explore: !!o2.explore } : r.err.trim().slice(-200)) + ')');
  const off2 = await P.p.evaluate(() => HOST.home.warm);
  ok(o2 && o2.warm && o2.warm.held === false && o2.warm.was === 'off' && off2 === false, 'the warming already off: not held, left off after the job (' + JSON.stringify({ warm: o2 && o2.warm, page: off2 }) + ')');
  // a cancel while the step counts (a chapter list held too): the finally puts the warming back on
  await P.p.evaluate(() => { HOST.home.warm = true; });
  r = bench(['send', 'budget', 'chapters=[0]', 'explore=false', 'sec=10', 'settle=0', '--hs', P.hs, '--no-wait']);
  const bid = r.out.trim();
  const wOff = await untilOk(() => P.p.evaluate(() => HOST.bench.state().job && HOST.home.warm === false), 60000);
  bench(['cancel', bid]);
  const wBack = await untilOk(() => P.p.evaluate(() => !HOST.bench.state().job && HOST.home.warm === true), 60000);
  const br = recOf(bid);
  ok(!!wOff && !!wBack && br && /^(cancelled|failed)$/.test(br.state), 'a cancel while a chapter list counts: held meanwhile, the warming back on after (' + JSON.stringify({ off: !!wOff, back: !!wBack, state: br && br.state }) + ')');
  await P.ctx.close();
  await budgetPage();
}
async function budgetPage() {
  let r, j;
  const Q = await page(`${BASE}/index.html#dev=on&bench=on&benchplan=none`, { tag: 'budget-page', viewport: { width: 640, height: 400 }, xr: false });
  await waitPhase(Q.p, 'enter');
  const qhs = (await state(Q.p)).hs;
  // (the tool takes a page as listening when it asked within a minute: after a long load, as a busy software GPU makes the
  // airports' load, the page asks again only once the job is over)
  const asks = () => untilOk(() => { const m = new RegExp('\\| ' + qhs + ' \\| (\\d+) s \\|').exec(bench(['status']).out); return m && +m[1] < 30; }, 120000, 3000);
  await asks();
  r = bench(['send', 'open', 'story=airports', '--hs', qhs, '--need', 'page', '--any-fp', '--json']);
  await asks();
  r = bench(['send', 'budget', 'chapters=[0]', 'explore=false', 'sec=1', 'settle=0', '--hs', qhs, '--need', 'page', '--json']);
  j = r.code === 0 ? jobOf(r) : {};
  const o3 = j.result && j.result.steps[0].out;
  ok(o3 && o3.views === 1 && o3.view === 'page' && o3.chapters.length === 1 && o3.chapters[0].n > 0, 'on a page: views 1 (' + JSON.stringify(o3 ? { views: o3.views, view: o3.view, ch: o3.chapters[0] } : r.err.trim().slice(-200)) + ')');
  await Q.ctx.close();
}
// ---- replay (SPEC 24.4): a note recorded in a pretend session with a turned head carries the snapshot (N's API, no job
// running); the bench reproduces it: the same state, the head within 1 mm and 0.5 degrees, a picture; a note without one refused
function XR_TURN() {
  // (the pretend head turned in its own frame by window.__turn, a column-major rotation matrix, or not at all)
  const S = window.__xrSeat;
  if (!S) return;
  const m0 = S.m;
  S.m = (m, lift) => { const o = m0(m, lift), R = window.__turn; return R ? S.mul(o, R) : o; };
}
async function replayRound() {
  const P = await sessionPage(`${BASE}/index.html#hello&dev=on&bench=on&benchplan=none`, 'replay', { turn: true, mic: true });
  await P.p.waitForFunction(() => HOST.curKey === 'hello' && HOST.cur && HOST.notes && HOST.notes.replay && HOST.notes.start, null, { timeout: 60000 });
  await P.p.evaluate(() => { HOST.cur.peek('APP.enterExplore()'); });
  await sleep(800);
  // the head turned 30 degrees left and 12 down, as a person looking at something
  await P.p.evaluate(() => { const y = 30 * Math.PI / 180, x = -12 * Math.PI / 180, cy = Math.cos(y), sy = Math.sin(y), cx = Math.cos(x), sx = Math.sin(x);
    window.__turn = new Float32Array([cy, 0, -sy, 0, sy * sx, cx, cy * sx, 0, sy * cx, -sx, cy * cx, 0, 0, 0, 0, 1]); });
  await sleep(800);
  const pinged = await P.p.evaluate(() => HOST.notes.replay.ping());
  const sent0 = await P.p.evaluate(() => HOST.notes.state().sent);
  await P.p.evaluate(() => HOST.notes.start('test'));
  await sleep(1200);
  await P.p.evaluate(() => HOST.notes.stop(true));
  await P.p.waitForFunction(b => HOST.notes.state().sent > b || (!HOST.notes.state().busy && HOST.notes.state().last.err), sent0, { timeout: 30000, polling: 200 });
  const nid = await P.p.evaluate(() => HOST.notes.state().last.id || '');
  const note = nid ? await fetch(BASE + '/api/notes/' + nid, { headers: { Authorization: 'Bearer ' + PASS } }).then(x => x.json()).catch(() => null) : null;
  const sn = note && note.snap, turn = sn ? 2 * Math.acos(Math.min(1, Math.abs(sn.head[6]))) * 180 / Math.PI : 0;
  ok(pinged === true && !!sn && sn.story === 'hello' && sn.mode === 'explore' && turn > 20, 'a note recorded in the session with no job running carries the snapshot, the head turned in the story\'s frame (' + JSON.stringify({ id: nid, snap: !!sn, turn: Math.round(turn) }) + ')');
  // the head back, the story elsewhere: the replay must bring both back
  await P.p.evaluate(() => { window.__turn = null; HOST.cur.peek('APP.enterStory(0)'); });
  await sleep(500);
  let r = bench(['replay', nid || '00000000-000000-none', '--hs', P.hs], { timeout: 400 });
  const rec = recOf(jobId(r)), o = stepOf(rec, 'replay') && stepOf(rec, 'replay').out;
  ok(r.code === 0 && o && o.same === true && o.story === 'hello' && o.fpSame === true && o.mode === 'explore', 'replay: the same story, fingerprint, mode and state (' + JSON.stringify(o ? { same: o.same, diff: o.diff, mode: o.mode, fpSame: o.fpSame } : 'exit ' + r.code + ': ' + (r.err || r.out).trim().slice(-300)) + ')');
  ok(o && o.err && o.err.mm < 1 && o.err.deg < 0.5, 'replay: the head within 1 mm and 0.5 degrees of where it stood, turned (' + JSON.stringify(o && o.err) + ')');
  ok(o && o.pic && o.pic.n >= 1 && o.seg && o.seg.n > 0, 'replay: measured and a picture (' + JSON.stringify(o && { pic: o.pic && o.pic.n, n: o.seg && o.seg.n }) + ')');
  ok(/same state/.test(r.out) && /mm/.test(r.out), 'the tool prints the state and the gap');
  // a note without a snapshot
  const body = { v: 1, at: Date.now(), dur: 1, kind: 'headset', audio: null, shots: [], pins: [], context: {} };
  const pn = await fetch(BASE + '/api/notes', { method: 'POST', headers: { Authorization: 'Bearer ' + PASS, 'Content-Type': 'application/json' }, body: JSON.stringify(body) }).then(x => x.json()).catch(() => ({}));
  r = bench(['replay', pn.id || '00000000-000000-none', '--hs', P.hs, '--no-measure'], { timeout: 200 });
  const st2 = stepOf(recOf(jobId(r)), 'replay');
  ok(r.code !== 0 && st2 && /the note has no usable snapshot/.test(st2.err || ''), 'a note without a snapshot: refused (' + ((st2 && st2.err) || r.err.trim().slice(-200)) + ')');
  await P.ctx.close();
}
// ---- the wake lock (SPEC 26.5): navigator.wakeLock stubbed; held, then refused; the dev card's Test list button (28.4)
async function wakeRound() {
  const P = await page(`${BASE}/index.html#dev=on&bench=on&benchplan=none`, { tag: 'wake', viewport: { width: 640, height: 400 }, xr: false, wake: true });
  await waitPhase(P.p, 'enter');
  const hs = (await state(P.p)).hs;
  const held = await untilOk(() => P.p.evaluate(() => window.__wake.n > 0 && window.__wake.lock && !window.__wake.lock.released), 10000);
  let r = bench(['send', 'report', '--hs', hs, '--need', 'any', '--json']);
  let j = r.code === 0 ? jobOf(r) : {};
  ok(!!held && j.result && j.result.report && j.result.report.wake === 'held', 'bench mode on a page out of a session: the screen wake lock held, the report says so (' + JSON.stringify(j.result && j.result.report && j.result.report.wake) + ')');
  await P.p.evaluate(() => { window.__wake.mode = 'no'; HOST.bench.set(false); });
  const rel = await P.p.evaluate(() => window.__wake.lock.released);
  await P.p.evaluate(() => HOST.bench.set(true));
  await untilOk(() => P.p.evaluate(() => window.__wake.n >= 2), 10000);
  r = bench(['send', 'report', '--hs', hs, '--need', 'any', '--json']);
  j = r.code === 0 ? jobOf(r) : {};
  ok(rel === true && j.result && j.result.report && j.result.report.wake === 'refused: stubbed refusal', 'bench mode off lets it go; a refusal is reported (' + JSON.stringify({ released: rel, wake: j.result && j.result.report && j.result.report.wake }) + ')');
  // the dev card's Test list button opens the notebook's test list (N's #checksCard)
  await P.p.waitForFunction(() => HOST.notes && HOST.notes.checks, null, { timeout: 30000 });
  const btn = await P.p.evaluate(() => { const b = document.getElementById('devChecks'); if (!b) return null; b.click(); return b.textContent; });
  const card = await untilOk(() => P.p.evaluate(() => !!document.getElementById('checksCard')), 10000);
  ok(btn === 'Test list' && !!card, 'the developer card\'s Test list button opens the test list (' + JSON.stringify({ btn, card: !!card }) + ')');
  await P.ctx.close();
}
// ---- deaf (v251, the owner's Quest 3 on 30 November 2026: the page stopped asking after the test relay restarted behind
// Coolify's proxy, until a reload): the page goes through a proxy of this test's own (a TCP pipe on a port that stays the
// same, as the site's address does) in front of the relay; the proxy goes down and comes back on the same port in front of
// a relay started afresh (mid long poll), then accepts connections and never answers (the in-flight ones held too, as a
// proxy whose container went away), then answers 502 with an HTML body; after each the page must ask /next again within
// 60 s. Last, a fetch of /next that never settles whatever its abort (a stub): the watchdog starts the loop afresh (deaf 1)
async function deafProxy(target) {
  const P = { mode: 'pass', target, port: 0, srv: null, socks: new Set(), held: [], nexts: [] };
  const BODY = '<html><head><title>502 Bad Gateway</title></head><body><h1>Bad Gateway</h1></body></html>';
  const conn = c => {
    P.socks.add(c);
    c.on('close', () => P.socks.delete(c)); c.on('error', () => {});
    if (P.mode === 'hang') { c.hung = true; c.on('data', d => P.held.push(String(d).split('\r\n')[0].slice(0, 80))); return; }
    if (P.mode === '502') { c.once('data', () => c.end('HTTP/1.1 502 Bad Gateway\r\nContent-Type: text/html\r\nContent-Length: ' + Buffer.byteLength(BODY) + '\r\nConnection: close\r\n\r\n' + BODY)); return; }
    const u = c.up = net.connect(P.target, '127.0.0.1');
    u.on('error', () => { if (!c.hung) c.destroy(); });
    c.on('data', d => {
      if (c.hung) { P.held.push(String(d).split('\r\n')[0].slice(0, 80)); return; }
      for (const m of String(d).matchAll(/GET \/api\/bench\/next\?/g)) { void m; P.nexts.push(Date.now()); }
      u.write(d);
    });
    u.on('data', d => { if (!c.hung) c.write(d); });
    u.on('close', () => { if (!c.hung) c.end(); });
    c.on('close', () => u.destroy());
  };
  const listen = port => new Promise((res, rej) => { const s = net.createServer(conn); s.once('error', rej); s.listen(port, '127.0.0.1', () => { P.srv = s; P.port = s.address().port; res(); }); });
  await listen(0);
  P.down = () => { const s = P.srv; P.srv = null; s.close(); for (const c of [...P.socks]) { c.destroy(); if (c.up) c.up.destroy(); } };
  P.up = () => listen(P.port);
  // (hang: the connections in flight lose their relay and are answered no more; new ones are taken and never answered)
  P.hang = () => { P.mode = 'hang'; for (const c of P.socks) { c.hung = true; if (c.up) c.up.destroy(); } };
  P.bad = () => { P.mode = '502'; for (const c of [...P.socks]) { c.destroy(); if (c.up) c.up.destroy(); } };
  P.pass = () => { P.mode = 'pass'; };   // (held connections stay held: the page must let go of them itself)
  P.close = () => { if (P.srv) P.srv.close(); for (const c of [...P.socks]) { c.destroy(); if (c.up) c.up.destroy(); } };
  return P;
}
async function deafRound() {
  const ND = fs.mkdtempSync(path.join(os.tmpdir(), 'bench-notes-'));
  notesDirs.push(ND);
  const RA = await relay(['--bench', '--token', PASS, '--notes', ND]);
  const X = await deafProxy(RA.port);
  try {
    const url = `http://127.0.0.1:${X.port}`;
    const P = await page(`${url}/index.html#dev=on&bench=on&benchplan=none`, { tag: 'deaf', viewport: { width: 640, height: 400 }, xr: false });
    await waitPhase(P.p, 'enter');
    // (hello every 15 s, so one falls inside each outage; the watchdog left at its 90 s for the first three)
    await P.p.evaluate(() => HOST.bench.test({ hello: 15000 }));
    const st = () => P.p.evaluate(() => HOST.bench.state());
    // the page must ask /next through the proxy again, and be answered, within 60 s of the proxy passing again
    const asksAgain = async t0 => !!(await untilOk(() => X.nexts.some(t => t > t0 + 500), 60000, 250));
    const midPoll = async () => { const n = X.nexts.length; await untilOk(() => X.nexts.length > n, 30000, 100); await sleep(2000); };
    // 1. the relay restarts mid long poll: the proxy's port closed, a relay started afresh, the same port again 15 s on
    await midPoll();
    X.down();
    const RB = await relay(['--bench', '--token', PASS, '--notes', ND + '-b']);
    notesDirs.push(ND + '-b');
    X.target = RB.port;
    await sleep(15000);
    await X.up();
    let t0 = Date.now(), again = await asksAgain(t0), s = await st();
    ok(again, 'deaf: the relay restarted mid long poll (the same port again 15 s on): the page asks again within 60 s (' + JSON.stringify({ phase: s.phase, deaf: s.deaf, s: ((Date.now() - t0) / 1000).toFixed(0) }) + ')');
    // 2. a proxy that takes the connection and never answers, the long poll in flight among them, for 50 s
    await midPoll();
    X.held.length = 0;
    X.hang();
    await sleep(50000);
    X.pass();
    t0 = Date.now(); again = await asksAgain(t0); s = await st();
    ok(again, 'deaf: a proxy that took every request for 50 s and never answered: the page asks again within 60 s (' + JSON.stringify({ phase: s.phase, deaf: s.deaf, held: [...new Set(X.held.map(h => h.replace(/\?.*/, '')))] }) + ')');
    // 3. 502 with an HTML body (Coolify's proxy while the container starts), for 30 s
    await midPoll();
    X.bad();
    await sleep(30000);
    X.pass();
    t0 = Date.now(); again = await asksAgain(t0); s = await st();
    ok(again, 'deaf: 502 with an HTML body for 30 s: the page asks again within 60 s (' + JSON.stringify({ phase: s.phase, deaf: s.deaf }) + ')');
    const d0 = s.deaf || 0;
    ok(d0 === 0, 'deaf: the three outages were got over by the loop itself, the watchdog never needed (deaf ' + d0 + ')');
    // 4. the watchdog: the next fetch of /next stubbed never to settle, its abort ignored (once); the watchdog shortened to 20 s
    await P.p.evaluate(() => { const f = window.fetch; window.__deafStub = 1; window.fetch = (u, o) => (window.__deafStub && /\/api\/bench\/next\?/.test(String(u)) ? (window.__deafStub = 0, new Promise(() => {})) : f(u, o)); HOST.bench.test({ deaf: 20000 }); });
    const w = await untilOk(async () => { const v = await st(); return v.deaf > d0 ? v : null; }, 90000, 500);
    t0 = Date.now(); again = await asksAgain(t0);
    const line = await P.p.evaluate(() => HOST.bench.line());
    // (one loop: in 45 s a single loop asks at most three times, a 20 s long poll each; two would ask about twice as often)
    const n0 = X.nexts.length; await sleep(45000); const asks = X.nexts.length - n0;
    ok(!!w && again && /deaf 1\b/.test(line) && asks <= 3, 'deaf: a fetch of /next that never settles: the watchdog starts the loop afresh, one loop asking, the line says so (' + JSON.stringify({ deaf: w && w.deaf, asks45s: asks, line }) + ')');
    // (not blocking this process: the proxy in it carries the page's asks)
    const rr = await benchAsync(['send', 'report', '--hs', s.hs, '--need', 'any', '--json'], { relay: url, timeout: 120 });
    let rep = null; try { rep = jobOf(rr); } catch (e) { rep = { why: whyNot(rr) }; }
    const rp = rep && rep.result && rep.result.report;
    ok(rp && rp.deaf === 1 && rp.deafAt === 'next', 'deaf: the report counts it, and where the loop was stuck (' + JSON.stringify(rp ? { deaf: rp.deaf, deafAt: rp.deafAt } : rep) + ')');
    await P.ctx.close();
  } finally { X.close(); }
}
// ---- rooms on the bench (R1, SPEC 32.8): node tools/bench/test.mjs --only rooms. A relay of its own with --bench (no --keep,
// a random password), one pretend Quest in AR (off the origin) with no shared space, so a lone headset waits in the room
// phase calibrate as the real one did, until room calibrate lines it up on two spots (v295, SPEC 32.10); its saved anchors
// pretended (XR_ANCHORS) and the owner's places seeded on the device to the cap; peer to peer off. It runs
// bench/plans/rooms.json as shipped through tools/bench/bench.mjs (two jobs, the second held until the page has reloaded
// and #benchEnter was pressed again), then the guarantees: every calibration by the pretend hand lines the room up from its
// marks, no anchor is made and none of the owner's places or anchors is touched; nothing of the bench room is left after
// the jobs; a page closed with the room joined again and its marker set, then opened afresh with neither bench mode nor
// developer mode, forgets it and joins nothing of it (bench.js not loaded); a code in a step refused at the relay, another
// code refused on the page, an ordinary room joined mid-job stops the job; the relay restarted mid-job brings back no room
// under the bench room's code; an ordinary room kept on the same device is untouched, listed and joined again by itself;
// the password nowhere in the job records, the relay's log or its files
// (v295) the device's saved anchors, as the Quest's browser has them: frame.createAnchor, an anchor's requestPersistentHandle,
// session.persistentAnchors, deletePersistentAnchor, and restorePersistentAnchor, which refuses (the owner's places are
// never found here, as in another room). The list and the counters live in localStorage benchTestAnchors (the device's
// store survives a reload); window.__anchors { list, created, handles, deleted, restores } reads them
function XR_ANCHORS() {
  const F = window.__fp;
  if (!F || !window.XRSession) return;
  const KEY = 'benchTestAnchors', A = window.__anchors = { list: [], created: 0, handles: 0, deleted: [], restores: 0 };
  try { Object.assign(A, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { /* none */ }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(A)); } catch (e) { /* storage blocked */ } };
  if (typeof window.XRRigidTransform !== 'function') window.XRRigidTransform = class { constructor(p = {}, o = {}) { this.position = { x: p.x || 0, y: p.y || 0, z: p.z || 0, w: 1 }; this.orientation = { x: o.x || 0, y: o.y || 0, z: o.z || 0, w: o.w === undefined ? 1 : o.w }; } };
  const P = window.XRSession.prototype;
  Object.defineProperty(P, 'persistentAnchors', { configurable: true, get() { return A.list.slice(); } });
  P.deletePersistentAnchor = function (u) { const i = A.list.indexOf(u); if (i < 0) return Promise.reject(new DOMException('no such anchor', 'NotFoundError')); A.list.splice(i, 1); A.deleted.push(u); save(); return Promise.resolve(); };
  P.restorePersistentAnchor = function () { A.restores++; save(); return Promise.reject(new DOMException('not found in this room', 'InvalidStateError')); };
  const f0 = F.frame;
  F.frame = () => {
    const fr = f0();
    fr.createAnchor = () => {
      A.created++; save();
      const a = { anchorSpace: { addEventListener() {}, removeEventListener() {} }, delete() {},
        requestPersistentHandle: () => { const u = 'made-' + A.created + '-' + Math.random().toString(36).slice(2, 8); A.list.push(u); A.handles++; save(); return Promise.resolve(u); } };
      return Promise.resolve(a);
    };
    return fr;
  };
}
const freePort = () => new Promise((res, rej) => { const s = net.createServer(); s.on('error', rej); s.listen(0, '127.0.0.1', () => { const p = s.address().port; s.close(() => res(p)); }); });
async function roomsRound() {
  const ND = fs.mkdtempSync(path.join(os.tmpdir(), 'bench-notes-')), DIR = fs.mkdtempSync(path.join(os.tmpdir(), 'bench-rooms-'));
  notesDirs.push(ND, DIR);
  const port = await freePort(), RB = `http://127.0.0.1:${port}`, RA = ['--port', String(port), '--bench', '--token', PASS, '--notes', ND, '--bench-expire', '20'], o = { relay: RB };
  let RR = await relay(RA);
  const outs = [], texts = [];
  const plan = (name, steps) => { const f = path.join(DIR, name + '.json'); fs.writeFileSync(f, JSON.stringify({ v: 1, label: 'rooms test: ' + name, need: 'ar', view: 'asis', limit: 400, ttl: 900, with: { occl: 'off', fps: false }, steps }, null, 1)); return f; };
  // (the jobs a run queued, in order: its Queued line, or with --no-wait its output)
  const idsOf = r => { const m = /Queued: ([\d\w, -]+)/.exec(r.err || ''); return [...((m ? m[1] : r.out || '').matchAll(/\b(\d{8}-\d{6}-[a-z0-9]{4})\b/g))].map(x => x[1]); };
  const rec = id => { const r = bench(['show', id, '--json'], o); texts.push(r.out + r.err); try { return JSON.parse(r.out); } catch (e) { return null; } };
  const stOf = (R, cmd, d) => ((R && R.result && R.result.steps) || []).filter(x => x.cmd === cmd && x.out && x.out.do === d);
  const look = (p, code) => p.evaluate(code => ({ code: HOST.collab.code, welcomed: HOST.collab.welcomed, held: HOST.collab.bench.held(code), copy: localStorage.getItem('collabRoom.' + code) !== null,
    marker: localStorage.getItem('benchRoom'), here: Object.prototype.hasOwnProperty.call(JSON.parse(localStorage.getItem('collabHere') || '{}'), code), hash: location.hash,
    places: HOST.room.places().list.filter(x => x.code === code).length, kept: HOST.collab.kept().map(r => r.code) }), code);
  const ordOk = (p, ord) => p.evaluate(ord => { const c = JSON.parse(localStorage.getItem('collabRoom.' + ord) || 'null'); return { copy: !!c, left: !!(c && c.left), bench: !!(c && c.bench), listed: HOST.collab.kept().some(r => r.code === ord) }; }, ord);
  const enterAgain = async p => {
    await p.evaluate(() => HOST.bench.test({ stillMs: 300, stillMax: 3000 }));
    await p.click('#benchEnter');
    await p.waitForFunction(() => !!HOST.session, null, { timeout: 30000 });
  };
  // (v295 review: the page joined again to a kept bench room, its marker set, waited for across the page's reload: a
  // waitForFunction ends with the page's context, and the job's reload comes 300 ms after its result, so one that began
  // before it is begun again; '' once so, else the last reason it was not)
  const rejoined = async (p, code, ms) => {
    const t0 = Date.now();
    let why = 'not waited';
    while (Date.now() - t0 < ms) {
      why = await p.waitForFunction(c => typeof HOST !== 'undefined' && HOST.collab && HOST.collab.code === c && HOST.collab.welcomed && !!localStorage.getItem('benchRoom'), code, { timeout: Math.max(1000, ms - (Date.now() - t0)) })
        .then(() => '', e => String(e && e.message || e).split('\n')[0].slice(0, 120));
      if (!why) return '';
      await sleep(300);
    }
    return why;
  };
  try {
    // an ordinary room on this device first: made from a page, welcomed, the page closed while in it (kept, not left)
    const P0 = await page(`${RB}/index.html#dev=on`, { tag: 'rooms-plain', viewport: { width: 640, height: 400 }, anchors: true, peerOff: true });
    await P0.p.waitForFunction(() => typeof HOST !== 'undefined' && HOST.collab && HOST.collab.detect, null, { timeout: 30000 });
    await P0.p.evaluate(() => HOST.collab.detect());
    await P0.p.waitForFunction(() => HOST.collab.relay, null, { timeout: 30000 });
    await P0.p.evaluate(() => HOST.collab.create());
    await P0.p.waitForFunction(() => HOST.collab.welcomed, null, { timeout: 30000 });
    const ord = await P0.p.evaluate(() => HOST.collab.code);
    await P0.p.waitForFunction(ord => { const c = JSON.parse(localStorage.getItem('collabRoom.' + ord) || 'null'); return !!(c && c.keys && c.keys.rid && c.net); }, ord, { timeout: 15000 });
    await P0.p.close();
    const ctx = P0.ctx;
    console.log('  (an ordinary room ' + ord + ' kept on the device)');
    // (v295) the owner's places on the device, at the cap of 8 saved anchors: three rooms' places with two anchors each (one
    // with yb) and an older calibration with no room; the device lists exactly their handles. Written from a page that runs
    // no app (P0's shared.js could write its own empty list as it went)
    const SEED = [
      { code: 'QQA', pair: '', a: [0.4, 0.02, -1.2], b: [2.4, 0.02, -1.2], at: 1764000000001, used: 1764900000003, anchors: ['seed-qqa-a', 'seed-qqa-b'], n: 2, f: 1 },
      { code: 'QQB', pair: '', a: [-1.1, 0.02, 0.3], b: [-1.1, 0.02, 2.3], at: 1764000000002, used: 1764900000002, anchors: ['seed-qqb-a', 'seed-qqb-b'], n: 2, f: 1, yb: 0.1234 },
      { code: 'QQC', pair: '', a: [3.0, 0.02, 3.0], b: [1.0, 0.02, 3.0], at: 1764000000003, used: 1764900000001, anchors: ['seed-qqc-a', 'seed-qqc-b'], n: 2, f: 1 },
      { code: '', pair: '', a: [0.0, 0.02, 0.5], b: [2.0, 0.02, 0.5], at: 1764000000000, used: 1764900000000, anchors: ['seed-old-a', 'seed-old-b'], n: 2, f: 1 },
    ];
    const HANDLES = SEED.flatMap(q => q.anchors);
    { const S0 = await ctx.newPage(); await S0.goto(`${RB}/version.json`);
      await S0.evaluate(([S, H]) => { localStorage.setItem('roomFrames', JSON.stringify({ v: 4, places: S })); localStorage.setItem('benchTestAnchors', JSON.stringify({ list: H, created: 0, handles: 0, deleted: [], restores: 0 })); }, [SEED, HANDLES]);
      await S0.close(); }
    const placesOf = list => JSON.stringify((list || []).map(q => ({ code: q.code, pair: q.pair || '', anchors: q.anchors, a: q.a, b: q.b })).sort((x, y) => (x.code + '|' + x.pair).localeCompare(y.code + '|' + y.pair)));
    const devOf = p => p.evaluate(() => ({ frames: JSON.parse(localStorage.getItem('roomFrames') || 'null'), anchors: JSON.parse(JSON.stringify(window.__anchors || null)) }));

    // ---- 1. the plan, shortened: job 1 (made, joined from the Stories screen, left, joined, a circle, kept, reloaded) and job 2
    // (joined again by itself before the press, the peer back, an All stories circle, left, cleaned)
    const D = await page(`${RB}/index.html#dev=on&bench=on&benchplan=none`, { tag: 'rooms', ctx });
    await waitPhase(D.p, 'enter');
    const hs = (await state(D.p)).hs;
    await enterAgain(D.p);
    await waitPhase(D.p, 'idle');
    // (fixer: the shipped plan itself, not a copy of it: a pretend Quest's soft failures are listed below, a hard one fails)
    const fA = path.join(ROOT, 'bench', 'plans', 'rooms.json'), PA = JSON.parse(fs.readFileSync(fA, 'utf8')).steps, cutAt = PA.findIndex(x => x.cmd === 'reload') + 1;
    const runA = benchAsync(['run', fA, '--hs', hs, '--hold', '240'], { relay: RB, timeout: 480 });
    // (after job 1's reload: #benchEnter shows only once the room is joined again and welcomed, as room keep said)
    // (R2 review: job 1 ending before its reload, or the wait running out, says why: the run's own words, the page's state)
    const shown = D.p.waitForSelector('#benchCard:not([hidden]) #benchEnter', { timeout: 300000 }).then(() => null);
    const early = await Promise.race([shown, runA.then(r => ({ r }))]).catch(async e => { throw new Error(String(e && e.message || e).split('\n')[0] + ' (the page: ' + JSON.stringify(await state(D.p).catch(() => null)).slice(0, 600) + ')'); });
    if (early) {
      shown.catch(() => {});
      const j = rec(idsOf(early.r)[0]), bad = ((j && j.result && j.result.steps) || []).filter(x => !x.ok && !(PA[x.i] || {}).soft).pop();
      throw new Error('job 1 of the rooms plan ended before #benchEnter showed after its reload: ' + whyNot(early.r, j).slice(0, 600) + (bad ? ' (step ' + (bad.i + 1) + ', its record: ' + JSON.stringify(bad.out || null).slice(0, 1500) + ')' : ''));
    }
    const back = await D.p.evaluate(() => ({ code: HOST.collab.code, welcomed: HOST.collab.welcomed, how: HOST.collab.joinHow, marker: JSON.parse(localStorage.getItem('benchRoom') || 'null'), session: !!HOST.session }));
    if (back.marker) console.log('  (the keep to #benchEnter after the reload: ' + Math.round((Date.now() - (back.marker.until - 180000)) / 1000) + ' s; the relay keeps an empty bench room 20 s here)');
    await enterAgain(D.p);
    const rA = await runA;
    const [j1, j2] = idsOf(rA).map(rec);
    const code = (stOf(j1, 'peer', 'make')[0] || { out: {} }).out.code || '';
    const n1 = j1 && j1.result ? j1.result.steps.length : 0, n2 = j2 && j2.result ? j2.result.steps.length : 0;
    ok(rA.code === 0 && j1 && j1.result && j1.result.ok && j2 && j2.result && j2.result.ok && n1 === cutAt && n2 === PA.length - cutAt,
      'bench/plans/rooms.json as shipped: both jobs done, every step run to the end, every step ok but soft ones (' + (rA.code === 0 ? 'ok' : whyNot(rA, j2 && !j2.result.ok ? j2 : j1)) + '; steps ' + n1 + ' + ' + n2 + ' of ' + cutAt + ' + ' + (PA.length - cutAt) + ')');
    // (v294, R2) Enter AR from the start page in the room: the shell's Stories screen with no story (job 2's second step, a hard
    // check), and at the All stories circle the home's own cards (soft until one passing Quest run; here the pretend hand
    // lines the room up, room calibrate, so it must pass); until v293 the first story, home hosted. Found by label: v295's
    // calibrate steps shift the numbers
    const stL = (R, lab) => ((R && R.result && R.result.steps) || []).find(x => x.label === lab) || null;
    const r2 = ['Enter in the room: the shell\'s Stories screen, no story (v293: airports, hosted)', 'All stories from the start page: the home\'s own cards (v293: hosted in airports)'].map(l => stL(j2, l)),
      r2ok = x => !!(x && x.ok && x.out && x.out.do === 'check' && x.out.state && x.out.state.story === '' && x.out.state.home === 'bare');
    ok(r2.every(r2ok), 'R2: Enter from the start page in the room opens the shell\'s Stories screen with no story, its own cards at an All stories circle (job 2\'s two checks: '
      + JSON.stringify(r2.map(x => x && { label: x.label, ok: x.ok, story: x.out && x.out.state && x.out.state.story, home: x.out && x.out.state && x.out.state.home, diff: x.out && x.out.diff, err: String(x.err || '').slice(0, 120) })) + ')');
    const e1 = j1 && j1.result && j1.result.roomEnd, e2 = j2 && j2.result && j2.result.roomEnd;
    ok(!!(e1 && e1.kept) && !!(e2 && Array.isArray(e2.held) && !e2.held.length), 'the job ends: job 1 kept its room for the reload, job 2 left nothing of it (' + JSON.stringify({ e1, e2 }) + ')');
    ok(/^[A-Z]{3}$/.test(code) && back.code === code && back.welcomed && back.how === 'auto' && back.marker && back.marker.code === code && !back.session,
      'after job 1\'s reload: the bench room joined again by itself and welcomed before #benchEnter shows, its marker live (' + JSON.stringify({ code, back: { code: back.code, welcomed: back.welcomed, how: back.how, marker: !!back.marker } }) + ')');
    const soft = [...(j1 ? j1.result.steps : []), ...(j2 ? j2.result.steps : [])].filter(x => !x.ok).map(x => (x.label || x.cmd + ' ' + (x.out && x.out.do || '')) + ': ' + String(x.err || '').slice(0, 120) +
      (x.out && x.out.state ? ' [at ' + (x.out.state.mine || '-') + ', live ' + (x.out.state.live || '-') + ', story ' + (x.out.state.story || '-') + ']' : ''));
    console.log('  (soft steps that failed here, a pretend Quest: ' + (soft.length ? soft.join(' | ') : 'none') + ')');
    const after = await look(D.p, code);
    ok(!after.code && !after.held.length && !after.copy && !after.marker && !after.here && !after.places && !/s=/.test(after.hash) && !after.kept.includes(code),
      'after the jobs: no room joined, no kept copy, marker, place or collabHere entry, no #s= in the address (' + JSON.stringify(after) + ')');
    const lg = await D.p.evaluate(code => (window.__collabLog || []).filter(e => e.code === code && /^join|^rejoin|^welcome/.test(e.ev)).map(e => !!e.bench), code);
    ok(lg.length > 0 && lg.every(Boolean), 'the room\'s own log marks every join of the bench room bench: 1 (' + JSON.stringify(lg) + ')');
    let oo = await ordOk(D.p, ord);
    ok(oo.copy && !oo.left && !oo.bench && oo.listed, 'the ordinary room kept on the device: untouched, not marked left, listed (' + JSON.stringify(oo) + ')');

    // ---- 1b. (v295, SPEC 32.10) the calibration on the bench: each step with its plan step (by its index in its job)
    const PJ = [PA.slice(0, cutAt), PA.slice(cutAt)], pairs = [j1, j2].flatMap((R, n) => ((R && R.result && R.result.steps) || []).map(x => [PJ[n][x.i] || {}, x, n + 1]));
    const cals = pairs.filter(([q]) => q.cmd === 'room' && q.do === 'calibrate'), hands = cals.filter(([q]) => (q.by || 'hand') === 'hand'), spots = cals.filter(([q]) => q.by === 'spots');
    const calSay = ([q, x, n]) => ({ job: n, i: x.i, ok: x.ok, err: String(x.err || '').slice(0, 160), by: x.out && x.out.by, already: x.out && x.out.already, was: x.out && x.out.was && x.out.was.rstate, ready: x.out && x.out.ready && x.out.ready.rstate, src: x.out && x.out.src,
      off: x.out && x.out.err, head: x.out && x.out.head && x.out.head.seen, anchors: x.out && x.out.anchors, alignMs: x.out && x.out.alignMs, presses: x.out && x.out.presses });
    // (err: the spots go out through the head's pose and the floor (lf) and come back through the shell's own (lfi), so it
    // proves the pointer's way and the presses, not where the spots lie in a real room: that only a Quest run shows)
    const handOk = ([, x]) => !!(x.ok && x.out && x.out.by === 'hand' && !x.out.already && x.out.was && !x.out.was.aligned && x.out.ready && x.out.ready.rstate === 'calibrate' && x.out.src === 'marks' && x.out.aligned &&
      Array.isArray(x.out.err) && x.out.err.length === 2 && x.out.err.every(e => typeof e === 'number' && e <= 10) && x.out.spots && Math.abs(x.out.spots.apart - 1.5) < 0.01 && Math.abs(x.out.apart - 1.5) < 0.02 &&
      x.out.head && x.out.head.seen && x.out.anchors && x.out.anchors.new === 0 && x.out.anchors.room === 0);
    ok(hands.length === 3 && hands.every(handOk), 'room calibrate by the pretend hand (job 1 on the Stories screen, job 2 after the reload and inside airports): not lined up before, ready in calibrate, lined up from its marks, the pointer\'s way giving back each spot within 10 mm (the spots 1.5 m apart, the marks too), a head heard by the second member, no anchor made (' + JSON.stringify(hands.map(calSay)).slice(0, 1500) + ')');
    ok(spots.length === 4 && spots.every(([, x]) => x.ok && x.out && x.out.already === 'marks'), 'room calibrate by the bench\'s spots after each: already lined up from the marks, nothing done (' + JSON.stringify(spots.map(calSay)).slice(0, 600) + ')');
    const memo = pairs.filter(([q]) => q.cmd === 'room' && q.do === 'check' && q.want && q.want.saved === 'bench');
    ok(memo.length === 2 && memo.every(([, x]) => x.ok), 'a bench calibration in memory only (both checks): saved bench, no place, no new anchor, no copy, not listed, no marker (' + JSON.stringify(memo.map(([, x]) => ({ ok: x.ok, err: String(x.err || '').slice(0, 200) }))) + ')');
    // (every soft circle step of the circles and the room's waits and checks: the pretend Quest lines up by the hand, so they
    // pass here; since v296 job 2's arc in airports turned into a circle of hello over its own key (all01: one circle on one
    // spot, as the app never puts two there) among them, its headset then in hello in the same session; pictures and any
    // other soft failure are only listed above)
    const arcTo = PJ[1].findIndex(q => q.label === 'the arc becomes a circle of hello (over its own key)');
    const circ = pairs.filter(([q]) => q.soft && (q.cmd === 'peer' || (q.cmd === 'room' && q.do !== 'calibrate')));
    const stSay = x => { const t = x.out && x.out.state; return t ? ' [' + ['story ' + t.story, 'home ' + t.home, 'mine ' + t.mine, 'live ' + t.live, 'away ' + t.away, 'cards ' + t.cards, 'allHere ' + t.allHere, 'placing ' + t.placing, t.rstate + '/' + t.src].join(', ') + ']' : ''; };
    const circBad = circ.filter(([, x]) => !x.ok).map(([q, x, n]) => 'job ' + n + ' step ' + (x.i + 1) + ' ' + (q.label || q.cmd + ' ' + q.do) + ': ' + String(x.err || '').slice(0, 120) + stSay(x));
    ok(arcTo > 0 && circ.length >= 23 && !circBad.length, 'every soft circle step once lined up (' + circ.length + ' steps: peer at, move, wait story and cards, the checks after them, job 2\'s arc turned circle of hello)' + (circBad.length ? ': ' + circBad.join(' | ') : ''));
    const arcEnd = pairs.filter(([q, x, n]) => n === 2 && x.i > arcTo && q.cmd === 'room' && q.do === 'check' && q.want && q.want.story === 'hello').map(([, x]) => x)[0];
    ok(!!(arcEnd && arcEnd.ok && arcEnd.out && arcEnd.out.state && arcEnd.out.state.story === 'hello' && arcEnd.out.state.mine === 'all01' && arcEnd.out.state.same),
      'job 2: the arc written over as a circle of hello, the headset at it loads hello in the same session (' + JSON.stringify(arcEnd && { ok: arcEnd.ok, err: String(arcEnd.err || '').slice(0, 160), story: arcEnd.out && arcEnd.out.state && arcEnd.out.state.story, mine: arcEnd.out && arcEnd.out.state && arcEnd.out.state.mine }) + ')');
    // (v295 review: the plan's pictures, the soft ones too: each taken)
    const pics = pairs.filter(([q]) => q.cmd === 'pic'), picBad = pics.filter(([, x]) => !x.ok).map(([q, x, n]) => 'job ' + n + ' step ' + (x.i + 1) + ' ' + (q.label || 'pic') + ': ' + String(x.err || '').slice(0, 100));
    ok(pics.length === PA.filter(q => q.cmd === 'pic').length && !picBad.length, 'every picture of the plan taken, the soft ones too (' + pics.length + (picBad.length ? ': ' + picBad.join(' | ') : '') + ')');
    // (R.saved null as each room is joined: placeTake gave the bench rooms nothing, not even the older calibration with no
    // room; the first check of job 1 is hard, the one after the reload and the second room's wait are read here)
    const joinSaved = [stL(j1, 'in the room the cards hide, no story loaded'), stL(j2, 'the boot rejoined, and Enter was pressed while joined'),
      pairs.filter(([q, , n]) => n === 2 && q.cmd === 'room' && q.do === 'wait' && q.until === 'welcomed').map(([, x]) => x).pop()].map(x => x && x.out && x.out.state ? x.out.state.saved : 'unread');
    // (the page's own log holds only what came after job 1's reload; every room step's state carries the room's last log
    // lines, the place lines among them (bench.js roomState), so job 1's first join is read there)
    const placeLog = await D.p.evaluate(() => (window.__collabLog || []).filter(e => e.ev === 'place' || e.ev === 'place taken' || e.ev === 'places fitted').map(e => e.ev + ' ' + (e.code || '')));
    const placeRx = /^-?\d+ (place|place taken|places fitted)( |$)/, placeSteps = [...new Set(pairs.flatMap(([, x, n]) => ((x.out && x.out.state && Array.isArray(x.out.state.log) && x.out.state.log) || []).filter(l => placeRx.test(l)).map(l => 'job ' + n + ': ' + l)))];
    const logRead = pairs.filter(([, x, n]) => n === 1 && x.out && x.out.state && Array.isArray(x.out.state.log)).length;
    ok(joinSaved.every(v => v === '') && !placeLog.length && !placeSteps.length && logRead > 0, 'no place taken as a bench room is joined (job 1\'s first join from its room steps\' logs (' + logRead + ' read), the rejoin after the reload and the second room from the page\'s log too): saved none each time, no place line (' + JSON.stringify({ joinSaved, placeLog, placeSteps }) + ')');
    const dev1 = await devOf(D.p);
    ok(placesOf(dev1.frames && dev1.frames.places) === placesOf(SEED) && dev1.frames.places.some(q => q.code === '' && q.anchors.length === 2),
      'the owner\'s places after both jobs: the same four (code, area, anchors, spots), the older calibration with no room still kept (' + (placesOf(dev1.frames && dev1.frames.places) === placesOf(SEED) ? 'same' : JSON.stringify(dev1.frames).slice(0, 600)) + ')');
    const A1 = dev1.anchors || {};
    ok(A1.created === 0 && Array.isArray(A1.deleted) && !A1.deleted.some(u => HANDLES.includes(u)) && JSON.stringify((A1.list || []).slice().sort()) === JSON.stringify(HANDLES.slice().sort()),
      'the device\'s saved anchors: none made, none of the owner\'s eight deleted, the list as seeded (' + JSON.stringify({ created: A1.created, deleted: A1.deleted, list: (A1.list || []).length, restores: A1.restores }) + ')');
    const outside = await D.p.evaluate(() => HOST.collab.bench.marks([0, 0.02, -1.5], [1.5, 0.02, -1.5]));
    ok(outside && typeof outside.why === 'string' && outside.why && !outside.src && !outside.already, 'HOST.collab.bench.marks outside a job: refused (' + JSON.stringify(outside) + ')');
    // a short plan of its own: the pretend hand's calibration cut after spot A (the test cancels it, as a hand that never
    // reaches spot B), the step failing softly with its record; then the bench's spots without the hand line the fresh bench
    // room up, in memory only (the plan's fallback); while it is lined up and the job waits, the test asks for the room's
    // anchors itself (R.wantAnchors, as markAt does outside a bench room): update's own wall holds, none made (v295 review:
    // markAt's never asks in a bench room, so update's was not seen); nothing held at the end
    const fS = plan('s', [{ cmd: 'peer', do: 'make' }, { cmd: 'room', do: 'join', all: false }, { cmd: 'room', do: 'wait', until: 'welcomed', sec: 20 }, { cmd: 'room', do: 'calibrate', sec: 20, soft: true },
      { cmd: 'room', do: 'calibrate', by: 'spots' }, { cmd: 'room', do: 'check', want: { src: 'marks', aligned: true, saved: 'bench', places: 0, anchors: 0, kept: false } },
      { cmd: 'wait', sec: 4 }, { cmd: 'room', do: 'check', want: { saved: 'bench', places: 0, anchors: 0, aligned: true } }, { cmd: 'room', do: 'leave' }, { cmd: 'room', do: 'clean' }]);
    const runS = benchAsync(['run', fS, '--hs', hs], { relay: RB, timeout: 240 });
    const why1 = e => String(e && e.message || e).split('\n')[0].slice(0, 120);
    const cut = await D.p.waitForFunction(() => { const j = HOST.bench.state().job; return !!(j && j.step === 3 && HOST.room.internals().state === 'mark-b'); }, null, { timeout: 120000, polling: 20 })
      .then(() => D.p.evaluate(() => { HOST.room.cancel(); return HOST.room.internals().state; }), e => 'not cut: ' + why1(e));
    const poke = await D.p.waitForFunction(() => { const j = HOST.bench.state().job; return !!(j && j.step === 6); }, null, { timeout: 120000, polling: 50 })
      .then(() => D.p.evaluate(async () => {
        const R = HOST.room.internals(), A = window.__anchors || {}, c0 = A.created;
        const o = { saved: !!R.saved, bench: !!(R.saved && R.saved.code === HOST.collab.code), floor: !!R.floor, keep: typeof HOST.anchor.keep === 'function', aligned: !!R.aligned, src: R.src, c0 };
        R.wantAnchors = true;
        await new Promise(res => setTimeout(res, 1500));   // (the pretend session's frames, every 15 ms, run update)
        Object.assign(o, { c1: A.created, still: R.wantAnchors === true });
        R.wantAnchors = null;
        return o;
      }), e => ({ err: why1(e) }));
    const jS = rec(idsOf(await runS)[0]);
    const sS = (jS && jS.result && jS.result.steps) || [], hS = sS[3], cS = sS[4], wS = sS[7], eS = jS && jS.result && jS.result.roomEnd;
    ok(cut === 'calibrate' && hS && !hS.ok && /^marks taken but not lined up|^spot B not taken/.test(hS.err || '') && hS.out && hS.out.by === 'hand' && hS.out.was && hS.out.ready && hS.out.spots && Array.isArray(hS.out.presses) && hS.out.state && Array.isArray(hS.out.log),
      'a short plan: the pretend hand\'s calibration cut after spot A fails softly, naming its stage, its record kept (was, ready, spots, presses, log, state) (' + JSON.stringify({ cut, err: hS && hS.err, cal: hS && calSay([{}, hS, 0]) }).slice(0, 800) + ')');
    ok(jS && jS.result && jS.result.ok && cS && cS.ok && cS.out && cS.out.by === 'spots' && cS.out.src === 'marks' && !cS.out.already && Array.isArray(cS.out.err) && cS.out.err.every(e => e <= 10) && cS.out.anchors && cS.out.anchors.new === 0 && eS && Array.isArray(eS.held) && !eS.held.length,
      'then the bench\'s spots line the fresh bench room up, in memory only, nothing held at the end (' + JSON.stringify({ ok: jS && jS.result && jS.result.ok, why: jS && jS.result && jS.result.why, cal: cS && calSay([{}, cS, 0]), roomEnd: eS }).slice(0, 800) + ')');
    ok(!poke.err && poke.saved && poke.bench && poke.floor && poke.keep && poke.aligned && poke.still && typeof poke.c0 === 'number' && poke.c1 === poke.c0 && wS && wS.ok,
      'update\'s own wall: the room\'s anchors asked for in the bench room while lined up (R.wantAnchors): none made, the ask left standing, the check after it anchors 0 (' + JSON.stringify({ poke, check: wS && { ok: wS.ok, err: String(wS.err || '').slice(0, 160) } }) + ')');
    // (the counter is live: one anchor made by the test itself through HOST.anchor.keep counts, and its drop deletes it)
    const ctl = await D.p.evaluate(async () => {
      const A = window.__anchors, c0 = A.created, n0 = A.list.length;
      const r = await HOST.anchor.keep(window.__fp.frame(), HOST.room.internals().floor, { x: 0, y: 0, z: -1 }, { x: 0, y: 0, z: 0, w: 1 }, '').catch(e => ({ err: String(e && e.message || e) }));
      const c1 = A.created, n1 = A.list.length, u = r && r.uuid;
      if (u) HOST.anchor.drop(u);
      await new Promise(res => setTimeout(res, 300));
      return { c0, c1, n0, n1, u: !!u, err: r && r.err, n2: A.list.length, deleted: !!u && A.deleted.includes(u) };
    });
    ok(ctl.c0 === 0 && ctl.c1 === 1 && ctl.u && ctl.n1 === ctl.n0 + 1 && ctl.n2 === ctl.n0 && ctl.deleted, 'the control: an anchor the test makes through HOST.anchor.keep counts and is listed, and its drop deletes it (' + JSON.stringify(ctl) + ')');

    // ---- 2. a job killed: job 1 alone (made, joined, kept, reloaded); the page closed once the room is joined again with the
    // marker set; a fresh page with neither bench mode nor developer mode (no bench.js) forgets it and joins nothing of it
    const fB = plan('b', [{ cmd: 'peer', do: 'make' }, { cmd: 'room', do: 'join', all: false }, { cmd: 'room', do: 'wait', until: 'welcomed', sec: 20 }, { cmd: 'room', do: 'keep', until: 'welcomed', sec: 120 }, { cmd: 'reload' }]);
    const rB = await benchAsync(['run', fB, '--hs', hs], { relay: RB, timeout: 200 });
    const jB = rec(idsOf(rB)[0]), codeB = (stOf(jB, 'peer', 'make')[0] || { out: {} }).out.code || '';
    const waitB = await rejoined(D.p, codeB, 120000);
    const killed = await look(D.p, codeB);
    await D.p.close();
    const C0 = await ctx.newPage();
    await C0.goto(`${RB}/version.json`);
    await C0.evaluate(() => { localStorage.removeItem('benchOn'); localStorage.setItem('devMode', 'off'); });
    await C0.close();
    const F = await page(`${RB}/index.html#s=${codeB}`, { tag: 'rooms-fresh', ctx });
    await F.p.waitForFunction(() => HOST.collab && HOST.collab.net, null, { timeout: 30000 }).catch(() => {});
    await sleep(6000);
    const fresh = await look(F.p, codeB), freshOrd = await F.p.evaluate(ord => ({ code: HOST.collab.code, how: HOST.collab.joinHow, bench: typeof HOST.bench, dev: HOST.dev.on(), swept: (window.__collabLog || []).some(e => e.ev === 'boot: bench rooms forgotten') }), ord);
    ok(rB.code === 0 && /^[A-Z]{3}$/.test(codeB) && killed.code === codeB && !!killed.marker, 'a job kept its room and reloaded: the page closed with the room joined again and its marker set (' + JSON.stringify({ exit: rB.code, code: codeB, joined: killed.code, marker: !!killed.marker, wait: waitB || 'ok' }) + ')');
    ok(fresh.code !== codeB && !fresh.held.length && !fresh.copy && !fresh.marker && freshOrd.bench === 'undefined' && !freshOrd.dev && freshOrd.swept,
      'opened afresh (no bench mode, no developer mode, no bench.js, its #s= in the address): the boot\'s sweep forgot it, nothing of it joined (' + JSON.stringify({ fresh: { code: fresh.code, held: fresh.held, copy: fresh.copy, marker: !!fresh.marker }, freshOrd }) + ')');
    ok(freshOrd.code === ord && freshOrd.how === 'auto', 'the ordinary room kept here is joined again by itself on that page (' + JSON.stringify(freshOrd) + ')');
    await F.p.close();

    // ---- 3. refusals: a code in a step (the relay); another code on the page; an ordinary room joined during a job stops it
    const D2 = await page(`${RB}/index.html#dev=on&bench=on&benchplan=none`, { tag: 'rooms-2', ctx });
    await waitPhase(D2.p, 'enter');
    await enterAgain(D2.p);
    await waitPhase(D2.p, 'idle');
    const fBad = plan('bad', [{ cmd: 'peer', do: 'make' }, { cmd: 'room', do: 'join', code: ord }]);
    const rBad = bench(['run', fBad, '--hs', hs], o);
    ok(rBad.code !== 0 && /steps\[1\]\.code: not a field of room/.test(rBad.err + rBad.out), 'a step naming a code: refused by the relay (' + (rBad.err + rBad.out).trim().split('\n').pop().slice(0, 160) + ')');
    const fC = plan('c', [{ cmd: 'peer', do: 'make' }, { cmd: 'room', do: 'join', all: false }, { cmd: 'room', do: 'wait', until: 'welcomed', sec: 20 }, { cmd: 'wait', sec: 20 }]);
    const runC = benchAsync(['run', fC, '--hs', hs], { relay: RB, timeout: 200 });
    await D2.p.waitForFunction(() => HOST.bench.state().job && HOST.collab.welcomed, null, { timeout: 90000 });
    const codeC = await D2.p.evaluate(() => HOST.collab.code);
    const other = await D2.p.evaluate(([ord, base]) => ({ allows: HOST.bench.allows(ord), join: HOST.collab.bench.join(ord, base), still: HOST.collab.code }), [ord, RB]);
    const inOrd = await D2.p.evaluate(ord => { HOST.collab.join(ord); return { code: HOST.collab.code, marks: HOST.collab.bench.marks([0, 0.02, -1.5], [1.5, 0.02, -1.5]) }; }, ord);
    const rC = await runC, jC = rec(idsOf(rC)[0]);
    ok(inOrd.code === ord && inOrd.marks && typeof inOrd.marks.why === 'string' && inOrd.marks.why && !inOrd.marks.src, 'HOST.collab.bench.marks in an ordinary room joined mid-job: refused (' + JSON.stringify(inOrd.marks) + ')');
    await D2.p.waitForFunction(() => !HOST.bench.state().job, null, { timeout: 30000 });
    await sleep(2500);
    const afterC = await look(D2.p, codeC);
    ok(!other.allows && other.join === '' && other.still === codeC, 'during a job another room\'s code is not let past the bars, nor joined as a bench room (' + JSON.stringify(other) + ')');
    ok(jC && jC.result && !jC.result.ok && /a shared room was joined/.test(jC.result.why || '') && !afterC.held.length && afterC.code !== codeC,
      'an ordinary room joined mid-job stops the job; the bench room forgotten (' + JSON.stringify({ why: jC && jC.result && jC.result.why, held: afterC.held, code: afterC.code }) + ')');
    oo = await ordOk(D2.p, ord);
    ok(oo.copy && !oo.left && !oo.bench && oo.listed, 'the ordinary room, joined by hand and left by bench mode: still kept, not marked left (' + JSON.stringify(oo) + ')');

    // ---- 3b. (fixer) a job that fails, and one cancelled, while welcomed in the bench room: its end alone leaves and forgets
    // it (the record's roomEnd, written before the 1 s tick could do it; the page looked at as soon as the job is over). The
    // redactor: a room log line carrying token= and the bare password, recorded by room state and by the failing check
    const gone = (p, code) => p.evaluate(code => ({ code: HOST.collab.code, held: HOST.collab.bench.held(code), hold: HOST.bench.roomHold(), marker: localStorage.getItem('benchRoom'),
      copy: localStorage.getItem('collabRoom.' + code) !== null, here: Object.prototype.hasOwnProperty.call(JSON.parse(localStorage.getItem('collabHere') || '{}'), code), all: HOST.collab.autoAll() }), code);
    const clean = g => !g.code && !g.held.length && !g.hold && !g.marker && !g.copy && !g.here;
    const endOk = R => { const e = R && R.result && R.result.roomEnd; return !!(e && Array.isArray(e.went) && e.went.includes('joined') && Array.isArray(e.held) && !e.held.length); };
    // (the line put into the page's room log during the job's plain wait, so it is among room state's last 20; no n, so it
    // never goes to the relay's log upload)
    const fF = plan('f', [{ cmd: 'peer', do: 'make' }, { cmd: 'room', do: 'join', all: false }, { cmd: 'room', do: 'wait', until: 'welcomed', sec: 20 }, { cmd: 'wait', sec: 3 }, { cmd: 'room', do: 'state' }, { cmd: 'room', do: 'check', want: { story: 'nosuchstory' } }]);
    const runF = benchAsync(['run', fF, '--hs', hs], { relay: RB, timeout: 200 });
    await D2.p.waitForFunction(() => HOST.bench.state().job && HOST.bench.state().job.step >= 3, null, { timeout: 90000 });
    await D2.p.evaluate(P => { window.__collabLog.push({ t: Math.round(performance.now()), ev: 'join (a test line) token=' + P, why: 'the bare password ' + P }); }, PASS);
    await D2.p.waitForFunction(() => !HOST.bench.state().job, null, { timeout: 60000 });
    const gF2a = await gone(D2.p, await D2.p.evaluate(() => HOST.collab.code));
    const jF = rec(idsOf(await runF)[0]), codeF = (stOf(jF, 'peer', 'make')[0] || { out: {} }).out.code || '', gF2 = await gone(D2.p, codeF);
    const tF = JSON.stringify(jF || {});
    ok(jF && jF.result && !jF.result.ok && /room check: story/.test(jF.result.why || '') && endOk(jF) && clean(gF2) && !gF2a.code,
      'a job failed while welcomed in the bench room: its end left and forgot it, nothing of it here as soon as the job was over (' + JSON.stringify({ why: jF && jF.result && jF.result.why, roomEnd: jF && jF.result && jF.result.roomEnd, page: gF2 }) + ')');
    ok(tF.split(PASS).length === 1 && tF.includes('token=***') && /the bare password \*\*\*/.test(tF), 'the redactor: a room log line with token= and the bare password comes out starred in the job record (password count ' + (tF.split(PASS).length - 1) + ', starred ' + tF.includes('token=***') + ')');
    const fK = plan('k', [{ cmd: 'peer', do: 'make' }, { cmd: 'room', do: 'join', all: false }, { cmd: 'room', do: 'wait', until: 'welcomed', sec: 20 }, { cmd: 'wait', sec: 45 }]);
    const runK = benchAsync(['run', fK, '--hs', hs], { relay: RB, timeout: 200 });
    await D2.p.waitForFunction(() => HOST.bench.state().job && HOST.collab.welcomed && HOST.bench.state().job.step >= 3, null, { timeout: 90000 });
    const kid = await D2.p.evaluate(() => HOST.bench.state().job.id), codeK = await D2.p.evaluate(() => HOST.collab.code);
    bench(['cancel', kid], o);
    await D2.p.waitForFunction(() => !HOST.bench.state().job, null, { timeout: 40000 });
    const gK = await gone(D2.p, codeK);
    await runK;
    const jK = rec(kid);
    ok(jK && jK.state === 'cancelled' && endOk(jK) && clean(gK), 'a job cancelled while welcomed in the bench room: its end left and forgot it (' + JSON.stringify({ state: jK && jK.state, roomEnd: jK && jK.result && jK.result.roomEnd, page: gK }) + ')');

    // ---- 3c. (fixer) the page's own refusal of the main site's hosts (the relay's is relay/test.mjs's): the page pretends to
    // be main.lab.lbi-netmed.com through the test hook (it can only refuse more). Welcomed in the bench room: allows() turns
    // false, the shared.js join refuses the code, the job stops; then peer make refuses, and a room join after a make
    const MH = 'main.lab.lbi-netmed.com';
    const fM1 = plan('m1', [{ cmd: 'peer', do: 'make' }, { cmd: 'room', do: 'join', all: false }, { cmd: 'room', do: 'wait', until: 'welcomed', sec: 20 }, { cmd: 'wait', sec: 30 }]);
    const runM1 = benchAsync(['run', fM1, '--hs', hs], { relay: RB, timeout: 200 });
    await D2.p.waitForFunction(() => HOST.bench.state().job && HOST.collab.welcomed && HOST.bench.state().job.step >= 3, null, { timeout: 90000 });
    const m1 = await D2.p.evaluate(([MH, base]) => { const code = HOST.collab.code, before = HOST.bench.allows(code); HOST.bench.test({ host: MH }); return { code, before, after: HOST.bench.allows(code), join: HOST.collab.bench.join(code, base) }; }, [MH, RB]);
    const rM1 = await runM1, jM1 = rec(idsOf(rM1)[0]);
    await sleep(500);
    const gM1 = await gone(D2.p, m1.code);
    const fM2 = plan('m2', [{ cmd: 'peer', do: 'make' }]);
    const jM2 = rec(idsOf(await benchAsync(['run', fM2, '--hs', hs], { relay: RB, timeout: 120 }))[0]);
    await D2.p.evaluate(() => HOST.bench.test({ host: '' }));
    const fM3 = plan('m3', [{ cmd: 'peer', do: 'make' }, { cmd: 'wait', sec: 12 }, { cmd: 'room', do: 'join', all: false }]);
    const runM3 = benchAsync(['run', fM3, '--hs', hs], { relay: RB, timeout: 200 });
    await D2.p.waitForFunction(() => HOST.bench.state().job && HOST.bench.state().job.step >= 1, null, { timeout: 90000 });
    await D2.p.evaluate(MH => HOST.bench.test({ host: MH }), MH);
    const jM3 = rec(idsOf(await runM3)[0]);
    const hostBack = await D2.p.evaluate(() => HOST.bench.test({ host: '' }).host);
    const s3 = jM3 && jM3.result && jM3.result.steps[2];
    ok(m1.before && !m1.after && m1.join === '' && jM1 && jM1.result && !jM1.result.ok && /a shared room was joined/.test(jM1.result.why || '') && clean(gM1),
      'the page as the main site: the bench room no longer allowed nor joined, the job stopped and the room forgotten (' + JSON.stringify({ m1, why: jM1 && jM1.result && jM1.result.why, page: gM1 }) + ')');
    ok(jM2 && jM2.result && !jM2.result.ok && /main site/.test(jM2.result.why || '') && s3 && !s3.ok && /no bench room of this job/.test(s3.err || '') && hostBack === '',
      'the page as the main site: peer make refused, a room join after a make refused (' + JSON.stringify({ make: jM2 && jM2.result && jM2.result.why, join: s3 && s3.err }) + ')');

    // ---- 3d. (fixer) a room kept for a reload whose next job never comes: bench.js's tick drops it at the marker's end
    // (roomHold false again, so a new shell may reload), and the first headset's arc is back to the stored default
    const fW = plan('w', [{ cmd: 'peer', do: 'make' }, { cmd: 'room', do: 'join', all: false }, { cmd: 'room', do: 'wait', until: 'welcomed', sec: 20 }, { cmd: 'room', do: 'keep', until: 'welcomed', sec: 30 }, { cmd: 'reload' }]);
    const jW = rec(idsOf(await benchAsync(['run', fW, '--hs', hs], { relay: RB, timeout: 200 }))[0]), codeW = (stOf(jW, 'peer', 'make')[0] || { out: {} }).out.code || '';
    const waitW = await rejoined(D2.p, codeW, 60000);
    const wIn = await D2.p.evaluate(() => ({ code: HOST.collab.code, all: HOST.collab.autoAll(), hold: HOST.bench.roomHold(), until: (JSON.parse(localStorage.getItem('benchRoom') || 'null') || {}).until || 0 }));
    // (the stored default turned on only now: the test page's own start writes it off at every load)
    await D2.p.evaluate(() => localStorage.setItem('collabAutoAll', 'on'));
    await sleep(Math.max(0, wIn.until - Date.now()) + 2500);
    const gW = await gone(D2.p, codeW);
    await D2.p.evaluate(() => { localStorage.setItem('collabAutoAll', 'off'); HOST.collab.autoAll(false); });
    ok(jW && jW.result && jW.result.ok && wIn.code === codeW && !wIn.all && wIn.hold && clean(gW) && gW.all === true,
      'a room kept for a reload, no next job: joined again (the arc off), then at the marker\'s end left, forgotten, no hold, the arc as stored (' + JSON.stringify({ wIn: { code: wIn.code, all: wIn.all, hold: wIn.hold }, wait: waitW || 'ok', page: gW }) + ')');
    await waitPhase(D2.p, 'enter');
    await enterAgain(D2.p);
    await waitPhase(D2.p, 'idle');

    // ---- 4. the relay restarted mid-job (no --keep): no ordinary room under the bench room's code, then or after
    const fE = plan('e', [{ cmd: 'peer', do: 'make' }, { cmd: 'room', do: 'join', all: false }, { cmd: 'room', do: 'wait', until: 'welcomed', sec: 20 }, { cmd: 'wait', sec: 25 }]);
    const rE = bench(['run', fE, '--hs', hs, '--no-wait'], o);
    const jE = idsOf(rE)[0];
    await D2.p.waitForFunction(() => HOST.bench.state().job && HOST.collab.welcomed, null, { timeout: 90000 });
    const codeE = await D2.p.evaluate(() => HOST.collab.code);
    for (const id of [...idsOf(rA), idsOf(rB)[0], idsOf(rC)[0], jE].filter(Boolean)) rec(id);   // (the records, read before the restart takes them)
    RR.kill();
    await new Promise(r => (RR.exitCode !== null ? r() : RR.on('exit', r)));
    outs.push(RR.out);
    RR = await relay(RA);
    const rooms = async () => { const a = await fetch(RB + '/api/rooms/' + codeE, { headers: { Authorization: 'Bearer ' + PASS } }); return a.status; };
    const seen = [];
    for (let k = 0; k < 8; k++) { await sleep(1500); seen.push(await rooms()); }
    await D2.p.waitForFunction(() => !HOST.bench.state().job, null, { timeout: 60000 });
    await sleep(2500);
    seen.push(await rooms());
    const afterE = await look(D2.p, codeE);
    ok(/^[A-Z]{3}$/.test(codeE) && seen.every(x => x === 404 || x === 410) && !afterE.held.length && afterE.code !== codeE,
      'the relay restarted mid-job: no room under the bench room\'s code ever came back, the page forgot it (' + JSON.stringify({ seen, held: afterE.held, code: afterE.code }) + ')');
    await D2.ctx.close();

    // ---- 5. the password: never in a job record, the relay's log or its files
    outs.push(RR.out);
    const files = [];
    const walk = d => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const f = path.join(d, e.name); if (e.isDirectory()) walk(f); else files.push(fs.readFileSync(f, 'latin1')); } };
    walk(ND);
    const count = list => list.reduce((n, t) => n + String(t).split(PASS).length - 1, 0);
    ok(texts.length >= 5 && count(texts) === 0 && count(outs) === 0 && count(files) === 0, 'the password: in no job record (' + texts.length + ' read), none of the relay\'s log, none of its files (counts ' + [count(texts), count(outs), count(files)].join(', ') + ')');
  } finally {
    if (RR.exitCode === null) RR.kill();
  }
}
// ---- the crowd (v296, SPEC 33): bench/plans/crowd.json as shipped, its stretches shortened (measures and room people 2 s,
// waits 1 s), on a pretend Quest with a relay of its own: every step done, each crowd listed in full on the page, each
// room people's counts (all of them heard, shown, signed, drawn as bodies or heads; here: rays, dots and signs only), the
// relay's figures for each stretch, the table show prints; then a second job (Bodies off, People: this circle): 10 of 40
// drawn, then all 40 and 64 with People: all, heads and signs, the job ending with the crowd still on: gone with the peer,
// the two settings given back. The frame figures of a software GPU say nothing of a Quest: only counts are checked
async function crowdRound() {
  const ND = fs.mkdtempSync(path.join(os.tmpdir(), 'bench-notes-')), DIR = fs.mkdtempSync(path.join(os.tmpdir(), 'bench-crowd-'));
  notesDirs.push(ND, DIR);
  const port = await freePort(), RB = `http://127.0.0.1:${port}`, o = { relay: RB };
  const RR = await relay(['--port', String(port), '--bench', '--token', PASS, '--notes', ND]);
  const idsOf = r => { const m = /Queued: ([\d\w, -]+)/.exec(r.err || ''); return [...((m ? m[1] : r.out || '').matchAll(/\b(\d{8}-\d{6}-[a-z0-9]{4})\b/g))].map(x => x[1]); };
  const rec = id => { const r = bench(['show', id, '--json'], o); try { return JSON.parse(r.out); } catch (e) { return null; } };
  const stOf = (R, cmd, d) => ((R && R.result && R.result.steps) || []).filter(x => x.cmd === cmd && x.out && x.out.do === d);
  const crowds = async () => { const a = await fetch(RB + '/api/bench', { headers: { Authorization: 'Bearer ' + PASS } }); return (await a.json()).crowds; };
  try {
    const D = await page(`${RB}/index.html#dev=on&bench=on&benchplan=none`, { tag: 'crowd', anchors: true, peerOff: true });
    await waitPhase(D.p, 'enter');
    const hs = (await state(D.p)).hs;
    await D.p.evaluate(() => HOST.bench.test({ stillMs: 300, stillMax: 3000 }));
    await D.p.click('#benchEnter');
    await D.p.waitForFunction(() => !!HOST.session, null, { timeout: 30000 });
    await waitPhase(D.p, 'idle');
    const mine = () => D.p.evaluate(() => ({ bodies: HOST.collab.bodies(), all: HOST.collab.seeAll(), cards: HOST.xr.cards() }));
    const before = await mine();
    // ---- 1. the plan as shipped, its stretches shortened
    const PL = JSON.parse(fs.readFileSync(path.join(ROOT, 'bench', 'plans', 'crowd.json'), 'utf8'));
    const short = PL.steps.map(s => (s.cmd === 'measure' || (s.cmd === 'room' && s.do === 'people') ? { ...s, sec: 2 } : s.cmd === 'wait' && s.sec ? { ...s, sec: 1 } : s));
    const fA = path.join(DIR, 'crowd.json');
    fs.writeFileSync(fA, JSON.stringify({ ...PL, steps: short }, null, 1));
    const rA = await benchAsync(['run', fA, '--hs', hs], { relay: RB, timeout: 540 });
    const jA = rec(idsOf(rA)[0]), sA = (jA && jA.result && jA.result.steps) || [];
    const hardBad = sA.filter(x => !x.ok && !(short[x.i] || {}).soft);
    ok(rA.code === 0 && jA && jA.result && jA.result.ok && sA.length === short.length && !hardBad.length,
      'bench/plans/crowd.json, shortened: the job done, all ' + short.length + ' steps run, every one ok but soft ones (' + (rA.code === 0 ? 'ok' : whyNot(rA, jA)) + (hardBad.length ? '; ' + hardBad.map(x => (x.i + 1) + ' ' + x.cmd + ': ' + String(x.err || '').slice(0, 160)).join(' | ') : '') + ')');
    const soft = sA.filter(x => !x.ok).map(x => (x.i + 1) + ' ' + (x.label || x.cmd) + ': ' + String(x.err || '').slice(0, 100));
    console.log('  (soft steps that failed here, a pretend Quest: ' + (soft.length ? soft.join(' | ') : 'none') + ')');
    const cr = stOf(jA, 'peer', 'crowd'), want = short.filter(s => s.do === 'crowd').map(s => s.n);
    ok(cr.length === want.length && cr.every((x, k) => x.ok && x.out.n === want[k] && x.out.crowd === want[k] && x.out.members === want[k] + 2),
      'each peer crowd: the page\'s members list holds the crowd and the two of the room (' + JSON.stringify(cr.map(x => [x.out.n, x.out.crowd, x.out.members, x.out.ms])) + ')');
    const c0 = cr[0] && cr[0].out;
    ok(c0 && c0.st === 'c1' && c0.age !== null && c0.age < 2000 && Array.isArray(c0.at) && c0.at.every(Number.isFinite) && Number.isFinite(c0.yaw), 'the first crowd round the headset\'s head as the peer heard it, at its circle c1 (' + JSON.stringify(c0 && { st: c0.st, at: c0.at, yaw: c0.yaw, age: c0.age }) + ')');
    const stats = cr.slice(1).map(x => x.out.stats);
    // (passed by: the page's socket more than 64 KB behind, a page too busy to read it; a software GPU drawing 60 bodies is,
    // so they are counted here, not refused. Sent and passed by are each member's, the frames those made while a member
    // was there to get them, so their sum is the frames at most, give or take the rounding; the review's runs found frames in
    // neither while the page's socket was closing, before the relay made none for nobody)
    ok(c0 && c0.stats === null && stats.every((S, k) => S && S.n === want[k] && S.members === 1 && S.frames > 0 && S.sent > 0 && S.sent + S.skipped <= S.frames + 1 && S.kbps > 0 && S.cpuPct >= 0),
      'every later crowd step answers the stretch before: its n, one member (the page), each presence sent or passed by ([n, s, frames, KB/s, relay cpu %, passed by] ' + JSON.stringify(stats.map(S => S && [S.n, S.sec, S.frames, S.kbps, S.cpuPct, S.skipped])) + ')');
    // (each room people with the crowd it ran beside and the bodies setting then)
    let n = 0, lay = '', here = 0, bodiesOn = true;
    const ppl = [];
    for (const x of sA) {
      const q = short[x.i] || {};
      if (q.cmd === 'peer' && q.do === 'crowd') { n = q.n; lay = q.layout || 'front'; here = q.here || 0; }
      if (q.cmd === 'set' && q.name === 'bodies') bodiesOn = q.value;
      if (q.cmd === 'room' && q.do === 'people' && x.out) ppl.push({ n, lay, here, bodiesOn, o: x.out, ok: x.ok });
    }
    const pplOk = p => {
      const o = p.o, D = o.drawn || {}, B = o.bodies || {};
      if (!(p.ok && o.crowd === p.n && o.heard === p.n && D.shown === p.n && D.signs === p.n && D.unsigned === 0 && D.cap === 64 && D.slots === 64 && Number.isFinite(D.age) && o.prf && o.prf.frames > 0 && o.prf.rx && o.prf.rx.perSec > 0)) return false;
      if (p.here) return D.heads === 0 && D.bodies === 0 && D.rays === 2 * p.n && D.dots === 2 * p.n;
      return D.heads + D.bodies === p.n && (!B.ready || !p.bodiesOn || D.bodies === p.n) && D.rays === 2 * p.n;
    };
    const pplSay = p => ({ n: p.n, lay: p.lay, here: p.here, heard: p.o.heard, drawn: p.o.drawn, bodies: p.o.bodies && { ready: p.o.bodies.ready, n: p.o.bodies.n, cap: p.o.bodies.cap, calls: p.o.bodies.calls }, rx: p.o.prf && p.o.prf.rx, tick: p.o.prf && p.o.prf.tick });
    ok(ppl.length === 5 && ppl.every(pplOk), 'each room people: all of the crowd heard, shown at this circle and signed (none unsigned; caps 64), as bodies (once ready) or heads, here: rays, dots and signs only; the tick\'s profile and rx filled ('
      + JSON.stringify(ppl.filter(p => !pplOk(p)).map(pplSay)).slice(0, 1500) + ')');
    const b60 = ppl.find(p => p.n === 60 && p.lay === 'front');
    ok(b60 && b60.o.bodies && b60.o.bodies.ready && b60.o.drawn.bodies === 60 && b60.o.bodies.cap >= 61, '60 at the circle: 60 bodies posed (the bodies\' cap ' + (b60 && b60.o.bodies && b60.o.bodies.cap) + ', ready ' + (b60 && b60.o.bodies && b60.o.bodies.ready) + ', drawn ' + JSON.stringify(b60 && b60.o.drawn) + ')');
    const ms = sA.filter(x => x.cmd === 'measure' && x.out && x.out.n > 0);
    ok(ms.length === short.filter(s => s.cmd === 'measure').length, 'every stretch measured (' + ms.length + ')');
    const sh = bench(['show', idsOf(rA)[0]], o).out, tb = (sh.split('## The crowd (SPEC 33)')[1] || '').split('\n## ')[0], rows = tb.split('\n').filter(l => /^\| \d/.test(l));
    ok(rows.length === ms.length && /\| 60 \| ring \| on \|/.test(tb) && /\| 40 \| front here 1 \| on \|/.test(tb), 'show prints the crowd\'s table, a row a stretch (' + rows.length + ' rows)');
    ok(!(await crowds()).length && /crowd ended \(stopped\)/.test(RR.out), 'after the job: no crowd on the relay (the plan\'s n 0)');
    // (the plan's pictures, kept with the test's own: 40 bodies and their signs, heads, here, 60)
    const pics = bench(['pic', idsOf(rA)[0], '--out', path.join(SHOTS, 'crowd')], o);
    console.log('  (the plan\'s pictures: ' + path.join(SHOTS, 'crowd') + (pics.code ? ', not saved: ' + (pics.err || pics.out).trim().slice(-200) : '') + ')');
    const after = await mine();
    ok(JSON.stringify(after) === JSON.stringify(before), 'the settings given back: bodies, People and cards as before (' + JSON.stringify({ before, after }) + ')');
    // ---- 2. Bodies off, People: this circle; then People: all; the job ends with the crowd still on
    const pre = [{ cmd: 'peer', do: 'make' }, { cmd: 'room', do: 'join', all: false }, { cmd: 'room', do: 'wait', until: 'welcomed', sec: 20 }, { cmd: 'room', do: 'calibrate', sec: 20, soft: true },
      { cmd: 'room', do: 'calibrate', by: 'spots', soft: true }, { cmd: 'room', do: 'wait', until: 'aligned', sec: 10 }, { cmd: 'peer', do: 'at', story: 'hello', id: 'c1' }, { cmd: 'room', do: 'wait', until: 'story', sec: 60 }];
    const fB = path.join(DIR, 'crowd2.json');
    fs.writeFileSync(fB, JSON.stringify({ v: 1, label: 'crowd test: heads, this circle, then all', need: 'ar', view: 'asis', limit: 400, ttl: 900, with: { occl: 'off', fps: false, bodies: false, people: false, cards: 'fixed' }, steps: [...pre,
      { cmd: 'peer', do: 'crowd', n: 40, mine: 0.25, seed: 3 }, { cmd: 'wait', sec: 1 }, { cmd: 'room', do: 'people', sec: 2 },
      { cmd: 'set', name: 'people', value: true }, { cmd: 'wait', sec: 1 }, { cmd: 'room', do: 'people', sec: 2 },
      { cmd: 'peer', do: 'crowd', n: 64, layout: 'ring', walk: 1 }, { cmd: 'wait', sec: 1 }, { cmd: 'room', do: 'people', sec: 2 }] }, null, 1));
    const rB = await benchAsync(['run', fB, '--hs', hs], { relay: RB, timeout: 300 });
    const jB = rec(idsOf(rB)[0]), pB = stOf(jB, 'room', 'people').map(x => x.out);
    ok(rB.code === 0 && jB && jB.result && jB.result.ok, 'the second job done (' + (rB.code === 0 ? 'ok' : whyNot(rB, jB)) + ')');
    const [p1, p2, p3] = pB, d = p => (p && p.drawn) || {};
    // (heard is the people with a head in the last 2 s: a page behind its socket after the first job's 60 bodies heard none
    // in a review's run, rx 112 a second, though all 40 had come (pres); the drawing is what this checks)
    ok(p1 && p1.crowd === 40 && d(p1).pres >= 40 && d(p1).shown === 10 && d(p1).heads === 10 && d(p1).bodies === 0 && d(p1).signs === 10, 'mine 0.25, People: this circle: 40 listed and come, 10 shown, heads and signs (' + JSON.stringify(p1 && { heard: p1.heard, crowd: p1.crowd, members: p1.members, drawn: p1.drawn, rx: p1.prf && p1.prf.rx, cards: p1.cards, state: p1.state }).slice(0, 2500) + '; the stretch\'s relay figures ' + JSON.stringify((stOf(jB, 'peer', 'crowd')[1] || { out: {} }).out.stats) + ')');
    ok(p2 && d(p2).shown === 40 && d(p2).heads === 40 && d(p2).signs === 40 && d(p2).hands === 80, 'People: all: the 40 shown, 40 heads, 80 hands, 40 signs (' + JSON.stringify(p2 && p2.drawn) + ')');
    ok(p3 && p3.heard === 64 && d(p3).shown === 64 && d(p3).heads === 64 && d(p3).signs === 64 && d(p3).unsigned === 0 && d(p3).rays === 128, '64, all walking round the circle: every one shown, a head, a sign (none unsigned), two rays (' + JSON.stringify(p3 && p3.drawn) + ')');
    await untilOk(async () => !(await crowds()).length, 5000);
    ok(!(await crowds()).length && /crowd ended \(gone\)/.test(RR.out), 'a job ended with its crowd on: the peer closed, the crowd gone with it');
    const after2 = await mine();
    ok(JSON.stringify(after2) === JSON.stringify(before), 'the settings given back after the second job too (' + JSON.stringify(after2) + ')');
    await D.ctx.close();
  } finally {
    if (RR.exitCode === null) RR.kill();
  }
}
// ------------------------------------------------------------ L4 (SPEC 37): several headsets in one bench room.
// node tools/bench/test.mjs --only together runs this alone: a relay of its own (--bench, a copy of the studio's test scene read
// only), two pretend headsets (each a browser context of its own: its own id, storage and session), bench/plans/together.json as
// shipped, its stretches shortened, run as the cloud runs it (run <plan> --hs a,b: the first acts); then a second group whose
// seer is cancelled while the actor waits at a sync point: the actor fails at once with the group's why, and both leave the room;
// then a third whose seer's page goes away (gone silent): the actor fails once it sent no word for 30 s, and leaves the room.
// What it cannot prove: two real devices (both pages on this machine's clock, at one seat, each lined up by its own pretend hand
// in its own memory), a worn headset, sound, frame times worth reading (software graphics)
async function togetherRound() {
  const ND = fs.mkdtempSync(path.join(os.tmpdir(), 'bench-notes-')), DIR = fs.mkdtempSync(path.join(os.tmpdir(), 'bench-together-')), SC = fs.mkdtempSync(path.join(os.tmpdir(), 'bench-scenes-'));
  notesDirs.push(ND, DIR, SC);
  // (L4's fix: scenes as the test relay holds them, 15 on 9 December 2026: the plan's bliss-xp, here the repository's example (the
  // test relay's own is an older copy of it, 77 objects against 81: SPEC 37.8), and 14 others with nothing in them, so the Scene pane runs taller than the headset panel and its Edit row lies below the
  // fold, where the real headsets' edit step found no button; the scene test is not on the test relay, so not here either)
  fs.cpSync(path.join(ROOT, 'examples', 'bliss-xp'), path.join(SC, 'bliss-xp'), { recursive: true });
  for (let i = 1; i <= 14; i++) { const d = path.join(SC, 'another scene ' + String(i).padStart(2, '0')); fs.mkdirSync(d); fs.writeFileSync(path.join(d, 'layout.json'), '{"v":1,"items":[]}'); }
  const port = await freePort(), RB = `http://127.0.0.1:${port}`, o = { relay: RB };
  const RR = await relay(['--port', String(port), '--bench', '--token', PASS, '--notes', ND, '--bench-expire', '20', '--scenes', SC, '--scenes-readonly']);
  const gview = async gid => { const a = await fetch(RB + '/api/bench/groups/' + gid, { headers: { Authorization: 'Bearer ' + PASS } }); return a.status === 200 ? a.json() : null; };
  const rec = id => { const r = bench(['show', id, '--json'], o); try { return JSON.parse(r.out); } catch (e) { return null; } };
  const gidOf = r => (/Group (g\d{8}-\d{6}-[a-z0-9]{4}) queued/.exec(r.err || '') || /\b(g\d{8}-\d{6}-[a-z0-9]{4})\b/.exec(r.out || '') || [])[1] || '';
  const syncOut = (R, name) => (((R && R.result && R.result.steps) || []).find(x => x.cmd === 'group' && x.out && x.out.do === 'sync' && x.out.name === name) || null);
  const left = (p, code) => p.evaluate(code => ({ code: HOST.collab.code || '', marker: localStorage.getItem('benchRoom'), held: HOST.collab.bench.held(code), copy: localStorage.getItem('collabRoom.' + code) !== null,
    kept: HOST.collab.kept().some(r => r.code === code), hash: /s=/.test(location.hash) }), code);
  const leftOk = x => !x.code && !x.marker && !x.held.length && !x.copy && !x.kept && !x.hash;
  // (limited: the room's limited menu, as a real bench headset in a bench room has it; the other rounds' pages ask for the full one)
  const url = `${RB}/index.html#dev=on&bench=on&benchplan=none`, po = { anchors: true, peerOff: true, limited: true };
  try {
    const why = e => new Error(String(e && e.message || e).split('\n')[0] + ' (the page\'s errors: ' + (errors.slice(-5).join(' | ') || 'none') + ')');
    const A = await sessionPage(url, 'together-a', po).catch(e => { throw why(e); }), Bp = await sessionPage(url, 'together-b', po).catch(e => { throw why(e); });
    ok(A.hs !== Bp.hs, 'two pretend headsets, each its own id (' + A.hs + ', ' + Bp.hs + ')');
    // ---- 0. both pages emptied first, as the real headsets begin a plan after an idle while (SPEC 48; q3x and q3u, 18 December
    // 2026: on emptied pages the calibration by hand took no spot B, the first press brought the cards back and marked nothing):
    // a job opens hello on each, the time without a job 3 s, then never again (0), so nothing else of this round empties
    const emptied = p => p.evaluate(() => !!(HOST.bench.state().empty && HOST.home.mode === 'bare' && HOST.home.state().empty));
    for (const P of [A, Bp]) await P.p.evaluate(() => HOST.bench.test({ empty: 3000 }));
    const op = await Promise.all([A, Bp].map(P => benchAsync(['send', 'open', 'story=hello', '--hs', P.hs, '--need', 'xr', '--any-fp', '--json'], { relay: RB, timeout: 120 })));
    const em = await untilOk(async () => (await emptied(A.p)) && (await emptied(Bp.p)), 30000, 250);
    for (const P of [A, Bp]) await P.p.evaluate(() => HOST.bench.test({ empty: 0 }));
    ok(op.every(r => r.code === 0) && !!em, 'both pages emptied before the plan: hello opened by a job, closed after 3 s without one, the Stories screen hidden (' + op.map(r => r.code).join() + ', ' + !!em + ')');
    // ---- 1. the plan as shipped, its stretches shortened
    const PL = JSON.parse(fs.readFileSync(path.join(ROOT, 'bench', 'plans', 'together.json'), 'utf8'));
    const short = PL.steps.map(s => (s.cmd === 'measure' ? { ...s, sec: 2 } : s.cmd === 'wait' && s.sec > 1 ? { ...s, sec: 1 } : s.cmd === 'edit' && s.do === 'move' ? { ...s, sec: 2 } : s));
    const fA = path.join(DIR, 'together.json');
    fs.writeFileSync(fA, JSON.stringify({ ...PL, steps: short }, null, 1));
    const rG = await benchAsync(['run', fA, '--hs', A.hs + ',' + Bp.hs], { relay: RB, timeout: 420 });
    const gid = gidOf(rG), V = gid ? await gview(gid) : null, ids = V ? V.members.map(m => m.id) : [], [jA, jB] = ids.map(rec);
    const hardBad = J => ((J && J.result && J.result.steps) || []).filter(x => !x.ok && !((J.steps || [])[x.i] || {}).soft);
    const all = J => !!(J && J.result && J.result.steps.length === (J.steps || []).length);
    ok(rG.code === 0 && !!gid && jA && jB && jA.state === 'done' && jB.state === 'done' && all(jA) && all(jB) && !hardBad(jA).length && !hardBad(jB).length,
      'bench/plans/together.json, shortened, on two pretend headsets: both members done, every step run, every one ok but soft ones (' + (rG.code === 0 ? 'ok' : 'exit ' + rG.code + ': ' + (rG.err || rG.out).trim().slice(-400))
      + [jA, jB].map(J => (hardBad(J).length ? '; ' + J.hs + ': ' + hardBad(J).map(x => (x.i + 1) + ' ' + x.cmd + ' ' + ((x.out && x.out.do) || '') + ': ' + String(x.err || '').slice(0, 200)).join(' | ') : '')).join('') + ')');
    const soft = [jA, jB].flatMap(J => ((J && J.result && J.result.steps) || []).filter(x => !x.ok).map(x => J.group.role + ' ' + (x.i + 1) + ' ' + (x.label || x.cmd) + ': ' + String(x.err || '').slice(0, 140)));
    console.log('  (soft steps that failed here, two pretend Quests: ' + (soft.length ? soft.join(' | ') : 'none') + ')');
    // (the calibration by hand is soft in the plan, the bench's spots behind it; here, on pages that emptied first, the hand's
    // two presses must take both spots on both headsets, the first press no longer swallowed by the emptied Stories screen)
    const byHand = J => ((J && J.result && J.result.steps) || []).find(x => x.cmd === 'room' && ((J.steps || [])[x.i] || {}).do === 'calibrate' && !((J.steps || [])[x.i] || {}).by) || null;
    const hc = [jA, jB].map(byHand);
    ok(hc.every(x => x && x.ok && x.out && x.out.src === 'marks' && x.out.aligned), 'on pages emptied before the plan, the calibration by hand takes both spots on both headsets (' + JSON.stringify(hc.map(x => x && { ok: x.ok, err: String(x.err || '').slice(0, 160), log: x.out && x.out.log })).slice(0, 900) + ')');
    ok(V && V.n === 2 && V.room && V.members.map(m => m.role).join() === 'act,see' && V.members[0].hs === A.hs && V.members[1].hs === Bp.hs && V.members.every(m => m.state === 'done'),
      'the group\'s view: two members, the first acts, the room made (' + JSON.stringify(V && { n: V.n, room: V.room, members: V.members.map(m => [m.hs, m.role, m.state]) }) + ')');
    const names = [...new Set(PL.steps.filter(s => s.cmd === 'group' && s.do === 'sync').map(s => s.name))], sy = (V && V.syncs) || [];
    ok(names.every(n => sy.some(y => y.name === n && y.state === 'done' && y.have === 2)) && sy.some(y => y.name === 'room' && y.state === 'done'),
      'every sync point of the plan and the room\'s held by the relay, each done with both members (' + JSON.stringify(sy.map(y => [y.name, y.state, y.have, y.ms])) + ')');
    const made = [...RR.out.matchAll(/\b([A-Z]{3}) created \(a bench room for group (g[\w-]+)/g)].filter(m => m[2] === gid), code = made.length ? made[0][1] : '';
    ok(made.length === 1, 'the relay made the group\'s room once (' + made.length + ' created lines)');
    const blob = JSON.stringify([V, jA, jB, bench(['jobs', '--json'], o).out]);
    ok(!!code && !blob.includes('"' + code + '"') && !blob.includes(PASS), 'no room code and no password in the group\'s view, its members\' records or the job list');
    const chk = (name, J) => { const x = syncOut(J, name); return x && x.ok && x.out.checks && Object.values(x.out.checks).every(Boolean) ? '' : name + ' ' + (J && J.group && J.group.role) + ': ' + JSON.stringify(x && { ok: x.ok, err: x.err, checks: x.out && x.out.checks, diff: x.out && x.out.diff }).slice(0, 400); };
    const hardSyncs = ['in-story', 'seek-seen', 'play-seen', 'pause-seen', 'explore-seen'], bad = hardSyncs.flatMap(n => [chk(n, jA), chk(n, jB)]).filter(Boolean);
    ok(!bad.length, 'one story at one circle, the others listed and drawn; time, play and pause in step; explore\'s state equal by value, on both (' + (bad.join(' | ') || hardSyncs.join(', ')) + ')');
    const sa = ((jA && jA.result && jA.result.steps) || []).find(x => x.cmd === 'group' && x.out && x.out.do === 'same' && !x.out.off);
    ok(sa && sa.ok && sa.out.story === 'hello' && !(jB && jB.result.steps.some(x => x.cmd === 'group' && x.out && x.out.do === 'same')), 'Everyone into one story from the actor alone: hello (' + JSON.stringify(sa && sa.out) + ')');
    // (joined is soft in the plan, for a headset whose calibration failed; here, where both line up by their pretend hands, each
    // must list, hear and draw the other, and its hand lines say so: one person with a presence, drawn, in a room, lined up)
    const j0 = [jA, jB].map(J => syncOut(J, 'joined'));
    const jOk = x => !!(x && x.ok && x.out && x.out.checks && x.out.checks.present && x.out.checks.heard && x.out.checks.drawn && x.out.hands && x.out.hands.sent && x.out.hands.sent.room === 1 && x.out.hands.sent.al === 1
      && x.out.hands.drawn && x.out.hands.drawn.n === 1 && /\bdrawn=1\b/.test(String(x.out.hands.drawn.m1 || '')));
    ok(j0.every(jOk), 'at joined each headset lists, hears and draws the other (drawn within 2 s), its hand lines one person drawn, in the room and lined up ('
      + JSON.stringify(j0.map(x => x && { ok: x.ok, checks: x.out && x.out.checks, age: x.out && x.out.look && x.out.look.age, sent: x.out && x.out.hands && x.out.hands.sent && [x.out.hands.sent.room, x.out.hands.sent.al], drawn: x.out && x.out.hands && x.out.hands.drawn, err: String(x.err || '').slice(0, 120) })).slice(0, 900) + ')');
    const st = [jA, jB].map(J => syncOut(J, 'in-story'));
    ok(st.every(x => x && x.out && x.out.hands && x.out.look && x.out.look.st && x.out.look.story === 'hello'), 'each sync point with a look carries the headset\'s look and its hand lines (' + JSON.stringify(st.map(x => x && x.out && { st: x.out.look && x.out.look.st, hands: x.out.hands })).slice(0, 600) + ')');
    const mv = [jA, jB].map(J => syncOut(J, 'move-seen'));
    // (L4's fix: soft in the plan, for a relay without its scene, but here, where the relay has it, the studio part must run: the
    // edit button reached by scrolling the Scene pane, the move made, its record and the studio's state the same on both; and
    // both pages had the room's limited menu, as the real headsets did)
    const edS = d => ((jA && jA.result && jA.result.steps) || []).find(x => x.cmd === 'edit' && ((jA.steps || [])[x.i] || {}).do === d) || null, eOn = edS('on'), eMv = edS('move'), eUn = edS('undo');
    const lim = [jA, jB].map(J => { const x = syncOut(J, 'in-studio'); return x && x.out && x.out.look ? x.out.look.menu : null; });
    ok(!!(eOn && eOn.ok && eOn.out.edit && eOn.out.scrolled > 0 && eMv && eMv.ok && eMv.out.far > 0 && eUn && eUn.ok && eUn.out.back) && mv.every(x => x && x.ok && x.out.checks.item && x.out.checks.state) && lim.every(v => v === 'limited'),
      'the studio part with the limited menu and the relay\'s 15 scenes: editing on (the Scene pane scrolled ' + (eOn && eOn.out ? eOn.out.scrolled : '-') + ' times to its Edit button), an object moved, its record and the studio\'s state the same on both, the move undone ('
      + JSON.stringify({ on: eOn && [eOn.ok, eOn.err || eOn.out], move: eMv && [eMv.ok, eMv.err || (eMv.out && { name: eMv.out.name, far: eMv.out.far })], undo: eUn && [eUn.ok, eUn.err || eUn.out], seen: mv.map(x => x && { ok: x.ok, checks: x.out && x.out.checks, err: String(x.err || '').slice(0, 160) }), menus: lim }).slice(0, 1200) + ')');
    const sh = bench(['show', gid], o).out, tb = n => (sh.split('## Sync point ' + n)[1] || '').split('\n## ')[0].split('\n').filter(l => /^\| (?!headset|---)/.test(l));
    ok(/## The group's room/.test(sh) && tb('in-story').length === 2 && tb('explore-seen').length === 2 && /## Frame time while together/.test(sh) && (sh.split('## Frame time while together')[1] || '').split('\n').filter(l => /hello together/.test(l)).length === 2,
      'show <group>: the group\'s room, a table a sync point with a row a headset, the frame time of both while together (' + tb('in-story').length + ' rows at in-story)');
    const sm = bench(['show', ids[1] || 'x'], o).out, jl = bench(['jobs'], o).out;
    ok(sm.includes('Group: ' + gid) && jl.includes(gid), 'show <member> names its group, and jobs lists it');
    const [lA, lB] = [await left(A.p, code), await left(Bp.p, code)];
    ok(leftOk(lA) && leftOk(lB) && !!(jA.result.roomEnd && Array.isArray(jA.result.roomEnd.held) && !jA.result.roomEnd.held.length) && !!(jB.result.roomEnd && Array.isArray(jB.result.roomEnd.held) && !jB.result.roomEnd.held.length),
      'after the group: neither headset in a room or holding anything of it (' + JSON.stringify({ lA, lB, eA: jA.result.roomEnd, eB: jB.result.roomEnd }) + ')');
    ok(!!(await untilOk(async () => { const v = await gview(gid); return v && !v.roomAlive; }, 40000, 1000)), 'the group\'s room gone from the relay once both left');

    // ---- 2. a member cancelled: the actor waiting at a sync point fails at once with the group's why, and both leave the room.
    // Before it (L4's fix) the studio picked with a scene the relay has not got, as the real headsets' plan picked test on the test
    // relay: each headset's room wait for the studio fails at once saying so, and sync a's look says why it has no collab.state()
    const fB = path.join(DIR, 'broken.json'), fM = path.join(DIR, 'missing.json');
    const bSteps = [{ cmd: 'room', do: 'home' }, { cmd: 'room', do: 'wait', until: 'idle', sec: 30 }, { cmd: 'group', do: 'room', sec: 90 }, { cmd: 'room', do: 'join', all: false }, { cmd: 'room', do: 'wait', until: 'welcomed', sec: 20 }];
    const bTail = [{ cmd: 'wait', sec: 120, who: 'see' }, { cmd: 'group', do: 'sync', name: 'b', sec: 200 }, { cmd: 'room', do: 'leave' }, { cmd: 'room', do: 'clean' }];
    const bPlan = (label, steps) => JSON.stringify({ v: 1, label, need: 'ar', view: 'asis', limit: 300, ttl: 600, group: { min: 2, max: 4 }, with: { occl: 'off', fps: false }, steps }, null, 1);
    fs.writeFileSync(fB, bPlan('together test: a member cancelled', [...bSteps, { cmd: 'group', do: 'sync', name: 'a', sec: 60 }, ...bTail]));
    // (both lined up and at the All stories circle first, as the plan takes them there: hello for everyone, released, then the
    // studio picked)
    fs.writeFileSync(fM, bPlan('together test: a scene the relay has not got, then a member cancelled', [...bSteps, { cmd: 'room', do: 'calibrate', sec: 20, soft: true }, { cmd: 'room', do: 'calibrate', by: 'spots', soft: true },
      { cmd: 'room', do: 'wait', until: 'aligned', sec: 10, soft: true }, { cmd: 'group', do: 'same', story: 'hello', who: 'act' }, { cmd: 'room', do: 'wait', until: 'story', sec: 60 },
      { cmd: 'group', do: 'same', off: true, who: 'act' }, { cmd: 'group', do: 'pick', story: 'studio', scene: 'no such scene', who: 'act', soft: true },
      { cmd: 'room', do: 'wait', until: 'studio', sec: 90, soft: true }, { cmd: 'group', do: 'sync', name: 'a', sec: 90, look: true, want: ['state'], soft: true }, ...bTail]));
    const rN = bench(['run', fM, '--hs', A.hs + ',' + Bp.hs, '--no-wait'], { relay: RB, timeout: 60 }), g2 = gidOf(rN);
    // (5 to 7 lining up; then the actor's 8 same, 9 wait story, 10 same off, 11 pick, 12 the wait, 13 sync a, 14 sync b; the
    // other's 8 wait story, 9 the wait, 10 sync a, 11 its long wait)
    const atB = await untilOk(async () => { const v = await gview(g2); return v && v.syncs.some(y => y.name === 'a' && y.state === 'done') && v.members[1].step === 11 && v.members[0].step === 14 ? v : null; }, 240000, 500);
    const V2 = atB ? await gview(g2) : null, seer = V2 && V2.members[1].id, actor = V2 && V2.members[0].id;
    const tc = Date.now(), cn = seer ? bench(['cancel', seer], o) : { code: -1 };
    const endA = await untilOk(async () => { const v = await gview(g2); return v && ['failed', 'cancelled', 'done'].includes(v.members[0].state) ? v : null; }, 60000, 250), ms = Date.now() - tc;
    const ra = actor ? rec(actor) : null;
    ok(!!atB && cn.code === 0 && endA && endA.members[0].state === 'failed' && /the group broke/.test(endA.members[0].why) && ms < 8000,
      'a member cancelled while the actor waits at a sync point: the actor fails in ' + (ms / 1000).toFixed(1) + ' s, saying why (' + JSON.stringify(endA && endA.members.map(m => [m.role, m.state, m.why.slice(0, 160)])) + ')');
    const endB = await untilOk(async () => { const v = await gview(g2); return v && v.members.every(m => ['failed', 'cancelled', 'done', 'expired'].includes(m.state)) ? v : null; }, 40000, 500);
    const rb = seer ? rec(seer) : null, code2 = ([...RR.out.matchAll(/\b([A-Z]{3}) created \(a bench room for group (g[\w-]+)/g)].find(m => m[2] === g2) || [])[1] || '';
    const [mA, mB] = [await left(A.p, code2), await left(Bp.p, code2)];
    ok(!!endB && endB.members[1].state === 'cancelled' && !!code2 && leftOk(mA) && leftOk(mB) && !!(ra && ra.result && ra.result.roomEnd) && !!(rb && rb.result && rb.result.roomEnd),
      'both left the room all the same: nothing of it on either headset, each record says so (' + JSON.stringify({ seer: endB && endB.members[1].state, mA, mB, eA: ra && ra.result && ra.result.roomEnd, eB: rb && rb.result && rb.result.roomEnd }) + ')');
    const stI = (R, i) => ((R && R.result && R.result.steps) || []).find(x => x.i === i) || null, wA = stI(ra, 12), wB = stI(rb, 9), sA = stI(ra, 13), sB = stI(rb, 10);
    const noScene = x => !!(x && !x.ok && /room wait studio: the studio cannot read the scene "no such scene" \(the relay has no scene of that name\)/.test(x.err || '') && x.out && x.out.ms < 60000);
    const noState = x => !!(x && !x.ok && /state: no collab\.state\(\) to compare, the actor: the studio sends none yet: its scene no such scene cannot be read \(the relay has no scene of that name\)/.test(x.err || ''));
    // (and run said so before posting, from the relay's listing, where for the plan as shipped it said nothing: bliss-xp is there)
    const said = /Note: the relay has no scene "no such scene": the plan's studio part \(soft\) will fail at its room wait/.test(rN.err || '') && !/Note: the relay/.test(rG.err || '');
    ok(noScene(wA) && noScene(wB) && noState(sA) && noState(sB) && said,
      'a studio scene the relay has not got: run says so before posting, each room wait for the studio fails at once saying so, and the sync point\'s state check says why there is none (' + (said ? 'run\'s note' : 'run\'s note missing: ' + String(rN.err || '').trim().slice(0, 200)) + '; ' + JSON.stringify([wA, wB, sA, sB].map(x => x && [x.ok, String(x.err || '').slice(0, 200), x.out && x.out.ms])).slice(0, 1200) + ')');

    // ---- 3. a member whose page went away (its browser context closed, as a headset whose Wi-Fi dropped): its job stays running
    // at the relay with no word, so the actor's sync point fails once that member sent none for LOST_MS (30 s), saying so, and
    // the actor leaves the room. (A page that reloads makes its job lost, 34.3: relay/test.mjs proves that one)
    const rS = bench(['run', fB, '--hs', A.hs + ',' + Bp.hs, '--no-wait'], { relay: RB, timeout: 60 }), g3 = gidOf(rS);
    const at3 = await untilOk(async () => { const v = await gview(g3); return v && v.syncs.some(y => y.name === 'a' && y.state === 'done') && v.members[1].step === 6 && v.members[0].step === 6 ? v : null; }, 180000, 500);
    const tg = Date.now();
    await Bp.ctx.close();
    const end3 = at3 ? await untilOk(async () => { const v = await gview(g3); return v && ['failed', 'cancelled', 'done'].includes(v.members[0].state) ? v : null; }, 90000, 500) : null, ms3 = Date.now() - tg;
    const code3 = ([...RR.out.matchAll(/\b([A-Z]{3}) created \(a bench room for group (g[\w-]+)/g)].find(m => m[2] === g3) || [])[1] || '';
    const r3 = end3 ? rec(end3.members[0].id) : null, l3 = await left(A.p, code3);
    ok(!!at3 && !!end3 && end3.members[0].state === 'failed' && /sync b: .*sent no word for 30 s/.test(end3.members[0].why) && end3.members[1].state === 'running' && ms3 < 75000 && !!code3 && leftOk(l3) && !!(r3 && r3.result && r3.result.roomEnd),
      'a member gone silent while the actor waits at a sync point: the actor fails ' + (ms3 / 1000).toFixed(0) + ' s after, saying who sent no word, and leaves the room (' + JSON.stringify({ members: end3 && end3.members.map(m => [m.role, m.state, m.why.slice(0, 160)]), l3, e3: r3 && r3.result && r3.result.roomEnd }) + ')');
    await A.ctx.close();
  } finally {
    if (RR.exitCode === null) RR.kill();
  }
}
// ------------------------------------------------------------ the busy studio's wait and the extras' log line (SPEC 47)
// node tools/bench/test.mjs --only room-faults runs this alone: a relay of its own (--bench, no scenes: the seer's studio opens
// the example bliss-xp from the app's own folder), two pretend headsets in one group's bench room, bench/plans/room-faults.json
// as shipped, run as the cloud runs it (run room-faults --hs a,b: the first acts). Every step must pass here, the soft ones too:
// the hook set on both before the order; case 1, the seer's studio busy (pretend) until 6 s after the order is heard, its
// 'room reload now' within 1 s after that, the actor's right after its own wait; the extras' guards one line each; case 2, busy
// for good, 28 to 36 s; then neither page reloaded, nothing of the test left on either (no wrap, no session mark, the ship
// down), no room code in any record. Then the plan again on the same pages, a group cancelled mid-test, and a run whose seer
// has no reloadTest (the group breaks before any order). What it cannot prove: a real reload (none happens), a real busy state (pretended), real
// headsets (both pages on one machine's clock)
async function roomFaultsRound() {
  const ND = fs.mkdtempSync(path.join(os.tmpdir(), 'bench-notes-'));
  notesDirs.push(ND);
  const port = await freePort(), RB = `http://127.0.0.1:${port}`, o = { relay: RB };
  const RR = await relay(['--port', String(port), '--bench', '--token', PASS, '--notes', ND, '--bench-expire', '20']);
  const gview = async gid => { const a = await fetch(RB + '/api/bench/groups/' + gid, { headers: { Authorization: 'Bearer ' + PASS } }); return a.status === 200 ? a.json() : null; };
  const rec = id => { const r = bench(['show', id, '--json'], o); try { return JSON.parse(r.out); } catch (e) { return null; } };
  const gidOf = r => (/Group (g\d{8}-\d{6}-[a-z0-9]{4}) queued/.exec(r.err || '') || /\b(g\d{8}-\d{6}-[a-z0-9]{4})\b/.exec(r.out || '') || [])[1] || '';
  const url = `${RB}/index.html#dev=on&bench=on&benchplan=none`, po = { anchors: true, peerOff: true, limited: true };
  try {
    const A = await sessionPage(url, 'faults-a', po), Bp = await sessionPage(url, 'faults-b', po);
    // (a mark on each page: gone if the page reloaded)
    const mark = p => p.evaluate(() => { window.__rfStay = Math.random().toString(36).slice(2); return { stay: window.__rfStay, rr: sessionStorage.getItem('roomReload'), seen: sessionStorage.getItem('roomReloadSeen') }; });
    const [mA, mB] = [await mark(A.p), await mark(Bp.p)];
    const PL = JSON.parse(fs.readFileSync(path.join(ROOT, 'bench', 'plans', 'room-faults.json'), 'utf8'));
    const t0 = Date.now(), rG = await benchAsync(['run', 'room-faults', '--hs', A.hs + ',' + Bp.hs], { relay: RB, timeout: 560 }), secs = Math.round((Date.now() - t0) / 1000);
    const gid = gidOf(rG), V = gid ? await gview(gid) : null, ids = V ? V.members.map(m => m.id) : [], [jA, jB] = ids.map(rec);
    const bad = J => ((J && J.result && J.result.steps) || []).filter(x => !x.ok);
    const all = J => !!(J && J.result && J.result.steps.length === (J.steps || []).length);
    ok(rG.code === 0 && !!gid && jA && jB && jA.state === 'done' && jB.state === 'done' && all(jA) && all(jB) && !bad(jA).length && !bad(jB).length,
      'bench/plans/room-faults.json on two pretend headsets in ' + secs + ' s: both members done, every step run and ok, the soft ones too (' + (rG.code === 0 ? 'ok' : 'exit ' + rG.code + ': ' + (rG.err || rG.out).trim().slice(-300))
      + [jA, jB].map(J => (bad(J).length ? '; ' + J.hs + ': ' + bad(J).map(x => (x.i + 1) + ' ' + (x.label || x.cmd) + ': ' + String(x.err || '').slice(0, 220)).join(' | ') : '')).join('') + ')');
    const names = [...new Set(PL.steps.filter(s => s.cmd === 'group' && s.do === 'sync').map(s => s.name))], sy = (V && V.syncs) || [];
    ok(names.every(n => sy.some(y => y.name === n && y.state === 'done' && y.have === 2)), 'every sync point of the plan done with both members (' + JSON.stringify(sy.map(y => [y.name, y.state, y.have])) + ')');
    // (the probe's steps by what they did, in each member's record)
    const pr = (J, d, k = 0) => ((J && J.result && J.result.steps) || []).filter(x => x.cmd === 'probe' && ((J.steps || [])[x.i] || {}).args && J.steps[x.i].args.do === d)[k] || null;
    const c1A = pr(jA, 'case', 0), c1B = pr(jB, 'case', 0), c2A = pr(jA, 'case', 1), c2B = pr(jB, 'case', 1);
    const sh = x => x && { ok: x.ok, err: x.err, out: x.out && { in: x.out.in, waited: x.out.waited, after: x.out.after, busyEnd: x.out.busyEnd, lines: x.out.lines } };
    ok(!!(c1B && c1B.ok && c1B.out.pretend && c1B.out.after >= -1 && c1B.out.after <= 1000 && c1B.out.in >= 3000 && c1B.out.waited >= 2500 && c1A && c1A.ok && !c1A.out.pretend && c1A.out.in >= 3000 && c1A.out.waited <= 1000),
      'case 1: the seer\'s busy studio waits (room reload now ' + (c1B && c1B.out ? c1B.out.after : '-') + ' ms after busy ended, ' + (c1B && c1B.out ? c1B.out.waited : '-') + ' ms after its wait began), the actor goes after its own wait ('
      + JSON.stringify([sh(c1A), sh(c1B)]).slice(0, 900) + ')');
    ok(!!(c2B && c2B.ok && c2B.out.waited >= 28000 && c2B.out.waited <= 36000 && c2A && c2A.ok && c2A.out.waited <= 1000),
      'case 2: busy for good, the seer goes ' + (c2B && c2B.out ? c2B.out.waited : '-') + ' ms after its wait began (28 to 36 s), the actor right after its own (' + JSON.stringify([sh(c2A), sh(c2B)]).slice(0, 900) + ')');
    const ex = [pr(jA, 'extra'), pr(jB, 'extra')];
    ok(ex.every(x => x && x.ok && x.out.hook && x.out.hook.lines === 1 && x.out.hook.calls >= 2 && x.out.room && x.out.room.lines === 1 && x.out.room.calls >= 2),
      'the extras: on both, the spaceships\' own hook and the room\'s call into the extras each threw many times and logged one line (' + JSON.stringify(ex.map(x => x && { ok: x.ok, err: x.err, hook: x.out && x.out.hook, room: x.out && x.out.room, flying: x.out && x.out.flying })) + ')');
    const ln = J => ((J && J.result && J.result.steps) || []).filter(x => x.cmd === 'probe' && x.out && Array.isArray(x.out.lines)).flatMap(x => x.out.lines);
    ok([jA, jB].every(J => ln(J).length >= 8 && ln(J).every(l => /^ok /.test(l))), 'each check one line in its step\'s out, every one ok (' + JSON.stringify(ln(jB)).slice(0, 700) + ')');
    const shw = bench(['show', ids[1] || 'x'], o).out;
    ok(/busy, then not: room reload now/.test(shw) && /busy for good: room reload now/.test(shw) && /extra hook failed: /.test(shw), 'show <member> reads each probe step\'s said on its line');
    // (nothing of the test left: no reload, no wrap, no session mark, the hook off, the ship down; the room left)
    const after = p => p.evaluate(() => ({ stay: window.__rfStay, rr: sessionStorage.getItem('roomReload'), seen: sessionStorage.getItem('roomReloadSeen'), wrap: !!(window.__roomFaults && window.__roomFaults.wrap),
      presIn: /room-faults|calls\+\+/.test(String(HOST.extras.presIn)), ship: HOST.extras.running(), shipHooks: (a => !!a && ['frame', 'out', 'presIn'].some(h => /calls\+\+/.test(String(a[h]))))(HOST.extras.get('ships')),
      busy: HOST.curKey === 'studio' ? /calls\+\+/.test(String(HOST.cur.busy)) : null, story: HOST.curKey, code: HOST.collab.code || '' }));
    const [aA, aB] = [await after(A.p), await after(Bp.p)];
    const clean = (a, m) => a.stay === m.stay && a.rr === m.rr && a.seen === m.seen && !a.wrap && !a.presIn && !a.ship && !a.shipHooks && !a.busy && !a.code;
    ok(clean(aA, mA) && clean(aB, mB) && aB.story === 'studio', 'after the plan: neither page reloaded, the session marks as before, no wrap left, the ship down, out of the room, the seer still in the studio (' + JSON.stringify({ aA, aB }).slice(0, 700) + ')');
    const code = ([...RR.out.matchAll(/\b([A-Z]{3}) created \(a bench room for group (g[\w-]+)/g)].find(m => m[2] === gid) || [])[1] || '';
    const blob = JSON.stringify([V, jA, jB]);
    ok(!!code && !blob.includes('"' + code + '"') && !blob.includes(PASS) && /reload to /.test(RR.out), 'the relay took two orders for the room and made it once; no room code and no password in the view or the records ('
      + (RR.out.match(/reload to [^\n]*/g) || []).length + ' orders)');

    // ---- 2. the plan again on the same pages, as on a bench headset whose page stayed: the guards remember for the page's
    // life, so the probe takes the extra's next hook (out) and says the room's call is not judged, and nothing fails for it
    const r2 = await benchAsync(['run', 'room-faults', '--hs', A.hs + ',' + Bp.hs], { relay: RB, timeout: 560 }), g2 = gidOf(r2), V2 = g2 ? await gview(g2) : null, [kA, kB] = (V2 ? V2.members.map(m => m.id) : []).map(rec);
    const ex2 = [pr(kA, 'extra'), pr(kB, 'extra')];
    ok(r2.code === 0 && [kA, kB].every(J => J && J.state === 'done' && !bad(J).length) && ex2.every(x => x && x.ok && x.out.hook && x.out.hook.hook !== 'frame' && x.out.hook.lines === 1 && !x.out.room && x.out.lines.some(l => /^ok not judged: the room's call presIn/.test(l))),
      'the plan a second time on the same pages: every step ok, the extra\'s next hook judged, the room\'s call said not judged (' + (r2.code === 0 ? '' : 'exit ' + r2.code + ' ') + JSON.stringify(ex2.map(x => x && { ok: x.ok, err: x.err, hook: x.out && x.out.hook, lines: x.out && x.out.lines })).slice(0, 700)
      + [kA, kB].map(J => (bad(J).length ? '; ' + J.hs + ': ' + bad(J).map(x => (x.i + 1) + ': ' + String(x.err || '').slice(0, 160)).join(' | ') : '')).join('') + ')');

    // ---- 3. a group cancelled while the seer's studio is busy for good and both hooks are set (as a job that dies between
    // steps): within 15 s of the job's end the probe's own watcher takes everything off on both (no wrap, the hook off, the
    // marks as before), and neither page reloads
    const DIR = fs.mkdtempSync(path.join(os.tmpdir(), 'bench-faults-'));
    notesDirs.push(DIR);
    const fC = path.join(DIR, 'cut.json'), cut = PL.steps.slice(0, PL.steps.findIndex(s => s.name === 'busy-1') + 1);
    fs.writeFileSync(fC, JSON.stringify({ ...PL, label: 'room-faults test: cancelled while busy', steps: [...cut.map(s => (s.cmd === 'probe' && s.args.do === 'busy' ? { ...s, args: { do: 'busy', sec: 0 } } : s)), { cmd: 'wait', sec: 120 }, { cmd: 'group', do: 'sync', name: 'never', sec: 200 }] }, null, 1));
    const [nA, nB] = [await mark(A.p), await mark(Bp.p)];
    const r3 = bench(['run', fC, '--hs', A.hs + ',' + Bp.hs, '--no-wait'], { relay: RB, timeout: 60 }), g3 = gidOf(r3);
    const at3 = await untilOk(async () => { const v = await gview(g3); return v && v.syncs.some(y => y.name === 'busy-1' && y.state === 'done') && v.members.every(m => m.state === 'running') ? v : null; }, 240000, 500);
    const held = p => p.evaluate(() => ({ hook: !!(window.__roomFaults && window.__roomFaults.hookAt), wrap: !!(window.__roomFaults && window.__roomFaults.wrap), busy: HOST.curKey === 'studio' ? HOST.cur.busy() : null }));
    const before = at3 ? [await held(A.p), await held(Bp.p)] : [];
    const cn = at3 ? bench(['cancel', g3], o) : { code: -1 };
    const tc = Date.now(), gone = await untilOk(async () => { const v = [await A.p.evaluate(() => !!window.__roomFaults.hookAt), await Bp.p.evaluate(() => !!window.__roomFaults.hookAt)]; return !v[0] && !v[1]; }, 40000, 500), ms3 = Date.now() - tc;
    const [eA, eB] = [await after(A.p), await after(Bp.p)];
    ok(!!at3 && cn.code === 0 && before.length === 2 && before.every(x => x.hook) && before[1].wrap && before[1].busy === true && !!gone && ms3 < 25000 && clean(eA, nA) && clean(eB, nB),
      'a group cancelled with the hooks set and the seer busy for good: the probe\'s watcher took everything off ' + (ms3 / 1000).toFixed(0) + ' s after the job ended, neither page reloaded, the marks as before ('
      + JSON.stringify({ before, eA, eB }).slice(0, 600) + ')');

    // ---- 4. a member that cannot set the hook (the seer's HOST.collab.reloadTest hidden for the run): its hard 'hook' step
    // fails, the group breaks at *hooked*, the actor never presses Update the room, no order line on either page, and the
    // actor's watcher takes its own hook off as after a cancel
    const lines4 = (p, t) => p.evaluate(t => (window.__collabLog || []).filter(e => e && e.t >= t && /^room reload/.test(e.ev)).map(e => e.ev), t);
    const [hA, hB] = [await mark(A.p), await mark(Bp.p)], [tA4, tB4] = [await A.p.evaluate(() => performance.now()), await Bp.p.evaluate(() => performance.now())];
    const hid = await Bp.p.evaluate(() => { window.__rfHid = HOST.collab.reloadTest; delete HOST.collab.reloadTest; return typeof window.__rfHid === 'function' && !('reloadTest' in HOST.collab); });
    let r4 = { code: -1 }, V4 = null, k4 = [];
    try {
      r4 = await benchAsync(['run', 'room-faults', '--hs', A.hs + ',' + Bp.hs], { relay: RB, timeout: 400 });
      const g4 = gidOf(r4);
      V4 = g4 ? await gview(g4) : null; k4 = (V4 ? V4.members.map(m => m.id) : []).map(rec);
    } finally { await Bp.p.evaluate(() => { if (window.__rfHid) HOST.collab.reloadTest = window.__rfHid; delete window.__rfHid; }); }
    const stepOf = (J, x) => ((J && J.steps) || [])[x.i] || {};
    const [fA, fB] = k4.map(J => bad(J)), ord4 = ((k4[0] && k4[0].result && k4[0].result.steps) || []).filter(x => stepOf(k4[0], x).cmd === 'probe' && (stepOf(k4[0], x).args || {}).do === 'order');
    const gone4 = await untilOk(async () => !(await A.p.evaluate(() => !!(window.__roomFaults && window.__roomFaults.hookAt))), 40000, 500);
    const [l4A, l4B] = [await lines4(A.p, tA4), await lines4(Bp.p, tB4)], [e4A, e4B] = [await after(A.p), await after(Bp.p)];
    const fB0 = fB && fB[0], fA0 = fA && fA[0];
    // (the actor ends one of two ways, by who is first: waiting at hooked, its sync step fails "the group broke"; or, a slower
    // actor, the relay's answer to its progress before a step says stop (relay/api/bench.mjs, SPEC 37.2) and the page ends the
    // job there with that why and no step of its own failed (extras/bench/bench.js, the Stop before a step). Either way it
    // ran no step past hooked)
    const J4 = k4[0], hk = ((J4 && J4.steps) || []).findIndex(s => s.name === 'hooked');
    const actorOk = !!J4 && hk >= 0 && J4.state === 'failed' && /the group broke/.test(String(J4.why || '')) && !((J4.result && J4.result.steps) || []).some(x => x.i > hk)
      && (fA0 ? fA0.i <= hk && /the group broke/.test(String(fA0.err || '')) : true);
    ok(hid && r4.code !== 0 && !!V4 && /ended failed/.test(String(V4.broken || '')) && !!fB0 && (stepOf(k4[1], fB0).args || {}).do === 'hook' && /no reloadTest/.test(String(fB0.err || ''))
      && actorOk && !ord4.length && !l4A.length && !l4B.length && !!gone4 && clean(e4A, hA) && clean(e4B, hB),
      'a member without the test hook: its hook step fails, the group breaks at hooked, no order is pressed and no order line on either page, nothing left ('
      + JSON.stringify({ code: r4.code, broken: V4 && V4.broken, seer: fB0 && [fB0.i + 1, String(fB0.err || '').slice(0, 120)], actor: J4 && { state: J4.state, why: String(J4.why || '').slice(0, 120), ran: ((J4.result && J4.result.steps) || []).length, failed: fA0 && [fA0.i + 1, stepOf(J4, fA0).name, String(fA0.err || '').slice(0, 120)] }, orders: ord4.length, l4A, l4B, gone4: !!gone4, e4A, e4B }).slice(0, 900) + ')');
    await A.ctx.close(); await Bp.ctx.close();
  } finally {
    if (RR.exitCode === null) RR.kill();
  }
}
// ------------------------------------------------------------ step 1c (SPEC 34): the short run after a new shell, the long run only
// when the headset is quiet, one part at a time, the cloud first, once a shell; a newer shell's short run first; a lost job.
// node tools/bench/test.mjs --only short runs this alone: a relay of its own, a page (no session) whose plans are stand-ins
// (after.json: a report and a second's wait; benchplan=longtest: a page part and five opens of hello, so two parts of four
// stories), the waits shortened (idle 1 s, the long run's quiet 10 s). Then (the fix round): the real after.json's cut; a switch
// off and on during a result's post; a held headset's quiet; a cancelled part; a fault, no answer and a reload; a changed
// plan; benchplan none and after
async function shortRound() {
  const ND = fs.mkdtempSync(path.join(os.tmpdir(), 'bench-notes-'));
  notesDirs.push(ND);
  const RS = await relay(['--bench', '--token', PASS, '--notes', ND]);
  const RB = `http://127.0.0.1:${RS.port}`, so = { relay: RB, timeout: 120 };
  const api = (p, b) => fetch(RB + p, { method: b ? 'POST' : 'GET', headers: { Authorization: 'Bearer ' + PASS, ...(b ? { 'Content-Type': 'application/json' } : {}) }, body: b ? JSON.stringify(b) : undefined }).then(x => x.json());
  const SHORTP = { v: 1, label: 'short test', need: 'page', limit: 120, steps: [{ cmd: 'report' }, { cmd: 'wait', sec: 1 }] };
  const hello = [{ cmd: 'open', story: 'hello', soft: true }, { cmd: 'wait', sec: 1, soft: true }];
  const LONGP = { v: 1, label: 'long test', need: 'page', limit: 300, page: [{ cmd: 'report' }], steps: [{ cmd: 'report' }, ...hello, ...hello, ...hello, ...hello, ...hello] };
  const QUIET = 10000;
  const ctx = await browser.newContext({ viewport: { width: 640, height: 400 }, serviceWorkers: 'block' });
  // (what this page ran before: another shell)
  await ctx.addInitScript(([origin, pass]) => { try { for (const k of ['collabAutoAll', 'collabAutoWelcome', 'tutorialHold', 'runAuto']) localStorage.setItem(k, 'off'); localStorage.setItem('collabAskDefault', 'walk'); localStorage.setItem('collabMenus', 'full'); localStorage.setItem('devSeen', 'networks-v999'); localStorage.setItem('relayTokens', JSON.stringify({ [origin]: pass })); if (!localStorage.getItem('benchSig')) localStorage.setItem('benchSig', JSON.stringify({ shell: 'old', pk: 'x' })); } catch (e) { /* blocked */ } }, [RB, PASS]);
  await ctx.route('**/bench/plans/after.json*', route => route.fulfill({ json: SHORTP }));
  await ctx.route('**/bench/plans/longtest.json*', route => route.fulfill({ json: LONGP }));
  const sp = await ctx.newPage();
  sp.on('pageerror', e => errors.push('short: page error: ' + (e.stack || e.message).slice(0, 300)));
  sp.on('console', m => { if (m.type() === 'error' && !/404|Failed to load resource/.test(m.text())) errors.push('short: console.error: ' + m.text().slice(0, 300)); });
  await sp.goto(`${RB}/index.html#dev=on&bench=on&benchplan=longtest`);
  const fast = () => sp.waitForFunction(() => typeof HOST !== 'undefined' && HOST.bench && HOST.bench.test, null, { timeout: 60000 }).then(() => sp.evaluate(q => HOST.bench.test({ idle: 1000, long: q, ask: 2 }), QUIET));
  await fast();
  const hs = await sp.evaluate(() => HOST.bench.state().hs);
  // 0. the real bench/plans/after.json, cut as the page cuts an automatic plan: six jobs, each at most four opens and 20 pictures
  const AFTER = JSON.parse(fs.readFileSync(path.join(ROOT, 'bench', 'plans', 'after.json'), 'utf8'));
  const cut = await sp.evaluate(st => HOST.bench.split(st, true), AFTER.steps);
  let cutAt = 0;
  const cutParts = cut.map(n => { const p = AFTER.steps.slice(cutAt, cutAt + n); cutAt += n; return p; });
  ok(cut.length === 6 && cutAt === AFTER.steps.length && cutParts.every(p => p.filter(x => x.cmd === 'open').length <= 4 && p.filter(x => x.cmd === 'pic').length <= 20) && AFTER.steps.filter(x => x.cmd === 'open').length === 24,
    'bench/plans/after.json cut as the page cuts it: six jobs of at most four opens (' + JSON.stringify(cutParts.map(p => p.filter(x => x.cmd === 'open').length)) + ')');
  // 0b. the stories a plan's others are put in for (SPEC 49): on this page HOST.bench.stories() (HOST.stories() less the
  // refused, once the package index is read whole), in the cloud tools/stories.mjs's listedKeys: the same, in the same order,
  // for this tree, so the page and bench.mjs run put the same steps in (the same withOthers: tools/bench/test-tool.mjs)
  const pageKeys = await sp.evaluate(() => HOST.bench.stories()), cloudKeys = storiesOf(ROOT).listedKeys;
  ok(Array.isArray(pageKeys) && pageKeys.length > 20 && JSON.stringify(pageKeys) === JSON.stringify(cloudKeys),
    'a plan\'s others: the page\'s stories are the cloud\'s, in order (' + (JSON.stringify(pageKeys) === JSON.stringify(cloudKeys) ? (pageKeys || []).length + ' stories' : 'page ' + JSON.stringify(pageKeys) + ', cloud ' + JSON.stringify(cloudKeys)) + ')');
  // (every job of this headset as the relay lists it, polled; seen: the most of the long run's parts queued or running at once)
  const rows = async () => (await api('/api/bench/jobs?limit=200')).jobs.filter(r => r.hs === hs);
  let most = 0;
  const watch = async (fn, sec, every = 250) => { for (let i = 0; i < sec * 1000 / every; i++) { const L = await rows(); most = Math.max(most, L.filter(r => /^long test/.test(r.label) && (r.state === 'queued' || r.state === 'running')).length); const v = fn(L); if (v) return v; await sleep(every); } return null; };
  const rec = id => api('/api/bench/jobs/' + id);
  // 1. a new shell: the short run, not the long one
  const s1 = await watch(L => L.find(r => r.label === 'short test'), 60);
  const at1 = await rows();
  ok(s1 && s1.from === 'auto' && !at1.some(r => /^long test/.test(r.label)) && /^update: shell \d+$/.test((await rec(s1.id)).asked), 'a new shell: the short run (after.json) is posted, not the long plan (' + JSON.stringify(at1.map(r => r.label)) + ')');
  const s1e = await watch(L => L.find(r => r.id === s1.id && r.state === 'done'), 60);
  const lw = await sp.evaluate(() => HOST.bench.state().long);
  ok(s1e && lw && lw.k === 0 && !lw.done && lw.plan === 'longtest', 'the short run done; the long run armed, waiting (' + JSON.stringify(lw) + ')');
  // 2. the long run after the quiet: its page part first, then its parts one at a time
  const p0 = await watch(L => L.find(r => r.label === 'long test (page part)'), 60);
  const r0 = p0 ? await rec(p0.id) : {};
  ok(p0 && r0.need === 'page' && r0.at - (await rec(s1.id)).ended >= QUIET - 1500 && /^idle: the long run after shell \d+$/.test(r0.asked), 'after the short run and ' + QUIET / 1000 + ' s quiet: the long run\'s page part (' + (p0 ? Math.round((r0.at - (await rec(s1.id)).ended) / 100) / 10 + ' s after, ' + r0.asked : 'none') + ')');
  const p1 = await watch(L => L.find(r => r.label === 'long test (1 of 2)' && r.state === 'running'), 90, 100);
  const r1a = p1 ? await rec(p1.id) : {}, r0e = p0 ? await rec(p0.id) : {};
  ok(p1 && r0e.state === 'done' && r1a.at >= r0e.ended, 'its first part posted only after the page part ended (' + (p1 ? (r1a.at - r0e.ended) + ' ms after' : 'none') + ')');
  // 3. a cloud job sent while part 1 runs goes before part 2, and the long run waits its quiet again after it
  const cj = await api('/api/bench/jobs', { need: 'page', hs, label: 'cloud between', steps: [{ cmd: 'wait', sec: 2 }] });
  const ce = await watch(L => L.find(r => r.id === cj.id && r.state === 'done'), 120);
  const p2 = await watch(L => L.find(r => r.label === 'long test (2 of 2)'), 60);
  const rc = await rec(cj.id), r1e = p1 ? await rec(p1.id) : {}, r2 = p2 ? await rec(p2.id) : {};
  ok(ce && p2 && rc.taken >= r1e.ended && r2.at >= rc.ended + QUIET - 1500, 'a cloud job sent during part 1 runs before part 2, which waits ' + QUIET / 1000 + ' s quiet after it (' + JSON.stringify({ cloudAfterPart1: rc.taken - r1e.ended, part2AfterCloud: r2.at - rc.ended }) + ')');
  await watch(L => L.find(r => r.id === (p2 && p2.id) && r.state !== 'queued' && r.state !== 'running'), 90);
  ok(most === 1, 'never more than one part of the long run queued or running at once (' + most + ')');
  // 4. at most once a shell: nothing more after another quiet, nor after a reload
  await sleep(QUIET + 4000);
  const longs = (await rows()).filter(r => /^long test/.test(r.label));
  const ld = await sp.evaluate(() => ({ s: HOST.bench.state().long, kept: JSON.parse(localStorage.getItem('benchLong') || 'null') }));
  ok(longs.length === 3 && ld.s && ld.s.done && ld.kept.k === 3 && ld.kept.of === 3, 'the long run posted once: three parts, done, nothing after another quiet (' + JSON.stringify({ n: longs.length, long: ld.s }) + ')');
  await sp.reload();
  await fast();
  await sleep(QUIET + 4000);
  ok((await rows()).filter(r => r.from === 'auto').length === 4, 'after a reload, the same shell: nothing posted again (' + (await rows()).filter(r => r.from === 'auto').length + ' automatic jobs)');
  // 5. a newer shell supersedes a long run's queued part: cancelled, the new shell's short run first, its long run after its own quiet
  await sp.evaluate(() => { const s = JSON.parse(localStorage.getItem('benchSig')); s.shell = 'old2'; localStorage.setItem('benchSig', JSON.stringify(s)); });
  const s2 = await watch(L => L.find(r => r.label === 'short test' && r.id !== s1.id && r.state === 'done'), 60);
  // (the page's asks held: what it posts next stays queued)
  let held = true;
  await ctx.route('**/api/bench/next*', async route => { if (!held) return route.fallback(); await sleep(1500); await route.fulfill({ status: 204, headers: { 'Cache-Control': 'no-store' }, body: '' }).catch(() => {}); });
  const q0 = await watch(L => L.find(r => r.label === 'long test (page part)' && r.state === 'queued'), 60);
  await sp.evaluate(() => { const s = JSON.parse(localStorage.getItem('benchSig')); s.shell = 'old3'; localStorage.setItem('benchSig', JSON.stringify(s)); });
  const s3 = await watch(L => L.find(r => r.label === 'short test' && r.id !== s1.id && r.id !== (s2 && s2.id)), 60);
  const q0r = q0 ? await rec(q0.id) : {}, s3r = s3 ? await rec(s3.id) : {};
  const lk = await sp.evaluate(() => JSON.parse(localStorage.getItem('benchLong') || 'null'));
  ok(s2 && q0 && s3 && q0r.state === 'cancelled' && s3r.at >= q0r.ended && lk && lk.k === 0 && !lk.done, 'a newer shell: the long run\'s queued part cancelled, the new short run posted, the long run armed afresh (' + JSON.stringify({ part: q0r.state, long: lk }) + ')');
  held = false;
  await ctx.unroute('**/api/bench/next*');
  const s3e = await watch(L => L.find(r => r.id === (s3 && s3.id) && r.state === 'done'), 60);
  const q1 = await watch(L => L.find(r => r.label === 'long test (page part)' && r.id !== (p0 && p0.id) && r.id !== (q0 && q0.id)), 60);
  const q1r = q1 ? await rec(q1.id) : {};
  ok(s3e && q1 && q1r.at >= (await rec(s3.id)).ended + QUIET - 1500, 'the new shell\'s long run waits its own quiet after its short run (' + (q1 ? Math.round((q1r.at - (await rec(s3.id)).ended) / 100) / 10 + ' s' : 'none') + ')');
  await sp.evaluate(() => localStorage.setItem('benchLong', JSON.stringify({ shell: 'none' })));   // (the rest of this round without it)
  for (const r of await rows()) if (r.from === 'auto' && (r.state === 'queued' || r.state === 'running')) await api('/api/bench/jobs/' + r.id + '/cancel', {});
  // 6. a job the page ran whose result never reached the relay (a relay restart): failed as lost as the page asks again
  const lj = await api('/api/bench/jobs', { need: 'page', hs, label: 'lost test', steps: [{ cmd: 'report' }, { cmd: 'wait', sec: 1 }] });
  await ctx.route('**/api/bench/jobs/*/result', route => (route.request().url().includes(lj.id) ? route.abort() : route.fallback()));
  const lr = await watch(L => L.find(r => r.id === lj.id && r.state !== 'queued' && r.state !== 'running'), 90);
  await ctx.unroute('**/api/bench/jobs/*/result');
  const lrr = await rec(lj.id);
  ok(lr && lrr.state === 'failed' && lrr.lost === true && /^lost: the headset dropped it/.test(lrr.why) && lrr.ended - (lrr.progress ? lrr.progress.at : lrr.taken) < 20000, 'a job whose result was lost: failed as lost as the page asked again (' + JSON.stringify({ state: lrr.state, why: lrr.why, after: lrr.ended - lrr.taken }) + ')');
  let r = bench(['show', lj.id], so);
  ok(/State: \*\*lost\*\* \(lost: the headset dropped it/.test(r.out) && /- Lost at step \d+ of 2/.test(r.out), 'show prints it as lost, at the step it had reached (' + (r.out.split('\n').find(l => /State:/.test(l)) || r.err.slice(-200)) + ')');
  r = bench(['jobs'], so);
  ok(r.out.split('\n').some(l => l.includes(lj.id) && /\| lost \|/.test(l)), 'jobs lists it as lost');
  ok(/bench job \S+ lost \d+/.test(RS.out), 'the relay\'s log says lost');
  // 7. bench mode switched off and on while a job's result is on its way (SPEC 34.3, B.ending): no ask meanwhile, so the job
  // ends done, never taken for lost (the relay would take the loss back on the result: its log says so, and must not here)
  const asks = [];
  await ctx.route('**/api/bench/next*', route => { asks.push(Date.now()); return route.fallback(); });
  const ej = await api('/api/bench/jobs', { need: 'page', hs, label: 'ending test', steps: [{ cmd: 'wait', sec: 1 }] });
  let rs0 = 0, rs1 = 0;
  await ctx.route('**/api/bench/jobs/*/result', async route => {
    if (!route.request().url().includes(ej.id)) return route.fallback();
    rs0 = Date.now();
    await sp.evaluate(() => { HOST.bench.set(false); HOST.bench.set(true); }).catch(() => {});
    await sleep(4000);
    rs1 = Date.now();
    return route.fallback();
  });
  const ee = await watch(L => rs1 && L.find(r => r.id === ej.id && r.state !== 'queued' && r.state !== 'running'), 60);   // (read once the result was let through)
  await ctx.unroute('**/api/bench/jobs/*/result');
  for (let i = 0; i < 60 && !asks.some(t => t >= rs1); i++) await sleep(250);   // (the new loop asks again once the result is in)
  const eer = await rec(ej.id), during = asks.filter(t => t > rs0 && t < rs1).length, after7 = asks.filter(t => t >= rs1).length;
  await ctx.unroute('**/api/bench/next*');
  ok(ee && rs0 && eer.state === 'done' && !eer.lost && during === 0 && after7 > 0 && !RS.out.includes('bench job ' + ej.id + ' lost'),
    'bench mode off and on while a result is posted: no ask until it is in, the job done, not lost (' + JSON.stringify({ state: eer.state, asksDuring: during, asksAfter: after7 }) + ')');
  // (the page's asks held while hold is set: what it posts stays queued)
  let hold = false;
  const holdAsks = async route => { if (!hold) return route.fallback(); await sleep(1500); await route.fulfill({ status: 204, headers: { 'Cache-Control': 'no-store' }, body: '' }).catch(() => {}); };
  const newShell = n => sp.evaluate(v => { const s = JSON.parse(localStorage.getItem('benchSig')); s.shell = v; localStorage.setItem('benchSig', JSON.stringify(s)); }, n);
  const longNow = () => sp.evaluate(() => HOST.bench.state().long);
  const longOf = t => rows().then(L => L.filter(r => /^long test/.test(r.label) && r.at >= t));
  // 8. a held headset (here the performance run, stood in for) is no quiet: the long run waits its quiet after the hold, not
  // from the short run's end
  const t8 = Date.now();
  await newShell('old4');
  const s8 = await watch(L => L.find(r => r.label === 'short test' && r.at >= t8 && r.state === 'done'), 60);
  await sp.evaluate(() => { window.__prOn = HOST.perfRun.on; HOST.perfRun.on = () => true; });
  await sleep(QUIET + 3000);
  const h8 = await sp.evaluate(() => HOST.bench.state().phase + ': ' + HOST.bench.state().why);
  hold = true;
  await ctx.route('**/api/bench/next*', holdAsks);
  await sp.evaluate(() => { HOST.perfRun.on = window.__prOn; });
  let tOn = 0;
  for (let i = 0; i < 100 && !tOn; i++) { if ((await sp.evaluate(() => HOST.bench.state().phase)) !== 'held') tOn = Date.now(); else await sleep(100); }
  const q8 = await watch(L => L.find(r => r.label === 'long test (page part)' && r.at >= t8), 40);
  const q8r = q8 ? await rec(q8.id) : {};
  ok(s8 && h8 === 'held: the performance run is on' && tOn && q8 && q8r.at - tOn >= QUIET - 1500, 'held (the performance run) longer than the quiet after the short run: the long run\'s page part only a quiet after the hold (' + JSON.stringify({ held: h8, afterHold: q8 && tOn ? q8r.at - tOn : null }) + ')');
  // 9. a part of the long run the cloud cancels ends the long run for that shell
  if (q8) await api('/api/bench/jobs/' + q8.id + '/cancel', {});
  let d9 = null;
  for (let i = 0; i < 60 && !(d9 && d9.done); i++) { d9 = await longNow(); if (!(d9 && d9.done)) await sleep(250); }
  hold = false;
  await ctx.unroute('**/api/bench/next*');
  await sleep(QUIET + 3000);
  const n9 = (await longOf(t8)).length;
  ok(d9 && d9.done && d9.why === 'part 1 was cancelled' && n9 === 1, 'its part cancelled by the cloud: the long run ends for that shell, nothing more posted (' + JSON.stringify({ long: d9, parts: n9 }) + ')');
  // 10. a fault of the relay (503) puts the part back; one that had no answer counts as posted (skipped); a reload with part 1
  // queued posts it never again, part 2 after it
  let posts = 0;
  await ctx.route('**/api/bench/jobs', route => {
    const q = route.request();
    if (q.method() !== 'POST' || !/^long test/.test((q.postDataJSON() || {}).label || '')) return route.fallback();
    posts++;
    if (posts === 1) return route.fulfill({ status: 503, json: { error: 'test: a fault of the relay' } });
    if (posts === 2) return route.abort();
    return route.fallback();
  });
  const t10 = Date.now();
  await newShell('old5');
  const s10 = await watch(L => L.find(r => r.label === 'short test' && r.at >= t10 && r.state === 'done'), 60);
  hold = true;
  await ctx.route('**/api/bench/next*', holdAsks);
  const p10 = await watch(L => L.find(r => r.label === 'long test (1 of 2)' && r.at >= t10), 60);
  await ctx.unroute('**/api/bench/jobs');
  const k10 = await sp.evaluate(() => JSON.parse(localStorage.getItem('benchLong') || 'null'));
  hold = false;
  await ctx.unroute('**/api/bench/next*');
  await sp.reload();
  await fast();
  const p10b = await watch(L => L.find(r => r.label === 'long test (2 of 2)' && r.at >= t10 && r.state === 'done'), 90);
  await sleep(QUIET + 3000);
  const l10 = await longOf(t10), k10b = await sp.evaluate(() => JSON.parse(localStorage.getItem('benchLong') || 'null'));
  ok(s10 && p10 && p10b && posts === 3 && k10 && k10.k === 2 && k10.id === p10.id && l10.length === 2 && !l10.some(r => /page part/.test(r.label)) && l10.every(r => r.state === 'done') && k10b && k10b.done && k10b.k === 3,
    'a 503 put the page part back, its post with no answer counted it (skipped); part 1, queued over a reload, and part 2 posted once each (' + JSON.stringify({ posts, kBeforeReload: k10 && k10.k, parts: l10.map(r => r.label + ': ' + r.state), long: k10b }) + ')');
  // 11. the long plan changed between parts (a push of tools or docs, the same shell): the long run ends, nothing skipped or repeated
  const LONGP2 = Object.assign({}, LONGP, { steps: [...LONGP.steps, ...hello] });
  const t11 = Date.now();
  await newShell('old6');
  const s11 = await watch(L => L.find(r => r.label === 'short test' && r.at >= t11 && r.state === 'done'), 60);
  hold = true;
  await ctx.route('**/api/bench/next*', holdAsks);
  const q11 = await watch(L => L.find(r => r.label === 'long test (page part)' && r.at >= t11), 40);
  await ctx.unroute('**/bench/plans/longtest.json*');
  await ctx.route('**/bench/plans/longtest.json*', route => route.fulfill({ json: LONGP2 }));
  hold = false;
  await ctx.unroute('**/api/bench/next*');
  let d11 = null;
  for (let i = 0; i < 120 && !(d11 && d11.done); i++) { d11 = await longNow(); if (!(d11 && d11.done)) await sleep(250); }
  await sleep(3000);
  const l11 = await longOf(t11);
  ok(s11 && q11 && d11 && d11.done && /^the plan longtest changed after part 1$/.test(d11.why) && l11.length === 1, 'the long plan changed after its page part: the long run ends saying so, no other part posted (' + JSON.stringify({ long: d11, parts: l11.map(r => r.label) }) + ')');
  // 12. benchplan none: nothing posted after a new shell; benchplan after: the short run, no long run
  const t12 = Date.now();
  await sp.evaluate(() => localStorage.setItem('benchPlan', 'none'));
  await newShell('old7');
  await sp.goto(`${RB}/index.html#dev=on&bench=on&benchplan=none`);
  await sp.reload();
  await fast();
  await sleep(QUIET + 4000);
  const n12 = (await rows()).filter(r => r.from === 'auto' && r.at >= t12).length;
  ok(n12 === 0 && !(await longNow()), 'benchplan none: a new shell posts nothing (' + n12 + ')');
  await sp.evaluate(() => localStorage.setItem('benchPlan', 'after'));
  await sp.goto(`${RB}/index.html#dev=on&bench=on&benchplan=after`);
  await sp.reload();
  await fast();
  const s12 = await watch(L => L.find(r => r.label === 'short test' && r.at >= t12 && r.state === 'done'), 60);
  await sleep(QUIET + 4000);
  const a12 = (await rows()).filter(r => r.from === 'auto' && r.at >= t12);
  ok(s12 && a12.length === 1 && !(await longNow()), 'benchplan after: the short run only, no long run (' + JSON.stringify(a12.map(r => r.label)) + ')');
  await ctx.close();
}
// ------------------------------------------------------------ the automatic plan after an update (v238, v240; SPEC 34: a new shell's
// cut tried on after.json): on the main relay. node tools/bench/test.mjs --only auto runs these alone
async function autoSections() {
  let r, j;
  // ------------------------------------------------------------ v238: the automatic plan cut at 20 pictures; a newer shell served
  {
    const fake = { v: 1, label: 'split test', need: 'xr', steps: [{ cmd: 'open', story: 'airports' }, ...Array(12).fill({ cmd: 'pic' }), { cmd: 'open', story: 'cdk5' }, ...Array(12).fill({ cmd: 'pic' })] };
    const ctx = await browser.newContext({ viewport: { width: 640, height: 400 }, serviceWorkers: 'block' });
      await ctx.addInitScript(([origin, pass]) => { try { for (const k of ['collabAutoAll', 'collabAutoWelcome', 'tutorialHold', 'runAuto']) localStorage.setItem(k, 'off'); localStorage.setItem('collabAskDefault', 'walk'); localStorage.setItem('collabMenus', 'full'); localStorage.setItem('devSeen', 'networks-v999'); localStorage.setItem('relayTokens', JSON.stringify({ [origin]: pass })); if (!localStorage.getItem('benchSig')) localStorage.setItem('benchSig', JSON.stringify({ shell: 'old', pk: 'x' })); } catch (e) { /* blocked */ } }, [BASE, PASS]);
    await ctx.route('**/bench/plans/splittest.json*', route => route.fulfill({ json: fake }));
    // (SPEC 34: a new shell posts the short run, after.json, whatever benchPlan names: the cut is tried on it)
    await ctx.route('**/bench/plans/after.json*', route => route.fulfill({ json: fake }));
    // (the site serves a shell this page does not run: version.json answered with another id)
    await ctx.route('**/version.json*', async route => { const res = await route.fetch(); const b = await res.json(); b.shell = { n: 999, id: 'ffffffffffffffff' }; b.version = 'networks-v999'; await route.fulfill({ response: res, json: b }); });
    const ap = await ctx.newPage();
    ap.on('pageerror', e => errors.push('auto: page error: ' + (e.stack || e.message).slice(0, 300)));
    let loads = 0;
    ap.on('load', () => { loads++; });
    await ap.goto(`${BASE}/index.html#dev=on&bench=on&benchplan=splittest`);
    let jl = [];
    for (let i = 0; i < 90 && jl.length < 2; i++) { await sleep(1000); const x = bench(['jobs', '--state', 'queued']); jl = x.out.split('\n').filter(l => /split test \(\d of \d\)/.test(l)); }
    ok(jl.length === 2 && jl.some(l => /\(1 of 2\)/.test(l)) && jl.some(l => /\(2 of 2\)/.test(l)), 'the automatic plan after an update with 24 pictures: posted as two jobs, cut before an open (' + jl.length + ')');
    const ahs = await ap.evaluate(() => HOST.bench.state().hs).catch(() => '');
    let sr = '';
    for (let i = 0; i < 30 && !/the site serves networks-v999/.test(sr); i++) { await sleep(1000); sr = (bench(['status']).out.split('\n').find(l => l.includes(ahs)) || ''); }
    ok(/networks-v\d+ \(the site serves networks-v999: not reloaded yet\)/.test(sr) && loads >= 2, 'a page whose site serves a newer shell reloads (' + loads + ' loads) and status names both releases (' + sr.trim() + ')');
    for (const l of jl) { const id = (l.match(/\d{8}-\d{6}-[a-z0-9]{4}/) || [])[0]; if (id) bench(['cancel', id]); }
    await ctx.close();
  }

  // ------------------------------------------------------------ v240: after a change to packages only the short plan; one
  // automatic plan at a time; none while a cloud job waits; a fingerprint expected; a job handed back on a stale shell
  {
    const api = (p, b) => fetch(BASE + p, { method: b ? 'POST' : 'GET', headers: { Authorization: 'Bearer ' + PASS, ...(b ? { 'Content-Type': 'application/json' } : {}) }, body: b ? JSON.stringify(b) : undefined }).then(x => x.json());
    const IDX = JSON.parse(fs.readFileSync(path.join(ROOT, 'packages', 'index.json'), 'utf8')), FPS = {};
    for (const p of IDX.packages) if (p.list !== 'hidden') FPS[p.key] = p.fp;
    // (the signature's shell: the shell's id and, since the developer tools as folders (plan row MR, row 10), the listed
    // extras' fingerprints, HOST.extras.fps(): those not refused here, by the index's order)
    const VJ = JSON.parse(fs.readFileSync(path.join(ROOT, 'version.json'), 'utf8')), XI = (() => { try { return JSON.parse(fs.readFileSync(path.join(ROOT, 'extras', 'index.json'), 'utf8')).extras || []; } catch (e) { return []; } })();
    const XF = Object.fromEntries(XI.filter(m => m && m.api <= 1 && !(Number.isInteger(m.needs) && m.needs > VJ.shell.n)).map(m => [m.key, m.fp]));
    const SHELL = VJ.shell.id + (Object.keys(XF).length ? ' x' + fingerprint(JSON.stringify(XF)) : '');
    const DEV = JSON.parse(fs.readFileSync(path.join(ROOT, 'bench', 'plans', 'dev.json'), 'utf8'));
    const devGroup = k => { const i = DEV.steps.findIndex(s => s.cmd === 'open' && s.story === k), j = DEV.steps.findIndex((s, n) => n > i && s.cmd === 'open'); return DEV.steps.slice(i, j < 0 ? undefined : j); };
    const ctx = await browser.newContext({ viewport: { width: 640, height: 400 }, serviceWorkers: 'block' });
      // (what this page ran before: the same shell, crowds at another fingerprint)
    await ctx.addInitScript(([origin, pass, sig]) => { try { for (const k of ['collabAutoAll', 'collabAutoWelcome', 'tutorialHold', 'runAuto']) localStorage.setItem(k, 'off'); localStorage.setItem('collabAskDefault', 'walk'); localStorage.setItem('collabMenus', 'full'); localStorage.setItem('devSeen', 'networks-v999'); localStorage.setItem('relayTokens', JSON.stringify({ [origin]: pass })); if (!localStorage.getItem('benchSig')) localStorage.setItem('benchSig', sig); } catch (e) { /* blocked */ } },
      [BASE, PASS, JSON.stringify({ shell: SHELL, pk: 'x', fps: Object.assign({}, FPS, { crowds: '0000000000000000' }) })]);
    let v999 = false;
    await ctx.route('**/version.json*', async route => { try { const res = await route.fetch(); const b = await res.json(); if (v999) { b.shell = { n: 999, id: 'ffffffffffffffff' }; b.version = 'networks-v999'; } await route.fulfill({ response: res, json: b }); } catch (e) { /* the page or context went meanwhile */ } });
    const vp = await ctx.newPage();
    vp.on('pageerror', e => errors.push('v240: page error: ' + (e.stack || e.message).slice(0, 300)));
    let loads = 0;
    vp.on('load', () => { loads++; });
    await vp.goto(`${BASE}/index.html#dev=on&bench=on&benchplan=dev`);
    await vp.waitForFunction(() => typeof HOST !== 'undefined' && HOST.bench && HOST.bench.test, null, { timeout: 60000 });
    await vp.evaluate(() => HOST.bench.test({ idle: 1000, ask: 2, expect: 3000, expectEvery: 500 }));
    const vhs = await vp.evaluate(() => HOST.bench.state().hs);
    const autos = async () => (await api('/api/bench/jobs?state=queued,running&limit=200')).jobs.filter(r => r.hs === vhs && r.from === 'auto');
    const waitAuto = async (re, sec = 60) => { for (let i = 0; i < sec; i++) { const a = (await autos()).filter(r => re.test(r.label)); if (a.length) return a; await sleep(1000); } return []; };
    let a1 = await waitAuto(/^after an update: crowds$/);
    const r1 = a1.length ? await api('/api/bench/jobs/' + a1[0].id) : { steps: [] };
    const opens1 = r1.steps.filter(s => s.cmd === 'open').map(s => s.story);
    ok(a1.length === 1 && r1.steps[0].cmd === 'report' && opens1.join() === 'crowds' && JSON.stringify(r1.steps.slice(1)) === JSON.stringify(devGroup('crowds')) && r1.asked === 'update: packages crowds' && (await autos()).length === 1,
      'a change to crowds only: the automatic plan is the report and dev.json\'s own crowds steps, labelled after an update: crowds (' + JSON.stringify({ n: a1.length, opens1, why: r1.asked }) + ')');
    // a newer update (cdk5) while it is still queued: it is cancelled and the new plan measures both
    await vp.evaluate(() => { const s = JSON.parse(localStorage.getItem('benchSig')); s.pk = 'y'; s.fps.cdk5 = '0000000000000000'; localStorage.setItem('benchSig', JSON.stringify(s)); });
    const a2 = await waitAuto(/^after an update: cdk5, crowds$/);
    const r2 = a2.length ? await api('/api/bench/jobs/' + a2[0].id) : { steps: [] };
    ok(a2.length === 1 && (await api('/api/bench/jobs/' + a1[0].id)).state === 'cancelled' && (await autos()).length === 1 && r2.steps.filter(s => s.cmd === 'open').map(s => s.story).join() === 'cdk5,crowds',
      'a newer update replaces the automatic plan still queued (cancelled) with one that measures both (' + (a2[0] ? a2[0].label : 'none') + ')');
    // a cloud job queued for this headset that this page can take now: no automatic plan is posted until it has gone, then
    // the newer update folded in. (v246: only such a job holds the plan, as the relay hands them out; this page is in no
    // session, so the job needs a page. The relay hands such a job to the page's next ask at once: the job stays queued only
    // between two asks, so here the page's asks are answered "nothing" by this test, as an empty long poll is, without
    // reaching the relay, until the job has gone; an ask already on its way when the route came is over 4 s on)
    const noJob = async route => { await sleep(1500); await route.fulfill({ status: 204, body: '' }).catch(() => {}); };
    await ctx.route('**/api/bench/next*', noJob);
    await sleep(4000);
    const cj = await api('/api/bench/jobs', { need: 'page', hs: vhs, label: 'cloud waits', steps: [{ cmd: 'report' }] });
    await vp.evaluate(() => { const s = JSON.parse(localStorage.getItem('benchSig')); s.pk = 'z'; s.fps.lbi = '0000000000000000'; localStorage.setItem('benchSig', JSON.stringify(s)); });
    await sleep(8000);
    const held = await autos(), rep = await vp.evaluate(() => HOST.bench.state()), cjNow = await api('/api/bench/jobs/' + cj.id);
    ok(held.length === 1 && held[0].id === a2[0].id && cjNow.state === 'queued' && rep.auto && rep.auto.err === 'waits for the cloud\'s jobs',
      'while a cloud job is queued for the headset no automatic plan is posted or replaced (' + held.map(r => r.label).join('; ') + ', the cloud job ' + cjNow.state + ', ' + JSON.stringify(rep.auto || null) + ')');
    await api('/api/bench/jobs/' + cj.id + '/cancel', {});
    await ctx.unroute('**/api/bench/next*', noJob);
    const a3 = await waitAuto(/^after an update: lbi, cdk5, crowds$/);
    ok(a3.length === 1 && (await autos()).length === 1, 'once the cloud job has gone the newer update is posted, the one it replaced folded in (' + (a3[0] ? a3[0].label : (await autos()).map(r => r.label).join('; ')) + ')');
    // (v246) a cloud job queued for a session this page is not in (need xr, no session here) holds nothing: the relay never
    // hands it to this page, so the plan would wait for ever; a newer update replaces the plan still queued as before
    const cx = await api('/api/bench/jobs', { need: 'xr', hs: vhs, label: 'cloud waits for a session', steps: [{ cmd: 'report' }] });
    await vp.evaluate(() => { const s = JSON.parse(localStorage.getItem('benchSig')); s.pk = 'w'; s.fps.pet = '0000000000000000'; localStorage.setItem('benchSig', JSON.stringify(s)); });
    const a4 = await waitAuto(/^after an update: pet, lbi, cdk5, crowds$/);
    const cxNow = await api('/api/bench/jobs/' + cx.id);
    ok(a4.length === 1 && (await autos()).length === 1 && !!a3[0] && (await api('/api/bench/jobs/' + a3[0].id)).state === 'cancelled' && cxNow.state === 'queued',
      'a cloud job queued for a session this page is not in holds no automatic plan (v246): the newer update posted beside it (' + (a4[0] ? a4[0].label : (await autos()).map(r => r.label).join('; ')) + ', the cloud job ' + cxNow.state + ')');
    await api('/api/bench/jobs/' + cx.id + '/cancel', {});
    for (const r of await autos()) await api('/api/bench/jobs/' + r.id + '/cancel', {});
    // (benchAsync from here: this page's version.json is answered by a route of this process)
    // a fingerprint the job expects that the site does not serve: the page waits (here 3 s), then fails the open saying both
    r = await benchAsync(['send', 'open', 'story=airports', '--need', 'page', '--hs', vhs, '--fp', 'airports=deadbeef', '--json'], { timeout: 300 });
    j = r.code === 1 ? jobOf(r) : {};
    const e1 = j.result && j.result.steps[0] ? j.result.steps[0].err : '';
    ok(r.code === 1 && e1 === `the site serves airports ${FPS.airports.slice(0, 8)}, the job expects deadbeef (not deployed yet? --any-fp runs on what the site serves)`, 'an expected fingerprint the site does not serve: the open fails saying both (' + (e1 || whyNot(r, j)) + ')');
    r = await benchAsync(['send', 'open', 'story=airports', '--need', 'page', '--hs', vhs, '--json'], { timeout: 300 });
    j = r.code === 0 ? jobOf(r) : {};
    const o1 = j.result && j.result.steps[0] ? j.result.steps[0].out : {};
    ok(r.code === 0 && j.expect && j.expect.airports === FPS.airports && o1.fp === FPS.airports.slice(0, 8), 'send open: the checkout\'s fingerprint expected, and the open names the one it loaded (' + JSON.stringify({ expect: j.expect, fp: o1.fp }) + ')');
    r = bench(['show', j.id || 'none']);
    ok(r.code === 0 && r.out.includes('| open | yes |') && r.out.includes('airports ' + FPS.airports.slice(0, 8) + ':'), 'show prints the fingerprint in the open row');
    // the site serves a newer shell than the page runs: a job it takes is handed back while it reloads, then runs saying so
    v999 = true;
    const l0 = loads;
    r = await benchAsync(['send', 'report', '--need', 'page', '--hs', vhs, '--json'], { timeout: 300 });
    j = r.code === 0 ? jobOf(r) : {};
    ok(r.code === 0 && loads > l0 && /^stale shell: runs networks-v\d+, the site serves networks-v999$/.test(j.result && j.result.stale) && /bench job \S+ handed back by [a-z0-9]{8}/.test(R.out),
      'a newer shell served: the job handed back, the page reloaded, the job run with its stale line (' + JSON.stringify({ loads: loads - l0, stale: j.result && j.result.stale, err: r.code ? whyNot(r, j) : '' }) + ')');
    r = bench(['show', j.id || 'none']);
    ok(/\*\*stale shell: runs networks-v\d+, the site serves networks-v999\*\*/.test(r.out), 'show prints the stale line');
    await ctx.close();
  }
}
// ---- the ghost hands (SPEC 35): while a job runs the real sources' groups hidden each frame (no ray, tip, dot or hover),
// their presses counted, not stopped; the report names the inputs; after the job three.js shows the groups again. On a
// page in a session with a story open (the main section's, after the probes; --only ghost: a page of its own, airports)
async function ghostChecks(P, hs) {
  const ghPlan = path.join(SHOTS, 'test-ghost.json');
  fs.writeFileSync(ghPlan, JSON.stringify({ v: 1, label: 'ghost hands', need: 'xr', steps: [{ cmd: 'report' }, { cmd: 'wait', sec: 3 }] }));
  const ghId = bench(['run', ghPlan, '--hs', hs, '--no-wait']).out.trim();
  await P.waitForFunction(() => { const s = HOST.bench.state(); return s.job && s.job.step === 1; }, null, { timeout: 30000 });
  const ghMid = await P.evaluate(async () => {
    await new Promise(r => setTimeout(r, 400));
    const x = HOST.renderer.xr, S = HOST.session;
    const ev = (t, i) => { const e = new Event(t); e.inputSource = S.inputSources[i]; e.frame = window.__fp.frame(); S.dispatchEvent(e); };
    for (const [t, i] of [['selectstart', 0], ['selectend', 0], ['selectstart', 1], ['selectend', 1], ['squeezestart', 1], ['squeezeend', 1]]) ev(t, i);
    await new Promise(r => setTimeout(r, 300));
    return { vis: [x.getController(0).visible, x.getController(1).visible], dots: HOST.cur.peek('[XR.ctrls[0].dot.visible, XR.ctrls[1].dot.visible, !!XR.ctrls[0].hover, !!XR.ctrls[1].hover]') };
  });
  await P.waitForFunction(() => !HOST.bench.state().job, null, { timeout: 60000 });
  await P.evaluate(() => new Promise(r => setTimeout(r, 400)));
  const ghAfter = await P.evaluate(() => [HOST.renderer.xr.getController(0).visible, HOST.renderer.xr.getController(1).visible]);
  const ghRec = recOf(ghId) || {}, ghRes = ghRec.result || {}, ghIn = (ghRes.report && ghRes.report.inputs) || null, ghStep = ghRes.steps && ghRes.steps[0] && ghRes.steps[0].out;
  ok(ghMid.vis.every(v => v === false) && ghMid.dots.every(v => v === false) && ghAfter.every(v => v === true),
    'a job hides the real sources\' groups each frame, no dot or hover, shown again after it (' + JSON.stringify({ mid: ghMid, after: ghAfter }) + ')');
  ok(ghRes.presses && ghRes.presses.select === 2 && ghRes.presses.squeeze === 1, 'the real sources\' presses during the job counted: select 2, squeeze 1 (' + JSON.stringify(ghRes.presses || ghRec.why || null) + ')');
  ok(ghIn && ghIn.controllers === 2 && ghIn.hands === 0 && /^0 hands, 2 controllers$/.test(ghIn.line) && ghStep && ghStep.inputs && ghStep.inputs.line === ghIn.line && /Inputs: 0 hands, 2 controllers; real presses 3 \(select 2, squeeze 1\)/.test(bench(['show', ghId]).out),
    'the job\'s report and its report step name the inputs, show says them and the presses (' + JSON.stringify({ ghIn, step: ghStep && ghStep.inputs }) + ')');
}
// ------------------------------------------------------------ the adb helper asking as adb (v238, v251)
// node tools/bench/test.mjs --only adb runs this alone (the main test's relay, a page of its own there; the whole test runs it
// on its headset's page). A helper that has not read the page's id asks as adb; with one page listed the relay puts it
// beside that page, (as adb) in status's row, but only a page of the helper's own kind (v251: a Quest's helper never beside
// a phone's or a desktop's page). The pretend headset is headless Chromium, whose report says desktop (perfrun.js's device,
// from the browser's own user agent): there the helper is listed asking as adb and put beside no page. The page of the
// helper's kind is a hello posted as a Quest's page posts it (its report's device headset), on a relay of its own, so that
// it is the only page listed there
async function adbRows(hs) {
  const H = { Authorization: 'Bearer ' + PASS };
  const rowOf = (out, id) => out.split('\n').find(l => l.includes(id)) || '';
  // (the page's first hello may go before perfrun.js, which names the device, has loaded: a report naming none is an older
  // page's, beside which any helper goes; the page says hello again within a minute)
  let sa = bench(['status']), row = rowOf(sa.out, hs);
  for (let i = 0; i < 75 && !/\| desktop \|/.test(row); i++) { await sleep(1000); sa = bench(['status']); row = rowOf(sa.out, hs); }
  await fetch(BASE + '/api/bench/next?role=adb&wait=0', { headers: H });
  sa = bench(['status']); row = rowOf(sa.out, hs);
  ok(sa.code === 0 && /\| desktop \|/.test(row) && /\| - \| (?:-|shell|[0-9a-f]{8}) \|$/.test(row.trim()) && /asking as adb \(it has not read the page's id\) \(quest\)/.test(sa.out),
    'status: a helper asking as adb is listed so, and put beside no desktop page (v251) (' + row.trim() + ')');
  const ND = fs.mkdtempSync(path.join(os.tmpdir(), 'bench-notes-'));
  notesDirs.push(ND);
  const RA = await relay(['--bench', '--token', PASS, '--notes', ND]), so = { relay: `http://127.0.0.1:${RA.port}` };
  const QHS = 'quest' + crypto.randomBytes(2).toString('hex').slice(0, 3);
  const hi = await fetch(so.relay + '/api/bench/hello', { method: 'POST', headers: { ...H, 'Content-Type': 'application/json' },
    body: JSON.stringify({ hs: QHS, report: { phase: 'enter', device: 'headset', model: 'Quest 3', release: 'networks-v999' } }) });
  await fetch(so.relay + '/api/bench/next?role=adb&kind=phone&wait=0', { headers: H });
  const sp = bench(['status'], so), rp = rowOf(sp.out, QHS);
  ok(hi.status === 200 && sp.code === 0 && /\| - \| (?:-|shell|[0-9a-f]{8}) \|$/.test(rp.trim()) && /asking as adb \(it has not read the page's id\) \(phone\)/.test(sp.out),
    'status: a phone\'s helper asking as adb is put beside no Quest\'s page (v251) (' + rp.trim() + ')');
  await fetch(so.relay + '/api/bench/next?role=adb&wait=0', { headers: H });
  const sq = bench(['status'], so), rq = rowOf(sq.out, QHS);
  ok(sq.code === 0 && /\| headset Quest 3 \|/.test(rq) && /\| \d+ s \(as adb\) \| (?:-|shell|[0-9a-f]{8}) \|$/.test(rq.trim()), 'status: a helper asking as adb is shown beside the one headset listening (' + rq.trim() + ')');
}
async function ghostRound() {
  const G = await page(`${BASE}/index.html#dev=on&bench=on&benchplan=none`, { tag: 'ghost' });
  await waitPhase(G.p, 'enter');
  const hs = (await state(G.p)).hs;
  await G.p.click('#benchEnter');
  await G.p.waitForFunction(() => !!HOST.session && HOST.bench.state().xr === 'ar', null, { timeout: 30000 });
  const r = bench(['send', 'open', 'story=airports', '--hs', hs, '--json'], { timeout: 200 });
  const j = r.code === 0 ? jobOf(r) : {};
  ok(r.code === 0 && j.result.steps[0].out.key === 'airports', 'ghost: airports open in the session (' + (r.code ? whyNot(r, j) : el()) + ')');
  await ghostChecks(G.p, hs);
  await G.ctx.close();
}
// ------------------------------------------------------------ the bench's start, its file in extras/bench/ (the developer
// tools as folders, plan row MR, row 10, step 6): node tools/bench/test.mjs --only start. The bench is one more fetch than
// when it was a shell file (the extras' index, then its file), and a bench headset that cannot load it asks for no job. So
// while bench mode is wanted the page's start keeps the stored bench mode, the bench room's marker and the headset's id,
// says what it waits for and asks again by itself: the index served late, the index answering 404 and then 200, the bench's
// file answering 404 and then 200 and 503 twice, the network gone and back; a page not in bench mode never asks; with a
// service worker, a bench loaded once starts again offline from the cache, and a newer bench the index names is taken over
// the older one the worker holds
async function startRound() {
  const KEEP = 'keep0001', HOUR = () => JSON.stringify({ until: Date.now() + 3600e3 });
  // (a headset that was in bench mode before this load: its id, bench mode kept (no #bench in the address), and, where
  // asked, a bench room's marker as a job's room keep writes it before a reload, SPEC 32.3)
  const seeded = async (tag, o = {}) => {
    const ctx = await browser.newContext({ viewport: { width: 640, height: 400 }, serviceWorkers: o.sw ? 'allow' : 'block' });
    await ctx.addInitScript(([origin, pass, on, mark]) => {
      if (sessionStorage.getItem('seeded')) return;   // (once a tab: a reload finds what the page itself left)
      sessionStorage.setItem('seeded', '1');
      try {
        for (const k of ['collabAutoAll', 'collabAutoWelcome', 'tutorialHold', 'runAuto']) localStorage.setItem(k, 'off');
        localStorage.setItem('collabAskDefault', 'walk'); localStorage.setItem('collabMenus', 'full'); localStorage.setItem('devSeen', 'networks-v999');
        localStorage.setItem('relayTokens', JSON.stringify({ [origin]: pass }));
        if (on) { localStorage.setItem('benchId', 'keep0001'); localStorage.setItem('benchOn', on); localStorage.setItem('benchPlan', 'none'); }
        if (mark) localStorage.setItem('benchRoom', mark);
      } catch (e) { /* storage blocked */ }
    }, [BASE, PASS, o.off ? '' : HOUR(), o.mark ? JSON.stringify({ code: 'QZX', until: Date.now() + 300000 }) : '']);
    const p = await ctx.newPage();
    p.setDefaultTimeout(60000);
    p.on('pageerror', e => errors.push('start ' + tag + ': page error: ' + (e.stack || e.message).slice(0, 300)));
    p.on('console', m => { if (m.type() === 'error' && !/404|503|Failed to load resource|ERR_INTERNET_DISCONNECTED|net::ERR/.test(m.text())) errors.push('start ' + tag + ': console.error: ' + m.text().slice(0, 300)); });
    const asks = [];
    p.on('request', r => { const u = new URL(r.url()); if (/^\/extras\/bench\/|^\/api\/bench\//.test(u.pathname)) asks.push(u.pathname); });
    return { ctx, p, asks };
  };
  // (what the page keeps and says, read at once)
  const kept = p => p.evaluate(() => ({ bench: !!HOST.bench, soon: !!HOST.benchSoon, roomSoon: HOST.benchRoomSoon || '', wait: HOST.benchWait ? HOST.benchWait() : '(none)',
    bar: (b => (b && !b.hidden ? b.textContent : ''))(document.getElementById('benchWait')), on: localStorage.getItem('benchOn'), id: localStorage.getItem('benchId'), room: localStorage.getItem('benchRoom') }));
  const came = (p, ms = 60000) => p.waitForFunction(() => typeof HOST !== 'undefined' && HOST.bench && HOST.bench.state().on && HOST.bench.state().phase === 'enter', null, { timeout: ms, polling: 250 }).then(() => true, () => false);
  const after = async (S, what, t0) => {
    const ok1 = await came(S.p), k = await kept(S.p), s = ok1 ? await state(S.p) : {};
    ok(ok1 && k.bench && !k.soon && !k.wait && !k.bar && k.id === KEEP && s.hs === KEEP && JSON.parse(k.on || '{}').until > Date.now() + 3000e3,
      what + ': the bench came by itself (' + ((Date.now() - t0) / 1000).toFixed(1) + ' s), bench mode on and asking as ' + KEEP + ', the bar gone, bench mode and the id still stored (' + JSON.stringify(Object.assign(k, { hs: s.hs, phase: s.phase })) + ')');
  };

  // 1. the extras' index served late (8 s): the bench comes when it arrives; meanwhile it says it waits for the list
  {
    const S = await seeded('late');
    let held = 0;
    await S.ctx.route('**/extras/index.json*', async route => { held++; await sleep(8000); await route.continue().catch(() => {}); });
    const t0 = Date.now();
    await S.p.goto(`${BASE}/index.html#dev=on`);
    await sleep(4500);
    const k = await kept(S.p);
    ok(!k.bench && k.soon && /waiting for the list of extras/.test(k.wait) && /waiting for the list of extras/.test(k.bar) && k.on && k.id === KEEP && held === 1,
      'the index late: no bench yet, bench mode about to come (benchSoon), the bar says it waits for the list of extras, bench mode and the id stored (' + JSON.stringify(k) + ')');
    await after(S, 'the index late', t0);
    await S.ctx.close();
  }
  // 1b. a connection that stalls instead of failing (the bench's review, finding 1): the index's first ask and then the bench
  // file's first ask never answered. The slot gives a fetch up after 20 s (the index) and 60 s (a file), the start asks
  // again, and the bench comes; meanwhile bench mode and the id stay stored
  for (const [tag, glob, ms] of [['index', '**/extras/index.json*', 20000], ['file', '**/extras/bench/bench.js*', 60000]]) {
    const S = await seeded('stall ' + tag);
    let n = 0;
    await S.ctx.route(glob, route => (++n === 1 ? undefined : route.continue()));   // (the first ask left unanswered)
    const t0 = Date.now();
    await S.p.goto(`${BASE}/index.html#dev=on`);
    const ok1 = await came(S.p, ms + 40000), k = await kept(S.p), s = ok1 ? await state(S.p) : {}, sec = (Date.now() - t0) / 1000;
    ok(ok1 && n >= 2 && sec >= ms / 1000 && k.bench && !k.bar && k.id === KEEP && s.hs === KEEP && JSON.parse(k.on || '{}').until > Date.now() + 3000e3,
      'the ' + tag + '\'s first ask never answered: given up after ' + ms / 1000 + ' s, asked again, the bench came (' + sec.toFixed(1) + ' s, ' + n + ' asks), bench mode and the id still stored (' + JSON.stringify(Object.assign(k, { hs: s.hs })) + ')');
    await S.ctx.close();
  }
  // 2. the index answering 404 once, then 200, with a bench room's marker stored: kept while it waits, asked again
  {
    const S = await seeded('index404', { mark: true });
    let n = 0;
    await S.ctx.route('**/extras/index.json*', route => (++n === 1 ? route.fulfill({ status: 404, body: 'Not found' }) : route.continue()));
    const t0 = Date.now();
    await S.p.goto(`${BASE}/index.html#dev=on`);
    const k = await untilOk(async () => { const x = await kept(S.p); return /did not load/.test(x.wait) && x; }, 10000, 200);
    ok(k && !k.bench && k.soon && k.roomSoon === 'QZX' && /"code":"QZX"/.test(k.room || '') && k.on && k.id === KEEP && /list of extras \(extras\/index\.json\) did not load; asking again in \d+ s \(1 try\)/.test(k.wait),
      'the index 404: bench mode, the bench room\'s marker (still let through: benchRoomSoon) and the id kept, said why and when it asks again (' + JSON.stringify(k) + ')');
    await after(S, 'the index 404 then 200', t0);
    ok(n >= 2, 'the index asked for again (' + n + ' asks)');
    await S.ctx.close();
  }
  // 3. the bench's file answering 404 once (its folder gone, the index not scanned again, or a deploy half done), then 200;
  // and 503 twice, then 200 (the slot's 30 s after a failed fetch passed by when the start asks again)
  for (const [st, times] of [[404, 1], [503, 2]]) {
    const S = await seeded('file' + st, { mark: st === 404 });
    let n = 0;
    await S.ctx.route('**/extras/bench/bench.js*', route => (++n <= times ? route.fulfill({ status: st, body: 'no' }) : route.continue()));
    const t0 = Date.now();
    await S.p.goto(`${BASE}/index.html#dev=on`);
    const k = await untilOk(async () => { const x = await kept(S.p); return /its file (is not|did not)/.test(x.wait) && x; }, 10000, 200);
    ok(k && !k.bench && k.soon && k.on && k.id === KEEP && (st !== 404 || (k.roomSoon === 'QZX' && /QZX/.test(k.room || ''))) && new RegExp(st === 404 ? 'its file is not on the server \\(bench\\.js, 404\\)' : 'its file did not load \\(bench\\.js, 503\\)').test(k.wait),
      'the bench\'s file ' + st + ': bench mode' + (st === 404 ? ', the bench room\'s marker' : '') + ' and the id kept, said in plain words (' + JSON.stringify(k) + ')');
    await after(S, 'the bench\'s file ' + st + ' ' + times + 'x then 200', t0);
    ok(n === times + 1, 'the file asked for ' + (times + 1) + ' times, the last answered (' + n + ')');
    await S.ctx.close();
  }
  // 4. the network gone at the start (every extras/ request fails as with no network) and back 10 s later, bench=on in the
  // address this time
  {
    const S = await seeded('net', { off: true });
    let down = true, fails = 0;
    await S.ctx.route('**/extras/**', route => (down ? (fails++, route.abort('internetdisconnected')) : route.continue()));
    const t0 = Date.now();
    await S.p.goto(`${BASE}/index.html#dev=on&bench=on&benchplan=none`);
    await sleep(5000);
    const k = await kept(S.p);
    ok(!k.bench && k.soon && /did not load; asking again/.test(k.wait) && k.bar && fails >= 1, 'the network gone: no bench, bench mode wanted, the bar says the list did not load and when it asks again (' + JSON.stringify(k) + ', ' + fails + ' failed asks)');
    down = false;
    const ok1 = await came(S.p), s = ok1 ? await state(S.p) : {}, k2 = await kept(S.p);
    ok(ok1 && !k2.bar && k2.on && /^[a-z0-9]{8}$/.test(s.hs) && k2.id === s.hs, 'the network back: the bench came by itself (' + ((Date.now() - t0) / 1000).toFixed(1) + ' s), on and asking, its id stored (' + JSON.stringify(Object.assign(k2, { hs: s.hs })) + ')');
    await S.ctx.close();
  }
  // 5. pages not in bench mode never start asking: developer mode without bench mode; bench mode kept but run out; bench mode
  // kept with developer mode off (those two load the bench to look at what is kept, as before the move, and it stays off)
  for (const [tag, url, on] of [['plain', '#dev=on', ''], ['ran out', '#dev=on', JSON.stringify({ until: Date.now() - 1000 })], ['no developer mode', '', HOUR()]]) {
    const S = await seeded('out ' + tag, { off: true });
    if (on) await S.ctx.addInitScript(v => { try { localStorage.setItem('benchOn', v); localStorage.setItem('benchId', 'keep0001'); } catch (e) { /* storage blocked */ } }, on);
    await S.p.goto(`${BASE}/index.html${url}`);
    await sleep(8000);
    const k = await kept(S.p), b = await S.p.evaluate(() => (HOST.bench ? HOST.bench.state().on : null));
    ok(!b && !k.soon && !k.wait && !k.bar && !S.asks.some(a => a.startsWith('/api/bench/')) && (tag !== 'plain' || !S.asks.length),
      'not in bench mode (' + tag + '): nothing asks the relay for jobs, no bar, nothing waits' + (tag !== 'plain' ? ' (the bench loaded to look at what is kept, as before the move, and stays off)' : ', the bench never fetched') + ' (' + JSON.stringify({ k, b, asks: S.asks }) + ')');
    await S.ctx.close();
  }
  // 6. a service worker: a bench page that loaded the bench once starts it again from the cache with the network gone; and
  // when the worker holds that bench and the index (fetched fresh, no-store) names a newer one, the newer one is taken
  {
    const S = await seeded('sw', { sw: true });
    await S.p.goto(`${BASE}/index.html#dev=on`);
    await S.p.evaluate(() => navigator.serviceWorker.ready);
    await S.p.reload();   // (now under the worker: the bench fetched through it and kept by its fingerprint)
    const c1 = await came(S.p), ctl = await S.p.evaluate(() => !!navigator.serviceWorker.controller);
    const X = JSON.parse(fs.readFileSync(path.join(ROOT, 'extras', 'index.json'), 'utf8')), BX = X.extras.find(m => m.key === 'bench');
    await untilOk(() => S.p.evaluate(u => caches.open('networks-packages').then(c => c.match(u)).then(h => !!h), new URL('extras/bench/bench.js?v=' + BX.files['bench.js'], BASE + '/').href), 15000);
    await S.ctx.setOffline(true);
    await S.p.reload().catch(() => {});
    const c2 = await untilOk(() => S.p.evaluate(() => !!(typeof HOST !== 'undefined' && HOST.bench && HOST.bench.state().on)), 30000);
    const k2 = await kept(S.p), m2 = await S.p.evaluate(() => HOST.mods.loaded());
    ok(c1 && ctl && c2 && m2.includes('bench@' + BX.fp) && k2.id === KEEP, 'offline: under the service worker the bench loaded once starts again from the cache, bench mode on, its id kept (' + JSON.stringify({ c1, ctl, c2, mods: m2, id: k2.id }) + ')');
    await S.ctx.setOffline(false);
    // (a newer bench: the same text and a comment more, its fingerprint in the index as a scan would write it)
    const txt = fs.readFileSync(path.join(ROOT, 'extras', 'bench', 'bench.js'), 'utf8') + '\n// a newer bench (the bench test)\n', nfp = fingerprint(txt);
    const files = Object.assign({}, BX.files, { 'bench.js': nfp }), xfp = 'feedfacefeedface', asked = [];
    await S.ctx.route('**/extras/index.json*', async route => { const r = await route.fetch(); const j = await r.json(); for (const m of j.extras) if (m.key === 'bench') Object.assign(m, { files, fp: xfp }); await route.fulfill({ response: r, json: j }); });
    await S.ctx.route('**/extras/bench/bench.js*', route => { asked.push(route.request().url()); return new URL(route.request().url()).searchParams.get('v') === nfp ? route.fulfill({ status: 200, contentType: 'text/javascript', body: txt }) : route.continue(); });
    await S.p.reload();
    const c3 = await came(S.p), m3 = await S.p.evaluate(() => HOST.mods.loaded());
    ok(c3 && m3.includes('bench@' + xfp) && asked.some(u => u.endsWith('?v=' + nfp)), 'the worker holds the older bench and the index names a newer one: the newer one is fetched and runs (' + JSON.stringify({ c3, mods: m3, asked }) + ')');
    await S.ctx.close();
  }
}
// ------------------------------------------------------------ a change inside extras/bench/ alone (no release): node
// tools/bench/test.mjs --only folder. A copy of the app in a temporary folder, as the test site is: served by a relay of its
// own WITHOUT --watch, so the files change under it and nothing tells the page (until the fault found on q3x at v381, SPEC
// 46.3, this round ran under --watch and passed for that reason alone). A bench page idle on it, its look at the site
// shortened to 1.5 s (HOST.bench.test's served; a minute on a headset). 1. A comment added to the copy's
// extras/bench/bench.js and the scan run there: the idle page reloads by itself once, its signature (the shell's id and the
// extras' fingerprints) has changed and it posts its short run (after.json, a stand-in of one step here) exactly once, and
// status's bench column shows the new fingerprint. 2. Answers that say nothing (not JSON, a 404, no connection): no reload.
// 3. A stale copy that still serves the old index: one reload, then never again for it (the ten-minute guard cleared each
// time, so the page's own memory alone holds it). 4. A second change while the ten-minute guard holds: status says "not
// reloaded yet" in the bench column; the guard cleared, one reload; the new index also lists an extra for a newer shell and
// one whose files answer 404, which cost no reload more; the refused extra given a new fingerprint: no reload (refused ones
// are left out as fps() leaves them). Storage that keeps no mark (benchXFor's write throws): the change said, no reload;
// storage back: one. A change made while a job runs, the job's result post answered 503 once and then late: the result
// arrives (the job done, never lost), then the page reloads, once. 5. The same late post under a relay WITH --watch over the
// same copy (HOST.live's own reload holds for it too)
async function folderRound() {
  const T = fs.mkdtempSync(path.join(os.tmpdir(), 'bench-folder-'));
  notesDirs.push(T);
  const { appFiles } = await import('../lib/app-files.mjs');
  for (const f of appFiles()) if (fs.existsSync(path.join(ROOT, f))) fs.copyFileSync(path.join(ROOT, f), path.join(T, f));
  for (const d of ['stories', 'packages', 'extras', 'icons', 'fonts', 'bench', 'tools/packages']) if (fs.existsSync(path.join(ROOT, d))) fs.cpSync(path.join(ROOT, d), path.join(T, d), { recursive: true });
  const start = async watch => {
    const ND = fs.mkdtempSync(path.join(os.tmpdir(), 'bench-notes-'));
    notesDirs.push(ND);
    const p = spawn(process.execPath, [path.join(ROOT, 'relay', 'server.mjs'), '--port', '0', '--host', '127.0.0.1', '--static', T, ...(watch ? ['--watch'] : []), '--bench', '--token', PASS, '--notes', ND],
      { stdio: ['ignore', 'pipe', 'pipe'], env: { ...process.env, RELAY_ARGS: '', COLLAB_SCENES: '', COLLAB_TOKEN: '', RELAY_LOG_TOKEN: '' } });
    procs.push(p);
    p.out = '';
    p.stderr.on('data', d => { p.out += d; });
    const port = await new Promise((res, rej) => { p.stdout.on('data', d => { p.out += d; const m = /listening on https?:\/\/[^\s]+:(\d+)/.exec(p.out); if (m) res(+m[1]); }); p.on('exit', c => rej(new Error('relay exited with ' + c))); setTimeout(() => rej(new Error('relay did not start')), 8000); });
    return `http://127.0.0.1:${port}`;
  };
  const benchFp = () => JSON.parse(fs.readFileSync(path.join(T, 'extras', 'index.json'), 'utf8')).extras.find(m => m.key === 'bench').fp;
  const change = n => {
    fs.appendFileSync(path.join(T, 'extras', 'bench', 'bench.js'), '\n// a comment-only change inside extras/bench/ (the bench test, ' + n + ')\n');
    const sc = spawnSync(process.execPath, [path.join(ROOT, 'tools', 'packages', 'scan.mjs'), '--root', T], { encoding: 'utf8' });
    return { ok: sc.status === 0, fp: benchFp(), say: (sc.stdout + sc.stderr).trim().split('\n').pop() };
  };
  const openPage = async (FB, tag) => {
    const ctx = await browser.newContext({ viewport: { width: 640, height: 400 }, serviceWorkers: 'block' });
    await ctx.addInitScript(([origin, pass]) => { try { for (const k of ['collabAutoAll', 'collabAutoWelcome', 'tutorialHold', 'runAuto']) localStorage.setItem(k, 'off'); localStorage.setItem('collabAskDefault', 'walk'); localStorage.setItem('collabMenus', 'full'); localStorage.setItem('devSeen', 'networks-v999'); localStorage.setItem('relayTokens', JSON.stringify({ [origin]: pass })); } catch (e) { /* storage blocked */ } }, [FB, PASS]);
    // (the short run a new shell posts, after.json, as a stand-in of one report step, so it is counted as one job)
    await ctx.route('**/bench/plans/after.json*', route => route.fulfill({ json: { v: 1, label: 'folder short run', need: 'page', steps: [{ cmd: 'report' }] } }));
    const p = await ctx.newPage();
    p.on('pageerror', e => errors.push(tag + ': page error: ' + (e.stack || e.message).slice(0, 300)));
    const P = { ctx, p, loads: [] };
    p.on('load', () => { P.loads.push(Date.now()); });
    await p.goto(`${FB}/index.html#dev=on&bench=on&benchplan=dev`);
    return P;
  };
  // (on each page load: the look at the site and the idle stretch shortened; ready once the bench asks the relay)
  const ready = async p => { await p.waitForFunction(() => typeof HOST !== 'undefined' && HOST.bench && HOST.bench.test && HOST.bench.state().phase === 'enter', null, { timeout: 60000, polling: 250 }); await p.evaluate(() => HOST.bench.test({ served: 1500, idle: 1000, ask: 2, hello: 2000 })); };
  // (the ten-minute guard after a reload, HOST.live's liveReloadAt, cleared: what still holds the page is the bench's own memory)
  const unguard = p => p.evaluate(() => sessionStorage.removeItem('liveReloadAt')).catch(() => {});
  const runs = p => p.evaluate(x => HOST.mods.loaded().find(m => /^bench@/.test(m)) || '', null).catch(() => '');
  // (a job of 4 s runs; a change made meanwhile; the result's post answered 503 once, then 4 s late: the job must end done,
  // with two posts, and the page reload once, after the answer)
  const lateJob = async (P, R, h, label) => {
    const api = (u, b) => fetch(R + u, { method: b ? 'POST' : 'GET', headers: { Authorization: 'Bearer ' + PASS, ...(b ? { 'Content-Type': 'application/json' } : {}) }, body: b ? JSON.stringify(b) : undefined }).then(x => x.json());
    let posts = 0, tAns = 0;
    const lateRoute = async route => {
      if (posts++ === 0) return route.fulfill({ status: 503, body: '' }).catch(() => {});
      await sleep(4000);
      try { const res = await route.fetch(); tAns = Date.now(); await route.fulfill({ response: res }); } catch (e) { /* the page went */ }
    };
    await P.ctx.route('**/api/bench/jobs/*/result', lateRoute);
    const job = await api('/api/bench/jobs', { need: 'page', hs: h, label, steps: [{ cmd: 'wait', sec: 4 }] });
    await untilOk(async () => (await api('/api/bench/jobs/' + job.id)).state === 'running', 30000, 300);
    const l0 = P.loads.length;
    const c = change(label);
    const r = await untilOk(async () => P.loads.length > l0 && (await runs(P.p)) === 'bench@' + c.fp, 60000, 500);
    const jr = await untilOk(async () => { const x = await api('/api/bench/jobs/' + job.id); return x.state !== 'running' && x; }, 30000, 500);
    if (r) await ready(P.p);
    for (let i = 0; i < 6; i++) { await unguard(P.p); await sleep(1500); }
    await P.ctx.unroute('**/api/bench/jobs/*/result', lateRoute).catch(() => {});
    return { ok: !!(r && jr && jr.state === 'done' && !(jr.why || '').startsWith('lost') && posts === 2 && tAns && P.loads.length === l0 + 1 && P.loads[l0] > tAns),
      say: 'a change while a job runs: the result\'s post answered 503, tried again and answered late, arrived (' + (jr ? jr.state + (jr.why ? ': ' + jr.why : '') : 'none') + ', ' + posts + ' posts), then the page reloaded, once (' + (P.loads.length - l0) + ', ' + (tAns && P.loads[l0] ? P.loads[l0] - tAns + ' ms after the answer' : '-') + ')' };
  };
  const FB = await start(false), so = { relay: FB };
  const A = await openPage(FB, 'folder');
  await ready(A.p);
  const hs = (await state(A.p)).hs, X0 = benchFp(), I0 = fs.readFileSync(path.join(T, 'extras', 'index.json'), 'utf8');
  const col = async () => { const l = bench(['status'], so).out.split('\n').find(x => x.includes(hs)) || ''; return (l.trim().split('|').map(x => x.trim()).filter(Boolean).pop()) || ''; };
  // (its first hello carries mods: the bench's fingerprint as it runs now; the signature kept, nothing posted)
  const before = await untilOk(async () => { const c = await col(); return c === X0.slice(0, 8) && c; }, 90000, 1000);
  const autos = async () => ((await fetch(FB + '/api/bench/jobs?limit=200', { headers: { Authorization: 'Bearer ' + PASS } }).then(r => r.json()).catch(() => ({ jobs: [] }))).jobs || []).filter(r => r.hs === hs && r.from === 'auto');
  const a0 = (await autos()).length;
  // 1. the change, the page not told
  const c1 = change(1), X1 = c1.fp;
  ok(c1.ok && X1 !== X0, 'the copy scanned: the bench\'s fingerprint ' + X0 + ' -> ' + X1 + ' (' + c1.say + ')');
  const t0 = Date.now();
  const back = await untilOk(async () => (await runs(A.p)) === 'bench@' + X1, 120000, 500), tBack = ((Date.now() - t0) / 1000).toFixed(0);
  if (back) await ready(A.p);
  const shorts = await untilOk(async () => { const a = (await autos()).filter(r => /folder short run/.test(r.label)); return a.length ? a : null; }, 90000, 1000);
  const after = await untilOk(async () => { const c = await col(); return c === X1.slice(0, 8) && c; }, 30000, 1000);
  await sleep(8000);   // (and none more: idle stretches and turns of the plan's loop more)
  const all = (await autos()).filter(r => /folder short run/.test(r.label));
  ok(before && back && A.loads.length === 2 && shorts && all.length === 1 && a0 === 0 && after,
    'no --watch: a comment-only change inside extras/bench/: the idle page reloaded by itself once and runs the new bench (' + A.loads.length + ' loads, ' + (back ? 'in ' + tBack + ' s' : 'not seen') + '), posted its short run exactly once (' + all.length + ' job, ' + a0 + ' before), and status\'s bench column shows ' + X1.slice(0, 8) + ' where it showed ' + before + ' (' + (after || await col()) + ')');
  // 2. answers that say nothing: not JSON, a 404, no connection; the guard cleared: no reload
  const poll = u => /\/extras\/index\.json\?t=/.test(u.href);
  let bad = 0;
  const badRoute = route => { const k = bad++ % 3; return (k === 0 ? route.fulfill({ status: 200, contentType: 'application/json', body: '<html>a proxy</html>' }) : k === 1 ? route.fulfill({ status: 404, body: '' }) : route.abort()).catch(() => {}); };
  await unguard(A.p);
  await A.ctx.route(poll, badRoute);
  await sleep(9000);
  await A.ctx.unroute(poll, badRoute);
  ok(A.loads.length === 2 && bad >= 3, 'an index that is not JSON, answers 404 or does not come: no reload (' + bad + ' looks, ' + A.loads.length + ' loads)');
  // 3. a stale copy that still serves the old index (the page's own index fresh): one reload, then never again for it
  const staleRoute = route => route.fulfill({ status: 200, contentType: 'application/json', body: I0 }).catch(() => {});
  await A.ctx.route(poll, staleRoute);
  const r3 = await untilOk(async () => A.loads.length === 3, 30000, 500);
  if (r3) await ready(A.p);
  for (let i = 0; i < 6; i++) { await unguard(A.p); await sleep(1500); }
  ok(r3 && A.loads.length === 3 && (await runs(A.p)) === 'bench@' + X1, 'a stale copy serving the old index: one reload, then none more for it with the ten-minute guard cleared (' + A.loads.length + ' loads)');
  await A.ctx.unroute(poll, staleRoute);
  // 4. a second change while the guard holds: status says so; the guard cleared: one reload; an extra for a newer shell
  // and one whose files answer 404, listed beside it, cost no reload more
  await A.p.evaluate(() => sessionStorage.setItem('liveReloadAt', String(Date.now()))).catch(() => {});
  const c2 = change(2), X2 = c2.fp;
  const J = JSON.parse(fs.readFileSync(path.join(T, 'extras', 'index.json'), 'utf8'));
  const fake = (key, o) => Object.assign({ key, api: 1, title: 'A test extra', entry: 'x.js', fp: crypto.randomBytes(8).toString('hex'), files: { 'x.js': crypto.randomBytes(8).toString('hex') } }, o);
  J.extras.push(fake('later-tool', { dev: true, global: 'laterTool', needs: 99999 }), fake('nofiles', {}));
  fs.writeFileSync(path.join(T, 'extras', 'index.json'), JSON.stringify(J, null, 2) + '\n');
  const said = await untilOk(async () => { const c = await col(); return /not reloaded yet/.test(c) && c; }, 60000, 1000);
  ok(c2.ok && said === X1.slice(0, 8) + ' (the site serves bench ' + X2.slice(0, 8) + ': not reloaded yet)' && A.loads.length === 3,
    'a second change inside the ten-minute guard: no reload, and status\'s bench column says so (' + (said || await col()) + ')');
  await unguard(A.p);
  const r4 = await untilOk(async () => (await runs(A.p)) === 'bench@' + X2, 30000, 500);
  if (r4) await ready(A.p);
  const listed = await A.p.evaluate(() => HOST.extras.list().filter(m => /^(later-tool|nofiles)$/.test(m.key)).map(m => m.key + (m.refused ? ' refused' : ''))).catch(() => []);
  for (let i = 0; i < 6; i++) { await unguard(A.p); await sleep(1500); }
  const c4 = await untilOk(async () => { const c = await col(); return c === X2.slice(0, 8) && c; }, 20000, 1000);
  ok(r4 && A.loads.length === 4 && listed.join() === 'later-tool refused,nofiles' && c4,
    'the guard cleared: one reload; an extra for a newer shell (refused) and one with no files listed beside it cost no reload more (' + JSON.stringify({ loads: A.loads.length, listed, col: c4 || '' }) + ')');
  // 4b. the refused extra changed (a new fingerprint): left out on both sides, as fps() leaves it out: no reload
  const J4 = JSON.parse(fs.readFileSync(path.join(T, 'extras', 'index.json'), 'utf8'));
  J4.extras.find(m => m.key === 'later-tool').fp = crypto.randomBytes(8).toString('hex');
  fs.writeFileSync(path.join(T, 'extras', 'index.json'), JSON.stringify(J4, null, 2) + '\n');
  for (let i = 0; i < 6; i++) { await unguard(A.p); await sleep(1500); }
  const stale4 = await col();
  ok(A.loads.length === 4 && stale4 === X2.slice(0, 8), 'the refused extra given a new fingerprint: no reload, nothing said stale in status (' + JSON.stringify({ loads: A.loads.length, col: stale4 }) + ')');
  // 4c. storage that keeps nothing (benchXFor cannot be written): a change is said, never reloaded for; storage back: one reload
  await A.p.evaluate(() => { const o = Storage.prototype.setItem; window.__set0 = o; Storage.prototype.setItem = function (k, v) { if (k === 'benchXFor') throw new Error('test: storage full'); return o.call(this, k, v); }; });
  const c5 = change(5);
  const said5 = await untilOk(async () => { const c = await col(); return /not reloaded yet/.test(c) && c; }, 30000, 1000);
  for (let i = 0; i < 6; i++) { await unguard(A.p); await sleep(1500); }
  const n5 = A.loads.length;
  await A.p.evaluate(() => { Storage.prototype.setItem = window.__set0; }).catch(() => {});
  const r5a = await untilOk(async () => (await runs(A.p)) === 'bench@' + c5.fp, 30000, 500);
  if (r5a) await ready(A.p);
  ok(c5.ok && said5 && n5 === 4 && r5a && A.loads.length === 5, 'storage that keeps no mark: the change said (' + (said5 || '-') + '), no reload with the guard cleared (' + n5 + ' loads); storage back: one reload (' + A.loads.length + ')');
  // 4d. no --watch, a change while a job runs, the result's post answered 503 once, then late: the result arrives, then one reload
  await unguard(A.p);
  const late = await lateJob(A, FB, hs, 'folder late job');
  ok(late.ok, 'no --watch: ' + late.say);
  await A.ctx.close();
  // 5. a relay WITH --watch over the same copy: a change while a job runs, the result's post answered 503 once, then late
  const FW = await start(true);
  const W = await openPage(FW, 'folder watch');
  await ready(W.p);
  const whs = (await state(W.p)).hs;
  // (the page's first short run, its signature new on this origin, is none: wait until the page is idle with nothing queued)
  await sleep(3000);
  const lw = await lateJob(W, FW, whs, 'folder watch job');
  ok(lw.ok, '--watch: ' + lw.say);
  await W.ctx.close();
}
// ---- an idle page emptied (SPEC 48; the owner, 18 December 2026: "bench mode should not leave the headsets in bliss xp but
// in an empty space so that they do not constantly run hot"): node tools/bench/test.mjs --only idle-empty. The main relay,
// one pretend Quest in a session, its time without a job shortened to 6 s (HOST.bench.test, as the bench's other waits)
async function idleEmptyRound() {
  const P = await sessionPage(`${BASE}/index.html#dev=on&bench=on&benchplan=none`, 'idle-empty', { viewport: { width: 640, height: 400 } });
  const hs = P.hs, E = 6000, SAY = 'emptied after 6 s without a job';
  await P.p.evaluate(e => HOST.bench.test({ empty: e }), E);
  // the renderer's draw calls and triangles at each render call (three.js's own info, reset as each render begins), the last 12
  await P.p.evaluate(() => { const r = HOST.renderer, f = r.render; window.__rd = []; r.render = function (...a) { const o = f.apply(this, a), I = r.info.render; window.__rd.push([I.calls, I.triangles]); if (window.__rd.length > 12) window.__rd.shift(); return o; }; });
  // what the page is now: the story (or studio), the session, the home, the bench's word, the most a frame drew of late
  const now = () => P.p.evaluate(() => { const D = window.__rd || []; return { key: HOST.curKey || '', cur: !!HOST.cur, session: !!HOST.session && !window.__fp.session.ended, home: HOST.home.mode,
    empty: HOST.bench.state().empty, why: HOST.bench.state().why, phase: HOST.bench.state().phase, line: HOST.bench.line(), n: D.length, kept: HOST.bench.state().kept, busy: !!HOST.busy,
    calls: D.length ? Math.max(...D.map(x => x[0])) : -1, tris: D.length ? Math.max(...D.map(x => x[1])) : -1,
    shown: HOST.home.state().shown, hempty: !!HOST.home.state().empty }; });
  const frames = n => P.p.evaluate(() => { window.__rd = []; }).then(() => sleep(n * 50));   // (the pretend session steps every 15 ms)
  const job = (args, t = 300) => benchAsync(['send', ...args, '--hs', hs, '--need', 'xr', '--any-fp', '--json'], { timeout: t });
  const post = b => fetch(BASE + '/api/bench/jobs', { method: 'POST', headers: { Authorization: 'Bearer ' + PASS, 'Content-Type': 'application/json' }, body: JSON.stringify(b) }).then(x => x.json()).catch(() => ({}));
  const ended = id => untilOk(() => { const x = recOf(id); return x && x.result && ['done', 'failed', 'cancelled', 'expired'].includes(x.state) ? x : null; }, 120000, 1000);
  const isEmpty = x => x && !x.key && !x.cur && x.session && x.home === 'bare' && !!x.empty && x.hempty && !x.shown;
  const jobsNow = async () => { const a = await fetch(BASE + '/api/bench/jobs?limit=1000', { headers: { Authorization: 'Bearer ' + PASS } }).then(x => x.json()).catch(() => ({})); return (a.jobs || []).length; };
  // a story's draw calls and triangles a frame, then emptied: the story closed, the session kept, nearly nothing drawn
  const emptiedAfter = async (what, open) => {
    const r = await job(open);
    const j = r.code === 0 ? jobOf(r) : {}, t1 = (j.result && j.result.t1) || Date.now();   // (the job's end on the page, as it posted its result)
    await frames(3);
    const before = await now();
    await P.p.evaluate(() => { const c = HOST.cur, A = c && c.collab && c.collab.APP; window.__oldApp = A || null; });
    const n0 = await jobsNow(), ls0 = await P.p.evaluate(() => JSON.stringify(Object.keys(localStorage).sort().map(k => [k, k === 'benchOn' ? '' : localStorage.getItem(k)])));
    await sleep(Math.max(0, t1 + E - 1500 - Date.now()));
    const early = await now();
    let after = await untilOk(async () => { const x = await now(); return isEmpty(x) ? x : null; }, 20000, 250);
    const at = (Date.now() - t1) / 1000;
    if (after) { await frames(10); after = await now(); }
    const old0 = await P.p.evaluate(() => (window.__oldApp ? +window.__oldApp.t : null));
    await sleep(1500);
    const late = await now();
    const old = old0 === null ? null : await P.p.evaluate(t0 => ({ t0, t: +window.__oldApp.t }), old0);
    const n1 = await jobsNow(), ls1 = await P.p.evaluate(() => JSON.stringify(Object.keys(localStorage).sort().map(k => [k, k === 'benchOn' ? '' : localStorage.getItem(k)])));
    ok(r.code === 0 && j.result && j.result.ok && before.key === (open[1].startsWith('scene=') ? 'studio' : open[1].slice(6)) && before.cur, what + ': the job opened it (' + (r.code ? whyNot(r, j) : before.key) + ')');
    ok(early.key === before.key && early.cur && !early.empty, what + ': not emptied before its time (' + ((E - 1500) / 1000) + ' s after the job: ' + JSON.stringify({ key: early.key, empty: early.empty }) + ')');
    // (j, the owner's choice of 18 December 2026) the job's own open is never taken for a wearer's: not kept, said nowhere
    ok(before.kept === false && early.kept === false && !/by hand/.test(before.line + early.line), what + ': the job\'s open is the job\'s, not kept as a wearer\'s (' + JSON.stringify({ kept: [before.kept, early.kept], line: early.line.slice(0, 90) }) + ')');
    ok(!!after && at >= E / 1000 - 0.5 && at <= E / 1000 + 3 && after.empty.cards === 'hidden', what + ': emptied once its time was up: no story as the shell has it with none, still in its session, the home bare with its Stories screen hidden (' + (after ? at.toFixed(1) + ' s after the job, ' + JSON.stringify(after.empty) : JSON.stringify(await now())) + ')');
    ok(!!after && after.n >= 5 && after.calls >= 0 && after.calls <= 4 && after.tris <= 64 && before.calls > after.calls && before.tris > 100 * Math.max(1, after.tris), what + ': draw calls and triangles a frame (the most of the last renders), before and after: next to nothing after (' + JSON.stringify({ before: [before.calls, before.tris], after: after && [after.calls, after.tris, after.n + ' renders'] }) + ')');
    ok(late.why === SAY && late.phase === 'idle' && new RegExp('idle: ' + SAY).test(late.line), what + ': the page\'s why and its Bench card say it (' + JSON.stringify({ why: late.why, line: late.line }) + ')');
    ok(n1 === n0 && ls1 === ls0 && isEmpty(late), what + ': no job posted, no setting or hold changed, still empty after (' + JSON.stringify({ jobs: [n0, n1], storage: ls1 === ls0 }) + ')');
    if (old) ok(old.t === old.t0, what + ': the closed story\'s clock stands still (' + JSON.stringify(old) + ')');
    return after;
  };
  // (a) a story a job opened, and the studio's example bliss-xp
  const nothing = await now();
  await sleep(E + 2000);
  const still = await now();
  ok(!nothing.key && !still.key && still.home === 'bare' && !still.empty && still.why === '', 'a session with nothing open: nothing to empty, nothing said (' + JSON.stringify({ home: still.home, empty: still.empty, why: still.why }) + ')');
  await emptiedAfter('hello', ['open', 'story=hello']);
  const st = bench(['status']);
  const row = (st.out.split('\n').find(l => l.includes(hs)) || '');
  const cells = row.split('|').map(x => x.trim());
  ok(st.code === 0 && row.includes(SAY) && ['', '-'].includes(cells[8]), 'bench.mjs status: the headset\'s row with no story and the word (' + row.slice(0, 200) + ')');
  await emptiedAfter('bliss-xp', ['open', 'scene=bliss-xp', 'src=examples']);
  // (c) the next job: an open runs and measures as ever; a step that needs a story, without an open, fails with the words
  let r = await job(['report']);
  let j = r.code === 0 ? jobOf(r) : {};
  ok(r.code === 0 && j.result.report && j.result.report.empty && j.result.report.empty.on === true && j.result.report.empty.was === 'studio' && !j.result.report.story, 'a report on the emptied page: runs, says it emptied and what it closed (' + JSON.stringify(j.result && j.result.report && j.result.report.empty) + ')');
  for (const [cmd, ...a] of [['explore'], ['measure', 'sec=1'], ['seek', 't=1']]) {
    r = await job([cmd, ...a]);
    j = (() => { try { return JSON.parse(r.out); } catch (e) { return {}; } })();
    const err = (j.result && j.result.steps && j.result.steps[0] && j.result.steps[0].err) || '';
    ok(r.code === 1 && err === 'no story is open: the bench emptied this page after 6 s without a job; open one first', cmd + ' with no open on the emptied page fails saying why (' + (err || whyNot(r, j)) + ')');
  }
  const om = await post({ hs, need: 'xr', label: 'idle-empty open and measure', steps: [{ cmd: 'open', story: 'hello' }, { cmd: 'explore' }, { cmd: 'measure', sec: 2 }] });
  const omr = await ended(om.id);
  const ms = omr && omr.result && omr.result.steps[2] && omr.result.steps[2].out;
  ok(!!omr && omr.result.ok && ms && ms.n > 0, 'the next job with an open runs and measures (' + (ms ? ms.n + ' frames' : JSON.stringify(omr && omr.result && omr.result.why)) + ')');
  // (b) not while a job runs, not between two parts: the first part longer than the time (a count from the part's start
  // would empty in the gap), the second without an open
  r = await job(['wait', 'sec=10'], 120);
  const during = await now();
  ok(r.code === 0 && during.key === 'hello', 'a job of 10 s, longer than the time: nothing emptied while it ran (' + JSON.stringify({ code: r.code, key: during.key }) + ')');
  const pa = await post({ hs, need: 'xr', label: 'idle-empty part 1', steps: [{ cmd: 'open', story: 'hello' }, { cmd: 'wait', sec: 7 }] });
  const pb = await post({ hs, need: 'xr', label: 'idle-empty part 2', steps: [{ cmd: 'explore' }, { cmd: 'measure', sec: 1 }] });
  const both = await untilOk(async () => { const b = await ended(pb.id); return b ? [recOf(pa.id), b] : null; }, 120000, 1000);
  const gap = both && both[1].result ? (both[1].result.t0 - both[0].result.t1) / 1000 : null;
  ok(!!both && both[0].result.ok && both[1].result.ok && gap !== null && gap < E / 1000, 'two parts one after the other: the second (no open) finds the story, nothing emptied between them (' + (both ? 'gap ' + gap + ' s, ' + both[1].state + (both[1].result.ok ? '' : ': ' + both[1].result.why) : 'not ended') + ')');
  // (d) not with bench mode off, not while held (the main site's hold; a shared room's), and (e) not with the time 0
  const stays = async (what, set, unset) => {
    r = await job(['open', 'story=hello']);
    await P.p.evaluate(set);
    await sleep(E + 3000);
    const x = await now();
    ok(r.code === 0 && x.key === 'hello' && x.cur && !x.empty, what + ': not emptied (' + JSON.stringify({ key: x.key, phase: x.phase, why: x.why }) + ')');
    await P.p.evaluate(unset);
    const y = await untilOk(async () => { const z = await now(); return isEmpty(z) ? z : null; }, E + 15000, 250);
    ok(!!y, what + ', then put back: emptied once its time was up again');
  };
  await stays('bench mode off', () => HOST.bench.set(false), () => HOST.bench.set(true));
  await stays('held (the performance run on)', () => { window.__prOn = HOST.perfRun.on; HOST.perfRun.on = () => true; }, () => { HOST.perfRun.on = window.__prOn; });
  await stays('in a shared room', () => { window.__code = Object.getOwnPropertyDescriptor(HOST.collab, 'code'); Object.defineProperty(HOST.collab, 'code', { configurable: true, get: () => 'QQQ' }); },
    () => Object.defineProperty(HOST.collab, 'code', window.__code));
  await stays('the time 0', () => HOST.bench.test({ empty: 0 }), () => HOST.bench.test({ empty: 6000 }));
  // (the home's own: a wearer's trigger on the emptied page brings the Stories screen back, the press taking no card)
  const back = await P.p.evaluate(async () => { const g = HOST.renderer.xr.getController(0), was = HOST.home.state(); g.dispatchEvent({ type: 'selectstart' }); g.dispatchEvent({ type: 'selectend' });
    await new Promise(r => setTimeout(r, 300)); const s = HOST.home.state(); return { was: [was.empty, was.shown], now: [s.empty, s.shown], key: HOST.curKey || '' }; });
  ok(back.was[0] === true && back.was[1] === false && back.now[0] === false && back.now[1] === true && !back.key, 'a wearer\'s trigger brings the Stories screen back, no story started (' + JSON.stringify(back) + ')');
  // (SPEC 48.10: a trigger at the shell's own thing on the emptied page, a menu button or a calibration's mark, is pressed the
  // first time, the cards back after it. The shell's ray answers here as the menu would; emptied again by hand, put back after)
  const own = await P.p.evaluate(async () => {
    const c = HOST.collab, ray = c.ray, press = c.press, got = [], g = HOST.renderer.xr.getController(0), wait = ms => new Promise(r => setTimeout(r, ms));
    const real = (HOST.session && HOST.session.inputSources && HOST.session.inputSources[0]) || null;
    let rays = 0; c.ray = (i, o, d) => { if (i === 0) rays++; return i === 0 ? { point: o.clone().addScaledVector(d, 0.8), dist: 0.8 } : null; }; c.press = i => { got.push(i); };
    try {
      g.dispatchEvent({ type: 'connected', data: real || { targetRayMode: 'tracked-pointer', handedness: 'left' } }); Object.defineProperty(g, 'visible', { configurable: true, get: () => true, set: () => {} });   // (a hand with a ray, as the bench's pretend hand: three.js's own frame would hide it)
      HOST.home.empty(true); await wait(300);
      const was = HOST.home.state(); g.dispatchEvent({ type: 'selectstart' }); await wait(200);
      const mid = HOST.home.state(), vis = g.visible; g.dispatchEvent({ type: 'selectend' }); await wait(300);
      const s = HOST.home.state(); return { was: [was.empty, was.shown], mid: mid.empty, now: [s.empty, s.shown], got, key: HOST.curKey || '', src: mid.src[0], vis, rays, frames: [was.frames, mid.frames] };
    } finally { c.ray = ray; c.press = press; delete g.visible; g.visible = !!real; if (!real) g.dispatchEvent({ type: 'disconnected' }); }
  });
  ok(own.was[0] === true && own.was[1] === false && own.got.length === 1 && own.got[0] === 0 && own.now[0] === false && own.now[1] === true && !own.key,
    'a trigger at the shell\'s own thing on the emptied page is pressed the first time, the Stories screen back after it (' + JSON.stringify(own) + ')');
  // (the owner's choice of 18 December 2026: only what a job left open is closed; a story a wearer opened stays until the next job)
  const KEPT = 'a story opened by hand stays until the next job';
  // (i) the cards the trigger brought back stay after the time is up, and the page no longer says it is emptied
  await sleep(E + 2000);
  let x = await now();
  r = await job(['report']);   // (its report says the page is not emptied any more; the job's end lets the wearer's state go)
  j = r.code === 0 ? jobOf(r) : {};
  const rpi = j.result && j.result.report && j.result.report.empty;
  ok(x.session && !x.key && x.home === 'bare' && x.shown && !x.hempty && !x.empty && x.why === '' && !/emptied/.test(x.line) && rpi && rpi.on === false,
    'the cards the trigger brought back stay after the time is up, the page no longer called emptied (' + JSON.stringify({ shown: x.shown, why: x.why, empty: x.empty, report: rpi }) + ')');
  // (g) a story opened by hand while no job runs (HOST.go, as a story's own link or a card) stays long after the time is up
  const byHand = async (key) => {
    await P.p.evaluate(k => HOST.go(k), key);
    const on = await untilOk(async () => { const z = await now(); return z.key === key && z.cur && !z.busy ? z : null; }, 60000, 250);
    await sleep(2 * E + 2000);
    return { on, x: await now() };
  };
  let h = await byHand('hello');
  ok(!!h.on && h.x.key === 'hello' && h.x.cur && h.x.session && !h.x.empty && h.x.phase === 'idle', 'a story opened by hand while idle is still open at twice the time, the session kept (' + JSON.stringify({ key: h.x.key, session: h.x.session, empty: h.x.empty, phase: h.x.phase }) + ')');
  // (k) the words: the line says it, the why stays empty (bench.mjs status: no why, the story cell says by hand)
  ok(h.x.kept === true && h.x.why === '' && h.x.line.includes('idle: ' + KEPT), 'a wearer\'s story kept: the line says it, the why stays empty (' + JSON.stringify({ kept: h.x.kept, why: h.x.why, line: h.x.line.slice(0, 110) }) + ')');
  const kst = await untilOk(() => { const s = bench(['status']); const rw = (s.out.split('\n').find(l => l.includes(hs)) || ''); return s.code === 0 && rw.includes('hello (by hand)') ? rw : null; }, 40000, 2000);
  const kc = (kst || '').split('|').map(c => c.trim());
  ok(!!kst && ['', '-'].includes(kc[5]) && !/emptied/.test(kst), 'bench.mjs status: no why, the story cell says hello (by hand) (' + (kst || bench(['status']).out.split('\n').find(l => l.includes(hs)) || '').slice(0, 200) + ')');
  // a second story opened by hand, from the first: still the wearer's, kept
  h = await byHand('starter-net');
  ok(!!h.on && h.x.key === 'starter-net' && h.x.cur && !h.x.empty && h.x.kept === true, 'a second story opened by hand from the first: kept too (' + JSON.stringify({ key: h.x.key, kept: h.x.kept, empty: h.x.empty }) + ')');
  // (h) once a job has then run and ended, what is on show empties after the time as ever
  r = await job(['wait', 'sec=1']);
  j = r.code === 0 ? jobOf(r) : {};
  const t1h = (j.result && j.result.t1) || Date.now();   // (the job's end on the page, as it posted its result)
  const kj = await now();
  const he = await untilOk(async () => { const z = await now(); return isEmpty(z) ? z : null; }, E + 15000, 250);
  const hat = (Date.now() - t1h) / 1000;
  ok(r.code === 0 && kj.key === 'starter-net' && kj.kept === false && !!he && hat >= E / 1000 - 0.5 && he.empty.was === 'starter-net' && he.why === SAY, 'after a job has run and ended the wearer\'s story empties after the time (' + (he ? hat.toFixed(1) + ' s, ' + JSON.stringify(he.empty) : JSON.stringify(await now())) + ')');
  ok((await P.p.evaluate(() => HOST.bench.state().phase)) === 'idle', 'the page idle at the end');
  await P.ctx.close();
}
async function shorterLoop(which) {
  const R5 = { overlay: overlayRound, ab: abRound, budget: budgetRound, replay: replayRound, wake: wakeRound, deaf: deafRound };
  // (each round on pages of its own: one that throws fails, and the next still runs)
  for (const k of which ? [which] : Object.keys(R5)) { console.log('-- ' + k + ' (' + el() + ')'); try { await R5[k](); } catch (e) { failed++; console.log('  FAIL (threw in the ' + k + ' round)', e && e.stack || e); } }
}

try {
  if (['overlay', 'ab', 'budget', 'replay', 'wake', 'deaf'].includes(ONLY)) { await shorterLoop(ONLY); ok(errors.length === 0, 'console.error clean' + (errors.length ? ': ' + errors.slice(0, 5).join(' | ') : '')); throw ONLY_DONE; }
  if (ONLY === 'rooms') { console.log('-- rooms (' + el() + ')'); await roomsRound(); ok(errors.length === 0, 'console.error clean' + (errors.length ? ': ' + errors.slice(0, 5).join(' | ') : '')); throw ONLY_DONE; }
  if (ONLY === 'auto') { console.log('-- auto (' + el() + ')'); await autoSections(); ok(errors.length === 0, 'console.error clean' + (errors.length ? ': ' + errors.slice(0, 5).join(' | ') : '')); throw ONLY_DONE; }
  if (ONLY === 'short') { console.log('-- short (' + el() + ')'); await shortRound(); ok(errors.length === 0, 'console.error clean' + (errors.length ? ': ' + errors.slice(0, 5).join(' | ') : '')); throw ONLY_DONE; }
  if (ONLY === 'crowd') { console.log('-- crowd (' + el() + ')'); await crowdRound(); ok(errors.length === 0, 'console.error clean' + (errors.length ? ': ' + errors.slice(0, 5).join(' | ') : '')); throw ONLY_DONE; }
  if (ONLY === 'room-faults') { console.log('-- room-faults (' + el() + ')'); await roomFaultsRound(); ok(errors.length === 0, 'console.error clean' + (errors.length ? ': ' + errors.slice(0, 5).join(' | ') : '')); throw ONLY_DONE; }
  if (ONLY === 'together') { console.log('-- together (' + el() + ')'); await togetherRound(); ok(errors.length === 0, 'console.error clean' + (errors.length ? ': ' + errors.slice(0, 5).join(' | ') : '')); throw ONLY_DONE; }
  if (ONLY === 'adb') { console.log('-- adb (' + el() + ')'); const A = await page(`${BASE}/index.html#dev=on&bench=on&benchplan=none`, { tag: 'adb' }); await waitPhase(A.p, 'enter'); await adbRows((await state(A.p)).hs); await A.ctx.close(); ok(errors.length === 0, 'console.error clean' + (errors.length ? ': ' + errors.slice(0, 5).join(' | ') : '')); throw ONLY_DONE; }
  if (ONLY === 'idle-empty') { console.log('-- idle-empty (' + el() + ')'); await idleEmptyRound(); ok(errors.length === 0, 'console.error clean' + (errors.length ? ': ' + errors.slice(0, 5).join(' | ') : '')); throw ONLY_DONE; }
  if (ONLY === 'start') { console.log('-- start (' + el() + ')'); await startRound(); ok(errors.length === 0, 'console.error clean' + (errors.length ? ': ' + errors.slice(0, 5).join(' | ') : '')); throw ONLY_DONE; }
  if (ONLY === 'folder') { console.log('-- folder (' + el() + ')'); await folderRound(); ok(errors.length === 0, 'console.error clean' + (errors.length ? ': ' + errors.slice(0, 5).join(' | ') : '')); throw ONLY_DONE; }
  if (ONLY === 'overview') { console.log('-- overview (' + el() + ')'); await overviewRound(); ok(errors.length === 0, 'console.error clean' + (errors.length ? ': ' + errors.slice(0, 5).join(' | ') : '')); throw ONLY_DONE; }
  if (ONLY === 'ghost') { console.log('-- ghost (' + el() + ')'); await ghostRound(); ok(errors.length === 0, 'console.error clean' + (errors.length ? ': ' + errors.slice(0, 5).join(' | ') : '')); throw ONLY_DONE; }
  if (ONLY === 'whole') { await wholeChecks(); await threeChecks(); await wholeLive(); ok(errors.length === 0, 'console.error clean' + (errors.length ? ': ' + errors.slice(0, 5).join(' | ') : '')); throw ONLY_DONE; }
  if (ONLY === 'three') { console.log('-- three (' + el() + ')'); await threeChecks(); await threeLive(); ok(errors.length === 0, 'console.error clean' + (errors.length ? ': ' + errors.slice(0, 5).join(' | ') : '')); throw ONLY_DONE; }
  await wholeChecks();
  if (ONLY === 'studio') { await studioSection(); ok(errors.length === 0, 'console.error clean' + (errors.length ? ': ' + errors.slice(0, 5).join(' | ') : '')); throw ONLY_DONE; }
  if (ONLY === 'floor') { console.log('-- floor (' + el() + ')'); await floorSection(); ok(errors.length === 0, 'console.error clean' + (errors.length ? ': ' + errors.slice(0, 5).join(' | ') : '')); throw ONLY_DONE; }
  if (ONLY === 'datanet') { console.log('-- datanet (' + el() + ')'); await datanetSection(); ok(errors.length === 0, 'console.error clean' + (errors.length ? ': ' + errors.slice(0, 5).join(' | ') : '')); throw ONLY_DONE; }
  // ------------------------------------------------------------ refused at start without a password off loopback
  {
    const r = spawnSync(process.execPath, [path.join(ROOT, 'relay', 'server.mjs'), '--port', '0', '--host', '0.0.0.0', '--static', ROOT, '--bench'], { encoding: 'utf8', timeout: 10000, env: { ...process.env, RELAY_ARGS: '', COLLAB_TOKEN: '' } });
    ok(r.status === 1 && /--bench needs the relay's password/.test(r.stdout), 'a relay with --bench, no password and not on loopback refuses to start');
  }

  // ------------------------------------------------------------ the headset: bench mode on, listening
  const H = await page(`${BASE}/index.html#dev=on&bench=on&benchplan=none`, { tag: 'headset' });
  await waitPhase(H.p, 'enter');
  const s0 = await state(H.p);
  ok(s0.on && /^[a-z0-9]{8}$/.test(s0.hs) && s0.want === 'ar', 'bench mode on from the address: phase enter, an id, Enter AR wanted (' + JSON.stringify(s0) + ')');
  const bar = await H.p.evaluate(() => ({ bar: !document.getElementById('benchBar').hidden, text: document.querySelector('#benchBar span').textContent, off: !!document.getElementById('benchOff'), card: !document.getElementById('benchCard').hidden, btn: document.getElementById('benchEnter').textContent }));
  ok(bar.bar && bar.off && bar.card && bar.btn === 'Enter AR' && bar.text.includes(s0.hs), 'the page shows the bar with Switch off and the card with Enter AR (' + JSON.stringify(bar) + ')');
  const st = bench(['status']);
  ok(st.code === 0 && st.out.includes(s0.hs) && st.out.includes('enter'), 'bench.mjs status: the headset listens (' + st.code + ')');
  ok(!st.out.includes(PASS) && !st.err.includes(PASS), 'the password is never printed');
  const HS = s0.hs;
  await adbRows(HS);
  console.log('-- overview (' + el() + ')');
  await overviewRound();
  // (v238) a vrapi step for the helper without from and to (the last 30 s) or with sec; from without to refused
  const adbPost = b => fetch(BASE + '/api/bench/jobs', { method: 'POST', headers: { Authorization: 'Bearer ' + PASS, 'Content-Type': 'application/json' }, body: JSON.stringify(b) }).then(async x => ({ status: x.status, j: await x.json().catch(() => ({})) }));
  const va1 = await adbPost({ to: 'adb', steps: [{ cmd: 'vrapi' }] }), va2 = await adbPost({ to: 'adb', steps: [{ cmd: 'vrapi', sec: 10 }] }), va3 = await adbPost({ to: 'adb', steps: [{ cmd: 'vrapi', from: 5 }] });
  ok(va1.status === 201 && va2.status === 201 && va3.status === 400 && /together, or neither/.test(va3.j.error), 'a vrapi step for the helper: no window (the last 30 s) and sec taken, from without to refused (' + [va1.status, va2.status, va3.status, va3.j.error].join(', ') + ')');
  for (const v of [va1, va2]) if (v.j.id) bench(['cancel', v.j.id]);

  // a report and a story opened on the page (no session yet)
  let r = bench(['send', 'report', '--need', 'page', '--json']);
  let j = r.code === 0 ? jobOf(r) : {};
  const rep = j.result && j.result.steps[0] && j.result.steps[0].out;
  ok(r.code === 0 && rep && /^networks-v\d+$/.test(rep.release) && rep.shell && rep.packages && rep.packages.cdk5 && rep.settings && 'auto' in rep.settings && 'labels' in rep.settings && rep.hs === HS, 'send report: release, shell, packages, settings (' + r.code + ' ' + (r.err || '').slice(-200) + ')');
  r = bench(['send', 'open', 'story=airports', '--need', 'page', '--json']);
  j = r.code === 0 ? jobOf(r) : {};
  ok(r.code === 0 && j.result.steps[0].out.key === 'airports' && j.result.steps[0].out.load > 0, 'send open story=airports on the page: loaded (' + (j.result ? JSON.stringify(j.result.steps[0].out) : r.err.slice(-200)) + ')');
  r = bench(['send', 'measure', 'sec=2', '--need', 'page', '--json']);
  j = r.code === 0 ? jobOf(r) : {};
  const m0 = j.result && j.result.steps[0].out;
  const scriptFile = (name, code) => { const f = path.join(SHOTS, name); fs.writeFileSync(f, code); return f; };
  const sOff = bench(['script', scriptFile('test-off.js', 'return { x: 1 };'), '--need', 'page']);
  ok(sOff.code === 2 && /runs no scripts.*--bench-scripts/.test(sOff.err), 'bench.mjs script on a relay without --bench-scripts: exit 2, said plainly (' + sOff.code + ' ' + sOff.err.trim().slice(0, 120) + ')');
  ok(r.code === 0 && m0 && m0.kind === 'bench' && m0.n > 0 && m0.calls > 0 && m0.tex > 0 && m0.geo > 0 && m0.prog > 0 && 'lines' in m0 && 'pts' in m0 && Array.isArray(m0.errlist), 'measure on a page: a perfrun segment with lines, pts, tex, geo, prog and errlist (' + JSON.stringify(m0 || r.err.slice(-200)).slice(0, 400) + ')');

  // a job that needs a session waits; the page says Enter AR; a trusted press enters
  const qd = bench(['send', 'report', '--need', 'xr', '--no-wait']);
  const qid = qd.out.trim();
  await sleep(1500);
  await H.p.click('#benchEnter');
  await H.p.waitForFunction(() => !!HOST.session && HOST.bench.state().xr === 'ar', null, { timeout: 30000 });
  const s1 = await state(H.p);
  ok(s1.press.n === 1 && s1.press.trusted === true && !s1.press.err, 'the #benchEnter press is counted, trusted, and the session begins (' + JSON.stringify(s1.press) + ')');
  r = bench(['show', qid, '--json']);
  for (let i = 0; i < 20 && r.code === 0 && jobOf(r).state !== 'done'; i++) { await sleep(1000); r = bench(['show', qid, '--json']); }
  ok(r.code === 0 && jobOf(r).state === 'done' && jobOf(r).result.report.xr === 'ar', 'the job that needed a session ran once AR began');

  // ------------------------------------------------------------ two stories in the session
  r = bench(['send', 'open', 'story=cdk5', '--json'], { timeout: 200 });
  j = r.code === 0 ? jobOf(r) : {};
  ok(r.code === 0 && j.result.steps[0].out.key === 'cdk5', 'send open story=cdk5 in the session (' + el() + ')');
  r = bench(['send', 'explore', 'tab=0', '--json']);
  j = r.code === 0 ? jobOf(r) : {};
  ok(r.code === 0 && j.result.steps[0].out.tabs.length > 0 && j.result.steps[0].out.tab === j.result.steps[0].out.tabs[0], 'send explore tab=0: explore mode, its first tab (' + JSON.stringify(j.result ? j.result.steps[0].out : r.err.slice(-200)) + ')');
  // (v238) an explore control by its key: one the scene lists, set; an unknown key and value refused, naming what it has
  const ctls = await H.p.evaluate(() => HOST.cur.peek('ctlsOf(X.scene).map(c => ({ key: c.key, values: c.options.map(o => o[0]) }))'));
  const cc = (ctls || []).find(c => c.values.length > 1);
  if (cc) {
    r = bench(['send', 'ctl', 'key=' + cc.key, 'value=' + cc.values[1], '--json']);
    j = r.code === 0 ? jobOf(r) : {};
    const co = j.result && j.result.steps[0].out;
    const now = await H.p.evaluate(k => HOST.cur.peek('X.ctl[X.scene][' + JSON.stringify(k) + ']'), cc.key);
    ok(r.code === 0 && co && co.key === cc.key && String(co.now) === String(cc.values[1]) && String(now) === String(cc.values[1]), 'send ctl key=' + cc.key + ' value=' + cc.values[1] + ': the story\'s own control set (' + JSON.stringify(co || whyNot(r, j)) + ')');
    r = bench(['send', 'ctl', 'key=' + cc.key, 'value=' + cc.values[0], '--json']);
  } else ok(false, 'cdk5\'s explore scene lists a control with two values (' + JSON.stringify(ctls) + ')');
  r = bench(['send', 'ctl', 'key=nosuch', 'value=1', '--json']);
  ok(r.code === 1 && /no such control: nosuch \(this scene has: /.test(r.out), 'ctl with a key the scene does not list: refused, naming its keys');
  if (cc) { r = bench(['send', 'ctl', 'key=' + cc.key, 'value=nosuchvalue', '--json']); ok(r.code === 1 && /not a value of /.test(r.out), 'ctl with a value the control does not take: refused'); }
  // pretend moving rays, measured; then the pick's own cost a frame (the picks probe)
  const srcs = () => H.p.evaluate(() => HOST.cur.peek('[XR.ctrls[0].src && XR.ctrls[0].src.profiles[0], XR.ctrls[1].src && XR.ctrls[1].src.profiles[0]]'));
  const before = await srcs();
  r = bench(['send', 'rays', 'preset=sweep', 'sec=6', 'measure=true', '--json'], { timeout: 200 });
  j = r.code === 0 ? jobOf(r) : {};
  const ry = j.result && j.result.steps[0].out;
  ok(r.code === 0 && ry && ry.frames > 10 && ry.hovers > 0 && ry.seg && ry.seg.n > 0 && ry.seg.js > 0, 'send rays sweep 6 s measured: frames, hovers counted, a segment (' + JSON.stringify(ry && { frames: ry.frames, hovers: ry.hovers, js: ry.seg && ry.seg.js, mean: ry.seg && ry.seg.mean }) + ')');
  const back = await srcs();
  // (the pretend headset never says inputsourceschange, so a story that adopted the session may not have its sources:
  // after the rays the real source at the hand's index is connected, the other hand left as it was)
  ok(back[1] === 'oculus-touch-v3' && back[0] === before[0], 'after the rays the real controller at that index is connected again, the other hand untouched (' + JSON.stringify({ before, back }) + ')');
  r = bench(['send', 'probe', 'name=picks', 'args={"sec":5}', '--json'], { timeout: 200 });
  j = r.code === 0 ? jobOf(r) : {};
  const pk = j.result && j.result.steps[0].out;
  ok(r.code === 0 && pk && pk.pick && pk.pick.msFrame > 0 && pk.pick.n > 0 && pk.mode === 'explore', 'probe picks in cdk5\'s explore mode: a non-zero pick cost a frame (' + (pk ? JSON.stringify(pk.pick) : whyNot(r, j)) + ')');
  ok(await H.p.evaluate(() => HOST.cur.peek('typeof window.__benchPick === "undefined"')), 'the probe put the story\'s pick back');
  console.log(bench(['show', j.id || '']).out.split('\n').filter(l => /Picking|^\| \d/.test(l)).join('\n'));
  r = bench(['send', 'probe', 'name=scene', '--json']);
  j = r.code === 0 ? jobOf(r) : {};
  ok(r.code === 0 && j.result.steps[0].out.sets && Object.keys(j.result.steps[0].out.sets).length > 0, 'probe scene: counts by set (' + (j.result ? Object.keys(j.result.steps[0].out.sets).join(',') : r.err.slice(-200)) + ')');
  r = bench(['send', 'probe', 'name=nosuch', '--json']);
  ok(r.code === 1 && /no such probe/.test(r.out), 'a probe that is not in the repository: no such probe');
  await ghostChecks(H.p, HS);

  // ------------------------------------------------------------ a setting borrowed and put back
  const raw0 = await H.p.evaluate(() => ({ auto: localStorage.getItem('xrAuto'), occl: localStorage.getItem('xrOccl'), now: HOST.xr.auto() }));
  // (asis: none of the defaults a job with a session borrows, v234, so that the step's own was is the device's own)
  r = bench(['send', 'set', 'name=auto', 'value=false', '--with', 'asis,occl=off', '--json']);
  j = r.code === 0 ? jobOf(r) : {};
  const raw1 = await H.p.evaluate(() => ({ auto: localStorage.getItem('xrAuto'), occl: localStorage.getItem('xrOccl'), now: HOST.xr.auto(), b: localStorage.getItem('benchBorrow') }));
  ok(r.code === 0 && j.result.steps[0].out.was === raw0.now && j.result.steps[0].out.now === false && raw1.auto === raw0.auto && raw1.occl === raw0.occl && raw1.now === raw0.now && !raw1.b,
    'set auto=false with occl=off: borrowed for the job, the raw values and the setter put back after (' + JSON.stringify({ raw0, raw1 }) + ')');
  r = bench(['send', 'set', 'name=nosuch', 'value=1', '--json']);
  ok(r.code === 1 && /not a setting the bench may borrow: nosuch/.test(r.out), 'a setting not in the table is refused');
  // a reload in the middle of a job: the settings put back at the boot, the job failed with why
  const midPlan = path.join(SHOTS, 'test-mid.json');
  fs.writeFileSync(midPlan, JSON.stringify({ v: 1, label: 'reload mid-job', need: 'any', steps: [{ cmd: 'set', name: 'auto', value: false }, { cmd: 'wait', sec: 60 }] }));
  const midId = bench(['run', midPlan, '--no-wait']).out.trim();
  await H.p.waitForFunction(() => { const s = HOST.bench.state(); return s.job && s.job.step === 1 && !!localStorage.getItem('benchBorrow'); }, null, { timeout: 30000 });
  ok(await H.p.evaluate(() => HOST.xr.auto() === false), 'mid-job: automatic quality borrowed off');
  await H.p.reload();
  await H.p.waitForFunction(() => typeof HOST !== 'undefined' && HOST.bench && HOST.bench.on(), null, { timeout: 60000 });
  const raw2 = await H.p.evaluate(() => ({ auto: localStorage.getItem('xrAuto'), b: localStorage.getItem('benchBorrow'), now: HOST.xr.auto() }));
  let mj = {};
  for (let i = 0; i < 20 && mj.state !== 'failed'; i++) { await sleep(1000); r = bench(['show', midId, '--json']); mj = r.code === 0 ? jobOf(r) : {}; }
  ok(raw2.auto === raw0.auto && raw2.now === raw0.now && !raw2.b && mj.state === 'failed' && /the page reloaded during step 2/.test(mj.why) && /put back/.test(mj.why), 'after a reload mid-job the borrowed setting is back and the job failed saying so (' + JSON.stringify(raw2) + ', job ' + mj.state + ': ' + mj.why + ')');
  // (the session ended with the reload: Enter AR again)
  await waitPhase(H.p, 'enter');
  await H.p.click('#benchEnter');
  await H.p.waitForFunction(() => !!HOST.session, null, { timeout: 30000 });

  // ------------------------------------------------------------ the eye's picture
  r = bench(['send', 'open', 'story=exposome', '--json'], { timeout: 200 });
  ok(r.code === 0, 'send open story=exposome (the second story in the session) (' + el() + ')');
  // (a picture first that is not checked: on this machine the first read-back after the exposome comes into view waits
  // for the software GPU to compile its shaders, measured at 14 s of the step's 15 s, v234; the session drew 67 frames a
  // second before and after. On the Quest 3 a picture's step takes about 5 s)
  bench(['send', 'pic', 'w=320']);
  r = bench(['send', 'pic', 'w=640', '--json']);
  j = r.code === 0 ? jobOf(r) : {};
  const po = j.result && j.result.steps[0].out;
  // (a picture's step has 15 s, the fixed view placed again within them: when it fails, the session's frame rate here says
  // whether this machine's software GPU drew too few frames for it)
  const fpsNow = () => H.p.evaluate(() => new Promise(res => { const s = HOST.session; if (!s) { res(null); return; } let n = 0, on = true; const t0 = performance.now(); const f = () => { if (on) { n++; s.requestAnimationFrame(f); } }; s.requestAnimationFrame(f); setTimeout(() => { on = false; res(Math.round(n / ((performance.now() - t0) / 1000) * 10) / 10); }, 4000); }));
  if (!po) console.log('      (the session drew ' + await fpsNow() + ' frames a second in the exposome after the picture failed)');
  ok(r.code === 0 && po && po.n === 1 && po.w === 640 && po.bytes > 1000 && po.xr === 'ar', 'send pic w=640: the left eye\'s picture posted (' + (po ? JSON.stringify(po) : whyNot(r, j)) + ')');
  const pf = bench(['pic', j.id, '--out', SHOTS]);
  const eyeFile = pf.out.trim().split('\n')[0];
  ok(pf.code === 0 && fs.existsSync(eyeFile) && fs.statSync(eyeFile).size === po.bytes, 'bench.mjs pic saves it: ' + (eyeFile || (po ? 'exit ' + pf.code + ' ' + pf.err.trim().slice(-200) : 'no picture to save')));
  // (v238) --out with an extension is a file: its extension the image's own, said when it was not
  const pf2 = bench(['pic', j.id || '', '--out', path.join(SHOTS, 'eye-as-file.png')]);
  const ef2 = pf2.out.trim();
  ok(pf2.code === 0 && ef2 === path.join(SHOTS, 'eye-as-file.jpg') && fs.existsSync(ef2) && /saved as \.jpg, not \.png/.test(pf2.err), 'bench.mjs pic --out file.png: written as that file with the image\'s own extension, said (' + ef2 + ' ' + pf2.err.trim() + ')');

  // ------------------------------------------------------------ a short plan (a page part and a session part)
  const plan = path.join(SHOTS, 'test-plan.json');
  fs.writeFileSync(plan, JSON.stringify({ v: 1, label: 'test plan', need: 'xr', limit: 300, steps: [{ cmd: 'open', story: 'airports' }, { cmd: 'seek', chapter: 1, play: true }, { cmd: 'measure', sec: 2, name: 'chapter 2' }, { cmd: 'probe', name: 'loads' }, { cmd: 'wait', until: 'quiet' }], page: [{ cmd: 'report' }] }));
  r = bench(['run', plan, '--md', path.join(SHOTS, 'plan.md')], { timeout: 300 });
  ok(r.code === 0 && /Bench job .*test plan \(page part\)/.test(r.out) && /\| 3 \| measure/.test(r.out) && /## Measured/.test(r.out), 'run a plan: its page part and its main part, both done, Markdown with the measured table (' + r.code + ' ' + r.err.slice(-300) + ')');

  // ------------------------------------------------------------ cancels
  r = bench(['send', 'report', '--need', 'vr', '--no-wait']);
  const vq = r.out.trim();
  r = bench(['cancel', vq]);
  ok(r.code === 0 && /cancelled/.test(r.out), 'a queued job cancelled at once (' + r.out.trim() + ')');
  r = bench(['send', 'wait', 'sec=60', '--no-wait']);
  const wq = r.out.trim();
  await H.p.waitForFunction(id => { const s = HOST.bench.state(); return s.job && s.job.id === id; }, wq, { timeout: 30000 });
  bench(['cancel', wq]);
  r = bench(['send', 'report', '--wait', '60', '--json']);   // (the next job runs once the cancelled one has ended)
  const cr = bench(['show', wq, '--json']);
  ok(cr.code === 0 && jobOf(cr).state === 'cancelled' && r.code === 0, 'a running job cancelled: it ends at its next word with the relay (' + (cr.code === 0 ? jobOf(cr).state + ' ' + jobOf(cr).why : cr.err) + ')');

  // ------------------------------------------------------------ the list, the Markdown
  r = bench(['jobs']);
  ok(r.code === 0 && /\| id \| label/.test(r.out) && r.out.includes('cancelled'), 'bench.mjs jobs lists them');
  r = bench(['delete', '--state', 'cancelled']);
  const gone = bench(['jobs', '--state', 'cancelled']);
  ok(r.code === 0 && r.out.includes(vq) && r.out.includes(wq) && /No jobs/.test(gone.out) && bench(['delete', '--state', 'queued']).code === 1, 'bench.mjs delete --state cancelled: gone; a queued state refused (' + r.out.trim().split('\n').length + ')');
  r = bench(['send', 'devshot', '--to', 'adb']);
  ok(r.code === 3 && /adb helper is not listening/.test(r.err), 'an adb job with no helper asking: exit 3, said plainly');
  const relayLog = R.out;
  ok(!relayLog.includes(PASS) && !/"cmd"|"steps"|release/.test(relayLog) && /bench job \S+ queued \d+ steps/.test(relayLog) && /bench job \S+ taken by [a-z0-9]{8}/.test(relayLog), 'the relay\'s log says ids, states and counts, never a step, a result or the password');

  // (the pretend headset's page, its session stepped every 15 ms, would hold up the shared software GPU: closed first)
  await H.p.screenshot({ path: path.join(SHOTS, 'bench-headset-page.png') });
  await H.p.evaluate(() => HOST.session && HOST.session.end()).catch(() => {});
  ok(errors.length === 0, 'console.error clean on the headset\'s page' + (errors.length ? ': ' + errors.slice(0, 5).join(' | ') : ''));
  await H.ctx.close();

  // ------------------------------------------------------------ the fixed view (SPEC 15, v233): the same view however the headset lies
  {
    // (the shipped plan asks for more pictures than a job holds: run cuts it into jobs of at most 20, before an open step)
    const dry = bench(['run', 'dev', '--dry']);
    const pn = [...dry.out.matchAll(/(\d+) pictures/g)].map(m => +m[1]);
    ok(dry.code === 0 && pn.length > 1 && pn.every(n => n <= 20) && /view fixed/.test(dry.out), 'run dev --dry: the plan goes as jobs of at most 20 pictures, the view fixed by default (' + dry.out.trim().replace(/\n/g, '; ') + ')');
    // (v234: every job of a plan cut in parts, its page part too, carries the plan's borrowed settings; the shipped plans
    // borrow the same, occlusion off among them, and dev and quick keep one stretch with the owner's own occlusion)
    const dl = dry.out.trim().split('\n');
    ok(dl.length > 2 && dl.every(l => /borrows occl=off,auto=false,hz=120,fps=false,fov=story$/.test(l)), 'run dev --dry: each job and the page part borrow occlusion off, automatic quality off, 120 Hz, no frame-rate read-out, the story\'s foveation');
    const plans = ['dev', 'quick', 'picking'].map(n => JSON.parse(fs.readFileSync(path.join(ROOT, 'bench', 'plans', n + '.json'), 'utf8')));
    const occlOn = p => p.steps.filter(x => x.cmd === 'measure' && x.name === 'occlusion on').length;
    ok(plans.every(p => JSON.stringify(p.with) === JSON.stringify(plans[0].with) && p.with.occl === 'off') && occlOn(plans[0]) === 1 && occlOn(plans[1]) === 1 && occlOn(plans[2]) === 0, 'the shipped plans borrow the same settings; dev and quick measure once with occlusion on');

    // (the picture of a paused story moment: an explore view spins its scene by itself, so two of its pictures differ anyway)
    // the same plan on the standing headset (its seat: 1.6 m, level, turned 37 degrees) and on one lying on a desk near the
    // floor, pitched and rolled; then on the lying one as is
    const viewPlan = path.join(SHOTS, 'test-view.json');
    fs.writeFileSync(viewPlan, JSON.stringify({ v: 1, label: 'fixed view', need: 'xr', limit: 300, with: { occl: 'off' }, steps: [{ cmd: 'open', story: 'cdk5' }, { cmd: 'explore', tab: 0 }, { cmd: 'seek', chapter: 0, play: false }, { cmd: 'wait', sec: 2 }, { cmd: 'measure', sec: 1 }, { cmd: 'pic', w: 640 }] }));
    const runView = (hs, view) => { const x = bench(['run', viewPlan, '--hs', hs, ...(view ? ['--view', view] : [])], { timeout: 300 }); const id = (x.err.match(/Queued: (\S+)/) || [])[1]; const sh = id ? bench(['show', id, '--json']) : { code: 1 }; return { x, id, j: sh.code === 0 ? jobOf(sh) : {} }; };
    const picOf = id => { const f = bench(['pic', id, '--out', SHOTS]); return f.code === 0 ? f.out.trim().split('\n')[0] : ''; };
    const vOf = J => (J.result && J.result.view) || {};
    // (each on a fresh page of its own, after the first headset's page has closed, one at a time: pages stepped at once
    // hold up the shared software GPU and its read-back, which says nothing of the bench)
    const fresh = async (tag, o) => {
      const P = await page(`${BASE}/index.html#dev=on&bench=on&benchplan=none`, Object.assign({ tag }, o));
      await waitPhase(P.p, 'enter').catch(async e => { console.log('      (' + tag + ': ' + JSON.stringify(await state(P.p).catch(x => String(x))) + ')'); throw e; });
      await P.p.click('#benchEnter');
      await P.p.waitForFunction(() => !!HOST.session && HOST.bench.state().phase === 'idle', null, { polling: 250, timeout: 60000 });
      return Object.assign(P, { hs: (await state(P.p)).hs });
    };
    const S = await fresh('standing', {});
    const A = runView(S.hs);
    const va = vOf(A.j), sa = A.j.result ? A.j.result.steps : [];
    if (A.x.code !== 0 || !A.j.result) console.log('the fixed-view plan: exit ' + A.x.code + ' ' + A.x.err.slice(-400) + A.x.out.slice(0, 1500));
    ok(A.x.code === 0 && va.applied && va.mode === 'fixed' && va.rig && Math.abs(va.y - 1.6) < 0.02 && Math.abs(va.pitch) < 1 && Math.abs(va.roll) < 1 && va.head && va.head.y === 1.6 && va.head.pitch === 0 && va.head.roll === 0 && va.head.yaw === 0,
      'the standing headset: the fixed view held, the head as the story has it level at 1.6 m facing ahead (' + JSON.stringify(va) + ')');
    ok(sa.length === 6 && sa.every(x => x.out) && sa[0].out.view && sa[1].out.view && sa[2].out.view && sa[4].out.view && sa[5].out.view && [0, 1, 2, 4, 5].every(i => sa[i].out.view.applied), 'open, explore, seek, the segment and the picture each record the view, the fixed view placed again and held at each (' + sa.map(x => x.out && x.out.view ? (x.out.view.applied ? 'yes' : x.out.view.why) : '-').join(', ') + ')');
    ok(/View: fixed \(the headset lay at 1\.6 m, pitch -?0, roll -?0 degrees(, placed once it lay still \(after [\d.]+ s\))?; the scene .* m away.*; its frame/.test(A.x.out), 'bench.mjs show prints the view in one line (' + (A.x.out.split('\n').find(l => /View:/.test(l)) || '') + ')');
    const picA = picOf(A.id);
    // (v238) the near and inside views as steps of one job, then fixed again: the same scene, the head moved toward its ball
    const nearPlan = path.join(SHOTS, 'test-near.json');
    fs.writeFileSync(nearPlan, JSON.stringify({ v: 1, label: 'near and inside', need: 'xr', limit: 300, with: { occl: 'off' }, steps: [{ cmd: 'open', story: 'cdk5' }, { cmd: 'explore', tab: 0 }, { cmd: 'seek', t: 85, play: false }, { cmd: 'wait', sec: 2 }, { cmd: 'measure', sec: 1 }, { cmd: 'view', mode: 'near' }, { cmd: 'measure', sec: 1 }, { cmd: 'pic', w: 640 }, { cmd: 'view', mode: 'inside' }, { cmd: 'measure', sec: 1 }, { cmd: 'view', mode: 'fixed' }, { cmd: 'measure', sec: 1 }] }));
    const runNear = hs => { const x = bench(['run', nearPlan, '--hs', hs], { timeout: 300 }); const id = (x.err.match(/Queued: (\S+)/) || [])[1]; const sh = id ? bench(['show', id, '--json']) : { code: 1 }; return { x, id, j: sh.code === 0 ? jobOf(sh) : {} }; };
    const NA = runNear(S.hs), ns = NA.j.result ? NA.j.result.steps : [];
    const vOfStep = i => (ns[i] && ns[i].out && (ns[i].out.view || ns[i].out.seg && ns[i].out.seg.view)) || {};
    const nf = vOfStep(4), nn = vOfStep(6), ni = vOfStep(9), nb = vOfStep(11), nr = nn.near || {}, ir = ni.near || {};
    if (NA.x.code !== 0) console.log('the near plan: exit ' + NA.x.code + ' ' + NA.x.err.slice(-400) + NA.x.out.slice(0, 1500));
    ok(NA.x.code === 0 && nf.mode === 'fixed' && nf.world && Math.abs(nf.world.d - va.world.d) < 0.03 && nn.applied && nn.mode === 'near' && nr.by === 'ball' && nr.r > 0 && nr.objs > 0 && Math.abs(nr.d - nr.d0 / 3) < 0.02 && nn.world.d < nf.world.d,
      'view near: the head moved toward the scene\'s ball to a third of its distance, the scene nearer (' + JSON.stringify({ fixed: nf.world, near: nr, world: nn.world, head: nn.head }) + ')');
    ok(ni.applied && ni.mode === 'inside' && ir.d === 0 && Math.abs(ir.move - ir.d0) < 0.02 && ir.deg === null, 'view inside: the head at the ball\'s centre (' + JSON.stringify({ inside: ir, head: ni.head }) + ')');
    ok(nb.mode === 'fixed' && !nb.near && JSON.stringify(nb.head) === JSON.stringify(va.head), 'view fixed again: the head back at 1.6 m, level, nothing moved (' + JSON.stringify(nb.head) + ')');
    ok(/\| 5 measure( [A-Z ]+)? \| FIXED \|/.test(NA.x.out) && /\| 7 measure( [A-Z ]+)? \| NEAR \|/.test(NA.x.out) && /\| 10 measure( [A-Z ]+)? \| INSIDE \|/.test(NA.x.out) && /the head moved [\d.]+ m toward the scene's ball/.test(NA.x.out), 'bench.mjs show names each segment\'s view and how the head came near');
    const picN = picOf(NA.id);
    if (process.env.BENCH_VIEW_DEBUG) console.log(JSON.stringify(sa.map(x => [x.cmd, x.ok, x.err, x.t1 - x.t0, x.out && (x.out.view || (x.out.seg && x.out.seg.view))])));
    await S.p.evaluate(() => HOST.session && HOST.session.end()).catch(() => {});
    await S.ctx.close();
    // the lying headset (another page, its own id): enters AR, an anchor on (no anchors in this fake: the switch alone)
    const L = await fresh('lying', { lying: [-1.8, 0.45, -1.7, -128, -70, 35] }), HS2 = L.hs;
    // (an anchored place made first, its arrangement stored: the job must leave it as it was)
    await L.p.evaluate(() => HOST.anchor.set(true));
    await L.p.waitForFunction(() => { try { return !!JSON.parse(localStorage.getItem('xrPlace') || '{}').pp; } catch (e) { return false; } }, null, { polling: 250, timeout: 20000 });
    const an0 = await L.p.evaluate(() => ({ on: HOST.anchor.on, paused: HOST.anchor.paused(), a: localStorage.getItem('xrAnchor'), p: localStorage.getItem('xrPlace'), occl: localStorage.getItem('xrOccl') }));
    const B2 = runView(HS2);
    const vb = vOf(B2.j);
    ok(B2.x.code === 0 && vb.applied && Math.abs(vb.y - 0.45) < 0.02 && Math.abs(vb.pitch + 70) < 1 && Math.abs(vb.roll - 35) < 1, 'the lying headset: how it lay is recorded (' + JSON.stringify({ y: vb.y, pitch: vb.pitch, roll: vb.roll, yaw: vb.yaw }) + ')');
    ok(va.world && JSON.stringify(vb.world) === JSON.stringify(va.world) && JSON.stringify(vb.rig) === JSON.stringify(va.rig) && JSON.stringify(vb.head) === JSON.stringify(va.head), 'the same view numbers on both headsets: the scene from the head ' + JSON.stringify(va.world) + ' and ' + JSON.stringify(vb.world) + ', its frame ' + JSON.stringify(va.rig) + ' and ' + JSON.stringify(vb.rig));
    const picB = picOf(B2.id);
    // (v238) the near and inside views the same run to run and however the headset lies
    const NB = runNear(HS2), nbs = NB.j.result ? NB.j.result.steps : [];
    const nv = i => (nbs[i] && nbs[i].out && (nbs[i].out.view || nbs[i].out.seg && nbs[i].out.seg.view)) || {};
    ok(NB.x.code === 0 && JSON.stringify(nv(6).near) === JSON.stringify(nn.near) && JSON.stringify(nv(6).world) === JSON.stringify(nn.world) && JSON.stringify(nv(9).near) === JSON.stringify(ni.near) && JSON.stringify(nv(9).head) === JSON.stringify(ni.head), 'the lying headset: the same near and inside numbers as the standing one (' + JSON.stringify({ near: nv(6).near, inside: nv(9).head }) + ')');
    const an1 = await L.p.evaluate(() => ({ on: HOST.anchor.on, paused: HOST.anchor.paused(), a: localStorage.getItem('xrAnchor'), p: localStorage.getItem('xrPlace'), occl: localStorage.getItem('xrOccl'), bv: HOST.xr.benchViewOn(), b: localStorage.getItem('benchBorrow') }));
    ok(an1.on === an0.on && an1.paused === false && an1.a === an0.a && an1.p === an0.p && an1.occl === an0.occl && !an1.bv && !an1.b, 'after the job the anchor is back (on, not lent, its stored place unchanged), occlusion\'s setting put back, the fixed view let go (' + JSON.stringify({ an0, an1 }) + ')');
    // lent during a job
    bench(['send', 'measure', 'sec=4', '--hs', HS2, '--no-wait']);
    const lent = await L.p.waitForFunction(() => !!HOST.bench.state().job && HOST.anchor.paused() === true && HOST.anchor.on && HOST.xr.benchViewOn(), null, { polling: 250, timeout: 20000 }).then(() => true).catch(() => false);
    ok(lent, 'while a job measures in a session the anchor is lent to it (paused, still on) and the fixed view holds');
    await L.p.waitForFunction(() => !HOST.bench.state().job && !HOST.anchor.paused(), null, { polling: 250, timeout: 30000 });
    // pretend rays in the fixed view still hover
    let r2 = bench(['send', 'rays', 'preset=sweep', 'sec=5', '--hs', HS2, '--json'], { timeout: 200 });
    const ry2 = r2.code === 0 ? jobOf(r2).result.steps[0].out : null;
    ok(r2.code === 0 && ry2 && ry2.frames > 10 && ry2.hovers > 0, 'pretend rays in the fixed view on the lying headset still hover (' + JSON.stringify(ry2 && { frames: ry2.frames, hovers: ry2.hovers }) + ')');
    // as is: nothing placed, the view differs, the segment flagged
    const C2 = runView(HS2, 'asis');
    const vc = vOf(C2.j);
    ok(C2.x.code === 0 && vc.mode === 'asis' && !vc.applied && JSON.stringify(vc.world) !== JSON.stringify(va.world) && Math.abs(vc.pitch + 70) < 1, 'view asis: not applied, the scene seen otherwise (' + JSON.stringify({ world: vc.world, head: vc.head, pitch: vc.pitch, applied: vc.applied }) + (C2.x.code ? '; ' + whyNot(C2.x, C2.j) : '') + ')');
    ok(/AS IS/.test(C2.x.out) && /Measured as is/.test(C2.x.out), 'bench.mjs show flags the segment measured as is');
    const picC = picOf(C2.id);
    // the eye pictures: the two fixed ones alike, the lying one as is unlike them (mean difference a channel, 0 to 255)
    const cmp = await L.p.evaluate(async files => {
      const load = src => new Promise((res, rej) => { const im = new Image(); im.onload = () => res(im); im.onerror = rej; im.src = src; });
      const ims = await Promise.all(files.map(load)), w = 320, h = Math.round(320 * ims[0].height / ims[0].width);
      const px = ims.map(im => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.drawImage(im, 0, 0, w, h); return g.getImageData(0, 0, w, h).data; });
      const d = (a, b) => { let s = 0; for (let i = 0; i < a.length; i += 4) s += Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]); return Math.round(s / (a.length / 4 * 3) * 100) / 100; };
      return { same: d(px[0], px[1]), asis: d(px[1], px[2]) };
    }, [picA, picB, picC].map(f => 'data:image/jpeg;base64,' + (f ? fs.readFileSync(f).toString('base64') : ''))).catch(e => ({ err: 'a picture is missing (' + String(e && e.message || e).slice(0, 60) + ')' }));   // (a missing picture fails this check, not the rest of the test)
    ok(cmp.same < 4 && cmp.asis > 2 * cmp.same, 'the eye pictures: standing and lying with the fixed view alike, the lying one as is unlike (mean difference ' + JSON.stringify(cmp) + '; ' + [picA, picB, picC].join(', ') + ')');
    console.log('      (the near view\'s picture: ' + picN + ')');
    await L.p.evaluate(() => { HOST.anchor.set(false); return HOST.session && HOST.session.end(); }).catch(() => {});
    await L.ctx.close();

    // ---- v234: placed once the headset lies still; a move while measuring recorded and flagged; a plan's borrowed settings
    const M = await fresh('moving', { shake: true }), HS3 = M.hs;
    await M.p.evaluate(() => HOST.bench.test({ stillMax: 9000 }));
    const segOf = x => { const J = x.code === 0 ? jobOf(x) : {}; return { J, g: J.result && J.result.steps[0] && J.result.steps[0].out }; };
    // moving for the first seconds, then lying still 0.2 m higher: placed only then, from there
    // (moving from before the job is taken until 2 s after it began)
    await M.p.evaluate(() => { const K = window.__shake; K.forever = true; K.rest = [0.1, 0.2, -0.1]; });
    const stJob = benchAsync(['send', 'measure', 'sec=1', '--hs', HS3, '--json'], { timeout: 200 });
    await M.p.waitForFunction(() => !!HOST.bench.state().job, null, { timeout: 60000, polling: 50 });
    await M.p.evaluate(() => { const K = window.__shake; K.until = performance.now() + 2000; K.forever = false; });
    let rm = await stJob;
    let sm = segOf(rm);
    const v1 = sm.g && sm.g.view;
    ok(rm.code === 0 && v1 && v1.applied && v1.still === true && v1.wait > 1.5 && Math.abs(v1.y - 1.8) < 0.02 && v1.moved && v1.moved.m < 0.02, 'a headset that moves for the first seconds: placed only once it lay still, from where it lay (' + JSON.stringify(v1 || whyNot(rm, sm.J)) + ')');
    // never lying still: placed anyway after stillMax, still: false, and the stretch's move flagged
    await M.p.evaluate(() => { window.__shake.forever = true; });
    rm = bench(['send', 'measure', 'sec=1', '--hs', HS3, '--json'], { timeout: 200 });
    sm = segOf(rm);
    const v2 = sm.g && sm.g.view;
    await M.p.evaluate(() => { window.__shake.forever = false; window.__shake.until = 0; });
    const sh2 = sm.J.id ? bench(['show', sm.J.id]).out : '';
    ok(rm.code === 0 && v2 && v2.applied && v2.still === false && v2.wait >= 8 && /STILL MOVED/.test(sh2), 'a headset that never lies still: placed anyway after the wait, still: false, said by show (' + JSON.stringify(v2 || whyNot(rm, sm.J)) + ')');
    // still when placed, moved while measuring: recorded and flagged
    const mvJob = benchAsync(['send', 'measure', 'sec=4', '--hs', HS3, '--json'], { timeout: 200 });
    await M.p.waitForFunction(() => !!HOST.bench.state().job && HOST.xr.benchMoveOn(), null, { timeout: 60000, polling: 50 });
    await M.p.evaluate(() => { window.__shake.until = performance.now() + 1000; });
    rm = await mvJob;
    sm = segOf(rm);
    const v3 = sm.g && sm.g.view, sh3 = sm.J.id ? bench(['show', sm.J.id]).out : '';
    ok(rm.code === 0 && v3 && v3.still === true && v3.moved && v3.moved.m > 0.02 && /MOVED/.test(sh3) && /The headset moved while measuring/.test(sh3), 'a move during a measure: recorded in the segment\'s view and flagged by show (' + JSON.stringify(v3 && v3.moved) + ')');
    // a plan's borrowed settings: in force while it measures, the owner's occlusion for its one stretch, all back after
    await M.p.evaluate(async () => { await HOST.mods.load('occlusion'); HOST.occlusion.set('depth'); HOST.xr.setAuto(true); HOST.xr.setHz(90); HOST.xr.setFps(true); HOST.xr.setFov('auto'); });
    const mine = () => M.p.evaluate(() => ({ occl: HOST.occlusion.own(), auto: HOST.xr.auto(), hz: HOST.xr.hz(), fps: HOST.xr.fps(), fov: HOST.xr.fov() }));
    const own0 = await mine();
    const fairPlan = path.join(SHOTS, 'test-fair.json');
    fs.writeFileSync(fairPlan, JSON.stringify({ v: 1, label: 'borrowed', need: 'xr', limit: 300, with: plans[1].with, steps: [{ cmd: 'measure', sec: 2, name: 'chapter' }, { cmd: 'set', name: 'occl', value: 'own' }, { cmd: 'measure', sec: 1, name: 'occlusion on' }, { cmd: 'set', name: 'occl', value: 'off' }] }));
    const fj = benchAsync(['run', fairPlan, '--hs', HS3], { timeout: 200 });
    await M.p.waitForFunction(() => { const s = HOST.bench.state(); return s.job && s.job.step === 0 && HOST.xr.benchMoveOn(); }, null, { timeout: 60000, polling: 50 });
    const own1 = await mine();
    const fr = await fj;
    const fid = (fr.err.match(/Queued: (\S+)/) || [])[1], fsh = fid ? bench(['show', fid, '--json']) : { code: 1 }, FJ = fsh.code === 0 ? jobOf(fsh) : {};
    const fs1 = FJ.result ? FJ.result.steps : [];
    const own2 = await mine();
    ok(own1.occl === 'off' && own1.auto === false && own1.hz === 120 && own1.fps === false && own1.fov === 'story', 'while the plan measures its borrowed settings are in force (' + JSON.stringify({ own0, own1 }) + ')');
    ok(fr.code === 0 && fs1.length === 4 && fs1[0].out.occl === 'off' && fs1[0].out.auto === false && fs1[2].out.occl === 'depth' && /3 measure occlusion on NOT COMPARABLE/.test(fr.out) && !/1 measure chapter NOT/.test(fr.out) && /Not comparable with/.test(fr.out), 'the stretch with the owner\'s own occlusion is measured so and flagged as not comparable by show (' + JSON.stringify(fs1.map(x => x.out && [x.out.occl, x.out.auto])) + ')');
    ok(JSON.stringify(own2) === JSON.stringify(own0) && !(await M.p.evaluate(() => localStorage.getItem('benchBorrow'))), 'after the plan every borrowed setting is the owner\'s own again (' + JSON.stringify(own2) + ')');
    await M.p.evaluate(() => HOST.session && HOST.session.end()).catch(() => {});
    await M.ctx.close();
  }


  // ------------------------------------------------------------ refusals
  r = bench(['status'], { token: '' });
  ok(r.code === 2 && /wants its password/.test(r.err), 'without the password: exit 2, the relay wants its password');
  const R2 = await relay(['--token', PASS]);
  r = bench(['status'], { relay: `http://127.0.0.1:${R2.port}` });
  ok(r.code === 2 && /has no bench/.test(r.err), 'a relay without --bench: exit 2, this relay has no bench');
  // a shared room (v239, the owner: "make it exit a room when bench mode starts"): a pretend headset's page whose address
  // names a room does not join it, says so and takes a job; joined with bench mode off, switching it on leaves the room with
  // the room kept here not marked left; a room joined by hand while bench mode is on is left; a remembered room is not
  // joined again by itself while bench mode is on, and is once bench mode is off (the owner's rooms as they were)
  {
    const FMT = /const FORMAT = '([^']+)'/.exec(fs.readFileSync(path.join(ROOT, 'shared.js'), 'utf8').slice(0, 6000))[1];
    const room = await fetch(BASE + '/api/rooms', { method: 'POST', headers: { Authorization: 'Bearer ' + PASS, 'Content-Type': 'application/json' }, body: JSON.stringify({ app: 'networks', version: FMT }) }).then(x => x.json()).catch(() => ({}));
    let code = room.code || '';
    const RM = await page(`${BASE}/index.html#s=${code}&dev=on&bench=on&benchplan=none`, { tag: 'room', viewport: { width: 640, height: 400 } });
    await waitPhase(RM.p, 'enter').catch(() => {});
    await sleep(1500);
    const room0 = () => RM.p.evaluate(c => ({ code: HOST.collab.code, status: HOST.collab.status, s: HOST.bench ? HOST.bench.state() : {}, why: HOST.bench ? HOST.bench.state().why : '', hash: location.hash, kept: (() => { try { return JSON.parse(localStorage.getItem('collabRoom.' + c) || 'null'); } catch (e) { return 'bad'; } })(),
      log: window.__collabLog.filter(e => /bench|rejoin|join|leave/.test(e.ev)).map(e => e.ev + (e.code ? ' ' + e.code : '')).slice(-8) }), code);
    let a = await room0();
    ok(/^[A-Z]{3}$/.test(code) && !a.code && a.s.phase === 'enter' && a.why === 'did not join room ' + code + ' (bench mode never runs in a shared room)' && !/s=/.test(a.hash), 'the address names a room, bench mode on: not joined, said in the why, the room gone from the address (' + JSON.stringify(a) + ')');
    r = bench(['status']);
    ok(r.code === 0 && r.out.includes('did not join room ' + code), 'bench.mjs status shows it (' + r.out.split('\n').filter(l => l.includes(a.s.hs)).join(' ') + ')');
    r = bench(['send', 'report', '--need', 'page', '--hs', a.s.hs, '--json'], { timeout: 120 });
    j = r.code === 0 ? jobOf(r) : {};
    ok(r.code === 0 && j.result && j.result.ok && j.result.steps[0].out && j.result.steps[0].out.left && j.result.steps[0].out.left.code === code, 'and it takes a job; its report names the room (' + whyNot(r, j) + ')');
    // a room started here with bench mode off (so it is kept with its own id and would be joined again by itself), then
    // bench mode switched on (as the Debug tab does)
    await RM.p.evaluate(() => { HOST.bench.set(false); HOST.collab.create(); });
    await RM.p.waitForFunction(() => /^[A-Z]{3}$/.test(HOST.collab.code) && HOST.collab.status === 'open' && typeof HOST.collab.val('rid') === 'string', null, { timeout: 30000, polling: 250 }).catch(() => {});
    code = await RM.p.evaluate(() => HOST.collab.code);
    // (the room kept here with its id, its network and relay: a relay's room is written here 2 s after a change)
    await RM.p.waitForFunction(c => { try { const k = JSON.parse(localStorage.getItem('collabRoom.' + c) || 'null'); return !!(k && k.net && k.relay && k.keys && k.keys.rid); } catch (e) { return false; } }, code, { timeout: 30000, polling: 250 }).catch(() => {});
    a = await room0();
    const inRoom = /^[A-Z]{3}$/.test(code) && a.code === code && a.status === 'open';
    await RM.p.evaluate(() => HOST.bench.set(true));
    await sleep(300);
    a = await room0();
    ok(inRoom && !a.code && /^left room /.test(a.why) && a.s.phase !== 'held' && a.kept && !a.kept.left && a.log.some(l => l === 'bench leave ' + code), 'in a room, bench mode switched on: the room left at once with its own leave, said, the room kept here not marked left (' + JSON.stringify({ inRoom, a }) + ')');
    r = bench(['send', 'report', '--need', 'page', '--hs', a.s.hs, '--json'], { timeout: 120 });
    j = r.code === 0 ? jobOf(r) : {};
    ok(r.code === 0 && j.result && j.result.ok, 'and then takes a job (' + whyNot(r, j) + ')');
    // (a step sent --to adb is the helper's alone: this page, asking all the while, never takes it)
    const aj = await fetch(BASE + '/api/bench/jobs', { method: 'POST', headers: { Authorization: 'Bearer ' + PASS, 'Content-Type': 'application/json' }, body: JSON.stringify({ to: 'adb', hs: a.s.hs, steps: [{ cmd: 'open' }] }) }).then(x => x.json()).catch(() => ({}));
    await sleep(4000);
    const ajs = aj.id ? await fetch(BASE + '/api/bench/jobs/' + aj.id, { headers: { Authorization: 'Bearer ' + PASS } }).then(x => x.json()).catch(() => ({})) : {};
    ok(ajs.state === 'queued', 'an open sent --to adb is not taken by the page (' + ajs.state + ')');
    if (aj.id) await fetch(BASE + '/api/bench/jobs/' + aj.id + '/delete', { method: 'POST', headers: { Authorization: 'Bearer ' + PASS, 'Content-Type': 'application/json' }, body: '{}' }).catch(() => {});
    // a room joined by hand while bench mode is on: left within a few seconds
    await RM.p.evaluate(c => HOST.collab.join(c), code);
    await RM.p.waitForFunction(() => !HOST.collab.code, null, { timeout: 10000, polling: 200 }).catch(() => {});
    a = await room0();
    ok(!a.code && a.log.filter(l => l === 'bench leave ' + code).length >= 2, 'a room joined by hand while bench mode is on is left (' + JSON.stringify(a.log) + ')');
    await RM.p.screenshot({ path: path.join(SHOTS, 'bench-room-left.png') });
    // a remembered room: the page opened again with no room in its address, bench mode on: not joined by itself
    await RM.p.goto(`${BASE}/index.html#dev=on&bench=on&benchplan=none`); await RM.p.reload();
    await waitPhase(RM.p, 'enter').catch(() => {});
    await sleep(8000);
    a = await room0();
    ok(!a.code && a.kept && !a.kept.left && a.kept.keys && a.kept.keys.rid && a.kept.net && !a.log.some(l => /^join/.test(l)), 'a remembered room is not joined again by itself while bench mode is on (' + JSON.stringify(a) + ')');
    // bench mode off and the page opened again: the room joined again by itself, as before (nothing stored changed)
    await RM.p.evaluate(() => HOST.bench.set(false));
    await RM.p.goto(`${BASE}/index.html#dev=on`); await RM.p.reload();
    const back = await RM.p.waitForFunction(c => typeof HOST !== 'undefined' && HOST.collab && HOST.collab.code === c, code, { timeout: 40000, polling: 250 }).then(() => true, () => false);
    ok(back, 'with bench mode off the remembered room is joined again by itself as before (' + JSON.stringify(await room0().catch(e => String(e))) + ')');
    await RM.p.evaluate(() => HOST.collab.leave()).catch(() => {});
    await RM.ctx.close();
  }
  // the main site (its host mapped to this machine): held, no ask
  const MS = await page(`http://stories.lbi-netmed.com:${R.port}/index.html#dev=on&bench=on&benchplan=none`, { tag: 'main', viewport: { width: 640, height: 400 }, xr: false });
  await MS.p.waitForFunction(() => typeof HOST !== 'undefined' && HOST.bench && HOST.bench.state().phase === 'held', null, { timeout: 60000 }).catch(() => {});
  const ms = await state(MS.p);
  ok(ms && ms.phase === 'held' && ms.why === 'main site', 'on the main site\'s host bench mode is held (' + JSON.stringify(ms && { phase: ms.phase, why: ms.why }) + ')');
  ok(!/bench \S+ listening/.test(R.out.split('\n').filter(l => l.includes(ms ? ms.hs : '-')).join('\n')), 'the main site\'s page never asked the relay');
  await MS.ctx.close();
  // ------------------------------------------------------------ script jobs (SPEC 14): a relay with --bench-scripts
  {
    const NOTES2 = fs.mkdtempSync(path.join(os.tmpdir(), 'bench-notes-'));
    notesDirs.push(NOTES2);
    const RS = await relay(['--bench', '--bench-scripts', '--token', PASS, '--notes', NOTES2]);
    const SB = `http://127.0.0.1:${RS.port}`, so = { relay: SB };
    const SP = await page(`${SB}/index.html#dev=on&bench=on&benchplan=none`, { tag: 'scripts', viewport: { width: 640, height: 400 }, xr: false });
    await waitPhase(SP.p, 'enter');
    r = bench(['status'], so);
    ok(/Script jobs: on/.test(r.out), 'status says script jobs are on');
    r = bench(['script', scriptFile('test-ok.js', 'await api.frames(2);\napi.log("QLOGQ");\nreturn { story: api.story(), session: api.session(), n: args.n * 2, mode: api.app().mode };\n'), '--args', '{"n":21}', '--open', 'airports', '--need', 'page', '--json'], { ...so, timeout: 200 });
    j = r.code === 0 ? jobOf(r) : {};
    const so1 = j.result && j.result.steps[1] && j.result.steps[1].out;
    ok(r.code === 0 && j.steps.length === 2 && j.steps[1].cmd === 'script' && so1 && so1.n === 42 && so1.story === 'airports' && so1.session === '' && Array.isArray(so1.log) && so1.log[0] === 'QLOGQ', 'a script with --open and --args runs on the page with the probe\'s api and returns its JSON (' + JSON.stringify(so1 || r.err.slice(-200)) + ')');
    const okId = j.id;
    r = bench(['show', okId], so);
    ok(r.code === 0 && /\| 2 \| script \| yes/.test(r.out) && r.out.includes('"n":42') && /Script code: step 2: \d+ B, sha256 [0-9a-f]{12}/.test(r.out), 'bench.mjs show prints the script step\'s out and its code\'s length and hash');
    r = bench(['script', scriptFile('test-throw.js', 'throw new Error("QBOOMQ");'), '--need', 'page', '--json'], so);
    j = r.code === 1 ? jobOf(r) : {};
    ok(r.code === 1 && j.state === 'failed' && j.result.steps[0].err === 'the script threw: QBOOMQ', 'a throwing script fails its step with the message (' + (j.result ? j.result.steps[0].err : r.err.slice(-200)) + ')');
    r = bench(['script', scriptFile('test-syntax.js', 'return {'), '--need', 'page', '--json'], so);
    j = r.code === 1 ? jobOf(r) : {};
    ok(r.code === 1 && /^the script does not compile: /.test(j.result && j.result.steps[0].err), 'a script that does not compile fails its step saying so (' + (j.result ? j.result.steps[0].err : r.err.slice(-200)) + ')');
    const t0 = Date.now();
    r = bench(['script', scriptFile('test-slow.js', 'try { await api.wait(4000); } catch (e) { window.__benchLate = e.message; return null; }\nwindow.__benchLate = \'went on\';\nreturn { late: true };'), '--limit', '2', '--need', 'page', '--json'], so);
    j = r.code === 1 ? jobOf(r) : {};
    ok(r.code === 1 && j.state === 'failed' && /^timed out after 2 s$/.test(j.result.steps[0].err) && Date.now() - t0 < 25000, 'a script over its own limit fails softly: timed out after 2 s (' + (j.result ? j.result.steps[0].err : r.err.slice(-200)) + ')');
    r = bench(['script', scriptFile('test-after.js', 'return { after: true };'), '--need', 'page', '--json'], so);
    ok(r.code === 0 && jobOf(r).result.steps[0].out.after === true, 'the page takes the next script job after the slow one');
    const late = await SP.p.waitForFunction(() => window.__benchLate, null, { timeout: 8000 }).then(h => h.jsonValue()).catch(() => '');
    ok(late === 'the step ended', 'a script past its step\'s limit gets no more api: its next wait throws the step ended (' + late + ')');
    // a plan whose script step names a file beside it
    fs.writeFileSync(path.join(SHOTS, 'test-script-plan.json'), JSON.stringify({ v: 1, label: 'script plan', need: 'page', steps: [{ cmd: 'report' }, { cmd: 'script', file: 'test-after.js' }] }));
    r = bench(['run', path.join(SHOTS, 'test-script-plan.json')], so);
    ok(r.code === 0 && /\| 2 \| script \| yes/.test(r.out) && r.out.includes('"after":true'), 'a plan with a script step naming a file: run, done');
    r = bench(['jobs'], so);
    ok(r.code === 0 && /step 1: \d+ B [0-9a-f]{12}/.test(r.out) && !r.out.includes('new Error("QBOOMQ")') && !r.out.includes('args.n'), 'bench.mjs jobs names a script by length and hash, not its text');
    // the page's own check: the relay it took the job from must say scripts are on (its ping answered as an older relay's)
    await SP.p.route('**/api/ping', async route => { const res = await route.fetch(); const b = await res.json(); b.benchScripts = false; await route.fulfill({ response: res, json: b }); });
    r = await benchAsync(['script', scriptFile('test-refused.js', 'return { ran: true };'), '--need', 'page', '--json'], so);
    j = r.code === 1 ? jobOf(r) : {};
    ok(r.code === 1 && /scripts are off at this relay/.test(j.result && j.result.steps[0].err) && !j.result.steps[0].out, 'the page refuses a script when the relay\'s ping says scripts are off (' + (j.result ? j.result.steps[0].err : r.err.slice(-200)) + ')');
    await SP.p.unroute('**/api/ping');
    ok(!/QBOOMQ|QLOGQ|api\.wait|args\.n/.test(RS.out) && !RS.out.includes(PASS) && /bench job \S+ queued \d+ steps/.test(RS.out), 'the scripts relay\'s log holds no code and no password');
    await SP.ctx.close();
  }
  await wholeLive();
  console.log('-- three (' + el() + ')');
  await threeChecks();
  await threeLive();

  await autoSections();

  console.log('-- short (' + el() + ')');
  await shortRound();
  await studioSection();
  console.log('-- datanet (' + el() + ')');
  await datanetSection();
  console.log('-- floor (' + el() + ')');
  await floorSection();
  console.log('-- start (' + el() + ')');
  await startRound();
  console.log('-- folder (' + el() + ')');
  await folderRound();
  await shorterLoop();
  console.log('-- idle-empty (' + el() + ')');
  await idleEmptyRound();

  // a page with bench mode waiting for the headset view, as a person sees it
  const PG = await page(`${BASE}/index.html#airports&dev=on&bench=on&benchplan=none`, { tag: 'small', viewport: { width: 640, height: 400 } });
  await waitPhase(PG.p, 'enter');
  await sleep(2000);
  await PG.p.screenshot({ path: path.join(SHOTS, 'bench-page-enter.png') });
  // switched off from the bar
  await PG.p.click('#benchOff');
  const off = await PG.p.evaluate(() => ({ s: HOST.bench.state(), bar: document.getElementById('benchBar').hidden, kept: localStorage.getItem('benchOn') }));
  ok(!off.s.on && off.s.phase === 'off' && off.bar && !off.kept, 'Switch off on the bar: off, the bar gone, nothing kept');

  ok(errors.length === 0, 'console.error clean' + (errors.length ? ': ' + errors.slice(0, 5).join(' | ') : ''));
  console.log('pictures: ' + [eyeFile, path.join(SHOTS, 'bench-page-enter.png'), path.join(SHOTS, 'bench-room-left.png'), path.join(SHOTS, 'bench-headset-page.png')].join(', '));
} catch (e) {
  if (e !== ONLY_DONE) { failed++; console.log('  FAIL (threw)', e && e.stack || e); }
} finally {
  await browser.close().catch(() => {});
  for (const p of procs) if (p.exitCode === null) p.kill();
  for (const d of [NOTES, ...notesDirs]) fs.rmSync(d, { recursive: true, force: true });
}
console.log(`\n${passed} checks passed, ${failed} failed (${el()})`);
process.exit(failed ? 1 : 0);
