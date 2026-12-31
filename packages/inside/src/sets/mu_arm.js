// The opened upper arm (lw -.3 to -3): one muscle behind the other, down to the bone (models/mu_arm.py). In front the biceps, round and full, with its tendon down to the forearm; beside and under it the muscle that lies on the bone, the bone,
// behind them the one that stretches the elbow; along its inner side artery, veins and nerve. It lies in the figure's own arm (data/shell.bin: the opening and its wall are the shell's) in the place of the relief the shell has there, whose
// triangles it lays aside as long as it is seen. Then a clean cut goes across the biceps and its upper half is lifted away (MU.OPEN: mu_cut.js, which draws the cut's face, opens by the same rule). Its frame: the branch's own, millimetres.
MU.lift = lw => FLESH.smooth((-1.12 - lw) / .48);     // (how far the upper half is lifted away)
// (up: how much of the lift a place takes part in; sd: -1 the lower half's mantle, 1 the upper's, which draw back from the cut where its face rounds over: models/mu_cut.py, EDGE, SINK)
MU.OPEN = 'vec3 muOpen(vec3 p, float up, float k, float sd) { return vec3(p.x, p.y + up * k * 44.0 * (1.0 - smoothstep(0.0, 118.0, p.y)) + sd * k * 1.9 * exp(-abs(p.y) / 3.4), p.z); }\n';
SETS.mu_arm = function (K) {
  const { THREE } = K, set = K.newSet('mu_arm'), fx = FX.of(set), L = TRIP.level(set, SETS.mu_arm.world), file = FLESH.file('mu_arm'), D = file.meta, val = v => ({ value: v }), sm = FLESH.smooth, V3 = a => new THREE.Vector3(...a); set.mood = MU.mood;
  const uFall = val(V3(MU.fall)), uAxis = val(V3(MU.axis)), uPull = val(new THREE.Vector4(0, 1, 1, 0)), uPress = val(new THREE.Vector4(1, 1, 6, 9)), uTile = val(FLESH.tile()), uFur = val(FLESH.fur()), uSho = val(new THREE.Vector3()), uElb = val(new THREE.Vector3()), uFor = val(new THREE.Vector3()), uHinge = val(new THREE.Vector3()), uGo = val(new THREE.Vector2(1, 1)), kept = {}, home = {};
  const make = /*cut*/ (G, tag) => {
    const m = FX.solid(set, { geo: G, uv: true, rough: .42, coat: .45, wrap: .22, thin: .45, uniforms: { uFall, uAxis, uPull, uPress, uTile, uFur, uSho, uElb, uFor, uHinge, uGo }, head: `#ifdef attribute
attribute vec4 aKind;
${MU.OPEN}vec3 maTurn(vec3 v, vec3 r) { float a = length(r); if (a < 1e-5) return v; vec3 k = r / a; return v * cos(a) + cross(k, v) * sin(a) + k * dot(k, v) * (1.0 - cos(a)); }
#endif
${FLESH.LOW}uniform vec3 uFall, uAxis, uSho, uElb, uFor, uHinge; uniform vec4 uPull; uniform vec2 uGo; varying vec4 vKn; varying vec3 vRest; varying vec3 vAx;
`, fhead: 'uniform sampler2D uTile, uFur;\n' + FLESH.FUR, move: `vKn = aKind; vRest = p; vec3 ax9 = vec3(0.0, 1.0, 0.0); float fa9 = smoothstep(-15.0, 45.0, dot(p - uElb, uFor)), bi = step(6.5, aKind.x); ax9 = normalize(mix(ax9, uFor, fa9));
float y9 = abs(p.y), go9 = aKind.x > 6.5 && aKind.x < 7.5 ? 1.0 : aKind.x > 2.5 && aKind.x < 5.5 ? aKind.w / 255.0 : 0.0; p = muOpen(p, go9, uPull.x, bi * (aKind.x > 7.5 ? -1.0 : 1.0));     // (a vessel's or a nerve's branch goes with the half it runs into; opened first and pulled then, as in mu_cut: else the lifted half and its face came apart with each pull)
{ vec3 d9 = p - uFall; float a9 = dot(d9, uAxis), w9 = max(bi, go9) * (1.0 - smoothstep(60.0, 112.0, y9)); p = mix(p, uFall + (d9 - uAxis * a9) * uPull.z + uAxis * (a9 * uPull.y), w9); }
if (aKind.x > 5.5 && aKind.x < 6.5) { p.z -= 58.0 * smoothstep(0.10, 0.90, uPull.x); if (uPull.x > 0.985) on = 0.0; }     // (the bed goes back behind everything as the figure it lines goes)
// (while the arm is not open yet its flesh lies closer to the bone and the forearm hangs down)
{ vec3 b9 = uSho + (uElb - uSho) * clamp(dot(p - uSho, uElb - uSho) / dot(uElb - uSho, uElb - uSho), 0.0, 1.0); p = mix(p, b9 + (p - b9) * mix(0.74, 1.0, uGo.x), 1.0 - fa9); float w8 = smoothstep(-40.0, 40.0, dot(p - uElb, uFor)) * (uGo.y - 1.0); p = uElb + maTurn(p - uElb, uHinge * w8); n = maTurn(n, uHinge * w8); }`,
      last: 'vAx = normalize(A * ax9); if (aKind.x > 5.5 && aKind.x < 6.5) vOn *= 1.0 - smoothstep(0.55, 1.0, uPull.x); ' + FLESH.LOWED,
      body: `
vec3 N = normalize(vN), Ng = m.n - N, T = normalize(cross(vAx, N) + 1e-4), Bn = cross(N, T); float px = length(fwidth(vRest)) * 0.6, kd = vKn.x, red = vKn.y / 255.0, ch = vKn.z / 255.0; vec2 q = vUv * ${D.scale.toFixed(1)};
float near9 = 1.0 - smoothstep(0.05, 0.22, px), e9 = smoothstep(0.10, 0.80, dot(N, V));
if (kd < 1.5 || kd > 6.5) {
  // flesh under its thin sheath, and the sinew it goes over into: in long tongues, not along a line
  vec4 g = texture2D(uTile, vec2(q.y * 0.0085 + ch, q.x * 0.075)), g2 = texture2D(uTile, vec2(q.y * 0.030 + ch, q.x * 0.33)), t = texture2D(uTile, q * vec2(0.020, 0.012) + ch), g3 = texture2D(uTile, vec2(q.y * 0.10, q.x * 1.10 + ch)); float str = 0.55 * g.b + 0.45 * g2.b, r9 = smoothstep(0.36, 0.64, red + 0.62 * (str - 0.5)), film = smoothstep(0.52, 0.80, t.a + 0.30 * (g2.b - 0.5));
  vec3 c = mix(vec3(0.185, 0.014, 0.015), vec3(0.395, 0.047, 0.037), clamp(0.15 + 0.75 * smoothstep(0.25, 0.75, str) + 0.25 * (ch - 0.5), 0.0, 1.0)) * (0.80 + 0.40 * smoothstep(0.35, 0.65, g.b)); c = mix(c, vec3(0.520, 0.270, 0.225), 0.30 * film * (0.5 + 0.8 * smoothstep(0.4, 0.75, g2.b)) + 0.30 * smoothstep(0.36, 0.22, g.b));
  if (kd > 6.5) c *= 1.12;     // (the biceps: the one this is about)
  vec3 s = mix(vec3(0.560, 0.450, 0.350), vec3(0.860, 0.800, 0.690), smoothstep(0.25, 0.72, 0.5 * g2.b + 0.5 * g3.b)) * (0.80 + 0.30 * g.b); if (kd > 0.5 && kd < 1.5) { s = mix(vec3(0.360, 0.120, 0.095), s, 0.35 + 0.65 * vKn.w / 255.0 * smoothstep(0.15, 0.50, 0.6 * g2.b + 0.4 * g3.b)); }
  m.col = mix(s, c, r9); m.n = normalize(N + T * ((g.b - 0.5) * 0.85 + (g2.b - 0.5) * mix(0.55, 0.75, near9) + (g3.b - 0.5) * 0.35 * near9) + Bn * (t.a - 0.5) * 0.12); m.rough = mix(0.32, 0.40 + 0.10 * film, r9); m.coat *= mix(0.9, 0.55 + 0.5 * film, r9);
} else if (kd < 2.5) { vec4 t = texture2D(uTile, q * vec2(0.05, 0.022)), t2 = texture2D(uTile, q * vec2(0.33, 0.11)); m.col = mix(vec3(0.560, 0.420, 0.300), vec3(0.800, 0.700, 0.545), 0.35 * t2.a + 0.65 * smoothstep(0.3, 0.7, t.a)); m.col = mix(m.col, vec3(0.480, 0.160, 0.115), 0.35 * smoothstep(0.60, 0.80, t2.r)); m.n = normalize(N + T * (t2.b - 0.5) * 0.30 + Bn * (t2.a - 0.5) * 0.2); m.rough = 0.46; m.coat *= 0.6;
} else if (kd < 3.5) { vec4 t = texture2D(uTile, q * vec2(0.20, 0.06) + ch); m.col = mix(vec3(0.440, 0.066, 0.050), vec3(0.640, 0.230, 0.170), smoothstep(0.35, 0.75, t.a)); m.n = normalize(N + T * (t.b - 0.5) * 0.25); m.rough = 0.32;
} else if (kd < 4.5) { vec4 t = texture2D(uTile, q * vec2(0.20, 0.06) + ch); m.col = mix(vec3(0.110, 0.045, 0.105), vec3(0.250, 0.130, 0.215), smoothstep(0.35, 0.75, t.a)); m.n = normalize(N + T * (t.b - 0.5) * 0.25); m.rough = 0.30;
} else if (kd < 5.5) { vec4 g = texture2D(uTile, vec2(q.y * 0.030, q.x * 0.50 + ch)), g2 = texture2D(uTile, vec2(q.y * 0.10, q.x * 1.3 + ch)); m.col = mix(vec3(0.560, 0.420, 0.220), vec3(0.860, 0.760, 0.520), smoothstep(0.25, 0.70, 0.6 * g.b + 0.4 * g2.b)); m.n = normalize(N + T * ((g.b - 0.5) * 0.7 + (g2.b - 0.5) * 0.4)); m.rough = 0.34;
} else { float dn = vKn.w / 255.0; vec4 t = texture2D(uTile, vRest.xy * vec2(0.055, 0.040)), t2 = texture2D(uTile, vRest.yz * vec2(0.19, 0.21) + 0.3), g = texture2D(uTile, vec2(q.y * 0.012, q.x * 0.09)); float lob = smoothstep(0.42, 0.62, t.a + 0.35 * (t2.a - 0.5)) * (1.0 - smoothstep(0.02, 0.22, dn)); m.col = mix(vec3(0.150, 0.034, 0.032), vec3(0.330, 0.120, 0.095), smoothstep(0.35, 0.95, 0.75 * g.b + 0.25 * t2.b)); m.col = mix(m.col, mix(vec3(0.420, 0.230, 0.130), vec3(0.560, 0.380, 0.230), t2.a), 0.55 * lob); m.col *= mix(1.0, 0.45, dn); m.col = mix(m.col, vec3(0.062, 0.017, 0.019) * (0.7 + 0.6 * g.b), 0.90 * uPull.x); m.open *= 1.0 - 0.5 * uPull.x; m.n = normalize(N + T * (t2.a - 0.5) * 0.9 + Bn * (t2.b - 0.5) * 0.8); m.rough = 0.46; m.coat *= 0.6;     // (the bed: dark flesh, its long strands, a little fat only right at the opening's edge: with fat all over it was a hide, brown and cream)
}
m.n = normalize(m.n + Ng); m.coat *= smoothstep(0.10, 0.60, m.open) * e9 * e9; m.rough = mix(0.96, m.rough, e9);     // (what is seen from its side mirrors no sky)
` });
    const e = new THREE.Mesh(G, m); e.frustumCulled = false; e.renderOrder = -1; e.name = tag; L.g.add(e); return e;
  };
  // his arm is a little longer and thicker: the same bodies, drawn out between his joints (models/mu_arm.py, `his`)
  const his = name => { const G = file.geo(name), h = SETS.mu_arm.his()[name], H = new THREE.BufferGeometry(); for (const a in G.attributes) H.setAttribute(a, G.attributes[a]); H.setAttribute('position', new THREE.BufferAttribute(h.q, 3, true)); H.setIndex(G.index); H.userData = { ...G.userData, box: h.box }; H.boundingSphere = G.boundingSphere; H.name = name + '_m'; return H; };
  for (const [w, L] of [['w', [[file.geo('arm'), 'arm'], [file.geo('sheet'), 'sheet'], [file.geo('bed_w'), 'bed']]], ['m', [[his('arm'), 'arm'], [his('sheet'), 'sheet'], [file.geo('bed_m'), 'bed']]]]) { home[w] = []; for (const [G, tag] of L) { const e = make(G, tag); home[w].push(e); } }
  // the relief the shell draws under the arm's skin, laid aside while ours is there; it knows, too, how far the arm is open (sets/shell.js: a figure's parts are named in its group)
  const figure = w => { if (!kept[w]) { const s = GL.sets.shell; if (s) s.group.traverse(o => { const u = o.userData; if (u && u.flesh && u.move && u.mesh) kept[u.mesh.name.slice(-1)] = u; }); } return kept[w] || null; };
  const aside = (w, on) => { const u = figure(w); if (!u) return; const r = u.flesh, G = r.geometry; if (r.userData.all === undefined) r.userData.all = G.drawRange.count; const c = on ? 0 : r.userData.all; if (G.drawRange.count !== c) G.setDrawRange(0, c); };
  set.update = (S, t) => {
    const on = L.put(S), who = S.who === 'm' ? 'm' : 'w', R = figure(who), body9 = GL.sets.shell && GL.sets.shell.group.visible, av = R && body9 ? R.move.value.y : 1, here = on && (!R || !body9 || R.flesh.visible); for (const w of ['w', 'm']) { const mine = here && w === who; aside(w, mine); home[w].forEach((e, i) => { e.visible = mine && !(S.mu_alone > .5) && (i < 2 || !(R && R.clears)); }); } if (!on) return;     // (the bed lines an opening: a glass arm has none, and it stood round the shoulder like a hide. mu_alone: with the network of one nerve cell on, close to one bundle, the arm over it is a dark smear at the picture's top, and not drawn)
    set.mood = FLESH.air(MU.mood); const lw = L.lw, b = MU.beat(t, lw), J = D[who], far = sm((lw + 1.9) / .4); uPull.value.set(MU.lift(lw), b[0], b[1], 0); uSho.value.set(...J.S); uElb.value.set(...J.E); uFor.value.set(...J.f); uHinge.value.set(...J.hinge); uGo.value.set(sm(av * 1.3), av); const net = sm((-1.4 - lw) / .4); uPress.value.set(net, 1, 4.2 + 1.8 * (1 - net), 7.5 + 1.3 * (1 - net));
    const slim = 1 - .05 * sm((lw + 1.45) / .4); for (let i = 0; i < 2; i++) { home.w[i].scale.x = slim; home.w[i].position.x = -40 * (1 - slim); }     // (seen whole, her arm is slimmer than these bodies are: they stay behind its edges)
    home[who][1].visible = here && lw > -2.0; fx.gain(1.30 - .38 * far, 1.10 - .26 * far, .7 - .1 * far).fog(4.2, .30 * sm((-2.6 - lw) / .7));
  };
  return set;
};
SETS.mu_arm.world = { unit: 1e-3, at: [0, 0, 0], q: [0, 0, 0, 1], lw: [-.26, -.27, -2.62, -2.8] };
// (his arm's corners, worked out beside the page: { arm, sheet }, of each its places and the box they lie in)
SETS.mu_arm.his = FLESH.beside('flesh/mu_arm his', function* () {
  const file = FLESH.file('mu_arm'), D = file.meta, out = {};
  for (const name of ['arm', 'sheet']) {
    const G = file.geo(name), A = G.attributes.position.array, [lo, size] = G.userData.box, n = A.length / 3, o = new Float32Array(3 * n), W = D.w, M = D.m, d3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], st = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); }, dS = sub(M.S, W.S), dE = sub(M.E, W.E), k = M.long / W.long;
    for (let i = 0; i < n; i++) { if (i % 1024 === 1023) yield; const p = [0, 1, 2].map(c => lo[c] + A[3 * i + c] / 65535 * size[c]), v = sub(p, W.E), f = d3(v, W.f), l = 1.08 * d3(v, W.lat), u = 1.08 * d3(v, W.n), g = st(-15, 45, f), a = st(28, 130, p[1]), b = st(-28, -105, p[1]); for (let c = 0; c < 3; c++) o[3 * i + c] = (p[c] + a * dS[c] + b * dE[c]) * (1 - g) + (M.E[c] + f * k * M.f[c] + l * M.lat[c] + u * M.n[c]) * g; }
    const l2 = [1e9, 1e9, 1e9], h2 = [-1e9, -1e9, -1e9]; yield; for (let i = 0; i < 3 * n; i++) { if (i % 12288 === 12287) yield; const c = i % 3; if (o[i] < l2[c]) l2[c] = o[i]; if (o[i] > h2[c]) h2[c] = o[i]; } const s2 = h2.map((v, c) => v - l2[c]), q = new Uint16Array(3 * n); yield; for (let i = 0; i < 3 * n; i++) { if (i % 12288 === 12287) yield; q[i] = Math.round((o[i] - l2[i % 3]) / s2[i % 3] * 65535); }
    out[name] = { q, box: [l2, s2] }; yield;
  }
  return out;
});
SETS.mu_arm.prep = ms => FLESH.file('mu_arm').prep() && !!FLESH.tile(ms || 8) && !!FLESH.fur(ms || 8) && !!SETS.mu_arm.his(ms || 8);
