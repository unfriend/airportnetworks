// The skins of the heart on its way in: texts of shaders that ht_wall.js, ht_pit.js, ht_net.js and ht_chest.js share. The numbers they share are ht_wall.js's.
//   the heart from outside, HEAD and the ways its corners move:
//   uB: squeeze, twist, the upper chambers (how far drawn together, 0 to 1); uOpen: how far the window is still shut (1: shut), 0 wide open; uOld: how much it still looks as the figure's own heart does (sets/organs.js)
//   uNigh: x how far the wall's middle goes with the cells (uFit: from the wall's own frame to where it lies now), y a finer grain, z the picture of the net on the middle floor, w the bundles in that picture gone
//   uFront: how far before itself, in view units, its depth is counted, while it takes the figure's place
HT.skin = {
  HEAD: `uniform vec4 uNigh; uniform float uOld;
#ifdef attribute
attribute vec4 aNN, aU, aA, aBk, aNo, aShut; attribute vec3 aRest; uniform vec3 uB, uAl; uniform float uOpen, uFront; uniform mat4 uFit;
vec3 htBeat(vec3 p, vec4 u, vec3 a, inout vec3 n) { p += u.xyz * (uB.x / 500.0); float w = -u.w * uB.y / 1000.0, c = cos(w), s = sin(w); mat2 T = mat2(c, s, -s, c); p.xy = T * p.xy; n.xy = T * n.xy; return p + a * (uB.z / 1000.0); }
vec4 htFront(vec4 a, vec4 b) { a.z = b.z / b.w * a.w; return a; }
#endif
`,
  CUT: `n = normalize(aNo.xyz); p = htBeat(p, aU, vec3(0.0), n) + aShut.xyz * (uOpen / 1000.0); vRest = aRest; vBake.xy = aBk.xy; { float w9 = uNigh.x * (1.0 - smoothstep(9.0, 19.0, length(aRest.xy))); if (w9 > 0.0) p = mix(p, (uFit * vec4(aRest - vec3(0.0, 0.0, 0.16 * smoothstep(0.5, 1.0, uNigh.w) * smoothstep(-2.4, -2.55, aRest.z)), 1.0)).xyz, w9); }`,     // (the last: the middle floor sinks a hair's breadth under the cells that come)
  SIDE: '{ float e9 = smoothstep(0.04, 0.62, dot(m.n, V)) * smoothstep(0.04, 0.50, dot(normalize(vN), V)); m.rough = mix(0.86, m.rough, e9); float g9_ = dot(normalize(vN), V); m.open *= (0.45 + 0.55 * smoothstep(-0.12, 0.40, dot(m.n, V))) * (0.30 + 0.70 * smoothstep(0.02, 0.50, g9_)); m.emi += m.col * vec3(0.20, 0.05, 0.03) * (1.0 - smoothstep(0.02, 0.45, g9_)); }',     // (seen from its side it mirrors no sky: that was ice on the flesh)
  front: m => { const end = 'gl_Position = on > 0.5 ? fxClip(vP)', s = m.vertexShader.replace(end, 'gl_Position = on > 0.5 ? htFront(fxClip(vP), fxClip(vP + uFront * normalize(eye - vP)))'); if (s === m.vertexShader) throw new Error('HT.skin.front'); m.vertexShader = s; return m; },
  // the net from straight above, its own light on it (models/ht_net.py): one piece, turned over at its rims, so that it goes on for ever. p: the wall's own x and y, mm
  //   uDim: from further off its clefts are only a little darker than the rest, so that no eye counts the pieces
  //   TONE: how bundles a millimetre or so across differ from each other, between brick and wine, light and dark; the same on the wall's floor and on the cells that rise out of it. Our own cell lies where nothing is changed
  TONE: 'vec3 htTone(vec2 p) { vec4 a = textureLod(uTile, p * vec2(0.055, 0.170) + 0.37, 1.5), b = textureLod(uTile, p * vec2(0.021, 0.260) + 0.11, 1.5); float l = clamp(0.5 + 1.25 * (a.a - 0.5) + 0.95 * (b.g - 0.5), 0.0, 1.0); return mix(vec3(1.0), (0.52 + 0.92 * l) * mix(vec3(0.84, 0.80, 1.16), vec3(1.12, 1.03, 0.90), clamp(0.5 + 1.6 * (b.b - 0.5) + 0.7 * (l - 0.5), 0.0, 1.0)), smoothstep(0.10, 0.60, length(p))); }\n',
  DEEP: 'uniform float uDim; vec3 htDeep(vec2 p, float k) { const vec2 T = HT_TILE; vec2 h = p * T + 0.5, e = abs(fract(h + 0.5) - 0.5) / T; vec3 c = texture2D(tDeep, h).rgb; float o = 1.0 - smoothstep(0.05, 0.19, length(e * vec2(0.62, 1.0))); if (o > 0.0) c = mix(c, texture2D(tDeep, h * 0.96 + vec2(0.37, 0.31)).rgb, o); c *= c; c.gb = mix(c.gb, min(c.gb, c.r * vec2(0.29, 0.34)), uDim); return c * mix(vec3(1.0), vec3(1.07, 0.84, 0.82), uDim) * ((1.0 + uDim * (clamp(HT_MEAN / max(dot(c, vec3(0.60, 0.25, 0.15)), 0.01), 1.0, 6.0) - 1.0)) * k); }\n',
  //   the cells, seen from .6 mm down to 20 um:
  //   STEPS and DARK the discs where one cell ends and the next begins: a dark band right across, about 1 um thick, that runs in steps, each some 2.4 um broad and one or two stripes long
  //   BANDS          the stripes, one every sarcomere, in register across the whole cell: dark, pale, and in the middle of the pale a fine dark line
  //   SEEN           the nucleus lies in the middle of the cell: a pale swelling, a little cooler, and the bands go on over it
  //   FINE           a fine vessel: a thin, pale wall, thicker where one of its own nuclei lies, and in it red cells in single file, pressed to caps, with gaps
  STEPS: `float s9 = (vT.z * 9.0 + 0.35 * (k.b - 0.5)) / 2.4, i9 = floor(s9), f9 = s9 - i9, k9 = floor((vX.x + vX.y) * 55.0 + 0.5) * 0.731; vec3 o9 = 2.0 * floor(vec3(fract(sin((i9 - 1.0) * 12.9898 + k9) * 43758.5453), fract(sin(i9 * 12.9898 + k9) * 43758.5453), fract(sin((i9 + 1.0) * 12.9898 + k9) * 43758.5453)) * 2.99) - 2.0;     // (o9: how far, um, this step of the disc and its two neighbours lie from the disc's middle)
    float dd = vS.y + o9.y, near9 = f9 < 0.5 ? o9.x : o9.z, away = (f9 < 0.5 ? f9 : 1.0 - f9) * 2.4, lo9 = min(near9, o9.y), hi9 = max(near9, o9.y), run9 = max(max(-vS.y - hi9, vS.y + lo9), 0.0), side9 = step(0.0, dd * vX.z), tone = mix(vX.y, vX.x, side9); dd = sign(dd) * min(abs(dd), length(vec2(away, run9))); bar = 1.0 - smoothstep(0.42, 0.62 + 1.6 * aa, abs(dd));`,
  BANDS: 'c = mix(vec3(0.420, 0.180, 0.180), vec3(0.180, 0.021, 0.021), dark) * ((1.0 - 0.52 * z) * mix(1.0, k.g * 1.4, 0.45) * tone);',
  SEEN: 'c = mix(c, vec3(0.175, 0.125, 0.270) * ((0.7 + 0.45 * k.g) * tone), nu * 0.70);',
  DARK: 'c = mix(c, vec3(0.040, 0.006, 0.009), bar * 0.90);',
  FINE: `float lat = sqrt(max(1.0 - dot(N, V) * dot(N, V), 0.0)), h9 = fract(i * 0.618 + 0.3), u9 = (q - i - 0.5) * 2.0 + 0.55 * lat * lat, R9 = h9 < 0.14 ? 9.0 : u9 * u9 / (w * w) + lat * lat * 1.45, on9 = 1.0 - smoothstep(0.78 - 2.0 * aa, 1.0 + 2.0 * aa, R9);     // (R9: under 1 in a red cell; every seventh place is empty)
    float a9 = (fract(vS.x / 57.0 + 0.4) - 0.5) * 57.0, w9 = 1.0 - smoothstep(0.55, 1.0, a9 * a9 / 30.0 + (N.y - 0.55) * (N.y - 0.55) / 0.16); c = mix(vec3(0.270, 0.105, 0.082), vec3(0.400, 0.205, 0.165), smoothstep(0.70, 1.0, lat)); c = mix(c, vec3(0.300, 0.016, 0.016) * (0.62 + 0.45 * R9), on9 * 0.94); c = mix(c, vec3(0.300, 0.140, 0.170), 0.75 * w9); n = N + vec3(0.30 * a9 / 5.0 * w9 + 0.20 * u9 * on9, 0.0, 0.0);`,
};
