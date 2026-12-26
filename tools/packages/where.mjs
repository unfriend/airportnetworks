// Where a line of a story's running program comes from (25 December 2026): an error names a line of main.js as the shell put
// it together (its own code with the engine's parts and the kit in it: thousands of lines no author wrote), and an author
// needs the file and line to open: packages/<key>/src/sets/ring.js:41, or the engine's part that failed and the author's
// own line that called it.
//   const W = sources({ base, root, name, slim, show })   the story's sources and the shared ones, read once (slim: tools/engine/slim.mjs's
//                           function for a story written slim, else null; show: how the package's folder is written, packages/<key>)
//   W.at(lines, n)          line n (from 1) of the program lines: { file, line, part, own } or null where no line of a source is like it
//   W.stack(text, lines)    an error's stack ('at fn (http://.../main.js:120:5)'): its message, then ' (<place>)', read off
//                           the first line of the story's own in it; '' for a stack that names no line of the program
// A program is its sources one after another, so a line is found by its text and, where several lines read alike, by the
// longest run of the lines round it that read alike too.
import fs from 'fs';
import path from 'path';

const NEAR = 40;   // (as many lines looked at above and below a line that is found more than once)
export function sources({ base, root, name, slim, show = `packages/${name}` }) {
  const list = [], add = (file, name, own) => { try { list.push({ show: name, own, lines: fs.readFileSync(file, 'utf8').split('\n') }); } catch (e) { /* unreadable: left out */ } };
  const js = d => { const p = path.join(base, 'src', d); if (fs.existsSync(p)) for (const f of fs.readdirSync(p).sort()) if (f.endsWith('.js')) add(path.join(p, f), `src/${d ? d + '/' : ''}${f}`, true); };
  js('sets'); js('engine'); js('');
  // (a set another story's build takes: packages/<owner>/src/sets/<set>.js; then the engine's own files)
  const pk = path.join(root, 'packages'), eng = path.join(root, 'tools', 'engine');
  if (fs.existsSync(pk)) for (const k of fs.readdirSync(pk)) { const d = path.join(pk, k, 'src', 'sets'); if (k !== name && fs.existsSync(d)) for (const f of fs.readdirSync(d)) if (f.endsWith('.js')) add(path.join(d, f), `packages/${k}/src/sets/${f}`, false); }
  if (fs.existsSync(eng)) for (const d of [eng, path.join(eng, 'defaults'), path.join(eng, 'defaults', 'film')]) if (fs.existsSync(d)) for (const f of fs.readdirSync(d).sort()) if (/^(e\d.*|kit)\.js$/.test(f)) add(path.join(d, f), path.relative(root, path.join(d, f)).split(path.sep).join('/'), false);
  // (a story written slim, tools/engine/slim.mjs: each of its own files made so too, with the line each slim line comes from)
  if (slim) for (const e of list.slice()) if (!/^tools\/engine\/(?:e\d|kit)/.test(e.show)) try { const s = slim(e.lines.join('\n').replace(/^export (?=const |let |function |class )/gm, ''), { where: true }); list.push({ show: e.show, own: e.own, lines: s.text.split('\n'), from: s.lines }); } catch (x) { /* as written alone */ }
  const index = new Map();
  for (const e of list) e.lines.forEach((l, i) => { const t = l.trim(); if (t) { const a = index.get(t); if (a) a.push([e, i]); else index.set(t, [[e, i]]); } });
  const same = (a, b) => a !== undefined && b !== undefined && a.trim() === b.trim();
  const at = (lines, n) => {
    const t = (lines[n - 1] || '').trim(), hits = t ? index.get(t) : null;
    // (a line the story's build wrote anew, as soil3d's slices do: beside the nearest line that is one of a source)
    if (!hits) { for (let d = 1; d <= NEAR; d++) for (const j of [n - d, n + d]) if (index.has((lines[j - 1] || '').trim()) && (lines[j - 1] || '').trim().length > 11) return { ...at(lines, j), near: true }; return null; }
    let best = null, top = -1;
    for (const [e, i] of hits) {
      let run = 0;
      if (hits.length > 1) { for (let d = 1; d <= NEAR && same(lines[n - 1 - d], e.lines[i - d]); d++) run++; for (let d = 1; d <= NEAR && same(lines[n - 1 + d], e.lines[i + d]); d++) run++; }
      const score = 2 * run + (e.own ? 1 : 0);
      if (score > top) { top = score; best = [e, i]; }
    }
    const [e, i] = best;
    let part = '';
    if (/^tools\/engine\/e\d/.test(e.show)) for (let j = i; j >= 0 && !part; j--) part = (/^\/\/#part (\S+)/.exec(e.lines[j]) || [])[1] || '';
    return { file: e.show, line: (e.from ? e.from[i] : i) + 1, part, own: e.own };
  };
  const say = p => (p.near ? 'near ' : '') + (p.own ? `${show}/${p.file}` : p.file) + ':' + p.line + (p.part ? ` (the engine's part ${p.part})` : '');
  const stack = (text, lines) => {
    const seen = [];
    for (const l of String(text).split('\n')) {
      // (a line of the program itself: not one of an eval, whose place is the page's peek)
      const m = !/eval at/.test(l) && /(?:at |@)(?:(.*?) ?\()?[^()\s]*\/(?:main|aside)\.js(?:\?[^:]*)?:(\d+):\d+\)?\s*$/.exec(l), p = m && at(lines, +m[2]);
      if (p) seen.push(p);
    }
    if (!seen.length) return '';
    const own = seen.find(p => p.own);
    return own && own !== seen[0] ? `${say(seen[0])}, called from ${say(own)}` : say(seen[0]);
  };
  return { at, stack, say };
}
