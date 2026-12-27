// The body's network: eleven organs, a ball for each, and 25 links, in one shallow layer a finger's breadth before both figures, so that nothing of them runs through it (models/net_ways.mjs). While it is on, organs and vessels
// go grey (net_show.js, SETS.organs.grey), and the links have two colours no body has: green and whole where two organs take up more together, magenta and broken into dashes where the one takes up less. One line a link, as
// thick as it is strong; at first the strongest (STRONG and over) are bright and the rest faint. The organ one is close to keeps its own links alone, and one pointed at lights its own: its organ glows, and so do its partners'.
// The data: netdata.js (Geist and others, Med 2025). Drawn by us, not measured: the way a link takes. Params: net_body, net_organ (their shares), net_node, net_link, net_sel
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
    // what is no organ of its own in the figure (marrow, muscle, and the small glands glass does not hold) glows from inside when it is meant; every other gets its colour back (SETS.organs.keep)
    const spots = D.organs.flatMap((o, k) => (OWN[o] ? [] : F.light[o].map(p => ({ k, p: mm(p) })))), gl = FX.glow(set, spots.length, { fall: 2.2, light: 1, order: 28, uniforms: { uGlow, uNet: U.uNet }, head: 'uniform float uGlow[' + no + ']; uniform vec4 uNet;', move: 'light *= uGlow[int(iPos.w)] * smoothstep(0.0, 1.0, uNet.x); r = fract(iPos.w) * 0.2;' });
    spots.forEach((q, j) => { gl.at.iPos.set([...q.p, q.k + WIDE[D.organs[q.k]] / .2], 4 * j); gl.at.iCol.set([255, 170, 110, 52], 4 * j); }); gl.material.depthTest = false;
    const pe = NETKIT.pearls(set, no, U, { ...LK.pearls, uniforms: { uLit, uLook } }); D.organs.forEach((o, k) => NETKIT.pearl(pe, k, at[k], R, FX.lin('#fff0d8'), .7, .02 + .2 * k / no, k, 0));
    g.add(gl, th, pe); L.g.add(g); set[w] = { th, gl, pe, at };
    // (close to one figure the other is out of sight: its drawings are left out)
    { const c = [0, 1, 2].map(k => (Math.min(...at.map(p => p[k])) + Math.max(...at.map(p => p[k]))) / 2), rr = Math.max(...at.map(p => len(sub(p, c)))) + .12, S1 = new THREE.Sphere(new THREE.Vector3(...c), rr); g.traverse(e => { if (e.isMesh) { e.geometry.boundingSphere = S1; e.frustumCulled = true; } }); }
  }
  const id = o => D.organs.indexOf(o), touch = (o, l) => D.links[l][0] === o || D.links[l][1] === o, MATE = new Uint8Array(no * no); for (const [a, b] of D.links) MATE[a * no + b] = MATE[b * no + a] = 1; let own = null;   // (own: the numbers of an organ's skins in sets/organs.js)
  // the names, a fine line from each to its ball: every organ's while none is chosen, else its own and those it is linked to. On one figure only: the one whose body it is, or the one pointed at last. Seen from the hall they
  // stand in one column beside the body, in the gap between the two; nearer than that in two, left and right of the trunk. All on one plane, each at its ball's height as one sees it from the seat, as far as the others in its
  // column leave it room; a name goes over to the other column where one of a headset's boards lies on its place, a column comes in where one of a headset's boards or the picture's edge would cut it, and a name whose ball is not to be seen waits
  const say = NETKIT.names(set, no, U, { cols: 2, lines: no }), WHITE = FX.lin('#fff1dc'), off = new Float64Array(no), _m = new THREE.Matrix4(), _r = new THREE.Ray(), _v = new THREE.Vector3(), C = [[], []], ys = []; set.group.add(say); let key = '', now = [], side = '', was = '', zAt = 0;
  const seenAt = (r, p, o) => { const a = r.turn * Math.PI / 180, s = Math.sin(a), c = Math.cos(a); o[0] = r.x + p[0] * c + p[2] * s; o[1] = r.y + p[1]; o[2] = r.z - p[0] * s + p[2] * c; return NAMES.seen(o, o); }, _x = [0, 0, 0];
  const KEEP = new Float64Array(no), HAS = new Uint8Array(no), OVER = new Uint8Array(no), TILL = new Uint8Array(no), IN = [0, 0], EDGE = [0, 0]; let looked = 0, overs = '';      // (KEEP: how much of a name is there; OVER: it stands in the other column, since a board lies where its own would have it, TILL: looks since that would have to change; IN: how far out its column stands, as a share of the trunk's half; EDGE: where that is going)
  // (set.axis: how far right and how near the trunk's middle stands: a wide page moves its view so that the whole net has room between the card and the scale, engine/e4_explore.js, pageSeat)
  function tell(i, near, W, dt) {
    const V = TRIP.view, w = V.organ ? V.who || 'w' : side || V.who || 'w', r = ROOT[w], at = set[w].at, u = Math.pow(10, TRIP.own.lw), zs = NETKIT.seat(), wide = W > (key.endsWith('wide') ? .7 : .78), one = i >= 0 ? i : near, is = w + one + ' ' + Math.round((r.turn || 0) / 15) + (wide ? 'wide' : overs), ax = seenAt(r, [0, 1, .1], _x); set.axis = set.axis || [0, 0]; set.axis[0] = ax[0]; set.axis[1] = ax[2]; if (r.on <= .01) { say.visible = false; return; } const x0 = ax[0], z0 = ax[2];
    const anew = !key || side !== was; was = side; if (is !== key) {
      // (which names, and on which side: told anew only then. Each on its own side, and one near the middle moves over where the other has two more)
      const first = !key, went = key.split('|')[0] === is.split('|')[0]; key = is; const all = D.organs.map((o, k) => ({ k, P: at[k], c: [0, 0, 0], x: 0, y: 0, s: 1 })).filter(({ k }) => one < 0 || k === one || MATE[one * no + k]), T1 = [[], []], xOf = q => seenAt(r, q.P, _x)[0] - x0;
      if (wide && (w === 'w' || !V.xr)) T1[+(w === 'w')].push(...all); else {
        for (const q of all) T1[+(xOf(q) >= 0)].push(q);
        for (let n = 0; n < 9; n++) { const a = T1[0].length > T1[1].length + 1 ? 0 : T1[1].length > T1[0].length + 1 ? 1 : -1; if (a < 0) break; const q = T1[a].reduce((x, y) => (Math.abs(xOf(y)) < Math.abs(xOf(x)) ? y : x)); T1[a].splice(T1[a].indexOf(q), 1); T1[1 - a].push(q); }
        for (const a of [0, 1]) for (const q of T1[a].filter(q => OVER[q.k] && !q.went)) { q.went = 1; T1[a].splice(T1[a].indexOf(q), 1); T1[1 - a].push(q); }
      }
      now = []; T1.forEach((c, j) => { C[j] = c; for (const q of c) { q.s = j ? 1 : -1; now.push(q); } c.sort((a, b) => a.P[1] - b.P[1]); });
      say.say(now.map(q => [D.names[q.k], q.c, 0, q.s, one < 0 || q.k === one ? 1 : .86])); say.none(now.length); if (first) off.fill(NaN); if (!went) looked = 0;
    }
    let zn = -9; for (const q of now) { seenAt(r, q.P, q.c); zn = Math.max(zn, q.c[2]); } zn = zAt = Math.min(zs - 1.2, zn + .02); const h = say.uName.x * Math.max(.35, Math.min(1.2, (zs - zn) / 3.6)), gap = NETKIT.room(say.uName.x, zs - zn, 1.12), soft = Math.min(1, dt * 7), f0 = (zs - zn) / Math.max(.3, zs - z0), half = (wide ? (w === 'w' ? .275 : .315) : w === 'w' ? .178 : .20) / u * f0;
    for (const c of C) {
      c.forEach((q, j) => { const f = (zs - zn) / Math.max(.3, zs - q.c[2]); q.bx = q.c[0] * f; ys[j] = q.by = q.c[1] * f; }); ys.length = c.length; NETKIT.apart(ys, gap);
      c.forEach((q, j) => { const d = ys[j] - q.by; off[q.k] = off[q.k] === off[q.k] ? off[q.k] + (d - off[q.k]) * soft : d; q.y = q.by + off[q.k]; });
    }
    // (five times a second: how far out each column may stand, and which names have to wait. xAt: a name whose ball lies further out than its column stands beside its ball)
    const t = performance.now(), clearOf = 1.7 * R * U.uNetB.value.y / u, inRow = (q, e, s) => s * (x0 * f0 + s * half * e - q.bx) >= clearOf, xAt = (q, e, s) => (wide || inRow(q, e, s) ? x0 * f0 + s * half * e : q.bx + s * clearOf), long = q => (.2 + .50 * D.names[q.k].length) * h, free = (q, e, s = q.s) => { const a = xAt(q, e, s), b = a + s * long(q); return TAGS.clear(Math.min(a, b), q.y - .42 * h, Math.max(a, b), q.y + .42 * h, zn); };
    if (t - looked > 200) {
      TAGS.look(true); if (!wide) {
        // (how far out a column stands on either side so that most names would be clear in it; who finds no room there goes to the other, if there is some)
        const there = q => TAGS.clear(q.bx - .01, q.by - .01, q.bx + .01, q.by + .01, zn), ok = (q, e, s) => e > 0 && free(q, e, s), on = now.filter(there), far = s => { let to = 0, most = 0; for (let e = 1; e > .15; e -= .07) { let m = 0; for (const q of on) m += ok(q, e, s) ? (inRow(q, e, s) ? 1 : .7) : 0; if (m > most) { most = m; to = e; } } return to; }, E = [far(-1), far(1)]; let some = false;
        for (const q of now) { const k = q.k, own = q.went ? -q.s : q.s, e = E[+(own > 0)], to = +(on.includes(q) && !ok(q, e, own) && !ok(q, e - .14, own) && ok(q, E[+(own < 0)], -own)); if (to === OVER[k]) TILL[k] = 0; else if (!looked || ++TILL[k] > 3) { OVER[k] = to; TILL[k] = 0; some = true; } } if (some) overs = '|' + OVER.join('');
      }
      C.forEach((c, j) => { const seen = c.filter(q => { q.in = TAGS.clear(q.bx - .01, q.by - .01, q.bx + .01, q.by + .01, zn); return q.in; }); let best = 1, bad = 1e9; if (!wide) for (let e = 1; e > .15; e -= .07) { let n = 0; for (const q of seen) n += free(q, e) ? (inRow(q, e, q.s) ? 0 : .3) : 1; if (n < bad - .2) { bad = n; best = e; } if (!n) break; } if (Math.abs(best - EDGE[j]) > .10 || best > .99 || !looked) EDGE[j] = best; });
      for (const q of now) HAS[q.k] = +(q.in && free(q, EDGE[+(q.s > 0)])); if (!looked) { IN[0] = EDGE[0]; IN[1] = EDGE[1]; } looked = t;
    }
    for (let j = 0; j < 2; j++) IN[j] += (EDGE[j] - IN[j]) * soft; for (const q of now) { const k = q.k; KEEP[k] = anew ? HAS[k] : Math.max(0, Math.min(1, KEEP[k] + (HAS[k] ? dt / .25 : -dt / .2))); q.x = xAt(q, IN[+(q.s > 0)], q.s); }
    now.forEach((q, i) => { const j = 4 * (say.base + i), A = say.at.iPos; A[j] = q.x; A[j + 1] = q.y; A[j + 2] = zn; _x[0] = q.x; _x[1] = q.y; _x[2] = zn; const d = Math.hypot(q.x - q.bx, q.y - q.by) || 1, b = Math.min(.8, R * U.uNetB.value.y / u * 1.2 / d); q.c[0] = q.bx + (q.x - q.bx) * b; q.c[1] = q.by + (q.y - q.by) * b; q.c[2] = zn; say.line(i, q.c, _x, .0024, WHITE, (wide ? .45 : .8) * KEEP[q.k]); say.at.iAux[j + 1] = Math.round(255 * KEEP[q.k] * (one < 0 || q.k === one ? 1 : .86)); }); say.visible = true; say.sent('iPos', 'iTo', 'iCol', 'iAux');
  }
  return Object.assign(set, {
    params: { net_body: 0, net_organ: 0, net_node: 0, net_link: 0, net_sel: '' }, U, uOn,
    // the organ a ray meets, on either figure: its ball, or the organ itself, whose middle it passes nearest to, for its size
    hit(ray) {
      let best = null, least = 1.15; for (const w of ['w', 'm']) { const g = fig[w]; if (!g.visible) continue; g.updateWorldMatrix(true, false); const sc = g.matrixWorld.getMaxScaleOnAxis(); D.organs.forEach((o, k) => { [set[w].at[k], ...D[w].light[o].map(mm)].forEach((p, i) => { const v = new THREE.Vector3(...p).applyMatrix4(g.matrixWorld), d = Math.sqrt(ray.distanceSqToPoint(v)) / (sc * (i ? WIDE[o] : .024)) + (i ? .25 : 0); if (d < least) { least = d; best = { sel: 'body:' + o, at: new THREE.Vector3(...set[w].at[k]).applyMatrix4(g.matrixWorld) }; side = w; } }); }); }
      // (or a name)
      if (say.visible) { _m.copy(set.group.matrixWorld).invert(); _r.copy(ray).applyMatrix4(_m); for (const q of now) { if (KEEP[q.k] < .5) continue; for (let i = 0; i < 3; i++) { const d = Math.sqrt(_r.distanceSqToPoint(_v.set(q.x + q.s * (.05 + .11 * i), q.y, zAt))) / .055; if (d < least) { least = d; best = { sel: 'body:' + D.organs[q.k], at: new THREE.Vector3(q.bx, q.by, zAt).applyMatrix4(set.group.matrixWorld) }; } } } }
      return best;
    },
    update(S, t, dt) {
      const a = S.net_body || 0, o = S.net_organ || 0; if (!L.put(S) || a + o <= 0) { L.g.visible = say.visible = false; key = ''; return; }
      const V = TRIP.view, near = id(V.organ), sel = /^body:/.test(S.net_sel || '') ? id(S.net_sel.slice(5)) : -1, u = U.uNet.value, b = U.uNetB.value, W = Math.pow(10, V.lw + .30), soft = Math.min(1, (dt || .016) * 9), one = sel >= 0 ? sel : o > .5 ? near : -1;
      // (as figurines: no names but of what is pointed at, and the lines stouter)
      for (let l = 0; l < D.links.length; l++) uOn.value[l] += ((a * (sel >= 0 || bold(l) ? 1 : .24) + o * +touch(near, l)) * (sel < 0 || touch(sel, l) ? 1 : .07) - uOn.value[l]) * soft;
      if (!own) own = D.organs.map(o => OWN[o] && OWN[o].map(q => SETS.organs.keys().indexOf(q)).filter(q => q >= 0));
      for (let k = 0; k < no; k++) { const mate = one >= 0 && MATE[one * no + k], lit = one < 0 ? a + o : k === one || mate ? a + o : .12 * a; uLit.value[k] += (lit - uLit.value[k]) * soft; uGlow.value[k] += ((one < 0 ? 0 : k === one ? 1 : mate ? .5 : 0) * (a + o) - uGlow.value[k]) * soft; if (own[k] && SETS.organs.keep.value) for (let i = 0; i < own[k].length; i++) SETS.organs.keep.value[own[k][i]] = uGlow.value[k]; }
      u.x = S.net_node; u.y = S.net_link; b.x = Math.max(.45, Math.min(2.6, Math.pow(W / .8, .80))); b.y = Math.max(.5, Math.min(1.7, Math.pow(W / .8, .55))); b.z = V.xr ? 1.35 : 1; b.w = 1.15 + .35 * Math.min(1, W / 1.6);
      say.uName.x = NETKIT.degrees(V.xr ? 1.25 : (GL.wide ? .62 : .80) * SEAT.z); say.uName.z = Math.min(1, a + o) * (sel >= 0 ? 1 : Math.max(0, Math.min(1, (1.6 - W) / .3))); tell(sel, o > .5 ? near : -1, W, dt || .016);  if (say.uName.z < .01) say.visible = false;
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
