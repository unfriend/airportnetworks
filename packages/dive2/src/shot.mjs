// Pictures of the dive in the harness (src/harness.html; README.md, "Pictures"), and the picture tests I and J (src/SPEC.md,
// section 10). Builds the harness's bundle (build.mjs --harness), serves the app's folder on a free port itself.
//
// Pictures: for each query writes <out>/<prefix>-<k>.png, printing the draw counts and page errors.
// usage (from anywhere): node packages/dive2/src/shot.mjs "<query>|<query>|..." <prefix> [--out <dir>] [--size 640x400]
//                                                         [--bundle <file>]
//   each query is the harness's (z=3.2, t=100&noscale, z=-5&only=cell,nucleus ...); <dir> defaults to src/shots/
//   (git-ignored). --bundle <file>: a bundle built elsewhere (build.mjs --harness --out <file>, a set builder's private
//   build): it is served in place of src/shots/bundle.js and no bundle is built here. Keep pictures few and small
//   (AGENTS.md, "Working economically").
// shortcut: "along:8" (or along:<n>) for n pictures evenly along the story's Z.
//
// The picture tests (320 x 200 unless --size, the scale and the focus's cross masked out, one page load for the run):
//   I  the pop sweep: node packages/dive2/src/shot.mjs [<prefix>] --sweep z0:z1[:0.01] | --band <key|name|1..12|all>
//      Frame n, magnified by 10^(Z_n - Z_n+1) about the focus's point on screen, predicts frame n+1 (the zoom is pure
//      expansion about the focus, so whatever else differs is a pop, a cut or a blink). Per step: mean absolute difference
//      (0..1, RGB) <= 0.03, 99th percentile of the 16 x 16 pixel tiles' means <= 0.15; and the frame's mean luminance never
//      falls over 30 % within 0.05 decades (a fade to black). A band is swept from its z0 to its z1 (--step, default 0.01).
//   J  tier swaps: node packages/dive2/src/shot.mjs [<prefix>] --swaps <z0:z1|key|all>
//      (a) every hard swap: Z is scanned (0.005 decades, nothing drawn) for a change of what is drawn (an object's
//          visible, a draw range, an instance count); each change is bisected to 1e-8 decades and the frames just either
//          side compared; (b) every declared tier's blend (each set's tiers: in at lo, out at hi, DIVE_TIER.blend wide):
//          at the blend's middle the frame is drawn with every diveTier weight forced to the blend's start (tier A) and to
//          its end (tier B). Both: mean absolute difference <= 0.02. (Forcing reaches only the weights a set takes from
//          diveTier; a set's own ramps show in (a) and in I.)
//   K  your head's room, around you: node packages/dive2/src/shot.mjs --clear [step] (default 0.05 decades): nothing drawn
//      nearer your eyes than 0.35 m at any Z (six 48 x 48 views from the eyes, each pixel's true distance from its depth)
//      (--lean: also with the head 0.45 m back, crouched, 0.4 m aside and 0.3 m up: since 14 December 2026 there is no
//      clear ball about the head, nothing hides as it comes close, so these places are reported, never a failure)
//   Also: --xr (the headset's core), --sur [--look fwd|up|back] (around you, from your eyes: the frame is then predicted
//   from the last by 2D magnification about the focus's point, which leaves out the parallax of a 3D growth; small steps), --only a,b (draw only these levels), --pics <n> (the n worst steps as pictures, three
//   panels: predicted, drawn, difference x4; default 2, 0 none), --bundle <file>. Exits 1 when a check fails.
//   A whole sweep at 0.01 is about 1,570 frames: run it by band (--band all runs every band in one page, a line each).
//   M  the shaders in every mode (the fix round of v329): node packages/dive2/src/shot.mjs --compile [step] (default 0.25
//      decades): the harness in each of five modes (around you in AR, around you, a ball in AR, a ball, the page) draws
//      Z from 7.3 to -8.4 with the scale on, so every material's program is made in that mode's uniforms; any page error
//      or console error or warning (three.js's shader errors among them) fails it. Also per mode: every material diveClip
//      gave a uDBl has it 1 exactly while it blends (diveSee), and, in AR, the share of the view the room shows through at
//      each band's middle (printed; around you in AR the bands over the ground, 1 to 4, must show some: no painted sky).
import fs from 'fs';
import path from 'path';
import { execFileSync } from 'child_process';
import { fileURLToPath, pathToFileURL } from 'url';
const here = path.dirname(fileURLToPath(import.meta.url)), root = path.join(here, '..', '..', '..');
const args = process.argv.slice(2), opt = n => { const i = args.indexOf(n); return i >= 0 ? args.splice(i, 2)[1] : null; };
const flag = n => { const i = args.indexOf(n); if (i >= 0) args.splice(i, 1); return i >= 0; };
const sweepArg = opt('--sweep'), bandArg = opt('--band'), swapsArg = opt('--swaps'), clearArg = opt('--clear'), compileArg = args.includes('--compile') ? (/^[\d.]+$/.test(args[args.indexOf('--compile') + 1] || '') ? opt('--compile') : (flag('--compile'), '0.25')) : null;
const testing = !!(sweepArg || bandArg || swapsArg || clearArg || compileArg);
const out = path.resolve(opt('--out') || path.join(here, 'shots')), [w, h] = (opt('--size') || (testing ? '320x200' : '640x400')).split('x').map(Number);
const bundle = opt('--bundle'), stepArg = opt('--step'), onlyArg = opt('--only'), picsArg = opt('--pics'), xr = flag('--xr'), sur = flag('--sur') || !!clearArg, lookArg = opt('--look');
const pics = picsArg === null ? 2 : Math.max(0, +picsArg | 0);
let [queries, prefix = 'shot'] = args;
if (testing) { prefix = args[0] || (swapsArg ? 'swaps' : 'sweep'); queries = null; }
if (!queries && !testing) { console.log('usage: node packages/dive2/src/shot.mjs "<query>|<query>" <prefix> [--out <dir>] [--size 640x400] [--bundle <file>]\n       node packages/dive2/src/shot.mjs [<prefix>] --sweep z0:z1[:step] | --band <key|all> | --swaps <z0:z1|key|all> [--xr] [--only a,b] [--pics n]'); process.exit(1); }
const al = queries && /^along:(\d+)$/.exec(queries);
if (al) { const n = +al[1]; queries = Array.from({ length: n }, (_, i) => `z=${(7.3 - 15.7 * i / (n - 1)).toFixed(3)}`).join('|'); }
if (bundle) { if (!fs.existsSync(bundle)) { console.log(`no bundle at ${bundle}`); process.exit(1); } }
else execFileSync(process.execPath, [path.join(here, 'build.mjs'), '--harness'], { stdio: 'inherit' });
const { serve } = await import(pathToFileURL(path.join(root, 'tools', 'lib', 'serve.mjs')).href);
let chromium;
try { ({ chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright')); }
catch (e) { console.log('Playwright not found: set PLAYWRIGHT_MODULE (or link node_modules, CLAUDE.md)'); process.exit(1); }
fs.mkdirSync(out, { recursive: true });
const srv = await serve(root);
const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const pg = await b.newPage({ viewport: { width: w, height: h } });
// a private bundle: the harness asks for /dive2-private-bundle.js, answered from the file
if (bundle) await pg.route(u => new URL(u).pathname === '/dive2-private-bundle.js', r => r.fulfill({ status: 200, contentType: 'text/javascript', body: fs.readFileSync(path.resolve(bundle), 'utf8') }));
const errs = [];
pg.on('pageerror', e => errs.push(e.stack || e.message));
pg.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') errs.push(m.type() + ': ' + m.text()); });
const harness = q => `${srv.url}packages/dive2/src/harness.html?${q}${bundle ? '&bundle=/dive2-private-bundle.js' : ''}`;
const errLine = () => console.log('errors:', JSON.stringify(errs.filter(e => !/favicon|GL Driver/.test(e))));

if (!testing) {
  let k = 0;
  for (const q of queries.split('|')) {
    await pg.goto('about:blank');
    await pg.goto(harness(q));
    try { await pg.waitForFunction('window.__ready === true', null, { timeout: 90000 }); } catch (e) { errs.push('timeout waiting for the first frame: ' + q); }
    await pg.waitForTimeout(300);
    const st = await pg.evaluate(() => window.__stats);
    const f = path.join(out, `${prefix}-${k++}.png`);
    await pg.screenshot({ path: f });
    console.log(f, q, JSON.stringify(st));
  }
  errLine();
  await b.close(); await srv.close();
  process.exit(0);
}

// ---------------------------------------------------------------------------------------------- M the shaders --
if (compileArg) {
  const st = +compileArg || 0.25, MODES = ['sur&ar', 'sur', 'xr&ar', 'xr', ''];
  let failsM = 0;
  for (const m of MODES) {
    const name = m || 'page';
    errs.length = 0;
    await pg.goto('about:blank');
    await pg.goto(harness(`z=7.3&nofocus${m ? '&' + m : ''}`));
    try { await pg.waitForFunction('window.__ready === true', null, { timeout: 90000 }); } catch (e) { errs.push('timeout waiting for the harness'); }
    await pg.waitForTimeout(300);
    const r = await pg.evaluate(st => {
      const xr = Q.has('xr') || Q.has('sur'), sur = Q.has('sur'), ar = Q.has('ar'), S2 = {}, gl = renderer.getContext(), cv = renderer.domElement, W = cv.width, H = cv.height;
      const sc = GL.sets.scale, bl = [];
      const step = z => { const t = diveTAt(z); K.U.uTime.value = t; diveApply(z, t, S2, { xr, sur, ar, eye: [0, 0, 1] }); sc.group.visible = true; sc.update(S2, t, 0); renderer.render(scene, camera); };
      // (every material with its own uDBl: 1 exactly while it blends, after each frame's updates)
      const blCheck = z => scene.traverse(o => { const m = o.material; if (!m || !m.userData || !m.userData.diveBl) return; const want = m.transparent || m.blending !== THREE.NormalBlending ? 1 : 0; if (m.userData.diveBl.value !== want && bl.length < 6) bl.push(`Z ${z.toFixed(2)} ${o.parent && o.parent.name || ''}/${o.type} ${m.type} uDBl ${m.userData.diveBl.value}, blends ${want}`); });
      let n = 0;
      for (let z = 7.3; z >= -8.4 - 1e-9; z -= st) { step(z); blCheck(z); n++; }
      const bands = DIVE_BANDS.map((b, i) => {
        step((b.z0 + b.z1) / 2);
        const px = new Uint8Array(W * H * 4); gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, px);
        let c = 0; for (let j = 3; j < px.length; j += 4) if (px[j] < 8) c++;
        return { i: i + 1, key: b.key, room: c / (W * H) };
      });
      return { n, bl, bands };
    }, st);
    const e = errs.filter(x => !/favicon|GL Driver/.test(x));
    const arM = /&ar$/.test(m), low = arM && /^sur/.test(m) ? r.bands.filter(b => b.i <= 4 && b.room < 0.01) : [];
    const okm = !e.length && !r.bl.length && !low.length;
    if (!okm) failsM++;
    console.log(`${okm ? 'ok  ' : 'FAIL'} M ${name} (${r.n} Z every ${st} decades): ${e.length} errors${e.length ? ': ' + e.slice(0, 3).join(' | ').slice(0, 600) : ''}; uDBl ${r.bl.length ? 'wrong: ' + r.bl.join('; ') : 'right'}${arM ? `; the room shows through ${r.bands.map(b => `${b.i} ${b.key} ${(100 * b.room).toFixed(0)}%`).join(', ')}${low.length ? ' (bands 1 to 4 must show some)' : ''}` : ''}`);
  }
  await b.close(); await srv.close();
  console.log(failsM ? `FAIL: ${failsM} failed` : 'ok');
  process.exit(failsM ? 1 : 0);
}

// ------------------------------------------------------------------------------------------- the picture tests --
// The page's side: drawn in the harness's own scene with its camera (the harness's globals), read back at once
// (readPixels in the same task as the draw), compared in the page; only numbers and the worst pictures come back.
const PAGE = String.raw`
window.__dv = (() => {
  const gl = renderer.getContext(), cv = renderer.domElement, W = cv.width, H = cv.height, S2 = {}, V = new THREE.Vector3();
  const xr = Q.has('xr') || Q.has('sur'), sur = Q.has('sur'), only = Q.get('only') ? new Set(Q.get('only').split(',')) : null;
  // diveTier forced: every weight taken as if f were 10^shift times larger (J's tier A and B)
  const tier0 = window.diveTier;
  let shift = 0;
  window.diveTier = (f, lo, hi) => tier0(shift ? f * Math.pow(10, shift) : f, lo, hi);
  const set = (z, sh = 0, head = null) => {
    shift = sh;
    const t = diveTAt(z);
    K.U.uTime.value = t;
    diveApply(z, t, S2, { xr, sur, head, eye: [0, 0, 1] });
    if (only) for (const k of DIVE_CHAIN) if (!only.has(k)) GL.sets[k].group.visible = false;
    if (sur) { const c = diveMed(z); renderer.setClearColor(new THREE.Color(c[0], c[1], c[2]), 1); }
    GL.sets.scale.group.visible = false;
    shift = 0;
  };
  const draw = (z, sh = 0) => {
    set(z, sh);
    shift = sh; renderer.render(scene, camera); shift = 0;
    const px = new Uint8Array(W * H * 4);
    gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, px);
    // the focus on screen (GL's pixels, bottom-up): the world's origin
    world.updateMatrixWorld(true); camera.updateMatrixWorld(true);
    V.set(0, 0, 0).applyMatrix4(world.matrixWorld).project(camera);
    let L = 0;
    for (let i = 0; i < px.length; i += 4) L += 0.2126 * px[i] + 0.7152 * px[i + 1] + 0.0722 * px[i + 2];
    return { px, cx: (V.x + 1) / 2 * W, cy: (V.y + 1) / 2 * H, lum: L / (W * H * 255) };
  };
  // B predicted from A magnified by k about A's focus: mean |diff| over RGB (0..1), the 16 x 16 tiles' 99th percentile;
  // keep: the three panels (predicted, drawn, difference x4) for a picture
  const cmp = (A, B, k, keep) => {
    const T = 16, tw = Math.ceil(W / T), th = Math.ceil(H / T), ts = new Float64Array(tw * th), tn = new Float64Array(tw * th);
    const P = keep ? new Uint8ClampedArray(W * H * 4) : null, Dd = keep ? new Uint8ClampedArray(W * H * 4) : null;
    let sum = 0;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const qx = A.cx + (x + 0.5 - B.cx) / k - 0.5, qy = A.cy + (y + 0.5 - B.cy) / k - 0.5;
      const x0 = Math.max(0, Math.min(W - 1, Math.floor(qx))), y0 = Math.max(0, Math.min(H - 1, Math.floor(qy)));
      const x1 = Math.min(W - 1, x0 + 1), y1 = Math.min(H - 1, y0 + 1), fx = Math.max(0, Math.min(1, qx - x0)), fy = Math.max(0, Math.min(1, qy - y0));
      const o = 4 * (y * W + x);
      let d = 0;
      for (let c = 0; c < 3; c++) {
        const a = A.px[4 * (y0 * W + x0) + c] * (1 - fx) * (1 - fy) + A.px[4 * (y0 * W + x1) + c] * fx * (1 - fy) + A.px[4 * (y1 * W + x0) + c] * (1 - fx) * fy + A.px[4 * (y1 * W + x1) + c] * fx * fy;
        const e = Math.abs(a - B.px[o + c]);
        d += e;
        if (keep) { P[o + c] = a; Dd[o + c] = e * 4; }
      }
      if (keep) { P[o + 3] = 255; Dd[o + 3] = 255; }
      d /= 3 * 255; sum += d;
      const ti = Math.floor(y / T) * tw + Math.floor(x / T); ts[ti] += d; tn[ti]++;
    }
    const tm = Array.from(ts, (s, i) => s / tn[i]).sort((a, b) => a - b), p99 = tm[Math.min(tm.length - 1, Math.floor(0.99 * tm.length))];
    let pic = null;
    if (keep) {
      // three panels side by side, turned the right way up (GL's rows run bottom-up)
      const c2 = document.createElement('canvas'); c2.width = 3 * W + 8; c2.height = H;
      const x2 = c2.getContext('2d'); x2.fillStyle = '#fff'; x2.fillRect(0, 0, c2.width, H);
      [P, B.px, Dd].forEach((buf, j) => {
        const im = x2.createImageData(W, H);
        for (let y = 0; y < H; y++) im.data.set(buf.subarray(4 * (H - 1 - y) * W, 4 * (H - y) * W), 4 * y * W);
        for (let i = 3; i < im.data.length; i += 4) im.data[i] = 255;
        x2.putImageData(im, j * (W + 4), 0);
      });
      pic = c2.toDataURL('image/png');
    }
    return { mean: sum / (W * H), p99, pic };
  };
  let prev = null;
  // I: one step of the sweep (the first only draws)
  const step = (z, keepWorse) => {
    const cur = draw(z);
    let r = { z, lum: cur.lum, mean: 0, p99: 0 };
    if (prev) {
      const k = Math.pow(10, prev.z - z), c = cmp(prev.f, cur, k, false);
      r = { z, lum: cur.lum, mean: c.mean, p99: c.p99 };
      if (keepWorse !== null && c.mean > keepWorse) r.pic = cmp(prev.f, cur, k, true).pic;
    }
    prev = { z, f: cur };
    return r;
  };
  const reset = () => { prev = null; };
  // what is drawn at z, as a string (J's hard swaps: nothing rendered)
  const sig = z => {
    set(z);
    const parts = [];
    for (const k of DIVE_CHAIN) {
      const g = GL.sets[k].group;
      if (!g.visible) { parts.push(k + ':-'); continue; }
      const walk = (o, p) => {
        if (!o.visible) return;
        const m = [].concat(o.material || []), dr = o.geometry && o.geometry.drawRange;
        if (o.isMesh || o.isPoints || o.isLine) parts.push(p + (m.some(x => x.visible !== false) ? '' : 'h') + (dr ? dr.start + '+' + dr.count : '') + (o.isInstancedMesh ? 'i' + o.count : ''));
        o.children.forEach((c, j) => walk(c, p + '.' + j));
      };
      walk(g, k);
    }
    return parts.join(' ');
  };
  // which objects differ between two signatures (for the report)
  const what = (a, b) => {
    const A = new Set(a.split(' ')), B = new Set(b.split(' '));
    const d = [...A].filter(x => !B.has(x)).map(x => '-' + x).concat([...B].filter(x => !A.has(x)).map(x => '+' + x));
    return d.slice(0, 4).join(' ') + (d.length > 4 ? ' (+' + (d.length - 4) + ')' : '');
  };
  const pair = (zA, shA, zB, shB, keep) => {
    const A = draw(zA, shA), B = draw(zB, shB);
    return cmp(A, B, Math.pow(10, zA - zB), keep);
  };
  const tiers = () => DIVE_CHAIN.map(k => ({ k, L: GL.sets[k].L, tiers: GL.sets[k].tiers || {} }));
  // K: around you, what is drawn nearer your eyes than near metres: six views from the eyes (a cube, 48 x 48 each), the
  // far plane at near metres (in view units), on a clear of alpha 0; returns the pixels drawn and the level drawing most
  // (each view's depth turned into the true distance from the eyes by a quad: a pixel counts when it is nearer than near)
  const rt = new THREE.WebGLRenderTarget(48, 48), rt2 = new THREE.WebGLRenderTarget(48, 48), cc = new THREE.PerspectiveCamera(90, 1, 0.002, 1), buf = new Uint8Array(48 * 48 * 4);
  rt.depthTexture = new THREE.DepthTexture(48, 48); rt.depthTexture.type = THREE.UnsignedIntType;
  const qm = new THREE.ShaderMaterial({ uniforms: { tD: { value: rt.depthTexture }, tC: { value: rt.texture }, uN: { value: 0.002 }, uF: { value: 1 }, uLim: { value: 1 } },
    vertexShader: 'varying vec2 vU; void main() { vU = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
    fragmentShader: 'uniform sampler2D tD, tC; uniform float uN, uF, uLim; varying vec2 vU; void main() { float d = texture2D(tD, vU).x; if (texture2D(tC, vU).a < 0.02 || d >= 1.0 || d < 1e-4) { gl_FragColor = vec4(0.0); return; } float z = 2.0 * d - 1.0, lz = 2.0 * uN * uF / (uF + uN - z * (uF - uN)); vec2 q = vU * 2.0 - 1.0; float r = lz * sqrt(1.0 + dot(q, q)); gl_FragColor = vec4(clamp(r / uLim, 0.0, 1.0), 1.0, 1.0, r < uLim ? 1.0 : 0.0); }',
    depthTest: false, depthWrite: false });
  const qs = new THREE.Scene(), qc = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), qq = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), qm); qq.frustumCulled = false; qs.add(qq);
  const near1 = () => { renderer.setRenderTarget(rt2); renderer.clear(); renderer.render(qs, qc); renderer.readRenderTargetPixels(rt2, 0, 0, 48, 48, buf); renderer.setRenderTarget(rt); let k = 0; for (let i = 3; i < buf.length; i += 4) if (buf[i] > 127) { k++; DMIN = Math.min(DMIN, buf[i - 3] / 255); } return k; };
  let DMIN = 1;
  const DIRS = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
  // (off: the head moved from where the room places your eyes, metres [x, y, z]: leaning, crouching; it moves
  // the cameras only: nothing in the dive follows your head since 14 December 2026)
  const clear = (z, near, off = [0, 0, 0]) => {
    const m = DIVE.sur.m, E = new THREE.Vector3(off[0] / m, DIVE.sur.below / m + off[1] / m, DIVE.sur.ahead / m + off[2] / m);
    set(z, 0, E);   // (the harness's root is the world: the head given in the world is the content frame's)
    cc.far = near / m * 1.75; cc.updateProjectionMatrix(); cc.position.copy(E); qm.uniforms.uF.value = cc.far; qm.uniforms.uLim.value = near / m;
    const cl = renderer.getClearColor(new THREE.Color()), ca = renderer.getClearAlpha();
    // (a material's polygon offset moves its depth, not its place: at this near plane and a grazing angle it read a
    // surface 0.5 m away as 0.2 m; the true distance is wanted, so K draws without it; the backdrop is no thing at all)
    const po = []; scene.traverse(o => { const m = o.material; if (m && m.polygonOffset) { po.push(m); m.polygonOffset = false; } });
    const bgv = DIVE.bg && DIVE.bg.visible; if (DIVE.bg) DIVE.bg.visible = false;
    renderer.setClearColor(0x000000, 0); renderer.setRenderTarget(rt);
    let n = 0, who = '';
    const vis = DIVE_CHAIN.filter(k => GL.sets[k].group.visible);
    for (const d of DIRS) {
      cc.up.set(d[1] ? 0 : 0, d[1] ? 0 : 1, d[1] ? -1 : 0); cc.lookAt(E.x + d[0], E.y + d[1], E.z + d[2]); cc.updateMatrixWorld(true);
      renderer.clear(); renderer.render(scene, cc);
      const k = near1();
      if (k && !who) {
        // which level: drawn alone
        for (const s of vis) {
          for (const o of vis) GL.sets[o].group.visible = o === s;
          renderer.clear(); renderer.render(scene, cc);
          const q = near1();
          if (q) {
            who = s;
            // which of its objects (its drawables, one at a time)
            const objs = []; GL.sets[s].group.traverse(o => { if ((o.isMesh || o.isPoints || o.isLine) && o.visible) objs.push(o); });
            for (const o of objs) {
              for (const x of objs) x.visible = x === o;
              renderer.clear(); renderer.render(scene, cc);
              const r = near1();
              if (r) { who += ':' + (o.isInstancedMesh ? 'instanced' : o.isPoints ? 'points' : o.isLine ? 'lines' : 'mesh') + objs.indexOf(o); break; }
            }
            for (const x of objs) x.visible = true;
            break;
          }
        }
        for (const o of vis) GL.sets[o].group.visible = true;
      }
      n += k;
    }
    renderer.setRenderTarget(null); renderer.setClearColor(cl, ca);
    for (const m of po) m.polygonOffset = true;
    if (DIVE.bg) DIVE.bg.visible = bgv;
    const dm = DMIN; DMIN = 1;
    return { z, n, who, d: +(dm * near).toFixed(3), off };
  };
  return { step, reset, sig, what, pair, tiers, clear, W, H, blend: DIVE_TIER.blend };
})();
`;
const z0z1 = () => {
  const B = BANDS, a = swapsArg || bandArg;
  if (sweepArg) { const [p, q, s] = sweepArg.split(':').map(Number); return [{ key: 'sweep', name: `Z ${p} to ${q}`, z0: Math.max(p, q), z1: Math.min(p, q), step: s || +stepArg || 0.01 }]; }
  if (a === 'all') return B.map(x => Object.assign({}, x));
  if (/^-?[\d.]+:-?[\d.]+$/.test(a)) { const [p, q] = a.split(':').map(Number); return [{ key: 'range', name: `Z ${p} to ${q}`, z0: Math.max(p, q), z1: Math.min(p, q) }]; }
  const x = B.find((y, i) => y.key === a || y.name === a || String(i + 1) === a);
  if (!x) { console.log(`no band ${a}: ${B.map(y => y.key).join(', ')}, all`); process.exit(1); }
  return [Object.assign({}, x)];
};
let BANDS = null, fails = 0;
const q = `z=7.3&noscale&nofocus${xr ? '&xr' : ''}${sur ? `&sur&look=${lookArg || 'fwd'}` : ''}${onlyArg ? `&only=${onlyArg}` : ''}`;
await pg.goto(harness(q));
try { await pg.waitForFunction('window.__ready === true', null, { timeout: 90000 }); } catch (e) { console.log('timeout waiting for the harness'); errLine(); await b.close(); await srv.close(); process.exit(1); }
await pg.waitForTimeout(300);
await pg.addScriptTag({ content: PAGE });
BANDS = await pg.evaluate(() => DIVE_BANDS.map(x => ({ key: x.key, name: x.name, z0: x.z0, z1: x.z1 })));
const savePic = (url, name) => { const f = path.join(out, name); fs.writeFileSync(f, Buffer.from(url.split(',')[1], 'base64')); return f; };
console.log(`dive picture tests at ${w} x ${h}${xr ? ', the core' : ''}${sur ? `, around you (looking ${lookArg || 'fwd'})` : ''}${onlyArg ? `, only ${onlyArg}` : ''}${bundle ? `, bundle ${bundle}` : ''}`);

// ---------------------------------------------------------------------------------------------- I the sweep --
if (sweepArg || bandArg) {
  const worst = [];   // the steps kept as pictures: [{ mean, z, pic }]
  for (const band of z0z1()) {
    const st = band.step || +stepArg || 0.01, n = Math.max(1, Math.round((band.z0 - band.z1) / st));
    await pg.evaluate(() => __dv.reset());
    const R = [];
    for (let i = 0; i <= n; i += 20) {
      const zs = []; for (let j = i; j <= Math.min(n, i + 19); j++) zs.push(band.z0 - (band.z0 - band.z1) * j / n);
      // a step's three panels come back only when it is worse than the least of the worst kept so far
      const keep = pics ? (worst.length < pics ? -1 : worst[worst.length - 1].mean) : null;
      const rs = await pg.evaluate(([zs, keep]) => zs.map(z => __dv.step(z, keep)), [zs, keep]);
      for (const r of rs) {
        if (r.pic) { worst.push({ mean: r.mean, z: r.z, pic: r.pic, band: band.key }); worst.sort((a, c) => c.mean - a.mean); worst.length = Math.min(worst.length, pics); }
        delete r.pic; R.push(r);
      }
    }
    const S = R.slice(1), bad = [];
    const wm = S.reduce((a, r) => (r.mean > a.mean ? r : a), { mean: 0, z: NaN }), wp = S.reduce((a, r) => (r.p99 > a.p99 ? r : a), { p99: 0, z: NaN });
    for (const r of S) { if (r.mean > 0.03) bad.push(`Z ${r.z.toFixed(3)} mean ${r.mean.toFixed(3)}`); else if (r.p99 > 0.15) bad.push(`Z ${r.z.toFixed(3)} tiles ${r.p99.toFixed(3)}`); }
    // luminance: never down over 30 % within 0.05 decades (frames darker than 2 % are counted from 2 %)
    const falls = [];
    for (let i = 0; i < R.length; i++) for (let j = i + 1; j < R.length && R[i].z - R[j].z <= 0.05 + 1e-9; j++) {
      const a = Math.max(R[i].lum, 0.02);
      if (R[j].lum < 0.7 * a) { falls.push(`Z ${R[i].z.toFixed(3)} to ${R[j].z.toFixed(3)}: ${R[i].lum.toFixed(3)} to ${R[j].lum.toFixed(3)}`); break; }
    }
    const lm = R.reduce((a, r) => Math.min(a, r.lum), 1), okb = !bad.length && !falls.length;
    if (!okb) fails++;
    console.log(`${okb ? 'ok  ' : 'FAIL'} I ${band.key} (Z ${band.z0} to ${band.z1}, ${S.length} steps): worst mean ${wm.mean.toFixed(4)} at ${wm.z.toFixed(3)}, worst tiles ${wp.p99.toFixed(3)} at ${wp.z.toFixed(3)}, darkest ${lm.toFixed(3)}`
      + (bad.length ? `; ${bad.length} steps over: ${bad.slice(0, 5).join(', ')}${bad.length > 5 ? ' ...' : ''}` : '') + (falls.length ? `; luminance falls: ${falls.slice(0, 3).join(', ')}${falls.length > 3 ? ` (+${falls.length - 3})` : ''}` : ''));
  }
  worst.forEach((x, i) => console.log(`  picture ${savePic(x.pic, `${prefix}-worst-${i}.png`)}: ${x.band}, the step to Z ${x.z.toFixed(3)}, mean ${x.mean.toFixed(4)} (predicted | drawn | difference x4)`));
}

// ------------------------------------------------------------------------------------------ K your head's room --
// Around you (--clear <step>, with --sur implied): every <step> decades from Z 7.3 to -8.4, nothing drawn nearer your
// eyes than 0.35 m (the six views of a cube from the eyes, each pixel's distance from its depth)
// (--lean: also with the head moved: 0.45 m back, 0.4 m down and 0.25 m back (crouching), 0.4 m to the side, 0.3 m up;
// reported only: nothing hides as your head comes close (the owner, 14 December 2026), so a moved head may come nearer)
const LEAN = flag('--lean') ? [[0, 0, 0], [0, 0, 0.45], [0, -0.4, 0.25], [0.4, 0, 0], [0, 0.3, 0]] : [[0, 0, 0]];
if (clearArg) {
  const st = +clearArg || 0.05, n = Math.round(15.7 / st), hits = [];
  for (let i = 0; i <= n; i += 25) {
    const zs = []; for (let j = i; j <= Math.min(n, i + 24); j++) zs.push(7.3 - 15.7 * j / n);
    const rs = await pg.evaluate(([zs, offs]) => zs.flatMap(z => offs.map(o => __dv.clear(z, 0.35, o))), [zs, LEAN]);
    for (const r of rs) if (r.n) hits.push(r);
  }
  // (only the seated eyes can fail: what comes nearer a moved head is told, not refused)
  const moved = hits.filter(r => r.off.some(x => x)), seated = hits.filter(r => !r.off.some(x => x));
  if (moved.length) console.log(`info K: with your head moved, ${moved.length} Z where something comes nearer than 0.35 m (nothing hides near the head since 14 December 2026): ${moved.slice(0, 4).map(r => `Z ${r.z.toFixed(2)} head [${r.off}] ${r.who} (${r.d} m)`).join(', ')}${moved.length > 4 ? ' ...' : ''}`);
  hits.splice(0, hits.length, ...seated);
  if (hits.length) fails++;
  console.log(`${hits.length ? 'FAIL' : 'ok  '} K (${n + 1} Z every ${st} decades${LEAN.length > 1 ? `, ${LEAN.length} head places` : ''}): ${hits.length ? `${hits.length} Z with something nearer your eyes than 0.35 m: ${hits.slice(0, 8).map(r => `Z ${r.z.toFixed(2)}${r.off.some(x => x) ? ` head [${r.off}]` : ''} ${r.who} (${r.n} px, ${r.d} m)`).join(', ')}${hits.length > 8 ? ' ...' : ''}` : 'nothing nearer your eyes than 0.35 m'}`);
}

// ---------------------------------------------------------------------------------------------- J tier swaps --
if (swapsArg) {
  const ev = [];
  for (const band of z0z1()) {
    // (a) hard swaps: scan, then bisect each change of what is drawn
    const found = await pg.evaluate(([z0, z1]) => {
      const n = Math.round((z0 - z1) / 0.005), out = [];
      let pz = z0, ps = __dv.sig(z0);
      for (let i = 1; i <= n; i++) {
        const z = z0 - (z0 - z1) * i / n, s = __dv.sig(z);
        if (s !== ps) {
          let a = pz, b = z, sa = ps;
          for (let j = 0; j < 22; j++) { const m = (a + b) / 2, sm = __dv.sig(m); if (sm === sa) a = m; else b = m; }
          out.push({ za: a, zb: b, what: __dv.what(sa, __dv.sig(b)) });
        }
        pz = z; ps = s;
      }
      return out;
    }, [band.z0, band.z1]);
    for (const f of found) ev.push({ kind: 'swap', z: (f.za + f.zb) / 2, za: f.za, zb: f.zb, shA: 0, shB: 0, what: f.what });
    // (b) declared blends: forced to each end of the blend at its middle
    const T = await pg.evaluate(() => __dv.tiers()), bl = await pg.evaluate(() => __dv.blend);
    for (const s of T) for (const [name, r] of Object.entries(s.tiers)) {
      if (!Array.isArray(r)) continue;
      const ends = [];
      if (r[0] !== null && r[0] > -3 + 1e-9) ends.push([r[0] + bl / 2, 'in']);
      if (r[1] !== null && r[1] < 2.5 - 1e-9) ends.push([r[1] - bl / 2, 'out']);
      for (const [lf, io] of ends) {
        const z = s.L - lf;
        if (z > band.z0 || z < band.z1) continue;
        ev.push({ kind: 'blend', z, za: z, zb: z, shA: -(bl / 2 + 0.01), shB: bl / 2 + 0.01, what: `${s.k} ${name} ${io} (log f ${lf.toFixed(2)})` });
      }
    }
  }
  ev.sort((a, c) => c.z - a.z);
  // dedupe swaps closer than 1e-6 (one event can be seen from two bands' ends)
  const E = ev.filter((e, i) => !i || e.kind !== 'swap' || Math.abs(e.z - ev[i - 1].z) > 1e-6);
  const R = [];
  for (let i = 0; i < E.length; i += 10) {
    const part = E.slice(i, i + 10);
    const rs = await pg.evaluate(p => p.map(e => { const c = __dv.pair(e.za, e.shA, e.zb, e.shB, false); return { mean: c.mean, p99: c.p99 }; }), part);
    rs.forEach((r, j) => R.push(Object.assign({}, part[j], r)));
  }
  const bad = R.filter(r => r.mean > 0.02), swaps = R.filter(r => r.kind === 'swap'), blends = R.filter(r => r.kind === 'blend');
  const same = blends.filter(r => r.mean === 0).length;
  const top = R.slice().sort((a, c) => c.mean - a.mean);
  if (bad.length) fails++;
  console.log(`${bad.length ? 'FAIL' : 'ok  '} J (${swaps.length} swaps, ${blends.length} blends${same ? `, ${same} blends identical when forced: not through diveTier, or no change` : ''}): worst ${top.slice(0, 5).map(r => `Z ${r.z.toFixed(4)} ${r.kind} ${r.what} ${r.mean.toFixed(4)}`).join('; ') || 'none'}`);
  for (const r of bad) console.log(`  over 0.02: Z ${r.z.toFixed(5)} ${r.kind}: ${r.what}: mean ${r.mean.toFixed(4)}, tiles ${r.p99.toFixed(3)}`);
  for (let i = 0; i < Math.min(pics, top.length); i++) {
    const r = top[i];
    if (!r.mean) break;
    const pic = await pg.evaluate(e => __dv.pair(e.za, e.shA, e.zb, e.shB, true).pic, r);
    console.log(`  picture ${savePic(pic, `${prefix}-worst-${i}.png`)}: Z ${r.z.toFixed(4)} ${r.kind} ${r.what}, mean ${r.mean.toFixed(4)} (tier A | tier B | difference x4)`);
  }
}
errLine();
await b.close(); await srv.close();
console.log(fails ? `FAIL: ${fails} failed` : 'ok');
process.exit(fails ? 1 : 0);
