// The airports story's own test (no browser): its globe as this story, the pass story and the exposome paste it
// (sets/model.js, from its line 'const NET_B64=' on), run in Node: the counts the story is about (3,214 airports, 18,858
// routes, 25 communities in ten groups), London to New York one route, Ushuaia to Tiksi's shortest path; and the chapters
// and the narration's timing (both in timeline.json since 7 December 2026: its chapters and its narration, which the shared
// part tlNarration makes NARRATION_SYNC and NARRATION_ENDS) as the human recording packages/airports/audio/narration.mp3 has them: every
// chapter's start and end on the recording's clock as the hand-written story had them, to the millisecond (the table
// below was read from that story's main.js before its rewrite on the shared engine, December 2026).
// usage: node packages/airports/src/test-globe.mjs
import fs from 'fs';
import path from 'path';
import vm from 'vm';
import crypto from 'crypto';
import { fileURLToPath } from 'url';
const here = path.dirname(fileURLToPath(import.meta.url));
const bad = [], ok = m => console.log('ok   ' + m), no = m => { bad.push(m); console.log('FAIL ' + m); };
const check = (c, m) => (c ? ok(m) : no(m));

// ---- the globe's network and maths
// (sets/graph.js in place of the line //@@GRAPH@@, as src/build.mjs pastes it)
const src = fs.readFileSync(path.join(here, 'sets/model.js'), 'utf8').replace('//@@GRAPH@@\n', () => fs.readFileSync(path.join(here, 'sets/graph.js'), 'utf8')), at = src.search(/^const NET_B64=/m);
check(at > 0, 'sets/model.js has its line "const NET_B64="');
const THREE = new Proxy({}, { get: () => function () { return {}; } });   // (the scene is never built here)
const body = src.slice(at) + '\nreturn { NET, A, STATS, HOP_DIST, COMM_NAMES, bestPath, connectivity, matches, findAirport, km };';
const M = vm.runInNewContext(`(function (HOST) {\n${body}\n})`, { THREE, Math, console, Float32Array, Int32Array, Int16Array, Float64Array, Uint8Array,
  Uint16Array, Uint32Array, Map, Set, Array, Object, JSON, Number, String, TextDecoder, atob: s => Buffer.from(s, 'base64').toString('binary'), document: {},
  getComputedStyle: () => ({}) })({});
const { NET } = M;
check(NET.N === 3214, `3,214 airports (${NET.N})`);
check(NET.E === 18858, `18,858 routes (${NET.E})`);
check(M.COMM_NAMES.length === 10 && M.STATS.nComm === 25, `25 communities, shown as 9 and the smaller clusters (${M.STATS.nComm})`);
const lhr = M.A('LHR'), jfk = M.A('JFK');
check(Array.from(NET.adj.slice(NET.adjS[lhr], NET.adjS[lhr + 1])).includes(jfk), 'London Heathrow to New York JFK is one route');
const r = M.bestPath(M.A('USH'), M.A('IKS'));
check(r && r.path.length > 2, `Ushuaia to Tiksi: ${r ? r.path.length - 1 : 'no'} flights (${r ? r.path.map(i => NET.code[i]).join(' ') : ''})`);
check(M.findAirport('amsterdam') === M.A('AMS'), 'the search finds Amsterdam by its city');
check(Math.abs(M.connectivity(new Uint8Array(NET.N)).pairs - 1) < 0.05, 'nearly every pair of airports connected with none closed');

// ---- the chapters and the narration's timing: [key, story start, story end, start and end on the recording's clock]
// (the timeline as data: CH is tlChapters(), NARRATION_SYNC and NARRATION_ENDS its narration's sync and ends, tlNarration)
const TL = JSON.parse(fs.readFileSync(path.join(here, 'timeline.json'), 'utf8')), ch = TL.chapters;
const sync = TL.narration.sync, ends = TL.narration.ends;
const narrT = o => { for (let i = 1; i < sync.length; i++) if (o <= sync[i][1]) { const [n0, o0] = sync[i - 1], [n1, o1] = sync[i]; return n0 + (n1 - n0) * (o - o0) / (o1 - o0); } return sync[sync.length - 1][0] + (o - sync[sync.length - 1][1]); };
const OLD = [['title', 0, 11, 0, 16.8], ['nodes', 11, 26, 16.8, 38.8], ['edges', 26, 48, 38.8, 61.8], ['degree', 48, 68, 61.8, 77.8],
  ['hubs', 68, 86, 77.8, 104.8], ['paths', 86, 116, 104.8, 137.8], ['betweenness', 116, 142, 137.8, 166.8], ['communities', 142, 166, 166.8, 179.8],
  ['robustness', 166, 202, 179.8, 217.5405], ['outro', 202, 216, 217.5405, 231.4]];
check(JSON.stringify(ch.map(c => [c.key, c.a, c.b])) === JSON.stringify(OLD.map(w => w.slice(0, 3))), 'the ten chapters, their keys and story times');
console.log('     chapter       old start  new start   old end    new end');
let off = 0;
for (const [k, a, b, na, nb] of OLD) {
  const sa = narrT(a), sb = narrT(b), d = Math.max(Math.abs(sa - na), Math.abs(sb - nb));
  if (d > 0.0005) off++;
  console.log(`     ${k.padEnd(12)} ${na.toFixed(3).padStart(9)} ${sa.toFixed(3).padStart(10)} ${nb.toFixed(3).padStart(9)} ${sb.toFixed(3).padStart(10)}${d > 0.0005 ? '  OFF' : ''}`);
}
check(!off, `each chapter starts and ends on the recording's clock where it did (${off ? off + ' off' : 'all within 1 ms'})`);
check(sync.length === 38 && sync[sync.length - 1][0] === 231.4 && sync[sync.length - 1][1] === 216, `NARRATION_SYNC: 38 pairs, ending at 231.4 s (${sync.length})`);
check(ends.robustness === 219.3 && ends.title === 17.15 && Object.keys(ends).length === 8, 'NARRATION_ENDS: each chapter\'s words end where they did');
// the tables pinned to the hand-written story's (git show e50d903:packages/airports/main.js): a hash of each, as JSON
const pin = x => crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex').slice(0, 16);
check(pin(sync) === '6ac47ad89df4eaa2' && pin(ends) === 'd878674bf90c73e9' && pin(ch.map(c => [c.key, c.name, c.a, c.b])) === 'e081088fac8ad894', 'NARRATION_SYNC, NARRATION_ENDS and CH entry for entry as in the hand-written story (e50d903)');

// ---- the built file holds the globe as it is, and the narration's timing as the file has it
const main = fs.readFileSync(path.join(here, '../main.js'), 'utf8');
check(main.includes(src.slice(at).trimEnd()), 'main.js holds sets/model.js unchanged (node packages/airports/src/build.mjs if not)');
const pasted = JSON.parse(/^const TIMELINE = (\{.*\});$/m.exec(main)[1]);
check(JSON.stringify(pasted.narration) === JSON.stringify({ sync, ends }) && /^\/\/#use tlNarration$/m.test(main) && !/const NARRATION_SYNC = /.test(main),
  'main.js holds the narration\'s timing in TIMELINE and takes tlNarration, no table of its own (node packages/airports/src/build.mjs if not)');
console.log(bad.length ? `${bad.length} failed` : 'all passed');
process.exit(bad.length ? 1 : 0);
