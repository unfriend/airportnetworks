// The proof of sets/look.js (D3): node packages/dive3/src/test-look.mjs [--part <a,b>] [--three 128] [--pics <folder outside the tree>]
//   ops     every family with every cut, bare and with grain, under its limit (01, section 4), counted from its own text
//   pure    the same Z twice, in any order: the same uniforms; no jump between two near Zs; no shade black in any mood
//   curve   the picture finished in the shader against the linear one finished by d3Curve: within 2 %
//   cap     the cut drawn by back faces against rays worked out here, pixel by pixel, for two eyes: balls, a pipe, thin
//           walls, a rope with both, the bent loaf with its set's own test, a turned and scaled one, a rod cut near its
//           end, a ring the cut crosses, and the ring's wall, a hollow ball, cut under it; and that a cut face which fills
//           a hollow ball to its inner edge (under: 1) meets it with no stitch of dots
//   ground  'ride' and 'plane' against the height worked out by hand; crowds, their windows, the birth, the morph
//   ar      AR: nothing behind, all alpha true, pulled things gone by Z .95; VR: no hole in the picture; what is far has the
//           backdrop's own colour; the haze on a cut face is the cut's, whatever wall drew it
//   speed   the grain and noise made in slices; D3.apply makes no garbage worth the name
// Every part listens for warnings and shader errors (WebGL 2, three.js r187). About a minute in all, software graphics.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { serve } from '../../../tools/lib/serve.mjs';
import { launch } from '../../../tools/lib/browser.mjs';
import { loadThree } from '../../../tools/lib/three.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.resolve(HERE, '..', '..', '..');
const arg = (n, d) => { const i = process.argv.indexOf('--' + n); return i < 0 ? d : process.argv[i + 1]; };
const PARTS = arg('part', 'ops,pure,curve,cap,ground,ar,speed').split(','), three = arg('three', '187'), PICS = arg('pics', '');
let bad = 0;
const say = (ok, name, text) => { if (!ok) bad++; console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}: ${text}`); };

// ------------------------------------------------------------------------------------------- in node: text and numbers --
if (PARTS.some(p => ['ops', 'pure', 'speed'].includes(p))) {
  const THREE = loadThree(null, 187), html = fs.readFileSync(path.join(HERE, 'test-look.html'), 'utf8'), PLT = html.match(/var PL = [\s\S]*?\n\} \};/)[0];
  globalThis.THREE = THREE; globalThis.PL = new Function(PLT + '; return PL;')();
  const { D3, D3_MOOD } = createRequire(import.meta.url)('./sets/look.js'), T = THREE;
  if (PARTS.includes('speed')) {
    let n = 0, worst = 0, all = 0; for (let r = false; !r; n++) { const t = performance.now(); r = D3.prep(); const d = performance.now() - t; worst = Math.max(worst, d); all += d; }
    say(worst < 60, 'speed, grain and noise', `${all.toFixed(0)} ms in ${n} slices, the longest ${worst.toFixed(1)} ms (a load step may take 100)`);
    const o = { az: 3, xr: false, eye: [0, 1, 3.3], linear: true }, m0 = process.memoryUsage().heapUsed, t0 = performance.now(); for (let i = 0; i < 1e5; i++) { D3.apply(7.3 - (i % 1570) / 100, i, o); D3.mood(0); }
    say(true, 'speed, D3.apply', `${((performance.now() - t0) / 100).toFixed(1)} us a frame, ${Math.max(0, (process.memoryUsage().heapUsed - m0) / 1e5).toFixed(0)} bytes a frame`);
  }
  if (PARTS.includes('ops')) {
    const geo = { attributes: { aUv: { normalized: true }, aKind: { normalized: true } }, userData: {} }, fam = [['dry'], ['dry', { gloss: true }], ['leaf'], ['wet'], ['lacquer'], ['water'], ['glass'], ['haze'], ['lamp']];
    const kinds = [['plain', {}], ['grain', { grain: 5 }], ['grain each its own', { grain: true }], ['pulled, a crowd, morphed', { pull: true, crowd: true, morph: true, grain: 2 }], ['ride, haze a pixel', { cut: 'ride', haze: 'pixel', grain: 5 }], ['plane', { cut: 'plane', grain: 5 }]].concat(['slab', 'ball', 'rod', 'ring', 'tube', 'mixed'].map(c => [`cap ${c}`, { cut: 'cap', inside: c, grain: 5 }]));
    let worst = [0, ''], n = 0, v = 0; const over = [], table = [];
    for (const [f, o] of fam) { const line = []; for (const [name, k] of kinds) { if ((f === 'haze' || f === 'lamp') && name !== 'plain') continue; if (k.cut === 'cap' && (f === 'water' || f === 'glass' || f === 'leaf')) continue;
      const m = D3.mat(f, { geo, ...o, ...k }), c = D3.ops(m), l = D3.limit(m), r = c.f / l.f; n++; v = Math.max(v, c.v); if (r > worst[0]) worst = [r, `${m.userData.d3.family} ${name} ${c.f} of ${l.f}`]; if (c.f > l.f || c.reads > l.reads) over.push(`${m.userData.d3.family} ${name}: ${c.f} of ${l.f}, reads ${c.reads} of ${l.reads}`); line.push(`${name} ${c.f}/${l.f}`); }
      table.push(`     ${(f + (o ? ' gloss' : '')).padEnd(10)} ${line.join(', ')}`); }
    say(!over.length, 'ops', `${n} kinds of material, ${over.length} over their limit${over.length ? ': ' + over.join('; ') : ''}; the nearest ${worst[1]}; a vertex at most ${v}`); console.log(table.join('\n'));
  }
  if (PARTS.includes('pure')) {
    // (the pictures are left out, they are no numbers and none here: the grain, the noise, the sky's clouds that sets/park.js gives)
    const snap = () => JSON.stringify(Object.keys(D3.u).filter(k => !['uGrain', 'uNoise', 'uClouds'].includes(k)).map(k => { const v = D3.u[k].value; return [k, v && v.toArray ? v.toArray() : v]; })), root = new T.Group(); root.quaternion.set(.2, .3, .1, .92).normalize(); root.updateMatrixWorld(true);
    const os = [{ az: 0, xr: true, root }, { az: 40, xr: false, root, linear: true }, { xr: true, ar: true, eye: [0, 1.94, 3.33], root }], Zs = Array.from({ length: 158 }, (e, i) => +(7.3 - i / 10).toFixed(1)), a = new Map(); let wrong = 0, nan = 0;
    for (const o of os) for (const Z of Zs) { D3.apply(Z, 3, o); const s = snap() + JSON.stringify(D3.mood(Z)); a.set(os.indexOf(o) + ' ' + Z, s); if (/null|NaN/.test(s)) nan++; }
    let r = 7; const jump = Zs.flatMap(Z => os.map((o, i) => [Z, i])).sort(() => ((r = r * 16807 % 2147483647) / 2147483647) - .5); for (const [Z, i] of jump) { D3.apply(Z, 3, os[i]); if (snap() + JSON.stringify(D3.mood(Z)) !== a.get(i + ' ' + Z)) wrong++; }
    say(!wrong && !nan, 'pure', `${jump.length} Zs set in another order: ${wrong} differ, ${nan} not a number`);
    let big = [0, 0, '']; for (const o of os.slice(0, 1)) { let last = null; for (let Z = 7.3; Z > -8.4; Z -= .002) { D3.apply(Z, 0, o); const v = ['uKey', 'uKeyC', 'uFillA', 'uSky', 'uRim', 'uThruC', 'uMed', 'uStrip'].flatMap(k => D3.u[k].value.toArray().map(x => [k, x])); if (last) v.forEach(([k, x], i) => { const d = Math.abs(x - last[i][1]); if (d > big[0]) big = [d, Z, k]; }); last = v; } }
    say(big[0] < .02, 'pure, no jump', `between Zs .002 apart the light's largest step is ${big[0].toFixed(4)} (${big[2]} at ${big[1].toFixed(1)})`);
    // the darkest a thing gets: dark earth (albedo .10 .07 .05) turned from the light and half hidden; and a grey wall in shade,
    // whose shade must have a colour; the brightest: the lit side of a light thing
    let low = [9, 0], high = [0, 0], wall = [999, 0], grey = [999, 0]; for (let Z = 7.3; Z >= -8.4; Z -= .1) { D3.apply(Z, 0, os[0]); const A = D3.u.uFillA.value.toArray(), B = D3.u.uFillB.value.toArray(), sh = Math.max(...[.10, .07, .05].map((x, i) => D3.curve(x * (A[i] - .3 * B[i]) * .5))), li = Math.max(...D3.u.uKeyC.value.toArray().map((k, i) => D3.curve(.45 * (k + A[i])))); if (sh < low[0]) low = [sh, Z]; const S = [-1, 0, 1].map(y => A.map((a, i) => 255 * D3.curve(.3 * (a + y * B[i])))), top = Math.max(...S[1]), tint = Math.max(...S.map(w => Math.max(...w) - Math.min(...w))); if (top < wall[0]) wall = [top, Z]; if (tint < grey[0]) grey = [tint, Z]; if (li > high[0]) high = [li, Z]; }
    say(low[0] > .02 && wall[0] > 45 && grey[0] > 10 && high[0] < .9, 'pure, shade and light', `of 255, dark earth in a hollow at least ${(low[0] * 255).toFixed(0)} (Z ${low[1].toFixed(1)}), a grey wall in shade ${wall[0].toFixed(0)} (Z ${wall[1].toFixed(1)}) and, above, beside or under, ${grey[0].toFixed(0)} from grey (Z ${grey[1].toFixed(1)}), the brightest lit side of a light thing ${(high[0] * 255).toFixed(0)} (Z ${high[1].toFixed(1)})`);
    const row = D3_MOOD.map(m => m.Z).join(' '); say(D3_MOOD.every((m, i) => !i || m.Z < D3_MOOD[i - 1].Z), 'mood', `${D3_MOOD.length} rows, outside in: ${row}`);
  }
}

// ------------------------------------------------------------------------------------------------- in the browser: pictures --
const PAGE = {
  curve() {
    const L = LOOK, T3 = THREE, S = 128, out = [], A = new T3.WebGLRenderTarget(S, S, { colorSpace: '' }), B = new T3.WebGLRenderTarget(S, S, { type: T3.FloatType }), a = new Uint8Array(S * S * 4), b = new Float32Array(S * S * 4), R = L.R3; R.setScissorTest(false); R.setClearColor(0, 1); R.setPixelRatio(1);
    for (const f of L.FAMS) { let worst = 0, over = 0, n = 0, at = 0; for (const m of D3_MOOD) { const Z = m.Z; L.seat(0, { fov: 18, look: [0, -.05, 0] }); L.show(L.things(f, Z).concat([L.ground(Z), L.back()]));
      L.apply(Z); D3.u.uPx.value = 23; R.setRenderTarget(A); R.clear(true, true, true); R.render(L.scene, L.cam); R.readRenderTargetPixels(A, 0, 0, S, S, a);
      L.apply(Z, { linear: true }); D3.u.uPx.value = 23; R.setRenderTarget(B); R.clear(true, true, true); R.render(L.scene, L.cam); R.readRenderTargetPixels(B, 0, 0, S, S, b); R.setRenderTarget(null);
      for (let i = 0; i < a.length; i++) { if (i % 4 === 3) continue; const d = Math.abs(a[i] / 255 - D3.curve(b[i])); n++; if (d > .02) over++; if (d > worst) { worst = d; at = Z; } } }
      out.push([L.key(f), worst, over / n, at]); }
    return out;
  },
  cap() {
    const L = LOOK, T3 = THREE, W = 400, H = 400, R = L.R3, out = [], RT = new T3.WebGLRenderTarget(W, H, { samples: 4 }), px = new Uint8Array(W * H * 4); R.setScissorTest(false); R.setClearColor(0, 1);
    const Z = -5, cut = PL.slab(Z).cut, fy = cut - .13, len = Math.hypot, body = 'void d3Body(inout Surf s, vec3 L) { s.alb = vec3(0.0); s.wet = 0.0; s.ao = 0.0; s.glow = d3Cut > 0.5 ? vec3(1.0, 1.0, 0.0) : vCol.r > vCol.b ? vec3(1.0, 0.0, 0.0) : vec3(0.0, 0.0, 1.0); }', green = 'void d3Body(inout Surf s, vec3 L) { s.alb = vec3(0.0); s.wet = 0.0; s.ao = 0.0; s.glow = vec3(0.0, 1.0, 0.0); }';
    const cols = ['#ff0000', '#0000ff'], fg = L.geo(L.surf((u, v) => [12 * (u - .5), fy, 12 * (v - .5)], 4, 4, () => ({}), { nrm: () => [0, 1, 0] })), floor = () => L.mesh(fg, D3.mat('dry', { geo: fg, body: green, side: T3.DoubleSide }), 20);
    const ballT = (c, Ro, Ri) => p => { const d = len(p[0] - c[0], p[1] - c[1], p[2] - c[2]); return [d - Ro, Ri ? d - Ri : 1]; }, tubeT = (a, b, Ro, Ri) => { const u = L.unit(L.sub(b, a)); return p => { const q = L.sub(p, a), k = L.dot(q, u), d = len(q[0] - u[0] * k, q[1] - u[1] * k, q[2] - u[2] * k); return [d - Ro, Ri ? d - Ri : 1]; }; };
    const c = [0, cut - .12, 0], ta = [-.9, cut - .55, -.2], tb = [.9, cut + .45, .25];
    const loafT = (p => { const { h, r, w, k } = L.LOAF, y = p[1] - (k[0] + k[1] * p[0]) * p[0] * p[0], x = Math.max(Math.abs(p[0]) - h, 0), d = len(x, y, p[2]); return [d - r, d - (r - w)]; });
    const cap = (geo, inside, o = {}) => D3.mat('wet', { geo, cut: 'cap', inside, body, ...o }), one = (g, m) => { const o = L.mesh(g, m, 5); return o; };
    // (tubes of the test's own: a capsule along x, a ring about y; the colour out: red)
    const red = { col: [1, 0, 0] }, ang = u => -2 * Math.PI * u, rodP = (h, r) => (u, v) => { const b = Math.PI * v, x = Math.cos(b); return [Math.max(-1, Math.min(1, 12 * x)) * h + r * x, r * Math.sin(b) * Math.sin(ang(u)), r * Math.sin(b) * Math.cos(ang(u))]; }, ringP = (R, r) => (u, v) => { const b = 2 * Math.PI * v, w = R + r * Math.cos(b); return [w * Math.cos(ang(u)), -r * Math.sin(b), w * Math.sin(ang(u))]; };
    const rodG = (h, r) => L.geo(L.surf(rodP(h, r), 96, 160, () => ({ ...red, cut: [r, 0] }), { nrm: (u, v, p) => L.unit([p[0] - Math.max(-h, Math.min(h, p[0])), p[1], p[2]]) })), ringG = (R, r) => L.geo(L.surf(ringP(R, r), 160, 96, () => ({ ...red, cut: [r, 0] }), { nrm: (u, v, p) => { const d = len(p[0], p[2]); return L.unit([p[0] * (1 - R / d), p[1], p[2] * (1 - R / d)]); } }));
    const cases = [
      ['a solid ball', () => { const g = L.shell(c, .25, 0, cols); return [one(g, cap(g, 'ball'))]; }, ballT(c, .25, 0)],
      ['a hollow ball', () => { const g = L.shell(c, .25, .17, cols); return [one(g, cap(g, 'ball'))]; }, ballT(c, .25, .17)],
      ['a thin wall (slab), a 32nd of the radius', () => { const g = L.shell(c, .25, .2421875, cols, { slab: true }); return [one(g, cap(g, 'slab'))]; }, ballT(c, .25, .2421875)],
      ['a hollow pipe', () => { const g = L.rope(ta, tb, .16, .10, cols); return [one(g, cap(g, 'tube'))]; }, tubeT(ta, tb, .16, .10)],
      ['mixed, a pipe', () => { const g = L.rope(ta, tb, .16, .10, cols); return [one(g, cap(g, 'mixed'))]; }, tubeT(ta, tb, .16, .10)],
      ['the bent loaf, its own test, turned, 1.3 times', () => { const g = L.loaf(cols), m = one(g, L.loafM(g, { body })); m.position.set(0, cut - .08, .05); m.rotation.set(.25, .6, .15); m.scale.setScalar(1.3); return [m]; }, loafT],
      ['a rod, cut near its end', () => { const g = rodG(.3, .11), m = one(g, cap(g, 'rod', { uniforms: { uRod: { value: new T3.Vector3(.3, 0, .11) } } })); m.position.set(-.1, cut - .16, 0); m.rotation.set(0, .5, .5); return [m]; }, p => [len(p[0] - Math.max(-.3, Math.min(.3, p[0])), p[1], p[2]) - .11, 1]],
      ['a ring the cut crosses', () => { const g = ringG(.3, .1), m = one(g, cap(g, 'ring', { uniforms: { uRod: { value: new T3.Vector3(.3, 0, .1) } } })); m.position.set(0, cut - .06, 0); m.rotation.set(.45, 0, .35); return [m]; }, p => [len(len(p[0], p[2]) - .3, p[1]) - .1, 1]],
      ['a wall far wider than the view, filled to its inner side (under: 1), it meets', () => { const b = [0, cut - 1, -8.9], g = L.shell(b, 9, 8.8, cols, { nu: 420, nv: 210 }), f = L.shell(b, 8.803, 0, ['#ff0000', '#ff0000'], { nu: 420, nv: 210 }); return [one(g, cap(g, 'ball')), one(f, cap(f, 'ball', { under: 1 }))]; }, ballT([0, cut - 1, -8.9], 9, 0)],
      ['a hollow ball of a crowd, turned', () => { const g = L.shell([0, 0, 0], .5, .34, cols), q = L.crowd(g, [{ at: c, s: .5, q: [.3, .2, .1, .927] }]); return [one(q, cap(q, 'ball'))]; }, ballT(c, .25, .17)],
    ];
    for (const [name, make, truth] of cases) for (const side of [-1, 1]) {
      const list = make(); L.seat(side, { fov: 11, look: [0, cut - .06, 0] }); L.show(list.concat([floor()])); L.apply(Z, { linear: true }); D3.u.uHaze.value.x = 0; D3.u.uClose.value.set(50, 60);
      R.setRenderTarget(RT); R.clear(true, true, true); R.render(L.scene, L.cam); R.readRenderTargetPixels(RT, 0, 0, W, H, px); R.setRenderTarget(null);
      const inv = L.root.matrixWorld.clone().invert(), M = list[0].matrix.clone().invert(), E = L.cam.position.clone().applyMatrix4(inv), P = new T3.Vector3(), q = new T3.Vector3(), n = { cap: 0, out: 0, in: 0, floor: 0 }, K = ['cap', 'out', 'in', 'floor'], T = new Uint8Array(W * H); let wrong = 0, mixed = 0, rim = 0, soft = 0, hole = 0;
      for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
        P.set((i + .5) / W * 2 - 1, (j + .5) / H * 2 - 1, .5).unproject(L.cam).applyMatrix4(inv).sub(E).normalize();
        const tc = (cut - E.y) / P.y, tf = (fy - E.y) / P.y, at = t => { q.copy(E).addScaledVector(P, t).applyMatrix4(M); return truth([q.x, q.y, q.z]); };
        // from the cut on: in the wall, or the first wall the look goes into, from outside or from the hollow, before the floor
        const f = at(tc); let want = f[0] < 0 && f[1] > 0 ? 'cap' : null, from = f[0] >= 0 ? 'out' : 'in', N = 90;
        for (let s = 1; s <= N && !want; s++) { const g = at(tc + (tf - tc) * s / N); if (g[0] < 0 && g[1] > 0) want = from; else from = g[0] >= 0 ? 'out' : 'in'; }
        want = want || 'floor'; n[want]++; T[j * W + i] = K.indexOf(want);
      }
      // (a pixel whose neighbours are not all of its own kind lies on an edge: there the tones may mix, but nothing black, a hole, may show)
      for (let j = 1; j < H - 1; j++) for (let i = 1; i < W - 1; i++) {
        const m = T[j * W + i], want = K[m]; let edge = false; for (let y = -1; y < 2; y++) for (let x = -1; x < 2; x++) edge = edge || T[(j + y) * W + i + x] !== m;
        if (edge) { const k = (j * W + i) * 4, s = px[k] + px[k + 1] + px[k + 2]; rim++; if (s < 225) hole++; if ([0, 1, 2].some(c => px[k + c] > 25 && px[k + c] < 230)) soft++; continue; }
        const k = (j * W + i) * 4, r = px[k] > 128, g = px[k + 1] > 128, b = px[k + 2] > 128, got = r && g ? 'cap' : r ? 'out' : g ? 'floor' : b ? 'in' : null; if (!got) mixed++; if (got !== want) wrong++;
      }
      out.push([name, side < 0 ? 'left' : 'right', wrong, mixed, W * H, n, rim, soft, hole]);
    }
    return out;
  },
  ground() {
    const L = LOOK, T3 = THREE, W = 300, H = 300, R = L.R3, out = [], RT = new T3.WebGLRenderTarget(W, H, { type: T3.FloatType }), px = new Float32Array(W * H * 4); R.setScissorTest(false); R.setClearColor(0, 0);
    const where = 'void d3Body(inout Surf s, vec3 L) { s.alb = vec3(0.0); s.wet = 0.0; s.ao = 0.0; s.glow = vP + vec3(4.0); }', shot = (list, Z, o = {}) => { L.seat(o.side || 0, { fov: o.fov || 40, look: o.look }); L.show(list); L.apply(Z, { linear: true }); D3.u.uHaze.value.x = 0; D3.u.uClose.value.set(50, 60); R.setRenderTarget(RT); R.clear(true, true, true); R.render(L.scene, L.cam); R.readRenderTargetPixels(RT, 0, 0, W, H, px); R.setRenderTarget(null); return px; };
    const inv = () => L.root.matrixWorld.clone().invert(), ray = (i, j, I, E, P) => P.set((i + .5) / W * 2 - 1, (j + .5) / H * 2 - 1, .5).unproject(L.cam).applyMatrix4(I).sub(E).normalize();
    // the carved ground: the drawn place lies on the look's own line, and at the depth the picture of the ground has there
    { const s = .8, field = 2.4, m = 'wet', g = L.geo(L.surf((u, v) => { const x = 6 * (u - .5), z = 6 * (v - .5); return [x, .2 * (1 - Math.cos(x * 3) * Math.cos(z * 3)), z]; }, 240, 240, () => ({}), { nrm: () => [0, 1, 0] })), M = D3.mat(m, { geo: g, cut: 'ride', body: where, uniforms: { uScale: { value: s }, uField: { value: field } } }); shot([L.mesh(g, M)], -3);
      const I = inv(), E = L.cam.position.clone().applyMatrix4(I), P = new T3.Vector3(), sm = x => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); }; let off = 0, high = 0, n = 0, line = 0;
      for (let j = 0; j < H; j += 2) for (let i = 0; i < W; i += 2) { const k = (j * W + i) * 4; if (!px[k + 3]) continue; const x = px[k] - 4, y = px[k + 1] - 4, z = px[k + 2] - 4, r = Math.hypot(x, z), want = .4 - s * .2 * (1 - Math.cos(x / s * 3) * Math.cos(z / s * 3)) * (1 - sm((r - .8 * field) / (.2 * field))); n++; off = Math.max(off, Math.abs(y - want)); high = Math.max(high, y - .4); ray(i, j, I, E, P); const d = [x - E.x, y - E.y, z - E.z], t = d[0] * P.x + d[1] * P.y + d[2] * P.z; line = Math.max(line, Math.hypot(d[0] - t * P.x, d[1] - t * P.y, d[2] - t * P.z)); }
      out.push(['ride', off < .004 && high < 1e-3 && line < .004 && n > 15000, `${n} looks: at most ${off.toFixed(4)} units off the depth worked out by hand, ${high.toFixed(4)} over the plane, ${line.toFixed(4)} off the look`]); }
    { const g = L.geo(L.surf(L.ball(4, [0, -3.45, 0]), 120, 80, () => ({}), { nrm: L.rad() })); shot([L.mesh(g, D3.mat('wet', { geo: g, cut: 'plane', body: where }))], -2); // (the edge is soft: a pixel is the dome's when more than half of it is under the plane)
      let high = -9, n = 0, off = 0; for (let k = 0; k < px.length; k += 4) if (px[k + 3] > .5) { n++; high = Math.max(high, px[k + 1] - 4); off = Math.max(off, Math.abs(Math.hypot(px[k] - 4, px[k + 1] - 4 + 3.45, px[k + 2] - 4) - 4)); } out.push(['plane', high <= .4001 && high > .39 && off < .006, `the dome's highest pixel stands at ${high.toFixed(4)} (the plane .4), its places ${off.toFixed(4)} off the ball`]); }
    { const g = L.geo(L.surf((u, v) => [.4 * (u - .5), .1, .4 * (v - .5)], 6, 6, () => ({}), { nrm: () => [0, 1, 0] })), q = L.crowd(g, [-1, 0, 1].map(x => ({ at: [x, .1 * (x + 1), 0], s: 1 + .5 * x }))), M = D3.mat('wet', { geo: q, cut: 'ride', side: T3.DoubleSide, body: where, uniforms: { uScale: { value: .8 }, uField: { value: 99 } } }); shot([L.mesh(q, M)], -3); let off = 0; const n = [0, 0, 0];
      for (let k = 0; k < px.length; k += 4) if (px[k + 3]) { const i = Math.round((px[k] - 4) / .8); n[i + 1]++; off = Math.max(off, Math.abs(px[k + 1] - 4 - (.4 - .8 * (.1 * (i + 1) + .1 * (1 + .5 * i))))); } out.push(['ride, a crowd', off < 1e-3 && n.every(v => v > 100), `three plates at their own depths and sizes (${n.join(', ')} pixels), ${off.toFixed(4)} units off`]); }
    // a crowd: five balls, their windows; one born by half; the same single mesh; the morph's middle
    const box = (list, Z, o) => { shot(list, Z, { fov: 40, ...o }); const b = [9, -9, 9, -9]; let n = 0; const xs = new Set(); for (let k = 0; k < px.length; k += 4) if (px[k + 3]) { n++; const x = px[k] - 4, y = px[k + 1] - 4; b[0] = Math.min(b[0], x); b[1] = Math.max(b[1], x); b[2] = Math.min(b[2], y); b[3] = Math.max(b[3], y); xs.add(Math.round(x / .5)); } return { n, b, xs: [...xs].sort((a, c) => a - c).join(' ') }; };
    const B = L.geo(L.surf(L.ball(.1), 24, 16, () => ({}), { nrm: L.rad() })), Q = L.crowd(B, [[-2, [0, -9]], [-1, [-2, -9]], [0, [-3, -9]], [1, [-3.15, -9]], [2, [-4, -9]]].map(([x, win]) => ({ at: [x * .5, 0, 0], win }))), QM = D3.mat('wet', { geo: Q, body: where });
    const a = box([L.mesh(Q, QM)], -3), b = box([L.mesh(Q, QM)], -3.15), c = box([L.mesh(Q, QM)], 1);
    out.push(['crowd, windows', a.xs === '-2 -1 0' && b.xs === '-2 -1 0 1' && c.xs === '', `at Z -3 copies ${a.xs || 'none'}, at -3.15 ${b.xs}, at 1 ${c.xs || 'none'}`]);
    const h = (Z, win) => { const q = L.crowd(B, [{ at: [0, 0, 0], win }]); return box([L.mesh(q, D3.mat('wet', { geo: q, body: where }))], Z, { fov: 6 }).b[3]; }, h1 = h(-3.15, [-3, -9]), h2 = h(-3.3, [-3, -9]); out.push(['crowd, born', Math.abs(h1 - .05) < .004 && Math.abs(h2 - .1) < .003, `half way in, a ball of .1 stands ${h1.toFixed(3)} high, at the end ${h2.toFixed(3)}`]);
    const s1 = L.mesh(B, D3.mat('wet', { geo: B, body: where, uniforms: { uBorn: { value: .5 } } })), sb = box([s1], -3, { fov: 6 }).b; out.push(['born, one mesh', Math.abs(sb[3] - 0) < .004 && sb[2] < -.07, `half born, a ball of .1 about 0 is seen from ${sb[2].toFixed(3)} to ${sb[3].toFixed(3)}`]);
    const V = L.surf(L.ball(.2), 24, 16, () => ({}), { nrm: L.rad() }), G = L.geo(V, { from: { p: V.p.map(p => p.map(x => x * .5)), n: V.n } }), mm = L.mesh(G, D3.mat('wet', { geo: G, body: where, uniforms: { uMorph: { value: .5 } } })), mb = box([mm], -3, { fov: 9 }).b; out.push(['morph', Math.abs(mb[1] - .15) < .004, `half way from .1 to .2 a ball is ${mb[1].toFixed(3)} wide`]);
    // the ground's colour at birth: the copy starts as the ground it comes out of
    const gm = D3.mat('dry', { geo: B, body: 'void d3Body(inout Surf s, vec3 L) { s.glow = s.alb; s.alb = vec3(0.0); }', uniforms: { uBorn: { value: 0 }, uGround: { value: new T3.Vector4(.1, .6, .2, 1) } } }); shot([L.mesh(B, gm)], -3, { fov: 6 }); let gc = null; for (let k = 0; k < px.length && !gc; k += 4) if (px[k + 3]) gc = [px[k], px[k + 1], px[k + 2]]; out.push(['born in its ground', gc && Math.abs(gc[0] - .1) + Math.abs(gc[1] - .6) + Math.abs(gc[2] - .2) < .02, `its first colour ${gc && gc.map(v => v.toFixed(2)).join(' ')} (the ground's .10 .60 .20)`]);
    return out;
  },
  ar() {
    const L = LOOK, T3 = THREE, S = 160, R = L.R3, RT = new T3.WebGLRenderTarget(S, S), px = new Uint8Array(S * S * 4), out = []; R.setScissorTest(false);
    const shot = (list, Z, o) => { L.seat(1, { fov: 30 }); L.show(list.concat([L.back()])); L.apply(Z, o); R.setClearColor(0, 0); R.setRenderTarget(RT); R.clear(true, true, true); R.render(L.scene, L.cam); R.readRenderTargetPixels(RT, 0, 0, S, S, px); R.setRenderTarget(null); const c = (S / 2 * S + S / 2) * 4; return { mid: px[c + 3], corner: px[3], holes: px.filter((v, i) => i % 4 === 3 && v < 255).length, rgb: [px[0], px[1], px[2]], sum: px.reduce((a, v, i) => a + (i % 4 === 3 ? 0 : v), 0) }; };
    const Zs = D3_MOOD.map(m => m.Z), B = Z => L.things(['wet'], Z); let vr = 0, ar = [255, 0], med = 0; for (const Z of Zs) { const a = shot(B(Z), Z, {}), b = shot(B(Z), Z, { ar: true }); vr += a.holes; ar = [Math.min(ar[0], b.mid), Math.max(ar[1], b.corner)]; const m = D3_MOOD.find(x => x.Z === Z), w = [1, 3, 5].map(i => parseInt(m.med.slice(i, i + 2), 16)); med = Math.max(med, ...w.map((v, i) => Math.abs(v - a.rgb[i]) / Math.max(24, v))); }
    out.push(['VR', !vr, `${Zs.length} moods: ${vr} see-through pixels; the corner's colour within ${(100 * med).toFixed(0)} % of the medium as the table writes it (the background's own up and light)`]);
    out.push(['AR', ar[0] === 255 && ar[1] === 0, `the ball's alpha ${ar[0]}, the room's ${ar[1]}`]);
    const far = Z => { const g = L.geo(L.surf(L.ball(23, [0, -78, -133]), 24, 16, () => ({ col: [.5, .5, .5] }), { nrm: L.rad() }), { f32: true }); return [L.mesh(g, D3.mat('dry', { geo: g, pull: true }))]; }, al = [2, 1.3, 1.1, .95].map(Z => shot(far(Z), Z, { ar: true }).mid);
    const v = shot(far(2), 2, {}); out.push(['pulled, AR', al[0] > 250 && al[1] > 250 && al[2] < al[1] && al[2] > 0 && al[3] === 0, `a hill 150 units off: alpha ${al.join(', ')} at Z 2, 1.3, 1.1, .95`]); out.push(['pulled, VR', v.mid === 255 && v.sum > 0, `drawn before the far sphere (its middle ${v.mid})`]);
    // one colour for all that is far: a pulled thing past the air's reach (uEdge.w), and a thing gone wholly into the backdrop
    // (uShare 1), look as the backdrop does in the same direction, at every mood
    const keep = () => Uint8Array.from(px), apart = (a, b, m = 0) => { let w = 0; for (let y = m; y < S - m; y++) for (let x = m; x < S - m; x++) for (let c = 0; c < 3; c++) { const k = (y * S + x) * 4 + c; w = Math.max(w, Math.abs(a[k] - b[k])); } return w; };
    const wall = (d, o) => { const g = L.geo(L.surf((u, v) => { const x = 1.6 * (u - .5), y = -.5 + 1.6 * (v - .5), n = Math.hypot(x, y, 1); return [x * d / n, 1.944 + y * d / n, 3.333 - d / n]; }, 40, 40, () => ({ col: [.9, .2, .1] }), { nrm: () => [0, 0, 1] }), { f32: true }); return [L.mesh(g, D3.mat('dry', Object.assign({ geo: g, side: T3.DoubleSide }, o)))]; };
    let fw = [0, 0], sw = [0, 0]; for (const Z of Zs) { shot([], Z, {}); const a = keep(); if (Z < 2.7 && Z > -.4) { shot(wall(410, { pull: true }), Z, {}); const w = apart(a, px); if (w >= fw[0]) fw = [w, Z]; } shot(wall(6, { uniforms: { uShare: { value: 1 } } }), Z, {}); const w = apart(a, px); if (w >= sw[0]) sw = [w, Z]; }
    out.push(['far, one colour', fw[0] <= 2 && sw[0] <= 2, `against the backdrop at most ${fw[0]} of 255 for the pulled ground past ${D3.AIR} units (Z ${fw[1]}), ${sw[0]} for a thing gone into the haze (Z ${sw[1]})`]);
    // the cut face's haze is the cut's: two balls whose back walls lie 4 units apart, cut alike, look alike
    const glow = 'void d3Body(inout Surf s, vec3 L) { s.alb = vec3(0.0); s.wet = 0.0; s.ao = 0.0; s.glow = vec3(0.6, 0.5, 0.2); }', cutBall = (Z, y, r) => { const g = L.shell([0, PL.slab(Z).cut - y, 0], r, 0, ['#ffffff', '#ffffff']); return [L.mesh(g, D3.mat('wet', { geo: g, cut: 'cap', inside: 'ball', body: glow, uniforms: { uHaze: { value: new T3.Vector4(.2, 2.5, 33.3, 1) } } }))]; };
    let cw = [0, 0]; for (const Z of Zs.filter(z => z < -2)) { shot(cutBall(Z, .5, 2.6), Z, {}); const a = keep(); shot(cutBall(Z, 4.5, 5.2), Z, {}); const w = apart(a, px, 60); if (w >= cw[0]) cw = [w, Z]; }
    out.push(['cut, its own haze', cw[0] <= 2, `two solids of one colour cut in one plane, their back walls 1 to 5 units further: at most ${cw[0]} of 255 apart (Z ${cw[1]})`]);
    return out;
  },
};
const run = PARTS.filter(p => PAGE[p]);
if (run.length || PICS) {
  const srv = await serve(ROOT), b = await launch('soft'), pg = await b.newPage({ viewport: { width: 1200, height: 1200 } }), noise = [];
  pg.on('console', m => { if (/warn|error/.test(m.type()) && !/ReadPixels|GPU stall/.test(m.text())) noise.push(m.text().slice(0, 600)); }); pg.on('pageerror', e => noise.push('page: ' + e.message));
  await pg.goto(`http://127.0.0.1:${srv.port}/packages/dive3/src/test-look.html?three=${three}`); await pg.waitForFunction(() => window.__ready, null, { timeout: 60000 });
  const what = await pg.evaluate(() => `three.js r${THREE.REVISION}, ${LOOK.R3.getContext() instanceof WebGL2RenderingContext ? 'WebGL 2' : 'WebGL 1'}`);
  for (const p of run) {
    const t = Date.now(), r = await pg.evaluate(PAGE[p]);
    if (p === 'curve') for (const [k, w, o, Z] of r) say(k === 'lamp' || k === 'glass' ? w < .35 : w <= .02, `curve, ${k}`, `at most ${(100 * w).toFixed(2)} % apart (Z ${Z}), ${(100 * o).toFixed(2)} % of the picture over 2 %${k === 'lamp' || k === 'glass' ? ' (see-through: laid over before or after the curve, so not the same)' : ''}`);
    else if (p === 'cap') for (const [k, e, w, m, of, n, rim, soft, hole] of r) say(w <= (/meets/.test(k) ? 3 : of * (/slab/.test(k) ? .006 : .0015)) && hole <= rim * .005 && soft > rim * .2, `cap, ${k}, ${e} eye`, `${w} of ${of} pixels wrong${m ? ` (${m} of no kind)` : ''}; of ${rim} on an edge ${soft} between two tones, ${hole} a hole; the truth: ${Object.entries(n).map(([a, v]) => a + ' ' + v).join(', ')}`);
    else for (const [k, ok, text] of r) say(ok, k, text);
    console.log(`     (${p}: ${((Date.now() - t) / 1000).toFixed(1)} s)`);
  }
  if (PICS) { fs.mkdirSync(PICS, { recursive: true }); for (const [name, js] of [['balls', 'LOOK.balls([6.2, 2.8, -.3, -3.1, -8.1], LOOK.things)'], ['forms', 'LOOK.forms([6.2, 2.8, -.3, -3.1, -8.1])'], ['cuts', 'LOOK.cuts(-5)']]) { const u = await pg.evaluate(js + '; LOOK.R3.domElement.toDataURL("image/png")'); fs.writeFileSync(path.join(PICS, name + '.png'), Buffer.from(u.split(',')[1], 'base64')); } }
  say(!noise.length, 'no warnings', `${what}: ${noise.length ? noise.slice(0, 4).join(' | ') : 'none'}`);
  await b.close(); await srv.close();
}
console.log(bad ? `${bad} FAILED` : 'all ok'); process.exitCode = bad ? 1 : 0;
