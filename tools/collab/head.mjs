// The room test's shared part (tools/collab.mjs runs the rounds in tools/collab/; README.md there): the run's state
// (OPT, shots, check, round, the rounds' list def), the browser, the relays, the pages and the helpers more than one round
// uses. It reads no flag while it loads: configure(opt) sets OPT and shots before any round runs.
import { spawn } from 'child_process';
import http from 'http';
import path from 'path';
import fs from 'fs';
import { fileURLToPath, pathToFileURL } from 'url';
import { launch, launchArgs, setTestPage } from '../lib/browser.mjs';
import { routeThree, threeArg, threeRev } from '../lib/three.mjs';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const argv = process.argv.slice(2);
// (three.js stage 1, plan row TJ) --three 128: every page's /three.min.js answered with r128 (three-r128.min.js) and
// three-compat.js, and the performer's three.js in Node the same copy (THREE_REV likewise; 187, the default since the flip,
// routes nothing)
const THREE_REV = threeArg(argv) ?? threeRev();
// (the browser's launch: tools/lib/browser.mjs's rooms profile: software graphics; peer to peer, host candidates as plain
// addresses, not mDNS names, and links between pages on this machine; the fake microphone, granted without asking: the
// studio's voice recorded with a movement, v125)
const LAUNCH_ARGS = launchArgs('rooms');
// (let: a browser that died under a round, as one did on a machine running out of memory, is launched again for the
// next round by round(), so one crash does not fail every round after it)
let browser = null;
// every device starts with the room's automatic All stories circles off (a page's arc in a room with no stations, the
// first headset's circle: v109), as installXR turns the first headset's off: only the All stories round asks for them
// ({ arc: true } with a context's options, or open(hash, size, true)). Likewise every device starts with a room that never
// wrote look's ask walking into its circles, as before v120 (collabAskDefault = walk), since nearly every round walks in:
// only the round of the circles asked first takes the new default ({ ask: true }, or open(hash, size, arc, true)). And every
// device starts with the headsets' welcome (v124, Getting around: once a session, in front of the headset) off, so a
// pretend headset's view and its notices are as before (the notice The menu shows instead); installXR turns it on for a
// session that asks ({ welcome: true }: the narration round's)
async function launchBrowser() {
  browser = await launch('rooms');
  const newContext = browser.newContext.bind(browser);
  browser.newContext = async (o = {}) => {
    const { arc, ask, welcome, studioTex = 'img2', ...rest } = o, ctx = await newContext(rest);
    await routeThree(ctx, THREE_REV, root);
    // (and the studio's textures JPEG/PNG at most 2,048 px, as the rounds written before v151 expect: a page makes KTX2 by
    // default, which their plain GLTFLoader cannot read back)
    // (the test page's settings, tools/lib/browser.mjs; turning by steps)
    await setTestPage(ctx, { collabAutoAll: arc ? null : 'off', collabAskDefault: ask ? null : 'walk', collabAutoWelcome: welcome ? null : 'off', xrTurn: 'steps', studioTexKind: studioTex || null });
    return ctx;
  };
}
const fails = [], errors = [];
const check = (name, ok, detail) => {
  console.log((ok ? 'ok   ' : 'FAIL ') + name + (!ok && detail ? ': ' + detail : ''));
  if (!ok) fails.push(name);
};
// every round runs through round(): a thrown error there is that round's FAIL (with the error), and the next round still
// runs; the end says how many rounds and checks failed (rounds: { name, ok, s, threw })
const rounds = [];
async function round(name, fn) {
  const f0 = fails.length, t0 = Date.now();
  let threw = false;
  console.log('---- ' + name);
  if (!browser.isConnected()) { console.log('     (the browser had died: launched again for this round)'); await launchBrowser(); }
  if (relay && relay.exitCode !== null) { console.log('     (the main relay had stopped: started again on its port for this round)'); await startRelay(port).catch(e => console.log('     (it could not start: ' + e.message + ')')); }
  try { await fn(); } catch (e) { threw = true; console.log('FAIL ' + name + ' threw: ' + ((e && (e.stack || e.message)) || e)); fails.push(name + ' threw'); }
  rounds.push({ name, ok: fails.length === f0, s: Math.round((Date.now() - t0) / 1000), threw });
}
const sleep = ms => new Promise(r => setTimeout(r, ms));
const near = (a, b, tol) => a.length === b.length && a.every((v, i) => Math.abs(v - b[i]) <= tol);
const dist = (a, b) => Math.hypot(...a.map((v, i) => v - b[i]));
const fmt = a => '[' + a.map(v => (+v).toFixed(4)).join(', ') + ']';
const r3 = x => Math.round(x * 1000) / 1000;
const angle = (a, b) => { let d = Math.abs(a - b) % (2 * Math.PI); return d > Math.PI ? 2 * Math.PI - d : d; };

// ---- the relay
let relay = null, port = 0;
function startRelay(p) {
  return new Promise((res, rej) => {
    const r = spawn(process.execPath, ['relay/server.mjs', '--port', String(p || 0), '--static', '.', '--quiet'], { cwd: root });
    let out = '';
    const t = setTimeout(() => rej(new Error('the relay did not start: ' + out)), 10000);
    r.stdout.on('data', d => {
      out += d;
      const m = /listening on http:\/\/[^:]+:(\d+)/.exec(out);
      if (m) { clearTimeout(t); port = +m[1]; relay = r; res(r); }
    });
    r.stderr.on('data', d => { out += d; });
    r.on('exit', c => { if (!port) rej(new Error('the relay stopped (' + c + '): ' + out)); });
  });
}
const stopRelay = () => new Promise(res => { if (!relay) return res(); relay.once('exit', res); relay.kill('SIGTERM'); relay = null; });
const base = () => `http://127.0.0.1:${port}/`;
const roomInfo = async code => (await fetch(base() + 'api/rooms/' + code)).json();

// ---- pages: each in its own browser context (its own storage, like separate devices)
async function open(hash, size, arc, ask) {
  // (arc: the room's automatic All stories circles on; ask: a room that never wrote look's ask asks first, v120's default)
  const ctx = await browser.newContext({ viewport: size || { width: 640, height: 400 }, arc: !!arc, ask: !!ask });
  const page = await ctx.newPage();
  page.on('pageerror', e => errors.push(e.stack || e.message));
  page.on('console', m => { if (m.type() === 'error' && !/404|Failed to load resource/.test(m.text())) errors.push(m.text()); });
  await page.goto(base() + 'index.html' + hash, { timeout: 90000 });   // (pages already open draw in software: a busy machine loads slowly)
  await page.waitForFunction(() => typeof HOST !== 'undefined' && HOST.collab, null, { timeout: 90000, polling: 100 });
  return page;
}
const until = (page, fn, arg, ms) => page.waitForFunction(fn, arg, { timeout: ms || 1000, polling: 30 }).then(() => true, () => false);
const peek = (page, src) => page.evaluate(s => HOST.cur.peek(s), src);
const ready = (page, key, ms) => until(page, k => HOST.curKey === k && HOST.cur && HOST.cur.peek('typeof ST !== "undefined" && ST.items.length > 0') &&
  (!HOST.cur.collab || HOST.collab.internals().ready), key, ms || 40000);
const clockOf = page => peek(page, '[APP.mode, APP.playing, APP.t]');
const stateOf = page => page.evaluate(() => JSON.stringify(HOST.cur.collab.state()));
const stationOf = (page, story) => page.evaluate(k => (HOST.collab.stations().find(s => s.story === k) || {}).id, story);
const HOME = '198.51.100.7', AWAY = '203.0.113.50', DAY = 86400000;
const FORMAT = /const FORMAT = '([^']+)'/.exec(fs.readFileSync(path.join(root, 'shared.js'), 'utf8'))[1];
// whether this copy lists the spaceship extra (extras/index.json, served by the relay)
const shipsHere = async () => { try { const r = await fetch(base() + 'extras/index.json', { cache: 'no-store' }); const j = r.ok ? await r.json() : null; return !!(j && Array.isArray(j.extras) && j.extras.some(m => m && m.key === 'ships')); } catch (e) { return false; } };
const roomInfo2 = async (b, code) => (await fetch(b + 'api/rooms/' + code)).json();
function writer(code, id) {
  const W = { id, sets: [], cid: 0, ws: new WebSocket(`ws://127.0.0.1:${port}/api/ws?room=${code}&id=${id}&proto=1`) };
  W.open = new Promise((res, rej) => { W.ws.onopen = res; W.ws.onerror = () => rej(new Error('the writer\'s socket failed')); });
  W.ws.onmessage = e => { let m = null; try { m = JSON.parse(e.data); } catch (err) { return; } if (m && m.t === 'set') W.sets.push({ at: Date.now(), by: m.by, batch: m.batch || [] }); };
  W.open.then(() => W.ws.send(JSON.stringify({ t: 'hello', name: 'Spinner', color: '#ff7a59', kind: 'ar', here: true, version: FORMAT, proto: 1, dev: 'headset' })), () => {});
  W.set = (k, v) => { if (W.ws.readyState === 1) W.ws.send(JSON.stringify({ t: 'set', batch: [[k, v]], cid: 'w' + ++W.cid })); };
  W.fx = (k, v) => { if (W.ws.readyState === 1) W.ws.send(JSON.stringify({ t: 'fx', k, v })); };
  W.close = () => { try { W.ws.close(1000); } catch (e) { /* closed */ } };
  return W;
}
// a relay of a round's own on a free port (the system's: --port 0, its number read from the relay's own line; v226 and
// before scanned 20 ports up from a fixed number, so two runs on one machine could meet)
async function relayOn(args, env) {
  const R = { proc: null, port: 0, out: '' };
  const ok = await new Promise(res => {
    R.proc = spawn(process.execPath, ['relay/server.mjs', '--port', '0', '--host', '127.0.0.1', ...args],
      { cwd: root, env: { ...process.env, RELAY_ARGS: '', COLLAB_TOKEN: '', COLLAB_SCENES: '', ...env } });
    const t = setTimeout(() => res(false), 15000);
    R.proc.stdout.on('data', d => { R.out += d; const m = !R.port && /listening on http:\/\/[^:]+:(\d+)/.exec(R.out); if (m) { R.port = +m[1]; clearTimeout(t); res(true); } });
    R.proc.stderr.on('data', d => { R.out += d; });
    R.proc.on('exit', () => { clearTimeout(t); res(false); });
  });
  if (ok) return R;
  if (R.proc.exitCode === null) R.proc.kill();
  throw new Error('the relay did not start: ' + R.out);
}
// a port free now (the system's), for a server that must come back on the same one
const freePort = () => new Promise((res, rej) => { const v = http.createServer(); v.on('error', rej); v.listen(0, '127.0.0.1', () => { const p = v.address().port; v.close(() => res(p)); }); });
const relayOff = R => new Promise(r => { if (!R || !R.proc || R.proc.exitCode !== null) return r(); R.proc.once('exit', r); R.proc.kill(); });
const ANDROID_UA = 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Mobile Safari/537.36';
const QUEST_UA = 'Mozilla/5.0 (X11; Linux x86_64; Quest 3) AppleWebKit/537.36 (KHTML, like Gecko) OculusBrowser/40.2.0.4.30 SamsungBrowser/4.0 Chrome/130.0.0.0 VR Safari/537.36';
// a page as a device: its user agent, and navigator.xr pretending immersive-ar is offered (ar); requestSession records what
// it is asked for and gives the page's pretend session (installXR), and every set and fx the page sends is recorded
async function openDevice(hash, size, ua, ar) {
  const phone = ua === ANDROID_UA, ctx = await browser.newContext({ viewport: size, userAgent: ua, isMobile: phone, hasTouch: phone });
  await ctx.addInitScript(ar => {
    const fake = { isSessionSupported: m => Promise.resolve(m === 'immersive-ar' ? ar : false), addEventListener() {}, removeEventListener() {},
      requestSession: (m, init) => {
        const r = init && init.domOverlay && init.domOverlay.root;
        (window.__xrAsks = window.__xrAsks || []).push({ m, feats: (init && init.optionalFeatures) || [], root: r ? r.id : '', depth: !!(init && init.depthSensing) });
        const X = window.__xr;
        return X && X.session ? Promise.resolve(X.session) : Promise.reject(new DOMException('no pretend session', 'NotSupportedError'));
      } };
    try { Object.defineProperty(Navigator.prototype, 'xr', { get: () => fake, configurable: true }); } catch (e) { /* kept */ }
    const s0 = WebSocket.prototype.send;
    WebSocket.prototype.send = function (d) {
      try { const m = JSON.parse(d); if (m && (m.t === 'set' || m.t === 'fx')) (window.__sent = window.__sent || []).push({ t: m.t, k: m.k || '', keys: m.batch ? m.batch.map(p => p[0]) : [], at: performance.now() }); } catch (e) { /* not ours */ }
      return s0.call(this, d);
    };
  }, ar);
  const page = await ctx.newPage();
  page.on('pageerror', e => errors.push(e.stack || e.message));
  page.on('console', m => { if (m.type() === 'error' && !/404|Failed to load resource/.test(m.text())) errors.push(m.text()); });
  await page.goto(base() + 'index.html' + hash, { timeout: 90000 });
  await page.waitForFunction(() => typeof HOST !== 'undefined' && HOST.collab, null, { timeout: 90000, polling: 100 });
  return page;
}
// ---- the run's flags, the rounds' list and the repository's files (tools/collab/README.md)
// (set once by the runner, configure(opt), before any round runs: a round reads OPT and shots only while it runs)
let OPT = null, shots = '';
const configure = opt => { OPT = opt; shots = opt.shots || ''; };
const setPort = p => { port = p; };   // (a round that moves the main relay's port: recall)
// a file of the repository by its path from the root (the rounds' own dynamic imports)
const fromRoot = rel => pathToFileURL(path.join(root, rel)).href;
// the rounds' list: each round file registers itself once, def(id, { flag, flagId, about, main, stories, options }, run),
// with its file's name (from the call's stack: the runner runs them in the order of their files' names)
const defs = [];
const def = (id, o, run) => {
  const file = (/\/collab\/(\d\d[\w-]*)\.mjs:/.exec(new Error().stack.split('\n').slice(2).join('\n')) || [])[1] || '';
  defs.push(Object.assign({ flag: null, flagId: null, about: '', main: false, stories: false, options: [] }, o, { id, run, file }));
};
export { ANDROID_UA, AWAY, DAY, FORMAT, HOME, LAUNCH_ARGS, OPT, QUEST_UA, THREE_REV, angle, base, browser, check, clockOf, configure, def, defs, dist, errors, fails, fmt, freePort, fromRoot, launchBrowser, near, open, openDevice, peek, port, r3, ready, relayOff, relayOn, roomInfo, roomInfo2, root, round, rounds, setPort, shipsHere, shots, sleep, startRelay, stateOf, stationOf, stopRelay, until, writer };
