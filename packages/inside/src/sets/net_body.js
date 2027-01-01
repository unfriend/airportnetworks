// The body's network: eleven organs, a ball for each, and 25 links, in one shallow layer a finger's breadth before both figures, so that nothing of them runs through it (models/net_ways.mjs). While it is on, organs and vessels
// go grey (net_show.js, SETS.organs.grey), and the links have two colours no body has: green and whole where two organs take up more together, magenta and broken into dashes where the one takes up less. One line a link, as
// thick as it is strong; at first the strongest (STRONG and over) are bright and the rest faint. An organ pointed at or chosen (the one a visitor stands before is chosen as he turns the switch) lights its own links alone: its organ glows, and so do its partners'.
// The data: netdata.js (Geist and others, Med 2025). Drawn by us, not measured: the way a link takes. Params: net_body (its share), net_node, net_link, net_sel
SETS.net_body = function (K) {
  const { THREE } = K, set = K.newSet('net_body'), L = TRIP.level(set, SETS.net_body.world), D = NETDATA.body, U = NETKIT.uni(), N = 8, fig = {}, no = D.organs.length, uOn = { value: new Float32Array(D.links.length) }, uLit = { value: new Float32Array(no) }, uGlow = { value: new Float32Array(no) };
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], len = a => Math.hypot(a[0], a[1], a[2]), mm = p => p.map(v => v / 1000);
  const order = D.links.map((l, i) => i).sort((a, b) => Math.abs(D.links[b][2]) - Math.abs(D.links[a][2])), rank = []; order.forEach((l, i) => { rank[l] = i / (order.length - 1); });
  const uLook = { value: new THREE.Vector2(0, 0) }, LK = SETS.net_body.look, bold = l => Math.abs(D.links[l][2]) >= NETMAP.STRONG;   // (uLook: what the arm's network needs, which runs in the body; this one lies before it)
  const WIDE = { thyroid: .03, lungs: .075, heart: .065, liver: .085, spleen: .045, pancreas: .035, kidneys: .045, adrenal: .02, intestine: .10, marrow: .045, muscle: .07 }, OWN = { lungs: ['lungs'], heart: ['heart'], liver: ['liver'], spleen: ['spleen'], pancreas: ['pancreas'], kidneys: ['kidneys'], intestine: ['gut', 'colon'] }, R = .0078;
  for (const w of ['w', 'm']) {
    const F = D[w], g = fig[w] = new THREE.Group(), at = D.organs.map(o => mm(F.at[o])), th = NETKIT.silk(set, D.links.length * N, U, { ...LK.silk, uniforms: { uOn, uLook } });
    let i = 0; for (const k of order.slice().reverse()) {      // (the strongest last: it lies over the rest)
      const r = D.links[k][2], P = F.links[k].map(mm); P[0] = at[D.links[k][0]]; P[P.length - 1] = at[D.links[k][1]]; const Q = NETKIT.through(P, N), long = Q.reduce((s, p, j) => (j ? s + len(sub(p, Q[j - 1])) : 0), 0), h = .0010 + .0052 * Math.abs(r);
      i = NETKIT.lay(th, i, { pts: Q, w: [h, h, h], col: FX.lin(r > 0 ? NETMAP.WITH : NETMAP.AGAINST), light: .85, when: .60 * rank[k], seed: r < 0 ? .5 + Math.min(31, Math.max(2, Math.round(long / .019))) / 64 : .2, mid: [k, 0, 0, 0] });
    }
    // what is no organ of its own in the figure (marrow, muscle, and the small glands glass does not hold) glows from inside, softly all the time, or its ball would point at nothing, and brightly when it is meant (the marrow as the five bodies of the loins' spine, one over the other: a lit bone, not a spot); every other gets its colour back (SETS.organs.keep)
    const spots = D.organs.flatMap((o, k) => (OWN[o] ? [] : F.light[o].flatMap(p => (o === 'marrow' ? [-2, -1, 0, 1, 2].map(i => ({ k, p: mm([p[0], p[1] + 34 * i, p[2]]), r: .024, l: 135 })) : [{ k, p: mm(p), r: WIDE[o], l: 52 }])))), gl = FX.glow(set, spots.length, { fall: 2.2, light: 1, order: 28, uniforms: { uGlow, uNet: U.uNet }, head: 'uniform float uGlow[' + no + ']; uniform vec4 uNet;', move: 'light *= uGlow[int(iPos.w)] * smoothstep(0.0, 1.0, uNet.x); r = fract(iPos.w) * 0.2;' });
    spots.forEach((q, j) => { gl.at.iPos.set([...q.p, q.k + q.r / .2], 4 * j); gl.at.iCol.set([255, 170, 110, q.l], 4 * j); }); gl.material.depthTest = false;
    const pe = NETKIT.pearls(set, no, U, { ...LK.pearls, uniforms: { uLit, uLook } }); D.organs.forEach((o, k) => NETKIT.pearl(pe, k, at[k], R, FX.lin('#fff0d8'), .7, .02 + .2 * k / no, k, 0));
    g.add(gl, th, pe); L.g.add(g); set[w] = { th, gl, pe, at };
    // (close to one figure the other is out of sight: its drawings are left out)
    { const c = [0, 1, 2].map(k => (Math.min(...at.map(p => p[k])) + Math.max(...at.map(p => p[k]))) / 2), rr = Math.max(...at.map(p => len(sub(p, c)))) + .12, S1 = new THREE.Sphere(new THREE.Vector3(...c), rr); g.traverse(e => { if (e.isMesh) { e.geometry.boundingSphere = S1; e.frustumCulled = true; } }); }
  }
  const id = o => D.organs.indexOf(o), touch = (o, l) => D.links[l][0] === o || D.links[l][1] === o, MATE = new Uint8Array(no * no); for (const [a, b] of D.links) MATE[a * no + b] = MATE[b * no + a] = 1; let own = null;   // (own: the numbers of an organ's skins in sets/organs.js)
  // the names, in two columns beside the trunk (sets/net_say.js): every organ's while none is chosen, else its own and those it is linked to, each with what the link says. On one figure only: the one whose body it is, or the one
  // pointed at last. In a headset's hall, where the two stand far off, there are none until an organ is chosen, and on a page none where the two are small (tall)
  const seenAt = (r, p, o) => { const a = r.turn * Math.PI / 180, s = Math.sin(a), c = Math.cos(a); o[0] = r.x + p[0] * c + p[2] * s; o[1] = r.y + p[1]; o[2] = r.z - p[0] * s + p[2] * c; return NAMES.seen(o, o); }, LINKOF = (a, b) => D.links.find(l => (l[0] === a && l[1] === b) || (l[0] === b && l[1] === a)), ALL = D.organs.map((_, k) => k), WITH = FX.lin(NETMAP.WITH), AGAINST = FX.lin(NETMAP.AGAINST), BALL = FX.lin('#fff0d8');
  const _f = [0, 0, 0]; let solo = 0, side = '', NOW = ALL, one1 = -1, hov1 = false, who1 = 'w', tallAt = 0, tallIs = 1; const plates = { key: '', n: 0, all: 0, a: 0, dt: 0, mode: 'cols', name: i => D.names[NOW[i]], what: i => { if (one1 < 0 || plates.side || plates.flank) return ''; if (NOW[i] === one1) return hov1 ? 'joined to ' + (NOW.length - 1) : 'more sugar here'; const l = LINKOF(one1, NOW[i]); return l && l[2] < 0 ? 'less there' : 'more there too'; }, col: i => { const l = one1 >= 0 && NOW[i] !== one1 && LINKOF(one1, NOW[i]); return !l ? BALL : l[2] < 0 ? AGAINST : WITH; },
    at(i, to) { const k = i < NOW.length ? NOW[i] : i - NOW.length, w = who1; seenAt(ROOT[w], set[w].at[k], to); to[3] = R * U.uNetB.value.y / Math.pow(10, TRIP.own.lw); } };
  // (how much of the window's height a figure takes, a page's: with little more than half of it the two are too small for names, which would cover them: none then, but of an organ that was pressed, its three strongest links. Looked at four times a second)
  const _h = [0, 0, 0]; function tall(w) { const n = performance.now(); if (n - tallAt < 250) return tallIs; tallAt = n; const r = ROOT[w], E = GL.camera.projectionMatrix.elements[5] / NETKIT.seat(); _h[0] = r.x; _h[1] = r.y + 1.7; _h[2] = r.z; NAMES.seen(_h, _h); const y = _h[1]; _h[0] = r.x; _h[1] = r.y; _h[2] = r.z; NAMES.seen(_h, _h); return (tallIs = (y - _h[1]) * E / 2); }
  // (so many metres beside a figure's middle, at a height: view units, as the seat sees it)
  const _g = [0, 0, 0], edgeOf = (w, x, y = 1.1, j = 0) => { const r = ROOT[w], f = NETKIT.seat(); _g[0] = r.x; _g[1] = r.y + y; _g[2] = r.z; NAMES.seen(_g, _g); return _g[j] * f / (f - _g[2]) + x / Math.pow(10, TRIP.own.lw) * f / (f - _g[2]); };
  // (in the hall the names stand at the figure pointed at or chosen: BODY.near, engine/e4_explore.js)
  function tell(i, W, a, dt) {
    const V = TRIP.view, hall = !V.organ || V.lw > -.3, w = V.organ && !hall ? V.who || 'w' : BODY.near || (V.xr && side) || X.who || 'w', few = !V.xr && hall && tall(w) < .56; if (ROOT[w].on <= .01 || a <= 0 || (i < 0 && (V.xr ? W > 1 : few))) return; const hov = i >= 0 && X.sel !== 'body:' + D.organs[i], key = 'body|' + w + i + hov + few + (V.xr && !hall && BODY.card !== 'body' ? 'n' : '');
    if (key !== plates.key) { plates.key = key; plates.big = i < 0 ? (hall ? .84 : !V.xr && innerHeight < 700 ? 1.1 : 1.28) : 1.1; one1 = i; hov1 = hov; who1 = w; NOW = i < 0 ? ALL : [i, ...ALL.filter(k => MATE[i * no + k])]; if (few) NOW = [i, ...NOW.slice(1).sort((p, q) => Math.abs(LINKOF(i, q)[2]) - Math.abs(LINKOF(i, p)[2])).slice(0, 3)]; plates.n = NOW.length; plates.all = NOW.length + no; } plates.a = a; plates.dt = dt; plates.lone = hall || !!V.organ && BODY.card !== 'body'; plates.mode = V.xr && plates.lone && !hall && one1 >= 0 ? 'near' : 'cols';   // (the two stand where they stand, and before an organ the view stays on that: moved over to have all of the net in it, the one stood behind the panel and the organ in a corner)
    // (before the two the names stand in one column beside the one they are of, and never over the other. On a page in the gap between them, each at its ball's height as far as there is room; in a headset the gap is narrower than a name, but not between their heads: two short columns beside the head, the outer one over the panel or the scale, the inner one over the other's shoulder or its own. Names alone: what a colour means says the card)
    plates.side = hall && !V.xr ? (w === 'w' ? 1 : -1) : 0; plates.edge = plates.side ? edgeOf(w, w === 'w' ? .29 : -.33) : undefined; plates.flank = hall && V.xr ? (w === 'w' ? [edgeOf(w, -.19), edgeOf(w, .15), edgeOf('m', 0, 1.53, 1)] : [edgeOf(w, -.15), edgeOf(w, .19), 0]) : null; plates.tight = one1 < 0 || hall ? .60 : 0;
    NETSAY.show(plates);
  }
  return Object.assign(set, {
    params: { net_body: 0, net_node: 0, net_link: 0, net_sel: '' }, U, uOn,
    // the organ a ray meets, on either figure: its ball, or the organ itself, whose middle it passes nearest to, for its size
    hit(ray) {
      let best = null, least = 1.15; for (const w of ['w', 'm']) { const g = fig[w]; if (!g.visible) continue; g.updateWorldMatrix(true, false); const sc = g.matrixWorld.getMaxScaleOnAxis(); D.organs.forEach((o, k) => { [set[w].at[k], ...D[w].light[o].map(mm)].forEach((p, i) => { const v = new THREE.Vector3(...p).applyMatrix4(g.matrixWorld), d = Math.sqrt(ray.distanceSqToPoint(v)) / (sc * (i ? WIDE[o] : .024)) + (i ? .25 : 0); if (d < least) { least = d; best = { sel: 'body:' + o, at: new THREE.Vector3(...set[w].at[k]).applyMatrix4(g.matrixWorld) }; side = w; if (TRIP.view.lw > -.3) BODY.near = w; } }); }); }
      const q = NETSAY.hit(ray); if (q >= 0 && NOW[q] !== undefined && plates.a > .3) best = { sel: 'body:' + D.organs[NOW[q]], at: new THREE.Vector3(...set[who1].at[NOW[q]]).applyMatrix4(fig[who1].matrixWorld) };      // (or its name)
      return best;
    },
    update(S, t, dt) {
      const a = S.net_body || 0; if (!L.put(S) || a <= 0) { L.g.visible = false; return; }
      const V = TRIP.view, sel = /^body:/.test(S.net_sel || '') ? id(S.net_sel.slice(5)) : -1, u = U.uNet.value, b = U.uNetB.value, W = Math.pow(10, V.lw + .30), soft = Math.min(1, (dt || .016) * 9), one = sel;
      // (solo: one stands before an organ: its own links and no others, and no ball but its own and its partners')
      solo += ((typeof ownLinks === 'function' && sel >= 0 && ownLinks() === S.net_sel ? 1 : 0) - solo) * soft;
      // (as figurines: no names but of what is pointed at, and the lines stouter)
      for (let l = 0; l < D.links.length; l++) uOn.value[l] += (a * (sel >= 0 || bold(l) ? 1 : TRIP.view.xr ? .46 : .30) * (sel < 0 || touch(sel, l) ? 1 : .07 * (1 - solo)) - uOn.value[l]) * soft;
      if (!own) own = D.organs.map(o => OWN[o] && OWN[o].map(q => SETS.organs.keys().indexOf(q)).filter(q => q >= 0));
      for (let k = 0; k < no; k++) { const mate = one >= 0 && MATE[one * no + k], lit = one < 0 || k === one || mate ? a : .12 * a * (1 - solo); uLit.value[k] += (lit - uLit.value[k]) * soft; uGlow.value[k] += ((one < 0 ? (OWN[D.organs[k]] ? 0 : .42) : k === one ? 1 : mate ? .5 : 0) * a - uGlow.value[k]) * soft; if (own[k] && SETS.organs.keep.value) for (let i = 0; i < own[k].length; i++) SETS.organs.keep.value[own[k][i]] = uGlow.value[k]; }
      u.x = S.net_node; u.y = S.net_link; b.x = Math.max(.45, Math.min(2.6, Math.pow(W / .8, .80))); b.y = Math.max(.5, Math.min(1.7, Math.pow(W / .8, .55)));
      // (in the hall of a headset the two stand twice as far off as what one looks at: the lines three times as thick there, the balls as large to the eye as before an organ)
      { let d = 9; for (const w of ['w', 'm']) if (ROOT[w].on > .01) d = Math.min(d, 1 - seenAt(ROOT[w], set[w].at[1], _f)[2] / NETKIT.seat()); const f = d > 8 ? 1 : Math.max(1, d); b.x *= Math.min(3, Math.pow(f, 1.6)); b.y *= Math.min(2, f); plates.pale = f > 1.3 ? .38 : .65; } b.z = V.xr ? 1.35 : 1; b.w = 1.15 + .35 * Math.min(1, W / 1.6);
      tell(sel, W, a * Math.min(1, 1.5 * S.net_node), Math.min(.1, dt || .016));
      for (const w of ['w', 'm']) { const g = fig[w], r = ROOT[w]; g.visible = r.on > .01; if (g.visible) figureAt(w, g); }
    },
  });
};
SETS.net_body.world = { unit: 1, at: [0, 0, 0], lw: [2.2, 1.6, -2.4, -2.6] };
// how its threads and pearls are drawn: the arm's (net_limb.js) are drawn by the same two programs, so these are the same words. uOn: how much of each link, uLit: of each node; uLook: x, y how far before the body they take their depth
// (what runs behind the glass is seen through it, a little fainter: it takes its depth from a hand's breadth nearer)
SETS.net_body.look = {
  silk: { mid: true, sub: 5, dash: 4, sheen: .30, base: .5, lit: 1.0, head: 'uniform vec2 uLook; uniform float uOn[' + NETDATA.body.links.length + '];', move: 'more = uOn[int(iMid.x * 255.0 + 0.5)]; { float fz = mix(A.z, B.z, k); more *= mix(0.40, 1.0, smoothstep(-0.10, 0.06, fz)); col *= mix(0.62, 1.12, smoothstep(-0.05, 0.13, fz)); }', last: 'D = P + V * ((0.16 * uLook.x + 0.05 * uLook.y) * sc);' },
  pearls: { key: .95, shine: .5, lit: .8, head: 'uniform vec2 uLook; uniform float uLit[' + NETDATA.body.organs.length + '];', move: 'more = min(1.0, uLit[int(iAux.z * 255.0 + 0.5)]) * (1.0 - 0.2 * uLook.y); r *= uNetB.y;', last: 'D += F * ((0.165 * uLook.x + 0.055 * uLook.y) * length(W[0].xyz) + 0.6 * r);' },
};
