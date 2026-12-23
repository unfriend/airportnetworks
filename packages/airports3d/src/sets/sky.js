// What is behind the globe on a page (a file of helpers, made by LIFE): the stars, the Milky Way, the sun and the moon. A
// headset has its own room there, so nothing is drawn while W.xr. Everything is infinitely far: looked up by direction
// round the eye, drawn first and at the very back. The bright stars are the real ones, so Orion is Orion; the globe's frame
// is the Earth's, so the sky turns with the sun (world_sun), as it does over a day. The date is one in spring on which the
// sun stands as high as world_sunl; sun and moon have their true size in the sky, half a degree.
const SKY = (() => {
  // the stars down to about magnitude 3.5, with the small ones that make a figure: right ascension (hours), declination
  // (degrees), magnitude, colour index (0 white, 1.5 orange)
  const BRIGHT = `5.919,7.41,.45,1.85 5.242,-8.2,.13,0 5.419,6.35,1.64,-.2 5.533,-.3,2.23,-.2 5.604,-1.2,1.69,-.2 5.679,-1.94,1.77,-.2 5.796,-9.67,2.07,-.2 5.585,9.93,3.39,-.2 5.591,-5.91,2.77,-.2
6.752,-16.72,-1.46,0 6.977,-28.97,1.5,-.2 7.14,-26.39,1.83,.67 6.378,-17.96,1.98,-.2 7.402,-29.3,2.45,-.1 7.655,5.22,.34,.42 7.453,8.29,2.89,-.1 7.755,28.03,1.14,1 7.577,31.89,1.58,0 6.629,16.4,1.93,0 6.383,22.51,2.87,1.6 6.732,25.13,3.06,1.4
4.599,16.51,.85,1.54 5.438,28.61,1.65,-.1 3.791,24.11,2.87,-.1 3.819,24.05,3.62,-.1 3.748,24.11,3.7,-.1 3.763,24.37,3.87,-.1 3.772,23.95,4.18,-.1 3.753,24.47,4.3,-.1 5.627,21.14,3,-.2 4.478,15.87,3.4,.18 4.33,15.63,3.65,1 4.477,19.18,3.53,1 4.382,17.54,3.76,1
5.278,46,.08,.8 5.992,44.95,1.9,0 5.995,37.21,2.62,-.1 4.95,33.17,2.69,1.5 5.033,43.82,3,.54 3.405,49.86,1.79,.48 3.136,40.96,2.12,0 3.902,31.88,2.85,.1 3.964,40.01,2.89,-.2 3.08,53.51,2.93,.7 3.715,47.79,3.01,-.1
.675,56.54,2.23,1.2 .153,59.15,2.27,.34 .945,60.72,2.47,-.1 1.43,60.24,2.68,.1 1.907,63.67,3.37,-.1 21.31,62.59,2.51,.2 23.656,77.63,3.21,1 21.478,70.56,3.23,-.2 .14,29.09,2.06,-.1 1.162,35.62,2.05,1.6 2.065,42.33,2.26,1.4 .656,30.86,3.27,1.3
23.079,15.21,2.48,0 23.063,28.08,2.42,1.7 .22,15.18,2.83,-.2 21.736,9.88,2.39,1.5 2.12,23.46,2,1.15 1.911,20.81,2.64,.1 .726,-17.99,2.02,1 3.038,4.09,2.53,1.6 2.322,-2.98,3.5,1.5
22.961,-29.62,1.16,.1 22.137,-46.96,1.74,-.1 22.711,-46.88,2.1,1.6 .438,-42.31,2.39,1.1 1.629,-57.24,.46,-.2 2.971,-40.3,2.9,.1 5.131,-5.09,2.79,.1 3.967,-13.51,2.95,1.6 20.427,-56.74,1.94,-.2 22.308,-60.26,2.86,1.4 .429,-77.25,2.8,.6 1.979,-61.57,2.86,.3
11.062,61.75,1.79,1.1 11.031,56.38,2.37,0 11.897,53.69,2.44,0 12.257,57.03,3.31,.1 12.9,55.96,1.77,0 13.399,54.93,2.27,0 13.792,49.31,1.86,-.2 11.161,44.5,3,1.1 10.285,42.91,3.45,0 10.372,41.5,3.05,1.6 8.987,48.04,3.14,.2
2.53,89.26,2.02,.6 14.845,74.16,2.08,1.5 15.345,71.83,3.05,.1 17.943,51.49,2.23,1.5 17.507,52.3,2.79,1 16.4,61.51,2.74,.9 10.14,11.97,1.35,-.1 11.818,14.57,2.14,.1 10.333,19.84,2,1.1 11.235,20.52,2.56,.1 9.764,23.77,2.98,.8 11.237,15.43,3.34,0 10.122,16.76,3.52,0 10.278,23.42,3.44,.3
9.46,-8.66,1.98,1.4 13.315,-23.17,3,.9 14.261,19.18,-.05,1.23 14.75,27.07,2.37,1 13.911,18.4,2.68,.6 14.535,38.31,3.03,.2 15.258,33.31,3.47,1 15.032,40.39,3.5,1 14.531,30.37,3.58,1.3 15.578,26.71,2.23,0 15.464,29.11,3.68,.3 15.712,26.3,3.84,0
13.42,-11.16,.97,-.2 12.694,-1.45,2.74,.4 13.036,10.96,2.83,.9 13.578,-.6,3.37,.1 12.927,3.4,3.38,1.6 12.263,-17.54,2.59,-.1 12.573,-23.4,2.65,.9 12.498,-16.52,2.95,0 12.169,-22.62,3,1.3 15.283,-9.38,2.61,-.1 14.848,-16.04,2.75,.15 15.068,-25.28,3.29,1.7
16.49,-26.43,.96,1.83 17.56,-37.1,1.63,-.2 17.622,-43,1.87,.4 16.006,-22.62,2.32,-.1 16.836,-34.29,2.29,1.15 16.091,-19.81,2.62,-.1 17.708,-39.03,2.41,-.2 17.513,-37.3,2.69,-.2 16.598,-28.22,2.82,-.2 16.353,-25.59,2.89,.1 15.981,-26.11,2.89,-.2 16.865,-38.05,3.04,-.2 17.203,-43.24,3.33,.4 16.91,-42.36,3.62,1.4 17.793,-40.13,3.03,.5
18.403,-34.38,1.85,0 18.921,-26.3,2.02,-.2 19.044,-29.88,2.59,.1 18.35,-29.83,2.7,1.4 18.466,-25.42,2.81,1 19.163,-21.02,2.89,.35 18.097,-30.42,2.99,1 18.761,-26.99,3.17,-.1 19.116,-27.67,3.32,1.2 17.582,12.56,2.07,.15 17.173,-15.72,2.43,.1 16.619,-10.57,2.56,0 16.239,-3.69,2.75,1.6 17.725,4.57,2.77,1.2 16.961,9.38,3.2,1.1
15.738,6.43,2.63,1.2 16.504,21.49,2.77,.9 16.688,31.6,2.81,.65 17.251,36.81,3.16,1.4 17.251,24.84,3.14,.1 16.715,38.92,3.48,.9 17.005,30.93,3.92,0 18.616,38.78,.03,0 18.835,33.36,3.45,0 18.982,32.69,3.25,0 20.69,45.28,1.25,.1 20.37,40.26,2.23,.67 20.77,33.97,2.48,1 19.75,45.13,2.87,0 19.512,27.96,3.05,1.1 21.216,30.23,3.21,1
19.846,8.87,.77,.22 19.771,10.61,2.72,1.5 19.922,6.41,3.71,.9 19.09,13.86,2.99,0 20.188,-.82,3.24,-.1 19.425,3.11,3.36,.3 19.104,-4.88,3.43,-.1 21.784,-16.13,2.85,.3 20.35,-14.78,3.08,.8 21.526,-5.57,2.9,.8 22.096,-.32,2.95,1
14.66,-60.83,-.27,.71 14.064,-60.37,.61,-.2 14.111,-36.37,2.06,1 12.692,-48.96,2.17,0 13.665,-53.47,2.3,-.2 14.592,-42.16,2.31,-.2 13.926,-47.29,2.55,-.2 12.139,-50.72,2.58,-.1 13.343,-36.71,2.75,0 12.443,-63.1,.77,-.2 12.795,-59.69,1.25,-.2 12.519,-57.11,1.63,1.59 12.252,-58.75,2.8,-.2 12.356,-60.4,3.59,1.4
6.399,-52.7,-.74,.15 9.22,-69.72,1.68,0 8.375,-59.51,1.86,1.28 9.285,-59.28,2.25,.2 10.716,-64.39,2.76,-.2 8.159,-47.34,1.78,-.2 9.133,-43.43,2.21,1.7 8.745,-54.71,1.96,0 9.369,-55.01,2.5,-.2 10.779,-49.42,2.69,.9 8.06,-40,2.25,-.2 7.286,-37.1,2.7,1.6 8.126,-24.3,2.81,.4 6.832,-50.61,2.93,1.2
16.811,-69.03,1.92,1.4 15.919,-63.43,2.85,.3 15.315,-68.68,2.89,0 17.422,-55.53,2.85,1.5 17.531,-49.88,2.95,-.2 14.699,-47.39,2.3,-.2 14.975,-43.13,2.68,-.2 15.586,-41.17,2.78,-.2 5.661,-34.07,2.64,-.1 5.545,-17.82,2.58,.2 5.471,-20.76,2.84,.8 12.934,38.32,2.9,-.1 12.62,-69.14,2.69,-.2`;
  const D2 = Math.PI / 180, EPS = 23.44 * D2, POLE = LG.dir(27.13, 192.86), MID = LG.dir(-28.94, 266.4);   // the Milky Way's pole and middle
  const D = { P: null, C: null, n: 0, k: 0 };
  // the stars' places and light: the bright ones as listed, then many faint ones, thicker towards the Milky Way
  function prep() {
    if (D.P) return true;
    const list = BRIGHT.split(/\s+/).map(s => s.split(',').map(Number)), N = 3400, r = AIRNET.mulberry(41), P = D.P = new Float32Array(3 * N), C = D.C = new Float32Array(4 * N);
    for (let i = 0; i < N; i++) {
      let d, m, b;
      if (i < list.length) { const [ra, de, mag, bv] = list[i]; d = LG.dir(de, ra * 15); m = mag; b = bv; }
      else {
        do { const z = 2 * r() - 1, a = 6.2831853 * r(), q = Math.sqrt(1 - z * z); d = [q * Math.cos(a), z, q * Math.sin(a)]; }
        while (r() > 0.26 + 0.74 * Math.exp(-Math.abs(d[0] * POLE[0] + d[1] * POLE[1] + d[2] * POLE[2]) / 0.17));
        m = 6.7 + Math.log10(0.02 + 0.98 * r()) * 1.9; b = 0.55 + 0.5 * (r() + r() + r() - 1.5) + (r() < 0.12 ? 0.6 : 0);
      }
      P.set(d, 3 * i);
      // the light as an eye takes it, not as a meter: five magnitudes are a tenth, not a hundredth
      const t = Math.max(-0.25, Math.min(1.6, b)), w = t < 0.4 ? [0.76 + 0.50 * t, 0.86 + 0.30 * t, 1] : [1, 0.98 - 0.22 * (t - 0.4), 0.96 - 0.46 * (t - 0.4)];
      C.set([w[0], w[1], w[2], Math.pow(10, -0.19 * (m - 0.8))], 4 * i);
    }
    return true;
  }
  const make = W => {
    const group = new THREE.Group(), { mat, U } = W;
    const X = { uSid: { value: new THREE.Vector2(1, 0) }, uMoon: { value: new THREE.Vector3(0, 0, 1) }, uEye: { value: new THREE.Vector3(3, 0, 0) }, uExp: { value: 1 }, uPx: W.K.U.uPx };
    const add = { transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor };
    // a direction of the globe's frame, infinitely far: round the eye, at the very back of the picture
    const FAR = 'vec4 far(vec3 d) { vec4 q = projectionMatrix * viewMatrix * vec4(cameraPosition + mat3(modelMatrix) * d * 60.0, 1.0); q.z = q.w * 0.999999; return q; }\n';
    // ---- the Milky Way, the sun's disc and the moon: one picture over the whole sky
    const dome = mat('sky', {
      uniforms: X, side: THREE.BackSide, more: add, vs: FAR + 'varying vec3 vD; void main() { vD = position; gl_Position = far(position); }',
      fs: `
uniform vec2 uSid; uniform vec3 uMoon; uniform float uExp; varying vec3 vD;
const vec3 POLE = vec3(${POLE.map(x => x.toFixed(5))}), MID = vec3(${MID.map(x => x.toFixed(5))});
float blot(vec3 n, float x, float y, float r) { return exp(-dot(n.xy - vec2(x, y), n.xy - vec2(x, y)) / (r * r)); }
void main() {
  vec3 d = normalize(vD), q = vec3(uSid.x * d.x - uSid.y * d.z, d.y, uSid.y * d.x + uSid.x * d.z);   // (q: among the stars)
  float b = dot(q, POLE), l = dot(q, MID) / sqrt(max(1.0 - b * b, 1e-4));
  vec4 n1 = texture(tVol, q * 0.9 + 0.2), n2 = texture(tVol, q * 2.6 + 0.6), n3 = texture(tVol, q * 7.0);
  float core = smoothstep(0.35, 1.0, l), w = 0.10 + 0.09 * core, x = (b + (n1.a - 0.5) * 0.12) / w;
  float band = 1.0 / (1.0 + x * x * (1.0 + 0.8 * x * x)) * (0.34 + 0.24 * smoothstep(-0.7, 0.4, l) + 0.62 * core) * (0.80 + 0.70 * (n2.a - 0.4) + 0.25 * (n3.a - 0.5));
  // the dark clouds of dust along its middle, most of them towards the centre
  float y = (b - 0.008 + (n1.a - 0.5) * 0.10 + (n2.a - 0.5) * 0.13) / 0.042, dust = exp(-y * y) * smoothstep(-0.35, 0.65, l) * smoothstep(0.34, 0.60, n2.a * 0.35 + n3.a * 0.65);
  band = max(band, 0.0) * (1.0 - 0.45 * dust);
  vec3 c = mix(vec3(0.80, 0.88, 1.0), vec3(1.0, 0.88, 0.74), core * 0.85) * band * 0.055;
  // the two Magellanic clouds, low in the south
  float m1 = distance(q, vec3(0.0549, -0.9382, -0.3416)), m2 = distance(q, vec3(0.2879, -0.9553, -0.0676));
  c += vec3(0.75, 0.82, 1.0) * (exp(-m1 * m1 / 0.0022) * 0.085 + exp(-m2 * m2 / 0.0007) * 0.055) * (0.4 + n3.a);
  c *= uExp;
  float al = 0.0;
  // the moon: lit by the same sun, so its phase is right; the seas of its near side; the Earth's light on its dark part
  vec3 mx = normalize(cross(vec3(0.0, 1.0, 0.0), uMoon)), my = cross(uMoon, mx); vec2 e = vec2(dot(d, -mx), dot(d, my)) / 0.00475; float r2 = dot(e, e);
  float edge = fwidth(e.x) + fwidth(e.y);
  if (dot(d, uMoon) > 0.9 && r2 < 1.3) {
    vec3 n = vec3(e, sqrt(max(1.0 - r2, 0.0))), ng = -mx * n.x + my * n.y - uMoon * n.z;
    float sea = blot(n, -0.42, 0.42, 0.30) + blot(n, 0.20, 0.47, 0.19) + blot(n, 0.40, 0.14, 0.23) + blot(n, 0.72, 0.29, 0.10) + blot(n, -0.68, 0.10, 0.32) + blot(n, -0.26, -0.30, 0.22) + blot(n, -0.58, -0.38, 0.12) + blot(n, 0.66, -0.08, 0.17) + blot(n, 0.50, -0.26, 0.11);
    float ray = exp(-dot(n.xy - vec2(-0.14, -0.68), n.xy - vec2(-0.14, -0.68)) * 60.0), li = dot(ng, uSun);
    vec3 m = vec3(1.0, 0.975, 0.93) * (0.60 - 0.30 * min(sea, 1.0) + 0.22 * ray + 0.16 * (texture(tVol, n * 1.7).a - 0.5)) * (pow(max(li, 0.0), 0.65) * 1.25) + vec3(0.010, 0.014, 0.022);
    al = 1.0 - smoothstep(1.0 - edge * 0.5, 1.0 + edge * 0.5, sqrt(r2)); c = mix(c, finish(m), al);
  }
  // the sun: a small disc, brighter than the picture can hold
  float s = acos(clamp(dot(d, uSun), -1.0, 1.0)), sw = clamp(fwidth(s), 1e-5, 0.002);
  c += vec3(1.0, 0.985, 0.95) * (1.0 - smoothstep(0.0044 - sw, 0.0066 + sw, s)) * 1.4;
  c += (fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) - 0.5) / 255.0;   // (no steps in the dark)
  gl_FragColor = vec4(max(c, 0.0) * (1.0 - 0.4 * uDim) * uA, al * uA);
}` });
    const sky = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 3), dome); sky.name = 'sky'; sky.renderOrder = -10;
    // ---- the stars: points of a pixel or two, the brightest a little larger
    const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(D.P, 3)); sg.setAttribute('aC', new THREE.BufferAttribute(D.C, 4));
    const smat = mat('stars', {
      uniforms: X, more: add, vs: FAR + `
attribute vec4 aC; uniform vec2 uSid; uniform vec3 uMoon, uEye, uSun; uniform float uPx; varying vec4 vC;
void main() {
  vec3 d = vec3(uSid.x * position.x + uSid.y * position.z, position.y, uSid.x * position.z - uSid.y * position.x);
  float hr = clamp(uPx / 420.0, 1.0, 2.4), s = (2.3 + 1.7 * min(aC.a, 1.5)) * hr;      // (the same size on a fine screen)
  vC = vec4(aC.rgb, min(0.06 + aC.a * 3.0, 1.8)); if (dot(d, uMoon) > 0.999988) vC.a = 0.0;   // (none shines through the moon)
  // nor through lit air: where the way to it passes the globe nearest, how high that is and whether it is day there
  vec3 q = uEye + d * max(-dot(uEye, d), 0.0); float h = length(q); vC.a *= 1.0 - exp(-max(h - 1.0, 0.0) * 32.0) * smoothstep(-0.22, 0.05, dot(q / h, uSun));
  gl_PointSize = s + 1.0; gl_Position = far(d);
}`,
      fs: `
uniform float uExp; varying vec4 vC;
void main() { vec2 q = gl_PointCoord * 2.0 - 1.0; float a = exp(-dot(q, q) * 3.0) * vC.a; gl_FragColor = vec4(vC.rgb * a * uExp * (1.0 - 0.5 * uDim) * uA, 0.0); }` });
    const stars = new THREE.Points(sg, smat); stars.name = 'stars'; stars.renderOrder = -9;
    // ---- the glare round the sun, in the lens, so over everything: gone when the globe hides the disc, red as it goes
    const gg = new THREE.PlaneGeometry(2, 2), gmat = mat('glare', {
      uniforms: X, side: THREE.DoubleSide, more: Object.assign({ depthTest: false }, add), vs: FAR + `
uniform vec3 uEye, uSun; varying vec2 vQ; varying vec4 vG;
void main() {
  float al = dot(uEye, uSun), b = sqrt(max(dot(uEye, uEye) - al * al, 0.0)), t = -al;      // where the ray to the sun passes the globe nearest
  float seen = t < 0.0 ? 1.0 : smoothstep(1.0 - 0.0052 * t, 1.0 + 0.0052 * t, b), low = t < 0.0 ? 0.0 : 1.0 - smoothstep(1.0, 1.045, b);
  vec3 r = normalize(cross(vec3(0.0, 1.0, 0.0), uSun)), u = cross(uSun, r); vQ = position.xy;
  vG = vec4(mix(vec3(1.0, 0.95, 0.86), vec3(1.0, 0.56, 0.24), low), seen * mix(1.0, 0.75, low));
  gl_Position = seen > 0.0 ? far(normalize(uSun + (r * position.x + u * position.y) * 0.30)) : vec4(2.0, 2.0, 2.0, 1.0);
}`,
      fs: `
varying vec2 vQ; varying vec4 vG;
void main() {
  float r = length(vQ), f = 1.0 - r; if (f <= 0.0) discard;
  // (the lens: a blown-out middle, a wide veil, and the short star a closed iris makes of so bright a point)
  float an = atan(vQ.y, vQ.x) + 0.21, star = pow(abs(cos(an * 3.0)), 90.0 * r + 4.0) * exp(-r * 13.0) * smoothstep(0.012, 0.05, r);
  float g = 1.10 * exp(-r * r * 1500.0) + 0.50 * exp(-r * 26.0) + 0.15 * exp(-r * 7.5) + 0.040 * f + 0.26 * star;
  vec3 c = mix(vG.rgb, vec3(1.0), 0.5 * exp(-r * 40.0)) * g * f * vG.a;
  c += (fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) - 0.5) / 255.0 * f;
  gl_FragColor = vec4(max(c, 0.0) * (1.0 - 0.5 * uDim) * uA, 0.0);
}` });
    const glare = new THREE.Mesh(gg, gmat); glare.name = 'glare'; glare.renderOrder = 9;
    for (const m of [sky, stars, glare]) { m.frustumCulled = false; group.add(m); }
    function update(S) {
      // the sun's place among the stars, from its height over the equator; the moon 136 degrees further along, a little north
      const de = S.world_sunl * D2, ls = Math.asin(Math.max(-1, Math.min(1, Math.sin(de) / Math.sin(EPS)))), ra = Math.atan2(Math.sin(ls) * Math.cos(EPS), Math.cos(ls)), a = S.world_sun * D2 - ra;
      X.uSid.value.set(Math.cos(a), Math.sin(a));
      const lm = ls + 136 * D2, bm = 4 * D2, x = Math.cos(bm) * Math.cos(lm), y = Math.cos(bm) * Math.sin(lm), z = Math.sin(bm), Y = y * Math.cos(EPS) - z * Math.sin(EPS), Z = y * Math.sin(EPS) + z * Math.cos(EPS);
      X.uMoon.value.set(x * Math.cos(a) - Y * Math.sin(a), Z, -(x * Math.sin(a) + Y * Math.cos(a)));
      if (!W.xr && typeof GL !== 'undefined' && GL.stars) GL.stars.visible = false;   // (the app's own plain stars would double these)
    }
    // with the lit Earth filling the picture the stars are faint, as in every photograph; over the night side they come out
    function look() {
      group.visible = !W.xr; X.uEye.value.copy(W.eye); const d = Math.max(W.dist, 1), c = W.eye.dot(U.uSun.value) / d;
      X.uExp.value = W.xr ? 0 : 1 - 0.52 * W.K.prog(c, -0.75, 0.55) * (1 - W.K.prog(d, 3, 9));
    }
    return { group, update, look };
  };
  make.prep = prep; return make;
})();
