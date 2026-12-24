// The light and the materials of All the way in 3 (D3; the plan's 01-look-and-base.md, sections 1 and 4). One warm key light
// that follows the fall from the Earth to the DNA, the medium round it, eight shader families, one line that writes the
// picture, the three ways a level is cut, and the fine grain, drawn here at the load. A helpers file, not a set.
//   D3.u        the one shared uniform object (every material holds its entries by reference); only D3.apply writes it
//   D3.apply(Z, t, { az, xr, ar, linear, eye })   light, medium, haze, slab, output: a function of Z and t alone
//   D3.mood(Z)  { aperture, focusHeight, air, keyDir } for the laptop's lens
//   D3.mat(family, { geo, gloss, cut, inside, grain, morph, crowd, sun, haze, pull, tuck, leave, under, move, side, soft, uniforms, body })
//               (leave: true, it goes outside in, by its uGone, D3.leave; under: 1, its cut yields to a solid it runs into;
//               inside: slab, ball, tube, mixed, own, or for a short rod or a ring, whose size uRod gives, rod and ring;
//               still: true, a crowd whose movement turns its copies itself and leaves q alone at the end; bare: true, one that gives each corner its normal, colour and shade itself)
//   D3.melt(m, here, over, w)  a change of level as a true blend   D3.melting(m, on)  a crowd's   D3.meltW(Z)  how long it takes, decades
//   D3.leave(Z, z0, z1, r0, r1)  that radius   D3.edge(Z)  the radii between which AR lets things go into your room
//   D3.px(at, size)  D3.lin(hex)  D3.first(z, order)  D3.ops(material)  D3.limit(material)  D3.lean(material)  D3.prep()  D3.curve(x)
// All light is worked out in the content's frame, linear, once a pixel, for each eye: no three.js lights, no tone mapping by
// three.js, no hashed noise; derivatives only for the width of a pixel at an edge and at a highlight. Every edge a material cuts (the
// cap and its line, uGone) is a share of the pixel, d3Cov, given to the card as coverage (cover() below). The curve is after Hejl and Burgess-Dawson; the tangent frame Duff and others
// 2017. How wet things are drawn (low roughness, the key's lobe and a long cool strip that is not there) follows the
// method of Cloud Forest by Robin Witzner (MIT), written anew here: no code of theirs is copied.

// The mood (section 1): a row a zoom Z, eased between rows by smoothstep on Z. Colours as they look on a screen (sRGB), turned
// linear in code, x their strength in linear light. key: colour, x, bearing (degrees from north, clockwise), up, view (1: the
// bearing is held to the view, not to the ground: a page's slow turn is taken back). fill: the sky's light from above, bounce:
// the ground's from below. med: the medium and the horizon, given as it shows on the screen; top: the same overhead. haze a unit; exp exposure; ap, fh the lens's
// aperture and focus height; lamps 0 to 1. Then the free colours: sky, what wet things mirror; rim, the thin cool edge (a
// water's horizon); thru, the light that comes through thin things; strip, the cool strip's bearing, height over the horizon
// (degrees, held as the key is) and its circle's offset; soft, how far light reaches round an edge.
const D3_MOOD = [
  { Z: 7.3, key: ['#ffe9d0', 3.4, 276, 27, 0], fill: ['#3a5a9c', 1.70], bounce: ['#1a2440', 0.48], med: '#0b1020', top: '#070b18', haze: 0, exp: .60, ap: 0, fh: 0, lamps: 1, sky: ['#7fa6f0', .8], rim: ['#5f9cff', .40], thru: ['#ffd9a8', 1.0], strip: [60, 25, .55], soft: .06 },
  { Z: 7.0, key: ['#ffe9d0', 3.4, 279, 24, 0], fill: ['#3a5a9c', 1.70], bounce: ['#1a2440', 0.48], med: '#0b1020', top: '#070b18', haze: 0, exp: .60, ap: 0, fh: 0, lamps: 1, sky: ['#7fa6f0', .8], rim: ['#5f9cff', .40], thru: ['#ffd9a8', 1.0], strip: [60, 25, .55], soft: .06 },
  { Z: 6.7, key: ['#ffd9b0', 3.3, 286, 17, 0], fill: ['#3a5a9c', 1.76], bounce: ['#1f2640', 0.48], med: '#0e1428', top: '#090e20', haze: 0, exp: .62, ap: 0, fh: 0, lamps: 1, sky: ['#7fa6f0', .8], rim: ['#5f9cff', .36], thru: ['#ffd0a0', 1.2], strip: [60, 25, .55], soft: .06 },
  { Z: 6.4, key: ['#ffc890', 3.1, 295, 10, 0], fill: ['#465fa0', 1.76], bounce: ['#443c4c', 0.91], med: '#141a34', top: '#0d1230', haze: .005, exp: .66, ap: .03, fh: 0, lamps: 1, sky: ['#8ca8ea', .8], rim: ['#6f9cf4', .30], thru: ['#ffc48c', 1.4], strip: [60, 25, .55], soft: .08 },
  { Z: 6.0, key: ['#ffb27a', 3.0, 302, 4, 0], fill: ['#5266a4', 1.72], bounce: ['#54444a', 0.88], med: '#1b2140', top: '#121840', haze: .01, exp: .70, ap: .05, fh: 0, lamps: 1, sky: ['#9aacea', .8], rim: ['#e0a890', .25], thru: ['#ffb070', 1.6], strip: [60, 25, .55], soft: .10 },
  { Z: 5.75, key: ['#ffc88e', 2.9, 285, 8.5, 0], fill: ['#5c7eb2', 1.70], bounce: ['#465054', 0.82], med: '#2f436a', top: '#101a42', haze: .012, exp: .79, ap: .07, fh: 0, lamps: 1, sky: ['#9aacea', .8], rim: ['#e8a890', .24], thru: ['#ffa86a', 1.4], strip: [60, 25, .55], soft: .11 },
  { Z: 5.4, key: ['#ffcd96', 2.9, 277, 11, 0], fill: ['#5f82b4', 1.70], bounce: ['#4a5450', 0.80], med: '#3c5276', top: '#121d46', haze: .015, exp: .84, ap: .08, fh: 0, lamps: 1, sky: ['#9aacea', .8], rim: ['#e8a890', .24], thru: ['#ffa466', 1.3], strip: [60, 25, .55], soft: .12 },
  { Z: 4.6, key: ['#ffd09a', 2.8, 270, 15, 0], fill: ['#6d90c0', 1.60], bounce: ['#5a5c48', 0.78], med: '#8fa5ba', top: '#2a4a8a', haze: .02, exp: .92, ap: .15, fh: 0, lamps: 1, sky: ['#98a8e4', .7], rim: ['#f0b090', .24], thru: ['#ffa05c', 1.0], strip: [60, 25, .55], soft: .15 },
  { Z: 3.6, key: ['#ffd09a', 2.9, 270, 17, 0], fill: ['#7896c6', 1.38], bounce: ['#686040', 0.70], med: '#c1b2a3', top: '#4a7cba', haze: .012, exp: .78, ap: .25, fh: 0, lamps: .5, sky: ['#b0c0e8', .7], rim: ['#ffc09a', .22], thru: ['#ffc870', 1.5], strip: [60, 30, .50], soft: .16 },
  { Z: 2.6, key: ['#ffd4a4', 2.95, 270, 22, 0], fill: ['#7c9ad0', 1.18], bounce: ['#6b5f33', 0.61], med: '#c3b8a6', top: '#5c90cc', haze: .02, exp: .58, ap: .30, fh: 0, lamps: 0, sky: ['#c4d4f0', .8], rim: ['#dfe6ff', .15], thru: ['#dcee6c', 1.8], strip: [60, 35, .50], soft: .18 },
  { Z: .4, key: ['#ffd4a4', 3.0, 270, 23, 0], fill: ['#7c9ad0', 1.18], bounce: ['#655136', 0.62], med: '#c3b7a6', top: '#5c90cc', haze: .0025, exp: .58, ap: .47, fh: 0, lamps: 0, sky: ['#c4d4f0', .9], rim: ['#dfe6ff', .15], thru: ['#efc05c', 1.8], strip: [57, 35, .50], soft: .19 },
  { Z: -.5, key: ['#ffdeb8', 2.9, 270, 32, 0], fill: ['#7f9ccc', 1.18], bounce: ['#5c3a2c', 0.65], med: '#c0b8aa', top: '#5c90cc', haze: .0015, exp: .58, ap: .55, fh: 0, lamps: 0, sky: ['#c4d4f0', .9], rim: ['#dfe6ff', .15], thru: ['#ff7a40', 1.6], strip: [55, 35, .50], soft: .20 },
  { Z: -1.2, key: ['#ffdcb8', 2.8, 270, 36, 0], fill: ['#8286b0', 1.04], bounce: ['#7a2c22', 0.77], med: '#2f1514', top: '#1f0d0f', haze: .05, exp: .60, ap: .60, fh: .4, lamps: 0, sky: ['#cfdcff', 1.1], rim: ['#b8b4ff', .14], thru: ['#ff5a38', 1.4], strip: [50, 35, .45], soft: .20 },
  // (the medium of these two is the dark the way in ends in: until then the park's evening stands before it, less and less of it, D3.dusk)
  { Z: -1.42, key: ['#ffdcb9', 2.8, 272.3, 36.8, .08], fill: ['#8486b0', 1.04], bounce: ['#792b22', 0.78], med: '#321516', top: '#220d11', haze: .052, exp: .60, ap: .60, fh: .4, lamps: 0, sky: ['#cfdcff', 1.1], rim: ['#b7b3ff', .14], thru: ['#ff5a39', 1.4], strip: [50, 35, .45], soft: .20 },
  { Z: -1.9, key: ['#ffdfbf', 2.8, 286.7, 41.6, .56], fill: ['#8f87ae', 1.01], bounce: ['#712321', 0.83], med: '#3a1519', top: '#2a0d14', haze: .061, exp: .60, ap: .57, fh: .4, lamps: 0, sky: ['#cfdcff', 1.1], rim: ['#b4adff', .14], thru: ['#ff573c', 1.34], strip: [50, 35, .45], soft: .20 },
  { Z: -2.5, key: ['#ffe2c4', 2.8, 300, 46, 1], fill: ['#9a88ac', 0.99], bounce: ['#6a1c20', 0.88], med: '#3b141c', top: '#2a0d16', haze: .07, exp: .60, ap: .55, fh: .4, lamps: 0, sky: ['#cfdcff', 1.1], rim: ['#b0a8ff', .14], thru: ['#ff5440', 1.3], strip: [50, 35, .45], soft: .20 },
  { Z: -4.0, key: ['#ffe6cf', 2.7, 300, 46, 1], fill: ['#9894b8', 0.99], bounce: ['#6a2c2c', 0.85], med: '#3a1a28', top: '#26101e', haze: .08, exp: .60, ap: .65, fh: .4, lamps: 0, sky: ['#cfe0ff', 1.1], rim: ['#b0b0ff', .15], thru: ['#ff6a50', 1.3], strip: [50, 35, .45], soft: .22 },
  { Z: -5.0, key: ['#ffe2c4', 2.7, 300, 46, 1], fill: ['#9c98bc', 1.0], bounce: ['#7a3c34', 1.0], med: '#331c2a', top: '#20121f', haze: .08, exp: .60, ap: .75, fh: .4, lamps: 0, sky: ['#d6d8ff', 1.0], rim: ['#c4b0d0', .14], thru: ['#ff9440', 1.3], strip: [50, 35, .45], soft: .25 },
  { Z: -6.0, key: ['#ffe4c8', 2.8, 300, 46, 1], fill: ['#9494d4', 0.99], bounce: ['#3a2a58', 0.85], med: '#2a2240', top: '#1a1634', haze: .07, exp: .60, ap: .85, fh: .3, lamps: 0, sky: ['#d4d0ff', 1.0], rim: ['#a89cff', .16], thru: ['#ffa070', 1.6], strip: [50, 35, .45], soft: .35 },
  { Z: -7.3, key: ['#fff0d4', 3.0, 300, 46, 1], fill: ['#86a4ff', 0.94], bounce: ['#241c44', 0.85], med: '#1d1d3a', top: '#11122c', haze: .05, exp: .60, ap: 1, fh: 0, lamps: 0, sky: ['#cfe0ff', 1.1], rim: ['#90b0ff', .18], thru: ['#ffc890', 1.5], strip: [50, 35, .45], soft: .28 },
  { Z: -8.4, key: ['#fff3dc', 3.2, 300, 46, 1], fill: ['#8cb6ff', 0.94], bounce: ['#1d1a3c', 0.90], med: '#161b34', top: '#0e1228', haze: .03, exp: .60, ap: 1, fh: 0, lamps: 0, sky: ['#cfe4ff', 1.2], rim: ['#88b4ff', .20], thru: ['#ffd8a8', 1.5], strip: [50, 35, .45], soft: .25 },
];

const D3 = (() => {
  // ================================================================ colour ==
  const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
  const toLin = v => (v <= .04045 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4));
  const lin3 = h => hex(h).map(toLin);
  const lin = lin3;   // ([r, g, b], linear: a uniform takes it as it is, GLSL text takes it spread)
  // d3Curve in JavaScript, and the linear value that shows as v (the medium is given as it shows)
  const curve = c => { const q = 6.2 * c; return c * (q + .5) / (c * (q + 1.7) + .06); };
  const uncurve = v => { const a = 6.2 * (1 - v), b = .5 - 1.7 * v; return (-b + Math.sqrt(b * b + .24 * a * v)) / (2 * a); };

  // =========================================================== the numbers ==
  // your eyes over the focus, units (0.7 m up, 1.2 m back, 0.36 m a unit); the page's camera 3.5 units off; the far sphere 12 m
  const UNIT = .36, SEAT = [0, .7 / UNIT, 1.2 / UNIT], PAGE = 3.5, FAR = 12 / UNIT, PLANE = .4, WRAP = [.36, .16, .10], D2R = Math.PI / 180;
  // where the haze closes: Z, from, to (units off the focus): open but round the opened body (the person and the blanket have the same
  // table with an end of their own, BODY_FAR in body.js; the lawn, the trees and the sky go dark instead, DUSK) and from the cells inwards
  const CLOSE = [[-.35, .8 * FAR, FAR], [-.7, 14, 30], [-1, 10, 24], [-1.25, 7, 17], [-1.58, 7, 17], [-1.75, .8 * FAR, FAR], [-3.9, .8 * FAR, FAR], [-4.2, 8, 14]];
  // AR: up to where all that is drawn stands whole, and where it has gone over into your room (units off the focus): the far
  // band, but over the opened body, whose lawn ends as the haze closes. AIR: outdoors, how far off
  // (true units from the seat) the air has taken everything: a ground, a tower and a tree may go once they are past it. HERE: from this
  // Z on that distance stays the same in metres (280 m), so the trees round the lawn do not go under because a belly is looked at.
  // Down at the person that is a round of turf some five metres across the middle, cut clean (PARK_LAWN, park.js): a lawn that ran on to a far soft rim looked like the top of a ball. (from .9 on, when the last of the town has gone: a rim before it left a clear strip between the two)
  // DUSK: on the way in the evening goes out round the opened belly, as the eye loses a garden when it looks into a lamp: how much of the park's light, its sky and its air is
  // left, from Z to Z, by way of the blue hour, down to HELD. All of it by the one share, so nothing of it is ever seen through anything. Not in AR: there it is your room.
  // WINDOW: once you are under the belly's wall your eyes get used to that, and what shows of the sky in the opening is bright day again (from, to; how much of it), till the
  // opening goes out of sight (from, to). INNER: all that is not outdoors has the medium's own dark by then
  const EDGE = [[.9, .8 * FAR, FAR], [.45, 15.5, 18], [-.35, 12, 14.5], [-.7, 14, 30], [-1, 10, 24], [-1.25, 7, 17], [-1.58, 7, 17], [-1.75, .8 * FAR, FAR], [-3.9, .8 * FAR, FAR], [-4.2, 14, 16.5]], AIR = 400, HERE = .15, DUSK = [-.42, -1.12], HELD = .2, WINDOW = [-1.43, -1.53, .95, -1.6, -1.8], INNER = [-1.2, -1.33], NIGH = [-.95, -1.15, -1.515], DAY = -.5, NIGHT = -1.2;
  const v2 = (x, y) => ({ value: new THREE.Vector2(x, y) }), v3 = (x, y, z) => ({ value: new THREE.Vector3(x, y, z) }), v4 = (x, y, z, w) => ({ value: new THREE.Vector4(x, y, z, w) }), v1 = x => ({ value: x });
  const w1 = w => 1 / (1 + w), wn = w => w / (1 + w);
  const u = {
    uKey: v3(-.85, .53, 0), uKeyC: v3(1, 1, 1), uFillA: v3(.2, .2, .2), uFillB: v3(0, 0, 0), uSky: v3(1, 1, 1), uRim: v3(0, 0, 0), uThruC: v3(1, 1, 1),
    uWrap: v2(1, 0), uWrapA: v3(...WRAP.map(w1)), uWrapB: v3(...WRAP.map(wn)), uStrip: v4(1, 0, 0, .5), uExp: v1(1), uLamps: v1(0),
    uPlane: v1(PLANE), uCut: v1(PLANE), uLid: v1(PLANE), uTide: v1(PLANE), uZ: v1(7.3), uT: v1(0), uSeat: v3(...SEAT), uHaze: v4(0, 3.859, FAR, 1), uClose: v2(.8 * FAR, FAR), uEdge: v4(1, 0, 0, AIR),
    uMed: v4(0, 0, 0, 0), uTop: v3(0, 0, 0), uEve: v4(0, 0, 0, 0), uMead: v4(0, 0, 0, 0), uClouds: v1(null), uFin: v1(1), uNigh: v1(1), uFarD: v1(50 / 49.95), uNearD: v1(2.5 / 49.95), uGrain: v1(null), uNoise: v1(null),
    uSwapW: v1(.015),   // (how long a change of level takes, decades: meltW)
    uPx: v1(400), uTime: v1(0),   // (the kit's own two, K.U's: half the picture's height in pixels, for points; seconds)
  };
  // what is the same for all corners of a draw, worked out once for each draw and eye (onDraw, below) and not at each corner: uDraw: from the mesh's own frame into
  // the content's, uDrawK: how much larger it gets on the way; uEyeC: this eye, in the content's frame; uShow: from there onto the picture
  for (const k of ['uCI', 'uRootW', 'uDraw', 'uShow']) u[k] = v1(new THREE.Matrix4()); u.uEyeC = v3(0, 0, 0); u.uDrawK = v1(1);
  const last = { cam: null, m: null };
  class Mat extends THREE.RawShaderMaterial { onBeforeRender(r, scene, cam, geo, o) { onDraw(this, cam, o); } }   // (a class, so a copy of a material has it too)
  // (three.js r128 asks the mesh alone, not its material)
  const hook = o => { if (THREE.COMPAT && THREE.COMPAT.rev < 150) o.onBeforeRender = (r, scene, cam, geo, m) => { if (m instanceof Mat) onDraw(m, cam, o); }; };
  function onDraw(m, cam, o) {
    const C = u.uCI.value, D = u.uDraw.value.multiplyMatrices(C, o.matrixWorld), e = D.elements; u.uDrawK.value = Math.sqrt(e[0] * e[0] + e[1] * e[1] + e[2] * e[2]);
    u.uShow.value.multiplyMatrices(cam.matrixWorldInverse, u.uRootW.value).premultiply(cam.projectionMatrix); u.uEyeC.value.setFromMatrixPosition(cam.matrixWorld).applyMatrix4(C);
    // (three.js sends a material's numbers once for all the meshes that follow each other with it: these are each mesh's own)
    if (last.cam === cam && last.m === m) m.uniformsNeedUpdate = true; last.cam = cam; last.m = m;
  }

  // the mood's rows as numbers, colours linear with their strength in them (the medium: the value that shows as written)
  const COL = { Z: 0, key: 1, brg: 4, up: 5, view: 6, fill: 7, bnc: 10, med: 13, haze: 16, exp: 17, ap: 18, fh: 19, lamps: 20, sky: 21, rim: 24, thru: 27, sb: 30, su: 31, sh: 32, soft: 33, top: 34 }, WIDE = 37;
  const rows = D3_MOOD.map(m => {
    const c = a => lin3(a[0]).map(v => v * a[1]), r = new Float64Array(WIDE), put = (k, a) => a.forEach((v, i) => { r[COL[k] + i] = v; });
    put('Z', [m.Z]); put('key', c(m.key)); put('brg', m.key.slice(2)); put('fill', c(m.fill)); put('bnc', c(m.bounce)); put('med', hex(m.med).map(uncurve));
    put('haze', [m.haze, m.exp, m.ap, m.fh, m.lamps]); put('sky', c(m.sky)); put('rim', c(m.rim)); put('thru', c(m.thru)); put('sb', m.strip); put('soft', [m.soft]); put('top', hex(m.top).map(uncurve));
    return r;
  });
  const step3 = x => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
  function row(Z, out) {
    let i = 0; while (i < rows.length - 2 && Z < rows[i + 1][0]) i++;
    const a = rows[i], b = rows[i + 1], k = step3((a[0] - Z) / (a[0] - b[0]));
    for (let j = 0; j < WIDE; j++) out[j] = a[j] + (b[j] - a[j]) * k;
    return out;
  }
  // towards a bearing and a height, in the content's frame (east +x, up +y, north -z); turn: degrees a page has turned it
  const aim = (v, brg, up, turn) => { const b = (brg + turn) * D2R, e = up * D2R; return v.set(Math.cos(e) * Math.sin(b), Math.sin(e), -Math.cos(e) * Math.cos(b)); };

  // ============================================================= each frame ==
  // o: { az: how far a page has turned the content about its up, degrees (dive's DIVE.az); xr, ar; linear: the lens finishes the
  // picture; eye: [x, y, z], the placed seat over the focus in the content's frame, units (else the headset's seat, or the page's
  // 3.5 off) }. Beside them, all optional: near, far (the camera's depth, for the cut; never a reversed one: the shell makes none, and the cut and the backdrop would need their own sums for it); root: the group to take uRootW
  // and uCI from (its matrices up to date), for whoever does not write those two himself as DIVE does.
  const M = new Float64Array(WIDE), M2 = new Float64Array(WIDE), M3 = new Float64Array(WIDE), NONE = {};
  let turned = 0, seatPx = 0;
  const BAND = new THREE.Vector2();
  // a table's two distances at Z, eased as their logarithms
  function zone(T, Z, v) {
    let i = 0; while (i < T.length - 1 && Z < T[i + 1][0]) i++;
    const a = T[i], c = T[Math.min(i + 1, T.length - 1)], k = a === c || Z >= a[0] ? 0 : step3((a[0] - Z) / (a[0] - c[0]));
    return v.set(a[1] * Math.pow(c[1] / a[1], k), a[2] * Math.pow(c[2] / a[2], k));
  }
  const mul = (v, r, c, k) => v.set(r[c] * k, r[c + 1] * k, r[c + 2] * k);
  // the evening's own sky, from above the river down to the skin: [Z, how much of the sun's cream lies round it and low, linear, how much cloud]. A row apart from the mood's,
  // for nothing else is lit by it. (The picture of the clouds is the park's: sets/park.js gives it; without it there are none)
  const EVE = [[5.4, 0, 0, 0, 0], [4.6, .20, .110, .040, 0], [3.8, .377, .205, .067, 0], [3.3, .46, .250, .080, .6], [2.7, .50, .275, .095, 1], [-1.2, .46, .260, .10, 1], [-1.95, .46, .260, .10, 1]];   // (it is out by then: WINDOW)
  // (and the lawn's own haze low down, over the medium's, linear: what closes there closes a little into its green, not into milk; the blanket's end and the legs go into the same haze, so no more than a touch)
  const LOW = [-.035, -.015, -.055];
  // (dim: what is left of the park's evening, k its share, v what that makes of red, green and blue: it goes out by way of the blue hour, or the lawn is a muddy olive half way; med, top: the dark it goes into, which all that lies in the belly
  // is in from the start: BODY_FAR, body.js. out: the medium, the horizon and the sky for all that is outdoors and for the backdrop: they keep the evening when what is within has it no more)
  const dim = { k: 1, v: new THREE.Vector3(1, 1, 1), med: new THREE.Vector4(), top: new THREE.Vector3() }, out = { uMed: v4(0, 0, 0, 0), uTop: v3(0, 0, 0), uEve: v4(0, 0, 0, 0), uMead: v4(0, 0, 0, 0) };
  const dusk = Z => { const x = 1 - step3((DUSK[0] - Z) / (DUSK[0] - DUSK[1])), W = WINDOW, k = HELD + (1 - HELD) * Math.pow(x, 2.2); return (k + (W[2] - k) * step3((W[0] - Z) / (W[0] - W[1]))) * (1 - step3((W[3] - Z) / (W[3] - W[4]))); };
  function goDark(Z, ar) {
    const k = dim.k = ar || Z >= DUSK[0] ? 1 : dusk(Z), v = dim.v.set(Math.pow(k, 1.2), k, Math.pow(k, .84)), n = row(Math.min(Z, NIGHT), M3), O = out, w = u.uEve.value, l = u.uMead.value, c = COL.med, e = COL.top;
    dim.med.set(n[c], n[c + 1], n[c + 2], ar ? 1 : 0); dim.top.set(n[e], n[e + 1], n[e + 2]);
    if (k === 1) { for (const q in O) O[q].value.copy(u[q].value); return; }
    const d = row(Math.max(Z, DAY), M2), o = 1 - k, i = step3((INNER[0] - Z) / (INNER[0] - INNER[1])), m = u.uMed.value, t = u.uTop.value;
    O.uMed.value.set(n[c] * o + d[c] * v.x, n[c + 1] * o + d[c + 1] * v.y, n[c + 2] * o + d[c + 2] * v.z, 0); O.uTop.value.set(n[e] * o + d[e] * v.x, n[e + 1] * o + d[e + 1] * v.y, n[e + 2] * o + d[e + 2] * v.z);
    O.uEve.value.set(w.x * v.x, w.y * v.y, w.z * v.z, w.w * k); O.uMead.value.set(l.x * v.x, l.y * v.y, l.z * v.z, l.w * k);
    if (Z < INNER[1]) { w.set(0, 0, 0, 0); l.set(0, 0, 0, 0); return; }
    m.copy(O.uMed.value).lerp(dim.med, i); t.copy(O.uTop.value).lerp(dim.top, i); w.copy(O.uEve.value).multiplyScalar(1 - i); l.copy(O.uMead.value).multiplyScalar(1 - i);
  }
  function evening(Z) { const E = EVE; let i = 0; { const w = step3((.3 - Z) / .5) * step3((Z + 1.95) / .13); u.uMead.value.set(LOW[0] * w, LOW[1] * w, LOW[2] * w, u.uClouds.value ? .55 * w : 0); } if (Z >= E[0][0] || Z <= E[E.length - 1][0]) return u.uEve.value.set(0, 0, 0, 0); while (Z < E[i + 1][0]) i++; const a = E[i], b = E[i + 1], k = step3((a[0] - Z) / (a[0] - b[0])), v = j => a[j] + (b[j] - a[j]) * k; return u.uEve.value.set(v(1), v(2), v(3), u.uClouds.value ? v(4) : 0); }
  function apply(Z, t, o) {
    o = o || NONE;
    const r = row(Z, M), x = r[COL.exp], ar = !!(o.xr && o.ar), root = o.root;
    if (ar !== room) { room = ar; for (const m of SOFT) if (!m.userData.d3.melts) cover(m); }
    u.uZ.value = Z; u.uSwapW.value = meltW(Z); u.uT.value = u.uTime.value = t;
    if (root) { u.uRootW.value.copy(root.matrixWorld); u.uCI.value.copy(root.matrixWorld).invert(); }
    // the light: colours times strength times exposure
    turned = o.xr ? 0 : (o.az || 0);
    aim(u.uKey.value, r[COL.brg], r[COL.up], r[COL.view] * turned);
    mul(u.uKeyC.value, r, COL.key, x); mul(u.uSky.value, r, COL.sky, x); mul(u.uRim.value, r, COL.rim, x); mul(u.uThruC.value, r, COL.thru, x);
    const f = COL.fill, b = COL.bnc, h = x / 2;
    u.uFillA.value.set((r[f] + r[b]) * h, (r[f + 1] + r[b + 1]) * h, (r[f + 2] + r[b + 2]) * h);
    u.uFillB.value.set((r[f] - r[b]) * h, (r[f + 1] - r[b + 1]) * h, (r[f + 2] - r[b + 2]) * h);
    u.uWrap.value.set(w1(r[COL.soft]), wn(r[COL.soft]));
    { const s = u.uStrip.value, bb = (r[COL.sb] + r[COL.view] * turned) * D2R, e = r[COL.su] * D2R; s.set(Math.cos(e) * Math.sin(bb), Math.sin(e), -Math.cos(e) * Math.cos(bb), r[COL.sh]); }
    u.uExp.value = x; u.uLamps.value = r[COL.lamps];
    // the medium and the haze, measured from the placed seat
    u.uMed.value.set(r[COL.med], r[COL.med + 1], r[COL.med + 2], ar ? 1 : 0); u.uTop.value.set(r[COL.top], r[COL.top + 1], r[COL.top + 2]); if (ar) u.uTop.value.set(r[COL.med], r[COL.med + 1], r[COL.med + 2]); evening(Z); goDark(Z, ar);
    if (o.xr) u.uSeat.value.set(SEAT[0], SEAT[1], SEAT[2]);
    else u.uSeat.value.set(0, 0, 1).transformDirection(u.uCI.value).multiplyScalar(PAGE);
    if (o.eye) u.uSeat.value.set(o.eye[0], o.eye[1], o.eye[2]);
    const off = u.uSeat.value.length();
    seatPx = 370 * off;
    u.uHaze.value.set(r[COL.haze], off, FAR, step3((Z - .95) / .35));
    if (ar) u.uClose.value.set(1e3, 2e3); else zone(CLOSE, Z, u.uClose.value);   // (in AR nothing closes: the far band lets go, and a colour closed to first is a dark rim before your room)
    // (AR's far band as the two numbers of a line in the square of the distance; outdoors the haze's zone counts for what is
    // pulled only from the window on)
    zone(EDGE, Z, BAND);
    { const d = 1 / (BAND.y * BAND.y - BAND.x * BAND.x); u.uEdge.value.set(ar ? BAND.y * BAND.y * d : 1, ar ? d : 0, 0, AIR * Math.pow(10, Math.max(0, HERE - Z))); }
    // the slab (PL.slab), the output
    const s = PL.slab(Z);
    u.uPlane.value = PLANE; u.uCut.value = s.cut; u.uLid.value = s.lid; u.uTide.value = s.tide;
    u.uFin.value = o.linear ? 0 : 1;
    u.uNigh.value = o.xr && !ar && Z > NIGH[2] ? 1 - .001 * step3((NIGH[0] - Z) / (NIGH[0] - NIGH[1])) : 1;
    { const n = o.near || .05, q = o.far || 50; u.uFarD.value = q / (q - n); u.uNearD.value = n * u.uFarD.value; }
  }
  // the lens's numbers at Z (one object, refilled); keyDir in the content's frame, as last turned
  const MOOD = { aperture: 0, focusHeight: 0, air: 0, keyDir: new THREE.Vector3() };
  function mood(Z) {
    const r = row(Z, M2);
    MOOD.aperture = r[COL.ap]; MOOD.focusHeight = r[COL.fh]; MOOD.air = Math.min(1, 10 * r[COL.haze]);
    aim(MOOD.keyDir, r[COL.brg], r[COL.up], r[COL.view] * turned);
    return MOOD;
  }
  // how a thing that still shows goes: the radius round the focus, for its uGone (D3.mat's leave: true), from r0 units at Z = z0
  // to r1 at z1 (nearer than anything of it stands: then it may go). Outside in, so what is left of it is always whole
  const leave = (Z, z0, z1, r0, r1) => (Z >= z0 ? 1e4 : r0 * Math.pow(r1 / r0, step3((z0 - Z) / (z0 - z1))));
  // a thing's width in pixels as seen from the seat (at: its place over the focus, size: its width, both in units): 370 a unit
  // at the focus, on a page too, so a model's levels change at the same Z everywhere
  const px = (at, size) => { const s = u.uSeat.value, x = at.x === undefined ? at[0] : at.x, y = at.y === undefined ? at[1] : at.y, z = at.z === undefined ? at[2] : at.z; return size * (seatPx || 370 * 3.859) / Math.max(1e-3, Math.hypot(x - s.x, y - s.y, z - s.z)); };
  // the order of drawing inside one step of it: what stands nearer the seat first (z: its place towards you, units)
  const first = (z, order = 0) => order + .5 - .4 * Math.max(-1, Math.min(1, z / FAR));

  // ================================================================ the text ==
  // Every shared name, declared once in both stages and at one precision (half precision comes after them, for the leaves):
  // a set's own body, move and inside use them without declaring them again
  const UNI = `
uniform highp mat4 uCI, uRootW, uDraw, uShow;
uniform highp vec3 uEyeC, uKey, uKeyC, uFillA, uFillB, uSky, uRim, uThruC, uWrapA, uWrapB, uSeat, uBox0, uBox1, uFoot, uTop, uRod;
uniform highp vec4 uEve, uMead, uMed, uStrip, uHaze, uEdge, uGround, uCap, uCapL;
uniform highp vec2 uWrap, uClose, uHollow;
uniform highp float uFin, uNigh, uFarD, uNearD, uExp, uLamps, uPlane, uCut, uLid, uTide, uZ, uT, uShare, uGone, uScale, uThickMax, uBorn, uMorph, uGrainK, uGrainA, uCapK, uPx, uSwapW, uFirst, uDrawK;
uniform highp vec3 uSwap;
uniform highp sampler2D uNoise;
#ifdef D3_ARRAY
uniform highp sampler2DArray uGrain;
#endif
`;
  const VARY = `
varying vec3 vP, vV, vL, vLV, vN;
varying vec4 vCol, vBake, vKind;
varying vec2 vUv;
varying float vMelt;
#ifndef D3_HPX
varying vec2 vHz; varying vec4 vFar;
#endif
#ifdef D3_CAP
varying vec4 vCut, vLine;
#endif
#ifdef D3_TAN
varying vec3 vT;
#endif
#ifdef D3_GRAIN
#ifdef D3_GUV
varying vec3 vGA, vGB;
#else
flat varying vec3 vGA, vGB;
#endif
flat varying vec2 vGx;
#endif
`;
  const CURVE = 'vec3 d3Curve(vec3 c) { vec3 q = 6.2 * c; return c * (q + 0.5) / (c * (q + 1.7) + 0.06); }\n';
  // what lies behind everything, seen from the placed seat along D, a unit long: the one text for the backdrop and for the colour every far
  // or shut surface goes over into, so where a thing has gone nothing of it is left to see
  const FARC = `
vec3 d3Look(vec3 D) {
  float k = dot(D, uKey) * 0.5 + 0.5, h = min(1.0 - D.y, 1.0);
  return mix(uTop, uMed.rgb, h * h * h) * (0.75 + 0.6 * k * k + 0.25 * D.y);
}
vec3 d3Far(vec3 D) {   // (and outdoors the evening: the sun's cream round it and low down, and the lawn's own haze under the level)
  float k = dot(D, uKey) * 0.5 + 0.5, h = min(1.0 - D.y, 1.0); k *= k; h *= h * h;
  return mix(uTop, uMed.rgb, h) * (0.75 + 0.6 * k + 0.25 * D.y) + uEve.rgb * (k * k * (0.04 + 0.96 * h)) + uMead.rgb * clamp(-6.0 * D.y, 0.0, 1.0);
}
`;
  // haze a vertex (or, with haze: 'pixel', a pixel), measured from the seat, never from your head: vHz.x how much of the colour
  // behind has come over it, vHz.y (1 but in AR's far band) how much of it stands before your room. d3Shut: the closing zone,
  // by the square of the distance from the focus
  // (leave: true, a thing on its way out: past uGone units nothing of it is drawn, and the haze closes in on it by itself; not in AR, a dark rim before your room; a cut face does the same: d3CapPost)
  const SHUTC = 'float d3Shut(float r) { return smoothstep(uClose.x * uClose.x, uClose.y * uClose.y, r); }\n', SHUT = `
#ifdef D3_LEAVE
float d3Shut(float r) { float g = uGone * uGone; return max(smoothstep(uClose.x * uClose.x, uClose.y * uClose.y, r), (1.0 - uMed.w) * smoothstep(0.36 * g, 0.8 * g, r)); }
#else
${SHUTC}#endif
`;
  const HAZE = SHUT + `
void d3Haze(vec3 p, float d) {   // (d: how far p is from the seat)
  float r = dot(p, p), k = exp2(-uHaze.x * max(d - uHaze.y, 0.0)) * (1.0 - d3Shut(r));
  vHz = vec2(max(1.0 - k, uShare), clamp(uEdge.x - r * uEdge.y, 0.0, 1.0));
}
`;
  // (NIGH: the lawn is pulled, so past 41 units it would cover whoever lies on it, and past 50 the camera sees nothing. All that is one with the person, down to the liver, therefore has the same thousandth less depth (tuck: true) from Z to Z,
  // till the lawn goes, PARK_OUT: a share of the depth itself keeps what is flat flat, so nothing of it changes places with the rest, however large its triangles are)
  // the outdoor pull: what lies past the far sphere is drawn nearer along the same look, the same size. The air takes at most
  // 0.6 of a thing, and all of it at uEdge.w; in AR what is past the far band fades over Z 1.3 to .95
  const PULL = `
vec3 d3Pull(vec3 p) {
  vec3 e = p - uSeat; float d = length(e), k = 0.86 * uHaze.z, x = max(d - k, 0.0), r = dot(p, p);
  float air = smoothstep(0.5 * uEdge.w, uEdge.w, d), h = min(1.0 - exp2(-uHaze.x * max(d - uHaze.y, 0.0)), 0.6);
  h = 1.0 - (1.0 - h) * (1.0 - air);
  vHz = vec2(max(h, uShare), mix(uHaze.w, 1.0, clamp(uEdge.x - r * uEdge.y, 0.0, 1.0)) * (1.0 - uMed.w * air));
  return uSeat + e * ((d - x + 0.12 * uHaze.z * x / (x + k)) / d);
}
`;
  const VERT = `
vec3 d3Oct(vec2 e) {
  vec3 n = vec3(e, 1.0 - abs(e.x) - abs(e.y)); float t = max(-n.z, 0.0);
  n.xy += vec2(n.x < 0.0 ? t : -t, n.y < 0.0 ? t : -t);
  return normalize(n);
}
vec3 d3Tan(vec3 n, float b) {
  float s = n.z < 0.0 ? -1.0 : 1.0, k = -1.0 / (s + n.z), m = n.x * n.y * k, a = b * 6.2586416;
  return cos(a) * vec3(1.0 + s * n.x * n.x * k, s * m, -s * n.x) + sin(a) * vec3(m, s + n.y * n.y * k, -n.y);
}
vec3 d3Place(vec3 position) { return uBox0 + position * uBox1; }
vec3 d3Turn(vec4 q, vec3 v) { vec3 t = 2.0 * cross(q.xyz, v); return v + q.w * t + cross(q.xyz, t); }
// (a copy's own turn; a mesh has none, unless its movement gives it one, nor a copy its movement lays itself: still)
#ifdef D3_STILL
vec3 d3As(vec4 q, vec3 v) { return v; }
#else
vec3 d3As(vec4 q, vec3 v) { return d3Turn(q, v); }
#endif
`;
  // the vertex head: the file's arrays decoded, a copy placed, born and folded away outside its window, the levels' morph, the
  // set's own movement, then the ride on the plane, the cut's radii, the grain's two directions and the haze. d3Move(p, n, at, q):
  // the point and its normal in the model's own frame, at the copy's place and scale, q its turn (at 0 and 1, q none, for a mesh)
  // D3_GROWN (FORMS.swarm, every level but the coarsest): a copy is not born again, it grows out of the coarser level's surface. uFirst: 1 for a coarsest level
  // that shares the others' program: it is born
  const VMAIN = `
attribute vec2 aN, aUv;
attribute vec4 aCol, aBake, aKind;
#ifdef D3_MORPH
attribute vec3 aFrom; attribute vec2 aFromN;
#endif
#ifdef D3_CROWD
attribute vec4 iPos, iQuat, iTint; attribute vec2 iWin;
#endif
#ifdef D3_CAP
attribute vec2 aCut;
#endif
D3_MOVE_TEXT
void main() {
#ifdef D3_BARE
  vec3 p = d3Place(position), n = vec3(0.0, 1.0, 0.0), t = n;
#else
  vec3 p = d3Place(position), n = d3Oct(aN), t = d3Tan(n, aBake.w);
#endif
#ifdef D3_MORPH
  float mo = uMorph;
#ifdef D3_GROWN
  mo *= max(uFirst, smoothstep(0.0, 0.2, iWin.x - uZ));
#endif
  p = mix(d3Place(aFrom), p, mo); n = normalize(mix(d3Oct(aFromN), n, mo) + vec3(1e-5));
#endif
  vCol = vec4(aCol.rgb * aCol.rgb, aCol.a); vBake = vec4(aBake.xy, 1.0 - aBake.z, 1.0); vUv = aUv * D3_UVK;
  vKind = aKind * D3_KINDK * vec4(1.0, 1.0 / 255.0, 1.0, 1.0 / 255.0);
  vec4 at = vec4(0.0, 0.0, 0.0, 1.0), q = vec4(0.0, 0.0, 0.0, 1.0); float b = uBorn, on = 1.0; vec2 melt = uSwap.xy;
#ifdef D3_CROWD
  at = iPos; q = iQuat;
#ifndef D3_BARE
  vCol.rgb *= iTint.rgb * iTint.rgb; vBake.x *= iTint.a;
#endif
  on = step(uZ, iWin.x) * step(iWin.y - uSwapW, uZ);
  melt.y = max(melt.y, (iWin.y - uZ) / uSwapW);
#ifdef D3_GROWN
  melt.x = min(melt.x, (iWin.x - uZ) / uSwapW + 9.0 * uFirst); b *= max(1.0 - uFirst, smoothstep(0.0, 0.3, iWin.x - uZ));
#else
  b *= smoothstep(0.0, 0.3, iWin.x - uZ);
#endif
#endif
  vMelt = min(2.0 * melt.x, 2.0 - 2.0 * melt.y);
#ifndef D3_BARE
  // (what light does in a hollow: it goes from wall to wall and takes their colour, so no shade is ever grey or black)
  { vec3 f = 1.0 / (1.0 - 0.9 * (1.0 - vBake.x) * min(vCol.rgb, vec3(0.9))); float g = dot(f, vec3(0.3, 0.5, 0.2)); vBake.x *= g; vCol.rgb *= f / g; }
#endif
#ifdef D3_MOVE
  d3Move(p, n, at, q);
#endif
  vL = p;
  vec3 eye = uEyeC;
#ifdef D3_RIDE
  // (places count down, normals and tangents stand up: the shape as it is seen; a copy turns about the upright alone)
  vec3 r = at.xyz + d3As(q, p) * at.w, m = d3As(q, n), tv = d3As(q, t);
  float sc = uScale * at.w; mat3 A = mat3(1.0, 0.0, 0.0, 0.0, -1.0, 0.0, 0.0, 0.0, 1.0);
  vP = vec3(r.x * uScale, uPlane - r.y * b * uScale, r.z * uScale); vN = normalize(vec3(m.x * b, m.y, m.z * b));
#else
  mat3 A = mat3(uDraw) / uDrawK; float sc = uDrawK * at.w;
#ifdef D3_CROWD
  vec3 c = (uDraw * vec4(at.xyz, 1.0)).xyz, o = A * d3As(q, p) * sc;
#else
  vec3 c = (uDraw * vec4(at.xyz + uFoot, 1.0)).xyz, o = A * (d3As(q, p) - uFoot) * sc;
#endif
  b = max(b, 0.02); o.y *= b; vP = c + o; vN = A * d3As(q, n); vN = normalize(vec3(vN.x * b, vN.y, vN.z * b));
  vec3 tv = A * d3As(q, t);
#endif
  vCol.rgb = mix(uGround.rgb, vCol.rgb, mix(1.0, b, uGround.w));
#ifdef D3_PULL
  vP = d3Pull(vP);
#endif
#ifndef D3_HPX
  { vec3 e = vP - uSeat; float d = length(e); vFar = vec4(d3Far(e / d), d);
#ifdef D3_HAZEV
    d3Haze(vP, d);
#endif
  }
#endif
  vV = eye - vP;
  vec4 qi = vec4(-q.xyz, q.w); vLV = d3As(qi, vV * A) / sc;
#ifdef D3_TAN
  vT = tv;
#endif
#ifdef D3_CAP
  { float w = max(uBox1.x, max(uBox1.y, uBox1.z)), r = aCut.x * w, R = abs(aCut.y) * w;
    vCut = vec4(r, r < 0.0 ? -r : R, r < 0.0 ? R : r, aBake.z * uThickMax) * D3_CUTK;
    float lw = min(uCapL.w * D3_CUTK / sc, 0.1 * (r == 0.0 ? vCut.w : vCut.z - vCut.y)); vec2 lr = vec2(vCut.y + lw, vCut.z - lw);
    vLine = vec4(r == 0.0 ? vec2(lw, vCut.w - lw) : vec2(vCut.y > 0.0 ? lr.x * lr.x : -1.0, lr.y * lr.y), eye.y - uCut, r == 0.0 ? lw : vCut.z * vCut.z - lr.y * lr.y);
    if (r < 0.0) vBake.x = 1.0;
    vBake.x *= mix(uHollow.x, 1.0, exp2(-max(uCut - vP.y, 0.0) * uHollow.y)); }
#endif
#ifdef D3_GRAIN
#ifdef D3_KTILE
  float gk = floor(vKind.z / 32.0 + 1e-3), ga = -2.0 * uGrainA * gk / 7.0; vGx.y = floor(vKind.z - 32.0 * gk + 0.5);
#else
  vGx.y = D3_TILE; float ga = -2.0 * uGrainA;
#endif
#ifdef D3_GUV
  vGA = tv; vGB = cross(vN, vGA) * ga; vGA *= ga; vGx.x = 0.0;
#else
  vec3 an = abs(n); vGx.x = an.x > an.y ? (an.x > an.z ? 0.0 : 2.0) : (an.y > an.z ? 1.0 : 2.0);
  vec3 g1 = vGx.x < 0.5 ? vec3(0.0, 1.0, 0.0) : vGx.x < 1.5 ? vec3(0.0, 0.0, 1.0) : vec3(1.0, 0.0, 0.0);
  vGA = A * d3As(q, g1) * ga; vGB = A * d3As(q, vGx.x < 0.5 ? vec3(0.0, 0.0, 1.0) : vGx.x < 1.5 ? vec3(1.0, 0.0, 0.0) : vec3(0.0, 1.0, 0.0)) * ga;
#endif
#endif
#ifdef D3_STRAND
  // (hair: its strands run along each lock by the mesh's own uv, tan across them; 48 repeats of the tile in 0..1: models/person-hair.mjs, SPAN)
  if (aUv.x > 0.0) { vL = vec3(aUv * D3_UVK * 48.0 / uGrainK, 0.0); vGx.x = 2.0; vGA = A * d3As(q, t) * (uStrand * gk / 7.0); vGB = vec3(0.0); }
#endif
  gl_Position = on > 0.5 ? uShow * vec4(vP, 1.0) : vec4(2.0, 2.0, 2.0, 1.0);
#ifdef D3_TUCK
  gl_Position.z = uNigh * (gl_Position.z + gl_Position.w) - gl_Position.w;
#endif
  // (the level that comes in stands a hair before the one it takes the place of until that has gone, and the going one steps back once
  // it is covered: so neither hides the other's half)
  gl_Position.z += projectionMatrix[3][2] * ((uSwap.z < 0.0 ? -uSwap.z : 0.006) * (1.0 - step(1.0, melt.x)) - max(uSwap.z, 0.0) * clamp(10.0 * melt.y - 4.0, 0.0, 1.0)) * on;
}
`;
  // what lies behind everything (haze: any sphere about the focus, seen from inside): always at the far end of the depth, and
  // nothing at all in AR, where that is your room
  const VBACK = `
void main() {
  vP = normalize(position) * uHaze.z; vHz = vec2(0.0, 1.0); vFar = vec4(0.0); vV = vP - uSeat; vL = vP; vLV = vP; vN = vP - uEyeC; vCol = vec4(0.0); vBake = vCol; vKind = vCol; vUv = vec2(0.0);
  vec4 g = uShow * vec4(vP, 1.0);
  g.z = g.w * 0.9999999;
  gl_Position = uMed.w > 0.5 ? vec4(2.0, 2.0, 2.0, 1.0) : g;
}
`;
  // lights and stars: points, finished here (their edge then falls more slowly, as the curve would have it), added on. aCol: the colour (square root) and the size, a share of uDot.x (units);
  // never under uDot.y pixels, its light then kept true by its brightness, nor over uDot.z; movement (aKind.w): the shimmer
  const VLAMP = `
attribute vec4 aCol, aKind;
uniform highp vec4 uDot;
D3_MOVE_TEXT
void main() {
  vec3 p = d3Place(position), n = vec3(0.0, 1.0, 0.0); vec4 at = vec4(0.0, 0.0, 0.0, 1.0), q = at;
  vCol = vec4(aCol.rgb * aCol.rgb, aCol.a); vKind = aKind * D3_KINDK * vec4(1.0, 1.0 / 255.0, 1.0, 1.0 / 255.0);
#ifdef D3_MOVE
  d3Move(p, n, at, q);
#endif
  vL = p; vLV = n; vN = n; vBake = vec4(1.0); vUv = vec2(0.0); vFar = vec4(0.0);
  vP = (uDraw * vec4(p, 1.0)).xyz;
#ifdef D3_PULL
  vP = d3Pull(vP);
#endif
#ifdef D3_HAZEV
  d3Haze(vP, distance(vP, uSeat));
#endif
  vV = uEyeC - vP;
  vec4 mv = viewMatrix * (uRootW * vec4(vP, 1.0));
  float w = uDot.x * vCol.a * uPx * projectionMatrix[1][1] / max(-mv.z, 0.01), k = clamp(w, uDot.y, uDot.z);
  float s = 1.0 + 0.3 * vKind.w * sin(uT * 1.7 + 61.0 * fract(p.x * 7.13 + p.z * 3.71));
  vec3 c = vCol.rgb * (uDot.w * uExp * uLamps * s * min(w * w / (k * k), 1.0) * (1.0 - vHz.x) * vHz.y);
  vCol = vec4(uFin > 0.5 ? d3Curve(c + 0.02) - 0.1293 : c, 0.0);
  gl_PointSize = k; gl_Position = projectionMatrix * mv;
}
`;
  // ---- the pixels
  const SURF = `struct Surf { vec3 alb; float rough; vec3 N; float ao; float thin; float sun; float wet; vec3 glow; };
vec2 d3Hz;   // (vHz, or on a cut face the haze of the cut itself)
float d3Cov = 1.0;
float d3Edge(highp float x) { return clamp(0.5 + x / max(fwidth(x), 1e-12), 0.0, 1.0); }
float d3Soft(highp float x) { return clamp(1.0 + x / max(fwidth(x), 1e-12), 0.0, 1.0); }
vec4 d3FinO(vec3 c) {
  c = mix(c, vFar.rgb, d3Hz.x);
  c = uFin > 0.5 ? d3Curve(c) : min(c, vec3(8.0));
  return vec4(c * d3Hz.y, d3Hz.y);
}
`;
  const FINA = `vec4 d3Fin(vec3 c, float a) {
  c = mix(c, vFar.rgb * a, d3Hz.x);
  // (finished here it is laid over what is finished already: right where that is of a middling tone, 0.12, near it elsewhere)
  float b = 1.0 - a;
  c = uFin > 0.5 ? d3Curve(c + 0.12 * b) - 0.4234 * b : min(c, vec3(8.0));
  return vec4(c, a) * d3Hz.y;
}
`;
  const LIGHT = `vec3 d3Light(Surf s, vec3 V) {
  float nl = dot(s.N, uKey), nv = max(dot(s.N, V), 0.0);
#ifdef D3_THIN
  vec3 k = clamp(nl * uWrapA + uWrapB, 0.0, 1.0) * s.sun;
  float t = max(0.3 - nl, 0.0);
  vec3 dif = uKeyC * k + uThruC * (t * t * s.thin) + (uFillA + uFillB * s.N.y) * s.ao;
#else
  float k = clamp(nl * uWrap.x + uWrap.y, 0.0, 1.0) * s.sun;
  vec3 dif = uKeyC * k + (uFillA + uFillB * s.N.y) * s.ao;
#endif
  vec3 H = normalize(V + uKey);
  float nh = dot(s.N, H), r2 = s.rough * s.rough, a2 = r2 * r2;
#ifndef D3_CAP
  // (where the surface turns within one pixel its gloss is as much wider: a highlight finer than a pixel would blink. A cut wall's
  // normal jumps from its side to its cut face, and most of it is flat: left alone)
  vec2 nw = fwidth(s.N.xz); a2 += min(0.22 * dot(nw, nw), 0.18);
#endif
  float q = nh * nh * (a2 - 1.0) + 1.0;
  float key = min(a2 / (q * q * (2.0 * s.rough + 1.0)), 16.0) * max(nl, 0.0) * s.sun;
  float e = 1.0 - nv; e = e * e; e = e * e;
  float sky = (0.04 + 0.5 * e) * s.ao;
#ifdef D3_STRIP
  vec3 R = s.N * (2.0 * nv) - V;
  float x = abs(dot(R, uStrip.xyz) - uStrip.w);
#ifdef D3_TWO
  float w = clamp(1.0 - x * 3.0, 0.0, 1.0) + clamp(1.0 - x * 9.0, 0.0, 1.0);
#else
  float w = 2.0 * clamp(1.0 - x / (0.10 + 0.4 * s.rough), 0.0, 1.0);
#endif
  sky *= 1.0 + 3.3 * w * clamp(R.y * 1.4, 0.0, 1.0);
#endif
  return s.alb * dif + (uKeyC * (key * 0.25) + uSky * sky) * s.wet + uRim * (e * s.ao) + s.glow;
}
`;
  const DRY = `vec3 d3Dry(Surf s) {
  vec3 dif = uKeyC * (clamp(dot(s.N, uKey) * uWrap.x + uWrap.y, 0.0, 1.0) * s.sun) + (uFillA + uFillB * s.N.y) * s.ao;
  return s.alb * dif + s.glow;
}
`;
  const LEAF = `vec3 d3Leaf(Surf s) {
  float nl = dot(s.N, uKey), k = clamp(nl * uWrap.x + uWrap.y, 0.0, 1.0), t = max(-nl, 0.0) * s.thin;
  return s.alb * ((uKeyC * k + uThruC * t) * s.sun + (uFillA + uFillB * s.N.y) * s.ao) + s.glow;
}
`;
  const WATER = `vec3 d3Water(Surf s, vec3 V) {
  float nl = dot(s.N, uKey), nv = max(dot(s.N, V), 0.0);
  float e = 1.0 - nv; e = e * e; e = e * e;
  vec3 R = s.N * (2.0 * nv) - V, H = normalize(V + uKey);
  float g = max(dot(R, uKey), 0.0); g = g * g; g = g * g; g = g * g;
  vec3 sky = mix(uSky, uRim, clamp(1.0 - R.y * 2.0, 0.0, 1.0)) * (0.10 + 0.9 * e) + uKeyC * (g * g * s.wet);
  return s.alb * (uKeyC * max(nl * 0.4, 0.0) + uFillA) * s.ao + sky + uKeyC * (g * 0.12) + s.glow;
}
`;
  const GLASS = `vec4 d3Glass(Surf s, vec3 V) {
  float nv = abs(dot(s.N, V)), e = 1.0 - nv; e = e * e; e = e * e;
  vec3 R = s.N * (2.0 * nv) - V;
  float w = clamp(1.0 - abs(dot(R, uStrip.xyz) - uStrip.w) * 5.0, 0.0, 1.0);
  float a = clamp(s.thin * (0.08 + 0.8 * e), 0.0, 1.0);
  return vec4(s.alb * uFillA * a + uSky * ((0.05 + 0.4 * e) * (1.0 + 3.0 * w) * s.thin), a);
}
`;
  // the cut: over uCut nothing; a back face through which you look at the cut is drawn as the cut, at the cut's own depth, where
  // the inside test says the solid is there. d3Cut: 1 on the cut face; d3Q: how far into the solid it lies (slab: units under
  // its skin; tube and ball: the square of the distance from the axis or the middle)
  // The inside test gives how much of the pixel the solid fills: 1 up to its edge, then down to 0 one pixel further out (d3Soft). Out
  // there the solid's own wall lies right under the cut's plane, whole, and shows between: so the edge is as smooth as a triangle's and
  // nothing is ever seen through it
  // d3E: in pixels, how far inside the edge this place lies, and how wide the cut's line is: of the cut face, or of the wall under the
  // cut. A pixel's size on the cut, d3Pw, is taken from the place on the plane, which runs evenly over the picture: what the back
  // faces give jumps at every outline of theirs, and would leave bits of a cut face there
  // (d3Rod: a straight rod with round ends along its model's x, uRod: half the length between the ends' middles, the inner radius, the outer; it knows where it ends, so its
  // cut is whole at the tips too: for short things. d3Ring: a ring about its model's y, uRod.x its own radius. A tube reaches eight of its radii along itself and no more: a look along a short rod would find the cut far past the rod's end,
  // a stray light dot in front of whatever stands there)
  const CAP = `float d3Q; vec2 d3E = vec2(-9.0), d3Pw;
float d3Fill(vec2 R, float w) { d3E = vec2(min(d3Q - R.x, R.y - d3Q), vLine.w) / max(w, 1e-12); return clamp(1.0 + d3E.x, 0.0, 1.0); }
vec2 d3Two(vec2 r) { return vec2(r.x > 0.0 ? r.x * r.x : -1e4, r.y * r.y); }   // (a solid one has no inner edge)
float d3Slab(vec3 d, vec3 N, float T) { d3Q = -dot(d, N); return d3Fill(vec2(0.0, 1.25 * T), dot(abs(N.xz), d3Pw)); }
float d3Tube(vec3 d, vec3 N, vec3 D, float r, vec2 R) { vec3 a = d + N * r; float t = dot(a, D); a = a - D * t; d3Q = dot(a, a); return abs(t) > 8.0 * R.y ? 0.0 : d3Fill(d3Two(R), dot(abs(a.xz), d3Pw * 2.0)); }
vec3 d3On() { return vL + vLV * (1.0 - vLine.z / vV.y); }   // (the place on the cut, model units)
float d3Rod() { vec3 q = d3On(); q.x -= clamp(q.x, -uRod.x, uRod.x); d3Q = dot(q, q); return d3Fill(d3Two(uRod.yz), fwidth(d3Q)); }
float d3Ring() { vec3 q = d3On(); q.x = length(q.xz) - uRod.x; d3Q = dot(q.xy, q.xy); return d3Fill(d3Two(uRod.yz), fwidth(d3Q)); }
float d3Ball(vec3 d, vec3 N, float r, vec2 R) { vec3 a = d + N * r; d3Q = dot(a, a); return d3Fill(d3Two(R), dot(abs(a.xz), d3Pw * 2.0)); }
void d3CapPost(float s, float isIn, vec3 P, inout vec3 L, inout Surf S) {
  // (a wall ends under every cut face, its own and one that yields (under: 1, 2). Seen steeply its last pixel reaches from well over the
  // cut to well under it, and by the depth of its middle it would stand before the face next to it: a dotted line. So never nearer than the cut)
  float cutZ = uFarD - uNearD * gl_FragCoord.w / s; gl_FragDepth = max(gl_FragCoord.z, cutZ) + 2.6e-5 D3_YIELD;
  vec3 q = isIn > 0.0 ? P : vP; float r = dot(q, q);
#ifdef D3_LEAVE
  float g = uGone * uGone, e = fwidth(dot(vP, vP)); if (isIn > 0.0) e = dot(abs(q.xz), d3Pw * 2.0);
  e = clamp(0.5 + (g - r) / max(e, 1e-12), 0.0, 1.0); if (e <= 0.0) discard; d3Cov *= e;
#endif
  if (isIn > 0.0) {
    gl_FragDepth = cutZ D3_YIELD; S.N = vec3(0.0, 1.0, 0.0); S.ao = 1.0; S.sun = 1.0; d3Cov *= isIn;
    // (the haze of the cut, not of the back face it is drawn by: two back faces, one behind the other, draw the same cut)
    d3Hz = vec2(max(1.0 - exp2(-uHaze.x * max(vFar.w * s - uHaze.y, 0.0)) * (1.0 - d3Shut(r)), uShare), clamp(uEdge.x - r * uEdge.y, 0.0, 1.0));
#ifdef D3_LEAVE
    d3Hz.x = max(d3Hz.x, (1.0 - uMed.w) * smoothstep(0.36 * g, 0.8 * g, r));   // (as its walls: a face that kept its light to its last edge would hang there as a disc)
#endif
    L = vL + vLV * (1.0 - s);
  } else if (!gl_FrontFacing) { S.N = -S.N; S.sun = 0.0; }
}
`;
  // d3Rim(): how much of this pixel is the cut's line, uCapL.w units wide: on the cut face its outline, on the wall the last of it
  // under the cut. A line finer than a pixel goes pale instead of into dots (a set's own inside test sets d3Q, the square of its
  // distance in the model's units, to have it). d3Line(): the same as yes or no
  const LINE = `float d3Rim() { return clamp(1.0 + d3E.y - d3E.x, 0.0, 1.0) * min(d3E.y, 1.0); }
bool d3Line() { return d3Rim() > 0.5; }
// what a cut lays bare, unless the set's own body says: the thing's own colour, paler (uCap.w of uCap over it), a grain that grows with it, a
// shade under the rim, and inside the pale line a dark gap and a second, fainter line: a skin of two leaves
void d3Face(inout Surf s, vec3 L) {
  vec3 g = vec3(0.5);
#ifdef D3_ARRAY
  g = texture(uGrain, vec3(vec2(L.x + 0.37 * L.y, L.z + 0.61 * L.y) * uCapK, 5.0)).xyz;
#endif
  float e = d3E.x / max(d3E.y, 1.5);
  s.alb = mix(mix(s.alb, uCap.rgb, uCap.w) * ((0.8 + 0.6 * g.z) * clamp(0.55 + 0.08 * e, 0.0, 1.0)), uCapL.rgb, 0.5 * clamp(1.4 - abs(e - 2.8), 0.0, min(0.5 * d3E.y, 1.0)));
}
`;
  const INSIDE = { slab: 'd3Slab(d, vN, vCut.w)', ball: 'd3Ball(d, vN, vCut.x, vCut.yz)', rod: 'd3Rod()', ring: 'd3Ring()', tube: 'd3Tube(d, vN, vT, vCut.x, vCut.yz)', mixed: '(vCut.x == 0.0 ? d3Slab(d, vN, vCut.w) : d3Tube(d, vN, vT, vCut.x, vCut.yz))', own: 'd3In(d, vN)' };

  // A change of level (D3.melt): the new one comes in over the old, then the old goes, each laid over the other by its alpha as paint is
  // (melting() puts the material into the pass of see-through things for as long as it lasts; it still writes its depth). One of the
  // two is always whole, so nothing behind them shows. Shares of a pixel's samples, tried first, are a grid that stands on the eye like a dirty
  // window. D3.ops leaves the line out
  const MELT = {
    soft: '  if (vMelt < 1.0) gl_FragColor.a *= clamp(vMelt, 0.0, 1.0);',   // (times what is there: AR's far band is a share of alpha too)
    blend: '  if (vMelt < 1.0) gl_FragColor *= clamp(vMelt, 0.0, 1.0);',
    lean: /if\(vMelt<1\.0\)d3Out(?:\.a)?\*=clamp\(vMelt,0\.0,1\.0\);/,
  };
  const FMAIN = `
float d3Cut = 0.0;
#ifdef D3_GRAIN
vec4 d3G;
#endif
D3_LINE_TEXT
D3_BODY_TEXT
void main() {
  vec3 L = vL;
#ifdef D3_GRAIN
#ifdef D3_GUV
  d3G = texture(uGrain, vec3(vUv * uGrainK, vGx.y));
#else
  d3G = texture(uGrain, vec3((vGx.x < 0.5 ? vL.yz : vGx.x < 1.5 ? vL.zx : vL.xy) * uGrainK, vGx.y));
#endif
#endif
#ifdef D3_LEAVE
#ifndef D3_CAP
  d3Cov = min(d3Cov, d3Edge(uGone * uGone - dot(vP, vP)));
#endif
#endif
#ifdef D3_CAP
  // (a wall that faces you ends hard at the cut: the cut's own face, a pixel wider, lies over its end)
  float k = vLine.z / vV.y, isIn = 0.0; vec3 d = vV * (1.0 - k);
  vec3 P = vP + d; d3Pw = fwidth(P.xz);
  d3E = vec2(uCut - vP.y, uCapL.w) / max(fwidth(vP.y), 1e-12);
  if (gl_FrontFacing) d3Cov = step(0.0, d3E.x); else {
    d3Cov = clamp(0.5 + d3E.x, 0.0, 1.0);
#ifdef D3_OWNIN
    d3Q = 0.0; vec2 e = d3E;
#endif
    isIn = D3_INSIDE;
#ifdef D3_OWNIN
    float w = fwidth(d3Q); if (isIn > 0.0 && d3E == e) d3Fill(vCut.yz * vCut.yz, w);
#endif
  }
#endif
#ifdef D3_CUTS
  if (d3Cov <= 0.0) discard;
#endif
#ifdef D3_HPX
  { vec3 e = vP - uSeat; float d = length(e); d3Haze(vP, d); vFar = vec4(d3Look(e / d), d); }
#endif
  d3Hz = vHz;
#ifndef D3_NOV
  vec3 V = normalize(vV);
#endif
#ifdef D3_GRAIN
  vec3 N = normalize(vN + vGA * (d3G.x - 0.5) + vGB * (d3G.y - 0.5));
#else
  vec3 N = normalize(vN);
#endif
#ifdef D3_BOTH
  N = gl_FrontFacing ? N : -N;
#endif
  Surf s; s.alb = vCol.rgb; s.rough = vCol.a; s.N = N; s.ao = vBake.x; s.sun = vBake.y; s.thin = vBake.z; s.wet = vKind.y; s.glow = vec3(0.0);
#ifdef D3_CAP
  d3CapPost(k, isIn, P, L, s); d3Cut = isIn > 0.0 ? 1.0 : 0.0;
#endif
  d3Body(s, L);
  gl_FragColor = D3_OUT;
#ifdef D3_BLEND
${MELT.blend}
#else
${MELT.soft}
#ifdef D3_SOFT
  gl_FragColor.a *= d3Cov;
#endif
#endif
}
`;
  // (a wide dark slope of colour: half a step of the picture's 256 more or less from pixel to pixel, and it has no bands)
  // (outdoors, uEve.w: the sun and its glow, and a few long clouds, drawn once as a dome (uClouds, sets/park.js: the sky from overhead to 3 degrees under the level,
  // stereographic) and seen along your own eye's line (vN), so they stand as far off as a sky does for either eye. Its alpha is how thick a cloud is, its grey how much of
  // the low sun lies on it; under 14 degrees its grey is the rim of the park round the blanket instead: uMead.w, how much of that, takes over as the air closes over the
  // trees themselves, so the horizon never lies empty)
  const FBACK = `uniform sampler2D uClouds;
void main() {
  vec3 c = d3Far(normalize(vV));
  if (uEve.w > 0.0) {
    vec3 D = normalize(vN); vec4 a = texture2D(uClouds, D.xz * (0.47 / (1.0001 + D.y)) + 0.5), g = vec4(5.8, 23.0, 138.0, 1900.0) * (dot(D, uKey) - 1.0);   // (g: the sun's four glows, wide to narrow; the disc's edge is g.w's)
    float low = clamp(9.0 - 36.0 * D.y, 0.0, 1.0), k = 0.86 * uEve.w * a.w, m = uMead.w * low * a.y, r = mix(a.y, 0.6, low), o = 1.0 - m; g.w = clamp(17.4 * g.w + 1.7, 0.0, 1.0) * 14.0 + 6.0 * exp2(g.w); g.xyz = exp2(g.xyz);
    c = c * (o - o * k) + uMed.rgb * (o * k * (0.74 + 0.55 * r) + m * vec3(0.46, 0.56, 0.50)) + uEve.rgb * (o * (k * (0.30 + 0.9 * r + 1.1 * g.x) + (1.0 - 0.7 * k) * (dot(g.xyz, vec3(0.16, 0.55, 1.2)) + g.w)) + 0.25 * m * g.x);
  }
  if (uFin > 0.5) c = d3Curve(c) + (fract(52.9829 * fract(dot(gl_FragCoord.xy, vec2(0.06711, 0.00584)))) - 0.5) / 255.0;
  gl_FragColor = vec4(c, 1.0);
}
`;
  const FLAMP = 'void main() { vec2 q = gl_PointCoord - 0.5; float a = max(1.0 - 4.0 * dot(q, q), 0.0); gl_FragColor = vec4(vCol.rgb * (a * (a + (1.0 - a) * uFin)), 0.0); }\n';

  // the bodies a family has when the set gives none: the model's own colours, the grain's height as tone and gloss, on a cut
  // the face (d3Face: uCap, its w how much of it over the model's own colour) and the line uCapL (w: its width, units)
  const B_CAP = 'if (d3Cut > 0.5) d3Face(s, L); s.alb = mix(s.alb, uCapL.rgb, 0.8 * d3Rim());';
  const bodyOf = (fam, d) => {
    const b = [];
    if (fam === 'water' && d.D3_ARRAY !== undefined) b.push('vec2 w = L.xz * uGrainK, a = texture(uGrain, vec3(w + uT * vec2(0.013, 0.021), 4.0)).xy + texture(uGrain, vec3(w.yx * 1.63 - uT * vec2(0.017, 0.011), 4.0)).xy - 1.0; s.N = normalize(s.N - uGrainA * vec3(a.x, 0.0, a.y));');
    else if (d.D3_GRAIN !== undefined) b.push(fam === 'lacquer' ? '' : fam === 'leaf' ? 's.alb *= 0.62 + 0.76 * d3G.z;' : 's.alb *= 0.86 + 0.28 * d3G.z; s.rough += (d3G.w - 0.5) * 0.3;');
    if (d.D3_CAP !== undefined) b.push(B_CAP);
    return `void d3Body(inout Surf s, vec3 L) { ${b.join(' ')} }\n`;
  };

  // three.js puts nothing before these texts (RawShaderMaterial): its own names, its precision and GLSL 3's words for the old ones stand here. So a
  // program is its text alone, and two materials that differ by a side or by how they blend share one
  const PRECISE = ['float', 'int', 'sampler2D', 'sampler2DArray'].map(t => `precision highp ${t};\n`).join('');
  const HEADV = PRECISE + '#define attribute in\n#define varying out\n#define texture2D texture\nuniform mat4 modelMatrix, viewMatrix, projectionMatrix;\nuniform vec3 cameraPosition;\nattribute vec3 position;\n';
  const HEADF = PRECISE + '#define varying in\n#define texture2D texture\n#define gl_FragColor d3Out\nout highp vec4 d3Out;\n';

  // =============================================================== materials ==
  // the families: the light's text and the line that uses it; lim: operations a pixel with the set's body, and reads (the
  // plan's table, section 4); cut: what a cap may add by its inside test
  const FAM = {
    dry: { text: DRY, out: 'd3FinO(d3Dry(s))', lim: [150, 4], def: ['D3_NOV'] },   // (four reads for the lawn's sake: the place, the blades, the tussocks, the clover; and the near land's: its colour, the finer half of its light, the fields twice)
    gloss: { text: LIGHT, out: 'd3FinO(d3Light(s, V))', lim: [177, 2] },
    leaf: { text: LEAF, out: 'd3FinO(d3Leaf(s))', lim: [105, 1], half: true, def: ['D3_NOV'] },
    wet: { text: LIGHT, out: 'd3FinO(d3Light(s, V))', lim: [237, 2], def: ['D3_THIN', 'D3_STRIP'] },
    lacquer: { text: LIGHT, out: 'd3FinO(d3Light(s, V))', lim: [197, 1], def: ['D3_STRIP', 'D3_TWO'] },
    water: { text: WATER, out: 'd3FinO(d3Water(s, V))', lim: [160, 2] },
    glass: { text: FINA + GLASS + 'vec4 d3See(Surf s, vec3 V) { vec4 g = d3Glass(s, V); return d3Fin(g.rgb, g.a); }\n', out: 'd3See(s, V)', lim: [105, 1] },
    haze: { lim: [200, 2] },
    lamp: { lim: [15, 0] },
    // (what stands round you from the cell in, sets/around.js: its own text whole, o.vert and o.frag, after the shared names; laid over what is behind it)
    soft: { lim: [130, 3] },
  };
  const CUTLIM = { slab: 148, ball: 156, rod: 164, ring: 169, tube: 170, mixed: 170, own: 163 };   // (about 50 of it for edges and a line as smooth as a triangle's, 35 for what the cut lays bare: d3Face)
  // a set's own text may name a shared uniform again (it stands in the head already): that name is dropped from its line
  const KNOWN = {}; for (const m of (UNI + VARY).matchAll(/(?:uniform|varying) (?:highp )?(\w+) ([^;]+);/g)) for (const n of m[2].split(',')) KNOWN[n.trim()] = m[1];
  const tidy = t => (t || '').replace(/\b(uniform|varying)\s+((?:(?:highp|mediump|lowp)\s+)?)(\w+)\s+([^;]+);/g, (all, q, p, type, names) => { const l = names.split(',').map(n => n.trim()).filter(n => KNOWN[n] !== type); return l.length ? `${q} ${p}${type} ${l.join(', ')};` : ''; });
  // how many of the grain's pictures lie along one unit of a model on its cut: by its thickest wall, or the radius of what is solid
  function grainOf(g) {
    if (!g || !g.attributes.aCut) return 1; const D = g.userData; if (D.capK) return D.capK;
    const a = g.attributes.aCut, w = D.box ? Math.max(...(D.box[1].x !== undefined ? D.box[1].toArray() : D.box[1])) : 1; let m = 0; for (let i = 0; i < a.count; i += 5) m = Math.max(m, Math.abs(Math.abs(a.getX(i)) - Math.abs(a.getY(i))) * w);
    return (D.capK = m > 0 ? 1.1 / m : .2 / (D.thickMax || .2));
  }
  const old = () => !!(THREE.COMPAT && THREE.COMPAT.rev < 150);   // (three.js r128, a developer's choice: no grain)
  function mat(family, o = {}) {
    const fam = family === 'dry' && o.gloss ? 'gloss' : family, F = FAM[fam], g = o.geo, A = g ? g.attributes : {};
    if (!F) throw new Error('D3.mat: no family ' + family + ' (' + Object.keys(FAM).join(', ') + ')');
    if (!u.uGrain.value) while (!prep()) { /* (the load step calls D3.prep first; a page that does not gets it here, at once) */ }
    const d = {}, is = k => { d[k] = 1; }, byte = a => (a && a.normalized === false ? '1.0' : '255.0');
    const cut = o.cut || 'none', cap = cut === 'cap', inside = cap ? (INSIDE[o.inside || 'slab'] && o.inside !== 'own' ? o.inside || 'slab' : 'own') : null;
    const crowd = o.crowd !== undefined ? !!o.crowd : !!A.iPos, morph = o.morph !== undefined ? !!o.morph : !!A.aFrom, own = Object.assign({}, o.uniforms);
    if (!old()) is('D3_ARRAY');
    for (const k of F.def || []) is(k);
    if (crowd) is('D3_CROWD');
    if (morph) is('D3_MORPH');
    if (o.move) is('D3_MOVE');
    if (o.still || !crowd && !/\bq\s*(?:\.\w+\s*)?[-+*\/]?=[^=]/.test(o.move || '')) is('D3_STILL');
    if (o.bare) is('D3_BARE');
    if (cut === 'ride') is('D3_RIDE');
    if (o.leave) is('D3_LEAVE');
    if (cap) is('D3_CAP');
    // (soft: its pixels are counted by their samples: what is cut, let go, or thins out in the set's own body by d3Cov, soft: true)
    const blend = fam === 'glass' || fam === 'lamp', smooth = !blend && (cap || !!o.leave || !!o.soft);
    if (cap || o.leave) is('D3_CUTS');
    if (blend) is('D3_BLEND'); else if (smooth) is('D3_SOFT');
    if (o.tuck) is('D3_TUCK');
    if (o.pull) is('D3_PULL'); else if (o.haze === 'pixel' && fam !== 'lamp') is('D3_HPX'); else is('D3_HAZEV');
    d.D3_KINDK = byte(A.aKind); d.D3_UVK = A.aUv && A.aUv.normalized === false ? '1.0 / 65535.0' : '1.0';
    const both = cap || o.side === THREE.DoubleSide || o.side === 'both';
    if (both && !cap) is('D3_BOTH');
    // the grain: a tile's number, or true for each vertex's own tile and strength (aKind.z: tile + 32 x strength of 7); a
    // weave, a bark and any tile asked with grainUv run along the mesh's own aUv, the others are laid on from its three sides
    const gr = o.grain !== undefined && o.grain !== null && o.grain !== false && !old() && fam !== 'water' && fam !== 'glass' && F.text;
    if (gr) { d.D3_GRAIN = 1; if (o.grain === true) is('D3_KTILE'); else d.D3_TILE = (+o.grain).toFixed(1); if (A.aUv && (o.grainUv !== undefined ? o.grainUv : o.grain === 1 || o.grain === 2)) is('D3_GUV'); }
    if (gr && o.strand) is('D3_STRAND');
    if (inside === 'own') is('D3_OWNIN');
    if (cap && (inside === 'tube' || inside === 'mixed')) is('D3_TAN');
    if (cap) d.D3_CUTK = inside === 'own' || inside === 'rod' || inside === 'ring' ? '1.0' : 'sc';   // (the set's own test and the rod's work in the model's units, the others in the view's)
    if (cap) d.D3_YIELD = o.under ? `+ ${(1.2e-5 * o.under).toFixed(7)}` : '';   // (solids that run into each other are cut in the one plane: this one's face lies under)
    // the uniforms: D3.u's by reference, this material's own, then what the set gives over either
    const box = (g && g.userData.box) || [[0, 0, 0], [1, 1, 1]], flat = [box[0].x !== undefined ? box[0].toArray() : box[0], box[1].x !== undefined ? box[1].toArray() : box[1]];
    const U = Object.assign({}, u, {
      uBox0: v3(...flat[0]), uBox1: v3(...flat[1]), uThickMax: v1((g && g.userData.thickMax) || 1), uFoot: v3(flat[0][0] + flat[1][0] / 2, flat[0][1], flat[0][2] + flat[1][2] / 2),
      uScale: v1(1), uBorn: v1(1), uMorph: v1(1), uSwap: v3(1, 0, .03), uShare: v1(0), uFirst: v1(0), uGone: v1(1e4), uGround: v4(0, 0, 0, 0), uGrainK: v1(3), uGrainA: v1(.5), uHollow: v2(.35, 1 / .35),
      uCap: v4(.8, .7, .6, .22), uCapL: v4(.82, .73, .66, .006), uCapK: v1(cap ? grainOf(g) : 1), uRod: v3(1, 0, 1),
    }, fam === 'lamp' ? { uDot: v4(.01, 1.5, 24, 1) } : null, own);
    // the text
    const head = UNI + (F.half ? 'precision mediump float;\n' : ''), moveText = t => t.replace('D3_MOVE_TEXT', () => tidy(o.move));
    let vs = UNI + VARY, fs = head + VARY + (d.D3_HPX ? 'vec2 vHz; vec4 vFar;\n' : '') + CURVE;
    if (fam === 'haze') { vs += VBACK; fs += FARC + FBACK; }
    else if (o.vert) { vs += CURVE + FARC + o.vert; fs += o.frag; }
    else {
      vs += (o.pull ? PULL : '') + (d.D3_HAZEV ? HAZE : '') + FARC + VERT;
      if (fam === 'lamp') { vs += CURVE + moveText(VLAMP); fs += FLAMP; }
      else {
        vs += moveText(VMAIN);
        fs += (d.D3_HPX ? HAZE + FARC : cap ? SHUTC : '') + SURF + F.text + (cap ? CAP + (inside === 'own' ? tidy(o.inside) + '\n' : '') : '')
          + FMAIN.replace('D3_LINE_TEXT', () => (cap ? LINE : '')).replace('D3_BODY_TEXT', () => tidy(o.body) || bodyOf(fam, d)).replace('D3_INSIDE', () => INSIDE[inside] || '').replace('D3_OUT', () => F.out);
      }
    }
    const m = new Mat({ name: 'd3-' + fam, glslVersion: THREE.GLSL3, defines: d, uniforms: U, vertexShader: HEADV + vs, fragmentShader: HEADF + fs });
    m.side = fam === 'haze' ? THREE.BackSide : both ? THREE.DoubleSide : o.side === THREE.BackSide ? THREE.BackSide : THREE.FrontSide;
    if (fam === 'glass' || fam === 'lamp') { m.transparent = true; m.depthWrite = false; m.premultipliedAlpha = true; m.blending = fam === 'lamp' ? THREE.AdditiveBlending : THREE.NormalBlending; }
    if (fam === 'haze') m.depthWrite = false;
    if (fam === 'soft') { m.transparent = true; m.depthWrite = false; m.premultipliedAlpha = true; m.blending = THREE.NormalBlending; }
    m.toneMapped = false;
    m.userData.d3 = { glass: m.transparent, family: fam, cut, inside, pixelHaze: !!d.D3_HPX, leave: !!o.leave, soft: smooth, whole: !!o.leave || o.soft === 'whole' };
    if (smooth) { cover(m); SOFT.push(m); }
    return m;
  }
  // a surface's alpha as how many of a pixel's samples it takes (alpha to coverage, a state of the card: no other program). What is
  // drawn keeps the larger alpha of the two, so a soft edge over something solid leaves no thin place in the picture's own alpha.
  // Before your room (AR) the light of an edge thins out with its alpha: written whole, with only the alpha less, it stood as a pale rim before a light wall. Not what
  // leaves (leave: true): there a whole wide side of the shirt and the blanket thins out, and by its share its shade stood before the wall as a grey veil; nor the trees' leaves (soft: 'whole')
  const SOFT = []; let room = false;
  function cover(m) {
    const by = room && !m.userData.d3.whole; m.alphaToCoverage = true; m.blending = THREE.CustomBlending;
    m.blendEquation = THREE.AddEquation; m.blendSrc = by ? THREE.SrcAlphaFactor : THREE.OneFactor; m.blendDst = by ? THREE.OneMinusSrcAlphaFactor : THREE.ZeroFactor; m.blendEquationAlpha = THREE.MaxEquation; m.blendSrcAlpha = m.blendDstAlpha = THREE.OneFactor;
  }

  // ======================================================= a change of level ==
  // D3.melt: whatever shows a thing at one of several levels (FORMS.figure and swarm, dnaRuns, the stand-ins) lets it melt over: for
  // meltW(Z) decades (0.3 s of the fall) from the place where the finer one takes over both are drawn: in the first half the new one
  // comes in over the whole old one, in the second the old one goes. Both ways the same: only Z counts, never the time.
  //   a figure: D3.melt(material, how long it has been there, how long it is over its time), both in decades; Infinity: long ago, or
  //     -Infinity: not over. A material that is not soft becomes so for as long as it lasts
  //   a crowd: each copy by its own iWin (its last Z plus meltW: draw it until then), a grown one coming in the same way; the
  //     material: D3.melting(material, whether any copy is changing). The finer level is drawn after the coarser (renderOrder, + .01 a
  //     level) and lies a hair nearer until the old one has gone: so it comes in over it, and the old one leaves behind it
  const MELT_S = .3, WZ = new Float64Array(158);
  function meltW(Z) {   // (a table of the clock's own rate, every tenth of a decade; without the clock, a middling one)
    if (typeof diveRate !== 'function') return .015;
    if (!WZ[0]) for (let i = 0; i < 158; i++) { const z = Math.max(-8.4, 7.3 - i * .1); WZ[i] = Math.min(.035, Math.max(.008, MELT_S * diveRate(diveTAt(z)))); }
    const x = Math.min(156.999, Math.max(0, (7.3 - Z) * 10)), i = Math.floor(x); return WZ[i] + (WZ[i + 1] - WZ[i]) * (x - i);
  }
  // (while a level changes its material blends, drawn after all that is whole; a state of the card, no other program. Then it is as it was)
  function melting(m, on) {
    const k = m.userData.d3; if (!k || k.glass || (m.transparent && !k.melts) || !!k.melts === !!on) return;
    k.melts = !!on; m.transparent = !!on; m.alphaToCoverage = !on && k.soft;
    if (on) { m.blending = THREE.CustomBlending; m.blendEquation = m.blendEquationAlpha = THREE.AddEquation; m.blendSrc = THREE.SrcAlphaFactor; m.blendDst = m.blendDstAlpha = THREE.OneMinusSrcAlphaFactor; m.blendSrcAlpha = THREE.OneFactor; }
    else if (k.soft) cover(m); else m.blending = THREE.NormalBlending;
  }
  function melt(m, here, over, w, back = .03) {   // (back: how far behind the new one the old one leaves, a share of its distance; 0 where another ground lies close under it; under 0: a ground at the very height of the one it takes over from. It comes in only so much nearer: the usual hair, .006, is 7 m at Z 3, and it would cover the feet of what stands on it)
    const U = m.uniforms && m.uniforms.uSwap; if (!U) return; const a = Math.min(1, here / w), b = Math.max(0, over / w);
    U.value.set(a, b, back); melting(m, a < .5 || b > .5);
  }
  // what a material may cost a pixel (section 4): { f, reads }
  function limit(m) {
    const k = m.userData.d3, l = FAM[k.family].lim;
    return { f: l[0] + (k.inside ? CUTLIM[k.inside] : 0) + (k.pixelHaze ? 88 : 0) + (k.leave ? (k.pixelHaze ? 14 : 0) + (k.inside ? 17 : 16) : 0), reads: k.inside ? Math.max(2, l[1]) : l[1] };
  }

  // ==================================================== the grain and the noise ==
  // drawn at the load, nothing to fetch. uGrain: nine tiles of 256 x 256 that repeat (0 skin's creases, 1 weave, 2 bark and stone, 3 leaf,
  // 4 ripple, 5 wet tissue, 6 membrane, 7 protein, 8 hair, with a skin's blood and freckles in it): the slope in RG, the height in B, the gloss in A (0.5: none). uNoise: two
  // soft clouds, a finer one, and plain chance. D3.prep(ms) makes them a slice at a time: call it each load step until true.
  // GRAIN's own text can also run in a Worker (D3.prep(ms, true): FORMS.away), so it names nothing outside itself; make() gives { out, no }.
  const GRAIN = () => {
  const N = 256;
  const hash = (x, y, s) => { let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(s, 1442695041) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); h = Math.imul(h ^ h >>> 16, 1911520717); return ((h ^ h >>> 15) >>> 0) / 4294967296; };
  // soft noise of p cells across that repeats; the nearest two of p x p strewn points (W: their distances, the nearer's own number)
  function vn(x, y, p, s) {
    const i = Math.floor(x), j = Math.floor(y), a = x - i, b = y - j, f = a * a * a * (a * (a * 6 - 15) + 10), g = b * b * b * (b * (b * 6 - 15) + 10), i0 = (i % p + p) % p, j0 = (j % p + p) % p, i1 = (i0 + 1) % p, j1 = (j0 + 1) % p;
    const q = hash(i0, j0, s), r = hash(i1, j0, s), t = hash(i0, j1, s), w = hash(i1, j1, s);
    return q + (r - q) * f + (t - q) * g + (q - r - t + w) * f * g;
  }
  const W = [0, 0, 0];
  function near(x, y, p, s, jit) {
    const i = Math.floor(x), j = Math.floor(y); let a = 9, b = 9, id = 0;
    for (let dj = -1; dj < 2; dj++) for (let di = -1; di < 2; di++) {
      const ci = ((i + di) % p + p) % p, cj = ((j + dj) % p + p) % p, px = i + di + .5 + jit * (hash(ci, cj, s) - .5) - x, py = j + dj + .5 + jit * (hash(ci, cj, s + 7) - .5) - y, q = px * px + py * py;
      if (q < a) { b = a; a = q; id = hash(ci, cj, s + 13); } else if (q < b) b = q;
    }
    W[0] = Math.sqrt(a); W[1] = Math.sqrt(b); W[2] = id;
  }
  const fbm = (x, y, p, s, n) => { let v = 0, a = .5, k = 0; for (let i = 0; i < n; i++) { v += a * vn(x * p, y * p, p, s + i * 31); k += a; a *= .5; p *= 2; } return v / k; };
  // (noise drawn out along y: p steps across, q along)
  const an = (x, y, p, q, s) => { x *= p; y *= q; const i = Math.floor(x), j = Math.floor(y), a = x - i, b = y - j, u = a * a * (3 - 2 * a), v = b * b * (3 - 2 * b), h = (m, n) => hash(((i + m) % p + p) % p, ((j + n) % q + q) % q, s); return (h(0, 0) * (1 - u) + h(1, 0) * u) * (1 - v) + (h(0, 1) * (1 - u) + h(1, 1) * u) * v; };
  const sat = x => (x < 0 ? 0 : x > 1 ? 1 : x), soft = x => { x = sat(x); return x * x * (3 - 2 * x); };
  // the waves of the ripple tile: whole wave numbers, so it repeats, most of them across the wind
  const WAVES = Array.from({ length: 16 }, (e, i) => { const k = 2.5 + 11 * hash(i, 1, 5), a = .7 + 1.5 * (hash(i, 2, 5) - .5), x = Math.round(k * Math.cos(a)), y = Math.round(k * Math.sin(a)); return [x * 2 * Math.PI, y * 2 * Math.PI, hash(i, 3, 5) * 6.283, 1 / Math.pow(Math.hypot(x, y) + 1, 1.1)]; });
  // each tile: (x, y in 0 to 1) -> its height; GL its gloss, up to 0.5 either way
  let GL = 0;
  const TILES = [
    // (skin: two sets of fine creases that cross and break off, little plates between them, here and there the pit of a hair)
    (x, y) => {
      const u = x + .11 * (fbm(x, y, 4, 3, 3) - .5), v = y + .11 * (fbm(x, y, 4, 7, 3) - .5), line = (p, q, s) => { const f = u * p + v * q, d = Math.abs(f - Math.round(f)); return (1 - soft(d / .26)) * soft(2.6 * vn(x * 14, y * 14, 14, s + 5) - .75); }, a = line(21, 14, 11), b = line(-17, 18, 13);
      near(x * 30, y * 30, 30, 3, .9); const g = soft((W[1] - W[0]) / .35); near(x * 8, y * 8, 8, 23, .95); const pit = W[2] > .5 ? 1 - soft(W[0] / .13) : 0; GL = .22 * Math.max(a, b) + .2 * pit; return .30 * g - .38 * a - .38 * b + .65 * fbm(x, y, 9, 41, 2) - .7 * pit;
    },
    (x, y) => { const X = x * 20, Y = y * 20, i = Math.floor(X), j = Math.floor(Y), a = X - i - .5, b = Y - j - .5, P = Math.PI, w = .5 * Math.cos(P * a) + .3 * Math.cos(P * (b + i + j)), f = .5 * Math.cos(P * b) - .3 * Math.cos(P * (a + i + j)), h = Math.max(w, f); GL = .1; return h + .16 * (w > f ? vn(x * 128, y * 40, 1e6, 9) : vn(x * 40, y * 128, 1e6, 9)) * (x > .02 && y > .02 && x < .98 && y < .98 ? 1 : 0); },
    (x, y) => { const q = .35 * (fbm(x, y, 4, 51, 2) - .5), r = .35 * (fbm(x, y, 4, 57, 2) - .5); let v = 0, a = .55; for (let i = 0, p = 5; i < 4; i++, p *= 2) { v += a * (1 - Math.abs(2 * vn((x + q) * p, (y + r) * p, p, 61 + i) - 1)); a *= .5; } GL = .25 * (.5 - v); return v; },
    null,   // (3, leaf: strewn below)
    (x, y) => { let v = 0; for (const w of WAVES) v += w[3] * Math.sin(w[0] * x + w[1] * y + w[2]); GL = 0; return v; },
    (x, y) => { near((x + .05 * fbm(x, y, 8, 71, 1)) * 8, y * 8, 8, 73, .9); const g = 1 - W[0] * W[0] * 1.3; GL = .22 * (fbm(x, y, 5, 79, 2) - .5) - .1 * g; return .6 * soft(g) + .5 * fbm(x, y, 6, 83, 3); },
    (x, y) => { const m = fbm(x, y, 5, 91, 2); near(x * 30, y * 30, 30, 97, .8); const b = W[2] > .3 ? soft(1 - W[0] / .52) : 0; GL = -.12 * b; return .9 * m + .28 * b * (.6 + .6 * W[2]); },
    (x, y) => { near(x * 13, y * 13, 13, 101, .85); const r = .5 + .2 * W[2], k = W[0] / r, a = k < 1 ? Math.sqrt(1 - k * k) * r : 0; near(x * 24, y * 24, 24, 107, .9); const l = W[0] / .5, c = l < 1 ? Math.sqrt(1 - l * l) * .27 : 0; GL = a > c + .12 ? -.1 : .15; return Math.max(a, c + .12); },
    // (hair: strands along y, in bundles of bundles, each paler or darker for a way and then under another)
    (x, y) => { const X = x + .012 * Math.sin(2 * Math.PI * y) + .006 * Math.sin(2 * Math.PI * (2 * y + x)); const v = .42 * an(X, y, 9, 2, 201) + .55 * an(X, y, 23, 3, 203) + .55 * an(X, y, 52, 3, 207) + .30 * an(X, y, 118, 4, 211); GL = 0; return v; },
  ];
  // what is in skin and not on it lies in the hair's tile, where a strand has no use for a slope along itself nor for a gloss: in G how much blood stands there,
  // patches in patches, in A the freckles (0.5: none). A tile of its own would be 0.35 MB on the card
  const HAIR = 8, blood = (x, y) => .8 * fbm(x, y, 6, 231, 4) + .2 * fbm(x, y, 31, 233, 2), freckle = (x, y) => { near(x * 21, y * 21, 21, 221, .95); const n = W[2] * 977 | 0, r = .12 + .26 * hash(n, 3, 223); return W[2] > .66 ? (.35 + .65 * hash(n, 7, 227)) * (1 - soft((W[0] - .45 * r) / (.75 * r))) : 0; };
  function* strew(h, gl) {   // the leaf tile: 520 small blades lying over each other, each a little folded along its middle
    h.fill(0); gl.fill(.2);
    for (let i = 0; i < 520; i++) {
      const cx = hash(i, 1, 9) * N, cy = hash(i, 2, 9) * N, a = hash(i, 3, 9) * 6.283, l = 13 + 12 * hash(i, 4, 9), w = l * (.34 + .16 * hash(i, 5, 9)), ca = Math.cos(a), sa = Math.sin(a), z = .15 + .75 * i / 520, r = Math.ceil(l), g = .3 * (hash(i, 6, 9) - .6);
      for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) {
        const s = (x * ca + y * sa) / l, t = (y * ca - x * sa) / w, e = s * s + t * t / Math.max(.05, 1 - .7 * s * s);
        if (e >= 1) continue;
        const v = z + .16 * (1 - e) + .10 * Math.abs(t) + .1 * s, k = ((Math.floor(cy) + y + N) % N) * N + (Math.floor(cx) + x + N) % N;
        if (v > h[k]) { h[k] = v; gl[k] = g; }
      }
      if (i % 80 === 79) yield 0;
    }
  }
  return function* make() {
    const out = new Uint8Array(N * N * 4 * TILES.length), h = new Float32Array(N * N), gl = new Float32Array(N * N);
    for (let k = 0; k < TILES.length; k++) {
      const f = TILES[k];
      if (!f) yield* strew(h, gl); else for (let y = 0; y < N; y++) { for (let x = 0; x < N; x++) { h[y * N + x] = f(x / N, y / N); gl[y * N + x] = GL; } if (y % 8 === 7) yield 0; }
      // the slope's size made the same for every tile (its root mean square 0.36 of the full scale), the height 0 to 1 about 0.5
      let sum = 0, lo = 1e9, hi = -1e9, av = 0; const at = (x, y) => h[(y & 255) * N + (x & 255)];
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const a = at(x + 1, y) - at(x - 1, y), b = at(x, y + 1) - at(x, y - 1), v = h[y * N + x]; sum += a * a + b * b; av += v; if (v < lo) lo = v; if (v > hi) hi = v; }
      yield 0;
      const s = .36 / Math.sqrt(sum / (2 * N * N)), mean = av / (N * N), r = .5 / Math.max(hi - mean, mean - lo), b8 = v => Math.max(0, Math.min(255, Math.round(255 * v)));
      for (let y = 0, i = k * N * N * 4; y < N; y++) for (let x = 0; x < N; x++, i += 4) { out[i] = b8(.5 + .5 * s * (at(x + 1, y) - at(x - 1, y))); out[i + 1] = b8(.5 + .5 * s * (at(x, y + 1) - at(x, y - 1))); out[i + 2] = b8(.5 + r * (h[y * N + x] - mean)); out[i + 3] = b8(.5 + gl[y * N + x]); if (x === 255 && y % 64 === 63) yield 0; }
    }
    for (let y = 0, i = HAIR * N * N * 4; y < N; y++) { for (let x = 0; x < N; x++, i += 4) { out[i + 1] = Math.max(0, Math.min(255, Math.round(255 * (.5 + 1.25 * (blood(x / N, y / N) - .5))))); out[i + 3] = 128 + Math.round(127 * freckle(x / N, y / N)); } if (y % 8 === 7) yield 0; }
    const no = new Uint8Array(N * N * 4);
    for (let y = 0, i = 0; y < N; y++) {
      for (let x = 0; x < N; x++, i += 4) { const a = x / N, b = y / N; no[i] = 255 * soft(.5 + 1.5 * (fbm(a, b, 4, 111, 4) - .5)); no[i + 1] = 255 * soft(.5 + 1.5 * (fbm(a, b, 5, 131, 4) - .5)); no[i + 2] = 255 * soft(.5 + 1.4 * (fbm(a, b, 16, 151, 3) - .5)); no[i + 3] = 255 * hash(x, y, 171); }
      if (y % 8 === 7) yield 0;
    }
    return { out, no };
  };
  };
  function keep({ out, no }) {
    const N = 256, set = (t, c) => { t.format = THREE.RGBAFormat; t.type = THREE.UnsignedByteType; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.needsUpdate = true; t.name = c; return t; };
    u.uNoise.value = set(new THREE.DataTexture(no, N, N), 'd3 noise');
    u.uGrain.value = old() ? u.uNoise.value : set(new THREE.DataArrayTexture(out, N, N, out.length / (N * N * 4)), 'd3 grain');
  }
  // (a call works about ms; true when both pictures are made. wait: a Worker makes them if there is one, and until it has the answer is
  // false at once; without `wait` they are made here and now, whatever is on its way)
  let made = null, far = 0;
  function prep(ms = 8, wait = false) {
    if (u.uGrain.value) return true;
    if (wait && !far) far = typeof FORMS !== 'undefined' && FORMS.away && FORMS.away(`(arg, give) => { const g = (${GRAIN})()(); let r; do r = g.next(); while (!r.done); give(r.value, [r.value.out.buffer, r.value.no.buffer]); }`, null, v => { if (!u.uGrain.value) keep(v); }, () => { far = -1; }) ? 1 : -1;
    if (wait && far > 0) return false;
    made = made || GRAIN()();
    const t0 = performance.now(); let r; do r = made.next(); while (!r.done && performance.now() - t0 < ms);
    if (r.done) { made = null; keep(r.value); }
    return r.done;
  }

  // ==================================================== the text a card is given ==
  // The words of a text as this material has it: comments gone, #ifdefs decided, #defines put in.
  const TK = /[A-Za-z_]\w*|\d*\.?\d+(?:e[+-]?\d+)?\.?|<=|>=|==|!=|&&|\|\||\+\+|[+\-*/]=|[-+*/(){};,.<>?:=!\[\]]/g;
  function words(src, defs) {
    const on = [], mac = Object.assign({}, defs), out = [];
    for (const l of src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '').split('\n')) {
      const m = l.match(/^\s*#\s*(ifdef|ifndef|else|endif|define)\s*(\w*)\s*(.*)$/);
      if (!m) { if (on.every(Boolean)) out.push(l); continue; }
      if (m[1] === 'ifdef') on.push(mac[m[2]] !== undefined); else if (m[1] === 'ifndef') on.push(mac[m[2]] === undefined); else if (m[1] === 'else') on.push(!on.pop()); else if (m[1] === 'endif') on.pop(); else if (on.every(Boolean)) mac[m[2]] = m[3];
    }
    const all = out.join('\n'), T = all.match(TK) || []; if (T.join('').length !== all.replace(/\s+/g, '').length) throw new Error('D3: a sign in a shader that words() does not know');
    return T.flatMap(t => (mac[t] !== undefined && /^[A-Za-z_]/.test(t) ? String(mac[t]).match(TK) || [] : [t]));
  }
  // What `main` does not come to is left out, function by function and name by name, and no define is left: so materials whose texts come to the same share
  // one program. gone: what the pixels never read of the corners' work, a name of its own then and nothing handed over. Each kept thing on a line of its own (what a driver says names it)
  // LEAN: a text's own number (sum, of the text as it was) -> { v, f }. given(list, of): those data/shaders.bin has (src/shaders.mjs), so that the load has only to look them up
  const LEAN = new Map(), EDGY = /\w/, given = (list, of) => { for (const k in of) LEAN.set(k, { v: list[of[k]][0], f: list[of[k]][1] }); };
  const sum = s => { let a = 0xdeadbeef, b = 0x41c6ce57; for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); } a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909); b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909); return (4294967296 * (2097151 & b) + (a >>> 0)).toString(36); };
  function shake(T, gone) {
    const D = [], by = new Map(); let i = 0, n = 0;
    const add = (names, text, o) => { const d = Object.assign({ names, text, keep: false }, o); D.push(d); for (const k of names) { const l = by.get(k); if (l) l.push(d); else by.set(k, [d]); } };
    while (i < T.length) {
      const a = i; let deep = 0, body = false; for (; i < T.length; i++) { const t = T[i]; if (t === '{') { deep++; body = true; } else if (t === '}') { if (!--deep && T[a] !== 'struct') { i++; break; } } else if (t === ';' && !deep) { i++; break; } }
      const w = T.slice(a, i); if (w[0] === ';') continue;
      if (w[0] === 'precision') { D.push({ names: [], text: w, keep: true }); continue; }
      if (w[0] === 'struct') { add([w[1]], w); continue; }
      const p = w.indexOf('('), e = w.indexOf('='); if (p > 0 && (e < 0 || p < e)) { if (body) add([w[p - 1]], w); continue; }   // (a function; one only announced is not needed: each stands before its use)
      // (a list of names, one by one: uniform highp vec3 a, b; vec2 a = vec2(1.0), b)
      let q = 0; while (/^(?:uniform|in|out|flat|const|highp|mediump|lowp)$/.test(w[q])) q++;
      const head = w.slice(0, q + 1), l = []; let c = [], d2 = 0; for (const t of w.slice(q + 1, -1)) { if (t === '(' || t === '[') d2++; else if (t === ')' || t === ']') d2--; if (t === ',' && !d2) { l.push(c); c = []; } else c.push(t); } l.push(c);
      for (const x of l) add([x[0]], [...head, ...x, ';'], { head, list: x });
    }
    const go = ['main']; while (go.length) for (const d of by.get(go.pop()) || []) { if (d.keep) continue; d.keep = true; for (const t of d.text) if (by.has(t)) go.push(t); }
    const read = new Set(), out = []; let last = null;
    for (const d of D) {
      if (!d.keep) continue; n++; let h = d.head; const io = h && (h.includes('in') || h.includes('out')); if (io && h.includes('in')) read.add(d.names[0]);
      if (io && gone && h.includes('out') && gone(d.names[0])) h = h.filter(t => t !== 'out' && t !== 'flat');
      if (h) { const k = h.join(' '); if (last && last.k === k) { last.t.push(',', ...d.list); continue; } last = { k, t: [...h, ...d.list] }; out.push(last.t); } else { last = null; out.push(d.text); }
    }
    const line = w => { let s = ''; for (const t of w) s += (s && EDGY.test(s[s.length - 1]) && EDGY.test(t[0])) || (t[0] === '-' && s.endsWith('-')) || (t[0] === '+' && s.endsWith('+')) || (/^\d/.test(t) && s.endsWith('.')) ? ' ' + t : t; return s; };
    return { text: out.map(w => line(w) + (w[w.length - 1] === ';' || w[w.length - 1] === '}' ? '' : ';')).join('\n') + '\n', read };
  }
  // What the corners work out and nobody reads (gone: a value the pixels never ask for): each such statement is left out, and what only it needed after it. A name is
  // unread when it stands nowhere but where it is made or written; what a function writes to, or gives back through its arguments, keeps every call of it
  const TYPES = /^(?:float|int|bool|[bi]?vec[234]|mat[34]|highp|mediump|lowp|const)$/, SETS_ = /^[-+*\/]?=$/;
  function trim(T, gone) {
    // the text as a tree: a function's body, blocks, ifs and loops down to single statements
    let i = 0; const upto = (a, b) => { const j = i; let d = 0; do { if (T[i] === a) d++; else if (T[i] === b) d--; i++; } while (d); return T.slice(j, i); };
    const block = () => { i++; const l = []; while (T[i] !== '}') l.push(stmt()); i++; return { b: l }; };
    const stmt = () => {
      if (T[i] === '{') return block();
      if (T[i] === 'if' || T[i] === 'for') { const k = T[i++], c = upto('(', ')'), a = stmt(); let e = null; if (k === 'if' && T[i] === 'else') { i++; e = stmt(); } return { k, c, a, e }; }
      const j = i; while (T[i] !== ';') i++; i++; const w = T.slice(j, i - 1); let q = 0; while (TYPES.test(w[q]) || (q === 0 && /^[A-Z]\w*$/.test(w[0]) && /^\w/.test(w[1] || ''))) q++;
      if (!q) { let e = 1; while (w[e] === '.' || w[e] === '[') e += w[e] === '.' ? 2 : w.indexOf(']', e) - e + 1; return SETS_.test(w[e]) ? { w, to: w[0] } : { w }; }
      const l = []; let c = [], d = 0; for (const t of w.slice(q)) { if (t === '(' || t === '[') d++; else if (t === ')' || t === ']') d--; if (t === ',' && !d) { l.push(c); c = []; } else c.push(t); } l.push(c); return { q: w.slice(0, q), l };
    };
    const P = []; while (i < T.length) { const j = i; let d = 0; while (T[i] !== ';' && !(T[i] === '{' && T[j] !== 'struct')) { if (T[i] === '{') { upto('{', '}'); continue; } i++; } if (T[i] === ';') { i++; P.push({ w: T.slice(j, i) }); } else { const h = T.slice(j, i); P.push({ h, name: h[h.indexOf('(') - 1], body: block() }); } }
    const F = P.filter(p => p.body), names = w => w.filter((t, k) => /^[A-Za-z_]/.test(t) && w[k - 1] !== '.');
    for (let more = true, impure = new Set(); more;) {
      more = false; const own = new Map(F.map(f => [f, new Set(names(f.h))])), walk = (n, f) => { if (n.b) n.b.forEach(x => walk(x, f)); else if (n.k) { f(n); walk(n.a, f); if (n.e) walk(n.e, f); } else f(n); };
      for (const f of F) walk(f.body, n => { if (n.l) for (const x of n.l) own.get(f).add(x[0]); });
      impure = new Set(F.filter(f => f.name === 'main' || /\b(?:in)?out\b/.test(f.h.join(' '))).map(f => f.name)); const does = w => w.some(t => impure.has(t));
      for (let on = true; on;) { on = false; for (const f of F) if (!impure.has(f.name)) walk(f.body, n => { if (!impure.has(f.name) && ((n.to && !own.get(f).has(n.to)) || does(n.c || n.w || n.l.flat()))) { impure.add(f.name); on = true; } }); }
      for (const f of F) {
        const read = new Set(); let see = null;
        for (const g of F) see = w => { for (const t of names(w)) if (g === f || !own.get(f).has(t)) read.add(t); }, walk(g.body, n => { if (n.k) see(n.c); else if (n.l) n.l.forEach(x => see(x.slice(1))); else see(n.to ? n.w.slice(1) : n.w); });   // (a name of its own: where it stands in this function; any other: wherever it stands)
        const args = f.h.slice(f.h.indexOf('(')), dead = t => !read.has(t) && !args.includes(t) && t !== 'gl_Position' && t !== 'gl_PointSize' && (own.get(f).has(t) || gone(t));
        const cut = n => {
          if (n.b) { n.b = n.b.map(cut).filter(Boolean); return n.b.length ? n : null; }
          if (n.k) { n.a = cut(n.a); if (n.e) n.e = cut(n.e); if (!n.a && !n.e && !does(n.c)) { more = true; return null; } if (!n.a) n.a = { b: [] }; return n; }
          if (n.l) { const k = n.l.filter(x => !(dead(x[0]) && !does(x))); if (k.length < n.l.length) more = true; n.l = k; return k.length ? n : null; }
          if (n.to ? dead(n.to) && !does(n.w) : n.w[1] === '(' && F.some(g => g.name === n.w[0]) && !does(n.w)) { more = true; return null; } return n;
        };
        f.body = cut(f.body) || { b: [] };
      }
    }
    const say = n => (n.b ? ['{', ...n.b.flatMap(say), '}'] : n.k ? [n.k, ...n.c, ...say(n.a), ...(n.e ? ['else', ...say(n.e)] : [])] : n.l ? [...n.q, ...n.l.flatMap((x, k) => (k ? [',', ...x] : x)), ';'] : [...n.w, ';']);
    return P.flatMap(p => (p.body ? [...p.h, ...say(p.body)] : p.w));
  }
  // the material's texts so, in place, once all that is said to it has been said (its set is built: diveLean, dive.js); its defines stay to be read in userData.d3.defs
  // (a text not known yet takes four calls, two a stage: true while there is more)
  let half = null;
  function lean(m) {
    const d = m.userData.d3; if (!d || d.defs || !m.isRawShaderMaterial) return false;
    const key = sum(JSON.stringify(m.defines) + m.vertexShader + m.fragmentShader); let L = LEAN.get(key);
    if (!L) {
      if (!half || half.key !== key) { half = { key, w: words(m.fragmentShader, m.defines) }; return true; }
      if (!half.f) { half.f = shake(half.w); half.w = null; return true; }
      const f = half.f, gone = n => !f.read.has(n); if (!half.w) { half.w = trim(words(m.vertexShader, m.defines), gone); return true; }
      LEAN.set(key, L = { f: f.text, v: shake(half.w, gone).text }); half = null;
    }
    d.defs = m.defines; m.defines = {}; m.vertexShader = L.v; m.fragmentShader = L.f; return false;
  }

  // ========================================================= counting the cost ==
  // D3.ops(material) -> { v, f, reads }: a stage's operations by the plan's rule, read from its text: 1 for each arithmetic
  // operation a component, 4 for a root, a normalize, an exp2, a sine, 8 for a pow, nothing for a read or a constant sum; of two
  // branches the dearer. Its own small reader of GLSL: declarations, if, for with whole numbers, calls; anything else throws.
  const WIDTH = { float: 1, bool: 1, int: 1, vec2: 2, vec3: 3, vec4: 4, bvec2: 2, bvec3: 3, mat3: 9, mat4: 16, void: 0, sampler2D: 0, sampler2DArray: 0 };
  const EACH = { abs: 1, min: 1, max: 1, step: 1, floor: 1, fract: 1, sign: 1, mod: 2, sqrt: 4, inversesqrt: 4, exp: 4, exp2: 4, log2: 4, sin: 4, cos: 4, acos: 4, asin: 4, atan: 4, pow: 8, dFdx: 1, dFdy: 1, fwidth: 3 };
  const BUILT = { d3Out: 4, gl_FragDepth: 1, gl_FragCoord: 4, gl_FrontFacing: 1, gl_PointCoord: 2, gl_FragColor: 4, gl_Position: 4, gl_PointSize: 1, position: 3, normal: 3, uv: 2, modelMatrix: 16, viewMatrix: 16, modelViewMatrix: 16, projectionMatrix: 16, cameraPosition: 3, isOrthographic: 1 };
  function count(src, defs) {
    const T = words(src, defs).filter(t => !['highp', 'mediump', 'lowp', 'flat', 'const', 'smooth'].includes(t));
    let i = 0, env = {}, reads = 0; const structs = {}, glob = Object.assign({}, BUILT), fns = {};
    const pk = () => T[i], nx = () => T[i++], eat = x => { if (T[i] !== x) throw new Error('D3.ops: want ' + x + ' got ' + T.slice(Math.max(0, i - 8), i + 5).join(' ')); i++; };
    const R = (w, o, c) => ({ w, o, c });
    const bin = (a, b, t) => {
      if (t === '*' && (a.w > 4 || b.w > 4)) { const m = Math.max(a.w, b.w), n = m === 9 ? 3 : 4, v = Math.min(a.w, b.w); return v === 1 ? R(m, a.o + b.o + m) : v === m ? R(m, a.o + b.o + n * n * (2 * n - 1)) : R(n, a.o + b.o + n * (2 * n - 1)); }
      const w = Math.max(a.w, b.w); return R(w, a.o + b.o + (a.c && b.c ? 0 : w), a.c && b.c);
    };
    const post = e => { for (;;) { if (pk() === '.') { nx(); const f = nx(); if (e.s) { const w = structs[e.s][f]; e = R(w, e.o); } else e = R(f.length, e.o, e.c); } else if (pk() === '[') { nx(); const k = expr(); eat(']'); e = R(e.w === 16 ? 4 : e.w === 9 ? 3 : 1, e.o + k.o); } else if (pk() === '++') { nx(); e = R(e.w, e.o + 1); } else return e; } };
    function prim() {
      const t = nx();
      if (t === '(') { const e = expr(); eat(')'); return post(e); }
      if (t === '-' || t === '+' || t === '!') { const e = prim(); return R(e.w, e.o, e.c); }
      if (/^[\d.]/.test(t)) return R(1, 0, true);
      if (t === 'true' || t === 'false') return R(1, 0, true);
      if (pk() === '(') {
        nx(); const a = []; while (pk() !== ')') { a.push(expr()); if (pk() === ',') nx(); } eat(')');
        const o = a.reduce((s, x) => s + x.o, 0), w = a.length ? Math.max(...a.map(x => x.w)) : 0, c = a.every(x => x.c); let r;
        if (WIDTH[t] !== undefined) r = R(WIDTH[t], o, c); else if (t === 'dot') r = R(1, o + 2 * w - 1); else if (t === 'length') r = R(1, o + 2 * w + 3); else if (t === 'distance') r = R(1, o + 3 * w + 3);
        else if (t === 'normalize') r = R(w, o + 4); else if (t === 'mix') r = R(w, o + 3 * w); else if (t === 'clamp') r = R(w, o + 2 * w); else if (t === 'smoothstep') r = R(w, o + 7 * w); else if (t === 'reflect') r = R(w, o + 4 * w); else if (t === 'cross') r = R(3, o + 9);
        else if (t === 'texture' || t === 'texture2D' || t === 'textureLod') { reads++; r = R(4, o); } else if (t === 'transpose') r = R(w, o); else if (EACH[t]) r = R(w, o + (c ? 0 : EACH[t] * w), c);
        else if (fns[t]) { reads += fns[t].reads; r = fns[t].s ? { w: 0, o: o + fns[t].o, s: fns[t].s } : R(fns[t].w, o + fns[t].o); } else throw new Error('D3.ops: no function ' + t);
        return post(r);
      }
      const v = env[t] !== undefined ? env[t] : glob[t]; if (v === undefined) throw new Error('D3.ops: no name ' + t + ' in ' + T.slice(Math.max(0, i - 8), i + 4).join(' '));
      return post(typeof v === 'string' ? { w: 0, o: 0, s: v } : R(v, 0));
    }
    const lv = (ops, next) => () => { let a = next(); while (ops.includes(pk())) { const t = nx(); a = bin(a, next(), t); } return a; };
    const mulE = lv(['*', '/'], prim), add = lv(['+', '-'], mulE), logic = lv(['&&', '||'], () => { let a = add(); while (['<', '>', '<=', '>=', '==', '!='].includes(pk())) { nx(); const b = add(); a = R(1, a.o + b.o + 1); } return a; });
    function expr() { const a = logic(); if (pk() === '?') { nx(); const b = expr(); eat(':'); const c = expr(); return R(Math.max(b.w, c.w), a.o + Math.max(b.o, c.o)); } return a; }
    function plain() { const e = prim(), op = nx(); if (op === ';' || op === ')') { i--; return e.o; } const r = expr(); return e.o + r.o + (op === '=' ? 0 : bin(R(e.w, 0), R(r.w, 0), op[0]).o); }
    function stmt() {
      const t = pk();
      if (t === ';') { nx(); return 0; }
      if (t === '{') return block();
      if (t === 'if') { nx(); eat('('); const c = expr(); eat(')'); const a = stmt(); let b = 0; if (pk() === 'else') { nx(); b = stmt(); } return c.o + Math.max(a, b); }
      if (t === 'for') { const s = T.slice(i, i + 16).join(' ').match(/^for \( int (\w+) = (\d+) ; \1 < (\d+) ; \1 \+\+ \)/); if (!s) throw new Error('D3.ops: a loop with whole numbers only'); env[s[1]] = 1; i += 14; const r0 = reads, n = +s[3] - +s[2], b = stmt(); reads = r0 + (reads - r0) * n; return b * n; }
      if (t === 'return') { nx(); const e = pk() === ';' ? R(0, 0) : expr(); eat(';'); return e.o; }
      if (t === 'discard') { nx(); eat(';'); return 0; }
      if ((WIDTH[t] !== undefined || structs[t]) && /^[A-Za-z_]/.test(T[i + 1])) { nx(); let s = 0; for (;;) { const n = nx(); env[n] = structs[t] ? t : WIDTH[t]; if (pk() === '=') { nx(); s += expr().o; } if (pk() === ',') { nx(); continue; } eat(';'); return s; } }
      const s = plain(); eat(';'); return s;
    }
    function block() { eat('{'); let s = 0; while (pk() !== '}') s += stmt(); eat('}'); return s; }
    while (i < T.length) {
      const t = nx();
      if (t === ';') continue;
      if (t === 'precision') { nx(); eat(';'); continue; }
      if (t === 'struct') { const n = nx(); eat('{'); const f = {}; while (pk() !== '}') { const y = nx(); do { if (pk() === ',') nx(); f[nx()] = WIDTH[y]; } while (pk() === ','); eat(';'); } eat('}'); eat(';'); structs[n] = f; continue; }
      if (t === 'uniform' || t === 'in' || t === 'out') { const y = nx(); do { if (pk() === ',') nx(); glob[nx()] = WIDTH[y]; } while (pk() === ','); eat(';'); continue; }
      const n = nx();
      if (pk() !== '(') { i--; do { if (pk() === ',') nx(); glob[nx()] = WIDTH[t]; if (pk() === '=') { nx(); expr(); } } while (pk() === ','); eat(';'); continue; }
      eat('('); env = {}; while (pk() !== ')') { let y = nx(); if (['in', 'out', 'inout'].includes(y)) y = nx(); if (y === 'void') continue; env[nx()] = structs[y] ? y : WIDTH[y]; if (pk() === ',') nx(); } eat(')');
      if (pk() === ';') { nx(); continue; }
      reads = 0; fns[n] = { w: WIDTH[t] || 0, s: structs[t] ? t : null, o: 0, reads: 0 }; const o = block(); fns[n].o = o; fns[n].reads = reads;
    }
    return fns.main;
  }
  function ops(m) { const v = count(m.vertexShader, m.defines), f = count(m.fragmentShader.replace(MELT.soft, '').replace(MELT.blend, '').replace(MELT.lean, ''), m.defines); return { v: v.o, f: f.o, reads: f.reads }; }

  return { u, apply, dim, out, outside(mats) { for (const m of mats) for (const k in out) if (m.uniforms && m.uniforms[k]) m.uniforms[k] = out[k]; }, dusk, mood, mat, melt, melting, meltW, leave, AIR, NIGH, edge: Z => { const v = new THREE.Vector2(); zone(EDGE, Z, v); return v; }, px, lin, ops, limit, lean, hook, given, leaned: () => LEAN, first, prep, curve, uncurve, FAM };
})();
if (typeof module !== 'undefined') module.exports = { D3, D3_MOOD };
