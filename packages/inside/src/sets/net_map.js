// The map of proteins laid into a cell: each of 9,905 proteins a pearl at its main address, 900 of their links threads of silk between them (data/net_map.bin: models/net_map.mjs says what is measured in it and what is ours).
// Hung in a wing (src/SPEC.md, section 9) over the giver's own cell:
//   SETS.net_map = K => netMapSet(K, { cell: 'liver', world: {...}, ride })      cell: whose places. world: as every level's, unit 1e-6: micrometres of the giver's own cell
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
const NET_ROOM = ['#d9d3c4', '#a99cf0', '#e58fd0', '#f07fa6', '#f2b45c', '#ff9166', '#7fd18c', '#8fd6c0', '#c7dc6a', '#74c4ee', '#8f7ff5', '#f3e2a0', '#62d3d6'];
function netMapSet(K, o) {
  const { THREE } = K, set = K.newSet(o.name || 'net_map'), L = TRIP.level(set, o.world), U = NETKIT.uni(), D = NETPROT, SUB = 3, PIECES = 2, PICK = 300, half = 16.2, q = (v, m) => Math.max(0, Math.min(255, Math.round(255 * (v / (2 * half) + .5))));
  if (typeof FXMELT !== 'undefined' && FX.of(set).uDeep) FX.of(set).fog(3.2, .10);
  const scale = D.meta.scale, P = MODELS.array('net_map', o.cell), M = MODELS.array('net_map', o.cell + 'Mid'), GA = MODELS.array('net_map', o.cell + 'Gates'), info = D.meta[o.cell], n = D.n, at = (i, c) => P[3 * i + c] * scale, mid = i => [q(M[2 * i] * scale), q(M[2 * i + 1] * scale)], ball = info.ball;
  const pos = new Float32Array(3 * n); for (let i = 0; i < 3 * n; i++) pos[i] = P[i] * scale;
  // (what lies in the nucleus is seen through its wall: it takes its depth from where the way of looking goes in)
  const uBall = { value: new THREE.Vector4(...ball) }, HEAD = (o.ride ? o.ride.head : '') + `
uniform vec4 uBall; uniform float uBig; vec2 nmMid(vec2 b) { return (b - 0.5) * ${(2 * half).toFixed(3)}; }
vec3 nmIn(vec3 P, vec3 F, mat4 W) { vec3 c = (W * vec4(uBall.xyz, 1.0)).xyz, o = P - c; float r = uBall.w * length(W[0].xyz) * 1.012, b = dot(o, F), k = dot(o, o) - r * r; return k < 0.0 ? P + F * (sqrt(b * b - k) - b) : P; }
`, ride = (p, mc) => (o.ride ? o.ride.call(p, mc) : ''), uniforms = Object.assign({ uBall, uBig: { value: 1 } }, o.ride && o.ride.uniforms);
  const RIDE = { head: HEAD, uniforms, depth: o.ride && o.ride.depth };
  const pe = NETKIT.pearls(set, n, U, { ride: RIDE, key: .95, shine: .5, lit: .85, move: `r *= uBig; { vec2 mc = nmMid(iAux.zw); ${ride('P', 'mc')} }`, last: 'D = max(dot(nmIn(P, F, W) - P, F), 0.0) > 0.0 ? nmIn(P, F, W) : D;' });
  const far = Math.hypot(half, half), size = i => .055 + .030 * Math.min(1, Math.log10(1 + D.G.deg[i]) / 2.6);
  for (let i = 0; i < n; i++) { const m = mid(i), R = Math.hypot(at(i, 0), at(i, 2)) / far; NETKIT.pearl(pe, i, [at(i, 0), at(i, 1), at(i, 2)], size(i), NET_ROOM[D.home[i]], .35, .02 + .55 * R + .04 * (i % 7) / 7, m[0], m[1]); }
  // ---- a link's way: up and over in a bend; between the nucleus and the rest of the cell through one of its gates, the one that lies best, and many share one: cables
  const gates = []; for (let i = 0; i < GA.length; i += 3) gates.push([GA[i] * scale, GA[i + 1] * scale, GA[i + 2] * scale]);
  const V = (i) => [at(i, 0), at(i, 1), at(i, 2)], dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]), inside = i => D.home[i] === 1 || D.home[i] === 2;
  function wayOf(i, j) {
    const a = V(i), b = V(j), l = dist(a, b), C = ball, r = C[3];
    if (inside(i) !== inside(j)) { let g = gates[0], s = 1e9; for (const x of gates) { const d = dist(a, x) + dist(x, b); if (d < s) { s = d; g = x; } } const N = [(g[0] - C[0]) / r, (g[1] - C[1]) / r, (g[2] - C[2]) / r], up = inside(i) ? 1 : -1, e = .5 * Math.min(dist(a, g), dist(g, b)); return [a, [g[0], g[1], g[2]], b, N.map(v => v * up), e]; }
    const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + (inside(i) ? .10 : .26) * l + (inside(i) ? 0 : .12), (a[2] + b[2]) / 2]; if (!inside(i)) { const d = [m[0] - C[0], m[1] - C[1], m[2] - C[2]], k = Math.hypot(...d), need = r + .35 + .05 * l; if (k < need) for (let c = 0; c < 3; c++) m[c] = C[c] + d[c] / k * need; } else { const d = [m[0] - C[0], m[1] - C[1], m[2] - C[2]], k = Math.hypot(...d); if (k > r - .2) for (let c = 0; c < 3; c++) m[c] = C[c] + d[c] / k * (r - .2); }
    return [a, m, b, null, 0];
  }
  const mix = (a, b, t) => a + (b - a) * t;
  function lay(e, at0, i, j, look) { const [a, m, b, N] = wayOf(i, j), A = mid(i), B = mid(j), h = PIECES / 2, pts = []; const T = N || [(b[0] - a[0]), (b[1] - a[1]), (b[2] - a[2])], tl = Math.hypot(...T) || 1, t = T.map(v => v / tl), s0 = dist(a, m), s1 = dist(m, b);
    // (two bends that meet at m running along t; at each end it leaves its pearl upwards)
    const e0 = [m[0] - a[0], m[1] - a[1], m[2] - a[2]].map((v, c) => 1.6 * v / s0 - .6 * t[c]), e1 = [b[0] - m[0], b[1] - m[1], b[2] - m[2]].map((v, c) => 1.6 * v / s1 - .6 * t[c]), S = s0 / (s0 + s1), put = (k, P0, P1, T0, T1, u0, u1, ma, mb) => { const x = 4 * k, E = e.at; E.iA.set([...P0, look.w], x); E.iB.set([...P1, look.w], x); E.iTa.set([...T0, 0], x); E.iTb.set([...T1, 0], x); E.iCol.set(look.col, x); E.iAux.set([u0 * 255, u1 * 255, look.when * 255, look.seed || 0], x); E.iSee[k] = 255; E.iMid.set([...ma, ...mb], x); };
    // (its middle rides with what lies there: the gate with the nucleus, a bend's top with the mean of its ends)
    const mm = N ? [q(ball[0]), q(ball[2])] : [Math.round((A[0] + B[0]) / 2), Math.round((A[1] + B[1]) / 2)]; put(at0, a, m, e0, t, 0, S, A, mm); put(at0 + 1, m, b, t, e1, S, 1, mm, B); return at0 + 2; }
  const th = NETKIT.silk(set, D.drawn.length * PIECES, U, { ride: RIDE, sub: SUB, sheen: .9, base: .4, lit: .75, uniforms: {}, move: `{ vec2 ma = nmMid(iMid.xy), mb = nmMid(iMid.zw); ${ride('A', 'ma')} ${ride('B', 'mb')} }`, last: 'D = nmIn(P, V, W);' });
  const GOLD = FX.lin('#f3c676').map(v => NETKIT.b8(Math.sqrt(v))), PALE = FX.lin('#ffe9c0').map(v => NETKIT.b8(Math.sqrt(v)));
  { let k = 0; D.drawn.forEach((l, i) => { k = lay(th, k, D.a[l], D.b[l], { w: .016, col: [...GOLD, 110], when: .02 + .5 * i / D.drawn.length }); }); }
  // one protein's own links: laid when it is chosen
  const pi = NETKIT.silk(set, PICK * PIECES, U, { ride: RIDE, sub: SUB, sheen: 1, base: .5, lit: 1, order: 60.5, uniforms: {}, move: `{ vec2 ma = nmMid(iMid.xy), mb = nmMid(iMid.zw); ${ride('A', 'ma')} ${ride('B', 'mb')} }`, last: 'D = nmIn(P, V, W);' }); pi.name = 'net-chosen'; pi.visible = false; pi.geometry.instanceCount = 0;
  L.g.add(th, pi, pe); let was = null, shown = [];
  function choose(sel) {
    if (sel === was) return; was = sel; const i = /^map:/.test(sel) ? D.find(sel.slice(4)) : -1, flu = sel === 'flu'; shown = [];
    if (i >= 0) { shown = D.partners(i, PICK).some.map(p => p[0]); const mine = new Set([i, ...shown]); NETKIT.choose(U, pe, th, k => mine.has(k), () => false); let k = 0; for (const j of shown) k = lay(pi, k, i, j, { w: .02, col: [...PALE, 150], when: 0 }); pi.geometry.instanceCount = k; pi.sent(); pi.visible = k > 0; }
    else { pi.visible = false; pi.geometry.instanceCount = 0; NETKIT.choose(U, pe, th, flu ? k => D.held[k] : null, flu ? k => { const l = D.drawn[k >> 1]; return D.held[D.a[l]] || D.held[D.b[l]]; } : null); }
  }
  return Object.assign(set, {
    params: { net_map: 0, net_node: 0, net_link: 0, net_sel: '' }, U, pos, pe, th, pi,
    update(S) {
      const a = S.net_map || 0; if (!L.put(S) || a <= 0) { L.g.visible = false; return; } FX.of(set).uMelt.value = Math.min(FX.of(set).uMelt.value, a);
      choose(S.net_sel || ''); U.uNet.value.x = S.net_node; U.uNet.value.y = S.net_link; if (o.each) o.each(S, U);
    },
  });
}
