// The people of the set team: 42 colleagues who talk, in fifteen conversations of two to four, in four groups. Bodies, clothes, cloth and
// baking are the square's (crowd.mjs); what is the team's own is here: who they are and what each does with hands, eyes and weight
// (TALK), a finer brush for faces, hair and hands (paint, face), the standing tables, the threads over their heads, the light on the floor.
//   FUTURE_SRC=<downloads> FUTURE_CACHE=<folder> node packages/future/src/models/team.mjs      writes data/team.bin
//   --slice 0/3, 1/3, 2/3 only fills the cache, side by side; --only wheel,writer: some of them (with FUTURE_DATA=<folder>)
// Lengths are metres until the end; a person faces +z, their left is +x, their feet stand on y = 0.
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { F, KEY, story } from '../../../../tools/forms/models.mjs';
const { write } = story(import.meta.url);
import * as C from './crowd.mjs';
import * as LIFE from './life.mjs';
const { add, sub, mul, dot, cross, len, norm, lerp, mix, clamp, smooth, noise, rng, at, put, mv, tr, rot, cols, G2, D, STYLE, THING, ARM, FINE, PART, box, lathe, ringPts, ortho, tube, hexs, turn } = C;
const { sin, cos, sqrt, abs, min, max, PI, hypot, floor, round, atan2 } = Math;

// ================================================================ a finer brush ==
// dots a metre are TEXEL (84) times these: cloth, heads and hair, hands, legs, things, faces
[1.12, 2.3, 2.7, .86, 1.0, 5.2].forEach((v, i) => { FINE[i] = v; });
// where hair grows: over a line that is highest at the temples, runs down before the ear and round to the nape
STYLE.line = (p, o = {}) => {
  const [x, y, z] = p, ax = abs(x), br = (o.brow ?? 6.7) + (o.recess ?? .8) * G2(ax - 4.6, 1.7) - .35 * G2(x, 1.6), side = o.burn ?? -1.6;
  const a = z > 5.6 ? br : z > 2.6 ? lerp(side, br, smooth(2.6, 5.0, z)) : z > -1.2 ? lerp(o.ear ?? .6, side, smooth(1.4, 2.4, z)) : lerp(o.nape ?? -8.2, o.ear ?? .6, smooth(-5.0, -1.2, z));
  return y - a;
};
const lift = (l, w) => smooth(-.25, w, l);
Object.assign(STYLE, {
  // clipped short, longer on top
  crew: (p, s) => { const [x, y, z] = p, l = STYLE.line(p, s), top = smooth(3.5, 8, y); return l < -.25 ? -1 : lift(l, 1.4) * lerp(.35, s.top ?? 1.1, top) * (1 + .25 * (noise(x * .9 + 4, y * .5, z * .9) - .5)); },
  // combed over from a parting, fuller on the far side of it
  part: (p, s) => { const [x, y, z] = p, l = STYLE.line(p, s), g = s.at ?? 3, e = Math.sign(g), top = smooth(2.5, 8, y), far = smooth(g * e, g * e - 5, x * e), n = noise(x * .35 + 9, y * .3, z * 1.1 + x * .35); return l < -.25 ? -1 : (lift(l, lerp(1.4, 3.4, smooth(3, 7, z))) * lerp(s.side ?? .8, lerp(1.1, s.top ?? 2.5, far), top) * (1 + .5 * (n - .5)) - .6 * G2(x - g, .5) * top * smooth(-3, 1, z)); },
  // cut in locks that lie as they please
  messy: (p, s) => { const [x, y, z] = p, l = STYLE.line(p, s), top = smooth(1, 7.5, y), n = noise(x * .62 + 3, y * .62, z * .62 + 5), m = noise(x * 1.3, y * 1.3 + 7, z * 1.3); return l < -.25 ? -1 : lift(l, lerp(1.6, 3.2, smooth(3, 7, z))) * lerp(s.side ?? 1.1, s.top ?? 2.6, top) * (.72 + .9 * n * .75 + .4 * (m - .5)); },
  curls: (p, s) => { const [x, y, z] = p, l = STYLE.line(p, { ear: -.5, nape: -7, ...s }), top = smooth(-2, 7, y); return l < -.25 ? -1 : lift(l, 3.2) * lerp(s.side ?? 1.8, s.top ?? 3.2, top) * (.78 + .75 * noise(x * .95 + 2, y * .95, z * .95) * .7 + .3 * (noise(x * 1.9, y * 1.9, z * 1.9 + 3) - .5)); },
  receding: (p, s) => { const [x, y, z] = p, l = STYLE.line(p, { brow: 7.4, recess: 0, ...s }), bare = smooth(3.4, 5.6, y) * smooth(-6.5, -4.0, z); return l < -.25 ? -1 : lift(l, 1.6) * lerp(s.side ?? .8, -1.4, bare) * (1 + .3 * (noise(x, y, z) - .5)); },
  back: (p, s) => { const [x, y, z] = p, l = STYLE.line(p, { nape: -6.8, ear: 1.2, burn: -.2, ...s }); return l < -.25 ? -1 : lift(l, 3.6) * (s.top ?? 1.25) * (1 + .5 * (noise(atan2(x, y + 1) * 7, z * .14, 1) - .5)); },
});

// the face as MakeHuman has it, eyes open, in the head's own frame (cm): what the paint reads slopes, hollows, lids and lips from
export function face(p) {
  const hf = p.hf, B = p.body, take = new Map(), P = [], g = [], quads = C.base().g.body;
  for (const f of quads) { const q = f.map(i => hf.to([B.pos[3 * i], B.pos[3 * i + 1] + p.y0, B.pos[3 * i + 2]])); if (!q.every(e => e[2] > .5 && e[1] > -13 && e[1] < 10 && abs(e[0]) < 8.5)) continue; g.push(f.map((i, k) => { if (!take.has(i)) { take.set(i, P.length / 3); P.push(...q[k]); } return take.get(i); })); }
  let G = { P: Float64Array.from(P), W: Array.from({ length: P.length / 3 }, () => [[0, 1]]), g, free: new Float32Array(P.length / 3) }; for (let r = 0; r < 2; r++) G = C.finer(G);
  const pos = [...G.P], idx = C.triangles(G.g), eye0 = idx.length / 3; for (const e of [1, -1]) { const b = pos.length / 3, n = 20, m = 12; for (let j = 0; j <= m; j++) for (let i = 0; i <= n; i++) { const a = (i / n - .5) * PI, t = (j / m - .5) * PI; pos.push(3.1 * e + 1.49 * sin(a) * cos(t), 1.49 * sin(t), 8.2 + 1.49 * cos(a) * cos(t)); if (i && j) { const k = b + j * (n + 1) + i; idx.push(k - n - 2, k - n - 1, k, k - n - 2, k, k - 1); } } }
  return { pos: Float32Array.from(pos), idx: Uint32Array.from(idx), eye0 };
}
const trees = new WeakMap(), treeOf = f => { if (!trees.has(f)) trees.set(f, F.bvh([F.mesh(f.pos, f.idx)])); return trees.get(f); };
// (a, y): a bearing from the head's axis and a height -> [how far out the real face is there (cm), 1 where that is an eye]
function out(f, a, y) { const B = treeOf(f), s = sin(a), c = cos(a), t = B.ray(20 * s, y, 20 * c, -s, 0, -c, 20, false); return t < 17 ? [20 - t, B.last.f >= f.eye0 ? 1 : 0] : [NaN, 0]; }

const KNIT = /sweater|leggings/, BUTTONED = /^(shirt|blouse|tee2)$/;
// what a brush would do at a place: [how much lighter or darker, how far it stands out (metres)]; as crowd.mjs has it, see there
function paint(p, S, k, c, q, r, rim, und) {
  const a = noise(c[0] * 5 + p.name.length * 3.1, c[1] * 5, c[2] * 5), b = noise(c[0] * 23, c[1] * 23, c[2] * 23 + 3); let t = .95 + .07 * a + .04 * b, h = 0;
  if (p.part === 'skin') {
    const [x, y, z] = q, ax = abs(x); let white = 0;
    if (p.name === 'head' && p.real && z > 1.5 && y > -10.5 && y < 8.2) {
      const w = atan2(x, z), r0 = hypot(x, z), [r1, eye] = out(p.real, w, y), on = smooth(1.5, 4, z) * smooth(-10.5, -9, y) * smooth(8.2, 6.8, y);
      if (r1 === r1) {
        h = clamp(r1 - r0, -.55, .45) * .01 * on; const wide = (d, l) => { let s = 0, n = 0; for (const [i, j] of [[d, 0], [-d, 0], [0, l], [0, -l]]) { const [e, u] = out(p.real, w + i / r0, y + j); if (e === e) { s += u && !eye ? r1 : e; n++; } } return n ? s / n - r1 : 0; };
        const fine = wide(.28, .22), broad = wide(.9, .7); t *= 1 - on * clamp(fine * 2.6, -.10, .42) - on * clamp(broad * .55, -.08, .30);
        if (eye) { const dx = (r1 * sin(w) - 3.1 * Math.sign(x)), rad = hypot(dx, y - .02), dark = S.iris ?? .16; t = rad < .27 ? .04 : rad < .66 ? lerp(dark, dark * 1.8, smooth(.3, .6, rad)) : lerp(.95, 1.3, smooth(.64, .74, rad)); t *= 1 - .45 * smooth(.05, .55, y); h -= .0004; white = rad > .66 ? 1 : 0; }   // (the white, the iris, the upper lid's shade)
        else if (ax > 1.2 && ax < 5.2 && abs(y) < 1.6) { let lash = 0; for (const d of [.10, .20, .30]) { if (out(p.real, w, y - d)[1]) lash = max(lash, .78); if (out(p.real, w, y + d)[1]) lash = max(lash, .26); } t *= 1 - lash; }
      }
      const brow = S.hair && S.hair.grey ? .22 : .5; t *= 1 - brow * G2((y - 2.45 + .11 * (ax - 3.3) ** 2) / (.40 - .05 * ax * .5), 1) * smooth(1.0, 1.7, ax) * smooth(5.6, 4.6, ax) * (.75 + .5 * noise(x * 4, y * 5, 2));
      t *= 1 - .24 * smooth(2.7, 1.9, ax + .5 * max(0, abs(y + 6.75) - .5)) * smooth(1.05, .65, abs(y + 6.8)) ;   // (the lips a shade deeper: the set's skin goes red as it goes dark)
      t *= 1 - .05 * G2(hypot((ax - 4.6) * .7, y + 3.4), 1.7);
    } else if (z > 2.5 && y > -12) t *= 1 - .18 * G2(hypot(x * .5, (y + 11) * .8), 1.6);
    if (S.beard && y > -14 && z > -3) { const up = lerp(lerp(-4.9, -4.6, smooth(2.6, 5.2, ax)), -.6, smooth(6.2, 7.4, ax)), dn = lerp(-7.8, -12.6, smooth(-1, 6.5, z)), lip = G2(hypot(x * .52, (y + 6.85) * 1.9), 1.0), on = smooth(up + .5, up - .7, y) * smooth(dn - .7, dn + .5, y) * smooth(-2.2, -.4, z) * (1 - clamp(1.15 * lip, 0, 1)) * (1 - G2(hypot(x * .8, y + 3.4), 1.3)); t *= 1 - on * (.16 + .50 * S.beard) * (.80 + .4 * noise(x * 3.1, y * 1.6, z * 3.1)); h += .0010 * on * noise(x * 4, y * 2, z * 4); }
    if (p.name === 'head') t *= 1 - .55 * smooth(.0095, .0005, und) * (.8 + .4 * noise(x * 3.2, y * 1.4, z * 3.2));   // (roots before the hair: a hairline, not the edge of a cap)
    if (z < 1 && z > -4 && abs(y + .6) < 3 && ax > 6.6) t *= 1 - .24 * G2(hypot((y + .5) * .7, z + .8), 1.0);
    if (p.name === 'hand') { const n = noise(c[0] * 60, c[1] * 60, c[2] * 60); t *= .94 + .12 * n; }
    if (!white) t = min(t, 1.12);   // (more than that is an eye's white: the set takes the skin's colour out of it)
  } else if (p.part === 'hair') {
    const [x, y, z] = q, w = atan2(x, z + 1), up = smooth(4, 9, y), st = S.hair.style, curl = /curls|afro/.test(st), way = st === 'part' || st === 'messy' ? [z * 1.5 + x * .5, x * .24] : [x * 1.5, z * .22];
    if (curl) { const s = noise(x * 1.7, y * 1.7, z * 1.7), s2 = noise(x * 3.4, y * 3.4, z * 3.4 + 5); t = .62 + .55 * s + .22 * s2; h = .0030 * s + .0016 * s2; }
    else { const s = lerp(noise(w * 12, y * .20, 1), noise(way[0], way[1], 4), up), s2 = lerp(noise(w * 31, y * .30, 6), noise(way[0] * 2.4, way[1] * 1.5, 9), up), s3 = lerp(noise(w * 64, y * .4, 3), noise(way[0] * 5, way[1] * 2, 7), up); t = .60 + .46 * s + .30 * s2 + .16 * s3; h = p.name === 'beard' ? .001 * s2 : .0034 * s + .0019 * s2 + .0007 * s3; }
    if (und < 8 && S.hair.style !== 'long') t *= 1 + .18 * smooth(.006, .0, abs(und));
  } else if (p.part === 'shoes') { const e = c[1] / k; if (e < .020) { t *= .45; h += .0015; } t *= 1 - .4 * G2((e - .0205) / .0022, 1); }
  else if (p.cloth) {
    const cuff = KNIT.test(p.name), w = cuff ? .042 : .016, x = r[0], front = r[2] > 0, K = S.tall / 1.72, y = r[1] / K, lab = p.name === 'blazer' && S.lab;
    if (rim < 8) { t *= 1 - (cuff ? .13 : .08) * smooth(w + .0015, w - .0015, rim); h += .0012 * smooth(w + .003, w - .003, rim); t *= 1 - .15 * G2((rim - w) / .0062, 1); if (rim < .004) t *= .88; }
    if (cuff) { const n = noise(x * 90, r[1] * 34, r[2] * 90); t *= .95 + .10 * n; h += .0005 * n; }   // (knitted)
    const coat = p.part === 'coat' && cuff && S.wear.some(e => e[0] === p.name && e[2] && e[2].down);
    if ((BUTTONED.test(p.name) || coat) && front && abs(x) < .06 * K) { const s = coat ? .020 : .013, d = abs(x / K - (coat ? .012 : 0)); t *= 1 - .21 * G2((d - s) / .0062, 1); h += .0012 * smooth(s + .004, s - .004, d); const g = coat ? .115 : .085, e = hypot(x / K - (coat ? .012 : 0), ((y + 5) % g) - g / 2), R = coat ? .012 : .008; if (e < R * 1.8) { t *= lerp(1, coat ? .6 : 1.16, smooth(R * 1.6, R * .5, e)); h += .0016 * smooth(R * 1.2, R * .7, e); } }
    if (/trousers|suit|slim/.test(p.name) && y > .55 && y < 1.02 && abs(abs(x) - .15 * K) < .05 * K && front) { const d = abs((y - .90) - (abs(x) / K - .15) * 1.1); t *= 1 - .14 * G2(d / .0065, 1); }
    if ((coat || /parka|jacket|blazer/.test(p.name)) && front && abs(abs(x) / K - .115) < .065) { const Y = lab ? .86 : coat ? .93 : .99, d = abs(y - Y + .12 * (abs(x) / K - .115)); t *= 1 - .19 * G2(d / .0065, 1); h += .001 * smooth(0, .02, y - Y) * smooth(.03, .02, y - Y); }
    if (lab && front && x > .05 && x < .13 && y > 1.20 && y < 1.33) { const d = min(abs(y - 1.31), abs(x - .055), abs(x - .125)); t *= 1 - .14 * G2(d / .006, 1); }
  } else if (p.thing && p.part === 'accent') t *= .88 + .2 * noise(c[0] * 40, c[1] * 40, c[2] * 40);
  else if (p.part === 'wood') t *= .86 + .28 * noise(c[0] * 9, c[1] * 30, c[2] * 70);
  return [t, h];
}

// ================================================================ who, and what they do ==
const hold = (h, p, f, n, curl = .5, more = {}) => ({ h, p, f, n, curl, ...more }), world = (h, p, f, n, curl = .5, more = {}) => ({ world: true, h, p, f, n, curl, ...more });
Object.assign(ARM, {
  span: hold([.07, -.20, .345], [.8, -.9, -.2], [-.08, .38, .92], [-.92, .25, -.15], .20),                 // both: something this big
  up: hold([.12, -.24, .335], [.6, -1, -.35], [.10, .22, .95], [-.22, .95, -.15], .24),                   // an open hand, palm up
  weigh: hold([.17, -.12, .30], [.7, -1, -.1], [.08, .72, .66], [-.45, .30, .80], .30),                   // a hand raised, a little turned out
  pinch: hold([.045, -.10, .315], [.7, -1, 0], [-.35, .72, .60], [-.62, .05, .55], .62),                  // a fine point, between finger and thumb
  one: hold([.07, -.07, .29], [.7, -1, 0], [-.10, .97, .18], [-.55, .10, .80], .5, { point: true }),      // one thing first
  heart: hold([-.115, -.20, .165], [.65, -1, .05], [-.88, .38, .05], [0, .08, -1], .30),
  nape: hold([-.02, .10, -.075], [1, .25, .1], [-.75, .15, -.55], [-.35, 0, .9], .55),
  over: hold([-.03, -.20, .43], [.7, -.8, -.2], [-.18, -.28, .94], [.05, -.95, -.2], .5, { point: true }),  // pointing at what somebody before one holds
  show: hold([-.02, -.24, .325], [.6, -1, -.2], [-.35, .10, .92], [-.18, .96, -.12], .30),                // under a tablet
  mug2: hold([-.055, -.215, .275], [.6, -1, -.2], [-.80, .12, .55], [-.45, 0, -.8], .70),
  thigh: hold([.02, -.44, .27], [.6, -.2, -.7], [-.10, -.30, .95], [-.05, -1, 0], .30),
  cross1: hold([-.255, -.235, .185], [.65, -1, .12], [-1, .16, -.10], [0, -.12, -1], .28), cross2: hold([-.225, -.285, .215], [.65, -1, .12], [-1, -.02, -.12], [0, .10, -1], .5),
});
const HIGH = 1.06;   // the standing tables
// (at a table before one: its middle straight ahead at .52)
const AT = { write: world([-.10, HIGH + .045, .37], [-.9, .1, -.7], [.42, -.42, .80], [.35, -.90, .10], .72), rest: world([.17, HIGH + .035, .33], [.9, .1, -.6], [-.72, -.02, .60], [.05, -1, 0], .22), lie: world([-.17, HIGH + .035, .33], [-.9, .1, -.6], [.72, -.02, .60], [-.05, -1, 0], .22), edge: world([.20, HIGH + .035, .30], [.9, .2, -.7], [-.35, -.05, .93], [0, -1, .05], .25), edgeR: world([-.20, HIGH + .035, .30], [-.9, .2, -.7], [.35, -.05, .93], [0, -1, .05], .25), key: world([.10, HIGH + .075, .40], [.9, 0, -.8], [-.25, -.12, .95], [0, -1, .1], .35), keyR: world([-.10, HIGH + .075, .40], [-.9, 0, -.8], [.25, -.12, .95], [0, -1, .1], .35), spot: world([-.06, HIGH + .10, .44], [-.9, 0, -.6], [.15, -.55, .80], [.2, -.8, 0], .55, { point: true }) };
THING.table = (c, s, o = {}) => {
  const z = .60, y = HIGH, T = [[lathe([[0, y - .030], [.350, y - .030], [.362, y - .020], [.362, y - .006], [.352, y], [0, y]], [0, 0, z], undefined, 36), 'wood'], [lathe([[0, .032], [.030, .036], [.027, .10], [.024, y - .07], [.10, y - .032]], [0, 0, z], undefined, 12), 'dark'], [lathe([[0, 0], [.235, 0], [.238, .008], [.225, .018], [.05, .034], [0, .036]], [0, 0, z], undefined, 28), 'dark']], flat = a => rot([0, 1, 0], a);
  const sheet = (x, dz, a, w = .21, l = .297) => T.push([box(w, .003, l, .001, [x, y + .003, z + dz], flat(a)), 'pale']);
  if (o.papers) { sheet(-.06, -.12, .12); sheet(.17, .02, -.42); sheet(-.10, .17, 1.9); T.push([tube([[-.085, y + .012, .37 + .035], [-.130, y + .135, .37 - .035]], .0042, 5), 'accent']); }
  if (o.laptop) { const M = flat(PI), q = [.0, y + .010, z - .07], t = 108 * D, su = [0, sin(t), -cos(t)]; T.push([box(.315, .016, .215, .005, q, I3), 'metal'], [box(.27, .002, .10, .001, [0, y + .019, z - .095], I3), 'dark']); const S_ = cols([1, 0, 0], [0, sin(t), -cos(t)], cross([1, 0, 0], [0, sin(t), -cos(t)])), m = add([0, y + .016, z + .035], mul(su, .10)); T.push([box(.315, .205, .008, .003, m, S_), 'metal'], [box(.295, .185, .002, .001, add(m, mul(cross([1, 0, 0], su), -.0052)), S_), 'screen']); }
  for (const [x, dz, a] of o.mugs || []) { const k = [x, y + .048, z + dz], e = [cos(a), 0, sin(a)]; T.push([lathe([[0, -.045], [.036, -.045], [.040, -.040], [.040, .048], [.036, .048], [.034, .025], [0, .022]], k, undefined, 14), a > 2 ? 'accent' : 'pale'], [tube(ringPts(add(k, mul(e, .045)), e, [0, 1, 0], .025, 9), .006, 5, { closed: true }), a > 2 ? 'accent' : 'pale']); }
  return T;
};
const I3 = [1, 0, 0, 0, 1, 0, 0, 0, 1];
// a tablet lying on a hand held out, its face up and towards whoever is to see it
THING.pad = (c, s, o = {}) => { const h = c.q.hands[s], R = c.q.chest.R, fw = norm([mv(R, [0, 0, 1])[0], 0, mv(R, [0, 0, 1])[2]]), rt = cross([0, 1, 0], fw), n = norm(add([0, 1, 0], add(mul(fw, o.fwd ?? -.5), mul(rt, o.to ?? 0)))), y = norm(sub(fw, mul(n, dot(fw, n)))), M = cols(cross(y, n), y, n), k = add(h.at, add(mul(n, .014), mul(y, .02))); return [[box(.175, .245, .008, .004, k, M), 'dark'], [box(.160, .228, .002, .001, add(k, mul(n, .0045)), M), 'screen']]; };
THING.board = (c, s) => { const h = c.q.hands[s], M = ortho(add(mul(h.f, .4), [0, .8, 0]), h.n), k = add(add(h.at, mul(h.n, .010)), mv(M, [0, .06, 0])); return [[box(.225, .315, .005, .002, k, M), 'wood'], [box(.205, .285, .003, .001, add(k, mv(M, [0, -.008, .004])), M), 'pale'], [box(.09, .022, .010, .004, add(k, mv(M, [0, .148, .006])), M), 'metal']]; };
THING.glasses = c => { const h = c.hf, P = a => h.from(a), o = []; for (const e of [1, -1]) o.push([tube(Array.from({ length: 12 }, (_, i) => { const a = i / 12 * 2 * PI; return P([3.15 * e + 2.25 * cos(a), .05 + 1.75 * sin(a) * (1 - .12 * cos(a) * e), 10.35 - .10 * (3.15 + 2.25 * cos(a) * e) ** 1.1]); }), .0013 * h.s, 4, { closed: true }), 'dark'], [tube([P([5.3 * e, .5, 9.75]), P([7.1 * e, .6, 6]), P([7.7 * e, .3, -.6]), P([7.8 * e, -1.6, -1.9])], .0013 * h.s, 4), 'dark']); o.push([tube([P([.95, .55, 10.35]), P([0, .85, 10.75]), P([-.95, .55, 10.35])], .0013 * h.s, 4), 'dark']); return o; };
THING.badge = c => { const R = c.q.chest.R, B = c.worn(), p = add(c.q.chest.at, mv(R, [.005, -.235 * c.k, 0])), f = mv(R, [0, 0, 1]), t = B.near(add(p, mul(f, .5)), mul(f, -1), .6), k = add(p, mul(f, .5 - t + .008)), M = R; return [[box(.058, .086, .004, .002, k, M), 'pale'], ...[1, -1].map(e => { const top = add(c.q.bone('neck01'), mv(R, [e * .065, -.012, .0])), pts = []; for (let i = 0; i <= 5; i++) { const q = mix(k, top, i / 5), g = i === 5 ? 0 : .5 - B.near(add(q, mul(f, .5)), mul(f, -1), .62) + .006; pts.push(add(add(q, mv(R, [0, .043 * (1 - i / 5), 0])), mul(f, g > -.1 && g < .3 ? g : 0))); } return [tube(pts, .0028, 4, { flat: 2.4, up: () => f }), 'accent']; })]; };

const AF = [1, 0, 0], AS = [0, 1, 0], CA = [0, 0, 1], MI = [.45, .15, .4], IN = [.35, .30, .35], ME = [.2, .1, .7];
// wear: short names for what the square's people have too
const W_ = { tr: ['trousers', 'legs'], su: ['suit', 'legs'], sl: ['slim', 'legs'], le: ['leggings', 'legs'], sw: ['sweater', 'top'], sh: ['shirt', 'top'], te: ['tee', 'top'], t2: ['tee2', 'top'], ft: ['ftee', 'top'], bl: ['blouse', 'top'], ftu: ['ftee', 'trim'], shu: ['shirt', 'trim'], teu: ['tee', 'trim'], bz: ['blazer', 'coat'], pk: ['parka', 'coat'], card: ['sweater', 'coat', { down: .10 }], long: ['sweater', 'coat', { down: .46, flare: .5 }], sk: ['skirt', 'legs', { down: .16, flare: .45 }], skl: ['skirt', 'legs', { down: .36, flare: .5 }], dress: ['ftee', 'top', { down: .42, flare: .5 }], lab: ['blazer', 'coat', { down: .30, flare: .28 }] };
const wear = l => l.split(' ').map(k => JSON.parse(JSON.stringify(W_[k])));
// how somebody stands: the weight on one leg, that hip out, the shoulders the other way
const stands = o => { const w = o.on || 'L', g = w === 'L' ? 1 : -1, b = w === 'L' ? 'R' : 'L', wide = o.wide || 1, out = o.out ?? 12, st = o.step ?? .08; return { foot: { [w]: [.080 * g * wide, -.02, out], [b]: [-.115 * g * wide, st, out + 12] }, hip: { x: .046 * g, z: .01 - .004 * max(0, o.bow || 0), roll: 3.6 * g, turn: -5 * g, tip: (o.tip || 0) }, spine: [o.bow ?? 2, -4 * g + (o.side || 0), 0], neck: [0, 0, 0], knee: [8, 8], arm: { L: o.L || 'hang', R: o.R || 'hang' } }; };
const WHEEL = { foot: { L: [.095, .47, 4, 0, .115], R: [-.095, .47, 4, 0, .115] }, hip: { y: .555, z: -.10, tip: -6 }, spine: [9, 0, 0], kneeTo: { L: [.08, 1, .2], R: [-.08, 1, .2] } }, STOOL = { foot: { L: [.12, .30, 10, 0, 0], R: [-.09, .20, 6, 24, 0] }, hip: { y: .70, z: -.03, tip: -4 }, spine: [8, 0, 0] };
// conversations: [group, x, z in the group (metres)], and in each: name, [bearing from its middle (0: towards the viewer, 90: right), how far],
// what they look at (a name: that face; 'x y z': a place from the conversation's middle), who they are, what they wear, how they stand
const GROUPS = [[-2.58, 1.48], [-2.02, -2.62], [2.05, -2.62], [2.70, 1.52]];
const TALK = [
  { g: 0, at: [.95, .80], who: [
    ['wheel', [98, .74], 'pad', { sex: 0, age: 39, kin: ME, w: .45 }, 1.68, 'tr t2', { hair: '#2b1f19', top: '#84483a', legs: '#2c3547', shoes: '#c9c4ba' }, { style: 'bob', end: -8.5, brow: 7.2 }, { sit: WHEEL, seat: .47, shoes: 'shoes02', L: 'span', R: 'weigh', carry: [['wheelchair']] }],
    ['pad', [-98, .66], 'wheel', { sex: 1, age: 31, kin: AS, w: .35 }, 1.75, 'tr sh', { hair: '#1d1715', top: '#9fb4c9', legs: '#3b3d44', shoes: '#4c3a2d' }, { style: 'part', at: 3, top: 2.6 }, { on: 'R', bow: 9, L: 'hang', R: 'show', shoes: 'shoes05', carry: [['pad', 'R', { fwd: -.75, to: .1 }]] }],
    ['arms', [178, .70], 'wheel', { sex: 1, age: 57, w: .72, kin: CA }, 1.80, 'su te', { hair: '#8b8781', top: '#5c6f66', legs: '#4b4640', trim: '#c3c8ce', shoes: '#29211d' }, { style: 'crew', top: 1.0, grey: 1 }, { on: 'L', wide: 1.15, L: 'cross1', R: 'cross2', shoes: 'shoes01', beard: .35, bow: -1 }] ] },
  { g: 0, at: [-1.10, .35], who: [
    ['writer', [172, .60], '0 1.08 .0', { sex: 1, age: 36, kin: IN, w: .45 }, 1.79, 'sl te', { hair: '#1d1715', top: '#b3a382', legs: '#2e3a50', shoes: '#232428' }, { style: 'messy', top: 2.4 }, { on: 'R', bow: 17, R: AT.write, L: AT.rest, shoes: 'shoes06', carry: [['table', 'L', { papers: 1, mugs: [[.22, .21, .6]] }]] }],
    ['leaner', [-96, .64], 'writer', { sex: 0, age: 47, w: .55, kin: CA }, 1.70, 'sl ftu bz', { hair: '#6b4a30', coat: '#50303a', trim: '#d2cabd', legs: '#22252c', shoes: '#29211d' }, { style: 'back', tail: 'bun' }, { on: 'L', bow: 21, L: AT.edge, R: AT.lie, shoes: 'shoes04' }],
    ['spotter', [82, .62], '0 1.08 .05', { sex: 0, age: 27, w: .4, kin: AF }, 1.66, 'tr ftu bl', { hair: '#1d1715', top: '#b9b2a0', trim: '#2f3a44', legs: '#4a5040', shoes: '#4c3a2d' }, { style: 'curls', top: 3.4, side: 2.6 }, { on: 'R', bow: 14, R: AT.spot, L: AT.edge, shoes: 'shoes01' }],
    ['mug', [130, 1.10], 'writer', { sex: 1, age: 63, w: .8, kin: CA }, 1.74, 'su sh', { hair: '#8b8781', top: '#6b5647', legs: '#33373f', shoes: '#29211d' }, { style: 'receding', grey: 1 }, { on: 'L', wide: 1.2, L: 'mug', R: 'hippocket', shoes: 'shoes01', bow: 3, carry: [['mug', 'L']] }] ] },
  { g: 0, at: [1.00, -.98], who: [
    ['size', [-106, .56], 'glass', { sex: 1, age: 28, kin: AF, w: .45, m: .6 }, 1.84, 'sl teu pk', { hair: '#1d1715', coat: '#2f5560', trim: '#c3c8ce', legs: '#384a62', shoes: '#c9c4ba' }, { style: 'crew', top: .9 }, { on: 'R', L: 'span', R: 'span', shoes: 'shoes02', bow: 4 }],
    ['glass', [104, .56], 'size', { sex: 0, age: 60, kin: CA, w: .6 }, 1.64, 'tr ftu bl', { hair: '#908b83', top: '#5d6c7c', trim: '#c9c0b2', legs: '#33373f', shoes: '#29211d' }, { style: 'bob', end: -5.5, side: 1.9, grey: 1, brow: 7 }, { on: 'L', L: 'cross2', R: 'cross1', shoes: 'shoes04', carry: [['glasses']] }] ] },
  { g: 0, at: [-.92, -1.42], who: [
    ['tall', [-100, .55], 'veil', { sex: 1, age: 42, kin: CA, w: .5 }, 1.93, 'tr sh', { hair: '#5a4433', top: '#cfd2d4', legs: '#2c3547', shoes: '#1b1a1c' }, { style: 'part', at: -3, top: 2.3 }, { on: 'L', L: 'pocket', R: 'mug', shoes: 'shoes01', bow: 6, beard: .3, carry: [['cup', 'R']] }],
    ['veil', [101, .55], 'tall', { sex: 0, age: 33, kin: ME, w: .5 }, 1.62, 'sl long', { coat: '#3c4a63', legs: '#232428', shoes: '#29211d', hat: '#4d7f86' }, null, { on: 'R', L: 'up', R: 'pinch', hat: { style: 'veil' }, shoes: 'shoes01' }] ] },
  { g: 1, at: [-1.10, .55], who: [
    ['lap', [176, .60], '0 1.2 .1', { sex: 1, age: 33, kin: CA, w: .4 }, 1.77, 'sl sw', { hair: '#7b6347', top: '#3c5a4e', legs: '#33373f', shoes: '#c9c4ba' }, { style: 'messy', top: 2.8 }, { on: 'L', L: 'lap', R: 'laptop', bow: 5, shoes: 'shoes05', carry: [['laptop', 'L']] }],
    ['lapover', [-104, .62], '0 1.2 .1', { sex: 0, age: 41, kin: AS, w: .45 }, 1.63, 'le sk sw', { hair: '#1d1715', top: '#998a60', legs: '#33373f', shoes: '#1b1a1c' }, { style: 'bob', end: -10, side: 1.6, brow: 7 }, { on: 'R', L: 'over', R: 'hang', bow: 11, shoes: 'shoes03' }],
    ['laplook', [102, .66], 'lap', { sex: 1, age: 50, kin: MI, w: .6 }, 1.82, 'su teu bz', { hair: '#2b1f19', coat: '#4a4a50', trim: '#b9c4d0', legs: '#4a4a50', shoes: '#1b1a1c' }, { style: 'crew', top: .7 }, { on: 'L', L: 'hippocket', R: 'chin', bow: 6, shoes: 'shoes01', beard: .55 }] ] },
  { g: 1, at: [1.08, .45], who: [
    ['labA', [-103, .62], 'labB', { sex: 0, age: 34, kin: AF, w: .4 }, 1.71, 'sl ftu lab', { hair: '#1d1715', coat: '#dfe0dd', trim: '#6e4a44', legs: '#2c3547', shoes: '#c9c4ba' }, { style: 'back', tail: 'bun', high: true }, { on: 'L', lab: 1, L: 'phone2', R: 'pinch', bow: 3, shoes: 'shoes01', carry: [['board', 'L']] }],
    ['labB', [104, .62], 'labA', { sex: 1, age: 46, kin: AS, w: .5 }, 1.74, 'su teu lab', { hair: '#2b1f19', coat: '#d8dadb', trim: '#7d93ad', legs: '#4b4640', shoes: '#29211d' }, { style: 'part', at: 3, top: 1.8 }, { on: 'R', lab: 1, L: 'open', R: 'fore', shoes: 'shoes01', carry: [['glasses']] }],
    ['straps', [182, .74], 'labA', { sex: 1, age: 24, kin: MI, w: .3 }, 1.80, 'sl te', { hair: '#2b1f19', top: '#8a8c90', legs: '#384a62', accent: '#6d5a3c', shoes: '#c9c4ba' }, { style: 'curls', top: 3.0, side: 1.7 }, { on: 'L', L: 'strap', R: 'strap', shoes: 'shoes06', carry: [['backpack']] }] ] },
  { g: 1, at: [.84, -1.18], who: [
    ['chin', [100, .55], 'one', { sex: 0, age: 52, kin: CA, w: .6 }, 1.69, 'tr ftu bz', { hair: '#8c5a3a', coat: '#38424f', trim: '#cbbfae', legs: '#38424f', shoes: '#29211d' }, { style: 'long', end: -20, brow: 7 }, { on: 'R', L: 'cross2', R: 'chin', shoes: 'shoes04', bow: 3 }],
    ['one', [-104, .55], 'chin', { sex: 1, age: 38, kin: IN, w: .55 }, 1.76, 'tr sw', { hair: '#1d1715', top: '#64515f', legs: '#575046', shoes: '#4c3a2d' }, { style: 'part', at: -3, top: 2.2 }, { on: 'L', L: 'one', R: 'fore', shoes: 'shoes05', beard: .7 }] ] },
  { g: 1, at: [-1.05, -1.12], who: [
    ['warm', [-98, .54], 'laugh', { sex: 0, age: 25, kin: CA, w: .35 }, 1.67, 'sl sw', { hair: '#a67c4e', top: '#cfc6b4', legs: '#5a6f8c', shoes: '#c9c4ba' }, { style: 'back', tail: 'pony' }, { on: 'R', L: 'mug', R: 'mug2', shoes: 'shoes06', carry: [['mug', 'L']] }],
    ['laugh', [100, .54], 'warm', { sex: 0, age: 44, kin: MI, w: .85 }, 1.63, 'le dress card', { hair: '#2b1f19', coat: '#74424a', top: '#2a2c31', legs: '#22252c', shoes: '#1b1a1c' }, { style: 'curls', top: 2.9, side: 2.6, nape: -9 }, { on: 'L', L: 'up', R: 'heart', bow: -4, shoes: 'shoes03' }] ] },
  { g: 2, at: [-.95, .50], who: [
    ['lead', [-95, .76], 'olive', { sex: 0, age: 46, kin: CA, w: .5 }, 1.74, 'su ftu bz', { hair: '#4a3324', coat: '#5e3a42', trim: '#d2cabd', legs: '#2a2c31', shoes: '#1b1a1c' }, { style: 'bob', end: -7, side: 1.7, brow: 7.2 }, { on: 'R', L: 'weigh', R: 'up', shoes: 'shoes04', bow: 3 }],
    ['folds', [158, .80], 'lead', { sex: 1, age: 35, kin: AF, w: .55, m: .6 }, 1.86, 'tr te', { hair: '#1d1715', top: '#a08a64', legs: '#33373f', shoes: '#4c3a2d' }, { style: 'crew', top: .6 }, { on: 'L', wide: 1.1, L: 'cross1', R: 'cross2', shoes: 'shoes05' }],
    ['olive', [104, .76], 'lead', { sex: 0, age: 68, kin: CA, w: .55 }, 1.58, 'le skl ftu card', { hair: '#9b968d', coat: '#525c4a', trim: '#cbbfae', legs: '#5a5148', shoes: '#29211d' }, { style: 'back', tail: 'bun', grey: 1, top: 1.5 }, { on: 'L', L: 'clasp', R: 'clasp2', shoes: 'shoes04', bow: 5, carry: [['glasses']] }],
    ['young', [-148, .86], 'lead', { sex: 1, age: 23, kin: AS, w: .3 }, 1.72, 'sl te', { hair: '#1d1715', top: '#425a6c', legs: '#2a2c31', shoes: '#c9c4ba' }, { style: 'messy', top: 3.0 }, { on: 'R', L: 'hippocket', R: 'pocket', shoes: 'shoes06' }] ] },
  { g: 2, at: [1.18, .44], who: [
    ['stool', [-70, .66], 'nape', { sex: 0, age: 32, kin: AS, w: .4 }, 1.67, 'tr sw', { hair: '#1d1715', top: '#c9c6bd', legs: '#6a4a44', shoes: '#c9c4ba' }, { style: 'bob', end: -11, side: 1.7, brow: 7 }, { sit: STOOL, seat: .62, L: 'show', R: 'thigh', shoes: 'shoes01', carry: [['stool'], ['pad', 'L', { fwd: -.8 }]] }],
    ['nape', [176, .74], 'stool', { sex: 1, age: 48, kin: CA, w: .65 }, 1.83, 'tr shu sw', { hair: '#7b6347', top: '#38424f', trim: '#c3c8ce', legs: '#6b5f52', shoes: '#4c3a2d' }, { style: 'receding' }, { on: 'L', wide: 1.2, L: 'hips', R: 'hips', shoes: 'shoes01', bow: 5 }],
    ['reach', [96, .70], 'stool', { sex: 0, age: 37, kin: AF, w: .5 }, 1.72, 'sl ft', { hair: '#1d1715', top: '#8a6a52', legs: '#2c3547', shoes: '#29211d' }, { style: 'back', tail: 'pony' }, { on: 'R', R: 'over', L: 'hips', shoes: 'shoes05', bow: 8 }] ] },
  { g: 2, at: [.18, -1.22], who: [
    ['notes', [-110, .64], 'cupper', { sex: 0, age: 29, kin: IN, w: .5 }, 1.61, 'tr card', { hair: '#1d1715', coat: '#6f8a7a', legs: '#3b3d44', shoes: '#29211d' }, { style: 'back', tail: 'braid' }, { on: 'L', L: 'phone2', R: 'fore', shoes: 'shoes03', carry: [['papers', 'L']] }],
    ['cupper', [176, .68], 'grin', { sex: 1, age: 30, kin: CA, w: .45 }, 1.81, 'sl sh', { hair: '#8c5a3a', top: '#4e6076', legs: '#575046', shoes: '#c9c4ba' }, { style: 'messy', top: 2.6 }, { on: 'R', L: 'weigh', R: 'mug', shoes: 'shoes02', beard: .5, carry: [['cup', 'R']] }],
    ['grin', [108, .64], 'cupper', { sex: 1, age: 54, kin: AS, w: .6 }, 1.70, 'su shu bz', { hair: '#77736f', coat: '#5d564d', trim: '#d2cabd', legs: '#3a3632', shoes: '#29211d' }, { style: 'crew', top: 1.1, grey: 1 }, { on: 'L', L: 'behind', R: 'behind', shoes: 'shoes01', bow: -2 }] ] },
  { g: 3, at: [1.02, .42], who: [
    ['typer', [-174, .60], '0 1.2 .1', { sex: 0, age: 36, kin: CA, w: .5 }, 1.72, 'sl ft', { hair: '#3f2c20', top: '#3f5a62', legs: '#2a2c31', shoes: '#c9c4ba' }, { style: 'back', tail: 'pony' }, { on: 'L', bow: 13, L: AT.key, R: AT.keyR, shoes: 'shoes05', carry: [['table', 'L', { laptop: 1, mugs: [[-.24, .12, 2.4]] }], ['glasses']] }],
    ['side', [96, .64], 'typer', { sex: 1, age: 44, kin: AF, w: .6 }, 1.79, 'tr shu sw', { hair: '#1d1715', top: '#8a8c90', trim: '#d2cabd', legs: '#2c3547', shoes: '#4c3a2d' }, { style: 'crew', top: .5 }, { on: 'R', bow: 20, L: AT.rest, R: AT.edgeR, shoes: 'shoes01', beard: .6 }],
    ['screen', [-120, .92], '0 1.2 .1', { sex: 1, age: 26, kin: CA, w: .35 }, 1.85, 'sl t2', { hair: '#a67c4e', top: '#6b4a40', legs: '#3f5878', shoes: '#c9c4ba' }, { style: 'part', at: 3, top: 3.0 }, { on: 'L', bow: 9, R: 'over', L: 'hippocket', shoes: 'shoes06' }],
    ['heart', [140, 1.0], 'side', { sex: 0, age: 58, kin: IN, w: .7 }, 1.60, 'tr dress', { hair: '#4a4540', top: '#4a4359', legs: '#cbbfae', shoes: '#29211d' }, { style: 'back', tail: 'bun', grey: 1 }, { on: 'R', L: 'cross2', R: 'chin', shoes: 'shoes04' }] ] },
  { g: 3, at: [-.95, .95], who: [
    ['stick', [-101, .60], 'asks', { sex: 1, age: 76, kin: CA, w: .5 }, 1.70, 'su teu bz', { hair: '#a09b92', coat: '#6d6350', trim: '#c9d0d6', legs: '#4b4640', shoes: '#29211d' }, { style: 'part', at: -3, top: 1.4, grey: 1 }, { on: 'L', bow: 12, L: 'weigh', R: { h: [.05, -.36, .24], p: [.5, -.3, -1], f: [-.1, -.35, .9], n: [0, -1, -.2], curl: .8 }, shoes: 'shoes01', carry: [['stick', 'R']] }],
    ['asks', [99, .60], 'stick', { sex: 0, age: 26, kin: MI, w: .4 }, 1.73, 'sl ftu pk', { hair: '#2b1f19', coat: '#66705a', trim: '#d8d6d0', legs: '#2e3a50', shoes: '#4c3a2d' }, { style: 'curls', top: 3.0, side: 3.0, nape: -11 }, { on: 'R', L: 'heart', R: 'pocket', shoes: 'shoes01', bow: 5 }] ] },
  { g: 3, at: [-.88, -1.02], who: [
    ['weighs', [-108, .64], 'listens', { sex: 1, age: 51, kin: ME, w: .6 }, 1.77, 'su sh', { hair: '#77736f', top: '#c8ced6', legs: '#33373f', shoes: '#29211d' }, { style: 'part', at: 3, top: 2.0, grey: 1 }, { on: 'L', L: 'pinch', R: 'weigh', shoes: 'shoes01', beard: .45 }],
    ['listens', [104, .64], 'weighs', { sex: 0, age: 30, kin: AF, w: .6 }, 1.70, 'le skl sw', { hair: '#1d1715', top: '#34495f', legs: '#6b6257', shoes: '#1b1a1c' }, { style: 'afro', top: 4.2 }, { on: 'R', L: 'clasp', R: 'clasp2', shoes: 'shoes03' }],
    ['waits', [178, .72], 'weighs', { sex: 0, age: 42, kin: CA, w: .45 }, 1.76, 'tr ftu bl', { hair: '#b08a55', top: '#8fa1a8', trim: '#d2cabd', legs: '#38424f', shoes: '#29211d' }, { style: 'bob', end: -9, side: 1.6, brow: 7 }, { on: 'L', L: 'cross1', R: 'cross2', shoes: 'shoes04', bow: 1 }] ] },
  { g: 3, at: [1.10, -1.25], who: [
    ['phone', [-99, .55], '.12 1.2 0', { sex: 1, age: 27, kin: IN, w: .45 }, 1.74, 'sl te', { hair: '#1d1715', top: '#a08f60', legs: '#33373f', shoes: '#c9c4ba' }, { style: 'messy', top: 2.6 }, { on: 'R', L: 'show', R: 'thigh', shoes: 'shoes02', bow: 5, carry: [['pad', 'L', { fwd: -.7 }]] }],
    ['nods', [100, .55], '-.12 1.2 0', { sex: 1, age: 40, kin: CA, w: .75, m: .6 }, 1.80, 'tr t2', { hair: '#5a4433', top: '#4a5548', legs: '#6b6a66', shoes: '#4c3a2d' }, { style: 'crew', top: .9 }, { on: 'L', L: 'over', R: 'hippocket', shoes: 'shoes05', bow: 9, beard: .6 }] ] },
];

// ---- everybody put together: they face the middle of their conversation, a third turned to what they look at, back and neck do the rest
export const WHO = {}, COL = {}, SPOTS = [];
export const BRUSH = String(paint) + String(out) + FINE.join(), MORE = JSON.stringify(ARM) + Object.values(STYLE).join('') + Object.values(THING).join('') + String(face);
TALK.forEach((t, k) => {
  const [gx, gz] = GROUPS[t.g], cx = gx + t.at[0], cz = gz + t.at[1], spot = {}; for (const [n, [b, d], , , tall, , , , o] of t.who) spot[n] = [cx + d * sin(b * D), o.sit === WHEEL ? 1.22 * tall / 1.7 : o.sit ? 1.36 * tall / 1.7 : tall * .935 - .0022 * tall * max(0, o.bow || 0), cz + d * cos(b * D)];
  t.who.forEach(([n, , look, who, tall, clothes, col, hair, o], i) => {
    const from = spot[n], to = spot[look] || add([cx, 0, cz], look.split(' ').map(Number)), y0 = atan2(cx - from[0], cz - from[2]), d = sub(to, from), want = ((atan2(d[0], d[2]) - y0 + 3 * PI) % (2 * PI) - PI) / D, fixed = [o.L, o.R].some(a => a && a.world), yaw = fixed ? 0 : .34 * want, rest = want - yaw, pitch = atan2(-d[1], hypot(d[0], d[2])) / D, r = rng(311 * SPOTS.length + 5);
    const pose = o.sit ? { ...JSON.parse(JSON.stringify(o.sit)), arm: { L: o.L, R: o.R } } : stands(o), hip = pose.hip; pose.spine[2] = rest * .30 - (hip.turn || 0) * .6; pose.neck = [clamp(pitch - pose.spine[0] - (hip.tip || 0), -30, 34), (r() - .5) * 9 - (pose.spine[1] + (hip.roll || 0)) * .7, clamp(rest - pose.spine[2] - (hip.turn || 0), -58, 58)];
    WHO[n] = { who: { sex: who.sex, age: who.age, kin: who.kin, weight: who.w, muscle: who.m }, tall, pose, wear: wear(clothes), shoes: o.shoes, hair: hair || undefined, hat: o.hat, beard: o.beard, seat: o.seat, lab: o.lab, carry: o.carry || [], fingers: .0037, iris: [.10, .13, .20, .26][floor(r() * 4)], paint, face, opt: { tris: 2330 + (/wheel/.test(n) ? 700 : 0) + (AT[Object.keys(AT)[0]] === o.R || o.R === AT.keyR ? 420 : 0) + (o.sit === STOOL ? 200 : 0) + (o.hat ? 420 : 0), mid: [400, 190], share: { head: 430, hand: 300, hair: hair && /long|bob/.test(hair.style) ? 420 : o.hat ? 760 : 340, shoes: 130 }, brush: BRUSH } };
    COL[n] = col; SPOTS.push({ n, k, g: t.g, x: from[0], z: from[2], yaw: y0 + yaw * D });
  });
});

// ================================================================ the threads, the light, the file ==
const WAYS = 17, HALF = 6.6, LAMP = 5.2;   // points a thread; the floor's pictures reach so many metres each way; how high the groups' lamps hang
// where somebody's light hangs: a hand's breadth over the top of their head
const crown = m => { let top = 0; const n = m.pos.length / 3; for (let i = 0; i < n; i++) if (m.part[i] < 2 || m.part[i] === C.PART.hat) top = max(top, m.pos[3 * i + 1]); const o = [0, 0, 0]; let k = 0; for (let i = 0; i < n; i++) if ((m.part[i] < 2 || m.part[i] === C.PART.hat) && m.pos[3 * i + 1] > top - .10) { o[0] += m.pos[3 * i]; o[2] += m.pos[3 * i + 2]; k++; } return [o[0] / k, top + .13, o[2] / k]; };
// threads that pass through nobody: in a conversation from each to each, from conversation to conversation and from group to group in arcs,
// the longer the higher. Everybody can be reached. kind 0, 1, 2
function threads(T, B, H) {
  const n = T.length, out = [], deg = new Uint8Array(n), bow = (a, b, h) => Array.from({ length: WAYS }, (_, i) => { const t = i / (WAYS - 1), p = mix(a, b, t); p[1] += h * 4 * t * (1 - t); return p; });
  const clear = L => { for (let i = 0; i < L.length - 1; i++) { const d = sub(L[i + 1], L[i]), l = len(d), u = mul(d, 1 / l), [e, f] = F.onb(u); for (const [x, y] of [[0, 0], [.05, 0], [-.05, 0], [0, .05], [0, -.05]]) { const o = add(L[i], add(mul(e, x), mul(f, y))); if (B.ray(...o, ...u, l, true) < l) return false; } } return true; };
  const take = (i, j, kind) => { const l = len(sub(H[i], H[j])); for (let h = [.04, .09, .11][kind] * l + [0, .03, .06][kind], top = kind ? .34 * l + .12 : .8 * l + .1; h < top; h += .05) { const w = bow(H[i], H[j], h); if (clear(w)) { out.push({ i, j, kind, way: w }); deg[i]++; deg[j]++; return true; } } return false; };
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) if (T[i].k === T[j].k) take(i, j, 0);
  // (the shortest between two sets of people whose ends have nothing of the kind yet)
  const link = (a, b, kind, used, by = () => 0) => { const l = []; for (let i = 0; i < n; i++) if (a(T[i])) for (let j = 0; j < n; j++) if (b(T[j]) && !used.has(i) && !used.has(j)) l.push([len(sub(H[i], H[j])) + by(i, j), i, j]); l.sort((x, y) => x[0] - y[0]); for (const [, i, j] of l) if (take(i, j, kind)) { used.add(i); used.add(j); return; } };
  const used1 = new Set(), used2 = new Set(), K = [...new Set(T.map(p => p.k))], g = k => T.find(p => p.k === k).g, mid = k => { const l = T.filter(p => p.k === k); return [l.reduce((s, p) => s + p.x, 0) / l.length, l.reduce((s, p) => s + p.z, 0) / l.length]; };
  for (let q = 0; q < 4; q++) { const l = K.filter(k => g(k) === q), E = []; for (const a of l) for (const b of l) if (a < b) E.push([hypot(mid(a)[0] - mid(b)[0], mid(a)[1] - mid(b)[1]), a, b]); E.sort((a, b) => a[0] - b[0]); const root = new Map(l.map(k => [k, k])), find = k => (root.get(k) === k ? k : find(root.get(k))); let more = 1; for (const [, a, b] of E) { if (find(a) === find(b) && more-- <= 0) continue; root.set(find(a), find(b)); link(p => p.k === a, p => p.k === b, 1, used1); } }
  for (const [a, b] of [[0, 1], [1, 2], [2, 3], [0, 3], [0, 2], [1, 3], [1, 2]]) link(p => p.g === a, p => p.g === b, 2, used2);
  return { out, deg };
}
async function make(P) {
  P = P.map(f => ({ ...f, lv: f.lv.map(C.ordered) })); const by = Object.fromEntries(P.map(p => [p.name, p])), say = s => console.log(s);
  const T = SPOTS.filter(p => by[p.n]).map(p => ({ ...p, f: by[p.n], s: 1, flip: false, lv: 0 })), M = T.map(C.placed), Q = M.map(C.tris), B = F.bvh(Q), H = M.map(crown), th = threads(T, B, H), many = k => th.out.filter(e => e.kind === k).length; say(`${T.length} people, ${Q.reduce((a, m) => a + m.idx.length / 3, 0)} triangles; threads: ${many(0)} in conversations, ${many(1)} between them, ${many(2)} between groups; links a head ${[...th.deg].join('')}; the heads' lights at ${min(...H.map(h => h[1])).toFixed(2)} to ${max(...H.map(h => h[1])).toFixed(2)} m`);
  const calm = (a, m) => { F.smoothed(m, [a], 1, 1); return a; }, sun = M.map((m, i) => calm(C.seen(m, B, C.disc(KEY, .06, 8), .012), Q[i]));
  // the ground: what the story's own light leaves of it, how open it is, and what each group's lamp (over its middle) leaves of it
  const middle = GROUPS.map((c, g) => { const l = T.filter(p => p.g === g); return l.length ? [l.reduce((s, p) => s + p.x, 0) / l.length, l.reduce((s, p) => s + p.z, 0) / l.length].map(v => +v.toFixed(3)) : c; }), lamp = middle.map(([x, z], g) => C.thrown(Q.filter((m, i) => T[i].g === g), 1024, HALF, 0, 0, Array.from({ length: 20 }, (_, i) => { const r = .30 * sqrt((i + .5) / 20), a = i * 2.39996; return { at: [x + r * cos(a), LAMP, z + r * sin(a)] }; }))); const pool = new Float32Array(1024 * 1024); lamp.forEach(l => l.forEach((v, i) => { pool[i] = max(pool[i], v); }));
  const sh = C.thrown(Q, 1024, HALF, 0, 0, C.disc(KEY, .06, 24).map(d => ({ d }))), op = C.thrown(Q, 512, HALF, 0, 0, C.dome(56)), inv = a => a.map(v => 1 - v); say('lit');
  // ---- the file: laid out as crowd.mjs's is (sets/crowd.js reads both), without its middle distance
  const L = LIFE.settle(P, await LIFE.lives(P, WHO, MORE)), names = P.map(p => p.name), cat = l => { const n = l.reduce((a, b) => a + b.length, 0), o = new l[0].constructor(n); let a = 0; for (const x of l) { o.set(x, a); a += x.length; } return o; }, u8 = a => Uint8Array.from(a, v => round(255 * clamp(v, 0, 1))), arrays = {}, mm = v => round(1000 * v), steps = (l, q = [0, 0, 0]) => Int16Array.from(l, (v, j) => { const d = mm(v) - q[j % 3]; q[j % 3] = mm(v); return d; }), back = idx => { let hi = 0; return Uint16Array.from(idx, v => { const d = hi - v; if (!d) hi++; return d; }); };
  const sum = [[0, 0, 0], [0, 0, 0], [0, 0, 0]], figs = P.map(p => ({ name: p.name, chest: p.chest.map(v => +v.toFixed(4)), lv: p.lv.map((l, i) => { if (i === 1) return null; const s = sum[i], o = [s[0], l.pos.length / 3, s[1], l.idx.length, s[2], l.runs ? l.runs.length : 0]; s[0] += o[1]; s[1] += o[3]; s[2] += o[5]; return o; }) }));
  for (const i of [0, 2]) { const l = P.map(p => p.lv[i]); arrays['p' + i] = cat(l.map(e => steps(e.pos))); arrays['i' + i] = cat(l.map(e => back(e.idx))); arrays['q' + i] = cat(l.map(e => e.part)); arrays['h' + i] = cat(L.map(e => e.hang[i])); if (i) { arrays.n2 = cat(l.map(e => Int8Array.from({ length: 2 * e.pos.length / 3 }, (_, j) => round(C.oct2(at(e.nrm, j >> 1))[j & 1] * 127)))); arrays.a2 = cat(l.map(e => u8(e.ao))); arrays.t2 = cat(l.map(e => u8(e.tone.map(v => v / 1.3)))); } }
  const runs = P.flatMap(p => p.lv[0].runs), Ch = runs.filter(e => e.c).map(e => e.c), W = 2048, Hh = C.laid(Ch, W) + 8, sheet = (k, h, f) => { const o = new Float32Array(W * Hh / h / h).fill(k === 'nx' || k === 'ny' ? .5 : k === 'ao' ? .8 : .75); if (k === 'ao') o.fill(1, W * (Hh - 8) / h / h); if (k === 'tone') o.fill(1 / 1.3, W * (Hh - 8)); for (const c of Ch) { const w = c.W / h, [x, y] = c.at; for (let j = 0; j < c.H / h; j++) for (let i = 0; i < w; i++) o[(y / h + j) * W / h + x / h + i] = f(c[k][j * w + i]); } return o; };
  arrays.r_n = Uint16Array.from(runs, e => e.n); arrays.r_is = Uint8Array.from(runs, e => (e.c ? 0 : e.plain)); arrays.k_see = Int8Array.from(Ch.flatMap(c => [c.a, c.b])); arrays.k_as = Uint8Array.from(Ch.flatMap(c => [c.w, c.fine])); arrays.k_from = Int16Array.from(Ch.flatMap(c => [c.x0, c.y0])); arrays.k_at = Uint16Array.from(Ch.flatMap(c => c.at)); say(`${Ch.length} charts in ${W} by ${Hh}, ${round(100 * Ch.reduce((a, c) => a + c.W * c.H, 0) / W / Hh)} percent of it used`);
  const r = rng(91), hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), few = l => u8(cat(l)).map(v => round(v / 17) * 17);
  arrays.f_rig = Int16Array.from(L.flatMap(e => e.rig)); arrays.t_talk = LIFE.talks(T.map(p => ({ ...p, i: names.indexOf(p.n) })), L, WHO, P); figs.forEach(f => { const S = WHO[f.name]; f.ease = LIFE.ease(S); f.arms = LIFE.arms(S, L[names.indexOf(f.name)].held); });   // (how they can move: src/models/life.mjs)
  arrays.t_where = Float32Array.from(T.flatMap(p => [p.x, p.z, p.yaw, p.s])); arrays.t_who = Uint8Array.from(T.flatMap(p => [names.indexOf(p.n), 0, p.g, p.k])); arrays.t_sun = few(sun); arrays.t_head = Float32Array.from(H.flat());
  arrays.t_pal = cat(T.map(p => { const c = Object.fromEntries(Object.entries(COL[p.n]).map(([k, h]) => [k, hex(h)])), o = C.dress(WHO[p.n], r, c); if (c.hat) o.set(c.hat, 4 * C.PART.hat); if (WHO[p.n].who.kin === CA) o.set(C.TONE.light[SPOTS.findIndex(e => e.n === p.n) % 4], 4 * C.PART.skin); return o; }));
  arrays.t_link = Uint8Array.from(th.out.flatMap(e => [e.i, e.j, e.kind, T[e.i].g])); arrays.t_way = Int16Array.from(th.out.flatMap(e => e.way.flat()), mm);
  const pic = C.picture, images = { nx: pic(sheet('nx', 1, v => .5 + .5 * v), W, Hh, 268), ny: pic(sheet('ny', 1, v => .5 + .5 * v), W, Hh, 268), tone: pic(sheet('tone', 1, v => v / 1.3), W, Hh, 138), shade: pic(sheet('ao', 2, v => v), W / 2, Hh / 2, 100), sun: pic(inv(sh), 1024, 1024, 22), open: pic(inv(op), 512, 512, 12), pool: pic(inv(pool), 1024, 1024, 22) };
  write('team', { arrays, images, meta: { figs, parts: C.PART, sheet: [W, Hh, C.TEXEL, FINE], team: { half: HALF, groups: middle, lamp: LAMP, way: WAYS } } });
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const arg = n => { const i = process.argv.indexOf(n); return i < 0 ? null : process.argv[i + 1]; }, all = Object.keys(WHO), part = arg('--slice'), only = arg('--only');
  if (part) { const [a, b] = part.split('/').map(Number); await C.people(all.filter((n, i) => i % b === a), true, WHO, MORE); } else await make(await C.people(only ? only.split(',') : all, false, WHO, MORE));
}
