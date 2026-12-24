// The arrivals hall (notes/hall.md): two friends, their breath, everybody else. Metres, the origin on the floor between the two.
// hall_talk 0 to 1 the breath's cloud; hall_day 0 evening, 1 morning; hall_mask, hall_air 0 to 1 the two cuts; hall_spread 0 to 1 who has breathed it lights up; hall_you 0 to 1 the near half of your head opens (radius from the nose)
SETS.hall = function (K) {
  const { THREE } = K, set = K.newSet('hall'), f = FX.of(set), L = TRIP.level(set, SETS.hall.world), G = L.g; f.fog(30, .012);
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
    if (vKi > 2.5 && vMet.x < uTie.x - 0.02) a = smoothstep(0.0, 0.42, texture2D(uHair, vUv, 4.0).a - 0.62 + 0.9 * (t.g - 0.28)) * step(0.3, a);
    fxCov *= smoothstep(vKi > 2.5 ? 0.10 : 0.03, vKi > 2.5 ? 0.62 : 0.42, a); }` + CUT.replace('CUTS', 'true') }));
  const cards = add(GC, HAIR(true), 2);
  // -- the hall
  const plane = (w, h, x, y, z, rx, o) => { const g = new THREE.PlaneGeometry(w, h); if (rx) g.rotateX(rx); const m = new THREE.Mesh(g, FX.solid(set, Object.assign({ geo: g }, o))); m.position.set(x, y, z); G.add(m); return m; };
  plane(84, 60, 0, 0, -4, -PI / 2, { col: '#b9b0a2', rough: .25 }); plane(84, 16, 0, 8, -34, 0, { col: '#24324c', rough: .8, emi: [.02, .035, .07] });
  // -- how they live
  const q0 = new THREE.Quaternion(), qa = new THREE.Quaternion(), ax = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0), LF = v3(RF.left), LY = v3(RY.left), wave = (t, ...a) => { let s = 0; for (let i = 0; i < a.length; i += 3) s += a[i] * sin(a[i + 1] * t + a[i + 2]); return s; };
  const turn = (q, left, fw, nod, yaw, lean) => { q0.setFromAxisAngle(ax.copy(left), nod); q0.multiply(qa.setFromAxisAngle(up, yaw)); q0.multiply(qa.setFromAxisAngle(fw, lean)); q.set(q0.x, q0.y, q0.z, q0.w); };
  const blink = (t, p, o) => { const n = Math.floor((t + o) / p), c = (n + .5 + .33 * sin(n * 12.9898 + o)) * p - o, x = (t - c) / .085; return abs(x) < 3 ? exp(-x * x * (x < 0 ? 1.6 : .5)) : 0; };
  return Object.assign(set, { params: { hall_talk: 0, hall_day: 0, hall_mask: 0, hall_air: 0, hall_spread: 0, hall_you: 0, trip_at: 0 }, mood: { top: '#3a332c', low: '#1c1814', pool: '#6a5844', size: .8, up: .1 },
    update(S, t) {
      if (!L.put(S)) return; const calm = 1 - sm(-.42, -.56, L.lw), open = S.hall_you, talk = S.hall_talk, ph = sm(-.2, .5, sin(t * 1.05) + .4 * sin(t * .43 + 1)), syl = max(0, .5 + .5 * wave(t, .6, 15.7, 0, .5, 23.1, 1.3, .35, 9.2, 2)) * ph * talk, oo = max(0, wave(t, .7, 7.3, 1, .5, 11.9, 0)) * ph * talk;
      U.uMo.value[0].set(syl * .8, .15 + .35 * (1 - ph), blink(t, 3.4, .3), oo * .7); U.uMo.value[1].set(0, .25 * calm, blink(t, 4.1, 1.7) * (1 - open), 0);
      turn(U.uHQ.value[0], LF, U.uFw.value[0], wave(t, .02, .9, 0, .016, 2.1, 1) + .02 * syl, wave(t, .03, .53, 2, .02, .31, 0), wave(t, .02, .37, 1)); turn(U.uHQ.value[1], LY, U.uFw.value[1], calm * wave(t, .018, .8, 2, .012, 1.7, 0), calm * wave(t, .02, .47, 1), calm * wave(t, .02, .41, 3));
      turn(U.uArmQ.value[0], LF, U.uFw.value[0], wave(t, .05, 1.9, 0, .03, 3.1, 1) * (.3 + .7 * ph), wave(t, .06, 1.1, 0), 0); turn(U.uArmQ.value[1], LF, U.uFw.value[0], wave(t, .09, 2.3, 1, .05, 3.7, 0) * (.3 + .7 * ph), wave(t, .07, 1.7, 2), 0);
      U.uSw.value[0].set(wave(t, .004, .5, 0, .003, .83, 1), 0, wave(t, .004, .61, 2), .004 * sin(t * 1.5)); U.uSw.value[1].set(calm * wave(t, .004, .47, 1, .002, .9, 0), calm * wave(t, .003, .55, 0), 0, .0035 * sin(t * 1.35 + 1));
      U.uOpen.value = open * .31; you.material = open > .001 ? MC : MY;
    }, anchors: { origin: [0, 0, 0] }, labels: [], cam: { default: [0, 0, 3.6, 0, 0, 0] } });
};
SETS.hall.prep = () => MODELS.prep('halltwo') && FX.prep();
SETS.hall.world = { unit: 1, at: [0, 0, 0], lw: [1.5, 1.2, -1.15, -1.35] };
