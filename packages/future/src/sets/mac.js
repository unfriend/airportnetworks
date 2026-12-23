// A compact computer of 1984: whole, with the map of the first chapter on its screen; then in some 280 pieces in the air, each where it
// left; then the wiring between them as threads of light; then the wiring alone, spread on a ball. Every piece, its light and its poses are made
// offline (models/mac.mjs, data/mac.bin); here one mesh holds them all and a small table says where each is.
//   mac_crt 1      we are at the glass: the computer so large that its picture lies over the net's own; 0: it stands on the floor
//   mac_explode    0 whole, 1 in the air: small things and the back first, then the boards, the tube, last the chips
//   mac_wire       the threads grow from the processor outwards, link by link
//   mac_net        0 to 0.6 the pieces go, their nodes stay and find room; to 1 the nodes on the ball where the next chapter begins
SETS.mac = function (K) {
  const { THREE, clamp, lerp } = K, set = K.newSet('mac'), f = FX.of(set), J = FUTURE_DATA.join, A = n => MODELS.arr('mac', n), I = MODELS.meta('mac'), UN = I.unit, D2 = Math.PI / 180;
  const root = new THREE.Group(); set.group.add(root); const s01 = x => { x = x < 0 ? 0 : x > 1 ? 1 : x; return x * x * (3 - 2 * x); }, step = (a, b, x) => s01((x - a) / (b - a));
  const PC = A('pc'), PN = I.pn, N = PC.length / PN, id = Object.fromEntries(I.names.map((n, i) => [n, i])), ORG = [-8 * UN, -170 * UN, -52 * UN];   // (where the middle of the computer's foot stands in the set)
  // ---- one geometry of all the pieces, those one sees when it is whole first (put together a few pieces a step while the story loads)
  const made = SETS.mac.make(), { GL, shown, order, tab } = made;
  function geo(m) { const g = new THREE.BufferGeometry(); made.AT.forEach(([n, , w], j) => g.setAttribute(n, new THREE.BufferAttribute(m.to[j], w, n !== 'aKind'))); g.setAttribute('aPc', new THREE.BufferAttribute(m.own, 2)); g.setIndex(new THREE.BufferAttribute(m.ix, 1)); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e4); g.userData = { box: [[0, 0, 0], [1, 1, 1]], end: m.end }; return g; }
  const g = geo(made.all), TRI = g.index.count, SKIN = g.userData.end[order.filter(shown).length - 1], FRONT = g.userData.end[order.indexOf(id.bezel)];   // (all of it, what shows when it is whole, the front alone)
  // ---- the table: what never changes (box, print, the light its place leaves), and where it is now (place, size, turn; tone, how much of it is drawn, how free of its neighbours' shade, whether it has left)
  const tex = (d, w, h, F = THREE.RGBAFormat) => { const t = new THREE.DataTexture(d, w, h, F, THREE.FloatType); t.needsUpdate = true; return t; }, still = new Float32Array(16 * N), now = new Float32Array(12 * N);
  for (let i = 0; i < N; i++) { const t = tab(i), X = PN * i; still.set([t[4], t[5], t[6], t[10], t[7], t[8], t[9], 0], 16 * i); still.set(PC.subarray(X + 23, X + 31), 16 * i + 8); }
  const tNow = tex(now, 3, N), U = { uStill: { value: tex(still, 4, N) }, uNow: { value: tNow }, uPrint: { value: MODELS.tex('mac', 'print') } };
  const HEAD = 'varying vec4 vKd; varying float vTn;';
  const MOVE = `ivec2 I0 = ivec2(0, int(aPc.x)); vec4 b0 = texelFetch(uStill, I0, 0), b1 = texelFetch(uStill, I0 + ivec2(1, 0), 0), rc = texelFetch(uStill, I0 + ivec2(2, 0), 0), sh = texelFetch(uStill, I0 + ivec2(3, 0), 0), c0 = texelFetch(uNow, I0, 0), c1 = texelFetch(uNow, I0 + ivec2(1, 0), 0), c2 = texelFetch(uNow, I0 + ivec2(2, 0), 0);
  vec3 pl = (b0.xyz + p * b1.xyz) * c0.w, nl = n; p = c0.xyz + fxTurn(c1, pl); n = fxTurn(c1, n);
  vBake.xy = mix(aBake.zw * sh.zw, aBake.xy * sh.xy, c2.z); vBake.z = 0.0; vCol.rgb *= c2.x; vUv = rc.xy + aUv * rc.zw; vTn = c2.y;
  float kf = aKind.z, into = 1.0; bool deep = kf > 15.5; if (deep) kf -= 16.0;
  if (b0.w != 0.0) { vec3 side = vec3(abs(b0.w) < 1.5, abs(b0.w) > 1.5 && abs(b0.w) < 2.5, abs(b0.w) > 2.5) * sign(b0.w), rim = (b0.xyz + b1.xyz * step(0.0, b0.w)) * c0.w; mat4 W0 = uSI * modelMatrix; into = dot(fxEye() - (W0 * vec4(c0.xyz + fxTurn(c1, rim * abs(side)), 1.0)).xyz, mat3(W0) * fxTurn(c1, side)); if (b0.w > 2.5 && into > 0.0 && c2.w < 0.5 && abs(p.x) < ${(56 * UN).toFixed(4)} && p.y > ${(318 * UN).toFixed(4)} && p.z > ${(-96.3 * UN).toFixed(4)} && dot(fxEye() - (W0 * vec4(0.0, ${(330 * UN).toFixed(4)}, p.z, 1.0)).xyz, mat3(W0) * vec3(0.0, 1.0, 0.0)) < 0.0) p.y = ${(345 * UN).toFixed(4)}; }
  if (deep && (c2.w < 0.5 || into < 0.0)) on = 0.0;
  vKd = vec4(aKind.x / 255.0, mod(kf, 2.0), floor(kf * 0.5) / 7.0, 0.0); if (c0.w <= 0.0) on = 0.0;`;
  // (into: whether one looks into a hollow piece. From in front and below its top the shut case has no trough for the hand: its walls stand edge on
  // to the eye there and would glint through the front)
  const LAST = `{ float gt = mod(aKind.y, 8.0), gs = floor(aKind.y / 8.0) / 31.0; vL = pl * (aKind.w / 255.0 * ${(1 / UN).toFixed(1)}); vec3 an = abs(nl); float ax = an.x > an.y ? (an.x > an.z ? 0.0 : 2.0) : (an.y > an.z ? 1.0 : 2.0); vGx = vec2(ax, gt);
    vec3 h1 = ax < 0.5 ? vec3(0.0, 1.0, 0.0) : ax < 1.5 ? vec3(0.0, 0.0, 1.0) : vec3(1.0, 0.0, 0.0), h2 = ax < 0.5 ? vec3(0.0, 0.0, 1.0) : ax < 1.5 ? vec3(1.0, 0.0, 0.0) : vec3(0.0, 1.0, 0.0);
    vGA = normalize(mat3(uSI) * mat3(modelMatrix) * fxTurn(c1, h1)) * -gs; vGB = normalize(mat3(uSI) * mat3(modelMatrix) * fxTurn(c1, h2)) * -gs; vOn *= vTn; }`;
  // (at the rim of a thin triangle a number between its corners runs on past them: a shade under nought came out as a pixel of pure red or yellow)
  const BODY = 'm.open = clamp(m.open, 0.0, 1.0); m.sun = clamp(m.sun, 0.0, 1.0); m.col = clamp(m.col, 0.0, 1.0); m.metal = vKd.x; m.coat = vKd.z; { vec3 t = texture2D(uPrint, vUv).rgb; m.rough = mix(m.rough, 1.0, vKd.y * (1.0 - t.g) * step(0.2, m.col.g)); m.col *= mix(vec3(1.0), t * t, vKd.y); }' +   // (old plastic: yellowed here and there, rubbed and scuffed a little)
    ' if (vGx.y < 0.5 && vKd.x + vKd.z < 0.01) { vec2 o = vGx.x < 0.5 ? vL.yz : vGx.x < 1.5 ? vL.zx : vL.xy; float y = (textureLod(uGrain, vec3(o * 0.017 + 0.37, 2.0), 4.0).z + 0.5 * textureLod(uGrain, vec3(o.yx * 0.043 + 0.11, 2.0), 3.0).z - 0.75) * 2.6, r = smoothstep(0.30, 0.70, y); m.col *= vec3(1.0 + 0.08 * y, 1.0 + 0.068 * y, 1.0 - 0.06 * max(y, 0.0) + 0.03 * min(y, 0.0)); m.rough += 0.10 * y; m.col = mix(m.col, m.col * 1.10 + 0.006, r); }';
  const TABLES = m => { m.vertexShader = m.vertexShader.replace('void main()', 'attribute vec2 aPc; attribute vec4 aKind; uniform highp sampler2D uStill, uNow;\nvoid main()'); return m; }, mesh = (geo, m) => { const o = new THREE.Mesh(geo, m); o.frustumCulled = false; root.add(o); return o; };
  const all = mesh(g, TABLES(FX.solid(set, { geo: g, grain: { tile: 0, scale: 1, bump: 1, rough: .25 }, coat: 1, uv: true, head: HEAD, fhead: 'uniform sampler2D uPrint;', move: MOVE, last: LAST, body: BODY, uniforms: U }))); all.position.set(...ORG);
  // ---- the glass: dark and polished, and the picture on it: 512 by 342 square dots. Drawings of the turning map, black on paper; behind them (layers SF and SF + 1) the
  // middle one light on dark, and in tones. The picture of the tube is lit from edge to edge at every moment: its desk, menu and window stand round the map from the first
  const [SW, SH, SF, SK, SX, SY] = I.screen, WIN = I.win, dots = made.dots;
  const pic = new THREE.DataArrayTexture(dots, SW, SH, SF + 2); pic.format = THREE.RedFormat; pic.type = THREE.UnsignedByteType; pic.minFilter = THREE.LinearMipmapLinearFilter; pic.magFilter = THREE.LinearFilter; pic.generateMipmaps = true; pic.anisotropy = 4; pic.unpackAlignment = 1; pic.needsUpdate = true;
  const MM = .344, MID = (SF - 1) / 2, uScr = { value: new THREE.Vector4(MID, MID, 1, 1) }, uTube = { value: new THREE.Vector4(1, 1, 1, 0) }, uInk = { value: new THREE.Vector4(1, 0, 1, 0) }, uDim = { value: new THREE.Vector3(...FX.back('#12151f')) };
  // (uScr: the drawing before, the one now, how far down it is drawn, how bright; uTube: how wide and high the picture is, its light as it falls together, how far the window has turned from light on dark to black on paper;
  // uInk: from tones to dots, how much we are at the glass, how much of the map is there while the first chapter's own still stands before it; uDim: the dark that map stood in)
  const gg = geo(made.glass), glass = mesh(gg, TABLES(FX.solid(set, { geo: gg, grain: { tile: 0, scale: 1, bump: 1, rough: 0 }, coat: 1, uv: true, head: HEAD, fhead: 'uniform highp sampler2DArray uPic; uniform vec4 uScr, uTube, uInk; uniform vec3 uDim;', move: MOVE, last: LAST, uniforms: { ...U, uPic: { value: pic }, uScr, uTube, uInk, uDim },
    body: `{ vec2 q = vec2((vUv.x - 0.5) * 236.0, (vUv.y - 0.5) * 178.0) / ${MM}, c = q / max(uTube.xy, vec2(1e-3)) + vec2(${SW / 2}.0, ${SH / 2}.0), w = fwidth(q), h = fwidth(c), gx = dFdx(c) / vec2(${SW}.0, ${SH}.0), gy = dFdy(c) / vec2(${SW}.0, ${SH}.0);
      m.col = vec3(0.021, 0.020, 0.018); m.rough = 0.26; m.metal = 0.0; m.coat = 0.0; m.open *= 0.62 * (1.0 - 0.94 * uInk.y); m.sun *= 1.0 - uInk.y; { float rim = smoothstep(2.0, -18.0, length(max(abs(q - vec2(1.5, 0.0)) - vec2(206.0, 131.0), 0.0)) - 61.0); m.open *= rim; m.sun *= rim; } vec2 edge = smoothstep(vec2(0.0), w + 0.6, vec2(${SW / 2}.0, ${SH / 2}.0) * uTube.xy - abs(q)); float inside = edge.x * edge.y; m.col = mix(m.col * 0.3, m.col, inside);
      if (uScr.w * inside > 0.001) { vec2 k = floor(c - 0.5), r = clamp((c - 0.5 - k - 0.5) / max(h * 0.9, vec2(mix(0.8, 0.08, uInk.x))) + 0.5, 0.0, 1.0), uv = (k + 0.5 + mix(c - 0.5 - k, r, step(max(h.x, h.y), 1.0))) / vec2(${SW}.0, ${SH}.0), hh = max(h, vec2(0.05));
        vec2 in0 = clamp((c - vec2(${WIN[0] + 1}.0, ${WIN[1] + WIN[4] + 1}.0)) / hh + 0.5, 0.0, 1.0) * clamp((vec2(${WIN[2]}.0, ${WIN[3]}.0) - c) / hh + 0.5, 0.0, 1.0); float win = in0.x * in0.y, u = uTube.w, v = 0.0, ink = 0.0;
        if (u > 0.0) v = ink = textureGrad(uPic, vec3(uv, uv.y < uScr.z ? uScr.y : uScr.x), gx, gy).r;
        if (u < 1.0) { v = textureGrad(uPic, vec3(uv, ${SF}.0), gx, gy).r; if (uInk.x < 1.0) { float t = textureGrad(uPic, vec3(uv, ${SF + 1}.0), gx, gy).r; v = mix(t * t * mix(1.35, 0.82, win), v, uInk.x); } v *= mix(1.0, uInk.z, win * step(c.x, 420.0)); }
        // (the ground lights up under the map, the map's own dots go out one here, one there: at no moment is it lost, nor the picture lit in one part only)
        float here = 0.6 * fract(sin(dot(floor(c), vec2(12.9898, 78.233))) * 43758.5453), turned = mix(smoothstep(here, here + 0.4, u), smoothstep(0.0, 1.0, u), smoothstep(0.6, 1.4, h.y)), ground = u * u * (3.0 - 2.0 * u);
        v = mix(v, ground + (1.0 - turned - ground) * mix(v, ink, turned), win * step(0.0001, u));
        float line = 1.0 - 0.46 * smoothstep(0.4, 0.12, h.y) * uInk.x * (0.5 - 0.5 * cos(6.2832 * c.y + 3.1416)), fall = 1.0 - 0.16 * dot(q, q) / 70000.0;
        m.emi = vec3(0.60, 0.745, 0.87) * (inside * uScr.w * uTube.z * fall * (0.012 * (1.0 - uInk.y) + v * line)) + uDim * (inside * uInk.y); } }` }))); glass.position.copy(all.position);
  // ---- the poses. A piece follows its way out, turns aside, passes its place a little and comes back; then it drifts
  const P0 = new Float32Array(3 * N), Q0 = new Float32Array(4 * N), _a = [0, 0, 0], _q = [0, 0, 0, 1], seed = new Float32Array(N);
  for (let i = 0; i < N; i++) seed[i] = (i * .618034) % 1; seed[GL] = seed[id.tube];
  const over = x => { const s = s01(x), b = s - 1; return 1 + 1.75 * b * b * b + .75 * b * b; };   // (from 0 to 1, by 1.03)
  function pose(e, t) {
    const drift = step(.55, 1, e), open = step(.34, .6, e);   // (once the case is off, light comes in)
    for (let i = 0; i < N; i++) {
      const X = PN * i, x = clamp((e - PC[X + 17]) / (PC[X + 18] - PC[X + 17]), 0, 1), par = PC[X + 19], h = PC[X + 33], out = s01(x * 1.7), w = x > h ? over((x - h) / (1 - h)) : 0, Y = 12 * i; let s = 0, k;
      for (k = 0; k < 3; k++) _a[k] = PC[X + k] + PC[X + 14 + k] * out + (PC[X + 7 + k] - PC[X + k] - PC[X + 14 + k]) * w;
      for (k = 0; k < 4; k++) { _q[k] = PC[X + 3 + k] + (PC[X + 10 + k] - PC[X + 3 + k]) * w; s += _q[k] * _q[k]; } s = 1 / Math.sqrt(s); for (k = 0; k < 4; k++) _q[k] *= s;
      if (drift > 0) { const u = 6.2832 * seed[i], a = drift * (par >= 0 ? .0028 : .0085), r = drift * (par >= 0 ? .012 : .02); _a[1] += a * Math.sin(t * .42 + u); _a[0] += a * .5 * Math.sin(t * .31 + 2 * u); const qx = r * Math.sin(t * .27 + 3 * u) * .5, qy = r * Math.sin(t * .23 + u) * .5, bx = _q[0], by = _q[1], bz = _q[2], bw = _q[3]; _q[0] = bx + qx * bw + qy * bz; _q[1] = by - qx * bz + qy * bw; _q[2] = bz + qx * by - qy * bx; _q[3] = bw - qx * bx - qy * by; }
      const P = 3 * i, Z = 4 * i;
      if (par >= 0) {
        const j = 4 * par, a = Q0[j], b = Q0[j + 1], c = Q0[j + 2], d = Q0[j + 3], u = 2 * (b * _a[2] - c * _a[1]), v = 2 * (c * _a[0] - a * _a[2]), r = 2 * (a * _a[1] - b * _a[0]);
        P0[P] = P0[3 * par] + _a[0] + d * u + b * r - c * v; P0[P + 1] = P0[3 * par + 1] + _a[1] + d * v + c * u - a * r; P0[P + 2] = P0[3 * par + 2] + _a[2] + d * r + a * v - b * u;
        const bx = _q[0], by = _q[1], bz = _q[2], bw = _q[3]; Q0[Z] = d * bx + a * bw + b * bz - c * by; Q0[Z + 1] = d * by - a * bz + b * bw + c * bx; Q0[Z + 2] = d * bz + a * by - b * bx + c * bw; Q0[Z + 3] = d * bw - a * bx - b * by - c * bz;
      } else { P0[P] = _a[0]; P0[P + 1] = _a[1]; P0[P + 2] = _a[2]; Q0[Z] = _q[0]; Q0[Z + 1] = _q[1]; Q0[Z + 2] = _q[2]; Q0[Z + 3] = _q[3]; }
      now[Y + 10] = Math.max(open, w > 1 ? 1 : w); now[Y + 11] = e >= PC[X + 17] && e > 0 ? 1 : 0;   // (until it starts, the inside of a hollow piece is not drawn)
    }
  }
  // it lets go: every piece is drawn along to a part of the wiring near it and is gone when it gets there, whole and lit to the last; the outermost first, the chips
  // and parts that are knots of the wiring themselves at the end, each into its own
  function settle(net, rest) {
    for (let i = 0; i < N; i++) {
      const X = PN * i, P = 3 * i, Z = 4 * i, Y = 12 * i; let x = P0[P], y = P0[P + 1], z = P0[P + 2], a = Q0[Z], b = Q0[Z + 1], c = Q0[Z + 2], d = Q0[Z + 3], size = PC[X + 20];
      if (net > 0) {
        const v = clamp((net - PC[X + 37]) / PC[X + 38], 0, 1);
        if (v >= 1) size = 0; else if (v > 0) {
          const k = s01(v), far = Math.pow(k, 1.7), n = 8 * PC[X + 36], h = (.5 + .6 * seed[i]) * k, s = Math.sin(h), e = Math.cos(h), u = 6.2832 * seed[i], ax = s * Math.sin(u) * .8, ay = s * .6, az = s * Math.cos(u) * .8, bow = Math.sin(Math.PI * far) * .05;
          x += (node[n] - ORG[0] - x) * far; y += (node[n + 1] - ORG[1] - y) * far + bow; z += (node[n + 2] - ORG[2] - z) * far; size *= 1 - k * (1 - .12 * (1 - k));
          const A = e * a + ax * d + ay * c - az * b, B = e * b - ax * c + ay * d + az * a, C = e * c + ax * b - ay * a + az * d, E = e * d - ax * a - ay * b - az * c; a = A; b = B; c = C; d = E;
        }
      }
      now[Y] = x; now[Y + 1] = y; now[Y + 2] = z; now[Y + 3] = size; now[Y + 4] = a; now[Y + 5] = b; now[Y + 6] = c; now[Y + 7] = d; now[Y + 8] = PC[X + 21]; now[Y + 9] = i === id.bezel || i === GL ? 1 : rest;
    }
    tNow.needsUpdate = true;
  }
  // ---- the floor, with the shade of what stands on it
  const [fn, fw, fz] = I.floor, FS = A('floor'), G2 = (p, r, k) => FS[3 * (r * fn + p) + k] / 255, shade = (x, z, k) => { const u = clamp(((x - ORG[0]) / (fw * UN) + .5) * (fn - 1), 0, fn - 1.001), w = clamp((((z - ORG[2]) / UN - fz) / fw + .5) * (fn - 1), 0, fn - 1.001), i = Math.floor(u), j = Math.floor(w), a = u - i, b = w - j; return (G2(i, j, k) * (1 - a) + G2(i + 1, j, k) * a) * (1 - b) + (G2(i, j + 1, k) * (1 - a) + G2(i + 1, j + 1, k) * a) * b; };
  const uLift = { value: new THREE.Vector3(1, 1, 0) };   // (how strong the shade is, how much of the floor is there, how soft the shade has grown)
  const floor = FX.floor(set, { r: 2.3, y: ORG[1], col: '#3b4648', rough: .5, gloss: .8, rings: 42, sectors: 84, shade: (x, z) => [shade(x, z, 0), shade(x, z, 1)], uniforms: { uLift }, head: 'uniform vec3 uLift;', last: 'vBake.xy = mix(vec2(1.0), mix(vBake.xy, vec2(aSh.w), uLift.z), uLift.x); vBake.z *= uLift.y;' }); root.add(floor); const FY = floor.position.y;
  { const g = floor.geometry.attributes, p = g.position, a = g.aSh.array; for (let i = 0; i < p.count; i++) a[4 * i + 3] = Math.round(255 * shade(p.getX(i), p.getZ(i), 2)); }
  // ---- the wiring: nodes in a table, threads bent in their shader between them
  const W = I.wiring, NN = W.names.length, NL = W.links.length, SEG = 10, node = new Float32Array(8 * NN), tNode = tex(node, 2, NN), HUE = ['#ffa544', '#ffb866', '#ff9c3a', '#ffd296', '#ff7f3c', '#8fc4ea', '#8fc4ea', '#8fc4ea', '#ffd296', '#ee5a34'].map(c => FX.lin(c).map(v => Math.round(255 * Math.sqrt(v)))), FAR = Math.max(...W.dist), start = i => { const y = 1 - 2 * (i + .5) / W.slots, a = i * 2.39996, q = Math.sqrt(1 - y * y); return [J.ball * q * Math.cos(a), J.ball * y, J.ball * q * Math.sin(a)]; }, goal = W.goes.map(start), seen = new Array(NN).fill(0);
  const uWire = { value: new THREE.Vector4(0, 0, 0, 0) };   // (x: how far the light has come, in links from the processor; y: how much the threads turn to one colour; z: how round their arcs)
  const threads = FX.links(set, NL * SEG, { minPx: .75, light: .82, pulse: [.34, 1, 90, 3], uniforms: { uNode: { value: tNode }, uWire }, head: 'uniform highp sampler2D uNode; uniform vec4 uWire;',
    move: `ivec2 ia = ivec2(0, int(iA.x)), ib = ivec2(0, int(iB.x)); vec4 a0 = texelFetch(uNode, ia, 0), a1 = texelFetch(uNode, ia + ivec2(1, 0), 0), z0 = texelFetch(uNode, ib, 0), z1 = texelFetch(uNode, ib + ivec2(1, 0), 0); float len = distance(a0.xyz, z0.xyz), bow = (min(len, 0.9) * (0.30 + 0.10 * iB.y) + 0.015) * (1.0 - 0.55 * uWire.z * (1.0 - uWire.y));
      vec3 c1 = a0.xyz + a1.xyz * bow, c2 = z0.xyz + z1.xyz * bow; float go = clamp(uWire.x - iA.y, 0.0, 1.0), sA = s2.x, sB = min(s2.y, go); if (go <= sA) light = 0.0; s2 = vec2(sA, sB);
      { float u = sA, v = 1.0 - u; A = v * v * v * a0.xyz + 3.0 * v * v * u * c1 + 3.0 * v * u * u * c2 + u * u * u * z0.xyz; Ta = v * v * (c1 - a0.xyz) + 2.0 * v * u * (c2 - c1) + u * u * (z0.xyz - c2); }
      { float u = sB, v = 1.0 - u; B = v * v * v * a0.xyz + 3.0 * v * v * u * c1 + 3.0 * v * u * u * c2 + u * u * u * z0.xyz; Tb = v * v * (c1 - a0.xyz) + 2.0 * v * u * (c2 - c1) + u * u * (z0.xyz - c2); }
      col = mix(col, vec3(1.0, 0.42, 0.085), uWire.y); w2 = vec2(uWire.w); light *= mix(0.42, 1.0, uWire.z) * (0.55 + 0.45 * smoothstep(0.0, 0.08, go)) * (1.0 + 2.2 * smoothstep(0.10, 0.0, go - k) * step(go, 0.999));` });
  { const q = threads.at; W.links.forEach(([a, b, c, d], i) => { for (let k = 0; k < SEG; k++) { const j = 4 * (i * SEG + k), s = (i * .618034) % 1; q.iA[j] = a; q.iA[j + 1] = d; q.iB[j] = b; q.iB[j + 1] = 2 * s - 1; q.iCol.set([...HUE[c], 235], j); q.iAux.set([Math.round(255 * k / SEG), Math.round(255 * (k + 1) / SEG), Math.round(255 * s), 0], j); } }); threads.sent(); } root.add(threads);
  const beads = FX.beads(set, NN, { rough: .35, glow: 1.6, minPx: .8 }), halo = FX.glow(set, NN + 1, { light: 1, fall: 9 });   // (the first soft light is the screen's, the others the nodes')
  root.add(beads, halo);
  const WEB = [255, 214, 150], own = (() => { const n = W.names.map(() => new Array(10).fill(0)); W.links.forEach(([a, b, g]) => { n[a][g]++; if (b !== a) n[b][g]++; }); return n.map(k => HUE[k.indexOf(Math.max(...k))]); })(); for (let i = 0; i < NN; i++) halo.at.iCol.set([...own[i], 0], 4 * i + 4); halo.at.iPos.set([0, 0, 0, 0]); halo.at.iCol.set([150, 190, 235, 0]);
  const _v = [0, 0, 0], turn = (p, v) => { const a = Q0[4 * p], b = Q0[4 * p + 1], c = Q0[4 * p + 2], d = Q0[4 * p + 3], x = v[0], y = v[1], z = v[2], u = 2 * (b * z - c * y), r = 2 * (c * x - a * z), s = 2 * (a * y - b * x); _v[0] = x + d * u + b * s - c * r; _v[1] = y + d * r + c * u - a * s; _v[2] = z + d * s + a * r - b * u; };
  function wire(wi, net, t) {
    const rest = step(.08, .47, net), ball = step(.6, 1, net), front = wi * (FAR + 1.02);
    for (let i = 0; i < NN; i++) {
      const p = W.piece[i], o = W.off[i], Y = 8 * i, R = W.rest[i], g = goal[i], born = step(.3, 1, (net - PC[PN * p + 37]) / PC[PN * p + 38]);   // (born: the part itself is gone, and what is left of it is its knot)
      turn(p, o); const x = P0[3 * p] + _v[0] + ORG[0], y = P0[3 * p + 1] + _v[1] + ORG[1], z = P0[3 * p + 2] + _v[2] + ORG[2]; turn(p, W.up[i] || UP); const lift = .012 + .02 * rest, sway = rest * (1 - ball) * .012, u = 6.2832 * ((i * .7548) % 1);
      const hx = lerp(x + _v[0] * lift, R[0] + sway * Math.sin(t * .4 + u), rest), hy = lerp(y + _v[1] * lift, R[1] + sway * Math.sin(t * .33 + 2 * u), rest), hz = lerp(z + _v[2] * lift, R[2], rest); let X = lerp(hx, g[0], ball), Yy = lerp(hy, g[1], ball), Z = lerp(hz, g[2], ball);
      if (ball > 0) { const l = Math.hypot(X, Yy, Z) || 1, w = lerp(lerp(Math.hypot(hx, hy, hz), J.ball, ball), l, 1 - ball) / l; X *= w; Yy *= w; Z *= w; }
      const l = Math.hypot(X, Yy, Z) || 1, m = .35 * rest + .65 * ball; let nx = lerp(_v[0], X / l, m), ny = lerp(_v[1], Yy / l, m), nz = lerp(_v[2], Z / l, m); const q = W.dist[i], lit = clamp((front - q + .12) * 6, 0, 1);
      node[Y] = X; node[Y + 1] = Yy; node[Y + 2] = Z; node[Y + 4] = nx; node[Y + 5] = ny; node[Y + 6] = nz;
      const r = lerp(lerp(.0048, .0098 + .0036 * Math.sqrt(W.deg[i]), born), .0224, ball) * lit, H = 4 * i + 4; halo.at.iPos[H] = X; halo.at.iPos[H + 1] = Yy; halo.at.iPos[H + 2] = Z; halo.at.iPos[H + 3] = r * 4.2; halo.at.iCol[H + 3] = Math.round(lit * lerp(30, 74, born) * (1 - ball)); { const C = beads.at.iCol, o = own[i], h = 4 * i; for (let k = 0; k < 3; k++) C[h + k] = Math.round(lerp(o[k] * .72 + 60, WEB[k], ball)); C[h + 3] = Math.round(lerp(lerp(150, 230, born), 255, ball)); } beads.at.iPos[4 * i] = X; beads.at.iPos[4 * i + 1] = Yy; beads.at.iPos[4 * i + 2] = Z; beads.at.iPos[4 * i + 3] = r;
    }
    tNode.needsUpdate = true; beads.geometry.attributes.iPos.needsUpdate = true; beads.geometry.attributes.iCol.needsUpdate = true; uWire.value.set(front, ball, rest, lerp(.0014, .0021, rest));
  }
  const UP = [0, 0, 1], NEAR = .974;   // (nearer than this only the front is drawn, while the map of the first chapter is still there; then the rest comes out of the dark)
  // ---- the place of the glass: the picture's own middle of the map, and how large the computer must be for it to lie on the net's
  const GX = PN * GL, gp = PC.subarray(GX, GX + 3), tb = PC.subarray(PN * id.tube, PN * id.tube + 7), TL = -5 * D2, gy = (SH / 2 - SY) * MM * UN, G = [tb[0] + ORG[0], tb[1] + gy * Math.cos(TL) + ORG[1], tb[2] + gy * Math.sin(TL) + ORG[2]], BACK = 1.12, S1 = (1 + BACK / 3.9) / (SK * MM * UN), e3 = 3 * D2, G1 = [0, -BACK * Math.sin(e3), -BACK * Math.cos(e3)], _r = new THREE.Vector3(), _x = new THREE.Vector3(1, 0, 0);
  function zoom(c, e) { const s = Math.exp(Math.log(S1) * c) * (1 + .08 * e), a = 2 * D2 * c; root.scale.setScalar(s); root.quaternion.setFromAxisAngle(_x, a); _r.set(...G).multiplyScalar(s).applyQuaternion(root.quaternion); root.position.set(lerp(G[0], G1[0], c) - _r.x, lerp(G[1], G1[1], c) - _r.y, lerp(G[2], G1[2], c) - _r.z); root.updateMatrix(); }
  const at3 = (n, o = [0, 0, 0]) => () => { const i = id[n]; _r.set(P0[3 * i] + ORG[0] + o[0], P0[3 * i + 1] + ORG[1] + o[1], P0[3 * i + 2] + ORG[2] + o[2]).applyMatrix4(root.matrix); return [_r.x, _r.y, _r.z]; }, atN = n => { const i = W.names.indexOf(n); return () => { _r.set(node[8 * i], node[8 * i + 1], node[8 * i + 2]).applyMatrix4(root.matrix); return [_r.x, _r.y, _r.z]; }; };
  pose(0, 0); wire(0, 0, 0); settle(0, 1); zoom(0, 0);
  return Object.assign(set, {
    mood: { top: '#141a20', low: '#0a0c0e', pool: '#33434a', size: 0.95, up: 0.05 },
    params: { mac_crt: 0, mac_explode: 0, mac_wire: 0, mac_net: 0 },
    update(S, t) {
      const e = S.mac_explode, wi = S.mac_wire, net = S.mac_net, c = s01(S.mac_crt), rest = step(NEAR, .86, S.mac_crt); zoom(c, step(.1, 1, e) * (1 - step(.2, .6, net))); pose(e, t);
      const parts = net < .53; all.visible = parts; g.setDrawRange(0, e > 0 ? TRI : rest > 0 ? SKIN : FRONT); glass.visible = parts; floor.visible = e < .36 && rest > 0; floor.position.y = FY - .5 * step(.02, .36, e); uLift.value.set(rest * (1 - step(.02, .24, e)), rest * (1 - step(.08, .36, e)), step(0, .12, e));
      { const dim = step(0, .6, wi); f.gain(1.14 - .44 * dim, 1.06 - .42 * dim, 1 - .25 * dim, 1); }
      // at the glass it is light on dark, as the map itself was, in its tones; as the map goes the tones become dots, and once we see the whole of the glass the ground lights up: black on paper.
      // The picture: a new drawing every half second or so, written from the top down; none but the middle one before. Then the tube goes out
      const crt = S.mac_crt, amp = MID * step(.72, .45, crt), beat = t * 1.7, n = Math.floor(beat), off = e / .07; uScr.value.set(Math.round(MID + amp * Math.sin((n - 1) * .24)), Math.round(MID + amp * Math.sin(n * .24)), Math.min(1, (beat - n) * 2.2), off < 1 ? 1.25 * lerp(.74, 1, step(.9, .8, crt)) : 0);
      uTube.value.set(1 - .985 * step(.42, .8, off), 1 - .988 * step(0, .45, off), (1 + 2.4 * step(.1, .5, off)) * (1 - step(.7, 1, off)), clamp((.84 - crt) / .12, 0, 1)); uInk.value.set(step(1, .945, crt), step(.80, 1, crt), S.mac_a === undefined ? 1 : step(.4, 1, S.mac_a), 0);
      { const h = halo.at; h.iPos[0] = P0[3 * GL] + ORG[0]; h.iPos[1] = P0[3 * GL + 1] + ORG[1]; h.iPos[2] = P0[3 * GL + 2] + ORG[2] + .02; h.iPos[3] = .34; h.iCol[3] = Math.round(26 * (1 - step(0, 1, off)) * (1 - c)); }
      const on = wi > .001; threads.visible = beads.visible = on; if (on || net > 0) wire(wi, net, t); settle(net, rest); halo.visible = on || halo.at.iCol[3] > 0; halo.geometry.instanceCount = on ? NN + 1 : 1; if (halo.visible) halo.sent();
    },
    anchors: { screen: at3('glass'), board: at3('logic'), screws: at3('s1_1'), wires: at3('yoke'), chip: atN('CPU'), tube: at3('tube', [0, 0, -.1]), net: [0, 0, 0] },
    labels: [],
    cam: { default: [32, 13, 3.15, -0.19, -0.15, 0.225], screen: [0, 3, 3.9, 0, 0, 0], computer: [32, 13, 3.15, -0.19, -0.15, 0.225], apart: [14, 14, 5.9, -0.47, -0.36, 0.20], wiring: [-8, 10, 5.8, -0.35, -0.35, 0.07], network: [-12, 10, 4.1, 0, 0, 0] },
    controls: [{ key: 'view', label: T('ctl.view'), options: [['computer', T('mac.v.computer')], ['screen', T('mac.v.screen')], ['apart', T('mac.v.apart')], ['wiring', T('mac.v.wiring')], ['network', T('mac.v.network')]] }],
    explore: c => { const k = ['computer', 'apart', 'wiring', 'network'].indexOf(c.view); return { mac_crt: c.view === 'screen' ? .5 : 0, mac_explode: k >= 1 ? 1 : 0, mac_wire: k >= 2 ? 1 : 0, mac_net: k === 3 ? 0.6 : 0 }; },
    api: () => ({ nodes: NN, ball: i => goal[i] }),
  });
};
// what is put together from the file before the set is built: all the pieces in one list of points, the glass by itself, the screen's dots a byte each
(() => {
  let made = null, job = null;
  const AT = [['position', 'vp', 3, Uint16Array], ['aN', 'vn', 2, Int16Array], ['aCol', 'vc', 4, Uint8Array], ['aBake', 'vb', 4, Uint8Array], ['aUv', 'vu', 2, Uint16Array], ['aKind', 'vk', 4, Uint8Array]];
  const parts = () => { const I = MODELS.meta('mac'), PC = MODELS.arr('mac', 'pc'), PN = I.pn, id = n => I.names.indexOf(n), skin = new Set(I.skin); return { N: PC.length / PN, front: id('bezel'), GL: id('glass'), AT, shown: i => +skin.has(I.names[i]), tab: i => I.table[PC[PN * i + 31]] }; };
  function* go() {
    const A = n => MODELS.arr('mac', n), I = MODELS.meta('mac'), { N, GL, front, shown, tab } = parts();
    const order = Array.from({ length: N }, (_, i) => i).sort((a, b) => shown(b) - shown(a) || (b === front) - (a === front) || a - b).filter(i => i !== GL), FROM = A('ix');
    const SRC = AT.map(([, k]) => A(k));
    function* merge(list) {
      let nv = 0, ni = 0, v = 0, q = 0, n = 0; for (const i of list) { nv += tab(i)[1]; ni += tab(i)[3]; } const own = new Uint16Array(2 * nv), ix = new Uint32Array(ni), to = AT.map(([, , w, C]) => new C(nv * w)), end = []; yield;
      for (const i of list) { const t = tab(i); for (let j = 0; j < AT.length; j++) { const w = AT[j][2]; to[j].set(SRC[j].subarray(t[0] * w, (t[0] + t[1]) * w), v * w); } for (let k = 0; k < t[1]; k++) own[2 * (v + k)] = i; for (let k = 0; k < t[3]; k++) ix[q + k] = FROM[t[2] + k] + v; v += t[1]; q += t[3]; end.push(q); if ((n += t[3]) > 3e4) { n = 0; yield; } }
      return { own, ix, to, end };
    }
    const all = yield* merge(order), glass = yield* merge([GL]), [w, h, f] = I.screen, bits = A('screens'), one = w * h, dots = new Uint8Array(one * (f + 2)); yield; dots.set(A('tone'), one * (f + 1));
    for (let k = 0; k <= f; k++) { for (let i = k * one, e = i + one; i < e; i++) dots[i] = bits[i >> 3] >> (7 - (i & 7)) & 1 ? 255 : 0; yield; }
    return { order, all, glass, dots };
  }
  const step = ms => { const end = performance.now() + ms; job = job || MODELS.away('mac/all', go)(); while (!made) { const r = job.next(); if (r.done) { made = r.value; job = null; } else if (performance.now() > end) return false; } return true; };
  SETS.mac.make = () => { step(1e9); return Object.assign(made, parts()); };
  SETS.mac.prep = ms => MODELS.prep('mac', ms) && step(Math.max(4, ms || 8));
})();
