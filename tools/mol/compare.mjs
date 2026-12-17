#!/usr/bin/env node
// Compares two folders of .mol models (tools/mol/SPEC.md) model by model: build.py's (a) against tools/mol/molstar.mjs's
// (b), or any two builds. Each file is read by the engine's own parts (tools/engine/e2_scene.js: molParse and molGeo, as a
// story pastes them, with three.js), so a file that passes is one the engine loads. Per model: the residue tables (chains,
// numbers, letters, kinds, colours, domains, anchors; secondary structure agreement), the bounds and quantisation, the
// coarse balls (each inside the model, and how near the two fits are), and per look and level the triangles and vertices,
// the indices and residues in range, the faces wound as their normals point (and a surface's normals pointing away from
// the middle, shown only), each vertex near its residue's anchor (the residue it colours and picks as), the ambient
// occlusion's mean, and the bounding sphere three.js makes. Exits 1 when a file is not one the engine reads right.
//
// usage: node tools/mol/compare.mjs <folder a> <folder b> [--names a,b] [--shots <dir>] [--labels a,b]
//   --shots  headless Chromium (Playwright): tools/mol/view.html for each model from both folders (640x400 each): its grid
//            of every look and level, and its detailed level close up; and contact.png, a row a model (a's grid, b's,
//            a's close-up, b's), the pictures at half size. --labels names the two folders on it
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parts } from '../engine/parts.mjs';
import { loadThree, threeRev } from '../lib/three.mjs';
import { serve } from '../lib/serve.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.join(HERE, '..', '..');
const A = process.argv.slice(2), arg = f => (A.includes(f) ? A[A.indexOf(f) + 1] : null);
const dirs = A.filter((a, i) => !a.startsWith('--') && !['--names', '--shots', '--labels'].includes(A[i - 1]));
if (dirs.length < 2) { console.log('usage: node tools/mol/compare.mjs <folder a> <folder b> [--names a,b] [--shots <dir>] [--labels a,b]'); process.exit(2); }
const THREE = loadThree(null, threeRev(), ROOT), P = parts('e2_scene');
const E = new Function('THREE', ['MOLS', 'molParse'].map(n => P.get(n)).join('\n') + '\nreturn { molParse, molGeo };')(THREE);
const index = d => JSON.parse(fs.readFileSync(path.join(d, 'index.json'), 'utf8')).models;
const ia = index(dirs[0]), ib = index(dirs[1]);
const names = (arg('--names') || ib.map(m => m.name).filter(n => ia.some(m => m.name === n)).join(',')).split(',');
let bad = 0;
const ok = (c, m) => { if (!c) { bad++; console.log('  FAIL ' + m); } };
const load = (d, n) => { const b = fs.readFileSync(path.join(d, n + '.mol')); return E.molParse(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); };

// one level as the engine draws it: its counts, decoded bounds, normals, occlusion, bounding sphere; how far each vertex
// is from its residue's anchor (the residue it colours and picks as); and how many faces are wound as their normals point
function level(m, look, lod) {
  const L = m.head.looks[look][lod], g = E.molGeo(m, look, lod), q = m.head.q, R = m.res;
  const pos = g.attributes.position.array, nrm = g.attributes.aN.array, col = g.attributes.aCol.array, res = g.attributes.aRes.array, idx = g.index.array;
  const lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity];
  const P = new Float64Array(3 * L.v), N = new Float64Array(3 * L.v), far = [];
  let out = 0, ao = 0, maxI = 0, maxR = 0, dmax = 0;
  const c = m.head.centre;
  for (let i = 0; i < L.v; i++) {
    const p = [0, 1, 2].map(k => q.off[k] + pos[3 * i + k] * q.scale);
    for (let k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], p[k]); hi[k] = Math.max(hi[k], p[k]); P[3 * i + k] = p[k]; }
    // (the octahedral normal decoded as the material does)
    let x = nrm[2 * i] / 127, y = nrm[2 * i + 1] / 127, z = 1 - Math.abs(x) - Math.abs(y);
    if (z < 0) { const ox = x; x = (1 - Math.abs(y)) * Math.sign(ox || 1); y = (1 - Math.abs(ox)) * Math.sign(y || 1); }
    const l = Math.hypot(x, y, z) || 1;
    N[3 * i] = x / l; N[3 * i + 1] = y / l; N[3 * i + 2] = z / l;
    out += ((p[0] - c[0]) * x + (p[1] - c[1]) * y + (p[2] - c[2]) * z) > 0 ? 1 : 0;
    ao += col[4 * i + 3] / 255;
    const r = res[i];
    maxR = Math.max(maxR, r);
    if (r < R.n) {
      const d = Math.hypot(p[0] - R.pos[3 * r], p[1] - R.pos[3 * r + 1], p[2] - R.pos[3 * r + 2]);
      dmax = Math.max(dmax, d);
      if (d > NEAR[look][lod][R.kind[r]]) far.push({ i, r, d });
    }
  }
  let wound = 0;
  for (let t = 0; t < idx.length; t += 3) {
    const [a, b, e] = [idx[t], idx[t + 1], idx[t + 2]];
    maxI = Math.max(maxI, a, b, e);
    const u = [0, 1, 2].map(k => P[3 * b + k] - P[3 * a + k]), w = [0, 1, 2].map(k => P[3 * e + k] - P[3 * a + k]);
    const fn = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
    wound += [0, 1, 2].reduce((s, k) => s + fn[k] * (N[3 * a + k] + N[3 * b + k] + N[3 * e + k]), 0) > 0 ? 1 : 0;
  }
  return { t: L.t, v: L.v, i32: L.i32, lo, hi, out: out / L.v, wound: wound / Math.max(1, L.t), ao: ao / L.v, maxI, maxR, dmax, far,
    sphere: g.boundingSphere.radius * q.scale };
}
// how far a vertex may be from its residue's anchor (its alpha carbon; a nucleotide's phosphate; a ligand's middle), by
// look, level and residue kind (protein, nucleic, other): the cartoon is drawn along the anchors (a nucleotide's block
// reaches its base); the surface's vertex takes the atom that weighs most there, a side chain's tip up to about 7 A out,
// plus its radius and the surface's swell (all twenty of ppicell's at most 12.1 A), and the far level's blur (soft 2.5,
// 16.6 A)
const NEAR = { cartoon: [[4.5, 12, 12], [4.5, 12, 12], [4.5, 12, 12]], surface: [[13, 16, 16], [13, 16, 16], [18, 20, 20]] };
// (the smallest share of faces whose winding agrees with their vertices' normals)
const WOUND = 0.9;

const f1 = v => v.toFixed(1), pct = v => (100 * v).toFixed(0) + '%';
for (const n of names) {
  console.log(`\n${n}`);
  const a = load(dirs[0], n), b = load(dirs[1], n), ra = a.res, rb = b.res;
  for (const [w, m] of [['a', a], ['b', b]]) ok(m.head.v === 1 && m.res.n > 0, `${w}: header`);
  ok(ra.n === rb.n, `residues: ${ra.n} against ${rb.n}`);
  if (ra.n === rb.n) {
    let same = 0, ssSame = 0, posMax = 0, colSame = 0;
    for (let i = 0; i < ra.n; i++) {
      same += ra.chains[ra.chain[i]] === rb.chains[rb.chain[i]] && ra.num[i] === rb.num[i] && ra.one[i] === rb.one[i] && ra.kind[i] === rb.kind[i] && ra.dom[i] === rb.dom[i] ? 1 : 0;
      ssSame += ra.ss[i] === rb.ss[i] ? 1 : 0;
      colSame += [0, 1, 2].every(k => ra.col[4 * i + k] === rb.col[4 * i + k]) ? 1 : 0;
      for (let k = 0; k < 3; k++) posMax = Math.max(posMax, Math.abs(ra.pos[3 * i + k] - rb.pos[3 * i + k]));
    }
    console.log(`  residue table: ${same}/${ra.n} the same (chain, number, letter, kind, domain), colours ${colSame}/${ra.n}, anchors within ${posMax.toFixed(4)} A, secondary structure ${ssSame}/${ra.n} the same`);
    ok(same === ra.n && colSame === ra.n && posMax < 0.01, 'the residue tables agree');
  }
  console.log(`  bounds: size ${a.head.size} against ${b.head.size}; radius ${a.head.radius} against ${b.head.radius}`);
  // the coarse balls ([x, y, z, r] about the centre): each inside the model; the two fits compared ball for ball (the
  // largest way from one of b's to the nearest of a's), unless one file has none (ppicell's shipped files: built before
  // build.py wrote the balls by default, not a difference between the tools)
  const ca = a.head.coarse || [], cb = b.head.coarse || [];
  for (const [w, cs, m] of [['a', ca, a], ['b', cb, b]]) ok(cs.every(c => c[3] > 0 && Math.hypot(c[0], c[1], c[2]) <= m.head.radius), `${w}: coarse balls inside the model`);
  const near = cs => cs.map(c => Math.min(...ca.map(d => Math.hypot(c[0] - d[0], c[1] - d[1], c[2] - d[2])))), mr = cs => cs.reduce((t, c) => t + c[3], 0) / Math.max(1, cs.length);
  console.log(`  coarse balls: ${ca.length} against ${cb.length}` + (ca.length && cb.length ? `; mean radius ${f1(mr(ca))} / ${f1(mr(cb))} A; each of b's within ${f1(Math.max(...near(cb)))} A of one of a's` :
    ca.length !== cb.length ? ' (one file has none: built before the balls were written by default; rebuild it to compare like with like)' : ''));
  for (const look of ['surface', 'cartoon']) {
    if (!a.head.looks[look] && !b.head.looks[look]) continue;
    ok(!!a.head.looks[look] && !!b.head.looks[look], `${look}: in both`);
    if (!a.head.looks[look] || !b.head.looks[look]) continue;
    for (let lod = 0; lod < 3; lod++) {
      const x = level(a, look, lod), y = level(b, look, lod);
      console.log(`  ${look} LOD${lod}: triangles ${x.t} / ${y.t}, vertices ${x.v} / ${y.v}; box ${x.lo.map(f1)}..${x.hi.map(f1)} / ${y.lo.map(f1)}..${y.hi.map(f1)}; ` +
        (look === 'surface' ? `normals out ${pct(x.out)} / ${pct(y.out)}; ` : '') + `faces wound with their normals ${pct(x.wound)} / ${pct(y.wound)}; ` +
        `vertices from their residue's anchor at most ${f1(x.dmax)} / ${f1(y.dmax)} A; occlusion mean ${x.ao.toFixed(2)} / ${y.ao.toFixed(2)}; sphere ${f1(x.sphere)} / ${f1(y.sphere)} A`);
      for (const [w, z, m] of [['a', x, a], ['b', y, b]]) {
        ok(z.maxI < z.v && z.maxR < m.res.n && z.i32 === z.v >= 65536, `${w} ${look} LOD${lod}: indices and residues in range`);
        // (a level built from a blurred density, soft, is a little bigger than the atoms: within a quarter more)
        ok(z.sphere <= m.head.radius * 1.25 + 1, `${w} ${look} LOD${lod}: its bounding sphere (${f1(z.sphere)} A) about the model's (${m.head.radius} A)`);
        // (each face wound as its vertices' normals point, a surface's and the cartoon's: the check that holds for both;
        // the surface's share of normals pointing away from the middle is shown only, a long or hollow shape has fewer)
        ok(z.wound >= WOUND, `${w} ${look} LOD${lod}: faces wound as their normals point (${pct(z.wound)}, at least ${pct(WOUND)})`);
        const lim = NEAR[look][lod], kinds = ['protein', 'nucleic', 'other'];
        ok(!z.far.length, `${w} ${look} LOD${lod}: ${z.far.length} vertices further from their residue's anchor than ${lim.join(' / ')} A (protein / nucleic / other)` +
          z.far.slice(0, 5).map(f => `; vertex ${f.i}, residue ${m.res.chains[m.res.chain[f.r]]} ${m.res.num[f.r]} (${kinds[m.res.kind[f.r]]}), ${f1(f.d)} A`).join(''));
      }
    }
  }
}

if (arg('--shots')) {
  const out = arg('--shots');
  fs.mkdirSync(out, { recursive: true });
  let pw;
  try { pw = await import(process.env.PLAYWRIGHT_MODULE || 'playwright'); } catch { pw = await import('/opt/node22/lib/node_modules/playwright/index.js'); }
  const srv = await serve(ROOT), browser = await pw.chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await browser.newPage({ viewport: { width: 640, height: 400 } });
  // the two folders served as /_mol/a/ and /_mol/b/
  await page.route(u => u.pathname.startsWith('/_mol/'), r => { const u = new URL(r.request().url()), [, , w, f] = u.pathname.split('/'); const p = path.join(dirs[w === 'a' ? 0 : 1], f); fs.existsSync(p) ? r.fulfill({ body: fs.readFileSync(p) }) : r.fulfill({ status: 404 }); });
  const shots = [], label = (arg('--labels') || dirs.map(d => path.basename(path.resolve(d))).join(',')).split(',');
  for (const n of names) for (const w of ['a', 'b']) {
    const m = load(dirs[w === 'a' ? 0 : 1], n), look = m.head.looks.surface ? 'surface' : 'cartoon';
    // every look and level side by side, then the detailed level close up
    for (const [kind, q] of [['grid', 'view=grid'], ['close', `view=single&look=${look}&lod=0`]]) {
      await page.goto(`${srv.url}tools/mol/view.html?dir=/_mol/${w}&model=${n}&${q}&yaw=30&pitch=15`);
      await page.waitForFunction(() => window.molReady, null, { timeout: 60000 });
      await page.waitForTimeout(300);
      const f = path.join(out, `${n}-${kind}-${w}.png`);
      await page.screenshot({ path: f });
      shots.push({ n, w, kind, look, f });
      console.log(`  shot ${f}`);
    }
  }
  // the contact sheet: a row per model, each picture at half size: a's grid, b's grid, a close up, b close up
  const img = f => 'data:image/png;base64,' + fs.readFileSync(f).toString('base64');
  const cell = s => `<td><img width="320" height="200" src="${img(s.f)}"><br>${s.n} ${s.look}, ${s.kind === 'grid' ? 'every level' : 'LOD 0'}: ${label[s.w === 'a' ? 0 : 1]}</td>`;
  const rows = names.map(n => '<tr>' + ['grid', 'close'].flatMap(k => ['a', 'b'].map(w => cell(shots.find(s => s.n === n && s.w === w && s.kind === k)))).join('') + '</tr>').join('');
  await page.setViewportSize({ width: 1310, height: 240 * names.length + 10 });
  await page.setContent(`<!doctype html><body style="margin:4px;background:#0b1020;color:#dfe6f3;font:12px system-ui"><table cellspacing="2">${rows}</table></body>`);
  const sheet = path.join(out, 'contact.png');
  await page.screenshot({ path: sheet, fullPage: true });
  console.log(`  contact sheet ${sheet}`);
  await browser.close();
  await srv.close();
}
console.log(bad ? `\n${bad} checks failed` : '\nevery file reads right through the engine');
process.exit(bad ? 1 : 0);
