// Molecules drawn atom by atom, each a true lit ball. A helpers file, not a set.
//   ATOM.HEAD, ATOM.FRAG   the two shaders' common parts: ball(place, radius, which way it is open, the turn) puts a point, the fragment part lights it
// One drawing call for all of them: a point an atom. On a computer every ball writes its own depth, so that two atoms that touch meet in a clean line, as in a molecule's model; elsewhere
// the nearer ball simply covers the other. Each atom knows how open it lies and to which side (worked out in the model), so the hollows between the atoms are dark on their own side.
const ATOM = (() => {
  const { FIN, LIGHT, HAZE } = LK.GLSL;
  const HEAD = `uniform float uHalf, uNm; uniform vec3 uKey; varying vec3 vC, vK, vY, vO, vP, vE; varying vec4 vR; varying float vG; ${HAZE}
void ball(vec3 p, float r, vec3 bent, mat3 R) { float sc = length(modelViewMatrix[0].xyz); vec4 mv = modelViewMatrix * vec4(p * uNm, 1.); haze(mv); gl_Position = projectionMatrix * mv; vP = mv.xyz; float rv = r * uNm * sc, px = 2. * rv * projectionMatrix[1][1] * uHalf / max(-mv.z, 1e-3), s = clamp(px, 1.7, 900.); gl_PointSize = s + 1.5; vR = vec4(rv, 0., (s + 1.5) / s, min(1., px * px / 2.9)); vO = R * bent; vK = normalize(R * uKey); vY = R * vec3(0., 1., 0.); }
`;
  const FRAG = `uniform float uA; uniform mat4 projectionMatrix; varying vec3 vC, vK, vY, vO, vP, vE; varying vec4 vR; varying float vG; ${FIN}${LIGHT}
void main() {
  vec2 c = (gl_PointCoord * 2. - 1.) * vR.z; c.y = -c.y; float d = dot(c, c), w = fwidth(d) + 1e-4, a = clamp((1. - d) / w + .5, 0., 1.) * (uAr > .5 ? uA : 1.) * vR.w; if (a < .02) discard;
  vec3 N = vec3(c, sqrt(max(1. - d, 0.))), V = normalize(vec3(0., 0., 1.) - .35 * vec3(vP.xy / max(-vP.z, .1), 0.));
#ifdef DEEP
  float z = vP.z + N.z * vR.x; gl_FragDepth = .5 * (projectionMatrix[2][2] * z + projectionMatrix[3][2]) / -z + .5;
#endif
  float o = clamp(abs(vR.y) + .667 * dot(vO, N), .015, 1.), k = clamp(o * 1.35, 0., 1.) * vG;
  vec3 q = lit(vC, N, V, vK, vY, o, o, k, .12, .36) + vE * (.45 + .55 * N.z) * (.35 + .65 * o); gl_FragColor = fin(dusk(veil(q), uA), a);
}`;
  return { HEAD, FRAG, defs: () => (LK.hi() ? { DEEP: 1 } : {}) };
})();
