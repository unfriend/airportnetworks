// The page's lens: what a camera adds to the picture, on a page only. The scene is drawn linear into a target of our own;
// then what is out of focus is blurred, bright things glow a little, and the film curve, a vignette and a fine grain
// finish it. Nothing of it is needed to read the picture; a headset draws none of it, and whatever fails the frame is
// drawn straight (LENS.draw says false).
//   LENS.draw(renderer, scene, camera, focus, t)   true: it drew the frame
//   LENS.step   3 all, 2 a lighter blur, 1 glow and grade only, 0 off; LENS.auto: steps down by itself where frames are slow
//   LENS.warm(renderer)   compiles one program a call, true while there are more; LENS.dispose()
const LENS = (() => {
  const T = { ok: true, w: 0, h: 0, rt: null, half: null, blur: null, glow: [], aim: null, turn: 0, at: -1, foc: 0, ms: 0, ps: null, sc: null, cam: null, tri: null, i: 0 }, SZ = new THREE.Vector2(), MAXPX = 2.6e6;
  const L = { step: 3, auto: true, aperture: 1, glow: 1, grade: 1, mid: new THREE.Vector2(.5, .5), sky: .1, why: '', slow: 0, last: 0, n: 0 };
  const VS = 'varying vec2 vUv; void main() { vUv = position.xy * .5 + .5; gl_Position = vec4(position.xy, 0., 1.); }';
  // where it is sharp: about as far as the story asks (uLens.y), drawn to what really stands in the middle of the picture (a block's face, not the block's heart): the middle's
  // places, each by its nearness; what lies far behind counts for nothing. Kept in a picture of one point as a share of the story's own distance, and it glides there
  // (uK: how much of the way in this frame), as a camera operator's hand would: a thread that crosses the middle does not pull it
  const VS_AIM = `varying float vFo; uniform sampler2D uDep, uB; uniform vec4 uLens; uniform vec2 uNF, uMid; uniform float uK;
void main() { gl_Position = vec4(position.xy, 0., 1.); float s = 0., w = 0., f = uLens.y;
  for (int i = 0; i < 63; i++) { vec2 g = vec2(float(i % 9) - 4., float(i / 9) - 3.) / vec2(4., 3.); float d = textureLod(uDep, uMid + g * vec2(.22, min(.26, uMid.y * .52)), 0.).r * 2. - 1., z = 2. * uNF.x * uNF.y / (uNF.y + uNF.x - d * (uNF.y - uNF.x)), k = exp(-dot(g, g) * 1.2) * smoothstep(1.9, 1.35, z / f); s += k / max(z, f * .2); w += k; }
  float r = mix(1., w / max(s, 1e-5) / f, .85 * smoothstep(.0, 8., w)); vFo = uK > .999 ? r : mix(textureLod(uB, vec2(.5), 0.).r, r, uK); }`;
  const VS_HALF = `varying vec2 vUv; varying float vFo; uniform sampler2D uB; uniform vec4 uLens; void main() { vUv = position.xy * .5 + .5; gl_Position = vec4(position.xy, 0., 1.); vFo = uLens.y * textureLod(uB, vec2(.5), 0.).r; }`;
  const HEAD = `varying vec2 vUv; uniform sampler2D uPic, uDep, uB, uG; uniform vec4 uPx, uLens; uniform vec2 uNF; uniform float uSky, uT, uGlow, uOn;/*F*/
float dist(vec2 u) { float d = texture2D(uDep, u).r * 2. - 1.; return 2. * uNF.x * uNF.y / (uNF.y + uNF.x - d * (uNF.y - uNF.x)); }
float coc(float z) { float c = uLens.x * (z - uLens.y) / max(z, .02) * (z > uNF.y * .9 ? uSky : 1.); return clamp(sign(c) * max(abs(c) - uLens.w, 0.), -uLens.z, uLens.z); }   // (px of the half picture; behind the focus above 0)
vec3 ok(vec3 c) { return dot(c, vec3(1.)) < 1e4 ? clamp(c, 0., 24.) : vec3(0.); }
`;
  const FS = {
    aim: 'varying float vFo; void main() { gl_FragColor = vec4(vFo, 0., 0., 1.); }',
    // half size: colour, and how far out of focus: the nearest of four, so that a near thing's edge keeps its blur
    half: HEAD.replace('/*F*/', ' varying float vFo;').replace('z - uLens.y', 'z - vFo') + `void main() { vec2 o = uPx.zw * .5; vec3 c = vec3(0.); float k = 0., w = 0.; for (int i = 0; i < 4; i++) { vec2 u = vUv + o * vec2(i < 2 ? -1. : 1., i == 0 || i == 2 ? -1. : 1.); vec4 pq = texture2D(uPic, u); vec3 q = ok(pq.rgb) * (1. - .85 * clamp(pq.a - 1., 0., 1.)); float z = coc(dist(u)), a = 1. / (1. + max(q.r, max(q.g, q.b))); c += q * a; w += a; if (i == 0 || z < k) k = z; } gl_FragColor = vec4(c / w, k); }`,
    // the blur: places on a spiral; a place counts where its own blur reaches this pixel (what is behind never spreads over what is sharp)
    blur: HEAD + `uniform float uN; void main() { vec4 m = texture2D(uPic, vUv); float own = abs(m.a), W = 1., an = fract(52.98 * fract(dot(gl_FragCoord.xy, vec2(.0671, .00584)))) * 6.283; vec3 c = m.rgb; float near = 0.;
  for (int i = 1; i < 44; i++) { if (float(i) >= uN) break; float r = sqrt(float(i) / uN), t = float(i) * 2.39996 + an; vec4 q = texture2D(uPic, vUv + vec2(cos(t), sin(t)) * r * uLens.z * uPx.zw); float R = r * uLens.z, reach = q.a > m.a ? min(abs(q.a), max(own, .5)) : abs(q.a), w = smoothstep(R - 1., R + 1., reach); c += q.rgb * w; W += w; if (q.a < 0.) near = max(near, w * min(-q.a / 3., 1.)); }
  gl_FragColor = vec4(c / W, max(smoothstep(.35, 1.4, own), near)); }`,
    // the blur's grain, taken out: its places are turned from pixel to pixel so that nine neighbours together make one full disc
    calm: HEAD + `void main() { vec3 c = vec3(0.); float a = 0., W = 0.; for (int i = 0; i < 9; i++) { vec4 q = texture2D(uPic, vUv + (vec2(float(i % 3), float(i / 3)) - 1.) * uPx.zw); float w = q.a + .02; c += q.rgb * w; a += q.a; W += w; } gl_FragColor = vec4(c / W, min(a / 9., texture2D(uPic, vUv).a * 1.5 + .25 * step(.5, a / 9.))); }`,
    down: HEAD + `uniform float uFirst; void main() { vec2 o = uPx.zw; vec3 c = vec3(0.); float w = 0.; for (int i = 0; i < 13; i++) { vec2 d = i < 9 ? vec2(float(i % 3) - 1., float(i / 3) - 1.) * 2. : vec2(i % 2 == 0 ? -1. : 1., i < 11 ? -1. : 1.); float k = i < 9 ? (i == 4 ? .125 : (i % 2 == 0 ? .03125 : .0625)) : .125; vec3 q = ok(texture2D(uPic, vUv + d * o).rgb); if (uFirst > .5) { float l = max(q.r, max(q.g, q.b)); q *= smoothstep(.55, 1.8, l) / (1. + .25 * l); } c += q * k; w += k; } gl_FragColor = vec4(c / w, 1.); }`,
    up: HEAD + `void main() { vec2 o = uPx.zw; vec3 c = texture2D(uPic, vUv).rgb * 4.; for (int i = 0; i < 4; i++) { vec2 s = vec2(i % 2 == 0 ? -1. : 1., i < 2 ? -1. : 1.); c += texture2D(uPic, vUv + s * o).rgb + texture2D(uPic, vUv + vec2(s.x * (i < 2 ? 1. : 0.), s.y * (i < 2 ? 0. : 1.)) * o * 1.).rgb * 2.; } gl_FragColor = vec4(c / 16. + texture2D(uB, vUv).rgb, 1.); }`,
    // (right beside something sharp the half picture knows only the sharp thing: there each point asks its own depth, and takes the blurred ground from a few points further out)
    end: HEAD.replace('z - uLens.y', 'z - fo').replace('/*F*/', ' uniform sampler2D uAim; float fo = 1.;') + `float far(vec2 u) { return smoothstep(.35, 1.4, coc(dist(u))); }
void main() { vec4 s = texture2D(uPic, vUv); vec3 c = ok(s.rgb); float a = s.a; if (uOn > .5) { vec4 b = texture2D(uB, vUv); b.a *= 1. - .85 * clamp(s.a - 1., 0., 1.); fo = uLens.y * textureLod(uAim, vec2(.5), 0.).r; vec2 px = uPx.zw; float e = (.5 * far(vUv) + .125 * (far(vUv + vec2(px.x, 0.)) + far(vUv - vec2(px.x, 0.)) + far(vUv + vec2(0., px.y)) + far(vUv - vec2(0., px.y)))) * (1. - clamp(s.a - 1., 0., 1.));
  vec3 p0 = c; c = mix(c, b.rgb, b.a);
  if (e > b.a + .01) { vec4 g = vec4(0.); float fr = 0.; for (int i = 0; i < 12; i++) { float t = float(i) * 2.39996; vec2 u = vUv + vec2(cos(t), sin(t)) * (2.5 + float(i) * .5) * px; vec4 q = texture2D(uB, u); float w = q.a * q.a * far(u); g += vec4(q.rgb * w, w); fr = max(fr, smoothstep(.1, .5, -coc(dist(u)))); } c = mix(c, mix(p0, g.rgb / max(g.a, 1e-3), e), smoothstep(.01, .30, e - b.a) * smoothstep(.2, 1., g.a) * (1. - fr)); }
  // (a lamp, marked by its alpha above 1, stays sharp whatever stands behind it)
  a = max(a, b.a * step(.004, dot(b.rgb, vec3(1.)))); }
  c += texture2D(uG, vUv).rgb * uGlow; vec2 q = vUv - .5; c *= 1. - .42 * smoothstep(.12, .62, dot(q, q) * 1.35);
  c = mix(c, vec3(dot(c, vec3(.27, .60, .13))), .06); c = max(c - .0015, 0.); c = c * (6.2 * c + .5) / (c * (6.2 * c + 1.7) + .06);
  float l = dot(c, vec3(.3, .5, .2)); c = mix(c, c * vec3(.985, 1., 1.03), (1. - l) * .8);
  float n = fract(sin(dot(floor(gl_FragCoord.xy) + mod(floor(uT * 24.), 97.) * vec2(3.7, 9.1), vec2(12.9898, 78.233))) * 43758.5453); gl_FragColor = vec4(c + (n - .5) * .018 * (.4 + .6 * (1. - l)) , 1.); }`,
  };
  const V4 = () => ({ value: new THREE.Vector4() });
  function programs() {
    if (T.ps) return; T.ps = {}; T.U = { uPic: { value: null }, uDep: { value: null }, uB: { value: null }, uG: { value: null }, uAim: { value: null }, uPx: V4(), uLens: V4(), uNF: { value: new THREE.Vector2() }, uT: { value: 0 }, uGlow: { value: 0 }, uOn: { value: 0 }, uN: { value: 32 }, uFirst: { value: 0 }, uK: { value: 1 }, uMid: { value: L.mid }, uSky: { value: .1 } };
    for (const k in FS) T.ps[k] = new THREE.ShaderMaterial({ uniforms: T.U, vertexShader: k === 'half' ? VS_HALF : k === 'aim' ? VS_AIM : VS, fragmentShader: FS[k], depthTest: false, depthWrite: false });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3)); T.tri = new THREE.Mesh(g, T.ps.end); T.tri.frustumCulled = false; T.sc = new THREE.Scene(); T.sc.add(T.tri); T.cam = new THREE.Camera();
  }
  const target = (w, h, o = {}) => { const t = new THREE.WebGLRenderTarget(Math.max(1, w), Math.max(1, h), Object.assign({ type: THREE.HalfFloatType, format: THREE.RGBAFormat, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false, stencilBuffer: false, generateMipmaps: false }, o)); return t; };
  function sizes(r) {
    r.getDrawingBufferSize(SZ); let w = SZ.x, h = SZ.y; const k = Math.min(1, Math.sqrt(MAXPX / Math.max(1, w * h))); w = Math.max(2, Math.round(w * k)); h = Math.max(2, Math.round(h * k)); if (T.rt && T.w === w && T.h === h) return; drop(); T.w = w; T.h = h;
    T.rt = target(w, h, { depthBuffer: true, samples: 4 }); T.rt.depthTexture = new THREE.DepthTexture(w, h, THREE.UnsignedIntType); T.half = target(w >> 1, h >> 1); T.blur = target(w >> 1, h >> 1); T.aim = [0, 1].map(() => target(1, 1, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter })); T.at = -1; T.glow = []; for (let i = 0; i < 5; i++) T.glow.push([target(w >> (i + 1), h >> (i + 1)), target(w >> (i + 1), h >> (i + 1))]);
  }
  function drop() { for (const t of [T.rt, T.half, T.blur, ...(T.aim || []), ...T.glow.flat()]) if (t) { if (t.depthTexture) t.depthTexture.dispose(); t.dispose(); } T.rt = T.half = T.blur = T.aim = null; T.glow = []; T.w = 0; }
  function pass(r, k, to, pic, b) { const U = T.U, i = pic.image || {}; U.uPic.value = pic; U.uB.value = b || null; const w = i.width || T.w, h = i.height || T.h; U.uPx.value.set(w, h, 1 / w, 1 / h); T.tri.material = T.ps[k]; r.setRenderTarget(to); r.render(T.sc, T.cam); }
  // frames slower than 24 ms for a second and a half: a step lower; never up again by itself
  function pace(now) { const d = now - L.last; L.last = now; if (!L.auto || d <= 0 || d > 400) return; L.n++; if (L.n < 90) return; L.slow = L.slow * .96 + (d > 24 ? 1 : 0) * .04; if (L.slow > .8 && L.step > 1) { L.step--; L.slow = 0; L.n = 0; } }
  L.draw = (r, scene, cam, focus, t) => {
    if (!T.ok || !L.step) return false;
    try {
      pace(performance.now()); programs(); sizes(r); const U = T.U, was = r.getRenderTarget(), H = T.h >> 1, blur = L.step > 1 && L.aperture > .01;
      r.setRenderTarget(T.rt); r.render(scene, cam);
      U.uDep.value = T.rt.depthTexture; U.uNF.value.set(cam.near, cam.far); U.uT.value = t % 1000; U.uSky.value = L.sky; U.uLens.value.set(H * .030 * L.aperture, focus, Math.min(15, H * .030), .35);
      if (blur) {   // (a jump in the story, or a cut to another scene: the focus is there at once)
        const now = performance.now(), ds = t - T.at, dt = ds > 1e-4 ? ds : Math.min((now - T.ms) / 1000, .1), cut = T.at < 0 || ds < -.001 || ds > .6 || Math.abs(focus / T.foc - 1) > .25; T.at = t; T.ms = now; T.foc = focus;
        U.uK.value = cut ? 1 : 1 - Math.exp(-dt / .45); T.turn = 1 - T.turn; pass(r, 'aim', T.aim[T.turn], T.rt.texture, T.aim[1 - T.turn].texture);
        pass(r, 'half', T.half, T.rt.texture, T.aim[T.turn].texture); U.uAim.value = T.aim[T.turn].texture; U.uN.value = L.step > 2 ? 44 : 22; pass(r, 'blur', T.blur, T.half.texture); pass(r, 'calm', T.half, T.blur.texture); }
      U.uFirst.value = 1; T.glow.forEach((g, i) => { pass(r, 'down', g[0], i ? T.glow[i - 1][0].texture : T.rt.texture); U.uFirst.value = 0; });
      for (let i = T.glow.length - 2; i >= 0; i--) pass(r, 'up', T.glow[i][1], i === T.glow.length - 2 ? T.glow[i + 1][0].texture : T.glow[i + 1][1].texture, T.glow[i][0].texture);
      U.uG.value = T.glow[0][1].texture; U.uGlow.value = .085 * L.glow; U.uOn.value = blur ? 1 : 0; pass(r, 'end', was, T.rt.texture, blur ? T.half.texture : null); r.setRenderTarget(was); return true;
    } catch (e) { T.ok = false; L.why = String(e && e.message || e); console.error(e); r.setRenderTarget(null); return false; }
  };
  L.warm = r => { programs(); const ks = Object.keys(T.ps); if (T.i >= ks.length) return false; T.tri.material = T.ps[ks[T.i++]]; try { r.compile(T.sc, T.cam); } catch (e) { return false; } return true; };
  L.dispose = () => { drop(); if (T.ps) for (const k in T.ps) T.ps[k].dispose(); if (T.tri) T.tri.geometry.dispose(); T.ps = null; T.i = 0; };
  return L;
})();
