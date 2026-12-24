// Weaves src/timeline.json from the chapters' own files (src/story/<chapter>.json) and from how long the voice takes for each line (src/story/voice.json).
//   node packages/exposome3d/src/weave.mjs [--speak]     --speak: first speaks each line anew with Kokoro (tools/voice/README.md: VOICE_PYTHON, KOKORO_DIR) and writes voice.json
// A chapter's file: { "key", "lead": s before its first spoken line, "tail": s after its last, "gap": { "<line>": s more before that line }, "ev": [ ... ] }. Its spoken lines (text.json:
// <key>.<line>.say) follow one another in the order of text.json, and each has its panel line's event by itself. An event is one of the timeline's (tools/packages/AUTHORING.md, section 4) with "at" in place of
// "t": "breath", "breath+1.5", "breath-0.4" (a line's own start), "breath:3+0.2" (its third sentence), "breath>+0.3" (its end), "end-1" (the chapter's end) or a number (s into the chapter). A change of a word moves everything with it.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url)), J = f => JSON.parse(fs.readFileSync(path.join(here, f), 'utf8')), ORDER = ['morning', 'hall', 'entry', 'genome', 'pair', 'fall', 'clot', 'web', 'airway', 'europe', 'dew'];
const text = J('text.json').strings, VF = path.join(here, 'story/voice.json'), voice = fs.existsSync(VF) ? JSON.parse(fs.readFileSync(VF, 'utf8')) : {}, plain = s => s.replace(/<[^>]+>/g, '');
const spoken = Object.keys(text).filter(k => k.endsWith('.say')).map(k => k.slice(0, -4));
if (process.argv.includes('--speak')) {
  const L = spoken.map(k => plain(text[k + '.say'].en)), py = process.env.VOICE_PYTHON || 'python3', r = JSON.parse(execFileSync(py, [path.join(here, '../../../tools/voice/kokoro.py'), 'render'], { input: JSON.stringify(L), maxBuffer: 1 << 28, stdio: ['pipe', 'pipe', 'inherit'] }));
  const at = JSON.parse(execFileSync(py, [path.join(here, 'story/pauses.py')], { input: JSON.stringify(L.map((t, i) => ({ file: r[i].file, text: t }))), maxBuffer: 1 << 26, stdio: ['pipe', 'pipe', 'inherit'] }));
  for (const k in voice) delete voice[k]; spoken.forEach((k, i) => { voice[k] = [Math.round(100 * r[i].dur) / 100, ...at[i].slice(1)]; });   // (its length, and where its second, third ... sentence begins)
  fs.writeFileSync(VF, '{\n' + Object.entries(voice).map(([k, v]) => ` ${JSON.stringify(k)}: ${JSON.stringify(v)}`).join(',\n') + '\n}\n');
}
// (a story second lasts at least 1.1 s in the recording, tools/voice/narrate.mjs: so a line's place in the story is its length over that)
const PACE = 1.1, PAUSE = .8, R = x => Math.round(100 * x) / 100, old = fs.existsSync(path.join(here, 'timeline.json')) ? J('timeline.json') : {}, start = {}, ev = [], chapters = []; let a = 0;
for (const key of ORDER) {
  const c = J(`story/${key}.json`), at = {}, end = {}; let t = c.lead === undefined ? 1.4 : c.lead;
  for (const k of spoken.filter(k => k.startsWith(key + '.'))) { const l = k.slice(key.length + 1), v = [].concat(voice[k] || []), d = v[0] || plain(text[k + '.say'].en).split(/\s+/).length / 2.7; t += (c.gap || {})[l] || 0; at[l] = t; v.slice(1).forEach((q, i) => { at[l + ':' + (i + 2)] = t + (.3 + q) / PACE; }); end[l] = t + d / PACE; t = end[l] + PAUSE / PACE; }
  const len = Math.ceil(2 * (t + (c.tail === undefined ? 1.2 : c.tail))) / 2;
  const when = q => { if (typeof q === 'number') return q; const m = /^([a-z0-9]+(?::\d+)?)(>)?([+-][\d.]+)?$/.exec(q); if (!m) throw new Error(`${key}: at ${q}`); const o = m[3] ? +m[3] : 0; if (m[1] === 'end') return len + o; const b = m[2] ? end[m[1]] : at[m[1]]; if (b === undefined) throw new Error(`${key}: no line ${m[1]}`); return b + o; };
  chapters.push({ key, name: text['ch.' + key].en, a, b: a + len }); Object.assign(start, c.start || {});
  const mine = Object.keys(at).filter(l => !l.includes(':')).map(l => ({ t: at[l], on: 'panel', what: 'line', line: `${key}.${l}` }));
  for (const e of c.ev) { const { at: q, till, ...o } = e, t0 = when(q); if (till !== undefined) o.dur = R(when(till) - t0);
    if (o.what === 'label') { o.at = o.to; delete o.to; } if (o.what === 'cue' && o.spot) { o.at = o.spot; delete o.spot; }   // (a label's place is "to", a sound's "spot": "at" is the time)
    mine.push({ t: t0, ...o }); }
  for (const e of mine) { if (e.t < -.001 || e.t > len + 4) throw new Error(`${key}: an event at ${e.t} of ${len}: ${JSON.stringify(e)}`); ev.push({ ...e, t: R(a + e.t) }); }
  a += len;
}
ev.sort((x, y) => x.t - y.t);
// a param's jumps and ramps begin where the last one left it
const now = {}; for (const e of ev) if (e.what === 'ramp' || e.what === 'jump') { if (e.from === undefined) e.from = now[e.on] === undefined ? (start[e.on] || 0) : now[e.on]; now[e.on] = e.to; if (start[e.on] === undefined) start[e.on] = e.from; if (e.dur !== undefined) e.dur = R(Math.max(.05, e.dur)); }
const line = o => JSON.stringify(o).replace(/":/g, '": ').replace(/,"/g, ', "').replace(/^\{/, '{ ').replace(/\}$/, ' }'), same = old.chapters && JSON.stringify(old.chapters.map(c => [c.a, c.b])) === JSON.stringify(chapters.map(c => [c.a, c.b]));
const nar = same && old.narration ? old.narration : { about: '[seconds in the recording, story seconds], and where each chapter\'s words end: written by node tools/voice/narrate.mjs exposome3d.', sync: [[0, 0], [R(a * 1.1), a]], ends: Object.fromEntries(chapters.map(c => [c.key, R(1.1 * (c.b - 1.5))])) };
fs.writeFileSync(path.join(here, 'timeline.json'), `{\n  "v": 1,\n  "about": "One ordinary morning: its chapters and timed changes as data (tools/packages/AUTHORING.md, section 4), woven by src/weave.mjs from src/story/*.json and the voice's own lengths: edit those. Times are story seconds.",\n  "chapters": [\n${chapters.map(c => '    ' + line(c)).join(',\n')}\n  ],\n  "start": ${line(start)},\n  "narration": ${JSON.stringify(nar)},\n  "ev": [\n${ev.map(e => '    ' + line(e)).join(',\n')}\n  ]\n}\n`);
console.log(chapters.map(c => `${c.key} ${c.a}-${c.b}`).join('  '), `| ${ev.length} events, ${(a * 1.1 / 60).toFixed(1)} min spoken`);
