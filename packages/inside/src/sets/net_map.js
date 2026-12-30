// The map of proteins laid into a cell: each of 9,905 proteins a pearl at its main address (data/net_map.bin: models/net_map.mjs says what is measured in it and what is ours). Of their 99,479 links one path is drawn, thick enough
// for one eye: the message of insulin from the cell's wall to a gene (NETMAP.WAY), with a light that runs along it, and what each of its nine also holds on to; everybody else is quiet dust until pressed. Seen from so far that the
// cell is small in the picture, all of it stands before the cell drawn larger, about the path's middle (o.fill), so that it fills the free part of the view; from near it lies in the cell itself.
// Hung in a wing (src/SPEC.md, section 9) over the giver's own cell, by a file of a few lines there (sets/net_nose.js):
//   SETS.net_map = K => netMapSet(K, { TRIP, cell: 'airway', world: {...}, ride })      cell: whose places. TRIP: the wing's own. world: as every level's, unit 1e-6: micrometres of the giver's own cell
//     fill: { at: what it grows about, grow: by how much, times the picture's width in micrometres }
//     hang: see there.   free: false: its names are not asked whether a board lies over them (where the place is drawn bent, only the graphics card knows where they are).   ahead: how far before their place all is drawn while the cell is small, micrometres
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
  const { THREE } = K, set = K.newSet(o.name || 'net_map'), L = (o.TRIP || TRIP).level(set, o.world), U = NETKIT.uni(), U2 = NETKIT.uni(), D = NETPROT, SUB = 5, WAY = NETMAP.WAY.who.map(q => D.find(q[0])), PICK = 48, half = 16.2, q = v => Math.max(0, Math.min(255, Math.round(255 * (v / (2 * half) + .5))));
  FX.of(set).fog(3.2, .10); U2.uNetB = U.uNetB;
  const info = D.meta[o.cell], scale = D.meta.scale, P = MODELS.arr('net_map', o.cell), M = info.mid === false || !o.ride ? null : MODELS.arr('net_map', o.cell + 'Mid'), GA = MODELS.arr('net_map', o.cell + 'Gates'), n = D.n, slot = new Uint16Array(n).map((_, i) => i), mid = i => (M ? [q(M[2 * slot[i]] * scale), q(M[2 * slot[i] + 1] * scale)] : [0, 0]), ball = o.core ? info.ball.map((v, c) => v + (o.core[c] || 0)) : info.ball, tall = info.tall, UP = info.up;
  const pos = new Float32Array(3 * n), V = i => [pos[3 * i], pos[3 * i + 1], pos[3 * i + 2]];
  // ---- the nine of the path, and to each a few of those it is best known to hold: given the free places of their own rooms that make the path easy to follow (o.way: where each ought to stand). Whoever stood there takes the place they had
  const taken = new Set(WAY), sit = (i, to) => { let b = -1, s = 1e9; for (let j = 0; j < n; j++) { if (D.home[j] !== D.home[i] || (taken.has(j) && j !== i)) continue; const e = (pos[3 * j] - to[0]) ** 2 + (pos[3 * j + 1] - to[1]) ** 2 + (pos[3 * j + 2] - to[2]) ** 2; if (e < s) { s = e; b = j; } } taken.add(i); if (b < 0 || b === i) return; for (let c = 0; c < 3; c++) { const t = pos[3 * i + c]; pos[3 * i + c] = pos[3 * b + c]; pos[3 * b + c] = t; } const t = slot[i]; slot[i] = slot[b]; slot[b] = t; };
  // (o.hang: [[which of the nine, by which, [x, y, z]], ...]: where the cell is drawn bent its wall and what lies near it have gone under: one whose place is there stands so far from another instead, moved as that one is, where one sees it)
  const at = (i, by, d) => { taken.add(i); slot[i] = slot[by]; for (let c = 0; c < 3; c++) pos[3 * i + c] = pos[3 * by + c] + d[c]; };
  // (Q: { way, hang, sides }. On a page the liver's cell is drawn another way, a window in its top, and the nine have other places there: o.page)
  const SIDE = [], bent = !!o.hang, place = xr => (o.page && !xr ? o.page : o); let now = place(TRIP.view.xr);      // (the story's own TRIP: a wing's has no view)
  function* stand(Q) {
    now = Q; for (let i = 0; i < 3 * n; i++) pos[i] = P[i] * scale; if (o.put) for (let i = 0, q = [0, 0, 0]; i < n; i++) { for (let c = 0; c < 3; c++) q[c] = pos[3 * i + c]; o.put(q, D.home[i] === 1 || D.home[i] === 2, ball, tall); pos.set(q, 3 * i); } for (let i = 0; i < n; i++) slot[i] = i; taken.clear(); for (const i of WAY) taken.add(i); SIDE.length = 0; yield true;
    WAY.forEach((i, k) => { taken.delete(i); sit(i, Q.way[k]); }); for (const [i, by, d] of Q.hang || []) at(WAY[i], WAY[by], d); yield true;
    WAY.forEach((i, k) => { const p = V(i), a = V(WAY[Math.max(0, k - 1)]), b = V(WAY[Math.min(WAY.length - 1, k + 1)]), up = info.up[1] ? 2 : 1, dx = b[0] - a[0], dy = b[up] - a[up], l = Math.hypot(dx, dy) || 1; let c = 0; for (const [j] of D.partners(i, 40).some) { if (c > 2) break; if (taken.has(j) || (bent && D.home[j] === 9) || (D.home[j] !== D.home[i] && !(D.home[i] === 0 && (D.home[j] === 9 || D.home[j] === 12)))) continue; const f = (k % 2 ? 1 : -1) * (c === 1 ? -1 : 1), g = (c - 1) * .55, r = 1.35 * (o.room || 1), to = [...p]; to[0] += r * (-dy / l * f + dx / l * g); to[up] += r * (dx / l * f + dy / l * g); if ((Q.hang || []).some(q => q[0] === k && q[1] !== k)) at(j, i, to.map((v, e) => .75 * (v - p[e]))); else sit(j, to); SIDE.push([i, j, k]); c++; } }); yield true;
  }
  yield* stand(now);
  const MANY = (WAY.length - 1 + SIDE.length) * 2;
  // (what lies in the nucleus is seen through its wall: it takes its depth from where the way of looking goes in, and is the dimmer the deeper it lies)
  const uBall = { value: new THREE.Vector4(...ball) }, uTint = { value: new THREE.Vector4(1, .32, .26, 0) }, uMain = { value: new THREE.Vector4(0, 0, 0, 0) }, uBig = { value: 1 }, uAhead = { value: 0 }, uFew = { value: 0 }, uWave = { value: new THREE.Vector2(-9, 0) }, HEAD = (o.ride ? o.ride.head : '') + `
uniform vec4 uBall, uTint, uMain; uniform vec2 uWave; uniform float uBig, uAhead, uFew; vec2 nmMid(vec2 b) { return (b - 0.5) * ${(2 * half).toFixed(3)}; }
vec3 nmIn(vec3 P, vec3 F, mat4 W) { const vec3 S = vec3(1.0, ${tall.toFixed(4)}, 1.0); mat3 R = mat3(W); float s2 = dot(R[0], R[0]); vec3 o = ((P - (W * vec4(uBall.xyz, 1.0)).xyz) * R) / s2 / S, d = (F * R) / s2 / S; float r = uBall.w * 1.012, a = dot(d, d), b = dot(o, d), k = b * b - a * (dot(o, o) - r * r); return dot(o, o) < r * r ? P + F * ((sqrt(max(k, 0.0)) - b) / a) : P; }
`, ride = (p, mc) => (o.ride ? o.ride.call(p, mc) : ''), uniforms = Object.assign({ uBall, uBig, uAhead, uFew, uTint, uMain, uWave }, o.ride && o.ride.uniforms), RIDE = { head: HEAD, uniforms, depth: o.ride && o.ride.depth }, two = `{ vec2 ma = nmMid(iMid.xy), mb = nmMid(iMid.zw); ${ride('A', 'ma')} ${ride('B', 'mb')} }`;
  // ---- the proteins: as stars are, a few great ones and many small: by how many they are known to meet
  const far = Math.hypot(half, half), mag = i => Math.min(1, Math.log10(1 + D.G.deg[i]) / 2.7), ours = new Set([...WAY, ...SIDE.map(q => q[1])]), size = i => (WAY.includes(i) ? .20 : ours.has(i) ? .115 : .024 + .070 * Math.pow(mag(i), 2.8)), key = c => (typeof c === 'string' ? FX.lin(c) : c);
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
  // the path itself, one line, and the finer ones to those beside it (iAux's last: which step of the path, for the light that runs along it)
  const PALE = key('#8fe9ff'), DIM = key('#5fa9c4'), th = silk(MANY, U, {}), tie = () => { let k = 0; const two2 = (i, j, w, light, when, col, step) => { const k0 = k; k = lay(th, k, i, j, w, light, when, ...free(i, j)); for (let q = k0; q < k; q++) { th.at.iOa.set([...col, 0], 4 * q); th.at.iOb.set([...col, 0], 4 * q); th.at.iAux[4 * q + 3] = Math.round(255 * step / 16); } };
    for (const [i, j, r] of SIDE) two2(i, j, .024, .42, .3 + .04 * r, DIM, 0); for (let r = 0; r < WAY.length - 1; r++) two2(WAY[r], WAY[r + 1], .17, 1, .05 + .06 * r, PALE, r + 1); }; tie();
  yield true;
  // one protein's own links: laid when it is chosen
  const pi = silk(PICK * 2, U2, { lit: 1, order: 46.5 }); pi.name = 'net-chosen'; pi.visible = false; pi.geometry.instanceCount = 0;
  yield true;
  // the names (sets/net_say.js): the nine's, numbered, each with what it does; or the chosen one's and its best known partners'
  const inn = new THREE.Group(), mat = new THREE.Matrix4(), WORD = NETMAP.WAY.who, rank = new Map(WAY.map((i, r) => [i, r])), back = v => (v / 255 - .5) * 2 * half, _q = [0, 0, 0]; inn.add(th, pi, pe); L.g.add(inn); let was = null, grow = 0, tint = 0, kept = 0, wave = 0, NOW = WAY, one = -1, m1 = null;
  const lit = new Float32Array(12).fill(1), plates = { key: '', n: 0, a: 0, dt: 0, name: k => { const i = NOW[k], r = rank.has(i) ? rank.get(i) : -1; return one < 0 ? `${k + 1}  ${WORD[r][3]}` : r >= 0 && WORD[r][3] !== D.name(i) ? `${D.name(i)}, ${WORD[r][3]}` : D.name(i); }, what: k => { const r = rank.has(NOW[k]) ? rank.get(NOW[k]) : -1; return one < 0 || (!k && r >= 0) ? WORD[r][1] : ''; }, col: k => (one < 0 ? PALE : FX.lin(NET_ROOM[D.home[NOW[k]]])), lit: k => lit[k],
    at(k, to) { const i = NOW[k], a = mid(i); _q[0] = pos[3 * i]; _q[1] = pos[3 * i + 1]; _q[2] = pos[3 * i + 2]; if (o.ride && o.ride.place) o.ride.place(_q, back(a[0]), back(a[1])); const e = m1.elements, [x, y, z] = _q; to[0] = e[0] * x + e[4] * y + e[8] * z + e[12]; to[1] = e[1] * x + e[5] * y + e[9] * z + e[13]; to[2] = e[2] * x + e[6] * y + e[10] * z + e[14]; to[3] = size(i) * uBig.value * m1.size * (i === one ? 2 : 1); } };
  function choose(sel) {
    if (!/^(map:|flu$)/.test(sel)) sel = '';      // (one of another network may still be chosen)
    if (sel === was) return; was = sel; const i = /^map:/.test(sel) ? D.find(sel.slice(4)) : -1, flu = sel === 'flu'; tint = flu ? .7 : 0; kept = 1; uMain.value.w = 0; pi.visible = false; pi.geometry.instanceCount = 0; one = i; lit.fill(1); NOW = i >= 0 ? [i, ...D.partners(i, 11).some.map(q => q[0])] : flu ? [] : WAY; plates.key = 'map|' + sel; plates.n = NOW.length;
    if (i >= 0) { const some = D.partners(i, PICK).some.map(p => p[0]), mine = new Set([i, ...some]); NETKIT.choose(U, pe, th, k => mine.has(k), () => false); let k = 0; some.forEach((j, r) => { const f = Math.pow(1 - r / some.length, 2.2); k = lay(pi, k, i, j, .012 + .024 * f, .15 + .5 * f, 0, ...free(i, j)); }); pi.geometry.instanceCount = k; pi.sent(); pi.visible = k > 0; grow = 0; uMain.value.set(...V(i), 1); }
    else if (flu) NETKIT.choose(U, pe, th, k => D.held[k], () => true);
    else NETKIT.choose(U, pe, th, k => ours.has(k), () => true);
  }
  yield true; const balls = NETMAP.balls(pos, n, 2.5);
  // (from the page into a headset and back: they take their other places)
  function move(Q) { for (const _ of stand(Q)); for (const _ of dots()); tie(); pe.sent(); th.sent(); set.balls = NETMAP.balls(pos, n, 2.5); was = null; }
  return Object.assign(set, {
    balls, most: PICK, lines: WAY.length - 1 + SIDE.length, way: WAY, params: { net_map: 0, net_node: 0, net_link: 0, net_sel: '', net_xr: 0 }, U, pos, pe, th, pi, trip: o.TRIP, world0: o.world,
    update(S, t, dt) {
      const a = S.net_map || 0; if (!L.put(S) || a <= 0) { L.g.visible = false; return; } FX.of(set).uMelt.value = a; const W = Math.pow(10, L.lw + .30) / (o.world.unit || 1); if (o.page && now !== place(S.net_xr)) move(place(S.net_xr));
      const big = Math.max(1, W * (o.fill ? o.fill.grow : 0)), We = W / big; inn.scale.setScalar(big); if (o.fill) inn.position.set(...o.fill.at.map(v => v * (1 - big)));
      choose(S.net_sel || ''); const u = U.uNet.value, h = Math.min(.1, dt || .016), mine = uMain.value.w > 0 && pi.geometry.instanceCount > 0, way = was === ''; u.x = S.net_node; u.y = S.net_link; u.z = .42; u.w += Math.max(-h / .3, Math.min(h / .3, kept - u.w)); uTint.value.w = tint; grow = Math.min(1, grow + h / .7); U2.uNet.value.y = grow; U2.uNet.value.x = way ? S.net_link : u.w * grow; pi.visible = mine;
      // (the message: some seven tenths of a second from one to the next, then a rest; each of the nine lights up and swells a little as it comes by, and its name with it)
      if (way) { wave = S.net_link < 1 ? -1 : (wave + h / .7) % (WAY.length + 2.5); uWave.value.set(wave, 1); const r = Math.round(wave), f = r >= 0 && r < WAY.length ? Math.exp(-9 * (wave - r) ** 2) : 0; if (f > 0) uMain.value.set(...V(WAY[r]), 0); uMain.value.w = f > .02 ? .55 * f : 0; for (let i = 0; i < WAY.length; i++) lit[i] = .55 + .45 * Math.exp(-3 * (wave - i) ** 2); } else uWave.value.y = 0;
      // (nearer, things grow on the picture less than the place does)
      uBig.value = Math.pow(We / 14, We > 14 ? .75 : .55); { const x = Math.max(0, Math.min(1, (We - 8) / 12)); uFew.value = x * x * (3 - 2 * x); }   // (from farther the little known are dust and the well joined stars)
      { const x = Math.max(0, Math.min(1, (L.lw + 5.32) / .22)); uAhead.value = (o.ahead || 6) * x * x * (3 - 2 * x); }   // (from farther the airway's cell is a picture on its cut face, and in the liver's one thing hides another: what lies in it is seen before that, so many micrometres nearer)
      U.uNetB.value.x = Math.pow(We / 11, .7); if (o.each) o.each(S, U);
      if (o.ride && o.ride.now) o.ride.now(); m1 = NETSAY.from(inn, mat); plates.a = a * (way ? Math.min(1, 1.4 * S.net_link) : mine ? u.w : 0); plates.dt = h; if (plates.a > .004 && NOW.length) NETSAY.show(plates);
    },
  });
};
