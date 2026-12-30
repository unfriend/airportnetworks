// The end of the liver's wing (src/wings/liver.mjs): All the way in 3's levels from the liver's skin to the double helix, in that story's own scope, driven by our view. What it is for the story: what src/wing.js is for a
// wing of the film layer's sets (order, S, on, SETS, drive, dispose), and one group, root, in which all of it hangs, for its light is worked out in that group's frame.
//   The levels hold one point still, a base pair 9 mm under the skin (F). Our cut lies at first as the figure's own liver lies about it, and turns out of that once nothing of that liver is to be seen (LIES); the levels tip (V.tip, degrees: sets/tree.js), till a page looks down
//   on them at 55 degrees and a headset's wearer stands over them, level, as that story has it on each.
const LIVER = yield* (function* () {
  const PARTS = DIVE_CHAIN.filter(k => k !== 'liver' && k !== 'lobule' && k !== 'nucleus' && k !== 'chromatin' && k !== 'helix'), K1 = diveKit(makeKit(THREE)), root = new THREE.Group(), sets = {}, S = {}, on = {}, P = { dz: -1 }, D = Math.PI / 180, LOG = Math.log10;
  root.name = 'liver'; for (const k of DIVE_CHAIN) { yield; const s = sets[k] = SETS[k](K1); s.uA.value = 1; s.group.visible = false; root.add(s.group); }
  yield; diveSetup(K1, sets, root); yield; const FILES = Object.fromEntries(DIVE_CHAIN.map(k => [k, ['places', 'shaders', ...(sets[k].files || [])]])); FILES.cell.push('cells');   // (one's lids are the tissue's: whoever comes straight to one cell has not seen the tissue)
  // (a unit of theirs: as large in a headset's room as it is there, .36 m; on a page so that their eye stands where ours does)
  const UNIT = xr => (xr ? .36 / .45 : 3.6 / DIVE.seat.page), F = [.0009, .0134, -.0032], give = {}, got = {}, up = {};
  let told = false;
  for (const k of PARTS) {
    S[k] = {}; on[k] = 0;
    give[k] = {
      // (the next level's files are asked for as soon as this one's are in, the networks' not: they bring their own; the light's grain is made in a Worker)
      prep: ms => { if (!(got[k] = got[k] || FORMS.load(FILES[k]))(ms)) return false; const n = PARTS.find(j => FILES[j] && !got[j]); if (n) got[n] = FORMS.load(FILES[n]); return D3.prep(ms, true); },
      bits: function* () {
        // (the programs' texts as that story has them ready, data/shaders.bin: worked out here they take a headset some fifty milliseconds each)
        if (!told) { told = true; D3.given(FORMS.table('shaders.list'), FORMS.table('shaders.of')); yield; }
        if (!DIVE.bg) { const g = new THREE.SphereGeometry(DIVE.far, 24, 16); g.userData = { box: [[0, 0, 0], [1, 1, 1]], thickMax: 1 }; const m = new THREE.Mesh(g, D3.mat('haze', { geo: g })); yield; while (D3.lean && D3.lean(m.material)) yield; m.name = 'd3:back'; m.frustumCulled = false; m.renderOrder = 1000; m.visible = false; if (D3.hook) D3.hook(m); root.add(DIVE.bg = m); yield; }
        let group; { const s = sets[k], b = s.build && s.build(K1, DIVE.F[k]); if (b && b.next) yield* b; else if (b === true) while (s.build(K1, DIVE.F[k]) === true) yield; s.stood = true; group = s.group; yield* diveLean(group, s.mats); }
        up[k] = true; if (k === 'cell') worn(); const uA = { value: 0 }; return { group, uA, prime: (sets[k] || {}).prime, labels: [], anchors: {}, setAlpha(a) { uA.value = a; group.visible = a > 0; if (turned[k]) group.quaternion.copy(turned[k]); }, update() {} };
      },
    };
  }
  // the switch's networks on this way (sets/net_cells.js, net_map.js, net_small.js), in micrometres and nanometres: the slice lies in the plane of our lobule's top; the map stands in the cell as that level has it, bent as it is bent
  const turned = {};     // (how a level lies, that story's own turn: the engine's updateSets, which comes after us, sets every set's turn about its up to 0; setAlpha puts it back)
  const NIGH = 'c1.z = uNigh * (c1.z + c1.w) - c1.w;', um = {}, lies = {}, its = {}; let lwNow = 0;     // (um: takes the root's own turn and size away again, for the light and the haze are reckoned in view units; lies: how each lies in them)
  const hung = (k, unit = 1e-6) => ({ name: k, world: { unit }, TRIP: { view: VIEW, level: set => { const g = lies[k] = new THREE.Group(); g.matrixAutoUpdate = false; set.group.add(g); return its[k] = { g, lw: 0, on: false, put() { this.lw = lwNow; g.visible = this.on = true; return true; } }; } } }), roomOf = () => { let m = null; sets.cell.group.traverse(o => { if (!m && o.isMesh && o.material && o.material.uniforms && o.material.uniforms.uSpread) m = o; }); return m; };
  function bend() {
    const u = roomOf().material.uniforms, own = { uNigh: D3.u.uNigh }; for (const n of ['uWin', 'uBowl', 'uOver', 'uMid', 'uWide', 'uRide', 'uUpto', 'uSpread', 'uFold', 'uRibo']) own[n] = u[n];
    return { uniforms: own, depth: NIGH, head: CELL_NUM(PL.cell, CELL_RIDE).replace('float vMelt;', '').replace(/highp vec3 ceEye\(\)[^\n]*\n/, '') + ' uniform highp float uNigh;',
      call: (P, mc) => `{ CeR R = ceRide(${mc} / 12.5); ${P} = ${P} * R.g + vec3(0.0, (R.y + uRide) * 12.5, 0.0); highp float fd = length(vec3(${mc}.x * R.g, ${P}.y, ${mc}.y * R.g)) / 12.5 * uFold.x, fo = max(fd - 0.62, 0.0) * 2.5; ${P}.y -= fo * fo * uFold.y * 12.5; }` };
  }
  // (the same reckoned here, for the plates that name the path's nine: where a place p of the cell, whose thing's middle is mx, mz, is drawn; micrometres. now(): the numbers as they stand, once a frame)
  const bent = (() => {
    const { cos, sin, max, min, abs, sqrt, pow, hypot } = Math, ss = (a, b, x) => { x = min(1, max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); }, mx = (a, b, t) => a + (b - a) * t, s = CELL_NUM(PL.cell, '[NUCX,NUCZ,RFROM,RSOFT,RSIDE,RSEAT,RA,RB,RN,RS,DROP1,DROP2,WLOW0,WLOW1]'), [NUCX, NUCZ, RFROM, RSOFT, RSIDE, RSEAT, RA, RB, RN, RS, DROP1, DROP2, WLOW0, WLOW1] = JSON.parse(s.slice(s.indexOf('[')).replace(/[()]/g, '')); let u = null;
    const outX = (x, y) => { const a = abs(x) / (.99 - .075 * y), b = abs(y) / 1.095; return 1 / sqrt(sqrt(a ** 4 + b ** 4)); }, rim = (x, y) => u.uWin.value.x * (.98 + .16 * x * y + .07 * x * (4 * x * x - 3) - .05 * y * (3 - 4 * y * y) + .05 * y);
    return { now() { u = u || roomOf().material.uniforms; }, place(p, m0, m1) {
      const W = u.uWin.value, B = u.uBowl.value, O = u.uOver.value, M = u.uMid.value, wide = u.uWide.value, F = u.uFold.value, cx = m0 / 12.5, cz = m1 / 12.5; let ax = cx - NUCX, ay = cz - NUCZ, l = hypot(ax, ay) + 1e-5; const dx = ax / l, dy = ay / l, o1 = outX(dx, dy), o = l / o1, g = pow(max(o * 2.6, 1), u.uSpread.value) * (1 - .10 * B.w * ss(.55, 1, o));
      const bx = ax, by = ay * (ay < 0 ? RN : RS), r = sqrt(sqrt(bx ** 4 + by ** 4)) + 1e-6, e = max(r - RFROM, 0), up1 = mx(RSIDE, RSEAT, ss(RA, RB, cz / (hypot(cx, cz) + 1e-6))) * e * e / (e + RSOFT); let y = (g - 1) * (up1 * (B.w - 1) - .16);
      if (W.x < 1.99) {
        const hold = 1 - ss(1.6, 1.98, W.x), t = .5 + .5 * dy, lift = mx(B.x, B.y, t), over = mx(B.z, O.x, t), fo = .85 * o1 * wide, ri = mx((M.x * dx + M.y * dy + min(rim(dx, dy) - .03, .85 * o1 - .10)) * wide, -NUCX * wide * dx + (O.y - NUCZ * wide) * dy + .97 * O.z, over), f1 = min(1, max(0, (fo - l * g / O.w) / max(fo - ri, .05))), cap = mx(-.9 - .3 * ss(.05, .6, lift), M.z + lift - .16, f1 * (2 - f1)) * O.w - u.uRide.value, q1 = (g - 1 + u.uUpto.value) * up1 + .26 - cap;
        ax -= M.x; ay -= M.y; l = hypot(ax, ay) + 1e-5; const in1 = rim(ax / l, ay / l) - l - .10 * B.w + .9 * max(lift, 0), up = ss(WLOW0, WLOW1, in1), low = 1 - mx(up, 1, B.w) * u.uUpto.value; y -= hold * (low * up1 + mx((1 - up) * (DROP1 * ss(.34, .66, r) + DROP2 * ss(.66, 1, o)), .5 * (q1 + sqrt(q1 * q1 + .02)) * ss(.36, .72, r), B.w));
      }
      p[0] *= g; p[1] = p[1] * g + (y + u.uRide.value) * 12.5; p[2] *= g; const fd = hypot(m0 * g, p[1], m1 * g) / 12.5 * F.x, f = max(fd - .62, 0) * 2.5; p[1] -= f * f * F.y * 12.5; return p;
    } };
  })();
  const NETS = { net_cells: function* () { return yield* netCellsSet.bits(K, Object.assign(hung('net_cells'), { ride: { head: 'uniform highp float uNigh;', uniforms: { uNigh: D3.u.uNigh }, depth: NIGH } })); }, net_map: () => netMapSet.bits(K, Object.assign(hung('net_map'), { cell: 'liver', ride: Object.assign(bend(), bent), ahead: 3, page: { hang: [[0, 1, [0, 4, -2.9]]], way: [[-2, 8, 2.3], [-2, 4, 5.2], [-4.95, 4, 5.2], [-8.6, 4, 2.7], [-9.85, 4, -.4], [-8.7, 4, -3.7], [-5.3, 4, -4.2], [-3, 1, -1.3], [-6, 1, 0]] }, hang: [[0, 4, [8.5, 4.2, 0]], [1, 4, [5.9, 1.6, 0]], [2, 2, [-1.6, 0, 0]], [3, 3, [-.9, 0, 0]], [5, 5, [.7, 0, 0]], [6, 6, [.8, 0, 0]]], way: [[9.6, 6.8, -6], [7.8, 4, .6], [4.7, 4.2, -3.4], [3.4, 2.6, -1], [.2, 4.5, -8], [-4.4, 4, -6.6], [-5, 3.5, -3], [-4.4, 0, .4], [-1.2, -.5, 1.2]] })),
    net_small: function* () { return yield* netSmallSet.bits(K, Object.assign(hung('net_small', 1e-9), { net: 'gene', front: 9, fill: [.8, 1.5], ride: { head: 'uniform highp float uNigh;', uniforms: { uNigh: D3.u.uNigh }, depth: NIGH } })); } };
  for (const k in NETS) {
    PARTS.push(k); S[k] = {}; on[k] = 0; const g = um[k] = new THREE.Group(); g.matrixAutoUpdate = false; root.add(g);
    give[k] = { prep: ms => (k === 'net_map' ? NETPROT.load(ms) && !!up.cell : k === 'net_small' ? !!up.mol_gene : netCellsSet.prep(ms)), bits: function* () { const s = yield* NETS[k](); g.add(s.group); up[k] = s; return s; } };
  }
  // the cut through the liver, ours (sets/lv_cut.js): it lies where that story's lobules lay, its middle our cell, and grows with that cell (CELL_WIN.wide). On a page it is turned so far that both see it from the same side
  const CUT = 'lv_cut', OWN = -2.88; PARTS.push(CUT); S[CUT] = {}; on[CUT] = 0; um[CUT] = new THREE.Group(); um[CUT].matrixAutoUpdate = false; root.add(um[CUT]);
  give[CUT] = { prep: ms => lvCutSet.prep(ms), bits: function* () { const s = yield* lvCutSet.bits(K, Object.assign(hung(CUT), { ride: { uniforms: { uNigh: D3.u.uNigh }, depth: NIGH } })); um[CUT].add(s.group); up[CUT] = s; worn(); return s; } };
  // (FROM, FULL: where its window opens in the liver of the organs' set; GOES: where that liver goes, out of sight behind us, src/ways/liver.js has the same; OWN: from where on our own cell is that story's, which
  // wears our picture until it stands open; OFF: where that cell has closed round us)
  const CUTS = { FROM: -1.02, FULL: -1.44, GOES: [-2.18, -2.42], OWN: -4.05, OFF: -5.75, share(lw) { return Math.min(1, Math.max(0, (this.FROM - lw) / (this.FROM - this.FULL))); } }, soft = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
  // how the liver's skin lies over our cell, in the figure's frame: its up is that skin's (models/lv_cut.py, OUTW). AIM: at its stop the block our cell is in stands in the middle, not the cell (micrometres)
  const LIES = (() => { const o = new THREE.Vector3(-.277, .060, .959).normalize(), z = new THREE.Vector3(0, -1, 0).addScaledVector(o, o.y).normalize(), x = new THREE.Vector3().crossVectors(o, z); return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, o, z)); })(), AIM = [225, 40, -10], pc = new THREE.Vector3(), qc = new THREE.Quaternion(), sc = new THREE.Vector3(), qv = new THREE.Quaternion();
  // the skin of the cell that opens wears our picture of it (uOurK: how much), a place on it found from where its own picture is laid
  const OURS = { uOurs: { value: null }, uOurB: { value: new THREE.Matrix3() }, uOurW: { value: 1 }, uOurK: { value: 0 }, uOurT: { value: 0 } }; let dressed = false;
  function worn() {
    if (dressed || !up.cell || !up[CUT]) return; const s = up[CUT].skin; OURS.uOurs.value = s.map; OURS.uOurB.value.copy(s.basis); OURS.uOurW.value = s.w; dressed = true;
    for (const m of sets.cell.mats) if (m.uniforms && m.uniforms.uLids && m.uniforms.uTone) {
      const a = m.fragmentShader, b = a.replace(/([;\n]\s*d3Body\(s, ?L\);)/, `$1\n if (uOurK > 0.0) { highp vec2 m = (vUv / vec2(0.25, 0.5) - vec2(0.4722, 0.4826)) * 34.0, b = m / vec2(12.37, 13.69); b *= b; float D = (1.0 - sqrt(sqrt(dot(b, b)))) * 13.0, t = 1.0 - clamp(D / 11.0, 0.0, 1.0), k = 1.0 - clamp(D / 4.5, 0.0, 1.0);
  highp vec3 P = vec3(${OWN} + (uOurT > 0.5 ? -m.y : m.x), 1.4 * smoothstep(0.0, 6.0, D) - 0.5 - 2.3 * t * t - 2.5 * (1.0 - sqrt(max(1.0 - k * k, 0.0))), uOurT > 0.5 ? m.x : m.y) * uOurB; vec3 c = texture(uOurs, vec2(P.x / uOurW + 0.5, 0.5 - P.y / uOurW)).rgb; s.glow = mix(s.glow, c * c * 1.55, uOurK); s.alb *= 1.0 - uOurK; s.wet *= 1.0 - 0.7 * uOurK; }`);
      if (a === b) throw Error('the liver: the skin of the cell has moved its line'); m.fragmentShader = b.replace(/void main\(\) ?\{/, 'uniform sampler2D uOurs; uniform highp mat3 uOurB; uniform highp float uOurW; uniform float uOurK, uOurT;\n$&'); Object.assign(m.uniforms, OURS); m.needsUpdate = true;
    }
  }
  function tissue(V, Z) {
    const s = S[CUT], a = CUTS.share(V.lw), m = lies[CUT] && lies[CUT].matrix, wide = CELL_WIN.wide(Z), u1 = 2 * Math.pow(10, -6 - Z), k = u1 * wide; s.cut_in = a; s.cut_out = soft(...CUTS.GOES, V.lw); s.cut_lid = V.lw > CUTS.GOES[1] - .03; s.cut_his = V.who === 'm' ? 1 : 0; s.cut_xr = !!V.xr; s.cut_wide = wide; s.cut_own = on.cell; OURS.uOurK.value = 1 - CELL_WIN.ease(-4.45, -4.8, Z); OURS.uOurT.value = V.xr ? 0 : 1;
    on[CUT] = up[CUT] && a > 0 && V.lw > CUTS.OFF ? 1 : 0; if (!on[CUT]) return; lwNow = V.lw;
    // (as high as that cell's own skin stands; on a page turned a quarter about that cell)
    um[CUT].matrix.copy(root.matrix).invert(); um[CUT].matrixWorldNeedsUpdate = true; lies[CUT].matrix.copy(root.matrix).multiply(M.makeTranslation(0, (Math.max(D3.u.uPlane.value / u1, 2.27) - CELL_WIN.down(Z)) * u1, 0)).multiply(M2.makeScale(k, k, k));
    if (!V.xr) lies[CUT].matrix.multiply(M.makeTranslation(OWN, 0, 0)).multiply(M2.makeRotationY(-Math.PI / 2)).multiply(M.makeTranslation(-OWN, 0, 0));
    // (from the way it lies in the figure over to that)
    const e = 1 - soft(-2.25, -3.0, V.lw), g = soft(-2.3, -2.75, V.lw) * (1 - soft(-3.2, -3.75, V.lw)); if (e > 0) { m.decompose(pc, qc, sc); qv.set(V.q[0], V.q[1], V.q[2], V.q[3]).multiply(LIES); m.compose(pc.lerp(root.position, e), qc.slerp(qv, e), sc); }
    if (g > 0) m.multiply(M.makeTranslation(-AIM[0] * g, -AIM[1] * g, -AIM[2] * g)); lies[CUT].matrixWorldNeedsUpdate = true;
  }
  // where they hang: the slice by the view's own width (root's unit is ten to the Z metres), the map by the matrix of the giver's own cell
  const M = new THREE.Matrix4(), M2 = new THREE.Matrix4(), ex = new THREE.Vector3(), ey = new THREE.Vector3(), ez = new THREE.Vector3(), I = new THREE.Matrix4(); let room = null;
  // (the far tissue goes on writing its depth until the last of it has faded, and goes over the open cell: what is drawn after it would be hidden behind next to nothing)
  let field = null, clear = false;
  function farther(map) {
    if (!map && !clear) return; if (!field) { field = []; root.traverse(m => { if (m.isMesh && /^lob\.field/.test(m.name)) field.push(m.material); }); if (!field.length) { field = null; return; } }
    clear = map; for (const m of field) if (m.transparent || !map) m.depthWrite = !map;
  }
  function nets(V, Z) {
    lwNow = V.lw; const N = V.nets || {}; for (const k in NETS) { Object.assign(S[k], N); on[k] = up[k] && N[k === 'net_small' ? 'net_gene' : k] > 0 ? 1 : 0; }
    farther(on.net_map > 0); if (!on.net_cells && !on.net_map && !on.net_small) return light(N);
    I.copy(root.matrix).invert(); for (const k in NETS) if (on[k]) { um[k].matrix.copy(I); um[k].matrixWorldNeedsUpdate = true; }
    // (whatever is on show, its upper face lies at one height over the middle of the picture: uPlane; there the slice comes to rest)
    // (forty micrometres nearer than the middle, so that it lies in the middle of what one sees when it fills the picture)
    if (on.net_cells) { const s = Math.pow(10, -6 - Z), a = V.xr ? 0 : diveAz(-3.6) * D; lies.net_cells.matrix.copy(root.matrix).multiply(M.makeScale(s, s, s).setPosition(-Math.sin(a) * 40 * s, D3.u.uPlane.value, Math.cos(a) * 40 * s)); }
    if (on.net_map) { room = room || roomOf(); room.updateWorldMatrix(true, false); lies.net_map.matrix.copy(root.matrix).multiply(M.copy(root.matrixWorld).invert()).multiply(room.matrixWorld).multiply(M2.makeScale(1 / 12.5, 1 / 12.5, 1 / 12.5)); }
    // (the start of the gene: along the bare stretch of the DNA, which a page has turned back to lie across the picture; its face towards the eye, from however high that looks down)
    if (on.net_small) { const s = Math.pow(10, -9 - Z), e = DIVE.light.eye; ex.set(1, 0, 0); ez.set(e.x, e.y, e.z).addScaledVector(ex, -(e.x * ex.x + e.y * ex.y + e.z * ex.z)).normalize(); ey.crossVectors(ez, ex); lies.net_small.matrix.copy(root.matrix).multiply(M2.makeBasis(ex, ey, ez).multiply(M.makeScale(s, s, s))); }
    for (const k in NETS) if (lies[k]) lies[k].matrixWorldNeedsUpdate = true; light(N);
  }
  // the end of the way, from inside the nucleus on: ours (sets/mol_gene.js), in place of that story's thread, its helix and what stood round them. It hangs in the view itself, not in the turned root: level
  // before a headset's wearer (SIDE: half way between the text and the scale of sizes, so that the big cluster of spools at its right stands clear of the scale), on a page tipped towards you, less and less, till you look on it from as high as there
  const GENE = { mol_nuc: molNucSet, mol_fibre: molFibreSet, mol_gene: molGeneSet }, FROM_G = { mol_nuc: -4.4, mol_fibre: -5.98, mol_gene: -6.7 }, SIDE = -.05, qg = new THREE.Quaternion(), pg = new THREE.Vector3();
  for (const k in GENE) { PARTS.push(k); S[k] = {}; on[k] = 0; um[k] = new THREE.Group(); um[k].matrixAutoUpdate = false; root.add(um[k]); give[k] = { prep: ms => GENE[k].prep(ms), bits: function* () { const s = yield* GENE[k].bits(K, Object.assign(hung(k, 1e-9), { xr: () => xrNow, turn: qg, eye: v => v.set(0, 0, xrNow ? 2.8 : 3.6).applyMatrix4(M.copy(lies[k].matrix).invert()) })); um[k].add(s.group); up[k] = s; return s; } }; }
  // that story's gene lies a fifth of a micrometre under the nucleus's skin; ours lies deeper, so that one comes in by the window well before one is at it: the way leads there, and all of theirs (the cell, our cut, its
  // networks) gives way by as much, from where that is nothing to see to where the cell is gone. C0: the ball's middle in their cell, as their nucleus has it; base: where the gene stands in the view; held: what is still to go. (A page, which has turned by a quarter till there and shows of the cell's floor only what lies round that story's gene, goes over late and slowly)
  const C0 = [-2880, -2480, 0], base = new THREE.Vector3(), held = new THREE.Vector3(), c1 = new THREE.Vector3(), CELL_END = -6.6, tipped = (lw, xr) => { const x = Math.max(0, Math.min(1, (-6.4 - lw) / 1.3)); return xr ? 0 : (55 - 27 * x * x * (3 - 2 * x)) * D; };
  function lead(V) {
    base.copy(root.position); held.set(0, 0, 0); if (V.lw > -3.9 || V.lw < CELL_END) return; const n = Math.pow(10, -9 - V.lw), x = Math.max(0, Math.min(1, V.xr ? (-3.9 - V.lw) / .7 : (-4.9 - V.lw) / 1.25)), e = x * x * (3 - 2 * x); v.set(C0[0], C0[1], C0[2]); if (turned.cell) v.applyQuaternion(turned.cell); v.applyQuaternion(root.quaternion);
    c1.set(...molNucSet.BALL).applyQuaternion(qg.setFromAxisAngle(X, tipped(V.lw, !!V.xr))).sub(v).multiplyScalar(n); root.position.addScaledVector(c1, e); held.copy(c1).multiplyScalar(e - 1);
  }
  let xrNow = false;
  function gene(V) {
    lwNow = V.lw; xrNow = !!V.xr; for (const k in GENE) {
      on[k] = up[k] && V.lw < FROM_G[k] ? 1 : 0; if (!on[k]) { if (its[k]) its[k].on = false; continue; } if (V.lw < -5.9) FX.hide(false); const x = Math.max(0, Math.min(1, (-6.4 - V.lw) / 1.3)), s = Math.pow(10, -9 - V.lw);
      um[k].matrix.copy(root.matrix).invert(); um[k].matrixWorldNeedsUpdate = true; qg.setFromAxisAngle(X, tipped(V.lw, V.xr)); pg.copy(base).add(held); if (V.xr) pg.x += SIDE * x * x * (3 - 2 * x); { const g = lies[k]; g.position.copy(pg); g.quaternion.copy(qg); g.scale.set(s, s, s); g.updateMatrix(); } lies[k].matrixWorldNeedsUpdate = true;
    }
  }
  function light(N) {
    // (this story's light is its own: the place falls to 45 % by it)
    const k = NETSHOW.light(N.net_dim || 0, 1), U = D3.u; if (k < 1) { for (const c of ['uKeyC', 'uSky', 'uRim', 'uThruC', 'uFillA', 'uFillB', 'uTop']) U[c].value.multiplyScalar(k); U.uExp.value *= k; const m = U.uMed.value; m.set(m.x * k, m.y * k, m.z * k, m.w); }
  }
  const q0 = new THREE.Quaternion(), q1 = new THREE.Quaternion(), X = new THREE.Vector3(1, 0, 0), Y = new THREE.Vector3(0, 1, 0), Z1 = new THREE.Vector3(0, 0, 1), v = new THREE.Vector3(), o = {};
  function drive(V) {
    const xr = !!V.xr, u = UNIT(xr), w = Math.pow(10, V.lw), Z = V.lw + LOG(2 * u), U = D3.u, G = DIVE.light, e = G.eye;
    DIVE.z = P.dz = Z; DIVE.xr = DIVE.sur.on = xr; DIVE.ar = !!(xr && V.ar);
    // (how they lie: tipped so far from facing you; on a page they turn slowly about their up, and at the end the view swings round to the helix's side: both that story's own)
    const s = xr ? 0 : diveSwing(Z), E = 90 - V.tip + s * DIVE_SWING.tilt, az = xr ? 0 : diveAz(Z) + s * DIVE_SWING.turn; DIVE.E = E; DIVE.az = az;
    q1.set(V.q[0], V.q[1], V.q[2], V.q[3]); root.quaternion.setFromAxisAngle(Z1, -s * DIVE_SWING.lean * D).multiply(q1).multiply(q0.setFromAxisAngle(X, E * D)).multiply(q0.setFromAxisAngle(Y, az * D));
    root.position.set(F[0] - V.f[0], F[1] - V.f[1], F[2] - V.f[2]).multiplyScalar(1 / w).applyQuaternion(q1); root.scale.setScalar(u); lead(V); root.updateMatrixWorld(true);
    U.uRootW.value.copy(root.matrixWorld); U.uCI.value.copy(root.matrixWorld).invert(); v.set(0, 0, xr ? 2.8 : 3.6); if (root.parent) root.parent.localToWorld(v); v.applyMatrix4(U.uCI.value); e[0] = e.x = v.x; e[1] = e.y = v.y; e[2] = e.z = v.z;
    U.uPx.value = K.U.uPx.value * u; G.az = az; G.xr = xr; G.ar = DIVE.ar; G.linear = FX.u.uFin.value < .5;   // (a page's lens finishes the whole picture)
    G.near = GL.camera.near; G.far = GL.camera.far; D3.apply(Z, V.t, G);   // (as the camera has them, whatever the root's size: a cut writes its depth by them, and all that lies just under it was drawn into one depth, in rags)
    if (up[CUT] && V.lw < CUTS.GOES[0] && V.lw > CUTS.OFF) { const h = soft(...CUTS.GOES, V.lw) * Math.min(1, (V.lw - CUTS.OFF) / .6), m = U.uMed.value, t = U.uTop.value; m.set(m.x + (.034 - m.x) * h, m.y + (.0085 - m.y) * h, m.z + (.0065 - m.z) * h, m.w); t.set(t.x + (.030 - t.x) * h, t.y + (.0075 - t.y) * h, t.z + (.006 - t.z) * h); }   // (inside the tissue all that is far off and all that shines back is the warm dark between the cells, not that story's violet)
    // (round the opened nucleus the far of the cell goes over into our own dusk, which is behind all from there on, sets/mol_nuc.js: that story has one flat violet there)
    const dusk = DIVE.ar ? 0 : Math.max(0, Math.min(1, (-5.62 - V.lw) / .31)); if (dusk) { const h = dusk * dusk * (3 - 2 * dusk), m = U.uMed.value, t = U.uTop.value, a = FX.u.uTop.value, b = FX.u.uLow.value, p = FX.u.uPool.value; m.set(m.x + (.56 * b.x + .44 * a.x + .5 * p.x - m.x) * h, m.y + (.56 * b.y + .44 * a.y + .5 * p.y - m.y) * h, m.z + (.56 * b.z + .44 * a.z + .5 * p.z - m.z) * h, m.w); t.lerp(a, h); }
    let any = false; DIVE_CHAIN.forEach((k, i) => { const l = sets[k], x = up[k] && !(k === 'cell' && up[CUT] && V.lw > CUTS.OWN) && Z < LOG(2 * u) + FROM && diveOn(i, Z) && !(V.lw < CELL_END && k === 'cell'), c = Math.pow(10, l.L - Z); on[k] = x ? 1 : 0; l.group.scale.setScalar(c); l.f = c; if (l.mats) divePx(l, c * u); if (x) { any = true; l.group.visible = true; l.update(P, V.t); (turned[k] = turned[k] || new THREE.Quaternion()).copy(l.group.quaternion);} });
    nets(V, Z); tissue(V, Z); if (on[CUT]) any = true;
    if (DIVE.bg) { DIVE.bg.visible = any && !DIVE.ar && V.lw < CUTS.GOES[1] && dusk < 1; }   // (behind all, over the story's own backdrop (50), once the body is gone)
    gene(V);
  }
  const FROM = -1.52;   // (from there on the whole picture is liver: its own edge and the wall behind it stand outside)
  return { order: PARTS, S, on, SETS: give, models: null, root, drive, K: K1, D3, DIVE, FORMS, dispose() { if (DIVE.bg) { DIVE.bg.geometry.dispose(); DIVE.bg.material.dispose(); } if (FORMS.dispose) FORMS.dispose(); } };
})();
