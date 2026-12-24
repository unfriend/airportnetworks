// Your head and upper neck, cut along the middle: the section in the plane of the cut and, behind it, the far half's
// walls, with the nose's three shelves, the opening of the ear's tube and the roof of the throat. Units: 1 cm, the
// origin WORLD.SITE on top of the soft palate; you face -x, the cut is z = 0 and the far half lies behind it.
// head_open 0 to 1 the section uncovers from the nose backwards; head_air 0 to 1 the air is drawn in;
// head_catch 0 to 1 what is caught sticks where it hit.
SETS.head = function (K) {
  const { THREE } = K, set = K.newSet('head'), f = FX.of(set), L = TRIP.level(set, SETS.head.world), G = L.g; f.fog(5, .09).gain(1, 1.35, 1.05, 1);
  // the grain each tissue carries, from the model's aKind: z the tile and how strong, w how large, y how wet
  const KIND = '#ifdef attribute\nattribute vec4 aKind;\n#endif\nflat varying vec4 vK;\n';
  const LAST = 'vK = aKind; { float s = floor(aKind.z / 32.0) / 7.0; vGx.y = mod(aKind.z, 8.0); vGA *= s; vGB *= s; vL *= aKind.w * (1.0 / 32.0); }';
  const BODY = 'm.coat *= vK.y * (1.0 / 255.0); m.rough = max(m.rough, 0.05);';
  // the far half lies in its own shadow: a cut head is lit for the eye, so what faces you is lit as if the light came with you
  const INTO = BODY + ' { float fc = max(dot(m.n, V), 0.0); m.open = max(m.open, 0.24 + 0.60 * fc); m.sun = max(m.sun, 0.50 * fc * fc); }';
  const open = { value: new THREE.Vector4(0, 0, 0, 0) }, NOSE = [-7.5, .6, 0];     // the front the near half goes by
  const skin = (name, o) => {
    const g = MODELS.geo('head', name), m = new THREE.Mesh(g, FX.solid(set, Object.assign({
      geo: g, coat: .5, rough: .4, wrap: .30, head: KIND, last: LAST, body: BODY, gone: open,
      grain: { tile: 3, scale: 2.6, bump: .55, col: .30, rough: .35 } }, o)));
    m.frustumCulled = false; G.add(m); return m;
  };
  // the cut face goes as the view falls to SITE and the finer patch takes its place (SPEC.md, section 4: the lawn)
  const far = { value: 1 }, near = { value: 0 };
  skin('plate', { part: far }); skin('wall', { wrap: .22, body: INTO });
  skin('fine', { part: near, body: INTO, grain: { tile: 3, scale: 26, bump: .5, col: .26, rough: .3 } });

  // the breath: streams worked out offline in the section's own cavity (models/head.py), droplets carried along them
  const M = MODELS.meta('head'), PTS = M.pts, BOX = M.box, un = (a, i) => BOX[i % 3] + a[i] / 65535 * BOX[3 + i % 3];
  const raw = MODELS.arr('head', 'air_path'), NS = raw.length / (PTS * 3), PATH = new Float32Array(raw.length);
  for (let i = 0; i < raw.length; i++) PATH[i] = un(raw, i);
  const cr = MODELS.arr('head', 'air_catch'), WHEN = MODELS.arr('head', 'air_when'), NC = WHEN.length, CAT = new Float32Array(cr.length);
  for (let i = 0; i < cr.length; i++) CAT[i] = un(cr, i);
  const N = 2300, carry = INF_DATA.colours.carry, cb = [parseInt(carry.slice(1, 3), 16), parseInt(carry.slice(3, 5), 16), parseInt(carry.slice(5, 7), 16)];
  const drops = FX.beads(set, N + 2 * NC, { minPx: .9, rough: .20, coat: .7, glow: 1.3 }); L.g.add(drops);
  const WHO = new Uint16Array(N), PH = new Float32Array(N), RAD = new Float32Array(N), SPD = new Float32Array(N);
  { let q = 12345; const rnd = () => ((q = Math.imul(q, 48271) % 2147483647) & 0xffff) / 65536;
    for (let i = 0; i < N; i++) { WHO[i] = Math.floor(rnd() * NS); PH[i] = rnd(); RAD[i] = .008 + .013 * Math.pow(rnd(), 2.2); SPD[i] = .42 + .16 * rnd(); } }
  const veil = []; for (let s0 = 0; s0 < NS; s0 += Math.max(1, Math.round(NS / 34))) {
    const pts = []; for (let k = 0; k < PTS; k++) pts.push([PATH[(s0 * PTS + k) * 3], PATH[(s0 * PTS + k) * 3 + 1], PATH[(s0 * PTS + k) * 3 + 2]]);
    veil.push({ pts, w: [.004, .010], col: '#c9b7b2' });
  }
  const mist = { value: 0 }, air = FX.threads(set, veil, { light: .09, minPx: .7, part: mist }); L.g.add(air);
  const at = new THREE.Vector3();
  return Object.assign(set, { params: { head_open: 1, head_air: 0, head_catch: 0, trip_at: 0 }, mood: { top: '#2c1a1a', low: '#140b0c', pool: '#5a3230', size: .8, up: .1 },
    update(S, t) {
      if (!L.put(S)) return;
      const o = Math.max(0, Math.min(1, S.head_open));                            // the front: a ball about the nostril
      G.updateMatrix(); at.set(NOSE[0], NOSE[1], NOSE[2]).applyMatrix4(G.matrix);
      open.value.set(at.x, at.y, at.z, 34 * Math.pow(o, 1.25) * L.k);
      far.value = L.win(9, 9, -2.05, -2.45); near.value = L.win(-1.75, -2.05);
      const a = Math.max(0, Math.min(1, S.head_air)), c = Math.max(0, Math.min(1, S.head_catch)), P = drops.at.iPos, C = drops.at.iCol;
      mist.value = .72 * a * L.win(9, 9, -1.95, -2.4); air.visible = mist.value > .01;
      const front = a * 1.22, soft = .06;                                         // how far into the head the breath has come
      for (let i = 0; i < N; i++) {
        const u = (PH[i] + t * SPD[i]) % 1, j = 4 * i, on = Math.max(0, Math.min(1, (front - u) / soft));
        const k = u * (PTS - 1), k0 = k | 0, e = k - k0, b = (WHO[i] * PTS + k0) * 3, b2 = b + (k0 < PTS - 1 ? 3 : 0);
        P[j] = PATH[b] + (PATH[b2] - PATH[b]) * e; P[j + 1] = PATH[b + 1] + (PATH[b2 + 1] - PATH[b + 1]) * e;
        P[j + 2] = PATH[b + 2] + (PATH[b2 + 2] - PATH[b + 2]) * e; P[j + 3] = RAD[i] * on;
        C[j] = cb[0]; C[j + 1] = cb[1]; C[j + 2] = cb[2]; C[j + 3] = 40 + 60 * on;
      }
      const siteR = Math.max(.003, .020 * Math.pow(L.w / .055, .62));             // the one on SITE, as the view falls to it
      for (let i = 0; i < NC; i++) {
        const on = Math.max(0, Math.min(1, (c - WHEN[i] / 255) * 9)), site = i === NC - 1, j = 4 * (N + 2 * i), j2 = j + 4, b = 3 * i;
        const r = (site ? siteR : .009 + .007 * ((i * 37) % 7) / 7) * on;
        P[j] = CAT[b]; P[j + 1] = CAT[b + 1]; P[j + 2] = CAT[b + 2]; P[j + 3] = r;
        C[j] = cb[0]; C[j + 1] = cb[1]; C[j + 2] = cb[2]; C[j + 3] = 110;
        P[j2] = CAT[b]; P[j2 + 1] = CAT[b + 1]; P[j2 + 2] = CAT[b + 2] - .003; P[j2 + 3] = r * 1.55;  // the wet ring round it
        C[j2] = 226; C[j2 + 1] = 158; C[j2 + 2] = 150; C[j2 + 3] = 8;
      }
      drops.sent();
    }, anchors: { origin: [0, 0, 0] }, labels: [], cam: { default: [0, 0, 3.6, 0, 0, 0] } });
};
SETS.head.prep = () => MODELS.prep('head');
SETS.head.world = { unit: .01, at: WORLD.SITE, lw: [-.45, -.7, -3.2, -3.7] };
