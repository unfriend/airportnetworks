// The person (src/models/body.py: data/body.bin, light.bin; one unit is a metre, the middle at 0): the points of light, each one an atom that decays;
// the skin, a breath of glass round them; every organ, solid, lit by itself (its number in the corners: uRoom), standing where it stands or stepped apart.
//   body_light how bright the points are, body_fill how many have come, body_hold 0 every one a short flash .. 1 the steady picture they add up to
//   body_skin, body_solid (the organs), body_part (they step apart), body_heat (each as bright as it takes up sugar), body_pick (one of them alone, 1 to 14; 0 all)
//   body_clear 1: all but that one are gone into their light; body_was, body_swap: the one before, and how far this one has taken its place
//   body_vein (the vessels), body_flow (how far the sugar has come in them, 0 the arm .. 1 everywhere), body_ebb (how much stays behind its front)
//   body_hot (the tumour's points), body_floor (the light it throws on the ground)
const BODY = { N: 16, home: null,
  // where each organ goes when they step apart: into a ring round the person, about as they lie in the body, the paired ones on both sides (the fourth number: outwards where there is one on each side); the brain and the spine stay
  out: [[0, 0, 0, 0], [0, .01, .15, 0], [.275, .055, .03, 1], [-.016, .025, .19, 0], [-.325, -.015, .06, 0], [.325, 0, .08, 0], [.345, -.385, .08, 0], [.285, -.165, .06, 1], [.235, -.095, .07, 1], [-.018, -.235, .20, 0], [.20, -.235, .10, 1], [0, 0, 0, 0], [-.375, -.305, .06, 0], [0, 0, 0, 0], [0, -.02, .03, 0], [0, 0, 0, 0]],
  // the skin: only its edge, where one looks along it
  glass(set, file, kind, parent, U, col) {
    const frame = LK.file(file).frame, skin = new THREE.Mesh(LK.geo(file, kind), new THREE.ShaderMaterial({ uniforms: LK.uni(set, { uLow: { value: .35 }, ...U, uS: { value: frame }, uSkin: { value: LK.V3(col || [.30, .50, .85]) } }), transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendEquation: THREE.AddEquation, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor,
    vertexShader: 'attribute vec4 aP, aN, aLit; uniform float uS, uLow; varying vec3 vN, vP; varying float vL; void main() { vec4 mv = modelViewMatrix * vec4(aP.xyz * uS, 1.); gl_Position = projectionMatrix * mv; vP = mv.xyz; vN = normalMatrix * aN.xyz; vL = aLit.x * (.45 + .55 * aLit.y) * (uLow + (1. - uLow) * smoothstep(-.95, .1, aP.y * uS)); }',
    fragmentShader: `varying vec3 vN, vP; varying float vL; uniform float uA; uniform vec3 uSkin; ${LK.GLSL.FIN} void main() { vec3 N = normalize(vN), V = normalize(-vP); float f = 1. - max(dot(N, V), 0.); vec3 c = uSkin * (.012 + .60 * f * f * f * f + .05 * f) * vL * uA; gl_FragColor = vec4(uFin > .5 ? c * 1.6 : c, 0.); }` })); skin.renderOrder = 3; skin.frustumCulled = false; skin.name = 'skin'; parent.add(skin); return skin;
  },
  // the points of light. Each has its own moment: a decay is over in no time; what stays is what has been counted
  points(K, set, FL) {
    const frame = LK.file(FL).frame, L = LK.array(FL, 'light'), n = L.length / 4, lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.BufferAttribute(L, 4)); const sd = new Uint8Array(4 * n), r = K.rng(5); for (let i = 0; i < 4 * n; i++) sd[i] = r() * 256; lg.setAttribute('aR', new THREE.BufferAttribute(sd, 4, true));
    const PV = `attribute vec4 aR; uniform float uT, uHalf, uSz, uFill, uHold, uHot, uPart, uFlip, uWho[17]; uniform vec4 uPt[16]; varying vec3 vC;
void main() {
  vec3 p = position / 32767. * ${frame.toFixed(4)}; int k = int(ORG + .5); float who = uWho[k];
  if (k < 16) { vec4 q = uPt[k]; p += uPart * q.xyz * vec3(q.w > .5 ? sign(p.x - .004) : 1., 1., 1.); }
  float on = k == 16 ? uHot : step(aR.x + aR.y / 256., uFill * 1.01), per = 1.3 + 2.6 * aR.z, ph = fract(uT / per + aR.y + aR.w * 7.), fl = exp(-ph * per * 5.5) * (1. - exp(-ph * per * 60.));   // (a flash: up at once, gone in a fifth of a second)
  float b = mix(fl * 5.5, .62 + .38 * fl * 4., uHold) * on * who; vec4 mv = modelViewMatrix * vec4(p.x, p.y * uFlip + (uFlip < 0. ? -1.838 : 0.), p.z, 1.);
  float fade = uFlip < 0. ? .20 * smoothstep(-.10, -.92, p.y) * smoothstep(-.05, -.90, p.y) : 1.; b *= fade;
  gl_Position = projectionMatrix * mv; float px = uSz * (.75 + .5 * aR.w + .6 * fl * (1. - uHold)) * length(modelViewMatrix[0].xyz) * projectionMatrix[1][1] * uHalf / max(-mv.z, 1e-3), s = max(px, 1.7); gl_PointSize = min(s, 60.); b *= px * px / (s * s); if (b < .003) gl_Position = vec4(2., 2., 2., 1.);
  vC = vec3(1.0, .21, .030) * b; }`.replace('ORG', 'position_w'), PF = `uniform float uA; varying vec3 vC; ${LK.GLSL.FIN} void main() { vec2 c = gl_PointCoord * 2. - 1.; float d = dot(c, c); if (d > 1.) discard; float k = 1. - d; vec3 q = vC * k * k * uA; gl_FragColor = vec4(q, uFin > .5 ? 0. : 0.); }`;
    const pv = PV.replace('attribute vec4 aR;', 'attribute vec4 aL4; attribute vec4 aR;').replace('position / 32767.', 'aL4.xyz / 32767.').replace('position_w', 'aL4.w'); lg.setAttribute('aL4', lg.attributes.position);
    const pm = u => new THREE.ShaderMaterial({ uniforms: LK.uni(set, u), vertexShader: pv, fragmentShader: PF, transparent: true, depthWrite: false, depthTest: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendEquation: THREE.AddEquation, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor });
    return { lg, pm, L, n, mesh(parent, U, order = 4, name = 'points of light') { const m = new THREE.Points(lg, pm(U)); m.frustumCulled = false; m.renderOrder = order; m.name = name; parent.add(m); return m; } };
  },
  uniforms: (HI, o) => ({ uA: { value: 0 }, uFill: { value: 1 }, uHold: { value: 1 }, uHot: { value: 0 }, uSz: { value: HI ? .0052 : .0074 }, uWho: { value: new Float32Array(17).fill(1) }, uFlip: { value: 1 }, uPart: { value: 0 }, uPt: { value: BODY.out.map(a => new THREE.Vector4(...a)) }, ...o }),
};
SETS.body = function (K) {
  const { clamp } = K, HI = LK.hi(), F = HI ? 'body_hi' : 'body', FL = HI ? 'light_hi' : 'light', set = K.newSet('body'), H = LK.file(F), G = set.group; set.uHz = { value: new THREE.Vector4(3.4, .3, .55, 0) }; set.uRoom = { value: new Float32Array(16).fill(1) }; set.lens = 0;
  const U1 = { uA: { value: 0 }, uPt: { value: BODY.out.map(a => new THREE.Vector4(...a)) }, uPart: { value: 0 }, uSee: { value: new Float32Array(16).fill(1) }, uFt: { value: 0 } }, U2 = { uA: { value: 0 } }, U3 = BODY.uniforms(HI, { uPt: U1.uPt, uPart: U1.uPart });
  // ---- the organs
  const org = new THREE.Mesh(LK.geo(F, 'organs')), mk = soft => { const m = LK.solid(set, { s: H.frame, df: 260, sway: 0, grain: .5, own: U1 })(soft); m.defines.PARTS = 1; return m; }, oa = mk(false), ob = mk(true); org.material = oa; org.userData.alt = [ob]; org.frustumCulled = false; org.name = 'organs'; G.add(org);
  // ---- the vessels, and how far the sugar has come in them
  const U6 = { uA: { value: 0 }, uFlow: { value: new THREE.Vector3(0, .3, 0) } }, ves = new THREE.Mesh(LK.geo(F, 'flow')), mv = soft => { const m = LK.solid(set, { s: H.frame, sway: 0, grain: 0, own: U6 })(soft); m.defines.FLOW = 1; return m; }, va = mv(false), vb = mv(true); ves.material = va; ves.userData.alt = [vb]; ves.frustumCulled = false; ves.name = 'vessels'; G.add(ves);
  const skin = BODY.glass(set, F, 'skin', G, U2), PT = BODY.points(K, set, FL), { lg, pm, n } = PT, pts = PT.mesh(G, U3);
  // ---- the ground: the light it throws, and its picture in a dark polished floor
  const U4 = { ...U3, uA: { value: 0 }, uFlip: { value: -1 } }, mg = new THREE.BufferGeometry(); mg.setAttribute('position', lg.attributes.position); mg.setAttribute('aL4', lg.attributes.position); mg.setAttribute('aR', lg.attributes.aR); mg.setDrawRange(0, Math.round(n * (HI ? .5 : .22))); const mir = new THREE.Points(mg, pm(U4)); mir.frustumCulled = false; mir.renderOrder = 2; mir.name = 'in the floor'; G.add(mir);
  const U5 = { uA: { value: 0 } }, fl = new THREE.Mesh(new THREE.CircleGeometry(1.5, 40).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ uniforms: LK.uni(set, U5), transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendEquation: THREE.AddEquation, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor, vertexShader: 'varying vec2 vQ; void main() { vQ = position.xz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `varying vec2 vQ; uniform float uA; ${LK.GLSL.FIN} void main() { float d = dot(vQ, vQ), e = max(0., 1. - d / 2.2); vec3 c = (vec3(1., .36, .11) * .055 / (1. + d * 7.) + vec3(.35, .30, .38) * .010) * e * e * uA; c += c * (grid(gl_FragCoord.xy) - .5) * .12; gl_FragColor = vec4(c, 0.); }` })); fl.position.y = -.918; fl.renderOrder = 1; fl.frustumCulled = false; fl.name = 'the floor'; G.add(fl);

  // each organ's own light when they show how much they take up
  const suv = PET_DATA.organs.map(o => o.suv), lev = suv.map(s => .10 + .9 * Math.pow(clamp(s / 4.4, 0, 1), .55));
  const st = { a: 1 }, was = set.setAlpha; set.setAlpha = x => { was(x); st.a = x; };
  const P = {};
  BODY.home = H.centre; const at = (k, side = 1) => { const i = H.organs.indexOf(k), c = H.centre[k], q = BODY.out[i], w = U1.uPart.value; return [c[0] + q[0] * w * (q[3] ? side : 1), c[1] + q[1] * w, c[2] + q[2] * w]; };
  // where a name stands: beside its organ, not on it
  const WIDE = { brain: .085, thyroid: .035, lungs: .15, heart: .065, liver: .10, spleen: .05, pancreas: .08, kidneys: .10, adrenal: .06, intestine: .11, muscle: .17, marrow: .06, fat: .19, aorta: .03, bladder: .045, hot: .03 }, tag = (k, p) => [p[0] + WIDE[k], p[1], p[2] + .02];
  return Object.assign(set, {
    params: { body_a: 0, body_light: 1, body_fill: 1, body_hold: 1, body_skin: .7, body_solid: 0, body_part: 0, body_heat: 0, body_pick: 0, body_was: 0, body_swap: 1, body_clear: 0, body_hot: 0, body_floor: 1, body_vein: 0, body_flow: 0, body_ebb: .3 },
    update(S) {
      const a = st.a, so = clamp(S.body_solid, 0, 1), e = clamp(S.body_part, 0, 1), pk = Math.round(S.body_pick), li = Math.max(0, S.body_light), ht = clamp(S.body_heat, 0, 1);
      U1.uPart.value = e * e * (3 - 2 * e); U1.uA.value = so * a; org.visible = so * a > .004; org.material = so * a > .995 ? oa : ob; U6.uA.value = clamp(S.body_vein, 0, 1) * a; ves.visible = U6.uA.value > .004; ves.material = U6.uA.value > .995 ? va : vb; U6.uFlow.value.set(S.body_flow * 1.02, S.body_ebb, 0); U2.uA.value = S.body_skin * a; skin.visible = S.body_skin * a > .01; U3.uA.value = li * a * (HI ? .075 : .10); pts.visible = li * a > .004; U3.uFill.value = S.body_fill; U3.uHold.value = clamp(S.body_hold, 0, 1); U3.uHot.value = S.body_hot;
      const f = clamp(S.body_floor, 0, 1) * a; U4.uA.value = U3.uA.value * f; mir.visible = pts.visible && f > .01 && !LK.U.uAr.value; U5.uA.value = f * Math.min(1, li * S.body_fill * .9 + so * .25); fl.visible = U5.uA.value > .004;
      const R = set.uRoom.value, W = U3.uWho.value, Q = U1.uSee.value, cl = clamp(S.body_clear, 0, 1), sw = clamp(S.body_swap, 0, 1), ps = Math.round(S.body_was); let any = 0; U1.uFt.value = pk === 13 || ps === 13 && sw < 1 ? 1 : K.prog(U1.uPart.value, .02, .45); for (let i = 0; i < 16; i++) { const me = pk === i + 1, on = !pk || me, l = i < 14 ? lev[i] : .12, r = on ? 1 + ht * (i < 14 ? 1.4 * l : -.8) : .22; Q[i] = Math.max(i > 13 ? (1 - cl) * (1 - K.prog(U1.uPart.value, .05, .8)) : 1 - cl, me ? sw : ps === i + 1 ? 1 - sw : 0); R[i] = r + (1 - r) * cl; any = Math.max(any, Q[i]); const w = on ? 1 : .12, c = pk || ps ? .42 : 1, mine = me ? sw : ps === i + 1 ? 1 - sw : 0; W[i] = w + (c + (.16 - c) * mine - w) * cl; } if (any < .004) org.visible = false;
    },
    at, tag: k => tag(k, at(k)), anchors: Object.fromEntries(['brain', 'thyroid', 'lungs', 'heart', 'liver', 'spleen', 'pancreas', 'kidneys', 'adrenal', 'intestine', 'muscle', 'marrow', 'fat', 'aorta', 'bladder'].map(k => [k, H.centre[k]]).concat([['bladder', [.004, .075, .06]], ['hot', H.hot], ['needle', H.needle]]).concat(Object.keys(WIDE).map(k => ['tag_' + k, tag(k, k === 'bladder' ? [.004, .075, .06] : k === 'hot' ? H.hot : H.centre[k])]))),
    cam: { arm: [22, 8, 1.7, .22, .28, 0], chest: [10, 6, 1.25, 0, .46, 0], belly: [-14, 5, 1.2, 0, .27, 0], default: [8, 3, 3.6, 0, -.02, 0], near: [14, 4, 2.3, 0, .32, 0], head: [30, 6, 1.0, 0, .80, 0], back: [160, 5, 3.4, 0, 0, 0], apart: [16, 6, 2.9, 0, .22, .05] },
    controls: [{ key: 'what', label: 'Show', options: [['light', 'Its light'], ['both', 'Both'], ['organs', 'Organs']] }, { key: 'apart', label: 'Organs', options: [['0', 'In place'], ['1', 'Apart']] }, { key: 'view', label: 'View', options: [['default', 'Whole'], ['near', 'Closer'], ['back', 'From behind']] }],
    explore(c) { return { body_solid: c.what === 'light' ? 0 : 1, body_light: c.what === 'organs' ? 0 : 1, body_part: +c.apart, body_hold: .5, body_hot: 0 }; },
  });
};
SETS.body.prep = () => (LK.hi() ? LK.need('body_hi', 'light_hi') : LK.need('body', 'light'));
