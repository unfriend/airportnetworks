// The shared drawing parts' test (tools/engine/e2_scene.js: molCoarse, BALLD, MOLC, MATHS; step 10 of
// docs/plan-2026-12-06.md, tools/packages/DRAWING.md). The parts' text as the builds and engine.js paste it (parts.mjs).
// In Node:
// - MATHS against known values and against the copies the sets keep (each copy's own line read from its file and run):
//   the kit's rng and crowd.js's, the pet story's hash, the exposome's and soil's sine hashes, the lbi tour's golden
//   spiral, soil's colour mix and rampAt, drawlab's shuffle and Shoemake turn, three.js's setHSL, the kit's ramp;
// - the .mol coarse ball list: molParse reads a file whose header has a key it does not know (and the coarse list) the
//   same as the shipped one; molCoarse takes the file's list where there is one, and fits one where there is none, the
//   same balls as tools/mol/build.py wrote for ubiquitin and calmodulin on 7 December 2026 (its numbers kept here).
// In headless Chromium (Playwright; --no-browser skips it): a page with three.js, the kit and the parts, and ppicell's
// five crowd models:
// - BALLD: each way's draws, points and triangles as the renderer counts them, its budget filled into DRAW and over();
//   a move that hands the chip a range of the same buffer (no buffer made, bufferSubData of that range); a pick against
//   a walk of every ball for 300 rays; the dithered fade's halves cover the ball once between them;
// - MOLC: a crowd at drawlab's middle rungs, its levels, draws and triangles as the renderer counts them, within its
//   budget, the nearest kept where a level is full; the level switch at a boundary (the margin each way, no flip under a
//   jitter, the cross-fade drawing both looks for its time, then one); a seek (settle) giving the same buffers as a crowd
//   made there; the headless times of a settle and of a frame's slice.
// usage: node tools/engine/test-draw.mjs [--no-browser] [--pics <dir>]   (exits 1 on a failure)
import fs from 'fs';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import { createRequire } from 'module';
import { parts } from './parts.mjs';
const here = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.join(here, '..', '..');
const require = createRequire(import.meta.url);
const A = process.argv.slice(2), PICS = A.includes('--pics') ? A[A.indexOf('--pics') + 1] : null;
const THREE = require(path.join(ROOT, 'three.min.js'));
const { makeKit } = require(path.join(ROOT, 'tools', 'engine', 'kit.js'));
const K = makeKit(THREE);
let bad = 0, checks = 0;
const ok = (c, m, more) => { checks++; if (!c) { bad++; console.log('FAIL ' + m + (more ? ': ' + more : '')); } };
const say = m => console.log('  ' + m);
const P2 = parts('e2_scene'), USE = ['MOLS', 'molLoad', 'molParse', 'molMaterial', 'molInstanced', 'molCoarse', 'BALLD', 'MOLC', 'MATHS', 'DRAW'];
for (const k of USE) ok(P2.has(k), `e2_scene.js has the part ${k}`);
const text = USE.map(k => P2.get(k)).join('\n');
const node = new Function('THREE', 'K', text + '\nreturn { MOLS, molParse, molCoarse, molFit, BALLD, MOLC, MATHS, DRAW };')(THREE, K);
const { MATHS: M } = node;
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
  const LABshuffle = grab('packages/drawlab/src/sets/lab.js', 'const shuffle = (a, r) =>', 'shuffle');
  const a = Array.from({ length: 50 }, (_, i) => i), b = a.slice();
  LABshuffle(a, K.rng(9)); M.shuffle(b, M.rng(9));
  ok(JSON.stringify(a) === JSON.stringify(b) && a.slice().sort((x, y) => x - y).every((v, i) => v === i), 'shuffle: drawlab\'s, the same order from the same seed, every item once');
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
<script src="/three.min.js"></script><script src="/tools/engine/kit.js"></script>
<script>
const K = makeKit(THREE), GL = { renderer: new THREE.WebGLRenderer({ canvas: document.getElementById('c'), antialias: false }) };
GL.renderer.setPixelRatio(1); GL.renderer.setSize(640, 400, false);
${text}
window.__T = { THREE, K, GL, MOLS, molLoad, molReady, molInstanced, molCoarse, BALLD, MOLC, MATHS, DRAW };
</script></body></html>`;
  const srv = http.createServer((req, res) => {
    const u = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    const send = (b, t) => { res.writeHead(200, { 'Content-Type': t, 'Cache-Control': 'no-cache' }); res.end(b); };
    if (u === '/draw.html') return send(PAGE, 'text/html');
    const ok2 = /^\/(three\.min\.js|tools\/engine\/kit\.js|packages\/ppicell\/models\/[a-z0-9]+\.mol|packages\/ppicell\/src\/sets\/balls\.js)$/.test(u);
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
        // four seconds of frames moving through the crowd: never past the budget, its slots fading out counted
        let most = [0, 0];
        for (let f = 0; f < 240; f++) { look(0.001, 0, 0.4 - f * 0.003); m.update(f / 60, cam); const q = m.stats(); most = [Math.max(most[0], q.slotsNear), Math.max(most[1], q.slotsMid)]; }
        out.budget = { s, lo, hi, most, kN: m.stats().kN };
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
        const look2 = () => { const x = m.meshes().find(q => /:mid$/.test(q.name)); return { fading: m.stats().fading, ball: m.balls.col[3], copies: x.count, v: x.count ? x.geometry.attributes.aV.array[0] : -1 }; };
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
          const parts = m.meshes().map(x => [x.name, x.count, Array.from(x.instanceMatrix.array.slice(0, 16 * x.count)).map(v => Math.round(v * 1e5)), Array.from(x.geometry.attributes.aV.array.slice(0, x.count))]);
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
    const E = mc.edge;
    ok(JSON.stringify(E.lv) === '[0,0,1,1,1,0,2]', 'MOLC at a boundary: far under it, far just past it (the margin), middle past the margin, still middle just under, far past the margin down, near when large', JSON.stringify(E.lv));
    ok(E.flips === 0, 'MOLC at a boundary: no flip in 120 frames of the eye swaying 8 % either side of it', E.flips);
    const D1 = E.during, D2 = E.after;
    ok(D1.fading === 1 && D1.copies === 1 && D1.ball >= 1 && D1.ball <= 127 && D1.v === 255 - D1.ball && D2.fading === 0 && D2.ball === 0 && D2.copies === 1 && D2.v === 255,
      'MOLC cross-fade: while it fades its balls show b/128 of the pattern and its surface the rest (255 - b); then the surface alone', JSON.stringify([D1, D2]));
    for (const x of mc.like) say(`MOLC ${x.L === 1 ? 'middle' : 'near'} level against molInstanced's level ${x.L === 1 ? 2 : 0}: ${x.lit} pixels drawn, ${x.any} differ at all, by at most ${x.most} of 255`);
    for (const x of mc.like) ok(x.lv === x.L && x.lit > 2000 && x.diff === 0, `MOLC ${x.L === 1 ? 'middle' : 'near'} level against molInstanced's level ${x.L === 1 ? 2 : 0} copy: ${x.lit} pixels drawn, ${x.diff} differ by more than 2 of 255 (${x.any} at all, by at most ${x.most})`, JSON.stringify(x));
    ok(mc.seek.ab && mc.seek.ac, 'MOLC seek: settled at a view again, the same buffers as before and as a crowd made there', JSON.stringify(mc.seek));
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
