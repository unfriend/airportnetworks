// STAND-IN. DNA from the helix to the chromosomes, twenty-five proteins folding, then the hall of all of them, out to the
// horizon; dna_pick: thirteen come forward to where the next chapter finds them (join.part).
SETS.dna = function (K) {
  const { THREE, v3, prog, smooth, lerp, clamp } = K, set = K.newSet('dna'), A = STAND(K, set), F = FUTURE_DATA.facts, J = FUTURE_DATA.join, R = K.rng(23);
  // ---- the helix: two backbones as threads and beads, rungs between them
  const helix = new THREE.Group(); A.root.add(helix);
  const NB = 64, strand = s => { const l = []; for (let i = 0; i <= 160; i++) l.push(J.helix(s, i / 160)); return l; };
  A.threads([{ pts: strand(0), w: 0.010, col: '#ffae52', light: 1 }, { pts: strand(1), w: 0.010, col: '#ffd9a0', light: 1 }], { minPx: 1.2, light: 1.2 }, helix);
  const atoms = A.beads(NB * 10, { rough: 0.4, coat: 0.3 }, helix), BASE = [['#e0663a', '#3a9ad0'], ['#5fae5a', '#d8b13a']], hx = [];
  for (let i = 0; i < NB; i++) { const u = (i + 0.5) / NB, a = J.helix(0, u), b = J.helix(1, u), c = BASE[Math.floor(R() * 2)]; for (let k = 0; k < 10; k++) { const q = k / 9; hx.push([v3.lerp(a, b, q), k === 0 || k === 9 ? 0.03 : 0.021, k === 0 || k === 9 ? '#e8d9bf' : q < 0.5 ? c[0] : c[1], u]); } }
  // ---- twenty-three chromosomes: an X of four arms each, by size
  const chrom = K.merge([[-1, 0.62], [1, 0.62], [-1, -1], [1, -1]].map(([x, y]) => { const g = new THREE.CapsuleGeometry(0.13, Math.abs(y) * 0.5, 6, 12); g.rotateZ(-x * y * 0.16); return A.part(g, '#b9a2d8', x * 0.12, y * 0.33, 0); }));
  const NCH = F.chromosomes, chroms = A.copies(chrom, NCH, { rough: 0.55, wrap: 0.3 }), ch = Array.from({ length: NCH }, (_, i) => { const row = i < 12 ? 0 : 1, n = row ? 11 : 12, c = row ? i - 12 : i; return [(c - (n - 1) / 2) * 0.165, row ? -0.42 : 0.28, 0, 0.36 - 0.0095 * i]; });
  const threads0 = A.threads([{ pts: Array.from({ length: 200 }, (_, i) => { const u = i / 199, a = u * 60; return [ch[0][0] + 0.03 * Math.cos(a), ch[0][1] - 0.17 + 0.34 * u, 0.06 + 0.03 * Math.sin(a)]; }), w: 0.002, col: '#ffcf8a', light: 0.8 }], { minPx: 0.8 });
  // ---- the proteins: twenty-five near ones as lumps of beads in their own colours, and the hall behind them
  const NF = F.folds, PER = 46, COL = ['#d98a4a', '#5aa0c8', '#c8606a', '#7fae62', '#a583c9', '#d9b64f', '#5fb8a8'];
  const place = k => [(k % 5 - 2) * 0.44, 0.8 - Math.floor(k / 5) * 0.4, 0], lumps = A.beads(NF * PER, { rough: 0.42, coat: 0.2 }), lump = [];
  for (let k = 0; k < NF; k++) { let p = [0, 0, 0]; for (let i = 0; i < PER; i++) { p = v3.add(p, v3.mul(K.unit(R), 0.05)); p = v3.mul(p, 0.93); lump.push(p); } }
  const NH = F.genes, hall = A.beads(NH, { rough: 0.5, minPx: 0.7, uniforms: { uAll: { value: 0 }, uDim: { value: 0 } }, head: 'uniform float uAll, uDim;', move: 'float g = smoothstep(0.0, 1.0, (uAll * 1.3 - iAux.y) / 0.3); r *= g; shade *= 1.0 - 0.85 * uDim; lit *= 1.0 - uDim;' });
  // (the hall: shelves of proteins, five high beside the first twenty-five and on behind them to the horizon)
  for (let i = 0; i < NH; i++) { const row = Math.floor(i / 400), z = -0.9 - 0.42 * row, x = ((i % 400) % 50 - 24.5) * 0.44, y = 1.2 - Math.floor((i % 400) / 50) * 0.4; hall.put(i, x + 0.05 * (R() - 0.5), y + 0.05 * (R() - 0.5), z, 0.085 + 0.04 * R(), COL[Math.floor(R() * 7)], 0.05); hall.at.iAux[4 * i + 1] = Math.round(255 * clamp(row / 50, 0, 1)); } hall.sent();
  const PICKS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 11, 12, 13], stirH = A.moved(), stirC = A.moved(), stirF = A.moved();
  const anchors = { helix: [0, 0.2, 0], bp: J.helix(0, 0.5), chrom1: [ch[0][0], ch[0][1], 0], gene: [ch[0][0], ch[0][1] + 0.1, 0.05], field: [0, 0.4, -3], hall: [0, 0.4, -6] }; for (let k = 0; k < NF; k++) anchors['fold' + k] = place(k);
  return Object.assign(set, {
    mood: { top: '#17131f', low: '#0b080d', pool: '#43314f', size: 1, up: 0.02 },
    params: { dna_helix: 1, dna_chrom: 0, dna_fold: 0, dna_field: 0, dna_pick: 0 },
    update(S, t) {
      const c = S.dna_chrom, f = S.dna_fold, h = S.dna_helix, coil = prog(c, 0, 0.45); helix.visible = coil < 0.995;
      helix.scale.set(lerp(1, 0.14, coil), lerp(1, 0.3, coil), lerp(1, 0.3, coil)); helix.position.set(ch[0][0] * coil, ch[0][1] * coil, 0); helix.rotation.z = Math.PI / 2 * coil; helix.rotation.x = 0.25 * (t - 78);   // (turning since the chapter's start, as the web's two threads do)
     
      if (helix.visible && stirH(h)) { hx.forEach((q, i) => atoms.put(i, q[0][0], q[0][1], q[0][2], q[1] * prog(h, 0.7 * Math.abs(q[3] - 0.5), 0.3 + 0.7 * Math.abs(q[3] - 0.5)), q[2], 0)); atoms.sent(); }
      const cx = c > 0.002 && f < 0.6; chroms.visible = cx; threads0.visible = cx && c > 0.4; if (cx && stirC(c, f)) { ch.forEach((q, i) => chroms.put(i, q[0], q[1] - 2.2 * prog(f, 0.0, 0.5) * (1 + i * 0.03), q[2] - 1.2 * prog(f, 0, 0.5), q[3] * prog(c, 0.2 + 0.02 * i, 0.55 + 0.02 * i), '#c9b4e6', 0.2 * Math.sin(i))); chroms.sent(); threads0.material.uniforms.uGrow.value = 1 - prog(f, 0, 0.3); }
      const all = S.dna_field, pk = S.dna_pick; lumps.visible = f > 0.002; hall.visible = all > 0.002; hall.material.uniforms.uAll.value = all; hall.material.uniforms.uDim.value = pk;
      const leave = pk > 0.99 && S.dna_a !== undefined ? smooth(S.dna_a) : 1;   // (as the set goes, the thirteen shrink into the parts that stand in their places)
      if (lumps.visible && stirF(f, pk, leave)) {
        for (let k = 0; k < NF; k++) { const a = place(k), j = PICKS.indexOf(k), g = prog(f, 0.6 * (k / NF), 0.4 + 0.6 * (k / NF)), b = j >= 0 ? J.part(j) : a, e = smooth(pk), x = lerp(a[0], b[0], e), y = lerp(a[1], b[1], e), z = lerp(a[2], j >= 0 ? b[2] : -0.9, e), keep = j >= 0 ? leave : 1 - e;
          for (let i = 0; i < PER; i++) { const q = lump[k * PER + i], s = i / PER, w = 1 - g; lumps.put(k * PER + i, x + lerp(q[0], (s - 0.5) * 0.4, w), y + lerp(q[1], 0.05 * Math.sin(s * 20), w), z + q[2] * g, 0.036 * prog(g, s * 0.5, 0.3 + s * 0.5) * keep, COL[k % 7], 0.25 * e * keep); } }
        lumps.sent();
      }
    },
    anchors, labels: [],
    cam: { default: [4, 7, 2.9, 0, 0, 0], helix: [4, 7, 2.9, 0, 0, 0], chrom: [0, 5, 3.6, 0, -0.05, 0], fold: [0, 4, 3.9, 0, 0, 0], field: [9, 9, 5.2, 0, -0.1, -0.8], pick: [0, 4, 3.6, 0, 0, 0] },
    controls: [{ key: 'view', label: T('ctl.show'), options: [['helix', T('dna.v.helix')], ['chrom', T('dna.v.chrom')], ['fold', T('dna.v.fold')], ['field', T('dna.v.field')]] }, { key: 'pick', label: T('dna.pick'), options: [['off', T('ctl.off')], ['on', T('ctl.on')]] }],
    explore: c => { const k = ['helix', 'chrom', 'fold', 'field'].indexOf(c.view); return { dna_helix: 1, dna_chrom: k >= 1 ? 1 : 0, dna_fold: k >= 2 ? 1 : 0, dna_field: k >= 3 ? 1 : 0, dna_pick: c.pick === 'on' && k >= 2 ? 1 : 0 }; },
    api: () => ({ hall: NH, picks: PICKS }),
  });
};
