// The net of the heart's cells as a network, and the beat that runs through it (lw -3.05 to -4.35): a ball on the nucleus of each cell of the upper sheet, a thread through every seam two cells share, both where the drawn net has them (models/ht_net.py --joints writes
// them from the very threads that net is grown from: data/ht_joints.bin). A beat begins in our own cell, or in the one that is chosen, and jumps from cell to cell over the seams: NETMAP.wave goes through this very net, NETMAP.BEAT has the measured speed and how much
// slower than life it is shown. What has not been reached is cool and still; the front is a white spark; what it has reached stays warm until the muscle has drawn together. Then all is still, and the next one begins.
// The muscle follows: while the network is on, its own beat (HT.beat, flesh.js) is this one: one pull, once the wave is through (HT.wave.pull). A function of the time and of what is chosen; only for whoever chooses, it begins at once.
//   net_sel 'beat:31'   the cell it begins in (its number in the file: 0 is our own)
//   the drawn flesh glows with it: HT.net.beat (ht_net.js), a picture of the net from above in which each cell's own patch holds how far the wave has to go to it
SETS.net_beat = function (K) { const g = SETS.net_beat.bits(K); let r; do r = g.next(); while (!r.done); return r.value; };
SETS.net_beat.world = Object.assign({}, SETS.ht_wall.world, { lw: [-2.95, -3.05, -4.3, -4.45] });
SETS.net_beat.prep = () => FLESH.file('ht_joints').prep();
SETS.net_beat.bits = function* (K) {
  const { THREE } = K, set = K.newSet('net_beat'), L = TRIP.level(set, SETS.net_beat.world), F = FLESH.file('ht_joints'), q = F.meta.q, n = F.meta.cells, m = F.meta.joints, U = NETKIT.uni(), sm = FLESH.smooth, B = NETMAP.BEAT, PACE = 1e6 * B.speed / B.slow;      // (PACE: thousandths of a millimetre a second, as shown)
  const D = { cell: Float32Array.from(F.arr('cell'), v => v * q), pair: F.arr('pair'), way: Float32Array.from(F.arr('way'), v => v * q) };
  // (as the net is bent, sets/ht_net.js: on the round back of its bundle)
  const PIT = FLESH.file('ht_pit').meta, BOW = PIT.bend.map(v => v * 1e-3), HUMP = PIT.hump, bent = (x, y, z) => { const v = Math.min(Math.abs(y) * 1e-3, .985); return z + BOW[0] * x * x + BOW[1] * x * y + BOW[2] * y * y - HUMP[0] * 1e3 * (1 - Math.pow(1 - Math.pow(v, HUMP[1]), 1 / HUMP[1])); };
  for (const A of [D.cell, D.way]) for (let i = 0; i < A.length; i += 3) A[i + 2] = bent(A[i], A[i + 1], A[i + 2]);
  const pos = D.cell, V = i => [pos[3 * i], pos[3 * i + 1], pos[3 * i + 2]], deg = new Uint8Array(n); for (let j = 0; j < 2 * m; j++) deg[D.pair[j]]++; yield true;
  FX.of(set).fog(5.5, .03);
  // uBeat: how far the front of this beat has come, how much of what it has reached is awake still, how fast it goes; and how much the muscle is let glow
  const uBeat = { value: new THREE.Vector4(-1, 0, PACE, 1) }, more = { uBeat }, COOL = '#86b9d6', HEAD = `uniform vec4 uBeat; vec2 nbAge(float way) { float a = (uBeat.x - way) / uBeat.z; return a < 0.0 ? vec2(0.0) : vec2(exp(-a * 5.0), smoothstep(0.0, 0.05, a)) * uBeat.y; }\n`, FRONT = 13;
  const LIT = 'col = mix(col, vec3(0.42, 0.035, 0.012), smoothstep(0.0, 0.35, g9.y)); col = mix(col, vec3(1.0, 0.22, 0.025), smoothstep(0.25, 1.0, g9.y)); col = mix(col, vec3(1.0, 0.90, 0.66), g9.x);', RIM = 'more *= 1.0 - smoothstep(0.70, 1.0, length(PLACE * vec2(1.0 / 950.0, 1.0 / 660.0)));';
  const pe = NETKIT.pearls(set, n, U, { uniforms: more, head: HEAD, key: .95, shine: .55, lit: .8, move: `${RIM.replace('PLACE', 'iPos.xy')} vec2 g9 = nbAge(dot(iAux.zw, vec2(6528.0, 25.5))); ${LIT} lit = max(lit, max(0.40 * g9.y, 1.5 * g9.x)); r *= uNetB.y * (1.0 + 0.22 * g9.y + 0.55 * g9.x);`, last: `D += F * (${FRONT}.0 * length(W[0].xyz));` });
  for (let i = 0; i < n; i++) NETKIT.pearl(pe, i, V(i), i ? 4.6 : 7, FX.lin(i ? COOL : '#f3f6ff'), i ? .22 : .7, .02 + .5 * Math.min(1, Math.hypot(pos[3 * i], pos[3 * i + 1]) / 700)); yield true;
  // (each thread in four pieces: from the nucleus along the arm, over the seam, along the other's arm)
  const P4 = 4, th = NETKIT.silk(set, P4 * m, U, { sub: 3, mid: true, base: .55, sheen: .5, lit: .9, uniforms: more, head: HEAD, move: `${RIM.replace('PLACE', 'iA.xy')} float l9 = distance(A, B), g8 = min(dot(iMid.xy, vec2(6528.0, 25.5)) + k * l9, dot(iMid.zw, vec2(6528.0, 25.5)) + (1.0 - k) * l9); vec2 g9 = nbAge(g8); ${LIT} light = max(light, max(0.30 * g9.y, 1.4 * g9.x)); wa *= 1.0 + 0.35 * g9.y + 0.9 * g9.x; wb *= 1.0 + 0.35 * g9.y + 0.9 * g9.x;`, last: `D = P + V * (${FRONT - 2}.0 * sc);` });
  { let k = 0; const c = FX.lin(COOL).map(v => v * .8); for (let j = 0; j < m; j++) { const [a, b] = [D.pair[2 * j], D.pair[2 * j + 1]], w = i => [D.way[9 * j + i], D.way[9 * j + i + 1], D.way[9 * j + i + 2] + .6], pts = [V(a), w(0), w(3), w(6), V(b)], mid = Math.hypot(w(3)[0], w(3)[1]) / 700; k = NETKIT.lay(th, k, { pts, w: 1.15, col: c, light: .16, when: .02 + .5 * Math.min(1, mid), seed: 0 }); if (j % 200 === 199) yield true; } }
  const inner = new THREE.Group(); inner.matrixAutoUpdate = false; inner.add(th, pe); L.g.add(inner); const near = r => { let i = 0; while (i < n && Math.hypot(pos[3 * i] - pos[0], pos[3 * i + 1] - pos[1]) < r) i++; return i; }, upTo = new Uint32Array(n + 1); { let j = 0; for (let i = 0; i <= n; i++) { while (j < m && Math.max(D.pair[2 * j], D.pair[2 * j + 1]) < i) j++; upTo[i] = j; } }      // (cells and joints lie in the file by how far from our own: near to it only so many are drawn)
  yield true;
  // the same from above for the drawn flesh (ht_net.js): which piece of which thread lies nearest to each spot of the picture, and how far along it; what the wave has to go to it is then two sums a spot
  const G = HT.net.beat, [HX, HY] = G.size, TX = 400, TY = 280, SX = TX / (2 * HX), SY = TY / (2 * HY), WIDE = 15, seg = new Int16Array(TX * TY).fill(-1), part = new Uint8Array(TX * TY), LEN = new Float32Array(4 * m), WAY = new Float32Array(8 * m); { const best = new Float32Array(TX * TY).fill(WIDE * WIDE);
    for (let j = 0; j < m; j++) { const p = [V(D.pair[2 * j]), D.way.subarray(9 * j, 9 * j + 3), D.way.subarray(9 * j + 3, 9 * j + 6), D.way.subarray(9 * j + 6, 9 * j + 9), V(D.pair[2 * j + 1])];
      for (let k = 0; k < 4; k++) { const [x0, y0, z0] = p[k], x1 = p[k + 1][0], y1 = p[k + 1][1], dx = x1 - x0, dy = y1 - y0, l = dx * dx + dy * dy || 1, i0 = Math.max(0, Math.ceil((Math.min(x0, x1) - WIDE + HX) * SX - .5)), i1 = Math.min(TX - 1, Math.floor((Math.max(x0, x1) + WIDE + HX) * SX - .5)), j0 = Math.max(0, Math.ceil((Math.min(y0, y1) - WIDE + HY) * SY - .5)), j1 = Math.min(TY - 1, Math.floor((Math.max(y0, y1) + WIDE + HY) * SY - .5)); LEN[4 * j + k] = Math.hypot(dx, dy, p[k + 1][2] - z0);
        for (let v = j0; v <= j1; v++) for (let u = i0; u <= i1; u++) { const x = (u + .5) / SX - HX - x0, y = (v + .5) / SY - HY - y0, t = Math.max(0, Math.min(1, (x * dx + y * dy) / l)), d = (x - dx * t) ** 2 + (y - dy * t) ** 2, o = v * TX + u; if (d < best[o]) { best[o] = d; seg[o] = 4 * j + k; part[o] = 255 * t; } } }
      if (j % 40 === 39) yield true; } }
  const far = new Float32Array(TX * TY).fill(1e6), tex = new THREE.DataTexture(far, TX, TY, THREE.RedFormat, THREE.FloatType); tex.name = 'the beat from above'; G.tBeat.value = tex; G.uBeat.value.w = 0; yield true;
  let was = null, start = 0, from = 0, last = null; const bytes = v => { const u = Math.min(65535, Math.round(v * 10)); return [u >> 8, u & 255]; }, mat = new THREE.Matrix4(), _s = new THREE.Vector3();
  function begin(i) {
    start = i; const W = NETMAP.wave(D, i), A = pe.at.iAux, M = th.at.iMid; for (let c = 0; c < n; c++) A.set(bytes(W.cell[c]), 4 * c + 2);
    for (let j = 0; j < m; j++) { const o = 4 * j, a = W.cell[D.pair[2 * j]], s = W.joint[j], b = W.cell[D.pair[2 * j + 1]], u = Math.min(a + LEN[o], s + LEN[o + 1]), v = Math.min(s + LEN[o + 2], b + LEN[o + 3]), t = [a, u, s, v, b]; for (let k = 0; k < 4; k++) { M.set([...bytes(t[k]), ...bytes(t[k + 1])], 4 * (o + k)); WAY[2 * (o + k)] = t[k]; WAY[2 * (o + k) + 1] = t[k + 1]; } }
    for (let o = 0; o < far.length; o++) { const g = seg[o]; if (g < 0) continue; const k = part[o] / 255, a = WAY[2 * g] + k * LEN[g], b = WAY[2 * g + 1] + (1 - k) * LEN[g]; far[o] = a < b ? a : b; }
    pe.sent('iAux'); th.sent('iMid'); tex.needsUpdate = true;
  }
  const plates = { key: 'beat', mode: 'near', lone: true, n: 1, all: 1, a: 0, dt: 0, name: () => 'the beat starts here', what: () => 'press any other cell', col: () => [1, .9, .7], at(i, to) { const e = mat.elements, x = pos[3 * start], y = pos[3 * start + 1], z = pos[3 * start + 2]; to[0] = e[0] * x + e[4] * y + e[8] * z + e[12]; to[1] = e[1] * x + e[5] * y + e[9] * z + e[13]; to[2] = e[2] * x + e[6] * y + e[10] * z + e[14]; to[3] = 7 * U.uNetB.value.y * mat.size; } };
  return Object.assign(set, {
    params: { net_beat: 0, net_node: 0, net_link: 0, net_sel: '', net_xr: 0 }, U, pos, n, pe, th, deg, near: .022, facts: { cells: n, joints: m, mean: 2 * m / n, slow: B.slow, speed: B.speed, slant: Math.round(NETMAP.slant(D, 0, NETMAP.wave(D, 0))) }, nameOf: i => 'beat:' + i, plateOf: () => '',
    update(S, t, dt) {
      const a = S.net_beat || 0, on = L.put(S) && a > 0; HT.wave.on = on ? a * sm(1.6 * (S.net_node || 0)) : 0; G.uBeat.value.w = HT.wave.on; if (!on) { L.g.visible = false; last = null; return; } const big = .3 + .7 * sm((a - .22) / .78); FX.of(set).uMelt.value = sm(a / .22);      // (it never fades like a ghost over the flesh: balls and threads shrink to hairs where the net ends, and only the hairs fade)
      // (chosen while one looks: it begins at once; come to anew, or the time set: it runs as it would have from the first)
      const sel = S.net_sel || '', i = sel.startsWith('beat:') ? Math.min(n - 1, Math.max(0, +sel.slice(5) | 0)) : 0; if (last === null || Math.abs(t - last) > 1) from = 0; if (was !== i) { from = last !== null && was !== null ? t : 0; was = i; begin(i); } last = t; HT.wave.from = from;
      const x = Math.max(0, t - from) % B.every, wake = 1 - sm((x - B.rest[0]) / (B.rest[1] - B.rest[0])); uBeat.value.set(x * PACE, wake, PACE, 1); G.uBeat.value.set(x * PACE, wake, PACE, HT.wave.on);
      const u = U.uNet.value, lw = L.lw, W = 1e6 * Math.pow(10, lw); u.set(S.net_node, S.net_link, 1, 0); U.uNetB.value.set(big * Math.max(1, .0062 * W / 1.15), big * Math.max(1, .0135 * W / 5), .75, 1);      // (W: a view unit, um: from far off balls and threads are drawn larger than they are here, so that one sees them)
      const c = near(5 * W + 60); pe.geometry.instanceCount = c; th.geometry.instanceCount = P4 * upTo[c];
      const g = HT.net.g, b = HT.beat(t, lw); if (g) inner.matrix.copy(g.matrix).scale(_s.set(b[0], b[1], b[1])); inner.matrixWorldNeedsUpdate = true;
      NETKIT.say.from(inner, mat); plates.key = 'beat' + start; plates.a = a * Math.min(1, S.net_link * 1.4); plates.dt = Math.min(.1, dt || .016); if (plates.a > .004) NETKIT.say.show(plates);
    },
  });
};
