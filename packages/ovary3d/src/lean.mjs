// The texts of the story's programs, worked on as text (src/shaders.mjs): what a card is given, without what its main never comes to, and what it takes. From All the way in 3
// (packages/dive3/src/sets/look.js: words, shake, trim, count), whose story does this as it loads; here it is done beforehand and only looked up there (FX.plain, sets/look.js).
//   lean([v, f]) -> [v, f]       the whole texts of a material (FX.whole) with every #ifdef decided, #define put in, and nothing left that is never used
//   ops(text) -> { o, reads }    operations of a stage, 1 for each arithmetic one a component, 4 for a root, a sine; of two branches the dearer
//   cost([v, f]) -> ms           how long a Quest 3's driver takes for the program: a line through 40 of this story's own, timed there on 24 December 2026 (ASK.log): 2.7 + 5.5 for
//                                every hundred of a corner's operations + 4.8 for every hundred of a pixel's (within 12 ms as a rule); a loop's inside counts once
// comments gone, #ifdefs decided, #defines put in (one with arguments too: fwidth(x))
const TK = /[A-Za-z_]\w*|\d*\.?\d+(?:e[+-]?\d+)?\.?|<=|>=|==|!=|&&|\|\||\+\+|--|[+\-*/]=|[-+*/%(){};,.<>?:=!\[\]]/g;
export function words(src) {
  const on = [], mac = {}, out = [], toks = t => { const T = t.match(TK) || []; if (T.join('').length !== t.replace(/\s+/g, '').length) throw new Error('lean: a sign in a shader that words() does not know: ' + t.slice(0, 200)); return T; };
  const put = (T, inside = []) => {
    const o = []; for (let i = 0; i < T.length; i++) {
      const t = T[i], m = /^[A-Za-z_]/.test(t) && !inside.includes(t) ? mac[t] : undefined; if (m === undefined || (m.args && T[i + 1] !== '(')) { o.push(t); continue; }
      let body = m.body; if (m.args) { const a = [[]]; let d = 0; for (i++; ; i++) { const u = T[i]; if (u === '(' && d++ === 0) continue; if (u === ')' && --d === 0) break; if (u === ',' && d === 1) { a.push([]); continue; } a[a.length - 1].push(u); } body = body.flatMap(u => (m.args.includes(u) ? a[m.args.indexOf(u)] : [u])); }
      o.push(...put(body, [...inside, t]));
    } return o;
  };
  let run = []; const flush = () => { if (run.length) out.push(...put(toks(run.join('\n')))); run = []; };
  for (const l of src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '').split('\n')) {
    if (!/^\s*#/.test(l)) { if (on.every(Boolean)) run.push(l); continue; }
    const m = l.match(/^\s*#\s*(ifdef|ifndef|else|endif|define|undef)\b\s*(\w*)(\([^)]*\))?\s*(.*)$/); if (!m) throw new Error('lean: a line that words() does not know: ' + l); flush();
    if (m[1] === 'ifdef') on.push(mac[m[2]] !== undefined); else if (m[1] === 'ifndef') on.push(mac[m[2]] === undefined); else if (m[1] === 'else') on.push(!on.pop()); else if (m[1] === 'endif') on.pop();
    else if (on.every(Boolean)) { if (m[1] === 'undef') delete mac[m[2]]; else mac[m[2]] = { args: m[3] ? m[3].slice(1, -1).split(',').map(x => x.trim()) : null, body: toks(m[4]) }; }
  }
  flush(); return out;
}
// What `main` does not come to is left out, function by function and name by name, and no define is left: so materials whose texts come to the same share one program. gone: what the
// pixels never read of the corners' work, a name of its own then and nothing handed over. Each kept thing on a line of its own (what a driver says names it)
const EDGY = /\w/;
export function shake(T, gone) {
  const D = [], by = new Map(); let i = 0, n = 0;
  const add = (names, text, o) => { const d = Object.assign({ names, text, keep: false }, o); D.push(d); for (const k of names) { const l = by.get(k); if (l) l.push(d); else by.set(k, [d]); } };
  while (i < T.length) {
    const a = i; let deep = 0, body = false; for (; i < T.length; i++) { const t = T[i]; if (t === '{') { deep++; body = true; } else if (t === '}') { if (!--deep && T[a] !== 'struct') { i++; break; } } else if (t === ';' && !deep) { i++; break; } }
    const w = T.slice(a, i); if (w[0] === ';') continue;
    if (w[0] === 'precision') { D.push({ names: [], text: w, keep: true }); continue; }
    if (w[0] === 'struct') { add([w[1]], w); continue; }
    const p = w.indexOf('('), e = w.indexOf('='); if (p > 0 && (e < 0 || p < e)) { if (body) add([w[p - 1]], w); continue; }   // (a function; one only announced is not needed: each stands before its use)
    // (a list of names, one by one: uniform highp vec3 a, b; vec2 a = vec2(1.0), b)
    let q = 0; while (/^(?:uniform|in|out|flat|smooth|centroid|const|highp|mediump|lowp)$/.test(w[q])) q++;
    const head = w.slice(0, q + 1), l = []; let c = [], d2 = 0; for (const t of w.slice(q + 1, -1)) { if (t === '(' || t === '[') d2++; else if (t === ')' || t === ']') d2--; if (t === ',' && !d2) { l.push(c); c = []; } else c.push(t); } l.push(c);
    for (const x of l) add([x[0]], [...head, ...x, ';'], { head, list: x });
  }
  const go = ['main']; while (go.length) for (const d of by.get(go.pop()) || []) { if (d.keep) continue; d.keep = true; for (const t of d.text) if (by.has(t)) go.push(t); }
  const read = new Set(), out = []; let last = null;
  for (const d of D) {
    if (!d.keep) continue; n++; let h = d.head; const io = h && (h.includes('in') || h.includes('out')); if (io && h.includes('in')) read.add(d.names[0]);
    if (io && gone && h.includes('out') && gone(d.names[0])) h = h.filter(t => t !== 'out' && t !== 'flat' && t !== 'centroid' && t !== 'smooth');
    if (h) { const k = h.join(' '); if (last && last.k === k) { last.t.push(',', ...d.list); continue; } last = { k, t: [...h, ...d.list] }; out.push(last.t); } else { last = null; out.push(d.text); }
  }
  const line = w => { let s = ''; for (const t of w) s += (s && EDGY.test(s[s.length - 1]) && EDGY.test(t[0])) || (t[0] === '-' && s.endsWith('-')) || (t[0] === '+' && s.endsWith('+')) || (/^\d/.test(t) && s.endsWith('.')) ? ' ' + t : t; return s; };
  return { text: out.map(w => line(w) + (w[w.length - 1] === ';' || w[w.length - 1] === '}' ? '' : ';')).join('\n') + '\n', read };
}
// What the corners work out and nobody reads (gone: a value the pixels never ask for): each such statement is left out, and what only it needed after it. A name is unread when it stands
// nowhere but where it is made or written; what a function writes to, or gives back through its arguments, keeps every call of it
const more_ = w => w.some(t => SETS_.test(t) || t === '++' || t === '--');
const TYPES = /^(?:float|int|uint|bool|[biu]?vec[234]|mat[234]|highp|mediump|lowp|const)$/, SETS_ = /^[-+*\/]?=$/;
function trim(T, gone) {
  // the text as a tree: a function's body, blocks, ifs and loops down to single statements
  let i = 0; const upto = (a, b) => { const j = i; let d = 0; do { if (T[i] === a) d++; else if (T[i] === b) d--; i++; } while (d); return T.slice(j, i); };
  const block = () => { i++; const l = []; while (T[i] !== '}') l.push(stmt()); i++; return { b: l }; };
  const stmt = () => {
    if (T[i] === '{') return block();
    if (T[i] === 'if' || T[i] === 'for') { const k = T[i++], c = upto('(', ')'), a = stmt(); let e = null; if (k === 'if' && T[i] === 'else') { i++; e = stmt(); } return { k, c, a, e }; }
    const j = i; while (T[i] !== ';') i++; i++; const w = T.slice(j, i - 1); let q = 0; while (TYPES.test(w[q]) || (q === 0 && /^[A-Z]\w*$/.test(w[0]) && /^\w/.test(w[1] || ''))) q++;
    if (!q) { let e = 1; while (w[e] === '.' || w[e] === '[') e += w[e] === '.' ? 2 : w.indexOf(']', e) - e + 1; return SETS_.test(w[e]) && !more_(w.slice(e + 1)) ? { w, to: w[0] } : { w }; }   // (a = b = c writes two: kept)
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
        if (n.l) { const k = n.l.filter(x => !(dead(x[0]) && !does(x) && !more_(x.slice(2)))); if (k.length < n.l.length) more = true; n.l = k; return k.length ? n : null; }
        if (n.to ? dead(n.to) && !does(n.w) : n.w[1] === '(' && F.some(g => g.name === n.w[0]) && !does(n.w)) { more = true; return null; } return n;
      };
      f.body = cut(f.body) || { b: [] };
    }
  }
  const say = n => (n.b ? ['{', ...n.b.flatMap(say), '}'] : n.k ? [n.k, ...n.c, ...say(n.a), ...(n.e ? ['else', ...say(n.e)] : [])] : n.l ? [...n.q, ...n.l.flatMap((x, k) => (k ? [',', ...x] : x)), ';'] : [...n.w, ';']);
  return P.flatMap(p => (p.body ? [...p.h, ...say(p.body)] : p.w));
}
export function lean([v, f]) {
  const F = shake(words(f)), gone = n => !F.read.has(n), V = trim(words(v), gone); return [shake(V, gone).text, F.text];
}
const WIDTH = { float: 1, bool: 1, int: 1, uint: 1, vec2: 2, vec3: 3, vec4: 4, ivec2: 2, ivec3: 3, bvec2: 2, bvec3: 3, mat2: 4, mat3: 9, mat4: 16, void: 0, sampler2D: 0, sampler2DArray: 0, samplerCube: 0, sampler3D: 0 };
const EACH = { abs: 1, min: 1, max: 1, step: 1, floor: 1, fract: 1, sign: 1, mod: 2, sqrt: 4, inversesqrt: 4, exp: 4, exp2: 4, log2: 4, sin: 4, cos: 4, acos: 4, asin: 4, atan: 4, pow: 8, dFdx: 1, dFdy: 1, fwidth: 3, log: 4, tan: 4, round: 1, ceil: 1, trunc: 1, lessThan: 1, greaterThan: 1, tanh: 8, inverse: 8, any: 1, all: 1, not: 1 };
const BUILT = { fxOut: 4, gl_FragDepth: 1, gl_FragCoord: 4, gl_FrontFacing: 1, gl_PointCoord: 2, gl_FragColor: 4, gl_Position: 4, gl_InstanceID: 1, gl_VertexID: 1, gl_PointSize: 1, position: 3, normal: 3, uv: 2, modelMatrix: 16, viewMatrix: 16, modelViewMatrix: 16, projectionMatrix: 16, cameraPosition: 3, isOrthographic: 1 };
function count(src) {
  const T = words(src).filter(t => !['highp', 'mediump', 'lowp', 'flat', 'const', 'smooth', 'centroid'].includes(t)), arr = new Set();
  let i = 0, env = {}, reads = 0; const structs = {}, glob = Object.assign({}, BUILT), fns = {};
  const pk = () => T[i], nx = () => T[i++], eat = x => { if (T[i] !== x) throw new Error('ops: want ' + x + ' got ' + T.slice(Math.max(0, i - 8), i + 5).join(' ')); i++; };
  const R = (w, o, c) => ({ w, o, c });
  const bin = (a, b, t) => {
    if (t === '*' && (a.w > 4 || b.w > 4)) { const m = Math.max(a.w, b.w), n = m === 9 ? 3 : 4, v = Math.min(a.w, b.w); return v === 1 ? R(m, a.o + b.o + m) : v === m ? R(m, a.o + b.o + n * n * (2 * n - 1)) : R(n, a.o + b.o + n * (2 * n - 1)); }
    const w = Math.max(a.w, b.w); return R(w, a.o + b.o + (a.c && b.c ? 0 : w), a.c && b.c);
  };
  const post = e => { for (;;) { if (pk() === '.') { nx(); const f = nx(); if (e.s) { const w = structs[e.s][f]; e = R(w, e.o); } else e = R(f.length, e.o, e.c); } else if (pk() === '[') { nx(); const k = expr(); eat(']'); e = e.a ? R(e.w, e.o + k.o) : R(e.w === 16 ? 4 : e.w === 9 ? 3 : 1, e.o + k.o); } else if (pk() === '++') { nx(); e = R(e.w, e.o + 1); } else return e; } };
  function prim() {
    const t = nx();
    if (t === '(') { const e = expr(); eat(')'); return post(e); }
    if (t === '-' || t === '+' || t === '!') { const e = prim(); return R(e.w, e.o, e.c); }
    if (/^[\d.]/.test(t)) return R(1, 0, true);
    if (t === 'true' || t === 'false') return R(1, 0, true);
    if (WIDTH[t] !== undefined && pk() === '[') { while (nx() !== ']') { /* float[](..): a list */ } }
    if (pk() === '(') {
      nx(); const a = []; while (pk() !== ')') { a.push(expr()); if (pk() === ',') nx(); } eat(')');
      const o = a.reduce((s, x) => s + x.o, 0), w = a.length ? Math.max(...a.map(x => x.w)) : 0, c = a.every(x => x.c); let r;
      if (WIDTH[t] !== undefined) r = R(WIDTH[t], o, c); else if (t === 'dot') r = R(1, o + 2 * w - 1); else if (t === 'length') r = R(1, o + 2 * w + 3); else if (t === 'distance') r = R(1, o + 3 * w + 3);
      else if (t === 'normalize') r = R(w, o + 4); else if (t === 'mix') r = R(w, o + 3 * w); else if (t === 'clamp') r = R(w, o + 2 * w); else if (t === 'smoothstep') r = R(w, o + 7 * w); else if (t === 'reflect') r = R(w, o + 4 * w); else if (t === 'refract') r = R(w, o + 9 * w); else if (t === 'cross') r = R(3, o + 9);
      else if (t === 'texture' || t === 'textureLod' || t === 'textureGrad') { reads++; r = R(4, o); } else if (t === 'transpose') r = R(w, o); else if (EACH[t]) r = R(w, o + (c ? 0 : EACH[t] * w), c);
      else if (fns[t]) { reads += fns[t].reads; r = fns[t].s ? { w: 0, o: o + fns[t].o, s: fns[t].s } : R(fns[t].w, o + fns[t].o); } else throw new Error('ops: no function ' + t);
      return post(r);
    }
    const v = env[t] !== undefined ? env[t] : glob[t]; if (v === undefined) throw new Error('ops: no name ' + t + ' in ' + T.slice(Math.max(0, i - 8), i + 4).join(' '));
    return post(typeof v === 'string' ? { w: 0, o: 0, s: v } : arr.has(t) ? { w: v, o: 0, a: 1 } : R(v, 0));
  }
  const lv = (ops, next) => () => { let a = next(); while (ops.includes(pk())) { const t = nx(); a = bin(a, next(), t); } return a; };
  const mulE = lv(['*', '/'], prim), add = lv(['+', '-'], mulE), logic = lv(['&&', '||'], () => { let a = add(); while (['<', '>', '<=', '>=', '==', '!='].includes(pk())) { nx(); const b = add(); a = R(1, a.o + b.o + 1); } return a; });
  function expr() { const a = logic(); if (pk() === '?') { nx(); const b = expr(); eat(':'); const c = expr(); return R(Math.max(b.w, c.w), a.o + Math.max(b.o, c.o)); } return a; }
  function plain() { const e = prim(), op = nx(); if (op === ';' || op === ')') { i--; return e.o; } let r = expr(); while (pk() === '=') { nx(); r = expr(); } return e.o + r.o + (op === '=' ? 0 : bin(R(e.w, 0), R(r.w, 0), op[0]).o); }
  function stmt() {
    const t = pk();
    if (t === ';') { nx(); return 0; }
    if (t === '{') return block();
    if (t === 'if') { nx(); eat('('); const pick = pk() === 'uPick', c = expr(); eat(')'); const a = stmt(); let b = 0; if (pk() === 'else') { nx(); b = stmt(); } return c.o + (pick ? a + b : Math.max(a, b)); }   // (a branch between materials, merge.mjs: the driver has both to make)
    if (t === 'for') { const s = T.slice(i, i + 16).join(' ').match(/^for \( int (\w+) = (\d+) ; \1 < (\w+) ; \1 \+\+ \)/); const u3 = s && T[T.indexOf(s[3]) + 1] !== '=' && glob[s[3]] !== undefined; if (s && !u3 && !(+s[3] >= 0)) { const k = T.indexOf(s[3]); s[3] = T[k + 1] === '=' ? T[k + 2] : 'x'; } if (u3) s[3] = +s[2] + 1;   // (a loop: the driver does not lay the rounds of one up to a uniform out one after the other, and it does not with a plain number either: what stands in it is there once, as the headset's log shows)
      if (!s || !(+s[3] >= 0)) throw new Error('ops: a loop with whole numbers only'); env[s[1]] = 1; i += 14; const r0 = reads, n = +s[3] - +s[2], b = stmt(); reads = r0 + (reads - r0) * n; return b; }
    if (t === 'return') { nx(); const e = pk() === ';' ? R(0, 0) : expr(); eat(';'); return e.o; }
    if (t === 'discard' || t === 'continue' || t === 'break') { nx(); eat(';'); return 0; }
    if ((WIDTH[t] !== undefined || structs[t]) && /^[A-Za-z_]/.test(T[i + 1])) { nx(); let s = 0; for (;;) { const n = nx(); env[n] = structs[t] ? t : WIDTH[t]; if (pk() === '[') { arr.add(n); while (nx() !== ']') { /* its length */ } } if (pk() === '=') { nx(); s += expr().o; } if (pk() === ',') { nx(); continue; } eat(';'); return s; } }
    const s = plain(); eat(';'); return s;
  }
  function block() { eat('{'); let s = 0; while (pk() !== '}') s += stmt(); eat('}'); return s; }
  while (i < T.length) {
    const t = nx();
    if (t === ';') continue;
    if (t === 'precision') { nx(); eat(';'); continue; }
    if (t === 'struct') { const n = nx(); eat('{'); const f = {}; while (pk() !== '}') { const y = nx(); do { if (pk() === ',') nx(); f[nx()] = WIDTH[y]; } while (pk() === ','); eat(';'); } eat('}'); eat(';'); structs[n] = f; continue; }
    if (t === 'uniform' || t === 'in' || t === 'out') { const y = nx(); do { if (pk() === ',') nx(); const nm = nx(); glob[nm] = WIDTH[y]; if (pk() === '[') { arr.add(nm); while (nx() !== ']') { /* its length */ } } } while (pk() === ','); eat(';'); continue; }
    const n = nx();
    if (pk() !== '(') { i--; do { if (pk() === ',') nx(); const nm = nx(); glob[nm] = WIDTH[t]; if (pk() === '[') { arr.add(nm); while (nx() !== ']') { /* its length */ } } if (pk() === '=') { nx(); expr(); } } while (pk() === ','); eat(';'); continue; }
    eat('('); env = {}; while (pk() !== ')') { let y = nx(); if (['in', 'out', 'inout'].includes(y)) y = nx(); if (y === 'void') continue; env[nx()] = structs[y] ? y : WIDTH[y]; if (pk() === ',') nx(); } eat(')');
    if (pk() === ';') { nx(); continue; }
    reads = 0; fns[n] = { w: WIDTH[t] || 0, s: structs[t] ? t : null, o: 0, reads: 0 }; const o = block(); fns[n].o = o; fns[n].reads = reads;
  }
  return fns.main;
}
export const ops = t => count(t), cost = ([v, f]) => { try { return Math.round(2.7 + .055 * ops(v).o + .048 * ops(f).o); } catch (e) { console.log('cost not counted (90 taken): ' + e.message); return 90; } };
