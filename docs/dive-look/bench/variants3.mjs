// dive-lob analyst: cheaper ways of the lobule's face and rooms, tried on copies of the materials in the harness page
// (no source file touched): software-GPU time a frame (a ranking only, not headset ms) and the pixel difference
// against the shipped picture. usage: node variants.mjs <repo root> <bundle> [W H]   env RECS, ROUNDS, ONLY
import fs from 'fs'; import path from 'path'; import { pathToFileURL } from 'url';
const [root, bundle, Wa, Ha] = process.argv.slice(2);
const W = +(Wa || 560), H = +(Ha || 586);
const { serve } = await import(pathToFileURL(path.join(root, 'tools', 'lib', 'serve.mjs')).href);
const pw = await import('/opt/node22/lib/node_modules/playwright/index.js'); const chromium = pw.chromium || pw.default.chromium;
const srv = await serve(root);
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const RECS = (process.env.RECS || '139,150').split(',').map(Number), ROUNDS = +(process.env.ROUNDS || 3);
const { diveZ } = (await import(pathToFileURL('/tmp/claude-0/-home-user-airportnetworks/4aac1ac3-3322-564c-a6ef-42f870c735ab/scratchpad/dive-ft/clock.js').href)).default;
// the variants: [name, [[from, to], ...]] (each 'from' must be found once in a material that has it)
const WARP = ['return q + a * (vec2(diveNoise(vec3(q * 0.55, 1.7)), diveNoise(vec3(q * 0.55, 8.3))) - 0.5) * 2.0;',
  'if (a <= 0.0) return q; return q + a * (vec2(diveNoise(vec3(q * 0.55, 1.7)), diveNoise(vec3(q * 0.55, 8.3))) - 0.5) * 2.0;'];
const OCT = ['float px = lam * pxu, a = smoothstep(4.0, 8.0, px)', 'float px = lam * pxu; if (px < 4.0) break; float a = smoothstep(4.0, 8.0, px)'];
const MITO = [[`  vec3 b = floor(P / DL_MG);
  float cov = 0.0, cr = 0.0, aa = 1.0 / pxum;
  for (int dx = -1; dx <= 1; dx++) for (int dz = -1; dz <= 1; dz++) {
    vec3 id = b + vec3(float(dx), 0.0, float(dz));
    float o = dlobHash(vec3(id.x, 0.0, id.z), 5.0);
    id.y = floor(P.y / DL_MG + o);
    vec3 m = (id + 0.2 + 0.6 * vec3(dlobHash(id, 1.0), dlobHash(id, 2.0), dlobHash(id, 3.0))) * DL_MG;
    m.y -= o * DL_MG;
    float dy = P.y - m.y, my = abs(pc.y - dy);
    if (abs(dy) > DL_MH || my > DL_BY - DL_MH) continue;`, `  vec3 b = floor(P / DL_MG);
  float cov = 0.0, cr = 0.0, aa = 1.0 / pxum;
  vec2 fq = P.xz / DL_MG - b.xz; float rq = (DL_MA + 0.7072 * aa) / DL_MG;
  for (int dx = -1; dx <= 1; dx++) for (int dz = -1; dz <= 1; dz++) {
    vec2 lo = vec2(float(dx), float(dz)) + 0.2 - fq, gp = max(max(lo, -(lo + 0.6)), 0.0);
    if (dot(gp, gp) > rq * rq) continue;
    vec3 id = b + vec3(float(dx), 0.0, float(dz));
    float o = dlobHash(vec3(id.x, 0.0, id.z), 5.0);
    id.y = floor(P.y / DL_MG + o);
    float my0 = (id.y + 0.2 + 0.6 * dlobHash(id, 2.0)) * DL_MG; my0 -= o * DL_MG;
    float dy = P.y - my0, my = abs(pc.y - dy);
    if (abs(dy) > DL_MH || my > DL_BY - DL_MH) continue;
    vec3 m = vec3((id.x + 0.2 + 0.6 * dlobHash(id, 1.0)) * DL_MG, my0, (id.z + 0.2 + 0.6 * dlobHash(id, 3.0)) * DL_MG);`]];
const MITO_OFF = ['vec2 dlobMito(vec3 P, float pxum, float focus, vec3 pc, float e, vec3 nc, float nr) {', 'vec2 dlobMito(vec3 P, float pxum, float focus, vec3 pc, float e, vec3 nc, float nr) { return vec2(0.0);'];
const MITO22 = [[`  for (int dx = -1; dx <= 1; dx++) for (int dz = -1; dz <= 1; dz++) {
    vec3 id = b + vec3(float(dx), 0.0, float(dz));
    float o = dlobHash(vec3(id.x, 0.0, id.z), 5.0);`, `  vec2 s0 = min(sign(P.xz / DL_MG - b.xz - 0.5), 0.0);   // (the two cubes on P's side, in the 3 by 3 loop's order)
  for (int ix = 0; ix <= 1; ix++) for (int iz = 0; iz <= 1; iz++) {
    vec3 id = b + vec3(s0.x + float(ix), 0.0, s0.y + float(iz));
    float o = dlobHash(vec3(id.x, 0.0, id.z), 5.0);`]];
const R0 = (a) => [a, '0.5'];
const VARS0 = [
  ['shipped', []],
  ['warp', [WARP]],
  ['oct', [OCT]],
  ['mito', MITO],
  ['all3', [WARP, OCT, ...MITO]],
  ['mitoOff', [MITO_OFF]],
  ['all3+mitoOff', [WARP, OCT, MITO_OFF]],
  ['flat', [['void main() {', 'void main() { gl_FragColor = vec4(DL_FLAT, 1.0); return;']]],
];
const VARS = (process.env.SET === 'b' ? [
  ['shipped', []],
  ['mito22', MITO22],
  ['all3b', [WARP, OCT, ...MITO22]],
  ['tissueOff', [['if (fine > 0.0) c = mix(c, dlobTissue(P, lc, cid, uPxl / DL_LOB, uT), fine);', '']]],
  ['featOff', [['c = dlFeat(c, lc, cid, h, see, aa, rel);', '']]],
  ['cytoOct', [R0('diveOctave(P, 6.0, pxum)')]],
  ['glyOct', [R0('diveOctave(P + 31.0, 0.8, pxum)')]],
  ['nucOct', [R0('diveOctave(P + 17.0, 1.5, pxum)')]],
  ['sinOct', [R0('diveOctave(P + 5.0, 4.0, pxum)')]],
  ['kupOff', [['if (dlobHash(kid, 31.0) < 0.12) {', 'if (false) {']]],
  ['redOff', [['if (dlobHash(id, 21.0) < 0.65) {', 'if (false) {']]],
  ['roomFlat', [['void main() {', 'void main() { gl_FragColor = vec4(DL_FLAT, 1.0); return;']], { mat: 'room' }],
  ['faceFlat', [['void main() {', 'void main() { gl_FragColor = vec4(DL_FLAT, 1.0); return;']], { mat: 'face' }],
  ['lod0', [], { lod: 0 }], ['lod003', [], { lod: 0.03 }], ['lod006', [], { lod: 0.06 }], ['lod025', [], { lod: 0.25 }],
] : VARS0).filter(v => !process.env.ONLY || v[0] === 'shipped' || process.env.ONLY.split(',').includes(v[0]));
for (const rec of RECS) {
  const z = diveZ(rec / 1.1).toFixed(4);
  const pg = await b.newPage({ viewport: { width: W, height: H } });
  await pg.route(u => new URL(u).pathname === '/dive-private-bundle.js', r => r.fulfill({ status: 200, contentType: 'text/javascript', body: fs.readFileSync(bundle, 'utf8') }));
  await pg.goto(`${srv.url}packages/dive/src/harness.html?z=${z}&t=${(rec / 1.1).toFixed(3)}&noscale&nofocus&xr&sur&bundle=/dive-private-bundle.js`);
  await pg.waitForFunction('window.__ready === true', null, { timeout: 240000 });
  const r = await pg.evaluate(({ W, H, VARS, ROUNDS }) => {
    const R = GL.renderer, cam = GL.camera, m = DIVE.sur.m, hy = DIVE.sur.below / m, hz = DIVE.sur.ahead / m;
    R.getDrawingBufferSize = v => v.set(1680, 1760 * 0.36);
    cam.fov = 96; cam.aspect = W / H; cam.updateProjectionMatrix();
    cam.position.set(0, hy, hz); cam.lookAt(0, hy - hz * Math.tan(17.7 * Math.PI / 180), 0);
    frame(performance.now());
    const L = GL.sets.lobule, mats = [];
    for (const e of L.rooms || []) mats.push(e.face.material, e.room.material);
    const keep = mats.map(mm => mm.fragmentShader), miss = {};
    const rt = new THREE.WebGLRenderTarget(W, H, { depthBuffer: true }), buf = new Uint8Array(W * H * 4), one = new Uint8Array(4);
    const lod0 = DIVE.u.uDLod.value.clone(), cR = DIVE.u.uCoreR.value;
    const set = v => mats.forEach((mm, i) => {
      const o = v[2] || {};
      if (o.lod !== undefined) DIVE.u.uDLod.value.set(o.lod * cR, (o.lod + 0.3) * cR); else DIVE.u.uDLod.value.copy(lod0);
      let f = keep[i];
      if (o.mat && (o.mat === 'room') !== (i % 2 === 1)) { if (mm.fragmentShader !== f) { mm.fragmentShader = f; mm.needsUpdate = true; } return; }
      for (const [a, bb] of v[1]) { if (f.indexOf(a) >= 0) f = f.split(a).join(bb); else miss[v[0]] = (miss[v[0]] || 0) + 1; }
      if (mm.fragmentShader !== f) { mm.fragmentShader = f; mm.needsUpdate = true; }
    });
    const draw = () => { R.setRenderTarget(rt); R.clear(); R.render(GL.scene, cam); R.readRenderTargetPixels(rt, 0, 0, 1, 1, one); R.setRenderTarget(null); };
    const ms = {}, pic = {};
    for (let k = 0; k < ROUNDS; k++) for (const v of (k % 2 ? VARS.slice().reverse() : VARS)) {
      set(v); draw();
      if (!pic[v[0]]) { R.setRenderTarget(rt); R.readRenderTargetPixels(rt, 0, 0, W, H, buf); R.setRenderTarget(null); pic[v[0]] = buf.slice(); }
      const t0 = performance.now(); draw(); draw(); ms[v[0]] = (ms[v[0]] || []).concat((performance.now() - t0) / 2);
    }
    mats.forEach((mm, i) => { mm.fragmentShader = keep[i]; mm.needsUpdate = true; }); DIVE.u.uDLod.value.copy(lod0);
    const out = {};
    for (const v of VARS) {
      const a = pic.shipped, c = pic[v[0]]; let n = 0, mx = 0;
      for (let i = 0; i < a.length; i += 4) { const d = Math.max(Math.abs(a[i] - c[i]), Math.abs(a[i + 1] - c[i + 1]), Math.abs(a[i + 2] - c[i + 2])); if (d) { n++; if (d > mx) mx = d; } }
      const t = ms[v[0]].slice().sort((x, y) => x - y);
      out[v[0]] = { ms: +t[Math.floor(t.length / 2)].toFixed(0), all: ms[v[0]].map(x => Math.round(x)), diffPx: n, maxDiff: mx };
    }
    return { out, miss, err: window.__errors.slice(0, 3) };
  }, { W, H, VARS, ROUNDS });
  console.log(`rec ${rec}: ` + JSON.stringify(r));
  await pg.close();
}
await b.close(); srv.close();
