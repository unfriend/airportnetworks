// The map of proteins laid into a cell: each of 9,905 proteins a speck at its main address (data/net_map.bin: models/net_map.mjs says what is measured in it and what is ours). Of their 99,479 links one path is drawn, thick enough
// for one eye: the message of insulin from the cell's wall to a gene (NETMAP.WAY), with a light that runs along it, and what each of its nine also holds on to; everybody else is quiet dust until pressed.
// The path stands by itself before the cell, facing you, and is the same in every cell and at every width: one bow, clockwise, from the wall at the left up and over and in from the right to the middle of the nucleus, about which it is laid
// wherever the picture shows that (ARC). Laid from protein to protein through the cell itself it was a zigzag nobody could follow, drawn bent and shortened as the cell lay.
// Hung in a wing (src/SPEC.md, section 9) over the giver's own cell, by a file of a few lines there (sets/net_nose.js):
//   SETS.net_map = K => netMapSet(K, { TRIP, cell: 'airway', world: {...}, ride })      cell: whose places. TRIP: the wing's own. world: as every level's, unit 1e-6: micrometres of the giver's own cell
//     fill: { at: what it grows about, grow: by how much, times the picture's width in micrometres }
//     ahead: how far before their place all is drawn while the cell is small, micrometres
//     core: how far the picture's nucleus stands from where the map was made, [x, y, z]; put(q, inside, ball, tall): moves one protein's place q to where the picture shows such a one (the airway's cell is a flat cut with half a nucleus on it)
//     ride: { head, uniforms, call }  the giver's cell is drawn bent: head its shader functions, call: (P, mc) => the GLSL that moves the point P whose thing's middle is mc (both micrometres)
// NETPROT: the data, once for all cells: .ready(), .load(ms) (a prep: true when it is all there), .n, .name(i), .home[i], .find('GRB2'), .G (NETMAP.graph), .links, .facts(), .card(i): what a chosen protein's card says
const NETPROT = (() => {
  const Z = { n: 0, links: 0 }; let step = 0, names = null, index = null, a = null, b = null;
  Z.ready = () => step > 1;
  // (a piece at a time, for it runs between two frames of whoever is on the way here)
  function* making() {
    const A = k => MODELS.arr('net_map', k), M = MODELS.meta('net_map'), L = A('links'), kinds = A('kinds'), m = kinds.length;
    names = new TextDecoder().decode(A('names')).split('|'); yield; index = new Map(); for (let i = 0; i < names.length; i++) { index.set(names[i], i); if (i % 1200 === 1199) yield; }
    Z.n = M.n; Z.links = M.links; Z.held = A('held'); Z.home = A('home'); Z.own = A('own'); Z.all = A('all'); Z.places = M.places; Z.meta = M; Z.kinds = kinds; Z.sure = i => { let c = 0; for (let k = kinds[i]; k; k &= k - 1) c++; return c; };
    a = new Uint16Array(m); b = new Uint16Array(m); let k = 0, p = 0; for (let i = 0; i < Z.n; i++) { let last = i; for (;;) { let d = 0, s = 0, c; do { c = L[p++]; d |= (c & 127) << s; s += 7; } while (c > 127); if (!d) break; last += d; a[k] = i; b[k++] = last; } if (i % 450 === 449) yield; } Z.a = a; Z.b = b;
    Z.G = yield* NETMAP.graph.bits(Z.n, a, b);
  }
  let it = null;
  Z.load = ms => {
    if (step > 1) return true; if (!step) { if (!MODELS.prep('net_map', ms)) return false; step = 1; it = making(); return false; }
    const end = performance.now() + Math.min(ms || 1.5, 1.5); do if (it.next().done) { step = 2; it = null; return true; } while (performance.now() < end); return false;
  };
  Z.name = i => names[i]; Z.find = s => (index && index.has(s) ? index.get(s) : -1);
  Z.facts = () => ({ placed: Z.n, links: Z.links, held: Z.meta.held });
  // (the partners the best attested first, then the best known)
  Z.partners = (i, most) => NETMAP.partners(Z.G, i, { most, by: (j, l) => 1e5 * Z.sure(l) + Z.G.deg[j] });
  Z.card = i => { const p = Z.partners(i, 12); return { name: names[i], address: Z.places[Z.home[i]], also: Z.places.filter((_, k) => k !== Z.home[i] && Z.all[i] >> k & 1), links: p.all, self: !!Z.own[i], held: !!Z.held[i], partners: p.some.map(([j]) => names[j]) }; };
  return Z;
})();
// a room's own colour, a little brighter than the thing itself in the picture
const NET_ROOM = ['#a3bcc8', '#b7abf6', '#f0a2d8', '#79d2bd', '#ecd193', '#ff9a68', '#93d884', '#9bd6c4', '#cde07a', '#86c4ef', '#9a8af6', '#ead09a', '#74d0de'];
const netMapSet = (K, o) => { const g = netMapSet.bits(K, o); let r; do r = g.next(); while (!r.done); return r.value; };
// (built a piece at a time: a wing's own turn between two frames)
netMapSet.bits = function* (K, o) {
  const { THREE } = K, set = K.newSet(o.name || 'net_map'), L = (o.TRIP || TRIP).level(set, o.world), U = NETKIT.uni(), U2 = NETKIT.uni(), D = NETPROT, SUB = 5, WAY = NETMAP.WAY.who.map(q => D.find(q[0])), PICK = 48, half = 16.2, BIT = 6, q = v => Math.max(0, Math.min(255, Math.round(255 * (v / (2 * half) + .5))));
  FX.of(set).fog(3.2, .10); U2.uNetB = U.uNetB;
  const info = D.meta[o.cell], scale = D.meta.scale, P = MODELS.arr('net_map', o.cell), M = info.mid === false || !o.ride ? null : MODELS.arr('net_map', o.cell + 'Mid'), GA = MODELS.arr('net_map', o.cell + 'Gates'), n = D.n, mid = i => (M ? [q(M[2 * i] * scale), q(M[2 * i + 1] * scale)] : [0, 0]), ball = o.core ? info.ball.map((v, c) => v + (o.core[c] || 0)) : info.ball, tall = info.tall, UP = info.up;
  const pos = new Float32Array(3 * n), V = i => [pos[3 * i], pos[3 * i + 1], pos[3 * i + 2]];
  for (let i = 0; i < 3 * n; i++) pos[i] = P[i] * scale; if (o.put) for (let i = 0, q = [0, 0, 0]; i < n; i++) { for (let c = 0; c < 3; c++) q[c] = pos[3 * i + c]; o.put(q, D.home[i] === 1 || D.home[i] === 2, ball, tall); pos.set(q, 3 * i); } yield true;
  // ---- the nine of the path and to each two of those it is best known to hold: view units, about where one sees the middle of the nucleus (N, worked out in every frame from those who are at home there). A smooth line through the nine, BIT pieces a step
  const taken = new Set(WAY), SIDE = [], ARC = [[-.96, -.34], [-.93, .12], [-.70, .50], [-.27, .72], [.24, .74], [.67, .53], [.87, .13], [.54, -.17], [.02, .10]], N = [0, 0], IN9 = []; for (let i = 0; i < n && IN9.length < 48; i += 23) if (D.home[i] === 1 || D.home[i] === 2) IN9.push(i);
  WAY.forEach((i, k) => { const p = ARC[k], a = ARC[Math.max(0, k - 1)], b = ARC[Math.min(8, k + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]), tx = (b[0] - a[0]) / l, ty = (b[1] - a[1]) / l; let c = 0; for (const [j] of D.partners(i, 40).some) { if (c > 1) break; if (taken.has(j)) continue; taken.add(j); const u = c ? .55 : -.35, v = (c ? .13 : .17) * (k === 8 ? -1 : 1); SIDE.push([i, j, k, [p[0] - ty * v + tx * u * .2, p[1] + tx * v + ty * u * .2, 0]]); c++; } }); yield true;
  // (what lies in the nucleus is seen through its wall: it takes its depth from where the way of looking goes in, and is the dimmer the deeper it lies)
  const uBall = { value: new THREE.Vector4(...ball) }, uTint = { value: new THREE.Vector4(1, .32, .26, 0) }, uMain = { value: new THREE.Vector4(0, 0, 0, 0) }, uBig = { value: 1 }, uAhead = { value: 0 }, uFew = { value: 0 }, uWave = { value: new THREE.Vector2(-9, 0) }, HEAD = (o.ride ? o.ride.head : '') + `
uniform vec4 uBall, uTint, uMain; uniform vec2 uWave; uniform float uBig, uAhead, uFew; vec2 nmMid(vec2 b) { return (b - 0.5) * ${(2 * half).toFixed(3)}; }
vec3 nmIn(vec3 P, vec3 F, mat4 W) { const vec3 S = vec3(1.0, ${tall.toFixed(4)}, 1.0); mat3 R = mat3(W); float s2 = dot(R[0], R[0]); vec3 o = ((P - (W * vec4(uBall.xyz, 1.0)).xyz) * R) / s2 / S, d = (F * R) / s2 / S; float r = uBall.w * 1.012, a = dot(d, d), b = dot(o, d), k = b * b - a * (dot(o, o) - r * r); return dot(o, o) < r * r ? P + F * ((sqrt(max(k, 0.0)) - b) / a) : P; }
`, ride = (p, mc) => (o.ride ? o.ride.call(p, mc) : ''), uniforms = Object.assign({ uBall, uBig, uAhead, uFew, uTint, uMain, uWave }, o.ride && o.ride.uniforms), RIDE = { head: HEAD, uniforms, depth: o.ride && o.ride.depth }, two = `{ vec2 ma = nmMid(iMid.xy), mb = nmMid(iMid.zw); ${ride('A', 'ma')} ${ride('B', 'mb')} }`;
  // ---- the proteins: as stars are, a few great ones and many small: by how many they are known to meet
  const far = Math.hypot(half, half), mag = i => Math.min(1, Math.log10(1 + D.G.deg[i]) / 2.7), size = i => .024 + .070 * Math.pow(mag(i), 2.8), key = c => (typeof c === 'string' ? FX.lin(c) : c);
  const pe = NETKIT.pearls(set, n, U, { ride: RIDE, key: .9, shine: .45, lit: .95, move: `r *= uBig * (1.0 - 0.62 * uFew * (1.0 - iAux.y * uNet.w) * (1.0 - smoothstep(0.065, 0.17, lit))); { float ch = iAux.y * uNet.w, main = uMain.w * step(distance(iPos.xyz, uMain.xyz), 1e-3); r *= 1.0 + 0.45 * ch + 1.3 * main; lit = max(lit, 0.8 * ch); col = mix(col, uTint.rgb, uTint.w * ch); lit = max(lit, main); vec2 mc = nmMid(iAux.zw); ${ride('P', 'mc')} }`, last: 'vec3 in1 = nmIn(P, F, W); float deep = dot(in1 - P, F); if (deep > 0.0) { D = in1; vS.x *= 1.0 - 0.62 * smoothstep(0.0, 1.5, deep / (uBall.w * length(W[0].xyz))); } D += F * (uAhead * length(W[0].xyz));' });
  function* dots() { const c = info.up[1] ? [0, 0] : [0, 7]; for (let i = 0; i < n; i++) { const m = mid(i), p = V(i), R = Math.hypot(p[0] - c[0], (info.up[1] ? p[2] : p[1]) + c[1]) / far, g = mag(i); NETKIT.pearl(pe, i, p, size(i), NET_ROOM[D.home[i]], .06 + .7 * g * g * g, .02 + .55 * Math.min(1, R) + .04 * (i % 7) / 7, m[0], m[1]); if (i % 700 === 699) yield true; } }
  yield* dots();
  // ---- a link's way: two bends that meet where it lies in its cord with others that run its way (models/net_map.mjs), or in a gate of the nucleus; its colour goes from the one room's to the other's
  const gates = []; for (let i = 0; i < GA.length; i += 3) gates.push([0, 1, 2].map(c => GA[i + c] * scale + (o.core ? o.core[c] : 0)));
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], len = a => Math.hypot(a[0], a[1], a[2]), dist = (a, b) => len(sub(a, b)), unit = a => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }, on = (a, b, k) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], within = i => D.home[i] === 1 || D.home[i] === 2, C = ball, out = p => [p[0] - C[0], (p[1] - C[1]) / tall, p[2] - C[2]], IV = FX.lin('#ffdf9e');
  const EM = FX.lin('#ffbe7d'), hue = i => key(NET_ROOM[D.home[i]]).map((v, k) => (within(i) ? .78 * (.36 * v + .64 * EM[k]) : .8 * (.74 * v + .26 * IV[k]))), mean = (a, b) => a.map((v, k) => (v + b[k]) / 2);
  function lay(e, k, i, j, w, light, when, m, t) {
    const a = V(i), b = V(j), A = mid(i), B = mid(j), ca = hue(i), cb = hue(j), cm = mean(ca, cb), s0 = dist(a, m), s1 = dist(m, b), S = s0 / (s0 + s1), mm = !M ? [0, 0] : within(i) !== within(j) ? [q(ball[0]), q(ball[2])] : [Math.round((A[0] + B[0]) / 2), Math.round((A[1] + B[1]) / 2)];
    const put = (P0, P1, T0, T1, u0, u1, ma, mb, c0, c1, w0, w1) => { const x = 4 * k, E = e.at; E.iA.set([...P0, w0], x); E.iB.set([...P1, w1], x); E.iTa.set([...T0, 0], x); E.iTb.set([...T1, 0], x); E.iOa.set([...c0, 0], x); E.iOb.set([...c1, 0], x); E.iCol.set([255, 255, 255, NETKIT.b8(light)], x); E.iAux.set([u0 * 255, u1 * 255, when * 255, 0], x); E.iSee[k] = 255; E.iMid.set([...ma, ...mb], x); k++; };
    put(a, m, on(on([0, 0, 0], unit(sub(m, a)), 1.25), t, -.35), t, 0, S, A, mm, ca, cm, .55 * w, w); put(m, b, t, on(on([0, 0, 0], unit(sub(b, m)), 1.25), t, -.35), S, 1, mm, B, cm, cb, w, .55 * w); return k;
  }
  // (between two that stand in the nucleus: round its middle, as a line on a globe runs, not straight through)
  function round(a, b, m, t) { if (dist(a, b) < .5) return [m, t]; const p = out(a), q = out(b), u = unit(on(on(p, q, 1), UP, .30 * C[3])), r = Math.min(.96 * C[3], Math.max(len(p), len(q), .80 * C[3])), g = [C[0] + u[0] * r, C[1] + u[1] * r * tall, C[2] + u[2] * r], d = sub(b, a), x = d[0] * u[0] + d[1] * u[1] + d[2] * u[2]; return [on(m, sub(g, m), .62), unit(on(d, u, -.9 * x))]; }
  // (a link that is not among the drawn: over what lies between, or by the gate that lies best)
  function free(i, j) {
    const a = V(i), b = V(j), l = dist(a, b), d = unit(sub(b, a)); if (within(i) !== within(j)) { let g = gates[0], s = 1e9; for (const x of gates) { const q = dist(a, x) + dist(x, b); if (q < s) { s = q; g = x; } } return [g, unit(out(g)).map(v => (within(i) ? v : -v))]; }
    const m = mean(a, b), r = out(m), u = unit(r); if (within(i)) return round(a, b, m, d); const top = m[0] * UP[0] + m[1] * UP[1] + m[2] * UP[2], h = on(m, UP, Math.max(.05, Math.min(.2 * l, info.lid - top))), o = out(h), q = len(o), need = C[3] + .3; return [q < need ? on(h, [unit(o)[0], unit(o)[1] * tall, unit(o)[2]], need - q) : h, d];
  }
  const silk = (n, U, o1) => NETKIT.silk(set, n, U, Object.assign({ ride: RIDE, sub: SUB, sheen: .4, base: .36, lit: .7, move: `A = iA.xyz; B = iB.xyz; col = mix(iOa.xyz, iOb.xyz, k); { float st = iAux.w * 16.0, wq = st - 1.0 + mix(s0, s1, k) - uWave.x, wv = st > 0.5 ? uWave.y * exp(-9.0 * wq * wq) : 0.0; light += 1.6 * wv; col = mix(col, vec3(1.0), 0.75 * wv); wa *= 1.0 + 0.5 * wv; wb *= 1.0 + 0.5 * wv; } ${two}`, last: '{ float mid = sin(3.14159 * s); on *= 1.0 - 0.55 * mid * mid * smoothstep(0.5, 2.5, l); } vec3 in1 = nmIn(P, V, W); float deep = dot(in1 - P, V); if (deep > 0.0) { D = in1; on *= 1.0 - 0.6 * smoothstep(0.0, 1.5, deep / (uBall.w * sc)); } D += V * (uAhead * sc);' }, o1));
  // the path itself, one smooth line that comes from the first to the last, and the finer ones to those beside it; its balls. All in one plane that faces you, their depth taken from well before it, so that nothing of the cell stands before them
  // (the line's last number says where on the path a piece lies, for the light that runs along it; a ball's third the same)
  const PALE = key('#8fe9ff'), DIM = key('#6fb9d2'), UA = NETKIT.uni(), arc = new THREE.Group(), THICK = .0165, BALL = .036, AHEAD = 'D += V * (0.9 * sc);', wv = '{ float wq = st - uWave.x, wv = uWave.y * exp(-9.0 * wq * wq); light += 1.6 * wv; col = mix(col, vec3(1.0), 0.75 * wv); wa *= 1.0 + 0.5 * wv; wb *= 1.0 + 0.5 * wv; }'; arc.matrixAutoUpdate = false;
  const th = NETKIT.silk(set, (WAY.length - 1) * BIT + SIDE.length, UA, { sub: 2, sheen: .4, base: .5, lit: .7, uniforms: { uWave }, head: 'uniform vec2 uWave;', move: `if (iAux.w > 0.0) { float st = (iAux.w * 255.0 - 1.0 + k) / ${BIT.toFixed(1)}; ${wv} }`, last: AHEAD }); { const A3 = ARC.map(p => [p[0], p[1], 0]), Q = []; for (let k = 0; k < 8; k++) { const a = A3[Math.max(0, k - 1)], b = A3[k], c = A3[k + 1], d = A3[Math.min(8, k + 2)]; for (let j = 0; j < BIT; j++) { const t = j / BIT; Q.push([0, 1, 2].map(e => .5 * (2 * b[e] + (c[e] - a[e]) * t + (2 * a[e] - 5 * b[e] + 4 * c[e] - d[e]) * t * t + (3 * b[e] - a[e] - 3 * c[e] + d[e]) * t * t * t))); } } Q.push(A3[8]);
    let k = 0; for (const [, , r, p] of SIDE) k = NETKIT.lay(th, k, { pts: [A3[r], p], w: .0034, col: DIM, light: .4, when: .3 + .04 * r, seed: 0 }); const k0 = k; k = NETKIT.lay(th, k, { pts: Q, w: THICK, col: PALE, light: 1, when: 0, seed: 0 }); for (let j = k0; j < k; j++) th.at.iAux[4 * j + 3] = j - k0 + 1; }
  const pw = NETKIT.pearls(set, WAY.length + SIDE.length, UA, { key: .9, shine: .5, lit: .9, uniforms: { uWave }, head: 'uniform vec2 uWave;', move: 'if (iAux.z > 0.0) { float wq = iAux.z * 255.0 - 1.0 - uWave.x, wv = uWave.y * exp(-9.0 * wq * wq); r *= 1.0 + 0.4 * wv; lit = max(lit, wv); }', last: 'D += F * (0.9 * length(W[0].xyz));' }); WAY.forEach((i, k) => NETKIT.pearl(pw, k, [ARC[k][0], ARC[k][1], .01], BALL, '#c4f4ff', .45, .05 + .06 * k, k + 1)); SIDE.forEach(([, j, , p], k) => NETKIT.pearl(pw, WAY.length + k, p, .0145, NET_ROOM[D.home[j]], .35, .4 + .01 * k, 0)); arc.add(th, pw); th.material.depthTest = pw.material.depthTest = false;      // (the path stands before all of the cell: where its plane went in under a near part of the cut, a ball was a ring round nothing)
  yield true;
  // one protein's own links: laid when it is chosen
  const pi = silk(PICK * 2, U2, { lit: 1, order: 46.5 }); pi.name = 'net-chosen'; pi.visible = false; pi.geometry.instanceCount = 0;
  yield true;
  // the names (sets/net_say.js): the nine's, numbered, each with what it does; or the chosen one's and its best known partners'
  const inn = new THREE.Group(), mat = new THREE.Matrix4(), WORD = NETMAP.WAY.who, rank = new Map(WAY.map((i, r) => [i, r])), back = v => (v / 255 - .5) * 2 * half, _q = [0, 0, 0]; inn.add(pi, pe, arc); L.g.add(inn); let was = null, grow = 0, tint = 0, kept = 0, wave = 0, NOW = WAY, one = -1, m1 = null, k9 = 0;
  const lit = new Float32Array(12).fill(1), plates = { key: '', n: 0, a: 0, dt: 0, mode: 'near', path: 0, rise: o.rise || .95, name: k => { const i = NOW[k], r = rank.has(i) ? rank.get(i) : -1; return one < 0 ? `${k + 1}  ${WORD[r][3]}` : r >= 0 && WORD[r][3] !== D.name(i) ? `${D.name(i)}, ${WORD[r][3]}` : D.name(i); }, what: k => { const r = rank.has(NOW[k]) ? rank.get(NOW[k]) : -1; return one < 0 || (!k && r >= 0) ? WORD[r][1] : ''; }, col: k => (one < 0 ? PALE : FX.lin(NET_ROOM[D.home[NOW[k]]])), lit: k => lit[k],
    at(k, to) { if (one < 0) { to[0] = N[0] + ARC[k][0] * k9; to[1] = N[1] + ARC[k][1] * k9; to[2] = .01; to[3] = BALL * k9; return; } seen9(NOW[k], to); to[3] = size(NOW[k]) * uBig.value * m1.size * (k ? 1 : 2); } };
  // (where one sees a protein of the dust: its place, bent as the cell is, in view units)
  function seen9(i, to) { const a = mid(i); _q[0] = pos[3 * i]; _q[1] = pos[3 * i + 1]; _q[2] = pos[3 * i + 2]; if (o.ride && o.ride.place) o.ride.place(_q, back(a[0]), back(a[1])); const e = m1.elements, [x, y, z] = _q; to[0] = e[0] * x + e[4] * y + e[8] * z + e[12]; to[1] = e[1] * x + e[5] * y + e[9] * z + e[13]; to[2] = e[2] * x + e[6] * y + e[10] * z + e[14]; }
  function choose(sel) {
    if (!/^(map:|flu$)/.test(sel)) sel = '';      // (one of another network may still be chosen)
    if (sel === was) return; was = sel; const i = /^map:/.test(sel) ? D.find(sel.slice(4)) : -1, flu = sel === 'flu'; tint = flu ? .7 : 0; kept = 1; uMain.value.w = 0; pi.visible = false; pi.geometry.instanceCount = 0; one = i; lit.fill(1); NOW = i >= 0 ? [i, ...D.partners(i, 11).some.map(q => q[0])] : flu ? [] : WAY; plates.key = 'map|' + sel; plates.n = NOW.length; plates.path = i >= 0 ? 0 : NOW.length;
    if (i >= 0) { const some = D.partners(i, PICK).some.map(p => p[0]), mine = new Set([i, ...some]); NETKIT.choose(U, pe, null, k => mine.has(k)); let k = 0; some.forEach((j, r) => { const f = Math.pow(1 - r / some.length, 2.2); k = lay(pi, k, i, j, .012 + .024 * f, .15 + .5 * f, 0, ...free(i, j)); }); pi.geometry.instanceCount = k; pi.sent(); pi.visible = k > 0; grow = 0; uMain.value.set(...V(i), 1); }
    else if (flu) NETKIT.choose(U, pe, null, k => D.held[k]);
    else { NETKIT.choose(U, pe, null); kept = 0; }
  }
  yield true; const balls = yield* NETMAP.balls(pos, n, 2.5); let path9 = 0;
  const _a = new THREE.Matrix4(), _r = typeof THREE === 'undefined' ? null : new THREE.Vector3(), _d = new THREE.Vector3(), O = [0, 0, 0, 0], FLAT = new Float32Array([...WAY.map((_, k) => ARC[k]), ...SIDE.map(q => q[3])].flatMap(p => [p[0], p[1], 0]));
  return Object.assign(set, {
    balls, most: PICK, lines: WAY.length - 1 + SIDE.length, way: WAY, params: { net_map: 0, net_node: 0, net_link: 0, net_sel: '', net_xr: 0 }, U, pos, pe, th, pi, trip: o.TRIP, world0: o.world, plateOf: k => 'map:' + D.name(NOW[k]),
    // (what a ray means: first the path's own, then the nearest speck of the dust)
    hit(ray) {
      const by = (g, P, m, k, B) => { g.updateWorldMatrix(true, false); _a.copy(g.matrixWorld).invert(); _r.copy(ray.origin).applyMatrix4(_a); _d.copy(ray.direction).transformDirection(_a); return NETMAP.pick([_r.x, _r.y, _r.z], [_d.x, _d.y, _d.z], P, m, k, undefined, B); }, i = path9 > .3 ? by(arc, FLAT, FLAT.length / 3, .02) : -1;
      if (i >= 0) return { sel: 'map:' + D.name(i < WAY.length ? WAY[i] : SIDE[i - WAY.length][1]), at: new THREE.Vector3(FLAT[3 * i], FLAT[3 * i + 1], 0).applyMatrix4(arc.matrixWorld) }; const j = by(inn, pos, n, .014, balls); return j < 0 ? null : { sel: 'map:' + D.name(j), at: new THREE.Vector3(pos[3 * j], pos[3 * j + 1], pos[3 * j + 2]).applyMatrix4(inn.matrixWorld) };
    },
    update(S, t, dt) {
      const a = S.net_map || 0; if (!L.put(S) || a <= 0) { L.g.visible = false; return; } FX.of(set).uMelt.value = a; const W = Math.pow(10, L.lw + .30) / (o.world.unit || 1);
      const big = Math.max(1, W * (o.fill ? o.fill.grow : 0)), We = W / big; inn.scale.setScalar(big); if (o.fill) inn.position.set(...o.fill.at.map(v => v * (1 - big)));
      choose(S.net_sel || ''); const u = U.uNet.value, h = Math.min(.1, dt || .016), mine = uMain.value.w > 0 && pi.geometry.instanceCount > 0, way = was === ''; u.x = S.net_node; u.y = S.net_link; u.z = .42; u.w += Math.max(-h / .3, Math.min(h / .3, kept - u.w)); uTint.value.w = tint; grow = Math.min(1, grow + h / .7); U2.uNet.value.y = grow; U2.uNet.value.x = way ? S.net_link : u.w * grow; pi.visible = mine;
      // (the message: some seven tenths of a second from one to the next, then a rest; each of the nine lights up and swells a little as it comes by, and its name with it)
      if (way) { wave = S.net_link < 1 ? -1 : (wave + h / .7) % (WAY.length + 2.5); uWave.value.set(wave, 1); for (let i = 0; i < WAY.length; i++) lit[i] = .55 + .45 * Math.exp(-3 * (wave - i) ** 2); } else uWave.value.y = 0;
      // (nearer, things grow on the picture less than the place does)
      uBig.value = Math.pow(We / 14, We > 14 ? .75 : .55); { const x = Math.max(0, Math.min(1, (We - 8) / 12)); uFew.value = x * x * (3 - 2 * x); }   // (from farther the little known are dust and the well joined stars)
      { const x = Math.max(0, Math.min(1, (L.lw + 5.32) / .22)); uAhead.value = (o.ahead || 6) * x * x * (3 - 2 * x); }   // (from farther the airway's cell is a picture on its cut face, and in the liver's one thing hides another: what lies in it is seen before that, so many micrometres nearer)
      U.uNetB.value.x = Math.pow(We / 11, .7); if (o.each) o.each(S, U);
      if (o.ride && o.ride.now) o.ride.now(); m1 = NETSAY.from(inn, mat);
      // (the path: about the middle of the nucleus as one sees it, facing you; a page as large as it has room. It goes when one protein is chosen, or what the flu holds)
      { const z = NETKIT.seat(); let x = 0, y = 0; for (const i of IN9) { seen9(i, O); const f = z / Math.max(.3, z - O[2]); x += O[0] * f; y += O[1] * f; } N[0] = x / IN9.length; N[1] = y / IN9.length; const v = UA.uNet.value; path9 += Math.max(-h / .3, Math.min(h / .3, +way - path9)); v.x = S.net_node; v.y = S.net_link; v.z = 0; v.w = 1 - path9; { const Q = NETSAY.room(), k = TRIP.view.xr ? 1 : Math.max(.6, Math.min(1, (Q[2] - Q[0] - (GL.wide ? .42 : .22)) / 1.83)); k9 = k9 ? k9 + (k - k9) * Math.min(1, h / .25) : k; } arc.visible = path9 > .01; arc.matrix.copy(m1).invert().multiply(_a.makeTranslation(N[0], N[1], 0).scale(_d.setScalar(k9))); arc.matrixWorldNeedsUpdate = true; }
      plates.a = a * (way ? Math.min(1, 1.4 * S.net_link) : mine ? u.w : 0); plates.dt = h; if (plates.a > .004 && NOW.length) NETSAY.show(plates);
    },
  });
};
