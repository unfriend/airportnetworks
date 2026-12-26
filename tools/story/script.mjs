// The script of a story, packages/<key>/src/script.mjs, read and laid out in time: the inside of node tools/story/score.mjs, without files,
// voice or browser, so that tools/story/test-score.mjs can hold it. The script field by field: tools/story/README.md, "The script".
//   read(S)          { chapters: [{ key, name, lines: [{ name, panel, say, pause, at }], on }], bad: [sentences] }
//   lay(S, V)        everything in time: { chapters, start, ev, way, tempo, stops, marks, lines, end, bad, told }; V: the voice's lengths (length)
//   printScript(S)   a script as text (--import)
export const RATE = 1.1;    // a second of the story lasts so long in the recording at least (tools/voice/narrate.mjs, SLOW)
export const VOICE = .3;    // and the voice begins so long after its line comes in (LEAD there), in the recording
// The rhythm where a script says no other, in story seconds: before a chapter's first spoken line; between two; after its last; a silent line after what it
// follows; how long before the voice's place the panel's line comes in; a chapter's length is rounded up to this.
// (after: the voice's .3 s and the .5 s narrate.mjs leaves after a line are .73 of the story's: less, and the picture would be slowed down there)
export const PACE = { lead: 1.4, after: .75, tail: 1.95, silent: .3, early: 0, round: .5 };
export const r2 = x => Math.round(100 * x) / 100;
const num = x => typeof x === 'number' && Number.isFinite(x), obj = x => !!x && typeof x === 'object' && !Array.isArray(x), str = x => typeof x === 'string';
export const plain = s => s.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
export const sentences = s => plain(s).split(/(?<=[.?!…])\s+/).filter(Boolean);

// ---- what may stand on a line: [when, kind, ...]. Each kind: what is written after it, and what it becomes
// (g: the ground it stands on: at(when) seconds in the script's own clock, long(x, t) a length in story seconds, put(event), S, name)
const place = p => { const i = str(p) ? p.indexOf('.') : -1; return i < 0 ? [p] : [p.slice(0, i), p.slice(i + 1)]; };
const more = x => (str(x) ? { note: x } : obj(x) ? x : {});
export const KINDS = {
  move: { is: 'param, how long, to, ({ from } or a note)', ok: a => str(a[0]) && (num(a[1]) || str(a[1])) && (num(a[2]) || str(a[2])), do: (g, t, [on, long, to, x]) => g.put({ t, on, what: 'ramp', dur: Math.max(.05, g.long(long, t)), from: more(x).from, to, note: more(x).note }) },
  jump: { is: 'param, to, (a note)', ok: a => str(a[0]) && (num(a[1]) || str(a[1])), do: (g, t, [on, to, x]) => g.put({ t, on, what: 'jump', from: more(x).from, to, note: more(x).note }) },
  key: { is: 'param, value, (a note)', ok: a => str(a[0]) && (num(a[1]) || str(a[1])), do: (g, t, [on, v, x]) => g.put({ t, on, what: 'key', v, note: more(x).note }) },
  view: { is: '\'set.view\', ({ spin, ease, nudge } or a note)', ok: a => str(a[0]) && (a[1] === undefined || obj(a[1]) || str(a[1])), do: (g, t, [p, x]) => { const [set, view] = place(p); g.put({ t, on: 'camera', what: 'cam', set, view, ...more(x) }); } },
  show: { is: 'set, how long, (a note)', ok: a => str(a[0]), do: (g, t, [on, long, x]) => g.put({ t, on, what: 'show', dur: long === undefined ? undefined : g.long(long, t), note: more(x).note }) },
  hide: { is: 'set, how long, (a note)', ok: a => str(a[0]), do: (g, t, [on, long, x]) => g.put({ t, on, what: 'hide', dur: long === undefined ? undefined : g.long(long, t), note: more(x).note }) },
  sound: { is: 'name, (\'set.place\'), ({ gain, dur, pitch ... }), (a note)', ok: a => str(a[0]), do: (g, t, a) => {
    const [set, at] = place(str(a[1]) && (/\./.test(a[1]) || !a[1] || a.length > 2 && obj(a[2])) ? a[1] : g.S.sound || ''), opt = a.find(obj), rest = a.slice(1).filter(str), note = rest.find(x => x !== '' && x !== [set, at].filter(Boolean).join('.'));
    g.put({ t, on: 'sound', what: 'cue', name: a[0], set: set || undefined, at, opt, note });
  } },
  label: { is: '\'set.place\', how long, its words, (a class)', ok: a => str(a[0]) && a[1] !== undefined && str(a[2]), do: (g, t, [p, long, html, cls]) => { const [set, at] = place(p); g.put({ t, on: 'labels', what: 'label', set, at, html, dur: g.long(long, t), cls }); } },
  line: { is: '(a panel line of this chapter, or chapter.line), (how long)', ok: a => a[0] === undefined || str(a[0]), do: (g, t, [n, long]) => g.line(n || g.name, t, long) },
  way: { is: 'what is looked at, how wide, the turn', ok: a => str(a[0]) && num(a[1]) && a[1] > 0 && str(a[2]), do: (g, t, a) => g.way(t, a) },
  mark: { is: 'name, (what happens then)', ok: a => str(a[0]) && /^[A-Za-z]\w*$/.test(a[0]), do: (g, t, [n]) => g.name_('marks', n, t) },
  stop: { is: 'name', ok: a => str(a[0]) && /^[A-Za-z]\w*$/.test(a[0]), do: (g, t, [n]) => g.name_('stops', n, t) },
  tempo: { is: 'which words (text.json, pace.<word>), or \'\'', ok: a => str(a[0]), do: (g, t, [n]) => g.tempo(t, n) },
  ev: { is: 'an event as timeline.json has it, without its t', ok: a => obj(a[0]) && str(a[0].what), do: (g, t, [e]) => g.put({ t, ...e }) },
};

// ---- the words of a chapter: a line a panel line, "say" under it what the voice says with it
//   ring = The chaos was a <b>wave</b> all along.          the panel's words (a silent line where no "say" follows)
//     say = And there it is. The chaos was a wave.  [1]    the voice's; [1]: one second more before what comes next
//   credits @ begin+1.2 = Map: Our Own Earth.               a silent line at a moment of its own
//   more = " known genes"                                    in quotes: words that begin or end with a space (the story's code sets a number before them)
export function words(text, where) {
  const lines = [], bad = [];
  for (const raw of String(text || '').split('\n')) {
    const l = raw.trim();
    if (!l || l.startsWith('//')) continue;
    const m = /^([A-Za-z]\w*)(?:\s*@\s*([^=]+?))?\s*=\s*(.*?)(?:\s+\[(\d*\.?\d+)\])?$/.exec(l);
    if (!m) { bad.push(`${where}: "${l.slice(0, 60)}" is no line of words (name = words)`); continue; }
    const [, name, at, w0, p] = m, w = w0.replace(/^"(\s.*|.*\s)"$/, '$1'), pause = p === undefined ? 0 : +p, last = lines[lines.length - 1];
    if (name === 'say') {
      if (!last || last.say) bad.push(`${where}: "say = ${w.slice(0, 40)}" has no panel line of its own above it`);
      else if (!plain(w)) bad.push(`${where}.${last.name}: say without words (leave it out: the line is silent then)`);
      else { if (last.at !== undefined) bad.push(`${where}.${last.name}: a spoken line has no moment of its own (@ ${last.at}); it comes when the one before it has ended`); if (last.pause) bad.push(`${where}.${last.name}: the pause [${last.pause}] belongs behind the voice's words`); last.say = w; last.pause = pause; }
    } else if (/^(begin|end)$/.test(name)) bad.push(`${where}: no line may be called ${name} (the chapter's own)`);
    else {
      if (lines.some(x => x.name === name)) bad.push(`${where}.${name}: two lines of that name`);
      lines.push({ name, panel: w, say: '', pause, at: at === undefined ? undefined : at.trim() });
    }
  }
  // (a spoken line may leave the panel as it is: name = , and its say)
  for (const l of lines) if (!plain(l.panel) && !l.say) bad.push(`${where}.${l.name}: a line without words`);
  return { lines, bad };
}
const OF_S = ['title', 'about', 'clock', 'pace', 'start', 'sound', 'way', 'chapters'], OF_C = ['key', 'name', 'words', 'on', 'lead', 'tail', 'start'], OF_P = ['lead', 'after', 'tail', 'silent', 'early', 'round', 'snap'];
export function read(S) {
  const bad = [], chapters = [], extra = (o, F, where) => { for (const k of Object.keys(o || {})) if (!F.includes(k)) bad.push(`${where}: no field ${k} (there are ${F.join(', ')})`); };
  if (!obj(S) || !Array.isArray(S.chapters) || !S.chapters.length) return { chapters, bad: ['the script gives no chapters (export default { chapters: [ ... ] })'] };
  extra(S, OF_S, 'the script'); extra(S.pace, OF_P, 'pace');
  if (S.clock !== undefined && S.clock !== 'recording' && S.clock !== 'story') bad.push(`clock: ${S.clock} (story, or recording for a script whose seconds are the recording's)`);
  S.chapters.forEach((c, i) => {
    if (!obj(c) || !str(c.key) || !/^[a-z]\w*$/i.test(c.key)) { bad.push(`chapter ${i + 1} has no key`); return; }
    extra(c, OF_C, c.key);
    if (chapters.some(x => x.key === c.key)) bad.push(`${c.key}: two chapters of that key`);
    if (!str(c.name) || !c.name.trim()) bad.push(`${c.key}: no name`);
    const w = words(c.words, c.key); bad.push(...w.bad);
    if (!w.lines.length) bad.push(`${c.key}: no words`);
    for (const k of Object.keys(c.on || {})) {
      if (k !== 'begin' && k !== 'end' && !w.lines.some(l => l.name === k)) bad.push(`${c.key}: on.${k}: no line of that name (there are begin, ${w.lines.map(l => l.name).join(', ')}, end)`);
      if (!Array.isArray(c.on[k])) bad.push(`${c.key}: on.${k} is no list of [when, kind, ...]`);
    }
    chapters.push({ key: c.key, name: c.name, lead: c.lead, tail: c.tail, start: c.start || {}, lines: w.lines, on: c.on || {} });
  });
  return { chapters, bad };
}

// ---- how long the voice takes over a line nobody has measured yet, seconds of the recording: from its letters, sentences and commas (fitted to 132 measured
// lines of three stories, Kokoro's af_heart: off by .4 s as a rule, 1.3 at most)
export const guess = say => { const s = plain(say); return Math.max(.4, r2(.069 * s.replace(/[^\p{L}\p{N}]/gu, '').length + .3 * sentences(s).length + .2 * (s.match(/[,;:]/g) || []).length - .62)); };
// where its sentences begin, from their letters, where only its length is known
const startsOf = (say, len) => { const p = sentences(say).map(s => s.length + 6), n = p.reduce((a, b) => a + b, 0); let c = 0; return p.map(x => { const q = len * c / n; c += x; return r2(q); }).slice(1); };

// ---- everything in time
// V(name, say): { len, starts, measured } of a spoken line; absent: guessed. All seconds are the script's own until the end (clock: 'recording' or the story's)
export function lay(S, V = () => null) {
  const R = read(S), bad = R.bad.slice(), told = [], rec = S.clock === 'recording', P = { ...PACE, ...S.pace }, v2 = x => (rec ? x : x / RATE), out = x => r2(rec ? x / RATE : x), snap = P.snap === false || rec ? x => x : r2;
  const L = { chapters: [], start: { ...(S.way && S.way.param ? { [S.way.param]: 0 } : {}), ...S.start }, ev: [], way: [], tempo: [], stops: {}, marks: {}, lines: [], end: 0, bad, told };
  // (start.rest: 'set': a param the script gives no start begins as its set has it, and nothing is written for it; without, it is written where its first move begins)
  const asSet = L.start.rest === 'set'; delete L.start.rest;
  let a = 0;
  for (const c of R.chapters) {
    let e = 0, more = 0, first = true;
    c.a = a; c.at = {}; c.till = {}; c.sent = {};
    for (const l of c.lines) {
      if (l.at !== undefined) continue;
      if (!l.say) { c.at[l.name] = c.till[l.name] = e + more + P.silent; more += l.pause; continue; }
      const m = V(`${c.key}.${l.name}`, l.say) || { len: guess(l.say), measured: false }, t = snap(e + (first ? (c.lead === undefined ? P.lead : c.lead) : P.after) + more), n = sentences(l.say).length;
      const st = m.starts && m.starts.length === n - 1 ? m.starts : startsOf(l.say, m.len);
      c.at[l.name] = t; c.till[l.name] = e = t + v2(m.len); more = l.pause; first = false;
      c.sent[l.name] = [t, ...st.map(q => t - P.early + v2(VOICE + q))];
      Object.assign(l, { len: m.len, measured: m.measured !== false, sure: n < 2 || st === m.starts });
    }
    c.long = e + more + (c.tail === undefined ? P.tail : c.tail);
    if (P.round && !rec) c.long = Math.ceil(c.long / P.round - 1e-9) * P.round;
    c.long = snap(c.long); a = a + c.long; c.b = a;
    if (!(c.long > 0)) bad.push(`${c.key}: the chapter has no length`);
  }
  const END = a, end = L.end = out(END);
  // a moment, in the script's own clock: a number (seconds into the line it stands on) or "line+1.5", ":3+.2" (this line's third sentence), ">+.3" (its end),
  // "begin+1", "end-1", "chapter.line-2"
  const when = (q, c, name, where) => {
    const M = num(q) ? [null, null, null, null, null, q] : /^\s*(?:(?:([A-Za-z]\w*)\.)?([A-Za-z]\w*))?(?::(\d+))?(>)?\s*([+-]?\s*\d*\.?\d*)\s*$/.exec(String(q));
    if (!M || q === '') { bad.push(`${where}: ${JSON.stringify(q)} is no moment ("line+1.5", ":3+.2", ">+.3", "end-1")`); return NaN; }
    const C = M[1] ? R.chapters.find(x => x.key === M[1]) : c, n = M[2] || name, o = num(M[5]) ? M[5] : M[5] ? +M[5].replace(/\s+/g, '') : 0;
    if (!C) { bad.push(`${where}: "${q}": no chapter ${M[1]}`); return NaN; }
    let b = n === 'begin' ? 0 : n === 'end' ? C.long : M[4] ? C.till[n] : C.at[n];
    if (M[3] && b !== undefined && n !== 'begin' && n !== 'end') {
      const s = C.sent[n] || [], l = C.lines.find(x => x.name === n), k = +M[3];
      if (!s[k - 1]) { bad.push(`${where}: "${q}": ${C.key}.${n} has ${s.length || 'no spoken'} sentence${s.length === 1 ? '' : 's'}`); return NaN; }
      if (!l.sure && k > 1) l.asked = true;
      b = s[k - 1];
    }
    if (b === undefined) { bad.push(`${where}: "${q}": no line ${M[1] ? M[1] + '.' : ''}${n}`); return NaN; }
    if (!Number.isFinite(o)) { bad.push(`${where}: ${JSON.stringify(q)} is no moment`); return NaN; }
    return C.a + (b + o);
  };
  // the silent lines with a moment of their own
  for (const c of R.chapters) for (const l of c.lines) if (l.at !== undefined) { const t = when(/^[\d.]+$/.test(l.at) ? +l.at : l.at, c, 'begin', `${c.key}.${l.name}`); c.at[l.name] = c.till[l.name] = t - c.a; }
  const lane = {}, by = new Set();   // (by: the lines a "line" item brings in, in whatever chapter it stands)
  for (const c of R.chapters) for (const [name, list] of Object.entries(c.on)) for (const it of Array.isArray(list) ? list : []) if (Array.isArray(it) && it[1] === 'line') { const n = str(it[2]) ? it[2] : name; by.add(n.includes('.') ? n : `${c.key}.${n}`); }
  for (const c of R.chapters) {
    const lines = [], items = [];
    L.chapters.push({ key: c.key, name: c.name, a: out(c.a), b: out(c.b) });
    for (const p of Object.keys(c.start)) L.start[p] = c.start[p];
    for (const [name, list] of Object.entries(c.on)) (Array.isArray(list) ? list : []).forEach((it, i) => {
      const where = `${c.key}.${name}, ${Array.isArray(it) ? `[${it.slice(0, 3).map(x => JSON.stringify(x)).join(', ')} ...]` : `item ${i + 1}`}`;
      if (!Array.isArray(it) || it.length < 2) { bad.push(`${where}: no [when, kind, ...]`); return; }
      const [q, kind, ...a] = it, K = Object.prototype.hasOwnProperty.call(KINDS, kind) ? KINDS[kind] : null;
      if (!K) { bad.push(`${where}: no kind ${JSON.stringify(kind)} (there are ${Object.keys(KINDS).join(', ')})`); return; }
      if (!K.ok(a)) { bad.push(`${where}: a ${kind} is [when, '${kind}', ${K.is}]`); return; }
      const T = when(q, c, name, where); if (!Number.isFinite(T)) return;
      if (T < -1e-6 || T > END + 1e-6) { bad.push(`${where}: at ${out(T)} s, ${T < 0 ? 'before the story begins' : `after the story's end (${end} s)`}`); return; }
      const t = out(T), once = (o, n) => { if (o[n] !== undefined) bad.push(`${where}: two of the name ${n}`); };
      K.do({ S, name,
        put: e => items.push({ ...e, where }), long: (x, _) => (num(x) ? r2(rec ? x / RATE : x) : r2((when(x, c, name, where) - T) / (rec ? RATE : 1))),
        line: (n, t, long) => { const [k, l] = n.includes('.') ? n.split('.') : [c.key, n], C = R.chapters.find(x => x.key === k); if (!C || !C.lines.some(x => x.name === l)) { bad.push(`${where}: no line ${n}`); return; } if (!C.lines.find(x => x.name === l).say) C.at[l] = T - C.a; items.push({ t, on: 'panel', what: 'line', line: `${k}.${l}`, dur: long === undefined ? undefined : r2(rec ? long / RATE : long), where }); },
        way: (t, [at, wide, turn]) => { const w = L.way[L.way.length - 1]; if (w && t <= w.t) bad.push(`the way runs back: ${where} at ${t} s, after ${w.where} at ${w.t} s`); L.way.push({ t, at, wide, turn, where, said: `${name === 'begin' ? c.key : `${c.key}.${name}`} ${num(q) ? (q >= 0 ? '+' : '') + q : q}` }); },
        name_: (kind, n, t) => { once(L[kind], n); L[kind][n] = t; }, tempo: (t, n) => L.tempo.push([t, n]) }, t, a);
    });
    // the panel's lines: a spoken one when the voice's place comes (pace.early before it), none in its chapter's first quarter of a second
    for (const l of c.lines) if (!by.has(`${c.key}.${l.name}`)) lines.push({ t: l.say ? r2(Math.max(out(c.a + (c.at[l.name] - P.early)), (rec ? c.a / RATE : c.a) + .25)) : out(c.a + c.at[l.name]), on: 'panel', what: 'line', line: `${c.key}.${l.name}` });
    L.ev.push(...lines, ...items);
  }
  for (const c of R.chapters) for (const l of c.lines) L.lines.push({ name: `${c.key}.${l.name}`, panel: l.panel, say: l.say, t: out(c.a + c.at[l.name]), len: l.len, measured: l.measured, asked: l.asked });
  L.ev.sort((x, y) => x.t - y.t); L.tempo.sort((x, y) => x[0] - y[0]);
  // the param the way itself runs by: story seconds, at an even pace, over the whole story
  if (S.way && S.way.param) { L.ev.splice(L.ev.findIndex(e => e.what !== 'cam' || e.t > 0) >>> 0, 0, { t: 0, on: S.way.param, what: 'ramp', dur: end, from: 0, to: end, note: 'the way itself: story seconds, at an even pace' }); }
  // a param's moves begin where the last one left it
  for (const e of L.ev) if (e.what === 'ramp' || e.what === 'jump' || e.what === 'key') {
    const p = lane[e.on];
    if (e.what !== 'key') { if (e.from === undefined) e.from = p ? p.v : L.start[e.on] || 0; if (L.start[e.on] === undefined && !asSet) L.start[e.on] = e.from; }
    if (p && e.t < p.end - .02) told.push(`${e.where}: ${e.on} begins to move at ${e.t} s, before its last move has ended (${p.end} s, ${p.where})`);
    lane[e.on] = { v: e.what === 'key' ? e.v : e.to, end: r2(e.t + (e.dur || 0)), where: e.where };
  }
  for (const p of Object.keys(S.start || {})) if (p !== 'rest' && !lane[p] && !bad.length) told.push(`start.${p}: nothing in the script moves it`);
  if (!bad.length && !L.ev.some(e => e.what === 'cam' && e.t <= .5)) told.push(`no view when the story begins: it has nowhere to look from. Put [0, 'view', '${S.way ? `${(S.way.param || 'trip').split('_')[0]}.default` : '<set>.<view>'}'] on ${R.chapters[0].key}'s begin`);
  for (const e of L.ev) { delete e.where; for (const k of Object.keys(e)) if (e[k] === undefined) delete e[k]; }
  return L;
}

// ---- a script as text, for --import: S as a script is, its words as lists ({ name, panel, say, pause, at }), an item's own comment in item.says
export const n2 = x => { if (!num(x)) return JSON.stringify(x); const s = Math.abs(x) >= 1e5 && x % 1e4 === 0 ? x.toExponential().replace('e+', 'e') : String(x); return s.replace(/^(-?)0\./, '$1.'); };
const q1 = s => `'${s.replace(/\\/g, '\\\\').replace(/'/g, '\\\'').replace(/\n/g, '\\n')}'`;
export const js = x => (num(x) ? n2(x) : str(x) ? q1(x) : Array.isArray(x) ? `[${x.map(js).join(', ')}]` : obj(x) ? `{ ${Object.entries(x).map(([k, v]) => `${/^[A-Za-z_$][\w$]*$/.test(k) ? k : q1(k)}: ${js(v)}`).join(', ')} }` : String(x));
const tick = s => s.replace(/\\/g, '\\\\').replace(/`/g, '\\`').replace(/\$\{/g, '\\${');
const ends = s => (/^\s|\s$/.test(s) ? `"${s}"` : s);
export function printChapter(c, pad = '    ') {
  const o = [`${pad}key: ${q1(c.key)}, name: ${q1(c.name)}${['lead', 'tail', 'start'].filter(k => c[k] !== undefined).map(k => `, ${k}: ${js(c[k])}`).join('')},`, `${pad}words: \``];
  for (const l of c.lines) {
    const p = l.pause ? `  [${n2(l.pause)}]` : '';
    o.push(`${pad}  ${l.name}${l.at !== undefined ? ` @ ${l.at}` : ''} = ${tick(ends(l.panel))}${l.say ? '' : p}`); if (l.say) o.push(`${pad}    say = ${tick(l.say)}${p}`);
  }
  o.push(`${pad}\`,`, `${pad}on: {`);
  for (const [k, list] of Object.entries(c.on)) if (list.length) o.push(`${pad}  ${k}: [`, ...list.map(i => `${pad}    ${js([...i])},${i.says ? `   // ${i.says}` : ''}`), `${pad}  ],`);
  o.push(`${pad}},`);
  return o.join('\n');
}
// a whole script: head, the comment over it; S.chapters as printChapter takes them
export const printScript = (S, head) => `${head}\nexport default {\n${['clock', 'sound', 'way', 'pace', 'start'].filter(k => S[k] !== undefined && (!obj(S[k]) || Object.keys(S[k]).length)).map(k => `  ${k}: ${js(S[k])},\n`).join('')}  chapters: [\n${S.chapters.map(c => `    {\n${printChapter(c, '      ')}\n    },`).join('\n')}\n  ],\n};\n`;
// its words as the script writes them, for lay()
export const wordsText = lines => lines.map(l => `${l.name}${l.at !== undefined ? ` @ ${l.at}` : ''} = ${ends(l.panel)}${l.say ? `\nsay = ${l.say}` : ''}${l.pause ? `  [${l.pause}]` : ''}`).join('\n');
