// The test of All the way in 3 (src/SPEC.md, "Tests"): node, and a browser for the last check. The harness's bundle (build.mjs --harness: the kit,
// the pasted files and the sets) and three.js run in a vm; every set is made, the frames composed and the levels built as
// the engine does it (diveKit, diveSetup, FORMS.load, diveGround, diveBuild), and nothing is drawn. One line a check, then a
// summary; exits 1 on a failure. The checks that need a picture are src/shot.mjs's: I (--band), J (--swaps), K (--clear),
// M (--compile), N (--linear).
//   A clock       Z every 1 ms: strictly falling on (0, T]; its rate continuous; the comfort band; the anchors to 1e-9; and the
//                 same as dive's: Z(t) at 50 times and every 10 ms, the tilt, the turn, the bands, the voice's words, cues
//                 and table, the ruler, the recording's bytes; every fact and how its numbers are written
//   B coverage    every 0.005 decades: the largest cover(Z) of the levels drawn is at least 0.95 (the page's view, 1 unit about
//                 the focus; around you, the floor 6.7 units about it)
//   C sizes       every 0.05 decades each model a set's counts(Z) names (models: [{ name, px, level, levels: [{ px, tris }],
//                 here }]) is absent under its first size (8 px; the thread 3), there from 12, at the level its px asks for, and
//                 under 300 triangles to 60 px, 3,000 to 250; a model file's own `levels` go before this table
//                 (sooner: [factors] beside them, .4 at the least: the few copies the eye follows take the file's levels at that part of their size)
//   D containment in float64 down the chain: each child's drawn ball (child.r, else its unit ball) inside its parent (contains)
//                 and at most 0.4 units over the focus when it fills the view (f = 1); each L from FACTS
//   E purity      300 Z in order and shuffled give the same state (uniforms, visibility, draw ranges, instance counts, every
//                 place, turn and scale); nothing made, uploaded or drawn at random after the load
//   F precision   s x |x'| x 6e-8 <= 1e-4 view units within 3 units of the focus (16-bit places: half a step <= 1e-3); every
//                 group at 0, but for what is outdoors on the way into the belly: all of it by the very same PL.body.lift(Z), and what
//                 lies in the belly back at 0 in it; and nothing but what lies in the belly is pressed into the trunk (BODY_HOLD)
//   G prewarm     everything a set draws is sent to the card (one thing a frame at 72 a second) at least 2 decades before its f
//                 reaches 10^-3
//   H budget      every 0.05 decades around you: ms = 0.006 x (operations of the pixels that show + 0.65 x those of a cut thing's
//                 other pixels) + 1.5 x triangles / 100,000 (the line measured on a Quest 3, SPEC.md section 9), at most 4.5
//                 settled and 6.0 while two scales show (within 0.3 decades of a hand-over); triangles, draws, programs,
//                 points, glass against the plan's two columns; what counts(Z) says is what the group draws; and the build's
//                 data and textures (build.mjs --sizes). The pixels are counted in headless Chromium, an eye 96 degrees high,
//                 looking level and at the focus, the dearer: what passes the depth in the order it is drawn; and, since a
//                 thing with a cut ('cap') writes its own depth and nothing of it is hidden early, every triangle's pixels of
//                 those, which load(Z) must say too. --no-browser: load(Z)'s word is taken for all of it
//   L AR          a headset's AR: no backdrop, the medium's alpha on (uMed.w 1), the scale's shade darker; VR the other way round;
//                 only the levels that may be cut are (the lobule rides, cell to chromatin capped; the liver's skin opens and is cut by nothing); the
//                 slab's numbers in order; the sky keeps the outdoors' light down to the opening; and the frame in e7_app.js is the engine's own but for its one line
//   M costs       no material costs a pixel more than D3.limit allows
//   N the curve   the output's line is word for word the same in look.js, lens.js and shot.mjs
//   O opening     no piece of a scene's build (from one yield to the next) runs longer than 8 ms here, the best of up to three goes, since a
//                 busy machine stops any piece now and then. Measured on 22 December 2026: with this vm's longest pieces at 4 to 7 ms
//                 (most of that the garbage of the pieces before), no turn of the builds on a Quest 3, 4 ms and what its last piece runs over,
//                 took more than 8.4 ms of the 11.1 of a frame at 90 a second (SPEC.md section 7)
//   Q around      what surrounds you from the cell on (sets/around.js): no direction from the seat without its closed wall at any Z from -4.5
//                 on, the hand-overs too, and the backdrop left out only where that is so; nothing of it within 0.8 m of the seat's eye point, nor before the middle of the view
//   R programs    data/shaders.bin holds the text of every program the levels draw with, and no other (src/shaders.mjs writes it): the load asks for them one by
//                 one from its first second on (SPEC.md section 7)
//   P probes      the bench's still tests (sets/probe.js): off unless the bench's switch dive3.probe names one, and then
//                 nothing of them is made; each within its family's limit, tris 150,000 triangles in 22 draws; off again,
//                 everything is as it was; the gate's plans name real ones and its reader's arithmetic holds; then, in headless
//                 Chromium (shot.mjs --probes), each drawn without a shader error, and the fall after them pixel for pixel
//   S scale       the ladder's names and the ruler's value never lie on each other, at any Z, around you and on a page; they are where Z puts them
//                 whatever came before; around you the smallest letters are over half a degree tall and the longest name ends inside both eyes' pictures
//   T text        nothing stands between your seat and the story's panel, or the ladder: the numbers of the rule (models/seat.mjs) are the engine's and the
//                 seat's, every bead, link and cluster of the DNA's data keeps it, and in headless Chromium (shot.mjs --text) nothing at all
//                 is drawn there from the Earth down, with room for a head that moves 10 cm;
//                 and the reader stands clear of the panel and of the ladder, from both eyes, while the words tell of it (Z -7.6 to -8.4)
// usage: node packages/dive3/src/test-dive3.mjs [--bundle <file>] [--pkg <folder>] [--only A,D] [--no-browser]
//   --bundle: a bundle built elsewhere (build.mjs --harness --out <file>); otherwise src/shots/bundle.js is built first;
//   --pkg: the package folder its data/*.bin come from (this one unless said)
import fs from 'fs';
import path from 'path';
import vm from 'vm';
import zlib from 'zlib';
import { execFileSync, spawnSync } from 'child_process';
import { fileURLToPath, pathToFileURL } from 'url';
import { loadThree, threeRev } from '../../../tools/lib/three.mjs';
const here = path.dirname(fileURLToPath(import.meta.url)), root = path.join(here, '..', '..', '..');
const args = process.argv.slice(2), opt = n => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : null; };
const only = opt('--only') ? new Set(opt('--only').split(',')) : null, want = k => !only || only.has(k);
let bundle = opt('--bundle');
if (!bundle) { execFileSync(process.execPath, [path.join(here, 'build.mjs'), '--harness'], { stdio: 'inherit' }); bundle = path.join(here, 'shots', 'bundle.js'); }
let fails = 0, oks = 0;
const ok = (id, m) => { oks++; console.log(`ok   ${id}: ${m}`); };
const bad = (id, m) => { fails++; console.log(`FAIL ${id}: ${m}`); };
const check = (id, cond, m) => (cond ? ok(id, m) : bad(id, m));
const some = (l, n = 5) => l.slice(0, n).join('; ') + (l.length > n ? ` (+${l.length - n})` : '');

// ------------------------------------------------------------------------------------------------- the vm --
let randoms = 0, watchRandom = false;
const M = Object.create(Math);
M.random = () => { if (watchRandom) randoms++; return Math.random(); };
// what the loader of the data files asks of a page: fetch and DecompressionStream over the package's folder, a canvas that
// draws nothing (the pictures of a map are not looked at here)
const pkg = path.resolve(opt('--pkg') || path.join(here, '..'));
const fetch = async u => { const f = path.join(pkg, String(u).replace(/^pkg:/, '')), there = fs.existsSync(f), b = there ? fs.readFileSync(f) : Buffer.alloc(0); return new Response(b, { status: there ? 200 : 404 }); };
const canvas = () => { const c = { width: 1, height: 1, getContext: () => new Proxy({}, { get: (t, k) => (k === 'canvas' ? c : k === 'getImageData' || k === 'createImageData' ? (a, b, w, h) => ({ width: w || a, height: h || b, data: new Uint8ClampedArray(4 * (w || a) * (h || b)) }) : k in t ? t[k] : () => ({ addColorStop() {} })), set: (t, k, v) => { t[k] = v; return true; } }) }; return c; };
const ctx = vm.createContext({ console, Math: M, performance: { now: () => Date.now() }, setTimeout, clearTimeout, queueMicrotask, atob, TextDecoder, Blob, Response, DecompressionStream, URL, fetch, pkgUrl: f => 'pkg:' + f,
  document: { createElement: canvas, createElementNS: canvas }, createImageBitmap: async () => ({ width: 4, height: 4, close() {} }), OffscreenCanvas: function (w, h) { return Object.assign(canvas(), { width: w, height: h }); } });
loadThree(ctx, threeRev(), root);   // (three.js and three-compat.js: THREE_REV picks the copy)
vm.runInContext(fs.readFileSync(bundle, 'utf8'), ctx, { filename: path.basename(bundle) });
const run = src => vm.runInContext(src, ctx), G = run;
// the head of a made-up headset for the scale (its own code asks for one), then the engine's load
run('var GL = { sets: {}, camera: new THREE.PerspectiveCamera(32, 1.6, 0.05, 50) }, XR = { on: false, head: new THREE.Vector3(), R: 0.36, viewH: 1600 }; GL.camera.position.set(0, 0, 3.5);');
const D = run(`(() => {
  const K = diveKit(makeKit(THREE)), sets = GL.sets;
  for (const k of ['scale'].concat(DIVE_CHAIN)) { const s = sets[k] = SETS[k](K); s.uA.value = 1; s.group.visible = false; }
  const world = new THREE.Group(), root = new THREE.Group();
  world.add(root, sets.scale.group);
  for (const k of DIVE_CHAIN) root.add(sets[k].group);
  diveSetup(K, Object.fromEntries(DIVE_CHAIN.map(k => [k, sets[k]])), root);
  return { K, sets, world, root, done: FORMS.load([${args.includes('--shaders') ? '' : "'shaders', "}...diveFiles(sets)]) };
})()`);
{ const t0 = Date.now(); while (!D.done()) { if (Date.now() - t0 > 60000) { bad('load', 'the data files are not in after 60 s'); process.exit(1); } await new Promise(r => setTimeout(r, 1)); } }
// (the texts of data/shaders.bin at hand, as the story's load has them)
if (!args.includes('--shaders')) run("D3.given(FORMS.table('shaders.list'), FORMS.table('shaders.of'))");
// (every turn over before it begins: each call is one piece of a scene's build, the shortest a load's turn can be. OPEN: [level, piece, ms])
const OPEN = []; run('(() => { if (D3.prep) while (!D3.prep()); diveGround(); DIVE_TURN.end = 0; })()');
for (const k of G('DIVE_CHAIN')) { const step = run(`(K => diveBuild(K, '${k}'))`); for (let n = 0, more = true; more && n < 100000; n++) { const t0 = process.hrtime.bigint(); more = step(D.K); OPEN.push([k, n, Number(process.hrtime.bigint() - t0) / 1e6]); } }
run('DIVE_TURN.end = Infinity');
if (args.includes('--pieces')) { fs.writeSync(1, 'PIECES ' + JSON.stringify(OPEN.map(x => +x[2].toFixed(1))) + '\n'); process.exit(0); }   // (check O's own second and third go)
D.world.updateMatrixWorld(true);
const CHAIN = G('DIVE_CHAIN'), C = G('DIVE_CLOCK'), T = C.T, sets = D.sets, stubs = G('D3_STUBS');
const diveZ = G('diveZ'), diveRate = G('diveRate'), diveTAt = G('diveTAt'), FACTS = G('FACTS'), LKEY = G('DIVE_LKEY'), apply = G('diveApply'), drawnAt = G('diveDrawn'), Dv = G('DIVE');
if (stubs.length) console.log(`--   stand-ins in this bundle: ${stubs.join(', ')}`);
const S = {}, XRO = { xr: true, ar: false }, ARO = { xr: true, ar: true }, PGO = { eye: [0, 0, 1] };
const walk = (o, f) => { if (!o.visible) return; f(o); for (const c of o.children) walk(c, f); };
const isDraw = o => o.isMesh || o.isPoints || o.isLine;
// What is drawn with at Z that a card, or three.js, meets for the first time there: lists of corners, pictures, and each program in each of its states (blending, smooth edges, sides). (The load sends every array of numbers and draws once with every material: diveSend, diveFirst.) o: VR or AR
const usesAt = (z, o, id) => {
  const L = new Set(), put = (k, x) => { if (!id.has(x)) id.set(x, id.size); L.add(k + id.get(x)); };
  apply(z, diveTAt(z), S, o); Dv.root.traverseVisible(q => {
    if (!isDraw(q) || !q.geometry || (q.geometry.isInstancedBufferGeometry && !(q.geometry.instanceCount > 0))) return; const m = q.material; if (q.geometry.index) put('i', q.geometry.index);
    put('p', m.vertexShader + m.fragmentShader + [m.transparent, m.alphaToCoverage, m.blending, m.blendSrc, m.blendDst, m.blendSrcAlpha, m.blendDstAlpha, m.side, m.depthWrite, m.depthTest, m.polygonOffset]);
    for (const k in m.uniforms || {}) { const v = m.uniforms[k].value; if (v && v.isTexture && new RegExp(`\\b${k}\\b`).test(m.vertexShader + m.fragmentShader)) put('t', v); }
  });
  return L;
};
// --shaders: the texts of the programs as the card is given them, each once, which each material's text comes to, and the fewest places of the fall (greedily) at which all of
// usesAt is met (and how long a Quest 3's driver takes for each, ms: a line through 60 links timed there on 23 December 2026, 25.8 + 4.53 for every hundred of a corner's operations + .72 for every ten of a pixel's) (never on a round Z, where one level hands over to the next), round you in VR and in AR; made here and not looked up (src/shaders.mjs writes them to data/shaders.bin; check R). bare: what is drawn somewhere with a text that is not among them
if (args.includes('--shaders')) {
  const N = JSON.parse(run(`(() => { const list = [], at = new Map(), of = {}; for (const [k, L] of D3.leaned()) { const x = L.v + '|' + L.f; if (!at.has(x)) { at.set(x, list.length); list.push([L.v, L.f]); } of[k] = at.get(x); } const ms = list.map(([v, f]) => { const o = D3.ops({ vertexShader: v, fragmentShader: f, defines: {} }); return Math.round(25.8 + .0453 * o.v + .072 * o.f); }); return JSON.stringify({ list, of, ms }); })()`)), has = new Set(N.list.map(x => x.join('|'))), bare = new Set();
  N.at = {}; for (const [who, o] of [['vr', XRO], ['ar', ARO], ['page', PGO]]) {
    const id = new Map(), Zs = Array.from({ length: 1570 }, (_, i) => Math.round(7295 - 10 * i) / 1000), U = Zs.map(z => { const l = usesAt(z, o, id); Dv.root.traverseVisible(q => { const m = q.material; if (isDraw(q) && m && m.isRawShaderMaterial && !has.has(m.vertexShader + '|' + m.fragmentShader)) bare.add(`${q.name} (${who} Z ${z})`); }); return l; });
    if (who === 'page') continue; const left = new Set(U.flatMap(l => [...l])), at = []; while (left.size) { let best = 0, most = 0; U.forEach((l, i) => { let n = 0; for (const x of l) if (left.has(x)) n++; if (n > most) { most = n; best = i; } }); at.push(Zs[best]); for (const x of U[best]) left.delete(x); } N.at[who] = at.sort((a, b) => b - a);
  }
  N.bare = [...bare].slice(0, 5); fs.writeSync(1, 'SHADERS ' + JSON.stringify(N) + '\n'); process.exit(0);
}
// how many of a geometry's things draw: its range, its copies
const drawCount = o => { const g = o.geometry, all = g.index ? g.index.count : g.attributes.position.count, n = Math.min(Math.max(0, all - g.drawRange.start), g.drawRange.count); return { n, k: g.isInstancedBufferGeometry ? Math.min(g.instanceCount, 1e9) : o.isInstancedMesh ? o.count : 1 }; };

// ------------------------------------------------------------------------------------------------ A clock --
if (want('A')) {
  const chk = G('diveCheck')(C, 0.001, false);
  check('A comfort', chk.ok, chk.ok ? `r ${chk.rMin.toFixed(4)} to ${chk.rMax.toFixed(4)} decades/s on [3, T - 3]; |dr/dt| ${chk.aMax.toFixed(4)} (ends ${chk.aEnd.toFixed(4)})` : chk.msgs.join('; '));
  let prev = diveZ(0), down = true, at = 0, jump = 0, rp = diveRate(0.0005), dmax = 0;
  for (let i = 1; i <= T * 1000; i++) { const t = i / 1000, z = diveZ(t), r = diveRate(t); if (!(z < prev)) { down = false; at = t; } dmax = Math.max(dmax, Math.abs(r - rp)); rp = r; prev = z; }
  check('A falling', down, down ? 'Z strictly falls every 1 ms on (0, T]' : `Z does not fall at ${at} s`);
  for (let i = 1; i < C.P.length; i++) { const p = C.P[i - 1], q = C.P[i], a = G('diveR')(p, p.w), b = G('diveR')(q, 0); jump = Math.max(jump, Math.abs(a - b), Math.abs(p.t0 + p.w - q.t0)); }
  check('A continuous', jump < 1e-9 && dmax <= 0.0401 * 0.001 + 1e-12, `largest jump of r at a joint ${jump.toExponential(1)}; largest change in 1 ms ${dmax.toExponential(2)}`);
  let miss = 0;
  for (const b of C.bands) miss = Math.max(miss, Math.abs(diveZ(b.t0) - b.z0), Math.abs(diveZ(b.t1) - b.z1));
  check('A anchors', miss < 1e-9 && Math.abs(diveZ(0) - 7.3) < 1e-9 && Math.abs(diveZ(T) + 8.4) < 1e-9, `every band's (t, Z) hit to ${miss.toExponential(1)}; Z(0) = ${diveZ(0)}, Z(T) = ${diveZ(T).toFixed(12)}`);
  // dive's own numbers, read from its sources (its numbers and its clock alone, in a vm of their own)
  const src = k => path.join(root, 'packages', k, 'src'), plain = f => fs.readFileSync(f, 'utf8').replace(/^if \(typeof module !== 'undefined'\).*$/m, '');
  const c2 = vm.createContext({ console, performance: { now: () => Date.now() } }); loadThree(c2, threeRev(), root);
  vm.runInContext(['facts', 'geodata', 'dive'].map(f => plain(path.join(src('dive'), 'sets', f + '.js'))).join('\n'), c2);
  const O = s => vm.runInContext(s, c2), zO = O('diveZ'), tiltO = O('diveTilt'), azO = O('diveAz'), tilt = G('diveTilt'), az = G('diveAz');
  let d50 = 0, dAll = 0, dT = 0; const line = [];
  for (let i = 0; i < 50; i++) { const t = T * i / 49, a = diveZ(t), b = zO(t); d50 = Math.max(d50, Math.abs(a - b)); if (i % 7 === 0) line.push(`${t.toFixed(1)} s ${a.toFixed(4)}`); }
  for (let t = 0; t <= T; t += .01) dAll = Math.max(dAll, Math.abs(diveZ(t) - zO(t)));
  for (let z = 7.3; z >= -8.4; z -= .01) dT = Math.max(dT, Math.abs(tilt(z) - tiltO(z)), Math.abs(az(z) - azO(z)));
  check('A as dive', d50 === 0 && dAll === 0 && dT === 0, `Z(t) minus dive's: ${d50} at 50 times (${line.join(', ')}), ${dAll} at every 10 ms; the tilt's and the turn's ${dT}`);
  const J = (n, f) => JSON.stringify(f(n)), same = [], other = [];
  for (const n of ['DIVE_BANDS', 'DIVE_CHAIN', 'DIVE_LKEY', 'DIVE_RULER']) (J(n, G) === J(n, O) ? same : other).push(n);
  // (the voice's part of e3_story.js: whole statements, as text)
  const e3 = k => fs.readFileSync(path.join(src(k), 'engine', 'e3_story.js'), 'utf8'), stmt = (s, n) => { const i = s.search(new RegExp(`^const ${n} = `, 'm')); return i < 0 ? null : s.slice(i, s.indexOf(';\n', i)); };
  for (const n of ['NARRATION_SYNC', 'NARRATION_ENDS', 'DIVE_SAY', 'DIVE_CUES', 'DIVE_SHORT']) { const a = stmt(e3('dive3'), n), b = stmt(e3('dive'), n); (a && a === b ? same : other).push(n); }
  const mp3 = k => fs.readFileSync(path.join(root, 'packages', k, 'audio', 'narration.mp3')); (mp3('dive3').equals(mp3('dive')) ? same : other).push('narration.mp3');
  // the panel: every line dive's but the small print of the scenes that are not dive's any more, named here one by one: Earth, river (new sources), park (its own
  // meadow and fair), skin (a round opening, no see-through skin), liver, chromatin and helix (drawn from measured structures now)
  const pts = k => { const s = e3(k), i = s.indexOf('  const P = {'), j = s.indexOf('  const SMALL = {'), e = s.indexOf('\n  };', j); return [s.slice(i, j).replace(/^ *\/\/.*\n/gm, ''), Object.fromEntries([...s.slice(j, e).matchAll(/^    (\w+): (.*),$/gm)].map(m => [m[1], m[2]]))]; };
  const [pa, sa] = pts('dive3'), [pb, sb] = pts('dive'), ch = [...new Set([...Object.keys(sa), ...Object.keys(sb)])].filter(k => sa[k] !== sb[k]);
  // (one line of the points too: in a headset the ruler is not under the view any more)
  const pr = pb.replace('the ruler under the view and the ladder of powers of ten beside it say how', 'the ruler and, to its right, the ladder of powers of ten say how');
  (pr !== pb && pa === pr ? same : other).push('the panel\'s points but the line on the ruler'); (ch.sort().join() === 'chromatin,city,earth,helix,liver,park,river,skin' ? same : other).push(`the small print but ${ch.join(', ')}`);
  check('A words', !other.length, other.length ? `not dive's: ${other.join(', ')}` : `dive's to the digit: ${same.join(', ')}`);
  // (the build changes one line of dive's facts, how a number is written, and leaves out what nothing names: src/build.mjs EDITS, SHARED)
  const real = {}; vm.runInNewContext(fs.readFileSync(path.join(root, 'packages', 'dive', 'src', 'sets', 'facts.js'), 'utf8') + '\nthis.out = JSON.stringify(FACTS);', real); const mine = JSON.stringify(FACTS), num = G('diveNum'), off = [];
  const N = [...Array(3001).keys(), ...Array.from({ length: 400 }, (_, i) => Math.round(1.061 ** i)), 0.5, 1.5, 9.99, 20.1, 0.125, 1500.5].filter(n => n < 1e16); for (const n of N) if (num(n) !== n.toLocaleString('en-GB') && !(n > 999 && n % 1)) off.push(n);
  check('A facts', mine === real.out && !off.length, mine !== real.out ? 'FACTS is not dive\'s' : off.length ? `diveNum writes ${off.length} numbers otherwise than the browser: ${some(off)}` : `dive's to the letter, ${Object.keys(FACTS).length} of them; ${N.length} numbers written as the browser writes them`);
}

// ----------------------------------------------------------------------------------------------- B coverage --
if (want('B')) {
  const none = new Set();
  for (const [name, view, o] of [['page', 1, PGO], ['around', 2.4 / 0.36, XRO]]) {
    const runs = []; let run0 = null, least = 1, leastAt = 0, by = '', n = 0, low = 1;
    const close = z => { if (run0 !== null) runs.push(`${run0.toFixed(3)} to ${z.toFixed(3)} (least ${least.toFixed(2)} at ${leastAt.toFixed(3)}, ${by || 'nothing drawn'})`); run0 = null; };
    for (let i = 0; i <= 3140; i++) {
      const z = 7.3 - i * 0.005; if (i % 10 === 0) apply(z, diveTAt(z), S, o);
      let best = 0, bk = '';
      for (const k of drawnAt(z)) {
        if (typeof sets[k].cover !== 'function') { none.add(k); continue; }
        // (while the Earth's whole disc lies in the view, the space round it is the picture)
        const c = k === 'globe' && Math.pow(10, sets.globe.L - z) <= view ? 1 : sets[k].cover(z, view);
        if (c > best) { best = c; bk = k; }
      }
      low = Math.min(low, best);
      if (best < 0.95) { n++; if (run0 === null) { run0 = z; least = 1; } if (best < least) { least = best; leastAt = z; by = bk; } } else close(z + 0.005);
    }
    close(-8.4);
    check(`B cover ${name}`, !runs.length && !none.size, runs.length ? `${n} of 3141 Z under 0.95 (least ${low.toFixed(2)}): ${some(runs, 6)}` : `cover at least ${low.toFixed(2)} at every one of 3141 Z (${view.toFixed(1)} units about the focus)`);
  }
  if (none.size) bad('B cover()', `no cover(): ${[...none].join(', ')}`);
}

// -------------------------------------------------------------------------------------------------- C sizes --
// the levels a model file states for its models, by name
const FILES = {};
for (const f of fs.existsSync(path.join(here, 'models')) ? fs.readdirSync(path.join(here, 'models')).filter(x => x.endsWith('.mjs')) : []) {
  try { const m = (await import(pathToFileURL(path.join(here, 'models', f)).href)).default; if (m && m.models) for (const [n, o] of Object.entries(m.models)) FILES[n] = o.levels; } catch (e) { console.log(`--   C: src/models/${f} does not load: ${e.message}`); }
}
if (want('C')) {
  const wrong = [], seen = new Map(), nolist = new Set(), early = new Set();
  for (let i = 0; i <= 314; i++) {
    const z = 7.3 - i * 0.05; apply(z, diveTAt(z), S, XRO);
    for (const k of drawnAt(z)) {
      const c = sets[k].counts(z); if (!c.models) { nolist.add(k); continue; }
      for (const m of c.models) {
        const own = FILES[m.name] || FILES[m.name.split('.').pop()], L = own || m.levels || [], first = L.length ? Math.min(8, L[L.length - 1].px) : 8, id = `${m.name} at Z ${z.toFixed(2)} (${m.px.toFixed(0)} px)`;
        const s = seen.get(m.name) || { min: 1e9, max: 0 }; seen.set(m.name, s); if (m.level >= 0) { s.min = Math.min(s.min, m.px); s.max = Math.max(s.max, m.px); }
        if (m.level >= 0 && m.px < first - .01) wrong.push(`${id} drawn under ${first} px`);
        if (m.level < 0 && m.here !== false && m.px >= Math.max(12, L.length ? L[L.length - 1].px : 0)) wrong.push(`${id} not drawn`);
        if (m.level >= 0 && L.length) { const k = m.sooner || [], w = L.findIndex((l, j) => m.px >= l.px * (m.sooner && own ? Math.max(.4, k[j] || 1) : 1)); if (k.length) early.add(m.name); if (w >= 0 && w !== m.level) wrong.push(`${id} at level ${m.level}, its size asks for ${w}`); }
        const tris = m.level >= 0 && L[m.level] ? L[m.level].tris : 0, most = m.px < 60 ? 300 : m.px < 250 ? 3000 : Infinity;
        if (!own && !sets[k].stand && tris > most) wrong.push(`${id} draws ${tris} triangles, ${most} allowed`);
      }
    }
  }
  check('C sizes', !wrong.length && !nolist.size, `${seen.size} models at 315 Z${nolist.size ? `; no models list in counts(): ${[...nolist].join(', ')}` : ''}${wrong.length ? `; ${wrong.length} faults: ${some(wrong, 6)}` : ': none under its first size, each from 12 px on, at the level its size asks for'}${early.size ? `; finer sooner than their file's sizes, as their set says: ${[...early].join(', ')}` : ''}`);
}

// ------------------------------------------------------------------------------------------- D containment --
if (want('D')) {
  const F = G('DIVE.F'), Q = G('DIVE.Q'), rot = G('dqRot'), size = [];
  for (const k of CHAIN) { const s = sets[k], key = LKEY[k], L = FACTS[key] ? Math.log10(FACTS[key].n) : NaN; if (s.Lkey !== key || !(Math.abs(s.L - L) < 1e-9)) size.push(`${k}: L ${s.L} (${s.Lkey}) is not log10 FACTS.${key}.n = ${L}`); }
  check('D size', !size.length, size.length ? size.join('; ') : 'every level\'s L is its FACTS');
  const tops = [], out = [];
  for (let i = 0; i < CHAIN.length - 1; i++) {
    const p = sets[CHAIN[i]], c = sets[CHAIN[i + 1]], r = p.child.r || 1, rc = r * Math.pow(10, c.L - p.L);
    if (typeof p.contains !== 'function') { out.push(`${CHAIN[i]} has no contains()`); continue; }
    if (!p.contains(p.child.at, rc)) out.push(`${CHAIN[i + 1]}'s ball (radius ${rc.toExponential(2)} of ${CHAIN[i]}'s units) is not inside ${CHAIN[i]}${p.sdf ? ` (its middle ${(-p.sdf(p.child.at)).toExponential(2)} deep)` : ''}`);
    // at f = 1 its top at most 0.4 units over the focus, the plane
    const cen = rot(Q[CHAIN[i + 1]], F[CHAIN[i + 1]].map(x => -x)), top = cen[1] + r;
    if (top > 0.4 + 1e-9) out.push(`${CHAIN[i + 1]} reaches ${top.toFixed(3)} units over the focus at f = 1 (the plane: 0.4)`);
    tops.push(`${CHAIN[i + 1]} ${top.toFixed(2)}`);
  }
  check('D inside', !out.length, out.length ? out.join('; ') : `every child's ball inside its parent and under the plane at f = 1 (its top over the focus: ${tops.join(', ')})`);
  const leafK = CHAIN[CHAIN.length - 1], f0 = F[leafK], leaf = sets[leafK].child.at;
  check('D focus', Math.hypot(f0[0] - leaf[0], f0[1] - leaf[1], f0[2] - leaf[2]) < 1e-12 && CHAIN.every(k => String(sets[k].F) === String(F[k])), 'the leaf\'s focus is every level\'s F, composed in float64');
}

// ------------------------------------------------------------------------------------------------- E purity --
const hashState = () => {
  let h = 2166136261 >>> 0;
  const mix = s => { for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } };
  const val = v => (v === null || v === undefined ? 'n' : typeof v === 'number' ? v.toPrecision(10) : typeof v === 'boolean' ? (v ? 't' : 'f') : v.elements ? Array.from(v.elements, x => x.toPrecision(9)).join(',') : v.isColor ? [v.r, v.g, v.b].join(',')
    : v.toArray ? v.toArray().map(x => x.toPrecision(9)).join(',') : v.isTexture ? 'tex' + v.id : Array.isArray(v) ? v.map(val).join(',') : '?');
  for (const k in Dv.u) mix(k + '=' + val(Dv.u[k].value));
  mix(Dv.bg && Dv.bg.visible ? 'b1' : 'b0');
  { const a = G('AROUND'), names = ['uShell', 'uHole', 'uOut', 'uLip', 'uDusk', 'uAirs', 'uLight']; for (const m of a.drawn) mix(`|${m.name}${m.geometry.uuid}${m.material.uuid}${m.geometry.instanceCount || ''}${names.map(u => (m.material.uniforms[u] ? val(m.material.uniforms[u].value) : '')).join()}`); }
  for (const k of ['scale'].concat(CHAIN)) {
    mix(`${k}|${sets[k].group.visible ? 1 : 0}`);
    walk(sets[k].group, o => {
      mix(`|${o.position.toArray().concat(o.scale.toArray()).map(x => x.toPrecision(9)).join(',')}|${o.quaternion.toArray().map(x => x.toFixed(9)).join(',')}`);
      if (o.geometry) { const g = o.geometry; mix(`|${g.drawRange.start},${g.drawRange.count},${g.isInstancedBufferGeometry ? g.instanceCount : ''}`); }
      if (o.isInstancedMesh) mix(`|i${o.count}`);
      for (const m of [].concat(o.material || [])) { mix(`|m${m.visible ? 1 : 0}${m.opacity}`); for (const u in m.uniforms || {}) if (m.uniforms[u] !== Dv.u[u]) mix(u + '=' + val(m.uniforms[u].value)); }
    });
  }
  return h;
};
if (want('E')) for (const [mode, o] of [['page', PGO], ['around', XRO]]) {
  const Zs = Array.from({ length: 300 }, (_, i) => 7.3 - 15.7 * i / 299);
  const frame = z => { const t = diveTAt(z); apply(z, t, S, o); sets.scale.update(S, t, 0); return hashState(); };
  frame(0);   // (whatever a first frame makes once)
  const vers = new Map();
  for (const k of Object.keys(sets)) sets[k].group.traverse(o => { if (o.geometry) { for (const a of Object.values(o.geometry.attributes)) vers.set(a, a.version); if (o.geometry.index) vers.set(o.geometry.index, o.geometry.index.version); } if (o.isInstancedMesh) vers.set(o.instanceMatrix, o.instanceMatrix.version); for (const m of [].concat(o.material || [])) for (const u of Object.values(m.uniforms || {})) if (u.value && u.value.isTexture) vers.set(u.value, u.value.version); });
  const T3 = ctx.THREE, made = {}, orig = {};
  for (const n of Object.keys(T3)) { const f = T3[n]; if (typeof f !== 'function' || !/^[A-Z]/.test(n) || !/(Geometry|Material|Texture|Mesh|Points|Line|Group|Object3D|BufferAttribute|Sprite|Vector[234]|Matrix[34]|Quaternion|Color)$/.test(n)) continue; orig[n] = f; T3[n] = new Proxy(f, { construct(tg, a, nt) { made[n] = (made[n] || 0) + 1; return Reflect.construct(tg, a, nt); } }); }
  watchRandom = true; randoms = 0;
  const A = new Map(); for (const z of Zs) A.set(z, frame(z));
  const sh = Zs.slice(); let x = 7; const r = () => (x = (x * 1103515245 + 12345) % 2147483648) / 2147483648;
  for (let i = sh.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [sh[i], sh[j]] = [sh[j], sh[i]]; }
  let diff = 0, first = null;
  for (const z of sh) if (frame(z) !== A.get(z)) { diff++; if (first === null) first = z; }
  watchRandom = false;
  for (const n in orig) T3[n] = orig[n];
  const nm = Object.entries(made).map(([n, c]) => `${n} x${c}`).join(', '), up = [...vers].filter(([a, v]) => a.version !== v).length;
  check(`E ${mode}`, !diff && !nm && !up && !randoms, `${diff ? `${diff} of 300 Z give another state when visited out of order (first at Z ${first.toFixed(3)})` : 'the same state at 300 Z in order and shuffled'}; ${nm ? `made after the load: ${nm}` : 'nothing made'}; ${up ? `${up} arrays or textures changed` : 'nothing uploaded'}; ${randoms ? `Math.random ${randoms} times` : 'nothing at random'}`);
}
if (want('E')) {
  const src = fs.readdirSync(path.join(here, 'sets')).filter(f => f.endsWith('.js')).filter(f => /Math\.random\b/.test(fs.readFileSync(path.join(here, 'sets', f), 'utf8').replace(/\/\/.*$/gm, '')));
  check('E no random', !src.length, src.length ? `Math.random in ${src.join(', ')}` : 'no Math.random in a set');
}

// the page turns the content as it falls (diveAz); from the liver in the light is held to the view, so on the screen it stands still
if (want('E')) {
  const w = (z, az) => { apply(z, 0, S, { eye: [0, 0, 1], az }); return Dv.u.uKey.value.clone().transformDirection(Dv.u.uRootW.value); }; let held = 0, turns = 9;
  for (const z of [-3, -5, -7.3, -8.4]) { const a = w(z, 0); for (const az of [-70, 25, 140]) held = Math.max(held, a.distanceTo(w(z, az))); }
  for (const z of [6, 1]) turns = Math.min(turns, w(z, 0).distanceTo(w(z, 40)));
  check('E light', held < 1e-6 && turns > .1, `the content turned by hand: the key moves ${held.toExponential(1)} on the screen from Z -3 in, and at least ${turns.toFixed(2)} (with the ground) outdoors`);
}

// ---------------------------------------------------------------------------------------------- F precision --
if (want('F')) {
  let worst = 0, where = '', worst16 = 0, where16 = ''; const moved = new Set(), near = new Map();
  // (the place nearest the edge of the ball of 3 units, found once a geometry: the largest |x'| under every limit)
  const radii = o => {
    const g = o.geometry; if (near.has(g)) return near.get(g);
    const p = g.attributes.position, a = p.array, n = p.itemSize, f16 = p.normalized, box = g.userData.box || [[0, 0, 0], [1, 1, 1]], q = f16 ? 65535 : 1, ip = g.attributes.iPos, R = [];
    if (ip) for (let j = 0; j < ip.count; j++) R.push(Math.hypot(ip.array[4 * j], ip.array[4 * j + 1], ip.array[4 * j + 2]));
    else { const step = Math.max(1, Math.floor(p.count / 20000)); for (let j = 0; j < p.count; j += step) R.push(Math.hypot(...[0, 1, 2].map(c => box[0][c] + box[1][c] * a[n * j + c] / q))); }
    R.sort((x, y) => x - y); const e = { R, half: f16 && !ip ? Math.max(...box[1]) / 65535 / 2 : 0 }; near.set(g, e); return e;
  };
  const lift = new ctx.THREE.Vector3(), at = new ctx.THREE.Vector3(), pressed = new Set(); let shifted = 0;
  const inBelly = (k, o) => { if (k === 'liver') return true; for (; o; o = o.parent) if (o.name === 'd3:belly') return true; return false; };
  for (let i = 0; i <= 157; i++) {
    const z = 7.3 - i * 0.1; apply(z, diveTAt(z), S, PGO); lift.set(...G('PL').body.lift(z, false, [])).multiplyScalar(.002 * 10 ** -z);
    for (const k of CHAIN) {
      const s = sets[k]; if (!s.group.visible) continue; const out = CHAIN.indexOf(k) < CHAIN.indexOf('liver'); if (out && lift.lengthSq()) shifted++;
      if (out ? s.group.position.distanceTo(lift) > 1e-9 : s.group.position.lengthSq() !== 0) moved.add(k);
      s.group.traverse(o => { if (o !== s.group && o.isGroup && o.position.lengthSq() !== 0 && at.copy(o.position).applyQuaternion(s.group.quaternion).multiplyScalar(s.group.scale.x).add(s.group.position).length() > 1e-6) moved.add(k + ' ' + o.name); });
      const sc = s.group.scale.x;
      walk(s.group, o => {
        if (!isDraw(o) || !o.geometry.attributes.position) return;
        for (const m of [].concat(o.material)) if (m.uniforms && m.uniforms.uHold && m.uniforms.uHold.value.w >= .5 && !inBelly(k, o)) pressed.add(k + ' ' + o.name);
        const e = radii(o), lim = 3 / sc; let lo = 0, hi = e.R.length; while (lo < hi) { const m = (lo + hi) >> 1; if (e.R[m] <= lim) lo = m + 1; else hi = m; }
        if (lo) { const x = sc * e.R[lo - 1] * 6e-8; if (x > worst) { worst = x; where = `${k} ${o.name} at Z ${z.toFixed(1)}`; } if (sc * e.half > worst16) { worst16 = sc * e.half; where16 = `${k} ${o.name} at Z ${z.toFixed(1)}`; } }
      });
    }
  }
  check('F precision', worst <= 1e-4 && worst16 <= 1e-3 && !moved.size, `worst float32 error near the focus ${worst.toExponential(2)} view units (${where || 'none'})${worst16 ? `; half a 16-bit step ${worst16.toExponential(2)} (${where16})` : ''}; groups off their place: ${[...moved].join(', ') || 'none'} (${shifted} times one that is outdoors, shifted over the liver by the one table)`);
  // (BODY_HOLD, sets/body.js: the trunk's wall presses in what lies in the belly. The person and the blanket's things wear the same text: pressed too, feet and shoes were stumps)
  check('F nigh', G('D3').NIGH[2] === G('PARK_OUT'), `the person stands before the lawn as long as there is a lawn (D3.NIGH and PARK_OUT: ${G('D3').NIGH[2]}, ${G('PARK_OUT')})`);
  check('F pressed', !pressed.size, `pressed into the trunk though not in the belly: ${[...pressed].join(', ') || 'none'}`);
}

// ------------------------------------------------------------------------------------------------ G prewarm --
if (want('G')) {
  let n = 0; const late = [];
  for (const k of ['scale'].concat(CHAIN)) {
    const q = new Set(sets[k].prime || []); sets[k].group.traverse(o => { if (isDraw(o)) { q.add(o.geometry); for (const m of [].concat(o.material)) for (const u of Object.values(m.uniforms || {})) if (u.value && u.value.isTexture) q.add(u.value); } });
    n += Math.max(1, q.size); if (k === 'scale') continue;
    const need = diveTAt(sets[k].L + 5), ready = n / 72;
    if (need > 0 && ready > need) late.push(`${k} (ready ${ready.toFixed(2)} s, needed by ${need.toFixed(2)} s)`);
  }
  check('G prewarm', !late.length, `${n} things to send; late: ${late.join(', ') || 'none'}`);
}

// ------------------------------------------------------------------------------------------------- H budget --
const isCap = m => !!(m.userData && m.userData.d3 && m.userData.d3.cut === 'cap');
// What an eye shades at each Z, in src/harness.html: { layers, ops, capLayers, capOps: what passes the depth in the order it is
// drawn, without a cut and with one; free: what nothing covers; caps: [{ k: its set, name, family, ops, n, up }], each cut thing
// drawn alone, every pixel of every triangle adding one (up: of it over the cut) }. Gives Map(Z to 3 places -> that), seen the
// way (level, or at the focus) that costs more. A name in Zs: that probe of sets/probe.js instead, seen level
// (BACK: what a pixel of the backdrop costs, counted like all others. A material that melts goes among the see-through things and back: its double does the same)
const BACK = G('D3').ops(G('D3').mat('haze', {})).f, LINE = { op: .006, hidden: .65, tris: 1.5 }, lineMs = (e, tris) => LINE.op * e + LINE.tris * tris / 1e5, eyeOps = e => e.ops + e.capOps + LINE.hidden * Math.max(0, e.caps.reduce((a, c) => a + c.n * c.ops, 0) - e.capOps) + BACK * e.free;
async function eyeCount(Zs) {
  const { serve } = await import('../../../tools/lib/serve.mjs'), { launch } = await import('../../../tools/lib/browser.mjs'), srv = await serve(root), b = await launch('soft'), out = new Map();
  try {
    const pg = await b.newPage({ viewport: { width: 300, height: 314 } }), errs = []; pg.on('pageerror', e => errs.push(e.message)); pg.on('console', m => { if (m.type() === 'error' && !/favicon/.test(m.text())) errs.push(m.text().slice(0, 600)); });
    await pg.route(u => u.pathname === '/dive-private-bundle.js', r => r.fulfill({ status: 200, contentType: 'text/javascript', body: fs.readFileSync(path.resolve(bundle), 'utf8') }));
    await pg.route(u => /\/packages\/dive3\/data\/[\w-]+\.bin$/.test(u.pathname), r => { const f = path.join(pkg, 'data', path.basename(new URL(r.request().url()).pathname)); return fs.existsSync(f) ? r.fulfill({ status: 200, contentType: 'application/octet-stream', body: fs.readFileSync(f) }) : r.fulfill({ status: 404, body: '' }); });
    await pg.goto(`${srv.url}packages/dive3/src/harness.html?z=-5&nofocus&noscale&sur&look=level&fov=96&bundle=/dive-private-bundle.js`); await pg.waitForFunction('window.__ready === true', null, { timeout: 100000 });
    for (let i = 0; i < Zs.length; i += 8) for (const [z, l] of await pg.evaluate(zs => {
      const W = 150, H = 157, T = window.__cutT = window.__cutT || { rt: new THREE.WebGLRenderTarget(W, H), rf: new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType }), mats: new Map(), px: new Uint8Array(4 * W * H), pf: new Uint16Array(4 * W * H), n: { value: new THREE.Vector4() } }, res = [], cap = m => m.userData.d3 && m.userData.d3.cut === 'cap', soft = m => !!m.userData.d3 && m.userData.d3.family === 'soft';
      // how: 0 a cut thing's every pixel, 1 what passes the depth in the order of drawing: (layers, operations) of the uncut in r and g, of the cut in b and a
      const one = (m, how) => { const key = m.uuid + how; let c = T.mats.get(key); if (c) { c.transparent = how ? m.transparent : false; return c; } c = m.clone(); for (const k in m.uniforms) c.uniforms[k] = m.uniforms[k]; T.mats.set(key, c); const o = (D3.ops(m).f / 256).toFixed(5);
        const out = m.isRawShaderMaterial ? 'd3Out' : 'gl_FragColor'; c.fragmentShader = m.fragmentShader.replace(/void main\(/, 'void d3Main0(') + (how ? `\nvoid main() { d3Main0(); ${out} = vec4(${cap(m) ? `0.0, 0.0, 1.0, ${o}` : `${soft(m) ? '0.0' : '1.0'}, ${o}, 0.0, 0.0`}); }` : `\nvoid main() { ${out} = vec4(1.0, step(uCut, vP.y), 0.0, 0.0) / 255.0; }`);
        c.transparent = how ? m.transparent : false; c.alphaToCoverage = false; c.blending = THREE.CustomBlending; c.blendEquationAlpha = c.blendSrcAlpha = c.blendDstAlpha = null; c.blendSrc = c.blendDst = THREE.OneFactor; c.depthTest = c.depthWrite = !!how; if (how) { c.depthWrite = m.depthWrite; c.depthTest = m.depthTest; } return c; };
      renderer.setClearColor(0, 0);
      for (const z of zs) {
        const pb = typeof z === 'string'; probe = pb ? z : ''; put(pb ? -5 : z, diveTAt(pb ? -5 : z)); GL.sets.scale.group.visible = false; const back = !DIVE.bg || pb || DIVE.bg.visible; if (DIVE.bg) DIVE.bg.visible = false;
        const all = [], caps = []; let tris = 0; for (const k of pb ? ['probe'] : DIVE_CHAIN) (function walk(o) { if (!o.visible) return; if (o.isMesh || o.isPoints || o.isLine) { const g = o.geometry, d3 = o.isMesh && o.material.userData.d3; all.push([o, o.material, d3]); if (d3 && cap(o.material)) caps.push([k, o, o.material]); if (o.isMesh) tris += Math.min(g.drawRange.count, g.index ? g.index.count : g.attributes.position.count) / 3 * (g.isInstancedBufferGeometry ? g.instanceCount : 1); } o.children.forEach(walk); })(pb ? DPROBE.g : GL.sets[k].group);
        // (what surrounds you, sets/around.js: walls that take the backdrop's place, or are laid over it)
        if (!pb) for (const m of AROUND.drawn) { const g = m.geometry; all.push([m, m.material, m.material.userData.d3]); tris += (g.index ? g.index.count : g.attributes.position.count) / 3 * (g.isInstancedBufferGeometry ? g.instanceCount : 1); }
        const looks = [];
        for (const i of [0, 1]) {
          if (i) camera.lookAt(0, 0, 0); else camera.rotation.set(0, 0, 0); camera.updateMatrixWorld();
          for (const [o, m, d3] of all) { o.visible = !!d3; if (d3) o.material = one(m, 1); }
          renderer.setRenderTarget(T.rf); renderer.clear(); renderer.render(scene, camera); renderer.readRenderTargetPixels(T.rf, 0, 0, W, H, T.pf); const s = [0, 0, 0, 0]; let free = 0; for (let j = 0; j < T.pf.length; j += 4) { for (let q = 0; q < 4; q++) s[q] += THREE.DataUtils.fromHalfFloat(T.pf[j + q]); if (back && !(T.pf[j] + T.pf[j + 2])) free++; }
          const L = { layers: s[0] / W / H, ops: s[1] * 256 / W / H, capLayers: s[2] / W / H, capOps: s[3] * 256 / W / H, free: free / W / H, tris, caps: [] };
          for (const [o, m] of all) { o.visible = false; o.material = m; }
          for (const [k, o, m] of caps) {
            o.visible = true; o.material = one(m, 0); renderer.setRenderTarget(T.rt); renderer.clear(); renderer.render(scene, camera); renderer.readRenderTargetPixels(T.rt, 0, 0, W, H, T.px); let n = 0, up = 0; for (let j = 0; j < T.px.length; j += 4) { n += T.px[j]; up += T.px[j + 1]; }
            L.caps.push({ k, name: o.name, family: m.userData.d3.family, ops: D3.ops(m).f, n: n / W / H, up: up / W / H }); o.visible = false; o.material = m;
          }
          for (const [o] of all) o.visible = true;
          looks.push(L);
        }
        renderer.setRenderTarget(null); res.push([z, looks]);
      }
      return res;
    }, Zs.slice(i, i + 8))) out.set(typeof z === 'string' ? z : z.toFixed(3), typeof z !== 'string' && eyeOps(l[1]) > eyeOps(l[0]) ? l[1] : l[0]);
    if (errs.length) bad('H cut', `the count of the cut things' layers: ${some(errs, 3)}`);
  } finally { await b.close(); await srv.close(); }
  return out;
}
if (want('H')) {
  const LIM = { settled: { ms: 4.5, tris: 150000, draws: 22, programs: 10, glass: 1, points: 20000 }, two: { ms: 6, tris: 170000, draws: 26, programs: 14, glass: 2, points: 20000 } };
  // (where two scales show: the hand-overs of the plan's journey, recording seconds)
  const seams = [56, 93, 121, 142, 163, 181, 208, 230].map(s => diveZ(s / 1.1)), two = z => seams.some(s => Math.abs(z - s) <= .3);
  const AR = G('AROUND'), bgOn = () => (G('DIVE').bg && !G('DIVE').bg.visible ? 0 : 1), over = new Map(), lies = [], rows = [], bands = G('DIVE_BANDS'), noload = new Set(), short = new Map();
  const eyes = args.includes('--no-browser') ? null : await eyeCount(['loaf.near'].concat(bands.flatMap(b => { const l = []; for (let z = b.z0; z >= b.z1 - 1e-9; z -= 0.05) l.push(z); return l; })));
  if (!eyes) console.log('--   H: what the eye shades is load(Z)\'s word (--no-browser)');
  for (const b of bands) {
    const pk = { ms: 0, ops: 0, tris: 0, draws: 0, programs: 0, glass: 0, points: 0 };
    for (let z = b.z0; z >= b.z1 - 1e-9; z -= 0.05) {
      const t = diveTAt(z); apply(z, t, S, XRO); sets.scale.group.visible = true; sets.scale.update(S, t, 0);
      const sum = { ms: 0, ops: 0, tris: 0, draws: 0, programs: 0, glass: 0, points: 0 }, progs = new Set(), sc = sets.scale.counts(), by = [], eye = eyes && eyes.get(z.toFixed(3)); let shown = 0;   // (shown: how much of the eye load(Z) says they cover)
      sum.tris = sc.tris || 0; sum.draws = sc.draws + bgOn(); sum.points = sc.points || 0;   // (and the backdrop's one, where a wall of sets/around.js does not stand in its place)
      { const c = AR.counts(z), real = AR.drawn.reduce((a, m) => a + drawCount(m).n / 3 * drawCount(m).k, 0); sum.draws += c.draws; sum.tris += c.tris; sum.glass += c.glass; for (const m of AR.drawn) progs.add(m.material.vertexShader + m.material.fragmentShader + JSON.stringify(m.material.defines || {})); if (c.draws !== AR.drawn.length || Math.abs(c.tris - real) > .5) lies.push(`around at Z ${z.toFixed(2)}: counts() says ${c.draws} draws, ${c.tris} triangles, ${AR.drawn.length} and ${real} are drawn`); }
      walk(sets.scale.group, o => { if (isDraw(o)) progs.add(o.material.uuid); }); if (bgOn()) progs.add('back');
      for (const k of drawnAt(z)) {
        let own = 0; const c = sets[k].counts(z), said = { draws: c.draws, tris: c.tris, points: c.points || 0 }, real = { draws: 0, tris: 0, points: 0 };
        for (const f of ['draws', 'tris', 'points', 'glass']) sum[f] += c[f] || 0;
        walk(sets[k].group, o => { if (!isDraw(o) || o.material.visible === false) return; const q = drawCount(o); if (!q.n || !q.k) return; real.draws++; if (o.isMesh) real.tris += q.n / 3 * q.k; if (o.isPoints) real.points += q.n * q.k; const m = o.material; progs.add(m.isShaderMaterial ? m.vertexShader + m.fragmentShader + JSON.stringify(m.defines || {}) : m.uuid); });
        for (const f in said) if (Math.abs(said[f] - real[f]) > .5 + .01 * real[f]) lies.push(`${k} at Z ${z.toFixed(2)}: counts() says ${Math.round(said[f])} ${f}, ${Math.round(real[f])} are drawn`);
        if (typeof sets[k].load !== 'function') { noload.add(k); continue; }
        const seen = eye ? eye.caps.filter(m => m.k === k) : [], names = seen.map(m => m.name), fams = seen.map(m => m.family), n = seen.reduce((a, m) => a + m.n, 0);
        // (which of load(Z)'s rows are its cut things': cut: 'cap', a cut mesh's name, or, with neither, a cut mesh's family)
        const mine = l => n > 0 && (l.cut === 'cap' || names.includes(l.name) || (!l.cut && !l.name && fams.includes(l.family))), cut = [0, 0];
        for (const l of sets[k].load(z)) { const y = l.share * l.over, c = mine(l); if (c) { cut[0] += y; cut[1] += y * l.ops; } shown += l.share; own += l.ops * (l.cut === 'cap' || c ? l.share + LINE.hidden * Math.max(0, y - l.share) : y); }
        sum.ops += own;
        if (n > .1 && n > 1.25 * cut[0]) { const s = short.get(k) || { by: 0 }; if (n - cut[0] > s.by) short.set(k, { by: n - cut[0], stand: !!sets[k].stand, say: `${k} at Z ${z.toFixed(2)}: load() says ${cut[0].toFixed(2)} layers for ${names.join(', ')}, their triangles shade ${n.toFixed(2)} (${seen.reduce((a, m) => a + m.up, 0).toFixed(2)} of it over the cut)` }); }
        by.push([lineMs(own, c.tris), `${k}${sets[k].stand ? ' (a stand-in)' : ''}`]);
      }
      sum.ops = eye ? eyeOps(eye) : sum.ops + BACK * Math.max(0, 1 - shown);   // (the backdrop fills what nothing else does)
      sum.programs = progs.size; sum.ms = lineMs(sum.ops, sum.tris + sum.points);   // (a light costs what a triangle does)
      // (without a browser the shading is load(Z)'s word, which counts what stands behind other things too: 5.8 ms where the
      // browser counts 3.5. So a third more is let through there, a net for the push tier; the limit itself is kept by the count)
      const L0 = two(z) ? LIM.two : LIM.settled, L = eyes ? L0 : { ...L0, ms: L0.ms * 4 / 3 };
      // (the worst of each limit in a chapter, and whose pixels cost most there)
      for (const f in L) if (sum[f] > L[f] * (1 + 1e-9)) { const id = b.key + f, o = over.get(id) || { n: 0, r: 0 }; o.n++; if (sum[f] / L[f] > o.r) { by.sort((p, q) => q[0] - p[0]); o.r = sum[f] / L[f]; o.say = `${b.key}: ${f} ${f === 'ms' ? sum[f].toFixed(1) : Math.round(sum[f])} > ${L[f]} at Z ${z.toFixed(2)}, most of it ${by[0][1]} ${by[0][0].toFixed(1)} ms`; } over.set(id, o); }
      for (const f in pk) pk[f] = Math.max(pk[f], sum[f]);
    }
    rows.push(`${b.key} ${pk.ms.toFixed(1)} ms, ${Math.round(pk.ops)} ops, ${Math.round(pk.tris / 1000)}k, ${pk.draws} draws, ${pk.programs} programs`);
  }
  check('H budget', !over.size && !noload.size, `peaks: ${rows.join(' | ')}${over.size ? `; OVER: ${[...over.values()].map(o => `${o.say} (${o.n} places)`).join('; ')}` : ''}${noload.size ? `; no load(): ${[...noload].join(', ')}` : ''}`);
  // (and ten times as fine, draws and triangles alone: a change of level lasts 0.01 to 0.035 decades, two levels drawn at once)
  { const most = { draws: [0, 0], tris: [0, 0] }, past = [];
    for (let z = bands[0].z0; z >= bands[bands.length - 1].z1; z -= .005) {
      apply(z, diveTAt(z), S, XRO); sets.scale.group.visible = true; sets.scale.update(S, diveTAt(z), 0); const sc = sets.scale.counts(), ar = AR.counts(z), n = { draws: sc.draws + bgOn() + ar.draws, tris: (sc.tris || 0) + ar.tris }, L = two(z) ? LIM.two : LIM.settled;
      for (const k of drawnAt(z)) { const c = sets[k].counts(z); let d = 0; n.draws += c.draws; n.tris += c.tris; walk(sets[k].group, o => { if (isDraw(o) && o.material.visible !== false) { const q = drawCount(o); if (q.n && q.k) d++; } }); if (d !== c.draws) lies.push(`${k} at Z ${z.toFixed(3)}: counts() says ${c.draws} draws, ${d} are drawn`); }
      for (const f in most) { if (n[f] > most[f][0]) most[f] = [n[f], z]; if (n[f] > L[f]) past.push(`${f} ${Math.round(n[f])} > ${L[f]} at Z ${z.toFixed(3)}`); }
    }
    check('H changes', !past.length, `at every 0.005 decades, two levels at once in every change: at most ${most.draws[0]} draws (Z ${most.draws[1].toFixed(2)}), ${Math.round(most.tris[0] / 1000)}k triangles (Z ${most.tris[1].toFixed(2)})${past.length ? '; OVER: ' + some(past) : ''}`); }
  check('H counts', !lies.length, lies.length ? some(lies) : 'counts(Z) is what each level draws, at every 0.05 decades');
  if (eyes) {
    const lf = eyes.get('loaf.near').caps, ln = lf.reduce((a, m) => a + m.n, 0), lw = G('DIVE_PROBES')['loaf.near'].over; check('H counting', Math.abs(ln / lw - 1) < .08, `the loaves of the bench's still test: ${ln.toFixed(2)} layers counted here, ${lw} in sets/probe.js`);
    const l = [...short.values()], real = l.filter(x => !x.stand), st = l.filter(x => x.stand);
    check('H cut', !real.length, real.length ? `too few layers for things with a cut (every triangle's pixels are counted, hidden or not: SPEC.md, section 9): ${real.map(x => x.say).join('; ')}` : `${[...eyes.values()].filter(e => e.caps.length).length - 1} Z with things cut open: every set's load() says the layers they shade${st.length ? '; but for stand-ins, counted here all the same: ' + st.map(x => x.say).join('; ') : ''}`);
  }
  const s = spawnSync(process.execPath, [path.join(here, 'build.mjs'), '--sizes'], { encoding: 'utf8' });
  // (its sum leaves out what it says is never sent and counts what the load makes itself by a number: both held here to the pictures the sets' materials name)
  const inFiles = () => fs.readdirSync(path.join(here, '..', 'data')).filter(f => f.endsWith('.bin')).flatMap(f => { const b = fs.readFileSync(path.join(here, '..', 'data', f)), u = b[0] === 0x1f ? zlib.gunzipSync(b) : b; return Object.keys(JSON.parse(u.toString('utf8', 8, 8 + u.readUInt32LE(4))).maps || {}); });
  const out = (s.stdout || s.stderr).trim(), named = new Map(); for (const S of [...CHAIN.map(k => sets[k]), G('AROUND')]) for (const m of S.mats) for (const u in m.uniforms) for (const t of [m.uniforms[u].value, ...(m.uniforms[u].pics || [])]) if (t && t.isTexture) named.set(t, t.name);
  const unsent = ((/never sent: (.*)$/m.exec(out) || [])[1] || '').split(', '), made = [...named].filter(([, n]) => !/^form /.test(n)).reduce((a, [t]) => a + t.image.width * t.image.height * (t.image.depth || 1) * 4 * (t.generateMipmaps ? 4 / 3 : 1) / 1e6, 0), own = +(/([\d.]+) of them made/.exec(out) || [0, 0])[1];
  const sentToo = unsent.filter(n => [...named.values()].includes('form ' + n)), silent = inFiles().filter(n => !unsent.includes(n) && ![...named.values()].some(v => v === 'form ' + n || v === 'form ' + n + '.nrm'));   // (a picture of slopes alone goes by its second name)
  check('H files', s.status === 0 && !sentToo.length && !silent.length && made <= own + .05, out.split('\n').join(' | ') + (sentToo.length ? `; a material names ${sentToo.join(', ')}` : '') + (silent.length ? `; no material names ${silent.join(', ')}` : '') + `; made at the load ${made.toFixed(1)} MB`);
}

// ------------------------------------------------------------------------------------------------------ L AR --
if (want('L')) {
  const U = Dv.u, sc = sets.scale, arBad = [], vrBad = [], slab = []; let n = 0; const plates = [1, 0];   // (the shade under the scale's lines and letters: the least in AR, the most in VR)
  for (let z = 7.3; z >= -8.4 - 1e-9; z -= 0.05, n++) {
    const t = diveTAt(z);
    apply(z, t, S, ARO); sc.update(S, t, 0);
    if (Dv.bg.visible) arBad.push(`Z ${z.toFixed(2)} backdrop drawn`); if (G('AROUND').drawn.length) arBad.push(`Z ${z.toFixed(2)} ${G('AROUND').drawn[0].name} drawn`); if (U.uMed.value.w !== 1) arBad.push(`Z ${z.toFixed(2)} uMed.w ${U.uMed.value.w}`); plates[0] = Math.min(plates[0], sc.mats[0].uniforms.uT.value.z);
    // (that such a wall is closed all round, and the backdrop drawn wherever none is: Q round)
    apply(z, t, S, XRO); sc.update(S, t, 0);
    const wall = G('AROUND').shells.some(s => G('AROUND').drawn.includes(s.m) && s.u.uShell.value.y <= 0); if (!Dv.bg.visible && !wall) vrBad.push(`Z ${z.toFixed(2)} no backdrop, nor a closed wall of sets/around.js in its place`); if (U.uMed.value.w !== 0) vrBad.push(`Z ${z.toFixed(2)} uMed.w ${U.uMed.value.w}`); plates[1] = Math.max(plates[1], sc.mats[0].uniforms.uT.value.z);
    const p = U.uPlane.value, c = U.uCut.value, l = U.uLid.value, f = U.uTide.value;
    if (!(Math.abs(p - .4) < 1e-9 && c <= p + 1e-9 && l <= p + 1e-9 && l >= c - 1e-9 && f <= c + 1e-9)) slab.push(`Z ${z.toFixed(2)}: plane ${p}, cut ${c.toFixed(3)}, lid ${l.toFixed(3)}, floor ${f.toFixed(3)}`);
  }
  check('L AR', !arBad.length && plates[0] > plates[1], `${n} Z around you in AR: ${arBad.length ? some(arBad, 4) : 'no backdrop, nothing of sets/around.js, the medium lets the room through'}; the scale's shade ${plates[0]}`);
  check('L VR', !vrBad.length && plates[1] > 0, `around you in VR: ${vrBad.length ? some(vrBad, 4) : 'the backdrop at every Z, or a closed wall of sets/around.js in its place'}, the scale's shade ${plates[1]}`);
  // (the sky behind the park keeps the outdoors' own light, D3.out, for as long as it shows: the blue hour, then the day in the opening over you; what is within has the body's dark by then)
  { const bad = [], B = Dv.bg.material.uniforms, O = G('D3').out, hex = v => v.toArray().slice(0, 3).map(x => x.toFixed(3)).join(' '); let far = 9;
    for (const [name, o] of [['page', PGO], ['VR', XRO]]) for (const z of [-.9, -1.1, -1.3, -1.45, -1.6, -1.75]) { apply(z, diveTAt(z), S, o); for (const k of ['uMed', 'uTop', 'uEve', 'uMead']) if (!B[k].value.equals(O[k].value)) bad.push(`${name} Z ${z} ${k} ${hex(B[k].value)}, not ${hex(O[k].value)}`); if (z === -1.3 || z === -1.6) far = Math.min(far, Math.max(...['x', 'y', 'z'].map(c => Math.abs(O.uMed.value[c] - U.uMed.value[c])))); }
    check('L sky', !bad.length && far > .01, bad.length ? some(bad, 3) : `the backdrop wears the outdoors' four colours from Z -0.9 to -1.75, page and VR; at -1.3 and -1.6 at least ${far.toFixed(3)} from the body's dark`); }
  check('L slab', !slab.length, slab.length ? some(slab, 3) : 'floor <= cut <= lid <= plane at every Z, the plane 0.4 units over the focus');
  // what is cut, and how
  const MAY = { lobule: ['ride', 'cap'], cell: ['cap'], nucleus: ['cap'], chromatin: ['cap'] }, cutBad = [], used = {};
  for (const k of CHAIN) sets[k].group.traverse(o => { const d = isDraw(o) && o.material.userData && o.material.userData.d3; if (!d) return; if (d.cut && d.cut !== 'none') { (used[k] = used[k] || new Set()).add(d.cut); if (!(MAY[k] || []).includes(d.cut)) cutBad.push(`${k} ${o.name}: ${d.cut}`); } });
  check('L cuts', !cutBad.length, cutBad.length ? `cut where nothing may be: ${some(cutBad)}` : Object.entries(used).map(([k, s]) => `${k} ${[...s].join('+')}`).join(', '));
  // the frame: the engine's part, but for the lens's line
  const eng = fs.readFileSync(path.join(root, 'tools', 'engine', 'e7_app.js'), 'utf8'), ours = fs.readFileSync(path.join(here, 'engine', 'e7_app.js'), 'utf8');
  const fn = s => { const i = s.search(/^function frame\(now, xrFrame\) \{$/m); return s.slice(i, s.indexOf('\n}\n', i) + 3).split('\n'); }, part = eng.slice(eng.indexOf('//#part frame\n')), a = fn(part), b = fn(ours);
  const mine = b.filter(l => !a.includes(l)), gone = a.filter(l => !b.includes(l)), LINE = 'if (GL.renderer.xr.isPresenting || !LENS.draw(GL.renderer, GL.scene, GL.camera, DIVE.z, tSet, dt)) GL.renderer.render(GL.scene, GL.camera);';
  const end = ours.slice(ours.indexOf('\n  dispose() {'));
  check('L leaving', /\n  dispose\(\) \{/.test(ours) && end.indexOf('FORMS.dispose()') > end.indexOf('GL.scene.traverse') && end.includes('askEnd()'), 'the story\'s dispose lets the models\' pictures and files go, after the scene');
  check('L frame', gone.length === 1 && gone[0].trim() === 'GL.renderer.render(GL.scene, GL.camera);' && mine.filter(l => !/^\s*\/\//.test(l)).length === 1 && mine.some(l => l.trim() === LINE), gone.length === 1 ? 'the engine\'s frame, its one render line replaced by the lens\'s, which has the sets\' time' : `the engine's frame has changed: ${gone.length} lines are not in ours (${some(gone.map(l => l.trim().slice(0, 80)), 3)})`);
}

// ------------------------------------------------------------------------------------------------ Q around --
// what surrounds you (sets/around.js). Q round: from the seat, along 600 directions, at every hundredth of a decade: from where our cell's inside has closed round you (AROUND.CYTO) a closed wall stands there, the
// hand-overs too (an old wall outside its opening, a new one inside it), and the backdrop is left out where, and only where, that is so. Q near (its walls write
// no depth, so shot.mjs's K does not see them): nothing of them comes within 0.8 m of the seat's eye point, and no bead that is nearer than the focus stands in the middle 30 degrees of the view
if (want('Q')) {
  const A = G('AROUND'), bg = G('DIVE').bg, m = .36, E = [0, .7 / m, 1.2 / m], L = Math.hypot(...E), N = 600, dirs = Array.from({ length: N }, (_, i) => { const y = 1 - 2 * (i + .5) / N, w = Math.sqrt(1 - y * y), a = 2.399963 * i; return [w * Math.cos(a), y, w * Math.sin(a)]; }), bare = [], blind = []; let near = 1e9, who = '', before = 0, z0 = null;
  for (let z = -4.2; z >= -8.4 - 1e-9; z -= .01) {
    apply(z, diveTAt(z), S, XRO); const W = A.shells.filter(s => A.drawn.includes(s.m)).map(s => ({ r: s.u.uShell.value.x, shut: s.u.uShell.value.y <= 0 && s.u.uCut2.value.w > 2, side: s.u.uOut.value.x, h: s.u.uHole.value, s })); let empty = 0;
    for (const d of dirs) {
      const b = E[0] * d[0] + E[1] * d[1] + E[2] * d[2]; let is = false;
      for (const w of W) { if (!w.shut) continue; const t = Math.sqrt(b * b + w.r * w.r - L * L) - b, p = d.map((x, i) => (E[i] + t * x) / w.r), a = Math.acos(Math.max(-1, Math.min(1, p[0] * w.h.x + p[1] * w.h.y + p[2] * w.h.z))); if (!w.side || (w.side > 0 ? a >= w.h.w + .001 : Math.cos(a) >= Math.cos(w.h.w) - .1)) { is = true; break; } }
      if (!is) empty++;
    }
    const out = bg ? !bg.visible : !empty; if (empty && z < A.CYTO[1] - .005) bare.push(`${empty} of ${N} directions at Z ${z.toFixed(2)}`); if (out === !!empty) blind.push(z.toFixed(2)); if (!empty && z0 === null) z0 = z;
    for (const { r, s } of W) { const P = s.m.geometry.attributes.position.array; for (let i = 0; i < P.length; i += 3) { const l = Math.hypot(P[i] * r - E[0], P[i + 1] * r - E[1], P[i + 2] * r - E[2]); if (l < near) { near = l; who = `${s.m.name} at Z ${z.toFixed(2)}`; } } }
    const u = Math.pow(10, z) / 2e-9; for (const [i, from, till] of A.chain.items) { if (z >= from || z <= till) continue; const q = A.chain.B[i].hub.map((x, k) => x / u - E[k]), l = Math.hypot(...q), half = 5.5 / u; if (l - half < near) { near = l - half; who = `a bead at Z ${z.toFixed(2)}`; } if (l < L && Math.acos(-(q[0] * E[0] + q[1] * E[1] + q[2] * E[2]) / l / L) < 15 * Math.PI / 180 + Math.atan(half / l)) before++; }
  }
  check('Q round', !bare.length && !blind.length, `from Z ${z0 === null ? 'nowhere' : z0.toFixed(2)} on a closed wall in each of ${N} directions from the seat, the hand-overs too${bare.length ? '; BARE: ' + some(bare) : ''}${blind.length ? `; the backdrop left out or drawn wrongly at Z ${some(blind)}` : ''}`);
  check('Q near', near * m >= .8 && !before, `the nearest of it to the seat's eye point is ${(near * m).toFixed(2)} m off (${who}); ${before} beads stand before the middle of the view`);
}

// ------------------------------------------------------------------------------------------------- M costs --
if (want('M') && !G('D3').limit) console.log('--   M: the light is a stand-in, its costs are not held');
else if (want('M')) {
  const over = [], fams = {};
  for (const k of CHAIN) for (const m of sets[k].mats) { const d = m.userData && m.userData.d3; if (!d) continue; const o = G('D3').ops(m), l = G('D3').limit(m); fams[d.family] = Math.max(fams[d.family] || 0, o.f); if (o.f > l.f || (l.reads !== undefined && o.reads > l.reads)) over.push(`${k}: ${d.family} ${d.cut || 'none'} ${o.f} operations, ${o.reads} reads (${l.f}, ${l.reads})`); }
  for (const m of G('AROUND').mats) { const o = G('D3').ops(m), l = G('D3').limit(m), f = m.userData.d3.family; fams[f] = Math.max(fams[f] || 0, o.f); if (o.f > l.f || o.reads > l.reads) over.push(`around: ${f} ${o.f} operations, ${o.reads} reads (${l.f}, ${l.reads})`); }
  check('M costs', !over.length, over.length ? some([...new Set(over)]) : `the dearest of each family, operations a pixel: ${Object.entries(fams).map(([f, n]) => `${f} ${n}`).join(', ')}`);
}

// ------------------------------------------------------------------------------------------------- N curve --
if (want('N')) {
  const CURVE = 'vec3 d3Curve(vec3 c) { vec3 q = 6.2 * c; return c * (q + 0.5) / (c * (q + 1.7) + 0.06); }', at = [];
  for (const f of ['sets/look.js', 'sets/lens.js', 'stubs/look.js', 'shot.mjs']) if (fs.existsSync(path.join(here, f))) { const s = fs.readFileSync(path.join(here, f), 'utf8'); if (/vec3 d3Curve\(/.test(s)) at.push([f, s.includes(CURVE) && s.match(/vec3 d3Curve\(/g).length === 1]); }
  const no = at.filter(x => !x[1]);
  check('N curve', at.length > 1 && !no.length, no.length ? `another curve in ${no.map(x => x[0]).join(', ')}` : `word for word the same in ${at.map(x => x[0]).join(', ')}`);
}

// ------------------------------------------------------------------------------------------------ O opening --
if (want('R')) {
  const f = path.join(pkg, 'data', 'shaders.bin'), b = fs.existsSync(f) ? zlib.gunzipSync(fs.readFileSync(f)) : null, T = b && JSON.parse(b.subarray(8, 8 + b.readUInt32LE(4))).tables, N = JSON.parse(((spawnSync(process.execPath, [fileURLToPath(import.meta.url), '--shaders', '--bundle', bundle, '--pkg', pkg], { encoding: 'utf8', timeout: 120000, maxBuffer: 1 << 28 }).stdout || '').match(/^SHADERS (.*)$/m) || [0, '{"list":[],"bare":[],"at":{"vr":[],"ar":[]}}'])[1]), has = new Set(T ? T['shaders.list'].map(x => x.join('|')) : []), now = new Set(N.list.map(x => x.join('|')));
  const miss = [...now].filter(x => !has.has(x)).length, idle = [...has].filter(x => !now.has(x)).length;
  const salt = T && T['shaders.salt'];   // (src/shaders.mjs --salt: a trial's file, never to be committed)
  check('R', T && !salt && !miss && !idle && JSON.stringify(T['shaders.of']) === JSON.stringify(N.of) && !N.bare.length && JSON.stringify(T['shaders.at']) === JSON.stringify(N.at) && JSON.stringify(T['shaders.ms']) === JSON.stringify(N.ms), salt ? `data/shaders.bin is salted with "${salt}", for a trial of a first opening: run node packages/dive3/src/shaders.mjs before you commit` : T ? `data/shaders.bin has the ${now.size} programs the levels draw with${miss ? `; ${miss} it does not have` : ''}${idle ? `; ${idle} nobody draws with` : ''}${N.bare && N.bare.length ? `; drawn with a text of its own, which no load asks for: ${N.bare.join(', ')}` : ''}; all that is ever drawn, in each of its states, is met at ${N.at.vr.length} places in VR and ${N.at.ar.length} in AR${miss || idle || JSON.stringify(T['shaders.at']) !== JSON.stringify(N.at) ? ': the file says otherwise, run node packages/dive3/src/shaders.mjs' : ''}` : 'no data/shaders.bin: run node packages/dive3/src/shaders.mjs');
}
if (want('O')) {
  const MOST = 8, best = OPEN.map(x => x[2]); let goes = 1, wrong = '';
  for (; goes < 3 && best.some(m => m > MOST); goes++) {
    const r = spawnSync(process.execPath, [fileURLToPath(import.meta.url), '--pieces', '--bundle', bundle, '--pkg', pkg], { encoding: 'utf8', timeout: 120000, maxBuffer: 1 << 26 }), l = (r.stdout || '').split('\n').find(x => x.startsWith('PIECES ')), P = l ? JSON.parse(l.slice(7)) : [];
    if (P.length !== OPEN.length) { wrong = `another go gave ${P.length} pieces, not ${OPEN.length}: a build is not the same twice`; break; }
    P.forEach((x, i) => { best[i] = Math.min(best[i], x); });
  }
  const over = OPEN.map((x, i) => [x[0], x[1], best[i]]).filter(x => x[2] > MOST), top = OPEN.map((x, i) => [x[0], x[1], best[i]]).sort((a, b) => b[2] - a[2])[0];
  check('O opening', !wrong && !over.length, wrong || (over.length ? `longer than ${MOST} ms, let it yield sooner: ${some(over.map(x => `${x[0]}'s piece ${x[1]}, ${x[2].toFixed(1)} ms`))}` : `${OPEN.length} pieces, ${Math.round(OPEN.reduce((a, x) => a + x[2], 0))} ms in all; the longest ${top[2].toFixed(1)} ms (${top[0]}'s piece ${top[1]}; at most ${MOST}, best of ${goes})`));
}

// ------------------------------------------------------------------------------------------------- P probes --
if (want('P')) {
  const PB = G('DPROBE'), LIST = G('DIVE_PROBES'), probe = G('diveProbe'), sayOf = G('diveProbeSay'), sg = sets.scale.group;
  const state = () => { const l = []; walk(Dv.root, o => l.push([o.name, o.uuid, o.visible, o.isMesh || o.isPoints ? o.material.uuid : 0].join())); return l.join('|') + sg.visible + (Dv.bg ? Dv.bg.visible : ''); };
  const at = [7.2, 2.6, -5, -8], put = z => { const t = diveTAt(z); apply(z, t, S, XRO); sg.visible = true; sets.scale.update(S, t, 0); };
  const was = at.map(z => { put(z); probe('', sg); return state(); });
  // (where the switch is read: the engine's draw step alone, HOST.bench.ab's answer, '' without one)
  const eng = fs.readFileSync(path.join(here, 'engine', 'e2_scene.js'), 'utf8'), calls = eng.split('\n').filter(l => /diveProbe\(/.test(l));
  check('P off', PB.on === '' && PB.g === null && !Object.keys(PB.made).length && run("dive3Ab('probe', '')") === '' && calls.length === 1 && /^\s*if \(ab \|\| DPROBE\.on\) diveProbe\(dive3Ab\('probe', ''\), sc\.group\);/.test(calls[0]), 'no probe made, none on; the engine asks only in a bench job (HOST.bench.ab)');
  const wrong = [], says = [];
  for (const name of Object.keys(LIST)) {
    put(-5); probe(name, sg); const s = sayOf(), shown = [];
    walk(Dv.root, o => { if (!isDraw(o)) return; let v = true; for (let q = o; q; q = q.parent) v = v && q.visible; if (v) shown.push(o); });
    if (sg.visible || (Dv.bg && Dv.bg.visible)) wrong.push(`${name}: the scale or the backdrop still on`);
    if (!s || s.name !== name || shown.length !== s.draws || shown.some(o => !PB.now.parts.includes(o))) wrong.push(`${name}: ${shown.length} things on show, ${s && s.draws} its own`);
    if (s && !s.held) wrong.push(`${name}: over its family's limit (${s.ops} operations, ${s.reads} reads)`);
    if (s && name !== 'empty') says.push(`${name} ${s.ms}`);
    if (name === 'tris' && (s.draws !== 22 || Math.abs(s.tris - 150000) > 500 || s.programs > 10)) wrong.push(`tris: ${s.tris} triangles, ${s.draws} draws, ${s.programs} programs`);
  }
  check('P probes', !wrong.length, wrong.length ? some(wrong) : `${Object.keys(LIST).length}, each alone on show and within its limits; expected ms: ${says.join(', ')}`);
  const back = at.filter((z, i) => { put(z); probe('', sg); return state() !== was[i]; });
  check('P leaving', !back.length && PB.g === null && !Object.keys(PB.made).length, back.length ? `not as it was at Z ${back.join(', ')}` : `off again: every level as it was at ${at.length} places, nothing kept`);
  // the plans: names there are, the switches off at the end, the reader's own check
  const dir = path.join(root, 'bench', 'plans'), plan = JSON.parse(fs.readFileSync(path.join(dir, 'dive3-gate.json'), 'utf8')), a = plan.steps.find(x => x.cmd === 'script').args, no = [...a.names, ...a.pics].filter(n => !LIST[n] && !/^fill\.\d+$/.test(n)), left = Object.keys(LIST).filter(n => n !== 'empty' && !a.names.includes(n));
  const rd = spawnSync(process.execPath, [path.join(here, 'gate-read.mjs'), '--test'], { encoding: 'utf8' });
  check('P plan', !no.length && !left.length && rd.status === 0, no.length || left.length ? `names that are none: ${no.join(', ') || '-'}; left out: ${left.join(', ') || '-'}` : (rd.stdout || rd.stderr).trim().replace(/^ok\s+/, ''));
  if (args.includes('--no-browser')) console.log('--   P pictures: left out (--no-browser)');
  else {
    const r = spawnSync(process.execPath, [path.join(here, 'shot.mjs'), '--probes', '--size', '300x314', '--bundle', bundle, '--pkg', pkg], { encoding: 'utf8', timeout: 300000 }), L = (r.stdout || '').trim().split('\n'), f = L.filter(l => /^FAIL P/.test(l)), g = L.filter(l => /^ok {3}P/.test(l));
    check('P pictures', r.status === 0 && g.length > Object.keys(LIST).length, r.status === 0 ? `${g.length} checks: every probe drawn, no shader error; ${(L.find(l => /P leaving/.test(l)) || '').replace(/^ok\s+P leaving: /, '')}` : some(f.length ? f : L.slice(-3).concat((r.stderr || '').slice(-300)), 3));
  }
}

// -------------------------------------------------------------------------------------------------- S scale --
if (want('S')) {
  // (B612's own measures, in its size: a capital 0.77, what goes over the line 0.8 and under it 0.26, the longest name, the limit of light, 8.1, the longest value 5.3)
  const SC = G('SCALE'), NM = G('SCALE_NAMES'), MKS = G('SCALE_MARKS'), names = G('scaleNames'), at = z => { names(z); return JSON.stringify(MKS.map((m, i) => [...NM[i]])); }, CAP = .77, bad = []; let least = 9, foot = 9, n = 0;
  for (const [who, o] of [['around you', XRO], ['on a page', {}]]) {
    for (let z = 7.3; z >= -8.4 - 1e-9; z -= .01, n++) {
      const t = diveTAt(z); apply(z, t, S, o); sets.scale.update(S, t, 0); const L = SC.lay, e = .7 * L.cell, up = (.8 - .385) * e, down = (.385 + 1.12 + .26 * .8) * e;   // (as the shader of scale.js sets them: a name on its height, its size 1.12 of it lower)
      const on = NM.map((q, i) => [q[0], q[1], i]).filter(q => q[1] > .02).sort((a, b) => b[0] - a[0]);
      for (let i = 1; i < on.length; i++) { const gap = (on[i - 1][0] - down - on[i][0] - up) / e; least = Math.min(least, gap); if (gap < .2) bad.push(`${who} Z ${z.toFixed(2)}: ${MKS[on[i - 1][2]].name} and ${MKS[on[i][2]].name} ${gap.toFixed(2)} apart`); }
      if (o === XRO && (on.length > 1 || L.side > 0)) bad.push(`around you Z ${z.toFixed(2)}: ${on.length} names`);
      if (o === XRO) for (const q of on) { const gap = (q[0] - down - (L.ry + 21 * L.u + .8 * .7 * L.value)) / e; foot = Math.min(foot, gap); if (gap < .2) bad.push(`${who} Z ${z.toFixed(2)}: ${MKS[q[2]].name} on the ruler's value`); }
    }
  }
  check('S apart', !bad.length, bad.length ? some(bad) : `${n} places around you and on a page: two names with their sizes at least ${least.toFixed(2)} of a letter's size apart, around you one alone, the lowest ${foot.toFixed(2)} over the ruler's value`);
  const zs = [6.5, 2.4, -1.4, -3.9, -6.2, -7.9], a = zs.map(at), b = zs.slice().reverse().map(at).reverse(); at(0); const c = zs.map(at);
  check('S pure', a.every((q, i) => q === b[i] && q === c[i]), 'every name, the hidden ones too, stands where Z puts it whatever came before');
  // (what a ray finds: the name that shows, on its own side of the spine, the spine's height, nothing on the other side of it)
  { const hit = G('scaleHit'), wrong = []; for (const [who, o] of [['around you', XRO], ['on a page', {}]]) for (const z of [6.2, 2.3, -.3, -4.6, -8.2]) {
    const t = diveTAt(z); apply(z, t, S, o); sets.scale.update(S, t, 0); const L = SC.lay, i = NM.reduce((b, q, j) => (q[1] > NM[b][1] ? j : b), 0), a = hit(L.lx + 3 * L.cell * L.side, NM[i][0]), b = hit(L.lx, G('scaleLadY')(z)), c = hit(L.lx - 4 * L.cell * L.side, NM[i][0]);
    if (!a || a.mark !== i || !b || Math.abs(b.z - z) > 1e-6 || c) wrong.push(`${who} Z ${z}: ${JSON.stringify([a, b, c])}`); }
    check('S hit', !wrong.length, wrong.length ? some(wrong) : 'a ray finds the name that shows and the height on the spine, around you and on a page, and nothing beyond the units'); }
  const X = SC.xr, d = Math.hypot(X.at[0], X.at[1] - Dv.seat.below / Dv.seat.m, Dv.seat.ahead / Dv.seat.m - X.at[2]) + .05, deg = q => q * .7 * CAP / d * 180 / Math.PI, small = deg(X.cell * .8), yaw = Math.atan2(-X.at[0], Dv.seat.ahead / Dv.seat.m - X.at[2]);
  const u = X.cell / SC.cell, far = (x, e) => Math.atan2(X.at[0] + x * Math.cos(yaw) + e * .032 / Dv.seat.m, Dv.seat.ahead / Dv.seat.m - X.at[2] + x * Math.sin(yaw)) * 180 / Math.PI, end = Math.max(far(X.lx + 9 * u, 1), far(X.win, 1)), near = far(X.lx - 21 * u - 8.1 * .7 * X.cell, -1), spine = far(X.lx, 0), GO = G('GOAL'), goal = GO.xr * CAP / Math.hypot(GO.at[0], Dv.seat.below / Dv.seat.m - GO.at[1], Dv.seat.ahead / Dv.seat.m) * 180 / Math.PI;
  check('S seat', small >= .8 && goal >= deg(X.cell) && end < 39.5 && near > 20 && spine >= 30, `from the seat a size is ${small.toFixed(2)} degrees tall (its capitals; at least 0.8), a name ${deg(X.cell).toFixed(2)}, "${GO.name}" by its land ${goal.toFixed(2)} (at least as a name), the ruler's value ${deg(X.value).toFixed(2)}; the ladder stands ${spine.toFixed(1)} degrees to the right (at least 30), the longest name begins ${near.toFixed(1)} out for the right eye (at least 20), the furthest end lies ${end.toFixed(1)} to the right of a left eye that looks straight ahead (its picture ends at 40)`);
}

// --------------------------------------------------------------------------------------------------- T text --
if (want('T')) {
  const { SEAT, TEXT, BLOCK, offText, offBlock, freeSeat } = await import('./models/seat.mjs'), xr = fs.readFileSync(path.join(root, 'tools', 'engine', 'e5_xr.js'), 'utf8'), n = k => { const m = new RegExp(`\\b${k} = (-?[\\d.]+)`).exec(xr.slice(xr.indexOf('function xrSetup()'))); return m ? +m[1] : NaN; };
  const [mw, px, py, pz] = ['mw', 'px', 'py', 'pz'].map(n), h = mw * 1200 / 1024, b = mw * 176 / 1024, is = [px, py, pz, mw / 2, h / 2, -h / 2 - .012, -h / 2 - .012 - b], say = [...TEXT.at, TEXT.hw, TEXT.top, TEXT.bar, TEXT.foot], off = is.map((v, i) => Math.abs(v - say[i])).filter(d => !(d < .001)).length;
  const shape = /makePanel\(1024, 1200, mw, drawMain/.test(xr) && /makePanel\(1024, 176, mw, drawFoot/.test(xr) && /- 0\.012 - \(mw \* 176/.test(xr), same = Dv.seat.below === SEAT.below && Dv.seat.ahead === SEAT.ahead;
  check('T panel', !off && shape && same, `the panel ${mw} m wide at ${px}, ${py}, ${pz} from your eyes and the bar under it, the seat ${SEAT.ahead} m from the focus and ${SEAT.below} over it: ${off || !shape ? 'models/seat.mjs says otherwise than xrSetup (tools/engine/e5_xr.js)' : same ? 'as the engine and the spine have them' : 'models/seat.mjs says otherwise than DIVE.seat'}`);
  // the DNA, as its file has it: the beads as balls, the links along their bend (within 2.4 nm of the focus nothing ever comes as far out as the panel's foot)
  const F = G('FORMS'), beads = ['dna.spools', 'dna.more', 'dna.over'].flatMap(k => { const c = F.crowd(k); return Array.from({ length: c.n }, (_, i) => [k + ' ' + i, [0, 1, 2].map(j => c.pos[4 * i + j])]); }), in_ = beads.filter(([, p]) => !freeSeat(p, 5, 0)).map(e => e[0]); let links = 0, near = 9, side = 9;
  for (const [, p] of beads) { near = Math.min(near, offText(p) * 180 / Math.PI); side = Math.min(side, offBlock(p) * 180 / Math.PI); }
  for (const k of ['dna.links', 'dna.over.links']) { const A = F.anchor(k); for (let i = 0; i < A.length / 18; i++, links++) for (let j = 0; j <= 10; j++) { const t = j / 10, u = 1 - t, o = 18 * i, p = [0, 1, 2].map(c => u * u * u * A[o + c] + 3 * u * u * t * A[o + 3 + c] + 3 * u * t * t * A[o + 6 + c] + t * t * t * A[o + 9 + c]); if (Math.hypot(...p) > 2.4 && !freeSeat(p, 1.2, 0)) { in_.push(`${k} ${i}`); break; } } }
  check('T layout', !in_.length && beads.length > 850, in_.length ? `between the seat and the panel or the ladder: ${some(in_)}` : `${beads.length} beads and ${links} pieces of thread, none in the wedges between the seat and the panel or the ladder (the nearest middle of a bead ${near.toFixed(1)} degrees beside the one, ${side.toFixed(1)} beside the other)`);
  // the ladder's block, as the rule has it: its place, its lean, and no line or letter outside its outline
  { const X = G('SCALE').xr, m = Dv.seat.m, at = [X.at[0] * m, X.at[1] * m - Dv.seat.below, X.at[2] * m - Dv.seat.ahead], u = X.cell / G('SCALE').cell, name = X.lx - 21 * u - 8.1 * .7 * X.cell, low = G('SCALE_MARKS').map(q => X.top - (7 - q.L) * (X.top - X.bot) / 16), pts = [[X.lx + 9 * u, X.top + .3 * (X.top - X.bot) / 16], [X.lx + 9 * u, X.bot], [-X.win, X.ry], [X.win, X.ry], ...low.flatMap(y => [[name, y + .4 * X.cell], [name, y - 1.2 * X.cell]])].map(q => q.map(v => v * m)), L = BLOCK.line, left = pts.filter(q => L.some((a, i) => { const b = L[(i + 1) % L.length]; return (b[0] - a[0]) * (q[1] - a[1]) - (b[1] - a[1]) * (q[0] - a[0]) > .003; }));
    check('T ladder', at.every((v, i) => Math.abs(v - BLOCK.at[i]) < .001) && !left.length, `the ladder's block ${Math.hypot(...at).toFixed(2)} m from your eyes at ${at.map(v => v.toFixed(3)).join(', ')}${left.length ? `; outside the outline of models/seat.mjs: ${some(left.map(q => q.map(v => v.toFixed(3)).join(' ')))}` : ', as models/seat.mjs has it, its lines and names inside the outline'}`); }
  // and the other way round: what the words tell of is never behind the panel, nor behind the ladder's column of names. The reader, every vertex of it as the file has it, from both eyes while the double helix is told
  { const X = G('SCALE').xr, m = Dv.seat.m, D2 = 180 / Math.PI, yaw = Math.atan2(TEXT.at[0], -TEXT.at[2]), K = F.crowd('dna.readers').pos, g = F.geo('dna.reader', 0), A = g.attributes.position, B = g.userData.box, box = [], fy = Math.atan2(-X.at[0], Dv.seat.ahead / m - X.at[2]);
    for (let q = 0; q <= 16; q++) { const z = -7.6 - .05 * q, k = m * 2e-9 / 10 ** z; for (const e of [-.032, .032]) {
      const az = (x, z) => Math.atan2(x - e, -z) * D2, edge = az(TEXT.at[0] + TEXT.hw * Math.cos(yaw), TEXT.at[2] + TEXT.hw * Math.sin(yaw)), lx = X.lx - 21 * X.cell / G('SCALE').cell - 8.1 * .7 * X.cell, col = az(m * (X.at[0] + lx * Math.cos(fy)), m * (X.at[2] - lx * Math.sin(fy)) - Dv.seat.ahead); let lo = 99, hi = -99;
      for (let i = 0; i < A.count; i++) { const a = az(k * (K[0] + B[0][0] + A.getX(i) * B[1][0]), k * (K[2] + B[0][2] + A.getZ(i) * B[1][2]) - Dv.seat.ahead); if (a < lo) lo = a; if (a > hi) hi = a; } box.push({ z, left: lo - edge, right: col - hi }); } }
    const l = Math.min(...box.map(b => b.left)), r = Math.min(...box.map(b => b.right)); check('T reader', box.every(b => b.left > 1 && b.right > 1), `the reader stands between the panel and the ladder from Z -7.6 to -8.4, at least ${l.toFixed(1)} degrees to the right of the one and ${r.toFixed(1)} to the left of the other (both eyes; at least 1)`); }
  if (args.includes('--no-browser')) console.log('--   T pictures: left out (--no-browser)');
  else {
    for (const [name, more] of [['T pictures', []], ['T beside the ladder', ['--block']]]) {
      const r = spawnSync(process.execPath, [path.join(here, 'shot.mjs'), '--text', '.05', ...more, '--bundle', bundle, '--pkg', pkg], { encoding: 'utf8', timeout: 400000 }), L = (r.stdout || '').trim().split('\n'), l = L.find(q => /^(ok|FAIL)\s+T /.test(q));
      check(name, r.status === 0 && !!l, l ? l.replace(/^(ok|FAIL)\s+T /, '') + (r.status ? ': ' + some(L.filter(q => /^ {5}/.test(q))) : '') : some(L.slice(-3).concat((r.stderr || '').slice(-300))));
    }
  }
}

console.log(`${fails ? 'FAIL' : 'ok'}: ${oks} passed, ${fails} failed`);
process.exit(fails ? 1 : 0);
