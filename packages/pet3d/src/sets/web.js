// The networks: the person as glass, the organs in a ring round them, and between them the links of the published networks (PET_DATA.nets): blue where two organs rise
// and fall together, red where one rises as the other falls, all the others taken into account; the stronger, the thicker. One figure, or two side by side.
//   web_l, web_r: which network the left and the right one shows (a number in PET_DATA.nets, 1 the first; 0 none); web_gl, web_gr: how far it has grown (strongest first)
//   web_two: 0 one in the middle, 1 two; web_body 0: the links alone; web_part 0: every organ in its place in the body (1: in the ring); web_pick: one organ's links alone (1 to 13)
SETS.web = function (K) {
  const { clamp } = K, set = K.newSet('web'), G = set.group, HI = LK.hi(), F = HI ? 'fig_hi' : 'fig', B = LK.file(HI ? 'body_hi' : 'body'), H = LK.file(F), NET = PET_DATA.nets, ez = x => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); }; set.uHz = { value: new THREE.Vector4(3.6, .3, .6, 0) }; set.uMood = { value: new THREE.Vector2(.62, .58) }; set.lens = 0;
  const ORG = B.organs, IDS = PET_DATA.organs.map(o => o.id), OUT = BODY.out, at = {}, D2 = .67;
  // where a link takes hold, in the body as it is: an organ's middle, or that of each of the two
  const hold = { muscle: [.105, .03, -.06], marrow: [.012, .28, -.02], lungs: [.085, .50, .02], kidneys: [.062, .30, -.01], adrenal: [.036, .356, -.03], intestine: [.02, .235, .06], fat: [.0, .26, -.085] }, two = k => OUT[ORG.indexOf(k)][3] > 0;
  const spot = (k, sd, part) => { const c = hold[k] || B.centre[k], q = OUT[ORG.indexOf(k)], s = two(k) ? sd : 1; return [c[0] * s + q[0] * part * s, c[1] + q[1] * part, c[2] + q[2] * part]; };
  const twin = {}; for (const k of IDS) { const sd = k === 'kidneys' ? 1 : -1; at[k] = spot(k, sd, 1); twin[k] = spot(k, -sd, 1); }   // (where its name stands; of two, the other one)
  // a link: a cord, lit as if it were round, with a breath of its own light about it; small pulses run along it, both ways
  const NV = `attribute vec3 iA, iB, iC; attribute vec4 iW; attribute vec2 iE; uniform float uGrow, uHalf, uT, uPick; varying vec3 vQ; varying vec4 vW; varying float vG;
void main() { float x = position.x; vec3 p = mix(mix(iA, iC, x), mix(iC, iB, x), x), d = mix(iC - iA, iB - iC, x); vec4 a = modelViewMatrix * vec4(p, 1.); vec3 e = (modelViewMatrix * vec4(d, 0.)).xyz, s = normalize(cross(e, a.xyz)); float sc = length(modelViewMatrix[0].xyz), w = iW.x * sc, px = w * projectionMatrix[1][1] * uHalf / max(-a.z, 1e-3), k = max(1., 2.2 / max(px, 1e-3)); a.xyz += s * position.y * w * k; vQ = vec3(position.xy, s.y * .85 - s.x * .45); vW = vec4(iW.yzw, 1. / k); if (uPick > .5 && abs(iE.x - uPick) > .5 && abs(iE.y - uPick) > .5) vW.w *= -.12; vG = clamp(uGrow * 1.5 - iW.z * .5, 0., 1.); gl_Position = projectionMatrix * a; if (vG <= 0.) gl_Position = vec4(2., 2., 2., 1.); }`;
  const NF = `uniform float uA, uT; varying vec3 vQ; varying vec4 vW; varying float vG; ${LK.GLSL.FIN} void main() { float r = min(vQ.x, 1. - vQ.x) * 2.; if (r > vG * 1.02) discard; float te = vG < .999 ? clamp((vG * 1.02 - r) / .035, 0., 1.) : 1., y = vQ.y / (.46 * sqrt(te * (2. - te)) + 1e-3), aw = fwidth(y) * 1.2, cov = 1. - smoothstep(1. - aw, 1. + aw * .2, abs(y)), z = sqrt(max(1. - y * y, 0.)), w = max(1. - abs(vQ.y), 0.), tip = exp(-(vG - r) * 26.) * (1. - smoothstep(.97, 1., vG)), a = fract(vQ.x * 1.3 - uT * .13 + vW.z), b = fract((1. - vQ.x) * 1.3 - uT * .13 + vW.z * 1.7), bead = exp(-a * a * 90.) + exp(-(1. - a) * (1. - a) * 90.) + exp(-b * b * 90.) + exp(-(1. - b) * (1. - b) * 90.);
  vec3 c = vW.x > 0. ? vec3(.030, .190, .80) : vec3(.80, .035, .070), g = vW.x > 0. ? vec3(.03, .20, .80) : vec3(.80, .06, .09); float k = abs(vW.w), up = .5 + .5 * y * vQ.z; vec3 q = c * (.16 + .62 * z * (.45 + .75 * up)) + (c * .5 + vec3(.10)) * pow(max(0., z * .80 + y * vQ.z * .60), 14.) * .9 + (c * 1.2 + vec3(.08)) * (bead * .55 * z + tip * 2.5);
  float al = cov * uA * (vW.w < 0. ? .14 : 1.); vec3 o = q * al + g * w * w * (.10 + bead * .10 + tip * .8) * uA * k; gl_FragColor = vec4(uFin > .5 ? o / (1. + max(o.r, o.b) * .2) : o, al); }`;
  // (how it bends: over the front from side to side; outwards along one side; two in the middle: round to a side)
  const bow = (a, b, k) => { const m = a.map((v, i) => (v + b[i]) / 2), l = Math.hypot(...a.map((v, i) => v - b[i])), mid = v => Math.abs(v[0]) < .10, j = (k * 7) % 5 / 4 - .5; if (mid(a) && mid(b)) return [(k % 2 ? 1 : -1) * (.10 + .42 * l), m[1], m[2] + .10 + .10 * l]; if (a[0] * b[0] > 0 && !mid(a) && !mid(b)) return [m[0] + Math.sign(m[0]) * (.03 + .42 * l), m[1] + .06 * j, m[2] + .04 + .16 * l]; return [m[0], m[1] + l * (.12 + .30 * j), m[2] + .10 + .42 * l]; };
  const made = {}, web = (i, part) => {
    const key = i + ':' + part; if (made[key]) return made[key]; const t = NET[i - 1], E = t.edges.slice().sort((a, b) => Math.abs(b[2]) - Math.abs(a[2])), n = E.length, sg = HI ? 48 : 24, p = [], ix = []; for (let j = 0; j <= sg; j++) { p.push(j / sg, -1, 0, j / sg, 1, 0); if (j) { const o = 2 * j; ix.push(o - 2, o - 1, o, o - 1, o + 1, o); } }
    const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.instanceCount = n; const A = [], Bq = [], C = [], W = [], Q = [];
    for (let j = n - 1; j >= 0; j--) { const [a, b, w] = E[j]; let u = null, v = null, best = 9; for (const x of j % 2 ? [1, -1] : [-1, 1]) for (const y of [x, -x]) { const e = spot(a, x, part), f = spot(b, y, part), d = Math.hypot(e[0] - f[0], e[1] - f[1], e[2] - f[2]); if (d < best - 1e-6) { best = d; u = e; v = f; } } A.push(...u); Bq.push(...v); C.push(...bow(u, v, j)); Q.push(IDS.indexOf(a) + 1, IDS.indexOf(b) + 1); W.push((.0075 + .024 * Math.abs(w)) * (part ? 1 : .55), Math.sign(w), n > 1 ? j / (n - 1) : 0, (j * .618) % 1); }
    for (const [k, v, q] of [['iA', A, 3], ['iB', Bq, 3], ['iC', C, 3], ['iW', W, 4], ['iE', Q, 2]]) g.setAttribute(k, new THREE.InstancedBufferAttribute(new Float32Array(v), q)); const deg = Object.fromEntries(IDS.map(k => [k, 0])); for (const [a, b, w] of E) { deg[a] += Math.abs(w); deg[b] += Math.abs(w); } return (made[key] = { g, deg, t, on: new Set(t.organs || IDS) });
  };
  const fig = [0, 1].map(k => {
    const R = new THREE.Group(); G.add(R); const room = { value: new Float32Array(16).fill(1) }, U1 = { uA: { value: 0 }, uSee: { value: new Float32Array(16).fill(1) }, uFt: { value: 1 }, uRoom: room, uPart: { value: 1 }, uPt: { value: OUT.map(a => new THREE.Vector4(...a)) } }, mk = soft => { const m = LK.solid(set, { s: H.frame, df: 260, sway: 0, grain: .4, own: U1 })(soft); m.defines.PARTS = 1; return m; }, a = mk(false), b = mk(true), org = new THREE.Mesh(LK.geo(F, 'organs'), a); org.userData.alt = [b]; org.frustumCulled = false; org.name = 'organs'; R.add(org);
    const U2 = { uA: { value: 0 } }, skin = BODY.glass(set, F, 'skin', R, U2), UN = { uA: { value: 0 }, uGrow: { value: 0 }, uPick: { value: 0 } }, net = new THREE.Mesh(web(1, 1).g, new THREE.ShaderMaterial({ uniforms: LK.uni(set, UN), vertexShader: NV, fragmentShader: NF, ...LK.ADD, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor, side: THREE.DoubleSide })); net.frustumCulled = false; net.renderOrder = 7; net.name = 'links'; R.add(net);
    return { R, U1, room, org, a, b, U2, skin, UN, net, w: '1:1' };
  });
  const st = { a: 1 }, was = set.setAlpha; set.setAlpha = x => { was(x); st.a = x; };
  return Object.assign(set, {
    params: { web_a: 0, web_l: 1, web_r: 0, web_gl: 0, web_gr: 0, web_two: 0, web_body: 1, web_part: 1, web_pick: 0 },
    update(S, t) {
      const tw = ez(S.web_two), part = S.web_part > .5 ? 1 : 0;
      fig.forEach((f, k) => {
        const g = clamp(k ? S.web_gr : S.web_gl, 0, 1), al = st.a * (k ? tw : 1), i = clamp(Math.round(k ? S.web_r : S.web_l), 0, NET.length), key = i + ':' + part; f.R.visible = al > .004; if (!f.R.visible) return;
        f.R.position.x = (k ? D2 : -D2) * tw; f.U1.uA.value = al * S.web_body; f.org.material = f.U1.uA.value > .995 ? f.a : f.b; f.org.visible = f.U1.uA.value > .004; f.U2.uA.value = al * .75 * S.web_body; f.skin.visible = f.U2.uA.value > .004; f.net.visible = i > 0 && g > 0; f.UN.uA.value = al; f.UN.uGrow.value = g; f.UN.uPick.value = Math.round(S.web_pick); if (i && f.w !== key) { f.w = key; f.net.geometry = web(i, part).g; }
        // (what a network does not hold goes as the network grows; a much linked organ stands in more light)
        const w = i ? web(i, part) : null, go = ez(g * 2.2), pk = Math.round(S.web_pick); for (let j = 0; j < 13; j++) { const o = IDS[j], r = ORG.indexOf(o), d = w ? w.deg[o] * go : 0; f.room.value[r] = (.60 + .50 * Math.min(1.3, d)) * (pk && pk !== j + 1 ? .55 : 1); f.U1.uSee.value[r] = w && !w.on.has(o) ? 1 - go : 1; } for (const r of [13, 14, 15]) f.U1.uSee.value[r] = 0;
      });
    },
    at: (k, side = 0, other = 0) => { const p = other && two(k) ? twin[k] : at[k]; return [p[0] + side * D2, p[1], p[2]]; }, anchors: { ...at, brain2: [at.brain[0] + D2, at.brain[1] + .10, at.brain[2]], muscle2: [at.muscle[0] + D2, at.muscle[1], at.muscle[2]], left: [-D2, .99, 0], right: [D2, .99, 0] },
    cam: { default: [12, 4, 2.7, 0, .25, 0], close: [16, 5, 2.0, 0, .32, .05], two: [0, 4, 4.1, 0, .16, 0], back: [160, 6, 2.6, 0, .25, 0] },
    controls: [{ key: 'view', label: 'View', options: [['default', 'Whole'], ['close', 'Closer'], ['back', 'From behind']] }],
    explore() { return {}; },   // (which network: engine/e4_explore.js, by the comparison picked)
  });
};
SETS.web.prep = () => (LK.hi() ? LK.need('fig_hi', 'body_hi') : LK.need('fig', 'body'));
