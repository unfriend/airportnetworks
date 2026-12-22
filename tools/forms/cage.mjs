// A coarse cage of quads made smooth, for forms with a flow of their own: a palm, a face, folded walls with windows.
//   cage = { v: [[x, y, z, ..], ..], f: [[a, b, c, d] or [a, b, c], ..], crease: { 'a,b': sharpness } }
// Numbers after x, y, z (shade, a colour number) are carried along. Faces run counter-clockwise from outside.
import { mesh, normals } from './mesh.mjs';
import { compile, gradient } from './field.mjs';

const ek = (a, b) => (a < b ? a + ',' + b : b + ',' + a);
const mean = l => l[0].map((_, k) => l.reduce((s, p) => s + p[k], 0) / l.length);
const lerp = (a, b, t) => a.map((v, k) => v + (b[k] - v) * t);
// subdivide(cage, n, { crease }) -> cage: Catmull and Clark's rule n times. crease: edges kept sharp for that many rounds
// (a part of one blends), joined to the cage's own; an open border stays a smooth line. pin: vertices that never move
export function subdivide(cage, n = 1, { crease = {}, pin } = {}) {
  let V = cage.v.map(p => p.slice()), F = cage.f.map(f => f.slice()), C = new Map(), fix = new Set(pin || cage.pin || []);
  for (const src of [cage.crease || {}, crease]) for (const k in src) { const [a, b] = k.split(',').map(Number); C.set(ek(a, b), src[k]); }
  for (let r = 0; r < n; r++) {
    const E = new Map(), fp = F.map(f => mean(f.map(i => V[i])));
    F.forEach((f, q) => f.forEach((a, k) => { const b = f[(k + 1) % f.length], e = ek(a, b), x = E.get(e); if (x) x.f.push(q); else E.set(e, { a, b, f: [q], s: C.get(e) || 0 }); }));
    const out = [], at = new Map(), vf = V.map(() => []), ve = V.map(() => []);
    F.forEach((f, q) => f.forEach(i => vf[i].push(q))); for (const [k, e] of E) { ve[e.a].push(k); ve[e.b].push(k); }
    V.forEach((p, i) => {
      const es = ve[i].map(k => E.get(k)), sharp = es.filter(e => e.f.length === 1 || e.s > 0);
      if (!es.length || fix.has(i)) { out.push(p.slice()); return; }
      const m = es.length, R = mean(es.map(e => lerp(V[e.a], V[e.b], 0.5))), Q = mean(vf[i].map(q => fp[q])), smooth = p.map((v, k) => (Q[k] + 2 * R[k] + (m - 3) * v) / m);
      if (sharp.length < 2) { out.push(m < 3 ? p.slice() : smooth); return; }
      const s = sharp.some(e => e.f.length === 1) ? 1 : Math.min(1, sharp.reduce((a, e) => a + e.s, 0) / sharp.length);
      if (sharp.length > 2) { out.push(lerp(smooth, p, s)); return; }
      const o = sharp.map(e => V[e.a === i ? e.b : e.a]), line = p.map((v, k) => 0.75 * v + 0.125 * (o[0][k] + o[1][k]));
      out.push(lerp(smooth, line, s));
    });
    const fi = fp.map(p => out.push(p) - 1), C2 = new Map();
    for (const [k, e] of E) {
      const mid = lerp(V[e.a], V[e.b], 0.5), s = e.f.length < 2 ? 1 : Math.min(1, e.s), soft = e.f.length < 2 ? mid : mean([V[e.a], V[e.b], fp[e.f[0]], fp[e.f[1]]]), i = out.push(lerp(soft, mid, s)) - 1;
      at.set(k, i); if (e.s > 1) { C2.set(ek(e.a, i), e.s - 1); C2.set(ek(i, e.b), e.s - 1); }
    }
    const G = []; F.forEach((f, q) => f.forEach((a, k) => { const b = f[(k + 1) % f.length], z = f[(k + f.length - 1) % f.length]; G.push([a, at.get(ek(a, b)), fi[q], at.get(ek(z, a))]); }));
    V = out; F = G; C = C2;
  }
  return { v: V, f: F, crease: Object.fromEntries(C), pin: [...fix] };
}
// shrink(cage, node) -> cage: every vertex taken onto a field's surface, then evened out along it `relax` times, so the
// cage gives the flow and the field the form. keep(i): vertices to leave where they are
export function shrink(cage, node, { h, relax = 2, steps = 4, keep = () => false } = {}) {
  const f = compile(node), V = cage.v.map(p => p.slice()), nb = V.map(() => new Set()), E = new Map();
  cage.f.forEach(q => q.forEach((a, k) => { const b = q[(k + 1) % q.length]; nb[a].add(b); nb[b].add(a); E.set(ek(a, b), (E.get(ek(a, b)) || 0) + 1); }));
  const edge = new Set(); for (const [k, c] of E) if (c === 1) k.split(',').forEach(i => edge.add(+i));
  const size = Math.max(...V.map(p => Math.max(...p.slice(0, 3).map(Math.abs)))) || 1, e = h || size * 1e-4, pull = i => { let p = V[i]; for (let s = 0; s < steps; s++) { const d = f(p[0], p[1], p[2]), g = gradient(f, p, e); for (let k = 0; k < 3; k++) p[k] -= d * g[k]; } };
  for (let r = 0; r <= relax; r++) {
    if (r) { const M = V.map((p, i) => (keep(i) || edge.has(i) ? p : lerp(p, mean([...nb[i]].map(j => V[j])), 0.5))); for (let i = 0; i < V.length; i++) for (let k = 0; k < 3; k++) V[i][k] = M[i][k]; }
    for (let i = 0; i < V.length; i++) if (!keep(i)) pull(i);
  }
  return { ...cage, v: V };
}
// the cage as a mesh (a quad split along its shorter way); numbers after x, y, z: occlusion, pigment. With a field its
// normals are the field's own
export function skin(cage, node, h) {
  const T = [], V = cage.v, d = (a, b) => (V[a][0] - V[b][0]) ** 2 + (V[a][1] - V[b][1]) ** 2 + (V[a][2] - V[b][2]) ** 2;
  for (const f of cage.f) { if (f.length === 3) T.push(...f); else if (f.length === 4) { const [a, b, c, e] = f; if (d(a, c) <= d(b, e)) T.push(a, b, c, a, c, e); else T.push(a, b, e, b, c, e); } else for (let i = 1; i + 1 < f.length; i++) T.push(f[0], f[i], f[i + 1]); }
  const m = mesh(V.flatMap(p => p.slice(0, 3)), T, { ao: V.map(p => (p[3] === undefined ? 1 : p[3])), pig: V.map(p => p[4] || 0) });
  if (node) { const f = compile(node), e = h || Math.max(...V.map(p => Math.max(...p.slice(0, 3).map(Math.abs)))) * 1e-4; for (let i = 0; i < V.length; i++) m.nrm.set(gradient(f, V[i], e), 3 * i); } else normals(m);
  return m;
}
