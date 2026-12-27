// The words of the panel and the places they speak of (text.json, src/ways/): every place has its names, every card is short enough to be read standing, stands at its own place and begins only where its thing can be seen.
//   node packages/inside/src/test-words.mjs [-v]
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url)), read = f => fs.readFileSync(path.join(here, f), 'utf8').replace(/^if \(typeof module !== 'undefined'\).*$/gm, ''), V = process.argv.includes('-v');
const WAYS = vm.runInNewContext(`${read('sets/tree.js')}\n${fs.readdirSync(path.join(here, 'ways')).filter(f => f.endsWith('.js')).sort().map(f => read('ways/' + f)).join('\n')}\nWAYS`, { Math, Float64Array, Map, Object, Array, Error, console, Infinity, NaN });
const J = JSON.parse(read('text.json')), S = J.strings || J, t = k => (S[k] && (S[k].en === undefined ? S[k] : S[k].en)), CARDS = [[99, 'earth'], [6.2, 'austria'], [4.7, 'vienna'], [3.05, 'park'], [1, 'hall']], SEEN = .3;
let bad = 0, n = 0; const ok = (c, m) => { n++; if (!c) { bad++; console.log('  FAIL ' + m); } else if (V) console.log('  ok   ' + m); };
// a card: at most three sentences and 180 letters, one fact and one line on what is measured, no German word
function card(k) {
  const g = p => t(`card.${k}.${p}`), sent = s => (s.match(/[.!?](?=\s|$)/g) || []).length; if (k !== 'hall' && k !== 'park') ok(g('title') || t('stop.' + k), `${k}: a title`); if (g('title')) ok(g('title').length <= 32, `${k}: a short title (${g('title').length})`);
  ok(g('text') && g('text').length <= 180 && sent(g('text')) <= 3, `${k}: words one can read standing (${(g('text') || '').length} letters, ${sent(g('text') || '')} sentences)`); if (g('fact')) ok(g('fact').length <= 50 && !g('fact').includes('\n'), `${k}: one fact in one line (${g('fact').length})`);
  ok(g('is') && g('is').length <= 68, `${k}: one line on what is measured and what is drawn (${(g('is') || '').length})`); for (const p of ['title', 'text', 'fact', 'is', 'src']) if (g(p)) ok(!/Datenquelle|bearbeitet|\bacross about\b/i.test(g(p)), `${k}: plain English (${p})`);
}
for (const [, k] of CARDS) card(k);
for (const o in WAYS) {
  const W = WAYS[o]; ok(t('organ.' + o), `${o}: its name`); if (W.short) continue; card(o); const C = W.cards || [], stops = W.stops || {};
  const at = (lw, f) => { let k = lw < -SEEN ? o : 'hall'; for (const [l, c, g] of C) if (lw < l && (!g || g === f)) k = c; return k; };
  for (const [, k] of C) card(k);
  for (const s in stops) {
    const p = s.split('/'), name = p.pop(), f = p[0] || '', k = o + '.' + name, c = at(stops[s], f); ok(t('stop.' + k) && t('stop.' + k).length <= 13, `${k}: a short name on the ladder (${t('stop.' + k)})`); ok(t('to.' + k), `${k}: its name on the button`);
    if (C.some(q => q[1] === k)) ok(c === k, `${k}: at its own place its own card (${c})`); else ok(c !== o, `${k}: a card of the way, not the whole organ's (${c})`);
  }
  // (a card's place lies no more than a tenfold and a bit below where the card begins: from farther off its thing is a speck)
  for (const [l, k, g] of C) { const s = Object.keys(stops).find(q => q.split('/').pop() === k.split('.')[1]); if (s) ok(stops[s] < l && l - stops[s] <= 1.35, `${k}: begins ${(l - stops[s]).toFixed(2)} above its place${g ? ' on ' + g : ''}`); }
  for (const s in W.tags || {}) { ok(s === o || Object.keys(stops).some(q => q.split('/').pop() === s), `${o}: names at a place there is (${s})`); ok(W.tags[s].length <= 3, `${o}.${s}: at most three names`); for (const q of W.tags[s]) ok(t('tag.' + q[2]) && t('tag.' + q[2]).length <= 22 && (typeof q[1] === 'function' || (Array.isArray(q[1]) && q[1].length === 3)) && (q[3] === 1 || q[3] === -1), `${o}.${s}: ${q[2]}`); }
}
console.log(bad ? `test-words: ${bad} of ${n} FAILED` : `test-words: ok (${n})`); process.exitCode = bad ? 1 : 0;
