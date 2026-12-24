// The page's lens: what a camera adds to the picture, on a page only. The scene is drawn linear into a target of our own;
// then what is out of focus is blurred, bright things glow a little, and the film curve, a vignette and a fine grain
// finish it. Nothing of it is needed to read the picture; a headset draws none of it, and whatever fails the frame is
// drawn straight (LENS.draw says false).
//   LENS.draw(renderer, scene, camera, focus, t)   true: it drew the frame
//   LENS.soft   0 to 1: how far neighbouring points are mixed (while a set comes or goes, a part of the points its own)
//   LENS.step   3 all, 2 a lighter blur, 1 glow and grade only, 0 off; LENS.auto: steps down by itself where frames are slow
//   LENS.warm(renderer)   compiles one program a call, true while there are more; LENS.dispose()
const LENS = (() => {
  const T = { ok: true, w: 0, h: 0, rt: null, half: null, blur: null, glow: [], ps: null, sc: null, cam: null, tri: null, i: 0 }, SZ = new THREE.Vector2();
  const L = { step: 3, auto: true, cap: 2.6e6, soft: 0, aperture: 1, glow: 1, grade: 1, why: '', slow: 0, last: 0, n: 0 };
  const VS = 'varying vec2 vUv; void main() { vUv = position.xy * .5 + .5; gl_Position = vec4(position.xy, 0., 1.); }';
  const HEAD = `varying vec2 vUv; uniform sampler2D uPic, uDep, uB, uG, uH; uniform vec4 uPx, uLens; uniform vec2 uNF; uniform float uT, uGlow, uOn, uSoft, uNear;
float dist(vec2 u) { float d = texture2D(uDep, u).r * 2. - 1.; return 2. * uNF.x * uNF.y / (uNF.y + uNF.x - d * (uNF.y - uNF.x)); }
float coc(float z) { float c = uLens.x * (z - uLens.y) / max(z, .02); if (c < 0.) c *= uNear; return clamp(sign(c) * max(abs(c) - uLens.w, 0.), -uLens.z, uLens.z); }   // (px of the half picture; behind the focus above 0)
vec4 at(sampler2D s, vec2 u) { ivec2 z = textureSize(s, 0); return texelFetch(s, clamp(ivec2(u * vec2(z)), ivec2(0), z - 1), 0); }   // (one point as it is: between a sharp and a blurred one lies neither)
vec3 ok(vec3 c) { return dot(c, vec3(1.)) < 1e4 ? clamp(c, 0., 24.) : vec3(0.); }
`;
  const FS = {
    // half size: colour, and how far out of focus: the nearest of four, so that a near thing's edge keeps its blur
    half: HEAD + `void main() { vec2 o = uPx.zw * (.5 + .6 * uSoft); vec3 c = vec3(0.); float w = 0.; vec4 z; for (int i = 0; i < 4; i++) z[i] = coc(dist(vUv + o * vec2(i < 2 ? -1. : 1., i == 0 || i == 2 ? -1. : 1.))); float k = min(min(z.x, z.y), min(z.z, z.w));
  // (its colour is that thing's alone: a grain passing before a bright seed spread the seed's light as if that were near)
  for (int i = 0; i < 4; i++) { vec3 q = ok(texture2D(uPic, vUv + o * vec2(i < 2 ? -1. : 1., i == 0 || i == 2 ? -1. : 1.)).rgb); float a = (1. - .98 * smoothstep(.3, 1.5, z[i] - k)) / (1. + max(q.r, max(q.g, q.b))); c += q * a; w += a; } gl_FragColor = vec4(c / w, k); }`,
    // the blur: places on a spiral, turned differently at each point (the last pass smooths that over its neighbours: thin lines had a ragged rim); a place counts where its own blur reaches this pixel (what is behind never spreads over what is sharp)
    blur: HEAD + `uniform float uN; void main() { vec4 m = at(uPic, vUv); float own = abs(m.a), W = 1. / (1. + max(m.r, max(m.g, m.b))), an = fract(52.98 * fract(dot(gl_FragCoord.xy, vec2(.0671, .00584)))) * 6.283; vec3 c = m.rgb * W; float near = 0.;
  for (int i = 1; i < 44; i++) { if (float(i) >= uN) break; float r = sqrt(float(i) / uN), t = float(i) * 2.39996 + an; vec4 q = at(uPic, vUv + vec2(cos(t), sin(t)) * r * uLens.z * uPx.zw); float R = r * uLens.z, reach = q.a > m.a ? min(abs(q.a), max(own, .5)) : abs(q.a), w = smoothstep(R - 1., R + 1., reach); if (q.a < m.a - 1.) w *= smoothstep(.2, 1.2, abs(q.a)); float t2 = w / (1. + max(q.r, max(q.g, q.b))); c += q.rgb * t2; W += t2; if (q.a < 0.) near = max(near, w * min(-q.a / 3., 1.)); }
  gl_FragColor = vec4(c / W, near); }`,
    down: HEAD + `uniform float uFirst; void main() { vec2 o = uPx.zw; vec3 c = vec3(0.); float w = 0.; for (int i = 0; i < 13; i++) { vec2 d = i < 9 ? vec2(float(i % 3) - 1., float(i / 3) - 1.) * 2. : vec2(i % 2 == 0 ? -1. : 1., i < 11 ? -1. : 1.); float k = i < 9 ? (i == 4 ? .125 : (i % 2 == 0 ? .03125 : .0625)) : .125; vec3 q = ok(texture2D(uPic, vUv + d * o).rgb); if (uFirst > .5) { float l = max(q.r, max(q.g, q.b)); q *= smoothstep(.55, 1.8, l) / (1. + .25 * l); } c += q * k; w += k; } gl_FragColor = vec4(c / w, 1.); }`,
    up: HEAD + `void main() { vec2 o = uPx.zw; vec3 c = texture2D(uPic, vUv).rgb * 4.; for (int i = 0; i < 4; i++) { vec2 s = vec2(i % 2 == 0 ? -1. : 1., i < 2 ? -1. : 1.); c += texture2D(uPic, vUv + s * o).rgb + texture2D(uPic, vUv + vec2(s.x * (i < 2 ? 1. : 0.), s.y * (i < 2 ? 0. : 1.)) * o * 1.).rgb * 2.; } gl_FragColor = vec4(c / 16. + texture2D(uB, vUv).rgb, 1.); }`,
    end: HEAD + `void main() { vec4 s = texture2D(uPic, vUv); vec3 c = ok(s.rgb); float a = s.a; if (uSoft > .01) { vec2 o = uPx.zw * .75; c = mix(c, (ok(texture2D(uPic, vUv + o).rgb) + ok(texture2D(uPic, vUv - o).rgb) + ok(texture2D(uPic, vUv + vec2(o.x, -o.y)).rgb) + ok(texture2D(uPic, vUv + vec2(-o.x, o.y)).rgb)) * .25, uSoft); } if (uOn > .5) {
    // (how far this very point is out of focus, and its neighbours: beside a sharp edge before it the sharp picture stays, with its smooth rim; and the blur is taken from what is blurred, never from the sharp thing beside it, which left a halo round every leaf)
    vec2 o = 1. / vec2(textureSize(uB, 0)), e = 1. / vec2(textureSize(uPic, 0)); float me = coc(dist(vUv)), own = smoothstep(.35, 1.4, abs(me)); for (int i = 1; i < 5; i++) { vec2 d = i < 3 ? vec2(float(i) * 2. - 3., 0.) : vec2(0., float(i) * 2. - 7.); float z = coc(dist(vUv + d * e)); if (z < me) own = min(own, smoothstep(.35, 1.4, abs(z))); }
    vec4 b = vec4(0.); float W = 0.; for (int i = 0; i < 9; i++) { float q = float(i) * .7854 + .39; vec2 u = vUv + (i == 8 ? vec2(0.) : vec2(cos(q), sin(q)) * o * 1.45); vec4 t = texture2D(uB, u); float k = (i == 8 ? .16 : .105) * (.015 + max(smoothstep(.2, 1.2, abs(at(uH, u).a)), t.a)); b.rgb += t.rgb * k; W += k; b.a += t.a * (i == 8 ? .16 : .105); }
    c = mix(c, b.rgb / W, max(own, b.a)); }
  c += texture2D(uG, vUv).rgb * uGlow; vec2 q = vUv - .5; c *= 1. - .42 * smoothstep(.12, .62, dot(q, q) * 1.35);
  c = mix(c, vec3(dot(c, vec3(.27, .60, .13))), .06); c = max(c - .0015, 0.); c = c * (6.2 * c + .5) / (c * (6.2 * c + 1.7) + .06);
  float l = dot(c, vec3(.3, .5, .2)); c = mix(c, c * vec3(.985, 1., 1.03), (1. - l) * .8);
  float n = fract(sin(dot(floor(gl_FragCoord.xy) + mod(floor(uT * 24.), 97.) * vec2(3.7, 9.1), vec2(12.9898, 78.233))) * 43758.5453); gl_FragColor = vec4(c + (n - .5) * .018 * (.4 + .6 * (1. - l)) , 1.); }`,
  };
  const V4 = () => ({ value: new THREE.Vector4() });
  function programs() {
    if (T.ps) return; T.ps = {}; T.U = { uPic: { value: null }, uDep: { value: null }, uB: { value: null }, uG: { value: null }, uH: { value: null }, uPx: V4(), uLens: V4(), uNF: { value: new THREE.Vector2() }, uT: { value: 0 }, uGlow: { value: 0 }, uOn: { value: 0 }, uSoft: { value: 0 }, uNear: { value: 1 }, uN: { value: 32 }, uFirst: { value: 0 } };
    for (const k in FS) T.ps[k] = new THREE.ShaderMaterial({ uniforms: T.U, vertexShader: VS, fragmentShader: FS[k], depthTest: false, depthWrite: false });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3)); T.tri = new THREE.Mesh(g, T.ps.end); T.tri.frustumCulled = false; T.sc = new THREE.Scene(); T.sc.add(T.tri); T.cam = new THREE.Camera();
  }
  const target = (w, h, o = {}) => { const t = new THREE.WebGLRenderTarget(Math.max(1, w), Math.max(1, h), Object.assign({ type: THREE.HalfFloatType, format: THREE.RGBAFormat, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false, stencilBuffer: false, generateMipmaps: false }, o)); return t; };
  function sizes(r) {
    r.getDrawingBufferSize(SZ); let w = SZ.x, h = SZ.y; const k = L.scale(SZ); w = Math.max(2, Math.round(w * k)); h = Math.max(2, Math.round(h * k)); if (T.rt && T.w === w && T.h === h) return; drop(); T.w = w; T.h = h;
    T.rt = target(w, h, { depthBuffer: true, samples: 4 }); T.rt.depthTexture = new THREE.DepthTexture(w, h, THREE.UnsignedIntType); T.half = target(w >> 1, h >> 1); T.blur = target(w >> 1, h >> 1); T.glow = []; for (let i = 0; i < 5; i++) T.glow.push([target(w >> (i + 1), h >> (i + 1)), target(w >> (i + 1), h >> (i + 1))]);
  }
  // the picture the scene is drawn into is at most L.cap pixels: its share of the screen's height (the balls' size in points)
  L.near = 1;   // (how much of the blur what stands before the focus gets)
  L.scale = s => Math.min(1, Math.sqrt(L.cap / Math.max(1, s.x * s.y)));
  function drop() { for (const t of [T.rt, T.half, T.blur, ...T.glow.flat()]) if (t) { if (t.depthTexture) t.depthTexture.dispose(); t.dispose(); } T.rt = T.half = T.blur = null; T.glow = []; T.w = 0; }
  function pass(r, k, to, pic, b) { const U = T.U, i = pic.image || {}; U.uPic.value = pic; U.uB.value = b || null; const w = i.width || T.w, h = i.height || T.h; U.uPx.value.set(w, h, 1 / w, 1 / h); T.tri.material = T.ps[k]; r.setRenderTarget(to); r.render(T.sc, T.cam); }
  // frames slower than 24 ms for a second and a half: a step lower; never up again by itself
  function pace(now) { const d = now - L.last; L.last = now; if (!L.auto || d <= 0 || d > 400) return; L.n++; if (L.n < 90) return; L.slow = L.slow * .96 + (d > 24 ? 1 : 0) * .04; if (L.slow > .8 && L.step > 1) { L.step--; L.slow = 0; L.n = 0; } }
  L.draw = (r, scene, cam, focus, t) => {
    if (!T.ok || !L.step) return false;
    try {
      pace(performance.now()); programs(); sizes(r); const U = T.U, was = r.getRenderTarget(), H = T.h >> 1, blur = L.step > 1 && L.aperture > .01;
      r.setRenderTarget(T.rt); r.render(scene, cam);
      U.uNear.value = L.near; U.uDep.value = T.rt.depthTexture; U.uNF.value.set(cam.near, cam.far); U.uT.value = t % 1000; U.uLens.value.set(H * .030 * L.aperture, focus, Math.min(15, H * .030), .35);
      if (blur) { pass(r, 'half', T.half, T.rt.texture); U.uN.value = L.step > 2 ? 44 : 22; pass(r, 'blur', T.blur, T.half.texture); }
      U.uFirst.value = 1; T.glow.forEach((g, i) => { pass(r, 'down', g[0], i ? T.glow[i - 1][0].texture : T.rt.texture); U.uFirst.value = 0; });
      for (let i = T.glow.length - 2; i >= 0; i--) pass(r, 'up', T.glow[i][1], i === T.glow.length - 2 ? T.glow[i + 1][0].texture : T.glow[i + 1][1].texture, T.glow[i][0].texture);
      U.uG.value = T.glow[0][1].texture; U.uGlow.value = .085 * L.glow; U.uOn.value = blur ? 1 : 0; U.uH.value = blur ? T.half.texture : null; U.uSoft.value = L.soft; pass(r, 'end', was, T.rt.texture, blur ? T.blur.texture : null); r.setRenderTarget(was); return true;
    } catch (e) { T.ok = false; L.why = String(e && e.message || e); console.error(e); r.setRenderTarget(null); return false; }
  };
  L.warm = r => { programs(); const ks = Object.keys(T.ps); if (T.i >= ks.length) return false; T.tri.material = T.ps[ks[T.i++]]; try { r.compile(T.sc, T.cam); } catch (e) { return false; } return true; };
  L.dispose = () => { drop(); if (T.ps) for (const k in T.ps) T.ps[k].dispose(); if (T.tri) T.tri.geometry.dispose(); T.ps = null; T.i = 0; };
  return L;
})();
