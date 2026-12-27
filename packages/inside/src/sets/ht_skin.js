// The skins of the heart's cells and of the fine vessels between them, seen from 0.5 mm down to 20 um: pieces of the giver's shader (packages/muscle, heart.js, `cells`) and what stands in their place (sets/ht_wall.js puts them in).
//   STEPS and DARK9 the discs where one cell ends and the next begins: a dark band right across, about 1 um thick, that runs in steps, each some 2.4 um broad and one or two stripes long (the giver's is a wavy line)
//   BANDS           the stripes, one every sarcomere, in register across the whole cell: dark, pale, and in the middle of the pale a fine dark line
//   SEEN            the nucleus lies in the middle of the cell: a pale swelling, a little cooler, and the bands go on over it
//   FINE            a fine vessel: a thin, pale wall, thicker where one of its own nuclei lies, and in it red cells in single file, pressed to caps, with gaps
HT.skin = {
  STEPS: `float s9 = (vT.z * 9.0 + 0.35 * (k.b - 0.5)) / 2.4, i9 = floor(s9), f9 = s9 - i9, k9 = floor((vX.x + vX.y) * 55.0 + 0.5) * 0.731; vec3 o9 = 2.0 * floor(vec3(fract(sin((i9 - 1.0) * 12.9898 + k9) * 43758.5453), fract(sin(i9 * 12.9898 + k9) * 43758.5453), fract(sin((i9 + 1.0) * 12.9898 + k9) * 43758.5453)) * 2.99) - 2.0;     // (o9: how far, um, this step of the disc and its two neighbours lie from the disc's middle)
    float dd = vS.y + o9.y, near9 = f9 < 0.5 ? o9.x : o9.z, away = (f9 < 0.5 ? f9 : 1.0 - f9) * 2.4, lo9 = min(near9, o9.y), hi9 = max(near9, o9.y), run9 = max(max(-vS.y - hi9, vS.y + lo9), 0.0), tone = dd * vX.z >= 0.0 ? vX.x : vX.y; dd = sign(dd) * min(abs(dd), length(vec2(away, run9))); bar = 1.0 - smoothstep(0.42, 0.62 + 1.6 * aa, abs(dd));`,
  BANDS: 'c = mix(vec3(0.470, 0.150, 0.112), vec3(0.180, 0.021, 0.021), dark) * ((1.0 - 0.52 * z) * mix(1.0, k.g * 1.4, 0.45) * tone);',
  SEEN: 'c = mix(c, vec3(0.345, 0.135, 0.165) * ((0.7 + 0.45 * k.g) * tone), nu * 0.62);',
  DARK9: 'c = mix(c, vec3(0.040, 0.006, 0.009), bar * 0.90);',
  FINE: `float lat = sqrt(max(1.0 - dot(N, V) * dot(N, V), 0.0)), h9 = fract(i * 0.618 + 0.3), u9 = (q - i - 0.5) * 2.0 + 0.55 * lat * lat, R9 = h9 < 0.14 ? 9.0 : u9 * u9 / (w * w) + lat * lat * 1.45, on9 = 1.0 - smoothstep(0.78 - 2.0 * aa, 1.0 + 2.0 * aa, R9);     // (R9: under 1 in a red cell; every seventh place is empty)
    float a9 = (fract(vS.x / 57.0 + 0.4) - 0.5) * 57.0, w9 = 1.0 - smoothstep(0.55, 1.0, a9 * a9 / 30.0 + (N.y - 0.55) * (N.y - 0.55) / 0.16); r = on9; c = mix(vec3(0.270, 0.105, 0.082), vec3(0.400, 0.205, 0.165), smoothstep(0.70, 1.0, lat)); c = mix(c, vec3(0.300, 0.016, 0.016) * (0.62 + 0.45 * R9), on9 * 0.94); c = mix(c, vec3(0.300, 0.140, 0.170), 0.75 * w9) * -vS.w; n = N + vec3(0.30 * a9 / 5.0 * w9 + 0.20 * u9 * on9, 0.0, 0.0);`,
};
