// A story second typed into a story's code, where a mark of its script belongs (tools/story/README.md, "Marks"): the script moves with its words, a typed second
// stays behind, and nothing says so until somebody looks. Read off the story's own files (sets/*.js, engine/*.js), nothing run; node tools/story/score.mjs asks it,
// and its --check refuses what it finds.
//   typed(src, end)   [{ file, line, second, text }]: what is certain to be a story second, and nothing else:
//     a number given to the way itself: TRIP.pose(175), TRIP.rawAt(175), and a list of them, [130.9, 131.2].map(t => { TRIP.pose(t); .. })
//     a number the way's clock is held against: S.trip_at > 290, or a name that was given S.trip_at in the same block, const at = S.trip_at || 0 (or ?? 0), const { trip_at } = S:
//       at > 290, at - .5 > 290, at - 280, and an eased step or a window of two seconds beside it, sm(103, 104.6, at), smooth(at, 103, 105), K.win(at, 103, 110)
//     the moment a view of explore mode borrows: { at: 175, .. } in engine/e4_explore.js
//   astray(src, L)    [{ file, line, text, second, mark, said }]: moments a set takes from a mark, MARK.graft - 15, that fall while another line is being
//     said (L: the script laid out). No fault: they keep to their mark. But make that other line longer and they do not go with it (score.mjs --times lists them)
// Not found: a second under a name of its own (const T0 = 175; S.trip_at - T0), a list of moments (muscle's heartbeats; [[100, 1], [200, 2]]), one held against a set's own
// time (update(S, t): t > 290: that clock may be any set's), an offset too large for a length written with the way (at + 40 is a moment only to its maker), a second in
// exponent form (1.2e2), a story whose sets are told no clock. Numbers up to 4 are lengths, not
// moments, and nothing after the story's end is one (999: for ever). A line that says "no story second" in a comment is left out, with its why.
import fs from 'node:fs';
import path from 'node:path';
import { strip } from '../packages/lint.mjs';

const N = '(\\d+\\.?\\d*|\\.\\d+)(?![\\w.])', OR0 = '(?:\\s*(?:\\|\\||\\?\\?)\\s*0\\s*\\)?)?', CLOCK = `(?:\\(\\s*)?S\\.trip_at${OR0}`;
// what a clock (its name, or S.trip_at itself) is held against
// (clock and two rising seconds beside it, a step's or a window's: smooth(at, 103, 105); of a call with other arguments nothing is said)
const against = c => [new RegExp(`(?<![\\w$.])${c}\\s*[-+]\\s*(?:\\d+\\.?\\d*|\\.\\d+)\\s*[<>]=?\\s*${N}`, 'g'), new RegExp(`[\\w$]\\(\\s*${c}\\s*,\\s*${N}\\s*,\\s*(?:\\d+\\.?\\d*|\\.\\d+)\\s*[,)]`, 'g'), new RegExp(`[\\w$]\\(\\s*${c}\\s*,\\s*(?:\\d+\\.?\\d*|\\.\\d+)\\s*,\\s*${N}\\s*[,)]`, 'g'), new RegExp(`(?<![\\w$.])${c}\\s*(?:[<>]=?|-)\\s*${N}`, 'g'), new RegExp(`(?<![\\w$.])${N}\\s*(?:[<>]=?|-)\\s*${c}(?![\\w$])`, 'g'), new RegExp(`\\(\\s*${N}\\s*,\\s*\\d+\\.?\\d*\\s*,\\s*${c}\\s*[,)]`, 'g'), new RegExp(`\\(\\s*\\d+\\.?\\d*\\s*,\\s*${N}\\s*,\\s*${c}\\s*[,)]`, 'g')];
export function typedIn(text, end, explore = false) {
  const { bare } = strip(text), lines = text.split('\n'), found = new Map(), put = (i, s) => { const x = +s; if (x > 4 && x <= end) found.set(i, x); };
  const all = (re, a = 0, b = bare.length) => { const part = bare.slice(a, b); for (const m of part.matchAll(re)) put(a + m.index + m[0].lastIndexOf(m[1]), m[1]); };
  all(new RegExp(`\\bTRIP\\.(?:pose|rawAt)\\(\\s*${N}`, 'g')); for (const re of against(CLOCK)) all(re);
  for (const m of bare.matchAll(/\[([\d., ]+)\]\.(?:map|forEach|some)\(\(?(\w+)\)?\s*=>\s*\{?\s*(?:return\s+)?TRIP\.(?:pose|rawAt)\(\2\)/g)) put(m.index + 1, Math.max(...m[1].split(',').map(Number).filter(x => x <= end)));
  if (explore) all(new RegExp(`[{,]\\s*at:\\s*${N}\\s*[,}]`, 'g'));
  // a name that holds the clock, as far as its block goes
  const NAMED = [/(?<![\w$.])([A-Za-z_$][\w$]*)\s*=\s*S\.trip_at(?:\s*(?:\|\||\?\?)\s*0)?\s*[,;)]/g, /\{[^{}]*?(?<![\w$.])trip_at\s*(?::\s*([A-Za-z_$][\w$]*)\s*)?(?:=\s*0\s*)?(?:,[^{}]*)?\}\s*=\s*S\s*[,;)]/g];
  for (const m of NAMED.flatMap(re => [...bare.matchAll(re)]).map(m => Object.assign(m, { 1: m[1] || 'trip_at' }))) {
    let i = m.index + m[0].length - 1, d = 0; for (; i < bare.length; i++) { const c = bare[i]; if (c === '{') d++; else if (c === '}' && --d < 0) break; }
    for (const re of against(m[1].replace(/\$/g, '\\$'))) all(re, m.index + m[0].length - 1, i);
  }
  return [...found].sort((a, b) => a[0] - b[0]).map(([i, second]) => { const line = text.slice(0, i).split('\n').length; return { line, second, text: text.slice(Math.max(0, i - 40), i + 30).split('\n').join(' ').trim() }; }).filter(x => !/no story second/.test(lines[x.line - 1]));
}
export function typed(src, end) {
  return ['sets', 'engine'].flatMap(d => { const D = path.join(src, d); return fs.existsSync(D) ? fs.readdirSync(D).filter(f => f.endsWith('.js') && f !== 'way.js' && fs.statSync(path.join(D, f)).size < 6e5).flatMap(f => typedIn(fs.readFileSync(path.join(D, f), 'utf8'), end, f === 'e4_explore.js').map(x => ({ file: `${d}/${f}`, ...x }))) : []; });
}
export function astray(src, L, RATE = 1.1) {
  const said = L.lines.filter(l => l.say), at = t => said.reduce((k, l, i) => (l.t <= t + 1e-9 ? i : k), -1), out = [];
  for (const d of ['sets', 'engine']) { const D = path.join(src, d); if (fs.existsSync(D)) for (const f of fs.readdirSync(D)) {
    if (!f.endsWith('.js') || f === 'way.js' || fs.statSync(path.join(D, f)).size > 6e5) continue;
    const text = strip(fs.readFileSync(path.join(D, f), 'utf8')).bare;
    for (const m of text.matchAll(/\b(MARK|STOPS)\.(\w+)\s*([-+])\s*(\d+\.?\d*|\.\d+)(?![\w.])/g)) {
      const t0 = (m[1] === 'MARK' ? L.marks : L.stops)[m[2]], t = t0 + (m[3] === '-' ? -m[4] : +m[4]), a = at(t0), b = at(t); if (!(t0 >= 0) || a === b || b < 0) continue;
      const n = said[b], into = t - n.t; if (into < 1 || into > n.len / RATE) continue;   // (its first second, and the silence behind it, are where one line hands over to the next)
      const x = { file: `${d}/${f}`, line: text.slice(0, m.index).split('\n').length, text: m[0].replace(/\s/g, ''), second: Math.round(100 * t) / 100, mark: a < 0 ? 'the beginning' : said[a].name, said: n.name, into: Math.round(100 * into) / 100 };
      if (!out.some(y => y.file === x.file && y.text === x.text)) out.push(x);
    }
  } }
  return out;
}
