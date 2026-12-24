// The sea's light. A helpers file, not a set. One function says how bright the water is in every direction, and everything in the scene uses the same one: the
// water behind the fish (WATER.dome), what a fish's silver side mirrors, the haze a far thing sinks into. So a fish swimming upright mirrors the blue beside it
// and is hard to see (Denton 1970, how fish hide), and a fish that rolls mirrors the bright surface: a flash.
//   WATER.GLSL   sea(d): the water's light from the direction d; caust(p): the net of light the waves throw on what is below them; fog(c, p, V): the haze
//   WATER.U      its uniforms: uT (the sea's own time, which slows down with the fish), uSun (towards the sun as seen from under water), uTop (how high the surface is above the scene's middle), uSea (0: no water, your own room)
const WATER = (() => {
  const { FIN } = LK.GLSL, U = { uSun: { value: new THREE.Vector3(.34, .84, -.42).normalize() }, uTop: { value: 7.5 }, uSea: { value: 1 }, uDim: { value: 1 }, uT: { value: 0 } };
  const SEA = `uniform vec3 uSun; uniform float uTop, uSea, uDim;
vec3 sea(vec3 d) {
  float y = d.y, s = max(dot(d, uSun), 0.), s2 = s * s, s8 = s2 * s2 * s2 * s2;
  vec3 c = mix(vec3(.0016, .0105, .0300), vec3(.0062, .0560, .1230), smoothstep(-.95, .10, y));
  c = mix(c, vec3(.016, .165, .300), smoothstep(-.05, .62, y)); c = mix(c, vec3(.050, .33, .47), smoothstep(.45, 1., y));
  return c + vec3(.10, .36, .42) * s2 * s2 * .32 + vec3(.42, .92, .94) * s8 * s8 * .75 + vec3(1.5, 1.6, 1.4) * s8 * s8 * s8 * s8 * s8 * s8 * s8 * s8 * s8 * s8 * s8 * s2 * 1.6;
}
float h21(vec2 p) { vec3 q = fract(p.xyx * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float vn(vec2 p) { vec2 i = floor(p), f = p - i; f = f * f * (3. - 2. * f); return mix(mix(h21(i), h21(i + vec2(1., 0.)), f.x), mix(h21(i + vec2(0., 1.)), h21(i + vec2(1., 1.)), f.x), f.y); }
float caust(vec2 p, float t) { vec2 q = p * 1.5; q += .55 * vec2(vn(q * .9 + t * .35), vn(q * .9 + 7.3 - t * .31)); float a = 1. - abs(2. * vn(q + vec2(t * .28, -t * .2)) - 1.), b = 1. - abs(2. * vn(q * 1.37 + 3.1 - vec2(t * .22, t * .30)) - 1.); a *= a; b *= b; return a * a * b * 3.4 + a * b * .35; }
`;
  // the haze: red goes first, then green; far away only the water itself is left
  const FOG = `vec3 fog(vec3 c, float l, vec3 d) { vec3 a = exp(-l * vec3(.130, .062, .050) * uSea); return c * a + sea(d) * uDim * (1. - a); }
`;
  // the water behind everything: from below, the surface with its waves (within about 49 degrees of straight up the sky comes through, outside it the surface is a mirror
  // of the dark water below), the shafts of light that the waves send down along the sun's way
  const DOME_F = `varying vec3 vD; uniform vec3 uEye; uniform float uA, uT; ${FIN}${SEA}
// how steep the surface is at p: seven waves with sharp crests, long across the wind, from five metres down to a hand; those finer than a pixel (fw) left out
vec2 wave(vec2 p, float t, float fw) { const vec2 W = vec2(.83, .56); vec2 q = vec2(dot(p, W), dot(p, vec2(-W.y, W.x)) * .52), g = vec2(0.), D = vec2(1., 0.); float k = 1.15, s = .27;
  for (int i = 0; i < 7; i++) { float x = dot(D, q) * k + t * sqrt(9.8 * k) * .8 + float(i) * 1.7, a = exp(sin(x) - 1.) * cos(x); g += D * a * s / (1. + fw * fw * k * k * .6); q -= D * a * .34 / k; k *= 1.62; s *= .93; D = mat2(-.42, .9075, -.9075, -.42) * D; }
  g.y *= .52; return vec2(g.x * W.x - g.y * W.y, g.x * W.y + g.y * W.x); }
void main() {
  vec3 d = normalize(vD); vec3 c = sea(d);
  float l = (uTop - uEye.y) / max(d.y, .045); vec2 p = uEye.xz + d.xz * l; float fw = length(fwidth(p)), far = exp(-max(l - 6., 0.) * .060) * smoothstep(.045, .16, d.y);
  if (far > .01 && l > 0.) {
    vec2 g = wave(p, uT, fw); vec3 n = normalize(vec3(g.x, 1., g.y)); float ct = dot(d, n), win = smoothstep(.655, .735, ct); vec3 r = refract(d, -n, 1.333), up = normalize(r + vec3(0., 1e-3, 0.)); float sg = max(dot(up, normalize(vec3(uSun.x * 1.33, .72, uSun.z * 1.33))), 0.);
    vec3 sky = mix(vec3(.30, .66, .74), vec3(.10, .42, .60), smoothstep(.05, .85, up.y)) + vec3(.9, .95, .85) * pow(sg, 9.) * .45 + vec3(2.8, 2.7, 2.2) * (pow(sg, 40.) * .8 + pow(sg, 320.) * 6.), under = sea(reflect(d, -n)) * .9 + vec3(.0, .012, .02);
    sky *= clamp(1. + 1.5 * dot(g, uSun.xz) + .5 * (g.x - g.y), .55, 1.7);   // (each slope gathers or thins the light)
    c = mix(c, mix(under, sky, win), far); }
  // the shafts: bright and dark by the direction round the sun
  float s = dot(d, uSun); vec3 e1 = normalize(cross(uSun, vec3(0., 0., 1.))), e2 = cross(uSun, e1); vec2 a = vec2(dot(d, e1), dot(d, e2)); float al = length(a) + 1e-4; vec2 u = a / al; float t = uT * .16;
  float r1 = vn(u * 9. + vec2(t, -t * .7)), r2 = vn(u * 23. + vec2(-t * 1.3, t)), r3 = vn(u * 61. + vec2(t * 1.7, t * .9)), ray = smoothstep(.30, .92, r1 * .5 + r2 * .34 + r3 * .22 * smoothstep(.1, .5, al)); ray *= ray; c += vec3(.050, .250, .300) * ray * smoothstep(-.45, .80, s) * smoothstep(1.02, .78, s) * smoothstep(.02, .30, al) * .95;
  c *= uDim; c += (grid(gl_FragCoord.xy) - .5) * .0016; gl_FragColor = fin(dusk(c, uA), 1.);
}`;
  function dome(set) {
    const u = { uA: set.uA, uEye: { value: new THREE.Vector3() }, ...U }, m = new THREE.Mesh(new THREE.SphereGeometry(40, 24, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: Object.assign({}, LK.U, u), vertexShader: 'varying vec3 vD; void main() { vD = mat3(modelMatrix) * normalize(position); vec4 p = projectionMatrix * vec4(mat3(viewMatrix) * mat3(modelMatrix) * position, 1.); gl_Position = p.xyww; }', fragmentShader: DOME_F }));
    m.renderOrder = 40; m.frustumCulled = false; set.group.add(m); return { m, u };
  }
  return { U, GLSL: SEA + FOG, dome };
})();
