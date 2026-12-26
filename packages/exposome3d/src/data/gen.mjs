// Makes data/subs.bin, web.bin, genes.bin and data/more/*.bin, and the numbers in src/sets/data.js, from what the first exposome story holds of the
// authors' deposit (packages/exposome: EXPO_DATA and data/*.bin; Lombardo, Hütter, Unterlass, Menche, Nat Commun 17, 5754 (2026); Zenodo 18793297,
// CC BY 4.0), the molecules folded by mols.py and packed by mols_pack.py, and where each gene lies (UCSC ncbiRefSeqCurated, hg38). Derived numbers only.
//   EXPO_SRC=<folder with mols.npz's arrays as json+bin, refGene.txt.gz> node packages/exposome3d/src/data/gen.mjs [subs] [web] [genes] [more] [facts]
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { story } from '../../../../tools/forms/models.mjs';
const { write } = story(import.meta.url, { env: 'EXPO', was: 'FUTURE' });
const here = path.dirname(fileURLToPath(import.meta.url)), pk = path.join(here, '..', '..', '..'), require = createRequire(import.meta.url), SRC = process.env.EXPO_SRC || '';
const X = require(path.join(pk, 'exposome/src/sets/xdata.js'));
for (const n of ['targets', 'ppi', 'diseases']) { const b = fs.readFileSync(path.join(pk, 'exposome/data', n + '.bin')); X.take(n, b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); }
X.take('names', fs.readFileSync(path.join(pk, 'exposome/data/names.json'), 'utf8'));
const want = process.argv.slice(2), on = k => !want.length || want.includes(k), text = a => new Uint8Array(Buffer.from(a.join('\n'), 'utf8')), TAU = 2 * Math.PI;
const rnd = s => () => { s = Math.imul(s, 48271) % 2147483647; if (s <= 0) s += 2147483647; return s / 2147483647; };
const { N, NN } = X;

// ------------------------------------------------------------ substances --
// where each stands: in the authors' network (three numbers), and on the chemist's shelves (family, its place in the family's order: small molecules above, large below)
const molN = (() => { const f = path.join(SRC, 'mols.json'); const o = new Uint16Array(N); if (SRC && fs.existsSync(f)) { const m = JSON.parse(fs.readFileSync(f, 'utf8')); m.sub.forEach((s, k) => { o[s] = m.n[k]; }); } return o; })();
if (on('subs')) {
  const net = new Int16Array(3 * NN); for (let i = 0; i < 3 * NN; i++) net[i] = Math.round(32767 * X.pos[i]);
  const comm = new Uint8Array(N).fill(255), mid = new Uint16Array(N).fill(65535), fine = new Uint16Array(N).fill(65535), pat = new Uint8Array(N), haz = new Uint8Array(N), fam = new Uint8Array(N);
  for (let i = 0; i < N; i++) { const c = X.commOf(i, 0); if (c >= 0) { comm[i] = c; mid[i] = X.commOf(i, 1); fine[i] = X.commOf(i, 2); } pat[i] = X.pattern(i) & 255; const h = X.hazard(i); haz[i] = h < 0 ? 255 : Math.round(100 * h); fam[i] = X.prim[i]; }
  // the threads: the strongest first; a page may draw 20,000, a headset fewer
  const M = X.links.length / 2, ix = Array.from({ length: M }, (_, k) => k).sort((a, b) => X.lw[b] - X.lw[a] || a - b), links = new Uint16Array(2 * M), lw = new Uint8Array(M); ix.forEach((k, j) => { links[2 * j] = X.links[2 * k]; links[2 * j + 1] = X.links[2 * k + 1]; lw[j] = Math.round(255 * X.lw[k]); });
  write('subs', { arrays: { label: text(X.label), net, fam, cls: Uint16Array.from(X.cls), comm, mid, fine, pat, haz, ngenes: Uint16Array.from(X.ngenes), nppi: Uint16Array.from(X.nppi), maxdeg: Uint16Array.from(X.maxdeg), deg: Uint16Array.from(X.deg), near: Uint16Array.from(X.near), close: Uint16Array.from(X.close), atoms: molN, links, lw }, meta: { N, NN } });
}

// ------------------------------------------------------------ genes: where each lies --
const CHR = [...Array.from({ length: 22 }, (_, i) => 'chr' + (i + 1)), 'chrX', 'chrY'];
if (on('genes')) {
  const at = new Map(); for (const l of zlib.gunzipSync(fs.readFileSync(path.join(SRC, 'refGene.txt.gz'))).toString().split('\n')) { const c = l.split('\t'), k = CHR.indexOf(c[2]); if (k < 0) continue; const a = +c[4], b = +c[5], s = c[12], o = at.get(s); if (o && o[0] === k) { o[1] = Math.min(o[1], a); o[2] = Math.max(o[2], b); } else if (!o) at.set(s, [k, a, b]); }
  const G = X.gene.N, chr = new Uint8Array(G).fill(255), pos = new Uint32Array(G); let n = 0; for (let g = 0; g < G; g++) { const o = at.get(X.gene.sym(g)); if (!o) continue; chr[g] = o[0]; pos[g] = (o[1] + o[2]) >> 1; n++; }
  // GRCh38: each chromosome's length and the middle of its centromere (UCSC chromInfo and cytoBand)
  const LEN = [248956422, 242193529, 198295559, 190214555, 181538259, 170805979, 159345973, 145138636, 138394717, 133797422, 135086622, 133275309, 114364328, 107043718, 101991189, 90338345, 83257441, 80373285, 58617616, 64444167, 46709983, 50818468, 156040895, 57227415];
  const CEN = [123400000, 93900000, 90900000, 50000000, 48800000, 59800000, 60100000, 45200000, 43000000, 39800000, 53400000, 35500000, 17700000, 17200000, 19000000, 36800000, 25100000, 18500000, 26200000, 28100000, 12000000, 15000000, 61000000, 10400000];
  console.log('genes placed', n, 'of', G);
  // which substance touches which gene (all pairs: explore and the threads of one substance), the genes by the order of the deposit's own table
  const off = new Uint32Array(N + 1); let m = 0; for (let i = 0; i < N; i++) { off[i] = m; m += X.targets(i).length; } off[N] = m; const gene = new Uint16Array(m); for (let i = 0; i < N; i++) gene.set(X.targets(i), off[i]);
  const g2p = new Uint16Array(G); for (let g = 0; g < G; g++) { const p = X.gene.ppi(g); g2p[g] = p < 0 ? 65535 : p; }
  write('genes', { arrays: { sym: text(Array.from({ length: G }, (_, g) => X.gene.sym(g))), chr, pos, nsub: Uint16Array.from({ length: G }, (_, g) => X.gene.nsub(g)), g2p, off, gene }, meta: { G, chr: CHR.map(c => c.slice(3)), len: LEN, cen: CEN, placed: n } });
}

// ------------------------------------------------------------ the web of proteins --
// An orb web: the proteins hang on its spiral in the order of how many partners they have, the best connected in the middle (rank 0), those with one at the rim. Which way round the
// middle a protein hangs is ours: near its partners. The web itself (spokes, the spiral's sag between them) is drawn, not data; the links are.
export const WEB = { spokes: 44, turns: 30, r0: .085, r1: 1.0, drop: [.0014, .0088] };
const PICK = ['crocin', 'potassium nitrate', 'Gabapentin', '2,3-pentanedione'];   // (the four chosen by eye from the lists it prints)
if (on('web')) {
  const P = X.ppi.N, L = X.ppi.links, deg = X.ppi.deg, nb = Array.from({ length: P }, () => []);
  for (let k = 0; k < L.length; k += 2) { nb[L[k]].push(L[k + 1]); nb[L[k + 1]].push(L[k]); }
  // (more contacts than the ones drawn are known here: each protein's targets in common count too, through the substances' own lists)
  // turns of the spiral: turn k from r0 to r1. A drop takes as much of the thread as it is wide (the better connected, the larger: WEB.drop), so the few large ones have the middle's short turns
  const rad = k => WEB.r0 + (WEB.r1 - WEB.r0) * Math.pow(k / (WEB.turns - 1), .93), wide = Array.from(deg, d => WEB.drop[0] + WEB.drop[1] * Math.sqrt(d / deg[0])), all = wide.reduce((a, b) => a + b), long = Array.from({ length: WEB.turns }, (_, k) => rad(k)), LL = long.reduce((a, b) => a + b), first = [0]; { let s = 0, u = 0, i = 0; for (let k = 0; k < WEB.turns; k++) { s += long[k]; while (i < P && (u + wide[i] / 2) / all < s / LL) u += wide[i++]; first.push(k === WEB.turns - 1 ? P : i); } }
  const turn = new Uint8Array(P), th = new Float32Array(P), R = rnd(11); for (let k = 0; k < WEB.turns; k++) for (let i = first[k]; i < first[k + 1]; i++) { turn[i] = k; th[i] = TAU * R(); }
  // a disease's proteins hang near each other as partners do (every disease the same small pull: 6,177 of them)
  const dis = []; for (let d = 0; d < X.dis.N; d++) { const g = Array.from(X.dis.genes(d)); if (g.length >= 3 && g.length <= 120) dis.push(g); }
  const slot = () => { for (let k = 0; k < WEB.turns; k++) { const a = first[k], n = first[k + 1] - a, ix = Array.from({ length: n }, (_, j) => a + j).sort((p, q) => th[p] - th[q]), at = []; let u = 0; for (const p of ix) { at.push(u + wide[p] / 2); u += wide[p]; } let cx = 0, cy = 0; ix.forEach((p, j) => { const e = th[p] - TAU * at[j] / u; cx += Math.cos(e); cy += Math.sin(e); }); const o = Math.atan2(cy, cx); ix.forEach((p, j) => { th[p] = ((o + TAU * at[j] / u) % TAU + TAU) % TAU; }); } };
  slot();
  const XX = new Float64Array(P), YY = new Float64Array(P);
  for (let it = 0; it < 60; it++) {
    XX.fill(0); YY.fill(0);
    for (let i = 0; i < P; i++) for (const j of nb[i]) { const w = 1 / Math.sqrt(nb[j].length * nb[i].length); XX[i] += w * Math.cos(th[j]); YY[i] += w * Math.sin(th[j]); }
    for (const g of dis) { let a = 0, b = 0; for (const p of g) { a += Math.cos(th[p]); b += Math.sin(th[p]); } const w = .5 / (g.length * Math.sqrt(g.length)); for (const p of g) { XX[p] += w * a; YY[p] += w * b; } }
    for (let i = 0; i < P; i++) if (XX[i] || YY[i]) th[i] = Math.atan2(.35 * Math.sin(th[i]) + YY[i] / (Math.hypot(XX[i], YY[i]) || 1), .35 * Math.cos(th[i]) + XX[i] / (Math.hypot(XX[i], YY[i]) || 1));
    slot();
  }
  // how well: how far apart round the middle two partners hang, on average (chance: a quarter turn)
  let q = 0; for (let k = 0; k < L.length; k += 2) { let d = Math.abs(th[L[k]] - th[L[k + 1]]); if (d > Math.PI) d = TAU - d; q += d; } console.log('partners hang', (q / (L.length / 2) / TAU * 360).toFixed(1), 'degrees apart (chance: 90)');
  const as = X.dis.find(X.ex.ozoneAsthma.disease), aG = Array.from(X.dis.genes(as)); { let a = 0, b = 0; for (const p of aG) { a += Math.cos(th[p]); b += Math.sin(th[p]); } console.log('asthma', aG.length, 'gathered', (Math.hypot(a, b) / aG.length).toFixed(2), 'middle', (Math.atan2(b, a) * 57.3).toFixed(0)); }
  // steps through the drawn links from two proteins: one at the rim, one in the middle (what trembles when a hand touches them)
  const walk = from => { const d = new Uint8Array(P).fill(255); let q = [from]; d[from] = 0; while (q.length) { const n = []; for (const i of q) for (const j of nb[i]) if (d[j] === 255) { d[j] = d[i] + 1; n.push(j); } q = n; } return d; };
  const hub = 0, lone = (() => { for (let i = Math.round(.93 * P); i < P; i++) if (nb[i].length === 1 && nb[nb[i][0]].length < 6) return i; return P - 1; })(), wh = walk(hub), wl = walk(lone);
  const cnt = w => [1, 2, 3, 4].map(k => w.filter(x => x === k).length); console.log('hub', X.ppi.sym(hub), deg[hub], cnt(wh), 'loner', X.ppi.sym(lone), deg[lone], cnt(wl));
  const ang = new Uint16Array(P); for (let i = 0; i < P; i++) ang[i] = Math.round(65535 * (((th[i] / TAU) % 1 + 1) % 1));
  // the four patterns' examples: their targets among the proteins
  // (of the substances of each pattern, by the authors' own sorting, those that show it best on this web: enough targets to see and not too many, in the middle or at the rim, together or apart)
  const seen = i => { const t = Array.from(X.targetsPPI(i) || []), n = t.length; if (!n) return null; let a = 0, b = 0, r = 0; for (const p of t) { a += Math.cos(th[p]); b += Math.sin(th[p]); r += turn[p] / (WEB.turns - 1); } return { t, n, near: Math.hypot(a, b) / n, r: r / n }; };
  const want = [[18, 60, q => q.near - 1.4 * q.r], [8, 40, q => -q.near - 2.5 * q.r], [7, 30, q => 1.4 * q.near + q.r], [12, 40, q => -1.4 * q.near + .8 * q.r]], pats = want.map(([lo, hi, f], k) => { const all = []; for (let i = 0; i < N; i++) if (X.pattern(i) === k) { const q = seen(i); if (q && q.n >= lo && q.n <= hi) all.push({ sub: i, s: f(q), ...q }); } all.sort((a, b) => b.s - a.s); console.log('pattern', k, all.slice(0, 14).map(q => `${X.label[q.sub]} (${q.n}, ${q.near.toFixed(2)}, ${q.r.toFixed(2)})`).join('; ')); const pick = PICK[k] && all.find(q => X.label[q.sub] === PICK[k]); return pick || all[0]; }); console.log(pats.map(p => X.label[p.sub] + ' ' + p.t.length));
  // the hazard: every substance with a score, where its targets hang on average (as the web's radius) and how harmful
  const hz = []; for (let i = 0; i < N; i++) { const h = X.hazard(i); if (h < 0) continue; const t = X.targetsPPI(i); if (!t || !t.length) continue; hz.push([i, h, X.pattern(i)]); }
  // how harmful the substances are whose best connected target hangs in each turn of the spiral: the mean of their hazard scores, over two turns to each side (0 to 255: from the least to the most)
  const hs = Array.from({ length: WEB.turns }, () => [0, 0]); for (const [i, h] of hz) { const k = turn[Math.min(...X.targetsPPI(i))]; hs[k][0] += h; hs[k][1]++; }
  const hr = hs.map((_, k) => { let a = 0, b = 0; for (let j = Math.max(0, k - 3); j <= Math.min(WEB.turns - 1, k + 3); j++) { const w = 1 / (1 + Math.abs(j - k)); a += w * hs[j][0]; b += w * hs[j][1]; } return b ? a / b : 0; }), h0 = Math.min(...hr), h1 = Math.max(...hr), harm = Uint8Array.from(hr.map(v => 255 * (v - h0) / (h1 - h0)));
  console.log('hazard', hz.length, 'by turn', hs.map(v => v[1]).join(' '), '|', hr.map(v => v.toFixed(3)).join(' '));
  // from ozone's targets to asthma's proteins, the fewest steps through the map; of ways with equally few, the one that is shortest on this web. Drawn: for each of asthma's proteins the four that end at it and are the shortest there
  const ways = (A, Z) => { const d = new Uint8Array(P).fill(255), c = new Float64Array(P).fill(1e9), up = new Int32Array(P).fill(-1), gap = (i, j) => { const a = rad(turn[i]), b = rad(turn[j]); return Math.hypot(a * Math.cos(th[i]) - b * Math.cos(th[j]), a * Math.sin(th[i]) - b * Math.sin(th[j])); };
    let q = A.slice(); for (const i of q) { d[i] = 0; c[i] = 0; } while (q.length) { const n = new Set(); for (const i of q) for (const j of nb[i]) if (d[j] === 255 || d[j] === d[i] + 1) { d[j] = d[i] + 1; n.add(j); const l = c[i] + gap(i, j); if (l < c[j]) { c[j] = l; up[j] = i; } } q = [...n]; }
    const by = new Map(); for (const z of Z) if (d[z] > 0 && d[z] < 255) { const p = [z]; while (up[p[p.length - 1]] >= 0) p.push(up[p[p.length - 1]]); const e = p[p.length - 1]; if (!by.has(e)) by.set(e, []); by.get(e).push(p.reverse()); }
    const o = [...by.values()].flatMap(l => l.sort((p, r) => c[p[p.length - 1]] - c[r[r.length - 1]]).filter(p => c[p[p.length - 1]] > .03 && c[p[p.length - 1]] < .42).slice(0, 5)); const all = Z.filter(z => d[z] < 255); console.log('ways', o.length, 'steps of all', (all.reduce((x, z) => x + d[z], 0) / all.length).toFixed(3), 'drawn', [1, 2, 3, 4].map(k => o.filter(p => p.length === k + 1).length).join(' '), 'longest', Math.max(...o.map(p => c[p[p.length - 1]])).toFixed(2)); return o; };
  const oz = X.targetsPPI(X.ex.ozone);
  const flat = a => { const o = [], v = []; for (const p of a) { o.push(p.length); v.push(...p); } return [Uint8Array.from(o), Uint16Array.from(v)]; }, [pn, pv] = flat(ways(aG, Array.from(oz)));
  const patAll = [], patOff = [0]; for (const p of pats) { patAll.push(...p.t); patOff.push(patAll.length); }
  write('web', { arrays: { sym: text(Array.from({ length: P }, (_, p) => X.ppi.sym(p))), deg: Uint16Array.from(deg), turn, ang, links: Uint16Array.from(L), stepHub: wh, stepLone: wl, pat: Uint16Array.from(patAll), asthma: Uint16Array.from(aG), ozone: Uint16Array.from(oz), pathN: pn, path: pv, harm }, meta: { P, web: WEB, first, hub, lone, patOff, patSub: pats.map(p => p.sub) } });
}

// ------------------------------------------------------------ explore mode's own: diseases, full names --
if (on('more')) {
  fs.mkdirSync(path.join(here, '..', '..', 'data', 'more'), { recursive: true });
  const b = fs.readFileSync(path.join(pk, 'exposome/data/diseases.bin')); const D = X.dis.N, F = X.take && null;
  const goff = new Uint32Array(D + 1), gs = []; const near = new Uint16Array(D); for (let d = 0; d < D; d++) { goff[d] = gs.length; gs.push(...X.dis.genes(d)); near[d] = Math.min(65535, X.dis.near(d)); } goff[D] = gs.length;
  const cs = [], cd = [], cz = [], cc = []; for (let i = 0; i < N; i++) for (const e of X.dis.closeOf(i) || []) { cs.push(i); cd.push(e.d); cz.push(Math.round(100 * e.z)); cc.push(Math.min(65535, e.cit)); }
  write('more/dis', { arrays: { name: text(Array.from({ length: D }, (_, d) => X.dis.name(d))), off: goff, gene: Uint16Array.from(gs), near, cs: Uint16Array.from(cs), cd: Uint16Array.from(cd), cz: Int16Array.from(cz), cc: Uint16Array.from(cc) }, meta: { D } });
  const full = []; for (let i = 0; i < N; i++) full.push(X.full(i) === X.label[i] ? '' : X.full(i)); write('more/names', { arrays: { full: text(full), id: text(Array.from({ length: N }, (_, i) => X.id(i))) }, meta: {} });
}

// ------------------------------------------------------------ the numbers the story quotes, and the small tables --
if (on('facts')) {
  const M = X.meta, ex = X.ex, one = (q, l) => { const i = X.label.indexOf(l || q); if (i < 0) throw new Error('no substance ' + q); return i; };
  const ids = { bap: ex.bap, caffeine: one('Caffeine'), limonene: one('Limonene'), pill: one('Acetaminophen'), des: one('Diethylstilbestrol'), zea: one('Zearalenone'), ozone: ex.ozone, endrin: ex.endrin, heparin: one('Heparin'), ee: one('Ethinyl Estradiol'), dye: one('Ioxaglic Acid'), clobazam: one('Clobazam'), smoke: X.label.findIndex(l => /^Smoke$/.test(l)), pm: one('Particulate Matter') };
  const T = i => new Set(X.targets(i)), A = T(ids.des), B = T(ids.zea), shared = [...A].filter(g => B.has(g));
  // is the pair tied in the authors' own network?
  let tied = false; for (let k = 0; k < X.links.length; k += 2) if ((X.links[k] === ids.des && X.links[k + 1] === ids.zea) || (X.links[k] === ids.zea && X.links[k + 1] === ids.des)) tied = true;
  console.log('des', A.size, 'zea', B.size, 'shared', shared.length, 'chance', (A.size * B.size / X.gene.N).toFixed(2), 'tied among the strongest', tied, 'esr1 both', shared.includes(X.gene.find('ESR1')));
  const clot = ex.clot, touch = (i, s) => X.targets(i).includes(X.gene.find(s)); console.log('clot', clot.members.map(i => X.label[i]).join('; ')); console.log('serpinc1', clot.members.filter(i => touch(i, 'SERPINC1')).map(i => X.label[i]).join('; '));
  const it = ex.endrinItaly, IT = X.countries.find(c => c.name === 'Italy'), pc = X.meta.pattern, share = k => Math.round(100 * pc.count[k] / pc.of), few = X.ngenes.filter ? Array.from(X.ngenes).filter(n => n <= 3).length : 0;
  const facts = {
    N, NN, G: M.nGenes, touches: M.nPairs, bap: M.bapGenes, median: M.medianGenes, few: Math.round(100 * few / N), top: M.topGenes.slice(0, 3), des: A.size, zea: B.size, shared: shared.length, chance: Math.round(A.size * B.size / X.gene.N),
    pairsAll: M.nPairsAll, edges: M.nEdges, big: M.levels.big, bigShare: Math.round(100 * M.levels.bigShare), like: .04, clot: clot.members.length, f2: clot.genes[0][1], serpin: clot.serpinc1.length,
    P: M.ppi.proteins, contacts: M.ppi.links, patterns: [0, 1, 2, 3].map(share), hazard: M.hazard.n, hazardShare: Math.round(100 * M.hazard.n / M.hazard.of), harm: M.pattern.hazard, r: M.hazard.r,
    diseases: M.dis.n, tested: M.dis.tested, near: M.dis.near, cit: ex.ozoneAsthma.cit, z: ex.ozoneAsthma.z, steps: ex.ozoneAsthma.steps, mean: ex.ozoneAsthma.mean, asthma: ex.ozoneAsthma.diseaseGenes, ozoneT: X.targetsPPI(ex.ozone).length,
    countries: M.countries.n, airSig: M.countries.airSig, airOf: M.countries.airOf, waterSig: M.countries.waterSig, waterOf: M.countries.waterOf, italy: new Set([...IT.air, ...IT.water]).size, crcWorld: it.gbd['Colon and rectum cancer'][0], crcWest: it.gbd['Colon and rectum cancer'][1],
    hubName: X.ppi.sym(0), hubDeg: X.ppi.deg[0], mol: molN.filter(n => n > 0).length, chem: 'structures', from: 2007, to: 2020,
  };
  console.log(facts);
  const fams = M.classes.names.map((n, k) => ({ name: n, n: M.classes.count[k], prim: Array.from(X.prim).filter(p => p === k).length, col: M.classes.col[k] }));
  const groups = Array.from({ length: 20 }, (_, k) => ({ id: X.comm.id[k], n: X.comm.size[k], col: X.comm.col[k], label: X.comm.label[k], terms: (X.comm.terms[k] || []).slice(0, 4) }));
  const countries = X.countries.map(c => ({ name: c.name, lat: c.lat, lon: c.lon, air: c.air, water: c.water, risk: c.risk, pa: c.pa, pw: c.pw }));
  const o = { facts, ids, fams, groups, clot: { members: clot.members, four: [ids.heparin, ids.ee, ids.dye, ids.clobazam] }, countries, endrin: { close: ex.endrinClose.slice(0, 8), gbd: it.gbd }, shared: shared.map(g => X.gene.sym(g)), sharedIx: shared };
  fs.writeFileSync(path.join(here, '..', 'sets', 'facts.js'), '// Written by src/data/gen.mjs from the authors\' deposit (Lombardo, Hütter, Unterlass, Menche, Nat Commun 2026; Zenodo 18793297, CC BY 4.0): never edit by hand.\n// The numbers the story quotes, the substances it names (by their number in the deposit\'s order), the chemical families, the largest groups, the countries.\nconst EXPO_FACTS = ' + JSON.stringify(o).replace(/"([a-z][a-zA-Z0-9]*)":/g, '$1:') + ';\nif (typeof module !== \'undefined\') module.exports = EXPO_FACTS;\n');
}

// ------------------------------------------------------------ the molecules --
// each substance's heavy atoms (mols.py): xyz of 127 of its own radius r (Å), its elements (atomic numbers), its bonds (two atoms, by their place in the molecule)
if (on('mols')) {
  const m = JSON.parse(fs.readFileSync(path.join(SRC, 'mols.json'), 'utf8')), nb = JSON.parse(fs.readFileSync(path.join(SRC, 'mols-nb.json'), 'utf8')), raw = (f, T) => { const b = fs.readFileSync(path.join(SRC, f)); return new T(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); };
  // (the three numbers apart, so that they pack better)
  const q = raw('mols-xyz.s8', Int8Array), z = raw('mols-z.u8', Uint8Array), n = z.length, x = new Int8Array(3 * n); for (let i = 0; i < n; i++) for (let c = 0; c < 3; c++) x[c * n + i] = q[3 * i + c];
  // (25 molecules have more than 255 atoms: counts and bonds in two bytes; one count cut short would shift every molecule after it, so the lengths of all bonds are looked at before anything is written)
  const bo = raw('mols-b.u16', Uint16Array), len = []; { let o = 0, e = 0; for (let k = 0; k < m.n.length; k++) { for (let b = 0; b < nb[k]; b++, e++) { const p = bo[2 * e], r = bo[2 * e + 1]; if (p >= m.n[k] || r >= m.n[k]) throw new Error('a bond out of its molecule: ' + k); len.push(Math.hypot(...[0, 1, 2].map(c => q[3 * (o + p) + c] - q[3 * (o + r) + c])) / 127 * m.r[k]); } o += m.n[k]; }
    len.sort((a, b) => a - b); const at = f => len[Math.floor(f * (len.length - 1))]; console.log('bonds', len.length, 'Å:', [.01, .5, .99, 1].map(f => at(f).toFixed(2)).join(' ')); if (o !== n || 2 * e !== bo.length || at(.5) < 1.3 || at(.5) > 1.6 || at(.99) > 2.6) throw new Error('the molecules are out of step with their atoms'); }
  write('mols', { arrays: { sub: Uint16Array.from(m.sub), n: Uint16Array.from(m.n), r: Float32Array.from(m.r), x, z, nb: Uint16Array.from(nb), b: bo }, meta: { M: m.sub.length, atoms: n } });
}
