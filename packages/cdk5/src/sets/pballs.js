// PBALLS: the proteins' balls drawn (the core's; manifest core.md, "The proteins as balls"). Every ball of every protein
// is one point in one buffer, drawn as a lit sphere with its true depth (a sphere impostor, after the ppicell story's
// BALLS.mat: packages/ppicell/src/sets/balls.js), so all the proteins of a scene are one draw. A ball keeps its own
// offset from its protein's middle (angstroms) and its protein's number (a slot); where each slot is, how big (scene units
// an angstrom, 0 hides it), its colour and how far it is in are one small float texture (two rows of RGBA, a column a
// slot) that the core refills once a frame: nothing walks the balls on the CPU after the build.
// Its points' scale is the ppicell story's (BALLS.half, pasted by path at build time: build.mjs); its shader is a fork of
// BALLS.mat on purpose, with the same lighting and depth: BALLS.mat takes each ball's place and colour from the ball,
// this one each protein's place, scale, colour and fade from the texture (one draw for every protein of every scene),
// and fades by dithering instead of see-through. A change to BALLS.mat's look belongs here too.
// Fades are dithered (screen-door): a ball's pixels drop out by a fixed pattern as its slot fades, so every ball stays
// opaque and writes its depth (no sorting). A point is never bigger than the card allows (ALIASED_POINT_SIZE_RANGE,
// read once): past that the ball is drawn at the limit, smaller than it should be (only with the eye a few millimetres
// from a ball at the story's scale). Nothing fades near a head; a point is clipped by its middle, so a ball whose middle
// passes behind the eye is gone whole (core.md, "The proteins as balls").
// PBALLS.ok(): whether this card can draw them (WebGL 2, or WebGL 1 with float textures read in the vertex shader and
// EXT_frag_depth); PBALLS.make(set, slots): slots [{ off: Float32Array (x, y, z, r per ball, angstroms), tone: null or a
// Float32Array (a brightness a ball) }] -> { points, put(k, x, y, z, s, r, g, b, a), end(), n, balls }
const PBALLS = (() => {
  const half = () => BALLS.half();   // (the ppicell story's: a headset's eye or the page's, half the drawn height in pixels)
  let caps = null;
  function ok() {
    if (caps) return caps.ok;
    caps = { ok: false, pt: 64 };
    const r = typeof GL !== 'undefined' && GL.renderer;
    if (!r) { caps = null; return false; }
    const gl = r.getContext(), c = r.capabilities;
    let range = null;
    try { range = gl.getParameter(gl.ALIASED_POINT_SIZE_RANGE); } catch (e) { /* none */ }
    caps.pt = range && range[1] > 0 ? range[1] : 64;
    caps.ok = c.isWebGL2 || (r.extensions.has('OES_texture_float') && r.extensions.has('EXT_frag_depth') && c.maxVertexTextures > 0);
    return caps.ok;
  }
  const VERT = `
uniform sampler2D uData; uniform float uW, uHalf, uPtMax;
attribute float aR, aId, aTone;
varying vec3 vC, vP; varying float vR, vA;
void main() {
  float u = (aId + 0.5) / uW;
  vec4 P = texture2D(uData, vec2(u, 0.25)), C = texture2D(uData, vec2(u, 0.75));
  if (P.w <= 0.0 || C.a < 0.004) { gl_Position = vec4(0.0, 0.0, 2.0, 1.0); gl_PointSize = 0.0; vC = vec3(0.0); vP = vec3(0.0); vR = 0.0; vA = 0.0; return; }
  vec4 mv = modelViewMatrix * vec4(P.xyz + position * P.w, 1.0);
  float r = aR * P.w * length(modelViewMatrix[0].xyz);
  gl_Position = projectionMatrix * mv;
  float px = 2.0 * r * projectionMatrix[1][1] * uHalf / max(-mv.z, 0.001);
  gl_PointSize = clamp(px, 1.0, uPtMax);
  vC = C.rgb * aTone; vA = C.a; vP = mv.xyz; vR = r * min(1.0, uPtMax / max(px, 1.0));
}`;
  const FRAG = `
uniform float uA; uniform mat4 projectionMatrix;   // (three.js declares it only in the vertex shader)
varying vec3 vC, vP; varying float vR, vA;
void main() {
  vec2 c = gl_PointCoord * 2.0 - 1.0; c.y = -c.y;
  float d2 = dot(c, c);
  if (d2 > 1.0) discard;
  float a = vA * uA;
  if (a < 0.999 && fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) >= a) discard;
  vec3 n = vec3(c, sqrt(1.0 - d2));
  vec3 L = normalize(vec3(-0.45, 0.6, 0.66));
  float diff = max(dot(n, L), 0.0), spec = pow(max(dot(reflect(-L, n), vec3(0.0, 0.0, 1.0)), 0.0), 28.0), rim = pow(1.0 - n.z, 2.0);
  vec3 col = vC * (0.42 + 0.62 * diff) * (0.78 + 0.22 * n.z) + 0.22 * spec + 0.18 * rim * vC;
  vec4 clip = projectionMatrix * vec4(vP + n * vR, 1.0);
  gl_FragDepthEXT = clamp(clip.z / clip.w * 0.5 + 0.5, 0.0, 1.0);
  gl_FragColor = vec4(col, 1.0);
}`;
  function make(set, slots) {
    ok();
    const NS = slots.length, W = Math.max(1, NS), NB = slots.reduce((s, x) => s + x.off.length / 4, 0);
    const pos = new Float32Array(3 * NB), rad = new Float32Array(NB), id = new Float32Array(NB), tone = new Float32Array(NB);
    let n = 0;
    slots.forEach((s, k) => {
      for (let j = 0; j < s.off.length / 4; j++, n++) {
        pos[3 * n] = s.off[4 * j]; pos[3 * n + 1] = s.off[4 * j + 1]; pos[3 * n + 2] = s.off[4 * j + 2];
        rad[n] = s.off[4 * j + 3]; id[n] = k; tone[n] = s.tone ? s.tone[j] : 1;
      }
    });
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('aR', new THREE.BufferAttribute(rad, 1));
    g.setAttribute('aId', new THREE.BufferAttribute(id, 1)); g.setAttribute('aTone', new THREE.BufferAttribute(tone, 1));
    // (two rows: x, y, z and the scale; r, g, b and how far in. D is filled each frame, the texture holds the last D sent)
    const D = new Float32Array(W * 2 * 4), last = new Float32Array(W * 2 * 4);
    const tex = new THREE.DataTexture(last, W, 2, THREE.RGBAFormat, THREE.FloatType);
    tex.minFilter = tex.magFilter = THREE.NearestFilter; tex.generateMipmaps = false; tex.needsUpdate = true;
    const U = { uA: set.uA, uData: { value: tex }, uW: { value: W }, uHalf: { value: 400 }, uPtMax: { value: caps ? caps.pt : 64 } };
    const m = new THREE.ShaderMaterial({ uniforms: U, vertexShader: VERT, fragmentShader: FRAG, transparent: false, depthWrite: true, extensions: { fragDepth: true } });
    set.mats.push(m);
    const points = new THREE.Points(g, m);
    points.frustumCulled = false;
    // (the texture is freed with the geometry: the story's dispose frees every geometry it finds)
    const gd = g.dispose.bind(g);
    g.dispose = () => { tex.dispose(); gd(); };
    let any = false;
    return { points, n: NS, balls: NB,
      // slot k at (x, y, z), s scene units an angstrom (0 hides it), colour r, g, b, a how far in (dithered below 1)
      put(k, x, y, z, s, r, gg, b, a) {
        const o = 4 * k, o2 = 4 * (W + k);
        D[o] = x; D[o + 1] = y; D[o + 2] = z; D[o + 3] = a > 0.004 ? s : 0;
        D[o2] = r; D[o2 + 1] = gg; D[o2 + 2] = b; D[o2 + 3] = a;
        if (a > 0.004) any = true;
      },
      // once a frame, after the puts: the texture goes up only when something changed
      end() {
        U.uHalf.value = half();
        if (caps) U.uPtMax.value = caps.pt;
        points.visible = any;
        any = false;
        let same = true;
        for (let i = 0; i < D.length; i++) if (D[i] !== last[i]) { same = false; break; }
        if (!same) { last.set(D); tex.needsUpdate = true; }
        D.fill(0);
      } };
  }
  return { ok, make, half };
})();
