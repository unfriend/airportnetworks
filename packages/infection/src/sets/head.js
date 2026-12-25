// Your head and upper neck, cut along the middle: the section in the plane of the cut and, behind it, the far half's
// walls, with the nose's three shelves, the opening of the ear's tube and the roof of the throat. Units: 1 cm, the
// origin WORLD.SITE on top of the soft palate; you face -x, the cut is z = 0 and the far half lies behind it.
// head_open 0 to 1 the section uncovers from the nose backwards; head_air 0 to 1 the air is drawn in;
// head_catch 0 to 1 what is caught sticks where it hit.
SETS.head = function (K) {
  const { THREE } = K, set = K.newSet('head'), f = FX.of(set), L = TRIP.level(set, SETS.head.world), G = L.g; f.fog(5, .09).gain(1, 1.35, 1.05, 1);
  const M = MODELS.meta('head'), PIC = Object.keys(M.pics), v3 = a => new THREE.Vector3(...a), v4 = a => new THREE.Vector4(...a);
  // Close up the cut and the walls are three pictures over the plane, one inside the other (models/head_paint.py): red what is pale or dark in a
  // tissue, green and blue the slope of its fine relief. The finer one comes in softly from its own border, so no border shows.
  const fine = { value: 1 };                                                      // 1 while the pictures hold their grain, 0 once the lawn's own cut face takes the near view
  const U = { uPale: { value: M.pale.map(v3) }, uDark: { value: M.dark.map(v3) }, uPicB: { value: PIC.map(k => v4(M.pics[k])) }, uFine: fine };
  PIC.forEach((k, i) => { U['uPic' + i] = { value: MODELS.tex('head', k) }; U['uPic' + i].value.anisotropy = 2; });
  const HEAD = `
#ifdef attribute
attribute vec4 aKind;
#endif
flat varying vec4 vK; varying vec3 vCm;
`, FHEAD = `
uniform vec3 uPale[${M.pale.length}], uDark[${M.pale.length}]; uniform vec4 uPicB[3]; uniform sampler2D uPic0, uPic1, uPic2; uniform float uFine;
float hIn(vec2 u, vec2 size, float a, float b) { vec2 e = min(u, 1.0 - u) * size; return smoothstep(a, b, min(e.x, e.y)); }
`, BODY = `
  { vec2 u0 = (vCm.xy - uPicB[0].xy) / uPicB[0].zw, u1 = (vCm.xy - uPicB[1].xy) / uPicB[1].zw, u2 = (vCm.xy - uPicB[2].xy) / uPicB[2].zw;
    float soft = 2.2 * (1.0 - uFine); vec3 s = mix(vec3(0.5), texture2D(uPic0, u0, soft).rgb, hIn(u0, uPicB[0].zw, 0.0, 1.5));
    s = mix(s, texture2D(uPic1, u1, soft).rgb, hIn(u1, uPicB[1].zw, 0.05, 0.9)); s = mix(s, texture2D(uPic2, u2, soft).rgb, hIn(u2, uPicB[2].zw, 0.03, 0.40));
    s = mix(vec3(0.5), s, smoothstep(0.02, 0.26, abs(m.n.z))); s = s * 2.0 - 1.0;   // (a face steep to the plane takes its picture stretched; under the lawn's width the picture is past its grain: taken softer, with fibres of the flesh's own laid over it, bent as the palate is)
    if (uFine < 1.0) { vec2 b = vec2(vCm.x, vCm.y + 0.42 * vCm.x * vCm.x); float red = smoothstep(1.5, 2.6, m.col.r / max(m.col.g, 0.01)), f = 0.62 * texture(uGrain, vec3(b.x * 0.35, b.y * 0.9, 1.0)).z + 0.38 * texture(uGrain, vec3(b.x * 1.1 + 0.3, b.y * 3.1, 1.0)).z; s.r += (1.0 - uFine) * red * smoothstep(0.03, 0.01, abs(vCm.z)) * smoothstep(0.80, 0.95, m.n.z) * (f - 0.5) * 0.85; }
    int k = int(vK.x + 0.5); bool hair = k == HAIR; if (hair) s = vec3(0.0);
    m.col *= s.r > 0.0 ? mix(vec3(1.0), uPale[k], s.r) : mix(vec3(1.0), uDark[k], -s.r);
    vec3 g = vec3(s.gb * RELIEF, 0.0); m.n = normalize(m.n - (g - dot(g, m.n) * m.n)); m.coat *= vK.y * (1.0 / 255.0); m.rough = clamp(m.rough * (1.0 - 0.18 * s.r), 0.08, 1.0);
    if (k == PALATE) {                                                             // round SITE the lawn goes on under this face: the same layers, at the same depths, whatever the width
      float d = -vCm.y * 1.0e4, near = (1.0 - smoothstep(0.9, 2.1, abs(vCm.x))) * (1.0 - smoothstep(0.22, 0.45, -vCm.y)) * (1.0 - uFine);
      vec3 lay = mix(vec3(0.80, 0.47, 0.37), vec3(0.42, 0.12, 0.10), smoothstep(900.0, 1150.0, d));
      lay = mix(vec3(0.86, 0.55, 0.42), lay, smoothstep(26.0, 110.0, d)); m.col = mix(m.col, lay * (0.86 + 0.28 * (s.r * 0.5 + 0.5)), near * step(0.0, d));
      m.open = mix(m.open, 0.92, near * 0.9); m.sun = mix(m.sun, 0.45, near * 0.9);   // (so close, the baked shade of a whole head would show as patches: the layers carry it)
    } }
`.replace('HAIR', M.hair).replace('PALATE', M.palate);
  // the far half lies in its own shadow: a cut head is lit for the eye, so what faces you is lit as if the light came with you
  const INTO = ' { float fc = max(dot(m.n, V), 0.0); m.open = max(m.open, 0.46 + 0.42 * fc); m.sun = max(m.sun, 0.34 * fc * fc); m.emi += m.col * 0.09; float look = smoothstep(0.30, 0.92, fc); m.coat *= smoothstep(0.32, 0.85, fc); m.rough = mix(max(m.rough, 0.95), m.rough, look); }';   // (the deepest places are a shaded lining, dark red, never black; and wet, but not a mirror where one looks along it: there the lamp's image broke up into white threads like lightning)
  const open = { value: new THREE.Vector4(0, 0, 0, 0) }, NOSE = [-7.5, .6, 0];     // the front the near half goes by
  const skin = (g, o) => {
    const m = new THREE.Mesh(g, FX.solid(set, Object.assign({ geo: g, coat: .34, rough: .42, wrap: .26, head: HEAD, fhead: FHEAD, last: 'vK = aKind; vCm = position * uBox1 + uBox0;', uniforms: U, gone: open,
      body: BODY.replace('RELIEF', '0.42') + INTO, grain: { tile: 3, scale: 14, bump: .22, col: .06, rough: .14 } }, o)));
    m.frustumCulled = false; G.add(m); return m;
  };
  const face = skin(MODELS.geo('head', 'plate')); face.material.polygonOffsetFactor = 1; face.material.polygonOffsetUnits = 24;   // (round SITE the lawn's cut lies in the same plane: from where it comes in on, this one stands a hair behind it, or the two showed through each other in triangles)
  // the walls, and a plainer cut of the same points for as long as the hall stands round them
  const whole = skin(MODELS.geo('head', 'wall', 0)), light = skin(MODELS.geo('head', 'wall', 1));

  // the breath: streams worked out offline in the section's own cavity (models/head.py), droplets carried along them
  const PTS = M.pts, BOX = M.box, un = (a, i) => BOX[i % 3] + a[i] / 65535 * BOX[3 + i % 3];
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
    veil.push({ pts, w: [.003, .007], col: '#cdbab4' });
  }
  const mist = { value: 0 }, air = FX.threads(set, veil, { light: .05, minPx: .6, part: mist }); L.g.add(air);
  const at = new THREE.Vector3();
  return Object.assign(set, { params: { head_open: 1, head_air: 0, head_catch: 0, trip_at: 0 }, mood: { top: '#2c1a1a', low: '#140b0c', pool: '#5a3230', size: .8, up: .1 },
    update(S, t) {
      if (!L.put(S)) return;
      const o = Math.max(0, Math.min(1, S.head_open));                            // the front: a ball about the nostril
      G.updateMatrix(); at.set(NOSE[0], NOSE[1], NOSE[2]).applyMatrix4(G.matrix);
      open.value.set(at.x, at.y, at.z, 34 * Math.pow(o, 1.25) * L.k);
      G.visible = o > .002;   // (shut, none of it is seen: 44,000 triangles thrown away a pixel at a time)
      whole.visible = L.lw < -1.37; light.visible = !whole.visible;
      fine.value = L.win(9, 9, -2.00, -2.32); face.material.polygonOffset = fine.value < 1;                                   // under about a centimetre the pictures are past their grain: the flesh goes on in its own colours, as the lawn's does
      const a = Math.max(0, Math.min(1, S.head_air)), c = Math.max(0, Math.min(1, S.head_catch)), P = drops.at.iPos, C = drops.at.iCol;
      mist.value = .30 * a * L.win(9, 9, -1.15, -1.45); air.visible = mist.value > .01;
      const few = L.win(9, 9, -2.70, -3.15);                                      // (drawn larger than life, for the wide view: close to the lawn they shot past your seat)
      const front = a * 1.22, soft = .06;                                         // how far into the head the breath has come
      for (let i = 0; i < N; i++) {
        const u = (PH[i] + t * SPD[i]) % 1, j = 4 * i, on = Math.max(0, Math.min(1, (front - u) / soft));
        const k = u * (PTS - 1), k0 = k | 0, e = k - k0, b = (WHO[i] * PTS + k0) * 3, b2 = b + (k0 < PTS - 1 ? 3 : 0);
        P[j] = PATH[b] + (PATH[b2] - PATH[b]) * e; P[j + 1] = PATH[b + 1] + (PATH[b2 + 1] - PATH[b + 1]) * e;
        P[j + 2] = PATH[b + 2] + (PATH[b2 + 2] - PATH[b + 2]) * e; P[j + 3] = RAD[i] * on * few;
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
      drops.visible = a > .002 || c > .002; drops.sent();
    }, anchors: { origin: [0, 0, 0] }, labels: [], cam: { default: [0, 0, 3.6, 0, 0, 0] } });
};
SETS.head.prep = () => MODELS.prep('head');
SETS.head.world = { unit: .01, at: WORLD.SITE, lw: [-.45, -.7, -3.2, -3.7] };
