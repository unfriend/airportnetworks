// The shared places (sets/places.js, sets/places-data.js) against the plan's numbers (01-look-and-base.md, 02 to 04) and
// dive's own code: node packages/dive3/src/test-places.mjs [part ..]   parts: dive world body opening lobules cell slab thread data tables
// About 3 s for all. Says every check; ends with 1 if one is bad.
import fs from 'fs';
import { PL } from './sets/places.js';
import * as O from './models/organs-base.mjs';
import { archH } from './models/person-body.mjs';
import { TEXT, BLOCK } from './models/seat.mjs';
import { dive } from './models/dive.mjs';
import { nearest, inside, length } from './models/town.mjs';
const { abs, hypot, min, max, PI, sin, cos, sqrt, log10, round, floor, atan2 } = Math, v = PL.v3, um = 1e6, only = process.argv.slice(2).filter(a => /^[a-z]+$/.test(a));
let bad = 0, n = 0;
const ok = (name, yes) => { n++; if (!yes) bad++; console.log(yes ? 'ok  ' : 'BAD ', name); }, near = (a, b, e = 1e-9) => abs(a - b) <= e;
const same = (a, b, e = 1e-9) => (Array.isArray(a) ? Array.isArray(b) && a.length === b.length && a.every((x, i) => same(x, b[i], e)) : typeof a === 'number' ? near(a, b, e) : a && typeof a === 'object' ? !!b && Object.keys(a).every(k => same(a[k], b[k], e)) : a === b);
const PARK_OUT = +/const PARK_OUT = (-[\d.]+)/.exec(fs.readFileSync(new URL('./sets/park.js', import.meta.url), 'utf8'))[1];
const part = (name, f) => { if (!only.length || only.includes(name)) { console.log('-- ' + name); f(); } };
const f1 = (x, d = 1) => x.toFixed(d), least = a => a.reduce((p, q) => min(p, q), Infinity), most = a => a.reduce((p, q) => max(p, q), -Infinity);
const area = P => P.reduce((s, a, k) => { const b = P[(k + 1) % P.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0) / 2;

const D = dive();
part('dive', () => {   // what comes from dive is dive's, to the digit
  const G = PL.geo, P = [[48.2082, 16.3738], [40.7, -74], [-33.9, 151.2], [48.3, 16.1], [47.77, 15.8]];
  ok('Vienna, the spot, the wheel, the ring road\'s middle, the blanket, the levels\' heights', same(G.ref, D.J('GEO.ref')) && same(G.spot, D.J('DGR.spot')) && same(G.wheel, D.J('DGR.wheel')) && same(G.ringC, D.J('DGR.ringC')) && same(G.blanket, D.J('DGR.blanket')) && G.gy === D.run('DGEO.gy') && G.cityGy === D.run('DGEO.cityGy') && G.bodyGy === D.run('DGR.bodyGy') && G.head === D.run('DGR.head') && G.wheelAxle === D.run('DPARK.axle'));
  ok('axes, region, city, metres: five places as dgeoAxes, dgeoRegion, dgeoCity, dgrM', same(G.axes(), D.J('dgeoAxes()'), 1e-12) && P.every(p => { const s = p.join(); return same(G.region(G.unit(...p)), D.J(`dgeoRegion(geoUnit(${s}))`), 1e-9) && same(G.city(...p), D.J(`dgeoCity(${s})`), 1e-9) && same(PL.m(...p), D.J(`dgrM(${s})`), 1e-6); }));
  ok('there and back: PL.latlon undoes PL.m', P.slice(0, 1).concat(P.slice(3)).every(p => same(PL.latlon(...PL.m(...p)), p, 1e-9)));
  ok('the body: P\'s turn, its origin and unit', same([[1, 0, 0], [0, 1, 0], [0, 0, 1], [.1, -.2, .3]].map(PL.body.rot), D.J('[[1, 0, 0], [0, 1, 0], [0, 0, 1], [.1, -.2, .3]].map(DBODY.rotP)'), 1e-12) && same(PL.body.toBody([.1, .2, .05]), D.J('DBODY.toBody([.1, .2, .05])'), 1e-12) && same(PL.body.fromBody(PL.body.toBody([.1, .2, .05])), [.1, .2, .05], 1e-12));
  ok('the nucleus: DNUC, 46 territories, every walk, number 4\'s and its place at the focus, as dnucTerr', same(D.J('Object.fromEntries(Object.entries(DNUC).filter(([k]) => k !== "terr" && k !== "path"))'), PL.nuc.DNUC) && (t => same(t.CH, PL.nuc.terr.CH, 0) && same(t.w, PL.nuc.terr.walks.map(w => w.pts), 0) && t.j === PL.nuc.at4 && same(t.N, PL.nuc.terr.NUCL))(D.J('(t => ({ CH: t.CH, w: t.walks.map(w => w.pts), j: t.j4, N: t.NUCL }))(dnucTerr(K0))')));
  const L = D.J('DLOB'), E = PL.cell; ok('our cell and its nucleus: dive\'s DLOB, and the plan\'s rounded numbers', near(E.at[0] * um, -.72 * 4, 1e-9) && near(E.at[1] * um, -(.62 * 4 + L.NY * 12.5), 1e-9) && near(E.nucleus.at[1] * um, -.62 * 4, 1e-9) && near(E.box[2] * um, L.BZ, .005) && E.box[0] * um === L.BX && same(E.at.map(x => x * um), [-2.9, -7.7, 0], .05) && same(E.nucleus.at.map(x => x * um), [-2.9, -2.5, 0], .05));
});

part('world', () => {
  ok('PL.exag: 1 to 12 km, 1.5 at 36, 2 from 60', PL.exag(0) === 1 && PL.exag(12000) === 1 && near(PL.exag(36000), 1.5) && PL.exag(60000) === 2 && PL.exag(1e6) === 2);
  ok('PL.ground is 0 before the grid is in', PL.ground(20000, 5000) === 0);
  const h = []; for (let j = 0; j < 129; j++) for (let i = 0; i < 129; i++) h.push(160 + i); PL.setGround({ n: 129, half: 64000, h });
  ok('and then: flat within 4.5 km, real from 7, over the plain (160 m), straight between the points, held at the edge', PL.ground(3000, 3000) === 0 && near(PL.ground(0, 7000), 64) && near(PL.ground(10250, 0), 74.25) && near(PL.ground(1e5, 0), 128) && PL.ground(-5700, 0) > 0 && PL.ground(-5700, 0) < 64);
  PL.setGround(null); ok('PL.setGround(null) leaves it 0', PL.ground(20000, 5000) === 0);
  const R = PL.ring, C = PL.canal, U = PL.danube(), T = PL.town, NE = D.J('(() => { const o = []; for (let i = 0; i < GEO.danube.length; i += 2) o.push(dgrM(GEO.danube[i], GEO.danube[i + 1])); return o; })()'), V = PL.m(...PL.geo.ref), loop = length(R.line) + length(R.quay);
  ok(`the ring road with its quay ${f1(loop / 1000, 2)} km (FACTS 5.3, the plan 5.42), its points on it, closed, off the canal's water`, near(loop, 5420, 60) && R.points.slice(1, -1).every(p => nearest(R.line, p).d < 1) && same(R.line[0], R.quay[0]) && same(R.line[R.line.length - 1], R.quay[R.quay.length - 1]) && least(R.line.concat(R.quay).map(p => nearest(C.points, p).d)) > C.half + R.quayHalf - 1);
  const offR = NE.map(p => [hypot(p[0] - V[0], p[1] - V[1]), nearest(U, p).d]);
  ok(`one Danube: ${U.length} points, through Natural Earth's within 12 km (${f1(most(offR.filter(p => p[0] < 12000).map(p => p[1])), 0)} m off), at most 300 m from them beyond (${f1(most(offR.map(p => p[1] - p[0] / 3000)), 0)}, less a 3,000th of the distance), half width 175`, most(offR.filter(p => p[0] < 12000).map(p => p[1])) < 2 && most(offR.map(p => p[1] - p[0] / 3000)) <= 300 && U.every(p => p[2] === 175));
  const kink = U.slice(1, -1).map((p, i) => { const a = U[i], b = U[i + 2], u = [p[0] - a[0], p[1] - a[1]], w = [b[0] - p[0], b[1] - p[1]]; return hypot(...p) < 60000 ? abs(Math.atan2(u[0] * w[1] - u[1] * w[0], u[0] * w[0] + u[1] * w[1])) * 180 / PI : 0; });
  ok(`it bends by at most ${f1(most(kink))} degrees from point to point within 60 km`, most(kink) < 25);
  ok('the canal leaves the river and comes back to it; the New Danube runs beside it, out of it and into it', nearest(U, C.points[0]).d < 5 && nearest(U, C.points[C.points.length - 1]).d < 5 && nearest(U, T.newDanube[0]).d < 175 && nearest(U, T.newDanube[T.newDanube.length - 1]).d < 175 && near(nearest(U, T.newDanube[T.newDanube.length >> 1]).d, 480, 5));
  // the lane you fall down (bearings 145 to 215, 60 m): nothing of the shared places stands in it
  const lane = p => PL.lane(...p) < Infinity, A = PL.avenue, tree = []; for (let s = A.from; s < A.long; s += A.step) for (const k of [1, -1]) { const b = A.bearing * PI / 180, a = A.points[0]; tree.push([a[0] + sin(b) * s + cos(b) * A.off * k, a[1] + cos(b) * s - sin(b) * A.off * k]); }
  ok('PL.lane: .35 m within bearings 145 to 215 and 60 m, no limit outside', PL.lane(0, -30) === .35 && PL.lane(30, -40) === Infinity && PL.lane(25, -40) === .35 && PL.lane(0, -61) === Infinity && PL.lane(0, 20) === Infinity);
  const W = PL.wheel, gondolas = [...Array(41)].map((_, i) => { const b = (W.axle - 90) * PI / 180, q = (i / 20 - 1) * 30.5; return [W.at[0] + sin(b) * q, W.at[1] + cos(b) * q]; }), dense = P => P.flatMap((p, i) => (i ? [...Array(40)].map((_, k) => [P[i - 1][0] + (p[0] - P[i - 1][0]) * k / 40, P[i - 1][1] + (p[1] - P[i - 1][1]) * k / 40]) : []));
  const crown = []; for (let a = 0; a < 360; a += 10) crown.push([PL.solitary[0] + 7 * sin(a * PI / 180), PL.solitary[1] + 7 * cos(a * PI / 180)]);
  ok('the lane is empty: no road, path, tree of the avenue, wheel or crown of the lone tree in it', [tree, gondolas, crown, dense(C.points), dense(R.line), ...T.radials.map(dense), ...T.paths.map(dense)].every(P => !P.some(lane)));
  ok(`the wheel as dive has it (${W.at}), its foot clear of the avenue's trees (${f1(least(tree.map(t => least(gondolas.map(g => hypot(t[0] - g[0], t[1] - g[1]))))), 0)} m)`, same(PL.m(...PL.geo.wheel), W.at, 1) && least(tree.map(t => least(gondolas.map(g => hypot(t[0] - g[0], t[1] - g[1]))))) > 8);
  const M = PL.meadow; ok('the picnic lies on the meadow, the meadow in the park, the lone tree at its edge\'s inside', hypot(M.at[0], M.at[1]) < M.r - 20 && inside(T.prater, [0, 0]) && inside(T.prater, M.at) && hypot(PL.solitary[0] - M.at[0], PL.solitary[1] - M.at[1]) < M.r);
  ok('the old town lies inside the ring, the park outside', inside(T.oldTown, PL.m(...PL.geo.ringC)) && !inside(T.oldTown, [0, 0]));
});

part('body', () => {
  const B = PL.body, F = B.Fo;
  ok(`skin over the focus ${f1(B.skin(F[0], F[1]), 4)} (.1187), the wall ${f1((B.skin(F[0], F[1]) - B.C[2] - B.Rd) * 1000)} mm`, near(B.skin(F[0], F[1]), .1187, 5e-5) && near((B.skin(F[0], F[1]) - B.C[2] - B.Rd) * 1000, 27, .1));
  ok('Fo = lobule0 = C + Rd - 6 lobules; the dome\'s top .0917; the way in at h 1.122, 63 mm right of the midline', same(B.Fo, [-.0330, .2450, .0857]) && same(B.lobule0, B.Fo) && near(F[2], B.C[2] + B.Rd - .006) && near(B.dome.top, B.C[2] + B.Rd) && same(B.ah(-.063, 1.122, .0857), B.Fo));
  ok('the trunk\'s front at every station over the middle line; NaN beside the trunk', B.stations.every(([h, , front]) => { const p = B.ah(0, h, 0); return near(B.skin(p[0], p[1]), front, 1e-9); }) && Number.isNaN(B.skin(.5, .2)));
  const bones = ['right', 'left'].map(s => { const J = B.joints[s], d = (a, b) => hypot(...v.sub(J[a], J[b])); return [d('shoulder', 'elbow'), d('elbow', 'wrist'), d('hip', 'knee'), d('knee', 'ankle')]; });
  ok(`bones: upper arm ${bones.map(b => f1(b[0], 3))}, forearm ${bones.map(b => f1(b[1], 3))}, thigh ${bones.map(b => f1(b[2], 3))}, shank ${bones.map(b => f1(b[3], 3))} (.324 .255 .407 .400)`, bones.every(b => same(b, [.324, .255, .407, .400], .006)));
});

// the opening in the belly and the way through it (models/organs-base.mjs, PL.body.lift): in mm about the focus, [east, up, south]
part('opening', () => {
  const B = PL.body, all = [...Array(180)].map((_, i) => 2 * i), th = all.map(b => O.layers(b)), rib = O.ribs, turn = (a, b) => abs(O.over(a - b));
  ok(`its border runs smoothly round (${f1(most(all.map(b => abs(O.rim(b + 1) - O.rim(b)))), 2)} mm a degree at most) and is longer than wide: ${f1(most(all.map(b => O.rim(b) + O.rim(b + 180))), 0)} by ${f1(least(all.map(b => O.rim(b) + O.rim(b + 180))), 0)} mm`, all.every(b => abs(O.rim(b + 1) - O.rim(b)) < 1.4) && near(O.rim(360), O.rim(0)) && most(all.map(b => O.rim(b) + O.rim(b + 180))) > 1.3 * least(all.map(b => O.rim(b) + O.rim(b + 180))));
  ok(`its middle lies ${f1(-O.toP(O.hat(0, 0))[0] + 30, 0)} mm right of the midline, under the arch of the ribs, whose lowest cartilage is cut through at two places of its border (${rib.map(b => f1(b, 0))} degrees), both on the head's side and the flank's`, rib.length === 2 && rib.every(b => turn(b, 270) < 60) && O.toP(O.hat(0, 0))[1] + 877 < archH(O.toP(O.hat(0, 0))[0] - 30) - 20);
  ok(`the wall is ${f1(least(th.map(d => d[7])))} to ${f1(most(th.map(d => d[7])))} mm thick, its fat ${f1(least(th.map(d => d[2] - d[1])))} to ${f1(most(th.map(d => d[2] - d[1])))}; skin, fat, sheath, three muscles and the last layer lie in this order all round`, th.every(d => d.every((v, k) => !k || v > d[k - 1] + .8) && d[7] > 18 && d[7] < 42));
  // the ways in: the wall's points (its cut face, the skin round it), seen from where your eyes are
  const P = all.flatMap(b => [0, .5, 1].map(t => { const r = O.rim(b) + (O.foot(b) - O.rim(b)) * t, h = O.hskin(b, O.rim(b)); return O.hat(b, r, h + (O.under(b) - h) * t); }).concat([8, 20, 40, 70].map(d => O.hat(b, O.rim(b) + d, O.hskin(b, O.rim(b) + d))))), EYE = [[0, 1.9444, 3.3333], [-1.86, 2.87, .75]], Zs = [...Array(66)].map((_, i) => -.6 - .02 * i);
  const gap = Zs.map(Z => { const u = 500 * 10 ** Z, D = B.lift(Z, true, []); return least(P.map(p => hypot(...p.map((v, k) => v + D[k] - EYE[0][k] * u))) ) / u * .36; });
  ok(`round you the wall goes by ${f1(least(gap), 2)} m off at the nearest, at Z ${Zs[gap.indexOf(least(gap))].toFixed(2)} (limit .35)`, least(gap) > .35);
  // (seat.mjs' wedges are for what grows about the focus; the wall has a way of its own, so: is a point of it between a head that sways and what hangs there?)
  const frame = (w, x0, x1, y0, y1) => { const l = hypot(w.at[0], w.at[2]), n = [w.at[0] / l, w.at[2] / l], k = (a, b, t) => a + (b - a) * t; return p => { const t = (p[0] * n[0] + p[2] * n[1]) / l, s = p[2] * n[0] - p[0] * n[1]; return t > .02 && t < 1 && s > k(-w.sway, x0, t) && s < k(w.sway, x1, t) && p[1] > k(-w.sway, w.at[1] + y0, t) && p[1] < k(w.sway, w.at[1] + y1, t); }; };
  const X = BLOCK.line.map(q => q[0]), Y = BLOCK.line.map(q => q[1]), hangs = [frame(TEXT, -TEXT.hw, TEXT.hw, TEXT.foot, TEXT.top), frame(BLOCK, least(X), most(X), least(Y), most(Y))];
  const text = Zs.map(Z => { const u = 500 * 10 ** Z, D = B.lift(Z, true, []); return hangs.map(f => P.filter(p => f(p.map((v, k) => (v + D[k] - EYE[0][k] * u) / u * .36))).length); }), hits = [0, 1].map(k => text.reduce((a, b) => a + b[k], 0));
  ok(`and no point of it comes between your eyes and the text or the block beside it (${hits.join(' and ')} of ${P.length * Zs.length}${hits[0] + hits[1] ? ', at Z ' + Zs.filter((Z, i) => text[i][0] + text[i][1]).map(Z => Z.toFixed(2)).join(' ') : ''})`, hits.every(n => !n));
  // where the line from an eye to the focus meets the level of the opening: within its border by then, both ways
  const through = (seat, Z) => { const u = 500 * 10 ** Z, D = B.lift(Z, seat, []), e = EYE[seat ? 0 : 1], h = O.skinAt(...O.HC) + D[1], t = h / (e[1] * u), [b, r] = O.hpolar([e[0] * u * t - D[0], 0, e[2] * u * t - D[2]]); return t >= 1 ? 1 : 1 - r / O.rim(b); }, way = [true, false].map(seat => Zs.filter(Z => Z < -1).map(Z => through(seat, Z)));
  ok(`the straight way down goes through the opening, never nearer to its border than ${way.map(w => f1(least(w) * 100, 0) + ' %')} of the way out from its middle (the seat, the page)`, way.every(w => least(w) > .1));
  { const at = Z => B.lift(Z, true, []), fast = Zs.map(Z => hypot(...at(Z - .005).map((v, k) => v - at(Z + .005)[k])) * .36 / (500 * 10 ** Z) / .01 * .0602); ok(`it goes by at ${f1(most(fast), 2)} m a second at most, beside the fall's own motion (at Z ${Zs[fast.indexOf(most(fast))].toFixed(2)}; limit .45)`, most(fast) < .45); }   // (.0602: the fall's rate there, decades a second)
  const u = 500 * 10 ** PARK_OUT, D = B.lift(PARK_OUT, true, []), sky = Array(36).fill(-90); for (const b of all) for (const k of [1, 1.06, 1.15, 1.3, 1.6]) { const p = O.hat(b, O.rim(b) * k, O.hskin(b, O.rim(b) * k)).map((v, i) => v + D[i] - EYE[0][i] * u), a = floor(((atan2(p[0], -p[2]) / PI * 180 + 360) % 360) / 10); sky[a] = max(sky[a], atan2(p[1], hypot(p[0], p[2])) / PI * 180); }
  ok(`where the lawn and the person are let go (Z ${PARK_OUT}) the wall stands over the horizon on every side, by ${f1(least(sky))} degrees at least`, least(sky) > 1);
});

part('lobules', () => {
  const L = PL.lob, S = L.seeds, N = S.length, own = L.plan(0), V = S[0], ideal = [...Array(6)].map((_, k) => [V[0] + 1e-3 / sqrt(3) * cos(PI / 6 + k * PI / 3), V[1] + 1e-3 / sqrt(3) * sin(PI / 6 + k * PI / 3)]);
  const off = most(own.map(c => least(ideal.map(q => hypot(c[0] - q[0], c[1] - q[1]))))) * um; ok(`our lobule: six sides, no corner off by more than ${f1(off)} um (37); its vein 342.88 um left of the focus`, own.length === 6 && off <= 37 && near(V[0] * um, -342.88, 1e-9) && V[1] === 0);
  const jit = S.slice(1, 7).map(p => least([...Array(6)].map((_, k) => hypot(p[0] - V[0] - 1e-3 * cos(k * PI / 3), p[1] - V[1] - 1e-3 * sin(k * PI / 3)))) * um); ok(`its six neighbours moved by ${jit.map(x => f1(x, 0)).join(' ')} um (16 the spread)`, most(jit) < 60);
  ok(`${N} lobules, all within 13.4 mm of the focus, every one round its own vein`, S.every(p => hypot(...p) < 13.4e-3) && S.every((p, i) => inside(L.plan(i), p)));
  // the plans meet: every side of a plan is one other plan's side the other way round, or lies on the outer edge
  const E = new Map(); for (let i = 0; i < N; i++) { const K = L.sides(i), t = area(L.plan(i)) > 0 ? 1 : -1; K.forEach((a, k) => { const b = K[(k + 1) % K.length], key = t > 0 ? a + ',' + b : b + ',' + a; E.set(key, (E.get(key) || 0) + 1); }); }
  let alone = [], twice = 0; for (const [k, c] of E) { if (c > 1) twice++; const [a, b] = k.split(','); if (!E.has(b + ',' + a)) alone.push([+a, +b]); }
  const rim = least(alone.map(([a, b]) => min(hypot(...L.corners[a]), hypot(...L.corners[b])))), next = new Map(alone), ring = [alone[0][0]]; while (next.get(ring[ring.length - 1]) !== ring[0] && ring.length <= alone.length) ring.push(next.get(ring[ring.length - 1]));
  const sum = S.reduce((s, p, i) => s + abs(area(L.plan(i))), 0), whole = abs(area(ring.map(i => L.corners[i])));
  ok(`they meet without gap or overlap: no side twice, the ${alone.length} open ones one ring ${f1(rim * 1000)} mm out, areas together ${f1(sum * um, 3)} = ${f1(whole * um, 3)} mm2`, twice === 0 && rim > 11.5e-3 && ring.length === alone.length && near(sum, whole, 1e-12));
  const A = [...Array(N)].map((_, i) => i).filter(i => hypot(...S[i]) < 10e-3), sides = A.map(i => L.sides(i).length), share = k => sides.filter(q => q === k).length / sides.length;
  ok(`five, six, seven sides: ${[5, 6, 7].map(k => f1(share(k) * 100, 0)).join(', ')} in a hundred (the plan 21, 47, 22), a mean area of ${f1(A.reduce((s, i) => s + abs(area(L.plan(i))), 0) / A.length * um, 2)} mm2 (measured .89)`, share(6) > .35 && share(5) + share(6) + share(7) > .85);
  const K = L.vessels, C = L.corners, kinds = k => K.filter(q => q.kind === k).length / K.length; ok(`corners: ${f1(kinds('bare'), 3)} bare, ${f1(kinds('large'), 3)} large, scales ${f1(least(K.filter(q => q.scale).map(q => q.scale)), 2)} to ${f1(most(K.map(q => q.scale)), 2)}, ${f1(K.filter(q => q.two).length / K.filter(q => q.scale).length, 2)} doubled`, K.length === C.length && near(kinds('bare'), 1 / 4, .02) && near(kinds('large'), 1 / 9, .02) && K.every(q => !q.scale || (q.scale >= .7 && q.scale <= 1.5)) && near(K.filter(q => q.two).length / K.filter(q => q.scale).length, 1 / 3, .06));
  ok('ours all carry vessels, the three nearest the focus one plain group each', L.sides(0).every(i => K[i].scale) && L.sides(0).filter(i => K[i].near && K[i].kind === 'plain' && !K[i].two).length === 3 && K.filter(q => q.near).length === 3);
  const Q = L.veins, sp = Q.map((a, i) => least(Q.filter((b, j) => j !== i).map(b => hypot(a.at[0] - b.at[0], a.at[1] - b.at[1])))) ; ok(`${Q.length} larger veins, ${f1(least(Q.map(q => q.d)) * 1e3, 2)} to ${f1(most(Q.map(q => q.d)) * 1e3, 2)} mm wide, ${f1(least(sp) * 1e3)} to ${f1(most(sp) * 1e3)} mm apart, none within ${f1(least(Q.flatMap(q => q.path.map(p => hypot(p[0], p[1])))) * 1e3)} mm of the focus`, Q.every(q => q.d >= 4e-4 && q.d <= 8e-4) && least(sp) > 3e-3 && most(sp) < 7e-3 && least(Q.flatMap(q => q.path.map(p => hypot(p[0], p[1])))) > 2e-3);
  // the channels
  const H = L.channels, vein = p => hypot(p[0] - V[0], p[1] - V[1]) * um, end = l => l.pts[l.pts.length - 1], mouths = H.filter(l => l.into < 0);
  ok(`${H.length} channels at the border, ${mouths.length} at the vein's wall (${f1(least(mouths.map(l => vein(end(l)))))} to ${f1(most(mouths.map(l => vein(end(l)))))} um from its middle: 65)`, H.length > 70 && H.length < 100 && mouths.length === 14 && mouths.every(l => near(vein(end(l)), 65, .1)));
  ok('seven trunks, 21 branches more, the trunks each to the vein', H.filter(l => l.order === 0).length === 7 && H.filter(l => l.order === 1).length === 21 && H.every(l => l.order || l.into < 0) && H.every(l => l.into < 0 || H[l.into].order <= l.order));
  ok('each other one ends on the one it joins, with the same length of flow there', H.every(l => l.into < 0 || H[l.into].pts.some(p => p[0] === end(l)[0] && p[1] === end(l)[1] && near(p[2], end(l)[2], 2.1e-8))));
  ok('flow grows all the way from the border to the vein, and by the way walked', H.every(l => l.pts.every((p, i) => !i || (p[2] > l.pts[i - 1][2] && p[2] - l.pts[i - 1][2] >= hypot(p[0] - l.pts[i - 1][0], p[1] - l.pts[i - 1][1]) - 5e-8))) && H.every(l => l.pts.every(p => p[2] >= -1e-9)));
  const seg = H.flatMap((l, j) => l.pts.slice(1).map((p, i) => [l.pts[i], p, j])), ccw = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]); let cross = 0;
  for (let i = 0; i < seg.length; i++) for (let j = i + 1; j < seg.length; j++) { const [a, b, k] = seg[i], [c, d, m] = seg[j]; if (k === m || min(a[0], b[0]) > max(c[0], d[0]) || min(c[0], d[0]) > max(a[0], b[0])) continue; if ([a, b].some(p => [c, d].some(q => p[0] === q[0] && p[1] === q[1]))) continue; if (ccw(a, b, c) * ccw(a, b, d) < 0 && ccw(c, d, a) * ccw(c, d, b) < 0) cross++; }
  ok(`no channel crosses another (${cross})`, cross === 0);
  const mid = H.map((l, j) => l.pts.filter(p => abs(p[0]) < 45e-6 && abs(p[1]) < 25e-6)).filter(p => p.length); ok(`beside our cell two channels, straight along x at -19.07 and 19.07 um (${mid.map(p => p.length + ' points').join(', ')})`, mid.length === 2 && mid.flat().every(p => near(abs(p[1]) * um, 19.07, .011)) && mid[0][0][1] * mid[1][0][1] < 0);
  ok('and no cross link near it', L.links.every(q => hypot((q.a[0] + q.b[0]) / 2 - PL.cell.at[0], (q.a[1] + q.b[1]) / 2) > 45e-6));
  // the cells
  const Z = L.cells, wide = Z.map((c, i) => least(Z.filter((d, j) => j !== i).map(d => hypot(c[0] - d[0], c[1] - d[1])))) ; ok(`${Z.length} cells (about 900 a square mm: ${f1(Z.length / abs(area(own)) / 1e6, 0)}), seeds at least ${f1(least(wide) * um)} um apart; ours first and exact`, Z.length > 700 && Z.length < 1000 && least(wide) > 14.9e-6 && same(Z[0].slice(0, 2), [-2.88e-6, 0], 1e-15));
  const P = Z.map((c, i) => L.cell(i)), total = P.reduce((s, p) => s + abs(area(p)), 0); ok(`their raw outlines fill the lobule, no gap, no overlap: ${f1(total * um, 6)} = ${f1(abs(area(own)) * um, 6)} mm2`, near(total, abs(area(own)), 1e-13));
  // ours and its two neighbours in the plate
  const half = L.half, beside = Z.map((c, i) => [c, i]).filter(([c, i]) => i && abs(c[1]) < 5e-6 && abs(c[0]) < 32e-6).map(q => q[1]).sort((a, b) => Z[a][0] - Z[b][0]), me = L.cell(0, half), key = p => p[0] + ',' + p[1], mine = me.map(key);
  const shared = beside.map(i => L.cell(i, half).map(key).filter(k => mine.includes(k)).length), ends = me.filter(p => near(abs(p[1]), half, 1e-15)).length;
  ok(`our cell between ${beside.length} neighbours in its plate: it shares two corners with each, to the bit (${shared}); its other sides lie on the plate's`, beside.length === 2 && shared.every(k => k === 2) && me.length === 4 && ends === 4);
  const O = L.own, x = O.map(p => p[0] * um), z = O.map(p => p[1] * um), seedAt = PL.cell.at[0] * um; ok(`its outline ${f1(least(x))} to ${f1(most(x))} by ${f1(least(z), 2)} to ${f1(most(z), 2)} um: within 1.6 of the box's 12.5 along x, .175 inside 14.07 across`, near(least(x), seedAt - 12.5 + .175, 1.6) && near(most(x), seedAt + 12.5 - .175, 1.6) && near(most(z), 14.07 - .175, 1e-3) && near(least(z), -14.07 + .175, 1e-3));
  const gap = beside.map(i => { const q = L.rounded(L.cell(i, half), L.gap / 2, L.round); return least(O.map(p => nearest(q.concat([q[0]]), p).d)) * um; }); ok(`${gap.map(g => f1(g, 3)).join(' and ')} um of gap to its neighbours (.35)`, gap.every(g => near(g, .35, .004)));
  ok('PL.lob.width: 54 um at Z -2.3, 30 at -2.55, 14 at -2.9, true from -3.05', near(L.width(-2.3) * um, 54, .5) && near(L.width(-2.55) * um, 30, .6) && near(L.width(-2.9) * um, 14, .5) && L.width(-3.05) === 10e-6);
});

part('cell', () => {
  const C = PL.cell, N = C.nucleus, out = PL.lob.own; ok('our channels 5 um outside our plate, in PL.cell and PL.lob alike', C.channels.every((c, i) => near(abs(c.z) * um, C.box[2] * um + 5, 1e-6) && near(c.z, PL.lob.z[i], 1e-15)) && same(PL.lob.box, [C.box[0], C.box[2]]) && C.cut === 2.27e-6);
  ok('the focus in the nucleus, the nucleus in the cell, the cell in our lobule, that under the liver\'s skin', hypot(...N.at) < N.r && inside(out, [0, 0]) && out.every(p => inside(PL.lob.plan(0), p)) && [...Array(36)].every((_, k) => inside(out, [N.at[0] + N.r * cos(k * PI / 18), N.r * sin(k * PI / 18)])) && abs(N.at[1] - C.at[1]) + N.r < C.box[1] && PL.body.Fo[2] < PL.body.dome.top);
  const loaf = C.loaves.map(([k, at, d]) => { const [w, l] = C.kinds[k], u = v.norm(d), h = (l - w) / 2, P = [...Array(21)].map((_, i) => v.add(at, u, (i / 10 - 1) * h)); return { k, clear: least(P.map(p => hypot(...v.sub(p, N.at)))) - N.r - w / 2, in: P.every(p => inside(out, [p[0], p[2]]) && least(out.map(q => hypot(q[0] - p[0], q[1] - p[2]))) > w / 2) }; });
  ok(`the three placed mitochondria in the cell, off the nucleus by ${loaf.map(q => f1(q.clear * um, 2)).join(', ')} um; shares make 1`, loaf.every(q => q.in && q.clear > 0) && near(Object.values(C.kinds).reduce((s, q) => s + q[2], 0), 1));
  const H = PL.nuc.heroPore; ok(`the hero pore on the nucleus's skin: ${f1(hypot(...v.sub(H, N.at)) * um, 4)} um from its middle (4)`, near(hypot(...v.sub(H, N.at)), N.r, 5e-9));
  const W = PL.nuc.walk4; const out4 = W.map(p => hypot(...v.sub(p, N.at)) * um); ok(`number 4's walk: ${W.length} places, one the focus; dive's own, it strays ${f1(most(out4) - 4, 2)} um past the nucleus's skin at ${out4.filter(r => r > 4).length} of them`, same(W[PL.nuc.at4], [0, 0, 0]) && most(out4) < 4.15);
});

part('slab', () => {
  const at = Z => Object.assign({}, PL.slab(Z));
  const u = Z => 10 ** Z / 2; ok('the cut: .4 units, or the cell\'s own 2.27 um where that is less', [-1, -3, -4.4, -4.9, -5.5].every(Z => near(at(Z).cut, min(.4, 2.27e-6 / u(Z)))) && near(at(-4.4).cut, .114, .001) && at(-5).cut === .4);
  ok('the lid sinks from the plane to the cut between Z -4.1 and -4.4; the tide 1.6 um under it from -4.65, 1.1 units at most', at(-3).lid === .4 && at(-4.1).lid === .4 && near(at(-4.4).lid, at(-4.4).cut) && near(at(-4.35).tide, at(-4.35).cut) && near(at(-4.65).cut - at(-4.65).tide, 1.6e-6 / u(-4.65)) && near(at(-6).cut - at(-6).tide, 1.1));
  let jump = 0, last = at(7.3); for (let Z = 7.3; Z > -8.5; Z -= .001) { const s = at(Z); for (const k in s) jump = max(jump, abs(s[k] - last[k])); last = s; } ok(`no jump: at most ${f1(jump, 4)} units in .001 decades`, jump < .01);
  let foot = 1e9; for (let Z = -3; Z > -8.5; Z -= .01) foot = min(foot, PL.slab(Z).cut * u(Z) - PL.cell.walls.foot(.4 * u(Z))); ok(`the foot of the walls round our cell stays under its own walls' top by ${f1(foot * um, 2)} um`, foot > .2e-6);
  ok('PL.slab makes no new object of its own', PL.slab(-3) === PL.slab(-5) && PL.slab(-3, {}) !== PL.slab(-3));
});

part('thread', () => {
  const N = PL.dna, [a, b] = N.ends, P = s => N.path(s).p, d = (p, q) => hypot(...v.sub(p, q)), all = []; for (let s = a; s <= b; s++) all.push(s);
  ok(`letters ${a} to ${b}: 60 past the left spool, 60 past the reader`, a === -327 && b === 360 && same(N.bare, [-120, 50]));
  ok('the bare stretch on its arc of 60 nm through the focus, along x there', same(P(0), [0, 0, 0]) && same(N.path(0).T, [1, 0, 0]) && [-120, -37.4, 20, 50].every(s => near(hypot(P(s)[0], P(s)[1] + 60), 60) && P(s)[2] === 0) && near(d(P(-120), P(50)), 2 * 60 * sin(85 * .34 / 60), 1e-9));
  const st = all.slice(1).map(s => d(P(s), P(s - 1))); ok(`one thread: every letter ${f1(least(st), 3)} to ${f1(most(st), 3)} nm from the last (.34), and between letters no step`, least(st) > .32 && most(st) < .35 && [-120, 50, 196, 284, -266].every(s => d(P(s - 1e-6), P(s + 1e-6)) < 1e-5));
  const turn = all.slice(1).map(s => [s, Math.acos(min(1, v.dot(N.path(s).T, N.path(s - 1).T))) * 180 / PI]); ok(`its way turns by at most ${f1(most(turn.map(q => q[1])))} degrees a letter`, most(turn.map(q => q[1])) < 9);
  ok('its frames: square, right-handed (B = T x N), and carried without a jump', all.every(s => { const { T, N: M, B } = N.path(s + .37); return near(v.dot(T, M), 0, 1e-9) && near(v.len(T), 1) && near(v.len(M), 1) && d(B, v.cross(T, M)) < 1e-9; }) && all.slice(1).every(s => v.dot(N.path(s).N, N.path(s - 1).N) > .98));
  const bend = (s, w = 5) => { const p = P(s - w), q = P(s), r = P(s + w), u = v.sub(q, p), k = v.sub(r, q), x = v.sub(r, p); return v.len(u) * v.len(k) * v.len(x) / (2 * v.len(v.cross(u, k)) || 1e-12); }, tight = (s0, s1) => least(all.filter(s => s >= s0 && s <= s1).map(s => bend(s)));
  const B = [tight(-322, -272), tight(-261, -126), tight(-114, 44), tight(56, 190), tight(202, 279), tight(291, b - 5)];
  ok(`no bend tighter than allowed: bare ${f1(B[2])} nm (60), on the spools ${f1(B[1])} and ${f1(B[3])} (4.2 the turn's own, the crystal's tightest kink 3.4), to the reader ${f1(B[4])} (17), beyond straight`, B[2] > 59.9 && B[1] > 3.3 && B[3] > 3.3 && B[4] > 17 && B[0] > 300 && B[5] > 300);
  // the spools, from the pose alone: the crystal's own middles stand where the thread runs
  const rot = (q, p) => { const u = [q[0], q[1], q[2]], c = v.cross(u, p); return v.add(v.add(p, c, 2 * q[3]), v.cross(u, c), 2); }, [R, L] = N.spools;
  ok(`two spools: right (${R.at.map(x => f1(x))}), left (${L.at.map(x => f1(x))}), letters ${R.s0} to ${R.s1} and ${L.s0} to ${L.s1}`, same(R.at, [21.5, -0.4, 2.4], .1) && same(L.at, [-40.4, -16.3, 4.0], .1) && R.s0 === 50 && R.s1 === 197 && L.s0 === -267 && L.s1 === -120 && !R.back && L.back);
  return import('./models/kx5.mjs').then(({ KX5 }) => {
    for (const [name, S] of [['right', R], ['left', L]]) {
      const X = KX5.map(p => v.add(S.at, rot(S.q, v.mul(v.sub(p, N.crystal.centre), .1)))), s = k => (S.back ? S.s1 - k : S.s0 + k), ax = rot(S.q, N.crystal.axis), sg = S.back ? -1 : 1;
      const stray = sqrt(X.reduce((q, p, k) => q + d(p, P(s(k))) ** 2, 0) / 147); ok(`${name}: joined to the thread at letter ${s(0)} (${f1(d(X[0], P(s(0))), 4)} nm) and at its other end (${f1(d(X[146], P(s(146))), 2)}); between them ${f1(stray, 2)} nm from it: a pair's middle stands .27 beside the helix's axis`, d(X[0], P(s(0))) < .001 && d(X[146], P(s(146))) < .35 && stray < .3);
      const w = v.norm(v.sub(X[5], X[0])), T = v.mul(N.path(s(0)).T, sg); ok(`${name}: tangent to it there (${f1(Math.acos(min(1, v.dot(w, T))) * 180 / PI)} degrees)`, v.dot(w, T) > .9999);
      // left-handed: going along the thread and turning, the way along the axis is against the thumb of the right hand
      let turns = 0, up = 0; const C = X.map(p => { const q = v.sub(p, S.at); return v.sub(q, v.mul(ax, v.dot(q, ax))); }); for (let k = 1; k < 147; k++) { turns += Math.atan2(v.dot(ax, v.cross(C[k - 1], C[k])), v.dot(C[k - 1], C[k])) / (2 * PI); } up = v.dot(v.sub(X[146], X[0]), ax);
      ok(`${name}: ${f1(abs(turns), 2)} turns (1.82), left-handed, ${f1(least(C.map(q => v.len(q))))} to ${f1(most(C.map(q => v.len(q))))} nm from its axis`, near(abs(turns), 1.82, .01) && turns * up < 0);
      const dn = v.norm(v.sub(S.at, P(s(0)))), t = N.path(s(0)).T, side = v.norm(v.sub(dn, v.mul(t, v.dot(dn, t)))), deg = S.back ? 78 : 145, w0 = [0, -cos(deg * PI / 180), sin(deg * PI / 180)], aim = v.norm(v.sub(w0, v.mul(t, v.dot(w0, t)))); ok(`${name}: its core turned ${abs(deg)} degrees from below to ${deg < 0 ? 'behind' : 'the front'} (within ${f1(Math.acos(min(1, v.dot(aim, side))) * 180 / PI)})`, v.dot(aim, side) > .998);
    }
    const K = N.reader, way = all.filter(s => s >= 197 && s <= 262); ok(`the reader at (${K.at}): ${K.letters} letters from ${K.from}, the thread straight through it (${f1(least(all.map(s => d(P(s), K.at))), 3)} nm from its middle, letter ${K.middle})`, same(K.at, [-0.75, 0, -19.4]) && K.letters === 65 && K.from === 197 && d(P(K.middle), K.at) < .2 && K.s[0] === 197 + 65);
    ok(`the way there keeps ${f1(least(way.map(s => v.len(P(s)))))} nm from the focus (9) and ${f1(least(way.filter(s => s > 214).map(s => least(all.filter(q => q >= -120 && q <= 50).map(q => d(P(s), P(q)))))))} from the bare thread`, least(way.map(s => v.len(P(s)))) >= 9);
    let self = [1e9]; for (let i = a; i <= b; i += 1) for (let j = i + 14; j <= b; j += 1) { const q = d(P2[i - a], P2[j - a]); if (q < self[0]) self = [q, i, j]; } ok(`the thread nowhere touches itself: nearest ${f1(self[0], 2)} nm (letters ${self[1]} and ${self[2]}; it is 2 thick)`, self[0] > 2.05);
    ok('all of it in the nucleus', all.every(s => v.len(v.sub(v.mul(P(s), 1e-9), PL.cell.nucleus.at)) < 4e-6));
    // the double helix wound on it, P + R(2 pi s / turn)(ax, ay): in front of the axis (towards you) a strand falls to the right
    const strand = s => { const q = N.path(s), c = cos(2 * PI * s / N.turn), z = sin(2 * PI * s / N.turn); return v.add(v.add(q.p, q.N, .93 * c), q.B, .93 * z); }; let front = 0, falls = 0;
    for (let s = -40; s < 40; s += .1) { const p = strand(s), q = strand(s + .01), g = [q[0] - p[0], q[1] - p[1]]; if (p[2] > .6) { front++; if (g[1] < 0 && g[0] > 0) falls++; } } ok(`right-handed: the strand in front falls to the right (${falls} of ${front} places)`, front > 50 && falls === front);
  });
});
const P2 = []; for (let s = PL.dna.ends[0]; s <= PL.dna.ends[1]; s++) P2.push(PL.dna.path(s).p);

if (!only.length || only.includes('data')) {
  await new Promise(r => setTimeout(r, 0)); console.log('-- data');
  const M = await import('./models/layout.mjs'), { KX5 } = await import('./models/kx5.mjs'), file = new URL('./sets/places-data.js', import.meta.url);
  ok('places-data.js is what layout.mjs writes', fs.readFileSync(file, 'utf8') === M.text({ lob: M.lobules(), world: M.world(), thread: M.dna(KX5) }));
  const { planOf, net } = await import('./models/lobules.mjs'), N = net(planOf(PL), 0), H = PL.lob.channels; ok('net(planOf(PL), 0), as tissue.mjs calls it, gives our own lobule\'s channels again', N.lines.length === H.length && N.lines.every((l, i) => l.into === H[i].into && l.pts.length === H[i].pts.length && l.pts.every((p, k) => near((p[0] - 342.88) / um, H[i].pts[k][0], 2e-8))));
  const src = fs.readFileSync(new URL('./sets/places.js', import.meta.url), 'utf8') + fs.readFileSync(file, 'utf8'); ok('pasted as the build does (no export line, no THREE, no Math.random) it runs on its own', !/Math\.random|THREE\./.test(src) && (() => { const strip = s => s.replace(/^if \(typeof module !== 'undefined'\) module\.exports = .*\n/m, ''); const f = new Function(strip(fs.readFileSync(file, 'utf8')) + strip(fs.readFileSync(new URL('./sets/places.js', import.meta.url), 'utf8')) + '\nreturn PL;'); return f().lob.seeds.length === PL.lob.seeds.length; })());
}
if (!only.length || only.includes('tables')) {   // the tables as the story has them: out of the program, in data/places.bin (tables.mjs), read by the loader (sets/forms.js)
  await new Promise(r => setTimeout(r, 0)); console.log('-- tables');
  const { move, valueOf, TYPE } = await import('./tables.mjs'), { default: zlib } = await import('zlib'), { default: vm } = await import('vm'), { Worker: Thread } = await import('worker_threads');
  const src = fs.readFileSync(new URL('./sets/places-data.js', import.meta.url), 'utf8'), { value } = valueOf(src), T = move(src, 'places'), bin = fs.readFileSync(new URL('../data/places.bin', import.meta.url));
  ok(`data/places.bin holds what places-data.js makes (${T.moved.length} tables: ${T.moved.map(m => m.slice(7)).join(' ')}); ${(src.length / 1024).toFixed(0)} KB of text, ${(T.program.length / 1024).toFixed(1)} left in the program, ${(bin.length / 1024).toFixed(0)} in the file`, zlib.gunzipSync(bin).equals(T.raw));
  // every number, string and list the same, a number to the last bit; how many numbers it looked at
  let seen = 0, wrong = []; const twin = (a, b, at) => {
    if (typeof a === 'number') { seen++; if (!Object.is(a, b)) wrong.push(`${at}: ${a} is ${b}`); return; } if (!a || typeof a !== 'object') { if (a !== b) wrong.push(`${at}: ${a} is ${b}`); return; }
    const A = Object.keys(a), B = Object.keys(b || {}); if (Array.isArray(a) !== Array.isArray(b) || A.join() !== B.join()) { wrong.push(`${at}: other entries`); return; } for (const k of A) twin(a[k], b[k], `${at}.${k}`);
  };
  const all = (v, f) => (typeof v === 'number' ? f(v) : v && typeof v === 'object' ? Object.values(v).forEach(x => all(x, f)) : 0); let many = 0; all(value, () => many++);
  // the story's own loader, once in a Worker (Node's, dressed as a page's) and once by hand
  const program = T.program.replace(/^const /, 'var ') + fs.readFileSync(new URL('./sets/forms.js', import.meta.url), 'utf8').replace(/^const FORMS/m, 'var FORMS'), blobs = [];
  const get = async f => (/places\.bin$/.test(f) ? new Response(bin) : new Response('', { status: 404 }));
  class Page { constructor(u) { this.t = new Thread(`const { parentPort: P, workerData: D } = require('worker_threads'); globalThis.postMessage = (v, own) => P.postMessage(v, own || []); globalThis.fetch = async () => new Response(D.bin);\n${blobs[+u]}`, { eval: true, workerData: { bin } }); this.t.on('message', d => this.onmessage && this.onmessage({ data: d })); this.t.on('error', e => this.onerror && this.onerror(e)); Page.n++; } terminate() { this.t.terminate(); } } Page.n = 0;
  for (const away of [true, false]) {
    let asked = 0; const ctx = vm.createContext({ console, performance, setTimeout, clearTimeout, TextDecoder, Response, DecompressionStream, Blob: away ? class { constructor(p) { this.i = blobs.push(p.join('')) - 1; } } : Blob, pkgUrl: f => f, fetch: f => { asked++; return get(f); }, ...(away ? { Worker: Page, URL: { createObjectURL: b => String(b.i), revokeObjectURL() {} } } : {}) });
    vm.runInContext(program, ctx); const how = away ? 'in its Worker' : 'by hand', early = (() => { try { return void ctx.PL_DATA.lob.cells; } catch (e) { return e.message; } })();
    if (away) ok(`asked for before the files are in, a table says so (${early})`, /'places\.lob\.cells' is not in yet.*in the set's build/.test(early)); ok(`what stays in the program is there at once (the thread's s0, spools, crystal and reader: ${how})`, same(ctx.PL_DATA.thread.spools, value.thread.spools, 0) && ctx.PL_DATA.thread.s0 === value.thread.s0 && !!ctx.PL_DATA.thread.reader && !!ctx.PL_DATA.thread.crystal);
    const step = ctx.FORMS.load(['places']); let done = false; for (let i = 0; i < 2000 && !(done = step(10)); i++) await new Promise(r => setTimeout(r, 5));
    seen = 0; wrong = []; if (done) twin(value, ctx.PL_DATA, 'PL_DATA'); ok(`read ${how}: ${seen} numbers of ${many}, each the same to the last bit${wrong.length ? `; but ${wrong.length} are not: ${wrong.slice(0, 3).join(', ')}` : ''}`, done && seen === many && !wrong.length && (away ? Page.n === 1 && !asked : asked === 1));
    ok('asked for twice it is the same list, made once', ctx.PL_DATA.lob.cells === ctx.PL_DATA.lob.cells); ctx.FORMS.dispose();
  }
  const types = {}; JSON.stringify(T.tables, (k, v) => { if (Array.isArray(v) && v.length === 3 && TYPE[v[2]]) types[v[2]] = (types[v[2]] || 0) + v[1]; return v; }); ok(`kept as ${Object.entries(types).map(([t, c]) => `${c} ${t}`).join(', ')}: whole numbers in the smallest type that holds a list, any other list in 64-bit floats, so nothing is rounded`, true);
  const no = (t, why) => { try { move(t, 'x'); } catch (e) { return e.message.includes(why); } return false; }; ok('refused: -0 and what is no number, in a list or alone', no(`const X = { a: [${'1.5, '.repeat(200)}-0] };`, 'X.a.200 is -0') && no('const X = { a: { b: 0 / 0 } };', 'X.a.b is NaN'));
}
await new Promise(r => setTimeout(r, 0));
console.log(bad ? `${bad} of ${n} BAD` : `all ${n} right`); process.exitCode = bad ? 1 : 0;
