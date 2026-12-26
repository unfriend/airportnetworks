// What the look costs on a headset, before the scenes are built on it: the story's materials (sets/look.js) and a few loads
// drawn by themselves over the example package, one at a time, there and back with the empty eye between, each measured.
//   node packages/ovary3d/src/gate.mjs plan <out.json> [names,...]      then: node tools/bench/bench.mjs run <out.json> --hs <name>
//   node packages/ovary3d/src/gate.mjs read <record.json>               (bench.mjs show <id> --json > record.json)
// A script job (tools/bench/SPEC.md 14): away.js, look.js and the film layer's light without their comments travel in it, so nothing has to be deployed.
import fs from 'fs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
const here = path.dirname(fileURLToPath(import.meta.url)), root = path.join(here, '..', '..', '..');
const bare = s => s.split('\n').map(l => l.replace(/^\s*\/\/.*$/, '').replace(/\s{2,}\/\/ .*$/, '').replace(/^ +/, m => ' '.repeat(m.length >> 1)).trimEnd()).filter(Boolean).join('\n');

// name: [layers it covers of the full eye, its share of a layer said at run time]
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

const [cmd, file, names] = process.argv.slice(2);
if (cmd === 'plan') {
  const { packed } = await import(pathToFileURL(path.join(root, 'tools', 'engine', 'pack.mjs')).href), P = packed().parts.e1_head, own = f => bare(fs.readFileSync(path.join(here, 'sets', f), 'utf8').replace(/if \(typeof module[^\n]*\n?/, ''));
  const look = [own('away.js'), ...['FXK', 'fxMakers', 'fxLight'].map(n => bare(P[n])), own('look.js')].join('\n');
  const code = look + '\nconst gate = ' + bare(gate.toString()) + ';\nreturn await gate(api, args);';
  new (Object.getPrototypeOf(async function () {}).constructor)('api', 'args', code);
  const N = names ? names.split(',') : ['back', 'solid', 'coat', 'thin', 'grain', 'glass', 'net', 'netnear', 'trisA', 'trisB'];
  const plan = { v: 1, label: 'The living ovary: what its materials cost', need: 'ar', limit: 420, ttl: 1800, adb: true, with: { occl: 'off', auto: false, hz: 90, fps: false, fov: 'story' }, steps: [{ cmd: 'report' }, { cmd: 'open', story: 'hello' }, { cmd: 'wait', sec: 4 }, { cmd: 'script', code, args: { sec: 6, names: N, pics: ['solid', 'net', 'netnear', 'trisA'].filter(n => N.includes(n)) }, limit: 360 }, { cmd: 'open', story: 'hello' }, { cmd: 'report' }] };
  fs.writeFileSync(file, JSON.stringify(plan)); console.log(file, (code.length / 1024).toFixed(1) + ' KB of code');
} else if (cmd === 'read') {
  const { gpuOf } = await import(pathToFileURL(path.join(root, 'tools', 'bench', 'cmd', 'lib.mjs')).href), r = JSON.parse(fs.readFileSync(file, 'utf8')), o = r.result.steps.map(s => s.out).find(x => x && x.segs);
  if (!o) { for (const s of r.result.steps) console.log(s.i, s.cmd, s.ok, s.err || ''); process.exit(1); }
  const ms = 1000 / (o.hz || 90), S = o.segs.map(s => ({ ...s, gpu: gpuOf(r, s.w0, s.w1, true) })), mean = a => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : NaN), zero = mean(S.filter(s => s.name === 'empty' && s.gpu !== null).map(s => s.gpu));
  console.log(`${o.hz} Hz; the empty eye ${zero.toFixed(1)} % = ${(zero / 100 * ms).toFixed(2)} ms; ${o.err || 'no errors'}; GL ${o.gl}\n`);
  for (const n of [...new Set(S.map(s => s.name))]) { const L = S.filter(s => s.name === n), G = L.filter(s => s.gpu !== null).map(s => s.gpu); console.log(n.padEnd(9), ((o.says[n] || {}).what || '').padEnd(36), 'GPU', mean(G).toFixed(1).padStart(5), '%  cost', ((mean(G) - zero) / 100 * ms).toFixed(2), 'ms  p95', Math.max(...L.map(s => s.p95)), ' missed', L.reduce((a, s) => a + s.miss, 0), ' calls', L[0].calls, ' tri k', L[0].tri, ' js', L[0].js); }
  for (const p of o.pics) console.log('picture', p.name, p.n || p.err);
} else console.log('plan <out.json> [names] | read <record.json>');
