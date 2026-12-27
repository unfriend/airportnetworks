// The names beside a figure: the organs one can go all the way down into, a fine line from each to its name, in the gap between the two figures, where nothing hides them. A press on a name goes there
// (engine/e4_explore.js, pickWith). In the picture's own units (view units), so they keep their size. Params: names_w, names_m (0 to 1);
// the one pressed lights up at once and stays on the way there while the others go: names_go (its place in the list, from 1; his: minus), names_lit (0 to 1), names_ring (0 to 1: a ring breathes round it while its inside is still on its way).
//   NAMES.at.<w><organ>  [x, y, z] where its name begins, view units;   NAMES.seen(p, o)  a place of the world, metres, in view units
const NAMES = { list: Object.keys(WAYS).filter(o => !WAYS[o].short), at: {}, on: {}, go: '', lit: 0, seen(p, o) { const Q = TRIP.own, w = Math.pow(10, Q.lw), q = NAMES.q; q[0] = (p[0] - Q.f[0]) / w; q[1] = (p[1] - Q.f[1]) / w; q[2] = (p[2] - Q.f[2]) / w; return TRIP.turn(Q.q, q, o); }, q: [0, 0, 0] };
SETS.trip = function (K) {
  const set = K.newSet('trip'), L = NAMES.list, n = L.length, RING = 28, DOT = 5, Q = n * (1 + DOT), pos = new Float32Array((Q + RING) * 12), col = new Float32Array((Q + RING) * 16).fill(1), geo = new THREE.BufferGeometry(), idx = [], anchors = { origin: [0, 0, 0] }, labels = [], M = { at: [0, 0, 0], q: [0, 0, 0, 1], k: 1 }, c = L.map(() => [0, 0, 0]), ax = [0, 0, 0], y = new Float64Array(n), order = L.map((_, i) => i);
  // (the words: 1.5 degrees in a headset, however far or near the figures are; hers stand right of her, his left of him, and only one figure has them at a time)
  const U = NETKIT.uni(), say = NETKIT.names(set, n, U, { cols: 2, order: 50 }), tags = TAGS.make(K, set); let said = ''; U.uNet.value.set(1, 1, 1, 0); set.group.add(say); say.visible = false; say.material.uniforms.uA = { value: 1 };   // (the set's own number stands at nought, see update)
  // (a line and a dot an organ, and the ring, all flat and facing you)
  for (let i = 0; i < Q + RING; i++) idx.push(4 * i, 4 * i + 1, 4 * i + 2, 4 * i, 4 * i + 2, 4 * i + 3); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.BufferAttribute(col, 4)); geo.setIndex(idx); geo.attributes.position.setUsage(THREE.DynamicDrawUsage); geo.attributes.color.setUsage(THREE.DynamicDrawUsage);
  const mat = new THREE.MeshBasicMaterial({ color: 0xffffff, vertexColors: true, transparent: true, opacity: 1, depthTest: false, depthWrite: false, fog: false }), mesh = new THREE.Mesh(geo, mat); mesh.frustumCulled = false; mesh.renderOrder = 9; mesh.visible = false; set.group.add(mesh);
  for (const w of ['w', 'm']) for (const o of L) { const id = w + o; NAMES.at[id] = [0, 0, 0]; }
  const quad = (i, x0, y0, x1, y1, z, h) => { const dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy) || 1, nx = -dy / l * h, ny = dx / l * h, k = 12 * i; pos[k] = x0 + nx; pos[k + 1] = y0 + ny; pos[k + 3] = x0 - nx; pos[k + 4] = y0 - ny; pos[k + 6] = x1 - nx; pos[k + 7] = y1 - ny; pos[k + 9] = x1 + nx; pos[k + 10] = y1 + ny; pos[k + 2] = pos[k + 5] = pos[k + 8] = pos[k + 11] = z; };
  // (a dot: a round of ten corners, four of them a piece)
  const dot = (i, x, y, z, r) => { for (let j = 0; j < DOT; j++) { const k = 12 * (n + DOT * i + j); for (let c = 0; c < 4; c++) { const a = c ? (2 * j + c - 1) * .62832 : 0, l = c ? r : 0; pos[k + 3 * c] = x + l * Math.cos(a); pos[k + 3 * c + 1] = y + l * Math.sin(a); pos[k + 3 * c + 2] = z; } } };
  const tint = (i, r, g, b, a) => { for (let k = 16 * i, e = k + 16; k < e; k += 4) { col[k] = r; col[k + 1] = g; col[k + 2] = b; col[k + 3] = a; } };
  return Object.assign(set, {
    params: { names_w: 0, names_m: 0, names_go: 0, names_lit: 0, names_ring: 0, tags_on: 0 }, anchors, labels, controls: [], explore: () => ({}), cam: { default: [0, 0, 3.6, 0, 0, 0] },
    update(S, t, dt) {
      set.uA.value = 0;   // (it is no place: it has no part in the air behind the others, nor stands beside them as a second one, FX.mix)
      tags(S, dt);
      const go = Math.abs(S.names_go || 0) - 1, lit = go >= 0 ? S.names_lit || 0 : 0, ring = lit * (S.names_ring || 0), a = Math.max(S.names_w || 0, S.names_m || 0), w = lit > .01 ? (S.names_go < 0 ? 'm' : 'w') : (S.names_w || 0) >= (S.names_m || 0) ? 'w' : 'm', on = S['names_' + w] || 0; NAMES.on.w = S.names_w || 0; NAMES.on.m = S.names_m || 0; NAMES.go = go >= 0 ? w + L[go] : ''; NAMES.lit = lit; mesh.visible = say.visible = a > .01 || lit > .01; if (!mesh.visible) return;
      if (said !== w) { said = w; say.say(L.map(o => [T('organ.' + o), [0, 0, 0], 0, w === 'w' ? 1 : -1, 1])); } say.uName.x = NETKIT.degrees(TRIP.view.xr ? 1.5 : .66); say.uName.z = 1;
      // the names stand in the gap: hers right of her, his left of him; from the top, each at its organ's height as far as the others leave room
      const r = ROOT[w], u = Math.pow(10, TRIP.own.lw), side = w === 'w' ? 1 : -1, gap = Math.max(.115, 1.2 * say.uName.x); ax[0] = r.x; ax[1] = r.y + 1; ax[2] = r.z; NAMES.seen(ax, ax); const x = ax[0] + side * (w === 'w' ? .36 : .40) / u;
      for (let i = 0; i < n; i++) { mountOf(w, L[i], M); NAMES.seen(M.at, c[i]); y[i] = c[i][1]; } order.sort((p, q) => c[q][1] - c[p][1]);
      for (let k = 0; k < 12; k++) for (let j = 1; j < n; j++) { const p = order[j - 1], q = order[j], d = gap - (y[p] - y[q]); if (d > 0) { y[p] += d / 2; y[q] -= d / 2; } }
      for (let i = 0; i < n; i++) {
        const p = NAMES.at[w + L[i]], one = i === go, x0 = c[i][0], y0 = c[i][1], z = one ? Math.max(ax[2] + .12, c[i][2] + .04) : ax[2] + .12, x1 = one ? x0 + side * Math.min(Math.abs(x - x0), .48) : x, l = one ? lit : 0, h = 1 + 1.1 * l, al = one ? Math.max(.8 * on, lit) : .8 * on * (1 - .7 * lit);
        p[0] = w === 'w' ? x1 : x1 - .30; p[1] = y[i]; p[2] = z; { const j = 4 * i; say.at.iPos[j] = x1; say.at.iPos[j + 1] = y[i]; say.at.iPos[j + 2] = z; say.at.iAux[j + 1] = Math.round(255 * Math.min(1, one ? Math.max(on, lit) : on * (1 - .7 * lit))); } quad(i, x0, y0, x1, y[i], z, .0022 * h); dot(i, x0, y0, z, .010 * h); tint(i, 1 - .97 * l, 1 - .5 * l, 1 - .2 * l, al); for (let k = 0; k < DOT; k++) tint(n + DOT * i + k, 1 - .97 * l, 1 - .5 * l, 1 - .2 * l, al);
      }
      // (the ring: one breath in a second and a half)
      const q = go >= 0 ? c[go] : c[0], b = .5 - .5 * Math.cos(4.2 * (t || 0)), r1 = .045 + .02 * b, zr = Math.max(ax[2] + .12, q[2] + .04);
      for (let i = 0; i < RING; i++) { const p0 = i / RING * 6.2832, p1 = (i + 1) / RING * 6.2832; quad(Q + i, q[0] + r1 * Math.cos(p0), q[1] + r1 * Math.sin(p0), q[0] + r1 * Math.cos(p1), q[1] + r1 * Math.sin(p1), zr, .0028); tint(Q + i, .03, .5, .8, ring * (1 - .55 * b)); }
      geo.attributes.position.needsUpdate = geo.attributes.color.needsUpdate = true; say.sent('iPos', 'iAux');
    },
  });
};
