// The opened upper arm (lw -.3 to -3): every muscle of a real arm in its place, down to the bone (models/mu_arm.py, after BodyParts3D). In front the biceps with its sinew down to the forearm; beside and under it the muscle that lies on the bone;
// over its top the shoulder's; along its inner side artery, veins and nerve. It lies right under the fat of the figure's own arm (data/shell.bin: the opening and its wall are the shell's) in the place of the relief the shell has there, whose
// triangles it lays aside as long as it is seen. Then a clean cut goes across the biceps and its upper half is lifted away (MU.OPEN: mu_cut.js, which draws the cut's face, opens by the same rule). Its frame: the branch's own, millimetres.
// (wide: how far the window's edges are drawn apart as one comes closer, sets/shell.js, uDraw; broad: how much larger his muscle is than the cut's own size: down to it before the cut fills the view)
MU.wide = lw => FLESH.smooth((-.74 - lw) / .90); MU.broad = (w, lw) => (w === 'm' ? 1 + .26 * (1 - FLESH.smooth((-1.22 - lw) / .48)) : 1);
MU.lift = lw => FLESH.smooth((-1.27 - lw) / .32);     // (how far the upper half is lifted away)
// (up: how much of the lift a place takes part in; sd: -1 the lower half's mantle, 1 the upper's, which draw back from the cut where its face rounds over: models/mu_cut.py, EDGE, SINK)
MU.OPEN = 'vec3 muOpen(vec3 p, float up, float k, float sd) { return vec3(p.x, p.y + up * k * 60.0 * (1.0 - smoothstep(0.0, 140.0, p.y)) + sd * k * 1.9 * exp(-abs(p.y) / 3.4), p.z); }\n';
SETS.mu_arm = function (K) {
  const { THREE } = K, set = K.newSet('mu_arm'), fx = FX.of(set), L = TRIP.level(set, SETS.mu_arm.world), file = FLESH.file('mu_arm'), D = file.meta, val = v => ({ value: v }), sm = FLESH.smooth, V3 = a => new THREE.Vector3(...a); set.mood = MU.mood;
  const uFall = val(V3(MU.fall)), uAxis = val(V3(MU.axis)), uPull = val(new THREE.Vector4(0, 1, 1, 0)), uPress = val(new THREE.Vector4(1, 1, 6, 9)), uTile = val(FLESH.tile()), uSho = val(new THREE.Vector3()), uElb = val(new THREE.Vector3()), uFor = val(new THREE.Vector3()), uHinge = val(new THREE.Vector3()), uGo = val(new THREE.Vector2(1, 1)), uWide = val(0), uThin = val(1), uTube = val(40), kept = {}, home = {};
  const make = /*cut*/ (G, tag) => {
    const m = FX.solid(set, { geo: G, uv: true, rough: .5, coat: .3, wrap: .22, thin: .45, uniforms: { uFall, uAxis, uPull, uPress, uTile, uSho, uElb, uFor, uHinge, uGo, uWide, uThin, uTube }, head: `#ifdef attribute
attribute vec4 aKind;
${MU.OPEN}vec3 maTurn(vec3 v, vec3 r) { float a = length(r); if (a < 1e-5) return v; vec3 k = r / a; return v * cos(a) + cross(k, v) * sin(a) + k * dot(k, v) * (1.0 - cos(a)); }
#endif
${FLESH.LOW}uniform vec3 uFall, uAxis, uSho, uElb, uFor, uHinge; uniform vec4 uPull; uniform vec2 uGo; uniform float uWide, uThin, uTube; varying vec4 vKn; varying vec3 vRest;
`, fhead: 'uniform sampler2D uTile;\n', move: `vKn = aKind; vRest = p; float fa9 = smoothstep(-15.0, 45.0, dot(p - uElb, uFor)), bi = step(6.5, aKind.x);
float y9 = abs(p.y), go9 = aKind.x > 6.5 && aKind.x < 7.5 ? 1.0 : 0.0; p = muOpen(p, go9, uPull.x, bi * (aKind.x > 7.5 ? -1.0 : 1.0));     // (opened first and pulled then, as in mu_cut: else the lifted half and its face came apart with each pull)
{ vec3 d9 = p - uFall; float a9 = dot(d9, uAxis), w9 = bi * (1.0 - smoothstep(60.0, 112.0, y9)); p = mix(p, uFall + (d9 - uAxis * a9) * uPull.z + uAxis * (a9 * uPull.y), w9); p.xz *= mix(1.0, uThin, bi * (1.0 - smoothstep(24.0, 74.0, y9))); }
// (while the arm is not open yet its flesh lies a little closer to the bone, and the forearm hangs down; once it is, and the person is gone, what runs on to chest and back stays within the arm: uTube, so wide)
{ vec3 b9 = uSho + (uElb - uSho) * clamp(dot(p - uSho, uElb - uSho) / dot(uElb - uSho, uElb - uSho), 0.0, 1.0); vec3 r9 = p - b9; float o9 = max(length(r9) - uTube, 0.0); r9 *= mix(0.90, 1.0, uGo.x) * (1.0 - uGo.x * o9 / (o9 + uTube)); p = mix(p, b9 + r9, 1.0 - fa9); float w8 = smoothstep(-40.0, 40.0, dot(p - uElb, uFor)) * (uGo.y - 1.0); p = uElb + maTurn(p - uElb, uHinge * w8); n = maTurn(n, uHinge * w8); }`,
      last: FLESH.LOWED,
      body: `
vec3 N = normalize(vN), Ng = m.n - N, dx9 = dFdx(vP), dy9 = dFdy(vP); vec2 q = (vUv - vec2(0.5, 0.2)) * vec2(${D.uv.map(x => x.toFixed(1)).join(', ')}); vec3 T = normalize((cross(dy9, N) * dFdx(q.x) + cross(N, dx9) * dFdy(q.x)) * sign(dot(dx9, cross(dy9, N))) + 1e-9), Bn = cross(N, T);     // (T: across the fibres)
float px = length(fwidth(vRest)) * 0.6, kd = vKn.x, red = vKn.y / 255.0, ch = vKn.z / 255.0, near9 = 1.0 - smoothstep(0.05, 0.22, px), e9 = smoothstep(0.10, 0.80, dot(N, V)), hem = (vKn.w - 128.0) / 6.0;
if (kd < 0.5 || kd > 6.5) {
  // flesh: bundles side by side, each a little darker or paler, thin pale seams between them; and the sinew it goes over into in long tongues, not along a line
  vec4 g = texture2D(uTile, vec2(q.y * 0.0090 + ch, q.x * 0.055)), g2 = texture2D(uTile, vec2(q.y * 0.026 + ch, q.x * 0.21)), g3 = texture2D(uTile, vec2(q.y * 0.075, q.x * 0.80 + ch)), t = texture2D(uTile, q * vec2(0.021, 0.013) + ch), t2 = texture2D(uTile, q * vec2(0.090, 0.050) + 0.4 + ch);
  float str = 0.5 * g.b + 0.5 * g2.b, fine = 0.6 * g2.b + 0.4 * g3.b, r9 = smoothstep(0.34, 0.66, red + 0.70 * (str - 0.5)), veil = smoothstep(0.50, 0.78, t.a + 0.35 * (t2.a - 0.5));
  vec3 c = mix(vec3(0.140, 0.017, 0.016), vec3(0.325, 0.062, 0.047), clamp(0.20 + 0.52 * smoothstep(0.22, 0.78, str) + 0.18 * smoothstep(0.3, 0.7, g3.b) + 0.70 * (t.a - 0.5) + 0.25 * (ch - 0.5), 0.0, 1.0));
  c = mix(c, vec3(0.450, 0.210, 0.165), 0.42 * smoothstep(0.38, 0.20, g2.b) * smoothstep(0.35, 0.60, t2.a) + 0.26 * veil * smoothstep(0.35, 0.75, g3.b)); if (kd > 6.5) c *= 1.10;     // (the biceps: the one this is about)
  vec3 s = mix(vec3(0.520, 0.430, 0.340), vec3(0.830, 0.770, 0.660), smoothstep(0.25, 0.72, fine)) * (0.84 + 0.26 * g.b);
  m.col = mix(s, c, r9); m.n = normalize(N + T * ((g.b - 0.5) * 0.85 + (g2.b - 0.5) * 0.70 + (g3.b - 0.5) * 0.35 * near9) + Bn * (t2.a - 0.5) * 0.10); m.rough = mix(0.36, 0.50 + 0.10 * veil, r9); m.coat *= mix(0.45, 0.30 + 0.35 * veil, r9);
  // the muscles' own white skin: it was slit, and lies still on the flesh a finger's breadth in from the window's edge, thin and silky, its own edge uneven
  hem += 0.7 * (t2.a - 0.5); float w9 = uGo.x * (1.0 - clamp(hem / max(fwidth(hem), 0.25) + 0.5, 0.0, 1.0)); vec4 f1 = texture2D(uTile, vRest.xy * vec2(0.11, 0.30) + vRest.z * 0.13), f2 = texture2D(uTile, vRest.yx * vec2(0.09, 0.27) + 0.3 - vRest.z * 0.10);
  if (w9 > 0.0) { float lip = 1.0 - smoothstep(0.0, 0.9, -hem); vec3 fs = mix(vec3(0.500, 0.215, 0.165), vec3(0.830, 0.640, 0.520), clamp(0.36 + 0.26 * smoothstep(0.30, 0.70, 0.5 * (f1.b + f2.b) + 0.5 * (g2.b - 0.5)) + 0.4 * lip, 0.0, 1.0)); m.col = mix(m.col * 1.25, fs, w9 * clamp(0.40 + 0.75 * smoothstep(0.30, 0.72, 0.6 * t.a + 0.4 * g.b) + 0.40 * lip, 0.0, 0.96)); m.n = normalize(mix(m.n, normalize(N + T * (f1.b - 0.5) * 0.16 + Bn * (f2.b - 0.5) * 0.16), w9)); m.rough = mix(m.rough, 0.50, w9); m.coat = mix(m.coat, 0.05, w9); float lit9 = clamp(m.sun * max(dot(m.n, uKey), 0.0) * 1.8, 0.0, 1.0); m.col *= mix(vec3(1.0), vec3(0.92, 0.62, 0.52), w9 * (1.0 - lit9)); }     // (in the shade it is lit by the flesh round it, not by the dark room: it lay there like grey film)
  m.open *= 1.0 - uGo.x * 0.45 * (1.0 - smoothstep(0.0, 1.3, hem)) * (1.0 - w9);
} else if (kd < 2.5) { vec4 t = texture2D(uTile, q * vec2(0.05, 0.022)), t2 = texture2D(uTile, q * vec2(0.33, 0.11)); m.col = mix(vec3(0.520, 0.400, 0.290), vec3(0.760, 0.670, 0.530), 0.35 * t2.a + 0.65 * smoothstep(0.3, 0.7, t.a)); m.n = normalize(N + T * (t2.b - 0.5) * 0.30 + Bn * (t2.a - 0.5) * 0.2); m.rough = 0.46; m.coat *= 0.6;
} else if (kd < 3.5) { vec4 t = texture2D(uTile, q * vec2(0.20, 0.06) + ch); m.col = mix(vec3(0.330, 0.050, 0.038), vec3(0.500, 0.165, 0.120), smoothstep(0.35, 0.75, t.a)); m.n = normalize(N + T * (t.b - 0.5) * 0.25); m.rough = 0.32;
} else if (kd < 4.5) { vec4 t = texture2D(uTile, q * vec2(0.20, 0.06) + ch), t2 = texture2D(uTile, q * vec2(0.05, 0.02) + ch); m.col = mix(vec3(0.085, 0.045, 0.095), vec3(0.240, 0.125, 0.180), 0.6 * smoothstep(0.35, 0.75, t.a) + 0.4 * t2.a); m.n = normalize(N + T * (t.b - 0.5) * 0.25); m.rough = 0.40; m.coat *= 0.45;
} else { vec4 g = texture2D(uTile, vec2(q.y * 0.030, q.x * 0.50 + ch)), g2 = texture2D(uTile, vec2(q.y * 0.10, q.x * 1.3 + ch)); m.col = mix(vec3(0.560, 0.420, 0.220), vec3(0.860, 0.760, 0.520), smoothstep(0.25, 0.70, 0.6 * g.b + 0.4 * g2.b)); m.n = normalize(N + T * ((g.b - 0.5) * 0.7 + (g2.b - 0.5) * 0.4)); m.rough = 0.34; }
{ float in9 = mix(1.0, smoothstep(-6.0, 5.0, hem), uGo.x * (1.0 - uWide)); m.open *= 0.62 + 0.38 * in9; m.sun *= 0.45 + 0.55 * in9; }     // (the window's edge stands over it: its shade)
m.n = normalize(m.n + Ng); m.coat *= smoothstep(0.10, 0.60, m.open) * e9 * e9; m.rough = mix(0.96, m.rough, e9);     // (what is seen from its side mirrors no sky)
` });
    const e = new THREE.Mesh(G, m); e.frustumCulled = false; e.renderOrder = -1; e.name = tag; L.g.add(e); return e;
  };
  // his arm is longer and thicker: the same corners in his own places (arm_m), and how far inside his window's edge each lies (win_m)
  const his = () => { const G = file.geo('arm'), H = new THREE.BufferGeometry(), k = G.attributes.aKind.array.slice(), w = file.arr('win_m'); for (let i = 0; i < w.length; i++) k[4 * i + 3] = w[i]; for (const a in G.attributes) H.setAttribute(a, G.attributes[a]); H.setAttribute('position', new THREE.BufferAttribute(file.arr('arm_m'), 3, true)); H.setAttribute('aKind', new THREE.BufferAttribute(k, 4)); H.setIndex(G.index); H.userData = { ...G.userData, box: D.box_m }; H.boundingSphere = G.boundingSphere; H.name = 'arm_m'; return H; };
  // the shoulder's inner side, closed as the rest of the arm is and in the same skin (sets/shell.js, ARMSKIN): there once the person round the arm goes (uKeep, as there); before that it would be drawn for nothing, in chest and shirt.
  // It goes with the figure's: drawn round with the window's edges, word for word as in sets/shell.js, sway; what of it lies in the window is cut away
  const shoulder = (w, col) => {
    const G = file.geo('cape_' + w), m = FX.solid(set, { geo: G, col, soft: true, rough: .64, coat: .07, wrap: .15, grain: { tile: 2, scale: .062, bump: .34, col: .07, rough: .16 }, uniforms: { uSho, uElb, uWide }, head: `#ifdef attribute
attribute vec4 aKind; uniform float uWide;
vec3 maTurn(vec3 v, vec3 r) { float a = length(r); if (a < 1e-5) return v; vec3 k = r / a; return v * cos(a) + cross(k, v) * sin(a) + k * dot(k, v) * (1.0 - cos(a)); }
#endif
uniform vec3 uSho, uElb; varying vec4 vRest;
`, move: `vCol = vec4(uCol, uRM.x); vRest = vec4((p - uElb) * 0.1, (127.0 - aKind.w) / 6.0); vec3 a = uElb - uSho, u = normalize(a), r = p - uSho; float s = dot(r, u); r -= u * s; s /= length(a); vec3 e = normalize(cross(u, vec3(1.0, 0.0, 0.0))), f = cross(u, e); float w = atan(dot(r, f), dot(r, e)) - 0.54, b = abs(w); w = sign(w) * 1.13 * uWide * (b < 0.87 ? b / 0.87 : (3.1416 - b) / 2.2716) * smoothstep(0.08, 0.34, s) * (1.0 - smoothstep(0.74, 1.0, s)); p = p - r + maTurn(r, u * w) * (1.0 + 0.30 * abs(w)); n = maTurn(n, u * w);`,
      body: `fxCov *= fxEdge(vRest.w); vec3 e9 = vRest.xyz; float w1 = sin(e9.y * 1.30 + 1.7 * sin(e9.x * 1.10 + e9.z * 0.70)) * sin(e9.x * 1.70 + 1.3 * sin(e9.y * 0.90 + 2.0)), w2 = sin(e9.y * 3.70 + 1.9 * sin(e9.x * 2.90 + e9.z * 2.10 + 1.0)) * sin(e9.z * 3.10 + e9.x * 2.3 + 1.6 * sin(e9.y * 2.60)), lit9 = clamp(max(dot(m.n, uKey), 0.0) * 1.6, 0.0, 1.0);
m.col *= (vec3(1.0, 0.945, 0.915) + vec3(0.045, -0.050, -0.055) * w1 + vec3(0.020, -0.030, -0.030) * w2) * mix(vec3(1.10, 0.86, 0.73), vec3(1.0), smoothstep(0.0, 0.7, lit9)); m.emi += m.col * vec3(0.050, 0.022, 0.014) * (1.0 - lit9); { float g9 = smoothstep(0.10, 0.70, dot(m.n, V)); m.coat *= g9; m.rough = mix(1.0, m.rough, g9); m.open *= 0.62 + 0.38 * g9; }     // (seen from its side it mirrors no sky: a pale line ran down the arm's back and across it)
` }), e = new THREE.Mesh(G, m); e.name = 'shoulder ' + w; e.frustumCulled = false; L.g.add(e); return e;
  }, cape = { w: shoulder('w', '#ecd3c1'), m: shoulder('m', '#e3c6b1') };
  home.w = make(file.geo('arm'), 'arm w'); home.m = make(his(), 'arm m');
  // the relief the shell draws under the arm's skin, laid aside while ours is there; it knows, too, how far the arm is open (sets/shell.js: a figure's parts are named in its group)
  const figure = w => { if (!kept[w]) { const s = GL.sets.shell; if (s) s.group.traverse(o => { const u = o.userData; if (u && u.flesh && u.move && u.mesh) kept[u.mesh.name.slice(-1)] = u; }); } return kept[w] || null; };
  const aside = (w, on) => { const u = figure(w); if (!u) return; const r = u.flesh, G = r.geometry; if (r.userData.all === undefined) r.userData.all = G.drawRange.count; const c = on ? 0 : r.userData.all; if (G.drawRange.count !== c) G.setDrawRange(0, c); };
  set.update = (S, t) => {
    const on = L.put(S), who = S.who === 'm' ? 'm' : 'w', R = figure(who), body9 = GL.sets.shell && GL.sets.shell.group.visible, av = R && body9 ? R.move.value.y : 1, here = on && (!R || !body9 || R.flesh.visible); for (const w of ['w', 'm']) { const mine = here && w === who; aside(w, mine); home[w].visible = mine && !(S.mu_alone > .5); cape[w].visible = mine && !(R && R.clears) && L.lw < -.70 && L.lw > -1.9; if (mine) home[w].geometry.setDrawRange(0, R && R.clears ? Infinity : 3 * D.seen); } if (!on) return;     // (mu_alone: with the network of one nerve cell on, close to one bundle, the arm over it is a dark smear at the picture's top, and not drawn)
    set.mood = FLESH.air(MU.mood); const lw = L.lw, b = MU.beat(t, lw), J = D[who]; uWide.value = MU.wide(lw); uTube.value = who === 'm' ? 48 : 40; uThin.value = who === 'm' ? MU.broad(who, lw) / D.broad : 1; const far = sm((lw + 1.9) / .4); uPull.value.set(MU.lift(lw), b[0], b[1], 0); uSho.value.set(...J.S); uElb.value.set(...J.E); uFor.value.set(...J.f); uHinge.value.set(...J.hinge); { const g9 = R && R.clears ? sm((-.98 - lw) / .24) : 0; uGo.value.set(Math.max(sm(av * 1.3), g9), Math.max(av, g9)); }      // (an arm of glass hangs, and its flesh lies close to the bone: once the glass is gone it is held out as the opened one is, for which the cut's face is made) const net = sm((-1.4 - lw) / .4); uPress.value.set(net, sm((-1.7 - lw) / .4), 4.2 + 1.8 * (1 - net), 7.5 + 1.3 * (1 - net));
    fx.gain(1.30 - .38 * far, 1.10 - .26 * far, .7 - .1 * far).fog(4.2, .30 * sm((-2.6 - lw) / .7));
  };
  return set;
};
SETS.mu_arm.world = { unit: 1e-3, at: [0, 0, 0], q: [0, 0, 0, 1], lw: [-.26, -.27, -2.62, -2.8] };
SETS.mu_arm.prep = ms => FLESH.file('mu_arm').prep() && !!FLESH.tile(ms || 8);
