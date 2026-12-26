// node tools/story/score.mjs <key> --import: a script (src/script.mjs) written from a timeline.json and a text.json that were made by hand or by a tool long gone,
// so that the same timeline comes back. What it cannot know is which line a movement belongs to: it takes the line being said, and in the silence before a line
// that one ("line-1.2"). So read the script once, and hang elsewhere what belongs elsewhere; the times stay as they are, node tools/story/score.mjs <key> --check says so.
import fs from 'node:fs';
import path from 'node:path';
import { fail, shown } from './lib.mjs';
import { lay, printScript, wordsText, n2, r2, PACE, RATE } from './script.mjs';
import * as TL from '../engine/timeline.mjs';

export async function write(St, A, V) {
  const file = path.resolve(A.out || path.join(St.src, 'script.mjs')), text = JSON.parse(fs.readFileSync(path.join(St.src, 'text.json'), 'utf8')), l0 = (text.langs || ['en'])[0], T = text.strings;
  if (fs.existsSync(file)) fail(`${shown(file)} is there already: --out <file> writes another beside it`);
  if (!St.tl) fail(`${St.key} has no src/timeline.json to take a script from`);
  const D = TL.canon(St.tl), notes = new Map(TL.norm(St.tl.ev).ev.map((e, i) => [i, e.note])), order = Object.keys(T), ev = D.ev.map((e, i) => ({ ...e, i, note: notes.get(i) })), lost = [];
  // (bare: a line without words of its own, which the story's code writes: it stays an event)
  const bare = e => !word(e.line) && !word(e.line + '.say');
  const word = n => (T[n] ? T[n][l0] : ''), spoken = ev.filter(e => e.what === 'line' && word(e.line + '.say'));
  // the voice's lengths come first: the pauses between the lines are what is left
  let table = V.voiceOf(St.src); table = V.speak(St.key, { lines: spoken.map(e => ({ name: e.line, say: word(e.line + '.say') })) }, table);
  const chapters = D.chapters.map((c, k) => {
    const mine = ev.filter(e => e.t >= c.a - 1e-9 && (e.t < c.b - 1e-9 || k === D.chapters.length - 1)), L = ev.filter(e => e.what === 'line' && e.line.startsWith(c.key + '.') && !bare(e)).sort((a, b) => order.indexOf(a.line) - order.indexOf(b.line));
    const said = spoken.filter(e => e.line.startsWith(c.key + '.')).map(e => ({ e, name: e.line.slice(c.key.length + 1), at: r2(e.t - c.a), len: table[e.line][1] / RATE }));
    return { c, long: r2(c.b - c.a), mine, L, said, lines: [], on: {} };
  });
  // the rhythm: the lead most chapters have, the shortest silence between two lines, the tail that fits most chapters (their lengths rounded up to half a second where all are)
  const most = L => { const n = new Map(); for (const x of L) n.set(x, (n.get(x) || 0) + 1); return [...n].sort((a, b) => b[1] - a[1])[0]; }, gaps = chapters.flatMap(x => x.said.slice(1).map((s, i) => s.at - x.said[i].at - x.said[i].len));
  const lead = (most(chapters.filter(x => x.said.length).map(x => x.said[0].at)) || [PACE.lead])[0], after = gaps.length ? Math.max(0, Math.floor(100 * Math.min(...gaps) + 1e-6) / 100) : PACE.after, round = chapters.every(x => Math.abs(2 * x.long - Math.round(2 * x.long)) < 1e-6) ? .5 : 0;
  const rest = x => { const s = x.said[x.said.length - 1]; return x.long - (s ? s.at + s.len : 0); }, fits = (x, t) => (round ? rest(x) - t >= -1e-9 && rest(x) - t < round - 1e-6 : Math.abs(rest(x) - t) < .005), // (to the hundredth that gives the chapter's length back)
    exact = x => [r2(rest(x)), r2(rest(x) - .01), r2(rest(x) + .01)].find(t => { const s = x.said[x.said.length - 1]; return r2((s ? s.at + s.len : 0) + t) === x.long; }), tails = chapters.map(x => (round ? undefined : exact(x)) || r2(Math.floor(100 * rest(x)) / 100)), tail = tails.slice().sort((a, b) => chapters.filter(x => fits(x, b)).length - chapters.filter(x => fits(x, a)).length)[0];
  if (gaps.some(g => g < 0)) lost.push('some lines begin before the voice has ended the line before');
  const now = { ...D.start }, off = (o, p = '') => `${p}${o ? (o > 0 ? '+' : '-') + n2(Math.abs(o)) : ''}`;
  for (const x of chapters) {
    const { c, said } = x, hang = t => {
      const r = r2(t - c.a), i = said.reduce((k, s, j) => (s.at <= r + 1e-9 ? j : k), -1);
      if (i < 0) return ['begin', r];
      const s = said[i], n = said[i + 1], over = r >= s.at + s.len - .3 && r > s.at;
      return !n && over ? ['end', r2(r - x.long)] : n && r > s.at && (over || n.at - r <= 1) ? [n.name, r2(r - n.at)] : [s.name, r2(r - s.at)];
    };
    const put = (e, it) => { const [g, o] = hang(e.t); (x.on[g] = x.on[g] || []).push([o, ...it]); }, late = new Set();
    // (a line's own event comes first at its moment: where the file has another before it, the script says "line" there)
    for (const l of x.mine) if (l.what === 'line' && x.mine.some(e => e.t === l.t && e.i < l.i && e.what !== 'line')) late.add(l.i);
    for (const e of x.mine) {
      const note = e.note ? [e.note] : [], where = `${e.set}.${e.view || e.at}`;
      if (e.what === 'line' && bare(e)) { const { t, i, note: n, ...o } = JSON.parse(JSON.stringify(e)); put(e, ['ev', o]); }
      else if (e.what === 'line') { if (!e.line.startsWith(c.key + '.')) put(e, ['line', e.line, ...(e.dur === undefined ? [] : [e.dur])]); else if (late.has(e.i) || e.dur !== undefined) put(e, ['line', ...(hang(e.t)[0] === e.line.slice(c.key.length + 1) && e.dur === undefined ? [] : [e.line.slice(c.key.length + 1)]), ...(e.dur === undefined ? [] : [e.dur])]); }
      else if (e.what === 'ramp' || e.what === 'jump' || e.what === 'key') {
        const v = now[e.on] === undefined ? 0 : now[e.on], more = e.what !== 'key' && v !== e.from ? [{ from: e.from, ...(e.note ? { note: e.note } : {}) }] : note;
        // (one that runs on past the story's end is no 'move' a script may say: it stays the event it is)
        if (e.what === 'ramp' && e.t + e.dur > D.chapters[D.chapters.length - 1].b + .05) { const { t, i, ...o } = JSON.parse(JSON.stringify(e)); put(e, ['ev', o]); now[e.on] = e.to; continue; }
        put(e, e.what === 'ramp' ? ['move', e.on, e.dur, e.to, ...more] : e.what === 'jump' ? ['jump', e.on, e.to, ...more] : ['key', e.on, e.v, ...note]); now[e.on] = e.what === 'key' ? e.v : e.to;
      } else if (e.what === 'cam' && e.view) { const { spin, ease, nudge } = e, o = JSON.parse(JSON.stringify({ spin, ease, nudge })); put(e, ['view', where, ...(Object.keys(o).length ? [{ ...o, ...(e.note ? { note: e.note } : {}) }] : note)]); }
      else if (e.what === 'show' || e.what === 'hide') put(e, [e.what, e.on, ...(e.dur === undefined && !e.note ? [] : [e.dur]), ...note]);
      else if (e.what === 'label' && typeof e.at === 'string' && !e.note) put(e, ['label', where, e.dur, e.html, ...(e.cls ? [e.cls] : [])]);
      else if (e.what === 'cue' && (e.at === undefined || typeof e.at === 'string') && !(e.at && !e.set)) put(e, ['sound', e.name, ...(e.set ? [e.at ? where : e.set + '.'] : []), ...(e.opt ? [e.opt] : []), ...note]);
      else { const { t, i, ...o } = JSON.parse(JSON.stringify(e)); put(e, ['ev', o]); }
    }
    if (said.length && said[0].at !== lead) x.lead = said[0].at;
    if (!fits(x, tail)) x.tail = tails[chapters.indexOf(x)];
    for (const e of x.L) {
      const name = e.line.slice(c.key.length + 1), i = said.findIndex(s => s.name === name), l = { name, panel: word(e.line), say: word(e.line + '.say') || '', pause: 0 };
      if (i >= 0 && said[i + 1]) { const at = r2(said[i].at + said[i].len + after); l.pause = Math.max(0, r2(said[i + 1].at - at)); for (const p of [l.pause, r2(l.pause + .01), r2(Math.max(0, l.pause - .01))]) if (r2(said[i].at + table[e.line][1] / RATE + after + p) === said[i + 1].at) { l.pause = p; break; } }
      if (i < 0 && e.dur === undefined && x.mine.includes(e) && !late.has(e.i)) { const [g, o] = hang(e.t); l.at = off(o, g); }
      x.lines.push(l);
    }
    const names = ['begin', ...x.lines.map(l => l.name), 'end']; x.on = Object.fromEntries(names.filter(n => x.on[n]).map(n => [n, x.on[n]]));
  }
  const S = { pace: { lead, after, tail, round }, start: D.start, chapters: chapters.map(x => ({ key: x.c.key, name: x.c.name, ...(x.lead !== undefined ? { lead: x.lead } : {}), ...(x.tail !== undefined ? { tail: x.tail } : {}), lines: x.lines, on: x.on })) };
  const back = S => TL.canon({ v: 1, ...lay({ ...S, chapters: S.chapters.map(({ lines, ...c }) => ({ ...c, words: wordsText(lines) })) }, V.lookup(table)) }), same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  // (the start values the script would work out by itself are left out)
  { const { start, ...bare } = S, B = back(bare); if (same(B.start, D.start)) delete S.start; else if (!same(back(S).start, D.start)) S.start = { ...start, rest: 'set' }; else { const s = Object.fromEntries(Object.entries(start).filter(([, v]) => v !== 0)); if (same(back({ ...S, start: s }).start, D.start)) S.start = s; } }
  const L = lay({ ...S, chapters: S.chapters.map(({ lines, ...c }) => ({ ...c, words: wordsText(lines) })) }, V.lookup(table)), B = TL.canon({ v: 1, ...L });
  fs.writeFileSync(file, printScript(S, `// ${St.sj.title}, line by line: what the panel shows, what the voice says, and what moves while it does (how to write one: tools/story/README.md, "The script").\n// After a change: node tools/story/score.mjs ${St.key} --speak, then node packages/${St.key}/src/build.mjs. Written from timeline.json by --import: which line a movement hangs on\n// was worked out from its time, so hang it elsewhere where it belongs elsewhere.`));
  const vf = path.join(A.out ? path.dirname(file) : St.src, 'voice.json'); fs.writeFileSync(vf, V.voiceText(St.key, table));
  // (a script's times have two decimals. A moment or a length the timeline had to the thousandth comes back rounded, up to 0.005 s off: no difference, but said)
  const TIMES = ['t', 'dur', 'a', 'b'], alike = (x, y) => !!x && !!y && [...new Set([...Object.keys(x), ...Object.keys(y)])].every(k => (TIMES.includes(k) && typeof x[k] === 'number' && typeof y[k] === 'number' ? Math.abs(x[k] - y[k]) <= .0051 : same(x[k], y[k])));
  const like = (a, b) => (Array.isArray(a) ? a.length === b.length && a.every((x, i) => alike(x, b[i])) : same(a, b)), diff = ['chapters', 'start', 'ev'].filter(f => !like(B[f], D[f]));
  const rounded = diff.length ? 0 : D.ev.filter((e, i) => !same(e, B.ev[i])).length + D.chapters.filter((c, i) => !same(c, B.chapters[i])).length;
  console.log(`wrote ${shown(file)} and ${shown(vf)}: ${S.chapters.length} chapters, ${spoken.length} spoken lines, ${ev.length} events`);
  if (L.bad.length) console.log(`  faults:\n  ${L.bad.slice(0, 12).join('\n  ')}`);
  for (const w of lost) console.log('  ' + w);
  if (!diff.length) console.log(`the timeline it gives is the same, event for event${rounded ? `; ${rounded} of its times had three decimals and are rounded to two, at most 0.005 s off` : ''}`);
  else { const n = D.ev.filter((e, i) => !alike(e, B.ev[i])).length, i = D.ev.findIndex((e, i) => !alike(e, B.ev[i])); console.log(`the timeline it gives is not the same: ${diff.join(', ')}${diff.includes('ev') ? ` (${n} of ${D.ev.length} events; first ${JSON.stringify(D.ev[i])}, now ${JSON.stringify(B.ev[i])})` : ''}${diff.includes('chapters') ? ` ${JSON.stringify(B.chapters.find((c, i) => !same(c, D.chapters[i])))}` : ''}`); }
  return diff.length || L.bad.length ? 1 : 0;
}
