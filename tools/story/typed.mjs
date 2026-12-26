// A story second typed into a story's code, where a mark of its script belongs (tools/story/README.md, "Marks"): the script moves with its words, a typed second
// stays behind, and nothing says so until somebody looks. Read off the story's own files (sets/*.js, engine/*.js), nothing run; node tools/story/score.mjs asks it,
// and its --check refuses what it finds.
//   typed(src, end)   [{ file, line, second, text }]: what is certain to be a story second, and nothing else:
//     a number given to the way itself: TRIP.pose(175), TRIP.rawAt(175), and a list of them, [130.9, 131.2].map(t => { TRIP.pose(t); .. })
//     a number the way's clock is held against: S.trip_at > 290, or a name that was given S.trip_at in the same block (at > 290, at - 280, sm(103, 104.6, at))
//     the moment a view of explore mode borrows: { at: 175, .. } in engine/e4_explore.js
// Not found: a list of moments under a name of its own (muscle's heartbeats), a second in a story whose sets are told no clock. Numbers up to 4 are lengths, not
// moments, and nothing after the story's end is one (999: for ever). A line that says "no story second" in a comment is left out, with its why.
import fs from 'node:fs';
import path from 'node:path';
import { strip } from '../packages/lint.mjs';

const N = '(\\d+\\.?\\d*|\\.\\d+)(?![\\w.])', CLOCK = '(?:\\(\\s*)?S\\.trip_at(?:\\s*\\|\\|\\s*0\\s*\\)?)?';
// what a clock (its name, or S.trip_at itself) is held against
const against = c => [new RegExp(`(?<![\\w$.])${c}\\s*(?:[<>]=?|-)\\s*${N}`, 'g'), new RegExp(`(?<![\\w$.])${N}\\s*(?:[<>]=?|-)\\s*${c}(?![\\w$])`, 'g'), new RegExp(`\\(\\s*${N}\\s*,\\s*\\d+\\.?\\d*\\s*,\\s*${c}\\s*[,)]`, 'g'), new RegExp(`\\(\\s*\\d+\\.?\\d*\\s*,\\s*${N}\\s*,\\s*${c}\\s*[,)]`, 'g')];
export function typedIn(text, end, explore = false) {
  const { bare } = strip(text), lines = text.split('\n'), found = new Map(), put = (i, s) => { const x = +s; if (x > 4 && x <= end) found.set(i, x); };
  const all = (re, a = 0, b = bare.length) => { const part = bare.slice(a, b); for (const m of part.matchAll(re)) put(a + m.index + m[0].lastIndexOf(m[1]), m[1]); };
  all(new RegExp(`\\bTRIP\\.(?:pose|rawAt)\\(\\s*${N}`, 'g')); for (const re of against(CLOCK)) all(re);
  for (const m of bare.matchAll(/\[([\d., ]+)\]\.(?:map|forEach|some)\(\(?(\w+)\)?\s*=>\s*\{?\s*(?:return\s+)?TRIP\.(?:pose|rawAt)\(\2\)/g)) put(m.index + 1, Math.max(...m[1].split(',').map(Number).filter(x => x <= end)));
  if (explore) all(new RegExp(`[{,]\\s*at:\\s*${N}\\s*[,}]`, 'g'));
  // a name that holds the clock, as far as its block goes
  for (const m of bare.matchAll(/(?<![\w$.])([A-Za-z_$][\w$]*)\s*=\s*S\.trip_at(?:\s*\|\|\s*0)?\s*[,;)]/g)) {
    let i = m.index + m[0].length - 1, d = 0; for (; i < bare.length; i++) { const c = bare[i]; if (c === '{') d++; else if (c === '}' && --d < 0) break; }
    for (const re of against(m[1].replace(/\$/g, '\\$'))) all(re, m.index + m[0].length - 1, i);
  }
  return [...found].sort((a, b) => a[0] - b[0]).map(([i, second]) => { const line = text.slice(0, i).split('\n').length; return { line, second, text: text.slice(Math.max(0, i - 40), i + 30).split('\n').join(' ').trim() }; }).filter(x => !/no story second/.test(lines[x.line - 1]));
}
export function typed(src, end) {
  return ['sets', 'engine'].flatMap(d => { const D = path.join(src, d); return fs.existsSync(D) ? fs.readdirSync(D).filter(f => f.endsWith('.js') && f !== 'way.js' && fs.statSync(path.join(D, f)).size < 6e5).flatMap(f => typedIn(fs.readFileSync(path.join(D, f), 'utf8'), end, f === 'e4_explore.js').map(x => ({ file: `${d}/${f}`, ...x }))) : []; });
}
