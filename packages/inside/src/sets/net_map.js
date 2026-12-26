// The map of proteins laid into a cell: each of 9,905 proteins a pearl at its main address, 900 of their links threads of silk between them (data/net_map.bin: models/net_map.mjs says what is measured in it and what is ours).
// Hung in a wing (src/SPEC.md, section 9) over the giver's own cell, by a file of a few lines there (sets/net_nose.js):
//   SETS.net_map = K => netMapSet(K, { TRIP, cell: 'airway', world: {...}, ride })      cell: whose places. TRIP: the wing's own. world: as every level's, unit 1e-6: micrometres of the giver's own cell
//     ride: { head, uniforms, call }  the giver's cell is drawn bent: head its shader functions, call: (P, mc) => the GLSL that moves the point P whose thing's middle is mc (both micrometres)
// NETPROT: the data, once for all cells: .ready(), .load(ms) (a prep: true when it is all there), .n, .name(i), .home[i], .find('GRB2'), .G (NETMAP.graph), .links, .facts(), .card(i): what a chosen protein's card says
const NETPROT = (() => {
  const Z = { n: 0, links: 0 }; let step = 0, names = null, index = null, a = null, b = null;
  Z.ready = () => step > 3;
  Z.load = ms => {
    if (step > 3) return true; if (!step) { if (!MODELS.prep('net_map', ms)) return false; step = 1; return false; }
    const A = k => MODELS.array('net_map', k), M = MODELS.meta('net_map');
    if (step === 1) { names = new TextDecoder().decode(A('names')).split('|'); index = new Map(names.map((s, i) => [s, i])); Z.n = M.n; Z.links = M.links; Z.held = A('held'); Z.home = A('home'); Z.own = A('own'); Z.all = A('all'); Z.places = M.places; Z.meta = M; step = 2; return false; }
    if (step === 2) { const L = A('links'), m = A('kinds').length; a = new Uint16Array(m); b = new Uint16Array(m); let k = 0, p = 0; for (let i = 0; i < Z.n; i++) { let last = i; for (;;) { let d = 0, s = 0, c; do { c = L[p++]; d |= (c & 127) << s; s += 7; } while (c > 127); if (!d) break; last += d; a[k] = i; b[k++] = last; } } Z.a = a; Z.b = b; step = 3; return false; }
    Z.G = NETMAP.graph(Z.n, a, b); Z.drawn = A('drawn'); const kinds = A('kinds'); Z.sure = i => { let c = 0; for (let k = kinds[i]; k; k &= k - 1) c++; return c; }; Z.kinds = kinds; step = 4; return true;
  };
  Z.name = i => names[i]; Z.find = s => (index && index.has(s) ? index.get(s) : -1);
  Z.facts = () => ({ placed: Z.n, drawn: Z.drawn.length, links: Z.links, held: Z.meta.held });
  // (the partners the best attested first, then the best known)
  Z.partners = (i, most) => NETMAP.partners(Z.G, i, { most, by: (j, l) => 1e5 * Z.sure(l) + Z.G.deg[j] });
  Z.card = i => { const p = Z.partners(i, 12); return { name: names[i], address: Z.places[Z.home[i]], also: Z.places.filter((_, k) => k !== Z.home[i] && Z.all[i] >> k & 1), links: p.all, self: !!Z.own[i], held: !!Z.held[i], partners: p.some.map(([j]) => names[j]) }; };
  return Z;
})();
// a room's own colour, a little brighter than the thing itself in the picture
const NET_ROOM = ['#c9d2da', '#b7abf6', '#f0a2d8', '#79d2bd', '#ecd193', '#ff9a68', '#93d884', '#9bd6c4', '#cde07a', '#86c4ef', '#9a8af6', '#ead09a', '#74d0de'];
function netMapSet(K, o) {
  const { THREE } = K, set = K.newSet(o.name || 'net_map'), L = (o.TRIP || TRIP).level(set, o.world), U = NETKIT.uni(), U2 = NETKIT.uni(), D = NETPROT, SUB = 5, MANY = Math.ceil(D.drawn.length * 1.45), PICK = 300, half = 16.2, q = v => Math.max(0, Math.min(255, Math.round(255 * (v / (2 * half) + .5))));
  FX.of(set).fog(3.2, .10); U2.uNetB = U.uNetB;
  const info = D.meta[o.cell], scale = D.meta.scale, P = MODELS.array('net_map', o.cell), M = info.mid === false || !o.ride ? null : MODELS.array('net_map', o.cell + 'Mid'), GA = MODELS.array('net_map', o.cell + 'Gates'), n = D.n, mid = i => (M ? [q(M[2 * i] * scale), q(M[2 * i + 1] * scale)] : [0, 0]), ball = info.ball, tall = info.tall, UP = info.up;
  const pos = new Float32Array(3 * n); for (let i = 0; i < 3 * n; i++) pos[i] = P[i] * scale; const V = i => [pos[3 * i], pos[3 * i + 1], pos[3 * i + 2]];
  // (what lies in the nucleus is seen through its wall: it takes its depth from where the way of looking goes in, and is the dimmer the deeper it lies)
  const uBall = { value: new THREE.Vector4(...ball) }, uTint = { value: new THREE.Vector4(1, .32, .26, 0) }, uMain = { value: new THREE.Vector4(0, 0, 0, 0) }, uBig = { value: 1 }, HEAD = (o.ride ? o.ride.head : '') + `
uniform vec4 uBall, uTint, uMain; uniform float uBig; vec2 nmMid(vec2 b) { return (b - 0.5) * ${(2 * half).toFixed(3)}; }
vec3 nmIn(vec3 P, vec3 F, mat4 W) { const vec3 S = vec3(1.0, ${tall.toFixed(4)}, 1.0); mat3 R = mat3(W); float s2 = dot(R[0], R[0]); vec3 o = ((P - (W * vec4(uBall.xyz, 1.0)).xyz) * R) / s2 / S, d = (F * R) / s2 / S; float r = uBall.w * 1.012, a = dot(d, d), b = dot(o, d), k = b * b - a * (dot(o, o) - r * r); return dot(o, o) < r * r ? P + F * ((sqrt(max(k, 0.0)) - b) / a) : P; }
`, ride = (p, mc) => (o.ride ? o.ride.call(p, mc) : ''), uniforms = Object.assign({ uBall, uBig, uTint, uMain }, o.ride && o.ride.uniforms), RIDE = { head: HEAD, uniforms, depth: o.ride && o.ride.depth }, two = `{ vec2 ma = nmMid(iMid.xy), mb = nmMid(iMid.zw); ${ride('A', 'ma')} ${ride('B', 'mb')} }`;
  // ---- the proteins: as stars are, a few great ones and many small: by how many they are known to meet
  const far = Math.hypot(half, half), mag = i => Math.min(1, Math.log10(1 + D.G.deg[i]) / 2.7), size = i => .020 + .085 * Math.pow(mag(i), 2.2), key = c => (typeof c === 'string' ? FX.lin(c) : c);
  const pe = NETKIT.pearls(set, n, U, { ride: RIDE, key: .9, shine: .45, lit: .95, move: `r *= uBig; { float ch = iAux.y * uNet.w, main = uMain.w * step(distance(iPos.xyz, uMain.xyz), 1e-3); r *= 1.0 + 0.45 * ch + 1.3 * main; lit = max(lit, 0.8 * ch); col = mix(col, uTint.rgb, uTint.w * ch); lit = max(lit, main); vec2 mc = nmMid(iAux.zw); ${ride('P', 'mc')} }`, last: 'vec3 in1 = nmIn(P, F, W); float deep = dot(in1 - P, F); if (deep > 0.0) { D = in1; vS.x *= 1.0 - 0.62 * smoothstep(0.0, 1.5, deep / (uBall.w * length(W[0].xyz))); }' });
  { const c = info.up[1] ? [0, 0] : [0, 7]; for (let i = 0; i < n; i++) { const m = mid(i), p = V(i), R = Math.hypot(p[0] - c[0], (info.up[1] ? p[2] : p[1]) + c[1]) / far, g = mag(i); NETKIT.pearl(pe, i, p, size(i), NET_ROOM[D.home[i]], .10 + .62 * g * g, .02 + .55 * Math.min(1, R) + .04 * (i % 7) / 7, m[0], m[1]); } }
  // ---- a link's way: one bend, up over what lies between; round the nucleus where it is in the way; between the nucleus and the rest of the cell through one of its gates, the one that lies best, and many share one: cables
  const gates = []; for (let i = 0; i < GA.length; i += 3) gates.push([GA[i] * scale, GA[i + 1] * scale, GA[i + 2] * scale]);
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], len = a => Math.hypot(a[0], a[1], a[2]), dist = (a, b) => len(sub(a, b)), unit = a => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }, on = (a, b, k) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], within = i => D.home[i] === 1 || D.home[i] === 2, C = ball, out = p => [p[0] - C[0], (p[1] - C[1]) / tall, p[2] - C[2]], IV = FX.lin('#ffeccb');
  const hue = i => key(NET_ROOM[D.home[i]]).map((v, k) => .55 * v + .45 * IV[k]), mean = (a, b) => a.map((v, k) => (v + b[k]) / 2);
  function lay(e, k, i, j, w, light, when) {
    const a = V(i), b = V(j), A = mid(i), B = mid(j), ca = hue(i), cb = hue(j), l = dist(a, b), d = unit(sub(b, a));
    const put = (P0, P1, T0, T1, u0, u1, ma, mb, c0, c1) => { const x = 4 * k, E = e.at; E.iA.set([...P0, w], x); E.iB.set([...P1, w], x); E.iTa.set([...T0, 0], x); E.iTb.set([...T1, 0], x); E.iOa.set([...c0, 0], x); E.iOb.set([...c1, 0], x); E.iCol.set([255, 255, 255, NETKIT.b8(light)], x); E.iAux.set([u0 * 255, u1 * 255, when * 255, 0], x); E.iSee[k] = 255; E.iMid.set([...ma, ...mb], x); k++; };
    if (within(i) !== within(j)) {
      let g = gates[0], s = 1e9; for (const x of gates) { const q = dist(a, x) + dist(x, b); if (q < s) { s = q; g = x; } } const N = unit(out(g)).map(v => (within(i) ? v : -v)), s0 = dist(a, g), s1 = dist(g, b), S = s0 / (s0 + s1), mm = M ? [q(ball[0]), q(ball[2])] : [0, 0], cm = mean(ca, cb);
      put(a, g, on(unit(sub(g, a)), UP, within(i) ? 0 : .5), N, 0, S, A, mm, ca, cm); put(g, b, N, on(unit(sub(b, g)), UP, within(j) ? 0 : -.5), S, 1, mm, B, cm, cb); return k;
    }
    const m = mean(a, b), o1 = out(m), r = len(o1);
    if (within(i)) { const c = on([0, 0, 0], unit(o1), -.35); put(a, b, on(d, c, 1), on(d, c, -1), 0, 1, A, B, ca, cb); return k; }
    const need = C[3] + .25 + .05 * l, side = unit([UP[1] * d[2] - UP[2] * d[1], UP[2] * d[0], -UP[1] * d[0]]), bend = ((i * 7 + j * 13) % 11 - 5) / 5 * .22;
    if (r < need && l > 1.5) { const u = unit(o1), t = on(m, [u[0], u[1] * tall, u[2]], need - r), s0 = dist(a, t), s1 = dist(t, b), S = s0 / (s0 + s1), mm = [Math.round((A[0] + B[0]) / 2), Math.round((A[1] + B[1]) / 2)], cm = mean(ca, cb); put(a, t, on(unit(sub(t, a)), u, .5), d, 0, S, A, mm, ca, cm); put(t, b, d, on(unit(sub(b, t)), u, -.5), S, 1, mm, B, cm, cb); return k; }
    // (no higher than the cell's own lid, or than a little before the cut)
    const top = m[0] * UP[0] + m[1] * UP[1] + m[2] * UP[2], h = Math.max(.12, Math.min(1.15, 4 * (info.lid - top) / l)); put(a, b, on(on(d, UP, h), side, bend), on(on(d, UP, -h), side, -bend), 0, 1, A, B, ca, cb); return k;
  }
  const silk = (n, U, o1) => NETKIT.silk(set, n, U, Object.assign({ ride: RIDE, sub: SUB, sheen: .8, base: .42, lit: .7, move: `A = iA.xyz; B = iB.xyz; col = mix(iOa.xyz, iOb.xyz, k); wa *= 0.55 + 0.45 * abs(2.0 * s0 - 1.0); ${two}`, last: 'vec3 in1 = nmIn(P, V, W); float deep = dot(in1 - P, V); if (deep > 0.0) { D = in1; on *= 1.0 - 0.6 * smoothstep(0.0, 1.5, deep / (uBall.w * sc)); }' }, o1));
  // (the best attested come first, and are the strongest)
  const th = silk(MANY, U, {}), link = new Uint16Array(MANY); { let k = 0; D.drawn.forEach((l, i) => { const f = i / D.drawn.length, was = k; if (k + 2 > MANY) return; k = lay(th, k, D.a[l], D.b[l], .008 + .012 * Math.pow(1 - f, 2.5), .16 + .5 * Math.pow(1 - f, 2), .02 + .5 * f); for (let j = was; j < k; j++) link[j] = i; }); th.geometry.instanceCount = k; }
  // one protein's own links: laid when it is chosen
  const pi = silk(PICK * 2, U2, { lit: 1, order: 60.5 }); pi.name = 'net-chosen'; pi.visible = false; pi.geometry.instanceCount = 0;
  L.g.add(th, pi, pe); let was = '', grow = 0, tint = 0, kept = 0;
  function choose(sel) {
    if (sel === was) return; was = sel; const i = /^map:/.test(sel) ? D.find(sel.slice(4)) : -1, flu = sel === 'flu'; tint = flu ? .7 : 0; kept = i >= 0 || flu ? 1 : 0; uMain.value.w = 0; pi.visible = false;
    if (i >= 0) { const some = D.partners(i, PICK).some.map(p => p[0]), mine = new Set([i, ...some]); NETKIT.choose(U, pe, th, k => mine.has(k), () => false); let k = 0; for (const j of some) k = lay(pi, k, i, j, .014, .8, 0); pi.geometry.instanceCount = k; pi.sent(); pi.visible = k > 0; grow = 0; uMain.value.set(...V(i), 1); }
    else if (flu) NETKIT.choose(U, pe, th, k => D.held[k], k => { const l = D.drawn[link[k]]; return D.held[D.a[l]] || D.held[D.b[l]]; });
  }
  return Object.assign(set, {
    params: { net_map: 0, net_node: 0, net_link: 0, net_sel: '' }, U, pos, pe, th, pi,
    update(S, t, dt) {
      const a = S.net_map || 0; if (!L.put(S) || a <= 0) { L.g.visible = false; return; } FX.of(set).uMelt.value = Math.min(FX.of(set).uMelt.value, a); const W = Math.pow(10, L.lw + .30) / (o.world.unit || 1);
      choose(S.net_sel || ''); const u = U.uNet.value, h = Math.min(.1, dt || .016); u.x = S.net_node; u.y = S.net_link; u.w += Math.max(-h / .3, Math.min(h / .3, kept - u.w)); if (kept) uTint.value.w = tint; grow = Math.min(1, grow + h / .7); U2.uNet.value.y = grow; pi.visible = pi.geometry.instanceCount > 0 && u.w > 0 && uMain.value.w > 0;
      // (nearer, things grow on the picture less than the place does)
      uBig.value = Math.pow(W / 14, .55); U.uNetB.value.x = Math.pow(W / 14, .7); if (o.each) o.each(S, U);
    },
  });
}
