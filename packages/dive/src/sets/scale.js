// STUB (WP0): the scale (src/SPEC.md, section 6), always on screen, until its builder (WP1) replaces this file: the
// sliding tick ruler (one LineSegments, its ticks placed in the shader from one uniform, uLogL) and the ladder of powers
// of ten with its bead (one Points). No labels yet (WP1: the atlas's ruler values and landmark names, the label meshes,
// the AR plate). Drawn in view units in GL.world (not in DIVE.root: it never tilts), facing you by yaw, over everything.
// scaleReadout(Z) gives the HTML and canvas twins their words (engine/e2_scene.js, divePanel; e5_xr.js, xrHint).
const SCALE = { win: 0.8, y: -0.74, x0: -0.8, x1: 0.8, ladX: 1.05, ladTop: 0.8, ladBot: -0.7, nTop: 7, nBot: -9 };   // (view units: inside the page's 3D area beside the side panel and above the timeline; WP1 places them for good)
// the ladder's height of a power of ten (view units)
const scaleLadY = n => SCALE.ladTop - (SCALE.nTop - n) * (SCALE.ladTop - SCALE.ladBot) / (SCALE.nTop - SCALE.nBot);
// the read-out: [the band's name, 'the view: about 3 km'] (at most 10 Hz on a page: the engine asks)
const scaleReadout = Z => [diveBandAtZ(Z).name, 'the view: ' + diveSize(Math.pow(10, Z)) + ' across'];
SETS.scale = function (K) {
  const { THREE } = K, set = K.newSet('scale'), col = K.rgb(DCOL.scale);
  const uLogL = { value: 7.3 + Math.log10(SCALE.win) }, uZ = DIVE.u.uZ;
  // the ruler: 18 decades x 9 ticks (n 7 to -10, k 1 to 9), each a segment, and the base
  const ND = 18, nSeg = ND * 9 + 1, pos = new Float32Array(nSeg * 6), nk = new Float32Array(nSeg * 4);
  let s = 0;
  for (let i = 0; i < ND; i++) for (let k = 1; k <= 9; k++, s++) {
    const h = k === 1 ? 0.07 : k === 5 ? 0.05 : 0.035;
    pos.set([0, SCALE.y, 0, 0, SCALE.y + h, 0], 6 * s);
    nk.set([7 - i, k, 7 - i, k], 4 * s);
  }
  pos.set([SCALE.x0, SCALE.y, 0, SCALE.x1, SCALE.y, 0], 6 * s); nk.set([-99, 0, -99, 0], 4 * s);
  const rg = new THREE.BufferGeometry();
  rg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  rg.setAttribute('aNK', new THREE.BufferAttribute(nk, 2));
  const rm = new THREE.ShaderMaterial({
    uniforms: { uLogL, uCol: { value: new THREE.Color(col[0], col[1], col[2]) }, uA: set.uA },
    vertexShader: `attribute vec2 aNK; uniform float uLogL; varying float vA;
void main() {
  vec3 p = position; vA = 1.0;
  if (aNK.x > -50.0) {
    float u = pow(10.0, aNK.x - uLogL), x = aNK.y * u;
    vA = smoothstep(0.015, 0.04, u) * (aNK.y > 1.5 ? 0.6 : 1.0);
    p.x = ${SCALE.x0.toFixed(3)} + ${(SCALE.x1 - SCALE.x0).toFixed(3)} * x;
    if (x > 1.0 || vA < 0.002) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
  }
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
}`,
    fragmentShader: `uniform vec3 uCol; uniform float uA; varying float vA; void main() { gl_FragColor = vec4(uCol, vA * uA); }`,
    transparent: true, depthTest: false, depthWrite: false,
  });
  const ruler = new THREE.LineSegments(rg, rm);
  // the ladder: a tick a power of ten (n 7 to -9) and the bead at Z (aNK.x 99: placed by uZ)
  const NL = SCALE.nTop - SCALE.nBot + 1, lp = new Float32Array((NL + 1) * 3), la = new Float32Array(NL + 1);
  for (let i = 0; i < NL; i++) { lp.set([SCALE.ladX, scaleLadY(SCALE.nTop - i), 0], 3 * i); la[i] = SCALE.nTop - i; }
  lp.set([SCALE.ladX, 0, 0], 3 * NL); la[NL] = 99;
  const lg = new THREE.BufferGeometry();
  lg.setAttribute('position', new THREE.BufferAttribute(lp, 3));
  lg.setAttribute('aN', new THREE.BufferAttribute(la, 1));
  const lm = new THREE.ShaderMaterial({
    uniforms: { uZ, uCol: { value: new THREE.Color(col[0], col[1], col[2]) }, uLit: { value: new THREE.Color(DCOL.lit) }, uA: set.uA, uPx: K.U.uPx },
    vertexShader: `attribute float aN; uniform float uZ, uPx; varying float vA; varying float vB;
void main() {
  vec3 p = position; vB = aN > 50.0 ? 1.0 : 0.0;
  if (vB > 0.5) p.y = ${SCALE.ladTop.toFixed(4)} - (${SCALE.nTop.toFixed(1)} - uZ) * ${((SCALE.ladTop - SCALE.ladBot) / (SCALE.nTop - SCALE.nBot)).toFixed(5)};
  vA = vB > 0.5 ? 1.0 : (aN >= uZ ? 0.85 : 0.4);
  vec4 mv = modelViewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * mv;
  gl_PointSize = (vB > 0.5 ? 0.05 : 0.022) * uPx * projectionMatrix[1][1] / max(-mv.z, 0.01);
}`,
    fragmentShader: `uniform vec3 uCol, uLit; uniform float uA; varying float vA; varying float vB;
void main() { vec2 c = gl_PointCoord - 0.5; if (dot(c, c) > 0.25) discard; gl_FragColor = vec4(mix(uCol, uLit, vB), vA * uA); }`,
    transparent: true, depthTest: false, depthWrite: false,
  });
  const ladder = new THREE.Points(lg, lm);
  // the line of the ladder itself
  const sp = new THREE.BufferGeometry();
  sp.setAttribute('position', new THREE.BufferAttribute(new Float32Array([SCALE.ladX, SCALE.ladTop, 0, SCALE.ladX, SCALE.ladBot, 0]), 3));
  sp.setAttribute('aNK', new THREE.BufferAttribute(new Float32Array([-99, 0, -99, 0]), 2));
  const spine = new THREE.LineSegments(sp, rm);
  ruler.renderOrder = spine.renderOrder = ladder.renderOrder = 20;
  ruler.frustumCulled = spine.frustumCulled = ladder.frustumCulled = false;
  set.mats.push(rm, lm);
  set.group.add(ruler, spine, ladder);
  return Object.assign(set, {
    stub: true, params: {}, labels: [], anchors: { focus: [0, 0, 0] }, atlas: [],
    cam: { default: [0, 0, 3.5, 0, 0, 0] },
    prime: [rg, lg, sp],
    update(S) { uLogL.value = S.dz + Math.log10(SCALE.win); },
    counts() { return { draws: 3, tris: 0, points: NL + 1, segs: nSeg + 1 }; },
  });
};
