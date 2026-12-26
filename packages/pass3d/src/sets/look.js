// The light, the materials and the model files of Faster than the shark. A helpers file, not a set. Grown from The living cell's look
// (packages/ppicell3d): its light and its film curve; new here: the light shaders for a headset, the round edge (GLSL.ROUND), the haze.
//   LK.U            the shared uniforms (every material holds these very objects); LK.frame writes them, once a frame
//   LK.need(name)   a model file (data/<name>.bin, "CEL1", written by tools/forms/kit.py): false until it is here
//   LK.file(name)   its head and arrays; LK.geo(name, mesh) one of its meshes as a geometry
//   LK.glows(set, o)   soft points of light; LK.mat(set, vs, fs, uniforms, o) a surface with this light
//   LK.show(set, mesh, make)   a mesh whose set fades by a fine dissolve: make(true) is its material while it does
// All light is worked out in linear light in the shaders here: no three.js lights. A model carries its own baked light, a
// byte each a corner: how open it lies (ao), how much sky it sees, how much of the key light, how thin it is. On the page the scene is
// drawn linear into the lens's target (sets/lens.js); in a headset the same shaders end with the film curve themselves (uFin).
const storyLabels = () => (typeof ST !== 'undefined' && ST.labels) || [];   // (inside LK, ST is its own)
const LK = (() => {
  const lin = v => (v <= .04045 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4));
  const rgb = h => [1, 3, 5].map(i => lin(parseInt(h.slice(i, i + 2), 16) / 255));
  const V3 = a => new THREE.Vector3(...a), key = V3([-.52, .74, .43]).normalize();
  const U = {
    uT: { value: 0 }, uSway: { value: .0020 }, uFin: { value: 1 }, uAr: { value: 0 }, uArV: { value: 0 }, uExp: { value: 1 }, uHalf: { value: 400 },
    uKey: { value: key }, uKeyC: { value: V3([2.55, 2.28, 1.95]) }, uSkyC: { value: V3([.50, .66, .92]) }, uGndC: { value: V3([.20, .15, .24]) },
    uRimC: { value: V3([.42, .58, .85]) }, uThru: { value: V3([1.0, .42, .28]) }, uDet: { value: 1 }, uDf: { value: 105 }, uGr: { value: 1 }, uPial: { value: 0 },
  };

  // a computer, or a headset or a phone (HI false: lighter shaders, smaller pictures, fewer triangles)
  const HI = !/OculusBrowser|Quest|Pico|Wolvic|Android|iPhone|iPad|Mobile/i.test(navigator.userAgent) && (navigator.deviceMemory || 8) >= 4;
  const FIN = `uniform float uFin, uExp, uAr;
// a set coming or going: on a page and in VR its light comes up out of the dark; over your own room (AR) a fine dissolve
vec3 dusk(vec3 c, float a) { a = uAr > .5 ? 1. : a * a * (3. - 2. * a); return mix(vec3(.0050, .0058, .0125), c, a); }
vec4 fin(vec3 c, float a) {
  c *= uExp; if (uFin < .5) return vec4(c, a);
  c = mix(c, vec3(dot(c, vec3(.27, .60, .13))), .06); c = max(c - .0015, 0.); c = c * (6.2 * c + .5) / (c * (6.2 * c + 1.7) + .06); return vec4(c, a);
}
float grid(vec2 p) { return fract(52.9829189 * fract(dot(p, vec2(.06711056, .00583715)))); }
`;
  // where a scene floats in front of you (a headset), it ends in a round edge, as a specimen does, before it gets to the panel: how much is left of a part at p (in the set's own
  // space; k: a larger or smaller round). It goes by the view alone (e2_scene.js), never by where your head is
  const ROUND = `uniform vec4 uRound; float round_(vec3 p, float k) { return uRound.w > 1e5 ? 1. : smoothstep(uRound.w * k, uRound.w * k * .87, length(p - uRound.xyz)); }
`;
  const HAZE = `uniform vec4 uHz, uLamp; uniform vec3 uEdge; uniform float uArV; varying float vHz; varying vec3 vLp;
void haze(vec4 mv) { vLp = ((modelViewMatrix * vec4(uLamp.xyz, 1.)).xyz - mv.xyz) / (length(modelViewMatrix[0].xyz) * max(uLamp.w, 1e-4)); vHz = clamp((length(mv.xyz) / length(modelViewMatrix[0].xyz) - uHz.x) * uHz.y, 0., 1.) * uHz.z; vHz = max(vHz, smoothstep(uEdge.x, uEdge.y, length(mv.xyz - modelViewMatrix[3].xyz) / length(modelViewMatrix[0].xyz)) * uEdge.z * (1. - uArV)); }   // (uEdge: a scene that goes on past what is modelled sinks into the dark there)
`;
  // the light on one place: colour, normal, towards the eye, the key's way and up (all in the eye's frame), what was baked
  const LIGHT = `uniform vec3 uKeyC, uSkyC, uGndC, uRimC, uThru; uniform vec4 uHz; uniform vec2 uMood; uniform vec3 uLampC; varying float vHz; varying vec3 vLp;
${HI ? `vec3 lit(vec3 alb, vec3 N, vec3 V, vec3 K, vec3 Y, float ao, float sky, float kv, float thin, float gloss) {
  float nl = dot(N, K), nv = max(dot(N, V), 0.), d = clamp((nl + .22) / 1.22, 0., 1.), f = 1. - nv; f *= f * f * f * f; d *= d * (1.5 - .5 * d);
  vec3 a = alb * (.9 + .1 * alb), occ = max(vec3(ao), ((ao * (2.04 * a - .33) - (4.795 * a - .642)) * ao + (2.755 * a + .69)) * ao);   // (light bounced in the hollows takes the colour)
  vec3 c = alb * (uKeyC * uMood.x * d * kv + uMood.y * mix(uGndC, uSkyC, N.y * Y.y + N.x * Y.x + N.z * Y.z > -2. ? dot(N, Y) * .5 + .5 : 0.) * occ);
  float back = max(dot(V, -K), 0.); c += alb * uThru * thin * (.16 + .5 * back * back + .35 * max(-nl, 0.)) * (.35 + .65 * sky);
  vec3 H = normalize(K + V); float nh = max(dot(N, H), 0.), s = mix(14., 110., gloss);
  float strip = smoothstep(.80, .99, dot(reflect(-V, N), normalize(vec3(.55, .62, .56))));
  c += (uKeyC * pow(nh, s) * (s + 8.) * .0050 * kv * smoothstep(-.05, .15, nl) + uSkyC * strip * .20 * sky) * gloss * (.5 + 2. * f);
  float ld = dot(vLp, vLp), lw = max(0., 1. - ld); if (lw > 0.) c += alb * uLampC * lw * lw * (.18 + .82 * max(dot(N, normalize(vLp + V * .05)), 0.)) * (.4 + .6 * ao) / (.38 + ld * 2.0);   // (the lamp of the set: CDK5's own light on what is round it)
  return c + uRimC * f * (.25 + .5 * gloss) * sky * ao;
}
` : `// (a headset's and a phone's: the same light with fewer steps and half the digits)
mediump vec3 lit(mediump vec3 alb, mediump vec3 N, mediump vec3 V, mediump vec3 K, mediump vec3 Y, mediump float ao, mediump float sky, mediump float kv, mediump float thin, mediump float gloss) {
  mediump float nl = dot(N, K), nv = max(dot(N, V), 0.), d = clamp((nl + .22) / 1.22, 0., 1.), f = 1. - nv, f2 = f * f; d *= d * (1.5 - .5 * d); f *= f2 * f2;
  mediump vec3 R = 2. * nv * N - V, kc = uKeyC, sc = uSkyC, c = alb * (kc * (uMood.x * d * kv) + uMood.y * mix(uGndC, sc, dot(N, Y) * .5 + .5) * (ao + ao * (1. - ao) * 1.5 * alb) + uThru * (thin * (.18 + .35 * max(-nl, 0.)) * (.35 + .65 * sky)));
  mediump float s = 14. + 96. * gloss, st = clamp((dot(R, vec3(.550, .620, .560)) - .80) * 5.26, 0., 1.), g = gloss * (.5 + 2. * f);
  c += kc * (exp2((max(dot(R, K), 0.) - 1.) * s * .36) * (s + 8.) * .0050 * kv * clamp(nl * 5. + .25, 0., 1.) * g) + sc * (st * st * .20 * sky * g) + uRimC * (f * (.25 + .5 * gloss) * sky * ao);
  float ld = dot(vLp, vLp), lw = 1. - ld; if (lw > 0.) c += alb * uLampC * (lw * lw * (.18 + .82 * max(dot(N, normalize(vLp + V * .05)), 0.)) * (.4 + .6 * ao) / (.38 + ld * 2.0));
  return c;
}
`}vec3 veil(vec3 c) { return mix(c, vec3(.0085, .0115, .0230), vHz); }
`;
  // soft lights moved by hand: put(i, x, y, z, how bright, how large), then done(); added to the picture. o: { n, size, min, pull, core, over (nothing hides them) }
  const GLOW_V = `${ROUND} uniform vec3 uAt; attribute vec2 aB; attribute vec3 aC; uniform float uHalf, uSize, uPull, uMin; varying vec3 vC; void main() { vec4 mv = modelViewMatrix * vec4(position, 1.); float sc = length(modelViewMatrix[0].xyz), l = length(mv.xyz); mv.xyz *= max(.2, 1. - uPull * sc / l); gl_Position = projectionMatrix * mv; float px = uSize * aB.y * sc * projectionMatrix[1][1] * uHalf / max(-mv.z, 1e-3); gl_PointSize = clamp(px, uMin, 900.); float rd = round_(position + uAt, 1.); vC = aC * aB.x * rd * min(1., px * px / (uMin * uMin)); if (aB.x * rd < .002) gl_Position = vec4(2., 2., 2., 1.); }`;
  const GLOW_F = `uniform float uA, uCore; varying vec3 vC; ${FIN} void main() { vec2 c = gl_PointCoord * 2. - 1.; float d = dot(c, c); if (d > 1.) discard; float k = 1. - d; vec3 q = (vC * (k * k * k * .20 + exp(-d * 20.) * .9) + dot(vC, vec3(.4)) * vec3(1., .95, .85) * exp(-d * 90.) * uCore) * uA; if (uFin > .5) q = q / (1. + max(q.r, max(q.g, q.b)) * .5); gl_FragColor = vec4(q, 0.); }`;
  const ADD = { transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendEquation: THREE.AddEquation, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor };
  const OVER = { ...ADD, blendSrcAlpha: THREE.OneFactor }, SHARP = 'uFin > .5 ? 0. : clamp(max(q.r, max(q.g, q.b)) * 1.5, 0., 1.)';   // (on a page a light that nothing hides says so in its alpha: the lens then keeps it sharp, whatever stands behind it)
  function glows(set, o) {
    const n = o.n, g = new THREE.BufferGeometry(), P = new Float32Array(3 * n), B = new Float32Array(2 * n), C = new Float32Array(3 * n), c = rgb(o.col || '#ff9a2e'); for (let i = 0; i < n; i++) C.set(c, 3 * i);
    const at = [['position', P, 3], ['aB', B, 2], ['aC', C, 3]].map(([k, a, w]) => { const q = new THREE.BufferAttribute(a, w); if (k !== 'aC') q.setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, q); return q; }), u = { uSize: { value: o.size || .1 }, uPull: { value: o.pull || 0 }, uMin: { value: o.min || 2.5 }, uCore: { value: o.core === undefined ? .8 : o.core }, ...(o.uA ? { uA: o.uA } : {}) };
    const m = new THREE.Points(g, new THREE.ShaderMaterial({ uniforms: uni(set, { ...u, uAt: { value: o.parent ? o.parent.position : new THREE.Vector3() } }), vertexShader: GLOW_V, fragmentShader: o.over ? GLOW_F.replace('vec4(q, 0.)', `vec4(q, ${SHARP})`) : GLOW_F, ...(o.over ? OVER : ADD), depthTest: !o.over })); m.frustumCulled = false; m.renderOrder = 6; m.name = o.name || 'lights'; (o.parent || set.group).add(m);
    return { m, u, n, C, put(i, x, y, z, b, s = 1) { const j = 3 * i; P[j] = x; P[j + 1] = y; P[j + 2] = z; B[2 * i] = b; B[2 * i + 1] = s; }, col(i, h) { C.set(rgb(h), 3 * i); at[2].needsUpdate = true; }, done() { at[0].needsUpdate = at[1].needsUpdate = true; } };
  }
  const none = () => ({ value: new Float32Array(16).fill(1) });
  const uni = (set, more) => Object.assign({ uA: set.uA, uRound: set.uRound || (set.uRound = { value: new THREE.Vector4(0, 0, 0, 1e6) }), uRoom: set.uRoom || (set.uRoom = none()), uInk: { value: 0 }, uHz: set.uHz || (set.uHz = { value: new THREE.Vector4(1e6, 0, 0, 0) }), uEdge: set.uEdge || (set.uEdge = { value: new THREE.Vector3(1e5, 2e5, 0) }), uMood: set.uMood || (set.uMood = { value: new THREE.Vector2(1, 1) }), uLamp: set.uLamp || (set.uLamp = { value: new THREE.Vector4(0, 0, 0, 1e-3) }), uLampC: set.uLampC || (set.uLampC = { value: V3([0, 0, 0]) }) }, U, more);
  // colour, light and normal are read inside the triangle even where a pixel only touches its edge (centroid): read outside it they give stray blue and black specks.
  // Computers only: in a headset it costs a sixth to a third of the frame (the growth cone 8.6 ms without, 12.3 with; Quest 3, 23 December 2026)
  const INSIDE = ['vC', 'vL', 'vN', 'vQ'], edge = (s, more = []) => !hi() ? s : s.replace(/\bvarying (vec[234]) ([^;]+);/g, (m, t, l) => { const all = l.split(',').map(q => q.trim()), a = all.filter(q => INSIDE.includes(q) || more.includes(q)), b = all.filter(q => !a.includes(q)); return (a.length ? `centroid varying ${t} ${a.join(', ')};` : '') + (b.length ? ` varying ${t} ${b.join(', ')};` : ''); });
  const mat = (set, v, f, more, o = {}) => { const m = new THREE.ShaderMaterial({ uniforms: uni(set, more), vertexShader: edge(v, o.inside), fragmentShader: edge(f, o.inside), defines: o.defines || {}, side: o.side || THREE.FrontSide }); if (o.cover) m.alphaToCoverage = true; if (o.glassy) m.transparent = true; return m; };
  // a mesh of a set that fades: the plain material while the set is whole, the dissolving one between (both compiled at the load)
  function show(set, mesh, make) {
    const a = make(false), b = make(true); mesh.material = a; mesh.userData.alt = [b]; mesh.frustumCulled = false; (set.swap = set.swap || []).push([mesh, a, b]); set.group.add(mesh);
    if (!set.swapOn) { set.swapOn = true; const was = set.setAlpha; set.setAlpha = x => { was(x); const soft = x < .995; for (const s of set.swap) s[0].material = soft ? s[2] : s[1]; }; }
    return mesh;
  }
  // ============================================================= the files ==
  // the triangles' corners as tools/forms/kit.py steps_ wrote them: how far each lies behind (even) or before (odd) the next new one, 7 bits a byte
  const corners = (f, m) => { if (m.ia) return m.ia; const a = m.ia = new (m.big ? Uint32Array : Uint16Array)(m.i), b = new Uint8Array(f.buf, f.at + m.ix, m.ib); for (let i = 0, p = 0, hi = 0; i < a.length; i++) { let q = b[p++], c = q & 127, s = 7; while (q > 127) { q = b[p++]; c |= (q & 127) << s; s += 7; } const x = hi - (c & 1 ? -(c + 1) / 2 : c / 2); a[i] = x; if (x >= hi) hi = x + 1; } return a; };
  const F = {}, KIND = { int16: Int16Array, uint8: Uint8Array, float32: Float32Array, uint16: Uint16Array, int32: Int32Array, uint32: Uint32Array, int8: Int8Array };
  function need(...names) {
    let ok = true;
    for (const n of names) {
      if (!F[n]) { const f = F[n] = {}; fetch(pkgUrl('data/' + n + '.bin')).then(r => { if (!r.ok) throw new Error(n + '.bin: HTTP ' + r.status); return r.arrayBuffer(); }).then(b => { f.head = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 8, new DataView(b).getUint32(4, true)))); f.at = 8 + new DataView(b).getUint32(4, true); f.buf = b; }).catch(e => { f.err = e; }); }
      if (F[n].err) { const e = F[n].err; delete F[n]; throw e; }
      if (!F[n].buf) ok = false;
    }
    return ok;
  }
  // pictures packed in a file (WebP), decoded while the story loads (from The living tissue, packages/topo3d on its branch): one number a pixel (R8).
  // o: { near: numbers that are names, not to be mixed; rgb: a colour picture (square roots of linear colours) }
  // everything a set draws, sent to the graphics card in the load and not in the frame that first shows it (its pictures, its meshes: drawn once, unseen, with a plain
  // material into a picture of one pixel); true while some is left
  const ST = { list: null, i: 0, rt: null, cam: null, mat: null };
  function settle(r, group) {
    if (!ST.list) { ST.list = []; ST.i = 0; group.traverse(o => { if (!o.isMesh && !o.isPoints && !o.isLine) return; for (const m of [o.material, ...(o.userData.alt || [])]) for (const k in m.uniforms || {}) { const t = m.uniforms[k].value; if (t && t.isTexture && !t.isRenderTargetTexture && t.image && !ST.list.includes(t)) ST.list.push(t); } if (o.isMesh) ST.list.push(o); }); if (!ST.rt) { ST.rt = new THREE.WebGLRenderTarget(1, 1); ST.cam = new THREE.PerspectiveCamera(); ST.mat = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false }); } }
    const t0 = performance.now(), was = r.getRenderTarget(), xr = r.xr.enabled; r.xr.enabled = false;
    try { while (ST.i < ST.list.length && performance.now() - t0 < 30) { const o = ST.list[ST.i++]; if (o.isTexture) { r.initTexture(o); continue; } const m = o.material, v = o.visible, p = o.parent, k = o.children; o.material = ST.mat; o.visible = true; o.children = []; try { r.setRenderTarget(ST.rt); r.render(o, ST.cam); } finally { o.material = m; o.visible = v; o.parent = p; o.children = k; } } }
    catch (e) { ST.i = ST.list.length; } finally { r.setRenderTarget(was); r.xr.enabled = xr; }
    if (ST.i < ST.list.length) return true; ST.list = null; return false;
  }
  const array = (n, k) => { const f = F[n], a = f.head.arrays[k]; return new KIND[a.t](f.buf, f.at + a.o, a.n); };
  function geo(n, k) {
    const f = F[n], m = f.head.meshes[k], g = new THREE.BufferGeometry(), A = (T, o, c, norm) => new THREE.BufferAttribute(new T(f.buf, f.at + o, m.n * 4), 4, norm);
    g.setAttribute('aP', A(Int16Array, m.p, 4, true)); g.setAttribute('aN', A(Int8Array, m.nr, 4, true)); g.setAttribute('aCol', A(Uint8Array, m.co, 4, true)); g.setAttribute('aLit', A(Uint8Array, m.l, 4, true)); if (m.uv !== undefined) g.setAttribute('aUv', new THREE.BufferAttribute(new Uint16Array(f.buf, f.at + m.uv, m.n * 2), 2, true));
    g.setIndex(new THREE.BufferAttribute(corners(f, m), 1)); g.userData = { s: m.s, c: m.c }; return g;
  }
  // ============================================================= the frame ==
  // t: the story's time; o: { linear (the lens draws after), half (half the picture's height, px), ar }
  function frame(t, o) { U.uT.value = t % 5000; U.uFin.value = o.linear ? 0 : 1; U.uAr.value = U.uArV.value = o.ar ? 1 : 0; U.uHalf.value = o.half; U.uExp.value = o.exp === undefined ? 1 : o.exp; U.uDet.value = o.det === undefined ? 1 : o.det; }
  // the finer models are a computer's; a headset and a phone take the lighter ones
  const hi = () => HI;
  return { U, settle, glows, ADD, OVER, hi, rgb, need, file: n => F[n].head, array, geo, show, mat, uni, frame, GLSL: { ROUND, FIN, LIGHT, HAZE }, V3, drop() { if (ST.rt) { ST.rt.dispose(); ST.mat.dispose(); ST.rt = null; } ST.list = null; for (const k in F) delete F[k]; } };
})();
// What stands behind: a dark, quiet room. A little cool light high up and far away, warmer and darker towards the floor; in AR (your own room behind it)
// nothing. k: how much of it shows (a set's `back`).
const BACK = { on: null, k: { value: 1 }, make(scene) {
  const m = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: Object.assign({ uK: BACK.k }, LK.U),
    vertexShader: 'varying vec3 vD; void main() { vD = normalize(position); vec4 p = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.); gl_Position = p.xyww; }',
    fragmentShader: `varying vec3 vD; uniform float uK; ${LK.GLSL.FIN}
void main() { vec3 d = normalize(vD); vec3 c = mix(vec3(.0030, .0030, .0062), vec3(.0060, .0086, .0165), smoothstep(-.35, .75, d.y)); float a = max(0., dot(d, normalize(vec3(-.55, .42, -.72)))), b = max(0., dot(d, normalize(vec3(.72, -.05, -.62)))); c += uK * (vec3(.010, .017, .030) * pow(a, 6.) + vec3(.013, .008, .010) * pow(b, 5.)); c += (grid(gl_FragCoord.xy) - .5) * .0008; gl_FragColor = fin(c, 1.); }` });
  const s = new THREE.Mesh(new THREE.SphereGeometry(60, 32, 20), m); s.renderOrder = -100; s.frustumCulled = false; scene.add(s); BACK.on = s;
}, frame(t, ar) { if (BACK.on) BACK.on.visible = !ar; } };
