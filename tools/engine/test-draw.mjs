// The shared drawing parts' test (tools/engine/e2_scene.js: molCoarse, BALLD, MOLC, LABELD; tools/engine/e1_head.js: MATHS,
// SLICE; step 10 of docs/plan-2026-12-06.md, tools/packages/DRAWING.md). The parts' text as the builds and engine.js paste
// it (parts.mjs).
// In Node:
// - MATHS against known values and against the copies the sets keep (each copy's own line read from its file and run):
//   the kit's rng and crowd.js's, the pet story's hash, the exposome's and soil's sine hashes, the lbi tour's golden
//   spiral, soil's colour mix and rampAt, the mutation story's shuffle (drawlab's own was the same), drawlab's Shoemake
//   turn as it wrote it, three.js's setHSL, the kit's ramp;
// - SLICE: items, a generator and a function done a slice at a time give the same result as all at once (finish), in more
//   than one slice; idle with no time does nothing; done told once; progress; hook;
// - the .mol coarse ball list: molParse reads a file whose header has a key it does not know (and the coarse list) the
//   same as the shipped one; molCoarse takes the file's list where there is one, and fits one where there is none, the
//   same balls as tools/mol/build.py wrote for ubiquitin and calmodulin on 7 December 2026 (its numbers kept here).
// In headless Chromium (Playwright; --no-browser skips it): a page with three.js, the kit and the parts, and ppicell's
// five crowd models:
// - BALLD: each way's draws, points and triangles as the renderer counts them, its budget filled into DRAW and over();
//   a move that hands the chip a range of the same buffer (no buffer made, bufferSubData of that range); a pick against
//   a walk of every ball for 300 rays; the dithered fade's halves cover the ball once between them;
// - LABELD: 300 labels painted and sent a slice at a time (no slice past its time by much), each label's rectangle sent
//   alone (no page's pixels sent whole: the page made empty), its draws and triangles as the renderer counts them, a page
//   with no label on show not drawn, a label painted again wider moved out of its page's draw, DRAW's numbers and over();
//   its pixels against the engine's way, a sprite each (labelSprite) of the same pictures;
// - MOLC: a crowd at drawlab's middle rungs, its levels, draws and triangles as the renderer counts them, within its
//   budget, the nearest kept where a level is full; the level switch at a boundary (the margin each way, no flip under a
//   jitter, the cross-fade drawing both looks for its time, then one); a seek (settle) giving the same buffers as a crowd
//   made there; the headless times of a settle and of a frame's slice; a settled crowd, its levels full or cut by molTris,
//   changing nothing while the eye is still (its thresholds bounded moving in);
// - the fix round of step 10: MOLC with a forced level (no sweep, the thresholds untouched), with a kind that has no surface
//   and with a px of 0 (no 0 / 0), a fade turned round from where it stands, moved() a slice a frame (the same balls and
//   copies as a crowd made there); BALLD's colour spans sent a window a frame; LABELD's page made in a slice of its own,
//   labels hidden until the page's smaller levels hold them, a place let go and taken again, a width kept, a large canvas
//   scaled down with no GL error, sort() farthest first (and not again for a still eye); SLICE counting a late step;
// - the fix of 7 December 2026 (job 20261207-053757-7fas, drawlab's middle 3,000 slower through MOLC): MOLC's render state
//   pinned, draw by draw: molecules shown whole drawn with molInstanced's very program (no discard), depth tested and
//   written, no blending; the dithered copies holding exactly the fading surfaces, drawn after the whole ones, and none
//   left once nothing fades.
// usage: node tools/engine/test-draw.mjs [--no-browser] [--pics <dir>]   (exits 1 on a failure)
import fs from 'fs';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import { createRequire } from 'module';
import { parts } from './parts.mjs';
import { loadThree, threeRev, threeFiles } from '../lib/three.mjs';   // (three.js stage 1: THREE_REV picks the copy, three-compat.js applied)
const here = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.join(here, '..', '..');
const require = createRequire(import.meta.url);
const A = process.argv.slice(2), PICS = A.includes('--pics') ? A[A.indexOf('--pics') + 1] : null;
const THREE = loadThree(null, threeRev(), ROOT);
const { makeKit } = require(path.join(ROOT, 'tools', 'engine', 'kit.js'));
const K = makeKit(THREE);
let bad = 0, checks = 0;
const ok = (c, m, more) => { checks++; if (!c) { bad++; console.log('FAIL ' + m + (more ? ': ' + more : '')); } };
const say = m => console.log('  ' + m);
const P1 = parts('e1_head'), USE1 = ['MATHS', 'SLICE'], P2 = parts('e2_scene'), USE = ['MOLS', 'molLoad', 'molParse', 'molMaterial', 'molInstanced', 'molCoarse', 'BALLD', 'MOLC', 'LABELD', 'DRAW'];
for (const k of USE1) ok(P1.has(k), `e1_head.js has the part ${k}`);
for (const k of USE) ok(P2.has(k), `e2_scene.js has the part ${k}`);
// (in the builds' order: e1_head's parts, where the sets are pasted, then e2_scene's)
const text = USE1.map(k => P1.get(k)).concat(USE.map(k => P2.get(k))).join('\n');
const node = new Function('THREE', 'K', text + '\nreturn { MOLS, molParse, molCoarse, molFit, BALLD, MOLC, LABELD, MATHS, SLICE, DRAW };')(THREE, K);
const { MATHS: M, SLICE } = node;
// a line of a set's own file, run (its first line starting with `head`, trimmed): the copy as it stands
const grab = (file, head, names, extra) => {
  const t = fs.readFileSync(path.join(ROOT, file), 'utf8').split('\n').find(l => l.trim().startsWith(head));
  if (!t) throw new Error(`${file}: no line starting ${head}`);
  return new Function(...Object.keys(extra || {}), t.trim() + `\nreturn ${names};`)(...Object.values(extra || {}));
};
const close = (a, b, e = 1e-9) => Math.abs(a - b) <= e;

// ---- MATHS
ok(close(M.GA, 2.399963229728653, 1e-15), 'the golden angle');
{
  const a = M.rng(7), b = K.rng(7), c = grab('packages/ppicell/src/sets/crowd.js', 'const rnd =', 'rnd'), d = M.rng(23);
  let same = true, sameC = true;
  for (let i = 0; i < 1000; i++) { if (a() !== b()) same = false; if (c() !== d()) sameC = false; }
  ok(same && sameC, 'rng: the kit\'s K.rng, and crowd.js\'s copy (seed 23), number for number');
  const r = M.rng(1); ok(close(r(), 0.6270739405881613, 1e-15), 'rng(1): its first number');
}
{
  const pet = grab('packages/pet/src/sets/scan.js', 'const hash = i =>', 'hash');
  let same = true;
  for (let i = -500; i < 5000; i += 7) if (pet(i) !== M.hash(i)) same = false;
  ok(same, 'hash of one number: the pet story\'s own');
  const h = new Set(); for (let i = 0; i < 1000; i++) h.add(M.hash(i, 3, 5));
  ok(h.size === 1000 && [...h].every(v => v >= 0 && v < 1) && M.hash(3, 4) !== M.hash(4, 3), 'hash of three: in [0, 1), no two alike in 1,000, order counts');
  const cloud = grab('packages/exposome/src/sets/cloud.js', 'const hash = i =>', 'hash'), soil = grab('packages/soil/src/sets/soil.js', 'const hash = (a, b) =>', 'hash');
  let s1 = true, s2 = true;
  for (let i = 0; i < 2000; i++) { if (cloud(i) !== M.hashSin(i, 1)) s1 = false; if (soil(i, i % 17) !== M.hashSin(i, i % 17, 127.1, 311.7)) s2 = false; }
  ok(s1 && s2, 'hashSin: the exposome\'s cloud hash and soil\'s, number for number');
}
{
  // (atp.js writes its fib over three lines: its formula, with its rounded golden angle 2.399963)
  const atp = (n, i) => { const y = 1 - 2 * (i + 0.5) / n, s = Math.sqrt(1 - y * y), t = i * 2.399963; return [s * Math.cos(t), y, s * Math.sin(t)]; };
  let worst = 0; const v = [0, 0, 0];
  for (let i = 0; i < 64; i++) { const a = atp(64, i); M.sphere(i, 64, v); worst = Math.max(worst, Math.abs(a[0] - v[0]), Math.abs(a[1] - v[1]), Math.abs(a[2] - v[2])); }
  ok(worst < 2e-5, 'sphere: the lbi tour\'s golden spiral (its golden angle rounded to 2.399963)', worst);
  const pts = M.spherePts(500, 2);
  let onS = true; for (let i = 0; i < 500; i++) if (!close(Math.hypot(pts[3 * i], pts[3 * i + 1], pts[3 * i + 2]), 2, 1e-5)) onS = false;
  let cx = 0, cy = 0, cz = 0; for (let i = 0; i < 500; i++) { cx += pts[3 * i]; cy += pts[3 * i + 1]; cz += pts[3 * i + 2]; }
  ok(onS && Math.hypot(cx, cy, cz) / 500 < 0.01, 'spherePts: every point on the sphere of radius 2, their middle at its centre');
  const d = M.disc(0, 100), d9 = M.disc(99, 100);
  ok(close(Math.hypot(d[0], d[1]), Math.sqrt(0.005)) && close(Math.hypot(d9[0], d9[1]), Math.sqrt(0.995)) && close(Math.atan2(M.disc(1, 100)[1], M.disc(1, 100)[0]), M.GA), 'disc: the sunflower (ppicell cell.js:899): r = sqrt((i + 0.5) / n), angle i GA');
  const b = M.ball(0, 8); ok(close(Math.hypot(b[0], b[1], b[2]), Math.cbrt(0.5 / 8)), 'ball: the sphere\'s direction at r = cbrt((i + 0.5) / n)');
}
{
  // (drawlab's own copy, the same loop, took MATHS.shuffle in step 10: the mutation story's is checked instead)
  const MUshuffle = grab('packages/mutation/src/sets/mmath.js', 'const shuffle = (a, r) =>', 'shuffle');
  const a = Array.from({ length: 50 }, (_, i) => i), b = a.slice();
  MUshuffle(a, K.rng(9)); M.shuffle(b, M.rng(9));
  ok(JSON.stringify(a) === JSON.stringify(b) && a.slice().sort((x, y) => x - y).every((v, i) => v === i), 'shuffle: the mutation story\'s (and drawlab\'s before step 10), the same order from the same seed, every item once');
  // drawlab's Shoemake turn (mols.js), as it writes it
  const r1 = M.rng(5), r2 = M.rng(5), q = [0, 0, 0, 0];
  let same = true, unit = true;
  for (let i = 0; i < 200; i++) {
    const a1 = r1(), b1 = r1() * 2 * Math.PI, c1 = r1() * 2 * Math.PI, s1 = Math.sqrt(1 - a1), s2 = Math.sqrt(a1), e = [s1 * Math.sin(b1), s1 * Math.cos(b1), s2 * Math.sin(c1), s2 * Math.cos(c1)];
    M.quat(r2, q);
    if (e.some((x, j) => x !== q[j])) same = false;
    if (!close(Math.hypot(...q), 1, 1e-12)) unit = false;
  }
  ok(same && unit, 'quat: drawlab\'s Shoemake turn, of length 1');
}
{
  let s = true; for (let x = -0.5; x <= 1.5; x += 0.01) if (M.smooth(x) !== K.smooth(x)) s = false;
  ok(s && M.smoother(0.5) === 0.5 && M.smoother(0) === 0 && M.smoother(1) === 1 && close(M.smoother(0.25), 0.103515625), 'smooth: the kit\'s; smoother: 5th order, 0.25 -> 0.103515625');
  ok(close(M.ease.in(0.5), 0.125) && close(M.ease.out(0.5), 0.875) && close(M.ease.inOut(0.25), 0.0625) && close(M.ease.inOut(0.75), 0.9375) && M.ease.inOut(0) === 0 && M.ease.inOut(1) === 1, 'ease: cubic in, out, in and out at known points');
  const ra = grab('packages/soil/src/engine/e3_story.js', 'const rampAt =', 'rampAt', { smooth: K.smooth });
  let rs = true; for (let f = 0; f <= 1; f += 0.05) if (ra(3, 7, f) !== M.rampAt(3, 7, f)) rs = false;
  ok(rs && close(M.rampAt(0, 10, 0.5), 5, 1e-6), 'rampAt: soil\'s e3_story.js copy, number for number; half way at the middle');
  const mix = grab('packages/soil/src/sets/look.js', 'const mix = (a, b, t, out) =>', 'mix');
  const o = [0, 0, 0], e = mix([0.1, 0.2, 0.3], [0.9, 0.5, 0.1], 0.3);
  ok(M.mix3([0.1, 0.2, 0.3], [0.9, 0.5, 0.1], 0.3, o) === o && o.every((v, i) => v === e[i]), 'mix3: soil\'s look.js mix, into the array given');
  const stops = [[0, [0, 0, 1]], [0.5, [0, 1, 0]], [1, [1, 0, 0]]];
  let rm = true; for (let t = -0.2; t <= 1.2; t += 0.05) { const a = K.ramp(stops, t), b = M.ramp(stops, t, [0, 0, 0]); if (a.some((v, i) => !close(v, b[i], 1e-12))) rm = false; }
  ok(rm, 'ramp: the kit\'s K.ramp, without a new array');
  const C = new THREE.Color(), rh = M.rng(3);
  let hs = true; for (let i = 0; i < 300; i++) { const h = rh() * 3 - 1, sa = rh() * 1.2 - 0.1, l = rh() * 1.2 - 0.1, x = M.hsl(h, sa, l); C.setHSL(h, sa, l); if (!close(C.r, x[0], 1e-12) || !close(C.g, x[1], 1e-12) || !close(C.b, x[2], 1e-12)) hs = false; }
  ok(hs, 'hsl: three.js\'s Color.setHSL for 300 values (hue wrapped, the rest clamped)');
}

// ---- SLICE
{
  // a job of three pieces: items (a table filled), a generator (a sum handed on), a function (its own counter); the clock
  // made to run fast (each item costs a little), so a slice of 1 ms ends long before the work
  const mk = () => {
    const T = new Float64Array(20000), out = { T, sum: 0, f: 0, told: 0 };
    const spin = () => { let x = 0; for (let k = 0; k < 40; k++) x += Math.sqrt(k); return x; };
    function* gen() { let s = 0; for (let i = 0; i < 3000; i++) { s += i * spin() % 7; yield; } return s; }
    const job = SLICE.job([{ n: T.length, each: i => { T[i] = Math.sin(i) * spin(); } }, { gen: gen(), done: v => { out.sum = v; } }, ms => { const t0 = performance.now(); while (out.f < 5000) { out.f++; spin(); if (performance.now() - t0 > ms) return false; } return true; }], { done: () => { out.told++; } });
    return { job, out };
  };
  const A1 = mk(), A2 = mk();
  ok(A1.job.idle(0.016, 0) === true && A1.job.progress() === 0 && !A1.job.done(), 'SLICE: idle with no time does no work and says there is more');
  let slices = 0, prog = [];
  while (!A1.job.step(1)) { slices++; prog.push(A1.job.progress()); if (slices > 1e5) break; }
  A2.job.finish();
  ok(slices > 3 && A1.job.done() && A2.job.done(), `SLICE: done in ${slices + 1} slices of 1 ms, or at once`);
  ok(Buffer.compare(Buffer.from(A1.out.T.buffer), Buffer.from(A2.out.T.buffer)) === 0 && A1.out.sum === A2.out.sum && A1.out.f === A2.out.f, 'SLICE: the same table, generator value and count in slices as at once (a seek finds what a built set holds)');
  ok(A1.out.told === 1 && A2.out.told === 1 && A1.job.step(1) === true && A1.out.told === 1, 'SLICE: done told once, however often asked');
  ok(prog.every((v, i) => v >= 0 && v <= 1 && (i === 0 || v >= prog[i - 1])) && A1.job.progress() === 1, 'SLICE: progress rises from 0 to 1');
  const s = SLICE.job([]), set = {};
  const J = SLICE.job({ n: 10, each: () => {} }); J.hook(set);
  ok(s.done() && s.step(0) && set.idle(0.016, 5) === false && J.done() && typeof set.finish === 'function', 'SLICE: no pieces is done; hook gives a set the job\'s idle and finish');
  let threw = false; try { SLICE.job([42]); } catch (e) { threw = true; } ok(threw, 'SLICE: a piece it does not know is refused');
  // a piece that does not keep to its time: counted (late), the pieces that do are not
  const L = SLICE.job([() => { const t0 = performance.now(); while (performance.now() - t0 < 6); return true; }, { n: 1e6, each: () => {}, every: 64 }]);
  L.step(1); const l1 = L.late(); L.finish();
  ok(l1.n === 1 && l1.worst >= 5 && L.late().n === 1, 'SLICE: a step that ran past its time by half again is counted (late), finish is not', JSON.stringify(l1));
}

// ---- the .mol coarse ball list
const ab = b => b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength);
const molFile = n => fs.readFileSync(path.join(ROOT, 'packages', 'ppicell', 'models', n + '.mol'));
// (a .mol file with its header changed: the data after it as it was, the header padded to 4 bytes as build.py pads it)
const reHead = (buf, f) => {
  const n = buf.readUInt32LE(8), head = JSON.parse(buf.subarray(12, 12 + n).toString('utf8'));
  f(head);
  let js = Buffer.from(JSON.stringify(head), 'utf8');
  js = Buffer.concat([js, Buffer.alloc((4 - js.length % 4) % 4, 32)]);
  const h = Buffer.alloc(12); buf.copy(h, 0, 0, 4); h.writeUInt32LE(buf.readUInt32LE(4), 4); h.writeUInt32LE(js.length, 8);
  return Buffer.concat([h, js, buf.subarray(12 + n)]);
};
// build.py's balls for these two (tools/mol/build.py on packages/ppicell/src/models.json's entries, 7 December 2026)
const BUILT = {
  ubq: [[-12.88, 1.95, -3.78, 8.36], [-0.76, 8.79, 4.55, 8.12]],
  cam: [[-19.2, 9.06, -0.51, 9.65], [-23.25, -6.71, -6.14, 11.18]],
};
for (const name of ['ubq', 'cam']) {
  const raw = molFile(name), m0 = node.molParse(ab(raw));
  const odd = node.molParse(ab(reHead(raw, h => { h.zzNotKnown = { any: [1, 2, 3] }; h.v2note = 'a key from a newer build'; })));
  const same = ['chain', 'num', 'one', 'kind', 'ss', 'dom', 'pos', 'col'].every(k => Buffer.compare(Buffer.from(m0.res[k].buffer, m0.res[k].byteOffset, m0.res[k].byteLength), Buffer.from(odd.res[k].buffer, odd.res[k].byteOffset, odd.res[k].byteLength)) === 0);
  // (each surface level's positions and indices, through molParse's views)
  const view = (m, T, off, len) => { const v = m.at(T, off, len); return Buffer.from(v.buffer, v.byteOffset, v.byteLength); };
  const geoSame = [0, 1, 2].every(l => {
    const a = m0.head.looks.surface[l], b = odd.head.looks.surface[l];
    return a.v === b.v && a.t === b.t && Buffer.compare(view(m0, Int16Array, a.pos, 3 * a.v), view(odd, Int16Array, b.pos, 3 * b.v)) === 0
      && Buffer.compare(view(m0, a.i32 ? Uint32Array : Uint16Array, a.idx, 3 * a.t), view(odd, b.i32 ? Uint32Array : Uint16Array, b.idx, 3 * b.t)) === 0;
  });
  ok(same && geoSame && m0.res.n === odd.res.n && odd.head.zzNotKnown, `${name}: molParse reads a header with keys it does not know as it reads the shipped file (its residue table and surfaces, byte for byte)`);
  ok(!m0.head.coarse, `${name}: the shipped file has no coarse list (it is not rebuilt in this step)`);
  const fit = node.molCoarse(m0);
  ok(fit.length >= 6 && fit.length <= 25 && fit.length === Math.max(6, Math.min(25, Math.floor(m0.res.n / 25))) && node.molCoarse(m0) === fit, `${name}: no list in the file: fitted once (${fit.length} balls for ${m0.res.n} residues), kept`);
  ok(JSON.stringify(fit.slice(0, 2)) === JSON.stringify(BUILT[name]), `${name}: the fit is build.py's, to the hundredth of an angstrom`, JSON.stringify(fit.slice(0, 2)));
  // every residue inside a ball grown by 1.5 times, and the balls' reach about the model's own radius
  const R = m0.res, C = m0.head.centre;
  let inside = 0; for (let i = 0; i < R.n; i++) { const x = R.pos[3 * i] - C[0], y = R.pos[3 * i + 1] - C[1], z = R.pos[3 * i + 2] - C[2]; if (fit.some(b => Math.hypot(x - b[0], y - b[1], z - b[2]) <= 1.5 * b[3])) inside++; }
  const reach = Math.max(...fit.map(b => Math.hypot(b[0], b[1], b[2]) + b[3]));
  ok(inside >= 0.95 * R.n && reach > 0.6 * m0.head.radius && reach < 1.3 * m0.head.radius, `${name}: the balls cover the residues (${inside} of ${R.n} within 1.5 radii) and reach about as far as the model (${reach.toFixed(1)} of ${m0.head.radius} A)`);
  const own = [[1, 2, 3, 4], [-1, -2, -3, 5.5]];
  const withList = node.molParse(ab(reHead(raw, h => { h.coarse = own; })));
  ok(JSON.stringify(node.molCoarse(withList)) === JSON.stringify(own) && node.molCoarse(withList, 8).length === 8, `${name}: a file with a coarse list: molCoarse takes the file's own; a count of one's own fits that many`);
}
ok(JSON.stringify(node.molCoarse(null)) === '[]' && JSON.stringify(node.molCoarse({ err: 'x' })) === '[]', 'molCoarse: a model that did not load gives none');

// ---- in a page
if (!A.includes('--no-browser')) {
  let pw = null;
  try { pw = await import(process.env.PLAYWRIGHT_MODULE || 'playwright'); } catch (e) { try { pw = await import('/opt/node22/lib/node_modules/playwright/index.js'); } catch (e2) { /* none */ } }
  const chromium = pw && (pw.chromium || (pw.default && pw.default.chromium));
  if (!chromium) console.log('(no playwright: the browser part skipped)');
  else await browser(chromium);
}
console.log(`${checks - bad} of ${checks} checks passed`);
process.exit(bad ? 1 : 0);

async function browser(chromium) {
  const PAGE = `<!doctype html><html><body style="margin:0;background:#000"><canvas id="c" width="640" height="400"></canvas>
${threeFiles().map(f => `<script src="/${f}"></script>`).join('')}<script src="/tools/engine/kit.js"></script>
<script>
const K = makeKit(THREE), GL = { renderer: new THREE.WebGLRenderer({ canvas: document.getElementById('c'), antialias: false }) };
GL.renderer.setPixelRatio(1); GL.renderer.setSize(640, 400, false);
${text}
// (a buffer's update ranges not yet handed over, as one stretch { offset, count }, count -1 for none: r128's updateRange,
// which three-compat.js joins added ranges into, or the envelope of r187's updateRanges)
const pend = a => {
  if (!a.updateRanges) return { offset: a.updateRange.offset, count: a.updateRange.count };
  let s = Infinity, e = -Infinity;
  for (const q of a.updateRanges) { s = Math.min(s, q.start); e = Math.max(e, q.start + q.count); }
  return e > s ? { offset: s, count: e - s } : { offset: 0, count: -1 };
};
window.__T = { THREE, K, GL, MOLS, molLoad, molReady, molInstanced, molCoarse, BALLD, MOLC, LABELD, MATHS, SLICE, DRAW, pend };
</script></body></html>`;
  const srv = http.createServer((req, res) => {
    const u = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    const send = (b, t) => { res.writeHead(200, { 'Content-Type': t, 'Cache-Control': 'no-cache' }); res.end(b); };
    if (u === '/draw.html') return send(PAGE, 'text/html');
    const ok2 = threeFiles().includes(u.slice(1)) || /^\/(tools\/engine\/kit\.js|packages\/ppicell\/models\/[a-z0-9]+\.mol|packages\/ppicell\/src\/sets\/balls\.js)$/.test(u);
    if (!ok2) { res.writeHead(404); res.end(); return; }
    fs.readFile(path.join(ROOT, u), (e, b) => { if (e) { res.writeHead(404); res.end(); } else send(b, u.endsWith('.js') ? 'text/javascript' : 'application/octet-stream'); });
  });
  await new Promise(r => srv.listen(0, '127.0.0.1', r));
  const br = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  try {
    const page = await br.newPage({ viewport: { width: 640, height: 400 } }), errs = [];
    page.on('pageerror', e => errs.push(e.message));
    page.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
    await page.goto(`http://127.0.0.1:${srv.address().port}/draw.html`);
    await page.waitForFunction(() => window.__T, null, { timeout: 30000 });
    ok(!errs.length, 'the page with three.js, the kit and the parts opens with no error', errs.slice(0, 3).join(' | '));
    // ---- BALLD
    const bl = await page.evaluate(() => {
      const { THREE: T, GL, BALLD, DRAW } = window.__T, r = GL.renderer, gl = r.getContext(), out = {};
      // (the chip's buffer calls counted)
      const calls = { create: 0, sub: [] }, cb = gl.createBuffer.bind(gl), bs = gl.bufferSubData.bind(gl);
      gl.createBuffer = () => { calls.create++; return cb(); };
      // (WebGL 2: the bytes are srcData from srcOffset, length elements; WebGL 1: the whole view)
      gl.bufferSubData = (...a) => { calls.sub.push(a.length >= 5 && a[4] ? a[4] * a[2].BYTES_PER_ELEMENT : a[2] && a[2].byteLength); return bs(...a); };
      const scene = new T.Scene(), cam = new T.PerspectiveCamera(50, 640 / 400, 0.05, 50);
      cam.position.set(0, 0, 3.2); cam.lookAt(0, 0, 0); cam.updateMatrixWorld();
      const N = 10000, rnd = window.__T.MATHS.rng(11), set = { uA: { value: 1 }, mats: [] };
      const b = BALLD.make({ n: N, set, renderer: r });
      for (let i = 0; i < N; i++) { let x, y, z; do { x = rnd() * 2 - 1; y = rnd() * 2 - 1; z = rnd() * 2 - 1; } while (x * x + y * y + z * z > 0.9); b.set(i, x, y, z, 0.012 * (0.75 + 0.5 * rnd())); b.color(i, 0.4 + 0.5 * rnd(), 0.5, 0.7); }
      b.moved(); b.tinted();
      scene.add(b.group);
      out.draw = {};
      for (const w of ['imp', 'ico20', 'ico80']) {
        b.way(w); r.render(scene, cam);
        const i = r.info.render;
        out.draw[w] = { calls: i.calls, points: i.points, tris: i.triangles, stats: b.stats() };
      }
      out.DRAW = { balls: DRAW.balls, ballsNear: DRAW.ballsNear, spheres20: DRAW.spheres20, spheres80: DRAW.spheres80 };
      b.way('imp'); b.count(5000); out.half = b.stats(); b.count(N);
      out.over = [b.over(), BALLD.make({ n: 10, budget: { balls: 5 } }).over(), (() => { const x = BALLD.make({ n: 40000, way: 'ico20' }); return x.over(); })()];
      // a move: the same buffers, a range of them handed over
      r.render(scene, cam);
      calls.create = 0; calls.sub.length = 0;
      for (let i = 100; i < 200; i++) b.set(i, b.ball[4 * i] + 0.01, b.ball[4 * i + 1], b.ball[4 * i + 2], b.ball[4 * i + 3]);
      b.moved(100, 100); r.render(scene, cam);
      out.move = { create: calls.create, sub: calls.sub.slice() };
      calls.sub.length = 0; r.render(scene, cam); out.still = calls.sub.length;
      // the pick against a walk of every ball: 300 rays from round the scene through random balls (and some at nothing)
      let agree = 0, hits = 0, ms = 0;
      const o = new T.Vector3(), d = new T.Vector3(), walk = (o, d) => {
        let bi = -1, bt = Infinity;
        for (let i = 0; i < N; i++) {
          const px = b.ball[4 * i] - o.x, py = b.ball[4 * i + 1] - o.y, pz = b.ball[4 * i + 2] - o.z, rr = b.ball[4 * i + 3], tp = px * d.x + py * d.y + pz * d.z, q = px * px + py * py + pz * pz - tp * tp;
          if (q > rr * rr) continue; const h = Math.sqrt(rr * rr - q); if (tp + h < 0) continue; const t = Math.max(0, tp - h); if (t < bt || (t === bt && i < bi)) { bt = t; bi = i; }
        }
        return bi;
      };
      b.group.position.set(0.3, -0.1, 0.2); b.group.scale.setScalar(1.7); b.group.updateMatrixWorld(true);
      const inv = b.group.matrixWorld.clone().invert(), lo = new T.Vector3(), ld = new T.Vector3();
      for (let k = 0; k < 300; k++) {
        const j = Math.floor(rnd() * N), tgt = new T.Vector3(b.ball[4 * j], b.ball[4 * j + 1], b.ball[4 * j + 2]).applyMatrix4(b.group.matrixWorld);
        o.set(rnd() * 6 - 3, rnd() * 6 - 3, rnd() * 6 - 3); if (k % 10 === 0) tgt.set(9, 9, 9 + k);
        d.copy(tgt).sub(o).normalize();
        const t0 = performance.now(), p = b.pick(o, d).i; ms += performance.now() - t0;
        lo.copy(o).applyMatrix4(inv); ld.copy(o).add(d).applyMatrix4(inv).sub(lo).normalize();
        const w = walk(lo, ld); if (w === p) agree++; if (p >= 0) hits++;
      }
      out.pick = { agree, hits, ms, grid: b.stats().grid };
      b.group.position.set(0, 0, 0); b.group.scale.setScalar(1);
      // the fade's two halves: one ball, alone, at alpha b and at 255 - b, and fully shown; its pixels counted
      const one = BALLD.make({ n: 1, renderer: r }); one.set(0, 0, 0, 0, 0.6); one.moved();
      const s2 = new T.Scene(); s2.add(one.group);
      const px = () => { r.render(s2, cam); const a = new Uint8Array(640 * 400 * 4); gl.readPixels(0, 0, 640, 400, gl.RGBA, gl.UNSIGNED_BYTE, a); let c = 0; for (let i = 0; i < a.length; i += 4) if (a[i] + a[i + 1] + a[i + 2] > 0) c++; return c; };
      out.fade = [255, 40, 215, 100, 155, 0].map(a => { one.show(0, a); one.tinted(); return px(); });
      one.way('ico80'); out.fadeIco = [255, 40, 215].map(a => { one.show(0, a); one.tinted(); return px(); });
      return out;
    });
    // like with like: BALLD's impostors against ppicell's own (BALLS.mat, as Back into the cell, Protein crowds and drawlab
    // draw them): the same 2,000 balls, the same view, every pixel compared
    await page.addScriptTag({ url: '/packages/ppicell/src/sets/balls.js' });
    const same = await page.evaluate(() => {
      const { THREE: T, GL, BALLD, MATHS } = window.__T, r = GL.renderer, gl = r.getContext(), N = 2000, rn = MATHS.rng(19);
      const cam = new T.PerspectiveCamera(50, 640 / 400, 0.05, 50); cam.position.set(0.4, 0.3, 2.6); cam.lookAt(0, 0, 0); cam.updateMatrixWorld();
      const pos = new Float32Array(3 * N), rad = new Float32Array(N), colF = new Float32Array(3 * N);
      const b = BALLD.make({ n: N, renderer: r });
      for (let i = 0; i < N; i++) {
        let x, y, z; do { x = rn() * 2 - 1; y = rn() * 2 - 1; z = rn() * 2 - 1; } while (x * x + y * y + z * z > 0.8);
        const rr = 0.03 * (0.6 + 0.8 * rn()), c = [Math.round(255 * (0.3 + 0.6 * rn())) / 255, Math.round(255 * (0.3 + 0.6 * rn())) / 255, Math.round(255 * (0.3 + 0.6 * rn())) / 255];
        pos.set([x, y, z], 3 * i); rad[i] = rr; colF.set(c, 3 * i); b.set(i, x, y, z, rr); b.color(i, c[0], c[1], c[2]);
      }
      b.moved(); b.tinted();
      const g = new T.BufferGeometry(), set = { uA: { value: 1 }, mats: [] };
      g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('aRad', new T.BufferAttribute(rad, 1)); g.setAttribute('aCol', new T.BufferAttribute(colF, 3));
      g.setAttribute('aPh', new T.BufferAttribute(new Float32Array(N), 1)); g.setAttribute('aMark', new T.BufferAttribute(new Float32Array(N), 1));
      const U = { uT: { value: 0 }, uJig: { value: 0 }, uHalf: { value: 200 }, uMark: { value: 0 } }, own = new T.Points(g, BALLS.mat(set, U));
      own.frustumCulled = false;
      const shot = o => { const s = new T.Scene(); s.add(o); r.render(s, cam); const a = new Uint8Array(640 * 400 * 4); gl.readPixels(0, 0, 640, 400, gl.RGBA, gl.UNSIGNED_BYTE, a); s.remove(o); return a; };
      const A = shot(b.group), B = shot(own);
      let diff = 0, lit = 0, most = 0;
      for (let i = 0; i < A.length; i += 4) { const d = Math.max(Math.abs(A[i] - B[i]), Math.abs(A[i + 1] - B[i + 1]), Math.abs(A[i + 2] - B[i + 2])); if (d > 2) diff++; if (d > most) most = d; if (A[i] + A[i + 1] + A[i + 2] > 0) lit++; }
      return { diff, lit, most };
    });
    say(`BALLD impostors against ppicell's BALLS.mat: ${same.lit} pixels drawn, ${same.diff} differ by more than 2 of 255, the largest difference ${same.most}`);
    ok(same.lit > 5000 && same.diff === 0, `BALLD impostors against ppicell's BALLS.mat: ${same.lit} pixels drawn, ${same.diff} differ by more than 2 of 255 (the largest difference ${same.most})`, JSON.stringify(same));
    const N = 10000, D = bl.draw;
    ok(D.imp.calls === 1 && D.imp.points === N && D.imp.stats.points === N && D.imp.stats.draws === 1, 'BALLD impostors: 10,000 balls, 1 draw, 10,000 points', JSON.stringify(D.imp));
    ok(D.ico20.calls === 1 && D.ico20.tris === 20 * N && D.ico20.stats.tris === 20 * N, 'BALLD spheres of 20 triangles: 1 draw, 200,000 triangles', JSON.stringify(D.ico20));
    ok(D.ico80.calls === 1 && D.ico80.tris === 80 * N && D.ico80.stats.tris === 80 * N, 'BALLD spheres of 80 triangles: 1 draw, 800,000 triangles', JSON.stringify(D.ico80));
    ok(JSON.stringify(bl.DRAW) === '{"balls":200000,"ballsNear":100000,"spheres20":30000,"spheres80":10000}', 'BALLD: drawlab\'s numbers filled into DRAW', JSON.stringify(bl.DRAW));
    ok(bl.half.balls === 5000 && bl.half.points === 5000, 'BALLD: count(k) draws the first k');
    ok(!bl.over[0].length && bl.over[1][0] === 'balls 10 > 5' && bl.over[2][0] === 'spheres20 40000 > 30000', 'BALLD over(): within, past a budget of its own, past DRAW\'s for 20-triangle spheres (nothing refused)', JSON.stringify(bl.over));
    ok(bl.move.create === 0 && bl.move.sub.length >= 1 && bl.move.sub.every(x => x === 100 * 16) && bl.still === 0, 'BALLD moved(100, 100): no buffer made, the 100 balls\' 1,600 bytes handed over (each way built so far), nothing the next frame', JSON.stringify(bl.move) + ' then ' + bl.still);
    ok(bl.pick.agree === 300 && bl.pick.hits >= 260, `BALLD pick: the grid's ball is the walk's for 300 rays through a moved and scaled group (${bl.pick.hits} hits)`, JSON.stringify(bl.pick));
    say(`BALLD pick: 300 rays in ${bl.pick.ms.toFixed(1)} ms headless (the grid built on the first: ${JSON.stringify(bl.pick.grid)})`);
    const [full, f40, f215, f100, f155, f0] = bl.fade, [ifull, i40, i215] = bl.fadeIco;
    ok(full > 1000 && f0 === 0 && Math.abs(f40 + f215 - full) <= full * 0.01 && Math.abs(f100 + f155 - full) <= full * 0.01 && Math.abs(f40 / full - 40 / 128) < 0.04 && Math.abs(f100 / full - 100 / 128) < 0.04,
      'BALLD fade (impostor): alpha b shows b/128 of the ball, 255 - b the rest, together all of it once; 0 none', JSON.stringify(bl.fade));
    ok(Math.abs(i40 + i215 - ifull) <= ifull * 0.01 && Math.abs(i40 / ifull - 40 / 128) < 0.04, 'BALLD fade (spheres): the same', JSON.stringify(bl.fadeIco));
    // ---- MOLC: ppicell's five crowd models
    const KINDS = [['tub', [0.55, 0.72, 0.6], 0.11], ['gapdh', [0.76, 0.7, 0.55], 0.12], ['actin', [0.78, 0.62, 0.72], 0.2], ['cam', [0.55, 0.62, 0.8], 0.12], ['ubq', [0.66, 0.7, 0.76], 0.45]];
    const loaded = await page.evaluate(async names => {
      const { molReady } = window.__T, url = f => '/packages/ppicell/models/' + f;
      for (let k = 0; k < 400 && !molReady(url, names); k++) await new Promise(r => setTimeout(r, 25));
      return names.map(n => !!(window.__T.MOLS.m[n].head && !window.__T.MOLS.m[n].err));
    }, KINDS.map(k => k[0]));
    ok(loaded.every(Boolean), 'the crowd\'s five models loaded from ppicell\'s package', JSON.stringify(loaded));
    const mc = await page.evaluate(KINDS => {
      const { THREE: T, GL, MOLC, MOLS, MATHS, molCoarse } = window.__T, r = GL.renderer, out = {};
      const kinds = KINDS.map(k => ({ name: k[0], c: k[1] }));
      const cum = []; let tt = 0; for (const k of KINDS) cum.push(tt += k[2]);
      // n molecules through the ball of radius 1, a kind each by the shares, a turn each (as drawlab's scenes); scale: the
      // largest reaching 0.42 of a cell's side from its middle, as drawlab's (one cell of a grid each)
      const crowd = (n, seed) => {
        const rn = MATHS.rng(seed), kind = new Uint8Array(n), pos = new Float32Array(3 * n), quat = new Float32Array(4 * n), q = [0, 0, 0, 1];
        const side = Math.cbrt(n * 6 / Math.PI) * 1.02, c = 1.8 / side;
        for (let i = 0; i < n; i++) {
          let x, y, z; do { x = rn() * 2 - 1; y = rn() * 2 - 1; z = rn() * 2 - 1; } while (x * x + y * y + z * z > 0.81);
          pos[3 * i] = x; pos[3 * i + 1] = y; pos[3 * i + 2] = z;
          const u = rn() * tt; let k = 0; while (cum[k] < u) k++; kind[i] = k;
          MATHS.quat(rn, q); quat.set(q, 4 * i);
        }
        const reach = Math.max(...KINDS.map(k => Math.max(MOLS.m[k[0]].head.radius, ...molCoarse(MOLS.m[k[0]]).map(b => Math.hypot(b[0], b[1], b[2]) + b[3]))));
        return { n, kind, pos, quat, scale: 0.42 * c / reach };
      };
      const cam = new T.PerspectiveCamera(50, 640 / 400, 0.01, 50), scene = new T.Scene();
      const look = (x, y, z) => { cam.position.set(x, y, z); cam.lookAt(0, 0, 0); cam.updateMatrixWorld(); };
      out.coarse = KINDS.map(k => molCoarse(MOLS.m[k[0]]).length);
      // drawlab's middle rungs and its tops, from the bench's distance (its D0, 4.2 units) and from near (1.6)
      out.rungs = [];
      for (const [n, d] of [[300, 4.2], [3000, 4.2], [3000, 1.6], [3000, 0.45], [20000, 4.2], [20000, 1.6], [20000, 0.45]]) {
        const C = crowd(n, 4100 + n), m = MOLC.make(null, Object.assign({ kinds, renderer: r }, C));
        scene.add(m.group); look(0.2 * d, 0.15 * d, d);
        const t0 = performance.now(); m.update(0, cam); const ts = performance.now() - t0;
        r.render(scene, cam);
        const i = r.info.render, s = m.stats();
        let tf = 0; for (let f = 1; f <= 10; f++) { const a = performance.now(); m.update(f / 60, cam); tf += performance.now() - a; }
        out.rungs.push({ n, d, settleMs: ts, frameMs: tf / 10, calls: i.calls, points: i.points, tris: i.triangles, s, over: m.over() });
        m.dispose();
      }
      // the budget: 400 molecules round the eye, budgets of 3 near and 60 middle: the largest on screen in each
      {
        const C = crowd(400, 77), m = MOLC.make(null, Object.assign({ kinds, renderer: r, budget: { molNear: 3, molMid: 60 } }, C));
        look(0, 0, 0.4); m.update(0, cam);
        const reach = KINDS.map(k => Math.max(MOLS.m[k[0]].head.radius, ...molCoarse(MOLS.m[k[0]]).map(b => Math.hypot(b[0], b[1], b[2]) + b[3])) * C.scale);
        const s = m.stats(), e = cam.position, size = i => { const R = reach[C.kind[i]], d = Math.hypot(C.pos[3 * i] - e.x, C.pos[3 * i + 1] - e.y, C.pos[3 * i + 2] - e.z); return R / Math.max(d - R * 0.5, R * 0.2); };
        const lo = [Infinity, Infinity, Infinity], hi = [0, 0, 0];
        for (let i = 0; i < 400; i++) { const L = m.level(i), k = size(i); lo[L] = Math.min(lo[L], k); hi[L] = Math.max(hi[L], k); }
        // a second of frames with the eye still: settled with both levels full, nothing changes (20 December 2026: a full
        // level's threshold rose though none was turned away, and the fades it set off, timed by the clock, left the
        // levels where the frames' pace put them)
        const lv0 = Array.from({ length: 400 }, (_, i) => m.level(i)).join(''), q0 = JSON.stringify(s);
        for (let f = 1; f <= 60; f++) m.update(f / 60, cam);
        const rest = { same: Array.from({ length: 400 }, (_, i) => m.level(i)).join('') === lv0, stats: JSON.stringify(m.stats()) === q0, s: m.stats() };
        // four seconds of frames moving through the crowd: never past the budget, its slots fading out counted
        let most = [0, 0];
        for (let f = 0; f < 240; f++) { look(0.001, 0, 0.4 - f * 0.003); m.update(1 + f / 60, cam); const q = m.stats(); most = [Math.max(most[0], q.slotsNear), Math.max(most[1], q.slotsMid)]; }
        out.budget = { s, lo, hi, most, kN: m.stats().kN, rest };
        m.dispose();
      }
      // crowds cut by molTris, settled, the eye still for 120 frames, then moving in (20 December 2026, the review of
      // networks-v397: a smaller copy the settle kept past the cut, under the line the sweep keeps its level above, went
      // down at the first sweep; and with the near copies filling molTris, the middle's threshold rose 15 % a sweep without
      // end, a near molecule turned away that no rise could let in)
      out.trisCut = [];
      for (const [n, seed, eye, budget] of [[3000, 4100, [0.09, 0.0675, 0.45], { molTris: 60000 }], [3000, 4100, [0.09, 0.0675, 0.45], { molTris: 30000 }], [400, 78, [0, 0, 0.1], { molNear: 30, molTris: 20000 }]]) {
        const C = crowd(n, seed), m = MOLC.make(null, Object.assign({ kinds, renderer: r, budget }, C));
        look(...eye); m.update(0, cam);
        const lvs = () => Array.from({ length: n }, (_, i) => m.level(i)).join(''), lv0 = lvs(), s0 = m.stats(), q0 = JSON.stringify(s0);
        for (let f = 1; f <= 120; f++) m.update(f / 60, cam);
        const same = lvs() === lv0, stats = JSON.stringify(m.stats()) === q0;
        let most = 0, kMost = 0;
        for (let f = 0; f < 120; f++) { look(eye[0], eye[1], eye[2] * (1 - f / 150)); m.update(3 + f / 60, cam); const q = m.stats(); most = Math.max(most, q.tris); kMost = Math.max(kMost, q.kN, q.kM); }
        out.trisCut.push({ n, budget, s0: [s0.mid, s0.near, s0.tris, +s0.kN.toFixed(3), +s0.kM.toFixed(3)], same, stats, most, kMost: +kMost.toFixed(3) });
        m.dispose();
      }
      // the boundary: one ubiquitin on the z axis; the eye where its reach is the middle threshold (14 px), then a little
      // either side
      {
        const m = MOLC.make(null, { kinds: [{ name: 'ubq', c: [0.66, 0.7, 0.76] }], n: 1, scale: 0.01, renderer: r });
        scene.add(m.group);
        const R = Math.max(MOLS.m.ubq.head.radius, ...molCoarse(MOLS.m.ubq).map(b => Math.hypot(b[0], b[1], b[2]) + b[3])) * 0.01;
        const pk = r.getDrawingBufferSize(new T.Vector2()).y / 2 * cam.projectionMatrix.elements[5];
        const at = p => R * pk / p + R * 0.5;   // (the distance where its reach is p pixels)
        const lv = [], t = { v: 0 }, step = (p, k = 1) => { for (let j = 0; j < k; j++) { t.v += 1 / 60; look(0, 0, at(p)); m.update(t.v, cam); } return m.level(0); };
        m.settle((look(0, 0, at(10)), cam)); lv.push(m.level(0));
        lv.push(step(14 * 1.05, 30));             // (past the threshold, within the margin: stays far)
        lv.push(step(14 * 1.12, 2));              // (past the margin: middle)
        // (its balls' alpha and its middle copy's fade byte: both shown, on halves of the pattern, while it fades)
        // (and how many of its middle slots are in the dithered copy, and in the whole one)
        const look2 = () => { const c = re => m.meshes().filter(q => re.test(q.name)).reduce((a, q) => a + q.count, 0); return { fading: m.stats().fading, ball: m.balls.col[3], copies: m.stats().slotsMid, v: m.bytes(0)[2], dith: c(/:mid:fade$/), whole: c(/:mid$/) }; };
        const during = look2();
        lv.push(step(14 * 1.12, 30));             // (the fade over)
        const after = look2();
        lv.push(step(14 * 0.95, 30));             // (under the threshold, within the margin: stays middle)
        let flips = 0, last = m.level(0);
        for (let j = 0; j < 120; j++) { const L = step(14 * (1 + 0.08 * Math.sin(j * 1.3)), 1); if (L !== last) flips++; last = L; }
        lv.push(step(14 * 0.85, 30));             // (past the margin down: far again)
        lv.push(step(110 * 1.2, 30));             // (near)
        out.edge = { lv, flips, during, after };
        m.dispose();
      }
      // like with like: one ubiquitin at the middle level and at the near level against molInstanced's copy of the same
      // level, tinted the same, at the same place and turn: every pixel compared
      {
        const gl = r.getContext(), shot = o => { const s = new T.Scene(); s.add(o); r.render(s, cam); const a = new Uint8Array(640 * 400 * 4); gl.readPixels(0, 0, 640, 400, gl.RGBA, gl.UNSIGNED_BYTE, a); s.remove(o); return a; };
        const q = [0, 0, 0, 1]; MATHS.quat(MATHS.rng(2), q);
        const c = [0.66, 0.7, 0.76], mx = 0.76;
        look(0.1, 0.05, 0.9);
        out.like = [[1, 2], [2, 0]].map(([L, lod]) => {
          const m = MOLC.make(null, { kinds: [{ name: 'ubq', c }], n: 1, pos: new Float32Array([0.02, -0.01, 0]), quat: new Float32Array(q), scale: 0.012, px: L === 2 ? [1, 0.5] : [1e9, 1], fade: 0, renderer: r });
          m.update(0, cam);
          const inst = window.__T.molInstanced(null, 'ubq', { lod, count: 1, scale: 0.012 });
          inst.setAt(0, new T.Vector3(0.02, -0.01, 0), new T.Quaternion(q[0], q[1], q[2], q[3])); inst.mesh.setColorAt(0, new T.Color(c[0] / mx, c[1] / mx, c[2] / mx));
          const A = shot(m.group), B = shot(inst.mesh);
          let diff = 0, any = 0, most = 0, lit = 0;
          for (let i = 0; i < A.length; i += 4) { const d = Math.max(Math.abs(A[i] - B[i]), Math.abs(A[i + 1] - B[i + 1]), Math.abs(A[i + 2] - B[i + 2])); if (d > 2) diff++; if (d) any++; if (d > most) most = d; if (A[i] + A[i + 1] + A[i + 2] > 0) lit++; }
          const lv = m.level(0); m.dispose();
          return { L, lv, diff, any, most, lit };
        });
      }
      // a seek: a crowd settled at A, moved about, settled at A again; and a crowd made at A: the same buffers
      {
        const C = crowd(3000, 31), snap = m => {
          const parts = m.meshes().map(x => [x.name, x.count, Array.from(x.instanceMatrix.array.slice(0, 16 * x.count)).map(v => Math.round(v * 1e5)), x.geometry.attributes.aV ? Array.from(x.geometry.attributes.aV.array.slice(0, x.count)) : []]);
          const alpha = []; for (let i = 0; i < m.balls.col.length; i += 4) alpha.push(m.balls.col[i + 3]);
          return JSON.stringify([parts, alpha, Array.from(m.balls.ball.slice(0, 4000)).map(v => Math.round(v * 1e6)), m.stats().balls]);
        };
        const m1 = MOLC.make(null, Object.assign({ kinds, renderer: r }, C));
        look(0.3, 0.2, 1.4); m1.update(0, cam); const a = snap(m1);
        for (let f = 1; f < 90; f++) { look(0.3 + f * 0.01, 0.2, 1.4 - f * 0.008); m1.update(f / 60, cam); }
        const mid = m1.stats();
        look(0.3, 0.2, 1.4); m1.settle(cam); const b = snap(m1);
        const m2 = MOLC.make(null, Object.assign({ kinds, renderer: r }, C)); m2.update(0, cam); const c = snap(m2);
        out.seek = { ab: a === b, ac: a === c, mid, size: a.length };
        m1.dispose(); m2.dispose();
      }
      return out;
    }, KINDS);
    say(`MOLC: coarse balls a kind (tub, gapdh, actin, cam, ubq, fitted from the .mol files): ${mc.coarse.join(', ')}`);
    for (const g of mc.rungs) {
      const s = g.s;
      say(`MOLC ${g.n} molecules from ${g.d}: far ${s.far}, middle ${s.mid}, near ${s.near}; ${g.calls} draws, ${g.points} points, ${g.tris} triangles; settle ${g.settleMs.toFixed(1)} ms, a frame's slice ${g.frameMs.toFixed(2)} ms (headless)`);
      ok(g.calls === s.draws && g.tris === s.tris && g.points === s.balls, `MOLC ${g.n} from ${g.d}: the renderer counts its draws and triangles`, JSON.stringify(g));
      ok(s.mid <= 3000 && s.near <= 100 && s.tris <= 1000000 && s.far + s.mid + s.near === g.n && !g.over.length, `MOLC ${g.n} from ${g.d}: within drawlab's budgets (middle 3,000, near 100, a million triangles)`, JSON.stringify([s, g.over]));
    }
    const top = mc.rungs.find(g => g.n === 20000 && g.d === 4.2);
    ok(top && top.points === top.s.balls && top.s.balls > 6 * 20000, 'MOLC 20,000 far: every molecule\'s balls in one draw of points', JSON.stringify(top && [top.points, top.s.balls]));
    const inRung = mc.rungs.find(g => g.n === 3000 && g.d === 0.45);
    ok(inRung && inRung.s.near > 0 && inRung.s.mid > 0 && inRung.s.far > 0, 'MOLC 3,000 from inside: all three levels in use', JSON.stringify(inRung && inRung.s));
    const B = mc.budget;
    ok(B.s.near === 3 && B.s.mid === 60 && B.lo[2] >= B.hi[1] && B.lo[1] >= B.hi[0] && B.most[0] <= 3 && B.most[1] <= 60, 'MOLC: full levels hold their budgets (3 near, 60 middle), the largest on screen in each; never past them over 4 s of frames through the crowd (slots fading out counted)', JSON.stringify(B));
    ok(B.rest && B.rest.same && B.rest.stats, 'MOLC settled with full levels, the eye still: 60 frames change no level, threshold or fade (a full level that turns none away keeps its threshold)', JSON.stringify(B.rest));
    const TC = mc.trisCut;
    ok(TC.length === 3 && TC.every(c => c.s0[2] > 0.9 * c.budget.molTris && c.s0[2] <= c.budget.molTris && c.s0[1] > 0), 'MOLC crowds cut by molTris (60,000 and 30,000 triangles for 3,000; 20,000 for 400): settled to within 10 % of it, some near', JSON.stringify(TC));
    ok(TC.every(c => c.same && c.stats), 'MOLC settled where molTris cuts a level, the eye still: 120 frames change no level, threshold or fade (a copy kept past the cut under the sweep\'s line goes down at the settle; the middle\'s threshold does not rise for a near molecule its triangles could never let in)', JSON.stringify(TC));
    // (the triangles are not checked here: a molecule fading a level down holds both slots, its new one taken with no look
    // at molTris, so a crowd moving in goes a little past it for a fade's time, 3 % here; as it was before)
    ok(TC.every(c => c.kMost < 1000), 'MOLC moving into crowds cut by molTris: the thresholds stay bounded (the middle\'s rose to 12 million and past before)', JSON.stringify(TC));
    const E = mc.edge;
    ok(JSON.stringify(E.lv) === '[0,0,1,1,1,0,2]', 'MOLC at a boundary: far under it, far just past it (the margin), middle past the margin, still middle just under, far past the margin down, near when large', JSON.stringify(E.lv));
    ok(E.flips === 0, 'MOLC at a boundary: no flip in 120 frames of the eye swaying 8 % either side of it', E.flips);
    const D1 = E.during, D2 = E.after;
    ok(D1.fading === 1 && D1.copies === 1 && D1.ball >= 1 && D1.ball <= 127 && D1.v === 255 - D1.ball && D1.dith === 1 && D1.whole === 0 && D2.fading === 0 && D2.ball === 0 && D2.copies === 1 && D2.v === 255 && D2.dith === 0 && D2.whole === 1,
      'MOLC cross-fade: while it fades its balls show b/128 of the pattern and its surface (in the dithered copy) the rest (255 - b); then the surface alone, in the whole copy', JSON.stringify([D1, D2]));
    for (const x of mc.like) say(`MOLC ${x.L === 1 ? 'middle' : 'near'} level against molInstanced's level ${x.L === 1 ? 2 : 0}: ${x.lit} pixels drawn, ${x.any} differ at all, by at most ${x.most} of 255`);
    for (const x of mc.like) ok(x.lv === x.L && x.lit > 2000 && x.diff === 0, `MOLC ${x.L === 1 ? 'middle' : 'near'} level against molInstanced's level ${x.L === 1 ? 2 : 0} copy: ${x.lit} pixels drawn, ${x.diff} differ by more than 2 of 255 (${x.any} at all, by at most ${x.most})`, JSON.stringify(x));
    ok(mc.seek.ab && mc.seek.ac, 'MOLC seek: settled at a view again, the same buffers as before and as a crowd made there', JSON.stringify(mc.seek));
    // ---- LABELD: 300 labels sent a slice at a time, its draws, a page with none on show, a label painted again wider; its
    // pixels against a sprite each (the engine's labelSprite) of the same pictures
    const lb = await page.evaluate(wantPics => {
      const { THREE: T, GL, LABELD, DRAW, MATHS } = window.__T, r = GL.renderer, gl = r.getContext(), out = {};
      const up = { full: 0, empty: 0, sub: [] }, ti = gl.texImage2D.bind(gl), ts = gl.texSubImage2D.bind(gl);
      gl.texImage2D = (...a) => { if (a.length >= 9) { if (a[8] == null) up.empty++; else up.full++; } else up.full++; return ti(...a); };
      // (r187 makes a page whose source holds no data with texStorage2D, its levels and no pixels: made empty too)
      if (gl.texStorage2D) { const tS = gl.texStorage2D.bind(gl); gl.texStorage2D = (...a) => { up.empty++; return tS(...a); }; }
      gl.texSubImage2D = (...a) => { const s = a.length === 7 ? a[6] : null; up.sub.push(s ? s.width * s.height : a[4] * a[5]); return ts(...a); };
      const scene = new T.Scene(), cam = new T.PerspectiveCamera(50, 640 / 400, 0.05, 50);
      cam.position.set(0, 0, 3); cam.lookAt(0, 0, 0); cam.updateMatrixWorld();
      const N = 300, rn = MATHS.rng(17), lab = LABELD.make({ n: N, h: 0.06, renderer: r });
      scene.add(lab.group);
      for (let i = 0; i < N; i++) lab.add(i % 3 ? ['Node ' + (i + 1), i % 2 ? 'a hub' : '', ['', 'cyn', 'amb', 'mag'][i % 4]] : 'Label ' + i, rn() * 3 - 1.5, rn() * 2 - 1, rn() * 0.5);
      out.drawsBefore = (r.render(scene, cam), r.info.render.calls);
      let slices = 0, worst = 0;
      const kinds = [];   // (each slice's time and what it did: a page made, labels painted, the smaller levels made)
      while (lab.pending()) {
        const s0 = lab.stats(), t0 = performance.now(); lab.prep(2); const dt = performance.now() - t0, s1 = lab.stats();
        worst = Math.max(worst, dt); kinds.push([dt, s1.pages - s0.pages, s1.painted - s0.painted, s1.mips - s0.mips]);
        r.render(scene, cam); if (++slices > 2000) break;
      }
      out.slices = slices; out.worst = worst; out.long = kinds.sort((a, b) => b[0] - a[0]).slice(0, 3); out.up = { full: up.full, empty: up.empty, n: up.sub.length, most: Math.max(...up.sub) };
      r.render(scene, cam); out.all = { calls: r.info.render.calls, tris: r.info.render.triangles, s: lab.stats() };
      // every label of the first page hidden: that page not drawn
      const p0 = lab.objects()[0], idx = p0.geometry.index.array, on0 = new Set();
      for (let k = 0; k < p0.geometry.drawRange.count; k += 6) on0.add(idx[k] / 4);
      for (const i of on0) lab.alpha(i, 0);
      r.render(scene, cam); out.hid = { calls: r.info.render.calls, s: lab.stats(), page0: p0.visible, n0: on0.size };
      for (const i of on0) lab.alpha(i, 1);
      // a label painted again, much wider: out of its page's draw, once in another place
      const j = [...on0][3];
      lab.text(j, ['A label painted again with many more words than before', 'and a second part', 'grn']); lab.finish();
      let seen = 0; for (const P of lab.objects()) { const a = P.geometry.index.array; for (let k = 0; k < P.geometry.drawRange.count; k += 6) if (a[k] / 4 === j) seen++; }
      r.render(scene, cam); out.again = { seen, calls: r.info.render.calls, s: lab.stats() };
      out.DRAW = { labelSprites: DRAW.labelSprites, labelsBatch: DRAW.labelsBatch };
      out.over = [lab.over(), (() => { const x = LABELD.make({ n: 5, budget: { labelsBatch: 3 } }); for (let i = 0; i < 5; i++) x.add('x', 0, 0, 0); x.finish(); return x.over(); })()];
      lab.dispose();
      // like with like: 24 labels apart from each other, as LABELD draws them and as a sprite each from the same pictures
      const pics = [], pts = [];
      for (let i = 0; i < 24; i++) { const cv = document.createElement('canvas'); LABELD.paint(cv, ['Node ' + (i * 7 + 3), i % 2 ? 'small' : '', ['', 'cyn', 'amb', 'grn'][i % 4]]); pics.push(cv); pts.push([-1.55 + (i % 4) * 0.8, 0.9 - Math.floor(i / 4) * 0.36, 0]); }
      const H = 0.12, px = sc => { r.setClearColor(0x000000, 1); r.render(sc, cam); const a = new Uint8Array(640 * 400 * 4); gl.readPixels(0, 0, 640, 400, gl.RGBA, gl.UNSIGNED_BYTE, a); return a; };
      const s1 = new T.Scene(), s2 = new T.Scene(), b = LABELD.make({ n: 24, h: H, renderer: r });
      pics.forEach((cv, i) => {
        const tex = new T.CanvasTexture(cv); tex.anisotropy = 4;
        const sp = new T.Sprite(new T.SpriteMaterial({ map: tex, transparent: true, depthTest: false, depthWrite: false })), a = cv.width / cv.height;
        sp.renderOrder = 10; sp.center.set(-0.35 / a, 0.5); sp.scale.set(a * H, H, 1); sp.position.set(...pts[i]); s1.add(sp);
        b.add(cv, ...pts[i]);
      });
      b.finish(); s2.add(b.group);
      const cmp = (A, B) => {
        let lit = 0, any = 0, big = 0, most = 0;
        for (let i = 0; i < A.length; i += 4) {
          const d = Math.max(Math.abs(A[i] - B[i]), Math.abs(A[i + 1] - B[i + 1]), Math.abs(A[i + 2] - B[i + 2]));
          if (A[i] + A[i + 1] + A[i + 2] > 0 || B[i] + B[i + 1] + B[i + 2] > 0) lit++;
          if (d) any++; if (d > 16) big++; if (d > most) most = d;
        }
        return { lit, any, big, most };
      };
      // (at 3 units the labels are about 20 px high: the pictures' smaller levels; close, a picture's own pixels or more)
      const A = px(s1), B = px(s2);
      out.like = Object.assign(cmp(A, B), { calls: (r.render(s2, cam), r.info.render.calls) });
      const cam0 = cam.clone(); cam.position.set(-1.25, 0.9, 0.55); cam.lookAt(-1.25, 0.9, 0); cam.updateMatrixWorld();
      out.near = cmp(px(s1), px(s2));
      cam.copy(cam0); cam.updateMatrixWorld();
      // (with --pics: both pictures, upright)
      if (wantPics) out.imgs = [A, B].map(a => { const c = document.createElement('canvas'); c.width = 640; c.height = 400; const x = c.getContext('2d'), d = x.createImageData(640, 400); for (let y = 0; y < 400; y++) d.data.set(a.subarray((399 - y) * 2560, (400 - y) * 2560), y * 2560); x.putImageData(d, 0, 0); return c.toDataURL('image/png'); });
      b.dispose();
      gl.texImage2D = ti; gl.texSubImage2D = ts;
      return out;
    }, !!PICS);
    if (PICS && lb.imgs) { fs.mkdirSync(PICS, { recursive: true }); lb.imgs.forEach((u, i) => fs.writeFileSync(path.join(PICS, ['labels-sprites.png', 'labels-labeld.png'][i]), Buffer.from(u.split(',')[1], 'base64'))); }
    say(`LABELD: 300 labels sent in ${lb.slices} slices of 2 ms (the longest ${lb.worst.toFixed(1)} ms, headless), ${lb.up.n} rectangles sent (the largest ${lb.up.most} pixels), ${lb.up.empty} pages made empty; ${lb.all.calls} draws, ${lb.all.tris} triangles; ${lb.all.s.pages} pages`);
    say(`LABELD: the three longest slices (ms, pages made, labels painted, pages' levels made): ${lb.long.map(k => `${k[0].toFixed(1)} ${k[1]} ${k[2]} ${k[3]}`).join('; ')}`);
    ok(lb.drawsBefore === 0 && lb.slices > 1 && lb.worst < 40 && lb.all.s.painted === 300 && lb.all.s.waiting === 0, 'LABELD: nothing drawn before a label is painted; 300 painted in slices of 2 ms, none of them long', JSON.stringify([lb.drawsBefore, lb.slices, lb.worst]));
    ok(lb.up.full === 0 && lb.up.empty === lb.all.s.pages && lb.up.n === 300 && lb.up.most <= 2048 * 64, 'LABELD: each label\'s rectangle sent alone (no page\'s pixels sent whole: each page made empty)', JSON.stringify(lb.up));
    ok(lb.all.calls === lb.all.s.draws && lb.all.s.draws === lb.all.s.pages && lb.all.tris === 600, 'LABELD: a draw a page, two triangles a label, as the renderer counts them', JSON.stringify(lb.all));
    ok(!lb.hid.page0 && lb.hid.calls === lb.all.calls - 1 && lb.hid.s.draws === lb.all.s.draws - 1, `LABELD: a page whose ${lb.hid.n0} labels are all hidden is not drawn`, JSON.stringify(lb.hid));
    ok(lb.again.seen === 1 && lb.again.s.labels === 300 && lb.again.s.painted === 300, 'LABELD: a label painted again wider leaves its old place\'s draw and is drawn once, in a new place', JSON.stringify(lb.again));
    ok(lb.DRAW.labelSprites === 20 && lb.DRAW.labelsBatch === 200 && lb.over[0].length === 1 && lb.over[1].length === 1, 'LABELD: its numbers in DRAW (sprites past 20, the batch 200), over() names a batch past them', JSON.stringify([lb.DRAW, lb.over]));
    say(`LABELD against a sprite each (labelSprite's way) of the same 24 pictures: ${lb.like.lit} pixels drawn, ${lb.like.any} differ at all, ${lb.like.big} by more than 16, by at most ${lb.like.most} of 255; ${lb.like.calls} draw`);
    say(`LABELD against the sprites close up (a label larger than its picture): ${lb.near.lit} pixels drawn, ${lb.near.any} differ at all, ${lb.near.big} by more than 16, by at most ${lb.near.most} of 255`);
    // (far, each sprite's own smaller levels (its picture's size halved, rounded down) and the page's (a 2,048 square's,
    // the picture at a multiple of 16 px) average their pixels a little differently: the glyphs' edges differ, as drawlab's
    // own batch did against the sprites (src/README.md); close, the same pixels)
    ok(lb.like.lit > 15000 && lb.like.big < 0.1 * lb.like.lit && lb.like.calls === 1, 'LABELD: the sprites\' look far off (pixels apart by more than 16 of 255 under 10 % of those drawn), in one draw', JSON.stringify(lb.like));
    ok(lb.near.lit > 20000 && lb.near.big < 0.01 * lb.near.lit, 'LABELD: the sprites\' look close up (pixels apart by more than 16 of 255 under 1 % of those drawn)', JSON.stringify(lb.near));
    // ---- the fix round of step 10: MOLC's forced level, a kind with no surface, a threshold of 0, a fade turned round,
    // moved() a slice a frame; BALLD's colour spans sent a window at a time; LABELD's page made ahead in a slice of its
    // own, labels hidden until the smaller levels hold them, places let go and taken again, a width kept, a large canvas
    // scaled down, the order farthest first
    const fx = await page.evaluate(KINDS => {
      const { THREE: T, GL, MOLC, BALLD, LABELD, MOLS, MATHS, pend } = window.__T, r = GL.renderer, gl = r.getContext(), out = {};
      const kinds = KINDS.map(k => ({ name: k[0], c: k[1] }));
      const cam = new T.PerspectiveCamera(50, 640 / 400, 0.01, 50), look = (x, y, z) => { cam.position.set(x, y, z); cam.lookAt(0, 0, 0); cam.updateMatrixWorld(); };
      const crowd = (n, seed, nk) => {
        const rn = MATHS.rng(seed), kind = new Uint8Array(n), pos = new Float32Array(3 * n), quat = new Float32Array(4 * n), q = [0, 0, 0, 1];
        for (let i = 0; i < n; i++) { let x, y, z; do { x = rn() * 2 - 1; y = rn() * 2 - 1; z = rn() * 2 - 1; } while (x * x + y * y + z * z > 0.81); pos.set([x, y, z], 3 * i); kind[i] = Math.floor(rn() * nk); MATHS.quat(rn, q); quat.set(q, 4 * i); }
        return { n, kind, pos, quat, scale: 0.0011 };
      };
      // a kind whose model is not loaded ('nope'), its own balls given: forced middle, and px [0, 0] as drawlab's near was
      const kinds6 = kinds.concat([{ name: 'nope', c: [0.9, 0.2, 0.2], balls: [[0, 0, 0, 5], [5, 0, 0, 4]] }]);
      const C = crowd(300, 91, 6), nope = Array.from(C.kind).filter(k => k === 5).length;
      look(0.3, 0.2, 2);
      const f1 = MOLC.make(null, Object.assign({ kinds: kinds6, level: 1, fade: 0, budget: { molMid: 1e9, molTris: 1e9 }, renderer: r }, C));
      f1.update(0, cam); const s1 = f1.stats();
      for (let f = 1; f <= 30; f++) { look(0.3 - f * 0.01, 0.2, 2 - f * 0.06); f1.update(f / 60, cam); }
      out.forced = { s1, s2: f1.stats(), nope };
      f1.dispose();
      const z0 = MOLC.make(null, Object.assign({ kinds: kinds6, px: [0, 0], fade: 0, budget: { molNear: 1e9, molTris: 1e9 }, renderer: r }, C));
      look(0.3, 0.2, 2); z0.update(0, cam); for (let f = 1; f <= 30; f++) z0.update(f / 60, cam);
      out.zero = { s: z0.stats(), nope };
      z0.dispose();
      // a fade turned round: one ubiquitin made middle (a fade starts), then back under the margin two frames later
      {
        const m = MOLC.make(null, { kinds: [{ name: 'ubq', c: [0.66, 0.7, 0.76] }], n: 1, scale: 0.01, renderer: r });
        const R = Math.max(MOLS.m.ubq.head.radius, ...window.__T.molCoarse(MOLS.m.ubq).map(b => Math.hypot(b[0], b[1], b[2]) + b[3])) * 0.01;
        const pk = r.getDrawingBufferSize(new T.Vector2()).y / 2 * cam.projectionMatrix.elements[5], at = p => R * pk / p + R * 0.5;
        let t = 0; const step = (p, k) => { for (let j = 0; j < k; j++) { t += 1 / 60; look(0, 0, at(p)); m.update(t, cam); } };
        m.settle((look(0, 0, at(10)), cam));
        step(14 * 1.12, 1); step(14 * 1.12, 6);
        const mid = () => m.bytes(0)[2];
        const b0 = m.balls.col[3], v0 = mid();
        step(14 * 0.85, 1); const back = { lv: m.level(0), fading: m.stats().fading };
        step(14 * 0.85, 1); const b1 = m.balls.col[3], v1 = mid();
        step(14 * 0.85, 40);
        out.turn = { b0, v0, back, b1, v1, end: { lv: m.level(0), fading: m.stats().fading, ball: m.balls.col[3], copies: mid() } };
        m.dispose();
      }
      // moved(): 20,000 molecules shifted, placed again a slice a frame (moveMs 0.2); then the same balls, and the same
      // middle copies' matrices (forced middle: no sweep), as a crowd made where they now are
      {
        const C2 = crowd(20000, 92, 5), o = { kinds, level: 1, fade: 0, moveMs: 0.2, budget: { molMid: 1e9, molTris: 1e9 }, renderer: r };
        const m1 = MOLC.make(null, Object.assign({}, o, C2)); look(0.3, 0.2, 2); m1.update(0, cam);
        for (let i = 0; i < C2.pos.length; i += 3) C2.pos[i] += 0.01;
        m1.moved(); const before = m1.stats().moving;
        m1.update(1 / 60, cam); const one = m1.stats().moving;
        let frames = 1; while (m1.stats().moving && frames < 5000) { m1.update(++frames / 60, cam); }
        const m2 = MOLC.make(null, Object.assign({}, o, C2)); m2.update(0, cam);
        const mats = m => m.meshes().map(x => Array.from(x.instanceMatrix.array.slice(0, 16 * x.count)).map(v => Math.round(v * 1e5)).join()).join('|');
        const balls = m => Array.from(m.balls.ball).map(v => Math.round(v * 1e6)).join();
        out.moved = { before, one, frames, ballsSame: balls(m1) === balls(m2), matsSame: mats(m1) === mats(m2), mid: m1.stats().mid };
        m1.dispose(); m2.dispose();
      }
      // BALLD: two colour spans far apart, kept (later) and sent a window at a time
      {
        const b = BALLD.make({ n: 100000, renderer: r }), ca = b.objects()[0].geometry.attributes.aCol;
        const sc = new T.Scene(); sc.add(b.group); look(0, 0, 3); r.render(sc, cam);
        b.tinted(10, 2, true); b.tinted(90000, 3, true);
        const w0 = b.waiting(); b.send(16384); const r1 = Object.assign(pend(ca), { waiting: b.waiting() });
        r.render(sc, cam); b.send(16384); const r2 = Object.assign(pend(ca), { waiting: b.waiting() });
        r.render(sc, cam);
        out.spans = { w0, r1, r2 };
        b.dispose();
      }
      // BALLD: a way built and then hidden, its buffer told of every move while another way draws (r187 keeps the ranges of
      // a buffer it does not draw: three-compat.js folds the list past 16); shown again, everything sent, nothing left
      {
        const b = BALLD.make({ n: 1000, renderer: r }), sc = new T.Scene(); sc.add(b.group); look(0, 0, 3);
        r.render(sc, cam); b.way('ico20'); r.render(sc, cam);
        const hid = b.objects().find(x => /:imp$/.test(x.name)).geometry.attributes.position.data, n = () => (hid.updateRanges ? hid.updateRanges.length : hid.updateRange.count < 0 ? 0 : 1);
        let most = 0;
        for (let f = 0; f < 100; f++) { b.moved((f * 37) % 990, 3); r.render(sc, cam); most = Math.max(most, n()); }
        b.way('imp'); r.render(sc, cam);
        out.hidden = { most, after: n(), err: gl.getError() };
        b.dispose();
      }
      // LABELD: its first slice makes the page and paints nothing; painted labels hidden until the smaller levels are made
      {
        const sc = new T.Scene(), lab = LABELD.make({ n: 40, renderer: r, mipEvery: 100 }); sc.add(lab.group); look(0, 0, 3);
        for (let i = 0; i < 30; i++) lab.add('Label ' + i, (i % 6) * 0.4 - 1, Math.floor(i / 6) * 0.3 - 0.6, -i * 0.05);
        lab.prep(5); const a = lab.stats();
        lab.prep(0.001); const b = lab.stats();
        r.render(sc, cam); const hidden = { calls: r.info.render.calls };
        lab.finish(); r.render(sc, cam); const shown = { calls: r.info.render.calls, s: lab.stats() };
        // a place let go, and taken again; a width kept; a canvas higher than a row scaled down
        lab.text(0, 'Label 0 with many more words than it had'); lab.finish(); const free1 = lab.stats().free;
        const k = lab.add('ab', 0, 0, 0); lab.finish(); const free2 = lab.stats().free;
        const w = lab.add('n = 1', 0, 0.1, 0, 1, 600); lab.finish(); lab.text(w, 'n = 123,456'); lab.finish(); const free3 = lab.stats().free;
        const big = document.createElement('canvas'); big.width = 900; big.height = 300; big.getContext('2d').fillRect(0, 0, 900, 300);
        while (gl.getError()) {}
        lab.add(big, 0, -0.1, 0); lab.finish(); const err = gl.getError();
        r.render(sc, cam);
        // the order: farthest first on each page, once the eye has moved; not sorted again for a still eye
        const s1 = lab.sort(cam), s2 = lab.sort(cam), P = lab.objects()[0], idx = P.geometry.index.array;
        const d = []; for (let q = 0; q < P.geometry.drawRange.count; q += 6) { const i = idx[q] / 4, x = P.geometry.attributes.position.array; d.push(Math.hypot(x[12 * i] - 0, x[12 * i + 1] - 0, x[12 * i + 2] - 3)); }
        out.lab = { a, b, hidden, shown, free1, free2, free3, k, err, s1, s2, sorted: d.every((v, q) => q === 0 || v <= d[q - 1] + 1e-6), n: d.length };
        lab.dispose();
      }
      return out;
    }, KINDS);
    {
      const F = fx.forced, Z = fx.zero, U = fx.turn, M = fx.moved, S = fx.spans, Lb = fx.lab;
      ok(F.s1.mid === 300 - F.nope && F.s1.far === F.nope && F.s1.balls > 0 && F.s1.kN === 1 && F.s1.kM === 1 && JSON.stringify(F.s2) === JSON.stringify(F.s1), `MOLC forced middle: every molecule of a loaded kind middle, the ${F.nope} of a kind with no surface far, the thresholds untouched, nothing changed by 30 frames of a moving eye`, JSON.stringify(F));
      ok(Z.s.near === 300 - Z.nope && Number.isFinite(Z.s.kN) && Number.isFinite(Z.s.kM), 'MOLC px [0, 0] with a kind with no surface: every loaded one near after 30 frames, the thresholds finite (no 0 / 0)', JSON.stringify(Z));
      ok(U.back.lv === 0 && U.back.fading === 1 && U.b0 >= 1 && U.b0 <= 127 && U.v0 === 255 - U.b0 && U.b1 >= 1 && U.b1 <= 127 && Math.abs(U.b1 - U.b0) <= 12 && U.v1 === 255 - U.b1 && U.end.lv === 0 && U.end.fading === 0 && U.end.ball === 255 && U.end.copies === -1,
        'MOLC: a molecule that turns back during its fade turns the fade round from where it stands, each look keeping its half of the pattern (the far balls\' byte under 128 before and after, no jump, no flicker), then ends far', JSON.stringify(U));
      ok(M.before === 20000 && M.one > 0 && M.one < 20000 && M.frames > 2 && M.ballsSame && M.matsSame && M.mid > 0, `MOLC moved(): 20,000 placed again a slice a frame (${M.frames} frames of 0.2 ms), then the same balls and middle copies as a crowd made there`, JSON.stringify(M));
      ok(S.w0 === 2 && S.r1.waiting === 1 && S.r1.offset === 40 && S.r1.count === 8 && S.r2.waiting === 0 && S.r2.offset === 360000 && S.r2.count === 12, 'BALLD tinted(..., true) and send(): two spans far apart sent one a frame, never the whole array between them', JSON.stringify(S));
      ok(fx.hidden.most >= 1 && fx.hidden.most <= 17 && fx.hidden.after === 0 && fx.hidden.err === 0, `BALLD: a hidden way told of 100 moves while another draws keeps at most 17 ranges (${fx.hidden.most}), all sent when it is shown again, no GL error`, JSON.stringify(fx.hidden));
      ok(Lb.a.painted === 0 && Lb.a.pages === 1 && Lb.b.painted > 0 && Lb.hidden.calls === 0 && Lb.shown.calls === 1 && Lb.shown.s.mips >= 1, 'LABELD: the first slice makes the page and paints nothing; labels painted stay hidden until the page\'s smaller levels are made', JSON.stringify([Lb.a, Lb.b, Lb.hidden, Lb.shown]));
      ok(Lb.free1 === 1 && Lb.free2 === 0 && Lb.free3 === 0, 'LABELD: a place let go by a label painted wider is taken by the next that fits; a label given a width keeps its place as its words grow', JSON.stringify([Lb.free1, Lb.free2, Lb.free3]));
      ok(Lb.err === 0, 'LABELD: a canvas of 900 x 300 scaled down into a row, no GL error', Lb.err);
      ok(Lb.s1 === true && Lb.s2 === false && Lb.sorted && Lb.n > 30, 'LABELD sort(): a page\'s labels farthest first, not sorted again for a still eye', JSON.stringify([Lb.s1, Lb.s2, Lb.sorted, Lb.n]));
    }
    // ---- the second look at step 10's fix round: MOLC's far bytes sent a window a frame while hundreds of molecules fade
    // across the array (a copy of what the card holds kept from each update's range: no hole ever, how late a byte comes);
    // moved() then count(): the settle places first; BALLD's send with spans coming every frame on both sides of where it
    // stopped (none waits long), and a span longer than the window; LABELD: no page made before a label needs it, a still
    // eye sorting again after a label moved, a label in a place let go drawn as one in a place of its own, and a lost and
    // restored context (every label painted again, nothing left listening on the canvas)
    const f2 = await page.evaluate(async KINDS => {
      const { THREE: T, GL, MOLC, BALLD, LABELD, MATHS, pend } = window.__T, r = GL.renderer, gl = r.getContext(), out = {};
      const kinds = KINDS.map(k => ({ name: k[0], c: k[1] }));
      const cam = new T.PerspectiveCamera(50, 640 / 400, 0.01, 50), look = (x, y, z) => { cam.position.set(x, y, z); cam.lookAt(0, 0, 0); cam.updateMatrixWorld(); };
      const crowd = (n, seed) => {
        const rn = MATHS.rng(seed), kind = new Uint8Array(n), pos = new Float32Array(3 * n), quat = new Float32Array(4 * n), q = [0, 0, 0, 1];
        for (let i = 0; i < n; i++) { let x, y, z; do { x = rn() * 2 - 1; y = rn() * 2 - 1; z = rn() * 2 - 1; } while (x * x + y * y + z * z > 0.81); pos.set([x, y, z], 3 * i); kind[i] = Math.floor(rn() * 5); MATHS.quat(rn, q); quat.set(q, 4 * i); }
        return { n, kind, pos, quat, scale: 0.0011 };
      };
      // (the share of the dither pattern a byte shows: the 16 thresholds of the 4 x 4 pattern, as balHide reads them)
      const D16 = Array.from({ length: 16 }, (_, k) => k / 16 + 1 / 32);
      const shows = (v, d) => (v < 0 || v < 0.5 ? false : v > 254.5 ? true : v < 127.5 ? d < v / 128 : d >= (255 - v) / 128);
      {
        const C = crowd(3000, 51), m = MOLC.make(null, Object.assign({ kinds, renderer: r, send: 4096 }, C));
        const ca = m.balls.objects()[0].geometry.attributes.aCol, card = new Uint8Array(m.balls.col.length);
        let ver = -1, t = 0;
        // (what the card holds after each update: the range three.js would hand over, then the range started afresh, as its
        // upload does)
        const upload = () => {
          if (ca.version !== ver) { ver = ca.version; const u = pend(ca); if (u.count < 0) card.set(m.balls.col); else card.set(m.balls.col.subarray(u.offset, u.offset + u.count), u.offset); }
          ca.clearUpdateRanges();
          for (const x of m.meshes()) { x.instanceMatrix.clearUpdateRanges(); if (x.geometry.attributes.aV) x.geometry.attributes.aV.clearUpdateRanges(); }
        };
        const firstOf = new Int32Array(3000);   // (each molecule's first ball, from the far balls' own layout: the crowd's order)
        { let b = 0; const nb = kinds.map(k => window.__T.molCoarse(window.__T.MOLS.m[k.name]).length); for (let i = 0; i < 3000; i++) { firstOf[i] = b; b += nb[C.kind[i]]; } }
        let holes = 0, wrong = 0, most = 0, late = 0, lateMost = 0, frames = 0;
        const lag = new Int32Array(3000);
        const frame = () => {
          t += 1 / 60; m.update(t, cam); upload(); frames++;
          const s = m.stats(); if (s.fading > most) most = s.fading;
          for (let i = 0; i < 3000; i++) {
            const B = m.bytes(i), c = card[4 * firstOf[i] + 3];
            if (B[1] !== c) wrong++;
            if (D16.some(d => !shows(c, d) && !shows(B[2], d) && !shows(B[3], d))) holes++;
            if (B[0] !== B[1]) { lag[i]++; if (lag[i] > lateMost) lateMost = lag[i]; late++; } else lag[i] = 0;
          }
        };
        look(0.2, 0.15, 4.2); m.settle(cam); upload();
        const s0 = m.stats();
        look(0.05, 0.04, 0.45); for (let f = 0; f < 60; f++) frame();
        const s1 = m.stats();
        look(0.2, 0.15, 4.2); for (let f = 0; f < 90; f++) frame();
        const s2 = m.stats();
        out.fades = { s0: [s0.far, s0.mid, s0.near], s1: [s1.far, s1.mid, s1.near], s2: [s2.far, s2.mid, s2.near, s2.fading, s2.waiting], most, holes, wrong, late, lateMost, frames, balls: s0.balls };
        m.dispose();
      }
      // moved(), then count(): the next update places every moved molecule before it settles, as a crowd made there
      {
        const C = crowd(3000, 52), o = { kinds, renderer: r, moveMs: 0.01 };
        const m1 = MOLC.make(null, Object.assign({}, o, C)); look(0.2, 0.15, 1.2); m1.update(0, cam);
        for (let i = 0; i < C.pos.length; i += 3) C.pos[i + 1] += 0.02;
        m1.moved(); m1.count(3000); m1.update(1 / 60, cam);
        const m2 = MOLC.make(null, Object.assign({}, o, C)); m2.update(0, cam);
        const balls = m => Array.from(m.balls.ball).map(v => Math.round(v * 1e6)).join(), lv = m => Array.from({ length: 3000 }, (_, i) => m.level(i)).join('');
        out.recount = { moving: m1.stats().moving, balls: balls(m1) === balls(m2), levels: lv(m1) === lv(m2), mid: m1.stats().mid };
        m1.dispose(); m2.dispose();
      }
      // BALLD's send: five spans a frame at random places for 120 frames, then none; each span's wait counted until a range
      // handed over covers it; then one span longer than the window
      {
        const N = 100000, b = BALLD.make({ n: N, renderer: r }), ca = b.objects()[0].geometry.attributes.aCol, rn = MATHS.rng(8);
        const open = []; let worst = 0, served = 0, f = 0, behind = 0, last = 0;
        const step = () => {
          b.send(16384); const u = pend(ca), lo = u.count < 0 ? 0 : u.offset / 4, hi = u.count < 0 ? 0 : (u.offset + u.count) / 4;
          if (u.count >= 0 && lo < last) behind++;
          if (u.count >= 0) last = lo;
          for (let k = open.length - 1; k >= 0; k--) { const s = open[k]; if (s[0] >= lo && s[1] <= hi) { worst = Math.max(worst, f - s[2]); served++; open.splice(k, 1); } }
          ca.clearUpdateRanges(); f++;
        };
        for (; f < 120;) { for (let k = 0; k < 5; k++) { const a = Math.floor(rn() * (N - 10)), c = 1 + Math.floor(rn() * 9); b.tinted(a, c, true); open.push([a, a + c, f]); } step(); }
        let drain = 0; while (b.waiting() && drain < 100) { step(); drain++; }
        b.tinted(1000, 40000, true); b.send(16384); const big = Object.assign(pend(ca), { waiting: b.waiting() });
        out.send = { worst, served, open: open.length, drain, behind, big };
        b.dispose();
      }
      // LABELD: 128 pictures of 500 x 56, four to a row of a 2,048 page: one page, not two, though the last row was reached
      {
        const lab = LABELD.make({ n: 130, renderer: r }), cvs = [];
        for (let i = 0; i < 129; i++) { const c = document.createElement('canvas'); c.width = 500; c.height = 56; c.getContext('2d').fillRect(0, 0, 500, 56); cvs.push(c); }
        for (let i = 0; i < 128; i++) lab.add(cvs[i], i * 0.01, 0, 0);
        let k = 0; while (!lab.prep(1) && k < 2000) k++;
        const one = lab.stats();
        lab.add(cvs[128], 0, 0, 0); k = 0; while (!lab.prep(1) && k < 2000) k++;
        out.ahead = { one: [one.pages, one.painted], two: [lab.stats().pages, lab.stats().painted] };
        lab.dispose();
      }
      // LABELD sort: a still eye sorts again once a label has moved (the near one moved far: drawn first now), else not
      {
        const lab = LABELD.make({ n: 10, renderer: r });
        for (let i = 0; i < 10; i++) lab.add('L' + i, 0, 0, -i * 0.1);
        lab.finish(); look(0, 0, 3);
        const a = lab.sort(cam), b2 = lab.sort(cam);
        lab.move(0, 0, 0, -5); const c = lab.sort(cam), d = lab.sort(cam);
        const P = lab.objects()[0], idx = P.geometry.index.array;
        out.sort = { a, b: b2, c, d, first: idx[0] / 4 };
        lab.dispose();
      }
      // LABELD: a label in a place let go (wider, its old picture's pixels there before) drawn as the same label alone in a
      // part of its own: every pixel compared
      {
        const H = 0.3, shot = o => { const sc = new T.Scene(); sc.add(o); r.render(sc, cam); const a = new Uint8Array(640 * 400 * 4); gl.readPixels(0, 0, 640, 400, gl.RGBA, gl.UNSIGNED_BYTE, a); sc.remove(o); return a; };
        look(0, 0, 1.5);
        const A = LABELD.make({ n: 4, h: H, renderer: r });
        A.add(['Label with a good many words', 'here', 'amb'], -0.3, 0, 0, 0); A.add('Other', -0.3, 0.3, 0, 0); A.finish();
        A.text(0, ['Label with a good many more words than before', 'here', 'amb']); A.finish();
        const freeA = A.stats().free, k = A.add('ab', -0.3, -0.05, 0, 1); A.finish();
        const B = LABELD.make({ n: 1, h: H, renderer: r }); B.add('ab', -0.3, -0.05, 0, 1); B.finish();
        const pa = shot(A.group), pb = shot(B.group);
        let lit = 0, diff = 0, most = 0;
        for (let i = 0; i < pa.length; i += 4) { const d = Math.max(Math.abs(pa[i] - pb[i]), Math.abs(pa[i + 1] - pb[i + 1]), Math.abs(pa[i + 2] - pb[i + 2])); if (d > 2) diff++; if (d > most) most = d; if (pb[i] + pb[i + 1] + pb[i + 2] > 0) lit++; }
        out.reuse = { freeA, freeAfter: A.stats().free, k, lit, diff, most };
        A.dispose(); B.dispose();
      }
      // LABELD: the context lost and restored (WEBGL_lose_context): the part finds out at its next draw, paints every label
      // again, and draws what it drew before; the canvas holds no listener of its own
      {
        const added = []; const el = r.domElement, add0 = el.addEventListener;
        el.addEventListener = function (type, fn, o) { added.push(type); return add0.call(this, type, fn, o); };
        const sc = new T.Scene(), lab = LABELD.make({ n: 20, h: 0.12, renderer: r }); sc.add(lab.group); look(0, 0, 2);
        for (let i = 0; i < 20; i++) lab.add('Label ' + i, (i % 4) * 0.4 - 0.7, Math.floor(i / 4) * 0.2 - 0.4, 0);
        lab.finish();
        const px = () => { r.render(sc, cam); const a = new Uint8Array(640 * 400 * 4); gl.readPixels(0, 0, 640, 400, gl.RGBA, gl.UNSIGNED_BYTE, a); let lit = 0; for (let i = 0; i < a.length; i += 4) if (a[i] + a[i + 1] + a[i + 2] > 30) lit++; return lit; };
        const before = px(), own = added.length;
        const ext = gl.getExtension('WEBGL_lose_context'), ev = type => new Promise(res => { const f = () => { el.removeEventListener(type, f); res(true); }; el.addEventListener(type, f); setTimeout(() => res(false), 5000); });
        let after = -1, pend = -1, done = -1; const evs = [];
        if (ext) {
          const lost = ev('webglcontextlost'); ext.loseContext(); evs.push(await lost);
          await new Promise(res => setTimeout(res, 200));
          // (the restore comes with a later frame: frames asked for while it waits)
          let back = false; ev('webglcontextrestored').then(v => { back = v; }); ext.restoreContext();
          for (let k = 0; k < 50 && !back; k++) await new Promise(res => requestAnimationFrame(() => setTimeout(res, 100)));
          evs.push(back);
          r.render(sc, cam); pend = lab.pending();
          lab.finish(); done = lab.stats().painted; after = px();
        }
        el.addEventListener = add0;
        out.restore = { ext: !!ext, evs, before, after, pend, done, own };
        lab.dispose();
      }
      return out;
    }, KINDS);
    {
      const Fd = f2.fades, Rc = f2.recount, Sd = f2.send, Ah = f2.ahead, So = f2.sort, Ru = f2.reuse, Rs = f2.restore;
      say(`MOLC: 3,000 molecules, far bytes sent 4,096 balls a frame (of ${Fd.balls}): ${Fd.most} fading at once at the most, a far byte at most ${Fd.lateMost} frames behind (${Fd.late} molecule-frames behind in ${Fd.frames} frames)`);
      ok(Fd.s0[0] === 3000 && Fd.s1[1] > 500 && Fd.most >= 200 && Fd.s2[0] === 3000 && Fd.s2[3] === 0 && Fd.s2[4] === 0, 'MOLC: an eye jumped into a crowd of 3,000 and out again fades hundreds of molecules at once across the array, and every one ends far', JSON.stringify(Fd));
      ok(Fd.wrong === 0, 'MOLC: each molecule\'s far byte on the card is what the crowd says it handed over, every frame', JSON.stringify(Fd));
      ok(Fd.holes === 0 && Fd.lateMost > 1, `MOLC: with far bytes up to ${Fd.lateMost} frames late, no molecule ever shows a hole (its far balls on the card and its surfaces cover every pixel of the pattern, every frame)`, JSON.stringify(Fd));
      ok(Rc.moving === 0 && Rc.balls && Rc.levels && Rc.mid > 0, 'MOLC: moved() then count(): the next update places every moved molecule before it settles: the same balls and levels as a crowd made there', JSON.stringify(Rc));
      ok(Sd.open === 0 && Sd.served === 600 && Sd.worst <= 2 * Math.ceil(100000 / 16384) + 1 && Sd.drain <= 8, `BALLD send(): 600 spans coming five a frame on both sides of where it stopped, each sent within ${Sd.worst} frames (at most twice the array's windows), the rest drained in ${Sd.drain}`, JSON.stringify(Sd));
      ok(Sd.big.offset === 4000 && Sd.big.count === 160000 && Sd.big.waiting === 0, 'BALLD send(): a span longer than the window sent whole in one call', JSON.stringify(Sd.big));
      ok(Ah.one[0] === 1 && Ah.one[1] === 128 && Ah.two[0] === 2 && Ah.two[1] === 129, 'LABELD: 128 pictures that fill a page to its last row on one page (no second page made ahead); the 129th makes the second', JSON.stringify(Ah));
      ok(So.a === true && So.b === false && So.c === true && So.d === false && So.first === 0, 'LABELD sort(): a still eye sorts again once a label has moved (the one moved far is drawn first), then not', JSON.stringify(So));
      ok(Ru.freeA === 1 && Ru.freeAfter === 0 && Ru.lit > 1000 && Ru.diff === 0, `LABELD: a label in a place let go by a wider one draws as the same label in a place of its own (${Ru.lit} pixels, ${Ru.diff} differ by more than 2, by at most ${Ru.most}): nothing of the old picture left`, JSON.stringify(Ru));
      ok(Rs.ext && Rs.pend === 20 && Rs.done === 20 && Math.abs(Rs.after - Rs.before) <= Rs.before * 0.01 && Rs.before > 1000 && Rs.own === 0, 'LABELD: a context lost and restored: at its next draw every label is painted again, and it draws what it drew before; no listener of its own on the canvas', JSON.stringify(Rs));
    }
    // ---- the fix of 7 December 2026 (drawlab's A/B on a Quest 3, job 20261207-053757-7fas: 3,000 molecules at the middle
    // level 11.03 ms a frame through MOLC against 8.35 through the lab's own, the same draws and triangles; one dithered
    // copy, a discard in its program, drew every molecule): the render state pinned. Molecules shown whole draw as
    // molInstanced's copies do, draw by draw: the same WebGL program (no discard in it), depth tested (LEQUAL) and written,
    // no blending, back faces culled, no alpha to coverage, the same copies; the dithered copies (renderOrder 1) draw nothing
    // and are hidden once they have drawn (compiled) once. While molecules fade, the dithered copies hold exactly the surfaces
    // whose fade byte is under 255, drawn after every whole copy; once nothing fades, no dithered draw is left
    const pin = await page.evaluate(KINDS => {
      const { THREE: T, GL, MOLC, MATHS, molInstanced } = window.__T, r = GL.renderer, gl = r.getContext(), out = {};
      const kinds = KINDS.map(k => ({ name: k[0], c: k[1] }));
      const cam = new T.PerspectiveCamera(50, 640 / 400, 0.01, 50), look = (x, y, z) => { cam.position.set(x, y, z); cam.lookAt(0, 0, 0); cam.updateMatrixWorld(); };
      const crowd = (n, seed) => {
        const rn = MATHS.rng(seed), kind = new Uint8Array(n), pos = new Float32Array(3 * n), quat = new Float32Array(4 * n), q = [0, 0, 0, 1];
        for (let i = 0; i < n; i++) { let x, y, z; do { x = rn() * 2 - 1; y = rn() * 2 - 1; z = rn() * 2 - 1; } while (x * x + y * y + z * z > 0.81); pos.set([x, y, z], 3 * i); kind[i] = Math.floor(rn() * 5); MATHS.quat(rn, q); quat.set(q, 4 * i); }
        return { n, kind, pos, quat, scale: 0.0011 };
      };
      // (each surface draw's program and state: three.js draws the copies with drawElementsInstanced, the far balls with
      // drawArrays)
      const log = [], ids = new Map(); let on = false;
      const id = P => { if (!ids.has(P)) ids.set(P, ids.size); return ids.get(P); };
      const disc = P => (gl.getAttachedShaders(P) || []).some(sh => /\bdiscard\b/.test(gl.getShaderSource(sh)));
      const d0 = gl.drawElementsInstanced.bind(gl);
      gl.drawElementsInstanced = (...a) => {
        if (on) { const P = gl.getParameter(gl.CURRENT_PROGRAM); log.push({ p: id(P), discard: disc(P), n: a[4], depth: gl.isEnabled(gl.DEPTH_TEST), mask: gl.getParameter(gl.DEPTH_WRITEMASK), func: gl.getParameter(gl.DEPTH_FUNC), blend: gl.isEnabled(gl.BLEND), cull: gl.isEnabled(gl.CULL_FACE), a2c: gl.isEnabled(gl.SAMPLE_ALPHA_TO_COVERAGE) }); }
        return d0(...a);
      };
      const frame = sc => { log.length = 0; on = true; r.render(sc, cam); on = false; return log.slice(); };
      // at rest: 3,000 molecules forced middle (drawlab's parts side) against molInstanced a kind (drawlab's own side)
      {
        const C = crowd(3000, 61), sA = new T.Scene(), labs = [];
        look(0.2, 0.15, 1.6);
        kinds.forEach((k, ki) => {
          const cnt = Array.from(C.kind).filter(x => x === ki).length, inst = molInstanced(null, k.name, { lod: 2, count: cnt, scale: C.scale }), mx = Math.max(...k.c);
          let j = 0;
          for (let i = 0; i < C.n; i++) if (C.kind[i] === ki) { inst.setAt(j, new T.Vector3(C.pos[3 * i], C.pos[3 * i + 1], C.pos[3 * i + 2]), new T.Quaternion(C.quat[4 * i], C.quat[4 * i + 1], C.quat[4 * i + 2], C.quat[4 * i + 3])); inst.mesh.setColorAt(j, new T.Color(k.c[0] / mx, k.c[1] / mx, k.c[2] / mx)); j++; }
          sA.add(inst.mesh); labs.push(inst.mesh);
        });
        const m = MOLC.make(null, Object.assign({ kinds, renderer: r, level: 1, fade: 0, budget: { molMid: 1e9, molTris: 1e9 } }, C)), sB = new T.Scene();
        sB.add(m.group);
        frame(sA); m.update(0, cam); frame(sB); m.update(1 / 60, cam);
        const A = frame(sA), B = frame(sB);
        out.rest = { A, B, mats: m.meshes().map(x => ({ name: x.name, n: x.count, vis: x.visible, tr: x.material.transparent, dw: x.material.depthWrite, dt: x.material.depthTest, side: x.material.side, bl: x.material.blending, at: x.material.alphaTest, ro: x.renderOrder, disc: /\bdiscard\b/.test(x.material.fragmentShader) })) };
        m.dispose(); for (const x of labs) x.dispose();
      }
      // fading: an eye jumped into a crowd of 3,000 (hundreds start to fade), a frame drawn; then still until nothing fades
      {
        const C = crowd(3000, 62), m = MOLC.make(null, Object.assign({ kinds, renderer: r }, C)), sc = new T.Scene();
        sc.add(m.group);
        let t = 0; const step = () => { t += 1 / 60; m.update(t, cam); };
        look(0.2, 0.15, 4.2); m.settle(cam); r.render(sc, cam);
        look(0.05, 0.04, 0.45); for (let f = 0; f < 6; f++) { step(); r.render(sc, cam); }
        step(); const D = frame(sc), s = m.stats();
        let under = 0; for (let i = 0; i < C.n; i++) { const b = m.bytes(i); if (b[2] >= 0 && b[2] < 255) under++; if (b[3] >= 0 && b[3] < 255) under++; }
        const W = D.filter(d => !d.discard), Dd = D.filter(d => d.discard), firstD = D.findIndex(d => d.discard), lastW = D.map(d => !d.discard).lastIndexOf(true);
        out.fading = { fading: s.fading, under, dithN: Dd.reduce((a, d) => a + d.n, 0), dithDraws: Dd.length, wholeN: W.reduce((a, d) => a + d.n, 0), slots: s.slotsMid + s.slotsNear, after: firstD > lastW, draws: D.length };
        let f = 0; for (; f < 600 && m.stats().fading; f++) { step(); r.render(sc, cam); }
        step(); const E = frame(sc), s2 = m.stats();
        out.still = { frames: f, fading: s2.fading, dithDraws: E.filter(d => d.discard).length, draws: E.length, mid: s2.mid, near: s2.near, fadeShown: m.meshes().filter(x => /:fade$/.test(x.name) && x.visible).length };
        m.dispose();
      }
      gl.drawElementsInstanced = d0;
      return out;
    }, KINDS);
    {
      const { A, B, mats } = pin.rest, Fa = pin.fading, St = pin.still;
      const st = d => [d.depth, d.mask, d.func, d.blend, d.cull, d.a2c].join();
      const nA = A.map(d => d.n).sort((a, b) => a - b).join(), nB = B.map(d => d.n).sort((a, b) => a - b).join();
      say(`MOLC at rest against molInstanced: ${B.length} draws (${nB} copies), program ${B.map(d => d.p).join(',')} against ${A.map(d => d.p).join(',')}, state ${st(B[0] || {})} against ${st(A[0] || {})}`);
      ok(A.length === 5 && B.length === 5 && B.every(d => d.p === A[0].p && !d.discard && st(d) === st(A[0])) && A.every(d => !d.discard && d.depth && d.mask && d.func === 515 && !d.blend && d.cull && !d.a2c) && nA === nB,
        'MOLC at rest (3,000 middle): every draw the very program molInstanced draws with (no discard), depth tested (LEQUAL) and written, no blending, back faces culled, no alpha to coverage, the same copies', JSON.stringify(pin.rest).slice(0, 1500));
      const W = mats.filter(x => !/:fade$/.test(x.name)), F = mats.filter(x => /:fade$/.test(x.name));
      ok(W.length === 10 && F.length === 10 && W.every(x => x.tr === false && x.dw === true && x.dt === true && x.side === 0 && x.bl === 1 && x.at === 0 && x.ro === 0 && !x.disc) && W.filter(x => /:mid$/.test(x.name)).every(x => x.n > 0 && x.vis) && F.every(x => x.disc && x.ro === 1 && x.n === 0 && !x.vis),
        'MOLC at rest: the whole copies opaque, depth written and tested, front faces, normal blending, no alpha test, renderOrder 0, no discard; the dithered copies (discard, renderOrder 1) empty and hidden once drawn once', JSON.stringify(mats));
      say(`MOLC fading (an eye jumped into 3,000): ${Fa.fading} fading, ${Fa.dithN} surfaces in ${Fa.dithDraws} dithered draws (${Fa.under} with a byte under 255), ${Fa.wholeN} whole; still after ${St.frames} frames: ${St.dithDraws} dithered draws of ${St.draws}`);
      ok(Fa.fading > 100 && Fa.dithDraws > 0 && Fa.dithN === Fa.under && Fa.dithN + Fa.wholeN === Fa.slots && Fa.after, 'MOLC fading: the dithered copies hold exactly the surfaces with a fade byte under 255, drawn after every whole copy', JSON.stringify(Fa));
      ok(St.fading === 0 && St.frames < 600 && St.dithDraws === 0 && St.draws > 0 && St.mid + St.near > 0 && St.fadeShown === 0, 'MOLC: once nothing fades, no dithered draw is left (the dithered copies hidden)', JSON.stringify(St));
    }
    if (PICS) {
      fs.mkdirSync(PICS, { recursive: true });
      await page.evaluate(() => {
        const { THREE: T, GL, MOLC, MATHS } = window.__T, r = GL.renderer, scene = new T.Scene(), cam = new T.PerspectiveCamera(50, 640 / 400, 0.01, 50);
        const n = 3000, rn = MATHS.rng(5), kinds = ['tub', 'gapdh', 'actin', 'cam', 'ubq'].map((name, i) => ({ name, c: [[0.55, 0.72, 0.6], [0.76, 0.7, 0.55], [0.78, 0.62, 0.72], [0.55, 0.62, 0.8], [0.66, 0.7, 0.76]][i] }));
        const kind = new Uint8Array(n), pos = new Float32Array(3 * n), quat = new Float32Array(4 * n), q = [0, 0, 0, 1];
        for (let i = 0; i < n; i++) { let x, y, z; do { x = rn() * 2 - 1; y = rn() * 2 - 1; z = rn() * 2 - 1; } while (x * x + y * y + z * z > 0.81); pos.set([x, y, z], 3 * i); kind[i] = Math.floor(rn() * 5); MATHS.quat(rn, q); quat.set(q, 4 * i); }
        const m = MOLC.make(null, { kinds, n, kind, pos, quat, scale: 0.0011, renderer: r });
        scene.add(m.group); scene.add(new T.AmbientLight(0xffffff, 1));
        cam.position.set(0.25, 0.2, 1.3); cam.lookAt(0, 0, 0); cam.updateMatrixWorld(); m.update(0, cam); r.render(scene, cam);
      });
      await page.screenshot({ path: path.join(PICS, 'molc-3000.png') });
    }
    ok(!errs.length, 'no error in the page', errs.slice(0, 3).join(' | '));
  } finally { await br.close(); srv.close(); }
}
