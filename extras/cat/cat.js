// The cat (extras/cat/, its README.md): a pet that walks the floor of your room, over every story. The owner, 24 December
// 2026: "design a cat pet that can be controlled with the stick, a is jump, b is meow", "make sure that the animations are
// really high level impressive", and "if the cat is not operated for some time it should start doing its own thing and
// chill and play around the player who spawned it". The right stick's double click opens the shell's chooser (spaceship
// or cat); while the cat is out the right stick walks it (the way you push, seen from where you stand; further is faster:
// walk, trot, run), A jumps, B meows. Nothing it does is a recording: every step, landing and look is worked out as it
// goes. In four parts: LOOK (the mesh, the fur, the eyes, the shadow), RIG (bones from a pose: feet put where they stand,
// the legs solved to them), BODY (walking, jumping, sitting: where the feet go and how the back moves), MIND (what it does
// left alone), and at the end the shell's side (HOST.extras: controls, rooms, the menu).
// Its files: cat.bin, coat.webp, fur.webp (made by src/, from the sculpture in src/body.py), sounds.js.
HOST.extras.register('cat', function (X) {
  'use strict';
  const PI = Math.PI, TAU = 2 * PI, DEG = PI / 180;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), mix = (a, b, t) => a + (b - a) * t;
  const sm = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
  const wrap = a => { a %= TAU; return a > PI ? a - TAU : a < -PI ? a + TAU : a; };
  const frac = x => x - Math.floor(x);
  // towards a value: k the share left after a second's tau (ease(x, to, tau, dt)); a spring without overshoot keeps its own speed
  const ease = (x, to, tau, dt) => to + (x - to) * Math.exp(-dt / tau);
  // a small repeatable noise and random numbers of the cat's own (its habits): never Math.random where a room should agree
  const rnd = (a, b) => a + Math.random() * (b - a);
  const nz = x => { const i = Math.floor(x), f = x - i, h = n => { n = Math.sin(n * 127.1) * 43758.5453; return n - Math.floor(n); }; return mix(h(i), h(i + 1), f * f * (3 - 2 * f)) * 2 - 1; };

  // ------------------------------------------------------------------------------------------------------- LOOK
  // One mesh (6,400 triangles) drawn once as skin and again as a few layers of fur outside it: each layer keeps only the
  // spots where a hair reaches that far, and lies a little further along the coat, so the hairs lean as a coat's do. The
  // skin is bent by the bones here (three rows a bone), not by three.js's own skinning, so both copies of three.js draw it.
  const NAMES = [], IX = {}, PAR = [], REST = [];   // the bones, from cat.bin
  const D = { ok: false, asked: false, geo: null, coat: null, fur: null, head: null, fail: '' };
  const FUR_MAX = 12;
  const SKIN = `
uniform vec4 uB[NB3];
attribute vec4 comb; attribute vec4 bi; attribute vec4 bw;
void bend(in vec3 p, in vec3 n, in vec3 c, out vec3 P, out vec3 N, out vec3 C) {
  vec4 r0 = vec4(0.0), r1 = vec4(0.0), r2 = vec4(0.0);
  for (int i = 0; i < 4; i++) { int b = int(bi[i] + 0.5) * 3; float w = bw[i]; r0 += uB[b] * w; r1 += uB[b + 1] * w; r2 += uB[b + 2] * w; }
  vec4 q = vec4(p, 1.0);
  P = vec3(dot(r0, q), dot(r1, q), dot(r2, q));
  N = vec3(dot(r0.xyz, n), dot(r1.xyz, n), dot(r2.xyz, n)); C = vec3(dot(r0.xyz, c), dot(r1.xyz, c), dot(r2.xyz, c));
}`;
  const FUR_V = `
attribute float aShell;
uniform vec3 uLo, uHi, uEyeC, uEyeP[2]; uniform float uReach, uBreath, uFlr, uER; uniform vec2 uLid;
varying vec2 vUv; varying float vH, vLen, vE;
#ifdef LAYER
uniform vec3 uKey, uKeyC, uSky, uGround, uEye; varying vec3 vA, vK, vS;
#else
varying vec3 vN, vC, vW;
#endif
` + SKIN + `
void main() {
  vec3 p = mix(uLo, uHi, position.xyz), P, N, C;
  // (breathing: the flanks swell a little)
  float flank = smoothstep(-0.12, -0.02, p.z) * smoothstep(0.12, 0.03, p.z) * smoothstep(0.10, 0.17, p.y);
  p += normal * uBreath * flank;
  bend(p, normalize(normal), comb.xyz, P, N, C);
  N = normalize(N); C = normalize(C + vec3(0.0, -0.12, 0.0));
  float h = aShell, l = comb.w;
  P += (N * (0.62 * h - 0.10 * h * h) + C * 0.95 * h * h) * (uReach * l);
  // (what lies on the floor is pressed flat by it: nothing goes through)
  { float y = P.y - uFlr; if (y < 0.006) P.y = uFlr + 0.006 * exp((y - 0.006) / 0.006); }
  // (a shut eye: the rim round it, dark while it is open, goes over into the lid, lit as the lid on the ball is)
  vE = 0.0; if (uLid.x > 0.02 && p.z > uEyeC.z) {
    vec3 q = vec3(abs(p.x), p.yz) - uEyeC; if (dot(q, q) < uER * uER * 4.0) {
      vec2 e = vec2(q.x - 0.16 * q.z, q.y) / uER * 1.2; e = vec2(0.9428 * e.x + 0.3335 * e.y, -0.3335 * e.x + 0.9428 * e.y);
      float bow = 1.0 - e.x * e.x / 0.94, over = max(e.y - 0.71 * bow, -0.65 * bow - e.y);
      vE = smoothstep(0.75, 0.20, over) * smoothstep(0.02, 0.7, uLid.x); N = normalize(mix(N, normalize(P - (p.x > 0.0 ? uEyeP[0] : uEyeP[1])), vE));
    }
  }
  vH = h; vLen = l; vUv = uv;
  vec4 w = modelMatrix * vec4(P, 1.0);
#ifdef LAYER
  // (the layers over the skin are lit here, at the corners, not at every dot: there are a dozen of them)
  vec3 V = normalize(uEye - w.xyz), Hh = normalize(uKey + V); float nl = dot(N, uKey), th = dot(C, Hh);
  vA = mix(uGround, uSky, 0.5 + 0.5 * N.y); vK = uKeyC * clamp((nl + 0.45) / 1.45, 0.0, 1.0);
  vS = uSky * (1.1 * pow(1.0 - clamp(dot(N, V), 0.0, 1.0), 3.0) * (0.10 + 0.35 * h) * clamp(l * 1.5, 0.0, 1.0)) + uKeyC * (pow(max(0.0, 1.0 - th * th), 24.0) * clamp(nl + 0.3, 0.0, 1.0) * 0.10 * clamp(l * 2.0, 0.0, 1.0));
#else
  vN = N; vC = C; vW = w.xyz;
#endif
  gl_Position = projectionMatrix * viewMatrix * w;
}`;
  const FUR_F = `
uniform sampler2D tCoat, tFur; uniform vec3 uKey, uKeyC, uSky, uGround, uEye; uniform float uFade;
varying vec2 vUv; varying float vH, vLen, vE;
#ifdef LAYER
varying vec3 vA, vK, vS;
#else
varying vec3 vN, vC, vW;
#endif
uniform vec3 uDark, uPale; uniform float uDye;
void main() {
  vec3 f = texture2D(tFur, vUv).rgb;
  // (far off, a dot of the picture holds many hairs: then a layer covers the share of them that reach it)
  vec2 dx = dFdx(vUv) * TEXN, dy = dFdy(vUv) * TEXN; float far = clamp(0.5 * log2(max(dot(dx, dx), dot(dy, dy)) + 1e-6) * 0.55 + 0.1, 0.0, 1.0);
  float cut = 1.0;
  if (vH > 0.0) {
    float t = vH * 0.94 + 0.03, d = f.r - t;
    cut = mix(clamp(d / max(fwidth(f.r) * 0.9, 0.05) + 0.5, 0.0, 1.0), clamp(1.04 - t, 0.0, 1.0), far);
    if (cut < 0.03) discard;
  }
  vec3 c = texture2D(tCoat, vUv).rgb; c *= c;
  if (uDye > 0.0) { float sat = (c.g - c.b) / max(c.r, 0.01), k = smoothstep(0.10, 0.20, sat); c = mix(c, vec3(dot(c, vec3(0.35, 0.45, 0.20))), 0.85 * smoothstep(0.065, 0.12, sat)); c = mix(c, mix(uDark, uPale, smoothstep(0.30, 0.80, c.r)), k); }   // (another cat: its ginger dyed)
  float occ = f.g * f.g;
  // (the roots lie in the shade of the hairs over them)
  float deep = mix(1.0, mix(0.60, 1.10, clamp(vH * 0.85 + 0.08 + 0.42 * f.r, 0.0, 1.0)), clamp(vLen * 1.6, 0.0, 1.0));
#ifdef LAYER
  vec3 o = c * (vA * mix(0.35, 1.0, occ) + vK * mix(0.55, 1.0, occ)) * deep + (c * 0.6 + 0.12) * vS;
  o = mix(o, mix(vec3(0.86, 0.55, 0.30), uPale * 1.25, uDye) * (vK + vA) * 0.75, vE);
#else
  vec3 N = normalize(vN), V = normalize(uEye - vW), T = normalize(vC);
  if (!gl_FrontFacing && vH == 0.0) N = -N;
  float nl = dot(N, uKey), wrapd = clamp((nl + 0.45) / 1.45, 0.0, 1.0);
  vec3 amb = mix(uGround, uSky, 0.5 + 0.5 * N.y) * mix(0.35, 1.0, occ);
  vec3 L = amb + uKeyC * wrapd * mix(0.55, 1.0, occ);
  // (hair's own shine runs across it; its edge glows against the light)
  vec3 Hh = normalize(uKey + V); float th = dot(T, Hh), sp = pow(max(0.0, 1.0 - th * th), 24.0) * clamp(nl + 0.3, 0.0, 1.0) * 0.10 * clamp(vLen * 2.0, 0.0, 1.0);
  float rim = pow(1.0 - clamp(dot(N, V), 0.0, 1.0), 3.0) * (0.10 + 0.35 * vH) * clamp(vLen * 1.5, 0.0, 1.0);
  float wet = vLen < 0.02 ? pow(max(dot(N, Hh), 0.0), 40.0) * 0.18 : 0.0;
  vec3 o = c * L * deep + (c * 0.6 + 0.12) * (rim * uSky * 1.1 + sp * uKeyC) + wet * uKeyC;
  if (vE > 0.0) o = mix(o, mix(vec3(0.86, 0.55, 0.30), uPale * 1.25, uDye) * (uKeyC * 0.75 * max(nl * 0.75 + 0.25, 0.0) + mix(uGround, uSky, N.y * 0.5 + 0.5) * 0.75), vE);
#endif
  o = o / (1.0 + max(max(o.r, max(o.g, o.b)) - 0.8, 0.0) * 0.6);
  gl_FragColor = vec4(sqrt(max(o, 0.0)) * cut * uFade, cut * uFade);
}`;
  // the eyes: a wet ball; the iris lies behind the cornea (seen through it, bent), the slit opens and closes
  const EYE_V = `
attribute float side; attribute vec3 nrm; uniform mat3 uEyeR[2], uHeadR, uJawR; uniform vec3 uEyeP[2], uHeadP, uJawP; uniform float uTong, uOpen; uniform vec2 uLid;
varying vec3 vL, vV, vW, vN, vH; varying float vS;
void main() {
  vec3 q, n; vS = side; vH = position; vL = position; vV = vec3(0.0);
  if (side < 1.5) {   // an eyeball: it sits in the head, its iris turns in it
    int s = int(side + 0.5); mat3 R = s == 0 ? uEyeR[0] : uEyeR[1]; vec3 P = s == 0 ? uEyeP[0] : uEyeP[1], d = uHeadR * position;
    q = P + d * (1.0 + 0.03 * max(uLid.x, 0.0)); vL = d * R; n = normalize(d);
    vec4 w0 = modelMatrix * vec4(q, 1.0); vV = ((cameraPosition - w0.xyz) * mat3(modelMatrix)) * R;
  } else if (side < 2.5) { q = uHeadP + uHeadR * position; n = uHeadR * nrm; }
  else {   // the lower teeth, and the tongue, which comes out to lick
    // (the skin of the lip follows the jaw a little less than the bone does: teeth and tongue rise with it. In a wide yawn
    // the tongue arches and its tip curls up)
    vec3 p = position; p.y += uOpen * 0.0076 * clamp(p.z / 0.044, 0.0, 1.0); if (side > 3.5) { float o = max(uOpen - 0.45, 0.0), g = clamp((p.z - 0.014) / 0.030, 0.0, 1.0); p.y += o * (0.0060 * sin(g * 2.6) + 0.0065 * g * g * g * g); p.z -= o * 0.006 * g * g; float f = clamp((p.z - 0.012) / 0.034, 0.0, 1.0); p.z += uTong * 0.017 * f; p.y += uTong * (0.004 * f - 0.010 * f * f * f); }
    q = uJawP + uJawR * p; n = uJawR * nrm;
  }
  vec4 w = modelMatrix * vec4(q, 1.0); vW = w.xyz; vN = normalize(mat3(modelMatrix) * n);
  gl_Position = projectionMatrix * viewMatrix * w;
}`;
  const EYE_F = `
uniform float uPupil, uFade, uER; uniform vec3 uKey, uKeyC, uSky, uGround, uEye, uIris, uIris2; uniform vec2 uLid;
varying vec3 vL, vV, vW, vN, vH; varying float vS;
uniform vec3 uPale; uniform float uDye;
float h1(float n) { return fract(sin(n * 91.7) * 4371.3); }
void main() {
  vec3 N0 = normalize(vN), lit0 = uKeyC * 0.75 * max(dot(N0, uKey) * 0.75 + 0.25, 0.0) + mix(uGround, uSky, N0.y * 0.5 + 0.5) * 0.75;
  if (vS > 1.5) {
    vec3 V = normalize(uEye - vW); float sp = pow(max(dot(N0, normalize(uKey + V)), 0.0), 40.0);
    vec3 c; if (vS < 3.5) c = vec3(0.80, 0.74, 0.62) * lit0 + sp * 0.25;
    else { float deep = smoothstep(0.010, 0.040, vH.z), g = smoothstep(0.0009, 0.0, abs(vH.x)); c = vec3(0.60, 0.20, 0.20) * lit0 * mix(0.25, 1.0, deep) * (1.0 - 0.35 * g) + sp * 0.12 * deep; }
    gl_FragColor = vec4(sqrt(max(c, 0.0)) * uFade, uFade); return;
  }
  vec3 v = normalize(vV), n = normalize(vL);
  // the lids, drawn on the ball: almond when open, meeting low in a soft bow
  float m = vS < 0.5 ? 1.0 : -1.0; vec2 e = vec2(vH.x * m - 0.16 * vH.z, vH.y) / uER * 1.2; e = vec2(0.9428 * e.x + 0.3335 * e.y, -0.3335 * e.x + 0.9428 * e.y);
  float bow = 1.0 - e.x * e.x / 0.94, shut = -0.19 * bow, lx = clamp(uLid.x, 0.0, 1.0), hi = mix(0.71 * bow + 0.06, shut, uLid.x * mix(0.72, 1.0, lx)) - 0.20 * e.x * lx * (1.0 - lx * lx) * 2.6, lo = mix(-0.65 * bow - 0.06, shut, uLid.y), over = max(e.y - hi, lo - e.y);
  // into the eye: bent at the cornea, then on to the iris's plane
  vec3 r = refract(-v, n, 0.75); vec3 p = vL / uER; float zi = 0.52, t = (zi - p.z) / min(r.z, -0.15); vec2 q = (p + r * t).xy;
  float d = length(q), a = atan(q.y, q.x), R = 0.80;
  // the slit: a lens as tall as the iris nearly, opening to a round
  float w = mix(0.05, 0.60, uPupil), hh = mix(0.60, 0.64, uPupil), k = (w * w + hh * hh) / (2.0 * w);
  float slit = length(vec2(abs(q.x) + k - w, q.y)) - k;
  float fib = 0.5 + 0.5 * sin(a * 37.0 + 3.0 * sin(a * 7.0) + 2.2 * sin(d * 15.0 + a * 5.0)), fi2 = 0.5 + 0.5 * sin(a * 83.0 + d * 9.0);
  vec3 c = mix(uIris2, uIris, smoothstep(0.02, 0.42, slit)); c *= 0.78 + 0.24 * fib * smoothstep(0.0, 0.2, slit) + 0.12 * fi2;
  c *= 1.0 - 0.75 * smoothstep(R - 0.16, R, d);                      // the dark ring at its edge
  c = mix(c, vec3(0.004, 0.004, 0.006), 1.0 - smoothstep(-0.012, 0.018, slit));
  vec3 white = vec3(0.34, 0.24, 0.19); c = mix(c, white * 0.55, smoothstep(R, R + 0.05, d));
  // the upper lid's shade falls on the ball
  float shade = mix(0.42, 1.0, smoothstep(0.02, 0.42, hi - e.y)); shade *= mix(0.75, 1.0, smoothstep(0.95, 0.6, length(p.xy)));
  vec3 N = normalize(vN), V = normalize(uEye - vW), H = normalize(uKey + V);
  vec3 o = c * (uSky * 0.75 + uKeyC * 0.75) * shade;
  float fr = 0.03 + 0.55 * pow(1.0 - clamp(dot(N, V), 0.0, 1.0), 4.0); vec3 Rf = reflect(-V, N);
  // (what a wet eye shows: a window's light, the room above, the darker floor)
  float px = fwidth(e.y) + 0.004;
  float win = smoothstep(0.940, 0.962, dot(Rf, uKey)); float win2 = smoothstep(0.975, 0.985, dot(Rf, normalize(uKey * vec3(-1.0, 0.7, 1.0))));
  o += fr * mix(uGround * 0.4, uSky, smoothstep(-0.2, 0.6, Rf.y)) * shade + (win * 0.85 + win2 * 0.12) * uKeyC * mix(0.4, 1.0, shade);
  float hair = 0.94 + 0.06 * sin(e.x * 47.0 + 5.0 * sin(e.x * 11.0)) ; vec3 lid = mix(vec3(0.10, 0.032, 0.020), mix(vec3(0.86, 0.55, 0.30), uPale * 1.25, uDye) * hair, smoothstep(mix(0.10, 0.03, lx), mix(0.24, 0.10, lx), over)) * lit0;
  o = mix(o, lid, smoothstep(-px, px, over));
  gl_FragColor = vec4(sqrt(max(o, 0.0)) * uFade, uFade);
}`;
  // the whiskers: ribbons turned to you, never thinner than most of a pixel (thinner is paler)
  const WHI_V = `
attribute vec3 next; attribute vec4 whi; uniform mat3 uHeadR; uniform vec3 uHeadP; uniform float uPix, uWhisk;
varying float vA;
void main() {
  vec3 a = position, b = next; float s = whi.z;   // (whi: side of the ribbon, thickness, how far along, up or down row)
  vec3 sweep = vec3(0.0, 0.0, uWhisk * s * s * 0.018);
  vec4 A = projectionMatrix * viewMatrix * modelMatrix * vec4(uHeadP + uHeadR * (a + sweep), 1.0), B = projectionMatrix * viewMatrix * modelMatrix * vec4(uHeadP + uHeadR * (b + sweep), 1.0);
  vec2 d = normalize((B.xy / B.w - A.xy / A.w) + vec2(1e-6, 0.0)); vec2 nn = vec2(-d.y, d.x);
  float wpx = whi.y * length(modelMatrix[0].xyz) / max(A.w, 0.05) * uPix, w = max(wpx, 0.8); vA = clamp(wpx / w, 0.0, 1.0) * smoothstep(1.02, 0.7, s);
  gl_Position = A + vec4(nn * whi.x * w / uPix * A.w, 0.0, 0.0);
}`;
  const WHI_F = 'uniform vec3 uKeyC, uSky; uniform float uFade; varying float vA; void main() { float a = vA * 0.85 * uFade; vec3 c = sqrt(uSky * 0.55 + uKeyC * 0.5); gl_FragColor = vec4(min(c, 1.0) * a, a); }';
  // the shadow: what the body, seen as a few balls, keeps from the floor under a wide soft light (each ball's share worked
  // out, no picture), black laid over the floor; it is the feet's contact with the room
  const SHB = 14;
  const SH_V = 'varying vec3 vP; void main() { vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }';
  const SH_F = `
uniform vec4 uBall[SHB]; uniform float uFade, uFloorY; varying vec3 vP;
void main() {
  float o = 1.0;
  for (int i = 0; i < SHB; i++) {
    vec3 d = uBall[i].xyz - vec3(vP.x, uFloorY, vP.z); float r = uBall[i].w, l2 = dot(d, d) + 1e-6, l = sqrt(l2);
    o *= 1.0 - clamp(d.y / l, 0.0, 1.0) * r * r / max(l2, r * r) * 0.92;
  }
  float a = (1.0 - o); a = a * a * (1.6 - 0.6 * a) * 0.80; float e = max(abs(vP.x), abs(vP.z)); a *= smoothstep(0.55, 0.36, e);
  gl_FragColor = vec4(0.0, 0.0, 0.0, clamp(a, 0.0, 0.85) * uFade);
}`;
  const LIGHT = { key: new THREE.Vector3(0.38, 0.84, 0.40).normalize(), keyC: [1.02, 0.96, 0.88], sky: [0.56, 0.58, 0.62], ground: [0.30, 0.25, 0.22] };
  // the coats: the ginger is the picture as it is; the others turn its colours (a member's own in a shared room)
  const quiet = fn => (X.quietly ? X.quietly(fn) : fn());
  async function load() {
    if (D.asked) return D.asked;
    return (D.asked = (async () => {
      try {
        const get = async f => { const r = await fetch(X.url(f)); if (!r.ok) throw new Error(f + ' ' + r.status); return r; };
        const pic = async f => { const b = await (await get(f)).blob(); return createImageBitmap(b, { imageOrientation: 'none', premultiplyAlpha: 'none', colorSpaceConversion: 'none' }); };
        const [bin, coat, fur] = await Promise.all([get('cat.bin').then(r => r.arrayBuffer()), pic('coat.webp'), pic('fur.webp')]);
        const u8 = new Uint8Array(bin); let e = 0; while (u8[e] !== 10) e++;
        const h = JSON.parse(new TextDecoder().decode(u8.subarray(0, e))), at = e + 1;
        h.bones.forEach((b, i) => { NAMES.push(b[0]); IX[b[0]] = i; PAR.push(b[1]); REST.push([b[2], b[3], b[4]]); });
        const cut = (k, T, n, norm) => { const [o, l] = h.parts[k]; return new THREE.BufferAttribute(new T(bin, at + o, l / T.BYTES_PER_ELEMENT), n, norm); };
        quiet(() => {
          const g = D.geo = {}, A = { position: cut('pos', Uint16Array, 4, true), normal: cut('nor', Int8Array, 4, true), comb: cut('comb', Int8Array, 4, true), uv: cut('uv', Uint16Array, 2, true), bi: cut('bi', Uint8Array, 4, false), bw: cut('bw', Uint8Array, 4, true) };
          const idx = cut('idx', Uint16Array, 1, false), sph = new THREE.Sphere(new THREE.Vector3(0, 0.18, 0), 1);
          g.skin = new THREE.BufferGeometry();
          g.fur = new THREE.InstancedBufferGeometry();
          for (const q of [g.skin, g.fur]) { for (const k in A) q.setAttribute(k, A[k]); q.setIndex(idx); q.boundingSphere = sph; }
          g.skin.setAttribute('aShell', new THREE.BufferAttribute(new Float32Array(h.n), 1));
          const tex = im => { const t = new THREE.Texture(im); t.flipY = false; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.anisotropy = 4; t.needsUpdate = true; return t; };
          D.coat = tex(coat); D.fur = tex(fur);
          g.eyes = eyesGeo(h.eye); g.whisk = whiskGeo(h.eye / 0.012); g.shade = new THREE.PlaneGeometry(1.1, 1.1).rotateX(-PI / 2);
        });
        D.head = h; D.ok = true; rigSetup();
      } catch (e) { D.fail = String((e && e.message) || e); D.asked = null; console.warn('The cat did not load:', D.fail); }
      return D.ok;
    })());
  }
  // both eyes, the four long teeth, the small ones between them and the tongue in one piece (side: 0 and 1 the eyes, 2 the
  // head's teeth, 3 the jaw's, 4 the tongue), each in its own bone's frame (m)
  function eyesGeo(r) {
    const p = [], nr = [], s = [], ix = [];
    const sheet = (n, m, side, fn) => {
      const o = p.length / 3;
      for (let j = 0; j <= m; j++) for (let i = 0; i <= n; i++) { const q = fn(i / n, j / m); p.push(q[0], q[1], q[2]); nr.push(q[3], q[4], q[5]); s.push(side); }
      for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const a = o + j * (n + 1) + i, b = a + n + 1; ix.push(a, b, a + 1, b, b + 1, a + 1); }
    };
    for (let e = 0; e < 2; e++) sheet(18, 9, e, (u, v) => { const a = u * TAU, b = v * 1.62, x = Math.sin(b) * Math.cos(a), y = Math.sin(b) * Math.sin(a), z = Math.cos(b); return [r * x, r * y, r * z, x, y, z]; });
    // (cm from the jaw's joint: x, an angle down from level, how far out)
    const hj = [REST[IX.jaw][1] - REST[IX.head][1], REST[IX.jaw][2] - REST[IX.head][2]], at = (x, a, d, up) => { const c = r / 1.2; return up ? [x * c, hj[0] - Math.sin(a) * d * c, hj[1] + Math.cos(a) * d * c] : [x * c, -Math.sin(a) * d * c, Math.cos(a) * d * c]; };   /* (r / 1.2: the head's own centimetre) */
    const cone = (side, a, len, rad, lean) => { const up = side === 3 ? 1 : -1; sheet(6, 3, side, (u, v) => { const t = u * -TAU * up, w = rad * (1 - v * v * 0.94), c = Math.cos(t), q = Math.sin(t); return [a[0] + w * c, a[1] + up * len * v, a[2] + w * q + lean * v * v, c, 0.15 * up, q]; }); };
    for (const x of [1, -1]) { cone(2, at(x * 0.58, 0.28, 4.80, true), 0.0074, 0.00118, -0.0018); cone(3, at(x * 0.50, 0.60, 4.62), 0.0066, 0.00105, -0.0014); }
    for (let i = 0; i < 5; i++) { const x = (i - 2) * 0.15; cone(2, at(x * 0.9, 0.285, 5.02 - 0.5 * x * x, true), 0.0013, 0.00058, 0); cone(3, at(x * 0.8, 0.575, 4.80 - 0.5 * x * x), 0.0011, 0.00055, 0); }
    sheet(8, 9, 4, (u, v) => { const x = (u - 0.5) * 2, d = 1.7 + 2.85 * v, w = 0.66 * Math.sqrt(Math.max(0.0, 1 - Math.pow(Math.max(0, v - 0.55) / 0.45, 2.4))) * mix(0.8, 1, sm(0, 0.4, v)), a = 0.545, h = 0.20 + 0.10 * Math.sin(PI * v) - 0.13 * x * x - 0.06 * Math.exp(-x * x * 30); const q = at(x * w, a, d); return [q[0], q[1] + Math.cos(a) * h / 100, q[2] + Math.sin(a) * h / 100, x * 0.6, 0.8, 0.3 + 0.5 * sm(0.75, 1, v)]; });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(p), 3)); g.setAttribute('nrm', new THREE.BufferAttribute(new Float32Array(nr), 3)); g.setAttribute('side', new THREE.BufferAttribute(new Float32Array(s), 1)); g.setIndex(ix);
    return g;
  }
  // the whiskers (from the pads), the brows' and the cheeks' long hairs: curves in the head's own frame (m from its joint)
  function whiskGeo(k) {
    const p = [], nx = [], w = [], ix = [], SEG = 9, HD = [0, 0.0065 / k, 0.025 / k];   // (the middle of the skull from the head's joint)
    let sd = 7; const r = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; };
    const hair = (a, d, len, bend, th) => {
      const o = p.length / 3, pt = f => [a[0] + d[0] * len * f, a[1] + d[1] * len * f - bend * len * f * f, a[2] + d[2] * len * f - 0.25 * len * f * f];
      for (let i = 0; i <= SEG; i++) {
        const f = i / SEG, q = pt(f), q1 = i < SEG ? pt((i + 1) / SEG) : (b => { const c = pt((SEG - 1) / SEG); return [2 * b[0] - c[0], 2 * b[1] - c[1], 2 * b[2] - c[2]]; })(q);
        for (const s of [-1, 1]) { p.push(...q); nx.push(...q1); w.push(s, th * (1 - 0.75 * f), f, 0); }
        if (i < SEG) { const k = o + i * 2; ix.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); }
      }
    };
    for (const s of [1, -1]) {
      for (let row = 0; row < 4; row++) for (let c = 0; c < (row === 0 || row === 3 ? 2 : 4); c++) {
        const a = [s * (0.0115 + c * 0.0021), HD[1] - 0.0225 - row * 0.0032 + r() * 0.0006, HD[2] + 0.0492 - c * 0.0036 - row * 0.0008];
        const up = 0.30 - row * 0.24 + r() * 0.10, back = -0.10 - c * 0.16 - r() * 0.12, l = Math.hypot(1, up, back);
        hair(a, [s / l, up / l, back / l], 0.047 + c * 0.0075 + r() * 0.010 - (row === 0 ? 0.012 : 0), 0.16 + r() * 0.12, 0.00042);
      }
      for (let c = 0; c < 3; c++) { const l = Math.hypot(0.5, 1, 0.35); hair([s * (0.0155 + c * 0.0035), HD[1] + 0.0185 + r() * 0.001, HD[2] + 0.030 - c * 0.002], [s * (0.35 + c * 0.2) / l, 1 / l, (0.45 - c * 0.2) / l], 0.030 + r() * 0.008, 0.30, 0.0003); }
    }
    for (const a of [p, nx]) for (let i = 0; i < a.length; i++) a[i] *= k;
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(p), 3)); g.setAttribute('next', new THREE.BufferAttribute(new Float32Array(nx), 3)); g.setAttribute('whi', new THREE.BufferAttribute(new Float32Array(w), 4)); g.setIndex(ix);
    return g;
  }
  // the coats: the picture's own (ginger and white), or its ginger dyed: the tabby's dark and pale colours, the eyes'
  const COATS = [[0, 0, 0, 0, 0, 0, 0.42, 0.40, 0.07, 0.40, 0.24, 0.035], [0.035, 0.036, 0.040, 0.30, 0.29, 0.28, 0.22, 0.42, 0.12, 0.35, 0.33, 0.05], [0.008, 0.008, 0.010, 0.030, 0.028, 0.030, 0.55, 0.42, 0.03, 0.50, 0.25, 0.02],
    [0.045, 0.022, 0.012, 0.36, 0.23, 0.12, 0.30, 0.42, 0.09, 0.40, 0.28, 0.04], [0.42, 0.24, 0.12, 0.78, 0.60, 0.42, 0.10, 0.30, 0.45, 0.20, 0.38, 0.42], [0.142, 0.150, 0.166, 0.335, 0.348, 0.372, 0.55, 0.36, 0.03, 0.50, 0.22, 0.02]];
  // a cat to look at: its meshes under one group, its uniforms fed from a rig (put below)
  function makeLook(shells) {
    return quiet(() => {
      const V3 = THREE.Vector3, NB = NAMES.length, h = D.head, rgb = a => new V3(a[0], a[1], a[2]);
      const U = { uB: { value: new Float32Array(NB * 12) }, uLo: { value: new V3(...h.lo) }, uHi: { value: new V3(...h.hi) }, uReach: { value: 0.0125 }, uBreath: { value: 0 }, uFlr: { value: 0 }, tCoat: { value: D.coat }, tFur: { value: D.fur },
        uKey: { value: LIGHT.key.clone() }, uKeyC: { value: rgb(LIGHT.keyC) }, uSky: { value: rgb(LIGHT.sky) }, uGround: { value: rgb(LIGHT.ground) }, uEye: { value: new V3() }, uFade: { value: 1 }, uDark: { value: new V3() }, uPale: { value: new V3() }, uDye: { value: 0 },
        uEyeR: { value: new Float32Array(18) }, uEyeP: { value: new Float32Array(6) }, uPupil: { value: 0.3 }, uER: { value: h.eye }, uEyeC: { value: new V3(...REST[IX.eyeL]) }, uIris: { value: rgb([0.42, 0.40, 0.07]) }, uIris2: { value: rgb([0.40, 0.24, 0.035]) }, uLid: { value: new THREE.Vector2(0.8, 0.7) },
        uHeadR: { value: new THREE.Matrix3() }, uHeadP: { value: new V3() }, uJawR: { value: new THREE.Matrix3() }, uJawP: { value: new V3() }, uOpen: { value: 0 }, uTong: { value: 0 }, uPix: { value: 900 }, uWhisk: { value: 0 }, uBall: { value: new Float32Array(SHB * 4) }, uFloorY: { value: 0 } };
      const mk = (v, f, o) => new THREE.ShaderMaterial(Object.assign({ uniforms: U, vertexShader: v.replace('NB3', NB * 3), fragmentShader: f.replace(/SHB/g, SHB).replace(/TEXN/g, D.fur.image.width.toFixed(1)), defines: {} }, o || {}));
      const g = new THREE.Group(); g.name = 'cat'; g.matrixAutoUpdate = false;
      const geo = D.geo.fur.clone === undefined ? D.geo.fur : new THREE.InstancedBufferGeometry();
      for (const k in D.geo.skin.attributes) if (k !== 'aShell') geo.setAttribute(k, D.geo.skin.attributes[k]);
      geo.setIndex(D.geo.skin.index); geo.boundingSphere = D.geo.skin.boundingSphere;
      const sh = new THREE.InstancedBufferAttribute(new Float32Array(FUR_MAX), 1); geo.setAttribute('aShell', sh);
      // (one program each: the skin's layer number is 0, the fur's from an attribute an instance)
      const OVER = { transparent: true, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor };
      const mf = mk(FUR_V, FUR_F, Object.assign({ side: THREE.FrontSide }, OVER, { defines: { LAYER: 1 } })), ms = mk(FUR_V, FUR_F, Object.assign({ side: THREE.FrontSide }, OVER, { transparent: false }));
      const skin = new THREE.Mesh(D.geo.skin, ms), fur = new THREE.Mesh(geo, mf), eyes = new THREE.Mesh(D.geo.eyes, mk(EYE_V, EYE_F, Object.assign({ side: THREE.DoubleSide }, OVER, { transparent: false }))), wh = new THREE.Mesh(D.geo.whisk, mk(WHI_V, WHI_F, Object.assign({ depthWrite: false, side: THREE.DoubleSide }, OVER))),
        shade = new THREE.Mesh(D.geo.shade, mk(SH_V, SH_F, { transparent: true, depthWrite: false }));
      for (const m of [skin, fur, eyes, wh, shade]) { m.frustumCulled = false; m.matrixAutoUpdate = false; g.add(m); }
      shade.renderOrder = 1; fur.renderOrder = 2; wh.renderOrder = 4;
      const K = { g, U, skin, fur, eyes, wh, shade, mf, shells: 0,
        // how many layers of fur (0: skin alone), drawn from the skin outwards, each laid over the last
        layers(n) {
          n = clamp(Math.round(n), 0, FUR_MAX); if (n === K.shells) return;
          K.shells = n; for (let i = 0; i < n; i++) sh.array[i] = (i + 1) / n; sh.needsUpdate = true; geo.instanceCount = n; fur.visible = n > 0;
        },
        // comes and goes: see-through as a whole for a moment (its own blending, so no program is made anew)
        fade(v) { if (v === K.fv) return; K.fv = v; U.uFade.value = v; const tr = v < 1; if (ms.transparent !== tr) { ms.transparent = eyes.material.transparent = tr; } },
        coat(i) { if (i === K.ci) return; K.ci = i; const c = COATS[i] || COATS[0]; U.uDark.value.set(c[0], c[1], c[2]); U.uPale.value.set(c[3], c[4], c[5]); U.uDye.value = i ? 1 : 0; U.uIris.value.set(c[6], c[7], c[8]); U.uIris2.value.set(c[9], c[10], c[11]); } };
      K.layers(shells === undefined ? 8 : shells);
      return K;
    });
  }
  // the eye (each pass its own: in a headset the eye camera's place lives only in its matrix) for the light's angles
  function eyeOf(look) { const f = (r, s, cam) => { look.U.uEye.value.setFromMatrixPosition(cam.matrixWorld); }; look.skin.onBeforeRender = look.fur.onBeforeRender = look.eyes.onBeforeRender = f; }

  // ------------------------------------------------------------------------------------------------------- RIG
  // A pose is a few numbers (where the hips are and how they lean, how the back bends, where each foot stands and how
  // steep it is, where the head looks, the tail's curl); the rig makes every bone of it. Forward is +z, up +y, the cat's
  // left +x; yaw turns left. The legs are solved to their feet: the shoulder blade swings with the leg first (a cat's
  // blades ride free on the chest: it is what you see moving over its back), then elbow or knee find their place.
  const LEGS = ['L', 'R', 'L', 'R'], SIDE = [1, -1, 1, -1];
  const Z = {};   // the rest pose's lengths and frames, once
  const sub3 = (o, a, b) => { o[0] = a[0] - b[0]; o[1] = a[1] - b[1]; o[2] = a[2] - b[2]; return o; };
  const len3 = a => Math.hypot(a[0], a[1], a[2]);
  const nrm3 = a => { const l = len3(a) || 1; a[0] /= l; a[1] /= l; a[2] /= l; return a; };
  const cross3 = (o, a, b) => { const x = a[1] * b[2] - a[2] * b[1], y = a[2] * b[0] - a[0] * b[2], z = a[0] * b[1] - a[1] * b[0]; o[0] = x; o[1] = y; o[2] = z; return o; };
  const dot3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  // rows of three by three: o = a b; the turns about x, y, z; a times a vector
  function mul(o, a, b) { for (let i = 0; i < 9; i += 3) { const x = a[i], y = a[i + 1], z = a[i + 2]; for (let j = 0; j < 3; j++) TM[i + j] = x * b[j] + y * b[3 + j] + z * b[6 + j]; } for (let i = 0; i < 9; i++) o[i] = TM[i]; return o; }
  const TM = new Float64Array(9), E1 = new Float64Array(9), E2 = new Float64Array(9), E3 = new Float64Array(9);
  const rx = (o, a) => { const c = Math.cos(a), s = Math.sin(a); o[0] = 1; o[1] = o[2] = o[3] = o[6] = 0; o[4] = c; o[5] = -s; o[7] = s; o[8] = c; return o; };
  const ry = (o, a) => { const c = Math.cos(a), s = Math.sin(a); o[4] = 1; o[1] = o[3] = o[5] = o[7] = 0; o[0] = c; o[2] = s; o[6] = -s; o[8] = c; return o; };
  const rz = (o, a) => { const c = Math.cos(a), s = Math.sin(a); o[8] = 1; o[2] = o[5] = o[6] = o[7] = 0; o[0] = c; o[1] = -s; o[3] = s; o[4] = c; return o; };
  // yaw, then the nose up by `up`, then the left side up by `roll`
  const turn = (o, yaw, up, roll) => { ry(o, yaw); if (up) mul(o, o, rx(E1, -up)); if (roll) mul(o, o, rz(E1, roll)); return o; };
  const app = (o, m, v) => { const x = v[0], y = v[1], z = v[2]; o[0] = m[0] * x + m[1] * y + m[2] * z; o[1] = m[3] * x + m[4] * y + m[5] * z; o[2] = m[6] * x + m[7] * y + m[8] * z; return o; };
  const appT = (o, m, v) => { const x = v[0], y = v[1], z = v[2]; o[0] = m[0] * x + m[3] * y + m[6] * z; o[1] = m[1] * x + m[4] * y + m[7] * z; o[2] = m[2] * x + m[5] * y + m[8] * z; return o; };
  // the turn that takes a rest direction d0 and side n0 to d and n (both made square first)
  function aim(o, F0, d, n) {
    nrm3(d); const k = dot3(n, d); QA[0] = n[0] - d[0] * k; QA[1] = n[1] - d[1] * k; QA[2] = n[2] - d[2] * k; nrm3(QA); cross3(QB, d, QA);
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) o[i * 3 + j] = d[i] * F0[0][j] + QA[i] * F0[1][j] + QB[i] * F0[2][j];
    return o;
  }
  const QA = [0, 0, 0], QB = [0, 0, 0];
  const frame0 = (d, n) => { d = nrm3(d.slice()); const k = dot3(n, d); n = nrm3([n[0] - d[0] * k, n[1] - d[1] * k, n[2] - d[2] * k]); return [d, n, cross3([0, 0, 0], d, n)]; };
  function rigSetup() {
    const J = n => REST[IX[n]], d = (a, b) => [J(b)[0] - J(a)[0], J(b)[1] - J(a)[1], J(b)[2] - J(a)[2]];
    Z.off = REST.map((p, i) => (PAR[i] < 0 ? [0, 0, 0] : [p[0] - REST[PAR[i]][0], p[1] - REST[PAR[i]][1], p[2] - REST[PAR[i]][2]]));
    Z.legs = LEGS.map((S, i) => {
      const f = i < 2, up = (f ? 'arm' : 'thigh') + S, lo = (f ? 'fore' : 'shin') + S, ft = (f ? 'hand' : 'foot') + S, to = (f ? 'toesF' : 'toesH') + S;
      const a = d(up, lo), b = d(lo, ft), c = d(ft, to), n = nrm3(cross3([0, 0, 0], a, b)), alpha = Math.atan2(-c[1], c[2]);
      return { f, up: IX[up], lo: IX[lo], ft: IX[ft], to: IX[to], bl: f ? IX['blade' + S] : -1, l1: len3(a), l2: len3(b), l3: len3(c), F1: frame0(a, n), F2: frame0(b, n), F3: frame0(c, [1, 0, 0]), n0: n, alpha,
        rest: J(to).slice(), sh: J(up).slice(), s: SIDE[i], far: (len3(a) + len3(b) + len3(c) * (f ? 0.95 : 0.62)) * 0.985 };
    });
    for (let i = 0; i < 2; i++) SHO[i] = [Z.legs[i].sh[0] - J('chest')[0], Z.legs[i].sh[1] - J('chest')[1], Z.legs[i].sh[2] - J('chest')[2]];
    Z.dir = {}; for (const l of Z.legs) { Z.dir[l.up] = l.F1[0]; Z.dir[l.lo] = l.F2[0]; }
    Z.tail = []; for (let i = 0; i < 9; i++) Z.tail.push(IX['tail' + i]);
    Z.tl = 0.0305; Z.hipsY = J('hips')[1]; Z.midZ = J('back')[2];
  }
  function makePose() {
    return { hx: 0, hy: Z.hipsY, hz: Z.midZ, floor: 0, yaw: 0, up: 0, roll: 0, sway: 0, bend: 0, turn: 0, twist: 0,
      legs: Z.legs.map(l => ({ x: l.rest[0], y: l.rest[1], z: l.rest[2], a: l.alpha, yw: 0, toe: 0, out: 0, rel: false, rx: 0, ry: 0, rz: 0 })), slide: [0, 0],
      neck: 0, look: { yaw: 0, up: 0, roll: 0 }, ear: [0, 0], flat: [0, 0], lid: 0, low: 0, jaw: 0, eye: [0, 0], pupil: 0.3, breath: 0, whisk: 0,
      tail: { up: 0.1, curl: 0, side: 0, tip: 0, wrap: 0, hook: 0.33, ring: 0.33, lie: 0 } };
  }
  function makeRig() {
    const n = NAMES.length, r = { R: [], P: [], fat: new Float64Array(n), tp: null, tq: null, leg: [0, 1, 2, 3].map(() => ({ rel: false, pole: [0, 0, 1, 0], tj: [0, 0, 0], e: 0, up: 0, ft: turnOf(), to: turnOf() })) };
    for (let i = 0; i < n; i++) { r.R.push(new Float64Array(9)); r.P.push([0, 0, 0]); }
    return r;
  }
  const TJ = [0, 0, 0], TP = [0, 0, 0], FM = new Float64Array(9), QF = new Float64Array(9), QT = new Float64Array(9), QD = new Float64Array(9), SHO = [];
  // a turn that takes over from another without a jump: what is between the two at that moment is kept and dies away (tau s)
  const turnOf = () => ({ v: [0, 0, 0], last: new Float64Array(9), any: false });
  function follow(K, M, cut, dt, tau) {
    const v = K.v, l = K.last; if (!dt) { v[0] = v[1] = v[2] = 0; }
    if (cut && K.any) {   // (last times the new one's inverse, as an axis and an angle)
      for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) QD[i * 3 + j] = l[i * 3] * M[j * 3] + l[i * 3 + 1] * M[j * 3 + 1] + l[i * 3 + 2] * M[j * 3 + 2];
      const m = QD, t = m[0] + m[4] + m[8]; let x, y, z, w;   // (by way of a quaternion: sound for half a turn too)
      if (t > 0) { w = 1 + t; x = m[7] - m[5]; y = m[2] - m[6]; z = m[3] - m[1]; } else if (m[0] > m[4] && m[0] > m[8]) { w = m[7] - m[5]; x = 1 + m[0] - m[4] - m[8]; y = m[1] + m[3]; z = m[2] + m[6]; } else if (m[4] > m[8]) { w = m[2] - m[6]; x = m[1] + m[3]; y = 1 + m[4] - m[0] - m[8]; z = m[5] + m[7]; } else { w = m[3] - m[1]; x = m[2] + m[6]; y = m[5] + m[7]; z = 1 + m[8] - m[0] - m[4]; }
      const q = Math.sqrt(x * x + y * y + z * z), a = 2 * Math.atan2(q, Math.abs(w)), k = q < 1e-7 ? 0 : (w < 0 ? -a : a) / q; v[0] = x * k; v[1] = y * k; v[2] = z * k;
    } else { const k = Math.exp(-dt / tau); v[0] *= k; v[1] *= k; v[2] *= k; }
    const a = Math.sqrt(v[0] * v[0] + v[1] * v[1] + v[2] * v[2]);
    if (a > 1e-4) { const x = v[0] / a, y = v[1] / a, z = v[2] / a, c = Math.cos(a), s = Math.sin(a), t = 1 - c; QD[0] = t * x * x + c; QD[1] = t * x * y - s * z; QD[2] = t * x * z + s * y; QD[3] = t * x * y + s * z; QD[4] = t * y * y + c; QD[5] = t * y * z - s * x; QD[6] = t * x * z - s * y; QD[7] = t * y * z + s * x; QD[8] = t * z * z + c; mul(M, QD, M); }
    l.set(M); K.any = true;
  }
  const T0 = [0, 0, 0], T1 = [0, 0, 0], T2 = [0, 0, 0], T3 = [0, 0, 0], T4 = [0, 0, 0], NN = [0, 0, 0], RH = new Float64Array(9), YB = new Float64Array(9);
  const child = (G, b) => { const p = PAR[b]; app(T0, G.R[p], Z.off[b]); const q = G.P[p], o = G.P[b]; o[0] = q[0] + T0[0]; o[1] = q[1] + T0[1]; o[2] = q[2] + T0[2]; };
  // it lies on its breastbone and its elbows: whatever the pose, the points of the shoulders stay a leg's thickness off the
  // floor, the whole back tilted up about the hips by as much as that takes (else its forelegs would have nowhere to go)
  const SPINE = ['hips', 'loin', 'back', 'chest'], MR = new Float64Array(9), MT = new Float64Array(9);
  function rest(R, P, S) {
    const c = P[IX.chest], h = P[IX.hips], m = R[IX.chest], fl = S.floor || 0; if (c[1] - fl > 0.15) return;
    const y = c[1] - fl - 0.036 * m[4] + 0.085 * m[5] - 0.045 * Math.abs(m[3]), k = 0.012, x = 0.012 + 0.024 * clamp(m[4], 0, 1) - y; if (x < -k) return;
    const up = x > k ? x : (x + k) * (x + k) / (4 * k); let dx = c[0] - h[0] + 0.085 * m[2], dz = c[2] - h[2] + 0.085 * m[8]; const n = hyp(dx, dz) || 1, w = sm(0.10, 0.20, n) * clamp(1.4 * m[4] - 0.3, 0, 1), a = Math.min(0.55, w * up / Math.max(0.10, n)), li = Math.min(0.035, up * (1 - w)); dx /= n; dz /= n;   // (straight, it tilts; bent round, it is all lifted)
    // (a turn by a about the level axis across the way from the hips to the chest: Rodrigues)
    const ax = -dz, az = dx, cs = Math.cos(a), sn = Math.sin(a), t = 1 - cs; MR[0] = cs + ax * ax * t; MR[1] = -az * sn; MR[2] = ax * az * t; MR[3] = az * sn; MR[4] = cs; MR[5] = -ax * sn; MR[6] = ax * az * t; MR[7] = ax * sn; MR[8] = cs + az * az * t;
    for (const s of SPINE) P[IX[s]][1] += li;
    for (const s of SPINE) { const b = IX[s], q = P[b]; MT.set(R[b]); mul(R[b], MR, MT); if (s !== 'hips') { T0[0] = q[0] - h[0]; T0[1] = q[1] - h[1]; T0[2] = q[2] - h[2]; app(T1, MR, T0); q[0] = h[0] + T1[0]; q[1] = h[1] + T1[1]; q[2] = h[2] + T1[2]; } }
  }
  // and so does the head of one that lies: the skull, the nose and the ears stay above the floor, the neck gives way
  const LOWS = [[0, 0.007, 0.022, 0.034], [0, -0.014, 0.080, 0.006], [0, 0.046, -0.010, 0.010], [0.034, 0.050, 0, 0.006], [-0.034, 0.050, 0, 0.006]];
  function chin(R, P, S) {
    const c = P[IX.chest], hd = P[IX.head], n0 = P[IX.neck], fl = S.floor || 0, w = 1 - sm(0.10, 0.16, c[1] - fl); if (w <= 0) return;
    let low = 9; for (const q of LOWS) low = Math.min(low, hd[1] + RH[1] * q[0] + RH[4] * q[1] + RH[7] * q[2] - q[3] - fl);
    const k = 0.012, x = 0.004 - low; if (x < -k) return; const up = (x > k ? x : (x + k) * (x + k) / (4 * k)) * w; let dx = hd[0] - n0[0], dz = hd[2] - n0[2]; const n = hyp(dx, dz), len = Math.max(0.03, Math.hypot(n, hd[1] - n0[1])); if (n < 0.004) { hd[1] += up; return; } dx /= n; dz /= n;
    const a = Math.min(0.9, up / Math.max(0.045, len)) * sm(0.004, 0.04, n), ax = -dz, az = dx, cs = Math.cos(a), sn = Math.sin(a), t = 1 - cs, y0 = hd[1]; MR[0] = cs + ax * ax * t; MR[1] = -az * sn; MR[2] = ax * az * t; MR[3] = az * sn; MR[4] = cs; MR[5] = -ax * sn; MR[6] = ax * az * t; MR[7] = ax * sn; MR[8] = cs + az * az * t;
    for (const s of ['neck', 'neck2']) { MT.set(R[IX[s]]); mul(R[IX[s]], MR, MT); }
    for (const s of ['neck2', 'head']) { const q = P[IX[s]]; T0[0] = q[0] - n0[0]; T0[1] = q[1] - n0[1]; T0[2] = q[2] - n0[2]; app(T1, MR, T0); q[0] = n0[0] + T1[0]; q[1] = n0[1] + T1[1]; q[2] = n0[2] + T1[2]; }
    hd[1] += Math.max(0, up - (hd[1] - y0)) * 0.7;
  }
  function solve(G, S, dt) {
    const R = G.R, P = G.P, I = IX;
    // the hips and the back: the bend shared out over loin, back and chest
    let b = I.hips; P[b][0] = S.hx; P[b][1] = S.hy; P[b][2] = S.hz; turn(R[b], S.yaw + S.sway, S.up, S.roll);
    b = I.loin; child(G, b); mul(R[b], R[I.hips], turn(E2, S.turn * 0.40, S.bend * 0.40, S.twist * 0.40));
    b = I.back; child(G, b); mul(R[b], R[I.loin], turn(E2, S.turn * 0.34, S.bend * 0.34, S.twist * 0.34));
    // (hx and hz say where the middle of the back is, hy how high the hips are: the back bends about its own middle)
    { const m = P[b], ox = S.hx - m[0], oz = S.hz - m[2]; for (const q of [I.hips, I.loin, I.back]) { P[q][0] += ox; P[q][2] += oz; } }
    b = I.chest; child(G, b); mul(R[b], R[I.back], turn(E2, S.turn * 0.26, S.bend * 0.26, S.twist * 0.26));
    rest(R, P, S);
    // the head: looks where it looks; the neck shares the way there and carries it high or low
    turn(RH, S.yaw + S.look.yaw, S.look.up, S.look.roll);
    app(T1, RH, [0, 0, 1]); appT(T2, R[I.chest], T1);
    const hy = Math.atan2(T2[0], T2[2]), hu = Math.asin(clamp(T2[1], -1, 1));
    b = I.neck; child(G, b); mul(R[b], R[I.chest], turn(E2, hy * 0.28, hu * 0.22 + S.neck, 0));
    b = I.neck2; child(G, b); mul(R[b], R[I.neck], turn(E2, hy * 0.34, hu * 0.30 - S.neck * 0.35, 0));
    b = I.head; child(G, b); R[b].set(RH); chin(R, P, S);
    b = I.jaw; child(G, b); mul(R[b], RH, rx(E2, S.jaw * 0.62 - (D.head.open * 1.09 + 7) * DEG));
    for (let s = 0; s < 2; s++) {
      const C = s ? 'R' : 'L', q = s ? -1 : 1;
      b = I['ear' + C]; child(G, b); mul(R[b], RH, turn(E2, q * (S.ear[s] + 0.40), -S.flat[s] * 0.35, -q * S.flat[s] * 0.95));
      b = I['eye' + C]; child(G, b); mul(R[b], RH, turn(E2, S.eye[0] + q * 0.10, S.eye[1], 0));
      const up = clamp(S.lid, -0.25, 1), dn = clamp(S.lid * 0.45 + S.low, 0, 1);
      b = I['lidU' + C]; child(G, b); mul(R[b], RH, rx(E2, up * 0.24));
      b = I['lidD' + C]; child(G, b); mul(R[b], RH, rx(E2, -dn * 0.12));
    }
    // the legs
    for (let i = 0; i < 4; i++) {
      const l = Z.legs[i], L = S.legs[i], base = l.f ? R[I.chest] : R[I.hips], K = G.leg[i];
      // the frame its foot is held in: the floor's (planted, or on its way there) or the body's (tucked, licked, lying).
      // Where one takes over from the other, the foot turns out of its last way into the new one (it never snaps)
      if (!L.rel) ry(FM, L.yw); else if (L.tw) mul(FM, base, ry(E3, L.tw)); else FM.set(base);   // (tw: the forearm turned about itself, the palm inwards)
      const cut = K.rel !== L.rel && dt > 0; K.rel = L.rel; if (!dt) K.pole[3] = 0;
      mul(QF, FM, rx(E2, L.a)); follow(K.ft, QF, cut, dt, 0.09); mul(QT, FM, rx(E2, L.toe)); follow(K.to, QT, cut, dt, 0.09);
      let A = l.up;
      if (l.f) { app(T2, base, SHO[i]); for (let j = 0; j < 3; j++) TJ[j] = P[I.chest][j] + T2[j]; } else { child(G, A); for (let j = 0; j < 3; j++) TJ[j] = P[A][j]; }
      K.tj[0] = TJ[0]; K.tj[1] = TJ[1]; K.tj[2] = TJ[2];
      if (L.rel) { T0[0] = l.s * L.rx; T0[1] = L.ry; T0[2] = L.rz; app(TP, base, T0); for (let j = 0; j < 3; j++) TP[j] += TJ[j]; const fl = (S.floor || 0) + l.rest[1]; if (TP[1] < fl) TP[1] = fl; L.x = TP[0]; L.y = TP[1]; L.z = TP[2]; } else { TP[0] = L.x; TP[1] = L.y; TP[2] = L.z; }
      const foot = e => { const c = Math.cos(e) * l.l3, d = -Math.sin(e) * l.l3; for (let j = 0; j < 3; j++) T1[j] = TP[j] - QF[j * 3 + 1] * d - QF[j * 3 + 2] * c; return T1; };
      let e = 0; foot(e);
      if (l.f) {
        // the blade: swings with the leg's reach, sinks or rises with the load
        b = l.bl; child(G, b); T0[0] = 0; T0[1] = 1; T0[2] = 0; app(T2, base, T0); P[b][0] += T2[0] * S.slide[i]; P[b][1] += T2[1] * S.slide[i]; P[b][2] += T2[2] * S.slide[i];
        sub3(T3, T1, TJ); appT(T4, base, T3);
        // (how far it swings fades as the paw comes up level with the shoulder, where 'ahead' loses its meaning)
        const dn = -T4[1], q = clamp(Math.atan2(T4[2], Math.max(0.03, dn)) + 0.27, -1.2, 1.3), th = 0.50 * q - 0.10 * (Math.sqrt(q * q + 0.04) - 0.2), sd = clamp(Math.atan2(T4[0], Math.max(0.05, dn)), -0.7, 0.7) * 0.35;
        turn(E2, 0, th, sd); mul(R[b], base, E2);
        // (as it swings it slides over the ribs, so the shoulder goes forward and back more than up and down)
        app(T3, E2, Z.off[A]); { const u = (Z.off[A][1] - T3[1]) * 0.75; for (let j = 0; j < 3; j++) P[b][j] += T2[j] * u; }
        child(G, A);
      }
      const pa = P[A], mx = (l.l1 + l.l2) * 0.992, mn = Math.abs(l.l1 - l.l2) + 0.012, off = () => Math.hypot(T1[0] - pa[0], T1[1] - pa[1], T1[2] - pa[2]);
      // near the end of its reach a leg gives way softly (a knee that snaps straight would jump): the heel comes up first
      // where that helps (a foot that trails), then the foot leaves the floor
      const d0 = off(), da = mx * 0.94, tgt = d0 <= da ? d0 : mx - (mx - da) * Math.exp(-(d0 - da) / (mx - da));
      if (!L.rel && d0 > da) {
        foot(0.05); const gain = sm(0.10, 0.45, (d0 - off()) / 0.05 / l.l3); let k = 0; e = 0;
        if (gain > 0) { for (; k < 12 && off() > tgt && L.a + e < 2.3; k++) { e += 0.07; foot(e); } if (off() <= tgt) { let lo = e - 0.07, hi = e; for (k = 0; k < 9; k++) { e = (lo + hi) / 2; foot(e); if (off() > tgt) lo = e; else hi = e; } e = hi; } e *= gain; }
        foot(e);
      }
      if (dt && !L.rel) { const k = K.e || 0, m = 13 * dt, w = clamp(e, k - m, k + m); if (w !== e) { e = w; foot(e); } }   // (the heel peels off, it does not snap up)
      K.e = e; if (e) mul(K.ft.last, QF, rx(E2, e));
      // (a foot on its way past its own hip or shoulder, the body still low, goes round it, a little to the outside: right at
      // the joint a leg would have no direction and would whip about)
      sub3(T3, T1, pa); { const r = 0.070, q = len3(T3); if (q < r) { const h = 0.026 * (1 - q / r) * l.s, n = r / 2 + q * q / (2 * r); T0[0] = h; T0[1] = T0[2] = 0; app(T2, base, T0); for (let j = 0; j < 3; j++) T3[j] += T2[j]; nrm3(T3); for (let j = 0; j < 3; j++) T1[j] = pa[j] + T3[j] * n; const fl = (S.floor || 0) + 0.008; if (T1[1] < fl) T1[1] = fl; sub3(T3, T1, pa); } }
      // (and with the body low a folded leg swings round its joint no quicker than a leg can: a run asks for more)
      { appT(T4, base, T3); const n = len3(T4) || 1, D = K.dir || (K.dir = [0, 0, 0, 0]); for (let j = 0; j < 3; j++) T4[j] /= n; const c = dt && D[3] ? clamp(D[0] * T4[0] + D[1] * T4[1] + D[2] * T4[2], -1, 1) : 1, an = Math.acos(c), m = (26 + 120 * sm(0.12, 0.17, S.hy - (S.floor || 0))) * dt;
        if (an > m && n < 0.11) { const k = m / an; for (let j = 0; j < 3; j++) T4[j] = D[j] + (T4[j] - D[j]) * k; if (len3(T4) < 0.2) T4[0] += l.s * 0.5; nrm3(T4); T0[0] = T4[0] * n; T0[1] = T4[1] * n; T0[2] = T4[2] * n; app(T3, base, T0); for (let j = 0; j < 3; j++) T1[j] = pa[j] + T3[j]; }
        D[0] = T4[0]; D[1] = T4[1]; D[2] = T4[2]; D[3] = 1; }
      let d = len3(T3), dd = Math.max(Math.min(d, d0 <= da ? da : tgt), mn);
      if (dd !== d) { const k = dd / (d || 1); T1[0] = pa[0] + T3[0] * k; T1[1] = pa[1] + T3[1] * k; T1[2] = pa[2] + T3[2] * k; sub3(T3, T1, pa); d = dd; }
      // (folded, its muscles have nowhere to go but out)
      { const q = sm(0.165, 0.055, d); G.fat[A] = (l.f ? 0.16 : 0.42) * q; G.fat[l.lo] = 0.10 * q; }
      nrm3(T3);
      // The knee and the elbow are hinges across the body: whichever way the leg points, the knee goes to the front of it
      // and the elbow to the back, each a little outward. (Never taken from a direction in the world: a leg that points
      // that way itself would flip over.)
      T0[0] = 1; T0[1] = T0[2] = 0; app(T2, base, T0); cross3(T4, T3, T2); if (l.f) { T4[0] = -T4[0]; T4[1] = -T4[1]; T4[2] = -T4[2]; }
      { const k = dot3(T2, T3), out = Math.atan(0.16 + L.out) * l.s, c = Math.cos(out), q = Math.sin(out); nrm3(T4); for (let j = 0; j < 3; j++) T2[j] -= T3[j] * k; nrm3(T2); for (let j = 0; j < 3; j++) T4[j] = T4[j] * c + T2[j] * q;
      }
      const ca = clamp((l.l1 * l.l1 + d * d - l.l2 * l.l2) / (2 * l.l1 * d), -1, 1), sa = Math.sqrt(1 - ca * ca);
      // (lying down, a knee or an elbow that would go through the floor is turned up by it)
      { const uy = Math.sqrt(Math.max(0, 1 - T3[1] * T3[1])), need = ((S.floor || 0) + 0.013 - pa[1] - T3[1] * ca * l.l1) / Math.max(1e-4, sa * l.l1);
        if (uy > 0.05 && T4[1] < need) { const c = clamp(need / uy, -1, 1), q = Math.sqrt(1 - c * c); T0[0] = -T3[1] * T3[0] / uy; T0[1] = uy; T0[2] = -T3[1] * T3[2] / uy; cross3(NN, T3, T0); if (!K.up) K.up = dot3(K.pole[3] && dt ? K.pole : T4, NN) < 0 ? -1 : 1; { T0[0] = l.s; T0[1] = T0[2] = 0; app(T2, base, T0); const o = dot3(NN, T2); if (Math.abs(T2[1]) < 0.55 && Math.abs(o) > 0.12) K.up = o < 0 ? -1 : 1; T0[0] = -T3[1] * T3[0] / uy; T0[1] = uy; T0[2] = -T3[1] * T3[2] / uy; }   /* (beside the body, never under it or over the shoulder) */ const g = q * K.up; for (let j = 0; j < 3; j++) T4[j] = T0[j] * c + NN[j] * g; } else K.up = 0; }
      {   // (a sudden turn, whatever its cause, is spread over a few frames)
        const m = K.pole;
        if (m[3] && dt) {
          const w = dot3(m, T3); T0[0] = m[0] - T3[0] * w; T0[1] = m[1] - T3[1] * w; T0[2] = m[2] - T3[2] * w;
          if (len3(T0) > 0.05) { nrm3(T0); cross3(NN, T0, T4); let an = Math.atan2(dot3(NN, T3), dot3(T0, T4)); const lim = 15 * dt;
            // (lying, the long way round is taken where the short one goes through the floor)
            if (Math.abs(an) > 1.0 && pa[1] - (S.floor || 0) < 0.11) { cross3(NN, T3, T0); const h = an / 2, y = T0[1] * Math.cos(h) + NN[1] * Math.sin(h); if (y < -0.35) an -= Math.sign(an) * TAU; }
            if (Math.abs(an) > lim) { const u = an > 0 ? lim : -lim; cross3(NN, T3, T0); for (let j = 0; j < 3; j++) T4[j] = T0[j] * Math.cos(u) + NN[j] * Math.sin(u); } }
        }
      }
      K.pole[0] = T4[0]; K.pole[1] = T4[1]; K.pole[2] = T4[2]; K.pole[3] = 1;
      const pb = P[l.lo], pc = P[l.ft]; for (let j = 0; j < 3; j++) { pb[j] = pa[j] + (T3[j] * ca + T4[j] * sa) * l.l1; pc[j] = T1[j]; }
      cross3(NN, T4, T3); nrm3(NN);   // (the hinge's axis: the same side for every bend, so nothing turns over as a leg straightens)
      sub3(T2, pb, pa); sub3(T3, pc, pb); aim(R[A], l.F1, T2, NN); aim(R[l.lo], l.F2, T3, NN);
      const cz = Math.cos(e) * l.l3, dy = -Math.sin(e) * l.l3, pt = P[l.to];
      for (let j = 0; j < 3; j++) { T2[j] = QF[j * 3 + 1] * dy + QF[j * 3 + 2] * cz; T3[j] = QF[j * 3]; pt[j] = pc[j] + T2[j]; }
      aim(R[l.ft], l.F3, T2, T3); R[l.to].set(QT);
    }
    tailStep(G, S, dt);
  }
  // the tail: a pose (how high, how curled, to which side), followed loosely, later towards the tip: it swings out in a
  // turn, whips after a jump and settles
  function tailStep(G, S, dt) {
    const R = G.R, P = G.P, h = R[IX.hips], t = S.tail, n = 9, L = Z.tl;
    if (!G.tp) { G.tp = []; G.tq = []; for (let i = 0; i <= n; i++) { G.tp.push([0, 0, 0]); G.tq.push([0, 0, 0]); } G.tnew = true; }
    child(G, Z.tail[0]); const p0 = P[Z.tail[0]]; T1[0] = p0[0]; T1[1] = p0[1]; T1[2] = p0[2];
    const hp = Math.asin(clamp(h[5], -1, 1));   // (how much the hips lean: the pose is mostly the world's)
    let up = t.up - 0.12 + (t.kick || 0), yw = 0, ul = 0; const wa = t.wa || 0;
    const byaw = Math.atan2(h[2], h[8]);
    for (let i = 0; i <= n; i++) {
      const c = G.tp[i], q = G.tq[i];
      if (i === 0) { c[0] = q[0] = p0[0]; c[1] = q[1] = p0[1]; c[2] = q[2] = p0[2]; continue; }
      const f = (i - 1) / (n - 1);
      up += t.curl * (0.35 + 0.65 * f) * (i > 1 ? 1 : 0.3) + (f > 0.6 ? t.tip * (f - 0.6) * 2.2 : 0); yw += t.side * (0.6 + 0.8 * f) + t.wrap * (i > 2 ? t.ring : i > 1 ? t.hook : 1.15);
      if (wa > 0.003) { const q = TAU * (t.wp || 0) - 3.4 * f; yw += wa * (0.35 + 0.85 * f) * Math.sin(q + 0.6); up += wa * 0.42 * (0.3 + 0.7 * f) * Math.sin(2 * q); }   // (a wave runs down it with every stride)
      if (t.lie > 0.01) { const h = T1[1] - (S.floor || 0) - 0.013; ul = -Math.asin(clamp(h / (L * 1.25), -0.5, 0.97)); }   // (a tail that lies: down to the floor, then along it)
      const u = mix(up, ul, t.lie || 0), cu = Math.cos(u), a = byaw + PI + yw; T1[0] += Math.sin(a) * cu * L; T1[1] += Math.sin(u) * L; T1[2] += Math.cos(a) * cu * L;
      if (G.tnew || !dt) { for (let j = 0; j < 3; j++) c[j] = q[j] = T1[j]; continue; }
      const kf = mix(34, 13, f), g = 1 - Math.exp(-dt * kf), dmp = Math.exp(-dt * mix(16, 7, f));
      for (let j = 0; j < 3; j++) { const v = (c[j] - q[j]) * dmp; q[j] = c[j]; c[j] += v * 0.55 + (T1[j] - c[j]) * g; }
      const pr = G.tp[i - 1]; sub3(T2, c, pr); const l = len3(T2) || 1; for (let j = 0; j < 3; j++) c[j] = pr[j] + (T2[j] / l) * L;
      const fl = (S.floor || 0) + mix(0.014, 0.010, f); if (c[1] < fl) c[1] = fl;
    }
    G.tnew = false; if (hp) { /* (kept for the pose's own use) */ }
    T4[0] = h[0]; T4[1] = h[3]; T4[2] = h[6];   // (the hips' left: the tail does not twist)
    for (let i = 0; i < n; i++) {
      const b = Z.tail[i], a = G.tp[i], c = G.tp[i + 1], o = P[b]; o[0] = a[0]; o[1] = a[1]; o[2] = a[2];
      sub3(T2, c, a); if (!Z.tf) Z.tf = []; if (!Z.tf[i]) { const q = REST[Z.tail[i]], w = i < n - 1 ? REST[Z.tail[i + 1]] : [q[0], q[1] - 0.008, q[2] - Z.tl]; Z.tf[i] = frame0([w[0] - q[0], w[1] - q[1], w[2] - q[2]], [1, 0, 0]); }
      T3[0] = T4[0]; T3[1] = T4[1]; T3[2] = T4[2]; aim(R[b], Z.tf[i], T2, T3); T4[0] = QA[0]; T4[1] = QA[1]; T4[2] = QA[2];
    }
  }
  // the bones into a look: each bone's turn and place from its rest
  const FT = new Float64Array(9);
  const BALLS = [['chest', 0, -0.045, 0.035, 0.062], ['back', 0, -0.03, 0, 0.056], ['loin', 0, -0.025, 0, 0.054], ['hips', 0, -0.02, 0, 0.056], ['head', 0, 0.005, 0.03, 0.045]];
  function put(K, G, S) {
    const B = K.U.uB.value, R = G.R, P = G.P;
    for (let i = 0; i < R.length; i++) {
      const p = P[i], q = REST[i], o = i * 12, fat = G.fat[i]; let r = R[i];
      if (fat > 0.005) { const d = Z.dir[i], k = -fat; r = FT; for (let j = 0; j < 3; j++) { const a = R[i], x = a[j * 3], y = a[j * 3 + 1], z = a[j * 3 + 2], c = (x * d[0] + y * d[1] + z * d[2]) * k; r[j * 3] = x * (1 + fat) + d[0] * c; r[j * 3 + 1] = y * (1 + fat) + d[1] * c; r[j * 3 + 2] = z * (1 + fat) + d[2] * c; } }
      for (let j = 0; j < 3; j++) { const x = r[j * 3], y = r[j * 3 + 1], z = r[j * 3 + 2]; B[o + j * 4] = x; B[o + j * 4 + 1] = y; B[o + j * 4 + 2] = z; B[o + j * 4 + 3] = p[j] - (x * q[0] + y * q[1] + z * q[2]); }
    }
    const er = K.U.uEyeR.value, ep = K.U.uEyeP.value;
    for (let s = 0; s < 2; s++) { const b = IX[s ? 'eyeR' : 'eyeL'], r = R[b]; for (let i = 0; i < 3; i++) { ep[s * 3 + i] = P[b][i]; for (let j = 0; j < 3; j++) er[s * 9 + j * 3 + i] = r[i * 3 + j]; } }
    const h = R[IX.head], hp = P[IX.head]; K.U.uHeadR.value.set(h[0], h[1], h[2], h[3], h[4], h[5], h[6], h[7], h[8]); K.U.uHeadP.value.set(hp[0], hp[1], hp[2]);
    K.U.uPupil.value = S.pupil; K.U.uBreath.value = S.breath; K.U.uFlr.value = S.floor || 0; K.U.uWhisk.value = S.whisk; K.U.uLid.value.set(clamp(S.lid, -0.2, 1), clamp(S.lid * 0.72 + S.low + 0.28 * sm(0.6, 1, S.lid), 0, 1)); K.U.uTong.value = S.tong || 0; K.U.uOpen.value = Math.max(0, S.jaw);
    { const j = R[IX.jaw], q = P[IX.jaw]; K.U.uJawR.value.set(j[0], j[1], j[2], j[3], j[4], j[5], j[6], j[7], j[8]); K.U.uJawP.value.set(q[0], q[1], q[2]); }
    // the shadow's balls: the trunk, the head, the paws and shins; the quad follows the cat
    const c = P[IX.back], sb = K.U.uBall.value, sy = K.shade; let n = 0;
    sy.matrix.makeTranslation(c[0], (S.floor || 0) + 0.002, c[2]); sy.matrixWorldNeedsUpdate = true;
    const ball = (x, y, z, r) => { sb[n * 4] = x - c[0]; sb[n * 4 + 1] = Math.max(y, 0.004); sb[n * 4 + 2] = z - c[2]; sb[n * 4 + 3] = r; n++; };
    for (const q of BALLS) { const b = IX[q[0]]; T0[0] = q[1]; T0[1] = q[2]; T0[2] = q[3]; app(T1, R[b], T0); ball(P[b][0] + T1[0], P[b][1] + T1[1] - (S.floor || 0), P[b][2] + T1[2], q[4]); }
    for (const l of Z.legs) { const a = P[l.to], e = P[l.ft]; ball(a[0], a[1] - (S.floor || 0) + 0.002, a[2], 0.0165); ball(e[0], e[1] - (S.floor || 0), e[2], 0.012); }
    const t = P[Z.tail[4]]; ball(t[0], t[1] - (S.floor || 0), t[2], 0.02);
  }

  // ------------------------------------------------------------------------------------------------------- BODY
  // Walking: a clock a stride long; each foot stands for its share of it and swings for the rest, in the order of the gait
  // (walk: hind, then the same side's fore; trot: diagonal pairs; run: both hinds, then both fores). A foot that stands
  // stays where it is on the floor; one that swings is sent to where the body will need it. The numbers are measured cats':
  // strides a second 1.9 v^0.63, a foot down 0.35 v^-0.72 s (Galvez-Lopez and others, Zoology 114, 2011).
  //   off: each leg's place in the clock (LF RF LH RH), duty: the share it stands, lift (m) fore and hind
  const GAIT = [
    { off: [0.80, 0.30, 0.00, 0.50], duty: [0.66, 0.66, 0.67, 0.67], lift: [0.030, 0.024], nx: [0.021, 0.021] },
    { off: [0.51, 0.01, 0.00, 0.50], duty: [0.47, 0.47, 0.48, 0.48], lift: [0.045, 0.034], nx: [0.022, 0.024] },
    { off: [0.54, 0.43, 0.00, 0.90], duty: [0.30, 0.30, 0.35, 0.35], lift: [0.060, 0.050], nx: [0.015, 0.041] }];
  const V = { walk: 0.98, trot: 1.95, max: 2.5, acc: 3.4, dec: 5.0, spin: 5.2 };
  // The poses it can hold: the hips' height and lean, the back's bend and turn, the neck; the feet from the middle of the
  // back (x out, z forward) with their steepness, or held by the body (rel: from the shoulder or hip, in its own frame);
  // where the head goes by itself (head); the tail. A pose with a side (side: true) is mirrored for the other one.
  const POSES = {
    stand: { hy: 0.229, neck: 0.30, f: [0.026, 0.100], h: [0.030, -0.126], fa: 72, ha: 74, st: [0.010, -0.012, -0.020, 0.014], tail: { up: -0.55, curl: 0.10, tip: 0.18 } },
    // (tail up, its tip bent over: a cat that is glad to see you)
    greet: { hy: 0.230, neck: 0.42, f: [0.026, 0.100], h: [0.030, -0.126], fa: 72, ha: 74, st: [-0.012, 0.010, 0.016, -0.018], tail: { up: 1.30, curl: -0.02, tip: 0.42 } },
    sit: { hy: 0.086, up: 1.34, bend: -0.80, neck: 0.62, f: [0.019, 0.080], h: [0.053, 0.035], fa: 62, ha: 3, out: 0.18, side: true, tail: { up: -0.42, curl: 0.03, wrap: 0.94, hook: 0.66, ring: 0.325, lie: 1 } },
    // (these two by a search too: the chest on the folded forearms, the elbows in, the hind feet flat beside the belly, nothing
    // wider than the trunk)
    loaf: { hy: 0.056, up: 0.47, bend: -0.48, neck: 0.60, out: 0.10, side: true, rel: [{ x: -0.034, y: -0.062, z: -0.010, a: 186, toe: 5 }, { x: -0.034, y: -0.062, z: -0.016, a: 186, toe: 5 }, { x: 0.004, y: -0.0772, z: 0.0475, a: 24, toe: 0 }, { x: 0.006, y: -0.0762, z: 0.0418, a: 25, toe: 0 }], tail: { up: -0.42, curl: 0.03, wrap: 1.06, hook: 0.68, ring: 0.13, lie: 1 }, down: { neck: -0.66, up: -0.15, yaw: 0.15, roll: 0.12, low: 0.12 } },
    sphinx: { hy: 0.059, up: 0.255, bend: -0.03, neck: 0.46, out: -0.10, side: true, rel: [{ x: -0.008, y: -0.100, z: 0.072, a: 2, toe: 0 }, { x: -0.010, y: -0.100, z: 0.062, a: 2, toe: 0 }, { x: 0.004, y: -0.066, z: 0.062, a: 12, toe: 0 }, { x: 0.006, y: -0.066, z: 0.056, a: 13, toe: 0 }], tail: { up: -0.4, curl: 0.04, side: 0.10, wrap: 0.12, lie: 1 }, down: { neck: -1.3, up: 0.05, yaw: 0.10, roll: 0.12, low: 0.12, paw: 0.008 } },
    crouch: { hy: 0.150, up: -0.24, bend: 0.02, neck: 0.10, f: [0.036, 0.158], h: [0.040, -0.078], fa: 12, ha: 42, out: 0.25, tail: { up: -0.28, curl: 0.05, tip: 0.10 } },
    // asleep, curled up on one side with the nose at the tail
    // (found by a search: the loin, the chest and the shoulders all within a centimetre of the floor, the back a flat ring)
    curl: { q: 3.2, hq: 3.6, hy: 0.051, up: -0.276, roll: 0.969, bend: -1.979, turn: 2.084, twist: 0.124, neck: -0.40, side: true, head: [3.5, 0.05, 0.6], lid: 1, out: 0.1,
      rel: [{ x: 0, y: -0.035, z: -0.008, a: 177, toe: 41 }, { x: 0, y: -0.116, z: -0.050, a: 180, toe: 0 }, { x: -0.045, y: -0.085, z: -0.004, a: 30, toe: 0 }, { x: 0, y: -0.040, z: 0.019, a: 13, toe: 17 }], tail: { up: -0.40, curl: 0.03, wrap: -0.33, hook: 1, ring: 0.75, lie: 1 } },   // (the legs by another: every point of them inside that ring, above the floor, out of the head)
    // flat out on its side
    flop: { hy: 0.056, up: 0.0, roll: 1.36, bend: 0.12, turn: 0.18, twist: -0.10, neck: 0.1, side: true, head: [0.30, 0.18, 0.55], out: 0.0,
      rel: [{ x: -0.045, y: -0.105, z: 0.060, a: 125, toe: 40 }, { x: 0.000, y: -0.145, z: 0.085, a: 60, toe: 25 }, { x: -0.030, y: -0.150, z: 0.025, a: 72, toe: 30 }, { x: 0.000, y: -0.165, z: -0.070, a: 95, toe: 20 }], tail: { up: -0.4, curl: 0.04, side: 0.20, tip: 0.2, lie: 0.85 }, down: { neck: -0.1, up: -0.42, yaw: 0.25, roll: 1.28 } },
  };
  // The ways down and up: nobody lies down in one piece. The chest goes first, then the haunches, a paw is tucked and then
  // the other, the head goes down last. via: what a change of pose passes through, each for so many seconds
  Object.assign(POSES, {
    // chest going down, rump still up, the forelegs walked out in front
    down: { hy: 0.172, up: -0.27, bend: 0.04, neck: 0.42, f: [0.030, 0.142], h: [0.036, -0.088], fa: 30, ha: 48, out: 0.10, tail: { up: -0.50, curl: 0.09, tip: 0.10 } },
    // on its elbows, the haunches folding under it, over to one side
    haunch: { hy: 0.104, up: -0.10, roll: 0.10, bend: 0.0, neck: 0.46, f: [0.030, 0.176], h: [0.042, -0.052], fa: 6, ha: 18, out: 0.18, side: true, tail: { up: -0.42, curl: 0.05, side: 0.05, wrap: 0.14, lie: 0.6 } },
    // one paw under the chest
    tuck: { hy: 0.060, up: 0.262, roll: -0.05, bend: -0.04, neck: 0.44, out: 0.0, side: true, rel: [{ x: -0.034, y: -0.062, z: -0.010, a: 186, toe: 5 }, { x: -0.010, y: -0.100, z: 0.062, a: 2, toe: 0 }, { x: 0.004, y: -0.066, z: 0.062, a: 12, toe: 0 }, { x: 0.006, y: -0.066, z: 0.056, a: 13, toe: 0 }], tail: { up: -0.42, curl: 0.03, wrap: 0.80, hook: 0.6, ring: 0.18, lie: 1 } },
    // over on one hip, the back bent, the head still up and looking round for its place
    half: { q: 4.0, hq: 5, hy: 0.066, up: 0.09, roll: 0.42, bend: -0.72, turn: 0.80, neck: 0.14, side: true, head: [1.15, -0.02, 0.10], lid: 0.45, out: 0.12,
      rel: [{ x: -0.012, y: -0.068, z: 0.026, a: 174, toe: 22 }, { x: -0.012, y: -0.070, z: 0.022, a: 174, toe: 22 }, { x: 0, y: -0.080, z: 0.036, a: 8, toe: 4 }, { x: 0, y: -0.082, z: 0.040, a: 8, toe: 4 }], tail: { up: -0.40, curl: 0.03, wrap: -0.30, lie: 1 } },
    // leaning on one shoulder, about to go over
    // throwing itself down: a shoulder dips, the cheek to the floor, the rump still up ...
    dip: { q: 9, hq: 9, hy: 0.158, up: -0.50, roll: 0.42, bend: 0.0, turn: 0.10, twist: 0.42, neck: -0.10, side: true, head: [0.35, -0.35, 0.80], out: 0.06, f: [0.022, 0.150], h: [0.036, -0.082], fa: 20, ha: 50, tail: { up: -0.30, curl: 0.10, side: 0.05, tip: 0.2 } },
    // ... and the rest falls after it
    topple: { q: 10, hq: 8, hy: 0.080, up: -0.06, roll: 1.05, bend: 0.06, turn: 0.14, twist: 0.20, neck: 0.0, side: true, head: [0.35, 0.0, 0.70], out: 0.03, f: [0.020, 0.170], h: [0.040, -0.075], fa: 8, ha: 10, tail: { up: -0.25, curl: 0.08, side: 0.12, lie: 0.5 } },
    lean: { hy: 0.074, up: -0.05, roll: 0.62, bend: 0.06, turn: 0.10, twist: 0.34, neck: 0.22, side: true, head: [0.35, -0.05, 0.75], out: 0.05, f: [0.020, 0.185], h: [0.044, -0.045], fa: 10, ha: 8, tail: { up: -0.4, curl: 0.05, side: 0.08, lie: 0.9 } },
  });
  // waking out of the curl: the head comes up first, the forepaws stay under the chest until the back is straight
  POSES.wake = Object.assign({}, POSES.half, { q: 5, hq: 6, lid: 0.25, roll: 0.36, rel: [{ x: -0.006, y: -0.066, z: 0.040, a: 165, toe: 25 }, { x: -0.006, y: -0.068, z: 0.034, a: 165, toe: 25 }, POSES.half.rel[2], POSES.half.rel[3]] });
  POSES.nest = Object.assign({}, POSES.wake, { q: 3.6, hq: 4, lid: 0.75, roll: 0.50, bend: -1.0, turn: 1.0, head: [1.5, -0.10, 0.2], tail: { up: -0.40, curl: 0.03, wrap: -0.31, hook: 0.8, ring: 0.6, lie: 1 } });
  const LOW = { nest: 1, wake: 1, loaf: 1, sphinx: 1, curl: 1, flop: 1, haunch: 1, tuck: 1, half: 1, lean: 1, topple: 1 };
  const WAYS = {
    sphinx: { up: [['down', 0.42], ['haunch', 0.40]], sit: [['haunch', 0.55]], low: [] },
    loaf: { up: [['down', 0.42], ['haunch', 0.42], ['sphinx', 0.45], ['tuck', 0.50]], sit: [['haunch', 0.55], ['sphinx', 0.40], ['tuck', 0.50]], low: [['sphinx', 0.3], ['tuck', 0.45]], curl: [['wake', 0.9]] },
    curl: { up: [['down', 0.42], ['haunch', 0.42], ['tuck', 0.40], ['half', 0.8], ['nest', 0.5]], sit: [['haunch', 0.50], ['tuck', 0.40], ['half', 0.8], ['nest', 0.5]], low: [['tuck', 0.15], ['half', 0.85], ['nest', 0.5]] },
    flop: { up: [['dip', 0.36], ['topple', 0.20]], sit: [['haunch', 0.45], ['lean', 0.32]], low: [['lean', 0.42]] },
    sit: { up: [['gather', 0.40]], sit: [], low: [['sphinx', 0.35]], curl: [['wake', 0.8], ['tuck', 0.3], ['sphinx', 0.3]] },
    stand: { up: [], sit: [], low: [['sphinx', 0.22], ['rise', 0.20]], curl: [['wake', 0.44], ['sphinx', 0.24], ['rise', 0.24]] },
  };
  WAYS.greet = WAYS.stand; WAYS.crouch = { up: [], sit: [], low: [] };
  // sitting down: the hind feet step up under the belly first, the back rounds, then the rump goes down on them
  POSES.gather = { hy: 0.165, up: 0.80, bend: -0.60, neck: 0.42, f: [0.021, 0.090], h: [0.046, -0.010], fa: 66, ha: 40, out: 0.10, q: 6, tail: { up: -0.62, curl: 0.06, side: 0.10, lie: 0.3 } };
  // getting up: the front first, a push of the forelegs
  POSES.rise = { hy: 0.120, up: 0.34, bend: -0.05, neck: 0.40, f: [0.027, 0.126], h: [0.036, -0.050], fa: 55, ha: 30, out: 0.10, tail: { up: -0.42, curl: 0.06, lie: 0.3 } };
  // over another in play: the haunches bent, the weight back on them, ready to be off
  POSES.spar = { hy: 0.196, up: 0.10, bend: 0.03, neck: 0.16, q: 7, f: [0.034, 0.122], h: [0.044, -0.086], fa: 62, ha: 54, out: 0.14, tail: { up: -0.20, curl: 0.09, tip: 0.10 } };
  WAYS.spar = { up: [], sit: [], low: [['rise', 0.20]] };
  function via(B, want, dt) {
    if (want !== B.vTo) {
      const from = B.vNow || 'stand', w = WAYS[want], list = w ? ((from === 'curl' || from === 'half' || from === 'wake') && w.curl ? w.curl : LOW[from] ? w.low : from === 'sit' ? w.sit : w.up) : [];
      let k = 0; for (let i = 0; i < list.length; i++) if (list[i][0] === from) k = i + 1;   // (already part of the way there)
      B.vL = list; B.vI = k; B.vT = 0; B.vTo = want;
    }
    B.vT += dt; while (B.vI < B.vL.length && B.vT >= B.vL[B.vI][1]) { B.vT -= B.vL[B.vI][1]; B.vI++; }
    return (B.vNow = B.vI < B.vL.length ? B.vL[B.vI][0] : want);
  }
  const W0 = () => ({ hy: 0, up: 0, roll: 0, bend: 0, turn: 0, twist: 0, neck: 0, out: 0, sz: 0, hw: 0, hyaw: 0, hup: 0, hroll: 0, lid: 0, tu: 0, tc: 0, ts: 0, tt: 0, tw: 0, tl: 0, sway: 0, sx: 0, floor: 0, q: 5.2, hq: 8.5,
    f: [0, 1, 2, 3].map(() => ({ x: 0, z: 0, a: 0, st: 0, rel: false, rx: 0, ry: 0, rz: 0, toe: 0, lift: 0, w: 9 })) });
  function readPose(W, P, side) {
    const k = P.side && side < 0 ? -1 : 1, t = P.tail;
    W.hy = P.hy; W.up = P.up || 0; W.bend = P.bend || 0; W.roll = k * (P.roll || 0); W.turn = k * (P.turn || 0); W.twist = k * (P.twist || 0); W.neck = P.neck; W.out = P.out || 0; W.lid = P.lid === undefined ? 0.07 : P.lid; W.sway = 0; W.sx = 0; W.sz = 0; W.q = P.q || 5.2; W.hq = P.hq || 8.5;
    W.nu = W.nr = W.ny = W.floor = 0; W.bx = W.bz = W.bs = W.br = W.bh = 0; W.wa = 0; W.wf = 1.4; W.hw = P.head ? 1 : 0; W.hyaw = W.hup = W.hroll = 0; if (P.head) { W.hyaw = k * P.head[0]; W.hup = P.head[1]; W.hroll = k * P.head[2]; }
    W.tu = t.up; W.tc = t.curl || 0; W.ts = k * (t.side || 0); W.tt = t.tip || 0; W.tw = k * (t.wrap || 0); W.tg = t.ring === undefined ? 0.33 : t.ring; W.th = t.hook === undefined ? 0.33 : t.hook; W.tl = t.lie || 0;
    for (let i = 0; i < 4; i++) {
      const w = W.f[i], fr = i < 2, n = (fr ? P.f : P.h) || POSES.stand[fr ? 'f' : 'h'], r = P.rel && P.rel[k > 0 ? i : i ^ 1];
      w.x = n[0]; w.z = n[1]; w.st = P.st ? P.st[i] : 0; w.a = ((fr ? P.fa : P.ha) || 0) * DEG; w.rel = !!r; w.w = 9; w.toe = 0; w.lift = 0; w.tw = 0;
      if (r) { w.rx = r.x; w.ry = r.y; w.rz = r.z; w.a = r.a * DEG; w.toe = (r.toe || 0) * DEG; }
    }
    return W;
  }
  function makeBody() {
    const S = makePose(), G = makeRig();
    const B = { S, G, W: W0(), x: 0, z: 0, y: 0, yaw: 0, v: 0, w: 0, ph: 0, gw: [1, 0, 0], off: GAIT[0].off.slice(), hz: 1.2, pose: 'stand', side: 1, wantV: 0, wantYaw: null, t: 0, jump: null, move: false,
      feet: [0, 1, 2, 3].map(i => ({ sw: false, s: 0, x: 0, y: 0, z: 0, yw: 0, fx: 0, fy: 0, fz: 0, fyw: 0, tx: 0, tz: 0, T: 0.25, t: 0, a: Z.legs[i].alpha, fa: 0, pose: false, rel: false,
        c: { any: false, m: -1, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, ox: 0, oy: 0, oz: 0, ux: 0, uy: 0, uz: 0, j: [0, 0, 0], jv: [0, 0, 0] } })),
      sp: {}, act: null, look: { on: false, x: 0, y: 0, z: 0 }, meow: 0, blink: 0, nextBlink: 2, lidWant: 0, earT: [0, 0], earW: [0, 0], lean: 0, low: 0, tailUp: 0, odd: Math.random() };
    place(B, 0, 0, 0);
    return B;
  }
  // put down somewhere, standing
  function place(B, x, z, yaw, y) {
    B.x = x; B.z = z; B.yaw = yaw; B.y = y || 0; B.v = 0; B.w = 0; B.jump = null; B.sp = {}; B.act = null;
    const p = POSES.stand; B.pose = 'stand';
    B.feet.forEach((f, i) => { const n = i < 2 ? p.f : p.h; const lx = SIDE[i] * n[0], lz = n[1]; f.x = x + Math.cos(yaw) * lx + Math.sin(yaw) * lz; f.z = z - Math.sin(yaw) * lx + Math.cos(yaw) * lz; f.y = B.y; f.yw = yaw; f.sw = f.rel = f.pose = false; f.a = (i < 2 ? p.fa : p.ha) * DEG; });
    B.G.tnew = true;
  }
  // a value on a spring without overshoot (w: how quick, rad/s), kept by name
  function spr(B, k, to, w, dt) {
    const q = B.sp[k] || (B.sp[k] = [to, 0]);
    if (dt > 0) { const e = Math.exp(-w * dt), d = q[0] - to, c = q[1] + w * d; q[0] = to + (d + c * dt) * e; q[1] = (q[1] - w * c * dt) * e; }
    return q[0];
  }
  const set = (B, k, v, d) => { const q = B.sp[k] || (B.sp[k] = [0, 0]); q[0] = v; q[1] = d || 0; return v; };
  // the lift and fall of a swinging foot over its step (0..1), and how far along it is
  const arc = s => { const q = Math.pow(s, 0.80); return Math.sin(PI * q) * (1 + 0.25 * Math.cos(PI * q)); };
  const along = s => { const q = s * s * (3 - 2 * s); return mix(q, s, 0.25 * Math.sin(PI * s)); };
  const KX = ['rx0', 'rx1', 'rx2', 'rx3'], KY = ['ry0', 'ry1', 'ry2', 'ry3'], KZ = ['rz0', 'rz1', 'rz2', 'rz3'], KA = ['a0', 'a1', 'a2', 'a3'], KT = ['t0', 't1', 't2', 't3'], KO = ['o0', 'o1', 'o2', 'o3'], KL = ['li0', 'li1', 'li2', 'li3'], KS = ['sl0', 'sl1'];
  function step(B, dt) {
    const S = B.S; B.t += dt; S.t = B.t;
    if (B.jumpQ && !B.jump) { if (B.pose !== 'stand' && B.pose !== 'greet' || B.t > B.jumpQ.till) B.jumpQ = null; else if (!folded(B) && B.S.hy - B.y > 0.09) jumpAsk(B, B.jumpQ.o); }
    if (B.jump) jumpStep(B, dt); else walkStep(B, dt);
    if (dt > 0) flow(B, dt);
    // (landing nose down, the rump stays up over the forelegs until they have caught it: the shoulders never meet the paws)
    if (B.jump && B.jump.k === 'land' && dt > 0 && !B.jump.back) { const J = B.jump, W = B.fl, m = B.y + mix(0.152, 0.132, sm(0.11, 0.30, J.Tl)) - 0.20 * Math.sin(S.up), w = 0.016, x0 = W.x[0] - W.v[0] * dt; S.hy = mix(S.hy, m + w * Math.log(1 + Math.exp(clamp((S.hy - m) / w, -30, 30))), sm(0, 0.045, J.t)); W.v[0] = (S.hy - x0) / dt; W.x[0] = S.hy; }
    face(B, dt); carry(B, dt);
    // the floor under it (tail and tucked paws stay above it): in a leap the lower one as soon as it is off; a higher one comes up gently
    { const J = B.jump, y = J && J.k === 'air' ? (J.off ? Math.min(J.y0, J.y1) : J.y0) : B.y; B.flr = B.flr === undefined || y <= B.flr || !dt ? y : ease(B.flr, y, 0.07, dt); S.floor = B.flr; }
    solve(B.G, S, dt);
    for (let i = 0; i < 4; i++) {
      const f = B.feet[i], L = S.legs[i], c = f.c, tj = B.G.leg[i].tj, at = B.G.P[Z.legs[i].to]; if (f.rel) { f.x = L.x; f.y = L.y - Z.legs[i].rest[1]; f.z = L.z; f.yw = B.yaw; }
      if (dt > 0) { const k = c.any ? 1 / dt : 0; c.vx = (at[0] - c.x) * k; c.vy = (at[1] - c.y) * k; c.vz = (at[2] - c.z) * k; for (let j = 0; j < 3; j++) c.jv[j] = (tj[j] - c.j[j]) * k; c.any = true; }
      c.x = at[0]; c.y = at[1]; c.z = at[2]; for (let j = 0; j < 3; j++) c.j[j] = tj[j];
    }
  }
  // What a paw was doing carries over into what it does next: when a step, a stand, a tuck or a landing takes over from
  // another, the place and the speed it had then are kept as a difference that dies away in a few frames
  const JN = { gather: 10, air: 20, land: 30 }, FK = ['hy', 'up', 'bend', 'neck', 'hx', 'hz', 'turn', 'sway', 'roll', 'twist'];
  // the same for the trunk, where a crouch turns into a leap, the leap into a landing and that into a walk
  function flow(B, dt) {
    const S = B.S, W = B.fl || (B.fl = { m: -1, n: 9, v: new Float64Array(10), x: new Float64Array(10), o: new Float64Array(10), u: new Float64Array(10), r: new Float64Array(10) }), m = B.jump ? JN[B.jump.k] : 0;
    if (W.m < 0 || Math.abs(S.hx - W.x[4]) + Math.abs(S.hz - W.x[5]) > 0.3) { W.m = m; W.n = 9; for (let i = 0; i < 10; i++) { W.x[i] = S[FK[i]]; W.v[i] = W.o[i] = W.u[i] = 0; } return; }
    if (m !== W.m) { W.m = m; W.n = 0; } else if (W.n < 9) W.n++;
    for (let i = 0; i < 10; i++) {
      const k = FK[i], raw = S[k];
      if (W.n === 0) W.o[i] = W.x[i] + W.v[i] * dt - raw;   // (as if nothing had changed for one frame; the next one tells how fast the new movement goes)
      else {
        if (W.n === 1) { const nv = (raw - W.r[i]) / dt; W.u[i] = W.v[i] - nv; }
        if (W.o[i] || W.u[i]) { const w = 26, e = Math.exp(-w * dt), c = W.u[i] + w * W.o[i]; W.o[i] = (W.o[i] + c * dt) * e; W.u[i] = (W.u[i] - w * c * dt) * e; if (Math.abs(W.o[i]) < 1e-5 && Math.abs(W.u[i]) < 1e-3) W.o[i] = W.u[i] = 0; }
      }
      W.r[i] = raw; const y = raw + W.o[i]; W.v[i] = (y - W.x[i]) / dt; W.x[i] = y; S[k] = y;
    }
  }
  function carry(B, dt) {
    for (let i = 0; i < 4; i++) {
      const f = B.feet[i], L = B.S.legs[i], c = f.c, m = L.rel ? 4 : !f.sw ? 0 : f.pose ? 1 : 2, n = m + (B.jump ? JN[B.jump.k] : 0);
      if (L.rel || !c.any || !dt) { c.ox = c.oy = c.oz = c.ux = c.uy = c.uz = 0; c.m = n; continue; }
      if (n !== c.m) { c.ox = c.x - L.x; c.oy = c.y - L.y; c.oz = c.z - L.z; c.ux = c.vx; c.uy = c.vy; c.uz = c.vz; if (n === 0 && Math.hypot(c.ux, c.uz) < 0.4) c.ux = c.uz = 0; const q = Math.hypot(c.ox, c.oy, c.oz); if (q > 0.25) c.ox = c.oy = c.oz = c.ux = c.uy = c.uz = 0; c.m = n; }
      if (c.ox || c.oy || c.oz || c.ux || c.uz || c.uy) {
        const w = 42, e = Math.exp(-w * dt), a = c.ux + w * c.ox, b = c.uy + w * c.oy, d = c.uz + w * c.oz;
        c.ox = (c.ox + a * dt) * e; c.oy = (c.oy + b * dt) * e; c.oz = (c.oz + d * dt) * e; c.ux = (c.ux - w * a * dt) * e; c.uy = (c.uy - w * b * dt) * e; c.uz = (c.uz - w * d * dt) * e;
        if (Math.abs(c.ox) + Math.abs(c.oy) + Math.abs(c.oz) < 2e-4 && Math.abs(c.ux) + Math.abs(c.uz) + Math.abs(c.uy) < 0.01) c.ox = c.oy = c.oz = c.ux = c.uy = c.uz = 0;
        L.x += c.ox; L.z += c.oz; L.y = Math.max(B.y + Z.legs[i].rest[1], L.y + c.oy);
        // (a paw that comes to stand stands where it ended up)
        if (n === 0) { L.x -= c.ox; L.z -= c.oz; f.x = L.x = c.x + c.ux * dt; f.z = L.z = c.z + c.uz * dt; c.ox = c.oz = 0; const g = Math.exp(-85 * dt); c.ux *= g; c.uz *= g; }
      }
    }
  }
  // a foot the body holds: taken over from where it is, then on springs to where it should be
  function grab(B, i) {
    const f = B.feet[i], L = B.S.legs[i], l = Z.legs[i], G = B.G, b = l.f ? IX.chest : IX.hips, R = G.R[b], j = l.f ? null : G.P[l.up];
    if (l.f) { app(T2, R, SHO[i]); for (let k = 0; k < 3; k++) T2[k] += G.P[b][k]; } else { T2[0] = j[0]; T2[1] = j[1]; T2[2] = j[2]; }
    const at = G.P[l.to]; T3[0] = at[0] - T2[0]; T3[1] = at[1] - T2[1]; T3[2] = at[2] - T2[2]; appT(T4, R, T3);   // (where it really is, its heel as high as it really was)
    const lean = Math.asin(clamp(R[5], -1, 1));
    const c = f.c; T3[0] = c.vx - c.jv[0]; T3[1] = c.vy - c.jv[1]; T3[2] = c.vz - c.jv[2]; appT(T2, R, T3);
    set(B, KX[i], l.s * T4[0], l.s * T2[0]); set(B, KY[i], T4[1], T2[1]); set(B, KZ[i], T4[2], T2[2]); f.a += lean + G.leg[i].e; set(B, KA[i], f.a); set(B, KT[i], L.toe); f.rel = true; f.sw = f.pose = false;
  }
  function hold(B, i, x, y, z, a, toe, w, dt) {
    const f = B.feet[i], L = B.S.legs[i]; if (!f.rel) grab(B, i);
    L.rel = true; L.rx = spr(B, KX[i], x, w, dt); L.ry = spr(B, KY[i], y, w, dt); L.rz = spr(B, KZ[i], z, w, dt); f.a = L.a = spr(B, KA[i], a, w, dt); L.toe = spr(B, KT[i], toe, w, dt);
  }
  // let go of: it is in the air where it is, and steps down from there
  // (or, when it gets up from lying, stays where it lies until there is room under the chest for a step)
  function loose(B, i, lie) {
    const f = B.feet[i], l = Z.legs[i], R = B.G.R[l.f ? IX.chest : IX.hips]; f.rel = false; f.lx = undefined; B.S.legs[i].rel = false; f.a -= Math.asin(clamp(R[5], -1, 1)); set(B, KA[i], f.a);
    f.sw = true; f.pose = true; f.t = 0; f.s = 0; f.T = 0.30; f.fx = f.x; f.fy = f.y; f.fz = f.z; f.fyw = f.yw; if (lie && f.y < B.y + 0.035) f.sw = f.pose = false;
  }
  function walkStep(B, dt) {
    const S = B.S;
    // the way it goes: turns towards the wanted heading, slows for a sharp turn, speeds up and brakes as a cat can
    let dy = 0, tv = 0; const roll = B.v < 0.05 && LOW[B.vNow] && folded(B), rise = sm(0.14, 0.185, S.hy - B.y), told = B.wantV > 0.02 && B.wantYaw !== null, ask = told && !roll;   // (roll: still curled up. It unrolls first, only quicker; then its feet go where walking has them)
    if (roll && told) { B.pose = 'stand'; B.act = null; } else if (told) {
      dy = wrap(B.wantYaw - B.yaw); const c = Math.cos(clamp(dy, -PI, PI)); tv = B.wantV * clamp(0.18 + 0.82 * Math.max(0, c), 0, 1) * rise;
      if (Math.abs(dy) > 1.9 && B.v < 0.4) tv = 0.12 * rise;
    } else if (B.wantYaw !== null && !roll) { dy = wrap(B.wantYaw - B.yaw); if (Math.abs(dy) < 0.12) dy = 0; }
    const wm = V.spin * (B.led ? 1 : mix(0.44, 1, sm(0.5, 1.5, Math.max(B.wantV, B.v)))) / (1 + 0.75 * B.v), wt = clamp(dy * 7, -wm, wm) * rise;
    B.w += clamp(wt - B.w, -34 * dt, 34 * dt); if (!dy && Math.abs(B.w) < 0.02) B.w = 0;
    B.v += clamp(tv - B.v, -V.dec * dt, V.acc * dt);
    B.yaw = wrap(B.yaw + B.w * dt); B.x += Math.sin(B.yaw) * B.v * dt; B.z += Math.cos(B.yaw) * B.v * dt;
    B.vs = ease(B.vs || 0, B.v, 0.04, dt);
    // the gait: a mix that follows the speed (each leg's place in the clock slides over to the next gait's)
    const v = B.v, turning = Math.abs(B.w) > 0.25, going = v > 0.03 || turning, wants = going || ask || !!dy;
    if (ask || dy) { B.pose = 'stand'; B.act = null; }   // (a pose asked for while it still slows down waits its turn)
    // (from sitting to lying and back the hind paws stay where they stand: it is the body that goes forward over the floor, and
    // back. And getting up, they step back only once there is room for a knee)
    if (B.pose !== B.shW) { const a = B.shW, b = B.pose; B.shW = b; const d = a === 'sit' && LOW[b] ? 0.073 : b === 'sit' && (a === 'loaf' || a === 'sphinx') ? -0.073 : 0; B.shift = d ? { d, t: 0, u: 0 } : null; }
    if (B.shift) { const q = B.shift; if (wants) B.shift = null; else { q.t += dt; const u = along(clamp((q.t - 0.08) / 0.62, 0, 1)), m = (u - q.u) * q.d; q.u = u; B.x += Math.sin(B.yaw) * m; B.z += Math.cos(B.yaw) * m; if (u >= 1) B.shift = null; } }
    B.yawn = 0; B.lick = 0; B.pat = 0; B.earFlat = Math.max(B.earBack || 0, 0.24 * sm(0.70, 0.95, B.lidWant)); B.whisk = B.whiskT || 0; B.earT[0] = B.earW[0]; B.earT[1] = B.earW[1]; if (B.vNow === 'curl') B.earT[B.side < 0 ? 0 : 1] -= 1.15;   // (curled up, the ear it lies towards is folded along the head)
    const W = readPose(B.W, POSES[via(B, wants ? 'stand' : B.pose, roll && (told || B.jumpQ) ? dt * 1.5 : dt)] || POSES.stand, B.side); if (roll && (told || B.jumpQ)) W.q *= 1.5; if (B.act && !wants && (B.act.k !== 'stretch' || B.act.t > 0 || S.hy - B.y > 0.205)) { if (ACTS[B.act.k](B, W, B.act, B.act.t += dt, dt)) B.act = null; }
    { const dn = !wants && !B.act && POSES[B.pose].down, k = dn ? (B.sink || 0) * (1 - (B.petW || 0)) : 0; B.sk = ease(B.sk || 0, k, k > (B.sk || 0) ? 0.55 : 0.10, dt); if (dn && B.sk > 0.001) { W.neck = mix(W.neck, dn.neck, B.sk); W.up -= (dn.low || 0) * B.sk; for (let i = 0; i < 2; i++) { W.f[i].ry -= (dn.paw || 0) * B.sk; W.f[i].a += (dn.low || 0) * B.sk; W.f[i].toe += (dn.low || 0) * B.sk; } } }   // (its head sinks slowly and comes up at once)
    // (a tail that is hunted is laid out behind and swept to and fro)
    if (B.teas > 0.01) { const p = B.teas, w = Math.sin(B.t * 2.1) + 0.45 * Math.sin(B.t * 5.2 + 1); W.tw = mix(W.tw, 0.10 * w, p); W.ts = mix(W.ts, 0.17 * w, p); W.tt += 0.35 * Math.sin(B.t * 5.2) * p; }
    W.tt += B.flick || 0; if (B.rub) { W.roll += B.rub; }
    if (B.pose === 'greet' || B.glad) { const o = B.odd * TAU; W.tu += 0.13 * Math.sin(o) + 0.07 * Math.sin(B.t * 0.9 + o); W.tt += 0.22 * Math.sin(B.t * (1.1 + 0.5 * B.odd) + o); }   // (no two tails alike)
    { // (something small and near on the floor: it bends down to it, the weight back so that a paw is free)
      const l = B.look, on = l.on && B.pose === 'stand' && !B.jump && !B.stalk && !(B.act && !/^(bat|nose)$/.test(B.act.k)) ? (1 - sm(0.24, 0.36, hyp(l.x, l.z))) * (1 - sm(0.05, 0.11, l.y)) * (1 - sm(0.25, 0.7, B.v)) * sm(-0.02, 0.06, l.z) : 0;
      const p = Math.max(B.stoop = ease(B.stoop || 0, on, on ? 0.10 : 0.22, dt), B.nose && !wants ? 0.75 : 0); if (p > 0.01) { W.up -= 0.15 * p; W.neck -= 0.78 * p; W.hy -= 0.014 * p; W.sz -= 0.010 * p; } }
    if (B.washd > 0.01) {   // (it leans in to it, gives a little under every stroke, the ear on that side laid by)
      const p = B.washd, k = B.washS || 1; W.lid = Math.max(W.lid, 0.96 * p); if (!W.hw) { W.hw = 1; W.hq = 5; } W.hup += (-0.10 + 0.10 * Math.sin(B.t * 0.62)) * p; W.hroll -= k * (0.34 + 0.14 * Math.sin(B.t * 0.8 + 1)) * p; W.hyaw += k * (0.16 + 0.12 * Math.sin(B.t * 0.55)) * p; W.roll -= k * 0.09 * p;
      W.nu = -0.055 * (B.washL || 0) * p; W.nr = -k * 0.03 * (B.washL || 0) * p; B.earFlat = Math.max(B.earFlat, 0.25 * p); B.earT[k > 0 ? 0 : 1] = -0.45 * p; }
    if (B.flin > 0.01) { const p = B.flin, k = B.fliS || 1; W.sz -= 0.030 * p; W.bz = -0.034 * p; W.bh = -0.016 * p; W.nu = 0.20 * p; W.ny = -k * 0.42 * p; W.nr = k * 0.20 * p; W.lid = Math.max(W.lid, 0.85 * p); B.earFlat = Math.max(B.earFlat, 0.95 * p); }
    if (B.petW) { const p = B.petW; W.sx += (B.petX || 0) * p; W.roll += (B.petR || 0) * 0.12 * p; W.up -= 0.16 * p * (B.petRump || 0); W.neck += 0.16 * p * (B.petHead || 0); if (!W.hw) { W.hw = 1; W.hyaw = 0.10 * Math.sin(B.t * 0.9); W.hup = 0.22 * (B.petHead || 0); W.hroll = (B.petR || 0) * 0.9 + 0.12 * Math.sin(B.t * 1.3); W.hq = 5; } W.lid = Math.max(W.lid, 0.95 * p); W.tu = mix(W.tu, 1.25, B.pose === 'greet' ? p : 0); }
    const run = sm(V.walk * 1.75, V.walk * 1.95, v), trot = sm(V.walk * 0.92, V.walk * 1.12, v) * (1 - run), gw = B.gw;
    gw[0] = ease(gw[0], 1 - trot - run, 0.10, dt); gw[1] = ease(gw[1], trot, 0.10, dt); gw[2] = ease(gw[2], run, 0.10, dt);
    const gb = run > 0.5 ? 2 : trot > 0.5 ? 1 : 0, g = GAIT[gb];
    for (let i = 0; i < 4; i++) { const d = frac(g.off[i] - B.off[i] + 0.5) - 0.5; B.off[i] = frac(B.off[i] + clamp(d, -1.3 * dt, 1.3 * dt)); }
    const hz = clamp(1.898 * Math.pow(Math.max(v, 0.06), 0.628), turning ? 1.5 : 0.8, 3.05), hzw = Math.min(3.6, Math.abs(B.w) * 0.72);   // (turning on the spot: small quick steps)
    B.hz = ease(B.hz, Math.max(hz, hzw), 0.08, dt);
    let busy = false; for (const f of B.feet) if (f.sw && !f.pose) busy = true;
    if (going || busy) B.ph = frac(B.ph + B.hz * dt);
    const sy = Math.sin(B.yaw), cy = Math.cos(B.yaw), am = clamp(v / 0.45, 0, 1), k = mix(0.45, 1, am) * sm(0.09, 0.17, S.hy - B.y);
    for (let i = 0; i < 4; i++) {
      const f = B.feet[i], fr = i < 2, L = S.legs[i], w = W.f[i], j = fr ? 0 : 1, a0 = Z.legs[i].alpha + (fr ? 0.14 : 0), wz = w.z + w.st;
      L.out = spr(B, KO[i], going ? 0 : W.out, 8, dt);
      L.tw = Math.abs(L.tw || 0) + Math.abs(w.tw) < 0.004 ? 0 : ease(L.tw || 0, w.rel && !wants ? w.tw : 0, 0.07, dt);
      if (w.rel && !wants) { hold(B, i, w.rx, w.ry, w.rz, w.a, w.toe, w.w, dt); continue; }
      if (f.rel) loose(B, i, S.hy - B.y < 0.12 && (W.hy > 0.115 || !!B.shift));
      let toe = 0; const duty = mix(mix(GAIT[0].duty[i], GAIT[1].duty[i], gw[1]), GAIT[2].duty[i], gw[2]), p = frac(B.ph + B.off[i]);
      if (!going && f.sw && !f.pose) { f.pose = true; f.t = 0; f.s = 0; f.T = 0.20; f.fx = f.x; f.fy = f.y; f.fz = f.z; f.fyw = f.yw; }   // (it stops with a paw in the air: that paw steps down where it stands)
      if (going) {
        const nx = SIDE[i] * mix(w.x, GAIT[gb].nx[j], am), nz = w.z + (fr ? (-0.012 + 0.012 * gw[2]) * am : 0.036 * gw[2]), Tst = duty / B.hz;
        // a paw leaves the floor when its turn comes, or before that when the body has left it too far behind
        if (!f.sw || f.pose) {
          const h = B.G.P[Z.legs[i].up], dx = f.x - h[0], dz = f.z - h[2], back = -(dx * sy + dz * cy), lim = Z.legs[i].far, dy = h[1] - B.y - (fr ? Z.legs[i].rest[1] : 0), late = !f.sw && back > 0 && dx * dx + dz * dz + dy * dy > lim * lim;
          if (late || (p >= duty && (p - duty) / (1 - duty) < 0.7)) { f.sw = true; f.pose = false; f.fx = f.x; f.fy = f.y; f.fz = f.z; f.fyw = f.yw; f.s = 0; f.over = p < 0.12 || p > duty + 0.7 * (1 - duty); f.pp = p; }
        }
        if (f.sw && !f.pose) {
          // (it comes down when the clock says so, but no swing is quicker than a cat's: 0.13 s)
          if (p < f.pp - 0.3) f.over = true; f.pp = p; const left = f.over ? 0 : (1 - p) / B.hz; f.s = Math.min(1, f.s + dt * (1 - f.s) / Math.max(left, (1 - f.s) * 0.13, 1e-3));
          // where the body will be in the middle of this foot's next stand
          const v = B.vs, tl = Math.max(left, (1 - f.s) * 0.13) + Tst * 0.5, yl = B.yaw + B.w * tl * 0.85, ym = B.yaw + B.w * tl * 0.42, bx = B.x + Math.sin(ym) * v * tl, bz = B.z + Math.cos(ym) * v * tl;
          f.tx = bx + Math.cos(yl) * nx + Math.sin(yl) * nz; f.tz = bz - Math.sin(yl) * nx + Math.cos(yl) * nz; f.tyw = yl;
          const u = along(f.s), lift = mix(mix(GAIT[0].lift[j], GAIT[1].lift[j], gw[1]), GAIT[2].lift[j], gw[2]) * mix(0.6, 1, am) * (1 - 0.35 * B.low);
          f.x = mix(f.fx, f.tx, u); f.z = mix(f.fz, f.tz, u); f.y = mix(f.fy, B.y, u) + lift * arc(f.s); f.yw = f.fyw + wrap(f.tyw - f.fyw) * u;
          if (f.s >= 1) { f.sw = false; f.y = B.y; }
        } else if (!f.sw) f.y = ease(f.y, B.y, 0.02, dt); else poseFoot(B, i, f, B.x + cy * nx + sy * nz, B.z - sy * nx + cy * nz, dt, S.hy - B.y < (fr ? 0.125 : 0.158));
        if (!f.sw) { const d = wrap(f.yw - B.yaw); if (Math.abs(d) > 0.70) f.yw = B.yaw + (d > 0 ? 0.70 : -0.70); }   // (a paw left behind in a turn turns on its ball)
        // how steep the foot stands: the heel rises as the body passes over it, folds back as it swings, reaches out to land
        let a;
        if (!f.sw || f.pose) { const q = p < duty ? p / duty : 0; a = a0 + (fr ? mix(-0.16, 0, sm(0, 0.35, q)) + 0.70 * sm(0.72, 1, q) : mix(-0.14, 0, sm(0, 0.35, q)) + 0.72 * sm(0.5, 1, q)) * k; }
        else { const q = f.s, pk = fr ? 1.75 : 0.92; a = a0 + (q < 0.32 ? mix(fr ? 0.70 : 0.72, pk, sm(0, 0.32, q)) : mix(pk, fr ? -0.16 : -0.14, sm(0.36, 0.97, q))) * k; toe = (a - a0) * 0.85 * sm(0, 0.18, q) * sm(1, 0.80, q) - 0.22 * sm(0.7, 0.92, q) * sm(1, 0.97, q); }
        f.a = spr(B, KA[i], a, 70, dt); toe = spr(B, KT[i], toe, 60, dt);
      } else {
        poseFoot(B, i, f, B.x + cy * SIDE[i] * w.x + sy * wz, B.z - sy * SIDE[i] * w.x + cy * wz, dt, fr ? W.hy > 0.115 && S.hy - B.y < 0.125 : !!B.shift || (W.hy > 0.115 && S.hy - B.y < 0.158));
        f.a = spr(B, KA[i], !fr && w.a > 0.6 ? mix(0.5, w.a, sm(0.11, 0.17, S.hy - B.y)) : w.a, w.w, dt); toe = spr(B, KT[i], w.toe + (f.pose && f.sw ? 0.35 * Math.sin(PI * f.s) : 0), 26, dt);
      }
      L.rel = false; L.x = f.x; L.y = f.y + Z.legs[i].rest[1] + spr(B, KL[i], going || f.pose ? 0 : w.lift, 30, dt); L.z = f.z; L.a = f.a; L.toe = toe; L.yw = f.yw;
    }
    // the trunk over the feet: each end dips as its feet land (walk), both bounce (trot), the back folds and opens (run)
    const c2 = (o, x) => Math.cos(2 * TAU * (x - o)), c1 = (o, x) => Math.cos(TAU * (x - o)), ph = B.ph, Wk = gw[0] * am, Tq = gw[1], Rn = gw[2], lw = B.low = ease(B.low, B.stalk && going ? 1 : 0, 0.2, dt);
    const dc = -0.0085 * Wk - 0.0050 * Wk * c2(0.26, ph) - 0.0085 * Tq * c2(0.27, ph) - 0.014 * Rn * c1(0.66, ph), dh = -0.0036 * Wk * c2(0.05, ph) - 0.0080 * Tq * c2(0.25, ph) - 0.012 * Rn * c1(0.12, ph);
    const fold = Rn * (-0.17 - 0.52 * c1(0.93, ph)), wq = going ? (B.move ? 13 : 9) : W.q;
    const hy = spr(B, 'hy', W.hy - (going ? 0.008 * Wk + 0.018 * Tq + 0.034 * Rn + 0.062 * lw : 0), wq, dt), up = spr(B, 'up', W.up - 0.10 * lw, wq, dt), bd = spr(B, 'bend', W.bend, wq, dt);
    S.hy = B.y + hy + dh; S.up = up + (dc - dh) / 0.20 - fold * 0.58; S.bend = bd + fold;
    // turns: the head and chest lead, the hips follow; a lean into a fast one
    const bn = spr(B, 'turn', clamp(B.w * 0.17 + clamp(dy, -1, 1) * 0.10, -0.85, 0.85), 11, dt), pt = spr(B, 'pt', W.turn, W.q, dt);
    const swy = 0.075 * Wk * Math.cos(TAU * (ph + 0.02)) + 0.035 * Tq * Math.cos(TAU * ph);
    S.turn = bn + pt + swy * 1.7; S.sway = -bn * 0.55 - pt * 0.35 - swy + spr(B, 'sw', W.sway, 24, dt); S.yaw = B.yaw;
    B.lean = ease(B.lean, clamp(-B.w * B.v * 0.075, -0.30, 0.30) + (B.rub || 0), 0.10, dt);
    const rl = spr(B, 'rl', W.roll, W.q, dt); let sx = spr(B, 'sx', W.sx, W.q * 1.5, dt) + 0.006 * Wk * Math.sin(TAU * (ph + 0.06));
    S.roll = B.lean + rl + 0.080 * Wk * Math.sin(TAU * (ph + 0.03)); S.twist = spr(B, 'pw', W.twist, W.q, dt) - B.lean * 0.5 - 0.080 * Wk * (0.9 * Math.sin(TAU * (ph + 0.28)) + 0.7 * Math.sin(TAU * (ph + 0.03)));
    // (on its side or its back: the bends are meant as seen from above, turn along the floor and bend off it, however far round it lies)
    const fl = B.floor = ease(B.floor || 0, going ? 0 : W.floor, 0.09, dt); if (fl > 0.01) { const m = B.G.R[IX.back], l = hyp(m[3], m[4]) || 1, ux = m[3] / l, uy = m[4] / l, h = S.turn, u = S.bend; S.turn = mix(h, u * ux + h * uy, fl); S.bend = mix(u, u * uy - h * ux, fl); }
    let sz = spr(B, 'sz', W.sz, W.q, dt); if (!going) { const st = B.pose === 'sit'; sx += W.bx; sz += st ? W.bz * 0.2 : W.bz; if (st) S.up -= W.bz * 4.5; S.sway += W.bs; S.roll += W.br; S.hy += st ? W.bh * 0.3 : W.bh; }   // (quick small movements, on top of where the pose is going: the springs would swallow them. Who sits leans from the hips)
    S.hx = B.x + cy * sx + sy * sz; S.hz = B.z - sy * sx + cy * sz;
    // the blades ride up over the leg that bears
    for (let i = 0; i < 2; i++) { const q = frac(ph + B.off[i]), st = B.feet[i].sw ? 0 : Math.sin(PI * clamp(q / 0.66, 0, 1)); S.slide[i] = spr(B, KS[i], going ? (0.024 * st + 0.006) * (Wk + 0.6 * Tq) - 0.002 + 0.010 * lw : -0.013 * sm(0.5, 1.1, S.up) + (B.pose === 'crouch' ? 0.014 : 0), 22, dt); }   // (sitting, their top edges sink between the neck and the back)
    B.move = going;
    { const a = clamp((v - (B.vl === undefined ? v : B.vl)) / Math.max(dt, 1e-3), -6, 6), I = B.iner || (B.iner = [0, 0]); B.vl = v; B.ac = ease(B.ac || 0, a, 0.05, dt); I[1] += (-81 * I[0] - 5.6 * I[1] - 5.2 * B.ac) * dt; I[0] += I[1] * dt; S.up -= 0.30 * I[0]; }
    const T = S.tail, wv = Math.sin(TAU * ph + 0.6), gl = B.tailUp = ease(B.tailUp, B.glad && Tq + Rn < 0.6 ? 1 : 0, 0.35, dt);
    T.wa = ease(T.wa || 0, going ? 0.115 * Wk + 0.05 * Tq + 0.05 * Rn : W.wa, 0.25, dt); T.wp = going ? ph : frac(B.t * W.wf); T.kick = 0.75 * B.iner[0];
    T.up = spr(B, 'tu', going ? mix(mix(mix(-0.66, -0.26, Tq), 0.10, Rn), 1.25, gl) : mix(W.tu, 1.25, wants ? gl : 0), 4.5, dt) + (B.tB = ease(B.tB || 0, going ? Rn : 0, 0.12, dt)) * 0.24 * c1(0.10, ph) + (B.tC = ease(B.tC || 0, going ? Tq : 0, 0.12, dt)) * 0.045 * c2(0.10, ph);   // (the beat of the run goes into the tail past its spring, and down it with a lag)
    T.curl = spr(B, 'tc', going ? mix(mix(0.155, 0.075, Tq + Rn), -0.02, gl) : W.tc, 4.5, dt) + 0.045 * B.tB * c1(0.36, ph) + 0.010 * B.tC * c2(0.24, ph); T.tip = spr(B, 'tt', going ? mix(0.26 * Wk, 0.42, gl) : W.tt, 4, dt); T.wrap = spr(B, 'tw', going ? 0 : W.tw, 3.2, dt); T.ring = spr(B, 'tg', W.tg, 3.2, dt); T.hook = spr(B, 'th', W.th, 3.2, dt); T.lie = spr(B, 'tl', going ? 0 : W.tl, 4, dt);
    T.side = spr(B, 'ts', going ? 0.062 * wv * (Wk + 0.5 * Tq) - B.w * 0.03 + 0.42 * (B.rubT || 0) : W.ts + (W.lid > 0.9 ? 0 : 0.05 * nz(B.t * 0.5 + 3)), 7, dt);
    S.neck = spr(B, 'nk', going ? mix(mix(mix(0.08, 0.0, Tq), -0.14, Rn), -0.30, lw) + 0.25 * gl : W.neck, going ? 8 : 4.5, dt) - 0.35 * B.iner[0];
  }
  // a foot of a pose: taken to its place in a small step, one at a time
  function poseFoot(B, i, f, tx, tz, dt, wait) {
    const d = Math.hypot(tx - f.x, tz - f.z), dy = Math.abs(wrap(B.yaw - f.yw));
    if (!f.sw) {
      f.y = ease(f.y, B.y, 0.04, dt); if (wait) return;
      if (d > 0.014 || dy > 0.35) {
        if (d < 0.09 && dy <= 0.35 && f.lx !== undefined && hyp(tx - f.lx, tz - f.lz) < 0.010) return;   // (it stepped there already and stands as near as its leg lets it: no treading on the spot)
        let others = 0; for (let j = 0; j < 4; j++) if (j !== i && B.feet[j].sw && B.feet[j].s < 0.75) others++;
        if (!others) { f.sw = true; f.pose = true; f.t = 0; f.T = clamp(0.16 + d * 1.0, 0.18, 0.34); f.fx = f.x; f.fy = f.y; f.fz = f.z; f.fyw = f.yw; f.s = 0; }
      }
      return;
    }
    if (!f.pose) return;
    f.t += dt; f.s = clamp(f.t / f.T, 0, 1); const u = along(f.s);
    // (where it steps to changes with the pose: it bends its way there, and takes longer over it when that comes late)
    if (f.t <= dt * 1.5) { f.gx = tx - B.x; f.gz = tz - B.z; f.gu = f.gw = 0; } else { const ex = tx - B.x - f.gx, ez = tz - B.z - f.gz, w = 30; if (hyp(ex, ez) > 0.025 && f.s > 0.35) f.t -= dt * 0.7 * f.s; f.gu += (w * w * ex - 2 * w * f.gu) * dt; f.gw += (w * w * ez - 2 * w * f.gw) * dt; f.gx += f.gu * dt; f.gz += f.gw * dt; } tx = B.x + f.gx; tz = B.z + f.gz;
    f.lx = tx; f.lz = tz; f.x = mix(f.fx, tx, u); f.z = mix(f.fz, tz, u); f.yw = f.fyw + wrap(B.yaw - f.fyw) * u; f.y = mix(f.fy, B.y, u) + arc(f.s) * clamp(0.008 + Math.hypot(tx - f.fx, tz - f.fz) * 0.16, 0.008, 0.028) * (f.fy > B.y + 0.03 ? 0.2 : 1);
    if (f.s >= 1) { f.sw = false; f.pose = false; f.y = B.y; }
  }

  // Jumping: it gathers (longer while A is held: higher), the hind legs throw it, it folds up in the air and reaches down
  // with its forefeet, takes the landing on them, and the hinds come in behind
  const G9 = 9.81;
  const folded = B => Math.abs(B.S.bend) + Math.abs(B.S.turn) > 0.9 || Math.abs(B.S.roll) > 0.5;
  function jumpAsk(B, o) {
    if (B.jump) return false;
    o = o || {}; const run = B.v > 0.6;
    B.act = null; B.pose = 'stand'; if (folded(B)) { B.jumpQ = { o, till: B.t + 1.3 }; return true; }   // (out of its sleep: it gets its legs under it first)
    B.jumpQ = null; B.vTo = B.vNow = 'stand'; B.vL = []; B.vI = 0;   // (whatever way it was getting up by ends here)
    B.jumpN = (B.jumpN || 0) + 1; B.jump = { k: 'gather', t: 0, held: !!o.held, min: Math.max(o.gather || 0, o.slow ? 0.40 : o.quick ? 0.06 : run ? 0.10 : 0.17, (0.19 - (B.S.hy - B.y)) * 2.4), max: run ? 0.20 : 0.42, H: 0, vx: 0, y1: o.y === undefined ? B.y : o.y, run, high: o.high || 0, far: o.far || 0, yaw: o.yaw,
      dn: o.high && o.high < 0.13 && o.y !== undefined ? sm(0.08, 0.22, B.y - o.y) : 0 };   // (dn: off a table. It lets its front down first and reaches for the floor; it does not rear up)
    return true;
  }
  const JK = ['sz', 'hy', 'up', 'bend', 'turn', 'tu', 'tc', 'tt', 'tw', 'ts', 'nk', 'rl', 'pt', 'pw', 'sw', 'sx'];
  const CARRY = 0.75;   // (a leap carries on as it lands: ask for this much of the way, and the forepaws come down on it)
  function jumpStep(B, dt) {
    const S = B.S, J = B.jump, sy = Math.sin(B.yaw), cy = Math.cos(B.yaw), T = S.tail; J.t += dt; for (const l of S.legs) if (l.tw) l.tw = Math.abs(l.tw) < 0.01 ? 0 : ease(l.tw, 0, 0.05, dt);
    B.w = ease(B.w, 0, 0.08, dt);
    const air = (i, th, r, a, toe, w, x) => hold(B, i, x === undefined ? 0.006 : x, -Math.cos(th) * r, Math.sin(th) * r, a, toe, w, dt);   // (an angle ahead of straight down, and how long the leg is)
    if (J.k === 'gather') {
      if (!J.fz) J.fz = B.feet.map(f => Math.min((f.x - B.x) * sy + (f.z - B.z) * cy, 0.20));   // (a paw that is further ahead comes down there: it is not drawn back)
      if (J.yaw !== undefined) { const d = clamp(wrap(J.yaw - B.yaw), -0.5, 0.5) * (1 - Math.exp(-dt / 0.05)); B.yaw = wrap(B.yaw + clamp(d, -7 * dt, 7 * dt)); }   // (it turns to it as it crouches)
      const run = J.run, dn = J.dn, q = clamp(J.t / J.min, 0, 1), deep = J.deep = J.held || J.deep === undefined ? clamp((J.t - J.min) / (J.max - J.min), 0, 1) : J.deep;   // (how long A was held)
      B.v = ease(B.v, run ? B.v : Math.min(B.v, 0.05), 0.08, dt); B.x += sy * B.v * dt; B.z += cy * B.v * dt;
      S.hy = B.y + spr(B, 'hy', mix((run ? 0.150 : 0.118) - 0.018 * deep, 0.178, dn), run ? 26 : 17, dt); S.up = spr(B, 'up', mix((run ? 0.10 : 0.16) + 0.10 * deep, -0.36, dn), 17, dt); S.bend = spr(B, 'bend', mix(-0.34, -0.06, dn), 17, dt); S.neck = spr(B, 'nk', mix(0.30, -0.10, dn), 14, dt);
      S.turn = spr(B, 'turn', 0, 14, dt) + spr(B, 'pt', 0, 14, dt); S.sway = -S.turn * 0.55; B.lean = ease(B.lean, 0, 0.06, dt); S.roll = B.lean + spr(B, 'rl', 0, 16, dt); S.twist = spr(B, 'pw', 0, 14, dt) - B.lean * 0.5; S.yaw = B.yaw; const x = spr(B, 'sx', 0, 14, dt); S.hx = B.x + cy * x; S.hz = B.z - sy * x;
      T.up = spr(B, 'tu', -0.35, 9, dt); T.curl = spr(B, 'tc', 0.02, 9, dt); T.wrap = spr(B, 'tw', 0, 9, dt); T.tip = spr(B, 'tt', 0.3, 9, dt); T.side = spr(B, 'ts', 0, 9, dt);
      // the feet: hinds under it and flat for the push
      for (let i = 0; i < 4; i++) {
        const f = B.feet[i], L = S.legs[i], fr = i < 2, nx = SIDE[i] * (fr ? 0.026 : 0.032), nz = Math.max(fr ? 0.106 : -0.070, run && J.fz ? J.fz[i] : -9), gx = B.x + cy * nx + sy * nz, gz = B.z - sy * nx + cy * nz;
        if (f.rel) loose(B, i);
        // (out of a run: each paw goes there in one last quick step, whatever it was doing; from a stand, one after another)
        if (!J.set) { const d = Math.hypot(gx - f.x, gz - f.z); if (run || f.sw) { if (d > 0.03 || f.sw) { f.sw = f.pose = true; f.t = 0; f.s = 0; f.T = run ? J.min * (fr ? 0.75 : 0.95) : 0.12; f.fx = f.x; f.fy = f.y; f.fz = f.z; f.fyw = f.yw; } } }
        poseFoot(B, i, f, gx, gz, dt);
        f.a = spr(B, KA[i], fr ? 0.75 : 0.62, 16, dt); L.toe = spr(B, KT[i], 0, 20, dt); L.rel = false; L.x = f.x; L.y = f.y + Z.legs[i].rest[1]; L.z = f.z; L.a = f.a; L.yw = f.yw; L.out = spr(B, KO[i], 0, 12, dt);
      }
      J.set = true;
      // (not before its hind paws are down, whatever it was doing when it was asked)
      if (q >= 1 && (!J.held || J.t >= J.max) && (Math.max(B.feet[2].y, B.feet[3].y) < B.y + 0.012 || J.t > J.min + 0.16)) {
        J.k = 'air'; J.t = 0; const push = B.wantV > 0.05 ? clamp(B.wantV, 0.6, V.max) : 0;
        J.H = J.high || mix(run ? 0.30 : 0.34, run ? 0.42 : 0.62, deep); J.y0 = B.y; J.v0 = B.v; J.P = 0.085;
        // (the legs push for a moment, P: the speed grows evenly to vy; then it flies. H is the top of both together. Where
        // it comes down decides how long it flies, and that where it comes down: twice round is enough)
        for (let k = 0; k < 3; k++) {
          J.H = Math.max(J.H, J.y1 - B.y + (J.high ? 0.05 : 0.10)); J.vy = G9 * (-J.P / 2 + Math.sqrt(J.P * J.P / 4 + 2 * J.H / G9)); const h = J.vy * J.P / 2 - (J.y1 - J.y0); J.T = J.P + (J.vy + Math.sqrt(Math.max(0, J.vy * J.vy + 2 * G9 * h))) / G9;
          J.vx = J.vxWant !== undefined ? J.vxWant : J.far ? J.far / (J.T - 0.05) : Math.max(run ? B.v * 1.12 : 0.30, push ? Math.max(1.25, push * 0.95) : 0);
          if (!B.gnd || J.far || J.vxWant !== undefined) break; const l = J.vx * (J.T - 0.05) + 0.10, g = B.gnd(B.x + sy * l, B.z + cy * l, B.y + J.H - 0.12); if (Math.abs(g - J.y1) < 0.02) break; J.y1 = g;
        }
        J.back = J.vx < -0.05; J.lo = J.high && !J.dn ? 1 - sm(0.07, 0.24, J.high) : 0;   // (back: springs away backwards, down on its hind feet first. lo: a small hop is a flat one)
        J.up0 = S.up + S.bend * 0.5; J.bd0 = S.bend; J.nk0 = S.neck; J.tu0 = T.up; J.mid0 = S.hy - B.y + Math.sin(J.up0) * 0.092; J.off = false;
        B.flying = true; if (B.on) B.on('jump');
      }
    } else if (J.k === 'air') {
      // the body's middle flies its curve from the moment the legs push; for the first part of it the hinds are still down
      const t = J.t, u = t / J.T, fl = t - J.P, ty = fl < 0 ? J.vy * t * t / (2 * J.P) : J.vy * J.P / 2 + J.vy * fl - 0.5 * G9 * fl * fl, lead = clamp(t / J.P, 0, 1), hi = clamp((J.y1 - J.y0) / 0.3, 0, 1); B.v = mix(J.v0, J.vx, lead);
      B.x += sy * B.v * dt; B.z += cy * B.v * dt;
      const over = J.dn, back = J.back ? 1 : 0, pk = mix(mix(J.run ? 0.52 : 0.66, back ? 0.50 : 0.32, back ? 1 : J.lo), -0.62, over), dn = back ? 0.20 : mix(mix(-0.31, -0.22, J.lo), -0.12, hi), pit = u < 0.18 ? mix(J.up0, pk, sm(0, 0.18, u)) : mix(pk, dn, sm(0.20, 0.92, u));
      const tuck = mix(-0.42, -0.16, over); S.bend = u < 0.22 ? mix(J.bd0, 0.18, sm(0, 0.20, u)) : u < 0.55 ? mix(0.18, tuck, sm(0.24, 0.54, u)) : mix(tuck, 0.14, sm(0.58, 0.94, u));
      S.up = pit - S.bend * 0.5;
      // (the middle of the trunk: from the crouch to a little higher than standing, so the forelegs have room to reach down)
      S.hy = J.y0 + mix(J.mid0, 0.225 - 0.034 * J.lo * (1 - over), sm(0, 0.40, u)) + 0.020 * sm(0.55, 1, u) + ty - Math.sin(pit) * 0.092; S.hx = B.x; S.hz = B.z; S.yaw = B.yaw; S.turn = ease(S.turn, 0, 0.1, dt); S.sway = -S.turn * 0.55; S.roll = ease(S.roll, 0, 0.1, dt); S.twist = ease(S.twist, 0, 0.1, dt);
      S.neck = mix(J.nk0, 0.05, sm(0.1, 0.5, u)) + 0.42 * sm(0.60, 1, u);
      const td = mix(mix(-0.80, -0.35, Math.max(back, J.lo)), 0.35, over); T.up = u < 0.5 ? mix(J.tu0, td, sm(0, 0.3, u)) : mix(td, 0.75, sm(0.48, 0.95, u)); T.curl = ease(T.curl, 0.05, 0.1, dt); T.tip = 0.1; T.wrap = ease(T.wrap, 0, 0.05, dt); T.side = ease(T.side, 0, 0.05, dt);
      const upc = S.up + S.bend;   // (how the chest leans: the forelegs' angles are from the world's down)
      for (let i = 0; i < 2; i++) {
        const lg = i ? 0.03 : 0;
        if (over > 0.5) air(i, mix(0.62, 0.34, sm(0.1, 0.9, u)) - upc, mix(0.150, 0.198, sm(0, 0.40, u + lg)), 0.95 + upc * 0.8, -0.2, 22);
        else if (u < 0.17) air(i, 0.62 - upc * 0.3, 0.128, 1.95, 0.7, 24);
        else if (u < 0.54 || back) air(i, 0.62 - upc * 0.35, back ? 0.132 : 0.106, back ? 2.0 : 2.45, 0.95, 20);
        else air(i, mix(0.74, 0.24, sm(0.70, 1, u)) - upc, mix(0.165, 0.200, sm(0.60, 0.92, u + lg)), 0.95 + upc * 0.8, -0.25, 24);
      }
      for (let i = 2; i < 4; i++) {
        const f = B.feet[i], L = S.legs[i], hp = B.G.P[Z.legs[i].up], far = Math.hypot(hp[0] - f.x, hp[1] - f.y, hp[2] - f.z);
        if (!J.off && u < 0.25 && far < 0.232) { f.a = spr(B, KA[i], 1.95, 30, dt); L.toe = spr(B, KT[i], 0, 20, dt); L.rel = false; L.x = f.x; L.y = f.y + Z.legs[i].rest[1]; L.z = f.z; L.a = f.a; continue; }
        J.off = true; const lg = i === 3 ? 0.03 : 0;
        if (back) air(i, mix(0.35, -0.22, sm(0.35, 0.95, u)), mix(0.150, 0.205, sm(0.45, 0.95, u + lg)), 0.90, 0.1, 20);
        else if (u < 0.36) air(i, mix(-1.30, -0.70, J.lo), mix(0.232, 0.210, J.lo), mix(2.95, 2.0, J.lo), 0.5, 19);
        else if (u < 0.70) air(i, 0.12 + lg, 0.138, 1.45, 0.55, 13);
        else air(i, 0.80 + lg, mix(0.152, 0.182, sm(0.74, 1, u)), 0.85, 0.0, 18);
      }
      if (u >= 1) {
        J.k = 'land'; J.t = 0; J.Tl = mix(0.34, 0.11, sm(0.5, 1.8, B.wantV > 0.05 ? Math.min(J.vx, B.wantV) : 0)); B.y = J.y1; for (const k of JK) delete B.sp[k];
        set(B, 'hy', S.hy - B.y); set(B, 'up', S.up); set(B, 'bend', S.bend); set(B, 'tu', T.up); set(B, 'tc', T.curl); set(B, 'nk', S.neck); set(B, 'ch', 0, -1);
        for (let i = J.back ? 2 : 0, k = i + 2; i < k; i++) { loose(B, i); const f = B.feet[i]; f.sw = f.pose = false; f.fy = f.y; }
        B.flying = false; if (B.on) B.on('land', J.vy);
      }
    } else {
      // landed on its forefeet: they give, the hips come down behind, then it is up again (in a run it is stiffer: the
      // chest must not touch the floor)
      const Tl = J.Tl, u = J.t / Tl, st = mix(26, 16, sm(0.11, 0.30, Tl)); B.v = ease(B.v, B.wantV > 0.05 ? Math.min(J.vx, Math.max(B.wantV, 0.5)) : 0.0, 0.10, dt); B.x += sy * B.v * dt; B.z += cy * B.v * dt;
      const bk = J.back; S.hy = B.y + spr(B, 'hy', bk ? (u < 0.42 ? 0.150 : 0.214) : u < 0.45 ? 0.184 : 0.212, bk ? st : st * 0.74, dt); S.up = spr(B, 'up', bk ? (u < 0.35 ? 0.24 : 0.02) : u < 0.36 ? 0.26 : 0.03, bk ? 13 : st * (u < 0.36 ? 1.25 : 0.7), dt);
      S.bend = spr(B, 'bend', u < 0.42 ? (bk ? -0.36 : -0.52) : -0.05, bk ? 17 : u < 0.42 ? 17 : 11, dt); S.hx = B.x; S.hz = B.z; S.yaw = B.yaw; S.neck = spr(B, 'nk', 0.25, 12, dt); S.turn = spr(B, 'turn', 0, 10, dt); S.sway = -S.turn * 0.55;
      T.up = spr(B, 'tu', 0.0, 9, dt); T.curl = spr(B, 'tc', 0.08, 8, dt);
      for (let i = 0; i < 4; i++) {
        const f = B.feet[i], L = S.legs[i];
        if (i < 2 !== bk) { f.y = Math.max(B.y, ease(f.y, B.y, 0.008, dt)); f.a = spr(B, KA[i], bk ? 0.85 : u < 0.4 ? 0.62 : 0.93, 18, dt); L.toe = spr(B, KT[i], 0, 25, dt); L.rel = false; }
        else {
          const k = J.t - (i & 1 ? 0.03 : 0), nx = SIDE[i] * (bk ? 0.028 : 0.032), nz = bk ? 0.112 : -0.036;
          if (f.rel) { if (k < (bk ? 0.07 : 0.025)) { if (bk) hold(B, i, 0.006, -0.120, 0.080, 1.7, 0.6, 18, dt); else hold(B, i, 0.006, -0.110, 0.140, 0.8, 0, 18, dt); continue; } loose(B, i); f.T = bk ? 0.13 : 0.085; }
          if (f.sw) poseFoot(B, i, f, B.x + cy * nx + sy * nz, B.z - sy * nx + cy * nz, dt);
          f.a = spr(B, KA[i], 1.0, 18, dt); L.toe = spr(B, KT[i], 0, 20, dt); L.rel = false;
        }
        L.x = f.x; L.y = f.y + Z.legs[i].rest[1]; L.z = f.z; L.a = f.a; L.yw = f.yw;
      }
      if (u >= 1) { B.jump = null; B.pose = 'stand'; B.ph = 0.40; if (B.on) B.on('up'); }
    }
    S.slide[0] = ease(S.slide[0], 0, 0.06, dt); S.slide[1] = ease(S.slide[1], 0, 0.06, dt); set(B, 'sl0', S.slide[0]); set(B, 'sl1', S.slide[1]); B.move = true; B.gw[0] = 1; B.gw[1] = B.gw[2] = 0;
  }

  // What it does with itself. Each act bends the pose of the moment for as long as it lasts and says when it is over;
  // t: how long it has been going, a.s: the side it does it with.
  const HF = [0, 0, 0], HW = [0, 0, 0];
  // a foot's place given in the head's frame (m from its joint), as the shoulder or hip holding that foot sees it
  function atHead(B, i, x, y, z, w) { HF[0] = x; HF[1] = y; HF[2] = z; const G = B.G, h = IX.head; app(HW, G.R[h], HF); for (let j = 0; j < 3; j++) HW[j] += G.P[h][j]; atWorld(B, i, w); }
  function atWorld(B, i, w) {
    const l = Z.legs[i], G = B.G, b = l.f ? IX.chest : IX.hips, R = G.R[b];
    if (l.f) { app(T2, R, SHO[i]); for (let k = 0; k < 3; k++) T2[k] += G.P[b][k]; } else for (let k = 0; k < 3; k++) T2[k] = G.P[l.up][k];
    T3[0] = HW[0] - T2[0]; T3[1] = HW[1] - T2[1]; T3[2] = HW[2] - T2[2]; appT(T4, R, T3);
    w.rel = true; w.rx = l.s * T4[0]; w.ry = T4[1]; w.rz = T4[2];
  }
  // the head to a point, so that what sits at `o` of it (nose, mouth) comes to lie there: the neck reaches, then the body leans
  const NOSE = [0, -0.014, 0.0825], MOUTH = [0, -0.036, 0.072], CROWN = [0, 0.044, -0.012];
  function onHead(B, o, out) { const h = IX.head, G = B.G; app(out, G.R[h], o); for (let j = 0; j < 3; j++) out[j] += G.P[h][j]; return out; }
  const TIP = [0, 0, 0];
  function toPt(B, W, a, o, on, q, dt, nod) {
    const hp = B.G.P[IX.head]; if (!hp) return; onHead(B, o, TIP); const dx = a.x - hp[0], dy = a.y - hp[1], dz = a.z - hp[2], h = Math.hypot(dx, dz) || 1e-3, yw = clamp(wrap(Math.atan2(dx, dz) - B.yaw), -1.35, 1.35);
    const ex = (a.x - TIP[0]) * dx / h + (a.z - TIP[2]) * dz / h, ey = a.y - TIP[1]; if (dt > 0 && on > 0.3) { a.r = clamp((a.r || 0) + clamp(ex, -0.05, 0.05) * 5 * dt, -0.035, 0.065); a.h = clamp((a.h || 0) + clamp(ey, -0.05, 0.05) * 4 * dt, -0.12, 0.045); }
    const r = (a.r || 0) * on, d = (a.h || 0) * on; W.hw = 1; W.hq = q; W.hyaw = yw * mix(0.5, 1, on); W.hup = nod ? -(nod + clamp((-0.03 - (a.h || 0)) * 5, 0, 0.45)) * on : clamp(Math.atan2(dy, h) - Math.atan2(o[1], o[2]), -1.1, 0.7) * on; W.sz += r * Math.cos(yw); W.sx += r * Math.sin(yw); { const st = sm(0.11, 0.17, W.hy); W.neck += d * mix(2.5, 4.5, st) - Math.max(0, r) * 3.5; W.hy += Math.min(0, d) * 0.45 * st; W.up += Math.min(0, d) * 1.3 * st; }   // (one that lies does not press itself into the floor)
  }
  const up1 = (t, a, b) => sm(a, b, t), hat = (t, a, b, c, d) => sm(a, b, t) * sm(d, c, t);
  // the tongue over another's fur: strokes of just under half a second, five or six together, then another place
  const LC = 3.1, licks = t => hat(t % LC, 0.05, 0.2, 2.35, 2.55), lickAt = t => Math.sin(TAU * 2.35 * (t % LC)) * licks(t);
  const ACTS = {
    // licks a paw, wipes its face with it, licks it again
    wash(B, W, a, t) {
      const s = a.s || 1, i = s > 0 ? 0 : 1, w = W.f[i], T = a.T || 9; if (t > T) return true;
      const c = 3.9, LI = 1.75, q = Math.max(0, (t - 0.45) % c), on = hat(t, 0, 0.5, T - 0.5, T), pit = Math.asin(clamp(B.G.R[IX.chest][5], -1, 1));   // (a paw's angle is given from level in the room; the chest leans back)
      W.sx = -s * 0.015 * on; W.roll += -s * 0.08 * on; W.hw = 1; W.hq = 9;
      if (t > T - 0.35) { W.hw = 0; return false; }
      if (t < 0.45 || q < LI) {   // (the paw stands before the mouth, the tongue is drawn up over it: five strokes and a pause)
        const go = hat(q, 0.10, 0.26, LI - 0.28, LI - 0.08), l = Math.sin(TAU * 2.9 * q); W.hyaw = s * 0.20; W.hup = -0.50; W.hroll = -s * 0.14; W.nu = 0.15 * l * go; W.nr = -s * 0.05 * l * go; B.lick = (0.55 + 0.45 * l) * go; W.lid = Math.max(W.lid, 0.5); W.neck += -0.34;
        atHead(B, i, s * 0.006, -0.030, 0.090, w); w.a = pit - 3.05; w.toe = w.a - 0.93 + 0.72; w.tw = -s * 1.15; w.w = 13;   // (the forearm up, the wrist bent over: the paw hangs before its mouth)
      } else {   // (from behind the ear down over the eye to the nose, each time from further back; the head bows and turns under it)
        const n = 3, x = (q - LI) / (c - LI) * n, k = Math.floor(x), r = x - k, far = [0.45, 0.75, 1][k] || 1, u = 1 - far * (r < 0.36 ? sm(0.0, 0.34, r) : 1 - sm(0.38, 0.95, r)), away = Math.sin(PI * clamp(r / 0.36, 0, 1));
        W.hq = 17; W.hyaw = s * mix(0.34, 0.10, u); W.hup = mix(-0.98, -0.46, u); W.hroll = -s * mix(0.52, 0.06, u); W.lid = 1; W.neck += -0.36;
        atHead(B, i, s * (mix(0.047, 0.011, Math.pow(u, 1.2)) + 0.014 * away), mix(0.024, -0.036, u), mix(0.024, 0.090, u) + 0.012 * Math.sin(PI * u) + 0.012 * away, w); w.a = pit + mix(-1.55, -2.6, u); w.toe = w.a - 0.93 + mix(0.55, 0.70, u); w.tw = -s * 1.18; w.w = 24; B.earT[i] = -0.6 * (1 - u) * (1 - away); B.pat = 1 - u;
      }
      return false;
    },
    // the long stretch: a bow with the forelegs far out and a yawn, then forward with a hind leg trailing
    stretch(B, W, a, t) {
      const T = 5.0; if (t > T) return true;
      const bow = hat(t, 0.1, 1.0, 2.5, 3.1), fwd = hat(t, 3.0, 3.6, 4.3, 5.0), tr = 0.0035 * Math.sin(t * 46) * hat(t, 1.1, 1.4, 1.9, 2.3);
      W.q = 6.5; W.hy = mix(W.hy, 0.206, bow) + tr; W.up = mix(W.up, -0.62, bow) + 0.10 * fwd; W.bend = 0.42 * bow + 0.22 * fwd; W.neck = mix(W.neck, 0.55, bow); W.sz = -0.045 * bow + 0.050 * fwd;
      for (let i = 0; i < 2; i++) { const w = W.f[i]; w.z = mix(w.z, 0.226 - i * 0.012, bow); w.a = mix(w.a, 0.10, bow); w.toe = -0.25 * bow; }
      W.tu = mix(W.tu, 1.05, bow); W.tt = mix(W.tt, 0.35, bow); W.hw = bow; W.hyaw = 0; W.hup = 0.10 * bow; W.hroll = 0;
      yawnAt(B, W, t - 1.0);
      if (fwd > 0.02 && t < 4.5) { const i = a.s > 0 ? 2 : 3, w = W.f[i]; w.rel = true; w.rx = 0.006; w.ry = -0.155; w.rz = -0.165; w.a = 2.35; w.toe = 0.45; w.w = 9; }
      return false;
    },
    yawn(B, W, a, t) { yawnAt(B, W, t); W.hw = 1; W.hyaw = 0; W.hroll = 0; W.hup += 0.10 * hat(t, 0, 0.45, 1.5, 2.1); return t > 2.1; },
    // a hind foot behind the ear: it sits over on the other haunch, bends round to that side and brings the ear down to
    // the foot, eyes shut; bursts of quick strokes, a look round between them
    scratch(B, W, a, t) {
      const s = a.s || 1, i = s > 0 ? 2 : 3, w = W.f[i], T = a.T || 3.2; if (t > T) return true;
      const on = hat(t, 0.0, 0.55, T - 0.55, T - 0.05), burst = hat(t, 0.55, 0.68, T - 0.75, T - 0.6), v = Math.sin(TAU * 6.6 * t) * burst, pit = Math.asin(clamp(B.G.R[IX.hips][5], -1, 1));
      W.q = 7; W.up = mix(W.up, 1.02, on); W.bend = mix(W.bend, -0.86, on); W.turn += s * 0.72 * on; W.roll += -s * 0.30 * on; W.sx = -s * 0.030 * on; W.neck = mix(W.neck, 0.02, on);
      W.hw = 1; W.hq = 9; W.hyaw = s * 0.95 * on; W.hup = -0.30 * on; W.hroll = -s * 0.80 * on; W.nu = 0.020 * v; W.nr = 0.045 * v; W.lid = Math.max(W.lid, 0.95 * hat(t, 0.4, 0.6, T - 0.7, T - 0.5));
      if (t < T - 0.55) { atHead(B, i, s * (0.047 + 0.003 * v), 0.016 + 0.010 * v, 0.002 - 0.012 * v, w); w.a = pit - 1.15 + 0.42 * v; w.toe = 0.15 + 0.35 * v; w.w = t < 0.6 ? 11 : 46; }
      B.earT[s > 0 ? 0 : 1] = 0.45 * v; B.earFlat = Math.max(B.earFlat, 0.25 * on); W.jaw = 0;
      return false;
    },
    // low in front, eyes on it, the hindquarters shifting from foot to foot: about to pounce
    wiggle(B, W, a, t) {
      const T = a.T || 1.5, on = hat(t, 0.15, 0.4, T - 0.10, T), g = on * mix(0.35, 1, sm(0.1, T - 0.2, t)), ph = TAU * 3.1 * t, u = Math.sin(ph); W.q = 7;   // (it grows until it lets go; the head and the chest keep still)
      W.bs = 0.165 * u * g; W.br = 0.075 * u * g; W.bx = 0.006 * u * g; W.bh = 0.007 * Math.abs(u) * g; W.hy += 0.010 * on; W.up -= 0.05 * on; W.neck -= 0.06 * on;
      for (let i = 2; i < 4; i++) W.f[i].lift = Math.max(0, i === 2 ? -u : u) * 0.013 * g;   // (treading from one hind paw to the other)
      W.wa = 0.16 * on; W.wf = 1.9; W.tt = 0.3; return t > T;
    },
    // a paw at something on the floor (a.x, a.y, a.z): lifts it, waits a moment, strikes
    bat(B, W, a, t) {
      const s = a.s || 1, i = s > 0 ? 0 : 1, w = W.f[i], n = a.n || 1, c = 0.62, q = t % c, k = Math.floor(t / c); if (k >= n) return true;
      const f = B.G.P[Z.legs[i].up], sy = Math.sin(B.yaw), cy = Math.cos(B.yaw), up = q < 0.30 || q > 0.44; const hi = sm(0.09, 0.17, a.y - B.y) * (B.pose === 'sit' || a.soft ? 1 : 0); W.sx = -s * 0.012; W.bz = hi * (q < 0.30 ? -0.012 * sm(0.05, 0.25, q) : 0.020 * hat(q, 0.30, 0.34, 0.42, 0.52));
      if (q < 0.50) {
        if (up) { const o = mix(0.105, 0.082, hi), e = s * mix(0.010, 0.030, hi); HW[0] = f[0] + sy * o + cy * e; HW[1] = f[1] - mix(0.075, 0.004, hi); HW[2] = f[2] + cy * o - sy * e; w.a = mix(1.7, 0.7, hi); w.toe = mix(0.8, 0.75, hi); w.w = mix(17, 24, hi); }
        else { HW[0] = a.x; HW[1] = Math.max(a.y, B.y + 0.02); HW[2] = a.z; w.a = 0.6; w.toe = -0.2; w.w = 42; if (!a.hit || a.hit <= k) { if (q > 0.36) { a.hit = k + 1; if (B.on) B.on('bat', a); } } }
        atWorld(B, i, w);
      }
      return false;
    },
    // treading: one paw, then the other, eyes half shut
    knead(B, W, a, t) {
      const T = a.T || 6; if (t > T) return true; const on = hat(t, 0.2, 0.8, T - 0.7, T - 0.1);
      for (let i = 0; i < 2; i++) { const u = Math.sin(TAU * 0.85 * t + (i ? PI : 0)), w = W.f[i], up = Math.max(0, u) * on; w.w = 24; if (w.rel) { w.ry += 0.052 * up - 0.004 * on; w.rz += (0.016 * Math.max(0, -u) - 0.050 * up) * on; } else { w.lift = up * 0.036; w.z -= up * 0.012; } w.a += 0.85 * up - 0.05 * on; w.toe += (u > 0 ? 0.35 * u : 0.35 * u) * on; W.roll += (i ? -1 : 1) * 0.085 * u * on; W.sx += (i ? 1 : -1) * 0.008 * u * on; }
      W.lid = Math.max(W.lid, 0.55 * on); W.hroll += 0.07 * Math.sin(TAU * 0.85 * t - 0.5) * on; return false;
    },
    // on its back, all four paws in the air, twisting from side to side
    roll(B, W, a, t) {
      const T = a.T || 5.5, s = B.side < 0 ? -1 : 1; if (t > T) return true; const on = hat(t, 0.1, 0.8, T - 0.9, T), p = t * 3.7, wv = Math.sin(p) * on, w2 = Math.sin(p - 1.1) * on;   // (over on its back, and there it squirms: the shoulders one way, the hips after them)
      W.q = 6.5; W.roll = mix(W.roll, s * 2.75, on) + 0.42 * w2; W.hy = 0.055; W.floor = on; W.turn = 0.95 * wv; W.twist = s * -0.40 * on - 0.62 * Math.cos(p) * on; W.bend = 0.04; W.hw = 1; W.hyaw = s * 0.40 * on + 0.50 * wv; W.hup = (-0.05 + 0.16 * Math.sin(p * 0.5 + 1)) * on; W.hroll = mix(W.hroll, s * 1.75, on) - 0.30 * w2; W.hq = 7;
      for (let i = 0; i < 4; i++) { const w = W.f[i], u = Math.sin(p + (i % 2 ? 2.4 : 0) + (i > 1 ? 1.2 : 0)) * on; w.rel = true; w.w = 9; if (i < 2) { w.rx = 0.006; w.ry = -0.092 - 0.038 * u; w.rz = 0.074 + 0.020 * u; w.a = 2.25 - 0.55 * u; w.toe = w.a - 0.93 + mix(1.5, 0.35, 0.5 + 0.5 * u); } else { w.rx = 0.028; w.ry = -0.132 + 0.030 * u; w.rz = 0.042 - 0.034 * u; w.a = 1.15 + 0.15 * u; w.toe = 0.40 + 0.30 * u; } }
      W.lid = Math.max(W.lid, (0.35 + 0.35 * Math.sin(p * 0.5)) * on); W.wa = 0.22 * on; W.wf = 0.8; W.tt = 0.3 * Math.sin(t * 4); return false;
    },
    // its cheek against what it is offered: along one side, then the other, eyes shut, up on its toes
    bunt(B, W, a, t) {
      const T = a.T || 5, on = hat(t, 0, 0.4, T - 0.4, T); if (t > T) return true; const u = Math.sin(TAU * t / 2.6 + (a.s < 0 ? PI : 0)), v = Math.cos(TAU * t / 2.6 + (a.s < 0 ? PI : 0)), e = Math.sign(u) * Math.pow(Math.abs(u), 0.6);
      W.hw = 1; W.hq = 6; W.hyaw = (a.yaw || 0) - 0.55 * e * on; W.hroll = 0.62 * e * on; W.hup = (a.up || 0) * on + 0.10 * Math.abs(v); W.sx += 0.016 * e * on; W.sz += (0.022 + 0.016 * Math.abs(v)) * on; W.hy += 0.006 * on; W.neck += 0.10 * on; W.lid = Math.max(W.lid, 0.9 * on); W.roll += 0.05 * e * on; W.turn += -0.10 * e * on; B.earFlat = 0.18 * on; return false;
    },
    // its nose to a point (a.x, a.y, a.z: another's nose, kept up by whoever thinks): leans out to it, sniffing, a little
    // to one side and the other
    nose(B, W, a, t, dt) {
      const T = a.T || 3, on = hat(t, 0, 0.55, T - 0.45, T); if (t > T) return true; toPt(B, W, a, NOSE, on, 5.5, dt);
      W.hyaw += 0.10 * Math.sin(t * 2.3 + (a.s < 0 ? 2 : 0)) * on; W.hroll = 0.12 * Math.sin(t * 1.7 + 1) * on; W.hup += 0.022 * Math.sin(t * 21) * on; B.whisk = (0.5 + 0.3 * Math.sin(t * 25)) * on; W.lid = Math.max(W.lid, 0.22 * on); return false;
    },
    // washes someone: the tongue drawn up over the fur, four or five strokes, then another place
    lick(B, W, a, t, dt) {
      const T = a.T || 8, on = hat(t, 0, 0.6, T - 0.5, T), n = Math.floor(t / LC), l = lickAt(t) * on; if (t > T) return true;
      toPt(B, W, a, MOUTH, on, 8, dt, 0.62); W.nu = 0.25 * l; W.nr = 0.06 * l; W.bh = 0.006 * l; W.bz = 0.006 * l; W.hroll = 0.26 * Math.sin(n * 2.4 + 0.7) * on; W.hyaw += 0.16 * Math.sin(n * 1.7) * on; W.sx += 0.012 * Math.sin(n * 2.9 + 1) * on;
      B.lick = Math.max(0, 0.45 + 0.55 * l) * licks(t) * on; W.lid = Math.max(W.lid, 0.62 * on); W.neck += 0.05 * Math.sin(n * 2.1) * on; return false;
    },
    // on its back or its side, all four paws at whoever stands over it (a: their face)
    paddle(B, W, a, t) {
      const T = a.T || 5, on = hat(t, 0, 0.35, T - 0.4, T); if (t > T) return true;
      // (by turns: cuffs with one forepaw and the other, the hind legs drawn up; then holds on with both and kicks)
      const c = 2.7, q = (t + 0.3) % c, grip = a.s === 2 ? sm(0.2, 0.5, t) : hat(q, 1.45, 1.65, 2.5, 2.7), G = B.G, hp = G.P[IX.head], h = Math.hypot(a.x - hp[0], a.z - hp[2]) || 1e-3, k = Math.sign(W.roll || 1), kick = Math.sin(TAU * 4.0 * t);
      for (let i = 0; i < 4; i++) {
        const w = W.f[i], f = i < 2; if (!w.rel) continue;
        if (f) {
          const u = Math.sin(TAU * 1.55 * t + i * PI + 0.5 * Math.sin(t * 1.7)), e = mix(sm(-0.1, 0.85, u), 0.80 + 0.10 * kick, grip) * on, x0 = 0.004, y0 = -0.088 - 0.012 * u, z0 = 0.078;
          HW[0] = a.x; HW[1] = a.y - mix(0.0, 0.045, grip); HW[2] = a.z; atWorld(B, i, w);
          const l = Math.hypot(w.rx, w.ry, w.rz) || 1e-3, m = Math.min(1, 0.172 / l); w.rx = mix(x0, w.rx * m + (i ? 1 : -1) * k * 0.004 - 0.012 * grip, e); w.ry = mix(y0, w.ry * m, e); w.rz = mix(z0, w.rz * m, e);
          w.a = mix(2.35, mix(1.35, 1.9, grip), e); w.toe = w.a - 0.93 + mix(0.55, mix(-0.1, 0.8, grip), e); w.tw = -(i ? -1 : 1) * 0.7 * Math.max(grip, 1 - e) * on; w.w = 26;
        } else {
          // (both together, drawn up to its elbows, out, and raked down the length of the leg; back close to the belly)
          const c4 = TAU * 4.0 * t - (i - 2) * 0.35, u = 0.5 - 0.5 * Math.cos(c4 + 0.5 * Math.sin(c4)), o = 0.5 + 0.5 * Math.sin(c4), id = 0.016 * Math.sin(t * 2.7 + i * 1.9), g2 = grip * on;
          w.rx = 0.012; w.ry = mix(-0.112 + id, mix(-0.070, -0.205, u) - 0.022 * o, g2); w.rz = mix(0.052 + id, mix(0.106, 0.020, u) + 0.020 * o, g2); w.a = mix(0.75, mix(0.55, 1.45, u), g2); w.toe = mix(0.35, mix(0.75, -0.05, u), g2); w.w = mix(20, 75, grip);
        }
      }
      W.roll += k * (0.70 + 0.16 * Math.sin(t * 1.9)) * on; W.hy += 0.010 * on; W.q = 7; W.bs = 0.03 * kick * grip * on; W.br = 0.05 * Math.sin(TAU * 1.55 * t) * (1 - grip) * on;
      W.hw = 1; W.hq = 10; W.hyaw = clamp(wrap(Math.atan2(a.x - hp[0], a.z - hp[2]) - B.yaw), -1.3, 1.3) * on; W.hup = clamp(Math.atan2(a.y - hp[1], h), -0.2, 0.75) * 0.8 * on; W.hroll = k * mix(0.55, 0.95 + 0.12 * Math.sin(t * 2.3), on);
      W.twist += 0.16 * Math.sin(t * 2.6) * on; W.bend += (-0.30 - 0.34 * grip) * on; W.up += 0.16 * grip * Math.sin(TAU * 4.0 * t - 0.6) * on; B.earFlat = (0.55 + 0.3 * grip) * on; B.whisk = 0.5 * on; W.wa = 0.20 * on; W.wf = 1.1; B.yawn = 0.34 * grip * on; return false;
    },
    // on its side: all four legs pushed out as far as they go, the back hollow, the head laid back, a tremble; then loose
    sprawl(B, W, a, t) {
      const T = 3.0; if (t > T) return true; const on = hat(t, 0, 0.85, 1.75, 2.7), k = B.side < 0 ? -1 : 1, tr = 0.004 * Math.sin(t * 50) * hat(t, 0.8, 1.05, 1.5, 1.8); W.q = 6;
      for (let i = 0; i < 4; i++) { const w = W.f[i], f = i < 2, o = (i % 2 ? 1 : -1) * 0.012; if (!w.rel) continue; w.w = 8; w.ry = mix(w.ry, (f ? -0.110 : -0.165) + o, on); w.rz = mix(w.rz, (f ? 0.165 : -0.150) + tr + o, on); w.a = mix(w.a, f ? 0.75 : 2.30, on); w.toe = mix(w.toe, f ? 0.35 : 1.15, on); }
      W.bend += 0.34 * on; W.twist += k * 0.14 * on; W.neck = mix(W.neck, -0.08, on); W.hw = 1; W.hq = 5; W.hyaw = mix(W.hyaw, k * 0.20, on); W.hup = mix(W.hup, -0.26, on); W.hroll = mix(W.hroll, k * 1.28, on); W.lid = Math.max(W.lid, on); W.tu += 0.25 * on; W.tt -= 0.3 * on; B.earFlat = 0.35 * on; return false;
    },
    shake(B, W, a, t) { const T = 0.75, k = hat(t, 0, 0.12, T - 0.3, T); W.hw = 1; W.hq = 60; W.hup = -0.12; W.hyaw = 0.12 * k * Math.sin(TAU * 5.4 * t + 1); W.hroll = 0.55 * k * Math.sin(TAU * 5.4 * t); W.lid = k > 0.1 ? 0.9 : 0; B.earFlat = Math.max(0, 0.5 * k); return t > T; },
  };
  function yawnAt(B, W, t) { const k = hat(t, 0.22, 0.85, 1.45, 1.85), u = hat(t, 0, 0.45, 1.5, 2.0); if (t < 0 || t > 2) return; B.yawn = 1.5 * k;   // (the head goes back first, the chin clear of the chest)
    W.lid = Math.max(W.lid, sm(0.15, 0.5, k)); B.whisk = 0.6 * k; B.earFlat = 0.55 * k; W.hup += 0.50 * u; W.neck -= 0.28 * u; }

  // the face: looks where it is going or at what it watches, blinks, turns its ears, opens its mouth to meow
  function face(B, dt) {
    const S = B.S, L = B.look; let yw = 0, up = 0;
    const hp = B.G.P[IX.head];
    if (L.on && hp) {
      const dx = L.x - hp[0], dy = L.y - hp[1], dz = L.z - hp[2]; yw = wrap(Math.atan2(dx, dz) - B.yaw); up = Math.atan2(dy, Math.hypot(dx, dz));
      if (Math.abs(yw) > 2.2) { yw = 0; up = 0; }
    } else { yw = B.wantYaw !== null ? clamp(wrap(B.wantYaw - B.yaw), -1, 1) * 0.8 : 0; yw += B.tiltY || 0; up = B.move ? -0.10 : 0; }
    if (B.jump) { yw = 0; const J = B.jump; up = J.k === 'gather' ? 0.35 : J.k === 'air' ? mix(0.35, -0.45, sm(0.2, 0.8, J.t / J.T)) : 0; }
    const W = B.W, own = !B.jump && !B.move && W.hw > 0, hq = B.jump ? 14 : own ? W.hq : 8.5; let hy = own ? W.hyaw : clamp(yw, -1.25, 1.25), hu = own ? W.hup : clamp(up, -0.75, 0.85), hr = own ? W.hroll : B.tilt || 0;
    // (resting, its head sinks to where it lays it down: on its paws, on the floor)
    const dn = POSES[B.pose].down, sk = dn ? B.sk || 0 : 0; if (sk > 0.001) { const k = B.side < 0 ? -1 : 1; hy = mix(hy, k * dn.yaw, sk); hu = mix(hu, dn.up, sk); hr = mix(hr, k * dn.roll, sk); }
    if (own || sk > 0.4) { yw = hy; up = hu; }
    // (the eyes get there first, the head follows)
    S.look.yaw = spr(B, 'ly', hy, hq, dt); S.look.up = spr(B, 'lu', hu, hq, dt); S.look.roll = spr(B, 'lr', hr, own ? hq : 6, dt);
    if (own || B.flin > 0.01) { S.look.up += W.nu; S.look.roll += W.nr; S.look.yaw += W.ny; }   // (quick small strokes, on top of where the head is going)
    S.eye[0] = ease(S.eye[0], clamp(yw - S.look.yaw, -0.45, 0.45), 0.03, dt); S.eye[1] = ease(S.eye[1], clamp(up - S.look.up, -0.35, 0.35), 0.03, dt);
    // blinks: a quick one now and then; a slow one when it is fond of you
    B.nextBlink -= dt; if (B.nextBlink < 0) { B.blink = 1e-3; B.nextBlink = rnd(2.2, 7); }
    let lid = Math.max(B.lidWant, B.move ? 0 : W.lid); if (B.blink > 0) { B.blink += dt; const T = B.slow ? 1.1 : 0.17, q = B.blink / T; if (q >= 1) { B.blink = 0; B.slow = false; } else lid = Math.max(lid, Math.sin(PI * Math.pow(q, 0.8)) * 1.02); }
    // the meow: the mouth opens with the sound, the head lifts a little, the ears turn out
    let jaw = 0; if (B.meow > 0) { B.meow += dt; const q = B.meow / (B.meowT || 0.6); if (q >= 1) B.meow = 0; else { jaw = Math.pow(Math.sin(PI * clamp(q * 1.02, 0, 1)), 0.7) * (0.80 + 0.12 * Math.sin(q * 19)); lid = Math.max(lid, 0.28 * jaw); S.look.up += 0.16 * jaw; } }
    S.jaw = ease(S.jaw, Math.max(jaw, B.yawn || 0, 0.22 * (B.lick || 0)), 0.025, dt); S.tong = ease(S.tong || 0, B.lick || 0, 0.03, dt); S.lid = ease(S.lid, lid, B.blink > 0 ? 0.012 : 0.05, dt); S.low = ease(S.low, 0, 0.1, dt);
    for (let i = 0; i < 2; i++) { S.ear[i] = spr(B, 'e' + i, B.earT[i] + 0.10 * nz(B.t * 0.7 + i * 9), 18, dt); S.flat[i] = spr(B, 'f' + i, (B.earFlat || 0) + 0.3 * jaw, 12, dt); }
    S.pupil = ease(S.pupil, B.pupil === undefined ? 0.44 : B.pupil, 0.25, dt); S.whisk = ease(S.whisk, B.whisk || 0, 0.1, dt);
    B.bre = (B.bre || 0) + dt * TAU * (B.asleep ? 0.30 : B.move ? 0.9 : 0.42); S.breath = 0.0016 * (0.5 + 0.5 * Math.sin(B.bre)) * (B.asleep ? 2.1 : B.move ? 1.4 : 1);
  }

  // ------------------------------------------------------------------------------------------------------- MIND
  // What it does when nobody steers it: one thing at a time, near the person who called it, picked by chance among what
  // fits the moment. It comes when it is left behind, rubs along your legs, sits and washes, lies down, sleeps when it has
  // been left in peace, rolls over for you, stalks its ball. A stroke or a hand held low comes before all of that.
  //   O (the owner, in the cat's own coordinates): x, y, z the head; fx, fz the way it looks; hands [{ ok, x, y, z, v }]
  const REACH = 2.4;            // how far from you it settles by itself (m)
  const BR = 0.024;             // its ball's radius (m)
  const hyp = (a, b) => Math.sqrt(a * a + b * b);
  function makeMind(B) {
    B.gnd = (x, z, y) => groundAt(N, x, z, y);
    const N = { B, k: 'attend', t: 0, T: 4, step: 0, last: '', idle: 0, alone: 0, led: false, sx: 0, sz: 0, sy: 0, gazeT: 0, gx: 0, gy: 0, gz: 0, gk: 'you', actT: 3, flick: 0, earT: [1, 2], pet: 0, petAt: 0, purr: 0, side: 1, ball: makeBall(), tired: 0, say: null, buzz: null, surf: [], walls: [], hopT: 0, sniff: 0, met: 0, id: '', mates: [], soc: null, socAt: -99, seen: {}, sees: 0, restT: 0, drow: 0 };
    B.on = (ev, a) => heard(N, ev, a);
    return N;
  }
  const makeBall = () => ({ x: 0, y: BR, z: 0, vx: 0, vy: 0, vz: 0, q: [0, 0, 0, 1], on: false, floor: 0 });
  function heard(N, ev, a) {
    const B = N.B, b = N.ball;
    if (ev === 'land') { if (N.say) N.say('land', B.x, B.y, B.z, clamp(a / 3.2, 0.3, 1)); const d = hyp(b.x - B.x - Math.sin(B.yaw) * 0.16, b.z - B.z - Math.cos(B.yaw) * 0.16); if (b.on && d < 0.13 && Math.abs(b.y - B.y) < 0.1) { if (Math.random() < 0.35) { b.vx = b.vz = 0; } else knock(N, rnd(0.6, 1.5), rnd(-0.7, 0.7)); } }
    if (ev === 'bat' && a.toy) { const M = mateOf(N, a.toy), t = M && M.ball; if (t && hyp(t.x - a.x, t.z - a.z) < 0.14) { const q = Math.atan2(M.B.x - t.x, M.B.z - t.z) + rnd(-0.35, 0.35), v = rnd(0.9, 1.5); N.hit = [a.toy, (N.hit ? N.hit[1] : 0) + 1, Math.sin(q) * v, Math.cos(q) * v]; if (N.say) N.say('ball', t.x, t.y, t.z, 0.7); } return; }
    if (ev === 'bat' && a.soft) return;
    if (ev === 'bat') { if (b.on && hyp(b.x - a.x, b.z - a.z) < 0.09) knock(N, rnd(0.5, 1.9), rnd(-0.8, 0.8)); }
    if (ev === 'jump' && N.say) N.say('hop', B.x, B.y, B.z, 0.6);
  }
  function knock(N, v, off) { const b = N.ball; let a = N.B.yaw + off; for (const M of N.mates) if (M.keeps === N.id) { const d = hyp(M.B.x - b.x, M.B.z - b.z); a = Math.atan2(M.B.x - b.x, M.B.z - b.z) + off * 0.35; v = clamp(0.35 + d * 0.95, 0.6, 2); break; } b.vx = Math.sin(a) * v; b.vz = Math.cos(a) * v; b.vy = rnd(0, 0.7); if (N.say) N.say('ball', b.x, b.y, b.z, clamp(v / 1.6, 0.3, 1)); }
  // the ball: rolls, slows on the carpet, hops a little, turns back at a wall and not far from you
  function ballStep(N, O, dt) {
    const b = N.ball, B = N.B; if (!b.on) return; if (b.held) { if (N.k === 'play' && N.step === 5 && !N.led) return; b.held = false; }   // (in its paws)
    const fl = groundAt(N, b.x, b.z, b.y) + BR, air = b.y > fl + 0.002;
    if (air || b.vy > 0) { b.vy -= 9.81 * dt; b.y += b.vy * dt; if (b.y <= fl) { b.y = fl; if (b.vy < -0.5 && N.say) N.say('ball', b.x, b.y, b.z, clamp(-b.vy / 3, 0.1, 0.8)); b.vy = b.vy < -0.35 ? -b.vy * 0.48 : 0; } } else { b.y = fl; b.vy = 0; }
    let v = hyp(b.vx, b.vz); if (v > 0) { const k = Math.max(0, v - (air ? 0.02 : 0.42 + 0.25 * v) * dt) / v; b.vx *= k; b.vz *= k; v *= k; if (v < 0.012 && !air) b.vx = b.vz = v = 0; }
    if (v > 0 && N.surf.length && solid(N, b.x + b.vx * dt, b.z + b.vz * dt, b.y, BR)) { const ox = solid(N, b.x + b.vx * dt, b.z, b.y, BR), oz = solid(N, b.x, b.z + b.vz * dt, b.y, BR); if (ox || !oz) b.vx *= -0.5; if (oz || !ox) b.vz *= -0.5; }
    b.x += b.vx * dt; b.z += b.vz * dt;
    const dx = b.x - O.x, dz = b.z - O.z, d = hyp(dx, dz); if (O.ok && d > 2.9 && b.vx * dx + b.vz * dz > 0) { const n = (b.vx * dx + b.vz * dz) / (d * d) * 1.5; b.vx -= dx * n; b.vz -= dz * n; }
    for (const w of N.walls) { const s = (b.x - w.x) * w.nx + (b.z - w.z) * w.nz, a = (b.x - w.x) * -w.nz + (b.z - w.z) * w.nx; if (Math.abs(a) < w.r && s * w.in < BR && s * w.in > -0.15) { const q = (b.vx * w.nx + b.vz * w.nz) * w.in; if (q < 0) { b.vx -= 1.6 * q * w.in * w.nx; b.vz -= 1.6 * q * w.in * w.nz; } } }
    // walked into, and pushed by a hand
    const hx = B.x + Math.sin(B.yaw) * 0.13, hz = B.z + Math.cos(B.yaw) * 0.13; for (let i = 0; i < 2; i++) { const px = i ? hx : B.x, pz = i ? hz : B.z, ex = b.x - px, ez = b.z - pz, e = hyp(ex, ez); if (e < 0.085 && e > 1e-4 && Math.abs(b.y - B.y) < 0.12 && B.v > 0.1) { const f = Math.max(0, B.v * 1.25 - (b.vx * ex + b.vz * ez) / e); b.vx += ex / e * f; b.vz += ez / e * f; } }
    for (const h of O.hands) if (h.ok) { const ex = b.x - h.x, ey = b.y - h.y, ez = b.z - h.z, e = Math.sqrt(ex * ex + ey * ey + ez * ez); if (e < 0.075 && e > 1e-4) { const p = 0.075 - e; b.x += ex / e * p; b.z += ez / e * p; b.vx = h.vx * 1.1 + ex / e * 0.15; b.vz = h.vz * 1.1 + ez / e * 0.15; if (h.vy > 0.4) b.vy = Math.min(2.5, h.vy); } }
    roll(b, v, dt);
  }

  function roll(b, v, dt) { if (v > 0) { const a = v * dt / BR * 0.5, s = Math.sin(a), ax = b.vz / v * s, az = -b.vx / v * s, w = Math.cos(a), q = b.q, x = q[0], y = q[1], z = q[2], c = q[3]; q[0] = w * x + ax * c - az * y; q[1] = w * y + az * x - ax * z; q[2] = w * z + az * c + ax * y; q[3] = w * c - ax * x - az * z; const l = Math.hypot(q[0], q[1], q[2], q[3]); for (let i = 0; i < 4; i++) q[i] /= l; } }

  // Real surfaces (an AR session that lists its room's planes): tops it can stand on, walls it keeps inside
  function groundAt(N, x, z, y) { let g = 0; for (const s of N.surf) if (s.y > g && s.y <= y + 0.05 && inside(s, x, z, -0.02)) g = s.y; return g; }
  function inside(s, x, z, m) {   // (m: how far inside its edge)
    const p = s.p, n = p.length; let c = false, near = 9;
    for (let i = 0, j = n - 1; i < n; j = i++) {
      const a = p[i], b = p[j]; if ((a[1] > z) !== (b[1] > z) && x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
      const ex = b[0] - a[0], ez = b[1] - a[1], t = clamp(((x - a[0]) * ex + (z - a[1]) * ez) / (ex * ex + ez * ez + 1e-9), 0, 1), d = hyp(x - a[0] - ex * t, z - a[1] - ez * t); if (d < near) near = d;
    }
    return (c ? near : -near) >= m;
  }
  // in the way: a sofa, a bed, a cupboard (a table it can walk under), from where the cat stands
  function solid(N, x, z, y, m) { for (const s of N.surf) if (s.solid && s.y > y + 0.08 && inside(s, x, z, -m)) return true; return false; }
  // its shoulders and its rump never go into the sofa: the front of it turns them aside as they come near (0.09 m)
  function keepOut(N, dt) {
    const B = N.B;
    // (nor its nose into a wall: pushed back from it, slower as it comes near, in a leap too)
    for (const w of N.walls) { const s = ((B.x - w.x) * w.nx + (B.z - w.z) * w.nz) * w.in, a = (B.x - w.x) * -w.nz + (B.z - w.z) * w.nx; if (Math.abs(a) > w.r || s > 0.17 || s < -0.4) continue; const k = Math.min(0.17 - s, (0.6 + 6 * (0.17 - s)) * dt); B.x += w.nx * w.in * k; B.z += w.nz * w.in * k; const into = -(Math.sin(B.yaw) * w.nx + Math.cos(B.yaw) * w.nz) * w.in; if (into > 0.3 && !B.jump) B.v = ease(B.v, B.v * (1 - into), 0.05, dt); }
    if (!N.surf.length || B.jump) return; const sy = Math.sin(B.yaw), cy = Math.cos(B.yaw); let mx = 0, mz = 0;
    for (const s of N.surf) if (s.solid && s.y > B.y + 0.08) for (let e = -1; e < 2; e += 2) {
      const x = B.x + sy * 0.12 * e, z = B.z + cy * 0.12 * e, p = s.p, n = p.length; let c = false, near = 9, nx = 0, nz = 0;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const a = p[i], b = p[j]; if ((a[1] > z) !== (b[1] > z) && x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
        const ex = b[0] - a[0], ez = b[1] - a[1], t = clamp(((x - a[0]) * ex + (z - a[1]) * ez) / (ex * ex + ez * ez + 1e-9), 0, 1), qx = x - a[0] - ex * t, qz = z - a[1] - ez * t, d = hyp(qx, qz); if (d < near) { near = d; nx = qx; nz = qz; }
      }
      const deep = 0.09 + (c ? near : -near); if (deep <= 0 || near < 1e-5) continue; const k = (c ? -1 : 1) / near * Math.min(deep, (0.5 + 4 * deep) * dt); mx += nx * k; mz += nz * k;
    }
    if (!mx && !mz) return; B.x += mx; B.z += mz; const l = hyp(mx, mz), into = -(mx * sy + mz * cy) / l; if (into > 0.3) B.v = ease(B.v, B.v * (1 - into), 0.05, dt);
  }
  // off the edge of what it stands on: it hops down there (never walks on air); what it stood on is gone: it comes down
  function edge(N) {
    const B = N.B; if (B.y < 0.05 || B.jump) return false; const sy = Math.sin(B.yaw), cy = Math.cos(B.yaw);
    if (B.v > 0.05 && B.wantV > 0 && B.wantYaw !== null && Math.abs(wrap(B.wantYaw - B.yaw)) < 0.7) { const g = groundAt(N, B.x + sy * 0.13, B.z + cy * 0.13, B.y); if (g < B.y - 0.05) return jumpAsk(B, { quick: true, high: 0.06, y: groundAt(N, B.x + sy * 0.4, B.z + cy * 0.4, B.y - 0.06), far: Math.max(0.36, B.v * 0.4) }); }
    if (groundAt(N, B.x, B.z, B.y) < B.y - 0.05 && groundAt(N, B.x + sy * 0.1, B.z + cy * 0.1, B.y) < B.y - 0.05) return jumpAsk(B, { quick: true, high: 0.05, y: groundAt(N, B.x + sy * 0.3, B.z + cy * 0.3, B.y - 0.06), far: 0.3 });
    return false;
  }
  // a top to land on ahead: { y, far } or null
  const LANDS = { y: 0, far: 0 };
  function topAhead(N, up) {
    const B = N.B, sy = Math.sin(B.yaw), cy = Math.cos(B.yaw);
    for (let d = 0.30; d < 1.25; d += 0.06) for (const s of N.surf) if (s.y > B.y + 0.10 && s.y < B.y + up && inside(s, B.x + sy * d, B.z + cy * d, 0.07) && inside(s, B.x + sy * (d + 0.16), B.z + cy * (d + 0.16), 0.02)) { LANDS.y = s.y; LANDS.far = d; return LANDS; }
    return null;
  }
  // a wall between here and there: the way cut short of it
  function clear(N, x0, z0, o) { for (const w of N.walls) { const a = ((x0 - w.x) * w.nx + (z0 - w.z) * w.nz) * w.in, b = ((o.x - w.x) * w.nx + (o.z - w.z) * w.nz) * w.in; if (a > 0 && b < 0.22) { const k = 0.22 - b; o.x += w.nx * w.in * k; o.z += w.nz * w.in * k; } } }

  const G2 = { x: 0, z: 0 };
  // walks there, round your legs, slowing as it comes near; true: there
  function go(N, O, x, z, v, stop, close) {
    const B = N.B; G2.x = x; G2.z = z; if (O.ok) clear(N, O.x, O.z, G2); x = G2.x; z = G2.z;
    let dx = x - B.x, dz = z - B.z; const d = hyp(dx, dz); if (d < (stop || 0.10)) { B.wantV = 0; B.wantYaw = null; return true; }
    dx /= d; dz /= d;
    if (O.ok && !close) {
      const ox = O.x - B.x, oz = O.z - B.z, a = ox * dx + oz * dz, s = ox * -dz + oz * dx, od = hyp(ox, oz);
      if (a > -0.1 && a < d + 0.2 && Math.abs(s) < 0.40 && od < 1.3) { const t = (0.40 - Math.abs(s)) / 0.40 * clamp(1.5 - od, 0.3, 1.1) * (s > 0 ? -1.3 : 1.3), ex = dx - dz * t, ez = dz + dx * t, l = hyp(ex, ez); dx = ex / l; dz = ez / l; }
    }
    if (d < 0.45 && !close && N.mates.length && taken(N, x, z, 0.24) && !(TOGETHER[N.k])) { B.wantV = 0; B.wantYaw = null; return true; }   // (someone is there already: here will do)
    if (N.mates.length && v > 1.2 && B.v > 1) { const a = dodge(N, Math.atan2(dx, dz), d); dx = Math.sin(a); dz = Math.cos(a); }
    else if (N.mates.length) { const t = round(N, d, dx, dz); if (t) { const ex = dx - dz * t, ez = dz + dx * t, l = hyp(ex, ez); dx = ex / l; dz = ez / l; } }
    let a = Math.atan2(dx, dz); const near = Math.min(d, 0.42);
    if (N.surf.length && B.y < 0.05 && !solid(N, B.x, B.z, B.y, 0) && solid(N, B.x + dx * near, B.z + dz * near, B.y, 0.06)) {   // round the sofa: the nearest free way, on the side it has begun with
      const k = N.round || 1; let ok = false; for (let i = 1; i < 7 && !ok; i++) for (const q of [k, -k]) { const t = a + q * i * 0.42; if (!solid(N, B.x + Math.sin(t) * near, B.z + Math.cos(t) * near, B.y, 0.06)) { a = t; N.round = q; ok = true; break; } }
      if (!ok) { B.wantV = 0; B.wantYaw = null; return true; }
    }
    B.wantYaw = a; B.wantV = Math.min(v, Math.max(0.24, d * 2.2)); if (N.mates.length && gives(N, dx, dz)) B.wantV = 0; return false;
  }
  // (two that walk close together the same way or towards the same place: the one behind waits a step and lets the other through)
  function gives(N, dx, dz) {
    const B = N.B; if (B.jump) return false; const hold = N.wt > B.t; for (const M of N.mates) {
      const C = M.B, ox = C.x - B.x, oz = C.z - B.z, od = hyp(ox, oz);
      // (their ways cross: whoever has further to the crossing waits before it)
      if (C.v > 0.2 && !C.jump && od < 0.95 && Math.abs(C.y - B.y) < 0.15 && !(N.soc && M.id === N.soc.id)) { const sx = Math.sin(C.yaw), sz = Math.cos(C.yaw), x = dx * sz - dz * sx; if (Math.abs(x) > 0.4) { const me = (ox * sz - oz * sx) / x, it = (ox * dz - oz * dx) / x, v = Math.max(0.35, B.v); if (me > 0.22 && me < 0.70 && it > -0.12 && it < me * C.v / v + 0.10 && me / v - it / C.v < 0.9 && (it / C.v < me / v - 0.05 || N.id > M.id)) { if (!hold) N.wt = B.t + 0.45; return true; } } }
      if (C.v < 0.12 || C.jump || od > (hold ? 0.56 : 0.46) || Math.abs(C.y - B.y) > 0.15 || M.id === N.nid || N.soc && M.id === N.soc.id) continue;
      const cx = Math.sin(C.yaw), cz = Math.cos(C.yaw), a = ox * dx + oz * dz, s = Math.abs(ox * -dz + oz * dx), it = -(ox * cx + oz * cz), turn = cx * dx + cz * dz; if (a < -0.03 || s > 0.27 || turn < -0.35) continue;   // (one that comes towards it is walked round)
      if (it > a + 0.02 || Math.abs(it - a) <= 0.02 && N.id < M.id) continue; if (!hold) N.wt = B.t + 0.7; return true;
    }
    return hold && B.v < 0.1;
  }
  // (at a run it looks further ahead: the way nearest to where it wants to go with nobody in it)
  function dodge(N, a, d) {
    const B = N.B; let best = 1e9, ba = a; for (let i = 0; i < 17; i++) {
      const o = (i - 8) * 0.17, t = a + o, sx = Math.sin(t), cz = Math.cos(t); let q = Math.abs(o) + 0.25 * Math.abs(wrap(t - B.yaw));
      for (const M of N.mates) { const C = M.B; if (Math.abs(C.y - B.y) > 0.15 || N.soc && M.id === N.soc.id || hyp(C.x - B.x, C.z - B.z) > 1.4) continue; const sy = Math.sin(C.yaw) * 0.14, cy = Math.cos(C.yaw) * 0.14, soft = lies(C) ? 5 : 14; for (let r = 0.25; r < Math.min(1.1, d + 0.1); r += 0.2) for (let k = -1; k < 2; k++) { const e = hyp(B.x + sx * r - C.x - sy * k, B.z + cz * r - C.z - cy * k); if (e < 0.30) q += (0.30 - e) * soft; } }
      if (q < best - 1e-6) { best = q; ba = t; }
    }
    return ba;
  }
  // (another cat in the way: round it, unless it is what it is going to)
  function round(N, d, dx, dz) {
    const B = N.B; let w = 0; for (const M of N.mates) {
      const C = M.B; if (Math.abs(C.y - B.y) > 0.15 || hyp(C.x - B.x, C.z - B.z) > 1.3 || N.soc && N.soc.k === 'brush' && N.soc.id === M.id) continue; const cx = Math.sin(C.yaw), cz = Math.cos(C.yaw);
      let side = 0, near = 9, tight = 0; for (let k = -1; k < 2; k++) { const ox = C.x + cx * 0.15 * k - B.x, oz = C.z + cz * 0.15 * k - B.z, a = ox * dx + oz * dz, s = ox * -dz + oz * dx, od = hyp(ox, oz); side += s; if (a > -0.02 && a < d - 0.10 && Math.abs(s) < 0.24 && od < 1.05) { near = Math.min(near, od); tight = Math.max(tight, (0.24 - Math.abs(s)) / 0.24); } }
      if (near > 1.05) continue; if (M !== N.rnd1) { N.rnd1 = M; N.rndS = side > 0 ? -1 : 1; } const t = Math.min(1, tight * 1.6) * clamp(1.35 - near, 0.35, 1.15) * 1.5; if (t > Math.abs(w)) w = t * N.rndS;
    }
    if (!w) N.rnd1 = null; return w;
  }
  const face2 = (B, x, z) => { const a = Math.atan2(x - B.x, z - B.z); if (Math.abs(wrap(a - B.yaw)) > 0.30) B.wantYaw = a; else B.wantYaw = null; B.wantV = 0; return B.wantYaw === null; };
  const taken = (N, x, z, r) => { for (const M of N.mates) if (hyp(M.B.x - x, M.B.z - z) < r) return true; return false; };
  // a place near you to settle: before you rather than behind, not on your feet
  function spot(N, O, r0, r1, wide) {
    const f = Math.atan2(O.fx, O.fz); for (let i = 0; i < 8; i++) { const a = f + rnd(-wide, wide), r = rnd(r0, r1); G2.x = O.x + Math.sin(a) * r; G2.z = O.z + Math.cos(a) * r; clear(N, O.x, O.z, G2); if (hyp(G2.x - O.x, G2.z - O.z) > 0.5 && hyp(G2.x - N.B.x, G2.z - N.B.z) > 0.25 && !solid(N, G2.x, G2.z, 0, 0.12) && !taken(N, G2.x, G2.z, 0.46)) break; }
    N.sx = G2.x; N.sz = G2.z;
  }
  const lookAt = (B, x, y, z) => { const l = B.look; l.on = true; l.x = x; l.y = y; l.z = z; };
  // where it looks while it rests: at you, at your hand, at its ball, at nothing in particular; the eyes jump, then rest
  function gaze(N, O, dt, calm) {
    const B = N.B; N.gazeT -= dt;
    if (N.gazeT <= 0) {
      const r = Math.random(); N.gazeT = rnd(1.4, 4.2) * (calm ? 1.7 : 1);
      const M = N.mates.length ? catch1(N, 3.6) : null; if (M && Math.random() < 0.45) { N.gk = 'mate'; N.gm = M; } else if (r < 0.42 && O.ok) N.gk = 'you'; else if (r < 0.55 && N.ball.on) N.gk = 'ball'; else { N.gk = 'there'; const a = B.yaw + rnd(-1.15, 1.15), d = rnd(1, 3); N.gx = B.x + Math.sin(a) * d; N.gz = B.z + Math.cos(a) * d; N.gy = B.y + rnd(0.0, 0.9); }
      if (N.gk === 'you' && Math.random() < 0.4 && !B.blink) { B.blink = 1e-3; B.slow = true; }
    }
    for (const h of O.hands) if (h.ok && h.v > 0.9 && h.y < O.y - 0.35 && hyp(h.x - B.x, h.z - B.z) < 1.8) { N.gk = 'hand'; N.gazeT = 0.8; N.gx = h.x; N.gy = h.y; N.gz = h.z; }
    // (one that dashes or leaps near by has its eyes at once)
    for (const M of N.mates) { const d = hyp(M.B.x - B.x, M.B.z - B.z); if (d < 2.4 && (M.B.v > 1.2 || M.B.jump || M.B.meow > 0)) { N.gk = 'mate'; N.gm = M; N.gazeT = Math.max(N.gazeT, 0.7); B.earW[0] = B.earW[1] = 0.10; } }
    if (N.gk === 'mate' && N.gm && N.mates.includes(N.gm)) { const p = N.gm.B.G.P[IX.head]; lookAt(B, p[0], p[1], p[2]); } else if (N.gk === 'you' && O.ok) lookAt(B, O.x, O.y, O.z); else if (N.gk === 'ball') lookAt(B, N.ball.x, N.ball.y, N.ball.z); else lookAt(B, N.gx, N.gy, N.gz);
    B.tilt = ease(B.tilt || 0, N.gk === 'you' && !calm && Math.sin(B.t * 0.37) > 0.8 ? 0.28 : 0, 0.3, dt);
  }
  // at rest: it looks at nothing in particular, its head and its lids sink, it nods and starts up again, and in the end
  // the chin goes down on the paws; a glance up at you between, an ear that turns. Whatever moves close by wakes it
  function doze(N, O, dt) {
    const B = N.B; N.restT -= dt; N.drow = clamp(N.drow + dt / 30, 0, 1);
    for (const h of O.hands) if (h.ok && h.v > 0.9 && h.y < O.y - 0.35 && hyp(h.x - B.x, h.z - B.z) < 1.8) { N.gk = 'hand'; N.restT = 0.9; N.gx = h.x; N.gy = h.y; N.gz = h.z; N.drow = Math.min(N.drow, 0.2); }
    for (const M of N.mates) { const d = hyp(M.B.x - B.x, M.B.z - B.z); if (d < 2.4 && (M.B.v > 1.2 || M.B.jump || M.B.meow > 0) || d < 0.6 && M.B.v > 0.15) { if (N.gk !== 'mate') B.earW[0] = B.earW[1] = 0.10; N.gk = 'mate'; N.gm = M; N.restT = Math.max(N.restT, 1.1); N.drow = Math.min(N.drow, 0.35); } }
    if (N.restT <= 0) {
      const r = Math.random(), z = N.drow, M = N.mates.length ? catch1(N, 2.4) : null;
      if (N.gk === 'down' && r < 0.6) { N.gk = 'ahead'; N.restT = rnd(0.7, 2.2); N.off = rnd(-0.6, 0.6); N.up = rnd(-0.05, 0.08); if (Math.random() < 0.5) B.earW[Math.random() < 0.5 ? 0 : 1] = rnd(0.2, 0.45); }   // (starts up)
      else if (r < 0.10 + 0.85 * sm(0.25, 0.8, z)) { N.gk = 'down'; N.restT = rnd(3.5, 8) + 4 * z; }
      else if (r < 0.72 - 0.2 * z && O.ok && N.last1 !== 'you') { N.gk = 'you'; N.restT = rnd(1.5, 3.2); if (Math.random() < 0.6 && !B.blink) { B.blink = 1e-3; B.slow = true; } }
      else if (M && r < 0.85) { N.gk = 'mate'; N.gm = M; N.restT = rnd(1.5, 3.5); }
      else { N.gk = 'ahead'; N.restT = rnd(2.5, 6); N.off = rnd(-0.75, 0.75); N.up = rnd(-0.28, 0.02); }
      N.last1 = N.gk;
    }
    const awake = N.gk !== 'down' && N.gk !== 'ahead';
    if (N.gk === 'mate' && N.gm && N.mates.includes(N.gm)) { const p = N.gm.B.G.P[IX.head]; lookAt(B, p[0], p[1], p[2]); } else if (N.gk === 'you' && O.ok) lookAt(B, O.x, O.y, O.z); else if (N.gk === 'hand') lookAt(B, N.gx, N.gy, N.gz);
    else { const a = B.yaw + (N.off || 0), h = B.G.P[IX.head]; lookAt(B, B.x + Math.sin(a) * 2.2, (h ? h[1] : B.y + 0.15) + 1.9 * Math.tan(N.up || 0), B.z + Math.cos(a) * 2.2); }
    B.sink = B.act ? 0 : N.gk === 'down' ? 0.45 + 0.55 * sm(0.45, 0.8, N.drow) : awake ? 0 : 0.35 * N.drow;
    B.lidWant = ease(B.lidWant, N.gk === 'down' ? 0.62 + 0.38 * sm(0.3, 0.7, N.drow) : awake ? 0.10 : 0.30 + 0.35 * N.drow, awake ? 0.12 : 0.9, dt); B.tilt = ease(B.tilt || 0, 0, 0.3, dt);
  }
  // ears that turn to things by themselves, a tail tip that will not keep still
  function fidget(N, dt, much) {
    const B = N.B; for (let i = 0; i < 2; i++) { N.earT[i] -= dt; if (N.earT[i] < 0) { B.earW[i] = Math.random() < 0.55 ? 0 : rnd(-0.55, 0.45); N.earT[i] = rnd(0.3, 3.5); } }
    N.flick -= dt; if (N.flick < 0) N.flick = rnd(1.5, 6) / much; const u = N.flick < 0.7 ? Math.sin(PI * N.flick / 0.7) : 0; B.flick = ease(B.flick || 0, u * 0.5, 0.05, dt);
  }
  const act = (N, k, o) => { const l = N.B.look; N.B.act = Object.assign({ k, t: 0, s: Math.random() < 0.5 ? 1 : -1 }, /^(nose|lick|paddle|bat)$/.test(k) ? { x: l.x, y: l.y, z: l.z } : null, o); };
  function begin(N, k, T) { if (k !== 'mate') N.soc = null; N.last = N.k; N.k = k; N.t = 0; N.step = 0; N.T = T || rnd(8, 18); const B = N.B; B.stalk = false; B.glad = false; B.lidWant = 0; B.pupil = 0.22; B.whiskT = 0; B.earBack = 0; N.actT = rnd(2, 5); N.again = 0; B.sink = 0; N.drow = 0; N.restT = 0; N.last1 = ''; }
  // there, and somebody has lain down there meanwhile: another place, twice at most
  const lost = N => { if (!N.mates.length || N.again >= 2 || crowded(N, N.B.x, N.B.z, N.B.yaw, false, 1) < 0.01) return false; N.again++; N.t = 0; return true; };
  function settle(N, pose, side) { const B = N.B, lay = B.S.hy - B.y < 0.15; B.pose = pose; B.side = side || (lay ? B.side : Math.random() < 0.5 ? 1 : -1); B.wantV = 0; B.wantYaw = null; }

  // each: (N, O, dt) => true when it is done
  // would it lie on somebody there? (curled up it is one round thing, else a long one; the others as they are now, one that
  // stands or walks with room for it to lie down too; but: the one it means to lie against)
  function crowded(N, x, z, yaw, curl, sd, but, only) {
    const cs = Math.cos(yaw), sn = Math.sin(yaw), at = (a, b) => [x + cs * a + sn * b, z - sn * a + cs * b], me = curl ? [[...at(0.070 * sd, -0.055), 0.125]] : [[...at(0, -0.09), 0.075], [...at(0, 0.03), 0.075], [...at(0, 0.16), 0.055]]; let m = 0;
    for (const K of N.mates) { if (K === but || only && K !== only || !K.B.G.P[0]) continue; const low = lies(K.B); for (const [n, r] of LAIN) { const p = K.B.G.P[IX[n]]; for (const c of me) m = Math.max(m, c[2] + (low ? r : r + 0.05) - hyp(p[0] - c[0], p[2] - c[1])); } }
    return m;
  }
  const curlSide = (N, sd) => { const B = N.B; for (const k of [sd, -sd]) if (crowded(N, B.x, B.z, B.yaw, true, k) < 0.025) return k; return 0; };   // the side it can curl up on where it lies, or 0
  const LAIN = [['hips', 0.075], ['loin', 0.075], ['chest', 0.075], ['head', 0.050]];
  const DOES = {
    // waits for you: stands and looks up at you, then sits down
    attend(N, O, dt) { const B = N.B; if (O.ok) { if (N.step === 0 && N.t > 0.8 && face2(B, O.x, O.z)) N.step = 1; lookAt(B, O.x, O.y, O.z); } if (N.step === 1 && N.t > 2.2 && B.pose !== 'sit') settle(N, 'sit'); if (N.t > 3.4 && N.step === 1) { N.step = 2; if (!B.blink) { B.blink = 1e-3; B.slow = true; } } return N.t > N.T; },
    // left behind: comes after you, tail up
    come(N, O, dt) {
      const B = N.B; if (N.step === 0) { const f = Math.atan2(B.x - O.x, B.z - O.z), g = Math.atan2(O.fx, O.fz), a = f + clamp(wrap(g - f), -0.7, 0.7); N.sx = O.x + Math.sin(a) * 0.75; N.sz = O.z + Math.cos(a) * 0.75; }
      B.glad = true; lookAt(B, O.x, mix(O.y, B.y + 0.3, 0.5), O.z); const d = hyp(N.sx - B.x, N.sz - B.z);
      if (go(N, O, N.sx, N.sz, d > 2.2 ? 2.2 : d > 1.1 ? 1.35 : 0.7, 0.12)) { B.glad = false; if (Math.random() < 0.4 && N.say) meow(N, 'soft'); return true; } return N.t > 14;
    },
    // along your legs: once round, close, cheek first
    rub(N, O, dt) {
      const B = N.B, r = 0.27; if (!O.ok) return true; B.glad = true;
      const a = Math.atan2(B.x - O.x, B.z - O.z), d = hyp(B.x - O.x, B.z - O.z);
      if (N.step === 0) { N.side = wrap(B.yaw - a) > 0 ? 1 : -1; if (d < r + 0.14) { N.step = 1; N.turned = 0; N.a0 = a; } else { go(N, O, O.x + Math.sin(a + N.side * 0.5) * r, O.z + Math.cos(a + N.side * 0.5) * r, 0.6, 0.05, true); return N.t > 8; } }
      N.turned += Math.abs(wrap(a - N.a0)); N.a0 = a; const t = a + N.side * 0.62, k = r + 0.01;
      go(N, O, O.x + Math.sin(t) * k, O.z + Math.cos(t) * k, 0.40, 0.02, true); B.look.on = false; B.tilt = ease(B.tilt || 0, N.side * 0.45, 0.25, dt); B.lidWant = 0.55; B.rub = ease(B.rub || 0, N.side * 0.10, 0.3, dt); N.purr = Math.max(N.purr, 0.5);
      if (N.turned > 5.4 || N.t > 16) { B.tilt = 0; return true; } return false;
    },
    // sits near you: looks about, washes, scratches, yawns
    sit(N, O, dt) {
      const B = N.B; if (N.step === 0) { if (N.t < dt * 1.5) spot(N, O, 0.85, 1.5, 0.95); lookAt(B, N.sx, B.y, N.sz); if (go(N, O, N.sx, N.sz, 0.62, 0.1) || N.t > 12) { N.step = 1; N.t = 0; } return false; }
      if (N.step === 1) { const W = N.watch && mateOf(N, N.watch); B.look.on = false; if (W ? face2(B, W.B.x, W.B.z) : face2(B, O.x, O.z) || N.t > 2.5) { settle(N, 'sit'); N.step = 2; N.t = 0; N.watch = ''; } return false; }
      gaze(N, O, dt, false); if (!B.act) N.actT -= dt;
      if (N.actT < 0 && !B.act) { const r = Math.random(); act(N, r < 0.50 ? 'wash' : r < 0.66 ? 'scratch' : r < 0.80 ? 'yawn' : r < 0.88 ? 'shake' : 'wash', r < 0.5 ? { T: rnd(6.5, 13) } : r < 0.66 ? { T: rnd(2.6, 4) } : r >= 0.88 ? { T: 7 } : null); N.actT = rnd(5, 11); }
      return N.t > N.T && !B.act;
    },
    // lies down, paws tucked or out before it, eyes half shut
    loaf(N, O, dt) {
      const B = N.B; if (N.step === 0) { if (N.t < dt * 1.5) spot(N, O, 0.8, 1.6, 1.1); if (go(N, O, N.sx, N.sz, 0.55, 0.1) || N.t > 12) { if (lost(N)) return false; N.step = 1; N.t = 0; } return false; }
      if (N.step === 1) { if (face2(B, O.x + O.fz, O.z - O.fx) || N.t > 2) { settle(N, 'sit'); N.step = 2; N.t = 0; } return false; }
      if (N.step === 2) { gaze(N, O, dt, false); if (N.t > 2.2) { settle(N, Math.random() < 0.6 ? 'loaf' : 'sphinx', B.side); N.step = 3; N.t = 0; if (B.pose === 'sphinx' && Math.random() < 0.6) N.knead = 1; } return false; }
      doze(N, O, dt); if (!B.act) N.actT -= dt; if (N.actT < 0 && !B.act) { N.actT = rnd(9, 20); if (N.drow < 0.75 && Math.random() < 0.5) act(N, Math.random() < 0.6 ? 'yawn' : 'shake'); else if (B.pose === 'sphinx' && Math.random() < 0.5) settle(N, 'loaf', B.side); }
      if (N.knead && N.t > 1.4 && !B.act) { N.knead = 0; act(N, 'knead', { T: rnd(4, 8) }); }
      if (N.t > N.T && !B.act) { if (N.drow > 0.8 && N.alone > 60 && Math.random() < 0.55 && crowded(N, B.x, B.z, B.yaw, true, B.side) < 0.02) { begin(N, 'sleep', rnd(25, 70)); N.step = 2; return false; } N.rose = true; return true; } return false;   // (nodded off: it curls up where it lies)
    },
    // asleep, curled up; wakes slowly
    sleep(N, O, dt) {
      const B = N.B; if (N.step === 0) { if (N.t < dt * 1.5) spot(N, O, 0.8, 1.7, 1.2); if (go(N, O, N.sx, N.sz, 0.45, 0.1) || N.t > 12) { if (lost(N)) return false; N.step = 1; N.t = 0; N.a0 = B.yaw; N.turned = 0; } return false; }
      if (N.step === 1) { B.wantYaw = wrap(B.yaw + 1.2); B.wantV = 0.10; B.look.on = false; N.turned += Math.abs(wrap(B.yaw - N.a0)); N.a0 = B.yaw; if (N.turned > 11 || N.t > 8 || (N.turned > 4.8 && Math.abs(wrap(Math.atan2(B.x - O.x, B.z - O.z) - B.yaw)) < 0.4)) { settle(N, 'loaf'); N.step = 2; N.t = 0; } return false; }   // (round itself first, until it has its back to you: curled up, its face then lies on your side)
      if (N.step === 2) { B.lidWant = sm(0, 2.5, N.t) * 0.9; B.look.on = false; if (N.t > 3) { const sd = curlSide(N, B.side); if (sd) settle(N, 'curl', sd); N.step = 3; N.t = 0; } return false; }   // (somebody has lain down close by meanwhile: round the other way, or it stays long)
      B.look.on = false; B.asleep = true; peek(N, dt); if (Math.random() < dt * 0.10) B.earW[Math.random() < 0.5 ? 0 : 1] = rnd(-0.4, 0.4);
      if (N.t > N.T) { B.asleep = false; settle(N, 'loaf', B.side); N.rose = true; return true; } return false;
    },
    // throws itself on its side before you and rolls over
    flop(N, O, dt) {
      const B = N.B; if (N.step === 0) { if (N.t < dt * 1.5) spot(N, O, 0.7, 1.1, 0.6); B.glad = true; if (go(N, O, N.sx, N.sz, 0.7, 0.1) || N.t > 10) { if (lost(N)) return false; N.step = 1; N.t = 0; } return false; }
      if (N.step === 1) { if (face2(B, O.x + O.fz * 3, O.z - O.fx * 3) || N.t > 2) { settle(N, 'flop', ((O.x - B.x) * Math.cos(B.yaw) - (O.z - B.z) * Math.sin(B.yaw)) > 0 ? 1 : -1); N.step = 3; N.t = 0; N.actT = rnd(1.3, 2.4); } return false; }
      doze(N, O, dt); if (N.gk !== 'you') B.look.on = false; if (!B.act) N.actT -= dt; B.flick = 0.4 * Math.sin(N.t * 3); if (N.actT < 0 && !B.act && N.t < N.T - 3 && !taken(N, B.x, B.z, 0.42)) { const r = Math.random() < (N.last2 === 'roll' ? 0.25 : 0.7); N.last2 = r ? 'roll' : 'sprawl'; act(N, N.last2, { T: rnd(3.5, 6.5) }); N.actT = rnd(3.5, 7); N.drow = Math.max(N.drow, 0.55); if (N.gk !== 'mate') N.restT = Math.min(N.restT, 0.5); } if (N.t > N.T && !B.act) { N.rose = Math.random() < 0.4; settle(N, 'loaf', B.side); return true; } return false;
    },
    // its ball: creeps up on it, wiggles, pounces, bats it about, runs after it
    play(N, O, dt) {
      const B = N.B, b = N.ball; if (!b.on) return true; const dx = b.x - B.x, dz = b.z - B.z, d = hyp(dx, dz), v = hyp(b.vx, b.vz), a = Math.abs(wrap(Math.atan2(dx, dz) - B.yaw)); lookAt(B, b.x, b.y, b.z); B.pupil = 0.85; B.whiskT = 0.5; B.earW[0] = B.earW[1] = 0.32; B.lidWant = -0.15;
      if (N.t > N.T && !B.jump && !B.act) return true; if (Math.abs(b.y - BR - B.y) > 0.15) return N.t > 4;
      if (N.step === 0) { B.stalk = d < 1.3; if (d < rnd(0.42, 0.60) && a < 0.35 || N.t0 && N.t - N.t0 > 9) { B.stalk = false; settle(N, 'crouch'); N.step = 1; N.t0 = N.t; } else { if (!N.t0) N.t0 = N.t; go(N, O, b.x, b.z, d > 1.3 ? 1.0 : 0.26 + 0.12 * Math.sin(N.t * 2.2), 0.2); } return false; }
      if (N.step === 1) { if (v > 0.8) { N.step = 3; N.t0 = N.t; return false; } if (N.t - N.t0 > 0.5 && !B.act) { act(N, 'wiggle', { T: rnd(0.9, 1.9) }); N.step = 2; } return false; }
      if (N.step === 2) { if (!B.act) {  jumpAsk(B, { yaw: Math.atan2(dx, dz), quick: true, high: rnd(0.07, 0.12), far: clamp((d - 0.10) * CARRY, 0.12, 0.85) }); N.step = 3; N.t0 = N.t; } return false; }
      // (now and then it throws itself down beside it, hugs it to its chest and kicks it with both hind feet, till it flies off)
      if (N.step === 4) { if (!N.t2) { const w = Math.atan2(dx, dz); N.t2 = N.t; B.wantV = 0; B.wantYaw = Math.abs(wrap(w + 1.3 - B.yaw)) < Math.abs(wrap(w - 1.3 - B.yaw)) ? wrap(w + 1.3) : wrap(w - 1.3); } if (B.wantYaw === null || Math.abs(wrap(B.wantYaw - B.yaw)) < 0.25 || N.t - N.t2 > 1.4) { B.wantYaw = null; settle(N, 'flop', dx * Math.cos(B.yaw) - dz * Math.sin(B.yaw) > 0 ? 1 : -1); N.step = 5; N.t2 = N.t; N.actT = rnd(3.2, 5.5); } return false; }
      if (N.step === 5) {
        const e = N.t - N.t2, sx = Math.cos(B.yaw) * B.side, sz = -Math.sin(B.yaw) * B.side, c = B.G.P[IX.chest]; if (e < 0.75) return false; P0[0] = c[0] + sx * 0.12 + Math.sin(B.yaw) * 0.035; P0[1] = B.y + 0.115; P0[2] = c[2] + sz * 0.12 + Math.cos(B.yaw) * 0.035;
        if (e < 0.75 + N.actT) { if (!B.act) act(N, 'paddle', { T: N.actT + 0.5, s: 2 }); const l = B.G.P[IX.toesFL], r = B.G.P[IX.toesFR], k = 1 - Math.exp(-dt / 0.07); if (!b.held) { if (e < 1.45 && Math.min(hyp(l[0] - b.x, l[2] - b.z), hyp(r[0] - b.x, r[2] - b.z)) > 0.042) { P0[0] = b.x; P0[1] = b.y; P0[2] = b.z; keep(B, P0); return false; } b.held = true; } keep(B, P0); b.vx = b.vy = b.vz = 0; b.x = mix(b.x, (l[0] + r[0]) / 2, k); b.y = Math.max(B.y + BR, mix(b.y, (l[1] + r[1]) / 2, k)); b.z = mix(b.z, (l[2] + r[2]) / 2, k); return false; }
        b.held = false; b.vx = sx * rnd(0.9, 1.6) - Math.sin(B.yaw) * 0.3; b.vz = sz * rnd(0.9, 1.6) - Math.cos(B.yaw) * 0.3; b.vy = rnd(0.7, 1.3); B.act = null; settle(N, 'crouch'); N.step = 3; N.t1 = N.t + 0.8; return false;
      }
      if (B.jump || B.act) return false;
      if (N.t < (N.t1 || 0)) return false;
      if (d < 0.20 && v < 0.5 && a >= 1.0) { B.wantV = 0; B.wantYaw = Math.atan2(dx, dz); return false; }   // (beside it: round to it)
      if (d < 0.27 && a < (d < 0.20 ? 1.0 : 0.5) && v < 0.5) { B.wantV = 0; B.wantYaw = null; B.pose = 'stand'; if (B.v < 0.1 && N.t - (N.t1 || 0) > 0.25) { if (N.t2 === 0 && N.t > 4 && B.y < 0.05 && v < 0.12 && Math.random() < (d < 0.18 ? 0.55 : 0.25) && !taken(N, B.x, B.z, 0.45)) { N.step = 4; return false; } act(N, 'bat', { n: Math.random() < 0.45 ? 2 : 1, x: b.x, y: b.y, z: b.z, s: dx * Math.cos(B.yaw) - dz * Math.sin(B.yaw) > 0 ? 1 : -1 }); N.t1 = N.t; } return false; }
      if (d > 0.75 && v < 0.12 && Math.random() < dt * 1.6) { N.step = 0; N.t0 = 0; return false; }
      const lead = clamp(d / 2.2, 0, 0.5); go(N, O, b.x + b.vx * lead, b.z + b.vz * lead, d > 0.7 ? 2.1 : d > 0.35 ? 1.1 : 0.45, 0.17); return false;
    },
    // a walk round the room: here and there, nose down, looks at things
    explore(N, O, dt) {
      const B = N.B; if (N.step % 2 === 0) { if (N.fresh !== N.step) { N.fresh = N.step; spot(N, O, 0.9, REACH, 2.4); N.t0 = N.t; } lookAt(B, N.sx, B.y + 0.05, N.sz); if (go(N, O, N.sx, N.sz, 0.55, 0.12) || N.t - N.t0 > 9) { B.wantV = 0; B.wantYaw = null; N.step++; N.t0 = N.t; N.gazeT = 0; N.sniff = Math.random() < 0.6 ? 1 : 0; } return false; }
      if (N.sniff) { const a = B.yaw; lookAt(B, B.x + Math.sin(a) * 0.30, B.y + 0.01, B.z + Math.cos(a) * 0.30); B.whiskT = 0.35 + 0.35 * Math.sin(N.t * 26); B.nose = 1; } else gaze(N, O, dt, false);
      if (N.t - N.t0 > (N.sniff ? 2.2 : 3)) { B.whiskT = 0; B.nose = 0; N.step++; N.fresh = -1; return N.step >= 6 || N.t > 26; } return false;
    },
    // up on something: a table, a sofa; sits there, comes down again
    climb(N, O, dt) {
      const B = N.B, s = N.top; if (!s) return true; if (N.step === 0) { let cx = 0, cz = 0; for (const p of s.p) { cx += p[0] / s.p.length; cz += p[1] / s.p.length; } const dx = cx - B.x, dz = cz - B.z, d = hyp(dx, dz); lookAt(B, cx, s.y, cz); if (N.t > 12) return true; if (d > 0.2) go(N, O, cx, cz, 0.7, 0.2); if (Math.abs(wrap(Math.atan2(dx, dz) - B.yaw)) < 0.25) { const q = topAhead(N, 1.35); if (q && q.far < 0.62) { B.wantV = 0; B.wantYaw = null; N.step = 1; N.tread = 0; N.t0 = N.t; N.far = q.far; N.topY = q.y; } } return false; }
      if (N.step === 1) { const q = N.t - N.t0; lookAt(B, B.x + Math.sin(B.yaw) * (N.far - 0.02), N.topY + (q > 0.55 && q < 0.9 ? 0.10 : 0), B.z + Math.cos(B.yaw) * (N.far - 0.02)); B.earW[0] = B.earW[1] = 0.3; if (q > 0.75 && !B.act && !N.tread) { N.tread = 1; act(N, 'wiggle', { T: rnd(0.7, 1.1), s: 1 }); } if (N.tread && !B.act) { N.tread = 0; jumpAsk(B, { y: N.topY, far: N.far + 0.03, gather: 0.30 }); N.step = 2; N.t = 0; N.T = rnd(14, 30); } return false; }
      if (B.jump) return false; if (N.step === 2) { if (B.y < N.topY - 0.05) return true; if (N.t > 1.5) { settle(N, Math.random() < 0.5 ? 'sit' : 'loaf'); N.step = 3; } return false; }
      gaze(N, O, dt, B.pose === 'loaf'); return N.t > N.T;
    },
    // down again: looks over the edge, turns until there is a way, hops
    down(N, O, dt) {
      const B = N.B; if (B.y < 0.05) { B.look.on = false; return N.t > 0.8; } if (N.step === 0) { N.step = 1; N.a0 = B.yaw; settle(N, 'stand'); N.t0 = N.t; N.side = Math.random() < 0.5 ? 1 : -1; }
      lookAt(B, B.x + Math.sin(B.yaw) * 0.5, B.y - 0.35, B.z + Math.cos(B.yaw) * 0.5); if (N.t - N.t0 < 0.8) return false; if (Math.abs(B.w) < 0.4 && hopDown(N)) return false;
      if (B.wantYaw === null || Math.abs(wrap(B.wantYaw - B.yaw)) < 0.15) { B.wantYaw = wrap(B.yaw + N.side * 0.6); N.t0 = N.t - 0.55; } if (N.t > 8) jumpAsk(B, { y: groundAt(N, B.x + Math.sin(B.yaw) * 0.5, B.z + Math.cos(B.yaw) * 0.5, B.y - 0.06), far: 0.5, high: 0.08, quick: true });
      return false;
    },
    // a mad minute: round and round as fast as it can, for no reason
    zoom(N, O, dt) { const B = N.B; if (N.step === 0) { N.step = 1; N.a0 = Math.atan2(B.x - O.x, B.z - O.z); N.side = Math.random() < 0.5 ? 1 : -1; N.r = rnd(1.2, 1.9); N.t0 = 0; } B.pupil = 0.9; B.earBack = 0.35; B.look.on = false; if (N.t - N.t0 > rnd(1.2, 2.2)) { N.t0 = N.t; if (Math.random() < 0.35) N.side *= -1; N.r = rnd(1.0, 2.0); } const a = Math.atan2(B.x - O.x, B.z - O.z) + N.side * 0.75; if (over(N, null)) return false; go(N, O, O.x + Math.sin(a) * N.r, O.z + Math.cos(a) * N.r, 2.4, 0.03); return N.t > N.T; },
    stretch(N) { const B = N.B; if (N.step === 0) { settle(N, 'stand'); N.step = 1; } if (N.step === 1 && N.t > 0.9) { act(N, 'stretch'); N.step = 2; } B.look.on = false; return N.step === 2 && !B.act; },
    // a hand held low: comes, sniffs at it, and puts its cheek to it
    hand(N, O, dt) {
      const B = N.B, h = N.hnd; if (!h || !h.ok || h.y - B.y > 0.62) return true; lookAt(B, h.x, h.y, h.z); const dx = h.x - B.x, dz = h.z - B.z, d = hyp(dx, dz); B.glad = d > 0.5; if (d > 1.9 || N.t > 22) return true;
      if (d > 0.36) { go(N, O, h.x - dx / d * 0.28, h.z - dz / d * 0.28, d > 1 ? 0.95 : 0.55, 0.05, true); N.t0 = N.t; } else { B.wantV = 0; if (Math.abs(wrap(Math.atan2(dx, dz) - B.yaw)) > 0.6) B.wantYaw = Math.atan2(dx, dz); else B.wantYaw = null; B.pose = h.y - B.y > 0.40 ? 'sit' : 'greet'; B.whiskT = 0.4 + 0.3 * Math.sin(N.t * 24) * (N.t - N.t0 < 1.6 ? 1 : 0);
        if (N.t - N.t0 > 1.9 && !B.act && B.wantYaw === null) { act(N, 'bunt', { T: rnd(3.9, 7.8), yaw: clamp(wrap(Math.atan2(dx, dz) - B.yaw), -0.5, 0.5), up: clamp((h.y - B.y - 0.26) * 2.2, -0.3, 0.5) }); N.t0 = N.t + rnd(3, 8); if (Math.random() < 0.3) meow(N, 'soft'); } if (B.act && B.act.k === 'bunt') { B.look.on = false; N.purr = Math.max(N.purr, 0.6); } }
      return false;
    },
  };
  // ---- cats together. Each cat is thought for on its own person's device; the others are known by what they send. So what
  // takes two is agreed on: one asks (N.soc: whom, what, how far it has got), the other, if it has a mind to, says the same
  // back and follows the asker's steps. What needs no yes (a nose at one that is being walked, lying down beside a sleeper,
  // a paw at a tail tip, running after a runner) is simply done. One that is being walked is greeted, never taken along.
  const TOGETHER = { mate: 1, nap: 1, tail: 1, after: 1, tag: 1, keeper: 1 };
  const WK = ['greet', 'brush', 'groom', 'chase', 'tussle', 'box'], LEASH = 3.3, P0 = [0, 0, 0];
  const lies = B => LOW[B.pose] === 1 || B.pose === 'flop' || B.pose === 'loaf' || B.pose === 'sphinx' || B.pose === 'curl', still = B => B.v < 0.06 && !B.jump;
  const mateOf = (N, id) => { for (const M of N.mates) if (M.id === id) return M; return null; };
  const leashed = (O, x, z, r) => !O.ok || hyp(x - O.x, z - O.z) < r;
  // one it might go to: near enough, and not further from its own person than it likes to be
  function near1(N, O, far, ok) { let b = null, bd = far; for (const M of N.mates) { const d = hyp(M.B.x - N.B.x, M.B.z - N.B.z); if (d < bd && Math.abs(M.B.y - N.B.y) < 0.06 && leashed(O, M.B.x, M.B.z, LEASH - 0.3) && (!ok || ok(M))) { b = M; bd = d; } } return b; }
  function catch1(N, far) { let b = null, bd = 0; for (const M of N.mates) { const d = hyp(M.B.x - N.B.x, M.B.z - N.B.z); if (d > far) continue; const w = (1.2 - d / far) * (1 + M.B.v * 2) * (0.6 + Math.random()); if (w > bd) { b = M; bd = w; } } return b; }
  function ask(N, M, k) { N.soc = { id: M.id, k, p: 0, t: 0, all: 0, lead: true, ok: false, lost: 0, fresh: true, n: 0 }; N.seen[M.id] = N.B.t; begin(N, 'mate', 60); return true; }
  const go2 = (s, k, p) => { s.k = k; s.p = p; s.t = 0; s.fresh = true; };
  // it is asked, and has a mind to (or not: then not again for a while)
  function asked(N, O) {
    const B = N.B, s = N.soc; if (N.only === 'none') return; for (const M of N.mates) {
      const w = M.w; if (!w || w[0] !== N.id || !w[3]) continue; if (s && s.id === M.id && (!s.lead || N.id < M.id)) continue; if (s && s.id !== M.id && s.ok) continue;
      if (N.no === M.id && B.t < N.noT) continue; const k = w[1];
      const busy = B.jump || B.y > 0.05 || B.pose === 'curl' || B.asleep || (B.act && B.act.k === 'stretch') || /^(led|pet|hand|come|down|climb|tail|sleep)$/.test(N.k), mood = k === 'chase' || k === 'tussle' || k === 'box' ? 0.95 - N.tired : lies(B) ? 0.75 : 0.95;
      if (busy || !leashed(O, M.B.x, M.B.z, LEASH) || Math.random() > mood) { if (!busy) { N.no = M.id; N.noT = B.t + rnd(5, 9); } continue; }
      N.soc = { id: M.id, k, p: w[2], t: 0, all: 0, lead: false, ok: true, lost: 0, fresh: true, n: 0 }; N.seen[M.id] = B.t; begin(N, 'mate', 60); if (B.act) B.act = null; return;
    }
  }
  function parted(N) { N.soc = null; N.socAt = N.B.t; const B = N.B; if (lies(B) && B.pose !== 'flop') { if (B.act && /^(nose|lick)$/.test(B.act.k)) B.act = null; begin(N, 'loaf', rnd(20, 45)); N.step = 3; return false; } B.glad = false; B.tilt = 0; B.stalk = false; if (B.act && /^(nose|lick|paddle|bat)$/.test(B.act.k)) B.act = null; return true; }
  // held to a point that moves: another's nose, its crown
  function keep(B, p) { const a = B.act; if (a) { a.x = p[0]; a.y = p[1]; a.z = p[2]; } }
  // the way to stand nose to nose with it: before its face, or a little to the side you come from
  function facing(N, M, wide, r, out) { const B = N.B, C = M.B, h = C.G.P[IX.head], a = C.yaw + clamp(wrap(Math.atan2(B.x - h[0], B.z - h[2]) - C.yaw), -wide, wide); out.x = h[0] + Math.sin(a) * r; out.z = h[2] + Math.cos(a) * r; return out; }
  const FP = { x: 0, z: 0 };
  // runs away from it: the way that takes it furthest, not into you, a wall or out of reach, and not straight on for long
  // at a run, with one lying in its way: it does not slow down, it leaps over it
  function over(N, M) {
    const B = N.B; if (B.jump || B.v < 1.15 || B.wantV < 1 || B.t < (N.ovT || 0)) return false; const sy = Math.sin(B.yaw), cy = Math.cos(B.yaw);
    for (const K of N.mates) {
      const C = K.B, p = C.G.P[IX.loin]; if (K === M || !p || !lies(C) || !still(C) || C.S.hy - C.y > 0.13 || Math.abs(C.y - B.y) > 0.06) continue;
      const a = (p[0] - B.x) * sy + (p[2] - B.z) * cy, s = Math.abs((p[0] - B.x) * cy - (p[2] - B.z) * sy); if (a < B.v * 0.36 || a > B.v * 0.50 || s > 0.24) continue;
      const far = clamp(a - B.v * 0.16 + 0.44, 0.8, 1.30), G1 = { x: B.x + sy * (far + 0.25), z: B.z + cy * (far + 0.25) }, x = G1.x, z = G1.z; clear(N, B.x, B.z, G1); if (hyp(G1.x - x, G1.z - z) > 0.01 || N.surf.length && solid(N, x, z, B.y, 0.10) || N.mates.some(Q => Q !== K && hyp(Q.B.x - x, Q.B.z - z) < 0.34)) continue;
      N.ovT = B.t + 1.2; N.flT = B.t + 0.8; N.flA = B.yaw; return jumpAsk(B, { quick: true, high: C.pose === 'loaf' ? 0.27 : 0.21, far, yaw: B.yaw });
    }
    return false;
  }
  function flee(N, M, O, v) {
    const B = N.B; if (over(N, M)) return; if (B.t > (N.flT || 0)) {
      let best = -99, ba = B.yaw; for (let i = 0; i < 15; i++) {
        const a = B.yaw + (i - 7) * 0.36, x = B.x + Math.sin(a) * 0.75, z = B.z + Math.cos(a) * 0.75, o = O.ok ? hyp(x - O.x, z - O.z) : 1.4; let q = 1.3 * Math.min(1.6, hyp(x - M.B.x, z - M.B.z)) - Math.max(0, 0.75 - o) * 4 - Math.max(0, o - 2.2) * 2.6 - Math.abs(i - 7) * 0.075 + rnd(0, 0.28);
        if (N.surf.length && (solid(N, x, z, B.y, 0.08) || solid(N, B.x + Math.sin(a) * 0.4, B.z + Math.cos(a) * 0.4, B.y, 0.08))) q -= 3; for (const w of N.walls) { const s = ((x - w.x) * w.nx + (z - w.z) * w.nz) * w.in; if (s < 0.3 && Math.abs((x - w.x) * -w.nz + (z - w.z) * w.nx) < w.r + 0.2) q -= 2.5; } for (const K of N.mates) if (K !== M && Math.min(hyp(x - K.B.x, z - K.B.z), hyp((x + B.x) / 2 - K.B.x, (z + B.z) / 2 - K.B.z)) < 0.36) q -= lies(K.B) && B.v > 1.2 ? 0.5 : 1.6;
        if (q > best) { best = q; ba = a; } }
      N.flA = ba; N.flT = B.t + rnd(0.16, 0.34); }
    B.wantYaw = N.flA; B.wantV = v; B.look.on = false; B.earBack = 0.25; B.pupil = 0.85;
  }
  // runs after it, and now and then throws itself at it
  function hunt(N, M, O, v) {
    const B = N.B, C = M.B, dx = C.x - B.x, dz = C.z - B.z, d = hyp(dx, dz), a = Math.abs(wrap(Math.atan2(dx, dz) - B.yaw)), l = clamp(d * 0.35, 0.05, 0.4); lookAt(B, C.x, C.y + 0.15, C.z); if (over(N, M)) return d; B.pupil = 0.9; B.whiskT = 0.5; B.earW[0] = B.earW[1] = 0.12;
    if (B.t > (N.pnT || 0) && d > 0.40 && d < 0.85 && a < 0.30) { N.pnT = B.t + rnd(1.4, 3.2); jumpAsk(B, { quick: true, high: rnd(0.10, 0.18), far: clamp(d - 0.30 + C.v * 0.22, 0.2, 0.8), yaw: Math.atan2(dx, dz) }); return d; }
    const gx = C.x + Math.sin(C.yaw) * C.v * l, gz = C.z + Math.cos(C.yaw) * C.v * l, r = hyp(gx - B.x, gz - B.z) || 1, k = Math.max(r, 0.9) / r;
    go(N, O, B.x + (gx - B.x) * k, B.z + (gz - B.z) * k, d > 0.75 ? v : d > 0.42 ? Math.max(C.v * 1.0, 0.7) : Math.max(0.3, C.v * 0.7), 0.05); return d;
  }

  // each: (N, the other, O, dt, s) => true when it is over (the asker's word; the one asked follows s.k and s.p)
  const WITH = {
    // up to each other with their tails up; nose to nose; and then whatever they feel like
    greet(N, M, O, dt, s) {
      const B = N.B, C = M.B, h = onHead(C, NOSE, P0), d = hyp(C.x - B.x, C.z - B.z), n = onHead(B, NOSE, TIP), nn = hyp(h[0] - n[0], h[2] - n[2]);
      if (s.p === 0) {
        lookAt(B, h[0], h[1], h[2]); B.glad = !lies(B) && B.pose !== 'sit'; B.earW[0] = B.earW[1] = 0.10;
        if (!s.lead && !(M.led)) {   // (the one who is come to: gets up, turns, takes a step or two towards)
          if (s.fresh) s.up = !lies(B) || Math.random() < 0.6; if (!s.up) return false; if (s.t < 0.35) return false; if (B.pose !== 'greet' && B.v < 0.1 && B.wantV < 0.02) B.pose = 'greet';
          if (d > 0.95) go(N, O, C.x, C.z, 0.45, 0.9, true); else face2(B, C.x, C.z); return false;
        }
        facing(N, M, s.ok || M.led ? 0.5 : 1.15, 0.262, FP); const e = hyp(FP.x - B.x, FP.z - B.z), v = d > 1.3 ? 1.0 : d > 0.75 ? 0.62 : 0.36, there = go(N, O, FP.x, FP.z, v, 0.045, true); if (N.seen[M.id + '0'] === undefined && d < 1.05 && d > 0.8 && !M.led) { N.seen[M.id + '0'] = B.t; N.shy = B.t + rnd(0.9, 1.6); }   // (the first time: it stops short and has a look first)
        if (B.t < (N.shy || 0)) { B.wantV = 0; B.wantYaw = null; return false; }
        if (there || (e < 0.10 && nn < 0.10)) { if (face2(B, h[0], h[2]) && B.v < 0.12) { go2(s, 'greet', 1); s.T = rnd(2.4, 3.8); } }
        return s.t > 12 || (M.led && C.v > 0.9);
      }
      B.glad = !lies(B); if (B.pose !== 'sit' && !lies(B) && B.v < 0.1 && B.wantV < 0.02) B.pose = 'greet'; B.look.on = false;
      if (s.fresh) act(N, 'nose', { T: s.lead ? s.T : 4.5 }); keep(B, h); if (s.lead && nn > 0.16 && s.t > 0.8) { if (M.led) return true; go2(s, 'greet', 0); B.act = null; return ++s.n > 3; }
      if (s.lead && s.t > s.T) return after(N, M, O, s); if (!s.lead && s.t > 6) return true;
      return false;
    },
    // past each other, side to side, cheek and flank pressed along, the tails crossing; round, and once more
    brush(N, M, O, dt, s) {
      const B = N.B, C = M.B, sy = Math.sin(B.yaw), cy = Math.cos(B.yaw), dx = C.x - B.x, dz = C.z - B.z, f = dx * sy + dz * cy, l = dx * cy - dz * sy, d = hyp(dx, dz); B.glad = true; if (B.act && B.act.k === 'nose') B.act = null;
      if (s.p % 2 === 0) {
        if (s.fresh) { s.a = Math.atan2(dx, dz); s.x = B.x; s.z = B.z; if (s.lead && s.ok) s.p = s.p % 4 + (wrap(B.yaw - s.a) + wrap(C.yaw - s.a - PI) > 0.4 ? 4 : 0);   // (on the side they are turned to: the asker says which, 4 more is the other one)
          s.sd = s.lead && !s.ok ? (l > 0 ? 1 : -1) : s.p > 3 ? -1 : 1; s.d = d; s.w = s.lead && !s.ok ? 0.128 : 0.060; }
        if (!s.lead && s.t < 0.15) return false; const along = (B.x - s.x) * Math.sin(s.a) + (B.z - s.z) * Math.cos(s.a), end = s.ok ? s.d * 0.5 + 0.34 : s.d + 0.34, g = Math.min(along + 0.32, end + 0.40), in1 = sm(-0.02, 0.09, along) + 1.4 * (1 - sm(0.04, 0.30, along));   // (a decided step to the side first, then back in along the other)
       
        go(N, O, s.x + Math.sin(s.a) * g - s.sd * Math.cos(s.a) * s.w * in1 - 0, s.z + Math.cos(s.a) * g + s.sd * Math.sin(s.a) * s.w * in1, 0.36, 0.03, true); B.look.on = false;
        // (the lean: from when the heads meet until the tails have crossed)
        const by = sm(0.42, 0.24, f) * sm(-0.38, -0.20, f), hd = sm(0.50, 0.36, f) * sm(-0.16, 0.06, f), sd = l > 0 ? 1 : -1; B.rub = ease(B.rub || 0, -sd * 0.20 * by, 0.10, dt); B.tilt = ease(B.tilt || 0, -sd * 0.55 * hd, 0.14, dt); B.tiltY = ease(B.tiltY || 0, sd * 0.34 * hd, 0.14, dt); B.rubT = ease(B.rubT || 0, sd * sm(0.16, -0.06, f) * sm(-0.62, -0.36, f), 0.12, dt); B.lidWant = 0.75 * Math.max(by, hd); N.purr = Math.max(N.purr, 0.35 * by);
        if (s.lead && (along > end - 0.06 || s.t > 6)) { if (!s.ok) { B.lidWant = 0; return true; } go2(s, 'brush', s.p + 1); } return false;
      }
      B.lidWant = 0; B.tilt = ease(B.tilt || 0, 0, 0.2, dt); B.tiltY = ease(B.tiltY || 0, 0, 0.2, dt); B.rubT = ease(B.rubT || 0, 0, 0.3, dt); if (s.t < 0.25) { B.wantV = Math.max(0.2, B.wantV); return false; } const h = C.G.P[IX.head]; lookAt(B, h[0], h[1], h[2]); const at = face2(B, C.x, C.z);
      if (s.lead && s.t > 1.1 && at && d > 0.50) { if (s.p % 4 < 2 && Math.random() < 0.55) go2(s, 'brush', 2); else return after(N, M, O, s); } return s.lead && s.t > 5;
    },
    // one lies down and has its head washed by the other, eyes shut
    groom(N, M, O, dt, s) {
      const B = N.B, C = M.B, w = onHead(C, CROWN, P0); B.glad = false;
      if (!s.lead) { B.look.on = false; if (!lies(B) && B.pose !== 'loaf' && !B.act) settle(N, 'loaf'); B.lidWant = ease(B.lidWant, s.p ? 0.6 : 0.3, 0.6, dt); N.purr = Math.max(N.purr, s.p ? 0.6 : 0); return s.t > 24; }
      if (s.p === 0) { const h = C.G.P[IX.head]; lookAt(B, h[0], h[1], h[2]); const a0 = wrap(Math.atan2(B.x - h[0], B.z - h[2]) - C.yaw); if (s.fresh) s.sd = a0 > 0 ? 1 : -1; if (s.t < 1.5 && s.ok) return false; const a = C.yaw + s.sd * clamp(a0 * s.sd, 0.35, 1.25); FP.x = w[0] + Math.sin(a) * 0.212; FP.z = w[2] + Math.cos(a) * 0.212;
        if (go(N, O, FP.x, FP.z, 0.34, 0.035, true) && face2(B, h[0], h[2]) && B.v < 0.05 && lies(C) && h[1] - C.y < 0.24) { go2(s, 'groom', 1); s.T = rnd(8, 15); } return s.t > 11; }
      B.look.on = false; if (s.fresh) act(N, 'lick', { T: s.T }); if (!lies(C)) { B.act = null; return true; } const q = B.act && B.act.k === 'lick' ? Math.floor(B.act.t / 3.1) : 0; w[0] += 0.018 * Math.sin(q * 2.1 + 0.4); w[2] += 0.018 * Math.cos(q * 2.9); w[1] -= q % 3 === 2 ? 0.006 : -0.002; keep(B, w);
      if (B.act && hyp(C.x - B.x, C.z - B.z) > 0.6) { B.act = null; return true; } if (!B.act && s.t > 1) { N.soc = null; N.socAt = B.t; N.nid = M.id; begin(N, 'nap', rnd(30, 70)); return false; } return false;
    },
    // one runs, the other after it; they stop, face each other low down, and it goes the other way round
    chase(N, M, O, dt, s) {
      const B = N.B, C = M.B, d = hyp(C.x - B.x, C.z - B.z), q = s.p % 4, me = (q < 2) === !!s.lead; B.glad = false; if (s.fresh) { B.act = null; B.stalk = false; if (q % 2 === 0) { if (B.pose !== 'stand') B.pose = 'stand'; N.pnT = B.t + (s.p ? 0.10 : 0.9); N.flT = 0; if (s.lead) s.T = rnd(2.6, 5.2); } else if (s.lead) s.T = rnd(1.6, 2.7); }
      N.tired = clamp(N.tired + dt / 45, 0, 1); if (B.jump) return false;
      if (q % 2 === 0) {
        if (me) { flee(N, M, O, s.t < 0.5 || d < 0.9 ? 2.35 : 1.9); if (C.jump && d < 0.5 && B.v < 0.5 && Math.random() < dt * 6) jumpAsk(B, { quick: true, high: rnd(0.2, 0.34), far: 0.25 }); } else if (s.t > 0.22 || s.p === 0 && s.t > 0.35) hunt(N, M, O, 2.35); else lookAt(B, C.x, C.y + 0.1, C.z);
        if (s.lead && s.t > s.T) { if (++s.n > 4 || N.tired > 0.75) return after(N, M, O, s); go2(s, 'chase', s.p + 1); } return s.t > 9;
      }
      // (face to face: the one who is to run next stands or crouches; the other wriggles its hindquarters)
      const h = C.G.P[IX.head]; lookAt(B, h[0], h[1], h[2]); B.pupil = 0.92; B.flick = 0.5 * Math.sin(B.t * 7); B.whiskT = 0.5; const ok = d < 0.52 && s.t > 0.2 ? (jumpAsk(B, { quick: true, high: 0.12, far: -0.32, yaw: Math.atan2(C.x - B.x, C.z - B.z) }), false) : d > 1.35 ? (go(N, O, C.x, C.z, 1.1, 1.1), false) : face2(B, C.x, C.z);
      if (ok && B.v < 0.1 && B.pose !== 'crouch') settle(N, 'crouch'); if (ok && !me && s.t > 0.8 && !B.act && B.pose === 'crouch' && !s.wig) { s.wig = s.p; act(N, 'wiggle', { T: 2.2 }); } if (s.wig && s.wig !== s.p) s.wig = 0;
      if (s.lead && s.t > s.T) go2(s, 'chase', s.p + 1); return s.t > 7;
    },
    // a play fight: one throws itself on its side, paws up; the other stands over it and bats
    tussle(N, M, O, dt, s) {
      const B = N.B, C = M.B, d = hyp(C.x - B.x, C.z - B.z), h = onHead(C, NOSE, P0), dx = C.x - B.x, dz = C.z - B.z; B.glad = false; B.pupil = 0.85; N.tired = clamp(N.tired + dt / 60, 0, 1); if (B.jump) return false;
      if (s.lead) {   // (the asker is the one that goes down)
        if (s.p === 0) { lookAt(B, h[0], h[1], h[2]); if (s.fresh) { s.st = 0; B.act = null; } if (s.st === 0) { const a = Math.atan2(dx, dz); B.wantYaw = Math.abs(wrap(a + 1.35 - B.yaw)) < Math.abs(wrap(a - 1.35 - B.yaw)) ? wrap(a + 1.35) : wrap(a - 1.35); if (Math.abs(wrap(B.wantYaw - B.yaw)) < 0.2 || s.t > 1.6) { B.wantYaw = null; settle(N, 'flop', dx * Math.cos(B.yaw) - dz * Math.sin(B.yaw) > 0 ? 1 : -1); s.st = 1; s.t1 = s.t; } } else if (s.t - s.t1 > 1.0) { go2(s, 'tussle', 1); s.T = rnd(6, 11); } return !s.ok && s.t > 5; }
        if (s.p === 1) { B.look.on = false; if (s.fresh) act(N, 'paddle', { T: s.T }); keep(B, d < 0.55 ? h : (h[1] = 0.16, h)); if (s.t > s.T) { B.act = null; settle(N, 'loaf', B.side); go2(s, 'tussle', 2); } return false; }
        if (s.t > 0.9) { if (B.pose === 'loaf') settle(N, 'crouch'); } lookAt(B, h[0], h[1], h[2]); if (s.t > 1.7) { if (N.tired < 0.7 && Math.random() < 0.6) { go2(s, 'chase', Math.random() < 0.5 ? 0 : 2); return false; } return true; } return false;
      }
      // over it: before its belly, a paw, another, the head down to it, a hop back and in again
      const k = Math.cos(C.yaw) * C.side, m = -Math.sin(C.yaw) * C.side, al = s.al === undefined ? 0.06 : s.al, bx = C.x + Math.sin(C.yaw) * al, bz = C.z + Math.cos(C.yaw) * al;
      B.earW[0] = B.earW[1] = -0.35; B.earBack = 0.45; B.flick = 0.55 * Math.sin(B.t * 5.2) + 0.25 * Math.sin(B.t * 8.3);
      if (s.p === 2) { if (B.act) B.act = null; lookAt(B, h[0], h[1], h[2]); if (s.fresh && d < 0.55) { jumpAsk(B, { quick: true, gather: 0.16, high: 0.13, far: -0.34, yaw: Math.atan2(dx, dz) }); return false; } if (face2(B, C.x, C.z) && B.v < 0.1 && s.t > 0.6) settle(N, 'crouch'); return false; }
      lookAt(B, h[0], h[1], h[2]); const r = s.p === 0 ? 0.52 : 0.335 + 0.02 * Math.sin(B.t); FP.x = bx + k * r; FP.z = bz + m * r; const e = hyp(FP.x - B.x, FP.z - B.z);
      if (!B.act) { if (s.p === 0 ? s.t < 0.3 : e > 0.10) { go(N, O, FP.x, FP.z, e > 0.3 ? 0.9 : 0.45, 0.05, true); return false; } if (!face2(B, bx, bz) || s.p === 0 || B.v > 0.1) return false; if (B.pose !== 'spar') B.pose = 'spar';
        if (B.t > (s.nx || 0)) { s.nx = B.t + rnd(0.15, 0.7); const q = Math.random(); if (hyp(bx - B.x, bz - B.z) < 0.27) jumpAsk(B, { quick: true, gather: 0.12, high: 0.05, far: -0.12, yaw: Math.atan2(bx - B.x, bz - B.z) }); else if (q < 0.16) { jumpAsk(B, { gather: 0.26, high: 0.05, far: 0.03, yaw: Math.atan2(bx - B.x, bz - B.z) }); s.al = rnd(-0.03, 0.10); } else if (q < 0.72) act(N, 'bat', { n: Math.random() < 0.5 ? 2 : 1, soft: 1, x: bx + k * 0.10 + rnd(-0.03, 0.03), y: 0.10, z: bz + m * 0.10 + rnd(-0.03, 0.03) }); else act(N, 'nose', { T: rnd(1.0, 1.7) }); } }
      else if (B.act.k === 'nose') { P0[0] = bx + k * 0.13; P0[1] = 0.12; P0[2] = bz + m * 0.13; keep(B, P0); }
      return s.t > 16;
    },
    // both sit up and cuff at each other by turns; whoever is cuffed at pulls its head in
    box(N, M, O, dt, s) {
      const B = N.B, C = M.B, d = hyp(C.x - B.x, C.z - B.z), h = onHead(C, NOSE, P0), mine = s.p > 0 && (s.p % 2 === 1) === !!s.lead; B.glad = false; lookAt(B, h[0], h[1], h[2]); B.pupil = 0.8; B.flick = 0.35 * Math.sin(B.t * 6); if (B.act && B.act.k === 'nose') B.act = null;
      if (s.p === 0) { if (s.lead && s.fresh) s.up = Math.random() < 0.5; const r = s.up ? 0.495 : 0.465, a = d > r - 0.07 && d < r + 0.03; if (s.lead && B.pose !== 'sit' && d < r - 0.07 && s.t > 0.3 && (s.hop || 0) < 2 && B.v < 0.06) { if (!face2(B, C.x, C.z)) return s.t > 5; s.hop = (s.hop || 0) + 1; jumpAsk(B, { quick: true, gather: 0.16, high: 0.07, far: d - r, yaw: Math.atan2(C.x - B.x, C.z - B.z) }); return false; }   // (too close: a hop back, its face to it)
        if (B.pose !== 'sit' && !B.jump) { if (!a && s.lead) { if (d > r && (B.wantV || s.t < 5)) go(N, O, C.x - (C.x - B.x) / d * r, C.z - (C.z - B.z) / d * r, 0.3, 0.025, true); } if ((a || !s.lead) && s.t > 0.2 && face2(B, C.x, C.z) && B.v < 0.06 && !s.up) settle(N, 'sit'); } if (s.lead && s.ok && s.t > 1.5 && (s.up ? a && B.v < 0.05 : B.pose === 'sit') && C.pose === 'sit') go2(s, 'box', 1); return s.t > 5; }
      if (s.fresh) { s.hit = 0; s.wt = rnd(0.15, 0.9); } if (mine && !s.hit && s.t > s.wt) { s.hit = 1; act(N, 'bat', { n: Math.random() < 0.4 ? 2 : 1, soft: 1, x: h[0], y: h[1] - 0.012, z: h[2] }); }
      if (s.lead && s.t > (mine ? s.wt + 0.75 : 1.5) && !B.act && !C.act) { if (s.p >= 4 + (s.n0 || (s.n0 = Math.floor(rnd(0, 5))))) return after(N, M, O, s); go2(s, 'box', s.p + 1); } return s.t > 6;
    },
  };
  // what comes next between two (the asker chooses); true: they go their ways
  function after(N, M, O, s) {
    const B = N.B, C = M.B, was = s.k, live = 1 - N.tired; if (B.act && /^(nose|bat)$/.test(B.act.k)) B.act = null;
    if (!s.ok) { s.solo = true;   // it did not answer (asleep, or being walked): along its side, or down beside it
      if (was !== 'greet' || M.led || !still(C)) { if (was === 'greet' && M.led && still(C) && C.pose !== 'crouch') { go2(s, 'brush', 0); return false; } return true; }
      if (lies(C)) { if (Math.random() < 0.45) { go2(s, 'groom', 0); return false; } N.soc = null; N.socAt = B.t; N.nid = M.id; begin(N, 'nap', rnd(30, 70)); return false; } go2(s, 'brush', 0); return false;
    }
    const w = was === 'greet' ? { brush: 3, groom: lies(C) ? 5 : 1.4, chase: 2.6 * live, tussle: 1.6 * live, box: 1.2 * live, part: 0.6 } : was === 'brush' ? { groom: 2, chase: 1.2 * live, tussle: 1.2 * live, box: 0.8 * live, part: 1.6 } : was === 'chase' ? { tussle: 2.5 * live, box: 0.6, groom: 0.8, part: 1.6 } : { chase: 2 * live, groom: 0.8, part: 1.4 };
    let t = 0; for (const k in w) t += w[k]; let r = Math.random() * t, k = 'part'; for (const q in w) { r -= w[q]; if (r <= 0) { k = q; break; } } if (N.only) k = N.only;
    if (k === 'part') return true; go2(s, k, 0); s.n = 0; return false;
  }
  Object.assign(DOES, {
    // with another: what they are at, step by step
    mate(N, O, dt) {
      const s = N.soc, B = N.B, M = s && mateOf(N, s.id); if (!s || !M) return parted(N); s.all += dt; const w = M.w, yes = !!(w && w[0] === N.id);
      if (s.solo) { /* on its own account */ } else if (s.lead) { if (yes) { s.ok = true; s.lost = 0; } else if (s.ok && (s.lost += dt) > 0.8) return parted(N); if (yes && w[3] && M.id < N.id) { s.lead = false; }
        if (!s.ok && w && !yes && WITH[w[1]]) { const d = hyp(M.B.x - B.x, M.B.z - B.z); if (B.act && B.act.k === 'nose') B.act = null; if (d > 1.6) return parted(N); N.soc = null; N.socAt = B.t; N.gm = M; N.gk = 'mate'; N.gazeT = 6; B.glad = false; begin(N, 'sit', rnd(7, 15)); N.step = 1; N.watch = M.id; return false; } }   // (it is busy with a third: down it sits, and watches the two)
      else if (!yes || !w[3]) { if ((s.lost += dt) > 0.8) return parted(N); } else { s.lost = 0; if (w[1] !== s.k || w[2] !== s.p) go2(s, w[1], w[2]); }
      if (s.all > 80 || !leashed(O, B.x, B.z, LEASH + 0.5)) return parted(N); const f = s.fresh; s.t += dt; B.earBack = 0; const end = WITH[s.k](N, M, O, dt, s); if (f && s.t) s.fresh = false; return end && s === N.soc ? parted(N) : false;
    },
    // lies down beside one that rests, close up; the heads down together
    nap(N, O, dt) {
      const B = N.B, M = mateOf(N, N.nid), C = M && M.B; if (N.step < 3 && (!M || !lies(C) || !still(C) || C.pose === 'flop')) return true;
      if (N.step === 0) {   // where: against its side or its back, where nobody lies yet
        if (N.t < 0.05) N.tries = 0; if (++N.tries > 4) return true;
        const cu = C.pose === 'curl', cx = cu ? 0.070 * C.side : 0, cz = cu ? -0.055 : -0.02, sx = Math.sin(C.yaw), cs = Math.cos(C.yaw), mx = C.x + cs * cx + sx * cz, mz = C.z - sx * cx + cs * cz; let best = -9; N.cu = cu; N.curl = cu || Math.random() < 0.35;
        for (let i = 0; i < 28; i++) {
          const a = (i >> 1) / 14 * TAU, ls = Math.abs(Math.sin(a)); if (!cu && ls < 0.8) continue; const rr = cu && N.curl ? 0.245 : cu ? 0.20 : N.curl ? 0.215 : 0.142, ya = N.curl ? C.yaw + a + PI / 2 * (i & 1 ? 1 : -1) : C.yaw + (cu ? a + PI / 2 : 0), px = mx + Math.sin(C.yaw + a) * rr, pz = mz + Math.cos(C.yaw + a) * rr, sd = N.curl ? (i & 1 ? 1 : -1) : Math.random() < 0.5 ? 1 : -1;   // (it lies down along the other's side and curls in towards it)
          let q = -hyp(px - B.x, pz - B.z) * 0.6 + rnd(0, 0.2); if (O.ok && hyp(px - O.x, pz - O.z) < 0.35) q -= 2; if (N.surf.length && solid(N, px, pz, B.y, 0.05)) q -= 4; const ox = N.curl ? 0.070 * sd : 0, oz = N.curl ? -0.055 : -0.02, sy = Math.sin(ya), cy = Math.cos(ya), qx = px - cy * ox - sy * oz, qz = pz + sy * ox - cy * oz; if (crowded(N, qx, qz, ya, N.curl, sd, M) > 0.015) q -= 3; q -= 45 * Math.max(0, crowded(N, qx, qz, ya, N.curl, sd, null, M) - 0.012); if (N.curl) q -= 30 * Math.max(0, crowded(N, qx, qz, ya, false, sd) - 0.015);   /* (it lies long for a moment before it curls up) */ if (q > best) { best = q; N.nyaw = wrap(ya); N.nsd = sd; N.sx = qx; N.sz = qz; }
        }
        N.step = 1; N.t0 = N.t; N.napAt = N.t; return best < -2.5;
      }
      const h = C && C.G.P[IX.head]; if (N.step === 1 || N.step === 2) { if ((C.pose === 'curl') !== N.cu) { B.glad = false; N.step = 0; return false; }   // (somebody was quicker: the farther one gives way and looks for another place)
        if (N.t - N.napAt > 0.35) { N.napAt = N.t; const d = hyp(N.sx - B.x, N.sz - B.z); if (N.mates.some(K => K !== M && K.B.G.P[0] && (lies(K.B) || hyp(N.sx - K.B.x, N.sz - K.B.z) < d)) && crowded(N, N.sx, N.sz, N.nyaw, N.curl, N.nsd, M) > 0.02) { B.glad = false; N.step = 0; return false; } }
      }
      if (N.step === 1) { lookAt(B, h[0], h[1], h[2]); B.glad = N.t - N.t0 < 2 && hyp(N.sx - B.x, N.sz - B.z) > 0.5; if (go(N, O, N.sx, N.sz, 0.42, 0.035, true) || N.t - N.t0 > 9) { B.glad = false; N.step = 2; N.t0 = N.t; } return false; }
      if (N.step === 2) { B.look.on = false; const e = wrap(N.nyaw - B.yaw); if (Math.abs(e) > 0.18 && N.t - N.t0 < 3) { B.wantYaw = N.nyaw; B.wantV = 0; } else { settle(N, 'loaf', N.nsd); N.step = 3; N.t0 = N.t; } return false; }
      if (N.step === 3) { if (h) lookAt(B, h[0], h[1], h[2]); if (N.t - N.t0 > 3.2) { if (N.curl && crowded(N, B.x, B.z, B.yaw, true, N.nsd, M) < 0.02 && crowded(N, B.x, B.z, B.yaw, true, N.nsd, null, M) < 0.03) settle(N, 'curl', N.nsd); else N.curl = false; N.step = 4; N.t0 = N.t; N.T = N.t + rnd(28, 75); } return false; }
      if (N.curl) { B.look.on = false; B.asleep = N.t - N.t0 > 2.5; peek(N, dt); } else { if (N.t < (N.pk || 0)) peek(N, dt); else doze(N, O, dt); }
      if (N.t > N.T) { B.asleep = false; if (B.pose === 'curl') settle(N, 'loaf', B.side); N.rose = true; return true; } return false;
    },
    // a tail tip that moves: creeps up on it, pounces, bats at it
    tail(N, O, dt) {
      const B = N.B, M = mateOf(N, N.nid), C = M && M.B; if (!M || C.v > 0.3 || C.jump || C.G.P[Z.tail[8]][1] > 0.16 || N.t > 20) { B.stalk = false; return true; } const p = C.G.P[Z.tail[8]], q = C.G.P[Z.tail[6]], tx = p[0] + (p[0] - q[0]) * 0.5, tz = p[2] + (p[2] - q[2]) * 0.5, dx = tx - B.x, dz = tz - B.z, d = hyp(dx, dz), a = Math.abs(wrap(Math.atan2(dx, dz) - B.yaw)); lookAt(B, tx, 0.03, tz); B.pupil = 0.9; B.whiskT = 0.5; B.earW[0] = B.earW[1] = 0.12;
      if (N.step === 0) { B.stalk = true; if (d < 0.55 && a < 0.4) { B.stalk = false; settle(N, 'crouch'); N.step = 1; N.t0 = N.t; } else go(N, O, tx, tz, d > 1.2 ? 0.8 : 0.28, 0.3, true); if (d < 0.5 && a >= 0.4) B.wantYaw = Math.atan2(dx, dz); return N.t > 14; }
      if (N.step === 1) { if (N.t - N.t0 > 0.6 && !B.act) { act(N, 'wiggle', { T: rnd(0.9, 1.7) }); N.step = 2; } return false; }
      if (N.step === 2) { if (!B.act) { jumpAsk(B, { yaw: Math.atan2(dx, dz), quick: true, high: rnd(0.09, 0.15), far: clamp((d - 0.12) * CARRY, 0.08, 0.5) }); N.step = 3; N.n = 0; N.t0 = N.t + 0.4; } return false; }
      if (B.jump || B.act) return false; if (d > 0.30 || a > 0.5) { if (d > 0.8) return true; go(N, O, tx, tz, 0.4, 0.22, true); if (a > 0.4) B.wantYaw = Math.atan2(dx, dz); return false; }
      B.wantV = 0; B.wantYaw = null; if (N.t > N.t0) { if (++N.n > 3 + (N.nx || 0)) { N.socAt = B.t; return true; } act(N, 'bat', { n: Math.random() < 0.4 ? 2 : 1, soft: 1, x: p[0], y: p[1], z: p[2], s: dx * Math.cos(B.yaw) - dz * Math.sin(B.yaw) > 0 ? 1 : -1 }); N.t0 = N.t + rnd(0.8, 1.8); } return false;
    },
    // after one that runs by, for the fun of it
    after(N, O, dt) {
      const B = N.B, M = mateOf(N, N.nid); if (!M || N.t > N.T || !leashed(O, B.x, B.z, LEASH)) return true; if (B.jump) return false; N.tired = clamp(N.tired + dt / 45, 0, 1); hunt(N, M, O, 2.3); N.still = M.B.v < 0.5 ? (N.still || 0) + dt : 0; if (N.still > 0.7) { N.still = 0; if (!M.w && Math.random() < 0.6) return !ask(N, M, 'greet'); return true; } return false;
    },
    // trots along behind one that is being walked, its tail up
    tag(N, O, dt) {
      const B = N.B, M = mateOf(N, N.nid), C = M && M.B; if (!M || N.t > N.T || C.v > 1.5 || !leashed(O, B.x, B.z, LEASH)) return true; const d = hyp(C.x - B.x, C.z - B.z), x = C.x - Math.sin(C.yaw) * 0.42 + Math.cos(C.yaw) * 0.10, z = C.z - Math.cos(C.yaw) * 0.42 - Math.sin(C.yaw) * 0.10; B.glad = true; lookAt(B, C.x, 0.2, C.z); go(N, O, x, z, clamp(C.v + (hyp(x - B.x, z - B.z) - 0.1) * 1.2, 0.3, 1.7), 0.10); N.still = C.v < 0.1 ? (N.still || 0) + dt : 0; if (N.still > 1.0) { N.still = 0; return d < 1.4 ? !ask(N, M, 'greet') : true; } return false;
    },
    // another's ball: low down on the far side of it, all eyes; what comes near is batted back
    keeper(N, O, dt) {
      const B = N.B, M = mateOf(N, N.nid), b = M && M.ball; if (!b || !b.on || N.t > N.T || !leashed(O, b.x, b.z, LEASH)) return true; if (B.jump) return false; const dx = b.x - B.x, dz = b.z - B.z, d = hyp(dx, dz), v = hyp(b.vx, b.vz); lookAt(B, b.x, b.y, b.z); B.pupil = 0.85; B.whiskT = 0.4; B.earW[0] = B.earW[1] = 0.12; if (B.act) return false;
      if (d < 0.27 && v < 0.7) { B.wantV = 0; if (!face2(B, b.x, b.z)) return false; if (B.v < 0.1 && N.t > (N.t1 || 0)) { if (B.pose === 'crouch') B.pose = 'stand'; act(N, 'bat', { n: 1, x: b.x, y: b.y, z: b.z, toy: M.id }); N.t1 = N.t + rnd(0.9, 1.6); } return false; }
      if (d < 0.75 && v < 0.35 && hyp(b.x - M.B.x, b.z - M.B.z) > d * 0.8) { go(N, O, b.x, b.z, 0.9, 0.2); return false; }
      const ox = M.B.x - b.x, oz = M.B.z - b.z, l = hyp(ox, oz) || 1, x = b.x - ox / l * 0.8, z = b.z - oz / l * 0.8, e = hyp(x - B.x, z - B.z); if (d < 0.5 || e > 0.75) { go(N, O, x, z, e > 1.4 ? 1.5 : 0.7, 0.2); return false; } if (face2(B, b.x, b.z) && B.v < 0.08 && B.pose !== 'crouch') settle(N, 'crouch'); return false;
    },
  });
  // asleep, and someone comes close or lies down by it: an ear, an eye, and down again
  function peek(N, dt) {
    const B = N.B; for (const M of N.mates) if (M.B.v > 0.12 && hyp(M.B.x - B.x, M.B.z - B.z) < 0.5 && N.t > (N.pkN || 0)) { N.pk = N.t + rnd(1.0, 1.8); N.pkN = N.t + rnd(6, 14); N.gm = M; }
    if (N.t < (N.pk || 0) && N.gm) { const p = N.gm.B.G.P[IX.head]; B.asleep = false; B.lidWant = 0; B.wake = 1; lookAt(B, p[0], p[1], p[2]); B.earW[0] = B.earW[1] = 0.05; } else if (B.wake) { B.wake = 0; B.look.on = false; }
  }
  // never through each other: shoulders, rump and head are kept a body's width apart; who lies stays, who comes gives way
  const RND = [['hips', 0.056], ['chest', 0.054], ['head', 0.040]];
  function apart(N, dt) {
    const B = N.B, P = B.G.P; if (B.jump || lies(B) || !P[0]) return; let px = 0, pz = 0, sum = 0, on = null;
    for (const M of N.mates) {
      const C = M.B, Q = C.G.P; if (hyp(C.x - B.x, C.z - B.z) > 0.7 || (C.jump && C.S.hy - C.y > 0.35)) continue; const share = lies(C) || C.pose === 'sit' || M.led || still(C) && !still(B) ? 1 : 0.5;
      const wash = B.act && B.act.k === 'lick' || C.act && C.act.k === 'lick'; for (const a of RND) for (const c of RND) { if (wash && c[0] === 'head') continue; const p = P[IX[a[0]]], q = Q[IX[c[0]]], y = Math.abs(p[1] - q[1]); if (y > 0.14) continue; let dx = p[0] - q[0], dz = p[2] - q[2]; const d = hyp(dx, dz) || 1e-3, e = (a[1] + c[1]) * Math.sqrt(1 - (y / 0.15) ** 2) - d; if (e <= 0) continue; const k = e * (1 - Math.exp(-dt / 0.035)) * share / d; px += dx * k; pz += dz * k; sum += k * d; on = M; }
    }
    // (two that cross like an X, or walk as one, push each other nowhere: one goes on and the other falls back, and both reckon alike which)
    if (sum > 0.002 && hyp(px, pz) < sum * 0.6) { const C = on.B, mine = N.id < on.id, a = mine ? B : C, b = mine ? C : B, sy = Math.sin(a.yaw), cy = Math.cos(a.yaw), l = (a.x - b.x) * sy + (a.z - b.z) * cy, g = (l < -0.05 ? -1 : 1) * (mine ? 1 : -1) * sum * 0.8; px += sy * g; pz += cy * g; }
    const l = hyp(px, pz); if (!l) return; const m = Math.min(1, 0.9 * dt / l); B.x += px * m; B.z += pz * m; const into = -(px * Math.sin(B.yaw) + pz * Math.cos(B.yaw)) / l; if (into > 0.4) B.v = ease(B.v, B.v * (1.1 - into), 0.05, dt);
  }
  // seen on every body alike, from what the others do by it: a head that is washed, a head that is cuffed at, a tail that is caught
  function felt(B, C, dt, first) {
    const h = B.G.P[IX.head], a = C && C.act; if (first) { B.wash1 = 0; B.fli1 = 0; B.tease = 0; } if (a && h) {
      if (a.k === 'lick' && a.t > 0.6) { onHead(C, MOUTH, TIP); if (Math.hypot(TIP[0] - h[0], TIP[1] - h[1], TIP[2] - h[2]) < 0.13) { B.wash1 = 1; B.washL = lickAt(a.t); B.washS = ease(B.washS || 0.01, (TIP[0] - h[0]) * Math.cos(B.yaw) - (TIP[2] - h[2]) * Math.sin(B.yaw) > 0 ? 1 : -1, 0.3, dt); } }
      if (a.k === 'bat' && a.t % 0.62 > 0.22 && a.t % 0.62 < 0.5 && Math.hypot(a.x - h[0], a.y - h[1], a.z - h[2]) < 0.15) { B.fli1 = 1; B.fliS = -(a.s || 1); }
      }
    if (C && h && (C.stalk || C.pose === 'crouch' || a && a.k === 'bat') && (lies(B) || B.pose === 'sit') && !B.asleep) { const p = B.G.P[Z.tail[4]], dx = p[0] - C.x, dz = p[2] - C.z, d = hyp(dx, dz); if (d < 1.5 && Math.abs(wrap(Math.atan2(dx, dz) - C.yaw)) < 0.5 && hyp(h[0] - C.x, h[2] - C.z) > d) B.tease = 1; }
    if (C && B.teas > 0.35 && !B.asleep && (C.stalk || C.jump || C.pose === 'crouch' || a && (a.k === 'bat' || a.k === 'wiggle'))) { const p = B.G.P[Z.tail[4]]; if (hyp(p[0] - C.x, p[2] - C.z) < 0.75) B.teasT = B.t + 2.4; }   // (and it stays out while the game lasts)
    if (B.t < (B.teasT || 0)) B.tease = 1;
  }
  function feel(B, dt) { B.teas = ease(B.teas || 0, B.tease || 0, B.tease ? 0.5 : 1.2, dt); B.washd = ease(B.washd || 0, B.wash1 || 0, B.wash1 ? 0.35 : 0.6, dt); B.flin = ease(B.flin || 0, B.fli1 || 0, B.fli1 ? 0.035 : 0.22, dt); }
  // what the company makes of an idle cat, before its own ideas
  function company(N, O, dt) {
    const B = N.B; if (!N.mates.length || !N.id) { if (N.soc) N.soc = null; return false; } apart(N, dt); asked(N, O); if (B.tease && lies(B) || B.tease && B.pose === 'sit') { B.flick = 0.55 * Math.sin(B.t * 5.5); if (N.gk !== 'mate') N.gazeT = 0; }
    if (N.k === 'mate' || B.jump || B.act || B.y > 0.05 || B.tease || B.t < (N.whim || 0) || N.only === 'none') return false; N.whim = B.t + 0.5; const calm = /^(sit|loaf|attend|explore|play|zoom|flop)$/.test(N.k) && !(N.k === 'flop' && N.step > 1);
    if (!calm || N.t < 1.5) return false;
    // one runs by: after it. One is walked by: along with it. A new face: over to it
    for (const M of N.mates) { const d = hyp(M.B.x - B.x, M.B.z - B.z); if (d > 2.6 || !leashed(O, M.B.x, M.B.z, LEASH - 0.4) || M.B.y > 0.05) continue;
      if (M.B.v > 1.3 && N.tired < 0.6 && !lies(B) && Math.random() < 0.20) { N.nid = M.id; begin(N, 'after', rnd(3, 7)); return true; }
      if (M.led && M.B.v > 0.3 && M.B.v < 1.2 && d < 1.8 && !lies(B) && Math.random() < 0.07) { N.nid = M.id; begin(N, 'tag', rnd(5, 11)); return true; }
      if (still(M.B) && N.seen[M.id] === undefined && !M.w && d < 2.4 && Math.random() < 0.35) return ask(N, M, 'greet');
      if (M.led && still(M.B) && d < 1.6 && B.t - (N.seen[M.id] || -99) > 25 && Math.random() < 0.10) return ask(N, M, 'greet'); }
    return false;
  }
  function choose(N, O) {
    const B = N.B, far = O.ok ? hyp(O.x - B.x, O.z - B.z) : 0; if (N.rose) { N.rose = false; return begin(N, 'stretch', 9); }
    if (B.y > 0.05) return begin(N, 'down', 9);
    if (far > REACH + 0.2) return begin(N, 'come');
    const w = { sit: 3, loaf: N.alone > 25 ? 2.2 : 0.8, flop: 1.5, play: N.ball.on && (!O.ok || hyp(N.ball.x - O.x, N.ball.z - O.z) < 3) ? 3.0 - N.tired * 2.5 : 0, explore: 1.6, rub: far < 1.8 ? 1.8 : 0.6, sleep: N.alone > 100 ? 1.6 : 0, zoom: N.alone > 30 && N.tired < 0.4 ? 0.35 : 0, climb: 0 };
    N.top = null; for (const s of N.surf) if (s.y > 0.25 && s.y < 1.15 && s.a > 0.12 && Math.random() < 0.5) { const p = s.p[0]; if (hyp(p[0] - O.x, p[1] - O.z) < 3) { N.top = s; w.climb = 1.3; } }
    // (company: what one does when others are about)
    if (N.mates.length && B.y < 0.05) {
      const M = near1(N, O, 2.8, M => !M.w && (still(M.B) || M.B.v < 0.6)), R = near1(N, O, 2.8, M => lies(M.B) && still(M.B) && M.B.pose !== 'flop'), T = near1(N, O, 2.2, M => (lies(M.B) || M.B.pose === 'sit') && still(M.B)), K = near1(N, O, 3, M => M.ball && M.ball.on && M.plays), since = B.t - N.socAt;
      if (M) { w.meet = since > 18 ? 5 : since > 6 ? 1.6 : 0.2; N.m1 = M; } const dz = N.mates.reduce((n, M) => n + (M.B.pose === 'curl' || M.B.pose === 'loaf' ? 1 : 0), 0) / N.mates.length, up = N.mates.length > 1 ? 1 - 0.75 * dz : 1;   // (where most are asleep, somebody is about)
      w.sleep *= up; if (R) { w.nap = (1.6 + N.tired * 3 + (N.alone > 60 ? 1.5 : 0) + (R.B.pose === 'curl' ? 1.5 : 0)) * up; N.m2 = R; } if (T && N.tired < 0.6) { w.tail = 1.3; N.m3 = T; } if (K) { w.keeper = 3.4 * (1 - N.tired); N.m4 = K; }
    }
    w[N.k] = 0; if (N.last in w) w[N.last] *= 0.4; let t = 0; for (const k in w) t += Math.max(0, w[k]); let r = Math.random() * t, k = 'sit'; for (const q in w) { r -= Math.max(0, w[q]); if (r <= 0) { k = q; break; } }
    if (k === 'meet') { ask(N, N.m1, 'greet'); return; } if (k === 'nap' || k === 'tail' || k === 'keeper') N.nid = (k === 'nap' ? N.m2 : k === 'tail' ? N.m3 : N.m4).id;
    begin(N, k, k === 'nap' ? 90 : k === 'keeper' ? rnd(14, 28) : k === 'sit' ? rnd(14, 28) : k === 'loaf' ? rnd(18, 40) : k === 'sleep' ? rnd(40, 90) : k === 'flop' ? rnd(9, 17) : k === 'play' ? rnd(16, 34) : k === 'zoom' ? rnd(4, 7) : 20);
    N.t0 = 0; N.t1 = 0; N.t2 = 0; N.fresh = -1;
  }
  function hopDown(N) {
    const B = N.B, sy = Math.sin(B.yaw), cy = Math.cos(B.yaw);
    for (let d = 0.34; d < 1.1; d += 0.08) {
      const x = B.x + sy * d, z = B.z + cy * d, g = groundAt(N, x, z, B.y - 0.06); let on = false; for (const s of N.surf) if (s.y > g + 0.05 && inside(s, x, z, -0.06)) on = true;
      if (on) continue;
      // (first up to the edge, paws at the lip; then it leans over, looks, and lets itself down)
      if (groundAt(N, B.x + sy * 0.15, B.z + cy * 0.15, B.y) > B.y - 0.05) { B.wantYaw = B.yaw; B.wantV = 0.30; return true; }
      B.wantV = 0; if (B.v > 0.08) return true; jumpAsk(B, { y: g, far: Math.max(0.40, d + 0.06), high: 0.06, slow: true }); return true;
    }
    return false;
  }
  function meow(N, how) { const B = N.B; if (B.meow > 0) return false; B.meow = 1e-3; B.meowT = how === 'soft' ? 0.42 : 0.62; N.calls = (N.calls || 0) + 1; if (N.say) B.meowT = N.say(how === 'soft' ? 'mew' : 'meow', B.G.P[IX.head][0], B.G.P[IX.head][1], B.G.P[IX.head][2], 1) || B.meowT; return true; }

  // Stroked: a hand near its head or along its back. It leans into it, shuts its eyes, purrs; its back rises under a hand
  // that goes towards the tail
  function petStep(N, O, dt) {
    const B = N.B, P = B.G.P; let on = 0, best = 9; N.pat = '';
    for (const h of O.hands) {
      if (!h.ok) continue; const near = (b, r, up) => { const p = P[IX[b]], d = Math.sqrt((h.x - p[0]) ** 2 + (h.y - p[1] - up) ** 2 + (h.z - p[2]) ** 2) - r; if (d < best) { best = d; if (d < 0.05) { N.pat = b; N.ph = h; } } };
      near('head', 0.065, 0.02); near('chest', 0.075, 0.03); near('back', 0.075, 0.03); near('loin', 0.075, 0.03); near('hips', 0.075, 0.03);
    }
    if (best < 0.05 && !B.jump && B.v < 0.3) on = 1;
    N.pet = ease(N.pet, on, on ? 0.18 : 0.5, dt); if (on) { N.petAt = B.t; N.met += dt; }
    if (N.pet > 0.05) {
      N.purr = Math.max(N.purr, N.pet); const p = N.ph, hd = N.pat === 'head' || N.pat === '';
      B.petW = N.pet; if (p) { const dx = p.x - B.x, dz = p.z - B.z, sx = dx * Math.cos(B.yaw) - dz * Math.sin(B.yaw); B.petX = clamp(sx * 0.35, -0.018, 0.018); B.petR = clamp(-sx * 3.5, -0.4, 0.4); } B.petHead = ease(B.petHead || 0, hd ? 1 : 0, 0.2, dt); B.petRump = ease(B.petRump || 0, N.pat === 'hips' || N.pat === 'loin' ? 1 : 0, 0.15, dt);
      if (on && p && N.buzz) N.buzz(p, 0.05 + 0.10 * N.pet);
    } else B.petW = 0;
    return on;
  }
  // the whole mind, once a frame. led: the stick or a button has just been used
  function think(N, O, dt, led) {
    const B = N.B; N.t += dt; N.purr = Math.max(0, N.purr - dt * 0.5); N.tired = clamp(N.tired + (B.v > 1.2 ? dt / 25 : -dt / 60), 0, 1); B.asleep = false; B.rub = ease(B.rub || 0, 0, 0.5, dt); B.nose = 0;
    fidget(N, dt, N.k === 'play' ? 3 : N.k === 'sleep' ? 0.3 : 1);
    const pet = petStep(N, O, dt); keepOut(N, dt);
    B.led = !!(led || N.led);
    if (led) { if (!N.led) { begin(N, 'led'); B.act = null; } N.led = true; N.soc = null; N.idle = 0; N.alone = 0; B.look.on = false; B.tilt = 0; if (N.mates.length) { apart(N, dt); const M = B.v < 0.05 && near1(N, O, 0.8); if (M) { const p = M.B.G.P[IX.head]; lookAt(B, p[0], p[1], p[2]); } } return; }
    N.idle += dt; if (N.led) { if (N.idle < 1.1) return; N.led = false; begin(N, 'attend', 5.5); }
    N.alone += dt * (pet ? 0 : 1); if (pet) N.alone = Math.min(N.alone, 20);
    if (pet) { if (N.k !== 'pet' && N.k !== 'hand' && !(N.step > 1 && (N.k === 'flop' || N.k === 'loaf' || N.k === 'sleep'))) { if (B.pose !== 'sit') B.pose = 'greet'; begin(N, 'pet'); } B.wantV = 0; B.wantYaw = null; if (B.act && B.act.k !== 'roll' && B.act.k !== 'knead') B.act = null; B.look.on = false; if (N.k !== 'loaf' && N.k !== 'sleep') return; N.t -= dt; return; }
    if (N.k === 'pet') { if (B.t - N.petAt > 1.6) { if (N.met > 7 && Math.random() < 0.7) { N.met = 0; begin(N, 'flop', 12); N.step = 2; settle(N, 'loaf'); } else begin(N, 'attend', 5); } else { if (O.ok) lookAt(B, O.x, O.y, O.z); return; } }
    if (B.jump || edge(N)) return;
    if (company(N, O, dt)) return;
    // a hand held low and still, near by
    if (N.k !== 'hand' && N.k !== 'sleep' && B.t - (N.handAt || -9) > 6 && B.y < 0.05) for (const h of O.hands) if (h.ok && h.v < 0.5 && h.y < 0.55 && h.y > 0.03 && O.y - h.y > 0.45 && hyp(h.x - B.x, h.z - B.z) < 1.5) { h.low = (h.low || 0) + dt; if (h.low > 0.9) { N.hnd = h; B.act = null; begin(N, 'hand'); h.low = 0; } } else h.low = 0;
    // left behind: after you, unless it sleeps (then later)
    const far = O.ok ? hyp(O.x - B.x, O.z - B.z) : 0; if (far > REACH + 0.6 && N.k !== 'come' && N.k !== 'zoom' && N.k !== 'down' && (!TOGETHER[N.k] || far > LEASH + 0.6) && (N.k !== 'sleep' || far > 4.5)) { N.behind = (N.behind || 0) + dt; if (N.behind > 1.2) { N.behind = 0; B.act = null; begin(N, B.y > 0.05 ? 'down' : 'come'); return; } } else N.behind = 0;
    const f = DOES[N.k]; if (!f || f(N, O, dt)) { if (N.k === 'hand') N.handAt = B.t; if (N.k !== 'mate') N.soc = null; B.wantV = 0; B.wantYaw = null; choose(N, O); }
  }
  // the stick: the way you push it as you look, further is faster
  function steer(N, O, x, y, dt) {
    const B = N.B, m = clamp((hyp(x, y) - 0.16) / 0.80, 0, 1); if (m <= 0) { B.wantV = 0; B.wantYaw = null; return; }
    const wx = O.fx * -y - O.fz * x, wz = O.fz * -y + O.fx * x; const m1 = hyp(wx, wz) || 1; B.wantYaw = Math.atan2(wx, wz); B.wantV = mix(0.28, 2.4, Math.pow(m, 1.7)); B.stalk = false;
    // against the sofa: it stops there (A takes it up); over the edge of a table: it hops down
    if (N.surf.length && B.y < 0.05 && !B.jump && solid(N, B.x + wx / m1 * 0.24, B.z + wz / m1 * 0.24, B.y, 0)) B.wantV = 0;
    edge(N);
  }
  function hop(N, held) { const B = N.B, q = topAhead(N, 1.35); return jumpAsk(B, q ? { y: q.y, far: q.far, held: false } : { held, y: groundAt(N, B.x + Math.sin(B.yaw) * 0.5, B.z + Math.cos(B.yaw) * 0.5, B.y) }); }

  // ------------------------------------------------------------------------------------------------ the shell's side
  // The cat stands in the headset's room: in a shared room, lined up, in room coordinates (everyone sees everyone's cat
  // at the same place); else on the session's own floor. The right stick is its own while it is out; the ray and the
  // trigger stay the story's.
  const V3 = THREE.Vector3, Q4 = THREE.Quaternion, M4 = THREE.Matrix4;
  let L = null;
  const S = { on: false, want: '', sess: null, B: null, N: null, K: null, lt: 0, fade: 0, going: 0, shown: false, coat: 0, src: null, aWas: false, ledAt: -9, meowN: 0, jumpN: 0, j: null, coming: false, purrAt: 0, buzzAt: 0, planesAt: 0, planes: 0 };
  const F = { m: new M4(), mi: new M4(), floor: null, floorY: 0, kind: '' };
  const HOLDR = { root: null, ball: null };
  const HEAD = { ok: false, p: new V3(), q: new Q4() };
  const hand = () => ({ ok: false, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, v: 0, low: 0, src: null, seen: 0 });
  const O = { ok: false, x: 0, y: 1.6, z: 0, fx: 0, fz: -1, hands: [hand(), hand()] };
  const OTHERS = new Map();   // others' cats by the person's id
  const _p = new V3(), _q = new Q4(), _d = new V3(), _m = new M4();
  let lastT = 0;
  const me = () => (L && L.id && L.id()) || 'me';
  const inRoom = () => !!(L && L.room && L.room());
  const log = (ev, o) => { try { if (L && L.log) L.log(ev, o); } catch (e) { /* no log */ } };
  const notice = (t, s, ms) => { try { if (L && L.notice) L.notice(t, s, ms); } catch (e) { /* no notice */ } };
  const immersive = () => !!HOST.session && (HOST.mode === 'immersive-vr' || HOST.mode === 'immersive-ar');
  function stage() { try { return HOST.stage ? HOST.stage() : null; } catch (e) { return null; } }
  function detach() { if (HOLDR.root && HOLDR.root.parent) HOLDR.root.parent.remove(HOLDR.root); }
  function whyNot() {
    if (!immersive()) return 'Only in VR or AR.';
    const b = X.busy(); if (b) return b;
    if (L && L.camera && L.camera()) return 'Not in camera mode.';
    if (L && L.phone && L.phone()) return 'Not on a phone: it needs a headset.';
    if (D.fail && !D.ok && !D.asked) return '';   // (asked for again as it is called)
    return '';
  }
  function root() {
    if (HOLDR.root) return HOLDR.root;
    return quiet(() => {
      const g = HOLDR.root = new THREE.Group(); g.name = 'the cat'; g.matrixAutoUpdate = false;
      const geo = new THREE.SphereGeometry(BR, 28, 18), m = new THREE.ShaderMaterial({ uniforms: { uKey: { value: LIGHT.key.clone() }, uKeyC: { value: new V3(...LIGHT.keyC) }, uSky: { value: new V3(...LIGHT.sky) }, uGround: { value: new V3(...LIGHT.ground) } },
        vertexShader: 'varying vec3 vO, vN; void main() { vO = normalize(position); vN = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: BALL_F });
      const b = HOLDR.ball = new THREE.Mesh(geo, m); b.name = 'its ball'; b.matrixAutoUpdate = false; b.visible = false; b.frustumCulled = false; g.add(b);
      return g;
    });
  }
  // a ball of wool: threads wound in bands across each other
  const BALL_F = `
varying vec3 vO, vN; uniform vec3 uKey, uKeyC, uSky, uGround;
void main() {
  vec3 p = normalize(vO), N = normalize(vN); float h = 0.0, w = 1e3;
  for (int i = 0; i < 5; i++) {
    float f = float(i); vec3 ax = normalize(vec3(sin(f * 2.4 + 0.5), cos(f * 1.7), sin(f * 3.9 + 1.0))); float a = dot(p, ax);
    vec3 u = normalize(cross(ax, vec3(0.31, 0.77, 0.55))), v = cross(ax, u); float an = atan(dot(p, v), dot(p, u));
    float band = abs(a - 0.10 * sin(an + f)) - 0.26; float t = a * 46.0 + 0.3 * sin(an * 3.0); float r = abs(fract(t) - 0.5) * 2.0, ply = sin(an * 60.0 + t * 6.2832 * 1.0);
    if (band < 0.0 && f + 1.0 > w * -1.0) { h = (1.0 - r * r) * (0.86 + 0.14 * ply); w = 0.0; }
  }
  vec3 c = mix(vec3(0.05, 0.10, 0.18), vec3(0.13, 0.36, 0.55), h);
  float wr = dot(N, uKey) * 0.7 + 0.3; vec3 o = c * (uKeyC * max(wr, 0.0) * 1.1 + mix(uGround, uSky, N.y * 0.5 + 0.5) * 0.8) * (0.55 + 0.45 * h);
  gl_FragColor = vec4(sqrt(max(o, 0.0)), 1.0);
}`;

  // ---- the session and what it says each frame
  function watch(s) {
    if (s === S.sess) return;
    if (S.on) away(true);
    S.sess = s || null; F.floor = null; F.kind = ''; lastT = 0; for (const R of OTHERS.values()) { if (R.K.g.parent) R.K.g.parent.remove(R.K.g); if (R.bm && R.bm.parent) R.bm.parent.remove(R.bm); } OTHERS.clear(); if (!s) { detach(); return; }
    try { if (typeof s.requestReferenceSpace === 'function') s.requestReferenceSpace('local-floor').then(sp => { if (S.sess === s) F.floor = sp; }, () => { /* none: the head's height less 1.6 m */ }); } catch (e) { /* a pretend session */ }
  }
  function sense(s, f, ref, dt) {
    HEAD.ok = false; let vp = null; try { vp = f.getViewerPose(ref); } catch (e) { /* not this frame */ }
    if (vp) { const p = vp.transform.position, o = vp.transform.orientation; HEAD.p.set(p.x, p.y, p.z); HEAD.q.set(o.x, o.y, o.z, o.w); HEAD.ok = true; }
    // the frame it stands in
    const kind = inRoom() ? 'room' : 'own', was = F.kind;
    if (kind === 'room') F.m.copy(L.roomM());
    else { if (was !== 'own' || !S.shown) { let y = null; if (F.floor) { try { const p = f.getPose(F.floor, ref); if (p) y = p.transform.position.y; } catch (e) { /* not now */ } } if (y === null && HEAD.ok) y = HEAD.p.y - 1.6; if (y !== null) F.floorY = y; } F.m.makeTranslation(0, F.floorY, 0); }
    if (was && was !== kind && S.B) { _p.set(S.B.x, S.B.y, S.B.z).applyMatrix4(F.mi.copy(F.mi).invert()); F.mi.copy(F.m).invert(); _p.applyMatrix4(F.mi); }   // (the frame changed under it: put down again before you)
    F.mi.copy(F.m).invert(); F.kind = kind;
    O.ok = HEAD.ok;
    if (HEAD.ok) { _p.copy(HEAD.p).applyMatrix4(F.mi); O.x = _p.x; O.y = _p.y; O.z = _p.z; _d.set(0, 0, -1).applyQuaternion(HEAD.q).transformDirection(F.mi); let l = Math.hypot(_d.x, _d.z); if (l < 0.25) { _d.set(0, _d.y < 0 ? 1 : -1, 0).applyQuaternion(HEAD.q).transformDirection(F.mi); l = Math.hypot(_d.x, _d.z) || 1; } O.fx = _d.x / l; O.fz = _d.z / l; }
    S.src = null; for (const h of O.hands) h.seen = 0;
    let list = null; try { list = s.inputSources; } catch (e) { /* gone */ }
    if (list) for (let i = 0; i < list.length; i++) {
      const x = list[i]; if (!x || (x.handedness !== 'right' && x.handedness !== 'left')) continue; if (x.handedness === 'right' && x.gamepad && !x.hand && x.targetRayMode === 'tracked-pointer') S.src = x;
      let pose = null; try { const sp = x.hand && x.hand.get ? x.hand.get('middle-finger-phalanx-proximal') : x.gripSpace || x.targetRaySpace; pose = sp ? (x.hand && f.getJointPose ? f.getJointPose(sp, ref) : f.getPose(sp, ref)) : null; } catch (e) { /* not tracked */ }
      if (!pose) continue; const h = O.hands[x.handedness === 'right' ? 1 : 0], p = pose.transform.position; _p.set(p.x, p.y, p.z).applyMatrix4(F.mi);
      if (h.ok && dt > 0) { const k = 1 - Math.exp(-dt / 0.05); h.vx += ((_p.x - h.x) / dt - h.vx) * k; h.vy += ((_p.y - h.y) / dt - h.vy) * k; h.vz += ((_p.z - h.z) / dt - h.vz) * k; } else h.vx = h.vy = h.vz = 0;
      h.v = Math.hypot(h.vx, h.vy, h.vz); h.x = _p.x; h.y = _p.y; h.z = _p.z; h.ok = true; h.seen = 1; h.src = x;
    }
    for (const h of O.hands) if (!h.seen) { h.ok = false; h.v = 0; }
    return was && was !== kind;
  }
  // the room's planes (AR, where the session has them), now and then: tops to jump on, walls to keep inside
  function planes(f, ref) {
    const now = performance.now(); if (now - S.planesAt < 2500 || !S.N) return; S.planesAt = now; let set = null; try { set = f.detectedPlanes; } catch (e) { /* not on */ } if (!set || !set.size) { if (S.planes) { S.planes = 0; S.N.surf.length = 0; S.N.walls.length = 0; } return; }
    S.planes = set.size; const sf = [], wl = [];
    for (const pl of set) {
      let pose = null; try { pose = f.getPose(pl.planeSpace, ref); } catch (e) { /* not now */ } if (!pose) continue; _m.fromArray(pose.transform.matrix).premultiply(F.mi); const e = _m.elements, pts = pl.polygon || [], lab = pl.semanticLabel || '';
      const pg = []; for (const q of pts) { _p.set(q.x, q.y || 0, q.z).applyMatrix4(_m); pg.push([_p.x, _p.z, _p.y]); } if (pg.length < 3) continue;
      if (pl.orientation === 'horizontal' && lab !== 'ceiling' && lab !== 'floor') { let a = 0; for (let i = 0, j = pg.length - 1; i < pg.length; j = i++) a += pg[j][0] * pg[i][1] - pg[i][0] * pg[j][1]; if (e[13] > 0.12 && e[13] < 1.4) sf.push({ y: e[13], p: pg, a: Math.abs(a) / 2, solid: !/table|desk|shelf/.test(lab) }); }
      if (pl.orientation === 'vertical') { const nx = e[4], nz = e[6], l = Math.hypot(nx, nz); if (l < 0.5) continue; let r = 0, lo = 9; for (const q of pg) { r = Math.max(r, Math.hypot(q[0] - e[12], q[1] - e[14])); lo = Math.min(lo, q[2]); } if (lo > 0.6) continue; const w = { x: e[12], z: e[14], nx: nx / l, nz: nz / l, r, in: 1 }; w.in = (O.x - w.x) * w.nx + (O.z - w.z) * w.nz > 0 ? 1 : -1; wl.push(w); }
    }
    S.N.surf = sf; S.N.walls = wl;
  }

  // ---- comes and goes
  function call() {
    if (!D.ok) { if (!S.coming) { S.coming = true; load().then(ok => { S.coming = false; if (!ok) { S.on = false; X.release(); S.want = ''; notice('The cat', 'It did not come: its files did not load. Try again.', 5000); } }); } return false; }
    const f = Math.atan2(O.fx, O.fz), a = f + 0.62, r = 2.5; if (!S.B) { S.B = makeBody(); S.K = makeLook(8); eyeOf(S.K); }
    const N = S.N = makeMind(S.B), B = S.B; N.say = say; N.buzz = buzz; S.planesAt = 0;
    place(B, O.x + Math.sin(a) * r, O.z + Math.cos(a) * r, wrap(a + PI)); step(B, 0);
    root().add(S.K.g); const b = N.ball; b.on = true; b.x = O.x + Math.sin(f - 0.55) * 1.35; b.z = O.z + Math.cos(f - 0.55) * 1.35; b.y = 0.35; b.vy = 0; b.vx = Math.sin(f + 1.9) * 0.5; b.vz = Math.cos(f + 1.9) * 0.5;
    S.fade = 0; S.going = 0; S.shown = true; S.lt = Math.round((L && L.now ? L.now() : performance.now())); begin(N, 'come'); N.hello = true; coatFor(); S.K.coat(S.coat);
    log('cat came', {}); if (L && L.changed) L.changed(); return true;
  }
  function away(now) {
    if (!S.on) return; S.on = false; X.release(); S.want = ''; if (now || !S.shown) { gone(); return; } S.going = 1e-3; if (S.N && !S.B.jump) { S.B.act = null; const B = S.B, dx = B.x - O.x, dz = B.z - O.z, l = Math.hypot(dx, dz) || 1; B.wantYaw = Math.atan2(dx / l, dz / l); B.wantV = 1.4; B.glad = false; B.look.on = false; } if (L && L.changed) L.changed(); log('cat left', {});
  }
  function gone() { S.shown = false; S.going = 0; if (S.K && S.K.g.parent) S.K.g.parent.remove(S.K.g); if (HOLDR.ball) HOLDR.ball.visible = false; if (S.N) S.N.ball.on = false; if (!OTHERS.size) detach(); }
  // yours is ginger, unless someone in the room already has one like it out
  function coatFor() { const used = new Set(); for (const R of OTHERS.values()) used.add(R.c); if (used.has(S.coat)) for (let i = 0; i < COATS.length; i++) if (!used.has(i)) { S.coat = i; break; } }

  function say(name, x, y, z, gain) {
    if (!HOST.sfx || !HOST.sfx.play || !immersive()) return 0; let n = name; if (name === 'meow') { S.meowN++; n = 'meow' + (1 + Math.floor(Math.random() * MEOWS)); } else if (name === 'mew') { S.meowN++; n = 'mew' + (1 + Math.floor(Math.random() * MEWS)); }
    try { _p.set(x, y, z).applyMatrix4(F.m); HOST.sfx.play('cat-' + n, { at: [_p.x, _p.y, _p.z], gain: gain === undefined ? 1 : gain }); } catch (e) { /* no sound */ }
    return MEOW_T[n] || 0;
  }
  const MEOWS = 5, MEWS = 3, MEOW_T = { meow1: 0.63, meow2: 0.62, meow3: 0.69, meow4: 0.70, meow5: 0.72, mew1: 0.41, mew2: 0.50, mew3: 0.50 };   // (seconds each: the mouth moves with it)
  // the purr in your hand: soft pulses while you stroke it
  function buzz(h, v) { const t = performance.now(); if (t - S.buzzAt < 48) return; S.buzzAt = t; try { const a = h.src && h.src.gamepad && h.src.gamepad.hapticActuators; if (a && a[0] && a[0].pulse) a[0].pulse(clamp(v * (0.75 + 0.25 * Math.sin(t * 0.004)), 0, 0.3), 26); } catch (e) { /* no buzz */ } }

  function frame(s, t, f) {
    if (!f || typeof f !== 'object' || s !== HOST.session) return; if (!(S.on || S.shown || S.want || OTHERS.size)) { lastT = 0; return; }
    let ref = null; try { ref = HOST.renderer ? HOST.renderer.xr.getReferenceSpace() : null; } catch (e) { /* none */ } if (!ref) return;
    const now = performance.now(), dt = lastT ? clamp((now - lastT) / 1000, 0, 0.1) : 0; pace(s, lastT ? now - lastT : 0); lastT = now;
    const moved = sense(s, f, ref, dt); if (S.want === 'come') { if (HEAD.ok && call()) S.want = ''; } else if (S.want === 'go') { S.want = ''; away(false); }
    const st = stage(); if (!st) return; const r = root(); if ((S.shown || OTHERS.size) && r.parent !== st) quiet(() => st.add(r)); r.matrix.copy(F.m); r.matrixWorldNeedsUpdate = true;
    if (S.shown) {
      const B = S.B, N = S.N; if (moved) { place(B, O.x + O.fx * 1.3, O.z + O.fz * 1.3, Math.atan2(-O.fx, -O.fz)); N.surf = []; N.walls = []; begin(N, 'attend'); N.ball.x = B.x + 0.4; N.ball.z = B.z; N.ball.y = 0.1; }
      if (S.going) { S.going += dt; if (S.going > 0.75) { gone(); return; } } else { gather(); controls(N, B, dt); planes(f, ref); }
      const n = dt > 0.022 ? 2 : 1; for (let i = 0; i < n; i++) { ballStep(N, O, dt / n); step(B, dt / n); }
      S.fade = clamp(S.fade + (S.going ? -dt / 0.6 : dt / 0.5), 0, 1); sounds(N, B, dt); drawCat(S.K, B, S.fade); drawBall(N.ball, S.fade);
    }
    if (OTHERS.size) { others(dt); sense2(dt); }
  }
  const axes = g => (HOST.extras && HOST.extras.axes ? HOST.extras.axes(g) : g.axes.length >= 4 ? [g.axes[2], g.axes[3]] : [g.axes[0] || 0, g.axes[1] || 0]);
  function controls(N, B, dt) {
    let x = 0, y = 0, a = false, led = false; const g = S.src && S.src.gamepad, sleepy = X.choosing && X.choosing();
    if (g && !sleepy) { const q = axes(g); x = q[0] || 0; y = q[1] || 0; const b = g.buttons && g.buttons[4]; a = !!(b && b.pressed); if (g.buttons && g.buttons[3] && g.buttons[3].pressed) x = y = 0; }
    // (what chose it in the chooser is let go first: the same press neither walks it nor makes it jump)
    if (sleepy) S.arm = false; else if (!S.arm) { if (!a && Math.hypot(x, y) < 0.2) S.arm = true; else { x = y = 0; a = false; } }
    if (Math.hypot(x, y) > 0.2) { steer(N, O, x, y, dt); led = true; } else if (N.led) { B.wantV = 0; B.wantYaw = null; }
    if (a && !S.aWas) { S.jumpN++; hop(N, true); led = true; } if (!a && B.jump && B.jump.held) B.jump.held = false; if (!a && B.jumpQ) B.jumpQ.o.held = false; S.aWas = a; if (B.jump && N.led) led = true;
    think(N, O, dt, led);
    if (N.hello && N.k !== 'come') { N.hello = false; if (N.k !== 'led') { begin(N, 'attend', 5); meow(N, 'loud'); } }
  }
  // what is heard of it by itself: its paws when it runs, the purr while it is stroked or rubs along you
  function sounds(N, B, dt) {
    for (let i = 0; i < 4; i++) { const f = B.feet[i]; if (f.was && !f.sw && B.v > 0.9 && !B.jump) say('step', f.x, B.y, f.z, clamp((B.v - 0.7) / 1.8, 0.15, 0.8)); f.was = f.sw; }
    const t = performance.now(); if (N.purr > 0.12 && t > S.purrAt) { const h = B.G.P[IX.chest]; S.breath = !S.breath; say(S.breath ? 'purr' : 'purrOut', h[0], h[1], h[2], clamp(N.purr, 0.2, 1)); S.purrAt = t + (S.breath ? 1090 : 1330); }
  }
  function drawCat(K, B, fade) {
    K.U.uPix.value = 1300; put(K, B.G, B.S); K.fade(fade); const d = O.ok ? Math.hypot(O.x - B.x, O.y - B.y - 0.2, O.z - B.z) : 2, q = K.near || 8; let n = d < 0.7 ? 11 : d < 1.2 ? 9 : d < 2 ? 6 : d < 3 ? 5 : 4; if (n !== q && Math.abs(d - (K.nd || 0)) > 0.12) { K.near = n; K.nd = d; } else n = q; const c = Math.min(PACE.near, 5); K.layers(K.other ? Math.max(3, Math.min(n, FUR_O[c], PACE.cap - 1)) : Math.min(n, FUR_N[c], PACE.cap));   // (from a metre off three layers are hard to tell from nine; two show as an outline)
    if (O.ok) { const x = B.x - O.x, z = B.z - O.z, l = hyp(x, z), f = hyp(O.fx, O.fz); K.fur.visible = K.shells > 0 && !(l > 0.7 && f > 0.5 && (x * O.fx + z * O.fz) / (l * f) < 0.1); }   // (behind you: no fur)
  }
  // the fur gives way first: when frames come late (under 90 a second, or the headset's own slower rate) the cats lose two
  // layers at a time, down to three; once they have been on time for a few seconds one comes back, and stays if it can
  const PACE = { cap: FUR_MAX, ms: 0, at: 0, good: 0, hold: 3, near: 0, less: 0 };
  const FUR_N = [12, 12, 6, 5, 4, 4], FUR_O = [5, 5, 5, 4, 3, 3];   // the most layers yours has, and others' cats, by how many are within 1.3 m of the eyes (five there with 7 each: 11 to 14 ms a frame on a Quest 3; with 3 each: 9)
  const close1 = B => B && Math.hypot(O.x - B.x, O.y - B.y - 0.15, O.z - B.z) < 1.3;
  function closeBy(ms) { let k = 0; if (O.ok) { if (S.shown && close1(S.B)) k++; for (const R of OTHERS.values()) if (R.fade > 0 && close1(R.B)) k++; } if (k >= PACE.near) { PACE.near = k; PACE.less = 0; } else if ((PACE.less += ms / 1000) > 1.5) { PACE.near = k; PACE.less = 0; } }   // (more at once, fewer after a while: no coat flickers)
  function pace(s, ms) {
    if (!(ms > 0)) return; closeBy(Math.min(ms, 60)); if (ms > 60) return; const late = Math.max(11.6, 1160 / (s.frameRate || 72)); PACE.ms = PACE.ms ? PACE.ms + (ms - PACE.ms) * 0.06 : ms; PACE.at += ms / 1000; PACE.good = PACE.ms < late * 0.93 ? PACE.good + ms / 1000 : 0;
    if (PACE.ms > late && PACE.at > 0.35 && PACE.cap > 3) { if (PACE.cap < FUR_MAX && PACE.at < 2) PACE.hold = Math.min(60, PACE.hold * 2); const n = S.K ? S.K.shells : PACE.cap; PACE.cap = Math.max(3, Math.min(PACE.cap, n) - 2); PACE.at = 0; }
    else if (PACE.good > PACE.hold && PACE.cap < FUR_MAX) { PACE.cap++; PACE.at = 0; PACE.good = 0; }
  }
  function drawBall(b, fade, o) { const m = o || HOLDR.ball; m.visible = b.on && fade > 0.02; if (!m.visible) return; _p.set(b.x, b.y, b.z); _q.set(b.q[0], b.q[1], b.q[2], b.q[3]); _d.setScalar(fade); m.matrix.compose(_p, _q, _d); m.matrixWorldNeedsUpdate = true; }

  // ---- in a shared room: a few numbers of yours, 15 times a second; others' cats live here from theirs
  const r3 = v => Math.round(v * 1000) / 1000, PKEYS = Object.keys(POSES), AKEYS = Object.keys(ACTS);
// (w: whom it is with, at what, how far it has got, whether it asked; h: a ball of theirs it has batted)
  function pack(N, lt, coat) {
    const B = N.B, l = B.look, b = N.ball, J = B.jump, A = B.act, s = N.k === 'mate' && N.soc;
    const o = { lt, c: coat, p: [r3(B.x), r3(B.y), r3(B.z), r3(B.yaw)], v: [r3(B.wantV), B.wantYaw === null ? null : r3(B.wantYaw)], o: (PKEYS.indexOf(B.pose) + 1) * B.side, g: (B.glad ? 1 : 0) + (B.stalk ? 2 : 0) + (N.led ? 4 : 0) + (B.asleep ? 8 : 0) + (N.k === 'play' ? 16 : 0), m: S.meowN, d: r3(B.lidWant) }; if (B.sink > 0.01) o.n = r3(B.sink);
    if (A) { o.a = [AKEYS.indexOf(A.k), r3(A.t), A.s || 1, r3(A.k === 'bat' ? A.n || 1 : A.T || 0)]; if (Number.isFinite(A.x)) o.t = [r3(A.x), r3(A.y), r3(A.z)]; } if (l.on) o.l = [r3(l.x), r3(l.y), r3(l.z)]; if (J && J.k !== 'land') o.j = [B.jumpN || 0, r3(J.y1), r3(J.H || J.high || 0), r3(J.vx || J.far || 0), J.k === 'air' ? 1 : 0, J.k === 'gather' && !J.held ? r3(Math.max(0, J.min - J.t)) : 0];   // (the last: how long until it takes off) if (b.on) o.b = [r3(b.x), r3(b.y), r3(b.z), r3(b.vx), r3(b.vz)];
    if (s) o.w = [s.id, WK.indexOf(s.k), s.p, s.lead && !s.solo ? 1 : 0]; else if (N.k === 'keeper') o.w = [N.nid, -1, 0, 0]; if (Math.abs(B.tilt || 0) > 0.03 || Math.abs(B.rub || 0) > 0.01) o.r = [r3(B.tilt || 0), r3(B.rub || 0)]; if (N.hit) o.h = N.hit.map((v, i) => (i ? r3(v) : v)); return o;
  }
  function out() { return S.on && S.shown && inRoom() ? pack(S.N, S.lt, S.coat) : null; }
  const fin = (a, n) => Array.isArray(a) && a.length >= n && a.slice(0, n).every(v => Number.isFinite(v) && Math.abs(v) < 500);
  // someone's cat as they send it, on this device's body for it. N: your own cat's mind, which may be spoken to
  function unpack(R, o, N) {
    const B = R.B; R.o = o; R.going = 0; R.c = clamp(Math.round(+o.c || 0), 0, COATS.length - 1);
    const pk = PKEYS[Math.abs(Math.round(+o.o || 0)) - 1]; if (pk) { if (B.pose !== pk && !(B.move && pk === 'stand')) B.pose = pk; B.side = o.o < 0 ? -1 : 1; }
    B.glad = !!(o.g & 1); B.stalk = !!(o.g & 2); R.led = !!(o.g & 4); B.asleep = R.asleep = !!(o.g & 8); R.plays = !!(o.g & 16); B.lidWant = clamp(+o.d || 0, -0.2, 1); B.sink = clamp(+o.n || 0, 0, 1); if (fin(o.l, 3)) lookAt(B, o.l[0], o.l[1], o.l[2]); else B.look.on = false;
    if (fin(o.a, 4) && AKEYS[o.a[0]]) { const k = AKEYS[o.a[0]], t = fin(o.t, 3) ? o.t : null; if (!B.act || B.act.k !== k || Math.abs(B.act.t - o.a[1]) > 3) B.act = { k, t: Math.max(0, o.a[1]) }; const A = B.act; A.s = o.a[2] < 0 ? -1 : 1; if (k === 'bat') A.n = clamp(Math.round(o.a[3]), 1, 9); else A.T = o.a[3] || undefined; A.x = t ? t[0] : B.x; A.y = t ? t[1] : 0; A.z = t ? t[2] : B.z; } else if (B.act) B.act = null;
    if (fin(o.j, 5) && !B.jump && R.j !== o.j[0]) { R.j = o.j[0]; jumpAsk(B, { quick: true, gather: clamp((+o.j[5] || 0) - 0.05, 0, 0.45), yaw: o.p[3], y: o.j[1], high: o.j[2] > 0 ? clamp(o.j[2], 0.04, 1.6) : 0.35, far: o.j[4] ? 0 : clamp(o.j[3], -1.5, 2) }); if (B.jump) B.jump.vxWant = o.j[4] ? clamp(o.j[3], -1.5, 3) : undefined; }
    R.tilt = fin(o.r, 2) ? clamp(o.r[0], -1, 1) : 0; R.rub = fin(o.r, 2) ? clamp(o.r[1], -0.3, 0.3) : 0;
    const w = o.w; R.w = Array.isArray(w) && typeof w[0] === 'string' && WK[w[1]] && w[2] >= 0 && w[2] < 99 ? [w[0], WK[w[1]], Math.round(w[2]), !!w[3]] : null; R.keeps = Array.isArray(w) && w[1] === -1 ? w[0] : '';
    const b = R.ball || (R.ball = makeBall()); if (fin(o.b, 3)) { if (!b.on) { b.x = o.b[0]; b.y = o.b[1]; b.z = o.b[2]; } b.on = true; b.tx = o.b[0]; b.ty = o.b[1]; b.tz = o.b[2]; b.vx = clamp(+o.b[3] || 0, -4, 4); b.vz = clamp(+o.b[4] || 0, -4, 4); } else b.on = false;
    // (your ball, batted by theirs)
    const h = o.h; if (N && Array.isArray(h) && h[0] === N.id && fin(h.slice(1), 3) && h[1] !== R.h) { if (R.h !== undefined && N.ball.on && hyp(N.ball.x - B.x, N.ball.z - B.z) < 0.7) { N.ball.vx = clamp(h[2], -2.5, 2.5); N.ball.vz = clamp(h[3], -2.5, 2.5); N.ball.vy = 0.3; } R.h = h[1]; } else if (R.h === undefined) R.h = Array.isArray(h) ? h[1] : 0;
  }
  function presIn(id, o, ts) {
    if (typeof id !== 'string' || id === me()) return; let R = OTHERS.get(id);
    if (!o || typeof o !== 'object' || !fin(o.p, 4)) { if (R) { R.going = R.going || 1e-3; if (L && L.changed) L.changed(); } return; }
    if (!D.ok) { load(); return; }
    if (!R || R.lt !== o.lt) { if (!R) { if (OTHERS.size >= 6) return; R = { id, B: makeBody(), K: null }; R.K = makeLook(6); R.K.other = true; eyeOf(R.K); OTHERS.set(id, R); root().add(R.K.g); if (L && L.changed) L.changed(); } R.lt = o.lt; R.fade = 0; R.m = o.m; R.h = undefined; place(R.B, o.p[0], o.p[2], o.p[3], o.p[1]); }
    R.at = performance.now(); unpack(R, o, S.shown ? S.N : null); R.K.coat(R.c); const B = R.B;
    if (Number.isFinite(o.m) && o.m !== R.m) { R.m = o.m; const h = B.G.P[IX.head]; B.meow = 1e-3; B.meowT = say('meow', h[0], h[1], h[2], 0.9) || 0.6; S.meowN--; }
  }
  // (kept to where its owner's device has it: drawn along gently, put there when far off)
  function trail(R, dt, now) {
    const B = R.B, o = R.o, w = fin(o.v, 1) ? o.v[0] : 0, lag = Math.min(0.4, (now - R.at) / 1000); B.wantV = w; B.wantYaw = o.v && Number.isFinite(o.v[1]) ? o.v[1] : null; B.tilt = ease(B.tilt || 0, R.tilt || 0, 0.1, dt); B.rub = ease(B.rub || 0, R.rub || 0, 0.1, dt);
    if (B.jump && B.jump.k === 'air') { const k = 1 - Math.exp(-dt / 0.35); B.x += clamp(o.p[0] - B.x, -0.5, 0.5) * k; B.z += clamp(o.p[2] - B.z, -0.5, 0.5) * k; B.yaw = wrap(B.yaw + clamp(wrap(o.p[3] - B.yaw), -0.6, 0.6) * k); }
    if (!B.jump) { const tx = o.p[0] + Math.sin(o.p[3]) * B.v * lag, tz = o.p[2] + Math.cos(o.p[3]) * B.v * lag, ex = tx - B.x, ez = tz - B.z, e = Math.hypot(ex, ez); if (e > 1.2 || Math.abs(o.p[1] - B.y) > 0.06) place(B, o.p[0], o.p[2], o.p[3], o.p[1]); else { const k = 1 - Math.exp(-dt / 0.25); B.x += ex * k; B.z += ez * k; if (!B.move) B.yaw = wrap(B.yaw + wrap(o.p[3] - B.yaw) * k); } }
    const b = R.ball; if (b && b.on) { const k = 1 - Math.exp(-dt / 0.08), x = b.x, z = b.z; b.x += (b.tx + b.vx * lag - x) * k; b.z += (b.tz + b.vz * lag - z) * k; b.y += (b.ty - b.y) * k; if (dt > 0) { const vx = b.vx, vz = b.vz; b.vx = (b.x - x) / dt; b.vz = (b.z - z) / dt; roll(b, Math.hypot(b.vx, b.vz), dt); b.vx = vx; b.vz = vz; } }
  }
  function others(dt) {
    for (const [id, R] of OTHERS) {
      const B = R.B; if (performance.now() - R.at > 5000) R.going = R.going || 1e-3; if (R.going) R.going += dt; R.fade = clamp((R.fade || 0) + (R.going ? -dt / 0.6 : dt / 0.5), 0, 1);
      if (R.going && R.fade <= 0) { root().remove(R.K.g); if (R.bm) root().remove(R.bm); OTHERS.delete(id); if (!OTHERS.size && !S.shown) detach(); continue; }
      trail(R, dt, performance.now()); step(B, Math.min(dt, 0.033)); drawCat(R.K, B, R.fade);
      if (R.ball && R.ball.on && !R.bm && HOLDR.ball) quiet(() => { R.bm = HOLDR.ball.clone(); root().add(R.bm); }); if (R.bm) drawBall(R.ball, R.fade, R.bm);
    }
  }
  // who else is there, for your cat's mind; and what each body feels of the others'
  function gather() { const N = S.N, m = N && N.mates; if (m) { m.length = 0; N.id = me(); for (const R of OTHERS.values()) if (R.fade > 0.6 && !R.going && R.B.G.P[0]) m.push(R); } }
  const BODIES = [];
  function sense2(dt) { BODIES.length = 0; if (S.shown && S.B) BODIES.push(S.B); for (const R of OTHERS.values()) BODIES.push(R.B); feelAll(BODIES, dt); }
  function feelAll(l, dt) { if (l.length < 2) { for (const B of l) if (B.washd || B.flin || B.teas) { felt(B, null, dt, true); feel(B, dt); } return; } for (const B of l) { felt(B, null, dt, true); for (const C of l) if (C !== B) felt(B, C, dt, false); feel(B, dt); } }

  // ---- what the chooser shows: a small one, sitting; livelier as you come to it
  const CARD = { o: null, B: null, K: null };
  function card() {
    if (!D.ok) { load(); return null; }
    if (!CARD.o) quiet(() => { const g = CARD.o = new THREE.Group(), i = new THREE.Group(); CARD.B = makeBody(); CARD.B.pose = 'sit'; for (let k = 0; k < 200; k++) step(CARD.B, 1 / 60); CARD.K = makeLook(5); CARD.K.shade.visible = false; eyeOf(CARD.K); i.scale.setScalar(0.27); i.rotation.y = 0.42; i.position.set(0.0, 0, 0.004); i.add(CARD.K.g); g.add(i); });
    return { object: CARD.o, title: 'Cat', line: 'Stick walks it, A jumps, B meows', step: cardStep };
  }
  function cardStep(dt, t, hot) { const B = CARD.B; hot = hot || 0; if (hot > 0.5 && !CARD.hot) { CARD.hot = true; if (!B.act) B.act = { k: Math.random() < 0.6 ? 'wash' : 'yawn', t: 0, s: 1, T: 7 }; } if (hot < 0.2) CARD.hot = false; lookAt(B, Math.sin(-0.42 + 0.25 * Math.sin(t * 0.7)) * 2, 0.35, Math.cos(-0.42) * 2); B.flick = 0.4 * Math.sin(t * 2.1) * Math.max(0, Math.sin(t * 0.53)); step(B, clamp(dt, 0, 0.05)); put(CARD.K, B.G, B.S); }

  // ---- the hooks
  const HOLD = { claims: (x, kind) => !!(S.on && x && x === S.src && kind !== 'select' && kind !== 'squeeze' && kind !== undefined), steers: x => !!(S.on && x && x.handedness === 'right' && !x.hand && x.gamepad), why: 'Not while the cat is out: send it home first.', let: () => { if (S.on) S.want = 'go'; } };
  function toggle(why) {
    if (S.on) { S.want = 'go'; return true; } const w = whyNot(); if (w) { notice('Cat', w, 4500); return false; }
    X.hold(HOLD); S.on = true; S.arm = false; S.aWas = false; S.want = 'come'; load(); log('cat asked', { by: why || '' }); notice('Here comes the cat', 'Right stick: walk it, further is faster. A: jump, held: higher. B: meow. Leave it be and it does as it likes; stroke it with your hand.', 7000); return true;
  }
  const HOWTO = 'Right stick walks it (further is faster), A jumps, B meows. Leave it be and it does as it likes near you; stroke it with your hand.';

  return {
    link(o) { L = o || null; },
    session(s) { try { watch(s); } catch (e) { /* never in the way */ } },
    frame(s, t, f) { try { frame(s, t, f); } catch (e) { console.warn('The cat:', e); } },
    // B meows; A is read from the controller each frame (how long it is held says how high); the right stick twice (where
    // no chooser stands between) calls it and sends it home
    input(control) { if (control === 'stick2') return toggle('stick'); if (control === 'b' && S.on && S.shown && !S.going) { S.N.idle = 0; if (!S.N.led) { begin(S.N, 'led'); S.B.act = null; S.N.led = true; } meow(S.N, 'loud'); return true; } return control === 'a' && S.on; },
    start(why) { return S.on ? '' : toggle(why || 'start') ? '' : whyNot() || 'refused'; },
    stop(why) { if (S.on) { if (why === 'switch') away(true); else S.want = 'go'; } },
    running: () => S.on, whyNot, toggle, detach, out, presIn, card,
    person(id) { return id === me() ? (S.on ? 'has a cat out' : '') : OTHERS.has(id) ? 'has a cat out' : ''; },
    menu: () => ({ label: S.on ? 'Cat: send it home' : 'Cat: call it', on: S.on, note: S.on ? HOWTO : 'A cat for the room you are in, seen by everyone here. ' + HOWTO }),
    line() { const N = S.N; return S.on && N ? 'out, ' + N.k + (S.B.act ? ' (' + S.B.act.k + ')' : '') + ', ' + (S.K ? S.K.shells : 0) + ' layers of fur' + (S.planes ? ', ' + S.planes + ' planes' : '') : D.fail ? 'did not load: ' + D.fail : 'not out'; },
    // for tests and the workshop page (test/view.html)
    state: () => ({ on: S.on, shown: S.shown, does: S.N && S.N.k, step: S.N && S.N.step, act: S.B && S.B.act && S.B.act.k, pose: S.B && S.B.pose, p: S.B && [S.B.x, S.B.y, S.B.z], yaw: S.B && S.B.yaw, v: S.B && S.B.v, jump: !!(S.B && S.B.jump), meows: S.meowN, jumps: S.jumpN, pet: S.N && S.N.pet, fade: S.fade, ball: S.N && [S.N.ball.x, S.N.ball.y, S.N.ball.z], others: OTHERS.size, ready: !!D.ok, layers: S.K && S.K.shells }),
    debug: { over, inside, groundAt, D, POSES, WAYS, GAIT, V, Z, S, O, OTHERS, F, pack, unpack, trail, feelAll, ask, WITH, makeBall, makeBody, makeLook, makeMind, think, steer, hop, begin, act, meow, ballStep, drawBall, root, DOES, ACTS, eyeOf, put, step, solve, place, jumpAsk, spr, IX, NAMES, REST, load },
  };
});
