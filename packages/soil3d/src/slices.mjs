// A set's build in small pieces (src/SPEC.md, "The opening"). A set is made by one long function, SETS.<name> = function (K) { ... }: 20 to
// 200 ms in one go on a Quest 3, and the loading card stands still that long. The build writes each as a generator that stops, where its
// turn is over (late(), engine/e1_head.js), between two statements of the function's own and at the head of a loop's round: the sources
// stay as they are, and so do the tools' sets (build.mjs --sets), which build in one go. What a function called in there does is still one
// piece, but for a forEach's, the helpers' in HELP, and what is marked: /*cut*/ before a function (/*cut*/ function f(a) { .. }, or
// f = /*cut*/ (a) => { .. }) has the build cut that as well, wherever a cut function calls it by its name (f(..), or o.f(..)) and not from inside
// another arrow; /*cut*/ before a call says the same of a function that came as an argument. Whatever takes over a few ms wants the mark.
// Each loop of the set's own becomes a small generator in its place: a browser compiles a loop with all of the function round it, and throws that away
// where the loop ends, which held the page up for 30 to 47 ms at a time (a processor six times slowed) in the functions of a thousand lines.
//   slices(text, { mark })   the text of a sets file, its SETS.<name> functions cut; mark(at): a number to name each place by (measuring)
import { tokens } from '../../../tools/engine/slim.mjs';
// the helpers the sets share that take long (each marked /*cut*/ where it is written: sets/forms.js, sets/ground.js; FX.threads is the film layer's, written in turns there: tools/engine/e1_head.js, fxMakers)
const HELP = { FX: ['threads'], FORM: ['join', 'grid', 'tube', 'stone', 'normals', 'order'], EARTH: ['sand'] }, CUT = '/*cut*/';
// what the cuts call (engine/e1_head.js): a set that has a thing of its own by one of these names would be cut with that
const OURS = ['late', 'late8', 'inTurn', 'bitsOf'];
export function slices(text, { mark } = {}) {
  const all = tokens(text), T = all.filter(t => t.k !== 'c'), marked = new Set(all.filter((t, i) => i && all[i - 1].k === 'c' && all[i - 1].v === CUT)), puts = [], is = (i, v) => T[i] && T[i].v === v && T[i].k !== 'str' && !T[i].prop, put = (at, s, to = at) => puts.push([at, s, to]), swap = (i, j, s) => put(T[i].at, s, end(j)), end = i => T[i].at + T[i].v.length;
  // the token after the group that opens at i
  const over = i => { let d = 0; for (; i < T.length; i++) { d += deep(i); if (d === 0) return i + 1; } throw new Error('slices: a bracket that is not closed'); };
  const deep = i => { const t = T[i]; if (t.k === 'tpl') return (t.first ? 1 : 0) - (t.last ? 1 : 0); return t.k !== 'p' ? 0 : '([{'.includes(t.v) ? 1 : ')]}'.includes(t.v) ? -1 : 0; };
  { let open = []; for (const t of T) if (t.k === 'tpl') { if (!open.length || open[open.length - 1] !== t.from) { t.first = true; if (!t.last) open.push(t.from); } else if (t.last) open.pop(); } }   // (which pieces begin a template string)
  const cut = (at, loop) => put(at, `if(${loop > 1 ? 'late8' : 'late'}(${mark ? mark(at) : ''}))yield;`);
  // a statement from token i on, loop loops deep: the token after it. what: 'decl' where nothing is gained by a cut after it
  let kind = '', own = false;   // (own: in a set's function itself, not in a marked one)
  function stmt(i, loop) {
    kind = '';
    if (own && !loop && (is(i, 'for') || is(i, 'while')) && !is(over(i + 1), ';')) { put(T[i].at, 'yield*(function*(){'); const e = turns(i, loop); put(end(e - 1), '})();'); kind = ''; return e; }
    return turns(i, loop);
  }
  function turns(i, loop) {
    if (is(i, '{')) { const j = list(i + 1, loop); return j + 1; }
    if (is(i, 'function') || is(i, 'async') || is(i, 'class')) { while (!is(i, '{')) i = is(i, '(') ? over(i) : i + 1; kind = 'decl'; return over(i); }
    if (is(i, 'if')) { i = stmt(over(i + 1), loop); if (is(i, 'else')) i = stmt(i + 1, loop); kind = ''; return i; }
    if (is(i, 'for') || is(i, 'while')) {
      const j = over(i + 1);
      if (is(j, '{')) { cut(end(j), loop + 1); const e = list(j + 1, loop + 1); kind = ''; return e + 1; }
      if (is(j, ';')) { kind = ''; return j + 1; }
      put(T[j].at, '{'); cut(T[j].at, loop + 1); const e = stmt(j, loop + 1); put(end(e - 1), '}'); kind = ''; return e;
    }
    if (is(i, 'do')) { i = stmt(i + 1, loop + 1); i = over(i + 1); kind = ''; return is(i, ';') ? i + 1 : i; }
    if (is(i, 'switch')) { kind = ''; return over(over(i + 1)); }
    if (is(i, 'try')) { i = over(i + 1); if (is(i, 'catch')) { i++; if (is(i, '(')) i = over(i); i = over(i); } if (is(i, 'finally')) i = over(i + 1); kind = ''; return i; }
    if (own && loop && is(i, 'return')) throw new Error('slices: a set that returns from inside a loop');
    const word = is(i, 'const') || is(i, 'let') ? T[i].v : '', out = ['return', 'throw', 'break', 'continue'].some(v => is(i, v)), from = i, arrow = []; let d = 0;
    for (; i < T.length; i++) {
      if (!d && is(i, ';')) { kind = out ? 'decl' : ''; return i + 1; } if (!d && is(i, '}')) { kind = 'decl'; return i; }
      while (arrow.length && d === arrow[arrow.length - 1] && [',', ')', ']', '}'].some(v => is(i, v))) arrow.pop();
      if (word && !d && !arrow.length && OURS.some(v => is(i, v)) && (i === from + 1 || is(i - 1, ','))) throw new Error(`slices: a set's own ${T[i].v} hides the load's (engine/e1_head.js): it wants another name`);
      if (is(i, '=>')) { if (is(i + 1, '{')) { i = over(i + 1) - 1; continue; } arrow.push(d); continue; }
      if (is(i, 'function')) { while (!is(i, '{')) i = is(i, '(') ? over(i) : i + 1; i = over(i) - 1; continue; }
      if (!arrow.length) {
        // FX.floor( .. ), FORM.join( .. ), a marked function's f( .. ) or o.f( .. ): gone through where it stands
        const call = T[i].k !== 'id' || T[i].prop ? 0 : is(i + 1, '(') && (NAMES.has(T[i].v) || marked.has(T[i])) ? i : is(i + 1, '.') && T[i + 2] && is(i + 3, '(') && (NAMES.has(T[i + 2].v) || (HELP[T[i].v] || []).includes(T[i + 2].v)) ? i + 2 : 0;
        if (call) { put(T[i].at, '(yield*bitsOf('); put(end(call), ')'); put(end(over(call + 1) - 1), ')'); }
        // new THREE.Mesh(a geometry, a material): between the two
        if (is(i, 'new') && is(i + 1, 'THREE') && T[i + 3] && T[i + 3].v === 'Mesh' && is(i + 4, '(')) { const e = over(i + 4) - 1; for (let j = i + 5, q = 0; j < e; j++) { if (!q && is(j, ',')) { put(end(j), '(late()?(yield):0,'); put(T[e].at, ')'); break; } q += deep(j); } }
        // (() => { ... })(), worked out here and now: a generator of its own, gone through where it stands
        if (is(i, '(') && is(i + 1, '(') && is(i + 2, ')') && is(i + 3, '=>') && is(i + 4, '{')) {
          const b = over(i + 4); if (is(b, ')') && is(b + 1, '(') && is(b + 2, ')')) { swap(i, i + 3, '(yield*(function*()'); list(i + 5, loop); put(end(b + 2), ')'); i = b + 2; continue; }
        }
        // <list>.forEach((a, i) => ...); a statement of its own: the list gone through in turns (inTurn, engine/e1_head.js)
        if (!d && !word && !out && T[i].v === 'forEach' && T[i].prop && is(i + 1, '(') && is(over(i + 1), ';')) {
          const e = over(i + 1) - 1, one = !is(i + 2, '('), a = i + 2, b = one ? a + 1 : over(a);
          if (is(b, '=>')) {
            put(T[from].at, 'yield*inTurn('); swap(i - 1, i + 1, ','); put(T[a].at, one ? 'function*(' : 'function*'); if (one) put(end(a), ')'); swap(b, b, '');
            if (is(b + 1, '{') && over(b + 1) === e) list(b + 2, loop + 1); else { put(T[b + 1].at, '{'); put(T[e].at, '}'); }
            kind = 'decl'; return e + 2;
          }
        }
      }
      if (!d && word && !loop && is(i, ',')) { swap(i, i, ';'); cut(end(i), loop); put(end(i), word + ' '); }
      d += deep(i);
    }
    throw new Error('slices: a statement that does not end');
  }
  const list = (i, loop) => { while (!is(i, '}')) { if (is(i, ';')) { i++; continue; } i = stmt(i, loop); if (!loop && kind !== 'decl' && !is(i, '}')) cut(end(i - 1), 0); } return i; };
  // the marked functions: each a generator, and called in one go where no cut function calls it (inSlices)
  const NAMES = new Set(), body = [];
  T.forEach((t, i) => {
    if (!marked.has(t)) return;
    if (is(i, 'function')) { const b = over(i + 2); NAMES.add(T[i + 1].v); body.push([b, () => { swap(i, i + 1, `const ${T[i + 1].v}=inSlices(function*`); }, ');']); return; }
    if (!is(i, '(')) return; const b = over(i); if (!is(b, '=>') || !is(b + 1, '{')) throw new Error('slices: marked /*cut*/, and neither a function nor (..) => { .. } nor a call: ' + T[i - 2].v);
    if (is(i - 1, '=')) NAMES.add(T[i - 2].v); body.push([b + 1, () => { put(T[i].at, 'inSlices(function*'); swap(b, b, ''); }, ')']);
  });
  for (const [b, head, foot] of body) { head(); const e = list(b + 1, 0); put(end(e), foot); }
  for (let i = 0, d = 0; i < T.length; i++) {
    if (!d && is(i, 'SETS') && is(i + 1, '.') && T[i + 2] && is(i + 3, '=') && is(i + 4, 'function') && is(i + 5, '(')) {
      const b = over(i + 5); if (!is(b, '{')) throw new Error('slices: a set that is no plain function: ' + T[i + 2].v);
      put(T[i + 4].at, 'inSlices('); put(end(i + 4), '*'); own = true; const e = list(b + 1, 0); own = false; put(end(e), ')'); i = e; continue;
    }
    d += deep(i);
  }
  let o = '', at = 0;
  puts.map((p, n) => [...p, n]).sort((a, b) => a[0] - b[0] || a[3] - b[3]).forEach(([p, s, to]) => { o += text.slice(at, Math.max(at, p)) + s; at = Math.max(at, to); });
  return o + text.slice(at);
}
