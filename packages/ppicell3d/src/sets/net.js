// The interactome (data/net.bin, src/models/place.py): in its map, a ball of dots with a sample of its lines, and at home, each
// protein a bead at each of its addresses in the cell. All that moves is worked out on the graphics card. Its params:
// net_grow the map's dots come, net_lines its lines; net_k, net_x, net_y, net_z the map's size and place, net_turn how far it has
// turned (degrees); net_fly 0 in the map, 1 at home; net_grey the proteins without an address; net_ok, net_gate, net_red the links
// of each verdict drawn; net_pick a protein (its number, -1 none) and net_pk its own links; net_dim how far the rest is dimmed.
const NET_COL = ['#7fd4ee', '#b39dff', '#ff8fc0', '#4fe0b8', '#ffdc7a', '#ff9a55', '#ee86e6', '#7cc0ff', '#d6f060', '#ffa9b8', '#cfc6ff', '#dbe9f5', '#f6dfa6'];
const NET_KIND = ['#a4dcff', '#ffb43b', '#ff3f46'];
SETS.net = function (K) {
  const { clamp } = K, P = NETF.P, D = NETF.facts, A = k => LK.array('net', k), by = LK.file('net').by / 32767, set = K.newSet('net'), n = P.L, V3 = LK.V3; set.uRoom = { value: new Float32Array(16).fill(1) };
  const cut = LK.file('cell').cut, CN = V3(cut.slice(0, 3)), pores = LK.array('cell', 'pores'), np = pores.length / 7, home = A('home'), wall = A('wall'), way = A('way'), map = A('map'), grey = A('grey'), H = (a, i) => [a[3 * i] * by, a[3 * i + 1] * by, a[3 * i + 2] * by];
  const uMap = { value: new THREE.Matrix4() }, uFly = { value: 0 }, uGrow = { value: 0 }, uGrey = { value: 0 }, uDim = { value: 0 }, uPick = { value: -1 }, uCN = { value: CN }, uCD = { value: cut[3] };

  // ============================================================== the beads ==
  // the map's colours: its communities (place.py, make_groups), the big ones a colour each
  // clusters next to each other near in colour, round the map from amber over rose and violet to blue and teal
  const GRP = A('group'), GC = Array.from({ length: 15 }, () => [0, 0, 0, 0]); for (let p = 0; p < P.N; p++) { const c = GC[GRP[p]], a = H(map, p); c[0] += a[0]; c[1] += a[1]; c[2] += a[2]; c[3]++; } for (const c of GC) for (let k = 0; k < 3; k++) c[k] /= c[3] || 1;
  const RAMP = ['#ffc266', '#ff8f5e', '#f0698a', '#b06be0', '#6f7df0', '#46a8f2', '#3fd0c4', '#9fd98a'].map(h => LK.rgb(h)), GCOL = GC.map((c, k) => { if (!k) return LK.rgb('#8b97b4'); const x = ((Math.atan2(c[1] + .35 * c[2], c[0]) / (2 * Math.PI) + 1.62) % 1) * RAMP.length, i = Math.floor(x), f = x - i, a = RAMP[i % 8], b = RAMP[(i + 1) % 8]; return a.map((v, q) => v + (b[q] - v) * f); });
  const un = []; for (let p = 0; p < P.N; p++) if (!P.pl[p]) un.push(p);
  const m = n + un.length, aMap = new Float32Array(3 * m), aHome = new Float32Array(3 * m), aC = new Uint8Array(4 * m), aM = new Uint8Array(4 * m), aS = new Float32Array(3 * m), r = K.rng(31), seen = new Uint8Array(P.N), ORD = [2, 0, 1, 3, 4, 5, 6, 6, 6, 7, 1, 2, 4], room = NET_COL.map(h => LK.rgb(h).map(v => Math.sqrt(v) * 255));
  for (let i = 0; i < m; i++) {
    const at = i < n, p = at ? P.lProt[i] : un[i - n], k = at ? P.lPlace[i] : 0, a = H(map, p), h = at ? H(home, i) : H(grey, p), first = !seen[p], c = GCOL[GRP[p]].map(Math.sqrt); seen[p] = 1;
    aMap.set(a, 3 * i); aHome.set(h, 3 * i); aM.set([c[0] * 255, c[1] * 255, c[2] * 255, first ? 255 : 0], 4 * i);
    if (at) aC.set([...room[k], k], 4 * i); else aC.set([112, 118, 130, 15], 4 * i);
    aS[3 * i] = Math.sqrt(D.deg[p] / 870) * (GRP[p] ? 1 : .8); aS[3 * i + 1] = at ? ORD[k] / 8 * .62 + r() * .20 : r() * .7; aS[3 * i + 2] = at ? p : -2 - p;
  }
  const g = new THREE.BufferGeometry(), at = (k, a, w, q) => g.setAttribute(k, new THREE.BufferAttribute(a, w, !!q)); at('position', aHome, 3); at('aMap', aMap, 3); at('aC', aC, 4, true); at('aM', aM, 4, true); at('aS', aS, 3);
  const FLY = `uniform mat4 uMap; uniform float uFly; uniform vec3 uCN;
float ease(float x) { x = clamp(x, 0., 1.); return x * x * x * (x * (x * 6. - 15.) + 10.); }
vec3 inMap(vec3 p) { return (uMap * vec4(p, 1.)).xyz; }
`;
  // (dz: what is behind is darker, in the map and in the cell)
  const beads = new THREE.Points(g, LK.mat(set, `attribute vec3 aMap, aS; attribute vec4 aC, aM; uniform float uHalf, uGrow, uGrey, uDim, uPick, uCD; uniform vec3 uKey; uniform float uRoom[16]; varying vec3 vC, vK, vY; varying vec3 vL; varying float vG, vS; ${LK.GLSL.SWAY}${FLY}
void main() {
  bool un = aS.z < -1.5; float e = ease((uFly * 1.42 - aS.y) / .42), kept = un ? uGrey : 1., born = smoothstep(0., .12, uGrow * 1.12 - clamp(length(aMap) * 1.15 - .28, 0., .9) - fract(aS.x * 91.7 + aMap.x * 37.) * .1);
  vec3 a = inMap(aMap), h = sway(position), d = h - a, side = normalize(cross(d, vec3(.2, 1., .3)) + 1e-4); vec3 p = mix(a, h, e) + (side * .16 + uCN * .30) * sin(3.14159 * e) * (.5 + .5 * fract(aS.y * 53.));
  float pick = uPick > -.5 && abs(aS.z - uPick) < .5 ? 1. : 0., rm = mix(.0034 + .030 * aS.x, un ? .0040 : (.0031 + .0085 * aS.x) * (aC.a * 255. > .5 && aC.a * 255. < 2.5 ? .70 : .90), e) * mix(length(uMap[0].xyz), 1., e);
  float show = mix(born * (aM.a > .5 || uFly > 0. ? 1. : 0.) * mix(1., kept, step(.001, uFly) * (un ? e : 0.)), kept, e); rm *= show * (1. + pick * 1.5);
  vec4 mv = modelViewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * mv; float px = 2. * rm * length(modelViewMatrix[0].xyz) * projectionMatrix[1][1] * uHalf / max(-mv.z, 1e-3), s = clamp(px, 1.5, 300.);
  if (rm < 1e-5) gl_Position = vec4(0., 0., 2., 1.);
  gl_PointSize = vS = s + 1.6; vec3 q = mix(aM.rgb * aM.rgb, aC.rgb * aC.rgb, e); float w = mix(1., uRoom[int(aC.a * 255. + .5)], e); w *= mix(1. - .93 * uDim, 1., pick);
  float dz = (mv.z - (modelViewMatrix * vec4(uMap[3].xyz, 1.)).z) / (length(uMap[0].xyz) * length(modelViewMatrix[0].xyz)); w *= mix(mix(.30, 1.05, smoothstep(-1., .75, dz)), un ? .8 : mix(1., .42, smoothstep(.02, .42, uCD - dot(p, uCN))), e);
  vC = q * w; vG = mix(.42, .20, e) + .9 * pick + .30 * sin(3.14159 * e); vL = vec3(1., 1., min(1., px / 1.5)); vK = normalize(normalMatrix * uKey); vY = normalize(normalMatrix * vec3(0., 1., 0.));
}`, `uniform float uA; varying vec3 vC, vK, vY; varying vec3 vL; varying float vG, vS; ${LK.GLSL.FIN}${LK.GLSL.LIGHT}${LK.GLSL.FADE}
void main() {
  if (gone(uA)) discard; vec2 c = gl_PointCoord * 2. - 1.; c.y = -c.y; float a = clamp(vS * .5 * (1. - length(c)), 0., 1.) * vL.z; if (a < .02) discard; c *= vS / (vS - 1.); float d = dot(c, c);
  vec3 N = vec3(c, sqrt(max(1. - d, 0.))); gl_FragColor = fin(lit(vC, N, vec3(0., 0., 1.), vK, vY, .55 + .45 * N.z, 1., 1., .4, .6) * .62 + vC * vG * (.6 + .4 * N.z), a);
}`, { uMap, uFly, uGrow, uGrey, uDim, uPick, uCN, uCD }, { cover: true })); beads.frustumCulled = false; beads.renderOrder = 2; beads.name = 'beads'; set.group.add(beads);

  // ========================================================= the map's lines ==
  // a strand from protein to protein, by way of the middles of their clusters and, between two clusters, near the middle of the map:
  // those that go the same way run together. They draw themselves out from one end, are solid (a lens needs to know how far away) and darker behind
  const ln = A('lines'), LN = ln.length, NS = 11, NI = 5, inG = e => GRP[P.la[e]] === GRP[P.lb[e]] && GRP[P.la[e]]; let nv = 0; for (let i = 0; i < LN; i++) nv += 2 * (inG(ln[i]) ? NI : NS);
  const lp = new Float32Array(3 * nv), lc = new Float32Array(2 * nv), lk = new Uint8Array(4 * nv), uL = { value: 0 }, Z = [0, 1, 2]; let vi = 0;
  for (let i = 0; i < LN; i++) {
    const e = ln[i], a = H(map, P.la[e]), b = H(map, P.lb[e]), ga = GRP[P.la[e]], gb = GRP[P.lb[e]], same = inG(e), S = same ? NI : NS, ca = GCOL[ga], cb = GCOL[gb], ka = ga ? GC[ga] : a, kb = gb ? GC[gb] : b, j = ((i * 7919) % 101) / 101 - .5, h = same ? .5 : .30 + .12 * j;
    const c1 = Z.map(k => same ? a[k] + (ka[k] - a[k]) * h : ka[k] * (.70 + .1 * j) + a[k] * .14), c2 = Z.map(k => same ? b[k] + (kb[k] - b[k]) * h : kb[k] * (.70 + .1 * j) + b[k] * .14), k1 = same ? 0 : .52;
    const at = t => { const u = 1 - t, w0 = u * u * u, w1 = 3 * u * u * t, w2 = 3 * u * t * t, w3 = t * t * t, pinch = 1 - k1 * 4 * t * u * (4 * t * u); return Z.map(k => (w0 * a[k] + w1 * c1[k] + w2 * c2[k] + w3 * b[k]) * pinch); }; let A0 = at(0);
    for (let s = 1; s <= S; s++) { const B0 = at(s / S); for (const [q, t] of [[A0, (s - 1) / S], [B0, s / S]]) { lp.set(q, 3 * vi); lc[2 * vi] = i / LN; lc[2 * vi + 1] = t; for (const k of Z) lk[4 * vi + k] = Math.sqrt(ca[k] + (cb[k] - ca[k]) * t) * 255; lk[4 * vi + 3] = 255 * (!ga || !gb ? .40 : same ? .55 : .62 + .38 * 4 * t * (1 - t)); vi++; } A0 = B0; }
  }
  const lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.BufferAttribute(lp, 3)); lg.setAttribute('aI', new THREE.BufferAttribute(lc, 2)); lg.setAttribute('aK', new THREE.BufferAttribute(lk, 4, true));
  const lm = LK.mat(set, `attribute vec2 aI; attribute vec4 aK; uniform float uL, uDim; varying vec2 vA; varying vec3 vC; ${FLY} void main() { vec4 mv = modelViewMatrix * vec4(inMap(position), 1.); gl_Position = projectionMatrix * mv; float dz = (mv.z - (modelViewMatrix * vec4(uMap[3].xyz, 1.)).z) / (length(uMap[0].xyz) * length(modelViewMatrix[0].xyz)); vA = vec2(clamp((uL * 1.35 - aI.x) / .35, 0., 1.), aI.y); vC = aK.rgb * aK.rgb * aK.a * mix(.10, .74, smoothstep(-.9, .8, dz)) * (1. - .93 * uDim); }`, `uniform float uA; varying vec2 vA; varying vec3 vC; ${LK.GLSL.FIN}${LK.GLSL.FADE} void main() { if (vA.y > vA.x || vA.x <= 0. || gone(uA)) discard; gl_FragColor = fin(vC, 1.); }`, { uMap, uFly, uCN, uL, uDim });
  const lines = new THREE.LineSegments(lg, lm); lines.frustumCulled = false; lines.renderOrder = 1; lines.name = 'lines'; set.group.add(lines);

  // ======================================================= the links at home ==
  // a link's way: from one address to the wall of its room, across, through the other's wall, to the other address. One that needs
  // a door goes through a real one (a nuclear pore of the model's, the near side of an organelle); one that cannot be stops at both walls
  const ROOMS = P.lPlace, inNuc = l => ROOMS[l] === 1 || ROOMS[l] === 2, open = l => ROOMS[l] === 0 || ROOMS[l] === 11 || ROOMS[l] === 12 || (ROOMS[l] === 9 && NETF.S.cls[l] === 3), SEG = 16;
  const T1 = V3([0, 0, 0]), T2 = V3([0, 0, 0]);
  function links(cap) {
    const geo = new THREE.InstancedBufferGeometry(), q = [], ix = []; for (let i = 0; i <= SEG; i++) q.push(i / SEG, -1, 0, i / SEG, 1, 0); for (let i = 0; i < SEG; i++) { const a = 2 * i; ix.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(q), 3)); geo.setIndex(ix); const B = {}; for (const [k, w] of [['iA', 4], ['iB', 4], ['iG', 4], ['iH', 4], ['iD', 3], ['iE', 3], ['iMa', 3], ['iMb', 3]]) { B[k] = new Float32Array(cap * w); geo.setAttribute(k, new THREE.InstancedBufferAttribute(B[k], w)); } geo.instanceCount = 0;
    const set1 = (i, la, lb, v, seed) => {
      let a = H(home, la), b = H(home, lb), x = la, y = lb; const va = V3(a), vb = V3(b), G = V3([0, 0, 0]), J = V3([0, 0, 0]), dg = V3([0, 0, 0]), dj = V3([0, 0, 0]);
      const W = l => V3(H(wall, l)), O = l => V3([way[3 * l] / 127, way[3 * l + 1] / 127, way[3 * l + 2] / 127]);
      if (v > 0) {
        const na = inNuc(x), nb = inNuc(y);
        if (v === 1 && na !== nb) { let best = 1e9, bi = 0; for (let k = 0; k < np; k++) { const o = 7 * k; T1.set(pores[o], pores[o + 1], pores[o + 2]); const s = T1.distanceTo(va) + T1.distanceTo(vb) - .15 * T1.dot(CN); if (s < best) { best = s; bi = k; } } const o = 7 * bi, sg = na ? 1 : -1; T1.set(pores[o], pores[o + 1], pores[o + 2]); T2.set(pores[o + 3], pores[o + 4], pores[o + 5]); G.copy(T1).addScaledVector(T2, -.016 * sg); J.copy(T1).addScaledVector(T2, .016 * sg); dg.copy(T2).multiplyScalar(sg); dj.copy(dg); }
        else { const oa = open(x), ob = open(y), k = v === 2 ? -1 : 1; if (!oa) { G.copy(W(x)).addScaledVector(O(x), .003 * k); dg.copy(O(x)); } if (!ob) { J.copy(W(y)).addScaledVector(O(y), -.003 * k); dj.copy(O(y)).negate(); } if (oa) { G.copy(ob ? T1.copy(va).lerp(vb, .5) : W(y)).addScaledVector(ob ? T1.set(0, 0, 0) : O(y), .009); dg.copy(dj); } if (ob) { J.copy(oa ? G : W(x)).addScaledVector(oa ? T1.set(0, 0, 0) : O(x), .009); dj.copy(dg); }
          // (one that may not cross and stands on the other side of that wall comes to it from its own side)
          if (v === 2 && oa && !ob && T1.copy(G).sub(va).dot(dg) < 0) { G.addScaledVector(dg, .018); dg.negate(); } if (v === 2 && ob && !oa && T1.copy(vb).sub(J).dot(dj) < 0) { J.addScaledVector(dj, -.018); dj.negate(); } }
      }
      const l1 = va.distanceTo(G), l2 = G.distanceTo(J), l3 = J.distanceTo(vb), l = l1 + l2 + l3 || 1; let t1 = v ? clamp(l1 / l, .2, .7) : 1, t2 = v ? clamp((l1 + l2) / l, t1 + .06, .86) : 1;
      B.iA.set([va.x, va.y, va.z, v], 4 * i); B.iB.set([vb.x, vb.y, vb.z, seed], 4 * i); B.iG.set([G.x, G.y, G.z, t1], 4 * i); B.iH.set([J.x, J.y, J.z, t2], 4 * i); B.iD.set([dg.x, dg.y, dg.z], 3 * i); B.iE.set([dj.x, dj.y, dj.z], 3 * i); B.iMa.set(H(map, P.lProt[la]), 3 * i); B.iMb.set(H(map, P.lProt[lb]), 3 * i); return [G, J, dg, dj];
    };
    return { geo, B, set1, send() { for (const k in B) geo.attributes[k].needsUpdate = true; } };
  }
  const uShow = { value: V3([0, 0, 0]) }, uPk = { value: 0 }, uKind = { value: -1 }, COLS = NET_KIND.map(h => `vec3(${LK.rgb(h).map(x => x.toFixed(4)).join(', ')})`);
  const LINK_V = own => `attribute vec4 iA, iB, iG, iH; attribute vec3 iD, iE, iMa, iMb; uniform float uHalf, uDim, uPk, uKind; uniform float uCD; uniform vec3 uShow; varying vec3 vC; varying vec4 vT; ${LK.GLSL.SWAY}${FLY}
vec3 bz(vec3 a, vec3 b, vec3 c, vec3 d, float t) { float u = 1. - t; return u * u * u * a + 3. * u * u * t * b + 3. * u * t * t * c + t * t * t * d; }
vec3 path(float t) {
  vec3 A = iA.xyz, B = iB.xyz; if (iA.w < .5) { float l = distance(A, B); vec3 m = (A + B) * .5 + uCN * (min(l * .34, .20) + .006) + cross(normalize(B - A), uCN) * l * .12 * sin(iB.w * 40.); return mix(mix(A, m, t), mix(m, B, t), t); }
  vec3 G = iG.xyz, J = iH.xyz; float t1 = iG.w, t2 = iH.w;
  if (t < t1) { float l = distance(A, G); return bz(A, A + uCN * min(l * .30, .10), G - iD * min(l * .34, .11), G, t / t1); }
  if (t < t2) { float l = distance(G, J); return bz(G, G + iD * min(l * .4, .10), J - iE * min(l * .4, .10), J, (t - t1) / (t2 - t1)); }
  float l = distance(J, B); return bz(J, J + iE * min(l * .34, .11), B + uCN * min(l * .30, .10), B, (t - t2) / (1. - t2));
}
void main() {
  float k = iA.w, sh = ${own ? '(uKind > -.5 && abs(uKind - k) > .5 ? 0. : uPk)' : 'k < .5 ? uShow.x : k < 1.5 ? uShow.y : uShow.z'}, head = clamp(sh * 1.5 - iB.w * .5, 0., 1.), t = min(position.x, head); if (head <= 0.) { gl_Position = vec4(0., 0., 2., 1.); return; }
  bool red = k > 1.5; if (red) { float t1 = iG.w, t2 = iH.w; t = position.x < .5 ? min(position.x * 2.05, head) * t1 : 1. - min((1. - position.x) * 2.05, head) * (1. - t2); }
  float e = ${own ? 'uFly' : '1.'}; vec3 a = path(t), b = path(t < .98 ? t + .02 : t - .02); if (t >= .98) b = 2. * a - b; vec3 ma = inMap(mix(iMa, iMb, t)), mb = inMap(mix(iMa, iMb, t + .02));
  vec4 pa = modelViewMatrix * vec4(mix(ma, sway(a), e), 1.), pb = modelViewMatrix * vec4(mix(mb, sway(b), e), 1.); vec3 d = pb.xyz - pa.xyz, s = normalize(cross(d, pa.xyz) + vec3(1e-7, 0., 0.));
  float unit = length(modelViewMatrix[0].xyz), px = -pa.z / (uHalf * projectionMatrix[1][1]), w = ${own ? '.0021' : '(red ? .0030 : k > .5 ? .0027 : .0022)'} * (.42 + .58 * sqrt(max(4. * t * (1. - t), 0.))) * unit, ww = max(min(w, px * uHalf * .0036), px * .75); float end = red && abs(position.x - .5) < .04 ? 0. : 1.;
  pa.xyz += s * position.y * ww * end + vec3(0., 0., .001 * unit); gl_Position = projectionMatrix * pa; vC = (k < .5 ? ${COLS[0]} : k < 1.5 ? ${COLS[1]} : ${COLS[2]}) * mix(1., .26, smoothstep(.0, .42, uCD - dot(a, uCN)) * e); float f = fract(t * (k < .5 ? 1. : 2.) - uT * (k < .5 ? .16 : .22) + iB.w * 7.); vT = vec4(position.y, w / ww, red ? 1.1 : .62 + 1.9 * smoothstep(.86, .97, f) * (1. - smoothstep(.97, 1., f)), ${own ? '1.' : '1. - .9 * uDim'});
}`;
  const LINK_F = `uniform float uA; varying vec3 vC; varying vec4 vT; ${LK.GLSL.FIN}${LK.GLSL.FADE} void main() { if (gone(uA)) discard; float r = sqrt(max(1. - vT.x * vT.x, 0.)); vec3 c = vC * vT.z * (.45 + .75 * r) + vec3(.5) * pow(r, 14.) * vC * .4; float a = vT.y * mix(.55, 1., vT.w); if (a < .03) discard; gl_FragColor = fin(c * vT.w, a); }`;
  const mkLinks = (L, own) => { const x = LK.mat(set, LINK_V(own), LINK_F, { uMap, uFly, uDim, uShow, uPk, uKind, uCN, uCD }, { side: THREE.DoubleSide, cover: true }); const q = new THREE.Mesh(L.geo, x); q.frustumCulled = false; q.renderOrder = 3; set.group.add(q); return q; };
  const ends = A('ends'), ver = A('verdict'), nl = ver.length, all = links(nl), stop = [];
  for (let i = 0; i < nl; i++) { const w = all.set1(i, ends[2 * i], ends[2 * i + 1], ver[i], r()); if (ver[i] === 2) stop.push([w[0], w[2]], [w[1], w[3]]); } all.geo.instanceCount = nl; const drawn = mkLinks(all, false); drawn.name = 'links';
  // where a red link stops: a spark at the wall
  const sb = new Float32Array(4 * stop.length), st = new Uint8Array(4 * stop.length), sl = new Uint8Array(2 * stop.length).fill(255), rc = LK.rgb('#ff4a50').map(x => Math.sqrt(x) * 255); stop.forEach(([v], i) => { sb.set([v.x, v.y, v.z, .0052], 4 * i); st.set([...rc, 14], 4 * i); });
  const sparks = LK.balls(set, { ball: sb, tint: st, light: sl, glow: 1.2 }); sparks.renderOrder = 3; sparks.name = 'sparks';
  // and rings that run out over it from there
  const rg = new THREE.InstancedBufferGeometry(); rg.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3)); rg.setIndex([0, 1, 2, 0, 2, 3]); rg.setAttribute('iP', new THREE.InstancedBufferAttribute(new Float32Array(stop.flatMap(([v], i) => [v.x, v.y, v.z, (i * .618) % 1])), 4)); rg.setAttribute('iN', new THREE.InstancedBufferAttribute(new Float32Array(stop.flatMap(([, d]) => [d.x, d.y, d.z])), 3)); rg.instanceCount = stop.length;
  const rings = new THREE.Mesh(rg, LK.mat(set, `attribute vec4 iP; attribute vec3 iN; varying vec3 vR; uniform float uGrow; ${LK.GLSL.SWAY}${FLY} void main() { vec3 n = normalize(iN + 1e-5), x = normalize(cross(n, abs(n.y) < .9 ? vec3(0., 1., 0.) : vec3(1., 0., 0.))), y = cross(n, x); vR = vec3(position.xy, iP.w); vec4 mv = modelViewMatrix * vec4(sway(iP.xyz) + (x * position.x + y * position.y) * .036 * uGrow, 1.); mv.xyz *= .996; gl_Position = projectionMatrix * mv; }`, `uniform float uA; varying vec3 vR; ${LK.GLSL.FIN}${LK.GLSL.FADE} uniform float uT; void main() { float d = length(vR.xy); if (d > 1. || gone(uA)) discard; float a = 0.; for (int i = 0; i < 2; i++) { float p = fract(uT * .32 + vR.z + float(i) * .5), w = .09 + .05 * p; a = max(a, smoothstep(w, w * .35, abs(d - p * .9)) * (1. - p) * smoothstep(0., .15, p)); } if (a < .06) discard; gl_FragColor = fin(vec3(1.5, .16, .17), a); }`, { uGrow: { value: 0 } }, { side: THREE.DoubleSide, cover: true })); rings.frustumCulled = false; rings.renderOrder = 3; rings.name = 'rings'; set.group.add(rings);
  // one protein's own links, all of them, between the addresses that serve each best; made when it is picked
  const CAP = 900, own = links(CAP), mine = mkLinks(own, true), PK = { p: -1, n: 0, t: [0, 0, 0] }; mine.name = 'own'; mine.renderOrder = 4;
  // the partners' ends of them: a bead each, in the colour of what its link can do
  const tb = new Float32Array(4 * CAP), tt = new Uint8Array(4 * CAP), tl = new Uint8Array(2 * CAP).fill(255), KC = NET_KIND.map(h => LK.rgb(h).map(x => Math.sqrt(x) * 255)), tips = LK.balls(set, { ball: tb, tint: tt, light: tl, glow: .5 }); tips.renderOrder = 4; tips.name = 'partners'; const MEET = [];
  const S = NETF.S, gate = new Set(S.GATES.flatMap(([a, b]) => [a * 10 + b, b * 10 + a])), first = new Uint32Array(P.N + 1); for (let l = 0; l < n; l++) first[P.lProt[l] + 1] = l + 1; for (let p = 1; p <= P.N; p++) if (!first[p]) first[p] = first[p - 1];
  const gated = (x, y) => { for (let a = 0; a < 10; a++) if (x >> a & 1) for (let b = 0; b < 10; b++) if (y >> b & 1 && gate.has(a * 10 + b)) return true; return false; };
  function pick(p) {
    if (PK.p === p) return; PK.p = p; PK.n = 0; PK.t = [0, 0, 0]; MEET.length = 0; const rr = K.rng(p + 9);
    if (p >= 0) for (let e = 0; e < P.E && PK.n < CAP; e++) {
      if (P.la[e] !== p && P.lb[e] !== p) continue; const q = P.la[e] === p ? P.lb[e] : P.la[e], v = D.verdict[e]; if (q === p || v < 0) continue; let best = 1e9, bx = 0, byy = 0;
      for (let x = first[p]; x < first[p + 1]; x++) for (let y = first[q]; y < first[q + 1]; y++) { const mx = S.locMask(x, false, true), my = S.locMask(y, false, true); if (v === 0 ? !(mx & my) : v === 1 ? !gated(mx, my) : false) continue; const d = Math.hypot(home[3 * x] - home[3 * y], home[3 * x + 1] - home[3 * y + 1], home[3 * x + 2] - home[3 * y + 2]); if (d < best) { best = d; bx = x; byy = y; } }
      if (best < 1e9) { const h = H(home, byy); tb.set([h[0], h[1], h[2], .0085 + .010 * Math.sqrt(D.deg[q] / 870)], 4 * PK.n); tt.set([...KC[v], 0], 4 * PK.n); MEET.push([q, byy, v]); own.set1(PK.n++, bx, byy, v, rr()); PK.t[v]++; }
    }
    own.geo.instanceCount = PK.n; own.send(); tips.geometry.setDrawRange(0, PK.n); for (const k of ['position', 'aTint']) tips.geometry.attributes[k].needsUpdate = true;
  }
  // one kind of link alone (by hand): the other partners' beads go too
  function kindOf(k) {
    if (PK.kind === k && PK.of === PK.p) return; PK.kind = k; PK.of = PK.p; for (let i = 0; i < PK.n; i++) tb[4 * i + 3] = k < 0 || MEET[i][2] === k ? .0085 + .010 * Math.sqrt(D.deg[MEET[i][0]] / 870) : 0;
    tips.geometry.attributes.position.needsUpdate = true;
  }
  const locs = p => { const o = []; for (let l = first[p]; l < first[p + 1]; l++) o.push(l); return o; }, M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), UP = V3([0, 1, 0]), SC = V3([1, 1, 1]), PO = V3([0, 0, 0]);
  const spot = (p, S0) => { if (p < 0) return [0, 0, 0]; const a = H(map, p), v = V3(a).applyMatrix4(uMap.value); if (uFly.value < .5) return [v.x, v.y, v.z]; const l = first[p]; return l < first[p + 1] ? H(home, l) : H(grey, p); };
  // a ray (world) to the bead it meets best: near the ray for its distance, the nearer ones sooner; what lies behind the cell's cut face counts, as it is seen
  const IM = new THREE.Matrix4(), RO = V3([0, 0, 0]), RD = V3([0, 0, 0]);
  function hit(rc) {
    IM.copy(set.group.matrixWorld).invert(); RO.copy(rc.ray.origin).applyMatrix4(IM); RD.copy(rc.ray.direction).transformDirection(IM); let best = 1e9, bl = -1, bp = -1; const s = .0055;
    const look = (x, y, z, l, p, pull) => { const dx = x - RO.x, dy = y - RO.y, dz = z - RO.z, t = dx * RD.x + dy * RD.y + dz * RD.z; if (t < .1) return; const e = Math.sqrt(Math.max(0, dx * dx + dy * dy + dz * dz - t * t)), r = s + .0035 * t; if (e > r * pull) return; const c = t + e / r * .12 - pull * .1; if (c < best) { best = c; bl = l; bp = p; } };
    const own1 = PK.p >= 0 && uPk.value > .003; if (own1) { for (let l = first[PK.p]; l < first[PK.p + 1]; l++) look(home[3 * l] * by, home[3 * l + 1] * by, home[3 * l + 2] * by, l, PK.p, 2); for (const [q, l, v] of MEET) if (uKind.value < 0 || uKind.value === v) look(home[3 * l] * by, home[3 * l + 1] * by, home[3 * l + 2] * by, l, q, 1.6); if (bp >= 0) return done(); }
    for (let l = 0; l < n; l++) look(home[3 * l] * by, home[3 * l + 1] * by, home[3 * l + 2] * by, l, P.lProt[l], 1); if (uGrey.value > .4) for (const p of un) look(grey[3 * p] * by, grey[3 * p + 1] * by, grey[3 * p + 2] * by, -1, p, 1);
    return bp < 0 ? null : done(); function done() { return { p: bp, l: bl, at: bl < 0 ? H(grey, bp) : H(home, bl) }; }
  }
  return Object.assign(set, {
    params: { net_a: 0, net_grow: 1, net_lines: 1, net_k: 1, net_x: 0, net_y: 0, net_z: 0, net_turn: 0, net_fly: 0, net_grey: 0, net_ok: 0, net_gate: 0, net_red: 0, net_pick: -1, net_pk: 0, net_dim: 0, net_kind: -1 },
    update(S, t) {
      LK.zoom(set, S.cell_zoom || 0, CELL_AT[Math.round(S.cell_at || 0)] || CELL_AT[0]); const f = S.net_fly; uFly.value = f; uGrow.value = S.net_grow; uL.value = S.net_lines; uGrey.value = S.net_grey; uDim.value = clamp(S.net_dim, 0, 1); const RR = set.uRoom.value, dm = clamp(S.cell_dim || 0, 0, 1) * f; for (let i = 0; i < 14; i++) { const w = S['cell_r' + i] || 0; RR[i] = Math.max(.12, 1 - Math.max(0, dm - .5) * 1.7 * (1 - Math.min(w, 1))); } uKind.value = S.net_kind; pick(Math.round(S.net_pick)); kindOf(Math.round(S.net_kind)); uShow.value.set(S.net_ok, S.net_gate, S.net_red); uPk.value = S.net_pk;
      uMap.value.compose(PO.set(S.net_x, S.net_y, S.net_z), Q.setFromAxisAngle(UP, (S.net_turn + t * 1.1) * Math.PI / 180), SC.setScalar(Math.max(S.net_k, 1e-4)));
      lines.visible = S.net_lines > .003; drawn.visible = S.net_ok + S.net_gate + S.net_red > .003; sparks.visible = rings.visible = S.net_red > .5; sparks.material.uniforms.uGrow.value = rings.material.uniforms.uGrow.value = clamp((S.net_red - .5) * 2, 0, 1);
      uPick.value = S.net_pk > .003 ? PK.p : -1; mine.visible = S.net_pk > .003 && PK.n > 0; tips.visible = mine.visible; tips.material.uniforms.uGrow.value = clamp(S.net_pk * 1.6 - .6, 0, 1);
    },
    anchors: { centre: [0, 0, 0], pick: () => spot(PK.p), hub: () => spot(D.GRB2.p) },
    api: () => ({ find: s => D.at(s), sym: p => P.sym[p], deg: p => D.deg[p], places: p => P.places.filter((_, k) => P.pl[p] >> k & 1), locs, drawn: [0, 1, 2].map(v => ver.reduce((c, x) => c + (x === v ? 1 : 0), 0)), lines: LN, PK, spot, hit, bead: (l, p) => (l < 0 ? H(grey, p) : H(home, l)), meets: (p, v, k) => { pick(p); return MEET.filter(m => v < 0 || m[2] === v).sort((a, b) => D.deg[b[0]] - D.deg[a[0]]).slice(0, k); } }),
    cam: { default: [-14, 14, 3.5, 0, 0, 0], whole: [-14, 14, 4.1, 0, 0, 0], far: [-22, 8, 5.2, 0, 0, 0], close: [30, 10, 2.2, 0, 0, 0] },
  });
};
SETS.net.prep = ms => { const a = LK.need('net', 'cell'), b = NETF.step(ms); return a && b; };
