// What one sees when the two figures are opened: every organ of a woman and of a man, wet and in its place (models/organs.py; where each number is
// from: notes/organs.md). Units: metres of the hall; the model's points are millimetres of the figure's own frame, soles at 0.
//   w_open, m_open 0 to 1   the front is off (the skin's set, `shell`, opens the wall; here: what lies inside comes in, lit for the opening)
//   w_glass, m_glass 0 to 1 the figure is dark glass: every organ quiet and glowing, lit alone; the picked one in full
//   org_pick 0 or an organ's number (SETS.organs.keys), org_lift 0 to 1: it comes forward out of its neighbours, which step aside a little
// Where each figure stands, how it is turned and how much of it is there: ROOT (world.js).
// (grey: 0 to 1, how far every organ and vessel has lost its colour, while the body's network stands before them: net_show.js. keep: 0 to 1 for each organ, how much of its own it keeps then: net_body.js)
SETS.organs = function (K) {
  const { THREE } = K, set = K.newSet('organs'), L = TRIP.level(set, SETS.organs.world), D = MODELS.meta('organs'), f = FX.of(set).gain(1, 1, .32, 1).fog(9, .05), NK = D.keys.length, HEART = D.keys.indexOf('heart');
  const flat = a => a.map(p => new THREE.Vector4(p.tile[0], p.tile[1], 0, 0)), v3 = k => D.paint.map(p => new THREE.Vector3(...p[k]));
  const RELIEF = [.22, .20, .28, .50, .42, .24, .30, .50], WET = [.52, 1.0, 1.4, 1.5, 1.1, 1.3, .4, 1.2], RED = [[.30, .03, .02], [.45, .10, .11], [.42, .035, .03], [.50, .06, .03], [.35, .04, .03], [.42, .04, .035], [.5, .3, .2], [.45, .07, .05]], VEIN = [0, .35, .72, .55, 0, .62, 0, 0], GRAIN = [.55, .60, .66, .72, .62, .68, .3, .66];   // (how far the shine follows the fine relief: it breaks up into specks, as on a wet capsule)
  const SK = { uSkin: { value: skins() }, uTile: { value: flat(D.paint) }, uPale: { value: v3('pale') }, uDark: { value: v3('dark') }, uRelief: { value: RELIEF.map((r, i) => new THREE.Vector4(r, WET[i], VEIN[i], GRAIN[i])) }, uRed: { value: RED.map(c => new THREE.Vector3(...c)) } };
  // eight skins of organs, one over the other in one picture: each its red, green, blue and beside it its vessels
  function skins() {
    const im = MODELS.tex('organs', 'tiles').image, n = im.width / 2, k = im.height / n, c = document.createElement('canvas'); c.width = 2 * n; c.height = n; const x = c.getContext('2d', { willReadFrequently: true }), d = new Uint8Array(4 * n * n * k);
    for (let t = 0; t < k; t++) { x.drawImage(im, 0, t * n, 2 * n, n, 0, 0, 2 * n, n); const q = x.getImageData(0, 0, 2 * n, n).data; for (let i = 0, o = 4 * n * n * t; i < n; i++) for (let j = 0; j < n; j++, o += 4) { const a = 4 * (i * 2 * n + j); d[o] = q[a]; d[o + 1] = q[a + 1]; d[o + 2] = q[a + 2]; d[o + 3] = q[a + 4 * n]; } }
    const t = new THREE.DataArrayTexture(d, n, n, k); t.format = THREE.RGBAFormat; t.type = THREE.UnsignedByteType; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = 2; t.needsUpdate = true; t.name = 'organ skins'; set.own ? set.own(t) : 0; return t;
  }
  SETS.organs.keep.value = new Float32Array(NK);
  const GREY = 'if (uGrey > 0.0) { float ky = uKeep[int(vK.x + 0.5)], gy = uGrey * (1.0 - max(ky, 0.4 * step(abs(vK.x - uState.z), 0.5))); m.emi = (m.emi + m.col * 0.10 * ky * uGrey) * (1.0 + 1.6 * ky * uGrey); m.col = mix(m.col, vec3(0.80, 0.90, 1.0) * dot(m.col, vec3(0.45, 0.45, 0.10)), gy); m.emi = mix(m.emi, vec3(0.80, 0.90, 1.0) * dot(m.emi, vec3(0.45, 0.45, 0.10)), gy); }';
  const GLSL = {
    head: `
#ifdef attribute
attribute vec4 aKind;
#endif
flat varying vec4 vK; varying vec3 vQ, vM; flat varying vec3 vA0, vA1, vA2; varying float vLone; flat varying float vCalm, vBed;
uniform float uCalm[${NK}]; uniform vec4 uAside; uniform vec4 uLift[${NK}]; uniform vec4 uTone[${NK}]; uniform vec4 uState; uniform float uMany, uLine, uGL, uGrey, uKeep[${NK}]; uniform vec4 uTurn;
`,
    fhead: `
uniform highp sampler2DArray uSkin; uniform vec4 uTile[${D.paint.length}], uRelief[8]; uniform vec3 uPale[${D.paint.length}], uDark[${D.paint.length}], uRed[8];
`,
    move: `{ int o = int(aKind.x + 0.5); vQ = p; vM = n; if (uLift[o].w > 0.0) { vec2 q = p.xz - uTurn.zw; p.xz = uTurn.zw + vec2(dot(q, uTurn.xy), dot(q, vec2(-uTurn.y, uTurn.x))); n.xz = vec2(dot(n.xz, uTurn.xy), dot(n.xz, vec2(-uTurn.y, uTurn.x))); } vK = vec4(aKind.xyz, uLift[o].w); vLone = aKind.w * (1.0 / 255.0); vBed = max(uCalm[o] - 10.0, 0.0); vCalm = vBed > 0.0 ? 1.1 * vBed : uCalm[o]; if (o == ${D.keys.indexOf('lungs')} || o == ${D.keys.indexOf('fat')}) { vec2 q = p.xy - uAside.xy; p.xy += q * (uAside.z * aKind.z * (1.0 / 255.0) * exp(-dot(q, q) * uAside.w) / max(length(q), 8.0)); } p.y = uGL > 0.5 ? max(p.y, uLine) : min(p.y, uLine); p = uLift[o].w < -0.5 ? vec3(0.0) : p + uLift[o].xyz * (uLift[o].w > 0.0 ? 1.0 : aKind.z * (1.0 / 255.0)); }`,
    last: '{ vec2 cs = vK.w > 0.0 ? uTurn.xy : vec2(1.0, 0.0); vA0 = normalize(A * vec3(cs.x, 0.0, -cs.y)); vA1 = normalize(A[1]); vA2 = normalize(A * vec3(cs.y, 0.0, cs.x)); }',
    // (uState: how far opened, how far glass, the picked organ, -1 none; a picked organ is lit alone. uLift: where each organ is moved to, and w: the picked one's way out of the body, under 0 one that is not drawn; aKind.z: how free a place is to step aside, not at all at the wall. uTurn: the organ that has come forward turns about the upright through its middle, cosine, sine, x, z. uLine: how far down the glass has come (mm): the opened body lies under it, the whole organs of the glass one over it; what is on the other side is pressed flat into it, SIDE. uCalm: how quiet each organ is because one came for another; uAside: lungs and fat are drawn aside from a place, x, y, by how much, over how far)
    // (three pictures from three sides: one that would weigh under a sixteenth is not looked up, which is most of them on what faces one; under a fifth on what has gone quiet)
    body: `
{ vec3 WETN; float wet; int k = int(vK.y + 0.5); vec4 tl = uTile[k]; int ti = int(tl.x + 0.5); vec4 s; vec3 g;
  if (ti == 2) { s = texture(uSkin, vec3(vUv.x * uMany, vUv.y * 2.0, 2.0)); vec3 q1 = dFdx(vQ), q2 = dFdy(vQ); vec2 u1 = dFdx(vUv) * vec2(uMany, 2.0), u2 = dFdy(vUv) * vec2(uMany, 2.0); vec3 N = normalize(vM), a = cross(q2, N), b = cross(N, q1), tu = a * u1.x + b * u2.x, tv = a * u1.y + b * u2.y; float iv = inversesqrt(max(max(dot(tu, tu), dot(tv, tv)), 1e-12)); vec2 h = s.gb * 2.0 - 1.0; g = (tu * h.x + tv * h.y) * iv; }
  else {
    vec3 an = abs(normalize(vM)), w = an * an * an * an; w = max(w / (w.x + w.y + w.z) - (vCalm > 0.6 ? 0.20 : 0.06), 0.0); w /= w.x + w.y + w.z; float r = tl.y * 0.001; vec2 ua = vQ.zy * r, ub = vQ.xz * r + 0.37, uc = vQ.xy * r + 0.71; vec4 a = vec4(0.5), b = a, c = a; if (w.x > 0.0) a = texture(uSkin, vec3(ua, tl.x)); if (w.y > 0.0) b = texture(uSkin, vec3(ub, tl.x)); if (w.z > 0.0) c = texture(uSkin, vec3(uc, tl.x));
    s = a * w.x + b * w.y + c * w.z; g = vec3(0.0, a.b * 2.0 - 1.0, a.g * 2.0 - 1.0) * w.x + vec3(b.g * 2.0 - 1.0, 0.0, b.b * 2.0 - 1.0) * w.y + vec3(c.g * 2.0 - 1.0, c.b * 2.0 - 1.0, 0.0) * w.z; }
  vec4 rl = uRelief[ti]; vec3 nn = m.n; float d = s.r * 2.0 - 1.0; m.col *= d > 0.0 ? mix(vec3(1.0), uPale[k], min(d * 1.25, 1.0)) : mix(vec3(1.0), uDark[k], min(-d * 1.25, 1.0)); m.col = mix(m.col, uRed[ti] * (0.55 + 0.45 * m.col / max(max(m.col.r, m.col.g), 0.02)), s.a * rl.z);
  vec3 q = vA0 * g.x + vA1 * g.y + vA2 * g.z; m.n = normalize(m.n - (q - dot(q, m.n) * m.n) * rl.x); m.rough = clamp(m.rough + 0.24 - 0.10 * d, 0.10, 1.0); WETN = normalize(mix(nn, m.n, rl.w)); wet = rl.y * (0.35 + 1.15 * s.r);
  if (ti != 2 && vUv.y > 0.0) { fxCov *= clamp(1.0 - vUv.y + 0.30 * vUv.y * (fract(52.98 * fract(dot(gl_FragCoord.xy, vec2(0.06711, 0.00584)))) - 0.5), 0.0, 1.0); m.col *= 1.0 - 0.45 * vUv.y; }   // (cords and vessels that run on into the body fade out instead of ending in a cut: models/organs_alone.py)
  LIT GREY
}`,
  };
  // the light: inside the opened trunk what the baking found; a thing taken out of it has its own hollows only. Deep places are a shaded lining, dark red, never black; wet, but no mirror along its edge
  // the wet: small hard lights, as an operating lamp makes them, which run over every fold and break up in its relief (no picture of the room: it lay on the liver like milk, and costs a look-up more)
  const ROOM = `{ vec3 wr = 2.0 * dot(WETN, V) * WETN - V, w3 = textureLod(uEnv, wr, 1.7).rgb; w3 *= w3 / (w3 + 3.0); float e = 1.0 - max(dot(WETN, V), 0.0); m.emi += w3 * vec3(1.0, 0.93, 0.84) * ((0.050 + 0.19 * e * e * e * e) * wet * smoothstep(0.10, 0.60, m.open) * smoothstep(0.02, 0.35, fc)); }`, LAMPS = `float lk = GL > 0.5 ? 1.0 : min(1.0, 1.0 - 1.11 * vCalm); if (lk > 0.0) { vec3 wr = 2.0 * dot(WETN, V) * WETN - V; float e = 1.0 - max(dot(WETN, V), 0.0), a1 = dot(wr, vec3(-0.300, 0.620, 0.725)) - 1.0, a2 = dot(wr, vec3(0.560, 0.300, 0.772)) - 1.0; m.emi += vec3(1.0, 0.95, 0.88) * ((0.52 * exp2(210.0 * a1) + 0.034 * exp2(30.0 * a1) + 0.18 * exp2(150.0 * a2)) * (0.75 + 2.2 * e * e * e) * wet * lk * smoothstep(0.10, 0.60, m.open) * smoothstep(0.02, 0.35, fc)); }`;
  // (in glass, where a whole body may be a hand high: each organ its own tone and how light it is, so that lung, heart, liver and bowel part at that size; under 0 the hollow ones, glass themselves: dark, their edges and folds drawn in light)
  const TONE = { lungs: [1.12, .92, 1.0, 1.45], heart: [2.1, .30, .26, 1.05], liver: [1.55, .52, .30, .62], gall: [.60, 1.25, .30, 1.0], stomach: [1.55, .72, .52, -1.2], spleen: [1.15, .36, .72, .75], pancreas: [1.35, 1.0, .42, 1.2], kidneys: [1.55, .42, .34, .85], gut: [1.60, .70, .62, -1], colon: [1.46, .95, .68, -1], bladder: [1.25, 1.02, .74, 1.25], uterus: [1.6, .62, .62, 1.05], ovaries: [1.2, 1.05, .85, 1.3], prostate: [1.4, .82, .64, 1.1], airway: [.95, 1.05, 1.15, 1.3] }, tone = { value: D.keys.map(k => new THREE.Vector4(...(TONE[k] || [1.2, .9, .8, 1]))) };
  const near = 1, soft = true, LIT = `float out1 = max(max(vK.w, 0.0), GL); m.open = mix(m.open, vLone, out1); m.sun = mix(m.sun, 0.85 * vLone, out1); float fc = max(dot(m.n, V), 0.0); m.open = max(m.open, 0.20 + 0.22 * fc); m.sun = max(m.sun, 0.16 * fc * fc); m.emi += m.col * vec3(0.060, 0.040, 0.036); WETS m.rough = mix(0.95, m.rough, smoothstep(0.25, 0.75, fc)); if (GL < 0.5) { float mine = max(-vCalm, 0.0); m.open = mix(m.open, max(m.open, 0.30 + 0.55 * vLone), 0.7 * mine); m.sun = mix(m.sun, max(m.sun, (0.20 + 0.45 * vLone) * fc), 0.7 * mine); m.col = mix(m.col, dot(m.col, vec3(0.35, 0.45, 0.20)) * vec3(1.30, 0.86, 0.74), 0.22 * mine) * (1.0 + 0.10 * mine); m.emi += m.col * 0.03 * mine; float cq = max(vCalm, 0.0); m.col.g *= 1.0 - 0.17 * cq * smoothstep(0.08, 0.45, (m.col.g - m.col.b) / max(m.col.r, 0.001)); if (vBed > 0.0) m.col = mix(m.col, dot(m.col, vec3(0.35, 0.45, 0.20)) * vec3(2.0, 0.60, 0.50), min(vBed, 1.0)); m.col = mix(m.col, vec3(dot(m.col, vec3(0.35, 0.45, 0.20))) * vec3(1.06, 0.98, 0.96), 0.46 * cq) * (1.0 - 0.40 * cq); m.emi *= 1.0 - 0.88 * cq; m.rough = mix(m.rough, 0.95, cq); } if (GL > 0.0) { float quiet = GL * step(0.5, abs(vK.x - uState.z)), e = 1.0 - fc; vec4 tn = uTone[int(vK.x + 0.5)]; float hollow = max(-tn.w, 0.0), fold = smoothstep(0.25, 0.95, vLone); m.col = mix(m.col, (0.35 * m.col + 0.65 * dot(m.col, vec3(0.35, 0.45, 0.20)) * tn.rgb) * (tn.w < 0.0 ? mix(1.1, 0.10 + 0.32 * fold * fold, quiet) : tn.w), GL); m.emi = mix(m.emi, m.emi * 0.35 + tn.rgb * (tn.w < 0.0 ? hollow * (0.004 + 0.26 * e * e * (0.25 + 0.75 * fold)) : 0.022 * tn.w + 0.30 * e * e * e), quiet); m.col *= 1.0 - 0.70 * quiet; }`;
  // (CUTS: what may be cut, near the seat or at a cord's end, is shaded even where something hides it. So the opened trunk has a second skin, WHOLE, that never leaves a pixel out: worn wherever none of it can come near the seat, which stands 2.8
  // view units before what one looks at, `near` cutting at 1: hardly ever nearer than 110 mm before that point. update, `clean`)
  const CUTS = { near, soft }, WHOLE = {}, worn = (m, clean) => { m.material = m.userData.skins[clean ? 1 : 0]; };
  // the organs' skin: the opened body's (clear 0) and the glass one's (1), one program for both
  const skin = (geo, part, uniforms, clear, cuts = CUTS) => FX.solid(set, { geo, uv: true, ...cuts, part, wrap: .28, thin: .75, uniforms: Object.assign({ uGrey: SETS.organs.grey, uKeep: SETS.organs.keep, uGL: clear.value === undefined ? { value: clear } : clear }, uniforms), head: GLSL.head, fhead: GLSL.fhead, move: GLSL.move, last: GLSL.last, body: GLSL.body.replace('LIT', LIT).replace('GREY', GREY).replace('WETS', LAMPS).replace(/\bGL\b/g, 'uGL') });
  // what is only lines: the bones in glass and the outline an organ leaves behind, one program too (uOnly: how strong, from which slant on, how fast it falls, how light)
  const lines = (geo, part, uniforms, only, o) => FX.glass(set, Object.assign({ geo, near, part, rough: .5, cover: 0, shine: .10, uniforms: Object.assign({ uOnly: { value: only } }, uniforms), head: 'varying float vHigh; uniform float uLine; uniform vec4 uOnly;', move: 'vHigh = p.y;', body: '{ float e = 1.0 - abs(dot(m.n, V)); fxCov *= smoothstep(-2.0, 2.0, vHigh - uLine) * uOnly.x * smoothstep(uOnly.y, uOnly.z, e); m.emi *= uOnly.w * (0.16 + 0.84 * e * e); }' }, o));
  // (the wide ones shine, the narrow ones only glimmer: so the tree tapers even where all are a pixel wide)
  const vessels = (geo, part, uniforms) => FX.solid(set, { geo, near, soft, part, rough: .45, uniforms: Object.assign({ uGrey: SETS.organs.grey }, uniforms), head: '\n#ifdef attribute\nattribute vec4 aKind;\n#endif\nflat varying float vVein; uniform float uLine, uThin, uGrey;', move: 'vVein = aKind.x + min(aKind.y * 0.05, 9.0) * 0.1; p += n * max(uThin - aKind.y * 0.05, 0.0); p.y = max(p.y, uLine);', body: '{ float e = 1.0 - max(dot(m.n, V), 0.0), big = smoothstep(0.03, 0.48, fract(vVein)); m.col = (vVein > 0.99 ? vec3(0.06, 0.09, 0.30) : vec3(0.50, 0.040, 0.028)) * mix(0.45, 1.0, big); m.emi += (vVein > 0.99 ? vec3(0.13, 0.20, 0.62) : vec3(0.95, 0.13, 0.08)) * (0.14 + 0.55 * e * e) * mix(0.22, 1.05, big); m.col = mix(m.col, vec3(0.07, 0.08, 0.09), uGrey); m.emi = mix(m.emi, vec3(0.11, 0.13, 0.15) * (0.2 + 0.8 * e * e) * mix(0.35, 1.0, big), uGrey); }' });
  const figs = ['w', 'm'].filter(k => D[k]).map(k => {
    const g = new THREE.Group(), M = D[k], share = { value: 1 }, U = { uLift: { value: D.keys.map(() => new THREE.Vector4(0, 0, 0, 0)) }, uState: { value: new THREE.Vector4(1, 0, -1, 0) }, uMany: { value: M.many }, uLine: { value: 9000 }, uTone: tone, uCalm: { value: new Float32Array(NK) }, uAside: { value: new THREE.Vector4(0, 0, 0, 1) }, uTurn: { value: new THREE.Vector4(1, 0, 0, 0) } }; const inn = new THREE.Group(); inn.scale.setScalar(.001); g.add(inn); L.g.add(g);
    const beat = { value: new THREE.Vector4(0, 0, 0, 0) };
    const lift = [U.uLift, 0, 0].map(q => q || { value: D.keys.map(() => new THREE.Vector4(0, 0, 0, 0)) });   // (of the opened body, of the glass one, of the organ that has come forward whole)
    return { k, g, inn, lift, line: U.uLine, M, U, beat, share };
  });
  // a figure's insides from one file: the skin of all the organs, the heart by itself; lists: how many coarser lists of triangles (the heart one more, light, for glass)
  const pic = { col: { value: MODELS.tex('organs', 'heartCol') }, hgt: { value: MODELS.tex('organs', 'heartHgt') } };
  function dress(F, file, lists) {
    const k = F.k, U = F.U, forms = (name, n) => { const a = MODELS.geo(file, name), out = [a]; for (let i = 1; i <= n; i++) { const b = new THREE.BufferGeometry(); for (const q in a.attributes) b.setAttribute(q, a.attributes[q]); b.userData = Object.assign({}, a.userData); b.setIndex(new THREE.BufferAttribute(MODELS.arr(file, name + '_' + i), 1)); b.boundingSphere = a.boundingSphere; out.push(b); } return out; };
    const G = forms(k, lists), body = new THREE.Mesh(G[0], skin(G[0], F.share, Object.assign({}, SK, U), 0)); body.userData.skins = [body.material, skin(G[0], F.share, Object.assign({}, SK, U), 0, WHOLE)]; body.frustumCulled = body.visible = false; body.name = 'organs ' + k; F.inn.add(body);
    const H = forms('heart_' + k, lists && lists + 1); for (const q of H) { q.setAttribute('aSq', new THREE.BufferAttribute(MODELS.arr(file, `heart_${k}_sq`), 3)); q.setAttribute('aAt', new THREE.BufferAttribute(MODELS.arr(file, `heart_${k}_at`), 3)); }
    const flesh = cuts => FX.solid(set, { geo: H[0], uv: true, ...cuts, part: F.share, wrap: .28, thin: .7, rough: .40, uniforms: { uLift: U.uLift, uState: U.uState, uLine: U.uLine, uTone: tone, uCalm: U.uCalm, uBeat: F.beat, uCol1: pic.col, uHgt: pic.hgt, uGrey: SETS.organs.grey, uKeep: SETS.organs.keep }, head: `
#ifdef attribute
attribute vec3 aSq, aAt;
#endif
varying vec3 vQ; varying float vLone, vGl; flat varying float vCalm, vBed; flat varying vec4 vK; uniform float uCalm[${NK}]; uniform vec4 uLift[${NK}]; uniform vec4 uTone[${NK}]; uniform vec4 uState, uBeat; uniform float uLine, uGrey, uKeep[${NK}];
`, fhead: 'uniform sampler2D uCol1, uHgt;', move: `vGl = smoothstep(-25.0, 25.0, p.y - uLine); vLone = vBake.x; vCalm = uCalm[${HEART}]; vBed = 0.0; vK = vec4(${HEART}.0, 0.0, 0.0, uLift[${HEART}].w); p += (aSq * uBeat.x + aAt * uBeat.y) * 0.001 + uLift[${HEART}].xyz; vQ = p;`, body: `
{ vec3 WETN; float wet; vec3 c = texture2D(uCol1, vUv).rgb; m.col = pow(c, vec3(1.55, 1.75, 1.75)) * 1.15; float h = texture2D(uHgt, vUv).r; vec3 q1 = dFdx(vP), q2 = dFdy(vP); float hx = dFdx(h), hy = dFdy(h); vec3 r1 = cross(q2, m.n), r2 = cross(m.n, q1); float dt = dot(q1, r1); vec3 sg = sign(dt) * (hx * r1 + hy * r2); m.n = normalize(abs(dt) * m.n - sg * 0.0032 * length(q1) / max(length(dFdx(vQ)), 1e-4) * 1000.0 * 0.30); m.rough = 0.62; WETN = m.n; wet = 1.3;
  LIT GREY }`.replace('LIT', LIT).replace('GREY', GREY).replace('WETS', ROOM).replace(/\bGL\b/g, 'vGl') }), heart = new THREE.Mesh(H[0], flesh(CUTS)); heart.userData.skins = [heart.material, flesh(WHOLE)]; heart.frustumCulled = heart.visible = false; heart.name = 'heart ' + k; F.inn.add(heart);
    for (const [L, m] of [[G, body], [H, heart]]) for (const g of L.slice(1)) { const x = new THREE.Mesh(g, m.material); x.visible = false; x.name = m.name + ', fewer'; F.inn.add(x); }   // (never shown: so that their lists too are on the card ahead)
    for (const m of [body, heart]) { const x = new THREE.Mesh(m.geometry, m.userData.skins[1]); x.visible = false; x.name = m.name + ', never cut'; F.inn.add(x); }   // (never shown: its program, among the first)
    if (!lists) return { G, H, body, heart };
    const like = new THREE.BufferGeometry(); for (const q in G[1].attributes) like.setAttribute(q, G[1].attributes[q]); like.setIndex(G[1].index); like.userData = G[1].userData; like.boundingSphere = G[1].boundingSphere; const more = new THREE.Mesh(like, body.material); more.userData.skins = body.userData.skins; more.frustumCulled = more.visible = false; more.name = 'behind the lifted organ ' + k; F.inn.add(more); return { G, H, body, heart, more };
  }
  for (const F of figs) F.far = dress(F, 'organs', 0);
  { const F = figs[0], g = F.far.G[0], o = { uLine: F.line, uThin: { value: 0 } }, W = [vessels(g, F.share, o), lines(g, F.share, o, new THREE.Vector4(1, -1, 0, 1), { col: '#c3d6ea', emi: [.24, .33, .45] })].map(m => new THREE.Mesh(g, m)); W.forEach((m, i) => { m.visible = m.frustumCulled = false; m.name = ['vessels', 'bones'][i] + ', the program'; F.inn.add(m); }); }   // (never shown: the programs of what is made later, among the first, behind the loading card)
  let fine = null; const fines = () => { if (!fine && lateFile('organs_fine')) { fine = MODELS.meta('organs_fine'); for (const F of figs) F.all = dress(F, 'organs_fine', 1); WINGS.send('organs_fine', set.group); } return fine && WINGS.sent('organs_fine') ? fine : null; };   // (on the card before it is shown)
  // what only glass shows, read when it is first asked for: the organs whole (nothing cut away, the lungs full), the trunk's vessels as fine trees, its bones as an outline
  const down = (b, y) => { const n = Math.ceil((b[0] - y) / b[1]); return n <= 0 ? 0 : b[2][Math.min(n, b[2].length) - 1]; };   // (how many corners of a skin, sorted from the top, reach over the line)
  let clear = null; const thin = { value: 0 }; let stood = 0, was = 0;   // (thin: a vessel is never finer than two thirds of a pixel, mm: seen from afar the small ones would break up)
  function glassy() {
    if (clear || !lateFile('organs_glass')) return clear; clear = true; const C = MODELS.meta('organs_glass');
    for (const F of figs) {
      const [o, t, b] = ['organs_', 'tree_', 'bones_'].map(n => MODELS.geo('organs_glass', n + F.k)), scan = F.scan = { value: -1000 }, U = { uLine: scan, uThin: thin }, body = new THREE.Mesh(o, skin(o, F.share, Object.assign({}, SK, F.U, { uLine: scan, uMany: { value: C[F.k].many }, uLift: F.lift[1] }), 1));
      const tree = new THREE.Mesh(t, vessels(t, F.share, U));
      const bones = new THREE.Mesh(b, lines(b, F.share, U, new THREE.Vector4(1, -1, 0, 1), { col: '#c3d6ea', cover: .03, edge: .42, emi: [.24, .33, .45] })); bones.renderOrder = 29;
      F.clear = [body, tree, bones]; F.bands = C[F.k].bands; ['organs in glass ', 'vessels ', 'bones '].forEach((n, i) => { const m = F.clear[i]; m.name = n + F.k; m.frustumCulled = m.visible = false; F.inn.add(m); });
    }
    WINGS.send('organs_glass', set.group); return clear;
  }
  // the organs that come forward whole, with their ends (between their neighbours they are pressed flat or open at the back), read when one goes up to one of them. The place it left is one quiet dark hollow: its own inside wall, the same corners
  // with a list of its own, turned round (so no program of its own), a little before the bed behind it; in glass a faint outline instead
  const ghost = new THREE.Vector4(0, .35, 1, .5), inGlass = { value: 0 };
  function wholes(F) {
    const name = F.k === 'w' ? 'organs_whole_w' : 'organs_whole_m'; if (F.whole) return WINGS.sent(name) ? F.whole : null; if (!lateFile(name)) return null; F.whole = MODELS.meta(name).at;
    const geo = MODELS.geo(name, 'close'), U = Object.assign({}, SK, F.U, { uLift: F.lift[2], uMany: { value: MODELS.meta(name).many } }), m = F.near = new THREE.Mesh(geo, skin(geo, F.share, U, inGlass)); m.name = 'organ ' + F.k; m.renderOrder = -1; /* (first: what it hides is never worked out) */ m.frustumCulled = m.visible = false;
    const like = new THREE.BufferGeometry(); for (const q in geo.attributes) like.setAttribute(q, geo.attributes[q]); like.setIndex(new THREE.BufferAttribute(MODELS.arr(name, 'close_1'), 1)); like.userData = geo.userData; like.boundingSphere = geo.boundingSphere; m.userData.forms = [geo, like];   // (as finely as it is, and fewer triangles over the same corners)
    const o = F.ghost = new THREE.Mesh(like, lines(like, F.share, { uLine: { value: F.k === 'w' ? 768 : 892 } }, ghost, { col: '#e8d9cc', edge: .30, emi: [.62, .50, .42] })); o.renderOrder = 28; o.name = 'place of the organ ' + F.k; /* (over the crotch, mm: what it had below, freed for its way out, hung between the thighs) */ o.frustumCulled = o.visible = false;
    const turned = new THREE.BufferGeometry(); for (const q in geo.attributes) turned.setAttribute(q, geo.attributes[q]); turned.setIndex(new THREE.BufferAttribute(MODELS.arr(name, 'hole_1'), 1)); turned.userData = geo.userData; turned.boundingSphere = geo.boundingSphere;
    const h = F.hole = new THREE.Mesh(turned, skin(turned, F.share, Object.assign({}, U, { uLift: { value: D.keys.map(() => new THREE.Vector4(0, 0, 8, .01)) }, uCalm: { value: D.keys.map(() => 11) } }), 0)); h.name = 'hollow of the organ ' + F.k; h.frustumCulled = h.visible = false;
    const both = new THREE.Group(); both.add(m, o, h); F.inn.add(both); WINGS.send(name, both); return null;
  }
  // how an organ comes forward: up where it would hang below the opening, what lies deep in the pelvis well up before the bowel, the lungs down before it (else their windpipe lies over the throat). src/build.mjs (SEEN) keeps the same numbers for where one looks (INTO: towards the body's middle)
  const RISE = { lungs: -45 }, UP = { uterus: 45, bladder: 45, prostate: 45 }, CLEAR = 118, INTO = { spleen: -34 }, S01 = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
  // (its way there, l from 0 to 1: first up or down till all of it stands before the opening, and only then out through it, so that nothing goes through the wall; CLEAR: how far before the body's middle its back stands then, mm)
  function comes(F, k, w, l, u) { const up = RISE[k] || Math.max(0, F.M.low + 16 + (UP[k] || 0) - w.lo[1]), dip = Math.min(0, F.M.top - 12 - w.hi[1] - up); u.set((INTO[k] || 0) * S01(.18, 1, l), up * S01(0, .35, l) + dip * S01(0, .35, l) * (1 - S01(.72, 1, l)), (CLEAR - w.lo[2]) * S01(.18, 1, l), 1); }
  // how far one has come to an organ, by the width of the view: none at 50 cm, all at 26 cm. WITH: what belongs to an organ stays half awake with it; BED: it turns to dark red bed, like the hollow an organ leaves (handed on as 10 and how far)
  const arrive = lw => { const x = Math.min(1, Math.max(0, (-.30 - lw) / .28)); return x * x * (3 - 2 * x); }, BED = 10, WITH = { heart: { vessels: .45, veins: .45 }, liver: { gall: .2 }, stomach: { gullet: .4 }, lungs: { airway: .3 }, uterus: { ovaries: .001 }, gut: { fat: BED }, colon: { fat: BED } };
  // how much of the lamp the organ one came for gets besides (the heart, red as it is, needs little; the liver, the deepest of all, the most)
  const LIFTED = { heart: .15, liver: .5, spleen: .6, kidneys: .3, lungs: .7, stomach: .4, uterus: .8 };
  const W_OUT = new Set(['lungs', 'stomach', 'spleen', 'pancreas', 'kidneys', 'gut', 'colon', 'bladder', 'uterus', 'prostate']);   // (the organs that come forward: data/organs_whole_<body>.bin)
  const W_FULL = new Set(['gut']);   // (never the coarser ones: a coil of tubes falls to splinters by them)
  // the small tiles of liver, spleen and kidney (their lobules) come in as one goes near: from a step away such a skin is smooth and shows only its broad colours (the liver, the first of the three, has a way down: whole there; spleen and kidney keep a trace)
  const P0 = D.paint.map((p, i) => [i, p]).filter(q => q[1].tile[0] === 0); let grained = -1; const grain = g => { g = .14 + .86 * g; if (Math.abs(g - grained) < .004) return; grained = g; SK.uRelief.value[0].x = RELIEF[0] * g; SK.uRelief.value[0].y = WET[0] * (.30 + .70 * g); for (const [i, p] of P0) { const h = i === P0[0][0] ? g : Math.min(g, .4); for (const [u, k] of [[SK.uPale, 'pale'], [SK.uDark, 'dark']]) u.value[i].set(...p[k].map(c => 1 + (c - 1) * h)); } };
  // the beat, 70 a minute: the atria first, then the chambers, a third of the time
  const pulse = t => { const q = (t * 70 / 60) % 1, up = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); }; return [up(.16, .40, q) * (1 - up(.46, .72, q)), up(.0, .12, q) * (1 - up(.16, .34, q))]; };
  return Object.assign(set, {
    mood: { top: '#3a3230', low: '#141011', pool: '#6a5348', size: 1.4 },
    params: { w_open: 1, m_open: 0, w_glass: 0, m_glass: 0, org_pick: 0, org_lift: 0, organs_a: 1 },
    update(S, t) {
      if (!L.put(S)) return; grain(1 - S01(-1.02, -.62, TRIP.view.lw)); thin.value = Math.min(2.2, .38 * Math.pow(10, TRIP.view.lw)); const pick = Math.round(S.org_pick || 0) - 1, lifted = S.org_lift || 0, [sq, at] = pulse(t), now = performance.now();
      // (what glass shows is read ahead once one has stood still for four seconds, and comes from the crown down if it is asked for sooner: else a glass body stood empty for its first seconds and filled at a stroke)
      if (Math.abs(TRIP.view.lw - was) > 1e-4) { was = TRIP.view.lw; stood = now; } if (!clear && now - stood > 4000) glassy(); const ready = clear && WINGS.sent('organs_glass');
      for (const F of figs) {
        const open = S[F.k + '_open'] || 0, glass = S[F.k + '_glass'] || 0, r = ROOT[F.k]; F.g.visible = r.on > 0 && (open > .001 || glass > .001); if (!F.g.visible) continue;
        figureAt(F.k, F.g); F.share.value = r.on; r.top = r.top || FITS[F.k].tall; if (glass > .001) glassy(); F.line.value = 1000 * (glass > .001 ? -1 : 9);   /* (glass stands there whole; the clay before it clears evenly, sets/shell.js) */ if (glass > .001 && !ready) F.wait = now; if (F.clear) { const s = F.wait ? S01(0, 1100, now - F.wait) : 1; if (s >= 1) F.wait = 0; F.scan.value = s < 1 ? (1 - s) * (r.top * 1000 + 40) - 20 : -1000; }
        if (F.clear) F.clear.forEach((m, i) => { const n = glass > .001 && ready ? F.scan.value <= -999 ? Infinity : down(F.bands[i], F.scan.value) : 0; m.visible = n > 0; m.geometry.setDrawRange(0, n); }); F.U.uState.value.set(open, glass, pick, 0); F.beat.value.set(sq, at, 0, 0);
        const V = TRIP.view, W = F.M.where, Q = pick >= 0 && lifted > 0 && (!V.who || V.who === F.k) && W[D.keys[pick]];   // (the other figure's organs stay where they are)

        // the organ one comes for keeps its colour, the others go quiet while one arrives; off the heart the lungs' edges are drawn aside
        const own = V.who === F.k ? D.keys.indexOf(V.organ) : -1, near = own < 0 ? 0 : arrive(V.lw), calm = F.U.uCalm.value; for (let i = 0; i < NK; i++) { const w = (WITH[V.organ] || {})[D.keys[i]]; calm[i] = w === BED ? near && BED + near : near * (i === own ? -(LIFTED[V.organ] || .6) : w || (D.keys[i] === 'fat' ? .62 : 1)); }   // (fat keeps some of its yellow: gone grey it is a beige sheet)
        F.U.uAside.value.set(W.heart.mid[0], W.heart.mid[1], own === HEART ? 34 * near : 0, 1 / (78 * 78));
        // (nothing moves before the organ's own file is there: its front alone, all that the opened trunk has of it, hung before the wall like a rag. Come late, it takes its way in the same half second as always)
        const one = Q && (wholes(F) || {})[D.keys[pick]]; if (Q && !one) F.late = now; const lift = lifted * (F.late && one ? S01(0, 500, now - F.late) : 1), P = one && lift > 0 ? Q : null, out = P && lift > .02 ? one : null, all = fines(); if (all && (open > .99 || glass > .99) && (!V.who || V.who === F.k || figs.every(q => q === F || q.whole))) wholes(F);   // (read ahead, once a figure stands open or as glass; the one a visitor goes to first)
        D.keys.forEach((k, i) => {
          const u = F.lift[0].value[i], q = W[k]; u.set(0, 0, 0, 0);
          if (P && q && lift) { if (i === pick) { if (out) comes(F, k, out, lift, u); else u.set(0, 0, 80 + .5 * P.size[2], 1).multiplyScalar(lift); } else if (!out && k !== 'fat' && k !== 'colon' && k !== 'diaphragm' && k !== 'vessels' && k !== 'veins') { const dx = q.mid[0] - P.mid[0], dy = q.mid[1] - P.mid[1], l = Math.hypot(dx, dy) || 1, a = lift * 14 * Math.exp(-l / 110); u.set(dx / l * a, dy / l * a, 0, 0); } }
          F.lift[1].value[i].copy(u); F.lift[2].value[i].copy(u); if (out && i === pick) u.w = F.lift[1].value[i].w = -1;
        });
        if (F.near) { if (out) { const T = out.turn || [0, 0, 0], a = T[0] * Math.PI / 180 * S01(.12, 1, lift); F.U.uTurn.value.set(Math.cos(a), Math.sin(a), T[1], T[2]); } F.near.visible = !!out; F.ghost.visible = !!out && glass > .5; F.hole.visible = !!out && glass <= .5; if (out) { const few = V.lw > -.9 && !W_FULL.has(D.keys[pick]), m = F.near; m.geometry = m.userData.forms[few ? 1 : 0]; m.userData.forms[0].setDrawRange(out.at[0], out.at[1]); m.userData.forms[1].setDrawRange(out.few[0], out.few[1]); F.hole.geometry.setDrawRange(out.hole[0], out.hole[1]); inGlass.value = glass > .5 ? 1 : 0; ghost.x = lift * .3; } }
        // which form: from afar and with nothing moved the far front does (all else lies behind the wall); near by the fine front; turning to glass the whole of it; with an organ out the coarser one, as far as it shows then: what stands behind is quiet and dark
        const inside = V.organ && V.who === F.k && !W_OUT.has(V.organ) && V.lw < (F.fine ? -.22 : -.28), still = glass < .01 && !P; F.fine = inside; const seen = open > .001 && glass < .999 && F.line.value > F.M.low - 30, far = !all || (still && !inside);
        const clean = glass < .01 && r.on > .999 && (P || V.lw > -1.1); for (const q of [F.far, F.all]) if (q) { worn(q.body, clean); worn(q.heart, clean); if (q.more) worn(q.more, clean); }
        F.far.body.visible = seen && far; F.far.heart.visible = far;
        if (F.all) { const A = F.all, e = inside ? 0 : 1, h = glass > .999 && !inside ? 2 : e; A.body.visible = seen && !far; A.heart.visible = !far; const b = !far && P && glass < .01 && e ? all[F.k].out[D.keys[pick]] || all[F.k].out.spleen : null; A.more.visible = seen && !!b; if (!far) { A.body.geometry = A.G[e]; A.heart.geometry = A.H[h]; const N = all[F.k]; A.G[e].setDrawRange(0, glass >= .01 ? Infinity : e ? N.far : N.front); A.H[h].setDrawRange(0, glass >= .01 || h ? Infinity : N.heart); if (b) A.more.geometry.setDrawRange(b[0], b[1]); } }
      }
    },
    anchors: { origin: [0, 0, 0] }, labels: [],
  });
};
SETS.organs.world = { unit: 1, at: [0, 0, 0], lw: [2.2, 1.6, -1.35, -1.6] };
SETS.organs.keys = () => MODELS.meta('organs').keys;
SETS.organs.grey = { value: 0 }; SETS.organs.keep = { value: null };
SETS.organs.prep = ms => MODELS.prep('organs', ms);
