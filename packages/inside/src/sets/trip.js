// The names beside a figure: the organs one can go all the way down into, a fine line from each to its name, in the gap between the two figures, where nothing hides them. A press on a name goes there
// (engine/e4_explore.js, pickWith). In the picture's own units (view units), so they keep their size. Params: names_w, names_m (0 to 1);
// the one pressed lights up at once and stays on the way there while the others go: names_go (its place in the list, from 1; his: minus), names_lit (0 to 1), names_ring (0 to 1: a ring breathes round it while its inside is still on its way).
//   NAMES.at.<w><organ>  [x, y, z] where its name begins, view units;   NAMES.to.<w><organ>  the x where it ends, NAMES.half  half a line of them;   NAMES.seen(p, o)  a place of the world, metres, in view units
const NAMES = { list: Object.keys(WAYS).filter(o => !WAYS[o].short), at: {}, to: {}, half: .05, on: {}, go: '', lit: 0, seen(p, o) { const Q = TRIP.own, w = Math.pow(10, Q.lw), q = NAMES.q; q[0] = (p[0] - Q.f[0]) / w; q[1] = (p[1] - Q.f[1]) / w; q[2] = (p[2] - Q.f[2]) / w; return TRIP.turn(Q.q, q, o); }, q: [0, 0, 0] };
// (the way into the nose starts deep in the head, and seen from the height of the chest that lies behind the mouth: its name stands on the nose's tip, so far from there in metres, in the figure's own frame, as measured on the two)
const SKIN = { wnose: [.0155, .030, .115], mnose: [.019, .026, .127] };
SETS.trip = function (K) {
  const set = K.newSet('trip'), L = NAMES.list, n = L.length, anchors = { origin: [0, 0, 0] }, labels = [], M = { at: [0, 0, 0], q: [0, 0, 0, 1], k: 1 }, c = L.map(() => [0, 0, 0]), ax = [0, 0, 0], y = [], order = L.map((_, i) => i), col = [1, 1, 1], to = [0, 0, 0], q1 = [0, 0, 0];
  // (the words: 1.5 degrees in a headset, however far or near the figures are; hers stand right of her, his left of him, and only one figure has them at a time. A line and a dot an organ, and the ring, in the same drawing)
  const U = NETKIT.uni(), say = NETKIT.names(set, n, U, { cols: 2, order: 50, lines: 2 * n + 1, ground: true }), tags = TAGS.make(K, set), nets = NETSAY.make(K, set); let said = '', longest = 10; U.uNet.value.set(1, 1, 1, 0); set.group.add(say); say.visible = false; say.material.uniforms.uA = { value: 1 };   // (the set's own number stands at nought, see update)
  for (const w of ['w', 'm']) for (const o of L) { const id = w + o; NAMES.at[id] = [0, 0, 0]; }
  return Object.assign(set, {
    params: { names_w: 0, names_m: 0, names_go: 0, names_lit: 0, names_ring: 0, tags_on: 0 }, anchors, labels, controls: [], explore: () => ({}), cam: { default: [0, 0, 3.6, 0, 0, 0] },
    update(S, t, dt) {
      set.uA.value = 0;   // (it is no place: it has no part in the air behind the others, nor stands beside them as a second one, FX.mix)
      tags(S, dt); nets(dt);
      const go = Math.abs(S.names_go || 0) - 1, lit = go >= 0 ? S.names_lit || 0 : 0, ring = lit * (S.names_ring || 0), a = Math.max(S.names_w || 0, S.names_m || 0), w = lit > .01 ? (S.names_go < 0 ? 'm' : 'w') : (S.names_w || 0) >= (S.names_m || 0) ? 'w' : 'm', on = Math.max(0, ((S['names_' + w] || 0) - .06) / .94); NAMES.on.w = S.names_w || 0; NAMES.on.m = S.names_m || 0; NAMES.go = go >= 0 ? w + L[go] : ''; NAMES.lit = lit; say.visible = on > 0 || lit > .01; if (!say.visible) return;
      if (said !== w) { said = w; longest = Math.max(...L.map(o => T('organ.' + o).length)); say.say(L.map(o => [T('organ.' + o), [0, 0, 0], 0, w === 'w' ? 1 : -1, 1])); } say.uName.x = TRIP.view.xr ? NETKIT.degrees(1.5) : Math.max(NETKIT.degrees((GL.wide ? .66 : .86) * SEAT.z), NETKIT.pixels(14.5));   // (as large on a page however far off the hall's seat stands)
      say.uName.z = 1;
      // the names stand in the gap: hers right of her, his left of him; from the top, each at its organ's height as one sees it from the seat, as far as the others leave room
      const r = ROOT[w], u = Math.pow(10, TRIP.own.lw), side = w === 'w' ? 1 : -1, zs = NETKIT.seat(); ax[0] = r.x; ax[1] = r.y + 1; ax[2] = r.z; NAMES.seen(ax, ax); if (TRIP.view.xr) say.uName.x *= Math.max(1, Math.min(1.5, (zs - ax[2]) / 4.32));   // (beyond 4.3 units a name would shrink with the way to it: at life size the two stand six off)
      // (in the gap between the two: clear of this one's arm, and the longest name ends before the other's; where the two stand close to the eye there is room for a longer lead)
      const arm = w === 'w' ? .27 : .31, gap = (Math.abs(ROOT.m.x - ROOT.w.x) - (w === 'w' ? .36 : .32)) / u - (.55 + .47 * longest) * say.uName.x * Math.max(.35, Math.min(1.2, (zs - ax[2]) / 3.6)), x = ax[0] + side * Math.max(arm / u, Math.min((arm + .09) / u, gap)), zn = ax[2] + .12;
      for (let i = 0; i < n; i++) { mountOf(w, L[i], M); const k = SKIN[w + L[i]]; if (k) { const b = r.turn * Math.PI / 180, cb = Math.cos(b), sb = Math.sin(b); M.at[0] += k[0] * cb + k[2] * sb; M.at[1] += k[1]; M.at[2] += k[2] * cb - k[0] * sb; } NAMES.seen(M.at, c[i]); } order.sort((p, q) => c[p][1] - c[q][1]);
      for (let j = 0; j < n; j++) { const p = c[order[j]]; y[j] = p[1] * (zs - zn) / (zs - p[2]); } NETKIT.apart(y, NETKIT.room(say.uName.x, zs - zn, 1.22)); NAMES.half = .5 * NETKIT.room(say.uName.x, zs - zn, 1.22);
      for (let j = 0; j < n; j++) {
        const i = order[j], p = NAMES.at[w + L[i]], one = i === go, z = one ? Math.max(zn, c[i][2] + .04) : zn, x1 = one ? c[i][0] + side * Math.min(Math.abs(x - c[i][0]), .48) : x, l = one ? lit : 0, h = 1 + 1.1 * l, al = one ? Math.max(.9 * on, lit) : .9 * on * (1 - .7 * lit);
        p[0] = w === 'w' ? x1 : x1 - .30; p[1] = y[j]; p[2] = z; NAMES.to[w + L[i]] = x1 + side * (.30 + .47 * T('organ.' + L[i]).length) * say.uName.x * Math.max(.35, Math.min(1.2, (zs - z) / 3.6)); { const k = 4 * (say.base + i); say.at.iPos[k] = x1; say.at.iPos[k + 1] = y[j]; say.at.iPos[k + 2] = z; say.at.iAux[k + 1] = Math.round(255 * Math.min(1, one ? Math.max(on, lit) : on * (1 - .7 * lit))); }
        col[0] = 1 - .97 * l; col[1] = 1 - .5 * l; col[2] = 1 - .2 * l; to[0] = x1; to[1] = y[j]; to[2] = z; say.line(i, c[i], to, .0022 * h, col, al); say.dot(n + i, c[i], .010 * h, col, al);
      }
      // (the ring: one breath in a second and a half)
      const q = go >= 0 ? c[go] : c[0], b = .5 - .5 * Math.cos(4.2 * (t || 0)); q1[0] = q[0]; q1[1] = q[1]; q1[2] = Math.max(zn, q[2] + .04); col[0] = .03; col[1] = .5; col[2] = .8; say.dot(2 * n, q1, .045 + .02 * b, col, ring * (1 - .55 * b), .0028);
      say.sent('iPos', 'iAux', 'iTo', 'iCol');
    },
  });
};
