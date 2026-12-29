// The nose: the flu story's levels (packages/infection), from the cut head to the soft palate, one cell of its carpet, and there to a virus at its door or into its nucleus. Its files as they are; what
// differs is said here: each level's widths, and which moment of that story it stands still at (its marks: packages/infection/src/sets/way.js). The hairs go on beating.
const TINT = 'if (k == 6) s = vec3(min(s.r, 0.0) * 1.25 + max(s.r, 0.0) * 0.25, s.gb * 1.8); m.col *= k == 12 ? vec3(1.30, 1.38, 1.34) : k == 13 || k == 14 ? vec3(0.74, 0.66, 0.68) : k == 15 ? vec3(1.12, 1.16, 1.10) : k == 22 ? vec3(0.70, 0.60, 0.62) : k == 3 || k == 4 ? vec3(1.06) : k == 6 ? vec3(1.10, 0.98, 0.96) : vec3(1.0); if (k > 22 && k < 27) m.col *= mix(vec3(0.30, 0.17, 0.17), vec3(1.16, 1.10, 1.10), smoothstep(0.10, 0.72, m.open));';
export default {
  organ: 'nose', giver: 'infection',
  files: ['way', 'world', 'data', 'own:plates', 'own:mol_file', 'own:mol_flu', 'own:ns_cut', 'head', 'carpet', 'virus', 'core', 'own:net_nose'],
  edits: [
    // (the way goes to the upper side of the lower fold, under the middle one, not to the soft palate: 2.5 cm further forward, 1.1 up, 10 mm towards the side wall, which is where our cut lies (models/ns_cut.py, field). The head stays where it is, and turns about that place: NOSEHEAD, sets/ns_cut.js)
    ['world', 'SITE: [0.2500, 1.5230, 0]', 'SITE: [0.225286, 1.534473284, -0.010532]'], ['head', 'SETS.head.world = { unit: .01, at: WORLD.SITE,', 'SETS.head.world = { unit: .01, at: [0.2500, 1.5230, 0],'],
    // (the folds' rear ends are drawn off, a piece of its own; its pictures hold, for what is near is ours; what drifts in the air goes before one comes near)
    ['head', 'const U = { uPale:', 'const U = { uBite: NOSEHEAD.bite, uPale:'], ['head', 'uPic0, uPic1, uPic2; uniform float uFine;', 'uPic0, uPic1, uPic2; uniform float uFine;'],
    ['head', 'attribute vec4 aKind;\n#endif\nflat varying vec4 vK;', 'attribute vec4 aKind; attribute float aFold;\n#endif\nvarying float vFold; uniform highp vec3 uBite; flat varying vec4 vK;'], ['head', "last: 'vK = aKind;", "last: 'vK = aKind; vFold = aFold; vP -= vV * uBite.y;"],
    ['head', "light = skin(MODELS.geo('head', 'wall', 1));", "light = skin(MODELS.geo('head', 'wall', 1)), tail = NOSEHEAD.tail = skin(NOSEHEAD.tails(MODELS.geo('head', 'wall', 0), MODELS.geo('head', 'wall', 1)), { uniforms: Object.assign({}, U, { uBite: NOSEHEAD.tip }) }); tail.visible = false;"],
    ['head', 'if (!L.put(S)) return;', 'if (!L.put(S)) return; NOSEHEAD.turn(L);'], ['head', "SETS.head.prep = () => MODELS.prep('head');", "SETS.head.prep = () => MODELS.prep('head'); SETS.head.bits = NOSEHEAD.bits;"],
    ['head', '  { vec2 u0 = (vCm.xy - uPicB[0].xy)', '  ${NOSEHEAD.HEAD}\n  { vec2 u0 = (vCm.xy - uPicB[0].xy)'],
    ['head', 'fine.value = L.win(9, 9, -2.00, -2.32);', 'fine.value = 1;'], ['head', 'L.win(9, 9, -2.70, -3.15)', 'L.win(9, 9, -1.15, -1.5)'],
    // (of its lawn the hairs, the skin they stand on and the slime; its cut face is ours all the way down: sets/ns_cut.js. Its hairs beat from further off. No pollen, no fluff, no soot: nothing lies on it)
    ['carpet', 'const U = { uW: v1(100),', 'const U = { uFar: NOSECUT.FAR, uShore: NOSESHORE.ON, uW: v1(100),'], ['carpet', 'uniform highp float uW, uBeat,', 'uniform highp float uFar, uShore, uW, uBeat,'],
    ['carpet', '  { vec2 p = vW.xz; vec4 cm', '  if (length(vW.xz) * (1.0 + 0.11 * sin(vW.x * 0.13 + 2.0 * sin(vW.z * 0.09)) + 0.07 * sin(vW.z * 0.31 + 1.7 * sin(vW.x * 0.23))) > uFar) discard;\n  { vec2 p = vW.xz; vec4 cm'],
    ['carpet', 'ground.visible = !pall.visible;', 'ground.visible = !pall.visible && w < 46.9 && (w > .45 || S.core_open !== undefined);'],
    ['carpet', "put('face', new THREE.Mesh(g1, FX.solid(set, Object.assign({ geo: g1 }, faceO))), 2); parts.siteShare = v1(1); put('site', new THREE.Mesh(g2, FX.solid(set, Object.assign({ geo: g2 }, faceO, { part: parts.siteShare }))), 2);", 'parts.siteShare = v1(1);'], ['carpet', 'uFace: v1(tex(\'face\')), uTissue: v1(tex(\'tissue\'))', ''], ['carpet', 'parts.site.visible = parts.siteShare.value > .003;', ''],
    ['carpet', 'U.uReach.value = w < 24', 'NOSELAWN.CELLS.value = U.uCells.value; NOSECUT.OURS = NOSECUT.ours(w); NOSECUT.FAR.value = Math.min(NOSECUT.edgeOf(w), Math.max(14 * w, 1.3 * NOSECUT.OURS + 60)); U.uReach.value = w < 24'], ['carpet', '* (1 - sm(500, 1400, w)); slime.visible', '* (1 - sm(30, 62, w)); slime.visible'], ['carpet', 'smoothstep(1.1, 2.4, uW), wall = c.x * 2.0', 'smoothstep(5.0, 11.0, uW), wall = c.x * 2.0'], ['carpet', 'H = 3.0 * smoothstep(0.70, 0.90, c.w) * sqrt(max(1.0 - e * e, 0.0)), th', 'H = 1.0 * smoothstep(0.70, 0.90, c.w) * sqrt(max(1.0 - e * e, 0.0)), th'], ['carpet', 'vec3(0.80, 0.50, 0.40), smoothstep(0.3, 1.0, cm.z));', 'vec3(0.80, 0.50, 0.40), smoothstep(0.3, 1.0, cm.z)); if (uW < 30.0) { vec4 bg = texture(uGrain, vec3(p * 0.50, 4.0)); gob *= 0.62 + 0.70 * bg.z; nd = normalize(nd + vec3(bg.x - 0.5, 0.0, bg.y - 0.5) * 1.1); }'], ['carpet', 'mix(0.55, 0.36, far), cn), 0.24, bald)', 'mix(0.55, 0.36, far), cn), 0.46, bald)'], ['carpet', '* 3.2 * sqrt(max(1.0 - e * e, 0.0))', '* 1.15 * sqrt(max(1.0 - e * e, 0.0))'],
    ['carpet', 'slime.visible = uSlime.value > .003;', 'if (slime.parent) slime.parent.remove(slime);'],
    // (close to they stand nearly still: each then in a bend of its own out of the table of the stroke, a wave of it running over the cells, its tip curled, no two as long: NOSELAWN.POSE. At rest as that story has them they were a rack of straight rods)
    ['carpet', 'const HAIR = LAWN + `', 'const HAIR = LAWN + NOSELAWN.POSE + `'], ['carpet', 'len *= 1.0 - 0.34 * ft.y * (0.5 + 0.5 * iHair.w);', 'len *= (1.0 - 0.34 * ft.y * (0.5 + 0.5 * iHair.w)) * mix(tall(iHair.w, iHair.z), 1.0, stub);'],
    ['carpet', 'vec3 q = mix(rest, b +', 'highp vec2 own_ = r0; float pk = 0.85 * uCalm * (1.0 - stub); if (pk > 0.0) { rest = mix(rest, posed(own_, s, iHair.w, iHair.z), pk); rt = mix(rt, (posed(own_, min(s + 0.04, 1.0), iHair.w, iHair.z) - posed(own_, s - 0.04, iHair.w, iHair.z)) / (min(s + 0.04, 1.0) - s + 0.04), pk); } vec3 q = mix(rest, b +'],
    // (its table of the stroke moves our lawn, which stands where its own does until one is close to: NOSELAWN)
    ['carpet', 'beatT.needsUpdate = true;', 'beatT.needsUpdate = true; NOSELAWN.BEAT.value = beatT;'], ['carpet', '1.12 * (1 - sm(95, 210, w))', '1.12 * (1 - sm(40, 47, w))'], ['carpet', '1.12 * (1 - sm(330, 700, w))', '0'],
    ['carpet', "stuck('hazel', 0, mk(3, 30, 95, .82, 1, 1)); stuck('alder', 1, mk(3, 60, 150, .8, .95, 1)); ", ''], ['carpet', "stuck('soot', 0, mk(4, 7, 60, .55, 1, .6)); stuck('soot', 2, mk(26, 1, 80, .10, .34, .4)); stuck('flake', 1, mk(6, 16, 110, .45, .9, .5).map(e => ({ ...e, a: .3 * Math.sin(e.a), c: .3 * Math.sin(e.c) }))); stuck('fibre', 1, mk(2, 40, 100, .75, 1, 1).map(e => ({ ...e, a: 0, b: .5 * Math.sin(e.b), c: .06 })));", ''],
    // (the figure's own cut head carries the same section, brought to its outline; round the palate it is left as it is (models/shell_open.py, STILL), so this one comes in there, inside four centimetres, and takes the rest once that fills the view)
    ['head', 'NOSE = [-7.5, .6, 0]', 'NOSE = [0, 0, 0]'], ['head', '34 * Math.pow(o, 1.25) * L.k', '(4.1 * Math.pow(o, .8) + 34 * Math.max(0, Math.min(1, (-1.13 - L.lw) / .12)) ** 1.5) * L.k'],
    // (its tissues told apart from further off, as sets/shell.js CUTTINT has them for the figure's own: the same words)
    // (no white patches with torn edges on the walls: a wide soft sheen in their place)
    ['head', 'float look = smoothstep(0.30, 0.92, fc);', 'float look = 0.35 * smoothstep(0.30, 0.92, fc);'],
    ['head', 'm.coat *= vK.y * (1.0 / 255.0);', 'm.coat *= vK.y * (0.45 / 255.0); m.rough += 0.10;'],
    ['head', 'm.col *= s.r > 0.0 ?', TINT + ' m.col *= s.r > 0.0 ?'],
    // (the numbers of the outbreak are not told here: the colours alone, and no map of airports)
    ['data', "const { NET, A } = AIRNET, ORD = A('ORD'), VIE = A('VIE');", 'const NET = { N: 0, E: 0 }, ORD = 0, VIE = 0;'],
    ['data', 'EPI.run(ORD, { days: 120 })', 'null'], ['data', 'EPI.run(ORD, { days: 160, cut: .9 })', 'null'], ['data', 'const r = outbreak(), fit = EPI.fit(r), c = fewer();', 'const r = { at: [0] }, fit = { km: 0, d: 0 }, c = r;'],
    // (its nucleus gives way to the set core's own as we come near, and the wall behind has room for that one: seen through its window, it stood in it)
    // (the rails' other shape goes to the card ahead, and leaves with the level)
    // (the lawn is not drawn while it stands over the picture; the cells beside ours are cut faces of the same set, and stay)
    ['carpet', 'float show = smoothstep(0.0, 0.10, uLod.x - iHair.x)', 'float show = smoothstep(0.0, 0.10, uLod.x - iHair.x) * (stub < 0.5 && z0 > -0.42 ? 1.0 - smoothstep(0.0, 0.6, uShore) : 1.0)'], ['carpet', 'Math.max(1, w / 14), 1, 0);', 'Math.max(1, w / 14), NOSESHORE.ON.value > 0 ? 0 : 1, NOSESHORE.ON.value > 0 ? 2.45 : 0);'],
    ['carpet', 'g.setDrawRange(0, U.uCut.value > .01 ? g.index.count : g.userData.half);', '{ const lip = w < 5 ? g.userData.lip : 0; g.setDrawRange(lip, (U.uCut.value > .01 ? g.index.count : g.userData.half) - lip); }'], ['carpet', 'h.userData.half = L.length + g.userData.half;', 'h.userData.half = L.length + g.userData.half; h.userData.lip = L.length;'],
    ['virus', 'U.uSk.value.w = mix(6000, 450, sm(-6.45, -6.25, pull));', 'U.uSk.value.w = mix(6000, 2400, sm(-6.45, -6.25, pull));'],
    ['virus', 'near_ * mine * (1 - sm(-6.45, -6.15, pull))', 'near_ * mine * (1 - sm(-6.80, -6.38, pull))'],
    ['carpet', 'gone = sm(1.5, 2.2, under / w) * (1 - sm(3.0, 4.0, w));', 'gone = 0; HIGH.forEach(m => { m.visible = true; }); HIGH.clear();'], ['carpet', 'SETS.carpet = function (K) {', 'const HIGH = new Set();\nSETS.carpet = function (K) {'],
    ['carpet', 'for (const m of things) m.visible = uSlime.value > .003 && w < 260 && w > 3;', 'for (const m of things) m.visible = uSlime.value > .003 && w < 260 && w > 3; if (under / w > 2.3) for (const m of G.children) if (m.visible) { m.visible = false; HIGH.add(m); }'],
    // (its nucleus a little smaller than the one that takes over, so that this one is seen to grow round it)
    // (the wet ground stood white as snow against the light, far off)
    ['carpet', "rough: .5, wrap: .35, col: '#ffffff', coat: .5, side: THREE.DoubleSide", "rough: .62, wrap: .35, col: '#ffffff', coat: .1, side: THREE.DoubleSide"],
    // (the virus's hooks and scissors finer and more of them, models/mol_flu.py; under the skin the clear cell with a net of actin and a few proteins; over it the slime's threads: sets/mol_flu.js)
    ['virus', "SP = MODELS.arr('virus', 'spikes')", "SP = MOL.arr('mol_flu', 'spikes')"], ['virus', 'PK = M.pockets.map(', "PK = MOL.meta('mol_flu').pockets.map("], ['virus', "SETS.virus.prep = ms => MODELS.prep('virus', ms);", "SETS.virus.prep = ms => MOL.prep('mol_flu') && MODELS.prep('virus', ms);"],
    ['virus', "MODELS.geo('virus', n, l), n === 'ha' ? 300 : 40)", "MOL.geo('mol_flu', n, l), n === 'ha' ? 344 : 48)"], ['virus', "['ha', 3], ['na', 0]", "['ha', 2], ['na', 0]"], ['virus', 'c > -.10 ? 1 : 2', 'c > .2 ? 1 : 2'], ['virus', 'pull > -7.12 ? 10.25', 'pull > -6.75 ? 10.25'], ['virus', "FX.inst(MODELS.geo('virus', n, l), list.length)", "FX.inst(MOL.geo('mol_flu', n, l), list.length)"], ['virus', "MODELS.geo('virus', 'hafar', 0)", "MOL.geo('mol_flu', 'hafar', 0)"],
    ['virus', 'const rope = merged(ropes);', "ropes.length = 0; ropes.push(...FLU.cortex(z => MODELS.geo('virus', 'actin', 1), 36), ...FLU.slime(z => MOL.geo('mol_flu', 'mucin', z > -300 ? 0 : 1), 48)); const rope = merged(ropes);"],
    ['virus', 'aSky = 0.35 + 0.65 * smoothstep(-190.0, -10.0, p.z); aSun = aSky;', 'aSky = p.y > 4.0 ? 1.0 : 0.35 + 0.65 * smoothstep(-330.0, -10.0, p.z); aSun = aSky;'],
    ['virus', 'cr.sort((a, b) => b[2] - a[2]);', 'cr.length = 0; cr.push(...FLU.crowd(TS)); cr.sort((a, b) => b[2] - a[2]);'],
    ['virus', "low: '#0a2224', pool: '#5c3a58'", "low: '#6b3a33', pool: '#9a5a4c'"],
    // (the name 'its hooks' on one low in front, that points at the sugars: not among the scissors)
    ['virus', 'const AN = { hook: [0, 0, 0]', 'let HKN = -1; eul.wish = new THREE.Vector3(-.27, -.37, .89); const AN = { hook: [0, 0, 0]'], ['virus', 'const a = 10 * HK, b = 10 * SC;', 'if (HKN < 0 || ax.set(DIR[3 * HKN], DIR[3 * HKN + 1], DIR[3 * HKN + 2]).applyQuaternion(Q).dot(eul.wish) < .80) HKN = pick(0, -.27, -.37, .89); const a = 10 * HKN, b = 10 * SC;'],
    // (all its solid parts let a little light through and carry the skin's grain, most of them none of either: two graphics programs less, each a third of a second to a Quest 3 at a first visit)
    ['virus', 'near: 0, flat: true, head: HEAD,', 'near: 0, flat: true, thin: 1e-9, grain: { tile: 4, scale: .034, bump: 0, col: 0 }, head: HEAD,'],
    // (of the eight things its one program places, five are ever seen here: the buds, the antibodies, the basket and the threads round it belong to later minutes of that story. The program is a third shorter without them)
    ['virus', 'else if (uKind < 2.5) {   // spikes', '#ifdef NEVER\nelse if (uKind < 2.5) {   // spikes'], ['virus', 'else if (uKind < 5.5) {', '#endif\nelse if (uKind < 5.5) {'],
    ['virus', 'else if (uKind < 6.5) { float k', '#ifdef NEVER\nelse if (uKind < 6.5) { float k'], ['virus', 'n = fxTurn(qq, n); aSky = 0.8; }\nelse {', 'n = fxTurn(qq, n); aSky = 0.8; }\n#endif\nelse {'],
    // (its nucleus opens towards us as the view narrows, instead of being gone through by the gate: a round window in both its skins, the pores in it gone; core_open 0 to 1)
    // (its skins in the section's own mauve, not blue)
    ['core', "skin = sheet('skin', { col: '#b7a6e8', rough: .44, coat: .3", "skin = sheet('skin', { col: '#ffc4a6', rough: .74, coat: .001"], ['core', "skinF = sheet('skin', { col: '#b7a6e8', rough: .44, coat: .3", "skinF = sheet('skin', { col: '#ffc4a6', rough: .74, coat: .001"], ['core', '1 - .4 * net * r, 1.05)', '.25 + .45 * S.core_open, 1.05)'],
    ['core', "const NEAR = 1.05, sheet = (n, o) => add(geo(n), FX.solid(set, Object.assign({", "const uOpen = v1(new THREE.Vector4(0, 0, 1, 2)), openD = new THREE.Vector3(), SIDE = new THREE.Vector3(0, -.2, .98).normalize(), CUT = 'float cutAt = dot(normalize(vO3), uOpen.xyz) - uOpen.w; if (cutAt > 0.0) discard; m.col = mix(m.col, vec3(0.70, 0.42, 0.60), 0.75 * smoothstep(-0.012, -0.004, cutAt)); ';\n  const NEAR = 1.05, sheet = (n, o) => add(NOSEBALL.shut(geo(n)), FX.solid(set, Object.assign({ uniforms: { uOpen }, head: 'uniform highp vec4 uOpen; varying vec3 vO3;', move: 'vO3 = p;', "],
    // (its middle lies in the cut's own plane, not four micrometres behind it: the drawn oval bulges, comes out of the section as half a ball with that oval's outline, and opens; no hole is dug for it. core_rise 0 to 1)
    ['core', 'at: TRIP.at(1.3e-6, -17e-6, -4e-6)', 'at: TRIP.at(1.3e-6, -17e-6, -.05e-6)'], ['core', 'if (!L.put(S)) return; f.uDeep.value = 1;', 'if (!L.put(S)) return; f.uDeep.value = 1; G.position.add(P0.set(0, 0, -3.5 * (1 - (S.core_rise === undefined ? 1 : S.core_rise))).multiplyScalar(L.k).applyQuaternion(G.quaternion));'],
    // (the skin dull and mottled as the section paints it: the thick yarn along it shows through)
    ['core', "body: 'm.col *= 0.88 + 0.24 * sin(vP.x * 2.1 + 1.7 * sin(vP.z * 1.7 + vP.y * 2.3)) * sin(vP.z * 2.9 + 1.1);'", "body: CUT + '{ vec3 q = vO3; float a = sin(q.x * 3.1 + 1.9 * sin(q.y * 2.3 + q.z * 1.7)) * sin(q.y * 3.7 + 1.6 * sin(q.z * 2.9 + q.x)), b = sin(q.x * 8.3 + 2.1 * sin(q.y * 6.1 + 1.0)) * sin(q.y * 9.1 + 1.8 * sin(q.x * 5.3 + q.z * 7.0)), c = sin(q.x * 23.0 + 2.0 * sin(q.y * 17.0)) * sin(q.y * 25.0 + 2.0 * sin(q.x * 15.0 + q.z * 19.0)); m.col *= mix(vec3(1.0), vec3(0.52, 0.40, 0.56), smoothstep(-0.10, 0.62, 0.62 * a + 0.52 * b + 0.22 * c)) * (0.94 + 0.10 * c); }'"],
    // (the gate, its basket and the ribosomes in the section's colours too, no blue and no green among them)
    ['core', "body: 'if (!gl_FrontFacing) { m.n = normalize(m.n * 0.35 + V); m.col = mix(m.col, vec3(0.075, 0.055, 0.13), 0.9);", "body: '{ float cool = smoothstep(-0.02, 0.10, max(m.col.g, m.col.b) - m.col.r), l = dot(m.col, vec3(0.35, 0.40, 0.25)); m.col = mix(m.col, vec3(1.75, 0.80, 0.98) * l, cool); } if (!gl_FrontFacing) { m.n = normalize(m.n * 0.35 + V); m.col = mix(m.col, vec3(0.16, 0.07, 0.11), 0.9);"],
    // (the ribosomes on it from close to alone: from afar they were a dark crust at its top)
    ['core', 'ribos[2].visible = !inside && !nearIn;', 'ribos[2].visible = !inside && !nearIn && w < 1.4;'],
    // (its yarn in the section's mauve and plum, not blue; what would stand out through the open window is not there; and no blue in the light about it)
    ['core', 'T[4 * i + 3] = hc[4 * (i0 + i) + 3] * 20; }', 'T[4 * i + 3] = hc[4 * (i0 + i) + 3] * 20; { const k = Math.max(0, Math.min(1, (T[4 * i] + T[4 * i + 1] + T[4 * i + 2] - 270) / 190)), q = hash(i * 1.7 + i0), d = q < .34 ? .62 : 1; T[4 * i] = (142 + 74 * k) * d; T[4 * i + 1] = (78 + 66 * k) * d; T[4 * i + 2] = (124 + 58 * k) * (d < 1 ? .72 : 1); } }'],
    ['core', "uniforms: { uHeaps: v1(heapT),", "uniforms: { uOpen, uHeaps: v1(heapT),"], ['core', "head: '/*own*/ varying vec3 vX, vY, vF;", "head: '/*own*/ uniform highp vec4 uOpen; varying vec3 vX, vY, vF;"],
    ['core', "move: 'p = vec3(0.0); n = vec3(0.0, 0.0, 1.0); at.xyz += iGo.xyz * (1.2 * uGo);", "move: 'p = vec3(0.0); n = vec3(0.0, 0.0, 1.0); at.xyz += iGo.xyz * (1.2 * uGo); { float over = dot(at.xyz, uOpen.xyz) + 0.55 * at.w - 3.3 * uOpen.w; at.w *= 1.0 - smoothstep(-0.10, 0.25, over); if (over > 0.24) on = 0.0; }"],
    ['core', 'm.emi = m.col * vec3(0.04, 0.035, 0.09)', 'm.emi = m.col * vec3(0.07, 0.035, 0.05)'], ['core', "wall = sheet('wall', { col: '#4a4488'", "wall = sheet('wall', { col: '#b27a5c'"], ['core', "wallF = sheet('wall', { col: '#4a4488'", "wallF = sheet('wall', { col: '#b27a5c'"],
    ['core', "KEYS = [{ top: '#2b2f52', low: '#141530', pool: '#4a4a86', size: 1.0, up: .1 }, { top: '#1b1844', low: '#0a0820', pool: '#3a3180', size: .8, up: .12 }", "KEYS = [{ top: '#3d2226', low: '#1f0f10', pool: '#8a5250', size: 1.1, up: .2 }, { top: '#2e1622', low: '#170a11', pool: '#6e3f58', size: .9, up: .16 }"],
    ['core', "uniforms: { uFrom: own }, head: 'uniform float uFrom;', move: 'if (float(gl_InstanceID) < uFrom) on = 0.0;'", "uniforms: { uFrom: own, uOpen }, head: 'uniform float uFrom; uniform highp vec4 uOpen;', move: 'if (float(gl_InstanceID) < uFrom || dot(normalize(at.xyz), uOpen.xyz) > uOpen.w - 0.01) on = 0.0; { vec3 q = at.xyz * 2.3; float v = sin(q.x + 1.7 * sin(q.y * 1.3 + 0.6)) * sin(q.y * 1.1 + 1.5 * sin(q.z * 1.4 + q.x)) + 0.5 * sin(q.x * 2.7 + 1.0) * sin(q.y * 3.1 + q.z * 2.3); if (v > 0.12 && distance(at.xyz, vec3(' + GATE.map(e => e.toFixed(3)).join(', ') + ')) > 0.75) on = 0.0; }'"],
    // (core_side: by the gate the way ends at, the window's edge runs 70 nanometres before it, so that one sees it from the side, the cell above it and the nucleus under it)
    // (its 900 pores as rings of 36 triangles, not 112: they are ten pixels wide where they are seen; their numbers of the kinds the models have, so that one program serves both)
    ['core', "[0, 1, 2].map(l => crowd(geo('gate', l), gp, gq, [3, 13, gn][l], uG[l]))", "[0, 1, 2].map(l => crowd(l < 2 ? geo('gate', l) : ringOf(), gp, gq, [3, 13, gn][l], uG[l]))"],
    ['core', 'const crowd = (g, p, q, n, own) =>', "const ringOf = () => { const g = new THREE.BufferGeometry(), P = [], N = [], C = [], B = [], I = [], n = 9; for (let i = 0; i <= n; i++) { const a = i / n * 6.28319, c = Math.cos(a), s = Math.sin(a); for (const [r, y, nr, ny] of [[34, 4, -.8, .6], [50, 27, 0, 1], [63, 2, .8, .6]]) { P.push(r * c, y, r * s); { const l = Math.abs(nr * c) + ny + Math.abs(nr * s); const x = nr * c / l, y = ny / l; if (nr * s < 0) N.push((1 - y) * (x < 0 ? -1 : 1), 1 - Math.abs(x)); else N.push(x, y); } C.push(...(r < 40 ? [.20, .11, .12] : r < 60 ? [.60, .50, .36] : [.40, .29, .24]), .58); B.push(1, 1, 1, 1); } if (i < n) for (const k of [0, 1]) { const a = 3 * i + k; I.push(a, a + 3, a + 1, a + 1, a + 3, a + 4); } } g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('aN', new THREE.Float32BufferAttribute(N, 2)); g.setAttribute('aCol', new THREE.Float32BufferAttribute(C, 4)); g.setAttribute('aBake', new THREE.Float32BufferAttribute(B, 4)); g.setIndex(I); return g; }, crowd = (g, p, q, n, own) =>"],
    ['core', "inside = deep > .02 || sec > 8.4 || copy > .02,", "open = S.core_open, inside = deep > .02 && !(open > 0), side = S.core_side || 0, roomy = Math.max(inside ? 1 : 0, open),"],
    ['core', 'seen = inside || deep > -.24;', 'seen = inside || deep > -.24 || open > 0; openD.copy(eye).normalize().lerp(SIDE, side).normalize(); uOpen.value.set(openD.x, openD.y, openD.z, open > 0 ? (1 - .62 * open) * (1 - side) + .169 * side : 2);'],
    ['core', 'inside || deep > -.012 ? 0 : .062', 'inside || open > 0 || deep > -.012 ? 0 : .062'],
    ['core', 'const r = sm((w - .35) / .8) * (inside ? 1 : 0);', 'const r = sm((w - .35) / .8) * roomy;'],
    ['core', 'f.fog(inside ? 2.6 + .2 * r : close ? 3.6 : 4.6, inside ? .10 * Math.min(1, .12 + w / .13) + .20 * r : .30);', 'f.fog(inside ? 2.6 + .2 * r : close ? 3.6 : 4.6 - 1.4 * open, inside ? .10 * Math.min(1, .12 + w / .13) + .20 * r : .30);'],
    ['core', 'mood = Math.round(24 * (inside ? 1 : 0) * Math.max(sm(deep / .4), copy > .02 ? 1 : 0) + 24 * sm(net));', 'mood = Math.round(24 * Math.max(inside ? sm(deep / .4) : 0, .8 * open) + 24 * sm(net));'],
  ],
  // (what is long in one piece, in a headset beside a running picture; the calls inside a map() become loops, for only a call of the set's own is cut)
  cuts: { carpet: ['roots', 'front', 'rim', 'hairs', 'half', 'disc', 'lipped'] },
  sets: {
    head: { lw: [-.45, -.7, -2.34, -2.44], at: 150 },
    ns_cut: { lw: [-1.36, -1.46, -12, -12], at: 160 },
    carpet: { lw: [-3.3, -3.7, -12, -12], at: 160 },
    virus: { lw: [-5.72, -5.95, -12, -12], at: 202.95, fork: 'virus' },
    core: { lw: [-4.6, -4.62, -12, -12], at: 299.54, fork: 'nucleus' },
    net_map: { lw: [-4.3, -4.55, -6.3, -6.5], net: true, at: 203 },
    net_small: { lw: [-6.1, -6.35, -12, -12], net: true, at: 203, fork: 'nucleus' },
  },
  site: '[0.2500, 1.5230, 0]',
  params(S, V, k) {
    const sm = x => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
    // the head opens by the place alone, so it shuts again on the way out; the air streams in at every stop, the virus is caught only on its own way
    if (k === 'ns_cut') { S.ns_inward = V.fork === 'nucleus' ? 1 : 0; S.ns_net = V.netOn || 0; }
    if (k === 'head') { S.head_open = sm((-.62 - V.lw) / .34); S.head_air = 1; S.head_catch = 0; }
    // a healthy nucleus: nothing of the virus in it; its own net rests, for the switch brings out ours: sets/net_map.js
    if (k === 'core') { S.core_gate = S.core_copy = 0; S.core_rise = sm((-4.68 - V.lw) / .44); S.core_open = sm((-5.36 - V.lw) / .3); S.core_side = sm((-5.42 - V.lw) / .5); S.core_net = S.core_grab = 0; }
  },
};
