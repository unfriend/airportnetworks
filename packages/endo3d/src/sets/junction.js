// Where nerve meets muscle (data/junction.bin, src/models/junction.py): one ending of a nerve on a muscle fibre, cut open. Above the
// gap the ending with its vesicles, below it the fibre's folded skin and its workshop. The study's leaves come home into it.
//   junction_near  the light on the gap alone, 0 to 1 (the rest stands back)     junction_calm  the colours of the cell go quiet, so the leaves' own show (0 to 1)
//   junction_home  leaves home: the endotypes one after another, 0 to 12 (ED.homeward's order)    junction_from  where they come from: 0 the tree's own places, 1 a cloud above
//   junction_pick  the endotype looked at (-1 all): its place lights in its colour, the others' leaves stand back
SETS.junction = function (K) {
  if (!LK.need('junction', 'garden')) return null; const { clamp } = K, set = K.newSet('junction'), H = LK.file('junction'), A = n => LK.array('junction', n), FR = H.frame, I = 32767, W = H.W, room = set.uRoom = { value: new Float32Array(16).fill(1) }, V3 = LK.V3;
  const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  // the places: which rooms light up when an endotype has come home (10 the felt in the gap, 11 the scaffold under the skin)
  const PLACE = { 1: [4], 9: [12], 5: [14], 2: [10], 3: [6], 6: [7], 8: [8], 10: [11], 11: [13] }; set.uQuiet = { value: 0 }; set.uHue = { value: Array.from({ length: 16 }, () => new THREE.Vector4(0, 0, 0, 0)) };
  const M = {}; for (const k in H.meshes) { M[k] = LK.show(set, new THREE.Mesh(LK.geo('junction', k)), LK.solid(set, { s: FR })); M[k].name = k; M[k].userData.alt.concat(M[k].material).forEach(m => { m.uniforms.uDf = { value: 26 }; m.uniforms.uSway = { value: .0012 }; }); }
  // ---------------------------------------------- balls: vesicles, receptors, channels, ribosomes, the places of release
  const sq = h => LK.rgb(h).map(v => Math.round(255 * Math.sqrt(v))), B = {}, pts = (k, r, col, rm, glow) => {
    const q = A(k), L = A(k + 'L'), f = q instanceof Float32Array, n = L.length / 2, b = new Float32Array(4 * n), t = new Uint8Array(4 * n), c0 = sq(col[0]), c1 = sq(col[1]);
    for (let i = 0; i < n; i++) { const w = ((i * 2654435761) >>> 0) / 4294967296; for (let j = 0; j < 3; j++) { b[4 * i + j] = f ? q[4 * i + j] : q[3 * i + j] / I * FR; t[4 * i + j] = c0[j] + (c1[j] - c0[j]) * w; } b[4 * i + 3] = f ? q[4 * i + 3] : r * W * (.9 + .2 * w); t[4 * i + 3] = rm; }
    const m = LK.balls(set, { ball: b, tint: t, light: L, glow }); m.name = k; return B[k] = m; };
  pts('ves', 0, ['#b9caec', '#8fa8da'], 12, 0); pts('rec', .016, ['#ffb39a', '#ee7a62'], 13, .07); pts('chan', .017, ['#7fd0c4', '#5fb4c0'], 14, .04); pts('rib', .014, ['#9fc4c0', '#7fa8a8'], 7, 0); pts('zone', .034, ['#7a4a2c', '#5c3420'], 0, 0);
  // ---------------------------------------------- the felt in the gap and the scaffold under the skin
  const thr = (k, w, col, name, room = 15) => { const q = A(k), n = q.length / 6, o = new Float32Array(11 * n), c = col.map(LK.rgb); for (let i = 0; i < n; i++) { const u = ((i * 2654435761) >>> 0) / 4294967296; for (let j = 0; j < 3; j++) { o[11 * i + j] = q[6 * i + j] / I * FR; o[11 * i + 4 + j] = q[6 * i + 3 + j] / I * FR; o[11 * i + 8 + j] = c[0][j] + (c[1][j] - c[0][j]) * u; } o[11 * i + 3] = u; o[11 * i + 7] = w * W; } const m = LK.threads(set, o, { nm: 1, wag: .35, seg: 3, name, room }); return m; };
  const felt = thr('felt', .0062, ['#3f7f9c', '#6fa3b4'], 'felt', 10), scaf = thr('scaf', .0062, ['#8a4c78', '#6c3a62'], 'scaffold', 11), desm = thr('desm', .0055, ['#6a5a86', '#4c5a80'], 'filaments'), tubu = thr('tubu', .030, ['#6fb0a8', '#4f908f'], 'tubules');
  // ---------------------------------------------- the study's leaves, come home: endotype after endotype, the ones without a place last
  const TURN = [1, 9, 5, 2, 3, 6, 8, 10, 11, 0, 4, 7], turn = []; TURN.forEach((e, i) => { turn[e] = i; });
  const UF = { uLum: set.uLumF = { value: 1 }, uG: { value: 1.05 }, uSide: { value: new Float32Array(64) }, uNo: { value: 0 }, uWind: { value: 1 }, uGo: { value: 0 }, uHome: { value: 0 }, uTint: { value: new Float32Array(48) }, uMix: { value: new Float32Array(16).fill(1) }, uPick: { value: new Float32Array(16).fill(1) } }; ED.endo.forEach(e => UF.uTint.value.set(e.rgb, 3 * e.id));
  const leaves = GARDEN_LEAVES(set, UF, A('home'), turn); leaves.name = 'leaves';
  const params = { junction_a: 0, junction_near: 0, junction_calm: 0, junction_home: 0, junction_from: 0, junction_pick: -1 };
  set.group.traverse(o => { if (o.isPoints) o.renderOrder = 3; else if (o.isMesh) o.renderOrder = o.userData.u ? 2 : 1; });   // (solid things first: what they hide costs a headset nothing then)
  return Object.assign(set, {
    params,
    update(q) {
      const pk = Math.round(q.junction_pick), hm = q.junction_home; set.uQuiet.value = q.junction_calm; leaves.visible = q.junction_from > 0; UF.uGo.value = q.junction_from; set.fly = q.junction_from > 0 && hm <= 0; set.lum = set.fly ? LK.CROSS : null; UF.uHome.value = hm; for (let e = 0; e < 12; e++) UF.uPick.value[e] = pk < 0 || pk === e ? 1 : .2;
      // a place is brightest as its leaves arrive, and keeps some of it
      for (let i = 0; i < TURN.length; i++) { const e = TURN[i], r = PLACE[e]; if (!r) continue; const on = smooth(i + .35, i + .95, hm), late = smooth(i + 1.1, i + 2.0, hm), v = q.junction_calm * (pk < 0 ? on * (1 - .45 * late) : pk === e ? 1 : 0), c = ED.endo[e].rgb; for (const k of r) set.uHue.value[k].set(c[0], c[1], c[2], v); }
    },
    anchors: { middle: [0, 0, 0], gap: [-.18, -.05, 0], ending: [-.18, .42, 0], folds: [-.1, -.22, 0], axon: [.36, 1.0, -1.05], fibre: [.3, -.9, -.1], cap: [-.45, .80, -.1], nucleus: [-.55, -.57, -.1], golgi: [.05, -.57, -.05], pmito: [-.28, .47, .02], pves: [-.10, .14, .02], pchan: [.12, -.24, .02], plam: [.30, -.05, .02], pgol: [.12, -.60, .02], per: [-.18, -.42, .02], pend: [.28, -.34, .02], pscaf: [.60, -.02, .02], pjun: [-.18, -.08, .02], pnone: [.75, .80, -.2], ...Object.fromEntries(ED.endo.map(e => ['e' + e.id, ({ 1: [-.28, .47, .02], 9: [-.10, .14, .02], 5: [.12, -.24, .02], 2: [.30, -.05, .02], 3: [.12, -.60, .02], 6: [-.18, -.42, .02], 8: [.28, -.34, .02], 10: [.60, -.02, .02], 11: [-.18, -.08, .02], 0: [-.92, .82, -.2], 4: [.61, .84, -.2], 7: [1.08, .56, -.05] })[e.id]])) },
    cam: { default: [-16, 10, 3.6, 0, .05, -.45], near: [-10, 6, 1.7, -.15, .02, -.15], gap: [-8, 4, .85, -.12, -.06, -.05], ending: [-22, 14, 1.5, -.17, .28, -.15], folds: [-10, 5, 1.5, -.15, -.08, -.1], homes: [-16, 10, 4.1, 0, .22, -.35], hmito: [-14, 6, 2.1, 0, -.02, -.15], hves: [-18, 12, 1.4, -.17, .28, -.1], largest: [-9, 4, 1.0, -.16, -.07, -.08], hchan: [-8, 2, 1.3, -.15, -.12, -.1], hwork: [-12, 0, 1.7, -.1, -.45, -.1], under: [-14, -16, 2.4, 0, -.3, -.3], side: [58, 12, 3.2, 0, .05, -.5] },
    controls: [{ key: 'view', label: 'View', options: [['default', 'Whole'], ['ending', 'The ending'], ['folds', 'The folds'], ['hwork', 'The workshop'], ['side', 'From the side']] }], explore() { return {}; },
    api: () => ({ hit: rc => (UF.uGo.value > .5 ? NEAREST(set, rc, leaves.userData.at.length / 3, i => { const p = leaves.userData.at; return [p[3 * i], p[3 * i + 1], p[3 * i + 2]]; }, .045, i => ({ kind: 'leaf', i })) : null) }),
  });
};
SETS.junction.prep = () => LK.need('junction', 'garden');
