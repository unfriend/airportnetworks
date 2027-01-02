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
  // our motor's one pull, again and again: it swings, holds on, lets go; then the muscle eases, the thread slides back to where it was, and the motor takes hold of the same bead again. x: 0 to 1 of a turn, 0: it begins to swing. Gives the
  // giver's own turn (1 to 2: the middle one of its three, straight before us): .25 to .55 the swing and the hold, to .66 it lets go, to 1 it reaches back. slide(x): how far the thread has come, nm (the giver's swing: 8.4)
  const pull = x => { x -= Math.floor(x); const p = x < .10 ? .25 + .27 * x / .10 : x < .54 ? .52 + .03 * (x - .10) / .44 : x < .88 ? .55 + .45 * (x - .54) / .34 : (x - .88) / .12 * .25; return 1 + Math.min(p, .9999); }, PULL = 8.4;
  const spring = x => (x <= 0 ? 0 : x >= 1 ? 1 : 1 - Math.exp(-5.2 * x) * (Math.cos(6.2 * x) + .55 * Math.sin(6.2 * x)) * (1 - smooth(3 * x - 2))), slide = n => { const p = n - Math.floor(n); return PULL * spring((p - .25) / .3) * (1 - smooth((p - .68) / .26)); };
  // a mesh of a giver's file, its bumps smoothed away (each corner drawn to the middle of those round it, a few times over): for the pale shell of the motor and for the many heads (flesh_near.js). Its places and its slopes are worked out beside the page (FLESH.beside), once: soft(file, mesh, level, ms) -> it, or null while it is still at work
  const softs = {}, soft = (file, mesh, level, ms = 1e9) => { const k = [file, mesh, level].join(), u = softs[k] || (softs[k] = { job: FLESH.beside('flesh/soft ' + k, () => softly(file, mesh, level)), got: null }); if (u.got) return u.got; const r = u.job(ms); if (!r) return null;
    const G = MODELS.geo(file, mesh, level), g = new THREE.BufferGeometry(); for (const k in G.attributes) g.setAttribute(k, G.attributes[k]); g.setAttribute('position', new THREE.BufferAttribute(r.pos, 3, true)); g.setAttribute('aN', new THREE.BufferAttribute(r.nor, 2, true)); g.setIndex(G.index); g.userData = G.userData; g.boundingSphere = G.boundingSphere; return u.got = g; };
  function* softly(file, mesh, level) {
    const G = MODELS.geo(file, mesh, level), A = G.attributes, I = G.index.array, n = A.position.count, p0 = A.position.array, key = new Map(), id = new Int32Array(n), P = []; for (let i = 0; i < n; i++) { if (i % 1500 === 1499) yield; const k = p0[3 * i] + ',' + p0[3 * i + 1] + ',' + p0[3 * i + 2]; if (!key.has(k)) { key.set(k, P.length / 3); P.push(p0[3 * i], p0[3 * i + 1], p0[3 * i + 2]); } id[i] = key.get(k); } yield;
    const m = P.length / 3, by = Array.from({ length: m }, () => new Set()), box = G.userData.box; for (let t = 0; t < I.length; t += 3) for (let k = 0; k < 3; k++) { if (k === 0 && t % 4500 === 0) yield; const a = id[I[t + k]], b = id[I[t + (k + 1) % 3]]; if (a !== b) { by[a].add(b); by[b].add(a); } } let Q = Float64Array.from(P);
    for (let r = 0; r < 7; r++) { const W = new Float64Array(Q.length), f = r % 2 ? -.40 : .55; for (let i = 0; i < m; i++) for (let c = 0; c < 3; c++) { let s = 0; for (const j of by[i]) s += Q[3 * j + c]; W[3 * i + c] = Q[3 * i + c] + f * ((by[i].size ? s / by[i].size : Q[3 * i + c]) - Q[3 * i + c]); } Q = W; yield; }
    const N = new Float64Array(3 * m), real = i => [0, 1, 2].map(c => Q[3 * i + c] * box[1][c]); for (let t = 0; t < I.length; t += 3) { if (t % 4500 === 0) yield; const [a, b, c] = [0, 1, 2].map(k => id[I[t + k]]), A0 = real(a), B0 = real(b), C0 = real(c), u = B0.map((v, i) => v - A0[i]), w = C0.map((v, i) => v - A0[i]), q = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]]; for (const k of [a, b, c]) for (let i = 0; i < 3; i++) N[3 * k + i] += q[i]; }
    const pos = p0.slice(), nor = A.aN.array.slice(), top = nor instanceof Int8Array ? 127 : 32767; for (let i = 0; i < n; i++) { const k = id[i]; for (let c = 0; c < 3; c++) pos[3 * i + c] = Math.max(0, Math.min(65535, Math.round(Q[3 * k + c]))); let [a, b, c] = [N[3 * k], N[3 * k + 1], N[3 * k + 2]]; const l = Math.abs(a) + Math.abs(b) + Math.abs(c) || 1; a /= l; b /= l; if (c < 0) { const q = (1 - Math.abs(b)) * (a >= 0 ? 1 : -1); b = (1 - Math.abs(a)) * (b >= 0 ? 1 : -1); a = q; } nor[2 * i] = Math.round(top * a); nor[2 * i + 1] = Math.round(top * b); }
    return { pos, nor };
  }
  // the two cords on the thin thread, near by: the giver has 1,200 faces for each, 38 nm long, and at the end of both ways they stood there as crumpled foil. Each face in four, then the whole drawn smooth (there and back, so that it keeps its thickness); the knots, and every other net, stay as they are. Once, beside the page: cord(ms) -> what is to be put into the net, or null
  let corded = null; const cord = (ms = 1e9) => { if (!corded) corded = { job: FLESH.beside('flesh/cord', cordly), got: null }; return corded.got || (corded.got = corded.job(ms)); };
  function* cordly() {
    const G = MODELS.geo('head', 'cord', 0), A = G.attributes, I = G.index.array, n = A.position.count, kind = A.aKind, names = ['aCol', 'aBake', 'aDir', 'aKind'], box = G.userData.box, p0 = A.position.array, mine = i => kind.array[kind.itemSize * i] < 2, more = [], id = [], weld = new Map(), P = [], halves = new Map();
    for (let i = 0; i < n; i++) { if (!mine(i)) { id.push(-1); continue; } const k = p0[3 * i] + ',' + p0[3 * i + 1] + ',' + p0[3 * i + 2]; if (!weld.has(k)) { weld.set(k, P.length / 3); P.push(p0[3 * i], p0[3 * i + 1], p0[3 * i + 2]); } id.push(weld.get(k)); } yield;
    // (a half-way corner: of the two corners of the net, and of the two places they stand at, which several corners may share)
    const half = (a, b) => { if (a > b) [a, b] = [b, a]; const k = a * n + b; let m = halves.get(k); if (m === undefined) { m = n + more.length; more.push([a, b]); halves.set(k, m); let [u, v] = [id[a], id[b]]; if (u > v) [u, v] = [v, u]; const w = 'm' + u + ',' + v; if (!weld.has(w)) { weld.set(w, P.length / 3); for (let c = 0; c < 3; c++) P.push((P[3 * u + c] + P[3 * v + c]) / 2); } id.push(weld.get(w)); } return m; }, T = [], rest = [];
    for (let t = 0; t < I.length; t += 3) { const [a, b, c] = [I[t], I[t + 1], I[t + 2]]; if (!mine(a)) { rest.push(a, b, c); continue; } const x = half(a, b), y = half(b, c), z = half(c, a); T.push(a, x, z, x, b, y, z, y, c, x, y, z); } yield;
    const m = P.length / 3, by = Array.from({ length: m }, () => new Set()); for (let t = 0; t < T.length; t += 3) for (let k = 0; k < 3; k++) { const a = id[T[t + k]], b = id[T[t + (k + 1) % 3]]; if (a !== b) { by[a].add(b); by[b].add(a); } } yield;
    const at = new Uint32Array(m + 1), to = []; by.forEach((q, i) => { to.push(...q); at[i + 1] = to.length; }); let Q = Float64Array.from(P), W = new Float64Array(Q.length);
    for (let r = 0; r < 44; r++) { const f = r % 2 ? -.53 : .50; for (let i = 0; i < m; i++) { const d = at[i + 1] - at[i]; for (let c = 0; c < 3; c++) { let q = 0; for (let j = at[i]; j < at[i + 1]; j++) q += Q[3 * to[j] + c]; W[3 * i + c] = d ? Q[3 * i + c] + f * (q / d - Q[3 * i + c]) : Q[3 * i + c]; } } [Q, W] = [W, Q]; if (r % 8 === 7) yield; }
    const N = new Float64Array(3 * m); for (let t = 0; t < T.length; t += 3) { const q = [0, 1, 2].map(k => id[T[t + k]]), v = (k, c) => (Q[3 * q[k] + c] - Q[3 * q[0] + c]) * box[1][c], [ux, uy, uz] = [0, 1, 2].map(c => v(1, c)), [wx, wy, wz] = [0, 1, 2].map(c => v(2, c)); for (const k of q) { N[3 * k] += uy * wz - uz * wy; N[3 * k + 1] += uz * wx - ux * wz; N[3 * k + 2] += ux * wy - uy * wx; } } yield;
    const all = n + more.length, out = { index: Uint16Array.from(rest.concat(T)) }, top = A.aN.array instanceof Int8Array ? 127 : 32767, pos = out.position = new Uint16Array(3 * all), nor = out.aN = new A.aN.array.constructor(2 * all); pos.set(p0); nor.set(A.aN.array);
    for (const k of names) { const a = k === 'aDir' ? MODELS.arr('head', 'dir_cord_0') : A[k].array, w = k === 'aDir' ? 4 : A[k].itemSize, o = out[k] = new a.constructor(w * all); o.set(a); more.forEach(([x, y], j) => { for (let c = 0; c < w; c++) o[w * (n + j) + c] = k === 'aKind' ? a[w * x + c] : Math.round((a[w * x + c] + a[w * y + c]) / 2); }); }
    for (let i = 0; i < all; i++) { const k = id[i]; if (k < 0) continue; for (let c = 0; c < 3; c++) pos[3 * i + c] = Math.max(0, Math.min(65535, Math.round(Q[3 * k + c]))); let [a, b, c] = [N[3 * k], N[3 * k + 1], N[3 * k + 2]]; const l = Math.abs(a) + Math.abs(b) + Math.abs(c) || 1; a /= l; b /= l; if (c < 0) { const q = (1 - Math.abs(b)) * (a >= 0 ? 1 : -1); b = (1 - Math.abs(a)) * (b >= 0 ? 1 : -1); a = q; } nor[2 * i] = Math.round(top * a); nor[2 * i + 1] = Math.round(top * b); }
    return out;
  }
  /*cut*/ function motor(K, set, name, mood, turns) {
    // (of the giver's scene only the motor we watch and the thin thread it pulls: all the others, and the thick thread it stands on, are FLESH.rods's, before, round and behind it. So it is always its closest look, and light)
    const { THREE } = K, was = set.update, kids = [...set.group.children], root = kids[0]; set.key = name; set.params = { trip_at: 0 }; set.labels = []; set.controls = []; set.anchors = { origin: [0, 0, 0] }; set.explore = () => ({}); set.cam = { default: [0, 0, 3.6, 0, 0, 0] }; set.mood = mood; delete set.stop;
    const L = TRIP.level(set, SETS[name].world), wrap = new THREE.Group(), inner = new THREE.Matrix4(), v = new THREE.Vector3(), S0 = { head_a: 1, head_turns: .1, head_all: 0, head_far: 0, head_mark: 0, head_near: 0, head_round: 0 }, hide = [], pts = new Set(), U = {}; L.g.add(wrap); for (const k of kids) wrap.add(k);
    // (its things in the order it makes them, known by what they carry: iQ0 the other heads; iN0 the necks, the first is ours; iR2 its own rods; the threads of the others share one shape of 14)
    let necks = 0, hero = null; root.traverse(m => {
      const u = m.material && m.material.uniforms, g = m.geometry && m.geometry.attributes; if (!u) return; for (const k of ['uHaze', 'uSpot', 'uSpotR', 'uGlowH', 'uTone', 'uHero']) if (u[k]) U[k] = u[k]; if (u.uPt) pts.add(u.uPt);
      if (m.isPoints || u.uLt || (u.uLine && !g.iB) || g.iQ0 || g.iR2 || g.iS2 || (g.iN0 && necks++)) hide.push(m); if (m.at && m.max && !g.iN0) hide.push(m); if (u.uHero && u.uBone && !g.iN0) hero = m;
      if (u.uPal) for (const c of u.uPal.value) if (c.x > 2.6 * c.z && c.y > .45 * c.x && c.x > c.y * 1.2) c.set(...FX.lin('#6b4a36').map(x => 2 * x));
      // (the thin thread in the colour thin threads have in every picture before; the two cords round it, whose place on the thread decides whether a motor may take hold, pale gold)
      if (u.uFil && u.uPal) { const two = u.uPal.value.length < 3; u.uPal.value.forEach((c, i) => (two ? c.set(.80 * (i ? .84 : 1.06), 1.08 * (i ? .84 : 1.06), 1.50 * (i ? .84 : 1.06)) : i < 2 ? c.set(1.16, .95, .58) : c.set(.62, .50, .66))); }
    });
    root.traverse(m => { const g = m.geometry; if (!g || !g.attributes.aKind || !g.attributes.iA || g.instanceCount !== 2) return; const c = cord(); for (const k in c) { if (k === 'index') g.setIndex(new THREE.BufferAttribute(c.index, 1)); else { const a = g.attributes[k]; g.setAttribute(k, new THREE.BufferAttribute(c[k], a.itemSize, a.normalized)); } } });   // (the cords nearest to us)
    for (const m of hide) if (m.parent) m.parent.remove(m);     // (taken out, not only unseen: so no graphics program is made for them)
    { const P = []; root.traverse(m => { if (m.material && m.material.uniforms && m.material.uniforms.uPal && !P.includes(m)) P.push(m); }); oneText(P); }
    // (its shape before the pull stood here once more, half clear: on the headset a heap of glass boxes. The two marks say how far it swings)
    const haze = U.uHaze || { value: new THREE.Vector4() }, spot = U.uSpot || { value: new THREE.Vector4() };
    set.update = (S, t) => {
      if (!L.put(S)) return; L.g.visible = !S.aside; if (S.aside) return; set.mood = air(mood); const near = smooth((-7.15 - L.lw) / .4), n9 = turns(t); S0.head_turns = n9; S0.head_mark = smooth((-7.3 - L.lw) / .25); was(S0, t); { const k = smooth((-7.10 - L.lw) / .25); if (U.uTone) U.uTone.value.w = k; if (U.uHero) U.uHero.value = .6 + 1.3 * k; }     // (it comes as one of the many, in their colours, and only then has the light. The marks: where one bead of the thin thread stood before the pull, and where it stands now)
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
  // one colour for each kind of thing, whatever the width and whichever of the two ways (light as the card reckons it): the dark band and the thick threads it is made of; the pale band and the thin ones; the disc and the middle line; the calcium
  // store; the skin's own tubes; the power plants, their folds; the motors. (Our colours: none of these has one of its own that an eye could see, but the power plants, which are brownish)
  const rgb = (...v) => `vec3(${v.map(x => x.toFixed(3)).join(', ')})`, INK = { dark: rgb(.265, .056, .074), mid: rgb(.375, .110, .130), pale: rgb(.560, .355, .368), disc: rgb(.062, .014, .080), line: rgb(.130, .020, .062), tie: rgb(.330, .105, .200), thick: rgb(.270, .028, .040), thin: rgb(.420, .560, .780), cord: rgb(.640, .470, .180), store: rgb(.225, .290, .232), tube: rgb(.500, .420, .300), power: [rgb(.092, .046, .042), rgb(.188, .102, .080)], fold: rgb(.350, .225, .165), head: [rgb(.300, .112, .066), rgb(.350, .142, .082), rgb(.330, .225, .150)] };
  return { pull, slide, INK, FUR, D, smooth, heart, arm, quat, about, times, fitTo, motor, soft, cord, dark, air, whole, part, LOW, LOWED };
})();
// the heart's way. roll: how far the wall's fibres are turned from the branch's x (degrees; reckoned from the giver's focus and its turn in the chest). deep: how far under the skin the last sheet's cells lie (m).
// open: the window torn into our own cell, in its own frame (x along it, z out of the wall, um, the giver's `tis`): middle, half axes; at: where the fall ends, on one rod of its muscle
const HT = (() => {
  const roll = 17.797, deep = 2.6e-3, open = [-20.5, -2.25, 27, 7.9], slant = .11, mline = -20, fall = [mline - .28, -2.9, 5.6], c = Math.cos(roll * FLESH.D), s = Math.sin(roll * FLESH.D);
  const place = (x, y, z) => [(x * c - y * s) * 1e-6, (x * s + y * c) * 1e-6, z * 1e-6 - deep];
  // how far outside the window's torn edge a place of the skin is (um; under 0: open)
  const TEAR = `highp float htTear(highp vec2 p, highp vec4 o) { highp vec2 q = p - o.xy; q.y -= ${slant.toFixed(3)} * q.x; highp float r = length(q / o.zw), h = max(1.8, 0.16 * o.w); if ((r - 1.145) * o.w > h) return (r - 1.145) * o.w; if ((0.855 - r) * o.w > h) return (r - 0.855) * o.w; highp float a = atan(q.y / o.w, q.x / o.z), e = 1.0 + 0.07 * sin(a * 5.0 + 1.3) + 0.05 * sin(a * 11.0 + 0.4) + 0.025 * sin(a * 23.0 + 2.0); return (r - e) * o.w; }
`;
  // the squeeze of a cell with the beat: along it and across it, about the fall's end: a sarcomere 2.2 um long at rest and 1.8 drawn together (its bulk kept)
  // (wave: with the cells' network on, the muscle draws together once for each wave that runs through it, after it: sets/net_beat.js. on: how much of that there is, from: when it began)
  const wave = { on: 0, from: 0, pull(t) { const B = NETMAP.BEAT, x = (Math.max(0, t - wave.from) / B.every % 1) * B.every; return FLESH.smooth((x - B.pull[0]) / .5) * (1 - FLESH.smooth((x - B.pull[1]) / 1.1)); } };
  // (still: how far it stands still, 0 to 1: on the way to the seam between two cells, which one would lose sight of; the wing's params set it)
  const beat = (t, lw = -9) => { const c = (FLESH.heart(t).c * (1 - wave.on) + (wave.on > 0 ? wave.pull(t) * wave.on : 0)) * (1 - API.still), g = FLESH.smooth((-3.5 - lw) / .7), s = FLESH.smooth((-5.1 - lw) / .4), c2 = (c * (1 - s) + slow(t) * (1 - API.still) * s) * (1 - FLESH.smooth((-6.25 - lw) / .5)), x = (1 - .07 * c) * (1 - g) + (1.1 - .2 * c2) * g; return [x, 1 / Math.sqrt(x)]; }, mood = { top: '#241012', low: '#1a0a0d', pool: '#46221f', size: 1.5, up: .04 };
  // among the motors time runs slower: one pull every fourth beat, and it begins with that beat; the thin threads go with it and, as the muscle eases, back again (FLESH.pull). act: how many of the motors hold
  let t0 = null; const T0 = 60 / 62, start = () => { if (t0 !== null) return t0; let b = 0, was = FLESH.heart(0).c; t0 = 0; for (let i = 1; i <= 200; i++) { const c = FLESH.heart(i / 200 * T0).c; if (c - was > b) { b = c - was; t0 = i / 200 * T0; } was = c; } t0 -= .06; return t0; };
  // (slow: at one pulling piece, too, time runs slower: one long pull every fourth beat, so that the eye can follow what slides and what stays)
  const slow = t => { let x = (t - start()) / (4 * T0) + 400; x -= Math.floor(x); return FLESH.smooth(x / .28) * (1 - FLESH.smooth((x - .50) / .32)); };
  const turns = t => FLESH.pull((t - start()) / (4 * T0) + 400), glide = t => FLESH.slide(turns(t)), act = t => FLESH.heart(t).c;
  // (among the threads the dusk is darker: there the one motor glows)
  const night = { top: '#140a13', low: '#0e070e', pool: '#2c1626', size: 1.4, up: .04 };
  const cave = { top: '#1d0b10', low: '#160810', pool: '#2e111b', size: 1.5, up: .04 };     // (between the cells and in one: a dark plum, never black, and cooler than the meat, so that this stands out from it)
  // the seam that is torn open beside our cell (joint 3 of data/ht_joints.bin, in the cell under ours): where the corner of models/ht_seam.py lies, in our cell's frame at rest (so 1.1 times as far off along the cells as it is in the mesh), and how it is turned
  const SEAM = [-7.6, -22.6, 4.75], seam = { at: place(...SEAM), q: FLESH.about([0, 0, 1], roll), lie: SEAM };
  const API = { cave, roll, deep, open, fall, mline, place, TEAR, beat, mood, night, turns, glide, act, wave, seam, still: 0 }; return API;
})();
// the arm's way: its own dusk; where the fall ends in the cut (mm: models/mu_cut.py says it, prep checks it), which way the fibre lies there and which way is out of it; a sarcomere at rest (mm); the
// soft pull that runs through every level, about the fall's end: the whole muscle 3 % shorter, a fibre 14 % (2.6 um to 2.24). place: from the frame of the fibre's inside (um, x along it, the skin 1.75 over the fall) into the
// branch's (m); q: how that frame is turned in it
const MU = (() => {
  const fall = [2.2511, 2.8543, -7.6771], axis = [-.0005, 1, -.0015], out = [0, .0015, 1], sarc = .0026, mood = { top: '#1d1a1f', low: '#141216', pool: '#443840', size: 1.5, up: .05 }, cave = { top: '#12161b', low: '#0c0f13', pool: '#28323a', size: 1.5, up: .04 }, night = { top: '#0c1217', low: '#080c10', pool: '#1d2b34', size: 1.4, up: .04 };     // (cooler than the heart's: slate, then petrol)
  const beat = (t, lw = -9) => { const c = FLESH.arm(t), x = 1 - c * (.03 + .11 * FLESH.smooth((-2.2 - lw) / 1.0)) * (1 - FLESH.smooth((-6.25 - lw) / .5)); return [x, 1 / Math.sqrt(x)]; };
  const X = axis, Z = out, Y = [Z[1] * X[2] - Z[2] * X[1], Z[2] * X[0] - Z[0] * X[2], Z[0] * X[1] - Z[1] * X[0]], w = Math.sqrt(Math.max(0, 1 + X[0] + Y[1] + Z[2])) / 2, q = [(Y[2] - Z[1]) / (4 * w), (Z[0] - X[2]) / (4 * w), (X[1] - Y[0]) / (4 * w), w];
  const place = (x, y, z) => { const a = x - HT.fall[0], b = y - HT.fall[1], c = z - HT.fall[2] - 1.75; return [0, 1, 2].map(i => fall[i] * 1e-3 + (X[i] * a + Y[i] * b + Z[i] * c) * 1e-6); };
  // one stroke a pull, and the thin threads go with it and back again (FLESH.pull)
  const turns = t => FLESH.pull(t / 3.2 + 400), glide = t => FLESH.slide(turns(t)), act = t => FLESH.arm(t);
  // a fibre's skin: its bands come through it, its nuclei lie flat under it (nuc: how much of one is here). at: round it and along it, mm; px: a pixel, mm
  // px: how large a pixel is there (mm), from how far off it is: never from what the graphics chip says of its neighbours (a headset works the sides of its picture out coarser, in tiles, and one saw the tiles)
  const SKIN = `
void muFibre(vec2 at, float px, float chance, float close, vec3 N, vec3 T, vec3 ax, vec3 V, inout vec3 col, inout vec3 n, inout float rough) {
  chance = floor(chance * 255.0 + 0.5) / 255.0; vec4 t = texture2D(uTile, at * 3.0 + chance), t2 = texture2D(uTile, vec2(at.y * 1.1 + chance, at.x * 9.0)), t3 = px < 0.0045 && px > 0.00005 ? texture2D(uTile, vec2(at.y * 13.0 + chance, at.x * 37.0)) : vec4(0.5); float k2 = smoothstep(0.00005, 0.00012, px) - smoothstep(0.0004, 0.0020, px), k1 = 1.0 - smoothstep(0.0012, 0.0060, px), r9 = 1.0 - clamp(dot(N, V), 0.0, 1.0);
  vec3 c = mix(vec3(0.215, 0.023, 0.023), vec3(0.445, 0.080, 0.066), clamp(chance * 0.75 + 0.30 * t.a, 0.0, 1.0)) * (0.93 + 0.14 * smoothstep(0.3, 0.7, t2.b)); c = mix(c, vec3(0.500, 0.140, 0.112), 0.34 * smoothstep(0.62, 0.90, fract(chance * 7.3)));     // (now and then a paler one)
  c += vec3(0.190, 0.056, 0.050) * r9 * r9;     // (light that goes in at its side glows in it, and its thin pale sheath is seen edge on)
  // (its bands, all but in step round the whole fibre: a skin so thin that one sees them through it)
  float s = at.y / ${sarc.toFixed(4)} + 0.55 * (t.a - 0.5) + 0.22 * (t2.b - 0.5), on9 = 1.0 - smoothstep(0.0006, 0.0013, px), f = abs(fract(s) - 0.5) * 2.0, a9 = clamp(px / ${sarc.toFixed(4)} * 2.0, 0.12, 0.5), dark = smoothstep(0.40 - a9, 0.40 + a9, 1.0 - f);
  col = c * mix(vec3(1.0), mix(vec3(1.26, 1.72, 1.78), vec3(0.84, 0.74, 0.76), dark), on9 * mix(0.66, 0.44, close)); n = N + T * ((t2.b - 0.5) * 0.24 * k1 + (t3.b - 0.5) * 0.10 * k2) + ax * ((t.b - 0.5) * 0.10 * k2); rough = 0.34;
  col = mix(col, vec3(0.52, 0.29, 0.24), 0.10 * smoothstep(0.55, 0.80, t2.a));
  // (its nuclei, flat ovals 11 by 3.6 thousandths of a millimetre close under the skin, about a hundred to a millimetre: each in a field of its own, by chance; darker than the flesh, their edges soft, for the skin lies over them)
  if (px < 0.0045) { vec2 g = vec2(at.y / 0.040, at.x / 0.028 + chance * 13.0), i9 = floor(g), h = fract(sin(vec2(dot(i9, vec2(12.71, 31.17)), dot(i9, vec2(26.95, 18.33))) + chance * 40.0) * 4375.85), h2 = fract(h * 57.31); g = (fract(g) - 0.5 - (h - 0.5) * vec2(0.55, 0.60)) * vec2(0.040, 0.028); float w = (h2.x - 0.5) * 0.7; g = vec2(g.x * cos(w) + g.y * sin(w), g.y * cos(w) - g.x * sin(w)); vec2 e = g / (vec2(0.0055, 0.0018) * (0.9 + 0.25 * h2.y)); float d = length(e), b = max(px * 260.0, 0.22), in9 = step(h2.y, 0.76) * (1.0 - smoothstep(1.0 - b, 1.0 + b, d));
    col = mix(col, mix(vec3(0.110, 0.030, 0.105), vec3(0.150, 0.052, 0.140), t3.a), in9 * 0.86); n += (ax * e.x * 0.10 + T * e.y * 0.30) * (step(h2.y, 0.76) * smoothstep(1.7, 0.7, d) * k1); }
  n = normalize(mix(n, N, 0.85 * (1.0 - smoothstep(0.10, 0.50, dot(N, V)))));     // (seen from the side it is smooth: no glints between two fibres)
}
`;
  // where the nerve ends on the same fibre, in its frame (um along it, across it, out of it, from the fall's end on its skin; how round the fibre is there), and how packages/muscle's ending is turned: its x along the fibre,
  // its y out of it, so that its cut looks to the right
  const gap = { at: [64, 0, 0], r: 30 }, gapAt = () => { const [a, b, c] = gap.at; return place(HT.fall[0] + a, HT.fall[1] + b, HT.fall[2] + 1.75 + c); }, h = Math.SQRT1_2, gapQ = FLESH.times(q, [h, 0, 0, h]);
  // (the window in the fibre's skin opens as one comes: a slit first, that parts)
  const open = lw => FLESH.smooth((-3.54 - lw) / .50);
  // where the fibre's skin is cut across (sets/mu_skin.js): on its flank, 8 thousandths of a millimetre along from the fall, where the skin looks 53 degrees aside; its frame: x along the fibre, y straight in, z out of the cut's face
  // (MINE: the fibres one nerve cell holds, while its network is on, sets/mu_cut.js and mu_fibre.js: gold over their own red, the more the darker it is round them (GLOW), and how much they shine)
  const MINE = ['m.col * vec3(1.9, 1.8, 1.4) + vec3(0.30, 0.125, 0.035) * GLOW', '0.60'];
  const skin = { at: place(HT.fall[0] + 8, HT.fall[1] - 28.4, HT.fall[2] + 1.75 - 15.3), q: FLESH.times(q, FLESH.about([1, 0, 0], -36.6)), out: 36.6 };
  // (how far its painted skin lies along it, mm: sets/mu_fibre.js, and the raised patch under the nerve's end, sets/mu_gap.js, which must go on in the same stripes)
  // laid: its picture's two measures on our own fibre near the ending (mm, by the angle round it and by um along it from the ending), read from the drawn fibre (data/mu_fibre.bin, hero): after that is made anew, read them again
  const lay = -2.35, laid = [[.03087, .11965], [.001, 2.03277 + lay]];
  return { lay, laid, fall, axis, out, sarc, mood, cave, night, open, beat, q, place, turns, glide, act, gap, gapAt, gapQ, skin, SKIN, MINE };
})();
