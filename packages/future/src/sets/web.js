// STAND-IN. The night Earth: a dark ball, sixty real cities as lights, cables between them, then friendships. web_twist:
// two threads leave the globe and wind round each other, where the next chapter's helix begins; the globe sinks away.
SETS.web = function (K) {
  const { THREE, v3, prog, smooth, lerp } = K, set = K.newSet('web'), A = STAND(K, set), J = FUTURE_DATA.join, D2 = Math.PI / 180, RG = J.ball - 0.02;
  // latitude, longitude, how large (1 to 3; 3 a hub of the cables)
  const CITY = [[51.5, 0, 3], [50.1, 8.7, 3], [52.4, 4.9, 3], [48.9, 2.4, 3], [43.3, 5.4, 3], [40.7, -74, 3], [38.9, -77, 3], [1.3, 103.8, 3], [35.7, 139.7, 3], [22.3, 114.2, 3], [48.2, 16.4, 1], [41.9, 12.5, 1], [40.4, -3.7, 2], [38.7, -9.1, 2], [59.3, 18, 2], [55.8, 37.6, 2], [41, 29, 2], [30, 31.2, 2], [6.5, 3.4, 2], [-1.3, 36.8, 1], [-26.2, 28, 2], [-33.9, 18.4, 1], [25.3, 55.3, 2], [19.1, 72.9, 3], [28.6, 77.2, 2], [13.1, 80.3, 2], [23.8, 90.4, 1], [13.8, 100.5, 2], [-6.2, 106.8, 2], [14.6, 121, 1], [31.2, 121.5, 3], [39.9, 116.4, 2], [37.6, 127, 2], [34.7, 135.5, 1], [-33.9, 151.2, 2], [-37.8, 145, 1], [-36.8, 174.8, 1], [-31.9, 115.9, 1], [21.3, -157.9, 1], [37.8, -122.4, 3], [34.1, -118.2, 3], [47.6, -122.3, 2], [41.9, -87.6, 2], [29.8, -95.4, 1], [25.8, -80.2, 3], [43.7, -79.4, 2], [19.4, -99.1, 2], [4.7, -74.1, 1], [-12, -77, 1], [-33.4, -70.7, 2], [-34.6, -58.4, 2], [-23.5, -46.6, 3], [-22.9, -43.2, 2], [-3.7, -38.5, 2], [14.7, -17.4, 1], [36.8, 10.2, 1], [32.1, 34.8, 1], [24.9, 67, 1], [11.6, 43.1, 2], [64.1, -21.9, 1]];
  const NC = CITY.length, ll = (la, lo, r) => [r * Math.cos(la * D2) * Math.sin((lo - 8) * D2), r * Math.sin(la * D2), r * Math.cos(la * D2) * Math.cos((lo - 8) * D2)];   // (8 degrees east faces you)
  const P = CITY.map(c => ll(c[0], c[1], J.ball)), start = i => { const y = 1 - 2 * (i + 0.5) / NC, a = i * 2.39996, q = Math.sqrt(1 - y * y); return [J.ball * q * Math.cos(a), J.ball * y, J.ball * q * Math.sin(a)]; };
  const earth = new THREE.Group(); A.root.add(earth);
  const land = A.solid(new THREE.SphereGeometry(RG, 64, 40), { col: '#0b1524', rough: 0.5 }, earth);
  const grid = []; for (let k = -2; k <= 2; k++) { const q = []; for (let i = 0; i <= 72; i++) q.push(ll(k * 30, i * 5, RG + 0.002)); grid.push({ pts: q, w: 0.0008, col: '#4a7fb0', light: 0.25 }); }
  for (let k = 0; k < 12; k++) { const q = []; for (let i = 0; i <= 36; i++) q.push(ll(-80 + i * 160 / 36, k * 30, RG + 0.002)); grid.push({ pts: q, w: 0.0008, col: '#4a7fb0', light: 0.25 }); }
  A.threads(grid, { minPx: 0.6 }, earth);
  // an arc over the ground from a to b, h high in the middle (of their distance)
  const arc = (a, b, h, n) => { const o = v3.norm(a), q = v3.norm(b), w = Math.acos(Math.max(-1, Math.min(1, v3.dot(o, q)))) || 1e-3, l = []; for (let i = 0; i <= n; i++) { const u = i / n, d = v3.norm(v3.add(v3.mul(o, Math.sin((1 - u) * w)), v3.mul(q, Math.sin(u * w)))); l.push(v3.mul(d, J.ball + 0.004 + h * w * Math.sin(Math.PI * u))); } return l; };
  const hubs = CITY.map((c, i) => i).filter(i => CITY[i][2] === 3), near = (i, L) => L.filter(j => j !== i).sort((a, b) => v3.dist(P[i], P[a]) - v3.dist(P[i], P[b]));
  const cab = []; CITY.forEach((c, i) => near(i, hubs).slice(0, c[2]).forEach(j => cab.push([i, j]))); [[5, 0], [6, 4], [44, 51], [39, 8], [40, 34], [23, 4], [7, 23], [7, 9], [8, 30], [53, 13], [51, 18], [5, 3]].forEach(e => cab.push(e));
  const cables = A.threads(cab.map(([a, b]) => ({ pts: arc(P[a], P[b], 0.012, 26), w: 0.0022, col: '#ffae52', light: 0.95 })), { minPx: 0.9, pulse: [0.35, 1, 80, 2] }, earth);
  const R = K.rng(10), tie = []; for (let k = 0; k < 420; k++) { const a = Math.floor(R() * NC), L = near(a, CITY.map((c, i) => i)), b = L[Math.floor(Math.pow(R(), 2.2) * 40)]; tie.push({ pts: arc(v3.add(P[a], v3.mul(K.unit(R), 0.02)), P[b], 0.1 + 0.12 * R(), 18), w: 0.0011, col: k % 5 ? '#ffd9a0' : '#8fc6ff', light: 0.42 }); }
  const ties = A.threads(tie, { minPx: 0.7 }, earth);
  const lights = A.beads(NC, { rough: 0.4, glow: 2.6 }, earth), halo = A.glow(NC, { light: 0.8 }, earth);
  // the two threads that leave: from two arcs over the globe to the two strands of the helix, both in 80 pieces
  const M = 80, two = A.links(2 * M, { minPx: 1.2, light: 1.2 }), a0 = [arc(P[0], P[5], 0.22, M), arc(P[1], P[22], 0.22, M)], pt = [[0, 0, 0], [0, 0, 0]], stir = A.moved(), stirL = A.moved();
  return Object.assign(set, {
    mood: { top: '#0b1322', low: '#05070d', pool: '#1f3556', size: 0.95, up: 0 },
    params: { web_net: 0, web_ties: 0, web_spin: 0, web_twist: 0 },
    update(S, t) {
      const tw = S.web_twist, n = S.web_net, set0 = prog(n, 0, 0.3); earth.visible = tw < 0.985;
      earth.rotation.y = S.web_spin * 2 * Math.PI; const gone = prog(tw, 0.25, 0.95); earth.scale.setScalar(Math.max(0.001, 1 - 0.75 * gone)); earth.position.y = -1.7 * gone * gone;
      land.scale.setScalar(0.6 + 0.4 * prog(n, 0, 0.35)); cables.material.uniforms.uGrow.value = prog(n, 0.15, 1); cables.material.uniforms.uLine.value.y = 1 - 0.8 * prog(S.web_ties, 0, 0.4); ties.visible = S.web_ties > 0.002; ties.material.uniforms.uGrow.value = S.web_ties; cables.visible = n > 0.1;
      if (stirL(set0)) { for (let i = 0; i < NC; i++) { const a = start(i), b = P[i], r = lerp(0.0224, 0.007 + 0.006 * CITY[i][2], set0), q = v3.mul(v3.norm(v3.lerp(a, b, set0)), J.ball); lights.put(i, q[0], q[1], q[2], r, '#ffc070', 1); halo.put(i, q[0], q[1], q[2], 0.05 * CITY[i][2] * set0, '#ffb050', 0.6); } lights.sent(); halo.sent(); }
      two.visible = tw > 0.002;
      two.rotation.x = 0.25 * (t - 78) * prog(tw, 0.3, 1);   // (the helix's turn: sets/dna.js)
      if (two.visible && stir(tw, S.web_spin)) {
        const e = smooth(prog(tw, 0.05, 1)), sp = S.web_spin * 2 * Math.PI, cs = Math.cos(sp), sn = Math.sin(sp);
        for (let s = 0; s < 2; s++) for (let i = 0; i <= M; i++) { const q = a0[s][i], h = J.helix(s, i / M), p = pt[i % 2], x = q[0] * cs + q[2] * sn, z = -q[0] * sn + q[2] * cs; p[0] = lerp(x, h[0], e); p[1] = lerp(q[1], h[1], e); p[2] = lerp(z, h[2], e); if (i) two.put(s * M + i - 1, pt[(i - 1) % 2], p, 0.004 + 0.006 * e, s ? '#ffd9a0' : '#ffae52', prog(tw, 0, 0.15)); }
        two.sent();
      }
    },
    anchors: { hub: () => turned(P[4]), europe: () => turned(P[0]), globe: [0, 0, 0], tuft: () => turned(P[5]), asia: () => turned(P[7]), twist: [0, 0, 0] },
    labels: [],
    cam: { default: [-12, 10, 4.1, 0, 0, 0], net: [-12, 10, 4.1, 0, 0, 0], globe: [0, 22, 4.2, 0, 0, 0], europe: [0, 38, 2.3, 0, 0.3, 0], twist: [4, 7, 2.9, 0, 0, 0] },
    controls: [{ key: 'view', label: T('ctl.view'), options: [['net', T('web.v.net')], ['globe', T('web.v.globe')], ['europe', T('web.v.europe')]] }, { key: 'show', label: T('ctl.show'), options: [['cables', T('web.s.cables')], ['ties', T('web.s.ties')], ['both', T('web.s.both')]] }],
    explore: c => ({ web_net: c.show === 'ties' ? 0.3 : 1, web_ties: c.show === 'cables' ? 0 : 1, web_twist: 0, web_spin: 0 }),
    api: () => ({ cities: NC }),
  });
  function turned(p) { const a = earth.rotation.y, k = earth.scale.x; return [k * (p[0] * Math.cos(a) + p[2] * Math.sin(a)), k * p[1] + earth.position.y, k * (-p[0] * Math.sin(a) + p[2] * Math.cos(a))]; }
};
