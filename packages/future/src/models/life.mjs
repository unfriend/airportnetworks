// How the people of the square and of the team can move (crowd.mjs and team.mjs ask for it once their figures are made; sets/crowd.js, LIFE, moves
// them). Nothing here touches a body, a fold or a picture: each point of a thin figure is only told what it hangs on, from the skin weights
// of the body under it, and each figure where its joints are.
//   lives(P, WHO, more)   P: baked figures (people() in crowd.mjs), their levels already in the file's order -> for each { rig, hang: [a level's
//                         bytes, two a point] }; kept in FUTURE_CACHE
//   talks(T, L)           T: the placed people { x, z, yaw, s, flip, i (its figure in P), k (its conversation; else found out) } -> four numbers each
// A point's bytes: what it hangs on (KIND) and 16 times how much of it is the limb's (0 to 15), then how much is the lower half's and 16 times the
// foot's. rig: JOINTS in millimetres, then five angles in tenths of a degree (RIG below)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import v8 from 'node:v8';
import { F } from '../../../../tools/forms/models.mjs';
import * as C from './crowd.mjs';
const { min, max, abs, hypot, atan2, floor, round, PI } = Math, D = PI / 180, clamp = (x, a = 0, b = 1) => min(b, max(a, x)), smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };

export const KIND = { trunk: 0, head: 1, armL: 2, armR: 3, legL: 4, legR: 5, still: 7 };
const JOINTS = ['neck02', ...['upperarm01', 'lowerarm01', 'wrist', 'upperleg01', 'lowerleg01', 'foot', 'toe3-1'].flatMap(n => [n + '.L', n + '.R'])];   // (neck; then left and right of shoulder, elbow, wrist, hip, knee, ankle, ball of the foot)
export const RIG = 3 * JOINTS.length + 5;   // (and: where the head looks, to the left and down; where the chest does; how the feet are tipped, left and right)
// what each bone carries: [head, arm L, arm R, its lower half L, R, leg L, R, its lower half L, R, foot L, R]
const carry = (() => { let l = null; return () => { if (l) return l; const R = C.rig(), under = (i, n) => { while (i >= 0) { if (R.names[i] === n) return true; i = R.parent[i]; } return false; };
  return (l = R.names.map((n, i) => { const o = new Float32Array(11), s = /\.R$/.test(n) ? 1 : 0; if (under(i, 'head')) o[0] = 1; else if (/^neck0[123]$/.test(n)) o[0] = [.2, .45, .72][+n[5] - 1]; else if (/^upperarm/.test(n)) o[1 + s] = 1; else if (/^(lowerarm|wrist|finger|metacarpal)/.test(n)) o[1 + s] = o[3 + s] = 1; else if (/^upperleg/.test(n)) o[5 + s] = 1; else if (/^lowerleg/.test(n)) o[5 + s] = o[7 + s] = 1; else if (/^(foot|toe)/.test(n)) o[5 + s] = o[7 + s] = o[9 + s] = 1; return o; })); }; })();
const HELD = /^(phone|cup|mug|laptop|tablet|papers|tote|notebook|pad|board)$/, STILL = /^(wheelchair|stool|table|pushchair|stick)$/;

function one(name, b, fig, S, seed) {
  const bare = { ...S, wear: [], carry: [], hair: undefined, hat: undefined, fedora: false, shoes: undefined, face: undefined }, p = C.person(bare, seed), { q } = p, R = C.rig(), W = R.w, y0 = fig.y0, hf = C.framed(fig.hf), car = carry();
  // the body at rest, as large as person() has it, and each of its points' shares
  const vd = C.morph(S.who), bodyF = C.base().g.body, bi = [...new Set(bodyF.flat())]; let lo = 9e9, hi = -9e9; for (const i of bi) { lo = min(lo, vd[3 * i + 1]); hi = max(hi, vd[3 * i + 1]); } const s = (S.tall || (hi - lo) * .1) / (hi - lo), v = new Float64Array(vd.length); for (let i = 0; i < v.length; i++) v[i] = i % 3 === 1 ? (vd[i] - lo) * s : vd[i] * s;
  const share = new Map(); for (const i of bi) { const o = new Float32Array(11); for (const [bn, w] of W[i]) for (let k = 0; k < 11; k++) o[k] += w * car[bn][k]; share.set(i, o); }
  const cs = .04, cells = new Map(), key = (x, y, z) => (floor(x / cs) + 512) + 1024 * ((floor(y / cs) + 512) + 1024 * (floor(z / cs) + 512)); for (const i of bi) { const k = key(v[3 * i], v[3 * i + 1], v[3 * i + 2]), l = cells.get(k); if (l) l.push(i); else cells.set(k, [i]); }
  const atRest = r => { const l = []; for (let e = 1; e < 6 && l.length < 5; e++) { l.length = 0; for (let x = -e; x <= e; x++) for (let y = -e; y <= e; y++) for (let z = -e; z <= e; z++) for (const i of cells.get(key(r[0] + x * cs, r[1] + y * cs, r[2] + z * cs)) || []) l.push([hypot(v[3 * i] - r[0], v[3 * i + 1] - r[1], v[3 * i + 2] - r[2]), i]); } l.sort((a, b_) => a[0] - b_[0]); const o = new Float32Array(11); let t = 0; for (const [d, i] of l.slice(0, 6)) { const w = 1 / (d + .008) ** 2; t += w; const e = share.get(i); for (let k = 0; k < 11; k++) o[k] += w * e[k]; } return o.map(x => x / t); };
  // the body as it stands, on the figure's ground
  const X = Float32Array.from(p.body.pos, (e, i) => e + (i % 3 === 1 ? p.y0 - y0 : 0)), skinB = F.bvh([F.mesh(X, p.body.idx)]), onSkin = (a, n) => { const m = X, h = skinB.closest(a, .12, f => { const t = skinB.face(f).v, A = C.at(m, t[0]), u = C.sub(C.at(m, t[1]), A), w = C.sub(C.at(m, t[2]), A); return C.dot(C.cross(u, w), n) > 0; }) || skinB.closest(a), o = new Float32Array(11); skinB.face(h.f).v.forEach((i, k) => { const e = share.get(i); for (let j = 0; j < 11; j++) o[j] += h.w[k] * e[j]; }); return o; };
  const by = new Map(); for (const e of fig.parts) { const k = C.PART[e.part]; (by.get(k) || by.set(k, []).get(k)).push(e); } for (const [k, l] of by) by.set(k, { l, B: F.bvh(l.map(e => e.m)) }); const all = { l: fig.parts, B: F.bvh(fig.parts.map(e => e.m)) };
  const side = e => (S.carry.find(c => c[0] === e.name) || [0, 'L'])[1] === 'L' ? 0 : 1, arm = i => { const o = new Float32Array(11); o[1 + i] = o[3 + i] = 1; return o; }, head = w => { const o = new Float32Array(11); o[0] = w; return o; }, hand = c => (hypot(...C.sub(c, fig.hands.L)) < hypot(...C.sub(c, fig.hands.R)) ? 0 : 1);
  function hangs(c, n, part) {   // -> the eleven shares of one point, or null: it never moves
    const g = by.get(part) || all, facing = f => { const { v: t, m } = g.B.face(f), N = [0, 0, 0]; for (const i of t) for (let k = 0; k < 3; k++) N[k] += m.nrm[3 * i + k]; return C.dot(N, n) > .3; }, h = g.B.closest(c, .05, facing) || g.B.closest(c), { v: t, m } = g.B.face(h.f), e = g.l.find(q_ => q_.m === m);
    if (STILL.test(e.name)) return null; if (HELD.test(e.name)) return arm(side(e));
    if (e.name === 'hand') return arm(hand(c)); if (/^(peak|glasses)$/.test(e.name)) return head(1); if (e.name === 'hood') return head(.12); if (e.name === 'scarf') return head(.35); if (e.thing) return new Float32Array(11);
    if (/^(hair|beard|hat)$/.test(e.name) || part === C.PART.hat) { const y = hf.to([c[0], c[1] + y0, c[2]])[1], veil = S.hat && S.hat.style === 'veil'; return head(veil ? smooth(-21, -8.5, y) : C.lerp(.22, 1, smooth(-27, -9, y))); }
    if (e.cloth && e.rest) { const r = [0, 0, 0]; t.forEach((i, k) => { for (let j = 0; j < 3; j++) r[j] += e.rest[3 * i + j] * h.w[k]; }); const o = atRest(r); o[0] *= .45; return o; }   // (a collar stays more with the shoulders than the neck in it)
    return onSkin(c, n);
  }
  const hang = b.lv.map(l => { const n = l.pos.length / 3, o = new Uint8Array(2 * n), K = new Uint8Array(n), A = new Float32Array(3 * n);
    for (let i = 0; i < n; i++) { const w = hangs(C.at(l.pos, i), C.at(l.nrm, i), l.part[i]); if (!w) { K[i] = KIND.still; continue; }
      const c = [[KIND.head, w[0], 0, 0], [KIND.armL, w[1], w[3], 0], [KIND.armR, w[2], w[4], 0], [KIND.legL, w[5] - w[6], w[7] - w[8], w[9]], [KIND.legR, w[6] - w[5], w[8] - w[7], w[10]]].sort((a, b_) => b_[1] - a[1])[0]; if (c[1] < .034) continue; K[i] = c[0]; A[3 * i] = c[1]; A[3 * i + 1] = max(0, c[2]); A[3 * i + 2] = max(0, c[3]); }
    // (a point that hangs on something none of its neighbours does was asked on the wrong side of a crease)
    const nb = Array.from({ length: n }, () => new Set()), same = F.groups(F.mesh(l.pos, l.idx), 1e-5), first = new Map(); for (let i = 0; i < n; i++) if (!first.has(same[i])) first.set(same[i], i); const id = i => first.get(same[i]); for (let f = 0; f < l.idx.length; f += 3) for (let k = 0; k < 3; k++) { const a = id(l.idx[f + k]), e = id(l.idx[f + (k + 1) % 3]); nb[a].add(e); nb[e].add(a); }
    for (let it = 0; it < 2; it++) for (let i = 0; i < n; i++) { if (id(i) !== i || !nb[i].size || K[i] === KIND.still) continue; let like = 0; const m = [0, 0, 0], votes = new Map(); for (const j of nb[i]) { if (K[j] === K[i]) { like++; for (let k = 0; k < 3; k++) m[k] += A[3 * j + k]; } votes.set(K[j], (votes.get(K[j]) || 0) + 1); }
      if (A[3 * i] > .3 && like < .25 * nb[i].size) { const k = [...votes].filter(e => e[0] !== KIND.still).sort((a, b_) => b_[1] - a[1])[0]; if (k) { K[i] = k[0]; for (let c = 0; c < 3; c++) { let t = 0; for (const j of nb[i]) if (K[j] === k[0]) t += A[3 * j + c]; A[3 * i + c] = t / k[1]; } } } else if (like > 1) for (let k = 0; k < 3; k++) A[3 * i + k] = .5 * A[3 * i + k] + .5 * m[k] / like; }
    for (let i = 0; i < n; i++) { const j = id(i), w = k => round(15 * clamp(A[3 * j + k])); o[2 * i] = K[j] + 16 * w(0); o[2 * i + 1] = w(1) + 16 * w(2); } return o; });
  const at = n => { const a = q.bone(n); return [a[0], a[1] - y0, a[2]]; }, f = C.mv(q.head.R, [0, 0, 1]), ch = C.mv(q.chest.R, [0, 0, 1]), lift = e => ((S.pose.foot[e] || [])[3] || 0);
  return { rig: [...JOINTS.flatMap(at).map(x => round(1000 * x)), round(10 * atan2(f[0], f[2]) / D), round(-10 * Math.asin(clamp(f[1], -1, 1)) / D), round(10 * atan2(ch[0], ch[2]) / D), round(10 * lift('L')), round(10 * lift('R'))], hang };
}
export async function lives(P, WHO = C.PEOPLE, more = '') {
  const dir = process.env.FUTURE_CACHE, code = fs.readFileSync(fileURLToPath(import.meta.url), 'utf8'), own = code.slice(0, code.indexOf('// ---- who looks')), out = [];
  for (const b of P) { const h = createHash('sha1').update(own + JSON.stringify(WHO[b.name]) + more); for (const l of b.lv) h.update(l.pos); const f = dir && path.join(dir, `${b.name}-life-${h.digest('hex').slice(0, 14)}.bin`); if (f && fs.existsSync(f)) { out.push(v8.deserialize(fs.readFileSync(f))); continue; }
    const [fig] = await C.sculpted([b.name], WHO, more), o = one(b.name, b, fig, { carry: [], ...WHO[b.name] }, Object.keys(WHO).indexOf(b.name) + 1); if (f) fs.writeFileSync(f, v8.serialize(o)); console.log('  ' + b.name + ': its points hang on ' + [0, 1, 2, 3, 4, 5, 7].map(k => { let s = 0; const a = o.hang[0]; for (let i = 0; i < a.length; i += 2) if ((a[i] & 15) === k) s++; return Object.keys(KIND).find(e => KIND[e] === k) + ' ' + s; }).join(', ')); out.push(o); }
  return out;
}

// ---- no jumps from one point to the next ======================================
// Figures are one closed skin each: hair lies welded on a collar, a hand on a skirt. So a point's share may only grow so fast along the mesh, from none
// where the skin goes over to something else (HEAD, ARM: shares a metre), or the skin there would be drawn out as the head turns; and cloth out
// on the shoulders does not turn at all. A hand that is welded to
// the body goes with it: its arm is told so (-> held: [left, right])
const HEAD = 9, ARM = 7;
export function settle(P, L, walks = () => false) {
  const CLOTH = new Set(['top', 'legs', 'coat', 'accent', 'trim'].map(k => C.PART[k]));
  P.forEach((b, x) => { const o = L[x], held = [false, false]; o.held = held;
    // (somebody who walks: a trouser's hem goes with the shin, not with the shoe that tips under it. It is what is cloth, or lies under the sole once the shoe is laid flat)
    if (walks(b.name)) { const r = o.rig.map(x => x / 1000), hb = max(.012, min(r[40], r[43])), flat = [0, 1].map(e => { const a = r[48 + e] * 100 * D, A = 33 + 3 * e, y = (p, z) => (p - r[A + 1]) * Math.cos(a) + (z - r[A + 2]) * Math.sin(a); return { y, sole: y(r[A + 7], r[A + 8]) - hb - .012 }; });
      b.lv.forEach((l, lv) => { const h = o.hang[lv]; for (let i = 0; i < l.part.length; i++) { const k = (h[2 * i] & 15) - 4; if ((k === 0 || k === 1) && (l.part[i] === C.PART.legs || flat[k].y(l.pos[3 * i + 1], l.pos[3 * i + 2]) < flat[k].sole)) h[2 * i + 1] &= 15; } }); return; }
    b.lv.forEach((l, lv) => { const n = l.pos.length / 3, h = o.hang[lv], same = F.groups(F.mesh(l.pos, l.idx), 1e-5), first = new Map(), id = new Int32Array(n); for (let i = 0; i < n; i++) { if (!first.has(same[i])) first.set(same[i], i); id[i] = first.get(same[i]); }
      const E = new Map(); for (let f = 0; f < l.idx.length; f += 3) for (let k = 0; k < 3; k++) { const a = id[l.idx[f + k]], e = id[l.idx[f + (k + 1) % 3]]; if (a !== e) E.set(min(a, e) * n + max(a, e), [a, e, hypot(l.pos[3 * a] - l.pos[3 * e], l.pos[3 * a + 1] - l.pos[3 * e + 1], l.pos[3 * a + 2] - l.pos[3 * e + 2])]); }
      const K = Uint8Array.from({ length: n }, (_, i) => h[2 * i] & 15), A = Float32Array.from({ length: 2 * n }, (_, i) => (i % 2 ? (h[i] & 15) / 15 : (h[i] >> 4) / 15)), A0 = A.slice(), e = [...E.values()], nk = o.rig;
      for (let i = 0; i < n; i++) if (K[i] === 1 && CLOTH.has(l.part[i])) { const out = hypot(l.pos[3 * i] - nk[0] / 1000, l.pos[3 * i + 2] - nk[2] / 1000), up = l.pos[3 * i + 1] - nk[1] / 1000; A[2 * i] = min(A[2 * i], 1 - (1 - smooth(0, .09, up)) * clamp((out - .06) / .06)); }
      const cap = (i, j, d) => { const k = K[i]; if (k < 1 || k > 3) return 0; const c = (k === 1 ? HEAD : ARM) * d; let did = 0; for (let q = 0; q < 2; q++) { const m = (K[j] === k ? A[2 * j + q] : 0) + c; if (A[2 * i + q] > m + 1e-4) { A[2 * i + q] = m; did = 1; } } return did; };
      for (let it = 0, on = 1; on && it < 200; it++) { on = 0; for (const [i, j, d] of e) on += cap(i, j, d) + cap(j, i, d); }
      if (process.env.LIFE_SAY) { let a = 0, c = 0; for (let i = 0; i < n; i++) if (K[i] === 1 && A0[2 * i] > .95) { a += A[2 * i]; c++; } console.log('  ' + b.name, lv, 'head', (a / c).toFixed(2)); }
      if (!lv) for (const s of [0, 1]) { let a = 0, c = 0; for (let i = 0; i < n; i++) if (id[i] === i && K[i] === 2 + s && A0[2 * i + 1] > .8) { a += A[2 * i + 1]; c += A0[2 * i + 1]; } held[s] = c > 0 && a < .72 * c; if (process.env.LIFE_SAY) console.log('  ' + b.name, 'LR'[s], c ? (a / c).toFixed(2) : '-', held[s] ? 'held' : ''); }
      for (let i = 0; i < n; i++) { const j = id[i]; if (K[j] < 1 || K[j] > 3) continue; const w = round(15 * A[2 * j]), k = w ? K[j] : 0; h[2 * i] = k + 16 * w; h[2 * i + 1] = k ? (h[2 * i + 1] & 240) + min(w, round(15 * A[2 * j + 1])) : 0; } }); });
  return L;
}

// ---- who looks at whom, and what each arm does ================================
// an arm: 0 goes with the trunk (folded, in a pocket, on a strap), 1 hangs, 2 holds something before one, 3 holds a cup, 4 speaks, 5 points, 6 its
// hand stays where it is (on a table, a wheel, a stick, in another's hand)
const ARMS = { hang: 1, hangback: 1, hangwide: 1, fore: 1, back: 1, bag: 1, phone: 2, phone2: 2, show: 2, mug: 3, talk: 4, talk2: 4, open: 4, up: 4, span: 4, weigh: 4, pinch: 4, one: 4, point: 5, over: 5, rim: 6, kneel: 6, push: 6 };
export function arms(S, held = [false, false]) { const of = e => { const a = S.pose.arm[e]; return typeof a !== 'string' ? (a.world || (S.carry || []).some(c => c[0] === 'stick' && c[1] === e) ? 6 : 1) : ARMS[a] || 0; }, o = [of('L'), of('R')], both = ['L', 'R'].map(e => S.pose.arm[e]); return both.every(a => /^(phone|phone2|mug|mug2|lap|laptop)$/.test(a)) ? [0, 0] : o.map((a, i) => (held[i] && a < 6 ? 0 : a)); }
// how far somebody's weight goes from foot to foot, of what a person who stands free does
export const ease = S => (S.seat ? .30 : S.pose.hip && S.pose.hip.y ? .25 : (S.carry || []).some(c => c[0] === 'stick') ? .45 : (S.who.age < 13 ? 1.15 : S.who.age > 60 ? .8 : 1));
const turnOf = x => ((x % 360) + 540) % 360 - 180;
// -> Int16Array, four each: the conversation, how many are in it and which of them one is (128 g + 32 (n - 1) + 8 m), and up to three looks: how far the
// head turns to see the others (alone: things to look at), (degrees to the left + 90) * 64 + degrees down + 32
export function talks(T, L, WHO, P) {
  // (how far a head's middle is out from the neck it turns on: one bent far forwards turns little, or it would swing out from under its light)
  const outs = new Map(), beyond = i => { if (!outs.has(i)) { const l = P[i].lv[0], h = L[i].hang[0], c = [0, 0, 0]; for (let j = 0; j < l.pos.length / 3; j++) if ((h[2 * j] & 15) === 1 && h[2 * j] >> 4 > 13) { c[0] += l.pos[3 * j]; c[1] += l.pos[3 * j + 2]; c[2]++; } outs.set(i, c[2] ? max(.03, hypot(c[0] / c[2] - L[i].rig[0] / 1000, c[1] / c[2] - L[i].rig[2] / 1000)) : .05); } return outs.get(i); };
  const head = T.map(p => { const r = L[p.i].rig, g = p.flip ? -1 : 1, n = r.length, c = Math.cos(p.yaw), s = Math.sin(p.yaw), x = g * r[0] * p.s / 1000, z = r[2] * p.s / 1000; return { x: p.x + x * c + z * s, z: p.z + z * c - x * s, y: r[1] * p.s / 1000 + .12, most: clamp(.04 / beyond(p.i) / D, 14, 62), yaw: p.yaw / D + g * r[n - 5] / 10, down: r[n - 4] / 10, chest: p.yaw / D + g * r[n - 3] / 10 }; });
  const to = (i, x, y, z) => { const a = head[i], u = turnOf(atan2(x - a.x, z - a.z) / D - a.yaw), d = atan2(a.y - y, hypot(x - a.x, z - a.z)) / D - a.down; return [u, d]; }, near = (i, j) => hypot(T[i].x - T[j].x, T[i].z - T[j].z);
  const k = T.map((p, i) => (p.k === undefined ? -1 - i : p.k)); if (T.some(p => p.k === undefined)) for (let i = 0; i < T.length; i++) for (let j = i + 1; j < T.length; j++) if (!T[i].walk && !T[j].walk && near(i, j) < 1.75 && abs(turnOf(head[i].yaw + to(i, head[j].x, 1.5, head[j].z)[0] - T[i].yaw / D)) < 95 && abs(turnOf(head[j].yaw + to(j, head[i].x, 1.5, head[i].z)[0] - T[j].yaw / D)) < 95) { const a = k[j], b = k[i]; if (k.filter(e => e === a || e === b).length < 5) k.forEach((e, q) => { if (e === a) k[q] = b; }); }
  const ids = [...new Set(k)], out = new Int16Array(4 * T.length), pack = ([u, d], i, room = 1) => { const a = head[i], neck = turnOf(a.yaw - a.chest), t = clamp(neck + u * .94, -54, 54) - neck, w = clamp(d * .8, -17, 15); return round(clamp(t * room, -a.most, a.most) + 90) * 64 + round(w * room) + 32; };
  T.forEach((p, i) => { const mine = T.map((_, j) => j).filter(j => k[j] === k[i]), n = min(4, mine.length), m = mine.indexOf(i), S = WHO[P[p.i].name], room = Object.values(S.pose.arm).some(a => /^(chin|ear|nape)$/.test(a)) ? .3 : 1, h = x => { const t = Math.sin(i * 12.9898 + x * 78.233) * 43758.5453; return t - floor(t); }; let l;
    if (n > 1) l = mine.filter(j => j !== i).map(j => to(i, head[j].x, head[j].y, head[j].z)); else { const e = T.map((_, j) => j).filter(j => j !== i && near(i, j) < 7 && abs(to(i, head[j].x, 1.5, head[j].z)[0]) < 62).sort((a, b) => near(i, a) - near(i, b))[0], reads = head[i].down > 13; l = [e === undefined ? [30 * (h(1) - .5), reads ? -14 : -3] : to(i, head[e].x, head[e].y, head[e].z), [(h(2) < .5 ? -1 : 1) * (18 + 26 * h(3)), reads ? -15 : 2], [22 * (h(4) - .5), reads ? -5 : -7]]; }
    while (l.length < 3) l.push(l[l.length - 1]); out.set([(ids.indexOf(k[i]) % 255) * 128 + 32 * (n - 1) + 8 * m, ...l.slice(0, 3).map(e => pack(e, i, room))], 4 * i); });
  return out;
}
