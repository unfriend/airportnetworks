// The studio's top level, read without a parser: the statements of a closure's body, the names each declares, and the
// names declared there twice. One piece of code for tools/studio/build.mjs (which refuses a built studio that declares a
// top-level name twice, and holds the names of the shared engine parts it takes against its own) and
// tools/studio/test-prefab.mjs and test-records.mjs (which take the studio's own code out of a built stories/studio.js
// statement by statement: take, below).
// The scanner knows strings, template literals (and the code inside their ${}), regular expressions (build.mjs's rule for
// a '/': one after a name, a number, a string, ')' or ']' divides) and comments, so a line at column 0 inside a template
// literal (the `let M` of the worker sources in engine/ktx2.js and engine/netconv.js) starts no statement.
// Its test: node tools/studio/test-top.mjs.
const KW = new Set(['return', 'typeof', 'instanceof', 'in', 'of', 'new', 'delete', 'void', 'throw', 'case', 'do', 'else', 'yield', 'await']);

// where each top-level statement of src starts: offset 0, then every line at depth 0 that starts at column 0 with a
// name's first character or '('
export function starts(src) {
  const at = [0], n = src.length, tpl = [];
  let i = 0, d = 0, prev = '';
  const template = () => {   // (from just after a backtick, or a ${}'s closing brace, to the closing backtick or the next ${)
    while (i < n) {
      const c = src[i];
      if (c === '\\') { i += 2; continue; }
      if (c === '`') { i++; prev = 'str'; return; }
      if (c === '$' && src[i + 1] === '{') { i += 2; tpl.push(d++); prev = '{'; return; }
      i++;
    }
  };
  while (i < n) {
    const c = src[i], e = src[i + 1];
    if (c === '\n') { i++; if (d === 0 && /[A-Za-z_$(]/.test(src[i] || '')) at.push(i); continue; }
    if (c === '/' && e === '/') { const j = src.indexOf('\n', i); i = j < 0 ? n : j; continue; }
    if (c === '/' && e === '*') { const j = src.indexOf('*/', i + 2); i = j < 0 ? n : j + 2; continue; }
    if (c === '\'' || c === '"') { let j = i + 1; while (j < n && src[j] !== c) j += src[j] === '\\' ? 2 : 1; i = j + 1; prev = 'str'; continue; }
    if (c === '`') { i++; template(); continue; }
    if (c === '/') {
      if (prev === '' || prev === 'kw' || !['id', 'num', 'str', ')', ']'].includes(prev)) {
        let j = i + 1, cls = false;
        while (j < n && src[j] !== '\n') { const x = src[j]; if (x === '\\') { j += 2; continue; } if (cls) { if (x === ']') cls = false; } else if (x === '[') cls = true; else if (x === '/') break; j++; }
        j++; while (j < n && /[a-z]/i.test(src[j])) j++;
        i = j; prev = 'str'; continue;
      }
      i++; prev = '/'; continue;
    }
    if (/[A-Za-z_$\u0080-\uffff]/.test(c)) { let j = i + 1; while (j < n && /[\w$\u0080-\uffff]/.test(src[j])) j++; const w = src.slice(i, j); i = j; prev = KW.has(w) ? 'kw' : 'id'; continue; }
    if (/[0-9]/.test(c) || (c === '.' && /[0-9]/.test(e))) { let j = i + 1; while (j < n && /[\w.]/.test(src[j])) j++; i = j; prev = 'num'; continue; }
    if ((c === '+' || c === '-') && e === c) { i += 2; prev = 'num'; continue; }
    if (/\s/.test(c)) { i++; continue; }
    if ('([{'.includes(c)) d++;
    else if (')]}'.includes(c)) { d--; if (c === '}' && tpl.length && d === tpl[tpl.length - 1]) { tpl.pop(); i++; template(); continue; } }
    i++; prev = c;
  }
  return at;
}

// the top-level statements of src, each its text
export function statements(src) {
  const at = starts(src);
  return at.map((a, k) => src.slice(a, at[k + 1] === undefined ? src.length : at[k + 1]));
}

// the names a top-level statement declares (a function's, a class's, each const, let or var at its own depth, and the
// names of a { } or [ ] pattern); comments, strings and regular expressions in it are passed over
export function declared(t) {
  let m = /^(?:async\s+)?function\s*\*?\s*([\w$]+)/.exec(t) || /^class\s+([\w$]+)/.exec(t);
  if (m) return [m[1]];
  if (!(m = /^(?:const|let|var)\s+/.exec(t))) return [];
  const out = [];
  let d = 0, q = null, head = true, pat = '';
  let last = '=';   // (the last character not a space outside strings and comments: a '/' after one of =(,:[!&|?{};+-*%<>~^ starts a regular expression)
  for (let k = m[0].length; k < t.length; k++) {
    const c = t[k];
    if (q) { if (c === '\\') k++; else if (c === q) { q = null; last = 'x'; } continue; }
    if (c === '/' && t[k + 1] === '/') { const j = t.indexOf('\n', k); k = j < 0 ? t.length : j; continue; }
    if (c === '/' && t[k + 1] === '*') { const j = t.indexOf('*/', k + 2); k = j < 0 ? t.length : j + 1; continue; }
    if (c === '/' && '=(,:[!&|?{};+-*%<>~^'.includes(last)) {   // (a regular expression: its quotes and brackets are not code's)
      let j = k + 1, cls = false;
      while (j < t.length && t[j] !== '\n') { const x = t[j]; if (x === '\\') { j += 2; continue; } if (cls) { if (x === ']') cls = false; } else if (x === '[') cls = true; else if (x === '/') break; j++; }
      k = j; last = 'x'; continue;
    }
    if (!/\s/.test(c)) last = c;
    if (c === '\'' || c === '"' || c === '`') { q = c; continue; }
    if (head) {
      if (d === 0 && /[\w$]/.test(c)) { const w = /^[\w$]+/.exec(t.slice(k))[0]; out.push(w); k += w.length - 1; head = false; continue; }
      if ('{['.includes(c)) { d++; continue; }
      if ('}]'.includes(c)) { if (--d === 0) { out.push(...(pat.replace(/[\w$]+\s*:/g, '').replace(/=[^,}\]]*/g, '').match(/[\w$]+/g) || [])); pat = ''; head = false; } continue; }
      if (d > 0) pat += c;
      continue;
    }
    if ('{(['.includes(c)) d++; else if ('})]'.includes(c)) d--; else if (c === ',' && d === 0) head = true; else if (c === ';' && d === 0) break;
  }
  return out;
}

// every top-level declaration of src from offset from on (a closure's body: the text after its opening line): [{ name,
// at }], at the offset in src of the statement that declares it, in src's order
export function topNames(src, from = 0) {
  const body = src.slice(from), at = starts(body), out = [];
  at.forEach((a, k) => { for (const name of declared(body.slice(a, at[k + 1] === undefined ? body.length : at[k + 1]))) out.push({ name, at: from + a }); });
  return out;
}

// the names declared more than once at src's top level (from offset from on): [{ name, at: [offset, ...] }], each name
// once with every place, in the order the second declaration comes; [] when none is
export function topClash(src, from = 0) {
  const by = new Map(), twice = [];
  for (const { name, at } of topNames(src, from)) {
    if (!by.has(name)) by.set(name, []);
    const list = by.get(name);
    list.push(at);
    if (list.length === 2) twice.push({ name, at: list });
  }
  return twice;
}

// a built studio's own code run in Node (tools/studio/test-prefab.mjs, test-records.mjs): src the built file (its first line
// opens the closure), names the top-level names wanted; the statements they need, found by name (a statement that declares
// a name another one uses is taken too, and the names given are not looked for), run in the built file's order in a scope
// where given's names are given's and anything else outside (the page, HOST) a harmless stand-in. Gives { name: value }.
// also (optional): a test on a statement's text; the statements it passes are run too, in their place, with what they name
// (tools/studio/test-kinds.mjs: the kinds' kindOn calls, and the functions their hooks name)
export function take(src, names, given, also) {
  const body = src.slice(src.indexOf('\n') + 1);   // (inside HOST.register('studio', function (HOST) { ... }))
  const twice = topClash(body);
  if (twice.length) throw new Error(`the studio declares ${twice.map(x => x.name).join(', ')} twice at its top level`);
  const all = statements(body).map((t, i) => ({ i, t, names: declared(t) })), by = new Map();
  for (const s of all) for (const x of s.names) by.set(x, s);
  const want = new Set();
  const visit = x => { const s = by.get(x); if (!s || want.has(s) || x in given) return; want.add(s); for (const m of s.t.matchAll(/(?<![\w$.])[A-Za-z_$][\w$]*/g)) visit(m[0]); };
  for (const x of names) { if (!by.has(x)) throw new Error(`the studio declares no ${x} at its top level`); visit(x); }
  if (also) for (const s of all) if (also(s.t)) { want.add(s); for (const m of s.t.matchAll(/(?<![\w$.])[A-Za-z_$][\w$]*/g)) visit(m[0]); }
  const stand = new Proxy(function () {}, { get: (t, k) => (k === Symbol.toPrimitive ? () => 0 : typeof k === 'symbol' || k === 'then' ? undefined : stand), apply: () => stand, construct: () => stand });
  const scope = new Proxy(given, { has: (t, k) => typeof k === 'string' && (k in t || !(k in globalThis)), get: (t, k) => (k === Symbol.unscopables ? undefined : k in t ? t[k] : stand) });
  const text = [...want].sort((a, b) => a.i - b.i).map(s => s.t).join('\n');
  return new Function('__scope', `with (__scope) {\n${text}\nreturn { ${names.join(', ')} };\n}`)(scope);
}
