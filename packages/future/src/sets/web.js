// The night Earth with what people have strung across it: the internet's cables on the sea floor, then friendships, as threads of light.
// The planet itself (ground, sea, clouds, its cities' glow, air) is planet.js. What lies on it is made in src/models/web.mjs
// (data/web.bin; src/notes/web.md says what is real). All of it hangs in the group `earth`, but the last:
//   nodes, wires   the last chapter's sixty nodes and the threads between them: they fly to sixty cities, and light them
//   lamps    26,000 sharp points on the strongest lights of the map, over the planet's own softer glow: they stay points when you lean in
//   lines    the cables and the lines over land; sparks: the heads of the pulses that run in along the cables; hubs: where most systems meet
//   ties     friendships, bent in their shader
//   two      the two ties that leave the globe and wind up into the next chapter's helix (FUTURE_DATA.join)
// web_net 0: the sixty and their threads, as the computer left them; to 0.1 the planet comes up behind them; to 0.2 they reach their cities and the
// lights spread from there; from 0.24 the cables grow out from the hubs (0.24: no cable yet, no node any more: the friendships alone).
SETS.web = function (K) {
  const { THREE, prog, smooth, lerp, clamp } = K, set = K.newSet('web'), J = FUTURE_DATA.join, I = MODELS.meta('web'), { RE, dir, high, D2 } = SETS.web, W = SETS.web.make();
  const earth = new THREE.Group(); set.group.add(earth);
  const v1 = x => ({ value: x }), v4 = (a, b, c, d) => ({ value: new THREE.Vector4(a, b, c, d) });
  // uUp: the planet, its lamps' light, their share of all, how many of them; uWeb: how far the cables have grown, their light, the land lines', how
  // much of an ember they have become; uTie: how far the friendships have, their light
  const uUp = v4(1, 1, 1, 0), uWeb = v4(0, 0, 0, 0), uTie = v4(0, 0, 0, 0);
  // the eye in the earth's own frame, for the vertex shaders: eL. mu: how steeply a place is seen (1 straight below you, 0 on the horizon). seen(p): 1,
  // or 0 when the planet stands between the eye and p
  // (a pixel only touched by a thread's edge reads its numbers from a little outside it: kept to the thread's own, or a far thread seen end on leaves black specks)
  const IN = 'x = max(x, 0.0); g = x * x; ', EYE = 'mat4 M0 = uSI * modelMatrix; vec3 eL = (fxEye() - M0[3].xyz) * mat3(M0) / dot(M0[0].xyz, M0[0].xyz);';
  const SEEN = `float seen(vec3 e, vec3 p) { vec3 v = p - e; float d = length(v), b = -dot(e, v) / d; return b < 0.0 || b > d - 0.02 ? 1.0 : smoothstep(${(RE * .955).toFixed(4)}, ${(RE * 1.0).toFixed(4)}, length(e + v / d * b)); }\n`;

  // ---------------------------------------------------------------- the planet (planet.js): it is night over Europe and Africa, the sun behind the left edge
  let sharp = 1; const _fe = new THREE.Vector3(), _fa = new THREE.Vector3();
  const planet = PLANET.make(K, set, { face: I.face, radius: RE, drift: -28 }), sky = { sun: [-15, 0], up: 0, night: .28, dim: 0, cloud: 1, lamps: 1 }, over = (la, lo) => Math.max(0, planet.height(la, lo)), clear = planet.under; earth.add(planet.group);
  // (while it comes up out of the dark the net's far side still shows through it, less and less: the depth it has written is put back to far)
  const veil = new THREE.Mesh(PLANET.sphere(5, RE * 1.03), new THREE.ShaderMaterial({ name: 'web-veil', vertexShader: 'void main() { gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);\n#ifdef USE_REVERSED_DEPTH_BUFFER\ngl_Position.z = 0.0;\n#else\ngl_Position.z = gl_Position.w * 0.999999;\n#endif\n}', fragmentShader: 'void main() { gl_FragColor = vec4(0.0); }', colorWrite: false, depthFunc: THREE.AlwaysDepth, transparent: true, toneMapped: false })); veil.renderOrder = 7; veil.visible = false; veil.frustumCulled = false; set.mats.push(veil.material); earth.add(veil);
  // (a small flat light drawn as one triangle, not two)
  const tri = e => { e.geometry.setAttribute('position', new THREE.Float32BufferAttribute([0, 2, 0, -1.7321, -1, 0, 1.7321, -1, 0], 3)); e.geometry.setIndex([0, 1, 2]); return e; };

  // ---------------------------------------------------------------- the lamps (beside its size each carries how far it is from the nearest of the sixty)
  const lamps = (() => {
    const n = W.lamps.pos.length / 4, e = tri(FX.glow(set, n, { light: .8, fall: 8, order: 58, uniforms: { uUp, ...clear.uniforms }, head: 'uniform vec4 uUp;' + clear.head,
      move: `${EYE} float wh = floor(r) / 100.0; r = fract(r); vec3 n0 = P / ${RE}, E0 = eL - P; float d0 = length(E0), mu = dot(n0, E0) / d0;
        light *= uUp.y * smoothstep(0.0, 0.32, mu) * clamp((uUp.w - float(gl_InstanceID)) / 2000.0, 0.0, 1.0) * smoothstep(wh * 0.82, wh * 0.82 + 0.18, uUp.z) * planetClear(n0); P += E0 / d0 * 0.03; r *= (d0 - 0.03) / d0;` }));
    e.at.iPos.set(W.lamps.pos); e.at.iCol.set(W.lamps.col); e.sent(); earth.add(e); return e;
  })(), NL = lamps.geometry.instanceCount;

  // ---------------------------------------------------------------- the cables and the lines over land
  // a pulse runs in towards the hubs: RATE a second past any place, FREQ on the whole way; a bright head with a tail behind it
  const RATE = .2, FREQ = 6, LN = W.lines, NS = LN.t0.length;
  const lines = (() => {
    const e = FX.links(set, NS, { minPx: .85, maxPx: 2.6, light: 1, hot: .2, order: 59, depth: false, defines: { FX_BENT: 1 }, uniforms: { uWeb, ...clear.uniforms }, head: 'uniform vec4 uWeb;\n#ifdef attribute\n' + clear.head + '\n#endif\n',
      move: `${EYE} float t0 = iA.w, t1 = iB.w, ld = iAux.w; if (t1 < t0) { vec3 z = A; A = B; B = z; z = Ta; Ta = -Tb; Tb = -z; float q = t0; t0 = t1; t1 = q; }
        float e = clamp((uWeb.x - t0) / max(t1 - t0, 1e-5), 0.0, 1.0); if (e <= 0.0) light = 0.0; B = mix(A, B, e); s2 = vec2(t0, mix(t0, t1, e)); float tip = smoothstep(0.03, 0.0, uWeb.x - s2.y) * step(uWeb.x, 0.999); s2 = ld > 0.5 ? vec2(-9.0) : s2 * ${FREQ.toFixed(1)};
        vec3 n0 = normalize(A), E0 = eL - A; float d0 = length(E0), mu = dot(n0, E0) / d0; w2 = vec2(mix(0.00055, 0.00034, ld) * (1.0 + 0.9 * smoothstep(0.6, 3.0, d0)));
        light *= smoothstep(0.0, 0.16, mu) * mix(uWeb.y, uWeb.z, ld) * (1.0 + 1.6 * tip) * planetClear(n0); col = mix(col, vec3(0.62, 0.20, 0.055), uWeb.w * (1.0 - ld)); vec3 E1 = eL - B; A += E0 / d0 * 0.012; B += normalize(E1) * 0.012;`,
      body: IN + `if (vX.y > -1.0) { float x = fract(vX.y + uT * ${RATE.toFixed(2)} + vX.z), q = exp2(-x * 13.0) + smoothstep(0.985, 1.0, x); q *= 1.0 - uWeb.w; c = c * (1.0 + 3.6 * q) + vec3(1.0, 0.86, 0.62) * (dot(c, vec3(0.4)) * 2.4 * q); }` });
    // (bent as FX.threads makes them, from arrays filled in the load's steps; the times take the place of the half widths, which the shader sets)
    for (const k of ['iA', 'iB', 'iCol', 'iAux']) e.at[k].set(LN[k]); e.geometry.setAttribute('iTa', new THREE.InstancedBufferAttribute(LN.iTa, 3)); e.geometry.setAttribute('iTb', new THREE.InstancedBufferAttribute(LN.iTb, 3));
    { const L = LN.lift; for (let i = 0; i < L.length; i += 4) { const h = 1 + over(L[i + 2], L[i + 3]), a = L[i + 1] ? e.at.iB : e.at.iA, k = 4 * L[i]; a[k] *= h; a[k + 1] *= h; a[k + 2] *= h; } }
    e.sent(); earth.add(e); return e;
  })();
  // the pulses' heads, a soft light each: found every frame, where a piece of cable holds one
  const NH = 160, sparks = FX.glow(set, NH, { light: .85, fall: 11, order: 61, uniforms: clear.uniforms, head: clear.head, move: `${EYE} vec3 E0 = eL - P; float d0 = length(E0), mu = dot(P, E0) / (d0 * ${RE}); light *= smoothstep(0.02, 0.22, mu) * planetClear(normalize(P)); r *= 1.0 + 0.8 * smoothstep(0.6, 3.0, d0); P += E0 / d0 * 0.014;` }); earth.add(sparks);
  function run(t, front, light) {
    const L = lines.at, S = sparks.at, x0 = t * RATE; let n = 0;
    for (let i = 0; i < NS && n < NH; i++) {
      if (LN.t0[i] === LN.t1[i] || !LN.sea[i]) continue; const f = x0 + LN.seed[i], a = LN.t0[i] * FREQ + f, b = LN.t1[i] * FREQ + f, m = Math.floor(Math.max(a, b)); if (m <= Math.min(a, b)) continue; const w = (m - f) / FREQ; if (w > front) continue;
      const u = (m - a) / (b - a); for (let e = 0; e < 3; e++) S.iPos[4 * n + e] = L.iA[4 * i + e] + (L.iB[4 * i + e] - L.iA[4 * i + e]) * u; S.iPos[4 * n + 3] = .0036; S.iCol[4 * n] = 255; S.iCol[4 * n + 1] = 222; S.iCol[4 * n + 2] = 176; S.iCol[4 * n + 3] = Math.round(255 * light); n++;
    }
    sparks.geometry.instanceCount = Math.max(1, n); sparks.visible = n > 0; sparks.sent();
  }
  // the hubs: a hot core and a ring that lies on the ground, as wide as many systems meet there, brighter whenever a pulse comes in
  const HB = I.hubs, uHit = { value: new Float32Array(16) }, RS = 48;
  const cores = (() => { const e = FX.glow(set, HB.length, { light: 1, fall: 5, order: 60, body: 'c = vC * (0.10 * exp2(-q * 18.0) + 0.16 * exp2(-q * 60.0) + 1.2 * exp2(-q * 300.0)) * e;', uniforms: { uWeb, uHit }, head: 'uniform vec4 uWeb;\n#ifdef attribute\nuniform float uHit[16];\n#endif\n', move: `${EYE} vec3 E0 = eL - P; float d0 = length(E0), mu = dot(P / ${RE}, E0) / d0; light *= smoothstep(0.02, 0.3, mu) * uWeb.y * smoothstep(0.0, 0.05, uWeb.x - col.g) * (0.8 + 0.9 * uHit[gl_InstanceID]); col = vec3(1.0, 0.62, 0.26); P += E0 / d0 * 0.03;` });
    HB.forEach((h, i) => { const d = dir(h.la, h.lo), R = RE * (1 + over(h.la, h.lo)); e.at.iPos.set([d[0] * R, d[1] * R, d[2] * R, .007 + .0026 * h.n], 4 * i); e.at.iCol.set([0, Math.round(255 * Math.sqrt(h.t)), 0, Math.round(255 * Math.min(1, .35 + .08 * h.n))], 4 * i); }); e.sent(); earth.add(e); return e; })();
  const rings = (() => {
    const e = FX.threads(set, HB.map((h, i) => { const n = dir(h.la, h.lo), l = Math.hypot(n[0], n[2]) || 1, E = [n[2] / l, 0, -n[0] / l], N = [n[1] * E[2] - n[2] * E[1], n[2] * E[0] - n[0] * E[2], n[0] * E[1] - n[1] * E[0]], r = .0036 + .0012 * h.n, R = RE * (1.0016 + over(h.la, h.lo)); return { pts: Array.from({ length: RS + 1 }, (_, k) => { const a = k / RS * 2 * Math.PI, x = Math.cos(a) * r, y = Math.sin(a) * r; return n.map((v, c) => v * R + E[c] * x + N[c] * y); }), w: .0003, col: '#ffcf94', light: h.t, seed: i / 255 }; }),
      { minPx: .95, maxPx: 1.8, light: .62, hot: .1, order: 60, depth: false, body: IN, uniforms: { uWeb, uHit }, head: 'uniform vec4 uWeb;\n#ifdef attribute\nuniform float uHit[16];\n#endif\n', move: `${EYE} { vec3 E0 = eL - A; float d0 = length(E0), mu = dot(normalize(A), E0) / d0, on = smoothstep(0.0, 0.06, uWeb.x - iCol.a); light = smoothstep(0.04, 0.2, mu) * uWeb.y * (1.0 - 0.9 * uWeb.w) * on * (0.55 + 1.6 * uHit[int(iAux.z * 255.0 + 0.5)]) * smoothstep(2.6, 1.2, d0) * smoothstep(0.12, 0.6, d0); A += E0 / d0 * 0.016; B += normalize(eL - B) * 0.016; }` });
    earth.add(e); return e;
  })();
  // (when pulses reach each hub: the last pieces of the cables that end there)
  const ends = LN.ends;
  const hits = t => { for (let i = 0; i < ends.length && i < 16; i++) { let s = 0; for (const p of ends[i]) { const x = p + t * RATE; s += Math.exp(-(x - Math.floor(x)) * 16); } uHit.value[i] = Math.min(1.3, s); } };

  // ---------------------------------------------------------------- friendships
  const ARC = `vec3 tie(vec3 a, vec3 b, float th, float h, float w, float u) { float k = 4.0 * u * (1.0 - u); return (a * sin((1.0 - u) * th) + b * sin(u * th)) / sin(th) * (${RE} * (1.0008 + h * k * (0.75 + 0.25 * k))) + cross(a, b) / sin(th) * (w * k); }`;
  const ties = (() => {
    const e = FX.links(set, W.ties.n, { minPx: .85, maxPx: 2.2, light: 1, hot: .15, order: 63, uniforms: { uTie }, head: '#ifdef attribute\nuniform vec4 uTie;\n' + ARC + '\n#endif\n',
      move: `${EYE} float th = iB.w, h = iA.w, st = iAux.w, ch = iAux.z, g0 = ch * 0.55 + 0.25 * min(th, 1.0), e = clamp((uTie.x * 1.02 - g0) / (0.10 + 0.14 * min(th, 1.0)), 0.0, 1.0); e = e * e * (3.0 - 2.0 * e); float u0 = s2.x, u1 = min(s2.y, e); if (e <= u0) light = 0.0; float la = length(iA.xyz), lb = length(iB.xyz), bow = (fract(ch * 17.31) - 0.5) * 0.34 * min(th, 0.45) * ${RE}; vec3 a = iA.xyz / la, b = iB.xyz / lb;
        A = tie(a, b, th, h, bow, u0) * mix(la, lb, u0); B = tie(a, b, th, h, bow, u1) * mix(la, lb, u1); Ta = tie(a, b, th, h, bow, u0 + 0.01) - tie(a, b, th, h, bow, u0 - 0.01); Tb = tie(a, b, th, h, bow, u1 + 0.01) - tie(a, b, th, h, bow, u1 - 0.01); s2.y = u1;
        vec3 C = 0.5 * (A + B), E0 = eL - C; float d0 = length(E0), mu = dot(C, E0) / (d0 * length(C)), far = smoothstep(0.35, 0.6, th), top = step(0.99, st);
        light *= uTie.y * (1.0 + 1.2 * smoothstep(1.0, 2.8, d0) * (1.0 - top)) * mix(0.04 + 0.96 * smoothstep(0.02, 0.42, mu), 0.12 + 0.88 * smoothstep(-0.05, 0.25, mu), top); float near = smoothstep(0.85, 0.30, d0);
        A += normalize(eL - A) * 0.006; B += normalize(eL - B) * 0.006; w2 = vec2(0.00034 + 0.0004 * top) * (1.0 + 0.6 * smoothstep(0.8, 3.0, d0));`.replace(/\n\s*/g, ' '),
      last: 'vX.z = e < 0.999 ? e + 2.0 : top > 0.5 ? -1.0 : near * (1.0 - far);',
      body: IN + `{ float u = clamp(vX.y, 0.0, 1.0), g = smoothstep(-0.02, 0.10, u) * smoothstep(1.02, 0.90, u); if (vX.z > 1.5) { float x = max(vX.z - 2.0 - u, 0.0); c *= (0.25 + 0.75 * g) * smoothstep(0.0, 0.02, x) * (1.0 + 2.2 * exp2(-x * 40.0)); } else { float x = fract(u * 1.5 - uT * 0.16 + 9.0 * vC.r); c *= (0.35 + 0.65 * g) * (1.0 + 1.6 * exp2(-x * 22.0) * step(0.5, -vX.z)); if (vX.z > 0.0) c *= (1.0 - 0.88 * vX.z * smoothstep(0.08, 0.30, u) * smoothstep(0.92, 0.70, u)); } }` });
    for (const k of ['iA', 'iB', 'iCol', 'iAux']) e.at[k].set(W.ties[k]);
    // (each end stands on the drawn ground: how high is told by its direction's length)
    { const h = new Float32Array(W.ties.town.length / 2); for (let i = 0; i < h.length; i++) h[i] = 1 + over(W.ties.town[2 * i], W.ties.town[2 * i + 1]); for (let i = 0; i < W.ties.n; i++) for (let c = 0; c < 3; c++) { e.at.iA[4 * i + c] *= h[W.ties.ends[2 * i]]; e.at.iB[4 * i + c] *= h[W.ties.ends[2 * i + 1]]; } }
    // (under the page's lens a thread against the sky needs its own depth: the bright ones alone, which are first in the list; the rest lie on the ground or are faint)
    for (const c of e.children) { const g = new THREE.InstancedBufferGeometry(); g.index = e.geometry.index; Object.assign(g.attributes, e.geometry.attributes); g.instanceCount = W.ties.far; g.boundingSphere = e.geometry.boundingSphere; c.geometry = g; }
    e.sent(); earth.add(e); return e;
  })();

  // ---------------------------------------------------------------- the sixty nodes the computer left, and its threads between them
  const N6 = I.sixty.length, TX = new Float32Array(4 * N6), uNode = { value: (() => { const t = new THREE.DataTexture(TX, N6, 1, THREE.RGBAFormat, THREE.FloatType); t.needsUpdate = true; return t; })() }, uGo = v4(0, 0, 0, 0);   // (uGo: how far the planet hides what is behind it, how far they have come, their light, the threads')
  const beads = FX.beads(set, N6, { rough: .35, glow: 1.6, minPx: .8, order: 57, uniforms: { uGo }, head: 'uniform vec4 uGo;\n#ifdef attribute\n' + SEEN + '#endif\n', move: `${EYE} { float d0 = distance(eL, P), v = mix(1.0, seen(eL, P), uGo.x); r = min(r * v, 0.0105 * d0 * mix(9.0, 1.0, min(4.0 * uGo.x, 1.0))); if (v < 0.03) on = 0.0; P += (eL - P) / d0 * 0.03 * (1.0 - uGo.x); }` });
  beads.traverse(m => { if (m.material) m.material.transparent = true; });   // (drawn after the planet's air and the veil, not before them)
  const flares = FX.glow(set, N6, { light: 1, fall: 9, order: 61, uniforms: { uGo }, head: SEEN, move: `${EYE} { vec3 E0 = eL - P; float d0 = length(E0); light *= mix(1.0, seen(eL, P), step(0.001, r)); r = min(r, 0.03 * d0); P += E0 / d0 * 0.02; }` });
  const sixty = I.sixty.map((c, i) => { const y = 1 - 2 * (i + .5) / N6, a = i * 2.39996, q = Math.sqrt(1 - y * y), s = [q * Math.cos(a), y, q * Math.sin(a)], e = dir(c[0], c[1]), th = Math.acos(clamp(s[0] * e[0] + s[1] * e[1] + s[2] * e[2], -1, 1)); return { s, e, th, big: c[2], late: .4 * ((i * .618) % 1), top: 1 + over(c[0], c[1]) }; });
  // the threads: the computer's own, read from its file, so that they are where it left them
  const wires = (() => {
    const M = MODELS.meta('mac'), seen = new Set(), L = M && M.wiring && M.wiring.goes ? M.wiring.links.map(l => [M.wiring.goes[l[0]], M.wiring.goes[l[1]], l[3]]).filter(([a, b]) => { const k = Math.min(a, b) * 100 + Math.max(a, b); return a === b || a >= N6 || b >= N6 || seen.has(k) ? false : (seen.add(k), true); }) : [], SEG = 20;   // (shorter pieces near the ends, where they bend most)
    const e = FX.links(set, Math.max(1, L.length * SEG), { minPx: .75, light: .82, order: 59, uniforms: { uNode, uGo }, pulse: [.34, 1, 90, 3], body: IN, head: 'uniform vec4 uGo;\n#ifdef attribute\nuniform highp sampler2D uNode;\n' + SEEN + `
vec3 wire(vec4 a, vec4 b, float j, float u, float far) { vec3 n0 = normalize(a.xyz), n1 = normalize(b.xyz); float len = distance(a.xyz, b.xyz), bow = min(len, 0.9) * (0.30 + 0.10 * j) + 0.015, v = 1.0 - u, k = 4.0 * u * v;
  vec3 B = v * v * v * a.xyz + 3.0 * v * v * u * (a.xyz + n0 * bow) + 3.0 * v * u * u * (b.xyz + n1 * bow) + u * u * u * b.xyz; float th = acos(clamp(dot(n0, n1), -1.0, 1.0)), s = max(sin(th), 1e-3);
  vec3 G = (n0 * sin(v * th) + n1 * sin(u * th)) / s * (mix(length(a.xyz), length(b.xyz), u) + (0.02 + 0.05 * th) * k); return mix(B, G, th > 3.0 ? 0.0 : far); }\n#endif\n`,
      move: `${EYE} vec4 a0 = texelFetch(uNode, ivec2(int(iA.x), 0), 0), b0 = texelFetch(uNode, ivec2(int(iB.x), 0), 0); float g = smoothstep(0.0, 0.7, min(a0.w, b0.w)); float ua = s2.x - 0.11 * sin(6.28319 * s2.x), ub = s2.y - 0.11 * sin(6.28319 * s2.y); A = wire(a0, b0, iB.y, ua, g); B = wire(a0, b0, iB.y, ub, g); Ta = wire(a0, b0, iB.y, ua + 0.01, g) - wire(a0, b0, iB.y, ua - 0.01, g); Tb = wire(a0, b0, iB.y, ub + 0.01, g) - wire(a0, b0, iB.y, ub - 0.01, g);
        w2 = vec2(mix(0.0021, 0.0007, uGo.y)); vec3 C = 0.5 * (A + B); light *= uGo.w * mix(1.0, seen(eL, C), uGo.x); { float d0 = distance(eL, C); w2 = min(w2, vec2(0.0011 * d0 * mix(9.0, 1.0, min(4.0 * uGo.x, 1.0)))); }` });
    L.forEach(([a, b], i) => { for (let k = 0; k < SEG; k++) { const j = 4 * (i * SEG + k), s = (i * .618034) % 1; e.at.iA[j] = a; e.at.iB[j] = b; e.at.iB[j + 1] = 2 * s - 1; e.at.iCol.set([255, Math.round(255 * Math.sqrt(.42)), Math.round(255 * Math.sqrt(.085)), 235], j); e.at.iAux.set([Math.round(255 * k / SEG), Math.round(255 * (k + 1) / SEG), Math.round(255 * s), 0], j); } }); e.sent(); earth.add(e); e.none = !L.length; return e;
  })();
  for (let i = 0; i < N6; i++) { beads.at.iCol.set([255, 214, 150, 255], 4 * i); flares.at.iCol.set([255, 206, 140, 0], 4 * i); } beads.sent(); earth.add(beads, flares);
  let was6 = -1; function nodes(g, out) {   // g: 0 on the computer's ball, 1 at their cities; out: 0 to 1 they sink into their cities' light
    if (g + 2 * out === was6) return; was6 = g + 2 * out; const P = beads.at.iPos, F = flares.at;
    for (let i = 0; i < N6; i++) {
      const q = sixty[i], x = smooth(clamp((g - q.late) / (1 - .4), 0, 1)), sn = Math.sin(q.th) || 1, a = Math.sin((1 - x) * q.th) / sn, b = Math.sin(x * q.th) / sn, r = lerp(J.ball, RE * q.top * 1.0015, x) + .07 * Math.min(1, q.th) * 4 * x * (1 - x);
      for (let k = 0; k < 3; k++) TX[4 * i + k] = P[4 * i + k] = F.iPos[4 * i + k] = (q.th < 1e-3 ? q.e[k] : a * q.s[k] + b * q.e[k]) * r; TX[4 * i + 3] = x;
      P[4 * i + 3] = lerp(.0224, .0024 + .0012 * q.big, 1 - Math.pow(1 - x, 1.6)) * (1 - smooth(clamp(1.4 * out - .4 * q.late, 0, 1))); const hit = smooth(clamp((x - .93) / .07, 0, 1)) * (1 - smooth(clamp(1.2 * out, 0, 1))); F.iPos[4 * i + 3] = .012 + .008 * q.big; F.iCol[4 * i + 3] = Math.round(190 * hit);
    }
    beads.geometry.attributes.iPos.needsUpdate = true; uNode.value.needsUpdate = true; flares.sent();
  }

  // ---------------------------------------------------------------- the two that leave
  const M = 128, two = FX.threads(set, ['#ffae52', '#ffd9a0'].map((col, k) => ({ pts: Array.from({ length: M + 1 }, (_, i) => [i / M, k, 0]), w: .01, col })), { minPx: 1, maxPx: 9, light: 1.2, order: 65, hot: .12, uniforms: { uRun: v4(0, 0, 0, 0) }, head: 'uniform vec4 uRun;', body: IN + '{ float x = abs(vX.y - 0.5) * 2.0 - uRun.x; c = c * (1.0 + 2.2 * uRun.y * exp2(-x * x * 500.0)); }' }), uRun = two.material.uniforms.uRun, Q2 = new Float32Array(6 * (M + 1)); set.group.add(two);
  // (where one passes in front of the other the one behind is broken off on either side, as a rope's picture is drawn: the front one drawn once more
  // before, wider and a little further back, as depth alone)
  { const m = two.material, q = new THREE.ShaderMaterial({ name: 'web-two-gap', defines: Object.assign({}, m.defines), uniforms: m.uniforms, vertexShader: m.vertexShader.replace('P += side * (wide * position.y);', 'P += side * (wide * position.y * 2.3); P -= E / d * 0.06;'), fragmentShader: 'void main() { gl_FragColor = vec4(0.0); }', transparent: true, depthWrite: true, colorWrite: false, toneMapped: false }); set.mats.push(q); const g = new THREE.Mesh(two.geometry, q); g.frustumCulled = false; g.renderOrder = 64; two.gap = g; two.add(g); }
  const lead = I.lead.map(l => ({ a: dir(l[0], l[1]), b: dir(l[2], l[3]) })); lead.forEach(l => { l.th = Math.acos(clamp(l.a[0] * l.b[0] + l.a[1] * l.b[1] + l.a[2] * l.b[2], -1, 1)); l.h = high(l.th) * 1.15; });
  const HX = Array.from({ length: 2 }, (_, s) => Array.from({ length: M + 1 }, (__, i) => J.helix(s, i / M))), p1 = [0, 0, 0], at0 = earth.position;
  // a point of one of them (u along it): on the globe an arc between its two cities; the arc swells towards you, its feet still on them; the feet let go,
  // and it winds up, from the middle, about an axis that lies a little into the depth and comes level
  const box = new Float32Array(3 * (M + 1)), ease = (at, m) => { for (let p = 0; p < 3; p++) { for (let i = 0; i <= M; i++) { const k = Math.min(m, i, M - i); for (let c = 0; c < 3; c++) { let v = 0; for (let j = i - k; j <= i + k; j++) v += Q2[at + 3 * j + c]; box[3 * i + c] = v / (2 * k + 1); } } for (let i = 0; i < 3 * (M + 1); i++) Q2[at + i] = box[i]; } };
  function strand(s, u, i, tw, spin, turn, o) {
    const l = lead[s], k = 4 * u * (1 - u), sn = Math.sin(l.th), x = Math.sin((1 - u) * l.th) / sn, y = Math.sin(u * l.th) / sn, up = smooth(clamp((tw - .02) / .42, 0, 1)), r = RE * (1.0008 + (l.h + .34 * up * (.75 + .25 * k)) * k * (.75 + .25 * k)) * earth.scale.x, X = (x * l.a[0] + y * l.b[0]) * r, Y = (x * l.a[1] + y * l.b[1]) * r, Z = (x * l.a[2] + y * l.b[2]) * r, c = Math.cos(spin), q = Math.sin(spin), ax = X * c + Z * q + at0.x, ay = Y + at0.y, az = -X * q + Z * c + at0.z;
    const e = smooth(clamp((tw - .20 - .12 * (1 - k)) / .50, 0, 1)), w = smooth(clamp((tw - .36 - .08 * (1 - k)) / .56, 0, 1)), a0 = J.helixTurns * Math.PI + (s ? 2.4 : 0), a = (u - .5) * J.helixTurns * 2 * Math.PI, b = a * w + a0 + turn, tilt = -.42 * (1 - smooth(clamp((tw - .55) / .45, 0, 1))), fat = 1 + .5 * (1 - w), hy = J.helixR * fat * Math.cos(b), hz0 = J.helixR * fat * Math.sin(b), hx0 = (2 * u - 1) * J.helixL * (.75 + .25 * w), f0 = a + a0 + turn, H = HX[s][i], ct = Math.cos(turn), st = Math.sin(turn), ry = H[1] * ct - H[2] * st, rz = H[1] * st + H[2] * ct;
    const hx = hx0 * Math.cos(tilt) + hz0 * Math.sin(tilt), hz = -hx0 * Math.sin(tilt) + hz0 * Math.cos(tilt), ex = hx + (H[0] - hx) * w * w, ey = hy + (ry - J.helixR * Math.cos(f0)) * w, ez = hz + (rz - J.helixR * Math.sin(f0)) * w;
    let px = lerp(ax, ex, e) - at0.x, py = lerp(ay, ey, e) - at0.y, pz = lerp(az, ez, e) + .32 * Math.sin(Math.PI * e) - at0.z;
    // never through the ground: near it they slide outwards round it, as on a ball a little larger than the globe
    const m = RE * (1.0 + .06 * smooth(clamp(e * 5, 0, 1))) * earth.scale.x, d = Math.hypot(px, py, pz) || 1, k2 = 1 + ((d + m + Math.sqrt((d - m) * (d - m) + .012)) / (2 * d) - 1) * smooth(clamp(e * 6, 0, 1)) * (1 - smooth(clamp((tw - .75) / .25, 0, 1)));
    o[0] = at0.x + px * k2; o[1] = at0.y + py * k2; o[2] = at0.z + pz * k2; return hz0 / J.helixR;
  }

  const spin = v => v * 2 * Math.PI, _o = [0, 0, 0], turned = (d, r = RE) => () => { const a = earth.rotation.y, k = earth.scale.x * r; _o[0] = k * (d[0] * Math.cos(a) + d[2] * Math.sin(a)) + earth.position.x; _o[1] = k * d[1] + earth.position.y; _o[2] = k * (-d[0] * Math.sin(a) + d[2] * Math.cos(a)) + earth.position.z; return [_o[0], _o[1], _o[2]]; };
  return Object.assign(set, {
    mood: { top: '#04050b', low: '#030407', pool: '#090d1a', size: 1.3, up: 0 },
    params: { web_net: 0, web_ties: 0, web_spin: 0, web_twist: 0 },
    update(S, t) {
      const n = S.web_net, tie = S.web_ties, tw = S.web_twist, away = Math.pow(clamp((tw - .30) / .70, 0, 1), 1.7), tied = prog(tie, 0, .3);
      earth.rotation.y = spin(S.web_spin); earth.position.set(0, -.9 * away, -7.5 * away * away); earth.visible = tw < .985; sharp = 1 - prog(tw, .05, .35);
      const up = prog(n, .012, .10) * (1 - prog(tw, .72, .985)), lit = prog(n, .07, .24), few = lerp(28000, 4600, prog(tie, 0, .22));
      uUp.value.set(up, prog(n, .07, .2) * (1 - .15 * tied), lit, few); lamps.geometry.instanceCount = Math.max(1, Math.min(NL, Math.ceil(few))); lamps.visible = uUp.value.y > .003 && up > .003;
      sky.sun[1] = I.face + 188 - 360 * S.web_spin; sky.up = up; sky.lamps = .75 * lit; sky.dim = .18 * prog(tie, .05, .8); planet.update(sky, t); veil.visible = up > 0 && n < .085;
     
      const g = clamp((n - .24) / .76, 0, 1), sink = prog(tie, .04, .5), gone = 1 - prog(tw, .15, .5); uWeb.value.set(g >= 1 ? 1.001 : g, .50 * (1 - .74 * sink) * gone, .5 * (1 - sink) * gone, sink); lines.visible = g > 0 && gone > .003; lines.geometry.instanceCount = sink < 1 ? NS : LN.nSea; cores.visible = rings.visible = lines.visible;
      if (lines.visible) { run(t, uWeb.value.x, (1 - sink) * gone); hits(t); } else sparks.visible = false;
      uTie.value.set(tie, 1 - .85 * prog(tw, .05, .5), 0, 0); ties.visible = tie > .002 && up > .003 && tw < .8; ties.geometry.instanceCount = Math.max(1, W.ties.upto(tie));
      const out = Math.max(prog(n, .205, .31), tied), fly = prog(n, .03, .20); nodes(clamp((n - .03) / .17, 0, 1), out); uGo.value.set(prog(n, .012, .085), fly, 1, (1 - .45 * fly) * (1 - out)); beads.visible = out < 1; flares.visible = out < 1 && n > .05; wires.visible = !wires.none && uGo.value.w > .003;
      two.visible = tie > .6 || tw > 0;
      if (two.visible) { const s0 = spin(S.web_spin), turn = .25 * (t - 78) * prog(tw, .3, 1), li = Math.max(prog(tie, .8, 1) * .45, prog(tw, 0, .15)), T = two.at, w = lerp(.0014, .0105, prog(tw, .08, .85)), deep = prog(tw, .4, .8); uRun.value.set(tw * 3.1 - .2, prog(tw, 0, .08) * (1 - prog(tw, .3, .45)), 0, 0); two.gap.visible = tw > .3;
        const soft = prog(tw, .10, .34) * (1 - prog(tw, .62, .92)), loose = prog(tw, .22, .40);
        for (let s = 0; s < 2; s++) { const at = 3 * s * (M + 1);
          for (let i = 0; i <= M; i++) { const z = strand(s, i / M, i, tw, s0, turn, p1) * deep, q = s * M + i, wz = w * (1 + .42 * z); Q2[at + 3 * i] = p1[0]; Q2[at + 3 * i + 1] = p1[1]; Q2[at + 3 * i + 2] = p1[2]; if (i < M) T.iA[4 * q + 3] = wz; if (i) T.iB[4 * (q - 1) + 3] = wz; if (i < M) T.iCol[4 * q + 3] = Math.round(255 * li * (1 - loose * (1 - smooth(Math.min(1, Math.min(i, M - i) / 11)))) * clamp(1 - .62 * deep * .5 * (1 - z), 0, 1)); }
          const m = Math.round(12 * soft); if (m) ease(at, m);
          for (let i = 0; i < M; i++) { const q = s * M + i, a = at + 3 * i, b = a + 3, z = at + 3 * Math.max(0, i - 1), y = at + 3 * Math.min(M, i + 2); for (let c = 0; c < 3; c++) { T.iA[4 * q + c] = Q2[a + c]; T.iB[4 * q + c] = Q2[b + c]; T.iTa[3 * q + c] = Q2[b + c] - Q2[z + c]; T.iTb[3 * q + c] = Q2[y + c] - Q2[a + c]; } }
        } two.sent(); }
    },
    anchors: { hub: turned(dir(43.3, 5.4)), europe: turned(dir(50, 6)), globe: [0, 0, 0], tuft: turned(dir(40.7, -74)), asia: turned(dir(1.3, 103.8)), twist: [0, 0, 0] },
    labels: [],
    cam: { default: [-12, 10, 4.1, 0, 0, 0], net: [-12.717,-1.183,0.491,-0.025,0.728,0.602], globe: [-20, 20, 3.25, 0, .07, 0], europe: [-3.117, -6.826, .239, .029, .678, .657], twist: [4, 7, 2.9, 0, 0, 0] },
    // what the page's lens is set to: the ground (or the threads over it) that faces you, not the globe's middle; for the two threads, themselves
    focus: (eye, at) => {
      if (!planet.group.visible || sharp <= 0) return;
      const g = earth.parent, e = g.worldToLocal(_fe.copy(eye)).sub(earth.position), d = g.worldToLocal(_fa.copy(at)).sub(earth.position).sub(e), l = d.length() || 1, b = e.dot(d) / l, h = b * b - e.lengthSq() + RE * RE * 1.02;
      if (h > 0) { const w = -b - Math.sqrt(h); if (w > 0 && w < l + RE) at.lerp(g.localToWorld(e.addScaledVector(d, w / l).add(earth.position)), sharp); }
    },
    // the page's camera stays above the ground
    keepOut: p => { const x = p[0] - earth.position.x, y = p[1] - earth.position.y, z = p[2] - earth.position.z, d = Math.hypot(x, y, z), m = RE * 1.06; return d >= m || !planet.group.visible ? p : [earth.position.x + x * m / d, earth.position.y + y * m / d, earth.position.z + z * m / d]; },
    controls: [{ key: 'view', label: T('ctl.view'), options: [['net', T('web.v.net')], ['globe', T('web.v.globe')], ['europe', T('web.v.europe')]] }, { key: 'show', label: T('ctl.show'), options: [['cables', T('web.s.cables')], ['ties', T('web.s.ties')], ['both', T('web.s.both')]] }],
    explore: c => ({ web_net: c.show === 'ties' ? 0.24 : 1, web_ties: c.show === 'cables' ? 0 : 1, web_twist: 0, web_spin: 0 }),
    api: () => ({ cities: N6, lamps: NL, systems: I.systems.length, landings: I.landings }),
  });
};
// what is put together from the file before the set is built, a slice at a time: the lamps, the lines and the ties
(() => {
  const RE = .945, D2 = Math.PI / 180, clamp = x => Math.min(1, Math.max(0, x)), smooth = x => x * x * (3 - 2 * x), face = () => MODELS.meta('web').face;
  // a place's direction from the middle (x east of the meridian that faces you, y north)
  const dir = (la, lo, o = [0, 0, 0]) => { const c = Math.cos(la * D2), a = (lo - face()) * D2; o[0] = c * Math.sin(a); o[1] = Math.sin(la * D2); o[2] = c * Math.cos(a); return o; }, U16 = (T, i, o) => dir(90 - T[i] / 65535 * 180, T[i + 1] / 65535 * 360 - 180, o);
  const high = th => .0016 + .15 * Math.pow(Math.sin(Math.min(th, 2.4) / 2), 1.35);   // (how high over the ground a tie's middle stands, by how far it goes: radii)
  let made = null, job = null;
  function* go() {
    const A = n => MODELS.arr('web', n), at = A('lampAt'), li = A('lamp'), NL = at.length / 2, o = [0, 0, 0];
    // ---- the lamps: sodium's gold to white
    const lamps = { pos: new Float32Array(4 * NL), col: new Uint8Array(4 * NL) }, gold = FX.lin('#ffa01e'), white = FX.lin('#f3f1ea');
    for (let i = 0; i < NL; i++) {
      U16(at, 2 * i, o); const l = (li[4 * i] / 255) ** 2, w = li[4 * i + 1] / 255, k = smooth(clamp((w - .12) * 1.35)); for (let e = 0; e < 3; e++) { lamps.pos[4 * i + e] = o[e] * RE; lamps.col[4 * i + e] = Math.round(255 * Math.sqrt(gold[e] + (white[e] - gold[e]) * k)); }
      lamps.pos[4 * i + 3] = (.00042 + .0011 * Math.pow(l, .7)) * 1.12 + Math.round(li[4 * i + 2] / 255 * 100); lamps.col[4 * i + 3] = Math.round(255 * Math.min(1, .15 + .62 * Math.pow(l, .8))); if (i % 4000 === 3999) yield;
    }
    yield;
    // ---- cables and lines over land, the sea's first: their pieces, when each is reached, which of their points stand on the drawn ground
    const P = A('lineAt'), F = A('lineFrom'), H = A('line'), nl = F.length - 1, NS = F[nl] - nl, f32 = k => new Float32Array(k * NS), lines = { iA: f32(4), iB: f32(4), iTa: f32(3), iTb: f32(3), iCol: new Uint8Array(4 * NS), iAux: new Uint8Array(4 * NS), t0: f32(1), t1: f32(1), sea: new Uint8Array(NS), seed: f32(1), nSea: 0, lift: [], ends: [] };
    const tone = ['#ffd9a6', '#ffe6c4', '#ffcf94', '#ffdfb4'].map(FX.lin), ground = FX.lin('#ff8a30'), order = Array.from({ length: nl }, (_, i) => i).sort((x, y) => H[4 * x] - H[4 * y] || x - y), pt = []; let done = 0, s = 0;
    for (const i of order) {
      const land = H[4 * i], R = RE * (land ? 1.0012 : 1.0010), n = F[i + 1] - F[i], col = land ? ground : tone[H[4 * i + 1] % 4], l = Math.round(255 * (land ? .34 : .52 + .40 * ((i * .7548) % 1)));
      for (let k = 0; k < n; k++) { const d = U16(P, 3 * (F[i] + k), pt[k] || (pt[k] = [0, 0, 0])); d[0] *= R; d[1] *= R; d[2] *= R; if (land || !k || k === n - 1) { const la = 90 - P[3 * (F[i] + k)] / 65535 * 180, lo = P[3 * (F[i] + k) + 1] / 65535 * 360 - 180; if (k) lines.lift.push(s + k - 1, 1, la, lo); if (k < n - 1) lines.lift.push(s + k, 0, la, lo); } }
      for (let k = 0; k < n - 1; k++, s++) {
        const a = pt[k], b = pt[k + 1], z = pt[k ? k - 1 : 0], y = pt[Math.min(n - 1, k + 2)], q = 3 * (F[i] + k) + 2, t0 = P[q] / 65535, t1 = P[q + 3] / 65535; for (let e = 0; e < 3; e++) { lines.iA[4 * s + e] = a[e]; lines.iB[4 * s + e] = b[e]; lines.iTa[3 * s + e] = b[e] - z[e]; lines.iTb[3 * s + e] = y[e] - a[e]; lines.iCol[4 * s + e] = Math.round(255 * Math.sqrt(col[e])); }
        lines.iA[4 * s + 3] = lines.t0[s] = t0; lines.iB[4 * s + 3] = lines.t1[s] = t1; lines.iCol[4 * s + 3] = l; lines.iAux[4 * s + 2] = H[4 * i + 3]; lines.iAux[4 * s + 3] = land ? 255 : 0; lines.sea[s] = land ? 0 : 1; lines.seed[s] = H[4 * i + 3] / 255;
      }
      if (!land) lines.nSea = s; if (++done % 90 === 0) yield;
    }
    yield;
    for (const h of MODELS.meta('web').hubs) { const d = dir(h.la, h.lo), o = []; for (let i = 0; i < lines.nSea; i++) { const k = lines.t0[i] < lines.t1[i] ? lines.iA : lines.iB, w = Math.min(lines.t0[i], lines.t1[i]), x = k[4 * i] / RE - d[0], y = k[4 * i + 1] / RE - d[1], z = k[4 * i + 2] / RE - d[2]; if (x * x + y * y + z * z < 1.5e-4 && w < h.t + .012) o.push(w * 6 + lines.seed[i]); } lines.ends.push(o); yield; }   // (6: FREQ)
    yield;
    // ---- the ties, the few bright ones first, then as they begin; each in as many straight pieces as it needs
    const town = A('town'), ab = A('tie'), how = A('tieHow'), n = ab.length / 2, seg = new Uint8Array(n), th = new Float32Array(n), a = [0, 0, 0], b = [0, 0, 0], near = FX.lin('#ffd2a4'), wide = FX.lin('#fff1e0'); let all = 0;
    for (let i = 0; i < n; i++) { U16(town, 2 * ab[2 * i], a); U16(town, 2 * ab[2 * i + 1], b); const t = th[i] = Math.max(.002, Math.acos(Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2]))); all += seg[i] = how[2 * i] === 255 ? Math.round(20 + 22 * Math.min(1.5, t)) : t < .055 ? 1 : t < .11 ? 2 : t < .18 ? 3 : t < .3 ? 4 : t < .5 ? 6 : t < 1 ? 8 : 12; }
    yield;
    const start = i => how[2 * i + 1] / 255 * .55 + .25 * Math.min(1, th[i]), list = Array.from(seg, (_, i) => i).sort((x, y) => (how[2 * y] === 255) - (how[2 * x] === 255) || start(x) - start(y));
    const T = { n: all, far: 0, at: [], town: Float32Array.from(town, (v, i) => (i & 1 ? v / 65535 * 360 - 180 : 90 - v / 65535 * 180)), ends: new Uint16Array(2 * all), iA: new Float32Array(4 * all), iB: new Float32Array(4 * all), iCol: new Uint8Array(4 * all), iAux: new Uint8Array(4 * all) }; let q = 0, m = 0;
    for (const i of list) {
      U16(town, 2 * ab[2 * i], a); U16(town, 2 * ab[2 * i + 1], b); const t = th[i], r = how[2 * i] / 255, ch = how[2 * i + 1] / 255, x = smooth(clamp((t - .15) / .35)), top = how[2 * i] === 255, k = top ? 1 : .7 * Math.pow(r, 4) * (1 - x) + .35 * x, near1 = .045 + .10 * r * r + .34 * Math.pow(r, 12), far1 = .016 + .035 * r * r, l = Math.round(255 * (top ? .16 + .16 * ((ch * 5.3) % 1) : near1 + (far1 - near1) * x)), s = seg[i], h = high(t) * (.4 + 1.0 * ((ch * 7.77) % 1)), c = near.map((v, e) => Math.round(255 * Math.sqrt(v + (wide[e] - v) * k)));
      for (let j = 0; j < s; j++, q++) { const z = 4 * q; for (let e = 0; e < 3; e++) { T.iA[z + e] = a[e]; T.iB[z + e] = b[e]; T.iCol[z + e] = c[e]; } T.ends[2 * q] = ab[2 * i]; T.ends[2 * q + 1] = ab[2 * i + 1]; T.iA[z + 3] = h; T.iB[z + 3] = t; T.iCol[z + 3] = l; T.iAux[z] = Math.round(255 * j / s); T.iAux[z + 1] = Math.round(255 * (j + 1) / s); T.iAux[z + 2] = how[2 * i + 1]; T.iAux[z + 3] = how[2 * i]; }
      if (how[2 * i] === 255) T.far = q; else if (m % 60 === 0) T.at.push([start(i), q]); if (++m % 700 === 0) yield;
    }
    return { lamps, lines, ties: T };
  }
  const step = ms => { const end = performance.now() + ms; job = job || MODELS.away('web/all', go)(); while (!made) { const r = job.next(); if (r.done) { made = r.value; job = null; } else if (performance.now() > end) return false; } return true; };
  Object.assign(SETS.web, { RE, D2, dir, high, make: () => { step(1e9); const T = made.ties; T.upto = x => { for (const [s, k] of T.at) if (s > x * 1.02 + .002) return k; return T.n; }; return made; }, prep: ms => { const a = MODELS.prep('web mac', ms), b = PLANET.prep(ms); return a && b && step(Math.max(4, ms || 8)); } });
})();
