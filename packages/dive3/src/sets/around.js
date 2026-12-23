// What surrounds you from the liver to the helix (Z -4.4 to -8.4), beside the levels, not one of them: AROUND.
//   Wherever you look there is more of the same world. It is made of shells, one inside the other round the focus, that grow about it as everything does:
//   each a closed wall of a hundred and more patches, which lie nearer and further off. A patch wears a window of a relief picture (which way it looks, how high it
//   stands: the story's own opened cell, data/around.bin, models/around.mjs; from the nucleus on the nucleus's own chromatin, already on the
//   card). In the liver a patch is one of its cells, and between two there is a shared face or a channel of blood (models/around-tissue.mjs). Where patches meet the higher thing covers the lower, so bodies lie over each other and no patch has an edge; each is turned its own way, and lit where it stands.
//   A shell comes in by its height: first single whole things stand out, before the wall behind them, then the rest closes, and it is the ground on which the next
//   one's stand. Into the cell you come by its own window (sets/cell.js), not by one here: the liver is what stays outside, past our cell's neighbours, then through the ring overhead, darker, and
//   the cell's inside comes in behind its skin, which goes far off and melts into it. From there to the nucleus the old wall opens round over you, with a soft thick lip, and the new one is there behind it.
//   Closed, a shell takes the backdrop's place, and its cost. AR: none of it. Your room is what lies behind.
// A pure function of Z (and of uT: things stir). AROUND.make builds it in slices; AROUND.apply goes last in diveApply.
const AROUND = (() => {
  const unit = v => { const l = Math.hypot(...v); return v.map(x => x / l); }, E = [0, .7 / .36, 1.2 / .36], EL = Math.hypot(...E), D2R = Math.PI / 180, FROM = -4.32, DUSK = .5, CYTO = [-5.50, -5.66];   // (DUSK: how much of the lobules' light still comes down when the first wall comes in; CYTO: the cell's inside comes, softly, behind our cell's skin, and has closed there)
  // The looks. map: which picture; f: how fine the wall is parted (10 f f + 2 patches); wide: one picture's width in metres (its windows are that much of the wall; tile: at the most so many times as wide);
  // or isles: windows on single clumps [x, y, r, layer]; hues: how it is coloured at 0, a half and 1, as it shows in full light; own: 1 the picture's own colours, 0 a patch has one;
  // light: what comes from all round, what from the key; air: how much of the air's colour lies over it, and over what lies low; jit: how much nearer or further a patch may stand;
  // bump: how far a patch reaches against a higher neighbour; reach: how unlike that is, one patch and the next; sharp, seam: how hard a thing's edge is, how narrow the shade between two patches;
  // mid: how many of the patches stand out first; soft: how many steps blurrier its picture is read (far things, out of focus); plan: its cells lie as the model has laid them (in place of f, wide, bump and seam); rise: how open a cell lies, by how high it stands on itself
  // (a + b y - c y y), and how unlike in colour one and the next
  const CLUMPS = [[.285, .235, .205, 0], [.7246, .5117, .205, 0], [.2227, .5928, .211, 0], [.8379, .7314, .142, 0], [.501, .7822, .185, 0], [.1611, .8623, .148, 0], [.1914, .1826, .18, 1], [.3906, .3789, .117, 1]];
  const NETS = [[.5293, .1279, .154, 1], [.627, .3232, .123, 1], [.8633, .3945, .109, 1], [.123, .4463, .111, 1], [.5918, .4951, .098, 1], [.8066, .2246, .131, 1], [.1914, .1826, .18, 1]];
  const LOOK = {
    liver: { map: 'around.liver', plan: 'around.tissue', hues: ['#d02a22', '#dc7d72', '#9c3e74'], own: 1, dusk: '#561d20', light: [.48, .70], air: [.18, .12, .26, .18], jit: .16, sharp: 6, reach: .08, rise: [.66, .24, -.10, .14], mid: 0 },
    cell: { map: 'around.cell', f: 4, wide: 2.97e-5, tile: 2.1, hues: ['#1f6270', '#4f9f86', '#9a8054'], own: 1, light: [.40, .58], air: [.34, .30, .45, .45], jit: .16, bump: 2.4, sharp: 6, seam: 5, mid: .5 },
    clump: { isles: CLUMPS, f: 5, full: .74, hues: ['#7c74be', '#6b80be', '#8f76b6'], own: 0, light: [.40, .84], air: [.20, .36, .45, .22], jit: .16, bump: 2.4, sharp: 9, seam: 5, mid: .5 },
    net: { isles: NETS, f: 5, full: .80, hues: ['#5f6eac', '#537db0', '#756ba8'], own: 0, light: [.38, .56], air: [.42, .32, .40, .32], jit: .18, bump: 2.4, sharp: 9, seam: 5, mid: .4 },
    // (behind the double helix, to the end: a few great masses, some near and some deep in the air, that only grow. Nothing new comes in there: the helix is what one looks at)
    deep: { isles: CLUMPS, f: 4, full: .74, hues: ['#5a68b4', '#4f80ba', '#7a6cb8'], own: 0, light: [.36, .70], air: [.32, .36, .95, .30], jit: .30, bump: 1.6, sharp: 5, seam: 2.2, mid: .6, soft: 2.3 },
  };
  // the shells, the outer first: look, the Z at which it has closed; ink over its light. A hole: HOLES, the shells before it (by look)
  const SHUTS = { cell: CYTO };   // (what comes in as a whole, not single things first: from Z to Z)
  const SHELLS = [['liver', FROM], ['cell', CYTO[0]], ['clump', -5.54], ['clump', -6.71], ['clump', -6.92], ['clump', -7.14], ['net', -7.42], ['net', -7.75], ['deep', -8.08]];
  const R0 = 8, MID = [9.6, 12.5], SHUT = 16, TALL = .60;   // (units from the focus: it comes in, its single things stand whole, from where on it closes, shut; the height over which things stand singly)
  // a family of shells, from which Z to which; the opening it leaves by: from Z to Z, how wide in the end (degrees), round which place, its lip's colour and width
  const HOLES = [{ of: ['liver', 'cell'], z: [-5.86, -6.52], end: 140, axis: unit([-.1, .97, .2]), lip: '#6a5a9c', wide: .13, sink: .10 }, { of: ['clump', 'net', 'deep'], z: [-20, -21], end: 1, axis: [0, 1, 0], lip: '#000000', wide: 1, sink: 0 }];
  let made = null, group = null, run = null, beads = null, ruler = false;

  const VERT = `
attribute vec4 aC0, aC1, aC2, aT0, aT1, aT2; attribute vec3 aW;
uniform highp vec4 uShell, uOut, uHole, uDusk, uAirs, uLip;
uniform highp vec3 uKeep, uLight; uniform highp float uGlow;${LOB_GLOW}
varying vec4 vA, vB, vC; varying vec3 vUp, vHue, vDeep, vOff, vAir, vDir, vRoll; varying vec3 vLit;
uniform highp vec4 uCut2, uSide, uRise; uniform highp float uReach; varying vec3 vPair;
// a patch: c its middle and its turn off the light's own way, t its window (u, v, layer + a number of its own, scale)
void patch3(vec4 c, vec4 t, vec3 dir, float w, out vec4 q, out float hue, out float off, out float deep) {
  float r = fract(t.z), a = c.w + 0.035 * sin(uT * 0.21 + 40.0 * r), m = r > 0.5 ? 1.0 : -1.0, n = fract(r * 29.0), s = -dot(c.xyz, uSeat) / length(uSeat);
  vec3 y = normalize(uKey - c.xyz * dot(uKey, c.xyz) + vec3(1e-3, 0.0, 0.0)), x = cross(y, c.xyz), u = (x * cos(a) + y * sin(a)) * m, v = y * cos(a) - x * sin(a);
  // (before the wall closes some stand out: none behind what stands in the middle, nor low where the ground still is)
  off = uShell.y > 0.0 && uKeep.x < 1.0 ? min(uShell.y * 1.7, 1.0) * max(max(step(uKeep.x, n), smoothstep(0.80, 0.90, s)), smoothstep(uKeep.y + 0.10, uKeep.y, c.y)) : 0.0;
  q = vec4(t.xy + vec2(dot(dir, u), -dot(dir, v)) * t.w, floor(t.z), uKeep.z * w * (1.0 + uReach * (fract(r * 47.0) - 0.5)) - off);   // (q.w: how far it reaches against a higher neighbour)
  hue = uAirs.z > 0.5 ? (fract(r * 13.0) - 0.5) * uRise.w : fract(r * 13.0); if (uSide.z > 0.0) n = 0.5 + uSide.z * (length(position) - 1.0);
  deep = uAirs.x + uAirs.y + uAirs.w * (n - 0.5) + uOut.y * smoothstep(uOut.z, uOut.w, dir.y);
}
void main() {
  // (aW: which corner this is, a half; and in hundredths from how near the two others of the triangle come down to each other: 10 is a red cell, alone on its triangle. Two cells
  // with a shared face, near, reach some way for each other too, so that a plate's side runs on past where they meet)
  vec3 dir = normalize(position), w = 2.0 * fract(aW), by = 0.01 * floor(aW), al = uSide.w * step(by, vec3(0.5)), off; vDir = dir + uHole.xyz * (0.13 * uSide.z * (length(position) - 1.0));   // (vDir: the opening's edge follows how the wall stands, a little)
  patch3(aC0, aT0, dir, w.x + al.z * w.y + al.y * w.z, vA, vHue.x, off.x, vDeep.x); patch3(aC1, aT1, dir, w.y + al.z * w.x + al.x * w.z, vB, vHue.y, off.y, vDeep.y); patch3(aC2, aT2, dir, w.z + al.y * w.x + al.x * w.y, vC, vHue.z, off.z, vDeep.z); vOff = 0.5 - (off + uShell.y) * uCut2.w;
  if (by.x > 9.0) { vA.w = 0.0; vB.w = -9.0; vC.w = -9.0; vOff = vec3(0.0 - 0.51 * uCut2.w); by = vec3(0.0); }
  vPair = by; vUp = uSide.x - uSide.y * vec3(by.z + by.y, by.z + by.x, by.y + by.x);
  // the light stands inside, on the key's side: what a surface has of it that looks at you, and what more or less as it leans to it
  vec3 l = normalize(uKey * 0.6 - dir) * (0.95 - 0.5 * dot(uKey, dir)); float lz = -dot(l, dir), ly = length(l + dir * lz) * uLight.y; vLit.xy = vec2(uLight.x + uLight.y * lz - ly, 2.0 * ly);
  vec3 p = position * uShell.x, e = p - uSeat; float d = length(e); e /= d; 
  // (uGlow: the light that has come down through the lobules till now, sets/lobule.js, LOB_VAULT: the first wall comes out of it, corner by corner as it hung there)
  vec3 lg = vec3(0.0); if (uGlow > 0.0) { float b0 = dot(uSeat, e); lg = uGlow * lobGlow(normalize(uSeat + e * (sqrt(b0 * b0 + 144.0 - dot(uSeat, uSeat)) - b0) - vec3(0.0, uPlane, 0.0))); } vAir = d3Curve(mix(d3Far(e), uDusk.rgb, uDusk.w) + lg);
  // (the opening: how its lip lies to the light; how much air lies over it)
  float ho = dot(dir, uHole.xyz); vLit.z = 0.22 * dot(normalize(dir - uHole.xyz * ho + vec3(1e-4)), uKey); vRoll = mix(uLip.rgb, vAir, uLight.z + 0.4 * uOut.y * smoothstep(uOut.z, uOut.w, dir.y));
  // (it lies before ground that has gone over into the air, but behind whatever is nearer than that. 900: where it truly is, for film-page.js's ruler)
  float b = dot(uSeat, e), far = uShell.w > 900.0 ? min(d, 45.0) : sqrt(b * b + uShell.w * uShell.w - dot(uSeat, uSeat)) - b;
  vec4 g = projectionMatrix * (viewMatrix * (uRootW * vec4(p, 1.0))), f = projectionMatrix * (viewMatrix * (uRootW * vec4(uSeat + e * far, 1.0)));
  g.z = f.z / f.w * g.w; vec3 o3 = vec3(dot(aC0.xyz, uHole.xyz), dot(aC1.xyz, uHole.xyz), dot(aC2.xyz, uHole.xyz)); float lo = min(o3.x, min(o3.y, o3.z)), hi = max(o3.x, max(o3.y, o3.z));
  // (nothing of the old wall inside the opening, nothing of the new one behind the old, nothing where all three patches still wait)
  gl_Position = (uOut.x > 0.5 && lo > cos(uHole.w) + 0.12) || (uOut.x < -0.5 && hi < cos(uHole.w) - 0.12) || min(off.x, min(off.y, off.z)) > 0.99 ? vec4(2.0, 2.0, 2.0, 1.0) : g;
}
`, FRAG = lip => `
uniform highp sampler2DArray uMap;
uniform highp vec4 uShell, uAirs, uHole, uLip, uCut2, uSide, uRise;
uniform highp vec3 uA, uB, uC; uniform highp float uBrim, uSoft;
varying vec4 vA, vB, vC; varying vec3 vUp, vHue, vDeep, vOff, vAir, vDir, vRoll, vPair; varying vec3 vLit;
void main() {
  vec4 a = texture(uMap, vA.xyz, uSoft), b = texture(uMap, vB.xyz, uSoft), c = texture(uMap, vC.xyz, uSoft);
  // of the three that reach here the one that stands highest, and by how much over each of the two others
  vec3 s = vec3(a.w + vA.w, b.w + vB.w, c.w + vC.w), m = vec3(vHue.x, vDeep.x, vOff.x), e = vec3(vPair.zy, vUp.x); float top = s.x; vec2 g = s.yz;
  if (s.x < max(s.y, s.z)) { if (s.y >= s.z) { a = b; top = s.y; g = s.xz; m = vec3(vHue.y, vDeep.y, vOff.y); e = vec3(vPair.zx, vUp.y); } else { a = c; top = s.z; g = s.xy; m = vec3(vHue.z, vDeep.z, vOff.z); e = vec3(vPair.yx, vUp.z); } }
  // y: how high it stands on itself (uSide.x), and lower where it comes down to a neighbour; at the least uCut2.z (the liver's 0: a channel's floor, blood whatever the cell's own
  // colour). By that how open it lies; its colour, its light, the air before it: all as it shows
  g = min(top - g, e.xy); float y = max(e.z + uSide.y * (g.x + g.y), uCut2.z), o = dot(a.xz, uCut2.xy) * (uRise.x + y * (uRise.y - uRise.z * y)), t = min(a.z * uAirs.z + m.x, y), cov = clamp(a.w * uCut2.w + m.z, 0.0, 1.0);
  float l = o * (vLit.x + vLit.y * a.y), k = clamp(m.y - uAirs.y * o, 0.0, uShell.z); vec3 col = (uA + (uB + uC * t) * t) * (l - l * k) + vAir * k;
${lip ? `  // the opening's edge, a soft thick roll (uLip: its colour, how wide): q, how far over it
  float q = (uBrim - dot(vDir, uHole.xyz) * inversesqrt(dot(vDir, vDir))) * uLip.w, w = min(2.0 * q - 1.0, 1.0), r = clamp(7.0 - 6.5 * q, 0.0, 1.0), h = (1.0 + w * (vLit.z - 0.45 * w)) * r; cov *= clamp(q * 24.0, 0.0, 1.0);
  col = col * (clamp(q - 0.55, 0.35, 1.0) * (1.0 - r)) + vRoll * h;
` : ''}  if (uFin < 0.5) col *= 0.45 * col + 0.1;   // (on a page the lens draws the curve: near enough the light that shows as this)
  gl_FragColor = vec4(col * cov, cov);
}
`;
  // ------------------------------------------------------------------------------------------------- the walls --
  let h = 0x3023593d;   // (another number: other walls)
  const rnd = () => { h = (h + 0x6D2B79F5) | 0; let t = Math.imul(h ^ h >>> 15, h | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  // a ball of 20 f f triangles, its corners (the patches' middles) a little off their places
  function ball(f) {
    const g = (1 + Math.sqrt(5)) / 2, V = [[-1, g, 0], [1, g, 0], [-1, -g, 0], [1, -g, 0], [0, -1, g], [0, 1, g], [0, -1, -g], [0, 1, -g], [g, 0, -1], [g, 0, 1], [-g, 0, -1], [-g, 0, 1]].map(unit), F = [[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8], [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]], P = [], T = [], at = new Map();
    const id = v => { const k = v.map(x => Math.round(x * 1e4)).join(); if (!at.has(k)) { at.set(k, P.length); P.push(v); } return at.get(k); };
    for (const [a, b, c] of F) { const G = []; for (let i = 0; i <= f; i++) for (let j = 0; j <= f - i; j++) G.push(id(unit([0, 1, 2].map(k => V[a][k] * (f - i - j) + V[b][k] * i + V[c][k] * j)))); let n = 0; for (let i = 0; i < f; i++) { const m = f - i + 1; for (let j = 0; j < m - 1; j++) { T.push([G[n + j], G[n + m + j], G[n + j + 1]]); if (j < m - 2) T.push([G[n + j + 1], G[n + m + j], G[n + m + j + 1]]); } n += m; } }
    const gap = 1.107 / f; return { P: P.map(p => unit(p.map(x => x + .34 * gap * (rnd() - .5)))), T, gap };
  }
  const lists = n => { const A = {}; for (const [k, w] of [['position', 3], ['aC0', 4], ['aC1', 4], ['aC2', 4], ['aT0', 4], ['aT1', 4], ['aT2', 4], ['aW', 3]]) A[k] = [new Float32Array(w * n), w]; return A; };
  const solid = A => { const g = new THREE.BufferGeometry(); for (const k in A) g.setAttribute(k, new THREE.BufferAttribute(...A[k])); g.userData = { box: [[0, 0, 0], [1, 1, 1]], thickMax: 1 }; return g; };
  // the liver's wall: its cells where models/around-tissue.mjs has them, a corner each, what lies between two of them by the edge that joins them; then its red cells, a triangle each
  function* tissue(plan) {
    const { cells: C, tris: T, reds: R } = FORMS.anchor(plan), nt = T.length / 6, nr = R.length / 8, A = lists(3 * (nt + nr)), { disc, wide: W } = FORMS.anchor(plan + '.look');
    const at = (L, i) => { const e = 8 * i; return { p: unit([L[e], L[e + 1], L[e + 2]]), u: L[e + 3] / 1e4, far: L[e + 4] / 1e4, turn: L[e + 5] / 100, tone: .001 + .99 * L[e + 6] / 100, f: L[e + 7] }; };
    const put = (i, k, e, uv, s) => { A['aC' + k][0].set([...e.p, e.turn], 4 * i); A['aT' + k][0].set([...uv, e.tone, s], 4 * i); };
    for (let t = 0; t < nt; t++) { if (t % 60 === 59) yield; const E = [0, 1, 2].map(k => at(C, T[6 * t + k])); for (let c = 0; c < 3; c++) { const i = 3 * t + (2 - c); A.position[0].set(E[c].p.map(x => x * E[c].far), 3 * i); E.forEach((e, k) => { put(i, k, e, [(e.f % 4 + .5) / 4, (Math.floor(e.f / 4) + .5) / 4], W / e.u); A.aW[0][3 * i + k] = T[6 * t + 3 + k] + (k === c ? .5 : 0); }); } }
    yield;
    // (a red cell's triangle stands round its field's disc)
    for (let r = 0; r < nr; r++) { const e = at(R, r), x = unit([e.p[2] + .01, 0, -e.p[0]]), y = [e.p[1] * x[2] - e.p[2] * x[1], e.p[2] * x[0] - e.p[0] * x[2], e.p[0] * x[1] - e.p[1] * x[0]], uv = [(e.f % 8 + .5) / 8, .75 + (Math.floor(e.f / 8) + .5) / 8], s = disc / (.16 * e.u); for (let c = 0; c < 3; c++) { const i = 3 * (nt + r) + (2 - c), a = 2.0944 * c, q = 2 * 1.32 * .16 * e.u; A.position[0].set(e.p.map((v, k) => (v + q * (Math.cos(a) * x[k] + Math.sin(a) * y[k])) * e.far), 3 * i); for (let k = 0; k < 3; k++) { put(i, k, e, uv, s); A.aW[0][3 * i + k] = 1000 + (k === c ? .5 : 0); } } }
    yield; return solid(A);
  }
  function* wall(L, tile) {
    if (L.plan) return yield* tissue(L.plan);
    const { P, T, gap } = ball(L.f), A = lists(3 * T.length), steep = Math.round(55 / L.seam);   // (hundredths, see VERT)
    const turn = P.map(() => (rnd() - .5) * 1.2), num = P.map(() => .001 + .99 * rnd()), jit = num.map(r => 1 + L.jit * (2 * (r * 29 % 1) - 1)), used = [], win = [], near = (2.2 * gap) ** 2;
    for (const [i, p] of P.entries()) {
      if (!L.isles) { win.push([rnd(), rnd(), num[i], 1 / tile]); continue; } if (i % 24 === 23) yield;
      let e = null, low = 9; for (const c of L.isles) { let q = rnd(); for (const [o, v] of used) if (o === c && (p[0] - v[0]) ** 2 + (p[1] - v[1]) ** 2 + (p[2] - v[2]) ** 2 < near) q += .7; if (q < low) { low = q; e = c; } } used.push([e, p]); win.push([e[0], e[1], e[3] + num[i], e[2] / (gap * L.full)]);
    }
    yield;
    const C4 = P.map((p, i) => [p[0], p[1], p[2], turn[i]]), at = P.map((p, i) => p.map(x => x * jit[i])), aC = [0, 1, 2].map(k => A['aC' + k][0]), aT = [0, 1, 2].map(k => A['aT' + k][0]);
    for (let t = 0; t < T.length; t++) { if (t % 80 === 79) yield; for (let c = 0; c < 3; c++) { const i = 3 * t + (2 - c); A.position[0].set(at[T[t][c]], 3 * i); for (let k = 0; k < 3; k++) { aC[k].set(C4[T[t][k]], 4 * i); aT[k].set(win[T[t][k]], 4 * i); A.aW[0][3 * i + k] = steep + (k === c ? .5 : 0); } } }
    yield; return solid(A);
  }
  const relief = name => { const t = FORMS.tex(name), im = t.image, a = new THREE.DataArrayTexture(new Uint8Array(im.data.buffer ? im.data : im.data), im.width, im.height, 1); a.format = THREE.RGBAFormat; a.type = THREE.UnsignedByteType; a.wrapS = a.wrapT = THREE.RepeatWrapping; a.minFilter = THREE.LinearMipmapLinearFilter; a.magFilter = THREE.LinearFilter; a.generateMipmaps = true; a.anisotropy = 4; a.name = 'form ' + name; a.needsUpdate = true; return a; };
  const grain = () => { for (const m of GL.sets.nucleus.mats) { const t = m.uniforms.uGrain && m.uniforms.uGrain.value; if (t && t.name === 'nucleus grain') return t; } throw new Error('around: the nucleus has no picture of its chromatin'); };
  const lin = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16) / 255), v4 = (a = [0, 0, 0], w = 0) => ({ value: new THREE.Vector4(...a, w) }), v3 = a => ({ value: new THREE.Vector3(...a) });   // (a colour as it shows)

  // ---- far off round the helix: the chain, bead against bead, in the hero's own pictures of it (sets/chromatin.js, dnaCards: one more draw, no program). Places in nanometres from the
  // focus; they come out of the deep small, and none passes near the eye or before the middle. Round you only
  const CHAINS = { z: [-7.3, -8.25], many: 20, r0: 6.5, beads: [6, 15], step: 10.6 };
  function* chains() {
    const N = CHAINS.many, B = [], items = [], D = [], q = new THREE.Quaternion(), M = new THREE.Matrix4(), V = v => new THREE.Vector3(...v), any = () => { const y = 2 * rnd() - 1, a = 6.2832 * rnd(), w = Math.sqrt(1 - y * y); return V([w * Math.cos(a), y, w * Math.sin(a)]); }, eye = V(E).normalize();
    for (let c = 0; c < N; c++) {
      yield; const Z0 = CHAINS.z[0] + (CHAINS.z[1] - CHAINS.z[0]) * (c + rnd()) / N; let d = null, best = -9; for (let k = 0; k < 40; k++) { const v = any(), e = v.dot(eye); if (e > .45 || e < -.86) continue; let m = 2; for (const [o, z] of D) if (Math.abs(z - Z0) < .6) m = Math.min(m, o.distanceTo(v)); if (m > best) { best = m; d = v; } } D.push([d, Z0]);
      const p = d.clone().multiplyScalar(CHAINS.r0 * dnaUnit(Z0) * (1 + .5 * rnd())), n = Math.round(CHAINS.beads[0] + (CHAINS.beads[1] - CHAINS.beads[0]) * rnd()), t = any().cross(d).normalize(), a = any().cross(t).normalize(), tone = .8 + .35 * rnd(), warm = rnd();
      for (let k = 0; k < n; k++) {
        t.add(any().multiplyScalar(.55)).normalize(); a.add(any().multiplyScalar(.5)).addScaledVector(t, -.8 * a.dot(t)).normalize(); p.addScaledVector(t, CHAINS.step * (.8 + .3 * rnd())).addScaledVector(a, (k % 2 ? 1 : -1) * 2.2);
        const x = t.clone().addScaledVector(a, -t.dot(a)).normalize(), hub = p.toArray(), from = Math.log10(2e-9 * p.length() / CHAINS.r0), till = dnaTill(hub, 6, DNA_DEEP); q.setFromRotationMatrix(M.makeBasis(x, a.clone().cross(x), a)); if (from > till) items.push([B.length, from, till]);
        B.push({ hub, face: q.toArray(), tint: [.60 + .16 * warm, .62, .80 - .08 * warm].map(v => v * tone * (.9 + .2 * rnd())) });
      }
    }
    const run = yield* dnaCards('around chains', items, { iPos: [4, i => [...B[i].hub, 1]], iQuat: [4, i => B[i].face], iTint: [4, i => [...B[i].tint, .5]], iWin: [2, (i, e) => [e[1], e[2]]] }, true); return { ...run, B, items };
  }

  // ---------------------------------------------------------------------------------------------------- the build --
  function* make() {
    group = new THREE.Group(); group.name = 'd3:around'; const maps = {}, list = [];
    for (const [i, [look, z]] of SHELLS.entries()) {
      const L = LOOK[look], fam = HOLES.findIndex(q => q.of.includes(look)), tile = L.wide ? Math.min(L.tile, Math.max(.75, L.wide / (13 * Math.pow(10, z) / 2))) : 0, geo = yield* wall(L, tile), map = L.map ? maps[L.map] || (maps[L.map] = relief(L.map)) : grain(); yield;
      // (its three colours lie on a curve: a + (b + c t) t)
      const [a, b, c] = L.hues.map(lin), B = a.map((x, k) => 4 * b[k] - 3 * x - c[k]), C = a.map((x, k) => 2 * x - 4 * b[k] + 2 * c[k]);
      const u = { uMap: { value: map }, uShell: v4(), uGlow: { value: 0 }, uHole: v4([0, 1, 0], 2), uLip: v4(lin(HOLES[fam].lip)), uOut: v4([0, 0, .20], -.04), uBrim: { value: 0 }, uSoft: { value: L.soft || 0 }, uDusk: v4(L.dusk ? lin(L.dusk).map(D3.uncurve) : undefined, L.dusk ? .65 : 0), uKeep: v3([L.mid, -9, L.bump]), uA: v3(a), uB: v3(B), uC: v3(C), uLight: v3([L.light[0], L.light[1], 0]), uAirs: v4([L.air[0], L.air[1], L.own], L.air[2]), uCut2: v4([L.own, 1 - L.own, L.seam], L.sharp) };
      const of = lip => D3.mat('soft', { geo, uniforms: u, vert: VERT, frag: FRAG(lip) }), plain = of(false), lip = look === HOLES[fam].of[HOLES[fam].of.length - 1] && HOLES[fam].sink ? of(true) : null;
      // (how its things meet; the liver's by the model's own numbers, which laid them)
      const N = L.plan ? FORMS.anchor(L.plan + '.look') : { bump: L.bump, slope: L.seam, hold: 0 }; if (L.plan) { u.uKeep.value.z = N.bump; u.uCut2.value.z = 0; } else u.uCut2.value.z = 1.45;
      for (const q of [plain, lip]) if (q) Object.assign(q.uniforms, { uSide: v4(L.plan ? [1, N.slope, .5 / L.jit] : [2, N.slope, 0], N.hold), uRise: { value: new THREE.Vector4(...(L.rise || [-1, 1, 0, 0])) }, uReach: { value: L.reach || .7 } });
      const m = new THREE.Mesh(geo, plain); m.name = `around ${look} ${z}`; m.frustumCulled = false; m.visible = false; m.renderOrder = i - 20 - 20 * fam; group.add(m); list.push({ m, u, L, look, z, fam, plain, lip }); yield;
    }
    beads = yield* chains(); group.add(beads.q); DIVE.root.add(group); made = list;
  }
  function build() { if (made) return false; run = run || make(); if (!diveGo(run)) return true; run = null; return false; }
  const mix = (a, b, k) => a + (b - a) * k, up = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); }, even = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x < .2 ? 3.125 * x * x : x > .8 ? 1 - 3.125 * (1 - x) * (1 - x) : 1.25 * x - .125; };   // (even: as fast all the way, but for a soft start and end)
  // a shell at Z: how far off (units), and over which height it shows
  const far = (s, Z) => SHUT * Math.pow(10, s.z - Z), cut = r => (r < MID[0] ? mix(1.02, TALL, up(R0, MID[0], r)) : r < SHUT ? mix(TALL, -.02, up(MID[1], SHUT, r)) : -1);
  // the liver's air (linear): how much of it stands in for the medium's round our cell. The first wall wears it, and what stands before that wall goes over into the same (sets/cells.js), or
  // the far cells would be dark slabs before a red wall
  const RED = lin(LOOK.liver.dusk).map(D3.uncurve), dusk = Z => .65 * up(FROM, FROM - .25, Z);
  function apply(Z) {
    if (!made) return; const on = Z < FROM && !DIVE.ar; group.visible = on; if (!on) return; let round = false;
    const dark = up(-6.82, -6.98, Z) * up(-7.34, -7.12, Z);   // (the nucleus's own ground goes into the dark there, sets/nucleus.js: what stands low behind it goes with it)
    const out = .30 * up(-4.95, -5.25, Z) + .16 * up(-5.25, -5.6, Z);   // (the liver from inside our cell: darker and softer, the longer you are in)
    HOLES.forEach((H, f) => {
      // (its opening, and through which one it is seen itself)
      const P = HOLES[f - 1], live = (!P || Z < P.z[0]) && Z > H.z[1], open = Z < H.z[0] ? H : null, seen = P && Z > P.z[1] ? P : null, turn = q => q.end * D2R * even(q.z[0], q.z[1], Z); let shut = -1; made.forEach((s, i) => { if (s.fam === f && Z < (SHUTS[s.look] ? SHUTS[s.look][1] : s.z)) shut = i; });
      made.forEach((s, i) => {
        if (s.fam !== f) return; const r = far(s, Z), soft = SHUTS[s.look], v = s.m.visible = live && i >= shut && (soft ? Z < soft[0] : r > R0 * 1.03); if (!v) return; const u = s.u, near = up(30, 9, r), a = u.uAirs.value, away = open ? up(H.z[0] + .1, H.z[1] - .1, Z) : 0, q = open || seen;
        a.x = s.L.air[0] + s.L.air[3] * (.5 - near) + H.sink * away + .12 * up(-6.6, -6.9, Z) * up(-7.7, -7.3, Z); u.uShell.value.set(r, open ? -1 : cut(r), 1, ruler ? 1e3 : mix(12.6, 31, up(-6.5, -7.6, Z)));
        // (the liver: one wall, that comes a little slowly out of the lobules' light, and stands behind our cell's skin when that goes far off)
        if (s.look === 'liver') { const come = up(FROM, FROM - .25, Z); a.x += 1.3 * (1 - come) + out; u.uShell.value.z = mix(1, .86, come); if (!ruler) u.uShell.value.w = mix(12.6, 45, up(-5.2, -5.36, Z)); u.uDusk.value.w = dusk(Z); u.uGlow.value = DIVE.xr ? DUSK * (1 - up(FROM, FROM - .26, Z)) : 0; } else u.uShell.value.z = .86;
        if (soft) { const k = (Z - soft[0]) / (soft[1] - soft[0]); u.uKeep.value.x = 2; u.uCut2.value.w = k < 1 ? 1.2 : s.L.sharp; if (k < 1) u.uShell.value.y = 1.42 - 1.9 * k; if (!ruler) u.uShell.value.w = Z > CELL_WIN.to() ? 45 : 12.6; }   // (what stands high a little before what lies low)
        s.plain.depthWrite = ruler && u.uShell.value.y < 0; u.uOut.value.set(open ? 1 : seen ? -1 : 0, .30 + H.sink * away + .6 * dark, .20 + .25 * dark, -.04 + .1 * dark); u.uLight.value.z = .06 + .9 * up(.42, .92, away);
        u.uBrim.value = open ? Math.cos(turn(H)) : 0; u.uLip.value.w = open ? 1 / (u.uBrim.value - Math.cos(turn(H) + H.wide * Math.min(1, .25 + turn(H) / .9))) : 1; s.m.material = open && s.lip ? s.lip : s.plain; u.uHole.value.set(...(q ? q.axis : [0, 1, 0]), q ? turn(q) : 0);
      });
      if (shut >= 0 && live || seen) round = true;   // (a closed one: nothing further out is seen; or an old wall outside its opening and a new one in it)
    });
    if (round && DIVE.bg) DIVE.bg.visible = false;
    if (DIVE.xr) { beads.at(Z); beads.q.scale.setScalar(1 / dnaUnit(Z)); } else beads.q.visible = false;
  }
  function counts() { const o = { draws: 0, tris: 0, points: 0, segs: 0, glass: 0 }; if (made && group.visible) for (const s of made) if (s.m.visible) { o.draws++; if (s.u.uShell.value.y > 0 || s.m.material === s.lip) o.glass++; o.tris += s.m.geometry.attributes.position.count / 3; } if (made && group.visible && beads.q.visible) { o.draws++; o.tris += 2 * beads.q.geometry.instanceCount; } return o; }
  return { FROM, DUSK, CYTO, RED, dusk, files: ['around'], build, make, apply, counts, LOOK, SHELLS, HOLES, set ruler(v) { ruler = v; }, get chain() { return beads; }, get shells() { return made || []; }, get drawn() { return group && group.visible ? group.children.filter(o => o.visible) : []; }, get group() { return group; }, get mats() { return made ? [...made.flatMap(s => [s.plain, s.lip].filter(Boolean)), beads.q.material] : []; } };
})();
