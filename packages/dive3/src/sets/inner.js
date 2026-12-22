// All the way in 3, the organs under the wall (D3_INNER): a stand-in (src/SPEC.md, "The stand-ins"), in the set contract, until the scene builder S5's own
// file takes its place at this path. The cavity's lining and a few organs as balls, seen through the opening in the wall. The lining is the
// trunk's own outline, 7 mm inside the skin and closed at both ends, seen from its inner side alone: from wherever you look in through the glass or
// the opening there is a wall behind (S5 keeps this). It stands there from the first moment the wall is glass.
// The haze closes past uClose units, and in AR your room comes in past some 5 (look.js, uEdge); the far wall of the cavity lies there before the opening has filled the view:
// so what is farther is drawn in towards the focus, in the order it lies, and stays inside: a wall behind the opening until the body goes.
// (The wall alone, by its dullness: an organ out there goes into the haze as it did, behind the wall.)
const INNER_IN = `void d3Move(inout vec3 p, inout vec3 n, inout vec4 at, inout vec4 q) {
  float k = length(uCI[0].xyz) * length(modelMatrix[0].xyz), r = length(p) * k, m = 0.96 * (uEdge.y > 0.0 ? min(uClose.x, sqrt((uEdge.x - 1.0) / uEdge.y)) : uClose.x), a = 0.6 * m; if (r > a && vCol.a > 0.9) p *= (a + (m - a) * (1.0 - exp((a - r) / (m - a)))) / r;
}`;
function* D3_INNER(set, K, F) {
  const U = ZF('size_person') / 2, m = new StMesh(), p = (x, y, z) => stP([x, y, z], U), e = (x, y, z, r, col) => m.ball(p(x, y, z), r.map(v => v / U), 10, 16, { col, rough: .35 }, v => diveRotP(v));
  const red = [.42, .06, .05], pink = [.55, .20, .16], tan = [.50, .26, .18];
  { const T = PL.body.stations, y0 = -.045, y1 = .485, n = 20, k = 28, IN = .007, at = (j, a) => {
      const f = j / n, y = y0 + (y1 - y0) * f, h = y + .877, end = Math.pow(Math.max(0, 1 - Math.pow(Math.abs(2 * f - 1), 5)), .5); let i = 0; while (i < T.length - 2 && h < T[i + 1][0]) i++;
      const g = stSm(T[i][0], T[i + 1][0], h), [w, b, d] = [1, 2, 3].map(q => T[i][q] + (T[i + 1][q] - T[i][q]) * g), e = 2 / PL.body.exponent(h), c = Math.cos(a), s = Math.sin(a);
      return [.030 + (w - IN) * end * Math.sign(c) * Math.pow(Math.abs(c), e), y, (b + d) / 2 + ((b - d) / 2 - IN) * end * Math.sign(s) * Math.pow(Math.abs(s), e)];
    }, P = (j, i) => p(...at(j, 2 * Math.PI * (i + .5) / k)), sub = (a, b) => a.map((v, q) => v - b[q]);
    yield* m.ringing(n + 1, k, (j, i) => { const J = Math.min(n - 1, Math.max(1, j)), o = p(.03, y0 + (y1 - y0) * j / n, 0), q = P(j, i); let N = stUnit(stCross(sub(P(J, i + 1), P(J, i - 1)), sub(P(J + 1, i), P(J - 1, i)))); if (stDot(N, sub(P(J, i), o)) > 0) N = N.map(v => -v); return [q, N, { col: [.23, .045, .04], rough: 1, wet: 0, ao: .6 }]; }); }
  e(.078, .205, .03, [.05, .075, .04], pink); yield; e(.03, .335, .03, [.05, .055, .045], red); yield; e(-.03, .06, .02, [.09, .05, .035], tan); yield; e(.05, .03, .02, [.06, .06, .04], tan); yield; e(-.05, .13, -.05, [.03, .05, .025], red);
  yield; const g = yield* m.geoing(); yield;
  return stParts(set, set.L, [{ name: 'organs', size: .3 / U, levels: [{ px: 8, geo: g }], mat: (l, geo) => D3.mat('wet', { geo, leave: true, move: INNER_IN }), share: .3, over: 1.2, from: .03, to: -1.9, leave: [-1.2, -1.88, 36, 1.2], born: false }], 'inner');
}
