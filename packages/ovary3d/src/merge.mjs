// Several of the story's programs as one (src/shaders.mjs; in and out: leaned texts, src/lean.mjs). Two materials of one kind say the same but for a statement or two, the set's own paint, and a
// few numbers: what they share stands once, what only some of them say stands under a branch on uPick (one number a material: the card goes one way for a whole draw, so a pixel does what it
// did), numbers that differ come from uN. A headset's driver takes 26 ms for any program and then by its length: one text for four materials is four times 26 ms and three times the shared part
// saved in a first opening.
//   merge([[v, f], ..]) -> null, or { t: [v, f], pick: [each one's uPick], of: [{ as: { its name in the merged text: the material's own }, n: [the numbers] }, ..], none: [samplers] }
//   (none: every sampler of the text; a material without one is given an empty picture, or two kinds of sampler would stand on one unit and the card would refuse to draw)
// (a program may carry `has`, { name: [kinds] }: what its materials hand over, whether its text asks for it or not)
// Refused, so left apart (null): programs of which only some throw pixels away (discard keeps a card from skipping hidden pixels early), an attribute of one name and two types, more than
// 16 attributes, 200 vectors of uniforms or 15 of varyings, and whatever this file does not know for certain.
import { words, shake } from './lean.mjs';
const NUM = /^(?:\d+\.\d*|\.\d+|\d+(?:\.\d*)?e[+-]?\d+)$/, NAME = /^[A-Za-z_]/, TYPE = /^(?:float|int|uint|bool|[biu]?vec[234]|mat[234])$/, SIZE = { float: 1, int: 1, bool: 1, vec2: 1, vec3: 1, vec4: 1, mat2: 2, mat3: 3, mat4: 4 };
const commas = w => { const l = []; let c = [], d = 0; for (const t of w) { if (t === '(' || t === '[' || t === '{') d++; else if (t === ')' || t === ']' || t === '}') d--; if (t === ',' && !d) { l.push(c); c = []; } else c.push(t); } l.push(c); return l; };
// a statement: { b: [..], pre } a block with what stands before it (if (..), for (..), else), { q: type, l: [[name, ..]] } a declaration, { w } any other
function parse(T, structs) {
  let i = 0; const upto = (a, b) => { const j = i; let d = 0; do { if (T[i] === a) d++; else if (T[i] === b) d--; i++; } while (d); return T.slice(j, i); };
  const stmts = () => { const l = []; while (i < T.length && T[i] !== '}') { const s = stmt(); if (s) l.push(s); } return l; };
  const body = pre => { if (T[i] === '{') { i++; const b = stmts(); i++; return { pre, b }; } return { pre, b: [stmt()] }; };
  const stmt = () => {
    if (T[i] === ';') { i++; return null; } if (T[i] === '{') return body([]);
    if (T[i] === 'for') { i++; return body(['for', ...upto('(', ')')]); }
    if (T[i] === 'if') { i++; const a = body(['if', ...upto('(', ')')]); if (T[i] === 'else') { i++; a.e = T[i] === 'if' ? { pre: ['else'], b: [stmt()] } : body(['else']); } return a; }
    if (/^(?:while|do|switch)$/.test(T[i])) throw new Error('merge: ' + T[i]);
    const j = i; let d = 0; while (T[i] !== ';' || d) { if (T[i] === '(') d++; if (T[i] === ')') d--; i++; } i++; let w = T.slice(j, i - 1); if (w[0] === 'const') w = w.slice(1);
    if ((TYPE.test(w[0]) || structs.has(w[0])) && NAME.test(w[1] || '')) return { q: w[0], l: commas(w.slice(1)) }; return { w };
  };
  return stmts();
}
const kids = s => [s.b, s.e && [s.e]].filter(Boolean), each = (l, fn) => { for (const s of l) { fn(s); for (const k of kids(s)) each(k, fn); } };
// a half of a program: its globals by name, main as statements. sig: what a name must agree on to be the same thing in two programs
function half(text) {
  const T = words(text).filter(t => t !== 'highp'), G = new Map(), structs = new Set(), order = []; let i = 0, main = null;
  const add = (n, o) => { if (G.has(n)) throw new Error('merge: two of ' + n); G.set(n, o); order.push(n); };
  while (i < T.length) {
    const a = i; let d = 0, fn = false; for (; ; i++) { const t = T[i]; if (t === '(' || t === '{') { if (t === '{' && !d && T[i - 1] === ')') fn = true; d++; } else if (t === ')' || t === '}') { d--; if (!d && t === '}' && fn) { i++; break; } } else if (t === ';' && !d) { i++; break; } }
    const w = T.slice(a, i); if (w[0] === 'precision') continue;
    if (w[0] === 'struct') { structs.add(w[1]); add(w[1], { k: 'struct', w, sig: w.join(' ') }); continue; }
    if (fn) { if (w[1] === 'main') main = w.slice(5, -1); else add(w[1], { k: 'fn', w }); continue; }
    let q = 0; while (/^(?:uniform|in|out|flat|smooth|centroid|const|mediump|lowp)$/.test(w[q])) q++; const head = w.slice(0, q), type = w[q], k = head.includes('uniform') ? 'uniform' : head.includes('in') ? 'in' : head.includes('out') ? 'out' : 'glob';
    for (const x of commas(w.slice(q + 1, -1))) add(x[0], { k, head, type, rest: x.slice(1), sig: [k === 'glob' ? 'glob ' + head.join(' ') : head.filter(t => t !== 'in' && t !== 'out').join(' '), type, ...x.slice(1)].join(' ') });
  }
  if (!main) throw new Error('merge: no main'); return { G, order, structs, main: scopes(parse(main, structs)) };
}
// a name that an inner block uses again for something of another kind (vec2 q within float q) is told apart by its kind there, in every program alike: from here on a name of main is one kind of thing
function scopes(L) {
  const kind = new Map(), type = (s, x) => s.q + (x[1] === '[' ? x.slice(1, x.indexOf(']') + 1).join('') : ''), W = (w, m) => (m.size ? w.map((t, i) => (m.has(t) && w[i - 1] !== '.' ? m.get(t) : t)) : w);
  const go = (l, m) => { m = new Map(m); return l.map(s => {
    if (s.b) return { pre: W(s.pre, m), b: go(s.b, m), ...(s.e ? { e: go([s.e], m)[0] } : {}) }; if (!s.q) return { w: W(s.w, m) };
    return { q: s.q, l: s.l.map(x => { const t = type(s, x), rest = W(x.slice(1), m), n = x[0]; if (!kind.has(n)) kind.set(n, t); if (kind.get(n) === t) m.delete(n); else m.set(n, `${n}_${t.replace(/\W/g, '')}`); return [m.get(n) || n, ...rest]; }) };
  }); };
  return go(L, new Map());
}
// every word of a half changed by map (never a member after a dot, nor a struct's own list)
function renamed(H, map) {
  const W = w => w.map((t, i) => (map.has(t) && w[i - 1] !== '.' ? map.get(t) : t)), S = s => (s.b ? { pre: W(s.pre), b: s.b.map(S), ...(s.e ? { e: S(s.e) } : {}) } : s.q ? { q: s.q, l: s.l.map(W) } : { w: W(s.w) });
  const G = new Map(), N = n => (map.has(n) ? map.get(n) : n); for (const [n, o] of H.G) G.set(N(n), o.k === 'struct' ? o : o.k === 'fn' ? { ...o, w: W(o.w) } : { ...o, rest: W(o.rest) });
  return { G, order: H.order.map(N), structs: H.structs, main: H.main.map(S) };
}
const locals = H => { const m = new Map(); each(H.main, s => { if (s.q) for (const x of s.l) { const t = s.q + (x[1] === '[' ? x.slice(1, x.indexOf(']') + 1).join('') : ''); if (m.has(x[0]) && m.get(x[0]) !== t) m.set(x[0], '?'); else m.set(x[0], t); } }); return m; };
const said = x => (typeof x === 'string' ? x : x.n[0]);   // (a number that differs: { n: [each program's] })

const quiet = () => {};
export function merge(P, { most = 8, why = null } = {}) {
  // (the other way round where one order is refused: a name can be got out of the way in the later text only)
  if (!why || why !== quiet) { const r = merge(P, { most, why: quiet }); if (r) return r; const b = merge(P.slice().reverse(), { most, why: quiet }); if (b) return { ...b, of: b.of.reverse(), pick: P.map((_, i) => P.length - 1 - i) }; if (!why) return null; }
  let out; try { out = P.slice(1).reduce((M, p, k) => join(M, p, k + 1, most), first(P[0])); } catch (e) { if (/^(?:merge|lean):/.test(e.message)) { if (why) why(e.message); return null; } throw e; }
  return finish(out, P.length, P);
}
function first(p) { const [V, F] = p.map(half), I = s => (s.b ? { own: [0], pre: s.pre, b: s.b.map(I), ...(s.e ? { e: I(s.e) } : {}) } : { own: [0], ...s }); return { V, F, main: [V.main.map(I), F.main.map(I)], cut: /\bdiscard\b/.test(p[1]), as: [{}] }; }

function join(M, p, k, most) {
  if (/\bdiscard\b/.test(p[1]) !== M.cut) throw new Error('merge: discard');
  let H = p.map(half); const MH = [M.V, M.F], as = {}, all = new Set([...MH, ...H].flatMap(h => [...h.G.keys(), ...locals(h).keys()])), L = MH.map((h, i) => locals({ main: M.main[i] }));
  const fresh = n => { for (let i = k + 1; ; i++) { const x = `${n}_${i}`; if (!all.has(x)) { all.add(x); return x; } } }, both = (hs, n) => hs.map(h => h.G.get(n)).filter(Boolean);
  // 1. a name that means something else in the merged text gets another one, in both halves
  for (const h of H) { const l = locals(h); for (const n of l.keys()) if (h.G.has(n)) throw new Error('merge: a local named as a global: ' + n); }
  const map = new Map(), own = [new Map(), new Map()], fits = (a, b) => a.k === b.k || (/^(?:in|out)$/.test(a.k) && /^(?:in|out)$/.test(b.k)) ? a.sig === b.sig : false;
  for (const n of new Set(H.flatMap(h => [...h.G.keys()]))) {
    const mine = both(H, n), theirs = both(MH, n), attr = !!H[0].G.get(n) && H[0].G.get(n).k === 'in', mAttr = M.V.G.get(n) && M.V.G.get(n).k === 'in'; if (mine[0].k === 'fn' || mine[0].k === 'struct') { if (mine[0].k === 'struct' && theirs.length && theirs[0].sig !== mine[0].sig) throw new Error('merge: struct ' + n); if (theirs.length && theirs[0].k !== mine[0].k) map.set(n, fresh(n)); continue; }
    const clash = (theirs.length && (attr !== !!mAttr || !theirs.every(t => mine.every(m => fits(m, t))))) || L.some(l => l.has(n)); if (!clash) continue; if (attr || n === 'fxOut') throw new Error('merge: attribute ' + n); map.set(n, fresh(n));
  }
  H.forEach((h, i) => { for (const [n, t] of locals(h)) { if (t === '?') throw new Error('merge: one name, two types: ' + n); if (map.has(n)) throw new Error('merge: ' + n); const o = L[i].get(n); if (MH.some(m => m.G.has(n)) || (o !== undefined && o !== t)) own[i].set(n, fresh(n)); } });
  H = H.map((h, i) => (map.size + own[i].size ? renamed(h, new Map([...map, ...own[i]])) : h));
  // (functions: the same name and text is one; else this program's stands beside it under its own name, and what calls it follows. In their order: each stands after what it calls)
  H = H.map((h, i) => { for (const n of h.order.slice()) { const f = h.G.get(n); if (!f || f.k !== 'fn') continue; const o = MH[i].G.get(n), other = MH[1 - i].G.get(n) || H[1 - i].G.get(n); if (!o || o.w.join(' ') === f.w.join(' ')) { if (!o && other && other.k !== 'fn') throw new Error('merge: ' + n); continue; } h = renamed(h, new Map([[n, fresh(n)]])); } return h; });
  const OURS = /^(modelMatrix|viewMatrix|modelViewMatrix|projectionMatrix|normalMatrix|cameraPosition|isOrthographic)$/;   // (three.js hands these over by their names)
  // 2. a varying or uniform the merged text has not: one of the same kind that this program does not use will do (fewer to hand over)
  const slot = new Map(), used = new Set(H.flatMap(h => [...h.G.keys()]));
  for (const kind of ['out', 'uniform']) for (const n of new Set(H.flatMap(h => h.order.filter(n => h.G.get(n).k === kind)))) {
    if (n === 'fxOut' || OURS.test(n) || both(MH, n).length) continue; const s = both(H, n)[0].sig, c = [...new Set(MH.flatMap(h => h.order))].find(m => !used.has(m) && m !== 'fxOut' && !OURS.test(m) && !(kind === 'uniform' && p.has && p.has[m]) && both(MH, m).every(o => (o.k === kind || (kind === 'out' && o.k === 'in')) && o.sig === s) && !(M.V.G.get(m) && M.V.G.get(m).k === 'in'));
    if (c) { slot.set(n, c); used.add(c); }
  }
  if (slot.size) H = H.map(h => renamed(h, slot));
  for (const h of p.map(half)) for (const [n, o] of h.G) if (o.k === 'uniform') { const a = map.get(n) || n, b = slot.get(a) || a; if (b !== n) as[b] = n; }
  // 3. the globals together, then main, statement by statement
  H.forEach((h, i) => { const m = MH[i], add = []; for (const n of h.order) { const o = h.G.get(n), t = m.G.get(n); if (!t) { m.G.set(n, o); add.push(n); } else if (o.k === 'glob' && t.sig !== o.sig) throw new Error('merge: ' + n); } m.order.push(...add); for (const s of h.structs) m.structs.add(s); });
  M.main = M.main.map((l, i) => weave(l, H[i].main, k, most)); M.as.push(as); return M;
}
// the same words but for up to `most` numbers with a point: 0 no, else how much is shared
function like(a, b, most) {
  const A = flat(a), B = flat(b); if (A.length !== B.length) return 0; let n = 0; for (let i = 0; i < A.length; i++) { const x = said(A[i]); if (x === B[i] && typeof A[i] === 'string') continue; if (typeof A[i] !== 'string' || (NUM.test(x) && NUM.test(B[i]))) { if (x !== B[i] || typeof A[i] !== 'string') n++; continue; } return 0; }
  return n > most ? 0 : A.length + 1 - n * .5;
}
const flat = s => (s.b ? [...s.pre, '{', ...s.b.flatMap(flat), '}', ...(s.e ? flat(s.e) : [])] : s.q ? [s.q, ...s.l.flatMap((x, i) => (i ? [',', ...x] : x)), ';'] : [...s.w, ';']);
const with_ = (x, y, own, k) => x.map((t, i) => { if (typeof t === 'string' && t === y[i]) return t; const n = typeof t === 'string' ? [] : t.n.slice(); if (typeof t === 'string') for (const o of own) n[o] = t; n[k] = y[i]; for (let j = 0; j <= k; j++) if (n[j] === undefined) n[j] = n.find(z => z !== undefined); return { n }; });
function both1(a, b, k) {   // (the same statement in both)
  const own = [...a.own, k]; if (a.b) return { own, pre: with_(a.pre, b.pre, a.own, k), b: a.b.map((s, i) => both1(s, b.b[i], k)), ...(a.e ? { e: both1(a.e, b.e, k) } : {}) };
  if (a.q) return { own, q: a.q, l: a.l.map((x, i) => with_(x, b.l[i], a.own, k)) }; return { own, w: with_(a.w, b.w, a.own, k) };
}
const mine = (s, k) => (s.b ? { own: [k], pre: s.pre, b: s.b.map(x => mine(x, k)), ...(s.e ? { e: mine(s.e, k) } : {}) } : { own: [k], ...s });
function weave(A, B, k, most) {
  const n = A.length, m = B.length, S = A.map(a => B.map(b => like(a, b, most) || inner(a, b, most))), T = Array.from({ length: n + 1 }, () => new Float64Array(m + 1));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) T[i][j] = Math.max(T[i + 1][j], T[i][j + 1], S[i][j] ? T[i + 1][j + 1] + S[i][j] : 0);
  const o = []; let i = 0, j = 0; while (i < n || j < m) {
    if (i < n && j < m && S[i][j] && T[i][j] === T[i + 1][j + 1] + S[i][j]) { o.push(like(A[i], B[j], most) ? both1(A[i], B[j], k) : { own: [...A[i].own, k], pre: A[i].pre, b: weave(A[i].b, B[j].b, k, most) }); i++; j++; }
    else if (i < n && T[i][j] === T[i + 1][j]) o.push(A[i++]); else if (j < m) o.push(mine(B[j++], k)); else o.push(A[i++]);
  }
  return o;
}
// (two blocks with the same head that share at least half of what is in them are woven too)
function inner(a, b, most) { if (!a.b || !b.b || a.e || b.e || a.pre.map(said).join(' ') !== b.pre.join(' ') || a.pre.some(t => typeof t !== 'string')) return 0; let s = 0; const got = new Set(); for (const x of a.b) for (let j = 0; j < b.b.length; j++) if (!got.has(j)) { const l = like(x, b.b[j], most); if (l) { s += l; got.add(j); break; } } return s > .5 * Math.max(flat(a).length, flat(b).length) ? s : 0; }

// (what is handed over: 'vec4', a list of five 'vec4[5', bare numbers '#20'; a list may be longer than the text's, never shorter)
const WIDE = { float: 1, int: 1, bool: 1, vec2: 2, vec3: 3, vec4: 4, mat2: 4, mat3: 9, mat4: 16 }, suits = (c, g) => { const many = g.rest[0] === '[' ? +g.rest[1] : 0; if (c[0] === '#') return +c.slice(1) >= (many || 1) * WIDE[g.type]; const [k, n] = c.split('['); return k === (/^(?:int|bool)$/.test(g.type) ? 'float' : g.type) && (many ? +n >= many : n === undefined); };
function finish(M, n, P) {
  const N = [], num = t => { if (typeof t === 'string') return [t]; const v = Array.from({ length: n }, (_, i) => (t.n[i] === undefined ? null : t.n[i])), f = v.find(x => x !== null); if (v.every(x => x === null || +x === +f)) return [f]; let j = N.findIndex(o => o.every((x, i) => x === null || v[i] === null || +x === +v[i])); if (j < 0) { j = N.length; N.push(v); } else N[j] = N[j].map((x, i) => (x === null ? v[i] : x)); return ['uN', '[', String(j), ']']; }, W = w => w.flatMap(num);
  const cond = own => { if (own.length === 1) return ['uPick', '==', own[0] + '.0']; const lo = own[0], hi = own[own.length - 1]; if (hi - lo + 1 === own.length) return lo === 0 ? ['uPick', '<', hi + '.5'] : hi === n - 1 ? ['uPick', '>', lo - 1 + '.5'] : ['uPick', '>', lo - 1 + '.5', '&&', 'uPick', '<', hi + '.5']; return own.flatMap((o, i) => (i ? ['||'] : []).concat(['uPick', '==', o + '.0'])); };
  // (a value that only some of them declare stands at the head of its block, for whoever reads it further on)
  const block = (l, all) => {
    const head = new Map(), o = []; let i = 0; const stands = all.length;
    const decl = l.some(s => s.own.length < stands), one = s => { if (s.b) return [...W(s.pre), '{', ...block(s.b, s.own), '}', ...(s.e ? one({ ...s.e, own: s.own }) : [])]; if (!s.q) return [...W(s.w), ';']; return null; };
    const many = new Set(); { const c = new Map(); for (const s of l) if (s.q) for (const x of s.l) c.set(said(x[0]), (c.get(said(x[0])) || 0) + 1); for (const [x, y] of c) if (y > 1) many.add(x); }
    const put = s => { const t = one(s); if (t) return t; const w = s.own.length < stands || (decl && s.l.some(x => many.has(said(x[0])))); if (!w) return [s.q, ...s.l.flatMap((x, i) => (i ? [','] : []).concat(W(x))), ';'];
      return s.l.flatMap(x => { const e = x.findIndex(t => t === '='), nm = x[0]; head.set(nm, [s.q, nm, ...W(e < 0 ? x.slice(1) : x.slice(1, e))].join(' ')); return e < 0 ? [] : [nm, '=', ...W(x.slice(e + 1)), ';']; }); };
    let past = null; while (i < l.length) {
      const own = l[i].own; if (own.length === stands) { o.push(...put(l[i++])); past = null; continue; }
      const run = []; while (i < l.length && l[i].own.join() === own.join()) run.push(...put(l[i++])); if (!run.length) continue;
      const apart = past && past.every(x => !own.includes(x)); past = apart ? [...past, ...own] : own.slice(); o.push(...(apart ? ['else'] : []), ...(apart && past.length === stands ? [] : ['if', '(', ...cond(own), ')']), '{', ...run, '}');
    }
    return [...[...head.values()].flatMap(h => [...h.split(' '), ';']), ...o];
  };
  const all = Array.from({ length: n }, (_, i) => i), H = [M.V, M.F], mains = M.main.map(l => block(l, all)), sam = new Set(); let vec = [0, 0], io = 0, at = 0;
  const T = H.map((h, i) => {
    const w = ['precision highp float;', 'precision highp int;', ...(i ? [] : []), ...['sampler2D', 'sampler2DArray', 'samplerCube', 'sampler3D'].map(s => `precision highp ${s};`)].join('\n'), o = [...words(w)];
    if (mains[i].includes('uPick')) { o.push('uniform', 'float', 'uPick', ';'); vec[i]++; } if (mains[i].includes('uN')) { o.push('uniform', 'float', 'uN', '[', String(N.length), ']', ';'); vec[i] += N.length; }
    // (what stands by itself first, then functions and the values made with them, in each program's order)
    for (const nm of h.order) { const g = h.G.get(nm); if (g.k === 'fn' || g.k === 'glob') continue; if (g.k === 'struct') { o.push(...g.w); continue; } if (/^sampler/.test(g.type)) sam.add(nm); else if (g.k === 'uniform') vec[i] += (SIZE[g.type] || 1) * (g.rest[0] === '[' ? +g.rest[1] : 1); else if (g.k === 'in' && !i) at++; else if (!i) io++; o.push(...g.head, g.type, nm, ...g.rest, ';'); }
    const left = h.order.filter(nm => /^(?:fn|glob)$/.test(h.G.get(nm).k)), done = new Set(); while (left.length) { const j = left.findIndex(nm => { const g = h.G.get(nm); return !(g.k === 'fn' ? g.w : g.rest).some(t => t !== nm && left.includes(t)); }); if (j < 0) throw new Error('merge: a ring of functions'); const nm = left.splice(j, 1)[0], g = h.G.get(nm); done.add(nm); if (g.k === 'fn') o.push(...g.w); else o.push(...g.head, g.type, nm, ...g.rest, ';'); }
    o.push('void', 'main', '(', ')', '{', ...mains[i], '}'); return shake(o).text;
  });
  // (a material may have a value of this name that its own text never asks for: it is handed over now, and must be of the kind the text says)
  for (const h of H) for (const [nm, g] of h.G) if (g.k === 'uniform' && P.some((p, i) => p.has && p.has[nm] && !(nm in M.as[i]) && p.has[nm].some(c => !suits(c, g)))) return null;
  if (N.length > 48 || vec.some(v => v > 200) || io > 15 || at > 16 || sam.size > 12) return null;
  return { t: T, pick: all, of: all.map(i => ({ as: M.as[i], n: N.map(v => +(v[i] === null ? 0 : v[i])) })), none: [...sam] };
}

// the groups worth making: again and again the two that save most, while the merged text takes a driver no longer than `cap` ms (a halt a wearer does not feel) and nobody carries a text much
// longer than its own (the longer a text, the more of a card's registers it holds, and the fewer pixels are worked on at once: the backdrop, over the whole picture, stays short). -> lists of numbers
export function groups(T, { cap = 125, cost, ops, far = [2.5, 120, 3, 800] }) {
  const own = T.map(t => t.map(x => ops(x).o)), memo = new Map(); let G = T.map((t, i) => ({ l: [i], ms: cost(t) }));
  const pair = (a, b) => { const l = [...a.l, ...b.l], k = l.join(); if (!memo.has(k)) { const r = merge(l.map(i => T[i])); let g = null; if (r) { const o = r.t.map(x => ops(x).o); if (l.every(i => o[1] <= Math.max(far[0] * own[i][1], own[i][1] + far[1]) && o[0] <= Math.max(far[2] * own[i][0], own[i][0] + far[3]))) g = { l, ms: cost(r.t), r }; } memo.set(k, g); } return memo.get(k); };
  for (;;) { let best = null; for (let i = 0; i < G.length; i++) for (let j = i + 1; j < G.length; j++) { const g = pair(G[i], G[j]); if (!g || g.ms > Math.max(cap, G[i].ms, G[j].ms)) continue; const s = G[i].ms + G[j].ms - g.ms; if (s > 3 && (!best || s > best.s)) best = { s, i, j, g }; } if (!best) return G; G = G.filter((_, i) => i !== best.i && i !== best.j).concat(best.g); }
}
