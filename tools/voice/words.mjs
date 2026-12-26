// A story's spoken words, and the record of the words its recording was made from (25 December 2026: a sentence changed and
// the old recording kept passed every check). narrate.mjs reads the words here before it speaks them and writes the record;
// tools/voice/check.mjs and node tools/packages/check.mjs <package> --load read them again and say which sentence changed.
//   READ                       run in the page (page.evaluate(READ, '.credits')): the running story's chapters and lines, in
//                              the language on show
//   spoken(story, lang, say)   those lines as they are read out: joined, ended, small print left out: { read, left } (say: told
//                              of a line that is never read)
//   record(src)                the record, packages/<key>/src/recording.json, or null
//   recordOf(langs, read, o)   a new record's text (o.story: READ's own, its chapters and the recording's table: the times it was made for); write(src, text)
//   offTime(rec, lang, read, CH)   what no longer comes when the recording has it: '' (nothing), or the first of it in words; null: the record does not say its times
//   changed(rec, lang, read)   what changed since the recording: { now: [{ ch, text }], gone, moved }, or null (no record)
//   told(rec, lang, read, key) the same as one message ('' where nothing changed)
// usage: node tools/voice/words.mjs <key>                    which sentences changed since the recording was made (exits 1 when any did)
//        node tools/voice/words.mjs <key> --record "<why>"   writes the record of today's words, for a recording narrate.mjs did not
//                                                            make (a person's) or an older one: only once you have heard that it says them
//        node tools/voice/words.mjs <key> --read [--app <dir>]   prints the lines read, as JSON (of another copy of the app)
// PLAYWRIGHT_MODULE and CHROMIUM_PATH as in tools/smoke.mjs.
// The record holds one fingerprint a line, by language and chapter, and the recording's own; since 26 December 2026 also when each line came in the story, where
// its chapters were, and the table the recording plays by (story seconds: a pause made longer moves the lines and leaves their words as they are). It lies in src/, which is out of the
// package's fingerprint: writing it reaches no device. A line's fingerprint leaves out what the voice does not say: spaces,
// and which form a dash, an apostrophe or a quotation mark has. How a word is pronounced (say.json) is not in it.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { fingerprint } from '../lib/fingerprint.mjs';

export const RECORD = 'recording.json';
export const SMALL = '.credits';   // (small print, never read: narrate.mjs --skip)
// the running story's chapters, cues and lines, read as tools/narration.mjs reads them
export const READ = skip => {
  const CH = HOST.cur.peek('CH').map(c => ({ key: c.key, name: c.name, a: c.a, b: c.b }));
  const lines = [], cues = [];
  // (F6: a panel line the timeline's data times, data-line="<name>", carries an empty data-at, its time the story's own:
  // its chapter's timed elements, ST.items, as tlLines and tlBuild set them; Infinity when no event times it, never shown)
  const timed = new Map();
  try { for (const it of HOST.cur.peek('typeof ST === "object" && ST && Array.isArray(ST.items) ? ST.items : []')) for (const x of it.els || []) if (x && x.el) timed.set(x.el, x.at - it.ch.a); } catch (e) { /* none */ }
  const atOf = el => (el.dataset.line && timed.has(el) ? timed.get(el) : +el.dataset.at || 0);
  for (const sec of document.querySelectorAll('section.ch')) {
    const c = CH.find(c => c.key === sec.dataset.ch);
    if (!c) continue;
    for (const el of sec.querySelectorAll('[data-at]')) cues.push(c.a + atOf(el)); // every cue, words or not
    const walk = document.createTreeWalker(sec, NodeFilter.SHOW_TEXT);
    let last = null;
    for (let n = walk.nextNode(); n; n = walk.nextNode()) {
      const p = n.parentElement;
      if (!p || p.closest('svg, script, style, button')) continue;
      const txt = n.textContent.replace(/\s+/g, ' ');
      if (!txt.trim()) { if (last) last.text += ' '; continue; }
      const at = p.closest('[data-at]'), cue = at && sec.contains(at) ? at : sec;
      // a line's own words for the voice (data-say on its cue element: a live number would be read as it stands at the
      // start, '0 steps'; empty, the line is not read)
      if (cue !== sec && cue.hasAttribute('data-say')) {
        if (!(last && last.cue === cue)) {
          last = { cue, ch: c.key, at: atOf(cue), text: cue.dataset.say || ' ', title: !!cue.closest('h1, h2, h3'), small: !!(skip && cue.closest(skip)) };
          lines.push(last);
        }
        last.p = p;
        continue;
      }
      if (last && last.cue === cue) {
        // a bold run straight into its text: a figure and its caption ('<b>23</b>chromosomes', a bold that starts with a
        // number, not a numbered step's '1 · Copy') read on, a name and its text ('<b>Shape</b>A city's layout') with a
        // colon between; a number straight into its small caption ('12<small>of 16</small>') with a space; the items of
        // one list ('<li>Proteins</li><li>Hubs</li>') with a comma
        const b = last.p !== p && /^(B|STRONG)$/.test(last.p.tagName) && /^[\p{L}\p{N}(]/u.test(txt) && /[\p{L}\p{N})%]$/u.test(last.text);
        const li = !b && last.p !== p && !!p.closest('li') && !!last.p.closest('li') && p.closest('li') !== last.p.closest('li') && !/[,.;:!?]\s*$/.test(last.text);
        const cap = !b && !li && last.p !== p && p.tagName === 'SMALL' && /^[\p{L}\p{N}(]/u.test(txt) && /[\p{L}\p{N})%]$/u.test(last.text);
        last.text += b ? (/^\s*\d/.test(last.p.textContent) && !/·/.test(last.p.textContent) ? ' ' : ': ') + txt : li ? ', ' + txt : cap ? ' ' + txt : txt;
      } else {
        last = { cue, ch: c.key, at: cue === sec ? 0 : atOf(cue), text: txt,
          title: !!p.closest('h1, h2, h3'), small: !!(skip && p.closest(skip)) };
        lines.push(last);
      }
      last.p = p;
    }
  }
  let sync = null, ends = null;
  try { sync = HOST.cur.peek('NARRATION_SYNC'); } catch (e) { /* none */ }
  try { ends = HOST.cur.peek('typeof NARRATION_ENDS === "object" ? NARRATION_ENDS : null'); } catch (e) { /* none */ }
  // (a data-line no timed element holds, ST.items unread: read at its chapter's start, said below rather than silently)
  const lost = [...document.querySelectorAll('section.ch [data-line]')].filter(el => !timed.has(el)).length;
  return { CH, cues, sync, ends, lost, lines: lines.map(l => ({ ch: l.ch, at: l.at, text: l.text.replace(/\s+/g, ' ').trim(), title: l.title, small: l.small })).filter(l => l.text) };
};
// a line ending on one of these runs on into the next (it gets a comma, not a full stop)
const FUNC = {
  en: /\b(to|of|for|and|or|the|a|an|with|from|by|in|on|at|as|than|is|are|was|were|holds)$/i,
  de: /(?<!\p{L})(zu|von|für|und|oder|der|die|das|den|dem|des|ein|eine|einen|einem|einer|mit|aus|bei|in|im|an|am|auf|als|um|bis|nach|über|durch|ist|sind|war|hat|wie)$/iu,
};
// each language's lines as they are read out: { read: [{ ch, s, text, title ... }], left: [small print and lines never read] }
export function spoken(story, lang, say = () => {}) {
  const func = FUNC[lang] || /$^/, read = [], left = [], r2 = x => Math.round(x * 100) / 100;
  for (const c of story.CH) {
    const ls = story.lines.filter(l => l.ch === c.key).map(l => Object.assign({}, l, { s: c.a + l.at })).sort((a, b) => a.s - b.s);
    const out = [];
    for (const l of ls) {
      if (l.small) { left.push(l); continue; }
      if (l.s === null || !isFinite(l.s)) { say(`"${l.text.slice(0, 40)}" never shows (no event of src/timeline.json times its panel line); not read`); left.push(l); continue; }
      if (l.s >= c.b - 0.05) { say(`"${l.text.slice(0, 40)}" at ${r2(l.s)} is after its chapter's end; not read`); left.push(l); continue; }
      const p = out[out.length - 1];
      // a line that carries on the one before ('A glimpse into the future' / 'of network medicine') is read with it
      if (p && /^\p{Ll}/u.test(l.text) && !/[.!?]$/.test(p.text)) { p.text += ' ' + l.text; p.joined = (p.joined || 0) + 1; continue; }
      out.push(Object.assign({}, l));
    }
    out.forEach((l, i) => {
      // a line without an end: a heading ends there; one that runs on (into a figure, or ending on 'to') gets a comma
      if (/[.!?:;,…]$/.test(l.text)) return;
      const n = out[i + 1];
      l.text += !l.title && ((n && /^\d/.test(n.text)) || func.test(l.text)) ? ',' : '.';
    });
    read.push(...out);
  }
  return { read, left };
}

// ------------------------------------------------------------------ the record
const plain = s => String(s).normalize('NFC').replace(/[\u2018\u2019\u201b\u2032]/g, '\'').replace(/[\u201c\u201d\u201e\u2033]/g, '"').replace(/[\u2010-\u2015\u2212]/g, '-').replace(/\s*-\s*/g, '-').replace(/\s+/g, ' ').trim();
export const lineFp = text => fingerprint(plain(text)).slice(0, 10);
export const soundFp = file => fingerprint(fs.readFileSync(file).toString('latin1'));   // (as packages/index.json lists the file)
export function record(src) {
  const f = path.join(src, RECORD);
  if (!fs.existsSync(f)) return null;
  const r = JSON.parse(fs.readFileSync(f, 'utf8'));
  if (!r || typeof r !== 'object' || !r.langs || typeof r.langs !== 'object') throw new Error(`${RECORD} is no record of a recording (langs missing): node tools/voice/narrate.mjs writes it`);
  return r;
}
// (read: { <lang>: the lines }, files: { <lang>: its recording's path from the package's folder }, base: that folder)
export function recordOf(langs, read, { files, base, how, story }) {
  const L = {}, r2 = x => Math.round(100 * x) / 100, flat = x => JSON.stringify(x).replace(/,/g, ', ').replace(/":/g, '": ');
  for (const l of langs) {
    const ch = {}, at = {};
    for (const x of read[l]) { (ch[x.ch] = ch[x.ch] || []).push(lineFp(x.text)); if (story) (at[x.ch] = at[x.ch] || []).push(r2(x.s)); }
    L[l] = { file: files[l], sound: soundFp(path.join(base, files[l])), lines: ch, at };
  }
  const about = `The words this story's recording was made from, one fingerprint a line (tools/voice/words.mjs): ${how}. Never edited by hand: tools/voice/README.md, "The words a recording was made from"`;
  const rows = Object.entries(L).map(([l, r]) => `    ${JSON.stringify(l)}: { "file": ${JSON.stringify(r.file)}, "sound": ${JSON.stringify(r.sound)}, "lines": {\n${Object.entries(r.lines).map(([k, v]) => `      ${JSON.stringify(k)}: ${JSON.stringify(v).replace(/,/g, ', ')}`).join(',\n')} }${story ? `,\n      "at": ${flat(r.at)}` : ''} }`);
  const times = story ? `,\n  "times": {\n    "about": "when each line came in (at, above), where the chapters were, and the table the recording plays by: story seconds, as it was made",\n    "chapters": ${flat(Object.fromEntries(story.CH.map(c => [c.key, [r2(c.a), r2(c.b)]])))},\n    "sync": ${flat(story.sync)},\n    "ends": ${flat(story.ends || {})}\n  }` : '';
  return `{\n  "about": ${JSON.stringify(about)},\n  "v": 1,\n  "langs": {\n${rows.join(',\n')}\n  }${times}\n}\n`;
}
export const write = (src, text) => fs.writeFileSync(path.join(src, RECORD), text);
export function changed(rec, lang, read) {
  const R = rec && rec.langs[lang];
  if (!R) return null;
  const left = new Map(), now = [], seq = [], was = Object.entries(R.lines).flatMap(([ch, a]) => a.map(h => ch + ' ' + h));
  for (const k of was) left.set(k, (left.get(k) || 0) + 1);
  for (const x of read) {
    const k = x.ch + ' ' + lineFp(x.text), n = left.get(k) || 0;
    if (n) { left.set(k, n - 1); seq.push(k); } else now.push({ ch: x.ch, text: x.text });
  }
  const gone = [...left.values()].reduce((a, b) => a + b, 0);
  return { now, gone, moved: !now.length && !gone && seq.join('|') !== was.join('|') };
}
export function offTime(rec, lang, read, CH) {
  const R = rec && rec.langs[lang], far = (a, b) => Math.abs(a - b) > .015;
  if (!R || !R.at || !rec.times) return null;
  for (const c of CH || []) { const w = rec.times.chapters[c.key]; if (!w) return `chapter ${c.key} is new`; if (far(w[0], c.a) || far(w[1], c.b)) return `chapter ${c.key} runs from ${c.a} to ${c.b} s, in the recording from ${w[0]} to ${w[1]}`; }
  // (each line against the recording's of the same words, in their order; one whose words changed is told()'s to say)
  const left = {}; for (const [ch, a] of Object.entries(R.lines)) a.forEach((h, i) => (left[ch + ' ' + h] = left[ch + ' ' + h] || []).push(R.at[ch][i]));
  const off = read.flatMap(x => { const w = (left[x.ch + ' ' + lineFp(x.text)] || []).shift(); return w !== undefined && far(w, x.s) ? [[x, w]] : []; });
  return off.length ? `${off.length} line${off.length > 1 ? 's come' : ' comes'} at another moment, first ${off[0][0].ch}'s ${JSON.stringify(off[0][0].text.slice(0, 40))} at ${Math.round(100 * off[0][0].s) / 100} s, in the recording at ${off[0][1]}` : '';
}
// (the recordings themselves: one put in by hand since the record was made is said)
export function sounds(rec, base) {
  const out = [];
  for (const [l, r] of Object.entries(rec.langs)) {
    const f = path.join(base, r.file);
    if (!fs.existsSync(f)) out.push(`src/${RECORD} is about ${r.file}, which is not there`);
    else if (soundFp(f) !== r.sound) out.push(`${r.file} is not the recording src/${RECORD} was written for${Object.keys(rec.langs).length > 1 ? ` (${l})` : ''}, so what it says is not known: once you have heard that it says today's words, node tools/voice/words.mjs <key> --record "<how you know>"`);
  }
  return out;
}
export function told(rec, lang, read, key) {
  const c = changed(rec, lang, read);
  if (!c) return '';
  const many = Object.keys(rec.langs).length > 1 ? ` (${lang})` : '', late = offTime(rec, lang, read);
  if (!(c.now.length || c.gone || c.moved)) return late ? `the times changed since the recording${many} was made (${rec.langs[lang].file}): ${late}. Make the recording again: node tools/voice/narrate.mjs ${key} (tools/voice/README.md), or put the times back` : '';
  const q = s => JSON.stringify(s.length > 400 ? s.slice(0, 397) + '...' : s), n = c.now.length;
  const what = n ? `the voice does not say ${n === 1 ? 'this line' : `these ${n} lines`} of the story: ${c.now.slice(0, 3).map(x => `${x.ch}: ${q(x.text)}`).join('; ')}${n > 3 ? `; and ${n - 3} more` : ''}${c.gone ? `; and says ${c.gone} line${c.gone > 1 ? 's' : ''} the story no longer has` : ''}`
    : c.gone ? `the voice says ${c.gone} line${c.gone > 1 ? 's' : ''} the story no longer has` : 'the story\'s lines come in another order than the voice says them';
  return `the words changed since the recording${many} was made (${rec.langs[lang].file}): ${what}. Make the recording again: node tools/voice/narrate.mjs ${key} (tools/voice/README.md), or put the words back`;
}

// ------------------------------------------------------------------ the words of a story, read from the app in dir
// { langs, read: { <lang>: the lines as read out }, left }
export async function readFrom(dir, key) {
  const { launch } = await import('../lib/browser.mjs'), { serve } = await import('../lib/serve.mjs');
  const browser = await launch('soft'), SV = await serve(dir);
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 760 } });
    await page.goto(SV.url + 'index.html');
    await page.waitForFunction(k => typeof HOST !== 'undefined' && HOST.list && (!HOST.packages || HOST.packages.state().read), key, { timeout: 60000 });
    await page.evaluate(k => { HOST.start(k); }, key);
    await page.waitForFunction(k => HOST.curKey === k && HOST.cur && !HOST.busy && document.querySelector('section.ch'), key, { timeout: 120000 });
    const LANGS = await page.evaluate(() => HOST.cur.peek('typeof LANGS !== "undefined" ? LANGS : null')), langs = LANGS || ['en'], read = {}, left = {}; let story = null;
    for (const l of langs) {
      if (LANGS) await page.evaluate(l => HOST.cur.peek(`setLang('${l}', false)`), l);
      story = await page.evaluate(READ, SMALL); const r = spoken(story, l); read[l] = r.read; left[l] = r.left;
    }
    return { langs, read, left, story };
  } finally { await browser.close(); await SV.close(); }
}
if (process.argv[1] && fs.realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { args } = await import('../lib/args.mjs'), { stories } = await import('../stories.mjs');
  const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
  const { values: V, positionals: [key] } = args({
    tool: 'tools/voice/words.mjs',
    usage: ['node tools/voice/words.mjs <key>', 'node tools/voice/words.mjs <key> --record "<why>"', 'node tools/voice/words.mjs <key> --read [--app <dir>]'],
    about: 'which sentences of a story changed since its recording was made (packages/<key>/src/recording.json)',
    flags: {
      record: { type: 'string', value: '"<why>"', help: 'writes the record of today\'s words, saying how it is known that the recording says them' },
      read: { type: 'boolean', help: 'prints the lines read, as JSON' },
      app: { type: 'string', value: '<dir>', help: 'with --read: another copy of the app' },
    },
    positionals: '<key>',
  });
  const say = m => { console.log(m); process.exit(1); };
  if (!key) say('name a story: node tools/voice/words.mjs <key> (--help)');
  if (V.read) { const r = await readFrom(path.resolve(V.app || ROOT), key); console.log(JSON.stringify(r.read)); process.exit(0); }
  const s = stories(ROOT).get(key), base = path.join(ROOT, 'packages', key), src = path.join(base, 'src');
  if (!s || !s.src || !fs.existsSync(path.join(base, 'audio', 'narration.mp3'))) say(`packages/${key} has no recording (audio/narration.mp3)`);
  const { langs, read, story } = await readFrom(ROOT, key), files = Object.fromEntries(langs.map((l, i) => [l, `audio/narration${i ? '-' + l : ''}.mp3`]));
  for (const l of langs.slice()) if (!fs.existsSync(path.join(base, files[l]))) langs.splice(langs.indexOf(l), 1);
  if (V.record) { write(src, recordOf(langs, read, { files, base, how: V.record, story })); console.log(`wrote packages/${key}/src/${RECORD} (${langs.map(l => `${l}: ${read[l].length} lines`).join(', ')})`); process.exit(0); }
  const rec = record(src);
  if (!rec) say(`packages/${key}/src/${RECORD}: none, so it is not known which words the recording was made from (--help: --record)`);
  const bad = [...sounds(rec, base), ...langs.map(l => told(rec, l, read[l], key)).filter(Boolean)];
  for (const m of bad) console.log(`packages/${key}: ${m}`);
  if (!bad.length) console.log(`packages/${key}: the recording was made from today's words (${langs.map(l => `${l}: ${read[l].length} lines`).join(', ')})`);
  process.exit(bad.length ? 1 : 0);
}
