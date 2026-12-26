// A story's script (packages/<key>/src/script.mjs: the words, and what moves on each line) turned into what the build reads: src/timeline.json, the story's part
// of src/text.json and, where the script has a way of the view, marks, stops or a tempo, src/sets/way.js. One sentence made longer moves everything after it.
// How a script is written, and which command after which change: tools/story/README.md, "The script".
//   node tools/story/score.mjs <key>              writes them
//   node tools/story/score.mjs <key> --speak      first measures each spoken line that is new or changed with the voice (tools/voice/README.md, Setup)
//   node tools/story/score.mjs <key> --times      when each line and each mark begins, story seconds and the recording's
//   node tools/story/score.mjs <key> --way        where the view goes too fast, turns too fast or leaps (tools/story/way.mjs)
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
import { lineFp, record, changed } from '../voice/words.mjs';
import { sayer } from '../voice/say.mjs';
import { typed, astray } from './typed.mjs';

const { values: A, positionals } = args({ tool: 'tools/story/score.mjs', usage: ['node tools/story/score.mjs <key> [--speak] [--times] [--way]', 'node tools/story/score.mjs [<key>] --check', 'node tools/story/score.mjs <key> --import [--speak] [--out <file>]'],
  about: 'A story\'s script (src/script.mjs) -> src/timeline.json, src/text.json\'s story part, src/sets/way.js.', positionals: '[<key>]',
  flags: {
    speak: { type: 'boolean', help: 'first measures the spoken lines that are new or changed (VOICE_PYTHON, KOKORO_DIR: tools/voice/README.md)' },
    times: { type: 'boolean', help: 'when each line and each mark begins: story seconds, the recording\'s' },
    way: { type: 'boolean', help: 'where the view goes too fast, turns too fast or leaps' },
    check: { type: 'boolean', help: 'writes nothing; exit 1 when a file is not what the script says' },
    import: { type: 'boolean', help: 'writes src/script.mjs from an existing timeline.json and text.json' },
    out: { type: 'string', value: '<file>', help: 'with --import: the script goes there instead' },
  } });
const SCRIPT = 'script.mjs', VOICE = 'voice.json', WAY = 'sets/way.js';
if (positionals.length > 1 || (!positionals.length && !A.check)) fail('usage: node tools/story/score.mjs <key>   (--help: every flag)');
const json = f => (fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : null), few = (L, n = 6) => L.slice(0, n).join(', ') + (L.length > n ? ` and ${L.length - n} more` : '');

// ---- the voice's lengths: src/voice.json, { lines: { "<chapter>.<line>": [the words' fingerprint, seconds, where its second, third ... sentence begins] } }
const voiceOf = src => { const v = json(path.join(src, VOICE)); return v && v.lines || {}; };
const lookup = lines => { const by = new Map(Object.values(lines).map(v => [v[0], v])); return (name, say) => { const f = lineFp(plain(say)), v = lines[name] && lines[name][0] === f ? lines[name] : by.get(f); return v ? { len: v[1], starts: v.slice(2), measured: true } : null; }; };
function voiceText(key, lines) {
  return `{\n  "v": 1,\n  "about": ${JSON.stringify(`How long the voice takes over each spoken line: [the words' fingerprint, seconds of the recording, where its second, third ... sentence begins]. Written by node tools/story/score.mjs ${key} --speak: never by hand.`)},\n  "lines": {\n${Object.entries(lines).map(([k, v]) => `    ${JSON.stringify(k)}: ${JSON.stringify(v).replace(/,/g, ', ')}`).join(',\n')}\n  }\n}\n`;
}
// speaks what is not measured yet and gives the table again: the lines of today's script only (L: laid out; what a line says is made ready as for the recording)
function speak(key, L, lines) {
  const V = lookup(lines), all = L.lines.filter(l => l.say), out = {}, todo = all.filter(l => { const v = V(l.name, l.say); if (v && !l.asked) { out[l.name] = [lineFp(plain(l.say)), v.len, ...v.starts]; return false; } return true; });
  if (todo.length) {
    const py = process.env.VOICE_PYTHON || 'python3', say = sayer(root, key), T = todo.map(l => say(plain(l.say))), voice = path.join(root, 'tools', 'voice');
    const run = (a, input) => { const r = spawnSync(py, a, { input: JSON.stringify(input), encoding: 'utf8', maxBuffer: 1 << 28 }); if (r.status !== 0) fail(`${String(r.stderr || r.error).trim().split('\n').slice(-3).join('\n')}\nthe voice does not run here (${py}): tools/voice/README.md, Setup; then VOICE_PYTHON and KOKORO_DIR`); return JSON.parse(r.stdout); };
    const W = run([path.join(voice, 'kokoro.py'), 'render', '--voice', 'af_heart', '--speed', '1', '--lang', 'en-us'], T), at = run([path.join(voice, 'sentences.py')], T.map((text, i) => ({ file: W[i].file, text })));
    todo.forEach((l, i) => { out[l.name] = [lineFp(plain(l.say)), r2(W[i].dur), ...at[i].slice(1)]; });
    console.log(`${todo.length} line${todo.length > 1 ? 's' : ''} measured (${W.filter(x => x.cached).length} from the voice's cache): ${few(todo.map(l => l.name))}`);
  }
  return Object.fromEntries(all.map(l => [l.name, out[l.name]]));
}

// ---- the files, as the script says them
const abouts = key => `laid out by node tools/story/score.mjs ${key} from src/${SCRIPT} and the voice's lengths (src/${VOICE}): change those.`;
function timelineOf(St, L, old) {
  const same = old && old.narration && JSON.stringify(old.chapters.map(c => [c.key, c.a, c.b])) === JSON.stringify(L.chapters.map(c => [c.key, c.a, c.b]));
  const narration = same ? old.narration : { about: `[seconds in the recording, story seconds], and where each chapter's words end: no recording for these times yet; node tools/voice/narrate.mjs ${St.key} makes one and writes this.`, sync: [[0, 0], [r2(L.end * RATE), L.end]], ends: {} };
  return { data: { v: 1, about: `${St.sj.title}: its chapters and timed changes as data (tools/packages/AUTHORING.md, section 4), ${abouts(St.key)} Times are story seconds.`, chapters: L.chapters, start: L.start, narration, ev: L.ev }, same };
}
// text.json: a chapter's name, each line and what the voice says with it are the script's; every other word there is written in the file itself and stays.
// A line that left the script goes with its words: one the old timeline timed. Another language's words stay beside the first's
function textOf(St, S, L, old, was) {
  const T = old || { langs: ['en'], strings: {} }, l0 = (T.langs || ['en'])[0], mine = {}, put = (k, w) => { mine[k] = { ...(T.strings[k] || {}), [l0]: w }; };
  for (const c of L.chapters) put('ch.' + c.key, c.name);
  for (const l of L.lines) { put(l.name, l.panel); if (l.say) put(l.name + '.say', l.say); }
  const gone = new Set([...(was ? was.ev.filter(e => e.what === 'line').map(e => e.line) : []), ...L.lines.map(l => l.name)].flatMap(n => [n, n + '.say'])), strings = { ...mine }, order = [];
  // (each word in its place in the file, a new one of the script's behind the one before it there)
  for (const [k, v] of Object.entries(T.strings)) if (mine[k]) order.push(k); else if (!gone.has(k) && !(k.startsWith('ch.') && was && was.chapters.some(c => 'ch.' + c.key === k))) { order.push(k); strings[k] = v; }
  Object.keys(mine).forEach((k, i, all) => { if (!order.includes(k)) order.splice(i ? order.indexOf(all[i - 1]) + 1 : 0, 0, k); });
  const about = `${St.sj.title}: every word, by its key (tools/packages/AUTHORING.md, section 15). ch.<key> a chapter's name, <chapter>.<line> the panel's lines, <chapter>.<line>.say what the voice says with it: those are the script's (src/${SCRIPT}), written here by node tools/story/score.mjs ${St.key}. The rest, explore mode's words and the labels', is written here.`;
  return { ...T, about, langs: T.langs || ['en'], strings: Object.fromEntries(order.map(k => [k, strings[k]])) };
}
const textForm = d => `{\n  "about": ${JSON.stringify(d.about)},\n  "langs": ${JSON.stringify(d.langs).replace(/,/g, ', ')},\n  "strings": {\n${Object.entries(d.strings).map(([k, v]) => `    ${JSON.stringify(k)}: ${JSON.stringify(v)}`).join(',\n')}\n  }\n}\n`;
export function wayText(key, S, L) {
  const one = o => `{ ${Object.entries(o).map(([k, v]) => `"${k}": ${v}`).join(', ')} }`, P = [`// Written by node tools/story/score.mjs ${key} from src/${SCRIPT} (change it there): the times are story seconds, each said there by the line it belongs to.`];
  if (L.way.length) P.push(`// the way of the view: [when, what is looked at (metres), metres a view unit, the turn]; places and turns: sets/world.js`, `const WAY = ({ ${S.way && S.way.names || ''} }) => [`, ...L.way.map(w => `  [${w.t}, ${w.at}, ${w.wide}, ${w.turn}],   // ${w.said}`), '];');
  if (L.tempo.length) P.push('// how fast time runs, from when (text.json, pace.<word>)', `const TEMPO = [${L.tempo.map(([t, w]) => `[${t}, ${JSON.stringify(w).replace(/"/g, '\'')}]`).join(', ')}];`);
  if (Object.keys(L.stops).length) P.push('// where explore mode stops on the way', `const STOPS = ${one(L.stops)};`);
  if (Object.keys(L.marks).length) P.push('// moments the sets and explore mode go by', `const MARK = ${one(L.marks)};`);
  return P.length > 1 ? P.join('\n') + '\n' : '';
}
// names the script gives and nobody reads: MARK.<name> or STOPS.<name> in the story's own files (a list read by its name, MARK[k], counts for all of them)
function unread(src, L) {
  const text = ['sets', 'engine'].flatMap(d => { const D = path.join(src, d); return fs.existsSync(D) ? fs.readdirSync(D).filter(f => f.endsWith('.js') && f !== 'way.js' && !/data/.test(f)).map(f => fs.readFileSync(path.join(D, f), 'utf8')) : []; }).join('\n');
  const free = (o, n) => (new RegExp(`\\b${n}(?!\\s*[.\\w])`).test(text.replace(new RegExp(`typeof ${n}`, 'g'), '')) ? [] : Object.keys(o).filter(k => !new RegExp(`\\b${n}\\.${k}\\b`).test(text)));
  return [...free(L.marks, 'MARK').map(k => 'mark ' + k), ...free(L.stops, 'STOPS').map(k => 'stop ' + k)];
}

// ---- one story
async function scriptOf(St) {
  const f = path.join(St.src, SCRIPT);
  if (!fs.existsSync(f)) fail(`${St.key} has no script (${shown(f)}): tools/story/README.md, "The script"; node tools/story/score.mjs ${St.key} --import writes one from its timeline.json and text.json`);
  try { const S = (await import(pathToFileURL(f).href)).default; if (!S) throw new Error('it has no "export default { ... }"'); return S; } catch (e) { fail(`${shown(f)}: ${String(e.stack || e.message).split('\n').slice(0, 5).join('\n')}`); }
}
async function run(key) {
  const St = storyOf(key), S = await scriptOf(St), F = n => path.join(St.src, n);
  let table = voiceOf(St.src), L = lay(S, lookup(table));
  const stop = () => { console.log(`${key}: the script has ${L.bad.length} fault${L.bad.length > 1 ? 's' : ''}; nothing is written\n  ${L.bad.slice(0, 20).join('\n  ')}${L.bad.length > 20 ? `\n  and ${L.bad.length - 20} more` : ''}`); return 1; };
  if (L.bad.length) return stop();
  if (A.speak) { table = speak(key, L, table); const t = voiceText(key, table); if (!fs.existsSync(F(VOICE)) || fs.readFileSync(F(VOICE), 'utf8') !== t) { fs.writeFileSync(F(VOICE), t); console.log(`wrote src/${VOICE}`); } L = lay(S, lookup(table)); if (L.bad.length) return stop(); }
  const was = json(F(TL.FILE)), T = timelineOf(St, L, was), X = textOf(St, S, L, json(F(TX.FILE)), was), W = wayText(key, S, L), notes = L.told.slice(), bad = [];
  const guessed = L.lines.filter(l => l.say && !l.measured), asked = L.lines.filter(l => l.measured && l.asked);
  if (guessed.length) notes.push(`${guessed.length} line${guessed.length > 1 ? 's are' : ' is'} not measured yet, their length guessed from their letters (--speak measures them): ${few(guessed.map(l => l.name))}`);
  if (asked.length) notes.push(`where the sentences of ${few(asked.map(l => l.name))} begin is guessed (--speak measures it)`);
  for (const x of typed(St.src, L.end)) bad.push(`src/${x.file}:${x.line} has the story second ${x.second} typed in (${x.text.slice(0, 60)}): it stays behind when the words move. A mark of the script instead, MARK.<name> (tools/story/typed.mjs)`);
  for (const u of unread(St.src, L)) notes.push(`nobody reads ${u} (sets/*.js, engine/*.js)`);
  if (!T.same && was && was.narration && Object.keys(was.narration.ends || {}).length) notes.push(`the chapters are not where the recording has them: make it again with node tools/voice/narrate.mjs ${key}`);
  else { const at = d => JSON.stringify(d.ev.filter(e => e.what === 'line' && L.lines.some(l => l.name === e.line && l.say)).map(e => [e.line, e.t])); if (was && !A.check && was.narration && Object.keys(was.narration.ends || {}).length && at(was) !== at(T.data)) notes.push(`spoken lines moved within their chapters: make the recording again with node tools/voice/narrate.mjs ${key}`); }
  const rec = record(St.src), said = rec && changed(rec, (X.langs || ['en'])[0], L.lines.filter(l => l.say).map(l => ({ ch: l.name.split('.')[0], text: plain(l.say) })));
  if (said && said.now.length) notes.push(`the recording does not say ${said.now.length === 1 ? 'this line' : `these ${said.now.length} lines`} yet: ${said.now.slice(0, 3).map(x => `${x.ch}: "${x.text.slice(0, 60)}${x.text.length > 60 ? '...' : ''}"`).join('; ')}${said.now.length > 3 ? '; ...' : ''}`);

  const code = bad.splice(0), own = code.length ? `${key}: ${code.join('\n  ')}` : '';
  if (A.check) {
    if (!was || JSON.stringify(TL.canon(was)) !== JSON.stringify(TL.canon(T.data))) bad.push(differs(TL.FILE, was && TL.canon(was).ev, TL.canon(T.data).ev));
    const t0 = json(F(TX.FILE)); if (!t0 || JSON.stringify(Object.entries(t0.strings).sort()) !== JSON.stringify(Object.entries(X.strings).sort())) { const k = t0 && [...new Set([...Object.keys(X.strings), ...Object.keys(t0.strings)])].find(k => JSON.stringify(t0.strings[k]) !== JSON.stringify(X.strings[k])); bad.push(`src/${TX.FILE}${k ? ` (${k})` : ''}`); }
    const w0 = fs.existsSync(F(WAY)) ? fs.readFileSync(F(WAY), 'utf8') : ''; if (w0 !== W) bad.push(`src/${WAY}`);
    if (own) console.log(own);
    console.log(bad.length ? `${key}: not what the script says: ${bad.join('; ')}\n  node tools/story/score.mjs ${key} writes them (never by hand); then build` : `${key}: its files are what the script says (${L.chapters.length} chapters, ${L.end} s, ${L.ev.length} events${L.way.length ? `, ${L.way.length} places on the way` : ''})`);
  } else {
    const wrote = [], write = (n, t) => { if (!fs.existsSync(F(n)) || fs.readFileSync(F(n), 'utf8') !== t) { fs.writeFileSync(F(n), t); wrote.push('src/' + n); } };
    const faults = TL.check(T.data); if (faults.length) { console.log(`${key}: ${faults.slice(0, 8).join('\n  ')}`); return 1; }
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
