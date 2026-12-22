vec3 d3Curve(vec3 c) { vec3 q = 6.2 * c; return c * (q + 0.5) / (c * (q + 1.7) + 0.06); }
struct Surf { vec3 alb; float rough; vec3 N; float ao; float thin; float sun; float wet; vec3 glow; };
uniform vec3 uKey, uKeyC, uFillA, uFillB, uSky, uRim, uThruC, uWrapA, uWrapB;
uniform vec4 uMed, uStrip; uniform vec2 uWrap;
uniform float uFin, uCut, uFarD;
varying vec3 vP, vV, vL, vLV;
varying vec2 vHz;
vec4 d3Fin(vec3 c, float a) {
  c = mix(c, uMed.rgb * a, vHz.x);
  c = uFin > 0.5 ? d3Curve(c) : min(c, vec3(8.0));
  return vec4(c, a) * vHz.y;
}
vec4 d3FinO(vec3 c) {
  c = mix(c, uMed.rgb, vHz.x);
  c = uFin > 0.5 ? d3Curve(c) : min(c, vec3(8.0));
  return vec4(c * vHz.y, vHz.y);
}
vec3 d3Light(Surf s, vec3 V) {
  float nl = dot(s.N, uKey), nv = max(dot(s.N, V), 0.0);
#ifdef D3_THIN
  vec3 k = clamp(nl * uWrapA + uWrapB, 0.0, 1.0) * s.sun;
  float t = max(-0.8 * dot(V, uKey) - 0.28 * nv, 0.0);
  vec3 dif = uKeyC * k + uThruC * (t * t * t * s.thin) + (uFillA + uFillB * s.N.y) * s.ao;
#else
  float k = clamp(nl * uWrap.x + uWrap.y, 0.0, 1.0) * s.sun;
  vec3 dif = uKeyC * k + (uFillA + uFillB * s.N.y) * s.ao;
#endif
  vec3 H = normalize(V + uKey);
  float nh = dot(s.N, H), r2 = s.rough * s.rough, a2 = r2 * r2, q = nh * nh * (a2 - 1.0) + 1.0;
  float key = min(a2 / (q * q * (2.0 * s.rough + 1.0)), 16.0) * max(nl, 0.0) * s.sun;
  float e = 1.0 - nv; e = e * e; e = e * e;
  float sky = (0.04 + 0.5 * e) * s.ao;
#ifdef D3_STRIP
  vec3 R = s.N * (2.0 * nv) - V;
  float x = abs(dot(R, uStrip.xyz) - uStrip.w);
#ifdef D3_TWO
  float w = clamp(1.0 - x * 4.0, 0.0, 1.0) + clamp(1.0 - x * 18.0, 0.0, 1.0);
#else
  float w = clamp(1.0 - x / (0.10 + 0.4 * s.rough), 0.0, 1.0);
#endif
  sky *= 1.0 + 3.3 * w * clamp(R.y * 2.2 + 0.1, 0.0, 1.0);
#endif
  return s.alb * dif + (uKeyC * (key * 0.25) + uSky * sky) * s.wet + uRim * (e * s.ao) + s.glow;
}
vec3 d3Leaf(Surf s, vec3 V) {
  float k = clamp(dot(s.N, uKey) * uWrap.x + uWrap.y, 0.0, 1.0), t = max(-0.8 * dot(V, uKey), 0.0) * s.thin;
  return s.alb * ((uKeyC * k + uThruC * t) * s.sun + (uFillA + uFillB * s.N.y) * s.ao) + s.glow;
}
vec3 d3Dry(Surf s) {
  vec3 dif = uKeyC * (clamp(dot(s.N, uKey) * uWrap.x + uWrap.y, 0.0, 1.0) * s.sun) + (uFillA + uFillB * s.N.y) * s.ao;
  return s.alb * dif + s.glow;
}
vec3 d3Water(Surf s, vec3 V) {
  float nl = dot(s.N, uKey), nv = max(dot(s.N, V), 0.0);
  float e = 1.0 - nv; e = e * e; e = e * e;
  vec3 R = s.N * (2.0 * nv) - V, H = normalize(V + uKey);
  float g = max(dot(R, uKey), 0.0); g = g * g; g = g * g; g = g * g;
  vec3 sky = mix(uSky, uRim, clamp(1.0 - R.y * 2.0, 0.0, 1.0)) * (0.06 + 0.8 * e) + uKeyC * (g * g * s.wet);
  return s.alb * (uKeyC * max(nl, 0.0) + uFillA) * s.ao + sky + uKeyC * (g * 0.12) + s.glow;
}
vec4 d3Glass(Surf s, vec3 V) {
  float nv = abs(dot(s.N, V)), e = 1.0 - nv; e = e * e; e = e * e;
  vec3 R = s.N * (2.0 * nv) - V;
  float w = clamp(1.0 - abs(dot(R, uStrip.xyz) - uStrip.w) * 5.0, 0.0, 1.0);
  float a = clamp(s.thin * (0.08 + 0.8 * e), 0.0, 1.0);
  return vec4(s.alb * uFillA * a + uSky * ((0.05 + 0.4 * e) * (1.0 + 3.0 * w) * s.thin), a);
}
vec3 d3Back(vec3 p) {
  vec3 D = normalize(p); float k = clamp(dot(D, uKey) * 0.5 + 0.5, 0.0, 1.0);
  return uMed.rgb * (0.75 + 0.6 * k * k + 0.25 * D.y);
}
float d3Slab(vec3 d, vec3 N, float T) { float k = -dot(d, N); return step(0.0, k) * step(k, 1.25 * T); }
float d3Tube(vec3 d, vec3 N, vec3 D, float r, vec2 R) {
  vec3 a = d + N * r; a = a - D * dot(a, D); float q = dot(a, a);
  return step(R.x * R.x, q) * step(q, R.y * R.y);
}
float d3Ball(vec3 d, vec3 N, float r, vec2 R) { vec3 a = d + N * r; float q = dot(a, a); return step(R.x * R.x, q) * step(q, R.y * R.y); }
void d3CapPre(out float s, out vec3 d) {
  if (vP.y > uCut) discard;
  s = (vV.y + vP.y - uCut) / vV.y; d = vV * (1.0 - s);
}
void d3CapPost(float s, float isIn, inout vec3 L, inout vec3 N) {
  gl_FragDepth = gl_FragCoord.z;
  if (isIn > 0.5) { gl_FragDepth = uFarD + (gl_FragCoord.z - uFarD) / s; L = vL + vLV * (1.0 - s); N = vec3(0.0, 1.0, 0.0); }
}
