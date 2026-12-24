// Where four strangers meet: the clot (src/notes/clot.md). A chain of sugars, a hormone, an X-ray dye and a sedative stand in a row; under them blood clots: fibrin grows from platelets, forks, joins and pulls
// taut (data/clot.bin: src/models/clot_net.py), and red cells tumble in, are caught and dented.
SETS.clot = K => {
  const set = K.newSet('clot'), f = FX.of(set), A = STAND(K, set), C = EXPO.colours, J = EXPO.join, st = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); }, mix = (a, b, x) => a + (b - a) * x, v4 = (...a) => ({ value: new THREE.Vector4(...a) }), glsl = c => `vec3(${FX.lin(c).map(v => v.toFixed(4)).join(', ')})`;
  const M = MODELS.meta('clot'), H = ['heparin5', 'ee', 'dye', 'clobazam'].map(k => MOL.hero(K, set, k)), J4 = [J.four.heparin, J.four.ee, J.four.dye, J.four.clobazam]; f.gain(1.10, .46, .55, 1); f.fog(2.30, 1.9);
  // ============================================================ the net and what it holds ==
  // uNet: grown, taut, a ripple's way through it, there at all; uFlow: the cells come, -, -, -
  const uNet = v4(0, 0, 0, 1), uFlow = v4(0, 0, 0, 0), SWAY = 'uniform vec4 uNet, uFlow;\nvec3 cSway(vec3 p) { float a = 0.0045 + 0.010 * (1.0 - uNet.y); return a * vec3(sin(uT * 0.7 + p.x * 2.1 + p.z * 1.3), 0.8 * sin(uT * 0.9 + p.x * 1.7 + 1.0), 0.7 * sin(uT * 0.6 + p.y * 2.3 + 2.0)); }\n';
  const n2 = M.cells.length + M.platelets.length, uC = { value: Float32Array.from([...M.cells.flatMap(c => [c[0], c[1], c[2], c[6]]), ...M.platelets.flatMap(c => [...c, -1])]) }, uX = { value: Float32Array.from([...M.cells.flatMap((c, i) => [c[3], c[4], c[5], (i * .618) % 1]), ...M.platelets.flatMap((c, i) => [0, 1, 0, (i * .618) % 1])]) };
  const cells = A.solid(MODELS.geo('clot', 'cells'), { rough: .50, coat: .16, thin: .55, wrap: .36, grain: { tile: 4, scale: 9, bump: .30, col: .16, rough: .18 }, body: '{ float e = 1.0 - max(dot(m.n, V), 0.0); m.emi += vec3(0.30, 0.020, 0.012) * (e * e * e * m.open * step(m.col.g * 3.0, m.col.r)); m.col *= mix(0.80, 1.0, m.open); }', uniforms: { uNet, uFlow, uC, uX }, head: '#ifdef attribute\nattribute vec4 aKind;\n' + SWAY + `uniform vec4 uC[${n2}], uX[${n2}]; float gOn, gDef;\nvec3 cTurn(vec3 v, vec3 k, float a) { float c = cos(a), s = sin(a); return v * c + cross(k, v) * s + k * (dot(k, v) * (1.0 - c)); }\n#endif`, move: `
  { int k = int(aKind.w + 0.5); vec4 c = uC[k], x = uX[k]; vec3 l = p - c.xyz; gOn = 1.0; gDef = 1.0;
    if (c.w < 0.0) { float g = smoothstep(0.0, 0.10, uNet.x - 0.05 * x.w); p = c.xyz + l * g + cSway(c.xyz); gOn = g; }
    else { float q = clamp((uFlow.x * 1.22 - c.w * 0.72) / 0.50, 0.0, 1.0), e = 1.0 - (1.0 - q) * (1.0 - q) * (1.0 - q); gDef = smoothstep(0.62, 1.0, q); gOn = smoothstep(0.0, 0.16, q);
      vec3 l0 = l + (aKind.xyz - 128.0) / 127.0 * 0.07; float z = dot(l0, x.xyz); vec3 rad = l0 - x.xyz * z; float r = length(rad) / ${(M.D / 2).toFixed(4)}, h = max(1.0 - r * r, 0.004), a = 0.81 + 7.83 * r * r - 4.39 * r * r * r * r, dh = (0.5 * sqrt(h) * (15.66 * r - 17.56 * r * r * r) - 0.5 * r / sqrt(h) * a) / 3.91;
      vec3 n0 = normalize(x.xyz * (z < 0.0 ? -1.0 : 1.0) - rad / max(length(rad), 1e-5) * dh); n = normalize(mix(n0, n, gDef)); l = mix(l0, l, gDef);
      vec3 ax = normalize(vec3(sin(x.w * 31.0), sin(x.w * 57.0) + 0.3, sin(x.w * 83.0))); float w = (1.0 - e) * (5.0 + 5.0 * x.w); l = cTurn(l, ax, w); n = cTurn(n, ax, w);
      p = c.xyz + l + (1.0 - e) * vec3(-1.45, 0.34 + 0.5 * (x.w - 0.5), -0.35 + 0.5 * sin(x.w * 40.0)) + (1.0 - e) * e * vec3(0.0, 0.25 * sin(x.w * 90.0), 0.2) + cSway(c.xyz); gOn *= smoothstep(1.28, 0.95, length(p)); }
  }`, last: 'vBake.x = mix(1.0, vBake.x, gDef); vBake.y = mix(1.0, vBake.y, gDef); vOn *= gOn * uNet.w; if (gOn < 0.004) gl_Position = vec4(0.0, 0.0, 2.0, 1.0);' }); cells.name = 'red cells and platelets'; cells.frustumCulled = false;
  // a fibre: a flat strip along its bow that always shows its broad side, lit as the round, twisted thing it stands for
  const NS = 9, net = (() => {
    const a = MODELS.arr('clot', 'net'), b = MODELS.arr('clot', 'net2'), n = a.length / 12, g = new THREE.InstancedBufferGeometry(), P = [], I = [], at = (k, s) => new THREE.InstancedBufferAttribute(Float32Array.from({ length: s * n }, k), s);
    for (let i = 0; i <= NS; i++) P.push(-1, i / NS, 0, 1, i / NS, 0); for (let i = 0; i < NS; i++) { const q = 2 * i; I.push(q, q + 1, q + 2, q + 2, q + 1, q + 3); }
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(P.map((e, i) => (i % 3 === 2 ? 1 : 0)), 3)); g.setIndex(I);
    for (let k = 0; k < 4; k++) g.setAttribute('iP' + k, at((_, i) => a[12 * Math.floor(i / 3) + 3 * k + i % 3] / 24000, 3));
    g.setAttribute('iR', at((_, i) => b[8 * (i >> 2) + i % 4] / 255 * (i % 4 < 2 ? .012 : 1), 4)); g.setAttribute('iL', at((_, i) => b[8 * (i >> 2) + 4 + i % 4] / 255, 4)); g.setAttribute('iE', at((_, i) => b[8 * (i >> 1) + 2 + i % 2] & 1, 2)); g.instanceCount = n; g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e4);
    const e = new THREE.Mesh(g, FX.solid(set, { geo: g, rough: .48, wrap: .25, coat: .15, side: THREE.DoubleSide, col: '#dcc09a', uniforms: { uNet, uFlow }, head: 'varying vec3 vSide, vFwd; varying vec4 vF;\n#ifdef attribute\nattribute vec3 iP0, iP1, iP2, iP3; attribute vec4 iR, iL; attribute vec2 iE;\n' + SWAY + `vec3 cBez(float u) { float v = 1.0 - u; return v * v * v * iP0 + 3.0 * u * v * v * iP1 + 3.0 * u * u * v * iP2 + u * u * u * iP3; }\nfloat gW;\nvec3 cWay(float u, float sd) { vec3 q = cBez(u); float loose = (1.0 - uNet.y) * 4.0 * u * (1.0 - u) * length(iP3 - iP0); return q + cSway(q) + loose * 0.11 * vec3(sin(sd * 91.0 + uT * 0.8), sin(sd * 57.0 + uT * 1.1), sin(sd * 23.0 + uT * 0.7)); }\n#endif`, move: `
  { float sd = fract(iP0.x * 7.31 + iP3.y * 5.17 + iP1.z * 3.3), g = uNet.x * 1.16, len = max(iR.w - iR.z, 0.02), f = clamp((g - iR.z) / len, 0.0, 1.0), u = position.y * f, l = length(iP3 - iP0);
    p = cWay(u, sd); n = normalize(cWay(u + 0.02, sd) - cWay(u - 0.02, sd)); float r = mix(iR.x, iR.y, u); gW = r * (0.40 + 0.60 * smoothstep(0.0, 0.30, g - mix(iR.z, iR.w, u))) * (1.0 + 0.6 * iE.x * exp(-u * l / (2.8 * iR.x)) + 0.6 * iE.y * exp(-(1.0 - u) * l / (2.8 * iR.y))) * mix(smoothstep(0.0, 0.5, u), 1.0, iE.x) * mix(smoothstep(0.0, 0.5, 1.0 - u), 1.0, iE.y);
    if (f < 1.0) gW *= smoothstep(0.0, 0.10, 1.0 - position.y); if (f <= 0.0) gW = 0.0; vF = vec4(position.x, u * l, mix(iL.x, iL.y, u), mix(iL.z, iL.w, u)); }`,
      last: '{ vec3 F = normalize(eye - vP); vSide = normalize(cross(vN, F)); vFwd = cross(vSide, vN); if (dot(vFwd, F) < 0.0) vFwd = -vFwd; float w = gW > 0.0 ? max(gW, 0.55 * fxWide(fxClip(vP))) : 0.0; vP += vSide * (position.x * w); vP += F * (0.3 * w); vOn *= uNet.w * min(1.0, gW / max(w, 1e-6) * 1.2); }',
      body: 'float s1 = clamp(vF.x, -1.0, 1.0), th = asin(s1), tw = 0.30 * sin(4.0 * th + vF.y * 95.0) + 0.16 * sin(7.0 * th + vF.y * 95.0 + 1.0); m.n = normalize(vSide * (s1 + 0.34 * tw) + vFwd * sqrt(max(1.0 - s1 * s1, 0.02))); m.open = vF.z * (0.80 + 0.20 * tw); m.sun = vF.w; m.col *= 0.94 + 0.12 * tw;' })); e.frustumCulled = false; e.name = 'fibrin'; set.group.add(e); return e;
  })();

  return Object.assign(set, {
    params: { clot_net: 0, clot_cells: 0, clot_brake: 0, clot_touch: 0, clot_new: 0, clot_out: 0 },
    mood: { top: '#12080a', low: '#070304', pool: '#3a1216', size: .80, up: .05 },
    update(S, t) {
      const g = S.clot_net, out = S.clot_out; uNet.value.set(g, st(.55, 1, g), 0, 1 - st(0, .5, out)); uFlow.value.set(S.clot_cells, 0, 0, 0);
      net.visible = cells.visible = g > .002 && out < .5;
      H.forEach((h, k) => { h.put(...J4[k].at, J4[k].r, 1 - out); h.tumble(t); });
    },
    anchors: { mesh: () => [0, -.3, 0], brake: () => [0, .3, .3] }, labels: [],
    cam: { default: [0, 12, 3, 0, 0, 0], join: J.four.view, mesh: [14, 9, 2.55, 0, -.13, 0], close: [24, 6, 1.35, -.1, -.28, .1], brake: [0, 6, 1.7, 0, .15, .3], new: [-10, 8, 2.4, 0, .1, 0], out: J.drop.view },
    controls: [],
  });
};
SETS.clot.prep = ms => MODELS.prep('heroes clot', ms);
