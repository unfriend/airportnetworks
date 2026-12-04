// dive-lob builder: the pixel proof of the bench switches in the harness (software graphics), one page a bundle.
// usage: node proof.mjs <repo root> <bundle> [W H]
// env: RECS "95,105,..." (recording s), LOOKS "fwd" or per-second extras "139:up,back;150:up,back",
//      CONFIGS JSON [{name, ov: {'dive.lob': 'mito22'}, lod}], the first is the reference (usually {name:'shipped', ov:{}}),
//      REF <bundle>: also render the first config with this bundle and compare (the build's default against the shipped),
//      SAVE "<config>@<rec>@<look>,..." or "all": PNG pairs into SAVEDIR (<config>-s<rec>[-<look>]-shipped.png / -changed.png),
//      PAIRS "<rec>@<look>,..." (with REF): the first config beside REF's build, s<rec>[-<look>]-<config>.png / -deployed.png
import fs from 'fs'; import path from 'path'; import { pathToFileURL } from 'url';
const [root, bundle, Wa, Ha] = process.argv.slice(2);
const W = +(Wa || 640), H = +(Ha || 670);
const { serve } = await import(pathToFileURL(path.join(root, 'tools', 'lib', 'serve.mjs')).href);
const pw = await import('/opt/node22/lib/node_modules/playwright/index.js'); const chromium = pw.chromium || pw.default.chromium;
const { diveZ } = (await import(pathToFileURL('/tmp/claude-0/-home-user-airportnetworks/4aac1ac3-3322-564c-a6ef-42f870c735ab/scratchpad/dive-ft/clock.js').href)).default;
const RECS = (process.env.RECS || '139,150').split(',').map(Number);
const extra = {}; for (const p of (process.env.LOOKS || '').split(';').filter(Boolean)) { const [r, l] = p.split(':'); extra[+r] = l.split(','); }
const CONFIGS = JSON.parse(process.env.CONFIGS || '[{"name":"shipped","ov":{}}]');
const SAVE = process.env.SAVE || '', SAVEDIR = process.env.SAVEDIR || '/tmp/claude-0/-home-user-airportnetworks/4aac1ac3-3322-564c-a6ef-42f870c735ab/scratchpad/dive-c1/proof';
const want = (c, r, l) => SAVE === 'all' || SAVE.split(',').includes(`${c}@${r}@${l}`);
const srv = await serve(root);
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
async function open(file) {
  const pg = await b.newPage({ viewport: { width: W, height: H } });
  await pg.route(u => new URL(u).pathname === '/dive-private-bundle.js', r => r.fulfill({ status: 200, contentType: 'text/javascript', body: fs.readFileSync(file, 'utf8') }));
  const z0 = diveZ(RECS[0] / 1.1).toFixed(4);
  await pg.goto(`${srv.url}packages/dive/src/harness.html?z=${z0}&t=${(RECS[0] / 1.1).toFixed(3)}&noscale&nofocus&xr&sur&bundle=/dive-private-bundle.js`);
  await pg.waitForFunction('window.__ready === true', null, { timeout: 300000 });
  return pg;
}
// one picture: Z, t, look, a config; returns base64 RGBA (raw) and, when asked, a PNG data url
const shoot = (pg, a) => pg.evaluate(({ W, H, rec, Z, t, look, ov, lod, png }) => {
  const R = GL.renderer, cam = GL.camera, m = DIVE.sur.m, hy = DIVE.sur.below / m, hz = DIVE.sur.ahead / m;
  R.getDrawingBufferSize = v => v.set(1680, 1760 * 0.36);
  window.HOST = { bench: { ab: (n, d) => (n in ov ? ov[n] : d) } };
  cam.fov = 96; cam.aspect = W / H; cam.updateProjectionMatrix(); cam.position.set(0, hy, hz);
  if (look === 'up') cam.lookAt(0, hy + Math.sin(1.05), hz - Math.cos(1.05));
  else if (look === 'back') cam.lookAt(0, hy - Math.sin(0.35), hz + Math.cos(0.35));
  else cam.lookAt(0, hy - hz * Math.tan(17.7 * Math.PI / 180), 0);
  cam.updateMatrixWorld();
  K.U.uTime.value = t; K.U.uPx.value = 1760 * 0.36 * 0.5;
  diveApply(Z, t, S, { xr: true, sur: true, eye: [0, 0, 1], az: 0, dE: 0 });
  if (typeof diveDx === 'function') diveDx();
  if (lod !== undefined && lod !== null) DIVE.u.uDLod.value.set(lod * DIVE.u.uCoreR.value, (lod + 0.3) * DIVE.u.uCoreR.value);
  const c = diveMed(Z); R.setClearColor(new THREE.Color(c[0], c[1], c[2]), 1);
  GL.sets.scale.group.visible = false;
  const rt = window.__rt || (window.__rt = new THREE.WebGLRenderTarget(W, H, { depthBuffer: true }));
  R.setRenderTarget(rt); R.clear(); R.render(GL.scene, cam);
  const buf = new Uint8Array(W * H * 4); R.readRenderTargetPixels(rt, 0, 0, W, H, buf); R.setRenderTarget(null);
  let url = null;
  if (png) {
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const x = cv.getContext('2d'), im = x.createImageData(W, H);
    for (let y = 0; y < H; y++) im.data.set(buf.subarray((H - 1 - y) * W * 4, (H - y) * W * 4), y * W * 4);
    x.putImageData(im, 0, 0); url = cv.toDataURL('image/png');
  }
  let s = ''; for (let i = 0; i < buf.length; i += 32768) s += String.fromCharCode.apply(null, buf.subarray(i, i + 32768));
  return { raw: btoa(s), url, on: typeof DIVE_DX !== 'undefined' ? DIVE_DX.on : '', err: window.__errors.slice(0, 3) };
}, a);
const dec = s => Buffer.from(s, 'base64');
const diff = (A, B) => { let n = 0, mx = 0, sum = 0; for (let i = 0; i < A.length; i += 4) { const d = Math.max(Math.abs(A[i] - B[i]), Math.abs(A[i + 1] - B[i + 1]), Math.abs(A[i + 2] - B[i + 2])); if (d) { n++; sum += d; if (d > mx) mx = d; } } return { px: n, max: mx, mean: +(sum / (A.length / 4) / 255).toFixed(6) }; };
const savePng = (url, file) => { fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, Buffer.from(url.split(',')[1], 'base64')); };
const pg = await open(bundle), ref = process.env.REF ? await open(process.env.REF) : null;
const rows = [];
for (const rec of RECS) for (const look of ['fwd'].concat(extra[rec] || [])) {
  const t = rec / 1.1, Z = diveZ(t), tag = look === 'fwd' ? '' : '-' + look;
  const base = await shoot(pg, { W, H, rec, Z, t, look, ov: CONFIGS[0].ov || {}, lod: CONFIGS[0].lod, png: SAVE !== '' || !!process.env.PAIRS });
  const A = dec(base.raw), row = { rec, look, Z: +Z.toFixed(4), err: base.err, res: {} };
  if (ref) { const sv = process.env.PAIRS && process.env.PAIRS.split(',').includes(rec + '@' + look); const r = await shoot(ref, { W, H, rec, Z, t, look, ov: {}, lod: null, png: !!sv }); row.res.REF = diff(A, dec(r.raw)); if (sv) { savePng(base.url, path.join(SAVEDIR, `s${rec}${tag}-${CONFIGS[0].name}.png`)); savePng(r.url, path.join(SAVEDIR, `s${rec}${tag}-deployed.png`)); } }
  for (const c of CONFIGS.slice(1)) {
    const sv = want(c.name, rec, look);
    const r = await shoot(pg, { W, H, rec, Z, t, look, ov: c.ov || {}, lod: c.lod, png: sv });
    row.res[c.name] = Object.assign(diff(A, dec(r.raw)), { on: r.on }); if (r.err.length) row.err = r.err;
    if (sv) { savePng(base.url, path.join(SAVEDIR, `${c.name}-s${rec}${tag}-shipped.png`)); savePng(r.url, path.join(SAVEDIR, `${c.name}-s${rec}${tag}-changed.png`)); }
  }
  rows.push(row);
  console.log(`rec ${rec} ${look} Z ${row.Z}: ` + Object.entries(row.res).map(([k, v]) => `${k} ${v.px}px max ${v.max}${v.on !== undefined ? ' [' + v.on.slice(0, 60) + ']' : ''}`).join(' | ') + (row.err.length ? ' ERR ' + row.err.join(';') : ''));
}
// restore nothing: the page closes
await b.close(); srv.close();
if (process.env.OUT) fs.writeFileSync(process.env.OUT, JSON.stringify(rows, null, 1));
