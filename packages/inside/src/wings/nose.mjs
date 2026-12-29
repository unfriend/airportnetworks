// The nose: the flu story's levels (packages/infection), from the cut head to the soft palate, one cell of its carpet, and there to a virus at its door or into its nucleus. Its files as they are; what
// differs is said here: each level's widths, and which moment of that story it stands still at (its marks: packages/infection/src/sets/way.js). The hairs go on beating.
const TINT = 'if (k == 6) s = vec3(min(s.r, 0.0) * 1.25 + max(s.r, 0.0) * 0.25, s.gb * 1.8); m.col *= k == 12 ? vec3(1.30, 1.38, 1.34) : k == 13 || k == 14 ? vec3(0.74, 0.66, 0.68) : k == 15 ? vec3(1.12, 1.16, 1.10) : k == 22 ? vec3(0.70, 0.60, 0.62) : k == 3 || k == 4 ? vec3(1.06) : k == 6 ? vec3(1.10, 0.98, 0.96) : vec3(1.0); if (k > 22 && k < 27) m.col *= mix(vec3(0.30, 0.17, 0.17), vec3(1.16, 1.10, 1.10), smoothstep(0.10, 0.72, m.open));';
export default {
  organ: 'nose', giver: 'infection',
  files: ['way', 'world', 'data', 'own:plates', 'own:ns_cut', 'head', 'carpet', 'own:mol_file', 'own:mol_flu', 'virus', 'cell', 'core', 'own:net_nose'],
  edits: [
    // (the way goes to the upper side of the lower fold, under the middle one, not to the soft palate: 2.6 cm further forward, 1.1 up, 9 mm towards the side wall, which is where our cut lies (models/ns_cut.py, field). The head stays where it is)
    ['world', 'SITE: [0.2500, 1.5230, 0]', 'SITE: [0.2240, 1.533718881, -0.0090]'], ['head', 'SETS.head.world = { unit: .01, at: WORLD.SITE,', 'SETS.head.world = { unit: .01, at: [0.2500, 1.5230, 0],'],
    // (its walls are open where our cut lies; its pictures hold, for what is near is ours; what drifts in the air goes before one comes near)
    ['head', 'const U = { uPale:', 'const U = { uBite: HEAD_BITE, uPale:'], ['head', 'uPic0, uPic1, uPic2; uniform float uFine;', 'uPic0, uPic1, uPic2; uniform float uFine; uniform vec4 uBite;'],
    ['head', '  { vec2 u0 = (vCm.xy - uPicB[0].xy)', '  if (uBite.z > 0.0 && vCm.z < -0.03 && vCm.y > uBite.w && length(vCm.xy - uBite.xy) < uBite.z) discard;\n  { vec2 u0 = (vCm.xy - uPicB[0].xy)'],
    ['head', 'fine.value = L.win(9, 9, -2.00, -2.32);', 'if (L.lw > -1.5) HEAD_BITE.value.z = 0; fine.value = 1;'], ['head', 'L.win(9, 9, -2.70, -3.15)', 'L.win(9, 9, -1.15, -1.5)'],
    // (its lawn's ground and cut face lie behind ours until that gives way, cell by cell: NOSEOPEN; its hairs beat from further off. No pollen, no fluff, no soot: nothing lies on it)
    ['carpet', 'const U = { uW: v1(100),', 'const U = { uOpened: NOSECUT.OPEN, uFar: NOSECUT.FAR, uW: v1(100),'], ['carpet', 'uniform highp float uW, uBeat,', 'uniform highp float uOpened, uFar, uW, uBeat,'],
    ['carpet', '  { vec2 p = vW.xz; vec4 cm', '  if (length(vW.xz) > uFar) discard;\n  { vec2 p = vW.xz; vec4 cm'],
    ['carpet', 'ground.visible = !pall.visible;', 'ground.visible = !pall.visible && NOSECUT.OURS > .02; parts.face.visible = NOSECUT.OURS > .02;'],
    // (its open cell and the cold light in the cells beside it are there before our wall opens in front of them: NOSECUT.GIVE)
    ['carpet', '1 - L.win(-4.75, -5.05)', '1 - L.win(-4.79, -4.81)'], ['carpet', 'L.win(-4.75, -5.1)', 'L.win(-4.79, -4.81)'], ['carpet', 'tl = uTeal * exp2(-side * side)', 'tl = uTeal * exp2(-side * side) * smoothstep(0.0, 0.05, uOpened - 0.1 * step(4.4, abs(x - 1.1)) * (0.5 + (abs(x - 1.1) - 4.4) / 5.0))'],
    ['carpet', 'U.uReach.value = w < 24', 'NOSECUT.OURS = NOSECUT.ours(w); NOSECUT.FAR.value = Math.max(14 * w, 1.3 * NOSECUT.OURS + 60); NOSECUT.OPEN.value = NOSECUT.open(L.lw); U.uReach.value = w < 24'], ['carpet', 'uMore.x = 0.03 + 0.10 * th; uMore.z = 0.55;', 'uMore.x = 0.03 + 0.10 * th; uMore.z = 0.06;'], ['carpet', 'm.emi = (vec3(1.0, 0.92, 0.84) * (wide * (0.95', 'm.emi = 0.13 * (vec3(1.0, 0.92, 0.84) * (wide * (0.95'], ['carpet', "col: '#ffd2a0', rough: .16, cover: .09, edge: .42, shine: 1.0,", "col: '#ffc49a', rough: .30, cover: .07, edge: .30, shine: .30,"], ['carpet', '* (1 - sm(500, 1400, w)); slime.visible', '* (1 - sm(70, 190, w)); slime.visible'],
    ['carpet', "stuck('hazel', 0, mk(3, 30, 95, .82, 1, 1)); stuck('alder', 1, mk(3, 60, 150, .8, .95, 1)); ", ''], ['carpet', "stuck('soot', 0, mk(4, 7, 60, .55, 1, .6)); stuck('soot', 2, mk(26, 1, 80, .10, .34, .4)); stuck('flake', 1, mk(6, 16, 110, .45, .9, .5).map(e => ({ ...e, a: .3 * Math.sin(e.a), c: .3 * Math.sin(e.c) }))); stuck('fibre', 1, mk(2, 40, 100, .75, 1, 1).map(e => ({ ...e, a: 0, b: .5 * Math.sin(e.b), c: .06 })));", ''],
    // (the figure's own cut head carries the same section, brought to its outline; round the palate it is left as it is (models/shell_open.py, STILL), so this one comes in there, inside four centimetres, and takes the rest once that fills the view)
    ['head', 'NOSE = [-7.5, .6, 0]', 'NOSE = [0, 0, 0]'], ['head', '34 * Math.pow(o, 1.25) * L.k', '(4.1 * Math.pow(o, .8) + 34 * Math.max(0, Math.min(1, (-1.2 - L.lw) / .3)) ** 2) * L.k'],
    // (its tissues told apart from further off, as sets/shell.js CUTTINT has them for the figure's own: the same words)
    ['head', 'm.col *= s.r > 0.0 ?', TINT + ' m.col *= s.r > 0.0 ?'],
    // (its own rails and roads are laid while a picture runs: a rest after each)
    ['cell', 'const CELL = (() => {', 'const CELL = yield* (function* () {'], ['cell', 'const rail = curve(RAIL, 40), near =', 'yield; const rail = curve(RAIL, 40); yield; const near ='], ['cell', 'const GATE = [1.5, -13.2, -2.6],', 'yield; const GATE = [1.5, -13.2, -2.6],'],
    // (seven milliseconds and more in one step on a Quest 3: twenty thousand triangles put in order by their height, now dealt out to a row of narrow drawers, each a little at a time; a crowd's numbers laid; and the virus's threads, 14 ms)
    ['cell', 'n = I.length / 3, y = new Float32Array(n), id = Array.from({ length: n }, (e, i) => i);', 'n = I.length / 3, y = new Float32Array(n), id = new Uint32Array(n);'],
    ['cell', 'id.sort((a, b) => y[b] - y[a]);', 'const DR = 8192, from = new Uint32Array(DR + 1), O = [1e9, -1e9], dr = i => Math.min(DR - 1, Math.floor((O[1] - y[i]) / (O[1] - O[0] || 1) * DR)), some = (a, f) => { for (let i = a; i < Math.min(n, a + 1024); i++) f(i); }; for (let a = 0; a < n; a += 1024) some(a, i => { if (y[i] < O[0]) O[0] = y[i]; if (y[i] > O[1]) O[1] = y[i]; }); for (let a = 0; a < n; a += 1024) some(a, i => { from[dr(i) + 1]++; }); O[2] = () => { for (let k = 0; k < DR; k++) from[k + 1] += from[k]; }; O[2](); for (let a = 0; a < n; a += 1024) some(a, i => { id[from[dr(i)]++] = i; });'],
    ['cell', 'const lay = (o, list) => { list.forEach((c, i) => { o.at.iPos.set([c[0], c[1], c[2], c[3]], 4 * i); o.at.iCol.set([c[4], c[5], c[6], c[7]], 4 * i); o.at.iAux.set([c[8], c[9], c[10], c[11]], 4 * i); });', 'const laid = (o, list) => { for (let i = 0; i < list.length; i++) { const c = list[i]; o.at.iPos.set([c[0], c[1], c[2], c[3]], 4 * i); o.at.iCol.set([c[4], c[5], c[6], c[7]], 4 * i); o.at.iAux.set([c[8], c[9], c[10], c[11]], 4 * i); }'], ['cell', 'lay(ribs, cr.filter', 'laid(ribs, cr.filter'], ['cell', 'lay(crowd, some);', 'laid(crowd, some);'],
    ['virus', 'const rods = [0, 2].map(l => { const m = merged(threadsOf(l)); for (const _ of m.run()) { /* (one at a time) */ } return add(m.g, solid(m.g, 6, { rough: .6 })); });', 'const rods = [], mA = merged(threadsOf(0)), mB = merged(threadsOf(2)); for (const _ of mA.run()) { /* (one at a time) */ } rods.push(add(mA.g, solid(mA.g, 6, { rough: .6 }))); for (const _ of mB.run()) { /* (one at a time) */ } rods.push(add(mB.g, solid(mB.g, 6, { rough: .6 })));'],
    ['virus', 'for (let i = 0; i < n; i++) { const j = v0 + i; for (let k = 0; k < 3; k++) P[3 * j + k]', 'for (let i = 0; i < n; i++) { if (i && !(i & 1023)) yield; const j = v0 + i; for (let k = 0; k < 3; k++) P[3 * j + k]'],
    ['cell', 'const SITE = 8.2, steps = [[], []]; {', 'yield; const SITE = 8.2, steps = [[], []]; {'],
    // (the lawn's hairs put in order by how far out they stand: the distance and the hair's number in one number, which the browser sorts by itself; asked hair by hair it was 7 ms, twice)
    ['carpet', "id.sort((i, j) => far(i) - far(j));", '{ const o = new Float64Array(id.length); for (let i = 0; i < o.length; i++) o[i] = Math.floor(1024 * far(id[i])) * 1048576 + id[i]; o.sort(); for (let i = 0; i < o.length; i++) id[i] = o[i] % 1048576; }'],
    ['carpet', 'id = Array.from({ length: n }, (e, i) => i).sort((i, j) => far(i) - far(j)), A =', 'id = new Float64Array(n); for (let i = 0; i < n; i++) id[i] = Math.floor(1024 * far(i)) * 1048576 + i; id.sort(); for (let i = 0; i < n; i++) id[i] %= 1048576; const A ='],
    ['cell', 'return rail.S[b]; }, S0 = near(-.08, -.176), S1 = near(.875, -9.0);', 'return rail.S[b]; }, S0 = near(-.08, -.176); yield; const S1 = near(.875, -9.0); yield;'], ['cell', 'b += run(t); } const h = LONG / NT,', 'b += run(t); } yield; const h = LONG / NT,'],
    ['cell', 'rods = [0, 1, 2].map(l => { const g = rodGeo(l); return add(g, solid(g, 3, { rough: .5, emi: carry.map(x => x * .06) })); });', 'rods = []; for (const l of [0, 1, 2]) { const g = rodGeo(l); rods.push(add(g, solid(g, 3, { rough: .5, emi: carry.map(x => x * .06) }))); }'],
    ['cell', 'const heroes = [0, 1, 2].map(l => { const o = copies(walkGeo(l), 1, 2, { hero: 1 }); o.n = 1; return o; }), hero = heroes[0],', 'const heroes = []; for (const l of [0, 1, 2]) { const o = copies(walkGeo(l), 1, 2, { hero: 1 }); o.n = 1; heroes.push(o); } const hero = heroes[0],'],
    // (the numbers of the outbreak are not told here: the colours alone, and no map of airports)
    ['data', "const { NET, A } = AIRNET, ORD = A('ORD'), VIE = A('VIE');", 'const NET = { N: 0, E: 0 }, ORD = 0, VIE = 0;'],
    ['data', 'EPI.run(ORD, { days: 120 })', 'null'], ['data', 'EPI.run(ORD, { days: 160, cut: .9 })', 'null'], ['data', 'const r = outbreak(), fit = EPI.fit(r), c = fewer();', 'const r = { at: [0] }, fit = { km: 0, d: 0 }, c = r;'],
    // (its nucleus gives way to the set core's own as we come near, and the wall behind has room for that one: seen through its window, it stood in it)
    // (the rails' other shape goes to the card ahead, and leaves with the level)
    ['cell', 'g.setIndex(railGeo.J); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e4); return g; })();', 'g.setIndex(railGeo.J); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e4); set.prime = [rg, rgBand, g]; return g; })();'],
    ['cell', 'uNuc.value = sm(mix(2.5, .8, own), mix(4, 1.3, own), W0);', 'uNuc.value = V_CORE ? sm(4.7, 5.6, W0) : sm(.8, 1.3, W0);'], ['cell', 'SETS.cell = function (K) {', 'let V_CORE = false;\nSETS.cell = function (K) {'],
    ['cell', 'else if (vS.z < 2.5) {', 'else if (vS.z < 2.5) { { vec3 e = (vO - vec3(1.3, -17.0, -4.0)) / vec3(3.15, 4.14, 3.1); if (dot(e, e) < 1.0) discard; }'],
    // (the lawn is not drawn while it stands over the picture; the cells beside ours are cut faces of the same set, and stay)
    ['carpet', 'gone = sm(1.5, 2.2, under / w) * (1 - sm(3.0, 4.0, w));', 'gone = 0; HIGH.forEach(m => { m.visible = true; }); HIGH.clear();'], ['carpet', 'SETS.carpet = function (K) {', 'const HIGH = new Set();\nSETS.carpet = function (K) {'],
    ['carpet', 'for (const m of things) m.visible = uSlime.value > .003 && w < 260 && w > 3;', 'for (const m of things) m.visible = uSlime.value > .003 && w < 260 && w > 3; if (under / w > 2.3) for (const m of G.children) if (m.visible && m !== parts.face && m !== parts.site) { m.visible = false; HIGH.add(m); }'],
    // (its nucleus a little smaller than the one that takes over, so that this one is seen to grow round it)
    ['cell', 'r.P.push(NUC.x + NUC.a * x, NUC.y + NUC.b * y, NUC.z + NUC.c * z);', 'r.P.push(NUC.x + .95 * NUC.a * x, NUC.y + .95 * NUC.b * y, NUC.z + .95 * NUC.c * z);'],
    // (the wet ground stood white as snow against the light, far off)
    ['carpet', "rough: .5, wrap: .35, col: '#ffffff', coat: .5, side: THREE.DoubleSide", "rough: .62, wrap: .35, col: '#ffffff', coat: .1, side: THREE.DoubleSide"],
    // (the virus's hooks and scissors finer and more of them, models/mol_flu.py; under the skin the clear cell with a net of actin and a few proteins; over it the slime's threads: sets/mol_flu.js)
    ['virus', "SP = MODELS.arr('virus', 'spikes')", "SP = MOL.arr('mol_flu', 'spikes')"], ['virus', 'PK = M.pockets.map(', "PK = MOL.meta('mol_flu').pockets.map("], ['virus', "SETS.virus.prep = ms => MODELS.prep('virus', ms);", "SETS.virus.prep = ms => MOL.prep('mol_flu') && MODELS.prep('virus', ms);"],
    ['virus', "MODELS.geo('virus', n, l), n === 'ha' ? 300 : 40)", "MOL.geo('mol_flu', n, l), n === 'ha' ? 344 : 48)"], ['virus', "['ha', 3], ['na', 0]", "['ha', 2], ['na', 0]"], ['virus', 'c > -.10 ? 1 : 2', 'c > .2 ? 1 : 2'], ['virus', 'pull > -7.12 ? 10.25', 'pull > -6.75 ? 10.25'], ['virus', "FX.inst(MODELS.geo('virus', n, l), list.length)", "FX.inst(MOL.geo('mol_flu', n, l), list.length)"], ['virus', "MODELS.geo('virus', 'hafar', 0)", "MOL.geo('mol_flu', 'hafar', 0)"],
    ['virus', 'const rope = merged(ropes);', "ropes.length = 0; ropes.push(...FLU.cortex(z => MODELS.geo('virus', 'actin', z > -50 ? 0 : 1), 36), ...FLU.slime(z => MOL.geo('mol_flu', 'mucin', z > -160 ? 0 : 1), 35)); const rope = merged(ropes);"],
    ['virus', 'aSky = 0.35 + 0.65 * smoothstep(-190.0, -10.0, p.z); aSun = aSky;', 'aSky = p.y > 4.0 ? 1.0 : 0.35 + 0.65 * smoothstep(-330.0, -10.0, p.z); aSun = aSky;'],
    ['virus', 'cr.sort((a, b) => b[2] - a[2]);', '{ const few = cr.filter((c, i) => c[1] > 0 || (i % 160 === 0 && c[1] < -26)); cr.length = 0; cr.push(...few); } cr.sort((a, b) => b[2] - a[2]);'],
    ['cell', 'const N1 = 650, NA = 4200, NM = 2100,', 'const N1 = 24, NA = 50, NM = 150,'], ['virus', "low: '#0a2224', pool: '#5c3a58'", "low: '#1a5054', pool: '#5c3a58'"],
    // (all its solid parts let a little light through and carry the skin's grain, most of them none of either: two graphics programs less, each a third of a second to a Quest 3 at a first visit)
    ['virus', 'near: 0, flat: true, head: HEAD,', 'near: 0, flat: true, thin: 1e-9, grain: { tile: 4, scale: .034, bump: 0, col: 0 }, head: HEAD,'],
    // (of the eight things its one program places, five are ever seen here: the buds, the antibodies, the basket and the threads round it belong to later minutes of that story. The program is a third shorter without them)
    ['virus', 'else if (uKind < 2.5) {   // spikes', '#ifdef NEVER\nelse if (uKind < 2.5) {   // spikes'], ['virus', 'else if (uKind < 5.5) {', '#endif\nelse if (uKind < 5.5) {'],
    ['virus', 'else if (uKind < 6.5) { float k', '#ifdef NEVER\nelse if (uKind < 6.5) { float k'], ['virus', 'n = fxTurn(qq, n); aSky = 0.8; }\nelse {', 'n = fxTurn(qq, n); aSky = 0.8; }\n#endif\nelse {'],
    // (its nucleus opens towards us as the view narrows, instead of being gone through by the gate: a round window in both its skins, the pores in it gone; core_open 0 to 1)
    ['core', "const NEAR = 1.05, sheet = (n, o) => add(geo(n), FX.solid(set, Object.assign({", "const uOpen = v1(new THREE.Vector4(0, 0, 1, 2)), openD = new THREE.Vector3(), SIDE = new THREE.Vector3(0, -.2, .98).normalize(), CUT = 'float cutAt = dot(normalize(vO3), uOpen.xyz) - uOpen.w; if (cutAt > 0.0) discard; m.col = mix(m.col, vec3(0.62, 0.5, 0.86), 0.75 * smoothstep(-0.012, -0.004, cutAt)); ';\n  const NEAR = 1.05, sheet = (n, o) => add(geo(n), FX.solid(set, Object.assign({ uniforms: { uOpen }, head: 'uniform highp vec4 uOpen; varying vec3 vO3;', move: 'vO3 = p;', "],
    ['core', "body: 'm.col *= 0.88 + 0.24 * sin(vP.x", "body: CUT + 'm.col *= 0.88 + 0.24 * sin(vP.x"],
    ['core', "uniforms: { uFrom: own }, head: 'uniform float uFrom;', move: 'if (float(gl_InstanceID) < uFrom) on = 0.0;'", "uniforms: { uFrom: own, uOpen }, head: 'uniform float uFrom; uniform highp vec4 uOpen;', move: 'if (float(gl_InstanceID) < uFrom || dot(normalize(at.xyz), uOpen.xyz) > uOpen.w - 0.01) on = 0.0;'"],
    // (core_side: by the gate the way ends at, the window's edge runs 70 nanometres before it, so that one sees it from the side, the cell above it and the nucleus under it)
    // (its 900 pores as rings of 36 triangles, not 112: they are ten pixels wide where they are seen; their numbers of the kinds the models have, so that one program serves both)
    ['core', "[0, 1, 2].map(l => crowd(geo('gate', l), gp, gq, [3, 13, gn][l], uG[l]))", "[0, 1, 2].map(l => crowd(l < 2 ? geo('gate', l) : ringOf(), gp, gq, [3, 13, gn][l], uG[l]))"],
    ['core', 'const crowd = (g, p, q, n, own) =>', "const ringOf = () => { const g = new THREE.BufferGeometry(), P = [], N = [], C = [], B = [], I = [], n = 9; for (let i = 0; i <= n; i++) { const a = i / n * 6.28319, c = Math.cos(a), s = Math.sin(a); for (const [r, y, nr, ny] of [[34, 6, -.8, .6], [52, 40, 0, 1], [70, 2, .8, .6]]) { P.push(r * c, y, r * s); { const l = Math.abs(nr * c) + ny + Math.abs(nr * s); const x = nr * c / l, y = ny / l; if (nr * s < 0) N.push((1 - y) * (x < 0 ? -1 : 1), 1 - Math.abs(x)); else N.push(x, y); } C.push(.894, .860, .686, .58); B.push(1, 1, 1, 1); } if (i < n) for (const k of [0, 1]) { const a = 3 * i + k; I.push(a, a + 3, a + 1, a + 1, a + 3, a + 4); } } g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('aN', new THREE.Float32BufferAttribute(N, 2)); g.setAttribute('aCol', new THREE.Float32BufferAttribute(C, 4)); g.setAttribute('aBake', new THREE.Float32BufferAttribute(B, 4)); g.setIndex(I); return g; }, crowd = (g, p, q, n, own) =>"],
    ['core', "inside = deep > .02 || sec > 8.4 || copy > .02,", "inside = deep > .02, open = S.core_open, side = S.core_side || 0, roomy = Math.max(inside ? 1 : 0, open),"],
    ['core', 'seen = inside || deep > -.24;', 'seen = inside || deep > -.24 || open > 0; openD.copy(eye).normalize().lerp(SIDE, side).normalize(); uOpen.value.set(openD.x, openD.y, openD.z, open > 0 ? (1 - .62 * open) * (1 - side) + .169 * side : 2);'],
    ['core', 'inside || deep > -.012 ? 0 : .062', 'inside || open > 0 || deep > -.012 ? 0 : .062'],
    ['core', 'const r = sm((w - .35) / .8) * (inside ? 1 : 0);', 'const r = sm((w - .35) / .8) * roomy;'],
    ['core', 'f.fog(inside ? 2.6 + .2 * r : close ? 3.6 : 4.6, inside ? .10 * Math.min(1, .12 + w / .13) + .20 * r : .30);', 'f.fog(inside ? 2.6 + .2 * r : close ? 3.6 : 4.6 - 1.4 * open, inside ? .10 * Math.min(1, .12 + w / .13) + .20 * r : .30);'],
    ['core', 'mood = Math.round(24 * (inside ? 1 : 0) * Math.max(sm(deep / .4), copy > .02 ? 1 : 0) + 24 * sm(net));', 'mood = Math.round(24 * Math.max(inside ? sm(deep / .4) : 0, .8 * open) + 24 * sm(net));'],
  ],
  // (what is long in one piece, in a headset beside a running picture; the calls inside a map() become loops, for only a call of the set's own is cut)
  cuts: { carpet: ['roots', 'front', 'rim', 'hairs', 'half', 'disc', 'lipped'], cell: ['copies', 'mk', 'rodGeo', 'hookGeo', 'walkGeo', 'tube', 'laid'] },
  sets: {
    head: { lw: [-.45, -.7, -2.62, -2.8], at: 150 },
    ns_cut: { lw: [-1.5, -1.54, -5.7, -5.8], at: 160 },
    carpet: { lw: [-3.3, -3.7, -12, -12], at: 160 },
    cell: { lw: [-4.6, -4.7, -12, -12], at: 203 },
    virus: { lw: [-5.72, -5.95, -12, -12], at: 202.95, fork: 'virus' },
    core: { lw: [-5.02, -5.22, -12, -12], at: 299.54, fork: 'nucleus' },
    net_map: { lw: [-4.3, -4.55, -6.3, -6.5], net: true, at: 203 },
    net_small: { lw: [-6.1, -6.35, -12, -12], net: true, at: 203, fork: 'nucleus' },
  },
  site: '[0.2500, 1.5230, 0]',
  params(S, V, k) {
    const sm = x => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
    // the head opens by the place alone, so it shuts again on the way out; the air streams in at every stop, the virus is caught only on its own way
    if (k === 'head') { S.head_open = sm((-.62 - V.lw) / .34); S.head_air = 1; S.head_catch = 0; }
    if (k === 'cell') V_CORE = V.fork === 'nucleus';
    // a healthy nucleus: nothing of the virus in it; its own net rests, for the switch brings out ours: sets/net_map.js
    if (k === 'core') { S.core_gate = S.core_copy = 0; S.core_open = sm((-5.36 - V.lw) / .3); S.core_side = sm((-5.9 - V.lw) / .55); S.core_net = S.core_grab = 0; }
  },
};
