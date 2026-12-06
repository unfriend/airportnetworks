// The bench's crowd (v296, tools/bench/SPEC.md 33): up to 64 pretend people the relay itself plays in a bench room, so a
// headset on the bench gets what that many real headsets would send it (a presence each 15 times a second, a members list
// with their names and colours) and sends nothing more itself. Here: the message's fields checked (parseCrowd), the
// members list's entries (crowdMembers) and each person's presence at a moment (crowdPose), a pure function of the
// crowd's settings, the person and the time, so a run with the same seed repeats exactly. Rooms are y-up, the floor at 0
// once lined up; a heading is the yaw of a three.js camera (it looks along (-sin yaw, 0, -cos yaw)). Node's own modules
// only; relay/server.mjs runs the timer, relay/load.mjs plays the same people from real sockets.
export const CROWD_MAX = 64, CROWD_HZ = 15, LAYOUTS = ['front', 'ring'];
export const CROWD_DEFAULTS = { life: 600, mine: 1, walk: 0.3, here: 0, layout: 'front', seed: 1 };
// (twelve colours a member's colour may be: #rrggbb, as a page's hello sends one)
const PALETTE = ['#4cc9f0', '#f72585', '#ffd166', '#06d6a0', '#ff8c42', '#9b5de5', '#00bbf9', '#f15bb5', '#a3e635', '#e76f51', '#90e0ef', '#fca311'];
const FIELDS = new Set(['t', 'cid', 'n', 'life', 'at', 'yaw', 'st', 'mine', 'walk', 'here', 'layout', 'seed']);
const STID = /^[\w-]{0,32}$/;
const num = (v, a, b) => typeof v === 'number' && Number.isFinite(v) && v >= a && v <= b;

// the crowd message's fields: { error } naming the first bad one, or { c } (every field filled, defaults for those not
// given; a field never carries over from the crowd before: each message says the whole crowd)
export function parseCrowd(m) {
  if (!m || typeof m !== 'object' || Array.isArray(m)) return { error: 'an object { t: crowd, n, ... }' };
  for (const k of Object.keys(m)) if (!FIELDS.has(k)) return { error: `${String(k).slice(0, 20)}: not a field of a crowd` };
  const has = k => m[k] !== undefined;
  if (has('cid') && !(typeof m.cid === 'string' ? m.cid.length <= 32 : Number.isInteger(m.cid))) return { error: 'cid: a short string or a whole number' };
  if (!Number.isInteger(m.n) || m.n < 0 || m.n > CROWD_MAX) return { error: `n: 0 to ${CROWD_MAX} people` };
  if (has('life') && !num(m.life, 10, 600)) return { error: 'life: 10 to 600 seconds' };
  if (has('at') && !(Array.isArray(m.at) && m.at.length === 2 && m.at.every(x => num(x, -100, 100)))) return { error: 'at: [x, z], the circle\'s centre in metres (-100 to 100)' };
  if (has('yaw') && !num(m.yaw, -10, 10)) return { error: 'yaw: radians (-10 to 10)' };
  if (has('st') && !(typeof m.st === 'string' && STID.test(m.st))) return { error: 'st: a circle\'s id or \'\'' };
  for (const k of ['mine', 'walk', 'here']) if (has(k) && !num(m[k], 0, 1)) return { error: `${k}: 0 to 1` };
  if (has('layout') && !LAYOUTS.includes(m.layout)) return { error: 'layout: front or ring' };
  if (has('seed') && !(Number.isInteger(m.seed) && m.seed >= 0 && m.seed <= 999999)) return { error: 'seed: 0 to 999999' };
  const D = CROWD_DEFAULTS, pick = k => (has(k) ? m[k] : D[k]);
  return { c: { cid: has('cid') ? m.cid : null, n: m.n, life: pick('life'), at: has('at') ? [+m.at[0], +m.at[1]] : [0, 0], yaw: has('yaw') ? +m.yaw : 0, st: has('st') ? m.st : '',
    mine: pick('mine'), walk: pick('walk'), here: pick('here'), layout: pick('layout'), seed: pick('seed') } };
}

// a number in [0, 1) from the seed, the person and a salt (a 32-bit mix: the same everywhere, every run)
export function hash(seed, i, k) {
  let h = Math.imul(seed ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul(i + 0x632be5ab, 0xc2b2ae35) ^ Math.imul(k + 0x7f4a7c15, 0x27d4eb2f);
  h = Math.imul(h ^ (h >>> 16), 0x85ebca6b); h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35); h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}
// (a share as whole people, spread evenly: person i is one of round(n * share) by turns)
const takes = (i, share) => Math.floor((i + 1) * share + 1e-9) > Math.floor(i * share + 1e-9);
// the next send of a person due at `at` and sent at `now`: one period on, or after a late timer (the event loop held past
// a period: a GC, a big set) the first time after now on its own phase. None made up, and the phases, the stagger that
// spreads the crowd over the period, kept: a resync to now + every put everyone on one phase for good (v296 review)
export const nextAt = (at, now, every) => { const t = at + every; return t > now ? t : t + every * (Math.floor((now - t) / every) + 1); };
export const idOf = i => 'crowd-' + String(i + 1).padStart(2, '0');
export const nameOf = i => 'Crowd ' + String(i + 1).padStart(2, '0');

// each person's part: at this headset's circle or another's, walking or standing, in the room or elsewhere
export function roleOf(c, i) {
  const nm = Math.round(c.n * c.mine), mine = i < nm, o = i - nm;
  const here = takes(i, c.here);
  return { mine, j: mine ? i : o, nm, group: mine ? -1 : o % 3, k: mine ? i : Math.floor(o / 3), gn: mine ? nm : Math.ceil((c.n - nm - (o % 3)) / 3), walk: takes(i, c.walk), here,
    kind: here ? 'ar' : i % 2 ? 'ar' : 'vr', st: mine ? c.st : 'crowd-' + 'abc'[o % 3] };
}
// the members list's entries for the crowd (as relay/server.mjs's pub(): no out)
export function crowdMembers(c, version, since) {
  const out = [];
  for (let i = 0; i < c.n; i++) { const r = roleOf(c, i); out.push({ id: idOf(i), name: nameOf(i), color: PALETTE[i % PALETTE.length], kind: r.kind, here: r.here, version: version || '', since }); }
  return out;
}

// the front layout's places: rows 0.8 m apart from 1.6 m out, at least 0.7 m apart along a row, within 50 degrees each
// side of the headset's heading, each row filled from its middle out; [the row's radius, the angle off the heading]
const FRONT = (() => {
  const out = [], half = 50 * Math.PI / 180;
  for (let r = 0; out.length < CROWD_MAX; r++) {
    const rho = 1.6 + 0.8 * r, m = Math.floor(2 * rho * half / 0.7) + 1;
    const a = Array.from({ length: m }, (_, k) => (m === 1 ? 0 : -half + 2 * half * k / (m - 1))).sort((x, y) => Math.round(1e6 * (Math.abs(x) - Math.abs(y))) || x - y);
    for (const x of a) out.push([rho, x]);
  }
  return out.slice(0, CROWD_MAX);
})();
const dir = a => [-Math.sin(a), -Math.cos(a)];   // (the floor's direction of a heading)
const r3 = v => Math.round(v * 1000) / 1000, r4 = v => Math.round(v * 10000) / 10000;
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
// a head's or a grip's turn: the heading (about y), then the pitch (about x; up is positive), as three.js's Euler YXZ
const quat = (yaw, pitch) => { const cy = Math.cos(yaw / 2), sy = Math.sin(yaw / 2), cx = Math.cos(pitch / 2), sx = Math.sin(pitch / 2); return [cy * sx, sy * cx, -sy * sx, cy * cx]; };

// where person i stands (its spot, the floor's x and z), the centre it faces, and the direction along its row (tangent)
function placeOf(c, i, r) {
  const H = c.yaw, [cx, cz] = c.at, jit = k => (hash(c.seed, i, k) - 0.5) * 0.3;
  if (r.mine) {
    if (c.layout === 'ring') {
      const a = H + 2 * Math.PI * (r.j + 0.5 + (hash(c.seed, i, 3) - 0.5) * 0.5) / Math.max(1, r.nm), rho = 1.4 + 1.6 * hash(c.seed, i, 4), [dx, dz] = dir(a);
      return { x: cx + rho * dx, z: cz + rho * dz, fx: cx, fz: cz, a, rho };
    }
    const [rho, off] = FRONT[r.j], a = H + off, [dx, dz] = dir(a);
    return { x: cx + rho * dx + jit(1), z: cz + rho * dz + jit(2), fx: cx, fz: cz, a, rho };
  }
  // (another circle: three groups about 7 m off, at -40, 0 and +40 degrees, each a ring round its own centre)
  const ga = H + [-40, 0, 40][r.group] * Math.PI / 180, [gx, gz] = dir(ga), Gx = cx + 7 * gx, Gz = cz + 7 * gz;
  const a = 2 * Math.PI * (r.k + 0.5 * hash(c.seed, i, 5)) / Math.max(1, r.gn), rho = 0.9 + 0.6 * hash(c.seed, i, 6), [dx, dz] = dir(a);
  return { x: Gx + rho * dx, z: Gz + rho * dz, fx: Gx, fz: Gz, a, rho, gx: Gx, gz: Gz };
}

// person i's presence at t seconds of the crowd's clock, as a headset's presenceOut sends it (st, head, hands, g, ts; sp and
// al empty: never a shared space or a lining up, so never "aligned here"; no bv, no lu: no version note, no line-up notes)
export function crowdPose(c, i, t, ts) {
  const r = roleOf(c, i), P = placeOf(c, i, r), h = k => hash(c.seed, i, k);
  const eye = 1.55 + 0.25 * h(7), ph = 2 * Math.PI * h(8);
  let x = P.x, z = P.z, yaw, pitch, bob = 0, swing = 0;
  if (r.walk) {
    const v = 0.4 + 0.5 * h(9), back = h(10) < 0.5 ? -1 : 1;
    let vx, vz;
    if (r.mine && c.layout === 'ring') {
      // (round the ring at its radius: v at most, so a body steps rather than glides, under 1 m/s)
      const w = back * v / P.rho, a = P.a + w * t, [dx, dz] = dir(a);
      x = c.at[0] + P.rho * dx; z = c.at[1] + P.rho * dz;
      vx = P.rho * w * -Math.cos(a); vz = P.rho * w * Math.sin(a);
    } else {
      // (an ellipse of 1.2 x 0.4 m round its spot, the long way along its row; v its fastest, at the ends of the short way)
      const A = 0.6, B = 0.2, w = back * v / A, u = w * t + ph, rx = P.x - P.fx, rz = P.z - P.fz, rl = Math.hypot(rx, rz) || 1, Rx = rx / rl, Rz = rz / rl, Tx = -Rz, Tz = Rx;
      x = P.x + A * Math.cos(u) * Tx + B * Math.sin(u) * Rx; z = P.z + A * Math.cos(u) * Tz + B * Math.sin(u) * Rz;
      vx = -A * w * Math.sin(u) * Tx + B * w * Math.cos(u) * Rx; vz = -A * w * Math.sin(u) * Tz + B * w * Math.cos(u) * Rz;
    }
    yaw = Math.atan2(-vx, -vz); pitch = -0.12 + 0.04 * Math.sin(2 * Math.PI * 0.13 * t + ph);
    bob = 0.015 * Math.cos(2 * Math.PI * 1.8 * t + ph); swing = 0.12 * Math.sin(2 * Math.PI * 0.9 * t + ph);
  } else {
    // (standing: facing the centre within 25 degrees, wandering slowly, the head swaying a centimetre)
    yaw = Math.atan2(-(P.fx - x), -(P.fz - z)) + (h(11) - 0.5) * (50 * Math.PI / 180) + 0.14 * Math.sin(2 * Math.PI * 0.07 * t + ph);
    pitch = (h(12) - 0.5) * 0.35 + 0.05 * Math.sin(2 * Math.PI * 0.11 * t + ph);
    x += 0.01 * Math.sin(2 * Math.PI * 0.23 * t + ph); z += 0.01 * Math.sin(2 * Math.PI * 0.31 * t + 2 * ph);
  }
  const [fx, fz] = dir(yaw), Rx = Math.cos(yaw), Rz = -Math.sin(yaw), q = quat(yaw, pitch);
  const head = [r3(x), r3(eye + bob), r3(z), r4(q[0]), r4(q[1]), r4(q[2]), r4(q[3])];
  // (a stander points now and then: every 6 to 10 s one hand, by turns, for 2 to 3 s, raised and forward, its ray 2.5 m)
  let point = -1, s = 0;
  if (!r.walk) {
    const per = 6 + 4 * h(13), dur = 2 + h(14), u = t + per * h(15), k = Math.floor(u / per), at = u - k * per;
    s = Math.min(smooth(0, 0.3, at), 1 - smooth(dur - 0.3, dur, at));
    if (s > 0) point = k % 2;
  }
  const g = [], hands = [];
  for (let k = 0; k < 2; k++) {
    const side = k ? 1 : -1, up = k === point ? s : 0, ahead = 0.25 + side * swing + 0.2 * up;
    const gx = x + 0.2 * side * Rx + ahead * fx, gy = eye + bob - 0.6 + 0.35 * up, gz = z + 0.2 * side * Rz + ahead * fz, gp = 0.35 * up;
    const gq = quat(yaw, gp);
    g.push([r3(gx), r3(gy), r3(gz), r4(gq[0]), r4(gq[1]), r4(gq[2]), r4(gq[3])]);
    // (its ray: down and forward at rest, raised as it points; the length what it points at, 0 when nothing)
    const rp = -0.6 * (1 - up) + 0.25 * up;
    hands.push([r3(gx + 0.05 * fx), r3(gy), r3(gz + 0.05 * fz), r3(fx * Math.cos(rp)), r3(Math.sin(rp)), r3(fz * Math.cos(rp)), r3(2.5 * up)]);
  }
  return { st: r.st, head, hands, g, sp: '', al: '', ts: Math.round(ts) };
}
