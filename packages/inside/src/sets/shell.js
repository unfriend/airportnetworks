// The two figures: unglazed porcelain, closed, opened and as glass (models/shell*.py makes them; notes/shell.md). Params: SPEC.md, section 3; where each stands: ROOT (world.js).
SETS.shell = function (K) {
  const { THREE } = K, set = K.newSet('shell'), L = TRIP.level(set, SETS.shell.world), fig = {}, v4 = () => ({ value: new THREE.Vector4() });
  FX.of(set).gain(.92, .84, .6);
  const OPS = ['open', 'skull', 'head', 'arm'], NU = 192, NO = 17;
  // each point of the skin has its stage (aStage: when the trunk's, the skull's, the head's, the arm's opening takes it: 0 at the slit, 1 on the last line); uOpen: how far each stands open. vCut over nought: gone
  const HEAD = `uniform vec4 uTurn, uOpen;
#ifdef attribute
attribute vec4 aKind, aStage;
#endif
varying vec4 vCut;
`, CUTAT = 'vCut = uOpen - aStage * 2.0; ', CUT = 'fxCov *= fxEdge(-max(max(vCut.x, vCut.y), max(vCut.z, vCut.w)));';
  // how much of the key arrives at a figure turned: eight eighths of a turn were worked out, the two next to where it stands are mixed (aCol, aKind hold them; porcelain has one colour)
  const KEYED = `{ float a = uTurn.x * 8.0, i = floor(a), f = a - i; vec4 k0 = aCol, k1 = aKind / 255.0; int q = int(i); float s0 = q < 4 ? k0[q] : k1[q - 4]; int r = q == 7 ? 0 : q + 1; float s1 = r < 4 ? k0[r] : k1[r - 4]; vBake.y = mix(s0, s1, f); vCol = vec4(uCol, uRM.x); }
`;
  // the fine cuts: how the sculptor's normal differs from the form's (signed square roots), and how open to the sky it lies there. Light sinks into the clay and comes out warmer: more of it in the folds
  const BODY = `
{ vec4 t = texture2D(uSheet, vUv); vec3 e = t.rgb * 2.0 - 1.0; e *= abs(e); m.n = normalize(m.n + uTurnM * e * uTurn.y); float ao = t.a; m.open = min(1.0, ao * 1.04);
  float k = 1.0 - ao; m.col *= mix(vec3(1.0), vec3(0.93, 0.80, 0.70), k * 0.55); m.wrap = 0.22 + 0.5 * vBake.z; m.thin = vBake.z * uMore.y; }
${CUT}
`;
  // the inside of the skin, seen through an opening: the same form a little further in, wet and pale over the ribs
  const LINED = `vCut = uOpen - aStage * 2.0; p -= n * 0.007; vCol = vec4(uCol, 0.35); vBake.y = 0.0; n = -n; `, LINING = `m.open *= 0.5; ${CUT}`;
  // the wall round an opening: a band along its line (ring: C, where the skin ends, and E, to the wall's inner edge; a row for each stage). aW: metres along E, then shares of the fat and of the muscle, then how far it stands out; aS: how it tilts there
  const WALL = `
attribute vec4 aW; attribute vec3 aS; uniform highp sampler2D uRing; uniform vec4 uAt; uniform vec3 uMid; varying vec4 vS; varying vec3 vF, vT; varying float vL0;
vec4 rg(float i, float j, int q) { return texelFetch(uRing, ivec2(2 * int(mod(i, ${NU}.0)) + q, int(j)), 0); }
vec4 rat(float i, int q) { float a = uAt.x * ${NO - 1}.0, j = min(floor(a), ${NO - 2}.0); return mix(rg(i, j + uAt.y, q), rg(i, j + 1.0 + uAt.y, q), a - j); }
`, WALLED = `
{ vec4 c = rat(p.x, 0), e = rat(p.x, 1); vec3 tn = normalize(rat(p.x + 1.0, 0).xyz - rat(p.x - 1.0, 0).xyz), E = vec3(c.w, e.xy); float L = length(E); vec3 h = E / L, f = normalize(cross(tn, h)) * uAt.z, sk = -e.z * h + sqrt(max(0.0, 1.0 - e.z * e.z)) * f, tg = normalize(h - sk * dot(h, sk));
  float in0 = min(1.0, L / 0.012), rest = max(L - 0.0046 * in0, 0.0), fat = rest * e.w, mus = rest - fat, s = aW.x * in0 + aW.y * fat + aW.z * mus, big = min(1.0, L / 0.02);
  p = aW.x < 0.0 && aW.y + aW.z == 0.0 ? c.xyz + tg * aW.x + sk * aW.w : c.xyz + h * s + f * aW.w * big;
  n = aS.x < -1.5 ? sk : aS.x < -0.5 ? normalize(sk + f * 0.8) : normalize(f + h * aS.y); vF = p; vT = tn; vS = vec4(s / in0, s - 0.0046 * in0, fat, mus); vL0 = aS.z; vBake = vec4(aS.z, 1.0, 0.0, 0.0); p += uMid; vCol = vec4(uCol, 0.5); }
`;
  const CUTFACE = `
{ float s = vS.x, t = vS.y; vec3 at = vF + uMidF; float up = smoothstep(0.35, 0.65, abs(vT.y)); vec2 w1 = vec2(at.y, t + at.z * 0.3) * 31.0, w2 = vec2(at.x, t + at.z * 0.3) * 31.0; vec4 g = mix(texture2D(uMeat, w2), texture2D(uMeat, w1), up); float fat = vS.z, mus = vS.w, u = (t - fat) / max(mus, 1e-4), k;
  // fat: yellow lobes in thin pale walls, deeper in colour in their middles
  vec3 yl = mix(vec3(0.80, 0.53, 0.20), vec3(0.90, 0.64, 0.27), g.g); yl = mix(vec3(0.90, 0.74, 0.50), yl, smoothstep(0.04, 0.40, g.r)); yl = mix(yl, vec3(0.60, 0.20, 0.10), 0.35 * smoothstep(0.93, 0.99, g.g)); float hh = sqrt(g.r) * 0.0012;
  // muscle: bundles in dark red with pale films between them; at the belly three sheets, each with its white film
  vec3 rd = mix(vec3(0.33, 0.055, 0.040), vec3(0.47, 0.10, 0.070), g.a); rd = mix(vec3(0.62, 0.34, 0.27), rd, smoothstep(0.02, 0.30, g.b)); float sh = abs(fract(u * 3.0 + 0.5) - 0.5) / 3.0 * mus;
  vec4 rb = texture2D(uRibs, (at.xy - uBox.xy) / uBox.zw); float rd0 = (rb.r * 255.0 - 128.0) / 127.0 * 0.008, deep = rb.g * 0.04, chest = smoothstep(-0.0078, -0.0068, rd0); vec3 white = vec3(0.80, 0.70, 0.62);
  rd = mix(rd, white, (1.0 - smoothstep(0.0003, 0.0009, sh)) * (1.0 - chest) * step(0.05, u) * step(u, 0.98));
  vec3 c = mix(yl, rd, smoothstep(-0.0004, 0.0004, t - fat + 0.0012 * (g.b - 0.4))); float hm = sqrt(g.b) * 0.0006; hh = t < fat ? hh : hm; float ro = t < fat ? 0.34 : 0.42; vec3 low = vec3(0.0);
  c = mix(c, white * vec3(0.95, 0.75, 0.70), smoothstep(mus - 0.0014, mus - 0.0008, t - fat));
  // a rib, cut across: a hard pale rim, inside it the red-brown sponge; near the breastbone gristle, glassy and bluish white
  { float mid = vS.z + 0.55 * mus, half_ = min(0.42 * mus, 0.0045), dy = abs(t - mid), e = min(rd0, 0.0085), r2 = half_ * sqrt(clamp(1.0 - pow(1.0 - clamp(e / 0.0055, 0.0, 1.0), 2.0), 0.0, 1.0)), q = r2 - dy, fw = max(fwidth(q), 1e-5);
    float isB = clamp(q / fw + 0.5, 0.0, 1.0) * step(0.0001, rd0); vec3 sp = mix(vec3(0.40, 0.13, 0.085), vec3(0.74, 0.52, 0.38), smoothstep(0.35, 0.05, g.b)), bn = mix(vec3(0.86, 0.78, 0.64), sp, smoothstep(0.0008, 0.0014, q)); bn = mix(bn, vec3(0.74, 0.78, 0.76), rb.b);
    c = mix(c, bn, isB); hh = mix(hh, 0.0005 * smoothstep(0.0, 0.001, q), isB); ro = mix(ro, mix(0.5, 0.25, rb.b), isB); }
  vec3 skn = mix(vec3(0.82, 0.55, 0.44), vec3(0.90, 0.70, 0.60), smoothstep(0.0027, 0.0036, s)); k = 1.0 - smoothstep(0.0042, 0.0048, s + 0.0010 * (g.r - 0.5)); c = mix(c, skn, k); hh = mix(hh, 0.0, k); ro = mix(ro, 0.5, k);
  k = 1.0 - smoothstep(0.0025, 0.0027, s); c = mix(c, uCol0, k); ro = mix(ro, 0.62, k); hh *= 1.0 - k;
  { vec3 dx = dFdx(vP), dy = dFdy(vP), r1 = cross(dy, m.n), r2 = cross(m.n, dx); float dt = dot(dx, r1); vec3 gd = sign(dt) * (dFdx(hh) * uScale * r1 + dFdy(hh) * uScale * r2); m.n = normalize(abs(dt) * m.n - gd * 0.8); }
  m.col = c; m.rough = ro; m.metal = 0.0; m.wrap = 0.35; m.coat = 0.25 * (1.0 - k); m.thin = 0.25 * (1.0 - k); m.open = vBake.x; m.sun = vBake.y; }
`;
  // a wall's profile: [metres, share of the fat, share of the muscle, stands out, kind (-2 on the skin, -1 its rounded edge), open to the sky]
  const PROF = [[-.0022, 0, 0, -.0009, -2, 1], [-.0012, 0, 0, .0002, -2, 1], [-.0004, 0, 0, .0005, -2, 1], [.0002, 0, 0, .0002, -1, 1], [.0007, 0, 0, 0, 0, 1], [.0026, 0, 0, 0, 0, .95], [.0027, 0, 0, -.0005, 0, .8], [.0046, 0, 0, -.0004, 0, .85], [.0046, .04, 0, .0004, 0, .9], [.0046, .25, 0, .0018, 0, 1], [.0046, .55, 0, .0021, 0, 1], [.0046, .85, 0, .0014, 0, .9], [.0046, 1, 0, 0, 0, .7], [.0046, 1, .1, -.0004, 0, .7], [.0046, 1, .35, .0004, 0, .8], [.0046, 1, .7, .0005, 0, .75], [.0046, 1, .95, 0, 0, .6], [.0046, 1, 1, -.0012, 0, .5], [.0046, 1, .98, -.006, 0, .3], [.0046, 1, .8, -.022, 0, .1]];
  const band = (() => {
    const R = PROF.length, n = (NU + 1) * R, P = new Float32Array(3 * n), N = new Float32Array(3 * n), W = new Float32Array(4 * n), A = new Float32Array(3 * n), I = [], at = q => q[0] + q[1] * .014 + q[2] * .012;
    for (let i = 0; i <= NU; i++) for (let r = 0; r < R; r++) { const q = PROF[r], a = PROF[Math.max(0, r - 1)], b = PROF[Math.min(R - 1, r + 1)], k = i * R + r, d = Math.max(at(b) - at(a), 2e-4); P[3 * k] = i; N[3 * k + 2] = 1; W.set(q.slice(0, 4), 4 * k); A.set([q[4], r > R - 4 ? (r - R + 4) * 1.2 : Math.max(-1.6, Math.min(1.6, -(b[3] - a[3]) / d)), q[5]], 3 * k); if (i < NU && r < R - 1) I.push(k, k + 1, k + R, k + 1, k + R + 1, k + R); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); g.setAttribute('aW', new THREE.BufferAttribute(W, 4)); g.setAttribute('aS', new THREE.BufferAttribute(A, 3)); g.setIndex(I); return g;
  })();
  const X = MODELS.meta('shell');
  for (const w of ['w', 'm']) {
    const g = fig[w] = new THREE.Group(), share = { value: 1 }, turn = v4(), turnM = { value: new THREE.Matrix3() }, open = v4(), x = X[w], col = w === 'w' ? '#ece6dc' : '#e6e4df'; turn.value.y = 1;
    for (const i of [0, 1]) MODELS.geo('shell', w, i).setAttribute('aStage', new THREE.BufferAttribute(MODELS.arr('shell', w + '_stage' + i), 4, true));
    const near = MODELS.geo('shell', w), far = MODELS.geo('shell', w, 1), U = { uTurn: turn, uTurnM: turnM, uOpen: open };
    const skin = FX.solid(set, { geo: near, col, rough: .62, thin: .35, wrap: .25, uv: true, near: 1, soft: true, part: share, uniforms: Object.assign({ uSheet: { value: MODELS.tex('shell', w) } }, U), head: HEAD, fhead: 'uniform sampler2D uSheet; uniform mat3 uTurnM; ', move: KEYED + CUTAT, body: BODY });
    const lined = FX.solid(set, { geo: far, col: '#b5645a', rough: .35, coat: .3, wrap: .3, near: 1, soft: true, part: share, side: THREE.BackSide, uniforms: U, head: HEAD, move: LINED, body: LINING });
    const mesh = [near, far].map(q => { const a = new THREE.Mesh(q, skin); g.add(a); return a; }), inner = new THREE.Mesh(far, lined); inner.visible = false; g.add(inner);
    // the rings as numbers a corner can read
    const r16 = MODELS.arr('shell', w + '_ring'), f = new Float32Array(r16.length); for (let i = 0; i < f.length; i++) { const c = i % 8; f[i] = r16[i] / 32767 * (c < 3 ? .5 : c < 6 ? .1 : 1); }
    const ring = new THREE.DataTexture(f, NU * 2, NO * 4, THREE.RGBAFormat, THREE.FloatType); ring.needsUpdate = true;
    const walls = OPS.map((o, i) => {
      const at = v4(); at.value.set(0, i * NO, 1, 0); const mat = FX.solid(set, { rough: .5, coat: .25, thin: .2, wrap: .35, near: 1, part: share, uniforms: { uRing: { value: ring }, uAt: at, uMid: { value: new THREE.Vector3(...x.mid) }, uMidF: { value: new THREE.Vector3(...x.mid) }, uMeat: { value: MODELS.tex('shell', 'meat', { repeat: true }) }, uRibs: { value: MODELS.tex('shell', w + '_ribs') }, uBox: { value: new THREE.Vector4(...x.ribs) }, uCol0: { value: new THREE.Color(col).convertSRGBToLinear() }, uScale: { value: 1 } },
        head: 'varying vec4 vS; varying vec3 vF, vT; varying float vL0;\n#ifdef attribute\n' + WALL.replace(/varying [^;]*; /g, '').replace(/varying float vL0;/, '') + '#endif\n', fhead: 'uniform sampler2D uMeat, uRibs; uniform vec4 uBox; uniform vec3 uMidF, uCol0; uniform float uScale; ', move: WALLED, body: CUTFACE });
      const a = new THREE.Mesh(band, mat); a.frustumCulled = false; a.visible = false; a.userData.at = at; g.add(a); return a;
    });
    L.g.add(g); Object.assign(g.userData, { share, turn, turnM, mesh, open, walls, inner });
  }
  return Object.assign(set, {
    mood: { top: '#2a2d33', low: '#1c1e22', pool: '#5b6068', size: 1.4 }, params: Object.fromEntries(['w', 'm'].flatMap(w => ['open', 'glass', 'head', 'skull', 'arm'].map(k => [w + '_' + k, 0])).concat([['shell_a', 1]])),
    update(S) {
      if (!L.put(S)) return;
      for (const w of ['w', 'm']) {
        const g = fig[w], u = g.userData, r = ROOT[w], on = r.on; g.visible = on > 0; if (!g.visible) continue;
        figureAt(w, g); u.share.value = on; u.turn.value.x = (((r.turn / 360) % 1) + 1) % 1; g.updateMatrixWorld(); u.turnM.value.setFromMatrix4(g.matrix); u.mesh[1].visible = !(u.mesh[0].visible = true);
        let any = 0; OPS.forEach((o, i) => { const v = Math.max(0, Math.min(1, S[w + '_' + o] || 0)), W = u.walls[i], is = v > .004 && i === 0; u.open.value.setComponent(i, is ? v : -1); W.visible = is; W.userData.at.value.x = v; any = Math.max(any, is ? v : 0); }); u.inner.visible = any > 0;
      }
    },
    cam: SETS.shell.cams,
  });
};
SETS.shell.prep = ms => MODELS.prep('shell', ms);
SETS.shell.world = { unit: 1, at: [0, 0, 0], lw: [2.2, 1.6, -1.35, -1.6] };
// (the set alone, tools/engine/shot.mjs: from the front, three quarters, behind; faces and hands close by. Metres of the hall, as the view has them at lw .02)
SETS.shell.cams = (() => {
  const k = 1.0471, c = (az, el, d, x, y, z = 0) => [az, el, d / k, x / k, (y - .93) / k, z / k], o = { default: c(0, 3, 3.6, 0, .93) };
  for (const [n, x, top] of [['w', -.55, 1.55], ['m', .55, 1.70]]) Object.assign(o, { [n]: c(0, 3, 3.1, x, .92), [n + 'q']: c(35, 3, 3.1, x, .92), [n + 'r']: c(-40, 3, 3.1, x, .92), [n + 'b']: c(180, 3, 3.1, x, .92), [n + 'f']: c(0, 0, .75, x, top, .03), [n + 'fq']: c(-38, 2, .75, x, top, .03), [n + 'fs']: c(90, 2, .75, x, top, .0), [n + 'e']: c(-14, 0, .32, x, top + .03, .08), [n + 't']: c(0, 4, 1.5, x, top - .42), [n + 'h']: c(-60, 0, .7, x - .2, .84, .05), [n + 'k']: c(20, 10, 1, x, .18, .05) });
  return o;
})();
