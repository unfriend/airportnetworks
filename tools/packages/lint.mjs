// Warnings for the story rules that nothing else checks but the text of a story can show (tools/packages/AUTHORING.md,
// section 8; the owner: the drawing rules are advice, nothing refuses): tools/packages/check.mjs prints each as a warn line
// and never fails on one. Read off a story's own code (an engine story's main.js as its build writes it, before the shell
// puts the shared parts in: their lines are the engine's, not the story's), each finding with its line:
// - random: Math.random in a set's update (or a function of the set's it calls), or a clock (performance.now, Date.now, new
//   Date) that times a motion there (scaled: / * % or a sine; a read that marks a start or budgets the update's own work,
//   t0 = performance.now() or performance.now() - t0 < ms, is left out): update depends only on its params and the time,
//   so seeking and a shared room's jumps show the same picture. The live simulations AGENTS.md names are the exceptions
//   (LIVE below: the flock, the robots, the fish of the pass story and of its remake).
// - alloc: new ..., an array or an object literal in per-frame code (a set's update, a draw hook, the story's own copy of
//   a frame hook: FRAME_HOOKS): an allocation a frame comes back as a garbage collection of 5 to 6 missed frames about
//   every 40 s (docs/agents/stories.md, "Frame time in a headset", "Garbage and load"). Only what runs every time the
//   body runs: an allocation under an if, else, switch, try, a ternary, && or ||, after a return under a condition (a
//   guard), or in a function the body only defines is left out (built when something changed, once, or lazily); a loop's
//   and a forEach's are in.
// - traverse: .traverse( in per-frame code, by the same reading: a walk of every object each frame ("Picking and walks").
// - timer: setTimeout or setInterval whose handle is not kept, or kept and not cleared in the story's dispose() (or a
//   function of the program dispose calls; dispose is found in the object the register function returns at its end, its
//   return { at column 0 as every build writes it, else at any indentation; a warning says so where none is found), unless
//   it stops by itself (its callback reads LOAD.gone, which dispose sets), only frees an object address, or is a short
//   one-off that only touches what the functions it is written in hold (a setTimeout of at most 1000 ms whose callback
//   only sets a class, an attribute or a style of their elements, or a plain name of theirs: a search box's blur closing
//   its list, the old story's own elements): a timer left running writes into the next story's panes (they share ids).
// - sig: a panel signature (sigMainS, sigMainX, sigMainXS, sigFootS, sigFootX, a story's own sigMain or sigFoot, before
//   its '\u0001') that reads the clock (APP.t, performance.now, Date.now, the frame times): its first part means "repaint
//   and send the whole card", so a live number there sends a whole card every second or frame ("Panels").
// Not checked: a number typed into the panel text where the story has FACTS. Tried on 7 December 2026 against the running
// stories' FACTS (check.mjs --load): of seven numbers typed in that FACTS also held, six were not facts of the data (the
// 30 nm coil, 16 blocks of colour, the codes 01 and 000, the walk's limit of 200, a quote of the slides' 50 per cent);
// the one that was, soil's network threshold ("at least 0.6", packages/soil/src/engine/e3_story.js and e4_explore.js,
// where FACTS.thresholds holds it), is a method's setting the text names, and stays as it is.
// The engine's shared parts (tools/engine/e*.js and kit.js) are not a story's own code: node tools/packages/check.mjs
// --engine reads them by the same rules, each part by itself, so a part's line is warned once, not in every story.
// A deliberate case is kept by a comment on its line, the line before, or the line that starts the function (or the
// set) it is in: // check: allow <kind> (random, alloc, traverse, timer, sig), with a word of why.
// A lint, not a proof: it reads text (an alias such as const R = Math.random, or work in a function of another file, is
// not seen), and it errs towards saying nothing.
// usage: import { lint } from './lint.mjs'; lint(own, whole, { key }) -> [{ line, kind, msg }]

// ------------------------------------------------------------- the text --
// The code without its comments (strings, template literals with their ${...} and regular expressions kept; each comment's
// newlines kept, so line numbers stay), the same with every string's, template's and regular expression's text blanked too
// (bare: every brace and bracket left in it is code), and every string's text with the line it starts on. code and bare
// have the length and the lines of src; line(i) is the line of the index i
export function strip(src) {
  let out = '', bare = '', i = 0, prev = '';
  const strs = [], stack = [];   // stack: brace depths of the ${...} we are in
  let depth = 0;
  const starts = [0];
  for (let k = 0; k < src.length; k++) if (src[k] === '\n') starts.push(k + 1);
  const line = at => { let a = 0, b = starts.length - 1; while (a < b) { const m = (a + b + 1) >> 1; if (starts[m] <= at) a = m; else b = m - 1; } return a + 1; };
  const blank = s => s.replace(/[^\n]/g, ' ');
  const put = s => { out += s; bare += s; }, hide = s => { out += s; bare += blank(s); };
  // the last word of the code so far (spaces and blanked comments skipped)
  const lastWord = () => { let e = out.length; while (e > 0 && /\s/.test(out[e - 1])) e--; return out.slice(Math.max(0, e - 12), e); };
  // (after x++ or x-- a / divides)
  const regexOk = () => (/^$|[(,=:[!&|?{};+\-*%<>~^]$/.test(prev) && !/(?:\+\+|--)$/.test(lastWord())) || /\b(return|typeof|case|in|of|void|delete|new|instanceof|do|else|yield|await)$/.test(lastWord());
  // a template literal's text from i (just after its backtick) to its closing backtick or a ${
  function template() {
    let s = '';
    const at = i;
    while (i < src.length) {
      const c = src[i];
      if (c === '\\') { s += src.slice(i, i + 2); hide(src.slice(i, i + 2)); i += 2; continue; }
      if (c === '`') { put(c); i++; strs.push([s, line(at)]); return 'end'; }
      if (c === '$' && src[i + 1] === '{') { put('${'); i += 2; strs.push([s, line(at)]); stack.push(depth); depth = 0; return 'code'; }
      s += c; hide(c); i++;
    }
    return 'end';
  }
  while (i < src.length) {
    const c = src[i], d = src[i + 1];
    if (c === '/' && d === '/') { const e = src.indexOf('\n', i), stop = e < 0 ? src.length : e; const sp = ' '.repeat(stop - i); out += sp; bare += sp; i = stop; continue; }
    if (c === '/' && d === '*') { const e = src.indexOf('*/', i + 2), stop = e < 0 ? src.length : e + 2; const sp = blank(src.slice(i, stop)); out += sp; bare += sp; i = stop; continue; }
    if (c === '\'' || c === '"') {
      let s = '', j = i + 1;
      while (j < src.length && src[j] !== c && src[j] !== '\n') { if (src[j] === '\\') { s += src.slice(j, j + 2); j += 2; } else s += src[j++]; }
      strs.push([s, line(i)]); put(c); hide(src.slice(i + 1, j)); if (j < src.length) put(src[j]); i = j + 1; prev = c; continue;
    }
    if (c === '`') { put(c); i++; template(); prev = '`'; continue; }
    if (c === '{') depth++;
    if (c === '}') {
      if (!depth && stack.length) { put(c); i++; depth = stack.pop(); template(); prev = '`'; continue; }
      depth--;
    }
    if (c === '/' && regexOk()) {
      let j = i + 1, cls = false;
      while (j < src.length && src[j] !== '\n') {
        if (src[j] === '\\') { j += 2; continue; }
        if (src[j] === '[') cls = true; else if (src[j] === ']') cls = false; else if (src[j] === '/' && !cls) break;
        j++;
      }
      while (/[a-z]/i.test(src[j + 1] || '')) j++;
      put('/'); hide(src.slice(i + 1, j + 1)); i = j + 1; prev = '/'; continue;
    }
    put(c); i++;
    if (!/\s/.test(c)) prev = c;
  }
  return { code: out, bare, strs, line };
}

// ------------------------------------------------------- functions in it --
const OPEN = '([{', CLOSE = ')]}';
// the index of the bracket that closes the one at i (in bare), or -1
function closer(b, i) {
  let d = 0;
  for (let j = i; j < b.length; j++) {
    const c = b[j];
    if (OPEN.includes(c)) d++;
    else if (CLOSE.includes(c) && !--d) return j;
  }
  return -1;
}
// the index of the bracket that opens the one that closes at i (in bare), or -1
function opener(b, i) {
  let d = 0;
  for (let j = i; j >= 0; j--) {
    const c = b[j];
    if (CLOSE.includes(c)) d++;
    else if (OPEN.includes(c) && !--d) return j;
  }
  return -1;
}
// the end of an expression that starts at i (an arrow's body without braces): the first , ; or closing bracket at its own
// depth, or a line end there unless the next line goes on with an operator
function exprEnd(b, i) {
  let d = 0;
  for (let j = i; j < b.length; j++) {
    const c = b[j];
    if (OPEN.includes(c)) d++;
    else if (CLOSE.includes(c)) { if (!d) return j; d--; }
    else if (!d && (c === ',' || c === ';')) return j;
    else if (!d && c === '\n') {
      const next = /^[ \t]*(\S)/.exec(b.slice(j + 1, j + 200)), before = /(\S)[ \t]*$/.exec(b.slice(Math.max(0, j - 200), j));
      if (!(next && /[.?:+\-*/&|=<>,)\]}]/.test(next[1])) && !(before && /[=+\-*/&|?:,(<>[{]/.test(before[1]))) return j;
    }
  }
  return b.length;
}
// the function that starts at i (in bare): { params, start, end } (its body is b.slice(start, end), braces included for a
// block), or null. A function, an arrow (with or without parentheses), async or not
export function fnAt(b, i) {
  const m = /^\s*(?:async\s+)?(?:function\b\s*\*?\s*[\w$]*\s*)?(?:\(|([A-Za-z_$][\w$]*)\s*=>)/.exec(b.slice(i, i + 300));
  if (!m) return null;
  let params, j;
  if (m[1]) { params = [m[1]]; j = i + m[0].length; }
  else {
    const p0 = i + m[0].length - 1, p1 = closer(b, p0);
    if (p1 < 0) return null;
    params = b.slice(p0 + 1, p1).split(',').map(p => p.replace(/=.*$/s, '').trim());
    const after = /^\s*(=>)?\s*/.exec(b.slice(p1 + 1, p1 + 100));
    const isFn = /function\b/.test(m[0]);
    if (!after[1] && !isFn) return null;
    j = p1 + 1 + after[0].length;
    if (isFn && b[j] !== '{') return null;
  }
  while (/\s/.test(b[j] || '')) j++;
  if (b[j] === '{') { const e = closer(b, j); return e < 0 ? null : { params, start: j, end: e + 1, block: true }; }
  return { params, start: j, end: exprEnd(b, j), block: false };
}
// a method's body: i at the ( of name(...) { ... }
function methodAt(b, i) {
  const p1 = closer(b, i);
  if (p1 < 0) return null;
  const m = /^\s*\{/.exec(b.slice(p1 + 1, p1 + 50));
  if (!m) return null;
  const j = p1 + m[0].length, e = closer(b, j);
  return e < 0 ? null : { params: b.slice(i + 1, p1).split(',').map(p => p.trim()), start: j, end: e + 1, block: true };
}
// a function named n declared in b between from and to (function n(, const n = ..., let n = ...): its range, or null;
// top: only one declared at the start of a line (the story's top level)
function fnNamed(b, n, from = 0, to = b.length, top = false) {
  const re = new RegExp(`${top ? '^' : '(?<![\\w$.])'}(?:(?:async\\s+)?function\\s*\\*?\\s*${n.replace(/\$/g, '\\$')}\\s*(?=\\()|(?:const|let|var)\\s+${n.replace(/\$/g, '\\$')}\\s*=\\s*)`, 'gm');
  re.lastIndex = from;
  for (let m; (m = re.exec(b)) && m.index < to;) {
    const at = m.index + m[0].length, f = /function/.test(m[0]) ? fnAt(b, m.index + m[0].indexOf('function')) : fnAt(b, at);
    if (f && f.end <= to) return f;
  }
  return null;
}
// the value at i (just after a : or =): a function there, or the function it names (in [from, to), else at the top level)
function valueFn(b, i, from, to) {
  const f = fnAt(b, i);
  if (f) return f;
  const ref = /^\s*([A-Za-z_$][\w$]*)\s*(?=[,;)}\n]|$)/.exec(b.slice(i, i + 80));
  return ref ? fnNamed(b, ref[1], from, to) || fnNamed(b, ref[1], 0, b.length, true) : null;
}

// -------------------------------------------------------- per-frame code --
// the story's own copies of what the shared frame (tools/engine/e7_app.js, frame) calls every frame, or the story's hooks
// in it; a story that writes one of these at its top level writes per-frame code
const FRAME_HOOKS = ['frame', 'frameLife', 'frameLow', 'frameFloor', 'sfxLive', 'updateSets', 'updateStoryDOM', 'updateTimeline', 'exploreStep',
  'orbitStep', 'placeLabels', 'keepCamera', 'storyState', 'storyCam', 'updateLight', 'xrUpdate', 'xrBegin', 'xrPoint'];
// The exceptions to AGENTS.md's rule "A set's update depends only on its params and the time", in one place: this lint
// reads LIVE, and the smoke test's seeking step (tools/smoke/02-start-page-and-headset.mjs, SEEK_SAME) imports both
// tables and leaves their sets out. A new exception goes into one of them here, with its reason, and into AGENTS.md's rule
// (its list of exceptions); docs/agents/testing.md's seeking step names them.
// LIVE: the live simulations AGENTS.md names, whose update is allowed its own clock and dice ("... the live simulations,
// the flock, the robots and the fish of the pass story and its remake, excepted"): a package's key and its sets (* every one)
export const LIVE = { flock: ['*'], robots: ['*'], pass: ['fish'], pass3d: ['sea'] };
// SEEK_MOVING: sets that are no simulation but keep moving on the page's own clock with the story's time standing still,
// paused too (a look the owner keeps): the lint has nothing to say of them (that clock is no Math.random, performance.now
// or Date.now in the update), but seeking cannot show them the same; a package's key, then each set and why
export const SEEK_MOVING = { tutorial: { guide: 'its markers\' gems and its network\'s nodes turn on the page\'s own clock (LC.t), paused too' } };
// each set (SETS.<name> = function (K) { ... }): its name, its factory's range and its update's range (and the
// functions of the factory the update calls, one call deep)
function setsOf(b) {
  const out = [];
  for (const m of b.matchAll(/(?<![\w$.])SETS\s*\.\s*([A-Za-z_$][\w$]*)\s*=(?!=)\s*/g)) {
    let f = fnAt(b, m.index + m[0].length);
    if (!f) continue;
    const set = { name: m[1], at: m.index, from: f.start, to: f.end, updates: [] };
    let ups = updatesIn(b, f.start, f.end);
    // a factory that hands its work to a function of the story's (drawlab's molLabSet): that function's
    if (!ups.length) {
      const r = /(?:^|[^\w$.])return\s+([A-Za-z_$][\w$]*)\s*\(\s*K\b/.exec(b.slice(f.start, f.end)) || (!f.block && /^([A-Za-z_$][\w$]*)\s*\(\s*K\b/.exec(b.slice(f.start, f.end)));
      const g = r && fnNamed(b, r[1], 0, b.length, true);
      if (g) { f = g; ups = updatesIn(b, g.start, g.end); set.from = g.start; set.to = g.end; }
    }
    set.updates = ups;
    out.push(set);
  }
  return out;
}
// a factory's update functions between from and to: update: ..., update(...) { ... }, .update = ..., or the shorthand
// update naming a function of the factory
function updatesIn(b, from, to) {
  const out = [], body = b.slice(from, to), seen = new Set();
  const add = f => { if (f && !seen.has(f.start)) { seen.add(f.start); out.push(f); } };
  for (const m of body.matchAll(/(?<![\w$.])update\s*:\s*/g)) add(valueFn(b, from + m.index + m[0].length, from, to));
  for (const m of body.matchAll(/(?<![\w$.])update\s*\(/g)) {
    const before = /(\S)\s*$/.exec(body.slice(Math.max(0, m.index - 40), m.index));
    if (before && /[{,]/.test(before[1]) && !/function\s*$/.test(body.slice(Math.max(0, m.index - 12), m.index))) add(methodAt(b, from + m.index + m[0].length - 1));
  }
  for (const m of body.matchAll(/\.\s*update\s*=(?!=)\s*/g)) add(valueFn(b, from + m.index + m[0].length, from, to));
  for (const m of body.matchAll(/(?<=[{,]\s*)update\s*(?=[,}])/g)) add(fnNamed(b, 'update', from, to));
  return out;
}
// the functions of [from, to) that a body calls (one call deep), each once
function callees(b, f, from, to) {
  const out = [], seen = new Set();
  for (const c of b.slice(f.start, f.end).matchAll(/(?<![.\w$])([A-Za-z_$][\w$]*)\s*\(/g)) {
    const n = c[1];
    if (seen.has(n) || /^(if|for|while|switch|return|function|catch|typeof|new)$/.test(n)) continue;
    seen.add(n);
    const g = fnNamed(b, n, from, to);
    if (g && (g.end <= f.start || g.start >= f.end)) out.push(g);
  }
  return out;
}
// the draw hooks: .onBeforeRender = ... and .onAfterRender = ...
function hooksOf(b) {
  const out = [];
  for (const h of b.matchAll(/\.on(?:Before|After)Render\s*=(?!=)\s*/g)) { const f = valueFn(b, h.index + h[0].length, 0, b.length); if (f) out.push(f); }
  return out;
}

// -------------------------------------------- what runs every time it runs --
// Within a body (f), the places that run every time it runs: not inside a nested function (but for one handed to an
// array's forEach, map ... which runs there and then), not under an if, else, switch, try or catch, not after a return of
// the body's own, not in a ternary's or && and ||'s right side. ok(i) says whether the index i of b is such a place.
const EACH = /\.\s*(?:forEach|map|filter|some|every|find|findIndex|reduce|flatMap|sort)\s*\(\s*$/;
function always(b, f) {
  const { start, end } = f;
  // the first return of the body's own (at any depth but not in a nested function): what follows it may not run
  const nested = [];   // [from, to) of the functions inside the body that run only when called
  for (const m of b.slice(start, end).matchAll(/(?<![\w$])function\b|=>/g)) {
    const at = start + m.index;
    let g = null, head = at;
    if (m[0] === '=>') {
      // the arrow's parameters: back to its ( or its one name
      let k = at - 1;
      while (k > start && /\s/.test(b[k])) k--;
      head = b[k] === ')' ? opener(b, k) : (/[\w$]/.test(b[k]) ? (() => { while (k > start && /[\w$]/.test(b[k - 1])) k--; return k; })() : -1);
      if (head < 0) continue;
      g = fnAt(b, head);
    } else g = fnAt(b, at);
    if (!g || g.start <= start) continue;
    // handed to forEach, map ... : it runs there and then
    let k = head - 1;
    while (k > start && /\s/.test(b[k])) k--;
    if (b[k] === '(' && EACH.test(b.slice(Math.max(0, k - 30), k + 1))) continue;
    if (b[k] === '(' && /\(\s*$/.test(b.slice(k - 1, k + 1)) && b[closer(b, k) + 1] === '(') continue;   // (an IIFE)
    nested.push([head, g.end]);
  }
  const inNested = i => nested.some(([a, z]) => i >= a && i < z);
  // under a condition: walk out from i to the body's start, through each bracket that holds it (an if's, else's, switch's,
  // try's or catch's block, an if's or while's parentheses) and the statement it is in (if (...) x; else x; case: x; a
  // ternary, && || ??)
  // At each level from i out to the body: the piece of its statement (or of its list of arguments, items or declarations)
  // before the point, with what its own brackets hold left out, says if, else, case, default, ? (a ternary), && || or ??;
  // then the bracket that holds the level is the next point (a block of an if, else, switch, try or catch: a condition)
  const conditional = i => {
    let p = i;
    while (p > start) {
      let d = 0, k = p - 1, cut = -1;
      const flat = [];   // the level's own text before the point, back to its piece's start
      for (; k > start; k--) {
        const c = b[k];
        if (CLOSE.includes(c)) { if (!d && cut < 0 && c === '}') cut = k; d++; continue; }
        if (OPEN.includes(c)) { if (d) { d--; continue; } break; }
        if (!d && cut < 0 && (c === ';' || c === ',')) cut = k;
        if (!d && cut < 0) flat.push(c);
      }
      const s = flat.reverse().join('');
      if (/(?<![\w$.])(?:if|else|case|default)\b/.test(s) || /\?(?![.?])|&&|\|\||\?\?/.test(s.replace(/\?\./g, ''))) return true;
      if (k <= start) return false;
      if (b[k] === '{' && blockIsCondition(b, k)) return true;
      p = k;
    }
    return false;
  };
  // a return of the body's own under a condition: what follows it may not run (a guard: only when something changed)
  let guard = end;
  if (f.block) for (const m of b.slice(start, end).matchAll(/(?<![\w$.])return\b/g)) { const at = start + m.index; if (!inNested(at) && conditional(at)) { guard = at; break; } }
  return i => i >= start && i < end && !inNested(i) && i < guard && !conditional(i);
}
// the { at k opens an if's, else's, switch's, try's, catch's or finally's block (or a case's); a loop's block (for, while,
// do) is not one: it runs each time the body does, as the header says (a while's was read as one until 8 December 2026)
function blockIsCondition(b, k) {
  let j = k - 1;
  while (j > 0 && /\s/.test(b[j])) j--;
  if (/(?<![\w$])(?:else|try|finally)$/.test(b.slice(Math.max(0, j - 7), j + 1))) return true;
  if (b[j] === ')') { const o = opener(b, j); return o > 0 && /(?<![\w$.])(?:if|switch|catch)\s*$/.test(b.slice(Math.max(0, o - 10), o)); }
  if (b[j] === ':') return /(?<![\w$])(?:case\s[^:]*|default\s*)$/.test(b.slice(Math.max(0, j - 80), j));
  return false;
}
// the { or [ at k opens an object or array literal (not a block, not a pattern being destructured)
function literalAt(b, k, from) {
  let j = k - 1;
  while (j > from && /\s/.test(b[j])) j--;
  // (the word before it; a property's name, after a dot, is never a keyword: P.in[0])
  const c = b[j], w0 = /(\.\s*)?([\w$]+)$/.exec(b.slice(Math.max(0, j - 40), j + 1)), w = w0 && (w0[1] ? [w0[0], '.' + w0[2]] : [w0[0], w0[2]]);
  const close = closer(b, k);
  if (close < 0) return false;
  // a pattern: const { a } = ..., let [a, b] = ..., for (const [k, v] of ...), ({ a }) => ..., function f({ a }), [a, b] = ...
  if (w && /^(?:const|let|var)$/.test(w[1])) return false;
  const after = /^\s*(\S\S?)/.exec(b.slice(close + 1, close + 20));
  if (after && /^=(?!=)/.test(after[1])) return false;
  if (/^\s*(?:,[^()]*)?\)\s*=>/.test(b.slice(close + 1, close + 80))) return false;   // (an arrow's parameter)
  if (b[k] === '[') {
    // an index (a[i], f()[0], a.b[1]) or a computed key ({ [k]: v })
    if (w && !/^(?:return|typeof|case|in|of|void|delete|new|yield|await|else|do)$/.test(w[1])) return false;
    if (')]'.includes(c)) return false;
    if ((c === '{' || c === ',') && after && after[1][0] === ':') return false;
    return true;
  }
  // a { : an object after = ( , : ? [ return => (an arrow's ({ ... })), ... ; a block otherwise
  if (w && /^(?:return|typeof|in|of|yield|await|new|case|void)$/.test(w[1])) return w[1] !== 'case';
  if (c === ')' || c === ';' || c === '{' || c === '}' || (w && /^(?:else|do|try|finally)$/.test(w[1]))) return false;
  if (c === '>' && b[j - 1] === '=') return false;   // (an arrow's block)
  if (c === ':' && /(?<![\w$])(?:case\b[^:\n]*|default\s*)$/.test(b.slice(Math.max(0, j - 80), j))) return false;   // (a case's block)
  return /[=(,:?[|&!+\-*%<>~^]/.test(c || '');
}
// the allocations at the places that always run: [index, what]
function allocs(b, f) {
  const ok = always(b, f), out = [];
  for (const m of b.slice(f.start, f.end).matchAll(/(?<![\w$.])new\s+([A-Za-z_$][\w$.]*)/g)) {
    const at = f.start + m.index;
    if (ok(at)) out.push([at, `new ${m[1]}`]);
  }
  for (let k = f.start + (f.block ? 1 : 0); k < f.end; k++) {
    const c = b[k];
    if ((c === '{' || c === '[') && literalAt(b, k, f.start) && ok(k)) out.push([k, c === '{' ? 'an object literal' : 'an array literal']);
  }
  return out.sort((x, y) => x[0] - y[0]);
}

// a clock read at i (its call closing at e) that times a motion: its statement scales it (/ * % or a sine: a speed or a
// period). A read that only marks a start (t0 = performance.now()) or measures and budgets the update's own work
// (performance.now() - t0 < ms, until = performance.now() + ms) changes nothing on show
function clockMoves(b, i, e) {
  if (/(?<![=!<>])=\s*$/.test(b.slice(Math.max(0, i - 20), i)) && /^\s*(?:[,;)\n]|$)/.test(b.slice(e + 1, e + 10))) return false;
  // level by level out through the parentheses and brackets that hold it, to its statement's brace or ;: the piece of each
  // level it is in (between commas), what that level's own brackets hold left out
  const MOVE = /[*/%]|Math\s*\.\s*(?:sin|cos|exp)\b/;
  let a = i, z = e + 1;
  for (;;) {
    let d = 0, piece = '';
    for (a--; a >= 0; a--) {
      const c = b[a];
      if (CLOSE.includes(c)) { d++; continue; }
      if (OPEN.includes(c)) { if (d) { d--; continue; } break; }
      if (!d && (c === ',' || c === ';' || c === '}')) break;
      if (!d) piece = c + piece;
    }
    for (d = 0; z < b.length; z++) {
      const c = b[z];
      if (OPEN.includes(c)) { d++; continue; }
      if (CLOSE.includes(c)) { if (d) { d--; continue; } break; }
      if (!d && (c === ',' || c === ';' || c === '\n' && !/^\s*[.?:+\-*/&|]/.test(b.slice(z + 1, z + 40)))) break;
      if (!d) piece += c;
    }
    if (MOVE.test(piece)) return true;
    // out to the bracket that holds it (past the other pieces of its list), unless the piece ended its statement (a ; or
    // a brace)
    for (d = 0; a >= 0 && b[a] === ','; ) for (a--; a >= 0; a--) { const c = b[a]; if (CLOSE.includes(c)) d++; else if (OPEN.includes(c)) { if (!d) break; d--; } else if (!d && (c === ';' || c === '}')) break; }
    for (d = 0; z < b.length && b[z] === ','; ) for (z++; z < b.length; z++) { const c = b[z]; if (OPEN.includes(c)) d++; else if (CLOSE.includes(c)) { if (!d) break; d--; } else if (!d && c === ';') break; }
    if (a < 0 || b[a] !== '(' && b[a] !== '[' || b[z] !== ')' && b[z] !== ']') return false;
    z++;
  }
}

// ---------------------------------------------------------------- timers --
// the story's dispose(): the object the register function returns at its end (a line return { at column 0, its last, as
// every build writes it; else the last return { at the register function's own level, at any indentation), its dispose's
// body and the program's own functions it calls, one call deep, as text; null where no dispose is found
function disposeText(b) {
  let ret = -1;
  for (const m of b.matchAll(/^return\s*\{/gm)) ret = m.index + m[0].length - 1;
  if (ret < 0) ret = factoryReturn(b);
  if (ret < 0) return null;
  const end = closer(b, ret);
  const obj = b.slice(ret, end + 1);
  const m = /(?<=[{,]\s*)dispose\s*(?:\(|:\s*)/.exec(obj);
  if (!m) return null;
  const at = ret + m.index + m[0].length;
  const f = m[0].endsWith('(') ? methodAt(b, at - 1) : valueFn(b, at, 0, b.length);
  if (!f) return null;
  let s = b.slice(f.start, f.end);
  for (const g of callees(b, f, 0, b.length)) s += '\n' + b.slice(g.start, g.end);
  return s;
}
// HOST.register('key', function (HOST) { ... }) (or an arrow): the register function's head ends at i (its parameters'
// opening bracket or its one name)
const REGISTER = /(?<![\w$.])HOST\s*\.\s*register\s*\(\s*(['"`])[^'"`\n]*\1\s*,\s*(?:async\s+)?(?:function\b\s*[\w$]*\s*)?$/;
const isRegister = (b, i) => REGISTER.test(b.slice(Math.max(0, i - 200), i));
// the { of the last return { at the register function's own level (not in a function of its), or -1
function factoryReturn(b) {
  const r = /(?<![\w$.])HOST\s*\.\s*register\s*\(\s*(['"`])[^'"`\n]*\1\s*,\s*/.exec(b);
  const f = r && fnAt(b, r.index + r[0].length);
  if (!f || !f.block) return -1;
  let d = 0, ret = -1;
  for (let j = f.start + 1; j < f.end - 1; j++) {
    const c = b[j];
    if (OPEN.includes(c)) d++;
    else if (CLOSE.includes(c)) d--;
    else if (!d && c === 'r' && !/[\w$.]/.test(b[j - 1])) { const m = /^return\s*\{/.exec(b.slice(j, j + 40)); if (m) ret = j + m[0].length - 1; }
  }
  return ret;
}
// the functions whose block holds i, innermost first ({ params, start, end }), up to the story's register function (whose
// names are the story's top level, left out)
function enclosing(b, i) {
  const out = [];
  for (let p = i; ;) {
    let d = 0, k = p - 1;
    for (; k >= 0; k--) { const c = b[k]; if (CLOSE.includes(c)) d++; else if (OPEN.includes(c)) { if (!d) break; d--; } }
    if (k < 0) return out;
    p = k;
    if (b[k] !== '{') continue;
    // a function's block: after => or after a function's (or a method's) parameters
    let j = k - 1, params = null, head = -1;
    while (j >= 0 && /\s/.test(b[j])) j--;
    if (b[j] === '>' && b[j - 1] === '=') {
      let h = j - 2;
      while (h >= 0 && /\s/.test(b[h])) h--;
      if (b[h] === ')') { head = opener(b, h); if (head >= 0) params = b.slice(head + 1, h).split(','); }
      else { const w = /[A-Za-z_$][\w$]*$/.exec(b.slice(Math.max(0, h - 60), h + 1)); if (w) { head = h + 1 - w[0].length; params = [w[0]]; } }
    } else if (b[j] === ')') {
      const o = opener(b, j), before = b.slice(Math.max(0, o - 60), o);
      if (o >= 0 && !/(?<![\w$])(?:if|for|while|switch|catch|with)\s*$/.test(before) && /[\w$]\s*$/.test(before)) { head = o; params = b.slice(o + 1, j).split(','); }
    }
    if (!params) continue;
    if (isRegister(b, head)) return out;
    out.push({ params: params.map(x => x.replace(/=.*$/s, '').trim()), start: k, end: closer(b, k) + 1 });
  }
}
// a short one-off that only touches what the functions it is written in hold: a setTimeout of at most 1000 ms (a number)
// whose callback (written there, or a function those functions declare) only sets a class, an attribute or a style of an
// element they hold, or one of their plain names to a constant (a search box's blur: setTimeout(close, 150)). Once the
// story is gone it writes only into the old story's own elements, which the next story's panes replaced
function closedOver(b, m) {
  if (m[1] !== 'setTimeout') return false;
  const at = m.index + m[0].length;
  let f = fnAt(b, at), ref = null, encl = null;
  const cbEnd = f ? f.end : (ref = /^\s*([A-Za-z_$][\w$]*)\s*(?=,)/.exec(b.slice(at, at + 80))) ? at + ref[0].length : -1;
  if (cbEnd < 0) return false;
  const delay = /^\s*,\s*(\d+)\s*\)/.exec(b.slice(cbEnd, cbEnd + 30));
  if (!delay || +delay[1] > 1000) return false;
  if (ref) {
    encl = enclosing(b, m.index);
    for (const e of encl) if ((f = fnNamed(b, ref[1], e.start, e.end))) break;
    if (!f) return false;
  }
  const body = f.block ? b.slice(f.start + 1, f.end - 1) : b.slice(f.start, f.end);
  const names = [];
  for (const st of body.split(';').map(x => x.trim()).filter(Boolean)) {
    const w = /^([A-Za-z_$][\w$]*)\s*\.\s*(?:classList\s*\.\s*(?:add|remove|toggle)|setAttribute|removeAttribute)\s*\([^()]*\)$/.exec(st) ||
      /^([A-Za-z_$][\w$]*)\s*\.\s*(?:style\s*\.\s*[\w$]+|hidden|disabled)\s*=(?!=)\s*[^()=]*$/.exec(st) ||
      /^([A-Za-z_$][\w$]*)\s*=(?!=)\s*(?:-?[\d.]+|true|false|null|(['"`])\s*\2)$/.exec(st);
    if (!w) return false;
    names.push(w[1]);
  }
  if (!names.length) return false;
  encl = encl || enclosing(b, m.index);
  const held = n => encl.some(e => e.params.includes(n) || new RegExp(`(?:const|let|var)\\s[^;]*?(?<![\\w$.])${esc(n)}\\s*=(?!=)`).test(b.slice(e.start, e.end)));
  return names.every(held);
}
const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
// a timer that stops by itself once the story is gone: its callback (written there, or a function of the program by its
// name) reads LOAD.gone, which the story's dispose() sets, or an awaited sleep (await new Promise(r => setTimeout(r, ms)))
// is followed by a statement that does; or a callback that only frees an object address (URL.revokeObjectURL) and writes
// nothing
function selfStopping(b, m, wb) {
  const at = m.index + m[0].length, f = fnAt(b, at);
  let body = '';
  if (f) body = b.slice(f.start, f.end);
  else {
    const ref = /^\s*([A-Za-z_$][\w$]*)\s*[,)]/.exec(b.slice(at, at + 80));
    // (a function declared a little before, its body perhaps holding this very call: ppicell's tick; else the story's own)
    const near = ref && fnNamed(b, ref[1], Math.max(0, m.index - 3000), b.length);
    const g = ref && ((near && near.start < m.index ? near : null) || fnNamed(b, ref[1], 0, b.length, true));
    const gw = ref && !g && wb ? fnNamed(wb, ref[1], 0, wb.length, true) : null;
    body = g ? b.slice(g.start, g.end) : gw ? wb.slice(gw.start, gw.end) : '';
  }
  if (/\bLOAD\s*\.\s*gone\b/.test(body)) return true;
  if (f && /^\s*\{?\s*URL\s*\.\s*revokeObjectURL\s*\([^()]*\)\s*;?\s*\}?\s*$/.test(body)) return true;
  if (/\bawait\s+new\s+Promise\s*\(\s*\(?\s*[\w$]+\s*\)?\s*=>\s*$/.test(b.slice(Math.max(0, m.index - 60), m.index))) {
    const after = b.slice(m.index, m.index + 400), semi = after.indexOf(';');
    return semi >= 0 && /\bLOAD\s*\.\s*gone\b/.test(after.slice(semi).split('\n').slice(0, 2).join('\n'));
  }
  return false;
}
function timers(code, b, disposeB, wb) {
  const out = [];
  for (const m of b.matchAll(/(?<![\w$.])(?:(?:window|self|globalThis)\s*\.\s*)?(set(?:Timeout|Interval))\s*\(/g)) {
    // what keeps its handle: x = setTimeout(...), const x = ..., or a list it is pushed or added to
    const head = b.slice(Math.max(0, m.index - 120), m.index);
    let handle = (/([A-Za-z_$][\w$]*(?:\s*\.\s*[A-Za-z_$][\w$]*|\s*\[[^\]\n]*\])*)\s*=(?!=)\s*$/.exec(head) || [])[1];
    const list = /([A-Za-z_$][\w$]*(?:\s*\.\s*[A-Za-z_$][\w$]*)*)\s*\.\s*(?:push|add)\s*\(\s*$/.exec(head);
    if (list) handle = list[1];
    else if (handle && /^[A-Za-z_$][\w$]*$/.test(handle)) {
      // a plain name handed on to a list (ppicell's t, added to NET_TIMERS)
      const on = new RegExp(`([A-Za-z_$][\\w$]*(?:\\s*\\.\\s*[A-Za-z_$][\\w$]*)*)\\s*\\.\\s*(?:push|add)\\s*\\(\\s*${esc(handle)}\\s*\\)`).exec(b.slice(m.index, m.index + 600));
      if (on) handle = on[1];
    }
    const kind = m[1];
    if (kind === 'setTimeout' && (selfStopping(b, m, wb) || closedOver(b, m))) continue;
    if (!handle) { out.push([m.index, `${kind} whose handle is not kept, so dispose() cannot clear it: a timer left running writes into the next story's panes (they share ids). Keep it and clear it in dispose(), or let its callback stop on LOAD.gone`]); continue; }
    const h = handle.replace(/\s+/g, ''), hs = esc(h).replace(/\\\./g, '\\s*\\.\\s*');
    if (disposeB === null) { out.push([m.index, `${kind} kept in ${h}, and the story's dispose() was not found (the object the register function returns at its end), so whether it clears it is not known: a timer left running writes into the next story's panes (they share ids)`]); continue; }
    const cleared = new RegExp(`clear(?:Timeout|Interval)\\s*\\(\\s*${hs}\\s*\\)`).test(disposeB) ||
      (new RegExp(`(?<![\\w$])${hs}(?![\\w$])`).test(disposeB) && /clear(?:Timeout|Interval)/.test(disposeB));
    if (!cleared) out.push([m.index, `${kind} kept in ${h}, which dispose() does not clear: a timer left running writes into the next story's panes (they share ids)`]);
  }
  return out;
}

// ----------------------------------------------------------- signatures --
const SIGS = ['sigMainS', 'sigMainX', 'sigMainXS', 'sigFootS', 'sigFootX', 'sigMain', 'sigFoot'];
const CLOCK = /(?<![\w$])APP\s*\.\s*t(?![\w$])|(?<![\w$.])(?:performance|Date)\s*\.\s*now\s*\(|(?<![\w$.])new\s+Date\s*\(|\.\s*frameTimes\s*\(|(?<![\w$])(?:uTime|fps)(?![\w$])/g;

// --------------------------------------------------------------- the lint --
// own: the story's own code (main.js as built); whole: the program that runs (the same for a package that is not put
// together when it opens): dispose() is read there. key: the package's key (for LIVE).
// -> [{ line, kind, msg }], one a line and kind (more of a kind on one line counted in its message)
let WHOLE = null;   // (the last program that runs, stripped and its dispose read: check.mjs --engine lints many parts against one)
export function lint(own, whole = own, { key = '' } = {}) {
  const S = strip(own), { code, bare: b, line } = S;
  const raw = own.split('\n');
  const found = [];
  // a // check: allow <kind> on the line, the line before, or the first line of the function or set (or the line before)
  const allowed = (i, kind, ...at) => {
    const re = new RegExp(`//.*\\bcheck:\\s*allow\\b[^\\n]*\\b${kind}\\b`);
    for (const p of [i, ...at]) { const l = line(p); if (re.test(raw[l - 1] || '') || re.test(raw[l - 2] || '')) return true; }
    return false;
  };
  const add = (i, kind, msg, ...at) => { if (!allowed(i, kind, ...at)) found.push({ line: line(i), kind, msg, at: i }); };
  // the per-frame bodies: each set's update, each draw hook, the story's own frame hooks
  const sets = setsOf(b), live = LIVE[key] || [];
  const frames = [];
  for (const s of sets) {
    for (const u of s.updates) {
      frames.push([u, `${s.name}'s update`, s.at]);
      if (!(live.includes('*') || live.includes(s.name))) {
        for (const g of [u, ...callees(b, u, s.from, s.to)]) {
          for (const m of b.slice(g.start, g.end).matchAll(/(?<![\w$.])(?:Math\s*\.\s*random|performance\s*\.\s*now|Date\s*\.\s*now)\s*\(|(?<![\w$.])new\s+Date\s*\(/g)) {
            const at = g.start + m.index, what = m[0].replace(/\s+/g, '').replace(/\($/, '()');
            if (!/random/.test(what) && !clockMoves(b, at, closer(b, at + m[0].length - 1))) continue;
            add(at, 'random', `${what} in ${s.name}'s update${g === u ? '' : ' (a function it calls)'}: update depends only on its params and the time, so seeking and a shared room's jumps show the same picture (a seeded draw at load, or the time it is given)`, u.start, s.at, g.start);
          }
        }
      }
    }
  }
  for (const h of hooksOf(b)) frames.push([h, 'a draw hook', -1]);
  for (const n of FRAME_HOOKS) { const f = fnNamed(b, n, 0, b.length, true); if (f) frames.push([f, `${n}()`, -1]); }
  const done = new Set();
  for (const [f, where, setAt] of frames) {
    if (done.has(f.start)) continue;
    done.add(f.start);
    const ats = [f.start, ...(setAt >= 0 ? [setAt] : [])];
    for (const [at, what] of allocs(b, f)) add(at, 'alloc', `${what} in ${where}, every frame: an allocation a frame comes back as a garbage collection (5 to 6 missed frames about every 40 s); make it once and reuse it`, ...ats);
    const ok = always(b, f);
    for (const m of b.slice(f.start, f.end).matchAll(/\.\s*traverse\s*\(/g)) {
      const at = f.start + m.index;
      if (ok(at)) add(at, 'traverse', `traverse() in ${where}, every frame: a walk of every object each frame; keep the objects you change in a list at load`, ...ats);
    }
  }
  // timers, against the dispose() of the program that runs
  if (whole !== own && (!WHOLE || WHOLE.text !== whole)) { const W = strip(whole); WHOLE = { text: whole, bare: W.bare, dispose: disposeText(W.bare) }; }
  const wb = whole === own ? b : WHOLE.bare;
  for (const [at, msg] of timers(code, b, whole === own ? disposeText(b) : WHOLE.dispose, wb)) add(at, 'timer', msg);
  // the panel signatures' first part
  for (const n of SIGS) {
    const f = fnNamed(b, n, 0, b.length, true);
    if (!f) continue;
    const body = code.slice(f.start, f.end), cut = body.indexOf('\\u0001'), first = cut < 0 ? b.slice(f.start, f.end) : b.slice(f.start, f.start + cut);
    for (const m of first.matchAll(CLOCK)) add(f.start + m.index, 'sig', `${n}() reads the clock (${m[0].replace(/\s+/g, '').replace(/\($/, '()')}) before '\\u0001': the first part of a panel's signature repaints and sends the whole card each time it changes; put a live number after '\\u0001' (a band or a patch, at most once a second)`, f.start);
  }
  // one a line and kind: the first's message, with how many more
  const by = new Map();
  for (const f of found.sort((x, y) => x.line - y.line || x.at - y.at)) {
    const k = f.line + ' ' + f.kind;
    if (by.has(k)) by.get(k).n++; else by.set(k, { ...f, n: 1 });
  }
  return [...by.values()].map(({ line, kind, msg, n }) => ({ line, kind, msg: n > 1 ? `${msg} (and ${n - 1} more on this line)` : msg }));
}
