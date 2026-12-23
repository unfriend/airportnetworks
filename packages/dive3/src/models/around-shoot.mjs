// What surrounds you from the cells to the nucleus is made of the story's own models: this takes their relief, as pictures. Of the opened cell
// (sets/cell.js) its single bodies, stacks and grains, each alone and whole; of the liver (sets/cells.js) one wide piece of its cells and the channels
// between them, from above. A picture holds, a point: which way the surface looks (x to the right, y up the picture), how high it
// stands, its own colour, and whether something is there. Nothing in them is modelled for the far world. around.mjs lays them into two
// pictures without a seam (data/around.bin).
//   node packages/dive3/src/build.mjs --harness --out <bundle>
//   node packages/dive3/src/models/around-shoot.mjs <bundle> <folder> [--sheet <picture.png>]
// writes <folder>/around-stamps.bin; then tools/forms/run.mjs packages/dive3/src/models/around.mjs --src <folder>. The folder stays outside the
// repository. To be done again only when one of those models has changed so much that the far one no longer looks like it.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

// PX: picture points a view unit at Z; CELL: which kinds of the cell's things (sets/cell.js, aKind.x) and how many of each, the widest first; near:
// what lies within so many units of each other is one thing (a stack of sheets, a heap of grains); LIVER: how wide a piece, how many points
const CELL = { Z: -5.15, PX: 150, of: [{ kind: 0, many: 30, least: 60 }, { kind: 9, many: 8, least: 190 }, { kind: 6, many: 10, least: 40 }, { kind: 3, many: 6, near: .13 }, { kind: 1, many: 12, near: .10, whole: true }, { kind: 5, many: 2, near: .2, whole: true }] };
const LIVER = { Z: -4.0, wide: 4.9, N: 1536 };

export async function shoot(bundle, out, { sheet } = {}) {
  const here = path.dirname(fileURLToPath(import.meta.url)), W = path.resolve(here, '../../../..') + '/', imp = f => import(pathToFileURL(W + f).href);
  const { serve } = await imp('tools/lib/serve.mjs'), { launch } = await imp('tools/lib/browser.mjs'), srv = await serve(W.slice(0, -1)), b = await launch('soft');
  try {
    const pg = await b.newPage({ viewport: { width: 512, height: 512 } }), errs = []; pg.on('pageerror', e => errs.push((e.stack || e.message).slice(0, 600))); pg.on('console', m => { if (['error', 'warning'].includes(m.type()) && !/favicon|GPU stall/.test(m.text())) errs.push(m.text().slice(0, 1500)); });
    await pg.route(u => u.pathname === '/dive-private-bundle.js', r => r.fulfill({ status: 200, contentType: 'text/javascript', body: fs.readFileSync(bundle, 'utf8') }));
    await pg.goto(`${srv.url}packages/dive3/src/harness.html?z=-7&nofocus&noscale&sur&bundle=/dive-private-bundle.js`); await pg.waitForFunction('window.__ready === true || window.__errors.length > 0', null, { timeout: 100000 });
    const got = await pg.evaluate(take, { CELL, LIVER }); if (errs.length) throw new Error([...new Set(errs)].slice(0, 3).join('\n'));
    const parts = [], head = []; let at = 0; for (const g of got) { const d = Buffer.from(g.data, 'base64'); head.push({ name: g.name, w: g.w, h: g.h, high: g.high, unit: g.unit, at }); parts.push(d); at += d.length; }
    const H = Buffer.from(JSON.stringify(head)), n = Buffer.alloc(4); n.writeUInt32LE(H.length); fs.mkdirSync(out, { recursive: true }); fs.writeFileSync(path.join(out, 'around-stamps.bin'), Buffer.concat([n, H, ...parts]));
    if (sheet) fs.writeFileSync(sheet, Buffer.from((await pg.evaluate(lay, got)).split(',')[1], 'base64'));
    return head;
  } finally { await b.close(); await srv.close(); }
}
/* eslint-disable no-undef */
// in the page: a picture is 8 bytes a point: normal x and y, height (a share of `high`, units), there, colour (as the square root of the light), nothing
function take({ CELL, LIVER }) {
  const out = [], done = new Map(), mode = { value: 0 }, half = h => { const s = h & 0x8000 ? -1 : 1, e = (h >> 10) & 31, f = h & 1023; return e === 0 ? s * f * 5.960464477539063e-8 : e === 31 ? 65504 : s * Math.pow(2, e - 25) * (1024 + f); };
  const b64 = a => { let s = ''; for (let i = 0; i < a.length; i += 8192) s += String.fromCharCode.apply(null, a.subarray(i, i + 8192)); return btoa(s); }, byte = v => Math.max(0, Math.min(255, Math.round(v)));
  // the set's own material, that gives the surface in place of its light
  const bare = m => { if (done.has(m)) return done.get(m); const q = m.clone(); for (const u in m.uniforms) q.uniforms[u] = m.uniforms[u]; q.uniforms.uMode = mode; if (!/gl_FragColor = d3FinO\([^;]*\);/.test(q.fragmentShader)) throw new Error('its last line has changed: ' + m.name); q.fragmentShader = q.fragmentShader.replace('void main() {', 'uniform float uMode;\nvoid main() {').replace(/gl_FragColor = d3FinO\([^;]*\);/, 'gl_FragColor = uMode < 0.5 ? vec4(s.N, vP.y + 3.0) : vec4(s.alb, 1.0);').replace(/gl_FragColor\.a \*= d3Cov;/, 'if (d3Cov < 0.5) discard;'); q.alphaToCoverage = false; q.blending = THREE.NoBlending; q.transparent = false; q.needsUpdate = true; done.set(m, q); return q; };
  const only = (list, f) => { const was = [], hid = []; root.updateMatrixWorld(true); root.traverse(o => { if (!o.isMesh || !o.visible) return; if (!list.includes(o)) { o.visible = false; hid.push(o); return; } was.push([o, o.material]); o.material = bare(o.material); }); f(); for (const [o, m] of was) o.material = m; for (const o of hid) o.visible = true; };
  // from straight above, `wide` units round x, z
  const above = (name, x, z, wide, N) => {
    const RT = new THREE.WebGLRenderTarget(N, N, { type: THREE.HalfFloatType }), c = new THREE.OrthographicCamera(-wide / 2, wide / 2, wide / 2, -wide / 2, .1, 60), P = []; c.position.set(x, 30, z); c.up.set(0, 0, -1); c.lookAt(x, 0, z); c.updateMatrixWorld(); c.updateProjectionMatrix();
    renderer.setRenderTarget(RT); renderer.setClearColor(0, 0); for (const k of [0, 1]) { mode.value = k; renderer.clear(); renderer.render(scene, c); const px = new Uint16Array(4 * N * N); renderer.readRenderTargetPixels(RT, 0, 0, N, N, px); P.push(px); } renderer.setRenderTarget(null); RT.dispose();
    let x0 = N, x1 = -1, y0 = N, y1 = -1, lo = 1e9, hi = -1e9; const [A, B] = P; for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const a = half(A[4 * (j * N + i) + 3]); if (a < .5) continue; x0 = Math.min(x0, i); x1 = Math.max(x1, i); y0 = Math.min(y0, j); y1 = Math.max(y1, j); lo = Math.min(lo, a); hi = Math.max(hi, a); }
    if (x1 < 0) return null; const w = x1 - x0 + 1, h = y1 - y0 + 1, D = new Uint8Array(8 * w * h);
    // (rows from the top; the picture's up is north, -z)
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const p = 4 * ((y1 - j) * N + x0 + i), o = 8 * (j * w + i), a = half(A[p + 3]); if (a < .5) continue; const nx = half(A[p]), ny = half(A[p + 1]), nz = half(A[p + 2]), l = Math.hypot(nx, ny, nz) || 1; D[o] = byte(127.5 + 127.5 * nx / l); D[o + 1] = byte(127.5 - 127.5 * nz / l); D[o + 2] = byte(255 * (a - lo) / Math.max(1e-6, hi - lo)); D[o + 3] = 255; for (let c = 0; c < 3; c++) D[o + 4 + c] = byte(255 * Math.sqrt(Math.max(0, half(B[p + c])))); }
    const e = { name, w, h, high: hi - lo, unit: N / wide, data: b64(D) }; out.push(e); return e;
  };
  // ---- the cell's things, each alone: its own triangles, by the middle they carry, or by what hangs together
  { put(CELL.Z, diveTAt(CELL.Z), { xr: true, ar: false, near: .05, far: 80 }); const M = []; root.traverse(o => { if (o.isMesh && o.name === 'cell.room 0') M.push(o); }); const m = M[0], g = m.geometry, K = g.attributes.aKind.array, U = g.attributes.aUv.array, P = g.attributes.position.array, I = g.index.array, [b0, b1] = g.userData.box, s = m.getWorldScale(new THREE.Vector3()).x, at = i => [0, 1, 2].map(c => (b0[c] + P[3 * i + c] / 65535 * b1[c]) * s), group = m.parent; void group;
    for (const o of CELL.of) {
      const G = new Map(), up = new Map(), find = i => { while (up.get(i) !== i) { up.set(i, up.get(up.get(i))); i = up.get(i); } return i; }, tri = []; for (let t = 0; t < I.length; t += 3) if (K[4 * I[t]] === o.kind) tri.push(t);
      if (o.whole) { const same = new Map(); for (const t of tri) for (let c = 0; c < 3; c++) { const i = I[t + c], k = P[3 * i] + ',' + P[3 * i + 1] + ',' + P[3 * i + 2]; if (!same.has(k)) { same.set(k, i); up.set(i, i); } } const id = i => same.get(P[3 * i] + ',' + P[3 * i + 1] + ',' + P[3 * i + 2]); for (const t of tri) { const a = find(id(I[t])); for (const c of [1, 2]) { const b = find(id(I[t + c])); if (a !== b) up.set(b, a); } } for (const t of tri) { const k = find(id(I[t])); (G.get(k) || G.set(k, []).get(k)).push(t); } }
      else for (const t of tri) { const k = U[2 * I[t]] + ',' + U[2 * I[t] + 1]; (G.get(k) || G.set(k, []).get(k)).push(t); }
      let L = [...G.values()].map(T => { const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (const t of T) for (let c = 0; c < 3; c++) at(I[t + c]).forEach((v, k) => { lo[k] = Math.min(lo[k], v); hi[k] = Math.max(hi[k], v); }); return { T, lo, hi }; });
      // (what lies close together is one thing)
      if (o.near) { for (let again = true; again;) { again = false; for (let i = 0; i < L.length; i++) for (let j = L.length - 1; j > i; j--) { const a = L[i], b = L[j], gap = Math.max(a.lo[0] - b.hi[0], b.lo[0] - a.hi[0], a.lo[2] - b.hi[2], b.lo[2] - a.hi[2]), w = Math.max(Math.max(a.hi[0], b.hi[0]) - Math.min(a.lo[0], b.lo[0]), Math.max(a.hi[2], b.hi[2]) - Math.min(a.lo[2], b.lo[2])); if (gap < o.near * (o.whole ? .4 : 1) && w < 1.5) { a.T.push(...b.T); for (let k = 0; k < 3; k++) { a.lo[k] = Math.min(a.lo[k], b.lo[k]); a.hi[k] = Math.max(a.hi[k], b.hi[k]); } L.splice(j, 1); again = true; } } } }
      L = L.filter(e => e.T.length >= (o.least || 0) && Math.max(e.hi[0] - e.lo[0], e.hi[2] - e.lo[2]) < 2.6).sort((a, b) => b.T.length - a.T.length).slice(0, o.many); const keep = g.index, own = { range: { ...g.drawRange } };
      L.forEach((e, n) => { const J = new (I.constructor)(3 * e.T.length); e.T.forEach((t, k) => J.set([I[t], I[t + 1], I[t + 2]], 3 * k)); g.setIndex(new THREE.BufferAttribute(J, 1)); g.setDrawRange(0, Infinity); const wide = Math.max(e.hi[0] - e.lo[0], e.hi[2] - e.lo[2]) * 1.12 + .02; only([m], () => above(`cell.${o.kind}.${n}`, (e.lo[0] + e.hi[0]) / 2, (e.lo[2] + e.hi[2]) / 2, wide, Math.min(640, Math.round(wide * CELL.PX)))); }); g.setIndex(keep); g.setDrawRange(own.range.start, own.range.count);
    } }
  { put(LIVER.Z, diveTAt(LIVER.Z), { xr: true, ar: false, near: .05, far: 80 }); const M = []; root.traverse(o => { if (o.isMesh && o.visible && o.name.startsWith('cells.')) M.push(o); }); only(M, () => above('liver', 0, 0, LIVER.wide, LIVER.N)); }
  return out;
}
// in the page: all of them on one picture, lit from the upper left
function lay(got) {
  const c = document.createElement('canvas'), cols = 10, N = 200; c.width = cols * N; c.height = Math.ceil(got.length / cols) * N; const x = c.getContext('2d'); x.fillStyle = '#1d2733'; x.fillRect(0, 0, c.width, c.height);
  got.forEach((g, i) => { const t = document.createElement('canvas'); t.width = g.w; t.height = g.h; const s1 = Math.min(1, 196 / Math.max(g.w, g.h)), y = t.getContext('2d'), d = y.createImageData(g.w, g.h), s = atob(g.data); for (let j = 0; j < g.w * g.h; j++) { const b = k => s.charCodeAt(8 * j + k), nx = b(0) / 127.5 - 1, ny = b(1) / 127.5 - 1, l = .25 + .9 * Math.max(0, -.5 * nx + .5 * ny + .7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny))); for (let k = 0; k < 3; k++) d.data[4 * j + k] = 255 * Math.min(1, Math.sqrt((b(4 + k) / 255) ** 2 * l)); d.data[4 * j + 3] = b(3); } y.putImageData(d, 0, 0); x.drawImage(t, (i % cols) * N + (N - g.w * s1) / 2, Math.floor(i / cols) * N + (N - g.h * s1) / 2, g.w * s1, g.h * s1); x.fillStyle = '#fff'; x.fillText(`${g.name} ${g.w}x${g.h} high ${g.high.toFixed(2)}`, (i % cols) * N + 4, Math.floor(i / cols) * N + 12); });
  return c.toDataURL('image/png');
}
/* eslint-enable no-undef */
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const a = process.argv.slice(2), i = a.indexOf('--sheet'), sheet = i >= 0 ? a.splice(i, 2)[1] : null, [bundle, out] = a;
  if (!out) { console.log('usage: around-shoot.mjs <bundle> <folder> [--sheet <picture.png>]'); process.exit(1); }
  const h = await shoot(bundle, out, { sheet }); console.log(h.map(t => `${t.name} ${t.w} x ${t.h}, ${t.high.toFixed(2)} high`).join('\n')); process.exit(0);
}
