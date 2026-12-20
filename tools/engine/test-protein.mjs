// The protein parts' test (S2, 9 December 2026; tools/engine/SPEC.md, "Proteins (S2)"): e1_head.js's PROTK (@prot-data),
// e2_scene.js's protPrep and protSet (@prot, on MOLS, molCoarse, BALLD and MOLC) and e4_explore.js's Protein tab parts
// (@prot-pane), in Node, the parts' text as the builds and engine.js paste it (parts.mjs), three.js and the kit as the
// stories have them, the structure files Back into the cell built (packages/ppicell/models/):
// - the groups and tools/engine/protk.mjs (the same text in Node);
// - the proteins: PROTK.parse reads the template's lines and refuses, naming the line, a line of the wrong form, a key that
//   is no key or an anchor's, a key twice, a share that is no number above 0, a symbol that is no symbol;
// - the packing: PROTK.packer packs ppicell's own cube (packages/ppicell/src/sets/crowd.js, CROWD) again to the last bit
//   (its molecules' kinds, middles, turns and phases); the same options give the same crowd, packed at once or a slice at a
//   time; every molecule inside the cube, no two overlapping (their balls no nearer than tol times their radii), the room
//   kept free in the middle; the shares and want kept;
// - the set: protSet's params (the ten, with their rest values), update(S, t) seekable (the same params and time give the
//   same draws, counts, colours and bytes whatever came before, the crowd's levels settled at a seek as a fresh set's), the
//   looks' bytes complementary (far into middle into near), a chain lit, a kind lit and a molecule selected, its anchors
//   (sel, chain<n> and each protein's key follow), views, controls, keepClear (the crowd not sampled), explore(), protv's
//   hit and pos;
// - the counts within DRAW (tools/packages/DRAWING.md): each protein alone at each look, the crowd seen whole, from far
//   and from inside (MOLC's over() empty: molFar, molMid, molNear and molTris kept);
// - the Protein tab's parts: protOk, protKindP;
// - the template's data (tools/packages/template-protein/sets/data.js): its facts are its proteins', its crowd's and the
//   complex's, the credits the structure files' own.
// usage: node tools/engine/test-protein.mjs   (exits 1 on a failure)
import fs from 'fs';
import path from 'path';
import vm from 'vm';
import { fileURLToPath } from 'url';
import { createRequire } from 'module';
import { parts } from './parts.mjs';
import { resolve } from './groups.mjs';
import { loadThree, threeRev } from '../lib/three.mjs';   // (three.js stage 1: THREE_REV picks the copy, three-compat.js applied)
const here = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.join(here, '..', '..');
const require = createRequire(import.meta.url);
const THREE = loadThree(null, threeRev(), ROOT);
const { makeKit } = require(path.join(ROOT, 'tools', 'engine', 'kit.js'));
const K = makeKit(THREE);
let bad = 0, checks = 0;
const ok = (c, m, more) => { checks++; if (!c) { bad++; console.log('FAIL ' + m + (more !== undefined ? ': ' + more : '')); } };
const J = x => JSON.stringify(x);
const throws = (f, re, m) => { try { f(); ok(false, m, 'no throw'); } catch (e) { ok(re.test(e.message), m, e.message); } };

// ---- the parts, as a story takes them: the groups' names in their order (@prot-data, @prot, @prot-pane), DRAW beside them
const names = (g, area) => resolve('//#use @' + g, area).text.match(/^\/\/#use .+$/gm).flatMap(l => l.slice(7).trim().split(/\s+/));
const take = (area, list) => { const P = parts(area); return list.map(n => { if (!P.has(n)) throw new Error(`tools/engine/${area}.js has no part ${n}`); return P.get(n); }).join('\n'); };
const N1 = names('prot-data', 'e1_head'), N2 = names('prot', 'e2_scene'), N4 = names('prot-pane', 'e4_explore');
ok(J(N1) === J(['PROTK']) && J(N2) === J(['MOLS', 'molLoad', 'molParse', 'molMaterial', 'molCoarse', 'BALLD', 'MOLC', 'protPrep', 'protSet'])
  && J(N4) === J(['protOk', 'protOf', 'protKindP', 'protPress', 'protRows', 'protSig', 'pickWith~4', 'pickPos~4', 'pickText~4', 'choosePick~4']),
'the groups: @prot-data is PROTK; @prot MOLS ... MOLC, protPrep and protSet; @prot-pane the tab, the pick\'s memo key and its four picks', J([N1, N2, N4]));
const text = take('e1_head', N1) + '\n' + take('e2_scene', ['DRAW', ...N2]);
const cam = new THREE.PerspectiveCamera(32, 1.6, 0.01, 400), GL = { camera: cam };
const X = new Function('THREE', 'K', 'GL', 'pkgUrl', text + '\nreturn { PROTK, MOLS, molParse, protPrep, protSet, MOLC, BALLD, DRAW };')(THREE, K, GL, f => f);
const { PROTK } = X;
const { PROTK: NODE, protMade } = await import('./protk.mjs');
ok(J(NODE.PAL) === J(PROTK.PAL) && NODE.packer.toString() === PROTK.packer.toString(), 'tools/engine/protk.mjs runs the same text in Node');

// ---- the proteins
const ctx = vm.createContext({});
vm.runInContext(fs.readFileSync(path.join(ROOT, 'tools', 'packages', 'template-protein', 'sets', 'data.js'), 'utf8') + '\nthis.D = YOURKEY_DATA;', ctx);
const D = ctx.D, PT = PROTK.parse(D.proteins);
ok(J(PT.map(p => p.key)) === J(['ubq', 'cam', 'actin', 'tub']) && J(PT[3].syms) === J(['TUBA1A', 'TUBB']) && PT[0].share === 0.45 && PT[1].name === 'Calmodulin',
  "PROTK.parse reads the template's four lines (keys, names, shares, symbols)", J(PT));
ok(PROTK.bySym(PT, 'ACTB') === 2 && PROTK.bySym(PT, 'CALM2') === 1 && PROTK.bySym(PT, 'RELA') === -1, 'PROTK.bySym: a cell protein\'s symbol to the protein that stands for it (S1\'s bridge)');
ok(J(PROTK.parse('# a comment\n\nubq|U|w|c|1')) === J([{ key: 'ubq', name: 'U', what: 'w', credit: 'c', share: 1, syms: [] }]), 'PROTK.parse: comments and blank lines skipped, the sixth field optional');
throws(() => PROTK.parse('ubq|U|w|c'), /line 1 .*five or six fields/, 'PROTK.parse refuses four fields, naming the line');
throws(() => PROTK.parse('ubq|U|w|c|1|A|B'), /five or six fields/, 'PROTK.parse refuses seven fields (a | inside a field)');
throws(() => PROTK.parse('Ubq|U|w|c|1'), /Ubq is not a key/, 'PROTK.parse refuses a key with a capital');
throws(() => PROTK.parse('hero|U|w|c|1'), /anchors take for themselves/, 'PROTK.parse refuses a key an anchor takes (hero)');
throws(() => PROTK.parse('chain3|U|w|c|1'), /anchors take for themselves/, 'PROTK.parse refuses a key an anchor takes (chain3)');
throws(() => PROTK.parse('ubq|U|w|c|1\nubq|V|w|c|1'), /line 2 .*ubq twice/, 'PROTK.parse refuses a key twice, naming the second line');
throws(() => PROTK.parse('ubq|U|w|c|0'), /share, 0, is a number above 0/, 'PROTK.parse refuses a share of 0');
throws(() => PROTK.parse('ubq|U|w|c|x'), /is a number above 0/, 'PROTK.parse refuses a share that is no number');
throws(() => PROTK.parse('ubq|U||c|1'), /each say something/, 'PROTK.parse refuses an empty field');
throws(() => PROTK.parse('ubq|U|w|c|1|UB C!'), /C! is not a gene symbol/, 'PROTK.parse refuses a symbol that is none');
throws(() => PROTK.parse(Array.from({ length: 256 }, (_, i) => `p${i}|P|w|c|1`).join('\n')), /256 proteins: at most 255/, 'PROTK.parse refuses more than 255 proteins');

// ---- the packing: ppicell's cube again, to the last bit
const st = fs.readFileSync(path.join(ROOT, 'packages', 'ppicell', 'src', 'sets', 'structs.js'), 'utf8').replace(/^if \(typeof module.*$/m, '');
const cr = fs.readFileSync(path.join(ROOT, 'packages', 'ppicell', 'src', 'sets', 'crowd.js'), 'utf8').split('\nSETS.crowd = function')[0];
const { CROWD } = new Function('THREE', 'performance', st + cr + '\nreturn { PPI_STRUCTS, CROWD };')(THREE, performance);
CROWD.pack(Infinity);
const ppk = { kinds: CROWD.KINDS.map(k => ({ balls: k.balls, share: k.share })), side: CROWD.SIDE, want: CROWD.P.mols.length, tol: 0.9, seed: 23 };
const pk = PROTK.packer(ppk);
pk.step(Infinity);
const same = (a, b) => a.length === b.length && a.every((m, i) => m.k === b[i].k && m.ph === b[i].ph && m.c.every((v, j) => v === b[i].c[j]) && (!m.q || m.q.every((v, j) => v === b[i].q[j])));
// (ppicell keeps each molecule's balls where they landed, P.balls, not its turn: the turn's balls compared, bit for bit)
const turned = pk.mols.flatMap((m, i) => ppk.kinds[m.k].balls.map(b => { const v = PROTK.turn(m.q, [b[0], b[1], b[2]], [0, 0, 0]); return [m.c[0] + v[0], m.c[1] + v[1], m.c[2] + v[2], b[3], i]; }));
ok(CROWD.P.mols.length > 3000 && same(CROWD.P.mols, pk.mols) && J(CROWD.P.balls) === J(turned), `PROTK.packer packs ppicell's cube again to the last bit (${pk.mols.length} molecules: kinds, middles, phases and every ball where it landed)`, `${CROWD.P.mols.length} against ${pk.mols.length}`);
const pk2 = PROTK.packer(ppk);
let slices = 0;
while (!pk2.step(1)) slices++;
ok(same(pk.mols, pk2.mols) && slices > 3, `the same crowd packed a slice at a time (${slices + 1} slices of 1 ms) as at once`);
// the template's crowd: inside, none overlapping, the hero's room free, the shares kept
const M = protMade(path.join(ROOT, 'packages', 'ppicell', 'models'), { proteins: D.proteins, crowd: D.crowd });
const A = M.A, half = M.side / 2, reachOf = M.coarse.map(b => PROTK.reach(b));
ok(A.n === D.crowd.want && J(A.count) === J([270, 90, 150, 90]), `the template's crowd: all ${D.crowd.want} molecules fit, by the shares (${J(A.count)})`, `${A.n} ${J(A.count)}`);
let outside = 0, overlap = 0, inHole = 0, worst = Infinity;
const ballsOf = j => M.coarse[A.kind[j]].map(b => { const v = PROTK.turn([A.quat[4 * j], A.quat[4 * j + 1], A.quat[4 * j + 2], A.quat[4 * j + 3]], [b[0], b[1], b[2]], [0, 0, 0]); return [A.pos[3 * j] + v[0], A.pos[3 * j + 1] + v[1], A.pos[3 * j + 2] + v[2], b[3]]; });
const W = Array.from({ length: A.n }, (_, j) => ballsOf(j));
for (let j = 0; j < A.n; j++) {
  if ([0, 1, 2].some(a => Math.abs(A.pos[3 * j + a]) > half - reachOf[A.kind[j]] + 1e-3)) outside++;
  for (const b of W[j]) if (Math.hypot(b[0], b[1], b[2]) < 0.9 * (M.hole + b[3]) - 1e-3) inHole++;
  for (let i = 0; i < j; i++) {
    const dx = A.pos[3 * j] - A.pos[3 * i], dy = A.pos[3 * j + 1] - A.pos[3 * i + 1], dz = A.pos[3 * j + 2] - A.pos[3 * i + 2];
    if (Math.hypot(dx, dy, dz) > reachOf[A.kind[j]] + reachOf[A.kind[i]]) continue;
    for (const a of W[j]) for (const b of W[i]) { const r = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) / (a[3] + b[3]); if (r < worst) worst = r; if (r < 0.9 - 1e-3) overlap++; }
  }
}
ok(!outside && !overlap && !inHole && M.hole > 30, `every molecule inside the cube, no two balls nearer than 0.9 times their radii (the nearest ${worst.toFixed(3)}), the hero's room (${M.hole.toFixed(1)} angstroms) free`, `${outside} outside, ${overlap} overlaps, ${inHole} in the room`);
const M2 = protMade(path.join(ROOT, 'packages', 'ppicell', 'models'), { proteins: D.proteins, crowd: D.crowd });
ok(J([...M2.A.pos]) === J([...A.pos]) && J([...M2.A.quat]) === J([...A.quat]) && J([...M2.A.kind]) === J([...A.kind]), 'the same options give the same crowd (protMade twice)');
// (PROTK.reach is a loop since the fix round: the same numbers as the spread it replaced, for every kind, none and NaN)
const reach0 = balls => (balls && balls.length ? Math.max(...balls.map(b => Math.hypot(b[0], b[1], b[2]) + b[3])) : 0);
ok(M.coarse.every(c => PROTK.reach(c) === reach0(c)) && PROTK.reach([]) === 0 && PROTK.reach(null) === 0 && Number.isNaN(PROTK.reach([[0, 0, 0, NaN], [1, 0, 0, 1]])),
  'PROTK.reach: the largest |b| + r, the very numbers of Math.max over them (no array made)', J(M.coarse.map(c => [PROTK.reach(c), reach0(c)])));
ok(J(M.coarse.map(c => c.length)) === J([6, 6, 14, 25]), "each protein's coarse balls are its file's own (ubiquitin 6, calmodulin 6, actin 14, tubulin's pair 25)", J(M.coarse.map(c => c.length)));

// ---- the set (its structure files read as the story fetches them)
for (const p of PT) { const b = fs.readFileSync(path.join(ROOT, 'packages', 'ppicell', 'models', p.key + '.mol')); X.MOLS.m[p.key] = Object.assign(X.molParse(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)), { pend: false }); }
const make = () => X.protSet(K, { proteins: D.proteins, crowd: D.crowd, size: 1.2, heroR: 0.32 }, 'mol');
const s = make();
ok(J(s.params) === J({ mol_a: 0, mol_one: 1, mol_look: 1, mol_hero: 0, mol_chain: -1, mol_open: 0, mol_fit: 0, mol_kind: -1, mol_sel: -1, mol_turn: 0 }), 'protSet: its ten params with their rest values, named after the set', J(s.params));
const view = v => { const [az, el, d] = v; const a = az * Math.PI / 180, e = el * Math.PI / 180; cam.position.set(d * Math.cos(e) * Math.sin(a), d * Math.sin(e), d * Math.cos(e) * Math.cos(a)); cam.lookAt(0, 0, 0); cam.updateMatrixWorld(); };
const S0 = Object.assign({}, s.params, { mol_a: 1 });
const st1 = (S, t, set = s) => { set.update(S, t); set.group.updateMatrixWorld(true); return set.protv.stats(); };
// (a fingerprint of what the set draws: each object on show, its scale and turn, each mesh's count, its instanced bytes and
// colours, its fade uniform; what is hidden is not drawn, so not compared)
const fp = set => {
  const out = [];
  let h = 2166136261;
  const mix = a => { const u = new Uint8Array(a.buffer, a.byteOffset, a.byteLength); for (let i = 0; i < u.length; i++) h = Math.imul(h ^ u[i], 16777619); };
  set.group.traverseVisible(o => {
    out.push(`${o.name}|${o.visible}|${o.scale.x.toFixed(6)}|${o.rotation.y.toFixed(6)}|${o.count === undefined ? '' : o.count}`);
    if (o.isMesh) {
      if (o.instanceColor) mix(o.instanceColor.array);
      if (o.instanceMatrix && o.count) mix(o.instanceMatrix.array.subarray(0, 16 * o.count));
      for (const a of Object.values(o.geometry.attributes)) if (a.isInstancedBufferAttribute) mix(a.array);
      const u = o.material && o.material.uniforms;
      if (u) out.push(['uV', 'uHiK'].map(n => (u[n] ? J(u[n].value) : '')).join(','));
    }
  });
  return h + ':' + out.join(';');
};
// the hero's looks
const looks = [0, 0.5, 1, 1.5, 2].map(L => st1(Object.assign({}, S0, { mol_look: L }), 1).hero);
ok(looks[0].balls === 6 && looks[0].tris === 480 && looks[0].draws === 1 && looks[2].balls === 0 && looks[2].tris > 0 && looks[2].draws === 1 && looks[4].balls === 82 && looks[4].draws === 1 && looks[1].draws === 2 && looks[3].draws === 2,
  "the protein alone (ubiquitin): far its 6 coarse balls, middle its surface, near its 76 residues as balls (its 6 far too, hidden), a cross-fade between (two draws)", J(looks));
for (const L of [0.2, 0.5, 0.8, 1.2, 1.5, 1.8]) {
  s.update(Object.assign({}, S0, { mol_look: L }), 1);
  const g = s.group.children[0], B = g.children.find(o => o.visible && o.name && o.name.includes(':hero:ubq') && !o.name.endsWith(':surface')), surf = g.children.find(o => o.name.endsWith('ubq:surface'));
  const uV = surf.visible ? surf.material.uniforms.uV ? surf.material.uniforms.uV.value : 255 : 0;
  const bal = B ? [...B.children, B].flatMap(o => (o.isMesh ? Object.values(o.geometry.attributes).filter(a => a.isInstancedBufferAttribute && a.itemSize === 1 && a.array instanceof Uint8Array) : [])) : [];
  const by = bal.length ? bal[0].array : null, other = L < 1 ? (by ? by[0] : 0) : (by ? by[6] : 0);
  // complementary: the fading-out look below 128, the coming-in one 128 and above (or the reverse), never both shown whole
  ok(!(uV === 255 && other === 255) && (uV === 0 || other === 0 || (uV < 128) !== (other < 128)), `the looks' bytes at look ${L}: one shows the lower share, the other the upper (a dithered cross-fade)`, `${uV} ${other}`);
}
// the hero's bytes sent by look: a far-to-middle fade marks the far balls' span only, a middle-to-near one the residues'
{
  const colAttr = () => { const g = s.group.children[0], B = g.children.find(o => o.name && o.name.endsWith(':hero:ubq')); return [...B.children, B].flatMap(o => (o.isMesh || o.isPoints ? Object.values(o.geometry.attributes).filter(a => a.array instanceof Uint8Array && a.itemSize === 4) : []))[0]; };
  // (the ranges not yet sent as one stretch [offset, count], count -1 for none: r128's updateRange, which three-compat.js
  // joins added ranges into, or the envelope of r187's updateRanges; three.js's send stood in for by clearUpdateRanges)
  const pend = a => {
    if (!a.updateRanges) return [a.updateRange.offset, a.updateRange.count];
    let lo = Infinity, hi = -Infinity;
    for (const q of a.updateRanges) { lo = Math.min(lo, q.start); hi = Math.max(hi, q.start + q.count); }
    return hi > lo ? [lo, hi - lo] : [0, -1];
  };
  s.update(Object.assign({}, S0, { mol_look: 0.4 }), 1);
  const ca = colAttr(); ca.clearUpdateRanges();
  s.update(Object.assign({}, S0, { mol_look: 0.45 }), 1);
  const far = pend(ca);
  ca.clearUpdateRanges();
  s.update(Object.assign({}, S0, { mol_look: 0.46 }), 1);
  s.update(Object.assign({}, S0, { mol_look: 1.6 }), 1);
  ca.clearUpdateRanges();
  s.update(Object.assign({}, S0, { mol_look: 1.65 }), 1);
  const near = pend(ca);
  ca.clearUpdateRanges();
  s.update(Object.assign({}, S0, { mol_look: 1.65 }), 1);
  const still = pend(ca)[1];
  ok(J(far) === J([0, 24]) && J(near) === J([24, 4 * 76]) && still === -1, "the hero's colours sent by span: a far fade its 6 far balls, a near fade its 76 residues, a still look nothing", J({ far, near, still }));
}
// each protein alone, near, within DRAW; tubulin's two chains
const DR = X.DRAW;
for (let i = 0; i < PT.length; i++) {
  const hs = st1(Object.assign({}, S0, { mol_look: 2, mol_hero: i }), 2).hero, info = s.protv.info(i);
  ok(hs.protein === PT[i].key && hs.balls === M.coarse[i].length + info.residues && hs.balls <= DR.spheres80 && hs.tris < 100000,
    `${PT[i].key} alone, near: ${hs.balls} balls as real spheres (within DRAW.spheres80, ${DR.spheres80}), ${hs.tris} triangles, ${hs.draws} draw`, J(hs));
}
ok(J(s.protv.info(3).chains) === J(['A', 'B']) && s.protv.info(0).chains.length === 1, "tubulin's pair has the chains A and B, ubiquitin one", J(s.protv.info(3)));
s.update(Object.assign({}, S0, { mol_look: 2, mol_hero: 3, mol_chain: 0 }), 3);
const c0 = s.anchors.chain0().slice(), c1 = s.anchors.chain1().slice(), hTop = s.anchors.hero().slice();
ok(Math.hypot(c0[0] - c1[0], c0[1] - c1[1], c0[2] - c1[2]) > 0.05 && hTop[1] > 0.2 && s.anchors.chain4() === s.anchors.centre, "the chains' anchors apart, the hero's above it, a chain it lacks the centre", J([c0, c1, hTop]));
const surfT = s.group.children[0].children.find(o => o.name.endsWith('tub:surface'));
ok(surfT.material.uniforms.uHiK.value === 1 && surfT.material.uniforms.uHi.value.x === 0, 'a chain lit: its surface glows over the chain\'s residues (uHi from its first)', J(surfT.material.uniforms.uHi.value));
s.update(Object.assign({}, S0, { mol_look: 2, mol_hero: 3, mol_chain: 1 }), 3);
ok(surfT.material.uniforms.uHi.value.x > 0, 'the other chain lit: the glow moves to its residues', J(surfT.material.uniforms.uHi.value));
// the crowd at each view, within DRAW
const Sc = Object.assign({}, S0, { mol_one: 0, mol_open: 1 });
const crowdAt = {};
for (const [v, t] of [['cube', 10], ['inside', 20], ['far', 30]]) {
  view(s.cam[v]);
  const cs = st1(Sc, t);
  crowdAt[v] = cs.crowd;
  ok(cs.crowd && cs.crowd.molecules === 600 && !cs.over.length && cs.crowd.mid <= DR.molMid && cs.crowd.near <= DR.molNear && cs.crowd.tris <= DR.molTris && cs.crowd.draws <= 12,
    `the crowd seen from the view ${v}: ${cs.crowd.far} far, ${cs.crowd.mid} middle, ${cs.crowd.near} near, ${cs.crowd.draws} draws, ${cs.crowd.tris} triangles (within DRAW: MOLC's over() empty)`, J(cs));
}
ok(crowdAt.inside.near > 0 && crowdAt.cube.near === 0 && crowdAt.far.far > 0, 'the crowd\'s levels follow the camera: near ones only inside, far ones from far', J(crowdAt));
// seekable: the same params and time give the same set whatever came before (the crowd settled at a seek as a fresh one)
view(s.cam.inside);
const Sx = Object.assign({}, Sc, { mol_kind: 2, mol_turn: 30 }), Sy = Object.assign({}, S0, { mol_look: 1.6, mol_hero: 3, mol_chain: 1, mol_fit: 0.4, mol_open: 0.6, mol_turn: -20 });
const s2 = make();
st1(S0, 2, s2); st1(Sy, 40, s2); st1(Sc, 9, s2); st1(Sx, 25, s2);
const s3 = make();
st1(Sx, 25, s3);
ok(fp(s2) === fp(s3), 'seekable: a set that went through other params and times draws what a fresh set jumped there draws (the crowd settled again)');
// (and stays so, the time standing still: 20 December 2026, the smoke's seeking step saw a crowd's levels after a seek
// differ run to run, MOLC raising a full level's threshold at rest and its fades, timed by the clock, ending where the
// frames' pace left them)
{
  const before = fp(s3), cs = s3.protv.stats().crowd;
  for (let f = 0; f < 30; f++) st1(Sx, 25, s3);
  ok(fp(s3) === before && cs.near > 0, `seekable at rest: 30 frames more at the same time and view change nothing (the crowd settled with ${cs.near} near, ${cs.mid} middle)`, J([cs, s3.protv.stats().crowd]));
}
const s5 = make();
st1(Object.assign({}, Sx, { mol_kind: 1 }), 25, s5);
ok(fp(s5) !== fp(s3), 'the fingerprint tells two states apart (another kind lit)');
st1(Sy, 41, s2); st1(Sx, 5, s2);
const s4 = make();
st1(Sx, 5, s4);
st1(Sy, 41, s3); st1(Sx, 5, s3);
ok(fp(s2) === fp(s4) && fp(s3) === fp(s4), 'seekable again, back in time and in any order of seeks: the same crowd and the same hero');
st1(Sy, 40, s4); st1(Sy, 40, s2);
ok(fp(s2) === fp(s4), 'the hero half-way into the crowd (fit, open, a chain lit, a look between two) the same however reached');
// a kind lit and a molecule selected; the anchors that follow them
view(s.cam.cube);
st1(Object.assign({}, Sc, { mol_sel: 17 }), 50);
const selA = s.anchors.sel().slice(), selP = s.protv.pos(17);
ok(J(selA) === J(selP) && Math.hypot(...selA) > 0.01, 'the anchor sel is the selected molecule\'s middle (protv.pos)', J([selA, selP]));
st1(Object.assign({}, Sc, { mol_sel: 17, mol_turn: 90 }), 50);
const selB = s.anchors.sel();
ok(Math.abs(selB[0] - selA[2]) < 1e-6 && Math.abs(selB[2] + selA[0]) < 1e-6, 'the anchor sel follows the crowd\'s turn (90 degrees)', J([selA, selB]));
const ringOf = set => set.group.children.find(o => o.name === 'mol:crowd').children.find(o => o.name === 'mol:crowd:sel');
const ring = ringOf(s);
ring.updateWorldMatrix(true, false);
const ringW = new THREE.Vector3().setFromMatrixPosition(ring.matrixWorld);
ok(ring.visible && ringW.distanceTo(new THREE.Vector3(...s.anchors.sel())) < 1e-5, 'the selected molecule has a ring about it, at its middle (the anchor sel, the crowd turned)', J([ringW.toArray(), s.anchors.sel()]));
st1(Sc, 50);
ok(!ringOf(s).visible, 'no ring while no molecule is selected');
// the pick's memo key (protSig's): the same while nothing that hit reads moves, another when the crowd turns, opens or the
// protein alone shows
const sigOf = S => { st1(S, 50); const o = []; s.protv.sig(o); return J(o); };
const sg0 = sigOf(Sc), sg1 = sigOf(Sc);
ok(sg0 === sg1 && sigOf(Object.assign({}, Sc, { mol_turn: 10 })) !== sg0 && sigOf(Object.assign({}, Sc, { mol_open: 0.7 })) !== sg0 && sigOf(Object.assign({}, Sc, { mol_one: 1 })) !== sg0
  && sigOf(Object.assign({}, Sc, { mol_kind: 2 })) === sg0, 'protv.sig: unchanged for a still crowd (and a kind lit), changed by a turn, the opening and the protein alone', sg0);
const keyA = s.anchors.cam();
ok(Array.isArray(keyA) && Math.hypot(...keyA) < 0.3, "the anchor of a protein's key: its molecule nearest the cube's middle", J(keyA));
ok(['centre', 'hero', 'corner', 'sel', 'chain0', 'chain7', 'ubq', 'cam', 'actin', 'tub'].every(a => a in s.anchors), 'the anchors: centre, hero, corner, sel, chain0 ... chain7 and each protein\'s key');
ok(J(Object.keys(s.cam)) === J(['far', 'default', 'near', 'cube', 'inside']) && s.controls[0].key === 'view', 'the views far, default, near, cube and inside; the view control');
ok(J(s.explore()) === J({ mol_open: 1, mol_one: 0, mol_fit: 0, mol_look: 1, mol_turn: 0 }), 'explore(): the crowd open, the one alone hidden', J(s.explore()));
const cm = s.protv.crowd.meshes()[0], hm = s.group.children[0].children[0];
ok(cm && s.keepClear(cm)() === false && s.keepClear(hm) === null, 'keepClear: the crowd not sampled (a view stands inside it), the protein alone kept clear');
// the pick: a ray at a molecule meets it (or one in front of it), and the protein alone while it is shown alone
const rc = new THREE.Raycaster();
st1(Sc, 60);
s.group.updateMatrixWorld(true);
let hits = 0, tried = 0;
for (const j of [0, 50, 100, 300, 599]) {
  const p = new THREE.Vector3(...s.protv.pos(j)), o = new THREE.Vector3(3, 2, 4);
  rc.set(o, p.clone().sub(o).normalize());
  const h = s.protv.hit(rc); tried++;
  if (h && h.m >= 0 && h.k === s.protv.kind[h.m] && new THREE.Vector3(...s.protv.pos(h.m)).distanceTo(o) <= p.distanceTo(o) + 1e-6) hits++;
}
ok(hits === tried, `protv.hit: a ray at a molecule meets it or one in front of it, with its protein (${hits} of ${tried})`);
rc.set(new THREE.Vector3(3, 2, 4), new THREE.Vector3(-3, -2, -4).normalize().applyAxisAngle(new THREE.Vector3(0, 1, 0), 1));
ok(s.protv.hit(rc) === null, 'protv.hit: a ray past the crowd meets nothing');
st1(Object.assign({}, S0, { mol_hero: 2 }), 61);
rc.set(new THREE.Vector3(3, 2, 4), new THREE.Vector3(-3, -2, -4).normalize());
ok(J(s.protv.hit(rc)) === J({ m: -1, k: 2 }), 'protv.hit: the protein alone, while it is shown alone', J(s.protv.hit(rc)));
s.dispose();

// ---- the Protein tab's parts
const T4 = take('e4_explore', ['protOk', 'protOf', 'protKindP']);
const E4 = new Function('SET_ORDER', 'GL', T4 + '\nreturn { protOk, protOf, protKindP };')(['data', 'mol'], { sets: { mol: { protv: { P: PT } } } });
ok(E4.protOk.kind('') && E4.protOk.kind('tub') && !E4.protOk.kind('Tub') && E4.protOk.mol(-1) && E4.protOk.mol(599) && !E4.protOk.mol(-2), 'protOk: a protein\'s key or none, a molecule\'s number or -1');
ok(J(E4.protKindP('mol', 'actin')) === J({ mol_kind: 2, mol_hero: 2 }) && J(E4.protKindP('mol', '')) === J({ mol_kind: -1, mol_hero: 0 }), 'protKindP: a key to its number, lit and alone; none to -1 and the first', J(E4.protKindP('mol', 'actin')));

// ---- the template's data
const idx = JSON.parse(fs.readFileSync(path.join(ROOT, 'packages', 'ppicell', 'models', 'index.json'), 'utf8')).models;
const rec = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools', 'packages', 'template-protein', 'models.json'), 'utf8'));
const ppr = JSON.parse(fs.readFileSync(path.join(ROOT, 'packages', 'ppicell', 'src', 'models.json'), 'utf8'));
ok(PT.every(p => { const m = idx.find(x => x.name === p.key); return m && m.credit === p.credit; }), "the template's credits are its structure files' own (packages/ppicell/models/index.json)");
ok(rec.every(r => J(r) === J(ppr.find(q => q.name === r.name))) && J(rec.map(r => r.name)) === J(PT.map(p => p.key)), "the template's models.json: Back into the cell's own entries for its four proteins");
ok(J(D.facts) === J({ proteins: 4, molecules: 600, sideNm: 55, complexIx: 3, chains: 2, litIx: 1, litName: 'calmodulin' }), "the template's facts are its proteins', its crowd's and its complex's", J(D.facts));

console.log(bad ? `${checks - bad} of ${checks} checks passed, ${bad} FAILED` : `${checks} of ${checks} checks passed`);
process.exit(bad ? 1 : 0);
