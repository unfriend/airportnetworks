// A droplet of the cytosol, 104 nanometres across, packed with real molecules (src/models/closeups.py, data/crowd.bin): ribosomes on
// their messenger, proteasomes, chaperones, the enzymes that burn sugar, a microtubule and two threads of actin. crowd_mark: one GRB2
// and what it touches just now stay lit, the rest dims.
const CROWD_NM = 1 / 47;
SETS.crowd = function (K) {
  const set = K.newSet('crowd'), H = LK.file('crowd'); set.uTum = { value: .32 }; set.lens = .62; set.skin = .86; set.uMark = { value: 0 }; set.uRest = { value: .16 }; const G0 = LK.array('crowd', 'grb2'); let n = 0;
  for (const k of H.kinds) { const a = LK.array('crowd', k).slice(), m = a.length / 16; n += m;
    // (the ones round GRB2, where the picture rests, in finer surfaces)
    const fine = [], far = [], F = LK.file('mols').meshes[k + '_n']; for (let i = 0; i < a.length; i += 16) (F && Math.hypot(a[i] - G0[0], a[i + 1] - G0[1], a[i + 2] - G0[2]) < 24 && Math.hypot(a[i] - 27, a[i + 1] - 21, a[i + 2] - 88) < 62 ? fine : far).push(...a.subarray(i, i + 16));
    for (const [x, s] of [[far, ''], [fine, '_n']]) if (x.length) LK.mols(set, 'mols', k + s, new Float32Array(x), { nm: CROWD_NM }); }
  // the messenger the ribosomes read
  const M = LK.array('crowd', 'mrna').slice(), T = []; for (let i = 0; i < M.length / 3; i++) { M[3 * i] += 1.3 * Math.sin(i * .52); M[3 * i + 1] += 1.3 * Math.sin(i * .43 + 1); M[3 * i + 2] += 1.3 * Math.sin(i * .47 + 2); }
  for (let i = 0; i + 1 < M.length / 3; i++) for (const f of [0, .5]) { const a = 3 * i; T.push(...[0, 1, 2].map(k => (M[a + k] + (M[a + 3 + k] - M[a + k]) * f) * CROWD_NM), .46 * CROWD_NM); }
  const nb = T.length / 4, tint = new Uint8Array(4 * nb), lit = new Uint8Array(2 * nb).fill(225), col = LK.rgb('#e6c545'); for (let i = 0; i < nb; i++) { const k = i % 2 ? .82 : 1; for (let j = 0; j < 3; j++) tint[4 * i + j] = Math.sqrt(col[j] * k) * 255; }
  LK.balls(set, { ball: new Float32Array(T), tint, light: lit }).name = 'messenger';
  const O0 = [0, 0, 0], hero = LK.array('crowd', 'grb2'), near = H.kinds.reduce((c, k) => { const a = LK.array('crowd', k); for (let i = 14; i < a.length; i += 16) if (a[i] > .5 && a[i] < .9) c++; return c; }, 0);
  const C = (x, y, z) => [x * CROWD_NM, y * CROWD_NM, z * CROWD_NM];
  return Object.assign(set, {
    params: { crowd_a: 0, crowd_mark: 0, crowd_zoom: 0 }, update(S) { LK.zoom(set, S.crowd_zoom, O0); set.uMark.value = S.crowd_mark; },
    anchors: { centre: [0, 0, 0], grb2: C(hero[0], hero[1], hero[2]), ribosome: C(3, -14, 46), tube: C(20, 34, 32), actin: C(34, 8, 24) }, stats: () => ({ n, kinds: H.kinds.length, near }),
    cam: { default: [14, 12, 3.9, 0, 0, 0], whole: [14, 12, 5.0, 0, 0, 0], near: [24, 6, 2.6, .10, -.10, .30], grb2: [15, 13, 1.22, .26, .17, .72], low: [-22, -6, 2.5, .05, -.22, .30] },
    controls: [{ key: 'mark', label: 'GRB2', options: [['0', 'Among the rest'], ['1', 'And what it touches']] }, { key: 'view', label: 'View', options: [['whole', 'Whole'], ['near', 'Near']] }],
    explore(c) { return { crowd_mark: c.mark === '1' ? 1 : 0 }; },
  });
};
SETS.crowd.prep = () => LK.need('crowd', 'mols');
