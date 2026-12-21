// The picnic's own test (tools/packages/AUTHORING.md, section 10, "Your own tests"; the build spec's step 6,
// docs/history/cloud-forest-picnic-design-2026-12-20.md). Two halves, one line a check, then a summary; exits 1 on a failure.
//   In Node, data/scene.bin:
//     A  its hash is the sources' (gen_scene.mjs --check: the generator's files, sets/data.js, its parameters)
//     B  every mesh whole (indices inside, boxes finite) and its bakes in range and alive: occlusion and sun visibility
//        between 0 and 1 (bytes), the skin with contact shade and sunlit parts both, the shade maps the size they say and
//        not flat
//     I  the far park's layouts (picnic.far, the Cloud Forest test scene, plan row CF, 21 December 2026), made in Node by
//        the load's own jobs (sets/meadow.js, the kit's rng): far 1 and 3 draw the park and the ground as they were before
//        the variants (their vertices to 0.1 mm, packed attributes and first layout, by a hash); far 2 and 4's second
//        layouts hold only triangles of the first, each once, the park's left out each facing away from every eye within
//        4 m of the seat's head, the ground's near rings whole and its far triangles left out each past the tree line's foot
//   In a headless page (the app served from this checkout, the test kit's browser and settings), the story at t 8:
//     C  the eleven programs compiled with no shader error, every one of them in the renderer; no call of a load job
//        over 18 ms (PLOOK.jobMs: the aim is about 15 ms on a laptop, a headset's three to four times under the 60 ms a
//        step; 18 leaves room for a busy machine's pauses)
//     D  the caps at the standing view (the package README's): triangles <= 160,000, draws <= 14, programs <= 12, no
//        blended layer at full fade; picnic.far 0 to 4 drawn there: 1 and 3 the same triangles and draws, 2 and 4 the
//        same, fewer by what I's layouts leave out, 0 neither park nor sky, and the draw ranges each value picks
//     E  two updates at one t give the same uniforms, draw ranges, instance counts, visibility and draw order (another t
//        between, which moves the time the sway reads), at picnic.far 1, 2 and 4; the park's sway: its weights between 0
//        and 1, its function reading no uniform but the time (so its trees move with the time alone)
//     F  the free head: every vertex at least 0.35 m from the seat's head, the floor 1.6 m and 1.0 m below it, less an
//        allowance for what moves it in the vertex stage: the grass's blades their reach and 6 cm, the flowers' sway and
//        the person's breath 6 cm, the park's trees 25 cm (their sway at most about 22 cm)
//     G  AR shows the whole park but the sky (the owner's decision 2a); VR the sky too; at every far value from 1 to 4
//     H  the Look tab is this device's: plain and no grass change the switches and the drawing, and collab.state() not;
//        the draw order (picnic.order 1, the default: the cloth and the hair before the skin; 0 the skin first) the same
//     J  the far park's pictures, drawn here at t 8 from the seat's head (level, facing ahead and turned round): far 2 the
//        same as far 1 (at most 0.05 % of the pixels, where a core and a trunk meet at one depth), far 3 within a small
//        mean and 99th percentile of far 1 over the far's pixels (its light at the vertices), far 4 the same as far 3; far
//        2 the same as far 1 at the seat's six headings between too, and low (0.4 m up) at the tree line's foot where the
//        far ground was trimmed (the sun's gap, its slope's and its sector's edges, the widest spacing between the near
//        trees); and a note of what far 2 loses walked out 7 and 10 m (a near crown's far side open: 2 and 4 are the seat's)
// usage: node packages/picnic/src/test-picnic.mjs [--only A,B,...] [--no-browser]   (about 5 s; the page's half with
//   Playwright and Chromium, as check.mjs; --no-browser runs A and B alone, as the push tier's own tests want:
//   tools/test-own.mjs --no-browser passes it once tools/lib/manifest.mjs knownTests names it)
import fs from 'fs';
import path from 'path';
import vm from 'vm';
import crypto from 'crypto';
import { spawnSync } from 'child_process';
import { fileURLToPath } from 'url';
import { readScene } from './data/pack.mjs';
const here = path.dirname(fileURLToPath(import.meta.url)), PKG = path.join(here, '..'), root = path.join(PKG, '..', '..');
const args = process.argv.slice(2), oi = args.indexOf('--only'), only = oi >= 0 ? new Set(args[oi + 1].split(',')) : null, noPage = args.includes('--no-browser');
const want = k => (!only || only.has(k)) && !(noPage && k >= 'C' && k !== 'I');
let fails = 0, oks = 0;
const check = (id, cond, m, more) => { if (cond) { oks++; console.log(`ok   ${id}: ${m}`); } else { fails++; console.log(`FAIL ${id}: ${m}${more !== undefined ? ': ' + (typeof more === 'string' ? more : JSON.stringify(more)) : ''}`); } };
// far 1's park and ground as they were before picnic.far 2 to 4 (I: the hash of their vertices to 0.1 mm, packed attributes
// and first layout; a change to the park or the ground on purpose writes the new ones here)
const FAR1 = { park: 'ddd82f4ca06fd843', ground: '0d1816f30998fc83' };
const CAP = { tris: 160000, calls: 14, programs: 12, jobMs: 18 }, CLEAR = 0.35, PROGS = ['grass', 'plants', 'ground', 'park', 'sky', 'blanket', 'gloss', 'craft', 'skin', 'hair', 'cloth'];

// ------------------------------------------------------------------------------------------------ Node --
if (want('A')) {
  const r = spawnSync(process.execPath, [path.join(here, 'data', 'gen_scene.mjs'), '--check'], { encoding: 'utf8' });
  check('A', r.status === 0, 'scene.bin\'s hash is the sources\' (gen_scene.mjs --check)', (r.stdout || '').trim() || r.stderr);
}
if (want('B')) {
  const S = readScene(fs.readFileSync(path.join(PKG, 'data', 'scene.bin'))), bad = [];
  for (const [k, m] of Object.entries(S.meshes)) {
    let top = 0;
    for (let i = 0; i < m.idx.length; i++) if (m.idx[i] > top) top = m.idx[i];
    if (!(m.n > 0 && m.idx.length % 3 === 0 && top < m.n)) bad.push(`${k}: ${m.n} vertices, ${m.idx.length} indices up to ${top}`);
    if (![...m.box[0], ...m.box[1], ...m.uvBox].every(Number.isFinite) || m.box[0].some((v, j) => v > m.box[1][j])) bad.push(`${k}: box ${JSON.stringify(m.box)}`);
  }
  check('B', !bad.length, `every mesh whole: ${Object.keys(S.meshes).join(', ')} (indices inside, boxes finite)`, bad);
  // the skin's bakes: occlusion (r) and sun visibility (g) as bytes, so 0 to 1 by construction; alive: contact shade and
  // light both, thickness and curvature not one value
  const sk = S.meshes.skin, n = sk.n, ch = c => { let lo = 255, hi = 0, s = 0; for (let i = 0; i < n; i++) { const v = sk.bake[4 * i + c]; lo = Math.min(lo, v); hi = Math.max(hi, v); s += v; } return { lo: lo / 255, hi: hi / 255, mean: s / n / 255 }; };
  const ao = ch(0), sun = ch(1), th = ch(2), cu = ch(3);
  let lit = 0, shade = 0;
  for (let i = 0; i < n; i++) { const v = sk.bake[4 * i + 1] / 255; if (v > 0.8) lit++; if (v < 0.2) shade++; }
  check('B', ao.lo < 0.5 && ao.hi > 0.9 && ao.mean > 0.3 && ao.mean < 0.98, 'the skin\'s occlusion between 0 and 1 with contact shade and open parts', ao);
  check('B', lit > n * 0.05 && shade > n * 0.05, 'the skin\'s sun visibility both sunlit and shaded (each over 5 % of its vertices)', { lit: (lit / n).toFixed(2), shade: (shade / n).toFixed(2) });
  check('B', th.hi > th.lo && cu.hi > cu.lo, 'the skin\'s thickness and curvature vary', { th, cu });
  for (const [k, mp] of Object.entries(S.maps)) {
    const span = c => { let lo = 255, hi = 0; for (let i = c; i < mp.data.length; i += 4) { lo = Math.min(lo, mp.data[i]); hi = Math.max(hi, mp.data[i]); } return hi - lo; };
    check('B', mp.data.length === mp.w * mp.h * 4 && span(0) > 64 && span(1) > 32 && mp.box.every(Number.isFinite), `the ${k} shade map ${mp.w} x ${mp.h}, its sun and occlusion not flat`, { len: mp.data.length, sun: span(0), ao: span(1) });
  }
}

// the park and the ground made in Node by the load's own jobs (sets/data.js and sets/meadow.js in a context of their own,
// three.js's geometry stood in for, the kit's rng from tools/engine/kit.js)
function meadowInNode() {
  const kit = fs.readFileSync(path.join(root, 'tools', 'engine', 'kit.js'), 'utf8'), rngSrc = kit.match(/function rng\(seed\) \{[\s\S]*?\n  \}/)[0];
  class Geo { constructor() { this.attributes = {}; this.userData = {}; } setAttribute(k, a) { this.attributes[k] = a; } setIndex(i) { this.index = { array: i, count: i.length }; } computeBoundingSphere() {} }
  class Attr { constructor(a, n) { this.array = a; this.itemSize = n; } }
  const THREE = { BufferGeometry: Geo, InstancedBufferGeometry: Geo, Float32BufferAttribute: Attr, BufferAttribute: Attr, InstancedBufferAttribute: Attr, SphereGeometry: Geo };
  const ctx = vm.createContext({ THREE, SETS: {}, PLOOK: {} });
  vm.runInContext(rngSrc + '\nvar K = { rng };', ctx);
  for (const f of ['data.js', 'meadow.js']) vm.runInContext(fs.readFileSync(path.join(here, 'sets', f), 'utf8'), ctx, { filename: 'sets/' + f });
  vm.runInContext('this.out = (() => { const J = MEADOW_JOBS; while (!J[0]()); while (!J[3]()); while (!J[4]()); while (!J[5]()); return { geo: MEADOW.geo, D: PICNIC_DATA }; })();', ctx);
  return ctx.out;
}
const hashOf = arrays => { const h = crypto.createHash('sha256'); for (const a of arrays) h.update(Buffer.from(a.buffer, a.byteOffset, a.byteLength)); return h.digest('hex').slice(0, 16); };
if (want('I')) {
  const { geo: G, D } = meadowInNode(), P = G.park, Gd = G.ground, pi = P.index.array, gi = Gd.index.array, pf = P.userData.few, gf = Gd.userData.few;
  const mm = a => Int32Array.from(a, x => Math.round(x * 1e4)), A = P.attributes;
  const hp = hashOf([mm(A.position.array), A.aN.array, A.aCol.array, A.aLeaf.array, A.aSway.array, Uint32Array.from(pi.slice(0, pf[0]))]);
  const hg = hashOf([mm(Gd.attributes.position.array), mm(Gd.attributes.aShade.array), Uint32Array.from(gi.slice(0, Gd.userData.all))]);
  check('I', hp === FAR1.park && pf[0] + pf[1] === pi.length, `far 1 and 3: the park's vertices and its first layout as they were (${pf[0] / 3} triangles; hash ${hp})`, { want: FAR1.park });
  check('I', hg === FAR1.ground && gf[0] === Gd.userData.all && gf[0] + gf[1] === gi.length, `far 1 and 3: the ground's vertices and its first layout as they were (${Gd.userData.all / 3} triangles, the near rings ${Gd.userData.near / 3}; hash ${hg})`, { want: FAR1.ground });
  // a triangle by its indices turned to start at the smallest (the same triangle and winding wherever it is written)
  const key = (I, t) => { const a = I[3 * t], b = I[3 * t + 1], c = I[3 * t + 2]; return a <= b && a <= c ? `${a},${b},${c}` : b <= c ? `${b},${c},${a}` : `${c},${a},${b}`; };
  const left = (I, n0, s1, n1) => { const m = new Map(); let foreign = 0;
    for (let t = 0; t < n0 / 3; t++) { const k = key(I, t); m.set(k, (m.get(k) || 0) + 1); }
    for (let t = s1 / 3; t < (s1 + n1) / 3; t++) { const k = key(I, t), c = m.get(k); if (c) m.set(k, c - 1); else foreign++; }
    const out = []; for (const [k, c] of m) for (let i = 0; i < c; i++) out.push(k.split(',').map(Number)); return { foreign, out }; };
  const pl = left(pi, pf[0], pf[0], pf[1]), pos = A.position.array, S = [0, 1.2, 0];
  const behind = pl.out.filter(([a, b, c]) => { const p = k => [pos[3 * k], pos[3 * k + 1], pos[3 * k + 2]], [x, y, z] = [p(a), p(b), p(c)];
    const u = [y[0] - x[0], y[1] - x[1], y[2] - x[2]], v = [z[0] - x[0], z[1] - x[1], z[2] - x[2]], n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
    return ((S[0] - x[0]) * n[0] + (S[1] - x[1]) * n[1] + (S[2] - x[2]) * n[2]) / Math.hypot(...n) < -4; }).length;
  check('I', !pl.foreign && pl.out.length === (pf[0] - pf[1]) / 3 && pf[1] < 0.85 * pf[0], `far 2 and 4: the park's second layout ${pf[1] / 3} triangles, each one of the first's (${pl.out.length} left out)`, { foreign: pl.foreign });
  check('I', pl.out.length && behind === pl.out.length, 'every park triangle left out faces away from every eye within 4 m of the seat\'s head (0, 1.2, 0)', { behind, left: pl.out.length });
  const near = Gd.userData.near, gl = left(gi, Gd.userData.all, gf[0], gf[1]), gp = Gd.attributes.position.array;
  const nearSame = Array.from(gi.slice(gf[0], gf[0] + near)).every((v, i) => v === gi[i]);
  const pastFoot = gl.out.filter(tr => tr.every(k => { const x = gp[3 * k], z = gp[3 * k + 2]; return Math.hypot(x, z) > D.lineR(Math.atan2(x, z)) - 1; })).length;
  check('I', !gl.foreign && nearSame && gl.out.length && pastFoot === gl.out.length, `far 2 and 4: the ground's second layout its near rings whole, then ${(gf[1] - near) / 3} of its ${(Gd.userData.all - near) / 3} far triangles; the ${gl.out.length} left out wholly past the tree line's foot (lineR less 1 m)`, { foreign: gl.foreign, nearSame, pastFoot });
}

// ------------------------------------------------------------------------------------------- the page --
if (['C', 'D', 'E', 'F', 'G', 'H', 'J'].some(want)) {
  const { serve } = await import(path.join(root, 'tools', 'lib', 'serve.mjs'));
  const { launch, setTestPage } = await import(path.join(root, 'tools', 'lib', 'browser.mjs'));
  const srv = await serve(root, { port: 0 }), port = srv.port || (srv.address && srv.address().port);
  const b = await launch('soft');
  try {
    const ctx = await b.newContext({ viewport: { width: 640, height: 400 }, serviceWorkers: 'block' });
    await setTestPage(ctx);
    const pg = await ctx.newPage(), errs = [], shaderErr = [];
    pg.on('pageerror', e => errs.push((e.stack || e.message).split('\n').slice(0, 2).join(' | ')));
    pg.on('console', m => { const t = m.text(); if (/shader|WebGLProgram|compile/i.test(t) && m.type() !== 'log') shaderErr.push(t.slice(0, 300)); });
    await pg.goto(`http://127.0.0.1:${port}/index.html?nosw#picnic&t=8`);
    await pg.waitForFunction(() => typeof HOST === 'object' && HOST.curKey === 'picnic' && HOST.cur && HOST.cur.peek('LOAD.done'), null, { timeout: 180000 });
    await pg.waitForTimeout(2000);   // (a few frames drawn at the standing view)
    const peek = src => pg.evaluate(s => JSON.stringify(HOST.cur.peek(s)), src).then(s => (s === undefined ? undefined : JSON.parse(s)));
    if (want('C')) {
      const r = await peek(`(() => { const I = GL.renderer.info, names = (I.programs || []).map(p => p.name);
        return { names, bad: (I.programs || []).filter(p => p.diagnostics && p.diagnostics.runnable === false).map(p => p.name), mats: PLOOK.mats.map(m => m.name), err: PLOOK.err ? String(PLOOK.err) : null, jobs: PLOOK.jobMs }; })()`);
      const want11 = PROGS.map(k => 'picnic.' + k), missing = want11.filter(n => !r.names.includes(n));
      check('C', !missing.length && r.mats.length === 11, 'the eleven programs are in the renderer (each material compiled)', { missing, mats: r.mats.length });
      check('C', !r.bad.length && !shaderErr.length && !r.err, 'no shader error, and scene.bin was had', { bad: r.bad, console: shaderErr.slice(0, 3), err: r.err });
      check('C', !errs.length, 'no error on the page', errs.slice(0, 3));
      const slow = r.jobs.slice().sort((p, q) => q[1] - p[1]).slice(0, 3).map(([j, ms]) => `job ${j} ${ms} ms`).join(', ');
      check('C', r.jobs.length > 20 && r.jobs.every(([, ms]) => ms <= CAP.jobMs), `no call of a load job over ${CAP.jobMs} ms (${r.jobs.length} calls; slowest: ${slow})`);
    }
    if (want('D')) {
      const r = await peek(`(() => { const I = GL.renderer.info.render, progs = (GL.renderer.info.programs || []).filter(p => /^picnic\\./.test(p.name)).length;
        return { tris: I.triangles, calls: I.calls, progs, blended: PLOOK.mats.filter(m => m.transparent).map(m => m.name), t: APP.t }; })()`);
      check('D', r.tris > 50000 && r.tris <= CAP.tris, `triangles at the standing view <= ${CAP.tris}`, r.tris);
      check('D', r.calls <= CAP.calls, `draws <= ${CAP.calls}`, r.calls);
      check('D', r.progs <= CAP.programs, `the picnic's programs <= ${CAP.programs}`, r.progs);
      check('D', !r.blended.length, 'no blended layer at full fade', r.blended);
      // (picnic.far 0 to 4 drawn at this view, one frame each, then back to 1)
      const f = await peek(`(() => {
        const S = { meadow_a: 1, rug_a: 1, person_a: 1 }, out = {}, rng = name => { let x = null; GL.sets.meadow.group.traverse(o => { if (o.isMesh && o.material.name === name) x = [o.visible, o.geometry.drawRange.start, o.geometry.drawRange.count]; }); return x; };
        const at = v => { setLook('far', v); for (const k of SET_ORDER) { PLOOK.last = -1; GL.sets[k].update(S, APP.t, 0); } };
        for (const v of [0, 1, 2, 3, 4]) { at(v); GL.renderer.render(GL.scene, GL.camera); const I = GL.renderer.info.render;
          out[v] = { tris: I.triangles, calls: I.calls, park: rng('picnic.park'), ground: rng('picnic.ground'), sky: rng('picnic.sky')[0], u: PLOOK.U.uSw2.value.z }; }
        at(1);
        const g = MEADOW.geo; return { out, pf: g.park.userData.few, gf: g.ground.userData.few, all: g.ground.userData.all, near: g.ground.userData.near }; })()`);
      const F = f.out, cut = (f.pf[0] - f.pf[1]) / 3 + (f.all - f.gf[1]) / 3, rs = (x, y) => JSON.stringify(x) === JSON.stringify(y);
      check('D', F[1].tris === r.tris && F[3].tris === F[1].tris && F[3].calls === F[1].calls && F[1].u === 1 && F[3].u === 3,
        `picnic.far 1 and 3 draw the same ${F[1].tris} triangles in ${F[1].calls} draws`, { 1: F[1], 3: F[3] });
      check('D', F[2].tris === F[1].tris - cut && F[4].tris === F[2].tris && F[2].calls === F[1].calls && F[4].calls === F[1].calls && F[4].u === 4,
        `far 2 and 4: ${F[2].tris} triangles (${cut} fewer: the layouts I checks), the same draws`, { 2: F[2], 4: F[4], cut });
      check('D', !F[0].park[0] && !F[0].sky && rs(F[0].ground.slice(1), [0, f.near]) && F[0].calls === F[1].calls - 2 && F[0].u === 0,
        `far 0: no park and no sky, the ground's near rings (${F[0].tris} triangles, ${F[0].calls} draws)`, F[0]);
      check('D', [1, 3].every(v => rs(F[v].park, [true, 0, f.pf[0]]) && rs(F[v].ground, [true, 0, f.all])) && [2, 4].every(v => rs(F[v].park, [true, ...f.pf]) && rs(F[v].ground, [true, ...f.gf])),
        'the draw ranges: 1 and 3 the first layouts, 2 and 4 the second', { 1: [F[1].park, F[1].ground], 2: [F[2].park, F[2].ground], pf: f.pf, gf: f.gf });
    }
    if (want('E')) {
      const r = await peek(`(() => {
        const S = { meadow_a: 1, rug_a: 1, person_a: 1 }, val = v => v === null || v === undefined ? null : typeof v === 'number' || typeof v === 'boolean' ? v
          : v.isTexture ? 'tex:' + v.uuid : v.elements ? Array.from(v.elements) : v.toArray ? v.toArray() : String(v);
        const snap = () => { const o = {};
          for (const m of PLOOK.mats) for (const k in m.uniforms) o[m.name + '.' + k] = val(m.uniforms[k].value);
          for (const k of SET_ORDER) GL.sets[k].group.traverse(x => { if (x.isMesh) o['vis.' + k + '.' + (x.name || x.material.name)] = [x.visible, x.geometry.drawRange.start, x.geometry.drawRange.count, x.geometry.instanceCount === undefined ? null : x.geometry.instanceCount, x.renderOrder]; });
          return JSON.stringify(o); };
        const up = t => { for (const k of SET_ORDER) { PLOOK.last = -1; GL.sets[k].update(S, t, 0); } };
        // (at picnic.far 2 and 4, then 1, the default, whose values the rest reads)
        const farSame = {};
        for (const v of [2, 4]) { setLook('far', v); up(8); const x = snap(); up(23.3); up(8); farSame[v] = x === snap() && JSON.parse(x)['picnic.park.uSw2'][2] === v; }
        setLook('far', 1);
        up(8); up(8); const a = snap(); up(8); const a2 = snap(); up(23.3); const mid = snap(); up(8); const b = snap();
        const diff = Object.keys(JSON.parse(a)).filter(k => JSON.stringify(JSON.parse(a)[k]) !== JSON.stringify(JSON.parse(b)[k]));
        // (the park's sway: its weights, Int16 normalised, between 0 and 1; its function in the vertex stage reading no
        // uniform but uTime, and main moving the position by it)
        const pm = PLOOK.mats.find(m => m.name === 'picnic.park'), vs = pm.vertexShader, body = (vs.match(/vec3 parkSway\\([^)]*\\)\\s*\\{([\\s\\S]*?)\\n\\}/) || [])[1] || '';
        const reads = [...new Set(body.match(/\\bu[A-Z]\\w*/g) || [])], sw = MEADOW.geo.park.attributes.aSway, w = sw.array, sc = sw.normalized ? 32767 : 1;
        let lo = Infinity, hi = -Infinity; for (let i = 0; i < w.length; i += 2) { lo = Math.min(lo, w[i] / sc); hi = Math.max(hi, w[i] / sc); }
        return { farSame, same: a === a2 && a === b, moved: mid !== a, timeMoved: JSON.parse(mid)['picnic.park.uTime'] !== JSON.parse(a)['picnic.park.uTime'], diff, n: Object.keys(JSON.parse(a)).length,
          sway: { reads, lo, hi, used: /position \\+ parkSway\\(position, n, aSway\\.x, ph\\)/.test(vs) } };
      })()`);
      check('E', r.same, `two updates at one t give the same uniforms, draw ranges, instance counts, visibility and draw order (${r.n} values; another t between)`, r.diff.slice(0, 6));
      check('E', r.farSame[2] && r.farSame[4], 'and so at picnic.far 2 and 4 (their draw ranges and switch the same at one t)', r.farSame);
      check('E', r.moved && r.timeMoved, 'and another t moves something, the time the park\'s sway reads among it (the test sees the time)');
      check('E', r.sway.lo >= 0 && r.sway.hi <= 1 && r.sway.hi > 0.5 && r.sway.used && r.sway.reads.length === 1 && r.sway.reads[0] === 'uTime', 'the park\'s sway: its weights between 0 and 1, reading no uniform but uTime, the position moved by it', r.sway);
    }
    if (want('F')) {
      const r = await peek(`(() => {
        const inv = new THREE.Matrix4().copy(GL.world.matrixWorld).invert(), M = new THREE.Matrix4(), v = new THREE.Vector3(), out = {};
        for (const h of [1.6, 1.0]) for (const k of SET_ORDER) GL.sets[k].group.traverse(o => {
          if (!o.isMesh || !o.geometry.attributes.position) return;
          const g = o.geometry, P = g.attributes.position, name = k + '.' + (o.name || o.material.name);
          let best = Infinity;
          M.multiplyMatrices(inv, o.matrixWorld);
          if (g.attributes.iP) {   // (the grass: each tuft's root, less its blades' reach and its sway)
            let reach = 0; for (let i = 0; i < P.count; i++) reach = Math.max(reach, Math.hypot(P.getX(i), P.getY(i), P.getZ(i)));
            const I = g.attributes.iP, n = Math.min(I.count, Math.max(g.instanceCount || 0, I.count));
            for (let i = 0; i < n; i++) { v.set(I.getX(i), 0, I.getY(i)).applyMatrix4(M); best = Math.min(best, Math.hypot(v.x, v.y - h, v.z) - reach * I.getW(i) - 0.06); }
          } else { const sway = o.material.name === 'picnic.park' ? 0.25 : 0.06;   // (the park's trees: their sway at most about 22 cm)
            for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).applyMatrix4(M); best = Math.min(best, Math.hypot(v.x, v.y - h, v.z) - sway); } }
          out[name + '@' + h] = Math.round(best * 1000) / 1000;
        });
        return out;
      })()`);
      const low = Object.entries(r).filter(([, d]) => !(d >= CLEAR)), near = Object.entries(r).sort((p, q) => p[1] - q[1]).slice(0, 3);
      check('F', Object.keys(r).length >= 22 && !low.length, `every vertex at least ${CLEAR} m from the seat's head, standing (1.6 m) and seated (1.0 m), with an allowance for sway and breath (6 cm, the park's 25 cm; nearest: ${near.map(([k, d]) => `${k} ${d.toFixed(2)} m`).join(', ')})`, low);
    }
    if (want('G')) {
      const r = await peek(`(() => {
        const S = { meadow_a: 1 }, was = { on: XR.on, mode: XR.mode }, s = GL.sets.meadow, vis = () => { const o = {}; s.group.traverse(x => { if (x.isMesh) o[x.material.name] = x.visible; }); return o; };
        let ar, vr;
        const far = {};
        try { XR.on = true; XR.mode = 'immersive-ar'; PLOOK.last = -1; s.update(S, 8, 0); ar = vis(); XR.mode = 'immersive-vr'; PLOOK.last = -1; s.update(S, 8, 0); vr = vis();
          for (const v of [2, 3, 4]) { setLook('far', v); XR.mode = 'immersive-ar'; PLOOK.last = -1; s.update(S, 8, 0); const a = vis(); XR.mode = 'immersive-vr'; PLOOK.last = -1; s.update(S, 8, 0); far[v] = { ar: a, vr: vis() }; } }
        finally { setLook('far', 1); XR.on = was.on; XR.mode = was.mode; PLOOK.last = -1; s.update(S, 8, 0); }
        return { ar, vr, far };
      })()`);
      const hid = o => Object.entries(o).filter(([, on]) => !on).map(([k]) => k), hidden = hid(r.ar);
      check('G', hidden.length === 1 && hidden[0] === 'picnic.sky', 'AR draws the whole park but the sky (grass, flowers, ground, trees)', r.ar);
      check('G', Object.values(r.vr).every(Boolean), 'VR draws the sky too', r.vr);
      check('G', Object.values(r.far).every(x => hid(x.ar).join() === 'picnic.sky' && !hid(x.vr).length), 'and so at picnic.far 2, 3 and 4', r.far);
    }
    if (want('H')) {
      const r = await peek(`(() => {
        const st = () => JSON.stringify(HOST.cur.collab.state()), s0 = st(), S = { meadow_a: 1 }, g = GL.sets.meadow;
        const grassOn = () => { let on = null; g.group.traverse(x => { if (x.isMesh && x.material.name === 'picnic.grass') on = x.visible; }); return on; };
        setLook('look', 'plain'); setLook('grass', 0); g.update(S, 8, 0);
        const plain = PLOOK.U.uSw.value.toArray().concat([PLOOK.U.uSw2.value.x]), grass = grassOn(), s1 = st(), x1 = Object.assign({}, PLOOK.X);
        setLook('look', 'full'); setLook('grass', 1); g.update(S, 8, 0);
        const full = PLOOK.U.uSw.value.toArray().concat([PLOOK.U.uSw2.value.x]), grass2 = grassOn(), s2 = st();
        // (the draw order: picnic.order 0 the skin first, 1 the cloth and the hair before it; collab.state() the same)
        const P = GL.sets.person, ord = () => { const o = {}; P.group.traverse(x => { if (x.isMesh && /^(skin|hair|cloth)$/.test(x.name)) o[x.name] = x.renderOrder; }); return o; };
        setLook('order', 0); P.update({ person_a: 1 }, 8, 0); const o0 = ord(), s3 = st();
        setLook('order', 1); P.update({ person_a: 1 }, 8, 0); const o1 = ord(), s4 = st();
        return { plain, full, grass, grass2, same: s0 === s1 && s0 === s2, x1, state: s0, o0, o1, sameOrd: s0 === s3 && s0 === s4 };
      })()`);
      check('H', r.plain.every(v => v === 0) && r.full.every(v => v === 1), 'Look plain turns glint, tone, ao, sss and detail off together, full back on', { plain: r.plain, full: r.full });
      check('H', r.grass === false && r.grass2 === true, 'Grass none hides the grass, full shows it again');
      check('H', r.same && !/look|grass|detail|far/.test(r.state), 'collab.state() is the same through it all, with nothing of the look in it', r.state);
      check('H', r.o1.cloth < r.o1.hair && r.o1.hair < r.o1.skin && r.o0.skin < r.o0.hair && r.o0.hair < r.o0.cloth && r.sameOrd && !/order/.test(r.state),
        'picnic.order 1 (the default) draws the cloth and the hair before the skin, 0 the skin first; collab.state() the same', { o0: r.o0, o1: r.o1 });
    }
    if (want('J')) {
      // (at t 8, each value drawn once a view and read back. The seat's head, level, fov 90, facing ahead and turned round:
      // all five values. The seat's head at the six headings between (every 45 degrees): far 1 and 2. Low (0.4 m up at the
      // seat, fov 40) at the tree line's foot where the far ground was trimmed: the sun's gap, its slope's edges, its
      // sector's edges (where lineR changes fastest) and the widest spacing between the near trees: far 0, 1 and 2. Walked
      // (1.6 m up, 7 and 10 m from the seat, looking at the nearest tree's crown from its side): far 1 and 2, a note only)
      const r = await peek(`(() => {
        const S = { meadow_a: 1, rug_a: 1, person_a: 1 }, cam = GL.camera, was = { p: cam.position.clone(), q: cam.quaternion.clone(), fov: cam.fov };
        const R = GL.renderer, gl = R.getContext(), w = gl.drawingBufferWidth, h = gl.drawingBufferHeight, D = PICNIC_DATA, out = { seat: [], more: [], low: [], walk: [] };
        const draw = (far, v) => {
          setLook('far', far);
          for (const k of SET_ORDER) { PLOOK.last = -1; GL.sets[k].update(S, 8, 0); }
          cam.position.copy(GL.world.localToWorld(new THREE.Vector3(v.eye[0], v.eye[1], v.eye[2]))); cam.fov = v.fov; cam.updateProjectionMatrix();
          cam.lookAt(GL.world.localToWorld(new THREE.Vector3(v.at[0], v.at[1], v.at[2]))); cam.updateMatrixWorld(true);
          R.render(GL.scene, cam);
          const a = new Uint8Array(w * h * 4); gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, a); return a;
        };
        const seat = yaw => ({ eye: [0, 1.6, 0], at: [-10 * Math.sin(yaw), 1.6, -10 * Math.cos(yaw)], fov: 90 });
        const differ = (a, b) => { let n = 0; for (let i = 0; i < a.length; i += 4) if (a[i] !== b[i] || a[i + 1] !== b[i + 1] || a[i + 2] !== b[i + 2]) n++; return n; };
        const deg = x => Math.round(x * 573) / 10;
        try {
          for (const yaw of [0, Math.PI]) {
            const v = seat(yaw), p = [0, 1, 2, 3, 4].map(f => draw(f, v)), hist = new Uint32Array(256);
            let nFar = 0, n2 = 0, n4 = 0, sum3 = 0, max3 = 0;
            for (let i = 0; i < w * h; i++) {
              let far = false, m2 = 0, m3 = 0, m4 = 0, s3 = 0;
              for (let c = 0; c < 3; c++) { const j = 4 * i + c, e = Math.abs(p[3][j] - p[1][j]); far = far || p[1][j] !== p[0][j]; m2 = Math.max(m2, Math.abs(p[2][j] - p[1][j])); m3 = Math.max(m3, e); s3 += e; m4 = Math.max(m4, Math.abs(p[4][j] - p[3][j])); }
              if (m2) n2++; if (m4) n4++;
              if (far) { nFar++; sum3 += s3 / 3; hist[m3]++; max3 = Math.max(max3, m3); }
            }
            let k = 0, acc = 0; while (k < 255 && acc + hist[k] < 0.99 * nFar) acc += hist[k++];
            out.seat.push({ yaw: deg(yaw), px: w * h, nFar, n2, n4, mean3: Math.round(1000 * sum3 / Math.max(1, nFar)) / 1000, p99: k, max3 });
          }
          for (let k = 1; k < 8; k++) if (k !== 4) { const v = seat(k * Math.PI / 4); out.more.push({ yaw: k * 45, n2: differ(draw(2, v), draw(1, v)) }); }
          // (the widest spacing between the near trees, as seen from the seat: the middle of the largest step in their azimuths)
          const az = D.TREES.map(t => Math.atan2(t.x, t.z)).sort((a, b) => a - b);
          let wide = 0, mid = 0;
          az.forEach((a, i) => { const b = i + 1 < az.length ? az[i + 1] : az[0] + 2 * Math.PI; if (b - a > wide) { wide = b - a; mid = (a + b) / 2; } });
          const gs = 4 * D.LINE.gapW / 2 / D.LINE.gapR;
          for (const [name, a] of [['gap', D.GAP], ['gap-slope-', D.GAP - gs], ['gap-slope+', D.GAP + gs], ['sector-', D.GAP - D.LINE.sector], ['sector+', D.GAP + D.LINE.sector], ['trees', mid]]) {
            const R0 = D.lineR(a) - 1, v = { eye: [0, 0.4, 0], at: [R0 * Math.sin(a), 0, R0 * Math.cos(a)], fov: 40 }, p = [0, 1, 2].map(f => draw(f, v));
            out.low.push({ name, az: deg(a), px: w * h, nFar: differ(p[0], p[1]), n2: differ(p[2], p[1]) });
          }
          const tr = D.TREES.slice().sort((a, b) => Math.hypot(a.x, a.z) - Math.hypot(b.x, b.z))[0], ta = Math.atan2(tr.x, tr.z) + 1;
          for (const d of [7, 10]) { const v = { eye: [d * Math.sin(ta), 1.6, d * Math.cos(ta)], at: [tr.x, tr.h, tr.z], fov: 60 }; out.walk.push({ d, n2: differ(draw(2, v), draw(1, v)) }); }
        } finally { cam.position.copy(was.p); cam.quaternion.copy(was.q); cam.fov = was.fov; cam.updateProjectionMatrix(); setLook('far', 1); for (const k of SET_ORDER) { PLOOK.last = -1; GL.sets[k].update(S, APP.t, 0); } }
        return out;
      })()`);
      const say = x => `${x.yaw} degrees: ${x.nFar} far pixels`, px = r.seat[0].px, lim = 0.0005 * px;
      check('J', r.seat.every(x => x.nFar > 0.1 * x.px), `the far park in sight from the seat's head (${r.seat.map(say).join(', ')})`, r.seat);
      check('J', r.seat.every(x => x.n2 <= lim), `far 2 draws far 1's picture (${r.seat.map(x => x.n2).join(' and ')} pixels differ, at most 0.05 %)`, r.seat);
      check('J', r.seat.every(x => x.mean3 <= 1 && x.p99 <= 16), `far 3 within a mean of 1 and a 99th percentile of 16 levels of far 1 over the far's pixels (${r.seat.map(x => `mean ${x.mean3}, 99th ${x.p99}, most ${x.max3}`).join('; ')})`, r.seat);
      check('J', r.seat.every(x => x.n4 <= lim), `far 4 draws far 3's picture (${r.seat.map(x => x.n4).join(' and ')} pixels differ)`, r.seat);
      check('J', r.more.every(x => x.n2 <= lim), `and far 2 far 1's at the seat's six headings between (${r.more.map(x => `${x.yaw}: ${x.n2}`).join(', ')} pixels differ)`, r.more);
      check('J', r.low.every(x => x.nFar > 0.02 * x.px && x.n2 <= lim), `and low at the tree line's foot, where the far ground was trimmed (0.4 m up: ${r.low.map(x => `${x.name} ${x.az} degrees, ${x.n2} of ${x.nFar} far pixels differ`).join('; ')})`, r.low);
      console.log(`note J: far 2 and 4 are for the seat and the room: walked out, looking at the nearest tree's crown from its side, ${r.walk.map(x => `${x.d} m from the seat ${x.n2}`).join(', ')} pixels differ from far 1 (its far side open)`);
    }
    await ctx.close();
  } finally {
    await b.close();
    if (srv.close) srv.close();
  }
}
if (noPage) console.log('(the page\'s checks, C to H, left out: --no-browser)');
console.log(fails ? `${oks} of ${oks + fails} checks passed, ${fails} FAILED` : `${oks} of ${oks} checks passed`);
process.exit(fails ? 1 : 0);
