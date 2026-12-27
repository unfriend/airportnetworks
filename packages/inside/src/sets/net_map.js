// The map of proteins laid into a cell: each of 9,905 proteins a pearl at its main address, 900 of their links threads of silk between them (data/net_map.bin: models/net_map.mjs says what is measured in it and what is ours).
// Hung in a wing (src/SPEC.md, section 9) over the giver's own cell, by a file of a few lines there (sets/net_nose.js):
//   SETS.net_map = K => netMapSet(K, { TRIP, cell: 'airway', world: {...}, ride })      cell: whose places. TRIP: the wing's own. world: as every level's, unit 1e-6: micrometres of the giver's own cell
//     ride: { head, uniforms, call }  the giver's cell is drawn bent: head its shader functions, call: (P, mc) => the GLSL that moves the point P whose thing's middle is mc (both micrometres)
// NETPROT: the data, once for all cells: .ready(), .load(ms) (a prep: true when it is all there), .n, .name(i), .home[i], .find('GRB2'), .G (NETMAP.graph), .links, .facts(), .card(i): what a chosen protein's card says
const NETPROT = (() => {
  const Z = { n: 0, links: 0 }; let step = 0, names = null, index = null, a = null, b = null;
  Z.ready = () => step > 1;
  // (a piece at a time, for it runs between two frames of whoever is on the way here)
  function* making() {
    const A = k => MODELS.arr('net_map', k), M = MODELS.meta('net_map'), L = A('links'), kinds = A('kinds'), m = kinds.length;
    names = new TextDecoder().decode(A('names')).split('|'); yield; index = new Map(); for (let i = 0; i < names.length; i++) { index.set(names[i], i); if (i % 1200 === 1199) yield; }
    Z.n = M.n; Z.links = M.links; Z.held = A('held'); Z.home = A('home'); Z.own = A('own'); Z.all = A('all'); Z.places = M.places; Z.meta = M; Z.drawn = A('drawn'); Z.kinds = kinds; Z.sure = i => { let c = 0; for (let k = kinds[i]; k; k &= k - 1) c++; return c; };
    a = new Uint16Array(m); b = new Uint16Array(m); let k = 0, p = 0; for (let i = 0; i < Z.n; i++) { let last = i; for (;;) { let d = 0, s = 0, c; do { c = L[p++]; d |= (c & 127) << s; s += 7; } while (c > 127); if (!d) break; last += d; a[k] = i; b[k++] = last; } if (i % 450 === 449) yield; } Z.a = a; Z.b = b;
    Z.G = yield* NETMAP.graph.bits(Z.n, a, b);
  }
  let it = null;
  Z.load = ms => {
    if (step > 1) return true; if (!step) { if (!MODELS.prep('net_map', ms)) return false; step = 1; it = making(); return false; }
    const end = performance.now() + Math.min(ms || 1.5, 1.5); do if (it.next().done) { step = 2; it = null; return true; } while (performance.now() < end); return false;
  };
  Z.name = i => names[i]; Z.find = s => (index && index.has(s) ? index.get(s) : -1);
  Z.facts = () => ({ placed: Z.n, drawn: Z.drawn.length, links: Z.links, held: Z.meta.held });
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
  const { THREE } = K, set = K.newSet(o.name || 'net_map'), L = (o.TRIP || TRIP).level(set, o.world), U = NETKIT.uni(), U2 = NETKIT.uni(), D = NETPROT, SUB = 5, MANY = D.drawn.length * 2, PICK = 300, half = 16.2, q = v => Math.max(0, Math.min(255, Math.round(255 * (v / (2 * half) + .5))));
  FX.of(set).fog(3.2, .10); U2.uNetB = U.uNetB;
  const info = D.meta[o.cell], scale = D.meta.scale, P = MODELS.arr('net_map', o.cell), M = info.mid === false || !o.ride ? null : MODELS.arr('net_map', o.cell + 'Mid'), GA = MODELS.arr('net_map', o.cell + 'Gates'), n = D.n, mid = i => (M ? [q(M[2 * i] * scale), q(M[2 * i + 1] * scale)] : [0, 0]), ball = info.ball, tall = info.tall, UP = info.up;
  const pos = new Float32Array(3 * n); for (let i = 0; i < 3 * n; i++) pos[i] = P[i] * scale; const V = i => [pos[3 * i], pos[3 * i + 1], pos[3 * i + 2]]; yield true;
  // (what lies in the nucleus is seen through its wall: it takes its depth from where the way of looking goes in, and is the dimmer the deeper it lies)
  const uBall = { value: new THREE.Vector4(...ball) }, uTint = { value: new THREE.Vector4(1, .32, .26, 0) }, uMain = { value: new THREE.Vector4(0, 0, 0, 0) }, uBig = { value: 1 }, uAhead = { value: 0 }, uFew = { value: 0 }, HEAD = (o.ride ? o.ride.head : '') + `
uniform vec4 uBall, uTint, uMain; uniform float uBig, uAhead, uFew; vec2 nmMid(vec2 b) { return (b - 0.5) * ${(2 * half).toFixed(3)}; }
vec3 nmIn(vec3 P, vec3 F, mat4 W) { const vec3 S = vec3(1.0, ${tall.toFixed(4)}, 1.0); mat3 R = mat3(W); float s2 = dot(R[0], R[0]); vec3 o = ((P - (W * vec4(uBall.xyz, 1.0)).xyz) * R) / s2 / S, d = (F * R) / s2 / S; float r = uBall.w * 1.012, a = dot(d, d), b = dot(o, d), k = b * b - a * (dot(o, o) - r * r); return dot(o, o) < r * r ? P + F * ((sqrt(max(k, 0.0)) - b) / a) : P; }
`, ride = (p, mc) => (o.ride ? o.ride.call(p, mc) : ''), uniforms = Object.assign({ uBall, uBig, uAhead, uFew, uTint, uMain }, o.ride && o.ride.uniforms), RIDE = { head: HEAD, uniforms, depth: o.ride && o.ride.depth }, two = `{ vec2 ma = nmMid(iMid.xy), mb = nmMid(iMid.zw); ${ride('A', 'ma')} ${ride('B', 'mb')} }`;
  // ---- the proteins: as stars are, a few great ones and many small: by how many they are known to meet
  const far = Math.hypot(half, half), mag = i => Math.min(1, Math.log10(1 + D.G.deg[i]) / 2.7), size = i => .024 + .095 * Math.pow(mag(i), 2.8), key = c => (typeof c === 'string' ? FX.lin(c) : c);
  const pe = NETKIT.pearls(set, n, U, { ride: RIDE, key: .9, shine: .45, lit: .95, move: `r *= uBig * (1.0 - 0.62 * uFew * (1.0 - iAux.y * uNet.w) * (1.0 - smoothstep(0.065, 0.17, lit))); { float ch = iAux.y * uNet.w, main = uMain.w * step(distance(iPos.xyz, uMain.xyz), 1e-3); r *= 1.0 + 0.45 * ch + 1.3 * main; lit = max(lit, 0.8 * ch); col = mix(col, uTint.rgb, uTint.w * ch); lit = max(lit, main); vec2 mc = nmMid(iAux.zw); ${ride('P', 'mc')} }`, last: 'vec3 in1 = nmIn(P, F, W); float deep = dot(in1 - P, F); if (deep > 0.0) { D = in1; vS.x *= 1.0 - 0.62 * smoothstep(0.0, 1.5, deep / (uBall.w * length(W[0].xyz))); } D += F * (uAhead * length(W[0].xyz));' });
  { const c = info.up[1] ? [0, 0] : [0, 7]; for (let i = 0; i < n; i++) { const m = mid(i), p = V(i), R = Math.hypot(p[0] - c[0], (info.up[1] ? p[2] : p[1]) + c[1]) / far, g = mag(i); NETKIT.pearl(pe, i, p, size(i), NET_ROOM[D.home[i]], .06 + .7 * g * g * g, .02 + .55 * Math.min(1, R) + .04 * (i % 7) / 7, m[0], m[1]); if (i % 700 === 699) yield true; } }
  // ---- a link's way: two bends that meet where it lies in its cord with others that run its way (models/net_map.mjs), or in a gate of the nucleus; its colour goes from the one room's to the other's
  const gates = []; for (let i = 0; i < GA.length; i += 3) gates.push([GA[i] * scale, GA[i + 1] * scale, GA[i + 2] * scale]);
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], len = a => Math.hypot(a[0], a[1], a[2]), dist = (a, b) => len(sub(a, b)), unit = a => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }, on = (a, b, k) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], within = i => D.home[i] === 1 || D.home[i] === 2, C = ball, out = p => [p[0] - C[0], (p[1] - C[1]) / tall, p[2] - C[2]], IV = FX.lin('#ffdf9e'), VI = MODELS.arr('net_map', o.cell + 'Via'), RU = MODELS.arr('net_map', o.cell + 'Run');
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
  const silk = (n, U, o1) => NETKIT.silk(set, n, U, Object.assign({ ride: RIDE, sub: SUB, sheen: .4, base: .36, lit: .7, move: `A = iA.xyz; B = iB.xyz; col = mix(iOa.xyz, iOb.xyz, k); ${two}`, last: '{ float mid = sin(3.14159 * s); on *= 1.0 - 0.55 * mid * mid * smoothstep(0.5, 2.5, l); } vec3 in1 = nmIn(P, V, W); float deep = dot(in1 - P, V); if (deep > 0.0) { D = in1; on *= 1.0 - 0.6 * smoothstep(0.0, 1.5, deep / (uBall.w * sc)); } D += V * (uAhead * sc);' }, o1));
  // (the best attested come first, and are the strongest)
  const th = silk(MANY, U, {}); { let k = 0; const N = D.drawn.length; for (let i = 0; i < N; i++) { const l = D.drawn[i], f = i / N; let m = [VI[3 * i] * scale, VI[3 * i + 1] * scale, VI[3 * i + 2] * scale], t = [RU[3 * i] / 127, RU[3 * i + 1] / 127, RU[3 * i + 2] / 127]; if (within(D.a[l]) && within(D.b[l])) [m, t] = round(V(D.a[l]), V(D.b[l]), m, t); k = lay(th, k, D.a[l], D.b[l], .006 + .012 * Math.pow(1 - f, 2.5), .06 + .5 * Math.pow(1 - f, 2), .02 + .5 * f, m, t); if (i % 50 === 49) yield true; } }
  yield true;
  // one protein's own links: laid when it is chosen
  const pi = silk(PICK * 2, U2, { lit: 1, order: 46.5 }); pi.name = 'net-chosen'; pi.visible = false; pi.geometry.instanceCount = 0;
  yield true;
  // the chosen one's name and its best known partners', beside them
  const say = NETKIT.names(set, 16, U2, { ride: RIDE, move: `r *= uBig; { vec2 mc = nmMid(iAux.zw); ${ride('P', 'mc')} }` });
  L.g.add(th, pi, pe, say); let was = '', grow = 0, tint = 0, kept = 0;
  function choose(sel) {
    if (sel === was) return; was = sel; const i = /^map:/.test(sel) ? D.find(sel.slice(4)) : -1, flu = sel === 'flu'; tint = flu ? .7 : 0; kept = i >= 0 || flu ? 1 : 0; uMain.value.w = 0; pi.visible = say.visible = false;
    if (i >= 0) { const some = D.partners(i, PICK).some.map(p => p[0]), mine = new Set([i, ...some]); NETKIT.choose(U, pe, th, k => mine.has(k), () => false); let k = 0; some.forEach((j, r) => { const f = Math.pow(1 - r / some.length, 2.2); k = lay(pi, k, i, j, .0045 + .0125 * f, .06 + .5 * f, 0, ...free(i, j)); }); pi.geometry.instanceCount = k; pi.sent(); pi.visible = k > 0; grow = 0; uMain.value.set(...V(i), 1);
      // (named: of the twelve the panel lists those whose names do not lie on one another)
      const c = V(i), put = [[...c]], L1 = [[D.name(i), c, size(i) * 2.6, 1, 1, ...mid(i)]], up = UP[1] ? 2 : 1; for (const [j] of D.partners(i, 12).some) { const p = V(j); if (put.some(o => Math.abs(o[up] - p[up]) < .5 && Math.abs(o[0] - p[0]) < 1.9)) continue; put.push(p); L1.push([D.name(j), p, size(j) * 1.5, p[0] < c[0] ? -1 : 1, .8, ...mid(j)]); } say.say(L1); }
    else if (flu) NETKIT.choose(U, pe, th, k => D.held[k], k => { const l = D.drawn[k >> 1]; return D.held[D.a[l]] || D.held[D.b[l]]; });
  }
  // while nobody is chosen, five of the best known in sight have their names: well apart, near the middle of what one looks at (round a headset's wearer that is wherever the cell lies: low before him, not straight on); looked for anew once the view has come to rest somewhere else
  const best = [...Array(n).keys()].sort((i, j) => D.G.deg[j] - D.G.deg[i]).slice(0, 260), _m = new THREE.Matrix4(), _v = new THREE.Vector3(), HUBS = 5; let hubs = [], from = 9, rest = 0; yield true;
  function hubsNow(lw, dt) {
    rest = Math.abs(lw - hubsNow.at) < 1e-4 ? rest + dt : 0; hubsNow.at = lw; if (rest < .25 || (hubs.length && Math.abs(lw - from) < .06)) return; from = lw; th.updateWorldMatrix(true, false); _m.copy(GL.world.matrixWorld).invert().multiply(th.matrixWorld); const L1 = [], at = [], xr = TRIP.view.xr, far = xr ? 2.8 : 3.6, wide = xr ? .46 : .34, high = xr ? .34 : .24; let cx = 0, cy = 0, c = 0;
    if (xr) { for (const i of best) { _v.set(pos[3 * i], pos[3 * i + 1], pos[3 * i + 2]).applyMatrix4(_m); const d = far - _v.z; if (d < 1.2 || d > 6.5) continue; cx += _v.x / d; cy += _v.y / d; c++; } cx = Math.max(-.2, Math.min(.2, cx / (c || 1))); cy = Math.max(-.8, Math.min(.1, cy / (c || 1))); }
    for (const i of best) { _v.set(pos[3 * i], pos[3 * i + 1], pos[3 * i + 2]).applyMatrix4(_m); const d = far - _v.z; if (d < 1.3 || d > 6.5) continue; const x = _v.x / d, y = _v.y / d; if (Math.abs(x - cx) > wide || Math.abs(y - cy) > high || at.some(q => Math.abs(q[0] - x) < .13 && Math.abs(q[1] - y) < .06)) continue; at.push([x, y]); L1.push([D.name(i), V(i), size(i) * 1.5, x < 0 ? -1 : 1, 1, ...mid(i)]); if (L1.length === HUBS) break; }
    hubs = L1; say.say(L1);
  } hubsNow.at = 9;
  yield true; const balls = NETMAP.balls(pos, n, 2.5);
  return Object.assign(set, {
    balls, most: PICK, params: { net_map: 0, net_node: 0, net_link: 0, net_sel: '', net_xr: 0 }, U, pos, pe, th, pi, trip: o.TRIP, world0: o.world,
    update(S, t, dt) {
      const a = S.net_map || 0; if (!L.put(S) || a <= 0) { L.g.visible = false; return; } FX.of(set).uMelt.value = a; const W = Math.pow(10, L.lw + .30) / (o.world.unit || 1); say.uName.x = NETKIT.degrees(S.net_xr ? 1.3 : .62);
      choose(S.net_sel || ''); const u = U.uNet.value, h = Math.min(.1, dt || .016); u.x = S.net_node; u.y = S.net_link; u.w += Math.max(-h / .3, Math.min(h / .3, kept - u.w)); if (kept) uTint.value.w = tint; grow = Math.min(1, grow + h / .7); U2.uNet.value.y = grow; U2.uNet.value.x = u.w * grow; if (!kept && u.w <= 0) { hubsNow(L.lw, h); say.visible = hubs.length > 0; U2.uNet.value.x = u.x; say.uName.z = a * Math.min(1, rest * 4); } else { from = 9; hubs = []; say.uName.z = uMain.value.w * u.w; } pi.visible = pi.geometry.instanceCount > 0 && u.w > 0 && uMain.value.w > 0;
      // (nearer, things grow on the picture less than the place does)
      uBig.value = Math.pow(W / 14, W > 14 ? .75 : .55); { const x = Math.max(0, Math.min(1, (W - 8) / 12)); uFew.value = x * x * (3 - 2 * x); }   // (from farther the little known are dust and the well joined stars)
      if (o.cell === 'airway') { const x = Math.max(0, Math.min(1, (L.lw + 5.32) / .22)); uAhead.value = 6 * x * x * (3 - 2 * x); }   // (from farther the cell is a picture on its cut face: what lies in it is seen before that)
      U.uNetB.value.x = Math.pow(W / 14, .7); if (o.each) o.each(S, U);
    },
  });
};
