// dive-lob analyst: where the lobule's face and rooms shade around you, and how much work a pixel does there (counts of
// diveNoise, dlobHash, diveOctave calls and branch flags, by instrumented copies of the materials), at headset-like
// camera (fov 96, pitch -17.7, uPx as the headset's 1760 * 0.5 * 0.36). usage: node probe.mjs <repo root> <bundle> [W H]
import fs from 'fs'; import path from 'path'; import { pathToFileURL } from 'url';
const [root, bundle, Wa, Ha] = process.argv.slice(2);
const W = +(Wa || 420), H = +(Ha || 440);
const { serve } = await import(pathToFileURL(path.join(root, 'tools', 'lib', 'serve.mjs')).href);
const pw = await import('/opt/node22/lib/node_modules/playwright/index.js'); const chromium = pw.chromium || pw.default.chromium;
const srv = await serve(root);
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const RECS = (process.env.RECS || '125,128,133,136,139,141,145,150,155').split(',').map(Number);
const { diveZ } = (await import(pathToFileURL('/tmp/claude-0/-home-user-airportnetworks/4aac1ac3-3322-564c-a6ef-42f870c735ab/scratchpad/dive-ft/clock.js').href)).default;
for (const rec of RECS) {
  const z = diveZ(rec / 1.1).toFixed(4);
  const pg = await b.newPage({ viewport: { width: W, height: H } });
  await pg.route(u => new URL(u).pathname === '/dive-private-bundle.js', r => r.fulfill({ status: 200, contentType: 'text/javascript', body: fs.readFileSync(bundle, 'utf8') }));
  await pg.goto(`${srv.url}packages/dive/src/harness.html?z=${z}&t=${(rec / 1.1).toFixed(3)}&noscale&nofocus&xr&sur&bundle=/dive-private-bundle.js`);
  await pg.waitForFunction('window.__ready === true', null, { timeout: 240000 });
  const r = await pg.evaluate(({ W, H }) => {
    const R = GL.renderer, cam = GL.camera, m = DIVE.sur.m, hy = DIVE.sur.below / m, hz = DIVE.sur.ahead / m;
    R.getDrawingBufferSize = v => v.set(1680, 1760 * 0.36);   // (uPx as the headset's: viewH * 0.5 * XR.R)
    cam.fov = 96; cam.aspect = W / H; cam.updateProjectionMatrix();
    cam.position.set(0, hy, hz); cam.lookAt(0, hy - hz * Math.tan(17.7 * Math.PI / 180), 0);
    frame(performance.now());
    const L = GL.sets.lobule, out = { z: DIVE.z, headLow: DIVE.headLow, uPx: K.U.uPx.value };
    const lo = L.rooms || [];
    out.vis = lo.map(e => (e.room.visible ? 'R' : '-') + (e.face.visible ? 'F' : '-'));
    const fu = lo.length ? lo[0].face.material.uniforms : null;
    if (fu) { out.uPxl = +fu.uPxl.value.toFixed(1); out.uRad = +fu.uRad.value.toFixed(2); out.uK = +fu.uK.value.toFixed(4); out.coreR = +DIVE.u.uCoreR.value.toFixed(3); out.lod = DIVE.u.uDLod.value.toArray().map(x => +x.toFixed(3)); out.far = +DIVE.u.uDFar.value.toFixed(2); out.faceMat = lo[0].face.material === L.mats[0] ? 'fm' : 'fmN'; }
    // the materials: each face's current one, each room's (id 0 face, 1 hole, 2 room of face, 3 room of hole)
    const mats = [];
    lo.forEach((e, i) => { mats.push([e.face.material, i]); mats.push([e.room.material, 2 + i]); });
    const keep = mats.map(([mm]) => mm.fragmentShader);
    const inst = (src, id, mode) => {
      let f = 'float gN = 0.0, gH = 0.0, gI = 0.0, gB = 0.0;\n' + src;
      const rep = (a, bb) => { if (f.indexOf(a) < 0) return; f = f.split(a).join(bb); };
      rep('float diveNoise(vec3 x) {', 'float diveNoise(vec3 x) { gN += 1.0;');
      rep('float diveOctave(vec3 xp, float lam0, float pxu) {', 'float diveOctave(vec3 xp, float lam0, float pxu) { gI += 1.0;');
      rep('float dlobHash(vec3 i, float s) {', 'float dlobHash(vec3 i, float s) { gH += 1.0;');
      rep('if (fw >= 1.0) {', 'if (fw >= 1.0) { gB += 1.0;');
      rep('vec3 dlobSinus(vec3 P, float r, float sl, float ws, vec3 sid, float pxum, float t, float sg) {', 'vec3 dlobSinus(vec3 P, float r, float sl, float ws, vec3 sid, float pxum, float t, float sg) { gB += 2.0;');
      rep('vec4 dlobCell(vec3 P, vec3 pc, float e, vec3 nc, float nr, float pxum, float focus) {', 'vec4 dlobCell(vec3 P, vec3 pc, float e, vec3 nc, float nr, float pxum, float focus) { gB += 4.0;');
      rep('vec3 b = floor(P / DL_MG);', 'gB += 8.0; vec3 b = floor(P / DL_MG);');
      rep('if (rs2 > 0.0) {', 'if (rs2 > 0.0) { gB += 16.0;');
      rep('if (dlobHash(id, 21.0) < 0.65) {', 'if (dlobHash(id, 21.0) < 0.65) { gB += 32.0;');
      rep('float a = 0.24 * smoothstep(1.2, 3.2, length(q));', 'float a = 0.24 * smoothstep(1.2, 3.2, length(q)); if (a <= 0.0) gB += 64.0;');
      rep('if (fine < 1.0) c =', 'if (fine < 1.0) gB += 128.0; if (fine < 1.0) c =');
      f = f.replace(/void\s+main\s*\(\s*\)\s*\{/, 'void main0() {');
      const tail = mode === 'A' ? `gl_FragColor = vec4(gN / 255.0, gH / 255.0, ${(200 + id).toFixed(1)} / 255.0, gI / 255.0);`
        : mode === 'B' ? `gl_FragColor = vec4(gB / 255.0, 0.0, ${(200 + id).toFixed(1)} / 255.0, 1.0);`
        : `gl_FragColor = vec4(diveLodW, diveOctK / 4.0, ${(200 + id).toFixed(1)} / 255.0, 1.0);`;
      return f + `\nvoid main() { main0(); ${tail} }\n`;
    };
    const rt = new THREE.WebGLRenderTarget(W, H, { depthBuffer: true });
    const buf = new Uint8Array(W * H * 4);
    const pass = mode => {
      mats.forEach(([mm, id], i) => { mm.fragmentShader = inst(keep[i], id, mode); mm.needsUpdate = true; });
      R.setRenderTarget(rt); R.setClearColor(0x000000, 0); R.clear(); R.render(GL.scene, cam); R.readRenderTargetPixels(rt, 0, 0, W, H, buf); R.setRenderTarget(null);
      return buf.slice();
    };
    const A = pass('A'), B = pass('B'), C = pass('C');
    mats.forEach(([mm], i) => { mm.fragmentShader = keep[i]; mm.needsUpdate = true; });
    const st = {};
    for (let p = 0; p < W * H; p++) {
      const k = p * 4, id = A[k + 2] - 200;
      if (id < 0 || id > 3 || B[k + 2] - 200 !== id) continue;
      const s = st[id] = st[id] || { px: 0, noise: 0, hash: 0, oct: 0, flags: {}, lodFull: 0, lodNone: 0, octK: 0, hiNoise: 0 };
      s.px++; s.noise += A[k]; s.hash += A[k + 1]; s.oct += A[k + 3];
      if (A[k] >= 12) s.hiNoise++;
      const g = B[k];
      for (const [bit, name] of [[1, 'flat'], [2, 'sinus'], [4, 'cell'], [8, 'mitoLoop'], [16, 'nucleus'], [32, 'redcell'], [64, 'warp0'], [128, 'liverLook']]) if (g & bit) s.flags[name] = (s.flags[name] || 0) + 1;
      if (C[k] >= 254) s.lodFull++; if (C[k] <= 1) s.lodNone++; s.octK += C[k + 1] * 4 / 255;
    }
    const N = W * H;
    out.mat = Object.fromEntries(Object.entries(st).map(([id, s]) => [['face', 'hole', 'room', 'holeRoom'][id], {
      share: +(s.px / N).toFixed(3), noiseAvg: +(s.noise / s.px).toFixed(2), hashAvg: +(s.hash / s.px).toFixed(2), octCallsAvg: +(s.oct / s.px).toFixed(2), hiNoise: +(s.hiNoise / s.px).toFixed(3),
      lodW1: +(s.lodFull / s.px).toFixed(3), lodW0: +(s.lodNone / s.px).toFixed(3), octKavg: +(s.octK / s.px).toFixed(2),
      flags: Object.fromEntries(Object.entries(s.flags).map(([n, c]) => [n, +(c / s.px).toFixed(3)])) }]));
    out.err = window.__errors.slice(0, 3);
    return out;
  }, { W, H });
  console.log(`rec ${rec} Z ${z}: ` + JSON.stringify(r));
  await pg.close();
}
await b.close(); srv.close();
