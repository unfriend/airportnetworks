// The cell (src/models/cell.py, data/cell.bin): one real sculpture, cut by one plane like a section for an electron
// microscope, its nucleus standing out of the section with a cap taken off. cell_light: its lamps (0 dark); cell_dim: how
// far everything but the rooms named is dimmed, and cell_r<place>: how much a room keeps its light then (over 1: it glows);
// cell_lid: the front of the cell, 0 closed, 1 gone: a hole opens in it and grows; cell_zoom: 0 to 1 a dive into the point cell_at (CELL_AT).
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
  // a finger twice in one shape: round, with a round tip, and with three sides for a headset's wide views, where one is a few points across
  const far3 = LK.turned([[1.3, 0], [.95, .35], [.72, .88], [0, 1.0]], 3, ['#6a4056', '#93627a', '#c598a6', '#e6c4ca']), finger = LK.turned([[1.45, 0], [1.02, .16], [.90, .55], [.84, .86], [.55, .97], [0, 1.0]], 8, ['#6a4056', '#835670', '#a87a90', '#c598a6', '#d9b3bc', '#e6c4ca']), cut8 = finger.i.length, sh = finger.p.length / 3;
  for (const k of ['p', 'n', 'c']) finger[k].push(...far3[k]); finger.i.push(...far3.i.map(i => i + sh));
  const fine = (g, on) => g.setDrawRange(on ? 0 : cut8, on ? cut8 : far3.i.length);
  const fingers = (k, o) => { const V = A(k), n = V.length / 8; return LK.show(set, new THREE.Mesh(LK.copyGeo(finger, { iP: f32(3 * n, i => V[8 * (i / 3 | 0) + i % 3]), iD: f32(3 * n, i => V[8 * (i / 3 | 0) + 3 + i % 3]), iS: f32(2 * n, i => V[8 * (i >> 1) + 6 + i % 2]), iL: light(k + 'L', n) })), LK.copies(set, Object.assign({ room: 9, bend: true }, o))); };
  const vil = fingers('villi', {}), nVil = vil.geometry.instanceCount; vil.name = 'villi';
  // the front of the cell and its fingers: a hole opens in it and grows until nothing is left of it
  const iris = { uIris: { value: new THREE.Vector4(-.12, .34, .92, -.2) }, uIrisG: { value: 0 } }, lid = LK.show(set, new THREE.Mesh(LK.geo('cell', 'lid')), LK.solid(set, { s: H.frame, iris })), lidV = fingers('lidv', { iris }); lid.name = 'lid'; lidV.name = 'lid fingers';
  const P = A('pores'), np = P.length / 7, PL = H.arrays.poresL ? light('poresL', np) : f32(2 * np, () => 1);
  const ring = LK.turned([[.86, -.10], [.90, .10], [.78, .30], [.54, .26], [.42, .02], [.05, -.08]], 16, ['#8a744c', '#c9ac6c', '#f0dca0', '#e8cf8a', '#4a3d3c', '#1a1638'], (k, n, j) => (j < 4 && k % 2 ? .90 : 1));   // (its channel dark: it is full of threads)
  LK.show(set, new THREE.Mesh(LK.copyGeo(ring, { iP: f32(3 * np, i => P[7 * (i / 3 | 0) + i % 3]), iD: f32(3 * np, i => P[7 * (i / 3 | 0) + 3 + i % 3]), iS: f32(2 * np, i => P[7 * (i >> 1) + 6]), iL: PL })), LK.copies(set, { room: 10 })).name = 'pores';
  // vesicles, and ribosomes on the sheets and in curls
  const tint = (n, col, room, v = .12) => { const o = new Uint8Array(4 * n), c = LK.rgb(col), r = K.rng(5); for (let i = 0; i < n; i++) { const k = 1 + v * (r() * 2 - 1); for (let j = 0; j < 3; j++) o[4 * i + j] = Math.min(255, Math.sqrt(c[j] * k) * 255); o[4 * i + 3] = room; } return o; };
  const ves = A('ves'), nw = ves.length / 4; LK.balls(set, { ball: ves, tint: tint(nw, '#d9c7a4', 12, .3), light: A('vesL') }).name = 'vesicles';
  const rb = A('rib'), nr = rb.length / 3, R = new Float32Array(4 * nr); for (let i = 0; i < nr; i++) { for (let j = 0; j < 3; j++) R[4 * i + j] = rb[3 * i + j] / 32767 * H.frame; R[4 * i + 3] = .0024; }
  const ribs = LK.balls(set, { ball: R, tint: tint(nr, '#e2b7b0', 0), light: A('ribL') }); ribs.name = 'ribosomes';

  const names = CELL_ROOMS.map((_, i) => 'cell_r' + i), params = { cell_a: 0, cell_light: 1, cell_dim: 0, cell_lid: 1, cell_ink: 1, cell_zoom: 0, cell_at: 0, cell_fine: 0 }; names.forEach(n => { params[n] = 0; });
  const cn = LK.V3(H.cut.slice(0, 3)), c3 = a => a.slice();
  return Object.assign(set, {
    params, H,
    update(S) {
      LK.zoom(set, S.cell_zoom, CELL_AT[Math.round(S.cell_at)] || CELL_AT[0]);
      const R = set.uRoom.value, d = clamp(S.cell_dim, 0, 1), l = clamp(S.cell_light, 0, 1); for (let i = 0; i < names.length; i++) { const w = S[names[i]]; R[i] = l * (1 - d * (1 - Math.min(w, 1)) + Math.max(w - 1, 0)); }
      const near = S.cell_fine > .5 || LK.U.uFin.value < .5; fine(vil.geometry, near); fine(lidV.geometry, near);
      ribs.geometry.setDrawRange(0, LK.U.uFin.value > .5 ? Math.round(nr * .74) : nr);   // (a headset leaves out some of the free ones, the last)
      vil.geometry.instanceCount = Math.round(nVil * (1 - .85 * clamp((S.cell_zoom - .1) * 1.6, 0, 1)));   // (fewer as the view dives past them)
      const k = clamp(S.cell_lid, 0, 1); lid.visible = lidV.visible = k < .999; set.skin = .80 - .85 * k; set.skinK = clamp((.75 - k) / .35, 0, 1);   // (closed, the lens looks at its near side)
      iris.uIris.value.w = -.2 + 2.05 * k; iris.uIrisG.value = clamp(k * 12, 0, 1);
    },
    anchors: { nucleus: c3(H.nc), golgi: c3(H.gc), centrosome: c3(H.cent), mito: [.56, -.34, .20] },
    cam: { default: [-24, 22, 3.55, 0, -.03, 0], front: [8, 20, 3.5, 0, -.03, 0], nucleus: [-38, 24, 1.75, -.18, .02, .12], golgi: [-4, 26, 1.05, .40, .06, .05], mito: [16, 34, .95, .52, -.30, .16], wall: [-62, 10, 1.5, -.75, .05, .25], back: [150, 12, 3.6, 0, 0, 0], far: [-24, 16, 4.6, 0, 0, 0], closed: [-24, 20, 4.05, 0, -.02, 0], withmap: [-14, 14, 5.7, 0, .43, 0], close: [-20, 26, 2.5, -.02, .02, .05], dive: [6, 24, 2.3, 0, 0, 0] },
    controls: [{ key: 'links', label: 'Links', options: [['all', 'All'], ['ok', 'Share a room'], ['door', 'Need a door'], ['wall', 'Hit a wall'], ['none', 'None']] },
      { key: 'room', label: 'Rooms', options: [['all', 'All'], ['1 2 10', 'Nucleus'], ['3', 'ER'], ['4 12', 'Golgi'], ['5', 'Mitochondria'], ['6 7 8', 'Lysosomes and more'], ['9', 'Outer wall']] },
      { key: 'lid', label: 'Front', options: [['1', 'Open'], ['0', 'Closed']] },
      { key: 'view', label: 'View', options: [['far', 'Whole'], ['nucleus', 'Nucleus'], ['golgi', 'Golgi'], ['mito', 'Mitochondria'], ['wall', 'Outer wall'], ['back', 'Behind']] }],
    explore(c) { const o = { cell_light: 1, cell_lid: c.lid === '0' && (c.view === 'far' || c.view === 'back') ? 0 : 1, cell_dim: c.room === 'all' ? .22 : .74 }; if (c.room !== 'all') for (const k of c.room.split(' ')) o['cell_r' + k] = 1.25; return o; },
  });
};
SETS.cell.prep = () => LK.need('cell');
