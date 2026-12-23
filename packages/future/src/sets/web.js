// The night Earth with what people have strung across it: the internet's cables on the sea floor, then friendships, as threads of light.
// The planet itself (ground, sea, clouds, its cities' glow, air) is planet.js. What lies on it is made in src/models/web.mjs
// (data/web.bin; src/notes/web.md says what is real). All of it hangs in the group `earth`, but the last:
//   nodes, wires   the last chapter's sixty nodes and the threads between them: they fly to sixty cities, and light them
//   lamps    26,000 sharp points on the strongest lights of the map, over the planet's own softer glow: they stay points when you lean in
//   lines    the cables and the lines over land; sparks: the heads of the pulses that run in along the cables; cores: the towns where they come ashore
//   ties     friendships: a map of all 32,000 on the planet's ground, and some as threads over it, bent in their shader
//   two      the two threads that leave the globe, run out of the picture at both ends and wind up into the next chapter's helix (FUTURE_DATA.join)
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
  let sharp = 1, reach = 1.01; const _fe = new THREE.Vector3(), _fa = new THREE.Vector3();
  const uMap = v4(0, 0, 0, 0), planet = PLANET.make(K, set, { face: I.face, radius: RE, drift: -28, web: { uniforms: { tTies: v1(W.map), uMap }, head: SETS.web.GROUND } }), sky = { sun: [-15, 0], up: 0, night: .28, dim: 0, cloud: 1, lamps: 1 }, over = (la, lo) => Math.max(0, planet.height(la, lo)), clear = planet.under; earth.add(planet.group);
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
  // (a cable grows out of its hub with a soft front, not a bright tip)
  // a pulse runs in towards the hubs: RATE a second past any place, FREQ on the whole way; a bright head with a tail behind it
  const RATE = .2, FREQ = 6, LN = W.lines, NS = LN.t0.length;
  const lines = (() => {
    const e = FX.links(set, NS, { minPx: .85, maxPx: 2.6, light: 1, hot: .2, order: 59, depth: false, defines: { FX_BENT: 1 }, uniforms: { uWeb, ...clear.uniforms }, head: 'uniform vec4 uWeb;\n#ifdef attribute\n' + clear.head + '\n#endif\n',
      move: `${EYE} float t0 = iA.w, t1 = iB.w, ld = iAux.w; if (t1 < t0) { vec3 z = A; A = B; B = z; z = Ta; Ta = -Tb; Tb = -z; float q = t0; t0 = t1; t1 = q; }
        float e = clamp((uWeb.x - t0) / max(t1 - t0, 1e-5), 0.0, 1.0); if (e <= 0.0) light = 0.0; B = mix(A, B, e); s2 = vec2(t0, mix(t0, t1, e)); float tip = smoothstep(0.03, 0.0, uWeb.x - s2.y) * step(uWeb.x, 0.999); s2 = ld > 0.5 ? vec2(-9.0) : s2 * ${FREQ.toFixed(1)};
        vec3 n0 = normalize(A), E0 = eL - A; float d0 = length(E0), mu = dot(n0, E0) / d0; w2 = vec2(mix(0.00055, 0.00034, ld) * (1.0 + 0.9 * smoothstep(0.6, 3.0, d0)));
        light *= smoothstep(0.0, 0.16, mu) * mix(uWeb.y, uWeb.z, ld) * (1.0 + 0.5 * tip) * planetClear(n0); col = mix(col, vec3(0.62, 0.20, 0.055), uWeb.w * (1.0 - ld)); vec3 E1 = eL - B; A += E0 / d0 * 0.012; B += normalize(E1) * 0.012;`,
      body: IN + `if (vX.y > -1.0) { float x = fract(vX.y + uT * ${RATE.toFixed(2)} + vX.z), q = exp2(-x * 13.0) + smoothstep(0.985, 1.0, x); q *= 1.0 - uWeb.w; c = c * (1.0 + 3.6 * q) + vec3(1.0, 0.86, 0.62) * (dot(c, vec3(0.4)) * 2.4 * q); c *= smoothstep(0.0, 0.06, uWeb.x * 1.06 - vX.y / ${FREQ.toFixed(1)}); }` });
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
  // where the cables come ashore: each landing town a soft light that breathes, the hubs' larger, and brighter whenever a pulse comes in
  const HB = I.hubs, uHit = { value: new Float32Array(16) };
  const cores = (() => {
    const P = MODELS.arr('web', 'port'), L = HB.map(h => [h.la, h.lo, h.n, h.t]); for (let i = 0; i < P.length; i += 4) { const la = 90 - P[i] / 65535 * 180, lo = P[i + 1] / 65535 * 360 - 180; if (!HB.some(h => Math.hypot(h.la - la, (h.lo - lo) * Math.cos(la * D2)) < .8)) L.push([la, lo, P[i + 2], P[i + 3] / 65535]); }
    const e = FX.glow(set, L.length, { light: 1, fall: 5, order: 60, body: 'c = vC * (0.14 * exp2(-q * 9.0) + 0.20 * exp2(-q * 34.0) + 0.75 * exp2(-q * 170.0)) * e;', uniforms: { uWeb, uHit, ...clear.uniforms }, head: 'uniform vec4 uWeb;\n#ifdef attribute\nuniform float uHit[16];\n' + clear.head + '\n#endif\n',
      move: `${EYE} vec3 n0 = P / ${RE}, E0 = eL - P; float d0 = length(E0), mu = dot(n0, E0) / d0, own = float(gl_InstanceID), hub = step(own, ${(HB.length - .5).toFixed(1)}), beat = hub > 0.5 ? 1.1 * uHit[min(gl_InstanceID, 15)] : 0.0; beat += 0.18 * sin(uT * (0.9 + 0.5 * fract(own * 0.618)) + own * 2.4); light *= smoothstep(0.02, 0.3, mu) * uWeb.y * (1.0 - 0.8 * uWeb.w) * smoothstep(0.0, 0.05, uWeb.x - col.g) * (0.85 + beat) * planetClear(n0); col = vec3(1.0, 0.66, 0.31); r *= (1.0 + 0.10 * beat) * (1.0 + 0.5 * smoothstep(0.8, 3.0, d0)); P += E0 / d0 * 0.03;` });
    L.forEach((h, i) => { const d = dir(h[0], h[1]), R = RE * (1 + over(h[0], h[1])); e.at.iPos.set([d[0] * R, d[1] * R, d[2] * R, .0075 + .0030 * h[2]], 4 * i); e.at.iCol.set([0, Math.round(255 * Math.sqrt(h[3])), 0, Math.round(255 * Math.min(1, .30 + .10 * h[2]))], 4 * i); }); e.sent(); earth.add(e); return e;
  })();
  // (when pulses reach each hub: the last pieces of the cables that end there)
  const ends = LN.ends;
  const hits = t => { for (let i = 0; i < ends.length && i < 16; i++) { let s = 0; for (const p of ends[i]) { const x = p + t * RATE; s += Math.exp(-(x - Math.floor(x)) * 16); } uHit.value[i] = Math.min(1.3, s); } };

  // ---------------------------------------------------------------- friendships
  // All 32,000 of them lie drawn on the ground, as in Paul Butler's picture: a map made once, while loading (chart, below), which the planet's own ground shows as
  // light (`web` in planet.js). Over it stand some 2,000 of them as threads: 650 long ones that rise off the globe, and short ones that sharpen the map for a near eye
  const ties = (() => {
    const e = FX.links(set, W.ties.n, { minPx: .7, maxPx: 1.6, light: 1, hot: .05, order: 63, uniforms: { uTie }, head: '#ifdef attribute\nuniform vec4 uTie;\n' + SETS.web.ARC + '\n#endif\n',
      move: `${EYE} float th = iB.w, h = iA.w, st = iAux.w, ch = iAux.z, g0 = 0.20 + ch * 0.42 + 0.18 * min(th, 1.0), e = clamp((uTie.x * 1.02 - g0) / (0.10 + 0.14 * min(th, 1.0)), 0.0, 1.0); e = e * e * (3.0 - 2.0 * e); float u0 = s2.x, u1 = min(s2.y, e * 1.5); if (e * 1.5 <= u0) light = 0.0; float la = length(iA.xyz), lb = length(iB.xyz); vec3 a = iA.xyz / la, b = iB.xyz / lb; float bow = (iAux.w - 0.50196) * ${(.6 * RE).toFixed(4)};
        A = tie(a, b, th, h, bow, u0) * mix(la, lb, u0); B = tie(a, b, th, h, bow, u1) * mix(la, lb, u1); Ta = tie(a, b, th, h, bow, u0 + 0.01) - tie(a, b, th, h, bow, u0 - 0.01); Tb = tie(a, b, th, h, bow, u1 + 0.01) - tie(a, b, th, h, bow, u1 - 0.01); s2.y = u1;
        vec3 C = 0.5 * (A + B), E0 = eL - C; float d0 = length(E0), mu = dot(C, E0) / (d0 * length(C)), far = smoothstep(0.12, 0.35, th);
        light *= uTie.y * mix(0.04 + 0.96 * smoothstep(0.02, 0.42, mu), 0.15 + 0.85 * smoothstep(-0.05, 0.25, mu), far) * mix(smoothstep(2.6, 1.2, d0) * 0.75 + 0.25, 1.0, far);
        A += normalize(eL - A) * 0.006; B += normalize(eL - B) * 0.006; w2 = vec2(0.00016) * (1.0 + 2.0 * smoothstep(0.8, 3.0, d0));`.replace(/\n\s*/g, ' '),
      last: 'vX.z = e < 0.999 ? e + 2.0 : fract(ch * 91.7) < 0.22 ? ch : -1.0;\n#ifdef FX_CORE\nvC += 0.02;\n#endif\n',      // (however faint, it stands before the sky, and the page's lens must know it)
      body: IN + `{ float u = clamp(vX.y, 0.0, 1.0), g = smoothstep(-0.02, 0.10, u) * smoothstep(1.02, 0.90, u); c *= 0.45 + 0.55 * g; if (vX.z > 1.5) c *= smoothstep(0.0, 0.5, (vX.z - 2.0) * 1.5 - u); else if (vX.z >= 0.0) { float x = fract(u + 9.0 * vX.z - uT * 0.11); c *= 1.0 + 3.0 * exp2(-x * 30.0) * smoothstep(1.0, 0.985, x); } }` });
    for (const k of ['iA', 'iB', 'iCol', 'iAux']) e.at[k].set(W.ties[k]);
    // (each end stands on the drawn ground: how high is told by its direction's length)
    { const T = W.ties, h = new Float32Array(T.town.length / 2); for (let i = 0; i < h.length; i++) h[i] = 1 + over(T.town[2 * i], T.town[2 * i + 1]); for (let i = 0; i < T.n; i++) for (let c = 0; c < 3; c++) { e.at.iA[4 * i + c] *= h[T.ends[2 * i]]; e.at.iB[4 * i + c] *= h[T.ends[2 * i + 1]]; } }
    e.sent(); earth.add(e); e.geometry.addEventListener('dispose', () => W.drop()); return e;      // (the map goes with them)
  })();

  // ---------------------------------------------------------------- the sixty nodes the computer left, and its threads between them
  const N6 = I.sixty.length, TX = new Float32Array(4 * N6), uNode = { value: (() => { const t = new THREE.DataTexture(TX, N6, 1, THREE.RGBAFormat, THREE.FloatType); t.needsUpdate = true; return t; })() }, uGo = v4(0, 0, 0, 0);   // (uGo: how far the planet hides what is behind it, how far they have come, their light, the threads')
  const beads = FX.beads(set, N6, { adds: true, rough: .35, glow: 1.6, minPx: .8, order: 57, uniforms: { uGo }, head: 'uniform vec4 uGo;\n#ifdef attribute\n' + SEEN + '#endif\n', move: `${EYE} { float d0 = distance(eL, P), v = mix(1.0, seen(eL, P), uGo.x); r = min(r * v, 0.0105 * d0 * mix(9.0, 1.0, min(4.0 * uGo.x, 1.0))); if (v < 0.03) on = 0.0; P += (eL - P) / d0 * 0.03 * (1.0 - uGo.x); }` });
  beads.traverse(m => { if (m.material) Object.defineProperty(m.material, 'transparent', { configurable: true, enumerable: true, get: () => true, set() {} }); });   // (drawn after the planet's air and the veil, not before them; adds: they stand where the computer's nodes still are, and come in as light on those)
  const flares = FX.glow(set, N6, { light: 1, fall: 9, order: 61, uniforms: { uGo }, head: SEEN, move: `${EYE} { vec3 E0 = eL - P; float d0 = length(E0); light *= mix(1.0, seen(eL, P), step(0.001, r)); r = min(r, 0.03 * d0); P += E0 / d0 * 0.02; }` });
  const sixty = I.sixty.map((c, i) => { const y = 1 - 2 * (i + .5) / N6, a = i * 2.39996, q = Math.sqrt(1 - y * y), s = [q * Math.cos(a), y, q * Math.sin(a)], e = dir(c[0], c[1]), th = Math.acos(clamp(s[0] * e[0] + s[1] * e[1] + s[2] * e[2], -1, 1)); return { s, e, th, big: c[2], late: .4 * ((i * .618) % 1), top: 1 + over(c[0], c[1]) }; });
  // the threads: the computer's own, read from its file, so that they are where it left them
  const wires = (() => {
    const M = MODELS.meta('mac'), seen = new Set(), L = M && M.wiring && M.wiring.goes ? M.wiring.links.map(l => [M.wiring.goes[l[0]], M.wiring.goes[l[1]], l[3]]).filter(([a, b]) => { const k = Math.min(a, b) * 100 + Math.max(a, b); return a === b || a >= N6 || b >= N6 || seen.has(k) ? false : (seen.add(k), true); }) : [], SEG = 20;   // (shorter pieces near the ends, where they bend most)
    const e = FX.links(set, Math.max(1, L.length * SEG), { minPx: .75, light: .82, order: 59, uniforms: { uNode, uGo }, pulse: [.34, 1, 90, 3], body: IN, last: '#ifdef FX_CORE\nif (uGo.w > 0.25) vC += 0.8;\n#endif\n',      // (they take the picture over from the computer's own: the page's lens stays on them meanwhile)
      head: 'uniform vec4 uGo;\n#ifdef attribute\nuniform highp sampler2D uNode;\n' + SEEN + `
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
  // Threads of the same light as all the others, and they stay so: a fine bright core in a soft wide glow, which swells slowly; towards both ends they thin out and
  // their light runs down to nothing, far outside the picture (STRETCH: how much longer than the helix of the next chapter), so that neither ever ends in the air
  const M = 288, STRETCH = 2.4, two = FX.threads(set, ['#ffae52', '#ffd9a0'].map((col, k) => ({ pts: Array.from({ length: M + 1 }, (_, i) => [i / M, k, 0]), w: .01, col })), { minPx: 1.1, maxPx: 16, light: 1.25, order: 65, uniforms: { uRun: v4(0, 0, 0, 0) }, head: 'uniform vec4 uRun;',
    body: IN + '{ float x = abs(vX.y - 0.5) * 2.0 - uRun.x, q = vX.x * vX.x; float k = exp2(-q * 46.0); c = mix(c, mix(c, vec3(dot(c, vec3(0.45, 0.4, 0.15))) * vec3(1.06, 1.0, 0.88), 0.4 * k) * (0.03 + 0.13 * exp2(-q * 9.0) + 1.1 * k), uRun.z * (1.0 - uAR)); c *= mix(1.0, 1.25 * exp2(-q * 6.0), uAR * uRun.z); c *= 1.0 + 1.8 * uRun.y * exp2(-x * x * 160.0); }' }), uRun = two.material.uniforms.uRun, Q2 = new Float32Array(6 * (M + 1)); set.group.add(two);
  const lead = I.lead.map((l, i) => ({ a: dir(l[0], l[1]), b: dir(l[2], l[3]), bow: i ? .17 : -.05 })); lead.forEach(l => { l.th = Math.acos(clamp(l.a[0] * l.b[0] + l.a[1] * l.b[1] + l.a[2] * l.b[2], -1, 1)); l.h = high(l.th) * .75; l.n = [l.a[1] * l.b[2] - l.a[2] * l.b[1], l.a[2] * l.b[0] - l.a[0] * l.b[2], l.a[0] * l.b[1] - l.a[1] * l.b[0]].map(v => v / Math.sin(l.th));
    // (the ways in which it leaves its two cities, outwards)
    const way = (u, f) => { const p = u => { const k = 4 * u * (1 - u), x = Math.sin((1 - u) * l.th) / Math.sin(l.th), y = Math.sin(u * l.th) / Math.sin(l.th); return [0, 1, 2].map(e => x * l.a[e] + y * l.b[e] + l.bow * k * l.n[e]); }, A = p(u), B = p(u + f * .01), d = A.map((v, e) => B[e] - v), m = Math.hypot(...d); return d.map(v => v / m); }; l.ga = way(0, -1); l.gb = way(1, 1); });
  const HX = Array.from({ length: 2 }, (_, s) => Array.from({ length: M + 1 }, (__, i) => J.helix(s, .5 + (i / M - .5) * STRETCH))), p1 = [0, 0, 0], at0 = earth.position;
  // a point of one of them (u along it): on the globe an arc between its two cities; the arc swells towards you, its feet still on them; the feet let go,
  // and it winds up, from the middle, about an axis that lies a little into the depth and comes level
  const box = new Float64Array(M + 2), ease = (at, m) => { for (let p = 0; p < 3; p++) for (let c = 0; c < 3; c++) { for (let i = 0; i <= M; i++) box[i + 1] = box[i] + Q2[at + 3 * i + c]; for (let i = 0; i <= M; i++) { const k = Math.min(m, i, M - i); Q2[at + 3 * i + c] = (box[i + k + 1] - box[i - k]) / (2 * k + 1); } } };      // (a running mean, three times over: no kink where one shape gives way to the next)
  function strand(s, v, i, tw, spin, turn, o) {
    // (before they leave, the light of both runs on past their cities, off the globe and away to either side, out of the picture)
    const l = lead[s], far = 1 + 1.7 * smooth(clamp((tw - .01) / .24, 0, 1)), y1 = Math.abs(2 * v - 1) * far, ua = v < .5 ? .5 - Math.min(1, y1) / 2 : .5 + Math.min(1, y1) / 2, k = 1 - Math.min(1, y1 * y1), lean = l.bow * k, sn = Math.sin(l.th), x = Math.sin((1 - ua) * l.th) / sn, y = Math.sin(ua * l.th) / sn, up = smooth(clamp((tw - .06) / .40, 0, 1)), r = RE * (1.0008 + (l.h * k + .30 * up * (.45 + .55 * k)) * (.75 + .25 * k)) * earth.scale.x, c = Math.cos(spin), q = Math.sin(spin), u = v;
    let X = (x * l.a[0] + y * l.b[0] + lean * l.n[0]) * r, Y = (x * l.a[1] + y * l.b[1] + lean * l.n[1]) * r, Z = (x * l.a[2] + y * l.b[2] + lean * l.n[2]) * r;
    if (y1 > 1) { const g = v < .5 ? l.ga : l.gb, d = (y1 - 1) * 1.15, b = .5 * (1 - Math.exp(-d / .5)); X += g[0] * b + (v < .5 ? -c : c) * (d - b); Y += g[1] * b + (s ? -.22 : .10) * (d - b); Z += g[2] * b + (v < .5 ? -q : q) * (d - b); }
    const ax = X * c + Z * q + at0.x, ay = Y + at0.y, az = -X * q + Z * c + at0.z;
    const e = smooth(clamp((tw - .20 - .12 * (1 - k)) / .50, 0, 1)), w = smooth(clamp((tw - .36 - .08 * (1 - k)) / .56, 0, 1)), a0 = J.helixTurns * Math.PI + (s ? 2.4 : 0), a = (u - .5) * STRETCH * J.helixTurns * 2 * Math.PI, b = a * w + a0 + turn + Math.PI * (1 - w), tilt = -.42 * (1 - smooth(clamp((tw - .55) / .45, 0, 1))), fat = 1 + .5 * (1 - w), hy = J.helixR * fat * Math.cos(b), hz0 = J.helixR * fat * Math.sin(b), hx0 = (2 * u - 1) * STRETCH * J.helixL * (.88 + .12 * w), f0 = a + a0 + turn, H = HX[s][i], ct = Math.cos(turn), st = Math.sin(turn), ry = H[1] * ct - H[2] * st, rz = H[1] * st + H[2] * ct;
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
      earth.rotation.y = spin(S.web_spin); earth.position.set(0, -.9 * away, -7.5 * away * away); earth.visible = tw < .985; sharp = 1 - prog(tw, .30, .62); reach = 1.01 + .31 * prog(tw, .03, .36);
      const dark = prog(tw, .06, .40), up = prog(n, .012, .10) * (1 - prog(tw, .16, .66)), lit = prog(n, .07, .24), few = lerp(28000, 3000, prog(tie, 0, .22));
      uUp.value.set(up, prog(n, .07, .2) * (1 - .45 * tied) * (1 - dark), lit, few); lamps.geometry.instanceCount = Math.max(1, Math.min(NL, Math.ceil(few))); lamps.visible = uUp.value.y > .003 && up > .003;
      sky.sun[1] = I.face + 188 - 360 * S.web_spin; sky.up = up; sky.lamps = .75 * lit * (1 - .4 * tied) * (1 - dark); sky.dim = lerp(.18 * prog(tie, .05, .8), .7, prog(tw, .02, .30)); planet.update(sky, t); veil.visible = up > 0 && (n < .085 || tw > .30);
     
      const g = clamp((n - .24) / .76, 0, 1), sink = prog(tie, .04, .5), gone = 1 - prog(tw, .15, .5); uWeb.value.set(g >= 1 ? 1.001 : g, .50 * (1 - .84 * sink) * gone, .5 * (1 - sink) * gone, sink); lines.visible = g > 0 && gone > .003; lines.geometry.instanceCount = sink < 1 ? NS : LN.nSea; cores.visible = lines.visible;
      if (lines.visible) { run(t, uWeb.value.x, (1 - sink) * gone); hits(t); } else sparks.visible = false;
      { const g = 1 - prog(tw, .04, .34); uTie.value.set(tie, g, 0, 0); uMap.value.set(tie, .56 * g, .15 * g, 0); } ties.visible = tie > .002 && up > .003 && tw < .34; ties.geometry.instanceCount = Math.max(1, W.ties.upto(tie));
      const out = Math.max(prog(n, .205, .31), tied), fly = prog(n, .03, .20); nodes(clamp((n - .03) / .17, 0, 1), out); uGo.value.set(prog(n, .012, .085), fly, 1, (1 - .45 * fly) * (1 - out)); beads.visible = out < 1; flares.visible = out < 1 && n > .05; wires.visible = !wires.none && uGo.value.w > .003;
      two.visible = tie > .6 || tw > 0;
      if (two.visible) {
        const s0 = spin(S.web_spin), turn = .25 * (t - 78) * prog(tw, .3, 1), li = lerp(prog(tie, .8, 1) * .20, 1, prog(tw, 0, .22)), T = two.at, w = lerp(.0013, .0024, prog(tw, 0, .2)) + .0084 * prog(tw, .12, .74), deep = prog(tw, .4, .8), loose = prog(tw, .01, .12), soft = prog(tw, .10, .34) * (1 - prog(tw, .62, .92));
        uRun.value.set(tw * 3.1 - .2, prog(tw, 0, .08) * (1 - prog(tw, .3, .45)), prog(tw, .10, .40), 0);
        for (let s = 0; s < 2; s++) { const at = 3 * s * (M + 1);
          for (let i = 0; i <= M; i++) {
            const z = strand(s, i / M, i, tw, s0, turn, p1) * deep, q = s * M + i, end = 1 - smooth(clamp((Math.abs(i / M - .5) * 2 - lerp(.70, .48, tw)) / lerp(.30, .40, tw), 0, 1)), l1 = lerp(1, end, loose), wz = w * (1 + .30 * z) * (.4 + .6 * l1) * (1 + 1.15 * uRun.value.z); Q2[at + 3 * i] = p1[0]; Q2[at + 3 * i + 1] = p1[1]; Q2[at + 3 * i + 2] = p1[2];
            if (i < M) { T.iA[4 * q + 3] = wz; T.iCol[4 * q + 3] = Math.round(255 * li * l1 * clamp(1 - .22 * deep * (1 - z), 0, 1)); } if (i) T.iB[4 * (q - 1) + 3] = wz;
          }
          const m = Math.round(19 * soft); if (m) ease(at, m);
          for (let i = 0; i < M; i++) { const q = s * M + i, a = at + 3 * i, b = a + 3, z = at + 3 * Math.max(0, i - 1), y = at + 3 * Math.min(M, i + 2); for (let c = 0; c < 3; c++) { T.iA[4 * q + c] = Q2[a + c]; T.iB[4 * q + c] = Q2[b + c]; T.iTa[3 * q + c] = Q2[b + c] - Q2[z + c]; T.iTb[3 * q + c] = Q2[y + c] - Q2[a + c]; } }
        } two.sent(); }
    },
    anchors: { hub: turned(dir(43.3, 5.4)), europe: turned(dir(50, 6)), globe: [0, 0, 0], tuft: turned(dir(40.7, -74)), asia: turned(dir(1.3, 103.8)), twist: [0, 0, 0] },
    labels: [],
    cam: { default: [-12, 10, 4.1, 0, 0, 0], net: [-12.717,-1.183,0.491,-0.025,0.728,0.602], globe: [-20, 20, 3.25, 0, .07, 0], europe: [-3.117, -6.826, .239, .029, .678, .657], twist: [4, 7, 2.9, 0, 0, 0] },
    // what the page's lens is set to: the ground (or the threads over it: reach) that faces you, not the globe's middle; for the two threads, themselves
    focus: (eye, at) => {
      if (!planet.group.visible || sharp <= 0) return;
      const g = earth.parent, e = g.worldToLocal(_fe.copy(eye)).sub(earth.position), d = g.worldToLocal(_fa.copy(at)).sub(earth.position).sub(e), l = d.length() || 1, b = e.dot(d) / l, h = b * b - e.lengthSq() + RE * RE * reach * reach;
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
  // a friendship's way (GLSL): the great circle from a to b (unit directions, th apart), h radii high in the middle, w to one side of it (bows, below)
  const ARC = `vec3 tie(vec3 a, vec3 b, float th, float h, float w, float u) { float k = 4.0 * u * (1.0 - u); return (a * sin((1.0 - u) * th) + b * sin(u * th)) / sin(th) * (${RE} * (1.0008 + h * k * (0.75 + 0.25 * k))) + cross(a, b) / sin(th) * (w * k); }`;
  // ---- the friendships' map: every one of them drawn as a fine soft line on the six sides of a cube round the globe, light added to light (a half float), then
  // written down as the square root of a curve that never quite fills. Red: those near home; green: the long ones, a haze over the seas. Made once, while loading
  function* chart(made) {
    const r = typeof GL !== 'undefined' && GL.renderer, strips = made.strips; made.strips = null; made.map = null; made.drop = () => {}; if (!r) return;
    const F = PLANET.L.page && !PLANET.L.small ? 1536 : 1024, none = new THREE.Camera(), sc = new THREE.Scene(), uF = { value: 0 }, bin = [];
    const FACE = 'uniform int uF; vec3 onFace(vec3 d) { return uF == 0 ? vec3(-d.z, -d.y, d.x) : uF == 1 ? vec3(d.z, -d.y, -d.x) : uF == 2 ? vec3(d.x, d.z, d.y) : uF == 3 ? vec3(d.x, -d.z, -d.y) : uF == 4 ? vec3(d.x, -d.y, d.z) : vec3(-d.x, -d.y, -d.z); }\n';
    const lines = new THREE.ShaderMaterial({ uniforms: { uF }, depthTest: false, depthWrite: false, side: THREE.DoubleSide, toneMapped: false, transparent: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor,
      vertexShader: FACE + ARC + `
attribute vec4 iA, iB; attribute vec3 iL; varying vec3 vL;
void main() {
  vec3 a = iA.xyz, b = iB.xyz; float u = position.x, th = iB.w, bow = iL.z; vec3 d = normalize(tie(a, b, th, 0.0, bow, u)), T = tie(a, b, th, 0.0, bow, u + 0.01) - tie(a, b, th, 0.0, bow, u - 0.01), q = onFace(d); float m = max(max(abs(d.x), abs(d.y)), abs(d.z));
  d += normalize(cross(d, T)) * (position.y * ${(1.5 * 2 / F).toFixed(6)} * m * sqrt(m)); q = onFace(d); vL = vec3(iL.xy, position.y); gl_Position = vec4(q.xy, 0.0, q.z);
}`, fragmentShader: 'varying vec3 vL; void main() { float g = 1.0 - vL.z * vL.z; gl_FragColor = vec4(vL.xy * g * g, 0.0, 1.0); }' });
    for (const { segs, A, B, I } of strips) {
      const g = new THREE.InstancedBufferGeometry(), P = [], X = []; for (let k = 0; k <= segs; k++) { P.push(k / segs, -1, 0, k / segs, 1, 0); if (k < segs) X.push(2 * k, 2 * k + 1, 2 * k + 2, 2 * k + 1, 2 * k + 3, 2 * k + 2); }
      g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(X); g.setAttribute('iA', new THREE.InstancedBufferAttribute(A, 4)); g.setAttribute('iB', new THREE.InstancedBufferAttribute(B, 4)); g.setAttribute('iL', new THREE.InstancedBufferAttribute(I, 3)); g.instanceCount = I.length / 3;
      const m = new THREE.Mesh(g, lines); m.frustumCulled = false; sc.add(m); bin.push(g);
    }
    const sum = new THREE.WebGLRenderTarget(F, F, { type: THREE.HalfFloatType, format: THREE.RGBAFormat, depthBuffer: false, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }), rt = new THREE.WebGLCubeRenderTarget(F, { format: THREE.RGFormat, type: THREE.UnsignedByteType, depthBuffer: false, generateMipmaps: false, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, anisotropy: 4 });
    const write = new THREE.ShaderMaterial({ uniforms: { tS: { value: sum.texture } }, depthTest: false, depthWrite: false, blending: THREE.NoBlending, toneMapped: false, vertexShader: 'void main() { gl_Position = vec4(position.xy, 0.0, 1.0); }', fragmentShader: 'uniform sampler2D tS; void main() { vec2 s = texelFetch(tS, ivec2(gl_FragCoord.xy), 0).rg; gl_FragColor = vec4(sqrt(1.0 - exp(-s * vec2(0.34, 0.30))), 0.0, 1.0); }' }), q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), write), sq = new THREE.Scene(); q.frustumCulled = false; sq.add(q); rt.texture.name = 'web friendships'; made.map = rt.texture; made.drop = () => { rt.dispose(); made.map = null; again(); };
    // (its two programs: asked for, and waited for a call at a time)
    try {
    let hurry = yield; for (const [o, m] of [[sc.children[0], lines], [q, write]]) while (!hurry && !MODELS.ask(o, m)) hurry = yield;
    for (let i = 0; i < 6; i++) {
      const xr = r.xr.enabled, was = r.getRenderTarget(), wf = r.getActiveCubeFace(), wm = r.getActiveMipmapLevel(), cc = r.getClearColor(new THREE.Color()), ca = r.getClearAlpha(), ac = r.autoClear; uF.value = i; rt.texture.generateMipmaps = i === 5; r.xr.enabled = false; r.autoClear = true; r.setClearColor(0, 0);
      r.setRenderTarget(sum); r.clear(); r.render(sc, none); r.setRenderTarget(rt, i); r.render(sq, none); r.setClearColor(cc, ca); r.autoClear = ac; r.setRenderTarget(was, wf, wm); r.xr.enabled = xr; if (i < 5) yield;
    }
    } finally { for (const g of bin) g.dispose(); lines.dispose(); write.dispose(); q.geometry.dispose(); sum.dispose(); }
  }
  // the map as light on the planet's ground (planet.js, `web`). at: the place, there; low: how flat it is seen. uMap: how far the friendships have
  // come, the near ones' light, the long ones'. The thick of it comes first, and it spreads from there; a slow stir goes through it all the time
  const GROUND = `
uniform samplerCube tTies; uniform vec4 uMap;
vec3 webLight(highp vec3 at, float low) {
  if (uMap.x <= 0.0) return vec3(0.0);
  vec2 w = textureCube(tTies, at).rg, b = textureLod(tTies, at, 4.0).rg; w *= w; float thick = clamp(b.r * 1.5, 0.0, 1.0);
  w *= vec2(smoothstep(0.0, 0.40, uMap.x * 1.45 - (1.0 - thick)), smoothstep(0.0, 0.55, uMap.x * 1.55 - 0.45 - (1.0 - clamp(b.g * 1.6, 0.0, 1.0)) * 0.55));
  float x = w.r * uMap.y + b.r * b.r * 0.16 * uMap.y * smoothstep(0.1, 0.9, uMap.x) + w.g * uMap.z; highp vec3 fw = fwidth(at); x *= (0.93 + 0.14 * sin(uTime * 0.7 + dot(at, vec3(31.0, 23.0, 27.0)))) * smoothstep(0.0, 0.16, low) * (0.34 + 0.66 * smoothstep(0.0002, 0.0007, max(fw.x, max(fw.y, fw.z))));      // (from near by, where the map is coarser than the picture, it gives way to the threads)
  return mix(mix(vec3(1.0, 0.46, 0.16), vec3(1.0, 0.68, 0.35), smoothstep(0.03, 0.30, x)), vec3(1.0, 0.88, 0.70), smoothstep(0.28, 0.95, x)) * x;
}
`;
  let made = null, job = null, draw = null; const again = () => { made = null; };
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
        const a = pt[k], b = pt[k + 1], z = pt[k ? k - 1 : 0], y = pt[Math.min(n - 1, k + 2)], q = 3 * (F[i] + k) + 2, t0 = P[q] / 65535, t1 = P[q + 3] / 65535, h = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) || 1e-6, hz = Math.hypot(a[0] - z[0], a[1] - z[1], a[2] - z[2]) || 1e-6, hy = Math.hypot(y[0] - b[0], y[1] - b[1], y[2] - b[2]) || 1e-6, w0 = hz * hz / (hz * hz + h * h), w1 = hy * hy / (hy * hy + h * h);      // (the way it runs through a point: of the two pieces that meet there the shorter one's counts for more)
        for (let e = 0; e < 3; e++) { lines.iA[4 * s + e] = a[e]; lines.iB[4 * s + e] = b[e]; lines.iTa[3 * s + e] = k ? (b[e] - a[e]) * w0 + (a[e] - z[e]) * (1 - w0) : b[e] - a[e]; lines.iTb[3 * s + e] = k < n - 2 ? (b[e] - a[e]) * w1 + (y[e] - b[e]) * (1 - w1) : b[e] - a[e]; lines.iCol[4 * s + e] = Math.round(255 * Math.sqrt(col[e])); }
        lines.iA[4 * s + 3] = lines.t0[s] = t0; lines.iB[4 * s + 3] = lines.t1[s] = t1; lines.iCol[4 * s + 3] = l; lines.iAux[4 * s + 2] = H[4 * i + 3]; lines.iAux[4 * s + 3] = land ? 255 : 0; lines.sea[s] = land ? 0 : 1; lines.seed[s] = H[4 * i + 3] / 255;
      }
      if (!land) lines.nSea = s; if (++done % 90 === 0) yield;
    }
    yield;
    for (const h of MODELS.meta('web').hubs) { const d = dir(h.la, h.lo), o = []; for (let i = 0; i < lines.nSea; i++) { const k = lines.t0[i] < lines.t1[i] ? lines.iA : lines.iB, w = Math.min(lines.t0[i], lines.t1[i]), x = k[4 * i] / RE - d[0], y = k[4 * i + 1] / RE - d[1], z = k[4 * i + 2] / RE - d[2]; if (x * x + y * y + z * z < 1.5e-4 && w < h.t + .012) o.push(w * 6 + lines.seed[i]); } lines.ends.push(o); yield; }   // (6: FREQ)
    yield;
    // ---- the friendships: town by town, each with those of higher number it has friends in. Strength and chance are drawn from their numbers
    const town = A('town'), many = A('tieOf'), to = A('tie'), nt = many.length, n = to.length, pa = new Uint16Array(n), pb = new Uint16Array(n), th = new Float32Array(n), D = new Float32Array(3 * nt);
    for (let i = 0; i < nt; i++) { U16(town, 2 * i, o); D.set(o, 3 * i); }
    for (let i = 0, q = 0; i < nt; i++) { let j = i; for (let k = 0; k < many[i]; k++, q++) { j += to[q]; pa[q] = i; pb[q] = j; th[q] = Math.max(.002, Math.acos(Math.min(1, D[3 * i] * D[3 * j] + D[3 * i + 1] * D[3 * j + 1] + D[3 * i + 2] * D[3 * j + 2]))); } }
    yield;
    const hash = (q, k) => { let h = Math.imul(pa[q] + 1, 73856093) ^ Math.imul(pb[q] + 1, 19349663) ^ Math.imul(k + 1, 83492791); h = Math.imul(h ^ h >>> 15, 2246822519); h = Math.imul(h ^ h >>> 13, 3266489917); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
    // how far each leans to one side in its middle (radii). The long ones run together, as roads do: every town belongs to a country round some large one, and all that
    // go from one such country to another are drawn in to one common way between the two, which itself sweeps a little to one side; so they fan out at both ends
    const bow = new Float32Array(n), hub = new Uint16Array(nt), great = [], dot = (i, j) => D[3 * i] * D[3 * j] + D[3 * i + 1] * D[3 * j + 1] + D[3 * i + 2] * D[3 * j + 2], deg = new Float32Array(nt); for (let q = 0; q < n; q++) { deg[pa[q]]++; deg[pb[q]]++; }
    for (const i of Array.from(deg, (_, i) => i).sort((x, y) => deg[y] - deg[x] || x - y)) { let b = -1, best = -2; for (const h of great) { const c = dot(h, i); if (c > best) { best = c; b = h; } } if (best < .974 && great.length < 90) { great.push(i); b = i; } hub[i] = b; }
    yield;
    const mid = (i, j, u, o) => { for (let e = 0; e < 3; e++) o[e] = D[3 * i + e] + D[3 * j + e]; const l = Math.hypot(o[0], o[1], o[2]) || 1; for (let e = 0; e < 3; e++) o[e] /= l; return o; }, m1 = [0, 0, 0], cross = (i, j, o) => { for (let e = 0; e < 3; e++) { const f = (e + 1) % 3, g = (e + 2) % 3; o[e] = D[3 * i + f] * D[3 * j + g] - D[3 * i + g] * D[3 * j + f]; } return o; }, n1 = [0, 0, 0], n2 = [0, 0, 0];
    for (let q = 0; q < n; q++) {
      const i = pa[q], j = pb[q], t = th[q], own = hash(q, 6) - .5; bow[q] = own * .22 * Math.min(t, .35); if (t < .18) continue; const x = smooth(clamp((t - .18) / .2)), a = hub[i], b = hub[j], lo = Math.min(a, b), hi = Math.max(a, b); if (a === b) continue;
      cross(i, j, n1); const l = Math.sin(t) || 1; mid(lo, hi, .5, m1); cross(lo, hi, n2); const side = Math.sign(n1[0] * n2[0] + n1[1] * n2[1] + n1[2] * n2[2]) || 1, north = Math.sign(n2[1]) || 1, p = ((lo * 7919 + hi * 104729) % 1000) / 1000, in1 = (n1[0] * m1[0] + n1[1] * m1[1] + n1[2] * m1[2]) / l;
      bow[q] = (1 - x) * bow[q] + x * (.80 * in1 + side * north * (.09 + .17 * p) * Math.min(t, 1.1) + own * .05);
    }
    yield;
    // ---- what their map is drawn from (chart, above): each one's two ends, in the planet's own frame (longitude 0 to +x, north up), and its light, near home or long
    const turn = (face() + 90) * D2, ct = Math.cos(turn), st = Math.sin(turn), strips = [];
    for (const [segs, from, to] of [[3, 0, .16], [22, .16, 9]]) {
      const L = []; for (let q = 0; q < n; q++) if (th[q] >= from && th[q] < to) L.push(q); const A = new Float32Array(4 * L.length), B = new Float32Array(4 * L.length), I = new Float32Array(3 * L.length); strips.push({ segs, A, B, I });
      const put = (T, k, i, w) => { const x = D[3 * i], y = D[3 * i + 1], z = D[3 * i + 2]; T[4 * k] = ct * x + st * z; T[4 * k + 1] = y; T[4 * k + 2] = -st * x + ct * z; T[4 * k + 3] = w; };
      for (let k = 0; k < L.length; k++) { const q = L[k]; put(A, k, pa[q], hash(q, 1)); put(B, k, pb[q], th[q]); const w = hash(q, 5), x = smooth(clamp((th[q] - .16) / .22)), l = .30 + .70 * w * w * w; I[3 * k] = l * (1 - x) * (1 - .35 * smooth(clamp((th[q] - .03) / .14))); I[3 * k + 1] = l * x; I[3 * k + 2] = bow[q] * RE; if ((k & 2047) === 2047) yield; }
      yield;
    }
    // those that stand over the map as threads, in the order in which they begin; each in as many straight pieces as it needs
    const near = FX.lin('#ffc98f'), wide = FX.lin('#ffd9ae'), list = [], start = q => .20 + hash(q, 1) * .42 + .18 * Math.min(1, th[q]), pieces = t => (t < .08 ? 2 : t < .16 ? 3 : t < .3 ? 4 : Math.min(12, Math.round(3.5 + 5.5 * t))); let all = 0;
    for (let q = 0; q < n; q++) { const t = th[q], p = t < .035 ? 0 : t < .08 ? .04 : t < .3 ? .145 : .11; if (hash(q, 2) < p) { list.push([start(q), q]); all += pieces(t); } } list.sort((x, y) => x[0] - y[0] || x[1] - y[1]);
    yield;
    const T = { n: all, at: [], town: Float32Array.from(town, (v, i) => (i & 1 ? v / 65535 * 360 - 180 : 90 - v / 65535 * 180)), ends: new Uint16Array(2 * all), iA: new Float32Array(4 * all), iB: new Float32Array(4 * all), iCol: new Uint8Array(4 * all), iAux: new Uint8Array(4 * all) }; { let q = 0, m = 0;
    for (const [when, i] of list) {
      const a = pa[i], b = pb[i], t = th[i], ch = hash(i, 1), r = hash(i, 3), x = smooth(clamp((t - .12) / .30)), l = Math.round(255 * ((.10 + .20 * r * r * r) * (1 - x) + (.040 + .065 * r * r * r) * x)), s = pieces(t), h = high(t) * (.25 + .45 * hash(i, 4)), c = near.map((v, e) => Math.round(255 * Math.sqrt(v + (wide[e] - v) * x)));
      for (let j = 0; j < s; j++, q++) { const z = 4 * q; for (let e = 0; e < 3; e++) { T.iA[z + e] = D[3 * a + e]; T.iB[z + e] = D[3 * b + e]; T.iCol[z + e] = c[e]; } T.ends[2 * q] = a; T.ends[2 * q + 1] = b; T.iA[z + 3] = h; T.iB[z + 3] = t; T.iCol[z + 3] = l; T.iAux[z] = Math.round(255 * j / s); T.iAux[z + 1] = Math.round(255 * (j + 1) / s); T.iAux[z + 2] = Math.round(255 * ch); T.iAux[z + 3] = Math.round(255 * clamp(bow[i] / .6 + .5)); }
      if (m % 60 === 0) T.at.push([when, q]); if (++m % 700 === 0) yield;
    } }
    return { lamps, lines, ties: T, strips };
  }
  // (the numbers may come from a twin of this program, MODELS.away; the map is drawn here, where the card is, one thing a call. hurry: all of it now)
  const step = (ms, hurry) => {
    const end = performance.now() + ms; job = job || MODELS.away('web/all', go)(); while (!made) { const r = job.next(); if (r.done) { made = r.value; job = null; if (!MODELS.twin) draw = chart(made); } else if (performance.now() > end) return false; }
    while (draw) { if (draw.next(hurry).done) draw = null; else if (!hurry) return false; } return true;
  };
  Object.assign(SETS.web, { RE, D2, dir, high, ARC, GROUND, drop: () => { if (draw) draw.return(); draw = null; if (made && made.drop) made.drop(); }, make: () => { step(1e9, true); const T = made.ties; T.upto = x => { for (const [s, k] of T.at) if (s > x * 1.02 + .002) return k; return T.n; }; return made; }, prep: ms => { const a = MODELS.prep('web mac', ms), b = PLANET.prep(ms); return a && b && step(Math.max(4, ms || 8)); } });
})();
