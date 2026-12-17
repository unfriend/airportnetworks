#!/usr/bin/env node
// Bakes a story's protein models with Mol* (molstar, run in Node with no WebGL) into the same .mol files tools/mol/build.py
// writes (tools/mol/SPEC.md): plan row MB, "Bake models at build time" (the owner, 16 December 2026). Mol* reads the
// entry (mmCIF or BinaryCIF), keeps its model, works out its secondary structure (the file's records; Mol*'s own DSSP
// where it has none), makes the Gaussian density and its marching-cubes surface and the cartoon; this file picks the
// atoms, the frame, the colours and the levels of detail as build.py does, cuts the levels down with the vendored
// meshoptimizer simplifier (tools/studio/vendor/meshopt_simplifier.js), bakes the ambient occlusion as build.py bakes
// it and writes the file. Nothing of Mol* goes into the repository or the app: it is fetched once, at a pinned version
// and checked against its pinned hash, into a folder outside the repository (tools/mol/README.md, "Baking with Mol*").
//
// usage: node tools/mol/molstar.mjs <models.json> <out folder> [--only name,name]
//        node tools/mol/molstar.mjs --setup          (fetch Mol* only)
//        node tools/mol/molstar.mjs --relock <empty folder>   (a new tools/mol/molstar-lock.json, for a new version)
//        --into-package: write into a story's own models folder (refused otherwise)
// Env MOLSTAR_DIR: where Mol* is kept (default ~/molstar-<version>); MOL_CACHE: the entries' files, as build.py's
// (default ~/molcache). A model's "pdb" may be a PDB id (its mmCIF fetched from files.rcsb.org, as build.py fetches it)
// or a local .cif or .bcif path (relative to models.json). build.py stays the tool the shipped models are made with
// until these match and look right worn; the two are compared by tools/mol/compare.mjs.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { parts } from '../engine/parts.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
// Mol* at a pinned version: the registry's tarball must have this hash (npm's integrity, sha512), and every package it
// brings is pinned by tools/mol/molstar-lock.json (npm's lock file, committed; its own sha256 here), which npm ci installs
// exactly, checking each tarball against it; nothing is used otherwise
export const MOLSTAR = { version: '5.14.0', integrity: 'sha512-ApmUlkulVo7Op2ZyIqxsZyoJTvi4xhS012E8g09VnbPJ7YfGsxO9vkzkoBAxm+4jEiobgtbjrFgLTcjYqEXfYg==',
  lock: 'a97d2fbec9dc7417e98937f42a8db87e30b9849b6bbd7628d3c7589300a7c7dc' };
const LOCK = path.join(HERE, 'molstar-lock.json');
const PKG = { name: 'molstar-bake', private: true, description: 'Mol* for tools/mol/molstar.mjs (outside the repository)', dependencies: { molstar: MOLSTAR.version } };
const DIR = process.env.MOLSTAR_DIR || path.join(os.homedir(), 'molstar-' + MOLSTAR.version);
const CACHE = process.env.MOL_CACHE || path.join(os.homedir(), 'molcache');
const MAGIC = 0x314c4f4d, VERSION = 1;
// (build.py's numbers, kept the same: the radii, residue letters, palette, the surface's sharpness, grid and budgets)
const RADII = { C: 1.7, N: 1.55, O: 1.52, S: 1.8, P: 1.8, SE: 1.9, F: 1.47, CL: 1.75, BR: 1.85, I: 1.98 };
const ONE = { ALA: 'A', ARG: 'R', ASN: 'N', ASP: 'D', CYS: 'C', GLN: 'Q', GLU: 'E', GLY: 'G', HIS: 'H', ILE: 'I', LEU: 'L', LYS: 'K',
  MET: 'M', PHE: 'F', PRO: 'P', SER: 'S', THR: 'T', TRP: 'W', TYR: 'Y', VAL: 'V', MSE: 'M', SEP: 'S', TPO: 'T', PTR: 'Y', HYP: 'P',
  MLY: 'K', CSO: 'C', DA: 'A', DC: 'C', DG: 'G', DT: 'T', DU: 'U', A: 'A', C: 'C', G: 'G', U: 'U', DI: 'I', I: 'I' };
const PALETTE = ['#73ccff', '#ffbf59', '#8fd98f', '#ff8c8c', '#c9a6ff', '#ffd966', '#66d9c7', '#f2a6d9'], NUCLEIC = '#d9ccb3';
const SHARP = 0.8, STEP = 0.8, MAX_VOXELS = 5e6, LODS = [40000, 12000, 3000], ATOMS_REF = 2400, LOD0_CAP = 120000;
// the cartoon: Mol*'s spline segments per residue and points round a tube, per level of detail (build.py's (6, 10),
// (3, 8), (2, 5); Mol* wants an even count round), fewer over 500 residues; its thickness (Mol*'s sizeFactor; 0.2 is
// Mol*'s own, build.py's coil is 0.38 A across half)
const CARTOON = [[6, 10], [3, 8], [2, 6]], CARTOON_BIG = [[4, 8], [2, 6], [1, 6]], CARTOON_SIZE = 0.3;
// Mol*'s density counts an atom out to twice its radius: its Gaussian is made wide enough (a smoothness of at least
// this, the radius grown to match) that what is cut off is under a thousandth, as in build.py
const ALPHA_MIN = 2;

const fail = m => { console.log(m); process.exit(1); };

// ------------------------------------------------------------------------------------------------------- Mol* itself --
const sha256 = b => crypto.createHash('sha256').update(b).digest('hex');
const readJSON = p => JSON.parse(fs.readFileSync(p, 'utf8'));
// whether dir holds exactly what the committed lock file names: the lock itself (by its hash) and every package in it
// installed at its version
function installed(dir) {
  const lp = path.join(dir, 'package-lock.json');
  if (!fs.existsSync(lp) || sha256(fs.readFileSync(lp)) !== MOLSTAR.lock) return false;
  for (const [k, v] of Object.entries(readJSON(lp).packages || {})) {
    if (!k) continue;
    const pj = path.join(dir, k, 'package.json');
    if (!fs.existsSync(pj) || readJSON(pj).version !== v.version) return false;
  }
  return true;
}
const outside = dir => { if (path.resolve(dir).startsWith(path.resolve(HERE, '..', '..') + path.sep)) fail(`${dir} is inside the repository: Mol* is kept outside it`); };
const npm = (dir, args) => { const r = spawnSync('npm', [...args, '--ignore-scripts', '--no-audit', '--no-fund', '--omit=dev'], { cwd: dir, stdio: 'inherit' }); if (r.status !== 0) fail(`npm ${args[0]} failed`); };
// fetches Mol* into DIR (npm ci from the committed lock file, scripts off) unless it is there as the lock says; returns
// require for its lib
export function molstar() {
  if (!installed(DIR)) {
    outside(DIR);
    const lock = fs.readFileSync(LOCK);
    if (sha256(lock) !== MOLSTAR.lock) fail(`${LOCK} is not the pinned one (its sha256 ${sha256(lock)}): tools/mol/README.md, "Baking with Mol*"`);
    const top = JSON.parse(lock).packages['node_modules/molstar'] || {};
    if (top.version !== MOLSTAR.version || top.integrity !== MOLSTAR.integrity) fail(`the lock file's Mol* (${top.version}, ${top.integrity}) is not the pinned one`);
    fs.mkdirSync(DIR, { recursive: true });
    fs.writeFileSync(path.join(DIR, 'package.json'), JSON.stringify(PKG, null, 1) + '\n');
    fs.writeFileSync(path.join(DIR, 'package-lock.json'), lock);
    console.log(`fetching Mol* ${MOLSTAR.version} into ${DIR}`);
    npm(DIR, ['ci']);
    if (!installed(DIR)) fail(`Mol* in ${DIR} is not what the lock file names: not used`);
  }
  const req = createRequire(path.join(DIR, 'package.json'));
  return p => req('molstar/lib/commonjs/' + p);
}
// a new lock file (for a new Mol* version: set MOLSTAR.version and integrity first): npm install into an empty folder
// outside the repository, its lock copied to tools/mol/molstar-lock.json; the sha256 printed goes into MOLSTAR.lock
function relock(dir) {
  outside(dir);
  if (fs.existsSync(dir) && fs.readdirSync(dir).length) fail(`${dir} is not empty`);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'package.json'), JSON.stringify(PKG, null, 1) + '\n');
  npm(dir, ['install', '--save-exact']);
  const lock = fs.readFileSync(path.join(dir, 'package-lock.json')), top = JSON.parse(lock).packages['node_modules/molstar'] || {};
  if (top.integrity !== MOLSTAR.integrity) fail(`Mol*'s hash is not the pinned one (${top.integrity}): not used`);
  fs.writeFileSync(LOCK, lock);
  console.log(`wrote ${LOCK}: set MOLSTAR.lock in tools/mol/molstar.mjs to ${sha256(lock)}`);
}

// ------------------------------------------------------------------------------------------------------- the entry --
function fetchEntry(id, assembly) {
  // (an id and assembly only as the archive names them: they go into a path and an address)
  if (!/^[0-9A-Za-z]{4}$/.test(id) || (assembly != null && !/^\d{1,3}$/.test(String(assembly)))) fail(`not a PDB id (four letters and digits) or assembly: ${id} ${assembly ?? ''}`);
  const name = assembly ? `${id.toUpperCase()}-assembly${assembly}.cif` : `${id.toUpperCase()}.cif`, p = path.join(CACHE, name);
  if (!fs.existsSync(p)) {
    fs.mkdirSync(CACHE, { recursive: true });
    console.log(`  downloading ${name}`);
    const r = spawnSync('curl', ['-sfL', '--max-time', '300', '-o', p + '.part', 'https://files.rcsb.org/download/' + name], { stdio: 'inherit' });
    if (r.status !== 0) fail(`could not fetch ${name}`);
    fs.renameSync(p + '.part', p);
  }
  return p;
}
function source(spec, base) {
  const s = spec.pdb;
  if (/\.b?cif$/i.test(s)) {
    const p = path.isAbsolute(s) ? s : path.join(base, s);
    if (!fs.existsSync(p)) fail(`${spec.name}: no file ${p}`);
    return p;
  }
  return fetchEntry(s, spec.assembly);
}

// ------------------------------------------------------------------------------------------------------- the model --
const inRange = (rule, chain, num) => {
  if (rule == null) return true;
  if (typeof rule === 'object' && !Array.isArray(rule)) { rule = rule[chain] ?? rule[chain.split('-')[0]]; if (rule == null) return true; }
  return typeof rule === 'number' ? num <= rule : rule[0] <= num && num <= rule[1];
};
const hexrgb = h => { h = h.replace('#', ''); return [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16)); };

// the atoms kept and their residues, from the file's atom_site as build.py's read_model picks them (model 1, alternate
// location none or A, no hydrogens, polymer residues and the ligands asked for, the chains and residues asked for);
// each atom keeps its row, which is how Mol*'s structure is cut to the same atoms
function readModel(spec, block) {
  const A = block.categories.atom_site;
  if (!A || !A.rowCount) fail(`${spec.name}: no atoms`);
  const F = n => A.getField(n), none = { str: () => '', valueKind: () => 1, int: () => 0 };
  const f = n => F(n) || none;
  const model = f('pdbx_PDB_model_num'), alt = f('label_alt_id'), el = f('type_symbol'), comp = f('label_comp_id'), acomp = f('auth_comp_id');
  const seq = f('label_seq_id'), ach = f('auth_asym_id'), lch = f('label_asym_id'), anum = f('auth_seq_id'), ins = f('pdbx_PDB_ins_code');
  const aname = f('label_atom_id'), bname = f('auth_atom_id'), X = F('Cartn_x'), Y = F('Cartn_y'), Z = F('Cartn_z');
  const want = spec.chains, het = new Set(spec.ligands || []), m0 = model.str(0) || '1';
  const res = [], by = new Map();
  for (let i = 0; i < A.rowCount; i++) {
    if ((model.str(i) || '1') !== m0) continue;
    const a = alt.str(i);
    if (a !== '' && a !== 'A') continue;
    const e = (el.str(i) || 'C').toUpperCase();
    if (e === 'H' || e === 'D') continue;
    const c = comp.str(i) || acomp.str(i), poly = seq.valueKind(i) === 0;
    if (!poly && !het.has(c)) continue;
    const chain = ach.str(i) || lch.str(i);
    if (want && !want.includes(chain)) continue;
    const num = anum.valueKind(i) === 0 ? anum.int(i) : seq.int(i);
    if (!inRange(spec.residues, chain, num)) continue;
    const key = `${chain}|${num}|${ins.str(i)}|${c}`;
    let r = by.get(key);
    if (!r) by.set(key, r = { chain, num, comp: c, poly, atoms: new Map() }), res.push(r);
    r.atoms.set(aname.str(i) || bname.str(i), { el: e, p: [X.float(i), Y.float(i), Z.float(i)], row: i });
  }
  if (!res.length) fail(`${spec.name}: no atoms kept (chains ${want})`);
  const order = want || [...new Set(res.map(r => r.chain))];
  res.sort((a, b) => order.indexOf(a.chain) - order.indexOf(b.chain));   // (stable: file order within a chain)
  for (const r of res) {
    const at = r.atoms;
    r.kind = at.has('CA') && r.poly ? 0 : (at.has("C1'") || at.has('P')) && r.poly ? 1 : 2;
    const an = r.kind === 0 ? at.get('CA') : r.kind === 1 ? at.get('P') || at.get("C4'") : null;
    r.pos = an ? an.p.slice() : [0, 1, 2].map(k => [...at.values()].reduce((s, x) => s + x.p[k], 0) / at.size);
    r.one = ONE[r.comp] || 'X';
    r.ss = 0;
  }
  return res;
}

function colours(spec, res) {
  const rule = spec.colour || {}, by = rule.by || 'chain', chains = rule.chains || {}, doms = rule.domains || [];
  const dn = d => (d.length > 4 ? d[4] : `${d[0]} ${d[1]}-${d[2]}`), names = [...new Set(doms.map(dn))];
  const order = [...new Set(res.map(r => r.chain))];
  for (const r of res) {
    const c = r.chain, base = c.split('-')[0];
    let own = chains[c] || chains[base];
    if (own == null) own = by === 'uniform' || (by === 'domain' && rule.default) ? rule.default : undefined;
    if (own == null) own = r.kind === 1 ? NUCLEIC : by === 'chain' ? PALETTE[order.indexOf(c) % PALETTE.length] : '#b3b3b3';
    r.dom = 255;
    if (by === 'domain') for (const d of doms) if ([c, base, '*'].includes(d[0]) && d[1] <= r.num && r.num <= d[2]) { own = d[3]; r.dom = names.indexOf(dn(d)); break; }
    if (by === 'uniform') own = !chains[c] && !chains[base] ? rule.default || '#b3b3b3' : own;
    r.rgb = hexrgb(own);
  }
  return names;
}

// a 3x3 symmetric matrix's eigenvectors (Jacobi), largest eigenvalue first
function eigen3(M) {
  const a = M.map(r => r.slice()), V = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
  for (let sweep = 0; sweep < 60; sweep++) {
    let off = 0;
    for (let p = 0; p < 3; p++) for (let q = p + 1; q < 3; q++) off += a[p][q] * a[p][q];
    if (off < 1e-30) break;
    for (let p = 0; p < 3; p++) for (let q = p + 1; q < 3; q++) {
      if (Math.abs(a[p][q]) < 1e-300) continue;
      const th = (a[q][q] - a[p][p]) / (2 * a[p][q]), t = Math.sign(th || 1) / (Math.abs(th) + Math.sqrt(th * th + 1));
      const c = 1 / Math.sqrt(t * t + 1), s = t * c;
      for (let k = 0; k < 3; k++) { const x = a[k][p], y = a[k][q]; a[k][p] = c * x - s * y; a[k][q] = s * x + c * y; }
      for (let k = 0; k < 3; k++) { const x = a[p][k], y = a[q][k]; a[p][k] = c * x - s * y; a[q][k] = s * x + c * y; }
      for (let k = 0; k < 3; k++) { const x = V[k][p], y = V[k][q]; V[k][p] = c * x - s * y; V[k][q] = s * x + c * y; }
    }
  }
  return [0, 1, 2].sort((i, j) => a[j][j] - a[i][i]).map(i => [V[0][i], V[1][i], V[2][i]]);
}
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

// the model's frame, as build.py's orient: centred and turned to its own axes (longest along x, then y), unless
// orient is false; model = R (pdb - c)
function orient(spec, X) {
  if (spec.orient === false) return { R: [[1, 0, 0], [0, 1, 0], [0, 0, 1]], c: [0, 0, 0] };
  const n = X.length / 3, c = [0, 0, 0];
  for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) c[k] += X[3 * i + k] / n;
  const C = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
  for (let i = 0; i < n; i++) for (let p = 0; p < 3; p++) for (let q = 0; q < 3; q++) C[p][q] += (X[3 * i + p] - c[p]) * (X[3 * i + q] - c[q]) / (n - 1);
  const ax = eigen3(C);
  for (const i of [0, 1]) {   // (a fixed sign: the side with the heavier tail positive)
    let s = 0;
    for (let j = 0; j < n; j++) s += ((X[3 * j] - c[0]) * ax[i][0] + (X[3 * j + 1] - c[1]) * ax[i][1] + (X[3 * j + 2] - c[2]) * ax[i][2]) ** 3;
    if (s < 0) ax[i] = ax[i].map(v => -v);
  }
  const R = [ax[0], ax[1], cross(ax[0], ax[1])], lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity];
  for (let j = 0; j < n; j++) {
    const d = [X[3 * j] - c[0], X[3 * j + 1] - c[1], X[3 * j + 2] - c[2]];
    for (let k = 0; k < 3; k++) { const v = dot(R[k], d); if (v < lo[k]) lo[k] = v; if (v > hi[k]) hi[k] = v; }
  }
  const m = [0, 1, 2].map(k => (lo[k] + hi[k]) / 2);
  return { R, c: [0, 1, 2].map(k => c[k] + R[0][k] * m[0] + R[1][k] * m[1] + R[2][k] * m[2]) };
}
const toModel = ({ R, c }, p) => { const d = [p[0] - c[0], p[1] - c[1], p[2] - c[2]]; return [dot(R[0], d), dot(R[1], d), dot(R[2], d)]; };
const turn = ({ R }, v) => [dot(R[0], v), dot(R[1], v), dot(R[2], v)];

// a spatial hash of points for "how many within r" (a cKDTree's query_ball_point, return_length)
function within(P, r) {
  const n = P.length / 3, cell = new Map(), k = (x, y, z) => `${x},${y},${z}`;
  for (let i = 0; i < n; i++) {
    const key = k(Math.floor(P[3 * i] / r), Math.floor(P[3 * i + 1] / r), Math.floor(P[3 * i + 2] / r));
    (cell.get(key) || cell.set(key, []).get(key)).push(i);
  }
  return (x, y, z) => {
    const cx = Math.floor(x / r), cy = Math.floor(y / r), cz = Math.floor(z / r), r2 = r * r;
    let cnt = 0;
    for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (let c = -1; c <= 1; c++) {
      const l = cell.get(k(cx + a, cy + b, cz + c));
      if (l) for (const i of l) { const dx = P[3 * i] - x, dy = P[3 * i + 1] - y, dz = P[3 * i + 2] - z; if (dx * dx + dy * dy + dz * dz <= r2) cnt++; }
    }
    return cnt;
  };
}

// ----------------------------------------------------------------------------------------------------- the surface --
// Mol*'s Gaussian density of the kept atoms (each exp(-B d^2 / r^2), as build.py's up to its factor e^B) and its
// marching-cubes mesh at build.py's level; cavities inside and crumbs dropped; vertices in the entry's frame, with
// Mol*'s normals (from the density's gradient) and each vertex's atom (the one that weighs most there)
async function mcSurface(M, s, atomRad, B, h, rowRes) {
  const { computeStructureGaussianDensity, GaussianDensityParams } = M('mol-repr/structure/visual/util/gaussian');
  const { computeMarchingCubesMesh } = M('mol-geo/util/marching-cubes/algorithm');
  const { ParamDefinition: PD } = M('mol-util/param-definition');
  const { StructureProperties: SP } = M('mol-model/structure');
  const alpha = Math.max(B, ALPHA_MIN), grow = Math.sqrt(alpha / B);
  const size = { size: l => atomRad(SP.atom.sourceIndex(l)) * grow };
  const props = { ...PD.getDefaultValues(GaussianDensityParams), resolution: h, radiusOffset: 0, smoothness: alpha, ignoreHydrogens: false, traceOnly: false, includeParent: false };
  const dens = await computeStructureGaussianDensity(s, size, props).run();
  const iso = Math.exp(-B);
  const mesh = await computeMarchingCubesMesh({ isoLevel: iso, scalarField: dens.field, idField: dens.idField }).run();
  const nv = mesh.vertexCount, nt = mesh.triangleCount, T = dens.transform;
  const V = new Float64Array(3 * nv), N = new Float32Array(3 * nv), G = mesh.groupBuffer.ref.value, vb = mesh.vertexBuffer.ref.value, nb = mesh.normalBuffer.ref.value;
  for (let i = 0; i < nv; i++) {
    const x = vb[3 * i], y = vb[3 * i + 1], z = vb[3 * i + 2];
    for (let k = 0; k < 3; k++) V[3 * i + k] = T[k] * x + T[4 + k] * y + T[8 + k] * z + T[12 + k];
    const l = Math.hypot(nb[3 * i], nb[3 * i + 1], nb[3 * i + 2]) || 1;
    for (let k = 0; k < 3; k++) N[3 * i + k] = nb[3 * i + k] / l;
  }
  const sm = s.serialMapping, model = s.units[0].model, src = model.atomicHierarchy.atomSourceIndex;
  const vres = new Int32Array(nv);
  for (let i = 0; i < nv; i++) { const g = G[i]; vres[i] = g >= 0 ? rowRes[src.value(sm.elementIndices[g])] : -1; }
  let F = Uint32Array.from(mesh.indexBuffer.ref.value.subarray(0, 3 * nt));
  // degenerate triangles out; wound outwards (the faces' normals with the vertices')
  { const keep = []; let agree = 0;
    for (let t = 0; t < nt; t++) {
      const a = F[3 * t], b = F[3 * t + 1], c = F[3 * t + 2];
      if (a === b || b === c || a === c) continue;
      keep.push(a, b, c);
      const e1 = [V[3 * b] - V[3 * a], V[3 * b + 1] - V[3 * a + 1], V[3 * b + 2] - V[3 * a + 2]], e2 = [V[3 * c] - V[3 * a], V[3 * c + 1] - V[3 * a + 1], V[3 * c + 2] - V[3 * a + 2]];
      const fn = cross(e1, e2);
      agree += fn[0] * (N[3 * a] + N[3 * b] + N[3 * c]) + fn[1] * (N[3 * a + 1] + N[3 * b + 1] + N[3 * c + 1]) + fn[2] * (N[3 * a + 2] + N[3 * b + 2] + N[3 * c + 2]);
    }
    F = Uint32Array.from(keep);
    if (agree < 0) for (let t = 0; t < F.length; t += 3) { const x = F[t + 1]; F[t + 1] = F[t + 2]; F[t + 2] = x; }
  }
  // pieces: those wound inwards (cavities: negative volume) and crumbs dropped, as build.py
  const par = new Int32Array(nv).map((_, i) => i), find = x => { while (par[x] !== x) x = par[x] = par[par[x]]; return x; };
  for (let t = 0; t < F.length; t += 3) { const a = find(F[t]), b = find(F[t + 1]), c = find(F[t + 2]); par[b] = a; par[find(c)] = a; }
  const vol = new Map(), cnt = new Map(), tf = F.length / 3;
  for (let t = 0; t < F.length; t += 3) {
    const a = F[t], b = F[t + 1], c = F[t + 2], r = find(a);
    const v = dot([V[3 * a], V[3 * a + 1], V[3 * a + 2]], cross([V[3 * b], V[3 * b + 1], V[3 * b + 2]], [V[3 * c], V[3 * c + 1], V[3 * c + 2]])) / 6;
    vol.set(r, (vol.get(r) || 0) + v); cnt.set(r, (cnt.get(r) || 0) + 1);
  }
  const keepF = [];
  for (let t = 0; t < F.length; t += 3) { const r = find(F[t]); if (vol.get(r) > 0 && cnt.get(r) >= Math.max(40, 0.002 * tf)) keepF.push(F[t], F[t + 1], F[t + 2]); }
  return { V, N, vres, F: Uint32Array.from(keepF), dens, iso };
}

// the density at points (trilinear; 0 outside), in build.py's units (its surface at 1)
function sampler(dens, iso) {
  const { field, transform: T } = dens, d = field.space.dimensions, data = field.data, h = T[0], o = [T[12], T[13], T[14]];
  const [nx, ny, nz] = d, at = (x, y, z) => (x < 0 || y < 0 || z < 0 || x >= nx || y >= ny || z >= nz ? 0 : data[(x * ny + y) * nz + z]);
  return (x, y, z) => {
    const gx = (x - o[0]) / h, gy = (y - o[1]) / h, gz = (z - o[2]) / h;
    const ix = Math.floor(gx), iy = Math.floor(gy), iz = Math.floor(gz), fx = gx - ix, fy = gy - iy, fz = gz - iz;
    let v = 0;
    for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) for (let c = 0; c < 2; c++)
      v += (a ? fx : 1 - fx) * (b ? fy : 1 - fy) * (c ? fz : 1 - fz) * at(ix + a, iy + b, iz + c);
    return v / iso;
  };
}
// build.py's surface_ao: 48 rays over each vertex's hemisphere (cosine-weighted) marched through the density, near
// blocks counting more; then a power of 1.6 for contrast
const FIB = (() => { const n = 48, D = []; for (let i = 0; i < n; i++) { const z = 1 - 2 * (i + 0.5) / n, t = Math.PI * (1 + Math.sqrt(5)) * (i + 0.5), s = Math.sqrt(1 - z * z); D.push([s * Math.cos(t), s * Math.sin(t), z]); } return D; })();
function surfaceAO(sample, V, N, idx) {
  const T = [1.6, 2.6, 4.0, 6.0, 9.0, 13.0], fall = [1.0, 0.95, 0.85, 0.7, 0.55, 0.4], out = new Float64Array(idx.length);
  idx.forEach((i, o) => {
    const v = [V[3 * i], V[3 * i + 1], V[3 * i + 2]], n = [N[3 * i], N[3 * i + 1], N[3 * i + 2]];
    let ws = 0, bs = 0;
    for (const D of FIB) {
      const w = Math.max(0, dot(n, D));
      let blocked = 0;
      for (let k = 0; k < T.length; k++) {
        const d = sample(v[0] + D[0] * T[k] + n[0] * 0.3, v[1] + D[1] * T[k] + n[1] * 0.3, v[2] + D[2] * T[k] + n[2] * 0.3);
        blocked = Math.max(blocked, Math.min(1, Math.max(0, (d - 0.6) / 0.6)) * fall[k]);
      }
      ws += w; bs += w * blocked;
    }
    out[o] = Math.min(1, Math.max(0, 1 - bs / Math.max(ws, 1e-6))) ** 1.6;
  });
  return out;
}

// a level cut down to tg triangles (meshoptimizer: vertices kept where they are, so Mol*'s normals and atoms stay right),
// its vertices renumbered
function simplify(MS, V, F, tg) {
  let I = F;
  if (tg < F.length / 3) {
    const pos = Float32Array.from(V);
    [I] = MS.simplify(F, pos, 3, 3 * Math.max(1, Math.floor(tg)), 1, []);
  }
  const map = new Int32Array(V.length / 3).fill(-1), used = [];
  const out = new Uint32Array(I.length);
  for (let i = 0; i < I.length; i++) { let m = map[I[i]]; if (m < 0) { m = map[I[i]] = used.length; used.push(I[i]); } out[i] = m; }
  return { used, F: out };
}

// ----------------------------------------------------------------------------------------------------- the cartoon --
// Mol*'s cartoon (its polymer trace and nucleotide blocks) of the kept atoms at one level; each vertex's residue from
// Mol*'s own picking (the group a vertex belongs to, as a picked location)
async function cartoon(M, s, sub, ring, rowRes) {
  const { CartoonRepresentationProvider: P } = M('mol-repr/structure/representation/cartoon');
  const { ColorTheme } = M('mol-theme/color'), { SizeTheme } = M('mol-theme/size');
  const { ParamDefinition: PD } = M('mol-util/param-definition');
  const { StructureElement } = M('mol-model/structure'), { OrderedSet } = M('mol-data/int');
  const colorThemeRegistry = ColorTheme.createRegistry(), sizeThemeRegistry = SizeTheme.createRegistry();
  const ctx = { webgl: undefined, colorThemeRegistry, sizeThemeRegistry };
  const repr = P.factory(ctx, P.getParams);
  const props = { ...PD.getDefaultValues(P.getParams(ctx, s)), quality: 'custom', sizeFactor: CARTOON_SIZE, linearSegments: sub, radialSegments: ring, visuals: ['polymer-trace', 'nucleotide-block'] };
  repr.setTheme({ color: colorThemeRegistry.create('uniform', { structure: s }), size: sizeThemeRegistry.create('uniform', { structure: s }) });
  await repr.createOrUpdate(props, s).run();
  const model = s.units[0].model, src = model.atomicHierarchy.atomSourceIndex;
  const Vs = [], Ns = [], Rs = [], Fs = [];
  let base = 0;
  for (const ro of repr.renderObjects) {
    const v = ro.values;
    if (!v.aPosition || !v.elements) continue;
    // (Mol*'s buffers are longer than the mesh: spare vertices at the origin, group 0, past uVertexCount)
    const nv = v.uVertexCount ? v.uVertexCount.ref.value : v.aPosition.ref.value.length / 3, nI = v.drawCount.ref.value;
    const pos = v.aPosition.ref.value, nrm = v.aNormal.ref.value, grp = v.aGroup.ref.value, el = v.elements.ref.value;
    const ni = v.instanceCount.ref.value, tr = v.aTransform.ref.value;
    for (let inst = 0; inst < ni; inst++) {
      const T = tr.subarray(16 * inst, 16 * inst + 16), memo = new Map();
      const resOf = g => {
        if (memo.has(g)) return memo.get(g);
        const loci = repr.getLoci({ objectId: ro.id, groupId: g, instanceId: inst });
        let r = -1;
        if (StructureElement.Loci.is(loci) && loci.elements.length) { const e = loci.elements[0]; r = rowRes[src.value(e.unit.elements[OrderedSet.getAt(e.indices, 0)])]; }
        memo.set(g, r);
        return r;
      };
      for (let i = 0; i < nv; i++) {
        const x = pos[3 * i], y = pos[3 * i + 1], z = pos[3 * i + 2], a = nrm[3 * i], b = nrm[3 * i + 1], c = nrm[3 * i + 2];
        for (let k = 0; k < 3; k++) { Vs.push(T[k] * x + T[4 + k] * y + T[8 + k] * z + T[12 + k]); Ns.push(T[k] * a + T[4 + k] * b + T[8 + k] * c); }
        Rs.push(resOf(grp[i]));
      }
      for (let i = 0; i < nI; i++) Fs.push(el[i] + base);
      base += nv;
    }
  }
  repr.destroy && repr.destroy();
  const N = Float32Array.from(Ns);
  for (let i = 0; i < N.length; i += 3) { const l = Math.hypot(N[i], N[i + 1], N[i + 2]) || 1; N[i] /= l; N[i + 1] /= l; N[i + 2] /= l; }
  return { V: Float64Array.from(Vs), N, vres: Int32Array.from(Rs), F: Uint32Array.from(Fs) };
}

// ------------------------------------------------------------------------------------------------------- the file --
const octenc = (x, y, z) => {
  const s = Math.abs(x) + Math.abs(y) + Math.abs(z) || 1;
  let a = x / s, b = y / s;
  if (z / s < 0) { const sa = a >= 0 ? 1 : -1, sb = b >= 0 ? 1 : -1; [a, b] = [(1 - Math.abs(b)) * sa, (1 - Math.abs(a)) * sb]; }
  return [Math.max(-127, Math.min(127, Math.round(a * 127))), Math.max(-127, Math.min(127, Math.round(b * 127)))];
};
class Blob {
  constructor() { this.parts = []; this.n = 0; }
  put(ta) {
    const b = Buffer.from(ta.buffer, ta.byteOffset, ta.byteLength), off = this.n, pad = (4 - (b.length % 4)) % 4;
    this.parts.push(Buffer.concat([b, Buffer.alloc(pad)]));
    this.n += b.length + pad;
    return off;
  }
  bytes() { return Buffer.concat(this.parts); }
}
// one level into the file: positions (model frame) quantised as q, oct normals, colour and occlusion, residue, indices.
// Vertices the same once quantised (position, normal, residue: Mol*'s cartoon repeats them where its pieces meet) are
// kept once, triangles left without area dropped, and only the vertices a triangle uses kept (in the order they are used)
function geometry(blob, V, N, rgb, ao, vres, F, q) {
  const n = V.length / 3, key = new Map(), map = new Int32Array(n), first = [], tri = [];
  for (let i = 0; i < n; i++) {
    const p = [0, 1, 2].map(k => Math.max(-32767, Math.min(32767, Math.round((V[3 * i + k] - q.off[k]) / q.scale))));
    const o = octenc(N[3 * i], N[3 * i + 1], N[3 * i + 2]), kk = `${p},${o},${vres[i]}`;
    if (!key.has(kk)) { key.set(kk, first.length); first.push({ i, p, o }); }
    map[i] = key.get(kk);
  }
  for (let t = 0; t < F.length; t += 3) {
    const a = map[F[t]], b = map[F[t + 1]], c = map[F[t + 2]];
    if (a !== b && b !== c && a !== c) tri.push(a, b, c);
  }
  const at = new Int32Array(first.length).fill(-1), Q = [], O = [], C = [], R = [];
  const keep = tri.map(u => {
    if (at[u] < 0) {
      const { i, p, o } = first[u], r = vres[i];
      at[u] = R.length; Q.push(...p); O.push(...o); R.push(r);
      C.push(...rgb[r], Math.max(0, Math.min(255, Math.round(ao[i] * 255))));
    }
    return at[u];
  });
  const v = R.length, big = v >= 65536;
  return { v, t: keep.length / 3, pos: blob.put(Int16Array.from(Q)), nrm: blob.put(Int8Array.from(O)), col: blob.put(Uint8Array.from(C)),
    res: blob.put(Uint16Array.from(R)), idx: blob.put(big ? Uint32Array.from(keep) : Uint16Array.from(keep)), i32: big };
}
const r4 = a => a.map(v => Math.round(v * 1e4) / 1e4);
// JSON with its keys sorted at every level, as build.py's json.dumps(sort_keys=True)
const sorted = x => (Array.isArray(x) ? x.map(sorted) : x && typeof x === 'object' ? Object.fromEntries(Object.keys(x).sort().map(k => [k, sorted(x[k])])) : x);

// a vertex whose atom was not found takes its nearest vertex's residue; returns how many there were (a surface vertex
// of no kept atom, a cartoon group Mol*'s picking maps to nothing), counted in the build's line
function fillRes(vres, V) {
  const lost = vres.reduce((n, r) => n + (r < 0 ? 1 : 0), 0);
  if (!lost) return 0;
  const good = [...vres.keys()].filter(i => vres[i] >= 0);
  for (let i = 0; i < vres.length; i++) if (vres[i] < 0) {
    let best = -1, bd = Infinity;
    for (const j of good) { const d = (V[3 * i] - V[3 * j]) ** 2 + (V[3 * i + 1] - V[3 * j + 1]) ** 2 + (V[3 * i + 2] - V[3 * j + 2]) ** 2; if (d < bd) { bd = d; best = j; } }
    vres[i] = best >= 0 ? vres[best] : 0;
  }
  return lost;
}

export async function buildModel(M, MS, spec, file) {
  const t0 = Date.now();
  const { CIF } = M('mol-io/reader/cif'), { trajectoryFromMmCIF } = M('mol-model-formats/structure/mmcif');
  const { Structure, StructureSelection, QueryContext, Queries, StructureProperties: SP } = M('mol-model/structure');
  const { Task } = M('mol-task'), { SyncRuntimeContext } = M('mol-task/execution/synchronous'), { AssetManager } = M('mol-util/assets');
  const { SecondaryStructureProvider } = M('mol-model-props/computed/secondary-structure');
  const { SecondaryStructureType: SST } = M('mol-model/structure/model/types');
  const bin = /\.bcif$/i.test(file);
  const parsed = await (bin ? CIF.parseBinary(new Uint8Array(fs.readFileSync(file))) : CIF.parse(fs.readFileSync(file, 'utf8'))).run();
  if (parsed.isError) fail(`${spec.name}: ${parsed.message}`);
  const block = parsed.result.blocks[0];
  const res = readModel(spec, block), doms = colours(spec, res);
  // Mol*'s structure, cut to the kept atoms (by their rows)
  const traj = await trajectoryFromMmCIF(block).run(), model = await Task.resolveInContext(traj.getFrameAtIndex(0));
  const rows = block.categories.atom_site.rowCount, rowRes = new Int32Array(rows).fill(-1), rowRad = new Float64Array(rows);
  res.forEach((r, i) => { for (const a of r.atoms.values()) { rowRes[a.row] = i; rowRad[a.row] = RADII[a.el] || 1.7; } });
  const all = Structure.ofModel(model);
  const s = StructureSelection.unionStructure(Queries.generators.atoms({ atomTest: c => rowRes[SP.atom.sourceIndex(c.element)] >= 0 })(new QueryContext(all)));
  const nAtoms = res.reduce((n, r) => n + r.atoms.size, 0);
  if (s.elementCount !== nAtoms) fail(`${spec.name}: Mol* kept ${s.elementCount} atoms, the rules ${nAtoms}`);
  // secondary structure: Mol*'s (the file's helices and sheets; its own DSSP where the file has none)
  const rt = { runtime: SyncRuntimeContext, assetManager: new AssetManager() };
  await SecondaryStructureProvider.attach(rt, s, undefined, true);
  const SS = SecondaryStructureProvider.get(s).value, rI = model.atomicHierarchy.residueAtomSegments.index;
  const elOfRow = new Int32Array(rows).fill(-1);
  for (const u of s.units) for (let j = 0; j < u.elements.length; j++) elOfRow[model.atomicHierarchy.atomSourceIndex.value(u.elements[j])] = u.elements[j];
  const unitOf = new Map(); for (const u of s.units) for (let j = 0; j < u.elements.length; j++) unitOf.set(u.elements[j], u);
  for (const r of res) {
    if (r.kind !== 0) continue;
    const e = elOfRow[r.atoms.get('CA').row], u = unitOf.get(e), sec = SS && SS.get(u.invariantId);
    if (!sec) continue;
    const t = sec.type[sec.getIndex(rI[e])];
    r.ss = SST.is(t, SST.Flag.Helix) ? 1 : SST.is(t, SST.Flag.Beta) ? 2 : 0;
  }
  // the frame, bounds and quantisation, as build.py
  const Xp = [], rad = [];
  for (const r of res) for (const a of r.atoms.values()) { Xp.push(...a.p); rad.push(RADII[a.el] || 1.7); }
  const fr = orient(spec, Xp), X = [];
  for (let i = 0; i < Xp.length; i += 3) X.push(...toModel(fr, [Xp[i], Xp[i + 1], Xp[i + 2]]));
  for (const r of res) r.pos = toModel(fr, r.pos);
  // (loops, not spreads: a big assembly has more atoms than a call takes arguments)
  const xlo = [Infinity, Infinity, Infinity], xhi = [-Infinity, -Infinity, -Infinity];
  let rmax = 0;
  for (let i = 0; i < X.length; i++) { const k = i % 3; if (X[i] < xlo[k]) xlo[k] = X[i]; if (X[i] > xhi[k]) xhi[k] = X[i]; }
  for (const r of rad) rmax = Math.max(rmax, r);
  const lo = xlo.map(v => v - rmax), hi = xhi.map(v => v + rmax);
  const mid = lo.map((v, k) => (v + hi[k]) / 2);
  let radius = 0;
  for (let i = 0; i < X.length / 3; i++) radius = Math.max(radius, Math.hypot(X[3 * i] - mid[0], X[3 * i + 1] - mid[1], X[3 * i + 2] - mid[2]) + rad[i]);
  const q = { off: mid, scale: Math.max(...hi.map((v, k) => v - lo[k])) / 2 / 32000 * 1.15 };
  const looks = spec.looks || ['surface', 'cartoon', 'balls'], blob = new Blob(), out = {}, info = { atoms: nAtoms, residues: res.length };
  const rgb = res.map(r => r.rgb), anchors = Float64Array.from(res.flatMap(r => r.pos));
  const toFrame = (V, N) => { for (let i = 0; i < V.length; i += 3) { const p = toModel(fr, [V[i], V[i + 1], V[i + 2]]), n = turn(fr, [N[i], N[i + 1], N[i + 2]]); V[i] = p[0]; V[i + 1] = p[1]; V[i + 2] = p[2]; N[i] = n[0]; N[i + 1] = n[1]; N[i + 2] = n[2]; } };
  if (looks.includes('surface')) {
    const ext = [0, 1, 2].map(k => xhi[k] - xlo[k] + 13);
    const h = Math.max(spec.step || STEP, Math.cbrt(ext[0] * ext[1] * ext[2] / MAX_VOXELS)), B = spec.sharpness || SHARP;
    const k = (nAtoms / ATOMS_REF) ** 0.75;
    const targets = spec.lods || [Math.min(LOD0_CAP, Math.floor(LODS[0] * k)), Math.floor(LODS[1] * k), Math.max(800, Math.floor(LODS[2] * k))];
    const soft = spec.soft || [0, 0, 0], made = new Map();
    out.surface = [];
    for (let li = 0; li < targets.length; li++) {
      const sf = +(soft[li] || 0);
      if (!made.has(sf)) {
        const hs = sf ? Math.max(h, 0.8 + 0.6 * sf) : h;
        made.set(sf, await mcSurface(M, s, row => rowRad[row] + 0.5 * sf, B / (1 + sf), hs, rowRes));
      }
      const S = made.get(sf), { used, F } = simplify(MS, S.V, S.F, targets[li]);
      const V = new Float64Array(3 * used.length), N = new Float32Array(3 * used.length), vr = new Int32Array(used.length);
      used.forEach((u, i) => { for (let c = 0; c < 3; c++) { V[3 * i + c] = S.V[3 * u + c]; N[3 * i + c] = S.N[3 * u + c]; } vr[i] = S.vres[u]; });
      const ao = surfaceAO(sampler(S.dens, S.iso), V, N, [...used.keys()]);
      info.lost = (info.lost || 0) + fillRes(vr, V);
      toFrame(V, N);
      out.surface.push(geometry(blob, V, N, rgb, ao, vr, F, q));
      if (li === 0) info.surface = `${S.F.length / 3} triangles at ${h.toFixed(2)} A`;
    }
  }
  if (looks.includes('cartoon') && res.some(r => r.kind < 2)) {
    out.cartoon = [];
    const near = within(anchors, 10);
    for (const [sub, ring] of res.length <= 500 ? CARTOON : CARTOON_BIG) {
      const C = await cartoon(M, s, sub, ring, rowRes);
      info.lost = (info.lost || 0) + fillRes(C.vres, C.V);
      toFrame(C.V, C.N);
      const ao = new Float64Array(C.vres.length);
      for (let i = 0; i < ao.length; i++) ao[i] = Math.min(1, Math.max(0.45, 1.2 - near(C.V[3 * i] + C.N[3 * i] * 2.5, C.V[3 * i + 1] + C.N[3 * i + 1] * 2.5, C.V[3 * i + 2] + C.N[3 * i + 2] * 2.5) / 40));
      out.cartoon.push(geometry(blob, C.V, C.N, rgb, ao, C.vres, C.F, q));
    }
  }
  if (looks.includes('balls')) out.balls = true;
  // the residue table
  const chains = [...new Set(res.map(r => r.chain))], nr = res.length, near10 = within(anchors, 10);
  const rcol = new Uint8Array(4 * nr);
  res.forEach((r, i) => { r.rgb.forEach((v, k) => { rcol[4 * i + k] = v; }); rcol[4 * i + 3] = Math.round(Math.min(1, Math.max(0.4, 1.15 - near10(...r.pos) / 40)) * 255); });
  const pos32 = Float32Array.from(anchors);
  const table = { n: nr, chain: blob.put(Uint8Array.from(res.map(r => chains.indexOf(r.chain)))), num: blob.put(Int32Array.from(res.map(r => r.num))),
    one: blob.put(Uint8Array.from(res.map(r => r.one.charCodeAt(0)))), kind: blob.put(Uint8Array.from(res.map(r => r.kind))),
    ss: blob.put(Uint8Array.from(res.map(r => r.ss))), dom: blob.put(Uint8Array.from(res.map(r => r.dom))), pos: blob.put(pos32), col: blob.put(rcol) };
  const head = { v: VERSION, name: spec.name, title: spec.title || spec.name, credit: spec.credit || '', chains, domains: doms,
    radius: Math.round(radius * 1000) / 1000, size: r4(hi.map((v, k) => v - lo[k])), centre: r4(mid), frame: { rot: r4(fr.R.flat()), origin: r4(fr.c) },
    q: { off: r4(q.off), scale: q.scale }, res: table, looks: out, made: `tools/mol/molstar.mjs, Mol* ${MOLSTAR.version}` };
  // the coarse balls: the engine's own fit (molFit, tools/engine/e2_scene.js), on the anchors as the file keeps them
  const want = spec.coarse ?? true;
  if (want !== false) {
    const molFit = new Function(parts('e2_scene').get('molCoarse') + '\nreturn molFit;')();
    const P = new Float64Array(3 * nr);
    for (let i = 0; i < nr; i++) for (let a = 0; a < 3; a++) P[3 * i + a] = pos32[3 * i + a] - head.centre[a];
    head.coarse = molFit(P, nr, typeof want === 'number' ? want : Math.max(6, Math.min(25, Math.floor(nr / 25))));
  }
  let js = Buffer.from(JSON.stringify(sorted(head)), 'utf8');
  js = Buffer.concat([js, Buffer.alloc((4 - (js.length % 4)) % 4, 0x20)]);
  const pre = Buffer.alloc(12);
  pre.writeUInt32LE(MAGIC, 0); pre.writeUInt32LE(VERSION, 4); pre.writeUInt32LE(js.length, 8);
  info.seconds = ((Date.now() - t0) / 1000).toFixed(1);
  return { data: Buffer.concat([pre, js, blob.bytes()]), head, info };
}

// ------------------------------------------------------------------------------------------------------------ main --
// the header's made key of a .mol file (build.py's have none)
function madeBy(file) {
  try {
    const fd = fs.openSync(file, 'r'), pre = Buffer.alloc(12);
    fs.readSync(fd, pre, 0, 12, 0);
    const js = Buffer.alloc(pre.readUInt32LE(8));
    fs.readSync(fd, js, 0, js.length, 12);
    fs.closeSync(fd);
    return pre.readUInt32LE(0) === MAGIC ? JSON.parse(js.toString('utf8')).made : undefined;
  } catch { return undefined; }
}
const fp = b => crypto.createHash('sha256').update(b).digest('hex').slice(0, 16);

async function main() {
  const A = process.argv.slice(2);
  if (A.includes('--setup')) { molstar(); console.log(`Mol* ${MOLSTAR.version} ready in ${DIR}`); return; }
  if (A.includes('--relock')) return relock(A[A.indexOf('--relock') + 1] || fail('usage: --relock <empty folder outside the repository>'));
  const oi = A.indexOf('--only'), only = oi >= 0 ? A[oi + 1].split(',') : null;
  const args = A.filter((a, i) => !a.startsWith('--') && !(oi >= 0 && i === oi + 1));
  if (args.length < 2) fail('usage: node tools/mol/molstar.mjs <models.json> <out folder> [--only name,name] | --setup');
  const [mj, outdir] = args;
  if (!A.includes('--into-package')) {
    // never a story's own models (build.py's) unless asked: no packages/<key>/models folder, the one beside models.json
    // or one holding a model build.py made, the paths compared as the disk has them (links followed)
    const real = p => { const r = path.resolve(p); return fs.existsSync(r) ? fs.realpathSync(r) : path.join(real(path.dirname(r)), path.basename(r)); };
    const out = real(outdir), pk = real(path.join(HERE, '..', '..', 'packages'));
    const shipped = out === real(path.join(path.dirname(mj), '..', 'models')) || (path.dirname(path.dirname(out)) === pk && path.basename(out) === 'models');
    const theirs = fs.existsSync(out) && fs.readdirSync(out).find(n => n.endsWith('.mol') && !String(madeBy(path.join(out, n))).startsWith('tools/mol/molstar.mjs'));
    if (shipped || theirs) fail(`${outdir} ` + (shipped ? "is a story's own models folder" : `holds ${theirs}, a model build.py made`) + ': bake into another folder, or give --into-package (tools/mol/README.md)');
  }
  let specs = JSON.parse(fs.readFileSync(mj, 'utf8'));
  specs = Array.isArray(specs) ? specs : specs.models;
  const M = molstar();
  const { MeshoptSimplifier: MS } = await import('../studio/vendor/meshopt_simplifier.js');
  await MS.ready;
  const ip = path.join(outdir, 'index.json');
  const old = fs.existsSync(ip) ? Object.fromEntries(JSON.parse(fs.readFileSync(ip, 'utf8')).models.map(m => [m.name, m])) : {};
  const base = path.dirname(path.resolve(mj)), tool = fs.readFileSync(fileURLToPath(import.meta.url)), entries = [];
  fs.mkdirSync(outdir, { recursive: true });
  for (const spec of specs) {
    if (only && !only.includes(spec.name)) { if (old[spec.name]) entries.push(old[spec.name]); continue; }
    const file = source(spec, base), { data, head, info } = await buildModel(M, MS, spec, file);
    fs.writeFileSync(path.join(outdir, spec.name + '.mol'), data);
    const L = head.looks, looks = Object.fromEntries(Object.entries(L).map(([k, v]) => [k, Array.isArray(v) ? v.map(g => g.t) : true]));
    entries.push({ name: spec.name, title: head.title, credit: head.credit, file: spec.name + '.mol', fp: fp(data), bytes: data.length,
      radius: head.radius, size: head.size, residues: head.res.n, chains: head.chains, looks,
      src: fp(Buffer.concat([Buffer.from(JSON.stringify(sorted(spec))), fs.readFileSync(file), tool, Buffer.from(MOLSTAR.version)])) });
    console.log(`${spec.name}: ${info.residues} residues, ${info.atoms} atoms; ` + Object.entries(looks).map(([k, v]) => `${k} ${Array.isArray(v) ? v.join('/') : ''}`).join('; ') +
      `; ${(data.length / 1024).toFixed(0)} KB in ${info.seconds} s` + (info.surface ? ` (${info.surface})` : '') +
      (info.lost ? `; ${info.lost} vertices of no residue given their neighbour's` : ''));
  }
  const names = specs.map(s => s.name);
  entries.sort((a, b) => names.indexOf(a.name) - names.indexOf(b.name));
  fs.writeFileSync(ip, JSON.stringify({ v: VERSION, models: entries }, null, 1) + '\n');
  console.log(`wrote ${ip}`);
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main().catch(e => { console.error(e && (e.stack || e)); process.exit(1); });
