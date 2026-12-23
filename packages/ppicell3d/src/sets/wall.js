// A patch of the cell's outer wall, a sheet two lipids thick (src/models/closeups.py, data/wall.bin), with a receptor through it: EGFR, outside
// its two halves with the signal, EGF, in their grip (PDB 3NJP), inside its enzyme halves (2GS6), between them two helices and, below, its
// loose tails (drawn by hand). GRB2 (1GRI), its three hands in three colours, comes to a tail: wall_dock; SOS with RAS (1XD2)
// to GRB2: wall_sos. wall_solo: GRB2 alone; wall_turn: partners take turns at its hands (0 to 3).
const WALL_NM = 1 / 17;
SETS.wall = function (K) {
  const { clamp, lerp, prog } = K, nm = WALL_NM, set = K.newSet('wall'), H = LK.file('wall'), X = LK.array('wall', 'lipid'), n = X.length / 4, r = K.rng(9), Q = (x, y, z, w) => new THREE.Quaternion(x, y, z, w).normalize(), E = (x, y, z) => new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z)); set.uTum = { value: .10 };
  // the lipids: their heads as balls, and the two tails of those that can be seen from the side
  const B = new Float32Array(4 * n), C = new Uint8Array(4 * n), L = new Uint8Array(2 * n), kinds = ['#e8a07c', '#e8b48c', '#d98f86', '#ecc79a'].map(h => LK.rgb(h).map(v => Math.sqrt(v) * 255)), inn = ['#8fa6dc', '#9fb6e4', '#8c96d2', '#b0bfe8'].map(h => LK.rgb(h).map(v => Math.sqrt(v) * 255));
  for (let i = 0; i < n; i++) { const top = X[4 * i + 1] > 0; B.set([X[4 * i] * nm, (X[4 * i + 1] + (top ? 1 : -1) * .10 * Math.sin(X[4 * i + 3] * 40)) * nm, X[4 * i + 2] * nm, .43 * nm], 4 * i); C.set([...(top ? kinds : inn)[Math.floor(X[4 * i + 3] * 3.99)], 0], 4 * i); L.set([225, top ? 255 : 60], 2 * i); }
  const heads = LK.balls(set, { ball: B, tint: C, light: L }); heads.name = 'heads';
  const T = [], tc = LK.rgb('#f1dfb4'), nt = Math.min(n, Math.round(H.edge * 2.3)); for (let i = 0; i < nt; i++) { const s = X[4 * i + 1] > 0 ? 1 : -1; for (const d of [-.19, .19]) T.push(X[4 * i] + d, X[4 * i + 1] - .25 * s, X[4 * i + 2], r(), X[4 * i] + d * 1.6 + (r() - .5) * .5, .08 * s, X[4 * i + 2] + (r() - .5) * .4, .115, ...tc); } LK.threads(set, new Float32Array(T), { nm, seg: 6, wag: .75, name: 'tails' });
  // the receptor
  const foot = LK.file('mols').info.egfr.foot, one = (k, p, q, g = 1) => LK.mols(set, 'mols', k, new Float32Array(LK.row(p, q, g, 0, .4)), { nm, live: true, tum: .10 }), stand = E(-Math.PI / 2, 0, 0);
  const outer = one('egfr', [0, 2.6 - foot, 0], stand), inner = one('kinase', [0, -8.2, 0], E(.3, .5, 1.5));
  const helix = []; for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const y0 = 3.2 - i * 2.1, y1 = y0 - 2.4; helix.push(s * (.75 - i * .1), y0, s * .3, .5, s * (.65 - i * .1), y1, s * .3, .62, ...LK.rgb('#7f9fe0')); } for (const s of [-1, 1]) helix.push(s * .45, -2.9, s * .3, .3, s * 1.6, -5.4, s * .6, .30, ...LK.rgb('#7f9fe0')); LK.threads(set, new Float32Array(helix), { nm, seg: 6, wag: .05, name: 'helices' });
  const tail = []; [[-3.0, -10.5, 1.2, -9.5, -15.4, 5.0], [3.2, -9.8, 1.5, 10.5, -14.2, 4.0]].forEach((a, i) => tail.push(a[0], a[1], a[2], .2 + i * .37, a[3], a[4], a[5], .26, ...LK.rgb('#86a5e6'))); LK.threads(set, new Float32Array(tail), { nm, seg: 26, wag: .55, name: 'tails of the receptor' });
  // who comes: GRB2 and its partners, moved by hand
  const DOCK = [-10.0, -17.0, 5.2], SOLO = [0, -2, 0], q0 = E(.4, .6, .2), grb = one('grb2', DOCK, q0), sos = one('sos', DOCK, E(.2, 1.1, .3)), shp = one('shp2', DOCK, E(.5, 0, .8)), cbl = one('cbl', DOCK, E(1.1, .4, 0)), all = [heads, ...set.group.children.filter(m => m !== heads && ![grb, sos, shp, cbl].includes(m))];
  const move = (m, x, y, z, a) => { const b = m.userData.ib; b.array[0] = x; b.array[1] = y; b.array[2] = z; b.needsUpdate = true; m.visible = a; }, ez = x => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
  const O0 = [0, 0, 0];
  return Object.assign(set, {
    params: { wall_a: 0, wall_dock: 0, wall_sos: 0, wall_solo: 0, wall_turn: 0, wall_zoom: 0 },
    update(S, t) {
      LK.zoom(set, S.wall_zoom, O0);
      const solo = S.wall_solo > .5, d = ez(S.wall_dock), bob = .25 * Math.sin(t * .9); for (const m of all) m.visible = !solo;
      const gx = solo ? SOLO[0] : lerp(-27, DOCK[0], d), gy = solo ? SOLO[1] : lerp(-21, DOCK[1], d), gz = solo ? SOLO[2] : lerp(16, DOCK[2], d); move(grb, gx, gy + bob, gz, solo || S.wall_dock > .002);
      const u = S.wall_turn, near = (a, b) => ez((u - a) / .28) * (1 - ez((u - b) / .28)), s = solo ? near(0, .85) : ez(S.wall_sos), c = solo ? near(1, 1.85) : 0, p = solo ? near(.45, 2.6) : 0;
      move(sos, lerp(gx + 26, gx + 5.6, s), lerp(gy - 9, gy + 3.6, s) + bob, lerp(gz + 9, gz + .6, s), s > .004); move(cbl, lerp(gx + 24, gx + 5.4, c), lerp(gy + 14, gy + 3.8, c) + bob, lerp(gz - 6, gz + .4, c), c > .004); move(shp, lerp(gx - 25, gx - 6.0, p), lerp(gy - 10, gy - 2.6, p) + bob, lerp(gz + 8, gz + .5, p), p > .004);
    },
    anchors: { outside: [0, 11 * nm, 0], wall: [-14 * nm, 0, 9 * nm], inside: [2 * nm, -9 * nm, 0], grb2: () => { const a = grb.userData.ib.array; return [a[0] * nm, a[1] * nm, a[2] * nm]; }, sos: () => { const a = sos.userData.ib.array; return [a[0] * nm, a[1] * nm, a[2] * nm]; }, shp2: () => { const a = shp.userData.ib.array; return [a[0] * nm, a[1] * nm, a[2] * nm]; }, cbl: () => { const a = cbl.userData.ib.array; return [a[0] * nm, a[1] * nm, a[2] * nm]; } },
    cam: { default: [16, 10, 4.0, 0, -.05, 0], outside: [24, 18, 2.6, 0, .42, 0], inside: [10, -6, 2.4, -.25, -.72, .1], solo: [18, 10, 1.7, 0, -.1, 0], trio: [14, 8, 2.7, .02, -.08, 0], low: [12, 4, 2.9, 0, .02, .1] },
    controls: [{ key: 'dock', label: 'GRB2', options: [['0', 'Away'], ['1', 'At the tail'], ['2', 'With SOS']] }, { key: 'view', label: 'View', options: [['default', 'Whole'], ['outside', 'Outside'], ['inside', 'Inside']] }],
    explore(c) { return { wall_dock: +c.dock > 0 ? 1 : 0, wall_sos: +c.dock > 1 ? 1 : 0, wall_solo: 0 }; },
  });
};
SETS.wall.prep = () => LK.need('wall', 'mols');
