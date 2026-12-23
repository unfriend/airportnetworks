// All the way in 3, cell (S7): inside one liver cell. One still piece, the cell carved open (cell.room of data/cell.bin,
// src/models/cell-lid.mjs), in millionths of a metre from the focus over 12.5: the fall is a pure zoom into it, so nothing here is
// cut by a shader, sinks, shrinks or is let go in sight. It leaves past the frame's edges, and at the end the air closes on it.
// Until Z -4.4 the cells' lids stand higher than their cut (PL.slab): so long the whole cell rides up there with them (uRide).
// THE WINDOW: the cell keeps its skin (cell.skin, src/models/cell-window.mjs), a cushion like its neighbours', and a round window opens in
// its top: a small round opening with a soft lip over the nucleus, which widens (CELL_WIN: one text for the skin, which stands round it, and for
// all that is in the cell, which lies low and in its shade under the lip and comes up as the rim passes over it). In a headset the skin then stands
// up round your seat, the window overhead (CELL_WIN.bowl; from inside it is cell.far), and leaves when the nucleus fills the view
const CELL_WIN = {
  // uWin: how wide (under 1 an uneven oval, over it what lies inside has all come up), how thick its lip (1: whole), how far the skin has sunk (the cell's
  // units), how plump it is, 0 as its neighbours, 1 (more swollen, its shoulders wider, higher on its far side). cwRim: how far the rim is from the middle that way (d: a direction, x and z)
  // THE BOWL (in a headset alone, uBowl.w 1): once the window is wide its rim climbs, first on the far side (uBowl.x), then behind you (uBowl.y), and draws in to a
  // ring overhead (uBowl.z of the way on the far side, uOver.x behind you; uOver.yz: its middle, how wide): the skin stands round you, and the window you came in by is over you. cwWall: the
  // skin that way, from its foot to the rim, there its direction and its outer side; cwOn: a place on it, v from the foot (0) to the rim (1). uMid: where the window's middle lies off the nucleus, and its rim's height
  glsl: `
uniform highp vec4 uWin, uBowl, uOver; uniform highp vec3 uMid; uniform highp float uWide;
highp float cwOut(highp vec2 d) { highp vec2 b = abs(d) / vec2(0.99 - 0.075 * d.y, 1.095); b *= b; return inversesqrt(sqrt(dot(b, b))); }
highp float cwRim(highp vec2 d) { return uWin.x * (0.98 + 0.16 * d.x * d.y + 0.07 * d.x * (4.0 * d.x * d.x - 3.0) - 0.05 * d.y * (3.0 - 4.0 * d.y * d.y) + 0.05 * d.y); }
highp float cwLift(highp vec2 d) { return mix(uBowl.x, uBowl.y, 0.5 + 0.5 * d.y); }
highp float cwOver(highp vec2 d) { return mix(uBowl.z, uOver.x, 0.5 + 0.5 * d.y); }
struct CwR { highp vec3 foot, rim, t, n; };
CwR cwWall(highp vec2 d, highp float o, highp float R, highp float y) {
  CwR w; highp float h = cwLift(d);
  w.foot = vec3((vec2(NUCX, NUCZ) + d * o) * uWide, -0.5 - 0.7 * smoothstep(0.05, 0.6, h)).xzy; w.rim = vec3((vec2(NUCX, NUCZ) + uMid.xy + d * R) * uWide, y + h).xzy;
  w.rim.xz = mix(w.rim.xz, vec2(0.0, uOver.y) + d * uOver.z * (0.94 + 0.10 * d.x * d.y + 0.07 * d.x * (4.0 * d.x * d.x - 3.0)), cwOver(d));
  highp vec2 e = -d; highp float l = max(dot(w.rim.xz - (vec2(NUCX, NUCZ) + d * cwOut(d)) * uWide, e), 0.05), x = max(h, 0.0) / (2.5 * l), a = 1.5708 * x * x / (1.0 + x * x);
  w.t = vec3(e * cos(a), sin(a)).xzy; w.n = vec3(-e * sin(a), cos(a)).xzy; return w;
}
highp vec3 cwOn(CwR w, highp float v) { highp float u = 1.0 - v; return u * u * (u * w.foot + 3.0 * v * (w.foot + vec3(0.0, 0.55 * (w.rim.y - w.foot.y), 0.0))) + v * v * (3.0 * u * (w.rim - w.t * (0.45 * distance(w.rim, w.foot))) + v * w.rim); }
`,
  // (at one pace from soon after its start until shortly before its end: what moves near you should not hurry in the middle)
  steady(a, b, x) { const q = .22, t = Math.min(1, Math.max(0, (x - a) / (b - a))), f = u => (u < q ? u * u / (2 * q) : u - q / 2) / (1 - q); return t > 1 - q ? 1 - f(1 - t) : f(t); },
  ease(a, b, x) { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); },
  T: [[-4.25, 0], [-4.32, .15], [-4.4, .32], [-4.5, .48], [-4.6, .6], [-4.7, .7], [-4.8, .80], [-4.9, .895], [-5.0, .985], [-5.1, 1.14], [-5.2, 1.42], [-5.3, 1.8]],
  // (from the seat it opens sooner and wider: you look at it aslant, and are inside when the words are)
  TS: [[-4.2, 0], [-4.28, .16], [-4.36, .38], [-4.45, .64], [-4.55, .83], [-4.65, .90], [-4.8, .93], [-5.0, .94]],
  // (when its skin goes: in a headset once it has melted into the cell's inside, which stands behind it by then, sets/around.js; in AR when it has sunk away; on the page once it is out of the picture)
  to: () => (DIVE.ar ? -5.95 : DIVE.xr ? -5.85 : -5.24),
  // how much wider than true everything round the nucleus is drawn, our own cell and its neighbours alike (sets/cells.js), and true again by the time only the
  // nucleus is left: so you are in the cell, and its rim is past you, before the zoom alone would have brought you there
  wide(Z) { const e = this.ease; return DIVE.xr ? 1 + 1.02 * e(-4.06, -4.62, Z) * (1 - e(-5.2, -5.95, Z)) : 1 + .5 * e(-4.57, -5.02, Z); },
  // near you the skins' picture is laid on a second time, finer (x, y: how much, what of the first stays), and their gloss goes broad and dull (z, w)
  fine(Z, v) { const k = this.ease(-4.25, -4.65, Z); v.set(.8 * k, 1 - .4 * k, .72 * k, 1 - .62 * k); },
  // how much lower the cell's skin has come to stand than the plane its neighbours' tops ride in, um (what lies in it has come down by Z -4.4)
  down(Z) { return Math.max(0, 2e5 * Math.pow(10, Z) - 2.27) * this.ease(-4.15, -4.75, Z); },
  open(Z, T = DIVE.xr ? this.TS : this.T) {   // (through the table without a jump in its speed)
    const n = T.length - 1; if (Z >= T[0][0]) return 0; if (Z <= T[n][0]) return T[n][1]; let i = 0; while (Z < T[i + 1][0]) i++;
    const g = j => (j < 0 || j >= n ? 0 : (T[j + 1][1] - T[j][1]) / (T[j + 1][0] - T[j][0])), at = j => (j === 0 || j === n ? g(Math.min(j, n - 1)) : 2 * g(j - 1) * g(j) / (g(j - 1) + g(j))), w = T[i + 1][0] - T[i][0], x = (Z - T[i][0]) / w, y = 1 - x;
    return y * y * (1 + 2 * x) * T[i][1] + x * x * (1 + 2 * y) * T[i + 1][1] + x * y * w * (y * at(i) - x * at(i + 1));
  },
  // the bowl's numbers at Z, in the cell's units: { far, near, over, last, size, mid, r }. size: in AR from Z -5.2 on the skin round you grows slower than what you fall towards, as a far wall does; in the closed
  // view it goes as it is, far off, and melts
  bowl(Z, out) {
    const e = this.ease, w = this.steady, hv = Math.pow(10, Z) * 4e4, H = 2.0;   // (hv: a view unit)
    out.size = Z > -5.2 || !DIVE.ar ? 1 : Math.pow(10, -.72 * (-5.2 - Z) * e(-5.2, -5.4, Z)); out.far = H * w(-4.28, -4.94, Z); out.near = -.2 * e(-4.36, -4.62, Z) * (1 - e(-4.9, -5.2, Z)) + H * w(-5.06, -5.52, Z); out.over = w(-4.90, -5.44, Z); out.last = w(-5.08, -5.56, Z);   // (behind you it climbs once the rim is past your sides)
    if (DIVE.ar) { const k = (H + 1.2) * e(-5.6, -5.94, Z); out.far -= k; out.near -= k; const q = 1 - e(-5.5, -5.76, Z); out.over *= q; out.last *= q; }   // (your room comes back as it went: the rim widens and sinks round you, whole, down to its foot, deep under what you stand over)
    const up = Math.max(.3, (H + .15) - 1.944 * hv / out.size); out.mid = 3.333 * hv / out.size + .30 * up; out.r = .52 * up; return out;
  },
};
// what every corner carries: vKind.x the part (0 whole bodies, 1 rough ER, 2 the layer below, 3 sugar, 4 smooth ER, 5 Golgi, 6 and 7
// round things, 8 the skin, 9 opened bodies, 10 our stand-in for the nucleus), vKind.w on the rough ER how thick its ribosomes stand there.
// d3Move turns the two into what a pixel needs: x how much of the grain shows as light and shade, w how strong the ribosomes are.
// Under the skin the cell lies low (rise: models/cell-place.mjs has the same numbers; DROP: lower still towards the wall), and dim; inside the window it comes up to its place.
// uFold: near its last edge (uGone) the ground bends down, so that in AR it ends as the back of a hill and not as a cut
const ROOM_MOVE = CELL_WIN.glsl + `uniform highp float uRide, uUpto, uSpread; uniform highp vec3 uSweep, uFold; uniform highp vec4 uDome; uniform vec4 uCalm; uniform vec2 uRibo;
void d3Move(inout vec3 p, inout vec3 n, inout vec4 at, inout vec4 q) {
  highp float back = 0.0; if (uSweep.z != 0.0) { highp float a = 2.0 * (uSweep.x - length(p) * uSweep.y); vMelt = uSweep.z > 0.0 ? a : 2.0 - a; back = uSweep.z > 0.0 ? 0.0 : clamp(5.0 * a - 4.0, 0.0, 1.0); }   // (the finer size comes in from the focus outwards: SWEEP)
  if (vKind.x > 9.5) p = mix(p, uDome.xyz, uDome.w);   // (it sinks into the real one, and is gone in there)
  vec3 V = (uCI * (vec4(cameraPosition, 1.0) - modelMatrix * vec4(p, 1.0))).xyz; float er = step(0.5, vKind.x) * step(vKind.x, 1.5), c = max(uCalm.w, 0.85 * smoothstep(3.4, 5.4, length(V) * uFold.z)) * er;
  vCol.rgb = mix(vCol.rgb, uCalm.rgb, c); vBake.x = mix(vBake.x, 0.36, c); n = normalize(mix(n, vec3(0.0, 1.0, 0.0), 0.8 * c));
  float one = vKind.x < 0.5 || (vKind.x > 2.5 && vKind.x < 3.5) || (vKind.x > 5.5 && vKind.x < 6.5) || (vKind.x > 8.5 && vKind.x < 9.5) ? 1.0 : 0.0; highp vec2 mc = mix(p.xz, vUv * 2.56 - vec2(1.36, 1.28), one);
  { highp vec2 a = mc - vec2(NUCX, NUCZ); highp float l = length(a) + 1e-5, o = l / cwOut(a / l), g = pow(max(o * 2.6, 1.0), uSpread) * (1.0 - 0.10 * uBowl.w * smoothstep(0.55, 1.0, o)); p.xz = mix(p.xz, mc + (p.xz - mc) * g, one);
  highp vec2 k = vec2(1.0, a.y < 0.0 ? RN : RS), b = a * k; highp float r = sqrt(sqrt(dot(b * b, b * b))) + 1e-6, e = max(r - RFROM, 0.0), w = mix(RSIDE, RSEAT, smoothstep(RA, RB, mc.y / (length(mc) + 1e-6))), up1 = w * e * e / (e + RSOFT);
  p.y += (g - 1.0) * (p.y - up1 - 0.16 + uBowl.w * up1);   // (what is drawn wider is drawn higher and deeper too, about the hollow's surface)
  if (uWin.x < 1.75) {
    // (in the bowl: as high as its own hollow goes, but never through the skin round it, a wall from its foot out there to its rim)
    highp vec2 d1 = a / l; highp float lift = cwLift(d1), o1 = cwOut(d1), fo = 0.85 * o1 * uWide, ri = mix((dot(uMid.xy, d1) + min(cwRim(d1) - 0.03, 0.85 * o1 - 0.10)) * uWide, dot(vec2(0.0, uOver.y) - vec2(NUCX, NUCZ) * uWide, d1) + 0.97 * uOver.z, cwOver(d1)),
      f1 = clamp((fo - l * g / uOver.w) / max(fo - ri, 0.05), 0.0, 1.0), cap = mix(-0.9 - 0.3 * smoothstep(0.05, 0.6, lift), uMid.z + lift - 0.16, f1 * (2.0 - f1)) * uOver.w - uRide, q1 = (g - 1.0 + uUpto) * up1 + 0.26 - cap;
    a -= uMid.xy; l = length(a) + 1e-5; highp float in1 = cwRim(a / l) - l - 0.10 * uBowl.w + 0.9 * max(lift, 0.0), up = smoothstep(WLOW0, WLOW1, in1), low = 1.0 - mix(up, 1.0, uBowl.w) * uUpto;
    float hs = fract(sin(dot(floor(mc * 300.0), vec2(12.9898, 78.233))) * 43758.5453) - 0.5;
    p.y -= low * up1 + mix((1.0 - up) * (DROP1 * smoothstep(0.34, 0.66, r) + DROP2 * smoothstep(0.66, 1.0, o)), 0.5 * (q1 + sqrt(q1 * q1 + 0.02)) * smoothstep(0.36, 0.72, r), uBowl.w) + one * hs * BUMP * smoothstep(0.42, 0.6, r) * low; n = normalize(vec3(n.xz + b * b * b * k * (low * w * n.y * e * (e + 2.0 * RSOFT) / ((e + RSOFT) * (e + RSOFT) * r * r * r)), n.y).xzy);
    float lit = max(smoothstep(-0.10, 0.20, in1 + SHADE * dot(uKey.xz, a / l)), step(9.5, vKind.x)); vCol.rgb *= mix(vec3(0.46, 0.62, 0.72), vec3(1.0), lit); vBake.xy *= 0.55 + 0.45 * lit;
  }
  p.xz += mc * (g - 1.0); mc *= g; }
  // (its satin, a corner at a time: a broad soft light where the lamp lies, a cool one along every edge that turns away. A pixel at
  // a time, D3's gloss, it is dearer by a half)
  V = normalize(V); float h = max(dot(n, normalize(V + uKey)), 0.0), g = 1.0 - max(dot(n, V), 0.0);
  h *= h; h *= h; h *= h; g *= g; vCol.rgb = vCol.rgb * (1.0 + 0.45 * h) + vec3(0.10, 0.17, 0.20) * (0.02 * h + g * g * vBake.x);
  // (at the edge the ground bends down; sheets bend with it, but a body tips over as one piece about its own middle, in vUv, and has shrunk into the ground before the edge comes: nothing is cut through)
  highp float d = length(vec3(mc.x, p.y * (1.0 - one), mc.y)) * uFold.x, o = smoothstep(0.62, 1.02, d); p.y -= o * o * uFold.y; o = one * smoothstep(0.78, 0.94, d); p.xz = mix(p.xz, mc, o); p.y -= 0.075 * (vKind.x > 2.5 && vKind.x < 3.5 ? o : one * smoothstep(0.48, 0.95, d)) - uRide;
  if (back > 0.0) p -= 0.03 * back * (uCI * (vec4(cameraPosition, 1.0) - modelMatrix * vec4(p, 1.0))).xyz;   // (where the other size leaves it draws back along the ray, behind the finer one)
  vKind.x = vKind.x > 2.5 && vKind.x < 3.5 ? 1.15 : 0.24; vKind.w *= er * uRibo.x;
}`;
// (while the sheets are a pixel or two apart they are drawn calm, one soft tone: uCalm.
// the ribosomes: strewn dots, crowds and rows of them with bare places between, a read of the grain's sixth picture, whose own
// smaller sizes turn them into an even tone before they are two pixels wide)
const ROOM_BODY = `
void d3Body(inout Surf s, vec3 L) {
  vec4 r = texture(uGrain, vec3(vUv * vec2(25.0, 0.55), 6.0));
  s.alb *= 1.0 + vKind.x * (d3G.z - 0.5) + vKind.w * clamp(5.6 - 12.0 * r.w, 0.0, 1.0);
}`;
const ROOM_NUM = C => { const k = 12.5, at = C.nucleus.at.map(v => v * 1e6 / k), N = { NUCX: at[0], NUCZ: at[2], RFROM: 4.2 / k, RSOFT: 2.6 / k, RSIDE: .74, RSEAT: .06, RA: .25, RB: .92, RN: 12.5 / 11.6, RS: 12.5 / 16.5, DROP1: 1.3 / k, DROP2: 4.2 / k, BUMP: .8 / k, WLOW0: -.6 / k, WLOW1: 6.2 / k, SHADE: .10 }; return (D3.melt ? '' : 'float vMelt;') + ROOM_MOVE.replace(/\b(NUCX|NUCZ|RFROM|RSOFT|RSIDE|RSEAT|RA|RB|RN|RS|DROP1|DROP2|BUMP|WLOW0|WLOW1|SHADE)\b/g, m => { const v = N[m].toFixed(6); return v[0] === '-' ? '(' + v + ')' : v; }); };
// the skin from inside, round the seat (a headset's alone), and all that hangs on it: placed by the bowl (CELL_WIN). A corner says which way it lies (aUv.x, a turn),
// how far up from the foot to the rim (aUv.y) and where from there: along the wall, up it, inwards. uHood: how large the bodies are drawn, how far under the lip the wall ends while it is low
const HOOD_MOVE = CELL_WIN.glsl + `
uniform highp vec2 uHood;
void d3Move(inout vec3 p, inout vec3 n, inout vec4 at, inout vec4 q) {
  highp float az = 6.2831853 * vUv.x, v = vUv.y, k; highp vec2 d = vec2(cos(az), sin(az)); k = vKind.x < 0.5 ? 1.0 : uHood.x * (1.0 - 0.3 * smoothstep(0.0, 0.8, d.y)); highp float o = min(0.87 * cwOut(d), cwRim(d) - 0.09);
  CwR w = cwWall(d, o - 0.11, o, uMid.z); float up = smoothstep(0.10, 0.75, cwLift(d)); w.rim -= w.n * mix(uHood.y, 0.15, up) + w.t * 0.15; if (vKind.x > 0.5) k *= up;
  highp vec3 c = cwOn(w, v), b = normalize(cwOn(w, v + 0.02) - cwOn(w, v - 0.02)), a = vec3(-d.y, 0.0, d.x), i = cross(a, b);
  p = (c + (a * p.x + b * p.y + i * p.z) * k) * uOver.w; n = a * n.x + b * n.y + i * n.z;
}`;
const HOOD_BODY = 'void d3Body(inout Surf s, vec3 L) { s.alb *= 1.0 + 0.24 * (d3G.z - 0.5); }';
// the skin (src/models/cell-window.mjs says what its corners carry). In the cell's units, WU of them a millionth of a metre. The cushion's height is the tissue's own
// sum (rise in models/tissue-plan.mjs), so it stands among its neighbours as one of them. uNew: how far it has risen out of the painted ground with
// them, and what it still lies lower
const SKIN_MOVE = CELL_WIN.glsl + `
uniform highp float uUp; uniform highp vec2 uNew; uniform vec3 uTone;
highp float cwDome(highp float r, highp float o, vec3 c, float w) {   // (c: how fast the outline comes nearer, how far south the ray goes, how far out the outline lies there: 1 its sides, 1.4 its corners)
  highp float s = max(o - r, 0.0) * c.x / WU, t = 1.0 - min(s / 11.0, 1.0), k = 1.0 - min(s / (2.5 + 2.0 * uWin.w), 1.0), b = (r - w) / WU - 0.5;
  return WU * (uWin.w * smoothstep(0.0, 6.0, s) * (1.4 - 1.1 * c.y * r) - 0.5 - 2.3 * t * t - 2.5 * (1.0 - sqrt(max(1.0 - k * k, 0.0))) - uWin.w * smoothstep(-1.5, 5.0, s) * (2.4 * smoothstep(1.02, 1.36, c.z * r / o) + 1.6 * smoothstep(0.7, 0.95, uWin.x) * smoothstep(1.02, 1.3, c.z) * smoothstep(0.5, 1.0, c.z * r / o)) + 0.24 * uWin.y * exp(-0.8 * b * b));
}
void d3Move(inout vec3 p, inout vec3 n, inout vec4 at, inout vec4 q) {
  highp vec2 o = p.xz - vec2(NUCX, NUCZ); highp float ro = length(o), R; highp vec2 d = o / ro, a = vec2(-d.y, d.x), l = d; vec3 c = vec3(vUv.x, d.y, length(o * vec2(1.01, 0.92))); float T = WU * uWin.y, k;
  R = cwRim(d); k = (cwRim(normalize(d + 0.05 * a)) - cwRim(normalize(d - 0.05 * a))) * 10.0 / (R + 0.02);
  { highp float m = ro - 1.7 * WU, h = max(0.32 - abs(R - m), 0.0) / 0.32; k *= smoothstep(0.08, -0.08, R - m); R = min(R, m) - h * h * 0.08; }   // (it stops short of the outline)
  { float az = atan(d.y, d.x); T *= 1.0 + 0.24 * sin(2.0 * az + 0.6) + 0.17 * sin(3.0 * az + 2.1) + 0.12 * sin(5.0 * az + 4.0) + 0.06 * sin(11.0 * az); R -= 0.010 * uWin.y * sin(9.0 * az + 1.7 * sin(2.0 * az)); }   // (the lip: thick here and thin there, with a few small folds)
  highp float r, y; float s;
  if (vKind.x > 2.5) { r = max(ro - 0.5 * WU, R) * (1.0 - vUv.y); y = cwDome(ro, ro, c, R) - p.y; }
  else if (vKind.x > 1.5) { r = min(R + vUv.y * 8.0 * T, ro - 0.3 * WU); y = cwDome(R + 0.42 * T, ro, c, R) + p.y / WU * T; if (p.y < -1.1 * WU) y = min(y, cwDome(r, ro, c, R) - 0.4 * T); l = normalize(d - k * a); n = normalize(vec3(l * n.x, n.y).xzy); }
  else if (vKind.x > 0.5) { r = ro + max(p.y - 6.2 * WU, 0.0); y = cwDome(ro, ro, c, R) - p.y; }
  else {
    r = mix(R + 0.86 * T, ro, p.y); y = cwDome(r, ro, c, R); l = normalize(mix(d, n.xz, smoothstep(0.3, 0.9, r / ro)));
    float g = (cwDome(min(r + 0.012, ro), ro, c, R) - cwDome(r - 0.012, ro, c, R)) / (min(r + 0.012, ro) - r + 0.012); n = normalize(vec3(-g * l, 1.0).xzy);
  }
  s = (ro - r) * c.x / WU; vKind.w = vKind.x < 0.5 ? smoothstep(1.1, 3.4, s) * (1.0 - 0.75 * uWin.y * exp(-max(r - R, 0.0) / WU * 1.1)) : 0.0;
  if (vKind.x < 0.5) vCol.rgb = mix(vCol.rgb * vec3(0.93, 0.92, 0.98), LIPC, max(0.44 * smoothstep(4.2, 1.4, s) * smoothstep(0.1, 0.9, s), 0.8 * uWin.y * exp(-max(r - R, 0.0) / WU * 1.6)));
  float h = 0.12 + 0.88 * uNew.x; highp float base = PLANEC + uUp - uNew.y - uWin.z; { float g = mix(0.46, 1.0, uNew.x); n = normalize(vec3(n.x * g, max(n.y, 0.3 * (1.0 - uNew.x)), n.z * g)); vBake.xy = mix(vec2(1.0), vBake.xy, uNew.x); } h *= uWide;
  highp float yr = base + cwDome(R + 0.42 * T, ro, c, R) * h; CwR w = cwWall(d, ro, R, mix(yr, uMid.z, uBowl.w));
  if (vKind.x > 1.5 && (vKind.x < 2.5 || uBowl.w > 0.5)) {   // (the lip, across the skin's own direction there; in the bowl cell.far is the skin from inside, and the dark behind the lip folds away under it)
    highp float a = r - R, b = base + y * h - yr; if (uBowl.w > 0.5) { if (vKind.x > 2.5) { a = 2.4 * T; b = -max(1.85 * T * h, 0.24 * uWin.y); } a = min(a, 0.5 * T) + 0.3 * max(a - 0.5 * T, 0.0); }
    p = w.rim - w.t * (a * uWide) + w.n * b; { float k1 = dot(n.xz, l); n = normalize(vec3(l - d, 0.0).xzy * k1 - w.t * k1 + w.n * n.y); }
  } else {
    p = vec3((vec2(NUCX, NUCZ) + d * r) * uWide, base + y * h).xzy;
    if (vKind.x < 0.5) { float f = 1.0 - clamp((r - R) / (ro - R), 0.0, 1.0), g1 = f * f; p += g1 * (w.rim - vec3((vec2(NUCX, NUCZ) + d * R) * uWide, yr).xzy); n = normalize(mix(n, w.n, g1)); if (uBowl.w > 0.5) { float b1 = smoothstep(0.06, 0.5, cwLift(d)); highp float r1 = mix(ro, R - 0.02, min(f / 0.45, 1.0)); highp vec3 p1 = vec3((vec2(NUCX, NUCZ) + d * r1) * uWide, base + cwDome(r1, ro, c, R) * h).xzy; w = cwWall(d, R - 0.02, R, uMid.z); p = mix(p, mix(p1, cwOn(w, clamp(0.35 + 0.65 * (f - 0.45) / 0.55, 0.0, 1.0)), smoothstep(0.36, 0.56, f)), b1); } }
  }
  p *= uOver.w;
  vUv = (d * r / (34.0 * WU) + vec2(0.4722, 0.4826)) * vec2(0.25, 0.5); vCol.rgb *= uTone; vKind.y *= uNew.x * min(uTone.x, 1.0);
}`;
const SKIN_BODY = `
uniform sampler2D uLids; uniform vec4 uFine;
void d3Body(inout Surf s, vec3 L) { float w = vKind.w; s.alb *= (texture(uLids, vUv).rgb * (2.0 * w) + (1.0 - w)) * (uFine.x * texture(uLids, vUv * 7.0).g + uFine.y); s.rough = max(s.rough, uFine.z); s.wet *= uFine.w; }`;
const HOOD_NUM = C => SKIN_NUM(C, HOOD_MOVE);
const SKIN_NUM = (C, t) => { const k = 12.5, at = C.nucleus.at.map(v => v * 1e6 / k), N = { NUCX: at[0].toFixed(6), NUCZ: at[2].toFixed(6), WU: (1 / k).toFixed(6), PLANEC: (2.27 / k).toFixed(6), LIPC: 'vec3(' + D3.lin('#d39a8c').map(v => v.toFixed(5)) + ')' }; return t.replace(/\b(NUCX|NUCZ|WU|PLANEC|LIPC)\b/g, m => (N[m][0] === '-' ? '(' + N[m] + ')' : N[m])); };
SETS.cell = function (K) {
  const set = K.newSet('cell'), C = PL.cell, L = ZL(DIVE_LKEY.cell), U = Math.pow(10, L) / 2, UM = 1e-6 / U, u = D3.u, lin = D3.lin, sm = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
  // (PLANE and reach are models/cell-place.mjs's: how far from the focus there still is cell, in view units)
  const PLANE = 2.27, NEAR = -6.1, TO = -6.8, reach = Z => (Z >= -5.19 ? 1e4 : 6.4 * Math.pow(10, .22 * Math.pow(Math.max(0, 1 - (-5.19 - Z) / .16), 2) - 1.02 * Math.pow((-5.19 - Z) / 1.56, 4.6))), V4 = (x, y, z, w) => ({ value: new THREE.Vector4(x, y, z, w) });
  const BOWL = {}, uBowl = V4(0, 0, 0, 0), uOver = V4(0, 0, 1, 1), uWinR = V4(0, 0, 0, 0), uMid = { value: new THREE.Vector3() }, uHood = { value: new THREE.Vector2(1, 1) }, uShare = { value: 0 }, uClose = { value: new THREE.Vector2(1e3, 2e3) }, parts = [], uGone = { value: 1e4 }, uRide = { value: 0 }, uFold = { value: new THREE.Vector3(1e-4, 0, 1) }, uUp = { value: 0 }, uWin = V4(0, 0, 0, 0), uUpto = { value: 0 }, uSpread = { value: 0 }, uWide = { value: 1 }, uNew = { value: new THREE.Vector2(1, 0) }, uTone = { value: new THREE.Vector3(1, 1, 1) }, uLids = { value: null }, uFine = V4(0, 1, 0, 1), uDome = V4(...C.nucleus.at.map(v => v / U), 0), uRibo = { value: new THREE.Vector2() }, uCalm = V4(...lin('#1b404c'), 0);
  const keep = m => { set.mats.push(m); return m; };
  const add = p => { set.group.add(p.g); p.g.traverse(o => { if (o.isMesh) { o.renderOrder = p.order || 0; set.prime.push(o.geometry); } }); parts.push(p); return p; };
  function* build() {
    const skin = n => l => keep(D3.mat('dry', { geo: FORMS.geo(n, l), grain: true, move: ROOM_NUM(C), body: ROOM_BODY, leave: true, uniforms: { uGone, uRide, uUpto, uSpread, uWin: uWinR, uBowl, uOver, uMid, uWide, uFold, uDome, uRibo, uCalm, uSweep: { value: new THREE.Vector3() }, uGrainK: { value: 18 }, uGrainA: { value: .4 } } })), room = FORMS.figure('cell.room', yield* diveMats('cell.room', skin('cell.room'))), near = FORMS.figure('cell.near', yield* diveMats('cell.near', skin('cell.near')));
    // SWEEP (with a look.js that has D3.melt; else one step): its two sizes together are more than a frame may hold, so they do not melt over all at once (FORMS.figure): from the place where
    // the finer takes over, a ring runs out from the focus in SW decades; inside it is the finer one, outside the other, and only in the
    // ring, WIDE of the cell's units wide, are both drawn. (Their triangles lie in patches of 32, the inner first; none reaches further out than .52: LONG and half of WIDE, from where the finer one is whole)
    // (on the page it counts as wider: the finer one comes sooner there, at Z -4.94, where no far shapes have to be paid for)
    const fine = FORMS.stats('cell.room').px[0], SW = .05, WIDE = .17, LONG = .435, far1 = G => { const a = G.userData.leave || [], o = new Float32Array(a.length); for (let i = 0; i < o.length; i++) o[i] = Math.min(1.7, reach(Math.min(-5.1901, a[i])) * Math.pow(10, a[i] - L)); return o; };
    const both = room.children, [m0, m1] = both, r0 = far1(m0.geometry), r1 = far1(m1.geometry), many = (a, r) => { let lo = 0, hi = a.length; while (lo < hi) { const m = (lo + hi) >> 1; if (a[m] < r) lo = m + 1; else hi = m; } return 96 * lo; };
    add({ name: 'cell.room', g: room, get size() { return DIVE.xr ? 25 : 33; }, share: Z => Math.min(.95, .30 * Math.pow(10, 2 * (-4.45 - Z))), over: 1.35, order: 1, at: (Z, w) => {
      room.at(Z, uWin.value.x <= 0 || Z <= NEAR ? 0 : w >= fine ? 1e5 : 300); const q = Math.log10(w / fine) / SW, on = D3.melt && m0.visible && q < 1; for (const m of both) { m.material.uniforms.uSweep.value.set(0, 0, 0); if (!on && !m.visible) { m.geometry.setDrawRange(0, m.geometry.index.count); if (D3.melt) D3.melt(m.material, Infinity, -Infinity, 1); } } if (!on) return;
      const R = q * (1.85 + WIDE), n1 = m1.geometry.index.count, a = Math.min(m0.geometry.index.count, many(r0, R)), b = Math.min(n1, many(r1, R - WIDE - LONG)); m1.visible = true; m0.geometry.setDrawRange(0, a); m1.geometry.setDrawRange(b, n1 - b);
      m0.visible = a > 0; both.forEach((m, i) => { D3.melt(m.material, i ? 1 : .9, -Infinity, 1); m.material.uniforms.uSweep.value.set(R / WIDE, 1 / WIDE, i ? -1 : 1); D3.melting(m.material, true); }); room.draws = m0.visible ? 2 : 1; room.tris = (a + n1 - b) / 3;
    } }); m0.renderOrder = 1.01; yield;
    // (the same sheets by the nucleus in finer steps, once the rest has gone: a place kept to 0.2 nm would show)
    add({ name: 'cell.near', g: near, size: 4.5, at: (Z, w) => near.at(Z, Z > NEAR || Z <= TO ? 0 : w), share: Z => .5 * sm(-6.8, -6.1, Z), over: 1.35, order: 1 }); yield;
    uLids.value = FORMS.tex('cells.lids');
    const coat = FORMS.figure('cell.skin', yield* diveMats('cell.skin', l => keep(D3.mat('wet', { geo: FORMS.geo('cell.skin', l), morph: false, move: SKIN_NUM(C, SKIN_MOVE), body: SKIN_BODY, uniforms: { uUp, uWin, uBowl, uOver, uMid, uWide, uClose, uNew, uTone, uLids, uFine, uFillA: LOB_EDGE.uFillA, uSky: LOB_EDGE.uSky, uRim: LOB_EDGE.uRim } }))));   // (in AR it stands in the light its neighbours stand in: sets/cells.js)
    add({ name: 'cell.skin', skin: true, g: coat, size: 25, at: (Z, w) => coat.at(Z, Z > -2.95 || Z < CELL_WIN.to() ? 0 : w), share: Z => Math.min(.3, .1 * Math.pow(10, 2 * (-4.45 - Z))), order: 2 }); yield;
    // (kept off the page, whose camera never looks up there)
    const far = FORMS.figure('cell.far', yield* diveMats('cell.far', l => keep(D3.mat('dry', { geo: FORMS.geo('cell.far', l), grain: true, move: HOOD_NUM(C), body: HOOD_BODY, uniforms: { uWin, uBowl, uOver, uMid, uWide, uHood, uShare, uClose, uGrainK: { value: 6 }, uGrainA: { value: .4 } } }))));
    add({ name: 'cell.far', skin: true, g: far, size: 0, wide: 1e3, share: Z => .45 * CELL_WIN.ease(-4.5, -5.0, Z), over: 1.2, order: 3, at: Z => far.at(Z, DIVE.xr && Z < -4.325 && Z > CELL_WIN.to() ? 1e3 : 0) });
  }
  let gone = false; const HERE = [0, 0, 0], HX = C.box.map(v => v / U);
  return Object.assign(set, {
    L, Lkey: DIVE_LKEY.cell, child: diveChild('cell'), files: ['cell'], far: null, labels: [], prime: [],
    build,
    update(S, t) {
      const Z = S.dz, s = Math.pow(10, L - Z) * UM;   // (view units a millionth of a metre)
      uGone.value = Math.max(reach(Z), DIVE.xr && Z < -5.19 ? 12 * (1 - sm(-5.46, -5.98, Z)) : 0); uRide.value = Math.max(0, u.uLid.value / s - PLANE) * UM; uUp.value = (Math.max(0, u.uPlane.value / s - PLANE) - CELL_WIN.down(Z)) * UM;
      const h = CELL_WIN.open(Z), xr = DIVE.xr, W = uWide.value = CELL_WIN.wide(Z), sink = xr ? 0 : 6 * UM * sm(-4.99, -5.24, Z); uWin.value.set(h, Math.min(1, 3.2 * h), sink, sm(-3.6, -4.2, Z)); uWinR.value.copy(uWin.value); if (xr) uWinR.value.x += sm(-5.1, -5.6, Z); if (DIVE.ar) uWin.value.z = 1.4 * sm(-5.64, -5.92, Z);
      uSpread.value = 1.0466 * Math.log(W); uUpto.value = xr ? sm(-4.4, -4.9, Z) : sm(-4.92, -5.24, Z);
      { const a = .45 * CELL_WIN.ease(-3.75, -4.22, Z), b = .85 - 1.07 * h, k = Math.max(0, .5 * (a + b - Math.hypot(a - b, .1))); uMid.value.set(xr ? 0 : -k, xr ? k : 0, PLANE * UM + uUp.value + .07 * W); } if (xr) { const b = CELL_WIN.bowl(Z, BOWL); uBowl.value.set(b.far, b.near, b.over, 1); uOver.value.set(b.last, b.mid, b.r, b.size); { const k = DIVE.ar ? sm(-5.5, -5.74, Z) : 0; uHood.value.set(1.6 * (1 - k), .30 - .20 * Math.max(k, sm(-4.8, -5.02, Z))); } uShare.value = DIVE.ar ? 0 : .35 * sm(-5.45, -5.78, Z); uClose.value.copy(u.uClose.value).multiplyScalar(DIVE.ar ? 1 : Math.max(1, Math.pow(10, -5.2 - Z)));   // (it goes far off: the air closes as much later on it)
      } else { uBowl.value.set(0, 0, 0, 0); uOver.value.set(0, 0, 1, 1); }
      { LOB_EDGE.at(Z); const h = 1 - sm(-3.15, -3.6, Z); uNew.value.set(lobRisen(Z, sm), 2.5 * UM * (1 - sm(-20, 25, 1150 * (-2.95 - Z)))); uTone.value.set(1, 1 + .03 * h, 1 + .05 * h).multiplyScalar((1 + .12 * sm(-3.4, -4.0, Z)) * (1 - (xr ? .42 * sm(-4.82, -4.97, Z) : .62 * sm(-4.955, -5.05, Z)))); }   // (the rim goes into dusk as it passes you; on the page all behind it does, as the neighbours do)
      uDome.value.w = Z < -4.7 ? 1 : .045 * sm(-4.395, -4.44, Z); uCalm.value.w = (DIVE.xr ? .85 : .7) * (1 - (DIVE.xr ? sm(-4.6, -5.02, Z) : sm(-4.5, -4.95, Z))); uRibo.value.x = .85 * sm(-4.7, -5.0, Z);
      uFold.value.set(s / UM / uGone.value, (DIVE.ar ? .42 : .2) * uGone.value * UM / s * sm(-5.19, -5.5, Z), Math.min(1, Math.pow(10, Z + 4.7))); if (Z > -5.19) uFold.value.x = uFold.value.y = 0; else uFold.value.x *= 1 - .35 * (1 - sm(-5.19, -5.45, Z));
      CELL_WIN.fine(Z, uFine.value);
      for (const p of parts) p.at(Z, D3.px(HERE, p.size * s));
      // (in the closed view the skin melts away over the cell's far inside, which has closed behind it: AROUND.CYTO)
      gone = xr && !DIVE.ar && Z < -5.6 && Z > CELL_WIN.to(); if (gone) for (const p of parts) if (p.skin) for (const m of p.g.children) if (m.visible) D3.melt(m.material, Infinity, .5 + .5 * sm(-5.6, -5.84, Z), 1, 0);
    },
    load(Z) { return parts.filter(p => p.g.draws).map(p => { let m = null; p.g.traverse(o => { if (!m && o.isMesh && o.visible) m = o.material; }); return { family: p.name === 'cell.skin' ? 'wet' : 'dry', name: p.name, share: p.share(Z), over: p.over || 1, ops: D3.ops(m).f }; }); },
    counts(Z) {
      const c = { draws: 0, tris: 0, points: 0, segs: 0, glass: gone ? 1 : 0, models: [] }, s = Math.pow(10, L - Z) * UM;
      for (const p of parts) { c.draws += p.g.draws; c.tris += p.g.tris; const w = p.wide || D3.px(HERE, p.size * s), st = FORMS.stats(p.name), l = st.px || [8]; c.models.push({ name: p.name, px: w, level: p.g.draws ? Math.max(0, l.findIndex(q => w >= q)) : -1, levels: l.map((q, i) => ({ px: q, tris: st.tris ? st.tris[i] : 0 })), here: p.g.draws > 0 }); }
      return c;
    },
    sdf: p => Math.max(Math.abs(p[0]) - HX[0], Math.abs(p[1]) - HX[1], Math.abs(p[2]) - HX[2]), contains(p, r = 0) { return set.sdf(p) + r <= 1e-12; },
    cover(Z, view = 1) { const s = Math.pow(10, L - Z), F = dqRot(DIVE.Q.cell, set.F || [0, 0, 0]); return diveDiscCover(Math.hypot(F[0], F[2]) * s, s * 1.13, view); },
  });
};
