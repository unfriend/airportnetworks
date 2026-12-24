// The tower of glass: eight discs of clear glass on three steel rods, and on each a small still life at its own scale, from the DNA to people,
// every one built from measured shapes (src/models/tower.mjs, src/notes/tower.md). It begins as one disc, where the settled net lies
// (join.discY, radius 1, tower_len 0), which draws in under the net's beads until they are proteins; the other floors slide out above and
// below it. The person in the middle of the top floor stands at join.top, join.topH high, where the scene body begins.
//   tower_len   the net's disc (0) becomes the tower (1)          tower_time  a scale of time winds round it, from a microsecond to a life
//   tower_net   threads between the things of four floors         tower_med   medicine reaches in as light: to see, to treat, to prevent
//   tower_lone  the others on the top floor go, one person stays     tower_rg    three groups light the glass of their floors, the fourth a rod that has them all       tower_syn   threads from floor to floor join the four
// SHELF puts the meshes together again from their streams (models/tower.mjs, `squeezed`), a slice at a time while the story loads.
const SHELF = (() => {
  const NAMES = ['mol', 'flesh', 'skin', 'tissue', 'people', 'metal', 'mirror']; let out = null, job = null;
  function* make() {
    const M = MODELS.meta('tower').packed, all = {};
    for (const name of NAMES) {
      const { points: n, tris, box, thickMax, bits } = M[name], arr = k => MODELS.arr('tower', name + k), lo = arr('I'), hi = arr('J'), S = ['P', 'N', 'C', 'B', 'K'].map(arr).concat(name === 'tissue' ? [arr('U')] : []), W = [3, 2, 4, 3, 4, 2], q = 3 * tris, idx = n > 65535 ? new Uint32Array(q) : new Uint16Array(q), V = S.map((s, i) => new Int16Array(W[i] * n)), known = [0, 0]; let next = 0, i0 = 0, i1 = 0, i2 = 0;
      for (let t = 0; t < q; t += 3) {
        const c0 = lo[t] | (hi[t] << 8), c1 = lo[t + 1] | (hi[t + 1] << 8), c2 = lo[t + 2] | (hi[t + 2] << 8); let h = next; const a = c0 ? h - c0 : h++, b = c1 ? h - c1 : h++, c = c2 ? h - c2 : h++; idx[t] = a; idx[t + 1] = b; idx[t + 2] = c;
        for (; next < h; next++) {
          let m = 0; const x = next === a ? b : next === b ? c : a, y = next === a ? c : next === b ? a : b; if (x < next) known[m++] = x; if (y < next) known[m++] = y; let far = -1; const [k0, k1] = known;
          if (m === 2 && t) { const e = i0 === k0 || i1 === k0 || i2 === k0, f = i0 === k1 || i1 === k1 || i2 === k1; if (e && f) far = i0 !== k0 && i0 !== k1 ? i0 : i1 !== k0 && i1 !== k1 ? i1 : i2; }
          for (let s = 0; s < S.length; s++) { const w = W[s], v = V[s], d = S[s], two = s === 0 || s === 5; for (let e = 0; e < w; e++) { const p = m === 0 ? (next ? v[w * (next - 1) + e] : 0) : m === 1 ? v[w * k0 + e] : far >= 0 && s === 0 ? v[w * k0 + e] + v[w * k1 + e] - v[w * far + e] : (v[w * k0 + e] + v[w * k1 + e]) >> 1; let z; if (two) { z = d[e * n + next] | (d[(e + w) * n + next] << 8); z = z & 1 ? -(z + 1) >> 1 : z >> 1; } else z = d[e * n + next] << 24 >> 24; v[w * next + e] = s === 1 ? (p + z) << 24 >> 24 : p + z; } }
        }
        i0 = a; i1 = b; i2 = c; if (t % 9000 === 0) yield;
      }
      const top = (1 << bits) - 1, g = new THREE.BufferGeometry(), put = (k, A, w, unit) => g.setAttribute(k, new THREE.BufferAttribute(A, w, unit)), P = new Uint16Array(3 * n), N = new Int16Array(2 * n), C = new Uint8Array(4 * n), B = new Uint8Array(4 * n), K = new Uint8Array(4 * n);
      for (let i = 0; i < n; i++) { for (let k = 0; k < 3; k++) { P[3 * i + k] = V[0][3 * i + k] * 65535 / top; B[4 * i + k] = V[3][3 * i + k] * 255 / 62; } for (let k = 0; k < 2; k++) N[2 * i + k] = V[1][2 * i + k] * 32767 / 126; for (let k = 0; k < 4; k++) { C[4 * i + k] = V[2][4 * i + k] * 255 / 126; K[4 * i + k] = V[4][4 * i + k]; } if (i % 12000 === 11999) yield; }
      put('position', P, 3, true); put('aN', N, 2, true); put('aCol', C, 4, true); put('aBake', B, 4, true); put('aKind', K, 4, false); if (S[5]) put('aUv', Uint16Array.from(V[5], v => v * 65535 / 4095), 2, true); g.setIndex(new THREE.BufferAttribute(idx, 1)); g.name = 'tower/' + name;
      // where each floor's triangles lie in it: [floor, the first, how many]
      const spans = []; for (let t = 0; t < tris; t++) { const f = K[4 * idx[3 * t]], l = spans[spans.length - 1]; if (l && l[0] === f) l[2]++; else spans.push([f, t, 1]); } g.userData = { box, thickMax, tris, spans }; g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 3); all[name] = g; yield;
    }
    all.mol = join(all.mol, all.people); delete all.people; out = all;
  }
  // the people go with the molecules: one draw for both
  const join = (a, b) => { const A = a.userData.box, B = b.userData.box, lo = [0, 1, 2].map(k => Math.min(A[0][k], B[0][k])), size = [0, 1, 2].map(k => Math.max(A[0][k] + A[1][k], B[0][k] + B[1][k]) - lo[k]), g = new THREE.BufferGeometry(), na = a.attributes.position.count, nb = b.attributes.position.count;
    for (const k of ['aN', 'aCol', 'aBake', 'aKind']) { const x = a.attributes[k], y = b.attributes[k], v = new x.array.constructor(x.array.length + y.array.length); v.set(x.array); v.set(y.array, x.array.length); g.setAttribute(k, new THREE.BufferAttribute(v, x.itemSize, x.normalized)); }
    const P = new Uint16Array(3 * (na + nb)); [[a, 0, A], [b, na, B]].forEach(([e, o, X]) => { const p = e.attributes.position.array; for (let i = 0; i < p.length; i++) { const k = i % 3; P[3 * o + i] = Math.round((X[0][k] + p[i] / 65535 * X[1][k] - lo[k]) / size[k] * 65535); } }); g.setAttribute('position', new THREE.BufferAttribute(P, 3, true));
    const I = new Uint16Array(a.index.count + b.index.count); I.set(a.index.array); for (let i = 0; i < b.index.count; i++) I[a.index.count + i] = b.index.array[i] + na; g.setIndex(new THREE.BufferAttribute(I, 1)); g.name = a.name;
    const n = a.userData.tris, U = a.userData; g.userData = { box: [lo, size], thickMax: U.thickMax, tris: n + b.userData.tris, spans: U.spans.concat(b.userData.spans.map(([f, s, c]) => [f, s + n, c])) }; g.boundingSphere = a.boundingSphere; return g; };
  const made = MODELS.away('tower/shelf', function* () { yield* make(); return out; }), prep = ms => { if (out) return true; job = job || made(); const end = performance.now() + Math.min(12, Math.max(4, ms || 8)); while (performance.now() < end) { const r = job.next(); if (r.done) { out = r.value; return true; } } return false; };
  return { prep, geo(k) { while (!out) prep(12); return out[k]; } };
})();
SETS.tower = function (K) {
  const { THREE, v3, prog, lerp, smooth } = K, set = K.newSet('tower'), J = FUTURE_DATA.join, M = MODELS.meta('tower'), FL = M.floor, NF = FL.n, HOME = 1, TOP = NF - 1, TAU = 2 * Math.PI, fy = k => FL.y0 + FL.dy * k, R = K.rng(8), lin = FX.lin, v1 = x => ({ value: x });
  const HANG = .056, GROUND = fy(0) - HANG - .045, f4 = x => (+x).toFixed(4);   // (how far under the lowest glass the plate's upper face is; what its feet stand on)
  FX.of(set).gain(.92, .95, 1.0, 1.0).fog(4.6, .10);
  const root = new THREE.Group(); set.group.add(root); const add = e => { e.frustumCulled = false; root.add(e); return e; };

  // ---- where everything is just now, read by every material: a floor's height, how far its things are set down, whether it is out, its
  // radius, the light the groups send through its glass and how far round that has come
  const F8 = () => v1(new Float32Array(NF)), V8 = () => v1(Array.from({ length: NF }, () => new THREE.Vector3())), pose = { uFY: F8(), uUp: F8(), uOut: F8(), uR: F8(), uTurn: F8(), uGl: V8(), uThin: v1(new Float32Array(NF).fill(1)), uTie: v1(new THREE.Vector4()), uFeet: v1(M.feet.map(p => new THREE.Vector2(p[0], p[1]))), uTouch: v1([0, 1, 2].map(() => new THREE.Vector4())), uHero: v1(new THREE.Vector2(0, 1)), uBeat: v1(0), uSink: v1(-9) };
  const VARY = 'varying vec4 vGl; varying vec4 vWho; varying vec3 vL0;\n', UV = `uniform float uFY[${NF}], uUp[${NF}], uOut[${NF}], uR[${NF}], uTurn[${NF}], uThin[${NF}], uBeat, uSink; uniform vec2 uHero; uniform vec2 uFeet[128]; uniform vec3 uGl[${NF}];\n`;
  const own = (m, attrs) => { m.vertexShader = m.vertexShader.replace('void main()', attrs + UV + 'void main()'); return m; }, mesh = (geo, m, order) => { const e = add(new THREE.Mesh(geo, m)); e.renderOrder = order || 0; return e; };
  // a thing grows from its own foot a little over the glass, and is set down
  const STAND_ON = `int fk = int(aKind.x + 0.5), ob = int(aKind.z + 0.5); vec2 ft = uFeet[fk * 16 + ob]; float up0 = clamp(uUp[fk] * 1.45 - 0.045 * float(ob), 0.0, 1.0), up1 = smoothstep(0.0, 0.62, up0), up2 = (1.0 - smoothstep(0.42, 1.0, up0)) ;
  if (fk == ${TOP}) { if (ob == 0) { up1 = uHero.x; up2 = 0.0; } else if (ob == 10) up1 *= uHero.y; }   // (the one in the middle: 10 clothed among the others, 0 as the scene body has him)
  vec3 p0 = p; vL0 = p; vWho = vec4(aKind.xyw, p.y); if (fk == 6 && ob == 0) p += n * uBeat * smoothstep(0.0, 0.05, p.y); p = vec3(ft.x + (p.x - ft.x) * up1, p.y * up1 + 0.055 * up2 * up1, ft.y + (p.z - ft.y) * up1); p.y = max(p.y + uFY[fk], uSink); vGl = vec4(uGl[fk], exp2(-vWho.w * 16.0)); if (up1 < 0.004 || uOut[fk] < 0.002) on = 0.0;`;
  const STEADY = 'vOn = mix(1.0, fxFog(d), uFogK.z);';                     // (nothing solid here fades: it grows, sinks or folds away)
  // light that comes up out of the glass, and the green touch of medicine: a sheet of light that reads the heart, a green that spreads through
  // the cell and over the antibody
  const MED = [{ floor: 6, touch: [.150, .070, -.150], n: [-.34, .90, .27] }, { floor: 4, touch: [.320, .070, .158] }, { floor: 1, touch: [-.012, .160, -.045] }], GREEN = 'vec3(0.10, 0.80, 0.42)', TOUCH = `uniform vec4 uTouch[3]; const vec3 uScanN = vec3(${v3.norm(MED[0].n).map(f4).join(', ')});
vec3 scan(vec3 P, vec3 col) { if (uTouch[0].w < 0.003) return vec3(0.0); float x = dot(P - uTouch[0].xyz, uScanN), w = max(fwidth(x), 0.0004), a = exp2(-x * x / (w * w * 2.2 + 0.0000012)), b = exp2(-abs(x) * 46.0); return ${GREEN} * uTouch[0].w * (a * 1.25 + b * (0.02 + 0.30 * dot(col, vec3(0.33)))); }
vec3 spread(int i, vec3 P, vec3 col, float r) { if (uTouch[i].w < 0.003) return vec3(0.0); float d = length(P - uTouch[i].xyz), k = exp2(-d * d / (r * r)), w = 0.5 + 0.5 * sin(d * 110.0 - uT * 3.0); return ${GREEN} * uTouch[i].w * k * (0.06 + 0.95 * dot(col, vec3(0.33)) * (0.65 + 0.35 * w)); }
`;
  const thing = (geo, o) => own(FX.solid(set, Object.assign({ geo, head: VARY, move: STAND_ON, last: STEADY, grainOf: '1.0) * 0.0 + (p0', uniforms: Object.assign({}, pose, o.with) }, o)), 'attribute vec4 aKind;\n');
  const CALM = 'vec3 fw = fwidth(m.n); float fk1 = clamp(dot(fw, fw) * 1.4, 0.0, 0.62); m.rough = max(m.rough, fk1); ';   // a rod two pixels wide: its mirror goes dull instead of flickering
  const UNDER = 'm.open = max(m.open, 0.30 * clamp(-m.n.y, 0.0, 1.0)); m.emi += (m.col * 0.85 + 0.02) * vGl.rgb * (vGl.a * (0.25 + 0.60 * clamp(0.35 - m.n.y, 0.0, 1.0)));';

  // ---- the things. Floors 0 to 2: molecules, waxy and matt; 3, 4 and 6: wet; 5: the block under its stain; 7, drawn with the molecules: plaster
  const gMol = SHELF.geo('mol'), gFlesh = SHELF.geo('flesh'), gTis = SHELF.geo('tissue'), gLow = SHELF.geo('mirror'), CE = M.cell, cy = Math.cos(CE.yaw), sy = Math.sin(CE.yaw), BK = M.bark, vec = a => `vec3(${a.map(x => x.toFixed(5)).join(', ')})`;
  const mol = mesh(gMol, thing(gMol, { wrap: .26, thin: .30, grain: { tile: 5, scale: 30, bump: .10, col: .08, rough: .10 }, fhead: TOUCH, body: `${UNDER} m.rough += vWho.x < 0.5 ? 0.0 : 0.06; if (vWho.x > 6.5) m.sun = mix(m.sun, 1.0, 0.15); if (vWho.x > 0.5 && vWho.x < 1.5) m.emi += spread(2, vP, m.col, 0.115);` }));
  // the cell's soft floor carries its picture (looked down on: the net of its reticulum, the shade under its threads); the brain the picture of its bark
  const flesh = mesh(gFlesh, thing(gFlesh, { wrap: .32, thin: .5, coat: .45, grain: { tile: 5, scale: 22, bump: .12, col: .07, rough: .08 }, with: { tCell: v1(MODELS.tex('tower', 'cell')), tBark: v1(MODELS.tex('tower', 'bark')) }, fhead: TOUCH + 'uniform sampler2D tCell, tBark;',
    body: `m.coat = 0.0; if (vWho.x < 3.5) { m.rough = max(m.rough, 0.66); vec4 g2 = texture(uGrain, vec3((abs(vN.y) > 0.6 ? vL0.xz : vL0.xy) * 7.0, 2.0)); if (vWho.y < 1.5) m.col *= 0.80 + 0.40 * g2.z; }
  if (vWho.x > 3.5 && vWho.x < 4.5 && vWho.y < 1.5) { vec2 c = vL0.xz - vec2(${f4(CE.x)}, ${f4(CE.z)}), uvc = vec2(c.x * ${f4(cy)} - c.y * ${f4(sy)}, c.x * ${f4(sy)} + c.y * ${f4(cy)}) / vec2(${f4(CE.wide[0])}, ${f4(CE.wide[1])}) + 0.5; vec3 t = texture2D(tCell, uvc).rgb;
    if (vWho.z > 1.5) { m.col = mix(vec3(0.150, 0.215, 0.250), vec3(0.68, 0.71, 0.66), t.r) * (1.0 - 0.45 * t.g); m.rough = 0.62; m.coat = 0.0; } else if (vWho.z > 0.5) { m.col *= 0.80 + 0.40 * texture(uGrain, vec3(vL0.xz * 13.0, 2.0)).z; m.coat = 0.04; } else { m.rough = max(m.rough, 0.70); m.coat = 0.0; } m.emi += spread(1, vP, m.col, 0.085); }
  else if (vWho.x > 5.5) { m.coat = vWho.y > 2.5 ? 0.0 : 0.10; if (vWho.y > 1.5 && vWho.y < 2.5) { vec3 b = vL0.x * ${vec(BK.m[0])} + vL0.y * ${vec(BK.m[1])} + vL0.z * ${vec(BK.m[2])} + ${vec(BK.o)}, dr = (b - vec3(0.0, 0.900, -0.022)) / vec3(0.082, 0.086, 0.104); dr /= abs(dr.x) + abs(dr.y) + abs(dr.z);
      vec2 o = dr.z >= 0.0 ? dr.xy : (1.0 - abs(dr.yx)) * vec2(dr.x >= 0.0 ? 1.0 : -1.0, dr.y >= 0.0 ? 1.0 : -1.0); vec3 gx = dFdx(dr), gy = dFdy(dr); vec3 k = textureLod(tBark, o * 0.499 + 0.5, 0.5 * log2(max(max(dot(gx, gx), dot(gy, gy)) * 65536.0, 1.0))).rgb * 2.0 - 1.0; float l = length(k), op = clamp((l - 0.22) / 0.78, 0.0, 1.0); vec3 nb = k / max(l, 0.05); m.n = normalize(m.n * 0.25 + normalize(vec3(dot(nb, ${vec(BK.m[0])}), dot(nb, ${vec(BK.m[1])}), dot(nb, ${vec(BK.m[2])}))));
      m.col *= mix(vec3(0.74, 0.60, 0.58), vec3(1.0), smoothstep(0.05, 0.85, op)); m.open *= 0.22 + 0.78 * op; m.sun *= 0.12 + 0.88 * smoothstep(0.0, 0.8, op); m.coat = 0.12 * op; m.rough = 0.60; m.emi += scan(vP, m.col); } }
  ${UNDER}` }));
  const tissue = mesh(gTis, thing(gTis, { uv: true, wrap: .28, thin: .3, coat: .30, with: { tStain: v1(MODELS.tex('tower', 'tissue')) }, fhead: 'uniform sampler2D tStain;', body: `if (vUv.x + vUv.y > 0.0004) { vec3 t = texture2D(tStain, vUv).rgb; m.col *= t * t * 2.0; m.rough = vWho.y > 1.5 ? 0.12 : 0.44; } if (vWho.y > 1.5) m.thin = 0.0; else m.coat = 0.22; ${UNDER}` }));
  // the cell's own skin: a clear shell over what is in it
  const gSkin = SHELF.geo('skin'), skin = mesh(gSkin, own(FX.glass(set, { geo: gSkin, col: '#c4dbe0', cover: .07, edge: .62, rough: .30, shine: .8, side: THREE.FrontSide, head: VARY, move: STAND_ON, last: '', uniforms: pose }), 'attribute vec4 aKind;\n'), 47);
  skin.material.fragmentShader = skin.material.fragmentShader.replace(/textureLod\(uEnv, R, ([^)]*)\)\.rgb \* \(fr \* uMore\.z\)/, 'min(vec3(0.28), textureLod(uEnv, R, $1).rgb) * (fr * uMore.z)');   // (a lamp in it stays a gleam, never a white patch)

  // ---- the glass. A disc's edge is solid to the eye: what comes in there is bent, runs through the glass to its far side and out again, greener
  // the longer its way. Two narrow bevels, above and below, catch the lamps where they face them. Its faces are nearly nothing: a weak
  // reflection, the shade and the touch of what stands there
  const TINTS = ['#6f9ccb', '#cf8a5a', '#7f93b8', '#c08858', '#8d86b8', '#d9a5ac', '#a8584a', '#b9a88f'].map(h => { const c = new THREE.Color(h); return `vec3(${c.r.toFixed(3)}, ${c.g.toFixed(3)}, ${c.b.toFixed(3)})`; }).join(', ');   // (the colour of what stands there)
  const TIE = FL.turn[0], TR = FL.rods;                                    // (the rod that carries the fourth group's light)
  const rim = (() => {
    const N = 96, t = FL.thick, b = FL.bevel, q = Math.SQRT1_2, B = [[b, 0, 0, -b, q, q, 1], [0, -b, 0, -t + b, 1, 0, 0], [0, -t + b, b, -t, q, -q, 2]], P = [], NN = [], A = [], I = [];
    for (let k = 0; k < NF; k++) for (const [d0, y0, d1, y1, nr, ny, row] of B) { const o = P.length / 3; for (let i = 0; i <= N; i++) { const a = i / N * TAU, c = Math.sin(a), s = Math.cos(a); P.push(c, y0, s, c, y1, s); NN.push(nr, ny, 0, nr, ny, 0); A.push(k, d0, a, row, k, d1, a, row); } for (let i = 0; i < N; i++) { const e = o + 2 * i; I.push(e, e + 1, e + 2, e + 1, e + 3, e + 2); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(NN, 3)); g.setAttribute('aRim', new THREE.Float32BufferAttribute(A, 4)); g.setIndex(I);
    const m = FX.solid(set, { geo: g, side: THREE.DoubleSide, rough: .05, head: 'varying vec4 vR; varying vec3 vGo, vTn; varying float vTop, vR0, vSt; flat varying float vRow;\n', uniforms: Object.assign({ tShade: v1(MODELS.tex('tower', 'shade')) }, pose), last: STEADY,
      move: `int fk = int(aRim.x + 0.5); float rr = max(uR[fk] - aRim.y * uThin[fk], 0.0); p = vec3(position.x * rr, max(uFY[fk] + position.y * uThin[fk], uSink), position.z * rr); n = vec3(position.x * normal.x, normal.y, position.z * normal.x); vR = vec4(aRim.z, -position.y * ${(1 / t).toFixed(3)}, uR[fk], uTurn[fk]); vGo = uGl[fk]; vTop = uFY[fk]; vR0 = aRim.x; vRow = aRim.w; vSt = uUp[fk]; vTn = vec3[8](${TINTS})[fk]; if (uOut[fk] < 0.002) on = 0.0;`,
      fhead: `uniform vec4 uTie; uniform sampler2D tShade; float gSee = 0.5, gVeil = 0.0;`,
      body: `vec3 D = -V, thru; m.col = vec3(0.0); m.rough = 0.05; float turn = 0.5 + 0.22 * sin(vR.x + 2.1 * vR0) + 0.17 * sin(2.0 * vR.x - 1.3 * vR0 + 0.7) + 0.11 * sin(3.0 * vR.x + 4.7 * vR0);   // (no two parts of an edge alike)
  vec3 at = vP - vec3(0.0, vTop, 0.0);
  if (gl_FrontFacing && vRow < 0.5) { vec3 d = refract(D, m.n, 0.6667); float s = clamp(-2.0 * dot(at.xz, d.xz) / max(dot(d.xz, d.xz), 0.05), 0.0, 2.0 * vR.z); vec2 far = at.xz + d.xz * s; vec3 o = refract(d, -vec3(far.x, 0.0, far.y) / vR.z, 1.5); if (dot(o, o) < 0.01) o = reflect(d, -vec3(far.x, 0.0, far.y) / vR.z);
    float len = min(s, 1.0), dark = 0.0, y = clamp(vR.y, 0.0, 1.0); vec2 tl = vec2(mod(vR0 + 0.01, 4.0), floor(vR0 * 0.25 + 0.01));   // (what stands on the glass is seen in its edge: the foot of each thing, drawn out)
    for (int j = 0; j < 4; j++) { vec2 q = (at.xz + d.xz * s * (0.18 + 0.21 * float(j))) / vR.z; float k = textureLod(tShade, (q * 0.5 + 0.5) * vec2(0.25, 0.5) * 0.992 + 0.001 + tl * vec2(0.25, 0.5), 2.0).r; dark = max(dark, k * (1.0 - 0.15 * float(j))); }
    vec3 clear = (min(textureLod(uEnv, vec3(o.x, abs(o.y) * 0.6, o.z), 2.2).rgb, vec3(0.75)) * 0.34 + vBk * 0.8 + vec3(0.012, 0.015, 0.0148)) * (0.55 + 0.9 * turn) * mix(1.18, 0.72, y);
    thru = mix(clear, clear * 0.45 + vTn * 0.09, 0.8 * dark * vSt) * exp(-len * vec3(1.35, 0.42, 0.55)) + vec3(0.0012, 0.0062, 0.0056) * (0.3 + len);
    float e = 1.0 - clamp(dot(m.n, V), 0.0, 1.0); thru += min(textureLod(uEnv, reflect(D, m.n), 1.6).rgb, vec3(1.2)) * (0.03 + 0.5 * e * e * e * e); }
  else if (gl_FrontFacing) { vec3 r = reflect(D, m.n); float e = 1.0 - clamp(dot(m.n, V), 0.0, 1.0); vec3 l = min(textureLod(uEnv, r, 1.0).rgb, vec3(2.4)); thru = vBk * 0.7 + vec3(0.010, 0.020, 0.019) + l * ((vRow < 1.5 ? 0.17 : 0.11) + 0.5 * e * e * e) * (0.75 + 0.5 * turn); }
  else thru = (min(textureLod(uEnv, D, 2.5).rgb, vec3(0.5)) * 0.30 + vBk) * vec3(0.66, 0.88, 0.84) + vec3(0.003, 0.011, 0.010) + (vRow > 0.5 ? vec3(0.030, 0.040, 0.038) : vec3(0.0));
  float lit = 0.0, tip = 0.0; { float a = abs(mod(vR.x - 0.6 + 3.14159, 6.28318) - 3.14159) * 0.31831, x = vR.w * 1.08 - a; lit = smoothstep(0.0, 0.05, x); tip = exp2(-x * x * 900.0) * step(0.001, vR.w) * step(vR.w, 0.995); }
  float hot = turn * turn * turn * 5.0, side = gl_FrontFacing ? 1.0 : 0.5, ta = abs(mod(vR.x - ${f4(TIE)} + 3.14159, 6.28318) - 3.14159); vec3 band = vGo * lit * (vRow > 0.5 ? 0.22 + hot : 0.035 + 0.10 * hot * clamp(vR.y, 0.0, 1.0)) + vGo * ((vRow > 0.5 ? 1.2 : 0.3) * tip) + uTie.rgb * (step(vTop, uTie.w) * exp2(-ta * 11.0) * (vRow > 0.5 ? 1.5 : 0.45));   // (the groups' light runs in the glass: it shows on the two bevels, most where they turn to it, and hardly in the edge between)
  m.emi = thru * (1.0 - 0.6 * min(dot(band, vec3(0.6)), 1.0)) + band * side;
  if (vR0 > 6.5) { float gone = smoothstep(0.60, 1.0, vR.z); if (uAR > 0.5 && gone > 0.6) discard; m.emi = mix(m.emi, vBk, gone); m.open *= 1.0 - gone; m.sun *= 1.0 - gone; m.rough = mix(m.rough, 1.0, gone); } gSee = clamp((vRow > 0.5 ? 0.52 : 0.16) + 0.9 * max(band.r, max(band.g, band.b)), 0.0, 0.92); gVeil = clamp(0.05 + 1.1 * max(band.r, max(band.g, band.b)), 0.0, 0.92);   // (the last glass, grown wide and thin: its edge goes into the dark before it is thinner than a pixel)` });
    m.fragmentShader = m.fragmentShader.replace('vec4(fxFin(c) * vOn, vOn)', 'vec4(fxFin(c) * vOn * (0.30 + 0.70 * gSee), vOn * max(gVeil, 0.36))').replace('vec4(fxFin(mix(vBk, c, vOn)), 1.0)', 'vec4(fxFin(mix(vBk, c, vOn)), 1.0) * clamp(0.30 + gSee * 0.85, 0.0, 1.0)');   // (over a real room the edge lets the room through)
    m.transparent = true; m.blending = THREE.CustomBlending; m.blendSrc = THREE.OneMinusDstColorFactor; m.blendDst = THREE.OneMinusSrcAlphaFactor; m.blendSrcAlpha = THREE.OneFactor; m.blendDstAlpha = THREE.OneMinusSrcAlphaFactor;   // (screened: light added to what is behind, never a veil over it; only the groups' own light covers)
    m.depthWrite = true; return mesh(g, own(m, 'attribute vec4 aRim;\n'), 44);
  })();
  const lone0 = v1(new THREE.Vector2(0, 1)), face = (() => {
    const N = 72, P = [], A = [], I = []; for (let k = 0; k < NF; k++) { const o = P.length / 3; P.push(0, 0, 0); A.push(k); for (let i = 0; i < N; i++) { P.push(Math.sin(i / N * TAU), 0, Math.cos(i / N * TAU)); A.push(k); I.push(o, o + 1 + i, o + 1 + (i + 1) % N); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(P.map((e, i) => (i % 3 === 1 ? 1 : 0)), 3)); g.setAttribute('aRim', new THREE.Float32BufferAttribute(A, 1)); g.setIndex(I);
    const m = FX.glass(set, { geo: g, col: '#8fd0c4', cover: .010, edge: .045, rough: .12, shine: .9, side: THREE.DoubleSide, uniforms: Object.assign({ tShade: v1(MODELS.tex('tower', 'shade')), uLone: lone0 }, pose), head: 'varying vec4 vF; varying vec3 vGo; varying float vSet;\n', fhead: 'uniform sampler2D tShade; uniform vec2 uLone;',
      move: `int fk = int(aRim + 0.5); vF = vec4(position.xz, aRim, uTurn[fk]); vGo = uGl[fk]; vSet = uUp[fk] * uUp[fk] * uUp[fk]; p = vec3(position.x * uR[fk], max(uFY[fk], uSink), position.z * uR[fk]) - vec3(position.x, 0.0, position.z) * ${f4(FL.bevel)}; if (uOut[fk] < 0.002) on = 0.0;` });
    // (what its face gives back is held low: a lamp in it is a veil, never a white sheet)
    m.fragmentShader = m.fragmentShader.replace(/textureLod\(uEnv, R, ([^)]*)\)\.rgb \* \(fr \* uMore\.z\)/, 'min(vec3(0.15), textureLod(uEnv, R, $1).rgb) * (fr * uMore.z)').replace('clamp(a + fr * 0.6 * uMore.z, 0.0, 1.0)', 'clamp(a + fr * 0.30, 0.0, 1.0)').replace('c *= uGain.w; vec3 o = fxFin(c);', `vec2 at7 = vF.z > 6.5 ? vF.xy * uLone.y : vF.xy, q = (clamp(at7, -1.0, 1.0) * 0.5 + 0.5) * vec2(0.25, 0.5) * 0.992 + 0.001, tl = vec2(mod(vF.z + 0.01, 4.0), floor(vF.z * 0.25 + 0.01)); vec3 sh = texture2D(tShade, q + floor(tl) * vec2(0.25, 0.5)).rgb; float rr = length(vF.xy), dye = 0.0; sh *= vF.z > 6.5 ? max(vSet, uLone.x * (1.0 - smoothstep(0.15, 0.24, length(at7)))) : vSet;
  { float a = abs(mod(atan(vF.x, vF.y) - 0.6 + 3.14159, 6.28318) - 3.14159) * 0.31831, lit = smoothstep(0.0, 0.10, vF.w * 1.10 - a); vec3 g = vGo * lit * (exp2((rr - 1.0) * 30.0) * 0.05 + 0.003 + sh.r * sh.r * 0.16); c += g; dye = clamp(uAR * 5.0 * max(g.r, max(g.g, g.b)), 0.0, 0.55); }   // (over a real room light alone turns to white: there the glow is a dye as well)
  c *= uGain.w; vec3 o = fxFin(c);`).replace('gl_FragColor = vec4(o, a) * vOn;', 'float sa = clamp(sh.r * 0.80 + sh.g * 0.26, 0.0, 0.86); a = 1.0 - (1.0 - a) * (1.0 - sa) * (1.0 - dye); gl_FragColor = vec4(o, a) * vOn;');
    return mesh(g, own(m, 'attribute float aRim;\n'), 46);
  })();
  // what the glass gives back of the things on it: their lowest part light, upside down, laid on the glass where the eye's ray meets it, and gone
  // four centimetres down
  const mirror = (() => {
    const m = own(FX.solid(set, { geo: gLow, wrap: .3, head: VARY + 'varying vec3 vE;\n', uniforms: pose, move: STAND_ON, side: THREE.BackSide, body: 'm.n = normalize(normalize(vN) + normalize(vV) * 0.6); m.rough = 0.95; if (length(vP.xz) > uRim || vWho.w > 0.042) discard;', fhead: 'uniform float uRim;',
      last: `{ float h = uFY[fk] + 0.0004; vec3 I = vec3(vP.x, 2.0 * h - vP.y, vP.z); vV = vec3(eye.x, 2.0 * h - eye.y, eye.z) - vP; if (eye.y < h + 0.01 || h < uSink) on = 0.0; float t = (eye.y - h) / max(eye.y - I.y, 1e-4); vP = mix(eye, I, t); vE = eye - vP; } ${STEADY}` }), 'attribute vec4 aKind;\n'); m.uniforms.uRim = v1(FL.r - FL.bevel);
    m.fragmentShader = m.fragmentShader.replace(/gl_FragColor = uAR[\s\S]*?1\.0\);/, 'float e = 1.0 - clamp(normalize(vE).y, 0.0, 1.0), k = 1.0 - clamp(vWho.w / 0.042, 0.0, 1.0), fr = min(0.05 + 0.60 * e * e * e * e * e, 0.36) * k * k * vOn; gl_FragColor = vec4(fxFin(c) * fr, fr);'); FX.over(m); return mesh(gLow, m, 45);
  })();

  // ---- the steel: three rods with their fittings, and the plate they stand in. The plate hangs under the lowest glass and goes with it
  const steelPose = { uRod: v1(new THREE.Vector4(0, 1, 0, 0)), uPlate: v1(0), uAt: v1(FL.turn.map(a => new THREE.Vector2(FL.rods * Math.sin(a), FL.rods * Math.cos(a)))) }, gMet = SHELF.geo('metal');
  const steel = mesh(gMet, own(FX.solid(set, { geo: gMet, uniforms: Object.assign({}, pose, steelPose), head: 'varying vec4 vWho;\n', last: STEADY,
    move: `int fk = int(aKind.x + 0.5), kd = int(aKind.y + 0.5); vWho = vec4(aKind.xyz, 0.0); if (kd == 2) vCol.a = 0.30; if (kd == 3) { p = vec3(p.x * uRod.w, p.y * min(1.0, uRod.w * 4.0) + uPlate, p.z * uRod.w); if (uRod.w < 0.002) on = 0.0; } else { vec2 c = uAt[int(aKind.z + 0.5)]; float s = uRod.z * (kd == 1 ? clamp(uOut[fk] * 6.0, 0.0, 1.0) : 1.0); p.xz = c + (p.xz - c) * s; if (s < 0.002) on = 0.0; if (kd == 1) p.y = p.y * s + min(uFY[fk], uRod.y - 0.004); else if (kd == 2) p.y = mix(uRod.x, uRod.y, p.y); else p.y = p.y * s + uRod.y; p.y = max(p.y, uSink); vWho.w = p.y; }`,
    fhead: 'uniform vec4 uTie;', body: CALM + `if (vWho.y < 2.5 || vWho.y > 3.5) { m.n = normalize(m.n + V * max(0.0, 0.46 - dot(m.n, V))); m.rough = clamp(max(vWho.y > 1.5 ? 0.38 : m.rough, 1.6 * length(fw)), 0.0, 0.60); }   // (a slant so flat that its rim turned into a dotted white line is not shown)
  float lum = dot(m.col, vec3(0.33)); m.metal = smoothstep(0.05, 0.25, lum); if (vWho.y > 2.5 && vWho.y < 3.5) m.metal = max(m.metal, 0.65); else m.emi += m.col * (0.030 + 0.050 * clamp(-m.n.y, 0.0, 1.0));   // (what glass and floor under it send back)
  if (vWho.z < 0.5 && (vWho.y < 2.5 || vWho.y > 3.5)) { float h = uTie.w - vWho.w, on9 = step(0.0, h), f = clamp(dot(m.n, V), 0.0, 1.0), p = fract(vWho.w * 1.1 - uT * 0.22) - 0.5, tip9 = exp2(-max(h, 0.0) * 30.0) * step(uTie.w, ${f4(fy(TOP))}); if (vWho.y > 1.5 && vWho.y < 2.5) { float f2 = f * f, f6 = f2 * f2 * f2; m.col = mix(m.col, vec3(0.30, 0.07, 0.22), 0.55 * on9); m.emi += uTie.rgb * (on9 * (0.04 + 1.5 * f6 + 2.4 * f2 * exp2(-p * p * 60.0) + 2.0 * tip9)); } else m.emi += uTie.rgb * m.col * (on9 * 0.30 * (1.0 - f * 0.6)); }` }), 'attribute vec4 aKind; uniform vec4 uRod; uniform float uPlate; uniform vec2 uAt[3];\n'));

  // what it all stands on
  const ground = FX.floor(set, { r: 2.1, rings: 14, sectors: 48, y: GROUND, col: '#20262e', rough: .42, gloss: .8, uniforms: { uHere: v1(0) }, head: '', shade: (x, z) => { const r = Math.hypot(x, z), a = r < .50 ? .10 + .16 * (r / .50) ** 4 : 1 - .74 * Math.exp(-(r - .50) * 9), dx = x - .28, dz = z + .26, s = Math.hypot(dx, dz); return [a, r < .53 ? .1 : 1 - .55 * (1 - Math.min(1, Math.max(0, (s - .38) / .30)))]; }, last: 'vOn *= uHere;' }); ground.material.vertexShader = ground.material.vertexShader.replace('void main()', 'uniform float uHere;\nvoid main()'); add(ground);

  // ---- the scale of time: one thin cable of amber light, solid, so that it is seen before a bright room too, a small flat disc on it at every tenfold. It winds
  // outside the glass, now slower, now faster, so that every mark lies on the right, clear of what stands on the floors
  const TT = [-6, -3, -1, 0, 1.78, 5.22, 4.94, 7.02, 9.4].map(l => (l + 6.6) / 16.5), WU = [0, ...[0, 1, 2, 3, 4, 6, 5, 7, 8].map(i => TT[i]), 1], WA = [8, 90, 510, 790, 870, 1150, 1555, 1590, 1870, 2230, 2304].map(d => d * TAU / 360), WS = WU.slice(1).map((u, i) => (WA[i + 1] - WA[i]) / (u - WU[i])), WM = WU.map((_, i) => (i === 0 ? WS[0] : i === WS.length ? WS[i - 1] : 2 / (1 / WS[i - 1] + 1 / WS[i])));
  const wind = u => { let i = 0; while (i < WS.length - 1 && u > WU[i + 1]) i++; const h = WU[i + 1] - WU[i], x = (u - WU[i]) / h, y = 1 - x; return WA[i] * (1 + 2 * x) * y * y + WM[i] * h * x * y * y + WA[i + 1] * x * x * (3 - 2 * x) - WM[i + 1] * h * x * x * y; };
  const RT = .598, TW = u => { const a = wind(u); return [RT * Math.sin(a), lerp(fy(0) - .02, fy(TOP) + .12, u), RT * Math.cos(a)]; };
  const cable = (() => {
    const P = [], N = [], A = [], I = [], L = [], thin = .0021, n = 760; for (let i = 0; i <= n; i++) L.push([i / n, i < 2 || i > n - 2 ? .0004 : thin, 0]);
    for (let l = -6; l <= 9; l++) { const w = (l + 6.6) / 16.5, h = .00042; L.push([w - h - 1e-5, thin, 0], [w - h, thin, 1], [w - h + 1e-5, .0066, 1], [w + h - 1e-5, .0066, 1], [w + h, thin, 1], [w + h + 1e-5, thin, 0]); } L.sort((a, b) => a[0] - b[0]);
    L.forEach(([u, r, ring], i) => { const p = TW(u), t = v3.norm(v3.sub(TW(Math.min(1, u + 4e-4)), TW(Math.max(0, u - 4e-4)))); for (const s of [-1, 1]) { P.push(...p); N.push(...t); A.push(u, s, r, ring); } if (i) { const e = 2 * i - 2; I.push(e, e + 1, e + 2, e + 1, e + 3, e + 2); } });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('aT', new THREE.Float32BufferAttribute(A, 4)); g.setIndex(I);
    const m = FX.solid(set, { geo: g, rough: .4, side: THREE.DoubleSide, uniforms: { uRun: v1(new THREE.Vector2()) }, head: 'varying vec4 vT; varying vec3 vSide; flat varying float vRing;\n', fhead: 'uniform vec2 uRun;', move: 'vT = aT; vRing = aT.w;',
      last: `if (uRun.x < 0.0008) on = 0.0; vec3 tn = normalize(n), sd = normalize(cross(vV, tn)); float px = fxWide(fxClip(vP)), w = max(aT.z, 0.8 * px); vSide = sd; vP += sd * (aT.y * w); vV = eye - vP; vT.z = w; ${STEADY}`,
      body: `if (vT.x > uRun.x) discard; vec3 sd = normalize(vSide), fr = normalize(V - sd * dot(V, sd)); float x = clamp(vT.y, -1.0, 1.0), z = sqrt(max(1.0 - x * x, 0.0)); m.n = normalize(sd * x + fr * z); bool ring = vRing > 0.5; float tip = exp2(-max(uRun.x - vT.x, 0.0) * 60.0) * step(uRun.x, 0.9995), p = fract(vT.x * 1.5 - uT * 0.09) - 0.5;
  m.col = ring ? vec3(0.80, 0.56, 0.28) : vec3(0.70, 0.36, 0.10); m.metal = ring ? 0.7 : 0.0; m.rough = 0.42; m.emi = (ring ? vec3(0.30, 0.16, 0.05) : vec3(1.0, 0.46, 0.11) * (0.22 + 0.30 * z * z + 0.30 * exp2(-p * p * 90.0) + 1.1 * tip)) * uRun.y; m.col *= 0.4 + 0.6 * uRun.y;` });
    return mesh(g, own(m, 'attribute vec4 aT; uniform vec2 uRun;\n'));
  })();

  // ---- light in threads: 1 to 4 the networks of four floors, 5 what joins floor to floor, 6 to 8 medicine reaching in, 9 and 10 the short lines from a
  // label to what it names. Where a thread of 1 to 5 runs is worked out with the models (nets, ties), clear of everything that stands there
  const C = [], ends = [], grade = [], at = (f, g) => [g[0], fy(f) + g[1], g[2]], bez = (a, b, c, d, n) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n, u = 1 - t; return [0, 1, 2].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]); }), id16 = i => 16 * i / 255;
  const HUES = [['#46d9ff', '#7fe6f2', '#5aa8ff'], ['#3ee08f', '#a5e65a', '#5fe0c0'], ['#ff7ad9', '#ff9aa8', '#d78bff'], ['#ffb43b', '#ffd98a', '#ff9450']], WEBS = M.nets.map(({ floor, L }, n) => [floor, HUES[n], L]);
  const RG = [['#35c8ee', [0, 2]], ['#ff9a45', [3, 5]], ['#4fdc78', [6, 7]], ['#f070cf', [0, 7]]], groupOf = k => (k < 3 ? 0 : k < 6 ? 1 : 2);
  // medicine: from its label, over the edge of the glass, on to what it is for
  const around = (r, q, y) => [r * Math.sin(q), y, r * Math.cos(q)], MEDAT = MED.map((a, k) => around(.69, 1.80, fy(a.floor) + [.120, .130, .150][k]));
  // the short lines: from a mark of the scale of time, from a group's floor
  // (those of time in one column at the right, with room between them)
  const TAT = TT.map((u, i) => around(.685, 1.80, TW(u)[1] + [0, 0, 0, .012, .020, .055, -.012, .030, 0][i])), RGQ = 1.80, RGF = [1, 4, 6], RGAT = RGF.map(k => around(.575, RGQ, fy(k) - FL.thick / 2)).concat([around(.575, FL.turn[0] + .10, fy(TOP) + .035)]), RGON = RGF.map(k => around(FL.r + .001, RGQ, fy(k) - FL.thick / 2)).concat([around(TR, FL.turn[0], fy(TOP) + .024)]);
  TT.forEach((u, i) => C.push({ pts: [TW(u), v3.add(TAT[i], v3.mul(v3.sub(TW(u), TAT[i]), .06))], w: .0009, col: '#ffb45c', light: .55, seed: u * .95, free: id16(9) }));
  RG.forEach(([col], k) => C.push({ pts: [RGON[k], v3.add(RGAT[k], v3.mul(v3.sub(RGON[k], RGAT[k]), .10))], w: .0010, col, light: .7, seed: .2 * k + .2, free: id16(10) }));
  // (in this order: only as many are drawn as there is something of)
  const many = [], done = () => many.push(C.reduce((s, c) => s + c.pts.length - 1, 0)); done();
  WEBS.forEach(([f, cols, L], n) => { const used = new Set(), tall = f === TOP; L.forEach(([a, b, ...P], i) => { const Q = P.map(p => at(f, p)), col = cols[i % 3]; C.push({ pts: bez(...Q, 18), w: tall ? .0015 : .0021, col, light: .95, seed: i / L.length, free: id16(n + 1) }); for (const p of [Q[0], Q[3]]) { const k = p.map(v => v.toFixed(3)).join(); if (!used.has(k)) { used.add(k); ends.push([p, tall ? .0030 : .0042, col, n + 1, .8 * i / L.length]); } } }); });
  done();
  MED.forEach((a, k) => { const E = at(a.floor, a.touch), A0 = MEDAT[k]; for (let i = 0; i < 3; i++) { const e = v3.add(E, [[0, 0, 0], [.012, .016, .014], [.010, -.012, .020]][i]), l = Math.hypot(...v3.sub(e, A0)); C.push({ pts: bez(A0, [lerp(A0[0], e[0], .35), A0[1] + .015 + .012 * i, lerp(A0[2], e[2], .35) + .010 * (i - 1)], [e[0] + .30 * l, Math.min(e[1] + .06 + .012 * i, fy(a.floor) + .212), e[2] + .010 * (i - 1)], e, 18), w: i ? .0011 : .0020, col: '#4fe09a', light: i ? .6 : 1, seed: .10 * i, free: id16(6 + k) }); } });
  done();
  M.ties.forEach(([k, ...P], i) => { const Q = P.map(p => at(k, p)), n = 16, a = groupOf(k), b = groupOf(k + 1), k0 = C.reduce((s, c) => s + c.pts.length - 1, 0); C.push({ pts: bez(...Q, n), w: a !== b ? .0040 : .0028, col: RG[a][0], light: a !== b ? 1.25 : 1, seed: k / 7 + .04 * (i % 3), free: id16(5) }); if (a !== b) grade.push([k0, n, lin(RG[a][0]).map(Math.sqrt), lin(RG[b][0]).map(Math.sqrt)]); ends.push([Q[0], .0036, RG[a][0], 5, k / 7], [Q[3], .0036, RG[b][0], 5, Math.min(1, k / 7 + .3)]); });
  done();
  const draw = (e, list) => { const up = pose.uUp.value; let from = -1, to = 0; for (let i = 0; i < list.length; i++) { const l = list[i]; if (up[l[0]] > .001) { if (from < 0) from = l[1]; to = l[1] + l[2]; } } e.visible = from >= 0; if (from >= 0) e.geometry.setDrawRange(3 * from, 3 * (to - from)); };
  const go = v1(new Float32Array(13)), threads = add(FX.threads(set, C, { minPx: .75, maxPx: 4, hot: .12, pulse: [.16, 1.3, 90, 1.1], uniforms: { uGoes: go }, head: 'uniform float uGoes[13];',
    move: 'int id = int(iAux.w * 15.9375 + 0.5); float g9 = uGoes[id], wait = iAux.z * 0.45; { float sA = s2.x, sB = max(s2.y, sA + 1e-4), e = id > 8 ? clamp((g9 - iAux.z) * 14.0, 0.0, 1.0) : clamp((g9 * 1.45 - wait - sA) / (sB - sA), 0.0, 1.0); B = mix(A, B, e); w2.y = mix(w2.x, w2.y, e); s2.y = mix(sA, sB, e); if (e <= 0.0 || g9 <= 0.0005) light = 0.0; light *= smoothstep(0.0, 0.05, g9) * (id == 9 ? uGoes[11] : id > 0 && id < 5 ? uGoes[12] : 1.0); } if (uAR > 0.5) { float mx = max(max(col.r, max(col.g, col.b)), 1e-3); col = pow(col / mx, vec3(2.4)) * mx; light *= 0.75; w2 *= 1.6; }' }));
  { const c = threads.at.iCol, q = v => Math.round(255 * Math.max(0, Math.min(1, v))); for (const [k, n, a, b] of grade) for (let i = 0; i < n; i++) for (let j = 0; j < 3; j++) c[4 * (k + i) + j] = q(lerp(a[j], b[j], prog(i / (n - 1), .25, .75))); }

  // ---- beads: the marks on the scale of time and its head while it climbs, where threads take hold; and, for the join, the net's own
  const SEED = MODELS.arr('tower', 'seed'), COM = MODELS.arr('tower', 'com'), WIDE = MODELS.arr('tower', 'wide'), TO = MODELS.arr('tower', 'to'), NS = COM.length, marks = TT.map((u, i) => [TW(u), .0110, '#ffb45c', 9, u * .95]).concat([[[0, 0, 0], .0095, '#ffd9a0', 10, 0]], ends, RG.map(([col], k) => [RGON[k], .0046, col, 11, .2 * k + .2])), NM = marks.length;
  const beads = add(FX.beads(set, NM + NS, { rough: .30, glow: 1.4, minPx: .7, uniforms: { uGoes: go, uLen: v1(0), uSeedY: v1(new THREE.Vector4()), uTip: v1(new THREE.Vector4()) }, head: 'uniform float uGoes[13]; uniform float uLen; uniform vec4 uSeedY, uTip;', move: `int id = int(iAux.y * 255.0 + 0.5); if (id == 10) { P = uTip.xyz; r *= uTip.w; } else if (id > 0) { float g9 = uGoes[id == 9 ? 0 : id == 11 ? 10 : id]; r *= id == 9 || id == 11 ? smoothstep(iAux.z, iAux.z + 0.045, g9) * step(0.0005, g9) : smoothstep(iAux.z * 0.6, iAux.z * 0.6 + 0.3, g9); }
  else { float b = clamp((uLen - 0.47 - 0.12 * iAux.z) * 7.5, 0.0, 1.0); b = b * b * (3.0 - 2.0 * b); vec3 to = iTo.xyz + vec3(0.0, ${f4(fy(HOME))}, 0.0); P = vec3(P.x * uSeedY.x, uSeedY.y + r * 0.6, P.z * uSeedY.x); P = mix(P, to, b) + vec3(0.0, 0.10 * b * (1.0 - b), 0.0); r *= uSeedY.z * (1.0 - smoothstep(0.80, 1.0, b)); lit *= 1.0 - 0.6 * b; } if (r < 0.00002) P.y -= 1000.0;   // (nothing yet: not even a dark pixel)` }));
  { const g = beads.geometry, t = new THREE.InstancedBufferAttribute(new Float32Array(3 * (NM + NS)), 3), A = beads.at, TINT = (typeof NETS === 'undefined' ? ['#c98a4e', '#5f7f9e', '#b0606c', '#7d9a78', '#cfc3a6'] : NETS.tint).map(lin); g.setAttribute('iTo', t); for (const e of [beads, beads.children[0]]) if (e) e.material.vertexShader = e.material.vertexShader.replace('void main()', 'attribute vec3 iTo;\nvoid main()');
    marks.forEach(([p, r, col, id, z], i) => { A.iPos.set([...p, r], 4 * i); A.iCol.set([...lin(col).map(v => Math.round(255 * Math.sqrt(v))), id === 10 ? 255 : id === 9 ? 110 : 170], 4 * i); A.iAux.set([255, id, Math.round(255 * z), 255], 4 * i); });
    for (let j = 0; j < NS; j++) { const i = NM + j, c = COM[j] < 255 ? TINT[COM[j] % TINT.length] : lin('#f0c58c'), v = .55 + .45 * R(), k = 65535; A.iPos.set([SEED[2 * j] * M.q, 0, SEED[2 * j + 1] * M.q, WIDE[j] / 255 * .040 + .0044], 4 * i); A.iCol.set([...c.map(x => Math.round(255 * Math.sqrt(Math.min(1, x * v)))), 90], 4 * i); A.iAux.set([255, 0, Math.round(255 * R()), 255], 4 * i); t.array.set([TO[3 * j] / k, TO[3 * j + 1] / k, TO[3 * j + 2] / k], 3 * i); } beads.sent(); }

  // ---- places for labels: a floor's name at the front right of its edge
  const EDGE = 1.02, gone = v => 1 - prog(v, 0, .14), anchors = { top: J.top, person: [0, J.top[1] + J.topH, 0], disc: [0, J.discY, 0] }; for (let k = 0; k < NF; k++) anchors['floor' + k] = [(FL.r + .01) * Math.sin(EDGE), fy(k) - .006, (FL.r + .01) * Math.cos(EDGE)]; TT.forEach((u, i) => { anchors['time' + i] = TAT[i]; });
  // (a label hangs to the right of its point: the groups' at the right of their floors, the fourth's over the head of its rod, medicine's where its light begins)
  RG.forEach((g, k) => { anchors['rg' + (k + 1)] = RGAT[k]; }); MED.forEach((a, k) => { anchors['med' + k] = MEDAT[k]; });
  const RGC = ['#1fb4ea', '#ff7d1c', '#2fd05c', '#f05cc8'].map(c => new THREE.Vector3(...lin(c)))   // (as light in glass, a little deeper than the labels' colours)
   , HOMEY = fy(HOME), tip = beads.material.uniforms.uTip.value, inv = A => .5 - Math.sin(Math.asin(2 * A - 1) / 3);
  // (as the others go, the backdrop goes over to the scene body's: a quick change later, when that scene comes in, would be seen)
  const mood = { top: '#0f1a26', low: '#080a0e', pool: '#2c4358', size: 1, up: .05 }, moodNow = FX.moodOf(mood), MOODS = [moodNow.slice(), FX.moodOf({ top: '#0d1018', low: '#08080a', pool: '#2b2d36', size: .8, up: .16 }).slice()];
  return Object.assign(set, {
    stop: .12,                                                             // (the page's lens nearly closed: everything here is sharp, through the glass too)
    mood,
    params: { tower_len: 1, tower_time: 0, tower_net: 0, tower_med: 0, tower_rg: 0, tower_syn: 0, tower_lone: 0 },
    update(S, t) {
      const L = S.tower_len, A = S.tower_a === undefined ? 1 : S.tower_a, come = L < .5 ? A : 1, leave = L < .5 || A > .999 ? 0 : A < .001 ? 1 : inv(A), a = prog(L, 0, .32), P = pose, home = lerp(J.discY, HOMEY, a), FY = P.uFY.value, OUT = P.uOut.value, UP = P.uUp.value, RR = P.uR.value, TH = P.uThin.value;
      // on the way out the whole tower goes down into its base like a lift, every thing on its floor, and brings the person on the top floor down with it (the
      // scene body moves the feet, by body_pet); the last glass grows wide and thin and is the floor that person stands on, and the base sinks on
      const pet = S.body_pet === undefined ? 1 : S.body_pet, g1 = leave > 0 ? Math.min(smooth(prog(pet, 0, .22)), smooth(prog(leave, .03, .62))) : 0, feet = lerp(J.top[1], -1, g1), base = Math.min(fy(0) - HANG, feet - FL.thick - .012) - .5 * smooth(prog(leave, .74, 1));
      const lone = Math.max(S.tower_lone, prog(leave, 0, .30)); { const m = smooth(lone), o = (S.body_a || 0) / Math.max(A, .02); for (let i = 0; i < 11; i++) { const w = lerp(MOODS[0][i], MOODS[1][i], m); moodNow[i] = w + (w - MOODS[1][i]) * o; } }   // (o: the scene body has its share in the backdrop as soon as its person stands here)
      for (let k = NF - 1; k >= 0; k--) {
        const g = k === HOME ? 1 : prog(L, .27 + .014 * (7 - k), .64 + .014 * (7 - k)), wait = k === HOME ? 0 : k === 0 ? .03 : .03 + .032 * (k - 1), y = k === HOME ? home : home + (fy(k) - HOMEY) * g, up = prog(L, .60 + wait, .74 + wait);
        if (k === TOP) { FY[k] = leave > 0 ? feet : y; OUT[k] = leave > .995 ? 0 : g; RR[k] = lerp(FL.r, 1.4, Math.pow(prog(leave, .56, 1), 1.4)); TH[k] = Math.max(.02, 1 - prog(leave, .54, .94)); UP[k] = up * (1 - lone); }
        else { FY[k] = leave > 0 ? feet - fy(TOP) + fy(k) : y; const here = leave > 0 && FY[k] + .216 < base ? 0 : 1; OUT[k] = (k === HOME ? 1 : g) * here; RR[k] = FL.r; TH[k] = Math.max(.02, k === HOME ? come : 1); UP[k] = up * here; }
      }
      lone0.value.set(lone > .02 ? 1 - prog(leave, .74, .94) : 0, RR[TOP] / FL.r / lerp(1, 2 / J.topH, g1));   // (his own shade stays, and grows with him)
      { const his = S.body_a > .5; P.uHero.value.set(leave > .01 || his ? 0 : lone > .02 ? 1 : 0, his || lone > .02 ? 0 : 1); } P.uSink.value = leave > 0 ? base - .006 : -9;
      if (leave <= 0) RR[HOME] = lerp(1.012, FL.r, a);  const bt = ((t || 0) * 1.05) % 1; P.uBeat.value = .0017 * (Math.exp(-Math.pow((bt - .12) * 9, 2)) + .4 * Math.exp(-Math.pow((bt - .38) * 9, 2)));
      // the rods reach as far as the floors have come; the plate grows against the lowest glass and goes down with it
      const rod = steelPose.uRod.value, low = prog(L, .27 + .014 * 7, .64 + .014 * 7), fold = smooth(prog(leave, .66, .74)); steelPose.uPlate.value = leave > 0 ? base : FY[0] - lerp(FL.thick + .001, HANG, low);
      rod.set(steelPose.uPlate.value - .004, lerp(FY[TOP] + .017, steelPose.uPlate.value - .002, fold), prog(L, .25, .33) * (1 - prog(leave, .74, .76)), smooth(prog(L, .26, .44)) * (1 - smooth(prog(leave, .78, .99)))); steel.visible = rod.z > .002 || rod.w > .002;
      ground.material.uniforms.uHere.value = prog(L, .34, .62) * (1 - prog(leave, .3, 1)); ground.visible = ground.material.uniforms.uHere.value > .002;
      // the groups: three in their own colours, each round the edges of its floors; the fourth's cable climbs past all of them
      const rg = S.tower_rg, first = 1 - prog(L, .02, .60); for (let k = 0; k < NF; k++) { const c = k < 3 ? 0 : k < 6 ? 1 : 2, e = k - RG[c][1][0], t1 = prog(rg, .20 * c + .03 * e, .42 + .20 * c + .03 * e), v = P.uGl.value[k]; P.uTurn.value[k] = t1; v.copy(RGC[c]).multiplyScalar(t1 > 0 ? .50 + .14 * S.tower_syn : 0); if (k === HOME && first > .001 && rg < .001) { v.set(.10, .42, .46).multiplyScalar(first * come); P.uTurn.value[k] = 1; } }
      const tie = prog(rg, .60, .95), glow = .45 + .15 * S.tower_syn, all = Math.max(S.tower_net, S.tower_med), run = cable.material.uniforms.uRun.value; run.set(S.tower_time, 1 - .72 * prog(all, 0, .25)); cable.visible = run.x > .0008; P.uTie.value.set(RGC[3].x * glow, RGC[3].y * glow, RGC[3].z * glow, tie > .001 && leave <= 0 ? lerp(fy(0) - HANG, fy(TOP) + .035, tie) : -9);
      // medicine: one after the other reaches in, and where it arrives light spreads; the one that looks goes slowly through the brain, layer by layer
      const m = S.tower_med, g = go.value; for (let i = 0; i < 3; i++) { g[6 + i] = prog(m, .16 * i, .46 + .16 * i); const w = prog(m, .36 + .16 * i, .60 + .16 * i), o = P.uTouch.value[i], c = MED[i].touch, d = i ? 0 : .052 * Math.sin((t || 0) * .8), n = MED[0].n; o.set(c[0] + n[0] * d, fy(MED[i].floor) + c[1] + n[1] * d, c[2] + n[2] * d, w); }
      // threads, and the head of the scale of time
      g[0] = S.tower_time; g[9] = S.tower_time; g[10] = rg; g[11] = gone(S.tower_net); g[12] = 1 - .6 * prog(m, 0, .2); for (let i = 0; i < 4; i++) g[1 + i] = prog(S.tower_net, .16 * i, .52 + .16 * i); g[5] = S.tower_syn; threads.visible = g[0] + g[1] + g[5] + g[6] + g[10] > .0005; threads.geometry.instanceCount = many[g[5] > 0 ? 3 : g[6] > 0 ? 2 : g[1] > 0 ? 1 : 0];
      { const u = S.tower_time, w = wind(u); tip.set(RT * Math.sin(w), lerp(fy(0) - .02, fy(TOP) + .12, u), RT * Math.cos(w), u > .001 && u < .9999 ? prog(u, 0, .02) * (1 - prog(u, .985, 1)) : 0); }
      const U = beads.material.uniforms; U.uLen.value = L; U.uSeedY.value.set(lerp(1, .42, a), home, come * lerp(1, .6, a), 0); beads.geometry.instanceCount = L < .74 ? NM + NS : NM; beads.visible = L < .74 || threads.visible || cable.visible;
      { const a = rim.material, over = a.uniforms.uAR.value > .5; a.blendSrc = over ? THREE.OneFactor : THREE.OneMinusDstColorFactor; }   // (over a real room the edge lies on it as a thin veil)
      // only what has been set down is drawn
      if (P.uHero.value.x > 0) UP[TOP] = Math.max(UP[TOP], .0011); draw(mol, gMol.userData.spans); draw(flesh, gFlesh.userData.spans); draw(mirror, gLow.userData.spans); tissue.visible = UP[5] > .001; skin.visible = UP[4] > .001;
    },
    anchors,
    labels: Array.from({ length: NF }, (_, k) => ({ text: () => [T('tower.f' + k), T('tower.s' + k)], at: 'floor' + k, cls: 'cyn', alpha: S => prog(S.tower_len, .6 + .04 * k, .72 + .04 * k) * (S.tower_a > .999 ? 1 : prog(S.tower_a, .8, 1)) * gone(S.tower_time) * gone(S.tower_rg) * gone(S.tower_net) * gone(S.tower_med) * gone(S.tower_lone) }))
      .concat(TT.map((u, i) => ({ text: () => [T('tower.t' + i), T('tower.u' + i)], at: 'time' + i, cls: 'amb', alpha: S => prog(S.tower_time, u * .95, u * .95 + .06) * gone(S.tower_net) })))
      .concat(WEBS.map(([f], n) => ({ text: () => [T('tower.n' + n), ''], at: 'floor' + f, cls: '', alpha: S => prog(S.tower_net, .18 * n, .4 + .18 * n) * gone(S.tower_med) })))
      .concat(MED.map((a, k) => ({ text: () => [T('tower.m' + k), ''], at: 'med' + k, cls: 'grn', alpha: S => prog(S.tower_med, .02 + .16 * k, .16 + .16 * k) })))
      .concat(RG.map((g, k) => ({ text: () => [T('tower.g' + k), T('tower.h' + k)], at: 'rg' + (k + 1), cls: ['cyn', 'amb', 'grn', 'mag'][k], alpha: S => prog(S.tower_rg, .2 * k + .2, .4 + .2 * k) }))),
    cam: { med: [16, 11, 3.35, -.05, .12, 0], default: [15, 12, 4.2, 0, .02, 0], disc: [8, 28, 3.4, 0, -.2, 0], tower: [15, 12, 4.2, 0, .02, 0], low: [6, 8, 2.6, .1, -.55, 0], high: [10, 14, 2.4, .1, .65, 0], groups: [12, 10, 4.35, 0, .02, 0], g1: [20, 13, 2.35, .08, -.62, 0], g2: [24, 12, 2.2, .08, -.12, 0], g3: [28, 11, 2.2, .08, .5, 0], person: [2, 6, 3.9, 0, .14, 0], close: [2, 13, .66, 0, .982, 0] },
    controls: [{ key: 'view', label: T('ctl.view'), options: [['tower', T('tower.v.tower')], ['low', T('tower.v.low')], ['high', T('tower.v.high')]] }, { key: 'show', label: T('ctl.show'), options: [['none', T('ctl.none')], ['time', T('tower.w.time')], ['net', T('tower.w.net')], ['med', T('tower.w.med')], ['rg', T('tower.w.rg')]] }],
    explore: c => ({ tower_len: 1, tower_time: c.show === 'time' ? 1 : 0, tower_net: c.show === 'net' ? 1 : 0, tower_med: c.show === 'med' ? 1 : 0, tower_rg: c.show === 'rg' ? 1 : 0, tower_syn: c.show === 'rg' ? 1 : 0 }),
    api: () => ({ floors: NF, man: pose.uUp.value[TOP] }),
  });
};
SETS.tower.prep = ms => MODELS.prep('tower', ms) && SHELF.prep(ms);
