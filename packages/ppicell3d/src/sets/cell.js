// The cell (src/models/cell.py, data/cell.bin): one real sculpture, cut by one plane like a section for an electron
// microscope, its nucleus standing out of the section with a cap taken off. cell_light: its lamps (0 dark); cell_dim: how
// far everything but the rooms named is dimmed, and cell_r<place>: how much a room keeps its light then (over 1: it glows);
// cell_lid: the front of the cell, 0 on, 1 lifted off and gone; cell_zoom: 0 to 1 a dive into the point cell_at (CELL_AT).
const CELL_ROOMS = ['cytosol', 'nucleus', 'nucleolus', 'er', 'golgi', 'mito', 'lyso', 'endo', 'perox', 'pm', 'envelope', 'threads', 'vesicles', 'fat'];
const CELL_AT = [[.30, .30, .02], [-.86, .02, .36], [.035, .10, .30], [.02, .16, .28]];   // the cytosol, the outer wall, a pore of the nucleus, GRB2
SETS.cell = function (K) {
  const { clamp, lerp } = K, set = K.newSet('cell'), H = LK.file('cell'), A = k => LK.array('cell', k);
  set.uRoom = { value: new Float32Array(16).fill(1) };
  const mesh = {}, make = LK.solid(set, { s: H.frame }), all = Object.keys(H.meshes).filter(k => k !== 'lid');
  const plain = make(false), soft = make(true);
  for (const k of ['chrom', 'nucleolus', 'golgi', 'mito', 'small', 'er', 'env', 'mts', 'pm']) if (H.meshes[k]) { mesh[k] = LK.show(set, new THREE.Mesh(LK.geo('cell', k)), s => (s ? soft : plain)); mesh[k].name = k; }
  // microvilli and the pores' rings: copies
  const f32 = (n, f) => { const o = new Float32Array(n); for (let i = 0; i < n; i++) o[i] = f(i); return o; }, light = (k, n) => { const a = A(k); return f32(2 * n, i => a[i] / 255); };
  const finger = LK.turned([[.9, 0], [1, .3], [.86, .92], [0, 1.0]], 5, '#b98892'), fingers = (k, o) => { const V = A(k), n = V.length / 8; return LK.show(set, new THREE.Mesh(LK.copyGeo(finger, { iP: f32(3 * n, i => V[8 * (i / 3 | 0) + i % 3]), iD: f32(3 * n, i => V[8 * (i / 3 | 0) + 3 + i % 3]), iS: f32(2 * n, i => V[8 * (i >> 1) + 6 + i % 2]), iL: light(k + 'L', n) })), LK.copies(set, Object.assign({ room: 9, bend: true }, o))); };
  fingers('villi', {}).name = 'villi';
  // the front of the cell, lifted off: drawn dissolving whenever it is away from its place
  let lid = null; const lidA = { value: 1 }, lidOff = { value: LK.V3([0, 0, 0]) };
  if (H.meshes.lid) { const mk = s => { const m = LK.solid(set, { s: H.frame, off: lidOff })(s); m.uniforms.uA = lidA; return m; }; lid = new THREE.Mesh(LK.geo('cell', 'lid')); lid.name = 'lid'; lid.frustumCulled = false; const a = mk(false), b = mk(true); lid.material = a; lid.userData.alt = [b]; lid.userData.two = [a, b]; set.group.add(lid); }
  const lidV = fingers('lidv', { off: lidOff }); lidV.name = 'lid fingers'; set.swap.pop(); { const two = [lidV.material, lidV.userData.alt[0]]; for (const m of two) m.uniforms.uA = lidA; lidV.userData.two = two; }
  const P = A('pores'), np = P.length / 7, PL = H.arrays.poresL ? light('poresL', np) : f32(2 * np, () => 1);
  const ring = LK.turned([[.86, -.10], [.90, .10], [.78, .30], [.54, .26], [.42, .02]], 16, ['#8a744c', '#c9ac6c', '#f0dca0', '#e8cf8a', '#6d5a3c'], (k, n, j) => (j < 4 && k % 2 ? .90 : 1));
  LK.show(set, new THREE.Mesh(LK.copyGeo(ring, { iP: f32(3 * np, i => P[7 * (i / 3 | 0) + i % 3]), iD: f32(3 * np, i => P[7 * (i / 3 | 0) + 3 + i % 3]), iS: f32(2 * np, i => P[7 * (i >> 1) + 6]), iL: PL })), LK.copies(set, { room: 10 })).name = 'pores';
  // vesicles, and ribosomes on the sheets and in curls
  const tint = (n, col, room, v = .12) => { const o = new Uint8Array(4 * n), c = LK.rgb(col), r = K.rng(5); for (let i = 0; i < n; i++) { const k = 1 + v * (r() * 2 - 1); for (let j = 0; j < 3; j++) o[4 * i + j] = Math.min(255, Math.sqrt(c[j] * k) * 255); o[4 * i + 3] = room; } return o; };
  const ves = A('ves'), nw = ves.length / 4; LK.balls(set, { ball: ves, tint: tint(nw, '#d9c7a4', 12, .3), light: A('vesL') }).name = 'vesicles';
  const rb = A('rib'), nr = rb.length / 3, R = new Float32Array(4 * nr); for (let i = 0; i < nr; i++) { for (let j = 0; j < 3; j++) R[4 * i + j] = rb[3 * i + j] / 32767 * H.frame; R[4 * i + 3] = .0024; }
  LK.balls(set, { ball: R, tint: tint(nr, '#e2b7b0', 0), light: A('ribL') }).name = 'ribosomes';

  const names = CELL_ROOMS.map((_, i) => 'cell_r' + i), params = { cell_a: 0, cell_light: 1, cell_dim: 0, cell_lid: 1, cell_ink: 1, cell_zoom: 0, cell_at: 0 }; names.forEach(n => { params[n] = 0; });
  const cn = LK.V3(H.cut.slice(0, 3)), c3 = a => a.slice();
  return Object.assign(set, {
    params, H,
    update(S) {
      LK.zoom(set, S.cell_zoom, CELL_AT[Math.round(S.cell_at)] || CELL_AT[0]);
      const R = set.uRoom.value, d = clamp(S.cell_dim, 0, 1), l = clamp(S.cell_light, 0, 1); for (let i = 0; i < names.length; i++) { const w = S[names[i]]; R[i] = l * (1 - d * (1 - Math.min(w, 1)) + Math.max(w - 1, 0)); }
      if (lid) { const k = clamp(S.cell_lid, 0, 1), e = k * k * (3 - 2 * k); lid.visible = k < .999; lidA.value = set.uA.value * (1 - clamp((k - .45) / .55, 0, 1)); lidOff.value.copy(cn).multiplyScalar(e * .95); lidOff.value.y += .22 * e * e; for (const m of [lid, lidV]) { m.visible = lid.visible; m.material = m.userData.two[lidA.value < .995 ? 1 : 0]; } }
    },
    anchors: { nucleus: c3(H.nc), golgi: c3(H.gc), centrosome: c3(H.cent), mito: [.56, -.34, .20] },
    cam: { default: [-24, 22, 3.55, 0, -.03, 0], front: [8, 20, 3.5, 0, -.03, 0], nucleus: [-38, 24, 1.75, -.18, .02, .12], golgi: [-4, 26, 1.05, .40, .06, .05], mito: [16, 34, .95, .52, -.30, .16], wall: [-62, 10, 1.5, -.75, .05, .25], back: [150, 12, 3.6, 0, 0, 0], far: [-24, 16, 4.3, 0, 0, 0], withmap: [-14, 14, 4.6, 0, .34, 0], close: [-20, 26, 2.5, -.02, .02, .05], dive: [6, 24, 2.3, 0, 0, 0] },
    controls: [{ key: 'view', label: 'View', options: [['default', 'Whole'], ['nucleus', 'Nucleus'], ['golgi', 'Golgi'], ['mito', 'Mitochondria'], ['wall', 'Membrane']] }],
    explore() { return { cell_light: 1, cell_lid: 1 }; },
  });
};
SETS.cell.prep = () => LK.need('cell');
