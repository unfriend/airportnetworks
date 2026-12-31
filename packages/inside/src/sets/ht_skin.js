// The skins of the heart on its way in: texts of shaders that ht_wall.js, ht_pit.js, ht_net.js and ht_chest.js share. The numbers they share are ht_wall.js's.
//   the heart from outside, HEAD and the ways its corners move:
//   uB: squeeze, twist, the upper chambers (how far drawn together, 0 to 1); uOpen: how far the window is still shut (1: shut), 0 wide open; uOld: how much it still looks as the figure's own heart does (sets/organs.js)
//   uNigh: x how far the wall's middle goes with the cells (uFit: from the wall's own frame to where it lies now), y a finer grain
//   uFront: how far before itself, in view units, its depth is counted, while it takes the figure's place
HT.skin = {
  HEAD: `uniform vec4 uNigh; uniform float uOld;
#ifdef attribute
attribute vec4 aNN, aU, aA, aBk, aNo, aShut; attribute vec3 aRest; uniform vec3 uB, uAl; uniform float uOpen, uFront; uniform mat4 uFit;
vec3 htBeat(vec3 p, vec4 u, vec3 a, inout vec3 n) { p += u.xyz * (uB.x / 500.0); float w = -u.w * uB.y / 1000.0, c = cos(w), s = sin(w); mat2 T = mat2(c, s, -s, c); p.xy = T * p.xy; n.xy = T * n.xy; return p + a * (uB.z / 1000.0); }
vec4 htFront(vec4 a, vec4 b) { a.z = b.z / b.w * a.w; return a; }
#endif
`,
  CUT: `n = normalize(aNo.xyz); p = htBeat(p, aU, vec3(0.0), n) + aShut.xyz * (uOpen / 1000.0); vBake.xy = aBk.xy; { float w9 = uNigh.x * (1.0 - smoothstep(9.0, 19.0, length(aRest.xy))); if (w9 > 0.0) p = mix(p, (uFit * vec4(aRest, 1.0)).xyz, w9); }`,
  //   LOOK: where a place of the heart's front (wall frame, mm) lies in the one picture of it (models/ht_pit.py, look): seen from inside the heart, the way to the window straight ahead, twice as fine there as on the whole
  look: L => { const v = a => `vec3(${a.map(x => x.toFixed(5)).join(', ')})`; return `vec2 htLook(vec3 r) { vec3 d = normalize(r - ${v(L.from)}); float s = acos(clamp(dot(d, ${v(L.ahead)}), -1.0, 1.0)) * ${(1 / L.wide).toFixed(6)}; vec2 q = vec2(dot(d, ${v(L.ex)}), dot(d, ${v(L.ey)})); return 0.5 + q * (${(.5 * (1 + L.fine)).toFixed(4)} * s / ((1.0 + ${L.fine.toFixed(4)} * s) * max(length(q), 1e-5))); }\n`; },
  SIDE: '{ float e9 = smoothstep(0.04, 0.62, dot(m.n, V)) * smoothstep(0.04, 0.50, dot(normalize(vN), V)); m.rough = mix(0.86, m.rough, e9); float g9_ = dot(normalize(vN), V); m.open *= (0.45 + 0.55 * smoothstep(-0.12, 0.40, dot(m.n, V))) * (0.30 + 0.70 * smoothstep(0.02, 0.50, g9_)); m.emi += m.col * vec3(0.20, 0.05, 0.03) * (1.0 - smoothstep(0.02, 0.45, g9_)); }',     // (seen from its side it mirrors no sky: that was ice on the flesh)
  front: (m, k = '1.0') => { const end = 'gl_Position = on > 0.5 ? fxClip(vP)', s = m.vertexShader.replace(end, `gl_Position = on > 0.5 ? htFront(fxClip(vP), fxClip(vP + uFront * (${k}) * normalize(eye - vP)))`); if (s === m.vertexShader) throw new Error('HT.skin.front'); m.vertexShader = s; return m; },
  // the net from straight above, its own light on it (models/ht_net.py): one piece, turned over at its rims, so that it goes on for ever. p: the wall's own x and y, mm
  //   TONE: how strands a tenth of a millimetre or two across differ from each other, between brick and wine, light and dark; the same on the wall's floor and on the cells that rise out of it. Our own strand is left as it is
  TONE: 'vec3 htTone(vec2 p) { vec4 a = textureLod(uTile, p * vec2(0.040, 0.310) + 0.37, 1.5), b = textureLod(uTile, p * vec2(0.017, 0.140) + 0.11, 1.5); float l = clamp(0.5 + 1.05 * (a.a - 0.5) + 0.75 * (b.g - 0.5), 0.0, 1.0); return mix(vec3(1.0), (0.66 + 0.66 * l) * mix(vec3(0.90, 0.86, 1.10), vec3(1.10, 1.02, 0.92), clamp(0.5 + 1.4 * (b.b - 0.5) + 0.6 * (l - 0.5), 0.0, 1.0)), smoothstep(0.08, 0.30, abs(p.y) + 0.15 * max(abs(p.x) - 0.6, 0.0))); }\n',
  //   MARK: what the lamp picks out, one thing at a time as the view narrows: our own bundle (x), in it our own strand (y); what lies beside it stands in half shade. p: the wall's own x and y, mm
  MARK: 'float htMark(vec2 p, vec2 k) { float s = p.y - 0.0194 * sin(p.x * 5.68), b = 1.0 - smoothstep(0.72, 1.30, abs(p.y)), t = 1.0 - smoothstep(0.070, 0.190, abs(s)); return mix(1.0, mix(0.50, 1.16, b), k.x) * mix(1.0, mix(0.54, 1.18, t * (1.0 - smoothstep(0.7, 1.6, abs(p.x)))), k.y); }\n',
  //   WALL: the light on the wall's meat, a pixel: c what it is made of (HT.skin.DEEP: with the shade in its own clefts), amb the light all round as a corner has it, sun how much of the lamp gets there, wet how much of the sky it mirrors
  WALL: 'vec3 htWall(vec3 c, vec3 N, vec3 V, vec3 amb, float sun, float wet) { const vec3 W = 0.24 * vec3(1.0, 0.45, 0.3); float nv = clamp(dot(N, V), 0.0, 1.0), e1 = 1.0 - nv, e2 = e1 * e1; vec3 o = c * (uKeyC * clamp((vec3(dot(N, uKey)) + W) / (1.0 + W), 0.0, 1.0) * (sun * uGain.x * 1.30) + amb * vec3(1.08, 0.88, 0.80)); return (o + textureLod(uEnv, 2.0 * nv * N - V, 3.0).rgb * vec3(1.0, 0.72, 0.62) * ((0.036 + 0.05 * e2 * e2 * e1) * wet * uGain.z)) * uGain.w; }\n',
  //   DEEP: the net's picture as it is made of (no light in it but the shade of its clefts)
  DEEP: 'vec3 htDeep(vec2 p, float k) { const vec2 T = HT_TILE; vec2 h = p * T; vec3 c = texture2D(tDeep, h + 0.5, k).rgb; return c * c; }\n',     // (k: a little softer than the picture asks for, while its finest seams would only glitter)
  //   the cells, seen from .6 mm down to 20 um:
  //   STEPS and DARK the discs where one cell ends and the next begins: a dark band right across, about 1 um thick, that runs in steps, each some 2.4 um broad and one or two stripes long
  //   BANDS          the stripes, one every sarcomere, in register across the whole cell: dark, pale, and in the middle of the pale a fine dark line
  //   SEEN           the nucleus lies in the middle of the cell, under its skin and its outermost stripes: a faint oval, soft at its edge, a little darker and bluer
  //   FINE           a fine vessel: an even, thin, clear wall, a little paler towards its edges, and under it a few red cells in single file, one here, two there, with long gaps
  STEPS: `float b9 = mix(3.4, 2.4, vHero.w), s9 = (vT.z * mix(12.0, 9.0, vHero.w) + 0.35 * (k.b - 0.5)) / b9, i9 = floor(s9), f9 = s9 - i9, k9 = floor((vX.x + vX.y) * 55.0 + 0.5) * 0.731; vec3 o9 = (2.0 * floor(vec3(fract(sin((i9 - 1.0) * 12.9898 + k9) * 43758.5453), fract(sin(i9 * 12.9898 + k9) * 43758.5453), fract(sin((i9 + 1.0) * 12.9898 + k9) * 43758.5453)) * 2.99) - 2.0) * mix(1.7, 1.0, vHero.w);     // (o9: how far, um, this step of the disc and its two neighbours lie from the disc's middle)
    float dd = vS.y + o9.y, near9 = f9 < 0.5 ? o9.x : o9.z, away = (f9 < 0.5 ? f9 : 1.0 - f9) * b9, lo9 = min(near9, o9.y), hi9 = max(near9, o9.y), run9 = max(max(-vS.y - hi9, vS.y + lo9), 0.0), side9 = step(0.0, dd * vX.z), tone = mix(vX.y, vX.x, side9), w0 = 0.44 + 0.70 * far; dd = sign(dd) * min(abs(dd), length(vec2(away, run9))); bar = 1.0 - smoothstep(w0 * mix(1.0, 0.6, far), w0 * mix(1.5, 2.1, far) + 1.6 * aa, abs(dd));`,
  BANDS: 'c = mix(vec3(0.420, 0.180, 0.180), vec3(0.180, 0.021, 0.021), dark) * ((1.0 - 0.52 * z) * mix(1.0, k.g * 1.4, 0.30) * tone);',
  SEEN: 'c = mix(c, mix(vec3(0.150, 0.066, 0.150), vec3(0.560, 0.330, 0.330), far) * ((0.75 + 0.40 * k.g) * tone), nu * mix(0.52, 0.80, far));',
  DARK: 'c = mix(c, mix(vec3(0.040, 0.006, 0.009), vec3(0.082, 0.013, 0.015), far), bar * mix(0.90, 0.84, far));',
  FINE: `float lat = sqrt(max(1.0 - dot(N, V) * dot(N, V), 0.0)), h9 = fract(sin(i * 12.9898) * 43758.5453), u9 = (q - i - 0.5) * 2.0 + 0.40 * lat * lat, R9 = h9 < 0.52 ? 9.0 : u9 * u9 * 1.9 + lat * lat * 1.55, on9 = 1.0 - smoothstep(0.55 - 2.0 * aa, 1.05 + 2.0 * aa, R9);     // (R9: under 1 in a red cell; every other place is empty)
    c = mix(vec3(0.330, 0.135, 0.108), vec3(0.440, 0.235, 0.190), smoothstep(0.55, 1.0, lat)) * (0.94 + 0.12 * k.g); c = mix(c, vec3(0.300, 0.036, 0.030), on9 * 0.62); n = N;`,
};
