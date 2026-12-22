// The living globe's Earth: the ground (its mesh finer where the mountains are, data/ground.bin), the sea, the clouds and
// the air. LG.make's W in, { group, update(S, t) } out. The maps: src/data/README.md.
const EARTH = W => {
  const { U, L, PAGE, mat } = W, group = new THREE.Group(), UM = { value: 0 }, UC = { value: new THREE.Vector2(0, 1) };   // (the clouds' share: what is cut off their cover, what the rest is raised by)
  // ================= ground and sea: one mesh, one program, one layer of the picture =================
  const surf = mat('ground', {
    uniforms: { uCloud: UC, uComm: UM },
    vs: `
attribute float aH; varying vec3 vP, vV; varying float vH;
void main() {
  vec4 w = modelMatrix * vec4(position * (1.0 + aH), 1.0);
  vP = position; vH = aH; vV = toEye(w.xyz);
  gl_Position = projectionMatrix * viewMatrix * w;
}`,
    fs: `
uniform samplerCube tCol, tDat, tSky, tFlow, tComm; uniform float uComm; uniform vec2 uCloud; float cover(vec3 q) { return clamp((textureCube(tSky, q).b - uCloud.x) * uCloud.y, 0.0, 1.0); } varying vec3 vP, vV; varying float vH;
void main() {
  vec3 p = normalize(vP), v = normalize(vV);
  vec3 e = normalize(vec3(p.z, 0.0, -p.x) + vec3(1e-5, 0.0, 0.0)), nn = cross(p, e);
  vec4 d = textureCube(tDat, p), s = textureCube(tSky, p);
  vec2 g = (d.rg * 255.0 - 128.0) / 127.0 * 1.6;
  float coast = (d.b * 255.0 - 128.0) / 127.0;                      // the way to the water's edge: + over water, 1 = 1.6 degrees
  float px = fwidth(coast) + 1e-4, sea = smoothstep(-0.7 * px, 0.7 * px, coast);
  float mu = dot(p, uSun), vz = max(dot(p, v), 0.0);
  float dist = length(vV);

  // the clouds' shadow, cast along the sun's rays from their height
  vec3 cs = normalize(p + (uSun - p * mu) * (0.0105 / max(mu, 0.16)));
  float shade = cover(cloudAt(cs)); shade = 1.0 - 0.56 * smoothstep(0.10, 0.9, shade) * smoothstep(0.0, 0.12, mu);

  vec3 sun = sunLight(mu), sky = skyLight(mu), c;
  // ---- the land
  vec3 alb = textureCube(tCol, p).rgb; alb *= alb;
  vec4 n1 = texture(tVol, p * 9.0), n2 = texture(tVol, p * 31.0);
  float near = smoothstep(1.3, 0.25, dist);
  alb *= 1.0 + (n1.a - 0.5) * 0.18 + (n2.a - 0.5) * 0.55 * near;
  vec3 dn = (n2.rgb - 0.5) * 0.5 * near * (0.15 + min(length(g), 1.0));
#ifdef PAGE
  vec4 n3 = texture(tVol, p * 113.0); float close = smoothstep(0.75, 0.15, dist);
  alb *= 1.0 + (n3.a - 0.5) * 0.85 * close; dn += (n3.rgb - 0.5) * 0.6 * close * (0.12 + min(length(g), 1.0));
#endif
  vec3 n = normalize(p - e * g.x * 1.25 - nn * g.y * 1.25 + dn);
  float nl = max(dot(n, uSun), 0.0);
  // (a slope that looks away from a low sun is in its own shade, softly)
  vec3 land = alb * (sun * nl * shade + sky * (0.75 + 0.25 * dot(n, p)));

  // ---- the sea
  float deep = smoothstep(0.25, 1.0, s.g), shoal = smoothstep(0.27, 0.05, s.g);      // (the sea's tone: src/data/bake_sky.py)
  vec3 cur = textureCube(tFlow, p).rgb * 2.0 - 1.0; vec3 fl = (e * cur.x + nn * cur.y);
  // the currents: a pattern carried along by them, in two turns that hand over to each other
  float ph = uTime * 0.05, f0 = fract(ph), f1 = fract(ph + 0.5), k = abs(f0 * 2.0 - 1.0);
  vec4 s0 = texture(tVol, (p - fl * f0 * 0.10) * 5.0), s1 = texture(tVol, (p - fl * f1 * 0.10) * 5.0 + 0.37);
  float str = mix(s0.a, s1.a, k), eddy = smoothstep(0.40, 0.62, str);
  // the waves: two swells through the noise, chop on top when near; they never slide, they rise and fall as they go
  float T = uTime * 0.026;
  vec3 w1 = texture(tVol, p * 13.0 + vec3(T, T * 0.7, -T)).rgb - 0.5, w2 = texture(tVol, p * 37.0 - vec3(T * 2.0, -T, T * 1.6)).rgb - 0.5;
  vec3 w = w1 * 0.55 + w2 * 0.75;
  float amp = (0.15 + 0.16 * near) * (0.55 + 0.9 * eddy) * smoothstep(0.0, 0.10, coast + 0.02);
#ifdef PAGE
  vec4 w3 = texture(tVol, p * 97.0 + vec3(-T * 3.0, T * 2.0, T * 4.0)); w += (w3.rgb - 0.5) * 1.1 * near + (texture(tVol, p * 233.0 + vec3(T * 6.0, -T * 7.0, T * 5.0)).rgb - 0.5) * 1.1 * close;
#endif
  vec3 sn = normalize(p + (w - p * dot(w, p)) * amp);
  vec3 h = normalize(uSun + v); float nh = max(dot(sn, h), 0.0), a = 0.17 + 0.09 * eddy, a2 = a * a, q = nh * nh * (a2 - 1.0) + 1.0;
  float fr = 0.02 + 0.98 * pow(1.0 - max(dot(sn, v), 0.0), 5.0), fs = 0.02 + 0.98 * pow(1.0 - max(dot(h, v), 0.0), 5.0);
  float rz = 1.0 - max(dot(reflect(-v, sn), p), 0.0);
  float glint = a2 / (3.14159 * q * q) * fs * 0.25 / max(0.25, 0.35 * (max(mu, 0.0) + vz));
  vec3 water = mix(vec3(0.0075, 0.040, 0.066), vec3(0.0036, 0.0150, 0.040), sqrt(deep));
  water = mix(water, mix(vec3(0.018, 0.085, 0.088), vec3(0.036, 0.185, 0.205), shoal), smoothstep(0.02, 0.75, shoal));
  water *= 0.80 + 0.42 * str;
  vec3 seaC = water * (sun * max(mu, 0.0) * shade * 1.15 + sky * 1.4) + sky * fr * mix(vec3(0.28, 0.50, 1.0), vec3(0.95, 1.05, 1.10), rz * rz) * 0.62 + sun * glint * shade * 2.2;
  // (the sky in the water: deep blue overhead, pale near the horizon)
  // the surf: lines that run in to the shore and break up
  float sh = coast * 16.0, run = sin(sh * 6.2831 * 1.4 + uTime * 0.9 + (n1.a - 0.5) * 9.0);
  float foam = smoothstep(0.9, 0.0, sh) * (0.20 + 0.80 * smoothstep(0.1, 0.95, run)) * smoothstep(0.42, 0.66, n2.a);
  seaC = mix(seaC, vec3(0.62, 0.70, 0.74) * (sun * max(mu, 0.0) * shade + sky), foam * 0.42 * near);
  c = mix(land, seaC, sea);

  // ---- the night: cities, seen through the clouds as a glow
  float night = smoothstep(0.06, -0.10, mu), li = s.r * s.r * (0.55 + 0.9 * n2.a) * min(1.0, 0.35 + vz);
  c += (vec3(1.0, 0.60, 0.25) * li * 1.35 + vec3(1.0, 0.84, 0.60) * li * li * 1.5) * night * (1.0 - 0.6 * smoothstep(0.1, 0.8, cover(cloudAt(p))));
    c = dimmed(haze(c, p, v, mu, vH));
  // the communities wash over the ground in their colours, more where it is dark
  if (uComm > 0.003) { vec3 w = textureCube(tComm, p).rgb; w = mix(vec3(dot(w, vec3(0.33))), w, 0.82); c = c * (1.0 - 0.55 * uComm * max(w.r, max(w.g, w.b))) + w * w * uComm * (0.10 + 0.55 * dot(c, vec3(0.33))) * (1.0 - 0.55 * sea); }
  gl_FragColor = vec4(finish(c), uA);
}` });
  const ground = new THREE.Mesh(L.mesh || new THREE.SphereGeometry(1, 128, 64), surf); ground.name = 'ground'; ground.renderOrder = 0; group.add(ground);

  // ================= the clouds: one shell round their tops; a line of sight is followed down through them in short steps,
  // so a cloud has a body, a lit side and a shaded one, and is seen from its side when we look along the ground =================
  const ST = PAGE ? (LG.SMALL ? 10 : 24) : 5, C0 = 1.0068, CT = 0.0092, sg = new THREE.IcosahedronGeometry(1, PAGE ? 40 : 24);
  const cloud = mat('clouds', {
    uniforms: { uCloud: UC },
    defines: { FACE: LG.F.toFixed(1), FAR: (Math.log2(LG.F) - 5.6).toFixed(2), STEPS: ST, C0: C0.toFixed(6), CT: CT.toFixed(6) },
    more: { transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor },
    vs: `
varying vec3 vP, vV;
void main() { vP = position * (C0 + CT); vec4 w = modelMatrix * vec4(vP, 1.0); vV = toEye(w.xyz); gl_Position = projectionMatrix * viewMatrix * w; }`,
    fs: `
uniform samplerCube tSky; uniform vec2 uCloud; varying vec3 vP, vV;
float cover(vec3 q, float l) { return clamp((textureLod(tSky, q, l).b - uCloud.x) * uCloud.y, 0.0, 1.0); }
void main() {
  vec3 v = normalize(vV), p0 = normalize(vP); float dist = length(vV), b = dot(vP, v), q = b * b - ((C0 + CT) * (C0 + CT) - C0 * C0);
  // the way through the layer: down to its floor, or out again past the Earth's edge
  float way = q > 0.0 ? b - sqrt(q) : 2.0 * b, st = way / float(STEPS), mu = dot(p0, uSun);
  // how wide a pixel is there, and a step: nothing finer is read (inside the branch below the card could not tell)
  float px = max(length(dFdx(v)), length(dFdy(v))) * dist, fine = max(px, st * 0.4), lc = max(0.0, log2(fine * FACE * 0.64)), lv = max(0.0, log2(fine * 48.0 * 24.0));
  vec3 cp = cloudAt(p0), cv = cloudAt(v), cs = cloudAt(uSun); vec4 n1 = texture(tVol, cp * 6.0 + uTime * 0.0012);
  float a = 0.0, lit = 0.0, sees = max(max(textureLod(tSky, cp, FAR).b, textureLod(tSky, cp - cv * way * 0.5, FAR).b), textureLod(tSky, cp - cv * way, FAR).b);
  if (sees > 0.012) {
#ifdef PAGE
    float jit = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) * 0.5;
#else
    float jit = 0.0;
#endif
    // from far off the clouds are what the satellite saw, thin where it saw them thin; near by they are bodies
    float far = smoothstep(0.7, 2.4, dist), rough = 0.85 - 0.60 * far, thick = mix(2800.0, 640.0, far), was = -1.0, half1 = 0.12 - 0.08 * far - (n1.a - 0.5) * 0.55 * (1.0 - far), reach = 0.0042 + 0.010 * far;
    vec3 x0 = cloudAt(vP);
    for (int i = 0; i <= STEPS; i++) {
      vec3 x = x0 - cv * st * (float(i) + jit); float r = length(x), hh = clamp((r - C0) / CT, 0.0, 1.0);
      vec4 n2 = textureLod(tVol, x * 24.0 - uTime * 0.0030, lv);
      vec3 wp = (n2.rgb - 0.5) * 0.0045;
      float cov = cover(x + wp, lc);
      // round at the top and at the floor; the billows eat into it, the finer the nearer
      float body = cov * 1.05 + (n2.a - 0.5) * rough * smoothstep(0.0, 0.3, cov) - half1 - 0.85 * hh * hh - 0.30 * smoothstep(0.16, 0.0, hh);
#ifdef PAGE
      if (body > -0.3 && cov > 0.02) { body += (textureLod(tVol, x * 83.0 + uTime * 0.0045, lv + 1.8).a - 0.55) * 0.60 * (1.0 - far); if (dist < 0.9) body += (textureLod(tVol, x * 231.0 - uTime * 0.0060, lv + 3.3).a - 0.5) * 0.32 * smoothstep(0.9, 0.3, dist); if (dist < 0.3) body += (textureLod(tVol, x * 617.0 + uTime * 0.0080, lv + 4.7).a - 0.5) * 0.26 * smoothstep(0.3, 0.1, dist); }
#endif
      // the cloud between the last step and this one, its edge found on the line between the two
      float hi = max(was, body), seg = min(was, body) > 0.0 ? 0.5 * (was + body) : hi > 0.0 ? 0.5 * hi * hi / max(hi - min(was, body), 1e-4) : 0.0; was = body;
      if (seg > 0.0005) {
        float dens = min(seg, 0.36 + far);
        // how much cloud stands between here and the sun
        vec3 xs = x + cs * reach; float hs = clamp((length(xs) - C0) / CT, 0.0, 1.5);
        float ds = max(0.0, cover(xs + wp, lc + 0.7) * 1.05 + (textureLod(tVol, xs * 24.0 - uTime * 0.0030, lv).a - 0.5) * rough - half1 - 0.85 * hs * hs);
        ds = mix(ds, max(0.0, 0.17 + 1.5 * (ds - body) + (0.55 - n2.a) * 0.35), far);
        float l = exp(-ds * 4.2) * (0.86 + 0.16 * far) + 0.14 * hh;
        float k = (1.0 - exp(-dens * st * thick)) * (1.0 - a);
        lit += (l * (0.55 + 0.45 * hh) + 0.05) * k; a += k; if (a > 0.985) break;
      }
    }
    lit /= max(a, 1e-3); a = min(a * 1.015, 1.0);
  }
  // the thin veil round the thick clouds, drawn out in streaks
  float ve = smoothstep(0.0, 0.9, cover(cp + (n1.rgb - 0.5) * 0.03, max(lc, 3.5)) * (0.4 + 1.2 * n1.a)) * 0.22; lit = mix(0.75, lit, a / max(a + ve * (1.0 - a), 1e-3)); a += ve * (1.0 - a);
  a *= uA * smoothstep(0.0, 0.10 + 0.22 * smoothstep(0.7, 2.4, dist), b) * mix(0.70, 1.0, smoothstep(-0.12, 0.05, mu));
  vec3 c = vec3(0.94, 0.96, 1.0) * (sunLight(mu) * (0.10 + 0.90 * smoothstep(-0.04, 0.55, mu)) * lit * 0.29 + skyLight(mu) * (0.22 + 0.20 * lit));
  gl_FragColor = vec4(finish(dimmed(haze(c, p0, v, mu, 0.014))) * a, a);
}` });
  const clouds = new THREE.Mesh(sg, cloud); clouds.name = 'clouds'; clouds.renderOrder = 6; clouds.frustumCulled = false; group.add(clouds);

  // ================= the air: the thin bright line round the disc =================
  const air = mat('air', {
    side: THREE.BackSide, more: { transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor },
    vs: `
varying vec3 vP, vV;
void main() { vec4 w = modelMatrix * vec4(position * 1.09, 1.0); vP = position * 1.09; vV = toEye(w.xyz); gl_Position = projectionMatrix * viewMatrix * w; }`,
    fs: `
varying vec3 vP, vV;
void main() {
  vec3 v = normalize(vV), c = vP - v * dot(vP, v);        // where the line of sight comes nearest the globe's middle
  float r = length(c), h = max(r - 1.0, 0.0); vec3 p = c / r; float mu = dot(p, uSun), s = max(dot(v, -uSun), 0.0);
  float edge = max(1.0 - h / 0.085, 0.0), a = (0.95 * exp(-h * 120.0) + 0.13 * exp(-h * 38.0)) * edge * edge;
  float day = smoothstep(-0.26, 0.20, mu);
  vec3 col = mix(vec3(0.95, 0.40, 0.14), vec3(0.23, 0.50, 1.0), smoothstep(-0.12, 0.22, mu - h * 1.5));
  col = mix(col, vec3(0.66, 0.84, 1.0), 0.55 * exp(-h * 150.0) * smoothstep(0.0, 0.3, mu));
  vec3 L = col * day * a * (1.0 + 2.6 * pow(s, 6.0)) + vec3(0.010, 0.022, 0.050) * a;
  float al = clamp(a * day * 0.55, 0.0, 1.0);
  gl_FragColor = vec4(finish(dimmed(L * 1.15)), al) * uA;
}` });
  const shell = new THREE.Mesh(new THREE.IcosahedronGeometry(1, PAGE ? 40 : 24), air); shell.name = 'air'; shell.renderOrder = 5; group.add(shell);
  return { group, ground, clouds, shell, surf, update(S) { UM.value = S.world_wcomm; const c = Math.max(0, Math.min(1, S.world_cloud)), x = (1 - c) * 0.96; UC.value.set(x, 1 / (1 - 0.72 * x)); clouds.visible = c > 0.003; } };
};
