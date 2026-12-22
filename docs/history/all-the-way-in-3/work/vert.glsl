uniform vec3 uSeat; uniform vec4 uHaze, uMed; uniform vec2 uClose; uniform float uShare;
varying vec2 vHz;
void d3Haze(vec3 p) {
  float h = 1.0 - exp2(-uHaze.x * max(distance(p, uSeat) - uHaze.y, 0.0));
  h = max(1.0 - (1.0 - h) * (1.0 - smoothstep(uClose.x, uClose.y, length(p))), uShare);
  vHz = uMed.w > 0.5 ? vec2(0.0, 1.0 - h) : vec2(h, 1.0);
}
vec3 d3Pull(vec3 p) {
  vec3 e = p - uSeat; float d = length(e), k = 0.86 * uHaze.z, x = max(d - k, 0.0);
  float h = min(1.0 - exp2(-uHaze.x * max(d - uHaze.y, 0.0)), 0.6);
  vHz = uMed.w > 0.5 ? vec2(0.0, (1.0 - h) * uHaze.w) : vec2(h, 1.0);
  return uSeat + e * ((d - x + 0.12 * uHaze.z * x / (x + k)) / d);
}
uniform vec3 uBox0, uBox1; uniform float uPlane, uScale, uField;
vec3 d3Oct(vec2 e) {
  vec3 n = vec3(e, 1.0 - abs(e.x) - abs(e.y)); float t = max(-n.z, 0.0);
  n.xy += vec2(n.x < 0.0 ? t : -t, n.y < 0.0 ? t : -t);
  return normalize(n);
}
vec3 d3Tan(vec3 n, float b) {
  float s = n.z < 0.0 ? -1.0 : 1.0, k = -1.0 / (s + n.z), m = n.x * n.y * k, a = b * 6.2586416;
  return cos(a) * vec3(1.0 + s * n.x * n.x * k, s * m, -s * n.x) + sin(a) * vec3(m, s + n.y * n.y * k, -n.y);
}
vec3 d3Place(vec3 position) { return uBox0 + position * uBox1; }
float d3Relief(float r) { return 1.0 - smoothstep(0.8 * uField, uField, r); }
vec3 d3Ride(vec2 xz, float depth, float s) { return vec3(xz.x * s, uPlane - depth * s * d3Relief(length(xz) * s), xz.y * s); }
