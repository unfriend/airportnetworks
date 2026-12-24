// Where the signal starts: a head and its brain, for the opening alone. A helpers file, not a set: the arm set makes it (BUST.make) and moves it (update).
// The head is a dark cast like the figure's stand, nobody's, its skull cap off; the brain in it, with its arteries, is as measured (BodyParts3D: models/bust.mjs, notes/arm.md). Everything is
// solid; the light alone is seen through what lies before it. It gathers at the hand's place in the left half of the brain, runs down through the stem, crosses to the right side
// there, and goes into the cord, where the arm's own light takes over (arm_run from 0).
const BUST = {
  make(set, C, at) {
    const M = MODELS.meta('bust'), f3 = a => `vec3(${a.map(x => x.toFixed(5)).join(', ')})`, NERVE = f3(FX.lin(C.nerve)), s01 = x => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x)), st = (a, b, x) => s01((x - a) / (b - a));
    // uMind: how far out of the dark, how far along its way the light is, how bright it is, how wide it still lies on the brain's surface; uSpark: where it is
    const U = { uMind: { value: new THREE.Vector4() }, uSpark: { value: new THREE.Vector3() }, uGain: { value: new THREE.Vector4(1, 1, 1, 1) } }, G = new THREE.Group(); G.position.set(...at); G.name = 'bust'; G.visible = false; set.group.add(G);
    const HEAD = '#ifdef attribute\nattribute vec4 aKind;\n#endif\nuniform vec4 uMind; uniform vec3 uSpark; varying vec2 vWhat; varying vec3 vAt;';
    const geo = MODELS.geo('bust', 'head'), head = new THREE.Mesh(geo, FX.solid(set, { geo, rough: 0.5, coat: 0.0, wrap: 0.12, grain: { tile: 1, scale: 7, bump: 0.16, col: 0.10, rough: 0.2 }, uniforms: U, head: HEAD, last: 'vOn *= uMind.x;', move: 'vWhat = aKind.xy / vec2(1.0, 255.0); vAt = p;', body: `
  { float d = distance(vAt, uSpark), e = 1.0 - max(dot(m.n, V), 0.0), lit = 0.0;
    if (vWhat.x < 0.5) { float b = smoothstep(0.35, 0.65, vWhat.y); m.col *= mix(vec3(0.074, 0.063, 0.055), vec3(0.62, 0.53, 0.40), b); m.metal = 0.50 * (1.0 - b); m.rough = mix(0.62, 0.6, b); m.n = normalize(mix(m.n, vN, 0.6)); lit = 0.16 * exp2(-d * d * 60.0) * (0.3 + e) + 0.10 * b * exp2(-d * d * 30.0); }
    else if (vWhat.x < 2.5) { float deep = smoothstep(0.10, 0.62, m.open); m.col *= mix(vec3(0.27, 0.060, 0.045), mix(vec3(0.49, 0.265, 0.205), vec3(0.56, 0.350, 0.275), vWhat.y), deep); m.rough = 0.40; m.coat = 0.55 * deep;
      float r = uMind.w, ring = exp2(-pow((d - r) / (0.03 + 0.25 * r), 2.0)); lit = ring * (0.06 + 1.5 * (1.0 - deep)) * (1.0 - smoothstep(0.20, 0.36, d)) + 1.2 * exp2(-d * d * 2600.0) + 0.45 * exp2(-d * d * 260.0) * (1.2 - deep); }
    else { m.col = vec3(0.36, 0.022, 0.020); m.rough = 0.30; m.coat = 0.6; }
    m.emi += ${NERVE} * (lit * uMind.z); }` })); head.name = 'bust'; head.renderOrder = 1; head.frustumCulled = false; G.add(head);
    // the light on its way, through everything
    const w = MODELS.geo('bust', 'way'), way = new THREE.Mesh(w, FX.solid(set, { geo: w, uv: true, uniforms: U, head: 'uniform vec4 uMind;', body: `{ float d = (vUv.y - uMind.y) * ${M.len.toFixed(4)}, pu = exp2(-d * d / (d > 0.0 ? 0.0004 : 0.009)) * uMind.z * step(0.001, uMind.y), f = max(dot(m.n, V), 0.0); vec3 c = ${NERVE} * (1.1 * pu * f * f * uMind.x * vOn), o = fxFin(c); gl_FragColor = vec4(o, uAR * max(o.r, max(o.g, o.b))); return; }` })); FX.add(way.material); way.material.depthTest = false; way.renderOrder = 58; way.frustumCulled = false; way.name = 'signal in the head'; G.add(way);
    const glow = FX.glow(set, 1, { light: 1, fall: 9, order: 59, depth: false }), c0 = FX.lin(C.nerve).map(x => Math.round(255 * Math.sqrt(Math.min(1, x)))); glow.at.iCol.set([...c0, 0], 0); glow.name = 'spark'; glow.material.depthTest = false; glow.visible = false; set.group.add(glow);
    const at_ = u => { const L = M.line, D = M.at; let i = 1; while (i < D.length - 1 && D[i] < u) i++; const k = Math.min(1, Math.max(0, (u - D[i - 1]) / (D[i] - D[i - 1]))), a = L[i - 1], b = L[i]; U.uSpark.value.set(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k); };
    // head: 0 to 1, there; mind: 0 to .3 the light gathers on the brain, to 1 it has run down into the cord
    return { group: G, knob: [at[0] + M.knob[0], at[1] + M.knob[1], at[2] + M.knob[2]],
    // the glow round the light, wherever it is: in the head, and down the arm's nerve
    spark(x, y, z, a) { glow.visible = a > 0.004; if (!glow.visible) return; const p = glow.at.iPos; p[0] = x; p[1] = y; p[2] = z; p[3] = 0.085; glow.at.iCol[3] = 150 * a; glow.sent(); },
    update(h, mind) {
      glow.visible = false;      G.visible = h > 0.004; if (!G.visible) return; const g = st(0, 0.34, mind), y = Math.max(0, (mind - 0.30) / 0.70), run = y * y * (1.6 - 0.6 * y); at_(run); way.visible = mind > 0.28 && mind < 1;
      U.uMind.value.set(s01(h), run, mind > 0 && mind < 1 ? st(0, 0.08, mind) * (1 - st(0.94, 1, mind)) : 0, 0.34 * (1 - g)); { const q = U.uSpark.value, z = U.uMind.value.z; if (z > 0) this.spark(at[0] + q.x, at[1] + q.y, at[2] + q.z, z * g * s01(h)); } const f = 0.86; U.uGain.value.set(f, f, f, 1);
    } };
  },
};
