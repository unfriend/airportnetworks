// The arrivals hall (notes/hall.md): two friends, their breath, everybody else. Metres, the origin on the floor between the two.
// hall_talk 0 to 1 the breath's cloud; hall_day 0 evening, 1 morning; hall_mask, hall_air 0 to 1 the two cuts; hall_spread 0 to 1 who has breathed it lights up; hall_you 0 to 1 the near half of your head opens (radius from the nose)
SETS.hall = function (K) {
  const { THREE } = K, set = K.newSet('hall'), f = FX.of(set), L = TRIP.level(set, SETS.hall.world), G = L.g; f.fog(1e6, 1e-6);
  const { sin, cos, exp, max, min, abs, PI } = Math, sm = (a, b, x) => { x = (x - a) / (b - a); x = x < 0 ? 0 : x > 1 ? 1 : x; return x * x * (3 - 2 * x); };
  // -- the two
  const T = MODELS.meta('halltwo'), geo = n => { const g = new THREE.BufferGeometry(), at = (k, w, norm) => g.setAttribute(k, new THREE.BufferAttribute(MODELS.arr('halltwo', n + '.' + k), w, norm)); at('position', 3, true); at('aN', 2, true); at('aCol', 4, true); at('aBake', 4, true); at('aUv', 2, true); at('aKind', 4, false); at('aRig', 4, true); at('aMa', 4, true); at('aMb', 4, true); at('aMc', 4, true); g.setIndex(new THREE.BufferAttribute(MODELS.arr('halltwo', n + '.index'), 1)); g.userData = { box: T[n].box }; g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, .9, 0), 3); return g; };
  const v4 = () => new THREE.Vector4(0, 0, 0, 1), v3 = a => new THREE.Vector3(...a), RF = T['friend.rig'], RY = T['you.rig'];
  const U = { uSkin: { value: MODELS.tex('halltwo', 'skin') }, uHair: { value: MODELS.tex('halltwo', 'hair') }, uHQ: { value: [v4(), v4()] }, uNk: { value: [v3(RF.neck), v3(RY.neck)] }, uMo: { value: [new THREE.Vector4(), new THREE.Vector4()] }, uMs: { value: new THREE.Vector4(...T.morph) }, uArmQ: { value: [v4(), v4()] }, uArmP: { value: [v3(RF.elbow), v3(RF.wrist)] }, uSw: { value: [new THREE.Vector4(), new THREE.Vector4()] }, uFw: { value: [v3(RF.forward), v3(RY.forward)] }, uOpen: { value: 0 }, uTie: { value: new THREE.Vector3(.385, 1.625, 0) } };
  const HEAD = `
attribute vec4 aKind, aRig, aMa, aMb, aMc; uniform vec4 uHQ[2], uMo[2], uMs, uArmQ[2], uSw[2]; uniform vec3 uNk[2], uArmP[2], uFw[2];
flat varying float vKi, vWho; varying vec3 vMet; vec3 hRest;
void hLive(inout vec3 p, inout vec3 n) {
  int w = int(aKind.y + 0.5); vKi = aKind.x; vWho = aKind.y; hRest = p; vec4 mo = uMo[w] * uMs;
  p += aMa.xyz * mo.x + vec3(aMa.w, aMb.xy) * mo.y + vec3(aMb.zw, aMc.x) * mo.z + aMc.yzw * mo.w;
  { vec3 q = p - uNk[w]; vec4 h = uHQ[w]; vec4 k = normalize(mix(vec4(0.0, 0.0, 0.0, 1.0), h, aRig.x)); p = uNk[w] + fxTurn(k, q); n = fxTurn(k, n); }
  if (w == 0 && aKind.z < 0.5 && aRig.y > 0.0) { vec4 a = normalize(mix(vec4(0.0, 0.0, 0.0, 1.0), uArmQ[0], aRig.y)), b = normalize(mix(vec4(0.0, 0.0, 0.0, 1.0), uArmQ[1], aRig.z)); p = uArmP[1] + fxTurn(b, p - uArmP[1]); p = uArmP[0] + fxTurn(a, p - uArmP[0]); n = fxTurn(a, fxTurn(b, n)); }
  p += (uFw[w] + vec3(0.0, 0.35, 0.0)) * (aRig.w * uSw[w].w * (1.0 - aRig.x)); float y = p.y / 1.5; p.xz += uSw[w].xy * y * y; vMet = p;
}
`;
  // your head opens from the nose backwards: the half towards you is let go inside a growing front; its rim is flesh, lit
  const CUT = `
  float hD = length((vMet - vec3(0.162, 1.542, 0.0)) * vec3(1.0, 0.92, 1.0)) - uOpen, hZ = vMet.z;
#ifdef H_CUT
  if (vWho > 0.5 && CUTS) { fxCov *= fxEdge(max(-hZ, hD)); float e = (1.0 - smoothstep(0.0, 0.0035, hD)) * step(0.0, hZ) * step(0.004, uOpen); m.col = mix(m.col, vec3(0.62, 0.16, 0.12), e); m.emi += vec3(0.30, 0.10, 0.07) * e; m.rough = mix(m.rough, 0.3, e); }
#endif
`;
  const BODY = `
  if (vKi < 0.5) {   // woollen cloth: felt, a stitched hem, a bloom at the edge
    float rim = vUv.x / 8.0, e = max(fwidth(rim), 1e-5); m.col *= 1.0 - 0.45 * exp(-pow((rim - 0.011) / (0.0009 + e), 2.0)) * (0.0009 / (0.0009 + 0.5 * e));
    float b = 1.0 - max(dot(m.n, V), 0.0); m.emi += m.col * (0.22 * b * b * b * m.open);
  } else {
    m.n = normalize(vN);
#ifdef FX_BOTH
    if (!gl_FrontFacing) m.n = -m.n;
#endif
    m.col = vCol.rgb; m.rough = vCol.a;
    if (vKi < 1.5) {   // skin
      vec4 t = texture2D(uSkin, vUv); m.col *= t.rgb * t.rgb; vec2 dx = dFdx(vUv), dy = dFdy(vUv); float hx = texture2D(uSkin, vUv + dx).a - t.a, hy = texture2D(uSkin, vUv + dy).a - t.a;
      vec3 px = dFdx(vMet), py = dFdy(vMet), r1 = cross(py, m.n), r2 = cross(m.n, px); float det = dot(px, r1); m.n = normalize(abs(det) * m.n - sign(det) * 0.00045 * (hx * r1 + hy * r2));
      m.wrap = 0.42; m.rough = 0.50 - 0.10 * (t.a - 0.5) + 0.05 * (1.0 - vWho);
    } else if (vKi < 2.5) { vec3 t = texture2D(uSkin, vUv).rgb; float lid = smoothstep(0.12, 0.75, vBake.x); m.col *= t * t * (0.26 + 0.42 * lid) * vec3(1.0, 0.94, 0.90); m.rough = 0.14; m.open *= 0.5 * lid; m.sun *= lid; }
    else if (vKi < 3.5) {   // knitted: two legs a stitch, each a thread that lies on the next
      vec2 s = (vUv - 0.5) * 512.0, fw = fwidth(s); float k = 1.0 - smoothstep(0.16, 0.42, max(fw.x, fw.y)); vec3 h; const float E = 0.06;
      for (int i = 0; i < 3; i++) { vec2 q = s + (i == 1 ? vec2(E, 0.0) : i == 2 ? vec2(0.0, E) : vec2(0.0)); float x = abs(fract(q.x) - 0.5), y = fract(q.y + x * 1.7) - 0.5, a = 1.0 - pow(abs(x - 0.25) * 3.6, 2.0), b = 1.0 - 2.4 * y * y; float v = max(a, 0.0) * max(b, 0.0); if (i == 0) h.x = v; else if (i == 1) h.y = v; else h.z = v; }
      vec3 px = dFdx(vMet), py = dFdy(vMet); vec2 sx = dFdx(s), sy = dFdy(s); vec2 g = (h.yz - h.x) / E; float hx = dot(g, sx), hy = dot(g, sy); vec3 r1 = cross(py, m.n), r2 = cross(m.n, px); float det = dot(px, r1);
      m.n = normalize(abs(det) * m.n - sign(det) * 0.0016 * k * (hx * r1 + hy * r2)); m.col *= mix(1.0, 0.42 + 0.72 * h.x, k); float b = 1.0 - max(dot(normalize(vN), V), 0.0); m.emi += vCol.rgb * (0.16 * b * b * m.open);
    } else m.wrap = 0.1 + 0.3 * step(5.5, vKi);
  }
  if (!gl_FrontFacing) { m.sun *= 0.3; m.open *= 0.5; }
`;
  const two = (n, cut) => FX.solid(set, { geo: cut ? GY : n === 'you' ? GY : GF, col: '#ffffff', side: THREE.DoubleSide, uv: true, thin: .5, grain: { tile: 7, scale: 9, bump: .3, col: .3, rough: .1 }, soft: cut, defines: cut ? { H_CUT: 1 } : {}, uniforms: U, head: HEAD.replace(/^/, '#ifndef FX_FRAG\n').concat('#endif\n'), fhead: 'flat varying float vKi, vWho; varying vec3 vMet; uniform sampler2D uSkin; uniform float uOpen;', move: 'hLive(p, n);', last: 'vL = hRest;', body: BODY + CUT.replace('CUTS', 'vKi > 0.5 && vKi != 3.0 && vKi != 4.0') });
  const GF = geo('friend'), GY = geo('you'), GC = geo('cards'), H2 = m => { m.fragmentShader = '#define FX_FRAG\n' + m.fragmentShader; return m; };
  const add = (g, m, o) => { const e = new THREE.Mesh(g, m); e.frustumCulled = false; if (o) e.renderOrder = o; G.add(e); return e; };
  const friend = add(GF, H2(two('friend'))), MY = H2(two('you')), MC = H2(two('you', true)), you = add(GY, MY);
  const HAIR = cut => H2(FX.solid(set, { geo: GC, col: '#ffffff', side: THREE.DoubleSide, uv: true, soft: true, defines: cut ? { H_CUT: 1 } : {}, uniforms: U, head: HEAD.replace(/^/, '#ifndef FX_FRAG\n').concat('#endif\n'), fhead: 'flat varying float vKi, vWho; varying vec3 vMet; uniform sampler2D uHair; uniform float uOpen; uniform vec3 uTie;', move: 'hLive(p, n);', body: `
  { vec4 t = texture2D(uHair, vUv); float a = t.a; if (vKi > 2.5) { m.col = t.rgb * t.rgb * vec3(0.52, 0.40, 0.34); m.rough = 0.92; m.wrap = 0.35; vec3 T = normalize(vMet - uTie); T = normalize(T - m.n * dot(T, m.n) + 0.6 * (t.g - 0.30) * m.n); vec3 H1 = normalize(uKey + V), H2 = normalize(vec3(0.62, 0.35, -0.7) + V); float a1 = sqrt(max(0.0, 1.0 - pow(dot(T, H1), 2.0))), a2 = sqrt(max(0.0, 1.0 - pow(dot(T, H2), 2.0))); m.emi += t.g * (vec3(0.42, 0.30, 0.20) * pow(a1, 60.0) * m.sun + vec3(0.10, 0.14, 0.22) * pow(a2, 22.0) * m.open); } else { m.col = vWho < 0.5 ? vec3(0.012, 0.009, 0.008) : vec3(0.05, 0.03, 0.022); m.rough = 0.9; m.wrap = 0.4; }
    if (vKi > 2.5 && vMet.x < uTie.x - 0.02) { float far = length(fwidth(vUv)) * 1536.0; a = mix(smoothstep(0.0, 0.42, textureLod(uHair, vUv, 4.0).a - 0.62 + 0.9 * (t.g - 0.28)) * step(0.3, a), smoothstep(0.25, 0.6, textureLod(uHair, vUv, 1.0).a), smoothstep(1.2, 3.0, far)); }
    fxCov *= smoothstep(vKi > 2.5 ? 0.10 : 0.03, vKi > 2.5 ? 0.62 : 0.42, a); }` + CUT.replace('CUTS', 'true') }));
  const cards = add(GC, HAIR(true), 2);
  // -- the hall: its light is worked out ahead for an evening and for a morning (models/hall-place.py)
  const HP = MODELS.meta('hallplace'), pic = n => ({ value: MODELS.tex('hallplace', n) }), packed = (file, n, box, at) => { const g = new THREE.BufferGeometry(); for (const [k, w, norm] of at) g.setAttribute(k, new THREE.BufferAttribute(MODELS.arr(file, n + '.' + k), w, norm)); g.setIndex(new THREE.BufferAttribute(MODELS.arr(file, n + '.index'), 1)); g.userData = { box }; return g; };
  const P = { uDay: { value: 0 }, uFl0: pic('floor0'), uFl1: pic('floor1'), uOut0: pic('out0'), uOut1: pic('out1'), uCeil: pic('ceil'), uSigns: pic('signs') }, SC = HP.scale.toFixed(3);
  const EYE = 'flat varying vec3 vEye; varying vec3 vMet; uniform float uDay;', TOEYE = 'vEye = (eye - W[3].xyz) * mat3(W) / dot(W[0].xyz, W[0].xyz);', NOLIGHT = 'm.col = vec3(0.0); m.open = 0.0; m.sun = 0.0; m.rough = 1.0;';
  const HOUSE = `uniform sampler2D uFl0, uFl1, uOut0, uOut1, uCeil;
vec3 hSq(vec4 c) { return c.rgb * c.rgb * ${SC}; }
vec3 hOut(vec3 d, float lod) { float k = 38.0 / max(-d.z, 0.05); vec2 u = vec2(0.5 + d.x * k / 84.0, 1.0 - (1.8 + d.y * k) / 21.0); return mix(hSq(textureLod(uOut0, u, lod)), hSq(textureLod(uOut1, u, lod)), uDay); }
vec3 hCeil(vec3 p, vec3 d, float lod) { vec3 q = p + d * ((9.0 - p.y) / max(d.y, 0.02)); vec2 u = vec2((q.x + 42.0) / 84.0, (q.z + 34.0) / 60.0); return hSq(textureLod(uCeil, u, lod)) * (1.0 - 0.8 * uDay) * step(abs(u.x - 0.5), 0.5) * step(abs(u.y - 0.5), 0.5); }
`;
  const hg = packed('hallplace', 'hall', HP.hall.box, [['position', 3, true], ['aN', 2, true], ['aCol', 4, true], ['aBake', 4, true], ['aUv', 2, true]]);
  add(hg, FX.solid(set, { geo: hg, col: '#ffffff', side: THREE.DoubleSide, uv: true, near: 1.05, uniforms: P, head: EYE + ' varying vec4 vDay; uniform sampler2D uSigns;', move: 'vMet = p; vDay = vec4(aBake.rgb * aBake.rgb, aBake.a);', last: TOEYE, body: `{ vec3 s = texture2D(uSigns, vUv).rgb, c = mix(vCol.rgb, vDay.rgb, uDay) * ${SC} * s * s; if (vEye.z > 26.0 && vMet.z > 25.7) c = mix(vec3(0.022, 0.027, 0.044), vec3(0.45), uDay); ${NOLIGHT} m.emi = c; }` }));
  // -- the floor: pale slabs, broad darker courses, what the lamps and the window lay on it and what it throws back
  const flat = (x0, x1, z0, z1, y) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([x0, y, z1, x1, y, z1, x1, y, z0, x0, y, z0], 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute([0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); return g; };
  const FL = `
  vec3 D = normalize(vMet - vEye); vec2 q = vMet.xz, fw = fwidth(q) + 1e-5; vec2 u = vec2((q.x + 42.0) / 84.0, (q.y + 34.0) / 60.0); vec3 irr = mix(hSq(texture2D(uFl0, u)), hSq(texture2D(uFl1, u)), uDay);
  vec2 s = q / vec2(1.2, 0.8), id = floor(s), e = abs(fract(s) - 0.5) * vec2(1.2, 0.8); float joint = clamp((max(e.x - 0.6, e.y - 0.4) + 0.0022) / (max(fw.x, fw.y)) + 0.5, 0.0, 1.0) * min(1.0, 0.0044 / max(fw.x, fw.y) + 0.08), h = fract(sin(dot(id, vec2(12.9898, 78.233))) * 43758.5453);
  vec2 b = abs(fract((q + vec2(4.8, 4.0)) / vec2(9.6, 8.0)) - 0.5) * vec2(9.6, 8.0); float course = 1.0 - smoothstep(0.0, max(fw.x, 0.004), b.x - 0.6) * smoothstep(0.0, max(fw.y, 0.004), b.y - 0.4);
  vec3 alb = mix(vec3(0.60, 0.555, 0.49), vec3(0.34, 0.32, 0.305), course) * (0.93 + 0.14 * h) * (1.0 + 0.10 * (g.z - 0.5)); alb *= 1.0 - 0.55 * joint;
  vec3 R = vec3(D.x, -D.y, D.z); float f = 0.045 + 0.90 * pow(1.0 - clamp(-D.y, 0.0, 1.0), 5.0); f *= 1.0 - 0.5 * joint; R = normalize(R + vec3(g.x - 0.5, 0.0, g.y - 0.5) * 0.012);
  vec3 back = vec3(0.0); float t = (-34.0 - vMet.z) / min(R.z, -0.01), hy = t * R.y; vec3 room = irr * vec3(0.30, 0.29, 0.28) + 0.02;
  if (R.z < 0.0 && abs(vMet.x + R.x * t) < 42.0) { for (int i = 0; i < 4; i++) { vec3 r = normalize(R + vec3(0.0, (float(i) - 1.5) * 0.030, 0.0)); back += hOut(r, 4.2) * 0.25; } back *= 1.0 - smoothstep(13.0, 16.0, hy); } else back = room;
  back += hCeil(vMet, R, 2.6) * 0.8;
  ${NOLIGHT} m.emi = alb * irr * 0.92 + back * f;
  { vec2 o = max(abs(q - vec2(0.0, -4.0)) - vec2(42.0, 30.0), 0.0); float d = length(o); if (d > 0.0) m.emi = mix(vec3(0.014, 0.020, 0.036) + vec3(0.13, 0.075, 0.034) * exp(-d / 9.0), vec3(0.42), uDay); }   // (outside: wet ground in the fog)
`;
  { const g = flat(-170, 170, -170, 170, 0); add(g, FX.solid(set, { geo: g, col: '#ffffff', uniforms: P, grain: { tile: 2, scale: .9, bump: 0, col: 0, rough: 0 }, head: EYE + HOUSE, move: 'vMet = p;', last: TOEYE, body: FL }), -2); }
  // -- what the window shows once the land outside has gone, with the hall's own lamps in the glass; and the roof's panes but the one that stands open
  const SHOW = { value: 1 };
  { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-42, 0, -34.2, 42, 0, -34.2, 42, 17, -34.2, -42, 17, -34.2, 42.2, 5, -34, 42.2, 5, 26, 42.2, 15, 26, 42.2, 15, -34, -42.2, 5, 26, -42.2, 5, -34, -42.2, 15, -34, -42.2, 15, 26], 3)); g.setIndex([0, 1, 2, 0, 2, 3, 4, 5, 6, 4, 6, 7, 8, 9, 10, 8, 10, 11]); g.computeVertexNormals(); add(g, FX.solid(set, { geo: g, part: SHOW, uniforms: P, head: EYE + HOUSE, move: 'vMet = p;', last: TOEYE, body: `vec3 D = normalize(vMet - vEye), R = vec3(D.x, D.y, -D.z); ${NOLIGHT} if (abs(vMet.x) > 42.1) { R = vec3(-D.x, D.y, D.z); D = vec3(D.z * sign(vMet.x), D.y, -abs(D.x)); } m.emi = hOut(D, 0.6) * 0.96 + (R.y > 0.0 ? hCeil(vMet, R, 2.0) * 0.10 : vec3(0.0)) + vec3(0.006, 0.005, 0.004);` })); }
  { const v = [], ix = [], y = x => 17.03 - 2 * (x / 42) * (x / 42), X = [-42, -37, -31, -25, -19, -13, -7, -1, 5, 11, 17, 23, 29, 35, 42], Z = [-34, -30, -24, -18, -12, -6, 0, 6, 12, 18, 24, 26]; for (let i = 0; i < 14; i++) for (let j = 0; j < 11; j++) { if (X[i] === -1 && Z[j] === 18) continue; const n = v.length / 3; v.push(X[i], y(X[i]), Z[j + 1], X[i + 1], y(X[i + 1]), Z[j + 1], X[i + 1], y(X[i + 1]), Z[j], X[i], y(X[i]), Z[j]); ix.push(n, n + 1, n + 2, n, n + 2, n + 3); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.setIndex(ix); g.computeVertexNormals(); add(g, FX.solid(set, { geo: g, side: THREE.DoubleSide, near: 1.05, uniforms: P, head: EYE + HOUSE, move: 'vMet = p;', last: TOEYE, body: `vec3 D = normalize(vMet - vEye); ${NOLIGHT} float up = clamp(D.y, 0.0, 1.0); m.emi = D.y > 0.0 ? mix(mix(vec3(0.052, 0.046, 0.050), vec3(0.030, 0.034, 0.050), up), mix(vec3(0.74, 0.73, 0.71), vec3(0.84, 0.84, 0.83), up), uDay) : vec3(0.05, 0.04, 0.035); fxCov *= D.y > 0.0 ? 1.0 : 0.2;` }), 1); }
  // -- everybody else (models/hall-crowd.py): [who, how fine, evening x, z, faces, morning x, z, faces, coats, walks at metres a second or the case of ..]
  const CM = MODELS.meta('hallcrowd'), WHO = [
    ['waits', 0, -4.3, -6.4, 55, -2.3, -3.1, 120, 0, 4], ['camel', 0, -3.5, -5.9, -125, 2.6, -4.3, -60, 1, 9], ['hugA', 0, 3.3, -7.6, 90, 6.2, -9.6, 90, 2, 8], ['hugB', 0, 3.68, -7.6, -90, 6.58, -9.6, -90, 3, 0], ['tall', 0, -2.3, -11.5, 70, -3.9, -6.3, 40, 4, 1], ['tote', 0, -1.42, -11.3, -100, -1.2, -4.4, -150, 5, 6], ['veil', 0, -1.9, -12.3, 10, -3.1, -5.8, -130, 6, 2], ['crossed', 0, 6.1, -10.4, -20, 3.4, -5.0, 160, 7, 3],
    ['kid', 1, 6.8, -10.0, -70, 4.1, -4.7, -120, 8, 10], ['teen', 1, -7.1, -9.0, 30, -7.6, -8.8, 60, 9, 5], ['capman', 1, 8.9, -5.4, 60, -9.5, -12, 20, 4, 6], ['oldie', 1, 9.6, -5.0, -120, -8.8, -11.6, -150, 5, 7], ['walkF', 1, 6, -15.5, 0, -8, -7.4, 0, 1, 0, 1.12], ['walkP', 1, -17, -18.7, 0, 13, -14, 0, 3, 9, -1.28], ['walkM', 1, 31, -13.6, 0, 20, -10.6, 0, 0, 4, -1.05], ['walkA', 1, 20, 8.6, 0, -2, 7.5, 0, 7, 2, .98],
    ['driver', 1, 2.7, 10.5, 0, -6, 12, 20, 10, 10], ['strap', 1, -3.4, 11, 170, 3, 12.6, 0, 9, 3], ['waves', 1, 1.5, 13.2, 0, -1.2, 9.4, 40, 2, 8], ['sits', 1, -5.52, -20.44, 4, -5.52, -20.44, 4, 6, 0], ['sitF', 1, -4.28, -20.4, 4, -9.1, -20.5, -3, 5, 1], ['sits', 1, -9.7, -20.5, -3, 23.95, -4.3, -90, 3, 7], ['sitF', 1, 23.95, .3, -90, 23.95, .9, -90, 8, 4], ['camel', 1, -12.2, -24.4, 150, 11.2, -13.2, 30, 3, 0], ['waits', 1, 8.2, -22, 100, -14, -9, 0, 10, 5], ['tote', 1, 9.1, -22.3, -80, 9.4, -21, 60, 1, 3],
    ['tall', 1, -17.6, -11.8, 60, -20.5, -9, 80, 6, 0], ['crossed', 1, -16.8, -11.3, -130, -19.6, -8.8, -100, 2, 8], ['veil', 1, -24.9, -14.3, 130, 14.2, -9.6, 200, 9, 3], ['strap', 1, -23.8, -15.3, -50, 12, -17, 170, 0, 2], ['teen', 1, -27.6, -19.1, 200, -27.0, -19, 190, 7, 6], ['waits', 1, 14.4, -15.6, 160, 14.4, -15.6, 160, 4, 9], ['oldie', 1, 15.7, -15.1, 170, 21, -15, 200, 6, 1], ['kid', 1, 16.3, -14.8, 190, 10.2, -20.6, -60, 2, 5], ['capman', 1, 20.3, -13.9, 200, 17.2, -14.6, 180, 9, 0],
    ['walkF', 1, -20, -27.6, 0, 9, -28, 0, 6, 5, -1.1], ['walkP', 1, 12, -29.4, 0, -20, -24, 0, 8, 1, 1.2], ['walkA', 1, -30, -22.6, 0, 26, -21.4, 0, 2, 3, 1.02], ['walkM', 1, -11, 17, 0, 7, 16, 0, 5, 7, .95],
    ['cabin', 0, -.70, .26, 84, .74, .24, -84, 0, 3], ['big', 0, .62, .1, 0, 0, 0, 0, 1, 1, 0, 0], ['cabin', 0, -.5, .2, 0, 0, 0, 0, 2, 2, 0, 2], ['big', 0, -.55, .1, 10, 0, 0, 0, 3, 3, 0, 7], ['cabin', 0, -.42, .1, 0, 0, 0, 0, 4, 4, 0, 12], ['cabin', 0, .42, .08, 0, 0, 0, 0, 5, 5, 0, 14], ['big', 0, .5, .15, 5, 0, 0, 0, 0, 0, 0, 17], ['duffel', 0, .45, .2, 40, 0, 0, 0, 1, 1, 0, 9], ['cabin', 0, -.42, .1, 0, 0, 0, 0, 2, 2, 0, 35], ['big', 0, .6, 0, 0, 0, 0, 0, 3, 3, 0, 26]], NW = WHO.length;
  // -- one mesh of them all
  const cg = new THREE.BufferGeometry(), NV = WHO.map(w => MODELS.arr('hallcrowd', w[0] + '.' + min(w[1], CM.figures[w[0]].tris.length - 1) + '.position').length / 3), NI = WHO.map(w => MODELS.arr('hallcrowd', w[0] + '.' + min(w[1], CM.figures[w[0]].tris.length - 1) + '.index').length), sum = a => a.reduce((x, y) => x + y, 0);
  { const nv = sum(NV), ni = sum(NI), A = { position: [3, Uint16Array], aN: [2, Int16Array], aCol: [4, Uint8Array], aBake: [4, Uint8Array], aRig: [4, Uint8Array] }, B = {}; for (const k in A) B[k] = new A[k][1](nv * A[k][0]); const who = new Uint8Array(nv * 4), piv = new Uint8Array(nv * 4), ix = nv < 65536 ? new Uint16Array(ni) : new Uint32Array(ni); let v = 0, i0 = 0;
    WHO.forEach((w, i) => { const F = CM.figures[w[0]], n = w[0] + '.' + min(w[1], F.tris.length - 1) + '.', m = NV[i]; for (const k in A) B[k].set(MODELS.arr('hallcrowd', n + k), v * A[k][0]); const kd = MODELS.arr('hallcrowd', n + 'aKind'), id = MODELS.arr('hallcrowd', n + 'index'), a = Math.round(min(1, F.hip / 2) * 255), b = Math.round(min(1, F.knee / 2) * 255), c = Math.round(min(1, F.arm / 2) * 255), z = Math.round((F.z + .5) * 255); for (let j = 0; j < m; j++) { const o = 4 * (v + j); who[o] = i; who[o + 1] = kd[j]; piv[o] = a; piv[o + 1] = b; piv[o + 2] = c; piv[o + 3] = z; } for (let j = 0; j < id.length; j++) ix[i0 + j] = id[j] + v; v += m; i0 += id.length; });
    for (const k in A) cg.setAttribute(k, new THREE.BufferAttribute(B[k], A[k][0], true)); cg.setAttribute('aWho', new THREE.BufferAttribute(who, 4, false)); cg.setAttribute('aPiv', new THREE.BufferAttribute(piv, 4, true)); cg.setIndex(new THREE.BufferAttribute(ix, 1)); cg.userData = { box: CM.box }; }
  // -- what they wear: ten colours each, for the evening and for the morning
  const COATS = ['#2c3547', '#6f5c48', '#3b4540', '#4a4a50', '#23262e', '#7a5c33', '#4d5566', '#53403b', '#5d6b72', '#3f3a55', '#1f2024'], LEGC = ['#22252c', '#2a3142', '#33373f', '#4b4640', '#2e3a50'], ACCS = ['#8c7036', '#54697d', '#7f7468', '#4f6a5c', '#5a4a6d', '#96795a'], CASE = ['#2f3f48', '#25272c', '#5d5f63', '#54492f', '#2c3a33', '#3a3144'], sq = c => { const l = FX.lin(c); return l.map(v => Math.round(Math.sqrt(v) * 255)); };
  const pal = new Uint8Array(20 * NW * 4).fill(255), put = (i, j, c) => pal.set(sq(c), 4 * (i * 20 + j)); WHO.forEach((w, i) => { const F = CM.figures[w[0]], kn = F.kin || [0, 0, 1], sk = kn[0] > .6 ? ['#7c5039', '#65402d', '#8d5f45'][i % 3] : kn[0] > .3 ? '#ad7a58' : ['#c89f86', '#bf9176', '#caa68f'][i % 3], hr = F.age > 60 ? '#a9a59d' : kn[0] > .5 || kn[1] > .5 ? '#1d1715' : ['#2b1f19', '#553a26', '#3f2c20', '#7b6347'][i % 4]; for (const d of [0, 1]) { const c = w[d ? 9 : 8], o = d * 10, r = i * 7 + d * 3 + c; if (!F.kin) { put(i, o + 6, CASE[c % 6]); put(i, o + 7, '#1d1e21'); continue; } [sk, hr, ['#b9b2a6', '#8a9bb0', '#d6d0c4'][r % 3], LEGC[r % 5], ['#1b1a1c', '#4c3a2d', '#a9a49a'][r % 3], COATS[c % 11], ACCS[r % 6], '#1e1f23', '#c4c0b6', ACCS[(r + 2) % 6]].forEach((h, j) => put(i, o + j, h)); } });
  const palT = new THREE.DataTexture(pal, 20, NW, THREE.RGBAFormat, THREE.UnsignedByteType); palT.needsUpdate = true;
  const LP = MODELS.arr('hallplace', 'lamps'), lit = (x, z) => { let e = 0; for (let i = 0; i < LP.length; i += 4) { const a = x - LP[i], b = LP[i + 1] - 1.3, c = z - LP[i + 2], l2 = a * a + b * b + c * c, d = b / Math.sqrt(l2); e += LP[i + 3] * 66 * Math.pow(d, 7) / l2; } return min(1.35, .32 + .70 * e); };
  const Q = { uWho: { value: WHO.map(() => new THREE.Vector4()) }, uWhoB: { value: WHO.map(() => new THREE.Vector4()) }, uPal: { value: palT }, uDay: P.uDay, uSwing: { value: 1 } }, LIT = WHO.map(w => [0, 0]);
  const CROWD = `
attribute vec4 aWho, aRig, aPiv; uniform vec4 uWho[${NW}], uWhoB[${NW}]; uniform highp sampler2D uPal;
vec2 hTurn(vec2 v, float a) { float s = sin(a), c = cos(a); return vec2(v.x * c - v.y * s, v.x * s + v.y * c); }
void hWalk(inout vec3 p, inout vec3 n) {
  int i = int(aWho.x + 0.5); vec4 w = uWho[i], b = uWhoB[i];
  if (b.x > 0.5) { float s = sin(w.w), c = cos(w.w), side = step(aRig.x, aRig.y), leg = max(aRig.x, aRig.y), sg = 1.0 - 2.0 * side, arm = aRig.w * -s + aBake.w * s; vec2 K = vec2(aPiv.y * 2.0, aPiv.w - 0.5), H = vec2(aPiv.x * 2.0, aPiv.w - 0.5), A = vec2(aPiv.z * 2.0, aPiv.w - 0.5);
    float kb = aRig.z * (0.10 + 0.95 * pow(max(sg * c, 0.0), 1.6)), th = leg * (0.38 * sg * s + 0.06); p.yz = K + hTurn(p.yz - K, kb); n.yz = hTurn(n.yz, kb); p.yz = H + hTurn(p.yz - H, -th); n.yz = hTurn(n.yz, -th); p.yz = A + hTurn(p.yz - A, -0.34 * arm); p.y -= 0.028 * s * s; }
  else p.xz += vec2(sin(w.w * 0.7), sin(w.w * 0.53 + 1.0)) * (0.006 * p.y * p.y) * b.w;
  float a = w.z, s = sin(a), c = cos(a); p.xz = vec2(p.x * c + p.z * s, p.z * c - p.x * s) + w.xy; n.xz = vec2(n.x * c + n.z * s, n.z * c - n.x * s);
}
`, CV = 'flat varying float vCv; uniform float uDay;';
  const crowdMat = soft => H2(FX.solid(set, { geo: cg, col: '#ffffff', side: THREE.DoubleSide, wrap: .15, near: soft ? 1.05 : 0, soft, uniforms: Q, head: CV + '\n#ifndef FX_FRAG\n' + CROWD + '\n#endif\n', move: 'hWalk(p, n); { int i = int(aWho.x + 0.5), k = int(aWho.y + 0.5); ivec2 q = ivec2(k + (uDay > 0.5 ? 10 : 0), i); vec3 c = texelFetch(uPal, q, 0).rgb; vCol.rgb *= c * c; vCv = uWhoB[i].z; vBake.y *= uWhoB[i].y; vBake.x *= mix(0.55 + 0.45 * uWhoB[i].y, 1.0, uDay); vBake.z = 0.0; }', body: soft ? 'fxCov *= vCv;' : '' }));
  const CS = crowdMat(false), CT = crowdMat(true), crowd = add(cg, CS);
  // -- where they touch the floor, and what the polished stone gives back of them: two cards each
  const blend = m => { const f_ = set.fx, whole = () => f_.uMelt.value > .999, get = (k, v) => Object.defineProperty(m, k, { configurable: true, enumerable: true, get: v, set() {} }); get('blending', () => THREE.CustomBlending); get('transparent', () => false); get('alphaToCoverage', () => false); get('blendSrc', () => (whole() ? THREE.SrcAlphaFactor : THREE.OneFactor)); m.depthWrite = false; return m; };
  const NS = NW + 2; { const v = [], id = [], ix = []; for (let i = 0; i < NS; i++) for (const k of [0, 1]) { const n = v.length / 3; for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { v.push(a, b, k); id.push(i); } ix.push(n, n + 1, n + 2, n, n + 2, n + 3); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(v.map((q, i) => (i % 3 === 1 ? 1 : 0)), 3)); g.setAttribute('aId', new THREE.Float32BufferAttribute(id, 1)); g.setIndex(ix);
    const m = blend(FX.solid(set, { geo: g, side: THREE.DoubleSide, soft: true, uniforms: { uWho: Q.uWho, uWhoB: Q.uWhoB, uPal: Q.uPal, uDay: P.uDay, uTwo: { value: [new THREE.Vector4(-.34, 0, 1, 1), new THREE.Vector4(.36, 0, 1, 1)] } }, head: 'varying vec3 vCard; flat varying vec3 vHue; flat varying float vCv; uniform float uDay;\n#ifndef FX_FRAG\n' + `attribute float aId; uniform vec4 uWho[${NW}], uWhoB[${NW}], uTwo[2]; uniform highp sampler2D uPal;` + '\n#endif\n',
      move: `int i = int(aId + 0.5); vec4 w = i < ${NW} ? uWho[i] : vec4(uTwo[i - ${NW}].xy, 1.57, 0.0), b = i < ${NW} ? uWhoB[i] : vec4(0.0, 1.0, uTwo[i - ${NW}].zw); bool cs = i >= ${NW - 10} && i < ${NW}; vCard = vec3(position.xy, position.z); vCv = b.z; vec3 cc = i < ${NW} ? texelFetch(uPal, ivec2((cs ? 6 : 5) + (uDay > 0.5 ? 10 : 0), i), 0).rgb : (i == ${NW} ? vec3(0.17, 0.20, 0.25) : vec3(0.60, 0.50, 0.38)); vHue = cc * cc * b.y;
      { mat4 W0 = uSI * modelMatrix; vec3 e = (fxEye() - W0[3].xyz) * mat3(W0) / dot(W0[0].xyz, W0[0].xyz); vec2 to = normalize(e.xz - w.xy), sd = vec2(to.y, -to.x); if (position.z < 0.5) { float s = sin(w.z), c = cos(w.z); vec2 q = position.xy * (cs ? vec2(0.42, 0.32) : vec2(0.46, 0.40)); p = vec3(w.x + q.x * c + q.y * s, 0.004, w.y + q.y * c - q.x * s); } else { float hh = cs ? 0.75 : 1.72; p = vec3(w.x + sd.x * position.x * 0.34, -hh * (0.5 + 0.5 * position.y), w.y + sd.y * position.x * 0.34); } n = vec3(0.0, 1.0, 0.0); }`,
      body: `${NOLIGHT} if (vCard.z < 0.5) { float r = dot(vCard.xy, vCard.xy); fxCov = (0.72 - 0.25 * uDay) * exp(-3.2 * r) * smoothstep(1.0, 0.6, r); m.emi = vec3(0.012, 0.011, 0.012); } else { float y = 0.5 + 0.5 * vCard.y, wide = mix(0.62, 0.34, smoothstep(0.0, 0.5, y)) * (1.0 - 0.35 * smoothstep(0.80, 0.9, y)), x = abs(vCard.x); fxCov = (1.0 - smoothstep(wide * (0.55 - 0.3 * y), wide * (1.25 + 0.5 * y), x)) * (0.42 - 0.30 * y) * (1.0 - smoothstep(0.85, 1.0, y)); m.emi = vHue * mix(0.35, 0.8, uDay) + 0.01; } fxCov *= vCv;` })); m.fragmentShader = '#define FX_FRAG\n' + m.fragmentShader; m.depthTest = true; const e = add(g, m, -1); e.material.depthFunc = THREE.AlwaysDepth; }
  // -- how they live
  const q0 = new THREE.Quaternion(), qa = new THREE.Quaternion(), ax = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0), LF = v3(RF.left), LY = v3(RY.left), wave = (t, ...a) => { let s = 0; for (let i = 0; i < a.length; i += 3) s += a[i] * sin(a[i + 1] * t + a[i + 2]); return s; };
  const turn = (q, left, fw, nod, yaw, lean) => { q0.setFromAxisAngle(ax.copy(left), nod); q0.multiply(qa.setFromAxisAngle(up, yaw)); q0.multiply(qa.setFromAxisAngle(fw, lean)); q.set(q0.x, q0.y, q0.z, q0.w); };
  const blink = (t, p, o) => { const n = Math.floor((t + o) / p), c = (n + .5 + .33 * sin(n * 12.9898 + o)) * p - o, x = (t - c) / .085; return abs(x) < 3 ? exp(-x * x * (x < 0 ? 1.6 : .5)) : 0; };
  const mixc = (a, b, k) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - k) + parseInt(b.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join(''), MOODS = Array.from({ length: 9 }, (e, i) => ({ top: mixc('#2a2f3f', '#a9acb0', i / 8), low: mixc('#2a231d', '#8d857a', i / 8), pool: mixc('#6a5844', '#d8c9ad', i / 8), size: .8, up: .1 }));
  return Object.assign(set, { params: { hall_talk: 0, hall_day: 0, hall_mask: 0, hall_air: 0, hall_spread: 0, hall_you: 0, trip_at: 0 }, mood: MOODS[0],
    update(S, t) {
      if (!L.put(S)) return; const calm = 1 - sm(-.42, -.56, L.lw), open = S.hall_you, talk = S.hall_talk, ph = sm(-.2, .5, sin(t * 1.05) + .4 * sin(t * .43 + 1)), syl = max(0, .5 + .5 * wave(t, .6, 15.7, 0, .5, 23.1, 1.3, .35, 9.2, 2)) * ph * talk, oo = max(0, wave(t, .7, 7.3, 1, .5, 11.9, 0)) * ph * talk;
      U.uMo.value[0].set(syl * .8, .15 + .35 * (1 - ph), blink(t, 3.4, .3), oo * .7); U.uMo.value[1].set(0, .25 * calm, blink(t, 4.1, 1.7) * (1 - open), 0);
      turn(U.uHQ.value[0], LF, U.uFw.value[0], wave(t, .02, .9, 0, .016, 2.1, 1) + .02 * syl, wave(t, .03, .53, 2, .02, .31, 0), wave(t, .02, .37, 1)); turn(U.uHQ.value[1], LY, U.uFw.value[1], calm * wave(t, .018, .8, 2, .012, 1.7, 0), calm * wave(t, .02, .47, 1), calm * wave(t, .02, .41, 3));
      turn(U.uArmQ.value[0], LF, U.uFw.value[0], wave(t, .05, 1.9, 0, .03, 3.1, 1) * (.3 + .7 * ph), wave(t, .06, 1.1, 0), 0); turn(U.uArmQ.value[1], LF, U.uFw.value[0], wave(t, .09, 2.3, 1, .05, 3.7, 0) * (.3 + .7 * ph), wave(t, .07, 1.7, 2), 0);
      U.uSw.value[0].set(wave(t, .004, .5, 0, .003, .83, 1), 0, wave(t, .004, .61, 2), .004 * sin(t * 1.5)); U.uSw.value[1].set(calm * wave(t, .004, .47, 1, .002, .9, 0), calm * wave(t, .003, .55, 0), 0, .0035 * sin(t * 1.35 + 1));
      // -- the hour, the others
      const day = S.hall_day; P.uDay.value = day; SHOW.value = L.win(.55, .3); set.mood = MOODS[Math.round(day * 8)]; f.gain(1, 1 + .25 * day, 1, 1); const cv = min(1, abs(day - .5) * 2.2), late = day > .5 ? 1 : 0;
      for (let i = 0; i < NW; i++) { const w = WHO[i], a = Q.uWho.value[i], b = Q.uWhoB.value[i], own = w[11]; if (own === undefined) { let x = w[2 + 3 * late], z = w[3 + 3 * late], y = w[4 + 3 * late] * PI / 180, ph = t + i * 2.3; const v = w[10] || 0; if (v) { x = ((x + v * t + 44) % 88 + 88) % 88 - 44; y = v > 0 ? PI / 2 : -PI / 2; ph = abs(v) * t * 4.3 + i; } a.set(x, z, y, ph); b.set(v ? 1 : 0, 0, cv, v ? 0 : 1); if (v) b.y = lit(x, z); else { if (!LIT[i][late]) LIT[i][late] = lit(x, z); b.y = LIT[i][late]; } if (late) b.y = 1; } }
      for (let i = 0; i < NW; i++) { const w = WHO[i], own = w[11]; if (own === undefined) continue; const o = Q.uWho.value[own], c = cos(o.z), s = sin(o.z); Q.uWho.value[i].set(o.x + w[2] * c + w[3] * s, o.y + w[3] * c - w[2] * s, o.z + w[4] * PI / 180, 0); Q.uWhoB.value[i].copy(Q.uWhoB.value[own]); Q.uWhoB.value[i].x = 0; Q.uWhoB.value[i].w = 0; }
      Q.uWhoB.value[NW - 10].w = 0; crowd.material = cv < .999 ? CT : CS;
      U.uOpen.value = open * .31; you.material = open > .001 ? MC : MY;
    }, anchors: { origin: [0, 0, 0] }, labels: [], cam: { default: [0, 0, 3.6, 0, 0, 0] } });
};
SETS.hall.prep = () => MODELS.prep('halltwo hallplace hallcrowd') && FX.prep();
SETS.hall.world = { unit: 1, at: [0, 0, 0], lw: [1.5, 1.2, -1.15, -1.35] };
