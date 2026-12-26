// The names beside a figure: the organs one can go all the way down into, a fine line from each to its name, in the gap between the two figures, where nothing hides them. A press on a name goes there
// (engine/e4_explore.js, pickWith). In the picture's own units (view units), so they keep their size. Params: names_w, names_m (0 to 1).
//   NAMES.at.<w><organ>  [x, y, z] where its name begins, view units;   NAMES.seen(p, o)  a place of the world, metres, in view units
const NAMES = { list: Object.keys(WAYS).filter(o => !WAYS[o].short), at: {}, on: {}, seen(p, o) { const Q = TRIP.own, w = Math.pow(10, Q.lw), q = NAMES.q; q[0] = (p[0] - Q.f[0]) / w; q[1] = (p[1] - Q.f[1]) / w; q[2] = (p[2] - Q.f[2]) / w; return TRIP.turn(Q.q, q, o); }, q: [0, 0, 0] };
SETS.trip = function (K) {
  const set = K.newSet('trip'), L = NAMES.list, n = L.length, pos = new Float32Array(n * 24), geo = new THREE.BufferGeometry(), idx = [], anchors = { origin: [0, 0, 0] }, labels = [], M = { at: [0, 0, 0], q: [0, 0, 0, 1], k: 1 }, c = L.map(() => [0, 0, 0]), ax = [0, 0, 0], y = new Float64Array(n), order = L.map((_, i) => i);
  // (a line and a dot an organ, both flat and facing you)
  for (let i = 0; i < 2 * n; i++) idx.push(4 * i, 4 * i + 1, 4 * i + 2, 4 * i, 4 * i + 2, 4 * i + 3); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setIndex(idx); geo.attributes.position.setUsage(THREE.DynamicDrawUsage);
  const mat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthTest: false, depthWrite: false, fog: false }), mesh = new THREE.Mesh(geo, mat); mesh.frustumCulled = false; mesh.renderOrder = 9; mesh.visible = false; set.group.add(mesh);
  for (const w of ['w', 'm']) for (const o of L) { const id = w + o; NAMES.at[id] = [0, 0, 0]; anchors[id] = () => NAMES.at[id]; labels.push({ text: () => [T('organ.' + o)], at: id, alpha: () => NAMES.on[w] || 0 }); }
  const quad = (i, x0, y0, x1, y1, z, h) => { const dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy) || 1, nx = -dy / l * h, ny = dx / l * h, k = 12 * i; pos[k] = x0 + nx; pos[k + 1] = y0 + ny; pos[k + 3] = x0 - nx; pos[k + 4] = y0 - ny; pos[k + 6] = x1 - nx; pos[k + 7] = y1 - ny; pos[k + 9] = x1 + nx; pos[k + 10] = y1 + ny; pos[k + 2] = pos[k + 5] = pos[k + 8] = pos[k + 11] = z; };
  return Object.assign(set, {
    params: { names_w: 0, names_m: 0 }, anchors, labels, controls: [], explore: () => ({}), cam: { default: [0, 0, 3.6, 0, 0, 0] },
    update(S) {
      const a = Math.max(S.names_w || 0, S.names_m || 0), w = (S.names_w || 0) >= (S.names_m || 0) ? 'w' : 'm'; NAMES.on.w = S.names_w || 0; NAMES.on.m = S.names_m || 0; mesh.visible = a > .01; if (!mesh.visible) return; mat.opacity = .8 * a;
      // the names stand in the gap: hers right of her, his left of him; from the top, each at its organ's height as far as the others leave room
      const r = ROOT[w], u = Math.pow(10, TRIP.own.lw), side = w === 'w' ? 1 : -1, gap = .115; ax[0] = r.x; ax[1] = r.y + 1; ax[2] = r.z; NAMES.seen(ax, ax); const x = ax[0] + side * (w === 'w' ? .36 : .40) / u;
      for (let i = 0; i < n; i++) { mountOf(w, L[i], M); NAMES.seen(M.at, c[i]); y[i] = c[i][1]; } order.sort((p, q) => c[q][1] - c[p][1]);
      for (let k = 0; k < 12; k++) for (let j = 1; j < n; j++) { const p = order[j - 1], q = order[j], d = gap - (y[p] - y[q]); if (d > 0) { y[p] += d / 2; y[q] -= d / 2; } }
      for (let i = 0; i < n; i++) { const p = NAMES.at[w + L[i]], z = ax[2] + .12, x0 = c[i][0], y0 = c[i][1]; p[0] = w === 'w' ? x : x - .30; p[1] = y[i]; p[2] = z; quad(i, x0, y0, x, y[i], z, .0022); quad(n + i, x0 - .009, y0, x0 + .009, y0, z, .009); } geo.attributes.position.needsUpdate = true;
    },
  });
};
