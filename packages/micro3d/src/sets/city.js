// One slice as the computer sees it: a city of about 6,500 blocks, one a tile, as many as a slice of the study has on average (data/city.bin, src/models/city.py: the drawn slice of the bowel's wall).
//   city_tip 0 upright (as the slice hung) .. 1 lying; city_apart: the gaps between the tiles; city_up: each block as high as what it shows by itself (how many nuclei);
//   city_ask 0 by itself .. 1 its neighbours asked .. 2 asked many times .. 3 the districts, each a height of its own; city_map: the districts' colours; city_glow: the streets between them
//   city_net: the plan of who touches whom, above the city; city_age: from 20 to 70 years: muscle and soft layer touch less (their street and their thread go dim)
//   city_only 0 all, 1 to 4 one district (lining, soft layer, muscle, follicle)
const CITY = { type: [0, 1, 2, 3, 4, 5, 2], name: ['', 'mucosa', 'submucosa', 'muscularis', 'lymphoid', '', 'serosa'] };
SETS.city = function (K) {
  const { clamp } = K, set = K.newSet('city'), HI = LK.hi(), PF = HI ? 'wallpic_hi' : 'wallpic', H = LK.file('city'), T8 = LK.array('city', 'tiles'), { nx, ny, n } = H, W = 3.9 / nx, G = new THREE.Group(); set.group.add(G); set.uHz = { value: new THREE.Vector4(4.5, .10, .55, 0) };
  const at = new Int32Array(nx * ny).fill(-1), xy = new Int32Array(2 * n), pos = new Float32Array(3 * n), uv = new Float32Array(2 * n), hts = new Float32Array(4 * n), tag = new Float32Array(4 * n), D = new Uint8Array(n), r = K.rng(5), LV = [0, .62, .20, .42, .95, 0, .10];
  let c = 0; for (let y = ny - 1; y >= 0; y--) for (let x = 0; x < nx; x++) {   // (the nearest first: what stands behind is not drawn twice)
    const q = 4 * (y * nx + x); if (!T8[q]) continue; at[y * nx + x] = c; xy[2 * c] = x; xy[2 * c + 1] = y; D[c] = T8[q]; pos.set([(x + .5) * W - 1.95, 0, (y + .5) * W - ny * W / 2], 3 * c); uv.set([x / nx, y / ny], 2 * c); const z = r(); hts.set([T8[q + 1] / 255, T8[q + 2] / 255, T8[q + 3] / 255, LV[D[c]] + (T8[q + 1] / 255 - .4) * .13 + (z - .5) * .07], 4 * c); tag.set([D[c], D[c], z, 0], 4 * c); c++; }
  const look = (x, y) => (x < 0 || y < 0 || x >= nx || y >= ny ? -1 : at[y * nx + x]), pair = (a, b) => (a > b ? pair(b, a) : a === 2 && b === 3 ? 2 : 1), R = TILE.round(n, xy, look, hts, i => D[i], pair);
  const m = TILE.make(set, { n, w: W, pic: [PF, 'front'], du: [1 / nx, 1 / ny], pos, uv, hts, nb: R.nb, key: R.key, tag, side: R.side, pal: TISSUE.dist }); G.add(m); const u = m.userData.u, g = u.uGrp.value;
  // the plan: a bead over each district's middle, a thread where two of them touch, as thick as the length they share (counted from the tiles)
  const mid = {}, len = {}; for (let i = 0; i < n; i++) { const a = mid[D[i]] || (mid[D[i]] = [0, 0, 0]); a[0] += pos[3 * i]; a[1] += pos[3 * i + 2]; a[2]++; for (const [dx, dy] of [[1, 0], [0, 1]]) { const j = look(xy[2 * i] + dx, xy[2 * i + 1] + dy); if (j >= 0 && D[j] !== D[i]) { const k = Math.min(D[i], D[j]) * 10 + Math.max(D[i], D[j]); len[k] = (len[k] || 0) + 1; } } }
  const P = {}; for (const k in mid) P[k] = [mid[k][0] / mid[k][2], 1.02, mid[k][1] / mid[k][2]]; if (P[1]) { P[1][0] = -.35; P[2][0] = .25; P[3][0] = -.55; } if (P[6]) P[6][0] = .55;
  const N = new THREE.Group(); G.add(N); const ks = Object.keys(P).map(Number), pal = TISSUE.dist, RB = k => .030 + .105 * Math.sqrt(mid[k][2] / n), beads = ks.map(k => { const q = LK.show(set, new THREE.Mesh(LK.copyGeo(LK.sphere(pal[k], HI ? 22 : 12), { iP: Float32Array.from(P[k]), iD: Float32Array.of(0, 1, 0), iS: Float32Array.of(1, 1).map(() => RB(k)), iL: Float32Array.of(1, 1) })), LK.copies(set, { grain: 0 })); N.add(q); return q; });
  const halo = LK.glows(set, { n: ks.length, size: 1, min: 2, core: 0, name: 'halos', parent: N }); ks.forEach((k, i) => { halo.col(i, pal[k]); halo.put(i, ...P[k], .55, 7 * RB(k)); }); halo.done();
  // (a link: a bundle of fine fibres, a fibre for every so many places where the two touch, half of them in the one's colour, half in the other's; and a stalk down to each district)
  const top = Math.max(...Object.values(len)), lines = Object.keys(len).filter(k => len[k] > 3).map(k => { const A = Math.floor(k / 10), B = k % 10, a = P[A], b = P[B], cs = [LK.rgb(pal[A]), LK.rgb(pal[B])], m = Math.max(3, Math.round((HI ? 54 : 26) * len[k] / top)), v = []; for (let i = 0; i < m; i++) { const j = q => (r() + r() - 1) * q, c = cs[i % 2], w = .55 + .75 * r(); v.push(a[0] + j(RB(A) * .8), a[1] + j(RB(A) * .8), a[2] + j(RB(A) * .8), r(), b[0] + j(RB(B) * .8), b[1] + j(RB(B) * .8), b[2] + j(RB(B) * .8), (HI ? .0036 : .0052) * w, ...c.map(q => q * .85 + .12)); } const t = LK.threads(set, Float32Array.from(v), { nm: 1, wag: .16, pin: 1, seg: HI ? 24 : 12, name: 'contact ' + k }); N.add(t); return [k, t, m]; });
  { const v = []; for (const k of ks) v.push(P[k][0], P[k][1], P[k][2], r(), P[k][0], .30, P[k][2], .0030, ...LK.rgb(pal[k])); N.add(LK.threads(set, Float32Array.from(v), { nm: 1, wag: 0, pin: 1, seg: 2, name: 'stalks' })); }
  const mix = u.uMix.value;
  return Object.assign(set, {
    districts: ks, share: k => mid[k][2] / n, touch: len, tiles: n,
    params: { city_a: 0, city_tip: 1, city_apart: 0, city_up: 0, city_ask: 0, city_stain: 1, city_map: 0, city_glow: 0, city_net: 0, city_age: 0, city_only: 0, city_win: 0 },
    update(S) {
      const q = clamp(S.city_ask, 0, 3), f = q % 1, k = Math.floor(q), up = clamp(S.city_up, 0, 1), e = f * f * (3 - 2 * f); mix.set(0, 0, 0, 0); mix.setComponent(Math.min(k, 3), 1 - e); if (k < 3) mix.setComponent(k + 1, e); u.uUp.value = .52 * up; u.uGap.value = .02 + .16 * S.city_apart * (1 - .55 * up);
      G.rotation.x = Math.PI / 2 * (1 - S.city_tip); u.uStain.value = S.city_stain; u.uMap.value = S.city_map; const age = clamp(S.city_age, 0, 1), gl = S.city_glow; u.uGlow.value.set(1.5 * gl, 1.9 * gl * (1 - .72 * age), 0); u.uWin.value.x = S.city_win * up;
      const on = Math.round(S.city_only), am = clamp(S.city_only, 0, 1); for (let i = 0; i < 8; i++) { const me = !on || i === on || (on === 2 && i === 6 && false); g[i].w = me ? 0 : am * .92; g[i].y = me && on ? .35 * am : 0; }
      N.visible = S.city_net > .01; N.position.y = -.35 * (1 - S.city_net); N.scale.setScalar(Math.max(.001, S.city_net)); for (let i = 0; i < lines.length; i++) if (lines[i][0] === '23') { lines[i][1].geometry.instanceCount = Math.max(2, Math.round(lines[i][2] * (1 - .55 * age))); lines[i][1].userData.u.uLit.value = 1.25 - .45 * age; } else lines[i][1].userData.u.uLit.value = 1.25;
    },
    // the district under a place of the lying slice (0: none)
    district: (x, z) => { const i = look(Math.floor((x + 1.95) / W), Math.floor((z + ny * W / 2) / W)); return i < 0 ? 0 : D[i]; },
    at: k => { const p = P[k]; return p ? [p[0], p[1] * 1, p[2]] : null; },
    anchors: { lining: [-.9, .62, -.95], soft: [.95, .32, .05], muscle: [-.9, .5, .95], follicle: P[4] ? [P[4][0], .8, P[4][2]] : [1, .8, -.2], street: [.2, .30, .62] },
    cam: { default: [-18, 34, 4.9, 0, 0, .05], face: [0, 0, 5.4, 0, 0, 0], names: [-14, 38, 4.7, .1, .05, .05], low: [-28, 17, 2.7, -.3, .12, .15], top: [0, 62, 4.8, 0, 0, 0], net: [-20, 24, 4.6, 0, .32, .1] },
    controls: [{ key: 'see', label: 'Show', options: [['slice', 'Slice'], ['alone', 'Each alone'], ['asked', 'Neighbours'], ['map', 'Districts'], ['net', 'Who meets whom']] }, { key: 'only', label: 'District', options: [['0', 'All'], ['1', 'Lining'], ['2', 'Soft layer'], ['3', 'Muscle'], ['4', 'Lymph']] }],
    explore(c) { const v = ['slice', 'alone', 'asked', 'map', 'net'].indexOf(c.see); return { city_tip: 1, city_apart: v ? 1 : .2, city_up: v ? 1 : 0, city_ask: [0, 0, 2, 3, 3][v], city_map: v > 2 ? 1 : 0, city_glow: v > 2 ? 1 : 0, city_net: v > 3 ? 1 : 0, city_only: v > 2 ? +c.only : 0, city_win: v > 2 ? 1 : .4 }; },
  });
};
SETS.city.prep = () => { const f = LK.hi() ? 'wallpic_hi' : 'wallpic'; return LK.need(f, 'city') && LK.pics(f, ['h', 'e', 'z'].map(c => ['front_' + c])); };
