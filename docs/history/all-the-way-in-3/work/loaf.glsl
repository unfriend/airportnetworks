uniform vec3 uBend;
varying vec3 vP, vV, vL, vLV;
float d3Loaf(vec3 d, vec2 R) {
  vec3 q = vL + vLV * (d.y / vV.y);
  q.y -= (uBend.x + uBend.y * q.x) * q.x * q.x;
  q.x = max(abs(q.x) - uBend.z, 0.0);
  float w = dot(q, q);
  return step(R.x * R.x, w) * step(w, R.y * R.y);
}
