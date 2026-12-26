// What a film story's materials cost on a headset, before its scenes are built on them: its light and materials (sets/look.js) and
// a few loads drawn by themselves over the example package, one at a time, there and back with the empty eye between, each
// measured. Where the prices of cost.mjs come from (count.mjs).
//   node tools/story/gate.mjs <key> plan <out.json> [names,...]   then: node tools/bench/bench.mjs run <out.json> --hs <name>
//   node tools/story/gate.mjs <key> read <record.json>            (bench.mjs show <id> --json > record.json)
//   node tools/story/gate.mjs <key> count                         the same scenes counted here, beside what a headset took
// A script job (tools/bench/SPEC.md 14): the story's look.js and what it uses of the film layer travel in it without their
// comments, so nothing has to be deployed.
import fs from 'node:fs';
import path from 'node:path';
import { tool, fail, secs } from './lib.mjs';
import { engineFile, hasEngine } from '../engine/groups.mjs';
const { S, more } = tool({ name: 'gate', usage: 'node tools/story/gate.mjs <key> plan <out.json> [names,...] | read <record.json> | count',
  about: 'What a film story\'s materials cost on a headset: a job for the bench, its record read, and the same scenes counted here.', positionals: '<key> plan <out.json> [names,...] | read <record.json> | count', most: 4, flags: {} });
const bare = s => s.split('\n').map(l => l.replace(/^\s*\/\/.*$/, '').replace(/\s{2,}\/\/ .*$/, '').replace(/^ +/, m => ' '.repeat(m.length >> 1)).trimEnd()).filter(Boolean).join('\n');

// name: [layers it covers of the full eye, its share of a layer said at run time]
/* global GL, FX, K, THREE, HOST */
async function gate(api, args) {
  const GL = api.peek('GL'), KU = api.peek('K.U.uPx'), out = { hz: (HOST.session && HOST.session.frameRate) || null, sec: args.sec, says: {}, segs: [], pics: [], left: true };
  const kept = Object.values(GL.sets).map(s => s.group), back = [];
  for (const g of kept) { const was = g.visible; Object.defineProperty(g, 'visible', { configurable: true, get: () => false, set() {} }); back.push(() => { delete g.visible; g.visible = was; }); }
  if (KU) FX.u.uPx = KU;
  while (!FX.prep()) await api.frames(1);
  // (where the eyes are as it begins: the headset lies still, the bench's view is fixed)
  const cam = HOST.renderer.xr.getCamera(), base = new THREE.Group(), eye = new THREE.Vector3(), at = new THREE.Vector3(); cam.matrixWorld.decompose(base.position, base.quaternion, new THREE.Vector3()); GL.scene.add(base); base.updateMatrixWorld(true);
  const T = {}, sets = [], made = {};
  const set = () => { const s = { group: new THREE.Group(), mats: [], uA: { value: 1 }, mood: null }; s.group.visible = false; base.add(s.group); FX.of(s); sets.push(s); return s; };
  const rnd = (() => { let s = 11; return () => { s = Math.imul(s, 48271) % 2147483647; return (s & 0xffffff) / 16777216; }; })();
  const ball = () => { let x, y, z; do { x = 2 * rnd() - 1; y = 2 * rnd() - 1; z = 2 * rnd() - 1; } while (x * x + y * y + z * z > 1); return [x, y, z]; };
  const say = (name, over, tris, what) => { out.says[name] = { name, over, tris, what }; };
  const mesh = (s, g, m, z = 0) => { const e = new THREE.Mesh(g, m); e.frustumCulled = false; e.position.z = z; s.group.add(e); return e; };
  // a wall over the whole of both eyes, a little bent so that its light is not one colour
  const wall = () => { const g = new THREE.PlaneGeometry(9, 9, 24, 24), n = g.attributes.normal, c = new Float32Array(3 * n.count).fill(.6); for (let i = 0; i < n.count; i++) { const x = g.attributes.position.getX(i), y = g.attributes.position.getY(i), v = new THREE.Vector3(.5 * Math.sin(2 * x), .5 * Math.sin(2 * y), 1).normalize(); n.setXYZ(i, v.x, v.y, v.z); } g.setAttribute('color', new THREE.BufferAttribute(c, 3)); return g; };
  const walls = {
    solid: s => FX.solid(s, { geo: wall(), col: '#c8b48a', rough: .4 }), coat: s => FX.solid(s, { geo: wall(), col: '#a03a2a', rough: .5, coat: 1 }),
    thin: s => FX.solid(s, { geo: wall(), col: '#c86a5a', rough: .5, thin: .6, wrap: .3 }), grain: s => FX.solid(s, { geo: wall(), col: '#c8b48a', rough: .5, grain: { tile: 0, scale: 6, bump: .5 } }),
    glass: s => FX.glass(s, { geo: wall() })
  };
  T.back = () => { const s = set(); say('back', 1, 1280, 'the backdrop'); return s; };
  for (const k in walls) T[k] = () => { const s = set(), m = walls[k](s); mesh(s, wall(), m, -2); say(k, 1, 1152, 'one layer over the whole eye'); return s; };
  // the map as the story shows it: 13,460 beads, 21,700 threads and a little glow, 3.6 m off (far) and with the eye in its edge (near)
  const net = (z, name, o = {}) => () => {
    const s = set(), n = 13460, l = o.l || 21700, P = Array.from({ length: n }, ball), b = FX.beads(s, n, Object.assign({ minPx: .8 }, o.bead)), k = FX.links(s, l, Object.assign({ light: .5 }, o.link));
    if (o.hard) b.material.alphaToCoverage = false;
    const swap = (m, f) => { const t = m.fragmentShader; m.fragmentShader = t.slice(0, t.lastIndexOf('void main()')) + f; };
    if (o.bfrag) swap(b.material, o.bfrag); if (o.lfrag) swap(k.material, o.lfrag);
    for (let i = 0; i < n; i++) { b.at.iPos.set([...P[i], .004 + .012 * Math.pow(rnd(), 6)], 4 * i); b.at.iCol.set([240, 220, 170, 255], 4 * i); }
    for (let i = 0; i < l; i++) { const a = P[Math.floor(rnd() * n)]; let c = P[0], d = 9; for (let j = 0; j < 400; j++) { const q = P[Math.floor(rnd() * n)], e = Math.hypot(a[0] - q[0], a[1] - q[1], a[2] - q[2]); if (e < d) { d = e; c = q; } } k.at.iA.set([...a, .0012], 4 * i); k.at.iB.set([...c, .0012], 4 * i); k.at.iCol.set([230, 190, 120, 160], 4 * i); }
    if (o.only !== 'links') s.group.add(b); if (o.only !== 'beads') { if (o.lines) { const g = k.geometry; g.setAttribute('position', new THREE.Float32BufferAttribute([-1, 0, 0, 1, 0, 0], 3)); g.setIndex(null); const e = new THREE.LineSegments(g, k.material); e.frustumCulled = false; e.renderOrder = 60; s.group.add(e); } else s.group.add(k); } s.group.position.set(0, 0, z); say(name, 0, 70320, o.what || 'beads and threads'); return s;
  };
  T.beads = net(-3.6, 'beads', { only: 'beads', what: 'beads alone' }); T.links = net(-3.6, 'links', { only: 'links', what: 'threads alone' });
  T.beadhard = net(-3.6, 'beadhard', { only: 'beads', hard: 1, what: 'beads, hard edges' }); T.beadvert = net(-3.6, 'beadvert', { only: 'beads', bead: { move: 'on = 0.0;' }, what: 'beads, corners alone' });
  T.linkvert = net(-3.6, 'linkvert', { only: 'links', link: { move: 'light = 0.0;' }, what: 'threads, corners alone' }); T.linkthin = net(-3.6, 'linkthin', { only: 'links', link: { minPx: .5 }, what: 'threads, half a pixel' });
  const F0 = 'void main() { gl_FragColor = vec4(vCol.rgb, 1.0); }', F1 = 'void main() { if (dot(vQ, vQ) > 1.0) discard; gl_FragColor = vec4(vCol.rgb, 1.0); }', F2 = 'void main() { float a = clamp((1.0 - length(vQ)) * vPxr + 0.5, 0.0, 1.0); if (a < 0.02) discard; gl_FragColor = vec4(vCol.rgb, a); }';
  T.bead0 = net(-3.6, 'bead0', { only: 'beads', hard: 1, bfrag: F0, what: 'beads, plain squares' }); T.bead1 = net(-3.6, 'bead1', { only: 'beads', hard: 1, bfrag: F1, what: 'beads, plain discs, hard' }); T.bead2 = net(-3.6, 'bead2', { only: 'beads', bfrag: F2, what: 'beads, plain discs, soft' });
  T.link0 = net(-3.6, 'link0', { only: 'links', lfrag: 'void main() { gl_FragColor = vec4(vC, 0.0); }', what: 'threads, plain' }); T.linkline = net(-3.6, 'linkline', { only: 'links', lines: 1, what: 'threads as true lines' });
  T.linkhalf = net(-3.6, 'linkhalf', { only: 'links', l: 10850, what: 'half the threads' });
  T.beadnear = net(-1.1, 'beadnear', { only: 'beads', what: 'beads, the eye among them' }); T.linknear = net(-1.1, 'linknear', { only: 'links', what: 'threads, the eye among them' });
  T.net = net(-3.6, 'net'); T.netnear = net(-1.1, 'netnear');
  // solid copies, 140,000 triangles in 8 draws, filling the middle of the view
  const many = (n, seg) => () => { const s = set(); let tr = 0; for (let d = 0; d < 8; d++) { const g0 = new THREE.SphereGeometry(1, seg * 2, seg); g0.setAttribute('color', new THREE.BufferAttribute(new Float32Array(3 * g0.attributes.position.count).fill(.7), 3)); const g = FX.inst(g0, n), m = FX.solid(s, { geo: g, rough: .4, coat: d % 2 ? .6 : 0 }); for (let i = 0; i < n; i++) { const p = ball(); g.attributes.iPos.array.set([p[0], p[1], p[2], .05], 4 * i); g.attributes.iTint.array.set([120 + 130 * rnd(), 120 + 130 * rnd(), 120 + 130 * rnd(), 255], 4 * i); } mesh(s, g, m); tr += n * g0.index.count / 3; } s.group.position.z = -3; say('tris' + Math.round(tr / 1000), .4, tr, 'solid copies in 8 draws'); return s; };
  T.trisA = many(78, 8); T.trisB = many(156, 8);
  const err = [], show = async n => { for (const s of sets) s.group.visible = false; cur = null; if (n === 'empty') return; if (!made[n]) { try { made[n] = T[n](); } catch (e) { err.push(n + ': ' + (e && e.message || e)); return; } } cur = made[n]; cur.group.visible = true; stage.visible = n !== 'empty' && n !== 'back' ? !!args.vr : true; };
  let cur = null; const stage = FX.stage(GL.scene); stage.visible = false;
  // (a frame's own values, just before the eyes are drawn)
  stage.onBeforeRender = () => {}; const tick = new THREE.Object3D(); tick.updateMatrixWorld = function () { const c = HOST.renderer.xr.getCamera(); eye.setFromMatrixPosition(c.matrixWorld); at.set(0, 0, -3).applyMatrix4(base.matrixWorld); if (KU) FX.u.uPx.value = KU.value; FX.mix(cur ? { cur } : {}); FX.frame({ t: performance.now() / 1000, ar: !(args.vr || cur === made.back), eye, at }); }; GL.scene.add(tick);
  try {
    const names = args.names.filter(n => T[n]);
    for (const n of args.pics || []) { await show(n); await api.wait(1500); try { const p = await api.pic({ w: 960 }); out.pics.push({ name: n, n: p.n }); } catch (e) { out.pics.push({ name: n, err: String(e && e.message || e).slice(0, 120) }); } }
    const seq = ['empty', ...names, 'empty', ...names.slice().reverse(), 'empty'];
    for (let k = 0; k < seq.length; k++) {
      await show(seq[k]); stage.visible = seq[k] === 'back' || (!!args.vr && seq[k] !== 'empty'); await api.wait(1500);
      const w0 = Date.now(), s = await api.measure(args.sec), w1 = Date.now(); out.segs.push({ k, name: seq[k], w0, w1, n: s.n, mean: s.mean, p95: s.p95, max: s.max, miss: s.miss, calls: s.calls, tri: s.tri, js: s.js });
    }
  } finally {
    GL.scene.remove(base, tick, stage); base.traverse(e => { if (e.geometry) e.geometry.dispose(); if (e.material) e.material.dispose(); }); stage.geometry.dispose(); stage.material.dispose(); back.forEach(f => f());
  }
  out.err = err.join('; ') || undefined; out.gl = HOST.renderer.getContext().getError();
  return out;
}

const [cmd, file, names] = more, look = path.join(S.src, 'sets', 'look.js');
// (the film layer's parts it stands on, as its build reads its head: its own //#use lines, or the film layer's head with what it adds; in the order they are packed)
const uses = hasEngine(S.src, 'e1_head') ? engineFile(S.src, 'e1_head').uses.map(u => u.name) : [], film = ['FXK', 'fxMakers', 'FXMELT', 'fxLight'].filter(n => uses.includes(n));
if (cmd !== 'read' && !(film.length && fs.existsSync(look))) fail(`${S.key} does not draw with the film layer's materials (tools/engine/SPEC.md, "The film layer"), and they are what this measures; node tools/story/cost.mjs ${S.key} counts its scenes.`);
if (cmd === 'plan' && file) {
  const { packed } = await import('../engine/pack.mjs'), P = packed().parts.e1_head, own = f => bare(fs.readFileSync(path.join(S.src, 'sets', f), 'utf8').replace(/if \(typeof module[^\n]*\n?/, ''));
  // (before the shared parts: a file of its own that they read, tools.json, gate.sets)
  const code = [...((S.decl.gate || {}).sets || []).map(f => own(f + '.js')), ...film.map(n => bare(P[n])), own('look.js')].join('\n') + '\nconst gate = ' + bare(gate.toString()) + ';\nreturn await gate(api, args);';
  new (Object.getPrototypeOf(async function () {}).constructor)('api', 'args', code);
  const N = names ? names.split(',') : ['back', 'solid', 'coat', 'thin', 'grain', 'glass', 'net', 'netnear', 'trisA', 'trisB'];
  const plan = { v: 1, label: S.sj.title + ': what its materials cost', need: 'ar', limit: 420, ttl: 1800, adb: true, with: { occl: 'off', auto: false, hz: 90, fps: false, fov: 'story' }, steps: [{ cmd: 'report' }, { cmd: 'open', story: 'hello' }, { cmd: 'wait', sec: 4 }, { cmd: 'script', code, args: { sec: 6, names: N, pics: ['solid', 'net', 'netnear', 'trisA'].filter(n => N.includes(n)) }, limit: 360 }, { cmd: 'open', story: 'hello' }, { cmd: 'report' }] };
  fs.writeFileSync(file, JSON.stringify(plan)); console.log(file, (code.length / 1024).toFixed(1) + ' KB of code');
} else if (cmd === 'read' && file) {
  const { gpuOf } = await import('../bench/cmd/lib.mjs'), r = JSON.parse(fs.readFileSync(file, 'utf8')), o = r.result.steps.map(s => s.out).find(x => x && x.segs);
  if (!o) { for (const s of r.result.steps) console.log(s.i, s.cmd, s.ok, s.err || ''); process.exit(1); }
  const ms = 1000 / (o.hz || 90), S = o.segs.map(s => ({ ...s, gpu: gpuOf(r, s.w0, s.w1, true) })), mean = a => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : NaN), zero = mean(S.filter(s => s.name === 'empty' && s.gpu !== null).map(s => s.gpu));
  console.log(`${o.hz} Hz; the empty eye ${zero.toFixed(1)} % = ${(zero / 100 * ms).toFixed(2)} ms; ${o.err || 'no errors'}; GL ${o.gl}\n`);
  for (const n of [...new Set(S.map(s => s.name))]) { const L = S.filter(s => s.name === n), G = L.filter(s => s.gpu !== null).map(s => s.gpu); console.log(n.padEnd(9), ((o.says[n] || {}).what || '').padEnd(36), 'GPU', mean(G).toFixed(1).padStart(5), '%  cost', ((mean(G) - zero) / 100 * ms).toFixed(2), 'ms  p95', Math.max(...L.map(s => s.p95)), ' missed', L.reduce((a, s) => a + s.miss, 0), ' calls', L[0].calls, ' tri k', L[0].tri, ' js', L[0].js); }
  for (const p of o.pics) console.log('picture', p.name, p.n || p.err);
} else if (cmd === 'count') {
  // (its scenes in the story's own page, the eye where the gate puts it; what a headset took, ms over the empty eye: q3u, 23 December 2026, with The future, remade's light)
  const { start } = await import('./page.mjs'), { COUNTER, REST, pricesOf, line } = await import('./count.mjs'), t0 = Date.now(), P = pricesOf(S.decl), app = await start(), pg = await app.page(S.key, { w: 960, h: 540, bare: true, lens: 0 });
  const took = { solid: .9, beads: 1.04, links: 2.83, linkhalf: 1.34, beadnear: 1.63, linknear: 5.56, net: 4.37, netnear: 6.02, trisA: 1.33 }, N = Object.keys(took);
  await pg.at(Math.min(30, S.end || 30)); await pg.put('__count', COUNTER, { prices: Object.keys(P) });
  const got = await pg.p.evaluate(async ([src, names]) => HOST.cur.peek(`(async (names, count) => { ${src}
    const seen = []; const cam = HOST.renderer.xr.getCamera(); cam.matrixWorld.identity();
    const api = { peek: e => (e === 'GL' ? GL : K.U.uPx), frames: () => new Promise(r => setTimeout(r, 5)), wait: () => { GL.scene.traverse(e => { if (e.updateMatrixWorld && e.constructor === THREE.Object3D && Object.prototype.hasOwnProperty.call(e, 'updateMatrixWorld')) e.updateMatrixWorld(); }); return new Promise(r => setTimeout(r, 5)); }, measure: async () => { seen.push(count()); return {}; }, pic: async () => ({}) };
    const o = await gate(api, { sec: 1, names, pics: [] }); return o.segs.slice(0, names.length + 1).map((s, i) => [s.name, seen[i]]).concat([[o.err || '', null]]); })`)(names, window.__count), [gate.toString(), N]);
  for (const [n, c] of got) if (c) console.log(line(n, c, P), took[n] !== undefined ? `   headset ${(took[n] + REST.empty).toFixed(1)}` : ''); else if (n) { console.log('error', n); process.exitCode = 1; }
  if (pg.errors.length) { console.log('THE PAGE SAID\n' + pg.errors.join('\n').slice(0, 1500)); process.exitCode = 1; }
  await app.end(); console.log(`done in ${secs(t0)}`);
} else fail('plan <out.json> [names,...] | read <record.json> | count   (--help)');
