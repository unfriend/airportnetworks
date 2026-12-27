// Inside the nucleus, round the thread that is copied (mol_fibre.js): the DNA on its spools packed into masses, three crowds of balls (near: each a spool; mid: some ten; far: some two hundred), the envelope from within
// with its pores, and, while the nucleus still stands open, the cell's own body over it, in layers (models/mol_nuc.py). Lengths: nanometres.
//   molNucSet.prep(ms), bits(K, o): o { TRIP, world, xr() }
const molNucSet = (() => {
  const sm = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
  function* bits(K, o) {
    const set = K.newSet('mol_nuc'), L = o.TRIP.level(set, o.world), A = k => MOL.arr('mol_nuc', k), f = FX.of(set).gain(1.0, .95, 1), inn = new THREE.Group(), out = new THREE.Group(), all = []; L.g.add(inn, out);
    const crowd = k => { const p = A(k), c = A(k + 'C'), s = A(k + 'K'), n = p.length / 4, show = { value: new THREE.Vector2(1, 1) }, e = FX.beads(set, n, { rough: .72, wrap: .3, split: false, minPx: .9, uniforms: { uShow: show }, head: 'uniform highp vec2 uShow;', move: 'r *= mix(uShow.x, uShow.y, iAux.y); on = r > 0.05 ? 1.0 : 0.0;' }); e.at.iPos.set(p); for (let i = 0; i < n; i++) { e.at.iCol.set([c[4 * i], c[4 * i + 1], c[4 * i + 2], 0], 4 * i); e.at.iAux.set([c[4 * i + 3], s[i], 0, 0], 4 * i); } e.name = 'packed ' + k; e.show = show.value; inn.add(e); all.push(e); return e; };
    const far = crowd('far'); yield; const mid = crowd('mid'); yield; const near = crowd('near'); yield;
    const many = (name, k, l, g, tint, from = 0, to = 1e9) => { const p = A(k), n = Math.min(p.length / 7, to) - from, e = MOL.crowd(set, MOL.geo('mol_nuc', name, l), n); for (let i = 0; i < n; i++) { const o = 7 * (i + from); e.at.iPos.set([p[o], p[o + 1], p[o + 2], 1], 4 * i); e.at.iQuat.set(p.subarray(o + 3, o + 7), 4 * i); e.at.iTint.set(tint(i), 4 * i); } e.sent(n); e.name = name + ' ' + l; g.add(e); all.push(e); return e; };
    // (the pores nearest to the way finer; the envelope: one ball seen from within)
    many('pore', 'pores', 0, inn, () => [255, 255, 255, 40], 0, 18); many('pore', 'pores', 1, inn, () => [255, 255, 255, 70], 18); yield; { const e = MOL.crowd(set, MOL.geo('mol_nuc', 'wall', 0), 1); e.at.iPos.set([0, 0, 0, 1]); e.at.iQuat.set([0, 0, 0, 1]); e.at.iTint.set([255, 255, 255, 0]); e.sent(1); e.name = 'envelope'; inn.add(e); all.push(e); } yield;
    const tone = (i, a) => { const v = Math.sin(i * 78.233) * 43758.5453, k = 1 - a * (v - Math.floor(v)); return [255 * k, 250 * k, 255 * k, 40]; };
    many('sacs', 'sacs', 1, out, i => tone(i, .3)); yield; many('mito', 'mito', 1, out, i => tone(i, .35)); yield;
    { const b = A('bits'), n = b.length / 5, e = FX.beads(set, n, { rough: .72, wrap: .3, split: false, minPx: .9, uniforms: { uShow: { value: new THREE.Vector2(1, 1) } }, head: 'uniform highp vec2 uShow;', move: 'r *= mix(uShow.x, uShow.y, iAux.y); on = r > 0.05 ? 1.0 : 0.0;' }), C = ['#d9a441', '#b8566a', '#86a08a'].map(h => FX.lin(h).map(v => 255 * Math.sqrt(v))); for (let i = 0; i < n; i++) { e.at.iPos.set([b[5 * i], b[5 * i + 1], b[5 * i + 2], b[5 * i + 3]], 4 * i); e.at.iCol.set([...C[b[5 * i + 4]], 0], 4 * i); e.at.iAux.set([200, 0, 0, 0], 4 * i); } e.name = 'bits'; out.add(e); all.push(e); } yield;
    const M = MOL.meta('mol_nuc'), N = tagsOf(o.TRIP)(L, [['mol.tight', M.tight, -6.2, -6.85], ['mol.open', M.open, -6.35, -7.05], ['mol.pore', M.pore, -6.1, -6.8]]);
    return Object.assign(set, { mood: molGeneSet.mood, params: {}, anchors: N.anchors, labels: N.labels, all,
      update(S) {
        L.put(S); const lw = L.lw, g = sm(-6.62, -6.85, lw), h = sm(-6.18, -6.42, lw), inside = sm(-5.90, -6.12, lw), over = o.xr() ? sm(-5.45, -5.75, lw) * (1 - sm(-6.05, -6.2, lw)) : 0;
        near.visible = g > 0 && lw > -8; near.show.set(g, g); mid.visible = h > 0 && lw > -7.85; mid.show.set(h, h * (1 - g)); far.visible = lw > -7.35; far.show.set(1, 1 - h); inn.visible = inside > 0; out.visible = over > 0; f.uMelt.value = inside > 0 && over > 0 ? Math.max(inside, over) : Math.max(inside, over); f.fog(lw > -6.5 ? 3.2 : 3.4, .14 - .05 * sm(-6.4, -6.1, lw));
      },
    });
  }
  return { prep: () => MOL.prep('mol_nuc'), bits };
})();
