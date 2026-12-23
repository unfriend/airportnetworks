// A piece of the cell's outer wall, a sheet two lipids thick, with what is really around it (src/models/closeups.py, data/wall.bin): pumps and
// transporters in it, the crowd and two threads of actin below, sugar chains, antibodies and albumin outside. In front a receptor, EGFR:
// outside its two halves with the signal, EGF, in their grip (PDB 3NJP), two threads through the sheet, below its pair of enzymes (2GS6)
// and its loose tails (the threads and tails drawn by hand). GRB2 (1GRI) comes and takes a tail with its middle hand: wall_dock; SOS with RAS
// (1XD2) comes to GRB2: wall_sos. wall_solo: GRB2 alone in the crowd; wall_turn: partners take turns at its hands (0 to 3).
const WALL_NM = 1 / 22;
SETS.wall = function (K) {
  const { clamp, lerp } = K, nm = WALL_NM, set = K.newSet('wall'), H = LK.file('wall'), X = LK.array('wall', 'lipid'), XL = LK.array('wall', 'lipidL'), n = X.length / 4, r = K.rng(9), Q = a => new THREE.Quaternion(a[0], a[1], a[2], a[3]); set.uTum = { value: .16 }; set.uMark = { value: 0 }; set.uRest = { value: .34 }; set.lens = .75;
  // the lipids: their heads as balls, and the two tails of those that can be seen from the side
  const B = new Float32Array(4 * n), C = new Uint8Array(4 * n), L = new Uint8Array(2 * n), kinds = ['#e8a07c', '#e8b48c', '#d98f86', '#ecc79a'].map(h => LK.rgb(h).map(v => Math.sqrt(v) * 255)), inn = ['#8fa6dc', '#9fb6e4', '#8c96d2', '#b0bfe8'].map(h => LK.rgb(h).map(v => Math.sqrt(v) * 255));
  for (let i = 0; i < n; i++) { const p = X[4 * i + 3], top = p > 0, k = Math.abs(p); B.set([X[4 * i] * nm, (X[4 * i + 1] + .20 * Math.sin(k * 40)) * nm, X[4 * i + 2] * nm, (.405 + .10 * (k * 7.3 % 1)) * nm], 4 * i); C.set([...(top ? kinds : inn)[Math.floor(k * 3.99)], 0], 4 * i); L.set([XL[2 * i], XL[2 * i + 1]], 2 * i); }
  const heads = LK.balls(set, { ball: B, tint: C, light: L }); heads.name = 'heads';
  const T = [], tc = LK.rgb('#f1dfb4'); for (let i = 0; i < H.edge; i++) { const s = X[4 * i + 3] > 0 ? 1 : -1; for (const d of [-.19, .19]) T.push(X[4 * i] + d, X[4 * i + 1] - .25 * s, X[4 * i + 2], r(), X[4 * i] + d * 1.6 + (r() - .5) * .5, X[4 * i + 1] - 1.87 * s, X[4 * i + 2] + (r() - .5) * .4, .115, ...tc); } LK.threads(set, new Float32Array(T), { nm, seg: 6, wag: .75, name: 'tails' });
  // what stands in the sheet, below it and outside
  const crowd = H.kinds.map(k => LK.mols(set, 'mols', k, LK.array('wall', k), { nm }));
  // the sugar chains: a bead a sugar, along a bent way from the root to the end
  { const S = LK.array('wall', 'sugar'), b = [], c = [], l = []; for (let i = 0; i < S.length; i += 11) { const d = [0, 1, 2].map(k => S[i + 4 + k] - S[i + k]), len = Math.hypot(...d), m = Math.max(2, Math.round(len / .40)), w = [r() - .5, r() - .5, r() - .5].map(x => x * len * .55), q = 1 + (r() - .5) * .22; for (let j = 1; j <= m; j++) { const t = j / m, u = 4 * t * (1 - t), z = .9 + .2 * r(); b.push(...[0, 1, 2].map(k => (S[i + k] + d[k] * t + w[k] * u) * nm), S[i + 7] * 1.42 * z * nm); c.push(...[8, 9, 10].map(k => Math.min(255, Math.sqrt(S[i + k] * q * z) * 255)), 0); l.push(225, 235); } }
    LK.balls(set, { ball: new Float32Array(b), tint: new Uint8Array(c), light: new Uint8Array(l) }).name = 'sugar'; }
  // the receptor: two threads through the sheet, two loose tails; the first ends where GRB2 takes it
  const g = LK.geo('wall', 'helix'), helix = LK.show(set, new THREE.Mesh(g), LK.solid(set, { s: g.userData.s * nm, off: { value: LK.V3(g.userData.c.map(v => v * nm)) } })), blue = LK.rgb('#86a5e6'); helix.name = 'helices';
  const tail = H.tails.map((a, i) => LK.threads(set, new Float32Array([a[0], a[1], a[2], a[3], a[4], a[5], a[6], a[7], ...blue]), { nm, seg: 30, wag: i ? .8 : .55, pin: i ? 0 : 1, cap: true, name: 'loose tail' }));
  // the phosphates the enzymes put on the tails, larger than they are (GRB2 takes one of them): they ride on the threads' own way (THR_V)
  const PH = [[0, .30], [0, .985], [1, .34], [1, .72]], pa = new Float32Array(4 * PH.length), phos = LK.balls(set, { ball: pa, tint: new Uint8Array(PH.flatMap(() => [255, 214, 120, 0])), light: new Uint8Array(2 * PH.length).fill(255), glow: .5 }); phos.name = 'phosphates';
  const PW = PH.map(([i, x]) => { const a = H.tails[i], k = i ? .8 * x * (1.15 - .4 * x) : .55 * 2.6 * x * (1 - x), s = a[3] * 6.2832; return { x, s, l: Math.hypot(a[4] - a[0], a[5] - a[1], a[6] - a[2]) * k, p: [0, 1, 2].map(q => a[q] + (a[4 + q] - a[q]) * x) }; });
  function ride(t) { for (let j = 0; j < PW.length; j++) { const { x, s, l, p } = PW[j], o = 4 * j; pa[o] = (p[0] + l * (Math.sin(x * 5.1 + s * 3 + t * .50) * .26 + Math.sin(x * 13 + s * 11 - t * .9) * .09)) * nm; pa[o + 1] = (p[1] + l * (Math.sin(x * 4.3 + s * 5 - t * .43) * .26 + Math.sin(x * 11.7 + s * 2 + t * .8) * .09)) * nm; pa[o + 2] = (p[2] + l * (Math.sin(x * 5.7 + s * 7 + t * .47) * .26 + Math.sin(x * 14.3 + s * 13 + t * .7) * .09)) * nm; pa[o + 3] = .40 * nm; } }
  // who comes: GRB2 and its partners, moved by hand, each with the loose end it is held by
  const one = (k, q, m = .7) => LK.mols(set, 'mols', k, new Float32Array(LK.row([0, 0, 0], q, 1, m, .4)), { nm, live: true, tum: .05 }), DOCK = H.grb2.slice(0, 3), QG = Q(H.grb2.slice(3)), QS = Q(H.sos.slice(3)), SP = H.sos.slice(0, 3), SOLO = [-6, -19, 9], v = LK.V3([0, 0, 0]);
  const QA = new THREE.Quaternion().setFromUnitVectors(LK.V3(H.at.grb2.sh2).applyQuaternion(QG).normalize(), LK.V3([-.80, -.58, .12]).normalize()).multiply(QG);
  const grb = one('grb2', QG, 1), sos = one('sos', QS, .7), shp = one('shp2', new THREE.Quaternion().setFromEuler(new THREE.Euler(.5, 0, .8))), cbl = one('cbl', new THREE.Quaternion().setFromEuler(new THREE.Euler(1.1, .4, 0))), who = [grb, sos, shp, cbl];
  const cord = (m, c) => { const t = LK.threads(set, new Float32Array([0, 0, 0, .37, 0, 0, 0, .18, ...LK.rgb(c)]), { nm, seg: 20, wag: .8, pin: 1, name: 'cord' }); return t; }, cords = [cord(sos, '#e0a0cc'), cord(shp, '#f2ab9a'), cord(cbl, '#94d2e0')], anch = LK.threads(set, new Float32Array(H.anchors.flatMap((a, i) => [a[0], a[1], a[2], .2 + i * .4, a[3], a[4], a[5], .22, ...LK.rgb('#9fd89a')])), { nm, seg: 14, wag: .5, pin: 1, name: 'RAS anchors' });
  const put = (m, x, y, z, on, q) => { const b = m.userData.ib, a = b.array; a[0] = x; a[1] = y; a[2] = z; if (q) { a[4] = q.x; a[5] = q.y; a[6] = q.z; a[7] = q.w; } b.needsUpdate = true; m.visible = on; }, ez = x => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
  // the cord from a partner (its own point p) to GRB2's hand (its own point h), taken up as it arrives (s)
  const tie = (c, m, p, h, s, on) => { const a = c.userData.ib.array, b = m.userData.ib.array, g2 = grb.userData.ib.array, q1 = new_(b), A = v.set(p[0], p[1], p[2]).applyQuaternion(q1), x = b[0] + A.x, y = b[1] + A.y, z = b[2] + A.z; v.set(h[0], h[1], h[2]).applyQuaternion(new_(g2)); a[0] = x; a[1] = y; a[2] = z; a[4] = lerp(x + 2.5, g2[0] + v.x, s); a[5] = lerp(y - 2.5, g2[1] + v.y, s); a[6] = lerp(z + 1, g2[2] + v.z, s); c.userData.ib.needsUpdate = true; c.visible = on; }, tq = new THREE.Quaternion(), new_ = b => tq.set(b[4], b[5], b[6], b[7]);
  const O0 = [0, 0, 0], SO = SOLO.map(x => x * nm), at = (x, y, z) => [x * nm, y * nm, z * nm], live = m => () => { const a = m.userData.ib.array; return [a[0] * nm, a[1] * nm, a[2] * nm]; }, HG = H.at.grb2, own = ['egfr', 'kinase'], mine = crowd.filter(m => own.includes(m.name));
  // (a partner's place beside GRB2 when it stands alone: out along the hand that holds it)
  const out = (h, d) => { v.set(h[0], h[1], h[2]).applyQuaternion(QA).normalize(); return [SOLO[0] + v.x * d, SOLO[1] + v.y * d, SOLO[2] + v.z * d]; }, P_SOS = out(HG.sh3n, 9.4), P_CBL = out(HG.sh3n, 7.4), P_SHP = out(HG.sh2, 7.6);
  return Object.assign(set, {
    params: { wall_a: 0, wall_dock: 0, wall_sos: 0, wall_solo: 0, wall_turn: 0, wall_zoom: 0 },
    update(S, t) {
      const solo = S.wall_solo > .5; LK.zoom(set, S.wall_zoom, solo ? SO : O0); set.uMark.value = solo ? 1 : .45;
      const d = ez(S.wall_dock), bob = .22 * Math.sin(t * .9), u = S.wall_turn; for (const m of mine) m.visible = !solo; helix.visible = tail[0].visible = tail[1].visible = phos.visible = !solo; if (!solo) { ride(t % 5000); phos.geometry.attributes.aBall.needsUpdate = true; }
      if (solo) put(grb, SOLO[0], SOLO[1] + bob, SOLO[2], true, QA); else put(grb, lerp(-34, DOCK[0], d), lerp(-23, DOCK[1], d) + bob * (1 - d), lerp(20, DOCK[2], d), S.wall_dock > .002, QG);
      const near = (a, b) => ez((u - a) / .28) * (1 - ez((u - b) / .28)), s = solo ? near(0, .85) : ez(S.wall_sos), c = solo ? near(1, 1.85) : 0, p = solo ? near(.45, 2.6) : 0;
      const A = solo ? P_SOS : SP; put(sos, lerp(A[0] + (solo ? 22 : -24), A[0], s), lerp(A[1] - 12, A[1], s) + bob * .6, lerp(A[2] + 10, A[2], s), s > .004); put(cbl, lerp(P_CBL[0] + 24, P_CBL[0], c), lerp(P_CBL[1] + 9, P_CBL[1], c) + bob * .7, lerp(P_CBL[2] + 4, P_CBL[2], c), c > .004); put(shp, lerp(P_SHP[0] - 24, P_SHP[0], p), lerp(P_SHP[1] - 8, P_SHP[1], p) + bob * .8, lerp(P_SHP[2] + 8, P_SHP[2], p), p > .004);
      tie(cords[0], sos, H.at.sos.end, HG.sh3n, ez(s * 1.6 - .6), s > .004); tie(cords[1], shp, H.at.shp2.sh3, HG.sh2, ez(p * 1.6 - .6), p > .004); tie(cords[2], cbl, O0, HG.sh3n, ez(c * 1.6 - .6), c > .004); anch.visible = !solo && s > .97;
    },
    anchors: { outside: at(5, 12, 1), wall: at(11, 2, 6), inside: at(4, -8, 2), pump: at(-22, 4, -10), grb2: live(grb), sos: live(sos), shp2: live(shp), cbl: live(cbl) },
    cam: { default: [14, 7, 3.4, -.04, .02, 0], whole: [14, 9, 4.4, -.04, .02, 0], outside: [24, 13, 2.1, 0, .42, 0], inside: [8, -3, 2.0, -.34, -.50, .15], solo: [16, 5, 1.35, ...at(...SOLO)], trio: [12, 6, 1.75, ...at(...SOLO)], low: [10, 3, 1.35, .30, .02, .30] },
    controls: [{ key: 'dock', label: 'GRB2', options: [['0', 'Away'], ['1', 'At the tail'], ['2', 'With SOS']] }, { key: 'view', label: 'View', options: [['whole', 'Whole'], ['outside', 'Outside'], ['inside', 'Inside']] }],
    explore(c) { return { wall_dock: +c.dock > 0 ? 1 : 0, wall_sos: +c.dock > 1 ? 1 : 0, wall_solo: 0 }; },
  });
};
SETS.wall.prep = () => LK.need('wall', 'mols');
