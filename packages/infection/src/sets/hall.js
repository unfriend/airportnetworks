// The arrivals hall (notes/hall.md): two friends, their breath, everybody else. Metres, the origin on the floor between the two.
// hall_talk 0 to 1 the breath's cloud; hall_day 0 evening, 1 morning; hall_mask, hall_air 0 to 1 the two cuts; hall_spread 0 to 1 who has breathed it lights up; hall_you 0 to 1 the near half of your head opens (radius from the nose)
SETS.hall = function (K) {
  const { THREE } = K, set = K.newSet('hall'), f = FX.of(set), L = TRIP.level(set, SETS.hall.world), G = L.g; f.fog(1e6, 1e-6);
  const { sin, cos, exp, max, min, abs, PI } = Math, sm = (a, b, x) => { x = (x - a) / (b - a); x = x < 0 ? 0 : x > 1 ? 1 : x; return x * x * (3 - 2 * x); };
  // -- the two
  const T = MODELS.meta('halltwo'), geo = n => { const g = new THREE.BufferGeometry(), at = (k, w, norm) => g.setAttribute(k, new THREE.BufferAttribute(MODELS.arr('halltwo', n + '.' + k), w, norm)); at('position', 3, true); at('aN', 2, true); at('aCol', 4, true); at('aBake', 4, true); at('aUv', 2, true); at('aKind', 4, false); at('aRig', 4, true); at('aMa', 4, true); at('aMb', 4, true); at('aMc', 4, true); g.setIndex(new THREE.BufferAttribute(MODELS.arr('halltwo', n + '.index'), 1)); g.userData = { box: T[n].box, fine: T[n].fine, few: T[n].few }; g.setDrawRange(0, T[n].fine); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, .9, 0), 3); return g; };
  const HERE = { value: 1 }, v4 = () => new THREE.Vector4(0, 0, 0, 1), v3 = a => new THREE.Vector3(...a), RF = T['friend.rig'], RY = T['you.rig'];
  const U = { uSkin: { value: MODELS.tex('halltwo', 'skin') }, uHair: { value: MODELS.tex('halltwo', 'hair') }, uHQ: { value: [v4(), v4()] }, uNk: { value: [v3(RF.neck), v3(RY.neck)] }, uMo: { value: [new THREE.Vector4(), new THREE.Vector4()] }, uFlex: { value: new THREE.Vector2() }, uMs: { value: new THREE.Vector4(...T.morph) }, uArmQ: { value: [v4(), v4()] }, uArmP: { value: [v3(RF.elbow), v3(RF.wrist)] }, uSw: { value: [new THREE.Vector4(), new THREE.Vector4()] }, uFw: { value: [v3(RF.forward), v3(RY.forward)] }, uOpen: { value: 0 }, uMask: { value: 0 }, uHere: HERE, uWind: { value: new THREE.Vector4() }, uTie: { value: new THREE.Vector3(.385, 1.625, 0) } };
  const HEAD = `
attribute vec4 aKind, aRig, aMa, aMb, aMc; uniform vec4 uHQ[2], uMo[2], uMs, uArmQ[2], uSw[2]; uniform vec3 uNk[2], uArmP[2], uFw[2]; uniform vec4 uWind; uniform vec2 uFlex;
flat varying float vKi, vWho; varying vec3 vMet; varying float vRim; vec3 hRest;
void hLive(inout vec3 p, inout vec3 n) {
  int w = int(aKind.y + 0.5); vKi = aKind.x > 7.5 ? 3.0 : aKind.x; vWho = aKind.y; vRim = aBake.w; hRest = p; vec4 mo = (w == 0 && aRig.y > 0.0 && aKind.x < 7.5 ? vec4(uFlex.x, 0.0, 0.0, uFlex.y) : uMo[w]) * uMs;
  p += aMa.xyz * mo.x + vec3(aMa.w, aMb.xy) * mo.y + vec3(aMb.zw, aMc.x) * mo.z + aMc.yzw * mo.w;
  { vec3 q = p - uNk[w]; vec4 h = uHQ[w]; vec4 k = normalize(mix(vec4(0.0, 0.0, 0.0, 1.0), h, aRig.x)); p = uNk[w] + fxTurn(k, q); n = fxTurn(k, n); }
  if (aKind.x > 7.5) { float k = aRig.y * aRig.y; p += uWind.xyz * k + vec3(0.5, 0.2, 1.0) * (0.010 * k * sin(uWind.w * 5.3 - 4.0 * aRig.y + p.x * 30.0) * (0.15 + 8.0 * length(uWind.xyz))); }
  else if (w == 0 && aRig.y > 0.0) { vec4 a = normalize(mix(vec4(0.0, 0.0, 0.0, 1.0), uArmQ[0], aRig.y)), b = normalize(mix(vec4(0.0, 0.0, 0.0, 1.0), uArmQ[1], aRig.z)); p = uArmP[1] + fxTurn(b, p - uArmP[1]); p = uArmP[0] + fxTurn(a, p - uArmP[0]); n = fxTurn(a, fxTurn(b, n)); }
  p += (uFw[w] + vec3(0.0, 0.35, 0.0)) * (aRig.w * uSw[w].w * (1.0 - aRig.x)); float y = p.y / 1.5; p.xz += uSw[w].xy * y * y; vMet = p;
}
`;
  const NOISE = `
float hNo(vec2 p) { vec2 i = floor(p), f = p - i; f = f * f * (3.0 - 2.0 * f); vec4 k = i.xyxy + vec4(0.0, 0.0, 1.0, 1.0); vec4 q = fract(vec4(k.x * 0.1031 + k.y * 0.11369, k.z * 0.1031 + k.y * 0.11369, k.x * 0.1031 + k.w * 0.11369, k.z * 0.1031 + k.w * 0.11369)); q = fract(q * (q + 33.33) * 17.17); return mix(mix(q.x, q.y, f.x), mix(q.z, q.w, f.x), f.y); }
`;
  // your head opens from the nose backwards: the half towards you is let go inside a growing front; its rim is flesh, lit
  const CUT = `
  float hD = length((vMet - vec3(0.162, 1.542, 0.0)) * vec3(1.0, 0.92, 1.0)) - uOpen, hZ = vMet.z;
#ifdef H_CUT
  if (vWho > 0.5 && CUTS) { fxCov *= fxEdge(max(-hZ, hD));
#ifdef FX_FRAG
    if (hD < 0.0 && (!gl_FrontFacing || hZ < 0.0)) fxCov = 0.0;   // (inside the open head the section's own walls stand: never the far side's own skin, from behind or from within)
#endif
    float e = (1.0 - smoothstep(0.0, 0.0035, hD)) * step(0.0, hZ) * step(0.004, uOpen); m.col = mix(m.col, vec3(0.62, 0.16, 0.12), e); m.emi += vec3(0.30, 0.10, 0.07) * e; m.rough = mix(m.rough, 0.3, e); }
#endif
`;
  const BODY = `
  if (vKi < 0.5) {   // woollen cloth: yarn beside yarn of slightly different colours, a twill's slant, felt over it; a sewn seam or an edge, and the stitching along it
    float rim = vRim * 0.025, e = max(fwidth(rim), 1e-5); vec2 w = (vUv - 0.5) * 2.2; float px = max(length(fwidth(w)), 1e-5), near = 1.0 - smoothstep(0.0009, 0.0026, px), mid = 1.0 - smoothstep(0.003, 0.009, px);
    float y1 = hNo(w * vec2(1050.0, 210.0)), y2 = hNo(w * vec2(230.0, 95.0) + 7.0), tw = 0.5 + 0.5 * sin(6.2832 * (w.x + w.y * 0.8) / 0.0031 + 2.6 * (y2 - 0.5)), h = mix(tw * 0.75 + 0.5 * (y1 - 0.5), 0.25 * tw + 0.9 * (y1 - 0.5), vWho);
    m.col *= 1.0 + near * ((vWho > 0.5 ? 0.20 : 0.46) * (y1 - 0.5) + (vWho > 0.5 ? 0.10 : 0.34) * (tw - 0.5)) + mid * 0.16 * (y2 - 0.5);
    { vec3 qx = dFdx(vMet), qy = dFdy(vMet), r1 = cross(qy, m.n), r2 = cross(m.n, qx); float det = dot(qx, r1); m.n = normalize(abs(det) * m.n - sign(det) * 0.00016 * near * (dFdx(h) * r1 + dFdy(h) * r2)); }
    m.col *= 1.0 - 0.62 * exp(-pow(rim / (0.0008 + 0.7 * e), 2.0)) * (0.0008 / (0.0008 + 0.35 * e)) - 0.26 * exp(-pow((rim - 0.0075) / (0.0006 + 0.7 * e), 2.0)) * (0.0006 / (0.0006 + 0.5 * e)) * (0.45 + 0.55 * step(0.35, fract((w.x + w.y) / 0.0048)));
    float b = 1.0 - max(dot(m.n, V), 0.0); m.emi += m.col * (0.30 * b * b * b * m.open); m.wrap = 0.22;
  } else {
    m.n = normalize(vN);
#ifdef FX_BOTH
    if (!gl_FrontFacing) m.n = -m.n;
#endif
    m.col = vCol.rgb; m.rough = vCol.a;
    if (vKi > 6.5) { float rim = vRim * 0.025, e = max(fwidth(rim), 1e-5); m.wrap = 0.5; m.rough = 0.9; m.col *= 1.0 - 0.30 * exp(-pow((rim - 0.0075) / (0.0006 + e), 2.0)); m.emi += vec3(0.061, 0.687, 1.0) * (0.55 * smoothstep(0.0022 + e, 0.0006, rim)); }   // the mask: fine cloth, and along its edge the colour of all that shuts
    else if (vKi < 1.5) {   // skin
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
  const two = (n, cut) => FX.solid(set, { geo: cut ? GY : n === 'you' ? GY : GF, col: '#ffffff', side: THREE.DoubleSide, uv: true, thin: .5, grain: { tile: 7, scale: 9, bump: .3, col: .3, rough: .1 }, soft: cut, defines: cut ? { H_CUT: 1 } : {}, uniforms: U, part: n === 'friend' ? HERE : undefined, head: HEAD.replace(/^/, '#ifndef FX_FRAG\n').concat('#endif\n'), fhead: 'flat varying float vKi, vWho; varying vec3 vMet; varying float vRim; uniform sampler2D uSkin; uniform float uOpen;' + NOISE, move: 'hLive(p, n);', last: 'vL = hRest;', body: BODY + CUT.replace('CUTS', 'vKi > 0.5 && vKi != 3.0 && vKi != 4.0') });
  const GF = geo('friend'), GY = geo('you'), GC = geo('cards'), H2 = m => { m.fragmentShader = '#define FX_FRAG\n' + m.fragmentShader; return m; };
  const add = (g, m, o) => { const e = new THREE.Mesh(g, m); e.frustumCulled = false; if (o) e.renderOrder = o; G.add(e); return e; };
  const friend = add(GF, H2(two('friend'))), MY = H2(two('you')), MC = H2(two('you', true)), you = add(GY, MY, -.5); you.userData.alt = [MC]; friend.renderOrder = -.5;   // (the nearest first: what they hide is not painted)
  // her clothes cannot open: they come first in the index (the fine one and the coarse one), and only what comes after them is drawn with the cut, whose every layer has to be painted
  const YR = [[0, GY.userData.fine], ...GY.userData.few], TWOM = [MY, MC]; GY.groups = [{ start: 0, count: 0, materialIndex: 0 }, { start: 0, count: 0, materialIndex: 1 }]; { const I = GY.index.array, K = GY.attributes.aKind.array; for (const r of YR) { const C = I.slice(r[0], r[0] + r[1]); let w = r[0]; for (const want of [true, false]) { for (let i = 0; i < r[1]; i += 3) { const k = K[4 * C[i]]; if ((k < .5 || k === 3 || k === 4) === want) { I[w++] = C[i]; I[w++] = C[i + 1]; I[w++] = C[i + 2]; } } if (want) r[2] = w; } } }
  const HAIR = cut => H2(FX.solid(set, { geo: GC, col: '#ffffff', side: THREE.DoubleSide, uv: true, soft: true, defines: cut ? { H_CUT: 1 } : {}, uniforms: U, head: HEAD.replace(/^/, '#ifndef FX_FRAG\n').concat('#endif\n'), fhead: 'flat varying float vKi, vWho; varying vec3 vMet; varying float vRim; uniform sampler2D uHair; uniform float uOpen; uniform vec3 uTie; uniform float uHere;' + NOISE, move: 'hLive(p, n);', body: `
  if (vWho < 0.5) fxCov *= uHere;
  { vec4 t = texture2D(uHair, vUv); float a = t.a; if (vKi > 2.5) { m.col = t.rgb * t.rgb * vec3(0.52, 0.40, 0.34); m.rough = 0.92; m.wrap = 0.35; vec3 T = normalize(vMet - uTie); T = normalize(T - m.n * dot(T, m.n) + 0.6 * (t.g - 0.30) * m.n); vec3 H1 = normalize(uKey + V), H2 = normalize(vec3(0.62, 0.35, -0.7) + V); float a1 = sqrt(max(0.0, 1.0 - pow(dot(T, H1), 2.0))), a2 = sqrt(max(0.0, 1.0 - pow(dot(T, H2), 2.0))); m.emi += t.g * (vec3(0.42, 0.30, 0.20) * pow(a1, 60.0) * m.sun + vec3(0.10, 0.14, 0.22) * pow(a2, 22.0) * m.open); } else { m.col = vWho < 0.5 ? vec3(0.012, 0.009, 0.008) : vec3(0.05, 0.03, 0.022); m.rough = 0.9; m.wrap = 0.4; }
    if (vKi > 3.5) { float x = vUv.x * 2.0 - 1.0, k = hNo(vec2(x * 2.6 + vRim * 91.0, vUv.y * 0.7 + vRim * 57.0)), wd = fwidth(vUv.x); a = (1.0 - x * x) * mix(smoothstep(0.30, 0.62, k), 0.55, smoothstep(0.15, 0.6, wd)) * (1.0 - 0.75 * vUv.y) * smoothstep(0.0, 0.12, vUv.y) * 0.62; m.col = vec3(0.075, 0.040, 0.025); }
    else if (vKi > 2.5 && vMet.x < uTie.x - 0.02) { float far = length(fwidth(vUv)) * 1024.0; a = mix(smoothstep(0.0, 0.50, textureLod(uHair, vUv, 3.0).a - 0.60 + 1.1 * (t.g - 0.28)) * smoothstep(0.12, 0.45, a), smoothstep(0.25, 0.6, textureLod(uHair, vUv, 0.5).a), smoothstep(0.8, 2.0, far));
      // (it thins out hair by hair: the finest that can still be told apart, else a grain)
      vec3 q = vMet - uTie; float an = atan(q.y, abs(q.z) + 0.004), w = fwidth(an), l = length(q), e = vRim * 0.025; vec3 k = 1.0 - smoothstep(vec3(0.3), vec3(0.8), w * vec3(430.0, 150.0, 50.0));
      float st = 1.5 * k.x * (hNo(vec2(an * 430.0, l * 15.0)) - 0.5) + 1.3 * k.y * (hNo(vec2(an * 150.0, l * 11.0 + 3.0)) - 0.5) + 0.9 * k.z * (hNo(vec2(an * 50.0, 7.0)) - 0.5) + (0.14 + 0.6 * (1.0 - k.y)) * (fract(52.9829189 * fract(dot(floor(gl_FragCoord.xy), vec2(0.06711056, 0.00583715)))) - 0.5);
      a *= smoothstep(0.30, 0.75, e / 0.016 + st + 0.10); m.emi *= smoothstep(0.004, 0.022, e); m.col *= 0.75 + 0.25 * smoothstep(0.0, 0.02, e); }
    fxCov *= smoothstep(vKi > 2.5 ? 0.10 : 0.03, vKi > 2.5 ? 0.62 : 0.42, a); }` + CUT.replace('CUTS', 'true') }));
  const cards = add(GC, HAIR(true), 2);
  // (as he fades he does so as one thing, not coat over sweater over skin: his depth is laid down first)
  const shell = (() => { const a = friend.material, m = new THREE.ShaderMaterial({ name: 'hall-friend-depth', defines: a.defines, uniforms: a.uniforms, vertexShader: a.vertexShader, fragmentShader: a.fragmentShader, side: THREE.DoubleSide, transparent: true, depthWrite: true, colorWrite: false, toneMapped: false }); set.mats.push(m); return add(GF, m, 50); })();
  // -- the friend's mask, drawn up over chin and nose; and flesh behind your cut for as long as the head's own inside is not on show
  const GM = geo('mask'), veil = add(GM, H2(FX.solid(set, { geo: GM, col: '#ffffff', side: THREE.DoubleSide, uv: true, thin: .5, grain: { tile: 7, scale: 16, bump: .25, col: .1, rough: .1 }, soft: true, part: HERE, uniforms: U, head: HEAD.replace(/^/, '#ifndef FX_FRAG\n').concat('#endif\n'), fhead: 'flat varying float vKi, vWho; varying vec3 vMet; varying float vRim; uniform sampler2D uSkin; uniform float uOpen, uMask;' + NOISE, move: 'hLive(p, n);', last: 'vL = hRest;', body: BODY + ' fxCov *= fxEdge(1.47 + 0.15 * uMask - vMet.y);' })));
  // -- the hall: its light is worked out ahead for an evening and for a morning (models/hall-place.py)
  const HP = MODELS.meta('hallplace'), pic = n => ({ value: MODELS.tex('hallplace', n) }), packed = (file, n, box, at) => { const g = new THREE.BufferGeometry(); for (const [k, w, norm] of at) g.setAttribute(k, new THREE.BufferAttribute(MODELS.arr(file, n + '.' + k), w, norm)); g.setIndex(new THREE.BufferAttribute(MODELS.arr(file, n + '.index'), 1)); g.userData = { box, fine: HP[n].fine }; return g; }, few = (g, on) => { const n = g.userData.fine, q = g.userData.few; if (on && q) g.setDrawRange(q[on - 1][0], q[on - 1][1]); else if (n) g.setDrawRange(on ? n : 0, on ? Infinity : n); };   // (on: 0 fine, 1 the coarse index after it, 2 the next)
  const P = { uDay: { value: 0 }, uFl0: pic('floor0'), uFl1: pic('floor1'), uOut0: pic('out0'), uOut1: pic('out1'), uCeil: pic('ceil'), uSigns: pic('signs'), uBlank: { value: 0 } }, SC = HP.scale.toFixed(3);
  const EYE = 'flat varying vec3 vEye; varying vec3 vMet; uniform float uDay;', TOEYE = 'vEye = (eye - W[3].xyz) * mat3(W) / dot(W[0].xyz, W[0].xyz);', NOLIGHT = 'm.col = vec3(0.0); m.open = 0.0; m.sun = 0.0; m.rough = 1.0;';
  const HOUSE = `uniform sampler2D uFl0, uFl1, uOut0, uOut1, uCeil;
vec3 hSq(vec4 c) { return c.rgb * c.rgb * ${SC}; }
vec3 hOut(vec3 d, float lod) { float k = 38.0 / max(-d.z, 0.05); vec2 u = vec2(0.5 + d.x * k / 84.0, 1.0 - (1.8 + d.y * k) / 21.0); return mix(hSq(textureLod(uOut0, u, lod)), hSq(textureLod(uOut1, u, lod)) * vec3(0.70, 0.66, 0.58), uDay); }
vec3 hCeil(vec3 p, vec3 d, float lod) { vec3 q = p + d * ((9.0 - p.y) / max(d.y, 0.02)); vec2 u = vec2((q.x + 42.0) / 84.0, (q.z + 34.0) / 60.0); return hSq(textureLod(uCeil, u, lod)) * (1.0 - 0.8 * uDay) * step(abs(u.x - 0.5), 0.5) * step(abs(u.y - 0.5), 0.5); }
`;
  const hg = packed('hallplace', 'hall', HP.hall.box, [['position', 3, true], ['aN', 2, true], ['aCol', 4, true], ['aBake', 4, true], ['aUv', 2, true]]);
  add(hg, FX.solid(set, { geo: hg, col: '#ffffff', side: THREE.DoubleSide, uv: true, near: 1.16, uniforms: P, head: EYE + ' varying vec4 vDay; uniform sampler2D uSigns; uniform float uBlank;', move: 'vMet = p; vDay = vec4(aBake.rgb * aBake.rgb, aBake.a);', last: TOEYE, body: `{ vec3 s = texture2D(uSigns, vUv).rgb; if (vUv.x > 0.011 && vUv.y < 0.49) s = mix(s, vec3(0.055), uBlank); vec3 c = mix(vCol.rgb, vDay.rgb * vec3(0.72, 0.68, 0.61), uDay) * ${SC} * s * s; if (vEye.z > 26.0 && vMet.z > 25.7) c = mix(vec3(0.022, 0.027, 0.044), vec3(0.45), uDay); ${NOLIGHT} m.emi = c; }` }));
  // -- the floor: pale slabs, broad darker courses, what the lamps and the window lay on it and what it throws back
  const flat = (x0, x1, z0, z1, y) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([x0, y, z1, x1, y, z1, x1, y, z0, x0, y, z0], 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute([0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); return g; };
  const FL = `
  vec3 D = normalize(vMet - vEye); vec2 q = vMet.xz, fw = fwidth(q) + 1e-5; vec2 u = vec2((q.x + 42.0) / 84.0, (q.y + 34.0) / 60.0); vec3 irr = mix(hSq(texture2D(uFl0, u)), hSq(texture2D(uFl1, u)) * vec3(0.72, 0.68, 0.61), uDay);
  vec2 s = q / vec2(1.2, 0.8), id = floor(s), e = abs(fract(s) - 0.5) * vec2(1.2, 0.8); float joint = clamp((max(e.x - 0.6, e.y - 0.4) + 0.0022) / (max(fw.x, fw.y)) + 0.5, 0.0, 1.0) * min(1.0, 0.0044 / max(fw.x, fw.y) + 0.08), h = fract(sin(dot(id, vec2(12.9898, 78.233))) * 43758.5453);
  vec2 b = abs(fract((q + vec2(4.8, 4.0)) / vec2(9.6, 8.0)) - 0.5) * vec2(9.6, 8.0); float course = 1.0 - smoothstep(0.0, max(fw.x, 0.004), b.x - 0.6) * smoothstep(0.0, max(fw.y, 0.004), b.y - 0.4);
  vec3 alb = mix(vec3(0.60, 0.555, 0.49), vec3(0.34, 0.32, 0.305), course) * (0.93 + 0.14 * h) * (1.0 + 0.10 * (g.z - 0.5)); alb *= 1.0 - 0.55 * joint;
  vec3 R = vec3(D.x, -D.y, D.z); float f = 0.075 + 0.88 * pow(1.0 - clamp(-D.y, 0.0, 1.0), 5.0); f *= 1.0 - 0.5 * joint; R = normalize(R + vec3(g.x - 0.5, 0.0, g.y - 0.5) * 0.012);
  // (what the ray thrown back meets: the great window, a side wall with its glass over it, or the roof)
  vec3 back = vec3(0.0), room = irr * vec3(0.30, 0.29, 0.28) + 0.02, roof = mix(vec3(0.040, 0.040, 0.050), vec3(0.50, 0.48, 0.42), uDay); float sx = R.x < 0.0 ? -1.0 : 1.0, tz = R.z < -1e-4 ? (-34.0 - vMet.z) / R.z : 1e4, tx = abs(R.x) > 1e-4 ? (42.0 * sx - vMet.x) / R.x : 1e4, hy = min(tz, tx) * R.y;
  if (min(tz, tx) > 200.0) back = room; else if (tz < tx) { for (int i = 0; i < 4; i++) back += hOut(normalize(R + vec3(0.0, (float(i) - 1.5) * 0.018, 0.0)), 3.4) * 0.25; } else back = mix(room, hOut(vec3(R.z * sx, R.y, -abs(R.x)), 4.2), smoothstep(4.4, 6.0, hy));
  back = mix(back, roof, smoothstep(13.0, 16.5, hy));
  back += hCeil(vMet, R, 1.5) * 1.1;
  ${NOLIGHT} m.emi = alb * irr * 0.92 + back * f;
  { vec2 o = max(abs(q - vec2(0.0, -4.0)) - vec2(42.0, 30.0), 0.0); float d = length(o); if (d > 0.0) m.emi = mix(vec3(0.014, 0.020, 0.036) + vec3(0.13, 0.075, 0.034) * exp(-d / 9.0), vec3(0.42), uDay); }   // (outside: wet ground in the fog)
`;
  { const g = flat(-170, 170, -170, 170, 0); add(g, FX.solid(set, { geo: g, col: '#ffffff', uniforms: P, grain: { tile: 2, scale: .9, bump: 0, col: 0, rough: 0 }, head: EYE + HOUSE, move: 'vMet = p;', last: TOEYE, body: FL }), -2); }
  // -- what the window shows once the land outside has gone, with the hall's own lamps in the glass; and the roof's panes but the one that stands open
  const SHOW = { value: 1 }, WPOS = [-42, 0, -34.2, 42, 0, -34.2, 42, 17, -34.2, -42, 17, -34.2, 42.2, 5, -34, 42.2, 5, 26, 42.2, 15, 26, 42.2, 15, -34, -42.2, 5, 26, -42.2, 5, -34, -42.2, 15, -34, -42.2, 15, 26], WIX = [0, 1, 2, 0, 2, 3, 4, 5, 6, 4, 6, 7, 8, 9, 10, 8, 10, 11], WLOOK = `vec3 R = vec3(D.x, D.y, -D.z), F = D; if (abs(vMet.x) > 42.1) { R = vec3(-D.x, D.y, D.z); F = vec3(D.z * sign(vMet.x), D.y, -abs(D.x)); } m.emi = hOut(F, 0.6) * 0.96 + (R.y > 0.0 ? hCeil(vMet, R, 2.0) * 0.10 : vec3(0.0)) + vec3(0.006, 0.005, 0.004);`; let PANE, ROOF;   // (once the window shows whole, it is drawn with the roof, in one)
  { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(WPOS, 3)); g.setIndex(WIX); g.computeVertexNormals(); PANE = add(g, FX.solid(set, { geo: g, part: SHOW, uniforms: P, head: EYE + HOUSE, move: 'vMet = p;', last: TOEYE, body: `vec3 D = normalize(vMet - vEye); ${NOLIGHT} ${WLOOK}` })); }
  { const v = [], ix = [], y = x => 17.03 - 2 * (x / 42) * (x / 42), X = [-42, -37, -31, -25, -19, -13, -7, -1, 5, 11, 17, 23, 29, 35, 42], Z = [-34, -30, -24, -18, -12, -6, 0, 6, 12, 18, 24, 26]; for (let i = 0; i < 14; i++) for (let j = 0; j < 11; j++) { const n = v.length / 3; v.push(X[i], y(X[i]), Z[j + 1], X[i + 1], y(X[i + 1]), Z[j + 1], X[i + 1], y(X[i + 1]), Z[j], X[i], y(X[i]), Z[j]); ix.push(n, n + 1, n + 2, n, n + 2, n + 3); }
    const g = new THREE.BufferGeometry(), n0 = v.length / 3, i0 = ix.length; v.push(...WPOS); ix.push(...WIX.map(i => i + n0)); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.setIndex(ix); g.computeVertexNormals(); ROOF = add(g, FX.solid(set, { geo: g, side: THREE.DoubleSide, near: 1.16, uniforms: P, head: EYE + HOUSE, move: 'vMet = p;', last: TOEYE, body: `vec3 D = normalize(vMet - vEye); ${NOLIGHT} if (vMet.z < -34.1 || abs(vMet.x) > 42.1) { ${WLOOK} } else { float up = clamp(D.y, 0.0, 1.0); m.emi = D.y > 0.0 ? mix(mix(vec3(0.052, 0.046, 0.050), vec3(0.030, 0.034, 0.050), up), mix(vec3(0.50, 0.47, 0.41), vec3(0.58, 0.56, 0.50), up), uDay) : vec3(0.05, 0.04, 0.035); bool open = vMet.x > -1.0 && vMet.x < 5.0 && vMet.z > 18.0 && vMet.z < 24.0; fxCov *= D.y > 0.0 ? 1.0 : open ? 0.0 : 0.2; if (open) m.emi *= 0.86; }   // (one pane stands open)
` }), 1); ROOF.userData.n = [i0, ix.length]; }
  // -- everybody else (models/hall-crowd.py): [who, how fine, evening x, z, faces, morning x, z, faces, coats, walks at metres a second or the case of ..]
  const CM = MODELS.meta('hallcrowd'), WHO = [
    ['waits', 0, -4.3, -6.4, 55, -1.75, -1.75, 165, 0, 4], ['camel', 0, -3.5, -5.9, -125, 2.6, -4.3, -60, 1, 9], ['hugA', 0, 3.3, -7.6, 90, 6.2, -9.6, 90, 2, 8], ['hugB', 0, 3.68, -7.6, -90, 6.58, -9.6, -90, 3, 0], ['tall', 0, -2.3, -11.5, 70, -2.75, -2.7, 60, 4, 1], ['tote', 0, -1.42, -11.3, -100, -1.0, -3.1, -160, 5, 6], ['veil', 0, -1.9, -12.3, 10, -2.3, -4.0, -130, 6, 2], ['crossed', 0, 6.1, -10.4, -20, 3.4, -5.0, 160, 7, 3],
    ['kid', 1, 6.8, -10.0, -70, 4.1, -4.7, -120, 8, 10], ['teen', 1, -7.1, -9.0, 30, -7.6, -8.8, 60, 9, 5], ['capman', 1, 8.9, -5.4, 60, -9.5, -12, 20, 4, 6], ['oldie', 1, 9.6, -5.0, -120, -8.8, -11.6, -150, 5, 7], ['walkF', 1, 6, -15.5, 0, -8, -7.4, 0, 1, 0, 1.12], ['walkP', 1, -17, -18.7, 0, 13, -14, 0, 3, 9, -1.28], ['walkM', 1, 31, -13.6, 0, 20, -10.6, 0, 0, 4, -1.05], ['walkA', 1, 20, 8.6, 0, -2, 7.5, 0, 7, 2, .98],
    ['driver', 1, 2.7, 10.5, 0, -6, 12, 20, 10, 10], ['strap', 1, -3.4, 11, 170, 3, 12.6, 0, 9, 3], ['waves', 1, 1.5, 13.2, 0, -1.2, 9.4, 40, 2, 8], ['sits', 1, -5.52, -20.44, 4, -5.52, -20.44, 4, 6, 0], ['sitF', 1, -4.28, -20.4, 4, -9.1, -20.5, -3, 5, 1], ['sits', 1, -9.7, -20.5, -3, 23.95, -4.3, -90, 3, 7], ['sitF', 1, 23.95, .3, -90, 23.95, .9, -90, 8, 4], ['camel', 1, -12.2, -24.4, 150, 11.2, -13.2, 30, 3, 0], ['waits', 1, 8.2, -22, 100, -14, -9, 0, 10, 5], ['tote', 1, 9.1, -22.3, -80, 9.4, -21, 60, 1, 3],
    ['tall', 1, -17.6, -11.8, 60, -20.5, -9, 80, 6, 0], ['crossed', 1, -16.8, -11.3, -130, -19.6, -8.8, -100, 2, 8], ['veil', 1, -24.9, -14.3, 130, 14.2, -9.6, 200, 9, 3], ['strap', 1, -23.8, -15.3, -50, 12, -17, 170, 0, 2], ['teen', 1, -27.6, -19.1, 200, -27.0, -19, 190, 7, 6], ['waits', 1, 14.4, -15.6, 160, 14.4, -15.6, 160, 4, 9], ['oldie', 1, 15.7, -15.1, 170, 21, -15, 200, 6, 1], ['kid', 1, 16.3, -14.8, 190, 10.2, -20.6, -60, 2, 5], ['capman', 1, 20.3, -13.9, 200, 17.2, -14.6, 180, 9, 0],
    ['walkF', 1, -20, -27.6, 0, 9, -28, 0, 6, 5, -1.1], ['walkP', 1, 12, -29.4, 0, -20, -24, 0, 8, 1, 1.2], ['walkA', 1, -30, -22.6, 0, 26, -21.4, 0, 2, 3, 1.02], ['walkM', 1, -11, 17, 0, 7, 16, 0, 5, 7, .95],
    ['cabin', 0, -.70, .26, 84, .74, .24, -84, 0, 3], ['big', 0, .62, .1, 0, 0, 0, 0, 1, 1, 0, 0], ['cabin', 0, -.5, .2, 0, 0, 0, 0, 2, 2, 0, 2], ['big', 0, -.55, .1, 10, 0, 0, 0, 3, 3, 0, 7], ['cabin', 0, -.42, .1, 0, 0, 0, 0, 4, 4, 0, 12], ['cabin', 0, .42, .08, 0, 0, 0, 0, 5, 5, 0, 14], ['big', 0, .5, .15, 5, 0, 0, 0, 0, 0, 0, 17], ['duffel', 0, .45, .2, 40, 0, 0, 0, 1, 1, 0, 9], ['cabin', 0, -.42, .1, 0, 0, 0, 0, 2, 2, 0, 35], ['big', 0, .6, 0, 0, 0, 0, 0, 3, 3, 0, 26]], NW = WHO.length;   // (each stands in the mesh twice: as given, and coarse, for when your head is open; one or the other is drawn)
  // -- one mesh of them all
  const cg = new THREE.BufferGeometry(), TWICE = WHO.map((w, i) => [w, i, CM.figures[w[0]].kin ? w[1] + (w[1] && min(Math.hypot(w[2], w[3]), Math.hypot(w[5], w[6])) > 17 ? 1 : 0) : 0]).concat(WHO.map((w, i) => [w, i, i > 1 && i < 7 ? 1 : CM.figures[w[0]].tris.length - 1])), NV = TWICE.map(([w, i, l]) => MODELS.arr('hallcrowd', w[0] + '.' + l + '.position').length / 3), NI = TWICE.map(([w, i, l]) => MODELS.arr('hallcrowd', w[0] + '.' + l + '.index').length), sum = a => a.reduce((x, y) => x + y, 0);
  { const nv = sum(NV), ni = sum(NI), A = { position: [3, Uint16Array], aN: [2, Int16Array], aCol: [4, Uint8Array], aBake: [4, Uint8Array], aRig: [4, Uint8Array] }, B = {}; for (const k in A) B[k] = new A[k][1](nv * A[k][0]); const who = new Uint8Array(nv * 4), piv = new Uint8Array(nv * 4), ix = nv < 65536 ? new Uint16Array(ni) : new Uint32Array(ni); let v = 0, i0 = 0;
    TWICE.forEach(([w, i, l], q) => { const F = CM.figures[w[0]], n = w[0] + '.' + l + '.', m = NV[q]; for (const k in A) B[k].set(MODELS.arr('hallcrowd', n + k), v * A[k][0]); const kd = MODELS.arr('hallcrowd', n + 'aKind'), id = MODELS.arr('hallcrowd', n + 'index'), a = Math.round(min(1, F.hip / 2) * 255), b = Math.round(min(1, F.knee / 2) * 255), c = Math.round(min(1, F.arm / 2) * 255), z = Math.round((F.z + .5) * 255); for (let j = 0; j < m; j++) { const o = 4 * (v + j); who[o] = i; who[o + 1] = kd[j]; piv[o] = a; piv[o + 1] = b; piv[o + 2] = c; piv[o + 3] = z; } for (let j = 0; j < id.length; j++) ix[i0 + j] = id[j] + v; v += m; i0 += id.length; });
    for (const k in A) cg.setAttribute(k, new THREE.BufferAttribute(B[k], A[k][0], true)); cg.setAttribute('aWho', new THREE.BufferAttribute(who, 4, false)); cg.setAttribute('aPiv', new THREE.BufferAttribute(piv, 4, true)); cg.setIndex(new THREE.BufferAttribute(ix, 1)); cg.userData = { box: CM.box, fine: sum(NI.slice(0, NW)) }; }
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
  const crowdMat = soft => H2(FX.solid(set, { geo: cg, col: '#ffffff', side: THREE.DoubleSide, wrap: .15, near: soft ? 1.05 : 0, soft, uniforms: Q, head: CV + '\n#ifndef FX_FRAG\n' + CROWD + '\n#endif\n', move: 'hWalk(p, n); { int i = int(aWho.x + 0.5), k = int(aWho.y + 0.5); ivec2 q = ivec2(k + (uDay > 0.5 ? 10 : 0), i); vec3 c = texelFetch(uPal, q, 0).rgb; vCol.rgb *= c * c; vCv = uWhoB[i].z; vBake.y *= uWhoB[i].y; vBake.x *= mix(0.55 + 0.45 * uWhoB[i].y, 1.0, uDay); vBake.z = 0.0; }', body: (soft ? 'fxCov *= vCv;' : '') }));
  const CS = crowdMat(false), CT = crowdMat(true), crowd = add(cg, CS); crowd.userData.alt = [CT];   // (the load makes these ready too: the film layer, sendFind)
  // -- where they touch the floor, and what the polished stone gives back of them: two cards each
  const blend = m => { const f_ = set.fx, whole = () => f_.uMelt.value > .999, get = (k, v) => Object.defineProperty(m, k, { configurable: true, enumerable: true, get: v, set() {} }); get('blending', () => THREE.CustomBlending); get('transparent', () => false); get('alphaToCoverage', () => false); get('blendSrc', () => (whole() ? THREE.SrcAlphaFactor : THREE.OneFactor)); m.depthWrite = false; return m; };
  let TWO, touch; const FADE = { value: 1 }, NS = NW + 2; { const v = [], id = [], ix = []; for (let i = 0; i < NS; i++) for (const k of [0, 1]) { const n = v.length / 3; for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { v.push(a, b, k); id.push(i); } ix.push(n, n + 1, n + 2, n, n + 2, n + 3); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(v.map((q, i) => (i % 3 === 1 ? 1 : 0)), 3)); g.setAttribute('aId', new THREE.Float32BufferAttribute(id, 1)); g.setIndex(ix);
    const m = blend(FX.solid(set, { geo: g, side: THREE.DoubleSide, soft: true, uniforms: { uWho: Q.uWho, uWhoB: Q.uWhoB, uPal: Q.uPal, uDay: P.uDay, uFeet: { value: T.feet.map(q => new THREE.Vector4(...q)) }, uFade: FADE, uTwo: TWO = { value: [new THREE.Vector4(-.34, 0, 1, 1), new THREE.Vector4(.36, 0, 1, 1)] } }, head: 'varying vec3 vCard, vFoot; flat varying vec3 vHue; flat varying float vCv; uniform float uDay, uFade; uniform vec4 uFeet[4];\n#ifndef FX_FRAG\n' + `attribute float aId; uniform vec4 uWho[${NW}], uWhoB[${NW}], uTwo[2]; uniform highp sampler2D uPal;` + '\n#endif\n',
      move: `int i = int(aId + 0.5); vec4 w = i < ${NW} ? uWho[i] : vec4(uTwo[i - ${NW}].xy, 1.57, 0.0), b = i < ${NW} ? uWhoB[i] : vec4(0.0, 1.0, uTwo[i - ${NW}].zw); bool cs = i >= ${NW - 10} && i < ${NW}; vCard = vec3(position.xy, position.z); vCv = b.z; vec3 cc = i < ${NW} ? texelFetch(uPal, ivec2((cs ? 6 : 5) + (uDay > 0.5 ? 10 : 0), i), 0).rgb : (i == ${NW} ? vec3(0.17, 0.20, 0.25) : vec3(0.60, 0.50, 0.38)); vHue = cc * cc * b.y;
      { mat4 W0 = uSI * modelMatrix; vec3 e = (fxEye() - W0[3].xyz) * mat3(W0) / dot(W0[0].xyz, W0[0].xyz); vec2 to = normalize(e.xz - w.xy), sd = vec2(to.y, -to.x); if (position.z < 0.5) { float s = sin(w.z), c = cos(w.z); vec2 q = position.xy * 1.05 + vec2(0.35, -0.33); vec2 l = vec2(q.x * c - q.y * s, q.x * s + q.y * c); p = vec3(w.x + q.x, 0.004, w.y + q.y); vCard.xy = q; vFoot = vec3(l, i >= ${NW} ? float(i - ${NW}) + 2.0 : cs ? 1.0 : 0.0); } else { float hh = cs ? 0.75 : 1.72; p = vec3(w.x + sd.x * position.x * 0.34, -hh * (0.5 + 0.5 * position.y), w.y + sd.y * position.x * 0.34); } n = vec3(0.0, 1.0, 0.0); }`,
      body: `${NOLIGHT} if (vCard.z < 0.5) { // what the body keeps off the floor, the soft shadow it throws from the lamps, and the dark line under each sole or wheel
        vec2 g = vCard.xy, L = vec2(0.73, -0.683); float al = dot(g, L), ac = dot(g, vec2(-L.y, L.x)), bx = vFoot.z == 1.0 ? 1.0 : 0.0, wd = mix(0.15, 0.17, bx) + 0.10 * max(al, 0.0), lg = mix(0.62, 0.34, bx);
        float amb = 0.50 * exp(-dot(g, g) * 7.0), thrown = 0.62 * exp(-ac * ac / (wd * wd)) * smoothstep(-0.16, 0.10, al) * (1.0 - smoothstep(0.15, lg * 1.5, al)), foot = 0.0;
        if (bx > 0.5) { vec2 d = max(abs(vFoot.xy) - vec2(0.17, 0.09), 0.0); foot = 0.9 * exp(-dot(d, d) * 380.0); }
        else for (int k = 0; k < 2; k++) { vec4 q = vFoot.z > 1.5 ? uFeet[2 * int(vFoot.z - 1.5) + k] : vec4(k == 0 ? 0.095 : -0.095, 0.03, 0.0, 1.0); vec2 o = (vFoot.z > 1.5 ? g : vFoot.xy) - q.xy; vec2 d = vec2(dot(o, vec2(q.w, -q.z)), dot(o, q.zw)); d = max(abs(d) - vec2(0.022, 0.095), 0.0); foot = max(foot, 0.95 * exp(-dot(d, d) * 650.0)); }
        fxCov = 1.0 - (1.0 - amb) * (1.0 - thrown * (1.0 - 0.55 * uDay)) * (1.0 - foot); fxCov *= (1.0 - 0.15 * uDay) * smoothstep(1.05, 0.8, max(abs(g.x - 0.35), abs(g.y + 0.33))); m.emi = vec3(0.012, 0.011, 0.012); } else { float y = 0.5 + 0.5 * vCard.y, wide = mix(0.62, 0.34, smoothstep(0.0, 0.5, y)) * (1.0 - 0.35 * smoothstep(0.80, 0.9, y)), x = abs(vCard.x); fxCov = (1.0 - smoothstep(wide * (0.55 - 0.3 * y), wide * (1.25 + 0.5 * y), x)) * (0.42 - 0.30 * y) * (1.0 - smoothstep(0.85, 1.0, y)); m.emi = vHue * mix(0.35, 0.8, uDay) + 0.01; } fxCov *= vCv * uFade;` })); m.fragmentShader = '#define FX_FRAG\n' + m.fragmentShader; m.depthTest = true; touch = add(g, m, -1); m.depthFunc = THREE.AlwaysDepth; }
  // -- the breath: what leaves a mouth with each word, a puff that rolls up like a smoke ring, slows, frays and hangs. One draw: the first ones are soft veils, then the fine drops, then a few
  // big ones that fall. Everything from a drop's own numbers and the time (iPos: where in its puff, and when in the round of LB seconds it is breathed out)
  const NVEIL = 460, NDROP = 4400, NBIG = 70, NB = NVEIL + NDROP + NBIG, LB = 8.4, WORDS = 14, STEP = LB / WORDS;
  const B = { uBr: { value: new THREE.Vector4() }, uCut: { value: new THREE.Vector4() }, uSrc: { value: v3([0, 0, 0]) }, uDir: { value: v3([1, 0, 0]) }, uLay: { value: new THREE.Vector3(.5, 1, 1) } };   // uBr: time, the oldest on show, the youngest, how far it is carried; uCut: mask, fresh air, breathed in, all of it
  const BREATH = `
#ifdef FX_VEIL
#define VEIL 0.13
#else
#define VEIL (0.15 - 0.15 * uLay.y)
#endif
varying vec3 vMi; uniform vec4 uBr, uCut; uniform vec3 uSrc, uDir; uniform highp vec3 uLay;
vec3 hAbc(vec3 p) { return vec3(sin(p.z) + cos(p.y), sin(p.x) + cos(p.z), sin(p.y) + cos(p.x)); }
`, BMOVE = `{
  float kind = iCol.x, r1 = iCol.y, r2 = iCol.z, r3 = iCol.w, T = uBr.x - iPos.w, n = floor(T / ${LB}), a = T - n * ${LB}, W = floor(iPos.w / ${STEP.toFixed(3)}) + n * ${WORDS}.0;
  float h1 = fract(W * 0.6180340), h2 = fract(W * 0.7548777), h3 = fract(W * 0.5698403), far = uBr.w; light = h1 < 0.14 ? 0.0 : 0.6 + 0.4 * h2; col = vec3(1.0, 0.075, 0.155);
  vec3 up = vec3(0.0, 1.0, 0.0), side = normalize(cross(up, uDir)), dir = normalize(uDir + up * (0.20 * h2 - 0.12) + side * (0.22 * h3 - 0.11)), u2 = normalize(cross(side, dir)), lp = vec3(0.0);
  float s = 0.215 * pow(a + 0.002, 0.52) * (0.74 + 0.40 * h2) * far, R = 0.010 + 0.140 * s, leak = uCut.x * step(a, uCut.x * uCut.x * ${LB});
  if (kind < 0.75) {
    vec2 q = vec2(2.0 * iPos.x - 1.0, sqrt(iPos.y)); if (r1 < 0.30) q = vec2(-0.7 - 2.4 * iPos.x, q.y * (0.22 + 0.20 * iPos.x));   // (the ring, and the stem it draws after it)
    vec2 c = vec2(0.10, 0.60), e = q - c; float w = 2.3 * log(1.0 + 5.0 * a) * exp(-dot(e, e) * 3.4), sw = sin(w), cw = cos(w); q = c + vec2(e.x * cw - e.y * sw, e.x * sw + e.y * cw); float ph = 6.2832 * iPos.z;
    lp = vec3(q.x * 0.9, q.y * cos(ph), q.y * sin(ph)); float g = 1.0 - exp(-1.1 * a); vec3 o = vec3(h1, h2, h3) * 20.0;
    lp += (0.30 * g) * hAbc(lp * 2.1 + o + 0.22 * a); lp += (0.17 * g) * hAbc(lp * 4.9 - o + 0.31 * a); lp += (0.075 * g) * hAbc(lp * 11.0 + o.yzx);
    if (leak > 0.5) {   // (past a mask only a little gets out, slowly, along its edge, and goes up with the warmth of the face)
      float m = (h3 < 0.62 ? -0.75 : 0.75) + 1.1 * (r2 - 0.5), cm = cos(m), sm_ = sin(m); vec3 rim = up * (0.052 * cm) + side * (0.062 * sm_) - uDir * (0.004 + 0.050 * sm_ * sm_), to = normalize(rim + uDir * 0.030);
      P = uSrc + rim + to * (0.055 * pow(a, 0.5)) + lp * (0.009 + 0.012 * a); P.y += 0.022 * pow(a, 1.15); light *= step(r3, 0.42) * 1.7 * exp(-0.24 * a);
    } else P = uSrc + dir * (s + lp.x * R) + u2 * (lp.y * R) + side * (lp.z * R);
    P += 0.026 * smoothstep(0.8, 6.0, a) * (0.4 + 0.6 * far) * hAbc(P * (8.0 / far) + vec3(0.0, 0.13, 0.2) * uBr.x);
    P.y += 0.0050 * pow(a, 1.35) * far;
  } else {   // a big one: thrown, soon slowed, down in an arc
    float ta = 0.10 + 0.16 * r1, v = 1.2 + 1.7 * r2, x = ta * (1.0 - exp(-a / ta)); P = uSrc + (dir + side * (0.30 * (r3 - 0.5)) + up * (0.24 * iPos.x - 0.10)) * (v * x); P.y -= (9.81 * ta) * 0.34 * (a - x); light *= (1.0 - smoothstep(0.35, 0.75, uSrc.y - P.y)) * (1.0 - 0.9 * uCut.x);
  }
  { vec3 c = vec3(0.275, 1.575, 0.0), e = (P - c) * vec3(1.0, 0.86, 1.12); float d = max(length(e), 1e-3); P = c + (P - c) * pow(1.0 + 0.00170 / (d * d * d), 0.3333); }   // (round your head)
  { float w = uCut.y; P += vec3(-0.50, 0.34, -0.62) * (w * (0.05 * a + 0.055 * a * a)) + 0.05 * w * a * hAbc(P * 5.0 + 3.0); light *= 1.0 - 0.94 * w * smoothstep(0.1, 2.2, a); }
  if (uCut.z > 0.0) {   // (drawn in at the nostrils: the air about them goes, and a third of the drops are caught up in the stream that narrows into them)
    vec3 c = vec3(0.1735, 1.5315, 0.0), e = P - c; float d = max(length(e), 1e-4), d3 = d * d * d - 0.0016 * uCut.z; if (d3 <= 0.0) light = 0.0; else P = c + e * (pow(d3, 0.3333) / d);
    if (r3 > 0.66 && kind < 0.75) { float u = fract(r1 * 7.31 + uBr.x * (0.42 + 0.16 * r2)), v = 1.0 - u, ph = 6.2832 * iPos.z + 2.2 * u, m = smoothstep(0.0, 0.55, uCut.z - 0.45 * r2), rr = (0.0035 + 0.050 * pow(v, 1.5)) * sqrt(iPos.y);
      vec3 q = c + vec3(-0.205 * pow(v, 1.35), -0.050 * v * (1.0 - 0.45 * v) + rr * cos(ph), rr * sin(ph) * 0.9 + (iPos.x > 0.5 ? 0.0055 : -0.0055) * u); q += (0.0150 * v) * hAbc(q * 38.0 + vec3(uBr.x * 1.3, 0.0, h1));
      P = mix(P, q, m); light = mix(light, (kind < 0.25 ? 0.55 : 1.0) * smoothstep(0.0, 0.14, u) * smoothstep(1.0, 0.95, u) * uCut.w, m); R = mix(R, 0.004 + 0.030 * v, m); a = mix(a, 0.8, m); }
  }
  float lam = 0.5 + 0.5 * dot(normalize(lp + vec3(1e-3)), vec3(-0.50, 0.62, 0.40)), old = a / ${LB};
  light *= smoothstep(0.0, 0.10, a) * (1.0 - smoothstep(0.62, 1.0, old)) * (1.0 - smoothstep(uBr.y - 0.7, uBr.y, a)) * smoothstep(uBr.z - 0.01, uBr.z + 0.8, a + 0.8) * uCut.w;
  if (kind < 0.25) { r = max(R * (0.20 + 0.26 * r2), 0.007) * (leak > 0.5 ? 0.6 : 1.0) * (1.0 + 0.7 * uLay.y); if (uLay.z < 0.01) r = 0.0; light *= VEIL * uLay.z * (0.25 + 1.2 * lam) * exp(-0.6 * old); vMi = vec3(0.0, 0.55, 0.0); }
  else { r = (kind > 0.75 ? 0.0011 + 0.0009 * r3 : 0.00050 + 0.00055 * r3 * r3) * (0.75 + 0.25 * far) * (1.0 + 0.25 * uLay.y); light *= kind > 0.75 ? 2.5 : 3.4 - 1.5 * uLay.y; vMi = vec3(1.0, 0.50 + 1.15 * lam * lam, 0.0); }
  { float n = smoothstep(1.05, 1.45, length((uSI * modelMatrix * vec4(P, 1.0)).xyz - fxSeat())); r *= n; light *= n; }   // (none hangs about your own face where you sit)
  col = mix(col, vec3(1.0, 0.42, 0.46), kind < 0.25 ? 0.25 : 0.20 + 0.35 * r2 * lam); }
`, BBODY = `
  float al = min(vC.r, 1.0); vec3 hue = vC / max(vC.r, 1e-5); float k = vMi.x > 0.5 ? smoothstep(1.0, 0.35, sqrt(q)) : e * e; al *= k; if (al < 0.003) discard;
#ifdef FX_CORE
  if (vMi.x < 0.5 || al < 0.22) discard;
#endif
#ifdef FX_VEIL
  gl_FragColor = vec4(vMi.x > 0.5 ? mix(vec3(1.0), vec3(0.78, 0.10, 0.24), min(1.6 * al, 1.0)) : mix(vec3(1.0), vec3(0.95, 0.40, 0.50), al), 1.0); return;
#endif
  float glow_ = vMi.x > 0.5 ? mix(1.55, 0.72, uLay.y) : mix(0.62, 0.80, uLay.y); gl_FragColor = vec4(fxFin(hue * (glow_ * vMi.y)) * al, al * max(vMi.x > 0.5 ? uLay.x : 0.65 * uLay.x, uAR)); return;
`;
  const mist = FX.glow(set, NB, { uniforms: B, head: BREATH, move: BMOVE, body: BBODY, order: 63 });
  { const R = FX.rnd ? FX.rnd(5) : (() => { let s = 77; return () => { s = Math.imul(s, 48271) % 2147483647; if (s < 0) s += 2147483647; return s / 2147483647; }; })(), p = mist.at.iPos, c = mist.at.iCol; for (let i = 0; i < NB; i++) { const w = Math.floor(R() * WORDS); p.set([R(), R(), R(), (w + .40 * R()) * STEP], 4 * i); c.set([i < NVEIL ? 0 : i < NVEIL + NDROP ? 128 : 255, 255 * R(), 255 * R(), 255 * R()], 4 * i); } mist.sent(); }
  { const m = mist.material; Object.defineProperty(m, 'blendDst', { configurable: true, enumerable: true, writable: true, value: THREE.OneMinusSrcAlphaFactor }); FX.over(m);
    // (under the page's lens the drops' middles are drawn once more, depth alone: else they would blur as the hall behind them does)
    const q = new THREE.ShaderMaterial({ name: 'hall-breath-depth', defines: Object.assign({ FX_CORE: 1 }, m.defines), uniforms: m.uniforms, vertexShader: m.vertexShader, fragmentShader: m.fragmentShader, transparent: true, depthWrite: true, colorWrite: false, toneMapped: false }); set.mats.push(q);
    const of = n => { const g = new THREE.InstancedBufferGeometry(), g0 = mist.geometry; g.index = g0.index; for (const k in g0.attributes) g.setAttribute(k, g0.attributes[k]); g.instanceCount = n; return g; }, w = new THREE.Mesh(of(NVEIL + 1500), q); w.frustumCulled = false; w.renderOrder = 900; Object.defineProperty(w, 'visible', { configurable: true, get: () => FX.u.uFin.value < .5, set() {} }); mist.add(w); G.add(mist);
    // (by day the veils are a filter, not a paint: what is bright behind them turns rosy, a dark coat stays the coat it is)
    const d = new THREE.ShaderMaterial({ name: 'hall-breath-veil', defines: Object.assign({ FX_VEIL: 1 }, m.defines), uniforms: m.uniforms, vertexShader: m.vertexShader, fragmentShader: m.fragmentShader, transparent: true, depthWrite: false, toneMapped: false, blending: THREE.CustomBlending, blendSrc: THREE.ZeroFactor, blendDst: THREE.SrcColorFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor }); set.mats.push(d);
    const e = new THREE.Mesh(of(NB), d); e.frustumCulled = false; e.renderOrder = 62; Object.defineProperty(e, 'visible', { configurable: true, get: () => B.uLay.value.y > .5, set() {} }); mist.add(e); }
  // -- how they live
  const q0 = new THREE.Quaternion(), qa = new THREE.Quaternion(), ax = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0), LF = v3(RF.left), LY = v3(RY.left), wave = (t, ...a) => { let s = 0; for (let i = 0; i < a.length; i += 3) s += a[i] * sin(a[i + 1] * t + a[i + 2]); return s; };
  const turn = (q, left, fw, nod, yaw, lean) => { q0.setFromAxisAngle(ax.copy(left), nod); q0.multiply(qa.setFromAxisAngle(up, yaw)); q0.multiply(qa.setFromAxisAngle(fw, lean)); q.set(q0.x, q0.y, q0.z, q0.w); };
  const blink = (t, p, o) => { const n = Math.floor((t + o) / p), c = (n + .5 + .33 * sin(n * 12.9898 + o)) * p - o, x = (t - c) / .085; return abs(x) < 3 ? exp(-x * x * (x < 0 ? 1.6 : .5)) : 0; };
  const mixc = (a, b, k) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - k) + parseInt(b.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join(''), MOODS = Array.from({ length: 9 }, (e, i) => ({ top: mixc('#2a2f3f', '#8f8d88', i / 8), low: mixc('#2a231d', '#6f675c', i / 8), pool: mixc('#6a5844', '#bcae95', i / 8), size: .8, up: .1 }));
  return Object.assign(set, { params: { hall_talk: 0, hall_joy: 0, hall_day: 0, hall_mask: 0, hall_air: 0, hall_spread: 0, hall_you: 0, hall_in: 0, hall_home: 0, trip_at: 0 }, mood: MOODS[0],
    update(S, t) {
      if (!L.put(S)) return; const calm = 1 - sm(-.42, -.56, L.lw), open = S.hall_you, joy = S.hall_joy, glad = sm(.5, 1, joy), talk = max(S.hall_talk, glad), W = Math.floor(t / STEP), fr = t / STEP - W, h1 = (W * .6180340) % 1, h2 = (W * .7548777) % 1, ph = talk * (h1 < .14 ? 0 : .6 + .4 * h2) * sm(0, .12, fr) * (1 - sm(.34, .62, fr)), syl = ph * (.72 + .28 * sin(t * 31)), oo = ph * sm(.45, .75, (W * .5698403) % 1), lt = (t + 3) % 13.5, laugh = max(talk * sm(9.6, 10.2, lt) * (1 - sm(11.4, 12.6, lt)), .8 * glad * sm(.2, .9, sin(t * .9 - 1.2)));
      // (you answer in your own time, and laugh along; later you listen; then you breathe in)
      const T2 = t / (STEP * 1.13) + .37, W2 = Math.floor(T2), f2 = T2 - W2, g1 = (W2 * .6180340 + .3) % 1, py = max(glad, .35 * sm(.3, .5, joy) * sm(.55, .7, sin(t * .7))) * (g1 < .22 ? 0 : .55 + .45 * g1) * sm(0, .14, f2) * (1 - sm(.36, .66, f2)), merry = glad * sm(.0, .8, sin(t * .9 - 1.9)), draw = sm(0, .55, S.hall_in), nod = glad * .05 * sin(t * 5.1) * sm(.2, .8, sin(t * 1.3)) + .035 * joy * sin(t * 4.3) * sm(.75, .95, sin(t * .61 + 1));
      U.uMo.value[0].set(syl * .8, .32 + .35 * joy + .45 * laugh, min(1, blink(t, 3.4, .3) + .25 * laugh), oo * .7); U.uMo.value[1].set(py * .62 * calm + .10 * merry * calm, (.18 + .42 * joy + .44 * glad + .2 * merry) * calm, min(1, blink(t, 4.1, 1.7) + .16 * merry * calm) * (1 - open), .5 * py * sm(.5, .8, (W2 * .5698403) % 1) * calm);
      U.uFlex.value.set(wave(t, .34, 1.7, .6, .26, 2.9, 2) * (.35 + .65 * talk) + .12, wave(t, .38, 1.45, 1.9, .24, 3.3, 0) * (.35 + .65 * talk) + .1);
      turn(U.uHQ.value[0], LF, U.uFw.value[0], wave(t, .02, .9, 0, .016, 2.1, 1) + .025 * syl - laugh * (.10 + .012 * sin(t * 26)), wave(t, .03, .53, 2, .02, .31, 0), wave(t, .02 + .025 * glad, .87, 1)); turn(U.uHQ.value[1], LY, U.uFw.value[1], calm * (wave(t, .018, .8, 2, .012, 1.7, 0) + nod + .02 * py - merry * (.075 + .010 * sin(t * 24))), calm * wave(t, .02, .47, 1), calm * wave(t, .02 + .03 * joy, .71, 3));
      turn(U.uArmQ.value[0], LF, U.uFw.value[0], wave(t, .06, 1.9, 0, .04, 3.1, 1) * (.35 + .65 * talk), wave(t, .07, 1.1, 0), 0); turn(U.uArmQ.value[1], LF, U.uFw.value[0], wave(t, .12, 2.3, 1, .07, 3.7, 0) * (.35 + .65 * talk), wave(t, .09, 1.7, 2), wave(t, .10, 1.3, .5) * (.3 + .7 * talk));
      U.uSw.value[0].set(wave(t, .006 + .006 * glad, .5, 0, .004, .83, 1), 0, wave(t, .006 + .006 * glad, .61, 2), .004 * sin(t * 1.5) + .003 * laugh * sin(t * 24)); U.uSw.value[1].set(calm * wave(t, .006 + .009 * joy, .47, 1, .003, .9, 0), calm * wave(t, .005 + .009 * joy, .55, 0), 0, .0035 * sin(t * 1.35 + 1) * (1 - draw) + .013 * draw + .0025 * merry * sin(t * 24));
      // -- the hour, the others
      const day = S.hall_day; P.uDay.value = day; { const q = S.trip_at || 0; P.uBlank.value = XR.on ? 0 : sm(MARK.breath, MARK.breath + 1.6, q); }   // (on a page the board, once it hangs near, would have its words right behind the story's title: it goes blank then)
      SHOW.value = L.win(.55, .3); { const one = SHOW.value > .999, n = ROOF.userData.n; PANE.visible = !one && SHOW.value > .002; ROOF.geometry.setDrawRange(0, one ? n[1] : n[0]); } set.mood = MOODS[Math.round(day * 8)]; f.gain(1, 1 + .25 * day, 1, 1); const cv = min(1, abs(day - .5) * 2.2), late = day > .5 ? 1 : 0;
      for (let i = 0; i < NW; i++) { const w = WHO[i], a = Q.uWho.value[i], b = Q.uWhoB.value[i], own = w[11]; if (own === undefined) { let x = w[2 + 3 * late], z = w[3 + 3 * late], y = w[4 + 3 * late] * PI / 180, ph = t + i * 2.3; const v = w[10] || 0; if (v) { x = ((x + v * t + 44) % 88 + 88) % 88 - 44; y = v > 0 ? PI / 2 : -PI / 2; ph = abs(v) * t * 4.3 + i; } a.set(x, z, y, ph); b.set(v ? 1 : 0, 0, cv, v ? 0 : 1); if (v) b.y = lit(x, z); else { if (!LIT[i][late]) LIT[i][late] = lit(x, z); b.y = LIT[i][late]; } if (late) { b.y = 1; if (!v) { const X = x - .2, Z = z, al = -.79 * X - .61 * Z, ac = abs(-.79 * Z + .61 * X); b.x = .4 * S.hall_spread * sm(.35 * al + .7, .12 * al + .2, ac) * (al > 0 ? sm(4.6 * S.hall_spread + .3, 4.2 * S.hall_spread - 1, al) : 0); } } } }
      for (let i = 0; i < NW; i++) { const w = WHO[i], own = w[11]; if (own === undefined) continue; const o = Q.uWho.value[own], c = cos(o.z), s = sin(o.z); Q.uWho.value[i].set(o.x + w[2] * c + w[3] * s, o.y + w[3] * c - w[2] * s, o.z + w[4] * PI / 180, 0); Q.uWhoB.value[i].copy(Q.uWhoB.value[own]); Q.uWhoB.value[i].x = 0; Q.uWhoB.value[i].w = 0; }
      const here = (1 - sm(.05, .6, day)) * (1 - S.hall_home); HERE.value = here; friend.visible = here > .002; shell.visible = here > .002 && here < .999; friend.renderOrder = here < .999 ? 51 : 0; TWO.value[0].z = here; Q.uWhoB.value[NW - 10].z = day > .5 ? cv : here; if (day < .5 && here < .002) Q.uWho.value[NW - 10].x = 900;
      crowd.material = cv < .999 || (day < .5 && here < .999 && here > .002) ? CT : CS; U.uMask.value = S.hall_mask; veil.visible = S.hall_mask > .002 && here > .002; { const w = S.hall_air * (1 + .35 * sin(t * 2.3) + .2 * sin(t * 5.1)); U.uWind.value.set(-.10 * w, .035 * w, -.10 * w, t); }
      // -- the breath: the friend's of an evening, by day your own
      const mine = day > .5, sp = S.hall_spread; B.uBr.value.set(t, mine ? LB * (.45 * S.hall_talk + .55 * sp) : 4 * S.hall_talk + (LB + .7 - 4) * min(1, sp / .3), S.hall_home * LB * .8, mine ? 1 + 3.2 * sp : 1); B.uCut.value.set(mine ? 0 : S.hall_mask, S.hall_air, S.hall_in, cv * (1 - S.hall_home)); B.uLay.value.set(.5 + .45 * day, day, 1); mist.geometry.instanceCount = mine ? 0 : NB; mist.visible = S.hall_talk + sp > .002 && cv * (1 - S.hall_home) > .003;
      if (mine) { B.uSrc.value.set(.198, 1.503, 0); B.uDir.value.set(-.79, .04, -.61); } else { B.uSrc.value.set(-.197 + U.uSw.value[0].x, 1.548, U.uSw.value[0].z); B.uDir.value.set(.992, -.03, .12); }
 
      U.uOpen.value = open * .31; you.renderOrder = open > .1 ? -3 : -.5;   // (before the floor only while her feet are out of the picture: what they throw on it is painted over whatever stands there)
      you.material = open > .001 ? TWOM : MY; { const r = YR[+(open > .985)], g = GY.groups; g[0].start = r[0]; g[0].count = r[2] - r[0]; g[1].start = r[2]; g[1].count = r[0] + r[1] - r[2]; }
      // (once your head stands open the eye is on it: everything about it is drawn coarsely, and what the floor throws back, the veils of the breath are let go)
      const far = +(open > .5), plain = +(open > (FX.u.uHs.value > .5 ? .002 : .5));   // (the people behind her would show it: their coats fall to shreds)
       few(GF, open > .985 ? 1 : here < .999 ? 2 : 0); few(hg, plain); few(cg, far); few(GY, +(open > .985)); few(GC, +(open > .985)); FADE.value = 1 - sm(0, .5, open); touch.visible = FADE.value > .002; B.uLay.value.z = FADE.value;
    }, anchors: { origin: [0, 0, 0] }, labels: [], cam: { default: [0, 0, 3.6, 0, 0, 0] } });
};
SETS.hall.prep = () => MODELS.prep('halltwo hallplace hallcrowd') && FX.prep();
SETS.hall.world = { unit: 1, at: [0, 0, 0], lw: [1.5, 1.2, -1.15, -1.35] };
