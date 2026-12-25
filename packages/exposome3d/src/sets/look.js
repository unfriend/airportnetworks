// The light and the materials (FX; SPEC.md, section 4): the film layer's (fxLight; tools/engine/SPEC.md, "The film layer", says what each maker takes) and what
// is this story's own. A helpers file, not a set.
// wood (in a mood, 0 to 1): before the picture of a wood that FX.u.uWood holds (all round, sets/web.js), instead of the plain dark; uWoodL: how bright
const FX = fxLight({
  uniforms: { uWood: { value: null }, uWoodK: { value: 0 }, uWoodL: { value: 1 } }, names: ', uWoodK, uWoodL; uniform highp sampler2D uWood',
  back: `vec3 fxWood(vec3 d) { vec3 c = textureLod(uWood, vec2(atan(d.x, -d.z) * 0.15915494 + 0.5, acos(clamp(d.y, -1.0, 1.0)) * 0.31830989), 0.0).rgb; return 1.2 * c * c; }
vec3 fxBack(vec3 d) { vec3 c = mix(uLow, uTop, smoothstep(-0.55, 0.65, d.y)) + uPool * exp2((dot(d, uPoolD.xyz) - 1.0) * uPoolD.w); if (uWoodK > 0.0) c = mix(c, fxWood(d) * uWoodL, uWoodK); return c; }
`,
  mood: m => [m.wood || 0], tone(W) { FX.u.uWoodK.value = FX.u.uWood.value ? W[11] : 0; },
  // at a cut the fainter of two sets is a hair, some 8 mm, behind the other: the thing both of them show in the same place never blinks
  behind: (set, f) => (f.uOther.value > set.uA.value ? .006 : 0),
  // a thread lets go of the lens's focus point by point, not all in one picture: a whole web let go of it at once
  core: '(0.35 + 0.90 * fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))))',
});
if (typeof module !== 'undefined') module.exports = { FX };
