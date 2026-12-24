// The healthy tile, 640 um of a slide, on glass (src/models/slice.py, data/slice.bin): a slice painted from where its cells sit.
//   slice_found  the computer's line runs over it, 0 to 1, and leaves a light at every cell it found
//   slice_zoom   1: the square of the poster's patch fills the view, just as sets/land.js draws it flat
//   slice_cut    a line of light runs round that square (to .5), then the rest falls away (to 1)
//   slice_lay   0 still part of the block (sets/block.js), then a film that comes off it from one side, 1 flat on the lit glass
//   slice_all   the study's other slides come up on a wall behind it
//   slice_only   0 the picture, 1 only the places
const SLICE_UM = 1 / 230;
SETS.slice = function (K) {
  const { clamp, lerp } = K, set = K.newSet('slice'), H = LK.file('slice'), side = H.side, cell = LK.array('slice', 'cell'), n = cell.length / 3, m = H.margin, sq = [H.patch[0] - m, H.patch[1] - m, H.patch[2] + 2 * m], mid = side / 2;
  const U = { uPic: { value: LK.pic('slice', 'pic') }, uFine: { value: LK.pic('land', 'pic') }, uSq: { value: new THREE.Vector4(sq[0], sq[1], 1 / sq[2], 1 / side) }, uFound: { value: 0 }, uZoom: { value: 0 }, uCut: { value: 0 }, uOnly: { value: 0 }, uLay: { value: 1 }, uKey: { value: LK.V3(LK.file('land').sun) }, uKeyC: { value: LK.V3(LAND_DAY[0]) }, uSkyC: { value: LK.V3(LAND_DAY[1]) }, uGndC: { value: LK.V3(LAND_DAY[2]) } };
  const VERT = `uniform vec3 uKey; uniform vec4 uSq; uniform float uLay, uT; varying vec3 vN, vP, vK, vY; varying vec2 vO; varying float vSd;
float lift(vec2 q) { float x = q.x / ${side.toFixed(2)} + .5, z = q.y / ${side.toFixed(2)} + .5, f = x * .8 + z * .2, a = smoothstep(0., 1., clamp(uLay * 2.9 - f * .85, 0., 1.)), b = smoothstep(0., 1., clamp((uLay - .56) * 3.2 - (1. - f) * .38, 0., 1.)), air = a * (1. - b); return 92. * air + air * 7. * sin(x * 5. + z * 3. - uLay * 11.) * (.6 + .4 * sin(z * 4.)); }
void main() { vec2 q = position.xz; float h = lift(q), hx = lift(q + vec2(4., 0.)), hz = lift(q + vec2(0., 4.)); vec4 mv = modelViewMatrix * vec4(q.x, h + position.y, q.y, 1.); gl_Position = projectionMatrix * mv; vP = mv.xyz; vN = normalMatrix * normalize(vec3(h - hx, 4., h - hz)); vK = normalize(normalMatrix * uKey); vY = normalize(normalMatrix * vec3(0., 1., 0.)); vO = q + ${mid.toFixed(3)}; vSd = h; }`;
  const FRAG = `uniform sampler2D uPic, uFine; uniform vec4 uSq; uniform float uA, uFound, uZoom, uCut, uOnly, uLay; uniform highp sampler3D uGr; varying vec3 vN, vP, vK, vY; varying vec2 vO; varying float vSd; ${LK.GLSL.FIN}${LK.GLSL.LIGHT}
void main() {
#ifdef DISSOLVE
  if (grid(gl_FragCoord.xy) >= uA * 1.05) discard;
#endif
  vec2 b = (vO - uSq.xy) * uSq.z, e = abs(b - .5); float out1 = max(e.x, e.y) - .5, inside = step(out1, 0.), go = clamp(uCut * 2. - 1., 0., 1.);
  float ns = texture(uGr, vec3(vO * .006, .4)).x * .5 + texture(uGr, vec3(vO * .02, .7)).x * .3; if (out1 > 0. && go > 0. && ns + out1 * -.18 < go * 1.15 - .12) discard;
  vec3 N = normalize(vN), V = normalize(-vP); vec3 pic = texture2D(uPic, vO * uSq.w).rgb; pic = mix(pic, texture2D(uFine, clamp(b, 0., 1.)).rgb, inside * smoothstep(.0, .35, uZoom)); 
  float glass = smoothstep(.93, 1., uLay), hole = smoothstep(mix(.56, .80, glass), mix(.70, .90, glass), min(pic.r, pic.g)); if (hole > .5 && glass <= 0.) discard; if (!gl_FrontFacing) N = -N; pic = mix(pic, vec3(.93) * glass, hole);   // (the lamp under the glass comes on slowly)
  pic *= mix(vec3(.98, .84, .84), vec3(1.), smoothstep(.85, 1., uLay));
  vec3 c = lit(pic, N, V, vK, vY, 1., 1., 1., .5 * (1. - glass), mix(.35, .10, glass)); c = mix(c, pow(pic, vec3(1.45)) * 1.85 * vec3(1., .985, .955), .80 * glass); c = mix(c, vec3(.0270, .0300, .0460), hole * (1. - smoothstep(0., .55, glass)));   // (on the glass the light comes up through it: a hole is the dark glass at first)
  float x = vO.x * uSq.w, ln = uFound * 1.08 - .04, on = smoothstep(0., .07, uFound) * (1. - smoothstep(.95, 1., uFound)); c *= 1. - .30 * uOnly - on * .12 * step(ln, x); c += on * vec3(.10, .75, .70) * (exp(-abs(x - ln) * 260.) * 1.6 + exp(-max(ln - x, 0.) * 26.) * step(x, ln) * .28);
  // the cut: a bright point that runs round the square and leaves a line
  float w = max(fwidth(b.x), fwidth(b.y)), rim = 1. - smoothstep(w * 1.2, w * 2.6 + .0016, abs(out1)); vec2 d = b - .5; float an = d.y < -abs(d.x) ? .125 + d.x * .25 : d.x > abs(d.y) ? .375 + d.y * .25 : d.y > abs(d.x) ? .625 - d.x * .25 : .875 - d.y * .25; float at = min(uCut * 2.06, 1.03), run = step(.001, uCut) * smoothstep(0., .01, at - an);
  float hot = run * exp(-max(at - an, 0.) * 14.); c = mix(c, vec3(.10, .62, .58) * 1.5 + vec3(1.2, 1.1, .9) * hot * 2., rim * run * (1. - go * .999)); c += exp(-abs(out1) * 60.) * run * vec3(.05, .4, .38) * (.25 + hot) * (1. - go);
  c = mix(c, c * .30, uOnly); gl_FragColor = fin(c, 1.);
}`;
  const G = new THREE.Group(); set.group.add(G); const film = new THREE.PlaneGeometry(side, side, 48, 48); film.rotateX(-Math.PI / 2); film.translate(0, .25, 0); const sl = LK.show(set, new THREE.Mesh(film), soft => LK.mat(set, VERT, FRAG, U, { side: THREE.DoubleSide, defines: soft ? { DISSOLVE: 1 } : {} })); sl.name = 'slice'; G.add(sl);
  const gl = LK.show(set, new THREE.Mesh(new THREE.BoxGeometry(side + 90, 11, side + 90)), soft => glassMat(set, soft)); gl.name = 'glass'; gl.position.y = -10.6; gl.renderOrder = -1; G.add(gl);
  // a light at every cell found
  const g = new THREE.InstancedBufferGeometry(), ico = new THREE.IcosahedronGeometry(1, 2); g.setAttribute('position', ico.attributes.position); { const p = new Float32Array(4 * n), r = K.rng(8); for (let i = 0; i < n; i++) p.set([cell[3 * i], cell[3 * i + 1], 1.55 + .35 * r(), r()], 4 * i); g.setAttribute('iP', new THREE.InstancedBufferAttribute(p, 4)); g.instanceCount = n; } ico.dispose();
  const dots = LK.show(set, new THREE.Mesh(g), soft => LK.mat(set, `attribute vec4 iP; uniform vec4 uSq; uniform float uFound, uCut; varying vec3 vN, vP; varying float vF; void main() { float x = iP.x * uSq.w, ln = uFound * 1.08 - .04, k = clamp((ln - x) * 26., 0., 1.); vF = exp(-max(ln - x, 0.) * 26.); vec2 e = abs((iP.xy - uSq.xy) * uSq.z - .5); float go = clamp(uCut * 2. - 1., 0., 1.); if (max(e.x, e.y) > .5) k *= 1. - smoothstep(.0, .16, go - .14 * iP.w); k = k * (1. + .9 * sin(k * 3.1416)); vec4 mv = modelViewMatrix * vec4(vec3(iP.x - ${mid.toFixed(3)}, iP.z * .5, iP.y - ${mid.toFixed(3)}) + position * iP.z * .80 * k, 1.); gl_Position = projectionMatrix * mv; vP = mv.xyz; vN = normalMatrix * position; }`,
    `uniform float uA; varying vec3 vN, vP; varying float vF; ${LK.GLSL.FIN} void main() {
#ifdef DISSOLVE
  if (grid(gl_FragCoord.xy) >= uA * 1.05) discard;
#endif
  float f = max(dot(normalize(vN), normalize(-vP)), 0.); vec3 c = mix(vec3(.10, .72, .66), vec3(.95, .97, 1.), .30 + .35 * f * f) * (.55 + 1.5 * f * f) * (1. + vF * 1.2); gl_FragColor = fin(c, 1.); }`, U, { defines: soft ? { DISSOLVE: 1 } : {} })); dots.name = 'cells found'; G.add(dots);
  // and a ring round it, so that the nucleus it found stays to be seen
  const rg = new THREE.InstancedBufferGeometry(); { const p = [], ix = [], m = 20; for (let i = 0; i <= m; i++) { const a = i / m * 6.28319; p.push(Math.cos(a), 0, Math.sin(a), .84 * Math.cos(a), 1, .84 * Math.sin(a)); if (i) ix.push(2 * i - 2, 2 * i - 1, 2 * i, 2 * i, 2 * i - 1, 2 * i + 1); } rg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(p), 3)); rg.setIndex(ix); rg.setAttribute('iP', g.attributes.iP); rg.instanceCount = n; }
  const rings = LK.show(set, new THREE.Mesh(rg), soft => LK.mat(set, `attribute vec4 iP; uniform vec4 uSq; uniform float uFound, uCut; varying float vF; void main() { float x = iP.x * uSq.w, ln = uFound * 1.08 - .04, k = clamp((ln - x) * 20., 0., 1.); vF = exp(-max(ln - x, 0.) * 18.); vec2 e = abs((iP.xy - uSq.xy) * uSq.z - .5); float go = clamp(uCut * 2. - 1., 0., 1.); k *= 1. - smoothstep(.0, .5, go - .3 * iP.w); float r = (5.4 + 5. * (1. - k) * (1. - k)) * step(.001, k) * (position.y > .5 ? (1. - .16 * smoothstep(0., .5, k)) / .84 : 1.); gl_Position = projectionMatrix * modelViewMatrix * vec4(iP.x - ${mid.toFixed(3)} + position.x * r, .75, iP.y - ${mid.toFixed(3)} + position.z * r, 1.); }`,
    `uniform float uA; varying float vF; ${LK.GLSL.FIN} void main() {
#ifdef DISSOLVE
  if (grid(gl_FragCoord.xy) >= uA * 1.05) discard;
#endif
  gl_FragColor = fin(mix(vec3(.010, .23, .27), vec3(.35, 1.6, 1.5), vF), 1.); }`, U, { side: THREE.DoubleSide, defines: soft ? { DISSOLVE: 1 } : {} })); rings.name = 'rings'; G.add(rings);
  // the study's other slides, glass by glass on a wall of light behind this one (drawn, as this one is: none is a picture of a real slide)
  const wall = new THREE.InstancedBufferGeometry(), nW = TDATA.D.labels.length - 1, ROWS = 4; { const q = new THREE.PlaneGeometry(1, 1); wall.setAttribute('position', q.attributes.position); wall.setIndex(q.index); const p = new Float32Array(4 * nW), w = new Float32Array(4 * nW), r = K.rng(21), per = Math.ceil(nW / ROWS); for (let i = 0; i < nW; i++) { const row = i % ROWS, k = Math.floor(i / ROWS), a = (k - (per - 1) / 2) * .066 + (row % 2 ? .016 : -.016); p.set([3.5 * Math.sin(a), .34 + row * .40, .9 - 3.5 * Math.cos(a), a], 4 * i); w.set([r(), r(), r(), r()], 4 * i); } wall.setAttribute('iP', new THREE.InstancedBufferAttribute(p, 4)); wall.setAttribute('iW', new THREE.InstancedBufferAttribute(w, 4)); wall.instanceCount = nW; }
  U.uAll = { value: 0 };
  const others = LK.show(set, new THREE.Mesh(wall), () => { const m = LK.mat(set, `attribute vec4 iP, iW; uniform float uAll; varying vec2 vQ; varying vec4 vW; varying float vS; void main() { float k = clamp(uAll * 1.8 - .5 * (iP.w * .5 + .5) - .3 * iW.x, 0., 1.); k = k * k * (3. - 2. * k); vS = k; vQ = position.xy; vW = iW; float c = cos(iP.w), s = sin(iP.w); vec3 q = vec3(position.x * .128, position.y * .345, 0.); gl_Position = projectionMatrix * modelViewMatrix * vec4(iP.x + q.x * c, iP.y + q.y + (1. - k) * -.12, iP.z + q.x * s, 1.); }`,
    `uniform sampler2D uPic; uniform highp sampler3D uGr; uniform float uA; varying vec2 vQ; varying vec4 vW; varying float vS; ${LK.GLSL.FIN} void main() {
  vec2 e = .5 - abs(vQ), q = vQ * vec2(.128, .345); float w = fwidth(vQ.x) * 1.5, lab = smoothstep(.30, .305, vQ.y), rim = (1. - smoothstep(.0, .02 + w, min(e.x, e.y * 2.7)));
  // a piece of tissue, its outline uneven, pink on the lit glass
  vec2 t = (q - vec2(0., -.028)) * mat2(cos(vW.y * 6.3), sin(vW.y * 6.3), -sin(vW.y * 6.3), cos(vW.y * 6.3)); t *= vec2(1., .50 + .4 * vW.z); float n = texture(uGr, vec3(t * 3.2 + vW.xy * 7., vW.z)).x - .5, n2 = texture(uGr, vec3(t * 11. + vW.zw * 5., vW.x)).x - .5, d = length(t) + n * .075 + n2 * .016, in1 = smoothstep(.058, .055, d);
  vec3 pic = texture2D(uPic, fract(t * 7. + vW.zw)).rgb; pic = mix(pic, vec3(.80, .42, .58), .45) * mix(vec3(.95, .80, .92), vec3(1.05, .92, .90), vW.w); vec3 lit1 = vec3(.60, .60, .58) * (.75 + .25 * smoothstep(0., .2, min(e.x, e.y))), c = mix(lit1, pic * .92, in1); c = mix(c, vec3(.30, .34, .40), lab * .9); c = mix(c, vec3(.16, .30, .34), rim * .8); float a = vS * uA; gl_FragColor = vec4(fin(c * .80, 1.).rgb * a, a); }`, U, { side: THREE.DoubleSide }); m.transparent = true; m.blending = THREE.CustomBlending; m.blendSrc = THREE.OneFactor; m.blendDst = THREE.OneMinusSrcAlphaFactor; m.blendEquation = THREE.AddEquation; m.depthWrite = false; return m; }); others.name = 'the other slides'; others.renderOrder = -4; set.group.add(others);
  const st = k => k * k * (3 - 2 * k), c0 = [sq[0] + sq[2] / 2 - mid, sq[1] + sq[2] / 2 - mid];
  return Object.assign(set, {
    params: { slice_a: 0, slice_found: 0, slice_zoom: 0, slice_cut: 0, slice_only: 0, slice_lay: 1, slice_all: 0 }, n,
    update(S) { const z = st(clamp(S.slice_zoom, 0, 1)), k = Math.exp(lerp(Math.log(SLICE_UM), Math.log(LAND_UM), z)), q = (k - SLICE_UM) / (LAND_UM - SLICE_UM); G.scale.setScalar(k); G.position.set(-c0[0] * k * q, 0, -c0[1] * k * q); U.uFound.value = S.slice_found; U.uZoom.value = z; U.uCut.value = S.slice_cut; U.uOnly.value = S.slice_only; rings.visible = dots.visible = S.slice_found > .001; if (S.slice_cut > .99) rings.visible = false; BACK.want = Math.max(BACK.want, .22 * S.slice_a); U.uLay.value = S.slice_lay; U.uAll.value = S.slice_all; this.lens = (1 - .97 * S.slice_all) * (.3 + .7 * S.slice_lay); others.visible = S.slice_all > .001; gl.visible = S.slice_cut < .52 && S.slice_lay > .45; gl.position.y = -6.2 - 260 * Math.pow(1 - clamp((S.slice_lay - .45) / .4, 0, 1), 2); },
    anchors: { patch: [c0[0] * SLICE_UM, .02, c0[1] * SLICE_UM], edge: [0, .02, mid * SLICE_UM], vein: [-.02, .05, .02], wide: [(TDATA.D.patch.hole[0] - TDATA.D.patch.side / 2) * LAND_UM, .05, (TDATA.D.patch.side / 2 - TDATA.D.patch.hole[1]) * LAND_UM] },
    cam: { default: [-12, 46, 3.9, 0, .02, 0], whole: [-12, 50, 3.7, 0, .02, 0], low: [-30, 24, 3.0, 0, .04, 0], flat: [0, 62, 3.4, 0, 0, 0], near: [-10, 40, 2.4, 0, 0, 0], all: [-5, 9, 5.3, 0, .66, -.9] },
    controls: [{ key: 'found', label: 'Cells', options: [['1', 'Found'], ['0', 'Not marked']] }, { key: 'view', label: 'View', options: [['whole', 'Whole'], ['near', 'Near']] }], explore(c) { return { slice_lay: 1, slice_found: +c.found }; },
  });
};
SETS.slice.prep = () => LK.need('slice', 'land') && LK.pics('slice', [['pic', { srgb: 1 }]]) && LK.pics('land', [['pic', { srgb: 1 }]]);
