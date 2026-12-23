// Test of the relay: node relay/test.mjs (--video: only the video conversion's steps; --notes: only the developer notebook's steps (and the run logs'); --nets: only the shared networks' steps (v208); --logs: only the run logs' steps; --bench: only the headset bench's steps (v232); --trackers: only the Vive trackers' steps; --routes: only the route table's steps, every family's answers (--print prints them); --osc: only the OSC steps (the output page); --snd: only live sound's steps (v162); --talk: only Talk's steps (v178); --rooms: only the rooms' versions, the
// reload order and --keep, v136)
// Starts relay/server.mjs on a free port (short timeouts, serving the repository), talks to it with
// Node's WebSocket and with raw sockets (for frames a browser never sends), and exits 1 on a failure.
import { spawn, spawnSync, execFileSync } from 'node:child_process';
import net from 'node:net';
import http from 'node:http';
import https from 'node:https';
import crypto from 'node:crypto';
import zlib from 'node:zlib';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { stories as storiesOf } from '../tools/stories.mjs';
import { loadThree, threeFile, threeRev } from '../tools/lib/three.mjs';
import { fingerprint } from '../tools/lib/fingerprint.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url)), REPO = path.resolve(HERE, '..');
const sleep = ms => new Promise(r => setTimeout(r, ms));
const MAX_VALUE = 256 << 10, MAX_ROOM = 4 << 20;   // as in server.mjs
let passed = 0, failed = 0;
const ok = (cond, what) => { if (cond) passed++; else { failed++; console.log('  FAIL', what); } };
const is = (t, more = () => true) => m => m.t === t && more(m);

// ---- the relay
const procs = [];
async function start(args, env) {
  const p = spawn(process.execPath, [path.join(HERE, 'server.mjs'), '--port', '0', '--host', '127.0.0.1', ...args], { stdio: ['ignore', 'pipe', 'inherit'], env: { ...process.env, RELAY_LOG_TOKEN: '', RELAY_ARGS: '', COLLAB_SCENES: '', ...env } });
  procs.push(p);
  p.out = '';
  p.port = await new Promise((res, rej) => {
    p.stdout.on('data', d => { p.out += d; const m = /listening on https?:\/\/[^\s]+:(\d+)/.exec(p.out); if (m) res(+m[1]); });
    p.on('exit', c => rej(new Error('relay exited with ' + c)));
    setTimeout(() => rej(new Error('relay did not start')), 5000);
  });
  return p;
}
const relay = await start(['--static', REPO, '--timeout', '1', '--expire', '1', '--ping', '0.2']);
const port = relay.port;

// ---- HTTP with raw paths (no normalising)
function req(method, p, { body, headers = {}, at = port } = {}) {
  return new Promise((resolve, reject) => {
    const r = http.request({ host: '127.0.0.1', port: at, method, path: p, headers }, res => {
      const parts = [];
      res.on('data', c => parts.push(c));
      res.on('end', () => { const buf = Buffer.concat(parts); resolve({ status: res.statusCode, headers: res.headers, buf, text: buf.toString(), json: () => JSON.parse(buf.toString()) }); });
    });
    r.on('error', reject);
    if (body !== undefined) r.write(typeof body === 'string' ? body : JSON.stringify(body));
    r.end();
  });
}
const newRoom = async (body = { app: 'networks', version: 'v1' }) => (await req('POST', '/api/rooms', { body })).json().code;
const state = async code => (await req('GET', '/api/rooms/' + code)).json();

// ---- a WebSocket client (Node's own, as a browser would; headers: as a browser sends Origin, or a proxy X-Forwarded-For)
const client = (room, id, extra = '') => socket(`ws://127.0.0.1:${port}/api/ws?room=${room}&id=${id}${extra}`);
function socket(url, headers) {
  const ws = headers ? new WebSocket(url, { headers }) : new WebSocket(url);
  const c = { ws, q: [], closed: null };
  c.opened = new Promise(r => { ws.onopen = r; ws.onerror = e => { c.failed = true; r(e); }; });
  c.done = new Promise(r => { ws.onclose = e => { c.closed = { code: e.code, reason: e.reason }; r(c.closed); }; });
  ws.binaryType = 'arraybuffer';   // (live sound's frames, v162: kept as { bin: Buffer })
  ws.onmessage = e => c.q.push(typeof e.data === 'string' ? JSON.parse(e.data) : { bin: Buffer.from(e.data) });
  c.send = m => ws.send(typeof m === 'string' ? m : JSON.stringify(m));
  c.next = async (pred, ms = 2000) => {   // the first message so far (or within ms) that matches; it is taken
    for (const end = Date.now() + ms; ;) {
      const i = c.q.findIndex(pred);
      if (i >= 0) return c.q.splice(i, 1)[0];
      if (Date.now() > end) return null;
      await sleep(10);
    }
  };
  c.none = async (pred, ms = 300) => { await sleep(ms); return !c.q.some(pred); };
  c.closedIn = ms => Promise.race([c.done, sleep(ms).then(() => null)]);
  return c;
}
async function joined(room, id, hello) {
  const c = client(room, id);
  c.welcome = await c.next(is('welcome'));
  if (hello) c.send({ t: 'hello', ...hello });
  return c;
}

// ---- a peer of the introduction server (PeerJS's protocol at /peerjs), as PeerJS 1.5.5 connects
const peerQuery = (id, token, key = 'peerjs') => `/peerjs/peerjs?key=${key}&id=${encodeURIComponent(id)}&token=${token}&version=1.5.5`;
const peer = (id, token, key) => socket(`ws://127.0.0.1:${port}${peerQuery(id, token, key)}`);
const ty = (type, more = () => true) => m => m.type === type && more(m);
async function peerOpen(id, token) { const c = peer(id, token); c.open = await c.next(ty('OPEN')); return c; }

// ---- a raw client: masked frames by hand, server frames parsed
function frame({ op = 1, fin = true, payload = '', mask = true, rsv = 0, len }) {
  const body = Buffer.from(payload), n = len ?? body.length, key = mask ? crypto.randomBytes(4) : Buffer.alloc(0);
  const b0 = (fin ? 0x80 : 0) | rsv | op, m = mask ? 0x80 : 0;
  const head = n < 126 ? Buffer.from([b0, m | n]) : n < 65536 ? Buffer.from([b0, m | 126, n >> 8, n & 255]) : Buffer.from([b0, m | 127, 0, 0, 0, 0, (n >>> 24) & 255, (n >> 16) & 255, (n >> 8) & 255, n & 255]);
  if (mask) for (let i = 0; i < body.length; i++) body[i] ^= key[i & 3];
  return Buffer.concat([head, key, body]);
}
async function raw(pathAndQuery, { version = '13', at = port, host = 'x', headers = {} } = {}) {
  const s = net.connect(at, '127.0.0.1');
  await new Promise(r => s.once('connect', r));
  const r = { s, buf: Buffer.alloc(0), head: '', frames: [], msgs: [], ended: false };
  s.on('data', d => {
    r.buf = Buffer.concat([r.buf, d]);
    if (!r.head) { const i = r.buf.indexOf('\r\n\r\n'); if (i < 0) return; r.head = r.buf.subarray(0, i).toString(); r.buf = r.buf.subarray(i + 4); }
    while (r.buf.length >= 2) {
      let len = r.buf[1] & 0x7f, at = 2;
      if (len === 126) { if (r.buf.length < 4) return; len = r.buf.readUInt16BE(2); at = 4; }
      else if (len === 127) { if (r.buf.length < 10) return; len = r.buf.readUInt32BE(6); at = 10; }
      if (r.buf.length < at + len) return;
      const f = { op: r.buf[0] & 15, payload: r.buf.subarray(at, at + len) };
      r.frames.push(f);
      if (f.op === 1) r.msgs.push(JSON.parse(f.payload.toString()));
      r.buf = r.buf.subarray(at + len);
    }
  });
  s.on('close', () => { r.ended = true; });
  s.on('error', () => {});
  const more = Object.entries(headers).map(([k, v]) => `${k}: ${v}\r\n`).join('');
  s.write(`GET ${pathAndQuery} HTTP/1.1\r\nHost: ${host}\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Key: ${crypto.randomBytes(16).toString('base64')}\r\nSec-WebSocket-Version: ${version}\r\n${more}\r\n`);
  r.send = f => s.write(frame(f));
  r.wait = async (pred, ms = 2000) => { for (const end = Date.now() + ms; Date.now() < end; await sleep(10)) { const f = r.frames.find(pred); if (f) return f; } return null; };
  r.closeCode = async (ms = 2000) => { const f = await r.wait(f => f.op === 8, ms); return f && f.payload.length >= 2 ? f.payload.readUInt16BE(0) : null; };
  return r;
}

async function step(name, fn) {
  const before = failed;
  try { await fn(); } catch (err) { failed++; console.log('  FAIL', name, '-', err.stack || err); }
  console.log(failed === before ? 'ok  ' : 'FAIL', name);
}

// ---- the PC's Vive trackers (--trackers; relay/trackers.mjs, tools/trackers/SPEC.md): the bridge's datagrams faked by
// tools/trackers/fake.mjs (SteamVR's space turned and moved against the room by a known transform, so each pose's truth in
// room coordinates is known). `node relay/test.mjs --trackers` runs only these (seconds)
async function trackerSteps() {
  const { startFake, qAngle } = await import('../tools/trackers/fake.mjs');
  const { frameOf, toRoom, quatToRoom, TRK_FLOOR } = await import('./trackers.mjs');
  const udpOf = p => +((/Trackers: the bridge's readings on UDP 127\.0\.0\.1:(\d+)/.exec(p.out) || [])[1] || 0);
  const isTrk = m => m.t === 'fx' && m.k === '@trk';
  // a member of a room on relay `at`, keeping each @trk with the time it came
  async function member(at, room, id, extra = '') {
    const ws = new WebSocket(`ws://127.0.0.1:${at}/api/ws?room=${room}&id=${id}${extra}`), c = { ws, got: [], other: [] };
    ws.onmessage = e => { const m = JSON.parse(e.data); if (isTrk(m)) c.got.push({ m, rt: Date.now() }); else c.other.push(m); };
    await new Promise(r => { ws.onopen = r; ws.onerror = r; });
    for (let i = 0; i < 100 && !c.other.some(m => m.t === 'welcome'); i++) await sleep(10);
    c.set = (k, v) => ws.send(JSON.stringify({ t: 'set', batch: [[k, v]], cid: k }));
    c.window = async ms => { c.got.length = 0; await sleep(ms); return c.got.slice(); };
    return c;
  }
  const roomAt = async at => (await req('POST', '/api/rooms', { body: { app: 'networks', version: 'v1' }, at })).json().code;
  const SERIALS = ['LHR-FA4E0A01', 'LHR-FA4E0B02', 'LHR-FA4E0C03', 'LHR-FA4E0D04', 'LHR-FA4E0E05', 'LHR-FA4EF0D0', 'LHR-FA4EC0L1', 'LHR-FA4EC0R2'];
  const BASES = ['LHB-FA4EBA01', 'LHB-FA4EBA02'];

  await step('trackers: nothing without --trackers (no field in /api/ping, /api/trackers 404, no @trk for a room that asks)', async () => {
    const p = (await req('GET', '/api/ping')).json();
    ok(!('trackers' in p) && !('trackersSeen' in p), '/api/ping says nothing of trackers');
    ok((await req('GET', '/api/trackers')).status === 404 && (await req('GET', '/api/trackers/still?id=LHR-FA4E0A01')).status === 404, '/api/trackers and its still: 404');
    const code = await roomAt(port), c = await member(port, code, 'n1');
    c.set('trk', { on: true, m: { a: [0, 0, 0], b: [2, 0, 0] }, names: {}, by: 'n1', at: Date.now() });
    ok((await c.window(500)).length === 0 && !/Trackers:/.test(relay.out), 'no @trk to a room that uses trackers, no start line');
    c.ws.close();
  });

  // a relay with --trackers 0 (a free port, said in its start line) and the fake bridge sending to it: SteamVR's space is
  // the room turned 37 degrees about y and moved by (2.4, 0.012, -1.1) m
  const T = await start(['--trackers', '0', '--ping', '0.2', '--timeout', '5']), udp = udpOf(T);
  const F = startFake({ port: udp, turn: 37 * Math.PI / 180, move: [2.4, 0.012, -1.1] });
  let spotA = null, spotB = null;
  try {
    await step('trackers (--trackers): the bridge\'s datagrams on UDP 127.0.0.1; /api/ping says so; GET /api/trackers lists them raw in SteamVR\'s space', async () => {
      ok(udp > 0 && T.out.indexOf('Trackers:') < T.out.indexOf('listening on'), 'the start line says the UDP port (before the relay listens)');
      let L = [];
      for (let i = 0; i < 100 && L.length < 10; i++) { await sleep(20); L = (await req('GET', '/api/trackers', { at: T.port })).json().trackers; }
      const p = (await req('GET', '/api/ping', { at: T.port })).json();
      ok(p.trackers === true && p.trackersSeen === 5, `/api/ping: trackers true, trackersSeen 5 (${p.trackersSeen})`);
      ok(L.length === 10 && L.map(d => d.k).join() === 'trk,trk,trk,trk,trk,hmd,ctl,ctl,base,base', 'every device listed, trackers first, then the headset, its controllers, base stations: ' + L.map(d => d.k).join());
      const by = Object.fromEntries(L.map(d => [d.id, d]));
      ok(by['LHR-FA4EC0L1']?.h === 'l' && by['LHR-FA4EC0R2']?.h === 'r' && !('h' in by['LHR-FA4E0A01']), 'controllers with their hand, nothing else');
      ok(by['LHR-FA4E0A01'].b === 0.9 && by['LHR-FA4EF0D0'].b === null, 'batteries (0..1, null where there is none)');
      ok(L.every(d => d.ok === true && d.age >= 0 && d.age < 300 && d.p.length === 3 && Math.abs(Math.hypot(...d.q) - 1) < 1e-3), 'ok, ages under 0.3 s, turns of length 1');
      const a = F.raw([0, TRK_FLOOR, 0]), t = F.raw([1.5, 0.75, -0.5]);
      ok(Math.hypot(...by['LHR-FA4E0A01'].p.map((x, i) => x - a[i])) < 1e-4 && Math.hypot(...by['LHR-FA4E0E05'].p.map((x, i) => x - t[i])) < 1e-4, 'raw positions as SteamVR has them (the room turned and moved), within 0.1 mm');
      ok(qAngle(by['LHR-FA4E0E05'].q, F.rawQ([0, Math.sin(Math.PI / 12), 0, Math.cos(Math.PI / 12)])) < 0.02, 'raw turns as SteamVR has them');
    });

    await step('trackers: GET /api/trackers/still: a tracker lying still, its mean; one that moves, one not seen, one nudged 2 cm meanwhile, one losing tracking refused in words; bad asks 400', async () => {
      const still = async (id, ms = 500) => (await req('GET', `/api/trackers/still?id=${encodeURIComponent(id)}&ms=${ms}`, { at: T.port })).json();
      const t0 = Date.now(), A = await still('LHR-FA4E0A01'), dt = Date.now() - t0;
      ok(A.ok === true && dt >= 490 && dt < 1500 && A.n >= 30 && A.n <= 60 && A.spread <= 0.1, `lying on spot A: ok, about 45 readings in 0.5 s (${A.n}, ${dt} ms), spread ${A.spread} mm`);
      ok(Math.hypot(...A.p.map((x, i) => x - F.spots.a[i])) < 1e-4, 'its mean where the tracker on spot A is in SteamVR\'s space (0.1 mm)');
      const B = await still('LHR-FA4E0B02');
      ok(B.ok && Math.hypot(...B.p.map((x, i) => x - F.spots.b[i])) < 1e-4, 'spot B too');
      spotA = A.p; spotB = B.p;
      const C = await still('LHR-FA4E0C03', 300);
      ok(C.ok === false && /moved \d+ mm/.test(C.error) && C.spread > 5, 'one going round a circle: refused, it moved: ' + C.error);
      const N = await still('LHR-NOTHERE1', 300);
      ok(N.ok === false && /not seen/.test(N.error), 'one never seen: refused at once: ' + N.error);
      const E = 'LHR-FA4E0E05', e0 = F.devices.find(d => d.s === E).pose;
      const ask = still(E, 600);
      await sleep(250);
      F.set(E, () => ({ ...e0(0), p: [1.52, 0.75, -0.5] }));
      const Em = await ask;
      F.set(E, e0);
      ok(Em.ok === false && /moved/.test(Em.error) && Em.spread >= 9, `nudged 2 cm meanwhile: refused (${Em.spread} mm)`);
      const askL = still('LHR-FA4E0A01', 500);
      await sleep(150); F.lost('LHR-FA4E0A01', true); await sleep(100); F.lost('LHR-FA4E0A01', false);
      const Lo = await askL;
      ok(Lo.ok === false && /lost tracking/.test(Lo.error), 'losing tracking meanwhile: refused: ' + Lo.error);
      const bad = await Promise.all(['/api/trackers/still', '/api/trackers/still?id=has%20space', '/api/trackers/still?id=LHR-FA4E0A01&ms=50', '/api/trackers/still?id=LHR-FA4E0A01&ms=9000'].map(u => req('GET', u, { at: T.port })));
      ok(bad.every(r => r.status === 400), 'no id, a bad id, ms under 200 or over 5000: 400');
      ok((await req('POST', '/api/trackers', { at: T.port, body: {} })).status === 405 && (await req('OPTIONS', '/api/trackers', { at: T.port, headers: { Origin: 'https://x.example', 'Access-Control-Request-Method': 'GET' } })).status === 204, 'POST 405; a preflight answered');
    });

    await step('trackers: the room\'s frame from m is a headset\'s from its floor spots (shared.js\'s own fromMarks, floorUnder and basis, run here with three.js): points, turns, handedness', async () => {
      // shared.js's code itself, not a copy: a frame from floor spots (FLOOR_TIP as TRK_FLOOR), and the matrix that turns
      // local-floor (here SteamVR's space) into room coordinates as R.mi does (R.lf the identity)
      const src = fs.readFileSync(path.join(REPO, 'shared.js'), 'utf8');
      const grab = re => { const m = re.exec(src); if (!m) throw new Error('shared.js has no ' + re); return m[0]; };
      const code = [grab(/const level = x => \{[^\n]*\};/), grab(/const floorUnder = \(a, b\) => \{[\s\S]*?\n {2}\};/), grab(/const fromMarks = [^\n]*;/), grab(/function basis\(fr, out\) \{[\s\S]*?\n {2}\}/)].join('\n');
      const THREE = loadThree(null, threeRev(), REPO);   // (THREE_REV picks the copy, three-compat.js applied)
      const S = new Function('THREE', 'FLOOR_TIP', 'const _v = new THREE.Vector3(), _v2 = new THREE.Vector3(), _Y = new THREE.Vector3(0, 1, 0), onFloor = () => true, val = () => null, SAME = 0.1;\n' + code + '\nreturn { fromMarks, basis };')(THREE, TRK_FLOOR);
      let dp = 0, dq = 0, n = 0;
      const rnd = (lo, hi) => lo + Math.random() * (hi - lo);
      for (let i = 0; i < 300; i++) {
        const a = [rnd(-5, 5), rnd(-0.1, 0.1), rnd(-5, 5)], ang = rnd(-Math.PI, Math.PI), d = rnd(0.5, 6);
        const b = [a[0] + d * Math.cos(ang), a[1] + rnd(-0.04, 0.04), a[2] + d * Math.sin(ang)];
        const Mi = S.basis(S.fromMarks(a, b), new THREE.Matrix4()).invert(), F2 = frameOf({ a, b });
        const R = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().extractRotation(Mi));
        for (let j = 0; j < 5; j++) {
          const p = [rnd(-8, 8), rnd(-1, 3), rnd(-8, 8)], q = new THREE.Quaternion(rnd(-1, 1), rnd(-1, 1), rnd(-1, 1), rnd(-1, 1)).normalize();
          const want = new THREE.Vector3(...p).applyMatrix4(Mi), got = toRoom(F2, p);
          dp = Math.max(dp, Math.hypot(want.x - got[0], want.y - got[1], want.z - got[2]));
          const wq = R.clone().multiply(q), gq = quatToRoom(F2, [q.x, q.y, q.z, q.w]);
          dq = Math.max(dq, qAngle([wq.x, wq.y, wq.z, wq.w], gq)); n++;
        }
      }
      ok(dp < 1e-9 && dq < 1e-5, `${n} points and turns as shared.js turns a headset's into room coordinates: within ${dp.toExponential(1)} m and ${dq.toExponential(1)} degrees`);
      const F1 = frameOf({ a: [1, 0.3, 1], b: [3, 0.31, 1] }), o = toRoom(F1, [1, 0.3 + TRK_FLOOR, 1]), x = toRoom(F1, [3, 0.31, 1]), z = toRoom(F1, [1, 0.3, 2]);
      ok(Math.hypot(...o) < 1e-12 && Math.abs(x[0] - 2) < 1e-12 && Math.abs(x[2]) < 1e-12 && Math.abs(z[2] - 1) < 1e-12, 'spot A is the origin (its floor), x runs to spot B, z = x cross y (right-handed, as WebXR and SteamVR)');
      ok(frameOf({ a: [0, 0, 0], b: [0.05, 0, 0.05] }) === null && frameOf({ a: [0, 0, 0], b: [0, 1, 0] }) === null && frameOf({ a: [0, 0, 'x'], b: [1, 0, 0] }) === null && frameOf(null) === null && frameOf({ a: [0, 0, 0] }) === null,
        'no frame from points under 10 cm apart along the floor, one above the other, or not points');
    });

    await step('trackers: the room\'s frame from an area\'s crosses (v131: m.k with that area\'s floor points ra and rb) is a headset\'s calibration on that area (shared.js\'s own fitFrame), and the room\'s truth', async () => {
      const src = fs.readFileSync(path.join(REPO, 'shared.js'), 'utf8');
      const grab = re => { const m = re.exec(src); if (!m) throw new Error('shared.js has no ' + re); return m[0]; };
      const code = [grab(/const level = x => \{[^\n]*\};/), grab(/const yawOfX = [^\n]*;/), grab(/const floorUnder = \(a, b\) => \{[\s\S]*?\n {2}\};/), grab(/const fromMarks = [^\n]*;/),
        grab(/function fitFrame\(a, b, S\) \{[\s\S]*?\n {2}\}/), grab(/function basis\(fr, out\) \{[\s\S]*?\n {2}\}/)].join('\n');
      const THREE = loadThree(null, threeRev(), REPO), TIP = 0.02;   // (shared.js's FLOOR_TIP: a headset's touch over the floor)
      const S = new Function('THREE', 'FLOOR_TIP', 'const _v = new THREE.Vector3(), _v2 = new THREE.Vector3(), _Y = new THREE.Vector3(0, 1, 0), onFloor = () => true, val = () => null, SAME = 0.1;\n' + code + '\nreturn { fitFrame, basis };')(THREE, TIP);
      let dT = 0, dH = 0, n = 0;
      const rnd = (lo, hi) => lo + Math.random() * (hi - lo);
      for (let i = 0; i < 200; i++) {
        // the room in SteamVR's space (its truth), and an area's two crosses on a floor a step above or below the room's
        const W = new THREE.Matrix4().compose(new THREE.Vector3(rnd(-4, 4), rnd(-0.05, 0.05), rnd(-4, 4)), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), rnd(-Math.PI, Math.PI)), new THREE.Vector3(1, 1, 1));
        const step = rnd(-0.2, 0.2), ra = [rnd(-15, 15), step, rnd(-15, 15)], ang = rnd(-Math.PI, Math.PI), d = rnd(0.6, 4), rb = [ra[0] + d * Math.cos(ang), step + rnd(-0.03, 0.03), ra[2] + d * Math.sin(ang)];
        const at = (p, up) => new THREE.Vector3(p[0], p[1] + up, p[2]).applyMatrix4(W).toArray();
        const F = frameOf({ a: at(ra, TRK_FLOOR), b: at(rb, TRK_FLOOR), k: 'lab0001', ra, rb });
        const H = S.basis(S.fitFrame(at(ra, TIP), at(rb, TIP), { pair: 'lab0001', ra: [ra[0], ra[1] + TIP, ra[2]], rb: [rb[0], rb[1] + TIP, rb[2]] }), new THREE.Matrix4()).invert(), Wi = W.clone().invert();
        for (let j = 0; j < 5; j++) {
          const p = [rnd(-8, 8), rnd(-1, 3), rnd(-8, 8)], truth = new THREE.Vector3(...p).applyMatrix4(Wi), got = toRoom(F, p), hs = new THREE.Vector3(...p).applyMatrix4(H);
          dT = Math.max(dT, Math.hypot(truth.x - got[0], truth.y - got[1], truth.z - got[2])); dH = Math.max(dH, hs.distanceTo(new THREE.Vector3(...got))); n++;
        }
      }
      ok(dT < 1e-6 && dH < 1e-6, `${n} points: the trackers' frame from an area's crosses within ${dT.toExponential(1)} m of the room's truth, and of a headset's calibration on that area within ${dH.toExponential(1)} m`);
      ok(frameOf({ a: [0, 0, 0], b: [2, 0, 0], k: 'lab0001', ra: [5, 0, 5], rb: [5.05, 0, 5] }) === null && !!frameOf({ a: [0, 0, 0], b: [2, 0, 0], k: 'lab0001', ra: [5, 0, 5] }),
        'an area\'s points under 10 cm apart: no frame; an area with no second point: spots A and B\'s rule');
    });

    await step('trackers: a room lined up by hand (trk with on and m, a room key) gets @trk about 60 times a second, every pose within 1 mm and 0.05 degrees of the truth; only such rooms', async () => {
      const P = await roomAt(T.port), a1 = await member(T.port, P, 'a1'), b1 = await member(T.port, P, 'b1');
      const Q = await roomAt(T.port), q1 = await member(T.port, Q, 'q1');        // no trk
      const N = await roomAt(T.port), n1 = await member(T.port, N, 'n1');        // on, not lined up
      const O = await roomAt(T.port), o1 = await member(T.port, O, 'o1');        // lined up, off
      const Z = await roomAt(T.port), z1 = await member(T.port, Z, 'z1');        // on, its two points one above the other
      a1.set('trk', { on: true, m: { a: spotA, b: spotB }, names: { 'LHR-FA4E0A01': 'Spot A' }, by: 'a1', at: Date.now() });
      n1.set('trk', { on: true, m: null, names: {}, by: 'n1', at: Date.now() });
      o1.set('trk', { on: false, m: { a: spotA, b: spotB }, names: {}, by: 'o1', at: Date.now() });
      z1.set('trk', { on: true, m: { a: spotA, b: [spotA[0], spotA[1] + 1, spotA[2]] }, names: {}, by: 'z1', at: Date.now() });
      await sleep(300);
      [a1, b1, q1, n1, o1, z1].forEach(c => { c.got.length = 0; });
      await sleep(2000);
      const G = a1.got.slice(), Gb = b1.got.length;
      ok(G.length >= 100 && G.length <= 125 && Math.abs(Gb - G.length) <= 6, `about 60 a second to each member (${G.length} and ${Gb} in 2 s)`);
      ok(G.every(({ m }) => m.by === '' && m.v.l === 'hand' && Array.isArray(m.v.t)), 'sent by the relay itself (by \'\'), l \'hand\'');
      const late = G.map(({ m, rt }) => rt - m.v.at).sort((x, y) => x - y);
      ok(late[0] >= -5 && late[Math.floor(late.length / 2)] < 40, `at: the relay's time of the newest reading (median ${late[Math.floor(late.length / 2)]} ms before it came)`);
      const ids = G.at(-1).m.v.t.map(x => x[0]);
      ok(ids.join() === SERIALS.join() && !BASES.some(b => ids.includes(b)), 'every tracker, the headset and its controllers; never a base station');
      ok(G.at(-1).m.v.t.map(x => x[12]).join('') === 'ttttthlr' && G.at(-1).m.v.t.every(x => x.length === 13 && x[11] === 1), 'kinds t, h, l, r; ok 1');
      // each tuple against the pose the fake sent in that datagram, in room coordinates: the datagram is the one sent next
      // to at whose circling tracker (1.3 m/s: 14 mm between readings) is where the message has it
      let dp = 0, dq = 0, dv = 0, matched = 0;
      const dist = (e, p) => Math.hypot(...e.p.map((y, i) => y - p[i]));
      for (const { m } of G) {
        const c = m.v.t.find(x => x[0] === 'LHR-FA4E0C03'), H = F.history.get('LHR-FA4E0C03').filter(h => h.at >= m.v.at - 40 && h.at <= m.v.at + 5);
        if (!c || !H.length) continue;
        const sent = H.reduce((best, e) => (dist(e, c.slice(1, 4)) < dist(best, c.slice(1, 4)) ? e : best)).at;
        for (const x of m.v.t) {
          const h = F.history.get(x[0]).find(e => e.at === sent), p = [x[1], x[2], x[3]];
          if (!h) continue;
          dp = Math.max(dp, dist(h, p) * 1000);
          dq = Math.max(dq, qAngle(h.q, [x[4], x[5], x[6], x[7]]));
          dv = Math.max(dv, Math.hypot(h.v[0] - x[8], h.v[1] - x[9], h.v[2] - x[10]));
          matched++;
        }
      }
      ok(matched >= G.length * 7 && dp <= 1 && dq <= 0.05, `${matched} poses in room coordinates within ${dp.toFixed(2)} mm and ${dq.toFixed(3)} degrees of the truth (1 mm, 0.05)`);
      ok(dv < 0.01, `velocities turned into the room as well (within ${(dv * 1000).toFixed(1)} mm/s)`);
      console.log(`  (measured: ${G.length} @trk in 2 s; ${matched} poses within ${dp.toFixed(2)} mm and ${dq.toFixed(3)} degrees, velocities ${(dv * 1000).toFixed(1)} mm/s; median ${late[Math.floor(late.length / 2)]} ms from a reading to its message)`);
      const last = Object.fromEntries(G.at(-1).m.v.t.map(x => [x[0], x]));
      ok(Math.hypot(...last['LHR-FA4E0A01'].slice(1, 4)) < 1e-3 && Math.hypot(last['LHR-FA4E0B02'][1] - 2, last['LHR-FA4E0B02'][2], last['LHR-FA4E0B02'][3]) < 1e-3,
        'the tracker on spot A at the room\'s origin, on spot B 2 m along x');
      ok(q1.got.length === 0 && o1.got.length === 0, 'nothing to a room without trk, or with trk off');
      a1.ws.send(JSON.stringify({ t: 'fx', k: '@trk', v: { at: 1, l: 'hand', t: [] } }));   // (a member cannot pass one off as the relay's)
      await sleep(200);
      ok(a1.other.some(m => m.t === 'error' && m.code === 'bad') && !b1.got.some(({ m }) => m.v.at === 1), 'a member\'s own @trk refused (not a key a member may use)');
      ok(n1.got.length >= 1 && n1.got.length <= 3 && n1.got.every(({ m }) => m.v.l === '' && m.v.t.length === 0 && m.v.at > 0), `on but not lined up: once a second, l '' and no trackers (${n1.got.length} in 2 s)`);
      ok(z1.got.length >= 1 && z1.got.length <= 3 && z1.got.every(({ m }) => m.v.l === ''), 'two points one above the other: not lined up');
      // m written again (spot B taken again by hand) moves the room; trk turned off stops it at once
      n1.set('trk', { on: true, m: { a: spotA, b: spotB }, names: {}, by: 'n1', at: Date.now() });
      await sleep(400);
      ok(n1.got.at(-1)?.m.v.l === 'hand', 'm written into a room that was on: lined up from then on');
      a1.set('trk', { on: false, m: { a: spotA, b: spotB }, names: {}, by: 'a1', at: Date.now() });
      await sleep(200);
      ok((await a1.window(500)).length === 0, 'trk turned off: none');
      a1.set('trk', { on: true, m: { a: spotA, b: spotB }, names: {}, by: 'a1', at: Date.now() });
      [a1, b1, q1, n1, o1, z1].forEach(c => c.ws.close());
    });

    await step('trackers: the bridge silent: @trk once a second, each tracker ok 0 from 0.5 s; one switched off left out after 5 s; then 60 a second again', async () => {
      const P = await roomAt(T.port), c = await member(T.port, P, 's1');
      c.set('trk', { on: true, m: { a: spotA, b: spotB }, names: {}, by: 's1', at: Date.now() });
      await sleep(300);
      F.pause(true);
      const quiet = await c.window(2300);
      ok(quiet.length >= 2 && quiet.length <= 4, `silent: once a second (${quiet.length} in 2.3 s)`);
      ok(quiet.at(-1).m.v.t.length === 8 && quiet.at(-1).m.v.t.every(x => x[11] === 0), 'every tracker ok 0, its last pose kept');
      F.off('LHR-FA4E0D04'); F.pause(false);
      const back = await c.window(1000);
      ok(back.length >= 50 && back.at(-1).m.v.t.find(x => x[0] === 'LHR-FA4E0D04')?.[11] === 0 && back.at(-1).m.v.t.filter(x => x[11] === 1).length === 7, `going again: about 60 a second (${back.length}), the one switched off ok 0`);
      await sleep(2200);
      const gone = (await c.window(300)).at(-1);
      ok(gone && gone.m.v.t.length === 7 && !gone.m.v.t.some(x => x[0] === 'LHR-FA4E0D04'), 'not heard from for 5 s: left out');
      F.off('LHR-FA4E0D04', false);
      c.ws.close();
    });

    await step('trackers: bad datagrams ignored and counted (not JSON, not the bridge\'s, too big), bad readings left out one by one, the rest taken', async () => {
      const at = T.out.length, ok1 = { s: 'LHR-600D0007', k: 'trk', p: [1, 2, 3], q: [0, 0, 0, 1], ok: true, b: 2 };
      const r = x => ({ s: 'LHR-BAD00000', k: 'trk', p: [0, 0, 0], q: [0, 0, 0, 1], ok: true, b: null, ...x });
      F.send('not json'); F.send('{}'); F.send({ v: 2, d: [] }); F.send({ v: 1, d: 'x' });
      F.send({ v: 1, t: 1, d: [ok1], pad: 'x'.repeat(9000) });
      F.send({ v: 1, t: 1, d: [r({ s: 'LHR BAD SPACE' }), r({ s: 'LHR-BAD00001', k: 'xyz' }), r({ s: 'LHR-BAD00002', p: [0, 0] }), r({ s: 'LHR-BAD00003', q: [0, 0, 0, 0] }),
        r({ s: 'LHR-BAD00004', p: [0, 0, '1'] }), r({ s: 'LHR-BAD00005', p: [0, 0, 1e9] }), r({ s: 'LHR-BAD00006', ok: 'yes' }), ok1] });
      await sleep(1600);
      const said = T.out.slice(at), nd = [...said.matchAll(/(\d+) bad datagrams?/g)].reduce((s, m) => s + +m[1], 0), nr = [...said.matchAll(/(\d+) bad readings?/g)].reduce((s, m) => s + +m[1], 0);
      ok(nd === 5 && nr === 7, `said in the log once a second: 5 bad datagrams and 7 bad readings (${nd}, ${nr})`);
      const L = (await req('GET', '/api/trackers', { at: T.port })).json().trackers;
      ok(L.some(d => d.id === 'LHR-600D0007' && d.b === null) && !L.some(d => /BAD/.test(d.id)) && L.length === 11, 'the good reading next to them taken (a battery out of range: null), none of the bad');
      ok((await req('GET', '/api/ping', { at: T.port })).status === 200 && /LHR-600D0007 \(tracker\) seen/.test(T.out), 'the relay goes on; a new device said once in the log');
    });
  } finally { F.stop(); T.kill(); }

  await step('trackers: with a password, /api/trackers and its still need it (Bearer or ?token=), as the API; never in a log line', async () => {
    const PASS = 'trk' + crypto.randomBytes(5).toString('hex');
    const P = await start(['--trackers', '0', '--ping', '0.2'], { COLLAB_TOKEN: PASS }), F2 = startFake({ port: udpOf(P) });
    try {
      await sleep(300);
      ok((await req('GET', '/api/trackers', { at: P.port })).status === 401 && (await req('GET', '/api/trackers/still?id=LHR-FA4E0A01', { at: P.port })).status === 401, 'without it: 401');
      const L = await req('GET', '/api/trackers', { at: P.port, headers: { Authorization: 'Bearer ' + PASS } }), S = await req('GET', `/api/trackers/still?id=LHR-FA4E0A01&ms=300&token=${PASS}`, { at: P.port });
      ok(L.status === 200 && L.json().trackers.length === 10 && S.status === 200 && S.json().ok === true, 'with it (Bearer, ?token=): the list and a still tracker');
      ok((await req('GET', '/api/ping?token=' + PASS, { at: P.port })).json().trackersSeen === 5 && !P.out.includes(PASS), '/api/ping with it says trackersSeen; the password in no log line');
    } finally { F2.stop(); P.kill(); }
  });

  await step('trackers: --trackers in RELAY_ARGS; a UDP port another relay holds stops the start with a sentence; bridge.py --fake to the relay (when python3 is here)', async () => {
    const E = await start(['--ping', '0.2'], { RELAY_ARGS: '--trackers 0' }), held = udpOf(E);
    ok(held > 0 && (await req('GET', '/api/ping', { at: E.port })).json().trackers === true, 'RELAY_ARGS="--trackers 0"');
    await start(['--trackers', String(held)]).then(p => { p.kill(); }, () => {});
    await sleep(200);   // (its last line may come after its exit)
    const refused = procs.at(-1).out;
    ok(procs.at(-1).exitCode === 1 && new RegExp(`cannot listen on UDP 127\\.0\\.0\\.1:${held}`).test(refused), 'a port another relay holds: a sentence, exit 1: ' + refused.trim().split('\n')[0]);
    let py = '';
    try { py = execFileSync('python3', ['--version'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }); } catch { /* none */ }
    if (!py) { console.log('  (no python3 here: bridge.py --fake not tried)'); E.kill(); return; }
    const at = E.out.length;
    execFileSync('python3', ['-I', path.join(REPO, 'tools/trackers/bridge.py'), '--fake', '--port', String(held), '--seconds', '1', '--quiet'], { stdio: 'ignore', timeout: 15000 });
    const L = (await req('GET', '/api/trackers', { at: E.port })).json().trackers;
    ok(L.length === 10 && L.map(d => d.k).join() === 'trk,trk,trk,trk,trk,hmd,ctl,ctl,base,base' && L.filter(d => d.h).map(d => d.h).join() === 'l,r', 'bridge.py --fake: its devices taken, with their kinds and hands');
    await sleep(1100);
    ok(!/bad (datagram|reading)/.test(E.out.slice(at)), 'none of its datagrams or readings ignored');
    E.kill();
  });
}

// ---- OSC for the output page (--osc-out, --osc-in; relay/osc.mjs, tools/output/SPEC.md, Wire 3): the codec, a relay
// sending to a UDP listener here and taking datagrams on its in port, the trackers as OSC. `node relay/test.mjs --osc`
// runs only these (seconds)
async function oscSteps() {
  const dgram = await import('node:dgram');
  const { encode, decode, checkMsg, parseTarget, parseIn } = await import('./osc.mjs');
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  const str = s => { const b = Buffer.from(s, 'utf8'), o = Buffer.alloc((b.length + 4) & ~3); b.copy(o); return o; };
  const i32 = v => { const b = Buffer.alloc(4); b.writeInt32BE(v); return b; };
  const raw = (addr, tags, ...parts) => Buffer.concat([str(addr), str(',' + tags), ...parts]);
  const bundle = (...els) => Buffer.concat([str('#bundle'), Buffer.alloc(8, 1), ...els.flatMap(e => [i32(e.length), e])]);

  await step('osc: the codec (round trips of every type, padding at every length mod 4, exact bytes, a bundle in a bundle, bad packets refused, int64 and float64 normalised)', async () => {
    const m1 = ['/a/b', 'ifsTFN', -7, 2.5, 'hé llo'], m2 = ['/x', 'iiff', 2147483647, -2147483648, 0.25, -1e10], m3 = ['/n', ''];
    ok([m1, m2, m3].every(m => { const d = decode(encode(m)); return d && d.length === 1 && same(d[0], m); }), 'i, f, s, T, F, N and none at all: round trips');
    ok(encode(['/foo', 'i', 1000]).equals(Buffer.from('2f666f6f000000002c690000000003e8', 'hex')) && encode(['/foo', 'f', 1]).equals(Buffer.from('2f666f6f000000002c6600003f800000', 'hex')),
      'exact bytes: address and type tags NUL-padded to 4, int32 and float32 big-endian');
    let padOk = true;
    for (let n = 0; n <= 9; n++) {
      const a = '/' + 'x'.repeat(n), s = 'y'.repeat(n), b = encode([a, 'si', s, n]);
      padOk = padOk && b.length % 4 === 0 && b[a.length] === 0 && b.readInt32BE(b.length - 4) === n && same(decode(b)[0], [a, 'si', s, n]);
    }
    ok(padOk, 'addresses and strings of every length 1 to 10 (every length mod 4): padded, each with its NUL, round trips');
    const A = encode(['/one', 'i', 1]), B = encode(['/two', 's', 'b']), C = encode(['/three', 'f', 0.5]);
    ok(same(decode(bundle(A, bundle(B, C))), [['/one', 'i', 1], ['/two', 's', 'b'], ['/three', 'f', 0.5]]), 'a bundle in a bundle: flattened, in order, timetags ignored');
    let deep = A;
    for (let d = 0; d < 4; d++) deep = bundle(deep);
    ok(same(decode(deep), [['/one', 'i', 1]]) && decode(bundle(deep)) === null, 'nested to depth 4 taken; deeper refused');
    const h = v => { const b = Buffer.alloc(8); b.writeBigInt64BE(v); return b; }, d = v => { const b = Buffer.alloc(8); b.writeDoubleBE(v); return b; };
    const N = decode(raw('/n', 'hhdSc' + 'TFNI', h(5000000000n), h(2n ** 62n), d(0.1), str('big S'), i32(0x41)));
    ok(N && same(N[0], ['/n', 'iffssTFNI', 5000000000, 2 ** 62, 0.1, 'big S', 'A']),
      'int64 within a safe integer as i, beyond as f; float64 as f; S and c as s; T, F, N, I kept: ' + JSON.stringify(N && N[0]));
    const bad = [Buffer.alloc(0), Buffer.from('nonsense'), raw('/b', 'b', i32(1), Buffer.alloc(4)), raw('/t', 't', Buffer.alloc(8)), raw('/r', 'r', i32(1)), raw('/a', '[i]', i32(1)),
      raw('/x', 'i'), raw('/x', 'i', i32(1), i32(2)), Buffer.concat([str('/x'), Buffer.from(',i\0'), i32(1)]), Buffer.from('/abc'), raw('/x', 'f', Buffer.from('7fc00000', 'hex')),
      Buffer.concat([str('#bundle'), Buffer.alloc(8), i32(12), A]), Buffer.concat([str('#bundle'), Buffer.alloc(8), i32(7), A]), Buffer.concat([str('/x'), str('i'), i32(1)]), raw('no slash', '')];
    ok(bad.every(b => decode(b) === null), 'bad packets refused whole: empty, not OSC, blobs, timetags, colours, arrays, too few or too many bytes, bad padding, NaN, a bundle\'s element of the wrong size, no comma, no slash: ' + bad.map(b => (decode(b) === null ? 0 : 1)).join(''));
    ok(!checkMsg(['/a b', '']) && !checkMsg(['a', '']) && !checkMsg(['/a', ',i', 1]) && !checkMsg(['/a', 'i', 1.5]) && !checkMsg(['/a', 'i', 2 ** 31]) && !checkMsg(['/a', 'f', NaN]) && !checkMsg(['/a', 'f', 1e300]) &&
      !checkMsg(['/a', 's', 'x'.repeat(257)]) && !checkMsg(['/a', 'i']) && !checkMsg(['/a', 'i', 1, 2]) && !checkMsg(['/a', 'b', 1]) && !checkMsg(['/' + 'x'.repeat(256), '']) && !checkMsg('/a') && encode(['/a', 'i', 'x']) === null &&
      checkMsg(['/' + 'x'.repeat(255), '']) && checkMsg(['/a', 's', 'x'.repeat(256)]) && checkMsg(['/a', 'TFN']),
      'a page\'s message checked (address, types, each argument, their count)');
    ok(same(parseTarget('127.0.0.1:9000'), { host: '127.0.0.1', port: 9000 }) && same(parseTarget('studio-pc.local:7000'), { host: 'studio-pc.local', port: 7000 }) &&
      [':9000', '1.2.3:9000', '999.1.1.1:9', 'host:0', 'host:70000', 'host', 'a b:1'].every(x => parseTarget(x) === null), '--osc-out\'s words');
    ok(same(parseIn('9001'), { addr: '127.0.0.1', port: 9001 }) && same(parseIn('127.0.0.1:0'), { addr: '127.0.0.1', port: 0 }) && ['x', '1.2.3:9', '9:70000', 'host:9'].every(x => parseIn(x) === null), '--osc-in\'s words');
  });

  // a UDP listener here (the targets of --osc-out), keeping every datagram
  async function listener() {
    const s = dgram.createSocket({ type: 'udp4', recvBufferSize: 8 << 20 }), L = { s, got: [] };
    s.on('message', b => L.got.push({ b, rt: Date.now() }));
    await new Promise(r => s.bind(0, '127.0.0.1', r));
    L.port = s.address().port;
    L.msgs = () => L.got.map(g => decode(g.b)?.[0]).filter(Boolean);
    return L;
  }
  const udpSend = (p, buf) => new Promise(r => { const s = dgram.createSocket('udp4'); s.send(buf, p, '127.0.0.1', () => { s.close(); r(); }); });
  const inPortOf = p => +((/in on UDP [\d.]+:(\d+)/.exec(p.out) || [])[1] || 0);
  const at = (P, room, id) => socket(`ws://127.0.0.1:${P.port}/api/ws?room=${room}&id=${id}`);
  const roomAt = async P => (await req('POST', '/api/rooms', { body: { app: 'networks', version: 'v1' }, at: P.port })).json().code;
  const isOsc = m => m.t === 'fx' && m.k === '@osc';
  async function member(P, room, id, hello) { const c = at(P, room, id); c.welcome = await c.next(is('welcome')); if (hello) c.send({ t: 'hello', name: id, color: '#336699', kind: 'desktop', ...hello }); return c; }

  await step('osc: nothing without --osc-out or --osc-in (no osc in /api/ping; osc from an output page dropped, osc-cfg answered with nothing on)', async () => {
    ok(!('osc' in (await req('GET', '/api/ping')).json()), '/api/ping says nothing of OSC');
    const code = await newRoom(), c = await joined(code, 'op0', { name: 'Output page', kind: 'desktop', out: 1 });
    c.send({ t: 'osc', m: [['/a', 'i', 1]] }); c.send({ t: 'osc-cfg', trk: true });
    const st = await c.next(isOsc);
    ok(st && st.by === '' && same(st.v.st, { out: 0, in: 0, trk: 'off', sent: 0, got: 0, dropped: 1 }) && !c.q.some(is('error')), 'osc dropped and counted; the status says no target, no in port, trackers off: ' + JSON.stringify(st && st.v));
    c.ws.close();
  });

  const L = await listener();
  const O = await start(['--osc-out', `127.0.0.1:${L.port}`, '--osc-in', '0', '--ping', '0.2', '--timeout', '5']), inPort = inPortOf(O);
  try {
    await step('osc: --osc-out and --osc-in: the start line, /api/ping\'s osc (never a target\'s address), out in hello and the members list', async () => {
      ok(inPort > 0 && new RegExp(`OSC: out to 127\\.0\\.0\\.1:${L.port}; in on UDP 127\\.0\\.0\\.1:${inPort}`).test(O.out) && O.out.indexOf('OSC:') < O.out.indexOf('listening on'), 'the start line: the targets and the in port (before the relay listens): ' + (/OSC:.*/.exec(O.out) || [''])[0]);
      const p = await req('GET', '/api/ping', { at: O.port });
      ok(same(p.json().osc, { out: 1, in: inPort, trk: false }) && !p.text.includes(String(L.port)), '/api/ping: osc { out: 1, in, trk: false }, no target address: ' + JSON.stringify(p.json().osc));
      const code = await roomAt(O), a = await member(O, code, 'op1', { out: 1 }), b = await member(O, code, 'pg1', {});
      const ms = await b.next(is('members', m => m.members.length === 2 && m.members.every(x => x.name)));
      ok(ms && ms.members.find(x => x.id === 'op1').out === 1 && !('out' in ms.members.find(x => x.id === 'pg1')), 'out: 1 for the output page alone in the members list');
      ok(/hello op1 "op1" desktop output page/.test(O.out), 'the log says which member is an output page');
      const st = (await req('GET', '/api/rooms/' + code, { at: O.port })).json();
      ok(st.members.find(x => x.id === 'op1').out === 1, '... and in GET /api/rooms/<code>');
      a.ws.close(); b.ws.close();
    });

    await step('osc: an output page\'s osc goes to the targets as the exact bytes; a bad message dropped and counted, the rest sent; another member refused; a member\'s own @osc refused', async () => {
      const code = await roomAt(O), a = await member(O, code, 'op2', { out: 1 }), b = await member(O, code, 'pg2', {});
      await sleep(100);
      L.got.length = 0;
      const good = [['/studio/cube/ab12cd/enter', 'ssssi', 'Ada', '#336699', 'pg2', 'Door', 1], ['/room/person/1/head', 'fffffff', 1.5, 1.7, -0.25, 0, 0.7071, 0, 0.7071], ['/x', 'TFN']];
      a.send({ t: 'osc', m: [good[0], ['/bad address', 'i', 1], good[1], ['/y', 'i', 0.5], good[2]] });
      for (let i = 0; i < 100 && L.got.length < 3; i++) await sleep(10);
      await sleep(100);
      ok(L.got.length === 3 && L.got.every((g, i) => g.b.equals(encode(good[i]))), `the listener got the three good ones as their exact bytes, in order (${L.got.length})`);
      b.send({ t: 'osc', m: [['/z', 'i', 1]] });
      const e = await b.next(is('error'));
      b.send({ t: 'osc', m: [['/z', 'i', 1]] });
      await sleep(200);
      ok(e && e.code === 'bad' && /output page/.test(e.text) && L.got.length === 3 && !b.q.some(is('error')), 'a member whose hello had no out: refused (once), nothing sent: ' + (e && e.text));
      a.send({ t: 'osc', m: [] }); a.send({ t: 'osc', m: Array.from({ length: 129 }, () => ['/a', '']) }); a.send({ t: 'osc', m: 'x' });
      const errs = [await a.next(is('error')), await a.next(is('error')), await a.next(is('error'))];
      ok(errs.every(x => x && x.code === 'bad'), 'no messages, 129, not a list: refused as bad');
      a.send({ t: 'fx', k: '@osc', v: { at: 1, m: [['/studio/press', 's', 'ab12cd']] } });
      ok((await a.next(is('error')))?.code === 'bad' && await b.none(isOsc, 200), 'a member\'s own @osc refused (not a key a member may use), nobody gets it');
      a.send({ t: 'osc-cfg', trk: false });
      const st = await a.next(isOsc);
      ok(st && st.by === '' && same(st.v.st, { out: 1, in: inPort, trk: 'off', sent: 3, got: 0, dropped: 2 }), 'osc-cfg answered at once with the room\'s counts (3 sent, 2 bad dropped): ' + JSON.stringify(st && st.v.st));
      a.send({ t: 'osc-cfg', trk: 'yes' });
      ok((await a.next(is('error')))?.code === 'bad', 'osc-cfg with trk not a boolean: bad');
      const st2 = await a.next(m => isOsc(m) && m.v.st, 2600);
      ok(!!st2, 'the status again within 2 s while connected');
      ok(!O.out.includes('Ada') && !O.out.includes('/studio/cube'), 'no message\'s contents in the log');
      a.ws.close(); b.ws.close();
    });

    await step('osc: at most 2,000 messages a second from a member: the rest dropped, counted and said in the log (counts only)', async () => {
      const code = await roomAt(O), a = await member(O, code, 'op3', { out: 1 });
      await sleep(1100);
      L.got.length = 0;
      const frame = Array.from({ length: 100 }, (_, i) => ['/rate', 'i', i]);
      for (let i = 0; i < 30; i++) a.send({ t: 'osc', m: frame });
      a.send({ t: 'osc-cfg', trk: false });
      const st = (await a.next(isOsc)).v.st;
      ok(st.sent === 2000 && st.dropped === 1000, `3,000 in a burst: 2,000 sent, 1,000 dropped (${st.sent}, ${st.dropped})`);
      for (let i = 0; i < 200 && L.got.length < 2000; i++) await sleep(10);
      ok(L.got.length >= 1900 && L.got.length <= 2000, `the listener got them (${L.got.length}; UDP on this machine may lose a few)`);
      let said = '';
      for (let i = 0; i < 300 && !said; i++) { await sleep(20); said = (new RegExp(`${code} OSC from op3: (\\d+) dropped`).exec(O.out) || [])[1] || ''; }
      ok(said === '1000' && !/\/rate/.test(O.out), 'the log: 1000 dropped, never their contents: ' + said);
      a.ws.close();
    });

    await step('osc: a datagram on the in port reaches every output page of every room as @osc (by \'\', at, its messages normalised), nobody else; a bad one counted', async () => {
      const r1 = await roomAt(O), r2 = await roomAt(O);
      const a = await member(O, r1, 'op4', { out: 1 }), b = await member(O, r1, 'pg4', {}), c = await member(O, r2, 'op5', { out: 1 });
      await sleep(150);
      const t0 = Date.now();
      await udpSend(inPort, encode(['/studio/press', 's', 'ab12cd']));
      const x = await a.next(m => isOsc(m) && m.v.m), y = await c.next(m => isOsc(m) && m.v.m);
      ok(x && y && x.by === '' && same(x.v.m, [['/studio/press', 's', 'ab12cd']]) && same(y.v.m, x.v.m) && x.v.at >= t0 - 5 && x.v.at <= Date.now(), 'both rooms\' output pages got it, by \'\', at the relay\'s time');
      await udpSend(inPort, bundle(encode(['/studio/beat', 'f', 120]), bundle(raw('/d', 'dS', Buffer.from('3ff8000000000000', 'hex'), str('w')))));
      const z = await a.next(m => isOsc(m) && m.v.m);
      ok(z && same(z.v.m, [['/studio/beat', 'f', 120], ['/d', 'fs', 1.5, 'w']]), 'a bundle in a bundle: one @osc with its messages flattened and normalised: ' + JSON.stringify(z && z.v.m));
      await udpSend(inPort, Buffer.from('not osc at all'));
      await udpSend(inPort, raw('/blob', 'b', i32(1), Buffer.alloc(4)));
      await sleep(200);
      ok(await b.none(isOsc, 100) && !a.q.some(m => isOsc(m) && m.v.m), 'a member that is not an output page gets none; bad packets reach nobody');
      a.send({ t: 'osc-cfg', trk: false });
      const st = await a.next(m => isOsc(m) && m.v.st);
      ok(st && st.v.st.got === 3, 'got: the messages that came in (3): ' + JSON.stringify(st && st.v.st));
      a.ws.close(); b.ws.close(); c.ws.close();
    });
  } finally { O.kill(); }

  await step('osc: --public without a password refuses to start (either flag), with one it starts; RELAY_ARGS; bad words and a held in port stop the start', async () => {
    const run = (args, env = {}) => new Promise(resolve => {
      const p = spawn(process.execPath, [path.join(HERE, 'server.mjs'), '--port', '0', '--host', '127.0.0.1', ...args], { stdio: ['ignore', 'pipe', 'inherit'], env: { ...process.env, RELAY_ARGS: '', COLLAB_TOKEN: '', COLLAB_SCENES: '', ...env } });
      procs.push(p);
      let out = '';
      p.stdout.on('data', d => { out += d; if (/listening on/.test(out)) { p.kill(); } });
      p.on('exit', code => resolve({ code, out }));
      setTimeout(() => { p.kill(); }, 3000);
    });
    const a = await run(['--public', '--osc-out', '127.0.0.1:9']), b = await run(['--public', '--osc-in', '0']);
    ok(a.code === 1 && b.code === 1 && /needs the relay's password/.test(a.out) && /needs the relay's password/.test(b.out), '--public with --osc-out or --osc-in and no password: refused, in a sentence');
    const PASS = 'osc' + crypto.randomBytes(5).toString('hex'), c = await run(['--public', '--osc-out', '127.0.0.1:9', '--osc-in', '0'], { COLLAB_TOKEN: PASS });
    ok(/listening on/.test(c.out) && /OSC: out to 127\.0\.0\.1:9/.test(c.out) && !c.out.includes(PASS), 'with a password: it starts (the password in no line)');
    const d = await run([], { RELAY_ARGS: '--osc-out 127.0.0.1:9,127.0.0.1:10 --osc-in 127.0.0.1:0' });
    ok(/OSC: out to 127\.0\.0\.1:9, 127\.0\.0\.1:10; in on UDP 127\.0\.0\.1:\d+/.test(d.out), 'RELAY_ARGS, two targets comma separated, an address for the in port');
    const e = await Promise.all([run(['--osc-out', 'nohost']), run(['--osc-in', 'x']), run(['--osc-out', Array.from({ length: 9 }, (_, i) => '127.0.0.1:' + (9 + i)).join(',')])]);
    ok(e.every(x => x.code === 1) && /--osc-out takes host:port/.test(e[0].out) && /--osc-in takes/.test(e[1].out) && /at most 8/.test(e[2].out), 'a bad target, a bad port, nine targets: refused, saying why');
    const held = dgram.createSocket('udp4');
    await new Promise(r => held.bind(0, '127.0.0.1', r));
    const f = await run(['--osc-in', '127.0.0.1:' + held.address().port]);
    held.close();
    ok(f.code === 1 && /--osc-in: cannot listen on UDP/.test(f.out), 'a UDP port another program holds: a sentence, exit 1');
    const P2 = await start(['--osc-in', '0', '--quiet'], { COLLAB_TOKEN: PASS });
    ok((await req('GET', '/api/ping', { at: P2.port })).status === 401 && (await req('GET', '/api/ping?token=' + PASS, { at: P2.port })).json().osc?.out === 0, 'with a password /api/ping needs it as ever; then osc { out: 0, in }');
    P2.kill();
  });

  await step('osc: the trackers as OSC (--trackers and --osc-out, asked by an output page): /room/tracker/<serial> in the room\'s coordinates equal to @trk\'s within 1 mm, ok and kind, names every 2 s, never a base station; another room\'s page asking takes them', async () => {
    const { startFake, qAngle } = await import('../tools/trackers/fake.mjs');
    const T = await start(['--trackers', '0', '--osc-out', `127.0.0.1:${L.port}`, '--ping', '0.2', '--timeout', '5']);
    const udp = +((/Trackers: the bridge's readings on UDP 127\.0\.0\.1:(\d+)/.exec(T.out) || [])[1] || 0);
    const F = startFake({ port: udp, turn: 37 * Math.PI / 180, move: [2.4, 0.012, -1.1] });
    try {
      ok(/OSC: the trackers go as OSC/.test(T.out) && (await req('GET', '/api/ping', { at: T.port })).json().osc?.trk === true, 'the start line says so; /api/ping osc.trk true');
      const code = await roomAt(T), op = await member(T, code, 'op6', { out: 1 }), hs = await member(T, code, 'hs6', {});
      L.got.length = 0;
      op.send({ t: 'osc-cfg', trk: true });
      ok((await op.next(isOsc)).v.st.trk === 'unaligned', 'asked before the room is lined up: trk \'unaligned\'');
      await sleep(300);
      ok(!L.got.length, 'nothing sent while the room is not lined up');
      hs.send({ t: 'set', batch: [['trk', { on: true, m: { a: F.spots.a, b: F.spots.b }, names: { 'LHR-FA4E0A01': 'Spot A', 'LHR-FA4EF0D0': 'Index' }, by: 'hs6', at: Date.now() }]], cid: 'trk' });
      await sleep(300);
      hs.q.length = 0; L.got.length = 0;
      await sleep(2200);
      const trk = hs.q.filter(m => m.t === 'fx' && m.k === '@trk' && m.v.l === 'hand');
      const osc = L.got.map(g => ({ m: decode(g.b)?.[0], rt: g.rt })).filter(x => x.m);
      const poses = osc.filter(x => /^\/room\/tracker\/[^/]+$/.test(x.m[0])), names = osc.filter(x => /\/name$/.test(x.m[0]));
      const per = n => poses.filter(x => x.m[0] === '/room/tracker/' + n).length;
      ok(per('LHR-FA4E0A01') >= 150 && per('LHR-FA4E0A01') <= 265, `on every bridge datagram (90 a second; at most 120): ${per('LHR-FA4E0A01')} in 2.2 s for one tracker`);
      ok(poses.every(x => x.m[1] === 'fffffffis') && !poses.some(x => /LHB-/.test(x.m[0])) && new Set(poses.map(x => x.m[0])).size === 8, 'types fffffffis; the 5 trackers, the headset and its controllers; never a base station');
      const last = Object.fromEntries(trk.at(-1).v.t.map(t => [t[0], t]));
      let dp = 0, dq = 0;
      for (const n of ['LHR-FA4E0A01', 'LHR-FA4E0B02', 'LHR-FA4E0E05']) {
        const x = poses.filter(p => p.m[0] === '/room/tracker/' + n).at(-1).m, t = last[n];
        dp = Math.max(dp, Math.hypot(x[2] - t[1], x[3] - t[2], x[4] - t[3]) * 1000);
        dq = Math.max(dq, qAngle([x[5], x[6], x[7], x[8]], [t[4], t[5], t[6], t[7]]));
      }
      ok(dp <= 1 && dq <= 0.05, `the still trackers where @trk has them: within ${dp.toFixed(2)} mm and ${dq.toFixed(3)} degrees (1 mm)`);
      const circ = poses.filter(p => p.m[0] === '/room/tracker/LHR-FA4E0C03').slice(-20);
      let dc = 0;
      for (const { m } of circ) dc = Math.max(dc, Math.min(...F.history.get('LHR-FA4E0C03').map(h => Math.hypot(h.p[0] - m[2], h.p[1] - m[3], h.p[2] - m[4]))) * 1000);
      ok(circ.length === 20 && dc <= 1, `the circling one within ${dc.toFixed(2)} mm of where the bridge had it, in room coordinates`);
      const kinds = Object.fromEntries(poses.map(x => [x.m[0].split('/')[3], x.m[10]]));
      ok(Object.values(kinds).join('') === 'ttttthlr' && poses.slice(-8).every(x => x.m[9] === 1), 'kinds t, h, l, r; ok 1: ' + Object.values(kinds).join(''));
      const nm = Object.fromEntries(names.map(x => [x.m[0].split('/')[3], x.m[2]]));
      ok(names.length >= 8 && names.length <= 16 && nm['LHR-FA4E0A01'] === 'Spot A' && nm['LHR-FA4EF0D0'] === 'Index' && nm['LHR-FA4E0B02'] === '' && names.every(x => x.m[1] === 's'), `names every 2 s (${names.length} in 2.2 s), from trk.names, '' none`);
      op.q.length = 0; op.send({ t: 'osc-cfg', trk: false });
      ok((await op.next(isOsc)).v.st.trk === 'off', 'asked off: trk \'off\'');
      await sleep(100); L.got.length = 0; await sleep(300);
      ok(!L.got.length, 'nothing sent once off');
      op.q.length = 0; op.send({ t: 'osc-cfg', trk: true });
      ok((await op.next(isOsc)).v.st.trk === 'on', 'asked again: trk \'on\'');
      const code2 = await roomAt(T), op2 = await member(T, code2, 'op7', { out: 1 });
      op2.send({ t: 'osc-cfg', trk: true });
      ok((await op2.next(isOsc)).v.st.trk === 'unaligned', 'another room\'s page asking last: its room (not lined up)');
      op.q.length = 0;
      const st = await op.next(m => isOsc(m) && m.v.st, 2600);
      ok(st && st.v.st.trk === 'other' && st.v.st.sent > 500, 'the first page told \'other\'; its room\'s count has the trackers\' messages: ' + JSON.stringify(st && st.v.st));
      await sleep(100); L.got.length = 0; await sleep(300);
      ok(!L.got.length, 'the room that asked last is not lined up: nothing sent');
      op2.ws.close();
      await sleep(300); L.got.length = 0; await sleep(300);
      ok(L.got.length > 0, 'that page gone: the first room\'s trackers again');
      F.pause(true);
      await sleep(300); L.got.length = 0; await sleep(300);
      ok(!L.got.length, 'the bridge silent: nothing (OSC goes with each datagram)');
      F.pause(false);
      op.ws.close(); hs.ws.close();
    } finally { F.stop(); T.kill(); }
  });
  L.s.close();
}

// ---- live sound from the output page (v162; tools/output/SPEC.md "v162"): binary frames from a member whose hello said
// out: 1, forwarded with the stream's sid to the members that subscribed, never stored. `node relay/test.mjs --snd`
// runs only these (seconds)
async function sndSteps() {
  const CFG = { codec: 'opus', sampleRate: 48000, numberOfChannels: 2 };
  const pkt = (seq, n = 40, tag = 1) => {   // a frame as shared.js's sndSend makes it: 16 bytes of header (sid 0), then the packet
    const b = Buffer.alloc(16 + n);
    b[0] = tag; b[1] = 2; b.writeUInt16BE(0, 2); b.writeUInt32BE(seq >>> 0, 4); b.writeDoubleBE(1700000000000 + seq * 20, 8);
    for (let i = 16; i < b.length; i++) b[i] = (seq * 7 + i) & 255;
    return b;
  };
  const bins = c => c.q.filter(x => x.bin);
  const takeBins = c => { const b = bins(c); c.q = c.q.filter(x => !x.bin); return b.map(x => x.bin); };
  const snd = (more = () => true) => m => m.t === 'fx' && m.k === '@snd' && m.by === '' && more(m.v);
  const sameBut = (got, sent, sid) => { const e = Buffer.from(sent); e.writeUInt16BE(sid, 2); return got.length === e.length && got.equals(e); };

  await step('live sound: /api/ping says snd: true and welcome snd: 1', async () => {
    ok((await req('GET', '/api/ping')).json().snd === true, '/api/ping: snd true');
    const code = await newRoom(), a = await joined(code, 'sw1', { name: 'sw1' });
    ok(a.welcome.snd === 1, 'welcome: snd 1');
    a.ws.close();
  });

  await step('live sound: a plain member\'s binary frame closes it with 1003; its snd-start is refused once (bad); a bad snd-sub and a bad cfg refused', async () => {
    const code = await newRoom();
    const a = await joined(code, 'sp1', { name: 'sp1' });
    a.send({ t: 'snd-start', cfg: CFG }); a.send({ t: 'snd-start', cfg: CFG });
    ok(await a.next(is('error', m => m.code === 'bad' && /snd-start only from the output page/.test(m.text))), 'snd-start from a plain member: bad');
    ok(await a.none(is('error'), 200), '... said once a socket');
    a.send({ t: 'snd-sub', on: 'yes' });
    ok(await a.next(is('error', m => m.code === 'bad' && /bad snd-sub/.test(m.text))), 'snd-sub without a boolean: bad');
    const o = await joined(code, 'so1', { name: 'so1', out: 1 });
    await sleep(100);
    for (const cfg of [{ ...CFG, codec: 'vorbis' }, { ...CFG, sampleRate: 44100 }, { ...CFG, numberOfChannels: 3 }, { ...CFG, description: '!'.repeat(10) }, null]) o.send({ t: 'snd-start', cfg });
    let n = 0;
    for (let i = 0; i < 5; i++) if (await o.next(is('error', m => m.code === 'bad' && /bad snd-start: cfg/.test(m.text)), 1000)) n++;
    ok(n === 5, 'a cfg not Opus, 44.1 kHz, three channels, a description not base64, none: each refused (' + n + ')');
    a.ws.send(pkt(0));
    ok((await a.closedIn(2000))?.code === 1003, 'a plain member\'s binary frame: 1003');
    o.ws.close();
  });

  await step('live sound: an output page starts; a subscriber gets @snd on with the cfg, then the frames byte for byte but sid; one not subscribed gets none; one subscribing late gets the cfg at once', async () => {
    const code = await newRoom();
    const o = await joined(code, 'lo1', { name: 'lo1', out: 1 }), s = await joined(code, 'ls1', { name: 'ls1' }), n = await joined(code, 'ln1', { name: 'ln1' });
    s.send({ t: 'snd-sub', on: true });
    await sleep(100);
    o.send({ t: 'snd-start', cfg: CFG, kbps: 128 });
    const on = await s.next(snd(v => v.on === true));
    ok(on && on.v.sid > 0 && JSON.stringify(on.v.cfg) === JSON.stringify(CFG) && on.v.kbps === 128 && on.v.by === 'lo1', '@snd on: sid, cfg, kbps, by: ' + JSON.stringify(on && on.v));
    const st = await o.next(snd(v => v.st && v.st.on && v.st.mine));
    ok(st && st.v.st.subs === 1 && st.v.st.sid === on.v.sid, 'the sender: st on, mine, one listener: ' + JSON.stringify(st && st.v.st));
    ok(/live sound from lo1 started \(2 ch, 48000 Hz\)/.test(relay.out), 'the log line');
    const sent = [];
    for (let i = 0; i < 10; i++) { const b = pkt(i, 40 + i); sent.push(b); o.ws.send(b); }
    await sleep(300);
    const got = takeBins(s);
    ok(got.length === 10 && got.every((g, i) => sameBut(g, sent[i], on.v.sid)), 'ten frames through, byte for byte but sid (' + got.length + ')');
    ok(!bins(n).length && !n.q.some(snd()), 'a member not subscribed: no frame, no @snd');
    ok(!bins(o).length, 'the sender gets none of its own');
    const l = await joined(code, 'll1', { name: 'll1' });
    l.send({ t: 'snd-sub', on: true });
    const late = await l.next(snd(v => v.on === true));
    ok(late && late.v.sid === on.v.sid && late.v.cfg.sampleRate === 48000, 'a late subscriber gets the cfg at once');
    o.ws.send(pkt(10)); await sleep(200);
    ok(takeBins(l).length === 1 && takeBins(s).length === 1, '... and the next frame');
    l.send({ t: 'snd-sub', on: false });
    await sleep(100);
    o.ws.send(pkt(11)); await sleep(200);
    ok(!takeBins(l).length && takeBins(s).length === 1, 'unsubscribed: no more frames');
    for (const c of [o, s, n, l]) c.ws.close();
  });

  await step('live sound: 150 frames in one second: about 100 through, the rest dropped and counted in st; a frame of 5,000 bytes and a wrong tag: bad', async () => {
    const code = await newRoom();
    const o = await joined(code, 'ro1', { name: 'ro1', out: 1 }), s = await joined(code, 'rs1', { name: 'rs1' });
    s.send({ t: 'snd-sub', on: true }); await sleep(100);
    o.send({ t: 'snd-start', cfg: CFG }); await s.next(snd(v => v.on));
    await sleep(1100);
    for (let i = 0; i < 150; i++) o.ws.send(pkt(i));
    await sleep(500);
    const n = takeBins(s).length;
    ok(n >= 95 && n <= 105, 'about 100 through (' + n + ')');
    o.ws.send(Buffer.concat([pkt(200), Buffer.alloc(5000 - 56)]));
    o.ws.send(pkt(201, 40, 7));
    await sleep(1100);
    o.ws.send(pkt(202));
    await sleep(200);
    o.q = o.q.filter(x => !snd()(x));
    const st = await o.next(snd(v => v.st), 3000);
    ok(st && st.v.st.dropped >= 45 && st.v.st.bad === 2 && st.v.st.frames === n + 1, 'st: dropped, bad and frames counted: ' + JSON.stringify(st && st.v.st));
    ok(takeBins(s).length === 1, 'the good frame after them still through');
    ok(new RegExp(`${code} live sound from ro1: \\d+ frames, \\d+ dropped, 2 bad`).test(relay.out), 'the counters in the log (counts only)');
    o.ws.close(); s.ws.close();
  });

  await step('live sound: a second output page\'s snd-start takes the stream (the first told taken, its frames dropped); snd-stop and the sender leaving tell subscribers on false (stopped, gone)', async () => {
    const code = await newRoom();
    const o1 = await joined(code, 'to1', { name: 'to1', out: 1 }), o2 = await joined(code, 'to2', { name: 'to2', out: 1 }), s = await joined(code, 'ts1', { name: 'ts1' });
    s.send({ t: 'snd-sub', on: true }); await sleep(100);
    o1.send({ t: 'snd-start', cfg: CFG });
    const a = await s.next(snd(v => v.on === true));
    o2.send({ t: 'snd-start', cfg: { ...CFG, numberOfChannels: 1 } });
    const off = await s.next(snd(v => v.on === false));
    const b = await s.next(snd(v => v.on === true));
    ok(off && off.v.sid === a.v.sid && off.v.why === 'taken' && b && b.v.sid !== a.v.sid && b.v.by === 'to2' && b.v.cfg.numberOfChannels === 1, 'subscribers: the old sid off (taken), then the new one on: ' + JSON.stringify([off && off.v, b && b.v]));
    const t = await o1.next(snd(v => v.st && v.st.why === 'taken'));
    ok(t && t.v.st.mine === false && t.v.st.on === true, 'the first page: st mine false, why taken');
    s.q = s.q.filter(x => !x.bin);
    o1.ws.send(pkt(5)); o2.ws.send(pkt(0));
    await sleep(300);
    const got = takeBins(s);
    ok(got.length === 1 && got[0].readUInt16BE(2) === b.v.sid && got[0].readUInt32BE(4) === 0, 'only the new sender\'s frame through (' + got.length + ')');
    o2.send({ t: 'snd-stop' });
    const st = await s.next(snd(v => v.on === false));
    ok(st && st.v.why === 'stopped' && st.v.sid === b.v.sid, 'snd-stop: on false, stopped');
    const so = await o2.next(snd(v => v.st && !v.st.on && v.st.why === 'stopped'));
    ok(!!so, 'the sender told: st on false, stopped');
    ok(/live sound from to2 stopped \(stopped\)/.test(relay.out), 'the log line');
    o1.send({ t: 'snd-start', cfg: CFG });
    const c = await s.next(snd(v => v.on === true));
    o1.ws.close();
    const gone = await s.next(snd(v => v.on === false));
    ok(gone && gone.v.why === 'gone' && gone.v.sid === c.v.sid, 'the sender leaving: on false, gone');
    const o3 = await joined(code, 'to3', { name: 'to3', out: 1 });
    o3.send({ t: 'snd-start', cfg: CFG });
    const d = await s.next(snd(v => v.on === true));
    o3.send({ t: 'hello', name: 'to3' });
    const e = await s.next(snd(v => v.on === false));
    ok(d && e && e.v.why === 'gone' && e.v.sid === d.v.sid, 'a hello without out stops its stream (gone)');
    o3.ws.send(pkt(0)); await sleep(200);
    ok(!takeBins(s).length && !o3.closed, 'a page that once was the output page: its frames dropped, its socket kept');
    for (const x of [o2, o3, s]) x.ws.close();
  });
}

// ---- Talk (v178; docs/agents/shared-rooms.md "Talk"): voice between the people in a room who are not in the same
// physical room. Binary frames with tag 2 from a member that started a stream (talk-start), forwarded with its sid to the
// members that subscribed (talk-sub), are not the talker and are not here while it is here; the list of talkers to every
// member; nothing stored. `node relay/test.mjs --talk` runs only these (seconds)
async function talkSteps() {
  const CFG = { codec: 'opus', sampleRate: 48000, numberOfChannels: 1 };
  const pkt = (seq, n = 40, fl = 0, tag = 2) => {   // a frame as shared.js's talkSend makes it: 16 bytes of header (sid 0), then the packet
    const b = Buffer.alloc(16 + n);
    b[0] = tag; b[1] = fl; b.writeUInt16BE(0, 2); b.writeUInt32BE(seq >>> 0, 4); b.writeDoubleBE(1700000000000 + seq * 20, 8);
    for (let i = 16; i < b.length; i++) b[i] = (seq * 11 + i) & 255;
    return b;
  };
  const bins = c => c.q.filter(x => x.bin);
  const takeBins = c => { const b = bins(c); c.q = c.q.filter(x => !x.bin); return b.map(x => x.bin); };
  const talk = (more = () => true) => m => m.t === 'fx' && m.k === '@talk' && m.by === '' && !!m.v && more(m.v);
  const list = (more = () => true) => talk(v => Array.isArray(v.list) && more(v.list));
  const st = (more = () => true) => talk(v => !!v.st && more(v.st));
  const sameBut = (got, sent, sid) => { const e = Buffer.from(sent); e.writeUInt16BE(sid, 2); return got.length === e.length && got.equals(e); };
  const ids = l => l.map(e => e.id).sort().join(' ');
  const last = (c, pred) => { const a = c.q.filter(pred); return a.length ? a[a.length - 1] : null; };   // (the latest so far, left in the queue)
  const logged = async (re, ms = 3000) => { for (const end = Date.now() + ms; Date.now() < end; await sleep(50)) if (re.test(relay.out)) return true; return re.test(relay.out); };
  const close = (...cs) => { for (const c of cs) c.ws.close(); };

  await step('talk: /api/ping says talk: true and welcome talk: 1; a member joining a room where nobody talks gets no @talk', async () => {
    ok((await req('GET', '/api/ping')).json().talk === true, '/api/ping: talk true');
    const code = await newRoom(), a = await joined(code, 'tw1', { name: 'tw1' });
    ok(a.welcome.talk === 1 && a.welcome.snd === 1, 'welcome: talk 1 (and snd 1)');
    const b = await joined(code, 'tw2', { name: 'tw2' });
    ok(await a.none(talk(), 500) && !b.q.some(talk()), 'no @talk within 500 ms of a join into a room where nobody talks');
    close(a, b);
  });

  await step('talk: talk-start from the output page or a camera refused once a socket; a bad cfg and a bad talk-sub refused; a tag-2 frame from a member not talking dropped and counted, never a close; a plain member\'s tag-1 frame still 1003', async () => {
    const code = await newRoom();
    const o = await joined(code, 'tro1', { name: 'tro1', out: 1 }), k = await joined(code, 'trk1', { name: 'trk1', kind: 'cam' });
    o.send({ t: 'talk-start', cfg: CFG }); o.send({ t: 'talk-start', cfg: CFG });
    const re = /^bad message: talk-start only from a person's page or headset \(not the output page or a camera\)$/;
    ok(await o.next(is('error', m => m.code === 'bad' && re.test(m.text))), 'talk-start from the output page: bad, its words');
    ok(await o.none(is('error'), 200), '... said once a socket');
    k.send({ t: 'talk-start', cfg: CFG }); k.send({ t: 'talk-start', cfg: CFG });
    ok(await k.next(is('error', m => m.code === 'bad' && re.test(m.text))) && await k.none(is('error'), 200), 'from a camera: bad, once');
    const a = await joined(code, 'tra1', { name: 'tra1' });
    for (const cfg of [{ ...CFG, numberOfChannels: 2 }, { ...CFG, sampleRate: 44100 }, { ...CFG, codec: 'vorbis' }, { ...CFG, description: '!'.repeat(10) }, null]) a.send({ t: 'talk-start', cfg });
    let n = 0;
    for (let i = 0; i < 5; i++) if (await a.next(is('error', m => m.code === 'bad' && m.text === 'bad talk-start: cfg { codec: \'opus\', sampleRate, numberOfChannels: 1 }'), 1000)) n++;
    ok(n === 5, 'a cfg of two channels, 44.1 kHz, not Opus, a description not base64, none: each bad talk-start (' + n + ')');
    a.send({ t: 'talk-sub', on: 'yes' });
    ok(await a.next(is('error', m => m.code === 'bad' && m.text === 'bad talk-sub: on true or false')), 'talk-sub without a boolean: bad talk-sub');
    ok(!a.q.some(talk()) && !o.q.some(talk()), 'no @talk for refused starts');
    a.ws.send(pkt(0)); a.ws.send(pkt(1)); o.ws.send(pkt(0));
    ok((await a.closedIn(500)) === null && !o.closed, 'a tag-2 frame from a member not talking (and from the output page): no close within 500 ms');
    ok(await logged(new RegExp(`${code} talk: \\d+ frames from tra1 without a stream`)) && await logged(new RegExp(`${code} talk: 1 frames from tro1 without a stream`)), 'counted: the log\'s line for frames without a stream');
    const p = await joined(code, 'trp1', { name: 'trp1' });
    p.ws.send(pkt(0, 40, 2, 1));
    ok((await p.closedIn(2000))?.code === 1003, 'a plain member\'s tag-1 frame: still 1003');
    close(o, k, a);
  });

  await step('talk: two talkers and a listener: every member gets the list with both; the frames byte for byte but sid to those who hear; none of one\'s own; none without talk-sub; st subs 2; a member joining gets the list right after its welcome', async () => {
    const code = await newRoom();
    const ta = await joined(code, 'ta', { name: 'Talker Anna' }), tb = await joined(code, 'tb', { name: 'Talker Ben' }), tl = await joined(code, 'tl', { name: 'Talker Lou' }), tn = await joined(code, 'tn', { name: 'Talker Nia' });
    for (const c of [ta, tb, tl]) c.send({ t: 'talk-sub', on: true });
    await sleep(100);
    ta.send({ t: 'talk-start', cfg: CFG });
    const sa = await ta.next(st(s => s.on));
    tb.send({ t: 'talk-start', cfg: CFG });
    const sb = await tb.next(st(s => s.on));
    ok(sa && sb && sa.v.st.sid > 0 && sb.v.st.sid > 0 && sa.v.st.sid !== sb.v.st.sid && sa.v.st.max === 8 && sa.v.st.why === '', 'each talker: st on, its own sid, max 8: ' + JSON.stringify([sa && sa.v.st, sb && sb.v.st]));
    ok(sa && sb && sa.v.st.subs === 2 && sb.v.st.subs === 2, 'st: subs 2 (the other talker and the listener)');
    const A = sa ? sa.v.st.sid : -1, B = sb ? sb.v.st.sid : -1;
    for (const c of [ta, tb, tl, tn]) {
      const L = await c.next(list(l => l.length === 2));
      const e = L ? L.v.list : [], ea = e.find(x => x.id === 'ta'), eb = e.find(x => x.id === 'tb');
      ok(ea && eb && ea.sid === A && eb.sid === B && [ea, eb].every(x => JSON.stringify(x.cfg) === JSON.stringify(CFG) && x.here === false && Object.keys(x).sort().join() === 'cfg,here,id,sid'),
        c.welcome.you + ': the list with both (sid, id, cfg, here false; no name): ' + JSON.stringify(e));
    }
    const sentA = [], sentB = [];
    for (let i = 0; i < 10; i++) { const x = pkt(i, 30 + i, i === 0 ? 1 : 0), y = pkt(i, 50 + i); sentA.push(x); sentB.push(y); ta.ws.send(x); tb.ws.send(y); }
    await sleep(300);
    const gl = takeBins(tl), ga = takeBins(ta), gb = takeBins(tb), gn = takeBins(tn);
    const fromA = gl.filter(g => g.readUInt16BE(2) === A), fromB = gl.filter(g => g.readUInt16BE(2) === B);
    ok(gl.length === 20 && fromA.length === 10 && fromB.length === 10 && fromA.every((g, i) => sameBut(g, sentA[i], A)) && fromB.every((g, i) => sameBut(g, sentB[i], B)), 'the listener: all 20, byte for byte but sid (' + gl.length + ')');
    ok(ga.length === 10 && ga.every((g, i) => sameBut(g, sentB[i], B)), 'ta: tb\'s 10 and none of its own (' + ga.length + ')');
    ok(gb.length === 10 && gb.every((g, i) => sameBut(g, sentA[i], A)), 'tb: ta\'s 10 and none of its own (' + gb.length + ')');
    ok(!gn.length, 'a member without talk-sub: none');
    const tj = await joined(code, 'tj', { name: 'Talker Jo' });
    await sleep(200);
    const i = tj.q.findIndex(talk());
    ok(i >= 0 && tj.q.slice(0, i).every(m => m.t === 'members') && ids(tj.q[i].v.list || []) === 'ta tb', 'a member joining while two talk: the list right after its welcome');
    ta.ws.send(pkt(10)); await sleep(200);
    ok(!bins(tj).length, '... and no frames until it sends talk-sub');
    close(ta, tb, tl, tn, tj);
  });

  await step('talk: here: a listener here does not hear a talker here, one elsewhere does; the talker saying it is elsewhere: a new list, and now both hear it', async () => {
    const code = await newRoom();
    const ha = await joined(code, 'ha', { name: 'ha', kind: 'ar', here: true }), hb = await joined(code, 'hb', { name: 'hb', kind: 'ar', here: true }), hc = await joined(code, 'hc', { name: 'hc' });
    hb.send({ t: 'talk-sub', on: true }); hc.send({ t: 'talk-sub', on: true });
    await sleep(100);
    ha.send({ t: 'talk-start', cfg: CFG });
    const s = await ha.next(st(x => x.on));
    ok(s && s.v.st.subs === 1, 'the talker here: st subs 1 (' + JSON.stringify(s && s.v.st) + ')');
    const L = await hc.next(list(l => l.length === 1));
    ok(L && L.v.list[0].id === 'ha' && L.v.list[0].here === true, 'the list says here: true');
    for (let i = 0; i < 10; i++) ha.ws.send(pkt(i));
    await sleep(300);
    ok(!takeBins(hb).length, 'the listener here: none of the frames');
    ok(takeBins(hc).length === 10, 'the listener elsewhere: all 10');
    hb.q = hb.q.filter(m => !talk()(m)); hc.q = hc.q.filter(m => !talk()(m)); ha.q = ha.q.filter(m => !talk()(m));
    ha.send({ t: 'hello', name: 'ha', kind: 'ar', here: false });
    let n = 0;
    for (const c of [ha, hb, hc]) { const x = await c.next(list(l => l.length === 1 && l[0].id === 'ha' && l[0].here === false)); if (x) n++; }
    ok(n === 3, 'the talker elsewhere now: every member gets the list with here: false (' + n + ')');
    for (let i = 10; i < 20; i++) ha.ws.send(pkt(i));
    await sleep(300);
    ok(takeBins(hb).length === 10 && takeBins(hc).length === 10, 'now both listeners get its frames');
    close(ha, hb, hc);
  });

  await step('talk: 80 frames in one burst: 55 to 61 through, the rest dropped and counted in st; a frame of 1,100 bytes and one of 16: bad', async () => {
    const code = await newRoom();
    const t = await joined(code, 'rt1', { name: 'rt1' }), l = await joined(code, 'rl1', { name: 'rl1' });
    l.send({ t: 'talk-sub', on: true }); await sleep(100);
    t.send({ t: 'talk-start', cfg: CFG }); await t.next(st(s => s.on));
    for (let i = 0; i < 80; i++) t.ws.send(pkt(i));
    await sleep(500);
    const n = takeBins(l).length;
    ok(n >= 55 && n <= 61, '55 to 61 through (' + n + ')');
    t.ws.send(pkt(100, 1100 - 16)); t.ws.send(pkt(101, 0));
    let s = null;
    for (const end = Date.now() + 3000; Date.now() < end && !s;) s = await t.next(st(x => x.on && x.dropped >= 19 && x.bad === 2), 100);
    ok(!!s && s.v.st.frames === n, 'st within 3 s: dropped at least 19, bad 2, frames as heard: ' + JSON.stringify(s ? s.v.st : last(t, st())?.v.st));
    ok(await logged(new RegExp(`${code} talk from rt1: \\d+ frames, \\d+ dropped, 2 bad so far`)), 'the counts in the log (counts only)');
    close(t, l);
  });

  await step('talk: full: the ninth talker gets st full (on false, sid 0, max 8) and is not in the list; one of the eight stops: the ninth starts', async () => {
    const code = await newRoom();
    const w = await joined(code, 'fw', { name: 'fw' }), ts = [];
    for (let i = 1; i <= 9; i++) ts.push(await joined(code, 'f' + i, { name: 'f' + i }));
    for (const t of ts.slice(0, 8)) { t.send({ t: 'talk-start', cfg: CFG }); await t.next(st(s => s.on)); }
    const t9 = ts[8];
    t9.send({ t: 'talk-start', cfg: CFG });
    const f = await t9.next(st(s => s.why === 'full'));
    ok(f && f.v.st.on === false && f.v.st.sid === 0 && f.v.st.max === 8, 'the ninth: st full: ' + JSON.stringify(f && f.v.st));
    await sleep(200);
    const L = last(w, list());
    ok(L && L.v.list.length === 8 && !L.v.list.some(e => e.id === 'f9'), 'the list: the eight, not the ninth');
    ok(await logged(new RegExp(`${code} talk from f9 refused \\(full: 8 open\\)`)), 'the log line');
    w.q = w.q.filter(m => !talk()(m));
    ts[0].send({ t: 'talk-stop' });
    ok(await w.next(list(l => l.length === 7 && !l.some(e => e.id === 'f1'))), 'f1 stops: a list of seven');
    t9.send({ t: 'talk-start', cfg: CFG });
    const s9 = await t9.next(st(s => s.on));
    ok(s9 && s9.v.st.sid > 0 && await w.next(list(l => l.length === 8 && l.some(e => e.id === 'f9' && e.sid === s9.v.st.sid))), 'the ninth starts again: in the list');
    close(w, ...ts);
  });

  await step('talk: talk-stop and a talker leaving: lists without it to every member (st why stopped); a talker connecting again: the list without it to everyone, the new socket too, and no frames until its talk-sub', async () => {
    const code = await newRoom();
    const sa = await joined(code, 'sa', { name: 'sa' }), sb = await joined(code, 'sb', { name: 'sb' }), sc = await joined(code, 'sc', { name: 'sc' }), sl = await joined(code, 'sl', { name: 'sl' }), sn = await joined(code, 'sn', { name: 'sn' });
    for (const c of [sa, sb, sc, sl]) c.send({ t: 'talk-sub', on: true });
    await sleep(100);
    for (const c of [sa, sb, sc]) { c.send({ t: 'talk-start', cfg: CFG }); await c.next(st(s => s.on)); }
    await sleep(100);
    for (const c of [sa, sb, sc, sl, sn]) c.q = c.q.filter(m => !talk()(m));
    sa.send({ t: 'talk-stop' });
    const so = await sa.next(st(s => !s.on));
    ok(so && so.v.st.why === 'stopped' && so.v.st.sid === 0, 'the stopper: st on false, why stopped: ' + JSON.stringify(so && so.v.st));
    let n = 0;
    for (const c of [sa, sb, sc, sl, sn]) if (await c.next(list(l => ids(l) === 'sb sc'))) n++;
    ok(n === 5, 'talk-stop: every member gets the list without it (' + n + ')');
    sb.ws.close();
    n = 0;
    for (const c of [sa, sc, sl, sn]) if (await c.next(list(l => ids(l) === 'sc'))) n++;
    ok(n === 4, 'a talker\'s socket closing: every member gets the list without it (' + n + ')');
    sa.send({ t: 'talk-start', cfg: CFG }); await sa.next(st(s => s.on));
    await sleep(100);
    for (const c of [sa, sc, sl, sn]) c.q = c.q.filter(m => !talk()(m) && !m.bin);
    const sc2 = await joined(code, 'sc', { name: 'sc' });   // (the same id again: the new socket wins)
    await sleep(200);
    const i = sc2.q.findIndex(list());
    ok(i >= 0 && sc2.q.slice(0, i).every(m => m.t === 'members') && ids(sc2.q[i].v.list) === 'sa', 'the new socket: the list without it (the other talker only), right after its welcome');
    n = 0;
    for (const c of [sa, sl, sn]) if (await c.next(list(l => ids(l) === 'sa'))) n++;
    ok(n === 3, 'everyone else: the list without it (' + n + ')');
    sa.ws.send(pkt(0)); await sleep(200);
    ok(!bins(sc2).length && takeBins(sl).length === 1, 'the new socket gets no frames until it sends talk-sub');
    sc2.send({ t: 'talk-sub', on: true }); await sleep(100);
    sa.ws.send(pkt(1)); await sleep(200);
    ok(takeBins(sc2).length === 1, '... and gets them after');
    ok(await logged(new RegExp(`${code} talk from sb stopped \\(gone\\)`)) && await logged(new RegExp(`${code} talk from sc stopped \\(gone\\)`)), 'the log: stopped (gone) for a socket closed and one replaced');
    close(sa, sc, sc2, sl, sn);
  });

  await step('talk: the log says started, stopped (stopped), stopped (gone), refused (full: 8 open); no talk line has a name or a cfg', async () => {
    ok(/ talk from ta started \(1 open\)/.test(relay.out) && / talk from tb started \(2 open\)/.test(relay.out), 'started (n open)');
    ok(/ talk from sa stopped \(stopped\)/.test(relay.out) && / talk from sb stopped \(gone\)/.test(relay.out) && / talk from f9 refused \(full: 8 open\)/.test(relay.out), 'stopped (stopped), stopped (gone), refused (full: 8 open)');
    const lines = relay.out.split('\n').filter(x => / talk( from |: )/.test(x));
    ok(lines.length >= 10 && !lines.some(x => /Talker|opus|48000|codec|sampleRate/.test(x)), 'no talk line has a hello\'s name or the cfg (' + lines.length + ' lines)');
  });
}

// ---- rooms across updates (v136): a room moves on to a newer networks-<n> once nobody of its own is connected (or a reload
// order asked for it), never back; POST /api/rooms/<code>/reload; --keep <file>. `node relay/test.mjs --rooms` runs only these
async function roomSteps() {
  const at = (P, room, id) => socket(`ws://127.0.0.1:${P.port}/api/ws?room=${room}&id=${id}`);
  const joinAt = async (P, room, id, hello) => { const c = at(P, room, id); c.welcome = await c.next(is('welcome')); if (hello) c.send({ t: 'hello', ...hello }); return c; };
  const N41 = { app: 'networks', version: 'networks-41' };
  await step('versions (v136): /api/ping says versions and reload; a room takes a newer networks-<n> once nobody of its own is connected, never an older one; other versions need the same; a taken code\'s 409 names its version', async () => {
    const pj = (await req('GET', '/api/ping')).json();
    ok(pj.versions === 1 && pj.reload === true && !('keep' in pj), '/api/ping: versions 1, reload true (no keep without --keep)');
    const Q = await newRoom(N41);
    const a = await joined(Q, 'va', { name: 'Ann', version: 'networks-41' });
    await a.next(is('members'));
    const b = await joined(Q, 'vb', { name: 'Bea', version: 'networks-42' });
    const be = await b.next(is('error'));
    ok(be?.code === 'version' && /version networks-41/.test(be.text) && (await b.closedIn(2000))?.code === 4006, 'a newer newcomer while one of the room\'s version is there: refused (4006), the room\'s version in its words');
    ok((await state(Q)).version === 'networks-41', 'the room still networks-41');
    const silent = await joined(Q, 'vs');   // (connected, no hello yet: of no version)
    a.ws.close(); await a.done; await sleep(50);
    const c = await joined(Q, 'vc', { name: 'Cy', version: 'networks-42' });
    ok(await c.none(is('error'), 400), 'the old one gone (one with no hello yet does not count): the newer one is let in');
    const st = await state(Q);
    ok(st.version === 'networks-42' && st.members.some(m => m.id === 'vc' && m.version === 'networks-42'), 'the room moved on to networks-42');
    ok(relay.out.includes(`${Q} version networks-41 -> networks-42`), 'the log says so: version networks-41 -> networks-42');
    const d = await joined(Q, 'vd', { name: 'Dee', version: 'networks-41' });
    const de = await d.next(is('error'));
    ok(de?.code === 'version' && /version networks-42/.test(de.text) && (await d.closedIn(2000))?.code === 4006 && (await state(Q)).version === 'networks-42', 'an older newcomer: refused, never back (its words name networks-42)');
    const e = await joined(Q, 've', { name: 'Eli', version: 'networks-40' });
    ok((await e.closedIn(2000))?.code === 4006, 'networks-40 too');
    const t = await req('POST', '/api/rooms', { body: { ...N41, code: Q } });
    ok(t.status === 409 && t.json().version === 'networks-42', 'POST /api/rooms with its code: 409, the room\'s version in the body');
    const V = await newRoom({ app: 'networks', version: 'v1' });
    const f = await joined(V, 'vf', { name: 'Fay', version: 'v2' });
    ok((await f.closedIn(2000))?.code === 4006 && (await state(V)).version === 'v1', 'versions that are not networks-<n>: only the same (v1 room, v2 refused, nobody there)');
    const g = await joined(V, 'vg', { name: 'Gil', version: 'networks-42' });
    ok((await g.closedIn(2000))?.code === 4006, 'v1 never takes networks-42');
    for (const x of [c, silent]) x.ws.close();
  });
  await step('the reload order (v136): POST /api/rooms/<code>/reload reaches every member whatever its version (q.reload by the relay), 404, 400, 429 within 10 s; the newcomer it names moves the room on with old members there, who get the order and 4006: 3 s later for an app that ignores orders, 12 s after its order for one that obeys them (its hello\'s reload: 1), never in its turn', async () => {
    const Q = await newRoom(N41);
    const a = await joined(Q, 'ra', { name: 'Ann', version: 'networks-41' }), w = await joined(Q, 'rw');   // (w: no hello, no version)
    const o = await joined(Q, 'ro', { name: 'Obi', version: 'networks-41', reload: 1 });   // (o: an app that obeys orders, reloading in its turn)
    await a.next(is('members')); await o.next(is('members'));
    const unknown = ['ZZZ', 'ZZY', 'ZZX'].find(x => x !== Q);
    ok((await req('POST', `/api/rooms/${unknown}/reload`, { body: { n: 'x1' } })).status === 404, 'no such room: 404');
    ok((await req('POST', `/api/rooms/${Q}/reload`, { body: {} })).status === 400 && (await req('POST', `/api/rooms/${Q}/reload`, { body: { n: 'bad id!' } })).status === 400 &&
      (await req('POST', `/api/rooms/${Q}/reload`, { body: 'not json' })).status === 400, 'no order id, a bad one, not JSON: 400');
    ok((await req('GET', `/api/rooms/${Q}/reload`)).status === 405, 'GET: 405');
    const tOrder = Date.now();
    const r = await req('POST', `/api/rooms/${Q}/reload`, { body: { n: 'ord1', to: 'networks-42', shell: { n: 136, id: 'abcdef0123456789' }, from: 'ra' } });
    ok(r.status === 200 && r.json().ok === true && r.json().members === 3, '200 { ok, members: 3 }');
    const fa = await a.next(is('fx', m => m.k === 'q.reload')), fw = await w.next(is('fx', m => m.k === 'q.reload')), fo = await o.next(is('fx', m => m.k === 'q.reload'));
    const good = m => m && m.by === '' && m.v.n === 'ord1' && m.v.to === 'networks-42' && m.v.by === '' && m.v.from === 'ra' && m.v.shell.id === 'abcdef0123456789' && m.v.shell.n === 136 && Math.abs(m.v.at - Date.now()) < 5000;
    ok(good(fa) && good(fw) && good(fo), 'every member (networks-41 twice, and one of no version yet) gets q.reload by \'\' with n, to, shell, from and at');
    const again = await req('POST', `/api/rooms/${Q}/reload`, { body: { n: 'ord2' } });
    ok(again.status === 429 && +again.headers['retry-after'] >= 1, 'another within 10 s: 429 with Retry-After');
    ok(relay.out.includes(`${Q} reload to networks-42 (3 members)`), 'the log says so');
    await sleep(500);   // (the newcomer half a second after the order, as the first device back)
    const n = await joined(Q, 'rn', { name: 'Neo', version: 'networks-42' });
    ok(await n.none(is('error'), 400), 'a newcomer of the version the order names: let in, though two of networks-41 are there');
    ok((await state(Q)).version === 'networks-42' && relay.out.includes(`${Q} version networks-41 -> networks-42 (2 on networks-41 told to reload)`), 'the room moved on (the log: 2 on networks-41 told to reload)');
    const fa2 = await a.next(is('fx', m => m.k === 'q.reload')), fo2 = await o.next(is('fx', m => m.k === 'q.reload'));
    ok(fa2 && fa2.by === '' && fa2.v.n === 'ord1' && fa2.v.to === 'networks-42' && fo2 && fo2.v.n === 'ord1', 'the old members get the relay\'s own order again (the same n)');
    ok(await a.none(m => m.t === 'error', 2000), 'not refused at once (3 s to reload)');
    const ae = await a.next(is('error'), 2500);
    ok(ae?.code === 'version' && /networks-42/.test(ae.text) && (await a.closedIn(1500))?.code === 4006, 'an app that ignores orders (no reload: 1 in its hello): refused, 4006, about 3 s later');
    // (an app that obeys reloads in its turn, up to 8 s after its order (a headset at least 3 s): refused 3 s after the
    // newcomer it was cut short, a page reloading at once and a headset asked mid-countdown; now 12 s after its order)
    ok(!o.closed && !o.q.some(is('error')) && await o.none(is('error'), Math.max(0, tOrder + 9000 - Date.now())), `one that obeys orders (reload: 1) not refused 3 s after the newcomer, nor within 9 s of its order (${Date.now() - tOrder} ms)`);
    const oe = await o.next(is('error'), 5500), dt = Date.now() - tOrder;
    ok(oe?.code === 'version' && /networks-42/.test(oe.text) && (await o.closedIn(1500))?.code === 4006 && dt > 11000 && dt < 14500, `then refused, 4006, about 12 s after its order (${dt} ms)`);
    ok(!w.closed, 'one of no version is left alone');
    for (const x of [n, w]) x.ws.close();
  });
  await step('--keep <file> (v136): rooms written every 5 s when they changed and as the relay stops, read back as it starts with their seq, version and keys; expired and bad ones left out; a bad file kept aside; another relay\'s write taken (a rolling update)', async () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'relay-keep-')), file = path.join(dir, 'data', 'rooms.json');
    const args = ['--keep', file, '--timeout', '5', '--ping', '0.5', '--expire', '60'];
    const K1 = await start(args), rq = (P, m, p, o = {}) => req(m, p, { ...o, at: P.port });
    const p1 = (await rq(K1, 'GET', '/api/ping')).json();
    ok(p1.keep === true && p1.keepOk === true && !('keepErr' in p1), '/api/ping says keep, and keepOk (v330: the file written at the start)');
    ok(/--keep: no .*rooms\.json yet/.test(K1.out) && /Rooms are kept in .*rooms\.json/.test(K1.out), 'no file yet: said; the start line says the rooms are kept');
    let o0 = null;
    try { o0 = JSON.parse(fs.readFileSync(file, 'utf8')); } catch { /* not written */ }
    ok(o0 && o0.keep === 1 && o0.rooms.length === 0 && !fs.readdirSync(path.dirname(file)).some(f => f.endsWith('.tmp')), 'written once as it starts (no rooms yet), its folder made, no temporary file left');
    const code = (await rq(K1, 'POST', '/api/rooms', { body: N41 })).json().code;
    const m = await joinAt(K1, code, 'k1', { name: 'Kim', version: 'networks-41' });
    m.send({ t: 'set', batch: [['st.s1', { story: 'flock', x: 1, z: -2, yaw: 0 }], ['st.s1.x', { birds: 300 }]], cid: 'k-1' });
    await m.next(is('set', x => x.cid === 'k-1'));
    let o = null, row = null;
    for (let i = 0; i < 60 && !row; i++) { await sleep(200); try { o = JSON.parse(fs.readFileSync(file, 'utf8')); row = o.rooms.find(r => r.code === code); } catch { /* not yet */ } }
    ok(row && row.seq === 1 && row.version === 'networks-41' && row.keys['st.s1.x'].v.birds === 300, 'written within 6 s of the change (its folder made), atomically (no temporary file left)');
    ok(!fs.readdirSync(path.dirname(file)).some(f => f.endsWith('.tmp')), 'no temporary file left');
    m.send({ t: 'set', batch: [['look', { labels: 'face', by: 'k1', at: 1 }]], cid: 'k-2' });
    await m.next(is('set', x => x.cid === 'k-2'));
    await new Promise(r => { K1.once('exit', r); K1.kill('SIGTERM'); });
    o = JSON.parse(fs.readFileSync(file, 'utf8'));
    const r2 = o.rooms.find(r => r.code === code);
    ok(r2 && r2.seq === 2 && r2.keys.look && Math.abs(r2.empty - Date.now()) < 5000, 'written as it stops (SIGTERM): the last write in, the room counted as occupied until then');
    const K2 = await start(args);
    ok(new RegExp(`--keep: 1 room read back from`).test(K2.out), 'read back as it starts (the log)');
    const s2 = (await rq(K2, 'GET', '/api/rooms/' + code)).json();
    ok(s2.seq === 2 && s2.version === 'networks-41' && s2.keys['st.s1'].v.story === 'flock' && s2.keys['st.s1.x'].v.birds === 300 && s2.keys.look.seq === 2, 'the room after a restart: its seq, version and keys');
    const m2 = await joinAt(K2, code, 'k2', { name: 'Kai', version: 'networks-41' });
    ok(m2.welcome && m2.welcome.seq === 2 && m2.welcome.keys['st.s1.x'], 'a member joins it (no revive needed)');
    m2.send({ t: 'set', batch: [['st.s1.x', { birds: 200 }]], cid: 'k-3' });
    ok((await m2.next(is('set', x => x.cid === 'k-3')))?.seq === 3, 'writes go on from its seq (3)');
    m2.ws.close(); await m2.done;
    // (rolling: another relay writes the file while this one runs: taken within a second or two, for 2 minutes; first this
    // one's own write of the change, so it has nothing more to write over it)
    const seqIn = () => { try { return (JSON.parse(fs.readFileSync(file, 'utf8')).rooms.find(r => r.code === code) || {}).seq; } catch { return 0; } };
    for (let i = 0; i < 40 && seqIn() !== 3; i++) await sleep(200);
    await sleep(300);
    const other = JSON.parse(fs.readFileSync(file, 'utf8'));
    other.by = 'another'; other.rooms.push({ code: code === 'QQQ' ? 'QQR' : 'QQQ', app: 'networks', version: 'networks-41', seq: 4, empty: Date.now(), keys: { 'st.z': { v: { story: 'robots', x: 0, z: 0, yaw: 0 }, seq: 4, by: 'x' } } });
    fs.writeFileSync(file + '.x', JSON.stringify(other)); fs.renameSync(file + '.x', file);
    const extra = code === 'QQQ' ? 'QQR' : 'QQQ';
    let got = 0;
    for (let i = 0; i < 30 && got !== 200; i++) { await sleep(200); got = (await rq(K2, 'GET', '/api/rooms/' + extra)).status; }
    ok(got === 200 && (await rq(K2, 'GET', '/api/rooms/' + code)).json().seq === 3, 'another relay\'s write taken (a room this one lacks), the room changed here since kept as it is here');
    await new Promise(r => { K2.once('exit', r); K2.kill('SIGTERM'); });
    // expired, bad keys and a bad file
    const now = Date.now();
    fs.writeFileSync(file, JSON.stringify({ keep: 1, by: 'x', at: now, rooms: [
      { code: 'OLD', app: 'networks', version: 'networks-41', seq: 1, empty: now - 3600 * 1000, keys: { 'st.a': { v: { story: 'flock', x: 0, z: 0, yaw: 0 }, seq: 1, by: 'x' } } },
      { code: 'NEW', app: 'networks', version: 'networks-41', seq: 3, empty: now, keys: { 'st.a': { v: { story: 'flock', x: 0, z: 0, yaw: 0 }, seq: 3, by: 'x' }, 'bad key!': { v: 1, seq: 2 }, 'st.b': { v: { x: 1 }, seq: 2 }, 'gone': { v: null, seq: 1 } } },
      { code: 'bad', keys: {} }, 'nonsense'] }));
    const K3 = await start(args);
    ok((await rq(K3, 'GET', '/api/rooms/OLD')).status === 404, 'a room expired meanwhile (empty longer than --expire): left out');
    const s3 = (await rq(K3, 'GET', '/api/rooms/NEW')).json();
    ok(s3.seq === 3 && Object.keys(s3.keys).join() === 'st.a', 'its keys checked as writes are (a bad key, a station without a story, null: left out)');
    await new Promise(r => { K3.once('exit', r); K3.kill('SIGTERM'); });
    fs.writeFileSync(file, '{ not json');
    const K4 = await start(args);
    ok(/could not be read/.test(K4.out) && fs.existsSync(file + '.bad') && (await rq(K4, 'GET', '/api/health')).json().rooms === 0, 'a file that is not JSON: said, kept aside as .bad, the relay starts with no rooms');
    await new Promise(r => { K4.once('exit', r); K4.kill('SIGTERM'); });
    // (v330) a file the relay cannot write: said at the start, and ping's keepOk false with the error's code only (a path under
    // a file, ENOTDIR, which fails for every user; a folder made read only would not stop root)
    fs.writeFileSync(path.join(dir, 'afile'), 'x');
    const K6 = await start(['--keep', path.join(dir, 'afile', 'rooms.json'), '--timeout', '5']);
    const p6 = (await rq(K6, 'GET', '/api/ping')).json();
    ok(p6.keep === true && p6.keepOk === false && p6.keepErr === 'ENOTDIR', `a --keep file that cannot be written: ping keep true, keepOk false, keepErr the code only (${p6.keepErr})`);
    ok(/--keep: .*afile.rooms\.json cannot be written \(ENOTDIR\): rooms are NOT kept across restarts/.test(K6.out) && !/Rooms are kept in/.test(K6.out), 'the start line says plainly that the rooms are not kept');
    ok(fs.readFileSync(path.join(dir, 'afile'), 'utf8') === 'x', 'nothing there written over');
    // (the folder made writable while it runs, no room changed: the 5 s timer writes it again, keepOk true and said)
    fs.renameSync(path.join(dir, 'afile'), path.join(dir, 'afile.was')); fs.mkdirSync(path.join(dir, 'afile'));
    let p6b = null;
    for (let i = 0; i < 40 && !(p6b && p6b.keepOk); i++) { await sleep(250); p6b = (await rq(K6, 'GET', '/api/ping')).json(); }
    ok(p6b && p6b.keepOk === true && !('keepErr' in p6b) && /afile.rooms\.json written again: rooms are kept/.test(K6.out) && fs.existsSync(path.join(dir, 'afile', 'rooms.json')),
      'its folder writable later, with no room changed: written again within 10 s, keepOk true, said in the log');
    await new Promise(r => { K6.once('exit', r); K6.kill('SIGTERM'); });
    // (a file there that is not JSON and cannot be put aside, its .bad a folder that is not empty: never written over, not
    // even as the relay stops with a room in it; keepOk false, keepErr BADFILE)
    const sf = path.join(dir, 'stuck', 'rooms.json');
    fs.mkdirSync(sf + '.bad', { recursive: true }); fs.writeFileSync(path.join(sf + '.bad', 'x'), 'x'); fs.writeFileSync(sf, '{ not json');
    const K7 = await start(['--keep', sf, '--timeout', '5']);
    const p7 = (await rq(K7, 'GET', '/api/ping')).json();
    ok(p7.keep === true && p7.keepOk === false && p7.keepErr === 'BADFILE' && /cannot be written \(BADFILE/.test(K7.out) && !/Rooms are kept in/.test(K7.out),
      `a file that could not be read nor put aside: ping keepOk false, keepErr BADFILE, the start line says rooms are not kept (${p7.keepErr})`);
    await rq(K7, 'POST', '/api/rooms', { body: N41 });
    await new Promise(r => { K7.once('exit', r); K7.kill('SIGTERM'); });
    ok(fs.readFileSync(sf, 'utf8') === '{ not json' && !fs.readdirSync(path.dirname(sf)).some(x => x.endsWith('.tmp')), 'that file never written over (a room made, the relay stopped), no temporary file left');
    const K5 = await start(['--timeout', '5']);
    const p5 = (await rq(K5, 'GET', '/api/ping')).json();
    ok(!('keep' in p5) && !('keepOk' in p5) && !/--keep/.test(K5.out), 'without --keep nothing of it');
    K5.kill();
  });
}

// ---- the developer notebook (--notes; relay/notes.mjs, tools/notes/SPEC.md "The relay"): notes in a folder and in R2 (against
// the stand-in S3). `node relay/test.mjs --notes` runs only these (seconds)
async function notesSteps() {
  const PASS = 'notespass' + crypto.randomBytes(4).toString('hex');
  const T = fs.mkdtempSync(path.join(os.tmpdir(), 'relay-notes-')), SC = path.join(T, 'scenes'), ND = path.join(T, 'own');
  fs.mkdirSync(path.join(SC, 'one'), { recursive: true }); fs.writeFileSync(path.join(SC, 'one', 'a.glb'), 'x');
  const AUDIO = crypto.randomBytes(3000), S1 = Buffer.concat([Buffer.from([0xff, 0xd8, 0xff]), crypto.randomBytes(500)]), S2 = Buffer.concat([Buffer.from([0xff, 0xd8, 0xff]), crypto.randomBytes(700)]);
  const mk = (o = {}) => ({ v: 1, at: 1760000000000, dur: 12.345, kind: 'headset', name: 'Anna',
    audio: { type: 'audio/webm;codecs=opus', data: AUDIO.toString('base64') },
    shots: [{ at: 'start', type: 'image/jpeg', w: 640, h: 400, data: S1.toString('base64') }, { at: 'end', type: 'image/jpeg', w: 640, h: 400, data: S2.toString('base64') }],
    pins: [{ n: 1, t: 1.5, hand: 'right', p: [0, 1, -2], hit: { kind: 'shell', what: 'menu', id: 'set:fps' } }, { n: 2, t: 4, hand: 'left', p: [1, 1, -2], hit: { kind: 'none' } }],
    context: { release: 'networks-v142', story: 'airports', room: { code: 'ABC', station: { id: 's1', story: 'airports', title: 'Network theory' } }, secretword: 'QSECRETQ' }, ...o });
  const rq = (at, method, p, body, headers = {}) => new Promise(resolve => {
    const buf = body === undefined ? null : Buffer.isBuffer(body) ? body : Buffer.from(typeof body === 'string' ? body : JSON.stringify(body));
    const r = http.request({ host: '127.0.0.1', port: at, method, path: p, headers: { ...(buf ? { 'Content-Length': buf.length } : {}), ...headers } }, res => {
      const parts = [];
      res.on('data', c => parts.push(c));
      res.on('end', () => { const b = Buffer.concat(parts); resolve({ status: res.statusCode, headers: res.headers, buf: b, text: b.toString(), json: () => JSON.parse(b.toString()) }); });
    });
    r.on('error', err => resolve({ status: 'cut', err, json: () => ({}) }));
    if (buf) for (let i = 0; i < buf.length; i += 65536) r.write(buf.subarray(i, i + 65536));
    r.end();
  });
  const sleepUntil = async (f, ms = 4000) => { for (const end = Date.now() + ms; Date.now() < end; await sleep(30)) if (await f()) return true; return false; };
  // the same checks against any relay that keeps notes: A its port, H the headers for its password
  async function run(label, A, H, where) {
    const post = (b, h = H) => rq(A, 'POST', '/api/notes', b, { 'Content-Type': 'application/json', ...h });
    ok((await rq(A, 'GET', '/api/ping', undefined, H)).json().notes === true, label + ': /api/ping says notes: true');
    ok((await rq(A, 'GET', '/api/notes', undefined, H)).json().notes.length === 0, label + ': an empty list');
    const r1 = await post(mk());
    ok(r1.status === 201 && /^\d{8}-\d{6}-[a-z0-9]{4}$/.test(r1.json().id), label + ': POST a note with audio and two pictures: 201 { id } by the relay\'s clock (' + r1.status + ')');
    const id1 = r1.json().id;
    await sleep(1100);
    const r2 = await post(mk({ kind: 'page', name: '', audio: null, shots: [{ at: 'start', err: 'no pixels' }], pins: [], context: { story: 'studio' }, dur: 3 }));
    const id2 = r2.json().id;
    ok(r2.status === 201 && id2 > id1, label + ': a note with no audio and a failed picture goes too; ids sort by time');
    const list = (await rq(A, 'GET', '/api/notes', undefined, H)).json().notes;
    ok(list.length === 2 && list[0].id === id2 && list[1].id === id1, label + ': newest first');
    const a = list[1], b = list[0];
    ok(a.at === 1760000000000 && a.dur === 12.35 && a.kind === 'headset' && a.name === 'Anna' && a.status === 'new' && a.story === 'airports' && a.station === 'Network theory' && a.release === 'networks-v142' &&
      a.pins === 2 && a.shots === 2 && a.audio === true && a.transcript === null && typeof a.got === 'number' && Math.abs(a.got - Date.now()) < 60000, label + ': the listing\'s fields');
    ok(b.audio === false && b.shots === 0 && b.pins === 0 && b.story === 'studio' && b.kind === 'page', label + ': the second\'s fields (no audio, no picture, no pins)');
    const one = await rq(A, 'GET', '/api/notes/' + id1, undefined, H), n = one.json();
    ok(one.status === 200 && n.id === id1 && n.audio.type === 'audio/webm;codecs=opus' && n.audio.size === AUDIO.length && !('data' in n.audio) && n.shots.length === 2 && n.shots.every(s => !('data' in s) && s.size > 0) &&
      n.pins.length === 2 && n.context.secretword === 'QSECRETQ' && n.status === 'new' && n.transcript === null && n.size > AUDIO.length && !/"data"/.test(one.text) && /no-store/.test(one.headers['cache-control']), label + ': note.json without any base64 data, no-store');
    const au = await rq(A, 'GET', `/api/notes/${id1}/audio`, undefined, H), s1 = await rq(A, 'GET', `/api/notes/${id1}/shot/1`, undefined, H), s2 = await rq(A, 'GET', `/api/notes/${id1}/shot/2`, undefined, H);
    ok(au.status === 200 && au.buf.equals(AUDIO) && au.headers['content-type'] === 'audio/webm;codecs=opus' && au.headers['accept-ranges'] === 'bytes' && /no-store/.test(au.headers['cache-control']), label + ': the audio\'s bytes and type');
    ok(s1.buf.equals(S1) && s2.buf.equals(S2) && s1.headers['content-type'] === 'image/jpeg', label + ': both pictures\' bytes, image/jpeg');
    const rg = await rq(A, 'GET', `/api/notes/${id1}/audio`, undefined, { ...H, Range: 'bytes=100-199' }), sf = await rq(A, 'GET', `/api/notes/${id1}/audio`, undefined, { ...H, Range: 'bytes=-50' }), bad = await rq(A, 'GET', `/api/notes/${id1}/audio`, undefined, { ...H, Range: 'bytes=99999-' });
    ok(rg.status === 206 && rg.buf.equals(AUDIO.subarray(100, 200)) && rg.headers['content-range'] === `bytes 100-199/${AUDIO.length}` && sf.status === 206 && sf.buf.equals(AUDIO.subarray(AUDIO.length - 50)) && bad.status === 416, label + ': a byte range (206), the last 50 bytes, one past the end 416');
    ok((await rq(A, 'GET', `/api/notes/${id2}/audio`, undefined, H)).status === 404 && (await rq(A, 'GET', `/api/notes/${id2}/shot/1`, undefined, H)).status === 404 && (await rq(A, 'GET', `/api/notes/${id1}/shot/3`, undefined, H)).status === 404 &&
      (await rq(A, 'GET', '/api/notes/20200101-000000-zzzz', undefined, H)).status === 404 && (await rq(A, 'GET', '/api/notes/..%2F..%2Fx', undefined, H)).status === 404, label + ': no audio, no such picture, no such note, a path out: 404');
    const u = await post({ status: 'done', transcript: { text: 'the menu does nothing '.repeat(20), lang: 'en', segments: [{ start: 0, end: 2.5, text: 'the menu' }], by: 'whisper-small' } }, H);
    const up = await rq(A, 'POST', '/api/notes/' + id1, { status: 'done', transcript: { text: 'the menu does nothing '.repeat(20), lang: 'en', segments: [{ start: 0, end: 2.5, text: 'the menu' }], by: 'whisper-small' } }, { ...H, 'Content-Type': 'application/json' });
    const un = up.json();
    ok(u.status === 400 && up.status === 200 && un.status === 'done' && un.transcript.lang === 'en' && un.transcript.by === 'whisper-small' && un.transcript.segments.length === 1 && Math.abs(un.transcript.at - Date.now()) < 60000, label + ': POST status and transcript (at set by the relay)');
    const l2 = (await rq(A, 'GET', '/api/notes', undefined, H)).json().notes.find(x => x.id === id1);
    ok(l2.status === 'done' && l2.transcript.length === 200 && l2.transcript.startsWith('the menu does nothing'), label + ': the listing shows the status and the first 200 characters');
    ok((await rq(A, 'POST', '/api/notes/' + id1, { status: 'new' }, H)).json().status === 'new' && (await rq(A, 'GET', '/api/notes/' + id1, undefined, H)).json().transcript.text.startsWith('the menu'), label + ': status alone changes only it');
    for (const [body, what] of [['{ not json', 'bad JSON'], [{ v: 2 }, 'v 2'], [mk({ at: 'x' }), 'at a string'], [mk({ dur: -1 }), 'dur negative'], [mk({ kind: 'laptop' }), 'kind'], [mk({ audio: { type: 'audio/x-evil', data: 'AAAA' } }), 'audio type'],
      [mk({ audio: { type: 'audio/webm', data: '***' } }), 'audio not base64'], [mk({ audio: { type: 'audio/webm', data: '' } }), 'audio empty'], [mk({ shots: [{ at: 'start', type: 'image/png', data: 'AAAA' }] }), 'shot type'],
      [mk({ shots: [{ at: 'x', err: 'e' }] }), 'shot at'], [mk({ shots: [{ at: 'start', err: 'e' }, { at: 'end', err: 'e' }, { at: 'end', err: 'e' }] }), 'three shots'], [mk({ pins: 'no' }), 'pins'], [mk({ context: [] }), 'context'], [[], 'an array']]) {
      const r = await post(body);
      ok(r.status === 400 && typeof r.json().error === 'string', label + ': 400 for ' + what + ' (' + r.status + ')');
    }
    ok((await rq(A, 'POST', '/api/notes/' + id1, '{}', H)).status === 400 && (await rq(A, 'POST', '/api/notes/' + id1, { status: 'maybe' }, H)).status === 400 && (await rq(A, 'POST', '/api/notes/' + id1, { transcript: { text: 5 } }, H)).status === 400 &&
      (await rq(A, 'POST', '/api/notes/20200101-000000-zzzz', { status: 'done' }, H)).status === 404, label + ': an update with nothing, a bad status or a bad transcript: 400; no such note: 404');
    ok((await rq(A, 'PUT', '/api/notes', '{}', H)).status === 405 && (await rq(A, 'GET', `/api/notes/${id1}/delete`, undefined, H)).status === 405, label + ': other methods: 405');
    // an oversized body: 413, nothing left behind
    const before = where();
    const big = await rq(A, 'POST', '/api/notes', Buffer.alloc((16 << 20) + 1024, 97), { ...H, 'Content-Type': 'application/json' });
    ok((big.status === 413 || big.status === 'cut') && (await rq(A, 'GET', '/api/notes', undefined, H)).json().notes.length === 2 && where().join() === before.join(), label + ': a body over 16 MB: ' + big.status + ', no note and nothing left behind');
    const del = await rq(A, 'POST', `/api/notes/${id1}/delete`, undefined, H);
    ok(del.status === 200 && del.json().ok === true && (await rq(A, 'GET', '/api/notes/' + id1, undefined, H)).status === 404 && (await rq(A, 'GET', `/api/notes/${id1}/audio`, undefined, H)).status === 404 &&
      (await rq(A, 'GET', '/api/notes', undefined, H)).json().notes.map(x => x.id).join() === id2 && (await rq(A, 'POST', `/api/notes/${id1}/delete`, undefined, H)).status === 404, label + ': delete removes it and its files; again: 404');
    ok(await sleepUntil(() => !where().some(f => f.startsWith(id1))), label + ': nothing of the deleted note is kept');
    await rq(A, 'POST', `/api/notes/${id2}/delete`, undefined, H);
    // audio.off and audioErr kept (bounded), and a note sent twice (the same nonce) kept once
    const NC = 'abcdef0123456789', o1 = await post(mk({ nonce: NC, audio: { type: 'audio/webm', data: AUDIO.toString('base64'), off: 1.23456 }, shots: [] }));
    const o2 = await post(mk({ nonce: NC, audio: { type: 'audio/webm', data: AUDIO.toString('base64'), off: 1.23456 }, shots: [] }));
    const n1 = (await rq(A, 'GET', '/api/notes/' + o1.json().id, undefined, H)).json();
    ok(o1.status === 201 && o2.status === 200 && o2.json().id === o1.json().id && o2.json().again === true && (await rq(A, 'GET', '/api/notes', undefined, H)).json().notes.length === 1 && n1.nonce === NC,
      label + ': the same nonce twice: 201 then 200 { id, again: true }, kept once (' + o1.status + ' ' + o2.status + ')');
    const ids3 = [(await post(mk({ audio: { type: 'audio/webm', data: AUDIO.toString('base64'), off: 99 }, shots: [], nonce: 'x' }))).json().id, (await post(mk({ audio: null, shots: [], audioErr: 'e'.repeat(300), nonce: 'ZZZZZZZZZZZZZZZZ' }))).json().id];
    const n3 = (await rq(A, 'GET', '/api/notes/' + ids3[0], undefined, H)).json(), n4 = (await rq(A, 'GET', '/api/notes/' + ids3[1], undefined, H)).json();
    ok(n1.audio.off === 1.235 && n3.audio.off === undefined && n3.nonce === undefined && n4.audioErr === 'e'.repeat(200) && n4.audio === null, label + ': audio.off kept to 3 decimals only from -10 to 60, audioErr cut to 200 characters, a bad nonce left out');
    // (M1: the list's row carries audioErr too, cut likewise, so notes.mjs list can say why a note has no voice; none on a note with audio)
    const l3 = (await rq(A, 'GET', '/api/notes', undefined, H)).json().notes, r3 = l3.find(x => x.id === ids3[0]), r4 = l3.find(x => x.id === ids3[1]);
    ok(r4 && r4.audio === false && r4.audioErr === 'e'.repeat(200) && r3 && r3.audio === true && !('audioErr' in r3), label + ': the list row carries audioErr (cut to 200), none for a note with audio');
    // a deleted note's nonce can be sent again
    await rq(A, 'POST', `/api/notes/${o1.json().id}/delete`, undefined, H);
    const o3 = await post(mk({ nonce: NC, audio: null, shots: [] }));
    ok(o3.status === 201 && o3.json().id !== o1.json().id, label + ': the nonce of a deleted note is free again');
    for (const i of [o3.json().id, ...ids3]) await rq(A, 'POST', `/api/notes/${i}/delete`, undefined, H);
    return [id1, id2];
  }
  const tree = d => { try { return fs.readdirSync(d, { recursive: true }).map(String).sort(); } catch { return []; } };
  try {
    await step('notes: off without scenes or --notes; --no-notes turns them off; /api/ping and every endpoint say so (404)', async () => {
      const O = await start(['--quiet']), N = await start(['--scenes', SC, '--no-notes', '--quiet']);
      ok((await rq(O.port, 'GET', '/api/ping')).json().notes === undefined && (await rq(O.port, 'GET', '/api/notes')).status === 404 && /keeps no notes/.test((await rq(O.port, 'GET', '/api/notes')).json().error) && (await rq(O.port, 'POST', '/api/notes', mk())).status === 404, 'a relay without scenes: no notes field, 404 on GET and POST');
      ok((await rq(N.port, 'GET', '/api/ping')).json().notes === undefined && (await rq(N.port, 'GET', '/api/notes/20260101-000000-abcd/audio')).status === 404 && !fs.existsSync(path.join(SC, '.notes')), '--no-notes with --scenes: off, nothing made');
      const X = await startFails(['--scenes', SC, '--notes', ND, '--no-notes']);
      ok(X.code === 1 && /one or the other/.test(X.out), '--notes with --no-notes: refused');
      const P = await startFails(['--public', '--notes', ND], {});
      O.kill(); N.kill();
      const PP = await start(['--public', '--notes', ND, '--quiet', '--allow-no-origin']);
      ok((await rq(PP.port, 'GET', '/api/ping')).json().notes === undefined && (await rq(PP.port, 'POST', '/api/notes', mk())).status === 404 && /--public without a password keeps no notes/.test(PP.out), '--public without a password: notes off, said at the start');
      PP.kill();
    });
    // (a helper that tells whether a relay refused to start)
    async function startFails(args, env = {}) {
      return new Promise(resolve => {
        const p = spawn(process.execPath, [path.join(HERE, 'server.mjs'), '--port', '0', '--host', '127.0.0.1', ...args], { stdio: ['ignore', 'pipe', 'inherit'], env: { ...process.env, RELAY_ARGS: '', COLLAB_TOKEN: '', COLLAB_SCENES: '', ...env } });
        procs.push(p);
        let out = '';
        p.stdout.on('data', d => { out += d; });
        p.on('exit', code => resolve({ code, out }));
        setTimeout(() => { p.kill(); resolve({ code: 'still running', out }); }, 2500);
      });
    }
    await step('notes: on with --scenes <dir> (kept in .notes/), POST, list, read, audio and pictures with ranges, update, delete; the scenes\' listing never shows .notes', async () => {
      const S = await start(['--scenes', SC, '--static', REPO]);
      ok(await sleepUntil(() => /Developer notes .* kept in .*\.notes/.test(S.out)), 'the start line says where');
      const ids = await run('--scenes', S.port, {}, () => tree(path.join(SC, '.notes')));
      ok(ids.length === 2 && fs.existsSync(path.join(SC, '.notes')), 'notes in <scenes>/.notes/');
      const post = await rq(S.port, 'POST', '/api/notes', mk(), { 'Content-Type': 'application/json' }), id = post.json().id;
      const files = tree(path.join(SC, '.notes', id));
      ok(files.join() === `audio.webm,note.json,shot-1.jpg,shot-2.jpg` && fs.statSync(path.join(SC, '.notes', id, 'audio.webm')).size === AUDIO.length, 'files: note.json, audio.webm, shot-1.jpg, shot-2.jpg');
      const sc = await rq(S.port, 'GET', '/api/scenes'), w = await rq(S.port, 'GET', '/api/scenes/.notes'), f = await rq(S.port, 'GET', '/scenes/.notes/' + id + '/note.json');
      ok(sc.json().scenes.map(x => x.name).join() === 'one' && w.status === 404 && f.status === 404 && !/\.notes/.test(S.out.replace(/Developer notes .*\n/, '')), 'the scenes\' listing and files leave .notes out, silently (nothing said in the log)');
      ok(!S.out.includes('QSECRETQ') && !S.out.includes('Anna') && !/the menu does nothing/.test(S.out) && /note \d{8}-\d{6}-[a-z0-9]{4} \d+/.test(S.out), 'the log says note <id> <bytes> and nothing of a note\'s content');
      ok((await rq(S.port, 'GET', '/notes')).status === 301 && (await rq(S.port, 'GET', '/notes')).headers.location === '/notes/' && (await rq(S.port, 'GET', '/notes?relay=x')).headers.location === '/notes/?relay=x', 'GET /notes redirects to /notes/');
      const pg = await rq(S.port, 'GET', '/notes/');
      ok(fs.existsSync(path.join(REPO, 'notes', 'index.html')) ? pg.status === 200 && /html/.test(pg.headers['content-type']) : pg.status === 404, '/notes/ is notes/index.html (an app folder; ' + pg.status + ')');
      // (the notebook is a developer tool of the extras' slot since the developer tools as folders, plan row MR, row 10: its
      // file is served from its folder under extras/, never from /notes/, the notes page's, and no longer from the root)
      ok((await rq(S.port, 'GET', '/notes.js')).status === 404, 'notes.js is no longer served from the root');
      const nb = await rq(S.port, 'GET', '/extras/notebook/notes.js');
      ok(nb.status === (fs.existsSync(path.join(REPO, 'extras', 'notebook', 'notes.js')) ? 200 : 404) && (nb.status !== 200 || /javascript/.test(nb.headers['content-type'])), 'extras/notebook/notes.js is served from the extras\' folder (' + nb.status + ')');
      await rq(S.port, 'POST', `/api/notes/${id}/delete`);
      S.kill();
    });
    await step('notes: --notes <dir> keeps them there, also without scenes; the password (401, Bearer, ?token=); a relay with a password and scenes', async () => {
      const N = await start(['--notes', ND, '--quiet'], { COLLAB_TOKEN: PASS });
      const H = { Authorization: 'Bearer ' + PASS };
      ok((await rq(N.port, 'GET', '/api/notes')).status === 401 && (await rq(N.port, 'POST', '/api/notes', mk())).status === 401 && (await rq(N.port, 'GET', '/api/notes/20260101-000000-abcd/audio')).status === 401 && (await rq(N.port, 'GET', '/api/notes', undefined, { Authorization: 'Bearer wrong' })).status === 401, 'no password or a wrong one: 401 everywhere');
      ok((await rq(N.port, 'GET', '/api/ping?token=' + PASS)).json().notes === true && (await rq(N.port, 'GET', '/api/notes?token=' + PASS)).status === 200, 'Authorization: Bearer and ?token= both work');
      const ids = await run('--notes', N.port, H, () => tree(ND));
      const id = (await rq(N.port, 'POST', '/api/notes?token=' + PASS, mk(), { 'Content-Type': 'application/json' })).json().id;
      ok(fs.existsSync(path.join(ND, id, 'note.json')) && (await rq(N.port, 'GET', `/api/notes/${id}/shot/2?token=${PASS}`)).buf.equals(S2) && (await rq(N.port, 'OPTIONS', '/api/notes', undefined, { Origin: 'https://x.github.io', 'Access-Control-Request-Method': 'POST', 'Access-Control-Request-Headers': 'authorization, content-type' })).status === 204, 'kept in the --notes folder; ?token= on a picture; CORS preflight');
      ok(!N.out.includes(PASS) && !N.out.includes('Anna'), 'no password or name in the log');
      N.kill();
      const rest = await start(['--notes', ND, '--quiet'], { COLLAB_TOKEN: PASS });
      ok((await rq(rest.port, 'GET', '/api/notes?token=' + PASS)).json().notes.some(x => x.id === id), 'notes survive a restart');
      rest.kill();
    });
    await step('notes: 507 past the limit, 429 per address only under --public, a body that is not a note never counted', async () => {
      const L = path.join(T, 'full');
      fs.mkdirSync(L);
      // 2,000 note folders made by hand (a listing counts folders with a note.json)
      for (let i = 0; i < 2000; i++) { const id = `20260101-${String(Math.floor(i / 60)).padStart(2, '0')}${String(i % 60).padStart(2, '0')}00-${i.toString(36).padStart(4, '0')}`; fs.mkdirSync(path.join(L, id)); fs.writeFileSync(path.join(L, id, 'note.json'), JSON.stringify({ v: 1, id, at: 1, got: 1, dur: 1, kind: 'page', status: 'new', audio: null, shots: [], pins: [], context: {}, transcript: null })); }
      const F = await start(['--notes', L, '--quiet']);
      const r = await rq(F.port, 'POST', '/api/notes', mk(), { 'Content-Type': 'application/json' });
      ok(r.status === 507 && /2000/.test(r.json().error || '') && (await rq(F.port, 'GET', '/api/notes')).json().notes.length === 2000, '2,000 kept: the next is refused 507 (' + r.status + ' ' + r.text.slice(0, 80) + ')');
      ok((await rq(F.port, 'POST', `/api/notes/${(await rq(F.port, 'GET', '/api/notes')).json().notes[0].id}/delete`)).status === 200 && (await rq(F.port, 'POST', '/api/notes', mk(), { 'Content-Type': 'application/json' })).status === 201, 'room again after a delete');
      F.kill();
      const P = await start(['--public', '--allow-no-origin', '--notes', path.join(T, 'pub'), '--quiet'], { COLLAB_TOKEN: PASS });
      const H = { Authorization: 'Bearer ' + PASS, 'Content-Type': 'application/json' };
      let n201 = 0, n429 = 0, retry = '';
      for (let i = 0; i < 64; i++) { const x = await rq(P.port, 'POST', '/api/notes', mk({ audio: null, shots: [] }), H); if (x.status === 201) n201++; else if (x.status === 429) { n429++; retry = x.headers['retry-after']; } }
      ok(n201 >= 60 && n201 <= 62 && n429 >= 2 && +retry >= 1, '--public: a burst of 60 notes a minute from one address, then 429 with Retry-After (' + n201 + ' kept, ' + n429 + ' refused)');
      P.kill();
      const Q = await start(['--notes', path.join(T, 'pub2'), '--quiet']);
      let all = 0;
      for (let i = 0; i < 70; i++) if ((await rq(Q.port, 'POST', '/api/notes', mk({ audio: null, shots: [] }), { 'Content-Type': 'application/json' })).status === 201) all++;
      ok(all === 70, 'no limit per address without --public');
      Q.kill();
    });
    await step('notes: in R2 (--scenes r2: under <prefix>.notes/; against the stand-in S3): post, list, get, update, delete; the scenes\' listing leaves them out', async () => {
      const { startFake } = await import('./s3fake.mjs');
      const KEY = 'RELAYTESTKEYID', SECRET = 'relay-test-secret-' + crypto.randomBytes(6).toString('hex');
      const S3 = await startFake({ bucket: 'scenes', keys: { [KEY]: SECRET } });
      try {
        S3.put('studio/alpha/a.glb', 'x', { type: 'model/gltf-binary' });
        const RR = await start(['--scenes', 'r2', '--quiet'], { R2_ENDPOINT: S3.url, R2_ACCESS_KEY_ID: KEY, R2_SECRET_ACCESS_KEY: SECRET, R2_BUCKET: 'scenes', R2_PREFIX: 'studio', R2_POLL: '1', R2_ACCOUNT_ID: '', R2_JURISDICTION: '', R2_LINK_TTL: '' });
        const where = () => S3.keys().filter(k => k.startsWith('studio/.notes/')).map(k => k.slice('studio/.notes/'.length)).sort();
        await run('R2', RR.port, {}, where);
        const id = (await rq(RR.port, 'POST', '/api/notes', mk(), { 'Content-Type': 'application/json' })).json().id;
        ok(where().join() === [`${id}/audio.webm`, `${id}/note.json`, `${id}/shot-1.jpg`, `${id}/shot-2.jpg`].join() && S3.objects.get(`studio/.notes/${id}/audio.webm`).type === 'audio/webm', 'objects: studio/.notes/<id>/note.json, audio.webm, shot-1.jpg, shot-2.jpg');
        const sc = (await rq(RR.port, 'GET', '/api/scenes')).json();
        ok(sc.scenes.map(x => x.name).join() === 'alpha' && !/\.notes/.test(RR.out.replace(/Developer notes .*\n/, '')), 'the scenes\' listing leaves .notes out, silently');
        ok(!RR.out.includes(SECRET) && !RR.out.includes('Anna') && !RR.out.includes('QSECRETQ'), 'no secret or note content in the log');
        RR.kill();
      } finally { await S3.close(); }
    });
    await step('notes: in R2 the notes never count against the scenes\' listing limit (R2_LIST_LIMIT 3, 50 notes, 3 scenes)', async () => {
      const { startFake } = await import('./s3fake.mjs');
      const KEY = 'RELAYTESTKEYID', SECRET = 'relay-test-secret-' + crypto.randomBytes(6).toString('hex');
      const S3 = await startFake({ bucket: 'scenes', keys: { [KEY]: SECRET } });
      try {
        for (const n of ['alpha', 'beta', 'gamma']) S3.put(`studio/${n}/a.glb`, 'x', { type: 'model/gltf-binary' });
        const RR = await start(['--scenes', 'r2', '--quiet'], { R2_ENDPOINT: S3.url, R2_ACCESS_KEY_ID: KEY, R2_SECRET_ACCESS_KEY: SECRET, R2_BUCKET: 'scenes', R2_PREFIX: 'studio', R2_POLL: '1', R2_LIST_LIMIT: '3', R2_ACCOUNT_ID: '', R2_JURISDICTION: '', R2_LINK_TTL: '' });
        for (let i = 0; i < 50; i++) await rq(RR.port, 'POST', '/api/notes', mk({ audio: null, shots: [] }), { 'Content-Type': 'application/json' });
        const sc = (await rq(RR.port, 'GET', '/api/scenes')).json();
        ok(S3.keys().filter(k => k.startsWith('studio/.notes/')).length >= 50 && sc.scenes.map(x => x.name).join() === 'alpha,beta,gamma' && !/holds more than/.test(RR.out), '50 notes in the bucket, all 3 scenes still listed with a limit of 3 (' + sc.scenes.map(x => x.name).join() + ')');
        RR.kill();
      } finally { await S3.close(); }
    });
    await step('notes: tools/studio/r2sync.mjs leaves .notes out (list, pull, push), silently', async () => {
      const { startFake } = await import('./s3fake.mjs');
      const KEY = 'RELAYTESTKEYID', SECRET = 'relay-test-secret-' + crypto.randomBytes(6).toString('hex');
      const S3 = await startFake({ bucket: 'scenes', keys: { [KEY]: SECRET } });
      const L = path.join(T, 'sync');
      fs.mkdirSync(path.join(L, 'alpha'), { recursive: true }); fs.mkdirSync(path.join(L, '.notes', '20260101-000000-abcd'), { recursive: true });
      fs.writeFileSync(path.join(L, 'alpha', 'a.glb'), 'x'); fs.writeFileSync(path.join(L, '.notes', '20260101-000000-abcd', 'note.json'), '{}');
      try {
        S3.put('studio/.notes/20260101-000000-abcd/note.json', '{}'); S3.put('studio/beta/b.glb', 'y', { type: 'model/gltf-binary' });
        const env = { ...process.env, R2_ENDPOINT: S3.url, R2_ACCESS_KEY_ID: KEY, R2_SECRET_ACCESS_KEY: SECRET, R2_BUCKET: 'scenes', R2_PREFIX: 'studio', R2_ACCOUNT_ID: '', R2_JURISDICTION: '' };
        // (async: the stand-in S3 lives in this process, so a blocking call would never be answered)
        const sync = args => new Promise(resolve => { const c = spawn(process.execPath, [path.join(REPO, 'tools', 'studio', 'r2sync.mjs'), ...args], { env, stdio: ['ignore', 'pipe', 'pipe'] }); let out = ''; c.stdout.on('data', d => { out += d; }); c.stderr.on('data', d => { out += d; }); c.on('exit', code => resolve({ code, out })); setTimeout(() => c.kill(), 30000); });
        const ls = await sync(['list']), pu = await sync(['push', L, '--all']), pl = await sync(['pull', 'beta', L]);
        ok(ls.code === 0 && /beta/.test(ls.out) && !/\.notes/.test(ls.out) && pu.code === 0 && !/\.notes/.test(pu.out) && pl.code === 0 && !/left out/.test(ls.out + pu.out + pl.out) &&
          !S3.keys().some(k => k.includes('.notes/') && k !== 'studio/.notes/20260101-000000-abcd/note.json') && fs.existsSync(path.join(L, 'beta', 'b.glb')), 'list, push and pull never touch .notes (' + ls.code + pu.code + pl.code + ' ' + (pu.code ? pu.out.slice(0, 300) : '') + ')');
      } finally { await S3.close(); }
    });
  } finally { fs.rmSync(T, { recursive: true, force: true }); }
}

// ---- run logs (--logs, also in --notes; relay/notes.mjs, tools/notes/SPEC.md "Run logs"): a run begun, parts sent (again,
// out of order), read whole, listed beside the notes but never among them, the limits, the password, R2, delete
async function logsSteps() {
  const PASS = 'logspass' + crypto.randomBytes(4).toString('hex');
  const T = fs.mkdtempSync(path.join(os.tmpdir(), 'relay-logs-')), SC = path.join(T, 'scenes'), ND = path.join(T, 'own');
  fs.mkdirSync(path.join(SC, 'one'), { recursive: true }); fs.writeFileSync(path.join(SC, 'one', 'a.glb'), 'x');
  const COLS = ['w', 'story', 'mode', 't', 'ch', 'sets', 'n', 'avg', 'p95', 'max', 'over', 'tri', 'calls', 'pts', 'js', 'hz', 'q', 'xr'];
  const W0 = 1763800000000;
  const row = (i, story = 'airports') => [W0 + i * 1000, story, 'story', i, Math.floor(i / 10), 'globe', 72, 13.9, 16.4, 24 + (i % 7), i % 3, 120000, 85, 0, 4.2, 72, '0', 'vr'];
  const start0 = (o = {}) => ({ v: 1, at: W0, cols: COLS, nonce: 'abcdefgh12345678', context: { device: 'headset', release: 'networks-v183', xr: 'vr', secretword: 'QSECRETQ' }, ...o });
  const rq = (at, method, p, body, headers = {}) => new Promise(resolve => {
    const buf = body === undefined ? null : Buffer.isBuffer(body) ? body : Buffer.from(typeof body === 'string' ? body : JSON.stringify(body));
    const r = http.request({ host: '127.0.0.1', port: at, method, path: p, headers: { ...(buf ? { 'Content-Length': buf.length, 'Content-Type': 'application/json' } : {}), ...headers } }, res => {
      const parts = [];
      res.on('data', c => parts.push(c));
      res.on('end', () => { const b = Buffer.concat(parts); resolve({ status: res.statusCode, headers: res.headers, text: b.toString(), json: () => JSON.parse(b.toString()) }); });
    });
    r.on('error', err => resolve({ status: 'cut', err, json: () => ({}) }));
    if (buf) for (let i = 0; i < buf.length; i += 65536) r.write(buf.subarray(i, i + 65536));
    r.end();
  });
  async function run(label, A, H) {
    const r1 = await rq(A, 'POST', '/api/logs', start0(), H), id = r1.json().id;
    ok(r1.status === 201 && /^\d{8}-\d{6}-[a-z0-9]{4}$/.test(id || ''), label + ': POST /api/logs begins a run: 201 { id } (' + r1.status + ')');
    const again = await rq(A, 'POST', '/api/logs', start0(), H);
    ok(again.status === 200 && again.json().id === id && again.json().again === true, label + ': the same nonce again: 200, the same run');
    const rows0 = Array.from({ length: 30 }, (_, i) => row(i)), rows1 = [{ w: W0 + 30500, ev: 'story', story: 'proteins', from: 'airports' }, ...Array.from({ length: 30 }, (_, i) => row(30 + i, 'proteins'))];
    const p1 = await rq(A, 'POST', '/api/logs/' + id, { seq: 1, rows: rows1 }, H), p0 = await rq(A, 'POST', '/api/logs/' + id, { seq: 0, rows: rows0 }, H);
    const p0b = await rq(A, 'POST', '/api/logs/' + id, { seq: 0, rows: rows0 }, H);
    ok(p1.status === 200 && p0.status === 200 && p0b.json().parts === 2 && p0b.json().rows === 60 && p0b.json().events === 1, label + ': parts out of order and one sent twice: 2 parts, 60 rows, 1 event (' + JSON.stringify(p0b.json()) + ')');
    const end = await rq(A, 'POST', '/api/logs/' + id, { seq: 2, rows: [{ w: W0 + 61000, ev: 'stop', why: '' }], end: true }, H);
    ok(end.json().ended === true, label + ': the last part ends it');
    const g = (await rq(A, 'GET', '/api/logs/' + id, undefined, H)).json();
    ok(g.id === id && g.cols.join() === COLS.join() && g.rows.length === 62 && g.rows[0][0] === W0 && !Array.isArray(g.rows[30]) && g.rows[30].ev === 'story' && g.stories.join() === 'airports,proteins' && g.ended && g.first === W0 && g.last === W0 + 61000,
      label + ': GET /api/logs/<id>: log.json with every row in order (' + g.rows.length + ' rows, stories ' + g.stories + ')');
    const L = (await rq(A, 'GET', '/api/logs', undefined, H)).json().logs, s = L && L[0];
    ok(L.length === 1 && s.id === id && s.kind === 'log' && s.dur === 61 && s.rows === 60 && s.parts === 3 && s.device === 'headset' && s.story === 'airports' && s.ended === true, label + ': GET /api/logs lists it (' + JSON.stringify(s) + ')');
    ok((await rq(A, 'GET', '/api/notes', undefined, H)).json().notes.length === 0, label + ': the notes\' listing never shows a run');
    ok((await rq(A, 'POST', '/api/logs/' + id, { seq: 3, rows: [[1, 2], 'x'] }, H)).status === 400 && (await rq(A, 'POST', '/api/logs/' + id, { seq: -1, rows: [] }, H)).status === 400 &&
      (await rq(A, 'POST', '/api/logs/' + id, { seq: 3, rows: [['notatime']] }, H)).status === 400 && (await rq(A, 'POST', '/api/logs', start0({ cols: [] }), H)).status === 400 &&
      (await rq(A, 'POST', '/api/logs/20200101-000000-zzzz', { seq: 0, rows: [] }, H)).status === 404 && (await rq(A, 'GET', '/api/logs/..%2Fx', undefined, H)).status === 404 &&
      (await rq(A, 'PUT', '/api/logs', '{}', H)).status === 405, label + ': bad rows, seq or cols: 400; no such run: 404; other methods: 405');
    const big = await rq(A, 'POST', '/api/logs/' + id, Buffer.alloc((512 << 10) + 100, 97), H);
    ok(big.status === 413 || big.status === 'cut', label + ': a part over 512 KB: ' + big.status);
    const del = await rq(A, 'POST', `/api/logs/${id}/delete`, undefined, H);
    ok(del.status === 200 && (await rq(A, 'GET', '/api/logs/' + id, undefined, H)).status === 404 && (await rq(A, 'GET', '/api/logs', undefined, H)).json().logs.length === 0 && (await rq(A, 'POST', `/api/logs/${id}/delete`, undefined, H)).status === 404, label + ': delete removes it; again: 404');
    // (v331) starts of one run sent at once (one nonce) are one run: room FJV's run was kept twice, 145 ms apart
    const many = await Promise.all([0, 1, 2].map(() => rq(A, 'POST', '/api/logs', start0({ nonce: 'samerun012345678' }), H))), mids = many.map(x => x.json().id);
    const ML = (await rq(A, 'GET', '/api/logs', undefined, H)).json().logs;
    ok(many.filter(x => x.status === 201).length === 1 && many.every(x => x.status === 201 || (x.status === 200 && x.json().again === true)) && new Set(mids).size === 1 && !!mids[0] && ML.length === 1 && ML[0].id === mids[0],
      label + ': three starts at once with one nonce: one run, 201 once and 200 { again } twice (' + many.map(x => x.status).join(' ') + ', ' + ML.length + ' listed)');
    await rq(A, 'POST', `/api/logs/${mids[0]}/delete`, undefined, H);
    return id;
  }
  try {
    await step('logs: off without notes (404); with --scenes kept in .notes/.logs/, begun, parts, read whole, listed, refused, deleted; the scenes and notes never see them', async () => {
      const O = await start(['--quiet']);
      ok((await rq(O.port, 'GET', '/api/logs')).status === 404 && (await rq(O.port, 'POST', '/api/logs', start0())).status === 404, 'a relay that keeps no notes keeps no run logs');
      O.kill();
      const S = await start(['--scenes', SC]);
      await run('--scenes', S.port, {});
      const id = (await rq(S.port, 'POST', '/api/logs', start0({ nonce: undefined }))).json().id;
      await rq(S.port, 'POST', '/api/logs/' + id, { seq: 0, rows: [row(0)] });
      ok(fs.existsSync(path.join(SC, '.notes', '.logs', id, 'log.json')) && fs.existsSync(path.join(SC, '.notes', '.logs', id, 'part-00000.json')), 'files: <scenes>/.notes/.logs/<id>/log.json and part-00000.json');
      ok((await rq(S.port, 'GET', '/api/scenes')).json().scenes.map(x => x.name).join() === 'one' && (await rq(S.port, 'GET', '/api/notes')).json().notes.length === 0, 'the scenes\' and the notes\' listings leave the logs out');
      ok(!S.out.includes('QSECRETQ') && !S.out.includes('airports') && /log \S+ begun/.test(S.out), 'the log says `log <id> begun` and nothing of a run\'s rows or context');
      S.kill();
    });
    await step('logs: the password (401, Bearer); a run at 8 MB is refused (413); 507 past 500 runs', async () => {
      const N = await start(['--notes', ND, '--quiet'], { COLLAB_TOKEN: PASS });
      const H = { Authorization: 'Bearer ' + PASS };
      ok((await rq(N.port, 'GET', '/api/logs')).status === 401 && (await rq(N.port, 'POST', '/api/logs', start0())).status === 401 && (await rq(N.port, 'GET', '/api/logs?token=' + PASS)).status === 200, 'no password: 401; ?token= works');
      await run('--notes', N.port, H);
      const id = (await rq(N.port, 'POST', '/api/logs', start0({ nonce: undefined }), H)).json().id;
      const fat = Array.from({ length: 2000 }, (_, i) => row(i, 'x'.repeat(150)));   // (about 400 KB a part)
      let st = 0, k = 0;
      for (; k < 30 && st !== 413; k++) st = (await rq(N.port, 'POST', '/api/logs/' + id, { seq: k, rows: fat }, H)).status;
      ok(st === 413 && k > 15 && fs.existsSync(path.join(ND, '.logs', id)), 'parts past 8 MB: 413 (after ' + (k - 1) + ' parts)');
      N.kill();
      const F = path.join(T, 'full'), FL = path.join(F, '.logs');
      fs.mkdirSync(FL, { recursive: true });
      for (let i = 0; i < 500; i++) { const lid = `20260101-${String(Math.floor(i / 60)).padStart(2, '0')}${String(i % 60).padStart(2, '0')}00-${i.toString(36).padStart(4, '0')}`; fs.mkdirSync(path.join(FL, lid)); fs.writeFileSync(path.join(FL, lid, 'log.json'), JSON.stringify({ v: 1, id: lid, kind: 'log', at: 1, got: 1, cols: COLS, parts: [], rows: 0, stories: [] })); }
      const FF = await start(['--notes', F, '--quiet']);
      const r = await rq(FF.port, 'POST', '/api/logs', start0({ nonce: undefined }));
      ok(r.status === 507 && (await rq(FF.port, 'GET', '/api/logs')).json().logs.length === 500, '500 runs kept: the next is refused 507');
      FF.kill();
    });
    // (v237) developer mode's automatic runs (auto: true) are kept bounded as one more begins: the newest 60, none older
    // than 14 days by its last part; one still being sent is left; runs by hand and performance runs are never pruned
    await step('logs: automatic runs marked (auto) and pruned to the newest 60 and 14 days; runs by hand never', async () => {
      const F = path.join(T, 'auto'), FL = path.join(F, '.logs'), now = Date.now(), DAY = 86400000;
      fs.mkdirSync(FL, { recursive: true });
      const put = (lid, o) => { fs.mkdirSync(path.join(FL, lid)); fs.writeFileSync(path.join(FL, lid, 'log.json'), JSON.stringify(Object.assign({ v: 1, id: lid, kind: 'log', at: 1, got: 1, upd: 1, cols: COLS, parts: [], rows: 0, stories: [], ended: true }, o))); };
      const p2 = i => String(i).padStart(2, '0');
      for (let i = 0; i < 3; i++) put(`20250101-0000${p2(i)}-hand`, { upd: now - 40 * DAY });   // (by hand, old: kept)
      put('20250102-000000-perf', { upd: now - 40 * DAY, context: { device: 'headset' } });     // (a performance run's: kept)
      for (let i = 0; i < 2; i++) put(`20260102-0000${p2(i)}-old${i}`, { auto: true, upd: now - 20 * DAY });   // (auto, 20 days: pruned)
      for (let i = 0; i < 70; i++) put(`20261101-00${p2(Math.floor(i / 60))}${p2(i % 60)}-a${p2(i)}0`, { auto: true, upd: now - DAY });   // (auto: the 59 newest kept)
      put('20261001-000000-live', { auto: true, upd: now - 60000, ended: false });   // (auto, still being sent: left)
      const A = await start(['--notes', F]);
      const r = await rq(A.port, 'POST', '/api/logs', start0({ nonce: undefined, auto: true })), id = r.json().id;
      const L = (await rq(A.port, 'GET', '/api/logs')).json().logs, auto = L.filter(s => s.auto), hand = L.filter(s => !s.auto);
      const kept70 = auto.filter(s => /-a\d\d0$/.test(s.id)).map(s => s.id).sort();
      ok(r.status === 201 && auto.some(s => s.id === id) && auto.length === 61 && kept70.length === 59 && kept70[0] === '20261101-000011-a110' &&
        auto.some(s => s.id === '20261001-000000-live') && !auto.some(s => /old/.test(s.id)) && hand.length === 4 && !fs.existsSync(path.join(FL, '20261101-000000-a000')),
        'an automatic run begun: marked auto in the listing; 59 of 70 kept, the two past 14 days and the oldest 11 deleted, the one still sending left, the 4 by hand and a performance run\'s untouched (' + JSON.stringify({ status: r.status, auto: auto.length, kept70: kept70.length, first: kept70[0], hand: hand.length }) + ')');
      ok(/log \S+ begun \(auto\)/.test(A.out) && /logs: 13 automatic runs pruned/.test(A.out), 'the log says `begun (auto)` and how many were pruned');
      const r2 = await rq(A.port, 'POST', '/api/logs', start0({ nonce: undefined })), L2 = (await rq(A.port, 'GET', '/api/logs')).json().logs;
      ok(r2.status === 201 && L2.length === L.length + 1 && L2.find(s => s.id === r2.json().id).auto === false, 'a run by hand begun: not marked, nothing pruned');
      A.kill();
    });
    // (v330) a run the room's switch started (Record every device): why 'room' in the listing, never auto; an automatic run
    // that goes on as the room's (its event rec) is marked so too and pruned no more
    await step('logs: a room\'s run (why room) listed so and never auto; an automatic run with a rec event becomes the room\'s', async () => {
      const F = path.join(T, 'room');
      fs.mkdirSync(F, { recursive: true });
      const A = await start(['--notes', F, '--quiet']);
      const r = await rq(A.port, 'POST', '/api/logs', start0({ nonce: undefined, why: 'room', auto: true })), id = r.json().id;
      const r2 = await rq(A.port, 'POST', '/api/logs', start0({ nonce: undefined, auto: true })), id2 = r2.json().id;
      const p = await rq(A.port, 'POST', '/api/logs/' + id2, { seq: 0, rows: [row(0), { w: Date.now(), ev: 'rec', on: true, code: 'ABC', by: 'someone', pos: 2, adopted: true },
        { w: Date.now(), ev: 'hands sent', vis: 'visible', worn: 0, s1: 'h=L k=ctrl trk=1 tf=100 emu=0 in=1 n=150 stale=0 why=- mv=0.4 deg=0.1 aim=0' }] });
      const L = (await rq(A.port, 'GET', '/api/logs')).json().logs, a = L.find(s => s.id === id), b = L.find(s => s.id === id2);
      ok(r.status === 201 && a && a.why === 'room' && a.auto === false && p.status === 200 && b && b.why === 'room' && b.auto === false,
        'a run begun with why room is listed why: room and not auto; an automatic run whose part carries rec { on: true } is the room\'s and not auto (' + JSON.stringify({ a, b: b && { why: b.why, auto: b.auto } }) + ')');
      A.kill();
      // (the room's runs pruned to the newest 200 and 30 days as one more begins, so that twenty devices a switch never fill
      // the relay's 500; runs by hand untouched)
      const FL = path.join(F, '.logs'), now = Date.now(), DAY = 86400000, p2 = i => String(i).padStart(3, '0');
      const put = (lid, o) => { fs.mkdirSync(path.join(FL, lid)); fs.writeFileSync(path.join(FL, lid, 'log.json'), JSON.stringify(Object.assign({ v: 1, id: lid, kind: 'log', at: 1, got: 1, upd: 1, cols: COLS, parts: [], rows: 0, stories: [], ended: true }, o))); };
      for (let i = 0; i < 210; i++) put(`20261102-000${p2(i).slice(0, 1)}${p2(i).slice(1)}-r${p2(i)}`, { why: 'room', upd: now - DAY });
      put('20250101-000000-rold', { why: 'room', upd: now - 40 * DAY });
      put('20250101-000001-hand', { upd: now - 40 * DAY });
      const B = await start(['--notes', F]);
      const r3 = await rq(B.port, 'POST', '/api/logs', start0({ nonce: undefined, why: 'room' }));
      const L3 = (await rq(B.port, 'GET', '/api/logs')).json().logs, room = L3.filter(s => s.why === 'room');
      ok(r3.status === 201 && room.length === 200 && !room.some(s => s.id === '20250101-000000-rold') && L3.some(s => s.id === '20250101-000001-hand') && /logs: \d+ room runs pruned/.test(B.out),
        'a room\'s run begun: the room\'s runs pruned to the newest 200 and 30 days, a run by hand untouched (' + JSON.stringify({ status: r3.status, room: room.length }) + ')');
      B.kill();
    });
    await step('logs: in R2 (under <prefix>.notes/.logs/, against the stand-in S3); the notes\' listing steps over them', async () => {
      const { startFake } = await import('./s3fake.mjs');
      const KEY = 'RELAYTESTKEYID', SECRET = 'relay-test-secret-' + crypto.randomBytes(6).toString('hex');
      const S3 = await startFake({ bucket: 'scenes', keys: { [KEY]: SECRET } });
      try {
        S3.put('studio/alpha/a.glb', 'x', { type: 'model/gltf-binary' });
        const RR = await start(['--scenes', 'r2', '--quiet'], { R2_ENDPOINT: S3.url, R2_ACCESS_KEY_ID: KEY, R2_SECRET_ACCESS_KEY: SECRET, R2_BUCKET: 'scenes', R2_PREFIX: 'studio', R2_POLL: '1', R2_ACCOUNT_ID: '', R2_JURISDICTION: '', R2_LINK_TTL: '' });
        await run('R2', RR.port, {});
        const id = (await rq(RR.port, 'POST', '/api/logs', start0({ nonce: undefined }))).json().id;
        await rq(RR.port, 'POST', '/api/logs/' + id, { seq: 0, rows: [row(0)] });
        const keys = S3.keys().filter(k => k.startsWith('studio/.notes/.logs/'));
        ok(keys.join() === [`studio/.notes/.logs/${id}/log.json`, `studio/.notes/.logs/${id}/part-00000.json`].join(), 'objects: studio/.notes/.logs/<id>/log.json and part-00000.json (' + keys.join() + ')');
        ok((await rq(RR.port, 'GET', '/api/notes')).json().notes.length === 0 && (await rq(RR.port, 'GET', '/api/scenes')).json().scenes.map(x => x.name).join() === 'alpha' && (await rq(RR.port, 'GET', '/api/logs')).json().logs.length === 1, 'the notes and scenes leave it out; the logs list it');
        RR.kill();
      } finally { await S3.close(); }
    });
  } finally { fs.rmSync(T, { recursive: true, force: true }); }
}

// ---- converting a video (--video; POST /api/scenes/<name>/video, tools/studio/SPEC.md "Screens", Files, v143): kinds and
// types, an upload under videos/, a job making an H.264 MP4 (at most 720 high) of a generated WebM or MOV, its states, a
// broken file, the time limit (a stand-in ffmpeg), R2 (the stand-in S3) and the password. `node relay/test.mjs --video` runs
// only these (under a minute)
async function videoSteps() {
  const T = fs.mkdtempSync(path.join(os.tmpdir(), 'relay-video-')), U = path.join(T, 'scenes'), FFD = path.join(T, 'ff');
  fs.mkdirSync(path.join(U, 'one'), { recursive: true }); fs.mkdirSync(FFD);
  const gen = (name, args) => { execFileSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', ...args, path.join(T, name)]); return fs.readFileSync(path.join(T, name)); };
  const src = n => ['-f', 'lavfi', '-i', `testsrc2=size=${n}:rate=10:duration=1`, '-f', 'lavfi', '-i', 'sine=frequency=440:duration=1'];
  const WEBM = gen('big.webm', [...src('1280x960'), '-c:v', 'libvpx', '-b:v', '300k', '-c:a', 'libvorbis', '-shortest']);
  const MOV = gen('small.mov', [...src('320x240'), '-c:v', 'mpeg4', '-c:a', 'aac', '-shortest']);
  const probe = f => JSON.parse(execFileSync('ffprobe', ['-v', 'error', '-show_streams', '-show_format', '-of', 'json', f], { encoding: 'utf8' }));
  const send = (at, p, body, headers = {}) => new Promise(resolve => {
    const r = http.request({ host: '127.0.0.1', port: at, method: 'POST', path: p, headers: { ...(body ? { 'Content-Length': body.length } : {}), ...headers } }, res => {
      const parts = [];
      res.on('data', c => parts.push(c));
      res.on('end', () => { const buf = Buffer.concat(parts); resolve({ status: res.statusCode, headers: res.headers, buf, text: buf.toString(), json: () => JSON.parse(buf.toString()) }); });
    });
    r.on('error', err => resolve({ status: 'cut', err, json: () => ({}) }));
    if (body) r.write(body);
    r.end();
  });
  const vid = (at, p, body, q = '', headers = {}) => send(at, `/api/scenes/one/video?path=${encodeURIComponent(p)}${q}`, body, headers);
  const wait = async (at, id, ms = 30000, headers = {}) => {
    const seen = [];
    for (const end = Date.now() + ms; Date.now() < end; await sleep(40)) {
      const r = await req('GET', `/api/scenes/one/jobs/${id}`, { at, headers });
      if (r.status !== 200) return { seen, last: { state: 'http ' + r.status } };
      const j = r.json();
      if (!seen.includes(j.state)) seen.push(j.state);
      if (j.state === 'done' || j.state === 'failed') return { seen, last: j };
    }
    return { seen, last: { state: 'timeout' } };
  };
  const startFails = (args, env = {}) => new Promise(resolve => {
    const p = spawn(process.execPath, [path.join(HERE, 'server.mjs'), '--port', '0', '--host', '127.0.0.1', ...args], { stdio: ['ignore', 'pipe', 'inherit'], env: { ...process.env, RELAY_ARGS: '', COLLAB_TOKEN: '', COLLAB_SCENES: '', ...env } });
    procs.push(p);
    let out = '';
    p.stdout.on('data', d => { out += d; });
    p.on('exit', code => resolve({ code, out }));
    setTimeout(() => { p.kill(); resolve({ code: 'still running', out }); }, 5000);
  });
  const leftovers = d => fs.readdirSync(d, { recursive: true }).map(String).filter(n => /(^|[\\/])\.upload-/.test(n));
  try {
    await step('video: .mp4 .m4v .mov .mkv are kind video with their types (.webm stays audio); uploads take them anywhere a sound may go and under videos/; the relay says it can convert', async () => {
      const R = await start(['--scenes', U, '--quiet']);
      const up = (p, b) => send(R.port, `/api/scenes/one/file?path=${encodeURIComponent(p)}`, b);
      for (const p of ['videos/a.mp4', 'videos/b.m4v', 'videos/c.MOV', 'sounds/d.mkv', 'e.mp4', 'sounds/f.webm']) ok((await up(p, Buffer.from('x'))).status === 200, 'upload ' + p);
      ok((await up('textures/x.avi', Buffer.from('x'))).status === 400, 'an .avi is not a kind: refused');
      const files = (await req('GET', '/api/scenes/one', { at: R.port })).json().files, kind = p => (files.find(f => f.path === p) || {}).kind;
      ok(kind('videos/a.mp4') === 'video' && kind('videos/b.m4v') === 'video' && kind('videos/c.MOV') === 'video' && kind('sounds/d.mkv') === 'video' && kind('e.mp4') === 'video' && kind('sounds/f.webm') === 'audio', 'kinds: ' + files.map(f => f.path + ':' + f.kind).join(' '));
      const types = {};
      for (const p of ['videos/a.mp4', 'videos/b.m4v', 'videos/c.MOV', 'sounds/d.mkv']) types[p] = (await req('GET', '/scenes/one/' + p, { at: R.port })).headers['content-type'];
      ok(types['videos/a.mp4'] === 'video/mp4' && types['videos/b.m4v'] === 'video/x-m4v' && types['videos/c.MOV'] === 'video/quicktime' && types['sounds/d.mkv'] === 'video/x-matroska', 'types: ' + JSON.stringify(types));
      const sc = (await req('GET', '/api/scenes', { at: R.port })).json();
      ok(sc.video === true && sc.videoLimit === 1800, 'GET /api/scenes: video true, videoLimit 1800');
      R.kill();
      const N = await start(['--scenes', U, '--no-ffmpeg', '--quiet']);
      ok(!(await req('GET', '/api/scenes', { at: N.port })).json().video && (await vid(N.port, 'videos/x.mp4', MOV)).status === 501, 'no ffmpeg: no video key, the job 501');
      N.kill();
      fs.rmSync(path.join(U, 'one'), { recursive: true }); fs.mkdirSync(path.join(U, 'one'));
    });
    await step('video: a job makes an H.264 yuv420p MP4 with AAC, at most 720 high (never larger), +faststart, of a WebM and a MOV; queued/running/done with pct; the original under originals/; the watch told; from= a file in the scene', async () => {
      const R = await start(['--scenes', U]);
      const w = http.get({ host: '127.0.0.1', port: R.port, path: '/api/scenes/watch' });
      let events = '';
      w.on('response', r => r.on('data', d => { events += d; }));
      await sleep(300);
      const r1 = await vid(R.port, 'videos/big.mp4', WEBM, '&h=720');
      ok(r1.status === 202 && /^[0-9a-f]{10}$/.test(r1.json().job), '202 { job } (' + r1.status + ' ' + r1.text.slice(0, 100) + ')');
      const j1 = await wait(R.port, r1.json().job);
      ok(j1.last.state === 'done' && j1.last.pct === 100 && j1.last.path === 'videos/big.mp4' && j1.last.bytes > 1000 && j1.seen[j1.seen.length - 1] === 'done', 'done at 100 %: ' + JSON.stringify(j1));
      const out = path.join(U, 'one', 'videos', 'big.mp4'), pj = probe(out), v = pj.streams.find(s => s.codec_type === 'video'), a = pj.streams.find(s => s.codec_type === 'audio');
      ok(v.codec_name === 'h264' && v.pix_fmt === 'yuv420p' && v.height === 720 && v.width === 960 && a && a.codec_name === 'aac', `H.264 yuv420p ${v.width}x${v.height} with AAC`);
      const head = fs.readFileSync(out).subarray(0, 64 << 10), moov = head.indexOf('moov'), mdat = head.indexOf('mdat');
      ok(moov > 0 && (mdat < 0 || moov < mdat), '+faststart: moov before mdat');
      ok(fs.readFileSync(path.join(U, 'one', 'originals', 'videos', 'big.source')).equals(WEBM) && !leftovers(U).length, 'the original kept under originals/videos/, no temporary file left');
      await sleep(1300);
      ok(/event: scene\s+data: [^\n]*"path":"videos\/big\.mp4"[^\n]*"kind":"video"/.test(events) && /"path":"originals\/videos\/big\.source"/.test(events), 'the watch told the video and its original');
      ok((await vid(R.port, 'videos/big.mp4', WEBM)).status === 409, 'the path taken: 409');
      // a small one is never made larger; h defaults to 1080; orig= names the original
      const r2 = await vid(R.port, 'videos/small.mp4', MOV, '&orig=' + encodeURIComponent('originals/small.mov'));
      const j2 = await wait(R.port, r2.json().job), v2 = probe(path.join(U, 'one', 'videos', 'small.mp4')).streams.find(s => s.codec_type === 'video');
      ok(j2.last.state === 'done' && v2.height === 240 && v2.codec_name === 'h264' && fs.readFileSync(path.join(U, 'one', 'originals', 'small.mov')).equals(MOV), 'a 240 high MOV stays 240 (never larger), orig= kept it at originals/small.mov');
      // from= a file already in the scene, 1080 limit shrinks a 1280x960 one to 1080? (960 < 1080: stays)
      const r3 = await vid(R.port, 'videos/again.mp4', null, '&h=720&from=' + encodeURIComponent('originals/videos/big.source'));
      const j3 = await wait(R.port, r3.json().job);
      ok(j3.last.state === 'done' && fs.existsSync(path.join(U, 'one', 'videos', 'again.mp4')) && !fs.existsSync(path.join(U, 'one', 'originals', 'videos', 'again.source')), 'from=: converted from the scene\'s own file, nothing copied');
      // states: two jobs at once, the second waits queued
      const [qa, qb] = await Promise.all([vid(R.port, 'videos/q1.mp4', WEBM, '&h=720'), vid(R.port, 'videos/q2.mp4', WEBM, '&h=720')]);
      const first = await req('GET', `/api/scenes/one/jobs/${qb.json().job}`, { at: R.port });
      const [ja, jb] = await Promise.all([wait(R.port, qa.json().job), wait(R.port, qb.json().job)]);
      ok(ja.last.state === 'done' && jb.last.state === 'done' && (first.json().state === 'queued' || first.json().state === 'running' || jb.seen.includes('queued')), 'two at once: both done (the second queued or running first: ' + first.json().state + ')');
      // bad asks
      const bad = [await vid(R.port, 'videos/x.mov', MOV), await vid(R.port, 'videos/x.mp4', MOV, '&h=480'), await vid(R.port, 'videos/x.mp4', null, '&from=nothing.mp4'), await vid(R.port, 'videos/x.mp4', MOV, '&orig=sounds/x.src'),
        await send(R.port, '/api/scenes/nope/video?path=videos/x.mp4', MOV), await req('GET', '/api/scenes/one/jobs/0123456789', { at: R.port }), await req('GET', `/api/scenes/other/jobs/${r1.json().job}`, { at: R.port })];
      ok(bad.map(b => b.status).join() === '400,400,400,400,404,404,404', 'bad asks: not .mp4, h=480, from= missing, orig= outside originals/, no scene, unknown job, other scene\'s job: ' + bad.map(b => b.status).join());
      w.destroy();
      ok(!/token|QSECRET/.test(R.out) && /made videos\/big\.mp4/.test(R.out), 'said in the log without a path of the temporary files');
      R.kill();
    });
    await step('video: a second job whose upload is slow is not started before its body is in, and converts the whole file', async () => {
      const R = await start(['--scenes', U, '--quiet']);
      const first = await vid(R.port, 'videos/s1.mp4', WEBM, '&h=720');
      const slow = new Promise(resolve => {
        const r = http.request({ host: '127.0.0.1', port: R.port, method: 'POST', path: `/api/scenes/one/video?path=${encodeURIComponent('videos/s2.mp4')}&h=720`, headers: { 'Content-Length': WEBM.length } }, res => {
          const parts = []; res.on('data', c => parts.push(c)); res.on('end', () => resolve({ status: res.statusCode, json: () => JSON.parse(Buffer.concat(parts).toString()) }));
        });
        r.on('error', () => resolve({ status: 'cut', json: () => ({}) }));
        const cut = Math.floor(WEBM.length / 2);
        r.write(WEBM.subarray(0, cut));
        setTimeout(() => { r.write(WEBM.subarray(cut, cut + 1000)); }, 700);
        setTimeout(() => { r.end(WEBM.subarray(cut + 1000)); }, 1800);
      });
      const j1 = await wait(R.port, first.json().job);
      await sleep(300);
      ok(j1.last.state === 'done' && !fs.existsSync(path.join(U, 'one', 'videos', 's2.mp4')), 'the first done while the second body is still coming: nothing of the second made');
      const r2 = await slow;
      ok(r2.status === 202, 'the slow one accepted once whole (' + r2.status + ')');
      const j2 = await wait(R.port, r2.json().job);
      const v2 = probe(path.join(U, 'one', 'videos', 's2.mp4')), d = Number((v2.format || {}).duration);
      ok(j2.last.state === 'done' && d > 0.8 && fs.readFileSync(path.join(U, 'one', 'originals', 'videos', 's2.source')).equals(WEBM), 'it converted the full file (' + d + ' s)');
      R.kill();
    });
    await step('video: a broken file fails the job (422-style words, nothing written but the original)', async () => {
      const R = await start(['--scenes', U, '--quiet']);
      const r = await vid(R.port, 'videos/bad.mp4', crypto.randomBytes(5000));
      ok(r.status === 202, 'accepted (' + r.status + ')');
      const j = await wait(R.port, r.json().job);
      ok(j.last.state === 'failed' && /could not make an MP4/.test(j.last.error) && !/relay-|\.upload|\/tmp/.test(j.last.error) && !fs.existsSync(path.join(U, 'one', 'videos', 'bad.mp4')) && !leftovers(U).length, 'failed in our words, no MP4, no temp file: ' + JSON.stringify(j.last));
      R.kill();
    });
    await step('video: a stand-in ffmpeg: the time limit (--ffmpeg-video-limit, stopped, 1 s here), a failure with its words kept out, an empty output; readonly 403; --ffmpeg-video-limit 0 refused', async () => {
      const STAND = `#!${process.execPath}
const fs = require('fs'), path = require('path'), a = process.argv.slice(2), me = path.basename(process.argv[1]), dir = path.dirname(process.argv[1]);
if (a.includes('-version')) { console.log('ffmpeg version 0-stand-in'); process.exit(0); }
if (a.includes('-encoders')) { console.log(' V....D libx264 H.264\\n A....D aac AAC'); process.exit(0); }
fs.writeFileSync(path.join(dir, me + '-' + process.pid + '.json'), JSON.stringify({ args: a, pid: process.pid }));
if (me === 'vhang') setInterval(() => {}, 1000);
else if (me === 'vfail') { process.stderr.write('[in#0] Error opening input ' + a[a.indexOf('-i') + 1] + '?token=QSECRETQ: Invalid data\\n'); process.exit(1); }
else process.exit(0);
`;
      for (const me of ['vhang', 'vfail', 'vempty']) { fs.writeFileSync(path.join(FFD, me), STAND); fs.chmodSync(path.join(FFD, me), 0o755); }
      const H = await start(['--scenes', U, '--ffmpeg', path.join(FFD, 'vhang'), '--ffmpeg-video-limit', '1', '--quiet']);
      ok((await req('GET', '/api/scenes', { at: H.port })).json().videoLimit === 1, 'videoLimit in /api/scenes');
      const t0 = Date.now(), r = await vid(H.port, 'videos/h.mp4', Buffer.from('xx'));
      const j = await wait(H.port, r.json().job, 10000), took = Date.now() - t0;
      const notes = fs.readdirSync(FFD).filter(n => n.startsWith('vhang-')).map(n => JSON.parse(fs.readFileSync(path.join(FFD, n), 'utf8')));
      const alive = notes.filter(n => { try { process.kill(n.pid, 0); return true; } catch { return false; } });
      ok(j.last.state === 'failed' && /more than 1 s/.test(j.last.error) && took >= 1000 && took < 5000 && notes.length === 1 && !alive.length && !fs.existsSync(path.join(U, 'one', 'videos', 'h.mp4')) && !leftovers(U).length, `past the limit: failed, ffmpeg stopped (${took} ms)`);
      const args = notes[0].args;
      ok(args.includes('libx264') && args.includes('yuv420p') && args.includes('+faststart') && args.includes('-crf') && args[args.indexOf('-b:a') + 1] === '128k' && args.some(x => /min\(ih\\?,1080\)/.test(x)) && args.includes('-protocol_whitelist'), 'the arguments: libx264, yuv420p, faststart, crf, 128k, a height of at most 1080 by default, only files');
      H.kill();
      const F = await start(['--scenes', U, '--ffmpeg', path.join(FFD, 'vfail')]);
      const f = await wait(F.port, (await vid(F.port, 'videos/f.mp4', Buffer.from('xx'), '&h=720')).json().job);
      await sleep(100);
      ok(f.last.state === 'failed' && /no MP4 for videos\/f\.mp4 \(ffmpeg exit 1/.test(F.out) && !F.out.includes('QSECRETQ'), 'ffmpeg exit 1: failed, logged shortly without the query');
      ok(!JSON.stringify(f.last).includes('QSECRETQ'), 'its words never sent');
      F.kill();
      const E = await start(['--scenes', U, '--ffmpeg', path.join(FFD, 'vempty'), '--quiet']);
      const e = await wait(E.port, (await vid(E.port, 'videos/e.mp4', Buffer.from('xx'))).json().job);
      ok(e.last.state === 'failed' && /made nothing/.test(e.last.error), 'an empty MP4: failed');
      E.kill();
      const RO = await start(['--scenes', U, '--scenes-readonly', '--quiet']);
      ok((await vid(RO.port, 'videos/r.mp4', MOV)).status === 403, '--scenes-readonly: 403');
      RO.kill();
      const X = await startFails(['--scenes', U, '--ffmpeg-video-limit', '0']);
      ok(/--ffmpeg-video-limit takes/.test(X.out), '--ffmpeg-video-limit 0 refused');
    });
    await step('video: the password (401 without, Bearer and ?token= for a job and its status); jobs of a relay restarted are unknown (404)', async () => {
      const PASS = 'videopass' + crypto.randomBytes(4).toString('hex');
      const R = await start(['--scenes', U, '--quiet'], { COLLAB_TOKEN: PASS });
      ok((await vid(R.port, 'videos/p.mp4', MOV)).status === 401, 'no password: 401');
      const r = await vid(R.port, 'videos/p.mp4', MOV, '&h=720&token=' + PASS);
      ok(r.status === 202, '?token=: 202');
      const H = { Authorization: 'Bearer ' + PASS };
      ok((await req('GET', `/api/scenes/one/jobs/${r.json().job}`, { at: R.port })).status === 401, 'the status without it: 401');
      const j = await wait(R.port, r.json().job, 30000, H);
      ok(j.last.state === 'done', 'Bearer status: done');
      ok(!R.out.includes(PASS), 'the password in no log line');
      R.kill();
      const R2 = await start(['--scenes', U, '--quiet'], { COLLAB_TOKEN: PASS });
      ok((await req('GET', `/api/scenes/one/jobs/${r.json().job}`, { at: R2.port, headers: H })).status === 404, 'after a restart: 404');
      R2.kill();
    });
    await step('video: in R2 (--scenes r2, against the stand-in S3): the body\'s original and the MP4 in the bucket (video/mp4), from= a file in the bucket, the original\'s path taken', async () => {
      const { startFake } = await import('./s3fake.mjs');
      const KEY = 'RELAYTESTKEYID', SECRET = 'relay-test-secret-' + crypto.randomBytes(6).toString('hex');
      const S3 = await startFake({ bucket: 'scenes', keys: { [KEY]: SECRET } });
      try {
        S3.put('studio/one/a.glb', 'x', { type: 'model/gltf-binary' });
        const R = await start(['--scenes', 'r2', '--quiet'], { R2_ENDPOINT: S3.url, R2_ACCESS_KEY_ID: KEY, R2_SECRET_ACCESS_KEY: SECRET, R2_BUCKET: 'scenes', R2_PREFIX: 'studio', R2_POLL: '1', R2_ACCOUNT_ID: '', R2_JURISDICTION: '', R2_LINK_TTL: '' });
        ok((await req('GET', '/api/scenes', { at: R.port })).json().video === true, 'R2: video true');
        const r = await vid(R.port, 'videos/big.mp4', WEBM, '&h=720');
        ok(r.status === 202, 'R2: 202 (' + r.status + ' ' + r.text.slice(0, 100) + ')');
        const j = await wait(R.port, r.json().job);
        const o = S3.objects.get('studio/one/videos/big.mp4'), og = S3.objects.get('studio/one/originals/videos/big.source');
        ok(j.last.state === 'done' && o && o.type === 'video/mp4' && og && Buffer.from(og.body).equals(WEBM), 'done: the MP4 (video/mp4) and the original in the bucket: ' + JSON.stringify(j.last));
        fs.writeFileSync(path.join(T, 'r2.mp4'), o.body);
        const v = probe(path.join(T, 'r2.mp4')).streams.find(s => s.codec_type === 'video');
        ok(v.codec_name === 'h264' && v.height === 720, 'H.264, 720 high');
        const r2 = await vid(R.port, 'videos/from.mp4', null, '&h=720&from=originals/videos/big.source');
        const j2 = await wait(R.port, r2.json().job);
        ok(j2.last.state === 'done' && S3.objects.has('studio/one/videos/from.mp4'), 'from= a file in the bucket: done');
        ok((await vid(R.port, 'videos/other.mp4', WEBM, '&orig=originals/videos/big.source')).status === 409 && (await vid(R.port, 'videos/big.mp4', WEBM)).status === 409 && (await vid(R.port, 'videos/z.mp4', null, '&from=nothing.mp4')).status === 400, 'the original\'s path taken, the video\'s taken, from= missing: 409 409 400');
        ok(!R.out.includes(SECRET) && !S3.keys().some(k => /\.tmp$|\.upload/.test(k)), 'no secret in the log, nothing temporary in the bucket');
        R.kill();
      } finally { await S3.close(); }
    });
  } finally { fs.rmSync(T, { recursive: true, force: true }); }
}

// ---- shared networks (--nets; relay/nets.mjs, packages/ppicell/src/SPEC.md "Stage 3"): the cell story's own networks,
// shared on purpose, in a folder and in R2 (against the stand-in S3). `node relay/test.mjs --nets` runs only these (seconds)
async function netsSteps() {
  const PASS = 'netspass' + crypto.randomBytes(4).toString('hex');
  const T = fs.mkdtempSync(path.join(os.tmpdir(), 'relay-nets-')), SC = path.join(T, 'scenes'), ND = path.join(T, 'own');
  fs.mkdirSync(path.join(SC, 'one'), { recursive: true }); fs.writeFileSync(path.join(SC, 'one', 'a.glb'), 'x');
  const mk = (o = {}) => ({ v: 1, name: 'example.txt (QNAMEQ)', prot: ['GRB2', 'SOS1', 'QPROTQ', 'EGFR'], kinds: ['binary', 'literature'], a: [0, 0, 2], b: [1, 3, 3], k: [1, 3, 2], ...o });
  const rq = (at, method, p, body, headers = {}) => new Promise(resolve => {
    const buf = body === undefined ? null : Buffer.isBuffer(body) ? body : Buffer.from(typeof body === 'string' ? body : JSON.stringify(body));
    const r = http.request({ host: '127.0.0.1', port: at, method, path: p, headers: { ...(buf ? { 'Content-Length': buf.length } : {}), ...headers } }, res => {
      const parts = [];
      res.on('data', c => parts.push(c));
      res.on('end', () => { const b = Buffer.concat(parts); resolve({ status: res.statusCode, headers: res.headers, buf: b, text: b.toString(), json: () => JSON.parse(b.toString()) }); });
    });
    r.on('error', err => resolve({ status: 'cut', err, json: () => ({}) }));
    if (buf) for (let i = 0; i < buf.length; i += 65536) r.write(buf.subarray(i, i + 65536));
    r.end();
  });
  const tree = d => { try { return fs.readdirSync(d, { recursive: true }).map(String).sort(); } catch { return []; } };
  const J = { 'Content-Type': 'application/json' };
  // the same checks against any relay that keeps shared networks: A its port, H the headers for its password
  async function run(label, A, H, where) {
    const post = (b, h = H) => rq(A, 'POST', '/api/nets', b, { ...J, ...h });
    ok((await rq(A, 'GET', '/api/ping', undefined, H)).json().nets === true, label + ': /api/ping says nets: true');
    const l0 = (await rq(A, 'GET', '/api/nets', undefined, H)).json();
    ok(Array.isArray(l0.nets) && l0.nets.length === 0 && l0.max.bytes === 12 << 20 && l0.max.nets === 500, label + ': an empty list, with the limits');
    const p1 = await post(mk()), id1 = p1.json().id;
    ok(p1.status === 201 && /^[a-z2-7]{12}$/.test(id1), label + ': POST keeps it: 201 and an id of 12 letters and digits (' + id1 + ')');
    const again = await post(mk());
    ok(again.status === 200 && again.json().id === id1 && again.json().again === true, label + ': the same network again: the same id, 200 again, not written twice');
    // (the same content with its fields in another order and an unknown field: the same network, the same id)
    const reord = await post({ k: [1, 3, 2], extra: 'x', b: [1, 3, 3], a: [0, 0, 2], kinds: ['binary', 'literature'], prot: ['GRB2', 'SOS1', 'QPROTQ', 'EGFR'], name: 'example.txt (QNAMEQ)', v: 1 });
    ok(reord.json().id === id1, label + ': its fields in another order, an unknown one dropped: the same id');
    await sleep(5);
    const p2 = await post(mk({ name: 'scores', s: [0.5, null, 2] })), id2 = p2.json().id;
    ok(p2.status === 201 && id2 !== id1, label + ': another network (scores): another id');
    const list = (await rq(A, 'GET', '/api/nets', undefined, H)).json().nets;
    ok(list.length === 2 && list[0].id === id2 && list[1].id === id1 && list[1].name === 'example.txt (QNAMEQ)' && list[1].n === 4 && list[1].e === 3 && list[0].score === true && list[1].gz > 0 && list[1].bytes > 0,
      label + ': the list, newest first, by name and size (proteins, links), with the bytes kept');
    const g = await rq(A, 'GET', '/api/nets/' + id1, undefined, H), gz = await rq(A, 'GET', '/api/nets/' + id1, undefined, { ...H, 'Accept-Encoding': 'gzip' });
    const d = g.json();
    ok(g.status === 200 && /json/.test(g.headers['content-type']) && !g.headers['content-encoding'] && d.v === 1 && d.prot.join() === 'GRB2,SOS1,QPROTQ,EGFR' && d.k.join() === '1,3,2' && d.s === undefined && d.extra === undefined,
      label + ': GET one: the network as kept (no extra field)');
    ok(gz.headers['content-encoding'] === 'gzip' && JSON.parse(zlib.gunzipSync(gz.buf)).name === d.name && gz.buf.length < g.buf.length + 40, label + ': gzipped for an asker that takes it');
    ok(where().some(f => f.endsWith('net.json.gz')) && where().some(f => f.endsWith('meta.json')), label + ': kept as <id>/net.json.gz and <id>/meta.json (' + where().join(' ') + ')');
    const bads = [['{', 'not JSON'], [{ v: 2 }, 'v'], [mk({ name: '' }), 'name'], [mk({ name: 'a\u0007b' }), 'control'], [mk({ prot: [] }), 'prot'], [mk({ kinds: Array(8).fill('x') }), 'kinds'],
      [mk({ a: [0, 0] }), 'as long'], [mk({ b: [1, 3, 9] }), 'numbers into prot'], [mk({ k: [1, 3, 4] }), 'kind bits'], [mk({ k: [1, 3, 1.5] }), 'kind bits'], [mk({ s: [1, 'x', 2] }), 'score'], [mk({ s: [1, 2] }), 'score']];
    const answers = [];
    for (const [b] of bads) answers.push(await post(b));
    ok(answers.every((r, i) => r.status === 400 && typeof r.json().error === 'string' && (bads[i][1] === 'not JSON' || bads[i][1] === 'v' || r.json().error.includes(bads[i][1]) || bads[i][1] === 'as long' && /all as long/.test(r.json().error))),
      label + ': a bad body refused 400 in words: ' + answers.map(r => r.status).join(' '));
    const before = where();
    const big = await rq(A, 'POST', '/api/nets', Buffer.alloc((12 << 20) + 1024, 97), { ...H, ...J });
    ok((big.status === 413 || big.status === 'cut') && where().join() === before.join(), label + ': a body over 12 MB: ' + big.status + ', nothing kept');
    ok((await rq(A, 'GET', '/api/nets/aaaaaaaaaaaa', undefined, H)).status === 404 && (await rq(A, 'GET', '/api/nets/..%2Fx', undefined, H)).status === 404 && (await rq(A, 'GET', '/api/nets/' + id1 + '/x', undefined, H)).status === 404,
      label + ': no such network, a path out: 404');
    ok((await rq(A, 'PUT', '/api/nets', '{}', H)).status === 405 && (await rq(A, 'GET', `/api/nets/${id1}/delete`, undefined, H)).status === 405 && (await rq(A, 'POST', `/api/nets/${id1}`, '{}', H)).status === 405, label + ': other methods: 405');
    const del = await rq(A, 'POST', `/api/nets/${id1}/delete`, undefined, H);
    ok(del.status === 200 && (await rq(A, 'GET', '/api/nets/' + id1, undefined, H)).status === 404 && (await rq(A, 'GET', '/api/nets', undefined, H)).json().nets.map(x => x.id).join() === id2 &&
      (await rq(A, 'POST', `/api/nets/${id1}/delete`, undefined, H)).status === 404, label + ': remove: gone from the list and the store; again: 404');
    ok((await post(mk())).status === 201, label + ': put again after its removal: 201');
    return [id1, id2];
  }
  try {
    await step('nets: off without scenes or --nets; --no-nets turns them off; --public without a password: off, said at the start', async () => {
      const O = await start(['--quiet']), N = await start(['--scenes', SC, '--no-nets', '--quiet']);
      ok((await rq(O.port, 'GET', '/api/ping')).json().nets === undefined && (await rq(O.port, 'GET', '/api/nets')).status === 404 && /keeps no shared networks/.test((await rq(O.port, 'POST', '/api/nets', mk(), J)).json().error), 'a relay without scenes: no nets field, 404 on GET and POST');
      ok((await rq(N.port, 'GET', '/api/ping')).json().nets === undefined && (await rq(N.port, 'POST', '/api/nets', mk(), J)).status === 404 && !fs.existsSync(path.join(SC, '.nets')), '--no-nets with --scenes: off, nothing made');
      const PP = await start(['--public', '--nets', ND, '--quiet', '--allow-no-origin']);
      ok((await rq(PP.port, 'GET', '/api/ping')).json().nets === undefined && (await rq(PP.port, 'POST', '/api/nets', mk(), J)).status === 404 && /--public without a password keeps no shared networks/.test(PP.out), '--public without a password: off, said at the start');
      O.kill(); N.kill(); PP.kill();
    });
    await step('nets: with --scenes <dir> (kept in .nets/): put, the same again, list, get, bad bodies, the size limit, remove; the scenes\' listing never shows .nets', async () => {
      const S = await start(['--scenes', SC]);
      for (let i = 0; i < 100 && !/Shared networks .* kept in/.test(S.out); i++) await sleep(30);
      ok(/Shared networks .* kept in .*\.nets/.test(S.out), 'the start line says where');
      await run('--scenes', S.port, {}, () => tree(path.join(SC, '.nets')));
      const sc = await rq(S.port, 'GET', '/api/scenes'), w = await rq(S.port, 'GET', '/api/scenes/.nets');
      ok(sc.json().scenes.map(x => x.name).join() === 'one' && w.status === 404 && !S.out.includes('QNAMEQ') && !S.out.includes('QPROTQ') && /net [a-z2-7]{12} \d+/.test(S.out), 'the scenes\' listing leaves .nets out; the log has `net <id> <bytes>`, never a name or a protein');
      S.kill();
    });
    await step('nets: --nets <dir> without scenes; the password (401, Bearer, ?token=); survives a restart', async () => {
      const N = await start(['--nets', ND, '--quiet'], { COLLAB_TOKEN: PASS });
      const H = { Authorization: 'Bearer ' + PASS };
      ok((await rq(N.port, 'GET', '/api/nets')).status === 401 && (await rq(N.port, 'POST', '/api/nets', mk(), J)).status === 401 && (await rq(N.port, 'GET', '/api/nets/aaaaaaaaaaaa')).status === 401 && (await rq(N.port, 'POST', '/api/nets', mk(), { ...J, Authorization: 'Bearer wrong' })).status === 401, 'no password or a wrong one: 401 everywhere');
      const ids = await run('--nets', N.port, H, () => tree(ND));
      ok((await rq(N.port, 'GET', '/api/nets?token=' + PASS)).json().nets.length === 2 && (await rq(N.port, 'OPTIONS', '/api/nets', undefined, { Origin: 'https://x.github.io', 'Access-Control-Request-Method': 'POST', 'Access-Control-Request-Headers': 'authorization, content-type' })).status === 204, '?token= works; CORS preflight');
      ok(!N.out.includes(PASS), 'no password in the log');
      N.kill();
      const R = await start(['--nets', ND, '--quiet'], { COLLAB_TOKEN: PASS });
      ok((await rq(R.port, 'GET', '/api/nets', undefined, H)).json().nets.some(x => x.id === ids[1]), 'kept across a restart');
      R.kill();
    });
    await step('nets: 507 past 500, 429 per address only under --public', async () => {
      const L = path.join(T, 'full');
      fs.mkdirSync(L);
      for (let i = 0; i < 500; i++) { const id = i.toString(32).padStart(12, '0').split('').map(c => 'abcdefghijklmnopqrstuvwxyz234567'[parseInt(c, 32)]).join(''); fs.mkdirSync(path.join(L, id)); fs.writeFileSync(path.join(L, id, 'meta.json'), JSON.stringify({ v: 1, id, name: 'n' + i, n: 1, e: 1, kinds: 1, score: false, bytes: 1, gz: 1, at: i })); }
      const F = await start(['--nets', L, '--quiet']);
      const n0 = (await rq(F.port, 'GET', '/api/nets')).json().nets.length, r = await rq(F.port, 'POST', '/api/nets', mk(), J);
      ok(n0 === 500 && r.status === 507 && /500/.test(r.json().error || ''), '500 kept: the next is refused 507 (' + n0 + ', ' + r.status + ')');
      F.kill();
      const P = await start(['--public', '--allow-no-origin', '--nets', path.join(T, 'pub'), '--quiet'], { COLLAB_TOKEN: PASS });
      const H = { Authorization: 'Bearer ' + PASS, ...J };
      let n201 = 0, n429 = 0, retry = '';
      for (let i = 0; i < 64; i++) { const x = await rq(P.port, 'POST', '/api/nets', mk({ name: 'n' + i }), H); if (x.status === 201) n201++; else if (x.status === 429) { n429++; retry = x.headers['retry-after']; } }
      ok(n201 >= 60 && n201 <= 62 && n429 >= 2 && +retry >= 1, '--public: a burst of 60 networks a minute from one address, then 429 with Retry-After (' + n201 + ' kept, ' + n429 + ' refused)');
      P.kill();
    });
    await step('nets (v209): a refused try counts against the rate, the same network again does not; the store\'s byte cap holds against a burst', async () => {
      const P = await start(['--public', '--allow-no-origin', '--nets', path.join(T, 'pub2'), '--quiet'], { COLLAB_TOKEN: PASS });
      const H = { Authorization: 'Bearer ' + PASS, ...J };
      let same = 0;
      for (let i = 0; i < 70; i++) { const x = await rq(P.port, 'POST', '/api/nets', mk(), H); if (x.status === 200 || x.status === 201) same++; }
      let bad = 0;
      for (let i = 0; i < 64; i++) { const x = await rq(P.port, 'POST', '/api/nets', '{', H); if (x.status === 400) bad++; }
      const after = await rq(P.port, 'POST', '/api/nets', mk({ name: 'after' }), H);
      ok(same === 70 && bad >= 58 && bad <= 61 && after.status === 429, `the same network 70 times: all answered (${same}); bad bodies use the rate up (${bad} answered 400), then a good one: ${after.status}`);
      P.kill();
      const C = path.join(T, 'cap'), F = await start(['--nets', C, '--nets-max', '0.002', '--quiet']);   // about 2 kB
      const one = (await rq(F.port, 'POST', '/api/nets', mk({ name: 'size' }), J)).json().id, gz = (await rq(F.port, 'GET', '/api/nets', undefined, {})).json().nets[0].gz;
      const burst = await Promise.all(Array.from({ length: 20 }, (_, i) => rq(F.port, 'POST', '/api/nets', mk({ name: 'burst ' + i }), J)));
      const list = (await rq(F.port, 'GET', '/api/nets')).json(), used = list.nets.reduce((t, m) => t + m.gz, 0);
      const full = burst.filter(x => x.status === 507);
      ok(one && used <= list.max.store && list.max.store === Math.floor(0.002 * (1 << 20)) && full.length >= 1 && /full/.test(full[0].json().error || '') && burst.filter(x => x.status === 201).length + 1 === list.nets.length,
        `--nets-max: a burst of 20 against a ${list.max.store}-byte store: ${list.nets.length} kept (${used} bytes, each about ${gz}), ${full.length} refused 507 "${(full[0] && full[0].json().error || '').slice(0, 60)}"`);
      ok(!tree(C).some(f => /^\.(tmp|del)-/.test(f)), 'no half-written or half-removed folder left');
      await rq(F.port, 'POST', `/api/nets/${one}/delete`, undefined, J);
      ok((await rq(F.port, 'POST', '/api/nets', mk({ name: 'room again' }), J)).status === 201 && !tree(C).some(f => /^\.(tmp|del)-/.test(f)), 'one removed: room for another; the removal left nothing aside');
      F.kill();
    });
    await step('nets: in R2 (--scenes r2: under <prefix>.nets/; the stand-in S3): put, list, get, remove; the scenes\' listing leaves them out, also against its limit', async () => {
      const { startFake } = await import('./s3fake.mjs');
      const KEY = 'RELAYTESTKEYID', SECRET = 'relay-test-secret-' + crypto.randomBytes(6).toString('hex');
      const S3 = await startFake({ bucket: 'scenes', keys: { [KEY]: SECRET } });
      try {
        for (const n of ['alpha', 'beta', 'gamma']) S3.put(`studio/${n}/a.glb`, 'x', { type: 'model/gltf-binary' });
        const RR = await start(['--scenes', 'r2', '--quiet'], { R2_ENDPOINT: S3.url, R2_ACCESS_KEY_ID: KEY, R2_SECRET_ACCESS_KEY: SECRET, R2_BUCKET: 'scenes', R2_PREFIX: 'studio', R2_POLL: '1', R2_LIST_LIMIT: '3', R2_ACCOUNT_ID: '', R2_JURISDICTION: '', R2_LINK_TTL: '' });
        const where = () => S3.keys().filter(k => k.startsWith('studio/.nets/')).map(k => k.slice('studio/.nets/'.length)).sort();
        await run('R2', RR.port, {}, where);
        for (let i = 0; i < 6; i++) await rq(RR.port, 'POST', '/api/nets', mk({ name: 'r' + i }), J);
        await rq(RR.port, 'POST', '/api/notes', { v: 1, at: 1, dur: 1, kind: 'page', audio: null, shots: [] }, J);
        const sc = (await rq(RR.port, 'GET', '/api/scenes')).json();
        ok(where().length >= 16 && sc.scenes.map(x => x.name).join() === 'alpha,beta,gamma' && !/holds more than/.test(RR.out) && !RR.out.includes(SECRET) && !RR.out.includes('QNAMEQ'),
          'networks (and a note) in the bucket, all 3 scenes still listed with a limit of 3; no secret or name in the log (' + sc.scenes.map(x => x.name).join() + ')');
        RR.kill();
      } finally { await S3.close(); }
    });
  } finally { fs.rmSync(T, { recursive: true, force: true }); }
}

// ---- the headset bench (--bench; tools/bench/SPEC.md 4, relay/bench.mjs): jobs posted, handed by long poll to a page whose
// session and id fit, progress, results, pictures, the adb helper's lines and screenshots, cancels, expiry, limits, a
// restart keeping the jobs, and a log that never says a step, a result or the password. `node relay/test.mjs --bench`
// runs only these
async function benchSteps() {
  const PASS = 'benchpass' + crypto.randomBytes(4).toString('hex');
  const T = fs.mkdtempSync(path.join(os.tmpdir(), 'relay-bench-'));
  const H = { Authorization: 'Bearer ' + PASS };
  const rq = (at, method, p, body, headers = H) => new Promise(resolve => {
    const buf = body === undefined ? null : Buffer.isBuffer(body) ? body : Buffer.from(typeof body === 'string' ? body : JSON.stringify(body));
    const r = http.request({ host: '127.0.0.1', port: at, method, path: p, headers: { ...(buf ? { 'Content-Length': buf.length, 'Content-Type': Buffer.isBuffer(body) ? 'image/jpeg' : 'application/json' } : {}), ...headers } }, res => {
      const parts = [];
      res.on('data', c => parts.push(c));
      res.on('end', () => { const b = Buffer.concat(parts); resolve({ status: res.statusCode, headers: res.headers, buf: b, text: b.toString(), json: () => JSON.parse(b.toString()) }); });
    });
    r.on('error', err => resolve({ status: 'cut', err, json: () => ({}) }));
    if (buf) for (let i = 0; i < buf.length; i += 65536) r.write(buf.subarray(i, i + 65536));
    r.end();
  });
  const HS1 = 'abcd1234', HS2 = 'wxyz9876', SECRETSTEP = 'QSTEPQ', SECRETCODE = 'QCODEQ';
  try {
    await step('bench: refused at start without a password off loopback, and with --no-notes', async () => {
      const a = spawnSync(process.execPath, [path.join(HERE, 'server.mjs'), '--port', '0', '--host', '0.0.0.0', '--bench'], { encoding: 'utf8', timeout: 10000, env: { ...process.env, RELAY_ARGS: '', COLLAB_TOKEN: '' } });
      ok(a.status === 1 && /--bench needs the relay's password/.test(a.stdout), 'no password, not on loopback: refused (' + a.status + ')');
      const b = spawnSync(process.execPath, [path.join(HERE, 'server.mjs'), '--port', '0', '--host', '127.0.0.1', '--bench', '--no-notes'], { encoding: 'utf8', timeout: 10000, env: { ...process.env, RELAY_ARGS: '', COLLAB_TOKEN: '' } });
      ok(b.status === 1 && /cannot go with --no-notes/.test(b.stdout), '--bench with --no-notes: refused');
      const c = spawnSync(process.execPath, [path.join(HERE, 'server.mjs'), '--port', '0', '--host', '127.0.0.1', '--bench', '--proxy', '1'], { encoding: 'utf8', timeout: 10000, env: { ...process.env, RELAY_ARGS: '', COLLAB_TOKEN: '' } });
      ok(c.status === 1 && /behind a reverse proxy/.test(c.stdout), 'no password, loopback behind --proxy: refused (' + c.status + ')');
      const d = spawnSync(process.execPath, [path.join(HERE, 'server.mjs'), '--port', '0', '--host', '127.0.0.1', '--bench-scripts', '--token', PASS], { encoding: 'utf8', timeout: 10000, env: { ...process.env, RELAY_ARGS: '', COLLAB_TOKEN: '' } });
      ok(d.status === 1 && /--bench-scripts is a part of the headset bench: give --bench/.test(d.stdout), '--bench-scripts without --bench: refused (' + d.status + ')');
      const e = spawnSync(process.execPath, [path.join(HERE, 'server.mjs'), '--port', '0', '--host', '127.0.0.1', '--bench', '--bench-scripts'], { encoding: 'utf8', timeout: 10000, env: { ...process.env, RELAY_ARGS: '', COLLAB_TOKEN: '' } });
      ok(e.status === 1 && /--bench-scripts needs the relay's password .*on a loopback address too/.test(e.stdout), '--bench-scripts without a password, on loopback: refused (' + e.status + ')');
    });
    await step('bench: with no password (loopback only) a page of another origin is refused', async () => {
      const RO = await start(['--static', REPO, '--bench'], { COLLAB_TOKEN: '' });
      const o = await rq(RO.port, 'GET', '/api/bench', undefined, { Origin: 'https://elsewhere.example' });
      const p = await rq(RO.port, 'POST', '/api/bench/jobs', '{"steps":[{"cmd":"report"}]}', { Origin: 'https://elsewhere.example', 'Content-Type': 'text/plain' });
      ok(o.status === 403 && p.status === 403 && !o.headers['access-control-allow-origin']?.includes('elsewhere'), 'another origin: 403 for a read and a text/plain post (' + o.status + ', ' + p.status + ')');
      ok((await rq(RO.port, 'GET', '/api/bench', undefined, { Origin: 'http://127.0.0.1:' + RO.port })).status === 200 && (await rq(RO.port, 'GET', '/api/bench', undefined, {})).status === 200, 'its own page and a client with no Origin: 200');
      RO.kill();
    });
    await step('bench: the store\'s pruning chooses the oldest ended jobs, never a queued or running one', async () => {
      const B = await import('./bench.mjs'), now = Date.now(), day = 86400000;
      const L = [{ id: 'a', state: 'done', at: now - 20 * day, ended: now - 20 * day }, { id: 'b', state: 'queued', at: now - 30 * day }, { id: 'c', state: 'failed', at: now - day, ended: now - day, pics: [{ n: 1, bytes: B.MAX_BYTES - 10 }] }, { id: 'd', state: 'running', at: now - 40 * day }, { id: 'e', state: 'cancelled', at: now, ended: now }];
      ok(B.prune(L, now).ids.join() === 'a', 'past a fortnight: the old ended job only (' + B.prune(L, now).ids + ')');
      ok(B.prune(L, now, 0, 100).ids.join() === 'a,c', 'past the bytes: the oldest ended next');
      ok(B.prune(L, now, 0, 100, 'c').ids.join() === 'a,e', 'a picture\'s own job is kept');
      const full = Array.from({ length: B.MAX_JOBS }, (_, i) => ({ id: 'j' + String(i).padStart(4, '0'), state: i % 2 ? 'done' : 'running', at: now - i, ended: now - i }));
      const r = B.prune(full, now, 1);
      ok(r.ids.length === 1 && r.ids[0] === 'j0999' && r.n === B.MAX_JOBS - 1, 'a full store: the oldest ended makes room for one');
    });
    await step('bench: 404 without --bench; ping says bench only with it', async () => {
      const r = await rq(port, 'GET', '/api/bench', undefined, {});
      ok(r.status === 404 && r.json().error === 'this relay has no bench', 'GET /api/bench on a relay without --bench: 404 this relay has no bench');
      ok(!(await rq(port, 'GET', '/api/ping', undefined, {})).json().bench, 'its ping says no bench');
    });
    const RB = await start(['--static', REPO, '--bench', '--token', PASS, '--notes', T]);
    const B = RB.port;
    await step('bench: the password; ping; an empty list', async () => {
      ok((await rq(B, 'GET', '/api/bench', undefined, {})).status === 401 && (await rq(B, 'POST', '/api/bench/jobs', { steps: [{ cmd: 'report' }] }, {})).status === 401, 'without the password: 401');
      ok((await rq(B, 'GET', '/api/ping')).json().bench === true, 'ping says bench: true');
      const s = (await rq(B, 'GET', '/api/bench')).json();
      ok(Array.isArray(s.headsets) && !s.headsets.length && s.queued === 0 && s.running === 0 && s.scripts === false, 'GET /api/bench: no headsets, nothing queued, scripts false');
      ok((await rq(B, 'GET', '/api/ping')).json().benchScripts === false, 'ping says benchScripts: false without --bench-scripts');
      const sx = await rq(B, 'POST', '/api/bench/jobs', { need: 'page', steps: [{ cmd: 'script', code: 'return { x: "' + SECRETCODE + '" };' }] });
      ok(sx.status === 403 && /runs no scripts.*--bench-scripts/.test(sx.json().error), 'a script step without --bench-scripts: 403 with a plain reason (' + sx.status + ' ' + sx.text.slice(0, 120) + ')');
    });
    let jXr, jHs2, jPage;
    await step('bench: jobs posted and checked; next hands each only to a fitting session and headset', async () => {
      const bad = async (b, re, what) => { const r = await rq(B, 'POST', '/api/bench/jobs', b); ok(r.status === 400 && re.test(r.json().error), what + ' (' + r.status + ' ' + r.text.slice(0, 100) + ')'); };
      await bad({ steps: [] }, /^steps/, 'no steps: 400');
      await bad({ steps: [{ cmd: 'eval', code: 'x' }] }, /steps\[0\]\.cmd/, 'an unknown command: 400 naming it');
      await bad({ steps: [{ cmd: 'probe', name: 'picks', code: '1+1' }] }, /steps\[0\]\.code: not a field of probe/, 'a field a command does not take: 400');
      await bad({ steps: [{ cmd: 'report' }], script: 'x' }, /^script: not a field/, 'an unknown job field: 400');
      await bad({ steps: [{ cmd: 'report' }], page: [] }, /^page: not a field/, 'a plan\'s page part posted as is: 400');
      await bad({ steps: [{ cmd: 'probe', name: '../x' }] }, /steps\[0\]\.name/, 'a probe\'s name with a path: 400');
      // (v241) the studio's editing step: an unknown action, a stretch too short, a field it does not take
      await bad({ steps: [{ cmd: 'edit', do: 'fly' }] }, /steps\[0\]\.do: on, off, undo/, 'an edit step with an unknown do: 400 naming the actions');
      await bad({ steps: [{ cmd: 'edit', do: 'move', sec: 1 }] }, /steps\[0\]\.sec: 2 to 600/, 'an edit step of 1 s: 400');
      await bad({ steps: [{ cmd: 'edit', do: 'move', path: [] }] }, /steps\[0\]\.path: not a field of edit/, 'a rays field on an edit step: 400');
      await bad({ hs: 'NOPE', steps: [{ cmd: 'report' }] }, /^hs/, 'a bad headset id: 400');
      await bad({ steps: Array.from({ length: 201 }, () => ({ cmd: 'report' })) }, /^steps/, '201 steps: 400');
      const big = await rq(B, 'POST', '/api/bench/jobs', { steps: [{ cmd: 'probe', name: 'picks', args: { s: 'x'.repeat(70000) } }] });
      ok(big.status === 413, 'a job over 64 KB: 413 (' + big.status + ')');
      const p1 = await rq(B, 'POST', '/api/bench/jobs', { label: 'xr job', steps: [{ cmd: 'open', story: 'cdk5', label: SECRETSTEP }, { cmd: 'pic' }] });
      jXr = p1.json().id;
      ok(p1.status === 201 && /^\d{8}-\d{6}-[a-z0-9]{4}$/.test(jXr), 'a job: 201 { id }');
      jHs2 = (await rq(B, 'POST', '/api/bench/jobs', { label: 'for hs2', hs: HS2, need: 'page', steps: [{ cmd: 'report' }] })).json().id;
      jPage = (await rq(B, 'POST', '/api/bench/jobs', { label: 'page', need: 'page', steps: [{ cmd: 'report' }] })).json().id;
      const rec = (await rq(B, 'GET', '/api/bench/jobs/' + jXr)).json();
      ok(rec.state === 'queued' && rec.need === 'xr' && rec.to === 'page' && rec.limit === 300 && rec.ttl === 900 && rec.adb === true && Array.isArray(rec.pics), 'the record: queued, need xr by default, the defaults filled');
      ok((await rq(B, 'GET', '/api/bench/jobs/' + jPage)).json().need === 'page', 'need page kept');
      // a page with no session: the page job, never the xr one, never hs2's
      const t0 = Date.now(), n1 = await rq(B, 'GET', `/api/bench/next?hs=${HS1}&xr=&wait=2`);
      ok(n1.status === 200 && n1.json().job.id === jPage && n1.json().job.state === 'running' && n1.json().job.hs === HS1, 'next without a session: the page job (' + n1.status + ')');
      const n2 = await rq(B, 'GET', `/api/bench/next?hs=${HS1}&xr=&wait=2`);
      ok(n2.status === 204 && Date.now() - t0 >= 1900 && n2.headers['x-bench-waiting'] === '1', 'then nothing for 2 s: 204, one job waiting for a session (' + n2.headers['x-bench-waiting'] + ')');
      const n3 = await rq(B, 'GET', `/api/bench/next?hs=${HS1}&xr=ar&wait=2`);
      ok(n3.status === 200 && n3.json().job.id === jXr, 'with an AR session: the xr job');
      const n4 = await rq(B, 'GET', `/api/bench/next?hs=${HS2}&xr=&wait=1`);
      ok(n4.status === 200 && n4.json().job.id === jHs2, 'hs2 gets its own job');
      // a long poll woken by a new job
      const waiting = rq(B, 'GET', `/api/bench/next?hs=${HS1}&xr=ar&wait=20`);
      await sleep(300);
      const jLate = (await rq(B, 'POST', '/api/bench/jobs', { need: 'any', steps: [{ cmd: 'report' }] })).json().id, t1 = Date.now();
      const w = await waiting;
      ok(w.status === 200 && w.json().job.id === jLate && Date.now() - t1 < 3000, 'a long poll is answered as a job comes');
      await rq(B, 'POST', `/api/bench/jobs/${jLate}/result`, { hs: HS1, ok: true, steps: [] });
      ok((await rq(B, 'GET', '/api/bench/next?hs=BAD&wait=0')).status === 400 && (await rq(B, 'GET', '/api/bench/next?hs=adb&wait=0')).status === 400, 'next with a bad id: 400 (adb only for the helper)');
    });
    await step('bench: hello, progress, result, pictures, the adb helper\'s lines and screenshots', async () => {
      const h = await rq(B, 'POST', '/api/bench/hello', { hs: HS1, report: { phase: 'busy', xr: 'ar', release: 'networks-v232', story: 'cdk5' } });
      ok(h.status === 200 && h.json().ok, 'hello: ok');
      const s = (await rq(B, 'GET', '/api/bench')).json(), me = s.headsets.find(x => x.hs === HS1);
      ok(me && me.phase === 'busy' && me.xr === 'ar' && me.report.story === 'cdk5' && me.ago <= 2 && s.running >= 2, 'GET /api/bench lists the headset with its report (' + JSON.stringify(me).slice(0, 200) + ')');
      ok((await rq(B, 'POST', '/api/bench/hello', { hs: HS1, report: { x: 'y'.repeat(33000) } })).status === 413, 'a hello over 32 KB: 413');
      const pr = await rq(B, 'POST', `/api/bench/jobs/${jXr}/progress`, { hs: HS1, step: 0, of: 2, note: 'open' });
      ok(pr.status === 200 && pr.json().ok && pr.json().cancel === false, 'progress: ok, no cancel');
      const jpg = Buffer.concat([Buffer.from([0xff, 0xd8, 0xff]), crypto.randomBytes(5000)]);
      const pc = await rq(B, 'POST', `/api/bench/jobs/${jXr}/pic?n=1`, jpg);
      ok(pc.status === 200 && pc.json().n === 1, 'a picture posted');
      ok((await rq(B, 'POST', `/api/bench/jobs/${jXr}/pic?n=2`, Buffer.alloc((1 << 20) + 10, 1))).status === 413, 'a picture over 1 MB: 413');
      ok((await rq(B, 'POST', `/api/bench/jobs/${jXr}/pic?n=21`, jpg)).status === 400, 'picture 21: 400');
      ok((await rq(B, 'POST', `/api/bench/jobs/${jXr}/pic?n=2`, Buffer.from('x'), { ...H, 'Content-Type': 'text/html' })).status === 415, 'a picture that is not a JPEG: 415');
      const g = await rq(B, 'GET', `/api/bench/jobs/${jXr}/pic/1`);
      ok(g.status === 200 && g.headers['content-type'] === 'image/jpeg' && g.headers['x-content-type-options'] === 'nosniff' && g.buf.equals(jpg), 'the picture read back, nosniff');
      const tooBig = await rq(B, 'POST', `/api/bench/jobs/${jXr}/result`, { hs: HS1, ok: true, steps: [{ i: 0, out: 'z'.repeat((1 << 20) + 10) }] });
      ok(tooBig.status === 413, 'a result over 1 MB: 413');
      ok((await rq(B, 'POST', `/api/bench/jobs/${jXr}/result`, { hs: HS2, ok: true, steps: [] })).status === 409, 'a result from another headset: 409');
      const res = await rq(B, 'POST', `/api/bench/jobs/${jXr}/result`, { hs: HS1, ok: false, why: 'needs a headset session', t0: 1, t1: 2, steps: [{ i: 0, cmd: 'open', ok: false, err: 'needs a headset session', out: { secret: SECRETSTEP } }], report: { release: 'networks-v232' } });
      ok(res.status === 200, 'the result posted');
      ok((await rq(B, 'POST', `/api/bench/jobs/${jXr}/result`, { hs: HS1, ok: true, steps: [] })).status === 409, 'a second result: 409 (not running)');
      const rec = (await rq(B, 'GET', '/api/bench/jobs/' + jXr)).json();
      ok(rec.state === 'failed' && rec.why === 'needs a headset session' && rec.result.steps.length === 1 && rec.pics.length === 1 && rec.pics[0].bytes === jpg.length && rec.ended > 0, 'the record: failed with why, its result and picture');
      // the adb helper: its own jobs, its lines and its screenshots
      const jA = (await rq(B, 'POST', '/api/bench/jobs', { to: 'adb', hs: HS1, steps: [{ cmd: 'devshot', n: 1 }] })).json().id;
      ok((await rq(B, 'GET', `/api/bench/next?hs=${HS1}&xr=ar&wait=0`)).status === 204, 'a page never gets an adb job');
      const na = await rq(B, 'GET', `/api/bench/next?role=adb&hs=${HS1}&wait=1`);
      ok(na.status === 200 && na.json().job.id === jA, 'the helper gets it');
      const png = Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47]), crypto.randomBytes(3000)]);
      ok((await rq(B, 'POST', `/api/bench/jobs/${jA}/devshot?n=1`, png, { ...H, 'Content-Type': 'image/png' })).status === 200, 'a device screenshot (PNG) posted');
      ok((await rq(B, 'POST', `/api/bench/jobs/${jA}/result`, { hs: HS1, ok: true, steps: [{ i: 0, cmd: 'devshot', ok: true, out: { how: 'screencap' } }] })).status === 200, 'the helper\'s result');
      const vr = { vrapi: { from: 1, to: 2, n: 1, per: [], all: { fps: 72 }, rows: [[1, 72, 0, 4, 4, 0.4, 0.8, 36]], cols: ['t', 'fps', 'stale', 'cpuLvl', 'gpuLvl', 'cpuPct', 'gpuPct', 'tempC'] }, notes: 'parsed 1 VrApi lines; 0 unreadable' };
      ok((await rq(B, 'POST', `/api/bench/jobs/${jXr}/adb`, vr)).status === 200, 'the helper\'s VrApi lines attached to a page job');
      ok((await rq(B, 'POST', `/api/bench/jobs/${jXr}/adb`, { vrapi: null, notes: 'x'.repeat(600 << 10) })).status === 413, 'over 512 KB: 413');
      const ra = (await rq(B, 'GET', '/api/bench/jobs/' + jXr)).json(), rd = (await rq(B, 'GET', '/api/bench/jobs/' + jA)).json();
      ok(ra.adb && ra.adb.vrapi.all.fps === 72 && rd.devshots.length === 1 && rd.devshots[0].type === 'image/png' && rd.state === 'done', 'the records: adb kept, the devshot listed');
      const gd = await rq(B, 'GET', `/api/bench/jobs/${jA}/devshot/1`);
      ok(gd.status === 200 && gd.headers['content-type'] === 'image/png' && gd.buf.equals(png), 'the device screenshot read back');
      const st = (await rq(B, 'GET', '/api/bench')).json();
      ok(st.adb.some(a => a.hs === HS1) && st.headsets.find(x => x.hs === HS1).adb, 'the helper is seen beside its headset');
      // the helper before it has seen a page: no hs (or hs=adb), and the jobs for no headset in particular
      const jO = (await rq(B, 'POST', '/api/bench/jobs', { to: 'adb', steps: [{ cmd: 'open' }] })).json().id;
      // (v239: a page asking, with or without a session, never takes it: the owner's open --to adb was the helper's alone)
      const np = await rq(B, 'GET', `/api/bench/next?hs=${HS1}&xr=&wait=1`), npx = await rq(B, 'GET', `/api/bench/next?hs=${HS1}&xr=ar&wait=0`);
      ok(np.status === 204 && npx.status === 204 && (await rq(B, 'GET', '/api/bench/jobs/' + jO)).json().state === 'queued', 'an adb open is never handed to a page (' + np.status + ' ' + npx.status + ')');
      const nb = await rq(B, 'GET', '/api/bench/next?role=adb&wait=1');
      ok(nb.status === 200 && nb.json().job.id === jO && nb.json().job.hs === 'adb', 'the helper with no headset id yet takes an open (' + nb.status + ')');
      ok((await rq(B, 'POST', `/api/bench/jobs/${jO}/result`, { hs: 'adb', ok: true, steps: [] })).status === 200, 'and answers it as adb');
      ok((await rq(B, 'GET', '/api/bench/next?role=adb&hs=adb&wait=0')).status === 204 && (await rq(B, 'GET', '/api/bench')).json().adb.some(a => a.hs === 'adb'), 'hs=adb: asked, nothing left, seen');
      const jV = await rq(B, 'POST', '/api/bench/jobs', { to: 'adb', steps: [{ cmd: 'vrapi', from: 1, to: 2, job: jXr }] });
      ok(jV.status === 201 && (await rq(B, 'POST', '/api/bench/jobs', { to: 'adb', steps: [{ cmd: 'vrapi', from: 1, to: 2, job: '../x' }] })).status === 400, 'vrapi names the job its statistics go onto');
      await rq(B, 'POST', `/api/bench/jobs/${jV.json().id}/delete`, {});
    });
    await step('bench: cancel a queued job and a running one; the listing; delete', async () => {
      const q = (await rq(B, 'POST', '/api/bench/jobs', { need: 'vr', steps: [{ cmd: 'report' }] })).json().id;
      const c = await rq(B, 'POST', `/api/bench/jobs/${q}/cancel`, {});
      ok(c.json().state === 'cancelled' && (await rq(B, 'GET', '/api/bench/jobs/' + q)).json().state === 'cancelled', 'a queued job: cancelled at once');
      const r = (await rq(B, 'POST', '/api/bench/jobs', { need: 'any', steps: [{ cmd: 'wait', sec: 30 }] })).json().id;
      ok((await rq(B, 'GET', `/api/bench/next?hs=${HS1}&xr=&wait=1`)).json().job.id === r, 'a job taken');
      const c2 = (await rq(B, 'POST', `/api/bench/jobs/${r}/cancel`, {})).json();
      ok(c2.state === 'running' && c2.cancel === true, 'a running one: still running, cancel asked');
      ok((await rq(B, 'POST', `/api/bench/jobs/${r}/progress`, { hs: HS1, step: 0, of: 1 })).json().cancel === true, 'the page learns it at its next progress');
      await rq(B, 'POST', `/api/bench/jobs/${r}/result`, { hs: HS1, ok: false, why: 'cancelled', steps: [] });
      ok((await rq(B, 'GET', '/api/bench/jobs/' + r)).json().state === 'cancelled', 'its result ends it as cancelled');
      const L = (await rq(B, 'GET', '/api/bench/jobs?state=cancelled')).json().jobs;
      ok(L.length === 2 && L.every(x => x.state === 'cancelled') && L[0].id > L[1].id && 'steps' in L[0] && 'ok' in L[0], 'GET /api/bench/jobs?state=cancelled: newest first, summaries');
      ok((await rq(B, 'POST', `/api/bench/jobs/${q}/delete`, {})).json().ok && (await rq(B, 'GET', '/api/bench/jobs/' + q)).status === 404, 'delete: gone');
      ok((await rq(B, 'GET', '/api/bench/jobs/20200101-000000-zzzz')).status === 404 && (await rq(B, 'GET', '/api/bench/jobs/..%2Fx')).status === 404, 'no such job: 404');
    });
    await step('bench: a running job its page no longer runs is failed as lost as the page asks again (SPEC 34.3)', async () => {
      const HL = 'lost0001', BOOT1 = 1795850000123, BOOT2 = BOOT1 + 60000;
      const j1 = (await rq(B, 'POST', '/api/bench/jobs', { need: 'page', hs: HL, steps: [{ cmd: 'report' }] })).json().id;
      ok((await rq(B, 'GET', `/api/bench/next?hs=${HL}&xr=&wait=1&boot=${BOOT1}`)).json().job.id === j1 && (await rq(B, 'GET', '/api/bench/jobs/' + j1)).json().boot === BOOT1, 'a job taken by a page that names its boot: the record keeps it');
      await rq(B, 'POST', `/api/bench/jobs/${j1}/progress`, { hs: HL, step: 0, of: 1, note: 'report' });
      // (another page of the headset, a reload or a second tab, within 30 s of the job's last word; a page naming no boot)
      ok((await rq(B, 'GET', `/api/bench/next?hs=${HL}&xr=&wait=0&boot=${BOOT2}`)).status === 204 && (await rq(B, 'GET', '/api/bench/jobs/' + j1)).json().state === 'running', 'another page of the headset asking within 30 s of the job\'s last word: still running');
      ok((await rq(B, 'GET', `/api/bench/next?hs=${HL}&xr=&wait=0`)).status === 204 && (await rq(B, 'GET', '/api/bench/jobs/' + j1)).json().state === 'running', 'a page that names no boot (from before): still running, as before');
      const ja = (await rq(B, 'POST', '/api/bench/jobs', { to: 'adb', hs: HL, steps: [{ cmd: 'devshot', n: 1 }] })).json().id;
      ok((await rq(B, 'GET', `/api/bench/next?role=adb&hs=${HL}&wait=1`)).json().job.id === ja, 'the adb helper of that headset takes a job of its own');
      // (the very page that took it asks again: it runs no job, so the job was dropped)
      ok((await rq(B, 'GET', `/api/bench/next?hs=${HL}&xr=&wait=0&boot=${BOOT1}`)).status === 204, 'the page that took it asks again: nothing for it');
      const r1 = (await rq(B, 'GET', '/api/bench/jobs/' + j1)).json();
      ok(r1.state === 'failed' && r1.lost === true && /^lost: the headset dropped it \(a reload or a relay restart\)/.test(r1.why) && r1.ended > 0, 'failed at once as lost (' + r1.state + ': ' + r1.why + ')');
      ok((await rq(B, 'GET', '/api/bench/jobs/' + ja)).json().state === 'running', 'the adb helper\'s job of that headset: still running');
      const row = (await rq(B, 'GET', '/api/bench/jobs?state=failed')).json().jobs.find(x => x.id === j1);
      ok(row && row.lost === true, 'the listing says lost');
      // (the loss is the relay's reading: a result the page still posts stands, from that headset only)
      ok((await rq(B, 'POST', `/api/bench/jobs/${j1}/result`, { hs: 'other001', ok: true, steps: [] })).status === 409, 'a result for it from another headset: 409');
      const rr = await rq(B, 'POST', `/api/bench/jobs/${j1}/result`, { hs: HL, ok: true, steps: [] }), r1b = (await rq(B, 'GET', '/api/bench/jobs/' + j1)).json();
      ok(rr.status === 200 && r1b.state === 'done' && !r1b.lost && /bench job \S+ done \d+ \(its loss taken back\)/.test(RB.out), 'its result after all, from its headset: taken, done, the loss taken back (' + rr.status + ', ' + r1b.state + ')');
      ok(/bench job \S+ lost \d+/.test(RB.out), 'the log says lost');
      // (a job handed to a page loop that had gone, given back after a newer loop of the same page asked: queued again)
      const jb = (await rq(B, 'POST', '/api/bench/jobs', { need: 'page', hs: HL, steps: [{ cmd: 'report' }] })).json().id;
      await rq(B, 'GET', `/api/bench/next?hs=${HL}&xr=&wait=1&boot=${BOOT1}`);
      await rq(B, 'GET', `/api/bench/next?hs=${HL}&xr=&wait=0&boot=${BOOT1}`);
      const jbl = (await rq(B, 'GET', '/api/bench/jobs/' + jb)).json();
      const bk = await rq(B, 'POST', `/api/bench/jobs/${jb}/back`, { hs: HL }), jbq = (await rq(B, 'GET', '/api/bench/jobs/' + jb)).json();
      ok(jbl.lost === true && bk.status === 200 && jbq.state === 'queued' && !jbq.lost && !jbq.ended && !jbq.why && /bench job \S+ handed back by lost0001 \(its loss taken back\)/.test(RB.out), 'a lost job never begun, handed back: queued again, its loss taken back (' + JSON.stringify({ lost: jbl.lost, back: bk.status, state: jbq.state }) + ')');
      await rq(B, 'POST', `/api/bench/jobs/${jb}/cancel`, {});
      // (a cancelled job is still ended as cancelled; the rule itself, on a record's clock)
      const jc = (await rq(B, 'POST', '/api/bench/jobs', { need: 'page', hs: HL, steps: [{ cmd: 'report' }] })).json().id;
      await rq(B, 'GET', `/api/bench/next?hs=${HL}&xr=&wait=1&boot=${BOOT2}`);
      await rq(B, 'POST', `/api/bench/jobs/${jc}/cancel`, {});
      await rq(B, 'GET', `/api/bench/next?hs=${HL}&xr=&wait=0&boot=${BOOT2}`);
      ok((await rq(B, 'GET', '/api/bench/jobs/' + jc)).json().state === 'cancelled', 'a running job cancelled meanwhile: cancelled, not lost');
      const Bm = await import('./bench.mjs'), t = Date.now(), rec = { state: 'running', to: 'page', boot: BOOT1, taken: t - 40000, progress: { at: t - 31000 } };
      ok(Bm.lost(rec, BOOT2, t) && !Bm.lost({ ...rec, progress: { at: t - 5000 } }, BOOT2, t) && !Bm.lost(rec, 0, t) && !Bm.lost({ ...rec, cancel: true }, BOOT1, t) && !Bm.lost({ ...rec, to: 'adb' }, BOOT1, t) && !Bm.lost({ ...rec, state: 'done' }, BOOT1, t),
        'the rule: another page after 30 s with no word; never without a boot, once cancelled, for the adb helper or once ended');
      await rq(B, 'POST', `/api/bench/jobs/${ja}/result`, { hs: HL, ok: true, steps: [] });
      // (the short run after a release, SPEC 34: bench/plans/after.json taken as a headset's own automatic plan, its body
      // built as the bench page builds it (extras/bench/bench.js): page, others and skip left out, the steps with its others
      // for every story on a set of cards it does not open or skip (tools/bench/cmd/lib.mjs withOthers, the page's lines))
      const after = JSON.parse(fs.readFileSync(path.join(REPO, 'bench', 'plans', 'after.json'), 'utf8'));
      const { withOthers } = await import('../tools/bench/cmd/lib.mjs');
      const { page: _pg, others: _ot, skip: _sk, ...abase } = after, asteps = withOthers(after);
      const pa = await rq(B, 'POST', '/api/bench/jobs', { ...abase, steps: asteps, from: 'auto', hs: HL, why: 'update: shell 297' });
      ok(pa.status === 201, 'bench/plans/after.json, ' + asteps.length + ' steps (' + (asteps.length - after.steps.length) + ' from its others): taken as an automatic plan (' + (pa.json().error || pa.status) + ')');
      if (pa.status === 201) await rq(B, 'POST', `/api/bench/jobs/${pa.json().id}/delete`, {});
      // (a bench page still on the bench.js from before others and skip posts the plan as it is, with them: taken, both
      // dropped (relay/bench.mjs PLAN_ONLY), so its runs go on until it reloads)
      const po = await rq(B, 'POST', '/api/bench/jobs', { ...after, page: undefined, from: 'auto', hs: HL, why: 'update: shell 297' }), poj = po.status === 201 ? (await rq(B, 'GET', '/api/bench/jobs/' + po.json().id)).json() : {};
      ok(Array.isArray(after.others) && Array.isArray(after.skip) && po.status === 201 && !('others' in poj) && !('skip' in poj) && Array.isArray(poj.steps) && poj.steps.length === after.steps.length,
        'the plan as an old bench page posts it, others and skip in: taken, both dropped (' + (po.json().error || po.status) + ', ' + Object.keys(poj).join(' ') + ')');
      if (po.status === 201) await rq(B, 'POST', `/api/bench/jobs/${po.json().id}/delete`, {});
    });
    await step('bench: the cloud\'s jobs first, then first in first out; a job handed back; expect checked (v240)', async () => {
      const HO = 'ord00001', post = b => rq(B, 'POST', '/api/bench/jobs', Object.assign({ need: 'page', hs: HO }, b)).then(x => x.json().id);
      const a1 = await post({ from: 'auto', label: 'auto 1', why: 'update: packages crowds', steps: [{ cmd: 'report' }] });
      const a2 = await post({ from: 'auto', label: 'auto 2', steps: [{ cmd: 'report' }] });
      const c1 = await post({ label: 'cloud 1', steps: [{ cmd: 'report' }] });
      const c2 = await post({ label: 'cloud 2', steps: [{ cmd: 'report' }] });
      const got = [];
      for (let i = 0; i < 4; i++) { const n = await rq(B, 'GET', `/api/bench/next?hs=${HO}&xr=&wait=1`); const id = n.status === 200 ? n.json().job.id : ''; got.push(id); if (id) await rq(B, 'POST', `/api/bench/jobs/${id}/result`, { hs: HO, ok: true, steps: [] }); }
      ok((await rq(B, 'GET', '/api/bench/jobs/' + a1)).json().asked === 'update: packages crowds', 'a job\'s own why is kept as asked');
      ok(got.join() === [c1, c2, a1, a2].join(), 'queued auto, auto, cloud, cloud: handed out cloud, cloud, auto, auto (' + got.map(id => [a1, a2, c1, c2].indexOf(id)).join() + ')');
      // (an automatic job already running is not interrupted: a cloud job asked meanwhile goes next)
      const a3 = await post({ from: 'auto', steps: [{ cmd: 'report' }] });
      ok((await rq(B, 'GET', `/api/bench/next?hs=${HO}&xr=&wait=1`)).json().job.id === a3, 'an automatic job alone is taken');
      const c3 = await post({ steps: [{ cmd: 'report' }] });
      await rq(B, 'POST', `/api/bench/jobs/${a3}/result`, { hs: HO, ok: true, steps: [] });
      ok((await rq(B, 'GET', `/api/bench/jobs/${a3}`)).json().state === 'done' && (await rq(B, 'GET', `/api/bench/next?hs=${HO}&xr=&wait=1`)).json().job.id === c3, 'it runs to its end; the cloud job asked meanwhile goes next');
      // handed back: queued again for any headset (it was asked for none), refused once it has begun or from another headset
      const h1 = (await rq(B, 'POST', '/api/bench/jobs', { need: 'page', steps: [{ cmd: 'report' }] })).json().id;
      await rq(B, 'POST', `/api/bench/jobs/${c3}/result`, { hs: HO, ok: true, steps: [] });
      ok((await rq(B, 'GET', `/api/bench/next?hs=${HO}&xr=&wait=1`)).json().job.id === h1, 'a job for any headset taken');
      ok((await rq(B, 'POST', `/api/bench/jobs/${h1}/back`, { hs: 'zzzz9999' })).status === 409, 'handed back by another headset: 409');
      const bk = await rq(B, 'POST', `/api/bench/jobs/${h1}/back`, { hs: HO });
      const hr = (await rq(B, 'GET', `/api/bench/jobs/${h1}`)).json();
      ok(bk.status === 200 && hr.state === 'queued' && hr.hs === '' && !hr.taken, 'handed back before it began: queued again for any headset (' + bk.status + ' ' + hr.state + ' ' + JSON.stringify(hr.hs) + ')');
      ok((await rq(B, 'GET', `/api/bench/next?hs=${HO}&xr=&wait=1`)).json().job.id === h1, 'and taken again');
      await rq(B, 'POST', `/api/bench/jobs/${h1}/progress`, { hs: HO, step: 0, of: 1 });
      ok((await rq(B, 'POST', `/api/bench/jobs/${h1}/back`, { hs: HO })).status === 409, 'once it has begun (a progress): 409');
      await rq(B, 'POST', `/api/bench/jobs/${h1}/result`, { hs: HO, ok: true, stale: 'stale shell: runs networks-v1, the site serves networks-v2', steps: [] });
      ok((await rq(B, 'GET', `/api/bench/jobs/${h1}`)).json().result.stale === 'stale shell: runs networks-v1, the site serves networks-v2', 'a result\'s stale line is kept');
      const ex = await rq(B, 'POST', '/api/bench/jobs', { need: 'page', expect: { crowds: 'a1b2c3d4' }, steps: [{ cmd: 'open', story: 'crowds' }] });
      ok(ex.status === 201 && (await rq(B, 'GET', '/api/bench/jobs/' + ex.json().id)).json().expect.crowds === 'a1b2c3d4', 'expect kept on the job');
      await rq(B, 'POST', `/api/bench/jobs/${ex.json().id}/delete`, {});
      const exb = await rq(B, 'POST', '/api/bench/jobs', { need: 'page', expect: { crowds: 'xyz' }, steps: [{ cmd: 'report' }] });
      ok(exb.status === 400 && /^expect\.crowds: /.test(exb.json().error), 'expect with a fingerprint that is not hex: 400 (' + exb.text.slice(0, 100) + ')');
    });
    await step('bench: a queued job past its ttl and a running one with no word expire', async () => {
      const q = (await rq(B, 'POST', '/api/bench/jobs', { need: 'vr', ttl: 1, steps: [{ cmd: 'report' }] })).json().id;
      const r = (await rq(B, 'POST', '/api/bench/jobs', { need: 'any', hs: HS2, limit: 1, steps: [{ cmd: 'report' }] })).json().id;
      await rq(B, 'GET', `/api/bench/next?hs=${HS2}&xr=&wait=1`);
      // (running: limit 1 s and a minute of grace; the record's clock moved back instead of waiting)
      await sleep(7000);
      ok((await rq(B, 'GET', '/api/bench/jobs/' + q)).json().state === 'expired', 'queued past its ttl: expired');
      ok((await rq(B, 'GET', '/api/bench/jobs/' + r)).json().state === 'running', 'running within its limit and grace: still running');
    });
    await step('bench: at most 16 long polls held at once; another is answered after one look', async () => {
      const held = Array.from({ length: 16 }, (_, i) => rq(B, 'GET', `/api/bench/next?hs=poll${String(i).padStart(4, '0')}&xr=&wait=4`));
      await sleep(500);
      const t = Date.now(), r = await rq(B, 'GET', '/api/bench/next?hs=pollmore&xr=&wait=4');
      ok(r.status === 204 && Date.now() - t < 2000, 'the 17th: 204 at once (' + (Date.now() - t) + ' ms)');
      const all = await Promise.all(held);
      ok(all.every(x => x.status === 204), 'the 16 held: 204 after their wait');
      const t2 = Date.now(), r2 = await rq(B, 'GET', '/api/bench/next?hs=pollmore&xr=&wait=1');
      ok(r2.status === 204 && Date.now() - t2 >= 900, 'then held again');
    });
    await step('bench: 50 queued at most', async () => {
      const ids = [];
      let r;
      for (let i = 0; i < 52; i++) { r = await rq(B, 'POST', '/api/bench/jobs', { need: 'vr', hs: 'zzzz0000', steps: [{ cmd: 'report' }] }); if (r.status !== 201) break; ids.push(r.json().id); }
      ok(r.status === 429 && ids.length >= 45, 'the 51st queued: 429 (' + ids.length + ' taken)');
      for (const id of ids) await rq(B, 'POST', `/api/bench/jobs/${id}/delete`, {});
    });
    // script jobs (SPEC 14): a relay with --bench-scripts (and its password), its own notes' folder
    await step('bench: --bench-scripts: script jobs taken, checked, listed by length and hash, never logged', async () => {
      const TS = fs.mkdtempSync(path.join(T, 'scripts-'));
      const RS = await start(['--static', REPO, '--bench', '--bench-scripts', '--token', PASS, '--notes', TS]);
      const S = RS.port;
      ok((await rq(S, 'GET', '/api/ping')).json().benchScripts === true && (await rq(S, 'GET', '/api/bench')).json().scripts === true, 'ping and GET /api/bench say scripts are on');
      ok((await rq(S, 'POST', '/api/bench/jobs', { need: 'page', steps: [{ cmd: 'script', code: 'return 1;' }] }, {})).status === 401, 'without the password: 401');
      const code = 'return { secret: "' + SECRETCODE + '", n: args.n };';
      const p = await rq(S, 'POST', '/api/bench/jobs', { need: 'page', steps: [{ cmd: 'script', code, args: { n: 2 }, limit: 5 }] });
      ok(p.status === 201, 'a script job: 201');
      const id = p.json().id;
      const L = (await rq(S, 'GET', '/api/bench/jobs')).json().jobs, row = L.find(x => x.id === id);
      ok(row && row.scripts && row.scripts[0].i === 0 && row.scripts[0].bytes === Buffer.byteLength(code) && /^[0-9a-f]{12}$/.test(row.scripts[0].sha) && !JSON.stringify(L).includes(SECRETCODE), 'the listing: the code\'s length and a short hash, never the text (' + JSON.stringify(row && row.scripts) + ')');
      ok((await rq(S, 'GET', '/api/bench/jobs/' + id)).json().steps[0].code === code, 'GET /api/bench/jobs/<id> gives the text');
      const n = await rq(S, 'GET', `/api/bench/next?hs=${HS1}&xr=&wait=1`);
      ok(n.status === 200 && n.json().job.steps[0].code === code, 'the page is handed the code');
      await rq(S, 'POST', `/api/bench/jobs/${id}/result`, { hs: HS1, ok: true, steps: [{ i: 0, cmd: 'script', ok: true, out: { n: 2 } }] });
      const bad = async (b, re, what) => { const r = await rq(S, 'POST', '/api/bench/jobs', b); ok(r.status === 400 && re.test(r.json().error), what + ' (' + r.status + ' ' + r.text.slice(0, 100) + ')'); };
      await bad({ steps: [{ cmd: 'script' }] }, /steps\[0\]\.code/, 'no code: 400');
      await bad({ steps: [{ cmd: 'script', code: '  ' }] }, /steps\[0\]\.code/, 'empty code: 400');
      await bad({ steps: [{ cmd: 'script', code: 'return 1;', limit: 0 }] }, /steps\[0\]\.limit/, 'a limit of 0: 400');
      await bad({ steps: [{ cmd: 'script', code: 'return 1;', args: { s: 'x'.repeat(9000) } }] }, /steps\[0\]\.args/, 'args over 8 KB: 400');
      await bad({ steps: [{ cmd: 'script', code: 'return 1;', name: 'x' }] }, /steps\[0\]\.name: not a field of script/, 'a probe\'s field on a script: 400');
      await bad({ from: 'auto', steps: [{ cmd: 'report' }, { cmd: 'script', code: 'return 1;' }] }, /automatic plan never holds a script step/, 'an automatic plan with a script step: 400');
      ok((await rq(S, 'POST', '/api/bench/jobs', { to: 'adb', steps: [{ cmd: 'script', code: 'return 1;' }] })).status === 400, 'a script step for the adb helper: 400');
      const big = await rq(S, 'POST', '/api/bench/jobs', { steps: [{ cmd: 'script', code: '// ' + 'x'.repeat(66000) }] });
      ok(big.status === 413, 'code past the 64 KB job limit: 413 (' + big.status + ')');
      ok(!RS.out.includes(SECRETCODE) && !RS.out.includes(PASS) && /bench job \S+ queued 1 steps/.test(RS.out) && /script jobs on \(--bench-scripts\)/.test(RS.out), 'its log says the job, never its code or the password');
      RS.kill();
      await new Promise(r => RS.once('exit', r));
    });
    // the headset overview's own jobs (HO, SPEC 41.3): fixed steps only, one headset, a minute to wait, one at a time, one every 10 s
    await step('bench: the headset overview\'s jobs (from overview): fixed steps for one headset, refused while a job runs, one at a time, one every 10 s, first in line', async () => {
      const OA = 'ovrv0001', OB = 'ovrv0002', OC = 'ovrv0003';
      const ov = (o, step) => ({ v: 1, label: 'Screenshot (overview)', to: 'adb', hs: OA, from: 'overview', ttl: 60, steps: [step || { cmd: 'devshot' }], ...o });
      const bad = async (b, code, re, what) => { const r = await rq(B, 'POST', '/api/bench/jobs', b); ok(r.status === code && re.test(r.json().error || ''), what + ' (' + r.status + ' ' + r.text.slice(0, 140) + ')'); };
      // (a headset nobody has heard from: refused at once, a helper's step and a page's; then OA's helper asks once and OB's and
      // OC's pages say hello, so they are known)
      await bad(ov({}), 404, /no adb helper with the id ovrv0001 has asked/, 'a helper\'s step for a headset no helper asks for: 404');
      await bad(ov({ hs: OB, to: 'page', label: 'Renew (overview)' }, { cmd: 'renew' }), 404, /no bench page with the id ovrv0002/, 'a page\'s step for a page not listed: 404');
      const na0 = await rq(B, 'GET', `/api/bench/next?role=adb&hs=${OA}&wait=0`);
      ok(na0.status === 204, 'OA\'s helper asks once, nothing for it (' + na0.status + ')');
      for (const h of [OB, OC]) await rq(B, 'POST', '/api/bench/hello', { hs: h, report: { phase: 'enter' } });
      await bad(ov({}, { cmd: 'preflight', name: 'q3u' }), 400, /steps\[0\]\.name: not a field/, 'a name in the overview\'s preflight: 400 (the helper\'s own name only)');
      const sc = await rq(B, 'POST', '/api/bench/jobs', ov({}, { cmd: 'script', code: 'return 1;' }));
      ok((sc.status === 403 && /runs no scripts/.test(sc.json().error)) || (sc.status === 400 && /steps\[0\]\.cmd: devshot, open, preflight/.test(sc.json().error)), 'a script step from the overview: refused (' + sc.status + ')');
      await bad(ov({}, { cmd: 'pic' }), 400, /steps\[0\]\.cmd: devshot, open, preflight/, 'another helper step from the overview: 400 naming the three');
      await bad(ov({}, { cmd: 'preflight', fix: true }), 400, /steps\[0\]\.fix: never/, 'preflight\'s fixes from the overview: 400');
      await bad(ov({ to: 'page' }, { cmd: 'open', story: 'cdk5' }), 400, /steps\[0\]\.cmd: renew, benchoff, reload/, 'a page step outside renew, benchoff, reload: 400');
      await bad(ov({ to: 'page' }, { cmd: 'overlay' }), 400, /steps\[0\]\.cmd/, 'an overlay from the overview: 400');
      await bad(ov({ hs: undefined }), 400, /^hs: an overview job names its headset/, 'no headset: 400');
      await bad(ov({ ttl: 900 }), 400, /^ttl: 60 s/, 'a ttl other than 60: 400');
      await bad(ov({ steps: [{ cmd: 'devshot' }, { cmd: 'devshot' }] }), 400, /^steps: one step/, 'two steps: 400');
      await bad(ov({ ab: { name: 'x' } }), 400, /not a field/, 'an A/B field from the overview: 400');
      await bad(ov({}, { cmd: 'devshot', n: 5 }), 400, /steps\[0\]\.n: one screenshot/, 'five screenshots: 400');
      const p1 = await rq(B, 'POST', '/api/bench/jobs', ov({}));
      const r1 = p1.status === 201 && (await rq(B, 'GET', '/api/bench/jobs/' + p1.json().id)).json();
      ok(r1 && r1.from === 'overview' && r1.ttl === 60 && r1.limit <= 120 && r1.need === 'any' && r1.hs === OA && r1.adb === false, 'a Screenshot from the overview: 201, ttl 60, need any, its headset (' + JSON.stringify(r1 && { from: r1.from, ttl: r1.ttl, limit: r1.limit, need: r1.need, hs: r1.hs }) + ')');
      await bad(ov({}), 409, /still queued.*one at a time/, 'a second one while the first waits: 409');
      const na = await rq(B, 'GET', `/api/bench/next?role=adb&hs=${OA}&wait=1`);
      ok(na.status === 200 && na.json().job.id === p1.json().id, 'the helper takes it');
      await rq(B, 'POST', `/api/bench/jobs/${p1.json().id}/result`, { hs: OA, ok: true, steps: [{ i: 0, cmd: 'devshot', ok: true }] });
      const g = await rq(B, 'POST', '/api/bench/jobs', ov({}));
      ok(g.status === 429 && /at most one overview job every 10 s/.test(g.json().error) && +g.headers['retry-after'] >= 1 && +g.headers['retry-after'] <= 10, 'again at once: 429 with Retry-After (' + g.status + ' ' + g.headers['retry-after'] + ')');
      // a job running on the headset (here a cloud page job taken by OB): the overview's refused, naming it
      const cj = (await rq(B, 'POST', '/api/bench/jobs', { label: 'cloud', hs: OB, need: 'any', steps: [{ cmd: 'report' }] })).json().id;
      await rq(B, 'GET', `/api/bench/next?hs=${OB}&xr=&wait=1`);
      const rr = await rq(B, 'POST', '/api/bench/jobs', ov({ hs: OB, to: 'page', label: 'Renew (overview)' }, { cmd: 'renew' }));
      ok(rr.status === 409 && rr.json().job === cj && /a job runs on this headset/.test(rr.json().error), 'while a job runs on that headset: 409 naming it (' + rr.status + ' ' + rr.text.slice(0, 140) + ')');
      await rq(B, 'POST', `/api/bench/jobs/${cj}/result`, { hs: OB, ok: true, steps: [] });
      // first in line: a queued cloud job and an automatic one, then the overview's: the overview's handed first
      const qa = (await rq(B, 'POST', '/api/bench/jobs', { label: 'auto', from: 'auto', hs: OC, need: 'any', steps: [{ cmd: 'report' }] })).json().id;
      const qc = (await rq(B, 'POST', '/api/bench/jobs', { label: 'cloud', hs: OC, need: 'any', steps: [{ cmd: 'report' }] })).json().id;
      const qo = await rq(B, 'POST', '/api/bench/jobs', ov({ hs: OC, to: 'page', label: 'Reload (overview)' }, { cmd: 'reload' }));
      ok(qo.status === 201, 'queued jobs do not hold back an overview job (' + qo.status + ')');
      const n1 = await rq(B, 'GET', `/api/bench/next?hs=${OC}&xr=&wait=1`);
      ok(n1.status === 200 && n1.json().job.id === qo.json().id, 'the overview\'s job handed first, before the cloud\'s and the automatic one');
      await rq(B, 'POST', `/api/bench/jobs/${qo.json().id}/result`, { hs: OC, ok: true, steps: [] });
      for (const id of [qa, qc]) await rq(B, 'POST', `/api/bench/jobs/${id}/delete`, {});
      ok(/bench job \S+ queued 1 steps \(overview\)/.test(RB.out) && !RB.out.includes(PASS), 'the log says an overview job, never the password');
    });
    // the shorter loop (SPEC 21 to 30.1): the new steps, kinds, the phone's lines, the notes' fields, the overlay
    await benchLoopSteps(rq, B, H, T, PASS);
    // the helper's output straight to the relay (SPEC 40): a system trace's raw text, preflight's table
    const sysKeep = await benchRelaySteps(rq, B, H, T, PASS);
    // the bench's rooms (SPEC 32): POST /api/bench/rooms, the room and peer steps' fields, on relays of their own
    await benchRoomSteps(rq, H, T, PASS);
    // the bench's crowd (SPEC 33): relay/crowd.mjs, the crowd message, its ends, the steps' fields and the plan
    await benchCrowdSteps(rq, H, T, PASS);
    // several headsets in one bench room (L4, SPEC 37): groups, their room and sync points
    await benchGroupSteps(rq, H, T, PASS);
    // a restart: the jobs kept in the notes' folder (.bench/), a running job's result still taken
    const run = (await rq(B, 'POST', '/api/bench/jobs', { need: 'any', steps: [{ cmd: 'report' }] })).json().id;
    await rq(B, 'GET', `/api/bench/next?hs=${HS1}&xr=&wait=1`);
    const logText = RB.out;
    RB.kill();
    await new Promise(r => RB.once('exit', r));
    // (an ended job from long ago, as a store would hold it: deleted by the first sweep after the restart)
    const OLD = '20200101-000000-old1';
    fs.mkdirSync(path.join(T, '.bench', OLD), { recursive: true });
    fs.writeFileSync(path.join(T, '.bench', OLD, 'job.json'), JSON.stringify({ id: OLD, state: 'done', at: 1, ended: 2, steps: [{ cmd: 'report' }], pics: [], devshots: [] }));
    // (SPEC 34.3: a page job and an adb job of one headset, both running with no word for 40 s, as a relay restart left them)
    const LP = '20261206-120000-lsp1', LA = '20261206-120000-lsa1', HR = 'lost0002', t40 = Date.now() - 40000;
    for (const [id, x] of [[LP, { to: 'page', need: 'page', boot: 1795850000123 }], [LA, { to: 'adb', need: 'any', boot: 0 }]]) {
      fs.mkdirSync(path.join(T, '.bench', id), { recursive: true });
      fs.writeFileSync(path.join(T, '.bench', id, 'job.json'), JSON.stringify({ id, label: 'kept ' + x.to, state: 'running', at: t40 - 1000, taken: t40, hs: HR, limit: 300, ttl: 3600, steps: [{ cmd: 'report' }], pics: [], devshots: [], progress: null, result: null, ...x }));
    }
    // (SPEC 40.1: an ended adb job whose raw trace is 8 days old, as a store would hold it: the file and its entry deleted by the
    // first sweep, the job kept)
    const SYS = '20261201-000000-sys1', D8 = Date.now() - 8 * 86400000;
    fs.mkdirSync(path.join(T, '.bench', SYS), { recursive: true });
    fs.writeFileSync(path.join(T, '.bench', SYS, 'job.json'), JSON.stringify({ id: SYS, to: 'adb', state: 'done', at: D8, ended: D8 + 1000, steps: [{ cmd: 'systrace' }], pics: [], devshots: [], sysraw: [{ i: 0, part: 'raw', bytes: 20, at: D8 + 500 }] }));
    fs.writeFileSync(path.join(T, '.bench', SYS, 'systrace-0.txt.gz'), zlib.gzipSync(Buffer.from('old trace\n')));
    const RC = await start(['--static', REPO, '--bench', '--token', PASS, '--notes', T]);
    await step('bench: a restart keeps every job; a running job\'s result is still taken', async () => {
      // (SPEC 40.1, the review: a raw trace past its 7 days is not read even before the sweep, once a minute, has deleted it)
      const early = await rq(RC.port, 'GET', `/api/bench/jobs/${SYS}/systrace/0/raw`);
      ok(early.status === 404 && fs.existsSync(path.join(T, '.bench', SYS, 'systrace-0.txt.gz')), 'a raw trace 8 days old, before the first sweep: no longer read, 404 (' + early.status + ')');
      ok(fs.existsSync(path.join(T, '.bench', jXr, 'job.json')) && fs.existsSync(path.join(T, '.bench', jXr, 'pic-1.jpg')), 'kept in <notes>/.bench/<id>/');
      const g = (await rq(RC.port, 'GET', '/api/bench/jobs/' + jXr)).json();
      ok(g.state === 'failed' && g.pics.length === 1 && g.adb, 'the failed job is back with its picture and lines');
      ok((await rq(RC.port, 'GET', '/api/bench/jobs/' + run)).json().state === 'running', 'the running one too');
      ok((await rq(RC.port, 'POST', `/api/bench/jobs/${run}/result`, { hs: HS1, ok: true, steps: [] })).status === 200 && (await rq(RC.port, 'GET', '/api/bench/jobs/' + run)).json().state === 'done', 'and its result is taken');
      await sleep(6000);
      ok((await rq(RC.port, 'GET', '/api/bench/jobs/' + OLD)).status === 404 && !fs.existsSync(path.join(T, '.bench', OLD)) && fs.existsSync(path.join(T, '.bench', jXr)), 'an ended job past its fortnight: deleted by the sweep, the others kept');
    });
    await step('bench (SPEC 40): a restart keeps preflight\'s table and the raw traces; one past 7 days deleted by the sweep, its job kept', async () => {
      const pf = (await rq(RC.port, 'GET', '/api/bench/preflight')).json();
      ok(pf.rows.some(x => x.name === 'q3a') && pf.rows.some(x => x.name === 'q2s'), 'preflight\'s rows back after the restart (' + pf.rows.map(x => x.name).join(', ') + ')');
      const g = await rq(RC.port, 'GET', `/api/bench/jobs/${sysKeep}/systrace/1/raw`);
      ok(g.status === 200 && /RenderThread-1999/.test(zlib.gunzipSync(g.buf).toString()), 'a raw trace read back after the restart (' + g.status + ')');
      const o = (await rq(RC.port, 'GET', '/api/bench/jobs/' + SYS)).json();
      ok(o.state === 'done' && Array.isArray(o.sysraw) && !o.sysraw.length && !fs.existsSync(path.join(T, '.bench', SYS, 'systrace-0.txt.gz')) && fs.existsSync(path.join(T, '.bench', SYS, 'job.json')), 'a raw trace 8 days old: its file and entry deleted, the job kept (' + JSON.stringify(o.sysraw) + ')');
      ok((await rq(RC.port, 'GET', `/api/bench/jobs/${SYS}/systrace/0/raw`)).status === 404, 'and no longer read: 404');
      ok(/bench job 20261201-000000-sys1 systrace 0 raw deleted \(old\)/.test(RC.out), 'the log says it, by id, step and part');
    });
    await step('bench: one page listed is shown with the anonymous helper of its own kind only', async () => {
      await rq(RC.port, 'POST', '/api/bench/hello', { hs: 'phon0002', report: { device: 'phone' } });
      await rq(RC.port, 'GET', '/api/bench/next?role=adb&kind=phone&wait=0');
      await rq(RC.port, 'GET', '/api/bench/next?role=adb&kind=quest&wait=0');   // (the Quest's helper asked last)
      const st = (await rq(RC.port, 'GET', '/api/bench')).json(), h = st.headsets.find(x => x.hs === 'phon0002');
      ok(st.headsets.length !== 1 || (h && h.adb && h.adb.kind === 'phone' && h.adb.as === 'adb'), 'a phone page: the phone\'s anonymous helper, not the Quest\'s seen later (' + JSON.stringify(st.headsets.map(x => [x.hs, x.adb])) + ')');
      ok(st.headsets.length === 1, 'only that page listed on the restarted relay (' + st.headsets.length + ')');
    });
    await step('bench: after a restart, a page job with no word for 30 s is lost as a reloaded page of its headset asks; the adb helper\'s is not (SPEC 34.3)', async () => {
      ok((await rq(RC.port, 'GET', `/api/bench/next?hs=${HR}&xr=&wait=0&boot=1795850999000`)).status === 204, 'the reloaded page (another boot) asks: nothing for it');
      const p = (await rq(RC.port, 'GET', '/api/bench/jobs/' + LP)).json(), a = (await rq(RC.port, 'GET', '/api/bench/jobs/' + LA)).json();
      ok(p.state === 'failed' && p.lost === true, 'its page job, 40 s with no word: lost (' + p.state + ')');
      ok(a.state === 'running' && !a.lost, 'its adb helper\'s job, as old: still running (' + a.state + ')');
      await rq(RC.port, 'POST', `/api/bench/jobs/${LA}/result`, { hs: HR, ok: true, steps: [] });
    });
    await step('bench: the log says ids, states and counts, never a step, a result, a report or the password', async () => {
      const all = logText + RC.out;
      ok(/bench job \S+ queued 2 steps/.test(all) && /bench job \S+ taken by abcd1234/.test(all) && /bench job \S+ failed \d+/.test(all) && /bench abcd1234 listening/.test(all), 'the lines it may say are there');
      ok(!all.includes(SECRETSTEP) && !all.includes(SECRETCODE) && !all.includes(PASS) && !/networks-v232|"cmd"|cdk5/.test(all), 'no step field, script code, result, report or password');
      ok(!/SecretApp|BenchNet|RenderThread/.test(all) && /bench job \S+ systrace 1 raw \d+/.test(all) && /bench preflight 2 rows/.test(all), 'a raw trace and preflight said by id, step, part, size and rows: never a name from them (SPEC 40)');
    });
    RC.kill();
  } finally { fs.rmSync(T, { recursive: true, force: true }); }
}
// ---- the bench's rooms (tools/bench/SPEC.md 32): POST /api/bench/rooms only with --bench and the password, never through a
// main-site host; a bench room in no list, at most 4 at once, gone --bench-expire after it empties and --bench-life after it
// was made (a socket told 4004 bench); its mark kept through --keep and a restart; its code never made again as an ordinary
// room (410 bench), a file's bench room past its time not brought back (the test clock: times written into the file); the
// room and peer steps' fields, none of which carries a code. Called by benchSteps with its request helper and password
async function benchRoomSteps(rq, H, T, PASS) {
  const FMT = 'networks-64', HSR = 'room0001', ask = (P, body, headers) => rq(P.port, 'POST', '/api/bench/rooms', body, headers);
  const wsAt = (P, code, id, bench) => socket(`ws://127.0.0.1:${P.port}/api/ws?room=${code}&id=${id}${bench ? '&bench=1' : ''}&token=${PASS}`);
  const hello = { t: 'hello', name: 'Bench', kind: 'desktop', here: false, version: FMT, proto: 1 };
  const TR = fs.mkdtempSync(path.join(T, 'rooms-')), file = path.join(TR, 'keep', 'rooms.json');
  const args = ['--static', REPO, '--bench', '--token', PASS, '--notes', path.join(TR, 'notes'), '--keep', file, '--timeout', '5', '--ping', '0.5', '--quiet'];
  await step('bench rooms: POST /api/bench/rooms only on a relay with --bench, with the password, POST only, its body checked', async () => {
    const n = await rq(port, 'POST', '/api/bench/rooms', { hs: HSR, version: FMT }, {});
    ok(n.status === 404, 'a relay without --bench: 404 (' + n.status + ')');
    const A = await start(args.filter(a => a !== '--quiet'));
    try {
      ok((await ask(A, { hs: HSR, version: FMT }, {})).status === 401, 'no password: 401');
      ok((await rq(A.port, 'GET', '/api/bench/rooms')).status === 405, 'GET: 405');
      for (const [b, re, what] of [[{ version: FMT }, /^hs:/, 'no hs'], [{ hs: HSR, version: 'v1' }, /^version:/, 'a version not networks-<n>'], [{ hs: HSR, version: FMT, code: 'ABC' }, /^code: not a field/, 'a code asked for'],
        [{ hs: HSR, version: FMT, relay: 'wss://x' }, /^relay: not a field/, 'a relay named'], [{ hs: HSR, version: FMT, avoid: ['ABCD'] }, /^avoid:/, 'avoid not codes'], [[1], /hs, version/, 'not an object']]) {
        const r = await ask(A, b);
        ok(r.status === 400 && re.test(r.json().error || ''), what + ': 400 (' + r.status + ' ' + (r.json().error || '') + ')');
      }
      for (const [h, what] of [[{ Host: 'main.lab.lbi-netmed.com' }, 'Host main.lab'], [{ Host: 'Stories.LBI-netmed.com:443' }, 'Host stories (case, a port)'], [{ 'X-Forwarded-Host': 'x.example, main.lab.lbi-netmed.com' }, 'X-Forwarded-Host'],
        [{ Origin: 'https://stories.lbi-netmed.com' }, 'Origin of the main site']]) {
        const r = await ask(A, { hs: HSR, version: FMT }, { ...H, ...h });
        ok(r.status === 403 && /main site/.test(r.json().error || ''), 'through ' + what + ': 403 (' + r.status + ')');
      }
      ok((await rq(A.port, 'GET', '/api/bench')).json().rooms === 0, 'refused: no bench room made');
    } finally { await new Promise(r => { A.once('exit', r); A.kill('SIGTERM'); }); }
  });
  await step('bench rooms: made marked, in no list (rooms, near, health), at most 4 at once, its code never made again as an ordinary room; the mark through --keep and a restart', async () => {
    const A = await start(args.filter(a => a !== '--quiet'));
    let A2 = null, aOn = true;
    try {
      const avoid = ['AAA', 'BBB', 'CCC'], a = await ask(A, { hs: HSR, version: FMT, avoid }), j = a.json();
      ok(a.status === 201 && /^[A-Z]{3}$/.test(j.code) && j.version === FMT && j.bench === true && j.expire === 600 && j.life === 7200 && !avoid.includes(j.code), 'made: 201 { code, version, bench, expire 600, life 7200 }, not a code avoided (' + JSON.stringify(j) + ')');
      const code = j.code, g = (await rq(A.port, 'GET', '/api/rooms/' + code)).json();
      ok(g.bench === true && g.version === FMT && g.app === 'networks', 'GET /api/rooms/<code>: bench true, the page\'s version, app networks');
      const ord = (await rq(A.port, 'POST', '/api/rooms', { app: 'networks', version: FMT })).json().code;
      const mb = wsAt(A, code, 'bench-' + HSR, true), mo = wsAt(A, ord, 'p1');
      ok(!!(await mb.next(is('welcome'))) && !!(await mo.next(is('welcome'))), 'a member joins each');
      mb.send(hello); mo.send({ ...hello, name: 'P' });
      await sleep(200);
      const list = (await rq(A.port, 'GET', '/api/rooms')).json(), near = (await rq(A.port, 'GET', '/api/near')).json(), health = (await rq(A.port, 'GET', '/api/health', undefined, {})).json();
      ok(list.some(r => r.code === ord) && !list.some(r => r.code === code), 'GET /api/rooms: the ordinary room listed, the bench room not');
      ok(near.rooms.some(r => r.code === ord) && !near.rooms.some(r => r.code === code), 'GET /api/near: the ordinary room shown on the network, the bench room not (' + near.rooms.map(r => r.code).join() + ')');
      ok(health.rooms === 1 && (await rq(A.port, 'GET', '/api/bench')).json().rooms === 1, '/api/health counts the ordinary room only; GET /api/bench says 1 bench room');
      const t = await rq(A.port, 'POST', '/api/rooms', { code, app: 'networks', version: FMT });
      ok(t.status === 409 && t.json().bench === true, 'the ordinary create path with its code: 409 taken, bench true');
      const more = [];
      for (let i = 0; i < 4; i++) more.push(await ask(A, { hs: HSR, version: FMT }));
      ok(more.slice(0, 3).every(r => r.status === 201) && more[3].status === 429 && /at most 4 bench rooms/.test(more[3].json().error || ''), 'at most 4 at once: the fifth 429 (' + more.map(r => r.status).join() + ')');
      mb.ws.close(); mo.ws.close(); await mb.done; await mo.done;
      await new Promise(r => { A.once('exit', r); A.kill('SIGTERM'); });
      aOn = false;
      const kept = fs.readFileSync(file, 'utf8'), ko = JSON.parse(kept), row = ko.rooms.find(r => r.code === code);
      ok(row && row.bench && row.bench.hs === HSR && ko.rooms.filter(r => r.bench).length === 4 && !ko.rooms.find(r => r.code === ord).bench, 'the keep file: the four bench rooms carry bench { at, hs }, the ordinary room none');
      ok(!kept.includes(PASS), 'the keep file holds no password');
      A2 = await start(args);
      const g2 = (await rq(A2.port, 'GET', '/api/rooms/' + code)).json(), l2 = (await rq(A2.port, 'GET', '/api/rooms')).json();
      ok(g2.bench === true && !l2.some(r => r.code === code) && l2.some(r => r.code === ord), 'after a restart: still a bench room, still in no list');
      const t2 = await rq(A2.port, 'POST', '/api/rooms', { code, app: 'networks', version: FMT });
      ok(t2.status === 409 && t2.json().bench === true, 'and the ordinary create path still answers taken, bench');
      ok((await ask(A2, { hs: HSR, version: FMT })).status === 429, 'the cap counts the rooms read back');
    } finally {
      if (aOn) await new Promise(r => { A.once('exit', r); A.kill('SIGTERM'); });
      if (A2) await new Promise(r => { A2.once('exit', r); A2.kill('SIGTERM'); });
    }
  });
  await step('bench rooms: the test clock (times written into the keep file): a bench room past --bench-expire or --bench-life is not brought back, its code remembered: 410 bench to a lookup, a create and a socket (4004 bench)', async () => {
    const now = Date.now(), st = { 'st.a': { v: { story: 'hello', x: 0, z: 0, yaw: 0 }, seq: 1, by: 'x' } };
    fs.writeFileSync(file, JSON.stringify({ keep: 1, by: 'x', at: now, benchGone: { QQQ: now + 3600e3, QQP: now - 1000 }, rooms: [
      { code: 'BOL', app: 'networks', version: FMT, created: now - 11 * 60e3, seq: 1, empty: now - 11 * 60e3, keys: st, bench: { at: now - 11 * 60e3, hs: HSR } },
      { code: 'BLF', app: 'networks', version: FMT, created: now - 3 * 3600e3, seq: 1, empty: now - 60e3, keys: st, bench: { at: now - 3 * 3600e3, hs: HSR } },
      { code: 'BNW', app: 'networks', version: FMT, created: now - 5 * 60e3, seq: 1, empty: now - 5 * 60e3, keys: st, bench: { at: now - 5 * 60e3, hs: HSR } },
      { code: 'ORD', app: 'networks', version: FMT, created: now - 11 * 60e3, seq: 1, empty: now - 11 * 60e3, keys: st }] }));
    const C = await start(args);
    try {
      const look = async c => { const r = await rq(C.port, 'GET', '/api/rooms/' + c); return r.status + (r.json().bench ? ' bench' : ''); };
      ok(await look('BOL') === '410 bench', 'empty 11 minutes (past 10): not brought back, 410 bench (' + await look('BOL') + ')');
      ok(await look('BLF') === '410 bench', 'made 3 hours ago (past the 2 hours of --bench-life): not brought back, 410 bench');
      ok(await look('BNW') === '200 bench', 'empty 5 minutes: brought back, still a bench room');
      ok(await look('ORD') === '200', 'an ordinary room empty 11 minutes: brought back (6 hours), no mark');
      ok(await look('QQQ') === '410 bench' && await look('QQP') === '404', 'a code the file remembers as a bench room: 410 bench; one whose memory ran out: 404');
      for (const c of ['BOL', 'QQQ']) {
        const r = await rq(C.port, 'POST', '/api/rooms', { code: c, app: 'networks', version: FMT });
        ok(r.status === 410 && r.json().bench === true, 'bringing ' + c + ' back by the ordinary create path: 410 bench, never an ordinary room (' + r.status + ')');
      }
      const w = wsAt(C, 'BOL', 'p1'), e = await w.next(is('error'));
      await w.done;
      ok(e && e.code === 'bench' && w.closed.code === 4004, 'a socket to it: error bench, closed 4004 (' + JSON.stringify(e) + ' ' + JSON.stringify(w.closed) + ')');
      const codes = [];
      for (let i = 0; i < 30; i++) { const c = (await rq(C.port, 'POST', '/api/rooms', { app: 'networks', version: FMT })).json().code; if (c) codes.push(c); }
      ok(codes.length === 30 && !codes.some(c => ['BOL', 'BLF', 'QQQ'].includes(c)), 'new ordinary rooms never take a remembered bench code');
    } finally { await new Promise(r => { C.once('exit', r); C.kill('SIGTERM'); }); }
    const kept = JSON.parse(fs.readFileSync(file, 'utf8'));
    ok(kept.benchGone && kept.benchGone.BOL > now && kept.benchGone.QQQ > now && !('QQP' in kept.benchGone), 'the codes remembered are written back to the file');
  });
  await step('bench rooms: gone --bench-expire after it empties, and --bench-life after it was made (its member told 4004 bench); an ordinary room stays', async () => {
    const B = await start(['--static', REPO, '--bench', '--token', PASS, '--notes', path.join(TR, 'notes2'), '--bench-expire', '1', '--bench-life', '4', '--timeout', '30']);
    try {
      const ord = (await rq(B.port, 'POST', '/api/rooms', { app: 'networks', version: FMT })).json().code;
      const a = (await ask(B, { hs: HSR, version: FMT })).json().code;
      let s = 0;
      for (let i = 0; i < 40 && s !== 410; i++) { await sleep(200); s = (await rq(B.port, 'GET', '/api/rooms/' + a)).status; }
      ok(s === 410 && new RegExp(a + ' expired \\(a bench room\\)').test(B.out), 'never joined: gone within 1 s and a little, 410, the log says so');
      const c = (await rq(B.port, 'POST', '/api/rooms', { code: a, app: 'networks', version: FMT }));
      ok(c.status === 410 && c.json().bench === true, 'its code then refused to the ordinary create path: 410 bench');
      const b = (await ask(B, { hs: HSR, version: FMT })).json().code, m = wsAt(B, b, 'bench-' + HSR, true);
      ok(!!(await m.next(is('welcome'))), 'a member joins the next one');
      // (builder B: a bench room takes only a socket that says bench=1, and such a socket no ordinary room)
      // (fixer: each close waited for 3 s at most, so a relay without the rule fails here instead of hanging)
      const w0 = wsAt(B, b, 'worn1'), e0 = await w0.next(is('error'));
      await w0.closedIn(3000);
      const w1 = wsAt(B, ord, 'bench-x', true), e1 = await w1.next(is('error'));
      await w1.closedIn(3000);
      ok(e0 && e0.code === 'bench' && w0.closed && w0.closed.code === 4004 && e1 && e1.code === 'bench' && w1.closed && w1.closed.code === 4004, 'a socket without bench=1 to a bench room, and one with it to an ordinary room: error bench, closed 4004 (' + JSON.stringify([e0, w0.closed, e1, w1.closed]) + ')');
      m.send(hello);
      const e = await m.next(is('error'), 7000);
      await m.closedIn(2000);
      ok(e && e.code === 'bench' && m.closed && m.closed.code === 4004 && (await rq(B.port, 'GET', '/api/rooms/' + b)).status === 410, 'joined: told and closed 4004 bench after --bench-life, then gone (' + JSON.stringify(e) + ' ' + JSON.stringify(m.closed) + ')');
      ok((await rq(B.port, 'GET', '/api/rooms/' + ord)).status === 200, 'the ordinary room, empty all along, is still there');
      ok(!B.out.includes(PASS) && /created \(a bench room for room0001, networks-64\)/.test(B.out), 'the log: the created line, no password');
    } finally { await new Promise(r => { B.once('exit', r); B.kill('SIGTERM'); }); }
  });
  await step('bench rooms: the room and peer steps\' fields (SPEC 32.4): none carries a code; by hand only, in AR, as is; room keep only just before a last reload; a reload in the middle refused', async () => {
    const P = await start(['--static', REPO, '--bench', '--token', PASS, '--notes', path.join(TR, 'notes3'), '--quiet']);
    try {
      const job = (steps, more = {}) => rq(P.port, 'POST', '/api/bench/jobs', { need: 'ar', view: 'asis', steps, ...more });
      const plan = JSON.parse(fs.readFileSync(path.join(REPO, 'bench', 'plans', 'rooms.json'), 'utf8'));
      const cut = plan.steps.findIndex(x => x.cmd === 'reload') + 1;
      const ids = [];
      for (const part of [plan.steps.slice(0, cut), plan.steps.slice(cut)]) {
        const r = await rq(P.port, 'POST', '/api/bench/jobs', { ...plan, steps: part });
        ok(r.status === 201, 'bench/plans/rooms.json\'s part of ' + part.length + ' steps: taken (' + r.status + ' ' + (r.json().error || '') + ')');
        if (r.json().id) ids.push(r.json().id);
      }
      for (const id of ids) await rq(P.port, 'POST', `/api/bench/jobs/${id}/cancel`, {});
      const bad = [
        [[{ cmd: 'room', do: 'join', code: 'ABC' }], /code: not a field of room/, 'room join with a code'],
        [[{ cmd: 'room', do: 'join', relay: 'wss://x' }], /relay: not a field of room/, 'room join with a relay'],
        [[{ cmd: 'peer', do: 'make', token: 'x' }], /token: not a field of peer/, 'peer make with a token'],
        [[{ cmd: 'peer', do: 'make', story: 'hello' }], /story: not a field of peer make/, 'peer make with a story'],
        [[{ cmd: 'peer', do: 'at', story: 'hello' }], /\.id:/, 'peer at without an id'],
        [[{ cmd: 'peer', do: 'at', story: 'ABC def', id: 'b1' }], /\.story:/, 'peer at with no story key'],
        [[{ cmd: 'peer', do: 'move', id: 'b1', dist: 0 }], /\.dist:/, 'peer move by 0'],
        [[{ cmd: 'peer', do: 'seen', want: { code: 'ABC' } }], /want\.code/, 'peer seen wanting a code'],
        [[{ cmd: 'peer', do: 'eval' }], /\.do: make, again, at, move, clear, seen/, 'an unknown peer do'],
        [[{ cmd: 'room', do: 'script' }], /\.do: home, join, wait/, 'an unknown room do'],
        [[{ cmd: 'room', do: 'wait', until: 'never' }], /\.until: idle, joined/, 'room wait for an unknown condition'],
        [[{ cmd: 'room', do: 'wait', until: 'joined', sec: 500 }], /\.sec: 1 to 120/, 'room wait too long'],
        [[{ cmd: 'room', do: 'check', want: { code: 'ABC' } }], /want\.code: one of/, 'room check of a code'],
        [[{ cmd: 'room', do: 'check', want: { story: 'x'.repeat(41) } }], /want\.story/, 'room check with a long value'],
        [[{ cmd: 'room', do: 'check', want: Object.fromEntries(['joined', 'via', 'status', 'welcomed', 'joinHow', 'endWhy', 'net', 'rstate', 'src', 'aligned', 'here', 'inRoom', 'away'].map(k => [k, true])) }], /1 to 12/, 'room check of 13 fields'],
        [[{ cmd: 'room', do: 'keep', sec: 10 }, { cmd: 'reload' }], /\.sec: 30 to 600/, 'room keep for 10 s'],
        [[{ cmd: 'room', do: 'keep' }, { cmd: 'report' }], /room keep only just before a last reload/, 'room keep not before a reload'],
        [[{ cmd: 'room', do: 'keep' }, { cmd: 'report' }, { cmd: 'reload' }], /room keep only just before a last reload/, 'room keep two before the reload'],
        [[{ cmd: 'reload' }, { cmd: 'report' }], /reload is a job's last step only/, 'a reload in the middle'],
        // (v295, SPEC 32.10: room calibrate's by and sec; no field beyond them; a check's saved a plain value)
        [[{ cmd: 'room', do: 'calibrate', by: 'menu' }], /\.by: hand or spots/, 'room calibrate by menu'],
        [[{ cmd: 'room', do: 'calibrate', sec: 99 }], /\.sec: 1 to 30/, 'room calibrate waiting 99 s'],
        [[{ cmd: 'room', do: 'calibrate', guide: false }], /guide: not a field of room/, 'room calibrate with a guide field'],
        [[{ cmd: 'room', do: 'wait', until: 'aligned', by: 'hand' }], /by: not a field of room wait/, 'room wait with a by'],
        [[{ cmd: 'room', do: 'check', want: { saved: {} } }], /want\.saved: one of/, 'room check of saved as an object'],
      ];
      for (const [steps, re, what] of bad) { const r = await job(steps); ok(r.status === 400 && re.test(r.json().error || ''), what + ': 400 (' + r.status + ' ' + (r.json().error || '') + ')'); }
      for (const [more, re, what] of [[{ from: 'auto' }, /automatic plan never holds a room/, 'from auto'], [{ view: 'fixed' }, /view: asis/, 'view fixed'], [{ need: 'xr' }, /need: ar/, 'need xr'], [{ need: 'vr' }, /need: ar/, 'need vr']]) {
        const r = await job([{ cmd: 'room', do: 'state' }], more);
        ok(r.status === 400 && re.test(r.json().error || ''), 'a room job ' + what + ': 400 (' + (r.json().error || r.status) + ')');
      }
      const g = await job([{ cmd: 'room', do: 'home' }, { cmd: 'room', do: 'state' }, { cmd: 'room', do: 'calibrate' }, { cmd: 'room', do: 'calibrate', by: 'spots', sec: 30, soft: true },
        { cmd: 'room', do: 'check', want: { saved: 'bench', anchors: 0 } }, { cmd: 'peer', do: 'at', story: 'all', id: 'a-1', sec: 5 }, { cmd: 'room', do: 'keep', until: 'none', sec: 30 }, { cmd: 'reload' }]);
      ok(g.status === 201, 'a good one: taken (' + (g.json().error || g.status) + ')');
      if (g.json().id) await rq(P.port, 'POST', `/api/bench/jobs/${g.json().id}/cancel`, {});
    } finally { await new Promise(r => { P.once('exit', r); P.kill('SIGTERM'); }); }
  });
}
// ---- the bench's crowd (v296, tools/bench/SPEC.md 33): relay/crowd.mjs's people by themselves (deterministic, in their
// bands), then the crowd message in a bench room on a relay of its own: only the room's peer may send it, n checked, the
// members list, the presences (15 a second each, their shape), none to the peer, a change in place, its figures, GET
// /api/bench, and every end (n 0, the peer gone, its life, --bench-life); the steps' fields and the plan last
async function benchCrowdSteps(rq, H, T, PASS) {
  const C = await import('./crowd.mjs');
  const FMT = 'networks-64', HSC = 'crowd001', TC = fs.mkdtempSync(path.join(T, 'crowd-'));
  const wsAt = (P, code, id, bench) => socket(`ws://127.0.0.1:${P.port}/api/ws?room=${code}&id=${id}${bench ? '&bench=1' : ''}&token=${PASS}`);
  const hello = (name, kind = 'ar') => ({ t: 'hello', name, kind, here: false, version: FMT, proto: 1 });
  const isP = k => m => m.t === 'fx' && typeof m.k === 'string' && m.k.startsWith('p.crowd-') && (!k || m.k === k);
  const crowdOf = list => (list || []).filter(x => /^crowd-\d\d$/.test(x.id));
  const drain = c => { c.q.length = 0; };
  await step('bench crowd: relay/crowd.mjs: its fields checked, the same people every run, each in its band (front, ring, the other circles), walking under 1 m/s, a presence under 400 bytes', async () => {
    for (const [m, re, what] of [[{ t: 'crowd', n: 65 }, /^n: 0 to 64/, 'n 65'], [{ t: 'crowd', n: 1.5 }, /^n:/, 'n 1.5'], [{ t: 'crowd' }, /^n:/, 'no n'], [{ t: 'crowd', n: 4, x: 1 }, /^x: not a field/, 'an unknown field'],
      [{ t: 'crowd', n: 4, layout: 'grid' }, /^layout/, 'layout grid'], [{ t: 'crowd', n: 4, mine: 2 }, /^mine/, 'mine 2'], [{ t: 'crowd', n: 4, life: 5 }, /^life/, 'life 5'], [{ t: 'crowd', n: 4, at: [0] }, /^at/, 'at of one number'],
      [{ t: 'crowd', n: 4, st: 'a b' }, /^st/, 'st with a space'], [{ t: 'crowd', n: 4, seed: -1 }, /^seed/, 'seed -1'], [{ t: 'crowd', n: 4, cid: 'x'.repeat(33) }, /^cid/, 'a long cid']]) {
      const p = C.parseCrowd(m);
      ok(p.error && re.test(p.error), 'parseCrowd ' + what + ': ' + (p.error || 'taken'));
    }
    const d = C.parseCrowd({ t: 'crowd', n: 3 }).c;
    ok(d && d.life === 600 && d.mine === 1 && d.walk === 0.3 && d.here === 0 && d.layout === 'front' && d.seed === 1 && d.at.join() === '0,0' && d.yaw === 0 && d.st === '', 'the defaults for every field not given: ' + JSON.stringify(d));
    const c = { ...C.parseCrowd({ t: 'crowd', n: 64, at: [1, -2], yaw: 0.7, st: 'c1', mine: 1, walk: 0.3, here: 0.25, seed: 7 }).c };
    const a = C.crowdPose(c, 5, 12.3, 1000), b = C.crowdPose(c, 5, 12.3, 1000);
    ok(JSON.stringify(a) === JSON.stringify(b) && JSON.stringify(C.crowdMembers(c, FMT, 1)) === JSON.stringify(C.crowdMembers(c, FMT, 1)), 'the same settings, person and time: the same presence and the same list');
    const L = C.crowdMembers(c, FMT, 1);
    ok(L.length === 64 && new Set(L.map(x => x.id)).size === 64 && L[0].id === 'crowd-01' && L[63].id === 'crowd-64' && L.every(x => /^#[0-9a-f]{6}$/.test(x.color) && /^Crowd \d\d$/.test(x.name) && (x.kind === 'ar' || x.kind === 'vr')), 'the list: crowd-01 to crowd-64, names, colours, kinds');
    ok(L.filter(x => x.here).length === 16, 'here 0.25 of 64: 16 here (' + L.filter(x => x.here).length + ')');
    const dist = (p, x, z) => Math.hypot(p.head[0] - x, p.head[2] - z);
    const off = (p, x, z, yaw) => { let v = Math.atan2(-(p.head[0] - x), -(p.head[2] - z)) - yaw; while (v > Math.PI) v -= 2 * Math.PI; while (v < -Math.PI) v += 2 * Math.PI; return Math.abs(v) * 180 / Math.PI; };
    let bad = [], fast = 0, big = 0, walkers = 0;
    for (const layout of ['front', 'ring']) for (const mine of [1, 0.25]) {
      const k = { ...c, layout, mine }, nm = Math.round(64 * mine);
      for (let i = 0; i < 64; i++) for (const t of [0, 3.3, 17.9, 61]) {
        const p = C.crowdPose(k, i, t, 1000), r = C.roleOf(k, i), D = dist(p, 1, -2), O = off(p, 1, -2, 0.7);
        if (JSON.stringify(p).length > big) big = JSON.stringify(p).length;
        if (!(p.head.length === 7 && p.hands.length === 2 && p.g.length === 2 && p.hands.every(x => x.length === 7) && p.g.every(x => x.length === 7) && p.sp === '' && p.al === '' && p.ts === 1000)) bad.push('shape ' + i);
        if (!(p.head[1] > 1.5 && p.head[1] < 1.85)) bad.push(`eye ${i} ${p.head[1]}`);
        if (Math.abs(Math.hypot(p.head[3], p.head[4], p.head[5], p.head[6]) - 1) > 0.002) bad.push('quat ' + i);
        if (r.mine !== (i < nm) || (r.mine ? p.st !== 'c1' : !/^crowd-[abc]$/.test(p.st))) bad.push(`st ${i} ${p.st}`);
        if (r.mine && layout === 'front' && !(D > 0.8 && D < 7.5 && O < 75)) bad.push(`front ${i} ${D.toFixed(2)} m ${O.toFixed(0)} deg`);
        if (r.mine && layout === 'ring' && !(D > 1.3 && D < 3.1)) bad.push(`ring ${i} ${D.toFixed(2)} m`);
        if (!r.mine && !(D > 5 && D < 9)) bad.push(`other ${i} ${D.toFixed(2)} m`);
        if (r.walk) {
          walkers++;
          const q = C.crowdPose(k, i, t + 0.05, 1000), v = Math.hypot(q.head[0] - p.head[0], q.head[2] - p.head[2]) / 0.05;
          if (v > 1) fast++;
        }
      }
    }
    ok(!bad.length, 'every presence in its band and shape (' + bad.slice(0, 6).join('; ') + ')');
    ok(walkers > 0 && fast === 0, 'the walkers under 1 m/s (' + fast + ' of ' + walkers + ' samples over)');
    ok(big > 200 && big < 400, 'a presence\'s JSON at most ' + big + ' bytes');
    const fr = C.crowdMembers({ ...c, mine: 1, walk: 0.3, here: 0, n: 40 }, FMT, 1);
    ok(fr.length === 40 && fr.filter(x => x.here).length === 0, 'here 0: nobody here');
    // (the timer's schedule, v296 review: on time one period on; after a stall of 300 ms none made up, each on its own phase)
    const E = 1000 / 15, ph = Array.from({ length: 40 }, (_, i) => 5000 + ((i * 0.618034) % 1) * E);
    ok(ph.every(a => Math.abs(C.nextAt(a, a + 3, E) - (a + E)) < 1e-9), 'nextAt on time: one period on');
    const late = ph.map(a => C.nextAt(a, a + 300, E)), bad2 = late.filter((t, i) => { const a = ph[i], now = a + 300, k = (t - a) / E; return !(t > now && t <= now + E + 1e-9 && Math.abs(k - Math.round(k)) < 1e-6); });
    ok(!bad2.length && new Set(late.map(t => Math.round(t))).size > 30, 'nextAt after a 300 ms stall: the next after now, on its own phase, none made up, the 40 still spread (' + bad2.length + ' off, ' + new Set(late.map(t => Math.round(t))).size + ' times)');
  });
  const R = await start(['--static', REPO, '--bench', '--token', PASS, '--notes', path.join(TC, 'notes'), '--timeout', '30', '--ping', '0.5']);
  try {
    const code = (await rq(R.port, 'POST', '/api/bench/rooms', { hs: HSC, version: FMT })).json().code;
    const pr = wsAt(R, code, 'bench-' + HSC, true), hd = wsAt(R, code, 'page1', true);
    await pr.next(is('welcome')); await hd.next(is('welcome'));
    pr.send(hello('Bench', 'desktop')); hd.send(hello('Quest'));
    await sleep(200);
    await step('bench crowd: only the bench room\'s own peer may ask; an ordinary room, the page\'s socket and a relay without --bench answer unknown t; n past 64 and a bad field refused, nothing started', async () => {
      drain(hd);
      hd.send({ t: 'crowd', cid: 'h1', n: 4 });
      const e1 = await hd.next(is('error'));
      ok(e1 && e1.code === 'bad' && /unknown t "crowd"/.test(e1.text) && e1.cid === null, 'from the page\'s own socket in the bench room: unknown t (' + JSON.stringify(e1) + ')');
      const ord = (await rq(R.port, 'POST', '/api/rooms', { app: 'networks', version: FMT })).json().code;
      const o = wsAt(R, ord, 'bench-' + HSC);
      await o.next(is('welcome')); o.send(hello('Bench', 'desktop'));
      o.send({ t: 'crowd', cid: 'o1', n: 4 });
      const e2 = await o.next(is('error'));
      ok(e2 && e2.code === 'bad' && /unknown t/.test(e2.text), 'the peer\'s id in an ordinary room: unknown t (' + JSON.stringify(e2) + ')');
      o.ws.close(); await o.done;
      const p0 = client(await newRoom({ app: 'networks', version: FMT }), 'bench-' + HSC);
      await p0.next(is('welcome'));
      p0.send({ t: 'crowd', n: 4 });
      const e3 = await p0.next(is('error'));
      ok(e3 && e3.code === 'bad' && /unknown t/.test(e3.text), 'a relay without --bench: unknown t');
      p0.ws.close(); await p0.done;
      for (const [m, re, what] of [[{ n: 65 }, /n: 0 to 64/, 'n 65'], [{ n: 4, eval: 1 }, /eval: not a field/, 'an unknown field'], [{ n: 4, layout: 'grid' }, /layout/, 'layout grid']]) {
        pr.send({ t: 'crowd', cid: 'x' + what, ...m });
        const e = await pr.next(is('error'));
        ok(e && e.code === 'bad' && e.cid === 'x' + what && re.test(e.text) && /^bad crowd: /.test(e.text), what + ': refused with its cid (' + JSON.stringify(e) + ')');
      }
      pr.send({ t: 'crowd', cid: 'z'.repeat(100), n: 4 });
      const el = await pr.next(is('error'));
      ok(el && el.code === 'bad' && el.cid === 'z'.repeat(32) && /^bad crowd: cid/.test(el.text), 'a cid of 100 characters: refused, echoed cut to 32 (' + JSON.stringify(el).slice(0, 160) + ')');
      // (the crowd's own ids: no socket may join a bench room as one of its people)
      const cw = wsAt(R, code, 'crowd-01', true), ce = await cw.next(is('error')), cc = await cw.closedIn(2000);
      ok(ce && ce.code === 'bad' && /crowd- ids/.test(ce.text) && cc && cc.code === 4000, 'a socket joining the bench room as crowd-01: refused, closed 4000 (' + JSON.stringify([ce, cc]) + ')');
      ok(await hd.none(isP(), 300) && !(await rq(R.port, 'GET', '/api/bench')).json().crowds.length, 'nothing started: no presence, no crowd listed');
    });
    let t40 = 0, cpu40 = null;
    await step('bench crowd: 40 at the circle: answered on, the members list holds them (names, colours, kinds), 15 presences a second each to the page, spread over the period, its shape, none to the peer; GET /api/bench lists it and the relay\'s CPU', async () => {
      drain(hd); drain(pr);
      cpu40 = (await rq(R.port, 'GET', '/api/bench')).json().cpu;
      pr.send({ t: 'crowd', cid: 'a1', n: 40, at: [0.5, -0.5], yaw: 0.3, st: 'c1', mine: 1, walk: 0.3, here: 0, layout: 'front', seed: 1 });
      const a = await pr.next(is('crowd'));
      t40 = Date.now();
      ok(a && a.cid === 'a1' && a.on === true && a.n === 40 && a.stats === null, 'answered { crowd, cid, on, n 40, stats null } (' + JSON.stringify(a) + ')');
      const mem = await hd.next(is('members', m => crowdOf(m.members).length === 40));
      const cm = mem ? crowdOf(mem.members) : [];
      ok(mem && mem.members.length === 42 && cm[0].id === 'crowd-01' && cm.every(x => /^Crowd \d\d$/.test(x.name) && x.color && (x.kind === 'ar' || x.kind === 'vr') && x.version === FMT && x.here === false), 'the page\'s members list: 42 (the page, the peer, 40), each named, coloured, ar or vr, the room\'s version');
      await sleep(400);
      drain(hd); drain(pr);
      await sleep(4000);
      // (on the relay's clock, each presence's ts: a person's rate over 4 s, and how many went in one tick of the timer)
      const got = hd.q.filter(isP()), per = new Map(), ticks = new Map();
      for (const m of got) { if (!per.has(m.k)) per.set(m.k, []); per.get(m.k).push(m.v.ts); ticks.set(m.v.ts, (ticks.get(m.v.ts) || 0) + 1); }
      const rates = [...per.values()].map(a => (a.length - 1) * 1000 / Math.max(1, a[a.length - 1] - a[0])), mean = rates.reduce((x, y) => x + y, 0) / Math.max(1, rates.length);
      const lo = Math.min(...rates), hi = Math.max(...rates);
      ok(per.size === 40 && mean >= 14.5 && mean <= 15.5 && lo > 13.5 && hi < 16.5, `each of the 40 at 15 a second over 4 s (${per.size} heard, mean ${mean.toFixed(2)}, ${lo.toFixed(2)} to ${hi.toFixed(2)} a second)`);
      // (spread: 40 over a 66.7 ms period is about 6 a 10 ms tick; one phase for all would be 40 a tick)
      const sizes = [...ticks.values()], crowded = sizes.filter(k => k > Math.ceil(2 * 40 / 7)).reduce((x, y) => x + y, 0);
      ok(got.length > 0 && crowded / got.length < 0.2, `spread over the period: ${(100 * crowded / Math.max(1, got.length)).toFixed(1)} % sent in ticks of more than ${Math.ceil(2 * 40 / 7)} (${ticks.size} ticks, at most ${Math.max(...sizes)} in one)`);
      const m = got[got.length - 1], v = m && m.v;
      ok(v && m.by === m.k.slice(2) && v.st === 'c1' && v.head.length === 7 && v.hands.length === 2 && v.g.length === 2 && Math.abs(v.ts - Date.now()) < 2000 && v.sp === '' && v.al === '' && !('bv' in v) && !('lu' in v), 'a presence: by its id, at c1, head, two hands and grips, ts on the relay\'s clock, no bv or lu (' + JSON.stringify(v).slice(0, 160) + ')');
      ok(!pr.q.some(isP()), 'the peer heard none of them (' + pr.q.filter(isP()).length + ')');
      const g = (await rq(R.port, 'GET', '/api/bench')).json(), cr = g.crowds && g.crowds[0];
      ok(g.crowds.length === 1 && cr.hs === HSC && cr.n === 40 && cr.layout === 'front' && cr.mine === 1 && cr.left > 590 && !JSON.stringify(g.crowds).includes(code), 'GET /api/bench: the crowd by its headset, n, layout, mine, life left, never the room\'s code (' + JSON.stringify(g.crowds) + ')');
      ok(g.cpu && g.cpu.ms > 0 && g.cpu.up > 0 && g.cpu.rss > 0, 'GET /api/bench: the relay\'s cpu { ms, up, rss } (' + JSON.stringify(g.cpu) + ')');
    });
    await step('bench crowd: a change in place (40 to 10, ring): the first ten keep their ids, the stretch\'s figures answered (frames, what each member got, none passed by, the relay\'s CPU); n 0 stops it, the list back to two, no more presences', async () => {
      drain(hd); drain(pr);
      pr.send({ t: 'crowd', cid: 'a2', n: 10, at: [0.5, -0.5], yaw: 0.3, st: 'c1', layout: 'ring' });
      const a = await pr.next(is('crowd')), S = a && a.stats, el = (Date.now() - t40) / 1000;
      const cpuB = (await rq(R.port, 'GET', '/api/bench')).json().cpu, dCpu = cpu40 && cpuB ? cpuB.ms - cpu40.ms : -1;
      ok(a && a.cid === 'a2' && a.on && a.n === 10 && S && S.n === 40 && S.members === 1 && S.frames > 40 * 15 * (el - 1) && S.sent === S.frames && S.skipped === 0 && S.skippedAll === 0 && S.bytes > S.frames * 200 && S.kbps > 0 && S.sec > 1 && S.lagP95 >= 0,
        'answered on, n 10, the stretch before: ' + JSON.stringify(S));
      // (the stretch's CPU: the whole relay's, user and system, so within what GET /api/bench saw over a span round it; the
      // little outside the stretch is two GETs and the two crowd messages. System time is about a seventh of it here, so a
      // figure that left it out would still pass: this guards against none or a wrong scale)
      ok(S && S.cpuMs > 0 && dCpu > 0 && S.cpuMs <= dCpu + 2 && S.cpuMs >= 0.6 * dCpu - 3 && Math.abs(S.cpuPct - S.cpuMs / (S.sec * 10)) < 0.2, `the stretch's CPU ${S && S.cpuMs} ms (${S && S.cpuPct} % of a core) within GET /api/bench's ${dCpu} ms round it`);
      const mem = await hd.next(is('members', m => crowdOf(m.members).length === 10));
      ok(mem && crowdOf(mem.members).map(x => x.id).join() === Array.from({ length: 10 }, (_, i) => C.idOf(i)).join(), 'the list: crowd-01 to crowd-10');
      await sleep(500); drain(hd);
      await sleep(1000);
      const ks = new Set(hd.q.filter(isP()).map(m => m.k));
      ok(ks.size === 10 && [...ks].every(k => +k.slice(-2) <= 10), 'only the ten heard after the change (' + ks.size + ')');
      pr.send({ t: 'crowd', cid: 'a3', n: 0 });
      const z = await pr.next(is('crowd'));
      ok(z && z.cid === 'a3' && z.on === false && z.n === 0 && z.why === 'stopped' && z.stats && z.stats.n === 10, 'n 0: answered off, stopped, the last stretch\'s figures (' + JSON.stringify(z) + ')');
      const back = await hd.next(is('members', m => !crowdOf(m.members).length));
      ok(back && back.members.length === 2, 'the members list back to the page and the peer');
      await sleep(200); drain(hd);
      ok(await hd.none(isP(), 500), 'no presence after it stopped');
      pr.send({ t: 'crowd', cid: 'a4', n: 0 });
      const z2 = await pr.next(is('crowd'));
      ok(z2 && z2.on === false && z2.stats === null && !(await rq(R.port, 'GET', '/api/bench')).json().crowds.length, 'n 0 with no crowd: off, no figures, none listed');
      ok(/crowd of 40 \(bench\)/.test(R.out) && /crowd of 10 \(bench, changed\)/.test(R.out) && /crowd ended \(stopped\): \d+ presences, [\d.]+ MB, 0 passed by, cpu \d+ ms/.test(R.out) && !R.out.includes(PASS), 'the log: started, changed, ended with its totals; no password');
    });
    await step('bench crowd: a member that does not read: its presences passed by once it is 64 KB behind (each member\'s figure, the end line, its own passed-by line), the page that reads gets them all', async () => {
      // (a socket of its own that stops reading after its welcome: the kernel's buffers fill, then the relay's backlog)
      const sl = await raw(`/api/ws?room=${code}&id=slow1&bench=1&token=${PASS}`, { at: R.port });
      ok(!!(await sl.wait(f => f.op === 1 && /"t":"welcome"/.test(f.payload.toString()), 3000)), 'the slow member welcomed');
      sl.s.pause();
      drain(hd); drain(pr);
      pr.send({ t: 'crowd', cid: 's1', n: 64, st: 'c1', layout: 'ring' });
      ok(!!(await pr.next(is('crowd', x => x.cid === 's1' && x.on))), 'a crowd of 64');
      // (the buffers filled faster than the crowd's 290 KB a second would: twenty writes of 200 KB the room passes to all,
      // never passed by, about 4 MB, then the key taken away)
      const big = 'x'.repeat(200 * 1024);
      for (let k = 0; k < 20; k++) hd.send({ t: 'set', batch: [['fill', { k, big }]], cid: 'f' + k });
      hd.send({ t: 'set', batch: [['fill', null]], cid: 'f-' });
      let sk = 0;
      for (const end = Date.now() + 25000; Date.now() < end && !sk; await sleep(250)) { const g = (await rq(R.port, 'GET', '/api/bench')).json(); sk = g.crowds[0] ? g.crowds[0].skipped : 0; drain(hd); }
      ok(sk > 0, 'GET /api/bench: presences passed by (' + sk + ')');
      await sleep(1000); drain(hd);
      await sleep(1000);
      const k1 = new Set(hd.q.filter(isP()).map(m => m.k));
      ok(k1.size === 64, 'the page that reads still hears all 64 (' + k1.size + ')');
      pr.send({ t: 'crowd', cid: 's2', n: 0 });
      const z = await pr.next(is('crowd', x => x.cid === 's2')), S = z && z.stats;
      ok(S && S.members === 2 && S.skippedAll > 0 && S.skipped === Math.round(S.skippedAll / 2) && S.sent > 0 && S.sent + S.skipped <= S.frames + 1, 'the stretch: two members, passed by counted (all ' + (S && S.skippedAll) + ', each ' + (S && S.skipped) + '), each member\'s sent and passed by within the frames made (' + JSON.stringify(S) + ')');
      await sleep(1000);   // (the relay's tick says each member's passed by: every --ping 0.5 s here)
      ok(/crowd ended \(stopped\): \d+ presences, [\d.]+ MB, [1-9]\d* passed by/.test(R.out) && /passed by \d+ presence fx for slow1 \(its connection backed up\)/.test(R.out), 'the log: the end line\'s passed by, and the slow member\'s own passed-by line');
      sl.s.destroy();
      ok(!!(await hd.next(is('members', m => !m.members.some(x => x.id === 'slow1')), 5000)), 'the slow member gone');
    });
    await step('bench crowd: the peer back on a new socket under its id (the same page again) keeps the crowd; the peer gone ends it (the list told); its life ends it by itself (the peer told: time, with its figures)', async () => {
      pr.send({ t: 'crowd', cid: 'b1', n: 5, st: 'c1' });
      await pr.next(is('crowd'));
      await hd.next(is('members', m => crowdOf(m.members).length === 5));
      const pa = wsAt(R, code, 'bench-' + HSC, true);
      ok(!!(await pa.next(is('welcome'))), 'the peer again, on a new socket');
      pa.send(hello('Bench', 'desktop'));
      const old = await pr.closedIn(3000);
      await sleep(500); drain(hd);
      await sleep(500);
      ok(old && old.code === 4008 && (await rq(R.port, 'GET', '/api/bench')).json().crowds.length === 1 && new Set(hd.q.filter(isP()).map(m => m.k)).size === 5, 'the old socket replaced (4008), the crowd plays on (' + JSON.stringify(old) + ')');
      pa.ws.close(); await pa.done;
      const m = await hd.next(is('members', m => !crowdOf(m.members).length && m.members.length === 1));
      ok(!!m && /crowd ended \(gone\)/.test(R.out) && !(await rq(R.port, 'GET', '/api/bench')).json().crowds.length, 'the peer left: the crowd gone from the list and the relay');
      const p2 = wsAt(R, code, 'bench-' + HSC, true);
      await p2.next(is('welcome')); p2.send(hello('Bench', 'desktop'));
      p2.send({ t: 'crowd', cid: 'b2', n: 3, life: 10 });
      ok(!!(await p2.next(is('crowd', x => x.cid === 'b2' && x.on))), 'a crowd with a life of 10 s');
      const e = await p2.next(is('crowd', x => x.on === false), 13000);
      ok(e && e.why === 'time' && e.cid === undefined && e.stats && e.stats.n === 3 && e.stats.frames > 3 * 15 * 8, 'after 10 s: off by itself, why time, its figures (' + JSON.stringify(e) + ')');
      ok(!!(await hd.next(is('members', m => !crowdOf(m.members).length))), 'the page told the crowd went');
      p2.ws.close(); await p2.done;
    });
    hd.ws.close(); await hd.done;
  } finally { await new Promise(r => { R.once('exit', r); R.kill('SIGTERM'); }); }
  await step('bench crowd: --bench-life ends the room and its crowd with it', async () => {
    const B = await start(['--static', REPO, '--bench', '--token', PASS, '--notes', path.join(TC, 'notes2'), '--bench-life', '3', '--timeout', '30']);
    try {
      const code = (await rq(B.port, 'POST', '/api/bench/rooms', { hs: HSC, version: FMT })).json().code;
      const p = wsAt(B, code, 'bench-' + HSC, true);
      await p.next(is('welcome')); p.send(hello('Bench', 'desktop'));
      p.send({ t: 'crowd', cid: 'l1', n: 8 });
      ok(!!(await p.next(is('crowd', x => x.on))), 'a crowd of 8');
      await p.closedIn(6000);
      await sleep(300);
      ok(p.closed && p.closed.code === 4004 && /crowd ended \((gone|room gone)\)/.test(B.out) && !(await rq(B.port, 'GET', '/api/bench')).json().crowds.length, 'the room closed 4004 after its life, the crowd ended with it (' + JSON.stringify(p.closed) + ')');
    } finally { await new Promise(r => { B.once('exit', r); B.kill('SIGTERM'); }); }
  });
  // (relay/load.mjs once, small: so it cannot rot unseen; its relay and folder its own, ended and removed by itself)
  await step('bench crowd: relay/load.mjs runs (4 clients, 2 s): every presence heard, none passed by, its row and JSON', async () => {
    const out = path.join(TC, 'load.json');
    const r = await new Promise(res => {
      const p = spawn(process.execPath, [path.join(HERE, 'load.mjs'), '--n', '4', '--sec', '2', '--warm', '1', '--workers', '1', '--json', out], { stdio: ['ignore', 'pipe', 'pipe'], env: { ...process.env, RELAY_ARGS: '' } });
      let txt = '';
      p.stdout.on('data', d => { txt += d; }); p.stderr.on('data', d => { txt += d; });
      const t = setTimeout(() => p.kill(), 60000);
      p.on('exit', code => { clearTimeout(t); res({ code, txt }); });
    });
    const J = fs.existsSync(out) ? JSON.parse(fs.readFileSync(out, 'utf8')) : null, row = J && J.rows[0];
    ok(r.code === 0 && row && row.n === 4 && row.passedBy === 0 && row.presPerClient > 40 && row.presPerClient < 50 && Math.abs(row.missingPct) < 5 && row.relayCpuPct >= 0 && /\| 4 \| /.test(r.txt),
      'node relay/load.mjs --n 4 --sec 2: exit ' + r.code + ', ' + JSON.stringify(row || r.txt.slice(-300)));
  });
  await step('bench crowd: the steps\' fields (peer crowd, room people) checked by the relay; bench/plans/crowd.json taken', async () => {
    const P = await start(['--static', REPO, '--bench', '--token', PASS, '--notes', path.join(TC, 'notes3'), '--quiet']);
    try {
      const job = steps => rq(P.port, 'POST', '/api/bench/jobs', { need: 'ar', view: 'asis', steps });
      for (const [s, re, what] of [[{ n: 65 }, /\.n: 0 to 64/, 'n 65'], [{ n: 2.5 }, /\.n:/, 'n 2.5'], [{}, /\.n:/, 'no n'], [{ n: 4, layout: 'grid' }, /\.layout: front or ring/, 'layout grid'],
        [{ n: 4, mine: 1.5 }, /\.mine: 0 to 1/, 'mine 1.5'], [{ n: 4, here: -1 }, /\.here/, 'here -1'], [{ n: 4, life: 5 }, /\.life: 10 to 600/, 'life 5'], [{ n: 4, seed: 1e7 }, /\.seed/, 'seed 10 million'],
        [{ n: 4, at: [0, 0] }, /\.at: not a field of peer/, 'at given (the headset\'s head decides)'], [{ n: 4, st: 'c1' }, /\.st: not a field of peer/, 'st given'], [{ n: 4, sec: 99 }, /\.sec: 1 to 60/, 'sec 99']]) {
        const r = await job([{ cmd: 'peer', do: 'crowd', ...s }]);
        ok(r.status === 400 && re.test(r.json().error || ''), 'peer crowd ' + what + ': 400 (' + (r.json().error || r.status) + ')');
      }
      for (const [s, re, what] of [[{ sec: 40 }, /\.sec: 1 to 30/, 'sec 40'], [{ want: { n: 1 } }, /want: not a field of room people/, 'a want']]) {
        const r = await job([{ cmd: 'room', do: 'people', ...s }]);
        ok(r.status === 400 && re.test(r.json().error || ''), 'room people ' + what + ': 400 (' + (r.json().error || r.status) + ')');
      }
      const plan = JSON.parse(fs.readFileSync(path.join(REPO, 'bench', 'plans', 'crowd.json'), 'utf8'));
      const r = await rq(P.port, 'POST', '/api/bench/jobs', plan);
      ok(r.status === 201, 'bench/plans/crowd.json, ' + plan.steps.length + ' steps: taken (' + (r.json().error || r.status) + ')');
      const ns = plan.steps.filter(s => s.do === 'crowd').map(s => s.n);
      ok([0, 20, 40, 60].every(n => ns.includes(n)) && Math.max(...ns) <= C.CROWD_MAX && plan.with.bodies === true && plan.with.people === false, 'the plan: 0, 20, 40 and 60 people, bodies on, People: this circle (' + ns.join() + ')');
      if (r.json().id) await rq(P.port, 'POST', `/api/bench/jobs/${r.json().id}/cancel`, {});
      const auto = await rq(P.port, 'POST', '/api/bench/jobs', { ...plan, from: 'auto' });
      ok(auto.status === 400, 'as an automatic plan: refused (' + auto.status + ')');
    } finally { await new Promise(r => { P.once('exit', r); P.kill('SIGTERM'); }); }
  });
}
// ---- several headsets in one bench room (L4, tools/bench/SPEC.md 37): a group's body checked, its jobs posted at once and
// tied, the group's room made once for all, its sync points held (done, a time-out, broken by a member that failed or was
// lost), a queued member of a broken group never begun, a group cancelled, its members rebuilt after a restart; no room code in
// any record or listing, and the password in no log line. Called by benchSteps after the crowd's steps; `node relay/test.mjs
// --bench-group` runs only these
async function benchGroupSteps(rq, H, T, PASS) {
  const BM = await import('./bench.mjs');
  const FMT = 'networks-74', TG = fs.mkdtempSync(path.join(T, 'group-'));
  const job = (hs, more = []) => ({ v: 1, need: 'ar', view: 'asis', hs, limit: 600, steps: [{ cmd: 'report' }, { cmd: 'group', do: 'room', sec: 30 }, { cmd: 'room', do: 'join' },
    { cmd: 'group', do: 'sync', name: 'a', look: true, want: ['present', 'story'] }, { cmd: 'group', do: 'sync', name: 'b' }, { cmd: 'group', do: 'sync', name: 'c' }, ...more, { cmd: 'room', do: 'leave' }] });
  const grp = (a, b, o = {}) => ({ v: 1, label: 'a group in a test', members: [{ role: 'act', name: 'q3x', job: job(a, [{ cmd: 'group', do: 'same', story: 'hello' }]) }, { role: 'see', name: 'q2s', job: job(b) }, ...(o.more || [])] });
  await step('bench groups: a group\'s body checked (relay/bench.mjs parseGroup, parseArrive): two to four headsets, one acts, the same sync points, one group room first, no reload, peer or room keep', async () => {
    const G0 = grp('grpa0001', 'grpb0001');
    ok(!BM.parseGroup(G0).error && BM.parseGroup(G0).group.members.length === 2, 'two members, one acting: taken (' + (BM.parseGroup(G0).error || 'ok') + ')');
    const no = (b, re, what) => { const e = BM.parseGroup(b).error || ''; ok(re.test(e), what + ': ' + (e || 'taken')); };
    const cp = () => JSON.parse(JSON.stringify(G0));
    no({ ...cp(), members: cp().members.slice(0, 1) }, /^members: 2 to 4/, 'one member');
    no({ ...cp(), members: [...cp().members, ...['grpc0001', 'grpd0001', 'grpe0001'].map(h => ({ role: 'see', job: job(h) }))] }, /^members: 2 to 4/, 'five members');
    let b = cp(); b.members[1].role = 'act'; b.members[1].job.steps.splice(-1, 0, { cmd: 'group', do: 'same', story: 'hello' }); no(b, /exactly one acts/, 'two acting');
    b = cp(); b.members[0].role = 'see'; b.members[0].job.steps = job('grpa0001').steps; no(b, /exactly one acts/, 'none acting');
    b = cp(); b.members[1].job.hs = 'grpa0001'; no(b, /two members on one headset/, 'one headset twice');
    b = cp(); delete b.members[1].job.hs; no(b, /names its headset/, 'a member with no headset');
    b = cp(); b.members[1].job.steps = b.members[1].job.steps.filter(s => s.name !== 'b'); no(b, /are not the first member's/, 'other sync points');
    b = cp(); b.members[1].job.steps.splice(1, 0, { cmd: 'group', do: 'pick', story: 'studio', scene: 'test' }); no(b, /only in the member that acts|after the group room/, 'a see member picking');
    b = cp(); b.members[1].job.steps.splice(-1, 0, { cmd: 'group', do: 'pick', story: 'studio', scene: 'test' }); no(b, /only in the member that acts/, 'a see member picking after the room');
    b = cp(); b.members[0].job.steps = b.members[0].job.steps.filter(s => s.do !== 'room' || s.cmd !== 'group'); no(b, /exactly one group room/, 'no group room');
    b = cp(); b.members[0].job.steps.splice(1, 0, { cmd: 'room', do: 'join' }); no(b, /after the group room/, 'a room join before the group room');
    b = cp(); b.members[0].job.steps.push({ cmd: 'reload' }); no(b, /no reload, peer step or room keep/, 'a reload');
    b = cp(); b.members[0].job.steps.splice(3, 0, { cmd: 'peer', do: 'make' }); no(b, /no reload, peer step or room keep/, 'a peer step');
    b = cp(); b.members[0].job.need = 'xr'; no(b, /need: ar/, 'need xr');
    b = cp(); b.members[0].job.from = 'auto'; no(b, /automatic plan never holds|from: cloud/, 'an automatic plan');
    b = cp(); b.members[0].job.steps[3].name = 'room'; no(b, /not room/, 'a sync point named room');
    b = cp(); b.members[0].job.steps[3].look = false; no(b, /want: with look/, 'want without look');
    b = cp(); b.members[0].job.steps[3].want = ['code']; no(b, /want: with look/, 'want of a field that is none');
    b = cp(); b.members[0].job.steps[3].room = 'ABC'; no(b, /room: not a field of group/, 'a room code as a field');
    b = cp(); b.extra = 1; no(b, /^extra: not a field of a group/, 'an unknown field');
    const pj = BM.parseJob(job('grpa0001'));
    ok(/group steps only in a group's job/.test(pj.error || ''), 'a group step in a job of its own: refused (' + (pj.error || 'taken') + ')');
    for (const [x, re, what] of [[{ hs: 'grpa0001', job: '20260101-000000-abcd', name: 'a', code: 'ABC' }, /^code: not a field/, 'a code in a sync'], [{ hs: 'grpa0001', job: 'x', name: 'a' }, /^job:/, 'not a job id'],
      [{ hs: 'grpa0001', job: '20260101-000000-abcd', name: 'a', look: { s: 'x'.repeat(9000) } }, /^look:/, 'a look over 8 KB']]) { const e = BM.parseArrive(x, false).error || ''; ok(re.test(e), 'parseArrive ' + what + ': ' + (e || 'taken')); }
    ok(/^version:/.test(BM.parseArrive({ hs: 'grpa0001', job: '20260101-000000-abcd', version: 'v1' }, true).error || ''), 'parseArrive for the room: the page\'s format checked');
  });
  const args = ['--static', REPO, '--bench', '--token', PASS, '--notes', path.join(TG, 'notes')];
  let A = await start(args);
  const P = () => A.port;
  const take = async (hs, boot = 1) => { const r = await rq(P(), 'GET', `/api/bench/next?hs=${hs}&xr=ar&wait=1&boot=${boot}`); return r.status === 200 ? r.json().job : null; };
  const arrive = (gid, sub, body) => rq(P(), 'POST', `/api/bench/groups/${gid}/${sub}`, { wait: 0, ...body });
  let code = '', gid = '', ids = [];
  try {
    await step('bench groups: posted at once and tied (POST /api/bench/groups), listed with their group, taken each by its own headset', async () => {
      const one = await rq(P(), 'POST', '/api/bench/jobs', job('grpa0001'));
      ok(one.status === 400 && /group steps only in a group's job/.test(one.json().error || ''), 'a group step posted as a job of its own: 400');
      ok((await rq(P(), 'POST', '/api/bench/groups', { ...grp('grpa0001', 'grpb0001'), members: [] })).status === 400, 'no members: 400');
      const g = await rq(P(), 'POST', '/api/bench/groups', grp('grpa0001', 'grpb0001'));
      gid = g.json().group; ids = g.json().ids || [];
      ok(g.status === 201 && BM.GID.test(gid || '') && ids.length === 2 && ids.every(i => /^\d{8}-\d{6}-[a-z0-9]{4}$/.test(i)), '201 { group, ids } (' + JSON.stringify(g.json()) + ')');
      const list = (await rq(P(), 'GET', '/api/bench/jobs?group=' + gid)).json().jobs;
      ok(list.length === 2 && list.every(r => r.group && r.group.id === gid && r.state === 'queued') && list.some(r => r.group.role === 'act' && r.group.name === 'q3x' && r.hs === 'grpa0001'), 'jobs?group= lists the two, each with its group, role, name and headset');
      ok((await rq(P(), 'GET', '/api/bench/groups')).json().groups.some(x => x.id === gid && x.n === 2), 'GET /api/bench/groups lists the group');
      ok(!(await take('grpz0001')), 'another headset takes neither member');
      const a = await take('grpa0001'), b = await take('grpb0001');
      ok(a && b && a.id === ids[0] && b.id === ids[1] && a.group.k === 0 && b.group.k === 1 && a.group.n === 2, 'each member taken by its own headset, its group with it');
    });
    await step('bench groups: the group\'s room made once, as every member has come, for the group alone; its code only in the room\'s answers', async () => {
      const bad = await arrive(gid, 'room', { hs: 'grpb0001', job: ids[0], version: FMT });
      ok(bad.status === 409, 'a member\'s job on another headset: 409 (' + bad.status + ')');
      ok((await arrive(gid, 'sync', { hs: 'grpa0001', job: ids[0], name: 'zz' })).status === 400, 'a sync point not in the job: 400');
      ok((await rq(P(), 'POST', `/api/bench/groups/${gid}/room`, { hs: 'grpa0001', job: ids[0], version: FMT }, { ...H, Host: 'main.lab.lbi-netmed.com' })).status === 403, 'through the main site\'s host: 403');
      const w = (await arrive(gid, 'room', { hs: 'grpa0001', job: ids[0], version: FMT, avoid: ['AAA'] })).json();
      ok(w.state === 'wait' && w.have === 1 && w.of === 2 && w.missing.join() === 'q2s' && !w.code, 'the first: wait, 1 of 2, q2s missing, no code (' + JSON.stringify(w) + ')');
      ok((await rq(P(), 'GET', '/api/bench')).json().rooms === 0, 'no room yet');
      const pend = arrive(gid, 'room', { hs: 'grpa0001', job: ids[0], version: FMT, wait: 10 }), t0 = Date.now();
      await sleep(300);
      const d2 = (await arrive(gid, 'room', { hs: 'grpb0001', job: ids[1], version: FMT, avoid: ['BBB'] })).json(), d1 = (await pend).json();
      code = d2.code;
      ok(d2.state === 'done' && /^[A-Z]{3}$/.test(code || '') && d1.state === 'done' && d1.code === code && d2.bench === true && Date.now() - t0 < 3000, 'the last comes: both done, the same code, the waiting one woken at once (' + (Date.now() - t0) + ' ms)');
      ok(!['AAA', 'BBB'].includes(code), 'no code a member holds');
      const again = (await arrive(gid, 'room', { hs: 'grpa0001', job: ids[0], version: FMT })).json();
      ok(again.code === code && (await rq(P(), 'GET', '/api/bench')).json().rooms === 1, 'asked again: the same room; one bench room on the relay');
      const r = (await rq(P(), 'GET', '/api/rooms/' + code)).json();
      ok(r.bench === true && r.version === FMT, 'a bench room of the members\' format');
    });
    await step('bench groups: a sync point holds until all have come, passes each member\'s look; one not come within its sec fails for all', async () => {
      const pend = arrive(gid, 'sync', { hs: 'grpa0001', job: ids[0], name: 'a', look: { id: 'm1', story: 'hello' }, wait: 10 });
      await sleep(300);
      const d2 = (await arrive(gid, 'sync', { hs: 'grpb0001', job: ids[1], name: 'a', look: { id: 'm2', story: 'hello' } })).json(), d1 = (await pend).json();
      const lk = (d, k) => (d.members || []).find(m => m.k === k);
      ok(d1.state === 'done' && d2.state === 'done' && d1.n === 2 && lk(d1, 1).look.id === 'm2' && lk(d2, 0).look.id === 'm1' && lk(d1, 0).role === 'act' && lk(d2, 1).name === 'q2s' && lk(d2, 1).ms >= 0, 'done: each member\'s look and arrival passed to the others');
      const t = (await arrive(gid, 'sync', { hs: 'grpa0001', job: ids[0], name: 'b', sec: 1, wait: 4 })).json();
      ok(t.state === 'failed' && /q2s did not come within 1 s/.test(t.why || '') && !t.broken, 'one not come within its sec: failed, saying who (' + JSON.stringify(t.why) + ')');
      const late = (await arrive(gid, 'sync', { hs: 'grpb0001', job: ids[1], name: 'b' })).json();
      ok(late.state === 'failed', 'the late one: failed too');
      const pr = (await rq(P(), 'POST', `/api/bench/jobs/${ids[0]}/progress`, { hs: 'grpa0001', step: 5, of: 8 })).json();
      ok(pr.ok && !pr.stop, 'progress while the group holds: no stop');
    });
    await step('bench groups: a member that fails breaks the group: the others\' sync points fail at once, broken, and their progress says stop', async () => {
      const res = await rq(P(), 'POST', `/api/bench/jobs/${ids[1]}/result`, { hs: 'grpb0001', ok: false, why: 'step 6 (room wait) failed', steps: [] });
      ok(res.status === 200, 'q2s ends failed');
      const t0 = Date.now(), c = (await arrive(gid, 'sync', { hs: 'grpa0001', job: ids[0], name: 'c', wait: 10 })).json();
      ok(c.state === 'failed' && c.broken === true && /q2s ended failed: step 6/.test(c.why || '') && Date.now() - t0 < 2000, 'the next sync point: failed at once, broken, saying who and why (' + JSON.stringify(c.why) + ')');
      const pr = (await rq(P(), 'POST', `/api/bench/jobs/${ids[0]}/progress`, { hs: 'grpa0001', step: 5, of: 8 })).json();
      ok(pr.ok && /the group broke: q2s ended failed/.test(pr.stop || ''), 'progress with a sync point ahead: stop, with why');
      const pl = (await rq(P(), 'POST', `/api/bench/jobs/${ids[0]}/progress`, { hs: 'grpa0001', step: 7, of: 8 })).json();
      ok(pl.ok && !pl.stop, 'progress past its last sync point (leaving): no stop');
      const v = (await rq(P(), 'GET', '/api/bench/groups/' + gid)).json();
      ok(/q2s ended failed/.test(v.broken) && v.room === true && v.members.length === 2 && v.syncs.some(y => y.name === 'a' && y.state === 'done') && v.syncs.some(y => y.name === 'c' && y.broken), 'GET /api/bench/groups/<gid>: broken, room made, members and sync points');
      await rq(P(), 'POST', `/api/bench/jobs/${ids[0]}/result`, { hs: 'grpa0001', ok: false, why: 'the group broke', steps: [] });
    });
    await step('bench groups: a lost member breaks it; a queued member of a broken group is never begun; formats that differ make no room; a group cancelled; a running member cancelled breaks it at once', async () => {
      const g2 = (await rq(P(), 'POST', '/api/bench/groups', grp('grpc0001', 'grpd0001'))).json();
      await take('grpc0001', 11); await take('grpd0001', 22);
      await rq(P(), 'GET', '/api/bench/next?hs=grpd0001&xr=ar&wait=0&boot=22');   // (the same page asks again: its job lost)
      const l = (await rq(P(), 'GET', '/api/bench/jobs/' + g2.ids[1])).json();
      const s = (await arrive(g2.group, 'room', { hs: 'grpc0001', job: g2.ids[0], version: FMT, wait: 3 })).json();
      ok(l.lost && l.state === 'failed' && s.state === 'failed' && s.broken && /q2s ended lost/.test(s.why || ''), 'lost: the other\'s room fails at once, broken (' + JSON.stringify(s.why) + ')');
      const g3 = (await rq(P(), 'POST', '/api/bench/groups', grp('grpe0001', 'grpf0001'))).json();
      await take('grpe0001');
      await rq(P(), 'POST', `/api/bench/jobs/${g3.ids[0]}/result`, { hs: 'grpe0001', ok: false, why: 'no session', steps: [] });
      const nx = await take('grpf0001'), q = (await rq(P(), 'GET', '/api/bench/jobs/' + g3.ids[1])).json();
      ok(!nx && q.state === 'cancelled' && /not begun: q3x ended failed: no session/.test(q.why || ''), 'the queued member: not handed out, cancelled saying why (' + q.why + ')');
      const g4 = (await rq(P(), 'POST', '/api/bench/groups', grp('grpg0001', 'grph0001'))).json();
      await take('grpg0001'); await take('grph0001');
      const rooms0 = (await rq(P(), 'GET', '/api/bench')).json().rooms;
      const pv = arrive(g4.group, 'room', { hs: 'grpg0001', job: g4.ids[0], version: FMT, wait: 5 });
      await sleep(200);
      const v2 = (await arrive(g4.group, 'room', { hs: 'grph0001', job: g4.ids[1], version: 'networks-73' })).json(), v1 = (await pv).json();
      ok(v1.state === 'failed' && v2.state === 'failed' && /different formats: q3x networks-74, q2s networks-73/.test(v2.why || '') && !v1.code && (await rq(P(), 'GET', '/api/bench')).json().rooms === rooms0, 'formats that differ: failed, saying both, no room made');
      const g5 = (await rq(P(), 'POST', '/api/bench/groups', grp('grpi0001', 'grpj0001'))).json();
      await take('grpi0001');
      const cx = (await rq(P(), 'POST', `/api/bench/groups/${g5.group}/cancel`, {})).json();
      const st = await Promise.all(g5.ids.map(async i => (await rq(P(), 'GET', '/api/bench/jobs/' + i)).json()));
      ok(cx.ok && st[0].cancel === true && st[0].state === 'running' && st[1].state === 'cancelled', 'cancel: the running member marked, the queued one cancelled (' + cx.states + ')');
      // (one running member cancelled by the cloud: the group broken at once, before its page learns it at its next progress)
      const g6 = (await rq(P(), 'POST', '/api/bench/groups', grp('grpk0001', 'grpl0001'))).json();
      await take('grpk0001'); await take('grpl0001');
      await rq(P(), 'POST', `/api/bench/jobs/${g6.ids[1]}/cancel`, {});
      const t6 = Date.now(), c6 = (await arrive(g6.group, 'room', { hs: 'grpk0001', job: g6.ids[0], version: FMT, wait: 10 })).json();
      ok(c6.state === 'failed' && c6.broken === true && /the group broke: q2s was cancelled/.test(c6.why || '') && !c6.code && Date.now() - t6 < 2000, 'a running member cancelled: the other\'s room fails at once, broken, no room made (' + JSON.stringify(c6.why) + ')');
    });
    await step('bench groups: no room code in any job record, listing or group view; the password in no log line; the members rebuilt after a restart', async () => {
      const texts = [];
      for (const id of ids) texts.push((await rq(P(), 'GET', '/api/bench/jobs/' + id)).text);
      texts.push((await rq(P(), 'GET', '/api/bench/jobs?limit=1000')).text, (await rq(P(), 'GET', '/api/bench/groups/' + gid)).text, (await rq(P(), 'GET', '/api/bench/groups')).text, (await rq(P(), 'GET', '/api/bench')).text);
      ok(code && !texts.some(t => t.includes('"' + code + '"') || t.includes(code + ' ') ), 'the room\'s code in no record, listing or group view');
      const files = fs.readdirSync(path.join(TG, 'notes', '.bench'), { recursive: true }).filter(f => String(f).endsWith('job.json')).map(f => fs.readFileSync(path.join(TG, 'notes', '.bench', String(f)), 'utf8'));
      ok(files.length >= 2 && !files.some(t => t.includes('"' + code + '"')), 'nor in a job file kept (' + files.length + ')');
      const lines = A.out.split('\n').filter(l => l.includes(code));
      ok(lines.length === 1 && /created \(a bench room for group g\S+, grpa0001, networks-74\)/.test(lines[0]) && !A.out.includes(PASS) && /bench group g\S+ queued 2 jobs/.test(A.out) && /bench group g\S+ sync \d+ (done|failed) \d+/.test(A.out), 'the log: the code only in the created line, the password never; the group and its sync points by number');
      A.kill('SIGTERM'); await new Promise(r => A.once('exit', r));
      A = await start(args);
      const v = await rq(P(), 'GET', '/api/bench/groups/' + gid);
      ok(v.status === 200 && v.json().members.length === 2 && v.json().syncs.length === 0 && v.json().room === false, 'after a restart: the members from the records, no sync point or room remembered');
      ok((await rq(P(), 'GET', '/api/bench/groups/g20990101-000000-none')).status === 404, 'no such group: 404');
    });
  } finally { await new Promise(r => { if (A.exitCode !== null) return r(); A.once('exit', r); A.kill('SIGTERM'); }); }
}
// ---- the helper's output straight to the relay (tools/bench/SPEC.md 40, the owner, 9 December 2026): a system trace's raw text
// and names, gzip-compressed, beside the running adb job's systrace step (every path part checked, application/gzip only, the
// limits); preflight's table (numbers, true or false and fixed words; never a network's name); the preflight step's field; the
// limits and the pruning as functions. Called by benchSteps after the shorter loop; returns the job whose raw trace the restart
// must find again
async function benchRelaySteps(rq, B, H, T, PASS) {
  const HSQ = 'ques0040';
  const { sysrawPrune, mergePreflight, MAX_SYSRAW, MAX_SYSNAMES, SYSRAW_ALL, KEEP_SYSRAW } = await import('./bench.mjs');
  const GZ = { ...H, 'Content-Type': 'application/gzip' };
  const text = 'tracer: nop\n' + Array.from({ length: 2000 }, (x, k) => `  RenderThread-${k}  [00${k % 4}] ...1 ${k}.000: sched_switch: prev_comm=SecretApp`).join('\n') + '\n';
  const gz = zlib.gzipSync(Buffer.from(text));
  let keep = '';
  await step('bench (SPEC 40.1): the limits and the pruning: 48 MB a trace, 4 MB its names, 512 MB in all, 7 days; the oldest first', async () => {
    ok(MAX_SYSRAW === 48 << 20 && MAX_SYSNAMES === 4 << 20 && SYSRAW_ALL === 512 << 20 && KEEP_SYSRAW === 7 * 86400000, 'the limits as SPEC 40.1 says');
    const { SYSRAW_MAX, SYSNAMES_MAX } = await import('../tools/bench/adb/adb.mjs');
    ok(SYSRAW_MAX === MAX_SYSRAW && SYSNAMES_MAX === MAX_SYSNAMES, 'the helper\'s own limits are the relay\'s');
    const now = Date.now(), D = 86400000, id = e => e.id + e.i + e.part;
    const L = [{ id: 'a', sysraw: [{ i: 1, part: 'raw', bytes: 10, at: now - 8 * D }, { i: 1, part: 'names', bytes: 1, at: now - 1000 }] }, { id: 'b', sysraw: [{ i: 0, part: 'raw', bytes: SYSRAW_ALL - 100, at: now - 2 * D }] }, { id: 'c' }];
    ok(sysrawPrune(L, now).map(id).join() === 'a1raw', 'past 7 days: deleted, the rest kept (' + sysrawPrune(L, now).map(id).join() + ')');
    ok(sysrawPrune(L, now, 200).map(id).join() === 'a1raw,b0raw', 'past the total with 200 bytes more: the oldest next, until it fits');
    ok(sysrawPrune(L, now, 200, { id: 'b', i: 0, part: 'raw' }).map(id).join() === 'a1raw', 'the one about to be written over: never counted or chosen');
    const m = mergePreflight({ old: { name: 'old', got: now - 15 * D }, q2s: { name: 'q2s', got: now - D } }, [{ name: 'q3a', got: now }], now);
    ok(Object.keys(m).join() === 'q3a,q2s', 'preflight\'s rows: one a headset, newest first, past a fortnight gone (' + Object.keys(m).join() + ')');
  });
  await step('bench (SPEC 40.1): a system trace\'s raw text: posted beside its running adb job\'s systrace step, read back, refused otherwise', async () => {
    const j = (await rq(B, 'POST', '/api/bench/jobs', { to: 'adb', hs: HSQ, steps: [{ cmd: 'devshot' }, { cmd: 'systrace', sec: 5 }] })).json().id;
    const P = (i, part, body, h = GZ) => rq(B, 'POST', `/api/bench/jobs/${j}/systrace/${i}/${part}`, body, h);
    ok((await P(1, 'raw', gz, { 'Content-Type': 'application/gzip' })).status === 401 && (await rq(B, 'GET', `/api/bench/jobs/${j}/systrace/1/raw`, undefined, {})).status === 401, 'without the password: 401, posting and reading');
    const q = await P(1, 'raw', gz);
    ok(q.status === 409 && /queued, not running/.test(q.json().error), 'the job still queued: 409 (' + q.status + ')');
    const t = await rq(B, 'GET', `/api/bench/next?role=adb&hs=${HSQ}&kind=quest&wait=1`);
    ok(t.status === 200 && t.json().job.id === j, 'the helper takes the job');
    ok((await P(1, 'raw', gz, { ...H, 'Content-Type': 'application/octet-stream' })).status === 415, 'another content type: 415');
    const ng = await P(1, 'raw', Buffer.from(text));
    ok(ng.status === 400 && /not gzip/.test(ng.json().error), 'plain text called gzip: 400 (' + ng.status + ')');
    ok((await P(0, 'raw', gz)).status === 404, 'step 0, a devshot: 404');
    ok((await P(2, 'raw', gz)).status === 404, 'a step past the job\'s: 404');
    ok((await P(1, 'other', gz)).status === 404, 'a part neither raw nor names: 404');
    ok((await rq(B, 'POST', '/api/bench/jobs/..%2F..%2Fx/systrace/1/raw', gz, GZ)).status === 404 && (await rq(B, 'POST', `/api/bench/jobs/${j}/systrace/1/..%2Fraw`, gz, GZ)).status === 404, 'a path for the id or the part: 404');
    ok((await rq(B, 'POST', '/api/bench/jobs/20261209-000000-none/systrace/1/raw', gz, GZ)).status === 404, 'a job the relay does not hold: 404');
    ok((await rq(B, 'GET', `/api/bench/jobs/${j}/systrace/1/raw`)).status === 404, 'nothing sent yet: GET 404');
    const big = await P(1, 'names', Buffer.concat([gz.subarray(0, 10), Buffer.alloc(MAX_SYSNAMES + 1)]));
    ok(big.status === 413 || big.status === 'cut', 'a names file over 4 MB: ' + big.status);
    const a = await P(1, 'raw', gz);
    ok(a.status === 200 && a.json().bytes === gz.length && a.json().days === 7, 'the raw text: 200 with its bytes and 7 days (' + a.status + ' ' + a.text.slice(0, 80) + ')');
    ok((await P(1, 'names', zlib.gzipSync(Buffer.from('1234 SecretApp\n')))).status === 200, 'the names file: 200');
    const g = await rq(B, 'GET', `/api/bench/jobs/${j}/systrace/1/raw`);
    ok(g.status === 200 && g.headers['content-type'] === 'application/gzip' && zlib.gunzipSync(g.buf).toString() === text, 'read back: the same text, as application/gzip');
    const rec = (await rq(B, 'GET', '/api/bench/jobs/' + j)).json();
    ok(Array.isArray(rec.sysraw) && rec.sysraw.length === 2 && rec.sysraw.some(e => e.i === 1 && e.part === 'raw' && e.bytes === gz.length && e.at > 0), 'the record lists both, by step and part (' + JSON.stringify(rec.sysraw) + ')');
    ok(fs.existsSync(path.join(T, '.bench', j, 'systrace-1.txt.gz')) && fs.existsSync(path.join(T, '.bench', j, 'systrace-1-names.txt.gz')), 'kept beside the job: systrace-1.txt.gz and systrace-1-names.txt.gz');
    ok((await P(1, 'raw', gz)).status === 200 && (await rq(B, 'GET', '/api/bench/jobs/' + j)).json().sysraw.filter(e => e.part === 'raw').length === 1, 'sent again: written over, listed once');
    await rq(B, 'POST', `/api/bench/jobs/${j}/result`, { hs: HSQ, ok: true, steps: [] });
    ok((await P(1, 'raw', gz)).status === 409, 'the job ended: 409, nothing written');
    ok((await rq(B, 'GET', `/api/bench/jobs/${j}/systrace/1/raw`)).status === 200, 'still read after the job ended');
    const pj = (await rq(B, 'POST', '/api/bench/jobs', { hs: HSQ, need: 'any', steps: [{ cmd: 'report' }] })).json().id;
    ok((await rq(B, 'POST', `/api/bench/jobs/${pj}/systrace/0/raw`, gz, GZ)).status === 404, 'a page job\'s step: 404');
    await rq(B, 'POST', `/api/bench/jobs/${pj}/delete`, {});
    keep = j;
  });
  await step('bench (SPEC 40.2, 40.3): preflight\'s table posted, checked field by field, listed newest first, never a network\'s name; the preflight step\'s field', async () => {
    const row = (name, o = {}) => ({ name, at: Date.now() - 1000, fix: false, how: 'fleet', dnd: { ok: true, say: 'off' }, vol: { ok: false, say: '0/15 (0 %, LOW)' }, timeout: { ok: true, say: '240 min' }, saver: { ok: true, say: 'off' },
      camera: { ok: true, say: 'CAMERA, USE_SCENE' }, prox: { ok: true, say: 'held' }, browser: { ok: true, say: '41.2.0.12.55' }, guardian: { ok: null, say: 'on' }, wifi: { ok: true, on: true, connected: true, rssi: -55, same: true },
      problems: ['vol'], fixed: [], refused: [], unknown: [], ...o });
    const post = b => rq(B, 'POST', '/api/bench/preflight', b);
    ok((await rq(B, 'GET', '/api/bench/preflight', undefined, {})).status === 401 && (await rq(B, 'POST', '/api/bench/preflight', { rows: [row('q3a')] }, {})).status === 401, 'without the password: 401');
    const e0 = (await rq(B, 'GET', '/api/bench/preflight')).json();
    ok(Array.isArray(e0.rows) && !e0.rows.length && e0.now > 0, 'nothing posted yet: no rows');
    const bad = async (b, re, what) => { const r = await post(b); ok(r.status === 400 && re.test(r.json().error), what + ' (' + r.status + ' ' + r.text.slice(0, 120) + ')'); };
    await bad({ rows: [] }, /1 to 32 rows/, 'no rows: 400');
    await bad({ rows: [row('Q 3')] }, /rows\[0\]\.name/, 'a name that is not one: 400');
    await bad({ rows: [row('q3a', { wifi: { ok: true, on: 'BenchNet' } })] }, /wifi\.on: .*never the network's name/, 'a string in the Wi-Fi\'s fields: 400, the network\'s name has no place');
    await bad({ rows: [row('q3a', { wifi: { rssi: 20 } })] }, /wifi\.rssi/, 'a signal past 0 dBm: 400');
    await bad({ rows: [row('q3a', { dnd: { ok: true, say: 'on "BenchNet"' } })] }, /rows\[0\]\.dnd/, 'a cell\'s text with quotes: 400');
    await bad({ rows: [row('q3a', { problems: ['ssid'] })] }, /rows\[0\]\.problems/, 'a problem that is no key: 400');
    await bad({ rows: [row('q3a', { how: 'phone' })] }, /rows\[0\]\.how/, 'how neither fleet nor job: 400');
    await bad({ rows: [row('q3a', { job: '../x' })] }, /rows\[0\]\.job/, 'a job that is a path: 400');
    const a = await post({ rows: [row('q3a', { ssid: 'BenchNet', wifi: { ok: true, on: true, connected: true, rssi: -55, same: true, ssid: 'BenchNet' } }), row('q2s', { fix: true, how: 'job', job: '20261209-101500-ab3x', fixed: ['dnd'], problems: [] })] });
    ok(a.status === 200 && a.json().rows === 2 && a.json().kept === 2, 'two rows: 200 (' + a.status + ' ' + a.text.slice(0, 80) + ')');
    const g = (await rq(B, 'GET', '/api/bench/preflight')).json(), q = g.rows.find(x => x.name === 'q3a'), s2 = g.rows.find(x => x.name === 'q2s');
    ok(g.rows.length === 2 && q && s2 && q.got > 0 && q.vol.ok === false && q.wifi.rssi === -55 && s2.fixed.join() === 'dnd' && s2.job === '20261209-101500-ab3x', 'listed with when the relay got them (' + JSON.stringify(g.rows.map(x => x.name)) + ')');
    ok(!/BenchNet|ssid/.test(JSON.stringify(g)), 'the network\'s name given anyway is left out, row and Wi-Fi');
    ok((await post({ rows: [row('q3a', { dnd: { ok: false, say: 'ON' }, problems: ['dnd', 'vol'] })] })).status === 200, 'q3a again');
    const g2 = (await rq(B, 'GET', '/api/bench/preflight')).json();
    ok(g2.rows.length === 2 && g2.rows[0].name === 'q3a' && g2.rows[0].dnd.ok === false, 'one row a headset, the newest first');
    ok(fs.existsSync(path.join(T, '.bench', 'preflight', 'last.json')) && !(await rq(B, 'GET', '/api/bench/jobs')).json().jobs.some(x => x.id === 'preflight'), 'kept in .bench/preflight/last.json, never listed as a job');
    // (the review: a text of the allowed characters but not of its cell's own form is kept as ?, so no cell keeps free text)
    const f = await post({ rows: [row('qform', { dnd: { ok: true, say: 'BenchNet' }, timeout: { ok: true, say: 'BenchNet 5G' }, camera: { ok: true, say: 'BENCHNET' }, prox: { ok: true, say: 'FAR (not held)' }, browser: { ok: true, say: '41.2.0.12.55' } })] });
    const fr = (await rq(B, 'GET', '/api/bench/preflight')).json().rows.find(x => x.name === 'qform');
    ok(f.status === 200 && fr && fr.dnd.say === '?' && fr.dnd.ok === true && fr.timeout.say === '?' && fr.camera.say === '?' && fr.prox.say === 'FAR (not held)' && fr.browser.say === '41.2.0.12.55' && fr.vol.say === '0/15 (0 %, LOW)' && !/BenchNet|BENCHNET/i.test(JSON.stringify(fr)),
      'a cell of another form than its own (a name in Do Not Disturb, the timeout or the camera): kept as ?, its ok kept; the cells of their own forms kept (' + JSON.stringify(fr && [fr.dnd, fr.timeout, fr.camera, fr.prox]) + ')');
    const jb = async (b, st, re, what) => { const r = await rq(B, 'POST', '/api/bench/jobs', b); ok(r.status === st && (!re || re.test(r.json().error)), what + ' (' + r.status + ' ' + r.text.slice(0, 100) + ')'); if (r.status === 201) await rq(B, 'POST', `/api/bench/jobs/${r.json().id}/delete`, {}); };
    await jb({ to: 'adb', hs: HSQ, steps: [{ cmd: 'preflight' }] }, 201, null, 'a preflight step: 201');
    await jb({ to: 'adb', hs: HSQ, steps: [{ cmd: 'preflight', fix: true }] }, 201, null, 'a preflight step with fix: 201');
    await jb({ to: 'adb', steps: [{ cmd: 'preflight', fix: 'yes' }] }, 400, /steps\[0\]\.fix: true or false/, 'fix not a boolean: 400');
    await jb({ to: 'adb', steps: [{ cmd: 'preflight', ssid: 'x' }] }, 400, /steps\[0\]\.ssid: not a field of preflight/, 'a field of its own: 400');
    await jb({ to: 'adb', hs: HSQ, steps: [{ cmd: 'preflight', name: 'q3a' }] }, 201, null, 'a preflight step with the name its row goes by: 201');
    await jb({ to: 'adb', steps: [{ cmd: 'preflight', name: 'Q 3"x' }] }, 400, /steps\[0\]\.name: the headset's name/, 'a name that is not one: 400');
    await jb({ steps: [{ cmd: 'preflight' }] }, 400, /steps\[0\]\.cmd: one of/, 'a preflight step on a page: 400');
  });
  await step('bench (SPEC 40.1, the review): a raw trace unpacked once and counted before it is kept; the limits through the endpoint; in memory 64 MB in all', async () => {
    const { gzipCheck, MAX_SYSTEXT, MAX_SYSNAMESTEXT, SYSRAW_MEM } = await import('./bench.mjs');
    const { SYSRAW_TEXT_MAX, SYSNAMES_TEXT_MAX } = await import('../tools/bench/cmd/lib.mjs');
    ok(MAX_SYSTEXT === 1 << 30 && MAX_SYSNAMESTEXT === 64 << 20 && SYSRAW_MEM === 64 << 20 && SYSRAW_TEXT_MAX === MAX_SYSTEXT && SYSNAMES_TEXT_MAX === MAX_SYSNAMESTEXT,
      'what each may unpack to: 1 GB of text, 64 MB of names, the cloud\'s tool stopping at the same; 64 MB in all in memory');
    const g = zlib.gzipSync(Buffer.from('hello trace\n'.repeat(100)));
    const c1 = await gzipCheck(g, 1 << 20), c2 = await gzipCheck(g.subarray(0, g.length - 8), 1 << 20), c3 = await gzipCheck(g, 100), c4 = await gzipCheck(Buffer.concat([g, Buffer.from('tail')]), 1 << 20);
    ok(c1.bytes === 1200 && !c1.error && /not whole gzip/.test(c2.error) && c3.over === true && /unpacks to more than/.test(c3.error) && /not whole gzip/.test(c4.error),
      'gzipCheck: whole and counted; cut short, past its limit, or with bytes after it: refused (' + JSON.stringify([c1, c2, c3, c4]) + ')');
    // (through the bench relay: a gzip cut short, and a small names file that unpacks past 64 MB, refused before anything is kept)
    const j = (await rq(B, 'POST', '/api/bench/jobs', { to: 'adb', hs: HSQ, steps: [{ cmd: 'systrace', sec: 5 }] })).json().id;
    const t = await rq(B, 'GET', `/api/bench/next?role=adb&hs=${HSQ}&kind=quest&wait=1`);
    const cut = await rq(B, 'POST', `/api/bench/jobs/${j}/systrace/0/raw`, gz.subarray(0, gz.length - 8), GZ);
    const bomb = zlib.gzipSync(Buffer.alloc(MAX_SYSNAMESTEXT + 1)), bn = await rq(B, 'POST', `/api/bench/jobs/${j}/systrace/0/names`, bomb, GZ);
    ok(t.status === 200 && t.json().job.id === j && cut.status === 400 && /not whole gzip/.test(cut.json().error) && bn.status === 413 && /unpacks to more than 64 MB of text/.test(bn.json().error) && bomb.length < MAX_SYSNAMES &&
      !fs.existsSync(path.join(T, '.bench', j, 'systrace-0.txt.gz')) && !fs.existsSync(path.join(T, '.bench', j, 'systrace-0-names.txt.gz')) && !((await rq(B, 'GET', '/api/bench/jobs/' + j)).json().sysraw || []).length,
      'a gzip cut short: 400; a names file of ' + Math.round(bomb.length / 1024) + ' KB that unpacks past 64 MB: 413; neither kept nor listed (' + cut.status + ' ' + bn.status + ')');
    await rq(B, 'POST', `/api/bench/jobs/${j}/result`, { hs: HSQ, ok: true, steps: [] });
    // (a relay that keeps no notes: the raw traces in memory, its total lowered by BENCH_SYSRAW_ALL as only the tests do: 48 MB a
    // trace through the endpoint, then past the total, then the oldest let go first as a third job's trace comes)
    const M = await start(['--static', REPO, '--bench', '--token', PASS], { BENCH_SYSRAW_ALL: '300000' });
    try {
      const MP = M.port, job = async () => { const id = (await rq(MP, 'POST', '/api/bench/jobs', { to: 'adb', hs: HSQ, steps: [{ cmd: 'systrace', sec: 5 }] })).json().id; const n = await rq(MP, 'GET', `/api/bench/next?role=adb&hs=${HSQ}&kind=quest&wait=1`); return n.status === 200 && n.json().job.id === id ? id : ''; };
      const up = (id, buf) => rq(MP, 'POST', `/api/bench/jobs/${id}/systrace/0/raw`, buf, GZ), get = id => rq(MP, 'GET', `/api/bench/jobs/${id}/systrace/0/raw`);
      const a = await job();
      const over = await up(a, Buffer.concat([gz.subarray(0, 10), Buffer.alloc(MAX_SYSRAW + 1 - 10)]));
      const wide = await up(a, zlib.gzipSync(crypto.randomBytes(310000)));
      ok(a && (over.status === 413 || over.status === 'cut') && (over.status === 'cut' || /at most 48 MB compressed/.test(over.json().error)) && wide.status === 413 && /keeps at most 293 KB of raw traces in all \(in memory: it keeps no notes\)/.test(wide.json().error),
        'over 48 MB through the endpoint: refused (' + over.status + '); one trace past the relay\'s whole total: 413, said (' + wide.status + ' ' + wide.text.slice(0, 120) + ')');
      const pk = () => zlib.gzipSync(crypto.randomBytes(120000)), r1 = await up(a, pk()), b = await job(), r2 = await up(b, pk()), c = await job(), r3 = await up(c, pk());
      const ra = (await rq(MP, 'GET', '/api/bench/jobs/' + a)).json();
      ok([r1, r2, r3].every(r => r.status === 200) && (await get(a)).status === 404 && Array.isArray(ra.sysraw) && !ra.sysraw.length && (await get(b)).status === 200 && (await get(c)).status === 200 &&
        new RegExp(`bench job ${a} systrace 0 raw deleted \\(old\\)`).test(M.out),
        'three traces of 120 KB in a total of 293 KB: the oldest (the first job\'s) deleted as the third comes, its entry gone, the other two read; said by id (' + [r1, r2, r3].map(r => r.status).join() + ')');
    } finally { M.kill(); await new Promise(r => { if (M.exitCode !== null) return r(); M.once('exit', r); }); }
  });
  return keep;
}
// ---- the shorter loop (tools/bench/SPEC.md 21 to 30.1): the new steps' fields and kinds, the phone's lines, the notes'
// snapshot and test-line tag, and the overlay (--bench-overlay) on a relay of its own. Called by benchSteps after the
// script jobs, with its request helper, the bench relay's port, the password's headers and its scratch folder
async function benchLoopSteps(rq, B, H, T, PASS) {
  const HSQ = 'ques0001', HSP = 'phon0001';
  const fpOf = fingerprint;   // (tools/lib/fingerprint.mjs: index.html's HOST.fingerprint, as tools/packages/scan.mjs and the relay compute it)
  await step('bench: the shorter loop\'s steps (ab, budget, replay, trace, record) and kind, accepted and refused', async () => {
    const bad = async (b, re, what) => { const r = await rq(B, 'POST', '/api/bench/jobs', b); ok(r.status === 400 && re.test(r.json().error), what + ' (' + r.status + ' ' + r.text.slice(0, 100) + ')'); };
    const good = async (b, what) => { const r = await rq(B, 'POST', '/api/bench/jobs', b); ok(r.status === 201, what + ' (' + r.status + ' ' + r.text.slice(0, 100) + ')'); if (r.status === 201) await rq(B, 'POST', `/api/bench/jobs/${r.json().id}/delete`, {}); return r.status === 201 ? r.json().id : ''; };
    await good({ hs: HSQ, steps: [{ cmd: 'open', story: 'hello' }, { cmd: 'ab', name: 'hello.many', a: 0, b: 200, sec: 10, rounds: 2, order: 'abba', settle: 2, t: 30, play: true, rays: 'sweep' }] }, 'an ab step with every field: 201');
    await good({ hs: HSQ, steps: [{ cmd: 'ab', name: 'crowds.grid', a: 'old', b: true }] }, 'an ab step with a string and a boolean: 201');
    await bad({ steps: [{ cmd: 'ab', name: 'Hello.many', a: 0, b: 1 }] }, /steps\[0\]\.name: a switch's name/, 'an ab switch not named <key>.<switch>: 400');
    await bad({ steps: [{ cmd: 'ab', name: 'hello.many', a: 0 }] }, /steps\[0\]\.b: /, 'an ab step without b: 400');
    await bad({ steps: [{ cmd: 'ab', name: 'hello.many', a: { x: 1 }, b: 1 }] }, /steps\[0\]\.a: /, 'an ab value that is an object: 400');
    await bad({ steps: [{ cmd: 'ab', name: 'hello.many', a: 0, b: 1, sec: 1 }] }, /steps\[0\]\.sec: 2 to 120/, 'an ab stretch of 1 s: 400');
    await bad({ steps: [{ cmd: 'ab', name: 'hello.many', a: 0, b: 1, rounds: 9 }] }, /steps\[0\]\.rounds: 1 to 8/, 'nine rounds: 400');
    await bad({ steps: [{ cmd: 'ab', name: 'hello.many', a: 0, b: 1, order: 'aabb' }] }, /steps\[0\]\.order: abba or abab/, 'another order: 400');
    await bad({ steps: [{ cmd: 'ab', name: 'hello.many', a: 0, b: 1, rays: 'zigzag' }] }, /steps\[0\]\.rays: sweep, circle or still/, 'rays not a preset: 400');
    // (v270) the pretend hand's grip and stick on a rays step (a carried scene steered on the headset), and world
    await good({ hs: HSQ, steps: [{ cmd: 'rays', hand: 0, preset: 'still', sec: 6, world: false, press: [{ at: 3, down: true }, { at: 4, down: false }], grip: [{ at: 0.5, down: true }, { at: 5.5, down: false }], axes: [{ at: 1, x: 0, y: -1 }, { at: 2, x: 0.8, y: 0 }, { at: 3, x: 0, y: 0 }] }] }, 'a rays step with grip, axes and world: 201');
    await bad({ steps: [{ cmd: 'rays', grip: [{ at: 1, down: 1 }] }] }, /steps\[0\]\.grip\[0\]: \{ at, down \}/, 'a grip that is not down true or false: 400');
    await bad({ steps: [{ cmd: 'rays', axes: [{ at: 1, x: 0, y: 2 }] }] }, /steps\[0\]\.axes\[0\]: \{ at, x, y \}/, 'a stick past 1: 400');
    await bad({ steps: [{ cmd: 'rays', axes: [{ at: 1, x: 0, y: 0, z: 1 }] }] }, /steps\[0\]\.axes\[0\]/, 'a stick with a field of its own: 400');
    await bad({ steps: [{ cmd: 'rays', axes: Array.from({ length: 601 }, (x, k) => ({ at: k / 10, x: 0, y: 0 })) }] }, /steps\[0\]\.axes: at most 600/, '601 stick moves: 400');
    await bad({ steps: [{ cmd: 'rays', world: 'yes' }] }, /steps\[0\]\.world: true or false/, 'world not a boolean: 400');
    await good({ hs: HSQ, steps: [{ cmd: 'open', story: 'hello' }, { cmd: 'budget', sec: 3, settle: 2, chapters: 'all', explore: true }] }, 'a budget step: 201');
    await good({ hs: HSQ, steps: [{ cmd: 'budget', chapters: [0, 2, 3] }] }, 'a budget step with a chapter list: 201');
    await bad({ steps: [{ cmd: 'budget', sec: 11 }] }, /steps\[0\]\.sec: 1 to 10/, 'a budget segment of 11 s: 400');
    await bad({ steps: [{ cmd: 'budget', chapters: [] }] }, /steps\[0\]\.chapters/, 'an empty chapter list: 400');
    await bad({ steps: [{ cmd: 'budget', chapters: 'some' }] }, /steps\[0\]\.chapters/, 'chapters neither all nor a list: 400');
    await good({ hs: HSQ, steps: [{ cmd: 'budget', why: true }] }, 'a budget step with why (a stack line for the uploads\' top kinds): 201');
    await bad({ steps: [{ cmd: 'budget', why: 'yes' }] }, /steps\[0\]\.why: true or false/, 'a budget step\'s why not a boolean: 400');
    await good({ hs: HSQ, steps: [{ cmd: 'replay', note: '20261130-101500-ab3x', measure: false }] }, 'a replay step: 201');
    await bad({ steps: [{ cmd: 'replay', note: '../x' }] }, /steps\[0\]\.note: a note's id/, 'a replay of a path: 400');
    await bad({ steps: [{ cmd: 'replay', note: '20261130-101500-ab3x', state: {} }] }, /steps\[0\]\.state: not a field of replay/, 'a replay step carrying a state: 400');
    await good({ to: 'adb', hs: HSQ, steps: [{ cmd: 'trace', sec: 10, job: '20261130-101500-ab3x', step: 2 }] }, 'a trace step on a page job\'s step: 201');
    await good({ to: 'adb', kind: 'phone', steps: [{ cmd: 'trace' }] }, 'a trace step alone, for the phone: 201');
    await bad({ to: 'adb', steps: [{ cmd: 'trace', job: '20261130-101500-ab3x' }] }, /job and step together/, 'a trace with a job and no step: 400');
    await bad({ to: 'adb', steps: [{ cmd: 'trace', sec: 31 }] }, /steps\[0\]\.sec: 1 to 30/, 'a trace of 31 s: 400');
    // (SPEC 38: the system trace, the Quest's helper; the same fields as trace)
    await good({ to: 'adb', hs: HSQ, steps: [{ cmd: 'systrace', sec: 10, job: '20261130-101500-ab3x', step: 2 }] }, 'a system trace step on a page job\'s step: 201');
    await good({ to: 'adb', steps: [{ cmd: 'systrace' }] }, 'a system trace step alone: 201');
    await bad({ to: 'adb', steps: [{ cmd: 'systrace', step: 1 }] }, /job and step together/, 'a system trace with a step and no job: 400');
    await bad({ to: 'adb', steps: [{ cmd: 'systrace', sec: 0.5 }] }, /steps\[0\]\.sec: 1 to 30/, 'a system trace of half a second: 400');
    await bad({ to: 'adb', steps: [{ cmd: 'systrace', job: '../x', step: 0 }] }, /steps\[0\]\.job: a page job's id/, 'a system trace on a path: 400');
    await bad({ steps: [{ cmd: 'systrace' }] }, /steps\[0\]\.cmd: one of/, 'a system trace step on a page: 400');
    await good({ to: 'adb', hs: HSQ, steps: [{ cmd: 'record', sec: 8, how: 'auto' }] }, 'a record step: 201');
    await bad({ to: 'adb', steps: [{ cmd: 'record', how: 'camera' }] }, /steps\[0\]\.how: auto, screenrecord or metacam/, 'a recording by another way: 400');
    await bad({ steps: [{ cmd: 'trace' }] }, /steps\[0\]\.cmd: one of/, 'a trace step on a page: 400');
    await bad({ to: 'adb', steps: [{ cmd: 'ab', name: 'hello.many', a: 0, b: 1 }] }, /steps\[0\]\.cmd: one of/, 'an ab step for the helper: 400');
    await bad({ to: 'adb', kind: 'watch', steps: [{ cmd: 'devshot' }] }, /^kind: quest or phone/, 'kind neither quest nor phone: 400');
    await bad({ kind: 'phone', need: 'page', steps: [{ cmd: 'report' }] }, /^kind: only for an adb job/, 'kind on a page job: 400');
    const q = (await rq(B, 'POST', '/api/bench/jobs', { to: 'adb', steps: [{ cmd: 'devshot' }] })).json().id;
    const rec = (await rq(B, 'GET', '/api/bench/jobs/' + q)).json();
    ok(rec.kind === 'quest' && (await rq(B, 'GET', '/api/bench/jobs')).json().jobs.find(x => x.id === q).kind === 'quest', 'an adb job\'s kind is quest by default, in the record and the listing');
    await rq(B, 'POST', `/api/bench/jobs/${q}/delete`, {});
  });
  await step('bench: kind routes an adb job between two helpers; both listed, also as adb; a phone\'s lines kept', async () => {
    ok((await rq(B, 'GET', '/api/bench/next?role=adb&kind=watch&wait=0')).status === 400, 'next with a kind neither quest nor phone: 400');
    const jp = (await rq(B, 'POST', '/api/bench/jobs', { to: 'adb', kind: 'phone', steps: [{ cmd: 'devshot', n: 1 }] })).json().id;
    const jq = (await rq(B, 'POST', '/api/bench/jobs', { to: 'adb', steps: [{ cmd: 'devshot', n: 1 }] })).json().id;
    const a1 = await rq(B, 'GET', `/api/bench/next?role=adb&hs=${HSQ}&kind=quest&wait=1`);
    ok(a1.status === 200 && a1.json().job.id === jq && !('ov' in a1.json()), 'the Quest\'s helper takes the quest job, not the phone\'s (and no ov: a helper\'s answer)');
    const a0 = await rq(B, 'GET', `/api/bench/next?role=adb&hs=${HSQ}&wait=0`);
    ok(a0.status === 204, 'an older helper (no kind: quest) is not handed the phone\'s job');
    const a2 = await rq(B, 'GET', `/api/bench/next?role=adb&hs=${HSP}&kind=phone&wait=1`);
    ok(a2.status === 200 && a2.json().job.id === jp, 'the phone\'s helper takes the phone job');
    // (a job for a headset in particular goes to the helper with that id, whatever its kind)
    const jh = (await rq(B, 'POST', '/api/bench/jobs', { to: 'adb', hs: HSP, steps: [{ cmd: 'devshot', n: 1 }] })).json().id;
    const a3 = await rq(B, 'GET', `/api/bench/next?role=adb&hs=${HSP}&kind=phone&wait=1`);
    ok(a3.status === 200 && a3.json().job.id === jh, 'a job with an hs: to that helper (' + a3.status + ')');
    await rq(B, 'GET', '/api/bench/next?role=adb&kind=quest&wait=0');
    await rq(B, 'GET', '/api/bench/next?role=adb&kind=phone&wait=0');
    const st = (await rq(B, 'GET', '/api/bench')).json();
    const by = (hs, kind) => st.adb.some(a => a.hs === hs && a.kind === kind);
    ok(by(HSQ, 'quest') && by(HSP, 'phone') && by('adb', 'quest') && by('adb', 'phone'), 'GET /api/bench lists each helper with its kind, and two asking as adb both (' + JSON.stringify(st.adb.map(a => a.hs + ' ' + a.kind)) + ')');
    // (L3, SPEC 36.4: a helper's name, listed beside it; several named ones still asking as adb each listed; a bad name refused)
    ok((await rq(B, 'GET', `/api/bench/next?role=adb&hs=${HSQ}&kind=quest&name=Bad%20Name&wait=0`)).status === 400, 'a helper\'s name that is not one: 400');
    await rq(B, 'GET', `/api/bench/next?role=adb&hs=${HSQ}&kind=quest&name=q3a&wait=0`);
    await rq(B, 'GET', '/api/bench/next?role=adb&kind=quest&name=q2a&wait=0');
    await rq(B, 'GET', '/api/bench/next?role=adb&kind=quest&name=q2b&wait=0');
    const sn = (await rq(B, 'GET', '/api/bench')).json(), named = (hs, n) => sn.adb.some(a => a.hs === hs && a.name === n);
    ok(named(HSQ, 'q3a') && named('adb', 'q2a') && named('adb', 'q2b') && sn.adb.some(a => a.hs === 'adb' && a.kind === 'quest' && !a.name), 'named helpers listed with their names, two named ones asking as adb both, the unnamed one still (' + JSON.stringify(sn.adb.map(a => a.hs + ' ' + (a.name || '-'))) + ')');
    const hq = sn.headsets.find(x => x.hs === HSQ);
    ok(!hq || (hq.adb && hq.adb.name === 'q3a'), 'the headset\'s own helper carries its name in its row (' + JSON.stringify(hq && hq.adb) + ')');
    // (fix round: a name is kept once: q2a, which asked as adb, now asks beside a page and is listed there alone; q3a's page id
    // changes and it is listed beside the new one alone)
    await rq(B, 'GET', '/api/bench/next?role=adb&hs=pgq2a001&kind=quest&name=q2a&wait=0');
    await rq(B, 'GET', '/api/bench/next?role=adb&hs=pgq3a002&kind=quest&name=q3a&wait=0');
    const s1 = (await rq(B, 'GET', '/api/bench')).json(), of = n => s1.adb.filter(a => a.name === n).map(a => a.hs);
    ok(JSON.stringify(of('q2a')) === '["pgq2a001"]' && JSON.stringify(of('q3a')) === '["pgq3a002"]' && s1.adb.some(a => a.hs === 'adb' && a.name === 'q2b') && s1.adb.some(a => a.hs === HSQ && !a.name),
      'a named helper listed once, beside the page it asks for now (not still as adb, not beside its old page); other names and the unnamed ones kept (' + JSON.stringify(s1.adb.map(a => a.hs + ' ' + (a.name || '-'))) + ')');
    // (L5, SPEC 39.4: each ask carries the helper's care numbers and fixed words, listed beside it; anything else left out)
    await rq(B, 'GET', '/api/bench/next?role=adb&hs=pgq3a002&kind=quest&name=q3a&heat=47&soc=60&therm=2&rssi=-61&free=41.3&front=other&prox=close&wait=0');
    const c1 = ((await rq(B, 'GET', '/api/bench')).json().adb.find(a => a.name === 'q3a') || {}).care || {};
    ok(c1.heat === 47 && c1.soc === 60 && c1.therm === 2 && c1.rssi === -61 && c1.free === 41.3 && c1.front === 'other' && c1.prox === 'close' && c1.at > 0, 'a helper\'s care listed beside it, with when (' + JSON.stringify(c1) + ')');
    await rq(B, 'GET', '/api/bench/next?role=adb&hs=pgq3a002&kind=quest&name=q3a&heat=40&soc=999&therm=9&rssi=5&free=-1&front=com.secret.app&prox=maybe&ssid=BenchNet&wait=0');
    const c2 = ((await rq(B, 'GET', '/api/bench')).json().adb.find(a => a.name === 'q3a') || {}).care || {};
    ok(c2.heat === 40 && Object.keys(c2).sort().join() === 'at,heat' && !/secret|BenchNet|ssid/.test(JSON.stringify(c2)), 'values out of range, an app\'s name and a network\'s are left out, never an error (' + JSON.stringify(c2) + ')');
    const s2 = await rq(B, 'GET', '/api/bench/next?role=adb&hs=pgq3a002&kind=quest&name=q3a&heat=abc&wait=0');
    const c3 = ((await rq(B, 'GET', '/api/bench')).json().adb.find(a => a.name === 'q3a') || {}).care || {};
    ok(s2.status === 204 && c3.heat === 40, 'an ask with nothing readable keeps the last care (' + s2.status + ')');
    // (HO2, SPEC 39.4 and 41.2: battery, charging, volume, mute, the reading's age, the owner's mark and the device's word)
    await rq(B, 'GET', '/api/bench/next?role=adb&hs=pgq3a002&kind=quest&name=q3a&heat=41&bat=77&chg=1&vol=40&mute=0&look=12&blook=30&vlook=200&own=1&dev=quest-3&wait=0');
    const c4 = ((await rq(B, 'GET', '/api/bench')).json().adb.find(a => a.name === 'q3a') || {}).care || {};
    ok(c4.bat === 77 && c4.chg === true && c4.vol === 40 && c4.mute === false && c4.look === 12 && c4.blook === 30 && c4.vlook === 200 && c4.own === true && c4.dev === 'quest-3', 'the overview\'s readings listed in care (' + JSON.stringify(c4) + ')');
    await rq(B, 'GET', '/api/bench/next?role=adb&hs=pgq3a002&kind=quest&name=q3a&heat=41&bat=101&chg=2&vol=-1&mute=x&look=99999&own=0&dev=pixel&wait=0');
    const c5 = ((await rq(B, 'GET', '/api/bench')).json().adb.find(a => a.name === 'q3a') || {}).care || {};
    ok(Object.keys(c5).sort().join() === 'at,heat', 'out of range or unknown: left out, own only when 1, no other device word (' + JSON.stringify(c5) + ')');
    // (HO fix, SPEC 41.5: held=1 while the helper holds its reopen since bench mode was switched off from the overview: listed as
    // true, absent when not sent or not 1; the same ask's long poll keeps it, a new ask without it ends it, even one that keeps
    // the last numbers)
    const careOf = async () => ((await rq(B, 'GET', '/api/bench')).json().adb.find(a => a.name === 'q3a') || {}).care || {};
    await rq(B, 'GET', '/api/bench/next?role=adb&hs=pgq3a002&kind=quest&name=q3a&heat=41&dev=quest-3&held=1&wait=0');
    const c6 = await careOf();
    await rq(B, 'GET', '/api/bench/next?role=adb&hs=pgq3a002&kind=quest&name=q3a&heat=41&dev=quest-3&held=0&wait=0');
    const c7 = await careOf();
    await rq(B, 'GET', '/api/bench/next?role=adb&hs=pgq3a002&kind=quest&name=q3a&heat=41&dev=quest-3&wait=0');
    const c8 = await careOf();
    ok(c6.held === true && c6.heat === 41 && c6.dev === 'quest-3' && !('held' in c7) && !('held' in c8) && c8.heat === 41, 'held listed in care as true while sent as 1, absent when 0 or not sent (' + JSON.stringify([c6, c7, c8]) + ')');
    const poll = rq(B, 'GET', '/api/bench/next?role=adb&hs=pgq3a002&kind=quest&name=q3a&heat=41&held=1&wait=6');
    await sleep(5600);
    const c9 = await careOf();
    await poll;
    await rq(B, 'GET', '/api/bench/next?role=adb&hs=pgq3a002&kind=quest&name=q3a&heat=abc&wait=0');
    const c10 = await careOf();
    ok(c9.held === true && !('held' in c10) && c10.heat === 41, 'held kept through the same ask\'s long poll (seen again after 5 s), ended by a new ask with no care that keeps the last numbers (' + JSON.stringify([c9, c10]) + ')');
    const phone = { from: 1, to: 2, n: 2, cols: ['t', 'level', 'tempC', 'thermal'], rows: [[1, 80, 31.5, 0], [2, 79, 33.1, 1]], all: { tempC0: 31.5, tempC1: 33.1, thermalMax: 1, level0: 80, level1: 79 } };
    ok((await rq(B, 'POST', `/api/bench/jobs/${jp}/adb`, { vrapi: null, phone, notes: 'phone: 2 rows' })).status === 200, 'the phone\'s rows posted as phone');
    ok((await rq(B, 'POST', `/api/bench/jobs/${jp}/adb`, { phone: 'hot' })).status === 400, 'phone that is not an object: 400');
    const r = (await rq(B, 'GET', '/api/bench/jobs/' + jp)).json();
    ok(r.adb && r.adb.vrapi === null && r.adb.phone.all.tempC1 === 33.1 && r.adb.phone.rows.length === 2, 'phone kept by /adb, vrapi null');
    for (const id of [jp, jq, jh]) await rq(B, 'POST', `/api/bench/jobs/${id}/delete`, {});
  });
  await step('bench: notes keep a snapshot only on a relay with --bench, checked; a test line\'s tag; both in the listing', async () => {
    const snap = { v: 1, at: 1796100000000, release: 'networks-v250', shell: '688eb71964f0fabd', story: 'hello', fp: '1a2b3c4d5e6f7a8b', xr: 'ar', mode: 'explore', chapter: 3, t: 212.4, playing: false, tab: 'net',
      head: [0.0123, 1.6021, -0.0441, 0.0101, 0.2232, -0.004, 0.9747], rigS: 1, state: { n: 3 }, big: false, settings: { occl: 'off' }, extra: 'dropped' };
    const note = o => ({ v: 1, at: 1796100000000, dur: 2, kind: 'headset', audio: null, shots: [], pins: [], context: { story: 'hello', device: 'Quest 3' }, ...o });
    const post = (at, b, h = H) => rq(at, 'POST', '/api/notes', b, { 'Content-Type': 'application/json', ...h });
    const a = await post(B, note({ snap, check: { version: 'networks-v250', id: '2-a1b2c3' }, replay: { frames: [1, 2, 3] } }));
    ok(a.status === 201 && !a.json().warn, 'a note with a snapshot and a check: 201, no warning');
    const n = (await rq(B, 'GET', '/api/notes/' + a.json().id)).json();
    ok(n.snap && n.snap.story === 'hello' && n.snap.head.length === 7 && n.snap.state.n === 3 && !('extra' in n.snap) && !('replay' in n) && n.check.id === '2-a1b2c3', 'kept: the snapshot (its own fields), the check; a replay field ignored');
    const L = (await rq(B, 'GET', '/api/notes')).json().notes.find(x => x.id === a.json().id);
    ok(L && L.snap && L.snap.story === 'hello' && L.snap.mode === 'explore' && L.check && L.check.version === 'networks-v250', 'the listing\'s summary carries snap { story, mode } and check (' + JSON.stringify(L && { snap: L.snap, check: L.check }) + ')');
    const cases = [[{ ...snap, head: [0, 1, 2] }, /head/], [{ ...snap, fp: 'xyz' }, /fp/], [{ ...snap, story: '../x' }, /story/], [{ ...snap, t: null }, /t:/], [{ ...snap, mode: 'x'.repeat(40) }, /mode/], [{ ...snap, state: [1] }, /state/], [{ ...snap, state: { s: 'x'.repeat(25 << 10) } }, /over 24 KB/]];
    for (const [s, re] of cases) {
      const r = await post(B, note({ snap: s }));
      const id = r.json().id, g = id ? (await rq(B, 'GET', '/api/notes/' + id)).json() : {};
      ok(r.status === 201 && re.test(r.json().warn || '') && /^snap: /.test(r.json().warn || '') && !g.snap, 'a snapshot refused (' + (r.json().warn || r.status) + '): the note kept without it');
      if (id) await rq(B, 'POST', `/api/notes/${id}/delete`, {});
    }
    for (const c of [{ version: 'v250', id: '2-a1b2c3' }, { version: 'networks-v250', id: '2-xyz' }, 'networks-v250']) {
      const r = await post(B, note({ check: c }));
      const g = (await rq(B, 'GET', '/api/notes/' + r.json().id)).json();
      ok(r.status === 201 && !('check' in g), 'a check of another shape: dropped (' + JSON.stringify(c) + ')');
      await rq(B, 'POST', `/api/notes/${r.json().id}/delete`, {});
    }
    await rq(B, 'POST', `/api/notes/${a.json().id}/delete`, {});
    // (a relay with notes and no --bench: the snapshot dropped without a word, the note kept; the check kept)
    const TN = fs.mkdtempSync(path.join(T, 'nobench-')), RN = await start(['--notes', TN, '--quiet'], { COLLAB_TOKEN: PASS });
    const b = await post(RN.port, note({ snap, check: { version: 'networks-v250', id: '0-abcdef' } }));
    const g = (await rq(RN.port, 'GET', '/api/notes/' + b.json().id)).json();
    ok(b.status === 201 && !b.json().warn && !g.snap && g.check && g.check.id === '0-abcdef', 'without --bench: the snapshot dropped silently, the note and its check kept');
    RN.kill();
    await new Promise(r => RN.once('exit', r));
  });
  // ---- the overlay
  await step('bench: --bench-overlay refused without --bench and without a password; 404 on a relay without it', async () => {
    const run = args => spawnSync(process.execPath, [path.join(HERE, 'server.mjs'), '--port', '0', '--host', '127.0.0.1', ...args], { encoding: 'utf8', timeout: 10000, env: { ...process.env, RELAY_ARGS: '', COLLAB_TOKEN: '' } });
    const a = run(['--bench-overlay', '--token', PASS]), b = run(['--bench', '--bench-overlay']);
    ok(a.status === 1 && /--bench-overlay is a part of the headset bench: give --bench with it/.test(a.stdout), '--bench-overlay without --bench: refused (' + a.status + ')');
    ok(b.status === 1 && /--bench-overlay needs the relay's password .*on a loopback address too/.test(b.stdout), '--bench-overlay without a password, on loopback: refused (' + b.status + ')');
    const r = await rq(B, 'GET', '/api/overlay');
    ok(r.status === 404 && r.json().error === 'this relay has no overlay', 'GET /api/overlay without the switch: 404 this relay has no overlay');
    const p = (await rq(B, 'GET', '/api/ping')).json();
    ok(p.benchOverlay === false && p.overlay === null, 'its ping: benchOverlay false, overlay null');
    const n = await rq(B, 'GET', `/api/bench/next?hs=${HSQ}&xr=&wait=0`);
    ok(n.status === 204, 'next to a page without the switch: 204 as ever, no ov');
  });
  const TV = fs.mkdtempSync(path.join(T, 'overlay-'));
  let RV = await start(['--static', REPO, '--bench', '--bench-overlay', '--token', PASS, '--notes', TV, '--origin', 'https://test.example']);
  let V = RV.port;
  const idx = JSON.parse(fs.readFileSync(path.join(REPO, 'packages', 'index.json'), 'utf8'));
  const dep = k => JSON.parse(JSON.stringify(idx.packages.find(p => p.key === k)));
  const TEXTRE = /\.(js|mjs|json|md|txt|css|html|svg|csv|tsv|xml|gltf|obj|mtl|glsl|vert|frag|ya?ml)$/i;
  const fileFp = (buf, name) => fpOf(TEXTRE.test(name) ? buf.toString('utf8').replace(/^\uFEFF/, '') : buf.toString('latin1'));
  // an entry as the uploader's scan would write it: the deployed one with these files changed (a Buffer) or left out (null)
  const entryOf = (k, ch) => {
    const E = dep(k);
    for (const [p, b] of Object.entries(ch)) { if (b === null) delete E.files[p]; else E.files[p] = fileFp(b, p); }
    E.fp = fpOf(Object.entries(E.files).map(([p, v]) => p + ' ' + v).join('\n'));
    E.bytes = Object.keys(E.files).reduce((n, p) => n + (ch[p] ? ch[p].length : fs.statSync(path.join(REPO, 'packages', k, p)).size), 0);
    return E;
  };
  const blob = (name, buf, at = V) => rq(at, 'POST', '/api/overlay/blob?name=' + encodeURIComponent(name), buf, { ...H, 'Content-Type': 'application/octet-stream' });
  const commit = (k, entry, ttl, at = V) => rq(at, 'POST', '/api/overlay/' + k, ttl === undefined ? { entry } : { entry, ttl });
  const tokOf = async () => { const n = await rq(V, 'GET', `/api/bench/next?hs=${HSQ}&xr=&wait=0`); return n.json().ov ? n.json().ov.tok : ''; };
  const get = (p, tok, more = {}) => rq(V, 'GET', p, undefined, { ...(tok ? { Cookie: 'theme=x; benchOv=' + tok } : {}), ...more });
  const MAIN = fs.readFileSync(path.join(REPO, 'packages', 'hello', 'main.js')), ICON = fs.readFileSync(path.join(REPO, 'packages', 'hello', 'icon.png'));
  const helloMain = Buffer.from(MAIN.toString('utf8') + '\n// overlay test ' + crypto.randomBytes(4).toString('hex') + '\n'), helloIcon = Buffer.concat([ICON, crypto.randomBytes(64)]);
  const other = idx.packages.find(p => p.key !== 'hello' && p.files['main.js'] && p.bytes < 4e6).key;
  const otherMain = Buffer.from(fs.readFileSync(path.join(REPO, 'packages', other, 'main.js'), 'utf8') + '\n// other ' + crypto.randomBytes(4).toString('hex') + '\n');
  let tok1 = '';
  try {
    await step('bench: the overlay: the password, another origin, the ping, next\'s ov to a page and not to a helper', async () => {
      ok((await rq(V, 'GET', '/api/overlay', undefined, {})).status === 401 && (await rq(V, 'POST', '/api/overlay/blob?name=main.js', Buffer.from('x'), { 'Content-Type': 'application/octet-stream' })).status === 401, 'without the password: 401');
      ok((await rq(V, 'GET', '/api/overlay', undefined, { ...H, Origin: 'https://elsewhere.example' })).status === 403, 'another origin: 403 (the relay\'s --origin)');
      const s = (await rq(V, 'GET', '/api/overlay')).json();
      ok(s.on === false && s.blobs === 0 && s.bytes === 0 && !('tok' in s), 'GET /api/overlay: nothing, no token');
      const p = (await rq(V, 'GET', '/api/ping')).json();
      ok(p.bench === true && p.benchOverlay === true && p.overlay === null, 'ping: benchOverlay true, overlay null');
      const n = await rq(V, 'GET', `/api/bench/next?hs=${HSQ}&xr=&wait=0`);
      ok(n.status === 200 && n.json().job === null && n.json().ov === null && n.headers['x-bench-waiting'] === '0', 'next to a page with none: 200 { job: null, ov: null } (' + n.status + ' ' + n.text.slice(0, 80) + ')');
      ok((await rq(V, 'GET', '/api/bench/next?role=adb&wait=0')).status === 204, 'to a helper: 204, no ov');
    });
    await step('bench: the overlay\'s blobs: fingerprints as the scan\'s, TEXT as the scan\'s, kept by content', async () => {
      const scan = fs.readFileSync(path.join(REPO, 'tools', 'packages', 'scan.mjs'), 'utf8'), m = /const TEXT = (\/.*\/i);/.exec(scan);
      const O = await import('./overlay.mjs');
      ok(m && m[1] === String(O.TEXT), 'relay/overlay.mjs\'s TEXT is tools/packages/scan.mjs\'s (' + (m && m[1]) + ')');
      const H0 = dep('hello');
      for (const f of ['main.js', 'story.json', 'icon.png', 'minis.js']) {
        const r = await blob(f, fs.readFileSync(path.join(REPO, 'packages', 'hello', f)));
        ok(r.status === 200 && r.json().fp === H0.files[f], `the deployed ${f}'s fingerprint, as the index has it (${r.json().fp})`);
      }
      const bom = Buffer.concat([Buffer.from([0xef, 0xbb, 0xbf]), Buffer.from('body { color: red }\n')]), bin = Buffer.from([0, 1, 2, 255, 254, 0xef, 0xbb, 0xbf]);
      for (const [n, b] of [['look/a.css', bom], ['data/x.glsl', Buffer.from('void main() {}')], ['data/y.bin', bin], ['m/z.mp3', bin], ['a.yaml', Buffer.from('a: 1')]]) {
        const r = await blob(n, b);
        ok(r.status === 200 && r.json().fp === fileFp(b, n) && r.json().bytes === b.length, `${n}: ${TEXTRE.test(n) ? 'text (BOM stripped)' : 'binary (latin1)'} as the scan reads it`);
      }
      for (const n of ['.hidden', 'src/build.mjs', 'a/../b.js', 'a/b/c/d/e/f.js', 'x y.js', '']) ok((await blob(n, Buffer.from('x'))).status === 400, `a name refused: ${JSON.stringify(n)}`);
      ok((await rq(V, 'POST', '/api/overlay/blob?name=big.bin', Buffer.alloc((16 << 20) + 10, 1), { ...H, 'Content-Type': 'application/octet-stream' })).status === 413, 'a file over 16 MB: 413');
    });
    await step('bench: an overlay\'s commit refused, in order, naming the first failure', async () => {
      await blob('main.js', helloMain);
      const no = async (k, e, re, what) => { const r = await commit(k, e); ok(r.status === 409 && re.test(r.json().error), what + ' (' + r.status + ' ' + r.text.slice(0, 120) + ')'); };
      await no('nosuchkey', entryOf('hello', { 'main.js': helloMain }), /not a package of this deploy/, 'an unknown key: 409');
      const e1 = entryOf('hello', { 'main.js': helloMain }); e1.files['main.js'] = '0123456789abcdef';
      await no('hello', e1, /main\.js: neither uploaded nor the deployed file/, 'a file\'s fingerprint neither uploaded nor deployed: 409');
      const e2 = entryOf('hello', { 'main.js': helloMain }); e2.fp = '0123456789abcdef';
      await no('hello', e2, /fingerprint does not match its files/, 'a wrong package fingerprint: 409');
      const e3 = entryOf('hello', { 'main.js': helloMain }); e3.title = 'Seven handshakes';
      await no('hello', e3, /story\.json and the entry differ/, 'story.json differing from the entry: 409');
      const sj = JSON.parse(fs.readFileSync(path.join(REPO, 'packages', 'hello', 'story.json'), 'utf8')); sj.needs = 99999;
      const sjb = Buffer.from(JSON.stringify(sj, null, 2) + '\n');
      await blob('story.json', sjb);
      const e4 = entryOf('hello', { 'main.js': helloMain, 'story.json': sjb }); e4.needs = 99999;
      await no('hello', e4, /hello needs shell 99999, this deploy serves \d+/, 'needs past the deploy\'s shell: 409');
      ok((await commit('hello', entryOf('hello', { 'main.js': helloMain }), 5)).status === 400, 'a ttl under 10 s: 400');
    });
    await step('bench: an overlay committed: served only with its token, an address naming its bytes, a left-out file 404', async () => {
      const t0 = await tokOf();
      // (two keys' main.js uploaded interleaved, each committed: each served its own)
      await blob('main.js', helloMain); await blob('main.js', otherMain); await blob('icon.png', helloIcon);
      const E = entryOf('hello', { 'main.js': helloMain, 'icon.png': helloIcon, 'minis.js': null }), E2 = entryOf(other, { 'main.js': otherMain });
      const c = await commit('hello', E);
      ok(c.status === 200 && c.json().fp === E.fp && c.json().base === dep('hello').fp && c.json().until > Date.now() + 7000e3 && c.json().files === 3, 'committed: { key, fp, base, until (2 h), files, bytes } (' + c.text.slice(0, 160) + ')');
      ok((await commit(other, E2, 3600)).status === 200, 'a second key committed');
      await blob('main.js', Buffer.from('// a later upload of main.js changes nothing committed\n'));
      tok1 = await tokOf();
      ok(/^[0-9a-f]{32}$/.test(tok1) && tok1 !== t0, 'next\'s ov carries a new 32-hex token after a commit');
      const n = (await rq(V, 'GET', `/api/bench/next?hs=${HSQ}&xr=&wait=0`)).json().ov;
      ok(n.gen > 0 && n.keys.hello.fp === E.fp && n.keys.hello.base === dep('hello').fp && n.keys[other].fp === E2.fp, 'next\'s ov: gen, until, keys { fp, base }');
      const p = (await rq(V, 'GET', '/api/ping')).json();
      ok(p.overlay && p.overlay.keys.hello.fp === E.fp && !('tok' in p.overlay) && !JSON.stringify(p).includes(tok1), 'the ping names the overlay, never the token');
      ok(!JSON.stringify((await rq(V, 'GET', '/api/overlay')).json()).includes(tok1), 'GET /api/overlay never the token either');
      const disk = fs.readFileSync(path.join(REPO, 'packages', 'index.json'));
      for (const [label, tk] of [['no cookie', ''], ['benchOv=1', '1'], ['a wrong token', crypto.randomBytes(16).toString('hex')]]) {
        const r = await get('/packages/index.json', tk);
        ok(r.status === 200 && r.buf.equals(disk) && !r.headers['x-bench-overlay'], `the index with ${label}: the checkout's, byte for byte`);
      }
      const ri = await get('/packages/index.json', tok1);
      const j = JSON.parse(ri.text);
      ok(ri.status === 200 && ri.headers['x-bench-overlay'] === '1' && /no-store/.test(ri.headers['cache-control']) && /Cookie/.test(ri.headers.vary) && j.packages.find(x => x.key === 'hello').fp === E.fp && j.packages.find(x => x.key === other).fp === E2.fp && j.packages.length === idx.packages.length, 'with the token: the overlaid entries, no-store, Vary: Cookie');
      ok(ri.text === JSON.stringify(Object.assign({}, idx, { packages: idx.packages.map(x => (x.key === 'hello' ? E : x.key === other ? E2 : x)) }), null, 2) + '\n', 'the overlaid index written as the scan writes it');
      const m1 = await get('/packages/hello/main.js?v=' + E.fp, tok1), m0 = await get('/packages/hello/main.js?v=' + E.fp, '');
      ok(m1.status === 200 && m1.buf.equals(helloMain) && /javascript/.test(m1.headers['content-type']), 'main.js?v=<the overlay\'s fp> with the token: the overlay\'s bytes');
      ok(m0.status === 200 && m0.buf.equals(MAIN), 'and without it: the checkout\'s');
      ok((await get('/packages/hello/main.js?v=' + dep('hello').fp, tok1)).buf.equals(MAIN), 'main.js with the deploy\'s v and the token: the checkout\'s (an address names its bytes)');
      ok((await get(`/packages/${other}/main.js`, tok1)).buf.equals(otherMain), `${other}'s main.js: its own bytes, not hello's`);
      const gz = await get('/packages/hello/main.js', tok1, { 'Accept-Encoding': 'gzip' });
      ok(gz.headers['content-encoding'] === 'gzip' && zlib.gunzipSync(gz.buf).equals(helloMain), 'text gzipped when asked');
      const ic = await get('/packages/hello/icon.png?v=' + dep('hello').files['icon.png'], tok1);
      ok(ic.buf.equals(ICON), 'a changed binary file asked with the deploy\'s v and the token: the checkout\'s bytes');
      const icn = await get('/packages/hello/icon.png?v=' + E.files['icon.png'], tok1);
      ok(icn.buf.equals(helloIcon) && icn.headers['content-type'] === 'image/png', 'with its own v: the overlay\'s');
      const rg = await get('/packages/hello/icon.png', tok1, { Range: 'bytes=100-199' });
      ok(rg.status === 206 && rg.buf.equals(helloIcon.subarray(100, 200)) && rg.headers['content-range'] === `bytes 100-199/${helloIcon.length}`, 'a ranged request of an overlaid binary file: 206 with that range');
      ok((await get('/packages/hello/minis.js', tok1)).status === 404 && (await get('/packages/hello/minis.js', '')).status === 200, 'a file the entry leaves out: 404 with the token only');
      ok((await get('/packages/hello/story.json', tok1)).status === 200, 'an unchanged file: the checkout\'s');
      const hd = await rq(V, 'HEAD', '/packages/hello/icon.png', undefined, { Cookie: 'benchOv=' + tok1 });
      ok(hd.status === 200 && hd.buf.length === 0 && +hd.headers['content-length'] === helloIcon.length && hd.headers['x-bench-overlay'] === '1' && hd.headers['accept-ranges'] === 'bytes', 'a HEAD of an overlaid file: its length, no body');
      const et = icn.headers.etag, nm = await get('/packages/hello/icon.png', tok1, { 'If-None-Match': et });
      ok(/^"ov-[0-9a-f]{16}"$/.test(et || '') && nm.status === 304 && nm.buf.length === 0, 'an If-None-Match naming its ETag: 304 (' + et + ')');
      ok((await get('/packages/hello/icon.png', tok1, { Range: 'bytes=99999999-' })).status === 416, 'a range past its end: 416');
      ok((await get('/packages/hello/main.js', 'x'.repeat(33))).buf.equals(MAIN) && (await get('/packages/hello/main.js', tok1.toUpperCase())).buf.equals(MAIN), 'a cookie of another length or case: the checkout\'s (no error)');
      const st = (await rq(V, 'GET', '/api/overlay')).json();
      ok(st.on && st.keys.hello.sent.sort().join() === 'icon.png,main.js' && st.keys.hello.files === 3 && st.blobs > 0, 'GET /api/overlay: keys with the files sent');
    });
    await step('bench: an overlay of a story the deploy does not have: only when asked for (fresh), seen with the token alone', async () => {
      const N = 'newtale', T = p => fs.readFileSync(path.join(REPO, 'packages', 'hello', p));
      const S0 = JSON.parse(T('story.json')); delete S0.minis; delete S0.icon; S0.key = N;
      const nf = { 'story.json': Buffer.from(JSON.stringify(S0, null, 2) + '\n'), 'main.js': Buffer.from(T('main.js').toString('utf8').replace("HOST.register('hello'", "HOST.register('" + N + "'")), 'icon.png': T('icon.png') };
      const mk = (more = {}) => { const { order, ...rest } = S0, files = Object.fromEntries(Object.entries(nf).map(([p, b]) => [p, fileFp(b, p)])); return { ...rest, ...more, fp: fpOf(Object.entries(files).map(([p, v]) => p + ' ' + v).join('\n')), bytes: Object.values(nf).reduce((n, b) => n + b.length, 0), files }; };
      const fresh = (k, entry) => rq(V, 'POST', '/api/overlay/' + k, { entry, ttl: 600, fresh: true });
      const w = await fresh(N, mk());
      ok(w.status === 409 && /story\.json: neither uploaded nor the deployed file/.test(w.json().error), 'its files not uploaded: 409 (' + w.text.slice(0, 120) + ')');
      for (const [p, b] of Object.entries(nf)) await blob(p, b);
      const r0 = await commit(N, mk(), 600), r1 = await rq(V, 'POST', '/api/overlay/' + N, { entry: mk(), ttl: 600, fresh: 1 });
      ok([r0, r1].every(r => r.status === 409 && /not a package of this deploy/.test(r.json().error)), 'without fresh: true refused as ever, a fresh that is not true too');
      const a = await fresh(N, mk({ api: 99 }));
      ok(a.status === 409 && /story\.json and the entry differ/.test(a.json().error), 'an entry that says another api than its story.json: 409 (' + a.text.slice(0, 120) + ')');
      const c = await fresh(N, mk());
      ok(c.status === 200 && c.json().base === '' && c.json().files === 3, 'with fresh: committed, its base \'\' (' + c.text.slice(0, 160) + ')');
      const tk = await tokOf(), ov = (await rq(V, 'GET', `/api/bench/next?hs=${HSQ}&xr=&wait=0`)).json().ov;
      ok(ov.keys[N].base === '' && ov.keys[N].fp === mk().fp && ov.keys.hello, 'next\'s ov names it with base \'\', beside the others');
      const inIdx = JSON.parse((await get('/packages/index.json', tk)).text), out = await get('/packages/index.json', '');
      ok(inIdx.packages.length === idx.packages.length + 1 && inIdx.packages[idx.packages.length].key === N && JSON.stringify(inIdx.order) === JSON.stringify(idx.order), 'the index with the token: it stands after the deploy\'s own, their order kept');
      ok(out.buf.equals(fs.readFileSync(path.join(REPO, 'packages', 'index.json'))), 'the index without the token: the checkout\'s, byte for byte');
      ok((await get(`/packages/${N}/main.js?v=` + mk().fp, tk)).buf.equals(nf['main.js']) && (await get(`/packages/${N}/icon.png?v=` + mk().files['icon.png'], tk)).buf.equals(nf['icon.png']), 'its files with the token');
      ok((await get(`/packages/${N}/main.js?v=` + mk().fp, '')).status === 404 && (await get(`/packages/${N}/main.js?v=0123456789abcdef`, tk)).status === 404 && (await get(`/packages/${N}/minis.js`, tk)).status === 404, 'without it, under another fingerprint, or a file it does not name: 404');
      ok(!fs.existsSync(path.join(REPO, 'packages', N)), 'nothing written into the app\'s folder');
      const x = await rq(V, 'POST', `/api/overlay/${N}/clear`, {});
      ok(x.json().cleared.join() === N && JSON.parse((await get('/packages/index.json', await tokOf())).text).packages.length === idx.packages.length, 'cleared: gone from the index');
      tok1 = await tokOf();
    });
    await step('bench: the overlay\'s token new after a clear and an expiry; clear one and all; ttl 10 s', async () => {
      const c1 = await rq(V, 'POST', `/api/overlay/${other}/clear`, {});
      ok(c1.json().ok && c1.json().cleared.join() === other, 'clear one: { ok, cleared: [key] }');
      const tok2 = await tokOf();
      ok(tok2 && tok2 !== tok1, 'a new token after a clear');
      ok((await get('/packages/hello/main.js', tok1)).buf.equals(MAIN) && (await get('/packages/hello/main.js', tok2)).buf.equals(helloMain), 'the old token answers the checkout\'s, the new one the overlay\'s');
      ok((await get(`/packages/${other}/main.js`, tok2)).buf.equals(fs.readFileSync(path.join(REPO, 'packages', other, 'main.js'))), 'the cleared key: the checkout\'s');
      const ca = await rq(V, 'POST', '/api/overlay/clear', {});
      ok(ca.json().cleared.join() === 'hello' && (await rq(V, 'GET', '/api/ping')).json().overlay === null && (await tokOf()) === '', 'clear all: none holds, next\'s ov null');
      ok((await get('/packages/hello/main.js', tok2)).buf.equals(MAIN), 'and the last token answers the checkout\'s');
      await blob('main.js', helloMain);
      ok((await commit('hello', entryOf('hello', { 'main.js': helloMain }), 10)).status === 200, 'a commit with ttl 10 s');
      const tok3 = await tokOf();
      ok((await get('/packages/hello/main.js', tok3)).buf.equals(helloMain), 'served');
      await sleep(16000);
      ok((await rq(V, 'GET', '/api/ping')).json().overlay === null && (await get('/packages/hello/main.js', tok3)).buf.equals(MAIN), 'expired after its ttl: the checkout\'s again');
      ok(/overlay hello expired/.test(RV.out), 'the log says it expired');
    });
    await step('bench: the overlay\'s memory: 64 MB at most; a restart empties it; the log never says a path\'s bytes or the token', async () => {
      let last = 0;
      for (let i = 0; i < 5; i++) { last = (await rq(V, 'POST', `/api/overlay/blob?name=big${i}.bin`, crypto.randomBytes(15 << 20), { ...H, 'Content-Type': 'application/octet-stream' })).status; if (last !== 200) break; }
      ok(last === 413, 'uploads past 64 MB together: 413');
      const log = RV.out;
      ok(/overlay hello on [0-9a-f]{8} \(2 files, \d+ KB\) until \d\d:\d\d/.test(log) && /overlay hello cleared/.test(log) && new RegExp(`overlay ${other} cleared`).test(log), 'the log says on, cleared and expired lines');
      ok(!log.includes(tok1) && !log.includes('overlay test') && !log.includes('main.js') && !log.includes(PASS), 'no token, no file\'s bytes, no path, no password in the log');
      RV.kill();
      await new Promise(r => RV.once('exit', r));
      RV = await start(['--static', REPO, '--bench', '--bench-overlay', '--token', PASS, '--notes', TV]);
      V = RV.port;
      const s = (await rq(V, 'GET', '/api/overlay')).json();
      ok(s.on === false && s.blobs === 0 && s.bytes === 0 && (await rq(V, 'GET', '/api/ping')).json().overlay === null, 'a restart: empty');
    });
    // (relay/overlay.mjs on its own, on a made-up checkout: what takes minutes or 64 MB of uploads through the relay)
    await step('bench: the overlay on its own: the commit\'s 64 MB cap, the same upload counted once, the sweep of uploads and keys', async () => {
      const { makeOverlay } = await import('./overlay.mjs');
      const R = fs.mkdtempSync(path.join(T, 'ovroot-')), lines = [];
      const sj = { key: 'demo', title: 'Demo', api: 1 }, files = { 'main.js': Buffer.from('// demo\n'), 'story.json': Buffer.from(JSON.stringify(sj, null, 2) + '\n') };
      fs.mkdirSync(path.join(R, 'packages', 'demo'), { recursive: true });
      for (const [p, b] of Object.entries(files)) fs.writeFileSync(path.join(R, 'packages', 'demo', p), b);
      const dfiles = Object.fromEntries(Object.entries(files).map(([p, b]) => [p, fileFp(b, p)]));
      const D = { ...sj, fp: fpOf(Object.entries(dfiles).map(([p, v]) => p + ' ' + v).join('\n')), bytes: files['main.js'].length + files['story.json'].length, files: dfiles };
      fs.writeFileSync(path.join(R, 'packages', 'index.json'), JSON.stringify({ v: 1, packages: [D] }, null, 2) + '\n');
      fs.writeFileSync(path.join(R, 'version.json'), JSON.stringify({ shell: { n: 250, id: '0123456789abcdef' } }));
      const O = makeOverlay({ root: R, log: l => lines.push(l), fingerprint: fpOf });
      // (the routes as relay/api/bench.mjs calls them: io.json answers, io.body hands the request's bytes)
      const call = async (method, p, body) => {
        let got = null;
        const io = { json: (res, status, j) => { got = { status, j }; }, body: async () => (Buffer.isBuffer(body) ? body : Buffer.from(JSON.stringify(body))) };
        await O.api({ method, headers: {} }, {}, new URL('http://x' + p), io);
        return got;
      };
      const big = n => Buffer.alloc(15 << 20, n);
      for (const n of [1, 2, 3]) ok((await call('POST', `/api/overlay/blob?name=d${n}.bin`, big(n))).status === 200, `an upload of 15 MB (${n})`);
      ok((await call('POST', '/api/overlay/blob?name=d1.bin', big(1))).status === 200 && (await call('GET', '/api/overlay')).j.bytes === 45 << 20, 'the same bytes again: counted once (45 MB)');
      const entry = names => {
        const f = { ...dfiles }; let bytes = D.bytes;
        for (const n of names) { f[`d${n}.bin`] = fileFp(big(n), 'x.bin'); bytes += 15 << 20; }
        return { ...sj, fp: fpOf(Object.entries(f).map(([p, v]) => p + ' ' + v).join('\n')), bytes, files: f };
      };
      // (the uploads a commit takes are counted once, as its copies, 23 December 2026: it passes the cap only by naming one upload
      // at several paths, a copy each)
      const f3 = { ...dfiles, 'a1.bin': fileFp(big(1), 'x.bin'), 'a2.bin': fileFp(big(1), 'x.bin'), 'a3.bin': fileFp(big(1), 'x.bin') };
      const c2 = await call('POST', '/api/overlay/demo', { entry: { ...sj, fp: fpOf(Object.entries(f3).map(([p, v]) => p + ' ' + v).join('\n')), bytes: D.bytes + 3 * (15 << 20), files: f3 } });
      ok(c2.status === 413 && /64 MB together/.test(c2.j.error), 'a commit copying 45 MB beside 30 MB of other uploads: 413 (' + c2.status + ')');
      const c1 = await call('POST', '/api/overlay/demo', { entry: entry([1]) });
      const g1 = (await call('GET', '/api/overlay')).j;
      ok(c1.status === 200 && g1.bytes === 45 << 20 && g1.blobs === 2 && g1.keys.demo.main === dfiles['main.js'], 'one of 15 MB: committed, its upload dropped at once (45 MB in all, 2 uploads waiting), main.js\'s fingerprint listed (' + c1.status + ' ' + (g1.bytes >> 20) + ' MB, ' + g1.blobs + ')');
      {
        const O2 = makeOverlay({ root: R, fingerprint: fpOf }), nj = { key: 'fresh', title: 'Fresh', api: 1 };
        const call2 = async (method, p, body) => { let got = null; await O2.api({ method, headers: {} }, {}, new URL('http://x' + p), { json: (res, status, j) => { got = { status, j }; }, body: async () => (Buffer.isBuffer(body) ? body : Buffer.from(JSON.stringify(body))) }); return got; };
        const F = { 'main.js': Buffer.from('// fresh\n'), 'story.json': Buffer.from(JSON.stringify(nj, null, 2) + '\n'), 'd4.bin': big(4), 'd5.bin': big(5), 'd6.bin': Buffer.alloc(9 << 20, 6) };
        const ent = (files, more = {}) => { const f = Object.fromEntries(Object.entries(files).map(([p, x]) => [p, fileFp(x, p)])); return { ...nj, ...more, fp: fpOf(Object.entries(f).map(([p, v]) => p + ' ' + v).join('\n')), bytes: Object.values(files).reduce((n, x) => n + x.length, 0), files: f }; };
        for (const [p, x] of Object.entries(F)) await call2('POST', '/api/overlay/blob?name=' + p, x);
        const n1 = await call2('POST', '/api/overlay/fresh', { entry: ent(F), fresh: true }), s1 = (await call2('GET', '/api/overlay')).j;
        ok(n1.status === 200 && s1.blobs === 0 && s1.bytes === ent(F).bytes, 'a new story of 39 MB, over half the cap: taken, its uploads counted once (' + n1.status + ' ' + JSON.stringify(n1.j).slice(0, 120) + ')');
        const F2 = { ...F, 'main.js': Buffer.from('// fresh, changed\n') };
        await call2('POST', '/api/overlay/blob?name=main.js', F2['main.js']);
        const n2 = await call2('POST', '/api/overlay/fresh', { entry: ent(F2), fresh: true }), s2 = (await call2('GET', '/api/overlay')).j, tk = O2.next().tok;
        ok(n2.status === 200 && s2.bytes === ent(F2).bytes && s2.keys.fresh.has['d4.bin'] === fileFp(F['d4.bin'], 'd4.bin') && (await O2.lookup(['packages', 'fresh', 'd4.bin'], new URL('http://x/packages/fresh/d4.bin'), { headers: { cookie: 'benchOv=' + tk } })).buf.equals(F['d4.bin']), 'put again with only its main.js sent: the rest is what the overlay already held');
        const no2 = async (files, more, re, what) => { for (const [p, x] of Object.entries(files)) await call2('POST', '/api/overlay/blob?name=' + p, x); const r = await call2('POST', '/api/overlay/other', { entry: ent(files, more), fresh: true }); ok(r.status === 409 && re.test(r.j.error), what + ' (' + r.status + ' ' + JSON.stringify(r.j) + ')'); };
        const oj = api => Buffer.from(JSON.stringify({ key: 'other', title: 'Other', api }));
        await no2({ 'main.js': F['main.js'], 'story.json': oj(9) }, { key: 'other', title: 'Other', api: 9 }, /api \(9\) is not the deployed one \(no story here has it\)/, 'a new story of an api no story here has: 409');
        await no2({ 'story.json': oj(1) }, { key: 'other', title: 'Other' }, /needs its main\.js and its story\.json/, 'a new story without its main.js: 409');
      }
      const k0 = O.next(), req = tok => ({ headers: { cookie: 'benchOv=' + tok } }), u = new URL('http://x/packages/demo/d1.bin');
      ok(k0 && /^[0-9a-f]{32}$/.test(k0.tok) && (await O.lookup(['packages', 'demo', 'd1.bin'], u, req(k0.tok))).buf.equals(big(1)), 'served with the token');
      O.sweep(Date.now() + 16 * 60000);
      const s1 = (await call('GET', '/api/overlay')).j;
      ok(s1.blobs === 0 && s1.bytes === 15 << 20 && s1.on && lines.includes('overlay dropped 2 blobs'), 'the sweep after 15 minutes: the uploads dropped, the committed copy kept (' + lines.join('; ') + ')');
      ok((await O.lookup(['packages', 'demo', 'd1.bin'], u, req(k0.tok))).buf.equals(big(1)), 'and still served from the overlay\'s own copy');
      O.sweep(Date.now() + 7201e3);
      ok(O.next() === null && O.ping() === null && lines.includes('overlay demo expired') && (await O.lookup(['packages', 'demo', 'd1.bin'], u, req(k0.tok))) === null, 'the sweep past its ttl: expired, the old token answers nothing overlaid');
      ok(lines.every(l => !l.includes(k0.tok) && !l.includes('d1.bin')), 'no token or path in its log lines');
    });
    // (a story with an order and in the form, v282, on a made-up checkout: its story.json says order, the entry the scan
    // writes leaves it out (the index's order list carries it), so the overlay compares story.json without it. Before, every
    // story with an order was refused 'story.json and the entry differ': the headset bench, 4 December 2026)
    await step('bench: the overlay of a story with an order and in the form: the scan\'s entry committed, story.json\'s order not in it', async () => {
      const { makeOverlay } = await import('./overlay.mjs');
      const mk = () => {
        const R = fs.mkdtempSync(path.join(T, 'ovord-'));
        for (const f of ['stories/list.js', 'tools/packages/SPEC.md']) { fs.mkdirSync(path.dirname(path.join(R, f)), { recursive: true }); fs.copyFileSync(path.join(REPO, f), path.join(R, f)); }
        fs.mkdirSync(path.join(R, 'packages', 'hello'), { recursive: true });
        for (const f of ['main.js', 'minis.js', 'icon.png']) fs.copyFileSync(path.join(REPO, 'packages', 'hello', f), path.join(R, 'packages', 'hello', f));
        const sj = JSON.parse(fs.readFileSync(path.join(REPO, 'packages', 'hello', 'story.json'), 'utf8')); sj.order = 500;
        fs.writeFileSync(path.join(R, 'packages', 'hello', 'story.json'), JSON.stringify(sj, null, 2) + '\n');
        fs.writeFileSync(path.join(R, 'version.json'), JSON.stringify({ shell: { n: 99999, id: '0123456789abcdef' } }));
        return R;
      };
      const scan = R => { execFileSync(process.execPath, [path.join(REPO, 'tools', 'packages', 'scan.mjs'), '--root', R], { encoding: 'utf8' }); return JSON.parse(fs.readFileSync(path.join(R, 'packages', 'index.json'), 'utf8')); };
      const R = mk(), C = mk(), D = scan(R).packages.find(p => p.key === 'hello');
      const changed = Buffer.from(fs.readFileSync(path.join(C, 'packages', 'hello', 'main.js'), 'utf8') + '\n// an overlay of a story with an order ' + crypto.randomBytes(4).toString('hex') + '\n');
      fs.writeFileSync(path.join(C, 'packages', 'hello', 'main.js'), changed);
      const ci = scan(C), E = ci.packages.find(p => p.key === 'hello');
      ok(D && D.engine >= 1 && /^\/\/#use /m.test(changed.toString('utf8')) && !('order' in E) && ci.order && ci.order.includes('hello') && E.fp !== D.fp, 'the made-up story: in the form (engine, //#use lines), an order in story.json, none in the scan\'s entry (' + JSON.stringify({ engine: D && D.engine, order: ci.order }) + ')');
      const O = makeOverlay({ root: R, log: () => {}, fingerprint: fpOf });
      const call = async (method, p, body) => {
        let got = null;
        const io = { json: (res, status, j) => { got = { status, j }; }, body: async () => (Buffer.isBuffer(body) ? body : Buffer.from(JSON.stringify(body))) };
        await O.api({ method, headers: {} }, {}, new URL('http://x' + p), io);
        return got;
      };
      ok((await call('POST', '/api/overlay/blob?name=main.js', changed)).status === 200, 'its changed main.js uploaded');
      const c = await call('POST', '/api/overlay/hello', { entry: E });
      ok(c.status === 200 && c.j.fp === E.fp && c.j.base === D.fp, 'committed: the scan\'s entry of a story with an order (' + c.status + ' ' + JSON.stringify(c.j).slice(0, 120) + ')');
      const k = O.next(), got = k && await O.lookup(['packages', 'hello', 'main.js'], new URL('http://x/packages/hello/main.js?v=' + E.fp), { headers: { cookie: 'benchOv=' + k.tok } });
      ok(!!got && got.buf.equals(changed), 'and served with the token: the changed main.js');
      const bad = JSON.parse(JSON.stringify(E)); bad.title = 'Seven handshakes';
      ok((await call('POST', '/api/overlay/hello', { entry: bad })).status === 409, 'an entry that does differ from story.json beside the order: still refused');
    });
  } finally { RV.kill(); }
}

// the route table's answers as the relay gave them before it (19 December 2026): ROUTES_SEEN with the password, GET, HEAD, POST,
// PUT and DELETE; ROUTES_OPEN, what is not 401 without it; ROUTES_BARE, a relay with no password and every family off; ROUTES_BIG,
// a body over its limit (pw: the password, none, wrong). Printed by `node relay/test.mjs --routes --print`
const ROUTES_SEEN = {
  "/api": ["404 j \"not found\"", "404 j", "404 j \"not found\"", "404 j \"not found\"", "404 j \"not found\""],
  "/api/": ["404 j \"not found\"", "404 j", "404 j \"not found\"", "404 j \"not found\"", "404 j \"not found\""],
  "/api/zzz": ["404 j \"not found\"", "404 j", "404 j \"not found\"", "404 j \"not found\"", "404 j \"not found\""],
  "/api/healthx": ["404 j \"not found\"", "404 j", "404 j \"not found\"", "404 j \"not found\"", "404 j \"not found\""],
  "/api/health": ["200 j", "405 j", "405 j \"method not allowed\"", "405 j \"method not allowed\"", "405 j \"method not allowed\""],
  "/api/health/x": ["404 j \"not found\"", "404 j", "404 j \"not found\"", "404 j \"not found\"", "404 j \"not found\""],
  "/api/ping": ["200 j", "405 j", "405 j \"method not allowed\"", "405 j \"method not allowed\"", "405 j \"method not allowed\""],
  "/api/ping/x": ["404 j \"not found\"", "404 j", "404 j \"not found\"", "404 j \"not found\"", "404 j \"not found\""],
  "/api/near": ["200 j", "405 j", "405 j \"method not allowed\"", "405 j \"method not allowed\"", "405 j \"method not allowed\""],
  "/api/near/x": ["404 j \"not found\"", "404 j", "404 j \"not found\"", "404 j \"not found\"", "404 j \"not found\""],
  "/api/rooms": ["200 j", "405 j", "201 j", "405 j \"method not allowed\"", "405 j \"method not allowed\""],
  "/api/rooms/": ["404 j \"not found\"", "404 j", "404 j \"not found\"", "404 j \"not found\"", "404 j \"not found\""],
  "/api/rooms/<room>": ["200 j", "405 j", "405 j \"method not allowed\"", "405 j \"method not allowed\"", "405 j \"method not allowed\""],
  "/api/rooms/zzz": ["404 j \"no such room\"", "405 j", "405 j \"method not allowed\"", "405 j \"method not allowed\"", "405 j \"method not allowed\""],
  "/api/rooms/ABCD": ["404 j \"not found\"", "404 j", "404 j \"not found\"", "404 j \"not found\"", "404 j \"not found\""],
  "/api/rooms/<room>/reload": ["405 j \"method not allowed\"", "405 j", "400 j \"n: the order's id is needed\"", "405 j \"method not allowed\"", "405 j \"method not allowed\""],
  "/api/rooms/<room>/x": ["404 j \"not found\"", "404 j", "404 j \"not found\"", "404 j \"not found\"", "404 j \"not found\""],
  "/api/log": ["405 j \"method not allowed\"", "405 j", "400 j \"body is not JSON\"", "405 j \"method not allowed\"", "405 j \"method not allowed\""],
  "/api/log/x": ["404 j \"not found\"", "404 j", "404 j \"not found\"", "404 j \"not found\"", "404 j \"not found\""],
  "/api/watch": ["200 e", "405 j", "405 j \"method not allowed\"", "405 j \"method not allowed\"", "405 j \"method not allowed\""],
  "/api/watch/x": ["404 j \"not found\"", "404 j", "404 j \"not found\"", "404 j \"not found\"", "404 j \"not found\""],
  "/api/watchx": ["404 j \"not found\"", "404 j", "404 j \"not found\"", "404 j \"not found\"", "404 j \"not found\""],
  "/api/trackers": ["200 j", "405 j", "405 j \"method not allowed\"", "405 j \"method not allowed\"", "405 j \"method not allowed\""],
  "/api/trackers/still": ["400 j \"id: a tracker's serial number is needed\"", "405 j", "405 j \"method not allowed\"", "405 j \"method not allowed\"", "405 j \"method not allowed\""],
  "/api/trackers/still?id=x&ms=300": ["200 j \"tracker x is not seen: is it switched on, and in view of the base stations?\"", "405 j", "405 j \"method not allowed\"", "405 j \"method not allowed\"", "405 j \"method not allowed\""],
  "/api/trackers/x": ["404 j \"not found\"", "404 j", "404 j \"not found\"", "404 j \"not found\"", "404 j \"not found\""],
  "/api/notes": ["200 j", "405 allow=GET, POST j", "400 j \"the body is a JSON object (see tools/notes/SPEC.md)\"", "405 allow=GET, POST j \"method not allowed\"", "405 allow=GET, POST j \"method not allowed\""],
  "/api/notes/": ["404 j \"no such endpoint\"", "404 j", "404 j \"no such endpoint\"", "404 j \"no such endpoint\"", "404 j \"no such endpoint\""],
  "/api/notes/x": ["404 j \"no such note\"", "404 j", "404 j \"no such note\"", "404 j \"no such note\"", "404 j \"no such note\""],
  "/api/notes/20260101-000000-abcd": ["404 j \"no such note\"", "405 allow=GET, POST j", "400 j \"the body is { status?, transcript? }\"", "405 allow=GET, POST j \"method not allowed\"", "405 allow=GET, POST j \"method not allowed\""],
  "/api/notes/20260101-000000-abcd/audio": ["404 j \"no such note\"", "404 j", "405 allow=GET, HEAD j \"method not allowed\"", "405 allow=GET, HEAD j \"method not allowed\"", "405 allow=GET, HEAD j \"method not allowed\""],
  "/api/notes/20260101-000000-abcd/shot/1": ["404 j \"no such note\"", "404 j", "405 allow=GET, HEAD j \"method not allowed\"", "405 allow=GET, HEAD j \"method not allowed\"", "405 allow=GET, HEAD j \"method not allowed\""],
  "/api/notes/20260101-000000-abcd/shot/3": ["404 j \"no such endpoint\"", "404 j", "404 j \"no such endpoint\"", "404 j \"no such endpoint\"", "404 j \"no such endpoint\""],
  "/api/notes/20260101-000000-abcd/x": ["404 j \"no such endpoint\"", "404 j", "404 j \"no such endpoint\"", "404 j \"no such endpoint\"", "404 j \"no such endpoint\""],
  "/api/notes/x/audio": ["404 j \"no such note\"", "404 j", "404 j \"no such note\"", "404 j \"no such note\"", "404 j \"no such note\""],
  "/api/notes/x/delete": ["404 j \"no such note\"", "404 j", "404 j \"no such note\"", "404 j \"no such note\"", "404 j \"no such note\""],
  "/api/logs": ["200 j", "405 allow=GET, POST j", "400 j \"the body is a JSON object (see tools/notes/SPEC.md, \\\"Run logs\\\")\"", "405 allow=GET, POST j \"method not allowed\"", "405 allow=GET, POST j \"method not allowed\""],
  "/api/logs/": ["404 j \"no such endpoint\"", "404 j", "404 j \"no such endpoint\"", "404 j \"no such endpoint\"", "404 j \"no such endpoint\""],
  "/api/logs/x": ["404 j \"no such run\"", "404 j", "404 j \"no such run\"", "404 j \"no such run\"", "404 j \"no such run\""],
  "/api/logs/20260101-000000-abcd": ["404 j \"no such run\"", "405 allow=GET, POST j", "400 j \"the body is { seq, rows, end? }\"", "405 allow=GET, POST j \"method not allowed\"", "405 allow=GET, POST j \"method not allowed\""],
  "/api/logs/20260101-000000-abcd/x": ["404 j \"no such endpoint\"", "404 j", "404 j \"no such endpoint\"", "404 j \"no such endpoint\"", "404 j \"no such endpoint\""],
  "/api/logs/x/delete": ["404 j \"no such run\"", "404 j", "404 j \"no such run\"", "404 j \"no such run\"", "404 j \"no such run\""],
  "/api/nets": ["200 j", "405 allow=GET, POST j", "400 j \"the body is a shared network: { v: 1, name, prot, kinds, a, b, k, s? } (relay/README.md, \\\"Shared networks\\\")\"", "405 allow=GET, POST j \"method not allowed\"", "405 allow=GET, POST j \"method not allowed\""],
  "/api/nets/": ["404 j \"no such endpoint\"", "404 j", "404 j \"no such endpoint\"", "404 j \"no such endpoint\"", "404 j \"no such endpoint\""],
  "/api/nets/x": ["404 j \"no such network\"", "404 j", "404 j \"no such network\"", "404 j \"no such network\"", "404 j \"no such network\""],
  "/api/nets/abcdefghijkl": ["404 j \"no such network\"", "404 j", "405 allow=GET j \"method not allowed\"", "405 allow=GET j \"method not allowed\"", "405 allow=GET j \"method not allowed\""],
  "/api/nets/abcdefghijkl/x": ["404 j \"no such endpoint\"", "404 j", "404 j \"no such endpoint\"", "404 j \"no such endpoint\"", "404 j \"no such endpoint\""],
  "/api/nets/x/delete": ["404 j \"no such network\"", "404 j", "404 j \"no such network\"", "404 j \"no such network\"", "404 j \"no such network\""],
  "/api/bench": ["200 j", "405 allow=GET j", "405 allow=GET j \"method not allowed\"", "405 allow=GET j \"method not allowed\"", "405 allow=GET j \"method not allowed\""],
  "/api/bench/": ["404 j \"no such endpoint\"", "404 j", "404 j \"no such endpoint\"", "404 j \"no such endpoint\"", "404 j \"no such endpoint\""],
  "/api/bench/x": ["404 j \"no such endpoint\"", "404 j", "404 j \"no such endpoint\"", "404 j \"no such endpoint\"", "404 j \"no such endpoint\""],
  "/api/bench/hello": ["405 allow=POST j \"method not allowed\"", "405 allow=POST j", "400 j \"the body is not JSON\"", "405 allow=POST j \"method not allowed\"", "405 allow=POST j \"method not allowed\""],
  "/api/bench/hello/x": ["404 j \"no such endpoint\"", "404 j", "404 j \"no such endpoint\"", "404 j \"no such endpoint\"", "404 j \"no such endpoint\""],
  "/api/bench/next": ["400 j \"hs: the headset's id (eight letters and digits)\"", "405 allow=GET j", "405 allow=GET j \"method not allowed\"", "405 allow=GET j \"method not allowed\"", "405 allow=GET j \"method not allowed\""],
  "/api/bench/jobs": ["200 j", "405 allow=GET, POST j", "400 j \"the body is not JSON\"", "405 allow=GET, POST j \"method not allowed\"", "405 allow=GET, POST j \"method not allowed\""],
  "/api/bench/jobs/": ["404 j \"no such endpoint\"", "404 j", "404 j \"no such endpoint\"", "404 j \"no such endpoint\"", "404 j \"no such endpoint\""],
  "/api/bench/jobs/x": ["404 j \"no such job\"", "404 j", "404 j \"no such job\"", "404 j \"no such job\"", "404 j \"no such job\""],
  "/api/bench/jobs/20260101-000000-abcd": ["404 j \"no such job\"", "404 j", "404 j \"no such job\"", "404 j \"no such job\"", "404 j \"no such job\""],
  "/api/bench/jobs/20260101-000000-abcd/progress": ["404 j \"no such job\"", "404 j", "404 j \"no such job\"", "404 j \"no such job\"", "404 j \"no such job\""],
  "/api/bench/jobs/<job>": ["200 j", "405 allow=GET j", "405 allow=GET j \"method not allowed\"", "405 allow=GET j \"method not allowed\"", "405 allow=GET j \"method not allowed\""],
  "/api/bench/jobs/<job>/progress": ["405 allow=POST j \"method not allowed\"", "405 allow=POST j", "400 j \"the body is not JSON\"", "405 allow=POST j \"method not allowed\"", "405 allow=POST j \"method not allowed\""],
  "/api/bench/jobs/<job>/result": ["405 allow=POST j \"method not allowed\"", "405 allow=POST j", "400 j \"the body is not JSON\"", "405 allow=POST j \"method not allowed\"", "405 allow=POST j \"method not allowed\""],
  "/api/bench/jobs/<job>/adb": ["405 allow=POST j \"method not allowed\"", "405 allow=POST j", "400 j \"the body is not JSON\"", "405 allow=POST j \"method not allowed\"", "405 allow=POST j \"method not allowed\""],
  "/api/bench/jobs/<job>/back": ["405 allow=POST j \"method not allowed\"", "405 allow=POST j", "400 j \"the body is not JSON\"", "405 allow=POST j \"method not allowed\"", "405 allow=POST j \"method not allowed\""],
  "/api/bench/jobs/<job>/pic": ["404 j \"no such picture\"", "405 allow=POST j", "400 j \"n: 1 to 20\"", "405 allow=POST j \"method not allowed\"", "405 allow=POST j \"method not allowed\""],
  "/api/bench/jobs/<job>/pic/1": ["404 j \"no such picture\"", "404 j", "404 j \"no such endpoint\"", "404 j \"no such endpoint\"", "404 j \"no such endpoint\""],
  "/api/bench/jobs/<job>/devshot/1": ["404 j \"no such picture\"", "404 j", "404 j \"no such endpoint\"", "404 j \"no such endpoint\"", "404 j \"no such endpoint\""],
  "/api/bench/jobs/<job>/progress/1": ["404 j \"no such endpoint\"", "404 j", "404 j \"no such endpoint\"", "404 j \"no such endpoint\"", "404 j \"no such endpoint\""],
  "/api/bench/jobs/<job>/x": ["404 j \"no such endpoint\"", "404 j", "404 j \"no such endpoint\"", "404 j \"no such endpoint\"", "404 j \"no such endpoint\""],
  "/api/bench/jobs/<job>/systrace/0/raw": ["404 j \"not a system trace step of this job\"", "404 j", "404 j \"not a system trace step of this job\"", "404 j \"not a system trace step of this job\"", "404 j \"not a system trace step of this job\""],
  "/api/bench/jobs/<job>/systrace/0/names": ["404 j \"not a system trace step of this job\"", "404 j", "404 j \"not a system trace step of this job\"", "404 j \"not a system trace step of this job\"", "404 j \"not a system trace step of this job\""],
  "/api/bench/jobs/20260101-000000-abcd/systrace/0/raw": ["404 j \"no such job\"", "404 j", "404 j \"no such job\"", "404 j \"no such job\"", "404 j \"no such job\""],
  "/api/bench/rooms": ["405 allow=POST j \"method not allowed\"", "405 allow=POST j", "400 j \"the body is not JSON\"", "405 allow=POST j \"method not allowed\"", "405 allow=POST j \"method not allowed\""],
  "/api/bench/rooms/x": ["404 j \"no such endpoint\"", "404 j", "404 j \"no such endpoint\"", "404 j \"no such endpoint\"", "404 j \"no such endpoint\""],
  "/api/bench/groups": ["200 j", "405 allow=GET, POST j", "400 j \"the body is not JSON\"", "405 allow=GET, POST j \"method not allowed\"", "405 allow=GET, POST j \"method not allowed\""],
  "/api/bench/groups/": ["404 j \"no such endpoint\"", "404 j", "404 j \"no such endpoint\"", "404 j \"no such endpoint\"", "404 j \"no such endpoint\""],
  "/api/bench/groups/x": ["404 j \"no such group\"", "404 j", "404 j \"no such group\"", "404 j \"no such group\"", "404 j \"no such group\""],
  "/api/bench/groups/g20260101-000000-abcd": ["404 j \"no such group\"", "404 j", "404 j \"no such group\"", "404 j \"no such group\"", "404 j \"no such group\""],
  "/api/bench/groups/<group>": ["200 j", "405 allow=GET j", "405 allow=GET j \"method not allowed\"", "405 allow=GET j \"method not allowed\"", "405 allow=GET j \"method not allowed\""],
  "/api/bench/groups/<group>/sync": ["405 allow=POST j \"method not allowed\"", "405 allow=POST j", "400 j \"the body is not JSON\"", "405 allow=POST j \"method not allowed\"", "405 allow=POST j \"method not allowed\""],
  "/api/bench/groups/<group>/room": ["405 allow=POST j \"method not allowed\"", "405 allow=POST j", "400 j \"the body is not JSON\"", "405 allow=POST j \"method not allowed\"", "405 allow=POST j \"method not allowed\""],
  "/api/bench/groups/<group>/x": ["404 j \"no such endpoint\"", "404 j", "404 j \"no such endpoint\"", "404 j \"no such endpoint\"", "404 j \"no such endpoint\""],
  "/api/bench/preflight": ["200 j", "405 allow=GET, POST j", "400 j \"the body is not JSON\"", "405 allow=GET, POST j \"method not allowed\"", "405 allow=GET, POST j \"method not allowed\""],
  "/api/bench/preflight/x": ["404 j \"no such endpoint\"", "404 j", "404 j \"no such endpoint\"", "404 j \"no such endpoint\"", "404 j \"no such endpoint\""],
  "/api/benchx": ["404 j \"not found\"", "404 j", "404 j \"not found\"", "404 j \"not found\"", "404 j \"not found\""],
  "/api/overlay": ["200 j", "405 allow=GET j", "405 allow=GET j \"method not allowed\"", "405 allow=GET j \"method not allowed\"", "405 allow=GET j \"method not allowed\""],
  "/api/overlay/": ["404 j \"no such endpoint\"", "404 j", "404 j \"no such endpoint\"", "404 j \"no such endpoint\"", "404 j \"no such endpoint\""],
  "/api/overlay/blob": ["405 allow=POST j \"method not allowed\"", "405 allow=POST j", "400 j \"name: the file's path inside the package (segments of A-Z a-z 0-9 . _ -, none starting with a dot, at most five, not under src/)\"", "405 allow=POST j \"method not allowed\"", "405 allow=POST j \"method not allowed\""],
  "/api/overlay/clear": ["405 allow=POST j \"method not allowed\"", "405 allow=POST j", "200 j", "405 allow=POST j \"method not allowed\"", "405 allow=POST j \"method not allowed\""],
  "/api/overlay/hello": ["405 allow=POST j \"method not allowed\"", "405 allow=POST j", "400 j \"the body is not JSON\"", "405 allow=POST j \"method not allowed\"", "405 allow=POST j \"method not allowed\""],
  "/api/overlay/hello/clear": ["405 allow=POST j \"method not allowed\"", "405 allow=POST j", "200 j", "405 allow=POST j \"method not allowed\"", "405 allow=POST j \"method not allowed\""],
  "/api/overlay/Bad": ["404 j \"no such endpoint\"", "404 j", "404 j \"no such endpoint\"", "404 j \"no such endpoint\"", "404 j \"no such endpoint\""],
  "/api/overlay/hello/x": ["404 j \"no such endpoint\"", "404 j", "404 j \"no such endpoint\"", "404 j \"no such endpoint\"", "404 j \"no such endpoint\""],
  "/api/scenes": ["200 j", "405 j", "400 j \"the body is { \\\"name\\\": \\\"<the scene's name>\\\", \\\"from\\\": \\\"<a scene to copy>\\\" (optional) }\"", "405 j \"method not allowed\"", "405 j \"method not allowed\""],
  "/api/scenes/": ["404 j \"not found\"", "404 j", "404 j \"not found\"", "404 j \"not found\"", "404 j \"not found\""],
  "/api/scenes/test": ["200 j", "405 j", "405 j \"method not allowed\"", "405 j \"method not allowed\"", "405 j \"method not allowed\""],
  "/api/scenes/nope": ["404 j \"no such scene\"", "405 j", "405 j \"method not allowed\"", "405 j \"method not allowed\"", "405 j \"method not allowed\""],
  "/api/scenes/%zz": ["404 j \"no such scene\"", "405 j", "405 j \"method not allowed\"", "405 j \"method not allowed\"", "405 j \"method not allowed\""],
  "/api/scenes/test/layout": ["405 j \"method not allowed\"", "405 j", "400 j \"not a layout: a JSON object with studio: 1\"", "405 j \"method not allowed\"", "405 j \"method not allowed\""],
  "/api/scenes/test/file?path=models/x.glb": ["405 j \"method not allowed\"", "405 j", "200 j", "405 j \"method not allowed\"", "405 j \"method not allowed\""],
  "/api/scenes/test/sound?path=sounds/s.mp3": ["405 j \"method not allowed\"", "405 j", "501 j \"this relay has no ffmpeg to make sounds MP3 (install ffmpeg, or name it with --ffmpeg <path>)\"", "405 j \"method not allowed\"", "405 j \"method not allowed\""],
  "/api/scenes/test/put?path=models/y.glb&size=3": ["405 j \"method not allowed\"", "405 j", "501 j \"uploads straight into the storage are for scenes kept in R2 (--scenes r2): send the file to .../file here\"", "405 j \"method not allowed\"", "405 j \"method not allowed\""],
  "/api/scenes/test/done?path=models/y.glb": ["405 j \"method not allowed\"", "405 j", "501 j \"uploads straight into the storage are for scenes kept in R2 (--scenes r2): send the file to .../file here\"", "405 j \"method not allowed\"", "405 j \"method not allowed\""],
  "/api/scenes/test/copy": ["405 j \"method not allowed\"", "405 j", "400 j \"the body is { \\\"from\\\": \\\"<the scene it is in>\\\", \\\"path\\\": \\\"<its path there>\\\", \\\"as\\\": \\\"<its path here>\\\" (optional), \\\"replace\\\": true (optional) }\"", "405 j \"method not allowed\"", "405 j \"method not allowed\""],
  "/api/scenes/test/video": ["405 j \"method not allowed\"", "405 j", "501 j \"this relay cannot convert videos (it needs ffmpeg with the H.264 and AAC encoders: install it, or name it with --ffmpeg <path>)\"", "405 j \"method not allowed\"", "405 j \"method not allowed\""],
  "/api/scenes/test/remove": ["405 j \"method not allowed\"", "405 j", "400 j \"the body is { \\\"path\\\": \\\"<a prefab: prefabs/<name>.json, or its picture>\\\" }\"", "405 j \"method not allowed\"", "405 j \"method not allowed\""],
  "/api/scenes/test/jobs/abc": ["404 j \"no such job (jobs are forgotten an hour after they end, or when the relay restarts)\"", "405 j", "405 j \"method not allowed\"", "405 j \"method not allowed\"", "405 j \"method not allowed\""],
  "/api/scenes/test/jobs/!!": ["404 j \"not found\"", "404 j", "404 j \"not found\"", "404 j \"not found\"", "404 j \"not found\""],
  "/api/scenes/test/zzz": ["404 j \"not found\"", "404 j", "404 j \"not found\"", "404 j \"not found\"", "404 j \"not found\""],
  "/api/scenes/test/layout/x": ["404 j \"not found\"", "404 j", "404 j \"not found\"", "404 j \"not found\"", "404 j \"not found\""],
  "/api/scenes/watch": ["200 e", "405 j", "405 j \"method not allowed\"", "405 j \"method not allowed\"", "405 j \"method not allowed\""],
  "/api/scenes/watch/x": ["404 j \"not found\"", "404 j", "404 j \"not found\"", "404 j \"not found\"", "404 j \"not found\""],
  "/api/prefabs": ["200 j", "405 j", "405 j \"method not allowed\"", "405 j \"method not allowed\"", "405 j \"method not allowed\""],
  "/api/prefabs/x": ["404 j \"not found\"", "404 j", "404 j \"not found\"", "404 j \"not found\"", "404 j \"not found\""],
  "/api/prefabsx": ["404 j \"not found\"", "404 j", "404 j \"not found\"", "404 j \"not found\"", "404 j \"not found\""],
  "/api/scenesx": ["404 j \"not found\"", "404 j", "404 j \"not found\"", "404 j \"not found\"", "404 j \"not found\""],
  "/scenes/test/layout.json": ["200 o", "200 o", "405 allow=GET, HEAD, OPTIONS t \"Method not allowed\"", "405 allow=GET, HEAD, OPTIONS t \"Method not allowed\"", "405 allow=GET, HEAD, OPTIONS t \"Method not allowed\""],
  "/scenes/test/nope.glb": ["404 t \"Not found\"", "404 t", "405 allow=GET, HEAD, OPTIONS t \"Method not allowed\"", "405 allow=GET, HEAD, OPTIONS t \"Method not allowed\"", "405 allow=GET, HEAD, OPTIONS t \"Method not allowed\""],
  "/scenes/": ["404 t \"Not found\"", "404 t", "405 allow=GET, HEAD, OPTIONS t \"Method not allowed\"", "405 allow=GET, HEAD, OPTIONS t \"Method not allowed\"", "405 allow=GET, HEAD, OPTIONS t \"Method not allowed\""],
  "/upload": ["302 -", "302 -", "405 allow=GET, HEAD t \"Method not allowed\"", "405 allow=GET, HEAD t \"Method not allowed\"", "405 allow=GET, HEAD t \"Method not allowed\""],
  "/upload/x": ["404 t \"Not found\"", "404 t", "405 allow=GET, HEAD t \"Method not allowed\"", "405 allow=GET, HEAD t \"Method not allowed\"", "405 allow=GET, HEAD t \"Method not allowed\""],
  "/peerjs": ["200 j", "405 j", "405 j \"method not allowed\"", "405 j \"method not allowed\"", "405 j \"method not allowed\""],
  "/peerjs/peerjs/id": ["401 j \"missing or wrong token\"", "405 j", "405 j \"method not allowed\"", "405 j \"method not allowed\"", "405 j \"method not allowed\""],
  "/peerjs/peerjs/peers": ["401 j \"missing or wrong token\"", "405 j", "405 j \"method not allowed\"", "405 j \"method not allowed\"", "405 j \"method not allowed\""],
  "/peerjs/x": ["404 j \"not found\"", "405 j", "405 j \"method not allowed\"", "405 j \"method not allowed\"", "405 j \"method not allowed\""],
  "/index.html": ["200 h", "200 h", "405 allow=GET, HEAD t \"Method not allowed\"", "405 allow=GET, HEAD t \"Method not allowed\"", "405 allow=GET, HEAD t \"Method not allowed\""],
  "/x": ["404 t \"Not found\"", "404 t", "405 allow=GET, HEAD t \"Method not allowed\"", "405 allow=GET, HEAD t \"Method not allowed\"", "405 allow=GET, HEAD t \"Method not allowed\""],
  "/api/bench/groups/<group>/cancel": ["405 allow=POST j \"method not allowed\"", "405 allow=POST j", "200 j", "405 allow=POST j \"method not allowed\"", "405 allow=POST j \"method not allowed\""],
  "/api/bench/jobs/<job>/cancel": ["405 allow=POST j \"method not allowed\"", "405 allow=POST j", "200 j", "405 allow=POST j \"method not allowed\"", "405 allow=POST j \"method not allowed\""],
  "/api/bench/jobs/<job>/delete": ["405 allow=POST j \"method not allowed\"", "405 allow=POST j", "200 j", "404 j \"no such job\"", "404 j \"no such job\""],
  "/api/notes/20260101-000000-abcd/delete": ["405 allow=POST j \"method not allowed\"", "405 allow=POST j", "404 j \"no such note\"", "405 allow=POST j \"method not allowed\"", "405 allow=POST j \"method not allowed\""],
  "/api/logs/20260101-000000-abcd/delete": ["405 allow=POST j \"method not allowed\"", "405 allow=POST j", "404 j \"no such run\"", "405 allow=POST j \"method not allowed\"", "405 allow=POST j \"method not allowed\""],
  "/api/nets/abcdefghijkl/delete": ["405 allow=POST j \"method not allowed\"", "405 allow=POST j", "404 j \"no such network\"", "405 allow=POST j \"method not allowed\"", "405 allow=POST j \"method not allowed\""],
};
const ROUTES_OPEN = {
  "GET /api/health": "200 j",
  "GET /upload": "302 -",
  "HEAD /upload": "302 -",
  "POST /upload": "405 allow=GET, HEAD t \"Method not allowed\"",
  "PUT /upload": "405 allow=GET, HEAD t \"Method not allowed\"",
  "DELETE /upload": "405 allow=GET, HEAD t \"Method not allowed\"",
  "GET /upload/x": "404 t \"Not found\"",
  "HEAD /upload/x": "404 t",
  "POST /upload/x": "405 allow=GET, HEAD t \"Method not allowed\"",
  "PUT /upload/x": "405 allow=GET, HEAD t \"Method not allowed\"",
  "DELETE /upload/x": "405 allow=GET, HEAD t \"Method not allowed\"",
  "HEAD /peerjs": "405 j",
  "POST /peerjs": "405 j \"method not allowed\"",
  "PUT /peerjs": "405 j \"method not allowed\"",
  "DELETE /peerjs": "405 j \"method not allowed\"",
  "HEAD /peerjs/peerjs/id": "405 j",
  "POST /peerjs/peerjs/id": "405 j \"method not allowed\"",
  "PUT /peerjs/peerjs/id": "405 j \"method not allowed\"",
  "DELETE /peerjs/peerjs/id": "405 j \"method not allowed\"",
  "HEAD /peerjs/peerjs/peers": "405 j",
  "POST /peerjs/peerjs/peers": "405 j \"method not allowed\"",
  "PUT /peerjs/peerjs/peers": "405 j \"method not allowed\"",
  "DELETE /peerjs/peerjs/peers": "405 j \"method not allowed\"",
  "HEAD /peerjs/x": "405 j",
  "POST /peerjs/x": "405 j \"method not allowed\"",
  "PUT /peerjs/x": "405 j \"method not allowed\"",
  "DELETE /peerjs/x": "405 j \"method not allowed\"",
  "GET /index.html": "200 h",
  "HEAD /index.html": "200 h",
  "POST /index.html": "405 allow=GET, HEAD t \"Method not allowed\"",
  "PUT /index.html": "405 allow=GET, HEAD t \"Method not allowed\"",
  "DELETE /index.html": "405 allow=GET, HEAD t \"Method not allowed\"",
  "GET /x": "404 t \"Not found\"",
  "HEAD /x": "404 t",
  "POST /x": "405 allow=GET, HEAD t \"Method not allowed\"",
  "PUT /x": "405 allow=GET, HEAD t \"Method not allowed\"",
  "DELETE /x": "405 allow=GET, HEAD t \"Method not allowed\"",
};
const ROUTES_BARE = {
  "/api/zzz": ["404 j \"not found\"", "404 j", "404 j \"not found\"", "404 j \"not found\"", "404 j \"not found\""],
  "/api/health": ["200 j", "405 j", "405 j \"method not allowed\"", "405 j \"method not allowed\"", "405 j \"method not allowed\""],
  "/api/ping": ["200 j", "405 j", "405 j \"method not allowed\"", "405 j \"method not allowed\"", "405 j \"method not allowed\""],
  "/api/rooms": ["200 j", "405 j", "201 j", "405 j \"method not allowed\"", "405 j \"method not allowed\""],
  "/api/rooms/ZZZ": ["404 j \"no such room\"", "405 j", "405 j \"method not allowed\"", "405 j \"method not allowed\"", "405 j \"method not allowed\""],
  "/api/rooms/ZZZ/reload": ["405 j \"method not allowed\"", "405 j", "400 j \"n: the order's id is needed\"", "405 j \"method not allowed\"", "405 j \"method not allowed\""],
  "/api/log": ["405 j \"method not allowed\"", "405 j", "404 j \"logs are off (start the relay with --logs <dir>, or --lan)\"", "405 j \"method not allowed\"", "405 j \"method not allowed\""],
  "/api/watch": ["404 j \"not watching (start the relay with --watch)\"", "405 j", "405 j \"method not allowed\"", "405 j \"method not allowed\"", "405 j \"method not allowed\""],
  "/api/trackers": ["404 j \"not found\"", "404 j", "404 j \"not found\"", "404 j \"not found\"", "404 j \"not found\""],
  "/api/notes": ["404 j \"this relay keeps no notes\"", "404 j", "404 j \"this relay keeps no notes\"", "404 j \"this relay keeps no notes\"", "404 j \"this relay keeps no notes\""],
  "/api/notes/20260101-000000-abcd": ["404 j \"this relay keeps no notes\"", "404 j", "404 j \"this relay keeps no notes\"", "404 j \"this relay keeps no notes\"", "404 j \"this relay keeps no notes\""],
  "/api/logs": ["404 j \"this relay keeps no notes\"", "404 j", "404 j \"this relay keeps no notes\"", "404 j \"this relay keeps no notes\"", "404 j \"this relay keeps no notes\""],
  "/api/nets": ["404 j \"this relay keeps no shared networks\"", "404 j", "404 j \"this relay keeps no shared networks\"", "404 j \"this relay keeps no shared networks\"", "404 j \"this relay keeps no shared networks\""],
  "/api/bench": ["404 j \"this relay has no bench\"", "404 j", "404 j \"this relay has no bench\"", "404 j \"this relay has no bench\"", "404 j \"this relay has no bench\""],
  "/api/bench/jobs": ["404 j \"this relay has no bench\"", "404 j", "404 j \"this relay has no bench\"", "404 j \"this relay has no bench\"", "404 j \"this relay has no bench\""],
  "/api/overlay": ["404 j \"this relay has no overlay\"", "404 j", "404 j \"this relay has no overlay\"", "404 j \"this relay has no overlay\"", "404 j \"this relay has no overlay\""],
  "/api/scenes": ["404 j \"no scenes here (start the relay with --scenes <folder>)\"", "404 j", "404 j \"no scenes here (start the relay with --scenes <folder>)\"", "404 j \"no scenes here (start the relay with --scenes <folder>)\"", "404 j \"no scenes here (start the relay with --scenes <folder>)\""],
  "/api/scenes/test": ["404 j \"no scenes here (start the relay with --scenes <folder>)\"", "404 j", "404 j \"no scenes here (start the relay with --scenes <folder>)\"", "404 j \"no scenes here (start the relay with --scenes <folder>)\"", "404 j \"no scenes here (start the relay with --scenes <folder>)\""],
  "/api/scenes/test/layout": ["404 j \"no scenes here (start the relay with --scenes <folder>)\"", "404 j", "404 j \"no scenes here (start the relay with --scenes <folder>)\"", "404 j \"no scenes here (start the relay with --scenes <folder>)\"", "404 j \"no scenes here (start the relay with --scenes <folder>)\""],
  "/api/prefabs": ["404 j \"no scenes here (start the relay with --scenes <folder>)\"", "405 j", "405 j \"method not allowed\"", "405 j \"method not allowed\"", "405 j \"method not allowed\""],
  "/scenes/test/layout.json": ["404 t \"Not found\"", "404 t", "404 t \"Not found\"", "404 t \"Not found\"", "404 t \"Not found\""],
  "/upload": ["302 -", "302 -", "405 allow=GET, HEAD t \"Method not allowed\"", "405 allow=GET, HEAD t \"Method not allowed\"", "405 allow=GET, HEAD t \"Method not allowed\""],
  "/peerjs": ["200 j", "405 j", "405 j \"method not allowed\"", "405 j \"method not allowed\"", "405 j \"method not allowed\""],
  "/peerjs/peerjs/id": ["200 t", "405 j", "405 j \"method not allowed\"", "405 j \"method not allowed\"", "405 j \"method not allowed\""],
  "/x": ["404 t \"Not found\"", "404 t", "404 t \"Not found\"", "404 t \"Not found\"", "404 t \"Not found\""],
};
const ROUTES_BIG = {
  "POST /api/rooms (pw)": "413 j \"body too big\" close",
  "PUT /api/rooms (pw)": "405 j \"method not allowed\"",
  "POST /api/rooms (none)": "401 j \"missing or wrong token\"",
  "PUT /api/rooms (wrong)": "401 j \"missing or wrong token\"",
  "POST /api/rooms/<room>/reload (pw)": "413 j \"body too big\" close",
  "PUT /api/rooms/<room>/reload (pw)": "405 j \"method not allowed\"",
  "POST /api/rooms/<room>/reload (none)": "401 j \"missing or wrong token\"",
  "PUT /api/rooms/<room>/reload (wrong)": "401 j \"missing or wrong token\"",
  "POST /api/log (pw)": "413 j \"body too big\" close",
  "PUT /api/log (pw)": "405 j \"method not allowed\"",
  "POST /api/log (none)": "401 j \"missing or wrong token\"",
  "PUT /api/log (wrong)": "401 j \"missing or wrong token\"",
  "POST /api/notes (pw)": "413 j \"a note is at most 16 MB\"",
  "PUT /api/notes (pw)": "405 allow=GET, POST j \"method not allowed\"",
  "POST /api/notes (none)": "401 j \"missing or wrong token\"",
  "PUT /api/notes (wrong)": "401 j \"missing or wrong token\"",
  "POST /api/notes/20260101-000000-abcd (pw)": "413 j \"at most 256 KB\"",
  "PUT /api/notes/20260101-000000-abcd (pw)": "405 allow=GET, POST j \"method not allowed\"",
  "POST /api/notes/20260101-000000-abcd (none)": "401 j \"missing or wrong token\"",
  "PUT /api/notes/20260101-000000-abcd (wrong)": "401 j \"missing or wrong token\"",
  "POST /api/logs (pw)": "413 j \"a run's start is at most 128 KB\"",
  "PUT /api/logs (pw)": "405 allow=GET, POST j \"method not allowed\"",
  "POST /api/logs (none)": "401 j \"missing or wrong token\"",
  "PUT /api/logs (wrong)": "401 j \"missing or wrong token\"",
  "POST /api/logs/20260101-000000-abcd (pw)": "413 j \"a part is at most 512 KB\"",
  "PUT /api/logs/20260101-000000-abcd (pw)": "405 allow=GET, POST j \"method not allowed\"",
  "POST /api/logs/20260101-000000-abcd (none)": "401 j \"missing or wrong token\"",
  "POST /api/nets (pw)": "413 j \"a shared network is at most 12 MB\"",
  "PUT /api/nets (pw)": "405 allow=GET, POST j \"method not allowed\"",
  "POST /api/nets (none)": "401 j \"missing or wrong token\"",
  "POST /api/bench/jobs (pw)": "413 j \"a job is at most 64 KB\"",
  "PUT /api/bench/jobs (pw)": "405 allow=GET, POST j \"method not allowed\"",
  "POST /api/bench/jobs (none)": "401 j \"missing or wrong token\"",
  "POST /api/bench/hello (pw)": "413 j \"a hello is at most 32 KB\"",
  "PUT /api/bench/hello (pw)": "405 allow=POST j \"method not allowed\"",
  "POST /api/bench/hello (none)": "401 j \"missing or wrong token\"",
  "POST /api/bench/groups (pw)": "413 j \"a group is at most 256 KB\"",
  "PUT /api/bench/groups (pw)": "405 allow=GET, POST j \"method not allowed\"",
  "POST /api/bench/groups (none)": "401 j \"missing or wrong token\"",
  "POST /api/bench/preflight (pw)": "413 j \"preflight's table is at most 64 KB\"",
  "PUT /api/bench/preflight (pw)": "405 allow=GET, POST j \"method not allowed\"",
  "POST /api/bench/preflight (none)": "401 j \"missing or wrong token\"",
  "POST /api/bench/rooms (pw)": "413 j \"a bench room's asking is at most 32 KB\"",
  "PUT /api/bench/rooms (pw)": "405 allow=POST j \"method not allowed\"",
  "POST /api/bench/rooms (none)": "401 j \"missing or wrong token\"",
  "POST /api/bench/groups/<group>/sync (pw)": "413 j \"a sync is at most 12 KB\"",
  "PUT /api/bench/groups/<group>/sync (pw)": "405 allow=POST j \"method not allowed\"",
  "POST /api/bench/groups/<group>/sync (none)": "401 j \"missing or wrong token\"",
  "POST /api/bench/jobs/<job>/progress (pw)": "413 j \"a progress is at most 4 KB\"",
  "PUT /api/bench/jobs/<job>/progress (pw)": "405 allow=POST j \"method not allowed\"",
  "POST /api/bench/jobs/<job>/progress (none)": "401 j \"missing or wrong token\"",
  "POST /api/bench/jobs/<job>/result (pw)": "413 j \"a result is at most 1 MB\"",
  "PUT /api/bench/jobs/<job>/result (pw)": "405 allow=POST j \"method not allowed\"",
  "POST /api/bench/jobs/<job>/result (none)": "401 j \"missing or wrong token\"",
  "POST /api/bench/jobs/<job>/adb (pw)": "413 j \"the helper's lines is at most 512 KB\"",
  "PUT /api/bench/jobs/<job>/adb (pw)": "405 allow=POST j \"method not allowed\"",
  "POST /api/bench/jobs/<job>/adb (none)": "401 j \"missing or wrong token\"",
  "POST /api/bench/jobs/<job>/back (pw)": "413 j \"a hand-back is at most 4 KB\"",
  "PUT /api/bench/jobs/<job>/back (pw)": "405 allow=POST j \"method not allowed\"",
  "POST /api/bench/jobs/<job>/back (none)": "401 j \"missing or wrong token\"",
  "POST /api/bench/jobs/<job>/devshot?n=1 (pw)": "413 j \"a picture is at most 4 MB\"",
  "PUT /api/bench/jobs/<job>/devshot?n=1 (pw)": "405 allow=POST j \"method not allowed\"",
  "POST /api/bench/jobs/<job>/devshot?n=1 (none)": "401 j \"missing or wrong token\"",
  "POST /api/overlay/blob?name=main.js (pw)": "413 j \"a file is at most 16 MB\"",
  "PUT /api/overlay/blob?name=main.js (pw)": "405 allow=POST j \"method not allowed\"",
  "POST /api/overlay/blob?name=main.js (none)": "401 j \"missing or wrong token\"",
  "POST /api/overlay/hello (pw)": "413 j \"an entry is at most 1 MB\"",
  "PUT /api/overlay/hello (pw)": "405 allow=POST j \"method not allowed\"",
  "POST /api/overlay/hello (none)": "401 j \"missing or wrong token\"",
  "POST /api/scenes (pw)": "413 j \"body too big\"",
  "PUT /api/scenes (pw)": "405 j \"method not allowed\"",
  "POST /api/scenes (none)": "401 j \"missing or wrong token\"",
  "POST /api/scenes/test/layout (pw)": "413 j \"a layout is at most 2 MB\" close",
  "PUT /api/scenes/test/layout (pw)": "405 j \"method not allowed\"",
  "POST /api/scenes/test/layout (none)": "401 j \"missing or wrong token\"",
  "POST /api/scenes/test/file?path=models/big.glb (pw)": "413 j \"a file is at most 1 MB here (--max-upload)\"",
  "PUT /api/scenes/test/file?path=models/big.glb (pw)": "405 j \"method not allowed\"",
  "POST /api/scenes/test/file?path=models/big.glb (none)": "401 j \"missing or wrong token\"",
  "POST /api/scenes/test/copy (pw)": "413 j \"body too big\"",
  "PUT /api/scenes/test/copy (pw)": "405 j \"method not allowed\"",
  "POST /api/scenes/test/copy (none)": "401 j \"missing or wrong token\"",
  "POST /api/scenes/test/remove (pw)": "413 j \"body too big\"",
  "PUT /api/scenes/test/remove (pw)": "405 j \"method not allowed\"",
  "POST /api/scenes/test/remove (none)": "401 j \"missing or wrong token\"",
};

// ---- the route table (the modularity and code review, plan row MR, row 14, step 4; relay/http.mjs makeRouter): what every
// family of endpoints answers to each method, with the password and without, pinned as the relay answered before the table, so
// the table changes nothing on the wire. Each answer is one line: the status, the Allow header's words (allow=..., none when
// absent), the type (j JSON, t text, h HTML, e a stream, o other, - none), the error's words and close (Connection: close).
// Then the order when more than one refusal applies: CORS's preflight first, then the password (401) before 404 and 405, 405
// before the body's limit (413), and a family's own lookups (a job, a group) before its 405. `node relay/test.mjs --routes`
// runs only these; with --print it prints the relay's answers in the tables' own form (for a change chosen on purpose)
async function routeSteps() {
  const PASS = 'routepass' + crypto.randomBytes(4).toString('hex'), T = fs.mkdtempSync(path.join(os.tmpdir(), 'relay-routes-')), PRINT = process.argv.includes('--print');
  const H = { Authorization: 'Bearer ' + PASS }, WRONG = { Authorization: 'Bearer not-the-password' }, NOPE = '401 j "missing or wrong token"';
  fs.cpSync(path.join(REPO, 'tools/studio/test/scenes'), path.join(T, 'scenes'), { recursive: true });
  for (const d of ['site/stories', 'site/packages']) fs.mkdirSync(path.join(T, d), { recursive: true });   // (--watch reads both)
  fs.writeFileSync(path.join(T, 'site', 'index.html'), '<!doctype html><title>routes</title>\n');
  const A = await start(['--token', PASS, '--bench', '--bench-scripts', '--bench-overlay', '--notes', path.join(T, 'notes'), '--nets', path.join(T, 'nets'), '--logs', path.join(T, 'logs'),
    '--scenes', path.join(T, 'scenes'), '--max-upload', '1', '--no-ffmpeg', '--watch', path.join(T, 'site'), '--trackers', '0']);
  const B = await start([]);
  const kind = ct => !ct ? '-' : /json/.test(ct) ? 'j' : /^text\/plain/.test(ct) ? 't' : /^text\/html/.test(ct) ? 'h' : /event-stream/.test(ct) ? 'e' : 'o';
  // one answer as its line (a stream is cut after its head; a request the relay cut before answering: cut and why)
  const ask = (at, method, p, headers = {}, body) => new Promise(resolve => {
    const buf = body === undefined ? null : Buffer.isBuffer(body) ? body : Buffer.from(body);
    const r = http.request({ host: '127.0.0.1', port: at.port, method, path: p, headers: { ...(buf ? { 'Content-Length': buf.length, 'Content-Type': 'application/json' } : {}), ...headers } }, res => {
      const parts = [], k = kind(res.headers['content-type']);
      const done = () => {
        const text = Buffer.concat(parts).toString();
        let err = '';
        if (k === 'j') { try { const o = JSON.parse(text); if (o && typeof o.error === 'string') err = o.error; } catch { /* none */ } } else if (k === 't' && res.statusCode >= 400) err = text.trim().slice(0, 60);
        resolve([res.statusCode, ...(res.headers.allow !== undefined ? ['allow=' + res.headers.allow] : []), k, ...(err ? [JSON.stringify(err)] : []), ...(res.headers.connection === 'close' ? ['close'] : [])].join(' '));
      };
      res.on('data', c => parts.push(c));
      if (k === 'e') { done(); r.destroy(); } else res.on('end', done);
    });
    r.on('error', err => resolve('cut ' + err.code));
    if (buf) r.write(buf);
    r.end();
  });
  // what the tables need: a room, a bench job and a bench group (unknown ones are asked too: their lookups come before the 405)
  const ROOM = (await (await req('POST', '/api/rooms', { at: A.port, body: { app: 'networks', version: 'v1' }, headers: H })).json()).code;
  const JOB = (await req('POST', '/api/bench/jobs', { at: A.port, body: { steps: [{ cmd: 'report' }] }, headers: H })).json().id;
  const job = hs => ({ v: 1, need: 'ar', view: 'asis', hs, limit: 600, steps: [{ cmd: 'report' }, { cmd: 'group', do: 'room', sec: 30 }, { cmd: 'room', do: 'join' }, { cmd: 'group', do: 'sync', name: 'a' }, { cmd: 'room', do: 'leave' }] });
  const GRP = (await req('POST', '/api/bench/groups', { at: A.port, body: { v: 1, label: 'routes', members: [{ role: 'act', name: 'q3x', job: job('rtea0001') }, { role: 'see', name: 'q2s', job: job('rteb0001') }] }, headers: H })).json().group;
  ok(/^[A-Z]{3}$/.test(ROOM) && /^\d{8}-\d{6}-[a-z0-9]{4}$/.test(JOB) && /^g\d{8}-\d{6}-[a-z0-9]{4}$/.test(GRP), 'routes: a room, a job and a group made');
  const N = '20260101-000000-abcd', NET = 'abcdefghijkl';
  const real = p => p.split('<room>').join(ROOM).split('<job>').join(JOB).split('<group>').join(GRP);
  const METHODS = ['GET', 'HEAD', 'POST', 'PUT', 'DELETE'];
  const PATHS = ['/api', '/api/', '/api/zzz', '/api/healthx',
    '/api/health', '/api/health/x', '/api/ping', '/api/ping/x', '/api/near', '/api/near/x', '/api/rooms', '/api/rooms/', '/api/rooms/<room>', '/api/rooms/zzz', '/api/rooms/ABCD', '/api/rooms/<room>/reload', '/api/rooms/<room>/x',
    '/api/log', '/api/log/x', '/api/watch', '/api/watch/x', '/api/watchx', '/api/trackers', '/api/trackers/still', '/api/trackers/still?id=x&ms=300', '/api/trackers/x',
    '/api/notes', '/api/notes/', '/api/notes/x', `/api/notes/${N}`, `/api/notes/${N}/audio`, `/api/notes/${N}/shot/1`, `/api/notes/${N}/shot/3`, `/api/notes/${N}/x`, '/api/notes/x/audio', '/api/notes/x/delete',
    '/api/logs', '/api/logs/', '/api/logs/x', `/api/logs/${N}`, `/api/logs/${N}/x`, '/api/logs/x/delete',
    '/api/nets', '/api/nets/', '/api/nets/x', `/api/nets/${NET}`, `/api/nets/${NET}/x`, '/api/nets/x/delete',
    '/api/bench', '/api/bench/', '/api/bench/x', '/api/bench/hello', '/api/bench/hello/x', '/api/bench/next', '/api/bench/jobs', '/api/bench/jobs/', '/api/bench/jobs/x', `/api/bench/jobs/${N}`, `/api/bench/jobs/${N}/progress`,
    '/api/bench/jobs/<job>', '/api/bench/jobs/<job>/progress', '/api/bench/jobs/<job>/result', '/api/bench/jobs/<job>/adb', '/api/bench/jobs/<job>/back', '/api/bench/jobs/<job>/pic', '/api/bench/jobs/<job>/pic/1',
    '/api/bench/jobs/<job>/devshot/1', '/api/bench/jobs/<job>/progress/1', '/api/bench/jobs/<job>/x', '/api/bench/jobs/<job>/systrace/0/raw', '/api/bench/jobs/<job>/systrace/0/names', `/api/bench/jobs/${N}/systrace/0/raw`,
    '/api/bench/rooms', '/api/bench/rooms/x', '/api/bench/groups', '/api/bench/groups/', '/api/bench/groups/x', `/api/bench/groups/g${N}`, '/api/bench/groups/<group>', '/api/bench/groups/<group>/sync', '/api/bench/groups/<group>/room',
    '/api/bench/groups/<group>/x', '/api/bench/preflight', '/api/bench/preflight/x', '/api/benchx',
    '/api/overlay', '/api/overlay/', '/api/overlay/blob', '/api/overlay/clear', '/api/overlay/hello', '/api/overlay/hello/clear', '/api/overlay/Bad', '/api/overlay/hello/x',
    '/api/scenes', '/api/scenes/', '/api/scenes/test', '/api/scenes/nope', '/api/scenes/%zz', '/api/scenes/test/layout', '/api/scenes/test/file?path=models/x.glb', '/api/scenes/test/sound?path=sounds/s.mp3',
    '/api/scenes/test/put?path=models/y.glb&size=3', '/api/scenes/test/done?path=models/y.glb', '/api/scenes/test/copy', '/api/scenes/test/video', '/api/scenes/test/remove', '/api/scenes/test/jobs/abc',
    '/api/scenes/test/jobs/!!', '/api/scenes/test/zzz', '/api/scenes/test/layout/x', '/api/scenes/watch', '/api/scenes/watch/x', '/api/prefabs', '/api/prefabs/x', '/api/prefabsx', '/api/scenesx',
    '/scenes/test/layout.json', '/scenes/test/nope.glb', '/scenes/', '/upload', '/upload/x', '/peerjs', '/peerjs/peerjs/id', '/peerjs/peerjs/peers', '/peerjs/x', '/index.html', '/x',
    // (last: what they change)
    '/api/bench/groups/<group>/cancel', '/api/bench/jobs/<job>/cancel', '/api/bench/jobs/<job>/delete', `/api/notes/${N}/delete`, `/api/logs/${N}/delete`, `/api/nets/${NET}/delete`];
  // the same paths on a bare relay: no password, every family off
  const BARE = ['/api/zzz', '/api/health', '/api/ping', '/api/rooms', '/api/rooms/ZZZ', '/api/rooms/ZZZ/reload', '/api/log', '/api/watch', '/api/trackers', '/api/notes', `/api/notes/${N}`, '/api/logs', '/api/nets',
    '/api/bench', '/api/bench/jobs', '/api/overlay', '/api/scenes', '/api/scenes/test', '/api/scenes/test/layout', '/api/prefabs', '/scenes/test/layout.json', '/upload', '/peerjs', '/peerjs/peerjs/id', '/x'];

  // the answers before the route table (relay/server.mjs of 19 December 2026), with the password: GET, HEAD, POST, PUT, DELETE
  const SEEN = ROUTES_SEEN, OPEN = ROUTES_OPEN, BARE_SEEN = ROUTES_BARE, BIG_SEEN = ROUTES_BIG;
  const got = {}, open = {}, bare = {}, big = {};
  // (first: the table below ends by cancelling and deleting the job and the group)
  // a body over its endpoint's limit: with the right method (413), a wrong one (405 first), without the password (401 first),
  // and a wrong method with a wrong password (401 first; a few only, as 20 wrong ones in a minute hold the address back)
  const OVER = [['/api/rooms', 20000], ['/api/rooms/<room>/reload', 5000], ['/api/log', (1 << 20) + 1000], ['/api/notes', (16 << 20) + 1000], [`/api/notes/${N}`, (256 << 10) + 1000],
    ['/api/logs', (128 << 10) + 1000], [`/api/logs/${N}`, (512 << 10) + 1000], ['/api/nets', (12 << 20) + 1000], ['/api/bench/jobs', (64 << 10) + 1000], ['/api/bench/hello', (32 << 10) + 1000],
    ['/api/bench/groups', (256 << 10) + 1000], ['/api/bench/preflight', (64 << 10) + 1000], ['/api/bench/rooms', (32 << 10) + 1000], ['/api/bench/groups/<group>/sync', (12 << 10) + 1000],
    ['/api/bench/jobs/<job>/progress', (4 << 10) + 1000], ['/api/bench/jobs/<job>/result', (1 << 20) + 1000], ['/api/bench/jobs/<job>/adb', (512 << 10) + 1000], ['/api/bench/jobs/<job>/back', (4 << 10) + 1000],
    ['/api/bench/jobs/<job>/devshot?n=1', (4 << 20) + 1000, { 'Content-Type': 'image/png' }], ['/api/overlay/blob?name=main.js', (16 << 20) + 1000], ['/api/overlay/hello', (1 << 20) + 1000],
    ['/api/scenes', 20000], ['/api/scenes/test/layout', (2 << 20) + 1000], ['/api/scenes/test/file?path=models/big.glb', (1 << 20) + 1000], ['/api/scenes/test/copy', 20000], ['/api/scenes/test/remove', 5000]];
  await step('routes: a body over its limit, and which refusal comes first', async () => {
    let wrong = 0;
    for (const [p, n, hd] of OVER) {
      const body = Buffer.alloc(n, 120);
      for (const [m, h, w] of [['POST', H, 'pw'], ['PUT', H, 'pw'], ['POST', {}, 'none'], ...(wrong++ < 6 ? [['PUT', WRONG, 'wrong']] : [])]) {
        const k = `${m} ${p} (${w})`;
        big[k] = await ask(A, m, real(p), { ...h, ...(hd || {}) }, body);
        // (a socket the relay closes while the body still comes may reset before its answer is read: a race of the sockets, asked again)
        for (let i = 0; i < 3 && big[k].startsWith('cut'); i++) big[k] = await ask(A, m, real(p), { ...h, ...(hd || {}) }, body);
        if (!PRINT) ok(big[k] === BIG_SEEN[k], `${k}: ${big[k]} (before: ${BIG_SEEN[k]})`);
      }
    }
    if (!PRINT) ok(Object.keys(BIG_SEEN).every(k => k in big), 'routes: every body of the table sent');
  });
  await step('routes: every family\'s answer to each method, with the password', async () => {
    for (const p of PATHS) {
      got[p] = [];
      for (const m of METHODS) got[p].push(await ask(A, m, real(p), H));
      if (!PRINT) ok(JSON.stringify(got[p]) === JSON.stringify(SEEN[p]), `${p}: ${got[p].join(' | ')} (before: ${(SEEN[p] || []).join(' | ')})`);
    }
    if (!PRINT) ok(Object.keys(SEEN).every(p => p in got), 'routes: every path of the table asked');
  });
  await step('routes: without the password, 401 before any 404, 405 or 413 (the open ones listed)', async () => {
    for (const p of PATHS) for (const m of METHODS) {
      const a = await ask(A, m, real(p));
      const no = m === 'HEAD' ? '401 j' : NOPE;   // (a HEAD's answer has no body to say why)
      if (a !== no) open[`${m} ${p}`] = a;
      if (!PRINT) ok(a === (OPEN[`${m} ${p}`] || no), `without the password ${m} ${p}: ${a} (before: ${OPEN[`${m} ${p}`] || no})`);
    }
    if (!PRINT) ok(Object.keys(OPEN).every(k => k in open), 'routes: every open answer still open');
  });
  await step('routes: a bare relay (no password, every family off)', async () => {
    for (const p of BARE) {
      bare[p] = [];
      for (const m of METHODS) bare[p].push(await ask(B, m, p));
      if (!PRINT) ok(JSON.stringify(bare[p]) === JSON.stringify(BARE_SEEN[p]), `bare ${p}: ${bare[p].join(' | ')} (before: ${(BARE_SEEN[p] || []).join(' | ')})`);
    }
  });
  await step('routes: CORS\'s preflight before the password, and the password before 404 and 405 with a wrong one too', async () => {
    const pre = await ask(A, 'OPTIONS', '/api/zzz', { Origin: 'https://example.github.io', 'Access-Control-Request-Method': 'POST' });
    ok(pre === '204 -', 'OPTIONS without the password: 204 (' + pre + ')');
    for (const [m, p, want] of [['PUT', '/api/health', NOPE], ['GET', '/api/zzz', NOPE], ['PUT', '/api/notes', NOPE], ['PUT', '/scenes/test/layout.json', NOPE], ['POST', '/peerjs/peerjs/id', '405 j "method not allowed"']]) {
      const a = await ask(A, m, p, WRONG);
      ok(a === want, `a wrong password, ${m} ${p}: ${a} (before: ${want})`);
    }
  });
  if (PRINT) {
    const q = s => JSON.stringify(s);
    console.log('const ROUTES_SEEN = {\n' + PATHS.map(p => `  ${q(p)}: [${got[p].map(q).join(', ')}],`).join('\n') + '\n};');
    console.log('const ROUTES_OPEN = {\n' + Object.entries(open).map(([k, v]) => `  ${q(k)}: ${q(v)},`).join('\n') + '\n};');
    console.log('const ROUTES_BARE = {\n' + BARE.map(p => `  ${q(p)}: [${bare[p].map(q).join(', ')}],`).join('\n') + '\n};');
    console.log('const ROUTES_BIG = {\n' + Object.entries(big).map(([k, v]) => `  ${q(k)}: ${q(v)},`).join('\n') + '\n};');
  }
}

if (process.argv.includes('--routes')) {   // only the route table's steps: every family's answers (plan row MR, row 14, step 4)
  try { await routeSteps(); } finally { await Promise.all(procs.filter(p => p.exitCode === null).map(p => new Promise(r => { p.on('exit', r); p.kill(); }))); }
  console.log(`\n${passed} checks passed, ${failed} failed`);
  process.exit(failed ? 1 : 0);
}

if (process.argv.includes('--bench-group')) {   // only the bench's groups (L4, SPEC 37)
  const PASS = 'benchpass' + crypto.randomBytes(4).toString('hex'), T = fs.mkdtempSync(path.join(os.tmpdir(), 'relay-group-')), H = { Authorization: 'Bearer ' + PASS };
  const rq = (at, method, p, body, headers = H) => new Promise(resolve => {
    const buf = body === undefined ? null : Buffer.from(typeof body === 'string' ? body : JSON.stringify(body));
    const r = http.request({ host: '127.0.0.1', port: at, method, path: p, headers: { ...(buf ? { 'Content-Length': buf.length, 'Content-Type': 'application/json' } : {}), ...headers } }, res => {
      const parts = [];
      res.on('data', c => parts.push(c));
      res.on('end', () => { const b = Buffer.concat(parts); resolve({ status: res.statusCode, headers: res.headers, buf: b, text: b.toString(), json: () => JSON.parse(b.toString()) }); });
    });
    r.on('error', err => resolve({ status: 'cut', err, json: () => ({}) }));
    if (buf) r.write(buf);
    r.end();
  });
  try { await benchGroupSteps(rq, H, T, PASS); } finally { await Promise.all(procs.filter(p => p.exitCode === null).map(p => new Promise(r => { p.on('exit', r); p.kill(); }))); }
  console.log(`\n${passed} checks passed, ${failed} failed`);
  process.exit(failed ? 1 : 0);
}

if (process.argv.includes('--bench')) {   // only the headset bench's steps (v232)
  try { await benchSteps(); } finally { await Promise.all(procs.filter(p => p.exitCode === null).map(p => new Promise(r => { p.on('exit', r); p.kill(); }))); }
  console.log(`\n${passed} checks passed, ${failed} failed`);
  process.exit(failed ? 1 : 0);
}

if (process.argv.includes('--nets')) {   // only the shared networks' steps (v208)
  try { await netsSteps(); } finally { await Promise.all(procs.filter(p => p.exitCode === null).map(p => new Promise(r => { p.on('exit', r); p.kill(); }))); }
  console.log(`\n${passed} checks passed, ${failed} failed`);
  process.exit(failed ? 1 : 0);
}

if (process.argv.includes('--logs')) {   // only the run logs' steps
  try { await logsSteps(); } finally { await Promise.all(procs.filter(p => p.exitCode === null).map(p => new Promise(r => { p.on('exit', r); p.kill(); }))); }
  console.log(`\n${passed} checks passed, ${failed} failed`);
  process.exit(failed ? 1 : 0);
}

if (process.argv.includes('--notes')) {   // only the developer notebook's steps (v142), and the run logs'
  try { await notesSteps(); await logsSteps(); } finally { await Promise.all(procs.filter(p => p.exitCode === null).map(p => new Promise(r => { p.on('exit', r); p.kill(); }))); }
  console.log(`\n${passed} checks passed, ${failed} failed`);
  process.exit(failed ? 1 : 0);
}

if (process.argv.includes('--video')) {   // only the video conversion's steps (v143)
  try { await videoSteps(); } finally { await Promise.all(procs.filter(p => p.exitCode === null).map(p => new Promise(r => { p.on('exit', r); p.kill(); }))); }
  console.log(`\n${passed} checks passed, ${failed} failed`);
  process.exit(failed ? 1 : 0);
}

if (process.argv.includes('--rooms')) {   // only the rooms' steps (v136)
  try { await roomSteps(); } finally { await Promise.all(procs.filter(p => p.exitCode === null).map(p => new Promise(r => { p.on('exit', r); p.kill(); }))); }
  console.log(`\n${passed} checks passed, ${failed} failed`);
  process.exit(failed ? 1 : 0);
}

if (process.argv.includes('--osc')) {   // only the OSC steps (the output page)
  try { await oscSteps(); } finally { await Promise.all(procs.filter(p => p.exitCode === null).map(p => new Promise(r => { p.on('exit', r); p.kill(); }))); }
  console.log(`\n${passed} checks passed, ${failed} failed`);
  process.exit(failed ? 1 : 0);
}

if (process.argv.includes('--snd')) {   // only live sound's steps (v162)
  try { await sndSteps(); } finally { await Promise.all(procs.filter(p => p.exitCode === null).map(p => new Promise(r => { p.on('exit', r); p.kill(); }))); }
  console.log(`\n${passed} checks passed, ${failed} failed`);
  process.exit(failed ? 1 : 0);
}

if (process.argv.includes('--talk')) {   // only Talk's steps (v178)
  try { await talkSteps(); } finally { await Promise.all(procs.filter(p => p.exitCode === null).map(p => new Promise(r => { p.on('exit', r); p.kill(); }))); }
  console.log(`\n${passed} checks passed, ${failed} failed`);
  process.exit(failed ? 1 : 0);
}

if (process.argv.includes('--trackers')) {   // only the trackers' steps
  try { await trackerSteps(); } finally { await Promise.all(procs.filter(p => p.exitCode === null).map(p => new Promise(r => { p.on('exit', r); p.kill(); }))); }
  console.log(`\n${passed} checks passed, ${failed} failed`);
  process.exit(failed ? 1 : 0);
}

try {
  let R, A, B;
  await step('HTTP API: ping, CORS, rooms', async () => {
    const p = await req('GET', '/api/ping');
    ok(p.status === 200 && Math.abs(p.json().now - Date.now()) < 5000 && p.json().proto === 1, 'ping answers now and proto');
    ok(p.headers['access-control-allow-origin'] === '*', 'CORS on the API');
    const pre = await req('OPTIONS', '/api/rooms', { headers: { Origin: 'https://example.github.io', 'Access-Control-Request-Method': 'POST', 'Access-Control-Request-Private-Network': 'true' } });
    ok(pre.status === 204 && /POST/.test(pre.headers['access-control-allow-methods']) && pre.headers['access-control-allow-private-network'] === 'true', 'preflight');
    R = await newRoom();
    ok(/^[A-Z]{3}$/.test(R), 'a 3-letter code');
    ok((await req('POST', '/api/rooms', { body: { code: R } })).status === 409, 'a taken code is refused');
    const free = ['QZX', 'QZY'].find(c => c !== R);
    const mine = await req('POST', '/api/rooms', { body: { app: 'networks', version: 'v1', code: free.toLowerCase() } });
    ok(mine.status === 201 && mine.json().code === free, 'a chosen free code (after a relay restart)');
    ok((await req('POST', '/api/rooms', { body: 'not json' })).status === 400, 'a body that is not JSON');
    ok((await req('POST', '/api/rooms', { body: { code: 'AB1' } })).status === 400, 'a bad code');
    ok((await req('POST', '/api/rooms', { body: 'x'.repeat(20000) })).status === 413, 'a body too big');
    const list = (await req('GET', '/api/rooms')).json();
    const row = list.find(r => r.code === R);
    ok(row && row.members === 0 && row.stations === 0 && typeof row.idle === 'number' && row.version === 'v1', 'the room list');
    ok((await req('GET', '/api/rooms/' + (R === 'ZZZ' ? 'ZZY' : 'ZZZ'))).status === 404, 'an unknown room is 404');
    ok((await req('GET', '/api/nothing')).status === 404 && (await req('DELETE', '/api/rooms')).status === 405, '404 and 405');
  });

  await step('sockets that cannot join', async () => {
    const u = client('ZZQ', 'x1');
    ok((await u.next(is('error')))?.code === 'room' && (await u.closedIn(2000))?.code === 4004, 'unknown room: error room, close 4004');
    const b = client(R, '');
    ok((await b.next(is('error')))?.code === 'bad' && (await b.closedIn(2000))?.code === 4000, 'no id: error bad, close 4000');
    const p = client(R, 'p1', '&proto=2');
    ok((await p.next(is('error')))?.code === 'proto' && (await p.closedIn(2000))?.code === 4005, 'wrong protocol: close 4005');
    const w = await raw('/api/elsewhere?room=' + R + '&id=w');
    await sleep(200);
    ok(/^HTTP\/1.1 404/.test(w.head), 'a socket on another path is 404');
    const v = await raw(`/api/ws?room=${R}&id=v`, { version: '8' });
    await sleep(200);
    ok(/^HTTP\/1.1 426/.test(v.head), 'another WebSocket version is 426');
  });

  await step('join, welcome, hello, members', async () => {
    A = await joined(R, 'a1');
    const w = A.welcome;
    ok(w && w.you === 'a1' && w.room === R && w.seq === 0 && JSON.stringify(w.keys) === '{}' && w.members.length === 1 && typeof w.now === 'number' && w.proto === 1 && w.version === 'v1', 'welcome');
    A.q.length = 0;
    A.send({ t: 'hello', name: 'Ann', color: '#ff8800', kind: 'ar', here: true, version: 'v1' });
    const m = await A.next(is('members', m => m.members[0]?.name === 'Ann'));
    ok(m && m.members[0].kind === 'ar' && m.members[0].here === true && m.members[0].color === '#ff8800', 'hello reaches members');
    B = await joined(R, 'b1', { name: 'Bob', kind: 'robot', here: false, version: 'v1' });
    ok(B.welcome.members.length === 2 && B.welcome.members.some(x => x.name === 'Ann'), 'a joiner sees who is there');
    const mb = await A.next(is('members', m => m.members.some(x => x.name === 'Bob')));
    ok(mb && mb.members.find(x => x.id === 'b1').kind === 'desktop', 'others hear of the joiner; an unknown kind is desktop');
    ok((await state(R)).members.length === 2, 'two members in the stored room');
    // a phone in camera mode (v124) says it is a camera: kind cam, kept as it is
    const Cm = await joined(R, 'c9', { name: 'Camera', kind: 'cam', here: true, version: 'v1' });
    const mc = await A.next(is('members', m => m.members.some(x => x.id === 'c9' && x.name === 'Camera')));
    ok(mc && mc.members.find(x => x.id === 'c9').kind === 'cam', 'a phone in camera mode is kind cam (v124)');
    Cm.ws.close(); await Cm.done;
    await A.next(is('members', m => !m.members.some(x => x.id === 'c9')));
  });

  await step('writes: seq, acknowledgement, order, last writer wins', async () => {
    const batch = [['st.s1', { story: 'flock', x: 0, z: -2, yaw: 0 }], ['st.s1.play', { mode: 'story', t: 0, playing: true, at: 1 }]];
    A.send({ t: 'set', batch, cid: 'a-1' });
    const ack = await A.next(is('set', m => m.cid === 'a-1')), got = await B.next(is('set', m => m.cid === 'a-1'));
    ok(ack && ack.seq === 1 && ack.by === 'a1' && JSON.stringify(ack.batch) === JSON.stringify(batch), 'the writer gets its batch back with seq 1');
    ok(got && got.seq === 1 && got.by === 'a1', 'the other member gets the same');
    A.send({ t: 'set', batch: [['st.s1.play', { mode: 'story', t: 5, playing: true, at: 2 }]], cid: 'a-2' });
    B.send({ t: 'set', batch: [['st.s1.play', { mode: 'story', t: 7, playing: false, at: 3 }]], cid: 'b-1' });
    const seen = async c => [await c.next(is('set')), await c.next(is('set'))];
    const [sa, sb] = [await seen(A), await seen(B)];
    ok(sa.every(Boolean) && sa.map(m => m.cid).join() === sb.map(m => m.cid).join() && sa[0].seq === 2 && sa[1].seq === 3, 'both see the same order');
    const st = await state(R), last = sa[1];
    ok(st.keys['st.s1.play'].seq === 3 && st.keys['st.s1.play'].by === last.by && JSON.stringify(st.keys['st.s1.play'].v) === JSON.stringify(last.batch[0][1]), 'the later write wins');
    for (let i = 0; i < 20; i++) A.send({ t: 'set', batch: [['st.s1.play', { mode: 'story', t: i, playing: true, at: 4 }]], cid: 'r' + i });
    const seqs = [];
    for (let i = 0; i < 20; i++) seqs.push((await B.next(is('set')))?.seq);
    ok(seqs.every((s, i) => s === 4 + i), 'twenty writes arrive in order, seq by seq');
    A.q.length = 0;
  });

  await step('null refused outside the deletable families', async () => {
    A.send({ t: 'set', batch: [['roomFrameShared', { uuid: 'u1', o: [0, 0, 0], x: [1, 0, 0], by: 'a1', at: 1, src: 'marks' }]], cid: 'a-rf' });
    ok(await A.next(is('set', m => m.cid === 'a-rf')), 'roomFrameShared stored');
    B.q.length = 0;
    A.send({ t: 'set', batch: [['roomFrameShared', null]], cid: 'a-null' });
    const e = await A.next(is('error', m => m.cid === 'a-null'));
    ok(e && e.code === 'refused' && e.keys.join() === 'roomFrameShared', 'the writer hears why, with its cid');
    ok(await B.none(is('set')), 'nobody else hears of it');
    ok((await state(R)).keys.roomFrameShared, 'the value stays');
    A.send({ t: 'set', batch: [['foo', null], ['pose.p1', { x: 1 }]], cid: 'a-mix' });
    const s = await A.next(is('set', m => m.cid === 'a-mix')), e2 = await A.next(is('error', m => m.cid === 'a-mix'));
    ok(s && s.batch.length === 1 && s.batch[0][0] === 'pose.p1' && e2 && e2.keys.join() === 'foo', 'a mixed batch stores what it can and names the rest');
    A.send({ t: 'set', batch: [['pose.p1', null]], cid: 'a-del' });
    const d = await B.next(is('set', m => m.cid === 'a-del'));
    ok(d && d.batch[0][1] === null && !('pose.p1' in (await state(R)).keys), 'null deletes a pose');
  });

  await step('the station epoch rule', async () => {
    const write = async (c, batch, cid) => { c.send({ t: 'set', batch, cid }); return Promise.race([c.next(is('set', m => m.cid === cid)), c.next(is('error', m => m.cid === cid))]); };
    await write(A, [['st.s1.x', { tab: 'a' }]], 'x1');
    let s = await write(A, [['st.s1', { story: 'flock', x: 1, z: -2, yaw: 0 }]], 'mv');
    let k = (await state(R)).keys;
    ok(s.batch.length === 1 && k['st.s1.play'] && k['st.s1.x'], 'moving a station keeps its state');
    B.q.length = 0;
    s = await write(B, [['st.s1', { story: 'robots', x: 1, z: -2, yaw: 0 }]], 'ep');
    const seenA = await A.next(is('set', m => m.cid === 'ep'));
    const nulls = seenA.batch.filter(p => p[1] === null).map(p => p[0]).sort().join();
    k = (await state(R)).keys;
    ok(nulls === 'st.s1.play,st.s1.x' && seenA.batch.at(-1)[0] === 'st.s1' && !k['st.s1.play'] && !k['st.s1.x'] && k['st.s1'].v.story === 'robots', 'another story drops the state keys in the same seq');
    s = await write(A, [['st.s1', { story: 'airports', x: 1, z: -2, yaw: 0 }], ['st.s1.play', { mode: 'explore', t: 0, playing: false, at: 9 }]], 'ep2');
    k = (await state(R)).keys;
    ok(k['st.s1.play']?.v.mode === 'explore' && k['st.s1.play'].seq === s.seq, 'state written with the change survives it');
    s = await write(A, [['st.s1.x', { story: 'robots', tab: 'b' }]], 'stale');
    ok(s.t === 'error' && /stale/.test(s.text), 'a late write for the old story is refused');
    s = await write(A, [['st.zz.play', { t: 0 }]], 'nost');
    ok(s.t === 'error' && /no such station/.test(s.text), 'state for a missing station is refused');
    s = await write(A, [['st.s2', { x: 0 }]], 'nostory');
    ok(s.t === 'error' && /story/.test(s.text), 'a station needs a story');
    s = await write(A, [['st.' + 'x'.repeat(40), { story: 'flock' }]], 'longid');
    ok(s.t === 'error', 'a station id is at most 32 characters');
    s = await write(A, [['st.s1', null]], 'rm');
    k = (await state(R)).keys;
    ok(s.t === 'set' && s.batch.some(p => p[0] === 'st.s1.play' && p[1] === null) && !Object.keys(k).some(x => x.startsWith('st.s1')), 'removing a station removes its state');
    await write(A, [['st.s1', { story: 'flock', x: 0, z: -2, yaw: 0 }], ['st.s1.play', { mode: 'story', t: 3, playing: true, at: 10 }]], 'again');
    B.q.length = 0;
  });

  await step('fx: passed on, not stored, not echoed, rate capped', async () => {
    A.send({ t: 'fx', k: 'p.a1', v: { st: 's1', head: [0, 1.6, 0, 0, 0, 0, 1] } });
    const f = await B.next(is('fx'));
    ok(f && f.k === 'p.a1' && f.by === 'a1' && f.v.head[1] === 1.6, 'the others get it');
    ok(await A.none(is('fx')), 'the sender does not');
    ok(!('p.a1' in (await state(R)).keys), 'not stored');
    B.q.length = 0;
    for (let i = 0; i < 150; i++) A.send({ t: 'fx', k: 'p.a1', v: i });
    await sleep(600);
    const n = B.q.filter(is('fx')).length;
    ok(n >= 50 && n <= 120, `at most 60 a second get through (${n} of 150 in a burst)`);
    await sleep(400);
    ok(/refused \d+ fx from a1/.test(relay.out), 'dropped fx are logged');
    B.q.length = 0;
  });

  await step('ping and pong', async () => {
    A.send({ t: 'ping', c: 123.5 });
    const p = await A.next(is('pong'));
    ok(p && p.c === 123.5 && Math.abs(p.now - Date.now()) < 5000, 'pong carries c and now');
  });

  let C;
  await step('a late joiner gets everything', async () => {
    C = await joined(R, 'c1', { name: 'Cy', kind: 'vr', version: 'v1' });
    const st = await state(R), w = C.welcome;
    ok(w.seq === st.seq && JSON.stringify(w.keys) === JSON.stringify(st.keys), 'welcome has every key, with seq and by');
    ok(Object.values(w.keys).every(e => 'v' in e && e.seq > 0 && typeof e.by === 'string') && w.keys['st.s1.play'], 'entries are { v, seq, by }');
    ok(!Object.keys(w.keys).some(k => k.startsWith('p.')), 'no fx in the room state');
  });

  await step('malformed messages are refused, the socket stays', async () => {
    const bad = async (m, code = 'bad') => { C.send(m); const e = await C.next(is('error')); return e && e.code === code; };
    ok(await bad('not json'), 'not JSON');
    ok(await bad('[1,2]'), 'not an object');
    ok(await bad({ t: 'nope' }), 'unknown t');
    ok(await bad({ t: 'set', batch: 'x' }), 'a batch that is not a list');
    ok(await bad({ t: 'set', batch: [] }), 'an empty batch');
    ok(await bad({ t: 'set', batch: [['bad key!', 1]], cid: 'k' }, 'refused'), 'a bad key');
    ok(await bad({ t: 'set', batch: [['x']] }, 'refused'), 'not a pair');
    ok(await bad({ t: 'set', batch: [['big', 'x'.repeat(300000)]] }, 'refused'), 'a value too big');
    ok(await bad({ t: 'fx', k: 'p.c1' }), 'fx without v');
    ok(await bad({ t: 'fx', k: 'p.c1', v: 'x'.repeat(70000) }), 'fx too big');
    const deep = '['.repeat(200000) + ']'.repeat(200000);
    ok(await bad(`{"t":"set","batch":[["deep",${deep}]]}`), 'a value nested too deeply');
    ok(await bad(`{"t":"fx","k":"deep","v":${deep}}`), 'an fx nested too deeply');
    C.send({ t: 'ping', c: 1 });
    ok(await C.next(is('pong')), 'still answered afterwards');
  });

  await step('a message over 1 MB closes the socket (1009)', async () => {
    C.send(JSON.stringify({ t: 'fx', k: 'big', v: 'x'.repeat(1.1e6) }));
    ok((await C.closedIn(3000))?.code === 1009, 'closed with 1009');
    ok(await A.next(is('members', m => !m.members.some(x => x.id === 'c1'))), 'and the member leaves');
    ok(await B.none(is('fx', m => m.k === 'big'), 100), 'nothing passed on');
  });

  await step('frames by hand: masking, fragmentation, control frames, close', async () => {
    const q = `/api/ws?room=${R}&id=`;
    let r = await raw(q + 'r1');
    r.send({ payload: '{"t":"ping","c":1}', mask: false });
    ok((await r.closeCode()) === 1002, 'an unmasked frame: 1002');
    r = await raw(q + 'r2');
    r.send({ op: 2, payload: 'abc' });
    ok((await r.closeCode()) === 1003, 'a binary frame: 1003');
    r = await raw(q + 'r3');
    r.s.write(frame({ payload: Buffer.from([0x7b, 0xff, 0xfe, 0x7d]) }));
    ok((await r.closeCode()) === 1007, 'invalid UTF-8: 1007');
    r = await raw(q + 'r4');
    r.send({ op: 0, payload: 'x' });
    ok((await r.closeCode()) === 1002, 'a continuation without a start: 1002');
    r = await raw(q + 'r5');
    r.send({ rsv: 0x40, payload: '{}' });
    ok((await r.closeCode()) === 1002, 'reserved bits: 1002');
    r = await raw(q + 'r6');
    r.send({ op: 9, payload: 'x'.repeat(126) });
    ok((await r.closeCode()) === 1002, 'a control frame over 125 bytes: 1002');
    r = await raw(q + 'r7');
    r.s.write(frame({ len: 2 << 20 }).subarray(0, 14));   // only the header of a 2 MB frame
    ok((await r.closeCode()) === 1009, 'a frame announced over 1 MB: 1009 at once');
    r = await raw(q + 'r8');
    r.send({ fin: false, payload: '{"t":"pi' });
    r.send({ op: 9, payload: 'hi' });
    r.send({ op: 0, fin: false, payload: 'ng",' });
    r.send({ op: 0, payload: '"c":7}' });
    const pong = await r.wait(f => f.op === 10);
    ok(pong && pong.payload.toString() === 'hi', 'a ping inside a fragmented message gets its pong');
    for (const end = Date.now() + 2000; !r.msgs.some(is('pong')) && Date.now() < end;) await sleep(10);
    ok(r.msgs.find(is('pong'))?.c === 7, 'the fragments make one message');
    ok(await r.wait(f => f.op === 9, 1000), 'the relay pings');
    const c = Buffer.alloc(2); c.writeUInt16BE(1000);
    r.send({ op: 8, payload: c });
    ok((await r.closeCode()) === 1000, 'a close is answered with its code');
    for (const end = Date.now() + 2000; !r.ended && Date.now() < end;) await sleep(10);
    ok(r.ended, 'and the connection ends');
  });

  await step('a silent member times out; answering pings keeps one in', async () => {
    await sleep(60);   // (v219: a room's messages leave together every 20 ms: the step before's last ones come first)
    A.q.length = 0;
    const s = await raw(`/api/ws?room=${R}&id=quiet`);
    s.send({ payload: JSON.stringify({ t: 'hello', name: 'Quiet', version: 'v1' }) });
    ok(await A.next(is('members', m => m.members.some(x => x.id === 'quiet'))), 'joined');
    const gone = await A.next(is('members', m => !m.members.some(x => x.id === 'quiet')), 4000);
    ok(gone, 'dropped after the timeout (1 s here)');
    ok(s.msgs.some(is('error', m => m.code === 'timeout')) && (await s.closeCode()) === 4009, 'told why, closed with 4009');
    const st = await state(R);
    ok(st.members.some(x => x.id === 'a1') && st.members.some(x => x.id === 'b1'), 'members whose sockets answer pings stay, idle or not');
  });

  await step('version and protocol mismatch, a second socket for one id', async () => {
    const d = await joined(R, 'd1', { name: 'Dee', version: 'v2' });
    ok((await d.next(is('error')))?.code === 'version' && (await d.closedIn(2000))?.code === 4006, 'another app version: 4006');
    const p = await joined(R, 'p2', { name: 'Pat', version: 'v1', proto: 9 });
    ok((await p.next(is('error')))?.code === 'proto' && (await p.closedIn(2000))?.code === 4005, 'another protocol in hello: 4005');
    const e1 = await joined(R, 'e', { name: 'Eve', version: 'v1' });
    const e2 = await joined(R, 'e', { name: 'Eve', version: 'v1' });
    ok((await e1.next(is('error')))?.code === 'replaced' && (await e1.closedIn(2000))?.code === 4008, 'the old socket is replaced');
    await sleep(200);
    ok((await state(R)).members.filter(x => x.id === 'e').length === 1, 'one member for the id');
    e2.send({ t: 'ping', c: 2 });
    ok(await e2.next(is('pong')), 'the new socket works');
    e2.ws.close();
  });

  await roomSteps();   // (v136: versions, the reload order, --keep)

  await step('a room holds at most 5000 keys and 4 MB, keys counted', async () => {
    const write = async (c, batch, cid) => { c.send({ t: 'set', batch, cid }); return Promise.race([c.next(is('set', m => m.cid === cid), 5000), c.next(is('error', m => m.cid === cid), 5000)]); };
    const K = await newRoom(), h = await joined(K, 'h1', { name: 'Hal', version: 'v1' });
    let s;
    for (let b = 0; b < 10; b++) s = await write(h, Array.from({ length: 500 }, (_, i) => ['pose.' + (b * 500 + i), 1]), 'fill' + b);
    ok(s?.t === 'set' && Object.keys((await state(K)).keys).length === 5000, '5000 keys stored');
    s = await write(h, [['pose.more', 1]], 'more');
    ok(s?.t === 'error' && /5000 keys/.test(s.text), 'one more is refused');
    ok((await write(h, [['pose.0', 2]], 'same'))?.t === 'set', 'a key already there can still change');
    ok((await write(h, [['pose.1', null], ['pose.more', 1]], 'swap'))?.t === 'set', 'one goes, one comes: fine');
    h.ws.close();
    const S = await newRoom(), g = await joined(S, 'g2', { name: 'Gil', version: 'v1' });
    const big = n => 'x'.repeat(n - 2);   // a string whose JSON is n bytes
    for (let i = 0; i < 15; i++) s = await write(g, [['f' + String(i).padStart(2, '0'), big(MAX_VALUE)]], 'big' + i);
    ok(s?.t === 'set', '15 values of 256 KB');
    const left = MAX_ROOM - 15 * (3 + MAX_VALUE);   // what is left with the keys counted
    s = await write(g, [['f15', big(left - 3 + 4)]], 'over');
    ok(s?.t === 'error' && /full/.test(s.text), 'a value that fits only if keys were free is refused');
    s = await write(g, [['f15', big(left - 3)]], 'exact');
    ok(s?.t === 'set', 'one that fits with its key is stored');
    g.ws.close();
  });

  await step('rooms expire after their last member left', async () => {
    const X = await newRoom(), Y = await newRoom();
    const f = await joined(X, 'f1', { name: 'Fay', version: 'v1' });
    f.ws.close();
    await f.done;
    ok((await req('GET', '/api/rooms/' + X)).status === 200, 'still there at once');
    await sleep(2600);
    ok((await req('GET', '/api/rooms/' + X)).status === 404 && (await req('GET', '/api/rooms/' + Y)).status === 404, 'gone after the expiry (1 s here), joined or not');
    const g = client(X, 'g1');
    ok((await g.next(is('error')))?.code === 'room', 'joining it now: unknown room');
    ok((await req('GET', '/api/rooms/' + R)).status === 200, 'a room with members stays');
  });

  await step('serving the app', async () => {
    const file = p => fs.readFileSync(path.join(REPO, p));
    // (a story's file and a recording wherever they are: tools/stories.mjs, a story moved into a package included)
    const SF = storiesOf(REPO).get('flock').file, NA = storiesOf(REPO).get('airports').narrations[0];
    let r = await req('GET', '/');
    ok(r.status === 200 && /^text\/html/.test(r.headers['content-type']) && r.buf.equals(file('index.html')), '/ is index.html');
    r = await req('GET', '/' + SF);
    ok(r.status === 200 && r.headers['content-type'] === 'text/javascript; charset=utf-8' && r.buf.equals(file(SF)), 'a story file');
    // (v219: brotli for an asker that takes it once its copy is made in the background, gzip until then; each kind its
    // own ETag, any of the file's a 304; a HEAD packs nothing)
    const H0 = await req('HEAD', '/three.LICENSE.txt', { headers: { 'Accept-Encoding': 'gzip, br' } });
    ok(H0.status === 200 && !H0.headers['content-encoding'], `a HEAD packs nothing (${H0.headers['content-encoding']})`);
    const unpack = x => (x.headers['content-encoding'] === 'br' ? zlib.brotliDecompressSync(x.buf) : zlib.gunzipSync(x.buf));
    r = await req('GET', '/' + SF, { headers: { 'Accept-Encoding': 'gzip, br' } });
    ok(['gzip', 'br'].includes(r.headers['content-encoding']) && unpack(r).equals(file(SF)) && /Accept-Encoding/.test(r.headers.vary), 'packed when asked (gzip until its brotli copy is made)');
    let rb = r;
    for (let i = 0; i < 100 && rb.headers['content-encoding'] !== 'br'; i++) { await sleep(100); rb = await req('GET', '/' + SF, { headers: { 'Accept-Encoding': 'gzip, br' } }); }
    ok(rb.headers['content-encoding'] === 'br' && zlib.brotliDecompressSync(rb.buf).equals(file(SF)) && /-br"$/.test(rb.headers.etag), `brotli once its copy is made, with an ETag of its own (${rb.headers.etag})`);
    const rg = await req('GET', '/' + SF, { headers: { 'Accept-Encoding': 'gzip' } });
    ok(rg.headers['content-encoding'] === 'gzip' && zlib.gunzipSync(rg.buf).equals(file(SF)) && /-gz"$/.test(rg.headers.etag), 'gzip for an asker without br, its own ETag');
    const r3 = await req('GET', '/' + SF, { headers: { 'Accept-Encoding': 'gzip', 'If-None-Match': rb.headers.etag } });
    ok(r3.status === 304 && r3.headers.etag === rb.headers.etag, 'another kind\'s ETag of the same file: 304 (the same content)');
    const types = { '/shared.js': 'text/javascript', '/sw.js': 'text/javascript', '/manifest.webmanifest': 'application/manifest+json', '/icons/icon-192.png': 'image/png', ['/' + threeFile()]: 'text/javascript',   // (THREE_REV's copy; both are served since step 2 of three.js stage 1, v364)
      '/three.LICENSE.txt': 'text/plain', '/README.txt': 'text/plain', '/proteins.html': 'text/html', '/peerjs.min.js': 'text/javascript',
      '/PEERJS-LICENSE.txt': 'text/plain', '/logbook.html': 'text/html', '/logbook.js': 'text/javascript', '/logbook.css': 'text/css', '/architecture.html': 'text/html', '/headsets.html': 'text/html', '/headsets.js': 'text/javascript', '/headsets.css': 'text/css', '/p2p/': 'text/html', '/p2p/index.html': 'text/html',
      '/room-test/': 'text/html', '/room-test/index.html': 'text/html' };
    for (const [p, t] of Object.entries(types)) { r = await req('HEAD', p); ok(r.status === 200 && r.headers['content-type'].startsWith(t), `${p} is ${t}`); }
    ok((await req('GET', '/sw.js')).headers['cache-control'] === 'no-cache', 'files are revalidated (no-cache)');
    r = await req('HEAD', '/logbook.html');
    ok(/connect-src 'self'(;| )/.test(r.headers['content-security-policy'] || '') && /frame-ancestors 'none'/.test(r.headers['content-security-policy']) && !/unsafe-inline|https:;/.test(r.headers['content-security-policy']),
      'the logbook\'s page: its own narrow policy (connections to this relay and its bucket only, never framed)');
    // (the architecture page, tools/docs/arch.mjs: a public page beside the app, static, so a policy that allows no script)
    r = await req('GET', '/architecture.html');
    const acsp = r.headers['content-security-policy'] || '';
    ok(r.status === 200 && /^text\/html/.test(r.headers['content-type']) && r.buf.equals(file('architecture.html')) && /default-src 'none'/.test(acsp)
      && !/script-src/.test(acsp) && /font-src 'self'/.test(acsp) && /base-uri 'none'/.test(acsp) && /form-action 'none'/.test(acsp)
      && !/<script/i.test(r.buf.toString('utf8')), 'the architecture page: served, and a policy that allows no script (the page has none)');
    // (the headset overview, HO, SPEC 41.1: a page of its own, never framed, nothing but this relay, no referrer, not indexed)
    r = await req('GET', '/headsets.html');
    const hcsp = r.headers['content-security-policy'] || '';
    ok(r.status === 200 && r.buf.equals(file('headsets.html')) && /default-src 'none'/.test(hcsp) && /script-src 'self'/.test(hcsp) && /connect-src 'self'/.test(hcsp)
      && /frame-ancestors 'none'/.test(hcsp) && !/unsafe-inline|https:/.test(hcsp) && r.headers['x-frame-options'] === 'DENY' && r.headers['referrer-policy'] === 'no-referrer'
      && /noindex/.test(r.headers['x-robots-tag'] || ''), 'the headset overview: served with its own head line (scripts and connections to this relay only, never framed, no referrer, not indexed: ' + hcsp + ')');
    ok(!(await req('HEAD', '/index.html')).headers['content-security-policy'], 'the app\'s own pages: no such header');
    r = await req('GET', '/version.json');
    ok(r.status === 200 && r.headers['content-type'] === 'application/json' && r.headers['cache-control'] === 'no-store', 'the release\'s version file: never kept (no-store)');
    r = await req('GET', '/whatsnew.json');
    ok(r.status === 200 && r.headers['content-type'] === 'application/json' && r.headers['cache-control'] === 'no-store' && r.buf.equals(file('whatsnew.json')), 'what is new in the release (developer mode): never kept (no-store)');
    r = await req('GET', '/whatsnew/index.json');
    ok(r.status === 200 && r.headers['cache-control'] === 'no-store' && r.buf.equals(file('whatsnew/index.json')), 'the history of what is new (whatsnew/index.json): served, never kept (no-store)');
    r = await req('GET', '/whatsnew/networks-v143.json');
    ok(r.status === 200 && r.headers['cache-control'] === 'no-store', 'an earlier release\'s what is new (whatsnew/<version>.json): never kept (no-store)');
    // (the extras, v373, extras/README.md: their index never kept, every file it lists served; none here, nothing to serve)
    if (fs.existsSync(path.join(REPO, 'extras', 'index.json'))) {
      r = await req('GET', '/extras/index.json');
      ok(r.status === 200 && r.headers['cache-control'] === 'no-store' && r.buf.equals(file('extras/index.json')), 'the extras\' index (extras/index.json): served, never kept (no-store)');
      const xs = JSON.parse(r.buf.toString('utf8')).extras || [], bad = [];
      for (const m of xs) for (const f of Object.keys(m.files || {})) { const x = await req('HEAD', '/extras/' + m.key + '/' + f + '?v=' + m.files[f]); if (x.status !== 200 || x.headers['cache-control'] !== 'no-cache') bad.push(m.key + '/' + f + ' ' + x.status); }
      ok(!bad.length, 'every file the extras\' index lists is served, checked with the server each time (' + (xs.map(m => m.key).join(', ') || 'none listed') + (bad.length ? '; not: ' + bad.join(', ') : '') + ')');
    } else ok(true, 'no extras/index.json in this copy: nothing of the extras to serve');
    const mp3 = file(NA), size = mp3.length;
    r = await req('HEAD', '/' + NA);
    ok(r.headers['content-type'] === 'audio/mpeg' && r.headers['accept-ranges'] === 'bytes' && +r.headers['content-length'] === size, 'the narration: audio/mpeg, ranges');
    r = await req('GET', '/' + NA, { headers: { Range: 'bytes=0-99' } });
    ok(r.status === 206 && r.headers['content-range'] === `bytes 0-99/${size}` && r.buf.equals(mp3.subarray(0, 100)), 'a byte range');
    r = await req('GET', '/' + NA, { headers: { Range: 'bytes=-10' } });
    ok(r.status === 206 && r.buf.equals(mp3.subarray(size - 10)), 'a suffix range');
    r = await req('GET', '/' + NA, { headers: { Range: `bytes=${size - 5}-` } });
    ok(r.status === 206 && r.buf.length === 5, 'an open range');
    r = await req('GET', '/' + NA, { headers: { Range: `bytes=${size}-` } });
    ok(r.status === 416 && r.headers['content-range'] === `bytes */${size}`, 'an unsatisfiable range: 416');
    const etag = (await req('HEAD', '/index.html')).headers.etag;
    ok((await req('GET', '/index.html', { headers: { 'If-None-Match': etag } })).status === 304, 'a matching ETag: 304');
    ok((await req('GET', '/nope.html')).status === 404 && (await req('POST', '/index.html')).status === 405, '404 and 405');
    const evil = ['/../../../../etc/passwd', '/%2e%2e/%2e%2e/%2e%2e/etc/passwd', '/stories/..%2f..%2f..%2f..%2fetc%2fpasswd', '/stories/%2e%2e%2f%2e%2e%2f%2e%2e%2fetc%2fpasswd',
      '/..%5c..%5c..%5cetc%5cpasswd', '/.git/HEAD', '/%2egit/HEAD', '/index.html%00.png', '/%E0%A4%A'];
    for (const p of evil) { r = await req('GET', p); ok(r.status >= 400 && !/root:|ref: /.test(r.text), `refused: ${p} (${r.status})`); }
    // a fresh shared space: the app under s/<n>/ too (a new page address, so Quest Browser gives it a new space)
    r = await req('GET', '/s/2/');
    ok(r.status === 200 && r.buf.equals(file('index.html')), '/s/2/ is index.html');
    r = await req('GET', '/s/2/' + SF);
    ok(r.status === 200 && r.buf.equals(file(SF)), '/s/2/' + SF + ' is the story file');
    r = await req('GET', '/s/17?x=1');
    ok(r.status === 301 && r.headers.location === '/s/17/?x=1', '/s/17 moves to /s/17/ (relative addresses need the slash)');
    for (const p of ['/s/x/index.html', '/s/12345/', '/s/2/tools/smoke.mjs', '/s/2/../../.git/HEAD', '/s/2/s/3/index.html']) { r = await req('GET', p); ok(r.status >= 400 && !/ref: /.test(r.text), `refused: ${p} (${r.status})`); }
  });

  await step('only the app\'s files are served, not the rest of the repository', async () => {
    // everything the service worker caches (SHELL, and the narrations that exist) is served
    const sw = fs.readFileSync(path.join(REPO, 'sw.js'), 'utf8'), want = [];
    // (AUDIO: gone from sw.js since v219, the narrations being the packages')
    for (const name of ['SHELL', 'AUDIO']) want.push(...[...((new RegExp(`const ${name} = \\[([^\\]]*)\\]`).exec(sw) || [])[1] || '').matchAll(/'\.\/([^']*)'/g)].map(m => m[1]));
    ok(want.length > 15, `sw.js lists the app's files (${want.length})`);
    const missing = [];
    for (const f of want) if (!f || fs.existsSync(path.join(REPO, f))) { const r = await req('HEAD', '/' + f); if (r.status !== 200) missing.push(`/${f} (${r.status})`); }
    ok(!missing.length, 'every file sw.js caches is served' + (missing.length ? ': not ' + missing.join(' ') : ''));
    // (the two copies of three.js and their bridge, v364, plan row TJ: since the flip, step 10, three.min.js is r187 and
    // three-r128.min.js, not in SHELL, is fetched only where developer mode asks for r128, so it is named here; three-r187.min.js,
    // r187's bytes again, stays for the shells from before the flip)
    const three = [];
    for (const f of ['three.min.js', 'three-r128.min.js', 'three-r187.min.js', 'three-compat.js']) { const r = await req('HEAD', '/' + f); if (r.status !== 200 || !/^text\/javascript/.test(r.headers['content-type'] || '')) three.push(`/${f} (${r.status})`); }
    ok(!three.length, 'both copies of three.js and three-compat.js are served as JavaScript' + (three.length ? ': not ' + three.join(' ') : ''));
    // (the studio's KTX2 encoder and transcoder, basis/, v151: not in SHELL, fetched when first used; the WebAssembly as
    // application/wasm, which compiling it as it streams needs, and gzipped)
    const bas = [];
    for (const f of fs.readdirSync(path.join(REPO, 'basis'))) { const r = await req('HEAD', '/basis/' + f); if (r.status !== 200) bas.push(`/basis/${f} (${r.status})`); }
    ok(!bas.length && fs.readdirSync(path.join(REPO, 'basis')).length >= 6, 'every file of basis/ is served' + (bas.length ? ': not ' + bas.join(' ') : ''));
    const bw = await req('GET', '/basis/basis_transcoder.wasm', { headers: { 'Accept-Encoding': 'gzip' } });
    ok(bw.status === 200 && /^application\/wasm/.test(bw.headers['content-type']) && bw.headers['content-encoding'] === 'gzip', `basis/basis_transcoder.wasm served as WebAssembly, gzipped (${bw.status} ${bw.headers['content-type']} ${bw.headers['content-encoding']})`);
    const data = 'iker_nodes.tsv';   // (the authors' files: never served, also from a copy kept in the folder)
    const not = ['/ikerdata/' + encodeURIComponent(data), '/tools/smoke.mjs', '/tools/lowpoly/build.mjs', '/docs/history/plans/shared-space-plan.md', '/relay/server.mjs', '/relay/http.mjs', '/relay/api/bench.mjs', '/relay/api/files.mjs', '/relay/api/scenes.mjs', '/relay/watch.mjs', '/relay/ws.mjs', '/relay/keep.mjs', '/relay/peer.mjs', '/relay/README.md',
      '/AGENTS.md', '/README.md', '/stories/', '/audio', '/ikerdata/', '/stories/x/../../tools/smoke.mjs', '/INDEX.HTML'];
    for (const p of not) { const r = await req('GET', p); ok(r.status === 404, `not served: ${p} (${r.status})`); }
  });

  await step('a download cut short closes its file', async () => {
    const fds = () => fs.readdirSync(`/proc/${relay.pid}/fd`).filter(f => { try { return fs.readlinkSync(`/proc/${relay.pid}/fd/${f}`).endsWith('narration.mp3'); } catch { return false; } }).length;
    try { fds(); } catch { console.log('  (no /proc here: skipped)'); return; }
    const cut = headers => new Promise(resolve => {   // read the first bytes, then hang up
      const r = http.get({ host: '127.0.0.1', port, path: '/packages/airports/audio/narration.mp3', headers }, res => res.once('data', () => { r.destroy(); resolve(); }));
      r.on('error', resolve);
    });
    for (let i = 0; i < 20; i++) await cut(i % 2 ? { Range: 'bytes=1000-' } : {});
    let n = 0;
    for (const end = Date.now() + 2000; (n = fds()) && Date.now() < end;) await sleep(50);
    ok(n === 0, `no file left open after 20 aborted downloads (${n} open)`);
    const r = await req('GET', '/packages/airports/audio/narration.mp3', { headers: { Range: 'bytes=0-9' } });
    ok(r.status === 206 && r.buf.length === 10, 'and the file is still served');
  });

  await step('a link out of the served folder is not followed', async () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'relay-test-'));
    fs.writeFileSync(path.join(dir, 'index.html'), '<!doctype html><title>t</title>');
    fs.mkdirSync(path.join(dir, 'stories'));
    fs.writeFileSync(path.join(dir, 'stories', 'a.js'), '// a');
    fs.writeFileSync(path.join(dir, 'notes.txt'), 'secret inside');
    const outside = path.join(os.tmpdir(), `relay-secret-${process.pid}.txt`);
    fs.writeFileSync(outside, 'secret');
    fs.symlinkSync(outside, path.join(dir, 'stories', 'out.js'));
    fs.symlinkSync(path.join(dir, 'notes.txt'), path.join(dir, 'stories', 'in.js'));
    fs.symlinkSync(path.join(dir, 'stories', 'a.js'), path.join(dir, 'stories', 'b.js'));
    const other = await start(['--static', dir, '--quiet']);
    ok((await req('GET', '/', { at: other.port })).status === 200 && (await req('GET', '/stories/a.js', { at: other.port })).status === 200, 'its index and a story');
    let r = await req('GET', '/stories/out.js', { at: other.port });
    ok(r.status === 404 && !/secret/.test(r.text), 'a link out of the folder is 404');
    r = await req('GET', '/stories/in.js', { at: other.port });
    ok(r.status === 404 && !/secret/.test(r.text), 'a link to a file that is not the app\'s is 404');
    ok((await req('GET', '/notes.txt', { at: other.port })).status === 404, 'a file that is not the app\'s is 404');
    ok((await req('GET', '/stories/b.js', { at: other.port })).status === 200, 'a link to an app file is served');
    other.kill();
    fs.rmSync(dir, { recursive: true }); fs.rmSync(outside);
  });

  // (v295: the test place's every deploy clones afresh, so every file's time moves; a tag from the time made every device
  // fetch every file whole after each push)
  await step('ETags from the content (v295): a touched file keeps its tag (-br, -gz too), 304 and its packed copies; other bytes of the same size and time a new tag, packed again; If-Range with the tag: 206', async () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'relay-test-'));
    fs.writeFileSync(path.join(dir, 'index.html'), '<!doctype html><title>t</title>');
    fs.mkdirSync(path.join(dir, 'stories'));
    const f = path.join(dir, 'stories', 'a.js'), A = Buffer.from('// a line of a story\n'.repeat(300)), B = Buffer.from(A);
    B[3] = 0x41;   // (the same size, one byte other)
    fs.writeFileSync(f, A);
    const T = await start(['--static', dir, '--quiet']);
    const get = (headers = {}, method = 'GET') => req(method, '/stories/a.js', { at: T.port, headers });
    const unpack = x => (x.headers['content-encoding'] === 'br' ? zlib.brotliDecompressSync(x.buf) : x.headers['content-encoding'] === 'gzip' ? zlib.gunzipSync(x.buf) : x.buf);
    const brOnce = async () => { let r; for (let i = 0; i < 100; i++) { r = await get({ 'Accept-Encoding': 'gzip, br' }); if (r.headers['content-encoding'] === 'br') break; await sleep(50); } return r; };
    const sha = b => crypto.createHash('sha256').update(b).digest('hex').slice(0, 16), kind = (e, k) => e.slice(0, -1) + '-' + k + '"';
    try {
      const r0 = await get(), e0 = r0.headers.etag;
      ok(r0.status === 200 && r0.buf.equals(A) && e0 === `"${A.length.toString(36)}-${sha(A)}"`, `the tag: its size and the first 16 hex digits of the SHA-256 of its bytes (${e0})`);
      const rb0 = await brOnce(), rg0 = await get({ 'Accept-Encoding': 'gzip' }), tags = [e0, kind(e0, 'br'), kind(e0, 'gz')];
      ok(rb0.headers.etag === tags[1] && unpack(rb0).equals(A) && rg0.headers.etag === tags[2] && unpack(rg0).equals(A), `brotli and gzip: the tag with -br and -gz (${rb0.headers.etag} ${rg0.headers.etag})`);
      // a touch, as a fresh clone at a deploy: only its time moves (a whole second, so it can be set back exactly below)
      const T1 = Math.floor(Date.now() / 1000) - 86400;
      fs.utimesSync(f, T1, T1);
      const r1 = await get(), h1 = await get({}, 'HEAD');
      ok(r1.headers.etag === e0 && h1.headers.etag === e0 && r1.headers['last-modified'] !== r0.headers['last-modified'] && r1.buf.equals(A), `touched: the same tag (${r1.headers.etag}, HEAD ${h1.headers.etag}), its time moved (${r1.headers['last-modified']})`);
      const n = await Promise.all(tags.map(t => get({ 'Accept-Encoding': 'gzip, br', 'If-None-Match': t })));
      ok(n.every((x, i) => x.status === 304 && x.buf.length === 0 && x.headers.etag === tags[i]), 'touched: If-None-Match with its tag, -br or -gz: 304 (' + n.map(x => x.status).join(' ') + ')');
      const rb1 = await get({ 'Accept-Encoding': 'gzip, br' });
      ok(rb1.headers['content-encoding'] === 'br' && rb1.headers.etag === tags[1] && unpack(rb1).equals(A), `touched: its brotli copy kept (br at once: ${rb1.headers['content-encoding']})`);
      const old = `"${A.length.toString(36)}-${(T1 * 1000).toString(36)}"`;   // (the tag of its size and time, as before v295)
      const ir = await get({ Range: 'bytes=0-9', 'If-Range': e0 }), ix = await get({ Range: 'bytes=0-9', 'If-Range': old });
      ok(ir.status === 206 && ir.headers['content-range'] === `bytes 0-9/${A.length}` && ir.buf.equals(A.subarray(0, 10)) && ir.headers.etag === e0 && ix.status === 200 && ix.buf.equals(A),
        `If-Range with the tag: 206 (${ir.status}); with one of its size and time, as before v295: the whole file (${ix.status})`);
      // other bytes of the same size, its time set back exactly: a new tag (its change time moved), the old ones no 304
      fs.writeFileSync(f, B); fs.utimesSync(f, T1, T1);
      const r2 = await get(), e2 = r2.headers.etag;
      ok(fs.statSync(f).mtimeMs === T1 * 1000 && r2.status === 200 && r2.buf.equals(B) && e2 === `"${B.length.toString(36)}-${sha(B)}"` && e2 !== e0 && r2.headers['last-modified'] === r1.headers['last-modified'],
        `other bytes, the same size and time: a new tag (${e2})`);
      const o = await Promise.all(tags.map(t => get({ 'If-None-Match': t })));
      ok(o.every(x => x.status === 200 && x.buf.equals(B)), 'the old tags (plain, -br, -gz): 200 with the new bytes (' + o.map(x => x.status).join(' ') + ')');
      const rg2 = await get({ 'Accept-Encoding': 'gzip' }), rb2 = await brOnce();
      ok(rg2.headers.etag === kind(e2, 'gz') && unpack(rg2).equals(B) && rb2.headers.etag === kind(e2, 'br') && unpack(rb2).equals(B), `packed again: gzip and brotli of the new bytes, under the new tag (${rg2.headers.etag} ${rb2.headers.etag})`);
      const ir2 = await get({ Range: 'bytes=0-9', 'If-Range': e0 });
      ok(ir2.status === 200 && ir2.buf.equals(B) && (await get({ 'If-None-Match': e2 })).status === 304 && (await get({ Range: 'bytes=0-9', 'If-Range': e2 })).status === 206,
        'If-Range with the old tag: the whole file; If-None-Match with the new: 304, If-Range with it: 206');
    } finally { T.kill(); fs.rmSync(dir, { recursive: true }); }
  });

  const lanIps = Object.values(os.networkInterfaces()).flat().filter(a => a && a.family === 'IPv4' && !a.internal);
  await step('over http, the start lines send headsets to --lan or adb reverse', async () => {
    const H = await start(['--static', REPO, '--host', '0.0.0.0', '--quiet']);
    for (const end = Date.now() + 2000; !/On this machine/.test(H.out) && Date.now() < end;) await sleep(20);
    ok(!/On every headset/.test(H.out) && new RegExp(`--lan .*adb reverse tcp:${H.port} tcp:${H.port} and open http://localhost:${H.port}/`).test(H.out), 'no http:// address for headsets; --lan or adb reverse instead');
    if (lanIps.length) ok(/Desktops on the same network can open http:/.test(H.out), 'the network address for desktops');
    H.kill();
  });

  await step('--lan: HTTPS with a certificate of its own for this machine, the app served', async () => {
    try { execFileSync('openssl', ['version'], { stdio: 'ignore' }); } catch { console.log('  (no openssl here: skipped)'); return; }
    const L = await start(['--lan', '--host', '0.0.0.0']);
    const get = p => new Promise((res, rej) => https.get({ host: '127.0.0.1', port: L.port, path: p, rejectUnauthorized: false }, r => {
      const san = r.socket.getPeerCertificate().subjectaltname || '';
      r.resume(); r.on('end', () => res({ status: r.statusCode, san }));
    }).on('error', rej));
    const a = await get('/api/ping'), b = await get('/index.html');
    ok(a.status === 200 && b.status === 200, 'the API and the app over HTTPS');
    ok(/IP Address:127\.0\.0\.1/.test(a.san) && /DNS:localhost/.test(a.san), 'the certificate names this machine');
    ok(/listening on https:/.test(L.out), 'it says https');
    for (const end = Date.now() + 2000; !/On this machine/.test(L.out) && Date.now() < end;) await sleep(20);
    if (lanIps.length) ok(/On every headset .*: https:\/\//.test(L.out) && !/adb reverse/.test(L.out), 'the https:// address for headsets');
    ok((await get('/tools/smoke.mjs')).status === 404 && (await get('/ikerdata/')).status === 404, 'and only the app');
    L.kill();
  });

  await step('--logs: what a headset sends is kept, a JSON line per entry, per room and member', async () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'relay-logs-'));
    const L = await start(['--logs', dir, '--quiet']);
    const send = body => req('POST', '/api/log', { body, at: L.port });
    const r1 = await send({ room: 'ABC', id: 'm1abcdef', name: 'Ada L.', kind: 'ar', entries: [{ t: 1, ev: 'frame', src: 'marks' }, { t: 2, ev: 'sample' }, 'not an entry'] });
    const files = fs.readdirSync(dir);
    const lines = files.length ? fs.readFileSync(path.join(dir, files[0]), 'utf8').trim().split('\n').map(l => JSON.parse(l)) : [];
    ok(r1.status === 200 && files.length === 1 && /^\d{4}-\d\d-\d\d-ABC-AdaL-m1abcd\.jsonl$/.test(files[0]) && lines.length === 2 && lines[0].ev === 'frame' &&
      lines[0].kind === 'ar' && Number.isFinite(lines[0].at), 'two lines in a file named after the day, room, name and member');
    ok((await send({ room: 'ABC', id: 'm1abcdef', entries: [{ t: 3 }] })).status === 429, 'one a second per member');
    ok((await send({ room: 'abc!', id: 'm2', entries: [] })).status === 400 && (await send('not json')).status === 400, 'a bad room, or not JSON, is refused');
    ok((await send({ room: 'ABC', id: 123456, entries: [] })).status === 400 && (await send({ room: 'ABC', id: null, entries: [] })).status === 400 &&
      (await req('GET', '/api/ping', { at: L.port })).status === 200, 'an id that is not a string is refused, and the relay lives on');
    ok((await req('GET', '/api/log', { at: L.port })).status === 405, 'only POST');
    ok((await req('POST', '/api/log', { body: { room: 'ABC', id: 'm3', entries: [] } })).status === 404, 'without --logs (or --lan) logs are off');
    L.kill();
    fs.rmSync(dir, { recursive: true, force: true });
  });

  // ---- the introduction server for peer to peer (PeerJS 1.5.5's server protocol at /peerjs)
  await step('introduction server: ids over HTTP, CORS, bad requests refused', async () => {
    const a = await req('GET', '/peerjs/peerjs/id?ts=17301234560.42&version=1.5.5'), b = await req('GET', '/peerjs/peerjs/id?ts=2&version=1.5.5');
    ok(a.status === 200 && /^[0-9a-f-]{36}$/.test(a.text) && a.text !== b.text, 'a new id as text (no newline), another each time');
    ok(a.headers['access-control-allow-origin'] === '*' && /^text\/plain/.test(a.headers['content-type']), 'CORS as the API');
    const pre = await req('OPTIONS', '/peerjs/peerjs/id', { headers: { Origin: 'https://example.github.io', 'Access-Control-Request-Method': 'GET', 'Access-Control-Request-Private-Network': 'true' } });
    ok(pre.status === 204 && pre.headers['access-control-allow-private-network'] === 'true', 'preflight (also for private networks)');
    ok((await req('GET', '/peerjs')).json().key === 'peerjs' && (await req('GET', '/peerjs/')).status === 200, 'its root says what it is');
    ok((await req('GET', '/peerjs/other/id')).status === 404 && (await req('POST', '/peerjs/peerjs/id')).status === 405 &&
      (await req('GET', '/peerjs/peerjs/peers')).status === 401, 'another key 404, POST 405, no listing of peers (401)');
    const n = peer('x1', '');
    ok((await n.next(ty('ERROR')))?.payload?.msg && (await n.closedIn(2000))?.code === 4000, 'no token: ERROR, closed (4000)');
    const k = peer('x2', 'tok', 'other');
    ok((await k.next(ty('INVALID-KEY'))) && (await k.closedIn(2000))?.code === 4003, 'another key: INVALID-KEY, closed (4003)');
    const i = peer('no good!', 'tok');
    ok((await i.next(ty('ERROR'))) && (await i.closedIn(2000))?.code === 4000, 'an id PeerJS would not make: ERROR, closed');
    const w = await raw('/peerjs/peerjs/elsewhere?key=peerjs&id=x3&token=tok');
    await sleep(200);
    ok(/^HTTP\/1.1 404/.test(w.head), 'a socket on another path is 404');
  });

  await step('introduction server: OPEN, ID-TAKEN, a reconnect, messages passed on with src, kept for a while, EXPIRE', async () => {
    const P = await peerOpen('pa', 'tokpa7'), Q = await peerOpen('pb', 'tokpb7');
    ok(P.open && Q.open, 'OPEN for a new id');
    const t0 = Date.now(), cand = n => ({ candidate: { candidate: `candidate:${n} 1 udp 2122260223 192.168.1.20 5${n}000 typ host`, sdpMid: '0', sdpMLineIndex: 0 }, type: 'data', connectionId: 'dc_g' });
    P.send({ type: 'OFFER', dst: 'ghost', payload: { sdp: { type: 'offer', sdp: 'v=0' }, type: 'data', connectionId: 'dc_g' } });
    P.send({ type: 'CANDIDATE', dst: 'ghost', payload: cand(1) });
    P.send({ type: 'CANDIDATE', dst: 'ghost', payload: cand(2) });
    P.send({ type: 'LEAVE', dst: 'nobody' });
    const T = peer('pa', 'tokzz7');
    const taken = await T.next(ty('ID-TAKEN'));
    ok(taken && taken.payload?.msg && (await T.closedIn(2000))?.code === 4001, 'the same id with another token: ID-TAKEN, closed (4001)');
    const offer = { sdp: { type: 'offer', sdp: 'v=0\r\no=- 1 2 IN IP4 127.0.0.1' }, type: 'data', connectionId: 'dc_1', label: 'dc_1', serialization: 'json', reliable: true, metadata: { name: 'Ann' } };
    P.send({ type: 'OFFER', src: 'forged', dst: 'pb', payload: offer });
    const o = await Q.next(ty('OFFER'));
    ok(o && o.src === 'pa' && o.dst === 'pb' && JSON.stringify(o.payload) === JSON.stringify(offer), 'an OFFER reaches its dst, src filled in (never the sender\'s own)');
    Q.send({ type: 'ANSWER', dst: 'pa', payload: { sdp: { type: 'answer', sdp: 'v=0' }, type: 'data', connectionId: 'dc_1' } });
    ok((await P.next(ty('ANSWER')))?.src === 'pb', 'an ANSWER back');
    P.send({ type: 'CANDIDATE', dst: 'pb', payload: cand(3) });
    ok((await Q.next(ty('CANDIDATE')))?.payload?.candidate?.candidate === cand(3).candidate.candidate, 'a CANDIDATE');
    P.send({ type: 'LEAVE', dst: 'pb' });
    ok((await Q.next(ty('LEAVE')))?.src === 'pa', 'a LEAVE');
    P.send({ type: 'HEARTBEAT' }); P.send('not json'); P.send({ type: 'NOPE', dst: 'pb' }); P.send({ type: 'OFFER', payload: offer });
    ok(await Q.none(() => true) && await P.none(() => true, 50) && !P.closed, 'a heartbeat, a message that is not JSON, an unknown type or no dst: nothing passed on, no answer, the socket stays');
    P.send({ type: 'CANDIDATE', dst: 'pb', payload: cand(4) });
    ok(await Q.next(ty('CANDIDATE')), 'and it still passes messages on');
    // messages for an id that comes a moment later wait for it, in order, after its OPEN
    P.send({ type: 'OFFER', dst: 'pc', payload: { ...offer, connectionId: 'dc_c' } });
    P.send({ type: 'CANDIDATE', dst: 'pc', payload: cand(5) });
    await sleep(300);
    const C = peer('pc', 'tokpc7');
    for (const end = Date.now() + 2000; C.q.length < 3 && Date.now() < end;) await sleep(10);
    ok(C.q.map(m => m.type).join() === 'OPEN,OFFER,CANDIDATE' && C.q[1].src === 'pa' && C.q[1].payload.connectionId === 'dc_c',
      'messages for an id not yet connected wait for it: after its OPEN, in order');
    // the same id and token again (a reconnect while the old socket hangs on): OPEN, and the new socket wins
    const P2 = await peerOpen('pa', 'tokpa7');
    ok(P2.open && (await P.closedIn(2000))?.code === 4008, 'the same id and token again: OPEN, the old socket closed (4008)');
    Q.send({ type: 'CANDIDATE', dst: 'pa', payload: cand(6) });
    ok(await P2.next(ty('CANDIDATE', m => m.src === 'pb')), 'messages go to the new socket');
    // nobody came for ghost: its sender hears EXPIRE once (on its socket now), after about 5 s; a LEAVE is never kept
    const ex = await P2.next(ty('EXPIRE', m => m.src === 'ghost'), 8000), took = Date.now() - t0;
    ok(ex && ex.dst === 'pa' && took > 4000 && took < 7500, `EXPIRE from the absent id, after ${(took / 1000).toFixed(1)} s`);
    await sleep(400);
    ok(!P2.q.some(ty('EXPIRE')) && !Q.q.some(ty('EXPIRE')), 'once for its three messages, none for a LEAVE or for an id that came');
    // an id is free once its socket closes
    Q.ws.close(); await Q.done; await sleep(100);
    const Q2 = await peerOpen('pb', 'tokother7');
    ok(Q2.open, 'a closed socket frees its id: OPEN for another token');
    for (const c of [P2, Q2, C]) c.ws.close();
    ok(/peer join pa \(\d+ connected\)/.test(relay.out) && /peer back pa/.test(relay.out) && /peer refused pa \(id taken\)/.test(relay.out) &&
      /peer leave pb/.test(relay.out) && /peer ghost never came/.test(relay.out), 'the log: joins, a reconnect, a refusal, leaves, an id that never came');
    ok(!/tokp|tokzz|tokother|192\.168\.1\.20|v=0/.test(relay.out), 'ids only: no tokens or messages in the log');
  });

  await step('introduction server: heartbeats keep a peer in; a silent one is dropped and its id freed', async () => {
    const h = await raw(peerQuery('beats', 'tokhb')), s = await raw(peerQuery('silent', 'toks'));   // (raw sockets never answer pings)
    const beat = setInterval(() => h.send({ payload: '{"type":"HEARTBEAT"}' }), 250);
    const code = await s.closeCode(4000);
    clearInterval(beat);
    ok(s.msgs.some(ty('OPEN')) && code === 4009, 'a silent peer is closed (4009) after the timeout (1 s here)');
    ok(h.msgs.some(ty('OPEN')) && !h.frames.some(f => f.op === 8) && !h.ended, 'one that sends HEARTBEAT stays');
    const again = await peerOpen('silent', 'tokother');
    ok(again.open && /peer timeout silent/.test(relay.out), 'the silent one\'s id is free again');
    again.ws.close(); h.s.destroy();
  });

  await step('--watch: ping says so, /api/watch streams hello, story, list and shell; --build builds a story', async () => {
    ok(!(await req('GET', '/api/ping')).json().watch && (await req('GET', '/api/watch')).status === 404, 'not watching: no watch in ping, /api/watch 404');
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'relay-watch-')), put = (f, t) => { fs.mkdirSync(path.dirname(path.join(dir, f)), { recursive: true }); fs.writeFileSync(path.join(dir, f), t); };
    put('index.html', '<!doctype html><title>t</title>'); put('shared.js', '// s'); put('sw.js', '// w'); put('stories/a.js', '// a'); put('stories/list.js', 'self.STORY_LIST = [];');
    // a built story: tools/a/build.mjs writes stories/a.js from its source; tools/b's build fails
    put('tools/a/build.mjs', "import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url'; const here = path.dirname(fileURLToPath(import.meta.url));\n" +
      "fs.writeFileSync(path.join(here, '../../stories/a.js'), '// built from ' + fs.readFileSync(path.join(here, 'sets/src.js'), 'utf8'));\n");
    put('tools/a/sets/src.js', 'one'); put('tools/b/build.mjs', "throw new Error('broken on purpose');\n"); put('tools/b/x.js', '1');
    const no = spawn(process.execPath, [path.join(HERE, 'server.mjs'), '--port', '0', '--watch'], { stdio: ['ignore', 'pipe', 'pipe'] });
    let noOut = ''; no.stdout.on('data', d => { noOut += d; });
    ok(await new Promise(r => no.on('exit', c => r(c === 1))) && /--watch needs/.test(noOut), '--watch with nothing to watch: says so and stops');
    const W = await start(['--static', dir, '--watch', '--build', '--quiet']);
    ok((await req('GET', '/api/ping', { at: W.port })).json().watch === true, 'ping: watch true');
    ok((await req('POST', '/api/watch', { at: W.port })).status === 405, 'POST /api/watch: 405');
    const ev = [];
    let head = null;
    const sreq = http.get({ host: '127.0.0.1', port: W.port, path: '/api/watch' }, res => {
      head = res;
      let buf = '';
      res.setEncoding('utf8');
      res.on('data', d => {
        buf += d;
        let i;
        while ((i = buf.indexOf('\n\n')) >= 0) {
          const block = buf.slice(0, i); buf = buf.slice(i + 2);
          const e = /^event: (\w+)$/m.exec(block), dl = /^data: (.*)$/m.exec(block);
          if (e && dl) ev.push({ type: e[1], data: JSON.parse(dl[1]) });
        }
      });
    });
    const next = async (type, pred = () => true, ms = 3000) => { for (const end = Date.now() + ms; Date.now() < end; await sleep(20)) { const k = ev.findIndex(x => x.type === type && pred(x.data)); if (k >= 0) return ev.splice(k, 1)[0].data; } return null; };
    const h = await next('hello');
    ok(head && /^text\/event-stream/.test(head.headers['content-type']) && head.headers['cache-control'] === 'no-store', 'an event stream, never kept');
    ok(h && h.shell['index.html'] === fingerprint('<!doctype html><title>t</title>') && h.stories.a === fingerprint('// a') && !('list' in h.stories) && h.list === fingerprint('self.STORY_LIST = [];'),
      'hello: the fingerprints of the shell files, the stories and the list (index.html\'s fingerprint)');
    put('stories/a.js', '// a, changed');
    let e = await next('story');
    ok(e && e.key === 'a' && e.fp === fingerprint('// a, changed'), 'a story file changed: story { key, fp }');
    put('stories/a.js', '// a, changed'); await sleep(500);
    ok(!ev.some(x => x.type === 'story'), 'written again unchanged: nothing');
    put('stories/list.js', 'self.STORY_LIST = [{ key: "a" }];');
    ok(!!await next('list'), 'the list changed: list');
    put('index.html', '<!doctype html><title>t2</title>');
    e = await next('shell');
    ok(e && e.file === 'index.html' && e.fp === fingerprint('<!doctype html><title>t2</title>'), 'a shell file changed: shell { file, fp }');
    put('tools/a/sets/src.js', 'two');
    e = await next('build', d => d.key === 'a', 8000);
    ok(e && e.ok === true && e.ms >= 0, 'a built story\'s source changed: its build ran (build { key, ok, ms })');
    e = await next('story', d => d.key === 'a', 3000);
    ok(e && e.fp === fingerprint('// built from two'), '... and the story it wrote went out');
    put('tools/a/shots/x.js', 'not a source'); await sleep(800);
    ok(!ev.some(x => x.type === 'build'), 'a file in shots/: no build');
    put('tools/b/x.js', '2');
    e = await next('build', d => d.key === 'b', 8000);
    ok(e && e.ok === false && /broken on purpose/.test(e.out), 'a build that fails: build { ok: false, out }');
    sreq.destroy(); W.kill();
    fs.rmSync(dir, { recursive: true });
  });

  await step('--build: the files another story\'s build takes (tools/engine/uses.mjs --json): a taken file, in src/ or not, rebuilds its taker; a change seen before the table came is done again when it comes', async () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'relay-uses-')), put = (f, t) => { fs.mkdirSync(path.dirname(path.join(dir, f)), { recursive: true }); fs.writeFileSync(path.join(dir, f), t); };
    put('index.html', '<!doctype html><title>t</title>'); put('shared.js', '// s'); put('sw.js', '// w'); put('stories/list.js', 'self.STORY_LIST = [];');
    // (a stand-in table, slow on purpose, 3 s: a change made at once comes while it is being read) the taker takes the
    // giver's set gift and its models/index.json; nobody takes models/other.json
    put('tools/engine/uses.mjs', "setTimeout(() => console.log(JSON.stringify({ giver: [], taker: [{ key: 'giver', set: 'gift', rel: 'packages/giver/src/sets/gift.js' }, { key: 'giver', set: 'models/index.json', rel: 'packages/giver/models/index.json' }] })), 3000);\n");
    put('packages/giver/src/sets/gift.js', 'one'); put('packages/giver/models/index.json', '{}'); put('packages/giver/models/other.json', '{}');
    // (the taker's build reads the giver's two files by path.join, so its script names no packages/giver/src/: only the
    // table ties them)
    put('packages/taker/src/build.mjs', "import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url'; const p = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..');\n" +
      "const r = (...a) => fs.readFileSync(path.join(p, 'giver', ...a), 'utf8');\nfs.writeFileSync(path.join(p, 'taker', 'main.js'), '// ' + r('src', 'sets', 'gift.js') + ' ' + r('models', 'index.json'));\n");
    put('packages/taker/main.js', '// none');
    const R = await start(['--static', dir, '--watch', '--build', '--quiet']);
    const ev = [];
    const sreq = http.get({ host: '127.0.0.1', port: R.port, path: '/api/watch' }, res => {
      let buf = '';
      res.setEncoding('utf8');
      res.on('data', d => {
        buf += d;
        let i;
        while ((i = buf.indexOf('\n\n')) >= 0) {
          const block = buf.slice(0, i); buf = buf.slice(i + 2);
          const e = /^event: (\w+)$/m.exec(block), dl = /^data: (.*)$/m.exec(block);
          if (e && dl) ev.push({ type: e[1], data: JSON.parse(dl[1]) });
        }
      });
    });
    const next = async (type, pred = () => true, ms = 3000) => { for (const end = Date.now() + ms; Date.now() < end; await sleep(20)) { const k = ev.findIndex(x => x.type === type && pred(x.data)); if (k >= 0) return ev.splice(k, 1)[0].data; } return null; };
    ok(!!await next('hello'), 'hello');
    const t0 = Date.now();
    put('packages/giver/src/sets/gift.js', 'two');
    let e = await next('build', d => d.key === 'taker', 12000);
    ok(e && e.ok === true, 'a taken set changed while the table was still being read: its taker built once the table came', `${Date.now() - t0} ms`);
    e = await next('story', d => d.key === 'taker', 3000);
    ok(e && e.fp === fingerprint('// two {}'), '... and the main.js it wrote went out');
    put('packages/giver/models/index.json', '{"n":2}');
    e = await next('build', d => d.key === 'taker', 8000);
    ok(e && e.ok === true, 'a taken file outside src/ (models/index.json, as drawlab takes ppicell\'s) changed: its taker built');
    e = await next('story', d => d.key === 'taker', 3000);
    ok(e && e.fp === fingerprint('// two {"n":2}'), '... and its main.js went out');
    put('packages/giver/models/other.json', '{"n":3}'); await sleep(800);
    ok(!ev.some(x => x.type === 'build'), 'a file of the giver nobody takes: no build');
    sreq.destroy(); R.kill();
    fs.rmSync(dir, { recursive: true });
  });

  await step('--no-peer: no introduction server', async () => {
    const N = await start(['--no-peer', '--quiet']);
    ok((await req('GET', '/peerjs/peerjs/id', { at: N.port })).status === 404, 'no ids');
    const w = await raw(peerQuery('n1', 'tok'), { at: N.port });
    await sleep(200);
    ok(/^HTTP\/1.1 404/.test(w.head) && !/Introduction server/.test(N.out) && /Introduction server for peer to peer/.test(relay.out), 'no socket either (on by default)');
    N.kill();
  });

  await step('rooms on this network: /api/near by the asker\'s network, --proxy, no address in any answer or log', async () => {
    // the page's hash of a network (shared.js, netHash): the first 24 bits of SHA-256 of the salt and the network's name
    const h = name => crypto.createHash('sha256').update('networks-near-1|' + name).digest('hex').slice(0, 6);
    const HOME = '198.51.100.7', AWAY = '203.0.113.50', ADDRS = [HOME, AWAY, '192.168.1.23', '192.168.1.99', '192.168.2.5', '2001:db8:1:2::5', '10.9.8.7'];
    const P = await start(['--proxy', '--expire', '2']);
    const via = (xff, p, o = {}) => req(o.method || 'GET', p, Object.assign({ at: P.port, headers: xff ? { 'X-Forwarded-For': xff } : {} }, o));
    const near = async xff => (await via(xff, '/api/near')).json();
    const sock = (room, id, xff) => {
      const c = { q: [], ws: new WebSocket(`ws://127.0.0.1:${P.port}/api/ws?room=${room}&id=${id}`, { headers: { 'X-Forwarded-For': xff } }) };
      c.ws.onmessage = e => c.q.push(JSON.parse(e.data));
      c.done = new Promise(r => { c.ws.onclose = r; });
      c.next = async (pred, ms = 2000) => { for (const end = Date.now() + ms; Date.now() < end; await sleep(10)) { const i = c.q.findIndex(pred); if (i >= 0) return c.q.splice(i, 1)[0]; } return null; };
      c.send = m => c.ws.send(JSON.stringify(m));
      return c;
    };
    const ping = (await via(HOME, '/api/ping')).json();
    ok(ping.net === h(HOME), 'ping says the network: the page\'s hash of the address the proxy put last in X-Forwarded-For');
    ok((await via('10.0.0.1, ' + HOME, '/api/ping')).json().net === h(HOME), 'only the last address counts (the ones before it came from the client)');
    ok((await via('192.168.1.23', '/api/ping')).json().net === (await via('192.168.1.99', '/api/ping')).json().net &&
      (await via('192.168.1.23', '/api/ping')).json().net === h('192.168.1.0/24') && (await via('192.168.2.5', '/api/ping')).json().net !== h('192.168.1.0/24'), 'a private address stands for its /24');
    ok((await via('2001:db8:1:2::5', '/api/ping')).json().net === (await via('2001:db8:1:2:aaaa::9', '/api/ping')).json().net, 'an IPv6 address for its /64');
    const code = (await via(HOME, '/api/rooms', { method: 'POST', body: { app: 'networks', version: 'v1' } })).json().code;
    const a = sock(code, 'na1', HOME);
    await a.next(is('welcome'));
    a.send({ t: 'hello', name: 'Ann', version: 'v1' });
    await a.next(is('members', m => m.members.some(x => x.name === 'Ann')));
    a.send({ t: 'set', batch: [['st.s1', { story: 'flock', x: 0, z: 0, yaw: 0 }]], cid: 1 });
    await a.next(is('set'));
    const nh = await near(HOME), na = await near(AWAY);
    ok(nh.net === h(HOME) && na.net === h(AWAY), 'near says the asker\'s network');
    const row = nh.rooms.find(r => r.code === code);
    ok(row && row.name === 'Ann' && row.members === 1 && row.stations === 1 && row.version === 'v1' && Object.keys(row).sort().join() === 'code,members,name,stations,version',
      'a room with someone on the asker\'s network is listed: code, the first member\'s name, people, stations');
    ok(!na.rooms.some(r => r.code === code), 'not on another network');
    // Show on this network: off (key near), and on again
    a.send({ t: 'set', batch: [['near', { on: false, by: 'na1', at: 1 }]], cid: 2 });
    await a.next(is('set'));
    ok(!(await near(HOME)).rooms.some(r => r.code === code), 'a room that says Show on this network: off is not listed');
    a.send({ t: 'set', batch: [['near', { on: true, by: 'na1', at: 2 }]], cid: 3 });
    await a.next(is('set'));
    ok((await near(HOME)).rooms.some(r => r.code === code), 'listed again once on');
    // someone from another network joins: listed on both; when everyone has left, the room stays listed on their networks
    const b = sock(code, 'nb1', AWAY);
    await b.next(is('welcome'));
    ok((await near(AWAY)).rooms.some(r => r.code === code && r.members === 2), 'someone from another network joins: listed there too');
    a.ws.close(); b.ws.close(); await a.done; await b.done; await sleep(100);
    const empty = (await near(HOME)).rooms.find(r => r.code === code);
    ok(empty && empty.members === 0 && empty.name === '' && !(await near('192.0.2.1')).rooms.some(r => r.code === code), 'an empty room stays listed on its members\' networks (only)');
    // without --proxy the header is ignored: every client of the test relay is this machine
    const R2 = await newRoom(), c = await joined(R2, 'nc1', { name: 'Cy', version: 'v1' });
    const plain = (await req('GET', '/api/near', { headers: { 'X-Forwarded-For': AWAY } })).json();
    ok(plain.net === h('loopback') && plain.rooms.some(r => r.code === R2), 'without --proxy, X-Forwarded-For is ignored (the socket\'s own address counts)');
    c.ws.close();
    // a slot of rooms on this network (shared.js, slotId) carries the network's hash: the log hides it
    const sl = peer('lbinet-near-networks-25-' + h(HOME) + '-0', 'tok');
    await sl.next(ty('OPEN')); sl.ws.close();
    await sleep(200);
    // no address in any answer, and none in the log (besides where the relay itself listens); no network's id in the log
    const answers = [JSON.stringify(nh), JSON.stringify(na), JSON.stringify(ping), (await via(HOME, '/api/rooms')).text, (await via(HOME, '/api/rooms/' + code)).text, JSON.stringify(plain)].join('\n');
    ok(!ADDRS.some(x => answers.includes(x)) && !/127\.0\.0\.1/.test(answers), 'no address in any answer');
    const logs = (P.out + relay.out).split('\n').filter(l => !/listening on|On this machine|Desktops on the same network|On every headset/.test(l)).join('\n');
    ok(!ADDRS.some(x => logs.includes(x)) && !/127\.0\.0\.1|::ffff|\bfrom \d/.test(logs), 'no address in the log');
    ok(!logs.includes(h(HOME)) && !logs.includes(h(AWAY)) && /peer join lbinet-near-networks-25-\*{6}-0/.test(relay.out), 'no network\'s id in the log (a slot\'s id shows without it)');
    ok(/Behind a reverse proxy/.test(P.out) && !/Behind a reverse proxy/.test(relay.out), '--proxy says so as the relay starts');
    P.kill();
  });

  await step('a room\'s name: stored, title in /api/near and /api/rooms, cleaned, never in the log', async () => {
    const N = await start(['--proxy']);
    const HOMEX = '198.51.100.7';
    const via = (p, o = {}) => req(o.method || 'GET', p, Object.assign({ at: N.port, headers: { 'X-Forwarded-For': HOMEX } }, o));
    const code = (await via('/api/rooms', { method: 'POST', body: { app: 'networks', version: 'v1' } })).json().code;
    const c = new WebSocket(`ws://127.0.0.1:${N.port}/api/ws?room=${code}&id=nn1`, { headers: { 'X-Forwarded-For': HOMEX } });
    const q = []; c.onmessage = e => q.push(JSON.parse(e.data));
    const next = async (pred, ms = 2000) => { for (const end = Date.now() + ms; Date.now() < end; await sleep(10)) { const i = q.findIndex(pred); if (i >= 0) return q.splice(i, 1)[0]; } return null; };
    await next(m => m.t === 'welcome');
    c.send(JSON.stringify({ t: 'hello', name: 'Nia', version: 'v1' }));
    await next(m => m.t === 'members');
    let cid = 0;
    const setName = async v => { c.send(JSON.stringify({ t: 'set', batch: [['name', { v, by: 'nn1', at: 1 }]], cid: ++cid })); return next(m => m.t === 'set'); };
    const title = async () => {
      const n = (await via('/api/near')).json().rooms.find(r => r.code === code), l = (await via('/api/rooms')).json().find(r => r.code === code);
      return [n, l];
    };
    const raw = '  Lab\u0007 \u202eone\u200b  ' + 'x'.repeat(60);
    ok(await setName(raw), 'a name is acknowledged');
    const kept = (await via('/api/rooms/' + code)).json().keys.name;
    ok(kept && kept.v.v === raw, 'GET /api/rooms/<code>: the key as written (the relay stores, it does not clean)');
    let [n, l] = await title();
    const want = ('Lab one ' + 'x'.repeat(60)).slice(0, 40);
    ok(n && n.title === want && l && l.title === want && !/[\u0000-\u001f\u202e\u200b]/.test(n.title), '/api/near and /api/rooms: title cleaned and cut to 40 (' + (n && n.title) + ')');
    await setName('');
    [n, l] = await title();
    ok(n && l && !('title' in n) && !('title' in l), 'an empty name: no title');
    await setName(42); [n, l] = await title();
    ok(!('title' in n) && !('title' in l), 'a number: no title');
    await setName({ v: 1 }); [n, l] = await title();
    ok(!('title' in n) && !('title' in l), 'an object: no title');
    await setName('\u{1F600}'.repeat(40)); [n, l] = await title();
    ok([...n.title].length === 40 && [...l.title].length === 40, '40 emoji: 40 code points');
    await setName('Lab one secret');
    await sleep(200);
    ok(!/Lab one/.test(N.out) && !/Lab one/.test(relay.out), 'the title is in no log line');
    c.close(); N.kill();
  });

  await step('--proxy <n>: behind n proxies, the n-th address from the right of X-Forwarded-For (--proxy alone: 1)', async () => {
    const h = name => crypto.createHash('sha256').update('networks-near-1|' + name).digest('hex').slice(0, 6);
    const HOME = '198.51.100.7', CDN = '172.70.1.9', MADE = '203.0.113.50';   // (a device, a CDN's server, an address a client made up)
    const P2 = await start(['--proxy', '2']), P1 = await start(['--proxy', '1', '--quiet']);
    const net = async (P, xff) => (await req('GET', '/api/ping', { at: P.port, headers: xff ? { 'X-Forwarded-For': xff } : {} })).json().net;
    ok(await net(P2, HOME + ', ' + CDN) === h(HOME), '--proxy 2: the second from the right, the address the CDN added (the last is the CDN\'s own)');
    ok(await net(P2, MADE + ', ' + HOME + ', ' + CDN) === h(HOME), '--proxy 2: anything further left came from the client and is ignored');
    ok(await net(P2, HOME) === h(HOME), '--proxy 2: with fewer addresses than proxies, the first');
    ok(await net(P2, '') === h('loopback'), '--proxy 2: no header, the socket\'s own address');
    ok(await net(P1, HOME + ', ' + CDN) === h(CDN) && await net(P1, MADE + ', ' + HOME) === h(HOME), '--proxy 1: the last, as --proxy alone (the step before)');
    ok(/Behind 2 reverse proxies: a client's address is the second from the right in X-Forwarded-For/.test(P2.out), 'the start line says how many');
    P2.kill(); P1.kill();
  });

  // ---- a public server (--public, and each rule on its own); none of it is on unless asked
  const APP = 'https://stories.lbi-netmed.com', EVIL = 'https://evil.example';
  const unknownCodes = n => { const out = []; for (let i = 0; out.length < n; i++) { const c = 'Q' + String.fromCharCode(65 + Math.floor(i / 26) % 26) + String.fromCharCode(65 + i % 26); out.push(c); } return out; };
  const exits = args => new Promise(r => {   // a relay that refuses to start: its exit code and what it said
    const p = spawn(process.execPath, [path.join(HERE, 'server.mjs'), '--port', '0', '--host', '127.0.0.1', ...args], { stdio: ['ignore', 'pipe', 'pipe'], env: { ...process.env, RELAY_LOG_TOKEN: '', RELAY_ARGS: '' } });
    let out = ''; p.stdout.on('data', d => { out += d; }); p.stderr.on('data', d => { out += d; });
    const t = setTimeout(() => p.kill(), 3000);
    p.on('exit', c => { clearTimeout(t); r({ code: c, out }); });
  });
  // a socket as a browser opens one (its Origin) through a proxy (X-Forwarded-For); first: welcome, an error or a close
  const wsAt = (P, q, headers) => socket(`ws://127.0.0.1:${P.port}${q}`, headers);
  const first = async c => {   // (a message comes before its socket's close: the queue is looked at first)
    for (const end = Date.now() + 3000; Date.now() < end; await sleep(10)) {
      const i = c.q.findIndex(m => m.t === 'welcome' || m.t === 'error' || !!m.type);
      if (i >= 0) return c.q.splice(i, 1)[0];
      if (c.closed || c.failed) return { closed: c.closed, failed: c.failed };
    }
    return {};
  };

  await step('without --public: every origin, sockets with no Origin, no limits per address, the room list with names (as before)', async () => {
    const p = await req('GET', '/api/ping', { headers: { Origin: EVIL } });
    ok(p.status === 200 && p.headers['access-control-allow-origin'] === '*' && !('unlisted' in p.json()) && !/Origin/.test(p.headers.vary || ''), 'any origin: CORS *, no Vary, no unlisted');
    const c = socket(`ws://127.0.0.1:${port}/api/ws?room=${R}&id=ev1`, { Origin: EVIL });
    ok((await c.next(is('welcome')))?.room === R, 'a socket from any origin is welcome');
    c.ws.close();
    const r = await raw(`/api/ws?room=${R}&id=no1`);
    await sleep(200);
    ok(/^HTTP\/1.1 101/.test(r.head) && r.msgs.some(is('welcome')), 'a socket with no Origin too');
    r.s.destroy();
    const codes = unknownCodes(100).filter(x => x !== R);
    const st = await Promise.all(codes.map(x => req('GET', '/api/rooms/' + x)));
    ok(st.every(x => x.status === 404), `${codes.length} lookups of unknown codes in a row: all 404, none refused`);
    const taken = await Promise.all(Array.from({ length: 25 }, () => req('POST', '/api/rooms', { body: { code: R } })));
    ok(taken.every(x => x.status === 409), '25 chosen codes that are taken: 409 each');
    const joins = [];
    for (const x of codes.slice(0, 30)) joins.push(client(x, 'gu1'));
    const errs = await Promise.all(joins.map(j => j.next(is('error'))));
    ok(errs.every(e => e?.code === 'room'), '30 sockets for unknown rooms: each told no such room');
    const list = (await req('GET', '/api/rooms')).json();
    ok(list.find(x => x.code === R)?.names.includes('Ann'), 'the open rooms listed with their people\'s names');
    ok(/hello a1 "Ann" ar here v1/.test(relay.out), 'the log names who said hello');
  });

  let PUBR;
  await step('--public: only the app\'s pages and the relay\'s own may connect (sockets, the API, CORS, the introduction server)', async () => {
    const P = PUBR = await start(['--public', '--proxy', '--static', REPO, '--ping', '0.2']);
    const get = (p, headers = {}, o = {}) => req(o.method || 'GET', p, { at: P.port, headers, ...o });
    let r = await get('/api/ping');
    ok(r.status === 200 && r.json().proto === 1 && r.json().unlisted === true && !r.headers['access-control-allow-origin'] && /Origin/.test(r.headers.vary || ''),
      'ping with no Origin (the health check, the relay\'s own page): answered, unlisted: true, Vary: Origin, no CORS needed');
    r = await get('/api/ping', { Origin: APP });
    ok(r.status === 200 && r.headers['access-control-allow-origin'] === APP && /Origin/.test(r.headers.vary), `the app's origin (${APP}): CORS for it alone (echoed)`);
    ok((await get('/api/ping', { Origin: 'https://unfriend.github.io' })).status === 403, 'a GitHub Pages address that is not the app\'s (unfriend.github.io: Pages sends it on to the app\'s own name): 403');
    for (const o of [EVIL, 'null', 'https://stories.lbi-netmed.com.evil.example', 'http://stories.lbi-netmed.com']) {
      r = await get('/api/ping', { Origin: o });
      ok(r.status === 403 && !r.headers['access-control-allow-origin'], `another origin is refused: ${o} (403, no CORS)`);
    }
    r = await get('/api/ping', { Origin: `http://127.0.0.1:${P.port}` });
    ok(r.status === 200 && r.headers['access-control-allow-origin'] === `http://127.0.0.1:${P.port}`, 'the relay\'s own origin (its Host)');
    ok((await get('/api/ping', { Origin: 'https://rooms.example.org', Host: 'rooms.example.org' })).status === 200 &&
      (await get('/api/ping', { Origin: 'https://rooms.example.org', 'X-Forwarded-Host': 'rooms.example.org' })).status === 200 &&
      (await get('/api/ping', { Origin: 'https://rooms.example.org' })).status === 403, 'the relay\'s own name behind its proxy (Host, or X-Forwarded-Host with --proxy); not another\'s');
    r = await get('/api/rooms', { Origin: APP, 'Access-Control-Request-Method': 'POST', 'Access-Control-Request-Headers': 'content-type' }, { method: 'OPTIONS' });
    ok(r.status === 204 && r.headers['access-control-allow-origin'] === APP && /X-Log-Token/.test(r.headers['access-control-allow-headers']), 'a preflight from the app: 204 for it');
    ok((await get('/api/rooms', { Origin: EVIL, 'Access-Control-Request-Method': 'POST' }, { method: 'OPTIONS' })).status === 403, 'a preflight from elsewhere: 403');
    ok((await get('/api/rooms', { Origin: EVIL }, { method: 'POST', body: { app: 'networks', version: 'v1' } })).status === 403, 'a room from another origin\'s page: 403');
    ok((await get('/api/rooms', { Origin: APP }, { method: 'POST', body: { app: 'networks', version: 'v1' } })).status === 201, 'from the app\'s: made');
    const f = await fetch(`http://127.0.0.1:${P.port}/api/ping`);
    ok(f.ok && (await f.json()).proto === 1, 'Node\'s fetch (no Origin) gets ping');
    const hc = /CMD (node -e .*)$/m.exec(fs.readFileSync(path.join(HERE, 'Dockerfile'), 'utf8'));
    let hcOk = false;
    try { execFileSync('sh', ['-c', hc[1].replace(/^node /, JSON.stringify(process.execPath) + ' ').replace('8787', String(P.port))], { stdio: 'ignore', timeout: 5000 }); hcOk = true; } catch { /* failed */ }
    ok(hc && hcOk, 'the Dockerfile\'s health check passes on a public relay');
    r = await get('/', { Origin: EVIL });
    ok(r.status === 200 && r.buf.equals(fs.readFileSync(path.join(REPO, 'index.html'))) && (await get('/packages/flock/main.js')).status === 200, 'the relay\'s own pages are served to anyone');
    // sockets
    const code = (await get('/api/rooms', { Origin: APP }, { method: 'POST', body: { app: 'networks', version: 'v1' } })).json().code;
    const a = wsAt(P, `/api/ws?room=${code}&id=o1`, { Origin: APP });
    ok((await first(a)).t === 'welcome', 'a socket from the app\'s page: welcome');
    const own = wsAt(P, `/api/ws?room=${code}&id=o2`, { Origin: `http://127.0.0.1:${P.port}` });
    ok((await first(own)).t === 'welcome', 'from the relay\'s own page: welcome');
    const e = wsAt(P, `/api/ws?room=${code}&id=o3`, { Origin: EVIL });
    const ef = await first(e);
    ok(!ef.t && (ef.failed || ef.closed?.code === 1006), 'from another origin: no socket');
    let w = await raw(`/api/ws?room=${code}&id=o4`, { at: P.port, headers: { Origin: EVIL } });
    await sleep(200);
    ok(/^HTTP\/1.1 403/.test(w.head), '... refused before the upgrade (403)');
    w = await raw(`/api/ws?room=${code}&id=o5`, { at: P.port });
    await sleep(200);
    ok(/^HTTP\/1.1 403/.test(w.head), 'a socket with no Origin (not a browser): 403');
    w = await raw(`/api/ws?room=${code}&id=o6`, { at: P.port, host: 'rooms.example.org', headers: { Origin: 'https://rooms.example.org' } });
    await sleep(200);
    ok(/^HTTP\/1.1 101/.test(w.head) && w.msgs.some(is('welcome')), 'from the relay\'s own name (Host): welcome');
    w.s.destroy();
    // the introduction server
    r = await get('/peerjs/peerjs/id', { Origin: APP });
    ok(r.status === 200 && /^[0-9a-f-]{36}$/.test(r.text) && r.headers['access-control-allow-origin'] === APP, 'an id for the app\'s page (CORS for it)');
    ok((await get('/peerjs/peerjs/id', { Origin: EVIL })).status === 403 && (await get('/peerjs/peerjs/id')).status === 200, 'not for another origin; with no Origin (the same origin) yes');
    const pa = wsAt(P, peerQuery('pubpeer1', 'tok1'), { Origin: APP });
    ok((await first(pa)).type === 'OPEN', 'a peer from the app\'s page: OPEN');
    w = await raw(peerQuery('pubpeer2', 'tok2'), { at: P.port, headers: { Origin: EVIL } });
    const w2 = await raw(peerQuery('pubpeer3', 'tok3'), { at: P.port });
    await sleep(200);
    ok(/^HTTP\/1.1 403/.test(w.head) && /^HTTP\/1.1 403/.test(w2.head), 'a peer from another origin, or with no Origin: 403');
    for (const c of [a, own, pa]) c.ws.close();
    await sleep(400);
    ok(/sockets refused: origin not allowed \(\d+\)/.test(P.out) && /requests refused: origin not allowed \(\d+\)/.test(P.out), 'refusals counted in the log, a line a tick');
    ok(P.out.includes(`Only pages from ${APP} and the relay's own`) && /No list of open rooms/.test(P.out) &&
      /Per address at most 30 lookups of unknown room codes a minute \(a burst of 60\), 10 new rooms a minute \(a burst of 20\), 64 open sockets/.test(P.out) &&
      /All rooms together hold at most 64 MB/.test(P.out) && !/No --proxy/.test(P.out), 'the start lines say what --public allows');
    const H = await start(['--public', '--static', REPO, '--host', '0.0.0.0', '--quiet']);
    for (const end = Date.now() + 2000; !/All rooms together/.test(H.out) && Date.now() < end;) await sleep(20);
    ok(/All rooms together/.test(H.out) && !/Desktops on the same network|For headsets|On this machine/.test(H.out) && /No --proxy: behind a reverse proxy/.test(H.out),
      'on every address: no addresses to open on a LAN (a container\'s are no one\'s), and a word that --proxy is missing');
    H.kill();
    const E = await start(['--quiet'], { RELAY_ARGS: ' --public  --proxy 1 --guesses 7 ' });
    for (const end = Date.now() + 2000; !/All rooms together/.test(E.out) && Date.now() < end;) await sleep(20);
    ok(/Per address at most 7 lookups/.test(E.out) && /Behind a reverse proxy/.test(E.out) && (await req('GET', '/api/ping', { at: E.port })).json().unlisted === true,
      'RELAY_ARGS (the environment, as Coolify sets it) adds options after the command\'s own');
    E.kill();
    for (const v of ['"--public --proxy 1 --guesses 7"', "'--public --proxy 1 --guesses 7'", '"--public" --proxy 1 \'--guesses\' 7']) {
      const Q = await start(['--quiet'], { RELAY_ARGS: v });
      for (const end = Date.now() + 2000; !/All rooms together/.test(Q.out) && Date.now() < end;) await sleep(20);
      ok(/Per address at most 7 lookups/.test(Q.out) && /Behind a reverse proxy/.test(Q.out) && !/usage:/.test(Q.out), `RELAY_ARGS with quote marks typed in (${v}): taken as without them`);
      Q.kill();
    }
    // --allow-no-origin, and --origin on its own
    const N = await start(['--public', '--allow-no-origin', '--quiet']);
    w = await raw('/api/ws?room=ABC&id=n1', { at: N.port });
    const we = await raw('/api/ws?room=ABC&id=n2', { at: N.port, headers: { Origin: EVIL } });
    await sleep(200);
    ok(/^HTTP\/1.1 101/.test(w.head) && w.msgs.some(is('error', m => m.code === 'room')) && /^HTTP\/1.1 403/.test(we.head), '--allow-no-origin: a socket with no Origin gets in; another origin still not');
    N.kill();
    const O = await start(['--origin', 'https://a.example,https://B.example/', '--origin', 'https://c.example:8443']);
    const oget = (p, o) => req('GET', p, { at: O.port, headers: o ? { Origin: o } : {} });
    const echoed = [];
    for (const o of ['https://a.example', 'https://b.example', 'https://c.example:8443']) echoed.push((await oget('/api/ping', o)).headers['access-control-allow-origin'] === o);
    ok(echoed.every(Boolean), '--origin (a list, repeated, any case, a slash at the end): each origin allowed');
    ok((await oget('/api/ping', APP)).status === 403 && (await oget('/api/ping', 'https://c.example')).status === 403, 'others refused (the app\'s too: not listed, not --public)');
    const ocode = (await req('POST', '/api/rooms', { at: O.port, body: { app: 'networks', version: 'v1' } })).json().code;
    const oc = wsAt(O, `/api/ws?room=${ocode}&id=ol1`, { Origin: 'https://a.example' });
    await first(oc);
    oc.send({ t: 'hello', name: 'Ola', version: 'v1' });
    await oc.next(is('members', m => m.members.some(x => x.name === 'Ola')));
    const ol = (await oget('/api/rooms')).json();
    ok(!(await oget('/api/ping')).json().unlisted && ol.find(x => x.code === ocode)?.names.includes('Ola'), '--origin alone: the room list and names as before');
    ok((await Promise.all(unknownCodes(70).map(x => oget('/api/rooms/' + x)))).every(x => x.status === 404), '--origin alone: no limit on lookups');
    ok(!/Per address|No list of open rooms/.test(O.out) && /Only pages from https:\/\/a\.example, https:\/\/b\.example, https:\/\/c\.example:8443/.test(O.out), 'its start line');
    oc.ws.close(); O.kill();
    for (const bad of ['notaurl', 'https://x.example/path', 'ftp://x.example', 'https://x.example/?q=1']) {
      const x = await exits(['--origin', bad]);
      ok(x.code === 1 && /--origin takes origins/.test(x.out), `--origin ${bad}: refused at the start`);
    }
  });

  await step('--public: no open-room list and no member\'s name in any answer or log line', async () => {
    const P = PUBR, HOME = '198.51.100.7';
    const get = (p, headers = {}) => req('GET', p, { at: P.port, headers: { Origin: APP, ...headers } });
    const code = (await req('POST', '/api/rooms', { at: P.port, headers: { Origin: APP, 'X-Forwarded-For': HOME }, body: { app: 'networks', version: 'v1' } })).json().code;
    const a = wsAt(P, `/api/ws?room=${code}&id=nm1`, { Origin: APP, 'X-Forwarded-For': HOME });
    await first(a);
    a.send({ t: 'hello', name: 'Annelie', color: '#ff8800', kind: 'ar', version: 'v1' });
    await a.next(is('members', m => m.members.some(x => x.name === 'Annelie')));
    a.send({ t: 'set', batch: [['st.s1', { story: 'flock', x: 0, z: 0, yaw: 0 }]], cid: 1 });
    await a.next(is('set'));
    const b = wsAt(P, `/api/ws?room=${code}&id=nm2`, { Origin: APP });
    const bw = await first(b);
    ok(bw.t === 'welcome' && bw.members.some(x => x.name === 'Annelie'), 'the room\'s own members still see each other\'s names (its people list)');
    const list = await get('/api/rooms');
    ok(list.status === 200 && Array.isArray(list.json()) && list.json().length === 0, 'GET /api/rooms: an empty list (the page shows none, without an error)');
    const one = await get('/api/rooms/' + code);
    const j = one.json();
    ok(one.status === 200 && j.members === 2 && j.version === 'v1' && j.keys['st.s1']?.v.story === 'flock' && !/Annelie|#ff8800/.test(one.text),
      'GET /api/rooms/<code>: the version and keys a page needs, people as a count, no names');
    const near = await get('/api/near', { 'X-Forwarded-For': HOME });
    const row = near.json().rooms.find(x => x.code === code);
    ok(row && Object.keys(row).sort().join() === 'code,members,stations,version' && row.members === 2 && row.stations === 1 && !/Annelie/.test(near.text),
      '/api/near: code, people, stations and version, no name');
    // a room's own label (key name) is no member's name: shown, cleaned, on its network
    a.send({ t: 'set', batch: [['name', { v: 'Lab Hall', by: 'nm1', at: 5 }]], cid: 9 });
    await a.next(is('set'));
    const named = (await get('/api/near', { 'X-Forwarded-For': HOME })).json().rooms.find(x => x.code === code);
    ok(named && Object.keys(named).sort().join() === 'code,members,stations,title,version' && named.title === 'Lab Hall' && !/Annelie/.test(JSON.stringify(named)),
      '/api/near: with a name the row gains title (and still no member\'s name)');
    a.ws.close(); b.ws.close();
    await sleep(300);
    ok(!/Annelie/.test(P.out) && /hello nm1 ar v1/.test(P.out), 'the log names nobody (hello: the member\'s id)');
  });

  await step('--public: lookups of unknown codes capped per address (with --proxy, IPv6 by its /64), a known code then refused too', async () => {
    const G = await start(['--public', '--proxy', '--guesses', '5', '--creates', '50', '--ping', '0.2']);
    const get = (p, xff, o = {}) => req(o.method || 'GET', p, { at: G.port, headers: { Origin: APP, 'X-Forwarded-For': xff }, ...o });
    const K = (await get('/api/rooms', '192.0.2.1', { method: 'POST', body: { app: 'networks', version: 'v1' } })).json().code;
    const codes = unknownCodes(40).filter(x => x !== K);
    let s = [];
    for (const x of codes.slice(0, 10)) s.push((await get('/api/rooms/' + x, '198.51.100.1')).status);
    ok(s.every(x => x === 404), '10 unknown codes (a burst of twice --guesses 5): 404 each');
    let r = await get('/api/rooms/' + codes[10], '198.51.100.1');
    ok(r.status === 429 && +r.headers['retry-after'] >= 1 && +r.headers['retry-after'] <= 12 && /wait a minute/.test(r.json().error), 'the 11th: 429, Retry-After');
    ok((await get('/api/rooms/' + K, '198.51.100.1')).status === 429, 'then a known code too (or the answers would say which exist)');
    ok((await get('/api/rooms', '198.51.100.1', { method: 'POST', body: { code: K } })).status === 429 &&
      (await get('/api/rooms', '198.51.100.1', { method: 'POST', body: { code: codes[12] } })).status === 429, 'and a chosen code to make a room: 429 (taken or free)');
    let c = wsAt(G, `/api/ws?room=${K}&id=gx1`, { Origin: APP, 'X-Forwarded-For': '198.51.100.1' });
    let m = await first(c);
    ok(m.t === 'error' && m.code === 'limit' && (await c.closedIn(2000))?.code === 4429, 'and a socket for the known room: error limit, closed 4429');
    ok((await get('/api/rooms/' + K, '198.51.100.2')).status === 200 && (await get('/api/rooms/' + codes[11], '198.51.100.2')).status === 404, 'another address is not held up');
    ok((await get('/api/rooms/' + K, '198.51.100.1, 198.51.100.2')).status === 200, '--proxy: the address the proxy put last counts (a made-up one before it does not)');
    // sockets for unknown rooms are lookups too
    s = [];
    for (const x of codes.slice(0, 10)) { const u = wsAt(G, `/api/ws?room=${x}&id=gy1`, { Origin: APP, 'X-Forwarded-For': '198.51.100.3' }); s.push((await first(u)).code); }
    ok(s.every(x => x === 'room'), '10 sockets for unknown rooms: no room each');
    c = wsAt(G, `/api/ws?room=${codes[10]}&id=gy1`, { Origin: APP, 'X-Forwarded-For': '198.51.100.3' });
    ok((await first(c)).code === 'limit', 'the 11th: limit');
    // a chosen code that is taken (409) counts too
    s = [];
    for (let i = 0; i < 5; i++) s.push((await get('/api/rooms', '198.51.100.4', { method: 'POST', body: { code: K } })).status);
    for (const x of codes.slice(0, 5)) s.push((await get('/api/rooms/' + x, '198.51.100.4')).status);
    ok(s.join() === '409,409,409,409,409,404,404,404,404,404' && (await get('/api/rooms/' + codes[5], '198.51.100.4')).status === 429, 'taken (409) and unknown (404) from one budget');
    // a member coming back is let in past the limit; a new id is not
    const mem = wsAt(G, `/api/ws?room=${K}&id=mem1`, { Origin: APP, 'X-Forwarded-For': '198.51.100.5' });
    ok((await first(mem)).t === 'welcome', 'a member joins');
    for (const x of codes.slice(0, 10)) await get('/api/rooms/' + x, '198.51.100.5');
    const back = wsAt(G, `/api/ws?room=${K}&id=mem1`, { Origin: APP, 'X-Forwarded-For': '198.51.100.5' });
    const fresh = wsAt(G, `/api/ws?room=${K}&id=mem2`, { Origin: APP, 'X-Forwarded-For': '198.51.100.5' });
    ok((await first(back)).t === 'welcome' && (await first(fresh)).code === 'limit', 'past the limit: the member again (its id in the room) welcome; a new id not');
    // IPv6: one budget per /64
    for (const x of codes.slice(0, 10)) await get('/api/rooms/' + x, '2001:db8:1:2::5');
    ok((await get('/api/rooms/' + codes[10], '2001:db8:1:2::9')).status === 429 && (await get('/api/rooms/' + codes[10], '2001:db8:1:3::5')).status === 404,
      'IPv6: an address in the same /64 shares the budget, one in another /64 does not');
    back.ws.close(); mem.ws.close();
    await sleep(400);
    ok(/requests refused: too many unknown room codes from one address \(\d+\)/.test(G.out) && /sockets refused: too many unknown room codes from one address \(\d+\)/.test(G.out),
      'the refusals counted in the log');
    ok(!/198\.51\.100|2001:db8/.test(G.out), 'no address in the log');
    G.kill();
    // without --proxy the header is ignored: every client of this test is one address (this machine)
    const N = await start(['--public', '--guesses', '2', '--quiet']);
    const nget = (x, xff) => req('GET', '/api/rooms/' + x, { at: N.port, headers: { 'X-Forwarded-For': xff } });
    s = [];
    for (const x of codes.slice(0, 4)) s.push((await nget(x, '198.51.100.' + (10 + s.length))).status);
    ok(s.every(x => x === 404) && (await nget(codes[4], '198.51.100.99')).status === 429, 'without --proxy, X-Forwarded-For is ignored: one budget for the socket\'s address');
    N.kill();
  });

  await step('--public: open sockets and new rooms capped per address', async () => {
    const S = await start(['--public', '--proxy', '--sockets', '4', '--creates', '3', '--quiet']);
    const post = (xff, body = { app: 'networks', version: 'v1' }) => req('POST', '/api/rooms', { at: S.port, headers: { Origin: APP, 'X-Forwarded-For': xff }, body });
    const made = [];
    for (let i = 0; i < 6; i++) made.push((await post('198.51.100.21')).status);
    const over = await post('198.51.100.21');
    ok(made.every(x => x === 201) && over.status === 429 && +over.headers['retry-after'] >= 1 && /new rooms/.test(over.json().error), '--creates 3: 6 new rooms (a burst of twice that), then 429');
    ok((await post('198.51.100.21', { code: 'ZQZ' })).status === 429, 'a chosen code too');
    const K = (await post('198.51.100.22')).json().code;
    ok(/^[A-Z]{3}$/.test(K || ''), 'another address makes one');
    const sock = (id, xff) => wsAt(S, `/api/ws?room=${K}&id=${id}`, { Origin: APP, 'X-Forwarded-For': xff });
    const mine = [];
    for (let i = 0; i < 4; i++) { mine.push(sock('sk' + i, '198.51.100.23')); }
    const firsts = await Promise.all(mine.map(first));
    ok(firsts.every(x => x.t === 'welcome'), '--sockets 4: four sockets from one address');
    const fifth = sock('sk4', '198.51.100.23');
    const f5 = await first(fifth);
    ok(f5.t === 'error' && f5.code === 'busy' && (await fifth.closedIn(2000))?.code === 4429, 'the fifth: error busy, closed 4429');
    const p5 = wsAt(S, peerQuery('skpeer', 'tok'), { Origin: APP, 'X-Forwarded-For': '198.51.100.23' });
    const pf = await first(p5);
    ok(pf.type === 'ERROR' && /too many connections/.test(pf.payload?.msg) && (await p5.closedIn(2000))?.code === 4429, 'an introduction server socket counts too (ERROR, 4429)');
    ok((await first(sock('sk5', '198.51.100.24'))).t === 'welcome', 'another address is not held up');
    mine[0].ws.close(); await mine[0].done; await sleep(200);
    ok((await first(sock('sk6', '198.51.100.23'))).t === 'welcome', 'one closed: room for another');
    S.kill();
  });

  await step('--public: logs only with the relay\'s token (X-Log-Token), never written in the log', async () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'relay-publog-'));
    let x = await exits(['--public', '--logs', dir]);
    ok(x.code === 1 && /--public with --logs needs a token/.test(x.out), '--public --logs without a token: refused at the start');
    x = await exits(['--public', '--logs', dir, '--log-token', 'short']);
    ok(x.code === 1 && /at least 16 characters/.test(x.out), 'a token under 16 characters: refused');
    const TOKEN = crypto.randomBytes(12).toString('hex');   // (made here: no token is ever kept in the repository)
    const L = await start(['--public', '--logs', dir], { RELAY_LOG_TOKEN: TOKEN });
    const send = (headers, body = { room: 'ABC', id: 'lg' + crypto.randomBytes(3).toString('hex'), name: 'Ada', kind: 'ar', entries: [{ t: 1 }] }) => req('POST', '/api/log', { at: L.port, headers, body });
    let r = await send({});
    ok(r.status === 404 && /without the relay's log token/.test(r.json().error), 'no token (as a page sends it): 404, so the page stops sending');
    ok((await send({ 'X-Log-Token': 'x'.repeat(24) })).status === 403 && (await send({ 'X-Log-Token': TOKEN + 'x' })).status === 403, 'a wrong token: 403');
    r = await send({ 'X-Log-Token': TOKEN, Origin: APP });
    ok(r.status === 200 && r.json().lines === 1 && r.headers['access-control-allow-origin'] === APP && fs.readdirSync(dir).length === 1, 'the token from the environment (RELAY_LOG_TOKEN): kept');
    ok((await send({ 'X-Log-Token': TOKEN, Origin: EVIL })).status === 403, 'from another origin, even with the token: 403');
    ok(!L.out.includes(TOKEN) && /Logs need the relay's log token/.test(L.out), 'the start line says a token is needed, never the token');
    ok(/log started \(ABC, lg[0-9a-f]{4}\)/.test(L.out) && !/Ada/.test(L.out), 'a log file started: said without the name');
    L.kill();
    const T2 = crypto.randomBytes(12).toString('hex');
    const L2 = await start(['--public', '--logs', dir, '--log-token', T2, '--quiet']);
    ok((await req('POST', '/api/log', { at: L2.port, headers: { 'X-Log-Token': T2 }, body: { room: 'ABD', id: 'lg2', entries: [{ t: 1 }] } })).status === 200, '--log-token on the command line works too');
    L2.kill();
    ok((await req('POST', '/api/log', { at: PUBR.port, headers: { 'X-Log-Token': TOKEN }, body: { room: 'ABC', id: 'lg3', entries: [] } })).status === 404, '--public without --logs: logs are off');
    fs.rmSync(dir, { recursive: true, force: true });
  });

  await step('--public: a log with the relay\'s password is kept in place of the log token (v145)', async () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'relay-pwlog-'));
    const PASS = crypto.randomBytes(12).toString('hex');   // (made here: no password is ever kept in the repository)
    const L = await start(['--public', '--logs', dir, '--token', PASS]);   // (no log token: starts, since the password guards it)
    const send = headers => req('POST', '/api/log', { at: L.port, headers, body: { room: 'ABC', id: 'pw' + crypto.randomBytes(3).toString('hex'), name: 'Ada', kind: 'vr', entries: [{ t: 1, ev: 'frame times' }] } });
    let r = await send({ Authorization: 'Bearer ' + PASS, Origin: APP });
    ok(r.status === 200 && r.json().lines === 1 && fs.readdirSync(dir).length === 1, 'the password (Authorization: Bearer) on a --public relay: kept');
    r = await send({});
    ok((r.status === 401 || r.status === 404) && fs.readdirSync(dir).length === 1, 'no password: not kept (' + r.status + ')');
    ok((await send({ Authorization: 'Bearer ' + PASS + 'x' })).status === 401 && fs.readdirSync(dir).length === 1, 'a wrong password: 401, not kept');
    ok(!L.out.includes(PASS), 'the password is in no log line');
    L.kill();
    const LT = crypto.randomBytes(12).toString('hex');
    const L2 = await start(['--public', '--logs', dir, '--token', PASS, '--log-token', LT, '--quiet']);
    ok((await req('POST', '/api/log', { at: L2.port, headers: { Authorization: 'Bearer ' + PASS }, body: { room: 'ABD', id: 'pw2', entries: [{ t: 1 }] } })).status === 200, 'with a log token set too, the password alone is enough');
    ok((await req('POST', '/api/log', { at: L2.port, headers: { Authorization: 'Bearer ' + PASS, 'X-Log-Token': 'x'.repeat(24) }, body: { room: 'ABD', id: 'pw3', entries: [{ t: 1 }] } })).status === 200, 'a wrong log token beside the right password: still kept');
    L2.kill();
    fs.rmSync(dir, { recursive: true, force: true });
  });

  // ---- a shared password (COLLAB_TOKEN or --token; asdf10k-collab-backend's scheme): off unless given
  await step('a password: off by default (nothing changes), /api/health open on every relay', async () => {
    const h = await req('GET', '/api/health');
    ok(h.status === 200 && Object.keys(h.json()).sort().join() === 'ok,protocol,rooms' && h.json().ok === true && h.json().protocol === 1 && Number.isInteger(h.json().rooms),
      'GET /api/health: { ok, protocol, rooms } and nothing more');
    ok((await req('GET', '/api/ping')).status === 200 && (await req('GET', '/peerjs/peerjs/id')).status === 200 && !/password/i.test(relay.out),
      'without a password: ping and the introduction server open, the start lines say nothing of one');
    const c = client(R, 'nopass');
    ok((await c.next(is('welcome')))?.you === 'nopass', 'a socket without ?token= is welcome');
    c.ws.close();
  });

  await step('a password (COLLAB_TOKEN): everything but /api/health and the app\'s files needs it; 401, 4401; 20 failures, then 429, 4429', async () => {
    const PASS = 'networks' + crypto.randomBytes(5).toString('hex');   // (made here: no password is ever kept in the repository)
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'relay-pass-'));
    const T = await start(['--static', REPO, '--watch', '--logs', dir, '--proxy', '--ping', '0.2'], { COLLAB_TOKEN: PASS });
    let ipN = 0;
    const ip = () => '203.0.113.' + (++ipN);   // (a fresh address for each part: failures are counted per address)
    const get = (p, o = {}) => req(o.method || 'GET', p, { at: T.port, headers: { 'X-Forwarded-For': o.ip || ip(), ...(o.headers || {}) }, body: o.body });
    const bearer = (t = PASS) => ({ Authorization: 'Bearer ' + t });
    const no = r => r.status === 401 && r.text === '{"error":"missing or wrong token"}';
    await sleep(300);   // (the start lines after the first)
    ok(/A password is needed/.test(T.out) && !T.out.includes(PASS), 'the start line says a password is needed, never the password');
    const h = await get('/api/health');
    ok(h.status === 200 && Object.keys(h.json()).sort().join() === 'ok,protocol,rooms', '/api/health open, saying nothing more');
    const code = (await get('/api/rooms', { method: 'POST', headers: bearer(), body: { app: 'networks', version: 'v1' } })).json().code;
    ok(/^[A-Z]{3}$/.test(code || ''), 'POST /api/rooms with Authorization: Bearer: a room');
    const asks = [['GET', '/api/ping'], ['GET', '/api/near'], ['GET', '/api/rooms'], ['GET', '/api/rooms/' + code], ['POST', '/api/rooms', { app: 'networks' }],
      ['POST', '/api/log', { room: code, id: 'pw1', entries: [{ t: 1 }] }], ['GET', '/api/watch'], ['GET', '/api/nothing'], ['GET', '/peerjs'], ['GET', '/peerjs/peerjs/id']];
    let s = [];
    for (const [m, p, b] of asks) s.push(no(await get(p, { method: m, body: b })));
    ok(s.every(Boolean), 'without it: 401 {"error":"missing or wrong token"} for ping, near, rooms, a room, a new room, log, watch, an unknown path, /peerjs and its ids');
    s = [];
    for (const [m, p, b] of asks.slice(0, 6)) s.push(no(await get(p, { method: m, body: b, headers: bearer(PASS + 'x') })) && no(await get(p + '?token=' + PASS.slice(1), { method: m, body: b })));
    ok(s.every(Boolean), 'a wrong one (Bearer or ?token=, one letter more or less): 401');
    ok(no(await get('/api/ping', { headers: { Authorization: 'Basic ' + PASS } })) && no(await get('/api/ping', { headers: bearer(PASS.toUpperCase()) })), 'not as Basic, and case counts');
    const p1 = await get('/api/ping', { headers: bearer() }), p2 = await get('/api/ping?token=' + PASS);
    ok(p1.status === 200 && p1.json().proto === 1 && p2.status === 200, 'Authorization: Bearer and ?token= both work');
    ok((await get('/api/rooms/' + code, { headers: bearer() })).json().code === code && (await get('/api/near?token=' + PASS)).status === 200, 'a room and near with it');
    ok(no(await get('/api/rooms/' + code + '/reload', { method: 'POST', body: { n: 'pw1' } })), 'the reload order (v136) without it: 401');
    const ro = await get('/api/rooms/' + code + '/reload', { method: 'POST', body: { n: 'pw1' }, headers: bearer() });
    ok(ro.status === 200 && ro.json().ok === true, 'the reload order with it: 200');
    const pre = await get('/api/ping', { method: 'OPTIONS', headers: { Origin: 'https://x.example', 'Access-Control-Request-Method': 'GET', 'Access-Control-Request-Headers': 'authorization' } });
    ok(pre.status === 204 && /Authorization/.test(pre.headers['access-control-allow-headers']), 'a preflight needs no password and allows the Authorization header');
    s = [];
    for (const f of ['/', '/index.html', '/shared.js', '/stories/list.js', '/s/1/', '/p2p/', '/room-test/']) s.push((await get(f)).status);
    ok(s.every(x => x === 200), 'the app\'s files stay open: ' + s.join(' '));
    // the room's socket: refused before anything of the room is sent
    for (const [q, what] of [['', 'without ?token='], ['&token=' + PASS + 'x', 'with a wrong one']]) {
      const c = wsAt(T, `/api/ws?room=${code}&id=pw2${q}`, { 'X-Forwarded-For': ip() });
      const m = await first(c), cl = await c.closedIn(2000);
      ok(m.t === 'error' && m.code === 'token' && m.text === 'missing or wrong token' && cl?.code === 4401 && !c.q.length, `a socket ${what}: error token, closed 4401, nothing else`);
    }
    const a = wsAt(T, `/api/ws?room=${code}&id=pw3&token=${encodeURIComponent(PASS)}`, { 'X-Forwarded-For': ip() });
    const aw = await first(a);
    ok(aw.t === 'welcome' && aw.you === 'pw3', 'with ?token=: welcome');
    a.send({ t: 'hello', name: 'Pat', kind: 'ar', version: 'v1' });
    await a.next(is('members'));
    // the introduction server: PeerJS's key is the password; its default key refused
    const pp = wsAt(T, peerQuery('pwpeer', 'tok1'), { 'X-Forwarded-For': ip() });
    const pm = await first(pp);
    ok(pm.type === 'INVALID-KEY' && (await pp.closedIn(2000))?.code === 4401, '/peerjs with PeerJS\'s default key: INVALID-KEY, closed 4401');
    const pk = wsAt(T, peerQuery('pwpeer', 'tok1', encodeURIComponent(PASS)), { 'X-Forwarded-For': ip() });
    ok((await first(pk)).type === 'OPEN', 'with the password as its key: OPEN');
    const idr = await get('/peerjs/' + PASS + '/id');
    ok(idr.status === 200 && /^[0-9a-f-]{36}$/.test(idr.text) && (await get('/peerjs', { headers: bearer() })).json().key === undefined, 'an id over HTTP with the key in its path; the info never names a key');
    pk.ws.close();
    // the dev watch stream
    const watch = await new Promise(r => {
      const q = http.get({ host: '127.0.0.1', port: T.port, path: '/api/watch?token=' + PASS, headers: { 'X-Forwarded-For': ip() } }, res => {
        let text = '';
        res.on('data', d => { text += d; if (/event: hello/.test(text)) { r({ status: res.statusCode, type: res.headers['content-type'], text }); q.destroy(); } });
      });
      q.on('error', () => {});
      setTimeout(() => { r({}); q.destroy(); }, 3000);
    });
    ok(watch.status === 200 && /event-stream/.test(watch.type), '/api/watch with ?token=: the stream');
    // logs: written with the password, and nowhere in a file
    const hc = /CMD (node -e .*)$/m.exec(fs.readFileSync(path.join(HERE, 'Dockerfile'), 'utf8'));
    let hcOk = false;
    try { execFileSync('sh', ['-c', hc[1].replace(/^node /, JSON.stringify(process.execPath) + ' ').replace('8787', String(T.port))], { stdio: 'ignore', timeout: 5000 }); hcOk = true; } catch { /* failed */ }
    ok(hc && /api\/health/.test(hc[1]) && hcOk, 'the Dockerfile\'s health check (/api/health) passes on a relay with a password');
    const lg = await get('/api/log', { method: 'POST', headers: bearer(), body: { room: code, id: 'pw4', name: 'Pat', kind: 'ar', entries: [{ ev: 'x' }] } });
    ok(lg.status === 200, 'POST /api/log with it: kept');
    // failures: 20 a minute from one address, then 429 / 4429 for anything from it, the password too
    const X = ip();
    s = [];
    for (let i = 0; i < 20; i++) s.push((await get('/api/ping', { ip: X, headers: bearer('wrong' + i) })).status);
    const held = await get('/api/ping', { ip: X, headers: bearer() });
    ok(s.every(x => x === 401) && held.status === 429 && /wait a minute/.test(held.json().error) && +held.headers['retry-after'] > 0, '20 wrong ones from one address: 401 each, then 429 even with the right one');
    const Z = ip();
    s = [];
    for (let i = 0; i < 25; i++) s.push((await get('/api/ping', { ip: Z })).status);
    ok(s.every(x => x === 401) && (await get('/api/ping', { ip: Z, headers: bearer() })).status === 200, 'none at all is not counted (pages ask before they know it): 25 times 401, then the right one works');
    const hs = wsAt(T, `/api/ws?room=${code}&id=pw5&token=${PASS}`, { 'X-Forwarded-For': X });
    const hm = await first(hs);
    ok(hm.t === 'error' && hm.code === 'limit' && (await hs.closedIn(2000))?.code === 4429, 'and its socket: error limit, closed 4429');
    const hp = wsAt(T, peerQuery('pwpeer2', 'tok2', PASS), { 'X-Forwarded-For': X });
    ok((await first(hp)).type === 'ERROR' && (await hp.closedIn(2000))?.code === 4429, 'and the introduction server: ERROR, 4429');
    ok((await get('/api/ping', { headers: bearer() })).status === 200 && (await get('/api/health', { ip: X })).status === 200 && (await get('/index.html', { ip: X })).status === 200,
      'another address is not held back; /api/health and the app\'s files stay open for this one');
    // unknown room codes asked with the right password do not count (after a relay restart every kept room is unknown, and
    // the devices behind an event's router share one address): 15 lookups and 15 sockets, then a known room still answers
    const Y = ip();
    s = [];
    for (const x of unknownCodes(15)) s.push((await get('/api/rooms/' + x, { ip: Y, headers: bearer() })).status);
    for (const x of unknownCodes(30).slice(15)) { const u = wsAt(T, `/api/ws?room=${x}&id=pw6&token=${PASS}`, { 'X-Forwarded-For': Y }); s.push((await first(u)).code); }
    ok(s.slice(0, 15).every(x => x === 404) && s.slice(15).every(x => x === 'room') && (await get('/api/rooms/' + code, { ip: Y, headers: bearer() })).status === 200,
      'unknown room codes asked with the password (15 lookups, 15 sockets) are not counted: a known room still answers');
    // PeerJS's default key (a page with no password yet sends it) is refused but not counted, as none at all
    const K = ip();
    s = [];
    for (let i = 0; i < 25; i++) { const u = wsAt(T, peerQuery('pwdef' + i, 'tokd' + i, 'peerjs'), { 'X-Forwarded-For': K }); s.push((await u.closedIn(2000))?.code); }
    ok(s.every(x => x === 4401) && (await get('/api/ping', { ip: K, headers: bearer() })).status === 200, "PeerJS's default key is not counted: 25 times 4401, then the right password works");
    a.ws.close();
    await sleep(400);
    const files = fs.readdirSync(dir).map(f => fs.readFileSync(path.join(dir, f), 'utf8')).join('\n');
    ok(files.length > 0 && !files.includes(PASS) && !T.out.includes(PASS), 'the password is in no log line and no log file');
    ok(/requests refused: missing or wrong token \(\d+\)/.test(T.out) && /sockets refused: missing or wrong token \(\d+\)/.test(T.out) && /too many failed attempts from one address/.test(T.out),
      'the refusals counted in the log');
    T.kill();
    fs.rmSync(dir, { recursive: true, force: true });
  });

  await step('a password with --token (and in RELAY_ARGS); COLLAB_PORT and COLLAB_HOST', async () => {
    const PASS = 'flag' + crypto.randomBytes(4).toString('hex');
    const F = await start(['--token', PASS, '--quiet']);
    ok((await req('GET', '/api/ping', { at: F.port })).status === 401 && (await req('GET', '/api/ping', { at: F.port, headers: { Authorization: 'Bearer ' + PASS } })).status === 200, '--token <t>');
    F.kill();
    const G = await start(['--quiet'], { RELAY_ARGS: '--token ' + PASS });
    ok((await req('GET', '/api/ping', { at: G.port })).status === 401 && (await req('GET', '/api/ping?token=' + PASS, { at: G.port })).status === 200, 'RELAY_ARGS="--token <t>"');
    G.kill();
    // a free port, then a relay told it by the environment alone
    const free = await new Promise(r => { const s = net.createServer().listen(0, '127.0.0.1', () => { const p = s.address().port; s.close(() => r(p)); }); });
    const E = spawn(process.execPath, [path.join(HERE, 'server.mjs')], { stdio: ['ignore', 'pipe', 'inherit'], env: { ...process.env, RELAY_ARGS: '', COLLAB_PORT: String(free), COLLAB_HOST: '127.0.0.1', COLLAB_TOKEN: '' } });
    procs.push(E);
    let out = '';
    const line = await new Promise(r => { E.stdout.on('data', d => { out += d; if (/listening on/.test(out)) r(out); }); setTimeout(() => r(out), 4000); });
    ok(line.includes(`http://127.0.0.1:${free}`) && (await req('GET', '/api/health', { at: free })).status === 200, 'COLLAB_PORT and COLLAB_HOST');
    E.kill();
  });

  await step('--store: every room together holds at most so many MB', async () => {
    const T = await start(['--store', '1', '--quiet']);
    const mk = async () => (await req('POST', '/api/rooms', { at: T.port, body: { app: 'networks', version: 'v1' } })).json().code;
    const [r1, r2] = [await mk(), await mk()];
    const a = wsAt(T, `/api/ws?room=${r1}&id=sa`), b = wsAt(T, `/api/ws?room=${r2}&id=sb`);
    await first(a); await first(b);
    const write = async (c, batch, cid) => { c.send({ t: 'set', batch, cid }); return Promise.race([c.next(is('set', m => m.cid === cid)), c.next(is('error', m => m.cid === cid))]); };
    const big = 'x'.repeat(MAX_VALUE - 2);
    let s;
    for (let i = 0; i < 3; i++) s = await write(a, [['pose.' + i, big]], 'w' + i);
    ok(s?.t === 'set', 'three values of 256 KB in one room');
    s = await write(b, [['pose.x', big]], 'wb');
    ok(s?.t === 'error' && /the relay is full/.test(s.text), 'a fourth in another room: the relay is full (1 MB)');
    s = await write(a, [['pose.0', null]], 'del');
    ok(s?.t === 'set' && (await write(b, [['pose.x', big]], 'wb2'))?.t === 'set', 'one deleted: room for it');
    ok((await write(a, [['pose.1', 'small']], 'shrink'))?.t === 'set', 'a value made smaller is never refused');
    a.ws.close(); b.ws.close(); T.kill();
  });

  // ---- the studio's scenes (--scenes; tools/studio/SPEC.md, "Where scenes come from")
  // a folder of scenes in the OS's temporary folder: every kind of file, the files a listing leaves out, links in and out
  const SC = fs.mkdtempSync(path.join(os.tmpdir(), 'relay-scenes-')), S = path.join(SC, 'scenes'), OUT = path.join(SC, 'outside');
  const put = (rel, data) => { const f = path.join(S, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, data); return f; };
  const bytes = n => crypto.randomBytes(n);
  const TONE = bytes(2000), GLB = Buffer.concat([Buffer.from('glTF'), bytes(96)]);
  const ALPHA = { studio: 1, scene: 'alpha', objects: [{ id: 'k3f9qa', name: 'Box', file: 'model.glb', p: [0, 0, 0], q: [0, 0, 0, 1], s: 1 }], cubes: [], sounds: [] };
  put('alpha/model.glb', GLB); put('alpha/Model2.GLTF', '{"asset":{"version":"2.0"}}'); put('alpha/rig.FBX', bytes(300));
  put('alpha/tex/wall.PNG', bytes(40)); put('alpha/tex/photo.jpeg', bytes(50)); put('alpha/sounds/tone.wav', TONE); put('alpha/sounds/birds.MP3', bytes(70));
  put('alpha/data.bin', bytes(16)); put('alpha/notes.txt', 'notes'); put('alpha/deep/a/b/c/ok.glb', bytes(10)); put('alpha/deep/a/b/c/d/too-deep.glb', bytes(10));
  put('alpha/layout.json', JSON.stringify(ALPHA)); put('alpha/files.json', '{"stale":true}'); put('alpha/.hidden', 'x'); put('alpha/.history/layout-old.json', '{}');
  put('alpha/x.tmp', 'x'); put('alpha/y~', 'x'); put('alpha/z.part', 'x');
  put('beta/a.ogg', bytes(30)); put('with space/x.webm', bytes(20)); put('bad!/x.glb', 'x'); put('-dash/x.glb', 'x'); put('watch/x.glb', 'x'); put('.git/x', 'x'); put('readme.txt', 'x');
  fs.mkdirSync(OUT, { recursive: true });
  fs.writeFileSync(path.join(OUT, 'secret.glb'), 'secret'); fs.writeFileSync(path.join(OUT, 'secret.txt'), 'secret');
  fs.symlinkSync(path.join(S, 'alpha/sounds/tone.wav'), path.join(S, 'alpha/link.wav'));   // a link inside: followed
  fs.symlinkSync(path.join(OUT, 'secret.glb'), path.join(S, 'alpha/escape.glb'));        // links out: never
  fs.symlinkSync(OUT, path.join(S, 'alpha/escdir'));
  const ALPHA_FILES = [['Model2.GLTF', 'model'], ['data.bin', 'data'], ['deep/a/b/c/ok.glb', 'model'], ['link.wav', 'audio'], ['model.glb', 'model'], ['notes.txt', 'other'],
    ['rig.FBX', 'model'], ['sounds/birds.MP3', 'audio'], ['sounds/tone.wav', 'audio'], ['tex/photo.jpeg', 'image'], ['tex/wall.PNG', 'image']];
  const SCN = await start(['--scenes', S]);
  const sget = (p, o = {}) => req(o.method || 'GET', p, { at: SCN.port, headers: o.headers || {}, body: o.body });
  const mtime = rel => Math.floor(fs.statSync(path.join(S, rel)).mtimeMs);
  // a Server-Sent Events stream, its events kept in order
  function sse(at, p, headers = {}) {
    const c = { events: [], status: 0 };
    c.ready = new Promise(resolve => {
      c.req = http.get({ host: '127.0.0.1', port: at, path: p, headers }, res => {
        c.status = res.statusCode; c.headers = res.headers;
        let buf = '';
        res.on('data', d => {
          buf += d;
          for (let i; (i = buf.indexOf('\n\n')) >= 0;) {
            const block = buf.slice(0, i), ev = /^event: (.*)$/m.exec(block), data = /^data: (.*)$/m.exec(block);
            buf = buf.slice(i + 2);
            if (ev && data) c.events.push({ event: ev[1], data: JSON.parse(data[1]), at: Date.now() });
          }
        });
        resolve(c);
      });
      c.req.on('error', () => resolve(c));
    });
    c.next = async (pred, ms = 6000) => {
      for (const end = Date.now() + ms; ;) {
        const i = c.events.findIndex(pred);
        if (i >= 0) return c.events.splice(i, 1)[0];
        if (Date.now() > end) return null;
        await sleep(25);
      }
    };
    c.close = () => c.req.destroy();
    return c;
  }
  const ev = (event, more = () => true) => e => e.event === event && more(e.data);

  await step('scenes (--scenes): /api/ping says so, the list and one scene by the listing rules; none on a relay without it', async () => {
    ok((await sget('/api/ping')).json().scenes === true && (await req('GET', '/api/ping')).json().scenes === undefined, '/api/ping: scenes: true only with --scenes');
    const none = await req('GET', '/api/scenes');
    ok(none.status === 404 && /--scenes/.test(none.json().error) && (await req('GET', '/scenes/alpha/model.glb')).status === 404, 'a relay without --scenes: no /api/scenes, no /scenes/');
    const l = await sget('/api/scenes');
    const list = l.json();
    ok(l.status === 200 && list.save === true && list.scenes.map(s => s.name).join('|') === 'alpha|beta|with space', 'GET /api/scenes: alpha, beta and "with space" (bad!, -dash, watch, .git and a file at the top left out): ' + list.scenes.map(s => s.name).join('|'));
    const a = list.scenes[0], b = list.scenes[1];
    ok(Object.keys(a).sort().join() === 'at,bytes,files,layout,name' && a.files === ALPHA_FILES.length && a.layout === true && b.layout === false && b.files === 1 && b.bytes === 30,
      'each { name, files, bytes, at, layout }');
    const sizes = ALPHA_FILES.map(([p]) => fs.statSync(path.join(S, 'alpha', p)).size);
    ok(a.bytes === sizes.reduce((x, y) => x + y, 0) && a.at === Math.max(...ALPHA_FILES.map(([p]) => mtime('alpha/' + p))), 'bytes the files\' size, at the newest file\'s time');
    ok((SCN.out.match(/left out the folder "bad!"/g) || []).length === 1 && /left out the folder "-dash"/.test(SCN.out) && /left out the folder "watch" \(watch is the change stream/.test(SCN.out),
      'a folder whose name cannot be a scene\'s is said in the log, once (listed twice now)');
    const o = await sget('/api/scenes/alpha'), one = o.json();
    ok(o.status === 200 && Object.keys(one).sort().join() === 'files,layout,layoutAt,name,save' && one.name === 'alpha' && one.save === true, 'GET /api/scenes/alpha: { name, files, layout, layoutAt, save }');
    ok(JSON.stringify(one.files.map(f => [f.path, f.kind])) === JSON.stringify(ALPHA_FILES), 'its files sorted by path with their kinds (not layout.json, files.json, dot files, .history/, temporary files, too deep or links out): ' + one.files.map(f => f.path).join(' '));
    ok(one.files.every(f => Object.keys(f).sort().join() === 'at,bytes,kind,path' && f.bytes === fs.statSync(path.join(S, 'alpha', f.path)).size && f.at === mtime('alpha/' + f.path)), 'each file { path, bytes, at, kind }');
    ok(JSON.stringify(one.layout) === JSON.stringify(ALPHA) && one.layoutAt === mtime('alpha/layout.json'), 'its layout parsed, layoutAt its time');
    const bt = (await sget('/api/scenes/beta')).json();
    ok(bt.layout === null && bt.layoutAt === null && bt.files.length === 1 && bt.files[0].kind === 'audio', 'a scene without layout.json: layout and layoutAt null');
    ok((await sget('/api/scenes/with%20space')).json().files?.[0]?.kind === 'audio', 'a name with a space, escaped');
    const s = [];
    for (const p of ['/api/scenes/nope', '/api/scenes/bad!', '/api/scenes/%2e%2e', '/api/scenes/alpha%2Fsounds', '/api/scenes/%E0%A4%A', '/api/scenes/alpha/x']) s.push((await sget(p)).status);
    ok(s.every(x => x === 404), 'no such scene, a name that cannot be one, .., an escaped slash, a bad escape, a path past it: 404 (' + s.join(' ') + ')');
    ok((await sget('/api/scenes', { method: 'PUT', body: {} })).status === 405 && (await sget('/api/scenes/alpha', { method: 'DELETE' })).status === 405 && (await sget('/api/scenes/alpha/layout')).status === 405,
      'other methods: 405');
  });

  await step('scenes: GET /api/scenes/<name>?sums=1 adds each file\'s sha256 (the first 16 hex digits of its SHA-256, as its ETag has it); without it none', async () => {
    const sha = rel => crypto.createHash('sha256').update(fs.readFileSync(path.join(S, 'alpha', rel))).digest('hex').slice(0, 16);
    const one = (await sget('/api/scenes/alpha?sums=1')).json(), plainL = (await sget('/api/scenes/alpha')).json();
    ok(JSON.stringify(one.files.map(f => [f.path, f.kind])) === JSON.stringify(ALPHA_FILES) && one.files.every(f => Object.keys(f).sort().join() === 'at,bytes,kind,path,sha256' && f.sha256 === sha(f.path)),
      'each file { path, bytes, at, kind, sha256 }, its own bytes\' (a link inside: the file it leads to)');
    const e = (await sget('/scenes/alpha/model.glb')).headers.etag, m = one.files.find(f => f.path === 'model.glb');
    ok(e === `"${m.bytes.toString(36)}-${m.sha256}"`, 'the same tag as the file\'s ETag (' + e + ')');
    ok(plainL.files.every(f => !('sha256' in f)) && JSON.stringify((await sget('/api/scenes/alpha?sums=0')).json().files) === JSON.stringify(plainL.files), 'without sums=1 (or sums=0): no sums');
    const some = (await sget('/api/scenes/alpha?sums=1&path=model.glb&path=nope.bin')).json().files;
    ok(some.length === plainL.files.length && some.filter(f => 'sha256' in f).map(f => f.path).join() === 'model.glb' && some.find(f => f.path === 'model.glb').sha256 === sha('model.glb'),
      'with path=<path>: only those files\' sums (a path not there: nothing), every file still listed');
  });

  await step('scenes: tools/studio/scan.mjs writes index.json and files.json as the API answers them, and nothing when run again', async () => {
    const scan = (...a) => { try { return { code: 0, out: execFileSync(process.execPath, [path.join(REPO, 'tools/studio/scan.mjs'), ...a], { encoding: 'utf8' }) }; } catch (err) { return { code: err.status, out: String(err.stdout) }; } };
    const r1 = scan(S);
    ok(r1.code === 0 && /wrote .*index\.json \(3 scenes\)/.test(r1.out) && /wrote .*alpha[\\/]files\.json \(11 files and layout\.json\)/.test(r1.out) && /left out the folder "bad!"/.test(r1.out), 'scan.mjs: what it wrote');
    // (a plain folder takes no uploads: index.json is the list without upload, ffmpeg and maxUpload, which a page reads as none)
    // (it may say upload: false, ffmpeg: false, maxUpload: 0 outright)
    const { upload: _u, ffmpeg: _f, video: _v, videoLimit: _vl, maxUpload: _m, prefabs: _p, ...api } = (await sget('/api/scenes')).json(), { upload: iu, ffmpeg: iff, maxUpload: im, ...idx } = JSON.parse(fs.readFileSync(path.join(S, 'index.json'), 'utf8'));
    ok(JSON.stringify(idx) === JSON.stringify({ ...api, save: false }) && !iu && !iff && !im, 'index.json is GET /api/scenes with save: false (and no uploads)');
    for (const n of ['alpha', 'beta', 'with space']) {
      const one = (await sget('/api/scenes/' + encodeURIComponent(n))).json(), fj = JSON.parse(fs.readFileSync(path.join(S, n, 'files.json'), 'utf8'));
      delete one.layout;
      ok(JSON.stringify(fj) === JSON.stringify({ ...one, save: false }), `${n}/files.json is GET /api/scenes/${n} without layout, save: false`);
    }
    ok(JSON.stringify((await sget('/api/scenes')).json()) === JSON.stringify({ ...api, upload: _u, ffmpeg: _f, ...(_v ? { video: _v, videoLimit: _vl } : {}), maxUpload: _m, prefabs: _p }), 'index.json and files.json are not listed themselves');
    const r2 = scan(S), r3 = scan(S, '--check');
    ok(r2.code === 0 && !/wrote/.test(r2.out) && (r2.out.match(/unchanged/g) || []).length === 4 && r3.code === 0 && !/NOT CURRENT/.test(r3.out), 'run again: unchanged; --check: current');
    const extra = put('beta/new.png', 'x');
    const r4 = scan(S, '--check');
    ok(r4.code === 1 && /NOT CURRENT .*beta[\\/]files\.json/.test(r4.out), '--check: a new file makes it not current (exit 1)');
    fs.rmSync(extra);
    ok(scan(S, '--check').code === 0 && scan(path.join(SC, 'nope')).code === 1, 'gone again: current; no such folder: exit 1');
  });

  await step('scenes: files with their types, ETag and 304, no-cache, byte ranges, CORS; .., dot files, backslashes, NUL and links out refused', async () => {
    const g = await sget('/scenes/alpha/model.glb');
    ok(g.status === 200 && g.buf.equals(GLB) && g.headers['content-type'] === 'model/gltf-binary' && g.headers['cache-control'] === 'no-cache' && g.headers['accept-ranges'] === 'bytes' &&
      /^"[0-9a-z]+-[0-9a-z]+"$/.test(g.headers.etag) && g.headers['access-control-allow-origin'] === '*' && !g.headers['content-encoding'], 'a model: its bytes, model/gltf-binary, no-cache, an ETag, CORS');
    ok((await sget('/scenes/alpha/model.glb', { headers: { 'If-None-Match': g.headers.etag } })).status === 304, 'If-None-Match with its ETag: 304');
    // (v295 review: a scene's file is tagged by its content too, through the same sendFile: touched, only its time moved, the
    // same tag, and a 304 for it)
    const fM = path.join(S, 'alpha', 'model.glb'), tM = fs.statSync(fM), old = new Date(Date.now() - 86400000);
    fs.utimesSync(fM, old, old);
    const g2 = await sget('/scenes/alpha/model.glb'), n2 = await sget('/scenes/alpha/model.glb', { headers: { 'If-None-Match': g.headers.etag } });
    fs.utimesSync(fM, tM.atime, tM.mtime);
    ok(/^"[0-9a-z]+-[0-9a-f]{16}"$/.test(g.headers.etag) && g2.status === 200 && g2.headers.etag === g.headers.etag && g2.headers['last-modified'] !== g.headers['last-modified'] && g2.buf.equals(GLB) && n2.status === 304,
      'a scene file touched: the same content tag (' + g.headers.etag + ', ' + g2.headers.etag + '), its time moved, a 304 for the tag');
    const types = [['alpha/Model2.GLTF', 'model/gltf+json'], ['alpha/rig.FBX', 'application/octet-stream'], ['alpha/tex/wall.PNG', 'image/png'], ['alpha/tex/photo.jpeg', 'image/jpeg'],
      ['alpha/sounds/tone.wav', 'audio/wav'], ['alpha/sounds/birds.MP3', 'audio/mpeg'], ['alpha/data.bin', 'application/octet-stream'], ['with%20space/x.webm', 'audio/webm'], ['beta/a.ogg', 'audio/ogg']];
    const got = [];
    for (const [p] of types) got.push((await sget('/scenes/' + p)).headers['content-type']);
    ok(got.every((t, i) => t === types[i][1]), 'types by extension, any case: ' + got.join(' '));
    // a page, a script or a picture that can run script, kept in a scene (originals/ takes anything): plain bytes to save,
    // never run on the relay's origin; every scene file sandboxed
    const odd = ['page.html', 'x.svg', 'x.js'].map(n => path.join(S, 'alpha', n));
    for (const f of odd) fs.writeFileSync(f, '<script>parent.QSECRETQ = 1</script>');
    const inert = [];
    for (const f of odd) inert.push((await sget('/scenes/alpha/' + path.basename(f))).headers);
    for (const f of odd) fs.rmSync(f);
    ok(inert.every(h => h['content-type'] === 'application/octet-stream' && h['content-disposition'] === 'attachment' && /sandbox/.test(h['content-security-policy'] || '') && h['x-content-type-options'] === 'nosniff') &&
      /sandbox/.test(g.headers['content-security-policy'] || '') && !g.headers['content-disposition'], 'a page, an SVG or a script in a scene: octet-stream, attachment, sandboxed; a model sandboxed too, not an attachment');
    const r = await sget('/scenes/alpha/sounds/tone.wav', { headers: { Range: 'bytes=10-19' } }), suf = await sget('/scenes/alpha/sounds/tone.wav', { headers: { Range: 'bytes=-100' } });
    ok(r.status === 206 && r.headers['content-range'] === 'bytes 10-19/2000' && r.buf.equals(TONE.subarray(10, 20)) && suf.status === 206 && suf.buf.equals(TONE.subarray(1900)),
      'byte ranges: 206 with Content-Range, a suffix range');
    ok((await sget('/scenes/alpha/sounds/tone.wav', { headers: { Range: 'bytes=5000-' } })).status === 416 && (await sget('/scenes/alpha/model.glb', { method: 'HEAD' })).buf.length === 0, 'a range past the end: 416; HEAD: no body');
    const pre = await sget('/scenes/alpha/model.glb', { method: 'OPTIONS', headers: { Origin: 'https://x.github.io', 'Access-Control-Request-Method': 'GET', 'Access-Control-Request-Headers': 'authorization, range' } });
    ok(pre.status === 204 && /Authorization/.test(pre.headers['access-control-allow-headers']) && /Range/.test(pre.headers['access-control-allow-headers']), 'a preflight allows Authorization and Range');
    ok((await sget('/scenes/alpha/link.wav')).buf.equals(TONE) && (await sget('/scenes/alpha/deep/a/b/c/ok.glb')).status === 200, 'a link inside the scene and a file 4 folders deep: served');
    const s = [];
    for (const p of ['/scenes/alpha/../beta/a.ogg', '/scenes/alpha/%2e%2e/beta/a.ogg?token=QSECRETQ', '/scenes/alpha/%2e%2e%2f%2e%2e%2foutside%2fsecret.txt', '/scenes/alpha/..%2F..%2F..%2Frelay%2Fserver.mjs',
      '/scenes/alpha/sounds%5Ctone.wav', '/scenes/alpha/sounds\\tone.wav', '/scenes/alpha/tone%00.wav', '/scenes/alpha/escape.glb', '/scenes/alpha/escdir/secret.txt',
      '/scenes/alpha/.hidden', '/scenes/alpha/.history/layout-old.json', '/scenes/alpha/deep/a/b/c/d/too-deep.glb', '/scenes/bad!/x.glb', '/scenes/nope/x.glb', '/scenes/alpha/', '/scenes/alpha', '/scenes/alpha/tex',
      '/scenes/%252e%252e/x', '/scenes/alpha/%E0%A4%A']) s.push((await sget(p)).status);
    ok(s.every(x => x === 404), '.. (as is or escaped), backslashes, NUL, links out, dot files, .history/, too deep, no such scene, a folder: 404 (' + s.join(' ') + ')');
    ok((await sget('/scenes/alpha/model.glb', { method: 'POST', body: 'x' })).status === 405, 'POST to a file: 405');
    await sleep(100);
    ok(/scenes: refused "\/scenes\/alpha\/\.\.\/beta\/a\.ogg" \(out of its folder\)/.test(SCN.out) && /scenes: refused "\/scenes\/alpha\/escape\.glb" \(a link out of its folder\)/.test(SCN.out) &&
      /refused "\/scenes\/alpha\/%2e%2e\/beta\/a\.ogg" \(out of its folder\)/.test(SCN.out) && /\(a backslash or NUL\)/.test(SCN.out) && !SCN.out.includes('QSECRETQ'),
      'refusals said in the log by their path, never its query');
  });

  await step('scenes: POST /api/scenes/<name>/layout writes layout.json whole, the old one into .history/ (20 kept); bad, too big, unknown refused', async () => {
    const save = (name, body, headers = {}) => sget(`/api/scenes/${encodeURIComponent(name)}/layout`, { method: 'POST', body, headers: { 'Content-Type': 'application/json', ...headers } });
    const L = n => ({ studio: 1, scene: 'beta', saved: new Date().toISOString(), n, objects: [{ id: 'a' + n, name: 'X', file: 'a.ogg', p: [n, 0, 0] }], cubes: [], sounds: [] });
    const f = path.join(S, 'beta', 'layout.json'), hist = path.join(S, 'beta', '.history');
    const r1 = await save('beta', L(1)), a1 = r1.json();
    ok(r1.status === 200 && a1.ok === true && a1.bytes === fs.statSync(f).size && a1.at === Math.floor(fs.statSync(f).mtimeMs) && !fs.existsSync(hist), 'the first save: { ok, at, bytes }, no history yet');
    ok(JSON.stringify(JSON.parse(fs.readFileSync(f, 'utf8'))) === JSON.stringify(L(1)).replace(/"saved":"[^"]*"/, `"saved":${JSON.stringify(JSON.parse(fs.readFileSync(f, 'utf8')).saved)}`) &&
      /^\{\n  "studio": 1,\n[\s\S]*\n  "objects": \[\n    \{"id":"a1",/.test(fs.readFileSync(f, 'utf8')), 'layout.json as sent, laid out a field a line and an item a line');
    const r2 = await save('beta', L(2));
    const h1 = fs.readdirSync(hist);
    ok(r2.status === 200 && h1.length === 1 && /^layout-\d{4}-\d\d-\d\dT\d\d-\d\d-\d\d\.\d{3}Z\.json$/.test(h1[0]) && JSON.parse(fs.readFileSync(path.join(hist, h1[0]), 'utf8')).n === 1, 'the second: the first in .history/layout-<time>.json');
    const one = (await sget('/api/scenes/beta')).json();
    ok(one.layout.n === 2 && one.layoutAt === r2.json().at, 'GET gives the saved layout and its time');
    for (let n = 3; n <= 24; n++) await save('beta', L(n));
    const ns = fs.readdirSync(hist).map(x => JSON.parse(fs.readFileSync(path.join(hist, x), 'utf8')).n).sort((x, y) => x - y);
    ok(ns.length === 20 && ns[0] === 4 && ns[19] === 23 && JSON.parse(fs.readFileSync(f, 'utf8')).n === 24, '24 saves: layout.json the last, the newest 20 before it kept (' + ns[0] + ' to ' + ns[19] + ')');
    const all = await Promise.all([25, 26, 27, 28, 29].map(n => save('beta', L(n))));
    const last = JSON.parse(fs.readFileSync(f, 'utf8')).n;
    ok(all.every(x => x.status === 200) && last >= 25 && fs.readdirSync(hist).length === 20 && !fs.readdirSync(path.join(S, 'beta')).some(x => /\.tmp$/.test(x)), 'five at once: one at a time, no temporary file left');
    const before = fs.readFileSync(f, 'utf8');
    const bad = [];
    for (const b of ['not json', '[1]', '{"studio":2}', '{}', 'null', '"x"']) bad.push((await save('beta', b)).status);
    ok(bad.every(x => x === 400) && (await save('beta', '{"studio":1')).json().error.includes('studio: 1'), 'not a layout (not JSON, not an object, studio not 1): 400 (' + bad.join(' ') + ')');
    const big = JSON.stringify({ studio: 1, pad: 'x'.repeat(2 << 20) });
    let tb;
    try { tb = (await save('beta', big)).status; } catch { tb = 'cut'; }
    ok(tb === 413, 'more than 2 MB: 413 (' + tb + ')');
    ok((await save('nope', L(1))).status === 404 && (await save('bad!', L(1))).status === 404 && (await save('with space', { studio: 1 })).status === 200, 'no such scene: 404; a name with a space: saved');
    ok(fs.readFileSync(f, 'utf8') === before, 'refused saves change nothing');
    const pre = await sget('/api/scenes/beta/layout', { method: 'OPTIONS', headers: { Origin: 'https://x.github.io', 'Access-Control-Request-Method': 'POST', 'Access-Control-Request-Headers': 'authorization, content-type' } });
    ok(pre.status === 204 && /POST/.test(pre.headers['access-control-allow-methods']) && /Authorization/.test(pre.headers['access-control-allow-headers']) && /Content-Type/.test(pre.headers['access-control-allow-headers']),
      'the preflight allows POST, Authorization and Content-Type');
    const RO = await start(['--scenes', S, '--scenes-readonly', '--quiet']);
    const ro = await req('POST', '/api/scenes/beta/layout', { at: RO.port, body: L(99) });
    ok(ro.status === 403 && /--scenes-readonly/.test(ro.json().error) && fs.readFileSync(f, 'utf8') === before, '--scenes-readonly: 403 { error }, nothing written');
    ok((await req('GET', '/api/scenes', { at: RO.port })).json().save === false && (await req('GET', '/api/scenes/beta', { at: RO.port })).json().save === false && (await sget('/api/scenes')).json().save === true,
      '--scenes-readonly: save false in the list and the scene');
    RO.kill();
  });

  await step('scenes: the watch (/api/scenes/watch): hello, a file added, changed and removed once settled, a saved layout, a new scene; nothing for .history/ or temporary files', async () => {
    const w = sse(SCN.port, '/api/scenes/watch');
    await w.ready;
    const hello = await w.next(ev('hello'), 3000);
    ok(w.status === 200 && /event-stream/.test(w.headers['content-type']) && hello?.data.scenes.map(s => s.name).join('|') === 'alpha|beta|with space', 'hello { scenes } at once');
    put('beta/new.glb', 'x'); fs.appendFileSync(path.join(S, 'beta/a.ogg'), 'more'); fs.rmSync(path.join(S, 'alpha/notes.txt'));
    put('beta/.x.tmp', 'x'); put('beta/y.part', 'x'); put('beta/.history/extra.json', 'x');
    const t0 = Date.now();
    const [e1, e2, e3] = await Promise.all([w.next(ev('scene', d => d.path === 'new.glb')), w.next(ev('scene', d => d.path === 'a.ogg')), w.next(ev('scene', d => d.path === 'notes.txt'))]);
    ok(JSON.stringify(e1?.data) === '{"name":"beta","path":"new.glb","kind":"model","gone":false}' && JSON.stringify(e2?.data) === '{"name":"beta","path":"a.ogg","kind":"audio","gone":false}' &&
      JSON.stringify(e3?.data) === '{"name":"alpha","path":"notes.txt","kind":"other","gone":true}', 'scene { name, path, kind, gone } for a file added, changed and removed');
    ok(e1 && e1.at - t0 >= 400 && e1.at - t0 < 5000, `told a moment after it settled (${e1 ? e1.at - t0 : '-'} ms)`);
    const s = await sget('/api/scenes/beta/layout', { method: 'POST', body: { studio: 1, scene: 'beta', objects: [] } });
    const lay = await w.next(ev('layout'));
    ok(JSON.stringify(lay?.data) === JSON.stringify({ name: 'beta', at: s.json().at }), 'a save: layout { name, at }');
    fs.mkdirSync(path.join(S, 'gamma')); put('gamma/g.mp3', 'x');
    const sc = await w.next(ev('scenes')), g = await w.next(ev('scene', d => d.name === 'gamma'));
    ok(sc?.data.scenes.map(x => x.name).join('|') === 'alpha|beta|gamma|with space' && g?.data.path === 'g.mp3' && g.data.kind === 'audio', 'a new scene: scenes { scenes }, and its file');
    // a file still being written (a copy in progress): told once, after its last part
    const grow = path.join(S, 'beta/grow.bin');
    for (let i = 0; i < 10; i++) { fs.appendFileSync(grow, bytes(1000)); await sleep(150); }
    const done = Date.now(), gr = await w.next(ev('scene', d => d.path === 'grow.bin'));
    await sleep(2600);
    ok(gr && gr.at >= done && !w.events.some(e => e.data.path === 'grow.bin'), 'a file written in parts over 1.5 s: told once, after its last part');
    ok(!w.events.some(e => e.event === 'scene' && /(^|\/)\.|\.part$|\.tmp$/.test(e.data.path)), 'nothing for .history/, dot files or temporary files: ' + w.events.map(e => e.event + ' ' + (e.data.path || '')).join(', '));
    fs.rmSync(path.join(S, 'beta/layout.json'));
    const gone = await w.next(ev('layout'));
    ok(gone?.data.name === 'beta' && gone.data.gone === true && gone.data.at === null, 'layout.json removed: layout { name, at: null, gone: true }');
    const w2 = sse(SCN.port, '/api/scenes/watch');
    await w2.ready;
    ok((await w2.next(ev('hello'), 3000))?.data.scenes.length === 4, 'a second page: hello with the scenes as they are now');
    fs.rmSync(path.join(S, 'gamma'), { recursive: true });
    const [x1, x2] = await Promise.all([w.next(ev('scenes')), w2.next(ev('scenes'))]);
    ok(x1?.data.scenes.length === 3 && x2?.data.scenes.length === 3, 'both told when a scene goes');
    w.close(); w2.close();
    ok((await req('POST', '/api/scenes/watch', { at: SCN.port })).status === 405, 'POST to the watch: 405');
  });
  SCN.kill();

  await step('scenes with a password: every scene endpoint and file needs it (Bearer or ?token=), wrong ones counted, never in a log line; --public needs one', async () => {
    const PASS = 'scenes' + crypto.randomBytes(5).toString('hex');
    const T = await start(['--scenes', S, '--proxy'], { COLLAB_TOKEN: PASS });
    let n = 0;
    const ip = () => '198.51.100.' + (++n);
    const tget = (p, o = {}) => req(o.method || 'GET', p, { at: T.port, headers: { 'X-Forwarded-For': o.ip || ip(), ...(o.headers || {}) }, body: o.body });
    const bearer = (t = PASS) => ({ Authorization: 'Bearer ' + t });
    const no = r => r.status === 401 && r.text === '{"error":"missing or wrong token"}';
    const asks = [['GET', '/api/scenes'], ['GET', '/api/scenes/alpha'], ['GET', '/api/scenes/nope'], ['POST', '/api/scenes/beta/layout', { studio: 1 }], ['GET', '/api/scenes/watch'],
      ['GET', '/scenes/alpha/model.glb'], ['HEAD', '/scenes/alpha/model.glb'], ['GET', '/scenes/alpha/../beta/a.ogg'], ['GET', '/scenes/nope/x']];
    let s = [];
    for (const [m, p, b] of asks) s.push(no(await tget(p, { method: m, body: b })) || (m === 'HEAD' && (await tget(p, { method: m })).status === 401));
    ok(s.every(Boolean), 'without it: 401 for the list, a scene, no scene, a save, the watch, a file (GET and HEAD), a path out, no such file');
    s = [];
    for (const [m, p, b] of asks.slice(0, 4).concat([asks[5]])) s.push(no(await tget(p, { method: m, body: b, headers: bearer(PASS + 'x') })));
    ok(s.every(Boolean), 'a wrong one: 401');
    const f1 = await tget('/scenes/alpha/model.glb?token=' + PASS), f2 = await tget('/scenes/alpha/model.glb', { headers: bearer() });
    ok(f1.status === 200 && f1.buf.equals(GLB) && f2.status === 200 && (await tget('/scenes/alpha/sounds/tone.wav?token=' + PASS, { headers: { Range: 'bytes=0-9' } })).status === 206,
      'a file with ?token= (as the loaders fetch them) or Authorization: Bearer; a range too');
    ok((await tget('/api/scenes', { headers: bearer() })).json().scenes.length === 3 && (await tget('/api/scenes/alpha?token=' + PASS)).json().name === 'alpha' &&
      (await tget('/api/scenes/beta/layout', { method: 'POST', headers: bearer(), body: { studio: 1, scene: 'beta' } })).json().ok === true, 'the list, a scene and a save with it');
    const pre = await tget('/scenes/alpha/model.glb', { method: 'OPTIONS', headers: { Origin: 'https://x.github.io', 'Access-Control-Request-Method': 'GET', 'Access-Control-Request-Headers': 'authorization' } });
    ok(pre.status === 204, 'a preflight needs no password');
    const w = sse(T.port, '/api/scenes/watch?token=' + PASS, { 'X-Forwarded-For': ip() });
    await w.ready;
    ok(w.status === 200 && !!(await w.next(ev('hello'), 3000)), 'the watch with ?token=');
    w.close();
    const X = ip();
    s = [];
    for (let i = 0; i < 20; i++) s.push((await tget('/scenes/alpha/model.glb?token=wrong' + i, { ip: X })).status);
    const held = await tget('/scenes/alpha/model.glb?token=' + PASS, { ip: X });
    ok(s.every(x => x === 401) && held.status === 429 && (await tget('/api/scenes', { ip: X, headers: bearer() })).status === 429, '20 wrong ones for files from one address: 401 each, then 429 for files and the API');
    ok((await tget('/scenes/alpha/model.glb?token=' + PASS)).status === 200, 'another address is not held back');
    // uploads (a scene made, a file, a sound) with it, as every scene endpoint; /upload sends people on without it
    const upAsk = [['POST', '/api/scenes', { name: 'pw scene' }], ['POST', '/api/scenes/beta/file?path=pw.glb', 'x'], ['POST', '/api/scenes/beta/sound?path=pw.mp3', 'x'],
      ['POST', '/api/scenes/beta/copy', { from: 'alpha', path: 'model.glb', as: 'pwcopy.glb' }]];
    s = [];
    for (const [m, p, b] of upAsk) { s.push(no(await tget(p, { method: m, body: b }))); s.push(no(await tget(p, { method: m, body: b, headers: bearer(PASS + 'x') }))); }
    ok(s.every(Boolean) && !fs.existsSync(path.join(S, 'pw scene')) && !fs.existsSync(path.join(S, 'beta/pw.glb')) && !fs.existsSync(path.join(S, 'beta/pwcopy.glb')), 'uploads and copies without it or with a wrong one: 401, nothing written');
    const pc = await tget('/api/scenes/beta/copy', { method: 'POST', headers: bearer(), body: { from: 'alpha', path: 'model.glb', as: 'pwcopy.glb' } });
    ok(pc.status === 200 && fs.readFileSync(path.join(S, 'beta/pwcopy.glb')).equals(GLB), 'a copy with it');
    fs.rmSync(path.join(S, 'beta/pwcopy.glb'));
    const mk = await tget('/api/scenes', { method: 'POST', headers: bearer(), body: { name: 'pw scene' } }), fl = await tget('/api/scenes/pw%20scene/file?path=a.glb&token=' + PASS, { method: 'POST', body: 'glb' });
    ok(mk.status === 201 && fl.status === 200 && fs.readFileSync(path.join(S, 'pw scene', 'a.glb'), 'utf8') === 'glb', 'with it (Bearer, ?token=): a scene made, a file written');
    const up = await tget('/upload?token=' + PASS);
    ok(up.status === 302 && !up.headers.location.includes(PASS) && /#studio&upload&relay=/.test(up.headers.location), '/upload: sent on without the password, which is not passed on');
    fs.rmSync(path.join(S, 'pw scene'), { recursive: true });
    await tget('/scenes/alpha/%2e%2e/beta/a.ogg?token=' + PASS);
    await sleep(300);
    ok(!T.out.includes(PASS) && /they need the password/.test(T.out) && /refused "\/scenes\/alpha\/%2e%2e\/beta\/a\.ogg"/.test(T.out), 'the password in no log line (a refused path said without its query); the start line says they need it');
    T.kill();
    const P = await start(['--scenes', S, '--public', '--quiet'], { COLLAB_TOKEN: PASS });
    ok((await req('GET', '/api/scenes', { at: P.port, headers: bearer() })).status === 200, '--public with --scenes and a password: runs');
    P.kill();
  });

  await step('scenes: the options (COLLAB_SCENES, RELAY_ARGS) and the ones refused at the start', async () => {
    const E = await start(['--quiet'], { COLLAB_SCENES: S });
    ok((await req('GET', '/api/scenes', { at: E.port })).json().scenes?.length === 3, 'COLLAB_SCENES=<dir>');
    // a scene folder that is itself a link (the owner's choice) is followed; its own links still may not leave it
    const far = path.join(SC, 'elsewhere', 'scene');
    fs.mkdirSync(far, { recursive: true }); fs.writeFileSync(path.join(far, 'x.glb'), 'far'); fs.writeFileSync(path.join(SC, 'elsewhere', 'up.txt'), 'up');
    fs.symlinkSync(path.join(SC, 'elsewhere', 'up.txt'), path.join(far, 'up.txt'));
    fs.symlinkSync(far, path.join(S, 'linked'));
    const lk = (await req('GET', '/api/scenes/linked', { at: E.port })).json();
    ok(lk.files?.map(f => f.path).join() === 'x.glb' && (await req('GET', '/scenes/linked/x.glb', { at: E.port })).text === 'far' && (await req('GET', '/scenes/linked/up.txt', { at: E.port })).status === 404,
      'a linked scene folder: listed and served; a link in it out of it is not');
    fs.rmSync(path.join(S, 'linked'));
    E.kill();
    const R2 = await start(['--quiet'], { RELAY_ARGS: '--scenes ' + S + ' --scenes-readonly' });
    ok((await req('GET', '/api/scenes', { at: R2.port })).json().save === false, 'RELAY_ARGS="--scenes <dir> --scenes-readonly"');
    R2.kill();
    const refused = (args, env = {}) => new Promise(resolve => {
      const p = spawn(process.execPath, [path.join(HERE, 'server.mjs'), '--port', '0', '--host', '127.0.0.1', ...args], { stdio: ['ignore', 'pipe', 'inherit'], env: { ...process.env, RELAY_ARGS: '', COLLAB_TOKEN: '', ...env } });
      procs.push(p);
      let out = '';
      p.stdout.on('data', d => { out += d; });
      p.on('exit', code => resolve({ code, out }));
      setTimeout(() => { p.kill(); resolve({ code: 'still running', out }); }, 5000);
    });
    const pub = await refused(['--scenes', S, '--public']);
    ok(pub.code === 1 && /--public with --scenes needs a password/.test(pub.out) && !/listening/.test(pub.out), '--public with --scenes and no password: refuses to start, saying why');
    const miss = await refused(['--scenes', path.join(SC, 'nope')]), ro = await refused(['--scenes-readonly']);
    ok(miss.code === 1 && /--scenes: there is no folder/.test(miss.out) && ro.code === 1 && /--scenes-readonly goes with --scenes/.test(ro.out), 'a folder that is not there, --scenes-readonly alone: refused');
  });

  // ---- uploads (tools/studio/SPEC.md, "The upload page"): a scene made, files and sounds sent, /upload. A folder of scenes
  // of its own, and stand-in ffmpegs: one script whose name says what it does (ok writes a known MP3 to its last argument;
  // fail says something with a path and a query and exits 1; empty writes nothing; hang never ends; broken cannot say its
  // version), each noting its arguments, its pid and what its input held
  const U = path.join(SC, 'up'), FFD = path.join(SC, 'ff'), NOPATH = path.join(SC, 'nopath');
  for (const d of [path.join(U, 'one'), FFD, NOPATH]) fs.mkdirSync(d, { recursive: true });
  fs.writeFileSync(path.join(U, 'afile'), 'a file at the top, not a scene');
  const FF_OUT = Buffer.concat([Buffer.from('ID3'), Buffer.alloc(61, 7)]);
  const STAND = `#!${process.execPath}
const fs = require('node:fs'), path = require('node:path'), crypto = require('node:crypto');
const a = process.argv.slice(2), me = path.basename(process.argv[1]), dir = path.dirname(process.argv[1]);
if (a.includes('-version')) { if (me === 'broken') process.exit(1); console.log('ffmpeg version 0-stand-in'); process.exit(0); }
const input = a[a.indexOf('-i') + 1], out = a[a.length - 1];
fs.writeFileSync(path.join(dir, me + '-' + process.pid + '.json'), JSON.stringify({ args: a, pid: process.pid, input: crypto.createHash('sha256').update(fs.readFileSync(input)).digest('hex') }));
if (me === 'ok') { fs.writeFileSync(out, Buffer.from('${FF_OUT.toString('base64')}', 'base64')); process.exit(0); }
if (me === 'fail') { process.stderr.write('[in#0] Error opening input ' + input + '?token=QSECRETQ: Invalid data found when processing input\\n'); process.exit(1); }
if (me === 'empty') process.exit(0);
if (me === 'hang') setInterval(() => {}, 1000);
`;
  const ff = me => path.join(FFD, me);
  for (const me of ['ok', 'fail', 'empty', 'hang', 'broken']) { fs.writeFileSync(ff(me), STAND); fs.chmodSync(ff(me), 0o755); }
  const ffNotes = me => fs.readdirSync(FFD).filter(n => n.startsWith(me + '-') && n.endsWith('.json')).map(n => JSON.parse(fs.readFileSync(path.join(FFD, n), 'utf8')));
  const sha = b => crypto.createHash('sha256').update(b).digest('hex');
  // the raw bytes of a request, in pieces (Content-Length unless chunked); the answer, or 'cut' when the socket went first
  function send(at, p, body, { headers = {}, chunked = false, method = 'POST' } = {}) {
    return new Promise(resolve => {
      const h = { ...headers };
      if (!chunked && body) h['Content-Length'] = body.length;
      const r = http.request({ host: '127.0.0.1', port: at, method, path: p, headers: h }, res => {
        const parts = [];
        res.on('data', c => parts.push(c));
        res.on('end', () => { const buf = Buffer.concat(parts); resolve({ status: res.statusCode, headers: res.headers, buf, text: buf.toString(), json: () => JSON.parse(buf.toString()) }); });
      });
      r.on('error', err => resolve({ status: 'cut', err, json: () => ({}) }));
      if (body) for (let i = 0; i < body.length; i += 65536) r.write(body.subarray(i, i + 65536));
      r.end();
    });
  }
  // everything in the uploads' folder, and whether a temporary file of an upload is left anywhere
  const tree = (d = U) => fs.readdirSync(d, { recursive: true }).map(String).sort();
  const leftovers = () => tree().filter(n => /(^|[\\/])\.upload-/.test(n));
  const startFails = (args, env = {}) => new Promise(resolve => {
    const p = spawn(process.execPath, [path.join(HERE, 'server.mjs'), '--port', '0', '--host', '127.0.0.1', ...args], { stdio: ['ignore', 'pipe', 'inherit'], env: { ...process.env, RELAY_ARGS: '', COLLAB_TOKEN: '', COLLAB_SCENES: '', ...env } });
    procs.push(p);
    let out = '';
    p.stdout.on('data', d => { out += d; });
    p.on('exit', code => resolve({ code, out }));
    setTimeout(() => { p.kill(); resolve({ code: 'still running', out }); }, 5000);
  });
  const UP = await start(['--scenes', U, '--ffmpeg', ff('ok'), '--max-upload', '1']);
  const NOFF = await start(['--scenes', U, '--quiet'], { PATH: NOPATH });   // (no ffmpeg on its PATH)
  const URO = await start(['--scenes', U, '--scenes-readonly', '--quiet', '--ffmpeg', ff('ok')]);
  const MB = 1 << 20, upf = (p, body, o = {}) => send(o.at || UP.port, `/api/scenes/${o.scene || 'one'}/file?path=${encodeURIComponent(p)}${o.replace ? '&replace=1' : ''}`, body, o);
  const snd = (p, body, o = {}) => send(o.at || UP.port, `/api/scenes/${o.scene || 'one'}/sound?path=${encodeURIComponent(p)}${o.replace ? '&replace=1' : ''}`, body, o);
  const at = rel => path.join(U, 'one', ...rel.split('/'));

  await step('uploads: GET /api/scenes says upload, ffmpeg and maxUpload; POST /api/scenes makes a scene (the name rule, 409, --scenes-readonly), told at once', async () => {
    const l = (await req('GET', '/api/scenes', { at: UP.port })).json();
    ok(l.save === true && l.upload === true && l.ffmpeg === true && l.maxUpload === MB, 'upload: true, ffmpeg: true (the stand-in, --ffmpeg) and maxUpload: 1 MB (--max-upload 1)');
    const n = (await req('GET', '/api/scenes', { at: NOFF.port })).json(), ro = (await req('GET', '/api/scenes', { at: URO.port })).json();
    ok(n.upload === true && n.ffmpeg === false && n.maxUpload === 512 * MB && ro.upload === false && ro.ffmpeg === false && ro.save === false,
      'no ffmpeg on the PATH: ffmpeg false, maxUpload 512 MB by default; --scenes-readonly: upload and ffmpeg false');
    ok(/Uploads \(the studio's Upload pane, at \/upload\): files up to 1 MB; long sounds made mono MP3 by ffmpeg/.test(UP.out) && /no ffmpeg found/.test(NOFF.out + await (async () => { const v = await start(['--scenes', U], { PATH: NOPATH }); v.kill(); return v.out; })()),
      'the start line says uploads, their limit and whether ffmpeg was found');
    const w = sse(UP.port, '/api/scenes/watch');
    await w.ready;
    await w.next(ev('hello'), 3000);
    const make = (b, o = {}) => send(o.at || UP.port, '/api/scenes', Buffer.from(typeof b === 'string' ? b : JSON.stringify(b)), { headers: { 'Content-Type': 'application/json' } });
    const t0 = Date.now(), m = await make({ name: 'new one' });
    ok(m.status === 201 && JSON.stringify(m.json()) === '{"ok":true,"name":"new one"}' && fs.statSync(path.join(U, 'new one')).isDirectory(), '201 { ok: true, name }, its folder made');
    ok((await req('GET', '/api/scenes', { at: UP.port })).json().scenes.map(x => x.name).join('|') === 'new one|one', 'listed');
    const told = await w.next(ev('scenes'), 3000);
    ok(told && told.at - t0 < 1500 && told.data.scenes.some(x => x.name === 'new one'), `the watch told at once (${told ? told.at - t0 : '-'} ms)`);
    await sleep(2600);
    ok(!w.events.some(e => e.event === 'scenes'), 'and not again when it looks next');
    w.close();
    const again = await make({ name: 'new one' }), top = await make({ name: 'afile' });
    ok(again.status === 409 && top.status === 409 && /scene \(or a file\)/.test(again.json().error), 'a scene of that name, or a file: 409');
    const before = tree(), bad = [];
    for (const b of [{ name: 'bad!' }, { name: '.x' }, { name: ' x' }, { name: '-x' }, { name: 'watch' }, { name: '' }, { name: 'x'.repeat(65) }, { name: 'a/b' }, { name: '..' }, { name: 'x.' }, { name: 'x ' }, { name: 'con' }, { name: 'Nul.x' }, { name: 5 }, {}, [], 'not json', 'null', '"x"']) bad.push((await make(b)).status);
    ok(bad.every(x => x === 400) && JSON.stringify(tree()) === JSON.stringify(before), 'names that cannot be a scene\'s, no name, not JSON: 400, nothing made (' + bad.join(' ') + ')');
    const big = await make({ name: 'x', pad: 'y'.repeat(20000) });
    ok(big.status === 413 && !fs.existsSync(path.join(U, 'x')), 'a body over 16 KB: 413');
    const r = await make({ name: 'never' }, { at: URO.port });
    ok(r.status === 403 && /--scenes-readonly/.test(r.json().error) && !fs.existsSync(path.join(U, 'never')), '--scenes-readonly: 403, nothing made');
    ok((await send(UP.port, '/api/scenes', null, { method: 'DELETE' })).status === 405, 'other methods: 405');
    ok(/scenes: made the scene "new one"/.test(UP.out), 'said in the log');
  });

  await step('uploads: POST /api/scenes/<name>/file: written whole where it goes (folders made), 409 unless replace=1, the paths and kinds taken, the size counted as it streams, nothing left behind', async () => {
    const A = bytes(5000), B = bytes(3000);
    const w = sse(UP.port, '/api/scenes/watch');
    await w.ready;
    await w.next(ev('hello'), 3000);
    const t0 = Date.now(), r = await upf('models/a.glb', A), a = r.json();
    ok(r.status === 200 && a.ok === true && a.path === 'models/a.glb' && a.bytes === 5000 && a.at === Math.floor(fs.statSync(at('models/a.glb')).mtimeMs) && fs.readFileSync(at('models/a.glb')).equals(A),
      '200 { ok, path, bytes, at }: the bytes as sent, its folder made');
    const told = await w.next(ev('scene', d => d.path === 'models/a.glb'), 3000);
    ok(told && told.at - t0 < 1000 && JSON.stringify(told.data) === '{"name":"one","path":"models/a.glb","kind":"model","gone":false}', `the watch told at once (${told ? told.at - t0 : '-'} ms)`);
    const one = (await req('GET', '/api/scenes/one', { at: UP.port })).json();
    ok(one.files.some(f => f.path === 'models/a.glb' && f.kind === 'model' && f.bytes === 5000) && (await req('GET', '/scenes/one/models/a.glb', { at: UP.port })).buf.equals(A), 'listed, and served');
    const again = await upf('models/a.glb', B);
    ok(again.status === 409 && /replace=1/.test(again.json().error) && fs.readFileSync(at('models/a.glb')).equals(A), 'there already: 409, unchanged');
    const rep = await upf('models/a.glb', B, { replace: true });
    ok(rep.status === 200 && rep.json().bytes === 3000 && fs.readFileSync(at('models/a.glb')).equals(B), 'replace=1: replaced');
    const changed = await w.next(ev('scene', d => d.path === 'models/a.glb'), 3000);
    ok(!!changed, 'the watch told the replacement too');
    await sleep(2600);
    ok(!w.events.some(e => e.event === 'scene' && e.data.path === 'models/a.glb'), 'and neither again when it looks next');
    w.close();
    const fine = ['originals/eva/eva_001.FBX', 'originals/eva/202009181145140.png', 'originals/a/b/c/notes.txt', 'originals/x.obj', 'originals/x.mtl', 'originals/files.json', 'sounds/a.wav', 'tex/a.PNG',
      'data.bin', 'models/b c.glb', 'a/b/c/d/deep.glb', 'models/é ü.glb'];
    const got = [];
    for (const p of fine) got.push((await upf(p, Buffer.from(p))).status);
    ok(got.every(x => x === 200) && fine.every(p => fs.readFileSync(at(p), 'utf8') === p), 'models, sounds, images and data anywhere, any file under originals/, 4 folders deep, spaces and accents: 200 (' + got.join(' ') + ')');
    const before = tree(), bad = [];
    const refused = ['', '../x.glb', 'a/../x.glb', './x.glb', '.hidden.glb', '.history/x.glb', 'a\\b.glb', 'a//b.glb', '/a.glb', 'a/', 'x.glb.tmp', 'x.glb~', 'x.part', 'layout.json', 'LAYOUT.JSON',
      'files.json', 'index.json', 'notes.txt', 'models/x.txt', 'models', 'originals', 'a:b.glb', 'a?b.glb', 'x.glb ', 'x.glb.', 'con.glb', 'a\u0001.glb', 'a\u0000.glb', 'a/b/c/d/e/f.glb',
      'originals/a/b/c/d/x.txt', 'x'.repeat(197) + '.glb'];
    for (const p of refused) bad.push((await upf(p, Buffer.from('x'))).status);
    bad.push((await send(UP.port, '/api/scenes/one/file', Buffer.from('x'))).status);
    ok(bad.every(x => x === 400) && JSON.stringify(tree()) === JSON.stringify(before), 'dot parts, .history/, backslashes, empty parts, temporary names, the scene\'s own files, other kinds outside originals/, Windows\' characters and names, too deep, too long, no path: 400, nothing written (' + bad.join(' ') + ')');
    ok(/start with a dot/.test((await upf('.history/x.glb', Buffer.from('x'))).json().error) && /outside originals\//.test((await upf('notes.txt', Buffer.from('x'))).json().error), 'each says why');
    // a folder in the scene that is a link out of it: refused before anything is made outside
    fs.symlinkSync(OUT, at('out'));
    const o1 = await upf('out/x.glb', Buffer.from('x')), o2 = await upf('out/new/x.glb', Buffer.from('x'));
    ok(o1.status === 400 && o2.status === 400 && /leads out of the scene/.test(o1.json().error) && !fs.existsSync(path.join(OUT, 'x.glb')) && !fs.existsSync(path.join(OUT, 'new')), 'through a link out of the scene: 400, nothing made outside');
    fs.rmSync(at('out'));
    fs.mkdirSync(at('tex/dir.png'));
    ok((await upf('tex/dir.png', Buffer.from('x'), { replace: true })).status === 409 && fs.statSync(at('tex/dir.png')).isDirectory(), 'a folder of that name: 409, even with replace=1');
    ok((await upf('models/a.glb/x.glb', Buffer.from('x'))).status === 409 && (await upf('models/a.glb/y/x.glb', Buffer.from('x'))).status === 409 && fs.statSync(at('models/a.glb')).isFile(),
      'a file where a folder of the path should be: 409');
    const nf = [await upf('a.glb', Buffer.from('x'), { scene: 'nope' }), await upf('a.glb', Buffer.from('x'), { scene: 'bad!' }), await upf('a.glb', Buffer.from('x'), { scene: 'watch' }), await upf('a.glb', Buffer.from('x'), { scene: '%2e%2e' })];
    ok(nf.every(x => x.status === 404), 'no such scene: 404 (' + nf.map(x => x.status).join(' ') + ')');
    ok((await req('GET', '/api/scenes/one/file?path=a.glb', { at: UP.port })).status === 405 && (await req('PUT', '/api/scenes/one/sound?path=a.mp3', { at: UP.port })).status === 405, 'other methods: 405');
    // the size: up to --max-upload exactly; past it 413, by Content-Length at once or counted as it streams in, the body read
    // to its end (so the answer arrives), nothing left behind, nor the folders made for it
    const exact = await upf('big/exact.bin', bytes(MB));
    ok(exact.status === 200 && fs.statSync(at('big/exact.bin')).size === MB, 'exactly 1 MB: 200');
    const b1 = await upf('big2/x.bin', bytes(MB + 1)), b2 = await upf('big3/x/y.bin', bytes(3 * MB), { chunked: true });
    ok(b1.status === 413 && b2.status === 413 && /at most 1 MB/.test(b2.json().error) && !fs.existsSync(at('big2')) && !fs.existsSync(at('big3')) && !leftovers().length,
      `past 1 MB: 413 by its Content-Length (${b1.status}) and counted while it streams (${b2.status}); no temporary file, no folder made for it`);
    const b3 = await upf('big/x.bin', bytes(3 * MB), { chunked: true });
    ok(b3.status === 413 && fs.statSync(at('big')).isDirectory() && !fs.existsSync(at('big/x.bin')) && !leftovers().length, 'a folder that was there stays');
    // a page that goes in the middle: nothing left
    const s = net.connect(UP.port, '127.0.0.1');
    await new Promise(r => s.once('connect', r));
    s.write(`POST /api/scenes/one/file?path=cut%2Fx.glb HTTP/1.1\r\nHost: x\r\nContent-Length: 100000\r\n\r\n`);
    s.write(bytes(30000));
    await sleep(300);
    const mid = leftovers().length;
    s.destroy();
    await sleep(400);
    ok(mid === 1 && !leftovers().length && !fs.existsSync(at('cut')), `cut short: its temporary file (${mid} while it came) and folder gone`);
    ok(/scenes: one: an upload of cut\/x\.glb was cut short \(30000 bytes came\)/.test(UP.out), 'said in the log');
    const [x1, x2] = await Promise.all([upf('race.glb', bytes(200000)), upf('race.glb', bytes(200000))]);
    ok([x1.status, x2.status].sort().join() === '200,409' && fs.statSync(at('race.glb')).size === 200000 && !leftovers().length, `two at once to one new name: one 200, one 409 (${x1.status} ${x2.status})`);
    ok(/scenes: one: wrote models\/a\.glb \(5\.0 kB/.test(UP.out) && /wrote models\/a\.glb \(3\.0 kB in [\d.]+ s\), replacing it/.test(UP.out), 'said in the log');
    // another origin (GitHub Pages with &relay=): its preflight, and the answer's CORS
    const pre = await req('OPTIONS', '/api/scenes/one/file?path=x.glb', { at: UP.port, headers: { Origin: 'https://x.github.io', 'Access-Control-Request-Method': 'POST', 'Access-Control-Request-Headers': 'authorization, content-type' } });
    const pre2 = await req('OPTIONS', '/api/scenes', { at: UP.port, headers: { Origin: 'https://x.github.io', 'Access-Control-Request-Method': 'POST', 'Access-Control-Request-Headers': 'content-type' } });
    const cr = await upf('cors.glb', Buffer.from('x'), { headers: { Origin: 'https://x.github.io', Authorization: 'Bearer none', 'Content-Type': 'application/octet-stream' } });
    ok(pre.status === 204 && /POST/.test(pre.headers['access-control-allow-methods']) && /Authorization/.test(pre.headers['access-control-allow-headers']) && /Content-Type/.test(pre.headers['access-control-allow-headers']) &&
      pre2.status === 204 && cr.status === 200 && cr.headers['access-control-allow-origin'] === '*', 'a preflight from another origin allows POST, Authorization and Content-Type; the answer carries CORS');
    const ro = await upf('ro.glb', Buffer.from('x'), { at: URO.port });
    ok(ro.status === 403 && /--scenes-readonly/.test(ro.json().error) && !fs.existsSync(at('ro.glb')), '--scenes-readonly: 403, nothing written');
  });

  await step('copies: POST /api/scenes/<name>/copy copies a file of another scene (the same path, or as), written whole, told at once; 409 unless replace, an upload\'s paths and kinds, the source a file its scene lists, a link out, --max-upload, --scenes-readonly', async () => {
    const cp = (scene, b, o = {}) => send(o.at || UP.port, `/api/scenes/${scene}/copy`, Buffer.from(typeof b === 'string' ? b : JSON.stringify(b)), { headers: { 'Content-Type': 'application/json' } });
    const nw = rel => path.join(U, 'new one', ...rel.split('/'));
    const w = sse(UP.port, '/api/scenes/watch');
    await w.ready;
    await w.next(ev('hello'), 3000);
    const t0 = Date.now(), r = await cp('new%20one', { from: 'one', path: 'models/b c.glb' }), a = r.json();
    ok(r.status === 200 && a.ok === true && a.path === 'models/b c.glb' && a.bytes === fs.statSync(at('models/b c.glb')).size && fs.readFileSync(nw('models/b c.glb')).equals(fs.readFileSync(at('models/b c.glb'))) &&
      a.at === Math.floor(fs.statSync(nw('models/b c.glb')).mtimeMs), '200 { ok, path, bytes, at }: the same bytes at the same path in the other scene, its folder made');
    const told = await w.next(ev('scene', d => d.name === 'new one' && d.path === 'models/b c.glb'), 3000);
    ok(told && told.at - t0 < 1000 && told.data.kind === 'model' && told.data.gone === false, `the watch told at once (${told ? told.at - t0 : '-'} ms)`);
    const as = await cp('new%20one', { from: 'one', path: 'tex/a.PNG', as: 'pictures/wall.png' });
    ok(as.status === 200 && as.json().path === 'pictures/wall.png' && fs.readFileSync(nw('pictures/wall.png')).equals(fs.readFileSync(at('tex/a.PNG'))), 'as: to another path');
    const again = await cp('new%20one', { from: 'one', path: 'models/b c.glb' }), rp = await cp('new%20one', { from: 'one', path: 'data.bin', as: 'models/b c.glb', replace: true });
    ok(again.status === 409 && /replace: true/.test(again.json().error) && rp.status === 200 && fs.readFileSync(nw('models/b c.glb')).equals(fs.readFileSync(at('data.bin'))), 'there: 409; replace: true replaces it');
    const ob = await cp('new%20one', { from: 'one', path: 'originals/x.obj', as: 'x.obj' }), oo = await cp('new%20one', { from: 'one', path: 'originals/x.obj' });
    ok(ob.status === 400 && /outside originals/.test(ob.json().error) && oo.status === 200 && fs.existsSync(nw('originals/x.obj')) && !fs.existsSync(nw('x.obj')), 'a kind an upload takes only under originals/ (an OBJ): 400 elsewhere, 200 there');
    const before = tree(), bad = [];
    for (const b of [{ from: 'one', path: '../one/data.bin' }, { from: 'one', path: '.history/x.json' }, { from: 'one', path: 'layout.json' }, { from: 'one', path: 'files.json' }, { from: 'one', path: 'a\\b.glb' },
      { from: 'one', path: 'x.glb.tmp' }, { from: 'one', path: 'data.bin', as: '.hidden.bin' }, { from: 'one', path: 'data.bin', as: '../x.bin' }, { from: 'one', path: 'data.bin', as: 'layout.json' },
      { from: 'one', path: 'data.bin', as: 'notes.txt' }, { from: 'one', path: 'data.bin', as: 'a/b/c/d/e/f.bin' }, { from: 'one' }, { path: 'data.bin' }, { from: 5, path: 'data.bin' },
      { from: 'one', path: 'data.bin', as: 7 }, { from: 'one', path: 'data.bin', replace: 'yes' }, { from: 'new one', path: 'models/b c.glb' }, 'not json', '[]', 'null']) bad.push((await cp('new%20one', b)).status);
    ok(bad.every(x => x === 400) && JSON.stringify(tree()) === JSON.stringify(before), 'a source no listing shows, a target an upload may not have, the file onto itself, a bad body: 400, nothing written (' + bad.join(' ') + ')');
    const nf = [await cp('nope', { from: 'one', path: 'data.bin' }), await cp('new%20one', { from: 'nope', path: 'data.bin' }), await cp('new%20one', { from: 'bad!', path: 'data.bin' }), await cp('new%20one', { from: 'one', path: 'none.glb' }), await cp('new%20one', { from: 'one', path: 'models', as: 'm.glb' })];
    ok(nf.every(x => x.status === 404) && JSON.stringify(tree()) === JSON.stringify(before), 'no such scene (either), no such file, a folder: 404 (' + nf.map(x => x.status).join(' ') + ')');
    // a file of the scene that is a link out of its folder: not copied
    fs.writeFileSync(path.join(OUT, 'secret.bin'), 'secret'); fs.symlinkSync(path.join(OUT, 'secret.bin'), at('leak.bin'));
    const lk = await cp('new%20one', { from: 'one', path: 'leak.bin' });
    // (its log line may come a moment after the reply: waited for, 2 s at most, not read at once, which failed once on a
    // busy machine, 27 November 2026)
    for (let t0 = Date.now(); !/refused a copy from "one\/leak\.bin"/.test(UP.out) && Date.now() - t0 < 2000;) await sleep(50);
    ok(lk.status === 404 && !fs.existsSync(nw('leak.bin')) && /refused a copy from "one\/leak\.bin" \(a link out of its folder\)/.test(UP.out), 'a link out of its scene: 404, nothing copied, said in the log');
    fs.rmSync(at('leak.bin'));
    fs.writeFileSync(at('huge.bin'), bytes(MB + 1));
    const hg = await cp('new%20one', { from: 'one', path: 'huge.bin' });
    ok(hg.status === 413 && !fs.existsSync(nw('huge.bin')), 'a file over --max-upload: 413');
    fs.rmSync(at('huge.bin'));
    ok(!leftovers().length && (await cp('new%20one', { from: 'one', path: 'data.bin' }, { at: URO.port })).status === 403 && !fs.existsSync(nw('data.bin')), 'no temporary file left; --scenes-readonly: 403, nothing written');
    ok((await req('GET', '/api/scenes/new%20one/copy', { at: UP.port })).status === 405, 'GET: 405');
    ok(/scenes: new one: copied models\/b c\.glb from one\/models\/b c\.glb/.test(UP.out) && /copied models\/b c\.glb from one\/data\.bin \([\d.]+ kB\), replacing it/.test(UP.out), 'said in the log');
    w.close();
  });

  await step('duplicates: POST /api/scenes { name, from } makes a copy of a scene: every file its listing shows (each by a copy\'s rules), its saved layout as it was (locked items locked), no .history/; 404 for no such scene, 409 for a name taken, --scenes-readonly', async () => {
    const mk = (b, o = {}) => send(o.at || UP.port, '/api/scenes', Buffer.from(JSON.stringify(b)), { headers: { 'Content-Type': 'application/json' } });
    const lay = { studio: 1, items: [{ id: 'lk', src: 'models/b c.glb', lock: true }] };
    ok((await send(UP.port, '/api/scenes/one/layout', Buffer.from(JSON.stringify(lay)), { headers: { 'Content-Type': 'application/json' } })).status === 200, 'the source\'s layout saved (a locked item)');
    const src = (await req('GET', '/api/scenes/one', { at: UP.port })).json(), want = src.files.map(f => f.path).filter(p => p !== 'layout.json' && p !== 'files.json');
    const r = await mk({ name: 'one dup', from: 'one' }), a = r.json(), d = rel => path.join(U, 'one dup', ...rel.split('/'));
    ok(r.status === 201 && a.ok === true && a.name === 'one dup' && a.from === 'one' && a.files + a.failed.length === want.length, `201 { ok, name, from, files, failed }: every listed file copied or named (${a.files} copied, ${(a.failed || []).length} not)`);
    const copied = want.filter(p => !a.failed.includes(p));
    ok(copied.length > 0 && copied.every(p => fs.readFileSync(d(p)).equals(fs.readFileSync(at(p)))), 'the same bytes at the same paths');
    ok(JSON.stringify(JSON.parse(fs.readFileSync(d('layout.json'), 'utf8'))) === JSON.stringify(lay) && !fs.existsSync(d('.history')) && !leftovers().length, 'its layout as saved, the lock kept; no .history/, no temporary file');
    const st = [(await mk({ name: 'one dup', from: 'one' })).status, (await mk({ name: 'x dup', from: 'nope' })).status, (await mk({ name: 'x dup', from: 5 })).status, (await mk({ name: 'ro dup', from: 'one' }, { at: URO.port })).status];
    ok(st.join(' ') === '409 404 400 403' && !fs.existsSync(path.join(U, 'x dup')) && !fs.existsSync(path.join(U, 'ro dup')), 'a name taken: 409; no such scene: 404; a bad from: 400; --scenes-readonly: 403 (' + st.join(' ') + ')');
    ok(/scenes: one dup: a copy of one \(\d+ files/.test(UP.out), 'said in the log');
  });

  // a model's picture for the studio's Add pane (tools/studio/SPEC.md, "Pictures in the Add pane"): previews/<the model's
  // path>.jpg, at most 200 KB, listed with a kind of its own
  await step('previews: previews/ takes only a model\'s picture (.jpg, at most 200 KB, also as it streams), listed and told with its kind preview, served as a JPEG; copies by the same rule', async () => {
    const J = Buffer.concat([Buffer.from([0xff, 0xd8, 0xff, 0xe0]), bytes(6000)]), KB200 = 200 << 10;
    const w = sse(UP.port, '/api/scenes/watch');
    await w.ready;
    await w.next(ev('hello'), 3000);
    const r = await upf('previews/models/a.glb.jpg', J), a = r.json();
    ok(r.status === 200 && a.path === 'previews/models/a.glb.jpg' && a.bytes === J.length && fs.readFileSync(at('previews/models/a.glb.jpg')).equals(J), '200: a model\'s picture where it goes, its folder made');
    const told = await w.next(ev('scene', d => d.path === 'previews/models/a.glb.jpg'), 3000);
    ok(told && told.data.kind === 'preview' && told.data.gone === false, 'the watch tells it with its kind, preview');
    w.close();
    const one = (await req('GET', '/api/scenes/one', { at: UP.port })).json(), f = one.files.find(x => x.path === 'previews/models/a.glb.jpg');
    ok(!!f && f.kind === 'preview' && f.bytes === J.length && one.files.filter(x => x.kind === 'preview').length === 1 && one.files.find(x => x.path === 'models/a.glb').kind === 'model',
      'listed with its kind, preview (never image or model); its model as before: ' + JSON.stringify(f));
    const sv = await req('GET', '/scenes/one/previews/models/a.glb.jpg', { at: UP.port });
    ok(sv.status === 200 && sv.headers['content-type'] === 'image/jpeg' && sv.buf.equals(J), 'served as a JPEG');
    // a file put in previews/ by hand that is not such a picture: listed as other (never a texture)
    fs.writeFileSync(at('previews/odd.png'), bytes(20));
    const odd = (await req('GET', '/api/scenes/one', { at: UP.port })).json().files.find(x => x.path === 'previews/odd.png');
    ok(odd && odd.kind === 'other', 'a picture put in previews/ by hand that is not a .jpg: listed as other (' + (odd && odd.kind) + ')');
    fs.rmSync(at('previews/odd.png'));
    const ok2 = [await upf('previews/x.jpg', J), await upf('previews/originals/eva/eva_001.FBX.jpg', J), await upf('previews/a/b/c/d.glb.jpg', J), await upf('tex/Previews/x.jpg', J)];
    ok(ok2.every(x => x.status === 200), 'any depth up to 4 folders, and a Previews/ further down (an ordinary folder): 200 (' + ok2.map(x => x.status).join(' ') + ')');
    const before = tree(), bad = [];
    for (const p of ['previews/a.png', 'previews/a.JPG', 'previews/a.jpeg', 'previews/models/a.glb', 'previews/notes.txt', 'previews/.jpg', 'previews/a/b/c/d/e.glb.jpg', 'previews', 'Previews/x.jpg', 'PREVIEWS/models/a.glb.jpg', 'Previews/big.png']) bad.push((await upf(p, J)).status);
    ok(bad.every(x => x === 400) && JSON.stringify(tree()) === JSON.stringify(before), 'anything but a .jpg under previews/ (a PNG, .JPG, .jpeg, a model, text), too deep, and Previews/ in any other case (the same folder where case is ignored): 400, nothing written (' + bad.join(' ') + ')');
    ok(/previews\/ takes only the studio's pictures/.test((await upf('previews/a.png', J)).json().error) && /previews\/ is written in lower case/.test((await upf('Previews/x.jpg', J)).json().error), 'it says why');
    const ex = await upf('previews/exact.jpg', bytes(KB200)), b1 = await upf('previews/big1.jpg', bytes(KB200 + 1)), b2 = await upf('previews/deep/big2.jpg', bytes(3 * KB200), { chunked: true });
    ok(ex.status === 200 && b1.status === 413 && b2.status === 413 && /a picture in previews\/ is at most 200 KB/.test(b2.json().error) && !fs.existsSync(at('previews/big1.jpg')) && !fs.existsSync(at('previews/deep')) && !leftovers().length,
      `exactly 200 KB: 200; past it 413 by its Content-Length (${b1.status}) and counted as it streams (${b2.status}), in its own words; nothing left behind`);
    ok((await upf('models/big.glb', bytes(KB200 + 1))).status === 200, 'elsewhere --max-upload (1 MB here) as before');
    const cp = (b, scene = 'new%20one') => send(UP.port, `/api/scenes/${scene}/copy`, Buffer.from(JSON.stringify(b)), { headers: { 'Content-Type': 'application/json' } });
    const c1 = await cp({ from: 'one', path: 'previews/models/a.glb.jpg' }), c2 = await cp({ from: 'one', path: 'models/big.glb', as: 'previews/big.glb.jpg' }), c3 = await cp({ from: 'one', path: 'tex/a.PNG', as: 'previews/a.png' });
    ok(c1.status === 200 && fs.readFileSync(path.join(U, 'new one', 'previews', 'models', 'a.glb.jpg')).equals(J) && c2.status === 413 && /at most 200 KB/.test(c2.json().error) && c3.status === 400,
      `copies: a picture copied with it (${c1.status}); one over 200 KB (${c2.status}) or not a .jpg (${c3.status}) refused`);
  });

  // a recorded path kept as a file of its scene (tools/studio/SPEC.md, "Recorded paths", v125): recordings/<name>.json, at
  // most 4 MB, listed with a kind of its own
  await step('recordings: recordings/ takes a recording kept as a file (.json, at most 4 MB and --max-upload), listed and told with its kind recording, served as JSON; a .json anywhere else refused, another kind there by its own rules; copies by the same rule', async () => {
    const J = Buffer.from(JSON.stringify({ studio: 1, recording: 1, item: 'Box', len: 1, n: 2, k: [[0, 0, 0, 0, 0, 0, 0, 1], [1, 1, 0, 0, 0, 0, 0, 1]] }));
    const w = sse(UP.port, '/api/scenes/watch');
    await w.ready;
    await w.next(ev('hello'), 3000);
    const r = await upf('recordings/Box-1.json', J), a = r.json();
    ok(r.status === 200 && a.path === 'recordings/Box-1.json' && a.bytes === J.length && fs.readFileSync(at('recordings/Box-1.json')).equals(J), '200: a recording where it goes, its folder made');
    const told = await w.next(ev('scene', d => d.path === 'recordings/Box-1.json'), 3000);
    ok(told && told.data.kind === 'recording' && told.data.gone === false, 'the watch tells it with its kind, recording');
    w.close();
    const okd = [await upf('recordings/sub/Box 2-1.json', J), await upf('recordings/voice.wav', bytes(64))];
    ok(okd.every(x => x.status === 200), 'a folder deeper, and a sound in recordings/ by its own kind: 200 (' + okd.map(x => x.status).join(' ') + ')');
    const one = (await req('GET', '/api/scenes/one', { at: UP.port })).json(), kindAt = p => (one.files.find(x => x.path === p) || {}).kind;
    ok(kindAt('recordings/Box-1.json') === 'recording' && kindAt('recordings/sub/Box 2-1.json') === 'recording' && kindAt('recordings/voice.wav') === 'audio',
      'listed with its kind, recording (a sound there: audio): ' + [kindAt('recordings/Box-1.json'), kindAt('recordings/sub/Box 2-1.json'), kindAt('recordings/voice.wav')].join(' '));
    const sv = await req('GET', '/scenes/one/recordings/Box-1.json', { at: UP.port }), sj = await req('GET', '/scenes/one/recordings/voice.wav', { at: UP.port });
    ok(sv.status === 200 && sv.headers['content-type'] === 'application/json' && sv.buf.equals(J) && !sv.headers['content-disposition'] && sj.headers['content-type'] === 'audio/wav', 'served as JSON (' + sv.headers['content-type'] + ')');
    const before = tree(), bad = [];
    for (const p of ['recordings/a.JSON', 'recordings/a.txt', 'recordings/.a.json', 'recordings/a/b/c/d/e.json', 'data/a.json', 'a.json', 'recordings/a.json~']) bad.push((await upf(p, J)).status);
    ok(bad.every(x => x === 400) && JSON.stringify(tree()) === JSON.stringify(before), 'a .json anywhere but recordings/ (or .JSON, text, a dot file, too deep, a temporary name): 400, nothing written (' + bad.join(' ') + ')');
    ok(/recordings \(\.json\) in recordings\//.test((await upf('data/a.json', J)).json().error), 'it says where a recording goes');
    const { uploadPath, typeOf, kindAt: ka } = await import('./scenes.mjs'), u = uploadPath('recordings/a.json');
    ok(u.kind === 'recording' && u.max === 4 << 20 && !uploadPath('models/a.glb').max && typeOf('recordings/a.json') === 'application/json' && typeOf('originals/a.json') === 'application/octet-stream' && ka('originals/a.json') === 'other',
      'uploadPath: a recording at most 4 MB; typeOf: JSON; a .json elsewhere other');
    const b1 = await upf('recordings/big.json', bytes(MB + 1)), b2 = await upf('recordings/big2.json', bytes(MB + 10), { chunked: true });
    ok(b1.status === 413 && b2.status === 413 && !fs.existsSync(at('recordings/big.json')) && !leftovers().length, `past the smaller of 4 MB and --max-upload (1 MB here): 413 by its length (${b1.status}) and as it streams (${b2.status}); nothing left behind`);
    const cp = b => send(UP.port, '/api/scenes/new%20one/copy', Buffer.from(JSON.stringify(b)), { headers: { 'Content-Type': 'application/json' } });
    const c1 = await cp({ from: 'one', path: 'recordings/Box-1.json' }), c2 = await cp({ from: 'one', path: 'recordings/Box-1.json', as: 'data/Box-1.json' });
    ok(c1.status === 200 && fs.readFileSync(path.join(U, 'new one', 'recordings', 'Box-1.json')).equals(J) && c2.status === 400, `copies: a recording copied with it (${c1.status}); as a .json elsewhere refused (${c2.status})`);
    for (const p of ['recordings']) { fs.rmSync(at(p), { recursive: true, force: true }); fs.rmSync(path.join(U, 'new one', p), { recursive: true, force: true }); }   // (the steps after know the scenes without them)
  });

  // a painting kept as a file of its scene (tools/studio/SPEC.md, "Paintings", v144): paintings/<name>.json, at most 4 MB,
  // listed with the kind painting and served as JSON, as a recording is
  await step('paintings: paintings/ takes a painting kept as a file (.json, at most 4 MB and --max-upload), listed and told with its kind painting, served as JSON; a .json anywhere else refused; copies by the same rule', async () => {
    const J = Buffer.from(JSON.stringify({ studio: 1, painting: 1, strokes: [{ b: 'tube', c: '#ff0000', w: 0.01, k: [[0, 0, 0, 1], [0.1, 0, 0, 1]] }] }));
    const w = sse(UP.port, '/api/scenes/watch');
    await w.ready;
    await w.next(ev('hello'), 3000);
    const r = await upf('paintings/Painting 1-1.json', J), a = r.json();
    ok(r.status === 200 && a.path === 'paintings/Painting 1-1.json' && fs.readFileSync(at('paintings/Painting 1-1.json')).equals(J), '200: a painting where it goes, its folder made');
    const told = await w.next(ev('scene', d => d.path === 'paintings/Painting 1-1.json'), 3000);
    ok(told && told.data.kind === 'painting' && told.data.gone === false, 'the watch tells it with its kind, painting');
    w.close();
    const one = (await req('GET', '/api/scenes/one', { at: UP.port })).json(), f = one.files.find(x => x.path === 'paintings/Painting 1-1.json');
    ok(f && f.kind === 'painting', 'listed with its kind, painting');
    const sv = await req('GET', '/scenes/one/paintings/Painting%201-1.json', { at: UP.port });
    ok(sv.status === 200 && sv.headers['content-type'] === 'application/json' && sv.buf.equals(J) && !sv.headers['content-disposition'], 'served as JSON (' + sv.headers['content-type'] + ')');
    const before = tree(), bad = [];
    for (const p of ['paintings/a.JSON', 'paintings/a.txt', 'paintings/.a.json', 'paintings/a/b/c/d/e.json', 'a.json', 'paintings/a.json~']) bad.push((await upf(p, J)).status);
    ok(bad.every(x => x === 400) && JSON.stringify(tree()) === JSON.stringify(before), 'a .json elsewhere (or .JSON, text, a dot file, too deep, a temporary name): 400, nothing written (' + bad.join(' ') + ')');
    ok(/paintings \(\.json\) in paintings\//.test((await upf('data/a.json', J)).json().error), 'it says where a painting goes');
    const { uploadPath, typeOf, kindAt: ka } = await import('./scenes.mjs'), u = uploadPath('paintings/a.json');
    ok(u.kind === 'painting' && u.max === 4 << 20 && typeOf('paintings/a.json') === 'application/json' && ka('paintings/a.json') === 'painting' && ka('originals/a.json') === 'other', 'uploadPath: a painting at most 4 MB; typeOf: JSON');
    const b1 = await upf('paintings/big.json', bytes(MB + 1));
    ok(b1.status === 413 && !fs.existsSync(at('paintings/big.json')) && !leftovers().length, `past the smaller of 4 MB and --max-upload (1 MB here): 413 (${b1.status}); nothing left behind`);
    const cp = b => send(UP.port, '/api/scenes/new%20one/copy', Buffer.from(JSON.stringify(b)), { headers: { 'Content-Type': 'application/json' } });
    const c1 = await cp({ from: 'one', path: 'paintings/Painting 1-1.json' }), c2 = await cp({ from: 'one', path: 'paintings/Painting 1-1.json', as: 'data/p.json' });
    ok(c1.status === 200 && fs.readFileSync(path.join(U, 'new one', 'paintings', 'Painting 1-1.json')).equals(J) && c2.status === 400, `copies: a painting copied with it (${c1.status}); as a .json elsewhere refused (${c2.status})`);
    for (const p of ['paintings']) { fs.rmSync(at(p), { recursive: true, force: true }); fs.rmSync(path.join(U, 'new one', p), { recursive: true, force: true }); }
  });

  // a prefab (docs/agents/studio.md, "Prefabs", 7 December 2026): prefabs/<name>.json, at most 1 MB, listed with the kind
  // prefab and served as JSON; removed only into the scene's .trash/ (POST .../remove: prefabs and their pictures only,
  // never through a link, behind the password); GET /api/prefabs lists every scene's
  await step('prefabs: prefabs/ takes a prefab (.json, at most 1 MB), listed and told with its kind prefab, served as JSON; /api/scenes says prefabs; remove moves it (and its picture) into .trash/, told gone, nothing else removable (a model, a layout, .., a link, another kind), 401 without the password, 403 read only; GET /api/prefabs lists every scene\'s, each with its picture when it has one', async () => {
    const J = Buffer.from(JSON.stringify({ studio: 1, prefab: 1, name: 'Door', objects: [] })), JPG = Buffer.concat([Buffer.from([0xff, 0xd8, 0xff, 0xe0]), bytes(900)]);
    const L0 = (await req('GET', '/api/scenes', { at: UP.port })).json();
    ok(L0.prefabs === true, '/api/scenes says prefabs: true (a studio hides Save as prefab on a relay that does not)');
    const w = sse(UP.port, '/api/scenes/watch');
    await w.ready;
    await w.next(ev('hello'), 3000);
    const r = await upf('prefabs/Door.json', J), a = r.json();
    ok(r.status === 200 && a.path === 'prefabs/Door.json' && fs.readFileSync(at('prefabs/Door.json')).equals(J), '200: a prefab where it goes, its folder made');
    const told = await w.next(ev('scene', d => d.path === 'prefabs/Door.json'), 3000);
    ok(told && told.data.kind === 'prefab' && told.data.gone === false, 'the watch tells it with its kind, prefab');
    const one = (await req('GET', '/api/scenes/one', { at: UP.port })).json(), f = one.files.find(x => x.path === 'prefabs/Door.json');
    ok(f && f.kind === 'prefab', 'listed with its kind, prefab');
    const sv = await req('GET', '/scenes/one/prefabs/Door.json', { at: UP.port });
    ok(sv.status === 200 && sv.headers['content-type'] === 'application/json' && sv.buf.equals(J) && !sv.headers['content-disposition'], 'served as JSON (' + sv.headers['content-type'] + ')');
    const before = tree(), bad = [];
    for (const p of ['prefabs/a.JSON', 'prefabs/a.txt', 'prefabs/.a.json', 'prefabs/sub/a.json', 'prefab/a.json', 'prefabs/a.json~']) bad.push((await upf(p, J)).status);
    ok(bad.every(x => x === 400) && JSON.stringify(tree()) === JSON.stringify(before), 'a .json elsewhere (or .JSON, text, a dot file, a folder below prefabs/, a temporary name): 400, nothing written (' + bad.join(' ') + ')');
    ok(/prefabs \(\.json\) in prefabs\//.test((await upf('data/a.json', J)).json().error), 'it says where a prefab goes');
    const { uploadPath, typeOf, kindAt: ka } = await import('./scenes.mjs'), u = uploadPath('prefabs/a.json');
    ok(u.kind === 'prefab' && u.max === 1 << 20 && typeOf('prefabs/a.json') === 'application/json' && ka('prefabs/a.json') === 'prefab' && ka('prefabs/a/b.json') === 'other', 'uploadPath: a prefab at most 1 MB; typeOf: JSON; one in a folder below: other');
    const b1 = await upf('prefabs/big.json', bytes(MB + 1));
    ok(b1.status === 413 && !fs.existsSync(at('prefabs/big.json')) && !leftovers().length, `past the smaller of 1 MB and --max-upload (1 MB here): 413 (${b1.status}); nothing left behind`);
    ok((await upf('previews/prefabs/Door.json.jpg', JPG)).status === 200, 'its picture: previews/prefabs/Door.json.jpg, as any picture there');
    // (GET /api/prefabs: every scene's, with its scene, path, bytes and time)
    ok((await upf('prefabs/Lamp.json', J, { scene: 'new%20one' })).status === 200, 'a prefab in another scene');
    const P = (await req('GET', '/api/prefabs', { at: UP.port })).json(), names = (P.prefabs || []).map(x => x.scene + ':' + x.path).sort();
    ok(JSON.stringify(names) === JSON.stringify(['new one:prefabs/Lamp.json', 'one:prefabs/Door.json']) && P.prefabs.every(x => x.bytes === J.length && x.at > 0 && !x.url), 'GET /api/prefabs: every scene\'s, { scene, path, bytes, at } (no link from a folder): ' + JSON.stringify(names));
    // (P3: a prefab's picture beside it, previews/<its path>.jpg, given with it as pic; one without none)
    const dp = P.prefabs.find(x => x.scene === 'one'), lp = P.prefabs.find(x => x.scene === 'new one');
    ok(dp && dp.pic && dp.pic.bytes === JPG.length && dp.pic.at > 0 && !dp.pic.url && lp && !('pic' in lp), 'GET /api/prefabs: a prefab\'s picture as pic { bytes, at }, none for one without: ' + JSON.stringify([dp && dp.pic, lp && lp.pic]));
    ok((await req('POST', '/api/prefabs', { at: UP.port })).status === 405, 'POST /api/prefabs: 405');
    // (remove: into .trash/<time>/<path>, told gone, gone from the listing)
    const rm = (b, o = {}) => send(o.at || UP.port, `/api/scenes/${o.scene || 'one'}/remove`, Buffer.from(typeof b === 'string' ? b : JSON.stringify(b)), { headers: { 'Content-Type': 'application/json', ...(o.headers || {}) } });
    const d1 = await rm({ path: 'prefabs/Door.json' }), da = d1.json();
    const trashed = da.trash ? path.join(U, 'one', ...da.trash.split('/')) : '';
    ok(d1.status === 200 && da.ok === true && /^\.trash\/[^/]+\/prefabs\/Door\.json$/.test(da.trash) && !fs.existsSync(at('prefabs/Door.json')) && fs.readFileSync(trashed).equals(J), '200: moved into .trash/<time>/prefabs/Door.json, not deleted: ' + da.trash);
    const gone = await w.next(ev('scene', d => d.path === 'prefabs/Door.json' && d.gone === true), 3000);
    ok(!!gone && gone.data.kind === 'prefab', 'the watch tells it gone');
    w.close();
    const one2 = (await req('GET', '/api/scenes/one', { at: UP.port })).json();
    ok(!one2.files.some(x => x.path === 'prefabs/Door.json' || x.path.startsWith('.trash')), 'gone from the listing; .trash/ never listed');
    const tr = await req('GET', '/scenes/one/' + da.trash.split('/').map(encodeURIComponent).join('/'), { at: UP.port });
    ok(tr.status === 404, 'nothing in .trash/ is served (' + tr.status + ')');
    const d2 = await rm({ path: 'previews/prefabs/Door.json.jpg' });
    ok(d2.status === 200 && !fs.existsSync(at('previews/prefabs/Door.json.jpg')) && /^\.trash\/[^/]+\/previews\/prefabs\/Door\.json\.jpg$/.test(d2.json().trash), 'its picture likewise');
    fs.mkdirSync(at('prefabs'), { recursive: true });
    fs.writeFileSync(path.join(U, 'outside.json'), J);
    fs.symlinkSync(path.join(U, 'outside.json'), at('prefabs/Link.json'));
    const t0 = tree(), st = [];
    for (const b of [{ path: 'prefabs/Door.json' }, { path: 'models/a.glb' }, { path: 'layout.json' }, { path: 'prefabs/../layout.json' }, { path: '../one/prefabs/Lamp.json' }, { path: 'prefabs/Link.json' }, { path: 'recordings/a.json' }, { path: 'previews/models/a.glb.jpg' }, { path: 5 }]) st.push((await rm(b)).status);
    st.push((await rm('not json')).status, (await rm({ path: 'prefabs/Lamp.json' }, { scene: 'nope' })).status);
    ok(st.join() === '404,400,400,400,400,404,400,400,400,400,404' && JSON.stringify(tree()) === JSON.stringify(t0) && fs.existsSync(path.join(U, 'outside.json')) && fs.lstatSync(at('prefabs/Link.json')).isSymbolicLink(),
      'not there: 404; a model, the layout, .., a recording, a model\'s picture, not a path, not JSON: 400; a link: 404 (never followed); no such scene: 404; nothing moved (' + st.join() + ')');
    fs.rmSync(at('prefabs/Link.json')); fs.rmSync(path.join(U, 'outside.json'));
    ok((await rm({ path: 'prefabs/Lamp.json' }, { at: URO.port, scene: 'new%20one' })).status === 403 && fs.existsSync(path.join(U, 'new one', 'prefabs', 'Lamp.json')), '--scenes-readonly: 403, nothing moved');
    ok((await req('GET', '/api/scenes/one/remove', { at: UP.port })).status === 405, 'GET .../remove: 405');
    const PW = await start(['--scenes', U, '--quiet'], { COLLAB_TOKEN: 'prefabpass' + crypto.randomBytes(4).toString('hex') });
    const nr = await rm({ path: 'prefabs/Lamp.json' }, { at: PW.port, scene: 'new%20one' }), nl = await req('GET', '/api/prefabs', { at: PW.port });
    ok(nr.status === 401 && nl.status === 401 && fs.existsSync(path.join(U, 'new one', 'prefabs', 'Lamp.json')), 'with a password: remove and GET /api/prefabs 401 without it (' + nr.status + ' ' + nl.status + ')');
    PW.kill();
    ok(/scenes: one: prefabs\/Door\.json moved into \.trash\//.test(UP.out), 'said in the log');
    for (const p of ['prefabs', 'previews/prefabs', '.trash']) { fs.rmSync(at(p), { recursive: true, force: true }); fs.rmSync(path.join(U, 'new one', p), { recursive: true, force: true }); }
  });

  await step('uploads: POST /api/scenes/<name>/sound: ffmpeg (a stand-in) makes a mono MP3 at 96 kbit/s and 44.1 kHz; its failures, its limit, two at once, none at all', async () => {
    const W = bytes(40000), r = await snd('sounds/a.mp3', W), a = r.json();
    const note = ffNotes('ok').pop() || { args: [] }, args = note.args, input = args[args.indexOf('-i') + 1], out = args[args.length - 1];
    ok(r.status === 200 && a.ok === true && a.path === 'sounds/a.mp3' && a.bytes === FF_OUT.length && fs.readFileSync(at('sounds/a.mp3')).equals(FF_OUT), '200 { ok, path, bytes, at }: what ffmpeg wrote, in place');
    const has = (...x) => x.every(v => args.includes(v));
    ok(has('-nostdin', '-i') && args.join(' ').includes('-ac 1') && args.join(' ').includes('-ar 44100') && args.join(' ').includes('-b:a 96k') && args.join(' ').includes('-c:a libmp3lame'),
      'run with -nostdin, mono, 44.1 kHz, 96 kbit/s: ' + args.filter(x => !x.includes('/')).join(' '));
    ok(note.input === sha(W) && !fs.existsSync(input) && !fs.existsSync(path.dirname(input)) && path.dirname(out) === at('sounds') && /^\.upload-.*\.tmp$/.test(path.basename(out)) && !leftovers().length,
      'its input the bytes sent, in a temporary file of its own (gone after); its output a temporary dot file beside where it goes, renamed into place');
    ok((await snd('sounds/a.wav', W)).status === 400 && (await snd('notes.mp3.txt', W)).status === 400 && (await snd('../a.mp3', W)).status === 400, 'a path that is not an MP3\'s, or not a scene\'s: 400');
    ok((await snd('sounds/a.mp3', W)).status === 409 && (await snd('sounds/a.mp3', W, { replace: true })).status === 200, 'there already: 409; replace=1: 200');
    const big = await snd('sounds/big.mp3', bytes(MB + 1));
    ok(big.status === 413 && !fs.existsSync(at('sounds/big.mp3')) && !leftovers().length, 'past --max-upload: 413');
    ok(/scenes: one: wrote sounds\/a\.mp3 \(64 B|scenes: one: wrote sounds\/a\.mp3 \(0\.1 kB in [\d.]+ s\) as a mono MP3 \(40\.0 kB given, ffmpeg [\d.]+ s\)/.test(UP.out), 'said in the log');
    // ffmpeg fails: 422, its words never sent, logged shortly without the temporary paths or a query
    const F = await start(['--scenes', U, '--ffmpeg', ff('fail')]);
    const f = await snd('sounds/f.mp3', W, { at: F.port });
    await sleep(100);
    ok(f.status === 422 && /could not make an MP3/.test(f.json().error) && !/Invalid data|QSECRETQ|token/.test(f.text) && !fs.existsSync(at('sounds/f.mp3')) && !leftovers().length, 'ffmpeg exits 1: 422 in our words, nothing written');
    ok(/no MP3 for sounds\/f\.mp3 \(ffmpeg exit 1: \[in#0\] Error opening input …\?… Invalid data found/.test(F.out) && !F.out.includes('QSECRETQ') && !/relay-sound-/.test(F.out), 'logged shortly: its last line, no temporary path, no query');
    F.kill();
    const E = await start(['--scenes', U, '--ffmpeg', ff('empty'), '--quiet']);
    const e = await snd('sounds/e.mp3', W, { at: E.port });
    ok(e.status === 422 && /made nothing/.test(e.json().error) && !fs.existsSync(at('sounds/e.mp3')) && !leftovers().length, 'an empty MP3: 422');
    E.kill();
    // one that never ends: stopped after --ffmpeg-limit (1 s here); at most two at once, a third 429 with Retry-After
    const H = await start(['--scenes', U, '--ffmpeg', ff('hang'), '--ffmpeg-limit', '1', '--quiet']);
    const t0 = Date.now(), two = [snd('sounds/h1.mp3', W, { at: H.port }), snd('sounds/h2.mp3', W, { at: H.port })];
    await sleep(300);
    const third = await snd('sounds/h3.mp3', W, { at: H.port, headers: { Origin: 'https://x.github.io' } });
    ok(third.status === 429 && third.headers['retry-after'] === '5' && third.json().retry === 5 && /Retry-After/.test(third.headers['access-control-expose-headers'] || ''), 'a third at once: 429, Retry-After (exposed to another origin) and retry in the body');
    const [h1, h2] = await Promise.all(two), took = Date.now() - t0;
    const pids = ffNotes('hang').map(n => n.pid), alive = pids.filter(p => { try { process.kill(p, 0); return true; } catch { return false; } });
    ok(h1.status === 500 && h2.status === 500 && /more than 1 s/.test(h1.json().error) && took >= 1000 && took < 4000, `past the limit: 500 (${took} ms)`);
    ok(pids.length === 2 && !alive.length && !leftovers().length && !fs.existsSync(at('sounds/h1.mp3')), 'both ffmpegs stopped, nothing left behind');
    ok((await snd('sounds/h4.mp3', W, { at: H.port })).status === 500, 'room again once they are done');
    H.kill();
    // none: 501 (no ffmpeg on the PATH, --no-ffmpeg); files still taken; --scenes-readonly 403
    const N2 = await start(['--scenes', U, '--no-ffmpeg', '--quiet']);
    const n1 = await snd('sounds/n.mp3', W, { at: NOFF.port }), n2 = await snd('sounds/n.mp3', W, { at: N2.port });
    ok(n1.status === 501 && /no ffmpeg/.test(n1.json().error) && n2.status === 501 && (await req('GET', '/api/scenes', { at: N2.port })).json().ffmpeg === false, 'no ffmpeg (none on the PATH, --no-ffmpeg): 501');
    ok((await upf('sounds/n.wav', W, { at: NOFF.port })).status === 200, 'files are still taken there');
    N2.kill();
    ok((await snd('sounds/r.mp3', W, { at: URO.port })).status === 403, '--scenes-readonly: 403');
    // the options refused at the start
    const fails = await Promise.all([startFails(['--scenes', U, '--ffmpeg', ff('broken')]), startFails(['--scenes', U, '--ffmpeg', path.join(FFD, 'nope')]), startFails(['--ffmpeg', ff('ok')]),
      startFails(['--scenes', U, '--ffmpeg', ff('ok'), '--no-ffmpeg']), startFails(['--scenes', U, '--max-upload', '0']), startFails(['--scenes', U, '--ffmpeg-limit', '0']), startFails(['--app', 'ftp://x.example/'])]);
    ok(fails.every(x => x.code === 1 && !/listening/.test(x.out)) && /does not run as ffmpeg/.test(fails[0].out) && /does not run as ffmpeg/.test(fails[1].out) && /--ffmpeg goes with --scenes/.test(fails[2].out) &&
      /one or the other/.test(fails[3].out) && /--max-upload takes/.test(fails[4].out) && /--ffmpeg-limit takes/.test(fails[5].out) && /--app takes/.test(fails[6].out),
      'refused at the start, saying why: a named ffmpeg that does not run, --ffmpeg without --scenes or with --no-ffmpeg, --max-upload 0, --ffmpeg-limit 0, --app not http(s)');
  });

  await step('uploads: a real ffmpeg makes a generated stereo 48 kHz WAV a mono MP3 at 96 kbit/s and 44.1 kHz', async () => {
    let real = false;
    try { real = /ffmpeg version/.test(execFileSync('ffmpeg', ['-hide_banner', '-version'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] })); } catch { /* none here */ }
    if (!real) return console.log('  (no ffmpeg on this machine: skipped)');
    const RF = await start(['--scenes', U, '--quiet']);
    ok((await req('GET', '/api/scenes', { at: RF.port })).json().ffmpeg === true, 'found on the PATH');
    const n = 72000, data = Buffer.alloc(n * 4);
    for (let i = 0; i < n; i++) { data.writeInt16LE(Math.round(Math.sin(2 * Math.PI * 440 * i / 48000) * 12000), i * 4); data.writeInt16LE(Math.round(Math.sin(2 * Math.PI * 660 * i / 48000) * 12000), i * 4 + 2); }
    const h = Buffer.alloc(44);
    h.write('RIFF', 0); h.writeUInt32LE(36 + data.length, 4); h.write('WAVE', 8); h.write('fmt ', 12); h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(2, 22);
    h.writeUInt32LE(48000, 24); h.writeUInt32LE(48000 * 4, 28); h.writeUInt16LE(4, 32); h.writeUInt16LE(16, 34); h.write('data', 36); h.writeUInt32LE(data.length, 40);
    const r = await snd('sounds/real.mp3', Buffer.concat([h, data]), { at: RF.port });
    const mp3 = fs.existsSync(at('sounds/real.mp3')) ? fs.readFileSync(at('sounds/real.mp3')) : Buffer.alloc(0);
    // its MPEG frames, read by hand (after an ID3v2 tag): version 1, layer III, bit rate, sample rate, channel mode
    let i = mp3.subarray(0, 3).toString() === 'ID3' ? 10 + (((mp3[6] & 127) << 21) | ((mp3[7] & 127) << 14) | ((mp3[8] & 127) << 7) | (mp3[9] & 127)) : 0;
    const BR = [0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320], SR = [44100, 48000, 32000], frames = [];
    while (i + 4 <= mp3.length && mp3[i] === 0xff && (mp3[i + 1] & 0xe0) === 0xe0) {
      const ver = (mp3[i + 1] >> 3) & 3, layer = (mp3[i + 1] >> 1) & 3, br = BR[mp3[i + 2] >> 4], sr = SR[(mp3[i + 2] >> 2) & 3];
      if (ver !== 3 || layer !== 1 || !br || !sr) break;
      frames.push({ br, sr, mono: mp3[i + 3] >> 6 === 3 });
      i += Math.floor((144000 * br) / sr) + ((mp3[i + 2] >> 1) & 1);
    }
    ok(r.status === 200 && r.json().bytes === mp3.length && frames.length >= 55 && frames.every(f => f.br === 96 && f.sr === 44100 && f.mono),
      `200, an MP3 of ${frames.length} frames (1.5 s), each MPEG-1 layer III, 96 kbit/s, 44.1 kHz, mono (${mp3.length} bytes)`);
    RF.kill();
  });

  // tools/studio/push.mjs as a process of its own (the relay answers from another): { code, out }
  const pushTool = args => new Promise(resolve => {
    const p = spawn(process.execPath, [path.join(REPO, 'tools/studio/push.mjs'), ...args], { stdio: ['ignore', 'pipe', 'pipe'], env: { ...process.env, COLLAB_TOKEN: '' } });
    let out = '';
    p.stdout.on('data', d => { out += d; }); p.stderr.on('data', d => { out += d; });
    const t = setTimeout(() => p.kill(), 60000);
    p.on('exit', code => { clearTimeout(t); resolve({ code, out }); });
  });

  await step('uploads: tools/studio/push.mjs sends a folder; a file of the same size and other bytes is different there (kept; --dry says, --replace sends it), the same file skipped (by sha256)', async () => {
    const L = fs.mkdtempSync(path.join(os.tmpdir(), 'push-')), D = path.join(L, 'pushed'), A = bytes(2000), A2 = bytes(2000), B = bytes(2000);
    fs.mkdirSync(path.join(D, 'net'), { recursive: true });
    fs.writeFileSync(path.join(D, 'net', 'net.bin'), A); fs.writeFileSync(path.join(D, 'b.bin'), B);
    const there = rel => fs.readFileSync(path.join(U, 'pushed', ...rel.split('/'))), to = 'http://127.0.0.1:' + UP.port;
    try {
      const p1 = await pushTool([D, to]);
      ok(p1.code === 0 && /scene "pushed" \(new\)/.test(p1.out) && /2 to send/.test(p1.out) && there('net/net.bin').equals(A) && there('b.bin').equals(B), 'a new scene: made, both files sent');
      fs.writeFileSync(path.join(D, 'net', 'net.bin'), A2);   // (regenerated: the same size, other bytes)
      const p2 = await pushTool([D, to]);
      ok(p2.code === 0 && /0 to send .*, 1 the same there, 1 different there \(kept; --replace sends them\)/.test(p2.out) && /different there, kept: net\/net\.bin/.test(p2.out) && !/maybe/.test(p2.out) && there('net/net.bin').equals(A),
        'again with net.bin regenerated: different there (kept), b.bin the same: ' + p2.out.split('\n')[1]);
      const p3 = await pushTool([D, to, '--replace', '--dry']);
      ok(p3.code === 0 && /would send net\/net\.bin \([\d.]+ MB\), replacing$/m.test(p3.out) && !/would send b\.bin/.test(p3.out) && there('net/net.bin').equals(A), '--dry --replace: would send net.bin, replacing; not b.bin; nothing sent');
      const p4 = await pushTool([D, to, '--replace']);
      ok(p4.code === 0 && /1\/1 net\/net\.bin .* sent in [\d.]+ s, replacing$/m.test(p4.out) && there('net/net.bin').equals(A2) && there('b.bin').equals(B), '--replace: net.bin sent over the relay\'s, b.bin skipped');
      const p5 = await pushTool([D, to]);
      ok(p5.code === 0 && /0 to send .*, 2 the same there, 0 different there/.test(p5.out), 'again: both the same there');
      // (an older relay, which knows no sums: a stand-in passing every request on to this one without its query)
      fs.writeFileSync(path.join(D, 'net', 'net.bin'), A);
      const old = http.createServer((q, r) => {
        const u = new URL(q.url, 'http://x'), on = http.request({ host: '127.0.0.1', port: UP.port, method: q.method, path: /^\/api\/scenes\/[^/]+$/.test(u.pathname) ? u.pathname : q.url, headers: q.headers },
          a => { r.writeHead(a.statusCode, a.headers); a.pipe(r); });
        on.on('error', () => { r.writeHead(502); r.end(); });
        q.pipe(on);
      });
      await new Promise(res => old.listen(0, '127.0.0.1', res));
      try {
        const o1 = await pushTool([D, 'http://127.0.0.1:' + old.address().port]);
        ok(o1.code === 0 && /0 to send .*, 0 the same there, 0 different there \(kept\), 2 maybe different there \(the same size, the relay cannot say: kept; --replace sends them\)/.test(o1.out) &&
          /maybe different there \(the same size, the relay cannot say\), kept: net\/net\.bin/.test(o1.out) && there('net/net.bin').equals(A2), 'a relay without sums: both maybe different, kept: ' + o1.out.split('\n')[1]);
        const o2 = await pushTool([D, 'http://127.0.0.1:' + old.address().port, '--replace']);
        ok(o2.code === 0 && /net\/net\.bin .* sent in [\d.]+ s, replacing \(maybe different\)$/m.test(o2.out) && /b\.bin .* sent in [\d.]+ s, replacing \(maybe different\)$/m.test(o2.out) && there('net/net.bin').equals(A) && there('b.bin').equals(B),
          'and with --replace: both sent, replacing (maybe different)');
      } finally { old.close(); }
    } finally { fs.rmSync(L, { recursive: true, force: true }); }
  });

  await step('uploads: GET /upload redirects to the studio\'s Upload pane (the relay\'s own app, else --app with this relay\'s wss:// address); no password asked, the query never passed on', async () => {
    const loc = async (at, p = '/upload', headers = {}) => { const r = await req('GET', p, { at, headers }); return r.status === 302 ? r.headers.location : 'status ' + r.status; };
    ok(await loc(port) === '/#studio&upload' && await loc(port, '/upload/') === '/#studio&upload' && await loc(port, '/upload?token=QSECRETQ') === '/#studio&upload', 'serving the app (--static): /#studio&upload (also /upload/; a query dropped)');
    const enc = s => encodeURIComponent(s);
    ok(await loc(UP.port) === `https://stories.lbi-netmed.com/#studio&upload&relay=${enc('ws://127.0.0.1:' + UP.port)}`, 'not serving it: the app\'s public address, with ws://<Host>');
    ok(await loc(UP.port, '/upload', { Host: 'relay.example.org', 'X-Forwarded-Proto': 'https' }) === `https://stories.lbi-netmed.com/#studio&upload&relay=${enc('ws://relay.example.org')}`, 'without --proxy X-Forwarded-Proto is ignored');
    const P = await start(['--scenes', U, '--quiet', '--proxy', '--app', 'https://x.github.io/app'], { COLLAB_TOKEN: 'uploadpass' + crypto.randomBytes(4).toString('hex') });
    ok(await loc(P.port, '/upload?token=QSECRETQ', { Host: 'Relay.Example.org', 'X-Forwarded-Proto': 'https' }) === `https://x.github.io/app/#studio&upload&relay=${enc('wss://relay.example.org')}`,
      '--app (a folder: /), behind --proxy its X-Forwarded-Proto https: wss://; with a password, none asked; the query dropped');
    ok(await loc(P.port, '/upload', { Host: 'relay.example.org:8787', 'X-Forwarded-Proto': 'http' }) === `https://x.github.io/app/#studio&upload&relay=${enc('ws://relay.example.org:8787')}`, 'X-Forwarded-Proto http: ws://');
    P.kill();
    const P2 = await start(['--scenes', U, '--quiet', '--proxy', '2', '--origin', 'https://a.example', '--app', 'https://b.example/index.html']);
    ok(await loc(P2.port, '/upload', { Host: 'r.example', 'X-Forwarded-Proto': 'https, http' }) === `https://b.example/index.html#studio&upload&relay=${enc('wss://r.example')}`, '--proxy 2: the second from the right; --app a page kept as it is');
    P2.kill();
    const P3 = await start(['--quiet', '--origin', 'https://a.example']);
    ok((await loc(P3.port)).startsWith('https://a.example/#studio&upload&relay='), 'no --app: the --origin\'s address');
    P3.kill();
    const bad = [await loc(UP.port, '/upload', { Host: 'evil.example/x' }), await loc(UP.port, '/upload', { Host: 'a b' })];
    ok(bad.every(x => x === 'status 400') && (await req('POST', '/upload', { at: UP.port })).status === 405, 'a Host that is not one: 400; POST: 405');
  });

  // ---- the scenes in Cloudflare R2 (--scenes r2; relay/README.md, "Scenes in Cloudflare R2"): the same steps as the
  // folder's above, against the stand-in S3 (relay/s3fake.mjs: it checks every signature, so a broken signer fails here)
  // on another port, so every signed link is another origin's. First relay/test-r2.mjs: the signer against AWS's examples
  await step('R2: the signer against AWS\'s published Signature Version 4 examples, byte for byte, and the client against the stand-in (relay/test-r2.mjs)', async () => {
    let out = '', code = 0;
    try { out = execFileSync(process.execPath, [path.join(HERE, 'test-r2.mjs')], { encoding: 'utf8', timeout: 60000 }); } catch (err) { code = err.status; out = String(err.stdout); }
    const m = /(\d+) checks passed, (\d+) failed/.exec(out);
    ok(code === 0 && m && +m[1] >= 36 && m[2] === '0', 'relay/test-r2.mjs: ' + (m ? m[0] : out.slice(-300)));
  });
  const { startFake, STUDIO_CORS } = await import('./s3fake.mjs');
  const { typeOf } = await import('./scenes.mjs');
  const R2KEY = 'RELAYTESTKEYID', R2SECRET = 'relay-test-secret-' + crypto.randomBytes(6).toString('hex');
  const S3 = await startFake({ bucket: 'scenes', keys: { [R2KEY]: R2SECRET } });
  const R2ENV = { R2_ENDPOINT: S3.url, R2_ACCESS_KEY_ID: R2KEY, R2_SECRET_ACCESS_KEY: R2SECRET, R2_BUCKET: 'scenes', R2_PREFIX: 'studio', R2_POLL: '1',
    R2_ACCOUNT_ID: '', R2_JURISDICTION: '', R2_LINK_TTL: '' };
  const PFX = 'studio/', obj = rel => S3.objects.get(PFX + rel), seed = (rel, data) => S3.put(PFX + rel, data, { type: typeOf(rel) });
  for (const [rel, data] of [['alpha/model.glb', GLB], ['alpha/Model2.GLTF', '{"asset":{"version":"2.0"}}'], ['alpha/rig.FBX', bytes(300)], ['alpha/tex/wall.PNG', bytes(40)],
    ['alpha/tex/photo.jpeg', bytes(50)], ['alpha/sounds/tone.wav', TONE], ['alpha/sounds/birds.MP3', bytes(70)], ['alpha/data.bin', bytes(16)], ['alpha/notes.txt', 'notes'],
    ['alpha/deep/a/b/c/ok.glb', bytes(10)], ['alpha/deep/a/b/c/d/too-deep.glb', bytes(10)], ['alpha/layout.json', JSON.stringify(ALPHA)], ['alpha/files.json', '{"stale":true}'],
    ['alpha/.hidden', 'x'], ['alpha/.history/layout-old.json', '{}'], ['alpha/x.tmp', 'x'], ['alpha/y~', 'x'], ['alpha/z.part', 'x'], ['alpha/a//b.glb', 'x'], ['beta/a.ogg', bytes(30)],
    ['with space/x.webm', bytes(20)], ['bad!/x.glb', 'x'], ['-dash/x.glb', 'x'], ['watch/x.glb', 'x'], ['.git/x', 'x'], ['readme.txt', 'x']]) seed(rel, data);
  S3.put('elsewhere/x.glb', 'not under the prefix');
  const R2_FILES = ALPHA_FILES.filter(([p]) => p !== 'link.wav');
  const RR = await start(['--scenes', 'r2', '--ffmpeg', ff('ok'), '--max-upload', '1'], R2ENV);
  const rget = (p, o = {}) => req(o.method || 'GET', p, { at: RR.port, headers: o.headers || {}, body: o.body });
  const r2tmp = () => fs.readdirSync(os.tmpdir()).filter(n => n.startsWith('relay-r2-')).length, tmp0 = r2tmp();
  const said = async (re, ms = 5000) => { for (const end = Date.now() + ms; Date.now() < end; await sleep(50)) if (re.test(RR.out)) return true; return false; };
  const noLeak = out => !out.includes(R2SECRET) && !/X-Amz-(Signature|Credential)/.test(out);

  await step('R2 (--scenes r2): the start lists the bucket and checks its CORS rule; /api/ping, the list and one scene by the same listing rules, each file with its signed link', async () => {
    ok(await said(/Scenes for the studio \(#studio\) from the R2 bucket scenes, under studio\/: 3 \(alpha, beta, with space\); the studio saves their layouts there/) &&
      await said(/R2 CORS \(as a page at https:\/\/stories\.lbi-netmed\.com meets it\): download with a range yes, upload yes; a page sent there by the relay's redirect from another origin \(Origin: null\) yes; it exposes ETag/),
      'the start lines: the bucket, its scenes, and its CORS rule as a page meets it');
    ok(await said(/R2 upload links: taken with their type, length and If-None-Match signed; a second upload to the same new name refused \(412 PreconditionFailed\)/) &&
      !S3.keys().some(k => k.includes('.put-check-')), 'the start tries an upload link as a page gets one (and again: refused), and removes what it put');
    ok((await rget('/api/ping')).json().scenes === true, '/api/ping: scenes: true');
    const l = (await rget('/api/scenes')).json();
    ok(l.scenes.map(s => s.name).join('|') === 'alpha|beta|with space' && l.store === 'r2' && l.direct === true && l.linkTtl === 43200 && l.save === true && l.upload === true,
      'GET /api/scenes: alpha, beta and "with space" (bad!, -dash, watch, .git, a key at the top and one outside the prefix left out); store r2, direct, linkTtl 12 h: ' + JSON.stringify({ ...l, scenes: l.scenes.map(s => s.name) }));
    const a = l.scenes[0], b = l.scenes[1];
    ok(Object.keys(a).sort().join() === 'at,bytes,files,layout,name' && a.files === R2_FILES.length && a.layout === true && b.layout === false && b.files === 1 && b.bytes === 30 &&
      a.bytes === R2_FILES.reduce((n, [p]) => n + obj('alpha/' + p).body.length, 0) && a.at === Math.max(...R2_FILES.map(([p]) => obj('alpha/' + p).at)), 'each { name, files, bytes, at, layout }, as a folder\'s');
    ok((RR.out.match(/left out the folder "bad!"/g) || []).length === 1 && /left out the folder "-dash"/.test(RR.out) && /left out the folder "watch"/.test(RR.out), 'a name that cannot be a scene\'s said once');
    const one = (await rget('/api/scenes/alpha')).json();
    ok(Object.keys(one).join() === 'name,files,layout,layoutAt,save,linkTtl' && JSON.stringify(one.files.map(f => [f.path, f.kind])) === JSON.stringify(R2_FILES),
      'GET /api/scenes/alpha: its files sorted with their kinds (not layout.json, files.json, dot files, .history/, temporary files, an empty part, too deep): ' + one.files.map(f => f.path).join(' '));
    ok(one.files.every(f => Object.keys(f).join() === 'path,bytes,at,kind,url' && f.bytes === obj('alpha/' + f.path).body.length && f.at === obj('alpha/' + f.path).at && f.url.startsWith(S3.url + '/scenes/studio/alpha/') && /X-Amz-Signature=[0-9a-f]{64}$/.test(f.url)) &&
      JSON.stringify(one.layout) === JSON.stringify(ALPHA) && one.layoutAt === obj('alpha/layout.json').at, 'each file { path, bytes, at, kind, url } (a signed link to the stand-in); the layout parsed, layoutAt its time');
    const g = one.files.find(f => f.path === 'model.glb'), t = one.files.find(f => f.path === 'sounds/tone.wav');
    const gr = await fetch(g.url, { headers: { Origin: 'https://x.github.io' } }), rr = await fetch(t.url, { headers: { Range: 'bytes=10-19' } });
    ok(gr.status === 200 && Buffer.from(await gr.arrayBuffer()).equals(GLB) && gr.headers.get('content-type') === 'model/gltf-binary' && gr.headers.get('access-control-allow-origin') === '*' &&
      rr.status === 206 && Buffer.from(await rr.arrayBuffer()).equals(TONE.subarray(10, 20)) && (await fetch(g.url, { headers: { 'If-None-Match': gr.headers.get('etag') } })).status === 304,
      'a link fetched from the stand-in: its bytes and type, CORS, a range (206), its ETag (304)');
    const sp = (await rget('/api/scenes/with%20space')).json();
    ok(sp.files[0].kind === 'audio' && (await fetch(sp.files[0].url)).status === 200 && (await rget('/api/scenes/beta')).json().layout === null, 'a name with a space (its link works), a scene without layout.json');
    const s = [];
    for (const p of ['/api/scenes/nope', '/api/scenes/bad!', '/api/scenes/%2e%2e', '/api/scenes/alpha%2Fsounds', '/api/scenes/%E0%A4%A', '/api/scenes/alpha/x']) s.push((await rget(p)).status);
    ok(s.every(x => x === 404), 'no such scene and the rest: 404 (' + s.join(' ') + ')');
  });

  await step('R2: GET /scenes/<name>/<path> redirects (302, no-store, CORS) to a signed link the stand-in takes; the same refusals; no link in any log line', async () => {
    const r = await rget('/scenes/alpha/model.glb?v=1', { headers: { Origin: 'https://x.github.io' } }), loc = r.headers.location || '';
    ok(r.status === 302 && loc.startsWith(S3.url + '/scenes/studio/alpha/model.glb?X-Amz-Algorithm=') && r.headers['cache-control'] === 'no-store' && r.headers['access-control-allow-origin'] === '*',
      '302 to the file\'s signed link, Cache-Control: no-store, CORS');
    const f = await fetch(loc);
    ok(f.status === 200 && Buffer.from(await f.arrayBuffer()).equals(GLB), 'the link: the file\'s bytes');
    const h = await rget('/scenes/alpha/sounds/tone.wav', { method: 'HEAD' }), lay = await rget('/scenes/alpha/layout.json'), sp = await rget('/scenes/with%20space/x.webm');
    ok(h.status === 302 && lay.status === 302 && JSON.parse(await (await fetch(lay.headers.location)).text()).studio === 1 && sp.status === 302 && (await fetch(sp.headers.location)).status === 200,
      'HEAD, the scene\'s layout.json (as a folder serves it) and a name with a space: 302 to links that work');
    const s = [];
    for (const p of ['/scenes/alpha/../beta/a.ogg', '/scenes/alpha/%2e%2e/beta/a.ogg?token=QSECRETQ', '/scenes/alpha/sounds%5Ctone.wav', '/scenes/alpha/tone%00.wav', '/scenes/alpha/.hidden', '/scenes/alpha/.history/layout-old.json',
      '/scenes/alpha/deep/a/b/c/d/too-deep.glb', '/scenes/alpha/x.tmp', '/scenes/alpha/files.json', '/scenes/bad!/x.glb', '/scenes/nope/x.glb', '/scenes/alpha/', '/scenes/alpha/tex', '/scenes/alpha/nothing.glb']) s.push((await rget(p)).status);
    ok(s.every(x => x === 404), '.., backslashes, NUL, dot files, .history/, too deep, temporary files, files.json, no such scene, a folder, no such file: 404 (' + s.join(' ') + ')');
    ok((await rget('/scenes/alpha/model.glb', { method: 'POST', body: 'x' })).status === 405, 'POST to a file: 405');
    await sleep(100);
    ok(noLeak(RR.out) && /refused "\/scenes\/alpha\/\.\.\/beta\/a\.ogg" \(out of its folder\)/.test(RR.out) && !RR.out.includes('QSECRETQ'), 'refusals said by their path; no signed link, no secret in the log');
  });

  await step('R2: POST /api/scenes/<name>/layout writes layout.json into the bucket, the old one into .history/ (20 kept); bad, too big, unknown refused; --scenes-readonly', async () => {
    const save = (name, body, at = RR.port) => req('POST', `/api/scenes/${encodeURIComponent(name)}/layout`, { at, body, headers: { 'Content-Type': 'application/json' } });
    const L = n => ({ studio: 1, scene: 'beta', saved: new Date().toISOString(), n, objects: [{ id: 'a' + n, name: 'X', file: 'a.ogg', p: [n, 0, 0] }], cubes: [], sounds: [] });
    const hist = () => S3.keys().filter(k => k.startsWith(PFX + 'beta/.history/'));
    const r1 = await save('beta', L(1)), a1 = r1.json(), o1 = obj('beta/layout.json');
    ok(r1.status === 200 && a1.ok === true && a1.bytes === o1.body.length && a1.at === o1.at && o1.type === 'application/json' && !hist().length &&
      /^\{\n  "studio": 1,\n[\s\S]*\n  "objects": \[\n    \{"id":"a1",/.test(o1.body.toString()), 'the first save: { ok, at, bytes }, laid out a field a line, application/json, no history yet');
    const r2 = await save('beta', L(2)), h1 = hist();
    ok(r2.status === 200 && h1.length === 1 && /\/\.history\/layout-\d{4}-\d\d-\d\dT\d\d-\d\d-\d\d\.\d{3}Z\.json$/.test(h1[0]) && JSON.parse(S3.objects.get(h1[0]).body).n === 1, 'the second: the first copied into .history/layout-<time>.json');
    const one = (await rget('/api/scenes/beta')).json();
    ok(one.layout.n === 2 && one.layoutAt === r2.json().at, 'GET gives the saved layout and its time (the listing\'s, as the save said)');
    for (let n = 3; n <= 24; n++) await save('beta', L(n));
    const ns = hist().map(k => JSON.parse(S3.objects.get(k).body).n).sort((x, y) => x - y);
    ok(ns.length === 20 && ns[0] === 4 && ns[19] === 23 && JSON.parse(obj('beta/layout.json').body).n === 24, '24 saves: the newest 20 before the last kept (' + ns[0] + ' to ' + ns[19] + ')');
    const all = await Promise.all([25, 26, 27, 28, 29].map(n => save('beta', L(n))));
    ok(all.every(x => x.status === 200) && JSON.parse(obj('beta/layout.json').body).n >= 25 && hist().length === 20, 'five at once: one at a time');
    const before = obj('beta/layout.json').body.toString(), bad = [];
    for (const b of ['not json', '[1]', '{"studio":2}', '{}', 'null']) bad.push((await save('beta', b)).status);
    let tb;
    try { tb = (await save('beta', JSON.stringify({ studio: 1, pad: 'x'.repeat(2 << 20) }))).status; } catch { tb = 'cut'; }
    ok(bad.every(x => x === 400) && tb === 413 && (await save('nope', L(1))).status === 404 && (await save('bad!', L(1))).status === 404 && obj('beta/layout.json').body.toString() === before,
      'not a layout: 400; over 2 MB: 413; no such scene: 404; nothing changed (' + bad.join(' ') + ' ' + tb + ')');
    const RO = await start(['--scenes', 'r2', '--scenes-readonly', '--quiet'], R2ENV);
    const ro = await save('beta', L(99), RO.port);
    ok(ro.status === 403 && /--scenes-readonly/.test(ro.json().error) && obj('beta/layout.json').body.toString() === before && (await req('GET', '/api/scenes', { at: RO.port })).json().direct === false,
      '--scenes-readonly: 403, nothing written, no direct uploads');
    RO.kill();
  });

  await step('R2: the watch: hello; a change made straight in the bucket told within R2_POLL (no settling: an object lands whole); a saved layout and an upload at once; a new scene; nothing for .history/, dot or temporary files', async () => {
    const w = sse(RR.port, '/api/scenes/watch');
    await w.ready;
    const hello = await w.next(ev('hello'), 3000);
    ok(w.status === 200 && hello?.data.scenes.map(s => s.name).join('|') === 'alpha|beta|with space', 'hello { scenes } at once');
    await sleep(300);
    const t0 = Date.now();
    seed('beta/new.glb', 'x'); seed('beta/a.ogg', bytes(40)); S3.del(PFX + 'alpha/notes.txt'); seed('beta/.x.tmp', 'x'); seed('beta/y.part', 'x'); seed('beta/.history/extra.json', 'x');
    const [e1, e2, e3] = await Promise.all([w.next(ev('scene', d => d.path === 'new.glb')), w.next(ev('scene', d => d.path === 'a.ogg')), w.next(ev('scene', d => d.path === 'notes.txt'))]);
    ok(JSON.stringify(e1?.data) === '{"name":"beta","path":"new.glb","kind":"model","gone":false}' && JSON.stringify(e2?.data) === '{"name":"beta","path":"a.ogg","kind":"audio","gone":false}' &&
      JSON.stringify(e3?.data) === '{"name":"alpha","path":"notes.txt","kind":"other","gone":true}' && e1.at - t0 < 3000, `added, changed and removed in the bucket: scene { name, path, kind, gone } within R2_POLL (1 s here; ${e1 ? e1.at - t0 : '-'} ms)`);
    const t1 = Date.now(), s = await req('POST', '/api/scenes/beta/layout', { at: RR.port, body: { studio: 1, scene: 'beta', objects: [] } }), lay = await w.next(ev('layout'));
    ok(JSON.stringify(lay?.data) === JSON.stringify({ name: 'beta', at: s.json().at }) && lay.at - t1 < 900, `a save: layout { name, at } at once (${lay ? lay.at - t1 : '-'} ms)`);
    seed('gamma/g.mp3', 'x');
    const sc = await w.next(ev('scenes')), g = await w.next(ev('scene', d => d.name === 'gamma'));
    ok(sc?.data.scenes.map(x => x.name).join('|') === 'alpha|beta|gamma|with space' && g?.data.path === 'g.mp3', 'a new scene: scenes { scenes }, and its file');
    S3.del(PFX + 'beta/layout.json');
    const gone = await w.next(ev('layout'));
    ok(gone?.data.name === 'beta' && gone.data.gone === true && gone.data.at === null, 'layout.json removed: layout { name, at: null, gone: true }');
    S3.del(PFX + 'gamma/g.mp3');
    ok((await w.next(ev('scenes')))?.data.scenes.length === 3, 'a scene emptied: scenes { scenes } without it');
    await sleep(1500);
    ok(!w.events.some(e => e.event === 'scene' && /(^|\/)\.|\.part$|\.tmp$/.test(e.data.path)), 'nothing for .history/, dot files or temporary files');
    w.close();
  });

  await step('R2: uploads through the relay: a scene made (a hidden marker keeps it), files put into the bucket (409 unless replace=1, the path rules, the size counted as it streams), told at once; nothing left behind', async () => {
    const make = (b, at = RR.port) => send(at, '/api/scenes', Buffer.from(JSON.stringify(b)), { headers: { 'Content-Type': 'application/json' } });
    const w = sse(RR.port, '/api/scenes/watch');
    await w.ready; await w.next(ev('hello'), 3000);
    const m = await make({ name: 'new one' });
    ok(m.status === 201 && JSON.stringify(m.json()) === '{"ok":true,"name":"new one"}' && !!obj('new one/.scene') && (await rget('/api/scenes/new%20one')).json().files.length === 0, '201, its marker (.scene, never listed) in the bucket');
    ok(!!(await w.next(ev('scenes', d => d.scenes.some(x => x.name === 'new one')), 3000)), 'the watch told');
    seed('afile', 'x');
    ok((await make({ name: 'new one' })).status === 409 && (await make({ name: 'afile' })).status === 409 && (await make({ name: 'bad!' })).status === 400, 'a scene of that name, or an object at the top by it: 409; a bad name: 400');
    const upr = (p, body, o = {}) => send(o.at || RR.port, `/api/scenes/${o.scene || 'new%20one'}/file?path=${encodeURIComponent(p)}${o.replace ? '&replace=1' : ''}`, body, o);
    const A = bytes(5000), B = bytes(3000), t0 = Date.now(), r = await upr('models/a.glb', A), a = r.json();
    ok(r.status === 200 && a.ok === true && a.path === 'models/a.glb' && a.bytes === 5000 && a.at === obj('new one/models/a.glb').at && obj('new one/models/a.glb').body.equals(A) &&
      obj('new one/models/a.glb').type === 'model/gltf-binary', '200 { ok, path, bytes, at }: the bytes into the bucket, with its type');
    const told = await w.next(ev('scene', d => d.path === 'models/a.glb'), 3000);
    ok(told && told.at - t0 < 1000, `the watch told at once (${told ? told.at - t0 : '-'} ms)`);
    ok((await upr('models/a.glb', B)).status === 409 && obj('new one/models/a.glb').body.equals(A) && (await upr('models/a.glb', B, { replace: true })).status === 200 && obj('new one/models/a.glb').body.equals(B), 'there: 409; replace=1: replaced');
    seed('new one/tex/dir.png/x.png', 'x');
    ok((await upr('tex/dir.png', Buffer.from('x'), { replace: true })).status === 409 && (await upr('models/a.glb/x.glb', Buffer.from('x'))).status === 409, 'a folder of that name, or a file where a folder of the path should be: 409');
    const bad = [];
    for (const p of ['', '../x.glb', '.hidden.glb', '.history/x.glb', 'a\\b.glb', 'a//b.glb', 'x.glb.tmp', 'layout.json', 'notes.txt', 'con.glb', 'a/b/c/d/e/f.glb']) bad.push((await upr(p, Buffer.from('x'))).status);
    ok(bad.every(x => x === 400) && (await upr('a.glb', Buffer.from('x'), { scene: 'nope' })).status === 404, 'the path rules: 400; no such scene: 404 (' + bad.join(' ') + ')');
    const keys0 = S3.keys().length, exact = await upr('big/exact.bin', bytes(MB)), b1 = await upr('big2/x.bin', bytes(MB + 1)), b2 = await upr('big3/x.bin', bytes(3 * MB), { chunked: true });
    ok(exact.status === 200 && obj('new one/big/exact.bin').body.length === MB && b1.status === 413 && b2.status === 413 && S3.keys().length === keys0 + 1, `exactly 1 MB: 200; past it 413 by Content-Length (${b1.status}) and as it streams (${b2.status}); nothing of those in the bucket`);
    const s = net.connect(RR.port, '127.0.0.1');
    await new Promise(x => s.once('connect', x));
    s.write('POST /api/scenes/new%20one/file?path=cut%2Fx.glb HTTP/1.1\r\nHost: x\r\nContent-Length: 100000\r\n\r\n');
    s.write(bytes(30000));
    await sleep(300); s.destroy(); await sleep(500);
    ok(!obj('new one/cut/x.glb') && r2tmp() === tmp0 && /an upload of cut\/x\.glb was cut short \(30000 bytes came\)/.test(RR.out), 'cut short: nothing in the bucket, its temporary folder gone, said in the log');
    const [x1, x2] = await Promise.all([upr('race.glb', bytes(200000)), upr('race.glb', bytes(200000))]);
    ok([x1.status, x2.status].sort().join() === '200,409', `two at once to one new name: one 200, one 409 (${x1.status} ${x2.status})`);
    ok(/scenes: new one: wrote models\/a\.glb into the bucket \(5\.0 kB/.test(RR.out) && r2tmp() === tmp0, 'said in the log; no temporary folder left');
    w.close();
  });

  await step('R2: POST .../copy copies a file of another scene inside the bucket (CopyObject, its x-amz-copy-source signed in the header: nothing passes through the relay), told at once; 409 unless replace, an upload\'s paths and kinds, a source not there', async () => {
    const cp = (scene, b) => send(RR.port, `/api/scenes/${scene}/copy`, Buffer.from(JSON.stringify(b)), { headers: { 'Content-Type': 'application/json' } });
    const w = sse(RR.port, '/api/scenes/watch');
    await w.ready; await w.next(ev('hello'), 3000);
    const n0 = S3.requests.length, t0 = Date.now(), r = await cp('new%20one', { from: 'alpha', path: 'tex/wall.PNG' }), a = r.json(), mine = S3.requests.slice(n0);
    const cq = mine.find(q => q.method === 'PUT' && q.headers['x-amz-copy-source']);
    ok(r.status === 200 && a.ok === true && a.path === 'tex/wall.PNG' && !!obj('new one/tex/wall.PNG') && obj('new one/tex/wall.PNG').body.equals(obj('alpha/tex/wall.PNG').body) && a.bytes === 40 &&
      a.at === obj('new one/tex/wall.PNG').at && obj('new one/tex/wall.PNG').type === obj('alpha/tex/wall.PNG').type, '200 { ok, path, bytes, at }: the object copied in the bucket, with its type');
    ok(!!cq && cq.auth === 'header' && /SignedHeaders=[^,]*x-amz-copy-source/.test(cq.headers.authorization) && cq.status === 200 && cq.headers['x-amz-copy-source'] === '/scenes/studio/alpha/tex/wall.PNG' &&
      !mine.some(q => q.method === 'GET' && q.url.startsWith('/scenes/studio/alpha/tex/wall.PNG')), 'by CopyObject, its x-amz-copy-source signed in the header; nothing of it fetched by the relay');
    const told = await w.next(ev('scene', d => d.name === 'new one' && d.path === 'tex/wall.PNG'), 3000);
    ok(told && told.at - t0 < 1000, `the watch told at once (${told ? told.at - t0 : '-'} ms)`);
    const again = await cp('new%20one', { from: 'alpha', path: 'tex/wall.PNG' }), rp = await cp('new%20one', { from: 'alpha', path: 'tex/photo.jpeg', as: 'tex/wall.PNG', replace: true });
    ok(again.status === 409 && rp.status === 200 && obj('new one/tex/wall.PNG').body.equals(obj('alpha/tex/photo.jpeg').body), 'there: 409; replace: true replaces it');
    const nt = await cp('new%20one', { from: 'alpha', path: 'tex/photo.jpeg', as: 'pic.txt' }), no2 = await cp('new%20one', { from: 'alpha', path: 'tex/photo.jpeg', as: 'originals/pic.txt' });
    ok(nt.status === 400 && /outside originals/.test(nt.text) && no2.status === 200 && !!obj('new one/originals/pic.txt') && obj('new one/originals/pic.txt').body.equals(obj('alpha/tex/photo.jpeg').body),
      'a kind an upload takes only under originals/ (by the path it goes to): 400 elsewhere, 200 there (' + nt.status + ' ' + no2.status + ')');
    const keys0 = S3.keys().length, st = [];
    for (const b of [{ from: 'alpha', path: 'layout.json' }, { from: 'alpha', path: '.history/layout-old.json' }, { from: 'alpha', path: 'x.tmp' }, { from: 'alpha', path: 'data.bin', as: '../x.bin' }]) st.push((await cp('new%20one', b)).status);
    for (const [sc, b] of [['nope', { from: 'alpha', path: 'data.bin' }], ['new%20one', { from: 'nope', path: 'data.bin' }], ['new%20one', { from: 'alpha', path: 'none.glb' }]]) st.push((await cp(sc, b)).status);
    ok(st.join() === '400,400,400,400,404,404,404' && S3.keys().length === keys0, 'what no listing shows, a target an upload may not have: 400; no such scene or file: 404; nothing copied (' + st.join() + ')');
    ok(/scenes: new one: copied tex\/wall\.PNG from alpha\/tex\/wall\.PNG in the bucket/.test(RR.out) && noLeak(RR.out), 'said in the log, no signed link or key in it');
    w.close();
  });

  await step('R2: direct uploads: .../put gives a signed PUT (its type, length and If-None-Match signed) the stand-in takes from a page\'s origin; .../done looks and tells the watch at once; the checks; a folder relay answers 501', async () => {
    const api = (what, q, at = RR.port, scene = 'new%20one') => req('POST', `/api/scenes/${scene}/${what}?${q}`, { at });
    const w = sse(RR.port, '/api/scenes/watch');
    await w.ready; await w.next(ev('hello'), 3000);
    const p = await api('put', 'path=models%2Fb.glb&size=4'), pj = p.json();
    ok(p.status === 200 && pj.url.startsWith(S3.url + '/scenes/studio/new%20one/models/b.glb?') && JSON.stringify(pj.headers) === '{"Content-Type":"model/gltf-binary","If-None-Match":"*"}' && pj.path === 'models/b.glb' && pj.expires === 3600,
      'put: { url, headers (its type, If-None-Match: *), path, expires }');
    const pre = await fetch(pj.url, { method: 'OPTIONS', headers: { Origin: 'https://x.github.io', 'Access-Control-Request-Method': 'PUT', 'Access-Control-Request-Headers': 'content-type,if-none-match' } });
    const up = await fetch(pj.url, { method: 'PUT', headers: { ...pj.headers, Origin: 'https://x.github.io' }, body: Buffer.from('glTF') });
    ok(pre.status === 200 && up.status === 200 && up.headers.get('access-control-allow-origin') === '*' && obj('new one/models/b.glb').body.toString() === 'glTF' && obj('new one/models/b.glb').type === 'model/gltf-binary',
      'the page\'s preflight and its PUT, straight into the bucket');
    const t0 = Date.now(), d = await api('done', 'path=models%2Fb.glb&size=4'), told = await w.next(ev('scene', x => x.path === 'models/b.glb'), 3000);
    ok(d.status === 200 && JSON.stringify(Object.keys(d.json())) === '["ok","path","bytes","at"]' && d.json().bytes === 4 && d.json().at === obj('new one/models/b.glb').at && told && told.at - t0 < 1000,
      `done: { ok, path, bytes, at }; the watch told at once (${told ? told.at - t0 : '-'} ms)`);
    const again = await api('put', 'path=models%2Fb.glb&size=4'), rep = (await api('put', 'path=models%2Fb.glb&size=5&replace=1')).json();
    const up2 = await fetch(rep.url, { method: 'PUT', headers: rep.headers, body: Buffer.from('glTF2') });
    ok(again.status === 409 && !('If-None-Match' in rep.headers) && up2.status === 200 && obj('new one/models/b.glb').body.toString() === 'glTF2', 'there: 409; replace=1: a link without If-None-Match, which replaces it');
    const big = (await api('put', 'path=models%2Fc.glb&size=4')).json();
    const wrongSize = await fetch(big.url, { method: 'PUT', headers: big.headers, body: Buffer.from('glTF and more') }), wrongType = await fetch(big.url, { method: 'PUT', headers: { ...big.headers, 'Content-Type': 'text/html' }, body: Buffer.from('glTF') });
    const nothing = await api('done', 'path=models%2Fc.glb');
    ok(wrongSize.status === 403 && wrongType.status === 403 && !obj('new one/models/c.glb') && nothing.status === 400 && /nothing came/.test(nothing.json().error), 'a body of another size or type: refused by the bucket (403); done then: 400');
    const s = [await api('put', 'path=x.glb&size=' + (MB + 1)), await api('put', 'path=x.glb'), await api('put', 'path=..%2Fx.glb&size=1'), await api('put', 'path=notes.txt&size=1'), await api('put', 'path=x.glb&size=-1'),
      await api('put', 'path=x.glb&size=1', RR.port, 'nope'), await api('done', 'path=x.glb', RR.port, 'nope')];
    ok(s.map(x => x.status).join() === '413,400,400,400,400,404,404', 'over --max-upload: 413; no size, a bad path or kind, a bad size: 400; no such scene: 404 (' + s.map(x => x.status).join() + ')');
    seed('new one/odd.glb', 'abc');
    ok((await api('done', 'path=odd.glb&size=4')).status === 400, 'done with another size than the bucket holds: 400');
    seed('new one/huge.bin', bytes(MB + 10));
    const hg = await api('done', 'path=huge.bin');
    ok(hg.status === 413 && !!obj('new one/huge.bin') && /huge\.bin in the bucket is .*left there \(it did not come by a link of this relay's\)/.test(RR.out),
      'done for an object over --max-upload that no link of the relay\'s brought (put another way, such as r2sync): 413, and it is left there');
    ok((await req('POST', '/api/scenes/one/put?path=x.glb&size=1', { at: UP.port })).status === 501 && (await req('GET', '/api/scenes/new%20one/put?path=x.glb&size=1', { at: RR.port })).status === 405,
      'a relay whose scenes are a folder: 501; GET: 405');
    ok(noLeak(RR.out) && !(await req('POST', '/api/scenes/new%20one/put?path=..%2Fx&size=1', { at: RR.port })).text.includes('X-Amz'), 'no signed link in the log or in an error');
    w.close();
  });

  await step('R2: recordings/ by the same rule: a recording through the relay and straight into the bucket, stored and signed as application/json, listed and told as kind recording', async () => {
    const J = Buffer.from(JSON.stringify({ studio: 1, recording: 1, item: 'Box', len: 1, n: 2, k: [[0, 0, 0, 0, 0, 0, 0, 1], [1, 1, 0, 0, 0, 0, 0, 1]] }));
    const upr = (p, body, o = {}) => send(RR.port, `/api/scenes/new%20one/file?path=${encodeURIComponent(p)}${o.replace ? '&replace=1' : ''}`, body, o);
    const api = (what, q) => req('POST', `/api/scenes/new%20one/${what}?${q}`, { at: RR.port });
    const w = sse(RR.port, '/api/scenes/watch');
    await w.ready; await w.next(ev('hello'), 3000);
    const r = await upr('recordings/Box-1.json', J);
    ok(r.status === 200 && obj('new one/recordings/Box-1.json').body.equals(J) && obj('new one/recordings/Box-1.json').type === 'application/json', 'through the relay: 200, into the bucket as application/json');
    ok(!!(await w.next(ev('scene', d => d.path === 'recordings/Box-1.json' && d.kind === 'recording'), 3000)), 'the watch tells it as kind recording');
    const L = (await rget('/api/scenes/new%20one')).json(), f = L.files.find(x => x.path === 'recordings/Box-1.json');
    ok(!!f && f.kind === 'recording' && typeof f.url === 'string' && f.url.startsWith(S3.url), 'listed as kind recording, with its signed link');
    const g = await fetch(f.url);
    ok(g.status === 200 && Buffer.from(await g.arrayBuffer()).equals(J), 'its link gives the recording');
    const p = await api('put', 'path=recordings%2FBox-2.json&size=' + J.length), pj = p.json();
    ok(p.status === 200 && pj.headers['Content-Type'] === 'application/json' && pj.path === 'recordings/Box-2.json', 'put: a signed link for it, its type application/json');
    const up = await fetch(pj.url, { method: 'PUT', headers: pj.headers, body: J }), d = await api('done', 'path=recordings%2FBox-2.json&size=' + J.length);
    ok(up.status === 200 && d.status === 200 && obj('new one/recordings/Box-2.json').body.equals(J) && !!(await w.next(ev('scene', x => x.path === 'recordings/Box-2.json' && x.kind === 'recording'), 3000)), 'the PUT and done: 200, told as kind recording');
    const s2 = [await api('put', 'path=data%2Fa.json&size=10'), await upr('data/a.json', J)];
    ok(s2.every(x => x.status === 400), `a .json elsewhere: 400 (${s2.map(x => x.status).join(' ')})`);
    ok(noLeak(RR.out), 'no signed link or key in the log');
    for (const k of S3.keys()) if (k.startsWith(PFX + 'new one/recordings/')) S3.del(k);   // (the steps after know the scene without them)
    w.close();
  });

  await step('R2: paintings/ by the same rule: a painting through the relay, stored and signed as application/json, listed and told as kind painting', async () => {
    const J = Buffer.from(JSON.stringify({ studio: 1, painting: 1, strokes: [] }));
    const upr = (p, body) => send(RR.port, `/api/scenes/new%20one/file?path=${encodeURIComponent(p)}`, body, {});
    const w = sse(RR.port, '/api/scenes/watch');
    await w.ready; await w.next(ev('hello'), 3000);
    const r = await upr('paintings/Painting-1.json', J);
    ok(r.status === 200 && obj('new one/paintings/Painting-1.json').body.equals(J) && obj('new one/paintings/Painting-1.json').type === 'application/json', 'through the relay: 200, into the bucket as application/json');
    ok(!!(await w.next(ev('scene', d => d.path === 'paintings/Painting-1.json' && d.kind === 'painting'), 3000)), 'the watch tells it as kind painting');
    const L = (await rget('/api/scenes/new%20one')).json(), f = L.files.find(x => x.path === 'paintings/Painting-1.json');
    ok(!!f && f.kind === 'painting' && typeof f.url === 'string', 'listed as kind painting, with its signed link');
    w.close();
    for (const k of S3.keys()) if (k.startsWith(PFX + 'new one/paintings/')) S3.del(k);
  });

  await step('R2: prefabs/ by the same rule: a prefab through the relay, stored as application/json, listed as kind prefab; GET /api/prefabs with signed links; remove copies it (and its picture) into .trash/ and deletes it from its place, told gone', async () => {
    const J = Buffer.from(JSON.stringify({ studio: 1, prefab: 1, name: 'Door' }));
    const upr = (p, body) => send(RR.port, `/api/scenes/new%20one/file?path=${encodeURIComponent(p)}`, body, {});
    const w = sse(RR.port, '/api/scenes/watch');
    await w.ready; await w.next(ev('hello'), 3000);
    const r = await upr('prefabs/Door.json', J);
    ok(r.status === 200 && obj('new one/prefabs/Door.json').body.equals(J) && obj('new one/prefabs/Door.json').type === 'application/json', 'through the relay: 200, into the bucket as application/json');
    ok(!!(await w.next(ev('scene', d => d.path === 'prefabs/Door.json' && d.kind === 'prefab'), 3000)), 'the watch tells it as kind prefab');
    const P = (await rget('/api/prefabs')).json(), f = (P.prefabs || []).find(x => x.scene === 'new one' && x.path === 'prefabs/Door.json');
    ok(!!f && typeof f.url === 'string' && f.bytes === J.length && noLeak(RR.out), 'GET /api/prefabs: listed with its signed link (none in the log)');
    const d = await send(RR.port, '/api/scenes/new%20one/remove', Buffer.from(JSON.stringify({ path: 'prefabs/Door.json' })), { headers: { 'Content-Type': 'application/json' } }), da = d.json();
    const tk = S3.keys().find(k => k.startsWith(PFX + 'new one/.trash/') && k.endsWith('/prefabs/Door.json'));
    ok(d.status === 200 && !obj('new one/prefabs/Door.json') && !!tk && S3.objects.get(tk).body.equals(J) && da.trash === tk.slice((PFX + 'new one/').length), 'remove: copied into .trash/, then deleted from its place (' + d.status + ' ' + da.trash + ')');
    ok(!!(await w.next(ev('scene', x => x.path === 'prefabs/Door.json' && x.gone === true), 3000)), 'the watch tells it gone');
    const L = (await rget('/api/scenes/new%20one')).json();
    ok(!L.files.some(x => x.path.startsWith('prefabs/') || x.path.startsWith('.trash')), 'gone from the listing; .trash/ never listed');
    // (its picture, previews/prefabs/<name>.json.jpg: taken and removed likewise, though no studio makes one yet, P3)
    const JPG = Buffer.concat([Buffer.from([0xff, 0xd8, 0xff, 0xe0]), bytes(900)]);
    ok((await upr('previews/prefabs/Door.json.jpg', JPG)).status === 200 && !!obj('new one/previews/prefabs/Door.json.jpg'), 'its picture: previews/prefabs/Door.json.jpg, into the bucket');
    const dp = await send(RR.port, '/api/scenes/new%20one/remove', Buffer.from(JSON.stringify({ path: 'previews/prefabs/Door.json.jpg' })), { headers: { 'Content-Type': 'application/json' } }), dpa = dp.json();
    const tp = S3.keys().find(k => k.startsWith(PFX + 'new one/.trash/') && k.endsWith('/previews/prefabs/Door.json.jpg'));
    ok(dp.status === 200 && !obj('new one/previews/prefabs/Door.json.jpg') && !!tp && S3.objects.get(tp).body.equals(JPG) && dpa.trash === tp.slice((PFX + 'new one/').length), 'its picture: copied into .trash/, then deleted from its place (' + dp.status + ' ' + dpa.trash + ')');
    ok(!!(await w.next(ev('scene', x => x.path === 'previews/prefabs/Door.json.jpg' && x.gone === true), 3000)), 'the watch tells the picture gone');
    w.close();
    for (const k of S3.keys()) if (k.startsWith(PFX + 'new one/.trash/') || k.startsWith(PFX + 'new one/prefabs/') || k.startsWith(PFX + 'new one/previews/prefabs/')) S3.del(k);
  });

  await step('R2: previews/ by the same rule: a model\'s picture through the relay and straight into the bucket (.../put signs its size; at most 200 KB), listed and told as kind preview; other kinds refused; done and copies by it', async () => {
    const J = Buffer.concat([Buffer.from([0xff, 0xd8, 0xff, 0xe0]), bytes(5000)]), KB200 = 200 << 10;
    const upr = (p, body, o = {}) => send(RR.port, `/api/scenes/new%20one/file?path=${encodeURIComponent(p)}${o.replace ? '&replace=1' : ''}`, body, o);
    const api = (what, q) => req('POST', `/api/scenes/new%20one/${what}?${q}`, { at: RR.port });
    const w = sse(RR.port, '/api/scenes/watch');
    await w.ready; await w.next(ev('hello'), 3000);
    const r = await upr('previews/models/a.glb.jpg', J);
    ok(r.status === 200 && obj('new one/previews/models/a.glb.jpg').body.equals(J) && obj('new one/previews/models/a.glb.jpg').type === 'image/jpeg', 'through the relay: 200, into the bucket as image/jpeg');
    const told = await w.next(ev('scene', d => d.path === 'previews/models/a.glb.jpg'), 3000);
    ok(told && told.data.kind === 'preview', 'the watch tells it as kind preview');
    const L = (await rget('/api/scenes/new%20one')).json(), f = L.files.find(x => x.path === 'previews/models/a.glb.jpg');
    ok(!!f && f.kind === 'preview' && typeof f.url === 'string' && f.url.startsWith(S3.url), 'listed as kind preview, with its signed link');
    const pg = await fetch(f.url);
    ok(pg.status === 200 && Buffer.from(await pg.arrayBuffer()).equals(J), 'its link gives the picture');
    const bad = [];
    for (const p of ['previews/a.png', 'previews/a.JPG', 'previews/models/a.glb', 'Previews/x.jpg']) bad.push((await upr(p, J)).status);
    const b1 = await upr('previews/big.jpg', bytes(KB200 + 1)), b2 = await upr('previews/big2.jpg', bytes(3 * KB200), { chunked: true });
    ok(bad.every(x => x === 400) && b1.status === 413 && b2.status === 413 && /at most 200 KB/.test(b2.json().error) && !obj('new one/previews/big.jpg') && !obj('new one/previews/big2.jpg') && r2tmp() === tmp0,
      `other kinds: 400 (${bad.join(' ')}); past 200 KB: 413 by Content-Length and as it streams; nothing in the bucket or left behind`);
    // straight into the bucket
    const p = await api('put', 'path=previews%2Fmodels%2Fb.glb.jpg&size=' + J.length), pj = p.json();
    ok(p.status === 200 && pj.headers['Content-Type'] === 'image/jpeg' && pj.path === 'previews/models/b.glb.jpg', 'put: a signed link for it, its type image/jpeg');
    const up = await fetch(pj.url, { method: 'PUT', headers: pj.headers, body: J }), d = await api('done', 'path=previews%2Fmodels%2Fb.glb.jpg&size=' + J.length);
    ok(up.status === 200 && d.status === 200 && obj('new one/previews/models/b.glb.jpg').body.equals(J) && !!(await w.next(ev('scene', x => x.path === 'previews/models/b.glb.jpg' && x.kind === 'preview'), 3000)),
      'the PUT and done: 200, told as kind preview');
    const s = [await api('put', 'path=previews%2Fc.jpg&size=' + (KB200 + 1)), await api('put', 'path=previews%2Fc.png&size=10')];
    ok(s[0].status === 413 && /at most 200 KB/.test(s[0].json().error) && s[1].status === 400, `put: over 200 KB 413, not a .jpg 400 (${s.map(x => x.status).join(' ')})`);
    seed('new one/previews/huge.jpg', bytes(KB200 + 10));
    const hg = await api('done', 'path=previews%2Fhuge.jpg');
    ok(hg.status === 413 && !!obj('new one/previews/huge.jpg') && /previews\/huge\.jpg in the bucket is .*more than a picture in previews\/ takes: left there/.test(RR.out),
      'done for a picture over 200 KB no link of the relay\'s brought: 413, left there');
    const cp = b => send(RR.port, '/api/scenes/new%20one/copy', Buffer.from(JSON.stringify(b)), { headers: { 'Content-Type': 'application/json' } });
    const c1 = await cp({ from: 'new one', path: 'previews/models/a.glb.jpg', as: 'previews/models/c.glb.jpg' }), c2 = await cp({ from: 'new one', path: 'previews/huge.jpg', as: 'previews/h.jpg' });
    ok(c1.status === 200 && obj('new one/previews/models/c.glb.jpg').body.equals(J) && c2.status === 413 && !obj('new one/previews/h.jpg'), `copies in the bucket by the same rule (${c1.status} ${c2.status})`);
    ok(noLeak(RR.out), 'no signed link or key in the log');
    for (const k of S3.keys()) if (k.startsWith(PFX + 'new one/previews/')) S3.del(k);   // (the steps after know the scene without them)
    w.close();
  });

  await step('R2: POST .../sound: ffmpeg (a stand-in) makes the MP3 from the body, or (from=) from a file already in the bucket; it goes into the bucket; failures and the rules; nothing left behind', async () => {
    const W = bytes(40000), r = await send(RR.port, '/api/scenes/new%20one/sound?path=sounds%2Fa.mp3', W);
    ok(r.status === 200 && r.json().bytes === FF_OUT.length && obj('new one/sounds/a.mp3').body.equals(FF_OUT) && obj('new one/sounds/a.mp3').type === 'audio/mpeg' &&
      ffNotes('ok').some(n => n.input === sha(W)), 'from the body: 200, ffmpeg\'s MP3 in the bucket (audio/mpeg)');
    const W2 = bytes(30000);
    seed('new one/originals/long.wav', W2);
    const f = await send(RR.port, '/api/scenes/new%20one/sound?from=originals%2Flong.wav&path=sounds%2Flong.mp3', null);
    ok(f.status === 200 && obj('new one/sounds/long.mp3').body.equals(FF_OUT) && ffNotes('ok').some(n => n.input === sha(W2)) && /wrote sounds\/long\.mp3 into the bucket .* from originals\/long\.wav/.test(RR.out),
      'from=originals/long.wav: ffmpeg given the file fetched from the bucket, the MP3 put there');
    const s = [await send(RR.port, '/api/scenes/new%20one/sound?from=originals%2Fnope.wav&path=sounds%2Fn.mp3', null), await send(RR.port, '/api/scenes/new%20one/sound?from=..%2Fx&path=sounds%2Fn.mp3', null),
      await send(RR.port, '/api/scenes/new%20one/sound?path=sounds%2Fa.mp3', W), await send(RR.port, '/api/scenes/new%20one/file?from=originals%2Flong.wav&path=x.glb', null),
      await send(UP.port, '/api/scenes/one/sound?from=originals%2Fx.wav&path=sounds%2Fn.mp3', null)];
    ok(s.map(x => x.status).join() === '400,400,409,400,400', 'from= a file not there or not a scene\'s: 400; the MP3 there: 409; from= with .../file, or on a folder relay: 400 (' + s.map(x => x.status).join() + ')');
    const F = await start(['--scenes', 'r2', '--ffmpeg', ff('fail'), '--quiet'], R2ENV);
    const ff1 = await send(F.port, '/api/scenes/new%20one/sound?path=sounds%2Ff.mp3', W);
    ok(ff1.status === 422 && !obj('new one/sounds/f.mp3') && r2tmp() === tmp0, 'ffmpeg failing: 422, nothing in the bucket, no temporary folder left');
    F.kill();
  });

  await step('R2 with a password: every endpoint needs it, the signed links do not (they are the permission); no password in a link or in what reached the bucket; the start refuses missing settings (named, never a value), a wrong key or bucket, no answer; --r2-check; --public needs a password', async () => {
    const PASS = 'r2pass' + crypto.randomBytes(5).toString('hex');
    const T = await start(['--scenes', 'r2', '--proxy'], { ...R2ENV, COLLAB_TOKEN: PASS });
    let n = 0;
    const tget = (p, o = {}) => req(o.method || 'GET', p, { at: T.port, headers: { 'X-Forwarded-For': '198.51.100.' + (++n), ...(o.headers || {}) }, body: o.body });
    const asks = [['GET', '/api/scenes'], ['GET', '/api/scenes/alpha'], ['GET', '/scenes/alpha/model.glb'], ['POST', '/api/scenes/beta/layout'], ['POST', '/api/scenes/beta/put?path=x.glb&size=1'],
      ['POST', '/api/scenes/beta/done?path=x.glb'], ['POST', '/api/scenes/beta/file?path=x.glb'], ['GET', '/api/scenes/watch']];
    const st = [];
    for (const [m, p] of asks) st.push((await tget(p, { method: m, body: m === 'POST' ? '{}' : undefined })).status);
    ok(st.every(x => x === 401), 'without it: 401 for each (' + st.join(' ') + ')');
    const one = (await tget('/api/scenes/alpha', { headers: { Authorization: 'Bearer ' + PASS } })).json(), red = await tget('/scenes/alpha/model.glb?token=' + PASS);
    ok(one.files.length === R2_FILES.length - 1 && one.files.every(f => !f.url.includes(PASS)) && (await fetch(one.files[0].url)).status === 200 && red.status === 302 && !red.headers.location.includes(PASS) && (await fetch(red.headers.location)).status === 200,
      'with it: the listing\'s links and the redirect\'s carry no password, and work without one');
    const put = (await tget('/api/scenes/beta/put?path=pw.glb&size=2', { method: 'POST', headers: { Authorization: 'Bearer ' + PASS } })).json();
    ok(!!put.url && !put.url.includes(PASS) && (await fetch(put.url, { method: 'PUT', headers: put.headers, body: 'ab' })).status === 200, 'a put link with it, no password in it');
    ok(S3.requests.every(q => !JSON.stringify(q).includes(PASS)) && !T.out.includes(PASS) && noLeak(T.out), 'the password never reached the bucket, nor any log line; no secret or signed link logged');
    T.kill();
    const env0 = { R2_ENDPOINT: '', R2_ACCOUNT_ID: '', R2_ACCESS_KEY_ID: '', R2_SECRET_ACCESS_KEY: '', R2_BUCKET: '', R2_PREFIX: '' };
    const [miss, wrongKey, wrongBucket, away, pub, check, nocheck] = await Promise.all([
      startFails(['--scenes', 'r2'], { ...env0, R2_SECRET_ACCESS_KEY: 'SHOULDNOTSHOW' }),
      startFails(['--scenes', 'r2'], { ...R2ENV, R2_SECRET_ACCESS_KEY: 'not-the-secret-SHOULDNOTSHOW' }),
      startFails(['--scenes', 'r2'], { ...R2ENV, R2_BUCKET: 'other-bucket' }),
      startFails(['--scenes', 'r2'], { ...R2ENV, R2_ENDPOINT: 'https://nowhere.invalid' }),
      startFails(['--scenes', 'r2', '--public'], R2ENV),
      startFails(['--scenes', 'r2', '--r2-check'], R2ENV),
      startFails(['--r2-check'], {})]);
    ok(miss.code === 1 && /--scenes r2: missing R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_BUCKET in the environment/.test(miss.out) && !miss.out.includes('SHOULDNOTSHOW'), 'missing settings: refused, each named, no value shown: ' + miss.out.trim().slice(0, 160));
    ok(wrongKey.code === 1 && /R2 refused the keys \(403 SignatureDoesNotMatch\)/.test(wrongKey.out) && !wrongKey.out.includes('SHOULDNOTSHOW') && wrongBucket.code === 1 && /there is no bucket other-bucket/.test(wrongBucket.out) &&
      away.code === 1 && /could not reach nowhere\.invalid \(ENOTFOUND\)/.test(away.out) && [wrongKey, wrongBucket, away].every(x => !/listening/.test(x.out)), 'a wrong secret, a bucket that is not there, an address that is no one\'s: refused before listening, saying which');
    ok(pub.code === 1 && /--public with --scenes needs a password/.test(pub.out) && check.code === 0 && /--r2-check: the keys may list the bucket scenes \(under studio\/\)/.test(check.out) && /--r2-check: all is well/.test(check.out) &&
      /R2 upload links: taken with their type, length and If-None-Match signed/.test(check.out) &&
      nocheck.code === 1 && /--r2-check goes with --scenes r2/.test(nocheck.out), '--public without a password refused; --r2-check: all is well (exit 0); --r2-check alone refused');
    const S3B = await startFake({ bucket: 'scenes', keys: { [R2KEY]: R2SECRET }, cors: [] });
    const bad = await startFails(['--scenes', 'r2', '--r2-check'], { ...R2ENV, R2_ENDPOINT: S3B.url });
    ok(bad.code === 1 && /download with a range NO, upload NO/.test(bad.out) && /the bucket has no CORS rule/.test(bad.out) && /paste the rule in relay\/README\.md/.test(bad.out), '--r2-check on a bucket with no CORS rule: says so (exit 1)');
    await S3B.close();
  });
  await step('R2: the start tries an upload link (all signed, only the type, refused, If-None-Match ignored); done removes past --max-upload only what its own link brought; a failed save costs no history; three uploads through the relay at once; a bucket that does not answer at the start', async () => {
    const SQ = await startFake({ bucket: 'scenes', keys: { [R2KEY]: R2SECRET } }), envQ = { ...R2ENV, R2_ENDPOINT: SQ.url, R2_RETRY: '3' };
    const sq = rel => SQ.objects.get(PFX + rel), sqKeys = () => SQ.keys().filter(k => !k.includes('.put-check-'));
    SQ.put(PFX + 'q/a.glb', 'glTF', { type: 'model/gltf-binary' });
    const waitFor = async (P, re, ms = 6000) => { for (const end = Date.now() + ms; Date.now() < end; await sleep(50)) if (re.test(P.out)) return true; return false; };
    const qapi = (P, what, q) => req('POST', `/api/scenes/q/${what}?${q}`, { at: P.port });
    // the bucket refuses a signed length: links with only their type signed; the size checked at done; one past
    // --max-upload that its own link brought removed
    SQ.quirks = { refuseSigned: ['content-length'] };
    const QT = await start(['--scenes', 'r2', '--max-upload', '1'], envQ);
    ok(await waitFor(QT, /R2 upload links: taken with only their type signed \(the bucket refused their length and If-None-Match signed\).*; a second upload to the same new name refused \(412/) &&
      (await req('GET', '/api/scenes', { at: QT.port })).json().direct === true, 'a store that refuses a signed length: the start says links go with only their type signed (If-None-Match still honoured); direct uploads on');
    const t = (await qapi(QT, 'put', 'path=t.glb&size=4')).json();
    const tp = await fetch(t.url, { method: 'PUT', headers: t.headers, body: 'glTF' }), td = await qapi(QT, 'done', 'path=t.glb&size=4');
    ok(/X-Amz-SignedHeaders=content-type%3Bhost&/.test(t.url) && tp.status === 200 && td.status === 200 && sq('q/t.glb').body.toString() === 'glTF', 'its link (type signed) taken, done: 200');
    const b = (await qapi(QT, 'put', 'path=big.bin&size=10')).json();
    const bp = await fetch(b.url, { method: 'PUT', headers: b.headers, body: bytes(MB + 10) }), bd = await qapi(QT, 'done', 'path=big.bin&size=10');
    ok(bp.status === 200 && bd.status === 413 && !sq('q/big.bin') && /removed big\.bin \(.* came straight into the bucket by its link: more than --max-upload\)/.test(QT.out),
      'a body past --max-upload through its own link (its length not signed): done 413, and it is removed');
    const w = (await qapi(QT, 'put', 'path=w.glb&size=4')).json(), wp = await fetch(w.url, { method: 'PUT', headers: w.headers, body: 'glTF+' }), wd = await qapi(QT, 'done', 'path=w.glb&size=4');
    ok(wp.status === 200 && wd.status === 400 && /holds 5 bytes, not the 4 said/.test(wd.json().error), 'another size than said (not signed, so taken by the bucket): done 400');
    // a save that fails after the old layout went into .history/ costs nothing more each time it is tried again
    SQ.put(PFX + 'q/layout.json', JSON.stringify({ studio: 1, scene: 'q', objects: [] }), { type: 'application/json' });
    const hq = () => SQ.keys().filter(k => k.startsWith(PFX + 'q/.history/')).length, saveQ = n => req('POST', '/api/scenes/q/layout', { at: QT.port, body: { studio: 1, scene: 'q', n, objects: [] } });
    SQ.quirks.fail = (m, key) => (m === 'PUT' && key === PFX + 'q/layout.json' ? 500 : 0);
    const f1 = await saveQ(1), h1 = hq(), f2 = await saveQ(2), f3 = await saveQ(3);
    ok(f1.status === 502 && /storage \(R2\) answered 500/.test(f1.json().error) && h1 === 1 && f2.status === 502 && f3.status === 502 && hq() === 1 && !('n' in JSON.parse(sq('q/layout.json').body)),
      `layout.json refused by the bucket: 502, the old one kept in .history/ once, not again on each try (${h1}, ${hq()})`);
    SQ.quirks.fail = null;
    const s4 = await saveQ(4), h4 = hq(), n4 = JSON.parse(sq('q/layout.json').body).n, s5 = await saveQ(5);
    ok(s4.status === 200 && h4 === 1 && n4 === 4 && s5.status === 200 && hq() === 2, 'then it goes in (the copy already there: none more); the next save copies as ever');
    // three uploads through the relay at once, a fourth told to wait (429, Retry-After); the first three cut, then one goes
    const held = [];
    for (let i = 0; i < 3; i++) {
      const so = net.connect(QT.port, '127.0.0.1');
      await new Promise(x => so.once('connect', x));
      so.write(`POST /api/scenes/q/file?path=hold${i}.bin HTTP/1.1\r\nHost: x\r\nContent-Length: 500000\r\n\r\n`); so.write(bytes(1000));
      held.push(so);
    }
    await sleep(700);
    const busy = await send(QT.port, '/api/scenes/q/file?path=four.bin', bytes(100));
    ok(busy.status === 429 && busy.headers['retry-after'] === '5' && /3 uploads are on their way through the relay already/.test(busy.json().error) && !sq('q/four.bin'), 'a fourth upload through the relay at once: 429 with Retry-After');
    for (const so of held) so.destroy();
    await sleep(600);
    ok((await send(QT.port, '/api/scenes/q/file?path=four.bin', bytes(100))).status === 200 && !!sq('q/four.bin'), 'once those went: taken');
    QT.kill();
    // done for an object it never gave a link for, past --max-upload: left there
    SQ.quirks = {};
    // both refused: no upload links (direct false, .../put 501); If-None-Match ignored: said
    SQ.quirks = { refuseSigned: ['content-type'] };
    const QO = await start(['--scenes', 'r2', '--quiet'], envQ);
    ok(await waitFor(QO, /R2 upload links: the bucket refused them \(403 SignatureDoesNotMatch\), even with only their type signed: pages send their files through the relay/) &&
      (await req('GET', '/api/scenes', { at: QO.port })).json().direct === false && (await qapi(QO, 'put', 'path=x.glb&size=1')).status === 501, 'a store that refuses both: direct false, .../put 501, pages send files through the relay');
    QO.kill();
    SQ.quirks = { ignoreIfNoneMatch: true };
    const QI = await start(['--scenes', 'r2', '--quiet'], envQ);
    ok(await waitFor(QI, /the bucket did NOT refuse a second upload to the same new name \(If-None-Match ignored\)/) && (await req('GET', '/api/scenes', { at: QI.port })).json().direct === true, 'If-None-Match ignored: said; direct uploads on');
    QI.kill();
    // a bucket that does not answer at the start (a 5xx; nothing at its address): the relay starts all the same, its
    // rooms work, the scenes answer 502, and it is asked again until it answers
    SQ.quirks = { fail: () => 503 };
    const Q5 = await start(['--scenes', 'r2'], envQ);
    const room5 = await req('POST', '/api/rooms', { at: Q5.port, body: { app: 'networks', version: 'v1' } }), sc5 = await req('GET', '/api/scenes', { at: Q5.port });
    ok(/the bucket scenes answered 503 InternalError\n--scenes r2: the relay starts all the same/.test(Q5.out) && room5.status === 201 && sc5.status === 502 && /storage \(R2\) answered 503/.test(sc5.json().error),
      'a 5xx at the start: listening anyway, a room made, the scenes 502');
    SQ.quirks = {};
    ok(await waitFor(Q5, /scenes: the bucket scenes answers now/, 8000) && (await req('GET', '/api/scenes', { at: Q5.port })).json().scenes.some(x => x.name === 'q') && await waitFor(Q5, /R2 upload links: taken/),
      'once it answers: said, the scenes listed, its CORS rule and upload links checked');
    Q5.kill();
    const fp = await new Promise(r => { const sv = net.createServer().listen(0, '127.0.0.1', () => { const p = sv.address().port; sv.close(() => r(p)); }); });
    const QN = await start(['--scenes', 'r2'], { ...envQ, R2_ENDPOINT: 'http://127.0.0.1:' + fp });
    ok(/could not reach 127\.0\.0\.1:\d+ \(ECONNREFUSED\).*\n--scenes r2: the relay starts all the same/.test(QN.out) && (await req('GET', '/api/scenes', { at: QN.port })).status === 502, 'nothing at its address: listening anyway, the scenes 502');
    const SN = await startFake({ port: fp, bucket: 'scenes', keys: { [R2KEY]: R2SECRET } });
    SN.put(PFX + 'n/a.glb', 'glTF');
    ok(await waitFor(QN, /scenes: the bucket scenes answers now/, 8000) && (await req('GET', '/api/scenes', { at: QN.port })).json().scenes.map(x => x.name).join() === 'n', 'a store there later: found by itself, its scenes listed');
    QN.kill();
    await SN.close(); await SQ.close();
    ok(noLeak(QT.out + QO.out + QI.out + Q5.out + QN.out), 'no secret or signed link in their logs');
  });
  await step('R2: tools/studio/r2sync.mjs: list; pull onto a folder (scan.mjs then lists it as the relay does), again nothing; push what changed (--dry first), --delete, --history; settings refused', async () => {
    // (run as a process of its own, never synchronously: the stand-in answers from this one)
    const sync = (args, env = R2ENV) => new Promise(resolve => {
      const p = spawn(process.execPath, [path.join(REPO, 'tools/studio/r2sync.mjs'), ...args], { stdio: ['ignore', 'pipe', 'pipe'], env: { ...process.env, ...env } });
      let out = '';
      p.stdout.on('data', d => { out += d; }); p.stderr.on('data', d => { out += d; });
      const t = setTimeout(() => p.kill(), 60000);
      p.on('exit', code => { clearTimeout(t); resolve({ code, out }); });
    });
    const L = fs.mkdtempSync(path.join(os.tmpdir(), 'r2sync-')), Lp = (...p) => path.join(L, ...p);
    try {
      const l = await sync(['list']);
      ok(l.code === 0 && /scenes? in the bucket scenes \(under studio\/\)/.test(l.out) && /  alpha: \d+ files, .*layout\.json/.test(l.out) && /  new one: /.test(l.out), 'list: the bucket\'s scenes with their files');
      const p1 = await sync(['pull', '--all', L]);
      const one = (await rget('/api/scenes/alpha')).json();
      const pulledSame = one.files.every(f => fs.existsSync(Lp('alpha', ...f.path.split('/'))) && fs.readFileSync(Lp('alpha', ...f.path.split('/'))).equals(obj('alpha/' + f.path).body));
      ok(p1.code === 0 && pulledSame && fs.existsSync(Lp('alpha', 'layout.json')) && !fs.existsSync(Lp('alpha', '.history')) && !fs.existsSync(Lp('alpha', '.hidden')) && !fs.existsSync(Lp('alpha', 'x.tmp')) &&
        !fs.existsSync(Lp('alpha', 'deep', 'a', 'b', 'c', 'd')) && fs.existsSync(Lp('with space', 'x.webm')) && !fs.existsSync(Lp('bad!')) && /fetched/.test(p1.out),
        'pull --all: every listed file and layout.json, byte for byte; not .history/, dot or temporary files, too deep, or names that are not a scene\'s');
      execFileSync(process.execPath, [path.join(REPO, 'tools/studio/scan.mjs'), L], { encoding: 'utf8' });
      const fj = JSON.parse(fs.readFileSync(Lp('alpha', 'files.json'), 'utf8')), api = { name: one.name, files: one.files.map(({ url, ...f }) => f), layoutAt: one.layoutAt };
      ok(JSON.stringify({ name: fj.name, files: fj.files, layoutAt: fj.layoutAt }) === JSON.stringify(api), 'scan.mjs on the pulled folder lists alpha exactly as the relay does from the bucket (paths, sizes, kinds and times)');
      const p2 = await sync(['pull', 'alpha', L]);
      ok(p2.code === 0 && /^dry run|0 fetched/m.test(p2.out) && !/^get /m.test(p2.out), 'pull again: nothing fetched, everything the same');
      fs.writeFileSync(Lp('alpha', 'model.glb'), 'changed here'); fs.mkdirSync(Lp('alpha', 'more'), { recursive: true }); fs.writeFileSync(Lp('alpha', 'more', 'new.png'), 'png');
      const keys0 = S3.keys().join();
      const d = await sync(['push', L, 'alpha', '--dry']);
      ok(d.code === 0 && /would put alpha\/model\.glb/.test(d.out) && /would put alpha\/more\/new\.png/.test(d.out) && (d.out.match(/^would put /mg) || []).length === 2 && S3.keys().join() === keys0 && obj('alpha/model.glb').body.equals(GLB),
        'push --dry: says the two that differ, changes nothing');
      const u = await sync(['push', L, 'alpha']);
      ok(u.code === 0 && obj('alpha/model.glb').body.toString() === 'changed here' && obj('alpha/more/new.png').type === 'image/png' && /2 put/.test(u.out) && /2 put/.test(u.out) && !/^put /m.test((await sync(['push', L, 'alpha'])).out),
        'push: the two put (with their types), and again: nothing');
      fs.rmSync(Lp('alpha', 'data.bin'));
      ok((await sync(['push', L, 'alpha'])).code === 0 && !!obj('alpha/data.bin'), 'a file gone here: kept in the bucket without --delete');
      const del = await sync(['push', L, 'alpha', '--delete']);
      ok(del.code === 0 && /delete alpha\/data\.bin/.test(del.out) && !obj('alpha/data.bin') && !!obj('alpha/.history/layout-old.json') && !!obj('alpha/files.json'), 'push --delete: removed there; .history/ and what the listing leaves out untouched');
      const h = await sync(['pull', 'alpha', L, '--history']);
      ok(h.code === 0 && fs.existsSync(Lp('alpha', '.history', 'layout-old.json')), 'pull --history: the layouts in .history/ too');
      // a file newer where it would go is kept (and said) unless --force; a layout.json replaced on either side is first
      // copied into that side's .history/
      const lay = Lp('alpha', 'layout.json'), histB = () => S3.keys().filter(k => k.startsWith(PFX + 'alpha/.history/')).length, histL = () => fs.readdirSync(Lp('alpha', '.history'));
      fs.writeFileSync(lay, JSON.stringify({ studio: 1, scene: 'alpha', objects: [], here: 1 }));   // (saved here since the pull)
      const k1 = await sync(['pull', 'alpha', L]);
      ok(k1.code === 0 && /^kept alpha\/layout\.json here: it is newer there .*--force replaces it$/m.test(k1.out) && /1 kept as it is \(newer where it would go/.test(k1.out) && JSON.parse(fs.readFileSync(lay, 'utf8')).here === 1,
        'pull: a layout saved here since (newer here) kept, and said');
      const hb0 = histB(), k2 = await sync(['push', L, 'alpha']);
      ok(k2.code === 0 && JSON.parse(obj('alpha/layout.json').body).here === 1 && histB() === hb0 + 1 && /kept the bucket's old alpha\/layout\.json in its \.history\//.test(k2.out),
        'push: the newer layout here put, the bucket\'s old one first copied into its .history/');
      S3.put(PFX + 'alpha/layout.json', JSON.stringify({ studio: 1, scene: 'alpha', objects: [], there: 1 }), { type: 'application/json', at: Date.now() + 5000 });   // (saved there since)
      const k3 = await sync(['push', L, 'alpha']);
      ok(k3.code === 0 && /^kept alpha\/layout\.json in the bucket: it is newer there/m.test(k3.out) && JSON.parse(obj('alpha/layout.json').body).there === 1, 'push: a layout saved in the bucket since (newer there) kept, and said');
      const hl0 = histL().length, k4 = await sync(['pull', 'alpha', L]);
      ok(k4.code === 0 && JSON.parse(fs.readFileSync(lay, 'utf8')).there === 1 && histL().length === hl0 + 1 && histL().some(n => n !== 'layout-old.json' && JSON.parse(fs.readFileSync(Lp('alpha', '.history', n), 'utf8')).here === 1),
        'pull: the newer layout there fetched, the one here first copied into .history/ here');
      fs.writeFileSync(lay, JSON.stringify({ studio: 1, scene: 'alpha', objects: [], old: 1 })); fs.utimesSync(lay, new Date(), new Date(Date.now() - 3600e3));
      const k5 = await sync(['push', L, 'alpha']), there5 = JSON.parse(obj('alpha/layout.json').body).there, k6 = await sync(['push', L, 'alpha', '--force']);
      ok(/^kept alpha\/layout\.json in the bucket/m.test(k5.out) && there5 === 1 && k6.code === 0 && JSON.parse(obj('alpha/layout.json').body).old === 1 && /kept the bucket's old alpha\/layout\.json/.test(k6.out),
        'an older layout here: kept back; --force puts it (the bucket\'s first copied into its .history/)');
      const e1 = await sync(['list'], { ...R2ENV, R2_BUCKET: '' }), e2 = await sync(['pull', 'nope', L]), e3 = await sync(['push']);
      ok(e1.code === 1 && /missing R2_BUCKET/.test(e1.out) && e2.code === 1 && /no scene "nope"/.test(e2.out) && e3.code === 1 && /usage/.test(e3.out) && !(e1.out + e2.out).includes(R2SECRET),
        'missing settings, no such scene, no folder: refused, saying why (no secret shown)');
    } finally { fs.rmSync(L, { recursive: true, force: true }); }
  });

  await step('R2: GET /api/scenes/<name>?sums=1 adds md5 where the ETag is one (none for one uploaded in parts); push.mjs by it: different, maybe different (--replace sends both), the same skipped', async () => {
    const md5 = b => crypto.createHash('md5').update(b).digest('hex');
    await sleep(2100);   // (the relay keeps its listing 2 s: r2sync's step above changed the bucket behind it)
    const one = (await rget('/api/scenes/alpha?sums=1')).json();
    ok(one.files.length && one.files.every(f => Object.keys(f).join() === 'path,bytes,at,kind,md5,url' && f.md5 === md5(obj('alpha/' + f.path)?.body || '')), 'each file { path, bytes, at, kind, md5, url }, the MD5 of its bytes');
    const L = fs.mkdtempSync(path.join(os.tmpdir(), 'push-r2-')), D = path.join(L, 'pushr2'), A = bytes(2000), A2 = bytes(2000), B = bytes(2000), to = 'http://127.0.0.1:' + RR.port;
    fs.mkdirSync(D); fs.writeFileSync(path.join(D, 'a.bin'), A); fs.writeFileSync(path.join(D, 'b.bin'), B);
    try {
      const p1 = await pushTool([D, to]);
      ok(p1.code === 0 && /2 to send/.test(p1.out) && obj('pushr2/a.bin')?.body.equals(A) && obj('pushr2/b.bin')?.body.equals(B), 'a new scene in the bucket: both sent: ' + p1.out);
      if (!obj('pushr2/b.bin')) return;
      ok((await rget('/api/scenes/pushr2')).status === 200, 'listed (and kept by the relay 2 s)');
      obj('pushr2/b.bin').etag = md5(B).slice(0, 31) + '0-2';   // (as an object another tool uploaded in two parts: its ETag no MD5 of it)
      fs.writeFileSync(path.join(D, 'a.bin'), A2);
      const l = (await rget('/api/scenes/pushr2?sums=1')).json();   // (at once: sums=1 lists the bucket afresh, never the kept listing)
      ok(l.files.find(f => f.path === 'b.bin') && !('md5' in l.files.find(f => f.path === 'b.bin')) && l.files.find(f => f.path === 'a.bin').md5 === md5(A), 'an ETag of parts: no md5 (the bucket\'s change seen at once)');
      const lp = (await rget('/api/scenes/pushr2?sums=1&path=b.bin')).json().files;
      ok(lp.length === 2 && !lp.some(f => 'md5' in f), 'with path=b.bin: a.bin listed without its md5');
      const p2 = await pushTool([D, to]);
      ok(p2.code === 0 && /0 to send .*, 0 the same there, 1 different there \(kept; --replace sends them\), 1 maybe different there \(the same size, the relay cannot say: kept; --replace sends them\)/.test(p2.out) &&
        /different there, kept: a\.bin/.test(p2.out) && /maybe different there \(the same size, the relay cannot say\), kept: b\.bin/.test(p2.out), 'a.bin different (its MD5), b.bin maybe different (no MD5): both kept: ' + p2.out.split('\n')[1]);
      const p3 = await pushTool([D, to, '--replace', '--dry']);
      ok(p3.code === 0 && /would send a\.bin \([\d.]+ MB\), replacing$/m.test(p3.out) && /would send b\.bin \([\d.]+ MB\), replacing \(maybe different: the same size, the relay cannot say\)$/m.test(p3.out) && obj('pushr2/a.bin').body.equals(A),
        '--dry --replace says which is maybe different');
      const p4 = await pushTool([D, to, '--replace']);
      ok(p4.code === 0 && obj('pushr2/a.bin').body.equals(A2) && obj('pushr2/b.bin').etag === md5(B) && /b\.bin .* sent in [\d.]+ s, replacing \(maybe different\)$/m.test(p4.out), '--replace: both sent');
      const p5 = await pushTool([D, to]);
      ok(p5.code === 0 && /0 to send .*, 2 the same there/.test(p5.out), 'again: both the same there (by MD5)');
    } finally { fs.rmSync(L, { recursive: true, force: true }); }
  });
  RR.kill();
  await S3.close();
  ok(noLeak(RR.out), 'R2: no secret or signed link in the R2 relay\'s log');

  NOFF.kill(); URO.kill();
  fs.rmSync(SC, { recursive: true, force: true });

  await trackerSteps();
  await oscSteps();
  await sndSteps();
  await talkSteps();
  await notesSteps();
  await netsSteps();
  await logsSteps();
  await benchSteps();
  await videoSteps();
  await routeSteps();   // (the route table: every family's answers, plan row MR, row 14, step 4)

  await step('set lines: in order with the others, each key under its writer, +n more past the cap; a large set holds back no presence', async () => {
    // (v220: a set line is said before any other line, at once; corked bytes are not counted as a member's backlog)
    const code = await newRoom(), W1 = await joined(code, 'w1'), W2 = await joined(code, 'w2');
    W1.send({ t: 'set', batch: [['st.q1', { story: 'airports' }]] });
    ok(await W2.next(is('set', m => m.seq === 1)), 'w1 wrote');
    W2.send({ t: 'set', batch: [['st.q2', { story: 'airports' }]] });
    ok(await W1.next(is('set', m => m.seq === 2)), 'w2 wrote');
    const W3 = await joined(code, 'w3');
    await sleep(100);
    const lines = relay.out.split('\n').filter(l => l.includes(` ${code} `)), at = re => lines.findIndex(l => re.test(l));
    const s12 = at(new RegExp(`${code} 2 sets #1\\.\\.#2 by w1: st\\.q1; w2: st\\.q2$`)), j3 = at(new RegExp(`${code} join w3 `));
    ok(s12 >= 0 && j3 > s12, 'the two writes said in one line, each key after its writer, before the join that followed them (not a tick later)');
    W1.send({ t: 'set', batch: Array.from({ length: 250 }, (_, i) => ['st.q1.k' + i, i]) });
    ok(await W2.next(is('set', m => m.seq === 3)), 'w1 wrote 250 keys');
    W3.send({ t: 'hello', name: 'C', kind: 'desktop', version: 'v1' });
    await sleep(150);
    const L2 = relay.out.split('\n').filter(l => l.includes(` ${code} `)), s3 = L2.findIndex(l => new RegExp(`${code} set #3 by w1: st\\.q1\\.k0 st\\.q1\\.k1 .*st\\.q1\\.k39 \\+210 more$`).test(l));
    ok(s3 >= 0 && L2.findIndex(l => l.includes(`${code} hello w3`)) > s3, '250 keys: 40 shown, the rest (200 kept, 50 past the cap) as +210 more, before the hello');
    for (const c of [W1, W2, W3]) c.q.length = 0;
    W1.send({ t: 'set', batch: [['st.q1.big', 'x'.repeat(200000)]] });   // (about 200 KB to every member, corked with the tick)
    W1.send({ t: 'fx', k: 'p.w1', v: { st: 'q1', ts: 1 } });
    const p2 = await W2.next(is('fx', m => m.k === 'p.w1')), p3 = await W3.next(is('fx', m => m.k === 'p.w1'));
    ok(p2 && p3, 'a presence right after a large set reaches every member');
    await sleep(500);
    ok(!new RegExp(`${code} passed by \\d+ presence fx`).test(relay.out), 'and none passed by as backed up');
    ok(!relay.out.includes('x'.repeat(100)), 'the set line names keys, never values');
    for (const c of [W1, W2, W3]) c.ws.close();
  });

  await step('the log scrubs every line: a password a member sends in its name (?token=, key=, /peerjs/<key>/) shows as ***', async () => {
    const code = await newRoom(), L = await joined(code, 'lk1', { name: 'a?token=QLEAK1Q', kind: 'desktop', version: 'v1' });
    const M = await joined(code, 'lk2', { name: 'b&key=QLEAK2Q', kind: 'desktop', version: 'v1' });
    const N = await joined(code, 'lk3', { name: 'c /peerjs/QLEAK3Q/id', kind: 'desktop', version: 'v1' });
    await sleep(200);
    ok(relay.out.includes(code + ' hello lk1 "a?token=***"') && relay.out.includes(code + ' hello lk2 "b&key=***"') && relay.out.includes(code + ' hello lk3 "c /peerjs/***/id"'), 'each hello line says the name with *** in place of the password');
    ok(!/QLEAK\dQ/.test(relay.out), 'none of the three in any log line');
    for (const c of [L, M, N]) c.ws.close();
  });

  await step('an uncaught exception: said scrubbed, and the relay ends with 1 (so its container starts it afresh)', async () => {
    // (the password made as it runs: the stack shows this source line, where it is not)
    const boom = 'setTimeout(() => { throw new Error("boom /api/ws?room=AAA&token=" + "QLEAK" + "4Q") }, 400);';
    const p = spawn(process.execPath, ['--import', 'data:text/javascript,' + encodeURIComponent(boom), path.join(HERE, 'server.mjs'), '--port', '0', '--host', '127.0.0.1', '--quiet'],
      { stdio: ['ignore', 'pipe', 'pipe'], env: { ...process.env, RELAY_ARGS: '', COLLAB_TOKEN: '' } });
    let out = ''; p.stdout.on('data', d => { out += d; }); p.stderr.on('data', d => { out += d; });
    const code = await Promise.race([new Promise(r => p.on('exit', r)), sleep(5000).then(() => { p.kill(); return 'still running'; })]);
    ok(code === 1, 'it ended with 1 (' + code + ')');
    ok(/error uncaught: Error: boom \/api\/ws\?room=AAA&token=\*\*\*/.test(out) && !out.includes('QLEAK4Q'), 'the line says it, with *** in place of the password (with --quiet too)');
  });

  await step('the log has a line per tick of writes and per refusal', async () => {
    // (v220: 'set #n by id: keys', or 'k sets #a..#b by id: keys; id: keys', said before any other line)
    ok(new RegExp(`${R} (set|\\d+ sets) #1\\b[^\\n]* by (?:[^\\n]*; )?a1: [^;\\n]*\\bst\\.s1 [^;\\n]*\\bst\\.s1\\.play\\b`).test(relay.out), 'a write');
    ok(new RegExp(`${R} refused a1 \\(roomFrameShared: null outside the deletable families\\)`).test(relay.out), 'a refusal');
    ok(/sets? #\d+[^\n]* by (?:[^\n]*; )?b1: [^;\n]*st\.s1\.play=null[^;\n]*st\.s1\.x=null/.test(relay.out), 'the epoch deletions');
  });
  A.ws.close(); B.ws.close();
} finally {
  await Promise.all(procs.filter(p => p.exitCode === null).map(p => new Promise(r => { p.on('exit', r); p.kill(); })));
}
console.log(`\n${passed} checks passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
