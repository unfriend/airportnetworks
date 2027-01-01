// The nose: the flu story's levels (packages/infection), from the cut head to the soft palate, one cell of its carpet, and there to a virus at its door or into its nucleus. Its files as they are; what
// differs is said here: each level's widths, and which moment of that story it stands still at (its marks: packages/infection/src/sets/way.js). The hairs go on beating.
const TINT = 'if (k == 6) s = vec3(min(s.r, 0.0) * 1.25 + max(s.r, 0.0) * 0.25, s.gb * 1.8); m.col *= k == 12 ? vec3(1.30, 1.38, 1.34) : k == 13 || k == 14 ? vec3(0.74, 0.66, 0.68) : k == 15 ? vec3(1.12, 1.16, 1.10) : k == 22 ? vec3(0.70, 0.60, 0.62) : k == 3 || k == 4 ? vec3(1.06) : k == 6 ? vec3(1.10, 0.98, 0.96) : vec3(1.0); if (k > 22 && k < 27) m.col *= mix(vec3(0.30, 0.17, 0.17), vec3(1.16, 1.10, 1.10), smoothstep(0.10, 0.72, m.open));';
export default {
  organ: 'nose', giver: 'infection',
  files: ['way', 'world', 'data', 'own:plates', 'own:mol_file', 'own:mol_flu', 'own:flu_in', 'own:ns_cut', 'head', 'carpet', 'virus', 'own:ns_nuc', 'own:net_nose', 'own:net_flu'],
  edits: [
    // (the way goes to the upper side of the lower fold, under the middle one, not to the soft palate: 2.5 cm further forward, 1.1 up, 10 mm towards the side wall, which is where our cut lies (models/ns_cut.py, field). The head stays where it is, and turns about that place: NOSEHEAD, sets/ns_cut.js)
    ['world', 'SITE: [0.2500, 1.5230, 0]', 'SITE: [0.225286, 1.534473284, -0.010532]'], ['head', 'SETS.head.world = { unit: .01, at: WORLD.SITE,', 'SETS.head.world = { unit: .01, at: [0.2500, 1.5230, 0],'],
    // (the inside of the nose is ours, a net of its own in that head's flesh: NOSEHEAD; its pictures hold, for what is near is ours; what drifts in the air goes before one comes near)
    ['head', 'const U = { uPale:', 'const U = { ...GL.sets.shell.midline.uniforms, uBack: NOSEHEAD.back, uBendT: NOSEHEAD.bendT, uBend: NOSEHEAD.bend, uPale:'], ['head', 'uPic0, uPic1, uPic2; uniform float uFine;', 'uPic0, uPic1, uPic2; uniform float uFine; ${GL.sets.shell.midline.head}'], ['head', 'vec3 g = vec3(s.gb * RELIEF, 0.0);', '${GL.sets.shell.midline.body("vCm.xy")} vec3 g = vec3(s.gb * RELIEF, 0.0);'],   // (the brain's midline is ours, as in the figure's own head: sets/shell.js, MID)
    // (the plainer net of its walls stays until the wet lining is on: where both are blended it costs most)
    ['head', 'whole.visible = L.lw < -1.37;', 'whole.visible = L.lw < -1.60;'],
    // (its pictures lie on the cut, along the cut's own axis, and the head turns here: so that axis is given to them (uCutN). By the eye's axis they were drawn out over the floor and the roof of the nose, in stripes and white splinters; where no picture lies the flesh has its own grain)
    ['head', 'uniform sampler2D uPic0, uPic1, uPic2; uniform float uFine;', 'uniform sampler2D uPic0, uPic1, uPic2; uniform vec3 uCutN; uniform float uFine;'], ['head', 'smoothstep(0.02, 0.26, abs(m.n.z))', 'smoothstep(0.10, 0.42, abs(dot(m.n, uCutN)))'], ['head', 's = s * 2.0 - 1.0;', 's = s * 2.0 - 1.0; { float w9 = 1.0 - smoothstep(0.10, 0.42, abs(dot(m.n, uCutN))); if (w9 > 0.0) { vec2 b9 = vec2(vCm.x + 0.8 * vCm.y, vCm.z); s.r += w9 * 0.9 * (0.6 * texture(uGrain, vec3(b9 * 0.23, 3.0)).z + 0.4 * texture(uGrain, vec3(b9.yx * 0.71 + 0.3, 3.0)).z - 0.5); } }'], ['head', 'vec3 g = vec3(s.gb * RELIEF, 0.0);', 'vec3 g = (vec3(uCutN.z, 0.0, -uCutN.x) * s.g + vec3(0.0, 1.0, 0.0) * s.b) * RELIEF;'], ['head', 'uBack: NOSEHEAD.back,', 'uCutN: NOSEHEAD.axis, uBack: NOSEHEAD.back,'],
    ['head', 'attribute vec4 aKind;\n#endif\nflat varying vec4 vK;', 'attribute vec4 aKind;\nuniform highp sampler2D uBendT; uniform highp float uBack, uBend;\n#endif\nvarying highp float vNeck; flat varying vec4 vK;'],
    // (bent to the outline of the head one flies into, so that the two are one; and it grows no longer over a figure that shows double: NOSEHEAD, bend)
    ['head', "vCm = position * uBox1 + uBox0;'", "vCm = position * uBox1 + uBox0; ' + NOSEHEAD.BENT"],
    ['head', 'PATH[i] = un(raw, i);', 'PATH[i] = un(raw, i); const BENDS = [NOSEHEAD.bent(PATH, 0), NOSEHEAD.bent(PATH, 1)];'], ['head', '      for (let i = 0; i < N; i++) {\n        const u = (PH[i]', '      const BP = BENDS[NOSEHEAD.who], bk = NOSEHEAD.bend.value;\n      for (let i = 0; i < N; i++) {\n        const u = (PH[i]'],
    ['head', 'P[j] = PATH[b] + (PATH[b2] - PATH[b]) * e; P[j + 1] = PATH[b + 1] + (PATH[b2 + 1] - PATH[b + 1]) * e;', 'P[j] = PATH[b] + (PATH[b2] - PATH[b]) * e + bk * BP[b]; P[j + 1] = PATH[b + 1] + (PATH[b2 + 1] - PATH[b + 1]) * e + bk * BP[b + 1];'], ['head', 'P[j + 2] = PATH[b + 2] + (PATH[b2 + 2] - PATH[b + 2]) * e;', 'P[j + 2] = PATH[b + 2] + (PATH[b2 + 2] - PATH[b + 2]) * e + bk * BP[b + 2];'], ['head', 'RAD[i] * on * few;', 'BP.over[b / 3] > .2 ? RAD[i] * on * few : 0;'],   // (the breath ends where the neck does)
   
    ['head', 'pts.push([PATH[(s0 * PTS + k) * 3], PATH[(s0 * PTS + k) * 3 + 1], PATH[(s0 * PTS + k) * 3 + 2]]);', 'pts.push([0, 1, 2].map(c => { const q = (s0 * PTS + k) * 3 + c; return PATH[q] + .5 * (BENDS[0][q] + BENDS[1][q]); }));'], ['head', 'L.win(9, 9, -1.15, -1.45); air.visible', 'L.win(9, 9, -1.08, -1.22); air.visible'],
    // (made in short steps: a headset's frame waits for each)
    ['head', "  const whole = skin(", "  yield; const whole = skin("], ['head', '  // the breath: streams', '  yield;\n  // the breath: streams'], ['head', '  const N = 2300, carry', '  yield; const N = 2300, carry'], ['head', '  const WHO = new Uint16Array(N)', '  yield; const WHO = new Uint16Array(N)'],
    ['head', "light = skin(MODELS.geo('head', 'wall', 1));", "light = skin((yield, MODELS.geo('head', 'wall', 1))), tail = NOSEHEAD.tail = skin((yield, yield* NOSEHEAD.tails(MODELS.geo('head', 'wall', 0), (yield, MODELS.geo('head', 'wall', 1))))); yield;"],
    // (no haze in it: in the wearer's room it thinned the neck, the floor and the nostril out in a pattern of dots)
    ['head', 'if (!L.put(S)) return;', 'if (!L.put(S)) return; NOSEHEAD.turn(L, S.head_who); f.fog(5, 0);'], ['head', "SETS.head.prep = () => MODELS.prep('head');", "SETS.head.prep = () => NOSEHEAD.FILE.prep() && MODELS.prep('head'); NOSEHEAD.own = bitsOf(SETS.head); SETS.head.bits = NOSEHEAD.bits;"],
    ['head', '  { vec2 u0 = (vCm.xy - uPicB[0].xy)', '  ${NOSEHEAD.HEAD}\n  { vec2 u0 = (vCm.xy - uPicB[0].xy)'],
    ['head', 'fine.value = L.win(9, 9, -2.00, -2.32);', 'fine.value = 1; face.visible = L.lw > -2.06;'], ['head', 'L.win(9, 9, -2.70, -3.15);', 'L.win(9, 9, -1.04, -1.2); if (few <= 0) { drops.visible = false; return; }'],
    // (of its lawn only the hairs of our own cell and its neighbours, close to; the ground, the cut face, the tufts beyond and the slime are ours: sets/ns_cut.js. Its hairs beat from further off. What sticks in its slime is ours too)
    ['carpet', 'const U = { uW: v1(100),', 'const U = { uShore: NOSESHORE.ON, uTopT: NOSELAWN.TOPT, uAirT: NOSECUT.AIRT, uTurn: NOSECUT.TURN, uAirW: NOSECUT.AIRW, uW: v1(100),'],
    // (its ground and its hairs lie and stand on our hills, each cell's hairs beat in their own time, and far off they go over into the passage behind: NOSELAWN)
    ['carpet', 'vec2 swell(vec2 p) {', '${NOSELAWN.HILL}${NOSELAWN.AIRY}vec2 swell(vec2 p) {'], ['carpet', 'return vec2(uT * 1.15 + dot(p, vec2(0.0370, 0.0165)) + 0.42 * a,', 'return vec2(uT * 1.15 + dot(p, vec2(0.0222, 0.0099)) + 0.42 * a + ${NOSELAWN_PATCH},'],
    ['carpet', 'vec3 P3 = vec3(r0.x, -0.05, r0.y) + q * len;', 'vec3 P3 = vec3(r0.x, -0.05, r0.y) + q * len; float up0 = P3.y; P3.y += hill(r0);'], ['carpet', 'vHair = vec4(position.x * FUZZ, min(P3.y / 6.2, 1.2), iHair.w, stub);', 'vHair = vec4(position.x * FUZZ, min(up0 / 6.2, 1.2), iHair.w, stub);'],
    ['carpet', '{ vec3 e = fxEye() - vP; vBk = fxBack(normalize(mat3(uS) * -e)); vOn = uA * mix(1.0, fxFog(length(e)), uFogK.z); }', '${NOSELAWN.HAZE}'], ['carpet', 'm.emi += uShut * ((0.04 * vFate.z + 0.34 * vFate.w) * h); }', 'm.emi += uShut * ((0.04 * vFate.z + 0.34 * vFate.w) * h); ${NOSELAWN.FADE} }'],
   
    ['carpet', 'f.fog(4.2, .13 + .17 * g - .035 * d);', 'f.fog(4.2, 0);'], ['carpet', 'uniform highp float uW, uBeat,', 'uniform highp float uShore, uW, uBeat,'],
    ['carpet', 'U.uReach.value = w < 24', 'NOSELAWN.CELLS.value = U.uCells.value; U.uReach.value = w < 24'], ['carpet', 'ground.visible = !pall.visible;', 'if (ground.parent) ground.parent.remove(ground);'],
    ['carpet', "put('face', new THREE.Mesh(g1, FX.solid(set, Object.assign({ geo: g1 }, faceO))), 2); parts.siteShare = v1(1); put('site', new THREE.Mesh(g2, FX.solid(set, Object.assign({ geo: g2 }, faceO, { part: parts.siteShare }))), 2);", 'parts.siteShare = v1(1);'], ['carpet', 'uFace: v1(tex(\'face\')), uTissue: v1(tex(\'tissue\'))', ''], ['carpet', 'parts.site.visible = parts.siteShare.value > .003;', ''],
    ['carpet', '* (1 - sm(500, 1400, w)); slime.visible', '* (1 - sm(30, 62, w)); slime.visible'],
    // (nor are the stubs behind the first rows drawn when one is nearer still)
    ['carpet', "w > 6 && k === 'stubs' ? ROWS :", "k === 'stubs' ? (w > 6 ? ROWS : Math.min(ROWS, Math.ceil(N[k] * KEEP[k]))) :"],
    ['carpet', 'slime.visible = uSlime.value > .003;', 'if (slime.parent) slime.parent.remove(slime);'],
    // (close to they stand nearly still: each then in a bend of its own out of the table of the stroke, a wave of it running over the cells, its tip curled, no two as long: NOSELAWN.POSE. At rest as that story has them they were a rack of straight rods)
    ['carpet', 'const HAIR = LAWN + `', 'const HAIR = LAWN + NOSELAWN.POSE + `'], ['carpet', 'len *= 1.0 - 0.34 * ft.y * (0.5 + 0.5 * iHair.w);', 'len *= (1.0 - 0.34 * ft.y * (0.5 + 0.5 * iHair.w)) * mix(tall(iHair.w, iHair.z), 1.0, stub);'],
    ['carpet', 'vec3 q = mix(rest, b +', 'highp vec2 own_ = r0; float pk = 0.85 * uCalm * (1.0 - stub); if (pk > 0.0) { rest = mix(rest, posed(own_, s, iHair.w, iHair.z), pk); rt = mix(rt, (posed(own_, min(s + 0.04, 1.0), iHair.w, iHair.z) - posed(own_, s - 0.04, iHair.w, iHair.z)) / (min(s + 0.04, 1.0) - s + 0.04), pk); } vec3 q = mix(rest, b +'],
    // (its table of the stroke moves our lawn, which stands where its own does until one is close to: NOSELAWN)
    ['carpet', 'beatT.needsUpdate = true;', 'beatT.needsUpdate = true; NOSELAWN.BEAT.value = beatT;'], ['carpet', '1.12 * (1 - sm(95, 210, w))', '0'], ['carpet', '1.12 * (1 - sm(330, 700, w))', '0'],
    ['carpet', "stuck('hazel', 0, mk(3, 30, 95, .82, 1, 1)); stuck('alder', 1, mk(3, 60, 150, .8, .95, 1)); ", ''], ['carpet', "stuck('soot', 0, mk(4, 7, 60, .55, 1, .6)); stuck('soot', 2, mk(26, 1, 80, .10, .34, .4)); stuck('flake', 1, mk(6, 16, 110, .45, .9, .5).map(e => ({ ...e, a: .3 * Math.sin(e.a), c: .3 * Math.sin(e.c) }))); stuck('fibre', 1, mk(2, 40, 100, .75, 1, 1).map(e => ({ ...e, a: 0, b: .5 * Math.sin(e.b), c: .06 })));", ''],
    // (the figure's own cut head carries the same section, brought to its outline. This one, bent to that outline, takes its place: a ball about the palate grows until all of the head is this one's, before one is at the first stop: sets/shell.js, given)
    ['head', 'NOSE = [-7.5, .6, 0]', 'NOSE = [0, 0, 0]'], ['head', '34 * Math.pow(o, 1.25) * L.k', 'NOSEHEAD.wide(L.lw) * L.k'],
    // (its tissues told apart from further off, as sets/shell.js CUTTINT has them for the figure's own: the same words)
    // (no white patches with torn edges on the walls: a wide soft sheen in their place)
    ['head', 'float look = smoothstep(0.30, 0.92, fc);', 'float look = 0.35 * smoothstep(0.30, 0.92, fc);'],
    ['head', 'm.coat *= vK.y * (1.0 / 255.0);', 'm.coat *= vK.y * (0.45 / 255.0); m.rough += 0.10;'],
    ['head', 'm.col *= s.r > 0.0 ?', TINT + ' m.col *= s.r > 0.0 ?'],
    // (the virus's threads one after the other: together they were one step of 14 ms on a Quest 3)
    ['virus', 'const rods = [0, 2].map(l => { const m = merged(threadsOf(l)); for (const _ of m.run()) { /* (one at a time) */ } return add(m.g, solid(m.g, 6, { rough: .6 })); });', 'const rods = [], mA = merged(threadsOf(0)), mB = merged(threadsOf(2)); for (const _ of mA.run()) { /* (one at a time) */ } rods.push(add(mA.g, solid(mA.g, 6, { rough: .6 }))); for (const _ of mB.run()) { /* (one at a time) */ } rods.push(add(mB.g, solid(mB.g, 6, { rough: .6 })));'],
    ['virus', 'for (let i = 0; i < n; i++) { const j = v0 + i; for (let k = 0; k < 3; k++) P[3 * j + k]', 'for (let i = 0; i < n; i++) { if (i && !(i & 1023)) yield; const j = v0 + i; for (let k = 0; k < 3; k++) P[3 * j + k]'],
    // (the lawn's hairs put in order by how far out they stand: the distance and the hair's number in one number, which the browser sorts by itself; asked hair by hair it was 7 ms, twice)
    ['carpet', "id.sort((i, j) => far(i) - far(j));", '{ const o = new Float64Array(id.length); for (let i = 0; i < o.length; i++) o[i] = Math.floor(1024 * far(id[i])) * 1048576 + id[i]; o.sort(); for (let i = 0; i < o.length; i++) id[i] = o[i] % 1048576; }'],
    ['carpet', 'id = Array.from({ length: n }, (e, i) => i).sort((i, j) => far(i) - far(j)), A =', 'id = new Float64Array(n); for (let i = 0; i < n; i++) id[i] = Math.floor(1024 * far(i)) * 1048576 + i; id.sort(); for (let i = 0; i < n; i++) id[i] %= 1048576; const A ='],
    // (the numbers of the outbreak are not told here: the colours alone, and no map of airports)
    ['data', "const { NET, A } = AIRNET, ORD = A('ORD'), VIE = A('VIE');", 'const NET = { N: 0, E: 0 }, ORD = 0, VIE = 0;'],
    ['data', 'EPI.run(ORD, { days: 120 })', 'null'], ['data', 'EPI.run(ORD, { days: 160, cut: .9 })', 'null'], ['data', 'const r = outbreak(), fit = EPI.fit(r), c = fewer();', 'const r = { at: [0] }, fit = { km: 0, d: 0 }, c = r;'],
    // (the rails' other shape goes to the card ahead, and leaves with the level)
    // (the lawn is not drawn while it stands over the picture; the cells beside ours are cut faces of the same set, and stay)
    ['carpet', 'float show = smoothstep(0.0, 0.10, uLod.x - iHair.x)', 'float show = smoothstep(0.0, 0.10, uLod.x - iHair.x) * mix(1.0, brow(r0).y, smoothstep(-9.0, -5.0, z0)) * (stub < 0.5 && z0 > -0.42 ? 1.0 - smoothstep(0.0, 0.6, uShore) : 1.0)'], ['carpet', 'Math.max(1, w / 14), 1, 0);', 'Math.max(1, w / 14), NOSESHORE.ON.value > 0 ? 0 : 1, NOSESHORE.ON.value > 0 ? 2.45 : 0);'],
    ['virus', 'U.uSk.value.w = mix(6000, 450, sm(-6.45, -6.25, pull));', 'U.uSk.value.w = mix(6000, 2400, sm(-6.45, -6.25, pull));'],
    ['virus', 'near_ * mine * (1 - sm(-6.45, -6.15, pull))', 'near_ * mine * (1 - sm(-6.80, -6.38, pull))'],
    ['carpet', 'gone = sm(1.5, 2.2, under / w) * (1 - sm(3.0, 4.0, w));', 'gone = 0; HIGH.forEach(m => { m.visible = true; }); HIGH.clear();'], ['carpet', 'SETS.carpet = function (K) {', 'const HIGH = new Set();\nSETS.carpet = function (K) {'],
    ['carpet', 'for (const m of things) m.visible = uSlime.value > .003 && w < 260 && w > 3;', 'for (const m of things) m.visible = uSlime.value > .003 && w < 260 && w > 3; if (under / w > 2.3) for (const m of G.children) if (m.visible) { m.visible = false; HIGH.add(m); }'],
    // (its nucleus a little smaller than the one that takes over, so that this one is seen to grow round it)
    // (the virus's hooks and scissors finer and more of them, models/mol_flu.py; under the skin the clear cell with a net of actin and a few proteins; over it the slime's threads: sets/mol_flu.js)
    ['virus', "SP = MODELS.arr('virus', 'spikes')", "SP = MOL.arr('mol_flu', 'spikes')"], ['virus', 'PK = M.pockets.map(', "PK = MOL.meta('mol_flu').pockets.map("], ['virus', "SETS.virus.prep = ms => MODELS.prep('virus', ms);", "SETS.virus.prep = ms => MOL.prep('mol_flu') && MODELS.prep('virus', ms);"],
    ['virus', "MODELS.geo('virus', n, l), n === 'ha' ? 300 : 40)", "MOL.geo('mol_flu', n, l), n === 'ha' ? 344 : 48)"], ['virus', "['ha', 3], ['na', 0]", "['ha', 2], ['na', 0]"], ['virus', 'c > -.10 ? 1 : 2', 'c > .2 ? 1 : 2'], ['virus', 'pull > -7.12 ? 10.25', 'pull > -6.75 ? 10.25'], ['virus', "FX.inst(MODELS.geo('virus', n, l), list.length)", "FX.inst(MOL.geo('mol_flu', n, l), list.length)"], ['virus', "MODELS.geo('virus', 'hafar', 0)", "MOL.geo('mol_flu', 'hafar', 0)"],
    ['virus', 'const rope = merged(ropes);', "ropes.length = 0; ropes.push(...FLU.cortex(z => MODELS.geo('virus', 'actin', 1), 36)); const rope = merged(ropes);"],
    ['virus', 'aSky = 0.35 + 0.65 * smoothstep(-190.0, -10.0, p.z); aSun = aSky;', 'aSky = p.y > 4.0 ? 1.0 : 0.35 + 0.65 * smoothstep(-330.0, -10.0, p.z); aSun = aSky;'],
    ['virus', 'cr.sort((a, b) => b[2] - a[2]);', 'cr.length = 0; cr.push(...FLU.crowd(TS)); cr.sort((a, b) => b[2] - a[2]);'],
    ['virus', "low: '#0a2224', pool: '#5c3a58'", "low: '#6b3a33', pool: '#9a5a4c'"],
    // (the name 'its hooks' on one low in front, that points at the sugars: not among the scissors)
    ['virus', 'const AN = { hook: [0, 0, 0]', 'let HKN = -1; eul.wish = new THREE.Vector3(-.27, -.37, .89); const AN = { hook: [0, 0, 0]'], ['virus', 'const a = 10 * HK, b = 10 * SC;', 'if (HKN < 0 || ax.set(DIR[3 * HKN], DIR[3 * HKN + 1], DIR[3 * HKN + 2]).applyQuaternion(Q).dot(eul.wish) < .80) HKN = pick(0, -.27, -.37, .89); const a = 10 * HKN, b = 10 * SC;'],
    // (all its solid parts let a little light through and carry the skin's grain, most of them none of either: two graphics programs less, each a third of a second to a Quest 3 at a first visit)
    // (the virus opened: a window in its skin, whose spikes are gone: sets/flu_in.js)
    ['virus', 'uniform float uKind; uniform vec4 uGo,', 'uniform float uKind; uniform vec4 uCut, uGo,'], ['virus', 'const U = { uG: {', 'const U = { uCut: FLUIN.cut, uG: {'], ['virus', 'else { aSky = 0.62; aSun = 0.42; }\n}', 'else { aSky = 0.62; aSun = 0.42; ${FLUIN.EDGE} }\n}'],
    ['virus', 'if (c < -.52) continue; let big = 1;', 'if (c < -.52) continue; let big = 1; if (FLUIN.th > .01) { big = FLUIN.near(DIR, 3 * i); if (big < .02) continue; }'], ['virus', 'c > fine ? 0 :', 'c > fine + .5 * FLUIN.fine ? 0 :'], ['virus', 'Q.setFromEuler(euler(eul, u, t, anti));', 'Q.setFromEuler(euler(eul, u, t, anti)); FLUIN.hold(Q, u);'], ['virus', 'const jt = (5.2 * loose(u) + .3) * (1 - .75 * w);', 'const jt = (5.2 * loose(u) + .3) * (1 - .75 * w) * FLUIN.still;'], ['virus', 'v.position.set(pos[0], pos[1], pos[2]); v.quaternion.copy(Q);', 'v.position.set(pos[0], pos[1], pos[2]); v.quaternion.copy(Q); FLUIN.set(S.flu_open || 0, v, pull);'],
    ['virus', 'near: 0, flat: true, head: HEAD,', 'near: 0, flat: true, thin: 1e-9, grain: { tile: 4, scale: .034, bump: 0, col: 0 }, head: HEAD,'],
    // (of the eight things its one program places, five are ever seen here: the buds, the antibodies, the basket and the threads round it belong to later minutes of that story. The program is a third shorter without them)
    ['virus', 'else if (uKind < 2.5) {   // spikes', '#ifdef NEVER\nelse if (uKind < 2.5) {   // spikes'], ['virus', 'else if (uKind < 5.5) {', '#endif\nelse if (uKind < 5.5) {'],
    ['virus', 'else if (uKind < 6.5) { float k', '#ifdef NEVER\nelse if (uKind < 6.5) { float k'], ['virus', 'n = fxTurn(qq, n); aSky = 0.8; }\nelse {', 'n = fxTurn(qq, n); aSky = 0.8; }\n#endif\nelse {'],
    // (the nucleus and its gate are ours, a cut like the cell's own: sets/ns_nuc.js. So the cell's plates keep their places and their light on the way there, and are not drawn once ours fills the view)
    ['own:ns_cut', 'Q.bowl.value = inward ? (.5 * sm(4.80, 5.10, -L.lw) + .5 * sm(5.14, 5.24, -L.lw) + sm(5.65, 6.2, -L.lw) + sm(6.10, 6.34, -L.lw)) : 0;', 'if (inward && unit < .72) { for (const e of every) e.visible = false; NOSESHORE.ON.value = 0; return; }'],
  ],
  // (what is long in one piece, in a headset beside a running picture; the calls inside a map() become loops, for only a call of the set's own is cut)
  cuts: { carpet: ['roots', 'front', 'rim', 'hairs', 'half', 'disc', 'lipped'] },
  sets: {
    head: { lw: [-.36, -.48, -2.70, -2.80], at: 150 },
    ns_cut: { lw: [-1.36, -1.44, -12, -12], at: 160 },
    carpet: { lw: [-3.3, -3.7, -12, -12], at: 160 },
    virus: { lw: [-5.72, -5.95, -12, -12], at: 202.95, fork: 'virus' },
    flu_in: { lw: [-6.35, -6.45, -12, -12], at: 202.95, fork: 'virus' },
    ns_nuc: { lw: [-4.62, -4.84, -12, -12], at: 160, fork: 'nucleus' },
    net_map: { lw: [-4.3, -4.55, -6.3, -6.5], net: true, at: 203 },
    net_small: { lw: [-6.1, -6.35, -12, -12], net: true, at: 203, fork: 'nucleus' },
    net_flu: { lw: [-6.5, -6.6, -12, -12], net: true, at: 203, fork: 'virus' },
  },
  site: '[0.2500, 1.5230, 0]',
  params(S, V, k) {
    const sm = x => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
    // the head opens by the place alone, so it shuts again on the way out; the air streams in at every stop, the virus is caught only on its own way
    if (k === 'ns_cut') { S.ns_inward = V.fork === 'nucleus' ? 1 : 0; S.ns_net = V.netOn || 0; }
    if (k === 'virus' || k === 'flu_in') S.flu_open = Math.max(sm((-7.12 - V.lw) / .15), V.nets && V.nets.net_flu ? V.nets.net_flu : 0);     // (the virus opens at its last stop, and wherever its network stands)
    // (and it is gone before the face closes over it, on the way to another part of the body: as much of it as has taken the place of the figure's own, sets/shell.js `given`; the breath comes in only once the head is open)
    if (k === 'head') { const s = GL.sets.shell, q = !s || !s.given ? sm((-.50 - V.lw) / .17) : V.lw > -1.30 ? s.given(V.who) / .38 : 1; S.head_open = q; S.head_air = q * sm((-.78 - V.lw) / .3); S.head_catch = 0; S.head_who = V.who === 'm' ? 1 : 0; }
    // a healthy nucleus: nothing of the virus in it; its own net rests, for the switch brings out ours: sets/net_map.js
  },
};
