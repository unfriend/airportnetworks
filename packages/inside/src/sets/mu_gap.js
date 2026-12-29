// Where the nerve ends on the fibre (lw -3.4 to -7.3, the way's fork `nerve`): packages/muscle's `gap` as it is, at its true size: an ending of twelve small swellings under a thin cap; one is cut through, bubbles open at its
// edge, the messenger drifts over the gap and opens the channels on the other side; one of them is a measured protein. The giver grows its model by its own zoom; here its steps go by the width, so that both sizes are the
// same all the way, and the wrapper takes up what is left. Its fibre is 8 um thick, a mouse's at best: we bend what lies on it on to ours (sets/mu_fibre.js; MU.gap: where, and how round the fibre is there), and of its
// fibre's skin only the patch round the ending is seen.
SETS.mu_gap = function (K) {
  const { THREE } = K, set = /*cut*/ SETS.gap(K), was = set.update, kids = [...set.group.children], root = kids.find(o => o.isGroup || o.type === 'Group') || kids[0], m = MODELS.meta('gap'), sm = FLESH.smooth, clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  set.key = 'mu_gap'; set.params = { trip_at: 0 }; set.labels = []; set.controls = []; set.anchors = { origin: [0, 0, 0] }; set.explore = () => ({}); set.cam = { default: [0, 0, 3.6, 0, 0, 0] }; set.mood = MU.mood; delete set.stop;
  const L = TRIP.level(set, SETS.mu_gap.world), wrap = new THREE.Group(), one = new THREE.Matrix4(), inner = new THREE.Matrix4(), lay = SETS.mu_gap.lay(), uGap = { value: new THREE.Vector4(m.axis[0], m.axis[1], m.R, lay.r) }, uLay = { value: new THREE.Vector2(lay.up + .12, lay.tilt) }, PR = [], BK = []; L.g.add(wrap); for (const k of kids) wrap.add(k);
  // (its own fibre bent on to ours, at the very end of every shader, in the giver's own frame: a place keeps its height over the skin and its way round it. And of the giver's skin only the patch round the ending is left)
  const uOurs = { value: 1 }, uOff = { value: new THREE.Vector3() }, uTo = { value: new THREE.Matrix4() }, uFrom = { value: new THREE.Matrix4() }, BEND = `uniform highp vec4 uGap; uniform highp vec2 uLay; uniform highp vec3 uOff; uniform highp mat4 uGapTo, uGapFrom;
void flBend(inout vec3 P, inout vec3 n) { vec3 p = (uGapFrom * vec4(P, 1.0)).xyz; vec2 c9 = p.yz - uGap.xy; float r9 = length(c9), a9 = atan(c9.y, c9.x), s9 = a9 * uGap.z, h9 = r9 - uGap.z, b9 = s9 / uGap.w + uLay.y; float d9 = length(vec2(p.x * 0.85, s9)); if (h9 < 0.02 && h9 > -0.4) h9 -= 7.0 * smoothstep(9.5, 12.5, d9 + 1.2 * sin(a9 * 9.0 + p.x * 0.7));
#ifdef FL_SKIN
if (h9 > -0.4) h9 -= 7.0 * smoothstep(12.0, 14.0, d9);
#endif

p.yz = uGap.xy + vec2(uGap.z, 0.0) - uGap.w * vec2(cos(uLay.y), sin(uLay.y)) + (uGap.w + h9) * vec2(cos(b9), sin(b9)) + vec2(uLay.x, 0.0); p -= uOff; P = (uGapTo * vec4(p, 1.0)).xyz; vec3 m = n * mat3(uGapTo); float t9 = b9 - a9; m.yz = mat2(cos(t9), sin(t9), -sin(t9), cos(t9)) * m.yz; n = normalize(mat3(uGapTo) * m); }
`, END = 'gl_Position = on > 0.5 ? fxClip(vP)';
  let bent = 0; const done = new Set(); root.traverse(o => { const s = o.material; if (!s || !s.vertexShader || done.has(s)) return; done.add(s); if (s.uniforms.uPR && !PR.includes(s.uniforms.uPR)) PR.push(s.uniforms.uPR); if (s.uniforms.uBack && !BK.includes(s.uniforms.uBack)) BK.push(s.uniforms.uBack); Object.assign(s.uniforms, { uOurs, uGap, uLay, uOff, uGapTo: uTo, uGapFrom: uFrom });
    if (s.vertexShader.includes(END)) s.vertexShader = s.vertexShader.replace('void main() {', BEND + 'void main() {').replace(END, 'flBend(vP, vN); vV = fxEye() - vP; ' + END);
    else s.vertexShader = s.vertexShader.replace('void main() {', BEND + 'vec4 flClip(vec3 P) { vec3 n = vec3(0.0, 1.0, 0.0); flBend(P, n); return fxClip(P); }\n#define fxClip flClip\nvoid main() {'); bent++; });
  // (as long as our own fibre lies round it, the patch of the giver's has our red, and no shade of its own; and the glial cell over the swellings is soft tissue, not tar)
  root.traverse(o => { const s = o.material; if (!s || !s.fragmentShader || s.flOurs) return; s.flOurs = true; if (s.fragmentShader.includes('gSkin(m.col, m.n, m.emi, s, vLow, vFar, 1.0);')) s.fragmentShader = s.fragmentShader.replace('gSkin(m.col, m.n, m.emi, s, vLow, vFar, 1.0);', 'gSkin(m.col, m.n, m.emi, s, vLow, vFar, 1.0); m.col = mix(m.col, vec3(0.460, 0.058, 0.049) * (0.86 + 0.28 * s.b), uOurs); m.n = normalize(mix(m.n, normalize(vN), 0.92 * uOurs)); m.rough = mix(m.rough, 0.70, uOurs); m.open = mix(m.open, max(m.open, 0.80), uOurs); m.sun = mix(m.sun, max(m.sun, 0.72), uOurs); m.coat *= 1.0 - 0.8 * uOurs;').replace('void main() {', 'uniform float uOurs;\nvoid main() {'), s.vertexShader = '#define FL_SKIN\n' + s.vertexShader;
    s.fragmentShader = s.fragmentShader.replace('vec3(0.112, 0.070, 0.046)', 'vec3(0.310, 0.165, 0.125)'); });
  if (!bent) throw new Error('mu_gap: the nerve ending\'s shaders have changed: nothing to bend'); set.bent = bent;
  // (the giver's sizes: a micrometre is .0126 view units at its widest, .33 at the cut, 2 at the bubbles, 9.6 at the one channel; so it is these widths, and its steps go evenly between them)
  const K0 = MUSCLE_DATA.join.fibre.r / m.R, W0 = [K0, .33, 2, 9.6].map(k => Math.log10(1e-6 / k)), inv = y => .5 - Math.sin(Math.asin(1 - 2 * clamp(y, 0, 1)) / 3), v = new THREE.Vector3(), S0 = { gap_open: 0, gap_cleft: 0, gap_sig: 0, gap_near: 0, gap_let: 0, gap_land: 0, gap_wave: 0, gap_go: 0 }, chan = MODELS.arr('gap', 'stand');
  const C = chan instanceof Int16Array ? [chan[0] / 16000, chan[1] / 16000] : [chan[0], chan[1]], at9 = SETS.mu_gap.bend([C[0], C[1], 0]), off9 = [0, at9[1] - C[1] + .1245, at9[2] + .0167], move9 = new THREE.Matrix4().makeTranslation(...off9); uOff.value.set(...off9);
  // (at9: where the one channel stands once all is bent on to our fibre. The whole is moved there, and the shader takes that way off again: so what is worked out before the bend, how far off a thing is and how lit, stays as it was tuned: .12 um deeper, whatever the fibre's roundness)
  set.update = (S, t) => {
    if (!L.put(S)) return; set.mood = FLESH.air(MU.mood); const lw = L.lw, part = i => clamp((lw - W0[i]) / (W0[i + 1] - W0[i]), 0, 1), e1 = part(0), p = t % 6.4 / 6.4, up = (a, d) => sm((p - a) / d), down = 1 - sm((p - .90) / .10);
    S0.gap_open = (.12 + .88 * inv(Math.max(e1, 0))) * sm((-4.86 - lw) / .2);     // (it opens once it is large enough to see into: till then its hundred thousand triangles inside are not drawn)
    uOurs.value = 1 - sm((-5.35 - lw) / .5); S0.gap_near = part(1) + part(2); S0.gap_cleft = .8 * sm((-5.0 - lw) / .4) * (1 - .6 * part(1)); S0.gap_sig = up(0, .24); S0.gap_let = up(.15, .62) * down; S0.gap_land = up(.30, .28) * down;
    was(S0, t); for (const u of BK) u.value *= 1 - uOurs.value; root.updateMatrix();     // (nothing is darkened behind the cut as long as our fibre lies round it)
    inner.copy(root.matrix); FLESH.fitTo(wrap, one, inner); wrap.matrix.premultiply(move9); wrap.matrix.decompose(wrap.position, wrap.quaternion, wrap.scale); uTo.value.compose(L.g.position, L.g.quaternion, v.setScalar(L.k)).multiply(wrap.matrix).multiply(root.matrix); uFrom.value.copy(uTo.value).invert(); v.set(C[0], C[1] + off9[1], off9[2]).multiplyScalar(L.k).applyQuaternion(L.g.quaternion).add(L.g.position); for (const u of PR) u.value.copy(v);
  };
  return set;
};
SETS.mu_gap.world = { unit: 1e-6, at: MU.gapAt(), q: MU.gapQ, lw: [-3.3, -3.5, -12, -12.1] };
SETS.mu_gap.prep = ms => FLESH.file('mu_fibre').prep() && SETS.gap.prep(ms);
// how round our fibre is under the ending (um), how high it stands there and how it leans; and where a place of the giver's frame (p, um) comes to lie on it: what flBend above does in the shader
SETS.mu_gap.lay = () => { const E = FLESH.file('mu_fibre').meta.ending, b = [-12, -8, -4, 0, 4, 8, 12], h = b.map((_, i) => E.reduce((q, r) => q + r[i] / E.length, 0)); let c = 0, l = 0, s4 = 0, s2 = 0; b.forEach((y, i) => { const d = h[i] - h[3]; c += d * y * y; s4 += y ** 4; l += d * y; s2 += y * y; }); return { r: Math.min(80, Math.max(22, -s4 / (2 * c || 1e-9))), up: h[3], tilt: Math.atan(l / s2) }; };
SETS.mu_gap.bend = p => { const m = MODELS.meta('gap'), l = SETS.mu_gap.lay(), y = p[1] - m.axis[0], z = p[2] - m.axis[1], h = Math.hypot(y, z) - m.R, b = Math.atan2(z, y) * m.R / l.r + l.tilt; return [p[0], m.axis[0] + m.R - l.r * Math.cos(l.tilt) + (l.r + h) * Math.cos(b) + l.up + .12, m.axis[1] - l.r * Math.sin(l.tilt) + (l.r + h) * Math.sin(b)]; };
