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
struct CwR { highp vec3 foot, rim, t, n; highp float lift; };
CwR cwWall(highp vec2 d, highp float end, highp float o, highp float R, highp float y) {   // (end: cwOut(d), the cell's own outline there)
  CwR w; highp float h = cwLift(d); w.lift = h;
  w.foot = vec3((vec2(NUCX, NUCZ) + d * o) * uWide, -0.5 - 0.7 * smoothstep(0.05, 0.6, h)).xzy; w.rim = vec3((vec2(NUCX, NUCZ) + uMid.xy + d * R) * uWide, y + h).xzy;
  w.rim.xz = mix(w.rim.xz, vec2(0.0, uOver.y) + d * uOver.z * (0.94 + 0.10 * d.x * d.y + 0.07 * d.x * (4.0 * d.x * d.x - 3.0)), cwOver(d));
  highp vec2 e = -d; highp float l = max(dot(w.rim.xz - (vec2(NUCX, NUCZ) + d * end) * uWide, e), 0.05), x = max(h, 0.0) / (2.5 * l), a = 1.5708 * x * x / (1.0 + x * x);
  w.t = vec3(e * cos(a), sin(a)).xzy; w.n = vec3(-e * sin(a), cos(a)).xzy; return w;
}
highp vec3 cwOn(CwR w, highp float v, out highp vec3 up) {   // (up: which way it runs there, a unit long)
  highp float u = 1.0 - v, j = 0.55 * (w.rim.y - w.foot.y), k = 0.45 * distance(w.rim, w.foot); highp vec3 a = w.foot + vec3(0.0, j, 0.0), b = w.rim - w.t * k;
  up = normalize(u * u * vec3(0.0, j, 0.0) + (2.0 * u * v) * (b - a) + (v * v * k) * w.t); return u * u * (u * w.foot + 3.0 * v * a) + v * v * (3.0 * u * b + v * w.rim);
}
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
  wide(Z, xr = DIVE.xr) { const e = this.ease; return xr ? 1 + 1.02 * e(-4.06, -4.62, Z) * (1 - e(-5.2, -5.95, Z)) : 1 + .5 * e(-4.57, -5.02, Z); },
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
// WHERE A PLACE OF THE CELL IS DRAWN (ceRide: one text for the still piece and for all that is round). mc: the place, or the middle of the thing it belongs to. As it is drawn wider (CELL_WIN.wide) it is
// drawn higher and deeper too, about the hollow's surface: k times as large (g), and moved up or down (y). Under the skin the cell lies low (rise: models/cell-place.mjs has the same numbers; DROP: lower still
// towards the wall), and dim (lit); inside the window it comes up to its place. In the bowl it stands as high as its own hollow goes, but never through the skin round it
const CELL_RIDE = CELL_WIN.glsl + `uniform highp float uRide, uUpto, uSpread; uniform highp vec3 uFold; uniform vec2 uRibo;
struct CeR { highp float g, y, edge; float lit; highp vec3 dn; };
CeR ceRide(highp vec2 mc) {
  CeR R; highp vec2 a = mc - vec2(NUCX, NUCZ); highp float l = length(a) + 1e-5; highp vec2 d1 = a / l; highp float o1 = cwOut(d1), o = l / o1, g = pow(max(o * 2.6, 1.0), uSpread) * (1.0 - 0.10 * uBowl.w * smoothstep(0.55, 1.0, o));
  highp vec2 k = vec2(1.0, a.y < 0.0 ? RN : RS), b = a * k; highp float r = sqrt(sqrt(dot(b * b, b * b))) + 1e-6, e = max(r - RFROM, 0.0), w = mix(RSIDE, RSEAT, smoothstep(RA, RB, mc.y / (length(mc) + 1e-6))), up1 = w * e * e / (e + RSOFT);
  R.g = g; R.y = (g - 1.0) * (up1 * (uBowl.w - 1.0) - 0.16); R.lit = 1.0; R.dn = vec3(0.0);
  if (uWin.x < 1.99) { highp float hold = 1.0 - smoothstep(1.6, 1.98, uWin.x);   // (in a headset it is let go of slowly, Z -5.38 to -5.56, as the skin over it has gone: at one stroke the far ridge stood up in a step)
    highp float lift = cwLift(d1), fo = 0.85 * o1 * uWide, ri = mix((dot(uMid.xy, d1) + min(cwRim(d1) - 0.03, 0.85 * o1 - 0.10)) * uWide, dot(vec2(0.0, uOver.y) - vec2(NUCX, NUCZ) * uWide, d1) + 0.97 * uOver.z, cwOver(d1)),
      f1 = clamp((fo - l * g / uOver.w) / max(fo - ri, 0.05), 0.0, 1.0), cap = mix(-0.9 - 0.3 * smoothstep(0.05, 0.6, lift), uMid.z + lift - 0.16, f1 * (2.0 - f1)) * uOver.w - uRide, q1 = (g - 1.0 + uUpto) * up1 + 0.26 - cap;
    a -= uMid.xy; l = length(a) + 1e-5; highp float in1 = cwRim(a / l) - l - 0.10 * uBowl.w + 0.9 * max(lift, 0.0), up = smoothstep(WLOW0, WLOW1, in1), low = 1.0 - mix(up, 1.0, uBowl.w) * uUpto;
    R.y -= hold * (low * up1 + mix((1.0 - up) * (DROP1 * smoothstep(0.34, 0.66, r) + DROP2 * smoothstep(0.66, 1.0, o)), 0.5 * (q1 + sqrt(q1 * q1 + 0.02)) * smoothstep(0.36, 0.72, r), uBowl.w));
    R.dn = (b * b * b * k * (hold * low * w * e * (e + 2.0 * RSOFT) / ((e + RSOFT) * (e + RSOFT) * r * r * r))).xyy; R.lit = mix(1.0, smoothstep(-0.10, 0.20, in1 + SHADE * dot(uKey.xz, a / l)), hold);
  }
  R.edge = length(mc) * g * uFold.x; return R;
}
highp vec3 ceEye() { return (uEyeC - uDraw[3].xyz) * mat3(uDraw) / dot(uDraw[0].xyz, uDraw[0].xyz); }   // (the eye in the cell's own units)
`;
// THE STILL PIECE. What every corner carries: vKind.x the part (1 rough ER, 2 the ground, 4 smooth ER, 5 Golgi, 9 opened mitochondria, 10 our stand-in for the nucleus), vKind.w on the rough ER how thick its
// ribosomes stand there. d3Move turns the two into what a pixel needs: x which part's look (1 rough ER, 2 the ground, else 0), w how strong its small things show.
// uFold: near its last edge (uGone) the ground bends down, so that in AR it ends as the back of a hill and not as a cut
const ROOM_MOVE = `varying vec3 vHalf; uniform highp vec3 uSweep; uniform highp vec4 uDome; uniform vec4 uCalm;
highp vec2 ceMid(vec3 p) { if (vKind.x > 9.5) p = mix(p, uDome.xyz, uDome.w); return mix(p.xz, vUv * 2.56 - vec2(1.36, 1.28), step(8.5, vKind.x) * step(vKind.x, 9.5)); }   // (what a corner rides with: its own place, or the middle of the opened body it belongs to)
void ceStill(inout vec3 p, inout vec3 n, highp vec2 mc, CeR R, highp vec3 eye) {
  highp float back = 0.0; if (uSweep.z != 0.0) { highp float a = 2.0 * (uSweep.x - length(p) * uSweep.y); vMelt = uSweep.z > 0.0 ? a : 2.0 - a; back = uSweep.z > 0.0 ? 0.0 : clamp(a, 0.0, 1.0); }   // (the finer size comes in from the focus outwards: SWEEP)
  if (vKind.x > 9.5) p = mix(p, uDome.xyz, uDome.w);   // (it sinks into the real one, and is gone in there)
  float er = step(0.5, vKind.x) * step(vKind.x, 1.5), one = step(8.5, vKind.x) * step(vKind.x, 9.5);
  p = p * R.g + vec3(0.0, R.y, 0.0); n = normalize(n + vec3(R.dn.x, 0.0, R.dn.y) * n.y * (1.0 - one)); { float lit = max(R.lit, step(9.5, vKind.x)); vCol.rgb *= mix(vec3(0.62, 0.50, 0.58), vec3(1.0), lit); vBake.xy *= 0.55 + 0.45 * lit; }
  highp vec3 V = eye - p; highp float far = length(V); float c = max(uCalm.w, max(0.80 * smoothstep(1.6, 0.8, RIBPX * 5.1 / far), uRibo.y * 0.60 * smoothstep(30.0, 9.0, RIBPX * 5.1 / far))) * er;   // (while the sheets are a pixel or two apart they are drawn calm, one soft tone; from a seat, where a pixel is twice as wide and nothing smooths it, they go towards it from 30 on)
  vCol.rgb = mix(vCol.rgb, uCalm.rgb, c); vBake.x = mix(vBake.x, 0.50, c); vBake.y = mix(vBake.y, 0.42, c); n = normalize(mix(n, vec3(0.0, 1.0, 0.0), 0.8 * c));
  c = one * vKind.w * 0.85 * smoothstep(7.0, 2.4, RIBPX / far); vCol.rgb = mix(vCol.rgb, FOLDC, c); vBake.xy = mix(vBake.xy, vec2(0.72), c);   // (an opened mitochondrion's folds and its double wall while they are a pixel or two wide: one soft line, no blinking)
  { float w = er * smoothstep(-5.55, -6.10, uZ); vBake.x = max(vBake.x, 0.42 * w); vBake.y = max(vBake.y, 0.10 * w); vCol.rgb = max(vCol.rgb, vec3(0.150, 0.066, 0.100) * w); }   // (so near that a gap between two sheets is as wide as your hand: the crowd in it sends light back, it is no black slit)
  // (its satin, a corner at a time: a broad soft light where the lamp lies, and along every edge that turns away the thing's own colour, lighter; from a seat the further off the less, or thin bright edges crawl)
  V /= far; float h = max(dot(n, normalize(V + uKey)), 0.0), g = 1.0 - max(dot(n, V), 0.0), face = 1.0 - 0.55 * g * uRibo.y; h *= h; h *= h; h *= h; g *= g; vCol.rgb *= 1.0 + (0.30 * h + 0.55 * g * vBake.x) * mix(1.0, smoothstep(1.2, 8.0, RIBPX / far), uRibo.y);
  // (at the edge the ground bends down; sheets bend with it, but a body tips over as one piece about its own middle, and has shrunk into the ground before the edge comes: nothing is cut through)
  mc *= R.g; highp float d = length(vec3(mc.x, p.y * (1.0 - one), mc.y)) * uFold.x, o = max(d - 0.62, 0.0) * 2.5; p.y -= o * o * uFold.y; o = one * smoothstep(0.78, 0.94, d); p.xz = mix(p.xz, mc, o); p.y -= 0.075 * one * smoothstep(0.48, 0.95, d) - uRide;
  if (back > 0.0) p -= 0.03 * back * (eye - p);   // (where the other size leaves it draws back along the ray, behind the finer one)
  vHalf = V; vKind.w *= er * uRibo.x * smoothstep(2.6, 5.5, RIBPX / far * face); vKind.x = er > 0.5 ? 1.0 : vKind.x > 1.5 && vKind.x < 2.5 ? 2.0 : 0.0; if (er > 0.5) vUv = vec2(vUv.x * 64.0, vUv.y) * RIBN;
}`;
const CELL_NUM = (C, t) => { for (const [k, col] of [['LILAC', '#a28fd0'], ['FOLDC', '#d9854f']]) t = t.split(k).join('vec3(' + D3.lin(col).map(v => v.toFixed(4)) + ')'); const k = 12.5, at = C.nucleus.at.map(v => v * 1e6 / k), N = { NUCX: at[0], NUCZ: at[2], RFROM: 4.2 / k, RSOFT: 2.6 / k, RSIDE: .74, RSEAT: .06, RA: .25, RB: .92, RN: 12.5 / 11.6, RS: 12.5 / 16.5, DROP1: 1.3 / k, DROP2: 4.2 / k, WLOW0: -.6 / k, WLOW1: 6.2 / k, SHADE: .10, RIBN: 1 / .040, RIBPX: 1295 * .040 / k }; return (D3.melt ? '' : 'float vMelt;') + t.replace(/\b(NUCX|NUCZ|RFROM|RSOFT|RSIDE|RSEAT|RA|RB|RN|RS|DROP1|DROP2|WLOW0|WLOW1|SHADE|RIBN|RIBPX)\b/g, m => { const v = N[m].toFixed(6); return v[0] === '-' ? '(' + v + ')' : v; }); };
// ALL THAT IS ROUND (cell.rounds, models/cell-place.mjs `spine` and `girth`: the same lines): a tube with round ends about a bent line, made here out of a few numbers a copy and a net that knows only how far
// along a corner is (y: -1 to 1 the tube, past it its round end) and how far round (x). The net always covers the side that looks at you and a little more, so its outline is
// round at every size and nothing is spent on its back. iPos: middle, girth; iQuat: along, up, across; iForm: half its line, bow, ess, sag; iLook: kind, seed, from which Z on, a ribosome's w: until which Z.
// Kinds: 0 mitochondria, 1 lysosomes, 2 peroxisomes, 3 fat, 4 coated bubbles, 5 sugar, 6 the grains in an opened one, 7 ribosomes by the focus
const TUBE_MOVE = `attribute highp vec4 iForm, iLook; uniform highp vec2 uHood;
void ceRound(inout vec3 p, inout vec3 n, inout vec4 at, CeR R, highp vec3 eye) {
  highp float kind = iLook.x, born = iLook.z > 150.0 ? 1.0 - 0.56 * smoothstep(0.0, 0.10, iLook.z - 200.0 - uZ) : smoothstep(0.0, 0.10, iLook.z - uZ) * (kind > 6.5 ? smoothstep(iLook.w, iLook.w + 0.06, uZ) : 1.0), h = iForm.x, t = clamp(p.y, -1.0, 1.0), la = 1.570796 * (p.y - t), sl = sin(la), cl = max(cos(la), 1e-4), mito = 1.0 - step(0.5, kind), ph = 6.2832 * iLook.y;
  vec3 r = 2.0 * iQuat.xyz, A = vec3(1.0 - r.y * iQuat.y - r.z * iQuat.z, r.x * iQuat.y + r.z * iQuat.w, r.x * iQuat.z - r.y * iQuat.w), U = vec3(r.x * iQuat.y - r.z * iQuat.w, 1.0 - r.x * iQuat.x - r.z * iQuat.z, r.y * iQuat.z + r.x * iQuat.w), S = cross(A, U); float tt = t * t - 0.333333;
  // (iLook.w: on the skin from inside, round the seat: iPos.xy says which way it lies and how far up, z how far off the wall: HOOD_MOVE)
  highp vec3 base, c0 = iPos.xyz; highp float sc, edge = 0.0; float lit = 1.0;
  if (iLook.w > 0.5) {
    highp float az = 6.2831853 * iPos.x, k; highp vec2 d = vec2(cos(az), sin(az)); k = uHood.x * (1.0 - 0.3 * smoothstep(0.0, 0.8, d.y)); highp float end = cwOut(d), oo = min(0.87 * end, cwRim(d) - 0.09); CwR w = cwWall(d, end, oo - 0.11, oo, uMid.z); float up = smoothstep(0.10, 0.75, w.lift); w.rim -= w.n * mix(uHood.y, 0.15, up) + w.t * 0.15; k *= up;
    highp vec3 b, c = cwOn(w, iPos.y, b), a = vec3(-d.y, 0.0, d.x), i = cross(a, b); sc = k * uOver.w; base = c * uOver.w; A = a * A.x + b * A.y + i * A.z; U = a * U.x + b * U.y + i * U.z; S = cross(A, U); c0 = i * iPos.z;
  } else { sc = R.g; base = vec3(0.0, R.y, 0.0); edge = R.edge; lit = R.lit;
    c0 += step(0.5, kind) * step(kind, 4.5) * 0.0030 * vec3(sin(uT * 0.7 + 7.0 * ph), 0.5 * sin(uT * 0.9 + 3.0 * ph), cos(uT * 0.6 + 5.0 * ph)); }   // (it lives, by the story's own time: small bodies sway a few hundredths of a micrometre, a mitochondrion slowly bends)
  float ess = iForm.z + 0.05 * mito * sin(uT * 0.4 + ph);
  highp vec3 c = c0 + A * (t * h) + S * (h * (iForm.y * tt + ess * sin(3.141593 * t))) + U * (h * iForm.w * tt); vec3 T = normalize(A + S * (2.0 * iForm.y * t + 3.141593 * ess * cos(3.141593 * t)) + U * (2.0 * iForm.w * t));
  highp vec3 E = (eye - base) / sc - c;
  float s = t * h / iPos.w, gi = iPos.w * (1.0 + mito * (0.075 * sin(1.7 * s + ph) + 0.045 * sin(3.1 * s + 2.3 * ph))), dg = mito * (0.1275 * cos(1.7 * s + ph) + 0.1395 * cos(3.1 * s + 2.3 * ph)) * cl;
  // (how far round from the side that faces you a corner of this row may lie before it is out of sight)
  highp float far = length(E); vec3 V = E / far, X = cross(T, V); float lx = length(X); X = lx > 1e-3 ? X / lx : U; vec3 F = cross(X, T); float up = max(dot(F, V), 0.05), w = p.x * min(acos(clamp(-sl * dot(T, V) / (cl * up), -1.0, 1.0)) + 0.12, 3.141593);
  vec3 o = (F * cos(w) + X * sin(w)) * cl + T * sl; if (p.z > 0.5) { float b = 1.570796 * p.y, a = 3.141593 * p.x; X = normalize(cross(vec3(0.31, 0.95, 0.05), V)); o = V * cos(b) + (X * cos(a) + cross(V, X) * sin(a)) * sin(b); } gi *= p.z > 0.5 ? p.z : 1.0 + p.z;   // (a ball: its net is a fan turned to you, its middle, then rings: x round, y how far out, z how much wider, so that its many-sided outline is as large as a round one; a tube: z, how much wider, less one)
  vec3 Ub = normalize(U - T * dot(U, T)), Sb = cross(T, Ub); float x = dot(o, Sb), y = dot(o, Ub), ar = abs(x) + abs(y) > 1e-3 ? atan(x, y) : 0.0;
  gi *= 1.0 + mito * 0.05 * sin(2.0 * ar + 1.3 * s + ph); p = c + o * gi * born; n = normalize(o - T * dg);
  // (its light is worked out a pixel at a time, INCELL_BODY: how far up it looks there, as its own body lies)
  vBake.xy = vec2(iTint.a, 1.0); vCol.rgb *= mix(vec3(0.62, 0.50, 0.58), vec3(1.0), lit); vBake.xy *= 0.55 + 0.45 * lit;
  // (a pixel's own: vKind.x under 0, it is round; vUv: on which fold it is, how strong the folds show there; y how far up it looks; w how strong its sheen is)
  float px = RIBPX * 25.0 * 12.5 * iPos.w * sc / (far * sc); if (kind > 6.5) vCol.rgb *= mix(1.0, iLook.y < 1.0 ? 1.0 : iLook.y < 17.0 ? 0.74 : 0.50, uRibo.y); vHalf = normalize(V + uKey); { float up1 = 0.74 * dot(n, U) + 0.63, dim = kind > 6.5 ? mix(0.6 * smoothstep(9.0, 3.5, px), 0.75 * smoothstep(60.0, 12.0, px), uRibo.y) : 0.0; up1 = mix(up1, 0.85, dim); vCol.rgb = mix(vCol.rgb * mix(vec3(0.72, 0.60, 0.66), vec3(1.0), clamp(up1, 0.0, 1.0)), LILAC, 0.7 * dim); vKind.y = up1; }   // (dim: ribosomes only a few pixels wide are drawn softly, near their sheet's own tone: hard beads in rows would flicker; from a seat sooner, and those down a sheet's side stand in the shade between two)
  vKind = vec4(-1.0, vKind.yz, kind > 2.5 && kind < 3.5 ? 0.9 : kind > 3.5 ? 0.05 : 0.10);
  { float u = s + sl; vUv = vec2(u * 2.4 + 0.42 * sin(ar * 1.3 + u * 1.9 + ph) + 0.26 * sin(ar * 2.9 - u * 2.7), mito * smoothstep(9.0, 26.0, px) * (0.55 + 0.45 * sin(1.9 * u + 1.6 * ar + 2.0 * ph))); }
  p = p * sc + base; if (iLook.w < 0.5) { highp vec2 mc = iPos.xz * sc; highp float on = step(6.5, kind), d = mix(edge, length(c0 * sc + base) * uFold.x, on), fo = max(d - 0.62, 0.0) * 2.5; p.y -= fo * fo * uFold.y; fo = (1.0 - on) * smoothstep(0.78, 0.94, d); p.xz = mix(p.xz, mc, fo); p.y -= 0.075 * (1.0 - on) * smoothstep(0.48, 0.95, d) - uRide; }   // (a ribosome goes wherever its sheet does, ceStill: it never sinks away from it)
  at = vec4(0.0, 0.0, 0.0, 1.0);
}`;
// ONE PROGRAM FOR ALL THE CELL: the still piece goes to the card as a crowd of one (ONLY: iLook.x under 0). What a pixel adds:
// the ribosomes: round knobs in rows, every second row half a step on, drawn where they are two pixels and more, by their number and not by a picture (vUv: places in rows). The cytosol: a crowd of
// round grains at two sizes, one the shared grain has, one a read twice as coarse. What is round: among its neighbours it is in their shade, the more the further down (low); its outer skin is thin:
// along its edge it is lighter (e), and where you look straight at it the folds of the inner skin show through, dark, soft and uneven, none all round
const INCELL_MOVE = C => CELL_NUM(C, CELL_RIDE + ROOM_MOVE + TUBE_MOVE + `
void d3Move(inout vec3 p, inout vec3 n, inout vec4 at, inout vec4 q) {   // (where it is drawn, and from where it is seen, is asked once, for whichever it is: asked in each of the two, a Quest 3 took 0.2 s over this one program)
  bool still = iLook.x < -0.5; highp vec2 mc = still ? ceMid(p) : iPos.xz; CeR R = ceRide(mc); highp vec3 eye = ceEye(); if (still) ceStill(p, n, mc, R, eye); else ceRound(p, n, at, R, eye);
}`);
const INCELL_BODY = () => `varying vec3 vHalf;
void d3Body(inout Surf s, vec3 L) {
  if (vKind.x < 0.0) {
    float c = max(dot(s.N, normalize(vV)), 0.0), e = 1.0 - c, low = clamp(vKind.y, 0.0, 1.0), h = max(dot(s.N, vHalf), 0.0), k = clamp(2.8 * abs(fract(vUv.x) - 0.5) - 0.36, 0.0, 1.0); h *= h; h *= h; h *= h; h *= h;
    s.ao *= 0.16 + 0.84 * low; s.sun *= low * low; s.alb = s.alb * (1.08 - vUv.y * c * k + e * e * low) + 0.3 * vKind.w * h;
  } else if (vKind.x > 1.5) { float c = texture(uGrain, vec3(L.xz * 7.0, 7.0)).z; s.alb *= (0.45 + 0.75 * d3G.z + 0.75 * c) * mix(vec3(0.86, 0.84, 1.16), vec3(1.14, 1.02, 0.80), smoothstep(0.35, 0.65, c)); }
  else {
    highp vec2 g = vUv; g.x += 0.5 * floor(g.y); vec2 f = fract(g) - 0.5; float r = dot(f, f), a = vKind.w * clamp(2.2 - 16.0 * r, 0.0, 1.0) * step(fract(floor(g.x) * 0.0917 + floor(g.y) * 0.618), 0.74);
    s.alb = mix(s.alb * (0.90 + 0.20 * d3G.z), vec3(${D3.lin('#e2b3a4').map(v => v.toFixed(4))}) * (1.15 - 5.5 * r - 0.9 * f.y), a);
  }
}`;
const ONLY = { iPos: [0, 0, 0, 1], iQuat: [0, 0, 0, 1], iTint: [1, 1, 1, 1], iWin: [99, -99], iForm: [0, 0, 0, 0], iLook: [-1, 0, 99, 0] };
const cellOnly = g => { for (const k in ONLY) if (!g.attributes[k]) g.setAttribute(k, ONLY[k].isBufferAttribute ? ONLY[k] : new THREE.InstancedBufferAttribute(new Float32Array(ONLY[k]), ONLY[k].length)); return g; };
// the skin from inside, round the seat (a headset's alone), and all that hangs on it: placed by the bowl (CELL_WIN). A corner says which way it lies (aUv.x, a turn),
// how far up from the foot to the rim (aUv.y) and where from there: along the wall, up it, inwards. uHood: how large the bodies are drawn, how far under the lip the wall ends while it is low
const HOOD_MOVE = CELL_WIN.glsl + `
uniform highp vec2 uHood;
void d3Move(inout vec3 p, inout vec3 n, inout vec4 at, inout vec4 q) {
  highp float az = 6.2831853 * vUv.x, v = vUv.y, k; highp vec2 d = vec2(cos(az), sin(az)); k = vKind.x < 0.5 ? 1.0 : uHood.x * (1.0 - 0.3 * smoothstep(0.0, 0.8, d.y)); highp float end = cwOut(d), o = min(0.87 * end, cwRim(d) - 0.09);
  CwR w = cwWall(d, end, o - 0.11, o, uMid.z); float up = smoothstep(0.10, 0.75, w.lift); w.rim -= w.n * mix(uHood.y, 0.15, up) + w.t * 0.15; if (vKind.x > 0.5) k *= up;
  highp vec3 b, c = cwOn(w, v, b), a = vec3(-d.y, 0.0, d.x), i = cross(a, b);
  p = (c + (a * p.x + b * p.y + i * p.z) * k) * uOver.w; n = a * n.x + b * n.y + i * n.z;
}`;
// (the wall wears the picture of the closed cell, which the shells further out wear too: models/around-cell.mjs; WALL of it round you)
const HOOD_BODY = () => { const [a, b, c] = ['#7488b0', '#6a3c48', '#c4683f'].map(h => 'vec3(' + D3.lin(h).map(v => v.toFixed(4)) + ')'); return `
uniform highp sampler2DArray uRelief;
void d3Body(inout Surf s, vec3 L) {
  if (vKind.x < 0.5) { vec4 a = texture(uRelief, vec3(vUv * vec2(10.0, 1.9), 0.0)); float t = 2.0 * a.z, g = 2.0 * a.y - 1.0; s.alb *= mix(mix(${a}, ${b}, min(t, 1.0)), ${c}, max(t - 1.0, 0.0)) * (1.0 + 0.7 * g); s.ao *= a.x; s.sun *= a.x * a.x; }
}`; };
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
  { float az = atan(d.y, d.x), wide = smoothstep(0.15, 0.7, uWin.x); T *= 1.0 + 0.24 * sin(2.0 * az + 0.6) + 0.17 * sin(3.0 * az + 2.1) + wide * (0.12 * sin(5.0 * az + 4.0) + 0.06 * sin(11.0 * az)); R -= 0.010 * uWin.y * wide * sin(9.0 * az + 1.7 * sin(2.0 * az)); }   // (the lip: thick here and thin there, with a few small folds once it is wide: while it is small they were a ragged edge)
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
  highp float yr = base + cwDome(R + 0.42 * T, ro, c, R) * h, end = cwOut(d); CwR w = cwWall(d, end, ro, R, mix(yr, uMid.z, uBowl.w));
  if (vKind.x > 1.5 && (vKind.x < 2.5 || uBowl.w > 0.5)) {   // (the lip, across the skin's own direction there; in the bowl cell.far is the skin from inside, and the dark behind the lip folds away under it)
    highp float a = r - R, b = base + y * h - yr; if (uBowl.w > 0.5) { if (vKind.x > 2.5) { a = 2.4 * T; b = -max(1.85 * T * h, 0.24 * uWin.y); } a = min(a, 0.5 * T) + 0.3 * max(a - 0.5 * T, 0.0); }
    p = w.rim - w.t * (a * uWide) + w.n * b; { float k1 = dot(n.xz, l); n = normalize(vec3(l - d, 0.0).xzy * k1 - w.t * k1 + w.n * n.y); }
  } else {
    p = vec3((vec2(NUCX, NUCZ) + d * r) * uWide, base + y * h).xzy;
    if (vKind.x < 0.5) { float f = 1.0 - clamp((r - R) / (ro - R), 0.0, 1.0), g1 = f * f; p += g1 * (w.rim - vec3((vec2(NUCX, NUCZ) + d * R) * uWide, yr).xzy); n = normalize(mix(n, w.n, g1)); if (uBowl.w > 0.5) { float b1 = smoothstep(0.06, 0.5, w.lift); highp float r1 = mix(ro, R - 0.02, min(f / 0.45, 1.0)); highp vec3 p1 = vec3((vec2(NUCX, NUCZ) + d * r1) * uWide, base + cwDome(r1, ro, c, R) * h).xzy; highp vec3 up; w = cwWall(d, end, R - 0.02, R, uMid.z); p = mix(p, mix(p1, cwOn(w, clamp(0.35 + 0.65 * (f - 0.45) / 0.55, 0.0, 1.0), up), smoothstep(0.36, 0.56, f)), b1); } }
  }
  p *= uOver.w;
  vUv = (d * r / (34.0 * WU) + vec2(0.4722, 0.4826)) * vec2(0.25, 0.5); vCol.rgb *= uTone; vKind.y *= uNew.x * min(uTone.x, 1.0);
}`;
const SKIN_BODY = `
uniform sampler2D uLids; uniform vec4 uFine;
void d3Body(inout Surf s, vec3 L) { float w = vKind.w; s.alb *= (texture(uLids, vUv).rgb * (2.0 * w) + (1.0 - w)) * (uFine.x * texture(uLids, vUv * 7.0).g + uFine.y); s.rough = max(s.rough, uFine.z); s.wet *= uFine.w; }`;
const HOOD_NUM = C => SKIN_NUM(C, HOOD_MOVE);
const SKIN_NUM = (C, t) => { const k = 12.5, at = C.nucleus.at.map(v => v * 1e6 / k), N = { NUCX: at[0].toFixed(6), NUCZ: at[2].toFixed(6), WU: (1 / k).toFixed(6), PLANEC: (2.27 / k).toFixed(6), LIPC: 'vec3(' + D3.lin('#d39a8c').map(v => v.toFixed(5)) + ')' }; return t.replace(/\b(NUCX|NUCZ|WU|PLANEC|LIPC)\b/g, m => (N[m][0] === '-' ? '(' + N[m] + ')' : N[m])); };
// The nets the round things wear: [columns, rows over a round end, rows along the tube], and from how many pixels of its width on (the first three the bodies', the others the small balls': corners round, rings). The rows make the outline, so the columns are few; the last on each side lies just behind the outline (further behind it, and a coarse net was 7 % too narrow: it jumped where a finer one took over). And which copies are drawn at Z, in which net: worked out at the load for
// every step of the fall (as sets/nucleus.js does it), the nearest first, one list for the page and one for a headset; a copy changes nets where a step begins, and since every net lies on the same surface nothing shows
const TUBES = [{ net: [9, 7, 10], px: 170 }, { net: [6, 4, 8], px: 60 }, { net: [4, 3, 3], px: 0 }, { net: [12, 2], px: 60 }, { net: [12, 1], px: 15 }, { net: [7, 1], px: 0 }], TUBE_STEP = .1, TUBE_Z = [-4.2, -6.7];
const tubeNet = ([cols, end, mid]) => {
  const Y = [], ball = mid === undefined; for (let i = 0; i < end; i++) Y.push(-2 + i / end); for (let i = 0; i < mid; i++) Y.push(-1 + 2 * i / mid); for (let i = 0; i <= end; i++) Y.push(1 + i / end); if (ball) { Y.length = 0; for (let i = 0; i <= end; i++) Y.push(i / end); } const side = ball ? cols : 4 * end, wide = 1 / Math.sqrt(Math.sin(2 * Math.PI / side) * side / 2 / Math.PI) - (ball ? 0 : 1), n = Y.length * (cols + 1), pos = new Float32Array(3 * n), idx = [], g = new THREE.BufferGeometry(), full = (w, T, v) => { const a = new T(w * n); for (let i = 0; i < n; i++) a.set(v, w * i); return a; }, put = (k, w, a, norm) => g.setAttribute(k, new THREE.BufferAttribute(a, w, norm));
  Y.forEach((y, j) => { for (let i = 0; i <= cols; i++) { pos.set([2 * i / cols - 1, y, wide], 3 * (j * (cols + 1) + i)); if (j && i) { const a = j * (cols + 1) + i, b = a - 1, c = a - cols - 1, d = c - 1; if (ball) { if (end === 1) idx.push(a, d, b); else if (!(i & 1)) { if (j === 1) idx.push(a, 0, a - 2); else idx.push(b, c - 2, b - 1, b, c, c - 2, a, c, b); } } else { if (j < Y.length - 1) idx.push(a, b, c); if (j > 1) idx.push(b, d, c); } } } });   // (at its two ends a row is one point: half its triangles are none; a ball's inner ring has every other corner alone: its outline is as round, and a third fewer triangles)
  put('position', 3, pos); put('aN', 2, full(2, Int16Array, [0, 32767]), true); put('aUv', 2, full(2, Uint8Array, [0, 0]), true); put('aCol', 4, full(4, Uint8Array, [255, 255, 255, 150]), true); put('aBake', 4, full(4, Uint8Array, [255, 255, 0, 0]), true); put('aKind', 4, full(4, Uint8Array, [0, 40, 5 + 32 * 3, 0]), true); g.setIndex(idx); g.userData = { box: [[0, 0, 0], [1, 1, 1]], thickMax: 1, tris: idx.length / 3 }; g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 9); return g;
};
function* tubeRuns(name, C, mat, ends) {   // (ends: how far from the focus there still is cell at Z, view units)
  const T = FORMS.anchor('cell.rounds'), k = 1 / 12.5, all = []; const TONES = { 4: ['#a7b3c9', '#d7b3b0'], 5: ['#d9a544', '#a8712c'], 6: ['#5a2420', '#5a2420'], 7: ['#dcae9c', '#c08a86'] }, col = h => D3.lin(h).map(Math.sqrt);
  for (const b of T.big) all.push({ at: [b[0] * k, b[1] * k, b[2] * k, b[3] * k], q: b.slice(4, 8), form: [b[8] * k, b[9], b[10], b[11]], kind: b[12], seed: b[13], tint: b.slice(14, 17).map(Math.sqrt) }); yield;
  for (const [i, b] of T.small.entries()) { if (i % 60 === 59) yield; const [p, q] = TONES[b[4]].map(col), f = (b[5] * 7.3) % 1, one = (x, y, z, r, g) => ({ at: [x * k, y * k, z * k, r * k], q: [0, 0, 0, 1], form: [0, 0, 0, 0], kind: b[4], seed: b[5], tint: p.map((v, i) => Math.min(1, (v + (q[i] - v) * f) * g)) }), e = one(b[0], b[1], b[2], b[3], 1); all.push(e);
    // (sugar: from 19 pixels on (52 from the seat) its rosette is drawn grain by grain, one in the middle and four to seven that lean on it: they grow out of the one ball while it shrinks to the middle one, its iLook.z 200 more)
    if (b[4] === 5) { const n = 4 + Math.floor(3.99 * f), r = b[3] * .40; e.sub = [one(b[0], b[1] + .55 * r, b[2], 1.1 * r, 1.06)]; for (let i = 0; i < n; i++) { const w = (i * 5.17 + 91 * b[5]) % 1, a = 6.2832 * ((i + .35 * w) / n + b[5]); e.sub.push(one(b[0] + 1.42 * r * Math.cos(a), b[1] + r * (.45 * w - .5), b[2] + 1.42 * r * Math.sin(a), r * (.86 + .26 * w), .90 + .16 * w)); } } } yield;
  const runs = [], N = Math.ceil((TUBE_Z[0] - TUBE_Z[1]) / TUBE_STEP), nets = TUBES.map(t => tubeNet(t.net)), E = [0, 0, 0], E0 = [0, 0, 0], ux = C.nucleus.at.map(v => v * 1e6 * k), outer = (x, z) => { const l = Math.hypot(x, z) + 1e-5, a = Math.abs(x / l) / (.99 - .075 * z / l), b = Math.abs(z / l) / 1.095; return l * Math.pow(a ** 4 + b ** 4, .25); };
  // (ceRide's up1: how high the cell climbs there. On the page it is drawn that much lower, low(e, ..): offPage has to know)
  const rise = (x, z) => { const a = x - ux[0], b = (z - ux[2]) * (z < ux[2] ? 12.5 / 11.6 : 12.5 / 16.5), r = Math.pow(a ** 4 + b ** 4, .25), o = Math.max(r - 4.2 * k, 0), t = Math.min(1, Math.max(0, (z / (Math.hypot(x, z) + 1e-6) - .25) / .67)); return (.74 - .68 * t * t * (3 - 2 * t)) * o * o / (o + 2.6 * k); }, upto = Z => { const x = Math.min(1, Math.max(0, (-4.92 - Z) / .32)); return x * x * (3 - 2 * x); }, low = (e, g, Z) => (g - 1) * (e.up + .16) + (1 - upto(Z)) * e.up;
  // (those on the wall: all of them, always, the larger ones in a finer net)
  for (const b of T.wall) all.push({ wall: 1, at: [b[0], b[1], b[2] * k, b[3] * k], q: b.slice(4, 8), form: [b[8] * k, b[9], b[10], b[11]], kind: b[12], seed: b[13], tint: b.slice(14, 17).map(Math.sqrt) });
  // (a ribosome on a sheet's side: its own sheet stands before it. Asked for where the eye is at a step's beginning, middle and end)
  const E1 = [0, 0, 0], behind = (E, e, x, y, z) => { const a = (Math.floor(e.seed) - 1) * Math.PI / 8; return (Math.cos(a) * (E[0] - x) + Math.sin(a) * (E[2] - z)) * (e.seed < 17 ? -.45 : -.95) > E[1] - y; };
  // (from the seat one that would come between your eyes and the ladder, where its sheet goes by just under the ruler, draws in before it does. u: a view unit. The wedge is the one of the test T: at your eyes as wide as your head moves)
  const B = SCALE.xr, D = Math.hypot(B.at[0], DNA_SEAT[2] - B.at[2]), fx = B.at[0] / D, fz = (B.at[2] - DNA_SEAT[2]) / D, wide = B.win + .08, back = D * .194 / (wide - .194), eye = DNA_SEAT[1] - B.at[1];
  const before = (p, u) => { const x = p[0] / u, y = p[1] / u - DNA_SEAT[1], z = p[2] / u - DNA_SEAT[2], r = p[3] / u, d = x * fx + z * fz, t = (d + back) / (D + back); return d < D && t > 0 && Math.abs(z * fx - x * fz) < wide * t + r && y > (B.ry - .02 - eye) * t - r && y < (B.top + .06 - eye) * t + r; };
  for (const xr of [true, false, 'wall']) {
    const L = TUBES.map(() => []), from = TUBES.map(() => []); for (const [j, e] of all.entries()) if (!(e.wall > 0)) { if (j % 500 === 499) yield; e.o = Math.max(1, 2.6 * outer(e.at[0] - ux[0], e.at[2] - ux[2])); e.born = e.split = null; e.up = xr ? 0 : rise(e.at[0], e.at[2]); if (e.kind === 7) { e.wall = -99; if (xr) for (let Z = -6.22; Z > -6.6 && e.wall < -9; Z -= .03) if (before(e.at, Math.pow(10, Z) * 5e5 * k)) e.wall = Z + .03; } }
    if (xr === 'wall') all.filter(e => e.wall > 0).forEach(e => L[2].push([0, e, 99]));
    else for (let i = 0; i < N; i++) {
      yield; let turn = 0; const Z = TUBE_Z[0] - (i + .5) * TUBE_STEP, u = Math.pow(10, Z) / 2 * 1e6 * k, W = CELL_WIN.wide(Z, xr), sp = 1.0466 * Math.log(W), list = TUBES.map(() => []); nucEye(xr, Z, u, E); const Z0 = Z + TUBE_STEP / 2, u0 = Math.pow(10, Z0) / 2 * 1e6 * k, sp0 = 1.0466 * Math.log(CELL_WIN.wide(Z0, xr)); nucEye(xr, Z0, u0, E0); nucEye(xr, Z - TUBE_STEP / 2, u0 * Math.pow(10, -TUBE_STEP), E1);
      for (const e of all) {
        if (++turn % 500 === 0) yield; if (e.wall > 0) break; const g = Math.pow(e.o, sp), x = e.at[0] * g, z = e.at[2] * g, y = e.at[1] * g - (xr ? 0 : low(e, g, Z)), r = e.at[3] * g, H = r + e.form[0] * g, d = Math.hypot(E[0] - x, E[1] - y, E[2] - z), px = 2590 * r / Math.max(d, .3 * u); if (px < (e.kind > 3 ? (xr ? e.kind === 7 ? 24 : 8 : 8) : 3) || (e.kind === 7 && (Z > (xr ? -5.9 : -5.7) || Z < -6.6 || e.wall > Z0 || (e.seed >= 1 && behind(E, e, x, y, z) && behind(E0, e, x, y, z) && behind(E1, e, x, y, z))))) continue;
        const from0 = i ? Z + TUBE_STEP / 2 : 99; if (e.born === null) e.born = from0; if (e.sub && e.split === null && px > (xr ? 52 : 19)) e.split = from0; if (Z < -5.2 && Math.hypot(x, z) - .5 * H > .94 * ends(Z0, xr) * u0) continue; if (!xr && offPage(E, x, y, z, H + .2 * u)) { const g0 = Math.pow(e.o, sp0); if (offPage(E0, e.at[0] * g0, e.at[1] * g0 - low(e, g0, Z0), e.at[2] * g0, H + .1 * u0)) continue; }   // (what the page still shows as the step begins stays for all of it)
        const net = (at, w) => { if (Z < -5.9) return at ? (Z < (xr ? -6.32 : -6) ? 3 : 4) : 0; let l = at; while (w < TUBES[l].px) l++; return Math.min(at + 2, l + (xr && z > E[2] ? 1 : 0)); };
        if (e.sub && e.split !== null) { const l = net(3, .42 * px), now = i && e.split === from0; if (now) list[l].push([d, e, 200 + e.split]); for (let j = now ? 1 : 0; j < e.sub.length; j++) list[l].push([d, e.sub[j], e.split]); } else list[net(e.kind > 3 ? 3 : 0, xr ? px / (e.kind === 7 ? 1.75 : 1.65) : px)].push([d, e, e.born]);
      }
      yield;
      // (a net that so few wear is no draw of its own: they go a net finer; and deep down, where much else is drawn and few are left, there are two)
      for (const l of [2, 1, 5, 4]) if (list[l].length && list[l].length < 6) { list[l - 1].push(...list[l]); list[l] = []; }
      for (const [l, q] of list.entries()) { from[l].push(L[l].length); q.sort((a, b) => a[0] - b[0]); L[l].push(...q); if (q.length > 400) yield; }
    }
    for (let l = 0; l < TUBES.length; l++) {
      yield; const n = L[l].length; if (!n) continue; const A = {}, put = function* (key, w, T1, norm, fn) { const a = new T1(w * n); for (let i = 0; i < n; i++) { if (i % 1500 === 1499) yield; a.set(fn(L[l][i][1], L[l][i]), w * i); } yield; A[key] = [new THREE.InstancedInterleavedBuffer(a, w, 1), w, norm]; };
      yield* put('iPos', 4, Float32Array, false, e => e.at); yield* put('iQuat', 4, Int16Array, true, e => e.q.map(v => Math.round(v * 32767))); yield* put('iForm', 4, Float32Array, false, e => e.form); yield* put('iLook', 4, Float32Array, false, (e, q) => [e.kind, e.seed, q[2], e.wall || 0]); yield* put('iTint', 4, Uint8Array, true, e => [...e.tint.map(v => Math.round(255 * v)), 255]);
      const win = new THREE.InstancedBufferAttribute(new Float32Array([99, -99]), 2, false, 1e6), G = []; for (let i = 0; i < (xr === 'wall' ? 1 : N); i++) { if (i % 5 === 4) yield; const m = xr === 'wall' ? n : (i + 1 < N ? from[l][i + 1] : n) - from[l][i], g = new THREE.InstancedBufferGeometry(); g.name = `${name} ${l} ${i}`; g.index = nets[l].index; for (const key in nets[l].attributes) g.setAttribute(key, nets[l].attributes[key]); for (const key in A) g.setAttribute(key, new THREE.InterleavedBufferAttribute(A[key][0], A[key][1], (from[l][i] || 0) * A[key][1], A[key][2])); g.setAttribute('iWin', win); g.userData = nets[l].userData; g.boundingSphere = nets[l].boundingSphere; g.instanceCount = m; G.push(g); }
      yield; const mesh = new THREE.Mesh(G[0], mat(G[0], xr)); mesh.name = (xr === 'wall' ? 'cell.wall ' : name + ' ') + l; mesh.frustumCulled = false; mesh.visible = false; mesh.renderOrder = .5 + .01 * l; runs.push({ xr, mesh, G, tris: nets[l].userData.tris });
    }
  }
  return runs;
}
SETS.cell = function (K) {
  const set = K.newSet('cell'), C = PL.cell, L = ZL(DIVE_LKEY.cell), U = Math.pow(10, L) / 2, UM = 1e-6 / U, u = D3.u, lin = D3.lin, sm = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
  // (PLANE and reach are models/cell-place.mjs's: how far from the focus there still is cell, in view units)
  const PLANE = 2.27, NEAR = -6.1, TO = -6.8, reach = Z => (Z >= -5.19 ? 1e4 : 6.4 * Math.pow(10, .22 * Math.pow(Math.max(0, 1 - (-5.19 - Z) / .16), 2) - 1.02 * Math.pow((-5.19 - Z) / 1.56, 4.6))), ends = (Z, xr) => Math.max(reach(Z), xr && Z < -5.19 ? 12 * (1 - sm(-5.46, -5.98, Z)) : 0), V4 = (x, y, z, w) => ({ value: new THREE.Vector4(x, y, z, w) });
  const BOWL = {}, uBowl = V4(0, 0, 0, 0), uOver = V4(0, 0, 1, 1), uWinR = V4(0, 0, 0, 0), uMid = { value: new THREE.Vector3() }, uHood = { value: new THREE.Vector2(1, 1) }, uShare = { value: 0 }, uClose = { value: new THREE.Vector2(1e3, 2e3) }, parts = [], uGone = { value: 1e4 }, uRide = { value: 0 }, uFold = { value: new THREE.Vector3(1e-4, 0, 1) }, uUp = { value: 0 }, uWin = V4(0, 0, 0, 0), uUpto = { value: 0 }, uSpread = { value: 0 }, uWide = { value: 1 }, uNew = { value: new THREE.Vector2(1, 0) }, uTone = { value: new THREE.Vector3(1, 1, 1) }, uLids = { value: null }, uFine = V4(0, 1, 0, 1), uDome = V4(...C.nucleus.at.map(v => v / U), 0), uRibo = { value: new THREE.Vector2() }, uCalm = V4(...lin('#5c6680'), 0);
  const keep = m => { set.mats.push(m); return m; };
  const add = p => { set.group.add(p.g); p.g.traverse(o => { if (o.isMesh) { o.renderOrder = p.order || 0; set.prime.push(o.geometry); } }); parts.push(p); return p; };
  function* build() {
    const place = { uRide, uUpto, uSpread, uWin: uWinR, uBowl, uOver, uMid, uWide, uFold, uRibo, uHood }, MOVE = INCELL_MOVE(C), BODY = INCELL_BODY(), look = (g, k, a, gone = uGone) => keep(D3.mat('dry', { geo: g, crowd: true, still: true, morph: false, grain: true, move: MOVE, body: BODY, leave: true, uniforms: { ...place, uGone: gone, uDome, uCalm, uSweep: { value: new THREE.Vector3() }, uGrainK: { value: k }, uGrainA: { value: a } } })), skin = n => l => look(cellOnly(FORMS.geo(n, l)), 18, .4), room = FORMS.figure('cell.room', yield* diveMats('cell.room', skin('cell.room'))), near = FORMS.figure('cell.near', yield* diveMats('cell.near', skin('cell.near'))), rim = FORMS.figure('cell.rim', yield* diveMats('cell.rim', skin('cell.rim')));
    // SWEEP (with a look.js that has D3.melt; else one step): its two sizes together are more than a frame may hold, so they do not melt over all at once (FORMS.figure): from the place where
    // the finer takes over, a ring runs out from the focus in SW decades; inside it is the finer one, outside the other, and only in the
    // ring, WIDE of the cell's units wide, are both drawn. (Their triangles lie in patches of 32, in the order of how far out each one reaches)
    // (on the page it counts as wider: the finer one comes sooner there, from Z -4.835, when the red cells next door have changed theirs, to -4.97, slowly: a place takes .03 decades to change, or its rows would jump)
    // (in a headset the cell reaches further than on the page, `ends`: there a patch goes when that edge has passed it, bent down out of sight, not by the page's own time)
    // It stops at MOST (6.9 um from the focus; from the seat, near which the coarser one is as smooth, 5.4): further out the coarse one stands to the end, and the finer one has nothing there. In the ring each takes its share of a pixel's samples, so nothing is ever blended
    const fine = FORMS.stats('cell.room').px[0], WIDE = .12, far1 = G => { const a = G.userData.leave || [], o = new Float32Array(a.length); for (let i = 0; i < o.length; i++) o[i] = Math.min(1.7, reach(Math.min(-5.1901, a[i])) * Math.pow(10, a[i] - L)); return o; };
    const [m0, m1] = room.children, mr = rim.children[0], r0 = far1(m0.geometry), r1 = far1(m1.geometry), rr = far1(mr.geometry), many = (a, r) => { let lo = 0, hi = a.length; while (lo < hi) { const m = (lo + hi) >> 1; if (a[m] < r) lo = m + 1; else hi = m; } return 96 * lo; };
    add({ name: 'cell.room', g: room, get size() { return DIVE.xr ? 25 : 42; }, share: Z => Math.min(.95, .30 * Math.pow(10, 2 * (-4.45 - Z))), over: 1.35, order: 1, at: (Z, w) => {
      const MOST = DIVE.xr ? .43 : .55, SW = DIVE.xr ? .15 : .46, on = uWin.value.x > 0 && Z > NEAR, R = on ? Math.min(MOST, 1.9 * Math.log10(w / fine) / SW) : 0, n0 = Math.min(m0.geometry.index.count, many(m0.geometry.userData.leave, Z + .04)), n1 = Math.min(m1.geometry.index.count, DIVE.xr && Z < -5.19 ? many(r1, uGone.value * Math.pow(10, Z + .04 - L)) : many(m1.geometry.userData.leave, Z + .04)), a = R > 0 ? Math.min(n0, many(r0, R)) : 0, b = R > 0 ? Math.min(n1, many(r1, R - WIDE)) : 0;
      m0.visible = on && a > 0; m1.visible = on && n1 > b && (DIVE.xr ? uGone.value / Math.pow(10, L - Z) > MOST - WIDE : Z > -5.15); m0.geometry.setDrawRange(0, a); m1.geometry.setDrawRange(b, Math.max(0, n1 - b)); for (const m of [m0, m1]) m.material.uniforms.uSweep.value.set(R / WIDE, 1 / WIDE, R > 0 ? (m === m0 ? 1 : -1) : 0);
      room.draws = (m0.visible ? 1 : 0) + (m1.visible ? 1 : 0); room.tris = ((m0.visible ? a : 0) + (m1.visible ? n1 - b : 0)) / 3;
    } }); m0.renderOrder = 1.01; yield;
    // (what of the coarser size lies outside the page's picture: the page has it no longer than it shows; a headset not before: until Z -4.33 its skin still hides it)
    add({ name: 'cell.rim', g: rim, size: 25, at: (Z, w) => { rim.at(-4.2, uWin.value.x > 0 && Z > NEAR && (DIVE.xr ? Z < -4.33 : Z > -4.93) ? w : 0); if (mr.visible && Z < -5.19) { const n = Math.min(mr.geometry.index.count, many(rr, uGone.value * Math.pow(10, Z + .04 - L))); mr.geometry.setDrawRange(0, n); mr.visible = n > 0; rim.draws = n ? 1 : 0; rim.tris = n / 3; } }, share: Z => Math.min(.5, .15 * Math.pow(10, 2 * (-4.45 - Z))), over: 1.2, order: 1 }); yield;
    // (the same sheets by the nucleus in finer steps, once the rest has gone: a place kept to 0.2 nm would show. Its patches stay .06 decades longer than their edge does: they go when all of them has bent down out of sight)
    add({ name: 'cell.near', g: near, size: 4.5, at: (Z, w) => near.at(Z + .06, Z > NEAR || Z <= TO ? 0 : w), share: Z => .5 * sm(-6.8, -6.1, Z), over: 1.35, order: 1 }); yield;
    // (all that is round: one material for every net)
    let tube = null, hung = null; const tubeMat = (g, gone) => look(g, 12, .12, gone), rounds = new THREE.Group(), runs = yield* tubeRuns('cell.rounds', C, (g, xr) => (xr === 'wall' ? hung || (hung = tubeMat(g, { value: 1e4 })) : tube || (tube = tubeMat(g))), ends), onWall = runs.filter(r => r.xr === 'wall'); rounds.name = 'cell.rounds'; rounds.draws = rounds.tris = 0; for (const r of runs) { if (r.xr !== 'wall') rounds.add(r.mesh); set.prime.push(...r.G); }
    add({ name: 'cell.rounds', g: rounds, size: 1, own: true, share: Z => .45, over: 1.1, order: 1, at: Z => { const i = Math.floor((TUBE_Z[0] - Z) / TUBE_STEP); rounds.draws = rounds.tris = 0; for (const r of runs) { const g = r.G[Math.min(r.G.length - 1, Math.max(0, i))], n = r.xr === !!DIVE.xr && uWin.value.x > .08 && r.G[i] ? g.instanceCount : 0; r.mesh.geometry = g; r.mesh.visible = n > 0; if (n) { rounds.draws++; rounds.tris += n * r.tris; } } } }); for (const r of runs) if (r.xr !== 'wall') r.mesh.renderOrder = .5; yield;
    uLids.value = FORMS.tex('cells.lids');
    const coat = FORMS.figure('cell.skin', yield* diveMats('cell.skin', l => keep(D3.mat('wet', { geo: FORMS.geo('cell.skin', l), morph: false, move: SKIN_NUM(C, SKIN_MOVE), body: SKIN_BODY, uniforms: { uUp, uWin, uBowl, uOver, uMid, uWide, uClose, uNew, uTone, uLids, uFine, uFillA: LOB_EDGE.uFillA, uSky: LOB_EDGE.uSky, uRim: LOB_EDGE.uRim } }))));   // (in AR it stands in the light its neighbours stand in: sets/cells.js)
    add({ name: 'cell.skin', skin: true, g: coat, size: 25, at: (Z, w) => coat.at(Z, Z > -2.95 || Z < CELL_WIN.to() ? 0 : w), share: Z => Math.min(.3, .1 * Math.pow(10, 2 * (-4.45 - Z))), order: 2 }); yield;
    // (kept off the page, whose camera never looks up there)
    const hangs = new THREE.Group(); hangs.name = 'cell.wall'; hangs.draws = hangs.tris = 0; for (const r of onWall) hangs.add(r.mesh);
    const far = FORMS.figure('cell.far', yield* diveMats('cell.far', l => keep(D3.mat('dry', { geo: FORMS.geo('cell.far', l), move: HOOD_NUM(C), body: HOOD_BODY(), uniforms: { uWin, uBowl, uOver, uMid, uWide, uHood, uShare, uClose, uRelief: { value: AROUND.relief('around.cell') } } }))));
    add({ name: 'cell.far', skin: true, g: far, size: 0, wide: 1e3, share: Z => .45 * CELL_WIN.ease(-4.5, -5.0, Z), over: 1.2, order: 3, at: Z => far.at(Z, DIVE.xr && Z < -4.325 && Z > CELL_WIN.to() ? 1e3 : 0) });
    add({ name: 'cell.wall', skin: true, own: true, g: hangs, size: 0, share: Z => .15 * CELL_WIN.ease(-4.5, -5.0, Z), over: 1.1, order: 2.9, at: Z => { const on = DIVE.xr && Z < -4.5 && Z > CELL_WIN.to(); D3.melt(hung, Infinity, -Infinity, 1); hangs.draws = hangs.tris = 0; for (const r of onWall) { r.mesh.visible = on; if (on) { hangs.draws++; hangs.tris += r.G[0].instanceCount * r.tris; } } } });
  }
  let gone = false; const HERE = [0, 0, 0], HX = C.box.map(v => v / U);
  return Object.assign(set, {
    L, Lkey: DIVE_LKEY.cell, child: diveChild('cell'), files: ['cell', 'around'], far: null, labels: [], prime: [],
    build,
    update(S, t) {
      const Z = S.dz, s = Math.pow(10, L - Z) * UM;   // (view units a millionth of a metre)
      uGone.value = ends(Z, DIVE.xr); uRide.value = Math.max(0, u.uLid.value / s - PLANE) * UM; uUp.value = (Math.max(0, u.uPlane.value / s - PLANE) - CELL_WIN.down(Z)) * UM;
      const h = CELL_WIN.open(Z), xr = DIVE.xr, W = uWide.value = CELL_WIN.wide(Z), sink = xr ? 0 : 6 * UM * sm(-4.99, -5.24, Z); uWin.value.set(h, Math.min(1, 3.2 * h), sink, sm(-3.6, -4.2, Z)); uWinR.value.copy(uWin.value); if (xr) uWinR.value.x += sm(-5.1, -5.6, Z); if (DIVE.ar) uWin.value.z = 1.4 * sm(-5.64, -5.92, Z);
      uSpread.value = 1.0466 * Math.log(W); uUpto.value = xr ? sm(-4.4, -4.9, Z) : sm(-4.92, -5.24, Z);
      { const a = .45 * CELL_WIN.ease(-3.75, -4.22, Z), b = .85 - 1.07 * h, k = Math.max(0, .5 * (a + b - Math.hypot(a - b, .1))); uMid.value.set(xr ? 0 : -k, xr ? k : 0, PLANE * UM + uUp.value + .07 * W); } if (xr) { const b = CELL_WIN.bowl(Z, BOWL); uBowl.value.set(b.far, b.near, b.over, 1); uOver.value.set(b.last, b.mid, b.r, b.size); { const k = DIVE.ar ? sm(-5.5, -5.74, Z) : 0; uHood.value.set(1.6 * (1 - k), .30 - .20 * Math.max(k, sm(-4.8, -5.02, Z))); } uShare.value = DIVE.ar ? 0 : .35 * sm(-5.45, -5.78, Z); uClose.value.copy(u.uClose.value).multiplyScalar(DIVE.ar ? 1 : Math.max(1, Math.pow(10, -5.2 - Z)));   // (it goes far off: the air closes as much later on it)
      } else { uBowl.value.set(0, 0, 0, 0); uOver.value.set(0, 0, 1, 1); }
      { LOB_EDGE.at(Z); const h = 1 - sm(-3.15, -3.6, Z); uNew.value.set(lobRisen(Z, sm), 2.5 * UM * (1 - sm(-20, 25, 1150 * (-2.95 - Z)))); uTone.value.set(1, 1 + .03 * h, 1 + .05 * h).multiplyScalar((1 + .12 * sm(-3.4, -4.0, Z)) * (1 - (xr ? .42 * sm(-4.82, -4.97, Z) : .62 * sm(-4.955, -5.05, Z)))); }   // (the rim goes into dusk as it passes you; on the page all behind it does, as the neighbours do)
      uDome.value.w = Z < -4.7 ? 1 : .045 * sm(-4.395, -4.44, Z); uCalm.value.w = (DIVE.xr ? .85 : .7) * (1 - (DIVE.xr ? sm(-4.6, -5.02, Z) : sm(-4.5, -4.95, Z))); uRibo.value.set(.85 * sm(-4.7, -5.0, Z), DIVE.xr ? 1 : 0); uRibo.value.x *= 1 - sm(-6.15, -6.28, Z);   // (painted ribosomes; those by the nucleus are bodies as well from Z -5.7 on, from the seat -5.9, each on its painted place, and stay on their sheets until those have gone: without them the last ones stood bare, their corners showing. y: from a seat the sheets' own light and their dots go quiet with the distance)
      uFold.value.set(s / UM / uGone.value, (DIVE.ar ? .42 : .2) * uGone.value * UM / s * sm(-5.19, -5.5, Z), Math.min(1, Math.pow(10, Z + 4.7))); if (Z > -5.19) uFold.value.x = uFold.value.y = 0; else uFold.value.x *= 1 - .35 * (1 - sm(-5.19, -5.45, Z));
      CELL_WIN.fine(Z, uFine.value);
      for (const p of parts) p.at(Z, D3.px(HERE, p.size * s));
      // (in the closed view the skin melts away over the cell's far inside, which has closed behind it: AROUND.CYTO)
      gone = xr && !DIVE.ar && Z < -5.6 && Z > CELL_WIN.to(); if (gone) for (const p of parts) if (p.skin) for (const m of p.g.children) if (m.visible) D3.melt(m.material, Infinity, .5 + .5 * sm(-5.6, -5.84, Z), 1, 0);
    },
    load(Z) { return parts.filter(p => p.g.draws).map(p => { let m = null; p.g.traverse(o => { if (!m && o.isMesh && o.visible) m = o.material; }); return { family: p.name === 'cell.skin' ? 'wet' : 'dry', name: p.name, share: p.share(Z), over: p.over || 1, ops: D3.ops(m).f }; }); },
    counts(Z) {
      const c = { draws: 0, tris: 0, points: 0, segs: 0, glass: gone ? 1 : 0, models: [] }, s = Math.pow(10, L - Z) * UM;
      for (const p of parts) { c.draws += p.g.draws; c.tris += p.g.tris; if (p.own) continue; const w = p.wide || D3.px(HERE, p.size * s), st = FORMS.stats(p.name), l = st.px || [8]; c.models.push({ name: p.name, px: w, level: p.g.draws ? Math.max(0, l.findIndex(q => w >= q)) : -1, levels: l.map((q, i) => ({ px: q, tris: st.tris ? st.tris[i] : 0 })), here: p.g.draws > 0 }); }
      return c;
    },
    sdf: p => Math.max(Math.abs(p[0]) - HX[0], Math.abs(p[1]) - HX[1], Math.abs(p[2]) - HX[2]), contains(p, r = 0) { return set.sdf(p) + r <= 1e-12; },
    cover(Z, view = 1) { const s = Math.pow(10, L - Z), F = dqRot(DIVE.Q.cell, set.F || [0, 0, 0]); return diveDiscCover(Math.hypot(F[0], F[2]) * s, s * 1.13, view); },
  });
};
