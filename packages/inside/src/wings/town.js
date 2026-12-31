// Vienna round the park, from ten kilometres up to the meadow: the city as it was measured, in our evening. One picture (town.round: src/models/town.mjs and town/) holds the finished light of that evening on
// ground, roofs, yards, rails and trees alike, and all of them wear it: so there is no join between ground and houses, and none to the land outside, whose own picture (evening.around) was made the same way.
// What stands up are the real rows of houses, their roofs, clumps of trees and towers; only their walls have a colour of their own, in the same light. Its alpha says where water is: that is no picture but
// the region's water (d3Water: dark, lighter to the skyline, the sun in it where the sun can be), and below the streets it lies at the foot of its quays.
const CITY_U = 15000, CITY_UP = [4.0, 3.5], cityBorn = Z => { const t = Math.min(1, Math.max(0, (Z - CITY_UP[0]) / (CITY_UP[1] - CITY_UP[0]))); return t * t * (3 - 2 * t); };
// (while the houses are still flat the ground lies a little under them, the park's with the town's: sets/park.js)
const cityUnder = (m, Z) => { const h = Z <= CITY_UP[0] ? 12 * (1 - cityBorn(Z)) : 0; m.polygonOffset = h > 0; m.polygonOffsetUnits = 14e4 * h / Math.pow(10, Z); };
// the net the picture is laid on: TH steps round the spot, closer together to the south-west, where the seat hangs, by RV outwards, each the same share of the way from the park's edge to R1 (src/models/town/polar.py has the same)
const TOWN = (() => {
  const TH = 128, RV = 16, R1 = 2600, DENSE = .4, FACE = 227 * Math.PI / 180, { PI, sin, cos, floor, hypot, atan2, log, min, max } = Math; let edge = null, E = null, N = null;
  const r0 = b => { const d = ((b * 180 / PI) % 360 + 360) % 360, i = floor(d), f = d - i; return (edge[i % 360] * (1 - f) + edge[(i + 1) % 360] * f) / 10; };
  const bearing = u => { const a = (u - .5) * 2 * PI; let x = a; for (let i = 0; i < 30; i++) x -= (x + DENSE * sin(x) - a) / (1 + DENSE * cos(x)); return x + FACE; };
  function net() { if (E) return; edge = FORMS.table('town.edge'); E = new Float64Array((TH + 1) * (RV + 1)); N = new Float64Array(E.length); for (let i = 0; i <= TH; i++) { const b = bearing(i / TH), a = r0(b); for (let j = 0; j <= RV; j++) { const r = a * Math.pow(R1 / a, j / RV), k = j * (TH + 1) + i; E[k] = r * sin(b); N[k] = r * cos(b); } } }
  // a place, metres east and north -> where the picture has it: straight within each half of a square of the net
  function at(e, n, o) {
    let x = (atan2(e, n) - FACE + PI) % (2 * PI); if (x < 0) x += 2 * PI; x -= PI; const b = x + FACE, a = r0(b); let i = min(TH - 1, max(0, floor((.5 + (x + DENSE * sin(x)) / 2 / PI) * TH))), j = min(RV - 1, max(0, floor(log(hypot(e, n) / a) / log(R1 / a) * RV))), f = 0, g = 0;
    for (let q = 0; q < 6; q++) {
      const A = j * (TH + 1) + i, B = A + 1, C = A + TH + 1, D = C + 1, two = (O, P, Q) => { const px = E[P] - E[O], py = N[P] - N[O], qx = E[Q] - E[O], qy = N[Q] - N[O], w = px * qy - py * qx, X = e - E[O], Y = n - N[O]; f = (X * qy - Y * qx) / w; g = (px * Y - py * X) / w; };
      two(A, B, C); if (f + g > 1) { two(D, C, B); f = 1 - f; g = 1 - g; }
      const s = f < 0 ? -1 : f > 1 ? 1 : 0, t = g < 0 ? -1 : g > 1 ? 1 : 0, I = min(TH - 1, max(0, i + s)), J = min(RV - 1, max(0, j + t)); if (I === i && J === j) break; i = I; j = J;
    }
    o[0] = (i + f) / TH; o[1] = (j + g) / RV; return o;
  }
  // the ground: the net itself, and within it, to be seen until the park's own ground is there, the park. uv; how that moves with a metre east and a metre north (the quays)
  function* ground() {
    net(); yield; const w = TH + 1, n = w * (RV + 1), P = new Float32Array(3 * n), U = new Float32Array(2 * n), J = new Float32Array(4 * n), R = new Uint8Array(4 * n), I = [], a = [0, 0], b = [0, 0];
    for (let j = 0; j <= RV; j++, yield) for (let i = 0; i < w; i++) { const k = j * w + i, e = E[k], m = N[k]; P[3 * k] = e / CITY_U; P[3 * k + 2] = -m / CITY_U; U[2 * k] = i / TH; U[2 * k + 1] = j / RV; const s = i > TH / 2 ? -9 : 9, l = hypot(e, m), x = e / l, y = m / l, d = j < RV ? 9 : -9;
      // (along and across: no step may cross the seam, u 0 to 1, in the north-east)
      at(e + y * s, m - x * s, a); at(e + x * d, m + y * d, b); const tu = (a[0] - i / TH) / s, tv = (a[1] - j / RV) / s, ru = (b[0] - i / TH) / d, rv = (b[1] - j / RV) / d; J[4 * k] = tu * y + ru * x; J[4 * k + 1] = -tu * x + ru * y; J[4 * k + 2] = tv * y + rv * x; J[4 * k + 3] = -tv * x + rv * y; R[4 * k + 1] = j ? 0 : 255; R[4 * k + 2] = j === RV ? 255 : j === RV - 1 ? 0 : 0; }
    for (let j = 0; j < RV; j++) for (let i = 0; i < TH; i++) { const A = j * w + i, B = A + 1, C = A + w, D = C + 1; I.push(A, B, C, D, C, B); }
    yield; return yield* made('town ground', P, U, R, { aJ: [J, 4] }, I);
  }
  const REAL = [-632, 688, 1640, 1366.667];   // (park.real: from there east and south, so wide, so high)
  function* core() {
    net(); yield; const Q = 6, w = TH + 1, n = w * Q + 1, P = new Float32Array(3 * n), U = new Float32Array(2 * n), R = Uint8Array.from({ length: 4 * n }, (_, i) => (i % 4 ? 0 : 255)), J = new Float32Array(4 * n), I = [], put = (k, e, m) => { P[3 * k] = e / CITY_U; P[3 * k + 2] = -m / CITY_U; U[2 * k] = (e - REAL[0]) / REAL[2]; U[2 * k + 1] = (REAL[1] - m) / REAL[3]; };
    put(n - 1, 0, 0); for (let j = 0; j < Q; j++) for (let i = 0; i < w; i++) { const s = (j + 1) / Q, k = j * w + i; put(k, E[i] * s, N[i] * s); if (i < TH) { if (j) { const A = k - w; I.push(A, A + 1, k, k + 1, k, A + 1); } else I.push(n - 1, k + 1, k); } }
    yield; return yield* made('town core', P, U, R, { aJ: [J, 4] }, I);
  }
  // (a list as numbers of the card's own kind, a few thousand at a time: all at once a headset missed frames over it, 27 ms in one)
  function* as(Kind, a, f) { const n = a.length, o = new Kind(n); for (let i = 0; i < n;) { const m = min(n, i + 6000); if (f) for (; i < m; i++) o[i] = f(a[i]); else for (; i < m; i++) o[i] = a[i]; if (i < n) yield; } return o; }
  function* made(name, P, U, K, more, I) { const g = new THREE.BufferGeometry(), n = P.length / 3; g.name = name; g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('aUv', new THREE.BufferAttribute(yield* as(Uint16Array, U, v => Math.round(65535 * min(1, max(0, v)))), 2, true)); g.setAttribute('aKind', new THREE.BufferAttribute(K, 4, true)); for (const k in more) g.setAttribute(k, new THREE.BufferAttribute(more[k][0], more[k][1], !!more[k][2]));
    yield; g.setIndex(new THREE.BufferAttribute(yield* as(n > 65535 ? Uint32Array : Uint16Array, I), 1)); yield; g.userData = { box: [[0, 0, 0], [1, 1, 1]], thickMax: 1, tris: I.length / 3 }; let r = 0; const c = [0, 0]; for (let q = 0; q < 2; q++) { let lo = 1e9, hi = -1e9; for (let i = 2 * q; i < 3 * n; i += 3) { lo = min(lo, P[i]); hi = max(hi, P[i]); } c[q] = (lo + hi) / 2; r = hypot(r, (hi - lo) / 2); } g.boundingSphere = new THREE.Sphere(new THREE.Vector3(c[0], 0, c[1]), r + 90 / CITY_U); return g; }
  // the houses of one sector: from [first, last) of the list. Lists of whole decimetres: town/town_out.py
  // (the town's lists, walked once: where each house's corners, faces and walls begin. A piece at a time, since the whole walk is a long step on a headset; lists() gives them, or makes what is left of them at once)
  let T = null; const walk = function* () { const t = {}; for (const k of ['P', 'R', 'F', 'X', 'W', 'cuts', 'towers', 'rings']) t[k] = FORMS.table('town.' + k); let r = 0, f = 0, x = 0, w = 0; const S = t.start = []; for (let p = 0; p * 5 < t.P.length; p++) { if (p % 256 === 255) yield; S.push([r, f, x, w]); const tree = t.P[5 * p + 4] >= 32; for (let k = t.P[5 * p + 2]; k--; r++) { const n = t.R[2 * r + 1]; x += 2 * n; if (!tree && !t.R[2 * r]) w += 3 * n; } for (let k = t.P[5 * p + 3]; k--;) f += 1 + t.F[f]; } S.push([r, f, x, w]); T = t; };
  const lists = () => { if (!T) for (const g = walk(); !g.next().done;); return T; };
  const FAIR = [[.40, .050, .032], [.48, .46, .43], [.050, .22, .25], [.62, .38, .050], [.50, .44, .32], [.060, .12, .34], [.32, .040, .09], [.44, .42, .38], [.11, .27, .10], [.52, .17, .035]];
  const PLASTER = [[.66, .57, .42], [.60, .54, .44], [.70, .64, .52], [.62, .50, .34], [.56, .53, .48], [.68, .60, .47], [.58, .47, .38], [.64, .62, .57]];
  function* houses(runs, park) {
    net(); const t = lists(), P = [], U = [], A = [], C = [], N = [], B = [], each = [], uv = [0, 0]; let turn = 0, had = 0;
    const corner = (e, n, y, along, h, sh, kind, c, nx, nn) => { P.push(e / CITY_U, y / CITY_U, -n / CITY_U); if (park) { uv[0] = (e - REAL[0]) / REAL[2]; uv[1] = (REAL[1] - n) / REAL[3]; } else at(e, n, uv); U.push(uv[0], uv[1]); A.push(along, h, sh, kind); C.push(c[0], c[1], c[2]); N.push(nx, nn); return P.length / 3 - 1; };
    for (const [from, to] of runs) for (let p = from; p < to; p++) {
      if (++turn % 24 === 0 || P.length > had + 900) { had = P.length; yield; } let [r, f, x, w] = t.start[p]; const eave = t.P[5 * p] / 10, ridge = t.P[5 * p + 1] / 10, nr = t.P[5 * p + 2], nf = t.P[5 * p + 3], kt = t.P[5 * p + 4], k = .86 + .26 * ((kt * 7919 % 32) / 31), tint = PLASTER[kt % 8].map(v => v * k), R = [], top = eave, F = [], I = []; if (kt >= 32) continue; let fair = 0; each.push([ridge, F, I]);   // (32 and over: a clump of trees; they stand as trees, vienna.js)
      for (let q = 0; q < nr; q++, r++) { const kind = t.R[2 * r], n = t.R[2 * r + 1], L = []; let e = 0, m = 0; for (let i = 0; i < n; i++, x += 2) { e += t.X[x]; m += t.X[x + 1]; L.push(new THREE.Vector2(e / 10, m / 10)); }
        if (park && !q && L[0].x > 40 && L[0].x < 900 && L[0].y > -70 && L[0].y < 340 && ridge < 16 && hypot(L[0].x - 80, L[0].y - 190) > 60) fair = 1 + floor(Math.abs(sin(L[0].x * 12.9898 + L[0].y * 78.233) * 43758.5453) % 1 * FAIR.length); L.first = P.length / 3; for (const v of L) corner(v.x, v.y, kind ? ridge : top, fair ? 1 : 0, 0, 0, 0, fair ? FAIR[fair - 1] : tint, 0, 0); R.push(L);
        if (kind) continue; let s = 0; for (let i = 0; i < n; i++, w += 3) { const a = L[i], b = L[(i + 1) % n], l = hypot(b.x - a.x, b.y - a.y); if (t.W[w]) { const nx = (b.y - a.y) / l, nn = -(b.x - a.x) / l, h0 = t.W[w + 1] === 255 ? 999 : t.W[w + 1] / 2, h1 = t.W[w + 2] === 255 ? 999 : t.W[w + 2] / 2, q0 = corner(a.x, a.y, -2, s, -2, h0, 1, tint, nx, nn); corner(b.x, b.y, -2, s + l, -2, h1, 1, tint, nx, nn); corner(b.x, b.y, eave, s + l, eave, h1, 1, tint, nx, nn); corner(a.x, a.y, eave, s, eave, h0, 1, tint, nx, nn); (t.W[w] === 1 ? F : B).push(q0, q0 + 1, q0 + 2, q0, q0 + 2, q0 + 3); } s += l; } }
      // (its roof: each face between one ring and those in it)
      for (let q = 0; q < nf; q++) { const n = t.F[f++], S = []; for (let i = 0; i < n; i++) S.push(R[t.F[f++]]); const all = [].concat(...S.map(L => L.map((v, i) => L.first + i))); let up = 0; { const L = S[0]; for (let i = 0, j = L.length - 1; i < L.length; j = i++) up += L[j].x * L[i].y - L[i].x * L[j].y; }
        for (const c of THREE.ShapeUtils.triangulateShape(S[0], S.slice(1))) { const [a, b, d] = c.map(i => all[i]), z = (P[3 * b] - P[3 * a]) * (P[3 * d + 2] - P[3 * a + 2]) - (P[3 * b + 2] - P[3 * a + 2]) * (P[3 * d] - P[3 * a]); if (z < 0) I.push(a, b, d); else I.push(a, d, b); } void up; }
    }
    // (the tall ones first: from low over the park only what looks over the park's own trees is drawn)
    yield; each.sort((a, b) => b[0] - a[0]); yield; const all = [], steps = []; had = 0; for (const [h, F, I] of each) { for (const i of F) all.push(i); for (const i of I) all.push(i); steps.push(h, all.length); if (all.length > had + 6000) { had = all.length; yield; } } yield; const g = yield* whole('town houses', P, U, A, C, N, all, B); g.userData.steps = steps; return g;
  }
  // the clumps of trees among the houses: [east, north, height] of each tree, ten metres or so from one to the next, none nearer the rim than two and a half
  function* trees() {
    const t = lists(), o = []; let turn = 0; const h = (a, b) => { const s = sin(a * 12.9898 + b * 78.233) * 43758.5453; return s - floor(s); };
    for (let p = 0; p * 5 < t.P.length; p++) {
      if (t.P[5 * p + 4] < 32) continue; let [r, , x] = t.start[p]; const n = t.R[2 * r + 1], L = []; let e = 0, m = 0, a = 1e9, b = -1e9, c = 1e9, d = -1e9; for (let i = 0; i < n; i++, x += 2) { e += t.X[x]; m += t.X[x + 1]; L.push([e / 10, m / 10]); a = min(a, e / 10); b = max(b, e / 10); c = min(c, m / 10); d = max(d, m / 10); }
      const high = max(7, t.P[5 * p + 1] / 10), S = 9.5, deep = (e, m) => { let q = 1e9, s = false; for (let i = 0, j = n - 1; i < n; j = i++) { const [x0, y0] = L[i], [x1, y1] = L[j], u = x1 - x0, v = y1 - y0, k = min(1, max(0, ((e - x0) * u + (m - y0) * v) / (u * u + v * v + 1e-9))); q = min(q, hypot(e - x0 - k * u, m - y0 - k * v)); if ((y0 > m) !== (y1 > m) && e < u * (m - y0) / v + x0) s = !s; } return s ? q : -q; }; let had = 0;
      for (let j = floor(c / S); j * S < d; j++) for (let i = floor(a / S); i * S < b; i++) { if ((turn += n + 20) > 1600) { turn = 0; yield; } const e = (i + .5 + .7 * (h(i, j) - .5)) * S, m = (j + .5 + .7 * (h(j, i + 7) - .5)) * S; if (deep(e, m) > 2.4) { o.push([e, m, high * (.72 + .5 * h(i + 3, j))]); had++; } }
      if (!had) { let e = 0, m = 0; for (const q of L) { e += q[0] / n; m += q[1] / n; } if (deep(e, m) > .5) o.push([e, m, high * .85]); }
    }
    return o;
  }
  // the towers: eight sides, ring over ring, each ring where the measured tower narrows
  function* towers() {
    net(); const t = lists(), P = [], U = [], A = [], C = [], N = [], I = [], uv = [0, 0]; let k = 0;
    for (const m of t.towers) { yield; const L = []; for (let i = 0; i < m; i++, k += 4) L.push([0, 1, 2, 3].map(q => t.rings[k + q] / 10)); const top = L[m - 1][0], slim = L[0][1] < 9, c = slim ? [.40, .37, .32] : [.36, .40, .36], b = P.length / 3; at(L[0][2], L[0][3], uv);
      L.forEach(([y, r, e, n]) => { for (let i = 0; i < 6; i++) { const a = (i + .5) * Math.PI / 3; P.push((e + r * 1.05 * cos(a)) / CITY_U, y / CITY_U, -(n + r * 1.05 * sin(a)) / CITY_U); U.push(uv[0], uv[1]); A.push(0, y, 0, 2); C.push(...c); N.push(cos(a), sin(a)); } });
      for (let j = 0; j + 1 < m; j++) for (let i = 0; i < 6; i++) { const a = b + 6 * j + i, d = b + 6 * j + (i + 1) % 6; I.push(a, d, d + 6, a, d + 6, a + 6); } void top; }
    yield; return yield* whole('town towers', P, U, A, C, N, I, []);
  }
  function* whole(name, P, U, A, C, N, I, back) { const n = P.length / 3, K = new Uint8Array(4 * n), H = new Int8Array(2 * n), c = new Uint8Array(4 * n); for (let i = 0; i < n; i++) { if (i % 1500 === 1499) yield; H[2 * i] = Math.round(127 * N[2 * i]); H[2 * i + 1] = Math.round(127 * N[2 * i + 1]); for (let q = 0; q < 3; q++) c[4 * i + q] = Math.round(255 * Math.sqrt(C[3 * i + q])); }
    yield; const p = yield* as(Float32Array, P); yield; const a = yield* as(Float32Array, A); yield; const g = yield* made(name, p, U, K, { aW: [a, 4], aNo: [H, 2, true], aCol: [c, 4, true] }, I.concat(back)); g.userData.front = I.length; return g; }
  return { ground, core, houses, towers, trees, lists, walk, REAL, drop() { T = null; } };
})();
const TOWN_LAND = EARTH.WATER + `uniform sampler2D uHigh; varying highp vec3 vAir, vHaze; uniform highp vec4 uGr; uniform highp vec3 uDusk; uniform highp float uFar;
float cityLift(inout vec3 p) {
  vec3 m = p * 15000.0; m.y += texture2D(uHigh, m.xz / 16500.0 + 0.5).r * 400.0 - dot(m.xz, m.xz) / 12742000.0; p = m / 15000.0;
  return distance((uDraw * vec4(p, 1.0)).xyz, uSeat) * exp2(3.3219281 * uZ) / 2856.0;   // (metres a pixel of the headset)
}
// The light the land stands in (globe.js): all of it by uFar, the land's own at the rim (own 1); so: how much is left to the mood's lights. Gives the way to the eye and how much of the look gets through the air
vec4 cityLand(vec3 p, float own, out float so) {
  mat3 B = mat3(uDraw); vec3 n = vec3(0.0, 1.0, 0.0), E = (uEyeC - uDraw[3].xyz) * B / dot(B[0], B[0]) - p, V = normalize(E);
  ${EARTH.LIGHT} ${EARTH.LAID} float r = max(own, uFar); vAir = mix(uDusk, (0.25 * lSun + lAmb) * uTown3, r); vHaze = lOver * r; so = 1.0 - r;
  float f = r * (1.0 - exp(-max(length(E) * length(B[0]) * exp2(3.3219281 * uZ) * 0.5 * (1.0 - exp(-exp2(3.3219281 * uZ - 12.5508))) / exp2(3.3219281 * uZ - 12.5508) - 13500.0, 0.0) / 30000.0)) * smoothstep(4.9, 4.2, uZ);
  vAir *= 1.0 - f; o *= 1.0 - f; vHaze = vHaze * (1.0 - f) + uAir * mix(vec3(0.54, 0.69, 1.02), vec3(0.70, 0.72, 0.76), smoothstep(0.74, 0.99, f)) * f; return vec4(V, o);
}
`.replace('uniform highp float uFar;', 'uniform highp float uFar; uniform highp vec3 uTown3;');
// the ground. vRag: how it goes into the park, in rags, and out into the land; vQuay: what lies QUAY metres lower along the way you look
const TOWN_GMOVE = TOWN_LAND + `attribute highp vec4 aJ; varying highp vec4 vRag, vWat, vBnk; varying highp vec3 vQuay, vMet; uniform highp float uWhole;
void d3Move(inout vec3 p, inout vec3 n, inout vec4 at, inout vec4 q) {
  float so, w = cityLift(p), r = vKind.y; vec4 V = cityLand(p, 1.0, so); vBake.x = so;
  vRag = vec4(1.3 - 2.3 * r - 1.25 * r * (1.0 - r), 5.0 * r * (1.0 - r), (1.0 - aKind.z) * uWhole, w); if (aJ.x == 0.0 && aJ.y == 0.0) vRag.xy = vec2(1.0, 0.0);
  vec2 e = -V.xz / max(V.y, 0.12) * 6.5 * (1.0 - smoothstep(2.6, 4.5, w)); vQuay = vec3(aJ.x * e.x - aJ.y * e.y, aJ.z * e.x - aJ.w * e.y, 0.0); vQuay.z = step(1e-7, dot(vQuay.xy, vQuay.xy));
  // (vBnk: what stands in the water where one looks, so far beyond it and so high as a bank with its trees; and what lies between it and the sun)
  float far = 1.0 - smoothstep(2.5, 9.0, w); vec2 o = -V.xz / max(V.y, 0.12) * clamp(0.8 * w, 11.0, 24.0) * far, z = normalize(uKey.xz) * clamp(1.1 * w, 26.0, 44.0) * far; vBnk = vec4(aJ.x * o.x - aJ.y * o.y, aJ.z * o.x - aJ.w * o.y, aJ.x * z.x - aJ.y * z.y, aJ.z * z.x - aJ.w * z.y);
  vWat = vec4((uEyeC - uDraw[3].xyz) * mat3(uDraw) / dot(uDraw[0].xyz, uDraw[0].xyz) - p, V.w); vMet = vec3(p.xz * 15000.0, w);
}`;
const TOWN_GROUND = `varying highp vec3 vAir, vHaze, vQuay, vMet; varying highp vec4 vRag, vWat, vBnk; uniform sampler2D uPic; uniform highp vec3 uSun;
${WATER_LIT}
void d3Body(inout Surf s, vec3 L) {
  vec4 c = texture2D(uPic, vUv); float z = 0.30 * smoothstep(1.2, 4.5, vMet.z), k = smoothstep(0.38 - z, 0.62 + z, c.a) * (1.0 - step(0.5, vKind.x)), g = vRag.x;   // (z: from far off the bank is no knife's edge but as wide as a pixel, or it goes in steps)
    // (the park's picture has no water)
   vec3 wet = vec3(0.0);
  if (k > 0.002) {
    float b = 1.0; vec3 own = c.rgb; if (vQuay.z > 0.5) { vec4 d = texture2D(uPic, vUv + vQuay.xy); b = smoothstep(0.38 - z, 0.62 + z, d.a); own = mix(own, d.rgb, b); }
    float open = smoothstep(0.20, 0.62, texture2D(uPic, vUv + vBnk.xy).a), sunny = smoothstep(0.20, 0.62, texture2D(uPic, vUv + vBnk.zw).a) * clamp(own.g * 34.0, 0.45, 1.0);
    wet = waterLit(normalize(vWat.xyz), vMet.xy, vMet.z, open, sunny) * vWat.w + vHaze;
    wet = mix(vec3(0.098, 0.088, 0.070) * (vAir + vBake.x * 0.8) + vHaze, wet, b);   // (the wall of the quay)
    // (a brook between walls, a few pixels wide: water, wall and bank by turns made a black dashed line of it. From so far off it is of one tone with what lies round it)
    { vec4 q = texture2D(uPic, vUv, 3.5); wet = mix(wet, q.rgb * 0.8 * vAir + vHaze, smoothstep(1.0, 2.2, vMet.z) * smoothstep(0.75, 0.45, q.a)); }
  }
  if (vRag.y > 0.004) g += vRag.y * texture2D(uNoise, L.xz * 210.0).b;
  s.sun = 1.0; s.ao = 1.0; s.glow = mix(c.rgb * vAir + vHaze, wet, k); s.alb = c.rgb * (vBake.x * (1.0 - k)); d3Hz.y *= clamp(g, 0.0, 1.0) * vRag.z;
}
`;
// the houses: roofs, clumps of trees (aW.w 0) wear the ground's picture; a wall (1) or a tower (2) has its own colour in the light that picture was made in (KS WARM, KA COOL over FLAT: town/relight.py): the sun by how it stands
// to it and over the shade of the houses across the way, the sky by how much of it a street leaves
const TOWN_MOVE = TOWN_LAND + `attribute highp vec4 aW; attribute highp vec2 aNo; varying highp vec4 vW; varying highp vec3 vSunny, vShady; uniform highp float uRise;
void d3Move(inout vec3 p, inout vec3 n, inout vec4 at, inout vec4 q) {
  p.y *= uRise; float so, w = cityLift(p); cityLand(p, 1.0, so); vBake.x = so; vW = aW; n = vec3(0.0, 1.0, 0.0); vKind = vec4(w, smoothstep(1.5, 0.5, w), 0.0, 0.0);
  if (aW.w > 0.5) { float t = clamp(-0.927 * aNo.x + (aW.w > 1.5 ? 0.12 : 0.0), 0.0, 1.0); vSunny = vCol.rgb * vec3(1.92, 1.72, 1.24) * (0.47 * t); vShady = vCol.rgb * (vec3(0.226, 0.348, 0.576) * 0.34 + vec3(0.040, 0.032, 0.023)); }
  else { vSunny = vShady = vec3(0.0); }
}`;
const TOWN_BODY = `varying highp vec3 vAir, vHaze, vSunny, vShady; varying highp vec4 vW; uniform sampler2D uPic;
void d3Body(inout Surf s, vec3 L) {
  vec3 c = texture2D(uPic, vUv).rgb; float near = smoothstep(0.75, 0.25, vKind.x);
  // (a roof one looks at from its own street: the picture has a metre and a half a texel there, so it keeps only the tone; tiles in the light its slope takes)
  if (vW.w < 0.5 && near > 0.0) {
    vec3 n = normalize(cross(dFdx(L), dFdy(L))); n *= sign(n.y); vec2 m = L.xz * 15000.0; float k = fract(vCol.r * 91.0 + vCol.b * 37.0), up = 1.0 - n.y, row = 0.5 + 0.5 * sin(17.0 * L.y * 15000.0), y = dot(texture2D(uPic, vUv, 2.0).rgb, vec3(0.3, 0.6, 0.1)); vec4 h = texture2D(uNoise, m / 9.0), H = texture2D(uNoise, m / 57.0);
    vec3 t = up > 0.03 ? mix(vec3(0.200, 0.098, 0.066), vec3(0.150, 0.128, 0.112), step(0.62, k)) * (0.80 + 0.40 * h.r) * (1.0 - 0.12 * row * smoothstep(0.25, 0.08, vKind.x)) : vec3(0.165, 0.158, 0.146) * (0.90 + 0.2 * h.r);
    t *= (vec3(2.06, 1.75, 1.13) * max(dot(n, vec3(-0.927, 0.375, 0.0)), 0.0) + vec3(0.226, 0.348, 0.576) * n.y) * (0.72 + 0.55 * H.g) * clamp(y / 0.13, 0.7, 1.15); c = mix(c, 0.82 * t, near);
  }
  if (vW.w < 0.5 && vW.x > 0.5) { vec3 n = normalize(cross(dFdx(L), dFdy(L))); n *= sign(n.y); c = mix(c, vCol.rgb * (0.58 + 0.30 * texture2D(uNoise, L.xz * 4000.0).r) * (vec3(1.92, 1.72, 1.24) * max(dot(n, vec3(-0.927, 0.375, 0.0)), 0.0) + vec3(0.226, 0.348, 0.576) * n.y) * clamp(0.35 + dot(c, vec3(0.3, 0.6, 0.1)) / 0.16, 0.5, 1.1), 0.86 * smoothstep(5.0, 1.5, vKind.x)); }   // (the fair: booths and rides, each of its own colour)
  if (vW.w > 0.5) {
    float h = vW.y, soft = 1.2 + vKind.x, low = clamp(h / 16.0, 0.0, 1.0); vec3 a = vSunny * clamp(0.5 + (h - vW.z) / (2.0 * soft), 0.0, 1.0) + vShady * (vW.w > 1.5 ? 1.7 : 0.35 + 0.85 * low);
    if (vW.w < 1.5) {
      vec2 f = abs(fract(vec2(vW.x / 3.2, (h - 0.7) / 3.9)) - vec2(0.5, 0.55)); float e = 0.5 * vKind.x, pane = clamp((0.20 - f.x) * 3.2 / (e + 0.05) + 0.5, 0.0, 1.0) * clamp((0.27 - f.y) * 3.9 / (e + 0.05) + 0.5, 0.0, 1.0);
      a = mix(a * 0.80, mix(a, vec3(0.055, 0.066, 0.085), 0.80 * pane), vKind.y); a *= h < 4.2 ? 0.78 : 1.0;
    }
    c = a;
  }
  s.sun = 1.0; s.ao = 1.0; s.glow = c * vAir + vHaze; s.alb = c * vBake.x;
}
`;
SETS.city = function (K) {
  const set = K.newSet('city'), Lkey = DIVE_LKEY.city, L = ZL(Lkey), U = ZF(Lkey) / 2, sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, P = [], zAt = r => Math.log10(2 * r / DIVE.air), HAND = REGION_CITY.from, high = { value: null };
  // the ground's height out to 8 km, one picture of 96 x 96, read by every corner
  const heights = function* () { const n = 96, d = new Uint8Array(4 * n * n); for (let j = 0; j < n; j++, yield) for (let i = 0; i < n; i++) { const e = ((i + .5) / n - .5) * 16500, s = ((j + .5) / n - .5) * 16500; d[4 * (j * n + i)] = Math.max(0, Math.min(255, Math.round(255 * PL.ground(e, -s) / 400))); d[4 * (j * n + i) + 3] = 255; } const t = new THREE.DataTexture(d, n, n, THREE.RGBAFormat); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; t.name = 'city heights'; return t; };
  function add(name, geo, mat, o) { const m = new THREE.Mesh(geo, mat), f = diveRotP([PL.body.Fo[0], PL.body.Fo[1], 0]); m.name = name; m.position.set(-f[0] / U, (diveFoot() + (o.up || 0)) / U, -f[2] / U); m.visible = false; m.renderOrder = o.order || 0; m.frustumCulled = !!o.cull; set.group.add(m); set.mats.push(mat); set.prime.push(geo); P.push(Object.assign({ name, mesh: m, mat, geo }, o)); }
  const uDusk = { value: new THREE.Vector3() }, uFar = { value: 0 }, uTown3 = { value: new THREE.Vector3(1, 1, 1) }, uWhole = { value: 1 }, uCore = { value: 1 }, uRise = { value: 1 };
  function light(Z) { EARTH.light(Z); const c = D3.u.uKeyC.value, h = .8 + .5 * sm(3.5, 4.1, Z); uFar.value = sm(2.95, 3.45, Z); uDusk.value.set((.06 * c.x + .11) * h, (.06 * c.y + .095) * h, (.06 * c.z + .06) * h); uTown3.value.set(1, 1, 1); uWhole.value = Math.min(1, Math.max(0, (HAND - Z) / (HAND - REGION_CITY.solid))); uCore.value = uWhole.value * sm(2.90, 3.10, Z); uRise.value = Math.max(.02, cityBorn(Z)); }
  const LOW = [[1.3, 30], [1.6, 20], [1.95, 0], [2.2, 0], [2.6, -2]], seen = (S, Z) => { let i = 0; while (i < LOW.length - 2 && Z > LOW[i + 1][0]) i++; const [a, b] = [LOW[i], LOW[i + 1]], h = a[1] + (b[1] - a[1]) * Math.min(1, Math.max(0, (Z - a[0]) / (b[0] - a[0]))); let lo = 0, hi = S.length / 2; while (lo < hi) { const m = lo + hi >> 1; if (S[2 * m] >= h) lo = m + 1; else hi = m; } return lo ? S[2 * lo - 1] : 0; };
  const disc = (r, Z) => Math.min(1, .063 * Math.pow(2 * r / Math.pow(10, Z), 2)), lay = [];
  const stuff = (geo, ground, pic) => D3.mat('dry', { geo, pull: true, move: ground ? TOWN_GMOVE : TOWN_MOVE, body: ground ? TOWN_GROUND : TOWN_BODY, uniforms: Object.assign({ uHigh: high, uDusk, uFar, uTown3, uPic: { value: FORMS.tex(pic) } }, EARTH.some('uSun', 'uAmb', 'uAir', 'uEs', 'uGr', 'uGl', 'uHz', 'uPl', 'uSh', 'uReach'), ground ? { uWhole: pic === 'park.real' ? uCore : uWhole } : { uRise }) });
  // (the ground goes over the land it lies on: a blend, its depth kept)
  const laid = (geo, pic) => { const m = EARTH.over(stuff(geo, true, pic)); m.depthWrite = true; lay.push(m); return m; }, here = (p, Z) => Z <= p.from && Z > p.to, count = p => Math.min(p.geo.drawRange.count, p.geo.index.count);
  const built = function* () {
    high.value = yield* heights(); yield; for (const k of ['town.round', 'park.real']) { const t = FORMS.tex(k); t.anisotropy = 4; if (k === 'town.round') { t.wrapS = THREE.RepeatWrapping; t.needsUpdate = true; } }
    for (const k of ['P', 'R', 'F', 'X', 'W', 'cuts', 'towers', 'rings']) { FORMS.table('town.' + k); yield; } yield* TOWN.walk(); yield;
    { const g = yield* TOWN.core(); yield; add('ground', g, laid(g, 'park.real'), { up: 1.2, from: HAND, to: 2.90, order: 8, share: Z => .5 * disc(600, Z) }); yield; }
    { const g = yield* TOWN.ground(); yield; add('ground', g, laid(g, 'town.round'), { up: .8, from: HAND, to: zAt(2300), order: 8, share: Z => .5 * disc(2600, Z) }); yield; }
    const c = TOWN.lists().cuts; const D = new Map(); for (let i = 0; i + 3 < c.length; i += 3) { const park = c[i] === 6, far = c[i + 1], n = park ? 'park' : (c[i] === 3 || c[i] === 4 ? c[i] : far ? 'rest' : c[i] === 5 ? 5 : 'east') + ' ' + far; if (!D.has(n)) D.set(n, { park, far, runs: [] }); D.get(n).runs.push([c[i + 2], c[i + 5]]); }   // (the thin sectors in one piece: a drawing each for eight hundred triangles was a waste)
    for (const [n, { park, far, runs }] of D) { const g = yield* TOWN.houses(runs, park); yield; add('houses ' + n, g, stuff(g, false, park ? 'park.real' : 'town.round'), { from: CITY_UP[0], to: far ? 2.2 : 1.2, cull: true, share: .05, over: 1.2 }); yield; }
    { const g = yield* TOWN.towers(); yield; add('towers', g, stuff(g, false, 'town.round'), { from: CITY_UP[0], to: 1.0, share: .01 }); yield; } TOWN.drop();
  };
  return Object.assign(set, {
    L, Lkey, child: diveChild('city'), files: [], far: 'town.round', prime: [], labels: [],
    build() { P.length = 0; return built(); },
    drawn: Z => Z <= HAND && Z > zAt(480),
    update(S) { const Z = S.dz; light(Z); for (const p of P) { if (!(p.mesh.visible = here(p, Z))) continue; const u = p.geo.userData; if (u.front) p.geo.setDrawRange(0, DIVE.xr ? u.steps ? seen(u.steps, Z) : u.front : Infinity); } for (const m of lay) cityUnder(m, Z); },
    load(Z) { return P.filter(p => here(p, Z)).map(p => ({ family: p.mat.userData.d3.family, share: typeof p.share === 'function' ? p.share(Z) : p.share, over: p.over || 1.05, ops: D3.ops(p.mat).f, name: p.name })); },
    counts(Z) { const c = { draws: 0, tris: 0, points: 0, segs: 0, glass: 0, models: [] }; if (!set.drawn(Z)) return c; for (const p of P) if (here(p, Z)) { c.draws++; c.tris += count(p) / 3; } return c; },
    sdf: p => Math.hypot(p[0], p[1], p[2]) - 1, contains(p, r = 0) { return set.sdf(p) + r <= 1e-12; },
    cover(Z, view = 1) { const s = Math.pow(10, L - Z), F = dqRot(DIVE.Q.city, set.F || [0, 0, 0]); return diveDiscCover(Math.hypot(F[0], F[2]) * s, s, view); },
  });
};
