// The liver the slice comes from (src/models/block.py, data/block.bin): 640 um a side, 110 deep. Its top is the painted slice itself
// (sets/slice.js), its openings wind on down through layers of cells, and red cells drift along them.
//   block_flow  how fast the blood runs     block_down  it sinks away into the dark under the slice that was cut from it
SETS.block = function (K) {
  const { clamp } = K, set = K.newSet('block'), H = LK.file('block'), side = H.side, UM = SLICE_UM, G = new THREE.Group(); set.group.add(G); G.scale.setScalar(UM);
  const g = LK.geo('block', 'block'), d = g.userData, U = { uS: { value: d.s }, uC: { value: LK.V3(d.c) }, uPic: { value: LK.pic('slice', 'pic') }, uCut: { value: LK.pic('block', 'cut') }, uFlow: { value: 0 }, uDown: { value: 0 }, uKey: { value: LK.V3([-.52, .74, .43]).normalize() }, uKeyC: { value: LK.V3([2.0, 1.66, 1.36]) }, uSkyC: { value: LK.V3([.34, .42, .60]) }, uGndC: { value: LK.V3([.17, .07, .09]) }, uThru: { value: LK.V3([1.1, .22, .14]) }, uRimC: { value: LK.V3([.42, .36, .50]) } };
  const VERT = `attribute vec4 aP, aN, aCol, aLit; uniform float uS; uniform vec3 uC, uKey; varying vec3 vO, vN, vP, vK, vY, vC, vNo; varying vec4 vL; varying float vM;
void main() { vO = aP.xyz * uS + uC; vec4 mv = modelViewMatrix * vec4(vO - vec3(${(side / 2).toFixed(2)}, 0., ${(side / 2).toFixed(2)}), 1.); gl_Position = projectionMatrix * mv; vP = mv.xyz; vNo = aN.xyz; vN = normalMatrix * aN.xyz; vK = normalize(normalMatrix * uKey); vY = normalize(normalMatrix * vec3(0., 1., 0.)); vC = aCol.rgb * aCol.rgb; vL = aLit; vM = aN.w; }`;
  const FRAG = `uniform mat3 normalMatrix; uniform sampler2D uPic, uCut; uniform float uA, uDown; uniform highp sampler3D uGr; varying vec3 vO, vN, vP, vK, vY, vC, vNo; varying vec4 vL; varying float vM; ${LK.GLSL.FIN}${LK.GLSL.LIGHT}
void main() {
#ifdef DISSOLVE
  if (grid(gl_FragCoord.xy) >= uA * 1.05) discard;
#endif
  vec3 V = normalize(-vP), N = normalize(vN), alb = vC, n = vNo; const mat3 GM = mat3(.36, .48, -.8, -.8, .6, 0., .48, .64, .6); vec3 gq = GM * vO; vec4 a = texture(uGr, gq * .021) - .5, b = texture(uGr, gq.zxy * .083 + .3) - .5; float gl = .5, th = .35;
  if (vM > .5) {
    if (n.y > .5) alb = texture2D(uPic, vO.xz / ${side.toFixed(3)}).rgb; else { float row = n.z > .5 ? 0. : n.x < -.5 ? 1. : n.z < -.5 ? 2. : 3., u = abs(n.z) > .5 ? vO.x : vO.z; alb = texture2D(uCut, vec2(u / ${side.toFixed(3)}, (row + clamp(-vO.y / ${H.deep.toFixed(1)}, .004, .996)) * .25)).rgb; }
    alb = mix(alb * vec3(.90, .70, .71), vec3(.050, .008, .012), smoothstep(.56, .70, min(alb.r, alb.g))); N = normalize(N + normalize(normalMatrix * ((a.yzw + b.yzw) * GM) + 1e-6) * length(a.yzw + b.yzw) * .42); gl = .50; alb *= 1. + .16 * a.x;
  } else { N = normalize(N + normalize(normalMatrix * ((a.yzw + b.yzw * .8) * GM) + 1e-6) * length(a.yzw + b.yzw * .8) * .62); alb = mix(alb, vec3(dot(alb, vec3(.4, .4, .2))) * vec3(1.55, .62, .60), .45) * (1. + .22 * a.x + .16 * b.x); gl = .78; }
  float dp = mix(1., .34, smoothstep(0., 85., -vO.y) * step(vM, .5)); vec3 c = lit(alb, N, V, vK, vY, vL.x * dp, vL.y * dp, vL.z, th * (.3 + vL.y) * step(vM, .5), gl) * (1. - .97 * smoothstep(.02, .75, uDown)); gl_FragColor = fin(c, 1.);
}`;
  const mesh = LK.show(set, new THREE.Mesh(g), soft => LK.mat(set, VERT, FRAG, U, { defines: soft ? { DISSOLVE: 1 } : {} })); mesh.name = 'liver'; G.add(mesh);
  // the red cells: discs with a dent on both sides, each on its tunnel's own way (x, y, z at a depth, the way's bend)
  const red = LK.array('block', 'red'), n = red.length / 7, prof = [[0, .42], [.35, .5], [.72, 1.12], [.95, .75], [1, 0], [.95, -.75], [.72, -1.12], [.35, -.5], [0, -.42]].map(q => new THREE.Vector2(q[0] * 3.75, q[1])), lat = new THREE.LatheGeometry(prof.reverse(), 10), ig = new THREE.InstancedBufferGeometry(); lat.computeVertexNormals(); ig.setAttribute('position', lat.attributes.position); ig.setAttribute('normal', lat.attributes.normal); ig.setIndex(lat.index);
  { const p = new Float32Array(4 * n), w = new Float32Array(4 * n); for (let i = 0; i < n; i++) { p.set(red.subarray(7 * i, 7 * i + 3), 4 * i); p[4 * i + 3] = red[7 * i + 5]; w.set([red[7 * i + 3], red[7 * i + 4], red[7 * i + 6], 0], 4 * i); } ig.setAttribute('iP', new THREE.InstancedBufferAttribute(p, 4)); ig.setAttribute('iW', new THREE.InstancedBufferAttribute(w, 4)); ig.instanceCount = n; }
  const RED_V = `attribute vec4 iP, iW; uniform float uFlow, uT; uniform vec3 uKey; varying vec3 vN, vP, vK, vY; varying float vD, vR;
void main() { float sp = 6. + 5. * iP.w + iW.z * .25, y = -2. - mod(-iP.y + uFlow * sp, 104.), k = pow(clamp(-y / ${H.deep.toFixed(1)}, 0., 1.), 1.15), e = smoothstep(-2., -7., y) * smoothstep(-106., -99., y); float a = iP.w * 40. + uFlow * (.5 + iP.w), b = iP.w * 91. + uFlow * (.35 + .4 * fract(iP.w * 7.)); mat3 A = mat3(cos(a), 0., -sin(a), 0., 1., 0., sin(a), 0., cos(a)) * mat3(1., 0., 0., 0., cos(b), sin(b), 0., -sin(b), cos(b));
  vec3 c = vec3(iP.x + iW.x * k + .8 * sin(uT * .7 + iP.w * 50.), y, iP.z + iW.y * k + .8 * cos(uT * .6 + iP.w * 70.)), q = A * position * e * .92; vec4 mv = modelViewMatrix * vec4(c + q - vec3(${(side / 2).toFixed(2)}, 0., ${(side / 2).toFixed(2)}), 1.); gl_Position = projectionMatrix * mv; vP = mv.xyz; vN = normalMatrix * (A * normal); vK = normalize(normalMatrix * uKey); vY = normalize(normalMatrix * vec3(0., 1., 0.)); vD = y; vR = iW.z; }`;
  const RED_F = `uniform float uA, uDown; varying vec3 vN, vP, vK, vY; varying float vD, vR; ${LK.GLSL.FIN}${LK.GLSL.LIGHT}
void main() {
#ifdef DISSOLVE
  if (grid(gl_FragCoord.xy) >= uA * 1.05) discard;
#endif
  float o = exp(vD / (14. + 5. * vR)); vec3 c = lit(vec3(.62, .045, .040), normalize(vN), normalize(-vP), vK, vY, .10 + .75 * o, .1 + .8 * o, smoothstep(.45, .95, o + vR * .03), .55, .72) * (1. - .97 * smoothstep(.02, .75, uDown)); gl_FragColor = fin(c, 1.); }`;
  const cells = LK.show(set, new THREE.Mesh(ig), soft => LK.mat(set, RED_V, RED_F, U, { defines: soft ? { DISSOLVE: 1 } : {} })); cells.name = 'red cells'; G.add(cells); lat.dispose();
  return Object.assign(set, {
    params: { block_a: 0, block_down: 0, block_flow: 1 },
    update(S, t) { U.uFlow.value = (t || 0) * S.block_flow * .55 % 1e4; const k = clamp(S.block_down, 0, 1); U.uDown.value = k; BACK.want = Math.max(BACK.want, .22 * S.block_a); G.position.y = -1.5 * k * k; },
    anchors: { vein: [-.02, .06, .02], cells: [.55, .05, .3], front: [0, -.2, side * UM / 2] },
    cam: { default: [-28, 30, 3.5, 0, -.10, 0], whole: [-28, 30, 3.5, 0, -.10, 0], low: [-34, 17, 2.5, -.1, -.10, .5], vein: [-20, 44, 1.6, -.05, -.05, .05], corner: [-42, 26, 2.2, -.65, -.12, .75] },
    controls: [{ key: 'view', label: 'View', options: [['whole', 'Whole'], ['vein', 'The opening'], ['corner', 'A corner']] }], explore() { return { block_flow: 1 }; },
  });
};
SETS.block.prep = () => LK.need('block', 'slice') && LK.pics('block', [['cut', { srgb: 1 }]]) && LK.pics('slice', [['pic', { srgb: 1 }]]);
