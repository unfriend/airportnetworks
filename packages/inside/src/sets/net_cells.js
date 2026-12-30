// Neighbours in the liver: 110 real cells of a healthy liver and the 210 lines between those that lie near one another (packages/topo's patch, NETDATA.cells), on the slice they were found on: a piece of tissue 640 thousandths
// of a millimetre wide on its glass, held up before our drawn lobule, facing you and a little leaned back, so large that it fills what is free of the view at every width. The slice's picture is topo3d's, painted from where its 945 cells sit (its data/slice.bin, read where it lies): no photograph.
// The slides are the GTEx project's, the cells found by HistoPLUS (CC BY 4.0). Hung in the liver's wing (src/wings/liver.js):
//   netCellsSet(K, { TRIP, world, ride }), .bits(K, o) in pieces    its frame: micrometres, the middle of the patch 0, x right, z down the slice, y up out of it, 0 the face it lies on. ride: { uniforms, depth } as net_map's
//   netCellsSet.prep(ms)     true when the slice's picture is there
//   net_sel 'cell:31'        one cell, with those it is joined to
const netCellsSet = (() => {
  let F = null, pic = null, ready = false;
  function prep() {
    if (ready) return true; if (F) return false; F = {};
    // (made half as fine as it is stored: seen no nearer than a cell a thumb wide)
    PORTER.fetch(HOST.pkgUrl('topo3d', 'data/slice.bin')).then(r => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.arrayBuffer(); }).then(b => { const n = new DataView(b).getUint32(4, true), H = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 8, n))), a = H.arrays.pic; return PORTER.bitmap(new Blob([new Uint8Array(b, 8 + n + a.o, a.n)]), { resizeWidth: 1024, resizeHeight: 1024, resizeQuality: 'high', colorSpaceConversion: 'none' }); })
      .then(im => { pic = new THREE.Texture(im); pic.colorSpace = THREE.SRGBColorSpace; pic.generateMipmaps = true; pic.minFilter = THREE.LinearMipmapLinearFilter; pic.anisotropy = 8; pic.flipY = false; pic.needsUpdate = true;
        pic.addEventListener('dispose', () => { pic = F = null; ready = false; }); })   // (the liver's wing put away takes it from the card, and its bytes went when it got there: fetched again with the next one)
      .catch(e => console.warn('inside: the slice of the liver could not be read', e.message)).finally(() => { ready = true; });
    return false;
  }
  const VERT = `
attribute vec4 aK; varying vec4 vK; varying vec3 vO, vN1, vV; uniform vec4 uLie; uniform float uOn;
FX_HEAD
void main() {
vec3 p = position; float lay = 1.0 - uLie.x;
if (aK.x < 2.5) { p.y += lay * (uLie.y + p.z * 0.16 + p.x * 0.05); } else { p.xz *= 1.0 + 0.10 * lay; p.xz += vec2(16.0, 20.0) * lay; }
mat4 W = uSI * modelMatrix; vec3 P = (W * vec4(p, 1.0)).xyz; vO = position; vK = aK; vV = fxEye() - P; vN1 = normalize(mat3(W) * normal);
vec4 c1 = fxClip(P); NET_NIGH gl_Position = c1;
}
`;
  const FRAG = `
varying vec4 vK; varying vec3 vO, vN1, vV; uniform sampler2D uPic; uniform vec4 uLie, uPatch; uniform float uOn;
FX_HEAD
float hs(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
float ns(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hs(i), hs(i + vec2(1.0, 0.0)), f.x), mix(hs(i + vec2(0.0, 1.0)), hs(i + 1.0), f.x), f.y); }
void main() {
vec3 V = normalize(vV), N = normalize(vN1), c = vec3(0.0); float a = 0.0, side = uPatch.w; vec2 q = vO.xz;
if (vK.x < 0.5) {   // the tissue on the glass: light comes up through it; brightest where the network is, and going down towards its torn edge
  vec3 t = texture2D(uPic, q / side + 0.5).rgb; vec2 e2 = side * 0.5 - abs(q); float e = min(e2.x, e2.y) - 26.0 * ns(q * 0.031) - 9.0 * ns(q * 0.13), rim = smoothstep(0.0, 3.0, e), hole = smoothstep(0.60, 0.78, min(t.r, t.g));
  float r = max(abs(q.x), abs(q.y)) / (uPatch.x * 0.5), in1 = 1.0 - smoothstep(0.94, 1.12, r), far = 1.0 - smoothstep(1.0, 2.9, r);
  c = pow(t, vec3(1.7)) * vec3(1.02, 0.92, 1.0) * (0.09 + 0.10 * far + 0.20 * in1); c = mix(c, c * vec3(0.80, 0.78, 1.05), 1.0 - in1);
  float w = max(fwidth(q.x), fwidth(q.y)), ln = abs(max(abs(q.x), abs(q.y)) - uPatch.x * 0.5 - 7.0), cor = smoothstep(uPatch.x * 0.5 - 22.0, uPatch.x * 0.5 - 21.0, min(abs(q.x), abs(q.y)));
  c += vec3(0.95, 0.80, 0.55) * (0.34 * uOn * cor * (1.0 - smoothstep(0.35 + 0.5 * w, 0.35 + 1.5 * w, ln)));
  a = rim * (1.0 - 0.93 * hole) * 0.96;
} else if (vK.x < 1.5) {   // the glass itself: next to nothing, till it stands edge on or gives back the lamp
  float f = 1.0 - clamp(dot(N, V), 0.0, 1.0), ed = min(uPatch.z - abs(q.x), uPatch.z - abs(q.y)); f *= f; vec3 R = reflect(-V, N); float s = max(dot(R, uKey), 0.0), band = smoothstep(0.55, 1.0, s); band *= band;
  a = 0.035 + 0.25 * f * f; c = vec3(0.55, 0.72, 0.70) * a * 0.6 + uKeyC * (0.05 * band + 0.6 * pow(s, 90.0)); float w = fwidth(ed); c += vec3(0.60, 0.78, 0.74) * 0.30 * (1.0 - smoothstep(1.2, 1.8 + 1.5 * w, ed)); a = min(1.0, a + 0.3 * (1.0 - smoothstep(1.2, 1.8 + 1.5 * w, ed)));
} else if (vK.x < 2.5) {   // its edge: greenish, bright along the top
  float y = vK.y; c = mix(vec3(0.05, 0.11, 0.10), vec3(0.42, 0.62, 0.56), 0.35 * y + 0.65 * smoothstep(0.80, 1.0, y)) * (0.35 + 0.65 * clamp(dot(N, uKey) * 0.6 + 0.5, 0.0, 1.0)); a = 0.86;
} else {   // its shadow on the liver under it
  vec2 e = uPatch.z + 26.0 - abs(q); float s = 10.0 + 34.0 * (1.0 - uLie.x), d = smoothstep(0.0, s, e.x) * smoothstep(0.0, s, e.y); c = vec3(0.0); a = 0.62 * d * (0.55 + 0.45 * uLie.x);
}
FX_BODY
a *= uA * uMelt * uPart * uLie.z; c *= uGain.w; if (a < 0.004) discard; gl_FragColor = vec4(fxFin(c) * a, a);
}
`;
  function make(K, o) { const g = make.bits(K, o); let r; do r = g.next(); while (!r.done); return r.value; }
  // (the frame it stands in, in view units: its middle, how far it leans back, and how wide it is of what is free: STAND)
  const STAND = { z: .55, back: 14 * Math.PI / 180, wide: 1.06 };
  make.bits = function* (K, o) {      // (the same in pieces, for a place that is on show while it is made)
    const { THREE } = K, set = K.newSet(o.name || 'net_cells'), L = (o.TRIP || TRIP).level(set, o.world), D0 = NETDATA.cells, D = D0, n = D.pts.length / 2, m = D.links.length / 3, U = NETKIT.uni(), half = D.side / 2, G = NETMAP.graph(n, Array.from({ length: m }, (_, i) => D.links[3 * i]), Array.from({ length: m }, (_, i) => D.links[3 * i + 1])), TOP = 16, most = Math.max(...G.deg), sm = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
    FX.of(set).fog(6, .02); const ride = o.ride && { head: o.ride.head || '', uniforms: o.ride.uniforms, depth: o.ride.depth };
    // ---- the glass, the tissue on it, its shadow: one mesh
    const S = D.tile / 2, B = S + 30, uLie = { value: new THREE.Vector4(1, 90, 1, 0) }, uOn = { value: 0 }, g = new THREE.BufferGeometry(), P = [], N = [], Q = [], I = [], quad = (a, b, c, d, nn, k) => { const i = P.length / 3; for (const [p, v] of [[a, 0], [b, 0], [c, 1], [d, 1]]) { P.push(...p); N.push(...nn); Q.push(k, v, 0, 0); } I.push(i, i + 1, i + 2, i, i + 2, i + 3); };
    const E = B + 26; quad([-E, 1, E], [E, 1, E], [E, 1, -E], [-E, 1, -E], [0, 1, 0], 3);
    for (const [x, z] of [[0, -1], [-1, 0], [1, 0], [0, 1]]) { const c = [x * B + z * B, z * B - x * B], d = [x * B - z * B, z * B + x * B]; quad([d[0], 2, d[1]], [c[0], 2, c[1]], [c[0], TOP, c[1]], [d[0], TOP, d[1]], [x, 0, z], 2); }
    quad([-B, TOP, B], [B, TOP, B], [B, TOP, -B], [-B, TOP, -B], [0, 1, 0], 1); quad([-S, TOP + .6, S], [S, TOP + .6, S], [S, TOP + .6, -S], [-S, TOP + .6, -S], [0, 1, 0], 0);
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('aK', new THREE.Float32BufferAttribute(Q, 4)); g.setIndex(I); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e4);
    const mat = FX.over(FX.shader(set, 'net-slide', VERT.replace('NET_NIGH', ride ? ride.depth : '').replace('uniform float uOn;', 'uniform float uOn; ' + (ride ? ride.head : '')), FRAG, {}, Object.assign({ uPic: { value: pic }, uLie, uOn, uPatch: { value: new THREE.Vector4(D.side, 0, B, D.tile) } }, ride && ride.uniforms))); mat.side = THREE.DoubleSide; const slide = new THREE.Mesh(g, mat); slide.name = 'net-slide'; slide.frustumCulled = false; slide.renderOrder = 45;
    yield true;
    // ---- the cells: a pearl on each nucleus, larger the more neighbours it has; the lines: one for each pair, a low arch, the nearer two cells lie the stronger
    const pos = new Float32Array(3 * n), V = i => [pos[3 * i], pos[3 * i + 1], pos[3 * i + 2]], far = half * 1.25, when = p => .02 + .6 * Math.min(1, Math.hypot(p[0], p[2]) / far); for (let i = 0; i < n; i++) { pos[3 * i] = D.pts[2 * i] - half; pos[3 * i + 1] = TOP + 1.9; pos[3 * i + 2] = half - D.pts[2 * i + 1]; }
    const small = { ride: ride && Object.assign({ call: null }, ride) }, WARM = '#ffb85c', PALE = '#ffe2ad', COOL = '#ffd89a', pe = NETKIT.pearls(set, n, U, Object.assign({ key: .95, shine: .6, lit: .9, move: 'r *= 1.0 + (0.45 + 0.75 * iAux.z) * iAux.y * uNet.w; col = mix(col, vec3(1.0, 0.98, 0.92), 0.8 * iAux.z * uNet.w);' }, small));
    for (let i = 0; i < n; i++) { const p = V(i), k = G.deg[i] / most; NETKIT.pearl(pe, i, p, 1.15 + 1.75 * Math.sqrt(k), G.deg[i] ? FX.lin(COOL).map((v, c) => v + (FX.lin(WARM)[c] - v) * k) : FX.lin('#8f9aa0'), .12 + .6 * k, when(p)); }
    yield true; const HAIR = 1, SUB = 7, th = NETKIT.silk(set, m * HAIR, U, Object.assign({ sub: SUB, base: .4, sheen: .7, lit: .8, move: '{ float ch = uNet.w * iSee; wa *= 1.0 + 1.1 * ch; wb *= 1.0 + 1.1 * ch; light = min(1.0, light + 0.4 * ch); }' }, small)), rnd = NETKIT.dice(7), idOf = new Uint16Array(m * HAIR);
    { let k = 0; for (let l = 0; l < m; l++) { if (l % 50 === 49) yield true; const a = V(D.links[3 * l]), b = V(D.links[3 * l + 1]), r = D.links[3 * l + 2], d = [b[0] - a[0], 0, b[2] - a[2]], s = Math.hypot(d[0], d[2]), t = d.map(v => v / s), x = [-t[2], 0, t[0]], near = 1 - Math.min(1, (r - 2) / 11), mid = [(a[0] + b[0]) / 2, 0, (a[2] + b[2]) / 2], w0 = when(mid) * .8; for (let h = 0; h < HAIR; h++) { const up = .75 + .4 * rnd() + .25 * near, y = .55 * (rnd() - .5); idOf[k] = l; k = NETKIT.lay(th, k, { pts: [a, b], w: .75 + .85 * near, col: FX.lin(PALE).map((v, c) => v + (FX.lin(WARM)[c] - v) * (.25 + .5 * near)), light: .7 + .3 * near, when: w0, seed: rnd() }); const j = 4 * (k - 1); th.at.iTa.set([t[0] + x[0] * y, up, t[2] + x[2] * y, 0], j); th.at.iTb.set([t[0] - x[0] * y, -up, t[2] - x[2] * y, 0], j); } } }
    yield true; const inn = new THREE.Group(), hold = new THREE.Matrix4(), lean = new THREE.Matrix4().makeRotationX(Math.PI / 2 - STAND.back), size = new THREE.Matrix4(), own = new THREE.Matrix4(); inn.matrixAutoUpdate = false; inn.add(slide, th, pe); L.g.add(inn); let was = '', kept = 0, one = -1, m1 = null, wide = 300; const mt = new THREE.Matrix4(), hub = G.deg.indexOf(most), lead = FX.lin(PALE), plates = { key: 'cells', n: 1, all: 1 + n, lone: true, a: 0, dt: 0, name: () => 'one liver cell', what: () => { const c = G.deg[one >= 0 ? one : hub]; return c === 1 ? 'one near neighbour' : c ? `${c} near neighbours` : 'no near neighbour'; }, col: () => lead, at(i, to) { const k = 3 * (i ? i - 1 : one >= 0 ? one : hub), e = m1.elements, x = pos[k], y = pos[k + 1], z = pos[k + 2]; to[0] = e[0] * x + e[4] * y + e[8] * z + e[12]; to[1] = e[1] * x + e[5] * y + e[9] * z + e[13]; to[2] = e[2] * x + e[6] * y + e[10] * z + e[14]; to[3] = 4 * m1.size; } };      // (the names: one cell's, the best joined or the chosen; sets/net_say.js)
    function choose(sel) { if (sel === was) return; was = sel; const i = /^cell:/.test(sel) ? +sel.slice(5) : -1; kept = i >= 0 && i < n ? 1 : 0; one = kept ? i : -1; plates.key = 'cells|' + one; if (!kept) return; for (let k = 0; k < n; k++) pe.at.iAux[4 * k + 2] = k === i ? 255 : 0; const mine = new Set([i]); for (let k = G.off[i]; k < G.off[i + 1]; k++) mine.add(G.to[k]); NETKIT.choose(U, pe, th, k => mine.has(k), k => D.links[3 * idOf[k]] === i || D.links[3 * idOf[k] + 1] === i); U.uNet.value.w = 0; }
    return Object.assign(set, {
      params: { net_cells: 0, net_node: 0, net_link: 0, net_sel: '' }, U, pos, n, pe, th, slide, G, trip: o.TRIP, world0: o.world,
      update(S, t, dt) {
        const a = S.net_cells || 0; if (!L.put(S) || a <= 0) { L.g.visible = false; return; } FX.of(set).uMelt.value = a; choose(S.net_sel || '');
        // (held up: its place in the picture's own units, brought back into the frame it hangs in)
        { const Q = NETSAY.room(), D = NETKIT.seat(), f = (D - STAND.z) / D, k = STAND.wide * Math.min(Q[2] - Q[0], Q[3] - Q[1]) * f / (D0.side * 1.12), up = sm(S.net_node / .55); hold.makeTranslation((Q[0] + Q[2]) / 2 * f, (Q[1] + Q[3]) / 2 * f - .35 * (1 - up), STAND.z).multiply(lean).multiply(size.makeScale(k, k, k)); inn.matrix.copy(own.copy(NETSAY.from(L.g, mt)).invert()).multiply(hold); inn.matrixWorldNeedsUpdate = true; wide = 2 * D / (k * f) / 3; }
        const u = U.uNet.value, h = Math.min(.1, dt || .016), W = wide; u.x = sm((S.net_node - .25) / .75); u.y = S.net_link; u.w += Math.max(-h / .3, Math.min(h / .3, kept - u.w)); u.z = .16;
        // (first the slice comes down and lies, then its cells light up)
        const c = sm(S.net_node / .55); uLie.value.set(1, 90, c, 0); uOn.value = S.net_link; U.uNetB.value.x = Math.pow(W / 300, .45); slide.visible = !!pic; m1 = NETSAY.from(inn, mt); plates.a = a * S.net_link; plates.dt = h; NETSAY.show(plates);
      },
    });
  };
  make.prep = prep; return make;
})();
