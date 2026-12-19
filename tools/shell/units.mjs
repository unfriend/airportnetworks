// The units of shared.js and the check that refuses a crossing (the modularity and code review, plan row MR, group C,
// row 11, step 0; the owner, 18 December 2026: "All six, in the planned order"). shared.js stays one closure pasted from
// its parts (tools/paste.mjs); tools/shell/units.json writes down its units (talk and live sound, the trackers, camera mode
// with the preview camera, phone AR, alignment, the menu) and each one's surface: what it gives (its top-level names that
// code outside it names), what it takes (the names declared elsewhere in the closure that it names), and which fields of
// the room's state object C it reads and writes. This tool measures the parts and holds them to that record.
// usage (from anywhere): node tools/shell/units.mjs --check       red (exit 1) on a crossing, a moved edge or a stale doc
//                        node tools/shell/units.mjs --table       each unit measured: lines, gives, takes, C's fields
//                        node tools/shell/units.mjs --json        the same, every name and site, as JSON (the TypeScript
//                                                                 comparison reads it, below)
//                        node tools/shell/units.mjs --refs        every use of a top-level name: offset, name, the
//                                                                 declaration's offset (JSON; for the comparison)
//                        node tools/shell/units.mjs --write-doc   the table "The units of shared.js" in
//                                                                 docs/agents/shared-rooms.md, written from units.json
//                        node tools/shell/units.mjs --fit         each unit's lines fitted to its anchors again and its
//                                                                 surface measured again: a name that vanished is dropped;
//                                                                 a new take, give or C field refuses (nothing written)
//                                                                 and names its line; the table in shared-rooms.md written
//                                                                 too. Run it after an edit elsewhere in a unit's part
//                                                                 moved its lines (another row's merge), then toc.mjs.
//                        node tools/shell/units.mjs --fit --allow-new   the same, taking new names: only for a unit's
//                                                                 first record or a widening the review agreed
//                        --root <dir>: another copy of the app (default: this file's, two folders up)
// Red when (each with its line, as part:line and shared.js's line):
//   (a) code outside a unit names something declared inside it that is not among its gives;
//   (b) a unit names a top-level name of the closure declared outside it that is not among its takes, or a field of C
//       not among its cReads (read) or cWrites (written: C.f = , C.f.x = , C.f[k] = , ++, --, delete); C itself named
//       without a field (Object.assign(C, ...), C[k], C passed whole) is the cRead "*" (no unit has one today);
//   (c) a unit's gives holds a let or a var (a unit wrapped in a closure gives its names by one alias line of consts, so
//       a let would no longer change for the code outside);
//   (d) code that runs while the closure loads reads a const, let or class of the closure before its declaration has
//       run (the closure's own statements, the functions it calls at once (IIFEs), and the closure's named functions
//       it calls while loading, each as of its first such call, transitively); an inner closure's own names as well, and a
//       wrapped unit's alias line declares its gives as consts there (a function hoisted before the wrap is not after it);
//   (w) a unit wrapped in an inner closure (units.json "wrapped": the const that holds its table; the modularity and code
//       review's row 11, step 1): its table (return Object.freeze({ ... }), the closure's last statement), its alias line
//       (const { ... } = <the const>;) and its gives not one set of bare names; (c) then looks at the names inside. That
//       nothing inside the closure is named outside it is the language's to refuse now, not this check's;
//   (e) a unit's lines no longer where its anchors put them (run --fit), two units overlapping, an anchor not found;
//   (f) the table in docs/agents/shared-rooms.md not as --write-doc writes it.
// A take, give or C field recorded but no longer used is printed as a note (not red): --fit drops it.
// How: the parts are joined as paste does and lexed (strings, templates with nested ${}, comments, regex literals told
// from division by the token before), then walked statement by statement with a scope per function and block, so a
// local named like a top-level name hides it only in the scope that declares it (a parameter, a let in a block, a
// catch's name, a function's own name), never in a sibling function. Only names declared at the closure's top level
// count (globals such as HOST and THREE are not a unit's takes). Not seen: names reached by a string (window[name]), a
// with or eval (none in shared.js), callbacks run at load by another function (forEach at load) for case (d).
// The anchors (units.json "anchors": [first, last]): "^" the first part's first line, "$" the last part's last line, or a
// top-level name: the unit starts at the statement that declares the first (with the comments above it, after the
// statement before) and ends with the statement that declares the last. An edit elsewhere in the part moves the lines,
// not the anchors: --check says so, --fit fits the lines again.
// The second gate (every unit step, not in the cheap checks): TypeScript's checker resolves every identifier of
// shared.js; the uses it finds of the closure's top-level names must equal --refs, and the units' gives and takes must
// equal --json's. tools/shell/README.md says how to run it (a script outside the tree; typescript is not a dependency).
// Node built-ins only (one of the cheap checks: node tools/checks.mjs units).
import fs from 'fs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';

const here = path.dirname(fileURLToPath(import.meta.url));
export const PARTS_DIR = 'tools/shell/shared', UNITS = 'tools/shell/units.json', DOC = 'docs/agents/shared-rooms.md';
export const START = '<!-- units (tools/shell/units.mjs: written from tools/shell/units.json, never by hand) -->', END = '<!-- /units -->';
const STATE = 'C';   // the room's state object

// ---- the lexer: tokens { t: 'id' | 'num' | 'str' | 'tpl' | 're' | 'priv' | 'p', v, s (offset) }
const PUNCT = ['>>>=', '...', '===', '!==', '**=', '<<=', '>>=', '>>>', '&&=', '||=', '??=', '=>', '==', '!=', '<=', '>=', '&&', '||',
  '??', '?.', '++', '--', '+=', '-=', '*=', '/=', '%=', '&=', '|=', '^=', '**', '<<', '>>'];
const REGEX_AFTER = new Set(['return', 'typeof', 'instanceof', 'in', 'of', 'new', 'delete', 'void', 'throw', 'case', 'do', 'else', 'yield', 'await', 'extends']);
const isIdStart = c => (c >= 97 && c <= 122) || (c >= 65 && c <= 90) || c === 36 || c === 95 || c > 127;
const isIdChar = c => isIdStart(c) || (c >= 48 && c <= 57);
export function lex(src) {
  const T = [], n = src.length, braces = [];   // braces: 'tpl' (a ${ ... }) or true / false (a block or not, for a / after })
  let i = 0, prev = null;
  const push = (t, v, s) => { const o = { t, v, s }; T.push(o); prev = o; return o; };
  const regexOK = () => {
    if (!prev) return true;
    if (prev.t === 'num' || prev.t === 'str' || prev.t === 're' || prev.t === 'priv') return false;
    if (prev.t === 'tpl') return false;
    if (prev.t === 'id') return REGEX_AFTER.has(prev.v);
    if (prev.v === ')' || prev.v === ']' || prev.v === '++' || prev.v === '--') return false;
    if (prev.v === '}') return !!prev.block;
    return true;
  };
  const tpl = s => {   // a template's text from i (after ` or the } of a ${): ends at ` or ${
    for (;;) {
      if (i >= n) throw new Error('unterminated template at ' + s);
      const c = src.charCodeAt(i);
      if (c === 92) { i += 2; continue; }
      if (c === 96) { i++; push('tpl', null, s); return; }
      if (c === 36 && src.charCodeAt(i + 1) === 123) { push('tpl', null, s); push('p', '${', i); braces.push('tpl'); i += 2; return; }
      i++;
    }
  };
  while (i < n) {
    const c = src.charCodeAt(i);
    if (c === 32 || c === 9 || c === 10 || c === 13 || c === 0xfeff || c === 0xa0 || c === 0x2028 || c === 0x2029) { i++; continue; }
    const s = i;
    if (c === 47) {   // /
      const d = src.charCodeAt(i + 1);
      if (d === 47) { const e = src.indexOf('\n', i); i = e < 0 ? n : e; continue; }
      if (d === 42) { const e = src.indexOf('*/', i + 2); if (e < 0) throw new Error('unterminated comment at ' + s); i = e + 2; continue; }
      if (regexOK()) {
        i++; let cls = false;
        for (;;) {
          if (i >= n || src.charCodeAt(i) === 10) throw new Error('unterminated regex at ' + s);
          const r = src.charCodeAt(i);
          if (r === 92) { i += 2; continue; }
          if (r === 91) cls = true; else if (r === 93) cls = false; else if (r === 47 && !cls) { i++; break; }
          i++;
        }
        while (i < n && isIdChar(src.charCodeAt(i))) i++;
        push('re', null, s); continue;
      }
    }
    if (isIdStart(c) || c === 35) {   // a name (or #private)
      i++; while (i < n && isIdChar(src.charCodeAt(i))) i++;
      push(c === 35 ? 'priv' : 'id', src.slice(s, i), s); continue;
    }
    if ((c >= 48 && c <= 57) || (c === 46 && src.charCodeAt(i + 1) >= 48 && src.charCodeAt(i + 1) <= 57)) {
      i++;
      for (;;) {
        const r = src.charCodeAt(i);
        if (isIdChar(r) || r === 46) { i++; continue; }
        if ((r === 43 || r === 45) && /[eE]/.test(src[i - 1]) && !/^0[xX]/.test(src.slice(s, i))) { i++; continue; }
        break;
      }
      push('num', null, s); continue;
    }
    if (c === 39 || c === 34) {
      i++;
      for (;;) {
        if (i >= n) throw new Error('unterminated string at ' + s);
        const r = src.charCodeAt(i);
        if (r === 92) { i += 2; continue; }
        if (r === c) { i++; break; }
        if (r === 10) throw new Error('unterminated string at ' + s);
        i++;
      }
      push('str', null, s); continue;
    }
    if (c === 96) { i++; tpl(s); continue; }
    if (c === 125 && braces.length && braces[braces.length - 1] === 'tpl') { braces.pop(); push('p', '}', s); i++; tpl(i); continue; }
    let v = null;
    for (const p of PUNCT) if (src.startsWith(p, i)) { v = p; break; }
    if (v === '?.' && /[0-9]/.test(src[i + 2] || '')) v = null;
    if (!v) v = src[i];
    i += v.length;
    if (v === '{') {   // a block or not (only for a / after its })
      const p = prev, block = !p || (p.t === 'p' && [')', ';', '{', '}', '=>'].includes(p.v)) || (p.t === 'id' && ['else', 'try', 'finally', 'do'].includes(p.v));
      braces.push(block);
      push('p', v, s);
    } else if (v === '}') { const b = braces.pop(); push('p', v, s).block = b === true; }
    else push('p', v, s);
  }
  return T;
}

// ---- the walk: scopes, declarations and uses
const OPEN = { '(': ')', '[': ']', '{': '}', '${': '}' };
const NONREF = new Set(['break', 'case', 'catch', 'class', 'const', 'continue', 'debugger', 'default', 'delete', 'do', 'else', 'export',
  'extends', 'finally', 'for', 'function', 'if', 'import', 'in', 'instanceof', 'new', 'return', 'super', 'switch', 'this', 'throw', 'try',
  'typeof', 'var', 'void', 'while', 'with', 'yield', 'null', 'true', 'false', 'let', 'await', 'static']);
const STMT_KW = new Set(['const', 'let', 'var', 'function', 'class', 'if', 'for', 'while', 'do', 'return', 'throw', 'try', 'switch', 'break', 'continue']);
const ASSIGN = new Set(['=', '+=', '-=', '*=', '/=', '%=', '**=', '<<=', '>>=', '>>>=', '&=', '|=', '^=', '&&=', '||=', '??=']);

// src: the joined text. Returns { T, scopes, refs (each { k, scope, b (the binding or null) }), outer (the closure's
// function scope: names = its top-level bindings, stmts), lineOf(offset) }
export function analyse(src) {
  const T = lex(src), N = T.length, M = new Int32Array(N).fill(-1), st = [];
  for (let k = 0; k < N; k++) {
    const t = T[k];
    if (t.t !== 'p') continue;
    if (OPEN[t.v]) st.push(k);
    else if (t.v === ')' || t.v === ']' || t.v === '}') {
      const o = st.pop();
      if (o === undefined || OPEN[T[o].v] !== t.v) throw new Error('unbalanced ' + t.v + ' at offset ' + t.s);
      M[o] = k; M[k] = o;
    }
  }
  if (st.length) throw new Error('unclosed ' + T[st[st.length - 1]].v + ' at offset ' + T[st[st.length - 1]].s);
  const nl = (a, b) => src.lastIndexOf('\n', T[b].s) > T[a].s;   // a newline between tokens a and b
  const isId = k => k < N && T[k].t === 'id';
  const isP = (k, v) => k < N && k >= 0 && T[k].t === 'p' && T[k].v === v;
  const keyTok = k => k < N && (T[k].t === 'id' || T[k].t === 'str' || T[k].t === 'num' || T[k].t === 'priv' || isP(k, '[') || isP(k, '*'));
  const endsExpr = t => t.t === 'num' || t.t === 'str' || t.t === 'tpl' || t.t === 're' || t.t === 'priv' || (t.t === 'id' && !NONREF.has(t.v)) || (t.t === 'id' && ['this', 'null', 'true', 'false', 'super'].includes(t.v)) || (t.t === 'p' && [')', ']', '}', '++', '--'].includes(t.v));
  const scopes = [], refs = [];
  const mk = (parent, isFn) => { const s = { parent, isFn, names: new Map(), id: scopes.length }; s.fn = isFn ? s : parent.fn; scopes.push(s); return s; };
  const G = mk(null, true);
  let outer = null;
  const declare = (scope, k, kind) => {
    const name = T[k].v;
    if (!scope.names.has(name)) scope.names.set(name, { name, kind, k, scope, end: k });
    return scope.names.get(name);
  };
  const ref = (k, scope) => refs.push({ k, scope, b: null });
  const asiBreak = k => T[k].t === 'id' && STMT_KW.has(T[k].v) && nl(k - 1, k) && endsExpr(T[k - 1]);
  // the end of an expression from i (exclusive), within [i, end): ; (and , if commas) at this level, or a statement
  // keyword on a new line after a token that can end an expression (the semicolon left out)
  const exprEnd = (i, end, commas) => {
    let k = i;
    while (k < end) {
      const t = T[k];
      if (t.t === 'p') {
        if (t.v === ';' || (commas && t.v === ',')) return k;
        if (OPEN[t.v]) { k = M[k] + 1; continue; }
        if (t.v === ')' || t.v === ']' || t.v === '}') return k;
      }
      if (k > i && asiBreak(k)) return k;
      k++;
    }
    return end;
  };
  const commaParts = (a, b) => {
    const out = []; let s = a;
    for (let k = a; k < b;) {
      if (isP(k, ',')) { out.push([s, k]); s = ++k; continue; }
      k = T[k].t === 'p' && OPEN[T[k].v] ? M[k] + 1 : k + 1;
    }
    out.push([s, b]);
    return out.filter(([x, y]) => x < y);
  };
  // a binding pattern [a, b): declares its names in scope (kind), walks its defaults in es; returns the bindings
  const pattern = (a, b, scope, kind, es, out = []) => {
    let k = a;
    if (isP(k, '...')) k++;
    if (isId(k)) { out.push(declare(scope, k, kind)); k++; }
    else if (isP(k, '[')) { for (const [x, y] of commaParts(k + 1, M[k])) pattern(x, y, scope, kind, es, out); k = M[k] + 1; }
    else if (isP(k, '{')) {
      for (const [x, y] of commaParts(k + 1, M[k])) {
        let q = x;
        if (isP(q, '...')) { pattern(q, y, scope, kind, es, out); continue; }
        const shorthand = isId(q);
        if (isP(q, '[')) { expr(q + 1, M[q], es); q = M[q] + 1; } else q++;
        if (isP(q, ':')) pattern(q + 1, y, scope, kind, es, out);
        else if (shorthand) pattern(x, y, scope, kind, es, out);
      }
      k = M[k] + 1;
    }
    if (k < b && isP(k, '=')) expr(k + 1, b, es);
    return out;
  };
  const params = (a, b, F) => { for (const [x, y] of commaParts(a, b)) pattern(x, y, F, 'param', F); };
  // function ... at k (T[k] is 'function'); first: its first token (async); decl: a statement
  const func = (k, scope, decl, first = k) => {
    let q = k + 1;
    if (isP(q, '*')) q++;
    const F = mk(scope, true);
    F.first = first;
    if (isId(q)) {
      if (decl) { const b = declare(scope, q, 'function'); b.fn = F; F.bind = b; } else declare(F, q, 'fname');
      q++;
    }
    params(q + 1, M[q], F);
    const bo = M[q] + 1;
    if (!outer && scope === G) { outer = F; F.stmts = []; }
    block(bo + 1, M[bo], F, F.stmts);
    F.last = M[bo];
    return M[bo] + 1;
  };
  // an arrow: its parameter at k (a name, or the ( of a list); first: its first token (async)
  const arrow = (k, end, scope, first = k) => {
    const F = mk(scope, true);
    F.first = first;
    let a;
    if (isId(k)) { declare(F, k, 'param'); a = k + 1; } else { params(k + 1, M[k], F); a = M[k] + 1; }
    const b = a + 1;
    if (isP(b, '{')) { block(b + 1, M[b], F); F.last = M[b]; return M[b] + 1; }
    const e = exprEnd(b, end, true);
    expr(b, e, F); F.last = e - 1;
    return e;
  };
  const method = (q, scope) => {   // ( params ) { body } at q
    const F = mk(scope, true);
    F.first = q;
    params(q + 1, M[q], F);
    const bo = M[q] + 1;
    block(bo + 1, M[bo], F); F.last = M[bo];
    return M[bo] + 1;
  };
  const klass = (k, scope, decl) => {
    let q = k + 1;
    if (isId(q) && T[q].v !== 'extends') { if (decl) { const b = declare(scope, q, 'class'); b.end = q; } q++; }
    if (isId(q) && T[q].v === 'extends') {
      let e = q + 1;
      while (e < N && !isP(e, '{')) e = T[e].t === 'p' && OPEN[T[e].v] ? M[e] + 1 : e + 1;
      expr(q + 1, e, scope); q = e;
    }
    const bc = M[q];
    let m = q + 1;
    while (m < bc) {
      if (isP(m, ';')) { m++; continue; }
      if (isId(m) && T[m].v === 'static' && isP(m + 1, '{')) { block(m + 2, M[m + 1], mk(scope, true)); m = M[m + 1] + 1; continue; }
      while (isId(m) && ['static', 'async', 'get', 'set'].includes(T[m].v) && keyTok(m + 1) && !nl(m, m + 1)) m++;
      if (isP(m, '*')) m++;
      if (isP(m, '[')) { expr(m + 1, M[m], scope); m = M[m] + 1; } else m++;
      if (isP(m, '(')) { m = method(m, scope); continue; }
      if (isP(m, '=')) {
        let e = m + 1;
        while (e < bc && !isP(e, ';') && !(e > m + 1 && nl(e - 1, e) && endsExpr(T[e - 1]) && keyTok(e))) e = T[e].t === 'p' && OPEN[T[e].v] ? M[e] + 1 : e + 1;
        expr(m + 1, e, mk(scope, true)); m = e;
      }
    }
    return bc + 1;
  };
  // an object literal's inside [a, b)
  const object = (a, b, scope) => {
    for (const [x, y] of commaParts(a, b)) {
      let q = x;
      if (isP(q, '...')) { expr(q + 1, y, scope); continue; }
      while (isId(q) && ['async', 'get', 'set'].includes(T[q].v) && q + 1 < y && keyTok(q + 1)) q++;
      if (isP(q, '*')) q++;
      const key = q;
      if (isP(q, '[')) { expr(q + 1, M[q], scope); q = M[q] + 1; } else q++;
      if (q >= y) { if (isId(key)) ref(key, scope); continue; }
      if (isP(q, ':')) { expr(q + 1, y, scope); continue; }
      if (isP(q, '(')) { method(q, scope); continue; }
      if (isP(q, '=') && isId(key)) ref(key, scope);
      expr(q, y, scope);
    }
  };
  // an expression's tokens [i, end)
  const expr = (i, end, scope) => {
    for (let k = i; k < end;) {
      const t = T[k];
      if (t.t === 'id') {
        const v = t.v;
        if (k > 0 && (isP(k - 1, '.') || isP(k - 1, '?.'))) { k++; continue; }
        if (v === 'function') { k = func(k, scope, false); continue; }
        if (v === 'class') { k = klass(k, scope, false); continue; }
        if (v === 'async' && k + 1 < end && !nl(k, k + 1)) {
          if (isId(k + 1) && T[k + 1].v === 'function') { k = func(k + 1, scope, false, k); continue; }
          if (isId(k + 1) && isP(k + 2, '=>')) { k = arrow(k + 1, end, scope, k); continue; }
          if (isP(k + 1, '(') && isP(M[k + 1] + 1, '=>')) { k = arrow(k + 1, end, scope, k); continue; }
        }
        if (isP(k + 1, '=>')) { k = arrow(k, end, scope); continue; }
        if (!NONREF.has(v)) ref(k, scope);
        k++; continue;
      }
      if (t.t === 'p') {
        if (t.v === '(') { if (isP(M[k] + 1, '=>')) { k = arrow(k, end, scope); continue; } expr(k + 1, M[k], scope); k = M[k] + 1; continue; }
        if (t.v === '[' || t.v === '${') { expr(k + 1, M[k], scope); k = M[k] + 1; continue; }
        if (t.v === '{') { object(k + 1, M[k], scope); k = M[k] + 1; continue; }
      }
      k++;
    }
  };
  // var, let, const at k (after the keyword); in a for's head it stops at of / in
  const decl = (k, end, scope, kind, inFor) => {
    const target = kind === 'var' ? scope.fn : scope;
    for (;;) {
      const a = k;
      if (isId(k)) k++; else if (isP(k, '[') || isP(k, '{')) k = M[k] + 1; else return k;
      const B = pattern(a, k, target, kind, scope);
      if (isP(k, '=')) {
        const e = exprEnd(k + 1, end, true), before = scopes.length, f = k + 1;
        const fnInit = isId(f) && T[f].v === 'function' || (isId(f) && T[f].v === 'async') || (isId(f) && isP(f + 1, '=>')) || (isP(f, '(') && isP(M[f] + 1, '=>'));
        expr(k + 1, e, scope);
        if (fnInit && B.length === 1 && isId(a) && scopes[before]) { B[0].fn = scopes[before]; scopes[before].bind = B[0]; }
        k = e;
      }
      for (const b of B) b.end = k;
      if (isP(k, ',')) { k++; continue; }
      if (inFor && isId(k) && (T[k].v === 'of' || T[k].v === 'in')) return k + 1;
      if (isP(k, ';')) return k + 1;
      return k;
    }
  };
  const caseEnd = (i, end) => {
    let q = 0;
    for (let k = i; k < end;) {
      if (isP(k, '?')) q++;
      else if (isP(k, ':')) { if (!q) return k; q--; }
      k = T[k].t === 'p' && OPEN[T[k].v] ? M[k] + 1 : k + 1;
    }
    return end;
  };
  // one statement at k, within [k, end); returns the index after it
  const statement = (k, end, scope) => {
    const t = T[k];
    if (t.t === 'p') {
      if (t.v === ';') return k + 1;
      if (t.v === '{') { block(k + 1, M[k], mk(scope, false)); return M[k] + 1; }
    }
    if (t.t === 'id') {
      const v = t.v;
      if ((v === 'var' || v === 'const' || v === 'let') && (isId(k + 1) || isP(k + 1, '[') || isP(k + 1, '{'))) return decl(k + 1, end, scope, v, false);
      if (v === 'function') return func(k, scope, true);
      if (v === 'async' && isId(k + 1) && T[k + 1].v === 'function' && !nl(k, k + 1)) return func(k + 1, scope, true, k);
      if (v === 'class') return klass(k, scope, true);
      if ((v === 'if' || v === 'while' || v === 'with') && isP(k + 1, '(')) { expr(k + 2, M[k + 1], scope); return M[k + 1] + 1; }
      if (v === 'switch' && isP(k + 1, '(')) {
        expr(k + 2, M[k + 1], scope);
        const o = M[k + 1] + 1;
        block(o + 1, M[o], mk(scope, false));
        return M[o] + 1;
      }
      if (v === 'for') {
        let o = k + 1;
        if (isId(o) && T[o].v === 'await') o++;
        const S = mk(scope, false);
        let h = o + 1;
        if (isId(h) && (T[h].v === 'var' || T[h].v === 'let' || T[h].v === 'const')) h = decl(h + 1, M[o], S, T[h].v, true);
        expr(h, M[o], S);
        return statement(M[o] + 1, end, S);
      }
      if (v === 'do' || v === 'else' || v === 'try' || v === 'finally') return k + 1;
      if (v === 'catch') {
        const S = mk(scope, false);
        let o = k + 1;
        if (isP(o, '(')) { pattern(o + 1, M[o], S, 'catch', S); o = M[o] + 1; }
        block(o + 1, M[o], S);
        return M[o] + 1;
      }
      if (v === 'break' || v === 'continue') return isId(k + 1) && !nl(k, k + 1) ? k + 2 : k + 1;
      if (v === 'default' && isP(k + 1, ':')) return k + 2;
      if (v === 'case') { const c = caseEnd(k + 1, end); expr(k + 1, c, scope); return c + 1; }
      if (isP(k + 1, ':') && !NONREF.has(v)) return k + 2;   // a label
    }
    const s = t.t === 'id' && (t.v === 'return' || t.v === 'throw') ? k + 1 : k;
    const e = exprEnd(s, end, false);
    expr(s, e, scope);
    return isP(e, ';') ? e + 1 : Math.max(e, k + 1);
  };
  function block(i, end, scope, stmts) {
    for (let k = i; k < end;) {
      const s = k;
      k = statement(k, end, scope);
      if (stmts) stmts.push([s, k]);
    }
  }
  block(0, N, G);
  for (const r of refs) {
    const name = T[r.k].v;
    for (let s = r.scope; s; s = s.parent) if (s.names.has(name)) { r.b = s.names.get(name); break; }
  }
  const starts = [0];
  for (let i = src.indexOf('\n'); i >= 0; i = src.indexOf('\n', i + 1)) starts.push(i + 1);
  const lineOf = off => { let lo = 0, hi = starts.length - 1; while (lo < hi) { const m = (lo + hi + 1) >> 1; if (starts[m] <= off) lo = m; else hi = m - 1; } return lo + 1; };
  return { T, M, scopes, refs, outer, lineOf, G, lines: starts.length };
}

// ---- the units measured
// parts: [{ name, text }] in order; spec: units.json's object. Returns { units: { <name>: measured }, errors, notes, A }
export function measure(parts, spec, opts = {}) {
  const src = parts.map(p => p.text).join('');
  const A = analyse(src);
  const { T, refs, outer, lineOf } = A;
  const errors = [], notes = [], known = opts.knownD || {};
  if (!outer) return { units: {}, errors: ['no closure found: shared.js is one (function () { ... })();'], notes, A };
  // each part's first line in the joined text
  const P = []; let at = 1;
  for (const p of parts) { const n = p.text === '' ? 0 : p.text.split('\n').length - (p.text.endsWith('\n') ? 1 : 0); P.push({ name: p.name, no: p.name.slice(0, p.name.indexOf('-')), s: at, e: at + n - 1 }); at += n; }
  const partOf = no => P.find(p => p.no === no);
  const where = line => { const p = P.find(q => line >= q.s && line <= q.e); return p ? `${p.no}:${line - p.s + 1}` : String(line); };
  const site = line => `${where(line)} (shared.js:${line})`;
  // the closure's top-level statements, with their lines
  const stmts = outer.stmts.map(([s, e]) => ({ s, e, l0: lineOf(T[s].s), l1: lineOf(T[e - 1].s) }));
  const top = outer.names;
  const stmtOf = k => stmts.find(x => k >= x.s && k < x.e);
  // each unit's lines from its anchors
  const units = {};
  for (const [name, u] of Object.entries(spec)) {
    const ps = (u.parts || []).map(f => P.find(p => p.name === f));
    if (!ps.length || ps.some(p => !p)) { errors.push(`unit ${name}: a part named in "parts" is not in ${PARTS_DIR} (${(u.parts || []).join(', ')})`); continue; }
    const [fa, la] = u.anchors || ['^', '$'];
    let l0, l1;
    if (fa === '^') l0 = ps[0].s;
    else {
      const b = top.get(fa), x = b && stmtOf(b.k);
      if (!x) { errors.push(`unit ${name}: its first anchor ${fa} is no top-level name of the closure any more (choose another in ${UNITS})`); continue; }
      const i = stmts.indexOf(x), prevEnd = i > 0 ? stmts[i - 1].l1 : 0;
      l0 = Math.max(prevEnd + 1, ps[0].s);
      while (l0 < x.l0 && /^\s*$/.test(lineText(src, A, l0))) l0++;
    }
    if (la === '$') l1 = ps[ps.length - 1].e;
    else {
      const b = top.get(la), x = b && stmtOf(b.k);
      if (!x) { errors.push(`unit ${name}: its last anchor ${la} is no top-level name of the closure any more (choose another in ${UNITS})`); continue; }
      l1 = x.l1;
    }
    if (l0 < ps[0].s || l1 > ps[ps.length - 1].e) errors.push(`unit ${name}: its anchors fall outside its parts (${u.parts.join(', ')})`);
    const lines = `${where(l0)}-${where(l1)}`.replace(/^(\d+[a-z]?):(\d+)-\1:/, '$1:$2-');
    units[name] = { name, l0, l1, lines, parts: u.parts, decl: new Map(), gives: new Map(), takes: new Map(), cReads: new Map(), cWrites: new Map(), sites: 0 };
    if (u.lines && u.lines !== lines) errors.push(`unit ${name}: its lines moved: ${UNITS} says ${u.lines}, its anchors (${fa}, ${la}) give ${lines} (run node tools/shell/units.mjs --fit)`);
  }
  const U = Object.values(units);
  for (let i = 0; i < U.length; i++) for (let j = i + 1; j < U.length; j++) if (U[i].l0 <= U[j].l1 && U[j].l0 <= U[i].l1) errors.push(`units ${U[i].name} and ${U[j].name} overlap`);
  const unitAt = line => U.find(u => line >= u.l0 && line <= u.l1) || null;
  for (const b of top.values()) { const u = unitAt(lineOf(T[b.k].s)); if (u) u.decl.set(b.name, b); }
  const add = (m, k, line) => { if (!m.has(k)) m.set(k, []); m.get(k).push(line); };
  for (const r of refs) {
    if (!r.b || r.b.scope !== outer) continue;
    const line = lineOf(T[r.k].s), ru = unitAt(line), bu = unitAt(lineOf(T[r.b.k].s));
    if (ru && r.b.name === STATE && bu !== ru) {   // a field of the room's state
      let k = r.k + 1;
      if ((isPk(T, k, '.') || isPk(T, k, '?.')) && T[k + 1] && T[k + 1].t === 'id') {
        const f = T[k + 1].v;
        k += 2;
        let into = false;
        for (;;) {
          if ((isPk(T, k, '.') || isPk(T, k, '?.')) && T[k + 1] && (T[k + 1].t === 'id' || T[k + 1].t === 'priv')) { k += 2; into = true; continue; }
          if (isPk(T, k, '?.') && isPk(T, k + 1, '[')) k++;
          if (isPk(T, k, '[')) { k = A.M[k] + 1; into = true; continue; }
          break;
        }
        const w = (T[k] && T[k].t === 'p' && (ASSIGN.has(T[k].v) || T[k].v === '++' || T[k].v === '--')) || isPk(T, r.k - 1, '++') || isPk(T, r.k - 1, '--') || (T[r.k - 1] && T[r.k - 1].t === 'id' && T[r.k - 1].v === 'delete');
        add(w ? ru.cWrites : ru.cReads, f, line);
        if (w && !(T[k] && T[k].v === '=') ) add(ru.cReads, f, line);   // (C.f += 1, C.f++: read and written)
        void into;
      } else add(ru.cReads, '*', line);   // C itself (passed whole, destructured, C[k])
    }
    if (ru === bu) continue;
    if (bu) { add(bu.gives, r.b.name, line); bu.sites++; }
    if (ru) add(ru.takes, r.b.name, line);
  }
  // (a) to (c) against the record
  for (const u of U) {
    const s = spec[u.name], has = (list, n) => (list || []).includes(n);
    for (const [n, L] of u.gives) if (!has(s.gives, n)) errors.push(`(a) ${L.map(site).slice(0, 3).join(', ')}${L.length > 3 ? ` and ${L.length - 3} more` : ''}: names ${n}, declared inside the unit ${u.name} and not among its gives`);
    for (const [n, L] of u.takes) if (!has(s.takes, n)) errors.push(`(b) ${site(L[0])}${L.length > 1 ? ` and ${L.length - 1} more` : ''}: the unit ${u.name} names ${n}, declared outside it and not among its takes`);
    for (const [f, L] of u.cReads) if (!has(s.cReads, f)) errors.push(`(b) ${site(L[0])}: the unit ${u.name} reads ${f === '*' ? STATE + ' itself (whole, or C[...])' : STATE + '.' + f}, not among its cReads`);
    for (const [f, L] of u.cWrites) if (!has(s.cWrites, f)) errors.push(`(b) ${site(L[0])}: the unit ${u.name} writes ${STATE}.${f}, not among its cWrites`);
    if (s.wrapped) wrapped(u, s);
    else for (const n of s.gives || []) { const b = u.decl.get(n); if (b && (b.kind === 'let' || b.kind === 'var')) errors.push(`(c) ${site(lineOf(T[b.k].s))}: the unit ${u.name} gives ${n}, a ${b.kind} (give a const, or a function that reads it)`); }
    for (const n of s.gives || []) if (!u.gives.has(n) && !s.wrapped) notes.push(`unit ${u.name}: gives ${n}, which no code outside it names now (--fit drops it)`);
    for (const n of s.takes || []) if (!u.takes.has(n)) notes.push(`unit ${u.name}: takes ${n}, which it no longer names (--fit drops it)`);
    for (const f of s.cReads || []) if (!u.cReads.has(f)) notes.push(`unit ${u.name}: reads ${STATE}.${f} no longer (--fit drops it)`);
    for (const f of s.cWrites || []) if (!u.cWrites.has(f)) notes.push(`unit ${u.name}: writes ${STATE}.${f} no longer (--fit drops it)`);
  }
  // (w) a unit wrapped in an inner closure (units.json "wrapped": the const that holds its table): the table's names, the
  // alias line's and the record's gives are one set, and none of the table's names is a let or a var inside (c)
  function wrapped(u, s) {
    const W = s.wrapped, b = top.get(W), say = m => errors.push(`(w) the unit ${u.name} (an inner closure, ${W}): ${m}`);
    const st = b && stmtOf(b.k);
    if (!b || b.kind !== 'const' || !st || unitAt(lineOf(T[b.k].s)) !== u) return say(`no top-level const ${W} = (() => { ... })(); within its lines`);
    const F = A.scopes.find(x => x.isFn && x.parent === outer && x.first > b.k && x.first < st.e);
    const at = k => site(lineOf(T[k].s));
    // the table: the body's last statement, return Object.freeze({ a, b, ... });
    let k = F ? F.last - 1 : -1;
    if (isPk(T, k, ';')) k--;
    const ok = F && isPk(T, F.last + 1, ')') && isPk(T, F.last + 2, '(') && isPk(T, k, ')') && isPk(T, k - 1, '}') && isPk(T, A.M[k - 1] - 1, '(') && T[A.M[k - 1] - 2].v === 'freeze' && isPk(T, A.M[k - 1] - 3, '.') && T[A.M[k - 1] - 4].v === 'Object' && T[A.M[k - 1] - 5].v === 'return';
    if (!ok) return say(`its closure does not end with return Object.freeze({ ... }); (${F ? at(F.last) : at(b.k)})`);
    const names = (a, e, what) => {
      const out = [];
      for (let q = a, s0 = a; q <= e; q++) if (q === e || isPk(T, q, ',')) {
        if (q === s0 + 1 && T[s0].t === 'id') out.push(T[s0].v);
        else if (q > s0) say(`${what} at ${at(s0)} is not a bare name (no renames, defaults or spreads: each name the same inside and outside)`);
        s0 = q + 1;
      }
      return out;
    };
    const table = names(A.M[k - 1] + 1, k - 1, 'an entry of its table');
    // the alias line: const { a, b, ... } = W; a top-level statement within the unit's lines
    const al = stmts.find(x => x.s > st.s && T[x.s].v === 'const' && isPk(T, x.s + 1, '{') && isPk(T, A.M[x.s + 1] + 1, '=') && T[A.M[x.s + 1] + 2].v === W);
    if (!al || unitAt(al.l0) !== u) return say(`no alias line const { ... } = ${W}; within its lines`);
    const alias = names(al.s + 2, A.M[al.s + 1], 'a name of its alias line');
    const want = new Set(s.gives || []), tab = new Set(table), ali = new Set(alias);
    for (const n of tab) if (!ali.has(n)) say(`its table gives ${n}, its alias line does not name it`);
    for (const n of ali) if (!tab.has(n)) say(`its alias line names ${n}, its table does not give it`);
    for (const n of ali) if (!want.has(n)) say(`its alias line names ${n}, not among its gives in ${UNITS}`);
    for (const n of want) if (!ali.has(n)) say(`${n} is among its gives in ${UNITS}, its alias line does not name it`);
    for (const n of tab) { const i = F.names.get(n); if (!i) say(`its table gives ${n}, which its closure does not declare at its top`); else if (i.kind === 'let' || i.kind === 'var') errors.push(`(c) ${at(i.k)}: the unit ${u.name} gives ${n}, a ${i.kind} (give a const, or a function that reads it)`); }
    for (const n of want) if (!u.gives.has(n)) notes.push(`unit ${u.name}: gives ${n}, which no code outside it names now (drop it from its table, its alias line and ${UNITS})`);
  }
  // (d) read while the closure loads, before the declaration has run
  for (const d of tdz(A)) (known[d.b.name] ? notes : errors).push(`${known[d.b.name] ? 'known ' : ''}(d) ${site(lineOf(T[d.k].s))}: ${T[d.k].v} is read while the closure loads${d.via ? ` (in a function first called at ${site(lineOf(T[d.via].s))})` : ''}, before its declaration at ${site(lineOf(T[d.b.k].s))} has run`);
  void partOf;
  return { units, errors, notes, A, where, P };
}
const isPk = (T, k, v) => k >= 0 && k < T.length && T[k].t === 'p' && T[k].v === v;
function lineText(src, A, line) {
  let s = 0;
  for (let i = 1; i < line; i++) s = src.indexOf('\n', s) + 1;
  const e = src.indexOf('\n', s);
  return src.slice(s, e < 0 ? src.length : e);
}

// the uses of a const, let or class that run while the closure loads before its declaration has run (case d)
export function tdz(A) {
  const { T, M, refs, outer, scopes } = A;
  // each function scope's load time: 'own' (runs where it stands: the closure, an IIFE in it), a token index (the
  // first call at load of a named function, its whole body as of then) or undefined (not at load)
  const runAt = new Map([[outer, 'own']]);
  const iife = F => {
    if (F.first === undefined || F.last === undefined) return false;
    let a = F.last + 1;
    if (isPk(T, a, ')') && M[a] === F.first - 1) a++;
    return isPk(T, a, '(') || ((isPk(T, a, '.')) && T[a + 1] && /^(call|apply)$/.test(T[a + 1].v || '') && isPk(T, a + 2, '('));
  };
  const fns = scopes.filter(s => s.isFn && s !== A.G && s !== outer);
  const callsTo = new Map();   // binding -> refs calling it (a function of the closure or of any function in it)
  for (const r of refs) if (r.b && r.b.fn && isPk(T, r.k + 1, '(')) { if (!callsTo.has(r.b)) callsTo.set(r.b, []); callsTo.get(r.b).push(r); }
  const eff = r => { const v = runAt.get(r.scope.fn); return v === 'own' ? r.k : v; };
  for (let changed = true, n = 0; changed && n < 100; n++) {
    changed = false;
    for (const F of fns) {
      let v;
      if (iife(F)) v = runAt.get(F.parent.fn);
      if (F.bind) for (const r of callsTo.get(F.bind) || []) {
        const e = eff(r);
        if (e !== undefined && v !== 'own' && (v === undefined || e < v)) v = e;
      }
      const cur = runAt.get(F);
      if (v !== undefined && (cur === undefined || (cur !== 'own' && (v === 'own' || v < cur)))) { runAt.set(F, v); changed = true; }
    }
  }
  const out = [];
  for (const r of refs) {
    const b = r.b;
    // (the closure's own names, and those of a function that runs where it stands: an inner closure such as TALK's)
    if (!b || runAt.get(b.scope.fn) !== 'own' || !(b.kind === 'const' || b.kind === 'let' || b.kind === 'class')) continue;
    const v = runAt.get(r.scope.fn);
    if (v === undefined) continue;
    const at = v === 'own' ? r.k : v;
    if (at < b.end && !(r.k === b.k)) out.push({ k: r.k, b, via: v === 'own' ? null : v });
  }
  return out;
}

// ---- the record fitted again: lines from the anchors, names measured; returns { spec (new), errors }
export function fit(parts, spec, allowNew, opts = {}) {
  const bare = {};
  for (const [n, u] of Object.entries(spec)) bare[n] = { ...u, lines: undefined };
  const m = measure(parts, bare, opts);
  const errors = m.errors.filter(e => !/^\((a|b)\)/.test(e));
  const out = {};
  for (const [n, u] of Object.entries(spec)) {
    const g = m.units[n];
    if (!g) { out[n] = u; continue; }
    const keep = (old, now, what) => {
      const res = [];
      for (const [x, L] of now) {
        if ((old || []).includes(x) || allowNew) res.push(x);
        else errors.push(`unit ${n}: a new ${what} ${x} at ${m.where(L[0])} (shared.js:${L[0]})${what === 'give' ? ' (code outside the unit names it)' : ''}: the takes only shrink (name it through what the other unit gives, or widen the record by hand with the review's say: --fit --allow-new)`);
      }
      return res.sort();
    };
    out[n] = { ...u, lines: g.lines, gives: keep(u.gives, g.gives, 'give'), takes: keep(u.takes, g.takes, 'take'), cReads: keep(u.cReads, g.cReads, 'C field read'), cWrites: keep(u.cWrites, g.cWrites, 'C field written') };
  }
  return { spec: out, errors, m };
}

// ---- the doc's table
export function docTable(spec) {
  const L = ['| Unit | Lines (part:line) | Gives | Takes | C read | C written | Why a unit |', '| --- | --- | --- | --- | --- | --- | --- |'];
  for (const [n, u] of Object.entries(spec)) {
    const short = a => (a.length <= 8 ? a.map(x => '`' + x + '`').join(', ') || 'none' : String(a.length));
    L.push(`| ${n}${u.wrapped ? ` (inner closure \`${u.wrapped}\`)` : ''} | ${u.lines} | ${short(u.gives || [])} | ${short(u.takes || [])} | ${short(u.cReads || [])} | ${short(u.cWrites || [])} | ${u.why || ''} |`);
  }
  if (Object.values(spec).some(u => u.wrapped)) L.push('', 'A unit marked as an inner closure keeps its own names inside it: the language, not this check, refuses code outside that names one. The check holds its table (`return Object.freeze({ ... })`), its alias line (`const { ... } = <its const>;`) and its gives to the same names, none a `let`.');
  return L.join('\n');
}
export const docBlock = t => START + '\n' + t + '\n' + END;

// ---- the files
export function readParts(root) {
  const dir = path.join(root, ...PARTS_DIR.split('/'));
  return fs.readdirSync(dir).sort().filter(n => /^\d\d[a-z]?-[a-z0-9-]+\.js$/.test(n)).map(name => ({ name, text: fs.readFileSync(path.join(dir, name), 'utf8') }));
}
const readSpec = root => JSON.parse(fs.readFileSync(path.join(root, ...UNITS.split('/')), 'utf8'));
const writeSpec = (root, spec) => fs.writeFileSync(path.join(root, ...UNITS.split('/')), JSON.stringify(spec, null, 2).replace(/\[\n\s+([^\[\]{}]*?)\n\s+\]/g, (x, inner) => '[' + inner.replace(/\n\s+/g, ' ') + ']') + '\n');
const unitsOf = spec => Object.fromEntries(Object.entries(spec).filter(([k]) => !k.startsWith('_')));
// the case (d) findings known and left for a shell release (units.json "_knownD": { <name read>: why }): notes, not red
const knownOf = file => ({ knownD: (file._knownD && typeof file._knownD === 'object' && file._knownD) || {} });

// the doc's table written from the record (then node tools/docs/toc.mjs when its size moved)
function main2doc(root, spec, out) {
  const docPath = path.join(root, ...DOC.split('/')), doc = fs.readFileSync(docPath, 'utf8'), a = doc.indexOf(START), b = doc.indexOf(END);
  if (a < 0 || b < a) { out(`red: ${DOC} has no ${START} ... ${END} block to write into`); process.exitCode = 1; return; }
  const next = doc.slice(0, a) + docBlock(docTable(spec)) + doc.slice(b + END.length);
  if (next !== doc) { fs.writeFileSync(docPath, next); out(`${DOC}: the units table written (then node tools/docs/toc.mjs)`); } else out(`${DOC}: the units table already current`);
}

function main() {
  const A = process.argv.slice(2);
  const val = f => { const i = A.indexOf(f); return i >= 0 ? A[i + 1] : undefined; };
  const root = path.resolve(val('--root') || path.join(here, '..', '..'));
  const known = ['--check', '--table', '--json', '--refs', '--write-doc', '--fit', '--allow-new', '--root'];
  const bad = A.filter((a, i) => a.startsWith('--') && !known.includes(a) && A[i - 1] !== '--root');
  if (bad.length || !A.some(a => known.includes(a) && a !== '--root' && a !== '--allow-new')) {
    process.stderr.write(`usage: node tools/shell/units.mjs --check | --table | --json | --refs | --write-doc | --fit [--allow-new] [--root <dir>]${bad.length ? ` (unknown: ${bad.join(' ')})` : ''}\n`);
    process.exitCode = 2; return;
  }
  const t0 = Date.now(), parts = readParts(root), file = readSpec(root), spec = unitsOf(file);
  const out = s => process.stdout.write(s + '\n');
  process.stdout.on('error', e => { if (e.code !== 'EPIPE') throw e; });   // (| head: the rest is not wanted)
  if (A.includes('--fit')) {
    const f = fit(parts, spec, A.includes('--allow-new'), knownOf(file));
    if (f.errors.length) { for (const e of f.errors) out('red: ' + e); out(`nothing written: ${UNITS} as it was`); process.exitCode = 1; return; }
    const meta = Object.fromEntries(Object.entries(file).filter(([k]) => k.startsWith('_')));
    writeSpec(root, { ...meta, ...f.spec });
    for (const [n, u] of Object.entries(f.spec)) out(`${n}: ${u.lines}, gives ${u.gives.length}, takes ${u.takes.length}, C read ${u.cReads.length}, written ${u.cWrites.length}${u.lines !== spec[n].lines ? ` (was ${spec[n].lines})` : ''}`);
    out(`${UNITS} written`);
    main2doc(root, f.spec, out);
    return;
  }
  const m = measure(parts, spec, knownOf(file));
  if (A.includes('--refs')) {
    const { T, refs, outer } = m.A;
    const R = refs.filter(r => r.b && r.b.scope === outer).map(r => [T[r.k].s, T[r.k].v, T[r.b.k].s]);
    out(JSON.stringify({ decls: [...outer.names.values()].map(b => [T[b.k].s, b.name, b.kind]), refs: R }));
    return;
  }
  if (A.includes('--json')) {
    const J = {};
    for (const [n, u] of Object.entries(m.units)) J[n] = { lines: u.lines, l0: u.l0, l1: u.l1, ...Object.fromEntries(['gives', 'takes', 'cReads', 'cWrites'].map(k => [k, Object.fromEntries([...u[k]].sort())])) };
    out(JSON.stringify(J, null, 1));
    return;
  }
  if (A.includes('--table')) {
    const top = m.A.outer.names;
    const { T } = m.A, cRefs = m.A.refs.filter(r => r.b && r.b.scope === m.A.outer && r.b.name === STATE), fields = new Set();
    let dotted = 0;
    for (const r of cRefs) if ((isPk(T, r.k + 1, '.') || isPk(T, r.k + 1, '?.')) && T[r.k + 2].t === 'id') { fields.add(T[r.k + 2].v); dotted++; }
    out(`shared.js: ${parts.length} parts, ${m.A.lines - 1} lines, ${top.size} top-level names (${[...top.values()].filter(b => b.kind === 'let').length} let), ${m.A.refs.filter(r => r.b && r.b.scope === m.A.outer).length} uses of them; ${STATE}: ${fields.size} fields named at ${dotted} sites (${cRefs.length - dotted} more uses of ${STATE} itself)`);
    out('unit        lines               declares  gives (sites)   takes (sites)   C read  C written');
    for (const u of Object.values(m.units)) {
      const sites = mp => [...mp.values()].reduce((a, L) => a + L.length, 0);
      out(`${u.name.padEnd(11)} ${u.lines.padEnd(19)} ${String(u.decl.size).padStart(8)}  ${(u.gives.size + ' (' + sites(u.gives) + ')').padEnd(14)}  ${(u.takes.size + ' (' + sites(u.takes) + ')').padEnd(14)}  ${String(u.cReads.size).padStart(6)}  ${String(u.cWrites.size).padStart(9)}`);
    }
    for (const e of m.errors) out('red: ' + e);
    out(`(${Date.now() - t0} ms)`);
    return;
  }
  const docPath = path.join(root, ...DOC.split('/'));
  const doc = fs.readFileSync(docPath, 'utf8'), a = doc.indexOf(START), b = doc.indexOf(END);
  const want = docBlock(docTable(spec));
  if (A.includes('--write-doc')) { main2doc(root, spec, out); return; }
  // --check
  const errors = [...m.errors];
  if (a < 0 || b < a) errors.push(`(f) ${DOC} has no units table (${START} ... ${END})`);
  else if (doc.slice(a, b + END.length) !== want) errors.push(`(f) ${DOC}'s units table is not as ${UNITS} writes it (run node tools/shell/units.mjs --write-doc)`);
  for (const n of m.notes) out('note: ' + n);
  for (const e of errors) out('red: ' + e);
  out(errors.length ? `units: ${errors.length} red (${Date.now() - t0} ms)` : `units: ${Object.keys(spec).length} units of shared.js, no crossing (${Date.now() - t0} ms)`);
  process.exitCode = errors.length ? 1 : 0;
}
if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  try { main(); } catch (e) {
    // (a part that does not lex or balance: said with its part and line, red)
    const m = /at offset (\d+)/.exec(e.message), root = path.join(here, '..', '..');
    let at = '';
    if (m) { let off = +m[1]; for (const p of readParts(root)) { if (off < p.text.length) { at = ` (${p.name}:${p.text.slice(0, off).split('\n').length})`; break; } off -= p.text.length; } }
    process.stdout.write(`red: the parts of shared.js could not be read: ${e.message}${at}\n`);
    process.exitCode = 1;
  }
}
