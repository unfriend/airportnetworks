// The notebook's test (tools/bench/SPEC.md 30.1): node tools/notes/test.mjs [--shots <dir>]
// The replay snapshot (SPEC 24.2) and the test list (SPEC 28.2, 28.4). Starts two relays of its own (relay/server.mjs on
// free ports, loopback only, --static . --notes <a temporary folder> --token <random>): one with --bench, one without.
// Opens the app in headless Chromium as the smoke test's pretend Quest (tools/smoke.mjs's XR_SEAT and FPS_FAKE, read out
// of it as tools/bench/test.mjs reads them; its frames driven by a timer) at #hello&dev=on, the microphone Chromium's fake
// one. Checks: the snapshot's fields and its head relative to GL.rig; null with developer mode off, in a room (a stand-in:
// HOST.collab's code), on the main site's host (mapped to this machine), while a bench job runs (a stand-in for
// HOST.bench.hold), with devReplay off, and on a relay whose ping lacks bench; a note recorded in the session carries it,
// and the notes list says so; devReplay off drops it from a note still in the outbox; a relay without --bench keeps a note
// without it. The test list: the page's dialog lists whatsnew.json's lines (their ids as bench.mjs checks makes them), a
// mark kept in devChecks with nothing posted for a pass, a fail's voice note carries check and the notes list shows it;
// the headset menu's page opens from the Debug tab, its buttons mark, and the Debug tab is as tall with Test list as
// without it. console.error must stay clean. Needs Playwright (PLAYWRIGHT_MODULE, CHROMIUM_PATH as tools/smoke.mjs).
// Exits 1 on a failure. --shots: the menu's Test list page and the page's dialog as PNGs.
import { spawn, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { fingerprint } from '../bench/cmd/lib.mjs';

const arg = n => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : ''; };
const SHOTS = arg('--shots');
if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });
const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.resolve(HERE, '..', '..');
const sleep = ms => new Promise(r => setTimeout(r, ms));
let passed = 0, failed = 0;
const ok = (c, what) => { if (c) { passed++; console.log('  ok  ', what); } else { failed++; console.log('  FAIL', what); } };
const T0 = Date.now(), el = () => ((Date.now() - T0) / 1000).toFixed(0) + ' s';

// ---- relays (killed in the finally, as relay/test.mjs and tools/bench/test.mjs do)
const procs = [], dirs = [];
async function relay(args) {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'notes-test-')); dirs.push(d);
  const p = spawn(process.execPath, [path.join(ROOT, 'relay', 'server.mjs'), '--port', '0', '--host', '127.0.0.1', '--static', ROOT, '--notes', d, ...args],
    { stdio: ['ignore', 'pipe', 'pipe'], env: { ...process.env, RELAY_ARGS: '', COLLAB_SCENES: '', COLLAB_TOKEN: '', RELAY_LOG_TOKEN: '' } });
  procs.push(p);
  p.out = '';
  p.stderr.on('data', d2 => { p.out += d2; });
  p.port = await new Promise((res, rej) => {
    p.stdout.on('data', d2 => { p.out += d2; const m = /listening on https?:\/\/[^\s]+:(\d+)/.exec(p.out); if (m) res(+m[1]); });
    p.on('exit', c => rej(new Error('relay exited with ' + c + ': ' + p.out.slice(-300))));
    setTimeout(() => rej(new Error('relay did not start')), 8000);
  });
  p.base = `http://127.0.0.1:${p.port}`;
  return p;
}
const PASS = 'notespass' + crypto.randomBytes(6).toString('hex');
async function api(base, p, body) {
  const r = await fetch(base + p, body === undefined ? { headers: { Authorization: 'Bearer ' + PASS } } : { method: 'POST', headers: { Authorization: 'Bearer ' + PASS, 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  let j = null; try { j = await r.json(); } catch (e) { /* not JSON */ }
  return { status: r.status, j };
}

// ---- the pretend headset: smoke.mjs's own fakes
const SMOKE = fs.readFileSync(path.join(ROOT, 'tools', 'smoke.mjs'), 'utf8');
const fnText = name => { const at = SMOKE.indexOf('function ' + name + '('); if (at < 0) throw new Error('smoke.mjs has no ' + name); return SMOKE.slice(at, SMOKE.indexOf('\n}\n', at) + 2); };
const SEAT = fnText('XR_SEAT'), FAKE = fnText('FPS_FAKE');

// (the notebook's file: extras/notebook/notes.js since it became a developer tool of the extras' slot, plan row MR, row 10)
const NOTES_FP = fingerprint(fs.readFileSync(path.join(ROOT, 'extras', 'notebook', 'notes.js'), 'utf8').replace(/^\uFEFF/, ''));
const errors = [];
let browser = null;
try {
  const RB = await relay(['--bench', '--token', PASS]), RN = await relay(['--token', PASS]);
  console.log('relays: with --bench on ' + RB.base + ', without on ' + RN.base);
  const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
  browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined,
    args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream',
      '--host-resolver-rules=MAP stories.lbi-netmed.com 127.0.0.1',
      // (a document fulfilled by the test, below, counts as public: its own server's files would be refused as more private)
      '--disable-features=LocalNetworkAccessChecks,BlockInsecurePrivateNetworkRequests,PrivateNetworkAccessRespectPreflightResults'] });
  async function page(url, o = {}) {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, serviceWorkers: 'block' });
    await ctx.grantPermissions(['microphone'], { origin: new URL(url).origin }).catch(() => {});
    await ctx.addInitScript(([origin, pass]) => {
      try {
        for (const k of ['collabAutoAll', 'collabAutoWelcome', 'tutorialHold', 'runAuto']) localStorage.setItem(k, 'off');
        localStorage.setItem('collabAskDefault', 'walk'); localStorage.setItem('collabMenus', 'full'); localStorage.setItem('devSeen', 'networks-v999');
        localStorage.setItem('relayTokens', JSON.stringify({ [origin]: pass }));
      } catch (e) { /* storage blocked */ }
    }, [new URL(url).origin, PASS]);
    // (every getUserMedia counted with its time, M1: never asked on load)
    await ctx.addInitScript(() => { window.__gumAt = []; const md = navigator.mediaDevices; if (!md || !md.getUserMedia) return; const g = md.getUserMedia.bind(md); window.__gumReal = g; md.getUserMedia = c => { window.__gumAt.push(performance.now()); return (window.__gumAs || g)(c); }; });
    if (o.xr !== false) {
      await ctx.addInitScript(`(${SEAT})(${JSON.stringify([1.8, 1.8, 37])});`);
      await ctx.addInitScript(`(${FAKE})();`);
      await ctx.addInitScript(() => { setInterval(() => { const F = window.__fp; if (F && F.session && !F.session.ended && F.session.cbs.size) { F.time = performance.now() - 1000 / 72; F.step(1); } }, 15); });
    }
    // (until the integrator runs tools/release.mjs, index.html's MODS_FP names the last release's notes.js, and the shell
    // refuses this one: the page is handed the checkout's fingerprint, a no-op once released, and since the notebook is an
    // extra (fetched by the extras' index's fingerprint, MODS_FP naming it no more) a no-op always)
    await ctx.route(u => new URL(u).pathname === '/index.html', async r => {
      const u = new URL(r.request().url()); u.hostname = '127.0.0.1';   // (the main site's host is this machine only inside the browser)
      const res = await r.fetch({ url: u.href }), b = (await res.text()).replace(/("notes":")[0-9a-f]{16}(")/, '$1' + NOTES_FP + '$2');
      await r.fulfill({ response: res, body: b });
    });
    const p = await ctx.newPage();
    p.setDefaultTimeout(90000);
    const tag = o.tag || 'page';
    p.on('pageerror', e => errors.push(tag + ': page error: ' + (e.stack || e.message).slice(0, 300)));
    p.on('console', m => { if (m.type() === 'error' && !/404|Failed to load resource|net::ERR_FAILED/.test(m.text())) errors.push(tag + ': console.error: ' + m.text().slice(0, 300)); });
    await p.goto(url);
    await p.waitForFunction(() => typeof HOST !== 'undefined' && HOST.curKey === 'hello' && HOST.cur && HOST.notes && HOST.notes.replay && HOST.notes.checks && HOST.cur.peek("typeof GL !== 'undefined' && !!GL.rig"), null, { timeout: 90000, polling: 250 })
      .catch(async e => {
        const st = await p.evaluate(() => (typeof HOST === 'undefined' ? null : { key: HOST.curKey, cur: !!HOST.cur, notes: HOST.notes ? Object.keys(HOST.notes).length : 0, dev: HOST.dev && HOST.dev.on(), hash: location.hash })).catch(() => null);
        throw new Error(e.message + ' ' + JSON.stringify(st));
      });
    return { ctx, p };
  }
  const enter = async p => {
    await p.evaluate(() => HOST.cur.peek('xrStart("immersive-vr")'));
    await p.waitForFunction(() => !!HOST.session && window.__fp.session && window.__fp.session.cbs.size, null, { timeout: 30000, polling: 100 });
    await sleep(600);
  };
  const leave = p => p.evaluate(() => HOST.session && HOST.session.end()).catch(() => {});

  // ------------------------------------------------------------ the snapshot (SPEC 24.2)
  const H = await page(`${RB.base}/index.html#hello&dev=on`, { tag: 'headset' });
  console.log('page up (' + el() + ')');
  ok(await H.p.evaluate(() => HOST.notes.replay.snap() === null), 'no snapshot on the page outside a session');
  await enter(H.p);
  ok(await H.p.evaluate(() => HOST.notes.replay.ping()) === true, 'the relay with --bench: its ping says bench: true');
  const S = await H.p.evaluate(() => {
    const s = HOST.notes.replay.snap();
    if (!s) return null;
    // (the head as three.js last posed it, and the rig, read here again: rig * head is the camera)
    const cam = HOST.renderer.xr.getCamera(HOST.cur.peek('GL.camera')).matrixWorld, rig = new THREE.Matrix4().fromArray(HOST.cur.peek('Array.from(GL.rig.matrixWorld.elements)'));
    const hm = new THREE.Matrix4().compose(new THREE.Vector3(s.head[0], s.head[1], s.head[2]), new THREE.Quaternion(s.head[3], s.head[4], s.head[5], s.head[6]), new THREE.Vector3(1, 1, 1));
    const back = rig.clone().multiply(hm), p1 = new THREE.Vector3(), q1 = new THREE.Quaternion(), p2 = new THREE.Vector3(), q2 = new THREE.Quaternion(), sc = new THREE.Vector3();
    back.decompose(p1, q1, sc); cam.decompose(p2, q2, sc);
    const rigP = new THREE.Vector3().setFromMatrixPosition(rig);
    return { s, mm: p1.distanceTo(p2) * 1000, deg: q1.angleTo(q2) * 180 / Math.PI, camY: p2.y, rigMoved: rigP.length() > 1e-3 || Math.abs(new THREE.Quaternion().setFromRotationMatrix(rig).w) < 0.9999,
      fp: HOST.packages.ran('hello') || HOST.fp.hello, shell: HOST.shell.id, state: JSON.stringify(HOST.cur.collab.state()), mode: HOST.cur.collab.APP.mode };
  });
  const s = S && S.s;
  ok(!!s && s.v === 1 && s.story === 'hello' && /^[0-9a-f]{16}$/.test(s.fp) && s.fp === String(S.fp).slice(0, 16) && s.xr === 'vr' && s.shell === S.shell && /^networks-v\d+$/.test(s.release) && typeof s.at === 'number',
    'the snapshot: v, at, release, shell, story, its fingerprint, xr (' + JSON.stringify(s && { story: s.story, fp: s.fp, xr: s.xr, release: s.release }) + ')');
  ok(!!s && s.mode === S.mode && Number.isFinite(s.chapter) && Number.isFinite(s.t) && typeof s.playing === 'boolean' && (s.tab === null || typeof s.tab === 'string') && JSON.stringify(s.state) === S.state && s.big === false && s.settings && typeof s.settings === 'object',
    'the snapshot: mode, chapter, t, playing, tab, the story\'s collab.state(), settings (' + JSON.stringify(s && { mode: s.mode, chapter: s.chapter, t: s.t, tab: s.tab, settings: Object.keys(s.settings || {}).length }) + ')');
  ok(!!s && s.head.length === 7 && s.head.every(Number.isFinite) && s.head.every(v => Math.abs(Math.round(v * 1e4) - v * 1e4) < 1e-6) && Number.isFinite(s.rigS) && S.mm < 1 && S.deg < 0.1,
    `the snapshot's head is in the story's frame: rig * head is the XR camera (${S ? S.mm.toFixed(3) + ' mm, ' + S.deg.toFixed(3) + ' degrees' : 'none'}; the rig ${S && S.rigMoved ? 'placed away from the origin' : 'at the origin'})`);
  ok(!!s && !JSON.stringify(s).includes(PASS) && !('room' in s) && !('name' in s) && !('url' in s), 'the snapshot holds no name, room code, address or password');
  // (the rig moved and turned: the head follows it into its frame)
  const S2 = await H.p.evaluate(() => {
    const r = HOST.cur.peek('GL.rig'), was = [r.position.clone(), r.quaternion.clone()];
    r.position.x += 0.7; r.position.z -= 0.4; r.rotateY(0.6); r.updateMatrixWorld(true);
    const s = HOST.notes.replay.snap(), cam = HOST.renderer.xr.getCamera(HOST.cur.peek('GL.camera')).matrixWorld, rig = r.matrixWorld.clone();
    r.position.copy(was[0]); r.quaternion.copy(was[1]); r.updateMatrixWorld(true);
    if (!s) return null;
    const back = rig.multiply(new THREE.Matrix4().compose(new THREE.Vector3(s.head[0], s.head[1], s.head[2]), new THREE.Quaternion(s.head[3], s.head[4], s.head[5], s.head[6]), new THREE.Vector3(1, 1, 1)));
    const p1 = new THREE.Vector3(), q1 = new THREE.Quaternion(), p2 = new THREE.Vector3(), q2 = new THREE.Quaternion(), sc = new THREE.Vector3();
    back.decompose(p1, q1, sc); cam.decompose(p2, q2, sc);
    return { mm: p1.distanceTo(p2) * 1000, deg: q1.angleTo(q2) * 180 / Math.PI };
  });
  ok(!!S2 && S2.mm < 1 && S2.deg < 0.1, 'with the rig moved and turned, rig * head is still the XR camera (' + JSON.stringify(S2) + ')');

  // the refusals
  const nullWith = async (what, set, unset) => {
    const r = await H.p.evaluate(([set, unset]) => { new Function(set)(); try { return HOST.notes.replay.snap(); } finally { new Function(unset)(); } }, [set, unset]);
    const back = await H.p.evaluate(() => !!HOST.notes.replay.snap());
    ok(r === null && back, 'no snapshot ' + what + ' (and one again after)');
  };
  await nullWith('with developer mode off', 'HOST.dev.set(false)', 'HOST.dev.set(true)');
  await nullWith('in a shared room (a stand-in: HOST.collab.code)', 'window.__cd = Object.getOwnPropertyDescriptor(HOST.collab, "code"); Object.defineProperty(HOST.collab, "code", { get: () => "ABCD", configurable: true });',
    'Object.defineProperty(HOST.collab, "code", window.__cd);');
  await nullWith('while a bench job runs (a stand-in: HOST.bench.hold())', 'window.__bn = HOST.bench; HOST.bench = Object.assign(Object.create(window.__bn || null), { hold: () => true });', 'HOST.bench = window.__bn;');
  await nullWith('with devReplay off', 'localStorage.setItem("devReplay", "off")', 'localStorage.removeItem("devReplay")');
  // (a ping answered without bench, a stand-in for a relay that drops it; the next real ping brings it back)
  const pingLack = await H.p.evaluate(async () => {
    const f = window.fetch; window.fetch = (u, o) => (/\/api\/ping/.test(String(u)) ? Promise.resolve(new Response(JSON.stringify({ proto: 1 }), { status: 200 })) : f(u, o));
    try { const b = await HOST.notes.replay.ping(); return [b, HOST.notes.replay.snap()]; } finally { window.fetch = f; await HOST.notes.replay.ping(); }
  });
  ok(pingLack[0] === false && pingLack[1] === null && await H.p.evaluate(() => !!HOST.notes.replay.snap()), 'a ping without bench: no snapshot until a ping says bench: true again');

  // a note in the session carries it; the notes list says so
  const recNote = async (P, tag) => {
    const before = await P.evaluate(() => HOST.notes.state().sent);
    const ok1 = await P.evaluate(t => HOST.notes.start(t), tag);
    await sleep(1500);
    await P.evaluate(() => HOST.notes.stop(true));
    await P.waitForFunction(b => HOST.notes.state().sent > b || (!HOST.notes.state().busy && HOST.notes.state().last.err), before, { timeout: 30000, polling: 200 });
    return Object.assign({ began: ok1 }, await P.evaluate(() => HOST.notes.state()));
  };
  const n1 = await recNote(H.p, 'test');
  const d1 = n1.last.id ? await api(RB.base, '/api/notes/' + encodeURIComponent(n1.last.id)) : { j: null };
  const sn = d1.j && d1.j.snap;
  ok(n1.began && !!n1.last.id && sn && sn.story === 'hello' && /^[0-9a-f]{16}$/.test(sn.fp) && Array.isArray(sn.head) && sn.head.length === 7 && sn.state && typeof sn.state === 'object',
    'a note recorded in the session carries the snapshot to the relay (' + (n1.last.id || n1.last.err) + ', ' + JSON.stringify(sn && { story: sn.story, mode: sn.mode, t: sn.t }) + ')');
  const l1 = await api(RB.base, '/api/notes'), row1 = ((l1.j && l1.j.notes) || []).find(n => n.id === n1.last.id);
  ok(!!row1 && row1.snap && row1.snap.story === 'hello', 'the notes list shows the snapshot (' + JSON.stringify(row1 && row1.snap) + ')');
  // devReplay off drops it from a note still in the outbox
  await H.p.route('**/api/notes', r => (r.request().method() === 'POST' ? r.abort() : r.continue()));
  const n2 = await recNote(H.p, 'test');
  const kept = await H.p.evaluate(async () => (await HOST.notes.outbox()).map(e => !!(e.note && e.note.snap)));
  await H.p.evaluate(() => HOST.notes.replay.set(false));
  const kept2 = await H.p.evaluate(async () => (await HOST.notes.outbox()).map(e => !!(e.note && e.note.snap)));
  await H.p.unroute('**/api/notes');
  await H.p.evaluate(() => HOST.notes.flush());
  await H.p.waitForFunction(async () => !(await HOST.notes.outbox()).length, null, { timeout: 30000, polling: 300 }).catch(() => {});
  const l2 = await api(RB.base, '/api/notes'), newest = ((l2.j && l2.j.notes) || []).filter(n => n.id !== n1.last.id).sort((a, b) => b.got - a.got)[0];
  ok(n2.last.err && kept.length === 1 && kept[0] && kept2.length === 1 && !kept2[0] && newest && !newest.snap,
    'Snapshot with notes off drops it from a note in the outbox, which then goes without it (' + JSON.stringify({ err: n2.last.err, before: kept, after: kept2, sent: newest && newest.id, snap: !!(newest && newest.snap) }) + ')');
  ok(await H.p.evaluate(() => HOST.notes.replay.snap() === null && localStorage.getItem('devReplay') === 'off'), 'Snapshot with notes off: no snapshot, devReplay off on this device');
  await H.p.evaluate(() => HOST.notes.replay.set(true));
  // a relay without --bench keeps the note, without the snapshot
  const body = { v: 1, at: Date.now(), dur: 1, kind: 'headset', audio: null, shots: [], pins: [], context: {}, snap: s };
  const pn = await api(RN.base, '/api/notes', body), gn = pn.j && pn.j.id ? await api(RN.base, '/api/notes/' + pn.j.id) : { j: null };
  ok((pn.status === 201 || pn.status === 200) && gn.j && gn.j.id && !gn.j.snap, 'a relay without --bench keeps the note without its snapshot (' + pn.status + ')');

  // the main site's host and a relay without --bench: no snapshot there
  const M = await page(`http://stories.lbi-netmed.com:${RB.port}/index.html#hello&dev=on`, { tag: 'main host' });
  await enter(M.p);
  const mh = await M.p.evaluate(async () => [location.hostname, await HOST.notes.replay.ping(), HOST.notes.replay.snap()]);
  ok(mh[0] === 'stories.lbi-netmed.com' && mh[1] === true && mh[2] === null, 'no snapshot on the main site\'s host, whatever its relay says (' + JSON.stringify(mh.slice(0, 2)) + ')');
  await leave(M.p); await M.ctx.close();

  // ------------------------------------------------------------ no voice in a headset (M1, 8 December 2026: the owner's
  // note on the main site, v327, whose microphone never answered, went without voice and without a word that said so).
  // A page of its own on this machine's address (a secure context: the main site's mapped host above has no microphone)
  const V = await page(`${RB.base}/index.html#hello&dev=on`, { tag: 'no voice' });
  await enter(V.p);
  ok(await V.p.evaluate(() => window.__gumAt.length) === 0, 'no microphone asked for on load or on entering the session (' + await V.p.evaluate(() => window.__gumAt.length) + ' asks)');
  const sentNote = async (P, before) => {
    await P.waitForFunction(b => HOST.notes.state().sent > b || (!HOST.notes.state().busy && HOST.notes.state().last.err), before, { timeout: 30000, polling: 200 });
    const st = await P.evaluate(() => HOST.notes.state());
    return { st, d: st.last.id ? (await api(RB.base, '/api/notes/' + encodeURIComponent(st.last.id))).j : null };
  };
  await V.p.evaluate(() => { window.__gumAs = () => new Promise(() => {}); });   // (a microphone that never answers)
  let sent0 = await V.p.evaluate(() => HOST.notes.state().sent);
  await V.p.evaluate(() => HOST.notes.start('hold'));
  const nv = await V.p.evaluate(() => new Promise(res => { const t0 = performance.now(); (function go() {
    const n = HOST.collab.notes().find(x => /^No voice/.test(x.title));
    if (n || performance.now() - t0 > 7000) res({ n, ms: Math.round(performance.now() - t0), st: HOST.notes.state(), ro: HOST.collab.overlay().rec ? HOST.collab.overlay().rec.text : '' }); else setTimeout(go, 50); })(); }));
  ok(nv.n && nv.n.title === 'No voice: the microphone did not answer' && /still goes, with its pictures and pins/.test(nv.n.text) && nv.ms < 5000 && nv.st.rec && nv.st.voice === 'no answer',
    'a microphone that never answers: a notice in the headset at once, still recording (' + JSON.stringify({ title: nv.n && nv.n.title, ms: nv.ms, voice: nv.st.voice }) + ')');
  ok(/\nNo voice: the microphone did not answer\n/.test(nv.ro), 'the read-out\'s second line says No voice while it records (' + JSON.stringify(nv.ro) + ')');
  await V.p.evaluate(() => HOST.notes.stop(true));
  const s1 = await sentNote(V.p, sent0);
  ok(s1.d && s1.d.audio === null && s1.d.audioErr === 'no answer' && s1.d.shots.length >= 1, 'the note still goes, with its pictures, its record saying why (' + JSON.stringify(s1.d && { audio: s1.d.audio, audioErr: s1.d.audioErr, shots: s1.d.shots.length }) + ')');
  const sentN = await V.p.evaluate(() => HOST.collab.notes().slice(-1)[0]);
  ok(sentN && /^Note sent without voice \(0:0\d, 0 pins\)$/.test(sentN.title) && sentN.text === 'No voice: the microphone did not answer.', 'and its notice as it goes says so (' + JSON.stringify(sentN) + ')');
  const row = ((await api(RB.base, '/api/notes')).j.notes || []).find(n => n.id === s1.st.last.id);
  ok(row && row.audio === false && row.audioErr === 'no answer', 'the relay\'s list carries audioErr (' + JSON.stringify(row && { audio: row.audio, audioErr: row.audioErr }) + ')');
  const cli = spawnSync(process.execPath, [path.join(ROOT, 'tools', 'notes', 'notes.mjs'), 'list', '--all'], { encoding: 'utf8', env: { ...process.env, NOTES_RELAY: RB.base, NOTES_TOKEN: PASS, NODE_USE_ENV_PROXY: '' }, timeout: 30000 });
  const line = (cli.stdout || '').split('\n').find(l => l.startsWith(s1.st.last.id)) || '';
  ok(/  no voice \(microphone did not answer\)$/.test(line), 'notes.mjs list says it: ' + JSON.stringify(line || (cli.stderr || '').slice(0, 200)));
  // (a note over before the microphone answered, its wait not run out: 'too short', no fault of the microphone's; the same
  // request that never answers is waited for again, not asked twice; the review of M1)
  sent0 = await V.p.evaluate(() => HOST.notes.state().sent);
  await V.p.evaluate(() => HOST.notes.start('hold'));
  await sleep(1000);
  await V.p.evaluate(() => HOST.notes.stop(true));
  const s1b = await sentNote(V.p, sent0);
  const sentNb = await V.p.evaluate(() => HOST.collab.notes().slice(-1)[0]);
  ok(s1b.d && s1b.d.audio === null && s1b.d.audioErr === 'too short' && sentNb && sentNb.text === 'No voice: the note was too short to record.',
    'a note over before the microphone answered: too short, not a microphone fault (' + JSON.stringify({ audioErr: s1b.d && s1b.d.audioErr, notice: sentNb }) + ')');
  // (a microphone that answers late, after the notice: the rest of the note has voice, audio.off from when)
  // (the stuck request given up at once, test({ stale }), so this note asks afresh: in use after NOTE.askPage, 30 s)
  await V.p.evaluate(() => { HOST.notes.test({ stale: 1 }); window.__gumAs = c => new Promise(r => setTimeout(r, 5500)).then(() => window.__gumReal(c)); });
  sent0 = await V.p.evaluate(() => HOST.notes.state().sent);
  await V.p.evaluate(() => HOST.notes.start('hold'));
  await sleep(7500);
  const lt = await V.p.evaluate(() => ({ st: HOST.notes.state(), ns: HOST.collab.notes().slice(-3).map(n => n.title) }));
  await V.p.evaluate(() => HOST.notes.stop(true));
  const s2 = await sentNote(V.p, sent0);
  ok(lt.st.rec && lt.st.voice === '' && lt.st.mic === 'rec' && lt.ns.includes('No voice: the microphone did not answer') && lt.ns.includes('The microphone answered') && s2.d && s2.d.audio && s2.d.audio.off > 5 && !s2.d.audioErr,
    'a microphone that answers late records the rest of the note (' + JSON.stringify({ notices: lt.ns, mic: lt.st.mic, off: s2.d && s2.d.audio && s2.d.audio.off, audioErr: s2.d && s2.d.audioErr }) + ')');
  ok(await V.p.evaluate(() => window.__gumAt.length) === 2, 'the request that never answered given up: asked again once for the next note (' + await V.p.evaluate(() => window.__gumAt.length) + ' asks)');
  await V.p.evaluate(() => { window.__gumAs = null; HOST.notes.test({ stale: 0 }); });
  await leave(V.p); await V.ctx.close();
  const B = await page(`${RN.base}/index.html#hello&dev=on`, { tag: 'no bench' });
  await enter(B.p);
  const nb = await B.p.evaluate(async () => [await HOST.notes.replay.ping(), HOST.notes.replay.snap()]);
  ok(nb[0] === false && nb[1] === null, 'no snapshot on a relay whose ping lacks bench (' + JSON.stringify(nb) + ')');
  await leave(B.p); await B.ctx.close();
  console.log('snapshot done (' + el() + ')');

  // ------------------------------------------------------------ the test list (SPEC 28.2): the page's dialog
  const W = JSON.parse(fs.readFileSync(path.join(ROOT, 'whatsnew.json'), 'utf8'));
  const ids = W.test.map((t, i) => i + '-' + fingerprint(String(t)).slice(0, 6));
  const D = await page(`${RB.base}/index.html#hello&dev=on`, { tag: 'test list', xr: false });
  ok(await D.p.evaluate(() => window.__gumAt.length) === 0, 'a page asks for no microphone on load (M1)');
  let posts = 0;
  D.p.on('request', q => { if (q.method() === 'POST' && /\/api\/notes$/.test(q.url().replace(/\?.*$/, ''))) posts++; });
  await D.p.evaluate(() => HOST.notes.checks.open());
  await D.p.waitForSelector('#checksCard li', { timeout: 20000 });
  const shown = await D.p.evaluate(() => [...document.querySelectorAll('#checksCard li')].map(li => [li.dataset.line, li.querySelector('p').textContent]));
  ok(shown.length === W.test.length && shown.every(([id, t], i) => id === ids[i] && t === W.test[i]), 'the dialog lists whatsnew.json\'s test lines, their ids as bench.mjs checks makes them (' + shown.map(x => x[0]).join(' ') + ')');
  const lst = await D.p.evaluate(() => HOST.notes.checks.list());
  ok(lst.version === W.version && lst.lines.length === W.test.length && lst.lines.every((l, i) => l.id === ids[i] && l.r === '' && l.note === ''), 'list(): the version and the lines, unmarked (' + lst.version + ')');
  await D.p.click(`#checksCard li[data-line="${ids[0]}"] button[data-ck="pass"]`);
  await sleep(800);
  const m0 = await D.p.evaluate(() => JSON.parse(localStorage.getItem('devChecks') || 'null'));
  ok(m0 && m0.version === W.version && m0.marks[ids[0]] && m0.marks[ids[0]].r === 'pass' && posts === 0, 'Pass: kept in devChecks, nothing posted (' + JSON.stringify(m0) + ', ' + posts + ' posts)');
  ok(await D.p.evaluate(id => document.querySelector(`#checksCard li[data-line="${id}"] button[data-ck="pass"]`).getAttribute('aria-pressed') === 'true', ids[0]), 'the dialog shows the mark');
  if (ids.length > 1) {
    await D.p.click(`#checksCard li[data-line="${ids[1]}"] button[data-ck="fail"]`);
    await D.p.waitForSelector(`#checksCard li[data-line="${ids[1]}"] button[data-ck="rec"]`, { timeout: 5000 });
    const sent0 = await D.p.evaluate(() => HOST.notes.state().sent);
    await D.p.click(`#checksCard li[data-line="${ids[1]}"] button[data-ck="rec"]`);
    await D.p.waitForFunction(() => HOST.notes.state().rec, null, { timeout: 20000 });
    // (another line's Record is off while this note records, as on the headset's page, and on again after it)
    await D.p.click(`#checksCard li[data-line="${ids[0]}"] button[data-ck="fail"]`);
    await D.p.waitForSelector(`#checksCard li[data-line="${ids[0]}"] button[data-ck="rec"]`, { timeout: 5000 });
    const dis = await D.p.evaluate(id => [document.querySelector(`#checksCard li[data-line="${id}"] button[data-ck="rec"]`).disabled, HOST.notes.state().rec], ids[0]);
    ok(dis[0] && dis[1], 'another line\'s Record is disabled while a note records (' + dis + ')');
    await sleep(1000);
    await D.p.click('#checksCard button[data-ck="stop"]');
    await D.p.waitForFunction(b => HOST.notes.state().sent > b || HOST.notes.state().last.err, sent0, { timeout: 30000, polling: 200 });
    ok(await D.p.evaluate(id => { const b = document.querySelector(`#checksCard li[data-line="${id}"] button[data-ck="rec"]`); return !!b && !b.disabled; }, ids[0]), 'and enabled again once it is sent');
    await D.p.click(`#checksCard li[data-line="${ids[0]}"] button[data-ck="no"]`);
    const st = await D.p.evaluate(() => HOST.notes.state()), m1 = await D.p.evaluate(() => JSON.parse(localStorage.getItem('devChecks') || 'null'));
    const nd = st.last.id ? await api(RB.base, '/api/notes/' + st.last.id) : { j: null };
    ok(!!st.last.id && nd.j && nd.j.check && nd.j.check.version === W.version && nd.j.check.id === ids[1] && nd.j.audio, 'Fail, then Record: a voice note tagged check: { version, id } (' + (st.last.id || st.last.err) + ', ' + JSON.stringify(nd.j && nd.j.check) + ')');
    ok(m1 && m1.marks[ids[1]] && m1.marks[ids[1]].r === 'fail' && m1.marks[ids[1]].note === st.last.id, 'the mark keeps the note\'s id (' + JSON.stringify(m1 && m1.marks[ids[1]]) + ')');
    const l3 = await api(RB.base, '/api/notes'), row3 = ((l3.j && l3.j.notes) || []).find(n => n.id === st.last.id);
    ok(!!row3 && row3.check && row3.check.id === ids[1], 'the notes list shows the test line (' + JSON.stringify(row3 && row3.check) + ')');
  }
  if (SHOTS) await D.p.screenshot({ path: path.join(SHOTS, 'page-test-list.png') });
  await D.p.click('#checksCard button[data-ck="close"]');
  ok(await D.p.evaluate(() => !document.getElementById('checksCard')), 'Close: the dialog is gone');
  ok(await D.p.evaluate(() => HOST.notes.checks.mark('9-zzzzzz', 'pass') === false && HOST.notes.checks.mark('0-' + 'x', 'maybe') === false), 'mark() refuses an unknown line and an unknown mark');

  // ------------------------------------------------------------ no voice on a page (M1): the microphone asked for first
  // (developer mode off and on lets the open microphone go, as the notebook's watch does, so each note asks again)
  const closeMic = async P => { await P.evaluate(() => HOST.dev.set(false)); await sleep(1200); await P.evaluate(() => HOST.dev.set(true)); await sleep(1200); };
  await closeMic(D.p);
  await D.p.evaluate(() => { window.__gumAs = c => new Promise(r => setTimeout(r, 1000)).then(() => window.__gumReal(c)); });   // (the browser's question, answered after 1 s)
  let ps0 = await D.p.evaluate(() => HOST.notes.state().sent);
  await D.p.click('#noteBtn');
  await sleep(300);
  const a1 = await D.p.evaluate(() => ({ st: HOST.notes.state(), ask: document.getElementById('noteBtn').classList.contains('ask') }));
  await D.p.waitForFunction(() => HOST.notes.state().rec, null, { timeout: 10000 });
  const a2 = await D.p.evaluate(() => HOST.notes.state());
  ok(a1.st.asking && !a1.st.rec && a1.ask && /^Asking for the microphone/.test(a1.st.strip) && a2.rec && a2.voice === '' && /^Recording:/.test(a2.strip),
    'a page asks for the microphone first, as the button is pressed; the note starts once it answers (' + JSON.stringify({ asking: a1.st.asking, rec: a1.st.rec, strip: a1.st.strip, then: a2.strip }) + ')');
  await sleep(1500);
  await D.p.click('#noteBtn');
  const p1 = await sentNote(D.p, ps0);
  ok(p1.d && p1.d.audio && p1.d.audio.size > 0 && !p1.d.audioErr && /^Note sent \(/.test(p1.st.strip), 'with a microphone that answers nothing else changes: the voice, no audioErr, Note sent (' + JSON.stringify(p1.d && { audio: p1.d.audio, audioErr: p1.d.audioErr, strip: p1.st.strip }) + ')');
  await closeMic(D.p);
  await D.p.evaluate(() => { window.__gumAs = () => new Promise((r, j) => setTimeout(() => j(new DOMException('Permission denied', 'NotAllowedError')), 400)); });   // (refused)
  ps0 = await D.p.evaluate(() => HOST.notes.state().sent);
  await D.p.click('#noteBtn');
  await D.p.waitForFunction(() => HOST.notes.state().rec, null, { timeout: 10000 });
  const r1 = await D.p.evaluate(() => HOST.notes.state());
  ok(r1.voice === 'NotAllowedError' && /^No voice: the microphone is not allowed here\. Your note keeps its pictures and pins/.test(r1.strip),
    'a refusal is known before the person speaks: said at once in the strip, the note goes on without voice (' + JSON.stringify(r1.strip) + ')');
  await sleep(800);
  await D.p.click('#noteBtn');
  const p2 = await sentNote(D.p, ps0);
  ok(p2.d && p2.d.audio === null && p2.d.audioErr === 'NotAllowedError' && /^Note sent without voice \(0:0\d, 0 pins\)\. No voice: the microphone is not allowed here\.$/.test(p2.st.strip),
    'and it goes, its record and the strip saying why (' + JSON.stringify(p2.d && { audioErr: p2.d.audioErr, strip: p2.st.strip }) + ')');
  // (a microphone that hears only silence: a silent stream from the shell's own sound context, when that runs here)
  await closeMic(D.p);
  const ctxState = await D.p.evaluate(async () => { const c = HOST.audio && HOST.audio.fx && HOST.audio.fx(); if (!c) return 'none'; try { await c.resume(); } catch (e) { /* held */ } return c.state; });
  if (ctxState === 'running') {
    // (a source of zeros connected, as a muted microphone's samples: a destination with nothing connected records nothing)
    await D.p.evaluate(() => { window.__gumAs = async () => { const c = HOST.audio.fx(), d = c.createMediaStreamDestination(), o = window.__zero = c.createConstantSource(); o.offset.value = 0; o.connect(d); o.start(); return d.stream; }; });
    // (a person who pauses first and speaks after 4 s: never told No voice, the note's voice kept; the review of M1, 3 s was
    // too soon. The zeros' offset raised to 0.3 as the voice)
    ps0 = await D.p.evaluate(() => HOST.notes.state().sent);
    await D.p.click('#noteBtn');
    await D.p.waitForFunction(() => HOST.notes.state().rec, null, { timeout: 10000 });
    await sleep(4300);
    const q0 = await D.p.evaluate(() => HOST.notes.state());
    await D.p.evaluate(() => { window.__zero.offset.value = 0.3; });
    await sleep(1200);
    const q0b = await D.p.evaluate(() => HOST.notes.state());
    await D.p.click('#noteBtn');
    const p0 = await sentNote(D.p, ps0);
    ok(q0.rec && q0.voice === '' && /^Recording:/.test(q0.strip) && q0b.voice === '' && p0.d && p0.d.audio && !p0.d.audioErr && /^Note sent \(/.test(p0.st.strip),
      'a quiet start, a voice after 4 s: no No voice while it records, the note goes with its voice and no audioErr (' + JSON.stringify({ at4: [q0.voice, q0.strip], then: q0b.voice, audioErr: p0.d && p0.d.audioErr, strip: p0.st.strip }) + ')');
    // (then only silence: said after NOTE.hush, shortened to 3 s here by test({ hush }), as so far; the microphone kept open,
    // its zeros back to 0, half a second for the analyser's window to hold only them)
    await D.p.evaluate(() => { window.__zero.offset.value = 0; HOST.notes.test({ hush: 3 }); });
    await sleep(500);
    ps0 = await D.p.evaluate(() => HOST.notes.state().sent);
    await D.p.click('#noteBtn');
    await D.p.waitForFunction(() => HOST.notes.state().rec, null, { timeout: 10000 });
    await sleep(3800);
    const q1 = await D.p.evaluate(() => HOST.notes.state());
    await D.p.click('#noteBtn');
    const p3 = await sentNote(D.p, ps0);
    await D.p.evaluate(() => HOST.notes.test({ hush: 0 }));
    const cli3 = spawnSync(process.execPath, [path.join(ROOT, 'tools', 'notes', 'notes.mjs'), 'list', '--all'], { encoding: 'utf8', env: { ...process.env, NOTES_RELAY: RB.base, NOTES_TOKEN: PASS, NODE_USE_ENV_PROXY: '' }, timeout: 30000 });
    const line3 = (cli3.stdout || '').split('\n').find(l => l.startsWith(p3.st.last.id)) || '';
    ok(q1.voice === 'silence' && /^No voice: the microphone has heard only silence so far\. Is it muted\?/.test(q1.strip) && p3.d && p3.d.audio && p3.d.audioErr === 'silence' &&
      /^Note sent without voice \(0:0\d, 0 pins\)\. No voice: the microphone heard only silence\.$/.test(p3.st.strip) && /no voice \(microphone heard only silence\)$/.test(line3),
      'a microphone that hears only silence: said while it records (so far), the audio still sent, audioErr silence, the list says so (' + JSON.stringify({ voice: q1.voice, strip: q1.strip, audioErr: p3.d && p3.d.audioErr, sent: p3.st.strip, line: line3.slice(-50) }) + ')');
  } else console.log('  note  the shell\'s sound context is ' + ctxState + ' here: the silence check is not run');
  await D.p.evaluate(() => { window.__gumAs = null; if (window.__zero) { window.__zero.stop(); window.__zero.disconnect(); } });
  await D.ctx.close();

  // ------------------------------------------------------------ the headset menu's page (SPEC 28.4)
  await H.p.evaluate(() => { localStorage.removeItem('devChecks'); HOST.collab.panelOpen(true); HOST.collab.menuIdle(1e9); HOST.collab.menuTab('debug'); });
  await sleep(500);
  const tall = await H.p.evaluate(() => {
    const vis = () => { HOST.collab.menuIds(); return HOST.collab.overlay().panel.vis; };
    const a = vis(), c = HOST.notes.checks;
    HOST.notes.checks = undefined;
    let b;
    try { b = vis(); } finally { HOST.notes.checks = c; }
    return [a, b, vis()];
  });
  ok(tall[0] === tall[1] && tall[0] === tall[2] && tall[0] > 0, 'the Debug tab is as tall with Test list as without it (' + tall.join(' / ') + ' px, developer mode\'s rows shown; the smoke test holds its own limit)');
  const press = id => H.p.evaluate(id => { const r = HOST.collab.menuFind(id); if (r && r.fn) r.fn(); return !!(r && r.fn); }, id);
  ok(await press('checks') && await H.p.evaluate(() => HOST.collab.checksView().shown), 'the Debug tab\'s Test list opens the page');
  await H.p.waitForFunction(() => !!HOST.notes.checks.view().lines, null, { timeout: 20000 });
  const mids = await H.p.evaluate(() => HOST.collab.menuIds().filter(i => i.startsWith('checks:')));
  const want = ids.slice(0, 4).flatMap(id => ['pass', 'fail', 'skip'].map(r => 'checks:' + r + ':' + id)).concat(['checks:back']);
  ok(want.every(i => mids.includes(i)) && mids.includes('checks:next') === (ids.length > 4) && !mids.includes('checks:prev'), 'four lines a page, Pass, Fail and Skip under each, Next only with more, Back (' + mids.length + ' buttons)');
  // (--shots <dir>: the menu's page as drawn, and the page's dialog below)
  const shot = async (P, name, fn) => { if (!SHOTS) return; const d = await P.evaluate(fn); if (d) fs.writeFileSync(path.join(SHOTS, name), Buffer.from(d.replace(/^data:[^,]*,/, ''), 'base64')); };
  const menuShot = () => { HOST.collab.menuIds(); const S = HOST.collab.overlay().panel, c = S.ctx.canvas, o = document.createElement('canvas'); o.width = c.width; o.height = Math.min(c.height, S.vis || c.height); o.getContext('2d').drawImage(c, 0, 0); return o.toDataURL('image/png'); };
  if (ids.length > 2) await press('checks:fail:' + ids[2]);
  await shot(H.p, 'menu-test-list.png', menuShot);
  if (ids.length > 2) await press('checks:no:' + ids[2]);
  ok(await press('checks:skip:' + ids[0]) && await H.p.evaluate(id => HOST.notes.checks.view().lines.find(l => l.id === id).r === 'skip' && JSON.parse(localStorage.getItem('devChecks')).marks[id].r === 'skip', ids[0]), 'Skip marks the line, kept on this headset');
  if (ids.length > 2) {
    ok(await press('checks:fail:' + ids[2]) && await H.p.evaluate(() => HOST.collab.checksView().ask) === ids[2] && (await H.p.evaluate(() => HOST.collab.menuIds())).includes('checks:rec:' + ids[2]),
      'Fail marks it and asks Say what went wrong? with Record and No');
    ok(await press('checks:no:' + ids[2]) && await H.p.evaluate(() => HOST.collab.checksView().ask) === '' && await H.p.evaluate(id => HOST.notes.checks.view().lines.find(l => l.id === id).r === 'fail', ids[2]), 'No: the question goes, the fail stays');
  }
  ok(await press('checks:back') && await H.p.evaluate(() => !HOST.collab.checksView().shown && HOST.collab.menuTab() === 'debug'), 'Back: the Debug tab again');
  // the Notes page says the snapshot and switches it (devReplay)
  await H.p.evaluate(() => HOST.collab.notesOpen());
  await sleep(300);
  const lab = await H.p.evaluate(() => { const r = HOST.collab.menuFind('notes:snap'); return r && r.label; });
  ok(lab === 'Snapshot with notes: on' && await press('notes:snap') && await H.p.evaluate(async () => { await new Promise(r => setTimeout(r, 300)); return localStorage.getItem('devReplay') === 'off' && HOST.collab.menuFind('notes:snap').label === 'Snapshot with notes: off'; }),
    'the Notes page\'s row Snapshot with notes: on, pressed off (devReplay)');
  await press('notes:snap');
  await H.p.evaluate(() => { HOST.collab.panelOpen(false); });
  await leave(H.p); await H.ctx.close();
} catch (e) {
  failed++; console.log('  FAIL', 'the test stopped: ' + (e.stack || e.message).slice(0, 600));
} finally {
  if (browser) await browser.close().catch(() => {});
  for (const p of procs) try { p.kill(); } catch (e) { /* gone */ }
}
ok(!errors.length, 'console.error and page errors: none' + (errors.length ? '\n    ' + errors.slice(0, 8).join('\n    ') : ''));
console.log(`\n${passed} passed, ${failed} failed (${el()})`);
process.exit(failed ? 1 : 0);
