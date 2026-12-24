// Heart: another place, another light: the short, branched cells of the heart's wall, beating together; out of the wall through steps cut into it, and there is the whole heart; opened by a cut that sweeps through it,
// in slow beats beside the lines it had at rest; closed again and seen from its tip as it wrings itself out; a round window with the engine of the chapter before; and home beside the arm.
// The shape is one healthy heart from a scan (Rodero et al.); what was added to it, and what is only drawn: notes/heart.md. The model: models/heart.py, models/heart.mjs.
// Everything that belongs to the heart (muscle, fat, vessels, valves, cords, the cut face, the marks) moves by one field, so nothing slides on anything else:
//   p(t) = turn about the long axis by twist * K [ p + squeeze * U ] + atria * A        U, K, A: the field at p (SETS.heart.prep looks it up for every point, once)
// Lengths: the heart in millimetres in a frame of its own (x to the right heart, y out of the cut face, z from the tip to the base), its cells in thousandths of them.
SETS.heart = function (K) {
  const { THREE, clamp, lerp } = K, set = K.newSet('heart'), fx = FX.of(set), M = MUSCLE_DATA, J = M.join, ST = J.stripes, G = SETS.heart.got, D = MODELS.meta('heart'), W = D.view, F0 = D.focus, PIT = SETS.heart.pit;
  const s01 = x => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); }, V3 = a => new THREE.Vector3(a[0], a[1], a[2]);
  const root = new THREE.Group(), hrt = new THREE.Group(), tis = new THREE.Group(); set.group.add(root, tis); root.add(hrt); hrt.matrixAutoUpdate = tis.matrixAutoUpdate = false;
  const pic = (n, one) => { const t = MODELS.tex('heart', n); if (one) t.format = THREE.RedFormat; t.anisotropy = 8; return t; };
  // ---- how it moves: uB: squeeze, twist, atria, the great vessels' swell; uV: how far the valves between the rooms stand open, and those to the great vessels. uCut: how far out of the middle the cut stands (past 106: none).
  // uPit: the opening in the wall at the place F: half its length and breadth, its corners, and whether there is one. uK: relief, size, how near we are to the wall, light. uPort: in a room only what is before you is there
  const val_ = v => ({ value: v }), uB = val_(new THREE.Vector4()), uV = val_(new THREE.Vector2()), uCut = val_(199), uPit = val_(new THREE.Vector4()), uK = val_(new THREE.Vector4(0, 1, 0, 0)), uShow = val_(1), uE1 = val_(new THREE.Vector3(1, 0, 0)), uE2 = val_(new THREE.Vector3(0, 1, 0)), uE3 = val_(1), uPort = val_(0);
  const REST = `position * ${D.q.toFixed(4)} + vec3(${D.p0.map(x => x.toFixed(3)).join(', ')})`;
  const HEAD = `#ifdef attribute
attribute vec4 aU, aA, aNN, aBk; uniform vec4 uB; uniform vec2 uV; uniform vec3 uF, uAl, uAc, uOu;
#ifdef VALVE
attribute vec4 aD;
#endif
void beat(inout vec3 p, inout vec3 n, float open) {
  vec3 r = ${REST}; n = normalize(mix(fxOct(aNN.xy), fxOct(aNN.zw), open));
  p = r + aU.xyz * (uB.x / 500.0);
#ifdef VALVE
  p += aD.xyz * (open / 500.0);
#endif
  float w = -aU.w * uB.y / 1000.0, c = cos(w), s = sin(w); mat2 T = mat2(c, s, -s, c); p.xy = T * p.xy; n.xy = T * n.xy; p += aA.xyz * (uB.z / 1000.0);
}
#endif
uniform float uPort; varying vec4 vR, vW;
`, PORT = 'vOn *= uShow * (1.0 - uPort * uAR * max(smoothstep(1.7, 2.3, length(vP.xy)), smoothstep(1.3, 1.8, vP.z)));';
  const RBOX = 'uniform vec4 uPit, uK; uniform float uCut;\nfloat rbox(vec2 q, vec3 b) { vec2 d = abs(q) - b.xy + b.z; return length(max(d, 0.0)) + min(max(d.x, d.y), 0.0) - b.z; }\n';
  // the surfaces: colour, and the relief that is finer than the mesh (a picture of heights, its slope taken from pixel to pixel)
  const SKIN = `uniform sampler2D tCol, tHgt;
vec3 relief(vec3 N, vec2 uv, float up, out float h0) { vec2 a = dFdx(uv), b = dFdy(uv); h0 = texture2D(tHgt, uv).r; float hx = texture2D(tHgt, uv + a).r - h0, hy = texture2D(tHgt, uv + b).r - h0; vec3 x = dFdx(vP), y = dFdy(vP), r1 = cross(y, N), r2 = cross(N, x); float d = dot(x, r1); return normalize(abs(d) * N - sign(d) * up * (hx * r1 + hy * r2)); }
`;
  const al = V3(F0.along).normalize(), ou = V3(F0.out).normalize(); al.addScaledVector(ou, -al.dot(ou)).normalize(); const ac = new THREE.Vector3().crossVectors(ou, al), F = V3(F0.at), FP = F.clone().addScaledVector(ou, -PIT.deep[PIT.deep.length - 1]);
  const U = (col, hgt) => ({ uB, uV, uK, uCut, uPit, uShow, uPort, tCol: { value: col }, tHgt: { value: hgt }, uF: { value: F }, uAl: { value: al }, uAc: { value: ac }, uOu: { value: ou } }), add = (g, m, to) => { const e = new THREE.Mesh(g, m); e.frustumCulled = false; (to || hrt).add(e); return e; };
  const WET = `
  { float h0; vec3 N = normalize(vN); vec3 t = texture2D(tCol, vUv).rgb; float fp = length(fwidth(vUv)) * 1448.0; m.n = relief(N, vUv, uK.x * smoothstep(0.08, 0.42, fp), h0);
    float pale = smoothstep(0.50, 0.74, t.g / max(t.r, 0.01)), meat = 1.0 - pale, blood = 1.0 - smoothstep(0.10, 0.22, t.r); m.col = t * t; m.open *= 1.0 - 0.8 * blood; m.coat *= (1.0 - blood) * smoothstep(0.10, 0.75, m.open);
    m.rough = mix(0.46, 0.50, pale) + 0.4 * blood + 0.10 * smoothstep(0.8, 3.0, fp); m.wrap = mix(0.10, 0.30, pale); m.coat *= mix(1.0, 0.55, pale);
    { vec3 R = reflect(-V, m.n); float e = 1.0 - clamp(dot(m.n, V), 0.0, 1.0), wet = (0.35 + 0.65 * meat) * m.sun * (1.0 - blood) * smoothstep(3.2, 0.6, fp); float g1 = exp2(-420.0 * (1.0 - dot(R, uKey))), g2 = exp2(-700.0 * (1.0 - dot(R, normalize(vec3(0.30, 0.80, 0.52))))); m.emi += vec3(1.0, 0.97, 0.92) * ((g1 * 2.2 + g2 * 1.3) * wet * (0.5 + 2.0 * e * e)); }
    m.emi += uTint * (pow(1.0 - clamp(dot(m.n, V), 0.0, 1.0), 3.0) * m.open);
    MORE
  }`;
  // the floor of the steps from close by, a thousand times enlarged: one picture round the place we come out of, the angle across and the logarithm of the distance down, so that it is as fine at every size
  // (models/heart.py, stage s18): the chains of cells go on in it from where the cells themselves end. It is lit beforehand. px: a pixel's width there, in mm. And the weave of the other sheets, a tile of bundles, 7 mm across
  const Z = D.zoom, uDeep = val_(pic('deep')), uWeave = val_(pic('weave')), uTint = val_(new THREE.Vector3()); uDeep.value.wrapS = THREE.RepeatWrapping; uWeave.value.wrapS = uWeave.value.wrapT = THREE.RepeatWrapping;
  const DEEPS = `uniform sampler2D tDeep;
vec3 deep(vec2 q, float px) { float r = max(length(q), 1e-4); vec3 c = textureLod(tDeep, vec2(atan(q.y, q.x) * 0.1591549, (log(r) - ${Math.log(Z.r0).toFixed(5)}) * ${(1 / Math.log(Z.r1 / Z.r0)).toFixed(6)}), max(log2(px * ${(Z.across / (2 * Math.PI)).toFixed(2)} / r), 0.0)).rgb; return c * c; }
`, POOL = `float pool(vec2 q) { float r = length(q) * uK.y / 3.3; r *= r; return 0.10 + 0.90 / (1.0 + r * r); }   // (light falls where we look, and is lost round it)
`, SHOW = 'gl_FragColor = uAR > 0.5 ? vec4(fxFin(c) * vOn, vOn) : vec4(fxFin(mix(vBk, c, vOn)), 1.0);';
  const face = (o, more) => Object.assign({ uv: true, rough: 0.4, coat: 0.6, wrap: 0.1 }, o, more);
  // the raw meat where the cut passes: a solid cut open shows its far side's back there, painted as the flat face of the cut; its edge glows as it goes
  const CAP = `if (vR.w > uCut) discard; if (!gl_FrontFacing) { vec3 c = CAPC; ${SHOW} return; }
  `, CAPC = 'vec3(0.235, 0.043, 0.034) * (0.92 + 0.16 * fract(vW.x * 0.31 + 0.35 * sin(vW.y * 0.4)))';
  const start = (m, s) => { m.fragmentShader = m.fragmentShader.replace('vec3 V = normalize(vV); Mat m;', s + 'vec3 V = normalize(vV); Mat m;'); return m; };
  const EXT = { beat: 'beat(p, n, uB.x); p += n * (uB.w * aBk.z * 0.55); vBake.xy = aBk.xy; { vec3 r0 = ' + REST + ', q = r0 - uF; vR = vec4(dot(q, uAl), dot(q, uAc), dot(q, uOu), r0.y); vW = vec4(p.xz, 0.0, 0.0); }' };
  const uExt = Object.assign(U(pic('extCol'), pic('extHgt', 1)), { tWeave: uWeave, uTint }), HOLE = 'if (uPit.w > 0.0 && abs(vR.z) < 14.0) { float e = rbox(vR.xy, uPit.xyz); if (e < 0.0) discard; }\n  ';
  const RIM = 'if (uPit.w > 0.0 && abs(vR.z) < 14.0) { float e = rbox(vR.xy, uPit.xyz); m.emi += vec3(0.20, 0.10, 0.08) * exp2(-e * 3.5) * (1.0 - uK.z); if (uK.z > 0.0) { vec2 q = mat2(-0.5, -0.866, 0.866, -0.5) * vR.xy; vec3 w = texture2D(tWeave, q / 7.0).rgb; m.col = mix(m.col, m.col * (0.35 + 0.65 * w * w / vec3(0.188, 0.029, 0.022)), uK.z); float k = mix(1.0, pool(vR.xy), uK.z); m.open *= k; m.sun *= k; m.coat *= k; m.emi *= k; } }';
  const extA = add(G.ext, FX.solid(set, face({ geo: G.ext, uniforms: uExt, last: PORT, head: 'uniform float uShow;\n' + HEAD, fhead: 'uniform vec3 uTint; uniform vec4 uK;\n' + SKIN, body: WET.replace('MORE', ''), move: EXT.beat })));
  const extB = add(G.ext, start(FX.solid(set, face({ geo: G.ext, side: THREE.DoubleSide, uniforms: uExt, last: PORT, head: 'uniform float uShow;\n' + HEAD, fhead: 'uniform vec3 uTint;\n' + RBOX + SKIN, body: WET.replace('MORE', 'm.emi += vec3(0.9, 0.62, 0.5) * exp2(-(uCut - vR.w) * 3.0);'), move: EXT.beat })), CAP.replace('CAPC', CAPC)));
  const extC = add(G.ext, start(FX.solid(set, face({ geo: G.ext, uniforms: uExt, last: PORT, head: 'uniform float uShow;\n' + HEAD, fhead: 'uniform vec3 uTint; uniform sampler2D tWeave;\n' + RBOX + SKIN + POOL, body: WET.replace('MORE', RIM), move: EXT.beat })), HOLE));   // (three of them: whole, cut, with a hole: a solid that may drop a pixel is dearer in a headset, and one seen from both sides again)
  // within: the lining of the rooms, and the face of the cut. The rooms as they were at rest are a small picture (tRoom): where the wall has come into them, it is marked by light
  const room = new THREE.DataTexture(G.room, SETS.heart.room.w, SETS.heart.room.h, THREE.RedFormat); room.magFilter = room.minFilter = THREE.LinearFilter; room.needsUpdate = true;
  const uMark = val_(0), uIn = Object.assign(U(pic('intCol'), pic('intHgt', 1)), { uTint, uMark, tRoom: val_(room) }), INM = { move: 'beat(p, n, uB.x); vBake.xy = aBk.xy; { vec3 r0 = ' + REST + '; vR = vec4(0.0, 0.0, 0.0, r0.y); vW = vec4(p.xz, aBk.z, 0.0); }' };
  const GROWN = `if (uMark > 0.0 && vW.z > 0.5) { float g = texture2D(tRoom, (vW.xy - vec2(${SETS.heart.room.x0.toFixed(1)}, ${SETS.heart.room.y0.toFixed(1)})) / vec2(${(SETS.heart.room.w * SETS.heart.room.d).toFixed(1)}, ${(SETS.heart.room.h * SETS.heart.room.d).toFixed(1)})).r; m.col = mix(m.col, vec3(0.62, 0.17, 0.115), 0.8 * g * uMark); m.emi += vec3(0.42, 0.115, 0.070) * (g * uMark); }`;
  const innA = add(G.int, FX.solid(set, face({ geo: G.int, uniforms: uIn, last: PORT, head: 'uniform float uShow;\n' + HEAD, fhead: 'uniform vec3 uTint; uniform vec4 uK; uniform float uMark; uniform sampler2D tRoom;\n' + SKIN, body: WET.replace('MORE', GROWN), move: INM.move })));
  const innB = add(G.int, start(FX.solid(set, face({ geo: G.int, side: THREE.DoubleSide, uniforms: uIn, last: PORT, head: 'uniform float uShow;\n' + HEAD, fhead: 'uniform vec3 uTint;\n' + RBOX + SKIN, body: WET.replace('MORE', ''), move: INM.move })), CAP.replace('CAPC', CAPC)));
  const val = add(G.val, start(FX.solid(set, { geo: G.val, rough: 0.42, coat: 0.6, wrap: 0.35, thin: 0.25, side: THREE.DoubleSide, defines: { VALVE: 1 }, uniforms: U(null, null), last: PORT, head: 'uniform float uShow;\n' + HEAD, fhead: 'uniform float uCut;\n', move: 'float o = aD.w > 0.5 ? uV.y : uV.x; beat(p, n, o); vBake = vec4(aBk.w, 0.35 + 0.65 * aBk.w, 0.6, 0.0); vCol.rgb = aBk.rgb * aBk.rgb; vR = vec4(0.0, 0.0, 0.0, (' + REST + ').y); vW = vec4(0.0);' }), 'if (vR.w > uCut) discard;\n  '));
  // ---- the marks: the lines it had at rest (the outline, the rooms, the ring of the valves), and where that ring is now
  const line = (pts, w, col, light) => ({ pts, w, col, light }), lineSet = (l, o) => { const e = FX.threads(set, l, Object.assign({ light: 0.8, minPx: 0.8, order: 42 }, o)); hrt.add(e); return e; }, bright = (e, v) => { e.visible = v > 0.004; e.material.uniforms.uLine.value.y = 0.8 * v; };
  const lOut = lineSet(G.lines.filter(l => !l[0]).map(([k, p]) => line(p, 0.34, '#d8efe9', 1))), lIn = lineSet(G.lines.filter(l => l[0]).map(([k, p]) => line(p, 0.20, '#d8efe9', 0.55)));
  const lRing0 = lineSet([line(G.ring.rest, 0.30, '#a9e4dc', 0.7)]), lRing1 = lineSet([line(G.ring.rest, 0.75, '#ffeadd', 1)]), lTick = lineSet(G.ring.ticks.map(p => line(p, 0.28, '#a9e4dc', 0.6)));
  const lCord = lineSet(G.cords.map(p => line(p, 0.30, '#b9ece6', 0.9)), { light: 0.8 });
  const cord = add(G.cord, FX.solid(set, { geo: G.cord, rough: 0.35, coat: 0.5, wrap: 0.4, uniforms: Object.assign(U(null, null), { uCordOn: val_(0) }), last: PORT, head: 'uniform float uShow;\n' + HEAD, fhead: 'uniform float uCordOn;\n', move: 'beat(p, n, uB.x); p -= n * (0.8 * (1.0 - uCordOn)); vCol.rgb = vec3(0.90, 0.84, 0.72); vBake.xy = vec2(1.0); vR = vW = vec4(0.0);', body: 'm.emi += vec3(0.30, 0.26, 0.20) * uCordOn;' }));
  cord.material.vertexShader = cord.material.vertexShader.replace('varying vec4 vR, vW;', 'varying vec4 vR, vW; uniform float uCordOn;');
  // ---- the steps cut into the wall, one sheet deeper at each, and the round window: one mesh each, in the wall's own frame; its light worked out beforehand (aBk: open, light, edge, which picture)
  const uWarm = val_(0), holeM = FX.solid(set, { geo: G.pit, uv: true, uniforms: Object.assign(U(null, null), { tDeep: uDeep, tWeave: uWeave, uWarm }), head: 'uniform float uShow;\n' + HEAD, move: 'beat(p, n, uB.x); vBake = aBk; vR = vec4(aPit, 0.0); vW = vec4(0.0);', last: PORT + ' vW.x = d / (uPx * projectionMatrix[1][1] * max(uK.y, 1e-3));', fhead: 'uniform float uWarm; uniform vec4 uK; uniform sampler2D tWeave;\n' + DEEPS + POOL });
  holeM.vertexShader = holeM.vertexShader.replace('varying vec4 vR, vW;', 'varying vec4 vR, vW; attribute vec3 aPit; uniform vec4 uK;');
  const own = (m, body) => { m.fragmentShader = m.fragmentShader.slice(0, m.fragmentShader.lastIndexOf('void main() {')) + body; return m; };
  own(holeM, `void main() {
  vec3 V = normalize(vV), N = normalize(vN), c; if (vBake.w < 0.25) c = deep(vR.xy, vW.x); else if (vBake.w > 0.9) c = vec3(0.80, 0.70, 0.56); else { vec3 t = texture2D(tWeave, vUv).rgb; c = t * t * 1.5; if (vBake.w < 0.6) c = mix(vec3(0.004, 0.016, 0.018), c, smoothstep(0.35, 0.6, vBake.w)); }
  float nv = clamp(dot(N, V), 0.0, 1.0); c *= (vBake.x * (0.45 + 0.55 * vBake.y)) * (vBake.w < 0.25 ? 1.0 : 0.55 + 0.75 * max(dot(N, uKey), 0.0)); c += vec3(0.62, 0.34, 0.26) * vBake.z * vBake.x;
  if (vBake.w >= 0.6) c += textureLod(uEnv, 2.0 * nv * N - V, 2.0).rgb * (0.05 * vBake.x * vBake.x);
  c += vec3(1.0, 0.31, 0.03) * (uWarm * (vBake.w > 0.9 ? 0.30 : 0.15 * vBake.x));   // (the gold's light on the sides of the window)
  c *= mix(1.0, pool(vR.xy), uK.z) * uGain.w * mix(1.35, 1.0, uK.z); ${SHOW}
}
`);
  const pit = add(G.pit, holeM), win = add(G.win, holeM); pit.renderOrder = win.renderOrder = -1;
  // ---- the engine in the window, as in the chapter before: discs, thin and thick threads, motor heads, and the golden spring; it shortens with the beat. uEng: half its length, the heads, the gold, whether it is there
  const uFar = val_(0), uEng = val_(new THREE.Vector4()), eng = add(G.eng, FX.solid(set, { geo: G.eng, rough: 0.42, coat: 0.35, wrap: 0.3, uniforms: { uEng, uShow, uPort, uFar }, last: PORT, head: '#ifdef attribute\nattribute vec4 aE;\n#endif\nuniform vec4 uEng; uniform float uShow, uPort, uFar; varying vec2 vE;', move: `vE = aE.xz; { float h = uEng.x, a = aE.y; if (aE.x < 0.5 || (aE.x > 1.5 && aE.x < 2.5)) p.x += a * h; else if (aE.x > 2.5 && aE.x < 3.5) p.x += mix(a * h, a * 0.80, aE.z); else if (aE.x > 3.5) { vec3 b = vec3(aE.w, 0.0, 0.0); vec3 o = p - b; p = b + vec3(o.x * uEng.y, p.yz); p.yz = mix(normalize(p.yz - vec2(aE.y, aE.z)) * 0.075 + vec2(aE.y, aE.z), p.yz, uEng.y); } }`,
    body: 'if (vE.x > 2.5 && vE.x < 3.5) { if (uEng.z < 0.01) discard; m.emi += vec3(1.0, 0.36, 0.028) * (uEng.z * (0.62 + uFar)); m.col *= vec3(0.62, 0.50, 0.30); } else m.col *= 1.0 - 0.38 * uEng.z; if (vE.x > 3.5) { if (uEng.y < 0.03) discard; m.emi += m.col * 0.35 * uEng.w; } else if (vE.x < 2.5) m.emi += m.col * 0.12;' }));
  // ---- its cells. Up close they fill the whole view, twice in a headset, so their light is worked out cheaply: their skin is one picture (tile, below), the light all round and the shade are the corners', one mirror look a
  // pixel, no noise and no slopes taken from pixel to pixel. Round them the wall goes on as one flat sheet with the picture of it (DEEPS): it has a pit where the cells are, their last ends dive under its rim; drawn back they flatten into it.
  // uWave: where the beat is (one a beat), how much later each place is (a thousandth of a millimetre on), how much a cell shortens, whether it runs. uLife: the light of this place; the lights of one cell, of the branches, of the seams
  const NEAR = 0.79, uC = val_(new THREE.Vector4()), uRun = val_(0), uCl = val_(new THREE.Vector3()), uCd = val_(new THREE.Vector3()), uLife = val_(new THREE.Vector4()), uHaze = val_(0), uWave = val_(new THREE.Vector4(0, 1, 0, 0)), CL0 = [0.66, 0.29, 0.205], CL1 = [0.415, 0.122, 0.084], CL2 = [0.50, 0.128, 0.145], CD0 = [0.27, 0.030, 0.024], CD1 = [0.200, 0.030, 0.024], CD2 = [0.315, 0.040, 0.062];
  const skin = new THREE.DataTexture(G.skin, 256, 512, THREE.RGBAFormat); skin.wrapS = skin.wrapT = THREE.RepeatWrapping; skin.magFilter = THREE.LinearFilter; skin.minFilter = THREE.LinearMipmapLinearFilter; skin.generateMipmaps = true; skin.anisotropy = 4; skin.needsUpdate = true;
  const near_ = { uC, uRun, uK, uCl, uCd, uE1, uE2, uE3, uShow, uPort, uLife, uWave, uHaze, tSkin: { value: skin }, tDeep: uDeep };
  // the stripes: ph: how far along (one a stripe), s: 0 in the middle of a dark band, 1 between two bright ones; aa: a pixel, in stripes
  const STRIPE = 's = abs(fract(ph + 0.5) - 0.5) * 2.0, keep = 1.0 - smoothstep(0.35, 0.8, aa), z = smoothstep(0.90 - aa, 0.97, s) * keep, dark = 1.0 - smoothstep(uC.z - 1.6 * aa, uC.z + 1.6 * aa, s);';
  const WAVE = `float lc(float x) { x = abs(x); return x + log(1.0 + exp(-2.0 * x)) - 0.6931; }
float wsum(float h) { float f = fract(h); return floor(h) * 0.32 + 0.5 * (0.035 * lc((f - 0.10) / 0.035) - 0.05 * lc((f - 0.42) / 0.05)); }
float wnow(float f) { return 0.5 * (tanh((f - 0.10) / 0.035) - tanh((f - 0.42) / 0.05)); }
`;
  const celM = FX.solid(set, { geo: G.cel, rough: 0.42, uniforms: near_, head: `#ifdef attribute
attribute vec4 aNN, aS, aBk; uniform vec4 uC, uK, uWave; uniform vec3 uE1, uE2; uniform float uE3, uShow, uPort, uHaze;
${WAVE}#endif
uniform vec4 uLife; varying vec4 vS, vT, vL; varying vec3 vAmb; varying vec4 vG;`, move: `p = position * ${D.q.toFixed(4)}; n = normalize(aNN.xyz); vS = vec4(aS.xyz * ${D.q.toFixed(4)}, aS.w < 0.0 ? -1.0 : 0.80 + 0.42 * fract(aS.w * 0.073)); vec2 uw = (aBk.xy - 0.5) * 2.5; vT = vec4(p.x / 64.0 + aS.w * 0.37, (uw.x * 9.0 + uw.y * 5.0) / 32.0 + aS.w * 0.31, uw);
  float rim = 1.0 - smoothstep(0.60, 0.94, length(p.xy / vec2(326.0, 212.0))); vec2 b = abs(p.xy) - vec2(326.0, 210.0); vec2 q2 = p.xy * 0.001; float deep_ = p.z;
  float limb = step(80.0, vS.z), mine = 1.0 - step(0.5, abs(aS.w - 66.0)), ph = uWave.x - p.x * uWave.y, f = fract(ph), now = wnow(f) * uWave.w;
  vG = vec4(uWave.w * smoothstep(0.0, 0.07, f) * exp2(-7.0 * f) * (1.0 - 0.5 * max(uLife.y, uLife.z)) + uLife.z * limb * 1.1 * step(0.0, aS.w) * (1.0 - smoothstep(4.0, 17.0, abs(vS.y))) + uLife.y * mine * 0.35, uLife.x * (0.05 + 1.1 * uLife.w) + 0.35 * uWave.w * smoothstep(0.0, 0.05, f) * exp2(-9.0 * f), uLife.x * smoothstep(-8.0, -66.0, p.z) * 0.86, (uw.x * 9.0 + uw.y * 5.0) * 0.19635 + (vS.x - vS.y) * 0.37); if (vS.w > 0.0) vS.w *= mix(1.0, mix(0.34, 1.25, mine), uLife.y) * (1.0 - 0.42 * uLife.z * (1.0 - limb)) * (1.0 - 0.45 * uLife.w);
  p.x += (wsum(ph) - wsum(uWave.x)) / uWave.y * uWave.z * uWave.w; p.yz += uw * vec2(11.0, 10.0) * (0.55 * uWave.z * now * step(0.0, aS.w));
  p.z = mix(-14.0, p.z, uC.x) - 27.0 * smoothstep(-70.0, -4.0, max(b.x + 38.0 * (0.5 + 0.5 * sin(p.y * 0.19 + sign(p.x)) * sin(p.y * 0.071 + 2.0 * p.x / (abs(p.x) + 1.0))), b.y)); p = uE1 * p.x + uE2 * p.y + vec3(0.0, 0.0, p.z * uE3);`,
    last: `vOn *= mix(1.0, rim, uC.y) * (1.0 - uHaze * smoothstep(150.0, 262.0, length(q2 * vec2(820.0, 1150.0)))) * (1.0 - uPort * uAR * max(smoothstep(1.7, 2.3, length(vP.xy)), smoothstep(1.3, 1.8, vP.z))); { vec4 n1 = vec4(vN, 1.0); float op = 0.06 + 0.94 * aBk.z * aBk.z, r = length(q2) * uK.y / 3.3; r *= r; vAmb = max(vec3(dot(uShR, n1), dot(uShG, n1), dot(uShB, n1)), 0.0) * (op / (1.0 - 0.85 * (1.0 - op) * vec3(0.28, 0.07, 0.05)) * uGain.y); vL = vec4(0.45 * d / (uPx * projectionMatrix[1][1] * length(A[0])) + 0.02, aBk.w, op, (0.10 + 0.90 / (1.0 + r * r)) * uK.w * uGain.w); }`,
    fhead: 'uniform float uRun; uniform vec4 uC; uniform vec3 uCl, uCd; uniform sampler2D tSkin;' });
  own(celM, `void main() {
  vec3 V = normalize(vV), N = normalize(vN); vec4 k = texture2D(tSkin, vT.xy); float aa = vL.x, bar = 0.0; mediump vec3 c; vec3 n;
  if (vS.w > 0.0) {
    float ph = vS.x * 0.5 + (k.r - 0.5) * 1.5 * uC.w, ${STRIPE}
    vec2 e = vec2(vS.z / 8.5, (vT.z - 0.12) / 0.34), f = vec2(e.x * 0.5, e.y); float up = smoothstep(0.35, 0.70, vT.w), nu = (1.0 - smoothstep(0.52, 1.10, dot(e, e))) * up, po = dot(f, f), pol = max(nu, 0.6 * up * max(0.0, 1.0 - 0.55 * po * po));   // (the nucleus in the middle of its cell, just under the skin, and the plain ends it lies between)
    z *= 1.0 - pol; dark = mix(uC.z * 0.92, dark, keep * (1.0 - 0.8 * pol));
    c = mix(uCl, uCd, dark) * ((1.0 - 0.40 * z) * k.g * 1.4 * vS.w); c = mix(c, mix(vec3(0.30, 0.125, 0.165), vec3(0.25, 0.085, 0.235), uLife.x) * (0.75 + 0.4 * k.g), nu * 0.85);
    float zig = 2.4 * sin(3.4 * vG.w) + 1.4 * sin(5.6 * vG.w + 2.0), big = (vS.z > 80.0 ? 0.5 : 3.3) * uLife.x, dd = vS.y + (k.b - 0.5) * 10.0 * (1.0 - uLife.x) + big * clamp(zig, -1.0, 1.0), sl = abs(zig) < 1.0 ? big * 0.16 * (8.2 * cos(3.4 * vG.w) + 7.8 * cos(5.6 * vG.w + 2.0)) : 0.0; dd = sign(dd) * max(abs(dd) * inversesqrt(1.0 + sl * sl), uLife.x * (abs(vS.y) - big)); bar = 1.0 - smoothstep(0.70 + 0.3 * uLife.x, 0.85 + 0.45 * uLife.x + 2.0 * aa, abs(dd));   // (the discs where one cell ends and the next begins: they run in steps, a stripe or more each)
    c = mix(c, mix(vec3(0.055, 0.008, 0.014), vec3(0.72, 0.40, 0.34), uLife.x), bar * 0.88); n = N + vec3((0.20 * keep * (abs(fract(ph + 0.25) - 0.5) * 4.0 - 1.0) * (nu - 1.0) - 0.9 * clamp(dd, -1.0, 1.0) * bar), vec2(-N.z, N.y) * ((k.a - 0.5) * 0.55));
  } else {
    float q = vS.x / 8.2 - uRun * 1.1, i = floor(q), f = abs(q - i - 0.5) * 2.0, w = 0.62 + 0.30 * fract(i * 0.618), r = 1.0 - smoothstep(w - 0.16, w + 0.10, f);   // (a fine vessel: red cells go by in it, one behind the other)
    c = mix(vec3(0.225, 0.052, 0.040), vec3(0.165, 0.010, 0.010), r); c = mix(c, mix(vec3(0.130, 0.024, 0.032), vec3(0.32, 0.018, 0.022), r), uLife.x); n = N + vec3(0.45 * r * (q - i - 0.5) * smoothstep(0.2, 0.9, f), 0.0, 0.0);
  }
  n = normalize(n); float nv = clamp(dot(n, V), 0.0, 1.0), e1 = 1.0 - nv, e2 = e1 * e1; const vec3 W = 0.22 * vec3(1.0, 0.45, 0.3); vec3 own = c;
  c *= uKeyC * clamp((vec3(dot(n, uKey)) + W) / (1.0 + W), 0.0, 1.0) * (vL.y * uGain.x) + vAmb;
  c += textureLod(uEnv, 2.0 * nv * n - V, 1.3).rgb * ((0.05 + 0.55 * e2 * e2 * e1) * clamp(vL.z * 1.25 - e1 * (1.0 - vL.z), 0.0, 1.0) * (0.55 + 0.45 * vL.y) * uGain.z);
  c += (own * 1.5 + vec3(0.10, 0.018, 0.016)) * vG.x + vec3(1.0, 0.62, 0.50) * (bar * vG.y) + vec3(0.02, 0.17, 0.18) * (uLife.x * e2 * e1 * vL.z); c = mix(c, vec3(0.006, 0.044, 0.050), vG.z);
  c *= vL.w; ${SHOW}
}
`);
  const cel = add(G.cel, celM, tis); cel.renderOrder = -1;   // (before the wall round them)
  // the sheet: a ring round the cells that follows the wall's own curve, with the pit within
  const plate = (() => {
    const P = [0, 0, 1], I = [], m = 64, R = [[215, 132, 1], [300, 184, 0], [420, 330, 0], [560, 540, 0], [800, 800, 0], [1100, 1100, 0], [1500, 1500, 0], [1900, 1900, 0]];
    R.forEach(([a, b, k], i) => { const sq = i < 3 ? 1 : i === 3 ? 0.5 : 0; for (let j = 0; j < m; j++) { const t = 2 * Math.PI * (j + 0.5) / m, c = Math.cos(t), s = Math.sin(t), l = Math.max(Math.abs(c), Math.abs(s)), f = lerp(1, 1 / l, sq); P.push(a * c * f, b * s * f, k); } });
    for (let j = 0; j < m; j++) { const n = (j + 1) % m; I.push(0, 1 + j, 1 + n); for (let i = 0; i + 1 < R.length; i++) { const a = 1 + i * m + j, b = 1 + i * m + n; I.push(a, a + m, b, b, a + m, b + m); } }
    const pos = new Float32Array(P.length), dip = new Float32Array(P.length / 3); for (let i = 0; i < dip.length; i++) { const x = P[3 * i], y = P[3 * i + 1]; pos[3 * i] = x; pos[3 * i + 1] = y; pos[3 * i + 2] = 1000 * PIT.bend(F0.bend, x / 1000, y / 1000); dip[i] = P[3 * i + 2]; }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(Float32Array.from(pos, (x, i) => (i % 3 === 2 ? 1 : 0)), 3)); g.setAttribute('aPit', new THREE.BufferAttribute(dip, 1)); g.setIndex(I);
    const e = FX.solid(set, { geo: g, uniforms: near_, head: '#ifdef attribute\nattribute float aPit; uniform vec4 uC, uK; uniform vec3 uE1, uE2; uniform float uShow, uPort, uHaze;\n#endif\nvarying vec4 vQ;', move: 'on = uHaze > 0.98 ? 0.0 : 1.0; vQ = vec4(p.xy, 0.0, aPit * uC.x); p = uE1 * p.x + uE2 * p.y + vec3(0.0, 0.0, p.z - 60.0 * vQ.w);', last: PORT + ' vOn *= 1.0 - uHaze; vQ.z = d / (uPx * projectionMatrix[1][1] * length(A[0]));', fhead: 'uniform vec4 uC, uK, uLife; uniform vec3 uCl, uCd; uniform sampler2D tSkin;\n' + DEEPS + POOL });
    own(e, `void main() {
  vec2 q = vQ.xy * 0.001; vec3 c = deep(q, vQ.z * 0.001); float aa = 0.45 * vQ.z + 0.02, st = (1.0 - smoothstep(0.36, 0.52, length(q))) * (1.0 - smoothstep(0.35, 0.8, aa));
  if (st > 0.0) { vec4 k = texture2D(tSkin, vQ.xy * vec2(0.015625, 0.028)); float ph = vQ.x * 0.5 + (k.r - 0.5) * 1.5 * uC.w, ${STRIPE} c *= mix(vec3(1.0), mix(uCl, uCd, dark) * ((1.0 - 0.40 * z) * k.g * 1.58) / (0.62 * uCd + 0.353 * uCl), st); }   // (its stripes, as long as one can see them)
  c *= pool(q) * (1.0 - 0.96 * smoothstep(0.25, 1.0, vQ.w)) * uGain.w; ${SHOW}
}
`); return add(g, e, tis);
  })();
  const DEF = 'A = uE1 * A.x + uE2 * A.y + vec3(0.0, 0.0, A.z * uE3); B = uE1 * B.x + uE2 * B.y + vec3(0.0, 0.0, B.z * uE3);';
  const col = FX.threads(set, G.fib.map((pts, i) => ({ pts, w: 0.13 + 0.12 * ((i * 7) % 5) / 5, col: '#d9b9a4', light: 0.4 + 0.3 * ((i * 3) % 4) / 4 })), { light: 0.5, minPx: 0.4, move: DEF, head: '#ifdef attribute\nuniform vec3 uE1, uE2; uniform float uE3;\n#endif\n', uniforms: { uE1, uE2, uE3 } }); tis.add(col);
  // ---- the poses: as it hangs in the chest; the cut towards you; its tip towards you, for the wring; the window square before you; and, while we are in its wall, the place we look at, its cells level
  const Q = m => { const a = new THREE.Matrix4(); a.set(m[0][0], m[0][1], m[0][2], 0, m[1][0], m[1][1], m[1][2], 0, m[2][0], m[2][1], m[2][2], 0, 0, 0, 0, 1); return new THREE.Quaternion().setFromRotationMatrix(a); }, rx = a => new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), a * Math.PI / 180), rz = a => new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), a * Math.PI / 180);
  const q0 = Q(W.M0), q1 = Q(W.M1), qf = Q([al.toArray(), ac.toArray(), ou.toArray()]), qw = rx(-56).multiply(rz(14)).multiply(q1), ql = new THREE.Quaternion().setFromUnitVectors(ou.clone().applyQuaternion(qw).normalize(), new THREE.Vector3(0.10, 0.10, 0.99).normalize()).multiply(qw);
  const PV = new THREE.Vector3(8, 6, 52), at0 = PV.clone().applyQuaternion(q0).sub(V3(W.centre)).multiplyScalar(W.k), K0 = W.k, UM = 0.0152, BIG = Math.log(UM * 1000 / K0), IN = Math.log(ST.pitch / (2 * UM));
  const P1 = { q: q1, at: new THREE.Vector3(0.0, -0.12, 0.0), k: K0 * 1.10 }, P2 = { q: qw, at: new THREE.Vector3(-0.02, 0.05, -0.1), k: K0 * 1.24 }, P3 = { q: ql, at: new THREE.Vector3(0, 0, 0.1), k: K0 * 5.1 };
  const q = new THREE.Quaternion(), p = new THREE.Vector3(), w = new THREE.Vector3(), pv = new THREE.Vector3(), sc = new THREE.Vector3(), a = new THREE.Vector3(), one = new THREE.Vector3(1, 1, 1), e1_ = new THREE.Vector3(), e2_ = new THREE.Vector3(), aF = F.clone().sub(PV).applyQuaternion(q0).multiplyScalar(K0).add(at0);
  const SPOT = { heart: [0, 0, 0], cell: [0, 0, 0], seam: [0, 0, 0], wall: [0, 0, 0], ring: [0, 0, 0], tip: [0, 0, 0], window: [0, 0, 0], thick: [0, 0, 0], thin: [0, 0, 0], spring: [0, 0, 0] }, CV = SETS.heart.curves, B = { c: 0, w: 0, a: 0, v: 0, s: 0, p: 0 };
  const engQ = ql.clone().invert(), engS = 7.7, engM = new THREE.Matrix4(); eng.matrixAutoUpdate = win.matrixAutoUpdate = pit.matrixAutoUpdate = false; const ONE_Q = new THREE.Quaternion(), halo = FX.glow(set, 1, { light: 1, fall: 7 }); hrt.add(halo); { const c = F.clone().addScaledVector(ou, 1.5); halo.at.iPos.set([c.x, c.y, c.z, 30]); halo.at.iCol.set([255, 190, 90, 255]); } lRing1.matrixAutoUpdate = lTick.matrixAutoUpdate = false;
  const MR = FX.moodOf(set.mood = { top: '#030706', low: '#010302', pool: '#234a3e', size: 1.12, up: 0.04 }), M0_ = MR.slice(), M1_ = FX.moodOf({ top: '#04191d', low: '#01080a', pool: '#114c50', size: 1.05, up: 0.05 }).slice();
  function spot(o, x, y, z) { a.set(x, y, z).applyMatrix4(hrt.matrix); o[0] = a.x * root.scale.x + root.position.x; o[1] = a.y * root.scale.x + root.position.y; o[2] = a.z * root.scale.x + root.position.z; }
  function spotV(o, v) { spot(o, v.x, v.y, v.z); }
  function near(o, x, y, z) { o[0] = tis.matrix.elements[0] * x; o[1] = tis.matrix.elements[0] * y; o[2] = tis.matrix.elements[0] * z + tis.matrix.elements[14]; }
  // how far out (0: the whole heart, 1: among its cells) goes with heart_cells, slowly where the steps in the wall are before us
  const OUT = SETS.heart.out, SLOW = SETS.heart.slow;
  function update(S, t) {
    CV(B, t, S.heart_rate, SLOW(S.heart_slow)); const cl0 = clamp(S.heart_cells, 0, 1), cl = OUT(cl0), h = s01(S.heart_home), op = clamp(S.heart_cut, 0, 1), sh = S.heart_a === undefined ? 1 : S.heart_a, life = clamp(S.heart_life, 0, 1), wr = s01(S.heart_wring), ln = s01(S.heart_in), wi = s01(S.heart_window), tell = S.heart_tell;
    for (let i = 0; i < 11; i++) MR[i] = lerp(M0_[i], M1_[i], life * (1 - h));
    uB.value.set(B.c, B.w * (1 + 1.0 * wr), B.a, B.p); uV.value.set(B.v, B.s);
    // the cut: first it turns towards you, then the front goes, from the outside in
    const e1 = s01(op / 0.6), sweep = clamp((op - 0.25) / 0.75, 0, 1), cutting = sweep > 0 && sweep < 1; { const f = 1 - sweep; uCut.value = sweep > 0 ? 106 * f * (0.55 + 0.45 * f * f) : 199; }   // (the great vessels reach 105 mm before the middle: quickly through them, then slower)
   
    const near_k = Math.exp(BIG * cl), fr = s01(cl * 2.2);
    q.slerpQuaternions(q0, q1, e1).slerp(qw, wr).slerp(ql, ln); p.copy(at0).lerp(P1.at, e1).lerp(P2.at, wr).lerp(P3.at, ln); pv.copy(PV).lerp(F, ln); if (ln > 0) pv.add(go(w, F, G.atF).sub(F).multiplyScalar(0.7 * ln));   // (close to the window we go along with most of the beat)
    let k = Math.exp(lerp(lerp(lerp(Math.log(K0), Math.log(P1.k), e1), Math.log(P2.k), wr), Math.log(P3.k), ln)) * near_k; if (fr > 0) q.slerp(qf, fr);
    if (cl > 0) { const f = 1 - s01(cl / 0.5); go(w, FP, G.at); a.copy(FP); w.lerp(a, f); a.copy(aF).multiplyScalar(f); w.applyQuaternion(q).multiplyScalar(-k); p.copy(a).add(w); } else { w.copy(pv).applyQuaternion(q).multiplyScalar(k); p.sub(w); }
    const zo = s01((cl - 0.55) / 0.45) * lerp(-1.25, 0.55, s01((sh - 0.25) / 0.4)), close = cl >= NEAR; p.z += zo;   // (the cell comes up round the striped band of the scene before and takes it in)
    hrt.matrix.compose(p, q, sc.setScalar(k)); hrt.matrixWorldNeedsUpdate = true;
    root.visible = !close; root.scale.setScalar(lerp(1, J.home.s, h) * (h > 0.5 ? lerp(0.84, 1, sh) : 1)); root.position.set(J.home.at[0] * h, J.home.at[1] * h, J.home.at[2] * h); { const e = s01((h - 0.72) / 0.28); root.rotation.y = Math.PI / 180 * (J.home.yaw * e - 30 * s01(h / 0.7) * (1 - e)); }
    const size = k * root.scale.x; uShow.value = s01((sh - 0.6) / 0.4); uPort.value = Math.min(1, cl * 8); uK.value.set(Math.min(size, 0.05), cl > 0.02 ? k : 0, s01((Math.log(near_k) - 1.5) / 1.6), lerp(1, 0.88, s01((0.90 - cl) / 0.09))); uTint.value.set(0.03, 0.22, 0.24).multiplyScalar(0.4 * life * (1 - h));
    // the opening in the wall: the steps as we come out, closing behind us; or the round window
    const st = cl > 0 ? s01((cl - 0.03) / 0.16) : 0, hole = st > 0.01 || wi > 0.01; if (st > 0.01) uPit.value.set(PIT.half[0][0] * st, PIT.half[0][1] * st, PIT.round[0] * st, 1); else uPit.value.set(PIT.window * wi, PIT.window * wi, PIT.window * wi, wi > 0.01 ? 1 : 0);
    pit.visible = st > 0.01; win.visible = eng.visible = !pit.visible && wi > 0.01;
    extB.visible = cutting; extC.visible = hole && !cutting; extA.visible = !hole && !cutting; innA.visible = sweep >= 1; innB.visible = cutting; val.visible = sweep > 0;
    G.ext.setDrawRange(sweep >= 1 ? 3 * D.ext.frontTris : 0, Infinity); G.int.setDrawRange(sweep >= 1 ? 3 * D.int.frontTris : 0, Infinity); G.val.setDrawRange(sweep >= 1 ? 3 * D.val.frontTris : 0, Infinity);
    // the marks
    const gh = S.heart_ghost, open = s01((op - 0.8) / 0.2); bright(lOut, clamp(gh, 0, 1) * open); uMark.value = clamp(gh - 1, 0, 1) * open; bright(lIn, uMark.value); const rg = clamp(gh - 2, 0, 1) * open; bright(lRing0, rg); bright(lRing1, rg); bright(lTick, rg); { const s = Math.max(0.001, -G.ringAt[2] * B.c), e = lTick.matrix.elements; e[2] = (1 - s) * G.ring.b; e[10] = s; e[14] = (1 - s) * G.ring.a; lTick.matrixWorldNeedsUpdate = true; } lRing1.matrix.makeTranslation(0, 0, G.ringAt[2] * B.c); lRing1.matrixWorldNeedsUpdate = true;
    const cd = s01((wr - 0.35) / 0.5) * (1 - s01(ln * 2.5)); cord.visible = cd > 0.01; cord.material.uniforms.uCordOn.value = cd; bright(lCord, 1.4 * cd);
    if (pit.visible || win.visible) { const g = Math.max(0.02, pit.visible ? st : wi), o = pit.visible ? pit : win; go(a, F, G.atF).multiplyScalar(1 - g); o.matrix.compose(a, ONE_Q, sc.setScalar(g)); o.matrixWorldNeedsUpdate = true; } halo.visible = win.visible && S.heart_gold > 0.01; if (halo.visible) halo.material.uniforms.uLine.value.x = 0.15 * s01(S.heart_gold) * wi * (1 - 0.45 * B.c) * (1 - ln) * (1 + 3.2 * h); uFar.value = 1.6 * (1 - ln); uWarm.value = win.visible ? s01(S.heart_gold) * (1 - 0.4 * B.c) * (0.10 + 0.9 * (1 - ln)) : 0;
    if (eng.visible) { go(w, F, G.atF).sub(F); a.copy(F).addScaledVector(ou, -5.2).add(w); eng.matrix.compose(a, engQ, sc.setScalar(engS * Math.max(0.02, wi))); eng.matrixWorldNeedsUpdate = true; uEng.value.set(lerp(1.35, 1.03, B.c), s01(S.heart_motor), s01(S.heart_gold), 1 - s01(S.heart_gold * 1.2)); }
    // the cells: as they come they lie inside head's striped band (J.stripes), then we draw back
    tis.visible = close; if (close) {
      const inw = Math.exp(IN * (1 - s01((sh - 0.15) / 0.85))), s = UM * near_k / Math.exp(BIG) * inw, b = s01((cl - NEAR) / 0.08), c = B.c, look = s01((sh - 0.3) / 0.6), one_ = 1 - life; tis.matrix.makeScale(s, s, s); tis.matrix.elements[14] = zo; tis.matrixWorldNeedsUpdate = true;
      // the squeeze: a cell shortens by itself, or the beat runs through them all (uWave); seen with the wall round it, all go as the wall does at this place
      go(w, FP, G.at); go(e1_, FA, G.atA).sub(w).multiplyScalar(0.5).applyQuaternion(qf); go(e2_, FC, G.atC).sub(w).multiplyScalar(0.5).applyQuaternion(qf); uE1.value.copy(e1_).lerp(a.set(1 - 0.13 * c * one_, 0, 0), b); uE2.value.copy(e2_).lerp(a.set(0, 1 + 0.06 * c * one_, 0), b); uE3.value = 1 + 0.06 * c * (1 - life * b);
      uWave.value.set((t * S.heart_rate / 60) % 1, 1 / 1050, 0.15, life * b); uLife.value.set(life, clamp(tell, 0, 1) * (1 - clamp(tell - 1, 0, 1)), clamp(tell - 1, 0, 1) * (1 - clamp(tell - 2, 0, 1)), clamp(tell - 2, 0, 1) * (1 - clamp(tell - 3, 0, 1)));
      uHaze.value = life * s01((cl - NEAR - 0.005) / 0.075); uC.value.set(s01((cl - NEAR - 0.01) / 0.08), 1 - s01((sh - 0.6) / 0.4), 0.62 / (1 - 0.13 * c * b * one_), 0.1 + 0.9 * look); uCl.value.fromArray(CL0).lerp(a.fromArray(CL1), look).lerp(a.fromArray(CL2), life); uCd.value.fromArray(CD0).lerp(a.fromArray(CD1), look).lerp(a.fromArray(CD2), life); uRun.value = t; col.visible = cl > 0.8; plate.visible = sh > 0.6;
      near(SPOT.cell, 0, -19, 4); near(SPOT.seam, 58, 8, 8);
    }
    fx.gain(1.12, 1, 0.72); spot(SPOT.heart, 10, 20, 50); spot(SPOT.wall, -36, 0, 40); spot(SPOT.tip, -8, 2, -4); spot(SPOT.ring, G.ringAt[0], 0, G.ringAt[1] + G.ringAt[2] * B.c); if (eng.visible) { a.copy(F).addScaledVector(ou, -1); spotV(SPOT.window, a); for (const [n, x, y] of [['thick', 0.0, 0.62], ['thin', -0.72, 0.6], ['spring', 1.02, -0.55]]) { a.set(x, y, 0.3).applyMatrix4(eng.matrix); spotV(SPOT[n], w.copy(a)); } }
  }
  const FA = FP.clone().addScaledVector(al, 2), FC = FP.clone().addScaledVector(ac, 2);
  function go(o, P, g) { const x0 = P.x + g[0] * B.c, y0 = P.y + g[1] * B.c, r = -g[3] * Math.PI / 180 * uB.value.y, c = Math.cos(r), s = Math.sin(r); return o.set(x0 * c - y0 * s + g[4] * B.a, x0 * s + y0 * c + g[5] * B.a, P.z + g[2] * B.c + g[6] * B.a); }   // (where the beat has carried a place, g: the field there)
  const lab = (key, at, alpha, minor) => ({ text: () => [T(key), ''], at, alpha, minor: !!minor }), VIEW = { cells: { heart_cells: 0.89, heart_life: 1 }, wall: { heart_cells: 0.25 }, open: { heart_cut: 1, heart_ghost: 3 }, twist: { heart_wring: 1 } };
  return Object.assign(set, {
    params: { heart_cells: 0, heart_rate: 62, heart_cut: 0, heart_ghost: 0, heart_gold: 0, heart_home: 0, heart_life: 0, heart_tell: 0, heart_slow: 0, heart_wring: 0, heart_window: 0, heart_in: 0, heart_motor: 0 }, update,
    cam: { default: [6, 6, 3.7, 0, -0.09, 0], cells: ST.view, net: [30, 30, 3.3, 0, 0, 0], wall: [16, 14, 3.5, 0, 0, 0], heart: [6, 6, 3.7, 0, -0.09, 0], open: [4, 6, 3.7, 0, -0.05, 0], twist: [4, 0, 3.6, 0, 0, 0], lens: [6, 6, 3.5, 0, 0, 0.1], home: J.home.view },
    anchors: Object.fromEntries(Object.keys(SPOT).map(k => [k, () => SPOT[k]])),
    labels: [lab('lbl.heartcell', 'cell', S => s01(10 * S.heart_cells - 7.8) * (1 - s01(3 * (S.heart_tell - 1))), true), lab('lbl.wall', 'wall', S => s01(3 * S.heart_cut - 2) * (1 - S.heart_home)), lab('lbl.valves', 'ring', S => s01(3 * S.heart_cut - 2) * s01(S.heart_ghost - 2), true), lab('lbl.tip', 'tip', S => s01(3 * S.heart_wring - 2) * (1 - s01(3 * S.heart_in)), true), lab('lbl.titin', 'spring', S => s01(3 * S.heart_gold - 1) * s01(3 * S.heart_in - 2))],
    controls: [{ key: 'view', label: T('ctl.view'), options: [['heart', T('ctl.heart.heart')], ['twist', T('ctl.heart.twist')], ['open', T('ctl.heart.open')], ['wall', T('ctl.heart.wall')], ['cells', T('ctl.heart.cells')]] }, { key: 'rate', label: T('ctl.heart.rate'), options: [['rest', T('ctl.heart.rest')], ['run', T('ctl.heart.run')], ['sleep', T('ctl.heart.sleep')], ['slow', T('ctl.heart.slow')]] }, { key: 'gold', label: T('lbl.titin'), options: [['off', T('ctl.off')], ['on', T('ctl.on')]] }],
    explore(c) { const g = c.gold === 'on' && c.view === 'heart' ? 1 : 0; return Object.assign({ heart_cells: 0, heart_cut: 0, heart_ghost: 0, heart_wring: 0, heart_life: 1, heart_tell: 0, heart_slow: 0, heart_window: g, heart_in: g, heart_motor: g, heart_gold: g, heart_home: 0, heart_rate: c.rate === 'run' ? 130 : c.rate === 'sleep' ? 48 : c.rate === 'slow' ? 15 : 62 }, VIEW[c.view]); },
  });
};
(() => {
  // ================================================================ the beat, over time ==
  // From the start of the squeeze (milliseconds, at 65 beats a minute): how far it is drawn together, wrung, the upper chambers; the valves; the swell of the great vessels.
  // The squeeze takes much the same time at any rate (it goes with the root of the beat's length), the rest between gives way: as it is measured in people
  const smooth = (X, Y) => { const n = X.length, d = [], m = [], o = new Float32Array(461); for (let i = 0; i < n - 1; i++) d.push((Y[i + 1] - Y[i]) / (X[i + 1] - X[i])); for (let i = 0; i < n; i++) m.push(i === 0 || i === n - 1 || d[i - 1] * d[i] <= 0 ? 0 : 2 / (1 / d[i - 1] + 1 / d[i])); for (let k = 0, i = 0; k <= 460; k++) { const x = 2 * k; while (i < n - 2 && x > X[i + 1]) i++; const h = X[i + 1] - X[i], t = Math.min(1, (x - X[i]) / h), u = t * t, v = u * t; o[k] = (2 * v - 3 * u + 1) * Y[i] + (v - 2 * u + t) * h * m[i] + (3 * u - 2 * v) * Y[i + 1] + (v - u) * h * m[i + 1]; } return o; };
  const C = smooth([0, 50, 90, 160, 240, 320, 360, 440, 500, 580, 660, 790, 890, 920], [0, 0, 0.10, 0.55, 0.85, 0.99, 1, 1, 0.62, 0.28, 0.20, 0.17, 0, 0]), TW = smooth([0, 50, 100, 200, 300, 360, 400, 440, 520, 620, 920], [0, -0.08, 0.12, 0.65, 0.97, 1, 0.80, 0.52, 0.14, 0.02, 0]);
  const AT = smooth([0, 20, 780, 855, 920], [0.12, 0, 0, 1, 0.12]), AV = smooth([0, 30, 440, 500, 560, 660, 770, 840, 905, 920], [0.10, 0, 0, 1, 0.92, 0.42, 0.36, 0.88, 0.22, 0.10]), SL = smooth([0, 70, 110, 320, 400, 920], [0, 0, 1, 0.85, 0, 0]), PU = smooth([0, 90, 250, 420, 920], [0.06, 0, 1, 0.62, 0.06]);
  const at = (c, x) => { const i = Math.min(459, x | 0), f = x - i; return c[i] + (c[i + 1] - c[i]) * f; }, RATES = [48, 62, 130];
  // a smooth line through points, never turning back
  const mono = (X, Y) => { const n = X.length, d = [], m = []; for (let i = 0; i < n - 1; i++) d.push((Y[i + 1] - Y[i]) / (X[i + 1] - X[i])); for (let i = 0; i < n; i++) m.push(i === 0 ? d[0] : i === n - 1 ? d[n - 2] : d[i - 1] * d[i] <= 0 ? 0 : 2 / (1 / d[i - 1] + 1 / d[i])); return x => { let i = 0; if (x <= X[0]) return Y[0]; if (x >= X[n - 1]) return Y[n - 1]; while (x > X[i + 1]) i++; const h = X[i + 1] - X[i], t = (x - X[i]) / h, u = t * t, v = u * t; return (2 * v - 3 * u + 1) * Y[i] + (v - 2 * u + t) * h * m[i] + (3 * u - 2 * v) * Y[i + 1] + (v - u) * h * m[i + 1]; }; };
  // the steps cut into the wall (half their length and breadth, corners, how deep; millimetres) with the turn of the fibres in each sheet; the round window; the wall's own curve there
  const PIT = SETS.heart.pit = { half: [[10.4, 8.0], [7.7, 5.9], [5.3, 4.1], [3.2, 2.5], [1.5, 1.15]], round: [2.6, 1.9, 1.35, 0.85, 0.42], deep: [0, 1.5, 3.0, 4.4, 5.7, 6.8], turn: [-100, -76, -50, -25], window: 12.5, bend: (b, u, v) => b[0] * u * u + b[1] * u * v + b[2] * v * v + b[3] * u + b[4] * v }, ROOM = SETS.heart.room = { w: 160, h: 152, d: 0.8, x0: -64, y0: -4 };
  const RING = [[-36, 75], [47, 80]];   // (where the valves' ring crosses the cut: its two ends)
  SETS.heart.out = mono([0, 0.14, 0.30, 0.48, 0.64, 0.78, 0.89, 1], [0, 0.10, 0.28, 0.39, 0.52, 0.74, 0.89, 1]);
  // the slow beats: heart_slow runs from 0 to 1 while they last (13.6 s from 202.4 s, eased by the timeline: undone here). Where the beat is, in beats: it joins the usual one at both ends, eight beats behind at the last
  const T0 = 202.4, LEN = 13.6, beatAt = mono([202.4, 203.9, 205.3, 205.9, 206.25, 207.35, 208.5, 209.0, 209.25, 210.3, 210.8, 211.5, 212.0, 213.1, 213.4, 214.0, 214.6, 216], [T0 * 62 / 60, 210, 210.42, 210.68, 211, 211.40, 211.47, 211.75, 212, 212.39, 212.42, 212.68, 213, 213.39, 213.42, 213.68, 214, (T0 + LEN) * 62 / 60 - 8]);
  SETS.heart.slow = v => { if (!(v > 0)) return 0; if (v >= 1) return -8; const t = T0 + LEN * (0.5 - Math.sin(Math.asin(1 - 2 * v) / 3)); return beatAt(t) - t * 62 / 60; };
  SETS.heart.curves = (o, t, rate, off = 0) => {
    if (rate < 40) { t *= 15 / 62; rate = 62; }   // (slow motion: the same beat, four times drawn out)
    let r = RATES[0]; for (let i = 1; i < 3; i++) if (Math.abs(RATES[i] - rate) < Math.abs(r - rate)) r = RATES[i]; if (Math.abs(r - rate) < 0.5) r = rate;   // (never through the rates between: the beats counted since the story began would race by)
    const T = 60000 / r, x = t * r / 60 + off, ms = (x - Math.floor(x)) * T, sy = 440 * Math.sqrt(T / 920), q = ms < sy ? 440 * ms / sy : 440 + 480 * (ms - sy) / (T - sy), i = Math.min(460, Math.max(0, q / 2));
    o.c = at(C, i); o.w = at(TW, i); o.a = at(AT, i); o.v = at(AV, i); o.s = at(SL, i); o.p = at(PU, i); return o;
  };
  // ================================================================ the load ==
  // numbers kept as steps, a column at a time, low bytes first (models/heart.py, codeval, codeidx)
  const cols = (u, n, c, sum = true) => { const r = new Int32Array(n * c); for (let k = 0; k < c; k++) { let v = 0; const a = 2 * k * n, b = a + n; for (let i = 0; i < n; i++) { const z = u[a + i] | u[b + i] << 8, d = (z >>> 1) ^ -(z & 1); v = sum ? v + d : d; r[i * c + k] = v; } } return r; };
  const index = (u, m) => { const o = new Uint16Array(m); let h = 0; for (let i = 0; i < m; i++) { const v = h - (u[i] | u[m + i] << 8); o[i] = v; if (v === h) h++; } return o; };
  const oct = (x, y, z, o, i) => { const s = Math.abs(x) + Math.abs(y) + Math.abs(z) || 1; x /= s; y /= s; if (z < 0) { const a = (1 - Math.abs(y)) * (x < 0 ? -1 : 1), b = (1 - Math.abs(x)) * (y < 0 ? -1 : 1); x = a; y = b; } o[i] = Math.round(32767 * x); o[i + 1] = Math.round(32767 * y); };
  // the cells' skin, once and for all of them (256 x 512, repeating: 64 thousandths of a millimetre along, some three cells round): r how the stripes waver, g the tone and the fine lines along, b the steps of the discs, a the slope across
  function* tile(out) {
    const W = 256, H = 512, o = new Uint8Array(4 * W * H), hsh = (i, j, s) => { let h = Math.imul(i, 374761393) + Math.imul(j, 668265263) + Math.imul(s, 1274126177); h = Math.imul(h ^ (h >>> 13), 1103515245); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
    const vno = (x, y, px, py, s) => { const i = Math.floor(x), j = Math.floor(y); let f = x - i, g = y - j; f = f * f * (3 - 2 * f); g = g * g * (3 - 2 * g); const i1 = (i + 1) % px, j1 = (j + 1) % py, a = hsh(i % px, j % py, s), b = hsh(i1, j % py, s), c = hsh(i % px, j1, s), d = hsh(i1, j1, s); return (a + (b - a) * f) * (1 - g) + (c + (d - c) * f) * g; };
    const hi = new Float32Array(W * H), sm = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
    for (let j = 0; j < H; j++) {
      const v = (j + 0.5) / H, step = Math.floor(vno(v * 16, 0.5, 16, 1, 7) * 6);
      for (let i = 0; i < W; i++) {
        const u = (i + 0.5) / W, k = 4 * (j * W + i), my = vno(v * 36, u * 3, 36, 3, 1), my2 = vno(v * 13, u * 2, 13, 2, 2), fine = vno(v * 109, u * 3, 109, 3, 3), l = v * 20 + 0.6 * my2, ln = sm(0.30, 0.46, Math.abs(l - Math.floor(l) - 0.5));
        o[k] = 255 * (0.5 + (0.13 * (my - 0.5) + 1.3 * (my2 - 0.5)) / 1.5); o[k + 1] = 255 * (0.70 + 0.34 * my + 0.30 * fine) * (1 - 0.38 * ln) / 1.4; o[k + 2] = 255 * (0.5 + (step - 2.5) / 5); hi[j * W + i] = 0.6 * my + 0.35 * fine - 0.55 * ln;
      }
      if ((j & 31) === 31) yield;
    }
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) o[4 * (j * W + i) + 3] = 255 * Math.min(1, Math.max(0, 0.5 + 1.1 * (hi[((j + 1) % H) * W + i] - hi[((j + H - 1) % H) * W + i])));
    out.skin = o;
  }
  function* make() {
    const A = n => MODELS.arr('heart', n), D = MODELS.meta('heart'), out = {}, geo = (m, ix, at) => { const g = new THREE.BufferGeometry(); g.setIndex(new THREE.BufferAttribute(ix, 1)); for (const k in at) g.setAttribute(k, new THREE.BufferAttribute(at[k][0], at[k][1], !!at[k][2])); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e4); return g; };
    // the field of the beat: a smooth curve through a coarse lattice
    const [nx, ny, nz] = D.beat.dim, L = D.beat.lo, Q = Float32Array.from(cols(A('beat'), nx * ny * nz, 7, false)); yield;
    const sy = nz * 7, sx = ny * sy; for (let i = 7; i < Q.length; i++) if (i % sy >= 7) Q[i] += Q[i - 7]; yield; for (let i = sy; i < Q.length; i++) if (i % sx >= sy) Q[i] += Q[i - sy]; for (let i = sx; i < Q.length; i++) Q[i] += Q[i - sx]; yield;
    const wx = [0, 0, 0, 0], wy = [0, 0, 0, 0], wz = [0, 0, 0, 0], ww = (w, f) => { const g = 1 - f; w[0] = g * g * g / 6; w[1] = 2 / 3 - f * f * (2 - f) / 2; w[2] = 2 / 3 - g * g * (2 - g) / 2; w[3] = f * f * f / 6; }, cl = (v, n) => (v < 0 ? 0 : v >= n ? n - 1 : v);
    const look = (x, y, z, o) => { x = (x - L[0]) / D.beat.cell; y = (y - L[1]) / D.beat.cell; z = (z - L[2]) / D.beat.cell; const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z); ww(wx, x - i); ww(wy, y - j); ww(wz, z - k); for (let c = 0; c < 7; c++) o[c] = 0;
      for (let a = 0; a < 4; a++) { const X = cl(i + a - 1, nx) * sx; for (let b = 0; b < 4; b++) { const Y = X + cl(j + b - 1, ny) * sy, w2 = wx[a] * wy[b]; for (let d = 0; d < 4; d++) { const q = Y + cl(k + d - 1, nz) * 7, w = w2 * wz[d]; for (let c = 0; c < 7; c++) o[c] += w * Q[q + c]; } } } for (let c = 0; c < 7; c++) o[c] *= D.beat.step; return o; };
    const o7 = new Float64Array(7), len = a => { const l = Math.hypot(...a); return a.map(x => x / l); }; let AX = null; { const o = len(D.focus.out), a0 = len(D.focus.along), d = a0[0] * o[0] + a0[1] * o[1] + a0[2] * o[2], a = len(a0.map((x, i) => x - d * o[i])), c = [o[1] * a[2] - o[2] * a[1], o[2] * a[0] - o[0] * a[2], o[0] * a[1] - o[1] * a[0]]; const f = D.focus.at.map((x, i) => x - o[i] * PIT.deep[PIT.deep.length - 1]), at = (v, l) => Array.from(look(...f.map((x, i) => x + v[i] * l), o7)); out.at = at(a, 0); out.atA = at(a, 2); out.atC = at(c, 2); out.atF = at(o, PIT.deep[PIT.deep.length - 1]); AX = [a, c, o]; } yield;
    // the normals of a mesh, points in one place taken as one (key: what else must be the same)
    const normals = (P, ix, n, key) => { const N = new Float32Array(3 * n), to = new Int32Array(n), m = new Map(); for (let i = 0; i < n; i++) { const k = key(i); if (k === null) { to[i] = i; continue; } const j = m.get(k); if (j === undefined) { m.set(k, i); to[i] = i; } else to[i] = j; }
      return { N, to, run: P => { N.fill(0); for (let t = 0; t < ix.length; t += 3) { const a = ix[t] * 3, b = ix[t + 1] * 3, c = ix[t + 2] * 3, ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], vx = P[c] - P[a], vy = P[c + 1] - P[a + 1], vz = P[c + 2] - P[a + 2], X = uy * vz - uz * vy, Y = uz * vx - ux * vz, Z = ux * vy - uy * vx; for (let q = 0; q < 3; q++) { const e = to[ix[t + q]] * 3; N[e] += X; N[e + 1] += Y; N[e + 2] += Z; } } } }; };
    const body = function* (name, uv, weld, more) {
      const m = D[name], n = m.n, ip = cols(A(name + '_p'), n, 3), ix = index(A(name + '_i'), 3 * m.tris), b = A(name + '_b'), pos = new Int16Array(4 * n), U = new Int16Array(4 * n), Aa = new Int16Array(4 * n), NN = new Int16Array(4 * n), P = new Float32Array(3 * n), P1 = new Float32Array(3 * n); yield;
      for (let i = 0; i < n; i++) { for (let k = 0; k < 3; k++) { pos[4 * i + k] = ip[3 * i + k]; P[3 * i + k] = ip[3 * i + k] * D.q + D.p0[k]; } look(P[3 * i], P[3 * i + 1], P[3 * i + 2], o7); for (let k = 0; k < 3; k++) { U[4 * i + k] = Math.round(500 * o7[k]); Aa[4 * i + k] = Math.round(1000 * o7[4 + k]); P1[3 * i + k] = P[3 * i + k] + o7[k]; } U[4 * i + 3] = Math.round(1000 * o7[3] * Math.PI / 180 ); Aa[4 * i + 3] = i < m.front ? 1 : 0; if ((i & 4095) === 4095) yield; }
      const at = { position: [pos, 4], aNN: [NN, 4, true] }; Object.assign(at, { aU: [U, 4], aA: [Aa, 4] }); if (more) more(at, P1, n, P);
      const N = normals(P, ix, n, i => { const w = weld(i, b, n, m); return w === null ? null : ip[3 * i] + 8192 * ip[3 * i + 1] + 67108864 * ip[3 * i + 2] + 549755813888 * w; }); yield; N.run(P); for (let i = 0; i < n; i++) { const e = 3 * N.to[i]; oct(N.N[e], N.N[e + 1], N.N[e + 2], NN, 4 * i); } yield; if (name !== 'gho') { N.run(P1); for (let i = 0; i < n; i++) { const e = 3 * N.to[i]; oct(N.N[e], N.N[e + 1], N.N[e + 2], NN, 4 * i + 2); } } yield;
      if (uv) { const q = cols(A(name + '_uv'), n, 2); at.aUv = [Uint16Array.from(q, v => Math.round(v * 65535 / D.uvq)), 2, true]; }
      const c = m.cols, bk = new Uint8Array(4 * n), v = (i, k) => Math.round(b[k * n + i] * 255 / 63); if (c <= 3) for (let i = 0; i < n; i++) for (let k = 0; k < c; k++) bk[4 * i + k] = v(i, k); else for (let i = 0; i < n; i++) { bk[4 * i] = v(i, 2); bk[4 * i + 1] = v(i, 3); bk[4 * i + 2] = v(i, 4); bk[4 * i + 3] = Math.round(0.5 * (v(i, 0) + v(i, 1))); }
      at.aBk = [bk, 4, true]; out[name] = geo(name, ix, at); yield;
    };
    yield* body('ext', true, () => 0); yield* body('int', true, (i, b, n, m) => (b[2 * n + i] > 31 ? (i < m.front ? 1 : 2) : 0));
    yield* body('val', false, () => 0, (at, P1, n, P) => { const d = cols(A('val_d'), n, 3), T = A('val_b'), a = new Int16Array(4 * n); for (let i = 0; i < n; i++) { for (let k = 0; k < 3; k++) { const v = d[3 * i + k] * D.q; a[4 * i + k] = Math.round(500 * v); P1[3 * i + k] = P[3 * i + k] + v; } a[4 * i + 3] = T[5 * n + i] > 31 ? 1 : 0; } at.aD = [a, 4]; });
    { const v = A('lines'); let i = 0; out.lines = D.lines.map(([k, n]) => { const pts = []; for (let j = 0; j < n; j++, i += 2) pts.push([v[i] * D.q, 0.35, v[i + 1] * D.q]); pts.push(pts[0]); return [k, pts]; }); }
    // the cells
    { const m = D.cel, n = m.n, p = cols(A('cel_p'), n, 3), q = cols(A('cel_n'), n, 3), s = cols(A('cel_a'), n, 4), b = A('cel_b'), P = new Int16Array(4 * n), N = new Int8Array(4 * n), bk = new Uint8Array(4 * n); yield; for (let i = 0; i < n; i++) { for (let k = 0; k < 3; k++) { P[4 * i + k] = p[3 * i + k]; N[4 * i + k] = q[3 * i + k]; } for (let k = 0; k < 4; k++) bk[4 * i + k] = Math.round(b[k * n + i] * 255 / 127); }
      out.cel = geo('cel', index(A('cel_i'), 3 * m.tris), { position: [P, 4], aNN: [N, 4, true], aS: [Int16Array.from(s), 4], aBk: [bk, 4, true] }); yield; const v = A('cel_t'), [c, l] = m.threads; out.fib = Array.from({ length: c }, (e, i) => Array.from({ length: l }, (e, j) => [0, 1, 2].map(k => v[3 * (i * l + j) + k] * D.q))).filter(p => p.every(q => Math.abs(q[0]) < 300 && Math.abs(q[1]) < 185)); }
    yield;
    // ---- what moves with the beat but is made here: a point's place, its share of the field (as body does it), its normal; quads turned to look the way the normal does
    const part = () => { const P = [], N = [], X = [], I = []; return { P, N, X, I, put(p, n, x) { P.push(p); N.push(n); X.push(x); return P.length - 1; }, quad(a, b, c, d) { const u = P[a], v = P[b], w = P[c], e = [v[0] - u[0], v[1] - u[1], v[2] - u[2]], f = [w[0] - u[0], w[1] - u[1], w[2] - u[2]], n = N[a], s = (e[1] * f[2] - e[2] * f[1]) * n[0] + (e[2] * f[0] - e[0] * f[2]) * n[1] + (e[0] * f[1] - e[1] * f[0]) * n[2]; if (s > 0) I.push(a, b, c, a, c, d); else I.push(a, c, b, a, d, c); } }; };
    const pack = (name, g, more) => { const n = g.P.length, p = new Int16Array(4 * n), U = new Int16Array(4 * n), A = new Int16Array(4 * n), NN = new Int16Array(4 * n); g.P.forEach((v, i) => { look(v[0], v[1], v[2], o7); for (let k = 0; k < 3; k++) { p[4 * i + k] = Math.round((v[k] - D.p0[k]) / D.q); U[4 * i + k] = Math.round(500 * o7[k]); A[4 * i + k] = Math.round(1000 * o7[4 + k]); } U[4 * i + 3] = Math.round(1000 * o7[3] * Math.PI / 180); oct(...g.N[i], NN, 4 * i); oct(...g.N[i], NN, 4 * i + 2); }); out[name] = geo(name, Uint16Array.from(g.I), Object.assign({ position: [p, 4], aU: [U, 4], aA: [A, 4], aNN: [NN, 4, true] }, more ? more(g, n) : {})); };
    // ---- the steps in the wall, and the round window: x along the cells of the deepest sheet, y across them, d how deep under the skin. X: open, light, edge, which picture; u, v there; x, y
    const [ax, ay, az] = AX, F = D.focus.at, B5 = D.focus.bend, spot3 = (x, y, d) => { const h = PIT.bend(B5, x, y) - d; return [0, 1, 2].map(k => F[k] + ax[k] * x + ay[k] * y + az[k] * h); }, dir = (x, y, z) => { const l = Math.hypot(x, y, z) || 1; return [0, 1, 2].map(k => (ax[k] * x + ay[k] * y + az[k] * z) / l); };
    const holeAt = (g, n) => { const bk = new Uint8Array(4 * n), uv = new Float32Array(2 * n), xy = new Float32Array(3 * n); g.X.forEach((x, i) => { for (let k = 0; k < 4; k++) bk[4 * i + k] = Math.round(255 * Math.min(1, Math.max(0, x[k]))); uv[2 * i] = x[4]; uv[2 * i + 1] = x[5]; const d = [0, 1, 2].map(k => D.p0[k] + D.q * Math.round((g.P[i][k] - D.p0[k]) / D.q) - F[k]); for (let k = 0; k < 3; k++) { xy[3 * i] += d[k] * ax[k]; xy[3 * i + 1] += d[k] * ay[k]; } });   // (aPit from the rounded places the points really get: else the picture tears where they lie close)
    return { aBk: [bk, 4, true], aUv: [uv, 2], aPit: [xy, 3] }; };
    {
      const g = part(), n = 88, H = PIT.half, R = PIT.round, m = H.length, sun = (x, y) => 0.5 + 0.5 * Math.min(1, Math.max(0, 0.5 + 0.9 * (0.62 * x + 0.66 * y)));    // (light from the upper left: the far lower right side of each step stands in it)
      const ring = (k, s = 1) => { const a = H[k][0] * s, b = H[k][1] * s, r = R[k] * s, o = [], per = 4 * (a + b - 2 * r) + 2 * Math.PI * r; for (let i = 0; i < n; i++) { let l = per * i / n; const seg = [[2 * (b - r), 0], [Math.PI * r / 2, 1], [2 * (a - r), 0], [Math.PI * r / 2, 1], [2 * (b - r), 0], [Math.PI * r / 2, 1], [2 * (a - r), 0], [Math.PI * r / 2, 1]]; let j = 0; while (j < 7 && l > seg[j][0]) l -= seg[j++][0]; const q = j >> 1, c = [1, 0, -1, 0][q], z = [0, 1, 0, -1][q]; let x, y, nx, ny; if (!(j & 1)) { const e = q & 1 ? b : a, w = (q & 1 ? a : b) - r; x = c * e - z * (l - w); y = z * e + c * (l - w); nx = c; ny = z; } else { const w = l / r, X = (q & 1 ? -1 : 1) * 1, cx = [a - r, -(a - r), -(a - r), a - r][q], cy = [b - r, b - r, -(b - r), -(b - r)][q], t = q * Math.PI / 2 + w; nx = Math.cos(t); ny = Math.sin(t); x = cx + r * nx; y = cy + r * ny; } o.push([x, y, nx, ny, per * i / n]); } return o; };
      const strip = (a, b) => { for (let i = 0; i < n; i++) { const j = (i + 1) % n; g.quad(a[i], a[j], b[j], b[i]); } };
      for (let k = 0; k < m; k++) {
        const o = ring(k), d0 = PIT.deep[k], d1 = PIT.deep[k + 1];
        // the side of the step: the cut ends of the sheets, a line of light along its upper edge
        const rows = [[d0 - (k ? 0 : 0.95), 1, 0.55], [d0 + 0.10, 0.96, 0.10], [(d0 + d1) / 2, 0.62, 0], [d1, 0.30, 0]].map(([d, op, ed]) => o.map(([x, y, nx, ny, l]) => { const s = Math.max(0.16, -(nx * -0.62 + ny * 0.66)); return g.put(spot3(x, y, d), dir(-nx, -ny, 0.45), [op, s, ed, 0.75, l / 5 + k * 0.37, d / 5 + k * 0.21, x, y]); })); for (let q = 0; q < 3; q++) strip(rows[q], rows[q + 1]);
        // its floor: the next sheet, its fibres turned; the last one is the picture the cells lie in
        if (k < m - 1) { const t = PIT.turn[k] * Math.PI / 180, c = Math.cos(t), s = Math.sin(t), i = ring(k + 1), ro = [0, 0.18, 0.55, 1].map(f => o.map((e, j) => { const x = e[0] + (i[j][0] - e[0]) * f, y = e[1] + (i[j][1] - e[1]) * f, shade = 0.40 + 0.60 * Math.min(1, f * 2.2), side = Math.max(0, e[2] * -0.62 + e[3] * 0.66), sh = 1 - 0.75 * side * Math.max(0, 1 - f * 2.0); return g.put(spot3(x, y, d1), dir(0, 0, 1), [shade, sh, 0, 0.75, (x * c + y * s) / 7 + k * 0.31, (y * c - x * s) / 7 + k * 0.47, x, y]); })); for (let q = 0; q < 3; q++) strip(ro[q], ro[q + 1]); }
        else { const fs = [0.35, 0.6, 0.8, 0.93, 1], ro = fs.map(f => ring(k, f).map(e => g.put(spot3(e[0], e[1], d1), dir(0, 0, 1), [f > 0.99 ? 0.5 : f > 0.9 ? 0.8 : 1, 1, 0, 0, 0, 0, e[0], e[1]]))); for (let q = 0; q + 1 < fs.length; q++) strip(ro[q + 1], ro[q]); const c = g.put(spot3(0, 0, d1), dir(0, 0, 1), [1, 1, 0, 0, 0, 0, 0, 0]); for (let i = 0; i < n; i++) g.quad(c, ro[0][i], ro[0][(i + 1) % n], ro[0][(i + 1) % n]); }
      }
      pack('pit', g, holeAt); yield;
    }
    {
      const g = part(), n = 72, W = PIT.window, rows = [[W + 0.05, -0.75, 1, 0.15, 0.75], [W, 0.4, 1, 0.12, 0.75], [W - 0.1, 2.4, 0.8, 0, 0.75], [W - 0.4, 4.8, 0.45, 0, 0.75], [W - 1.0, 8.4, 0.35, 0, 0.5], [W - 3.6, 12.0, 0.6, 0, 0.36], [W * 0.3, 13.6, 1, 0, 0.36], [0.05, 13.8, 1, 0, 0.36]].map(([r, d, op, ed, k], q) => Array.from({ length: n }, (e, i) => { const t = 2 * Math.PI * i / n, c = Math.cos(t), s = Math.sin(t); return g.put(spot3(r * c, r * s, d), dir(-c, -s, q > 4 ? 2 : 0.3), [op, Math.max(0.2, c * 0.62 - s * 0.66), ed, k, 2 * Math.PI * W * i / n / 5.236, d / 5, r * c, r * s]); }));
      for (let q = 0; q + 1 < rows.length; q++) for (let i = 0; i < n; i++) { const j = (i + 1) % n; g.quad(rows[q][i], rows[q][j], rows[q + 1][j], rows[q + 1][i]); }
      const m = 8, R = W + 0.35, r0 = 0.50, tor = Array.from({ length: n }, (e, i) => Array.from({ length: m }, (f, j) => { const t = 2 * Math.PI * i / n, a = 2 * Math.PI * j / m, c = Math.cos(t), s = Math.sin(t), r = R + r0 * Math.cos(a); return g.put(spot3(r * c, r * s, -0.75 - r0 * Math.sin(a)), dir(c * Math.cos(a), s * Math.cos(a), Math.sin(a)), [1, 1, 0, 1, 0, 0, r * c, r * s]); }));   // (its fine ivory ring)
      for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) g.quad(tor[i][j], tor[(i + 1) % n][j], tor[(i + 1) % n][(j + 1) % m], tor[i][(j + 1) % m]);
      pack('win', g, holeAt); yield;
    }
    // ---- lines from the tip to the base, on the skin: how far it is from the middle of the heart each way, smoothed
    {
      const C = [0, 0, 44], nt = 72, nf = 44, R = new Float32Array(nt * nf), q = D.ext.n, ip = out.ext.attributes.position.array; for (let i = 0; i < q; i++) { const x = ip[4 * i] * D.q + D.p0[0] - C[0], y = ip[4 * i + 1] * D.q + D.p0[1] - C[1], z = ip[4 * i + 2] * D.q + D.p0[2] - C[2], r = Math.hypot(x, y, z), f = Math.acos(-z / r) / Math.PI * 180 / 2.5; if (f >= nf) continue; let t = Math.atan2(y, x) / (2 * Math.PI) * nt; if (t < 0) t += nt; const k = (Math.round(t) % nt) * nf + Math.floor(f); if (r > R[k]) R[k] = r; }
      for (let q = 0; q < 6; q++) { const O = R.slice(); for (let t = 0; t < nt; t++) for (let f = 0; f < nf; f++) { let s = 0, w = 0; for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const g = f + b; if (g < 0 || g >= nf) continue; const v = O[((t + a + nt) % nt) * nf + g]; if (v > 0) { s += v; w++; } } if (w) R[t * nf + f] = q < 3 ? Math.max(O[t * nf + f], s / w) : s / w; } }
      const at = (t, f) => { const a = ((t % nt) + nt) % nt, i = Math.floor(a), g = Math.min(nf - 1.001, Math.max(0, f)), j = Math.floor(g), u = a - i, v = g - j, r = (a, b) => R[(a % nt) * nf + b], d = (r(i, j) * (1 - u) + r(i + 1, j) * u) * (1 - v) + (r(i, j + 1) * (1 - u) + r(i + 1, j + 1) * u) * v + 0.7, T = t / nt * 2 * Math.PI, P = f * 2.5 * Math.PI / 180; return [C[0] + d * Math.sin(P) * Math.cos(T), C[1] + d * Math.sin(P) * Math.sin(T), C[2] - d * Math.cos(P)]; };
      const g = part(), many = 12, len_ = 40, k = 6; out.cords = [];
      for (let i = 0; i < many; i++) { const t = (i + 0.35) * nt / many, L = Array.from({ length: len_ }, (e, j) => at(t, 4.4 + 35.7 * j / (len_ - 1))); out.cords.push(L.filter((e, j) => !(j & 1) || j === len_ - 1)); let old = null;
        for (let j = 0; j < len_; j++) { const a = L[Math.max(0, j - 1)], b = L[Math.min(len_ - 1, j + 1)], T = len([b[0] - a[0], b[1] - a[1], b[2] - a[2]]), o = len([L[j][0] - C[0], L[j][1] - C[1], L[j][2] - C[2]]), S = len([T[1] * o[2] - T[2] * o[1], T[2] * o[0] - T[0] * o[2], T[0] * o[1] - T[1] * o[0]]), O = [S[1] * T[2] - S[2] * T[1], S[2] * T[0] - S[0] * T[2], S[0] * T[1] - S[1] * T[0]], r = 0.62 * Math.min(1, 0.35 + j / 6, 0.35 + (len_ - 1 - j) / 4), row = Array.from({ length: k }, (e, q) => { const w = 2 * Math.PI * q / k, n = [0, 1, 2].map(c => S[c] * Math.cos(w) + O[c] * Math.sin(w)); return g.put(L[j].map((v, c) => v + r * n[c]), n, null); }); if (old) for (let q = 0; q < k; q++) g.quad(old[q], old[(q + 1) % k], row[(q + 1) % k], row[q]); old = row; } }
      pack('cord', g); yield;
    }
    // ---- the ring of the valves, in the face of the cut; the rooms at rest, as a small picture
    { const [a, b] = RING; out.ring = { rest: Array.from({ length: 15 }, (e, i) => { const f = i / 14; return [a[0] + (b[0] - a[0]) * f, 0.8, a[1] + (b[1] - a[1]) * f]; }) }; out.ring.b = (b[1] - a[1]) / (b[0] - a[0]); out.ring.a = a[1] - out.ring.b * a[0]; out.ring.ticks = [0.08, 0.25, 0.42, 0.58, 0.75, 0.92].map(f => { const x = a[0] + (b[0] - a[0]) * f, z = out.ring.a + out.ring.b * x; return [[x, 0.8, z], [x, 0.8, z - 1]]; }); let s = 0; for (const f of [0.25, 0.5, 0.75]) s += look(a[0] + (b[0] - a[0]) * f, 0, a[1] + (b[1] - a[1]) * f, o7)[2] / 3; out.ringAt = [a[0] - 4, a[1], s]; }
    { const { w, h, d, x0, y0 } = ROOM, o = new Float32Array(w * h), polys = out.lines.filter(l => l[0]).map(l => l[1]); for (let j = 0; j < h; j++) for (const sub of [0.25, 0.75]) { const y = y0 + (j + sub) * d; for (const P of polys) { const X = []; for (let i = 0; i + 1 < P.length; i++) { const a = P[i], b = P[i + 1]; if ((a[2] <= y) !== (b[2] <= y)) X.push(a[0] + (b[0] - a[0]) * (y - a[2]) / (b[2] - a[2])); } X.sort((a, b) => a - b); for (let i = 0; i + 1 < X.length; i += 2) { const s = (X[i] - x0) / d, e = (X[i + 1] - x0) / d; for (let c = Math.max(0, Math.floor(s)); c < Math.min(w, Math.ceil(e)); c++) o[j * w + c] += 0.5 * Math.max(0, Math.min(c + 1, e) - Math.max(c, s)); } } }
      const u = out.room = new Uint8Array(w * h); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { let s = 0; for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) s += Math.min(1, o[Math.min(h - 1, Math.max(0, j + a)) * w + Math.min(w - 1, Math.max(0, i + b))]); u[j * w + i] = Math.round(255 * s / 9); } yield; }
    // ---- the engine in the window: x along it, thousandths of a millimetre. aE: which part (0 disc, 1 thick, 2 thin, 3 spring, 4 head), and what it needs to move
    {
      const P = [], N = [], Cc = [], E = [], I = [], put = (p, n, c, e) => { P.push(...p); N.push(...n); Cc.push(...c); E.push(...e); return P.length / 3 - 1; }, hsh = i => { const s = Math.sin(i * 12.9898) * 43758.5453; return s - Math.floor(s); };
      const tube = (pts, rad, k, col, e) => { let old = null; for (let j = 0; j < pts.length; j++) { const a = pts[Math.max(0, j - 1)], b = pts[Math.min(pts.length - 1, j + 1)], T = len([b[0] - a[0], b[1] - a[1], b[2] - a[2]]), u = len(Math.abs(T[1]) < 0.9 ? [T[2], 0, -T[0]] : [0, -T[2], T[1]]), v = [T[1] * u[2] - T[2] * u[1], T[2] * u[0] - T[0] * u[2], T[0] * u[1] - T[1] * u[0]], r = rad(j), row = []; for (let q = 0; q < k; q++) { const w = 2 * Math.PI * q / k, n = [0, 1, 2].map(c => u[c] * Math.cos(w) + v[c] * Math.sin(w)); row.push(put(pts[j].map((x, c) => x + r * n[c]), n, col, e(j))); } if (old) for (let q = 0; q < k; q++) { const a = old[q], b = old[(q + 1) % k], c = row[(q + 1) % k], d = row[q]; I.push(a, b, c, a, c, d); } old = row; } };
      const ball = (o, r, col, e, k = 6, m = 4) => { const id = []; for (let j = 0; j <= m; j++) for (let i = 0; i < k; i++) { const t = Math.PI * j / m, w = 2 * Math.PI * (i + 0.5 * (j & 1)) / k, n = [Math.cos(t), Math.sin(t) * Math.cos(w), Math.sin(t) * Math.sin(w)]; id.push(put([o[0] + r[0] * n[0], o[1] + r[1] * n[1], o[2] + r[2] * n[2]], n, col, e)); } for (let j = 0; j < m; j++) for (let i = 0; i < k; i++) { const a = id[j * k + i], b = id[j * k + (i + 1) % k], c = id[(j + 1) * k + (i + 1) % k], d = id[(j + 1) * k + i]; I.push(a, d, c, a, c, b); } };
      const lin = h => [1, 3, 5].map(k => Math.pow(parseInt(h.slice(k, k + 2), 16) / 255, 2.2)), THICK = lin('#d9553c'), HEADC = lin('#ff8a5c'), THIN = lin('#9fb6c9'), THIN2 = lin('#7f98b0'), GOLDC = lin('#f2b84b'), DISC = lin('#e9dcc0'), DISC2 = lin('#c9b48c'), S = 0.52, far = 0.86, thick = [], thin = [];
      for (let i = -3; i <= 3; i++) for (let j = -3; j <= 3; j++) { const y = S * (i + 0.5 * j), z = S * 0.866 * j; if (Math.hypot(y, z) < far && z > -0.5) thick.push([y, z]); for (const [a, b] of [[0.5, 0.289], [0, 0.577]]) { const Y = y + S * a, Z = z + S * b; if (Math.hypot(Y, Z) < far + 0.06 && Z > -0.36) thin.push([Y, Z]); } }
      for (const [y, z] of thick) { tube([-0.8, -0.76, -0.7, 0, 0.7, 0.76, 0.8].map(x => [x, y, z]), j => [0.004, 0.052, 0.074, 0.074, 0.074, 0.052, 0.004][j], 9, THICK, () => [1, 0, 0, 0]);
        for (const s of [-1, 1]) for (let r = 0; r < 9; r++) for (let q = 0; q < 3; q++) { const x = s * (0.14 + 0.074 * r), w = r * 0.7 + q * 2.0944 + (s > 0 ? 0.4 : 0) + y * 5, c = Math.cos(w), d = Math.sin(w); if (z + d * 0.1 < -0.25) continue; ball([x + s * 0.02, y + 0.106 * c, z + 0.106 * d], [0.040, 0.040, 0.040], HEADC, [4, y, z, x], 5, 3); }
        for (const s of [-1, 1]) { const n = 38, w0 = y * 9 + z * 5, pts = Array.from({ length: n }, (e, j) => { const f = j / (n - 1), a = w0 + f * 2 * Math.PI * 5.5, e2 = Math.min(1, f * 8, (1 - f) * 8); return [0, y + 0.092 * e2 * Math.cos(a), z + 0.092 * e2 * Math.sin(a)]; }); const p3 = pts.map((p, j) => [s * (0.5 * j / (n - 1)), p[1], p[2]]); const from = P.length / 3; tube(p3, () => 0.030, 5, GOLDC, j => [3, s, j / (n - 1), 0]); for (let i = from; i < P.length / 3; i++) { const j = Math.floor((i - from) / 5); P[3 * i] -= p3[j][0]; } } }
      for (const [y, z] of thin) for (const s of [-1, 1]) for (const o of [0, 1]) { const n = 18; tube(Array.from({ length: n }, (e, j) => { const f = j / (n - 1), a = f * 14 + o * Math.PI + y * 7; return [-s * 1.02 * f, y + 0.026 * Math.cos(a), z + 0.026 * Math.sin(a)]; }), j => (j === n - 1 ? 0.010 : 0.029), 5, o ? THIN : THIN2, () => [2, s, 0, 0]); }
      for (const s of [-1, 1]) { const k = 40, R = far + 0.10, t = 0.035, prof = [[0, -t], [R - 0.02, -t], [R, -t + 0.02], [R, t - 0.02], [R - 0.02, t], [0, t]], pn = [[0, -1], [0, -1], [0.8, -0.6], [0.8, 0.6], [0, 1], [0, 1]]; const id = prof.map(([r, x], q) => Array.from({ length: k }, (e, i) => { const w = 2 * Math.PI * i / k, c = Math.cos(w), d = Math.sin(w); return put([x, r * c, r * d], [pn[q][1], pn[q][0] * c, pn[q][0] * d], DISC2, [0, s, 0, 0]); })); for (let q = 0; q + 1 < id.length; q++) for (let i = 0; i < k; i++) { const j = (i + 1) % k; I.push(id[q][i], id[q][j], id[q + 1][j], id[q][i], id[q + 1][j], id[q + 1][i]); }
        for (const [y, z] of thin.concat(thick)) for (const o of [-1, 1]) ball([o * 0.045, y, z], [0.040, 0.060, 0.060], DISC, [0, s, 0, 0], 6, 3); }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(Float32Array.from(P), 3)); g.setAttribute('normal', new THREE.BufferAttribute(Float32Array.from(N), 3)); g.setAttribute('color', new THREE.BufferAttribute(Float32Array.from(Cc), 3)); g.setAttribute('aE', new THREE.BufferAttribute(Float32Array.from(E), 4)); g.setIndex(P.length / 3 < 65536 ? new THREE.BufferAttribute(Uint16Array.from(I), 1) : new THREE.BufferAttribute(Uint32Array.from(I), 1)); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e4); out.eng = g; yield;
    }
    yield* tile(out);
    return out;
  }
  let job = null; SETS.heart.got = null;
  SETS.heart.prep = ms => {
    if (SETS.heart.got) return true; if (!MODELS.prep('heart', ms)) return false; const t = performance.now(), most = Math.max(4, ms || 8); job = job || MODELS.away('heart/geo', make)();
    while (performance.now() - t < most) { const r = job.next(); if (r.done) { SETS.heart.got = r.value; job = null; return true; } } return false;
  };
  SETS.heart.heavy = true; SETS.heart.fit = { heart: [0, 0, 0.3, 0, 0, 0], open: [0, 0, 0.1, 0, 0, 0], twist: [0, 0, 0.1, 0, 0, 0], home: MUSCLE_DATA.join.home.fit }; SETS.heart.narrow = { heart: 1.15, open: 1.1, twist: 1.1, home: 1.2 };
})();
