// Inside the nucleus: a gate in its double skin and the virus's eight threads going through it; the room behind, heaps of chromatin round an open middle, where they
// are copied; the map of our proteins that gathers out of the glints among them; and the best connected of these, caught. Units: 1 um, the nucleus's middle at 0.
// core_gate 0 to 1 the threads go in, one after the other (its ten seconds: SECS), core_copy 0 to 1 they are copied, core_net 0 to 1 our 13,460 proteins and their links,
// core_grab 0 to 1 the virus's proteins take hold of theirs. How it was made, sources, what is a picture and what is measured: notes/core.md
SETS.core = function (K) {
  const { THREE } = K, set = K.newSet('core'), f = FX.of(set), L = TRIP.level(set, SETS.core.world), G = L.g, M = MODELS.meta('core'), arr = n => MODELS.arr('core', n), geo = (n, l) => MODELS.geo('core', n, l), lin = FX.lin;
  const v1 = x => ({ value: x }), sm = x => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x)), hash = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  const CARRY = lin(INF_DATA.colours.carry), GATE = M.gate.at, NG = M.gate.n, SECS = 9.55, even = x => .5 - Math.sin(Math.asin(1 - 2 * Math.min(1, Math.max(0, x))) / 3), U = { go: v1(0), copy: v1(0), net: v1(0), grab: v1(0), from: v1(0), far: v1(0), yaw: v1(new THREE.Vector2(1, 0)), boost: v1(1) };
  const add = (g, mat, order) => { const e = new THREE.Mesh(g, mat); e.frustumCulled = false; if (order) e.renderOrder = order; G.add(e); return e; };
  // (lines only the corner's program may have: attributes of a set's own)
  const corner = (e, s) => { e.traverse(o => { if (o.material) o.material.vertexShader = o.material.vertexShader.replace('/*own*/', s); }); return e; };
  const per = (g, name, a, w, norm) => g.setAttribute(name, new THREE.InstancedBufferAttribute(a, w, !!norm));

  // -- the skin: the outer sheet from outside, the inner one from inside; a hole opens in both where the eye goes through
  const NEAR = 1.05, skin = add(geo('skin'), FX.solid(set, { geo: geo('skin'), col: '#b7a6e8', rough: .44, coat: .3, wrap: .25, near: NEAR, grain: { tile: 0, scale: 17, bump: .22, col: .16, rough: .12 }, body: 'm.col *= 0.88 + 0.24 * sin(vP.x * 2.1 + 1.7 * sin(vP.z * 1.7 + vP.y * 2.3)) * sin(vP.z * 2.9 + 1.1);' }));
  const wall = add(geo('wall'), FX.solid(set, { geo: geo('wall'), col: '#4a4488', rough: .8, wrap: .3, near: NEAR }));
  // -- the gates: the one we go through whole, its neighbours in fewer triangles, the rest as rings
  const E8 = FX.inst(geo('eighth'), 8), EM = add(E8, FX.solid(set, { geo: E8, rough: .55, wrap: .25, coat: .12, near: NEAR, side: THREE.DoubleSide, body: 'if (!gl_FrontFacing) { m.col *= 0.6; m.sun *= 0.5; m.rough = 1.0; m.coat = 0.0; m.open *= 0.6; }', grain: { tile: 0, scale: .16, bump: .25, col: .08 } })), gp = arr('gateP'), gq = arr('gateQ'), rp = arr('riboP'), rq = arr('riboQ'), gn = gp.length / 3, rn = rp.length / 3, Q0 = new THREE.Quaternion(gq[0] / 32767, gq[1] / 32767, gq[2] / 32767, gq[3] / 32767), Q1 = new THREE.Quaternion();
  for (let i = 0; i < 8; i++) { Q1.set(0, Math.sin(i * Math.PI / 8), 0, Math.cos(i * Math.PI / 8)).premultiply(Q0); E8.attributes.iPos.array.set([...GATE, .001], 4 * i); E8.attributes.iQuat.array.set([Q1.x, Q1.y, Q1.z, Q1.w], 4 * i); }
  const crowd = (g, p, q, n, own) => { const c = FX.inst(g, n), P = c.attributes.iPos.array, Q = c.attributes.iQuat.array, T = c.attributes.iTint.array; for (let i = 0; i < n; i++) { for (let k = 0; k < 3; k++) { P[4 * i + k] = p[3 * i + k] / M.skin; T[4 * i + k] = 236 + 19 * hash(i * 3 + k); } P[4 * i + 3] = .001; for (let k = 0; k < 4; k++) Q[4 * i + k] = q[4 * i + k] / 32767; } return add(c, FX.solid(set, { geo: c, near: NEAR, uniforms: { uFrom: own }, head: 'uniform float uFrom;', move: 'if (float(gl_InstanceID) < uFrom) on = 0.0;', rough: .6, wrap: .25 })); };
  const T1 = FX.inst(geo('trim'), 1); T1.attributes.iPos.array.set([...GATE, .001]); T1.attributes.iQuat.array.set([Q0.x, Q0.y, Q0.z, Q0.w]); const TM = add(T1, FX.solid(set, { geo: T1, rough: .6, wrap: .3, near: NEAR }));
  // --
  const uG = [v1(1), v1(3), v1(13)], gates = [0, 1, 2].map(l => crowd(geo('gate', l), gp, gq, [3, 13, gn][l], uG[l])), uR = [v1(0), v1(24), v1(0)], ribos = [0, 1, 2].map(l => crowd(geo('ribo', l), rp, rq, [24, 170, rn][l], uR[l]));
  // -- the soft mesh in the gate's channel: fine loose strands from its inner ring, too many to count
  const NX = new THREE.Vector3(1, 0, 0).applyQuaternion(Q0), NZ = new THREE.Vector3(0, 0, 1).applyQuaternion(Q0), strands = [];
  for (let i = 0; i < 170; i++) {
    const a = i * 2.399963, h0 = (hash(i) - .5) * 26, r0 = 29 + 3 * hash(i + 200), pts = []; let x = Math.cos(a) * r0, z = Math.sin(a) * r0, y = h0, dx = -Math.cos(a), dz = -Math.sin(a), dy = (hash(i + 400) - .5) * .9;
    for (let k = 0; k < 7; k++) { pts.push([0, 1, 2].map(c => GATE[c] + .001 * ((c === 0 ? NX.x : c === 1 ? NX.y : NX.z) * x + NG[c] * y + (c === 0 ? NZ.x : c === 1 ? NZ.y : NZ.z) * z))); const b = 5.2 + 1.5 * hash(i * 9 + k); x += dx * b; y += dy * b; z += dz * b; dx += (hash(i * 7 + k) - .5) * 2.4; dy += (hash(i * 5 + k + 90) - .5) * 2; dz += (hash(i * 3 + k + 50) - .5) * 2.4; const l = Math.hypot(dx, dy, dz); dx /= l; dy /= l; dz /= l; const r = Math.hypot(x, z); if (r > 27) { x *= 27 / r; z *= 27 / r; } y = Math.max(-20, Math.min(20, y)); }
    strands.push({ pts, w: [.0007, .0005], col: i % 3 ? '#a594dd' : '#dcc3c9', light: .10 + .12 * hash(i + 77), seed: hash(i + 31) });
  }
  const gauze = FX.threads(set, strands, { minPx: .7, maxPx: 4, depth: false, uniforms: { uFar: U.far }, head: 'uniform float uFar;', move: '{ float w = iAux.z * 6.28; vec3 s = vec3(sin(uT * 1.1 + w + s2.x * 5.0), cos(uT * 0.9 + w * 2.0 + s2.x * 4.0), sin(uT * 1.3 + w * 3.0)) * 0.0022; vec3 e = vec3(sin(uT * 1.1 + w + s2.y * 5.0), cos(uT * 0.9 + w * 2.0 + s2.y * 4.0), sin(uT * 1.3 + w * 3.0)) * 0.0022; A += s * s2.x; B += e * s2.y; light *= uFar; }', last: 'light = 1.0; vC *= smoothstep(1.05, 1.7, length(fxSeat() - P));' }); gauze.material.vertexShader = gauze.material.vertexShader.replace('light = 1.0; ', ''); G.add(gauze);

  // -- the eight threads: one mesh, each moved by a place and a turn of its own
  const TP = Array.from({ length: 8 }, () => new THREE.Vector4(0, 0, 0, 1)), TQ = Array.from({ length: 8 }, () => new THREE.Quaternion()), threadOf = l => add(geo('threads', l), FX.solid(set, { geo: geo('threads', l), rough: .5, wrap: .4, coat: .2, near: NEAR, grain: { tile: 0, scale: .13, bump: .45, col: .2, rough: .15 }, uniforms: { uTP: v1(TP), uTQ: v1(TQ), uCar: v1(new THREE.Vector3(...CARRY)) }, head: 'uniform vec4 uTP[8], uTQ[8]; uniform vec3 uCar;',
    move: 'int ti = int(floor(p.x / 40.0 + 0.5)); p.x -= 40.0 * float(ti); p = uTP[ti].xyz + fxTurn(uTQ[ti], p * (0.001 * uTP[ti].w)); n = fxTurn(uTQ[ti], n); vCol.rgb = mix(vCol.rgb, uCar * (0.10 + 1.25 * dot(vCol.rgb, vec3(0.6))), 0.80);', body: '{ float e = 1.0 - max(dot(m.n, V), 0.0); m.col *= 0.55 + 0.45 * m.open; m.emi = uCar * m.open * (0.035 + 0.30 * e * e * e); }' })), threads = [threadOf(0), threadOf(1)];
  const halo = FX.glow(set, 8, { light: .12, fall: 6, uniforms: { uTP: v1(TP) }, head: 'uniform vec4 uTP[8];', move: 'P = uTP[gl_InstanceID].xyz; r *= uTP[gl_InstanceID].w;' }), cq = CARRY.map(c => Math.round(255 * Math.sqrt(c))); for (let i = 0; i < 8; i++) { halo.at.iPos.set([0, 0, 0, .066], 4 * i); halo.at.iCol.set([...cq, 150], 4 * i); } halo.sent(); G.add(halo);
  // -- their ways: from where they are handed over, along the gate's axis, down into the room and to rest on a heap
  const cp = arr('copyP'), ca = arr('copyA'), cg = arr('copyG'), cf = arr('copyF'), cn = cf.length, WAYS = [], Y = new THREE.Vector3(0, 1, 0), D = new THREE.Vector3(), q0 = new THREE.Quaternion();
  for (let i = 0; i < 8; i++) {
    const to = [0, 1, 2].map(c => cp[3 * i + c] / M.place), al = new THREE.Vector3(ca[4 * i], ca[4 * i + 1], ca[4 * i + 2]).normalize(), h0 = .30 + .085 * i, side = [.03 * Math.cos(2.4 * i), 0, .03 * Math.sin(2.4 * i)], lean = new THREE.Vector3(NG[0] + .3 * (hash(i + 11) - .5), NG[1], NG[2] + .3 * (hash(i + 19) - .5)).normalize();
    if (al.dot(D.set(to[0], to[1] - 1, to[2])) > 0) al.negate();
    const a = GATE, b = GATE.map((v, c) => v - NG[c] * 1.15), m = [to[0] * .55, to[1] + .55, to[2] + .35]; let len = 0, px = a.slice(); for (let k = 1; k <= 24; k++) { const u = k / 24, p = [0, 1, 2].map(c => (1 - u) ** 3 * a[c] + 3 * (1 - u) ** 2 * u * b[c] + 3 * (1 - u) * u * u * m[c] + u ** 3 * to[c]); len += Math.hypot(p[0] - px[0], p[1] - px[1], p[2] - px[2]); px = p; }
    WAYS.push({ h0, side, lean: new THREE.Quaternion().setFromUnitVectors(Y, lean), t: 2.25 + .47 * i, end: 8.1 + .2 * i, a, b, m, to, len, q: new THREE.Quaternion().setFromUnitVectors(Y, al), go: [0, 1, 2].map(c => cg[4 * i + c] / 127 * 1.2) });
  }

  // -- the heaps of chromatin: each a picture of one, worn on a net that keeps to its outline and turned to your seat; its light worked out where it lies
  const net = arr('heapNet'), nt = new Float32Array(55 * 12 * 4); for (let i = 0; i < 660; i++) { nt[4 * i] = net[3 * i] / M.card; nt[4 * i + 1] = net[3 * i + 1] / M.card; nt[4 * i + 2] = net[3 * i + 2] / M.card; }
  const netT = new THREE.DataTexture(nt, 55, 12, THREE.RGBAFormat, THREE.FloatType); netT.needsUpdate = true; const heapT = MODELS.tex('core', 'heaps'), hp = arr('heapP'), hc = arr('heapC'), hl = arr('heapL'), hg = arr('heapG'), hn = hp.length / 4;
  const fan = few => { const I = [], P = []; for (let i = 0; i < 55; i++) P.push(i, 0, 0); const s = few ? 2 : 1, r = few ? [0, 2] : [0, 1, 2]; for (let j = 0; j < 18; j += s) { const a = j, b = (j + s) % 18; I.push(0, 1 + 18 * r[0] + a, 1 + 18 * r[0] + b); for (let k = 1; k < r.length; k++) { const p = 1 + 18 * r[k - 1], q = 1 + 18 * r[k]; I.push(p + a, q + a, q + b, p + a, q + b, p + b); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(P.map((e, i) => (i % 3 === 2 ? 1 : 0)), 3)); g.setIndex(I); return g; };
  const heaps = (i0, n, few) => {
    const g = FX.inst(fan(few), n), P = g.attributes.iPos.array, T = g.attributes.iTint.array; for (let i = 0; i < n; i++) { for (let c = 0; c < 4; c++) P[4 * i + c] = hp[4 * (i0 + i) + c] / M.place; T.set(hc.subarray(4 * (i0 + i), 4 * (i0 + i) + 3), 4 * i); T[4 * i + 3] = hc[4 * (i0 + i) + 3] * 20; }
    per(g, 'iL0', hl.filter((v, k) => k >= 8 * i0 && k < 8 * (i0 + n) && k % 8 < 4), 4, true); per(g, 'iL1', hl.filter((v, k) => k >= 8 * i0 && k < 8 * (i0 + n) && k % 8 > 3), 4, true); per(g, 'iGo', hg.slice(4 * i0, 4 * (i0 + n)), 4, true);
    const e = add(g, FX.solid(set, { geo: g, rough: .72, wrap: .42, thin: .10, near: NEAR, uniforms: { uHeaps: v1(heapT), uNetT: v1(netT), uGo: U.go }, head: '/*own*/ varying vec3 vX, vY, vF; varying vec4 vO, vS; varying vec2 vC2; uniform highp sampler2D uHeaps, uNetT; uniform float uGo;',
      move: 'p = vec3(0.0); n = vec3(0.0, 0.0, 1.0); at.xyz += iGo.xyz * (1.2 * uGo);' + (few ? ` if (gl_InstanceID >= ${n >> 1}) { at.w *= 1.0 - smoothstep(0.25, 0.85, uGo); if (uGo > 0.85) on = 0.0; }` : ''),
      last: `{ float make = floor(iTint.a * 255.0 / 20.0 + 0.5), a = iGo.w * 3.14159, s = length(W[0].xyz); vec3 c = texelFetch(uNetT, ivec2(int(position.x), int(make)), 0).xyz * vec3(${few ? '1.05, 1.05' : '1.0, 1.0'}, 1.0);
    vF = normalize(fxSeat() - vP); vec3 X0 = normalize(cross(vec3(0.0, 1.0, 0.0), vF)), Y0 = cross(vF, X0); vX = X0 * cos(a) + Y0 * sin(a); vY = Y0 * cos(a) - X0 * sin(a);
    vP += (vX * c.x + vY * c.y + vF * (c.z * 0.8)) * (at.w * s); vV = eye - vP; d = length(vV); vBk = fxBack(normalize(mat3(uS) * -vV)); vOn = uA * mix(1.0, fxFog(d), uFogK.z); vSeat = fxSeat() - vP;
    vO = vec4(A * (iL0.yzw * (1.4 / s)), iL0.x * 1.4); vS = vec4(A * (iL1.yzw * (1.4 / s)), iL1.x * 1.4); vC2 = (vec2(mod(make, 4.0), floor(make / 4.0)) + clamp(vec2(0.5 + 0.5 * c.x, 0.5 - 0.5 * c.y), 0.004, 0.996)) / vec2(4.0, 3.0); }`,
      body: '{ vec4 t = texture2D(uHeaps, vC2); vec2 e = t.rg * 2.0 - 1.0; m.n = normalize(vX * e.x + vY * e.y + vF * sqrt(max(1.0 - dot(e, e), 0.02))); m.open = clamp(vO.w + dot(vO.xyz, m.n), 0.03, 1.0) * t.b; m.sun = clamp(vS.w + dot(vS.xyz, m.n), 0.0, 1.0) * mix(1.0, t.b, 0.55); m.col *= 0.72 + 0.4 * t.b; fxCov *= fxEdge(t.a - 0.42); }' }));
    return corner(e, 'attribute vec4 iL0, iL1, iGo;');
  };
  const big = heaps(0, M.big, false), small = heaps(M.big, hn - 1 - M.big, true), core = heaps(hn - 1, 1, false);

  // -- the copies: short twisted rods in the colour of what the virus carries, each out of the place of the one it was made beside
  const rodG = (() => { const P = [], N = [], I = [], S = 5, R = 5; for (let j = 0; j < R; j++) for (let i = 0; i < S; i++) { const h = (j / (R - 1) - .5) * .083, a = i / S * 6.2832 + j * 1.1, r = .0088 * (j === 0 || j === R - 1 ? .62 : 1) * (1 + .22 * Math.cos(2 * a - j * 2.6)); P.push(r * Math.cos(a), h, r * Math.sin(a)); N.push(Math.cos(a), j === 0 ? -.8 : j === R - 1 ? .8 : 0, Math.sin(a)); if (j) { const b = (i + 1) % S, p = (j - 1) * S, q = j * S; I.push(p + i, q + i, q + b, p + i, q + b, p + b); } } const t = P.length / 3; P.push(0, -.0455, 0, 0, .0455, 0); N.push(0, -1, 0, 0, 1, 0); for (let i = 0; i < S; i++) { const b = (i + 1) % S; I.push(t, i, b, t + 1, (R - 1) * S + b, (R - 1) * S + i); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setIndex(I); return g; })();
  const CG = FX.inst(rodG, cn - 8), CF = new Float32Array(4 * (cn - 8)), HF = new Float32Array(4 * cn), aim = new THREE.Vector3(), CGO = new Int8Array(4 * (cn - 8)), born = j => (j < 8 ? 0 : Math.log2((j + 1) / 8) / 6.02);
  for (let j = 8; j < cn; j++) { const i = j - 8, k = cf[j]; aim.set(ca[4 * j], ca[4 * j + 1], ca[4 * j + 2]).normalize(); q0.setFromUnitVectors(Y, aim); CG.attributes.iPos.array.set([cp[3 * j] / M.place, cp[3 * j + 1] / M.place, cp[3 * j + 2] / M.place, 1], 4 * i); CG.attributes.iQuat.array.set([q0.x, q0.y, q0.z, q0.w], 4 * i); CG.attributes.iTint.array.set([210 + 45 * hash(j), 190 + 60 * hash(j + 7), 200 + 50 * hash(j + 3), 255], 4 * i); CF.set([cp[3 * k] / M.place, cp[3 * k + 1] / M.place, cp[3 * k + 2] / M.place, born(j)], 4 * i); for (let c = 0; c < 4; c++) CGO[4 * i + c] = cg[4 * j + c]; }
  per(CG, 'iFrom', CF, 4); per(CG, 'iGo', CGO, 4, true); const uCar = v1(new THREE.Vector3(...CARRY)), GROW = 'float e = clamp((uCopy - iFrom.w) / 0.13, 0.0, 1.0), k = e * e * (3.0 - 2.0 * e), gone = smoothstep(0.10 + 0.5 * iFrom.w, 0.45 + 0.5 * iFrom.w, uNet);';
  const copies = corner(add(CG, FX.solid(set, { geo: CG, col: INF_DATA.colours.carry, rough: .45, wrap: .5, uniforms: { uCopy: U.copy, uNet: U.net, uGo: U.go, uCar }, head: '/*own*/ uniform float uCopy, uNet, uGo; uniform vec3 uCar;', move: GROW + ' at.xyz = mix(iFrom.xyz, at.xyz, k) + iGo.xyz * (1.2 * uGo); at.w *= smoothstep(0.0, 0.5, e) * (1.0 - gone); if (at.w < 0.02) on = 0.0;', body: '{ float e = 1.0 - max(dot(m.n, V), 0.0); m.emi = uCar * (0.20 + 0.5 * e * e); }' })), 'attribute vec4 iFrom, iGo;');
  const shine = FX.glow(set, cn, { light: .26, fall: 7, uniforms: { uCopy: U.copy, uNet: U.net, uGo: U.go }, head: '/*own*/ uniform float uCopy, uNet, uGo;', move: GROW + ' P = mix(iFrom.xyz, P, k) + iGo.xyz * (1.2 * uGo); light *= smoothstep(0.0, 0.5, e) * (1.0 - gone) * (1.0 + 2.2 * e * (1.0 - e));' });
  for (let j = 0; j < cn; j++) { const k = j < 8 ? j : cf[j]; for (let c = 0; c < 3; c++) { shine.at.iPos[4 * j + c] = cp[3 * j + c] / M.place; HF[4 * j + c] = cp[3 * k + c] / M.place; } shine.at.iPos[4 * j + 3] = j < 8 ? 0 : .062; HF[4 * j + 3] = born(j); shine.at.iCol.set([...cq, 120], 4 * j); } per(shine.geometry, 'iFrom', HF, 4); per(shine.geometry, 'iGo', new Int8Array(cg), 4, true); shine.sent(); corner(shine, 'attribute vec4 iFrom, iGo;'); G.add(shine);

  // -- the map of our proteins: 13,460 lights, first strewn through the room as glints, then each at its place; the best connected largest
  const pos = arr('pos'), many = arr('many'), com = arr('com'), held = arr('held'), reach = arr('reach'), N = many.length, HOLD = r => (r < 6 ? .03 + .055 * r : .34 + .40 * Math.pow(Math.log(r / 6) / Math.log(1184 / 6), .8)), rankT = new Float32Array(N).fill(9), BALL = M.balls, SC = [2.15, 1.78, 1.75], CE = [.34, -.03, .15];
  const AT = `uniform float uNet, uGrab; uniform vec2 uYaw; vec3 netAt(vec3 p) { return vec3(uYaw.x * p.x + uYaw.y * p.z, p.y, uYaw.x * p.z - uYaw.y * p.x) * vec3(${SC.map(v => v.toFixed(3))}) + vec3(${CE.map(v => v.toFixed(3))}); }`, netU = { uNet: U.net, uGrab: U.grab, uYaw: U.yaw };
  for (let i = 0; i < held.length; i++) rankT[held[i]] = HOLD(i);
  const TONE = ['#86abff', '#ccd8ff', '#a493f2', '#ffd8a0', '#80c9ea', '#bc9ff6', '#f4e6cb', '#7397f2'].map(c => lin(c).map(Math.sqrt)), beads = FX.beads(set, N, { minPx: .9, glow: 1.5, rough: .5, uniforms: netU, head: '/*own*/ varying float vHeld;' + AT,
    move: `float e = clamp((uNet - iAux.y * 0.34) / 0.40, 0.0, 1.0); e = e * e * (3.0 - 2.0 * e); vec3 Z = netAt(P), S = iStart.xyz; float a = (1.0 - e) * 1.3; vec3 q = Z - vec3(${CE.map(v => v.toFixed(3))}); q = vec3(q.x * cos(a) + q.z * sin(a), q.y, q.z * cos(a) - q.x * sin(a)); P = mix(S + 0.035 * vec3(sin(uT * 0.31 + iAux.w * 40.0), sin(uT * 0.27 + iAux.w * 70.0), sin(uT * 0.23 + iAux.w * 90.0)), q + vec3(${CE.map(v => v.toFixed(3))}), e);
    float g = smoothstep(0.0, 0.05, uGrab - iAux.z * 1.2), fl = g * exp2(-max(uGrab - iAux.z * 1.2, 0.0) * 26.0), rc = smoothstep(0.0, 0.10, uGrab - iStart.w), few = step(0.93, fract(iAux.w * 7.3)), dim = mix(0.8, 1.0, smoothstep(0.0, 0.5, uNet)); r *= max(few, smoothstep(0.02 + 0.2 * iAux.w, 0.2 + 0.2 * iAux.w, uNet));
    if (iAux.z < 0.99) { col = mix(col, vec3(${CARRY.map(v => v.toFixed(4))}) , g); r *= 1.0 + 0.35 * g + 1.6 * fl; lit = mix(lit, 0.75, g); }
    col *= dim * (1.0 + 2.0 * fl) * mix(1.0, 0.45 + 0.75 * rc, uGrab * (1.0 - g)); r *= mix(0.36, 1.0, e);` });
  const ST = new Float32Array(4 * N), ORD = Array.from({ length: N }, (e, i) => i).sort((a, b) => many[b] - many[a]), MOST = 2600;   // (the largest first: only so many are ever drawn as balls lit in every pixel)
  for (let o = 0; o < N; o++) {
    const i = ORD[o], w = .0017 * Math.pow(many[i] + .5, .42) * .95, c = TONE[(com[i] * 5 + (hash(i + .5) > .8 ? 3 : 0)) % 8], dense = many[i] > 200 && (com[i] === BALL[0] || com[i] === BALL[1]), b = Math.min(1, .16 + .22 * hash(i + 3) + .75 * Math.pow(many[i] / 260, .55)) * (dense ? .55 : 1), P = beads.at.iPos;
    for (let k = 0; k < 3; k++) { P[4 * o + k] = pos[3 * i + k] * M.q; beads.at.iCol[4 * o + k] = 255 * Math.min(1, c[k] * (.50 + .5 * b)); } P[4 * o + 3] = w * (dense ? .8 : 1); beads.at.iCol[4 * o + 3] = 90 + 165 * b;
    // (strewn: anywhere in the room before and among the heaps, more of them in its open middle)
    const y = 1 - 2 * hash(i * 1.37 + 5), a = 6.2832 * hash(i * 2.11 + 9), l = Math.pow(hash(i * 3.3 + 1), .5), s = Math.sqrt(1 - y * y); ST.set([.2 + 2.5 * l * s * Math.cos(a), 1.75 * l * y, .1 + 1.9 * l * s * Math.sin(a), reach[i] ? HOLD(reach[i] - 1) + .03 : 9], 4 * o);
    beads.at.iAux[4 * o + 1] = 255 * Math.min(1, .75 * hash(i + 21) + .25 * (1 - many[i] / 200)); beads.at.iAux[4 * o + 2] = rankT[i] > 1 ? 255 : 255 * rankT[i] / 1.2; beads.at.iAux[4 * o + 3] = 255 * hash(i + 13);
  }
  per(beads.geometry, 'iStart', ST, 4); beads.sent(); corner(beads, 'attribute vec4 iStart;'); G.add(beads);
  { const few = new THREE.InstancedBufferGeometry(), all = beads.geometry, far = beads.children[0].material; few.index = all.index; for (const k in all.attributes) few.setAttribute(k, all.attributes[k]); few.instanceCount = MOST; few.boundingSphere = all.boundingSphere; beads.geometry = few; far.vertexShader = far.vertexShader.replace('if (!far) on = 0.0;', `if (!far && gl_InstanceID < ${MOST}) on = 0.0;`); }
  // -- its links: light runs along each once both its ends are there; as a hub is caught, light in the virus's colour runs out from it along its own
  const link = arr('link'), ln = arr('linkN'), ll = arr('linkL'), lo = arr('linkO'); let np = 0, np0 = 0; for (let i = 0; i < ln.length; i++) { np += ln[i]; if (i < M.first) np0 = np; }
  const own = { iA: new Float32Array(4 * np), iB: new Float32Array(4 * np), iCol: new Uint8Array(4 * np), iAux: new Uint8Array(4 * np) }, qa = [0, 0, 0], qb = [0, 0, 0]; let at = 0;
  for (let i = 0; i < ln.length; i++) {
    const a = link[2 * i], b = link[2 * i + 1], n = ln[i], fanned = i >= M.first, t = rankT[a] > 1 ? 255 : Math.round(254 * rankT[a] / 1.2), ta = TONE[(com[a] * 5) % 8], tb = TONE[(com[b] * 5) % 8], w = fanned ? .0021 : .0016 + .0016 * ll[i] / 255;
    for (let j = 0; j <= n; j++) {
      const s = j / n, r = 1 - s, h = 3 * r * r * s, k = 3 * r * s * s; for (let c = 0; c < 3; c++) { const p = pos[3 * a + c], d = pos[3 * b + c] - p; qb[c] = M.q * (p + d * s + h * lo[6 * i + c] + k * lo[6 * i + 3 + c]); }
      if (j) { const o = 4 * at; own.iA.set(qa, o); own.iA[o + 3] = w; own.iB.set(qb, o); own.iB[o + 3] = w; for (let c = 0; c < 3; c++) own.iCol[o + c] = 255 * (ta[c] * r + tb[c] * s) * .95; own.iCol[o + 3] = fanned ? 0 : 60 + 130 * hash(i) + 40 * ll[i] / 255; own.iAux[o] = 255 * (j - 1) / n; own.iAux[o + 1] = 255 * s; own.iAux[o + 2] = t; own.iAux[o + 3] = n > 3 ? 150 + 90 * hash(i + 2) : 40 + 160 * hash(i + 2); at++; }
      for (let c = 0; c < 3; c++) qa[c] = qb[c];
    }
  }
  const links = FX.links(set, np, { minPx: .5, maxPx: 3, light: .15, depth: false, own, uniforms: Object.assign({ uBoost: U.boost }, netU), head: AT + 'uniform float uBoost;', move: `A = netAt(A); B = netAt(B); Ta = B - A; Tb = Ta; float sk = mix(s2.x, s2.y, k), on = smoothstep(0.0, 0.10, uNet - 0.52 - 0.34 * iAux.w - 0.10 * sk);
    light *= on * mix(1.0, 0.42, uGrab) * uBoost; if (iAux.z < 0.999) { float x = (uGrab - iAux.z * 1.2 * (255.0 / 254.0)) / 0.17 - sk, c = smoothstep(0.0, 0.06, x), h = c * exp2(-max(x, 0.0) * 5.0), late = smoothstep(0.30, 0.75, iAux.z); col = mix(col, vec3(${CARRY.map(v => v.toFixed(4))}), c); light = mix(light, uLine.y * mix(0.85, 0.30, late) * uBoost, c) + h * 1.1; } light = max(light, 1.2e-4 / max(uA, 0.01));` });
  G.add(links);
  // -- soft lights round the best connected, and a breath of light where many lie close
  const top = ORD.slice(0, 420), stars = FX.glow(set, 420 + 12, { light: .30, fall: 11, uniforms: netU, head: '/*own*/' + AT, move: `P = netAt(P); light *= smoothstep(0.35 + 0.3 * iHeld.y, 0.75 + 0.25 * iHeld.y, uNet); float g = smoothstep(0.0, 0.05, uGrab - iHeld.x), fl = g * exp2(-max(uGrab - iHeld.x, 0.0) * 20.0); col = mix(col, vec3(${CARRY.map(v => v.toFixed(4))}) * 1.1, g); light *= mix(1.0, 0.55, uGrab * (1.0 - g)) * (1.0 + 0.8 * g + 4.0 * fl); r *= 1.0 + 0.5 * g + 1.3 * fl;` }), HE = new Float32Array(2 * 432);
  for (let k = 0; k < 420; k++) { const i = top[k], c = TONE[(com[i] * 5) % 8]; stars.at.iPos.set([pos[3 * i] * M.q, pos[3 * i + 1] * M.q, pos[3 * i + 2] * M.q, .035 + .11 * Math.pow(many[i] / 870, .5)], 4 * k); stars.at.iCol.set([255 * c[0], 255 * c[1], 255 * c[2], (com[i] === BALL[0] || com[i] === BALL[1] ? .22 : 1) * (70 + 185 * Math.pow(many[i] / 870, .45))], 4 * k); HE.set([rankT[i], hash(i)], 2 * k); }
  for (let k = 0; k < 12; k++) { let n = 0, x = 0, y = 0, z = 0; for (let i = 0; i < N; i += 3) if (com[i] === k) { n++; x += pos[3 * i]; y += pos[3 * i + 1]; z += pos[3 * i + 2]; } const c = TONE[(k * 5) % 8]; stars.at.iPos.set([x / n * M.q, y / n * M.q, z / n * M.q, .62], 4 * (420 + k)); stars.at.iCol.set([255 * c[0], 255 * c[1], 255 * c[2], 34], 4 * (420 + k)); HE.set([9, .2], 2 * (420 + k)); }
  per(stars.geometry, 'iHeld', HE, 2); stars.sent(); corner(stars, 'attribute vec2 iHeld;'); G.add(stars);

  // -- the colours of the dark behind it, from the skin outside to the room to the night of the map: made here, one of them a frame
  const mixHex = (a, b, k) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - k) + parseInt(b.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join(''), KEYS = [{ top: '#2b2f52', low: '#141530', pool: '#4a4a86', size: 1.0, up: .1 }, { top: '#1b1844', low: '#0a0820', pool: '#3a3180', size: .8, up: .12 }, { top: '#12122c', low: '#080818', pool: '#262456', size: .95, up: .02 }], MOODS = [];
  for (let i = 0; i <= 48; i++) { const j = i < 24 ? 0 : 1, k = i < 24 ? i / 24 : (i - 24) / 24, a = KEYS[j], b = KEYS[j + 1]; MOODS.push({ top: mixHex(a.top, b.top, k), low: mixHex(a.low, b.low, k), pool: mixHex(a.pool, b.pool, k), size: a.size + (b.size - a.size) * k, up: a.up + (b.up - a.up) * k }); }
  let mood = 0; const anchors = { origin: [0, 0, 0], gate: [0, 0, 0] }, NAMES = M.named.map(([s, i]) => ({ i, s, k: 'n' + s, t: rankT[i], p: [pos[3 * i] * M.q, pos[3 * i + 1] * M.q, pos[3 * i + 2] * M.q] })); for (const n of NAMES) anchors[n.k] = [0, 0, 0];
  const P0 = new THREE.Vector3(), P1 = new THREE.Vector3(), QA = new THREE.Quaternion(), QV = new THREE.Quaternion(), inView = (a, x, y, z) => { P0.set(x, y, z).multiplyScalar(L.k).applyQuaternion(G.quaternion).add(G.position); a[0] = P0.x; a[1] = P0.y; a[2] = P0.z; };

  // where the eight are, sec seconds after they are handed over
  function ride(sec, go, gone) {
    for (let i = 0; i < 8; i++) {
      const w = WAYS[i], p = TP[i], v = 1.35 * w.h0 / w.t; let tilt = 0;
      if (sec <= w.t) { const h = w.h0 * (1 - Math.pow(Math.max(0, sec) / w.t, 1.35)), s = sm((h - .04) / .2); p.set(GATE[0] + NG[0] * h + w.side[0] * s, GATE[1] + NG[1] * h + w.side[1] * s, GATE[2] + NG[2] * h + w.side[2] * s, 1); QV.copy(w.lean).slerp(Q0, 1 - sm((h - .06) / .22)); TQ[i].copy(QV); }
      else {
        const T = w.end - w.t, u = Math.min(1, (sec - w.t) / T), s = (v * T * (u * u * u - 2 * u * u + u) + w.len * (3 * u * u - 2 * u * u * u)) / w.len, r = 1 - s, a = r * r * r, b = 3 * r * r * s, c = 3 * r * s * s, d = s * s * s, da = 3 * r * r, db = 6 * r * s, dc = 3 * s * s;
        p.set(a * w.a[0] + b * w.b[0] + c * w.m[0] + d * w.to[0], a * w.a[1] + b * w.b[1] + c * w.m[1] + d * w.to[1], a * w.a[2] + b * w.b[2] + c * w.m[2] + d * w.to[2], 1);
        P1.set(-da * (w.b[0] - w.a[0]) - db * (w.m[0] - w.b[0]) - dc * (w.to[0] - w.m[0]), -da * (w.b[1] - w.a[1]) - db * (w.m[1] - w.b[1]) - dc * (w.to[1] - w.m[1]), -da * (w.b[2] - w.a[2]) - db * (w.m[2] - w.b[2]) - dc * (w.to[2] - w.m[2])).normalize();
        QA.setFromUnitVectors(Y, P1); TQ[i].copy(QA).slerp(w.q, sm((s - .6) / .4)); if (go) { p.x += w.go[0] * go; p.y += w.go[1] * go; p.z += w.go[2] * go; } p.w = 1 - gone;
      }
      tilt = Math.sin(sec * 1.7 + i * 2.1) * .05; QA.setFromAxisAngle(P1.set(1, 0, 0), tilt); TQ[i].multiply(QA);
    }
  }
  const eye = new THREE.Vector3(); set.stop = 1;
  return Object.assign(set, {
    params: { core_gate: 0, core_copy: 0, core_net: 0, core_grab: 0, trip_at: 0 }, get mood() { return MOODS[mood]; }, anchors, cam: { default: [0, 0, 3.6, 0, 0, 0] },
    update(S) {
      if (!L.put(S)) return;
      // where the eye is, in the nucleus's own frame: before the skin, or in it (and then the way we came is open behind us)
      const w = L.w / 1e-6, copy = S.core_copy, net = S.core_net, grab = S.core_grab; eye.set(0, 0, 3.6).sub(G.position).applyQuaternion(QA.copy(G.quaternion).invert()).multiplyScalar(w);
      const deep = (GATE[0] - eye.x) * NG[0] + (GATE[1] - eye.y) * NG[1] + (GATE[2] - eye.z) * NG[2], sec = even(S.core_gate) * SECS, inside = deep > .02 || sec > 8.4 || copy > .02, close = w < .42, nearIn = deep > -.10;
      skin.visible = !inside; wall.visible = inside || nearIn; EM.visible = TM.visible = close && deep < .3 && copy < .3; gauze.visible = EM.visible; U.far.value = sm((.42 - w) / .2);
      gates[0].visible = gates[1].visible = close && !inside; uG[2].value = close ? 13 : 0; uR[2].value = close ? 170 : 0; gates[2].visible = !inside; gates[2].geometry.instanceCount = w > .3 ? gn : 190;
      ribos[0].visible = ribos[1].visible = close && !inside; ribos[2].visible = !inside;
      const room = inside || nearIn; big.visible = small.visible = core.visible = room; U.go.value = net <= 0 ? 0 : Math.pow(net, 1.4); U.copy.value = copy; U.net.value = net; U.grab.value = grab; U.boost.value = FX.u.uFin.value < .5 ? 2.1 : 1;   // (threads of light add up in linear light under the page's lens, and show as less)
      small.geometry.instanceCount = U.go.value > .86 ? (hn - 1 - M.big) >> 1 : hn - 1 - M.big;
      const gone = sm((net - .05) / .35); ride(sec, U.go.value * 1, gone); const thr = S.core_gate > 0 && gone < 1; threads[0].visible = thr && close && deep < -.12; threads[1].visible = thr && !threads[0].visible; halo.visible = thr;
      copies.visible = shine.visible = copy > .15 && net < .97; copies.geometry.instanceCount = Math.max(1, Math.min(cn - 8, Math.ceil(8 * Math.pow(2, 6.02 * copy)) - 8)); beads.visible = room; links.visible = net > .5; links.geometry.instanceCount = grab > 0 ? np : np0; stars.visible = net > .3;
      const yaw = 3.12 + .016 * ((S.trip_at || 0) - 280); U.yaw.value.set(Math.cos(yaw), Math.sin(yaw));
      set.stop = 1 - .85 * sm((deep + .33) / .16) * (1 - sm((w - .3) / .4));   // (the page's lens stopped down while we go through the gate)
      // the light and the haze: clear by the gate, deeper in the room, night round the map
      const r = sm((w - .35) / .8) * (inside ? 1 : 0); f.gain(1.12 + .5 * r - 1.2 * net * r, 1.0 - .32 * r - .36 * net * r + .7 * sm((deep + .22) / .14) * (1 - sm((deep - .02) / .12)), 1 - .4 * net * r, 1.05); f.fog(inside ? 2.6 + .2 * r : close ? 3.6 : 4.6, inside ? .10 + .20 * r : .30);
      mood = Math.round(24 * (inside ? 1 : 0) * Math.max(sm(deep / .4), copy > .02 ? 1 : 0) + 24 * sm(net));
      inView(anchors.gate, GATE[0] + NG[0] * .1, GATE[1] + NG[1] * .1, GATE[2] + NG[2] * .1); const cy = U.yaw.value.x, sy = U.yaw.value.y; for (let i = 0; i < NAMES.length; i++) { const n = NAMES[i], p = n.p; inView(anchors[n.k], (cy * p[0] + sy * p[2]) * SC[0] + CE[0], p[1] * SC[1] + CE[1], (cy * p[2] - sy * p[0]) * SC[2] + CE[2]); }
    },
    labels: [{ text: () => [T('lbl.core.gate'), T('lbl.core.gate.is')], at: 'gate', alpha: S => { const t = even(S.core_gate) * SECS; return sm((t - 2.4) / .6) * (1 - sm((t - 4.6) / .5)); } }].concat(NAMES.map(n => ({ text: () => [T('lbl.core.' + n.s), T('lbl.core.' + n.s + '.is')], at: n.k, alpha: S => sm((S.core_grab - n.t - .02) / .07) * (1 - sm((L.w / 1e-6 - 1.85) / .8)) }))),
  });
};
SETS.core.prep = ms => MODELS.prep('core', ms);
SETS.core.world = { unit: 1e-6, at: TRIP.at(1.3e-6, -17e-6, -4e-6), lw: [-5.4, -5.6, -12, -12], near: 3.4e-6, far: 18 };   // (far: from the skin of the cell, 17 um up, its cost would be paid under the floor)
