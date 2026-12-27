// What the ways down the heart and the arm's muscle share (flesh.js): the two branches' own frames and ways, the beat that runs through every level, how a set of packages/muscle is hung into a
// branch at its true size, and the few numbers of that story its sets ask for. A file of helpers, not a set. (Where each number comes from: notes/ht_cell.md, notes/mu_cut.md)
const FLESH = (() => {
  const D = Math.PI / 180, smooth = x => { x = x < 0 ? 0 : x > 1 ? 1 : x; return x * x * (3 - 2 * x); };
  // the heart's rhythm in every level of its way: the giver's own curve at 62 beats a minute (0 rest, 1 drawn together); the arm's: a soft pull and let go, every 3.2 seconds
  const B = { c: 0, w: 0, a: 0, v: 0, s: 0, p: 0 };
  const heart = t => (SETS.heart && SETS.heart.curves ? SETS.heart.curves(B, t, 62) : B);
  const arm = t => { const x = (t / 3.2) % 1; return smooth(x / .16) * (1 - smooth((x - .34) / .34)); };
  const quat = (x, y, z, w) => [x, y, z, w], about = (ax, deg) => { const a = deg * D / 2, s = Math.sin(a); return [ax[0] * s, ax[1] * s, ax[2] * s, Math.cos(a)]; };
  const times = (a, b) => [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0], a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]];
  // a giver's set, hung so that a point of it lies where it should in the branch, at its true size, however large the giver draws it: inner: the matrix the giver gave its group; want: the one it should have
  // (in the level's own frame); the wrapper takes the difference
  const _i = typeof THREE !== 'undefined' ? new THREE.Matrix4() : null;
  const fitTo = (wrap, want, inner) => { wrap.matrixAutoUpdate = false; wrap.matrix.multiplyMatrices(want, _i.copy(inner).invert()); wrap.matrixWorldNeedsUpdate = true; };
  // packages/muscle's `head`, hung into a way: its closest look, .042 view units a nanometre, brought to its true size outside it. turns: how often the motor we watch has pulled (a turn: hold, swing, let go, reach)
  const U1 = .042;
  // (its proteins differ in their shaders only in how each finds its place: one text for all, and a number that says which. A headset needs a tenth of a second and more for each text. Null: one is not built as we know them: then each keeps its own)
  function oneText(M) {
    // (its parts by their own words: what stands before its head, the head, up to its first number of a colour, the place, up to its end, the end)
    const cut = t => { const u = t.indexOf('uniform vec3 uPal['), h = t.lastIndexOf('#ifdef attribute', u), e = t.indexOf('#endif', u), n = parseInt(t.slice(u + 18)); return u < 0 || h < 0 ? null : { a: t.slice(0, h), n, head: t.slice(t.indexOf(';', u) + 1, e).trim(), b: t.slice(e + 6) }; };
    const mats = [...new Set(M.map(m => m.material))], T = mats.map(m => { const c = cut(m.vertexShader), b = c && c.b, has = w => { const i = b.indexOf(w); return i < 0 ? -1e9 : i; }, p = b ? has('int pal = ') : -1, i = b ? has('vTx = vec3(0.0); ') + 17 : -1, j = b ? has(' vQt = q;') : -1, k = b ? has('vSpot = spotAt(p); }') + 20 : -1; return p > 0 && i > p && j > i && k > j ? Object.assign(c, { up: b.slice(0, p), on: b.slice(b.indexOf(';', p) + 1, i), place: b.slice(i, j), mid: b.slice(j, k), tail: b.slice(k) }) : null; });
    if (T.length < 2 || T.includes(null)) return null; const t0 = T[0], end = T.map(t => t.tail), low = Math.min(...end.map(s => s.length)); let e = 0; while (e < low && end.every(s => s[s.length - 1 - e] === end[0][end[0].length - 1 - e])) e++; e = end[0].length - (end[0].indexOf('\n', end[0].length - e) + 1 || end[0].length);
    const most = Math.max(...T.map(t => t.n)), own = s => s.split('vec3 bd;').join(''), heads = [...new Set(T.map(t => t.head))].join('\n'), all = {}; for (const m of mats) for (const k in m.uniforms) if (!all[k]) all[k] = m.uniforms[k];
    const one = `${t0.a}#ifdef attribute\nattribute vec4 aKind; uniform vec3 uPal[${most}]; uniform float uOne;\n${heads}\n#endif${t0.up}int pal = int(aKind.x + 0.5);${t0.on}vec3 bd = vec3(0.0); ` + T.map((t, i) => `${i ? 'else ' : ''}if (uOne < ${i}.5) { ${own(t.place)} }`).join(' ') + t0.mid + T.map((t, i) => [i, t.tail.slice(0, t.tail.length - e).trim()]).filter(x => x[1]).map(([i, s]) => ` if (uOne > ${(i - .5).toFixed(1)} && uOne < ${i}.5) { ${s} }`).join('') + '\n' + t0.tail.slice(t0.tail.length - e), f = cut(mats[0].fragmentShader), g = f ? f.a + f.b : mats[0].fragmentShader;
    mats.forEach((m, i) => { m.vertexShader = one; m.fragmentShader = g; for (const k in all) if (!m.uniforms[k]) m.uniforms[k] = all[k]; m.uniforms.uOne = { value: i }; const p = m.uniforms.uPal.value; while (p.length < most) p.push(p[0].clone()); m.needsUpdate = true; }); return mats.length;
  }
  function motor(K, set, name, mood, turns = t => t * .16) {
    // (of the giver's scene only the motor we watch, the thin thread it pulls and the thick one it stands on: all the others are FLESH.rods's, before, round and behind it. So it is always its closest look, and light)
    const { THREE } = K, was = set.update, kids = [...set.group.children], root = kids[0]; set.key = name; set.params = { trip_at: 0 }; set.labels = []; set.controls = []; set.anchors = { origin: [0, 0, 0] }; set.explore = () => ({}); set.cam = { default: [0, 0, 3.6, 0, 0, 0] }; set.mood = mood; delete set.stop;
    const L = TRIP.level(set, SETS[name].world), wrap = new THREE.Group(), inner = new THREE.Matrix4(), v = new THREE.Vector3(), S0 = { head_a: 1, head_turns: .1, head_all: 0, head_far: 0, head_mark: 0, head_near: 0, head_round: 0 }, hide = [], pts = new Set(), U = {}; L.g.add(wrap); for (const k of kids) wrap.add(k);
    // (its things in the order it makes them, known by what they carry: iQ0 the other heads; iN0 the necks, the first is ours; iR2 its own rods; the threads of the others share one shape of 14)
    let necks = 0, back = 0; root.traverse(m => {
      const u = m.material && m.material.uniforms, g = m.geometry && m.geometry.attributes; if (!u) return; for (const k of ['uHaze', 'uSpot', 'uSpotR', 'uGlowH', 'uTone', 'uHero']) if (u[k]) U[k] = u[k]; if (u.uPt) pts.add(u.uPt);
      if (m.isPoints || u.uLt || (u.uLine && !g.iB) || g.iQ0 || g.iR2 || g.iS2 || (g.iA && g.aKind) || (g.iN0 && necks++)) hide.push(m); if (m.at && m.max && !g.iN0 && !(g.iB2 && back++ < 2)) hide.push(m);
      if (u.uPal) for (const c of u.uPal.value) if (c.x > 2.6 * c.z && c.y > .45 * c.x && c.x > c.y * 1.2) c.set(...FX.lin('#6b4a36').map(x => 2 * x));
      if (g.iB2 && u.uPal) u.uPal.value.forEach((c, i) => c.set(...FX.lin(['#7a352b', '#74352a', '#6c2f25'][i % 3]).map(x => 3.4 * x)));     // (the thick thread our motor stands on, whose light the giver keeps low)
    });
    for (const m of hide) if (m.parent) m.parent.remove(m);     // (taken out, not only unseen: so no graphics program is made for them)
    { const P = []; root.traverse(m => { if (m.material && m.material.uniforms && m.material.uniforms.uPal && !P.includes(m)) P.push(m); }); oneText(P); }
    const haze = U.uHaze || { value: new THREE.Vector4() }, spot = U.uSpot || { value: new THREE.Vector4() };
    set.update = (S, t) => {
      if (!L.put(S)) return; L.g.visible = !S.aside; if (S.aside) return; set.mood = air(mood); const near = smooth((-7.15 - L.lw) / .4), n9 = turns(t); S0.head_turns = n9; S0.head_mark = smooth((-7.3 - L.lw) / .25) * smooth((n9 - Math.floor(n9)) / .12); was(S0, t); { const k = smooth((-7.10 - L.lw) / .25); if (U.uTone) U.uTone.value.w = k; if (U.uHero) U.uHero.value = .6 + 1.3 * k; }     // (it comes as one of the many, in their colours, and only then has the light. The marks: where one bead of the thin thread stood before the pull, and where it stands now)
      if (U.uGlowH) U.uGlowH.value = 0; haze.value.z = 60; haze.value.w = 61; haze.value.x = 9; spot.value.w = .60 - .45 * near;
      root.updateMatrix(); inner.copy(root.matrix); fitTo(wrap, _one, inner); const k1 = 1e-9 / L.w / U1;     // (k1: how much larger or smaller than it thinks it stands)
      for (const u of pts) for (const p of u.value) { v.set(p.x, p.y, p.z).applyMatrix4(wrap.matrix); v.multiplyScalar(L.k).applyQuaternion(L.g.quaternion).add(L.g.position); p.x = v.x; p.y = v.y; p.z = v.z; p.w /= k1 * k1; }
    };
    return set;
  }
  // (in place of the 80,000 places of its points of light: none)
  const dark = () => ({ p: new Float32Array(3), s: new Uint8Array(4), go: new Float32Array(1), stay: 1, back: 0 });
  // nothing near the face: in the picture's frame (+z to the viewer, the focus at 0) what stands up from the focus is pressed back, softly and in its order, so that nothing comes nearer than two thirds of the way (.9 m in a headset);
  // and what lies far to the side goes into the dusk. uPress: how much of the one, how much of the other, from and to how far out. For FX.solid's `last`
  const LOW = 'uniform vec4 uPress;\n', LOWED = '{ float h9 = vP.z - 0.25; if (h9 > 0.0) vP.z -= uPress.x * (h9 - 0.55 * (1.0 - exp(-h9 / 0.55))); vOn *= 1.0 - uPress.y * smoothstep(uPress.z, uPress.w, length(vP.xy)); } ';
  const _one = _i ? new THREE.Matrix4() : null;
  // the air round a level (a mood of FX's), as it should show. The way's own ruler, the set trip, is always there and has no mood, so half of every backdrop would be the engine's plain blue-black: as long as that is so
  // the air we ask for lies as far to the other side
  const PLAIN = { top: '#0e121b', low: '#090a0f', pool: '#2b3448' }, AIR = new Map(); let _bk = null;
  function air(m) {
    const T = typeof GL !== 'undefined' && GL.sets && GL.sets.trip; if (!T || T.mood || T.uA.value < .01) return m; let n = 0; for (const k in GL.sets) { const s = GL.sets[k]; if (s.mood && s.group.visible) n += s.uA.value; }
    n = Math.max(.3, Math.round(n * 20) / 20); let a = AIR.get(m); if (!a) AIR.set(m, a = {}); if (a[n]) return a[n];
    const back = _bk || (_bk = (() => { const u = v => { v = Math.min(v, .985); const a = 6.2 * (1 - v), b = .5 - 1.7 * v; return (-b + Math.sqrt(b * b + .24 * a * v)) / (2 * a); }; return h => [1, 3, 5].map(i => u(parseInt(h.slice(i, i + 2), 16) / 255)); })()), show = c => { c = Math.max(c, 0); const q = 6.2 * c; return c * (q + .5) / (c * (q + 1.7) + .06); };
    const of = q => { const t = back(q.top), l = back(q.low), p = back(q.pool); return [t, l, p.map((v, i) => Math.max(0, v - .5 * (t[i] + l[i])))]; }, A = of(m), B = of(PLAIN), X = A.map((c, j) => c.map((v, i) => Math.max(0, v + (v - B[j][i]) / n)));
    return a[n] = Object.assign({}, m, { top: X[0].map(show), low: X[1].map(show), pool: X[2].map((v, i) => show(v + .5 * (X[0][i] + X[1][i]))) });
  }
  // a skin that is as fine as the picture however close one is (t: FLESH.fur()): two looks at it, one twice as fine as the other, change over as one comes closer. px: a pixel in q's own measure. For a skin seen from very near
  const FUR = 'vec4 flFur(sampler2D t, vec2 q, float px) { float o = log2(max(px, 1e-7) * 240.0), f = floor(o), e = o - f; return mix(textureLod(t, q * exp2(-f), 1.1 + e), textureLod(t, q * exp2(-f - 1.0) + 0.37, 0.1 + e), e); }\n';
  // a second material for the triangles that never drop a pixel: the first one's numbers and its card's state, without the lines (`lines`) that may. While a shader holds a `discard`, a headset's chip works out every layer in full, whatever
  // hides it: the net of the heart's cells cost half a frame so (Quest 3, 27 December 2026)
  const whole = (set, m, lines) => {
    const f = lines.reduce((f, l) => { const a = f.split(l); if (a.length < 2) throw new Error('FLESH.whole: not in the shader: ' + l.slice(0, 60)); return a.join(''); }, m.fragmentShader), n = new THREE.ShaderMaterial({ name: m.name, defines: m.defines, uniforms: m.uniforms, vertexShader: m.vertexShader, fragmentShader: f });
    for (const k of ['transparent', 'blending', 'blendSrc', 'blendDst', 'blendEquation', 'blendSrcAlpha', 'blendDstAlpha', 'blendEquationAlpha', 'depthWrite', 'depthTest', 'toneMapped', 'side']) Object.defineProperty(n, k, { configurable: true, enumerable: true, get: () => m[k], set() {} });
    if (set.mats) set.mats.push(n); return n;
  };
  // the same corners with a part of the triangles: from, many (in triangles)
  const part = (g, index, from, many) => { const h = new THREE.BufferGeometry(); for (const k in g.attributes) h.setAttribute(k, g.attributes[k]); h.setIndex(index); h.setDrawRange(3 * from, 3 * many); h.boundingSphere = g.boundingSphere; h.name = g.name; h.userData = g.userData; return h; };
  return { FUR, D, smooth, heart, arm, quat, about, times, fitTo, motor, dark, air, whole, part, LOW, LOWED };
})();
// the heart's way. roll: how far the wall's fibres are turned from the branch's x (degrees; reckoned from the giver's focus and its turn in the chest). deep: how far under the skin the last sheet's cells lie (m).
// open: the window torn into our own cell, in its own frame (x along it, z out of the wall, um, the giver's `tis`): middle, half axes; at: where the fall ends, on one rod of its muscle
const HT = (() => {
  const roll = 17.797, deep = 2.6e-3, open = [-20.5, -2.25, 27, 7.9], slant = .11, mline = -20, fall = [mline - .28, -2.9, 5.6], c = Math.cos(roll * FLESH.D), s = Math.sin(roll * FLESH.D);
  const place = (x, y, z) => [(x * c - y * s) * 1e-6, (x * s + y * c) * 1e-6, z * 1e-6 - deep];
  // how far outside the window's torn edge a place of the skin is (um; under 0: open)
  const TEAR = `float htTear(vec2 p, vec4 o) { vec2 q = p - o.xy; q.y -= ${slant.toFixed(3)} * q.x; float a = atan(q.y / o.w, q.x / o.z), r = length(q / o.zw), e = 1.0 + 0.07 * sin(a * 5.0 + 1.3) + 0.05 * sin(a * 11.0 + 0.4) + 0.025 * sin(a * 23.0 + 2.0); return (r - e) * o.w; }
`;
  // the squeeze of a cell with the beat: along it and across it, about the fall's end: a sarcomere 2.2 um long at rest and 1.8 drawn together (its bulk kept)
  const beat = (t, lw = -9) => { const c = FLESH.heart(t).c, g = FLESH.smooth((-3.5 - lw) / .7), c2 = c * (1 - .9 * FLESH.smooth((-5.9 - lw) / .8)), x = (1 - .07 * c) * (1 - g) + (1.1 - .2 * c2) * g; return [x, 1 / Math.sqrt(x)]; }, mood = { top: '#34140f', low: '#2b0f0b', pool: '#5a271c', size: 1.5, up: .04 };
  // among the motors time runs slower: one pull every fourth beat (packages/muscle's turn: it pulls from .25 to .55 of one), and it begins with that beat; the thin threads go with it, 12 nm a stroke. act: how many of the motors hold
  let t0 = null; const T0 = 60 / 62, start = () => { if (t0 !== null) return t0; let b = 0, was = FLESH.heart(0).c; t0 = 0; for (let i = 1; i <= 200; i++) { const c = FLESH.heart(i / 200 * T0).c; if (c - was > b) { b = c - was; t0 = i / 200 * T0; } was = c; } t0 -= .06; return t0; };
  const turns = t => { const x = (t - start()) / (4 * T0) + 400, n = Math.floor(x), f = x - n; return n + .27 + .55 * f + .45 * FLESH.smooth(f / .46); }, glide = t => 12.0 * turns(t), act = t => FLESH.heart(t).c;
  // (among the threads the dusk is darker: there the one motor glows)
  const night = { top: '#270e0b', low: '#1e0a08', pool: '#45201a', size: 1.4, up: .04 };
  const cave = { top: '#2b0f0b', low: '#260c09', pool: '#35130e', size: 1.5, up: .04 };     // (between the cells and in one: a warm dark red, never black: one stands inside a wall of muscle)
  return { cave, roll, deep, open, fall, mline, place, TEAR, beat, mood, night, turns, glide, act };
})();
// the arm's way: its own dusk, red and wet; where the fall ends in the cut (mm: models/mu_cut.py says it, prep checks it), which way the fibre lies there and which way is out of it; a sarcomere at rest (mm); the
// soft pull that runs through every level, about the fall's end: the whole muscle 3 % shorter, a fibre 14 % (2.6 um to 2.24). place: from the frame of the fibre's inside (um, x along it, the skin 1.75 over the fall) into the
// branch's (m); q: how that frame is turned in it
const MU = (() => {
  const fall = [2.3195, -4.6314, -5.9817], axis = [-.0024, .9989, -.0461], out = [.0175, .0462, .9988], sarc = .0026, mood = { top: '#381611', low: '#2d100c', pool: '#602a1f', size: 1.5, up: .05 }, night = { top: '#290f0c', low: '#200b08', pool: '#4a2119', size: 1.4, up: .04 };
  const beat = (t, lw = -9) => { const c = FLESH.arm(t), x = 1 - c * (.03 + .11 * FLESH.smooth((-2.2 - lw) / 1.0)) * (1 - .55 * FLESH.smooth((-5.9 - lw) / .8)); return [x, 1 / Math.sqrt(x)]; };
  const X = axis, Z = out, Y = [Z[1] * X[2] - Z[2] * X[1], Z[2] * X[0] - Z[0] * X[2], Z[0] * X[1] - Z[1] * X[0]], w = Math.sqrt(Math.max(0, 1 + X[0] + Y[1] + Z[2])) / 2, q = [(Y[2] - Z[1]) / (4 * w), (Z[0] - X[2]) / (4 * w), (X[1] - Y[0]) / (4 * w), w];
  const place = (x, y, z) => { const a = x - HT.fall[0], b = y - HT.fall[1], c = z - HT.fall[2] - 1.75; return [0, 1, 2].map(i => fall[i] * 1e-3 + (X[i] * a + Y[i] * b + Z[i] * c) * 1e-6); };
  // one stroke a pull, and the thin threads go with it, 12 nm a stroke
  const turns = t => { const x = t / 3.2 + 400, n = Math.floor(x), f = x - n; return n + .27 + .55 * f + .45 * FLESH.smooth(f / .30); }, glide = t => 12.0 * turns(t), act = t => FLESH.arm(t);
  // a fibre's skin: its bands come through it, its nuclei lie flat under it (nuc: how much of one is here). at: round it and along it, mm; px: a pixel, mm
  const SKIN = `
void muFibre(vec2 at, float px, float chance, float nuc, vec3 N, vec3 T, vec3 ax, vec3 V, inout vec3 col, inout vec3 n, inout float rough) {
  vec4 t = texture2D(uTile, at * 3.0 + chance), t2 = texture2D(uTile, vec2(at.y * 1.1 + chance, at.x * 9.0)), t3 = texture2D(uTile, vec2(at.y * 13.0 + chance, at.x * 37.0)); float k2 = 1.0 - smoothstep(0.0004, 0.0020, px), k1 = 1.0 - smoothstep(0.0012, 0.0060, px);
  vec3 c = mix(vec3(0.225, 0.014, 0.014), vec3(0.420, 0.056, 0.042), clamp(chance * 0.7 + 0.5 * t.a - 0.05, 0.0, 1.0)) * (0.80 + 0.40 * smoothstep(0.3, 0.7, t2.b)) * (1.0 + 0.30 * k2 * (t3.b - 0.5)); c = mix(c, vec3(0.500, 0.130, 0.100), 0.34 * smoothstep(0.62, 0.90, fract(chance * 7.3)));     // (now and then a paler one)
  { float r9 = 1.0 - clamp(dot(N, V), 0.0, 1.0); c += vec3(0.170, 0.022, 0.016) * r9 * r9; }     // (light that goes in at its side glows in it)
  // (its bands: each rod a little out of step with the next, some of them faint)
  float lane = at.x * 900.0 + 1.3 * (t.a - 0.5), l0 = floor(lane), step9 = fract(sin(l0 * 12.99 + chance * 40.0) * 437.5) - 0.5; float s = at.y / ${sarc.toFixed(4)} + 1.1 * (t.a - 0.5) + 0.26 * step9 * k2, on9 = (1.0 - smoothstep(0.0007, 0.0014, px)) * (0.55 + 0.55 * t.a), f = abs(fract(s) - 0.5) * 2.0, a9 = clamp(px / ${sarc.toFixed(4)} * 2.0, 0.10, 0.5), dark = smoothstep(0.38 - a9, 0.38 + a9, 1.0 - f), z = smoothstep(0.06 + a9, 0.0, 1.0 - f);
  col = mix(c, mix(c * vec3(1.30, 1.9, 1.9), c * 0.74, dark) * (1.0 - 0.35 * z), on9 * 0.85); n = N + T * ((t2.b - 0.5) * 0.45 * k1 + (t3.b - 0.5) * 0.45 * k2) + ax * ((dark - 0.5) * 0.14 * on9 + (t3.a - 0.5) * 0.12 * k2); rough = 0.38;
  col = mix(col, vec3(0.52, 0.29, 0.24), 0.07 * k2 * smoothstep(0.45, 0.80, t3.r) + 0.10 * smoothstep(0.55, 0.80, t2.a)); col = mix(col, mix(vec3(0.150, 0.060, 0.075), vec3(0.300, 0.150, 0.165), t3.a), 0.66 * smoothstep(0.35, 0.75, nuc));
  n = normalize(mix(n, N, 0.85 * (1.0 - smoothstep(0.10, 0.50, dot(N, V)))));     // (seen from the side it is smooth: no glints between two fibres)
}
`;
  // where the nerve ends on the same fibre, in its frame (um along it, across it, out of it, from the fall's end on its skin; how round the fibre is there), and how packages/muscle's ending is turned: its x along the fibre,
  // its y out of it, so that its cut looks to the right
  const gap = { at: [64, 0, 0], r: 30 }, gapAt = () => { const [a, b, c] = gap.at; return place(HT.fall[0] + a, HT.fall[1] + b, HT.fall[2] + 1.75 + c); }, h = Math.SQRT1_2, gapQ = FLESH.times(q, [h, 0, 0, h]);
  return { fall, axis, out, sarc, mood, night, beat, q, place, turns, glide, act, gap, gapAt, gapQ, SKIN };
})();
