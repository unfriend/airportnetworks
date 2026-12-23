// The pictures of what surrounds you from the cell to the helix, taken of the story's own models: pieces of the real sets (sets/cell.js,
// nucleus.js, chromatin.js), drawn with their own materials and a light that always comes from the picture's top, each piece
// whole to its own outline. Nothing in them is modelled for the far world. around.mjs puts them on one sheet (data/around.bin).
//   node packages/dive3/src/build.mjs --harness --out <bundle>
//   node packages/dive3/src/models/around-shoot.mjs <bundle> <folder> [--sheet <picture.png>] [--only a,b]
// writes <folder>/around-tiles.bin; then tools/forms/run.mjs packages/dive3/src/models/around.mjs --src <folder>. The folder stays outside the
// repository. To be done again only when one of those models has changed so much that the far one no longer looks like it.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

// what is taken: name, px (its longer side on the sheet), the Z it is taken at, which meshes of which sets, pick: the ball round the focus's
// units (x, y, z, radius) whose pieces are taken, how: what is asked of a piece ('part': a body of the cell by its own middle, the rest of it by its place; 'copy': a
// copy of a crowd by its place; 'place': each pixel), parts: which kinds of a cell's things
// (sets/cell.js, aKind.x), seed: how the ball's edge wanders, soft: how much of the way to its outline a picture thins out over (what is cut out of a whole), eye: from where
const SEAT = [0, .7 / .36, 1.2 / .36], above = (x, z, turn) => [x + 14 * Math.sin(turn), 34, z + 14 * Math.cos(turn)], round = (p, a, up, d = 9) => [p[0] + d * Math.sin(a) * Math.cos(up), p[1] + d * Math.sin(up), p[2] + d * Math.cos(a) * Math.cos(up)];
const cell = (name, x, z, r, seed, turn = 0, px = 240, more = {}) => ({ name, px, Z: -5.1, sets: ['cell'], mesh: 'cell.room', how: 'part', pick: [x, 0, z, r], seed, eye: above(x, z, turn), at: [x, -.3, z], wide: 4.2 * r + .3, ...more });
const liver = (name, x, z, r, turn) => ({ name, px: 232, Z: -4.2, sets: ['lobule'], mesh: 'cells.', how: 'place', pick: [x, 0, z, r], seed: x, eye: above(x, z, turn), at: [x, 0, z], wide: 3.4 * r, soft: .34 });
const seen = (o, name, p, r, px, eye = SEAT) => ({ name, px, how: 'copy', ...o, pick: [...p, r], eye, at: p, wide: 2.9 * r + (o.wide || 0) });
const HEAP = { Z: -6.15, sets: ['nucleus'], mesh: 'heaps' }, BEADS = { Z: -6.95, sets: ['chromatin', 'helix'], mesh: 'dna.' }, SPOOL = { Z: -7.75, sets: ['chromatin'], mesh: 'dna.', wide: 3 }, READER = { Z: -7.75, sets: ['chromatin'], mesh: 'dna.readers', wide: 8 }, TURN = { Z: -8.05, sets: ['helix'], mesh: 'dna.turns', wide: 6 };
export const TILES = [
  liver('liver.a', -2.9, -1.4, 1.35, .4), liver('liver.b', 2.6, 1.9, 1.35, -.6), liver('liver.c', -1.6, 2.7, 1.3, 2.8), liver('liver.d', 2.9, -2.3, 1.35, 4),
  cell('cyto.a', -2.05, .7, .86, 0), cell('cyto.b', 1.95, .95, .86, 1.7, .5), cell('cyto.c', 1.5, -1.25, .8, 3.4, -.5), cell('cyto.d', -1.8, -1.5, .84, 5.1), cell('cyto.e', .3, 2.35, .86, 6.8, 2.6), cell('cyto.f', -.55, -2.2, .86, 8.5, 3.4),
  cell('body.a', -2.3, 1.95, .42, 1, .6, 144, { parts: [0, 9, 6, 7] }), cell('body.b', .45, -1.1, .42, 2, -.3, 144, { parts: [0, 9, 6, 7] }), cell('body.c', -.3, 1.45, .40, 4, 2.9, 144, { parts: [0, 9, 6, 7] }), cell('body.d', 1.2, -2.35, .42, 5, 3.6, 144, { parts: [0, 9, 6, 7] }),
  cell('stack.a', -1.3, -2.45, .62, 3, .2, 176, { parts: [1], wide: 4.2 }), cell('sugar.a', .55, 1.95, .5, null, .9, 144, { parts: [3, 4] }), cell('golgi.a', 1.4, -1.15, .3, null, .3, 96, { parts: [5] }),
  seen(HEAP, 'heap.a', [-3, 0, -3], 1.3, 256), seen(HEAP, 'heap.b', [-1, -.3, -4], 1.5, 256), seen(HEAP, 'heap.c', [-5, 0, -2], 1.6, 256), seen(HEAP, 'heap.d', [-4.4, -.4, -5], 1.6, 256), seen(HEAP, 'heap.e', [-2, 0, .6], 1.0, 200),
  seen(BEADS, 'beads.a', [1.5, .5, -1], 1.1, 224), seen(BEADS, 'beads.b', [-1.5, 1, -1], 1.1, 224), seen(BEADS, 'beads.c', [0, -1.5, 0], 1.2, 240), seen(BEADS, 'beads.d', [-1.6, -1.2, -1.2], 1.2, 224), seen(BEADS, 'beads.e', [1.4, -.9, .8], 1.0, 208),
  ...[[.3, .2], [1.7, -.3], [2.9, .6], [4.6, .1]].map(([a, up], i) => seen(SPOOL, 'spool.' + 'abcd'[i], [.6, -.8, 7.08], .3, 104, round([.6, -.8, 7.08], a, up))),
  seen(SPOOL, 'run.a', [2.25, -1.2, 6.3], 1.0, 160, round([2.25, -1.2, 6.3], .9, .2, 14)), seen(SPOOL, 'run.b', [-4.7, 4.6, 4.7], 1.7, 176, round([-4.7, 4.6, 4.7], 2.2, .2, 16)),
  ...[[.2, .3], [1.9, 0], [3.7, .5]].map(([a, up], i) => seen(READER, 'reader.' + 'abc'[i], [-1.69, .73, -1.01], .5, 136, round([-1.69, .73, -1.01], a, up, 14))),
  seen(TURN, 'turn.a', [0, 0, 0], 2.6, 176, [0, 3, 14]), seen(TURN, 'turn.b', [0, 0, 0], 1.2, 128, [6, 5, 12]),
];
const KEY = [-.18, .86, .47];

export async function shoot(bundle, out, { sheet, only } = {}) {
  const here = path.dirname(fileURLToPath(import.meta.url)), W = path.resolve(here, '../../../..') + '/', imp = f => import(pathToFileURL(W + f).href);
  const { serve } = await imp('tools/lib/serve.mjs'), { launch } = await imp('tools/lib/browser.mjs'), srv = await serve(W.slice(0, -1)), b = await launch('soft'), list = TILES.filter(t => !only || only.some(o => t.name.startsWith(o)));
  try {
    const pg = await b.newPage({ viewport: { width: 512, height: 512 } }), errs = []; pg.on('pageerror', e => errs.push((e.stack || e.message).slice(0, 600))); pg.on('console', m => { if (['error', 'warning'].includes(m.type()) && !/favicon|GPU stall/.test(m.text())) errs.push(m.text().slice(0, 1500)); });
    await pg.route(u => u.pathname === '/dive-private-bundle.js', r => r.fulfill({ status: 200, contentType: 'text/javascript', body: fs.readFileSync(bundle, 'utf8') }));
    await pg.goto(`${srv.url}packages/dive3/src/harness.html?z=-7&nofocus&noscale&sur&bundle=/dive-private-bundle.js`); await pg.waitForFunction('window.__ready === true || window.__errors.length > 0', null, { timeout: 100000 });
    const got = await pg.evaluate(take, { list, KEY }); if (errs.length) throw new Error([...new Set(errs)].slice(0, 3).join('\n'));
    const parts = [], head = []; let at = 0; for (const g of got) { const d = Buffer.from(g.data, 'base64'); head.push({ name: g.name, w: g.w, h: g.h, size: g.size, most: g.most, over: g.over, none: g.none, at }); parts.push(d); at += d.length; }
    if (out) { const H = Buffer.from(JSON.stringify(head)), n = Buffer.alloc(4); n.writeUInt32LE(H.length); fs.mkdirSync(out, { recursive: true }); fs.writeFileSync(path.join(out, 'around-tiles.bin'), Buffer.concat([n, H, ...parts])); }
    if (sheet) fs.writeFileSync(sheet, Buffer.from((await pg.evaluate(lay, got)).split(',')[1], 'base64'));
    return head;
  } finally { await b.close(); await srv.close(); }
}
/* eslint-disable no-undef */
// in the page: the pictures, one after the other
function take({ list, KEY }) {
  const pick = { value: new THREE.Vector4() }, seed = { value: new THREE.Vector2() }, back = { value: new THREE.Matrix4() }, parts = { value: 1023 }, done = new Map(), out = [], N = 1536;
  const swap = (t, a, b) => { if (!t.includes(a)) throw new Error('no longer in the text: ' + a); return t.replace(a, b); };
  const EDGE = `uniform highp vec4 uPick; uniform highp vec2 uSeed; uniform highp mat4 uBack; uniform int uParts;
float edge(vec2 d) { float a = atan(d.y, d.x), s = uSeed.x; return uPick.w * (1.0 + uSeed.y * (0.13 * sin(2.0 * a + s) + 0.10 * sin(3.0 * a + 2.1 * s) + 0.07 * sin(5.0 * a + 1.3 * s))); }
`;
  // the test, written into a copy of the set's own text
  const patch = (m, how) => {
    const k = m.uuid + how; if (done.has(k)) return done.get(k); const q = m.clone(); for (const u in m.uniforms) q.uniforms[u] = m.uniforms[u]; done.set(k, q);
    Object.assign(q.uniforms, { uPick: pick, uSeed: seed, uBack: back, uParts: parts }); let v = m.vertexShader, f = m.fragmentShader;
    if (how === 'part') {
      v = swap(swap(v, 'void main() {', 'varying highp vec3 vPk; uniform highp vec4 uPick;\nvoid main() {'), 'gl_Position = on > 0.5', '{ float k = aKind.x * D3_KINDK, one = k < 0.5 || (k > 2.5 && k < 3.5) || (k > 5.5 && k < 6.5) || (k > 8.5 && k < 9.5) ? 1.0 : 0.0; vec2 mc = mix(vL.xz, aUv * D3_UVK * 2.56 - vec2(1.36, 1.28), one); vPk = (uCI * (modelMatrix * vec4(mc.x, 0.0, mc.y, 1.0))).xyz; vPk.y = k; }\n gl_Position = on > 0.5');
      f = swap(f, 'void main() {', 'varying highp vec3 vPk;\n' + EDGE + `void main() {
  { vec2 d = vPk.xz - uPick.xz; int k = int(vPk.y + 0.5); float r = edge(d); if (k == 2) r *= 0.86; if (length(d) > r || (uParts >> k & 1) == 0) discard; }`);
    } else if (how === 'copy') v = swap(swap(v, 'void main() {', 'uniform highp vec4 uPick;\nvoid main() {'), 'gl_Position = on > 0.5', 'gl_Position = on > 0.5 && distance((uCI * (modelMatrix * vec4(iPos.xyz, 1.0))).xyz, uPick.xyz) < uPick.w');
    else if (how === 'place') f = swap(f, 'void main() {', EDGE + `void main() {
  { vec4 q = uBack * vec4(gl_FragCoord.xy / ${N}.0 * 2.0 - 1.0, gl_FragCoord.z * 2.0 - 1.0, 1.0); vec2 d = q.xz / q.w - uPick.xz; if (length(d) > edge(d)) discard; }`);
    q.vertexShader = v; q.fragmentShader = f; q.needsUpdate = true; return q;
  };
  const half = h => { const s = h & 0x8000 ? -1 : 1, e = (h >> 10) & 31, f = h & 1023; return e === 0 ? s * f * 5.960464477539063e-8 : e === 31 ? 65504 : s * Math.pow(2, e - 25) * (1024 + f); };
  const b64 = a => { let s = ''; for (let i = 0; i < a.length; i += 8192) s += String.fromCharCode.apply(null, a.subarray(i, i + 8192)); return btoa(s); }, enc = v => Math.round(255 * Math.min(1, v <= .0031308 ? 12.92 * v : 1.055 * Math.pow(v, 1 / 2.4) - .055));
  for (const o of list) {
    put(o.Z, diveTAt(o.Z), { xr: true, ar: false, near: .05, far: 80 }); GL.sets.scale.group.visible = false; DIVE.bg.visible = false; const U = D3.u; U.uHaze.value.x = 0; U.uClose.value.set(1e3, 2e3); U.uFin.value = 0;
    for (const k of DIVE_CHAIN) if (!o.sets.includes(k)) GL.sets[k].group.visible = false;
    const RT = new THREE.WebGLRenderTarget(N, N, { type: THREE.HalfFloatType }), was = []; root.updateMatrixWorld(true);
    root.traverse(m => { if (!m.isMesh || !m.visible) return; if (!m.name.includes(o.mesh)) { m.visible = false; return; } was.push([m, m.material]); m.material = patch(m.material, o.how); });
    if (typeof AROUND !== 'undefined' && AROUND.group) AROUND.group.visible = false;
    pick.value.set(...o.pick); seed.value.set(o.seed || 0, o.seed === null ? 0 : 1); parts.value = (o.parts || [0, 1, 2, 3, 4, 5, 6, 7, 9]).reduce((a, k) => a | 1 << k, 0);
    const far = Math.hypot(...o.eye.map((x, i) => x - o.at[i])), c = new THREE.PerspectiveCamera(2 * Math.atan(o.wide / 2 / far) * 180 / Math.PI, 1, Math.max(.05, far - 6), far + 60); c.position.set(...o.eye); c.up.set(0, 1, 0); c.lookAt(...o.at); c.updateMatrixWorld(); c.updateProjectionMatrix(); back.value.copy(c.projectionMatrix).invert().premultiply(c.matrixWorld); U.uKey.value.set(...KEY).normalize().transformDirection(c.matrixWorld);
    renderer.setRenderTarget(RT); renderer.setClearColor(0, 0); renderer.clear(); renderer.render(scene, c); const px = new Uint16Array(4 * N * N); renderer.readRenderTargetPixels(RT, 0, 0, N, N, px); renderer.setRenderTarget(null); RT.dispose(); for (const [m, a] of was) m.material = a;
    // its own box, then down to its size on the sheet
    let x0 = N, x1 = 0, y0 = N, y1 = 0; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (px[4 * (y * N + x) + 3]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    if (x1 <= x0) { out.push({ name: o.name, w: 1, h: 1, size: 0, most: 0, none: true, data: b64(new Uint8Array(4)) }); continue; }; const over = x0 < 2 || y0 < 2 || x1 > N - 3 || y1 > N - 3;
    const k = Math.max(x1 - x0 + 1, y1 - y0 + 1) / o.px, w = Math.max(1, Math.round((x1 - x0 + 1) / k)), h = Math.max(1, Math.round((y1 - y0 + 1) / k)), C = new Float32Array(4 * w * h); let most = 0;
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const s = [0, 0, 0, 0]; let n = 0; for (let b = 0; b < 6; b++) for (let a = 0; a < 6; a++) { const X = Math.min(N - 1, Math.floor(x0 + (i + (a + .5) / 6) * k)), Y = Math.max(0, Math.floor(y1 - (j + (b + .5) / 6) * k)), p = 4 * (Y * N + X), al = Math.min(1, half(px[p + 3])); n++; if (al > 0) { for (let q = 0; q < 3; q++) s[q] += Math.max(0, half(px[p + q])) * al; s[3] += al; } }
      const q = 4 * (j * w + i); if (s[3] > 0) for (let c = 0; c < 3; c++) { C[q + c] = s[c] / s[3]; most = Math.max(most, C[q + c]); } C[q + 3] = s[3] / n;
    }
    if (o.soft) {
      const B = 48, R = new Float32Array(B), at = (i, j) => [Math.atan2(j - h / 2, i - w / 2) / 2 / Math.PI * B + B, Math.hypot(i - w / 2, j - h / 2)]; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (C[4 * (j * w + i) + 3] > .5) { const [a, r] = at(i, j), k = Math.floor(a) % B; R[k] = Math.max(R[k], r); }
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const [a, r] = at(i, j), b = a - .5, k = Math.floor(b), f = b - k, e = R[k % B] * (1 - f) + R[(k + 1) % B] * f, t = Math.min(1, Math.max(0, (1 - r / e) / o.soft)); C[4 * (j * w + i) + 3] *= t * t * (3 - 2 * t); }
    }
    const D = new Uint8Array(4 * w * h); for (let i = 0; i < w * h; i++) { for (let c = 0; c < 3; c++) D[4 * i + c] = enc(D3.curve(C[4 * i + c])); D[4 * i + 3] = Math.round(255 * C[4 * i + 3]); }
    out.push({ name: o.name, w, h, size: Math.max(w, h) * k * o.wide / N * Math.pow(10, o.Z) / 2, most: +most.toFixed(2), over, data: b64(D) });   // (size: its longer side, metres)
  }
  return out;
}
// in the page: all of them on one picture, over a dusk
function lay(got) {
  const c = document.createElement('canvas'), cols = 10, N = 200; c.width = cols * N; c.height = Math.ceil(got.length / cols) * N; const x = c.getContext('2d'); x.fillStyle = '#1d2733'; x.fillRect(0, 0, c.width, c.height);
  got.forEach((g, i) => { const t = document.createElement('canvas'); t.width = g.w; t.height = g.h; const s1 = Math.min(1, 196 / Math.max(g.w, g.h)); const y = t.getContext('2d'), d = y.createImageData(g.w, g.h), s = atob(g.data); for (let j = 0; j < s.length; j++) d.data[j] = s.charCodeAt(j); y.putImageData(d, 0, 0); x.drawImage(t, (i % cols) * N + (N - g.w * s1) / 2, Math.floor(i / cols) * N + (N - g.h * s1) / 2, g.w * s1, g.h * s1); x.fillStyle = '#fff'; x.fillText(`${g.name} ${g.w}x${g.h} ${(g.size * 1e9).toFixed(0)} nm most ${g.most}`, (i % cols) * N + 4, Math.floor(i / cols) * N + 12); });
  return c.toDataURL('image/png');
}
/* eslint-enable no-undef */
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const a = process.argv.slice(2), opt = n => { const i = a.indexOf(n); return i >= 0 ? a.splice(i, 2)[1] : null; }, sheet = opt('--sheet'), only = opt('--only'), [bundle, out] = a;
  if (!bundle) { console.log('usage: around-shoot.mjs <bundle> <folder> [--sheet <picture.png>] [--only a,b]'); process.exit(1); }
  const h = await shoot(bundle, only ? null : out, { sheet, only: only && only.split(',') }); console.log(h.map(t => `${t.name} ${t.w} x ${t.h}, ${(t.size * 1e9).toFixed(0)} nm, brightest ${t.most}${t.none ? '  NOTHING IN IT' : ''}${t.over ? '  REACHES OVER ITS PICTURE' : ''}`).join('\n')); process.exit(0);
}
