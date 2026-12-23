// A droplet of the cytosol, 104 nanometres across, packed with real molecules (src/models/closeups.py, data/crowd.bin): ribosomes on
// their messenger, proteasomes, chaperones, the enzymes that burn sugar, a microtubule and two threads of actin. crowd_mark: every
// copy of one kind (GAPDH) stays lit, the rest dims.
const CROWD_NM = 1 / 47;
SETS.crowd = function (K) {
  const set = K.newSet('crowd'), H = LK.file('crowd'); set.uTum = { value: .32 }; set.uMark = { value: 0 }; set.uRest = { value: .22 }; let n = 0, g = 0;
  for (const k of H.kinds) { const a = LK.array('crowd', k).slice(), m = a.length / 16; n += m; if (k === 'gapdh') { g = m; for (let i = 0; i < m; i++) a[16 * i + 14] = 1; } LK.mols(set, 'mols', k, a, { nm: CROWD_NM }); }
  // the messenger the ribosomes read
  const M = LK.array('crowd', 'mrna'), T = []; for (let i = 0; i + 9 < M.length / 3; i += 8) { const a = 3 * i, b = 3 * (i + 8); T.push(M[a], M[a + 1], M[a + 2], i * .013, M[b], M[b + 1], M[b + 2], .55, ...LK.rgb('#f0d24a')); } LK.threads(set, new Float32Array(T), { nm: CROWD_NM, seg: 8, wag: .5, name: 'messenger' });
  const C = (x, y, z) => [x * CROWD_NM, y * CROWD_NM, z * CROWD_NM];
  return Object.assign(set, {
    params: { crowd_a: 0, crowd_mark: 0 }, update(S) { set.uMark.value = S.crowd_mark; },
    anchors: { ribosome: C(3, -14, 46), tube: C(20, 34, 32), actin: C(34, 8, 24) }, stats: () => ({ n, kinds: H.kinds.length, marked: g }),
    cam: { default: [14, 12, 3.4, 0, 0, 0], near: [24, 6, 2.05, .10, -.12, .30], low: [-26, -8, 1.8, .05, -.30, .35] },
    controls: [{ key: 'mark', label: 'One kind lit', options: [['0', 'No'], ['1', 'GAPDH']] }, { key: 'view', label: 'View', options: [['default', 'Whole'], ['near', 'Near']] }],
    explore(c) { return { crowd_mark: c.mark === '1' ? 1 : 0 }; },
  });
};
SETS.crowd.prep = () => LK.need('crowd', 'mols');
