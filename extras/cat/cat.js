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
uniform vec3 uLo, uHi; uniform float uReach, uBreath;
varying vec2 vUv; varying vec3 vN, vC, vW; varying float vH, vLen;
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
  vH = h; vLen = l; vUv = uv; vN = N; vC = C;
  vec4 w = modelMatrix * vec4(P, 1.0); vW = w.xyz;
  gl_Position = projectionMatrix * viewMatrix * w;
}`;
  const FUR_F = `
uniform sampler2D tCoat, tFur; uniform vec3 uKey, uKeyC, uSky, uGround, uEye; uniform float uFade;
varying vec2 vUv; varying vec3 vN, vC, vW; varying float vH, vLen;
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
  vec3 N = normalize(vN), V = normalize(uEye - vW), T = normalize(vC);
  if (!gl_FrontFacing && vH == 0.0) N = -N;
  float nl = dot(N, uKey), wrapd = clamp((nl + 0.45) / 1.45, 0.0, 1.0);
  float occ = f.g * f.g;
  // (the roots lie in the shade of the hairs over them)
  float deep = mix(1.0, mix(0.58, 1.08, clamp(vH * 1.0 + 0.12 + 0.25 * f.r, 0.0, 1.0)), clamp(vLen * 1.6, 0.0, 1.0));
  vec3 amb = mix(uGround, uSky, 0.5 + 0.5 * N.y) * mix(0.35, 1.0, occ);
  vec3 L = amb + uKeyC * wrapd * mix(0.55, 1.0, occ);
  // (hair's own shine runs across it; its edge glows against the light)
  vec3 Hh = normalize(uKey + V); float th = dot(T, Hh), sp = pow(max(0.0, 1.0 - th * th), 24.0) * clamp(nl + 0.3, 0.0, 1.0) * 0.10 * clamp(vLen * 2.0, 0.0, 1.0);
  float rim = pow(1.0 - clamp(dot(N, V), 0.0, 1.0), 3.0) * (0.10 + 0.35 * vH) * clamp(vLen * 1.5, 0.0, 1.0);
  float wet = vLen < 0.02 ? pow(max(dot(N, Hh), 0.0), 40.0) * 0.18 : 0.0;
  vec3 o = c * L * deep + (c * 0.6 + 0.12) * (rim * uSky * 1.1 + sp * uKeyC) + wet * uKeyC;
  o = o / (1.0 + max(max(o.r, max(o.g, o.b)) - 0.8, 0.0) * 0.6);
  gl_FragColor = vec4(sqrt(max(o, 0.0)) * cut * uFade, cut * uFade);
}`;
  // the eyes: a wet ball; the iris lies behind the cornea (seen through it, bent), the slit opens and closes
  const EYE_V = `
attribute float side; uniform mat3 uEyeR[2]; uniform vec3 uEyeP[2];
varying vec3 vL, vV, vW, vN;
void main() {
  int s = int(side + 0.5); mat3 R = s == 0 ? uEyeR[0] : uEyeR[1]; vec3 P = s == 0 ? uEyeP[0] : uEyeP[1];
  vec4 w = modelMatrix * vec4(P + R * position, 1.0); vW = w.xyz; vL = position; vN = normalize(mat3(modelMatrix) * (R * normalize(position)));
  vec3 e = (cameraPosition - w.xyz) * mat3(modelMatrix); vV = e * R;
  gl_Position = projectionMatrix * viewMatrix * w;
}`;
  const EYE_F = `
uniform float uPupil, uFade, uER; uniform vec3 uKey, uKeyC, uSky, uGround, uEye, uIris, uIris2; uniform vec2 uLid;
varying vec3 vL, vV, vW, vN;
float h1(float n) { return fract(sin(n * 91.7) * 4371.3); }
void main() {
  vec3 v = normalize(vV), n = normalize(vL);
  // into the eye: bent at the cornea, then on to the iris's plane
  vec3 r = refract(-v, n, 0.75); vec3 p = vL / uER; float zi = 0.52, t = (zi - p.z) / min(r.z, -0.15); vec2 q = (p + r * t).xy;
  float d = length(q), a = atan(q.y, q.x), R = 0.80;
  // the slit: a lens as tall as the iris nearly, opening to a round
  float w = mix(0.05, 0.60, uPupil), hh = mix(0.60, 0.64, uPupil), k = (w * w + hh * hh) / (2.0 * w);
  float slit = length(vec2(abs(q.x) + k - w, q.y)) - k;
  float fib = 0.5 + 0.5 * sin(a * 41.0 + 3.0 * sin(a * 7.0)), fi2 = 0.5 + 0.5 * sin(a * 83.0 + d * 9.0);
  vec3 c = mix(uIris2, uIris, smoothstep(0.02, 0.42, slit)); c *= 0.72 + 0.34 * fib * smoothstep(0.0, 0.2, slit) + 0.12 * fi2;
  c *= 1.0 - 0.75 * smoothstep(R - 0.16, R, d);                      // the dark ring at its edge
  c = mix(c, vec3(0.004, 0.004, 0.006), 1.0 - smoothstep(-0.012, 0.018, slit));
  vec3 white = vec3(0.34, 0.24, 0.19); c = mix(c, white * 0.55, smoothstep(R, R + 0.05, d));
  // the upper lid's shade falls on the ball
  float shade = mix(0.42, 1.0, smoothstep(0.62, 0.10, p.y - uLid.x * 0.5)); shade *= mix(0.75, 1.0, smoothstep(0.95, 0.6, length(p.xy)));
  vec3 N = normalize(vN), V = normalize(uEye - vW), H = normalize(uKey + V);
  vec3 o = c * (uSky * 0.75 + uKeyC * 0.75) * shade;
  float fr = 0.03 + 0.55 * pow(1.0 - clamp(dot(N, V), 0.0, 1.0), 4.0); vec3 Rf = reflect(-V, N);
  // (what a wet eye shows: a window's light, the room above, the darker floor)
  float win = smoothstep(0.90, 0.93, dot(Rf, uKey)) ; float win2 = smoothstep(0.975, 0.985, dot(Rf, normalize(uKey * vec3(-1.0, 0.7, 1.0))));
  o += fr * mix(uGround * 0.4, uSky, smoothstep(-0.2, 0.6, Rf.y)) * shade + (win * 0.85 + win2 * 0.25) * uKeyC * mix(0.4, 1.0, shade);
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
          g.eyes = eyesGeo(h.eye); g.whisk = whiskGeo(); g.shade = new THREE.PlaneGeometry(1.1, 1.1).rotateX(-PI / 2);
        });
        D.head = h; D.ok = true; rigSetup();
      } catch (e) { D.fail = String((e && e.message) || e); D.asked = null; console.warn('The cat did not load:', D.fail); }
      return D.ok;
    })());
  }
  // both eyes in one piece: the front of a ball each
  function eyesGeo(r) {
    const p = [], s = [], ix = [], n = 18, m = 9;
    for (let e = 0; e < 2; e++) {
      const o = p.length / 3;
      for (let j = 0; j <= m; j++) for (let i = 0; i <= n; i++) { const a = (i / n) * TAU, b = (j / m) * 1.62; p.push(r * Math.sin(b) * Math.cos(a), r * Math.sin(b) * Math.sin(a), r * Math.cos(b)); s.push(e); }
      for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const a = o + j * (n + 1) + i, b = a + n + 1; ix.push(a, b, a + 1, b, b + 1, a + 1); }
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(p), 3)); g.setAttribute('side', new THREE.BufferAttribute(new Float32Array(s), 1)); g.setIndex(ix);
    return g;
  }
  // the whiskers (from the pads), the brows' and the cheeks' long hairs: curves in the head's own frame (m from its joint)
  function whiskGeo() {
    const p = [], nx = [], w = [], ix = [], SEG = 9, HD = [0, 0.006, 0.024];   // (the middle of the skull from the head's joint)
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
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(p), 3)); g.setAttribute('next', new THREE.BufferAttribute(new Float32Array(nx), 3)); g.setAttribute('whi', new THREE.BufferAttribute(new Float32Array(w), 4)); g.setIndex(ix);
    return g;
  }
  // a cat to look at: its meshes under one group, its uniforms fed from a rig (put below)
  function makeLook(shells) {
    return quiet(() => {
      const V3 = THREE.Vector3, NB = NAMES.length, h = D.head, rgb = a => new V3(a[0], a[1], a[2]);
      const U = { uB: { value: new Float32Array(NB * 12) }, uLo: { value: new V3(...h.lo) }, uHi: { value: new V3(...h.hi) }, uReach: { value: 0.0125 }, uBreath: { value: 0 }, tCoat: { value: D.coat }, tFur: { value: D.fur },
        uKey: { value: LIGHT.key.clone() }, uKeyC: { value: rgb(LIGHT.keyC) }, uSky: { value: rgb(LIGHT.sky) }, uGround: { value: rgb(LIGHT.ground) }, uEye: { value: new V3() }, uFade: { value: 1 },
        uEyeR: { value: new Float32Array(18) }, uEyeP: { value: new Float32Array(6) }, uPupil: { value: 0.3 }, uER: { value: h.eye }, uIris: { value: rgb([0.42, 0.40, 0.07]) }, uIris2: { value: rgb([0.40, 0.24, 0.035]) }, uLid: { value: new THREE.Vector2(0.8, 0.7) },
        uHeadR: { value: new THREE.Matrix3() }, uHeadP: { value: new V3() }, uPix: { value: 900 }, uWhisk: { value: 0 }, uBall: { value: new Float32Array(SHB * 4) }, uFloorY: { value: 0 } };
      const mk = (v, f, o) => new THREE.ShaderMaterial(Object.assign({ uniforms: U, vertexShader: v.replace('NB3', NB * 3), fragmentShader: f.replace(/SHB/g, SHB).replace(/TEXN/g, D.coat.image.width.toFixed(1)), defines: {} }, o || {}));
      const g = new THREE.Group(); g.name = 'cat'; g.matrixAutoUpdate = false;
      const geo = D.geo.fur.clone === undefined ? D.geo.fur : new THREE.InstancedBufferGeometry();
      for (const k in D.geo.skin.attributes) if (k !== 'aShell') geo.setAttribute(k, D.geo.skin.attributes[k]);
      geo.setIndex(D.geo.skin.index); geo.boundingSphere = D.geo.skin.boundingSphere;
      const sh = new THREE.InstancedBufferAttribute(new Float32Array(FUR_MAX), 1); geo.setAttribute('aShell', sh);
      // (one program each: the skin's layer number is 0, the fur's from an attribute an instance)
      const OVER = { transparent: true, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor };
      const mf = mk(FUR_V, FUR_F, Object.assign({ side: THREE.FrontSide }, OVER)), ms = mk(FUR_V, FUR_F, { side: THREE.DoubleSide });
      const skin = new THREE.Mesh(D.geo.skin, ms), fur = new THREE.Mesh(geo, mf), eyes = new THREE.Mesh(D.geo.eyes, mk(EYE_V, EYE_F)), wh = new THREE.Mesh(D.geo.whisk, mk(WHI_V, WHI_F, Object.assign({ depthWrite: false, side: THREE.DoubleSide }, OVER))),
        shade = new THREE.Mesh(D.geo.shade, mk(SH_V, SH_F, { transparent: true, depthWrite: false }));
      for (const m of [skin, fur, eyes, wh, shade]) { m.frustumCulled = false; m.matrixAutoUpdate = false; g.add(m); }
      shade.renderOrder = 1; fur.renderOrder = 2; wh.renderOrder = 4;
      const K = { g, U, skin, fur, eyes, wh, shade, mf, shells: 0,
        // how many layers of fur (0: skin alone), drawn from the skin outwards, each laid over the last
        layers(n) {
          n = clamp(Math.round(n), 0, FUR_MAX); if (n === K.shells) return;
          K.shells = n; for (let i = 0; i < n; i++) sh.array[i] = (i + 1) / n; sh.needsUpdate = true; geo.instanceCount = n; fur.visible = n > 0;
        } };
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
        rest: J(to).slice(), sh: J(up).slice(), s: SIDE[i] };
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
      tail: { up: 0.1, curl: 0, side: 0, tip: 0, wrap: 0 } };
  }
  function makeRig() {
    const n = NAMES.length, r = { R: [], P: [], fat: new Float64Array(n), tp: null, tq: null };
    for (let i = 0; i < n; i++) { r.R.push(new Float64Array(9)); r.P.push([0, 0, 0]); }
    return r;
  }
  const TJ = [0, 0, 0], TP = [0, 0, 0], FM = new Float64Array(9), SHO = [];
  const T0 = [0, 0, 0], T1 = [0, 0, 0], T2 = [0, 0, 0], T3 = [0, 0, 0], T4 = [0, 0, 0], NN = [0, 0, 0], RH = new Float64Array(9), YB = new Float64Array(9);
  const child = (G, b) => { const p = PAR[b]; app(T0, G.R[p], Z.off[b]); const q = G.P[p], o = G.P[b]; o[0] = q[0] + T0[0]; o[1] = q[1] + T0[1]; o[2] = q[2] + T0[2]; };
  function solve(G, S, dt) {
    const R = G.R, P = G.P, I = IX;
    // the hips and the back: the bend shared out over loin, back and chest
    let b = I.hips; P[b][0] = S.hx; P[b][1] = S.hy; P[b][2] = S.hz; turn(R[b], S.yaw + S.sway, S.up, S.roll);
    b = I.loin; child(G, b); mul(R[b], R[I.hips], turn(E2, S.turn * 0.40, S.bend * 0.40, S.twist * 0.40));
    b = I.back; child(G, b); mul(R[b], R[I.loin], turn(E2, S.turn * 0.34, S.bend * 0.34, S.twist * 0.34));
    // (hx and hz say where the middle of the back is, hy how high the hips are: the back bends about its own middle)
    { const m = P[b], ox = S.hx - m[0], oz = S.hz - m[2]; for (const q of [I.hips, I.loin, I.back]) { P[q][0] += ox; P[q][2] += oz; } }
    b = I.chest; child(G, b); mul(R[b], R[I.back], turn(E2, S.turn * 0.26, S.bend * 0.26, S.twist * 0.26));
    // the head: looks where it looks; the neck shares the way there and carries it high or low
    turn(RH, S.yaw + S.look.yaw, S.look.up, S.look.roll);
    app(T1, RH, [0, 0, 1]); appT(T2, R[I.chest], T1);
    const hy = Math.atan2(T2[0], T2[2]), hu = Math.asin(clamp(T2[1], -1, 1));
    b = I.neck; child(G, b); mul(R[b], R[I.chest], turn(E2, hy * 0.28, hu * 0.22 + S.neck, 0));
    b = I.neck2; child(G, b); mul(R[b], R[I.neck], turn(E2, hy * 0.34, hu * 0.30 - S.neck * 0.35, 0));
    b = I.head; child(G, b); R[b].set(RH);
    b = I.jaw; child(G, b); mul(R[b], RH, rx(E2, S.jaw * 0.62 - D.head.open * DEG));
    for (let s = 0; s < 2; s++) {
      const C = s ? 'R' : 'L', q = s ? -1 : 1;
      b = I['ear' + C]; child(G, b); mul(R[b], RH, turn(E2, q * S.ear[s], -S.flat[s] * 0.35, -q * S.flat[s] * 0.95));
      b = I['eye' + C]; child(G, b); mul(R[b], RH, turn(E2, S.eye[0] + q * 0.10, S.eye[1], 0));
      const up = clamp(S.lid, -0.25, 1), dn = clamp(S.lid * 0.45 + S.low, 0, 1);
      b = I['lidU' + C]; child(G, b); mul(R[b], RH, rx(E2, up * 0.98));
      b = I['lidD' + C]; child(G, b); mul(R[b], RH, rx(E2, -dn * 0.62));
    }
    // the legs
    for (let i = 0; i < 4; i++) {
      const l = Z.legs[i], L = S.legs[i], base = l.f ? R[I.chest] : R[I.hips];
      // the frame its foot is held in: the floor's (planted, or on its way there) or the body's (tucked, licked, lying)
      if (L.rel) FM.set(base); else ry(FM, L.yw);
      let A = l.up;
      if (l.f) { app(T2, base, SHO[i]); for (let j = 0; j < 3; j++) TJ[j] = P[I.chest][j] + T2[j]; } else { child(G, A); for (let j = 0; j < 3; j++) TJ[j] = P[A][j]; }
      if (L.rel) { T0[0] = l.s * L.rx; T0[1] = L.ry; T0[2] = L.rz; app(TP, base, T0); for (let j = 0; j < 3; j++) TP[j] += TJ[j]; const fl = (S.floor || 0) + l.rest[1]; if (TP[1] < fl) TP[1] = fl; L.x = TP[0]; L.y = TP[1]; L.z = TP[2]; } else { TP[0] = L.x; TP[1] = L.y; TP[2] = L.z; }
      const foot = a => { const c = Math.cos(a) * l.l3, d = -Math.sin(a) * l.l3; for (let j = 0; j < 3; j++) T1[j] = TP[j] - FM[j * 3 + 1] * d - FM[j * 3 + 2] * c; return T1; };
      let a = L.a; foot(a);
      if (l.f) {
        // the blade: swings with the leg's reach, sinks or rises with the load
        b = l.bl; child(G, b); T0[0] = 0; T0[1] = 1; T0[2] = 0; app(T2, base, T0); P[b][0] += T2[0] * S.slide[i]; P[b][1] += T2[1] * S.slide[i]; P[b][2] += T2[2] * S.slide[i];
        sub3(T3, T1, TJ); appT(T4, base, T3);
        const th = clamp(Math.atan2(T4[2], Math.max(0.03, -T4[1])) + 0.27, -1.2, 1.3) * 0.46, sd = clamp(Math.atan2(T4[0], Math.max(0.05, -T4[1])), -0.7, 0.7) * 0.35;
        mul(R[b], base, turn(E2, 0, th, sd)); child(G, A);
      }
      const pa = P[A], mx = (l.l1 + l.l2) * 0.992, mn = Math.abs(l.l1 - l.l2) + 0.012;
      // out of reach: the heel comes up first (as it does), then the foot leaves the floor
      for (let k = 0; k < 14; k++) { if (L.rel || Math.hypot(T1[0] - pa[0], T1[1] - pa[1], T1[2] - pa[2]) <= mx || a > 2.3) break; a += 0.07; foot(a); }
      sub3(T3, T1, pa); let d = len3(T3), dd = clamp(d, mn, mx);
      if (dd !== d) { const k = dd / d; T1[0] = pa[0] + T3[0] * k; T1[1] = pa[1] + T3[1] * k; T1[2] = pa[2] + T3[2] * k; sub3(T3, T1, pa); d = dd; }
      // (folded, its muscles have nowhere to go but out)
      { const q = sm(0.165, 0.055, d); G.fat[A] = (l.f ? 0.16 : 0.42) * q; G.fat[l.lo] = 0.10 * q; }
      nrm3(T3);
      // the elbow points back, the knee forward, each a little outward
      if (l.f && L.rel) { const h = clamp((T3[1] * FM[4] + T3[0] * FM[1] + T3[2] * FM[7]) + 0.6, 0, 1); T0[0] = l.s * (0.16 + L.out + 0.35 * h); T0[1] = -0.9 * h; T0[2] = -1 + 0.7 * h; } else { T0[0] = l.s * (0.16 + L.out); T0[1] = l.f ? 0 : 0.10; T0[2] = l.f ? -1 : 1; } app(T4, FM, T0);
      const k = dot3(T4, T3); T4[0] -= T3[0] * k; T4[1] -= T3[1] * k; T4[2] -= T3[2] * k; nrm3(T4);
      const ca = clamp((l.l1 * l.l1 + d * d - l.l2 * l.l2) / (2 * l.l1 * d), -1, 1), sa = Math.sqrt(1 - ca * ca);
      const pb = P[l.lo], pc = P[l.ft]; for (let j = 0; j < 3; j++) { pb[j] = pa[j] + (T3[j] * ca + T4[j] * sa) * l.l1; pc[j] = T1[j]; }
      sub3(T2, pb, pa); sub3(T3, pc, pb); cross3(NN, T2, T3); if (len3(NN) < 1e-7) cross3(NN, T3, T4); nrm3(NN);
      if (NN[0] * FM[0] + NN[1] * FM[3] + NN[2] * FM[6] > 0 !== l.n0[0] > 0) { NN[0] = -NN[0]; NN[1] = -NN[1]; NN[2] = -NN[2]; }
      aim(R[A], l.F1, T2, NN); aim(R[l.lo], l.F2, T3, NN);
      const cz = Math.cos(a) * l.l3, dy = -Math.sin(a) * l.l3, pt = P[l.to];
      for (let j = 0; j < 3; j++) { T2[j] = FM[j * 3 + 1] * dy + FM[j * 3 + 2] * cz; T3[j] = FM[j * 3]; pt[j] = pc[j] + T2[j]; }
      aim(R[l.ft], l.F3, T2, T3); mul(R[l.to], FM, rx(E2, L.toe));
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
    let up = t.up - 0.12, yw = 0;
    const byaw = Math.atan2(h[2], h[8]);
    for (let i = 0; i <= n; i++) {
      const c = G.tp[i], q = G.tq[i];
      if (i === 0) { c[0] = q[0] = p0[0]; c[1] = q[1] = p0[1]; c[2] = q[2] = p0[2]; continue; }
      const f = (i - 1) / (n - 1);
      up += t.curl * (0.35 + 0.65 * f) * (i > 1 ? 1 : 0.3) + (f > 0.6 ? t.tip * (f - 0.6) * 2.2 : 0); yw += t.side * (0.6 + 0.8 * f) + t.wrap * (i > 1 ? 0.33 : 1.15);
      const cu = Math.cos(up), a = byaw + PI + yw; T1[0] += Math.sin(a) * cu * L; T1[1] += Math.sin(up) * L; T1[2] += Math.cos(a) * cu * L;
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
    K.U.uPupil.value = S.pupil; K.U.uBreath.value = S.breath; K.U.uWhisk.value = S.whisk; K.U.uLid.value.set(0.8 - S.lid * 1.4, 0.7);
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
    { off: [0.54, 0.43, 0.00, 0.90], duty: [0.30, 0.30, 0.32, 0.32], lift: [0.060, 0.050], nx: [0.022, 0.028] }];
  const V = { walk: 0.98, trot: 1.95, max: 2.5, acc: 3.4, dec: 5.0, spin: 6.5 };
  // The poses it can hold: the hips' height and lean, the back's bend and turn, the neck; the feet from the middle of the
  // back (x out, z forward) with their steepness, or held by the body (rel: from the shoulder or hip, in its own frame);
  // where the head goes by itself (head); the tail. A pose with a side (side: true) is mirrored for the other one.
  const POSES = {
    stand: { hy: 0.214, neck: 0.30, f: [0.026, 0.118], h: [0.030, -0.116], fa: 53, ha: 64, tail: { up: -0.55, curl: 0.10, tip: 0.18 } },
    // (tail up, its tip bent over: a cat that is glad to see you)
    greet: { hy: 0.216, neck: 0.42, f: [0.026, 0.118], h: [0.030, -0.116], fa: 53, ha: 64, tail: { up: 1.30, curl: -0.02, tip: 0.42 } },
    sit: { hy: 0.083, up: 1.34, bend: -0.80, neck: 0.62, f: [0.019, 0.080], h: [0.040, 0.028], fa: 62, ha: 5, out: 0.30, side: true, tail: { up: -0.42, curl: 0.03, wrap: 0.80 } },
    loaf: { hy: 0.076, up: 0.10, bend: -0.16, neck: 0.42, h: [0.040, -0.030], ha: 4, out: 0.12, side: true, rel: [{ x: -0.014, y: -0.070, z: 0.022, a: 176, toe: 20 }, { x: -0.014, y: -0.070, z: 0.016, a: 176, toe: 20 }], tail: { up: -0.42, curl: 0.03, wrap: 0.55 } },
    sphinx: { hy: 0.076, up: 0.08, bend: 0.02, neck: 0.46, f: [0.030, 0.190], h: [0.044, -0.030], fa: 3, ha: 4, out: 0.15, side: true, tail: { up: -0.4, curl: 0.04, side: 0.10, wrap: 0.12 } },
    crouch: { hy: 0.150, up: -0.24, bend: 0.02, neck: 0.10, f: [0.036, 0.158], h: [0.040, -0.078], fa: 12, ha: 42, out: 0.25, tail: { up: -0.28, curl: 0.05, tip: 0.10 } },
    // asleep, curled up on one side with the nose at the tail
    curl: { hy: 0.058, up: 0.05, roll: 0.62, bend: -1.05, turn: 1.45, twist: 0.0, neck: -0.2, side: true, head: [2.55, -0.30, 0.45], lid: 1, out: 0.1,
      rel: [{ x: 0.000, y: -0.095, z: 0.020, a: 100, toe: 30 }, { x: 0.000, y: -0.095, z: 0.000, a: 100, toe: 30 }, { x: 0.000, y: -0.050, z: 0.120, a: 15, toe: 5 }, { x: 0.004, y: -0.045, z: 0.125, a: 15, toe: 5 }], tail: { up: -0.40, curl: 0.03, wrap: -0.62 } },
    // flat out on its side
    flop: { hy: 0.056, up: 0.0, roll: 1.36, bend: 0.12, turn: 0.18, twist: -0.10, neck: 0.1, side: true, head: [0.30, 0.18, 0.55], out: 0.0,
      rel: [{ x: 0.010, y: -0.150, z: 0.080, a: 60, toe: 25 }, { x: 0.000, y: -0.155, z: 0.055, a: 70, toe: 30 }, { x: 0.012, y: -0.165, z: -0.050, a: 80, toe: 25 }, { x: 0.000, y: -0.170, z: -0.020, a: 75, toe: 20 }], tail: { up: -0.4, curl: 0.05, side: 0.12, tip: 0.2 } },
  };
  const W0 = () => ({ hy: 0, up: 0, roll: 0, bend: 0, turn: 0, twist: 0, neck: 0, out: 0, sz: 0, hw: 0, hyaw: 0, hup: 0, hroll: 0, lid: 0, tu: 0, tc: 0, ts: 0, tt: 0, tw: 0, sway: 0, sx: 0, q: 5.2, hq: 8.5,
    f: [0, 1, 2, 3].map(() => ({ x: 0, z: 0, a: 0, rel: false, rx: 0, ry: 0, rz: 0, toe: 0, lift: 0, w: 9 })) });
  function readPose(W, P, side) {
    const k = P.side && side < 0 ? -1 : 1, t = P.tail;
    W.hy = P.hy; W.up = P.up || 0; W.bend = P.bend || 0; W.roll = k * (P.roll || 0); W.turn = k * (P.turn || 0); W.twist = k * (P.twist || 0); W.neck = P.neck; W.out = P.out || 0; W.lid = P.lid || 0; W.sway = 0; W.sx = 0; W.sz = 0; W.q = 5.2; W.hq = 8.5;
    W.hw = P.head ? 1 : 0; if (P.head) { W.hyaw = k * P.head[0]; W.hup = P.head[1]; W.hroll = k * P.head[2]; }
    W.tu = t.up; W.tc = t.curl || 0; W.ts = k * (t.side || 0); W.tt = t.tip || 0; W.tw = k * (t.wrap || 0);
    for (let i = 0; i < 4; i++) {
      const w = W.f[i], fr = i < 2, n = (fr ? P.f : P.h) || POSES.stand[fr ? 'f' : 'h'], r = P.rel && P.rel[k > 0 ? i : i ^ 1];
      w.x = n[0]; w.z = n[1]; w.a = ((fr ? P.fa : P.ha) || 0) * DEG; w.rel = !!r; w.w = 9; w.toe = 0; w.lift = 0;
      if (r) { w.rx = r.x; w.ry = r.y; w.rz = r.z; w.a = r.a * DEG; w.toe = (r.toe || 0) * DEG; }
    }
    return W;
  }
  function makeBody() {
    const S = makePose(), G = makeRig();
    const B = { S, G, W: W0(), x: 0, z: 0, y: 0, yaw: 0, v: 0, w: 0, ph: 0, gw: [1, 0, 0], off: GAIT[0].off.slice(), hz: 1.2, pose: 'stand', side: 1, wantV: 0, wantYaw: null, t: 0, jump: null, move: false,
      feet: [0, 1, 2, 3].map(i => ({ sw: false, s: 0, x: 0, y: 0, z: 0, yw: 0, fx: 0, fy: 0, fz: 0, fyw: 0, tx: 0, tz: 0, T: 0.25, t: 0, a: Z.legs[i].alpha, fa: 0, pose: false, rel: false })),
      sp: {}, act: null, look: { on: false, x: 0, y: 0, z: 0 }, meow: 0, blink: 0, nextBlink: 2, lidWant: 0, earT: [0, 0], earW: [0, 0], lean: 0, low: 0, tailUp: 0 };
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
  const KX = ['rx0', 'rx1', 'rx2', 'rx3'], KY = ['ry0', 'ry1', 'ry2', 'ry3'], KZ = ['rz0', 'rz1', 'rz2', 'rz3'], KA = ['a0', 'a1', 'a2', 'a3'], KT = ['t0', 't1', 't2', 't3'], KO = ['o0', 'o1', 'o2', 'o3'], KS = ['sl0', 'sl1'];
  function step(B, dt) {
    const S = B.S; B.t += dt; S.t = B.t;
    if (B.jump) jumpStep(B, dt); else walkStep(B, dt);
    face(B, dt);
    S.floor = B.y; solve(B.G, S, dt);
    for (let i = 0; i < 4; i++) { const f = B.feet[i], L = S.legs[i]; if (f.rel) { f.x = L.x; f.y = L.y - Z.legs[i].rest[1]; f.z = L.z; f.yw = B.yaw; } }
  }
  // a foot the body holds: taken over from where it is, then on springs to where it should be
  function grab(B, i) {
    const f = B.feet[i], L = B.S.legs[i], l = Z.legs[i], G = B.G, b = l.f ? IX.chest : IX.hips, R = G.R[b], j = l.f ? null : G.P[l.up];
    if (l.f) { app(T2, R, SHO[i]); for (let k = 0; k < 3; k++) T2[k] += G.P[b][k]; } else { T2[0] = j[0]; T2[1] = j[1]; T2[2] = j[2]; }
    T3[0] = f.x - T2[0]; T3[1] = f.y + l.rest[1] - T2[1]; T3[2] = f.z - T2[2]; appT(T4, R, T3);
    const lean = Math.asin(clamp(R[5], -1, 1));
    set(B, KX[i], l.s * T4[0]); set(B, KY[i], T4[1]); set(B, KZ[i], T4[2]); set(B, KA[i], f.a + lean); set(B, KT[i], L.toe); f.a += lean; f.rel = true; f.sw = f.pose = false;
  }
  function hold(B, i, x, y, z, a, toe, w, dt) {
    const f = B.feet[i], L = B.S.legs[i]; if (!f.rel) grab(B, i);
    L.rel = true; L.rx = spr(B, KX[i], x, w, dt); L.ry = spr(B, KY[i], y, w, dt); L.rz = spr(B, KZ[i], z, w, dt); f.a = L.a = spr(B, KA[i], a, w, dt); L.toe = spr(B, KT[i], toe, w, dt);
  }
  // let go of: it is in the air where it is, and steps down from there
  function loose(B, i) {
    const f = B.feet[i], l = Z.legs[i], R = B.G.R[l.f ? IX.chest : IX.hips]; f.rel = false; B.S.legs[i].rel = false; f.a -= Math.asin(clamp(R[5], -1, 1)); set(B, KA[i], f.a);
    f.sw = true; f.pose = true; f.t = 0; f.s = 0; f.T = 0.30; f.fx = f.x; f.fy = f.y; f.fz = f.z; f.fyw = f.yw;
  }
  function walkStep(B, dt) {
    const S = B.S, sit = POSES[B.pose] || POSES.stand;
    // the way it goes: turns towards the wanted heading, slows for a sharp turn, speeds up and brakes as a cat can
    let dy = 0, tv = 0; const rise = sm(0.10, 0.18, S.hy - B.y);
    if (B.wantV > 0.02 && B.wantYaw !== null) {
      dy = wrap(B.wantYaw - B.yaw); const c = Math.cos(clamp(dy, -PI, PI)); tv = B.wantV * clamp(0.18 + 0.82 * Math.max(0, c), 0, 1) * rise;
      if (Math.abs(dy) > 1.9 && B.v < 0.4) tv = 0.12 * rise;
    } else if (B.wantYaw !== null) { dy = wrap(B.wantYaw - B.yaw); if (Math.abs(dy) < 0.12) dy = 0; }
    const wm = V.spin / (1 + 0.75 * B.v), wt = clamp(dy * 7, -wm, wm) * rise;
    B.w += clamp(wt - B.w, -34 * dt, 34 * dt); if (!dy && Math.abs(B.w) < 0.02) B.w = 0;
    B.v += clamp(tv - B.v, -V.dec * dt, V.acc * dt);
    B.yaw = wrap(B.yaw + B.w * dt); B.x += Math.sin(B.yaw) * B.v * dt; B.z += Math.cos(B.yaw) * B.v * dt;
    // the gait: a mix that follows the speed (each leg's place in the clock slides over to the next gait's)
    const v = B.v, turning = Math.abs(B.w) > 0.25, going = v > 0.03 || turning, wants = going || tv > 0.02 || !!dy;
    if (wants) { if (POSES[B.pose] !== POSES.greet) B.pose = 'stand'; B.act = null; }
    B.yawn = 0; B.lick = 0; B.pat = 0; B.earFlat = B.earBack || 0; B.whisk = B.whiskT || 0; B.earT[0] = B.earW[0]; B.earT[1] = B.earW[1];
    const W = readPose(B.W, wants ? POSES.stand : sit, B.side); if (B.act && !wants) { if (ACTS[B.act.k](B, W, B.act, B.act.t += dt, dt)) B.act = null; }
    const run = sm(V.walk * 1.75, V.walk * 1.95, v), trot = sm(V.walk * 0.92, V.walk * 1.12, v) * (1 - run), gw = B.gw;
    gw[0] = ease(gw[0], 1 - trot - run, 0.10, dt); gw[1] = ease(gw[1], trot, 0.10, dt); gw[2] = ease(gw[2], run, 0.10, dt);
    const gb = run > 0.5 ? 2 : trot > 0.5 ? 1 : 0, g = GAIT[gb];
    for (let i = 0; i < 4; i++) { const d = frac(g.off[i] - B.off[i] + 0.5) - 0.5; B.off[i] = frac(B.off[i] + clamp(d, -1.3 * dt, 1.3 * dt)); }
    const hz = clamp(1.898 * Math.pow(Math.max(v, 0.06), 0.628), turning ? 1.5 : 0.8, 3.05);
    B.hz = ease(B.hz, hz, 0.08, dt);
    let busy = false; for (const f of B.feet) if (f.sw && !f.pose) busy = true;
    if (going || busy) B.ph = frac(B.ph + B.hz * dt);
    const sy = Math.sin(B.yaw), cy = Math.cos(B.yaw), am = clamp(v / 0.45, 0, 1), k = mix(0.45, 1, am);
    for (let i = 0; i < 4; i++) {
      const f = B.feet[i], fr = i < 2, L = S.legs[i], w = W.f[i], j = fr ? 0 : 1, a0 = Z.legs[i].alpha;
      L.out = spr(B, KO[i], going ? 0 : W.out, 8, dt);
      if (w.rel && !wants) { hold(B, i, w.rx, w.ry, w.rz, w.a, w.toe, w.w, dt); continue; }
      if (f.rel) loose(B, i);
      let toe = 0; const duty = mix(mix(GAIT[0].duty[i], GAIT[1].duty[i], gw[1]), GAIT[2].duty[i], gw[2]), p = frac(B.ph + B.off[i]);
      if (going || (f.sw && !f.pose)) {
        const nx = SIDE[i] * mix(w.x, GAIT[gb].nx[j], am), nz = w.z, Tsw = (1 - duty) / B.hz, Tst = duty / B.hz;
        if (p >= duty) {
          if ((!f.sw || f.pose) && (p - duty) / (1 - duty) < 0.7) { f.sw = true; f.pose = false; f.fx = f.x; f.fy = f.y; f.fz = f.z; f.fyw = f.yw; f.s0 = (p - duty) / (1 - duty); f.fa = f.a; }
          if (f.sw && !f.pose) {
            f.s = clamp(((p - duty) / (1 - duty) - f.s0) / (1 - f.s0), 0, 1);
            // where the body will be in the middle of this foot's next stand
            const tl = (1 - f.s) * Tsw + Tst * 0.5, yl = B.yaw + B.w * tl * 0.85, ym = B.yaw + B.w * tl * 0.42, bx = B.x + Math.sin(ym) * v * tl, bz = B.z + Math.cos(ym) * v * tl;
            f.tx = bx + Math.cos(yl) * nx + Math.sin(yl) * nz; f.tz = bz - Math.sin(yl) * nx + Math.cos(yl) * nz; f.tyw = yl;
            const u = along(f.s), lift = mix(mix(GAIT[0].lift[j], GAIT[1].lift[j], gw[1]), GAIT[2].lift[j], gw[2]) * mix(0.6, 1, am) * (1 - 0.35 * B.low);
            f.x = mix(f.fx, f.tx, u); f.z = mix(f.fz, f.tz, u); f.y = mix(f.fy, B.y, u) + lift * arc(f.s); f.yw = f.fyw + wrap(f.tyw - f.fyw) * u;
          }
        } else if (f.sw) { f.pose = false; f.y = ease(f.y, B.y, 0.018, dt); if (f.y < B.y + 0.0015) { f.sw = false; f.y = B.y; } }
        else f.y = B.y;
        // how steep the foot stands: the heel rises as the body passes over it, folds back as it swings, reaches out to land
        let a;
        if (p < duty) { const q = clamp(p / duty, 0, 1); a = a0 + (fr ? mix(-0.16, 0, sm(0, 0.35, q)) + 0.82 * sm(0.55, 1, q) : mix(-0.14, 0, sm(0, 0.35, q)) + 0.72 * sm(0.5, 1, q)) * k; }
        else { const q = clamp((p - duty) / (1 - duty), 0, 1), pk = fr ? 1.75 : 0.92; a = a0 + (q < 0.32 ? mix(fr ? 0.82 : 0.72, pk, sm(0, 0.32, q)) : mix(pk, fr ? -0.16 : -0.14, sm(0.36, 0.97, q))) * k; toe = (a - a0) * 0.85 * sm(0, 0.18, q) * sm(1, 0.80, q) - 0.22 * sm(0.7, 0.92, q) * sm(1, 0.97, q); }
        f.a += clamp(a - f.a, -22 * dt, 22 * dt); set(B, KA[i], f.a);
      } else {
        poseFoot(B, i, f, B.x + cy * SIDE[i] * w.x + sy * w.z, B.z - sy * SIDE[i] * w.x + cy * w.z, dt);
        f.a = spr(B, KA[i], w.a, w.w, dt); toe = w.toe + (f.pose && f.sw ? 0.35 * Math.sin(PI * f.s) : 0);
      }
      L.rel = false; L.x = f.x; L.y = f.y + Z.legs[i].rest[1] + (f.sw || going ? 0 : w.lift); L.z = f.z; L.a = f.a; L.toe = toe; L.yw = f.yw; set(B, KT[i], toe);
    }
    // the trunk over the feet: each end dips as its feet land (walk), both bounce (trot), the back folds and opens (run)
    const c2 = (o, x) => Math.cos(2 * TAU * (x - o)), c1 = (o, x) => Math.cos(TAU * (x - o)), ph = B.ph, Wk = gw[0] * am, Tq = gw[1], Rn = gw[2], lw = B.low = ease(B.low, B.stalk && going ? 1 : 0, 0.2, dt);
    const dc = -0.0042 * Wk * c2(0.26, ph) - 0.0085 * Tq * c2(0.27, ph) - 0.014 * Rn * c1(0.66, ph), dh = -0.0036 * Wk * c2(0.05, ph) - 0.0080 * Tq * c2(0.25, ph) - 0.012 * Rn * c1(0.12, ph);
    const fold = Rn * (-0.10 - 0.36 * c1(0.93, ph)), wq = going ? (B.move ? 13 : 9) : W.q;
    const hy = spr(B, 'hy', W.hy - (going ? 0.006 * Wk + 0.010 * Tq + 0.022 * Rn + 0.062 * lw : 0), wq, dt), up = spr(B, 'up', W.up - 0.10 * lw, wq, dt), bd = spr(B, 'bend', W.bend, wq, dt);
    S.hy = B.y + hy + dh; S.up = up + (dc - dh) / 0.20 - fold * 0.5; S.bend = bd + fold;
    // turns: the head and chest lead, the hips follow; a lean into a fast one
    const bn = spr(B, 'turn', clamp(B.w * 0.17 + clamp(dy, -1, 1) * 0.10, -0.85, 0.85), 11, dt), pt = spr(B, 'pt', W.turn, W.q, dt);
    const swy = 0.075 * Wk * Math.cos(TAU * (ph + 0.02)) + 0.035 * Tq * Math.cos(TAU * ph);
    S.turn = bn + pt + swy * 1.7; S.sway = -bn * 0.55 - pt * 0.35 - swy + spr(B, 'sw', W.sway, 24, dt); S.yaw = B.yaw;
    B.lean = ease(B.lean, clamp(-B.w * B.v * 0.075, -0.30, 0.30), 0.10, dt);
    const rl = spr(B, 'rl', W.roll, W.q, dt), sx = spr(B, 'sx', W.sx, W.q * 1.5, dt) + 0.006 * Wk * Math.sin(TAU * (ph + 0.06));
    S.roll = B.lean + rl + 0.045 * Wk * Math.sin(TAU * (ph + 0.03)); S.twist = spr(B, 'pw', W.twist, W.q, dt) - B.lean * 0.5 - 0.045 * Wk * (Math.sin(TAU * (ph + 0.28)) + 0.5 * Math.sin(TAU * (ph + 0.03)));
    const sz = spr(B, 'sz', W.sz, W.q, dt); S.hx = B.x + cy * sx + sy * sz; S.hz = B.z - sy * sx + cy * sz;
    // the blades ride up over the leg that bears
    for (let i = 0; i < 2; i++) { const q = frac(ph + B.off[i]), st = B.feet[i].sw ? 0 : Math.sin(PI * clamp(q / 0.66, 0, 1)); S.slide[i] = spr(B, KS[i], going ? (0.009 + 0.008 * lw) * st * (Wk + Tq) - 0.002 + 0.004 * lw : 0, 22, dt); }
    B.move = going;
    const T = S.tail, wv = Math.sin(TAU * ph + 0.6), gl = B.tailUp = ease(B.tailUp, B.glad && Tq + Rn < 0.6 ? 1 : 0, 0.35, dt);
    T.up = spr(B, 'tu', going ? mix(mix(mix(-0.35, -0.10, Tq), 0.12, Rn), 1.25, gl) : mix(W.tu, 1.25, wants ? gl : 0), 4.5, dt); T.curl = spr(B, 'tc', going ? mix(mix(0.09, 0.05, Tq + Rn), -0.02, gl) : W.tc, 4.5, dt); T.tip = spr(B, 'tt', going ? mix(0.20 * Wk, 0.42, gl) : W.tt, 4, dt); T.wrap = spr(B, 'tw', going ? 0 : W.tw, 3.2, dt);
    T.side = spr(B, 'ts', going ? 0.05 * wv * Wk - B.w * 0.03 : W.ts + (W.lid > 0.9 ? 0 : 0.05 * nz(B.t * 0.5 + 3)), 7, dt);
    S.neck = spr(B, 'nk', going ? mix(mix(mix(0.08, 0.0, Tq), -0.14, Rn), -0.30, lw) + 0.25 * gl : W.neck, going ? 8 : 4.5, dt);
  }
  // a foot of a pose: taken to its place in a small step, one at a time
  function poseFoot(B, i, f, tx, tz, dt) {
    const d = Math.hypot(tx - f.x, tz - f.z), dy = Math.abs(wrap(B.yaw - f.yw));
    if (!f.sw) {
      f.y = B.y;
      if (d > 0.014 || dy > 0.35) {
        let others = 0; for (let j = 0; j < 4; j++) if (j !== i && B.feet[j].sw && B.feet[j].s < 0.75) others++;
        if (!others) { f.sw = true; f.pose = true; f.t = 0; f.T = clamp(0.16 + d * 1.0, 0.18, 0.34); f.fx = f.x; f.fy = f.y; f.fz = f.z; f.fyw = f.yw; f.s = 0; }
      }
      return;
    }
    if (!f.pose) return;
    f.t += dt; f.s = clamp(f.t / f.T, 0, 1); const u = along(f.s);
    f.x = mix(f.fx, tx, u); f.z = mix(f.fz, tz, u); f.yw = f.fyw + wrap(B.yaw - f.fyw) * u; f.y = mix(f.fy, B.y, u) + arc(f.s) * clamp(0.008 + Math.hypot(tx - f.fx, tz - f.fz) * 0.16, 0.008, 0.028) * (f.fy > B.y + 0.03 ? 0.2 : 1);
    if (f.s >= 1) { f.sw = false; f.pose = false; f.y = B.y; }
  }

  // Jumping: it gathers (longer while A is held: higher), the hind legs throw it, it folds up in the air and reaches down
  // with its forefeet, takes the landing on them, and the hinds come in behind
  const G9 = 9.81;
  function jumpAsk(B, o) {
    if (B.jump) return false;
    o = o || {}; const run = B.v > 0.6;
    B.act = null; B.pose = 'stand';
    B.jump = { k: 'gather', t: 0, held: !!o.held, min: o.quick ? 0.06 : run ? 0.10 : 0.17, max: run ? 0.20 : 0.42, H: 0, vx: 0, y1: o.y === undefined ? B.y : o.y, run, high: o.high || 0, far: o.far || 0 };
    return true;
  }
  const JK = ['sz', 'hy', 'up', 'bend', 'turn', 'tu', 'tc', 'tt', 'tw', 'ts', 'nk', 'rl', 'pt', 'pw', 'sw', 'sx'];
  function jumpStep(B, dt) {
    const S = B.S, J = B.jump, sy = Math.sin(B.yaw), cy = Math.cos(B.yaw), T = S.tail; J.t += dt;
    B.w = ease(B.w, 0, 0.08, dt);
    const air = (i, th, r, a, toe, w, x) => hold(B, i, x === undefined ? 0.006 : x, -Math.cos(th) * r, Math.sin(th) * r, a, toe, w, dt);   // (an angle ahead of straight down, and how long the leg is)
    if (J.k === 'gather') {
      const run = J.run, q = clamp(J.t / J.min, 0, 1), deep = clamp((J.t - J.min) / (J.max - J.min), 0, 1);
      B.v = ease(B.v, run ? B.v : Math.min(B.v, 0.05), 0.08, dt); B.x += sy * B.v * dt; B.z += cy * B.v * dt;
      S.hy = B.y + spr(B, 'hy', (run ? 0.150 : 0.118) - 0.018 * deep, run ? 26 : 17, dt); S.up = spr(B, 'up', (run ? 0.10 : 0.16) + 0.10 * deep, 17, dt); S.bend = spr(B, 'bend', -0.34, 17, dt); S.neck = spr(B, 'nk', 0.30, 14, dt);
      S.turn = spr(B, 'turn', 0, 14, dt) + spr(B, 'pt', 0, 14, dt); S.sway = -S.turn * 0.55; B.lean = ease(B.lean, 0, 0.06, dt); S.roll = B.lean + spr(B, 'rl', 0, 16, dt); S.twist = spr(B, 'pw', 0, 14, dt) - B.lean * 0.5; S.yaw = B.yaw; const x = spr(B, 'sx', 0, 14, dt); S.hx = B.x + cy * x; S.hz = B.z - sy * x;
      T.up = spr(B, 'tu', -0.35, 9, dt); T.curl = spr(B, 'tc', 0.02, 9, dt); T.wrap = spr(B, 'tw', 0, 9, dt); T.tip = spr(B, 'tt', 0.3, 9, dt); T.side = spr(B, 'ts', 0, 9, dt);
      // the feet: hinds under it and flat for the push
      for (let i = 0; i < 4; i++) {
        const f = B.feet[i], L = S.legs[i], fr = i < 2, nx = SIDE[i] * (fr ? 0.026 : 0.032), nz = fr ? 0.106 : -0.070, gx = B.x + cy * nx + sy * nz, gz = B.z - sy * nx + cy * nz;
        if (f.rel) loose(B, i);
        if (f.sw && !f.pose) { f.y = ease(f.y, B.y, 0.02, dt); if (f.y < B.y + 0.002) { f.sw = false; f.y = B.y; } }
        if (run) { f.x = ease(f.x, gx, 0.055, dt) + sy * B.v * dt * 0.8; f.z = ease(f.z, gz, 0.055, dt) + cy * B.v * dt * 0.8; } else poseFoot(B, i, f, gx, gz, dt);
        f.a = spr(B, KA[i], fr ? 0.75 : 0.62, 16, dt); L.toe = spr(B, KT[i], 0, 20, dt); L.rel = false; L.x = f.x; L.y = f.y + Z.legs[i].rest[1]; L.z = f.z; L.a = f.a; L.yw = f.yw; L.out = spr(B, KO[i], 0, 12, dt);
      }
      if (q >= 1 && (!J.held || J.t >= J.max)) {
        J.k = 'air'; J.t = 0; const push = B.wantV > 0.05 ? clamp(B.wantV, 0.6, V.max) : 0;
        J.H = J.high || mix(run ? 0.30 : 0.34, run ? 0.42 : 0.62, deep); J.H = Math.max(J.H, J.y1 - B.y + 0.10); J.vy = Math.sqrt(2 * G9 * J.H); J.y0 = B.y;
        J.T = (J.vy + Math.sqrt(Math.max(0, J.vy * J.vy - 2 * G9 * (J.y1 - J.y0)))) / G9;
        J.vx = J.far ? J.far / (J.T - 0.05) : Math.max(run ? B.v * 1.12 : 0.30, push ? Math.max(1.25, push * 0.95) : 0);
        J.up0 = S.up; J.bd0 = S.bend; J.nk0 = S.neck; J.tu0 = T.up; J.mid0 = S.hy - B.y + Math.sin(S.up) * 0.092; J.off = false;
        B.flying = true; if (B.on) B.on('jump');
      }
    } else if (J.k === 'air') {
      // the body's middle flies its curve from the moment the legs push; for the first part of it the hinds are still down
      const t = J.t, u = t / J.T, ty = J.vy * t - 0.5 * G9 * t * t, lead = clamp(t / 0.10, 0, 1), hi = clamp((J.y1 - J.y0) / 0.3, 0, 1); B.v = J.vx;
      B.x += sy * J.vx * lead * dt; B.z += cy * J.vx * lead * dt;
      const pk = J.run ? 0.55 : 0.85, dn = mix(-0.50, -0.12, hi), pit = u < 0.18 ? mix(J.up0, pk, sm(0, 0.18, u)) : mix(pk, dn, sm(0.20, 0.92, u));
      S.bend = u < 0.22 ? mix(J.bd0, 0.18, sm(0, 0.20, u)) : u < 0.55 ? mix(0.18, -0.42, sm(0.24, 0.54, u)) : mix(-0.42, 0.14, sm(0.58, 0.94, u));
      S.up = pit - S.bend * 0.5;
      // (the middle of the trunk: from the crouch to a little higher than standing, so the forelegs have room to reach down)
      S.hy = J.y0 + mix(J.mid0, 0.225, sm(0, 0.40, u)) + ty - Math.sin(pit) * 0.092; S.hx = B.x; S.hz = B.z; S.yaw = B.yaw; S.turn = ease(S.turn, 0, 0.1, dt); S.sway = -S.turn * 0.55; S.roll = ease(S.roll, 0, 0.1, dt); S.twist = ease(S.twist, 0, 0.1, dt);
      S.neck = mix(J.nk0, 0.05, sm(0.1, 0.5, u)) + 0.42 * sm(0.60, 1, u);
      T.up = u < 0.5 ? mix(J.tu0, -0.80, sm(0, 0.3, u)) : mix(-0.80, 0.75, sm(0.48, 0.95, u)); T.curl = ease(T.curl, 0.05, 0.1, dt); T.tip = 0.1; T.wrap = ease(T.wrap, 0, 0.05, dt); T.side = ease(T.side, 0, 0.05, dt);
      const upc = S.up + S.bend;   // (how the chest leans: the forelegs' angles are from the world's down)
      for (let i = 0; i < 2; i++) {
        const lg = i ? 0.03 : 0;
        if (u < 0.20) air(i, 0.55 - upc * 0.3, 0.150, 1.5, 0.5, 26);
        else if (u < 0.56) air(i, 0.75 - upc * 0.4, 0.118, 2.3, 0.9, 20);
        else air(i, mix(0.80, 0.34, sm(0.72, 1, u)) - upc, mix(0.165, 0.198, sm(0.60, 0.92, u + lg)), 0.95 + upc * 0.8, -0.25, 24);
      }
      for (let i = 2; i < 4; i++) {
        const f = B.feet[i], L = S.legs[i], hp = B.G.P[Z.legs[i].up], far = Math.hypot(hp[0] - f.x, hp[1] - f.y, hp[2] - f.z);
        if (!J.off && u < 0.25 && far < 0.232) { f.a = spr(B, KA[i], 1.95, 30, dt); L.toe = spr(B, KT[i], 0, 20, dt); L.rel = false; L.x = f.x; L.y = f.y + Z.legs[i].rest[1]; L.z = f.z; L.a = f.a; continue; }
        J.off = true; const lg = i === 3 ? 0.03 : 0;
        if (u < 0.42) air(i, -1.02, 0.228, 2.75, 0.5, 17);
        else if (u < 0.74) air(i, 0.12 + lg, 0.128, 1.35, 0.55, 15);
        else air(i, 0.62 + lg, mix(0.140, 0.165, sm(0.75, 1, u)), 0.95, 0.1, 17);
      }
      if (u >= 1) {
        J.k = 'land'; J.t = 0; B.y = J.y1; for (const k of JK) delete B.sp[k];
        set(B, 'hy', S.hy - B.y, -J.vy * 0.22); set(B, 'up', S.up, 2.2); set(B, 'bend', S.bend, -1); set(B, 'tu', T.up); set(B, 'tc', T.curl); set(B, 'nk', S.neck); set(B, 'ch', 0, -1);
        for (let i = 0; i < 2; i++) { loose(B, i); const f = B.feet[i]; f.sw = f.pose = false; f.fy = f.y; }
        B.flying = false; if (B.on) B.on('land', J.vy);
      }
    } else {
      // landed on its forefeet: they give, the hips come down behind, then it is up again
      const Tl = 0.34, u = J.t / Tl; B.v = ease(B.v, B.wantV > 0.05 ? Math.min(J.vx, Math.max(B.wantV, 0.5)) : 0.0, 0.10, dt); B.x += sy * B.v * dt; B.z += cy * B.v * dt;
      S.hy = B.y + spr(B, 'hy', u < 0.42 ? 0.176 : 0.206, 16, dt); S.up = spr(B, 'up', u < 0.25 ? -0.12 : 0.02, 17, dt); S.bend = spr(B, 'bend', u < 0.4 ? -0.36 : -0.05, 17, dt); S.hx = B.x; S.hz = B.z; S.yaw = B.yaw; S.neck = spr(B, 'nk', 0.25, 12, dt); S.turn = spr(B, 'turn', 0, 10, dt); S.sway = -S.turn * 0.55;
      T.up = spr(B, 'tu', 0.0, 9, dt); T.curl = spr(B, 'tc', 0.08, 8, dt);
      for (let i = 0; i < 4; i++) {
        const f = B.feet[i], L = S.legs[i];
        if (i < 2) { f.y = Math.max(B.y, ease(f.y, B.y, 0.008, dt)); f.a = spr(B, KA[i], u < 0.4 ? 0.62 : 0.93, 18, dt); L.toe = spr(B, KT[i], 0, 25, dt); L.rel = false; }
        else {
          const k = J.t - (i === 3 ? 0.03 : 0), nx = SIDE[i] * 0.032, nz = -0.050;
          if (f.rel) { if (k < 0.05) { hold(B, i, 0.006, -0.140, 0.120, 1.0, 0, 18, dt); continue; } loose(B, i); f.T = 0.10; }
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
  const up1 = (t, a, b) => sm(a, b, t), hat = (t, a, b, c, d) => sm(a, b, t) * sm(d, c, t);
  const ACTS = {
    // licks a paw, wipes its face with it, licks it again
    wash(B, W, a, t) {
      const s = a.s || 1, i = s > 0 ? 0 : 1, w = W.f[i], T = a.T || 9; if (t > T) return true;
      const c = 3.0, q = (t - 0.5) % c, on = hat(t, 0, 0.5, T - 0.5, T), lick = q < 1.5;
      W.sx = -s * 0.012 * on; W.roll += -s * 0.05 * on; W.hw = 1; W.hq = 9;
      if (t > T - 0.35) { W.hw = 0; return false; }
      if (lick || t < 0.5) {   // (the paw to the mouth; the head strokes up over it)
        const l = Math.sin(TAU * 1.9 * q); W.hyaw = s * 0.32; W.hup = -0.62 + 0.13 * l; W.hroll = -s * 0.16; B.lick = 0.5 + 0.5 * l; W.lid = Math.max(W.lid, 0.45); W.neck += -0.28;
        atHead(B, i, s * 0.004, -0.050, 0.092, w); w.a = 2.55; w.toe = 0.7; w.w = 13;
      } else {   // (from behind the ear down over the eye)
        const n = 2, r = ((q - 1.5) / 1.5 * n) % 1, d = sm(0.25, 0.85, r), bk = 1 - sm(0.0, 0.25, r), u = r < 0.25 ? bk : d;
        W.hyaw = s * (0.30 + 0.12 * u); W.hup = -0.72 - 0.10 * u; W.hroll = -s * (0.05 + 0.18 * (1 - u)); W.lid = 1; W.neck += -0.25;
        atHead(B, i, s * mix(0.040, 0.020, u), mix(0.040, -0.034, u), mix(0.034, 0.084, u) + 0.010 * Math.sin(PI * u), w); w.a = mix(2.7, 2.6, u); w.toe = 0.75; w.w = 16; B.earT[i] = -0.5 * (1 - u); B.pat = 1 - u;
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
    yawn(B, W, a, t) { yawnAt(B, W, t); W.hw = 1; W.hyaw = 0; W.hroll = 0; W.hup = 0.30 * hat(t, 0, 0.6, 1.1, 1.8); return t > 1.8; },
    // a hind foot behind the ear, very fast, with half-shut eyes
    scratch(B, W, a, t) {
      const s = a.s || 1, i = s > 0 ? 2 : 3, w = W.f[i], T = a.T || 3.2; if (t > T) return true;
      const on = hat(t, 0.1, 0.5, T - 0.55, T - 0.1), v = Math.sin(TAU * 6.4 * t) * hat(t, 0.5, 0.7, T - 0.8, T - 0.6);
      W.hw = on > 0.03 ? 1 : 0; W.hyaw = s * 0.42 * on; W.hup = mix(0, -0.42, on) + 0.02 * v; W.hroll = -s * 0.72 * on + 0.03 * v; W.hq = 10; W.neck += -0.42 * on; W.turn += s * 0.42 * on; W.sx = -s * 0.020 * on; W.roll += -s * 0.14 * on; W.lid = Math.max(W.lid, 0.6 * on); W.bend += -0.2 * on;
      if (t < T - 0.6) { atHead(B, i, s * (0.050 + 0.004 * v), 0.018 + 0.013 * v, -0.016 - 0.010 * v, w); w.a = 1.1; w.toe = 0.5 + 0.35 * v; w.w = 32; W.f[i].w = t < 0.5 ? 10 : 34; }
      B.earT[s > 0 ? 0 : 1] = 0.4 * v; W.jaw = 0;
      return false;
    },
    // low in front, eyes on it, the hindquarters shifting from foot to foot: about to pounce
    wiggle(B, W, a, t) {
      const T = a.T || 1.5, on = hat(t, 0.2, 0.5, T - 0.12, T), ph = TAU * 2.5 * t; W.q = 7; W.sx = 0.013 * Math.sin(ph) * on; W.sway = 0.085 * Math.sin(ph) * on; W.roll = 0.05 * Math.sin(ph) * on; W.hy += 0.006 * on;
      W.tt = 0.25 + 0.35 * Math.sin(t * 9); W.ts = 0.10 * Math.sin(t * 7.3); return t > T;
    },
    // a paw at something on the floor (a.x, a.y, a.z): lifts it, waits a moment, strikes
    bat(B, W, a, t) {
      const s = a.s || 1, i = s > 0 ? 0 : 1, w = W.f[i], n = a.n || 1, c = 0.62, q = t % c, k = Math.floor(t / c); if (k >= n) return true;
      const f = B.G.P[Z.legs[i].up], sy = Math.sin(B.yaw), cy = Math.cos(B.yaw), up = q < 0.30 || q > 0.44; W.sx = -s * 0.012;
      if (q < 0.50) {
        if (up) { HW[0] = f[0] + sy * 0.105 + cy * s * 0.010; HW[1] = f[1] - 0.075; HW[2] = f[2] + cy * 0.105 - sy * s * 0.010; w.a = 1.7; w.toe = 0.8; w.w = 17; }
        else { HW[0] = a.x; HW[1] = Math.max(a.y, B.y + 0.02); HW[2] = a.z; w.a = 0.6; w.toe = -0.2; w.w = 42; if (!a.hit || a.hit <= k) { if (q > 0.36) { a.hit = k + 1; if (B.on) B.on('bat', a); } } }
        atWorld(B, i, w);
      }
      return false;
    },
    // treading: one paw, then the other, eyes half shut
    knead(B, W, a, t) {
      const T = a.T || 6; if (t > T) return true; const on = hat(t, 0.2, 0.8, T - 0.7, T - 0.1);
      for (let i = 0; i < 2; i++) { const u = Math.sin(TAU * 0.85 * t + (i ? PI : 0)), w = W.f[i]; W.f[i].rel = false; w.lift = Math.max(0, u) * 0.024 * on; w.a += (0.35 * Math.max(0, u) - 0.05) * on; w.toe = (u > 0 ? 0.55 * u : 0.25 * u) * on; W.roll += (i ? -1 : 1) * 0.022 * u * on; }
      W.lid = Math.max(W.lid, 0.55 * on); return false;
    },
    // on its back, all four paws in the air, twisting from side to side
    roll(B, W, a, t) {
      const T = a.T || 5.5, s = B.side < 0 ? -1 : 1; if (t > T) return true; const on = hat(t, 0.1, 0.9, T - 1.0, T), wv = Math.sin(t * 2.7) * on;
      W.q = 5.6; W.roll = mix(W.roll, s * 2.75, on) + 0.30 * wv; W.hy = 0.055; W.turn += 0.45 * wv; W.twist = s * -0.45 * on - 0.35 * wv; W.bend = -0.12; W.hw = 1; W.hyaw = s * 0.45 * on + 0.25 * wv; W.hup = -0.05 * on; W.hroll = mix(W.hroll, s * 1.75, on); W.hq = 6;
      for (let i = 0; i < 4; i++) { const w = W.f[i], u = Math.sin(t * 3.1 + i * 2.1) * on; w.rel = true; w.w = 8; if (i < 2) { w.rx = 0.004; w.ry = -0.120 + 0.022 * u; w.rz = 0.070 + 0.022 * u; w.a = 2.0 + 0.3 * u; w.toe = 0.8; } else { w.rx = 0.028; w.ry = -0.135 + 0.02 * u; w.rz = 0.040 - 0.03 * u; w.a = 1.15; w.toe = 0.4 + 0.2 * u; } }
      W.tt = 0.3 * Math.sin(t * 4); return false;
    },
    shake(B, W, a, t) { const T = 0.75, k = hat(t, 0, 0.12, T - 0.3, T); W.hw = 1; W.hq = 60; W.hup = -0.12; W.hyaw = 0.12 * k * Math.sin(TAU * 5.4 * t + 1); W.hroll = 0.55 * k * Math.sin(TAU * 5.4 * t); W.lid = k > 0.1 ? 0.9 : 0; B.earFlat = Math.max(0, 0.5 * k); return t > T; },
  };
  function yawnAt(B, W, t) { const k = hat(t, 0.1, 0.65, 1.15, 1.55); if (t < 0 || t > 1.6) return; B.yawn = 1.15 * k; W.lid = Math.max(W.lid, sm(0.15, 0.5, k)); B.whisk = 0.6 * k; B.earFlat = 0.55 * k; W.hup += 0.22 * k; }

  // the face: looks where it is going or at what it watches, blinks, turns its ears, opens its mouth to meow
  function face(B, dt) {
    const S = B.S, L = B.look; let yw = 0, up = 0;
    const hp = B.G.P[IX.head];
    if (L.on && hp) {
      const dx = L.x - hp[0], dy = L.y - hp[1], dz = L.z - hp[2]; yw = wrap(Math.atan2(dx, dz) - B.yaw); up = Math.atan2(dy, Math.hypot(dx, dz));
      if (Math.abs(yw) > 2.2) { yw = 0; up = 0; }
    } else { yw = B.wantYaw !== null && B.wantV > 0.02 ? clamp(wrap(B.wantYaw - B.yaw), -1, 1) * 0.8 : 0; up = B.move ? -0.10 : 0; }
    if (B.jump) { yw = 0; const J = B.jump; up = J.k === 'gather' ? 0.35 : J.k === 'air' ? mix(0.35, -0.45, sm(0.2, 0.8, J.t / J.T)) : 0; }
    const W = B.W, own = !B.jump && !B.move && W.hw > 0, hq = B.jump ? 14 : own ? W.hq : 8.5, hy = own ? W.hyaw : clamp(yw, -1.25, 1.25), hu = own ? W.hup : clamp(up, -0.75, 0.85); if (own) { yw = hy; up = hu; }
    // (the eyes get there first, the head follows)
    S.look.yaw = spr(B, 'ly', hy, hq, dt); S.look.up = spr(B, 'lu', hu, hq, dt); S.look.roll = spr(B, 'lr', own ? W.hroll : B.tilt || 0, own ? hq : 6, dt);
    S.eye[0] = ease(S.eye[0], clamp(yw - S.look.yaw, -0.45, 0.45), 0.03, dt); S.eye[1] = ease(S.eye[1], clamp(up - S.look.up, -0.35, 0.35), 0.03, dt);
    // blinks: a quick one now and then; a slow one when it is fond of you
    B.nextBlink -= dt; if (B.nextBlink < 0) { B.blink = 1e-3; B.nextBlink = rnd(2.2, 7); }
    let lid = Math.max(B.lidWant, B.move ? 0 : W.lid); if (B.blink > 0) { B.blink += dt; const T = B.slow ? 1.1 : 0.17, q = B.blink / T; if (q >= 1) { B.blink = 0; B.slow = false; } else lid = Math.max(lid, Math.sin(PI * Math.pow(q, 0.8)) * 1.02); }
    // the meow: the mouth opens with the sound, the head lifts a little, the ears turn out
    let jaw = 0; if (B.meow > 0) { B.meow += dt; const q = B.meow / (B.meowT || 0.6); if (q >= 1) B.meow = 0; else { jaw = Math.pow(Math.sin(PI * clamp(q * 1.02, 0, 1)), 0.7) * (0.80 + 0.12 * Math.sin(q * 19)); lid = Math.max(lid, 0.28 * jaw); S.look.up += 0.16 * jaw; } }
    S.jaw = ease(S.jaw, Math.max(jaw, B.yawn || 0, 0.22 * (B.lick || 0)), 0.025, dt); S.lid = ease(S.lid, lid, B.blink > 0 ? 0.012 : 0.05, dt); S.low = ease(S.low, 0, 0.1, dt);
    for (let i = 0; i < 2; i++) { S.ear[i] = spr(B, 'e' + i, B.earT[i] + 0.10 * nz(B.t * 0.7 + i * 9), 18, dt); S.flat[i] = spr(B, 'f' + i, (B.earFlat || 0) + 0.3 * jaw, 12, dt); }
    S.pupil = ease(S.pupil, B.pupil === undefined ? 0.32 : B.pupil, 0.25, dt); S.whisk = ease(S.whisk, B.whisk || 0, 0.1, dt);
    S.breath = 0.0016 * (0.5 + 0.5 * Math.sin(B.t * TAU * (B.move ? 0.9 : 0.42))) * (B.move ? 1.4 : 1);
  }
  //@@END
  return {
    load, running: () => false, line: () => '',
    debug: { D, POSES, GAIT, V, Z, makeBody, makeLook, eyeOf, put, step, solve, place, jumpAsk, spr, IX, NAMES, REST },
  };
});
