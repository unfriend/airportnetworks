// How a story's words are said: say.json's rules (every story's, one story's in stories.<key>, another language's in its own section) and the story's own in its
// folder (packages/<key>/src/say.json: say.json's shape for one story, another language's in its own section, de; the second modularity review, row 5), so a new
// story's words need no line in tools/. tools/voice/narrate.mjs speaks a recording by them, tools/story/score.mjs --speak measures a script's lines by them.
//   const say = sayer(root, key);  say(text, 'en')  -> the words for the voice;  say(text, 'en', map) also writes down which rules it used
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url)), esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), read = f => JSON.parse(fs.readFileSync(f, 'utf8'));
export function sayer(root, key) {
  const SAY = read(path.join(HERE, 'say.json')), f = path.join(root, 'packages', key, 'src', 'say.json'), OWN = fs.existsSync(f) ? read(f) : {}, made = {};
  // say.json's English rules are at its top (global, then stories.<key>), another language's in its own section (de:
  // { global, stories }), so one language's rules never touch another's text; the story's own folder's (OWN) come first
  const tableOf = l => (l === 'en' ? SAY : SAY[l] || {});
  // the table's rules, the story's own first, the longest first: units after a number, words as whole words, symbols anywhere
  function rulesOf(l) {
    const rules = [], T = tableOf(l);
    for (const t of [(l === 'en' ? OWN : OWN[l]) || {}, (T.stories || {})[key] || {}, T.global || {}]) {
      const add = (kind, o, re) => Object.keys(o || {}).sort((a, b) => b.length - a.length).forEach(k => rules.push({ kind, k, re: re(k), to: o[k] }));
      add('units', t.units, k => new RegExp(`(\\d)\\s*${esc(k)}(?![\\p{L}\\p{N}])`, 'gu'));
      add('words', t.words, k => new RegExp(`${/^[\p{L}\p{N}]/u.test(k) ? '(?<![\\p{L}\\p{N}])' : ''}${esc(k)}${/[\p{L}\p{N}]$/u.test(k) ? '(?![\\p{L}\\p{N}])' : ''}`, 'gu'));
      add('symbols', t.symbols, k => new RegExp(esc(k), 'gu'));
      for (const k of Object.keys(t.patterns || {})) rules.push({ kind: 'patterns', k, re: new RegExp(k, 'gu'), to: t.patterns[k] });
    }
    return rules;
  }
  return (text, lang = 'en', said = new Map()) => {
    let s = text;
    for (const r of made[lang] || (made[lang] = rulesOf(lang))) {
      if (r.kind === 'patterns') { if (r.re.test(s)) said.set(r.k, r.to); r.re.lastIndex = 0; s = s.replace(r.re, r.to); continue; }
      s = s.replace(r.re, (...m) => { said.set(r.k, r.to); return r.kind === 'units' ? `${m[1]} ${r.to}` : r.to; });
    }
    return s.replace(/\s+/g, ' ').replace(/\s+([,.;:!?)])/g, '$1').replace(/\(\s+/g, '(').trim();
  };
}
