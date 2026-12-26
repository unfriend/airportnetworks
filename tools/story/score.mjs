// A story's script (packages/<key>/src/script.mjs: the words, and what moves on each line) turned into what the build reads: src/timeline.json, the story's part
// of src/text.json and, where the script has a way of the view, marks, stops or a tempo, src/sets/way.js. One sentence made longer moves everything after it.
// How a script is written, and which command after which change: tools/story/README.md, "The script".
//   node tools/story/score.mjs <key>              writes them
//   node tools/story/score.mjs <key> --speak      first measures each spoken line that is new or changed with the voice (tools/voice/README.md, Setup)
//   node tools/story/score.mjs <key> --times      when each line and each mark begins, story seconds and the recording's. Writes nothing
//   node tools/story/score.mjs <key> --way        where the view goes too fast, turns too fast or leaps (tools/story/way.mjs). Writes nothing
//   node tools/story/score.mjs [<key>] --check    writes nothing; exit 1 when a file is not what the script says (no key: every story that has a script)
//   node tools/story/score.mjs <key> --import     writes a script from a timeline.json and a text.json made by hand
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import { args } from '../lib/args.mjs';
import { root, storyOf, fail, shown } from './lib.mjs';
import { lay, plain, sentences, r2, RATE } from './script.mjs';
import * as TL from '../engine/timeline.mjs';
import * as TX from '../engine/text.mjs';
import { lineFp, record, changed, offTime, RECORD } from '../voice/words.mjs';
import { sayer } from '../voice/say.mjs';
import { typed, astray } from './typed.mjs';
import { engineFile, hasEngine } from '../engine/groups.mjs';

const { values: A, positionals } = args({ tool: 'tools/story/score.mjs', usage: ['node tools/story/score.mjs <key> [--speak] [--times] [--way]', 'node tools/story/score.mjs [<key>] --check', 'node tools/story/score.mjs <key> --import [--speak] [--out <file>]'],
  about: 'A story\'s script (src/script.mjs) -> src/timeline.json, src/text.json\'s story part, src/sets/way.js.', positionals: '[<key>]',
  flags: {
    speak: { type: 'boolean', help: 'first measures the spoken lines that are new or changed (VOICE_PYTHON, KOKORO_DIR: tools/voice/README.md)' },
    times: { type: 'boolean', help: 'when each line and each mark begins: story seconds, the recording\'s (writes nothing)' },
    way: { type: 'boolean', help: 'where the view goes too fast, turns too fast or leaps (writes nothing)' },
    check: { type: 'boolean', help: 'writes nothing; exit 1 when a file is not what the script says' },
    import: { type: 'boolean', help: 'writes src/script.mjs from an existing timeline.json and text.json' },
    out: { type: 'string', value: '<file>', help: 'with --import: the script goes there instead' },
  } });
const SCRIPT = 'script.mjs', VOICE = 'voice.json', WAY = 'sets/way.js';
if (positionals.length > 1 || (!positionals.length && !A.check)) fail('usage: node tools/story/score.mjs <key>   (--help: every flag)');
// (a file that cannot be read is said in a sentence, with its line)
const json = f => {
  if (!fs.existsSync(f)) return null;
  const t = fs.readFileSync(f, 'utf8');
  try { return JSON.parse(t); } catch (e) { const at = /position (\d+)/.exec(e.message), n = at ? t.slice(0, +at[1]).split('\n').length : /line (\d+)/.test(e.message) ? +/line (\d+)/.exec(e.message)[1] : 0; fail(`${shown(f)}${n ? ':' + n : ''} is not JSON: ${e.message.replace(/ in JSON at.*$/, '')}${n ? `\n  ${t.split('\n')[n - 1].trim().slice(0, 120)}` : ''}${path.basename(f) === VOICE ? '\n  it is written by --speak alone: take the file away and measure again, or put it back as it was' : ''}`); }
};
const few = (L, n = 6) => L.slice(0, n).join(', ') + (L.length > n ? ` and ${L.length - n} more` : '');

// ---- the voice's lengths: src/voice.json, { lines: { "<chapter>.<line>": [the words' fingerprint, seconds, where its second, third ... sentence begins] } }
const voiceOf = src => {
  const f = path.join(src, VOICE), v = json(f); if (!v) return {};
  const L = v.lines, odd = L && typeof L === 'object' && !Array.isArray(L) ? Object.keys(L).find(k => !(Array.isArray(L[k]) && typeof L[k][0] === 'string' && L[k].length > 1 && L[k].slice(1).every(x => typeof x === 'number' && x >= 0))) : '';
  if (odd !== undefined) fail(`${shown(f)}: ${odd ? `the line ${odd} is ${JSON.stringify(L[odd])}` : 'it has no lines'}, where [the words' fingerprint, seconds, where its second ... sentence begins] belongs: --speak writes it`);
  return L;
};
const lookup = lines => { const by = new Map(Object.values(lines).map(v => [v[0], v])); return (name, say) => { const f = lineFp(plain(say)), v = lines[name] && lines[name][0] === f ? lines[name] : by.get(f); return v ? { len: v[1], starts: v.slice(2), measured: true } : null; }; };
function voiceText(key, lines) {
  return `{\n  "v": 1,\n  "about": ${JSON.stringify(`How long the voice takes over each spoken line: [the words' fingerprint, seconds of the recording, where its second, third ... sentence begins]. Written by node tools/story/score.mjs ${key} --speak: never by hand.`)},\n  "lines": {\n${Object.entries(lines).map(([k, v]) => `    ${JSON.stringify(k)}: ${JSON.stringify(v).replace(/,/g, ', ')}`).join(',\n')}\n  }\n}\n`;
}
// speaks what is not measured yet and gives the table again: the lines of today's script only (L: laid out; what a line says is made ready as for the recording)
function speak(key, L, lines) {
  const V = lookup(lines), all = L.lines.filter(l => l.say), out = {}, todo = all.filter(l => { const v = V(l.name, l.say); if (v && !l.asked) { out[l.name] = [lineFp(plain(l.say)), v.len, ...v.starts]; return false; } return true; });
  if (todo.length) {
    const py = process.env.VOICE_PYTHON || 'python3', say = sayer(root, key), T = todo.map(l => say(plain(l.say))), P = todo.map(l => sentences(l.say).map(s => say(s))), voice = path.join(root, 'tools', 'voice');
    const run = (a, input) => { const r = spawnSync(py, a, { input: JSON.stringify(input), encoding: 'utf8', maxBuffer: 1 << 28 }); if (r.status !== 0) fail(`${String(r.stderr || r.error).trim().split('\n').slice(-3).join('\n')}\nthe voice does not run here (${py}): tools/voice/README.md, Setup; then VOICE_PYTHON and KOKORO_DIR`); return JSON.parse(r.stdout); };
    const W = run([path.join(voice, 'kokoro.py'), 'render', '--voice', 'af_heart', '--speed', '1', '--lang', 'en-us'], T), at = run([path.join(voice, 'sentences.py')], P.map((parts, i) => ({ file: W[i].file, parts })));
    todo.forEach((l, i) => { out[l.name] = [lineFp(plain(l.say)), r2(W[i].dur), ...at[i].slice(1)]; });
    console.log(`${todo.length} line${todo.length > 1 ? 's' : ''} measured (${W.filter(x => x.cached).length} from the voice's cache): ${few(todo.map(l => l.name))}`);
  }
  return Object.fromEntries(all.map(l => [l.name, out[l.name]]));
}

// ---- the recording there is, and whether it was made for these times: { file, fits (null: not known), why, narration }. Its record says it (src/recording.json: tools/voice/words.mjs)
function recordingOf(St, L, was, lang) {
  const file = 'audio/narration.mp3'; if (!fs.existsSync(path.join(St.dir, file))) return null;
  const rec = record(St.src), N = was && was.narration, at = new Map(L.ev.filter(e => e.what === 'line').map(e => [e.line, e.t]));
  const read = L.lines.filter(l => l.say).map(l => ({ ch: l.name.split('.')[0], text: plain(l.say), s: at.get(l.name) === undefined ? l.t : at.get(l.name) })), late = rec && rec.langs[lang] ? offTime(rec, lang, read, L.chapters) : null;
  if (late !== null) return { file, rec, read, fits: !late, why: late, narration: { sync: rec.times.sync, ends: rec.times.ends } };
  if (!N || !Object.keys(N.ends || {}).length) return { file, rec, read, fits: false, why: 'src/timeline.json has lost the table it plays by' };
  return { file, rec, read, fits: null };
}

// ---- the files, as the script says them
const abouts = key => `laid out by node tools/story/score.mjs ${key} from src/${SCRIPT} and the voice's lengths (src/${VOICE}): change those.`;
const NONE = 'no recording for these times yet';
function timelineOf(St, L, old, R) {
  const known = R && R.fits !== null, about = old && old.narration && old.narration.about || NONE;
  const same = known ? R.fits : !!(old && old.narration && JSON.stringify(old.chapters.map(c => [c.key, c.a, c.b])) === JSON.stringify(L.chapters.map(c => [c.key, c.a, c.b])));
  const plays = known ? R.narration : old && old.narration, narration = same ? { about: about.includes(NONE) && Object.keys(plays.ends || {}).length ? `the recording (${R ? R.file : 'audio/narration.mp3'}, by tools/voice/narrate.mjs): [its second, the story's second], and where each chapter's words end in it` : about, sync: plays.sync, ends: plays.ends || {} }
    : { about: `[seconds in the recording, story seconds], and where each chapter's words end: ${NONE}; node tools/voice/narrate.mjs ${St.key} makes one and writes this.`, sync: [[0, 0], [r2(L.end * RATE), L.end]], ends: {} };
  return { data: { v: 1, about: `${St.sj.title}: its chapters and timed changes as data (tools/packages/AUTHORING.md, section 4), ${abouts(St.key)} Times are story seconds.`, chapters: L.chapters, start: L.start, narration, ev: L.ev }, same };
}
// text.json: a chapter's name, each line and what the voice says with it are the script's; every other word there is written in the file itself and stays.
// A line that left the script goes with its words: one the old timeline timed. Another language's words stay beside the first's
function textOf(St, S, L, old, was) {
  const T = old || { langs: ['en'], strings: {} }, l0 = (T.langs || ['en'])[0], mine = {}, put = (k, w) => { mine[k] = { ...(T.strings[k] || {}), [l0]: w }; };
  for (const c of L.chapters) put('ch.' + c.key, c.name);
  for (const l of L.lines) { put(l.name, l.panel); if (l.say) put(l.name + '.say', l.say); }
  // (a line an 'ev' item brings in has its words in the file: it stays)
  const kept = new Set(L.ev.filter(e => e.what === 'line' && !L.lines.some(l => l.name === e.line)).map(e => e.line)), gone = new Set([...(was ? was.ev.filter(e => e.what === 'line' && !kept.has(e.line)).map(e => e.line) : []), ...L.lines.map(l => l.name)].flatMap(n => [n, n + '.say'])), strings = { ...mine }, order = [];
  // another language's words are nobody's but the file's: one whose first language changed is named, one whose line has only another name now goes along, one whose line is gone is said
  const more = (T.langs || []).slice(1), told = [], says = (k, o) => more.filter(l => o[l]).map(l => `${k} (${l}: ${JSON.stringify(o[l].slice(0, 60))})`).join(', ');
  if (more.length) {
    const old = Object.entries(T.strings).filter(([k, o]) => !mine[k] && (gone.has(k) || k.startsWith('ch.') && was && was.chapters.some(c => 'ch.' + c.key === k)) && more.some(l => o[l])), left = new Map(old), moved = [], stale = [], none = [];
    for (const k of Object.keys(mine)) {
      const o = T.strings[k]; if (o) { if (o[l0] !== mine[k][l0] && more.some(l => o[l])) stale.push(says(k, o)); } else { const f = [...left].find(([g, v]) => v[l0] === mine[k][l0] && g.endsWith('.say') === k.endsWith('.say')); if (f) { strings[k] = mine[k] = { ...f[1] }; left.delete(f[0]); moved.push(`${f[0]} is ${k}`); } }
      const no = more.filter(l => !mine[k][l]); if (no.length) none.push(`${k} (${no.join(', ')})`);
    }
    if (moved.length) told.push(`the same words under another name, and their other language with them: ${few(moved)}`);
    if (stale.length) told.push(`${stale.length} line${stale.length > 1 ? 's have' : ' has'} new words, and still the old ones in the other language (said this once): ${few(stale)}`);
    if (left.size) told.push(`taken out with their lines, in the other language too (said this once): ${few([...left].map(([k, o]) => says(k, o)))}`);
    if (none.length) told.push(`no words yet in another language, which the build will ask for: ${few(none)}`);
  }
  // (each word in its place in the file, a new one of the script's behind the one before it there)
  for (const [k, v] of Object.entries(T.strings)) if (mine[k]) order.push(k); else if (!gone.has(k) && !(k.startsWith('ch.') && was && was.chapters.some(c => 'ch.' + c.key === k))) { order.push(k); strings[k] = v; }
  Object.keys(mine).forEach((k, i, all) => { if (!order.includes(k)) order.splice(i ? order.indexOf(all[i - 1]) + 1 : 0, 0, k); });
  // (a panel laid out by the engine, its part storyHTML, shows a chapter's lines in the order they stand in here: the script's, two of them swapped there as here)
  if (byOrder(St.src)) { const by = Object.keys(mine).filter(k => !k.startsWith('ch.')), own = new Set(by); let n = 0; order.forEach((k, i) => { if (own.has(k)) order[i] = by[n++]; }); }
  const about = `${St.sj.title}: every word, by its key (tools/packages/AUTHORING.md, section 15). ch.<key> a chapter's name, <chapter>.<line> the panel's lines, <chapter>.<line>.say what the voice says with it: those are the script's (src/${SCRIPT}), written here by node tools/story/score.mjs ${St.key}. The rest, explore mode's words and the labels', is written here.`;
  return { X: { ...T, about, langs: T.langs || ['en'], strings: Object.fromEntries(order.map(k => [k, strings[k]])) }, told };
}
const byOrder = src => hasEngine(src, 'e3_story') && engineFile(src, 'e3_story').uses.some(u => u.name === 'storyHTML');
const textForm = d => `{\n  "about": ${JSON.stringify(d.about)},\n  "langs": ${JSON.stringify(d.langs).replace(/,/g, ', ')},\n  "strings": {\n${Object.entries(d.strings).map(([k, v]) => `    ${JSON.stringify(k)}: ${JSON.stringify(v)}`).join(',\n')}\n  }\n}\n`;
const HEAD = '// Written by node tools/story/score.mjs ';
// asks(name): do the story's own files name it? (the ruler, sets/trip.js, asks for TEMPO, which a script need not give)
export function wayText(key, S, L, asks = () => false) {
  const one = o => `{ ${Object.entries(o).map(([k, v]) => `"${k}": ${v}`).join(', ')} }`, P = [`${HEAD}${key} from src/${SCRIPT} (change it there): the times are story seconds, each said there by the line it belongs to.`];
  if (L.way.length) P.push(`// the way of the view: [when, what is looked at (metres), metres a view unit, the turn]; places and turns: sets/world.js`, `const WAY = ({ ${S.way && S.way.names || ''} }) => [`, ...L.way.map(w => `  [${w.t}, ${w.at}, ${w.wide}, ${w.turn}],   // ${w.said}`), '];');
  if (L.tempo.length) P.push('// how fast time runs, from when (text.json, pace.<word>)', `const TEMPO = [${L.tempo.map(([t, w]) => `[${t}, ${JSON.stringify(w).replace(/"/g, '\'')}]`).join(', ')}];`);
  else if (asks('TEMPO')) P.push('// how fast time runs: the script does not say (its word tempo), so it is not told', `const TEMPO = [[0, '']];`);
  if (Object.keys(L.stops).length) P.push('// where explore mode stops on the way', `const STOPS = ${one(L.stops)};`);
  if (Object.keys(L.marks).length) P.push('// moments the sets and explore mode go by', `const MARK = ${one(L.marks)};`);
  return P.join('\n') + '\n';
}
// the story's own files as one text, but the data and what this tool writes
const ownText = src => ['sets', 'engine'].flatMap(d => { const D = path.join(src, d); return fs.existsSync(D) ? fs.readdirSync(D).filter(f => f.endsWith('.js') && f !== 'way.js' && !/data/.test(f)).map(f => fs.readFileSync(path.join(D, f), 'utf8')) : []; }).join('\n');
// names the script gives and nobody reads: MARK.<name> or STOPS.<name> in the story's own files (a list read by its name, MARK[k], counts for all of them; so does explore mode's wayHand, whose chips and slider are the stops)
function unread(src, L) {
  const text = ownText(src);
  const free = (o, n) => ((n === 'STOPS' && /\bwayHand\(/.test(text)) || new RegExp(`\\b${n}(?!\\s*[.\\w])`).test(text.replace(new RegExp(`typeof ${n}`, 'g'), '')) ? [] : Object.keys(o).filter(k => !new RegExp(`\\b${n}\\.${k}\\b`).test(text)));
  return [...free(L.marks, 'MARK').map(k => 'mark ' + k), ...free(L.stops, 'STOPS').map(k => 'stop ' + k)];
}

// ---- one story
async function scriptOf(St) {
  const f = path.join(St.src, SCRIPT);
  if (!fs.existsSync(f)) fail(`${St.key} has no script (${shown(f)}): tools/story/README.md, "The script"; node tools/story/score.mjs ${St.key} --import writes one from its timeline.json and text.json`);
  let S;
  try { S = (await import(pathToFileURL(f).href)).default; } catch (e) {
    // (a slip of the pen: node says which file of the script, and where; a name that is not there: the first place of the script in its trace)
    const D = path.join(St.src, 'script'), all = [f, ...(fs.existsSync(D) ? fs.readdirSync(D).filter(n => /\.m?js$/.test(n)).map(n => path.join(D, n)) : [])], line = (g, n) => (fs.readFileSync(g, 'utf8').split('\n')[n - 1] || '').trim().slice(0, 120);
    if (e instanceof SyntaxError) for (const g of all) { const m = new RegExp(`${g.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}:(\\d+)`).exec(spawnSync(process.execPath, ['--check', g], { encoding: 'utf8' }).stderr || ''); if (m) fail(`${shown(g)}:${m[1]}: ${e.message}\n  ${line(g, +m[1])}\n  (a missing comma, bracket or \` in the line before does this too)`); }
    const at = all.map(g => [g, String(e.stack).indexOf(pathToFileURL(g).href + ':')]).filter(x => x[1] >= 0).sort((a, b) => a[1] - b[1])[0], n = at && +/:(\d+)/.exec(String(e.stack).slice(at[1] + pathToFileURL(at[0]).href.length))[1];
    fail(at ? `${shown(at[0])}:${n}: ${e.message}\n  ${line(at[0], n)}` : `${shown(f)}: ${e.message}`);
  }
  if (!S) fail(`${shown(f)}: it gives no script (export default { chapters: [ ... ] })`);
  return S;
}
async function run(key) {
  const St = storyOf(key), S = await scriptOf(St), F = n => path.join(St.src, n);
  let table = voiceOf(St.src), L = lay(S, lookup(table));
  const stop = () => { console.log(`${key}: the script has ${L.bad.length} fault${L.bad.length > 1 ? 's' : ''}; nothing is written\n  ${L.bad.slice(0, 20).join('\n  ')}${L.bad.length > 20 ? `\n  and ${L.bad.length - 20} more` : ''}`); return 1; };
  if (L.bad.length) return stop();
  if (A.speak) { table = speak(key, L, table); const t = voiceText(key, table); if (!fs.existsSync(F(VOICE)) || fs.readFileSync(F(VOICE), 'utf8') !== t) { fs.writeFileSync(F(VOICE), t); console.log(`wrote src/${VOICE}`); } L = lay(S, lookup(table)); if (L.bad.length) return stop(); }
  const was = json(F(TL.FILE)), words0 = json(F(TX.FILE)), R = recordingOf(St, L, was, (words0 && words0.langs || ['en'])[0]), T = timelineOf(St, L, was, R), { X, told } = textOf(St, S, L, words0, was), notes = [...L.told, ...told], bad = [];
  // sets/way.js: this tool's own by its first line, else somebody's work, never written over. A script without a way, a mark, a stop or a tempo needs none; one that had some leaves the file, empty
  const w0 = fs.existsSync(F(WAY)) ? fs.readFileSync(F(WAY), 'utf8') : null, mine = w0 !== null && w0.startsWith(HEAD), W0 = wayText(key, S, L, n => new RegExp(`(?<![\\w$.])${n}(?![\\w$])`).test(ownText(St.src))), W = W0.split('\n').length > 2 || mine ? W0 : '';
  if (W && w0 !== null && !mine) { L.bad.push(`src/${WAY} was not written by this tool (its first line would say so), and the script's way and marks go there: give that file another name, or its marks to the script`); return stop(); }
  const guessed = L.lines.filter(l => l.say && !l.measured), asked = L.lines.filter(l => l.measured && l.asked);
  if (guessed.length) notes.push(`${guessed.length} line${guessed.length > 1 ? 's are' : ' is'} not measured yet, ${guessed.length > 1 ? 'their' : 'its'} length guessed from ${guessed.length > 1 ? 'their' : 'its'} letters (--speak measures ${guessed.length > 1 ? 'them' : 'it'}): ${few(guessed.map(l => l.name))}`);
  if (asked.length) notes.push(`where the sentences of ${few(asked.map(l => l.name))} begin is guessed (--speak measures it)`);
  for (const x of typed(St.src, L.end)) bad.push(`src/${x.file}:${x.line} has the story second ${x.second} typed in (${x.text.slice(0, 60)}): it stays behind when the words move. A mark of the script instead, MARK.<name> (tools/story/typed.mjs)`);
  for (const u of unread(St.src, L)) notes.push(`nobody reads ${u} (sets/*.js, engine/*.js)`);
  // a recording that is there and was made for other times: the page would play it all the same, so it is said each time, and --check fails
  const at = d => JSON.stringify(d.ev.filter(e => e.what === 'line' && L.lines.some(l => l.name === e.line && l.say)).map(e => [e.line, e.t]));
  const off = R && (R.fits === false ? R.why : R.fits === null && !(T.same && at(was) === at(T.data)) ? 'the lines are not where they were' : '');
  if (off) bad.push(`the recording (${R.file}) was made for other times: ${off}. Make it again: node tools/voice/narrate.mjs ${key} (tools/voice/README.md); or put the script's times back`);
  else if (R && R.fits === null) notes.push(`src/${RECORD} does not say for which times the recording was made, so a pause changed later would not be seen: node tools/voice/words.mjs ${key} --record "<how you know that it fits>" writes them`);
  const said = R && R.rec && changed(R.rec, (X.langs || ['en'])[0], R.read);
  if (said && said.now.length) notes.push(`the recording does not say ${said.now.length === 1 ? 'this line' : `these ${said.now.length} lines`} yet: ${said.now.slice(0, 3).map(x => `${x.ch}: "${x.text.slice(0, 60)}${x.text.length > 60 ? '...' : ''}"`).join('; ')}${said.now.length > 3 ? '; ...' : ''}`);

  const code = bad.splice(0), own = code.length ? `${key}: ${code.join('\n  ')}` : '';
  const faults = TL.check(T.data); if (faults.length) { console.log(`${key}: ${faults.slice(0, 8).join('\n  ')}`); return 1; }
  // (--times and --way only look: they write nothing, unless --speak measured something new)
  const look = !A.speak && (A.times || A.way);
  if (A.check || look) {
    if (!was || JSON.stringify(TL.canon(was)) !== JSON.stringify(TL.canon(T.data))) bad.push(differs(TL.FILE, was && TL.canon(was).ev, TL.canon(T.data).ev));
    else if (was.narration && JSON.stringify([was.narration.sync, was.narration.ends || {}]) !== JSON.stringify([T.data.narration.sync, T.data.narration.ends])) bad.push(`src/${TL.FILE} (its narration: the table the recording plays by)`);
    const t0 = words0, lines = o => JSON.stringify(Object.keys(o.strings).filter(k => L.lines.some(l => l.name === k || l.name + '.say' === k))); if (t0 && byOrder(St.src) && lines(t0) !== lines(X)) bad.push(`src/${TX.FILE} (the order of its lines, which is the panel's: ${JSON.parse(lines(t0)).find((k, i) => k !== JSON.parse(lines(X))[i])} stands elsewhere in the script)`); else if (!t0 || JSON.stringify(Object.entries(t0.strings).sort()) !== JSON.stringify(Object.entries(X.strings).sort())) { const k = t0 && [...new Set([...Object.keys(X.strings), ...Object.keys(t0.strings)])].find(k => JSON.stringify(t0.strings[k]) !== JSON.stringify(X.strings[k])); bad.push(`src/${TX.FILE}${k ? ` (${k})` : ''}`); }
    if ((w0 || '') !== W && (W || mine)) bad.push(`src/${WAY}`);
    if (own && A.check) console.log(own);
    if (look) { if (bad.length) notes.push(`the files are not what the script says yet (${bad.map(b => b.split(' ')[0]).join(', ')}), and nothing is written here: node tools/story/score.mjs ${key} writes them`); bad.length = 0; }
    else console.log(bad.length ? `${key}: not what the script says: ${bad.join('; ')}\n  node tools/story/score.mjs ${key} writes them (never by hand); then build` : `${key}: its files are what the script says (${L.chapters.length} chapters, ${L.end} s, ${L.ev.length} events${L.way.length ? `, ${L.way.length} places on the way` : ''})`);
  } else {
    const wrote = [], write = (n, t) => { if (!fs.existsSync(F(n)) || fs.readFileSync(F(n), 'utf8') !== t) { fs.mkdirSync(path.dirname(F(n)), { recursive: true }); fs.writeFileSync(F(n), t); wrote.push('src/' + n); } };
    write(TL.FILE, TL.format(T.data)); write(TX.FILE, textForm(X)); if (W) write(WAY, W);
    const words = L.lines.reduce((n, l) => n + (l.say ? plain(l.say).split(/\s+/).length : 0), 0);
    console.log(`${key}: ${L.chapters.map(c => `${c.key} ${c.a}`).join(', ')}, end ${L.end} s (${Math.floor(L.end * RATE / 60)}:${String(Math.round(L.end * RATE % 60)).padStart(2, '0')} spoken); ${L.lines.filter(l => l.say).length} spoken lines, ${words} words, ${L.ev.length} events${L.way.length ? `, ${L.way.length} places on the way` : ''}`);
    console.log(wrote.length ? `wrote ${wrote.join(', ')}; then: node ${shown(path.join(St.dir, 'src/build.mjs'))} && node tools/packages/scan.mjs` : 'every file was already what the script says');
  }
  for (const n of A.check ? notes : [...code, ...notes]) console.log('  ' + n);
  if (A.times) { times(L, T.data.narration); const far = astray(St.src, L, RATE); if (far.length) console.log(`\n${far.length} moments the sets take from a mark fall while another line is said. They keep to their mark, not to that line: is one of them about that line, give it a mark there\n${far.map(x => `  src/${x.file}:${x.line}  ${x.text} (${x.mark}) = ${x.second} s, ${x.into} s into ${x.said}`).join('\n')}`); }
  if (A.way) { if (!L.way.length) console.log(`${key} has no way of the view (its camera goes by named views): node tools/packages/check.mjs packages/${key} --load finds a view that leaps`); else await (await import('./way.mjs')).tell(St, S, L); }
  return bad.length || A.check && code.length ? 1 : 0;
}
// the first event that is not the same, in words
function differs(file, a, b) {
  const s = e => (e ? `${e.what} ${e.line || e.on}${e.view ? ` ${e.set}.${e.view}` : ''} at ${e.t}` : 'nothing'); let i = 0; while (a && i < Math.max(a.length, b.length) && JSON.stringify(a[i]) === JSON.stringify(b[i])) i++;
  return `src/${file}${a && (a[i] || b[i]) ? ` (first: ${s(a[i])} where the script says ${s(b[i])})` : ''}`;
}
function times(L, N) {
  const S = N.sync, rec = t => { for (let i = 1; i < S.length; i++) if (t <= S[i][1]) return S[i - 1][0] + (S[i][0] - S[i - 1][0]) * (t - S[i - 1][1]) / (S[i][1] - S[i - 1][1]); return S.at(-1)[0] + (t - S.at(-1)[1]); };
  const f = x => x.toFixed(2).padStart(8), at = l => (L.ev.find(e => e.what === 'line' && e.line === l.name) || l).t;
  const rows = [...L.chapters.map(c => [c.a, 0, `${c.key}: ${c.name}`]), ...L.lines.map(l => [l.say ? l.t : at(l), 1, `  ${l.name}${l.say ? `  ${l.len} s${l.measured ? '' : ' (guessed)'}  ${plain(l.say).slice(0, 60)}` : '  (silent)'}`]), ...Object.entries(L.marks).map(([k, t]) => [t, 2, `    mark ${k}`]), ...Object.entries(L.stops).map(([k, t]) => [t, 2, `    stop ${k}`])].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  console.log(`\n   story   recording${Object.keys(N.ends || {}).length ? '' : ' (no recording yet: 1.1 times as long)'}`);
  for (const [t, , w] of rows) console.log(`${f(t)}  ${f(rec(t))}  ${w}`);
  console.log(`${f(L.end)}  ${f(rec(L.end))}  the end`);
}

if (A.import) { process.exitCode = await (await import('./import.mjs')).write(storyOf(positionals[0]), A, { voiceOf, lookup, speak, voiceText }); }
else {
  const keys = positionals.length ? positionals : fs.readdirSync(path.join(root, 'packages')).filter(k => fs.existsSync(path.join(root, 'packages', k, 'src', SCRIPT)));
  for (const k of keys) process.exitCode = Math.max(process.exitCode || 0, await run(k));
}
