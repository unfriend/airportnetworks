// dive2's own test, dive's (packages/dive/src/test-dive.mjs) copied on 21 December 2026 with its key, the plan's caps in H
// and the bench switches' check S (the Cloud Forest test scene, plan row CF, stage 2a; the plan:
// docs/history/cloud-forest-dive-plan-2026-12-21.md). As dive's (src/SPEC.md, section 10): node, no browser. The harness's bundle (build.mjs --harness: the kit, the
// pasted files and the sets) and three.min.js run in a vm; every set is made, the frames composed and the levels built
// as the engine does (diveSetup, diveBuild), and nothing is drawn. One line per check, then a summary; exits 1 on a
// failure.
//   A clock       Z every 1 ms: strictly falling on (0, T]; r continuous; the comfort band; the anchors to 1e-9
//   B coverage    every 0.005 decades: the largest cover(Z) of the levels drawn >= 0.95 (the page's view; the core's disc;
//                 around you, the chamber's floor)
//   C seen early  each child's speck >= 0.5 by f = 10^-2, its shape tier >= 0.5 by 10^-0.8, and drawn all the way between
//   (the picture tests I, the pop sweep, and J, the tier swaps, are src/shot.mjs's: --sweep, --band, --swaps)
//   D containment in float64 down the chain: each child's ball inside its parent (contains) and below the section plane
//                 until it fills the view; each L from FACTS (DIVE_LKEY)
//   E purity      300 Z in order and shuffled give the same hash of every set's uniforms, visibility, draw ranges and
//                 instance counts; nothing made, uploaded or drawn at random after the load
//   F precision   s x |x'| x 6e-8 <= 1e-4 view units within 3 view units of the focus; every group at 0
//   G prewarm     every set's prime list sent (one thing a frame at 72 a second, in the engine's order) at least 2 decades
//                 before its f reaches 10^-3
//   H budget      per band, the sets' counts(Z) against section 7's table (and around you: src/SPEC.md, "Surround"), and
//                 the whole frame against the plan's caps for its scene (DIVE2_CAPS below: the plan's section 2, Budget)
//   L AR          (v329) a headset's AR around you: no backdrop (DIVE.bg), uDAR 1, no level's room (DIVE.arOpen), the
//                 scale on its plate; VR around you keeps them (uDAR 0), a ball in AR has uDAR 0; every material with its
//                 own uDBl has it 1 exactly while it blends; the wheel's (park.js, room: false) cut only by the head's
//                 ball and the far sphere around you (that the shaders compile in every mode: src/shot.mjs --compile, M)
//   S switches    (dive2) the bench's dive2.noise and dive2.fill (README.md, "Switches for the bench"): with no bench
//                 nothing is swapped or made; at noise 1 every material whose text holds the hash noise takes the texture's
//                 (and its uniform), at 0 again the text as built; fill 1, 2, 3 one layer at 0, 500, 2,000 operations,
//                 drawn last, depth tested, in front; 0 hidden
// usage: node packages/dive2/src/test-dive2.mjs [--bundle <file>] [--only A,D]
//   --bundle: a bundle built elsewhere (build.mjs --harness --out <file>: a set builder's private build); otherwise
//   src/shots/bundle.js is built first
import fs from 'fs';
import path from 'path';
import vm from 'vm';
import { execFileSync } from 'child_process';
import { fileURLToPath } from 'url';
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

// ------------------------------------------------------------------------------------------------- the vm --
let randoms = 0, watchRandom = false;
const M = Object.create(Math);
M.random = () => { if (watchRandom) randoms++; return Math.random(); };
const ctx = vm.createContext({ console, Math: M, performance: { now: () => Date.now() }, setTimeout, clearTimeout });
loadThree(ctx, threeRev(), root);   // (three.js and three-compat.js: THREE_REV picks the copy)
vm.runInContext(fs.readFileSync(bundle, 'utf8'), ctx, { filename: path.basename(bundle) });
const run = src => vm.runInContext(src, ctx);
const D = run(`(() => {
  const K = makeKit(THREE), sets = {};
  for (const k of ['scale'].concat(DIVE_CHAIN)) { const s = sets[k] = SETS[k](K); s.uA.value = 1; s.group.visible = false; }
  const world = new THREE.Group(), root = new THREE.Group();
  world.add(root, sets.scale.group);
  for (const k of DIVE_CHAIN) root.add(sets[k].group);
  diveSetup(K, Object.fromEntries(DIVE_CHAIN.map(k => [k, sets[k]])), root);
  for (const k of DIVE_CHAIN) { let n = 0; while (diveBuild(K, k) && n++ < 10000); }
  world.updateMatrixWorld(true);
  return { K, sets, world, root };
})()`);
const G = k => run(k);
const CHAIN = G('DIVE_CHAIN'), C = G('DIVE_CLOCK'), T = C.T, sets = D.sets;
const diveZ = G('diveZ'), diveRate = G('diveRate'), diveTAt = G('diveTAt'), FACTS = G('FACTS'), LKEY = G('DIVE_LKEY');

// ------------------------------------------------------------------------------------------------ A clock --
if (want('A')) {
  const chk = G('diveCheck')(C, 0.001, false);
  check('A comfort', chk.ok, chk.ok ? `r ${chk.rMin.toFixed(4)} to ${chk.rMax.toFixed(4)} decades/s on [3, T - 3]; |dr/dt| ${chk.aMax.toFixed(4)} (ends ${chk.aEnd.toFixed(4)})` : chk.msgs.join('; '));
  let prev = diveZ(0), down = true, at = 0, jump = 0, rp = diveRate(0.0005), dmax = 0;
  for (let i = 1; i <= T * 1000; i++) {
    const t = i / 1000, z = diveZ(t), r = diveRate(t);
    if (!(z < prev)) { down = false; at = t; }
    dmax = Math.max(dmax, Math.abs(r - rp)); rp = r; prev = z;
  }
  check('A falling', down, down ? 'Z strictly falls every 1 ms on (0, T]' : `Z does not fall at ${at} s`);
  for (let i = 1; i < C.P.length; i++) { const p = C.P[i - 1], q = C.P[i], a = G('diveR')(p, p.w), b = G('diveR')(q, 0); jump = Math.max(jump, Math.abs(a - b), Math.abs(p.t0 + p.w - q.t0)); }
  check('A continuous', jump < 1e-9 && dmax <= 0.0401 * 0.001 + 1e-12, `largest jump of r at a joint ${jump.toExponential(1)}; largest change in 1 ms ${dmax.toExponential(2)}`);
  let miss = 0;
  for (const b of C.bands) miss = Math.max(miss, Math.abs(diveZ(b.t0) - b.z0), Math.abs(diveZ(b.t1) - b.z1));
  check('A anchors', miss < 1e-9 && Math.abs(diveZ(0) - 7.3) < 1e-9 && Math.abs(diveZ(T) + 8.4) < 1e-9, `every band's (t, Z) hit to ${miss.toExponential(1)}; Z(0) = ${diveZ(0)}, Z(T) = ${diveZ(T).toFixed(12)}`);
}
// ----------------------------------------------------------------------------------------------- B coverage --
// Every 0.005 decades over the story's Z: the largest cover(Z, view) of the levels drawn there (diveDrawn) is at least
// 0.95, for the page's view (its disc, radius 1 view unit) and, separately, the headset's core (radius DIVE.core.r).
// A shortfall is printed as Z ranges with the least cover in each and the level that covered most there. While the
// Earth's whole disc lies inside the view (its radius 10^(L - Z) view units at most the view's), the space round it
// counts as seen: the whole planet against the stars is the first picture, not an empty view (the integrator's
// decision, WP9; the globe's own cover() stays honest).
// Around you (src/SPEC.md, "Surround") the same over the chamber's floor (its radius about the focus), each Z placed as
// a headset places it (diveApply with sur), so the levels that draw are the surround's.
if (want('B')) {
  const drawnAt = G('diveDrawn'), coreR = G('DIVE.core.r'), noCover = new Set(), apply = G('diveApply'), SB = {};
  const surR = G('DIVE.sur.chamber / DIVE.sur.m');
  for (const [name, view, sur] of [['page', 1, false], ['core', coreR, false], ['around', surR, true]]) {
    apply(7.3, 0, SB, { xr: sur, sur });
    const runs = [];
    let run0 = null, least = 1, leastAt = 0, by = '', n = 0, low = 1;
    const close = z => { if (run0 !== null) runs.push(`${run0.toFixed(3)} to ${z.toFixed(3)} (least ${least.toFixed(2)} at ${leastAt.toFixed(3)}, ${by || 'nothing drawn'})`); run0 = null; };
    for (let i = 0; i <= 3140; i++) {
      const z = 7.3 - i * 0.005;
      if (sur) apply(z, diveTAt(z), SB, { xr: true, sur: true });
      let best = 0, bk = '';
      for (const k of drawnAt(z)) {
        if (typeof sets[k].cover !== 'function') { noCover.add(k); continue; }
        let c = sets[k].cover(z, view);
        if (k === 'globe' && Math.pow(10, sets.globe.L - z) <= view) c = 1;
        if (c > best) { best = c; bk = k; }
      }
      low = Math.min(low, best);
      if (best < 0.95) {
        n++;
        if (run0 === null) { run0 = z; least = 1; }
        if (best < least) { least = best; leastAt = z; by = bk; }
      } else close(z + 0.005);
    }
    close(-8.4);
    if (sur) apply(7.3, 0, SB, {});
    check(`B cover ${name}`, !runs.length && !noCover.size, runs.length ? `${n} of 3141 Z under 0.95 (least ${low.toFixed(2)}): ${runs.slice(0, 6).join('; ')}${runs.length > 6 ? ` (+${runs.length - 6} ranges)` : ''}` : `cover at least 0.95 at every Z (least ${low.toFixed(3)})`);
  }
  if (noCover.size) bad('B cover()', `no cover(): ${[...noCover].join(', ')}`);
}

// --------------------------------------------------------------------------------------------- C seen early --
// Each child of the chain (region .. helix) is seen before it fills the view: its speck's alpha (the weight its declared
// tiers.speck gives, diveTier) is at least 0.5 by f = 10^-2, and its shape tier (tiers.shape, or detail) at least 0.5 by
// f = 10^-0.8; and what the engine really leaves on (diveApply, then the set's own update) agrees: from f = 10^-2 to
// 10^-0.8, every 0.05 decades, the child's group is visible with at least one drawable (a mesh, points or lines with a
// non-empty draw range or instance count, its material visible), and at f = 10^-0.8 its counts(Z) draw more than one
// point. A child already past f = 10^-2 when the story starts (Z 7.3) is checked from Z 7.3. A child its parent paints
// (paintedBy: { set, f: [lo, hi] }, log10 f: the city as the region's glow of Vienna, our lobule as one cell of the
// liver's honeycomb, our cell as one of the lobule's plates) counts as drawn over that range when the parent draws
// there, and needs no speck or shape of its own inside it (the integrator's decision, WP9). (Whether a parent hides it
// on screen is the pictures' test, I.)
const drawables = g => {
  let n = 0, kinds = new Set();
  const walk = o => {
    if (!o.visible) return;
    const m = [].concat(o.material || []), dr = o.geometry && o.geometry.drawRange;
    if ((o.isMesh || o.isPoints || o.isLine) && m.some(x => x.visible !== false) && (!dr || dr.count > 0) && (!o.isInstancedMesh || o.count > 0)) {
      n++; kinds.add(o.isInstancedMesh ? 'instanced' : o.isPoints ? 'points' : o.isLine ? 'lines' : 'mesh');
    }
    for (const c of o.children) walk(c);
  };
  walk(g);
  return { n, kinds: [...kinds].join('+') };
};
if (want('C')) {
  const apply = G('diveApply'), tierW = G('diveTier'), S = {}, rows = [];
  let okAll = true;
  for (let i = 1; i < CHAIN.length; i++) {
    const k = CHAIN[i], s = sets[k], ti = s.tiers || {}, zS = s.L + 2, zH = s.L + 0.8, msgs = [];
    const w = (f, t) => (t ? tierW(f, t[0], t[1]) : null);
    // (the shape tier "on by" 10^-0.8: its largest weight, shape or detail, for f up to 10^-0.8, from 10^-2)
    const sp = w(0.01, ti.speck);
    let sh = 0;
    for (let lf = -2; lf <= -0.8 + 1e-9; lf += 0.01) sh = Math.max(sh, w(Math.pow(10, lf), ti.shape) || 0, w(Math.pow(10, lf), ti.detail) || 0);
    const early = zS > 7.3, pb = s.paintedBy, pIn = lf => !!pb && lf >= pb.f[0] - 1e-9 && lf <= pb.f[1] + 1e-9;
    if (!early && !pIn(-2) && sp === null) msgs.push('no speck tier declared');
    else if (!early && !pIn(-2) && sp < 0.5) msgs.push(`speck alpha ${sp.toFixed(2)} at f = 10^-2`);
    if (sh < 0.5 && !pIn(-0.8)) msgs.push(`shape tier ${sh.toFixed(2)} at f = 10^-0.8`);
    // what the engine leaves on, from f = 10^-2 (or the story's start) to 10^-0.8
    const gaps = [];
    for (let z = Math.min(zS, 7.3); z >= zH - 1e-9; z -= 0.05) {
      apply(z, diveTAt(z), S, { eye: [0, 0, 1] });
      let d = s.group.visible ? drawables(s.group) : { n: 0 };
      if (!d.n && pIn(s.L - z)) { const P = sets[pb.set]; d = P.group.visible ? drawables(P.group) : { n: 0 }; }
      if (!d.n) gaps.push(z.toFixed(2));
    }
    if (gaps.length) msgs.push(`nothing of it drawn at Z ${gaps.slice(0, 4).join(', ')}${gaps.length > 4 ? ` (+${gaps.length - 4})` : ''} (f 10^${(s.L - +gaps[0]).toFixed(2)})`);
    apply(zS > 7.3 ? 7.3 : zS, diveTAt(Math.min(zS, 7.3)), S, { eye: [0, 0, 1] });
    const dS = s.group.visible ? drawables(s.group) : { n: 0, kinds: '' };
    apply(zH, diveTAt(zH), S, { eye: [0, 0, 1] });
    const dH = s.group.visible ? drawables(s.group) : { n: 0, kinds: '' }, cH = s.counts ? s.counts(zH) : null;
    if (cH && !pIn(-0.8) && !((cH.tris || 0) + (cH.segs || 0) > 0 || (cH.points || 0) > 1)) msgs.push(`counts at f = 10^-0.8 draw ${JSON.stringify(cH)}: no shape`);
    if (msgs.length) { okAll = false; bad('C seen', `${k}: ${msgs.join('; ')}`); }
    rows.push(`${k} ${pb ? `(painted by ${pb.set} for f 10^${pb.f[0]} to 10^${pb.f[1]}) ` : ''}${early ? '(past 10^-2 at the start) ' : `speck ${sp === null ? '-' : sp.toFixed(2)} ${dS.kinds || 'none'}, `}shape ${sh.toFixed(2)} ${dH.kinds || 'none'}`);
  }
  if (okAll) ok('C seen', `every child a speck by f = 10^-2 and a shape by 10^-0.8, drawn all the way between: ${rows.join('; ')}`);
  else console.log(`--   C: ${rows.join('; ')}`);
}

// ------------------------------------------------------------------------------------------- D containment --
if (want('D')) {
  const F = G('DIVE.F'), Q = G('DIVE.Q'), rot = G('dqRot');
  for (const k of CHAIN) {
    const s = sets[k], key = LKEY[k], L = FACTS[key] ? Math.log10(FACTS[key].n) : NaN;
    if (s.Lkey !== key || !(Math.abs(s.L - L) < 1e-9)) bad('D size', `${k}: L ${s.L} (${s.Lkey}) is not log10 FACTS.${key}.n = ${L}`);
  }
  ok('D size', 'checked every level\'s L against FACTS');
  let worst = '', okAll = true;
  for (let i = 0; i < CHAIN.length - 1; i++) {
    const p = sets[CHAIN[i]], c = sets[CHAIN[i + 1]], rc = Math.pow(10, c.L - p.L);
    if (typeof p.contains !== 'function') { bad('D inside', `${CHAIN[i]} has no contains()`); okAll = false; continue; }
    if (!p.contains(p.child.at, rc)) { bad('D inside', `${CHAIN[i + 1]}'s ball (radius ${rc.toExponential(2)} of ${CHAIN[i]}'s units) is not inside ${CHAIN[i]}`); okAll = false; }
    // below the section plane (0.4 view units over the focus) until it fills the view (f = 1: its unit ball 1 view unit)
    const cen = rot(Q[CHAIN[i + 1]], F[CHAIN[i + 1]].map(x => -x)), top = cen[1] + 1;
    if (top > 0.4 + 1e-9) { bad('D plane', `${CHAIN[i + 1]}'s ball reaches ${top.toFixed(3)} view units over the focus at f = 1 (the plane: 0.4)`); okAll = false; }
    worst += `${CHAIN[i + 1]} ${top.toFixed(2)} `;
  }
  if (okAll) ok('D inside', `every child's ball inside its parent and under the plane at f = 1 (its top over the focus: ${worst.trim()})`);
  // the focus composes: the leaf's focus, carried up the chain, is each level's F
  const f0 = F[CHAIN[CHAIN.length - 1]], leaf = sets[CHAIN[CHAIN.length - 1]].child.at;
  check('D focus', Math.hypot(f0[0] - leaf[0], f0[1] - leaf[1], f0[2] - leaf[2]) < 1e-12 && CHAIN.every(k => sets[k].F === F[k] || String(sets[k].F) === String(F[k])), 'the leaf\'s focus is every level\'s F, composed in float64');
}

// ------------------------------------------------------------------------------------------------- E purity --
const hashState = () => {
  let h = 2166136261 >>> 0;
  const mix = s => { for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } };
  const val = v => (v === null || v === undefined ? 'n' : typeof v === 'number' ? v.toPrecision(10) : typeof v === 'boolean' ? (v ? 't' : 'f')
    : v.isMatrix4 || v.isMatrix3 ? Array.from(v.elements, x => x.toPrecision(9)).join(',') : v.isColor ? [v.r, v.g, v.b].join(',') : v.isVector2 || v.isVector3 || v.isVector4 ? v.toArray().join(',') : v.isTexture ? 'tex' + v.id : Array.isArray(v) ? v.map(val).join(';') : typeof v);
  for (const k of ['scale'].concat(CHAIN)) {
    // (a hidden object's insides are not drawn: only that it is hidden counts)
    const walk = (o, f) => { f(o); if (o.visible) for (const c of o.children) walk(c, f); };
    walk(sets[k].group, o => {
      mix(`${k}|${o.visible ? 1 : 0}`);
      if (!o.visible) return;
      mix(`|${o.scale.x.toPrecision(9)}|${o.quaternion.toArray().map(x => x.toFixed(9)).join(',')}`);
      if (o.geometry) mix(`|${o.geometry.drawRange.start},${o.geometry.drawRange.count}`);
      if (o.isInstancedMesh) mix(`|i${o.count}`);
      for (const m of [].concat(o.material || [])) { mix(`|m${m.visible ? 1 : 0}${m.opacity}`); for (const u in m.uniforms || {}) mix(u + '=' + val(m.uniforms[u].value)); }
    });
  }
  return h;
};
if (want('E')) {
  const apply = G('diveApply'), Zs = Array.from({ length: 300 }, (_, i) => 7.3 - 15.7 * i / 299), S = {};
  const frame = z => { const t = diveTAt(z); apply(z, t, S, { eye: [0, 0, 1] }); sets.scale.update(S, t, 0); return hashState(); };
  // versions of every attribute and texture, the constructors counted from here on
  const vers = new Map(), seen = [];
  for (const k of Object.keys(sets)) sets[k].group.traverse(o => { if (o.geometry) for (const a of Object.values(o.geometry.attributes)) { vers.set(a, a.version); seen.push(a); } if (o.isInstancedMesh) { vers.set(o.instanceMatrix, o.instanceMatrix.version); seen.push(o.instanceMatrix); } });
  const T3 = ctx.THREE, made = {}, orig = {};
  for (const n of Object.keys(T3)) {
    const f = T3[n];
    if (typeof f !== 'function' || !/^[A-Z]/.test(n) || !/(Geometry|Material|Texture|Mesh|Points|Line|Group|Object3D|BufferAttribute|Sprite)$/.test(n)) continue;
    orig[n] = f;
    T3[n] = new Proxy(f, { construct(tg, a, nt) { made[n] = (made[n] || 0) + 1; return Reflect.construct(tg, a, nt); } });
  }
  let uploads = 0;
  const up0 = D.K.upload;
  D.K.upload = function (...a) { uploads++; return up0.apply(this, a); };
  watchRandom = true; randoms = 0;
  const A = new Map(); for (const z of Zs) A.set(z, frame(z));
  const sh = Zs.slice(); const r = G('(s => { const R = (x => () => (x = (x * 1103515245 + 12345) % 2147483648) / 2147483648)(7); return R; })()');
  for (let i = sh.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [sh[i], sh[j]] = [sh[j], sh[i]]; }
  let diff = 0, first = null;
  for (const z of sh) { const h = frame(z); if (h !== A.get(z)) { diff++; if (first === null) first = z; } }
  watchRandom = false;
  for (const n in orig) T3[n] = orig[n];
  D.K.upload = up0;
  check('E order', !diff, diff ? `${diff} of 300 Z give another state when visited out of order (first at Z = ${first.toFixed(3)})` : 'the same state at every Z in order and shuffled');
  const nm = Object.entries(made).map(([n, c]) => `${n} x${c}`).join(', ');
  check('E nothing new', !nm, nm ? `made after the load: ${nm}` : 'no geometry, material, texture or object made after the load');
  const bumped = seen.filter(a => a.version !== vers.get(a)).length;
  check('E no uploads', !bumped && !uploads, bumped || uploads ? `${bumped} attributes changed after the load, ${uploads} K.upload calls` : 'no attribute uploaded after the load');
  const src = fs.readdirSync(path.join(here, 'sets')).filter(f => f.endsWith('.js')).filter(f => /Math\.random\(/.test(fs.readFileSync(path.join(here, 'sets', f), 'utf8').replace(/\/\/.*$/gm, '')));
  check('E no random', !randoms && !src.length, randoms || src.length ? `Math.random: ${randoms} calls while zooming; in ${src.join(', ') || 'no file'}` : 'no Math.random (K.rng only)');
}

// ---------------------------------------------------------------------------------------------- F precision --
if (want('F')) {
  const apply = G('diveApply'), S = {}, V = new ctx.THREE.Vector3();
  let worst = 0, where = '', moved = [];
  for (let i = 0; i <= 157; i++) {
    const z = 7.3 - i * 0.1;
    apply(z, diveTAt(z), S, { eye: [0, 0, 1] });
    for (const k of CHAIN) {
      const s = sets[k];
      if (!s.group.visible) continue;
      if (s.group.position.lengthSq() !== 0) moved.push(k);
      const sc = s.group.scale.x;
      s.group.traverse(o => {
        if (!o.visible || !o.geometry || !o.geometry.attributes.position) return;
        const p = o.geometry.attributes.position, a = p.array, n = p.itemSize;
        const pts = o.isInstancedMesh ? Array.from({ length: o.count }, (_, j) => { V.setFromMatrixPosition(new ctx.THREE.Matrix4().fromArray(o.instanceMatrix.array, 16 * j)); return [V.x, V.y, V.z]; }) : null;
        const lim = 3 / sc, step = Math.max(1, Math.floor(p.count / 20000));
        const look = (x, y, zz) => { const r = Math.hypot(x, y, zz); if (r <= lim) { const e = sc * r * 6e-8; if (e > worst) { worst = e; where = `${k} at Z ${z.toFixed(1)}`; } } };
        if (pts) for (const q of pts) look(q[0], q[1], q[2]);
        else for (let j = 0; j < p.count; j += step) look(a[n * j], a[n * j + 1], a[n * j + 2]);
      });
    }
  }
  moved = [...new Set(moved)];
  check('F precision', worst <= 1e-4 && !moved.length, `worst float32 error near the focus ${worst.toExponential(2)} view units (${where || 'none'}); groups moved off 0: ${moved.join(', ') || 'none'}`);
}

// ------------------------------------------------------------------------------------------------ G prewarm --
if (want('G')) {
  let n = 0, late = [], none = [];
  for (const k of ['scale'].concat(CHAIN)) {
    const s = sets[k], items = (s.prime || []).length;
    if (!items) none.push(k);
    n += Math.max(1, items);
    if (k === 'scale') continue;
    const need = diveTAt(s.L + 3 + 2), ready = n / 72;   // (2 decades before f = 10^-3; one thing a frame at 72 a second)
    if (need > 0 && ready > need) late.push(`${k} (ready ${ready.toFixed(2)} s, needed by ${need.toFixed(2)} s)`);
  }
  check('G prewarm', !late.length && !none.length, `${n} things to send; late: ${late.join(', ') || 'none'}; no prime list: ${none.join(', ') || 'none'}`);
}

// ------------------------------------------------------------------------------------------------- H budget --
// Around you (src/SPEC.md, "Surround": the same table, the levels drawn and their rings as a headset draws them there,
// out to the far sphere; the extra draws are the still ring's one, counted with the scale)
// (dive2: the plan's caps, docs/history/cloud-forest-dive-plan-2026-12-21.md section 2's Budget column, each scene's
// triangles and draws for the whole frame (an eye), and the nucleus to the chromatin's points and segments; the story's
// cap of 28 draws a frame (section 2, "Caps for the whole story") is lim.all's. Each band read against its scene's; the
// current level's own triangles may take its scene's whole cap (the scenes' heroes, stage 4). The other per-level caps
// and lim.all's points and segments stay dive's until a scene's builder writes its life-span table (the plan's section 3).)
const DIVE2_CAPS = { earth: { tris: 40000, draws: 14 }, river: { tris: 40000, draws: 14 }, city: { tris: 60000, draws: 16 }, park: { tris: 160000, draws: 20 },
  skin: { tris: 160000, draws: 24 }, liver: { tris: 160000, draws: 24 }, lobules: { tris: 110000, draws: 20 }, cells: { tris: 110000, draws: 20 }, cell: { tris: 120000, draws: 20 },
  nucleus: { tris: 120000, draws: 24, points: 40000, segs: 10000 }, chromatin: { tris: 120000, draws: 24, points: 40000, segs: 10000 }, helix: { tris: 60000, draws: 18 } };
if (want('H')) for (const sur of [false, true]) {
  const B = G('DIVE_BANDS'), drawnAt = G('diveDrawn'), lim = { all: { draws: 28, tris: 60000, points: 60000, segs: 10000 }, cur: { draws: 15, tris: 40000, points: 35000 }, ctx: { draws: 6 }, child: { draws: 3, tris: 5000 }, scale: { draws: 4 } };
  if (B.some(b => !DIVE2_CAPS[b.key])) bad('H caps', 'no cap for ' + B.filter(b => !DIVE2_CAPS[b.key]).map(b => b.key).join(', '));
  const apply = G('diveApply'), SH = {};
  const zero = { draws: 0, tris: 0, points: 0, segs: 0 };
  const cnt = (k, z) => (sets[k].counts ? sets[k].counts(z) : null);
  let missing = new Set(), over = [];
  const rows = [];
  for (const b of B) {
    const peak = { draws: 0, tris: 0, points: 0, segs: 0 }, cap = DIVE2_CAPS[b.key] || {};
    for (let z = b.z0; z >= b.z1 - 1e-9; z -= 0.05) {
      apply(z, diveTAt(z), SH, sur ? { xr: true, sur: true } : {});
      const ci = CHAIN.indexOf(b.set), sum = Object.assign({}, zero), on = drawnAt(z);
      const sc = cnt('scale', z) || zero;
      if (sc.draws > lim.scale.draws) over.push(`${b.key}: the scale ${sc.draws} draws`);
      for (const f in sum) sum[f] += sc[f] || 0;
      for (const k of on) {
        const c = cnt(k, z);
        if (!c) { missing.add(k); continue; }
        for (const f in sum) sum[f] += c[f] || 0;
        // (band 4 has two levels in detail, the park and the picnic (src/SPEC.md, section 2): both count as current)
        const cur = i => i === ci || (b.key === 'park' && CHAIN[i] === 'picnic');
        const i = CHAIN.indexOf(k), L = cur(i) ? Object.assign({}, lim.cur, { tris: cap.tris }) : i === ci + 1 ? lim.child : i === ci - 1 ? lim.ctx : null;
        if (L) for (const f in L) if ((c[f] || 0) > L[f]) over.push(`${b.key} Z ${z.toFixed(2)}: ${k} ${f} ${c[f]} > ${L[f]}`);
      }
      // (the whole frame: the story's 28 draws, the scene's triangles, draws, points and segments; dive's points and
      // segments elsewhere)
      const all = Object.assign({}, lim.all, cap, { draws: Math.min(lim.all.draws, cap.draws) });
      for (const f in all) if (sum[f] > all[f]) over.push(`${b.key} Z ${z.toFixed(2)}: all ${f} ${sum[f]} > ${all[f]}`);
      for (const f in peak) peak[f] = Math.max(peak[f], sum[f]);
    }
    rows.push(`${b.key} ${peak.draws}/${peak.tris}/${peak.points}/${peak.segs} (${Math.min(lim.all.draws, cap.draws)}/${cap.tris}${cap.points ? `/${cap.points}/${cap.segs}` : ''})`);
  }
  apply(7.3, 0, SH, {});
  check(sur ? 'H budget around' : 'H budget', !over.length && !missing.size, `peaks (draws/tris/points/segments) against the plan's caps for each scene: ${rows.join(', ')}${over.length ? '; over: ' + over.slice(0, 6).join('; ') + (over.length > 6 ? ` (+${over.length - 6})` : '') : ''}${missing.size ? '; no counts(): ' + [...missing].join(', ') : ''}`);
}

// --------------------------------------------------------------------------------------------------- L AR --
if (want('L')) {
  const apply = G('diveApply'), Dv = G('DIVE'), U = Dv.u, SH = {}, sc = sets.scale;
  const blends = m => (m.transparent || m.blending !== ctx.THREE.NormalBlending ? 1 : 0);
  const rooms = () => CHAIN.reduce((n, k) => n + (sets[k].rooms ? sets[k].rooms.filter(r => r.room.visible).length : 0), 0);
  const bl = [];
  const blCheck = z => D.world.traverse(o => { const m = o.material; if (m && m.userData && m.userData.diveBl && m.userData.diveBl.value !== blends(m) && bl.length < 4) bl.push(`Z ${z.toFixed(2)} ${o.type}: uDBl ${m.userData.diveBl.value}, blends ${blends(m)}`); });
  let arBad = [], vrBg = 0, vrRooms = 0, vrBad = [], ballBad = [], n = 0, plates = [0, 0];
  for (let z = 7.3; z >= -8.4 - 1e-9; z -= 0.05, n++) {
    const t = diveTAt(z);
    apply(z, t, SH, { xr: true, sur: true, ar: true }); sc.update(SH, t, 0); blCheck(z);
    if (Dv.bg && Dv.bg.visible) arBad.push(`Z ${z.toFixed(2)} backdrop drawn`);
    if (U.uDAR.value !== 1) arBad.push(`Z ${z.toFixed(2)} uDAR ${U.uDAR.value}`);
    if (rooms()) arBad.push(`Z ${z.toFixed(2)} ${rooms()} rooms`);
    if (sc.counts().draws === 4) plates[0]++;
    apply(z, t, SH, { xr: true, sur: true }); sc.update(SH, t, 0); blCheck(z);
    if (Dv.bg && Dv.bg.visible) vrBg++;
    vrRooms += rooms() ? 1 : 0;
    if (U.uDAR.value !== 0) vrBad.push(`Z ${z.toFixed(2)} uDAR ${U.uDAR.value}`);
    if (sc.counts().draws === 4) plates[1]++;
    apply(z, t, SH, { xr: true, ar: true }); blCheck(z);
    if (U.uDAR.value !== 0) ballBad.push(`Z ${z.toFixed(2)} uDAR ${U.uDAR.value}`);
  }
  apply(7.3, 0, SH, {}); sc.update(SH, 0, 0);
  check('L AR', !arBad.length && plates[0] === n, `${n} Z around you in AR: ${arBad.length ? arBad.slice(0, 4).join('; ') : 'no backdrop, no room, uDAR 1'}; the scale's plate at ${plates[0]} of ${n}`);
  check('L VR', !vrBad.length && !ballBad.length && vrBg > 0 && vrRooms > 0 && plates[1] === 0, `around you in VR: the backdrop at ${vrBg} Z, a room at ${vrRooms}, no plate (${plates[1]}), uDAR 0${vrBad.length ? ': ' + vrBad.slice(0, 3).join('; ') : ''}; a ball in AR: uDAR ${ballBad.length ? ballBad.slice(0, 3).join('; ') : '0'}`);
  let nb = 0; D.world.traverse(o => { if (o.material && o.material.userData && o.material.userData.diveBl) nb++; });
  check('L uDBl', !bl.length && nb > 0, bl.length ? bl.join('; ') : `${nb} objects' materials carry their own uDBl, each 1 exactly while it blends, at every Z in AR, VR and a ball`);
  // the wheel: its two materials (renderOrder 20.2 and 20.4 in the park) cut by DIVE_OUT_NR, never by the clear room
  const NR = G('DIVE_OUT_NR'), wh = sets.park.group.children.filter(o => o.renderOrder === 20.2 || o.renderOrder === 20.4);
  const nrOk = wh.length === 2 && wh.every(o => o.material.vertexShader.includes(NR) && o.material.fragmentShader.includes(NR) && !/return diveCh\(c\)/.test(o.material.vertexShader + o.material.fragmentShader));
  // and it never stands between your eyes and the next scale: wherever the park draws around you, the wheel's bounding
  // ball (park units, focus-relative) and the picnic's ball, seen from your eyes, either do not overlap or the wheel's
  // nearest point is farther than the picnic's farthest (so the clear room it now stands in hides nothing of the child)
  const pk = sets.park, rot = G('dqRot'), Fp = pk.F, R = Dv.sur, eye = [0, R.below / R.m, R.ahead / R.m];
  const wm = wh.find(o => o.renderOrder === 20.2), bs = wm && wm.geometry.boundingSphere, rc = Math.pow(10, sets.picnic.L - pk.L);
  const cc = pk.child.at.map((x, i) => x - Fp[i]), sub = (a, b) => a.map((x, i) => x - b[i]), len = a => Math.hypot(...a);
  let hide = [], zs = 0, near = 9;
  for (let z = 3.6; z >= 0.4; z -= 0.01) {
    apply(z, diveTAt(z), SH, { xr: true, sur: true });
    if (!pk.group.visible || !bs) continue;
    zs++;
    const f = Math.pow(10, pk.L - z), q = Dv.Q.park, V = p => rot(q, p).map(x => x * f);
    const w = sub(V([bs.center.x, bs.center.y, bs.center.z]), eye), rw = bs.radius * f, c = sub(V(cc), eye), r = rc * f;
    const ang = Math.acos(Math.max(-1, Math.min(1, (w[0] * c[0] + w[1] * c[1] + w[2] * c[2]) / (len(w) * len(c)))));
    const gap = ang - Math.asin(Math.min(1, rw / len(w))) - Math.asin(Math.min(1, r / len(c)));
    if (gap <= 0 && len(w) - rw <= len(c) + r) hide.push(`Z ${z.toFixed(2)}`);
    near = Math.min(near, (len(w) - rw) * R.m);
  }
  apply(7.3, 0, SH, {});
  check('L wheel', nrOk && !hide.length && zs > 0, `${nrOk ? 'the wheel\'s lines and mesh: around you only the far sphere cuts them (room: false)' : `${wh.length} wheel objects found; not cut by DIVE_OUT_NR alone`}; ${hide.length ? 'it stands before the picnic at ' + hide.slice(0, 4).join(', ') : `never before the picnic from your eyes (${zs} Z, its ball at least ${near.toFixed(2)} m from them)`}`);
}

// ---------------------------------------------------------------------------------------------- S switches --
// (dive2, stage 2a) the bench's two switches as the engine reads them on a bench page (diveDx, diveFill each frame), through
// a pretend HOST.bench.ab; the vm has no HOST otherwise, so A to L above ran with every switch at its default
if (want('S')) {
  const sw = {}, HASH = G('DIVE_NOISE_HASH'), mats = [];
  D.world.traverse(o => { if (o.material) for (const m of [].concat(o.material)) if (m.isShaderMaterial && !mats.includes(m)) mats.push(m); });
  for (const k in sets) for (const m of sets[k].mats || []) if (m.isShaderMaterial && !mats.includes(m)) mats.push(m);
  const withHash = () => mats.filter(m => m.fragmentShader.includes(HASH)).length, withTex = () => mats.filter(m => m.fragmentShader.includes('uniform sampler2D uDNz;')).length;
  const h0 = withHash(), texMade0 = G('DNZ.u.value'), fill0 = G('DFILL.mesh');
  ctx.HOST = { bench: { ab: (n, d) => (n in sw ? sw[n] : d) } };
  const dx = () => run('diveDx()'), scene = new ctx.THREE.Scene();
  dx(); run('diveFill')(0, scene);
  const quiet = withHash() === h0 && !withTex() && !G('DNZ.u.value') && !G('DFILL.mesh');
  sw['dive2.noise'] = 1; dx();
  const on = mats.filter(m => m.fragmentShader.includes('uniform sampler2D uDNz;')), tex = G('DNZ.u.value');
  const uOk = on.every(m => m.uniforms && m.uniforms.uDNz && m.uniforms.uDNz.value === tex), hashLeft = withHash();
  const T = tex && tex.image, d = T && T.data, N = T && T.width;
  // (the texture's green is its red 37 texels on and 17 up: the next layer of the lattice)
  let shift = !!d;
  if (d) for (let y = 0; y < N && shift; y += 13) for (let x = 0; x < N; x += 7) if (d[4 * (y * N + x) + 1] !== d[4 * (((y + 17) % N) * N + (x + 37) % N)]) { shift = false; break; }
  sw['dive2.noise'] = 0; dx();
  const back = withHash() === h0 && !withTex();
  check('S noise', !texMade0 && quiet && h0 > 0 && on.length === h0 && !hashLeft && uOk && shift && back && tex.wrapS === ctx.THREE.RepeatWrapping && !tex.generateMipmaps,
    `${h0} materials hold the hash noise; with no bench, or the bench at 0, none swapped and no texture made; at 1 ${on.length} read the texture (${N} x ${N}, repeating, no mipmaps; its uniform given to each: ${uOk}), ${hashLeft} left with the hashes, green the next layer (${shift}); at 0 again the text as built (${back})`);
  const fills = [];
  for (const v of [1, 2, 3, 0]) { sw['dive2.fill'] = v; run('diveFill')(ctx.HOST.bench.ab('dive2.fill', 0), scene); const M = G('DFILL.mesh'); fills.push(M ? [M.visible, G('DFILL.u.uN.value') * G('DFILL.step')] : null); }
  const M = G('DFILL.mesh'), mt = M && M.material;
  const fOk = !fill0 && M && M.parent === scene && JSON.stringify(fills) === '[[true,0],[true,500],[true,2000],[false,0]]' && mt.depthTest && mt.depthWrite && mt.transparent && mt.blending === ctx.THREE.NoBlending && M.renderOrder >= 1e9 && !M.frustumCulled
    && /uniform int uN;/.test(mt.fragmentShader) && (mt.fragmentShader.match(/x = fract\(x \* a \+ b\);/g) || []).length === 10;
  check('S fill', fOk, `fill 1, 2, 3, 0: ${JSON.stringify(fills)} (shown, operations a pixel); made only when first asked (${!fill0}); opaque, depth tested and written, drawn last (renderOrder ${M && M.renderOrder}), the count a uniform, ten steps a turn`);
  delete ctx.HOST;
}

console.log(`${fails ? 'FAIL' : 'ok'}: ${oks} passed, ${fails} failed`);
process.exit(fails ? 1 : 0);
