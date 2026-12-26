// The people of the set crowd (the team's, team.mjs, are made by the same hands): thirty-odd different bodies from MakeHuman's CC0 base mesh, morphs, skeleton and
// outfits, each posed by hand (legs and arms solved so that feet stand flat and hands hold what they hold), dressed (cloth
// laid over the posed body by a small cloth solver, so that folds are the pose's own), given hair, shoes and things to carry,
// painted in parts, thinned to levels, their shade baked. Then the square they stand in, with every shadow, and the cards the far crowd is made of.
//   FUTURE_SRC=<downloads> node packages/future/src/models/crowd.mjs     writes data/crowd.bin (about six minutes)
//   FUTURE_CACHE=<folder> keeps the figures between runs (then a quarter of a minute); --slice 0/3, 1/3, 2/3 with it only fill it, side by side
//   --only her,walker      a trial (with FUTURE_DATA=<folder>)
// Lengths are metres until the end; a person faces +z, their left is +x, their feet stand on y = 0.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { F, gridSurface, story } from '../../../../tools/forms/models.mjs';
const { src, write } = story(import.meta.url);
import * as LIFE from './life.mjs';

// ================================================================ small maths ==
const { sin, cos, sqrt, abs, min, max, PI, hypot, acos, exp, floor, round, atan2 } = Math, D = PI / 180;
export const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
export const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], len = a => hypot(a[0], a[1], a[2]);
export const norm = a => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }, lerp = (a, b, t) => a + (b - a) * t, mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t), clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x), smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const at = (a, i) => [a[3 * i], a[3 * i + 1], a[3 * i + 2]], put = (a, i, v) => { a[3 * i] = v[0]; a[3 * i + 1] = v[1]; a[3 * i + 2] = v[2]; };
// 3 x 3 matrices, by rows
const I3 = [1, 0, 0, 0, 1, 0, 0, 0, 1], mm = (a, b) => { const o = new Array(9); for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o[3 * r + c] = a[3 * r] * b[c] + a[3 * r + 1] * b[3 + c] + a[3 * r + 2] * b[6 + c]; return o; }, mv = (m, v) => [m[0] * v[0] + m[1] * v[1] + m[2] * v[2], m[3] * v[0] + m[4] * v[1] + m[5] * v[2], m[6] * v[0] + m[7] * v[1] + m[8] * v[2]], tr = m => [m[0], m[3], m[6], m[1], m[4], m[7], m[2], m[5], m[8]];
const rot = (ax, a) => { const [x, y, z] = norm(ax), c = cos(a), s = sin(a), t = 1 - c; return [t * x * x + c, t * x * y - s * z, t * x * z + s * y, t * x * y + s * z, t * y * y + c, t * y * z - s * x, t * x * z - s * y, t * y * z + s * x, t * z * z + c]; };
const cols = (x, y, z) => [x[0], y[0], z[0], x[1], y[1], z[1], x[2], y[2], z[2]];
// the frame of a direction and a second one that need not stand square on it
const frame = (d, n) => { const y = norm(d); let x = sub(n, mul(y, dot(n, y))); if (len(x) < 1e-6) x = abs(y[0]) < .9 ? sub([1, 0, 0], mul(y, y[0])) : sub([0, 0, 1], mul(y, y[2])); x = norm(x); return cols(x, y, cross(x, y)); };
const euler = ([p, s, t]) => mm(rot([0, 1, 0], t * D), mm(rot([1, 0, 0], p * D), rot([0, 0, 1], s * D)));   // pitch forwards, lean to the left (+), turn to the left (+); degrees
export const rng = s => { let a = s >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
const hash = (x, y, z) => { let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 1442695041) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
export const noise = (x, y, z) => { const i = floor(x), j = floor(y), k = floor(z), f = t => t * t * (3 - 2 * t), a = f(x - i), b = f(y - j), c = f(z - k), h = (p, q, r) => hash(i + p, j + q, k + r); return lerp(lerp(lerp(h(0, 0, 0), h(1, 0, 0), a), lerp(h(0, 1, 0), h(1, 1, 0), a), b), lerp(lerp(h(0, 0, 1), h(1, 0, 1), a), lerp(h(0, 1, 1), h(1, 1, 1), a), b), c); };

// ================================================================ MakeHuman ==
// the base mesh (19,158 points, decimetres), its groups; targets (morphs); the skeleton and its weights; what is bound to it
const MH = 'crowd/makehuman/', DATA = MH + 'makehuman-master/makehuman/data/';
const text = p => fs.readFileSync(src(p), 'latin1').split('\n');
function obj(p) { const v = [], g = {}; let cur = 'all'; for (const l of text(p)) { if (l[0] === 'v' && l[1] === ' ') { const a = l.trim().split(/\s+/); v.push(+a[1], +a[2], +a[3]); } else if (l.startsWith('g ')) cur = l.slice(2).trim(); else if (l.startsWith('f ')) (g[cur] = g[cur] || []).push(l.trim().split(/\s+/).slice(1).map(a => parseInt(a) - 1)); } return { v: Float64Array.from(v), g }; }
const once = f => { const m = new Map(); return k => { if (!m.has(k)) m.set(k, f(k)); return m.get(k); }; };
export const base = once(() => obj(DATA + '3dobjs/base.obj'));
const target = once(n => { const f = path.join(path.dirname(src(DATA + '3dobjs/base.obj')), '..', 'targets', 'macrodetails', n + '.target'); if (!fs.existsSync(f)) return null; const I = [], X = []; for (const l of fs.readFileSync(f, 'latin1').split('\n')) { const a = l.trim().split(/\s+/); if (a.length === 4 && /^\d+$/.test(a[0])) { I.push(+a[0]); X.push(+a[1], +a[2], +a[3]); } } return { I, X }; });
// who: { sex 0 (woman) to 1 (man), age (years), muscle, weight, height 0 to 1 (.5: the middle), prop 0 to 1, kin: [African, Asian, Caucasian] }
export function morph(w) {
  const v = base().v.slice(), put_ = (n, k) => { if (k < 1e-4) return; const t = target(n); if (!t) return; for (let i = 0; i < t.I.length; i++) for (let q = 0; q < 3; q++) v[3 * t.I[i] + q] += k * t.X[3 * i + q]; };
  const a = w.age < 25 ? (w.age - 1) / 48 : .5 + (w.age - 25) / 130, young = a < .5 ? clamp((a - .1875) * 3.2) : 1 - (2 * a - 1), baby = a < .5 ? max(0, 1 - a * 5.333) : 0, child = a < .5 ? max(0, min(1, 5.333 * a) - young) : 0, old = a < .5 ? 0 : 2 * a - 1;
  const three = (x, l, m, h) => [[l, max(0, 1 - 2 * x)], [m, 1 - abs(2 * x - 1)], [h, max(0, 2 * x - 1)]], K = w.kin || [0, 0, 1], ks = K[0] + K[1] + K[2];
  for (const [sx, ws] of [['female', 1 - w.sex], ['male', w.sex]]) for (const [ag, wa] of [['baby', baby], ['child', child], ['young', young], ['old', old]]) {
    const k = ws * wa; if (k < 1e-4) continue;
    ['african', 'asian', 'caucasian'].forEach((r, i) => put_(`${r}-${sx}-${ag}`, k * K[i] / ks));
    for (const [mu, wm] of three(w.muscle ?? .5, 'minmuscle', 'averagemuscle', 'maxmuscle')) for (const [we, ww] of three(w.weight ?? .5, 'minweight', 'averageweight', 'maxweight')) {
      const n = `${sx}-${ag}-${mu}-${we}`, q = k * wm * ww; if (q < 1e-4) continue;
      put_('universal-' + n, q); const h = w.height ?? .5, p = w.prop ?? .7;
      put_(`height/${n}-${h < .5 ? 'minheight' : 'maxheight'}`, q * abs(2 * h - 1)); put_(`proportions/${n}-${p < .5 ? 'uncommonproportions' : 'idealproportions'}`, q * abs(2 * p - 1));
    }
  }
  return v;
}
export const rig = once(() => {
  const S = JSON.parse(fs.readFileSync(src(DATA + 'rigs/default.mhskel'))), W = JSON.parse(fs.readFileSync(src(DATA + 'rigs/default_weights.mhw'))).weights, names = [], seen = new Set(), go = n => { if (seen.has(n)) return; const p = S.bones[n].parent; if (p) go(p); seen.add(n); names.push(n); }; Object.keys(S.bones).forEach(go);
  const id = Object.fromEntries(names.map((n, i) => [n, i])), nv = base().v.length / 3, w = Array.from({ length: nv }, () => []);
  for (const n in W) if (id[n] !== undefined) for (const [i, k] of W[n]) if (k > 1e-4) w[i].push([id[n], k]);
  for (const l of w) { let s = 0; for (const e of l) s += e[1]; if (s) for (const e of l) e[1] /= s; }
  return { names, id, parent: names.map(n => (S.bones[n].parent ? id[S.bones[n].parent] : -1)), head: names.map(n => S.joints[S.bones[n].head]), tail: names.map(n => S.joints[S.bones[n].tail]), w };
});
const mean = (v, L) => { const o = [0, 0, 0]; for (const i of L) for (let k = 0; k < 3; k++) o[k] += v[3 * i + k] / L.length; return o; };
// a thing bound to the base (.mhclo): its faces, the three base points each of its points hangs on, and what it hides of the body
export const asset = once(p => {
  const dir = path.dirname(src(MH + 'assets/' + p)), f = path.join(dir, path.basename(p)), L = fs.readFileSync(f, 'latin1').split('\n'), b = [], scale = []; let mode = '', file = '', hide = [];
  for (const l of L) { const a = l.trim().split(/\s+/); if (!a[0] || a[0][0] === '#') continue;
    if (/^[xyz]_scale$/.test(a[0])) scale['xyz'.indexOf(a[0][0])] = [+a[1], +a[2], +a[3]]; else if (a[0] === 'obj_file') file = a[1]; else if (a[0] === 'verts') mode = 'v'; else if (a[0] === 'delete_verts') mode = 'd'; else if (/^[a-z]/i.test(a[0])) { if (mode === 'd') mode = ''; }
    else if (mode === 'v') b.push(a.length === 1 ? { i: [+a[0], +a[0], +a[0]], w: [1, 0, 0], d: [0, 0, 0] } : { i: [+a[0], +a[1], +a[2]], w: [+a[3], +a[4], +a[5]], d: [+a[6], +a[7], +a[8]] });
    else if (mode === 'd') { let prev = -1, dash = false; for (const t of a) { if (t === '-') { dash = true; continue; } const n = +t; if (dash) { for (let i = prev + 1; i <= n; i++) hide.push(i); dash = false; } else hide.push(n); prev = n; } } }
  const o = obj(path.relative(src('.'), path.join(dir, file))); return { b, scale, hide, g: Object.values(o.g).flat() };
});
// its points on a body v, and each point's own bones
export function bound(as, v) {
  const s = [0, 1, 2].map(k => (as.scale[k] ? abs(v[3 * as.scale[k][0] + k] - v[3 * as.scale[k][1] + k]) / as.scale[k][2] : 1)), P = new Float64Array(3 * as.b.length), W = [], R = rig();
  as.b.forEach((e, i) => { for (let k = 0; k < 3; k++) P[3 * i + k] = e.w[0] * v[3 * e.i[0] + k] + e.w[1] * v[3 * e.i[1] + k] + e.w[2] * v[3 * e.i[2] + k] + e.d[k] * s[k]; const m = new Map(); e.i.forEach((j, q) => { const w = max(0, e.w[q]); if (w) for (const [b, x] of R.w[j]) m.set(b, (m.get(b) || 0) + x * w); }); let t = 0; for (const x of m.values()) t += x; W.push([...m].map(([b, x]) => [b, x / t])); });
  return { P, W };
}

// ================================================================ a pose ==
// every bone turns the rest pose by R and moves it by T. What is asked for (figure's frame: x their left, y up, z before them;
// lengths as on somebody whose arm is 54 cm to the wrist, scaled to the body):
//   hip: { x, z, drop, turn, roll, tip, y }   spine, neck: [forwards, to the left, turned left] degrees, shared by their bones
//   foot: { L: [x, z, turned out, heel's lift in degrees (minus: toes up), y], R: [..] }   knee: how far the knees point out (degrees)
//   arm: { L: one of ARM, R: ..}   (a hold's place is given for the left arm and mirrored for the right)
const LIMB = { arm: ['upperarm01', 'upperarm02', 'lowerarm01', 'lowerarm02', 'wrist'], leg: ['upperleg01', 'upperleg02', 'lowerleg01', 'lowerleg02', 'foot'] };
const hold = (h, p, f, n, curl = .5, more = {}) => ({ h, p, f, n, curl, ...more });
export const ARM = {
  hang: { u: [.13, -1, -.03], bend: 13, curl: .42 }, hangback: { u: [.15, -1, -.12], bend: 20, curl: .45 }, hangwide: { u: [.24, -1, .03], bend: 24, curl: .4 },
  fore: { u: [.10, -1, .36], bend: 30, curl: .45 }, back: { u: [.14, -1, -.42], bend: 16, curl: .45 },
  pocket: hold([.055, -.475, .075], [.55, .1, -1], [-.18, -.9, .32], [-1, 0, -.1], .5, { inside: true }), hippocket: hold([.07, -.47, .06], [.7, 0, -.9], [-.1, -.95, .2], [-1, 0, 0], .5, { inside: true }),
  phone: hold([-.09, -.245, .30], [.45, -1, -.15], [-.45, .62, .55], [.05, .62, -.75], .62), phone2: hold([-.055, -.29, .285], [.5, -1, -.2], [-.75, .45, .4], [-.2, .6, -.7], .55),
  ear: hold([-.055, .015, .12], [.75, -1, .2], [-.25, .95, -.10], [-1, -.1, -.35], .6),
  fold: hold([-.265, -.235, .195], [.65, -1, .12], [-1, .12, -.12], [0, -.15, -1], .25), fold2: hold([-.235, -.285, .225], [.65, -1, .12], [-1, -.05, -.1], [0, .1, -1], .5),
  hips: hold([.075, -.40, .03], [1, .1, -.35], [-.35, -.55, .75], [-.9, .1, -.3], .35),
  clasp: hold([-.115, -.47, .20], [.8, -.3, -.7], [-.85, -.5, .1], [0, -.2, -1], .45), clasp2: hold([-.12, -.455, .225], [.8, -.3, -.7], [-.85, -.45, .05], [0, -.2, -1], .4),
  behind: hold([-.15, -.44, -.155], [.9, 0, -.5], [-.9, -.4, 0], [0, -.2, 1], .5),
  talk: hold([.02, -.215, .335], [.55, -1, -.25], [-.30, .28, .9], [-.35, .9, -.1], .28), talk2: hold([.10, -.17, .32], [.6, -1, -.2], [.10, .45, .85], [-.9, .1, .1], .25), open: hold([.17, -.27, .30], [.5, -1, -.4], [.35, .10, .92], [-.05, 1, -.05], .2),
  chin: hold([-.10, -.045, .185], [.45, -1, .25], [-.25, .92, -.15], [-.1, .1, -1], .7), point: hold([.12, -.05, .44], [.6, -1, 0], [.05, .10, 1], [-.5, -.85, 0], .55, { point: true }),
  mug: hold([-.03, -.205, .285], [.55, -1, -.2], [-.72, .15, .68], [-.55, 0, -.75], .72), lap: hold([-.075, -.27, .275], [.5, -1, -.25], [-.75, .05, .65], [.05, 1, .05], .18), laptop: hold([-.06, -.185, .30], [.7, -1, -.1], [-.55, -.10, .82], [-.1, -1, .1], .3),
  strap: hold([-.055, -.115, .17], [.5, -1, .1], [-.35, .80, .25], [-.1, .2, -1], .75), chest: hold([-.12, -.19, .175], [.6, -1, .1], [-.85, .35, .05], [0, .1, -1], .4),
  bag: { u: [.12, -1, .02], bend: 8, curl: .85 }, push: hold([.03, -.36, .36], [.6, -1, -.4], [-.15, .05, 1], [0, -1, .15], .8), rim: hold([.14, -.50, .12], [.6, .25, -1], [-.05, -.9, .4], [-1, 0, 0], .65), lapr: hold([-.06, -.42, .30], [.6, -.2, -.6], [-.45, -.1, .9], [0, -1, .1], .4),
  kneel: hold([.02, -.30, .40], [.6, -.8, -.2], [-.2, .15, .95], [-.8, .2, 0], .3),
};
export function posed(v, P) {
  const R0 = rig(), J = R0.names.map((n, i) => mean(v, R0.head[i])), T0 = R0.names.map((n, i) => mean(v, R0.tail[i])), id = R0.id, R = [], T = [], done = new Uint8Array(R0.names.length);
  const at_ = (b, p) => add(mv(R[b], p), T[b]), set = (b, r, h) => { const p = R0.parent[b], w = h || at_(p, J[b]); R[b] = r; T[b] = sub(w, mv(r, J[b])); done[b] = 1; }, dir = b => sub(T0[b], J[b]);
  const b = n => id[n], sd = { L: 1, R: -1 }, flip = (a, s) => [a[0] * s, a[1], a[2]];
  const H = P.hip || {}, feet = P.foot, ank = {}, foot = {}; let hipY = H.y;
  // ---- the feet first, flat on the ground or turned about the ball or the heel
  for (const s of ['L', 'R']) {
    const [x, z, out = 8, lift = 0, y = 0] = feet[s], A = J[b('foot.' + s)], ball = J[b('toe3-1.' + s)].slice(); ball[1] = 0; const heel = [A[0], 0, A[2] - .045], w = rot([0, 1, 0], sd[s] * out * D), f = mm(w, rot([1, 0, 0], lift * D)), piv = lift > 0 ? ball : heel;
    const on = add([x, y, z], mv(w, sub(piv, [A[0], 0, A[2]]))); foot[s] = [f, w]; ank[s] = add(on, mv(f, sub(A, piv)));
  }
  // ---- the hips: as high as the legs reach
  const Rh = euler([H.tip || 0, H.roll || 0, H.turn || 0]), rootJ = mul(add(J[b('upperleg01.L')], J[b('upperleg01.R')]), .5); let px = H.x || 0, pz = H.z || 0;
  const legs = {}; for (const s of ['L', 'R']) { const a = J[b('upperleg01.' + s)], k = J[b('lowerleg01.' + s)], c = J[b('foot.' + s)]; legs[s] = [len(sub(k, a)), len(sub(c, k))]; }
  if (hipY === undefined) { hipY = 9; for (const s of ['L', 'R']) { const o = mv(Rh, sub(J[b('upperleg01.' + s)], rootJ)), d2 = (px + o[0] - ank[s][0]) ** 2 + (pz + o[2] - ank[s][2]) ** 2, l = (legs[s][0] + legs[s][1]) * .9985; hipY = min(hipY, ank[s][1] + sqrt(max(.01, l * l - d2)) - o[1]); } }
  hipY -= H.drop || 0;
  R[b('root')] = Rh; T[b('root')] = sub([px, hipY, pz], mv(Rh, rootJ)); done[b('root')] = 1; for (const s of ['L', 'R']) set(b('pelvis.' + s), Rh);
  // ---- the back, the neck
  const sp = P.spine || [0, 0, 0], ne = P.neck || [0, 0, 0]; let prev = Rh;
  [['spine05', .14], ['spine04', .22], ['spine03', .26], ['spine02', .24], ['spine01', .14]].forEach(([n, k]) => { prev = mm(prev, euler(mul(sp, k))); set(b(n), prev); });
  const chest = prev; [['neck01', .2], ['neck02', .2], ['neck03', .2], ['head', .4]].forEach(([n, k]) => { prev = mm(prev, euler(mul(ne, k))); set(b(n), prev); });
  // two bones to a place: the joint bends towards the pole; frames built on the rest pose's own bend
  const reach = (from, l1, l2, to, pole) => { const d = sub(to, from), L = clamp(len(d), abs(l1 - l2) + .01, (l1 + l2) * .9985), e = norm(d), c = (l1 * l1 + L * L - l2 * l2) / (2 * l1 * L), q = norm(sub(pole, mul(e, dot(pole, e)))); return [add(from, add(mul(e, l1 * c), mul(q, l1 * sqrt(max(0, 1 - c * c))))), add(from, mul(e, L))]; };
  const out = { hands: {}, feet: {} };
  // ---- the arms
  for (const s of ['L', 'R']) {
    const g = sd[s], A = P.arm[s], B = LIMB.arm.map(n => b(n + '.' + s)), S = J[B[0]], E = J[B[2]], Wr = J[B[4]], l1 = len(sub(E, S)), l2 = len(sub(Wr, E)), k = (l1 + l2) / .54, u0 = norm(sub(E, S)), f0 = norm(sub(Wr, E)), n0 = cross(u0, f0);
    const world = A.world, wv = a => (world ? a : mv(chest, flip(a, g)));
    const sh = A.shrug || 0, cl = mm(chest, mm(rot([0, 0, 1], g * (-5 + 14 * sh) * D), rot([0, 1, 0], g * -(A.fwd || 0) * D))); set(b('clavicle.' + s), cl); set(b('shoulder01.' + s), cl);
    const from = at_(b('shoulder01.' + s), S); let el, wr;
    if (A.h) { const o = world ? A.h : add(from, mul(wv(A.h), k)); [el, wr] = reach(from, l1, l2, o, wv(A.p)); }
    else { const u = norm(wv(A.u)), a = A.bend * D, fw = wv(A.to || [-.12, .1, 1]), q = norm(sub(fw, mul(u, dot(fw, u)))); el = add(from, mul(u, l1)); wr = add(el, mul(add(mul(u, cos(a)), mul(q, sin(a))), l2)); }
    const u = norm(sub(el, from)), f = norm(sub(wr, el)); let n = cross(u, f); if (len(n) < .02) n = cross(u, wv([0, 0, 1]));
    const Ru = mm(frame(u, n), tr(frame(u0, n0))), Rf = mm(frame(f, n), tr(frame(f0, n0)));
    // (the upper arm's skin turns with it little by little from the shoulder down)
    const half = mm(cl, I3), Rs = mm(rotTo(mv(half, u0), u), half); set(B[0], blend(Rs, Ru, .35)); set(B[1], blend(Rs, Ru, .85)); set(B[2], Rf, el);
    // the hand: fingers' way and the palm's
    const h3 = J[b('finger3-1.' + s)], fd0 = norm(sub(h3, Wr)), cu = sub(norm(sub(T0[b('finger3-3.' + s)], J[b('finger3-2.' + s)])), fd0), pn0 = norm(sub(cu, mul(fd0, dot(cu, fd0))));
    const fd = A.f ? norm(wv(A.f)) : norm(add(f, mul(wv([-.10, -.08, .05]), 1))), pn = A.n ? wv(A.n) : wv([-1, 0, -.35]), Rw = mm(frame(fd, pn), tr(frame(fd0, pn0)));
    const p1 = mv(Rf, pn0), pj = v_ => norm(sub(v_, mul(f, dot(v_, f)))), a1 = pj(p1), a2 = pj(mv(Rw, pn0)), tw = atan2(dot(cross(a1, a2), f), dot(a1, a2)); set(B[2], mm(rot(f, tw * .25), Rf), el); set(B[3], mm(rot(f, tw * .8), Rf)); set(B[4], Rw, wr);
    // the fingers, curled about the hand's own cross axis; the thumb a little
    const ax = norm(cross(fd0, pn0)), c = A.curl ?? .4;
    for (let m = 1; m < 5; m++) set(b(`metacarpal${m}.${s}`), Rw);
    for (let q = 2; q < 6; q++) { let r = Rw; const cc = A.point && q === 2 ? .05 : A.point ? .95 : c * (1 + .12 * (q - 2)); for (let j = 1; j < 4; j++) { r = mm(r, rot(ax, cc * [62, 78, 48][j - 1] * D)); set(b(`finger${q}-${j}.${s}`), r); } }
    { let r = mm(Rw, rot(fd0, g * -(8 + 26 * c) * D)); for (let j = 1; j < 4; j++) { r = mm(r, rot(ax, c * [10, 22, 30][j - 1] * D)); set(b(`finger1-${j}.${s}`), r); } }
    const palm = b('metacarpal2.' + s), mid = at_(palm, mul(add(J[palm], h3), .5)); out.hands[s] = { at: add(mid, mul(mv(Rw, pn0), .022)), f: mv(Rw, fd0), n: mv(Rw, pn0), wrist: wr, elbow: el, R: Rw };
  }
  // ---- the legs
  for (const s of ['L', 'R']) {
    const B = LIMB.leg.map(n => b(n + '.' + s)), S = J[B[0]], E = J[B[2]], A = J[B[4]], u0 = norm(sub(E, S)), f0 = norm(sub(A, E)), from = at_(b('pelvis.' + s), S), kn = P.knee === undefined ? 6 : P.knee, kk = Array.isArray(kn) ? kn[s === 'L' ? 0 : 1] : kn, fy = mv(foot[s][1], [0, 0, 1]), way = P.kneeTo && P.kneeTo[s] ? P.kneeTo[s] : norm(add(mv(rot([0, 1, 0], sd[s] * kk * D), mul(mv(Rh, [0, 0, 1]), .6)), mul(fy, .6)));
    const [k, a] = reach(from, legs[s][0], legs[s][1], ank[s], way), u = norm(sub(k, from)), f = norm(sub(a, k)), x = [1, 0, 0], xw = norm(cross([0, 1, 0], way)), Ru = mm(frame(u, xw), tr(frame(u0, x))), Rf = mm(frame(f, xw), tr(frame(f0, x)));
    const Rs = mm(rotTo(mv(Rh, u0), u), Rh); set(B[0], blend(Rs, Ru, .4)); set(B[1], blend(Rs, Ru, .9)); set(B[2], Rf, k); set(B[3], Rf); set(B[4], foot[s][0], a); out.feet[s] = { knee: k, ankle: a };
    for (let q = 1; q < 6; q++) for (let j = 1; j < 4; j++) if (id[`toe${q}-${j}.${s}`] !== undefined) set(b(`toe${q}-${j}.${s}`), foot[s][1]);
  }
  for (let i = 0; i < R0.names.length; i++) if (!done[i]) { const p = R0.parent[i]; R[i] = R[p]; T[i] = T[p]; }   // (what is not posed goes with what carries it: parents come first)
  out.R = R; out.T = T; out.chest = { R: chest, at: mul(add(at_(b('upperarm01.L'), J[b('upperarm01.L')]), at_(b('upperarm01.R'), J[b('upperarm01.R')])), .5) }; out.head = { R: R[b('head')], at: at_(b('head'), J[b('head')]) }; out.hip = { R: Rh, at: [px, hipY, pz] };
  out.bone = n => at_(b(n), J[b(n)]);
  return out;
}
function rotTo(a, c) { const d = clamp(dot(a, c), -1, 1); if (d > .99999) return I3; const x = cross(a, c); return rot(len(x) < 1e-6 ? [1, 0, 0] : x, acos(d)); }
function blend(A, B, t) { const d = mm(B, tr(A)), c = clamp((d[0] + d[4] + d[8] - 1) / 2, -1, 1), a = acos(c); if (a < 1e-4) return A; const x = [d[7] - d[5], d[2] - d[6], d[3] - d[1]]; return len(x) < 1e-6 ? B : mm(rot(x, a * t), A); }
// points P with their bones W moved by a pose
export function skin(P, W, q) {
  const o = new Float64Array(P.length); for (let i = 0; i < W.length; i++) { const p = at(P, i); let x = 0, y = 0, z = 0; for (const [b, w] of W[i]) { const r = q.R[b], t = q.T[b]; x += w * (r[0] * p[0] + r[1] * p[1] + r[2] * p[2] + t[0]); y += w * (r[3] * p[0] + r[4] * p[1] + r[5] * p[2] + t[1]); z += w * (r[6] * p[0] + r[7] * p[1] + r[8] * p[2] + t[2]); } o[3 * i] = x; o[3 * i + 1] = y; o[3 * i + 2] = z; }
  return o;
}

// ================================================================ clothes ==
// a garment: { P (rest pose), W (its points' bones), g (faces), free (0 to 1 a point: how loose of its skinned place) }
// the connected pieces of an asset, as it lists them; pick: which of them
function piece(as, B, pick) {
  const n = B.P.length / 3, par = Int32Array.from({ length: n }, (_, i) => i), fi = i => { while (par[i] !== i) i = par[i] = par[par[i]]; return i; }; for (const f of as.g) for (const k of f) par[fi(k)] = fi(f[0]);
  const no = new Map(); for (let i = 0; i < n; i++) if (!no.has(fi(i))) no.set(fi(i), no.size); const on = i => pick.includes(no.get(fi(i))), map = new Int32Array(n).fill(-1), P = [], W = []; for (let i = 0; i < n; i++) if (on(i)) { map[i] = W.length; P.push(...at(B.P, i)); W.push(B.W[i]); }
  return { P: Float64Array.from(P), W, g: as.g.filter(f => on(f[0])).map(f => f.map(i => map[i])), free: new Float32Array(W.length) };
}
// open edges as chains of points, in order (a ring closes: its first point is not repeated)
export function chains(g) {
  const E = new Map(), key = (a, b) => a * 1e6 + b; for (const f of g) for (let k = 0; k < f.length; k++) E.set(key(f[k], f[(k + 1) % f.length]), 1);
  const nx = new Map(); for (const k of E.keys()) { const a = floor(k / 1e6), b = k % 1e6; if (!E.has(key(b, a))) nx.set(b, a); }   // (against the faces' own way round)
  const out = [], seen = new Set(), has = new Set(nx.values()); for (const s of [...[...nx.keys()].filter(k => !has.has(k)), ...nx.keys()]) { if (seen.has(s)) continue; const c = []; let x = s; while (x !== undefined && !seen.has(x)) { seen.add(x); c.push(x); x = nx.get(x); } out.push({ c, closed: x === s && c.length > 2 }); }
  return out;
}
const skirtW = once(() => [...new Set(base().g['helper-skirt'].flat())]);
// a hem let down by `down` metres, wider by `flare` (a share of its width a metre), in rows; v: the body it hangs on
function letDown(G, v, { down, flare = .3, rows = 0, test, back = 0 }) {
  let lo = 9; for (let i = 1; i < G.P.length; i += 3) lo = min(lo, G.P[i]); const hem = i => (test ? test(at(G.P, i)) : G.P[3 * i + 1] < lo + .035), P = [...G.P], W = [...G.W], g = [...G.g], free = [...G.free], tie = G.W.map(() => null), K = rows || max(3, round(down / .028)), sk = skirtW(0), w = rig().w;
  for (const { c, closed } of chains(G.g)) {
    let L = c.filter(hem); if (L.length < 6) continue; if (!closed || L.length < c.length) { const k = c.findIndex((i, j) => hem(i) && !hem(c[(j + c.length - 1) % c.length])); L = [...c.slice(k), ...c.slice(0, k)].filter(hem); }
    const ring = closed && L.length === c.length, m = L.reduce((s, i) => add(s, mul(at(G.P, i), 1 / L.length)), [0, 0, 0]); let prev = L;
    for (let r = 1; r <= K; r++) {
      const t = r / K, row = L.map((i, j) => { const p = at(G.P, i), k = 1 + flare * down * t, q = [m[0] + (p[0] - m[0]) * k, lerp(p[1], m[1], min(1, 3 * t)) - down * t, m[2] + (p[2] - m[2]) * k - (p[2] < m[2] ? back * t : 0)]; P.push(...q);
        const near = sk.map(s => [(v[3 * s] - q[0]) ** 2 + (v[3 * s + 1] - q[1]) ** 2 + (v[3 * s + 2] - q[2]) ** 2, s]).sort((a, b) => a[0] - b[0]).slice(0, 4), M = new Map(); for (const [, s] of near) for (const [b, x] of w[s]) M.set(b, (M.get(b) || 0) + x / 4); W.push([...M]); free.push(1); tie.push([i, len(sub(q, p))]); return W.length - 1; });
      for (let j = 0; j < L.length - (ring ? 0 : 1); j++) { const a = (j + 1) % L.length; g.push([prev[j], prev[a], row[a], row[j]]); }
      prev = row;
    }
  }
  return { P: Float64Array.from(P), W, g, free: Float32Array.from(free), tie };
}
// every face into four (Catmull and Clark's points, open edges as curves)
// one layer of cloth: linings, facings and the undersides of flaps go (they look at the body at rest), so that a garment is one sheet with
// clean edges; loose bits (buttons, tags) go too and are painted instead. Its open edges are combed along themselves
function plain(G, v, body, strict) {
  const T = F.mesh(v, triangles(body)), B = F.bvh([T]), M = F.mesh(G.P, triangles(G.g)), n = G.W.length, w = new Float32Array(n), nb = Array.from({ length: n }, () => new Set()); for (const f of G.g) f.forEach((a, k) => { const b = f[(k + 1) % f.length]; nb[a].add(b); nb[b].add(a); });
  for (let i = 0; i < n; i++) { const c = B.closest(at(G.P, i), .3); if (!c) { w[i] = 1; continue; } const q = B.face(c.f).v; let d = 0; q.forEach((a, k) => { d += dot(at(T.nrm, a), at(M.nrm, i)) * c.w[k]; }); w[i] = d; } for (let r = 0; r < 2; r++) { const o = w.slice(); for (let i = 0; i < n; i++) { let s = 0; for (const j of nb[i]) s += o[j]; if (nb[i].size) w[i] = .5 * o[i] + .5 * s / nb[i].size; } }
  let g = G.g.filter(f => { if (f.reduce((s, i) => s + w[i], 0) / f.length > -.40) { if (!strict) return true; const c = mean(G.P, f), h = B.closest(c, .2); if (!h) return true; const q = B.face(h.f).v.map(i => at(T.pos, i)), a = cross(sub(q[1], q[0]), sub(q[2], q[0])), m = cross(sub(at(G.P, f[1]), at(G.P, f[0])), sub(at(G.P, f[2]), at(G.P, f[0]))); return !(f.every(i => G.W[i].reduce((s, [b, x]) => s + (/arm|wrist|finger|metacarpal/.test(rig().names[b]) ? x : 0), 0) > .9) && dot(norm(m), norm(a)) < .1); } return false; });
  const par = Int32Array.from({ length: n }, (_, i) => i), fi = i => { while (par[i] !== i) i = par[i] = par[par[i]]; return i; }; for (const f of g) for (const k of f) par[fi(k)] = fi(f[0]); const N = new Map(); for (const f of g) { const r = fi(f[0]); N.set(r, (N.get(r) || 0) + 1); } g = g.filter(f => N.get(fi(f[0])) > .012 * g.length);
  const at_ = new Map(); for (const f of g) for (const i of f) if (!at_.has(i)) at_.set(i, at_.size); const ii = [...at_.keys()], o = { P: Float64Array.from(ii.flatMap(i => at(G.P, i))), W: ii.map(i => G.W[i]), free: Float32Array.from(ii, i => G.free[i]), g: g.map(f => f.map(i => at_.get(i))) };
  for (const { c, closed } of chains(o.g)) for (let r = 0; r < 6; r++) { const q = c.map(i => at(o.P, i)); c.forEach((i, k) => { const a = q[k - 1] || (closed ? q[c.length - 1] : null), b = q[k + 1] || (closed ? q[0] : null); if (a && b) put(o.P, i, mix(q[k], mul(add(a, b), .5), .5)); }); }
  return o;
}
function finer(G) {
  const n = G.W.length, P = [...G.P], W = [...G.W], free = [...G.free], g = [], tie = G.tie && [...G.tie], E = new Map(), av = (L, k) => { const M = new Map(); for (const i of L) for (const [b, x] of W[i]) M.set(b, (M.get(b) || 0) + x / L.length); return [...M]; }, new_ = (p, L) => { P.push(...p); W.push(av(L)); free.push(L.reduce((s, i) => s + free[i], 0) / L.length); if (tie) { const l = L.map(i => tie[i]).filter(Boolean); tie.push(l.length ? [l[0][0], len(sub(p, at(P, l[0][0])))] : null); } return W.length - 1; }, mid = L => mul(L.reduce((s, i) => add(s, at(P, i)), [0, 0, 0]), 1 / L.length);
  const fp = G.g.map(f => new_(mid(f), f)); G.g.forEach((f, q) => f.forEach((a, k) => { const b = f[(k + 1) % f.length], e = min(a, b) * 1e6 + max(a, b), l = E.get(e); if (l) l.f.push(fp[q]); else E.set(e, { a, b, f: [fp[q]] }); }));
  for (const e of E.values()) { const m = mid([e.a, e.b]); e.i = new_(e.f.length === 2 ? mul(add(mul(m, 2), add(at(P, e.f[0]), at(P, e.f[1]))), .25) : m, [e.a, e.b]); e.m = m; }
  G.g.forEach((f, q) => f.forEach((a, k) => { const b = f[(k + 1) % f.length], c = f[(k + f.length - 1) % f.length]; g.push([a, E.get(min(a, b) * 1e6 + max(a, b)).i, fp[q], E.get(min(a, c) * 1e6 + max(a, c)).i]); }));
  const F_ = Array.from({ length: n }, () => [0, 0, 0, 0]), M = Array.from({ length: n }, () => [0, 0, 0, 0, 0, 0, 0, 0]); G.g.forEach((f, q) => f.forEach(a => { const p = at(P, fp[q]); for (let k = 0; k < 3; k++) F_[a][k] += p[k]; F_[a][3]++; })); for (const e of E.values()) for (const a of [e.a, e.b]) { const o = e.f.length === 2 ? 0 : 4; for (let k = 0; k < 3; k++) M[a][o + k] += e.m[k]; M[a][o + 3]++; }
  for (let i = 0; i < n; i++) { const p = at(G.P, i), f = F_[i], m = M[i]; if (m[7]) put(P, i, mix(p, [m[4] / m[7], m[5] / m[7], m[6] / m[7]], .5)); else if (f[3]) { const c = f[3], a = [f[0] / c, f[1] / c, f[2] / c], b = [m[0] / m[3], m[1] / m[3], m[2] / m[3]]; put(P, i, mul(add(add(a, mul(b, 2)), mul(p, c - 3)), 1 / c)); } }
  return { P: Float64Array.from(P), W, g, free: Float32Array.from(free), tie };
}
const triangles = g => { const I = []; for (const f of g) for (let k = 2; k < f.length; k++) I.push(f[0], f[k - 1], f[k]); return I; };
export const asMesh = (P, g) => F.mesh(P, triangles(g));
// what cloth lies on: points with normals in a hash of cells
function bumper(list, cell = .035) {
  const P = [], N = [], H = new Map(), k3 = (x, y, z) => (floor(x / cell) + 512) + 1024 * ((floor(y / cell) + 512) + 1024 * (floor(z / cell) + 512)); for (const m of list) for (let i = 0; i < m.pos.length / 3; i++) { if (m.off && m.off[i]) continue; const p = at(m.pos, i), k = k3(...p), l = H.get(k); if (l) l.push(P.length / 3); else H.set(k, [P.length / 3]); P.push(...p); N.push(m.nrm[3 * i], m.nrm[3 * i + 1], m.nrm[3 * i + 2]); }
  return { P: Float64Array.from(P), N: Float32Array.from(N), near(x, y, z, r = 2) { let b = 1e9, bi = -1; for (let c = -r; c <= r; c++) for (let d = -r; d <= r; d++) for (let e = -r; e <= r; e++) { const l = H.get(k3(x + c * cell, y + d * cell, z + e * cell)); if (l) for (const i of l) { const q = (P[3 * i] - x) ** 2 + (P[3 * i + 1] - y) ** 2 + (P[3 * i + 2] - z) ** 2; if (q < b) { b = q; bi = i; } } } return bi; } };
}
// where the pose carries a garment: each point by the skin near it (skin turns a joint without falling into it), or by its own bones
// where it hangs free. rest: { near, v, W, X: the body's points at rest, their bones, the points posed, nrm: posed }
function carried(G, q, rest) {
  const S = skin(G.P, G.W, q); if (!rest) return S; const n = G.W.length;
  for (let i = 0; i < n; i++) { if (G.free[i] > .3) continue; const p = at(G.P, i), l = rest.near(p, 5); if (!l.length || l[0][0] > .05) continue; let o = [0, 0, 0], t = 0; for (const [d, j] of l) { const w = 1 / (d + .004) ** 2, r = [0, 0, 0], e = sub(p, at(rest.v, j)); for (const [b, k] of rest.W[j]) { const x = mv(q.R[b], e); for (let c = 0; c < 3; c++) r[c] += k * x[c]; } o = add(o, mul(add(at(rest.X, j), r), w)); t += w; } put(S, i, mix(at(S, i), mul(o, 1 / t), smooth(.05, .03, l[0][0]))); }
  return S;
}
// the cloth laid over the posed body: it starts where the pose carries it, is a little larger than what it covers, hangs, and may not
// go in. o: { ease (1.03: how much larger), stiff (0 to 1 against bending), gap (metres off the skin), steps, pull (to its skinned place) }
export function drape(G, q, on, o = {}) {
  const { ease = 1.03, stiff = .35, gap = .006, steps = 120, pull = .006, drop = 1 } = o, n = G.W.length, S = carried(G, q, o.rest), X = S.slice(), V = S.slice(), A = [], L = [], K = [], seen = new Set(), link = (a, b, k, e) => { const id = min(a, b) * 1e6 + max(a, b); if (a === b || seen.has(id)) return; seen.add(id); A.push(a, b); L.push(len(sub(at(G.P, a), at(G.P, b))) * e); K.push(k); };
  const E = new Map(); for (const f of G.g) for (let k = 0; k < f.length; k++) { const a = f[k], b = f[(k + 1) % f.length], e = min(a, b) * 1e6 + max(a, b), l = E.get(e); if (l) l.push(f); else E.set(e, [f]); link(a, b, 1, ease); }
  for (const f of G.g) if (f.length === 4) { link(f[0], f[2], .6, ease); link(f[1], f[3], .6, ease); }
  {   // pieces of one garment that touch are sewn together
    const par = Int32Array.from({ length: n }, (_, i) => i), fi = i => { while (par[i] !== i) i = par[i] = par[par[i]]; return i; }; for (const f of G.g) for (const k of f) par[fi(k)] = fi(f[0]); const roots = new Set(); for (let i = 0; i < n; i++) roots.add(fi(i));
    if (roots.size > 1) for (const { c } of chains(G.g)) for (const i of c) { let b = 9, bj = -1; for (let j = 0; j < n; j++) if (fi(j) !== fi(i)) { const d = len(sub(at(G.P, i), at(G.P, j))); if (d < b) { b = d; bj = j; } } if (b < .022) link(i, bj, 1, 1); }
  }
  const nb = Array.from({ length: n }, () => []); for (const e of E.keys()) { const a = floor(e / 1e6), b = e % 1e6; nb[a].push(b); nb[b].push(a); }
  for (let i = 0; i < n; i++) if (nb[i].length === 4) { const d = nb[i].map(j => norm(sub(at(G.P, j), at(G.P, i)))); for (let a = 0; a < 4; a++) for (let b = a + 1; b < 4; b++) if (dot(d[a], d[b]) < -.75) link(nb[i][a], nb[i][b], stiff, 1); }
  const m = L.length, hit = new Int32Array(n).fill(-1), g = .0018 * drop, ties = (G.tie || []).map((t, i) => t && [3 * i, 3 * t[0], t[1] * 1.02]).filter(Boolean), sd = rng(n); for (let i = 0; i < 3 * n; i++) X[i] += (sd() - .5) * .003;   // (a breath of unevenness, for the folds to start from)
  const lies = (s, rub) => { for (let i = 0; i < n; i++) {
    const j = 3 * i; if ((rub === 0 && (s % 3 === 0 || s < 9)) || s > steps - 4) hit[i] = on.near(X[j], X[j + 1], X[j + 2]); const h = hit[i]; if (h < 0) continue;
    const nx = on.N[3 * h], ny = on.N[3 * h + 1], nz = on.N[3 * h + 2], d = (X[j] - on.P[3 * h]) * nx + (X[j + 1] - on.P[3 * h + 1]) * ny + (X[j + 2] - on.P[3 * h + 2]) * nz;
    if (d < gap && d > -.12) { const t = gap - d; X[j] += nx * t; X[j + 1] += ny * t; X[j + 2] += nz * t; const f = .6; V[j] = lerp(V[j] + nx * t, X[j], f); V[j + 1] = lerp(V[j + 1] + ny * t, X[j + 1], f); V[j + 2] = lerp(V[j + 2] + nz * t, X[j + 2], f); }
    if (X[j + 1] < .012) X[j + 1] = .012;
  } };
  for (let s = 0; s < steps; s++) {
    const damp = s < steps * .7 ? .94 : .8;
    for (let i = 0; i < 3 * n; i++) { const v = (X[i] - V[i]) * damp; V[i] = X[i]; X[i] += v; if (i % 3 === 1) X[i] -= g * (.35 + .65 * G.free[(i - 1) / 3]); }
    for (let r = 0; r < 4; r++) {
      for (let e = 0; e < m; e++) { const a = 3 * A[2 * e], b = 3 * A[2 * e + 1], dx = X[b] - X[a], dy = X[b + 1] - X[a + 1], dz = X[b + 2] - X[a + 2], d = sqrt(dx * dx + dy * dy + dz * dz) || 1e-9, k = .5 * K[e] * (d - L[e]) / d; X[a] += dx * k; X[a + 1] += dy * k; X[a + 2] += dz * k; X[b] -= dx * k; X[b + 1] -= dy * k; X[b + 2] -= dz * k; }
      if (r % 2) lies(s, r - 1);
    }
    for (const [a, b, l] of ties) { const dx = X[a] - X[b], dy = X[a + 1] - X[b + 1], dz = X[a + 2] - X[b + 2], d = sqrt(dx * dx + dy * dy + dz * dz); if (d > l) { const k = l / d; X[a] = X[b] + dx * k; X[a + 1] = X[b + 1] + dy * k; X[a + 2] = X[b + 2] + dz * k; } }
    for (let i = 0; i < n; i++) { const j = 3 * i, p = pull * (1 - G.free[i]) * (s < 20 ? 6 : 1); X[j] += (S[j] - X[j]) * p; X[j + 1] += (S[j + 1] - X[j + 1]) * p; X[j + 2] += (S[j + 2] - X[j + 2]) * p; }
    if (s > steps - 4) lies(s, 0);
  }
  // crumples no wider than a hand are combed out (to and fro, so that nothing shrinks) and the broad folds stay; an edge is combed along
  // itself, and what is sewn on at rest (pockets, a collar's fold, a seam) is laid back on top
  const rimmed = new Map(); for (const [e, l] of E) if (l.length === 1) { const a = floor(e / 1e6), b = e % 1e6; for (const [p, q] of [[a, b], [b, a]]) { const l = rimmed.get(p); if (l) l.push(q); else rimmed.set(p, [q]); } }
  const comb = (X, times) => { for (let r = 0; r < times; r++) for (const w of [.55, -.565]) { const Y = X.slice(); for (let i = 0; i < n; i++) { const l = rimmed.get(i) || nb[i]; if (l.length < 2) continue; for (let k = 0; k < 3; k++) { let s = 0; for (const j of l) s += Y[3 * j + k]; X[3 * i + k] = Y[3 * i + k] + w * (s / l.length - Y[3 * i + k]); } } } return X; }, smoothN = X => { const m = F.mesh(X, triangles(G.g)); return m.nrm; };
  const times = o.even ?? 16, R = comb(Float64Array.from(G.P), times), RN = smoothN(R), sewn = Float32Array.from({ length: n }, (_, i) => clamp(dot(sub(at(G.P, i), at(R, i)), at(RN, i)), -.012, .012)); comb(X, times);
  for (let r = 0; r < 4; r++) {   // (out of the skin again, a patch at a time and never point by point, which is what made it lumpy)
    const D_ = new Float64Array(3 * n); for (let i = 0; i < n; i++) { const j = 3 * i, h = on.near(X[j], X[j + 1], X[j + 2]); if (h < 0) continue; const N = at(on.N, h), d = (X[j] - on.P[3 * h]) * N[0] + (X[j + 1] - on.P[3 * h + 1]) * N[1] + (X[j + 2] - on.P[3 * h + 2]) * N[2], t = clamp(gap * .7 - d, 0, .03); if (d > -.12 && t) for (let k = 0; k < 3; k++) D_[j + k] = N[k] * t; }
    for (let s = 0; s < 10; s++) { const Y = D_.slice(); for (let i = 0; i < n; i++) { const l = nb[i]; if (l.length) for (let k = 0; k < 3; k++) { let a = 0; for (const j of l) a += Y[3 * j + k]; D_[3 * i + k] = .4 * Y[3 * i + k] + .6 * a / l.length; } } } for (let i = 0; i < 3 * n; i++) X[i] += 1.4 * D_[i];
  }
  comb(X, 8); const XN = smoothN(X); for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) X[3 * i + k] += XN[3 * i + k] * sewn[i];
  return X;
}

// how far each point of a garment is along the cloth from an open edge, metres (at most 9 cm, else 9)
function rims(m, g) {
  const n = m.pos.length / 3, nb = Array.from({ length: n }, () => new Set()), rim = new Float32Array(n).fill(9), heap = []; for (const f of g) for (let k = 0; k < f.length; k++) { nb[f[k]].add(f[(k + 1) % f.length]); nb[f[(k + 1) % f.length]].add(f[k]); } for (const { c } of chains(g)) if (c.length > 7) for (const i of c) { rim[i] = 0; heap.push(i); }
  for (let h = 0; h < heap.length; h++) { const i = heap[h], p = at(m.pos, i); for (const j of nb[i]) { const d = rim[i] + len(sub(at(m.pos, j), p)); if (d < rim[j] - 1e-5 && d < .09) { rim[j] = d; heap.push(j); } } } return rim;
}
// a hand: the body's own, its fingers run together to a mitten with grooves, closed at the wrist
function mitten(X, W, bodyF, e, q, cell = .0046) {
  const id = new Set(rig().names.map((n, i) => (new RegExp('^(wrist|finger|metacarpal).*\\.' + e + '$').test(n) ? i : -1)).filter(i => i >= 0)), w = i => W[i].reduce((s, [b, x]) => s + (id.has(b) ? x : 0), 0), F0 = bodyF.filter(f => f.every(i => w(i) > .10)), map = new Map(), P = []; const g = F0.map(f => f.map(i => { if (!map.has(i)) { map.set(i, P.length / 3); P.push(...at(X, i)); } return map.get(i); }));
  const I = triangles(g), h = q.hands[e], dir = norm(sub(h.wrist, h.elbow)); let L = [0, 0, 0], k = 0; for (const { c, closed } of chains(g)) if (closed && c.length > 5) { const m = mul(c.reduce((s, i) => add(s, at(P, i)), [0, 0, 0]), 1 / c.length), b = P.length / 3; P.push(...m); c.forEach((i, j) => I.push(i, c[(j + 1) % c.length], b)); if (c.length > k) { k = c.length; L = m; } }
  const m = F.mesh(P, I), o = hull([m], F.bvh([m]), cell, .72); even(o, 1); return F.picked(o, o.idx.filter((v, j) => { const f = j - j % 3; return [0, 1, 2].some(a => dot(sub(at(o.pos, o.idx[f + a]), L), dir) > .005); }));
}

const CL = n => 'clothes/' + n + '/' + n + '.mhclo';
// [asset, its pieces, how it lies: ease, gap off the skin, stiffness, steps]
const WEAR = {
  trousers: ['male_casualsuit02', [0], { ease: 1.075, gap: .010, stiff: .3 }], suit: ['male_elegantsuit01', [0], { ease: 1.05, gap: .012, stiff: .5 }], slim: ['female_casualsuit01', [1], { ease: 1.04, gap: .006, stiff: .35 }], leggings: ['female_sportsuit01', [1], { ease: 1.0, gap: .003, steps: 40 }],
  sweater: ['male_casualsuit02', [1], { ease: 1.10, gap: .012, stiff: .35 }], shirt: ['male_casualsuit03', [0], { ease: 1.08, gap: .008, stiff: .25, plain: true }], tee: ['male_casualsuit04', [0], { ease: 1.07, gap: .008, stiff: .25 }], tee2: ['male_casualsuit06', [0], { ease: 1.04, gap: .008, stiff: .25 }],
  jacket: ['male_casualsuit05', [1], { ease: 1.06, gap: .016, stiff: .6 }], parka: ['male_casualsuit05', [0, 1], { ease: 1.05, gap: .016, stiff: .6 }], under: ['male_casualsuit05', [2], { ease: 1.02, gap: .006 }], blazer: ['male_elegantsuit01', [1], { ease: 1.045, gap: .014, stiff: .8, fine: 0 }],
  overall: ['male_worksuit01', [2], { ease: 1.05, gap: .012, stiff: .5 }], coverall: ['male_casualsuit01', [0], { ease: 1.02, gap: .010, stiff: .4, fine: 0 }],
  ftee: ['female_casualsuit01', [0], { ease: 1.06, gap: .007, stiff: .25 }], blouse: ['female_elegantsuit01', [1], { ease: 1.08, gap: .008, stiff: .3 }], skirt: ['female_elegantsuit01', [0], { ease: 1.03, gap: .010, stiff: .45 }], shorts: ['male_casualsuit02', [0], { ease: 1.04, gap: .012, stiff: .4 }],
};
// ---- soft masses from a field: f(p) metres, inside below 0; box [lo, hi]
export function mass(f, lo, hi, cell) {
  const n = [0, 1, 2].map(k => Math.ceil((hi[k] - lo[k]) / cell) + 1), g = new Float32Array(n[0] * n[1] * n[2]); let i = 0; for (let z = 0; z < n[2]; z++) for (let y = 0; y < n[1]; y++) for (let x = 0; x < n[0]; x++) g[i++] = -f([lo[0] + x * cell, lo[1] + y * cell, lo[2] + z * cell]);
  return gridSurface(g, n, lo, cell, 0);
}
const smin = (a, b, k) => { const h = clamp(.5 + .5 * (b - a) / k); return lerp(b, a, h) - k * h * (1 - h); };
const segd = (p, a, b, r0, r1) => { const ab = sub(b, a), t = clamp(dot(sub(p, a), ab) / dot(ab, ab)); return len(sub(p, add(a, mul(ab, t)))) - lerp(r0, r1, t); };
const ell = (p, c, r) => { const q = sub(p, c), k0 = hypot(q[0] / r[0], q[1] / r[1], q[2] / r[2]), k1 = hypot(q[0] / r[0] ** 2, q[1] / r[1] ** 2, q[2] / r[2] ** 2); return k0 < 1e-4 ? -min(...r) : k0 * (k0 - 1) / k1; };

// ================================================================ hair and what is worn on the head ==
// all are read off the posed head and shoulders: a mass as thick as the style says at each place, in the head's own frame
// (centimetres about a point 8 behind the eyes' own middle, x their left, y up, z forwards)
const G2 = (x, a) => exp(-x * x / (a * a));
const STYLE = {
  // where hair grows: over a line that runs from the brow (z 6 and more) past the temple and the ear to the nape
  line(p, o = {}) { const [x, y, z] = p, br = (o.brow ?? 5.6) + .07 * x * x * (o.peak ?? -.35), a = z > 6 ? br : z > 3.2 ? lerp(o.burn ?? -1.5, br, smooth(3.0, 6.2, z)) : z > -1.5 ? (o.burn ?? -1.5) : lerp(o.nape ?? -8.5, o.ear ?? -1.2, smooth(-5.5, -1.2, z)); return y - a; },
  short: (p, s) => { const [x, y, z] = p, l = STYLE.line(p, s), top = smooth(2, 8, y), g = noise(x * 1.5 + 9, y * .5 + z * .45, z * .3); return l < -.3 ? -1 : smooth(-.3, lerp(1.2, 3.6, smooth(3, 7, z)), l) * lerp(s.side ?? .6, s.top ?? 1.9, top) * (1 + .55 * (g - .5)) + (s.quiff || 0) * G2(y - 8.2, 2.2) * smooth(2, 6, z) * (1 - .1 * abs(x)); },
  crop: (p, s) => { const l = STYLE.line(p, s); return l < -.3 ? -1 : smooth(-.3, 1.2, l) * (s.top ?? .6); },
  receding: (p, s) => { const l = STYLE.line(p, { ...s, brow: 6.5 }), [x, y, z] = p; return l < -.3 ? -1 : smooth(-.3, 1.2, l) * (y > 6 && z > -5 ? lerp(-.6, .9, smooth(2.5, 7.0, abs(x) + max(0, -z - 1) * .6)) : .9); },
  // hair that hangs: from the part over the temples as two curtains, whose front edge runs from the brow's corner to the jaw
  hang(p, s, end) { const [x, y, z] = p, l = STYLE.line(p, { burn: 2, ear: 1, nape: -8, ...s }), px = x - (s.part ?? 2), ed = s.front ?? 0, front = lerp(3.2 + ed, 6.6, smooth(-6, 5.5, y)), cur = y < 6 ? smooth(.5, -.9, z - front) : 0, on = max(smooth(-.3, 2.6, l), cur), w = noise(atan2(x, z + 1) * 7, y * .10, 5), f = noise(atan2(x, z + 1) * 17, y * .16, 8); return [on < .02 ? -1 : on * (1 + .50 * (w - .5) + .24 * (f - .5)), abs(px) < 1.4 && y > 4 ? .5 * G2(px, .5) : 0]; },
  bob: (p, s) => { const y = p[1], end = s.end ?? -9.5, [h, d] = STYLE.hang(p, s); return h < 0 ? -1 : h * lerp(s.side ?? 2.1, s.top ?? 1.4, smooth(0, 8, y)) * (1 + .35 * G2(y - end - 2.5, 3)) - d - 3 * smooth(end + .7, end - .7, y + .05 * p[2]); },
  long: (p, s) => { const [x, y, z] = p, end = s.end ?? -28, [h, d] = STYLE.hang(p, { ...s, front: (s.front || 0) - 1.2 * smooth(-8, -14, y) }), wide = y < -9 ? 3 * smooth(8.0, 11.5, abs(x)) : 0; return h < 0 ? -1 : h * lerp(s.side ?? 2.0, s.top ?? 1.3, smooth(0, 8, y)) - d - wide - 3 * smooth(end + 5, end - 1, y - .05 * x * x); },
  back: (p, s) => { const l = STYLE.line(p, { nape: -6.5, burn: .5, ...s }), [x, y, z] = p; return l < -.3 ? -1 : smooth(-.3, 2.8, l) * (s.top ?? 1.0) * (1 + .5 * (noise(atan2(x, y + 1) * 8, z * .12, 1) - .5)); },
  afro: (p, s) => { const l = STYLE.line(p, { nape: -6, burn: -.5, ear: 0 }), [x, y, z] = p; return l < -.6 ? -1 : smooth(-.6, 5.5, l) * (s.top ?? 4.4) * (.94 + .2 * noise(x * .8, y * .8, z * .8)); },
  veil: (p, s) => { const [x, y, z] = p, f = hypot(x / 6.5, (y + 2.6) / 9.0); if (z > 1 && f < 1 && y > -11) return -1; const fold = .5 * (noise(atan2(x, z + 3) * 5 + y * .16, y * .15, 2) - .5) + .35 * (noise(x * .12 + y * .5, y * .55 + z * .2, 7) - .5) * smooth(-6, -12, y); return ((y > -9 ? 1.05 : lerp(1.7, 1.05, smooth(-18, -9, y))) * (1 + fold) - 3 * smooth(-24.5, -27, y - .035 * x * x) ) * (z > 1 ? smooth(1, 1.12, f + (y < -11 ? 1 : 0)) * .9 + .1 : 1); },
  beanie: (p, s) => { const [x, y, z] = p, e = lerp(-1.4, 3.6, smooth(-5, 6, z)); return y < e ? -1 : (y < e + 3.4 ? 1.35 : .95 + .9 * smooth(7, 12, y)) * smooth(e, e + .5, y) * (1 + .05 * sin(atan2(x, z) * 34)); },
  cap: (p, s) => { const [x, y, z] = p, e = lerp(1.2, 4.6, smooth(-5, 6, z)); return y < e ? -1 : smooth(e, e + .5, y) * (1.1 + .5 * smooth(6, 9, y)); },
};
// the head's own frame on a body: landmarks of the rest pose, moved by the pose
export function headFrame(v, q, k = 1) {
  const g = base().g, c = n => mean(v, [...new Set(g[n].flat())]), el = c('helper-l-eye'), er = c('helper-r-eye'), e = mul(add(el, er), .5), s = len(sub(el, er)) / .062, R = q.head.R, id = rig().id.head, T = q.T[id];
  return framed({ s, R, T, c0: sub(e, [0, 0, .082 * s]) });
}
const framed = h => { const { s, R, T, c0 } = h, I = tr(R); return { ...h, raw: h, cm: a => mul(sub(a, c0), 100 / s), to: p => { const a = mv(I, sub(p, T)); return [(a[0] - c0[0]) / s * 100, (a[1] - c0[1]) / s * 100, (a[2] - c0[2]) / s * 100]; }, from: a => add(mv(R, add(mul(a, s / 100), c0)), T), dir: d => mv(R, d) }; };
// the head as a field: how far a place is from the skin (metres, minus inside), of the bald head and the face's smooth sheet, evened
// out so that the two are one skin; kept on a grid. { at(p), skin(ears): its surface as a mesh }
function headField(B, hf) {
  const s = hf.s, cell = .0044 * s, lo = [9, 9, 9], hi = [-9, -9, -9]; for (const x of [-12.5, 12.5]) for (const y of [-34, 15]) for (const z of [-15, 13.5]) { const p = hf.from([x, y, z]); for (let k = 0; k < 3; k++) { lo[k] = min(lo[k], p[k]); hi[k] = max(hi[k], p[k]); } }
  const n = [0, 1, 2].map(k => Math.ceil((hi[k] - lo[k]) / cell / 4) * 4 + 1), g = new Float32Array(n[0] * n[1] * n[2]), id = (x, y, z) => x + n[0] * (y + n[1] * z), P = (x, y, z) => [lo[0] + x * cell, lo[1] + y * cell, lo[2] + z * cell];
  const far = (p, m) => { const c = B.closest(p, m); if (!c) return NaN; const q = B.face(c.f); let nx = 0, ny = 0, nz = 0; for (let k = 0; k < 3; k++) { const v = 3 * q.v[k]; nx += q.m.nrm[v] * c.w[k]; ny += q.m.nrm[v + 1] * c.w[k]; nz += q.m.nrm[v + 2] * c.w[k]; } const in_ = (p[0] - c.p[0]) * nx + (p[1] - c.p[1]) * ny + (p[2] - c.p[2]) * nz < 0; if (in_ && c.d > .006) { let miss = 0; for (const [x, y, z] of [[1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1], [0, 1, 0]]) if (B.ray(p[0], p[1], p[2], x, y, z, .4, false) >= .4) miss++; if (miss > 1) return c.d; } return in_ ? -c.d : c.d; };
  for (let z = 0; z < n[2]; z += 4) for (let y = 0; y < n[1]; y += 4) for (let x = 0; x < n[0]; x += 4) { const d = far(P(x + 1.5, y + 1.5, z + 1.5), 1), r = cell * 2.7, fine = d < .056 * s + r && d > -.016 * s - r; for (let c = z; c < min(z + 4, n[2]); c++) for (let b = y; b < min(y + 4, n[1]); b++) for (let a = x; a < min(x + 4, n[0]); a++) g[id(a, b, c)] = fine ? far(P(a, b, c), abs(d) + 2 * r) : d; }
  const even3 = (g, times) => { const T = new Float32Array(g.length); for (let r = 0; r < times; r++) for (const [d, m] of [[1, 0], [n[0], 1], [n[0] * n[1], 2]]) { T.set(g); for (let z = 0; z < n[2]; z++) for (let y = 0; y < n[1]; y++) for (let x = 0; x < n[0]; x++) { const c = [x, y, z][m], i = id(x, y, z); if (c > 0 && c < n[m] - 1) g[i] = .5 * T[i] + .25 * (T[i - d] + T[i + d]); } } return g; }; even3(g, 2);
  {   // (what the air reaches only through a slit, the nostrils and the mouth's inside, is filled)
    const air = new Uint8Array(g.length), l = [id(0, n[1] - 1, 0)]; air[l[0]] = 1; const step = [1, -1, n[0], -n[0], n[0] * n[1], -n[0] * n[1]], c3 = i => [i % n[0], floor(i / n[0]) % n[1], floor(i / n[0] / n[1])], ok = (i, k) => { const c = c3(i), a = k >> 1; return k & 1 ? c[a] > 0 : c[a] < n[a] - 1; };
    while (l.length) { const i = l.pop(); for (let k = 0; k < 6; k++) if (ok(i, k)) { const j = i + step[k]; if (!air[j] && g[j] > .0042) { air[j] = 1; l.push(j); } } }
    for (let r = 0; r < 2; r++) { const o = air.slice(); for (let i = 0; i < g.length; i++) if (!o[i]) for (let k = 0; k < 6; k++) if (ok(i, k) && o[i + step[k]]) { air[i] = 1; break; } } for (let i = 0; i < g.length; i++) if (!air[i]) g[i] = min(g[i], -.003);
  }
  const at_ = p => { const f = [0, 1, 2].map(k => (p[k] - lo[k]) / cell); let o = 0; for (let k = 0; k < 3; k++) { const c = clamp(f[k], 0, n[k] - 1.001); o += abs(c - f[k]); f[k] = c; } const [x, y, z] = f.map(floor), a = f[0] - x, b = f[1] - y, c = f[2] - z, q = (i, j, k) => g[id(x + i, y + j, z + k)]; return lerp(lerp(lerp(q(0, 0, 0), q(1, 0, 0), a), lerp(q(0, 1, 0), q(1, 1, 0), a), b), lerp(lerp(q(0, 0, 1), q(1, 0, 1), a), lerp(q(0, 1, 1), q(1, 1, 1), a), b), c) + o * cell; };
  // an ear: a flat bean leaning back, standing off behind, hollow in front of its middle
  const ear = e => { let x = 11; while (x > 5 && at_(hf.from([e * x, -.9, -1.1])) > 0) x -= .05; const c = [x + .42, -.8, -1.2], N = norm([1, 0, .46]), H = norm(sub([0, cos(14 * D), -sin(14 * D)], mul(N, dot(N, [0, cos(14 * D), -sin(14 * D)])))), W = cross(H, N); return p => { const a = hf.to(p); a[0] *= e; const q = sub(a, c), u = [dot(q, N), dot(q, H), dot(q, W)], w = 1.85 * (1 + .10 * u[1]), o = ell(u, [0, 0, 0], [.62, 3.15, max(.6, w)]), h = ell(u, [.72, .25, .25], [.62, 2.0, 1.02]); return .01 * s * -smin(-o, h, .35); }; };
  return { at: at_, cell, skin(ears, soft = 0) { const E = ears ? [1, -1].map(ear) : [], v = Float32Array.from(soft ? even3(Float32Array.from(g), soft) : g, x => -x); if (ears) for (let z = 0; z < n[2]; z++) for (let y = 0; y < n[1]; y++) for (let x = 0; x < n[0]; x++) { const i = id(x, y, z); if (g[i] > .03 || g[i] < -.02) continue; const p = P(x, y, z); for (const e of E) { const d = e(p); if (d < .012) v[i] = -smin(-v[i], d, .0035); } } return gridSurface(v, n, lo, cell, -.0008); } };
}
// hair (or a hat) as one closed cap: o: { style, ...its numbers, tail: 'pony' 'bun' 'braid' 'two' }; H: the head's field; cloth: what long hair
// lies on. Where a style says none it dives under the skin within half a centimetre, so its edge is a clean line on the skin and
// never a ragged one. -> { m, f (its field) }
export function hairOf(o, hf, H, cloth, cell = .0050) {
  const f0 = STYLE[o.style], tails = [], cm = hf.s / 100, edge = o.edge ?? (o.style === 'receding' ? .14 : .34), A = (a, b, r0, r1) => tails.push([hf.from(a), hf.from(b), r0 * cm, r1 * cm]);
  if (o.tail === 'pony') { const P = [[0, 4.5, -10.0], [0, 4.6, -13.4], [.5, .5, -15], [1.0, -5, -14.4], [1.4, -11, -13.2], [1.2, -16, -12.6]], r = [1.5, 2.3, 2.9, 2.6, 2.0, .7]; for (let i = 0; i < 5; i++) A(P[i], P[i + 1], r[i], r[i + 1]); }
  if (o.tail === 'bun') { const c = o.high ? [0, 10.5, -6.5] : [0, .5, -11.5]; A(c, add(c, [0, .3, -.6]), 3.5, 3.3); }
  const braid = (x0, z0, n, y0) => { for (let i = 0; i < n; i++) A([x0 + .55 * (i % 2 ? 1 : -1), y0 - 2.1 * i, z0], [x0 - .35 * (i % 2 ? 1 : -1), y0 - 2.1 * i - 1.7, z0 + .2], 1.55 - .05 * i, 1.4 - .05 * i); };
  if (o.tail === 'braid') braid(0, -10.6, 9, -4); if (o.tail === 'two') { braid(7.6, -2.6, 7, -4.5); braid(-7.6, -2.6, 7, -4.5); }
  const lo = [9, 9, 9], hi = [-9, -9, -9], see = (p, r) => { for (let k = 0; k < 3; k++) { lo[k] = min(lo[k], p[k] - r); hi[k] = max(hi[k], p[k] + r); } }; for (const x of [-9, 9]) for (const z of [-11, 10]) for (const y of [-8, 13]) see(hf.from([x, y, z]), .055 * hf.s); for (const t of tails) { see(t[0], t[2] + .01); see(t[1], t[3] + .01); }
  const low = { long: (o.end ?? -30) - 3, veil: -31 }[o.style], C = low && cloth.length ? F.bvh(cloth) : null; if (low) for (const x of [-15, 15]) for (const z of [-15, 13]) see(hf.from([x, low, z]), .01);
  const f = p => {
    const a = hf.to(p), h = f0 ? f0(a, o) : -1, t = (h < .18 ? lerp(-1.3, edge, smooth(0, .18, h)) : max(edge, h)) * cm; let e = H.at(p), d;
    if (C && a[1] < -7) { const c = C.closest(p, .05); if (c) { const q = C.face(c.f), n = [0, 0, 0]; q.v.forEach((v, k) => { for (let i = 0; i < 3; i++) n[i] += q.m.nrm[3 * v + i] * c.w[k]; }); e = min(e, dot(sub(p, c.p), n) < 0 ? -c.d : c.d); } }
    d = e - t; if (C && a[1] < -7) d = max(d, -e - .007); if (o.style === 'veil' && a[2] > -2 && a[1] < -8 && a[1] > -27) d = smin(d, segd(p, hf.from([0, -9.5, 2.2]), hf.from([0, -25, 3.5]), .058 * hf.s, .115 * hf.s) + .006 * sin(a[1] * .9 + a[0] * .5), .02);
    for (const [q0, q1, r0, r1] of tails) d = smin(d, segd(p, q0, q1, r0, r1) - .0016 * sin(60 * a[0] * .02 + a[1] * 1.4), .007);
    return d;
  };
  return { m: mass(f, lo, hi, cell), f, on: C ? p => { const c = hf.to(p)[1] < -7 && C.closest(p, .05); if (!c) return 1; const q = C.face(c.f), n = [0, 0, 0]; q.v.forEach((v, k) => { for (let i = 0; i < 3; i++) n[i] += q.m.nrm[3 * v + i] * c.w[k]; }); return dot(sub(p, c.p), n) < 0 ? -c.d : c.d; } : () => 1 };
}

// ================================================================ things ==
// parts, the numbers the paint goes by: skin, hair, top, legs, shoes, coat, accent, dark, pale, metal, second top, sole
export const PART = { skin: 0, hair: 1, top: 2, legs: 3, shoes: 4, coat: 5, accent: 6, dark: 7, pale: 8, metal: 9, trim: 10, sole: 11, hat: 12, wood: 13, screen: 14 };
// a box with a bevel round every edge; M: its frame (columns x, y, z), c: its middle
export function box(w, h, d, r, c = [0, 0, 0], M = I3, taper = 0) {
  const P = [], I = [], H = [w / 2, h / 2, d / 2]; r = min(r, ...H.map(x => x * .98)); const id = new Map(), vt = (s, ax) => { const k = s.join() + ax; if (!id.has(k)) { id.set(k, P.length / 3); const p = [0, 1, 2].map(q => s[q] * (H[q] - (q === ax ? 0 : r))); if (taper) { const t = 1 - taper * (p[1] / h + .5); p[0] *= t; p[2] *= t; } P.push(...add(c, mv(M, p))); } return id.get(k); };
  for (let ax = 0; ax < 3; ax++) for (const s of [-1, 1]) { const u = (ax + 1) % 3, v = (ax + 2) % 3, q = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => { const e = [0, 0, 0]; e[ax] = s; e[u] = a; e[v] = b; return vt(e, ax); }); if (s > 0) I.push(q[0], q[1], q[2], q[0], q[2], q[3]); else I.push(q[0], q[2], q[1], q[0], q[3], q[2]); }
  for (let ax = 0; ax < 3; ax++) { const u = (ax + 1) % 3, v = (ax + 2) % 3; for (const a of [-1, 1]) for (const b of [-1, 1]) { const e0 = [0, 0, 0], e1 = [0, 0, 0]; e0[ax] = -1; e1[ax] = 1; e0[u] = e1[u] = a; e0[v] = e1[v] = b; const q = [vt(e0, u), vt(e1, u), vt(e1, v), vt(e0, v)]; if (a * b > 0) I.push(q[0], q[2], q[1], q[0], q[3], q[2]); else I.push(q[0], q[1], q[2], q[0], q[2], q[3]); } }
  for (const a of [-1, 1]) for (const b of [-1, 1]) for (const e of [-1, 1]) { const q = [vt([a, b, e], 0), vt([a, b, e], 1), vt([a, b, e], 2)]; if (a * b * e > 0) I.push(...q); else I.push(q[0], q[2], q[1]); }
  return F.mesh(P, I);
}
// a tube of radius r (or a list) along points; flat: a band this many times wider than thick, lying across `up(i)`
export function tube(pts, r, sides = 6, { closed = false, flat = 1, up, caps = true } = {}) {
  const P = [], I = [], n = pts.length; for (let i = 0; i < n; i++) { const a = pts[closed ? (i + n - 1) % n : max(0, i - 1)], b = pts[closed ? (i + 1) % n : min(n - 1, i + 1)], t = norm(sub(b, a)), u0 = up ? up(i) : abs(t[1]) < .9 ? [0, 1, 0] : [1, 0, 0], u = norm(sub(u0, mul(t, dot(u0, t)))), s = cross(t, u), q = Array.isArray(r) ? r[i] : r; for (let k = 0; k < sides; k++) { const w = k / sides * 2 * PI + PI / sides; P.push(...add(pts[i], add(mul(u, q * sin(w)), mul(s, q * flat * cos(w))))); } }
  const m = closed ? n : n - 1; for (let i = 0; i < m; i++) for (let k = 0; k < sides; k++) { const a = i * sides + k, b = i * sides + (k + 1) % sides, c = ((i + 1) % n) * sides + k, d = ((i + 1) % n) * sides + (k + 1) % sides; I.push(a, c, b, b, c, d); }
  if (!closed && caps) for (let k = 1; k < sides - 1; k++) { I.push(0, k, k + 1); const z = (n - 1) * sides; I.push(z, z + k + 1, z + k); }
  return F.mesh(P, I);
}
const lathe = (prof, c, M = I3, sides = 12) => { const P = [], I = [], n = prof.length; for (const [r, y] of prof) for (let k = 0; k < sides; k++) { const a = k / sides * 2 * PI; P.push(...add(c, mv(M, [r * sin(a), y, r * cos(a)]))); } for (let i = 0; i < n - 1; i++) for (let k = 0; k < sides; k++) { const a = i * sides + k, b = i * sides + (k + 1) % sides, e = a + sides, d = b + sides; I.push(a, b, e, b, d, e); } return F.mesh(P, I); };
const ringPts = (c, u, v, r, n) => Array.from({ length: n }, (_, i) => add(c, add(mul(u, r * cos(i / n * 2 * PI)), mul(v, r * sin(i / n * 2 * PI)))));
const ortho = (d, n) => { const z = norm(n), y = norm(sub(d, mul(z, dot(d, z)))); return cols(cross(y, z), y, z); };   // y along d, z along n
// a strap: where a plane through c cuts what is worn, from angle a0 to a1 (0: up, 90: forwards), `off` over it
function strap(bvh, c, n, R, a0, a1, { w = .02, off = .006, steps = 22, thick = .0035, closed = false, ends = [] } = {}) {
  const up = norm(sub(mv(R, [0, 1, 0]), mul(n, dot(mv(R, [0, 1, 0]), n)))), fw0 = cross(n, up), fw = dot(fw0, mv(R, [0, 0, 1])) < 0 ? mul(fw0, -1) : fw0, P = [], N = []; let last = .12;
  for (let i = 0; i <= steps; i++) { const a = lerp(a0, a1, i / steps) * D, d = add(mul(up, cos(a)), mul(fw, sin(a))); let r = 0, o = c; for (let k = 0; k < 6; k++) { const t = bvh.near(add(c, mul(d, r + .002)), d, .4 - r); if (!Number.isFinite(t)) break; r += t + .002; } if (r < .01) r = last; last = r; const w = bvh.closest(add(c, mul(d, r)), .03); let nn = d; if (w) { const F_ = bvh.face(w.f); nn = norm(F_.v.reduce((q, i, j) => add(q, mul(at(F_.m.nrm, i), w.w[j])), [0, 0, 0])); if (dot(nn, d) < 0) nn = d; } P.push(add(add(c, mul(d, r)), mul(nn, off))); N.push(nn); }
  for (let k = 0; k < 2; k++) for (let i = 1; i < P.length - 1; i++) { const m = mul(add(P[i - 1], P[i + 1]), .5); if (dot(sub(m, P[i]), N[i]) > 0) P[i] = mix(P[i], m, .8); }   // (taut: it crosses hollows, never sinks into them)
  const pts = [...(ends[0] ? [ends[0]] : []), ...P, ...(ends[1] ? [ends[1]] : [])], nn = [...(ends[0] ? [N[0]] : []), ...N, ...(ends[1] ? [N[N.length - 1]] : [])];
  return tube(pts, thick, 4, { flat: w / 2 / thick, up: i => nn[i], closed });
}
const THING = {
  phone(c, s) { const h = c.q.hands[s], M = ortho(add(mul(h.f, .55), [0, .75, 0]), h.n); return [[box(.072, .148, .009, .004, add(add(h.at, mul(h.n, .006)), mv(M, [0, .038, 0])), M), 'dark']]; },
  cup(c, s) { const h = c.q.hands[s], k = add(h.at, mul(h.n, .030)); return [[lathe([[0, -.055], [.029, -.055], [.038, .045], [.041, .047], [.041, .056], [.033, .062], [0, .063]], k), 'pale'], [lathe([[.0325, -.03], [.0375, .022]].map(([r, y]) => [r + .0025, y]), k), 'accent']]; },
  mug(c, s) { const h = c.q.hands[s], k = add(h.at, mul(h.n, .034)), side = norm(cross([0, 1, 0], h.n)); return [[lathe([[0, -.045], [.036, -.045], [.040, -.040], [.040, .048], [.036, .048], [.034, .025], [0, .022]], k, I3, 14), 'pale'], [tube(ringPts(add(k, mul(side, -.045)), side, [0, 1, 0], .025, 9), .006, 5, { closed: true }), 'pale']]; },
  laptop(c, s) { const h = c.q.hands[s], ch = c.q.chest.R, fw = norm([mv(ch, [0, 0, 1])[0], 0, mv(ch, [0, 0, 1])[2]]), rt = cross([0, 1, 0], fw), a = 8 * D, up = add(mul([0, 1, 0], cos(a)), mul(fw, -sin(a))), M = cols(rt, up, cross(rt, up)), k = add(add(h.at, mul(up, .012)), add(mul(rt, -.02), mul(fw, -.03))), t = 112 * D, su = add(mul(up, sin(t)), mul(cross(rt, up), -cos(t))), S = cols(rt, su, cross(rt, su)); return [[box(.315, .016, .215, .005, k, M), 'metal'], [box(.27, .002, .10, .001, add(k, mv(M, [0, .009, -.035])), M), 'dark'], [box(.315, .205, .008, .003, add(add(k, mv(M, [0, .008, .105])), mul(su, .10)), S), 'metal'], [box(.295, .185, .002, .001, add(add(k, mv(M, [0, .008, .105])), add(mul(su, .10), mul(cross(rt, su), -.0045))), S), 'screen']]; },
  tablet(c, s) { const h = c.q.hands[s], M = ortho(add(mul(h.f, .4), [0, .8, 0]), h.n); return [[box(.175, .245, .008, .004, add(add(h.at, mul(h.n, .008)), mv(M, [0, .05, 0])), M), 'dark'], [box(.158, .226, .002, .001, add(add(h.at, mul(h.n, .0125)), mv(M, [0, .05, 0])), M), 'screen']]; },
  papers(c, s) { const h = c.q.hands[s], M = ortho(add(mul(h.f, .5), [0, .6, 0]), h.n); return [[box(.21, .297, .012, .003, add(add(h.at, mul(h.n, .010)), mv(M, [0, .05, 0])), M), 'pale']]; },
  stick(c, s) { const h = c.q.hands[s], t = add(h.at, mul(h.n, .012)), foot = c.stick || [t[0] + .02 * (s === 'L' ? 1 : -1), 0, t[2] + .05]; return [[tube([foot, mix(foot, t, .5), add(t, [0, .012, 0])], [.008, .0095, .011], 7), 'wood'], [tube([add(t, add(mul(h.f, -.045), [0, .016, 0])), add(t, [0, .022, 0]), add(t, add(mul(h.f, .06), [0, .014, 0]))], [.012, .014, .010], 7), 'wood'], [tube([foot, add(foot, [0, .035, 0])], .0125, 7), 'dark']]; },
  // a bag held in the hand
  tote(c, s) { const h = c.q.hands[s], b = add(h.at, [0, -.36, 0]), w = h.f, x = norm([w[0], 0, w[2] || .01]), M = ortho([0, 1, 0], cross(x, [0, 1, 0])); return [[soft(b, M, [.17, .15, .055], c.r), 'accent'], ...[-1, 1].map(k => [tube([add(b, mv(M, [-.085, .13, .045 * k])), add(b, mv(M, [-.06, .26, .035 * k])), add(h.at, add([0, .004, 0], mv(M, [-.018, 0, .012 * k]))), add(h.at, add([0, .004, 0], mv(M, [.018, 0, .012 * k]))), add(b, mv(M, [.06, .26, .035 * k])), add(b, mv(M, [.085, .13, .045 * k]))], .0045, 5), 'accent'])]; },
  // a bag at the hip on a strap over the other shoulder (cross) or the same one
  bag(c, s, o = {}) {
    const g = s === 'L' ? 1 : -1, R = c.q.chest.R, sh = add(c.q.chest.at, mv(R, [(o.cross === false ? g * .125 : -g * .085) * c.k, .02, 0])), hp = add(c.q.hip.at, mv(c.q.hip.R, [g * .165 * c.k, .10 * c.k, -.01])), mid = mix(sh, hp, .5), n = norm(cross(sub(sh, hp), mv(R, [0, 0, 1]))), a = o.cross === false ? 0 : 0, B = mix(sh, hp, .52);
    const st = strap(c.worn(), B, n, c.q.chest.R, -165, 165, { w: .028, off: .011, steps: 19, closed: false }); const ends = [0, 1].map(e => { const i = e ? st.pos.length / 3 - 4 : 0; return mul([0, 1, 2, 3].reduce((q, j) => add(q, at(st.pos, i + j)), [0, 0, 0]), .25); });
    const out = norm([hp[0] - c.q.hip.at[0], 0, hp[2] - c.q.hip.at[2]]), M = ortho([0, 1, 0], out), t = c.worn().near(add(hp, mul(out, .35)), mul(out, -1), .5), w = Number.isFinite(t) ? add(hp, mul(out, .35 - t)) : hp, sz = o.size || [.15, .12, .045], bc = add(w, add(mul(out, sz[2] * .75), [0, -.10, 0]));
    const top = [-1, 1].map(e => add(bc, mv(M, [e * sz[0] * .85, sz[1] * .8, 0]))), near = ends.map(e => (len(sub(e, top[0])) < len(sub(e, top[1])) ? top[0] : top[1])); if (near[0] === near[1]) near[1] = near[0] === top[0] ? top[1] : top[0];
    return [[soft(bc, M, sz, c.r), 'accent'], [st, 'accent'], ...ends.map((e, i) => [tube([e, near[i]], .0035, 4, { flat: 4, up: () => out }), 'accent'])];
  },
  backpack(c, s, o = {}) {
    const R = c.q.chest.R, k = c.k, sz = (o.size || [.145, .215, .085]).map(x => x * k), m = add(c.q.chest.at, mv(R, [0, -.17 * k, 0])), bk = mv(R, [0, 0, -1]); let t = 0; for (const y of [-.02, -.1, -.18, -.28]) { const a = add(c.q.chest.at, mv(R, [0, y * k, 0])), h = c.worn().near(add(a, mul(bk, .5)), mul(bk, -1), .5); if (Number.isFinite(h)) t = max(t, .5 - h - (y < -.2 ? .02 : 0)); }
    const M = cols(mv(R, [1, 0, 0]), mv(R, [0, 1, 0]), mv(R, [0, 0, 1])), b = add(m, mul(bk, t + sz[2] * .86)); const out = [[soft(b, M, sz, c.r, .55), 'accent'], [soft(add(b, add(mul(bk, sz[2] * .82), mv(R, [0, -.35 * sz[1], 0]))), M, [sz[0] * .75, sz[1] * .42, sz[2] * .42], c.r, .5), 'accent']];
    for (const g of [1, -1]) { const q = add(c.q.chest.at, mv(R, [g * .098 * k, -.06 * k, 0])); out.push([strap(c.worn(), q, mv(R, [1, 0, 0]), R, -52, 150, { w: .042 * k, steps: 14, thick: .006, off: .010 }), 'accent']); }
    return out;
  },
  wheelchair(c) {
    const y = c.seat, out = [], T = (p, r = .011, n = 6) => out.push([tube(p, r, n), 'metal']);
    for (const g of [1, -1]) {
      const x = .285 * g, w = [x + .012 * g, .305, -.10], u = [0, 0, 1], v = [.05 * g, 1, 0], hub = w; out.push([tube(ringPts(w, u, norm([-.05 * g, 1, 0]), .292, 26), .0125, 6, { closed: true }), 'dark'], [tube(ringPts(add(w, [.028 * g, 0, 0]), u, norm([-.05 * g, 1, 0]), .262, 22), .0065, 4, { closed: true }), 'metal'], [tube([add(w, [-.022 * g, 0, 0]), add(w, [.03 * g, 0, 0])], .024, 8), 'metal']);
      for (let i = 0; i < 9; i++) { const a = i / 9 * 2 * PI + .2, d = add(mul(u, cos(a)), mul(norm([-.05 * g, 1, 0]), sin(a))), a2 = a + .35, d2 = add(mul(u, cos(a2)), mul(norm([-.05 * g, 1, 0]), sin(a2))); out.push([tube([add(w, mul(d, .02)), add(w, mul(d2, .286))], .0022, 3, { caps: false }), 'metal']); }
      const f = .225 * g; T([[f, y + .40, -.27], [f, y + .02, -.21], [f, y - .02, -.16]]); T([[f, y + .40, -.27], [f, y + .405, -.33]], .012); T([[f, y - .02, -.20], [f, y - .02, .20], [f * .92, y - .07, .27], [f * .8, .13, .40], [f * .8, .085, .44]]); T([[f, y - .02, .12], [f, .17, .17]]); T([[f, y - .02, -.10], [f + .03 * g, .305, -.10]], .013);
      out.push([tube(ringPts([f + .01 * g, .075, .20], u, [0, 1, 0], .062, 14), .013, 6, { closed: true }), 'dark'], [tube([[f - .01 * g, .075, .20], [f + .03 * g, .075, .20]], .012, 6), 'metal'], [box(.13, .012, .10, .005, [f * .48, .085, .46], rot([1, 0, 0], -.12)), 'dark'], [box(.035, .025, .26, .010, [f, y + .20, -.06]), 'dark']); T([[f, y + .19, -.17], [f, y + .19, .06], [f, y - .02, .10]], .009);
    }
    out.push([box(.43, .035, .42, .015, [0, y - .012, -.01]), 'dark'], [box(.42, .36, .02, .008, [0, y + .21, -.24], rot([1, 0, 0], -.15)), 'dark']); return out;
  },
  hood(c) { const N = c.q.bone('neck01'), R = c.q.chest.R, k = c.k, f = p => { const a = mul(mv(tr(R), sub(p, N)), 100 / k), t = atan2(a[0], -a[2] - 1.0), r = hypot(a[0], (a[2] + 1.0) * 1.08), b = smooth(2.6, .2, abs(t)), y0 = lerp(-3.2, 1.2, b), rr = lerp(1.0, 3.4, b * b); return .01 * k * (hypot(r - lerp(6.9, 8.6, b), (a[1] - y0) * lerp(1, .62, b)) - rr * (.9 + .25 * noise(t * 2.5 + 5, a[1] * .3, 4)) + (abs(t) > 2.75 ? 3 : 0)); }; const lo = add(N, [-.19 * k, -.12 * k, -.19 * k]), hi = add(N, [.19 * k, .13 * k, .16 * k]); return [[mass(f, lo, hi, .009), 'coat']]; },
  scarf(c) { const N = c.q.bone('neck02'), R = c.q.chest.R, k = c.k, f = p => { const a = mul(mv(tr(R), sub(p, N)), 100 / k), t = atan2(a[0], a[2]), y = a[1] + 1.2 - 1.6 * cos(t) * -1; const l1 = hypot(hypot(a[0], a[2] * .95) - 7.0, (y - .9 - .8 * sin(t)) * .9) - 2.2 - .7 * (noise(t * 4, a[1] * .7, 1) - .5), l2 = hypot(hypot(a[0], a[2] * .95) - 7.6, (y + 2.0 + .9 * sin(t + 1)) * .9) - 2.2 - .7 * (noise(t * 4, a[1] * .7, 2) - .5); return .01 * k * smin(l1, l2, .6); }; const lo = add(N, [-.13 * k, -.12 * k, -.13 * k]), hi = add(N, [.13 * k, .08 * k, .14 * k]); return [[mass(f, lo, hi, .008), 'accent']]; },
  peak(c) { const h = c.hf, P = [], n = 9; const A = []; for (let i = 0; i <= n; i++) { const a = lerp(-62, 62, i / n) * D; A.push([sin(a) * 7.8, 5.0 - 1.2 * sin(a) ** 2 * .6, 8.9 * cos(a) + .6]); } const pts = []; for (const [r, dy] of [[0, .55], [.6, .35], [1, -.55], [1, -.95], [.5, -.35], [0, .05]]) pts.push(A.map(([x, y, z], i) => h.from([x * (1 + .05 * r), y + dy, z + r * 5.2 * sin(PI * clamp(i / n)) ** .5]))); const Q = pts.flat(2), I = []; for (let r = 0; r < 5; r++) for (let i = 0; i < n; i++) { const a = r * (n + 1) + i, b = a + n + 1; I.push(a, b, a + 1, a + 1, b, b + 1); } return [[F.mesh(Q, I), 'hat']]; },
};
// a soft bag: a box that has been carried: rounded, a little sunken, not quite even
function soft(c, M, h, r, e = .6) { const s = r() * 50, H = max(...h) * 1.18, f = p => { const a = p, q = [a[0] / h[0], a[1] / h[1], a[2] / h[2]], n = noise(a[0] * 16 + s, a[1] * 13, a[2] * 16); return (Math.pow(Math.pow(abs(q[0] * (1 + .06 * q[1])), 6 * e + 1) + Math.pow(abs(q[1]), 6 * e + 1) + Math.pow(abs(q[2] * (1.12 + .35 * q[1])), 2.4), .3) - 1 + .10 * (n - .5)) * min(...h) * .8; }; const m = mass(f, [-H, -H, -H].map((x, i) => -h[i] * 1.2 - .01), h.map(x => x * 1.2 + .01), max(.008, max(...h) / 18)); for (let i = 0; i < m.pos.length / 3; i++) put(m.pos, i, add(c, mv(M, at(m.pos, i)))); F.normals(m); return m; }

// a face without a likeness: the head's front as one smooth sheet, a distance from the head's axis for every direction and height.
// Eyes and lips are closed over; brow, nose, cheek, lips and chin stay as they are. -> { m, under(X, i): is this point beneath it }
function face(head, hf, mo) {
  const B = F.bvh([head]), nu = 73, nv_ = 81, A = 76 * D, hi = 7.6, low = a => lerp(-9.7, -5.2, smooth(14 * D, 74 * D, abs(a))) * abs(mo[1]) / 6.6, ang = i => lerp(-A, A, i / (nu - 1)), hy = (i, j) => lerp(low(ang(i)), hi, j / (nv_ - 1)), g = new Float64Array(nu * nv_), bad = new Uint8Array(nu * nv_);
  for (let j = 0; j < nv_; j++) for (let i = 0; i < nu; i++) { const a = ang(i), y = hy(i, j), o = hf.from([18 * sin(a), y, 18 * cos(a)]), e = hf.from([0, y, 0]), l = len(sub(e, o)), t = B.near(o, mul(sub(e, o), 1 / l), l); const r = Number.isFinite(t) && t < l ? 18 * (1 - t / l) : 0, k = j * nu + i, x = r * sin(a); g[k] = r; bad[k] = r < 5 || hypot((abs(x) - 3.15) / 2.0, (y + .05) / 1.15) < 1 || (abs(x) < 3.0 && abs(y - mo[1]) < .34) ? 1 : 0; }
  // (a dip of more than a few millimetres is a hole: a nostril, a lid's gap)
  { const c = g.slice(), w = 3; for (let j = 0; j < nv_; j++) for (let i = 0; i < nu; i++) { const l = []; for (let b = -w; b <= w; b++) for (let a = -w; a <= w; a++) { const x = i + a, y = j + b; if (x >= 0 && y >= 0 && x < nu && y < nv_) l.push(c[y * nu + x]); } l.sort((x, y) => x - y); if (c[j * nu + i] < l[floor(l.length * .5)] - .45) bad[j * nu + i] = 1; } }
  let good = 0, n = 0; for (let k = 0; k < g.length; k++) if (!bad[k]) { good += g[k]; n++; } for (let k = 0; k < g.length; k++) if (bad[k]) g[k] = good / n;
  const pass = (w, only) => { const c = g.slice(); for (let j = 0; j < nv_; j++) for (let i = 0; i < nu; i++) { const k = j * nu + i; if (only && !bad[k]) continue; const a = c[k - (i > 0 ? 1 : 0)], b = c[k + (i < nu - 1 ? 1 : 0)], d = c[k - (j > 0 ? nu : 0)], e = c[k + (j < nv_ - 1 ? nu : 0)]; if (!only && (i === 0 || j === 0 || i === nu - 1 || j === nv_ - 1)) continue; g[k] = lerp(c[k], (a + b + d + e) / 4, w); } };
  for (let it = 0; it < 500; it++) pass(1, true); for (let it = 0; it < 5; it++) pass(.6, false);
  const P = new Float64Array(3 * nu * nv_), I = []; for (let j = 0; j < nv_; j++) for (let i = 0; i < nu; i++) { const k = j * nu + i, a = ang(i), y = hy(i, j), x = g[k] * sin(a); let r = g[k] + .20 * G2(hypot((abs(x) - 3.15) * .8, y + .15), .95) - .13 * G2(hypot((abs(x) - 3.1) * .55, (y - .95) * 1.4), .75) - .07 * G2(y - mo[1], .22) * smooth(2.7, 1.8, abs(x)); put(P, k, hf.from([r * sin(a), y, r * cos(a)])); if (i && j) { const p0 = k - nu - 1, p1 = k - nu, p2 = k - 1; I.push(p0, p1, p2, p1, k, p2); } }
  const m = F.mesh(P, I); { const v = 3 * (nu * 40 + 36), o = sub(at(m.pos, v / 3), hf.from([0, 0, 0])); if (dot(at(m.nrm, v / 3), o) < 0) { for (let i = 0; i < I.length; i += 3) [I[i + 1], I[i + 2]] = [I[i + 2], I[i + 1]]; return { m: F.mesh(P, I), under }; } }
  function under(X, i) { const e = hf.to(at(X, i)), a = atan2(e[0], e[2]), r = hypot(e[0], e[2]); if (abs(a) > A * .95 || e[2] < 1.5) return false; const l = low(a), t = (e[1] - l) / (hi - l); if (t < .035 || t > .965) return false; const u = clamp((a / A + 1) / 2 * (nu - 1), 0, nu - 1), k = round(t * (nv_ - 1)) * nu + round(u); return r < g[k] + .5; }
  return { m, under };
}

// ================================================================ somebody ==
// spec: { who, tall (metres), pose, wear: [[what, part, { down, flare, .. over WEAR's }], ..], shoes, hair: { style, .. }, hat, carry: [[thing, side, o], ..] }
// -> { parts: [{ m (mesh, metres, feet on 0), part, name }], q (the pose), chest (where a light in them stands), tall }
export function person(S, seed = 1) {
  const r = rng(seed * 7919 + 13), who = S.who, vd = morph(who), bodyF = base().g.body, bi = [...new Set(bodyF.flat())]; let lo = 9e9, hi = -9e9; for (const i of bi) { lo = min(lo, vd[3 * i + 1]); hi = max(hi, vd[3 * i + 1]); }
  const s = (S.tall || (hi - lo) * .1) / (hi - lo), v = new Float64Array(vd.length); for (let i = 0; i < v.length; i++) v[i] = i % 3 === 1 ? (vd[i] - lo) * s : vd[i] * s;
  const g = base().g, C = n => mean(v, [...new Set(g[n].flat())]), eL = C('helper-l-eye'), eR = C('helper-r-eye'), hs = len(sub(eL, eR)) / .062, mo = mul(add(C('helper-upper-teeth'), C('helper-lower-teeth')), .5), nb = new Map(); for (const f of bodyF) for (let k = 0; k < 4; k++) { const a = f[k], b = f[(k + 1) % 4]; if (v[3 * a + 1] < eL[1] - .16 * hs) continue; for (const [p, q] of [[a, b], [b, a]]) { const l = nb.get(p); if (l) l.add(q); else nb.set(p, new Set([q])); } }
  const bald = v.slice(); { const ear = new Map(); for (const i of nb.keys()) { const p = at(v, i); ear.set(i, smooth(.058, .066, abs(p[0]) / hs) * smooth(.05, .03, abs(p[1] - eL[1] + .02 * hs) / hs)); } for (let it = 0; it < 90; it++) for (const [i, l] of nb) { const w = ear.get(i); if (w < .05) continue; const o = [0, 0, 0]; for (const j of l) for (let k = 0; k < 3; k++) o[k] += bald[3 * j + k] / l.size; put(bald, i, mix(at(bald, i), o, w * .8)); } }
  { const nn = new Map(), bl = ['L', 'R'].map(e => mean(v, rig().tail[rig().id['breast.' + e]])); for (const f of bodyF) for (let k = 0; k < 4; k++) for (const [a, b] of [[f[k], f[(k + 1) % 4]], [f[(k + 1) % 4], f[k]]]) { if (min(...bl.map(c => len(sub(at(v, a), c)))) > .055 * s * 10) continue; const l = nn.get(a); if (l) l.add(b); else nn.set(a, new Set([b])); } for (let it = 0; it < 14; it++) for (const [i, l] of nn) { const o = [0, 0, 0]; for (const j of l) for (let k = 0; k < 3; k++) o[k] += v[3 * j + k] / l.size; put(v, i, mix(at(v, i), o, .5)); } }
  // ---- the pose; a hand is kept off a body wider than the pose was made for
  const W = rig().w, R0 = rig(), trunk = new Set(R0.names.map((n, i) => (/^(spine|pelvis|root|breast|upperleg)/.test(n) ? i : -1)).filter(i => i >= 0)), isTrunk = i => W[i].some(([b, w]) => trunk.has(b) && w > .5), P = JSON.parse(JSON.stringify(S.pose)); for (const e of ['L', 'R']) if (typeof P.arm[e] === 'string') P.arm[e] = JSON.parse(JSON.stringify(ARM[P.arm[e]])); if (P.foot.flat) for (const e of ['L', 'R']) { P.foot[e][0] *= s * 10 * (hi - lo) / 17 / 1; }
  let q = posed(v, P); const tr_ = bi.filter(isTrunk), trunkOf = q => { const pos = new Float64Array(3 * tr_.length); const X = skin(Float64Array.from(tr_.flatMap(i => at(v, i))), tr_.map(i => W[i]), q); pos.set(X); return pos; };
  if (['L', 'R'].some(e => P.arm[e].h && !P.arm[e].inside && !P.arm[e].world)) { const full = asMesh(v, bodyF); for (let it = 0; it < 4; it++) {
    const X = skin(v, W, q), bm = F.mesh(X, full.idx), T = new Uint8Array(X.length / 3); for (const i of tr_) T[i] = 1; const H = bumper([{ pos: bm.pos, nrm: bm.nrm, off: T.map(x => 1 - x) }], .05); let moved = 0;
    for (const e of ['L', 'R']) { const A = P.arm[e]; if (!A.h || A.inside || A.world) continue; const h = q.hands[e]; let worst = 0, n = null; for (const [p, need] of [[h.at, .052], [h.wrist, .062], [mix(h.wrist, h.elbow, .5), .06], [add(h.at, mul(h.f, .06)), .045]]) { const i = H.near(...p, 3); if (i < 0) continue; const nn = at(H.N, i), d = dot(sub(p, at(H.P, i)), nn), miss = (need + (A.off || 0)) * s * 10 - d; if (miss > worst) { worst = miss; n = nn; } } if (n) { const a = mv(tr(q.chest.R), n), o = 1 / .95; A.h = add(A.h, mul([a[0] * (e === 'L' ? 1 : -1), a[1] * .3, a[2]], worst * o)); moved = max(moved, worst); } }
    if (moved < .003) break; q = posed(v, P); } }
  const X = skin(v, W, q), body = F.mesh(X, triangles(bodyF)), k = s * 10 * (S.k || 1), inHand = new Uint8Array(W.length); { const H = new Set(R0.names.map((n, i) => (/^(wrist|finger|metacarpal)/.test(n) ? i : -1)).filter(i => i >= 0)); for (const i of bi) if (W[i].some(([b, w]) => H.has(b) && w > .4)) inHand[i] = 1; }
  const used = new Uint8Array(W.length); for (const i of bi) used[i] = 1; const deep = S.paint ? ['L', 'R'].filter(e => P.arm[e].inside) : [], sideOf = i => (X[3 * i] - q.chest.at[0]) * q.chest.R[0] + (X[3 * i + 2] - q.chest.at[2]) * q.chest.R[6] > 0 ? 'L' : 'R', off = used.map((u, i) => (!u || (inHand[i] && !deep.includes(sideOf(i))) ? 1 : 0)), parts = [], worn = [{ pos: body.pos, nrm: body.nrm, off }];
  // ---- the clothes, from the skin outwards, each laid over what is there
  const cloth = [], cells = new Map(), key = (a, b, c_) => (a + 512) + 1024 * ((b + 512) + 1024 * (c_ + 512)), cs = .03; for (const i of bi) { if (off[i] && !inHand[i]) continue; const kk = key(floor(v[3 * i] / cs), floor(v[3 * i + 1] / cs), floor(v[3 * i + 2] / cs)), l = cells.get(kk); if (l) l.push(i); else cells.set(kk, [i]); }
  const rest = { v, W, X, near(p, n) { const f = p.map(x => floor(x / cs)), l = []; for (let q = 1; q < 3; q++) { l.length = 0; for (let a = -q; a <= q; a++) for (let b = -q; b <= q; b++) for (let d = -q; d <= q; d++) for (const i of cells.get(key(f[0] + a, f[1] + b, f[2] + d)) || []) { const x = v[3 * i] - p[0], y = v[3 * i + 1] - p[1], z = v[3 * i + 2] - p[2], e = x * x + y * y + z * z; if (l.length === n && e >= l[n - 1][0]) continue; let k = l.length < n ? l.length : n - 1; while (k > 0 && l[k - 1][0] > e) { l[k] = l[k - 1]; k--; } l[k] = [e, i]; } if (l.length === n) break; } for (const e of l) e[0] = sqrt(e[0]); return l; } };
  for (const [what, part, o = {}] of S.wear || []) {
    const [as, pick, d] = WEAR[what], A = asset(CL(as)); let G = piece(A, bound(A, v), pick); const O = { ...d, ...o };
    G = plain(G, v, bodyF, O.plain);
    if (O.cut) { const keep = G.g.filter(f => f.some(i => G.P[3 * i + 1] > O.cut * s * 10)), m = new Map(); for (const f of keep) for (const i of f) if (!m.has(i)) m.set(i, m.size); const ii = [...m.keys()]; G = { P: Float64Array.from(ii.flatMap(i => at(G.P, i))), W: ii.map(i => G.W[i]), free: new Float32Array(ii.length), g: keep.map(f => f.map(i => m.get(i))) }; }
    if (O.down) G = letDown(G, v, { down: O.down * k, flare: O.flare ?? .35, back: O.back || 0 }); if ((O.fine ?? 1) && G.g.length < 5200) G = finer(G);
    const pos = drape(G, q, bumper(worn), { ...O, rest, gap: O.gap * min(1.1, k) }), m = asMesh(pos, G.g); cloth.push(m); worn.push({ pos: m.pos, nrm: m.nrm }); parts.push({ m, rest: Float32Array.from(G.P), rim: rims(m, G.g), part, name: what, cloth: true });
  }
  if (S.shoes) { const A = asset(CL(S.shoes)), B = bound(A, v), G = piece(A, B, Array.from({ length: 40 }, (_, i) => i)); if (!S.wear.some(w => /shorts|skirt/.test(w[0]))) { const c = [[0, 0, 0, 0], [0, 0, 0, 0]]; for (let i = 0; i < G.P.length; i += 3) if (G.P[i + 1] > .085 * k) { const e = c[G.P[i] > 0 ? 0 : 1]; e[0] += G.P[i]; e[1] += G.P[i + 2]; e[2]++; } for (let i = 0; i < G.P.length; i += 3) if (G.P[i + 1] > .085 * k) { const e = c[G.P[i] > 0 ? 0 : 1], t = .30 * smooth(.085 * k, .12 * k, G.P[i + 1]); G.P[i] = lerp(G.P[i], e[0] / e[2], t); G.P[i + 2] = lerp(G.P[i + 2], e[1] / e[2], t); } } parts.push({ m: asMesh(skin(G.P, G.W, q), G.g), part: 'shoes', name: 'shoes' }); }
  const c = { q, k, r, v, S, seat: S.seat, hf: null, worn: once(() => F.bvh([F.mesh(body.pos, bodyTris(bodyF, i => !off[i])), ...cloth])).bind(null, 0), stick: P.stick, y0hand: (q.hands.L.at[1] + q.hands.R.at[1]) / 2, zhand: (q.hands.L.at[2] + q.hands.R.at[2]) / 2 }; c.hf = headFrame(v, q);
  const fc = face(F.mesh(X, bodyTris(bodyF, i => nb.has(i))), c.hf, c.hf.cm(mo)), bf = skin(bald, W, q), open_ = (I, P) => I.filter((i, n, T) => { const f = n - n % 3; return !(fc.under(P, T[f]) && fc.under(P, T[f + 1]) && fc.under(P, T[f + 2])); });
  const H = headField(F.bvh([F.mesh(bf, open_(bodyTris(bodyF, i => X[3 * i + 1] > q.chest.at[1] - .34 * k && !inHand[i]), X)), fc.m]), c.hf), tops = [], less = (m, hid) => { const n = m.pos.length / 3, o = new Uint8Array(n); for (let i = 0; i < n; i++) o[i] = hid(at(m.pos, i)) ? 1 : 0; return F.picked(m, m.idx.filter((v, j) => { const f = j - j % 3; return !(o[m.idx[f]] && o[m.idx[f + 1]] && o[m.idx[f + 2]]); })); };
  const grow = (o, part) => { const g = hairOf(o, c.hf, H, cloth); tops.push(g.f); parts.push({ m: g.m, part, name: part, on: g.on }); }; if (S.hair) grow(S.hair, 'hair');
  if (S.hat) grow(S.hat, 'hat');
  for (const p of parts) if (p.name === 'hair' || p.name === 'beard' || p.name === 'hat') { const hat = p.name === 'hair' && S.hat ? tops[tops.length - 1] : null; p.m = less(p.m, a => H.at(a) < -.0042 * c.hf.s || (p.on && p.on(a) < -.004) || (hat && hat(a) < -.004)); p.under = Float32Array.from({ length: p.m.pos.length / 3 }, (_, i) => H.at(at(p.m.pos, i))); }
  if (S.fedora) { const A = asset('clothes/fedora01/fedora01.mhclo'), B = bound(A, v), G = piece(A, B, [0]); parts.push({ m: asMesh(skin(G.P, G.W, q), G.g), part: 'hat', name: 'hat' }); }
  for (const [what, side, o] of S.carry || []) for (const [m, part] of THING[what](c, side, o)) parts.push({ m, part, name: what, thing: true });
  // the skin: the head and the neck from their field, the hands as mittens, the rest the body's own, each running a finger's breadth into the next
  const inShoe = i => S.shoes && v[3 * i + 1] < .088 * k && W[i].some(([b, w]) => w > .3 && /^(foot|toe)/.test(R0.names[b])), nk = q.bone('neck01'), hs_ = c.hf.s, L3 = [c.hf.from([0, 4, 0]), nk, add(nk, mv(q.chest.R, [0, -.08 * k, .03 * k]))], near = p => min(segd(p, L3[0], L3[1], 0, 0), segd(p, L3[1], L3[2], 0, 0)), ears = !(S.hat && S.hat.style === 'veil') && !(S.hair && /bob|long/.test(S.hair.style));
  const hw = S.paint ? W.map((l, i) => (inHand[i] || l.reduce((s, [b, w]) => s + (/^(wrist|finger|metacarpal)/.test(R0.names[b]) ? w : 0), 0) > .5 ? 1 : 0)) : inHand, heads = [0, 4].map(soft => { const m = less(less(H.skin(ears, soft), a => near(a) > .134 * hs_ && c.hf.to(a)[1] < -13), a => tops.some(f => f(a) < -.0066)); return { m, part: 'skin', name: 'head', under: Float32Array.from({ length: m.pos.length / 3 }, (_, i) => Math.min(9, ...tops.map(f => f(at(m.pos, i))))) }; }); parts.unshift({ m: F.mesh(body.pos, triangles(bodyF.filter(f => !f.every(inShoe) && !f.every(i => hw[i]) && !f.every(i => near(at(X, i)) < .122 * hs_ || c.hf.to(at(X, i))[1] > -14)))), part: 'skin', name: 'skin' }, ...['L', 'R'].filter(e => !deep.includes(e)).map(e => ({ m: mitten(X, W, bodyF, e, q, S.fingers), part: 'skin', name: 'hand' })), { ...heads[0], coarse: heads[1] });
  // ---- down to the ground: the lowest of the shoes (or wheels) stands on 0
  let y0 = 9; for (const p of parts) if (p.name === 'shoes' || p.name === 'wheelchair' || p.name === 'stick') for (let i = 1; i < p.m.pos.length; i += 3) y0 = min(y0, p.m.pos[i]); if (y0 > 8) y0 = 0; for (const p of parts.flatMap(p => [p, p.coarse]).filter(Boolean)) for (let i = 1; i < p.m.pos.length; i += 3) p.m.pos[i] -= y0;
  const down = [0, -y0, 0]; return { parts, body: F.mesh(Float32Array.from(X, (v, i) => v - (i % 3 === 1 ? y0 : 0)), body.idx), q, y0, chest: add(add(q.chest.at, mv(q.chest.R, [0, -.13 * k, .10 * k])), down), hf: c.hf, k, hands: Object.fromEntries(['L', 'R'].map(e => [e, add(q.hands[e].at, down)])) };
}
const bodyTris = (g, ok) => triangles(g.filter(f => f.every(ok)));
THING.stool = c => { const y = c.seat, o = [[lathe([[0, y - .035], [.15, y - .035], [.175, y - .02], [.178, y], [.165, y + .012], [0, y + .008]], [0, 0, -.02], I3, 20), 'wood']]; for (let i = 0; i < 4; i++) { const a = PI / 4 + i * PI / 2; o.push([tube([[.11 * sin(a), y - .03, -.02 + .11 * cos(a)], [.19 * sin(a), 0, -.02 + .19 * cos(a)]], [.013, .011], 7), 'metal']); } o.push([tube(ringPts([0, y * .42, -.02], [1, 0, 0], [0, 0, 1], .158, 16), .008, 5, { closed: true }), 'metal']); return o; };
THING.notebook = (c, s) => { const h = c.q.hands[s], M = ortho(add(h.f, [0, .05, 0]), [0, 1, .2]); return [[box(.15, .21, .016, .004, add(h.at, [.05 * (s === 'L' ? -1 : 1), .012, .04]), M), 'accent']]; };
// a pushchair before whoever holds its bar: seat, hood, frame, four wheels, a blanket
THING.pushchair = c => {
  const hy = c.y0hand, z0 = c.zhand, out = [], T = (p, r = .011, n = 6) => out.push([tube(p, r, n), 'metal']);
  for (const g of [1, -1]) { const x = .22 * g; T([[x, hy, z0], [x, hy - .06, z0 + .06], [x, .62, z0 + .28], [x, .28, z0 + .66], [x * .9, .10, z0 + .80]]); T([[x, .62, z0 + .28], [x, .36, z0 + .20], [x, .13, z0 + .14]]); T([[x, .36, z0 + .20], [x, .38, z0 + .56]]);
    for (const [zz, r] of [[z0 + .14, .125], [z0 + .82, .09]]) { const w = [x + .03 * g, r, zz]; out.push([tube(ringPts(w, [0, 0, 1], [0, 1, 0], r - .016, 18), .016, 6, { closed: true }), 'dark'], [tube([add(w, [-.018, 0, 0]), add(w, [.018, 0, 0])], .03, 8), 'metal'], ...[0, 1, 2].map(i => [tube([sub(w, [0, (r - .02) * sin(i * PI / 3), (r - .02) * cos(i * PI / 3)]), add(w, [0, (r - .02) * sin(i * PI / 3), (r - .02) * cos(i * PI / 3)])], .005, 4), 'metal'])); } }
  T([[.22, hy, z0], [-.22, hy, z0]], .015, 8);
  const f = p => { const q = [p[0], p[1] - .60, p[2] - (z0 + .46)], tub = max(ell(q, [0, 0, 0], [.21, .23, .36]), q[1] - .02 - .25 * q[2] * -1), hood = max(ell(q, [0, .10, -.12], [.215, .30, .30]), -(q[1] + q[2] * .9 + .02)), inner = ell(q, [0, .12, .02], [.185, .22, .30]); return max(min(tub, hood), -inner) - .004 * sin(q[2] * 40 + q[1] * 20); };
  out.push([mass(f, [-.25, .30, z0 + .05], [.25, 1.08, z0 + .88], .014), 'accent']); out.push([mass(p => { const q = [p[0], p[1] - .60, p[2] - (z0 + .50)]; return ell(q, [0, -.02, .06], [.17, .085, .24]) - .012 * noise(q[0] * 18, q[1] * 12, q[2] * 18); }, [-.2, .45, z0 + .25], [.2, .75, z0 + .85], .014), 'pale']);
  return out;
};

// ================================================================ the people ==
const stand = (w, o = {}) => { const g = w === 'L' ? 1 : -1, a = w === 'L' ? 'L' : 'R', b = w === 'L' ? 'R' : 'L', wide = o.wide || 1; return { foot: { [a]: [.078 * g * wide, -.02, o.out ?? 12], [b]: [-.115 * g * wide, o.step ?? .09, (o.out ?? 12) + 12] }, hip: { x: .046 * g, z: .01, roll: 3.8 * g, turn: -5 * g, tip: o.tip || 0 }, spine: [o.bow ?? 3, -4 * g + (o.side || 0), o.twist || 0], neck: o.neck || [3, 0, 8 * g], knee: [8, 8], arm: o.arm }; };
const stride = (f, o = {}) => { const g = f === 'L' ? 1 : -1, b = f === 'L' ? 'R' : 'L', k = o.k ?? 1; return { foot: { [f]: [.055 * g, .33 * k, 5, -16 * k], [b]: [-.055 * g, -.35 * k, 7, 36 * k] }, hip: { x: 0, z: .02, turn: -7 * g * k, tip: 2 }, spine: [o.bow ?? 3, 0, 11 * g * k], neck: o.neck || [1, 0, -4 * g], knee: [3, 3], arm: o.arm || { [f]: 'back', [b]: 'fore' } }; };
const AF = [1, 0, 0], AS = [0, 1, 0], CA = [0, 0, 1], MI = [.4, .2, .4];
// (whoever walks is made with their arms well off their sides, or the coat under them is not there when they swing; sets/crowd.js brings them in again)
const SWING = { L: { u: [.40, -1, .02], bend: 15, curl: .45 }, R: { u: [.40, -1, .02], bend: 15, curl: .45 } };
export const PEOPLE = {
  her: { who: { sex: .03, age: 34, kin: [.1, .1, .8], weight: .5 }, tall: 1.67, pose: stand('L', { arm: { L: 'hang', R: 'strap' }, neck: [2, 2, 12] }), wear: [['slim', 'legs'], ['ftee', 'trim'], ['parka', 'coat']], shoes: 'shoes01', hair: { style: 'bob' }, carry: [['bag', 'L', { cross: true }]] },
  walker: { who: { sex: 1, age: 41, weight: .55 }, tall: 1.81, pose: stride('L', { arm: SWING }), wear: [['trousers', 'legs'], ['shirt', 'trim'], ['parka', 'coat']], shoes: 'shoes01', hair: { style: 'short' }, beard: .55 },
  coat: { who: { sex: 0, age: 29, kin: AF }, tall: 1.71, pose: stand('R', { arm: { L: 'hang', R: 'bag' }, neck: [3, 0, -12] }), wear: [['slim', 'legs'], ['sweater', 'coat', { down: .40, flare: .5 }]], shoes: 'shoes03', hair: { style: 'afro' }, carry: [['scarf'], ['tote', 'R']] },
  stick: { who: { sex: 1, age: 80, weight: .45 }, tall: 1.68, pose: { foot: { L: [.10, .07, 16], R: [-.11, -.04, 14] }, hip: { x: -.02, z: -.03 }, spine: [25, 0, 0], neck: [-14, 0, -8], arm: { L: 'hang', R: { h: [.05, -.34, .26], p: [.5, -.3, -1], f: [-.1, -.35, .9], n: [0, -1, -.2], curl: .8 } } }, wear: [['suit', 'legs'], ['blazer', 'coat']], shoes: 'shoes01', hair: { style: 'crop' }, hat: { style: 'cap' }, carry: [['peak'], ['stick', 'R']] },
  fold: { who: { sex: 0, age: 47, weight: .88, kin: AS }, tall: 1.61, pose: stand('R', { arm: { L: 'fold', R: 'fold2' }, bow: 0, neck: [3, 3, 14] }), wear: [['trousers', 'legs'], ['ftee', 'trim'], ['blouse', 'top']], shoes: 'shoes04', hair: { style: 'back', tail: 'bun' } },
  girl: { who: { sex: 0, age: 9 }, tall: 1.33, k: 1, pose: stand('L', { wide: .8, arm: { L: 'hangwide', R: 'back' }, bow: -2, neck: [-14, 0, -16] }), wear: [['leggings', 'legs'], ['ftee', 'top', { down: .30, flare: 1.1 }]], shoes: 'shoes02', hair: { style: 'back', tail: 'two' } },
  mum: { who: { sex: 0, age: 37, weight: .55 }, tall: 1.70, pose: stand('L', { arm: { L: 'strap', R: { world: true, h: [-.33, .80, .10], p: [-.6, -.2, -1], f: [-.10, -.98, .15], n: [.95, -.1, 0], curl: .6 } }, neck: [16, -4, -24] }), wear: [['slim', 'legs'], ['sweater', 'coat', { down: .22, flare: .3 }]], shoes: 'shoes03', hair: { style: 'back', tail: 'pony' }, carry: [['bag', 'L', { cross: false }]] },
  child: { who: { sex: 1, age: 5 }, tall: 1.12, pose: stand('R', { wide: .7, step: .06, arm: { R: 'hangwide', L: { world: true, h: [.19, .87, .05], p: [.9, -.4, -.4], f: [.12, .98, 0], n: [-.7, 0, .7], curl: .5 } }, bow: -3, neck: [-20, 0, 26] }), wear: [['trousers', 'legs', { cut: -9 }], ['sweater', 'top']], shoes: 'shoes02', hair: { style: 'short', top: 2.2 } },
  boy: { who: { sex: 1, age: 12, weight: .45 }, tall: 1.52, pose: stand('R', { arm: { L: 'phone', R: 'pocket' }, bow: 8, neck: [24, 0, 10] }), wear: [['trousers', 'legs'], ['sweater', 'coat']], shoes: 'shoes02', hair: { style: 'short', top: 2.6 }, carry: [['hood'], ['backpack']] },
  teen: { who: { sex: 1, age: 18, weight: .25, muscle: .3, kin: MI }, tall: 1.79, pose: stand('L', { wide: 1.1, arm: { L: 'phone2', R: 'phone' }, bow: 10, neck: [26, 3, -6] }), wear: [['slim', 'legs'], ['sweater', 'coat']], shoes: 'shoes05', hair: { style: 'crop', nape: -7 }, hat: { style: 'beanie' }, carry: [['hood'], ['phone', 'R']] },
  pockets: { who: { sex: 1, age: 53, weight: .92, muscle: .4 }, tall: 1.75, pose: stand('R', { wide: 1.2, arm: { L: 'pocket', R: 'pocket' }, bow: -3, neck: [6, 0, -14] }), wear: [['suit', 'legs'], ['shirt', 'top']], shoes: 'shoes01', hair: { style: 'receding' }, beard: .5 },
  wheel: { who: { sex: 1, age: 29, weight: .4, muscle: .7 }, tall: 1.77, seat: .47, pose: { foot: { L: [.095, .47, 4, 0, .115], R: [-.095, .47, 4, 0, .115] }, hip: { y: .555, z: -.10, tip: -6 }, spine: [13, 0, 0], neck: [-6, 0, 16], kneeTo: { L: [.08, 1, .2], R: [-.08, 1, .2] }, arm: { L: 'rim', R: 'rim' } }, wear: [['trousers', 'legs', { ease: 1.12 }], ['tee2', 'top']], shoes: 'shoes02', hair: { style: 'crop' }, carry: [['wheelchair']] },
  veil: { who: { sex: 0, age: 31, kin: [.2, .1, .7] }, tall: 1.66, pose: stand('R', { arm: { L: 'talk', R: 'clasp' }, neck: [3, 0, 14] }), wear: [['slim', 'legs'], ['sweater', 'coat', { down: .46, flare: .55 }]], shoes: 'shoes01', hat: { style: 'veil' } },
  tall: { who: { sex: 1, age: 35, kin: AF, muscle: .6 }, tall: 1.90, pose: stand('L', { arm: { L: 'pocket', R: 'talk2' }, neck: [8, 0, -12] }), wear: [['suit', 'legs'], ['blazer', 'coat']], shoes: 'shoes01', hair: { style: 'crop', top: .4 } },
  mug: { who: { sex: 0, age: 27, kin: AS, weight: .35 }, tall: 1.60, pose: stand('R', { arm: { L: 'mug', R: 'hang' }, neck: [5, 0, 18] }), wear: [['leggings', 'legs'], ['skirt', 'legs', { down: .10, flare: .5 }], ['sweater', 'top', { cut: .02 }]], shoes: 'shoes03', hair: { style: 'back', tail: 'pony' }, carry: [['mug', 'L']] },
  laptop: { who: { sex: 1, age: 30, kin: AS, weight: .35 }, tall: 1.74, pose: stand('L', { arm: { L: 'lap', R: 'laptop' }, bow: 6, neck: [16, 0, 0] }), wear: [['trousers', 'legs'], ['sweater', 'top']], shoes: 'shoes05', hair: { style: 'short', top: 2.4, brow: 5.0 }, carry: [['laptop', 'L']] },
  tablet: { who: { sex: 0, age: 56, weight: .5 }, tall: 1.69, pose: stand('L', { arm: { L: 'phone2', R: 'phone' }, bow: 4, neck: [15, 0, 6] }), wear: [['trousers', 'legs'], ['blazer', 'coat']], shoes: 'shoes04', hair: { style: 'short', top: 2.0, side: 1.2, burn: -.5 }, carry: [['tablet', 'L']] },
  elder: { who: { sex: 1, age: 64, weight: .62 }, tall: 1.77, pose: stand('R', { wide: 1.15, arm: { R: 'fold', L: 'fold2' }, bow: -1, neck: [5, 0, 12] }), wear: [['suit', 'legs'], ['shirt', 'trim'], ['sweater', 'top', { gap: .018 }]], shoes: 'shoes01', hair: { style: 'short', top: 1.3 } },
  point: { who: { sex: 0, age: 35, muscle: .6 }, tall: 1.73, pose: stand('L', { arm: { L: 'hips', R: 'point' }, twist: -8, neck: [2, 0, -14] }), wear: [['trousers', 'legs'], ['ftee', 'trim'], ['blouse', 'top']], shoes: 'shoes01', hair: { style: 'long', end: -23 } },
  kneel: { who: { sex: 1, age: 38, weight: .5 }, tall: 1.80, pose: { foot: { L: [.12, .26, 6, 0], R: [-.10, -.32, 4, 52] }, hip: { x: .01, z: -.10, y: .545, tip: 14 }, spine: [10, 0, 0], neck: [2, 0, 4], kneeTo: { L: [.25, .6, 1], R: [-.12, -.25, 1] }, arm: { L: 'kneel', R: 'kneel' } }, wear: [['trousers', 'legs', { ease: 1.12 }], ['sweater', 'top']], shoes: 'shoes01', hair: { style: 'short' } },
  toddler: { who: { sex: 0, age: 3.4 }, tall: .97, pose: stand('L', { wide: .75, step: .05, arm: { L: 'hangwide', R: 'mug' }, bow: -4, neck: [-6, 0, 6] }), wear: [['leggings', 'legs'], ['sweater', 'top', { down: .12, flare: 1.4 }]], shoes: 'shoes02', hair: { style: 'short', top: 1.7, side: 1.4, burn: -3 } },
  pack: { who: { sex: 0, age: 23, muscle: .6 }, tall: 1.68, pose: stride('L', { arm: { L: 'strap', R: SWING.R }, neck: [0, 0, 8] }), wear: [['shorts', 'legs', { cut: -.28 }], ['tee2', 'top', { ease: 1.10, gap: .026 }]], shoes: 'shoes06', hair: { style: 'back', tail: 'pony' }, carry: [['backpack']] },
  behind: { who: { sex: 1, age: 72, weight: .55 }, tall: 1.73, pose: stand('L', { wide: 1.1, bow: 9, arm: { L: 'behind', R: 'behind' }, neck: [3, 0, 12] }), wear: [['suit', 'legs'], ['sweater', 'coat', { down: .24, flare: .3 }]], shoes: 'shoes01', hair: { style: 'crop' }, fedora: true, carry: [['scarf']] },
  run: { who: { sex: 1, age: 7 }, tall: 1.23, pose: stand('R', { wide: .9, arm: { L: { u: [.42, -1, .22], bend: 38, curl: .35 }, R: { u: [.34, -1, .10], bend: 30, curl: .4 } }, bow: 1, neck: [-6, 3, 6] }), wear: [['trousers', 'legs'], ['tee2', 'top']], shoes: 'shoes02', hair: { style: 'short', top: 2.4 } },
  cup: { who: { sex: 1, age: 26, weight: .35, kin: MI }, tall: 1.78, pose: stand('R', { wide: 1.1, arm: { R: 'mug', L: 'pocket' }, neck: [4, 0, -16] }), wear: [['slim', 'legs'], ['tee', 'trim'], ['parka', 'coat']], shoes: 'shoes05', hair: { style: 'afro', top: 2.6 }, carry: [['cup', 'R']] },
  clasp: { who: { sex: 0, age: 69, weight: .55 }, tall: 1.59, pose: stand('L', { arm: { L: 'clasp', R: 'clasp2' }, bow: 9, neck: [0, 0, 10] }), wear: [['leggings', 'legs'], ['skirt', 'legs', { down: .34, flare: .55 }], ['ftee', 'trim'], ['blouse', 'coat']], shoes: 'shoes04', hair: { style: 'bob', end: -6, side: 2.4 } },
  ear: { who: { sex: 1, age: 39, weight: .5 }, tall: 1.83, pose: stride('R', { k: .8, arm: { L: 'ear', R: SWING.R }, neck: [4, 6, 6] }), wear: [['suit', 'legs'], ['blazer', 'coat']], shoes: 'shoes01', hair: { style: 'short', top: 1.5 }, carry: [['phone', 'L']] },
  arms: { who: { sex: 0, age: 14, weight: .35 }, tall: 1.60, pose: stand('L', { arm: { R: 'fold', L: 'fold2' }, neck: [5, -4, -16] }), wear: [['slim', 'legs'], ['sweater', 'coat']], shoes: 'shoes06', hair: { style: 'long', end: -26, front: .8 }, carry: [['hood']] },
  hips: { who: { sex: 1, age: 46, muscle: .55, weight: .65 }, tall: 1.78, pose: stand('L', { wide: 1.25, arm: { L: 'hips', R: 'hips' }, bow: -2, neck: [4, 0, 10] }), wear: [['trousers', 'legs'], ['shirt', 'top']], shoes: 'shoes01', hair: { style: 'receding' } },
  chin: { who: { sex: 0, age: 42, kin: AF, weight: .6 }, tall: 1.68, pose: stand('R', { arm: { L: 'fold2', R: 'chin' }, neck: [7, -3, -12] }), wear: [['leggings', 'legs'], ['ftee', 'top', { down: .42, flare: .5 }], ['blouse', 'coat']], shoes: 'shoes03', hair: { style: 'back', tail: 'bun', high: true } },
  stool: { who: { sex: 0, age: 30, weight: .45 }, tall: 1.67, seat: .62, pose: { foot: { L: [.12, .30, 10, 0, 0], R: [-.09, .20, 6, 24, 0] }, hip: { y: .70, z: -.03, tip: -4 }, spine: [10, 0, 6], neck: [2, 0, 14], arm: { L: 'lapr', R: 'talk' } }, wear: [['slim', 'legs', { ease: 1.10 }], ['sweater', 'top']], shoes: 'shoes01', hair: { style: 'bob', end: -8 }, carry: [['stool'], ['notebook', 'L']] },
  papers: { who: { sex: 1, age: 57, weight: .5 }, tall: 1.80, pose: stand('R', { arm: { L: 'phone2', R: 'hippocket' }, bow: 5, neck: [18, 0, 4] }), wear: [['suit', 'legs'], ['shirt', 'top']], shoes: 'shoes01', hair: { style: 'short', top: 1.8, side: .9 }, beard: .4, carry: [['papers', 'L']] },
  strap: { who: { sex: 1, age: 24, kin: AS, muscle: .5 }, tall: 1.72, pose: stand('L', { arm: { L: 'strap', R: 'hang' }, neck: [-2, 0, 16] }), wear: [['trousers', 'legs'], ['tee', 'top']], shoes: 'shoes06', hair: { style: 'short', top: 2.8 }, carry: [['backpack']] },
  bag: { who: { sex: 0, age: 51, weight: .85, kin: MI }, tall: 1.63, pose: stand('R', { arm: { L: 'bag', R: 'hang' }, neck: [2, 0, 12] }), wear: [['slim', 'legs'], ['sweater', 'coat', { down: .34, flare: .45 }]], shoes: 'shoes04', hair: { style: 'bob', end: -8 }, carry: [['tote', 'L']] },
  lean: { who: { sex: 0, age: 25, kin: [.1, .5, .4], weight: .4 }, tall: 1.70, pose: stand('R', { arm: { L: 'phone', R: 'hippocket' }, bow: 7, neck: [23, 2, 8] }), wear: [['slim', 'legs'], ['ftee', 'trim'], ['parka', 'coat']], shoes: 'shoes05', hair: { style: 'long', end: -30 }, carry: [['phone', 'L']] },
  open: { who: { sex: 1, age: 44, kin: [.2, .2, .6], weight: .5 }, tall: 1.76, pose: stand('L', { arm: { L: 'open', R: 'talk' }, bow: 5, neck: [2, 0, 6] }), wear: [['trousers', 'legs'], ['shirt', 'top']], shoes: 'shoes05', hair: { style: 'short', top: 2.2 }, beard: .35 },
  pram: { who: { sex: 0, age: 32, kin: CA }, tall: 1.72, pose: stand('R', { bow: 6, arm: { L: 'push', R: 'push' }, neck: [14, 0, 6] }), wear: [['trousers', 'legs'], ['sweater', 'coat', { down: .10 }]], shoes: 'shoes05', hair: { style: 'long', end: -20 }, carry: [['pushchair']] },
  stroll: { who: { sex: 0, age: 33, kin: [.1, .15, .75], weight: .45, muscle: .5 }, tall: 1.70, pose: stride('R', { arm: SWING }), wear: [['trousers', 'legs'], ['ftee', 'trim'], ['blazer', 'coat']], shoes: 'shoes04', hair: { style: 'bob', end: -8.5, side: 1.7 } },
};

// ================================================================ thinner, painted, in levels ==
// Everybody is modelled finely (some 60,000 triangles), then drawn with some 2,200: the low mesh is cut into flat charts, and what it
// lost (folds, hems, a hairline's locks, the grooves between fingers), the paint and the shade go into one shared picture of all of them.
// what no eye sees goes: skin and shirt under cloth, but for a hand's breadth inside every opening
const PERPART = { rest: 3, rim: 1, under: 1 }, areaOf = m => { let a = 0; for (let i = 0; i < m.idx.length; i += 3) { const p = at(m.pos, m.idx[i]), q = sub(at(m.pos, m.idx[i + 1]), p), r = sub(at(m.pos, m.idx[i + 2]), p); a += len(cross(q, r)) / 2; } return a; };
const even = (m, k) => { F.smoothed(m, [m.nrm], k, 3); for (let i = 0; i < m.nrm.length / 3; i++) put(m.nrm, i, norm(at(m.nrm, i))); };
function stripped(parts) {
  const cloth = parts.filter(p => p.cloth);
  const cull = (p, over, back, far) => {
    if (!over.length) return; const B = F.bvh(over.map(q => q.m)), m = p.m, n = m.pos.length / 3, hid = new Uint8Array(n);
    for (let i = 0; i < n; i++) { const c = at(m.pos, i), d = at(m.nrm, i), [a, b] = F.onb(d); let ok = true; for (const [u, v] of [[0, 0], [.6, 0], [-.6, 0], [0, .6], [0, -.6]]) { const e = norm(add(d, add(mul(a, u), mul(b, v)))), t = B.ray(c[0] - d[0] * back, c[1] - d[1] * back, c[2] - d[2] * back, e[0], e[1], e[2], far, false); if (t >= far) { ok = false; break; } const f = B.face(B.last.f), g = over.find(q => q.m === f.m); if (g && g !== p && f.v.some(v => g.rim[v] < .06)) { ok = false; break; } } hid[i] = ok ? 1 : 0; }
    const I = []; for (let i = 0; i < m.idx.length; i += 3) if (!(hid[m.idx[i]] && hid[m.idx[i + 1]] && hid[m.idx[i + 2]])) I.push(m.idx[i], m.idx[i + 1], m.idx[i + 2]); keepOf(p, F.picked(m, whole(m, I)));
  };
  for (const p of parts) { if (p.part === 'skin') { cull(p, cloth, .022, .085); if (p.coarse) cull(p.coarse, cloth, .022, .085); } else if (p.name === 'shoes') cull(p, cloth, .012, .06); else if (p.cloth) { cull(p, cloth.slice(cloth.indexOf(p) + 1), .010, .06); } }
}
// (what is left in crumbs after a cut is not drawn)
function whole(m, I, least = 12) { const g = F.groups(m, 1e-5), par = Int32Array.from(g), fi = i => { while (par[i] !== i) i = par[i] = par[par[i]]; return i; }, N = new Map(); for (let f = 0; f < I.length; f += 3) for (let k = 1; k < 3; k++) par[fi(g[I[f + k]])] = fi(g[I[f]]); for (let f = 0; f < I.length; f += 3) { const r = fi(g[I[f]]); N.set(r, (N.get(r) || 0) + 1); } return I.filter((v, j) => N.get(fi(g[I[j - j % 3]])) > max(least, .008 * I.length / 3)); }
function keepOf(p, m) { for (const k in PERPART) if (p[k]) { const w = PERPART[k], o = new Float32Array(w * m.keep.length); m.keep.forEach((v, i) => { for (let c = 0; c < w; c++) o[w * i + c] = p[k][w * v + c]; }); p[k] = o; } p.m = m; }
// a garment as real cloth: its sheet made some 7 mm thick and closed, layers that touch run into one, with round edges at every opening;
// only its outside is kept (the low figure's hems are turned in again: bake). rim: metres from an edge
function thick(p, body) {
  const s = p.m, B = F.bvh([s]), m = hull([s], B, .0058, .32), n = m.pos.length / 3, rest = new Float32Array(3 * n), rim = new Float32Array(n), N = F.mesh(s.pos, s.idx).nrm;
  for (let i = 0; i < n; i++) { const q = at(m.pos, i), c = B.closest(q, .1), v = B.face(c.f).v; let r = 0; const a = [0, 0, 0]; v.forEach((j, k) => { r += min(p.rim[j], .1) * c.w[k]; for (let e = 0; e < 3; e++) { rest[3 * i + e] += p.rest[3 * j + e] * c.w[k]; a[e] += N[3 * j + e] * c.w[k]; } }); rim[i] = dot(sub(q, c.p), a) < -.0005 ? -r - 1e-4 : r > .088 ? 9 : r; }
  // (what looks inwards and yet sees the open air is a fold turned over, in the crook of an arm: that is outside too)
  { const O = F.bvh([m, body]); for (let i = 0; i < n; i++) if (rim[i] < 0) { const c = at(m.pos, i), d = at(m.nrm, i), [a, b] = F.onb(d); let free = 0; for (const [u, w] of [[0, 0], [.6, 0], [-.6, 0], [0, .6], [0, -.6]]) { const e = norm(add(d, add(mul(a, u), mul(b, w)))); if (O.ray(c[0] + d[0] * .002, c[1] + d[1] * .002, c[2] + d[2] * .002, e[0], e[1], e[2], .4, false) >= .4) free++; else if (!u && !w) break; } if (free > 3 && rim[i] < -.012) rim[i] = -rim[i]; } }
  const out = j => { const f = j - j % 3; return [0, 1, 2].every(k => rim[m.idx[f + k]] >= 0); }, inner = m.idx.filter((v, j) => !out(j)), real = new Set(); { const I = whole(m, inner, 700); for (let j = 0; j < I.length; j += 3) real.add(I[j] * 4e6 + I[j + 1]); }   // (specks that look inwards are folds of the outside)
  Object.assign(p, { m, rest, rim: rim.map(abs) }); keepOf(p, F.picked(m, whole(m, m.idx.filter((v, j) => { const f = j - j % 3; return !real.has(m.idx[f] * 4e6 + m.idx[f + 1]); }))));
  // the edge the cut left is stepped like the grid: combed along itself
  const M = p.m, E = new Map(), nb = new Map(); for (let f = 0; f < M.idx.length; f += 3) for (let k = 0; k < 3; k++) { const a = M.idx[f + k], b = M.idx[f + (k + 1) % 3], e = min(a, b) * 4e6 + max(a, b); E.set(e, E.has(e) ? null : [a, b]); } for (const e of E.values()) if (e) for (const [a, b] of [e, [e[1], e[0]]]) { const l = nb.get(a); if (l) l.push(b); else nb.set(a, [b]); }
  for (let r = 0; r < 14; r++) { const o = [...nb].map(([i, l]) => [i, l.length === 2 ? mix(at(M.pos, i), mul(add(at(M.pos, l[0]), at(M.pos, l[1])), .5), .5) : at(M.pos, i)]); for (const [i, q] of o) put(M.pos, i, q); }
}
// the fine figure, kept apart from its baking: { parts: [{ name, part, cloth, thing, m, rest, rim, under }], hf (the head's frame as numbers), chest, tall, k, hands, y0 }
function sculpt(S, seed) {
  const p = person(S, seed), real = S.face && S.face(p); for (const q of p.parts) if (q.cloth) thick(q, p.body); stripped(p.parts); for (const q of p.parts) even(q.m, q.cloth ? 2 : 1);
  return { parts: p.parts.filter(q => q.m.idx.length).map(q => ({ ...(real && q.name === 'head' ? { real } : {}), name: q.name, part: q.part, cloth: !!q.cloth, thing: !!q.thing, m: { pos: Float32Array.from(q.m.pos), nrm: Float32Array.from(q.m.nrm), idx: Uint32Array.from(q.m.idx) }, rest: q.rest, rim: q.rim, under: q.under, coarse: q.coarse && { m: { pos: Float32Array.from(q.coarse.m.pos), nrm: Float32Array.from(q.coarse.m.nrm), idx: Uint32Array.from(q.coarse.m.idx) }, under: q.coarse.under } })), hf: p.hf.raw, chest: p.chest, tall: S.tall, k: p.k, hands: p.hands, y0: p.y0 };
}

// ---- the paint: what a brush and a needle would do at a place c (q: in the head's frame, r: at rest, rim: metres from an edge of the cloth)
// -> [how much lighter or darker, how far it stands out (metres)]
const KNIT = /sweater|leggings/, BUTTONED = /^(shirt|blouse|tee2)$/;
function painted(p, S, k, c, q, r, rim, und = 9) {
  if (S.paint) return S.paint(p, S, k, c, q, r, rim, und);   // (the team's have a brush of their own: team.mjs)
  const a = noise(c[0] * 5 + p.name.length * 3.1, c[1] * 5, c[2] * 5), b = noise(c[0] * 23, c[1] * 23, c[2] * 23 + 3); let t = .93 + .10 * a + .05 * b, h = 0;
  if (p.part === 'skin') {
    const ax = abs(q[0]); if (q[2] > 2.5 && q[1] > -12) {
      t *= 1 - .32 * G2(hypot((ax - 2.9) * .78, (q[1] - .55) * 1.25), 1.5) - .16 * G2(hypot(q[0] * .5, (q[1] + 8.4) * 1.5), .8); t *= 1 - .52 * G2((q[1] - 2.35 + .10 * (ax - 3) ** 2) / .44, 1) * smooth(1.0, 1.7, ax) * smooth(5.4, 4.2, ax);   // (sockets, under the lip, brows)
      t *= 1 - .52 * G2(hypot((ax - 3.05) * 1.1, (q[1] + .02) * 1.9), .62); t *= 1 - .20 * G2(hypot((ax - 1.55) * 1.3, (q[1] + 2.6) * .42), .9) - .40 * G2(hypot((ax - .75) * 1.5, (q[1] + 4.75) * 1.9), .55) - .12 * G2(hypot((ax - 5.3) * .8, (q[1] + 4.6) * .6), 1.4);   // (the eyes themselves, open; beside the nose, the nostrils, under the cheekbones)
      t *= 1 - .40 * G2((q[1] + 6.75 - .06 * ax * ax) / .30, 1) * smooth(2.9, 2.0, ax) - .18 * G2(hypot(q[0] * .55, (q[1] + 6.8) * 1.2), 1.1); t *= 1 - .50 * G2((q[1] - .28 + .10 * (ax - 3.1) ** 2) / .24, 1) * smooth(1.4, 1.9, ax) * smooth(5.0, 4.4, ax); h -= .0006 * G2((q[1] - .28) / .22, 1) * smooth(1.5, 2.0, ax) * smooth(4.9, 4.3, ax);   // (the mouth's line, the lashes)
      t *= 1 + .06 * G2(hypot((ax - 4.4) * .8, q[1] + 3.2), 1.8); }
    if (S.beard && q[1] > -14 && q[2] > -3) { const x = q[0], y = q[1], up = lerp(lerp(-4.9, -3.4, smooth(2.6, 5.2, ax)), .5, smooth(5.8, 7.2, ax)), dn = lerp(-7.8, -12.6, smooth(-1, 6.5, q[2])), lip = G2(hypot(x * .52, (y + 6.85) * 1.9), 1.0), on = smooth(up + .5, up - .7, y) * smooth(dn - .7, dn + .5, y) * smooth(-2.2, -.4, q[2]) * (1 - clamp(1.15 * lip, 0, 1)) * (1 - G2(hypot(x * .8, y + 3.4), 1.3)); t *= 1 - on * (.34 + .34 * S.beard) * (.86 + .28 * noise(x * 2.1, y * 1.1, q[2] * 2.1)); h += .0012 * on * noise(x * 3, y * 1.6, q[2] * 3); }   // (a short beard is paint, not a mask)
    if (p.name === 'head') t *= 1 - .52 * smooth(.0085, .0005, und);   // (hair throws a shade on the skin beside it: a hairline, not the edge of a cap)
    if (q[2] < 1 && q[2] > -4 && abs(q[1] + .6) < 3 && ax > 6.6) t *= 1 - .22 * G2(hypot((q[1] + .5) * .7, q[2] + .8), 1.0);
  } else if (p.part === 'hair') {
    const w = atan2(q[0], q[2] + 1), up = smooth(4, 9, q[1]), s = lerp(noise(w * 13, q[1] * .22, 1), noise(q[0] * 1.5, q[2] * .22, 4), up), s2 = lerp(noise(w * 29, q[1] * .35, 6), noise(q[0] * 3.3, q[2] * .4, 9), up); t = .78 + .34 * s + .16 * s2; h = p.name === 'beard' ? .0010 * (noise(c[0] * 160, c[1] * 90, c[2] * 160) - .5) : .0032 * s + .0014 * s2;
  } else if (p.part === 'shoes') { const e = c[1] / k; if (e < .020) { t *= .45; h += .0015; } t *= 1 - .4 * G2((e - .0205) / .0022, 1); }
  else if (p.cloth) {
    const cuff = KNIT.test(p.name), w = cuff ? .042 : .016, x = r[0], front = r[2] > 0; if (rim < 8) { t *= 1 - (cuff ? .13 : .08) * smooth(w + .0015, w - .0015, rim); h += .0012 * smooth(w + .003, w - .003, rim); t *= 1 - .15 * G2((rim - w) / .0062, 1); if (rim < .004) t *= .88; }
    const K = S.tall / 1.72, y = r[1] / K, coat = p.part === 'coat' && KNIT.test(p.name) && S.wear.some(e => e[0] === p.name && e[2] && e[2].down);
    if ((BUTTONED.test(p.name) || coat) && front && abs(x) < .06 * K) { const s = coat ? .020 : .013, d = abs(x / K - (coat ? .012 : 0)); t *= 1 - .21 * G2((d - s) / .0062, 1); h += .0012 * smooth(s + .004, s - .004, d); const g = coat ? .115 : .085, e = hypot(x / K - (coat ? .012 : 0), ((y + 5) % g) - g / 2), R = coat ? .012 : .008; if (e < R * 1.8) { t *= lerp(1, coat ? .6 : 1.16, smooth(R * 1.6, R * .5, e)); h += .0016 * smooth(R * 1.2, R * .7, e); } }
    if (/trousers|suit|slim/.test(p.name) && y > .55 && y < 1.02 && abs(abs(x) - .15 * K) < .05 * K && front) { const d = abs((y - .90) - (abs(x) / K - .15) * 1.1); t *= 1 - .14 * G2(d / .0065, 1); }   // (pockets; no line finer than a dot of the picture)
    if ((coat || /parka|jacket|blazer/.test(p.name)) && front && abs(abs(x) / K - .115) < .065) { const d = abs(y - (coat ? .93 : .99) + .12 * (abs(x) / K - .115)); t *= 1 - .19 * G2(d / .0065, 1); h += .001 * smooth(.0, .02, y - (coat ? .93 : .99)) * smooth(.03, .02, y - (coat ? .93 : .99)); }
  } else if (p.thing && p.part === 'accent') t *= .88 + .2 * noise(c[0] * 40, c[1] * 40, c[2] * 40);
  return [t, h];
}

// ---- charts: pieces of a low mesh that lie flat enough to be pictured from one side, each a rectangle of the shared picture
// (dots a metre: TEXEL times the kind's share). A chart's way of looking is two bytes and a turn; its dots are where a point falls
export const TEXEL = 84, FINE = [1, 1.6, 1.6, .82, .7, 3.0], PAD = 2;   // cloth, heads, hands, legs, things, faces
export const bearing = (a, b, w) => { let x = a / 127, y = b / 127; const z = 1 - abs(x) - abs(y), t = max(-z, 0); x += x < 0 ? t : -t; y += y < 0 ? t : -t; const n = norm([x, y, z]), X0 = norm(cross(abs(n[1]) < .9 ? [0, 1, 0] : [1, 0, 0], n)), Y0 = cross(n, X0), c = cos(w * PI / 128), s = sin(w * PI / 128); return [add(mul(X0, c), mul(Y0, s)), sub(mul(Y0, c), mul(X0, s)), n]; };   // (the set has this line too)
function charted(low, face_, ahead) {   // low: { pos, nrm, idx, of (a triangle's part), fine (a part's FINE) } -> [{ of, f (faces), a, b, w, fine, x0, y0, W, H }]
  const nf = low.idx.length / 3, g = F.groups(low, 1e-5), E = new Map(), fn = [], ar = [], P = f => [0, 1, 2].map(k => at(low.pos, low.idx[3 * f + k])); for (let f = 0; f < nf; f++) { const [p, q, r] = P(f), n = cross(sub(q, p), sub(r, p)); ar.push(len(n) / 2); fn.push(norm(n)); for (let k = 0; k < 3; k++) { const a = g[low.idx[3 * f + k]], b = g[low.idx[3 * f + (k + 1) % 3]], e = min(a, b) * 1e6 + max(a, b); if (!E.has(e)) E.set(e, []); E.get(e).push(f); } }
  const nb = Array.from({ length: nf }, () => []); for (const l of E.values()) for (const a of l) for (const b of l) if (a !== b && low.of[a] === low.of[b]) nb[a].push(b);
  const own = Int32Array.from(low.plain, p => (p ? -2 : -1)), out = [], order = Array.from({ length: nf }, (_, i) => i).sort((a, b) => ar[b] - ar[a]); let first = -1; for (let f = 0; f < nf; f++) if (low.of[f] === face_) { const w = f_ => dot(at(low.pos, low.idx[3 * f_]), ahead) + .05 * dot(fn[f_], ahead); if (first < 0 || w(f) > w(first)) first = f; } if (first >= 0) order.unshift(first);   // (a face is one picture)
  const flat = (f, X, Y) => P(f).map(p => [dot(p, X), dot(p, Y)]), cell = .003, cover = (t, fn_) => { const x0 = floor(min(t[0][0], t[1][0], t[2][0]) / cell), x1 = floor(max(t[0][0], t[1][0], t[2][0]) / cell), y0 = floor(min(t[0][1], t[1][1], t[2][1]) / cell), y1 = floor(max(t[0][1], t[1][1], t[2][1]) / cell), A = (t[1][0] - t[0][0]) * (t[2][1] - t[0][1]) - (t[2][0] - t[0][0]) * (t[1][1] - t[0][1]); if (abs(A) < 1e-12) return; for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const px = (x + .5) * cell, py = (y + .5) * cell, u = ((t[1][0] - px) * (t[2][1] - py) - (t[2][0] - px) * (t[1][1] - py)) / A, v = ((t[2][0] - px) * (t[0][1] - py) - (t[0][0] - px) * (t[2][1] - py)) / A; if (u >= 0 && v >= 0 && u + v <= 1) fn_(x * 8192 + y); } };
  const settle = c => { for (let r = 0; r < (c.n === ahead ? 0 : 3); r++) { let n = [0, 0, 0]; for (const f of c.f) n = add(n, mul(fn[f], ar[f])); n = norm(n); const w = min(...c.f.map(f => dot(fn[f], n))); if (w < .3) { const bad = c.f.filter(f => dot(fn[f], n) < .3); if (bad.length === c.f.length) break; for (const f of bad) own[f] = -1; c.f = c.f.filter(f => dot(fn[f], n) >= .3); } c.n = n; }
    const [X, Y] = [F.onb(c.n)[0], F.onb(c.n)[1]], seen = new Map(), keep = []; for (const f of c.f) { const hit = []; let k = 0, bad = 0; const d = dot(P(f)[0], c.n); cover(flat(f, X, Y), i => { k++; hit.push(i); if (seen.has(i)) bad++; }); if (bad > .05 * k && bad > 1) { own[f] = -1; continue; } for (const i of hit) seen.set(i, d); keep.push(f); } c.f = keep; };
  for (let round = 0; round < 4; round++) for (const s of order) {
    if (own[s] !== -1) continue; const c = { of: low.of[s], f: [s], n: s === first ? ahead : fn[s] }, id = out.length; own[s] = id; let sum = mul(fn[s], ar[s]), front = nb[s].slice();
    for (;;) { let b = -1, bd = s === first ? .16 : round ? .32 : .50; for (const f of front) if (own[f] === -1) { const d = dot(fn[f], c.n); if (d > bd) { bd = d; b = f; } } if (b < 0) break; own[b] = id; c.f.push(b); sum = add(sum, mul(fn[b], ar[b])); if (s !== first) c.n = norm(sum); front = front.filter(f => own[f] === -1).concat(nb[b]); }
    settle(c); out.push(c);
  }
  // crumbs go to a neighbour that can still see them
  for (const c of [...out].sort((a, b) => a.f.length - b.f.length)) { const A = c.f.reduce((s, f) => s + ar[f], 0); if (!c.f.length || (c.f.length > 6 && A > .003)) continue; const near = new Set(c.f.flatMap(f => nb[f]).map(f => own[f]).filter(i => i >= 0 && out[i] !== c)); for (const i of near) { const d = out[i]; if (!c.f.every(f => dot(fn[f], d.n) > .28)) continue; const was = d.f.slice(), n0 = d.n; d.f = was.concat(c.f); for (const f of c.f) own[f] = i; settle(d); if (d.f.length < was.length + c.f.length) { d.f = was; d.n = n0; for (const f of c.f) own[f] = out.indexOf(c); continue; } c.f = []; break; } }
  return out.filter(c => c.f.length).map(c => {
    const s = abs(c.n[0]) + abs(c.n[1]) + abs(c.n[2]); let x = c.n[0] / s, y = c.n[1] / s; if (c.n[2] < 0) { const a = (1 - abs(y)) * (x < 0 ? -1 : 1), b = (1 - abs(x)) * (y < 0 ? -1 : 1); x = a; y = b; } const a = round(x * 127), b = round(y * 127), fine = c.n === ahead ? 5 : low.fine[c.of], d = TEXEL * FINE[fine], V = [...new Set(c.f.flatMap(f => [0, 1, 2].map(k => low.idx[3 * f + k])))]; let best = null;
    for (let w = 0; w < 128; w += 4) { const [X, Y] = bearing(a, b, w); let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const v of V) { const p = at(low.pos, v), u = dot(p, X) * d, q = dot(p, Y) * d; x0 = min(x0, u); x1 = max(x1, u); y0 = min(y0, q); y1 = max(y1, q); } const W = Math.ceil((x1 - x0 + 2 * PAD + 1) / 2) * 2, H = Math.ceil((y1 - y0 + 2 * PAD + 1) / 2) * 2, k = W * H + .1 * abs(W - H); if (!best || k < best.k) best = { k, w, W, H, x0: floor(x0 - PAD), y0: floor(y0 - PAD) }; }
    return { of: c.of, f: c.f, a, b, fine, ...best };
  });
}
// smooth normals of welded points: each triangle by its size
function joined(P, I) { const N = new Float32Array(P.length); for (let f = 0; f < I.length; f += 3) { const p = at(P, I[f]), n = cross(sub(at(P, I[f + 1]), p), sub(at(P, I[f + 2]), p)); for (let k = 0; k < 3; k++) for (let e = 0; e < 3; e++) N[3 * I[f + k] + e] += n[e]; } for (let i = 0; i < N.length / 3; i++) put(N, i, norm(at(N, i))); return N; }
// a triangle whose three points have come to lie on a line goes, and its neighbour over the long side takes the middle point in: no crack is left
function unneedled(P, I, of, plain) {
  for (let r = 0; r < 4; r++) { const E = new Map(); for (let j = 0; j < I.length; j++) if (I[j] >= 0) { const f = j - j % 3; E.set(I[j] * 1e5 + I[f + (j + 1) % 3], f); } let some = 0;
    for (let f = 0; f < I.length; f += 3) { if (I[f] < 0) continue; const v = [I[f], I[f + 1], I[f + 2]], p = v.map(i => P.slice(3 * i, 3 * i + 3)); if (len(cross(sub(p[1], p[0]), sub(p[2], p[0]))) > 1e-9) continue; some++; const l = [0, 1, 2].map(k => len(sub(p[(k + 1) % 3], p[k]))), k = l.indexOf(max(...l)), a = v[k], c = v[(k + 1) % 3], b = v[(k + 2) % 3], g = E.get(c * 1e5 + a); I[f] = I[f + 1] = I[f + 2] = -1; if (g === undefined || I[g] < 0) continue; const d = [I[g], I[g + 1], I[g + 2]].find(i => i !== a && i !== c); if (d === b || d === undefined) { I[g] = I[g + 1] = I[g + 2] = -1; continue; } I[g] = c; I[g + 1] = b; I[g + 2] = d; I[f] = b; I[f + 1] = a; I[f + 2] = d; of[f / 3] = of[g / 3]; plain[f / 3] = plain[g / 3]; for (const [x, y, h] of [[c, b, g], [b, d, g], [d, c, g], [b, a, f], [a, d, f], [d, b, f]]) E.set(x * 1e5 + y, h); }
    if (!some) break; }
  let n = 0; for (let f = 0; f < I.length / 3; f++) { if (I[3 * f] < 0) continue; const p = [0, 1, 2].map(k => P.slice(3 * I[3 * f + k], 3 * I[3 * f + k] + 3)); if (len(cross(sub(p[1], p[0]), sub(p[2], p[0]))) < 1e-10) continue; for (let k = 0; k < 3; k++) I[3 * n + k] = I[3 * f + k]; of[n] = of[f]; plain[n] = plain[f]; n++; } I.length = 3 * n; of.length = plain.length = n;
}
const LEGWEAR = /trousers|suit|slim|leggings|shorts|skirt/;
// somebody baked: { name, lv: [{ pos, nrm, part, idx, runs: [{ n (triangles), c (their chart) or plain (1 a rod, 2 a hem's inside) }] }, { pos, nrm, ao,
// tone, part, idx }], charts: [{ .., nx, ny, tone, ao }], chest, tall, hands }
// a tear in a garment (an open edge that is no hem, cuff or neck: where a sleeve lies against the side) is zipped up, narrowest place first
function zipped(m, rim) {
  const to = new Map(), has = new Set(), I = [...m.idx], n = I.length, next = j => (j % 3 === 2 ? j - 2 : j + 1); for (let j = 0; j < n; j++) has.add(I[j] * 4e6 + I[next(j)]); for (let j = 0; j < n; j++) { const a = I[j], b = I[next(j)]; if (!has.has(b * 4e6 + a)) { if (to.has(a)) to.get(a).push(b); else to.set(a, [b]); } }
  const zip = l => { if (l.length < 3 || l.length > 900 || l.some(i => abs(rim[i]) < .02)) return; while (l.length > 3) { const k = l.length; let b = 0, bd = 1e9; for (let i = 0; i < k; i++) { const d = len(sub(at(m.pos, l[(i + k - 1) % k]), at(m.pos, l[(i + 1) % k]))); if (d < bd) { bd = d; b = i; } } I.push(l[(b + 1) % k], l[b], l[(b + k - 1) % k]); l.splice(b, 1); } I.push(l[2], l[1], l[0]); };
  // (where an edge meets itself in a point, the loop it closes there is one of its own)
  for (const s of to.keys()) while (to.get(s).length) { const way = [s], where = new Map([[s, 0]]); let v = s; for (;;) { const l = to.get(v); if (!l || !l.length) break; v = l.pop(); if (where.has(v)) { const loop = way.splice(where.get(v)); for (const i of loop) where.delete(i); zip(loop); if (!way.length && !to.get(v).length) break; } where.set(v, way.length); way.push(v); } }
  if (I.length === n) return m; const o = F.mesh(m.pos.slice(), Uint32Array.from(I), { nrm: m.nrm.slice() }), on = new Set(I.slice(n)), nb = new Map([...on].map(i => [i, new Set()])); for (let j = 0; j < I.length; j++) { const a = I[j], b = I[next(j)]; if (on.has(a)) nb.get(a).add(b); if (on.has(b)) nb.get(b).add(a); }
  for (let r = 0; r < 12; r++) for (const [i, l] of nb) { const s = [0, 0, 0]; for (const j of l) for (let k = 0; k < 3; k++) s[k] += o.pos[3 * j + k] / l.size; put(o.pos, i, mix(at(o.pos, i), s, .5)); } const M = F.mesh(o.pos, o.idx).nrm; for (const i of on) put(o.nrm, i, at(M, i)); return o;
}
// somebody as one solid thing: the skin about all they wear, with every gap of less than some six centimetres filled (between coat and shirt, under
// a hem, in a sleeve). For the levels seen from further off
// (a hem that hangs free is closed by a lid first, or that skin would have an inside, a hand's breadth behind the coat and one with it when thinned)
function lids(m) {
  const e = new Map(), up = new Map(), root = v => { while (up.get(v) !== v) v = up.get(v); return v; }, I = m.idx; for (let f = 0; f < I.length; f += 3) for (let k = 0; k < 3; k++) e.set(I[f + k] * 4e6 + I[f + (k + 1) % 3], [I[f + k], I[f + (k + 1) % 3]]);
  const rim = [...e].filter(([, [a, b]]) => !e.has(b * 4e6 + a)).map(v => v[1]); for (const l of rim) for (const v of l) if (!up.has(v)) up.set(v, v); for (const [a, b] of rim) up.set(root(a), root(b)); const loops = new Map(); for (const l of rim) { const r = root(l[0]); if (!loops.has(r)) loops.set(r, []); loops.get(r).push(l); }
  return [...loops.values()].filter(l => l.reduce((s, [a, b]) => s + len(sub(at(m.pos, a), at(m.pos, b))), 0) > .5).map(l => { const pos = [0, 0, 0], idx = []; for (const [a, b] of l) { const p = at(m.pos, a), q = at(m.pos, b), n = pos.length / 3; pos.push(...p, ...q); idx.push(0, n, n + 1); for (let k = 0; k < 3; k++) pos[k] += p[k] / l.length; } return { pos: Float32Array.from(pos), idx: Uint32Array.from(idx) }; });
}
function filled(ms, B, cell) {
  const lo = [9, 9, 9], hi = [-9, -9, -9]; for (const m of ms) for (let i = 0; i < m.pos.length; i++) { const k = i % 3; lo[k] = min(lo[k], m.pos[i]); hi[k] = max(hi[k], m.pos[i]); } const r = .95 * cell, o = lo.map(v => v - 6 * cell), n = hi.map((v, k) => Math.ceil((v + 6 * cell - o[k]) / cell) + 1), g = new Float32Array(n[0] * n[1] * n[2]).fill(3 * cell), id = (x, y, z) => x + n[0] * (y + n[1] * z), been = new Set();
  for (const m of ms) for (let f = 0; f < m.idx.length; f += 3) { const [a, b, c] = [0, 1, 2].map(k => at(m.pos, m.idx[f + k])), q = max(1, Math.ceil(max(len(sub(b, a)), len(sub(c, a)), len(sub(c, b))) / (cell * .4))); for (let i = 0; i <= q; i++) for (let j = 0; j <= q - i; j++) { const p = add(a, add(mul(sub(b, a), i / q), mul(sub(c, a), j / q))), G = p.map((v, k) => round((v - o[k]) / cell)), key = p.reduce((s, v, k) => s * 4096 + floor((v - o[k]) / cell * 3), 0); if (been.has(key)) continue; been.add(key); for (let z = -3; z < 4; z++) for (let y = -3; y < 4; y++) for (let x = -3; x < 4; x++) { const k = id(G[0] + x, G[1] + y, G[2] + z), d = hypot(o[0] + (G[0] + x) * cell - p[0], o[1] + (G[1] + y) * cell - p[1], o[2] + (G[2] + z) * cell - p[2]); if (d < g[k]) g[k] = d; } } }
  const out = new Uint8Array(g.length), st = [0], S6 = [1, -1, n[0], -n[0], n[0] * n[1], -n[0] * n[1]]; out[0] = 1; while (st.length) { const k = st.pop(); for (const s of S6) { const q = k + s; if (q >= 0 && q < g.length && !out[q] && g[q] > 2.45 * cell) { out[q] = 1; st.push(q); } } }
  const near = []; for (let z = -2; z < 3; z++) for (let y = -2; y < 3; y++) for (let x = -2; x < 3; x++) if (x * x + y * y + z * z < 2.6) near.push(id(x, y, z)); const open = out.slice(); for (let k = 0; k < g.length; k++) if (out[k]) for (const s of near) if (k + s >= 0 && k + s < g.length && g[k + s] > r) open[k + s] = 1;
  for (let k = 0; k < g.length; k++) g[k] = open[k] ? r - g[k] : g[k] < r ? r - g[k] + .2 * cell : r;
  const s = gridSurface(g, n, o, cell, 0); for (let i = 0; i < s.pos.length / 3; i++) { const p = at(s.pos, i), c = B.closest(p, .1); if (c && len(sub(c.p, p)) < 1.7 * cell) put(s.pos, i, mix(p, c.p, .9)); } F.normals(s); return s;
}
function bake(name, fig, S, { tris = 2050, mid = [460, 205], rays = 48, share: few = {} } = {}) {
  const hf = framed(fig.hf), toHead = c => hf.to([c[0], c[1] + fig.y0, c[2]]), parts = fig.parts.map(p => (p.cloth && p.rim ? { ...p, m: zipped(p.m, p.rim) } : p)).map(p => ({ ...p, B: F.bvh([p.m]) })), B = F.bvh(parts.map(p => p.m)), things = parts.filter(p => p.thing), ntri = p => p.m.idx.length / 3;
  // what lies close under a garment, away from its openings, nobody sees: it gets no triangles
  const over = parts.map((p, i) => (p.cloth || p.name === 'skin' ? parts.filter((q, j) => q.cloth && j > i) : [])), mid_ = (s => { let x = 0, z = 0, n = 0; for (let i = 0; i < s.m.pos.length; i += 3) { x += s.m.pos[i]; z += s.m.pos[i + 2]; n++; } return [x / n, z / n]; })(parts.find(p => p.name === 'skin') || parts[0]), tall_ = parts.reduce((h, p) => { for (let i = 1; i < p.m.pos.length; i += 3) h = max(h, p.m.pos[i]); return h; }, 0),
    // (close by an opening it stays, but for the hips: under the seam of a shirt come trousers, no skin)
    seam = (i, p) => (parts[i].name === 'skin' && p[1] > .40 * tall_ && p[1] < .66 * tall_ && hypot(p[0] - mid_[0], p[2] - mid_[1]) < .20 * fig.k ? .006 : .035), buried = (i, p, n) => { const o = add(p, mul(n, -.02)); for (const q of over[i]) { const t = q.B.ray(...o, ...n, .065, true); if (t >= .065) continue; const h = q.B.closest(add(o, mul(n, t))), v = q.B.face(h.f).v; if (v.reduce((s, a, k) => s + q.rim[a] * h.w[k], 0) > seam(i, p)) return true; } return false; };
  const face = (m, f) => { const [a, b, c] = [0, 1, 2].map(k => at(m.pos, m.idx[3 * f + k])); return { a, b, c, mid: mul(add(add(a, b), c), 1 / 3), x: cross(sub(b, a), sub(c, a)) }; }, shows = parts.map((p, i) => { if (!over[i].length) return 1; const N = ntri(p), st = max(1, floor(N / 700)); let s = 0, k = 0; for (let f = 0; f < N; f += st) { const { mid, x } = face(p.m, f), A = len(x); s += A; if (!buried(i, mid, norm(x))) k += A; } return max(.04, k / s); });
  // ---- how many triangles each part gets
  const heads = { head: 380, hair: S.hair && (S.hair.tail || /long|bob/.test(S.hair.style)) ? 420 : 330, hat: S.hat && S.hat.style === 'veil' ? 380 : 170, shoes: 150, hand: 250, ...few }, share = T => {
    const o = new Map(), cl = parts.filter(p => p.cloth || p.name === 'skin'), ar = cl.map(p => (areaOf(p.m) * shows[parts.indexOf(p)]) ** .85), as = ar.reduce((a, b) => a + b, 0); let left = T;
    for (const p of things) { const n = ntri(p), a = areaOf(p.m), w = clamp(60 + 420 * a, 60, 260); o.set(p, round(min(n, n > 165 ? w : n))); left -= o.get(p) * .6; } for (const p of parts) if (heads[p.name] && !p.thing) { const w = heads[p.name]; o.set(p, min(ntri(p), w)); left -= min(ntri(p), w); }
    cl.forEach((p, i) => o.set(p, min(ntri(p), max(60, round(left * ar[i] / as))))); return o; };
  const lower = (from, T) => from.map((p, i) => { const s = parts[i], und = (s.coarse || s).under, w = s.name === 'head' ? (c, n, j) => { const q = toHead(c); return und && und[j] < -.0015 ? .02 : q[2] > 2.5 && q[1] < 6.5 && q[1] > -11 ? (q[2] > 6.5 && abs(q[0]) < 3.2 ? 6 : 4) : abs(q[0]) > 7.4 && q[1] > -5 && q[2] < 2.5 ? 3 : .8; } : s.cloth ? (c, n, j) => (s.rim[j] < .004 ? 5 : 1) : s.under ? (c, n, j) => (s.under[j] < -.001 ? .1 : s.under[j] < .0045 ? 3 : 1) : undefined, m = F.decimate(p, min(p.idx.length / 3, round(T.get(s) / shows[i])), w, { paint: 0 }), fine = m.nrm; m.nrm = null; F.normals(m); for (let i = 0; i < m.nrm.length / 3; i++) { const a = at(m.nrm, i), b = at(fine, i); put(m.nrm, i, dot(a, b) < .4 ? b : norm(add(a, b))); } return m; });
  const L0 = lower(parts.map(p => (p.coarse || p).m), share(tris));
  // what lies under another layer goes a little deeper, so that no flat triangle of it comes through
  L0.forEach((m, i) => { const l = !parts[i].cloth && parts[i].part !== 'skin' ? [] : parts.filter((q, j) => q.cloth && j > i); if (!l.length) return; const O = F.bvh(l.map(q => q.m)); for (let v = 0; v < m.pos.length / 3; v++) { const p = at(m.pos, v), n = at(m.nrm, v); const a = .022, t = O.ray(...add(p, mul(n, -a)), ...n, a + .028, false); if (t < a + .028) put(m.pos, v, add(p, mul(n, -max(parts[i].cloth ? .007 : .013, a + .012 - t)))); } });   // (from so far in: also where it already looks out)
  L0.forEach((m, i) => { if (!over[i].length) return; const I = [], O = parts[i].name === 'skin' && F.bvh(L0.filter((q, j) => over[i].includes(parts[j]))), hip = p => O && seam(i, p) < .01 && O.ray(...add(p, mul(norm([p[0] - mid_[0], 0, p[2] - mid_[1]]), -.03)), ...norm([p[0] - mid_[0], 0, p[2] - mid_[1]]), .07, true) < .07;   // (at the hips no skin at all where the shirt itself, as thinned, is near)
    for (let f = 0; f < m.idx.length / 3; f++) { const { a, b, c, mid, x } = face(m, f), n = norm(x), l = [mid, ...[a, b, c].map(p => mix(p, mid, .12)), ...[[a, b], [b, c], [c, a]].map(([p, q]) => mix(mix(p, q, .5), mid, .1))]; if (!l.every(p => buried(i, p, n)) && !(O && l.some(hip))) I.push(m.idx[3 * f], m.idx[3 * f + 1], m.idx[3 * f + 2]); } m.idx = Uint32Array.from(I); });
  // further off somebody is one closed skin about all they wear, its triangles kept along the edges between colours; what they carry stays by itself
  const lows = (() => {
    const worn = parts.filter(p => !p.thing), carried = parts.filter(p => p.thing), W = F.bvh(worn.map(p => p.m)), of = new Map(worn.map(p => [p.m, p])), H = (h => F.picked(h, whole(h, h.idx, 600)))(filled([...worn.map(p => p.m), ...worn.filter(p => p.cloth).flatMap(p => lids(p.m))], W, .0125)), CODE = { skin: [0, 0, 0], hair: [1, 0, 0], hat: [1, 1, 0], top: [0, 1, 0], coat: [0, 0, 1], legs: [1, 0, 1], shoes: [0, 1, 1] }, at_ = p => of.get(W.face(W.closest(p, .2).f).m); H.col = new Float32Array(H.pos.length); for (let i = 0; i < H.pos.length / 3; i++) put(H.col, i, [1, 1, 1]);
    const nH = H.pos.length / 3, lab = Uint8Array.from({ length: nH }, (_, i) => { const p = at(H.pos, i), n = at(H.nrm, i), o = add(p, mul(n, .02)), t = W.ray(...o, ...mul(n, -1), .05, false); return PART[at_(t < .05 ? add(o, mul(n, -t)) : p).part]; }),   // (what one meets first, coming from outside: not the leg that presses against a coat)
      nb = Array.from({ length: nH }, () => []); for (let f = 0; f < H.idx.length; f += 3) for (let k = 0; k < 3; k++) nb[H.idx[f + k]].push(H.idx[f + (k + 1) % 3]);
    for (let r = 0; r < 8; r++) { const o = lab.slice(), n = new Float32Array(16); for (let i = 0; i < nH; i++) { n.fill(0); n[o[i]] = 1.5; for (const j of nb[i]) n[o[j]]++; let b = o[i]; for (let k = 0; k < 16; k++) if (n[k] > n[b]) b = k; lab[i] = b; } }
    { const been = new Uint8Array(nH), isle = []; for (let i = 0; i < nH; i++) { if (been[i]) continue; const l = [i], q = lab[i]; been[i] = 1; for (let h = 0; h < l.length; h++) for (const j of nb[l[h]]) if (!been[j] && lab[j] === q) { been[j] = 1; l.push(j); } if (l.length < (q === PART.legs || q === PART.top || q === PART.coat ? 220 : 90)) isle.push(l); } isle.sort((a, b) => a.length - b.length); for (const l of isle) { const n = new Float32Array(16), q = lab[l[0]]; for (const i of l) for (const j of nb[i]) if (lab[j] !== q) n[lab[j]]++; const b = n.indexOf(max(...n)); if (n[b]) for (const i of l) lab[i] = b; } }   // (specks of trouser on a skirt: folds the skin has bridged)
    const NAME = Object.keys(PART); for (let i = 0; i < nH; i++) put(H.col, i, CODE[NAME.find(n => PART[n] === lab[i])] || [1, 1, 1]);
    const HB = F.bvh([H]), whose = p => { const h = HB.closest(p, .2), v = HB.face(h.f).v; let b = 0; for (let k = 1; k < 3; k++) if (h.w[k] > h.w[b]) b = k; return lab[v[b]]; }, head_ = parts.find(p => p.name === 'head');
    // (somebody's face from further off: what is painted within a centimetre, taken together)
    const seenTone = (p, n) => { const [a, b] = F.onb(n); let s = 0; for (const [u, w] of [[0, 0], [.009, 0], [-.009, 0], [0, .009], [0, -.009]]) { const h = head_.B.closest(add(p, add(mul(a, u), mul(b, w)))), q = head_.B.face(h.f).v; s += painted(head_, S, fig.k, h.p, toHead(h.p), [0, 0, 0], 9, head_.under ? q.reduce((o, v, k) => o + min(head_.under[v], .05) * h.w[k], 0) : 9)[0]; } return s / 5; };
    const heavy = c => { const q = toHead(c); return q[1] > -9 ? (q[2] > 4 && abs(q[0]) < 5 ? 5 : 3) : at_(c).name === 'hand' ? 2 : c[1] < .10 ? 1.6 : 1; };
    return mid.map((T, k) => { const m = F.decimate(H, T, heavy, { paint: .01 }), fine = m.nrm, o = { pos: [], nrm: [], part: [], idx: [], seenTone }; m.nrm = null; F.normals(m); const N = i => { const a = at(m.nrm, i), b = at(fine, i); return dot(a, b) < .3 ? a : norm(add(a, mul(b, .7))); }, ids = new Map(), point = (key, p, n, q) => { if (!ids.has(key)) { ids.set(key, o.part.length); o.pos.push(...p); o.nrm.push(...n); o.part.push(PART[q]); } return ids.get(key); };
      const L = Array.from({ length: m.pos.length / 3 }, (_, i) => whose(at(m.pos, i))), cuts = new Map(), cut = (a, b) => { const x = min(a, b), y = max(a, b), k = x * 4e6 + y; if (!cuts.has(k)) { const p = at(m.pos, x), q = at(m.pos, y); let u = 0, w = 1; for (let i = 0; i < 7; i++) { const t = (u + w) / 2; if (whose(mix(p, q, t)) === L[x]) u = t; else w = t; } const t = clamp((u + w) / 2, .06, .94); cuts.set(k, [mix(p, q, t), norm(mix(N(x), N(y), t))]); } return cuts.get(k); };
      const PN_ = NAME.reduce((l, n) => { l[PART[n]] = n; return l; }, []), one = (v, q) => o.idx.push(...v.map(e => (Array.isArray(e) ? point('x' + e.join() + PN_[q], ...cut(...e), PN_[q]) : point(e + PN_[q], at(m.pos, e), N(e), PN_[q]))));
      for (let f = 0; f < m.idx.length; f += 3) { const v = [0, 1, 2].map(e => m.idx[f + e]), l = v.map(i => L[i]); if (l[0] === l[1] && l[1] === l[2]) { one(v, l[0]); continue; } if (l[0] !== l[1] && l[1] !== l[2] && l[0] !== l[2]) { one(v, whose(mul(v.reduce((s, i) => add(s, at(m.pos, i)), [0, 0, 0]), 1 / 3))); continue; }
        const k = l[0] === l[1] ? 2 : l[1] === l[2] ? 0 : 1, a = v[k], b = v[(k + 1) % 3], c = v[(k + 2) % 3], ab = [min(a, b), max(a, b)], ac = [min(a, c), max(a, c)]; one([a, ab, ac], l[k]); one([ab, b, c], L[b]); one([ab, c, ac], L[b]); }
      o.worn = o.part.length; carried.forEach((s, j) => { const a = areaOf(s.m), w = k ? clamp(9 + 45 * a, 8, 45) : clamp(14 + 90 * a, 10, 90), n = ntri(s), l = F.decimate(s.m, min(n, n > 14 ? round(w) : n), undefined, { paint: 0 }), fine_ = l.nrm; l.nrm = null; F.normals(l); for (const i of l.idx) o.idx.push(point('c' + j + ',' + i, at(l.pos, i), dot(at(l.nrm, i), at(fine_, i)) < .3 ? at(fine_, i) : at(l.nrm, i), s.part)); });
      return o; });
  })();
  // (where a sleeve lies against the side a few triangles of the low mesh have folded over: turned to face the way the cloth there does)
  const upright = l => l.forEach((m, i) => { const s = parts[i]; if (!s.cloth) return; for (let f = 0; f < m.idx.length / 3; f++) { const { mid, x } = face(m, f), h = s.B.closest(mid), v = s.B.face(h.f).v, n = [0, 1, 2].map(k => v.reduce((a, j, e) => a + s.m.nrm[3 * j + k] * h.w[e], 0)); if (v.reduce((a, j, e) => a + abs(s.rim[j]) * h.w[e], 0) > .045 && dot(x, n) < -.35 * len(x) * len(n)) [m.idx[3 * f + 1], m.idx[3 * f + 2]] = [m.idx[3 * f + 2], m.idx[3 * f + 1]]; } }); upright(L0);
  // ---- the near one: charts, and what the fine figure has at each of their dots
  // every sleeve, hem and opening is turned in on itself, so that no cloth ends in a line
  const turned = (m, s, i) => {
    const g = F.groups(m, 1e-5), E = new Map(), into = new Map(), N = new Map(), out = []; for (let f = 0; f < m.idx.length; f += 3) for (let k = 0; k < 3; k++) { const a = m.idx[f + k], b = m.idx[f + (k + 1) % 3], e = min(g[a], g[b]) * 1e6 + max(g[a], g[b]); if (E.has(e)) E.set(e, null); else E.set(e, [a, b, m.idx[f + (k + 2) % 3]]); }
    for (const e of E.values()) if (e && abs(s.rim[m.map[e[0]]]) < .007 && abs(s.rim[m.map[e[1]]]) < .007) { const [a, b, c] = e, p = at(m.pos, a), d = norm(sub(at(m.pos, b), p)), q = sub(at(m.pos, c), p), t = norm(sub(q, mul(d, dot(q, d)))), n = cross(d, t); out.push([a, b]); for (const v of [a, b]) { into.set(v, add(into.get(v) || [0, 0, 0], t)); N.set(v, add(N.get(v) || [0, 0, 0], n)); } }
    const to = new Map(), in_ = v => { if (!to.has(v)) { const n = norm(N.get(v)), p = at(m.pos, v), e = add(add(p, mul(n, -.008)), mul(norm(into.get(v)), .018)), h = s.B.closest(e), q = s.B.face(h.f).v, hn = norm([0, 1, 2].map(k => q.reduce((o, a, j) => o + s.m.nrm[3 * a + k] * h.w[j], 0))), o = dot(sub(e, h.p), hn), k = low.pos.length / 3; to.set(v, k); const w = o > -.007 ? add(e, mul(hn, -.007 - o)) : e; low.pos.push(...p, ...(len(sub(w, p)) < .028 ? w : add(p, mul(n, -.008)))); low.nrm.push(...mul(n, -1), ...mul(n, -1)); } return to.get(v); };
    for (const [p, q] of out) { const a = in_(p), b = in_(q); low.idx.push(b, a, a + 1, b, a + 1, b + 1); low.of.push(i, i); low.plain.push(2, 2); }
  };
  const inside = (s, m, f) => (s.thing && (s.part === 'metal' || areaOf(s.m) < .012) ? 1 : 0), low = { pos: [], nrm: [], idx: [], of: [], plain: [], fine: parts.map(p => (p.part === 'skin' ? (p.name === 'hand' ? 2 : p.name === 'head' ? 1 : 0) : p.part === 'hair' || p.part === 'hat' ? 1 : p.thing ? 4 : LEGWEAR.test(p.name) || p.name === 'shoes' ? 3 : 0)) }; L0.forEach((m, i) => { const b = low.pos.length / 3; low.pos.push(...m.pos); low.nrm.push(...m.nrm); for (let f = 0; f < m.idx.length; f += 3) { low.idx.push(m.idx[f] + b, m.idx[f + 1] + b, m.idx[f + 2] + b); low.of.push(i); low.plain.push(inside(parts[i], m, f)); } if (parts[i].cloth) turned(m, parts[i], i); });
  // points to the millimetre as the file has them, one to a place (of a part, and of a hem's inside), and smooth normals reckoned from them as the
  // set reckons them again
  { const ids = new Map(), P = [], part = [], I = [], of = [], plain = []; for (let f = 0; f < low.of.length; f++) { const k = PART[parts[low.of[f]].part], v = [0, 1, 2].map(e => { const p = at(low.pos, low.idx[3 * f + e]).map(x => round(1000 * x)), s = p.join() + ',' + k + ',' + low.plain[f]; if (!ids.has(s)) { ids.set(s, part.length); P.push(...p.map(x => x / 1000)); part.push(k); } return ids.get(s); }); if (v[0] === v[1] || v[1] === v[2] || v[0] === v[2]) continue; I.push(...v); of.push(low.of[f]); plain.push(low.plain[f]); }
    unneedled(P, I, of, plain); Object.assign(low, { pos: Float32Array.from(P), idx: I, of, plain, part, nrm: joined(P, I) }); }
  const eye = parts.findIndex(p => p.name === 'head'), ahead = hf.dir([0, 0, 1]), charts = charted(low, eye, ahead), chartOf = new Int32Array(low.of.length).fill(-1), order = [], runs = [], fan = Array.from({ length: rays }, (_, i) => { const q = sqrt((i + .5) / rays), a = i * 2.39996; return [q * cos(a), q * sin(a), sqrt(1 - q * q)]; });
  const shade = (p, n, j, off = .0045) => { const [a, b] = F.onb(n), w = noise(p[0] * 531, p[1] * 531, p[2] * 531 + j) * 6.283, cw = cos(w), sw = sin(w), R = .40, o = add(p, mul(n, off)); let occ = 0; for (const h of fan) { const x = h[0] * cw - h[1] * sw, y = h[0] * sw + h[1] * cw, dx = a[0] * x + b[0] * y + n[0] * h[2], dy = a[1] * x + b[1] * y + n[1] * h[2], dz = a[2] * x + b[2] * y + n[2] * h[2]; let t = B.ray(o[0], o[1], o[2], dx, dy, dz, R, false); if (dy < 0) t = min(t, max(0, -o[1] / dy)); if (t < R) occ += 1 - (t / R) ** 2; } return 1 - occ / rays; };
  charts.forEach((c, ci) => c.f.forEach(f => { chartOf[f] = ci; })); const LB = F.bvh([F.mesh(low.pos, Uint32Array.from(low.idx))]), hung = l => {   // (each triangle of a head that lies wholly in one of those charts)
    const by = new Map(); for (let f = 0; f < l.idx.length; f += 3) { const v = [l.idx[f], l.idx[f + 1], l.idx[f + 2]], P = v.map(i => at(l.pos, i)), c = mul(add(add(P[0], P[1]), P[2]), 1 / 3); let k = -1; if ((l.part[v[0]] === PART.skin || l.part[v[0]] === PART.hair) && toHead(c)[1] > -13) { const h = LB.closest(c, .06), ci = h ? chartOf[h.f] : -1, x = norm(cross(sub(P[1], P[0]), sub(P[2], P[0]))); if (ci >= 0 && low.part[low.idx[3 * h.f]] === l.part[v[0]]) { const C = charts[ci], [X, Y, Z] = bearing(C.a, C.b, C.w), d = TEXEL * FINE[C.fine]; if (dot(x, Z) > .25 && P.every(p => { const a = dot(p, X) * d - C.x0, b = dot(p, Y) * d - C.y0; return a > 1 && b > 1 && a < C.W - 1 && b < C.H - 1; })) k = ci; } } const e = by.get(k); if (e) e.push(...v); else by.set(k, [...v]); }
    l.idx = [...by.values()].flat(); l.runs = [...by].map(([k, v]) => ({ n: v.length / 3, c: k < 0 ? null : charts[k], plain: 1 })); };
  charts.forEach((c, ci) => {
    const s = parts[c.of], d = TEXEL * FINE[c.fine], [X, Y, Z] = bearing(c.a, c.b, c.w), { W, H } = c, uv = v => { const p = at(low.pos, v); return [dot(p, X) * d - c.x0, dot(p, Y) * d - c.y0]; }, who = new Int32Array(W * H).fill(-1), best = new Float32Array(W * H).fill(-1e9), bar = new Float32Array(3 * W * H), T = c.f.map(f => { const v = [0, 1, 2].map(k => low.idx[3 * f + k]); return { v, t: v.map(uv) }; });
    for (const { v } of T) order.push(...v); runs.push({ n: T.length, c });
    T.forEach(({ t }, q) => { const A = (t[1][0] - t[0][0]) * (t[2][1] - t[0][1]) - (t[2][0] - t[0][0]) * (t[1][1] - t[0][1]); if (abs(A) < 1e-9) return; const l = [0, 1, 2].map(k => hypot(t[(k + 2) % 3][0] - t[(k + 1) % 3][0], t[(k + 2) % 3][1] - t[(k + 1) % 3][1])); for (let y = max(0, floor(min(t[0][1], t[1][1], t[2][1]) - 1.5)); y < min(H, max(t[0][1], t[1][1], t[2][1]) + 1.5); y++) for (let x = max(0, floor(min(t[0][0], t[1][0], t[2][0]) - 1.5)); x < min(W, max(t[0][0], t[1][0], t[2][0]) + 1.5); x++) { const px = x + .5, py = y + .5, u = ((t[1][0] - px) * (t[2][1] - py) - (t[2][0] - px) * (t[1][1] - py)) / A, w = ((t[2][0] - px) * (t[0][1] - py) - (t[0][0] - px) * (t[2][1] - py)) / A, e = [u, w, 1 - u - w], far = min(...e.map((k, i) => k * abs(A) / l[i])); if (far < -1.45 || far <= best[y * W + x]) continue; best[y * W + x] = far; who[y * W + x] = q; const z = e.map(k => max(k, 0)), S_ = z[0] + z[1] + z[2]; for (let k = 0; k < 3; k++) bar[3 * (y * W + x) + k] = z[k] / S_; } });
    const N = W * H, sx = new Float32Array(N), sy = new Float32Array(N), tone = new Float32Array(N), hi = new Float32Array(N).fill(NaN), ao = new Float32Array(W * H / 4).fill(NaN), hitN = new Float32Array(3 * N), hitP = new Float32Array(3 * N);
    for (let i = 0; i < N; i++) { if (who[i] < 0) continue; const { v } = T[who[i]], p = [0, 0, 0], n = [0, 0, 0]; for (let k = 0; k < 3; k++) for (let j = 0; j < 3; j++) { p[j] += low.pos[3 * v[k] + j] * bar[3 * i + k]; n[j] += low.nrm[3 * v[k] + j] * bar[3 * i + k]; } const m = s.m, h = s.B.closest(p, .06, f => { const a = 3 * m.idx[3 * f], b = 3 * m.idx[3 * f + 1], c = 3 * m.idx[3 * f + 2]; return (m.nrm[a] + m.nrm[b] + m.nrm[c]) * n[0] + (m.nrm[a + 1] + m.nrm[b + 1] + m.nrm[c + 1]) * n[1] + (m.nrm[a + 2] + m.nrm[b + 2] + m.nrm[c + 2]) * n[2] > .3; }) || s.B.closest(p), q = s.B.face(h.f).v, hn = [0, 0, 0], r = [0, 0, 0]; let rim = 9; if (s.rim) rim = 0; q.forEach((a, k) => { for (let j = 0; j < 3; j++) { hn[j] += m.nrm[3 * a + j] * h.w[k]; if (s.rest) r[j] += s.rest[3 * a + j] * h.w[k]; } if (s.rim) rim += s.rim[a] * h.w[k]; }); const [t, up] = painted(s, S, fig.k, h.p, toHead(h.p), r, rim, s.name === 'head' && s.under ? q.reduce((a, v, k) => a + min(s.under[v], .05) * h.w[k], 0) : 9); tone[i] = t; hi[i] = up; put(hitN, i, norm(hn)); put(hitP, i, h.p); }
    for (let y = 0; y < H / 2; y++) for (let x = 0; x < W / 2; x++) { const n = [0, 0, 0], p = [0, 0, 0]; let k = 0; for (const [a, b] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { const i = (2 * y + b) * W + 2 * x + a; if (who[i] < 0) continue; k++; for (let j = 0; j < 3; j++) { n[j] += hitN[3 * i + j]; p[j] += hitP[3 * i + j]; } } if (k) ao[y * W / 2 + x] = shade(mul(p, 1 / k), norm(n), 0); }
    { const w = W / 2, h = H / 2, c0 = ao.slice(); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let a = 0, k = 0; for (let b = -1; b < 2; b++) for (let e = -1; e < 2; e++) { const X_ = x + e, Y_ = y + b; if (X_ < 0 || Y_ < 0 || X_ >= w || Y_ >= h) continue; const v = c0[Y_ * w + X_]; if (v === v) { const g = (e ? 1 : 2) * (b ? 1 : 2); a += v * g; k += g; } } if (c0[y * w + x] === c0[y * w + x]) ao[y * w + x] = a / k; } }
    // the slopes, as the shader has them: in the frame of the chart's own two ways on the surface and the low mesh's smooth normal
    for (let i = 0; i < N; i++) { if (who[i] < 0) continue; const { v, t } = T[who[i]], n = [0, 0, 0]; for (let k = 0; k < 3; k++) for (let j = 0; j < 3; j++) n[j] += low.nrm[3 * v[k] + j] * bar[3 * i + k]; const Nn = norm(n), x = i % W, y = floor(i / W), H_ = (a, b) => (a >= 0 && b >= 0 && a < W && b < H && hi[b * W + a] === hi[b * W + a] ? hi[b * W + a] : hi[i]), gx = (H_(x + 1, y) - H_(x - 1, y)) * d / 2, gy = (H_(x, y + 1) - H_(x, y - 1)) * d / 2;
      const p0 = at(low.pos, v[0]), e1 = sub(at(low.pos, v[1]), p0), e2 = sub(at(low.pos, v[2]), p0), a = cross(e2, Nn), b = cross(Nn, e1); let Tx = add(mul(a, t[1][0] - t[0][0]), mul(b, t[2][0] - t[0][0])), Ty = add(mul(a, t[1][1] - t[0][1]), mul(b, t[2][1] - t[0][1])); const k = 1 / sqrt(max(dot(Tx, Tx), dot(Ty, Ty), 1e-20)); Tx = mul(Tx, k); Ty = mul(Ty, k);
      const G = norm(sub(at(hitN, i), add(mul(X, gx), mul(Y, gy)))), C = cross(Ty, Nn), D_ = dot(Tx, C) || 1e-9, m = [dot(G, C) / D_, dot(G, cross(Nn, Tx)) / D_, dot(G, cross(Tx, Ty)) / D_], l = hypot(...m), z = m[2] / l; let u = m[0] / l, w = m[1] / l; if (z < .15) { const e = .988 / (hypot(u, w) || 1); u *= e; w *= e; } sx[i] = u; sy[i] = w; }
    // past the edge the nearest dots go on, so that nothing foreign is drawn in
    const spread = (a, w, h, on) => { const S1 = new Uint8Array(w * h); for (let i = 0; i < w * h; i++) S1[i] = on(i) ? 1 : 0; for (let r = 0; r < 8; r++) { const o = S1.slice(); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; if (o[i]) continue; const l = []; if (x && o[i - 1]) l.push(i - 1); if (x < w - 1 && o[i + 1]) l.push(i + 1); if (y && o[i - w]) l.push(i - w); if (y < h - 1 && o[i + w]) l.push(i + w); if (l.length) { S1[i] = 1; for (const A of a) A[i] = l.reduce((s, j) => s + A[j], 0) / l.length; } } } const m = a.map(A => { let s = 0, k = 0; for (let i = 0; i < w * h; i++) if (S1[i]) { s += A[i]; k++; } return k ? s / k : 0; }); for (let i = 0; i < w * h; i++) if (!S1[i]) a.forEach((A, q) => { A[i] = m[q]; }); };
    spread([sx, sy, tone], W, H, i => who[i] >= 0); spread([ao], W / 2, H / 2, i => ao[i] === ao[i]); Object.assign(c, { nx: sx, ny: sy, tone, ao }); delete c.f; delete c.k;
  });
  for (const k of [1, 2]) { let n = 0; low.plain.forEach((p, f) => { if (p === k) { n++; order.push(low.idx[3 * f], low.idx[3 * f + 1], low.idx[3 * f + 2]); } }); if (n) runs.push({ n, plain: k }); }   // (what needs no picture: rods, and the inside of a hem)
  // ---- the middle distance, and further: their shade and paint at their points
  const lv = [{ pos: low.pos, nrm: low.nrm, part: Uint8Array.from(low.part), idx: Uint32Array.from(order), runs }, ...lows.map((l, li) => { if (!li) hung(l); const ao = [], tone = [], hair = PART.hair, shoes = PART.shoes; l.part.forEach((q, k) => { const p = at(l.pos, k); ao.push(shade(p, at(l.nrm, k), 1, .012)); tone.push(q === PART.skin && toHead(p)[1] > -13 && k < l.worn ? l.seenTone(p, at(l.nrm, k)) : q === hair ? .92 + .2 * noise(p[0] * 40, p[1] * 9, p[2] * 40) : q === shoes && p[1] < .015 ? .6 : .97); }); return { pos: Float32Array.from(l.pos), nrm: Float32Array.from(l.nrm), part: Uint8Array.from(l.part), idx: Uint32Array.from(l.idx), ao: Float32Array.from(ao), tone: Float32Array.from(tone), ...(l.runs ? { runs: l.runs } : {}) }; })];
  return { name, lv, charts, chest: fig.chest, tall: S.tall, hands: fig.hands };
}
// kept between runs where FUTURE_CACHE names a folder: a figure is made again when its line above or the code above has changed, its baking when that has
const OPT = { her: { tris: 2700 }, wheel: { tris: 2800 }, pram: { tris: 2500 } };
export async function people(names, only, WHO = PEOPLE, more = '') {   // (WHO: other people than the square's, and what else they hang on)
  const { createHash } = await import('node:crypto'), v8 = await import('node:v8'), dir = process.env.FUTURE_CACHE, code = fs.readFileSync(fileURLToPath(import.meta.url), 'utf8'), cut = (a, b) => code.slice(code.indexOf('// ' + '='.repeat(64) + ' ' + a), code.indexOf('// ' + '='.repeat(64) + ' ' + b)), c1 = cut('small', 'the people') + sculpt + stripped + thick + whole + hull + more, c2 = cut('thinner', 'the square'), out = [], sha = (...a) => createHash('sha1').update(a.join()).digest('hex').slice(0, 14);
  const kept = (what, key, make) => { const f = dir && path.join(dir, `${what}-${key}.bin`); if (f && fs.existsSync(f)) return only ? null : v8.deserialize(fs.readFileSync(f)); const o = make(); if (f) { fs.mkdirSync(dir, { recursive: true }); fs.writeFileSync(f + '.part', v8.serialize(o)); fs.renameSync(f + '.part', f); } return o; };
  for (const n of names) {
    const { opt = OPT[n], ...who } = WHO[n], S = WHO[n], h1 = sha(c1, JSON.stringify(who)), h2 = sha(h1, c2, JSON.stringify(opt));
    out.push(kept(n + '-baked', h2, () => { const t = Date.now(), hold = only; only = false; const fig = kept(n, h1, () => sculpt(S, Object.keys(WHO).indexOf(n) + 1)); only = hold; const t1 = Date.now(), b = bake(n, fig, S, opt); console.log(`${n}: ${fig.parts.reduce((a, p) => a + p.m.idx.length / 3, 0)} fine triangles; ${b.lv.map(l => l.idx.length / 3 + ' triangles, ' + l.pos.length / 3 + ' points').join('; ')}; ${b.charts.length} charts, ${round(b.charts.reduce((a, c) => a + c.W * c.H, 0) / 1000)}k dots (${((t1 - t) / 1000).toFixed(0)} s, ${((Date.now() - t1) / 1000).toFixed(0)} s)`); return b; }));
  }
  return out;
}
// ================================================================ the square ==
// the fine figures by themselves, from where people() keeps them, or made again (life.mjs binds the thin ones to their bones by them)
export async function sculpted(names, WHO = PEOPLE, more = '') {
  const { createHash } = await import('node:crypto'), v8 = await import('node:v8'), dir = process.env.FUTURE_CACHE, code = fs.readFileSync(fileURLToPath(import.meta.url), 'utf8'), cut = (a, b) => code.slice(code.indexOf('// ' + '='.repeat(64) + ' ' + a), code.indexOf('// ' + '='.repeat(64) + ' ' + b)), c1 = cut('small', 'the people') + sculpt + stripped + thick + whole + hull + more;
  return names.map(n => { const { opt, ...who } = WHO[n], f = dir && path.join(dir, `${n}-${createHash('sha1').update([c1, JSON.stringify(who)].join()).digest('hex').slice(0, 14)}.bin`); return f && fs.existsSync(f) ? v8.deserialize(fs.readFileSync(f)) : sculpt(WHO[n], Object.keys(WHO).indexOf(n) + 1); });
}
const byName = {}, turn = (p, y) => { const c = cos(y), s = sin(y); return [p[0] * c + p[2] * s, p[1], -p[0] * s + p[2] * c]; };
const SUN = norm([-.80, .44, .40]);   // the square's light: low, from the left (its shadows run twice a person's height)
const hexs = l => l.split(' ').map(h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)));
const TONE = { light: hexs('#c89f86 #bf9176 #b98a72 #caa68f'), mid: hexs('#c08e6b #ad7a58 #b98a62'), dark: hexs('#7c5039 #65402d #8d5f45 #523327') };
const HAIR = { dark: hexs('#1d1715 #221a17 #2b1f19'), fair: hexs('#2b1f19 #3f2c20 #553a26 #5f4630 #7b6347 #342620'), grey: hexs('#a9a59d #8b8781 #c4bfb5 #77736f') };
const COAT = hexs('#23262e #2c3547 #35404f #4a4a50 #5d564d #6b5f52 #767b85 #3b4540 #53403b #4d5566 #2a2c31 #665a4a'), PALE = hexs('#aca597 #a08f72 #929ba5 #b4afa5'), WARM = hexs('#7c5a45 #6e473f #7d6a42 #4f6673 #566450');
const LEGS = hexs('#22252c #2a3142 #33373f #4b4640 #2e3a50 #575046 #1e2026 #3e4a5e'), SHOE = hexs('#1b1a1c #29211d #4c3a2d #232428'), TRIM = hexs('#b9b2a6 #c3c8ce #8a9bb0 #cbbfae #6f7a88'), ACC = hexs('#7c4236 #54697d #8c7036 #3b4a40 #8f7f74 #3a3f4d');
// what colour each part of one person is: PART's order, four bytes each (square-root colour, roughness)
export function dress(S, r, o = {}) {
  const P = l => l[floor(r() * l.length)], k = S.who.kin || [.05, .15, .8], tone = k[0] > .6 ? 'dark' : k[0] > .3 ? 'mid' : k[1] > .8 ? 'light' : r() < .75 ? 'light' : 'mid', q = r(), coat = o.coat || (q < .70 ? P(COAT) : q < .86 ? P(PALE) : P(WARM)), hair = o.hair || (S.who.age > 60 ? P(HAIR.grey) : k[0] > .5 || k[1] > .5 ? P(HAIR.dark) : S.who.age > 48 && r() < .5 ? P(HAIR.grey) : P(HAIR.fair)), top = o.top || (r() < .55 ? P(COAT) : r() < .5 ? P(PALE) : P(WARM)), kid = S.who.age < 13;
  const c = { skin: [P(TONE[tone]), .52], hair: [hair, .86], top: [kid && r() < .6 ? P(WARM) : top, .86], legs: [o.legs || P(LEGS), .88], shoes: [o.shoes || (kid || r() < .16 ? P(PALE) : P(SHOE)), .55], coat: [kid && r() < .5 ? P(WARM) : coat, .84], accent: [o.accent || P(ACC), .62], dark: [[30, 31, 35], .55], pale: [[196, 192, 184], .6], metal: [[150, 153, 158], .34], trim: [o.trim || P(TRIM), .84], sole: [[40, 38, 38], .7], hat: [S.hat && S.hat.style === 'veil' ? P(hexs('#5d6c7c #8f7f74 #4a4a50 #7a5a5c #a79a88')) : P(COAT), .88], wood: [[121, 92, 66], .6], screen: [[34, 40, 52], .25] };
  const out = new Uint8Array(60); for (const n in PART) { out.set(c[n][0], 4 * PART[n]); out[4 * PART[n] + 3] = round(255 * c[n][1]); } return out;
}
// a placed person as a mesh in the scene's metres. p: { f, lv, x, z, yaw, s, flip }
function placed(p) { const l = p.f.lv[p.lv], n = l.pos.length / 3, m = { pos: new Float32Array(3 * n), nrm: new Float32Array(3 * n), idx: l.idx, part: l.part, p }, g = p.flip ? -1 : 1; for (let i = 0; i < n; i++) { const a = at(l.pos, i), b = at(l.nrm, i); a[0] *= g; b[0] *= g; const q = turn(mul(a, p.s), p.yaw); put(m.pos, i, [q[0] + p.x, q[1], q[2] + p.z]); put(m.nrm, i, turn(b, p.yaw)); } return m; }
const tris = m => F.mesh(m.pos, m.p.flip ? m.idx.map((v, i) => m.idx[i % 3 === 1 ? i + 1 : i % 3 === 2 ? i - 1 : i]) : m.idx, { nrm: m.nrm });
// how much of a light each point of a square of ground sees: figures' triangles thrown onto it, sample by sample. A sample: { d }
// (a direction) or { at } (a point, metres). N by N, `half` metres each way about (cx, cz)
function thrown(ms, N, half, cx, cz, samples) {
  const sum = new Float32Array(N * N), mark = new Int32Array(N * N).fill(-1), k = N / 2 / half; let sid = 0; const X = new Float64Array(8), Z = new Float64Array(8);
  for (const s of samples) { const jx = ((sid * .618) % 1) - .5, jz = ((sid * .383) % 1) - .5, w = s.w === undefined ? 1 / samples.length : s.w;
    const pr = p => { if (s.d) { const t = p[1] / s.d[1]; return [p[0] - s.d[0] * t, p[2] - s.d[2] * t]; } const t = s.at[1] / (s.at[1] - p[1]); return [s.at[0] + (p[0] - s.at[0]) * t, s.at[2] + (p[2] - s.at[2]) * t]; };
    for (const m of ms) for (let f = 0; f < m.idx.length; f += 3) {
      let P = [at(m.pos, m.idx[f]), at(m.pos, m.idx[f + 1]), at(m.pos, m.idx[f + 2])];
      if (s.at) { const top = s.at[1] - .03; if (P.every(p => p[1] > top)) continue; if (P.some(p => p[1] > top)) { const o = []; for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length]; if (a[1] <= top) o.push(a); if ((a[1] <= top) !== (b[1] <= top)) o.push(mix(a, b, (top - a[1]) / (b[1] - a[1]))); } P = o; } }
      let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; const n = P.length; for (let i = 0; i < n; i++) { const q = pr(P[i]); X[i] = (q[0] - cx) * k + N / 2 + jx; Z[i] = (q[1] - cz) * k + N / 2 + jz; x0 = min(x0, X[i]); x1 = max(x1, X[i]); z0 = min(z0, Z[i]); z1 = max(z1, Z[i]); }
      x0 = max(0, floor(x0)); z0 = max(0, floor(z0)); x1 = min(N - 1, Math.ceil(x1)); z1 = min(N - 1, Math.ceil(z1)); if (x0 > x1 || z0 > z1) continue;
      let ar = 0; for (let i = 0; i < n; i++) { const j = (i + 1) % n; ar += X[i] * Z[j] - X[j] * Z[i]; } const g = ar < 0 ? -1 : 1;
      for (let z = z0; z <= z1; z++) for (let x = x0; x <= x1; x++) { const o = z * N + x; if (mark[o] === sid) continue; let inn = true; for (let i = 0; i < n && inn; i++) { const j = (i + 1) % n; if (g * ((X[j] - X[i]) * (z + .5 - Z[i]) - (x + .5 - X[i]) * (Z[j] - Z[i])) < -1e-9) inn = false; } if (inn) { mark[o] = sid; sum[o] += w; } }
    }
    sid++; }
  return sum;
}
const disc = (d, spread, n) => { const [a, b] = F.onb(d); return Array.from({ length: n }, (_, i) => { const r = spread * sqrt((i + .5) / n), t = i * 2.39996; return norm(add(d, add(mul(a, r * cos(t)), mul(b, r * sin(t))))); }); };
const dome = n => Array.from({ length: n }, (_, i) => { const r = sqrt((i + .5) / n * .985), t = i * 2.39996; return { d: [r * cos(t), sqrt(1 - r * r), r * sin(t)] }; });
const { execFileSync } = await import('node:child_process');
// (a picture of one number a dot, to so many kB: the converter here takes no quality for WebP, only a size)
const picture = (v, N, M, kb) => { const b = Buffer.alloc(N * M); for (let i = 0; i < N * M; i++) b[i] = round(255 * clamp(v[i], 0, 1)); return execFileSync('convert', ['-size', `${N}x${M}`, '-depth', '8', 'gray:-', '-define', 'webp:method=6', '-define', 'webp:pass=8', '-define', 'webp:target-size=' + kb * 1024, 'webp:-'], { input: b, maxBuffer: 1 << 28 }); };
// how much of a light a figure's points get: a few rays each, from just off the cloth
function seen(m, B, dirs, off, far = 40) { const n = m.pos.length / 3, o = new Float32Array(n); for (let i = 0; i < n; i++) { const p = at(m.pos, i), N = at(m.nrm, i); if (N[0] * dirs[0][0] + N[1] * dirs[0][1] + N[2] * dirs[0][2] < -.35) { o[i] = 0; continue; } const c = add(p, mul(N, off)); let s = 0; for (const d of dirs) if (B.ray(c[0], c[1], c[2], d[0], d[1], d[2], far, true) >= far) s++; o[i] = s / dirs.length; } return o; }

// who stands where in the square, metres from her (x right, z to the viewer), yaw in degrees (0 faces the viewer)
const NEAR = [
  ['her', 0, 0, -20], ['walker', 1.55, .95, 68], ['coat', -1.45, -.75, 205], ['fold', 2.95, -1.25, -72], ['pockets', 1.95, -1.75, 92], ['tall', 2.75, -2.35, 6],
  ['mum', -3.05, 1.55, 28], ['child', 0, 0, 28, 'mum'], ['stick', -4.7, -.75, 74], ['wheel', 4.15, 2.55, -48], ['hips', 5.15, 1.75, -122, 1], ['boy', -1.95, 4.3, 52], ['veil', -2.75, -3.05, 62], ['mug', -1.85, -3.3, -58, 1],
  ['pack', 5.3, -.65, -82], ['clasp', -6.35, 1.75, 66], ['behind', -6.95, 2.65, 72], ['ear', 5.9, 4.6, 214], ['bag', -.35, -4.55, 138], ['kneel', -5.0, 4.2, 96], ['run', -4.12, 4.28, -88], ['cup', .85, -6.1, 40], ['girl', 3.35, 4.3, -60, 1], ['arms', 1.75, -5.7, -88],
  ['pack', -3.3, 9.7, 82], ['bag', -4.2, 8.9, 84], ['point', 7.5, 9.3, 214], ['chin', 8.4, 8.5, -78], ['open', 7.2, 8.2, 52, 1], ['lean', -8.7, 6.9, 40], ['teen', -9.4, 11.6, 118], ['hips', 3.9, 7.4, 160],
];
// Who is caught in mid-step cannot stay: STRIDE. Whoever has such a pose is taken off again once everybody has their place (`still`, below), and the
// ones who truly walk come in: each round and round on a way of its own, where nobody stands (`WAYS`: closed ways, metres; `GO`: who, on which way, how
// far along it at the start (0 to 1), how far left of its middle; every round takes ROUND seconds, so that whoever does not meet once never does)
const STRIDE = /^(walker|pack|ear|stroll)$/, ROUND = 46;
const WAYS = [
  [[11.2, 2.9], [9.4, 5.2], [5.6, 6], [1.6, 6.1], [-2.6, 6.15], [-6.2, 6], [-8.6, 4.9], [-9, 2.2], [-8.2, -0.4], [-6.6, -1.8], [-4.4, -2.1], [-2.2, -2.02], [-0.4, -2.75], [1.6, -3.55], [3.8, -3.05], [6.6, -1.35], [9.4, -0.4], [11, 0.8]],
  [[11, -1.4], [10.7, -5.2], [8.6, -7.25], [5, -7.5], [0.8, -7.75], [-2.8, -6.7], [-5.8, -6.2], [-9, -6.4], [-11.3, -5.4], [-11.2, -3.5], [-9, -2.6], [-6.6, -2.3], [-4.4, -2.1], [-2.2, -2.02], [-0.4, -2.75], [1.6, -3.55], [3.8, -3.05], [6.6, -1.35], [9.2, -0.3]]];
const GO = [['walker', 0, .350, -.35], ['stroll', 0, .350, .35], ['ear', 0, .7395, -.1], ['pack', 1, .328, 0], ['pack', 1, .639, 0, { flip: true, lv: 1 }]];
const TAKEN = [1, 14, 17, 24], SWAP = { walker: ['pockets', 'cup', 'strap'], pack: ['strap', 'mug', 'open'], ear: ['tall', 'clasp', 'lean'], stroll: ['mug'] };   // (who of NEAR goes: the four who were walking there; who comes for one of them further off)
// a closed way through these points, no kinks where they lie close together, as so many steps of the same length (sets/crowd.js goes along it)
export function way(C, n = 256) {
  const p = [], N = C.length, h = (a, b) => sqrt(hypot(b[0] - a[0], b[1] - a[1])); for (let i = 0; i < N; i++) { const a = C[(i + N - 1) % N], b = C[i], d = C[(i + 1) % N], e = C[(i + 2) % N], A = h(a, b), B = h(b, d), E = h(d, e), m1 = [0, 1].map(k => B * ((b[k] - a[k]) / A - (d[k] - a[k]) / (A + B) + (d[k] - b[k]) / B)), m2 = [0, 1].map(k => B * ((d[k] - b[k]) / B - (e[k] - b[k]) / (B + E) + (e[k] - d[k]) / E)); for (let j = 0; j < 64; j++) { const t = j / 64, t2 = t * t, t3 = t2 * t; p.push([0, 1].map(k => (2 * t3 - 3 * t2 + 1) * b[k] + (t3 - 2 * t2 + t) * m1[k] + (3 * t2 - 2 * t3) * d[k] + (t3 - t2) * m2[k])); } }
  const M = p.length, s = [0]; for (let i = 0; i < M; i++) s.push(s[i] + hypot(p[(i + 1) % M][0] - p[i][0], p[(i + 1) % M][1] - p[i][1])); const o = []; let k = 0; for (let i = 0; i < n; i++) { const d = s[M] * i / n; while (s[k + 1] < d) k++; const f = (d - s[k]) / (s[k + 1] - s[k]), a = p[k], b = p[(k + 1) % M]; o.push([a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]); } o.len = s[M]; return o;
}
const WALK = 'walker coat pack behind ear bag walker coat bag pack pram stick'.split(' '), TALK = 'fold pockets veil tall mug elder point cup arms hips chin open clasp hips open veil wheel'.split(' '), ALONE = 'teen boy lean strap clasp tablet girl pockets lean teen'.split(' ');
const HAZE = 430, ONE = 100, ROW = 16;   // metres: where the haze has everything; how far people stand as single pictures; beyond, a picture is a row of this many
const EYES = [[1.8, 2.8, 10.8], [8.1, 10.7, 22.1], [11.2, 14.4, 33.8]];   // where the three views look from, metres
// nobody stands in mid-step: whoever was walking there stops, as somebody else, and turns to who is next to them; and the ways are kept clear
function still(all, n0) {
  const r = rng(4099), ways = WAYS.map(w => way(w, 512)); all.forEach((q, i) => { if (TAKEN.includes(i) || (i >= n0 && ways.some(w => w.some(p => hypot(p[0] - q.x, p[1] - q.z) < 1.05)))) q.gone = true; });
  const here = all.filter(q => !q.gone); for (const q of here) if (STRIDE.test(q.n)) { const l = SWAP[q.n]; q.n = l[floor(r() * l.length)]; q.f = byName[q.n]; }
  for (const q of here) if (q.goes) { let b = null, d = 1.95; for (const e of here) if (e !== q && hypot(e.x - q.x, e.z - q.z) < d) { d = hypot(e.x - q.x, e.z - q.z); b = e; } q.yaw = b ? atan2(b.x - q.x, b.z - q.z) + (r() - .5) * .8 : q.yaw + (r() - .5) * 1.6; }
}
function crowd(P) {
  for (const p of P) byName[p.name] = p; const r = rng(20271), all = [], cell = new Map(), key = (x, z) => floor(x) + 4096 * floor(z), R = d => d * PI / 180;
  const free = (x, z, d) => { for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (const q of cell.get(key(x + i, z + j)) || []) if (hypot(q.x - x, q.z - z) < d) return false; return true; }, here = q => { const k = key(q.x, q.z), l = cell.get(k); if (l) l.push(q); else cell.set(k, [q]); };
  const put1 = (n, x, z, yaw, o = {}) => { const f = byName[n], q = { f, n, was: n, x, z, yaw, s: o.s || .97 + .06 * r(), flip: !!o.flip, lv: 0, kid: PEOPLE[n].who.age < 13, goes: !!o.goes }; if (o.free !== false && !free(x, z, o.gap || .62)) return null; here(q); all.push(q); return q; };
  for (const [n, x, z, y, o] of NEAR) { if (o === 'mum') { const m = byName.mum, c = byName.child, M = all.find(q => q.n === 'mum'), hm = PEOPLE.mum.pose.arm.R.h, hc = PEOPLE.child.pose.arm.L.h, d = turn([hm[0] - hc[0], 0, hm[2] - hc[2]], M.yaw); put1(n, M.x + d[0], M.z + d[2], M.yaw, { s: 1, free: false }); } else put1(n, x, z, R(y), { s: 1, flip: o === 1, free: false }); }
  // the rest: knots of two to five, people alone, and streams of walkers, where a slow noise says the square is full; lanes stay empty,
  // and so does the way from the nearer of the two places it is seen from
  const lane = (x, z) => { const a = abs(x * .36 + z * .93 + 9 + 4 * sin(x * .05)), b = abs(x * .80 - z * .60 - 21 + 5 * sin(z * .04)), toEye = z > 0 ? min(abs(x - z * .26), hypot(x - 1.9, z - 10.8) - 3.6) : 9; return min(smooth(.6, 2.6, a % 46), smooth(.6, 2.6, b % 57), smooth(.7, 1.5, toEye)); };
  const full = (x, z) => smooth(.34, .62, .55 * noise(x / 11 + 7, z / 11, 3) + .45 * noise(x / 37, z / 37 + 5, 8)) * .88 + .12, side = (x, z) => { const a = abs(atan2(x, -z)); return a < 1.2 ? 1 : lerp(1, .8, smooth(1.2, 1.9, a)); };
  const talkers = n => { const l = []; while (l.length < n) { const k = TALK[floor(r() * TALK.length)]; if (!l.includes(k)) l.push(k); } return l; };
  const knot = (x, z) => { const q = r(); if (q < .12) { const y = r() * 6.28, M = put1('mum', x, z, y); if (M) { const hm = PEOPLE.mum.pose.arm.R.h, hc = PEOPLE.child.pose.arm.L.h, d = turn([hm[0] - hc[0], 0, hm[2] - hc[2]].map(v => v * M.s), y); put1('child', x + d[0], z + d[2], y, { s: M.s, free: false }); } return; }
    if (q < .16) { const y = r() * 6.28, d = turn([0, 0, 1.15], y); if (put1('kneel', x, z, y)) put1(r() < .5 ? 'run' : 'toddler', x + d[0], z + d[2], y + PI, { gap: .4 }); return; }
    const n = r() < .5 ? 2 : r() < .6 ? 3 : r() < .6 ? 4 : 5, rad = [0, 0, .46, .56, .70, .82][n], a0 = r() * 6.28; talkers(n).forEach((k, i) => { const a = a0 + i / n * 2 * PI + (r() - .5) * .4, d = rad * (.9 + .3 * r()); put1(k, x + d * sin(a), z + d * cos(a), a + PI + (r() - .5) * .6, { flip: r() < .5, gap: .5 }); }); };
  const stream = (x, z) => { const y = R([82, -96, 12, 190, 74, -84][floor(r() * 6)]) + (r() - .5) * .3, n = 1 + floor(r() * r() * 4); for (let i = 0; i < n; i++) { const d = turn([(i % 2) * .78 + (r() - .5) * .2, 0, -floor(i / 2) * 1.5 - (i % 2) * .25 * r()], y); put1(WALK[floor(r() * WALK.length)], x + d[0], z + d[2], y + (r() - .5) * .14, { flip: r() < .5, goes: true }); } };
  // (further off no lane at all: clearings with ragged edges, and people strung out between them, as a crowd leaves them)
  const gaps = (x, z) => { const u = x + 9 * noise(x / 23, z / 23, 21), v = z + 9 * noise(x / 23 + 40, z / 23, 22), a = noise(u / 15 + 3, v / 9 + 11, 5), b = noise(u / 44 + 9, v / 25 + 2, 6); return smooth(.30, .52, a) * smooth(.26, .50, b); };
  const n0 = all.length; let t = 0; while (all.length < 146 && t++ < 4e5) { const a = r() * 2 * PI, d = sqrt(lerp(6.5 * 6.5, 23 * 23, r())), x = d * sin(a), z = d * cos(a); if (r() > full(x, z) * side(x, z) * lane(x, z)) continue; const q = r(); if (q < .46) knot(x, z); else if (q < .78) stream(x, z); else put1(ALONE[floor(r() * ALONE.length)], x, z, r() * 6.28, { flip: r() < .5 }); }
  const off = q => min(...EYES.map(e => hypot(q.x - e[0], e[1] - 1, q.z - e[2]))), nn = all.length; all.forEach((q, i) => { q.lv = i < n0 && hypot(q.x, q.z) < 6.1 ? 0 : off(q) < 20 ? 1 : 2; });
  // far off, as pictures: one by one as dense as the figures end, then closer and closer; then whole rows, to where the haze has
  // everything. Always in patches, never evenly
  const dust = [], rows = [], dense = d => lerp(lerp(.115, .19, smooth(23, 70, d)), .225, smooth(90, 240, d)), A = 1.5;
  const spread = (d0, d1, most, fn) => { const n = round(A * (d1 * d1 - d0 * d0) * most); for (let i = 0; i < n; i++) { const a = (r() - .5) * 2 * A, d = sqrt(lerp(d0 * d0, d1 * d1, r())), x = d * sin(a), z = -d * cos(a); if (r() * most < fn(x, z, d, abs(a))) return_(x, z, d); } }; let return_;
  return_ = (x, z, d) => { const n = 1 + floor(r() * r() * 4); for (let i = 0; i < n; i++) { const q = { x: x + (r() - .5) * 1.2 * sqrt(n), z: z + (r() - .5) * 1.2 * sqrt(n) }; if (hypot(q.x, q.z) < 22.6 || !free(q.x, q.z, .48)) continue; here(q); dust.push(q); } };
  spread(23, ONE + 14, .24, (x, z, d, a) => (1 - smooth(ONE - 10, ONE + 14, d)) * dense(d) / 1.65 * 1.72 * full(x, z) * lerp(1, .4, smooth(.8, 1.5, a)) * lerp(lane(x, z), 1, smooth(23, 34, d)) * lerp(1, gaps(x, z), smooth(23, 34, d))); const near1 = dust.length;
  return_ = (x, z) => rows.push({ x, z, row: true }); spread(ONE - 4, HAZE, .25 / ROW, (x, z, d, a) => dense(d) / ROW * 1.25 * lerp(.45, 1, smooth(ONE - 4, ONE + 60, d)) * (.10 + 1.25 * smooth(.34, .62, noise(x / 60, z / 34, 4)) * (.35 + .65 * smooth(.36, .56, noise(x / 21 + 5, z / 15, 14)))) * lerp(1, .25, smooth(.75, 1.4, a)));
  // one in twenty-seven, at random: she is the first; nobody lights within twelve metres of her
  const near = [...all.slice(1), ...dust].filter(q => hypot(q.x - all[0].x, q.z - all[0].z) > 12), some = nn + near1 + ROW * rows.length, mix_ = l => l.map(q => [r(), q]).sort((a, b) => a[0] - b[0]).map(e => e[1]), ln = round((nn + near1) / 27) - 1, lf = round((some - 27 * (ln + 1)) / 26), N = some + lf;   // (the lit ones far off stand by themselves, a little before their row)
  for (let i = 0; i < lf; i++) { const w = rows[floor(r() * rows.length)], d = hypot(w.x, w.z), u = (r() - .5) * 7.4; dust.push({ x: w.x - w.z / d * u - w.x / d * (.4 + r()), z: w.z + w.x / d * u - w.z / d * (.4 + r()), on: true }); }
  all[0].lit = 0; for (const q of [...mix_(near).slice(0, ln), ...dust.filter(q => q.on)]) { const d = hypot(q.x, q.z); q.lit = clamp(.10 + .78 * (min(d, HAZE) / HAZE) ** .55 + .07 * (r() - .5), .06, .93); }
  still(all, n0); const once = all.slice();
  // (whoever stands further from all three views than a picture's own dots reach is a picture too: placed with the figures, drawn with the crowd)
  const flat = new Set(all.filter((q, i) => i && off(q) > 24 && CARDS.includes(q.n))); for (const q of flat) dust.push({ x: q.x, z: q.z, lit: q.lit, is: q.n });
  // (those who stand within the houses of the city's square come first: they are there from the start, src/models/city.mjs)
  const inside = q => max(abs(.966 * q.x - .259 * q.z), abs(.259 * q.x + .966 * q.z + 2.5)) < 31, home = dust.filter(inside), away = dust.filter(q => !inside(q));
  const figs_ = all.filter(q => !flat.has(q) && !q.gone), go = GO.map(([n, w, at, side, o], i) => ({ f: byName[n], n, x: 0, z: 0, yaw: 0, s: 1, lv: 0, flip: false, ...o, walk: i + 1 }));
  return { all: [...figs_, ...go], once: once.filter(q => !flat.has(q)), near: n0 - TAKEN.length, dust: [...home, ...away, ...rows], nn: figs_.length + go.length, near1: near1 + flat.size, rows: rows.length, N, want: ln + lf + 1, home: home.length };
}
// ---- the pictures of far people: 48 of them, each 64 by 128 dots, drawn from the near figures with all their paint, as the wide view has them.
// Red: the light on what covers the upper body, green: on legs, shoes and hair, blue: on skin and pale things; alpha: the figure
const dot4 = (c, k, u, v) => { const h = k === 'ao' ? 2 : 1, W = c.W / h, H = c.H / h, x = clamp(u / h - .5, 0, W - 1.001), y = clamp(v / h - .5, 0, H - 1.001), i = floor(x), j = floor(y), f = x - i, g = y - j, a = c[k]; return (a[j * W + i] * (1 - f) + a[j * W + i + 1] * f) * (1 - g) + (a[(j + 1) * W + i] * (1 - f) + a[(j + 1) * W + i + 1] * f) * g; };
const CARDS = 'walker coat fold pockets tall veil elder bag her ear hips pack mum lean strap behind cup point open teen mug chin arms girl boy clasp walker coat bag pockets tall fold wheel stick child veil open ear pack hips lean elder pram behind mug cup strap girl'.split(' ');
function cards(P, n = 8, m = 6, W = 64, H = 128) {
  const L = CARDS, out = Buffer.alloc(n * W * m * H * 4), el = 13 * PI / 180, az = 14 * PI / 180, V = [sin(az) * cos(el), sin(el), cos(az) * cos(el)], X = norm(cross([0, 1, 0], V)), Y = cross(V, X), ss = 3, OF = [2, 1, 0, 1, 1, 0, 0, 1, 2, 1, 0, 1, 0, 1, 1];
  L.forEach((nm, c) => { const f = byName[nm] || P[c % P.length], lv = f.lv[0], yaw = c * 2.39996, w = W * ss, h = H * ss, Z = new Float32Array(w * h).fill(-1e9), C = new Float32Array(3 * w * h), k = h / 2.06, B = F.bvh([F.mesh(lv.pos, lv.idx, { nrm: lv.nrm })]), nn = lv.pos.length / 3, S = [], sh = new Float32Array(nn), D = turn(SUN, -yaw), NN = [];
    for (let i = 0; i < nn; i++) { const p = at(lv.pos, i), q = turn(p, yaw), N = at(lv.nrm, i), a = add(p, mul(N, .02)); sh[i] = B.ray(a[0], a[1], a[2], D[0], D[1], D[2], 3, true) >= 3 ? 1 : 0; S.push([w / 2 + dot(q, X) * k, h - 6 * ss - dot(q, Y) * k, dot(q, V)]); NN.push(N); }
    let t0 = 0; for (const run of lv.runs) { const ch = run.c, bx = ch && bearing(ch.a, ch.b, ch.w), d_ = ch && TEXEL * FINE[ch.fine], uv = v => { const p = at(lv.pos, v); return [dot(p, bx[0]) * d_ - ch.x0, dot(p, bx[1]) * d_ - ch.y0]; };
      for (let t = t0; t < t0 + 3 * run.n; t += 3) { const v = [lv.idx[t], lv.idx[t + 1], lv.idx[t + 2]], [a, b, e] = v.map(i => S[i]), A = (b[0] - a[0]) * (e[1] - a[1]) - (e[0] - a[0]) * (b[1] - a[1]); if (A >= 0) continue; const T = ch && v.map(uv), cc = OF[lv.part[v[0]]];
        for (let y = max(0, floor(min(a[1], b[1], e[1]))); y <= min(h - 1, max(a[1], b[1], e[1])); y++) for (let x = max(0, floor(min(a[0], b[0], e[0]))); x <= min(w - 1, max(a[0], b[0], e[0])); x++) { const px = x + .5, py = y + .5, i = ((b[0] - px) * (e[1] - py) - (e[0] - px) * (b[1] - py)) / A, j = ((e[0] - px) * (a[1] - py) - (a[0] - px) * (e[1] - py)) / A, l = 1 - i - j; if (i < 0 || j < 0 || l < 0) continue; const z = i * a[2] + j * b[2] + l * e[2], o = y * w + x; if (z <= Z[o]) continue; Z[o] = z;
          let N = norm(add(add(mul(NN[v[0]], i), mul(NN[v[1]], j)), mul(NN[v[2]], l))), ao = .8, tone = 1; if (ch) { const U = i * T[0][0] + j * T[1][0] + l * T[2][0], Q = i * T[0][1] + j * T[1][1] + l * T[2][1], nx = dot4(ch, 'nx', U, Q), ny = dot4(ch, 'ny', U, Q); ao = dot4(ch, 'ao', U, Q); tone = dot4(ch, 'tone', U, Q); const e1 = sub(at(lv.pos, v[1]), at(lv.pos, v[0])), e2 = sub(at(lv.pos, v[2]), at(lv.pos, v[0])), a1 = cross(e2, N), b1 = cross(N, e1), Tx = add(mul(a1, T[1][0] - T[0][0]), mul(b1, T[2][0] - T[0][0])), Ty = add(mul(a1, T[1][1] - T[0][1]), mul(b1, T[2][1] - T[0][1])), q = 1 / sqrt(max(dot(Tx, Tx), dot(Ty, Ty), 1e-20)); N = norm(add(mul(N, sqrt(max(0, 1 - nx * nx - ny * ny))), mul(add(mul(Tx, nx), mul(Ty, ny)), q))); }
          const W_ = turn(N, yaw), su = max(0, dot(W_, SUN)) * (i * sh[v[0]] + j * sh[v[1]] + l * sh[v[2]]); C.fill(0, 3 * o, 3 * o + 3); C[3 * o + cc] = tone * (.17 * ao * (.7 + .3 * W_[1]) + .80 * su * (.5 + .5 * ao)) * (cc === 1 && lv.part[v[0]] === 1 ? .8 : 1); } }
      t0 += 3 * run.n; }
    const img = new Float32Array(4 * W * H); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { let a = 0; const s = [0, 0, 0]; for (let v = 0; v < ss; v++) for (let u = 0; u < ss; u++) { const o = (y * ss + v) * w + x * ss + u; if (Z[o] > -1e8) { a++; for (let q = 0; q < 3; q++) s[q] += C[3 * o + q]; } } const o = 4 * (y * W + x); if (a) for (let q = 0; q < 3; q++) img[o + q] = s[q] / a; img[o + 3] = a / ss / ss; }
    for (let it = 0; it < 14; it++) { const w0 = img.slice(); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const o = 4 * (y * W + x); if (w0[o] + w0[o + 1] + w0[o + 2] > 0) continue; let n_ = 0; const s = [0, 0, 0]; for (const [u, v] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const a = x + u, b = y + v; if (a < 0 || b < 0 || a >= W || b >= H) continue; const e = 4 * (b * W + a); if (w0[e] + w0[e + 1] + w0[e + 2] > 0) { n_++; for (let q = 0; q < 3; q++) s[q] += w0[e + q]; } } if (n_) for (let q = 0; q < 3; q++) img[o + q] = s[q] / n_; } }
    const cx = (c % n) * W, cy = floor(c / n) * H; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) for (let q = 0; q < 4; q++) out[4 * ((cy + y) * n * W + cx + x) + q] = round(255 * clamp(q === 3 ? img[4 * (y * W + x) + 3] : sqrt(img[4 * (y * W + x) + q]), 0, 1));
  });
  const pic = execFileSync('convert', ['-size', `${n * W}x${m * H}`, '-depth', '8', 'rgba:-', '-quality', '82', '-define', 'webp:alpha-quality=88', '-define', 'webp:exact=true', '-define', 'webp:method=6', 'webp:-'], { input: out, maxBuffer: 1 << 28 }); return { pic, n: L.length, names: L };
}

// where somebody's light hangs: on their breastbone
const heart = p => { const c = p.f.chest, q = turn(mul([p.flip ? -c[0] : c[0], c[1], c[2] + .035], p.s), p.yaw); return [q[0] + p.x, q[1], q[2] + p.z]; };

// one closed skin about whatever is given, drawn back onto it
function hull(ms, B, cell, back = .8) {
  const lo = [9, 9, 9], hi = [-9, -9, -9]; for (const m of ms) for (let i = 0; i < m.pos.length; i++) { const k = i % 3; lo[k] = min(lo[k], m.pos[i]); hi[k] = max(hi[k], m.pos[i]); } const r = .95 * cell, o = lo.map(v => v - 4 * cell), n = hi.map((v, k) => Math.ceil((v + 4 * cell - o[k]) / cell) + 1), g = new Float32Array(n[0] * n[1] * n[2]).fill(3 * cell), w3 = n.map(v => 3 * v), been = new Uint8Array(w3[0] * w3[1] * w3[2]), id = (x, y, z) => x + n[0] * (y + n[1] * z);
  for (const m of ms) for (let f = 0; f < m.idx.length; f += 3) { const a = at(m.pos, m.idx[f]), b = at(m.pos, m.idx[f + 1]), c = at(m.pos, m.idx[f + 2]), e = max(len(sub(b, a)), len(sub(c, a)), len(sub(c, b))), q = max(1, Math.ceil(e / (cell * .45))); for (let i = 0; i <= q; i++) for (let j = 0; j <= q - i; j++) { const p = add(a, add(mul(sub(b, a), i / q), mul(sub(c, a), j / q))), G = p.map((v, k) => round((v - o[k]) / cell)), T = p.map((v, k) => floor((v - o[k]) / cell * 3)), bk = T[0] + w3[0] * (T[1] + w3[1] * T[2]); if (been[bk]) continue; been[bk] = 1; for (let z = -2; z < 3; z++) for (let y = -2; y < 3; y++) for (let x = -2; x < 3; x++) { const X = G[0] + x, Y = G[1] + y, Z = G[2] + z, k = id(X, Y, Z), d = hypot(o[0] + X * cell - p[0], o[1] + Y * cell - p[1], o[2] + Z * cell - p[2]); if (d < g[k]) g[k] = d; } } }
  const out = new Uint8Array(g.length), st = [0]; out[0] = 1; while (st.length) { const k = st.pop(), x = k % n[0], y = floor(k / n[0]) % n[1], z = floor(k / n[0] / n[1]); for (const [a, b, c] of [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]]) { const X = x + a, Y = y + b, Z = z + c; if (X < 0 || Y < 0 || Z < 0 || X >= n[0] || Y >= n[1] || Z >= n[2]) continue; const q = id(X, Y, Z); if (!out[q] && g[q] > r) { out[q] = 1; st.push(q); } } }
  for (let k = 0; k < g.length; k++) g[k] = out[k] ? r - g[k] : g[k] < r ? r - g[k] + .2 * cell : r;
  const s = gridSurface(g, n, o, cell, 0); s.pick = new Int32Array(s.pos.length / 3); s.tri = []; for (let i = 0; i < s.pos.length / 3; i++) { const c = B.closest(at(s.pos, i), .1); put(s.pos, i, mix(at(s.pos, i), c.p, back)); s.tri.push(B.face(c.f)); } F.normals(s); return s;
}
// a level's points in the order its triangles come to them, and its triangles each beside the last: what zips small. The file keeps a point as
// the step from the one before it, and a corner as how far back its point lies (0: the next new one). Runs of triangles stay together
function ordered(l) {
  const n = l.pos.length / 3, m = l.idx.length / 3, by = Array.from({ length: n }, () => []), idx = [], order = [], num = new Int32Array(n).fill(-1), used = new Uint8Array(m); for (let f = 0; f < m; f++) for (let e = 0; e < 3; e++) by[l.idx[3 * f + e]].push(f); let top = 0, a = 0;
  for (const run of l.runs || [{ n: m }]) { const b = a + run.n, last = []; let next = a; for (let c = 0; c < run.n; c++) { let h = -1, hs = -1; for (let q = last.length - 1, s = 0; q >= 0 && s < 24; q--, s++) for (const f of by[last[q]]) { if (used[f] || f < a || f >= b) continue; let k = -s * .06; for (let e = 0; e < 3; e++) if (num[l.idx[3 * f + e]] >= 0) k += 1; if (k > hs) { hs = k; h = f; } } if (h < 0) { while (used[next]) next++; h = next; } used[h] = 1; let r = 0; for (let e = 0; e < 3; e++) if (num[l.idx[3 * h + e]] < 0) { r = e; break; } for (let e = 0; e < 3; e++) { const v = l.idx[3 * h + (r + 1 + e) % 3]; if (num[v] < 0) { num[v] = top++; order.push(v); } idx.push(num[v]); last.push(v); } if (last.length > 60) last.splice(0, 30); } a = b; }
  const o = { idx: Uint32Array.from(idx) }; if (l.runs) o.runs = l.runs; for (const [k, w] of [['pos', 3], ['nrm', 3], ['ao', 1], ['tone', 1], ['part', 1]]) if (l[k]) { o[k] = new l[k].constructor(w * top); order.forEach((v, i) => { for (let c = 0; c < w; c++) o[k][w * i + c] = l[k][w * v + c]; }); } return o;
}
// the charts of everybody seen close, laid out in rows in one picture: each gets its place { at }. -> the picture's height
function laid(C, W) { let x = 0, y = 0, h = 0; for (const c of [...C].sort((a, b) => b.H - a.H || b.W - a.W)) { if (x + c.W > W) { x = 0; y += h; h = 0; } c.at = [x, y]; x += c.W; h = max(h, c.H); } return Math.ceil((y + h) / 4) * 4; }
async function make(P) {
  P = P.map(f => ({ ...f, lv: f.lv.map(ordered) })); for (let i = 0; i < 3; i++) console.log(['near', 'in the middle distance', 'further'][i] + ', triangles: ' + P.map(f => f.lv[i].idx.length / 3).join(' '));
  const t0 = Date.now(), say = s => console.log(`${((Date.now() - t0) / 1000).toFixed(0)} s  ${s}`), cr = crowd(P), r = rng(77), r2 = rng(78), { all, dust, nn } = cr, stay = all.filter(q => !q.walk), L = LIFE.settle(P, await LIFE.lives(P), n => GO.some(g => g[0] === n)); say(`${nn} people as figures (${[0, 1, 2].map(i => all.filter(q => q.lv === i).length).join(', ')} by level), ${dust.length - cr.rows} as cards, ${cr.rows} rows of ${ROW}: ${cr.want} of ${cr.N} lit`);
  const M = stay.map(placed), Q = M.map(tris), B = F.bvh(Q), B1 = F.bvh(Q.slice(1)), her = heart(all[0]); say('placed: ' + Q.reduce((a, m) => a + m.idx.length / 3, 0) + ' triangles; her light at ' + her.map(v => v.toFixed(3)));
  const calm = (a, m, n = 1) => { F.smoothed(m, [a], n, 1); return a; }, sun = M.map((m, i) => calm(seen(m, B, disc(SUN, .05, 6), [.014, .02, .03][m.p.lv]), Q[i])), red = M.map((m, i) => { const n = m.pos.length / 3, o = new Float32Array(n), d = hypot(m.p.x, m.p.z); if (!i || d > 6.5) return o; for (let k = 0; k < n; k++) { const p = add(at(m.pos, k), mul(at(m.nrm, k), .014)); let s = 0; for (const j of [[0, 0, 0], [.1, .05, 0], [-.1, .05, .05], [0, -.12, .05]]) { const e = sub(add(her, j), p), l = len(e), u = mul(e, 1 / l); if (B1.ray(p[0], p[1], p[2], u[0], u[1], u[2], l, true) >= l) s += .25; } o[k] = s; } return o; }); say('lit');
  const nearQ = Q.filter((m, i) => hypot(all[i].x, all[i].z - 1) < 24), E = 11, cz = 1, shN = thrown(nearQ, 1536, E, 0, cz, disc(SUN, .035, 24).map(d => ({ d }))), op = thrown(Q.filter((m, i) => hypot(all[i].x, all[i].z - 1) < 17), 768, E, 0, cz, dome(48)); say('near shadows');
  const rl = thrown(Q.filter((m, i) => i && hypot(all[i].x, all[i].z) < 12), 768, E, 0, cz, Array.from({ length: 16 }, (_, i) => { const y = 1 - (2 * i + 1) / 16, q = sqrt(1 - y * y), a = i * 2.39996; return { at: add(her, [.13 * q * cos(a), .16 * y, .11 * q * sin(a)]) }; })), md = thrown(Q, 1024, 28, 0, 0, disc(SUN, .035, 8).map(d => ({ d }))); say('all shadows');
  const inv = a => a.map(v => 1 - v), at_ = cards(P); say('cards');
  // the light that lit people throw on the ground about them (its square root)
  const spill = new Float32Array(768 * 768), SP = 90, k_ = 768 / 2 / SP; for (const p of [...stay.slice(1), ...dust]) if (p.lit !== undefined) { const i0 = (p.x + SP) * k_, j0 = (p.z + SP) * k_, w = 8.2 * k_; for (let j = max(0, floor(j0 - w)); j < min(768, j0 + w); j++) for (let i = max(0, floor(i0 - w)); i < min(768, i0 + w); i++) { const d2 = ((i + .5 - i0) ** 2 + (j + .5 - j0) ** 2) / k_ ** 2; if (d2 < 64) spill[j * 768 + i] = min(1, sqrt(spill[j * 768 + i] ** 2 + 1 / (1 + d2 / 1.3) ** 1.6 * smooth(64, 20, d2))); } }
  // ---- the file
  const names = P.map(p => p.name), cat = l => { const n = l.reduce((a, b) => a + b.length, 0), o = new l[0].constructor(n); let a = 0; for (const x of l) { o.set(x, a); a += x.length; } return o; }, u8 = a => Uint8Array.from(a, v => round(255 * clamp(v, 0, 1))), arrays = {}, close = new Set(all.filter(p => p.lv < 2).map(p => p.n)), mm = v => round(1000 * v), steps = (l, q = [0, 0, 0]) => Int16Array.from(l, (v, j) => { const d = mm(v) - q[j % 3]; q[j % 3] = mm(v); return d; }), back = idx => { let hi = 0; return Uint16Array.from(idx, v => { const d = hi - v; if (!d) hi++; return d; }); };
  const LV = [P.filter(p => close.has(p.name)), P.filter(p => all.some(q => q.n === p.name && q.lv < 2)), P], sum = [[0, 0, 0], [0, 0, 0], [0, 0, 0]], figs = P.map(p => ({ name: p.name, chest: p.chest.map(v => +v.toFixed(4)), lv: p.lv.map((l, i) => { if (!LV[i].includes(p)) return null; const s = sum[i], o = [s[0], l.pos.length / 3, s[1], l.idx.length, s[2], l.runs ? l.runs.length : 0]; s[0] += o[1]; s[1] += o[3]; s[2] += o[5]; return o; }) }));
  LV.forEach((L, i) => { const l = L.map(p => p.lv[i]); arrays['p' + i] = cat(l.map(e => steps(e.pos))); arrays['i' + i] = cat(l.map(e => back(e.idx))); arrays['q' + i] = cat(l.map(e => e.part)); });
  for (const i of [1, 2]) { const l1 = LV[i].map(p => p.lv[i]); arrays['n' + i] = cat(l1.map(l => { const n = l.pos.length / 3, o = new Int8Array(2 * n); for (let k = 0; k < n; k++) { const e = oct2(at(l.nrm, k)); o[2 * k] = round(e[0] * 127); o[2 * k + 1] = round(e[1] * 127); } return o; })); arrays['a' + i] = cat(l1.map(l => u8(l.ao))); arrays['t' + i] = cat(l1.map(l => u8(l.tone.map(v => v / 1.3)))); }
  // the near ones' charts, and the picture they lie in; the middle distance's heads hang in the same ones (65535: in none)
  const runs = LV[0].flatMap(p => p.lv[0].runs), C = runs.filter(e => e.c).map(e => e.c), W = 1536, H = laid(C, W) + 8, sheet = (k, h, f) => { const o = new Float32Array(W * H / h / h).fill(k === 'nx' || k === 'ny' ? .5 : k === 'ao' ? .8 : .75); if (k === 'ao') o.fill(1, W * (H - 8) / h / h); if (k === 'tone') o.fill(1 / 1.3, W * (H - 8));   /* (the last rows change nothing: what has no chart reads there) */ for (const c of C) { const w = c.W / h, [x, y] = c.at; for (let j = 0; j < c.H / h; j++) for (let i = 0; i < w; i++) o[(y / h + j) * W / h + x / h + i] = f(c[k][j * w + i]); } return o; };
  { const l = LV[1].flatMap(p => p.lv[1].runs), at_ = new Map(C.map((c, i) => [c, i])); arrays.s_n = Uint16Array.from(l, e => e.n); arrays.s_c = Uint16Array.from(l, e => (e.c && at_.has(e.c) ? at_.get(e.c) : 65535)); }
  arrays.r_n = Uint16Array.from(runs, e => e.n); arrays.r_is = Uint8Array.from(runs, e => (e.c ? 0 : e.plain)); arrays.k_see = Int8Array.from(C.flatMap(c => [c.a, c.b])); arrays.k_as = Uint8Array.from(C.flatMap(c => [c.w, c.fine])); arrays.k_from = Int16Array.from(C.flatMap(c => [c.x0, c.y0])); arrays.k_at = Uint16Array.from(C.flatMap(c => c.at));
  say(`${C.length} charts in ${W} by ${H}, ${round(100 * C.reduce((a, c) => a + c.W * c.H, 0) / W / H)} percent of it used`);
  const HER = { coat: hexs('#6f6a5b')[0], hair: hexs('#33241c')[0], legs: hexs('#2e3a50')[0], trim: hexs('#c3beb4')[0], accent: hexs('#7c4236')[0], shoes: hexs('#29211d')[0] };
  // how they can move: what each point hangs on, each figure's joints, and who looks at whom (src/models/life.mjs)
  LV.forEach((l, i) => { arrays['h' + i] = cat(l.map(p => L[P.indexOf(p)].hang[i])); }); arrays.f_rig = Int16Array.from(L.flatMap(e => e.rig)); arrays.c_talk = LIFE.talks(all.map(p => ({ ...p, i: names.indexOf(p.n) })), L, PEOPLE, P); figs.forEach(f => { const S = PEOPLE[f.name]; f.ease = LIFE.ease(S); f.arms = LIFE.arms(S, L[names.indexOf(f.name)].held); });
  arrays.w_way = Int16Array.from(WAYS.flatMap(w => way(w).flat()), mm);
  arrays.c_where = Float32Array.from(all.flatMap(p => [p.x, p.z, p.yaw, p.flip ? -p.s : p.s])); arrays.c_who = Uint8Array.from(all.flatMap(p => [names.indexOf(p.n), p.lv, p.lit === undefined ? 255 : round(254 * p.lit), p.walk || 0]));
  { const C_ = new Map(); for (const p of cr.once) C_.set(p, dress(PEOPLE[p.was], r, p.n === 'her' ? HER : {})); for (const p of all) if (p.walk) C_.set(p, dress(PEOPLE[p.n], r2)); else if (p.n !== p.was) C_.set(p, dress(PEOPLE[p.n], r2)); arrays.c_pal = cat(all.map(p => C_.get(p))); }   // (in the old order: nobody's coat changes)
  for (let i = 0; i < 553; i++) r();   // (as many numbers as once went to the team, which has a file of its own now: the far crowd's coats stay as they are)
  const few = l => u8(cat(l)).map(v => round(v / 17) * 17); arrays.c_sun = few(sun); arrays.c_red = few(red.slice(0, cr.near));
  const stands = i => { while (STRIDE.test(CARDS[i])) i = (i + 1) % CARDS.length; return i; };   // (nor does anybody far off stand in mid-step)
  const cc = () => (r() < .74 ? COAT : r() < .6 ? PALE : WARM), P1 = l => l[floor(r() * l.length)]; arrays.d_at = Int16Array.from(dust.flatMap(p => [round(p.x * 50), round(p.z * 50)])); arrays.d_is = Uint8Array.from(dust.flatMap(p => [p.is ? CARDS.indexOf(p.is) : stands(floor(r() * at_.n)), p.lit === undefined ? 255 : round(254 * p.lit), round(255 * r()), (r() < .5 ? 1 : 0) + (p.row ? 2 : 0)])); arrays.d_top = Uint8Array.from(dust.flatMap(() => P1(cc()))); arrays.d_leg = Uint8Array.from(dust.flatMap(() => P1(LEGS)));
  const images = { nx: picture(sheet('nx', 1, v => .5 + .5 * v), W, H, 240), ny: picture(sheet('ny', 1, v => .5 + .5 * v), W, H, 240), tone: picture(sheet('tone', 1, v => v / 1.3), W, H, 78), shade: picture(sheet('ao', 2, v => v), W / 2, H / 2, 88),
    sun: picture(inv(shN), 1536, 1536, 36), open: picture(inv(op), 768, 768, 15), red: picture(inv(rl), 768, 768, 20), mid: picture(inv(md), 1024, 1024, 28), spill: picture(spill, 768, 768, 8), cards: at_.pic };
  write('crowd', { arrays, images, meta: { figs, parts: PART, sheet: [W, H, TEXEL, FINE], cards: at_.names, home: cr.home, near: { half: E, cz }, mid: { half: 28 }, spill: { half: SP }, haze: HAZE, row: ROW, her: her.map(v => +v.toFixed(4)), sun: SUN, people: cr.N, figures: nn, lit: cr.want, walk: { round: ROUND, n: 256, len: WAYS.map(w => +way(w).len.toFixed(3)), who: GO.map(g => g.slice(1, 4)) } } });
}
const oct2 = n => { const s = abs(n[0]) + abs(n[1]) + abs(n[2]); let x = n[0] / s, y = n[1] / s; if (n[2] < 0) { const a = (1 - abs(y)) * (x < 0 ? -1 : 1), b = (1 - abs(x)) * (y < 0 ? -1 : 1); x = a; y = b; } return [x, y]; };

export { STYLE, WEAR, THING, HAIR, TONE, COAT, PALE, LEGS, SHOE, TRIM, WARM, D, G2, at, put, mv, tr, rot, cols, hash, mean, smin, segd, ell, lathe, ringPts, ortho, finer, triangles, joined, placed, tris, thrown, disc, dome, picture, seen, laid, ordered, oct2, hexs, turn, framed };

const args = process.argv.slice(2), arg = n => { const i = args.indexOf(n); return i < 0 ? null : args[i + 1]; };
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const all = Object.keys(PEOPLE).filter(n => !/^(laptop|stool|papers)$/.test(n)), part = arg('--slice');   // (three nobody needs any more: their rows stay, since a row's place is its seed)
  // --slice 0/3: only fills the cache, a third of it (three at once are quicker)
  if (part) { const [a, b] = part.split('/').map(Number); await people(all.filter((n, i) => i % b === a)); process.exit(0); }
  await make(await people(arg('--only') ? arg('--only').split(',') : all));
}
