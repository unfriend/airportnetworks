// A story's built program without its comments and its needless white space, for a program so long that a headset loses
// frames while the browser takes it in (dive3: packages/dive3/src/SPEC.md, "The program is written slim"). The sources keep
// their comments: only the text a build writes into main.js goes through here (story.mjs, build({ .., slim: true })).
// Not a minifier: no name, number, string or statement is changed, and what stood on a line of its own still does, so a
// message's line of main.js reads as the source's (its white space aside) and `where` says which source line that is.
//   slim(text, { where: true }) -> { text, lines }   lines[i]: the line of `text` that line i of the result comes from (from 0)
//   slim(text) -> the text                           throws where it cannot tell what a `/` begins: put brackets there
//   tokens(text) -> [{ k, v, at, .. }]               what it read (the tests)
// What goes: comments; the white space between two tokens, but one space where they would run together; empty lines; of an
// indented line all but one space, so that whatever stands at the left edge still does (tools/packages/check.mjs and lint.mjs
// read a program's top level by that). A line break between two tokens is always kept, so nothing hangs on where a semicolon
// may be left out.
// What stays: the lines the shell and the tools read (//#from, //#use, //@@KIT@@, // check: allow ..) and a notice of a licence
// (NOTICE); strings, regular expressions and template strings to the letter, but one thing:
// Shader text (a template string that reads as GLSL, isGlsl): its comments, the indentation and what trails a line go too. Each of
// its line breaks stays, so a shader's own line numbers and every #define are as they were. A comment is left alone, to the end of its line,
// where a ${..} or a backslash stands in it (what those give is not known here), and so is the line after one that ends in a backslash.
// The whole is read again at the end and must be the same tokens: a mistake here stops the build, it never ships.
export const KEEP = /^\/\/(?:#|@@)|check:\s*allow\s/, NOTICE = /LICENSE|\bMIT\b|©|copyright/i;
const ID = /[\p{ID_Start}$_\\]/u, IDC = /[\p{ID_Continue}$\\\u200c\u200d]/u, WS = /[\s\ufeff]/;
const PUNCT = ['>>>=', '...', '===', '!==', '**=', '<<=', '>>=', '>>>', '&&=', '||=', '??=', '=>', '==', '!=', '<=', '>=', '&&', '||', '??', '?.', '++', '--', '+=', '-=', '*=', '/=', '%=', '&=', '|=', '^=', '<<', '>>', '**'];
// (words after which a value begins, so a / there begins a regular expression)
const VALUE = new Set(['return', 'typeof', 'instanceof', 'in', 'of', 'new', 'delete', 'void', 'throw', 'case', 'do', 'else', 'yield', 'await']);
const HEAD = new Set(['if', 'while', 'for', 'with']);   // (their brackets are followed by a statement)
const NUM = /0[xXbBoO][\da-fA-F_]+n?|(?:\d[\d_]*(?:\.[\d_]*)?|\.\d[\d_]*)(?:[eE][+-]?\d[\d_]*)?n?/y;

// The text as tokens: k 'id' (names and words), 'num', 'str', 're', 'p' (punctuators), 'c' (comments: v), and a template string
// as 'tpl' (its text up to the next ${ or its end), its expressions' tokens between two of them: { from: its first piece's
// number, last: whether it ends here }. at: where it begins; nl: a line break stands before it (one inside a comment counts);
// col: whether its line is indented
export function tokens(text) {
  const T = [], n = text.length, open = [];   // open: { c: '(', '[', '{' or '${', .. } not closed yet
  let i = 0, nl = true, line = 0, prev = null;   // line: where the line begins; prev: the last token that is no comment
  const say = (at, why) => { const l = text.slice(0, at).split('\n'); throw new Error(`slim: line ${l.length}: ${why}: ${text.slice(at - Math.min(at, 30), at + 30).replace(/\n/g, ' ')}`); };
  const put = (k, v, more) => { const t = { k, v, at: i, nl, col: indented(), ...more }; if (nl) nl = false; T.push(t); i += v.length; if (k !== 'c') prev = t; return t; };
  const indented = () => i > line && WS.test(text[line]);
  const breaks = v => { const j = v.lastIndexOf('\n'); if (j >= 0) line = i - v.length + j + 1; };   // (after put: a token with line breaks in it)
  // whether a / begins a regular expression here: true, false, or null where only a parser could say
  const value = () => {
    if (!prev) return true; if (prev.k === 'id') return VALUE.has(prev.v) && !prev.prop; if (prev.k !== 'p') return prev.k === 'tpl' && !prev.last;
    if (prev.v === ')') return !!prev.head; if (prev.v === ']' || prev.v === '++' || prev.v === '--') return false; if (prev.v === '}') return prev.object ? false : null; return true;
  };
  // the text of a template string from i on, up to and with its ` or ${
  const piece = first => {
    const at = i, s0 = first === null ? T.length : first; let j = i + 1;   // (over the ` or the } that brings it)
    for (; ; j++) { if (j >= n) say(at, 'a template string that does not end'); if (text[j] === '\\') { j++; continue; } if (text[j] === '`') { j++; break; } if (text[j] === '$' && text[j + 1] === '{') { j += 2; break; } }
    const v = text.slice(at, j), last = v.length > 1 && v.endsWith('`') && !esc(v, v.length - 1); put('tpl', v, { from: s0, last }); breaks(v); if (!last) open.push({ c: '${', from: s0 });
  };
  while (i < n) {
    const c = text[i], d = text[i + 1];
    if (c === '\n') { i++; nl = true; line = i; continue; } if (WS.test(c)) { i++; continue; }
    if (c === '/' && d === '/') { let j = text.indexOf('\n', i); if (j < 0) j = n; put('c', text.slice(i, j).replace(/\s+$/, '')); i = j; continue; }
    if (c === '/' && d === '*') { const j = text.indexOf('*/', i + 2); if (j < 0) say(i, 'a comment that does not end'); const v = text.slice(i, j + 2), b = nl; put('c', v); breaks(v); nl = b || v.includes('\n'); T[T.length - 1].nl = b; continue; }
    if (c === '\'' || c === '"') { let j = i + 1; while (j < n && text[j] !== c) { if (text[j] === '\n') say(i, 'a string that does not end'); j += text[j] === '\\' ? 2 : 1; } if (j >= n) say(i, 'a string that does not end'); const v = text.slice(i, j + 1); put('str', v); breaks(v); continue; }
    if (c === '`') { piece(null); continue; }
    if (c === '}' && open.length && open[open.length - 1].c === '${') { piece(open.pop().from); continue; }
    if (/\d/.test(c) || (c === '.' && /\d/.test(d || ''))) { NUM.lastIndex = i; const v = NUM.exec(text)[0]; if (IDC.test(text[i + v.length] || ' ')) say(i, 'a number it cannot read'); put('num', v); continue; }
    if (ID.test(c) || c > '\ud7ff') { let j = i + 1; while (j < n && (IDC.test(text[j]) || (text[j] > '\ud7ff' && text[j] < '\ue000') || (text[j] === '{' && text.slice(j - 2, j) === '\\u'))) { if (text[j] === '{') j = text.indexOf('}', j); j++; } put('id', text.slice(i, j), { prop: !!prev && prev.k === 'p' && (prev.v === '.' || prev.v === '?.') }); continue; }
    if (c === '/') {
      const v = value(); if (v === null) say(i, 'a / after a }: put the value before it in brackets');
      if (v) {
        let j = i + 1, set = false; for (; ; j++) { const x = text[j]; if (j >= n || x === '\n') say(i, 'a regular expression that does not end'); if (x === '\\') { j++; continue; } if (set) { if (x === ']') set = false; } else if (x === '[') set = true; else if (x === '/') break; }
        for (j++; j < n && IDC.test(text[j]); j++); put('re', text.slice(i, j)); continue;
      }
    }
    const p = PUNCT.find(q => text.startsWith(q, i) && !(q === '?.' && /\d/.test(text[i + 2] || ''))) || c;
    if (text.startsWith('<!--', i) || (nl && text.startsWith('-->', i))) say(i, 'a script reads this as a comment');
    if (p.length === 1 && !'(){}[];,<>+-*/%&|^!~?:=.@#'.includes(p)) say(i, 'a character it does not know');
    if (p === '(' || p === '[' || p === '{') {
      // ({ after one of these begins a value, an object; after anything else a block or a function's body)
      const q = prev, object = p === '{' && !!q && (q.k === 'p' ? ['(', '[', ',', '=', '?', '&&', '||', '??', '...', '+=', '==', '===', '!=', '!=='].includes(q.v) : q.k === 'id' && !q.prop && VALUE.has(q.v) && !['do', 'else'].includes(q.v));
      open.push({ c: p, object, head: p === '(' && !!q && q.k === 'id' && !q.prop && HEAD.has(q.v) }); put('p', p); continue;
    }
    if (p === ')' || p === ']' || p === '}') { const o = open.pop(); if (!o || '([{'.indexOf(o.c) !== ')]}'.indexOf(p)) say(i, `a ${p} that closes nothing`); put('p', p, { head: o.head, object: o.object }); continue; }
    put('p', p);
  }
  if (open.length) say(n, `a ${open[open.length - 1].c} that is not closed`);
  return T;
}
// whether the character at i of a string's text is behind a backslash
const esc = (v, i) => { let k = 0; while (v[i - 1 - k] === '\\') k++; return k % 2 === 1; };

// Whether a template string is shader text: it declares with GLSL's own words, or names what only a shader has, and is neither markup nor an address
export const isGlsl = s => (/\b(?:[bi]?vec[234]|mat[234]|float|sampler(?:2D|3D|Cube)|(?:high|medium|low)p)\s+[A-Za-z_]\w*\s*[;,=()[\]]|\bgl_(?:Position|FragCoord|FragColor|PointSize|FragDepth)\b/.test(s) && !/<\/[a-z]|https?:\/\//.test(s));
// the pieces of one such string, their comments and margins gone; each begins with ` or } and ends with ` or ${
export function glsl(pieces) {
  let state = '', edge = false;   // state: 'l' or 'b', inside a // or a /* comment left alone since the piece before; edge: a line has just begun
  return pieces.map((v, q) => {
    const tail = v.endsWith('`') && q === pieces.length - 1 ? 1 : 2, end = v.length - tail, all = q < pieces.length - 1; let o = v[0], i = 1; edge = false;
    const trail = () => { const m = /[ \t]+$/.exec(o); if (m && m.index > 0 && !esc(o, m.index)) o = o.slice(0, m.index); };
    while (i < end) {
      const c = v[i];
      if (state === 'l') { if (c === '\n') state = ''; else { o += c; i++; continue; } }
      if (state === 'b') { const j = v.indexOf('*/', i), k = j < 0 || j >= end ? end : j + 2; o += v.slice(i, k); if (k < end || (j >= 0 && j + 2 === end)) state = ''; i = k; continue; }
      if (c === '\n') { trail(); edge = o[o.length - 1] !== '\\'; o += c; i++; continue; }
      if (edge && (c === ' ' || c === '\t')) { i++; continue; } edge = false;
      if (c === '\\') { o += v.slice(i, i + 2); i += 2; continue; }
      if (c === '/' && v[i + 1] === '/' && i + 1 < end) {
        let j = v.indexOf('\n', i); const cut = j < 0 || j >= end; if (cut) j = end;
        // (to be left alone: a backslash in it, or it runs into a ${)
        if (v.slice(i, j).includes('\\') || (cut && all)) { o += v.slice(i, j); if (cut && all) state = 'l'; i = j; continue; }
        i = j; if (cut) trail(); continue;
      }
      if (c === '/' && v[i + 1] === '*' && i + 1 < end) {
        const j = v.indexOf('*/', i + 2); if (j < 0 || j + 2 > end) { state = 'b'; o += '/*'; i += 2; continue; }
        const w = v.slice(i, j + 2); if (w.includes('\\')) { o += w; i = j + 2; continue; }
        const b = w.replace(/[^\n]/g, ''); if (b) { trail(); o += b; edge = true; } else if (!/\s$/.test(o)) o += ' '; i = j + 2; continue;
      }
      o += c; i++;
    }
    return o + v.slice(end);
  });
}

// whether two tokens that stood apart would read as something else side by side
function apart(a, b) {
  const x = a.v[a.v.length - 1], y = b.v[0];
  if ((a.k === 'id' || a.k === 'num' || a.k === 're') && (b.k === 'id' || b.k === 'num')) return true;
  if (a.k === 'num' && y === '.') return true; if (a.k === 'id' && y === '\\') return true;
  if (a.k !== 'p' || (b.k !== 'p' && b.k !== 're' && b.k !== 'num')) return false;
  return (x === y && '+-/<>&|=*?.'.includes(x)) || (x === '<' && y === '!') || (a.v === '--' && y === '>') || (x === '/' && y === '*') || (x === '?' && y === '.') || ('<>=!+-*/%&|^?'.includes(x) && y === '=') || (x === '=' && y === '>');
}
export function slim(text, { where = false } = {}) {
  if (/\r/.test(text)) throw new Error('slim: a carriage return in the text: write it with plain line ends');
  const T = tokens(text), keep = t => KEEP.test(t.v) || NOTICE.test(t.v), G = new Map();
  T.forEach(t => { if (t.k === 'tpl') { if (!G.has(t.from)) G.set(t.from, []); G.get(t.from).push(t); } });
  const now = new Map(); for (const P of G.values()) { const v = P.map(t => t.v); if (isGlsl(v.join(' '))) glsl(v).forEach((s, i) => now.set(P[i], s)); }
  let out = '', prev = null, brk = false, at = 0, ln = 0; const lines = [0], put = (s, k) => { for (let j = s.indexOf('\n'), m = 1; j >= 0; j = s.indexOf('\n', j + 1), m++) lines.push(k + m); out += s; };
  for (const t of T) {
    while (at < t.at) if (text.charCodeAt(at++) === 10) ln++;
    brk = brk || t.nl;
    if (t.k === 'c' && !(keep(t) && (t.nl || KEEP.test(t.v)))) { if (t.v.includes('\n')) brk = true; continue; }
    if (out && brk) { out += '\n'; lines.push(ln); } else if (!out) lines[0] = ln;
    if (brk && t.col) out += ' '; else if (!brk && prev && (t.k === 'c' || apart(prev, t))) out += ' ';
    if (t.k === 'c' && t.v.startsWith('/*')) throw new Error(`slim: line ${ln + 1}: write the notice or the word to a tool as a // comment`);
    put(now.get(t) || t.v, ln); prev = t; brk = t.k === 'c';
  }
  out += '\n';
  // read again: the same tokens, each shader's text as it was made, or nothing is written
  const A = T.filter(t => t.k !== 'c'), B = tokens(out).filter(t => t.k !== 'c');
  A.forEach((t, i) => { const b = B[i]; if (!b || b.k !== t.k || b.v !== (now.get(t) || t.v) || (t.nl && !b.nl && i)) throw new Error(`slim: line ${text.slice(0, t.at).split('\n').length} would not read the same: ${t.v.slice(0, 40)}`); });
  if (A.length !== B.length) throw new Error('slim: there would be more to read than there was');
  return where ? { text: out, lines } : out;
}

// ---- what of a shared file a program names ----
// the names a text mentions, but a property's after a dot (an object's key counts: rather one too many)
export const names = text => new Set(tokens(text).filter(t => t.k === 'id' && !t.prop).map(t => t.v));
// A file pasted for a few of its functions, without the rest: pick(text, wanted) -> { text, left }. A top-level const, let, var, function or class stays when one of
// its names is in the set `wanted` or in what stays; any other statement always does. left: the names that went. A statement begins at the left edge (its later lines
// are indented, or close a bracket), as every file here is written. fields: { GEO: keep } looks into an object the file declares, an entry a line: only those stay
// that keep(entry's name) says; the text of a declaration that is destructured stays
export function pick(text, wanted, { fields = {} } = {}) {
  const T = tokens(text), S = []; let depth = 0, cur = null;
  for (let i = 0; i < T.length; i++) {
    const t = T[i]; if (t.k === 'c') continue;
    if (!depth && t.nl && !t.col && !(t.k === 'p' && ')]}'.includes(t.v))) { cur = { at: t.at, T: [], own: [], decl: /^(?:const|let|var|function|class|async)$/.test(t.v) && t.k === 'id', list: ['const', 'let', 'var'].includes(t.v) }; S.push(cur); }
    if (!cur) throw new Error('pick: the text does not begin at the left edge');
    const p = cur.T[cur.T.length - 1];
    if (cur.decl && !depth && p && (cur.list ? cur.T.length === 1 || p.v === ',' : !cur.own.length && !['function', '*', 'class', 'async'].includes(t.v))) { if (t.k === 'id') cur.own.push(t.v); else cur.decl = false; }
    cur.T.push({ ...t, depth }); if (t.k === 'p') { if ('([{'.includes(t.v)) depth++; else if (')]}'.includes(t.v)) depth--; } else if (t.k === 'tpl') { if (T[i].from === i && !t.last) depth++; else if (T[i].from !== i && t.last) depth--; }
  }
  S.forEach((s, i) => { s.end = i + 1 < S.length ? S[i + 1].at : text.length; });
  const left = [], cuts = [];
  for (const s of S) {   // (an object's entries, a line each: `  name: value,` one bracket deep)
    const keep = s.own.length === 1 && fields[s.own[0]]; if (!keep) continue;
    const E = s.T.filter((t, i) => t.depth === 1 && t.k === 'id' && t.nl && s.T[i + 1] && s.T[i + 1].v === ':'), shut = s.T.findLast(t => t.v === '}' && t.depth === 1);
    E.forEach((t, i) => { if (!keep(t.v)) { left.push(`${s.own[0]}.${t.v}`); cuts.push([text.lastIndexOf('\n', t.at) + 1, text.lastIndexOf('\n', i + 1 < E.length ? E[i + 1].at : shut.at) + 1]); } });
  }
  const cut = s => { let o = '', a = s.at; for (const [x, y] of cuts) if (x >= s.at && x < s.end) { o += text.slice(a, x); a = y; } return o + text.slice(a, s.end); };
  const has = new Set(wanted), stay = new Set(); let more = true;
  while (more) { more = false; for (const s of S) if (!stay.has(s) && (!s.decl || !s.own.length || s.own.some(n => has.has(n)))) { stay.add(s); more = true; for (const n of names(cut(s))) has.add(n); } }
  for (const s of S) if (!stay.has(s)) left.push(...s.own);
  return { text: (S.length ? text.slice(0, S[0].at) : text) + S.filter(s => stay.has(s)).map(cut).join(''), left };
}
