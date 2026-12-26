// The arrivals hall (notes/hall.md): a white house on the Prater meadow, two low round plinths in it. Metres, the origin on the floor between the plinths, x right, y up, z to you.
// hall_glass 0 the clinic in evening sun, 1 the reading room; hall_roof 0 to 1 the roof light slides open; plinth_w, plinth_m how far each plinth is turned (degrees); plinth_up how high they stand (metres)
const HALL = {
  // whoever stands on the plinths, as soft round pieces for the floor's mirror and for their shade: [ax, ay, az, radius there, bx, by, bz, radius there], metres about the plinth's middle, feet at 0
  who: { w: [[0, 1.545, .015, .095, 0, 1.50, .01, .085], [0, 1.40, -.01, .052, 0, 1.30, -.015, .14], [0, 1.26, -.01, .135, 0, 1.03, 0, .115], [0, .95, 0, .145, 0, .84, -.01, .150], [-.085, .80, 0, .085, -.085, .47, .01, .055], [.085, .80, 0, .085, .085, .47, .01, .055], [-.085, .45, 0, .052, -.09, .07, -.02, .036], [.085, .45, 0, .052, .09, .07, -.02, .036], [-.205, 1.30, -.02, .045, -.27, .78, .04, .030], [.205, 1.30, -.02, .045, .27, .78, .04, .030]] },
  // what the board shows, until the story gives its own (SETS.hall.board = rows): [group, name, real size, how deep the way goes]
  title: 'Arrivals', groups: ['All the way down', 'Part of the way', 'Seen close'],
  rows: [[0, 'Liver', '25 cm', ''], [0, 'Nose', '5 cm', ''], [0, 'Brain', '17 cm', ''], [0, 'Heart', '12 cm', ''], [0, 'Muscle and nerve', '30 cm', ''], [1, 'Ovary', '3 cm', ''], [1, 'Bowel', '1.5 m', ''], [1, 'Lung', '25 cm', ''], [1, 'Blood', '5 l', ''], [1, 'Skin', '2 m²', ''], [2, 'Kidneys', '11 cm'], [2, 'Stomach', '25 cm'], [2, 'Pancreas', '15 cm'], [2, 'Spleen', '11 cm'], [2, 'Bladder', '10 cm'], [2, 'Eyes', '24 mm']],
};
HALL.who.m = HALL.who.w.map(c => c.map((v, i) => v * 1.094 * (i % 4 === 0 ? 1.05 : 1)));
SETS.hall = function (K) {
  const { THREE } = K, set = K.newSet('hall'), f = FX.of(set), L = TRIP.level(set, SETS.hall.world), G = L.g; f.fog(1e6, 1e-6);
  const { sin, cos, max, min, abs, PI } = Math, sm = (a, b, x) => { x = (x - a) / (b - a); x = x < 0 ? 0 : x > 1 ? 1 : x; return x * x * (3 - 2 * x); };
  const M = MODELS.meta('hall'), pic = (n, o) => ({ value: MODELS.tex('hall', n, o) }), fx = v => v.toFixed(5), rect = r => 'vec4(' + r.map(fx).join(', ') + ')';
  // -- the light worked out ahead (models/hall-place.py): four lamps in one picture, S D C N
  const light = (() => { const n = M.light.size, a = MODELS.arr('hall', 'light'), d = new Uint8Array(4 * n * n), q = new Uint8Array(n * n); for (let c = 0; c < 4; c++) { q.set(a.subarray(c * n * n, (c + 1) * n * n)); for (let y = 0; y < n; y++) for (let x = 0, i = y * n; x < n; x++, i++) { const v = (q[i] + (x ? q[i - 1] - (y ? q[i - n - 1] : 0) : 0) + (y ? q[i - n] : 0)) & 255; q[i] = v; d[4 * i + c] = v; } } const t = new THREE.DataTexture(d, n, n, THREE.RGBAFormat); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; return t; })();
  // -- the board: what it says is drawn once, and again when the story changes it
  const BD = M.board, cv = document.createElement('canvas'); cv.width = 1024; cv.height = 1128; const bt = new THREE.CanvasTexture(cv); bt.anisotropy = 8; bt.generateMipmaps = true; bt.minFilter = THREE.LinearMipmapLinearFilter; const CLOCK = { x: [750, 804, 878, 932], y: 36, w: 50, h: 62 }; let shown = null;
  const paint = rows => {
    shown = rows; const c = cv.getContext('2d'), F = (px, b) => `${b ? 700 : 400} ${px}px B612, sans-serif`, ink = '#ece6d8', dim = '#8f8c86'; c.fillStyle = '#17181a'; c.fillRect(0, 0, 1024, 1128); c.textBaseline = 'alphabetic';
    const flap = (x, y, w, h) => { const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#2a2b2e'); g.addColorStop(.49, '#232427'); g.addColorStop(.5, '#08080a'); g.addColorStop(.53, '#313236'); g.addColorStop(1, '#25262a'); c.fillStyle = g; c.fillRect(x, y, w, h); }, cut = (x, y, w, h) => { c.fillStyle = 'rgba(8,8,9,.6)'; c.fillRect(x, y + h / 2 - .7, w, 1.4); };
    const say = (s, x, y, px, b, col, al, wide) => { c.font = F(px, b); c.fillStyle = col; c.textAlign = al || 'left'; c.fillText(s, x, y, wide); };
    // (how far a way goes, as a sign: an arrow to the ground, a shorter one, a ring for what is only seen close)
    const sign = (g, x, y, h) => { c.strokeStyle = c.fillStyle = '#e2ad58'; c.lineWidth = h * .11; c.beginPath(); if (g === 2) { c.arc(x, y, h * .20, 0, 7); c.stroke(); return; } const a = h * (g ? .20 : .33); c.moveTo(x, y - a); c.lineTo(x, y + a * .6); c.stroke(); c.beginPath(); c.moveTo(x - h * .16, y + a - h * .20); c.lineTo(x + h * .16, y + a - h * .20); c.lineTo(x, y + a); c.fill(); if (!g) { c.fillRect(x - h * .20, y + a + h * .04, h * .40, h * .07); } };
    const put = (r, x, y, w, h, px) => { const s = w * (w > 600 ? .25 : .30); flap(x, y, w - s - 6, h); flap(x + w - s, y, s, h); sign(r[0], x + h * .48, y + h / 2, h); say(r[1], x + h * .92, y + h * .5 + px * .36, px, 0, ink, 'left', w - s - h - 12); if (r[3]) say(r[3], x + w - s - 22, y + h * .5 + px * .30, px * .62, 0, dim, 'right'); say(r[2], x + w - 14, y + h * .5 + px * .36, px, 0, ink, 'right', s - 22); cut(x, y, w - s - 6, h); cut(x + w - s, y, s, h); };
    const by = g => rows.filter(r => r[0] === g), head = (g, x, y) => say(HALL.groups[g], x, y, 30, 1, '#a9a59c');
    say(HALL.title, 36, 90, 70, 1, ink); for (const [i, d] of [[0, '1'], [1, '8'], [2, ''], [3, '']]) { const x = CLOCK.x[i]; flap(x, CLOCK.y, CLOCK.w, CLOCK.h); if (d) { say(d, x + CLOCK.w / 2, CLOCK.y + 49, 50, 1, ink, 'center'); cut(x, CLOCK.y, CLOCK.w, CLOCK.h); } } c.fillStyle = ink; c.fillRect(CLOCK.x[2] - 15, 54, 7, 7); c.fillRect(CLOCK.x[2] - 15, 74, 7, 7);
    head(0, 36, 160); by(0).forEach((r, i) => put(r, 36, 175 + 76 * i, 952, 70, 53)); const y1 = 175 + 76 * by(0).length + 46; head(1, 36, y1); by(1).forEach((r, i) => put(r, 36, y1 + 15 + 61 * i, 470, 56, 38)); head(2, 518, y1); by(2).forEach((r, i) => put(r, 518, y1 + 15 + 61 * i, 470, 56, 38));
    for (let i = 0; i < 10; i++) { const x = 8 + 56 * i, y = 1064; flap(x, y, CLOCK.w, CLOCK.h); say(String(i), x + CLOCK.w / 2, y + 49, 50, 1, ink, 'center'); }   // (the clock's figures, for its last two flaps)
    bt.needsUpdate = true;
  };
  const own = v => ({ value: v }), U = { uOut: pic('out', { repeat: false }), uBits: pic('bits', { repeat: false }), uAbove: pic('above', { repeat: false }), uMirror: pic('mirror', { repeat: false }), uLeaves: pic('leaves', { repeat: true }), uLight: own(light), uBoard: own(bt), uDim: own(new THREE.Vector4(1, 1, 1, 0)), uDark: own(0), uSpin: own(0), uOpenR: own(0), uUp: own(.06), uTurn: own(new THREE.Vector2()), uCap: own([...HALL.who.w, ...HALL.who.m].flatMap(c => [new THREE.Vector4(...c.slice(0, 4)), new THREE.Vector4(...c.slice(4))])), uFigs: own(1) };
  const NC = HALL.who.w.length, O = M.out, BT = M.bits;
  const HEAD = `flat varying vec3 vEye; varying vec3 vMet, vNo; uniform sampler2D uOut, uBits, uAbove, uMirror, uLeaves, uLight, uBoard; uniform vec4 uDim, uCap[${4 * NC}]; uniform float uDark, uSpin, uOpenR, uUp, uFigs; uniform vec2 uTurn; uniform float uHs;
const vec3 HE = vec3(0.0, 1.45, 2.0), H_SUN = vec3(-0.65219, 0.29237, 0.69939); const float H_S = ${M.scale.toFixed(3)};
vec3 hSq(vec3 c) { return c * c * H_S; }
`, PIC = `
float hNo(vec2 p) { vec2 i = floor(p), f = p - i; f = f * f * (3.0 - 2.0 * f); vec4 k = i.xyxy + vec4(0.0, 0.0, 1.0, 1.0); vec4 q = fract(vec4(k.x * 0.1031 + k.y * 0.11369, k.z * 0.1031 + k.y * 0.11369, k.x * 0.1031 + k.w * 0.11369, k.z * 0.1031 + k.w * 0.11369)); q = fract(q * (q + 33.33) * 17.17); return mix(mix(q.x, q.y, f.x), mix(q.z, q.w, f.x), f.y); }
// the sun through the trees, onto the left wall's glass; the leaves stir
float hLeaf(vec2 zy, float lod) { vec4 r = ${rect(BT.wall)}; vec2 u = clamp(vec2((zy.x + 14.0) / 32.0, 1.0 - zy.y / 7.0), 0.004, 0.996); vec2 w = vec2(sin(uT * 0.83 + zy.x * 1.7), sin(uT * 1.13 + zy.y * 2.3 + zy.x)) * vec2(0.0030, 0.011) + vec2(sin(uT * 0.31), 0.0) * 0.0025; float a = textureLod(uBits, r.xy + clamp(u + w, 0.004, 0.996) * r.zw, lod).g, b = textureLod(uBits, r.xy + clamp(u - w.yx * vec2(0.25, 3.0), 0.004, 0.996) * r.zw, lod).g; return a * b; }
// ... and through the boughs that hang close before it: leaves one can tell apart, two depths of them, each stirring in its own time
float hBough(vec2 zy) { vec2 dx = dFdx(zy) / vec2(9.6, 13.8), dy = dFdy(zy) / vec2(9.6, 13.8); float k = floor((zy.x + 14.0) / 4.0), on = k < 0.5 ? 0.5 : k < 1.5 ? 1.0 : k < 2.5 ? 0.0 : k < 3.5 ? 0.75 : k < 4.5 ? 1.0 : k < 5.5 ? 0.2 : 0.9; if (on < 0.05) return 1.0; float z = zy.x + 2.3 * k; vec2 u = vec2(z / 9.6, (6.9 - zy.y) / 6.9); u.x = mod(k, 2.0) < 0.5 ? u.x : -u.x;
  float w = 0.6 + 0.4 * sin(uT * 0.37 + k); vec2 a = vec2(0.0042, 0.0016) * w * vec2(sin(uT * 1.27 + zy.y * 1.9 + k * 2.0), sin(uT * 1.9 + z * 2.3)), b = vec2(0.0062, 0.0020) * w * vec2(sin(uT * 0.93 + zy.y * 1.3 + k), sin(uT * 1.4 + z * 1.7 + 1.0)); u.y = clamp(u.y, 0.01, 0.99);
  float f = textureGrad(uLeaves, vec2(u.x + a.x, (u.y + a.y) * 0.5), dx, dy).g, g = textureGrad(uLeaves, vec2(u.x + b.x, clamp(u.y + b.y, 0.005, 0.995) * 0.5 + 0.5), dx, dy).g; return 1.0 - on * (1.0 - f * g); }
float hSlot(float z) { return mod(z + 14.0, 4.0); }
// the sun's own light on a point of the hall: a patch's edge is the softer the farther it has come
float hSunny(vec3 p) {
  float t = (-16.12 - p.x) / H_SUN.x, s = 0.0; vec3 q = p + H_SUN * t; float w = 0.006 + 0.0062 * t;
  if (t > 0.0 && q.y < 7.2 && q.z > -14.5 && q.z < 18.2) { float z = hSlot(q.z), a = min(z, 4.0 - z) * (z < 2.6 ? 1.0 : -1.0); s = smoothstep(-w, w, z < 2.6 ? min(z, 1.2 - z) : -(4.0 - z)) * smoothstep(6.9 + w, 6.9 - w, q.y) * hLeaf(q.zy, 0.0); }
  t = (7.2 - p.y) / H_SUN.y; q = p + H_SUN * t; w = 0.0062 * t; vec2 e = 4.0 - abs(q.xz - vec2(0.0, 10.0)); if (min(e.x, e.y) > -0.5) { vec4 r = ${rect(BT.roof)}; vec2 u = clamp((q.xz - vec2(-4.0, 6.0)) / 8.0 + 0.008 * vec2(sin(uT * 0.9), sin(uT * 0.7)), 0.01, 0.99); float g = textureLod(uBits, r.xy + u * r.zw, 0.0).g; s += smoothstep(-w, w, e.x) * smoothstep(-w, w, e.y) * g * g * 1.3; }
  return s; }
const vec3 H_WARM = vec3(1.0, 0.63, 0.33), H_COOL = vec3(0.955, 0.995, 1.05), H_NIGHT = vec3(0.36, 0.58, 1.0);
vec3 hLit(vec4 e) { return e.x * vec3(1.02, 0.77, 0.53) * uDim.x + e.y * vec3(0.76, 0.93, 1.16) * uDim.y + e.z * H_COOL * uDim.z + e.w * H_NIGHT * uDim.w; }
float hSkin(vec2 q) { q = (q - vec2(0.0, 1.5)) / vec2(8.5, 8.0); return 0.34 + 0.66 * exp(-dot(q, q)); }
vec4 hLm(vec2 u) { vec4 c = texture2D(uLight, u); return c * c * H_S; }
// ---- the evening outside: sky and far wood, the wheel, the lawn, the wood's edge, the garden's birches, each at its own distance
float hU(float a) { float s = abs(a), q = s < 38.0 ? s * 14.5 : 551.0 + (s - 38.0) * (a > 0.0 ? 6.6 : 7.2); if (a < 0.0 && s > 80.0) q = 853.4 + (s - 80.0) * 4.4; return clamp((1191.0 + sign(a) * q) / 2048.0, 0.001, 0.999); }
vec2 hCyl(vec3 o, vec3 d, float R) { vec2 q = o.xz - HE.xz; float a = max(dot(d.xz, d.xz), 1e-6), b = dot(q, d.xz), c = dot(q, q) - R * R, t = (-b + sqrt(max(b * b - a * c, 0.0))) / a; vec3 p = o + d * t - HE; return vec2(hU(degrees(atan(p.x, -p.z))), p.y / R); }
vec4 hBand(vec2 b, float u, float f, float lod) { float e = min(0.5 * exp2(lod) / 1024.0, b.y * 0.45); return textureLod(uOut, vec2(u, clamp(b.x + b.y * f, b.x + e, b.x + b.y - e)), lod); }
vec4 hBit(vec4 r, vec2 u, float lod) { if (max(abs(u.x - 0.5), abs(u.y - 0.5)) > 0.5) return vec4(0.0); return textureLod(uBits, r.xy + clamp(u, 0.006, 0.994) * r.zw, lod); }
vec3 hOut(vec3 o, vec3 d, float px, float soft, bool fine) {
  float lod = max(log2(px * 831.0) + soft, soft); vec2 c = hCyl(o, d, 190.0); vec3 col = textureLod(uOut, vec2(c.x, clamp(${fx(O.far[0])} + ${fx(O.far[1])} * (0.40 - c.y) / 0.422, 0.004 + 0.5 * exp2(lod) / 1024.0, ${fx(O.far[0] + O.far[1])} - 0.5 * exp2(lod) / 1024.0)), lod).rgb; col = hSq(col);
  if (fine) {   // the wheel: it turns once in 255 seconds, its cabins hang level
    vec3 w = vec3(-30.57, 34.12, -146.1), n = vec3(-0.2048, 0.0, -0.9788), q = o + d * (dot(w - o, n) / dot(d, n)) - w; vec2 m = vec2(dot(q, vec3(0.9788, 0.0, -0.2048)), q.y); float r = length(m), l2 = max(log2(px * 149.0 / 0.148) + soft, 0.0);
    if (abs(m.x) < 34.0 && m.y > -34.3 && m.y < 34.0) {
      vec4 t = hBit(${rect(BT.tower)}, vec2((m.x + 34.0) / 68.0, (5.0 - m.y) / 39.27), l2); col = mix(col, hSq(t.rgb), t.a);
      float cs = cos(uSpin), sn = sin(uSpin); vec2 k = vec2(cs * m.x + sn * m.y, cs * m.y - sn * m.x); vec4 g = hBit(${rect(BT.ring)}, vec2(k.x, -k.y) / 61.6 + 0.5, l2); col = mix(col, hSq(g.rgb), g.a);
      if (r > 25.5) { float a = atan(k.y, k.x) / 0.4188790, i = floor(a + 0.5); for (int j = -1; j < 2; j++) { float h = (i + float(j)) * 0.4188790 + uSpin; vec2 e = m - 30.48 * vec2(cos(h), sin(h)); vec4 b = hBit(${rect(BT.cabin)}, vec2((e.x + 1.75) / 3.5, (0.25 - e.y) / 4.3), max(l2 - 1.0, 0.0)); col = mix(col, hSq(b.rgb), b.a); } }
    } }
  if (d.y < -0.001) { vec3 p = o + d * ((-0.15 - o.y) / d.y) - HE; float s = 1.6 / max(length(p.xz), 0.1); if (s > 0.0128) { float g = (sqrt(s) - 0.113137) / 0.274161; col = mix(col, hSq(hBand(vec2(${O.ground.map(fx).join(', ')}), hU(degrees(atan(p.x, -p.z))), g, lod).rgb), smoothstep(0.0128, 0.0140, s)); } }
  float near = smoothstep(0.42, 0.36, c.x); c = hCyl(o, d, mix(102.0, 48.0, near)); { float g = (0.245 - c.y) / 0.267; if (g > 0.0 && g < 1.0) { vec4 t = hBand(vec2(${O.wood.map(fx).join(', ')}), c.x, g, lod); col = mix(col, hSq(t.rgb), t.a); } }
  c = hCyl(o, d, 31.0); { float g = (0.50953 - c.y) / 0.57619; if (g > 0.0 && g < 1.0) { vec4 t = hBand(vec2(${O.garden.map(fx).join(', ')}), c.x + 0.0006 * sin(uT * 0.9 + c.y * 9.0) * smoothstep(0.0, 0.3, c.y), g, lod); col = mix(col, hSq(t.rgb), t.a); } }
  return col; }
// the glass goes dark pane by pane, from the middle outwards; what is left of the park is its outline
vec3 hTint(vec3 c, float away) { float k = smoothstep(0.0, 1.0, clamp(uDark * 1.9 - 0.9 * away, 0.0, 1.0)); float y = dot(c, vec3(0.25, 0.6, 0.15)); return mix(c * vec3(0.375, 0.392, 0.375), vec3(0.013, 0.019, 0.030) + y * vec3(0.013, 0.020, 0.034), k); }
float hPanel(vec2 q) { vec2 e = vec2(12.0, 12.0) - abs(q - vec2(0.0, 2.0)), r = abs(q - vec2(0.0, 10.0)) - 4.0; return smoothstep(-0.02, 0.02, min(e.x, e.y)) * smoothstep(-0.02, 0.02, max(r.x, r.y)); }
float hLine(float x, float w, float px) { return clamp((w * 0.5 - abs(x)) / px + 0.5, 0.0, 1.0) * min(1.0, w / px); }
`;
  const FLAPS = `
// the board: its clock's last two flaps fall when a minute is over
vec3 hDigit(float n, vec2 u) { return textureGrad(uBoard, vec2((8.0 + 56.0 * n + u.x) / 1024.0, 1.0 - (1064.0 + u.y) / 1128.0), dFdx(vUv) * vec2(1.0, 0.94), dFdy(vUv) * vec2(1.0, 0.94)).rgb; }
vec3 hBoard(vec2 q) { vec3 t = texture2D(uBoard, vec2(q.x / 1024.0, 1.0 - q.y / 1128.0)).rgb; float y = q.y - 36.0; if (y < 0.0 || y > 62.0 || q.x < 878.0 || q.x > 982.0) return t; bool last = q.x > 931.0; float x = q.x - 878.0 - (last ? 54.0 : 0.0); if (x > 50.0) return t;
  float m = 40.0 + mod(floor(uT / 60.0), 20.0), p = m < 40.5 ? 59.0 : m - 1.0, a = last ? mod(m, 10.0) : floor(m / 10.0), b = last ? mod(p, 10.0) : floor(p / 10.0), f = clamp(fract(uT / 60.0) * 60.0 / 0.5, 0.0, 1.0), h = 31.0, k = y - h; if (uT < 1.0 || a == b) f = 1.0;
  if (k < 0.0) { float c = cos(f * 3.1416); return c > 0.02 && -k < h * c ? hDigit(b, vec2(x, h + k / c)) * (1.0 - 0.5 * f) : hDigit(a, vec2(x, y)); }
  float c = -cos(f * 3.1416); return c > 0.02 && k < h * c ? hDigit(a, vec2(x, h + k / c)) : hDigit(b, vec2(x, y)); }
`;
  const TOEYE = 'vEye = (eye - W[3].xyz) * mat3(W) / dot(W[0].xyz, W[0].xyz);', NOLIGHT = 'm.col = vec3(0.0); m.open = 0.0; m.sun = 0.0; m.rough = 1.0;', add = (g, m, o) => { const e = new THREE.Mesh(g, m); e.frustumCulled = false; if (o) e.renderOrder = o; G.add(e); return e; };
  // ================================================================ the house and what stands in it ==
  const hg = new THREE.BufferGeometry(); for (const [k, w, n] of [['position', 3, true], ['aN', 2, true], ['aCol', 4, true], ['aBake', 4, true], ['aUv', 2, true]]) hg.setAttribute(k, new THREE.BufferAttribute(MODELS.arr('hall', 'hall.' + k), w, n)); hg.setIndex(new THREE.BufferAttribute(MODELS.arr('hall', 'hall.index'), 1)); hg.userData = { box: M.hall.box };
  add(hg, FX.solid(set, { geo: hg, col: '#ffffff', uv: true, near: 1, uniforms: U, head: HEAD + 'varying vec4 vLamp; flat varying float vKind;', fhead: PIC + FLAPS, move: 'vKind = floor(aCol.a * 12.75 + 0.5); if (vKind > 8.5 && vKind < 9.5 || vKind > 10.5) p.x += (aUv.x < 0.5 ? -4.1 : 4.1) * uOpenR; vMet = p; vNo = n; vLamp = aBake * aBake * ' + M.scale.toFixed(3) + ';', last: TOEYE, body: `{
  vec3 D = normalize(vMet - vEye), N = normalize(vNo), c; float px = max(length(fwidth(vMet)), 1e-4); ${NOLIGHT}
  if (vKind < 4.5) {
    vec3 e = hLit(vLamp); float s = uDim.x > 0.001 ? max(dot(N, H_SUN), 0.0) : 0.0; if (s > 0.0) s *= hSunny(vMet + N * 0.02); e += H_WARM * (1.25 * s * uDim.x); c = vCol.rgb * e;
    if (vKind > 0.5 && vKind < 1.5) { vec3 t = hBoard(vec2(vUv.x * 1024.0, (1.0 - vUv.y) * 1060.0)); t *= t; c = t * (0.30 + 0.55 * e) * (1.0 - 0.45 * uDark); }
    else if (vKind > 1.5 && vKind < 2.5) { c = c * 0.45 + mix(vec3(0.40, 0.37, 0.32), vec3(0.62, 0.60, 0.55), smoothstep(0.0, 0.9, vUv.y)) * (0.95 * uDim.z + 0.02 * uDim.w) * (0.80 + 0.20 * sin(3.1416 * vUv.x)); }
    float F = pow(1.0 - max(dot(N, -D), 0.0), 5.0); if (vKind > 3.5) { float rib = abs(fract(vUv.x * 1.4 / 0.028) - 0.5) * 2.0; c *= 1.0 - (0.30 * smoothstep(0.55, 1.0, rib) - 0.10 * smoothstep(0.45, 0.0, rib)) * smoothstep(0.012, 0.003, px); c *= 1.0 - 0.7 * hLine((vUv.y - 0.5) * 0.6, 0.006, px); c += e * 0.10 * pow(max(N.y, 0.0), 3.0); } c += e * (0.03 + 0.22 * F) * (vKind > 0.5 && vKind < 1.5 ? 0.12 : vKind > 1.5 ? 1.0 : 0.6);
  } else if (vKind < 5.5) {   // white panels, 2 m wide, a gap's thin shadow between them, one level joint; a gap along the floor, out of which the night's line shines
    float a = abs(N.x) > 0.5 ? vMet.z : vMet.x; float j = max(hLine(mod(a + 1.0, 2.0) - 1.0, 0.014, px), hLine(vMet.y - 2.72, 0.014, px)), k = floor((a + 32.0) * 0.5) + 17.0 * step(2.72, vMet.y); c = vCol.rgb * hLit(hLm(vUv)); c *= 0.985 + 0.03 * fract(sin(k * 12.9898) * 43758.5453); float s = max(dot(N, H_SUN), 0.0); if (s > 0.0 && uDim.x > 0.001) c += vCol.rgb * H_WARM * (1.25 * s * uDim.x * hSunny(vMet));
    c *= 1.0 - 0.62 * j; float g = smoothstep(px, -px, vMet.y - 0.045); c = mix(c, c * 0.16 + H_NIGHT * 1.1 * uDim.w, g); c *= 1.0 - 0.10 * exp(-vMet.y * 14.0) * (1.0 - uDim.w);
  } else if (vKind < 6.5) {   // the ceiling: a lit skin in a grid of fine profiles, a plain white border round it
    vec2 q = vMet.xz; float on = hPanel(q), dim = uDim.z; vec2 g = abs(mod(q + 2.0, 4.0) - 2.0); float j = max(hLine(g.x, 0.03, px), hLine(g.y, 0.03, px)); vec2 w = (q - vec2(0.0, 2.0)) / 12.0; c = vCol.rgb * hLit(hLm(vUv)); vec2 b = 1.0 - g / 2.0; float glow = 0.90 + 0.10 * (1.0 - pow(max(1.0 - g.x / 2.0, 1.0 - g.y / 2.0), 6.0)); c = mix(c, H_COOL * (hSkin(q) * glow * dim) * (1.0 - 0.32 * j) + c * 0.25, on);
    vec2 e = abs(vec2(12.0, 12.0) - abs(q - vec2(0.0, 2.0))); vec2 ins = step(abs(q - vec2(0.0, 2.0)), vec2(12.06)); float rim = max(hLine(e.x, 0.05, px) * ins.y, hLine(e.y, 0.05, px) * ins.x); c *= 1.0 - 0.45 * rim;
  } else if (vKind < 9.5) {   // the house from outside, and the roof light's frames
    float s = max(dot(N, H_SUN), 0.0); c = vCol.rgb * (vec3(1.0, 0.74, 0.47) * 2.0 * s + vec3(0.30, 0.36, 0.46) * (0.62 + 0.38 * N.y)); if (vKind > 7.5 && vKind < 8.5) { vec2 g = abs(mod(vMet.xz + 2.0, 4.0) - 2.0); c *= 1.0 - 0.16 * max(hLine(g.x, 0.05, px), 0.0); c *= 0.95 + 0.08 * hNo(vMet.xz * 0.7) + 0.04 * hNo(vMet.xz * 4.0); }
    if (vKind > 8.5) { vec3 e = vCol.rgb * hLit(vLamp); c = N.y < -0.5 ? e : vEye.y < 7.0 ? mix(e, c, 0.5) : c; }
  } else if (vKind < 10.5) { vec2 u = (vMet.xz + 70.0) / 140.0; c = hSq(texture2D(uAbove, u).rgb); fxCov *= smoothstep(69.0, 48.0, length(vMet.xz)); }
  else { vec3 R = reflect(D, N); c = mix(vec3(0.050, 0.075, 0.095), vec3(0.42, 0.50, 0.60), 0.25 + 0.6 * pow(1.0 - max(dot(N, -D), 0.0), 3.0)); c += vec3(0.20, 0.19, 0.17) * uDim.z * max(-D.y, 0.0); }
  m.emi = c; }` }));
  // ================================================================ the floor ==
  const flat = (x0, x1, z0, z1, y) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([x0, y, z1, x1, y, z1, x1, y, z0, x0, y, z0], 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute([0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); return g; };
  const FIGS = `
// who stands on the plinths, in the floor's mirror and in their own shade: soft round pieces, turned with the plinth
vec2 hSeg(vec3 o, vec3 d, vec4 a, vec4 b, float blur) { vec3 u = b.xyz - a.xyz, w = o - a.xyz; float uu = dot(u, u), ud = dot(u, d), wu = dot(w, u), wd = dot(w, d), k = uu - ud * ud, s = clamp((wu - ud * wd) / max(k, 1e-5), 0.0, 1.0), t = max(dot(a.xyz + u * s - o, d), 0.0); float e = length(o + d * t - a.xyz - u * s), r = mix(a.w, b.w, s), w2 = blur * t + 0.004; return vec2(smoothstep(r + w2, r - w2, e), t); }
vec3 hIn(vec3 p, int i) { p.x -= i == 0 ? -0.55 : 0.55; p.y -= uUp; float a = radians(i == 0 ? uTurn.x : uTurn.y), c = cos(a), s = sin(a); return vec3(c * p.x - s * p.z, p.y, s * p.x + c * p.z); }
vec3 hTurnD(vec3 d, int i) { float a = radians(i == 0 ? uTurn.x : uTurn.y), c = cos(a), s = sin(a); return vec3(c * d.x - s * d.z, d.y, s * d.x + c * d.z); }
// what stands round the floor, as it gives it back: the front's evening, the left wall's glass, the white walls
vec3 hSide(vec3 p, vec3 R, float t, bool ends, float bl) {
  vec3 h = p + R * t, b;
  if (ends && R.z < 0.0) { vec2 m = hCyl(p, R, 90.0); b = hTint(hSq(texture2D(uMirror, vec2(m.x, 1.0 - m.y / 0.36)).rgb), abs(h.x) / 16.0); b = mix(b, vec3(0.24, 0.23, 0.22) * (0.1 + 0.9 * uDim.y), smoothstep(-0.25, 0.25, h.y + R.y * 2.4 / max(-R.z, 0.02) - 6.9)); float e = abs(mod(h.x, 4.0) - 2.0), w = 0.08; b = mix(b, vec3(0.42) * uDim.z + 0.015, clamp(w / (w + bl * 0.55), 0.0, 1.0) * exp(-pow(max(e - w * 0.5, 0.0) / (0.03 + bl * 0.55), 2.0))); }
  else if (!ends && R.x < 0.0) { float z = abs(mod(h.z + 15.4, 4.0) - 2.0), g = smoothstep(0.6 - bl, 0.6 + bl, z); vec2 m = hCyl(p, R, 70.0); b = hTint(mix(hSq(texture2D(uMirror, vec2(m.x, 1.0 - m.y / 0.36)).rgb), vec3(0.0), g), 0.5); b += g * uDim.x * (H_WARM * (0.44 * hLeaf(h.zy, 3.0)) + vec3(0.13, 0.15, 0.18)); }
  else { vec2 u = ends ? vec2((h.x + 16.0) * 4.0, 160.0 + h.y * 4.058) : vec2(128.0 + (h.z + 14.0) * 4.0, 160.0 + h.y * 4.058); b = 0.82 * hLit(hLm(clamp(u, vec2(ends ? 0.5 : 128.5, 160.5), vec2(ends ? 127.5 : 255.5, 187.5)) / 256.0)); if (!ends) b += H_WARM * 0.45 * uDim.x * hSunny(vec3(15.98, h.yz)); }
  return b; }
vec2 hFigure(vec3 p, vec3 R, float blur) {   // how much of a figure (or its plinth) the ray thrown back meets, and how far off
  vec2 best = vec2(0.0, 1e3); for (int i = 0; i < 2; i++) { vec3 o = hIn(p, i), d = hTurnD(R, i); float t0 = -dot(o.xz, d.xz) / max(dot(d.xz, d.xz), 1e-5), e = length(o.xz + d.xz * t0); if (e > 0.75 || t0 < -0.5) continue; float a = 0.0, far = 1e3; for (int k = 0; k < ${NC}; k++) { int n = 2 * (k + i * ${NC}); vec2 h = hSeg(o, d, uCap[n], uCap[n + 1], blur); a = 1.0 - (1.0 - a) * (1.0 - h.x); if (h.x > 0.05) far = min(far, h.y); } a *= uFigs; float w = 0.45 - e, b = blur * max(t0, 0.0) + 0.004, y0 = o.y + d.y * (t0 - sqrt(max(0.2025 - e * e, 0.0))); float pl = smoothstep(-b, b, w) * smoothstep(b, -b, y0); a = max(a, pl); if (a > best.x) best = vec2(a, min(far, max(t0 - 0.45, 0.05))); } return best; }
float hShade(vec3 p) {   // the light they and their plinths keep from the floor
  float s = 1.0; for (int i = 0; i < 2; i++) { vec3 o = hIn(p, i); float r = length(o.xz), h = uUp; s *= 1.0 - 0.80 * exp(-max(r - 0.42, 0.0) / (0.016 + 0.05 * h)) * step(0.40, r) - (0.20 + 0.10 * min(h, 1.0)) * exp(-max(r - 0.45, 0.0) / (0.10 + 0.35 * h)) - 0.10 * uFigs * exp(-r * r / 1.6); s *= 1.0 - 0.95 * step(r, 0.41); } return s; }
`;
  const FL = `{
  vec3 D = normalize(vMet - vEye), p = vMet; vec2 q = p.xz; float px = max(length(fwidth(vMet)), 1e-4); ${NOLIGHT}
  float shade = hShade(p);
  if (uAR > 0.5) { float r = min(length(q - vec2(-0.55, 0.0)), length(q - vec2(0.55, 0.0))); float a = (1.0 - shade) * 0.8 * smoothstep(2.2, 1.0, r); if (a < 0.004) discard; gl_FragColor = vec4(0.0, 0.0, 0.0, a); return; }
  if (p.z < -14.0) discard;
  vec3 irr = hLit(hLm(vec2(0.5 + clamp((q.x + 16.0) * 5.0, 0.5, 159.5) - 0.5, clamp((q.y + 14.0) * 5.0, 0.5, 159.5)) / 256.0)) * shade; float sun = uDim.x > 0.001 ? hSunny(p) : 0.0; { vec2 u = (q - vec2(${fx(M.patch[0])}, ${fx(M.patch[2])})) / vec2(${fx(M.patch[1] - M.patch[0])}, ${fx(M.patch[3] - M.patch[2])}); if (max(abs(u.x - 0.5), abs(u.y - 0.5)) < 0.495) { vec4 r = ${rect(BT.patch)}; vec3 k = textureLod(uBits, r.xy + u * r.zw, 0.0).rgb; vec2 e = smoothstep(0.5, 0.46, abs(u - 0.5)); float on = e.x * e.y; sun *= mix(1.0, k.r, on); irr *= mix(1.0, k.g, on); } } irr += H_WARM * (0.92 * sun * uDim.x) * mix(1.0, shade, 0.5);
  vec3 alb = vec3(0.495, 0.492, 0.485) * (0.965 + 0.05 * hNo(q * 1.7) + 0.02 * hNo(q * 9.0)); vec3 c = alb * irr;
  // (what the ray thrown back meets: the front, a wall, or the ceiling; the farther, the softer)
  float nv = clamp(-D.y, 0.0, 1.0), F = 0.045 + 0.72 * pow(1.0 - nv, 3.6); vec3 R = normalize(vec3(D.x, max(-D.y, 0.002), D.z)), b; vec3 iv = 1.0 / (abs(R) + 1e-5); float ty = (6.9 - p.y) * iv.y, tz = (R.z < 0.0 ? p.z + 14.0 : 18.0 - p.z) * iv.z, tx = (R.x < 0.0 ? p.x + 16.0 : 16.0 - p.x) * iv.x, t = min(tx, tz), bl = 0.02 + 0.05 * min(t, ty), hy = p.y + R.y * t, up = smoothstep(-bl, bl, hy - 6.9);
  if (up < 1.0) { b = hSide(p, R, tz < tx ? tz : tx, tz < tx, bl); float e = (tz < tx ? tx - tz : tz - tx) * (tz < tx ? abs(R.x) : abs(R.z)); if (e < bl * 2.0) b = mix(hSide(p, R, tz < tx ? tx : tz, tz >= tx, bl), b, 0.5 + 0.5 * smoothstep(0.0, bl * 2.0, e)); } else b = vec3(0.0);
  t = min(t, ty); if (up > 0.0) b = mix(b, mix(vec3(0.42), H_COOL * hSkin(p.xz + R.xz * ty), hPanel(p.xz + R.xz * ty)) * uDim.z + 0.01, up);
  { float tb = (${fx(BD[2])} - p.z) / R.z; if (tb > 0.0 && tb < t) { vec2 g = abs(p.xy + R.xy * tb - vec2(${fx(BD[0])}, ${fx(BD[1])})) - vec2(${fx(BD[3] / 2)}, ${fx(BD[4] / 2)}); float w = 0.05 * tb + 0.01; b = mix(b, vec3(0.05) * uDim.z, smoothstep(w, -w, g.x) * smoothstep(w, -w, g.y)); } }
  { float ts = (-8.85 - p.z) / R.z; if (ts > 0.0 && ts < t) { vec2 h2 = p.xy + R.xy * ts; float w = 0.06 * ts + 0.01, x = abs(mod(h2.x + 6.1 + 0.28, 0.56) - 0.28), a = smoothstep(0.235 + w, 0.235 - w, x) * smoothstep(-6.4 - w, -6.4 + w, h2.x) * smoothstep(-3.6 + w, -3.6 - w, h2.x) * smoothstep(0.38 - w, 0.38 + w, h2.y) * smoothstep(0.84 + w, 0.84 - w, h2.y); b = mix(b, vec3(0.50) * uDim.z + 0.01, a); } }
  { vec2 g = hFigure(p, R, 0.05); b = mix(b, (vec3(0.60, 0.585, 0.56) * uDim.z + 0.015) * (0.55 + 0.45 * smoothstep(0.0, 0.5, g.y)), g.x); }
  c = c * (1.0 - 0.9 * F) + b * F; m.emi = c; }`;
  const FM = FX.solid(set, { geo: flat(-16, 16, -14, 18, 0), col: '#ffffff', uniforms: U, head: HEAD, fhead: PIC + FIGS, move: 'vMet = p; vNo = n;', last: TOEYE, body: FL }), floor = add(flat(-16, 16, -14, 18, 0), FM, 1); floor.name = 'hall-floor';
  // ================================================================ the glass ==
  const gg = (() => { const p = [], ix = [], quad = (...q) => { const n = p.length / 3; p.push(...q.flat()); ix.push(n, n + 1, n + 2, n, n + 2, n + 3); }; quad([-16.3, -.1, -14], [16.3, -.1, -14], [16.3, 6.95, -14], [-16.3, 6.95, -14]); for (let k = 0; k < 8; k++) { const z = -14 + 4 * k; quad([-16.24, 0, z + 1.2], [-16.24, 0, z], [-16.24, 6.9, z], [-16.24, 6.9, z + 1.2]); quad([-16, 0, z + 4], [-16, 0, z + 1.2], [-16, 6.9, z + 1.2], [-16, 6.9, z + 4]); } quad([-4.2, 7.77, 5.8], [4.2, 7.77, 5.8], [4.2, 7.77, 14.2], [-4.2, 7.77, 14.2]); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.computeVertexNormals(); return g; })();
  const glass = add(gg, FX.solid(set, { geo: gg, col: '#ffffff', near: 1, uniforms: U, head: HEAD, fhead: PIC, move: 'vMet = p; vNo = n;', last: TOEYE, body: `{
  vec3 D = normalize(vMet - vEye), c; float px = max(length(fwidth(vMet)), 1e-4), an = max(length(fwidth(D)), 1e-5); ${NOLIGHT}
  if (vMet.y > 7.5) { c = mix(vec3(0.44, 0.50, 0.58), vec3(0.15, 0.24, 0.42), smoothstep(0.2, 1.0, D.y)); float f1 = hNo(vMet.xz * 0.35 + D.xz * 6.0) * 0.6 + hNo(vMet.xz * 0.9 + D.xz * 14.0) * 0.4; c = mix(c, vec3(0.92, 0.76, 0.64), 0.35 * smoothstep(0.5, 0.85, f1)); c = mix(c, vec3(0.014, 0.022, 0.038), smoothstep(0.0, 1.0, uDark)); }
  else if (vMet.z < -13.9) {
    vec3 o = vEye, d = D; float tr = (-16.4 - o.z) / min(d.z, -1e-4), yo = o.y + d.y * tr, away = abs(floor(vMet.x * 0.5) + 0.5) / 8.0; c = hOut(o, d, an, uHs > 0.5 ? 0.15 : 0.7, true);
    if (yo > 6.9) { vec3 q = o + d * ((6.9 - o.y) / d.y); float g = max(hLine(mod(q.x + 2.0, 4.0) - 2.0, 0.03, px * 1.3), hLine(q.z + 16.3, 0.04, px * 1.3)); c = vec3(0.66, 0.62, 0.56) * (0.70 + 0.10 * (q.z + 16.4)) * (1.0 - 0.4 * g); }   // (the roof reaches 2.4 m out over the glass)
    else if (yo < 0.0) { vec3 q = o + d * (-o.y / d.y); float g = max(hLine(mod(q.x, 2.0) - 1.0, 0.012, px * 2.0), hLine(q.z + 15.2, 0.012, px * 2.0)); c = vec3(0.30, 0.32, 0.36) * (1.0 - 0.35 * g) * (0.94 + 0.08 * hNo(q.xz * 2.0)); }
    c = hTint(c, away);
    float F = 0.075 + 0.60 * pow(1.0 - abs(D.z), 4.0); vec3 R = vec3(D.x, D.y, -D.z), h = vMet + R * ((6.9 - vMet.y) / max(R.y, 1e-3)); float zb = vMet.y + R.y / max(R.z, 0.02) * 32.0; vec3 back = R.y > 0.0 && zb > 6.9 ? H_COOL * mix(0.40, hSkin(h.xz), hPanel(h.xz)) : zb > 0.0 ? vec3(0.36, 0.36, 0.37) : vec3(0.27, 0.27, 0.28); c = c * (1.0 - F) + back * (F * uDim.z);
    float jx = mod(vMet.x + 1.0, 2.0) - 1.0; c = mix(c, vec3(0.13, 0.20, 0.165) * (0.08 + uDim.z), 0.75 * hLine(jx, 0.026, px)); c = mix(c, vec3(0.012, 0.016, 0.015), 0.92 * hLine(jx, 0.009, px));   // (two panes' green edges, the dark seal between them)
    float e = min(vMet.y - 0.03, 6.86 - vMet.y); c = mix(vec3(0.05) * (0.3 + uDim.z), c, smoothstep(-px, px, e));
    c = mix(c, H_NIGHT * uDim.w, smoothstep(px, -px, vMet.y - 0.018) * uDim.w);
  } else if (vMet.x < -16.1) { c = hTint(hOut(vEye, D, an, uHs > 0.5 ? 0.15 : 0.7, false), 0.3); if (vMet.y < 0.03) c = vec3(0.05); float F = 0.075 + 0.55 * pow(1.0 - abs(D.x), 4.0); c = c * (1.0 - F) + vec3(0.40) * uDim.z * F; }
  else {   // etched glass: the sun stands in it, and the leaves' shadow
    float z = hSlot(vMet.z) - 1.2, l = hLeaf(vMet.zy, 0.0) * hBough(vMet.zy), e = min(z, 2.8 - z) - 0.025, y = vMet.y / 6.9; vec3 lamp = hLit(hLm(vec2((vMet.z + 14.0) * 4.0, 190.0 + vMet.y * 4.0) / 256.0));
    c = H_WARM * (0.40 * l * (0.82 + 0.30 * y)) + vec3(0.125, 0.155, 0.170) * (0.72 + 0.60 * y); c *= 0.80 + 0.20 * smoothstep(0.0, 0.35, e); c = mix(c, vec3(0.010, 0.015, 0.024), smoothstep(0.0, 1.0, clamp(uDark * 1.9 - 0.5, 0.0, 1.0))) + lamp * 0.10;
    c *= 1.0 - 0.45 * exp(-max(e, 0.0) * 60.0) - 0.40 * exp(-max(6.85 - vMet.y, 0.0) * 30.0); }
  m.emi = c; }` }), 2);
  // ================================================================ the plinths ==
  const pg = (() => { const p = [], n = [], k = [], ix = [], S = 72; [-.55, .55].forEach((x0, w) => { const prof = [[.415, 0, 1, 0, 0], [.415, .012, 1, 0, 0], [.437, .012, 0, -1, 1], [.437, .02, 1, 0, 1], [.437, 1, 1, 0, 1], [.415, 1, 1, 0, 2], [.415, 1.008, 1, 0, 2], [.4465, 1.008, 0, -1, 3], [.45, 1.0115, 1, 0, 3], [.45, 1.0545, 1, 0, 3], [.4488, 1.0588, .7, .7, 3], [.4445, 1.06, 0, 1, 3], [0, 1.06, 0, 1, 3]]; const b = p.length / 3; prof.forEach(([r, y, nr, ny, kind]) => { for (let i = 0; i <= S; i++) { const a = i / S * 2 * PI; p.push(x0 + r * sin(a), y, r * cos(a)); n.push(nr * sin(a), ny, nr * cos(a)); k.push(w, kind); } }); const R = S + 1; for (const j of [0, 2, 3, 5, 7, 8, 9, 10, 11]) for (let i = 0; i < S; i++) { const q = b + j * R + i; if (j !== 11) ix.push(q, q + 1, q + R + 1); if (j === 11) ix.push(q, q + 1, q + R); else ix.push(q, q + R + 1, q + R); } }); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setAttribute('aUv', new THREE.Float32BufferAttribute(k, 2)); g.setIndex(ix); return g; })();
  const PR = M.probe[0][0], amb = `(${[0, 1, 2, 3, 4, 5].map(i => `hLit(vec4(${PR[i].map(fx).join(', ')})) * max(${['N.x', '-N.x', 'N.y', '-N.y', 'N.z', '-N.z'][i]}, 0.0) * abs(${['N.x', 'N.x', 'N.y', 'N.y', 'N.z', 'N.z'][i]})`).join(' + ')})`;
  add(pg, FX.solid(set, { geo: pg, col: '#ffffff', near: 1, uv: true, uniforms: U, head: 'flat varying vec2 vPl;' + HEAD, fhead: PIC, move: 'vPl = aUv; { float y = p.y, up = uUp; p.y = y >= 0.999 ? up + y - 1.06 : y > 0.5 ? max(up - 0.06, 0.012) : min(y, max(up - 0.06, 0.012)); } vMet = p; vNo = n;', last: TOEYE, body: `{
  vec3 N = normalize(vNo), D = normalize(vMet - vEye); float px = max(length(fwidth(vMet)), 1e-4), kd = vPl.y; vec2 o = vMet.xz - vec2(vPl.x < 0.5 ? -0.55 : 0.55, 0.0); float r = length(o), an = radians(vPl.x < 0.5 ? uTurn.x : uTurn.y), a = atan(o.x, o.y) - an; ${NOLIGHT}
  vec3 e = ${amb}, c = vec3(0.80, 0.80, 0.79) * e; float side = smoothstep(0.75, 0.2, abs(N.y)); c *= 1.0 - side * (0.10 + 0.22 * smoothstep(0.045, 0.0, vMet.y - uUp + 0.06)); c += e * 0.30 * smoothstep(0.35, 0.62, N.y) * smoothstep(0.98, 0.80, N.y); float top = step(0.5, N.y) * step(2.5, kd);
  if (kd > 0.5 && kd < 1.5 && N.y > -0.5) { float t = a * 60.0 / 6.2831853, w = abs(fract(t) - 0.5) * 2.0, near = smoothstep(0.030, 0.008, px); c *= mix(1.0, 0.80 + 0.28 * smoothstep(0.10, 0.40, w), near); c *= 0.80 + 0.20 * smoothstep(0.0, 0.25, vMet.y) * smoothstep(0.0, 0.10, uUp - 0.06 - vMet.y); }   // (raised, it is a fluted drum under its cap)
  if (kd < 0.5 || kd > 1.5 && kd < 2.5) c = vec3(0.045) * e + H_NIGHT * uDim.w * 1.2;
  if (kd > 2.5 && N.y < 0.6 && N.y > -0.5) { float t = degrees(a) / 10.0, s = abs(fract(t + 0.5) - 0.5) * 0.17453 * 0.45, h = vMet.y - uUp + 0.06, lng = abs(mod(floor(t + 0.5), 9.0)) < 0.5 ? 0.020 : 0.010; c *= 1.0 - 0.45 * hLine(s, 0.0014, px) * smoothstep(px, -px, abs(h - 0.036) - lng * 0.5); }
  if (top > 0.5) { vec2 q = vec2(cos(an) * o.x - sin(an) * o.y, sin(an) * o.x + cos(an) * o.y); float s = 0.0; for (int i = 0; i < 2; i++) { vec2 g = (q - vec2(i == 0 ? -0.095 : 0.095, 0.03)) / vec2(0.05, 0.125); float l = length(g); s = max(s, exp(-max(l - 0.7, 0.0) * 1.9)); } c *= 1.0 - (0.62 * s + 0.16 * exp(-dot(q, q) / 0.05)) * uFigs; c *= 1.0 - 0.10 * smoothstep(px, -px, abs(r - 0.425) - 0.0008); }
  c += H_NIGHT * uDim.w * 0.10 * smoothstep(0.40, 0.45, r) * (1.0 - top * 0.4); m.emi = c; }` }));
  // ================================================================ how it lives ==
  const all = G.children.slice(), home = [all[0], glass];
  return Object.assign(set, { params: { hall_glass: 0, hall_roof: 0, plinth_w: 0, plinth_m: 0, plinth_up: .06 }, mood: { top: '#8f9499', low: '#a9a8a4', pool: '#c9c6bf', size: 1.2 },
    update(S, t) {
      if (!L.put(S)) return; const rows = SETS.hall.board || HALL.rows; if (rows !== shown) paint(rows); const g = S.hall_glass, ar = XR.on && XR.ar;
      // (a good theatre's change: the windows first, the ceiling after them, and when it is dark the thin line along the floor)
      U.uDark.value = sm(0, .62, g); U.uDim.value.set(1 - sm(0, .40, g), .85 * (1 - .97 * sm(.05, .60, g)), (1 - .965 * sm(.22, .80, g)) * .74, sm(.62, 1, g)); U.uSpin.value = -t * 2 * PI / 255; U.uOpenR.value = S.hall_roof; U.uTurn.value.set(S.plinth_w, S.plinth_m); U.uUp.value = max(.06, S.plinth_up); void ar;
      const gone = 1 - L.win(-.5, .25) * 0; f.gain(1, 1, 1, 1); void gone; void home;
    }, anchors: { origin: [0, 0, 0] }, labels: [], cam: { default: [0, 0, 3.6, 0, 0, 0] } });
};
SETS.hall.prep = () => MODELS.prep('hall') && FX.prep();
SETS.hall.world = { unit: 1, at: [0, 0, 0], lw: [1.5, 1.2, -1.15, -1.35] };
