// The hand-drawn maps of the app (19 December 2026): docs/maps/<name>.svg, drawn by hand in the one style docs/maps/kit.css,
// and their pictures docs/maps/<name>.png, the form a person and GitHub look at (docs/maps/README.md: what each map is for
// and the drawing rules). A map states numbers and names that go stale; docs/maps/facts.json says, for each, the words on
// the map and a probe that reads today's value from the tree. Not part of the app: no VERSION bump, nothing in sw.js.
// usage (from anywhere): node tools/docs/maps.mjs [--check | --measure [name] | --measure --page <file> | --render [name]] [--root <dir>]
//   (no flag)   prints the maps, their facts and what each flag would do; writes nothing
//   --check     Node only, well under a second, no browser: the lint (each map one <svg class="map" viewBox="0 0 1280 800"
//               role="img" aria-label>, only kit.css's classes, no <style>, <script>, <foreignObject>, <image>, no
//               transform, no colour or font written by hand, only the kit's ids ah and dots) and the facts (every probe's
//               value the one the map prints; every number and file name on a map covered by a fact or by the allow-list).
//               Each picture must carry the stamp of the svg and kit.css it was drawn from (a tEXt chunk --render writes).
//               Exit 1 with the list, naming the map, the words, today's value and the probe.
//   --measure   the maps (or one) in headless Chromium (tools/lib/browser.mjs) with B612 from fonts/: every text inside
//               its box with room to spare, no two texts touching, chips inside panels, pills clear of panels, no arrow
//               through a panel or a text, nothing near the edge. Exit 1 with the breaches.
//   --measure --page <file>   the same rules on each svg.map of a page of the tree as served (architecture.html: the
//               maps inline there, node tools/docs/arch.mjs), light and dark, each element's computed look the same as on
//               the map's own page, and at 420 px wide no sideways scroll of the page, only inside each map's box
//   --render    measures first and refuses to write the picture of a map that breaks a rule; then docs/maps/<name>.png,
//               2560 px wide, the dark look.
//   --root      another tree (tools/docs/test-maps.mjs): its docs/maps/ and its files for the probes.
// Every text is B612 (fonts/), the small print and file names too: the kit's mono token names B612, so a picture is the
// same on every machine (no system monospace).
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import zlib from 'zlib';
import { fileURLToPath, pathToFileURL } from 'url';

const args = process.argv.slice(2);
const opt = k => { const i = args.indexOf(k); return i >= 0 && args[i + 1] && !args[i + 1].startsWith('--') ? args[i + 1] : null; };
const root = path.resolve(opt('--root') || path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..'));
const mode = ['--check', '--measure', '--render'].find(f => args.includes(f)) || null;
const only = mode && mode !== '--check' ? opt(mode) : null;
const DIR = 'docs/maps', R = f => path.join(root, f), read = f => fs.readFileSync(R(f), 'utf8');
const KIT_IDS = { marker: ['ah'], pattern: ['dots'] };   // the example's <defs>: the arrowhead and the dot pattern
const n3 = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
const ent = s => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&#(\d+);/g, (m, d) => String.fromCodePoint(+d)).replace(/&amp;/g, '&');
const attrs = s => Object.fromEntries([...s.matchAll(/([\w:-]+)="([^"]*)"/g)].map(m => [m[1], m[2]]));

const isDir = f => { try { return fs.statSync(f).isDirectory(); } catch { return false; } };

// ---- the picture's stamp: --render writes into each png a tEXt chunk "maps-source" with the sha256 of the svg and kit.css
// it was drawn from; --check reads it back, so an svg (or the kit) changed without --render turns the check red
const STAMP = 'maps-source';
const sourceHash = name => 'sha256:' + crypto.createHash('sha256').update(read(`${DIR}/${name}.svg`) + '\n' + read(`${DIR}/kit.css`)).digest('hex');
function chunk(type, data) {
  const t = Buffer.from(type, 'latin1'), len = Buffer.alloc(4), crc = Buffer.alloc(4);
  len.writeUInt32BE(data.length); crc.writeUInt32BE(zlib.crc32(Buffer.concat([t, data])) >>> 0);
  return Buffer.concat([len, t, data, crc]);
}
function stampOf(buf) {   // the stamp's value, or null
  for (let i = 8; i + 8 <= buf.length;) {
    const len = buf.readUInt32BE(i), type = buf.toString('latin1', i + 4, i + 8), data = buf.subarray(i + 8, i + 8 + len);
    if (type === 'tEXt') { const z = data.indexOf(0); if (z > 0 && data.toString('latin1', 0, z) === STAMP) return data.toString('latin1', z + 1); }
    if (type === 'IEND') break;
    i += 12 + len;
  }
  return null;
}
function stamped(buf, value) {   // the png with its stamp put in just before IEND (an old stamp left out)
  const out = [buf.subarray(0, 8)];
  for (let i = 8; i + 8 <= buf.length;) {
    const len = buf.readUInt32BE(i), type = buf.toString('latin1', i + 4, i + 8), whole = buf.subarray(i, i + 12 + len);
    if (type === 'IEND') out.push(chunk('tEXt', Buffer.from(STAMP + '\0' + value, 'latin1')));
    if (!(type === 'tEXt' && stampOf(Buffer.concat([buf.subarray(0, 8), whole])) !== null)) out.push(whole);
    i += 12 + len;
  }
  return Buffer.concat(out);
}
function pictures(names) {
  const bad = [];
  for (const n of names) {
    const f = R(`${DIR}/${n}.png`);
    if (!fs.existsSync(f)) { bad.push(`${n}: no picture ${DIR}/${n}.png (run node tools/docs/maps.mjs --render ${n})`); continue; }
    const s = stampOf(fs.readFileSync(f));
    if (s !== sourceHash(n)) bad.push(`${n}: ${DIR}/${n}.png ${s ? 'was drawn from another svg or kit.css' : 'carries no stamp of its source'} (run node tools/docs/maps.mjs --render ${n} and commit the picture with the svg)`);
  }
  return bad;
}

const mapNames = () => fs.readdirSync(R(DIR)).filter(f => f.endsWith('.svg')).map(f => f.slice(0, -4)).sort();
const kitClasses = () => new Set([...read(`${DIR}/kit.css`).replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/([^{}]+)\{/g)]
  .flatMap(m => [...m[1].matchAll(/\.([a-zA-Z][\w-]*)/g)].map(x => x[1])));

// ---- the map as Node reads it: its texts in order (with the chip each sits in), joined into one stream
function parse(svg) {
  const texts = [], chips = [];
  for (const m of svg.matchAll(/<rect\b([^>]*)>|<text\b([^>]*)>([\s\S]*?)<\/text>/g)) {
    if (m[1] !== undefined) { const a = attrs(m[1]); if (/\bchip\b/.test(a.class || '')) chips.push({ cls: a.class, x: +a.x, y: +a.y, w: +a.width, h: +a.height }); continue; }
    const a = attrs(m[2]), x = +a.x, y = +a.y;
    const chip = chips.filter(c => x >= c.x && x <= c.x + c.w && y >= c.y && y <= c.y + c.h).pop();
    texts.push({ cls: a.class || '', s: ent(m[3]).trim(), chip: chip ? chip.cls : null });
  }
  let at = 0; const parts = [];
  for (const t of texts) { if (/\btag\b/.test(t.cls)) continue; t.at = at; parts.push(t.s); at += t.s.length + 1; }
  return { texts, stream: parts.join(' ') };
}

function lint(name, svg, kit) {
  const bad = [], say = m => bad.push(`${name}: ${m}`);
  const opens = [...svg.matchAll(/<svg\b([^>]*)>/g)];
  if (opens.length !== 1) say(`holds ${opens.length} <svg> elements; a map is exactly one`);
  else {
    const a = attrs(opens[0][1]);
    if (a.class !== 'map') say(`its <svg> has class "${a.class || ''}"; it must be "map"`);
    if (a.viewBox !== '0 0 1280 800') say(`its viewBox is "${a.viewBox || ''}"; it must be "0 0 1280 800"`);
    if (a.role !== 'img') say('its <svg> needs role="img"');
    if (!(a['aria-label'] || '').trim()) say('its <svg> needs an aria-label that says what the map shows');
    else if (/\d/.test(a['aria-label'])) say('its aria-label holds a number: no fact can check it there, so the label says what the map shows in words without counts');
  }
  for (const m of svg.matchAll(/<(style|script|foreignObject|image|use|a)\b/gi)) say(`has a <${m[1]}>: a map holds native shapes and <text> only`);
  for (const m of svg.matchAll(/\s((?:xlink:)?href)="/g)) say(`has a ${m[1]} attribute: a map refers to nothing outside itself`);
  for (const m of svg.matchAll(/url\((?!#)([^)]*)\)/g)) say(`has url(${m[1]}): only url(#id) of the kit's ids`);
  for (const m of svg.matchAll(/\s([\w-]*[tT]ransform)="/g)) say(`has a ${m[1]} attribute: no transform, draw at the place itself`);
  for (const m of svg.matchAll(/\s(style|font-size|font-family|font-weight|font-style)="([^"]*)"/g)) say(`has ${m[1]}="${m[2]}" written by hand: every size and font comes from a class of kit.css`);
  for (const m of svg.matchAll(/\s(fill|stroke|color|stop-color|flood-color|lighting-color)="([^"]*)"/g))
    if (!/^url\(#[\w-]+\)$/.test(m[2]) && m[2] !== 'none') say(`has ${m[1]}="${m[2]}" written by hand: every colour comes from a class of kit.css`);
  for (const m of svg.matchAll(/\sclass="([^"]*)"/g)) for (const c of m[1].split(/\s+/).filter(Boolean)) if (!kit.has(c)) say(`uses the class "${c}", which kit.css does not define`);
  const ids = Object.values(KIT_IDS).flat();
  for (const m of svg.matchAll(/<(\w+)\b[^>]*\sid="([^"]*)"/g)) {
    const want = KIT_IDS[m[1]];
    if (!want || !want.includes(m[2])) say(`has <${m[1]} id="${m[2]}">: the only ids are the kit's, marker ${KIT_IDS.marker.join(', ')} and pattern ${KIT_IDS.pattern.join(', ')}`);
  }
  for (const m of svg.matchAll(/url\(#([\w-]+)\)/g)) if (!ids.includes(m[1])) say(`refers to url(#${m[1]}), which is not one of the kit's ids`);
  return [...new Set(bad)];
}

// ---- the probes: today's value of a fact, from the tree, without running a test or a browser
async function probe(p, fact) {
  if (p.count !== undefined) { const re = new RegExp(p.match || ''); return fs.readdirSync(R(p.count), { withFileTypes: true }).filter(d => re.test(d.name) && (!p.dirs || isDir(path.join(R(p.count), d.name)))).length; }
  if (p.keys !== undefined) {
    const o = JSON.parse(read(p.keys)), re = new RegExp(p.match || '');
    return Object.keys(o).filter(k => re.test(k) && (!p.has || (o[k] && o[k][p.has] !== undefined)) && (!p.lacks || !(o[k] && o[k][p.lacks] !== undefined))).length;
  }
  if (p.read !== undefined) {
    const s = read(p.read), get = p.get || 'match', flags = p.flags || '';
    if (get === 'count') return [...s.matchAll(new RegExp(p.re, flags.includes('g') ? flags : flags + 'g'))].length;
    if (get === 'all') return [...s.matchAll(new RegExp(p.re, flags.includes('g') ? flags : flags + 'g'))].map(m => m[1] !== undefined ? m[1] : m[0]);
    const m = s.match(new RegExp(p.re, flags));
    if (get === 'test') return !!m;
    if (!m) return null;
    const v = m[1] !== undefined ? m[1] : m[0];
    if (get === 'items') return [...v.matchAll(new RegExp(p.items, 'g'))].length;
    return /^\d+$/.test(v) ? +v : v;
  }
  if (p.exists !== undefined) return p.dir ? isDir(R(p.exists)) : fs.existsSync(R(p.exists));
  if (p.cheap !== undefined) { const { CHECKS } = await import(pathToFileURL(R(p.cheap)).href); return CHECKS.filter(c => c.check && !c.browser && !c.slow).length; }
  if (p.saidIn !== undefined) {
    const row = read(p.saidIn).split('\n').find(l => l.startsWith(p.row));
    if (!row) return `no row with ${p.row}`;
    const v = String(fact.value), has = w => new RegExp(`(^|[^\\d,])${w}([^\\d,]|$)`).test(row);
    return has(v) || has(n3(v)) ? fact.value : `not said in that row (it says ${[...row.matchAll(/(\d[\d,]*) checks/g)].map(m => m[1]).join(', ') || 'no count'})`;
  }
  if (p.minus !== undefined) return (await probe(p.minus[0], fact)) - (await probe(p.minus[1], fact));
  throw new Error('a probe of no kind I know: ' + JSON.stringify(p));
}
const said = p => p.count !== undefined ? `entries of ${p.count}/${p.match ? ` matching /${p.match}/` : ''}${p.dirs ? ' (folders)' : ''}`
  : p.keys !== undefined ? `keys of ${p.keys}${p.match ? ` matching /${p.match}/` : ''}${p.has ? ` with ${p.has}` : ''}${p.lacks ? ` without ${p.lacks}` : ''}`
  : p.read !== undefined ? `${p.get || 'match'} of /${p.re}/ in ${p.read}${p.items ? ` (items /${p.items}/)` : ''}`
  : p.exists !== undefined ? `${p.exists}${p.dir ? ' is a folder' : ' exists'}` : p.cheap !== undefined ? `the cheap rows of ${p.cheap}`
  : p.saidIn !== undefined ? `said in ${p.saidIn}, the row that starts ${p.row}` : p.minus !== undefined ? `${said(p.minus[0])} minus ${said(p.minus[1])}` : JSON.stringify(p);
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const shows = v => (Array.isArray(v) ? v.join(', ') : typeof v === 'number' ? n3(v) : String(v));

// ---- the facts: each probe against the words on the map, and every number and name on a map covered
async function facts(maps) {
  const bad = [], F = JSON.parse(read(`${DIR}/facts.json`));
  const covers = Object.fromEntries(Object.keys(maps).map(k => [k, []]));
  for (const f of F.facts) {
    const m = maps[f.map], tag = `${f.map}: "${f.says}"`;
    if (!m) { bad.push(`facts.json names the map "${f.map}", which docs/maps/ does not hold`); continue; }
    const at = m.stream.indexOf(f.says);
    if (at < 0) { bad.push(`${tag} is not on the map (the words changed? redraw the fact in docs/maps/facts.json)`); continue; }
    covers[f.map].push({ a: at, b: at + f.says.length, v: f.value });
    if (f.names) {
      for (const w of f.names) {
        const t = m.texts.find(x => x.s === w) || (f.says.includes(w) ? { chip: null, s: w } : null);
        if (!t) bad.push(`${tag}: the name "${w}" is not a text of the map`);
        else if (f.chip && !(t.chip || '').split(/\s+/).includes(f.chip)) bad.push(`${tag}: "${w}" should sit in a chip marked ${f.chip}`);
      }
      if (typeof f.value === 'number' && f.names.length !== f.value) bad.push(`${tag}: facts.json lists ${f.names.length} names for the value ${f.value}`);
      if (Array.isArray(f.value) && !same(f.names, f.value)) bad.push(`${tag}: facts.json's names and value differ`);
    } else if (typeof f.value === 'number' || typeof f.value === 'string') {
      if (!f.says.includes(String(f.value)) && !f.says.includes(n3(f.value))) bad.push(`${tag}: the words do not hold the value ${f.value} facts.json gives`);
    }
    let now;
    try { now = await probe(f.probe, f); } catch (e) { now = 'the probe failed: ' + e.message; }
    if (!same(now, f.value)) bad.push(`${tag} says ${shows(f.value)}; today ${shows(now)} (probe: ${said(f.probe)})`);
  }
  for (const a of F.allow || []) for (const k of a.map === '*' ? Object.keys(maps) : [a.map]) {
    if (!maps[k]) continue;
    let i = -1, any = false; while ((i = maps[k].stream.indexOf(a.words, i + 1)) >= 0) { any = true; covers[k].push({ a: i, b: i + a.words.length, any: true }); }
    if (!any && a.map !== '*') bad.push(`${k}: the allow-list's "${a.words}" is not on the map (take it out of facts.json)`);
  }
  // a number (a run of digits) or a name (a path, a file with its extension, a CONSTANT_NAME) must lie inside a fact's words
  // whose value holds it (or is true: a name that exists), or inside an allowed phrase
  const TOKEN = /(?:[\w.<>-]+\/)+[\w.<>-]*|\b[\w-]+\.(?:js|mjs|json|html|css|glb|mp3|txt|md)\b|\b[A-Z][A-Z0-9]*_[A-Z0-9_]+\b|\d[\d,]*\d|\d/g;
  for (const [k, m] of Object.entries(maps)) for (const t of m.texts) {
    if (t.at === undefined) continue;
    for (const x of t.s.matchAll(TOKEN)) {
      const a = t.at + x.index, b = a + x[0].length, w = x[0].replace(/,/g, '');
      const ok = covers[k].some(c => c.a <= a && b <= c.b && (c.any || c.v === true || String(c.v).replace(/,/g, '').includes(w) || (Array.isArray(c.v) && c.v.join(' ').includes(x[0]))));
      if (!ok) bad.push(`${k}: "${x[0]}" in "${t.s}" is covered by no fact (add one to docs/maps/facts.json with its probe, or to its allow-list with the reason)`);
    }
  }
  return { bad, n: F.facts.length, allow: (F.allow || []).length };
}

// ---- the page that holds one map: the kit's style inline, B612 from fonts/ as data
function page(name, theme = 'dark') {
  const b64 = f => fs.readFileSync(R('fonts/' + f)).toString('base64');
  return `<!DOCTYPE html><html lang="en-GB" data-theme="${theme}"><head><meta charset="utf-8"><title>${name}</title><style>
@font-face { font-family: 'B612'; font-weight: 400; src: url(data:font/woff2;base64,${b64('B612-Regular.woff2')}) format('woff2'); }
@font-face { font-family: 'B612'; font-weight: 700; src: url(data:font/woff2;base64,${b64('B612-Bold.woff2')}) format('woff2'); }
${read(`${DIR}/kit.css`)}
body { margin: 0; background: var(--ground); } figure { margin: 0; width: 1280px; }
</style></head><body><figure>${read(`${DIR}/${name}.svg`)}</figure></body></html>`;
}

// the measure, in the page (from the scratch kit's check.cjs, 19 December 2026)
function measureInPage(i = 0) {
  const svg = document.querySelectorAll('svg.map')[i]; const bad = [];
  if (!svg) return ['no <svg class="map"> found'];
  if (![...document.fonts].some(f => f.family.replace(/["']/g, '') === 'B612' && f.status === 'loaded')) bad.push('the font B612 did not load');
  const R = (e) => { const r = e.getBBox(); return { x: r.x, y: r.y, w: r.width, h: r.height, x2: r.x + r.width, y2: r.y + r.height }; };
  const name = (e) => (e.textContent || '').trim().slice(0, 40);
  const rects = [...svg.querySelectorAll('rect.panel, rect.chip, rect.pill')].map((e) => ({ e, k: e.classList.contains('panel') ? 'panel' : e.classList.contains('chip') ? 'chip' : 'pill', ...R(e) }));
  const texts = [...svg.querySelectorAll('text')].map((e) => ({ e, cls: e.getAttribute('class') || '', ...R(e) }));
  const inside = (a, b, pad) => a.x >= b.x + pad - 0.01 && a.x2 <= b.x2 - pad + 0.01 && a.y >= b.y + 1 && a.y2 <= b.y2 - 1;
  const hit = (a, b, t = 0) => a.x < b.x2 - t && a.x2 > b.x + t && a.y < b.y2 - t && a.y2 > b.y + t;
  for (const t of texts) {
    if (!t.w) { bad.push('empty text'); continue; }
    const cx = t.x + t.w / 2, cy = t.y + t.h / 2;
    const box = rects.filter((r) => cx >= r.x && cx <= r.x2 && cy >= r.y && cy <= r.y2).sort((a, c) => a.w * a.h - c.w * c.h)[0];
    if (t.x < 24 || t.x2 > 1256 || t.y < 16 || t.y2 > 784) bad.push(`text outside the picture's margin: "${name(t.e)}" (${Math.round(t.x)} to ${Math.round(t.x2)}, ${Math.round(t.y)} to ${Math.round(t.y2)})`);
    if (!box) { if (!/\b(h|sub|tag)\b/.test(t.cls)) bad.push(`label with no pill, chip or panel behind it: "${name(t.e)}" at ${Math.round(t.x)},${Math.round(t.y)}`); continue; }
    const pad = box.k === 'pill' ? 6 : 10;
    if (!inside(t, box, pad)) bad.push(`text runs over its ${box.k} (needs ${pad} px each side): "${name(t.e)}" is ${Math.round(t.w)} wide at x ${Math.round(t.x)} to ${Math.round(t.x2)}; the ${box.k} spans ${Math.round(box.x)} to ${Math.round(box.x2)}, y ${Math.round(box.y)} to ${Math.round(box.y2)} (text y ${Math.round(t.y)} to ${Math.round(t.y2)})`);
  }
  for (let i = 0; i < texts.length; i++) for (let j = i + 1; j < texts.length; j++) if (hit(texts[i], texts[j], 1)) bad.push(`two texts overlap: "${name(texts[i].e)}" and "${name(texts[j].e)}"`);
  const panels = rects.filter((r) => r.k === 'panel'), chips = rects.filter((r) => r.k === 'chip');
  for (const c of chips) { const p = panels.find((q) => c.x >= q.x && c.x2 <= q.x2 && c.y >= q.y && c.y2 <= q.y2); if (!p) bad.push(`a chip is not wholly inside a panel: at ${Math.round(c.x)},${Math.round(c.y)}`); else if (c.x < p.x + 12 || c.x2 > p.x2 - 12 || c.y2 > p.y2 - 12) bad.push(`a chip sits closer than 12 px to its panel's edge: at ${Math.round(c.x)},${Math.round(c.y)}`); }
  for (const c of rects.filter((r) => r.k === 'pill')) for (const q of panels) if (hit(c, q, 0)) bad.push(`a pill overlaps a panel: pill at ${Math.round(c.x)},${Math.round(c.y)} (pills live in the gaps between panels)`);
  for (let i = 0; i < panels.length; i++) for (let j = i + 1; j < panels.length; j++) if (hit(panels[i], panels[j], 0)) bad.push(`two panels overlap: at ${Math.round(panels[i].x)},${Math.round(panels[i].y)} and ${Math.round(panels[j].x)},${Math.round(panels[j].y)}`);
  for (let i = 0; i < chips.length; i++) for (let j = i + 1; j < chips.length; j++) if (hit(chips[i], chips[j], 0)) bad.push(`two chips overlap: at ${Math.round(chips[i].x)},${Math.round(chips[i].y)} and ${Math.round(chips[j].x)},${Math.round(chips[j].y)}`);
  const segs = [];
  for (const e of svg.querySelectorAll('.arrow')) {
    if (e.tagName === 'line') segs.push([+e.getAttribute('x1'), +e.getAttribute('y1'), +e.getAttribute('x2'), +e.getAttribute('y2')]);
    else if (e.tagName === 'polyline') { const n = e.getAttribute('points').trim().split(/[\s,]+/).map(Number); for (let i = 0; i + 3 < n.length; i += 2) segs.push([n[i], n[i + 1], n[i + 2], n[i + 3]]); }
    else bad.push(`an arrow must be a <line> or a <polyline> of straight pieces, found <${e.tagName}>`);
  }
  const through = (s, q) => { const [x1, y1, x2, y2] = s; for (let k = 1; k < 40; k++) { const x = x1 + (x2 - x1) * k / 40, y = y1 + (y2 - y1) * k / 40; if (x > q.x + 3 && x < q.x2 - 3 && y > q.y + 3 && y < q.y2 - 3) return true; } return false; };
  for (const s of segs) { if (s[0] !== s[2] && s[1] !== s[3]) bad.push(`an arrow piece is neither level nor upright: ${s.join(',')}`); for (const q of panels) if (through(s, q)) bad.push(`an arrow runs through a panel: ${s.join(',')} through the panel at ${Math.round(q.x)},${Math.round(q.y)}`); }
  for (const s of segs) for (const t of texts) { const box = rects.find((r) => r.k === 'pill' && t.x + t.w / 2 >= r.x && t.x + t.w / 2 <= r.x2 && t.y + t.h / 2 >= r.y && t.y + t.h / 2 <= r.y2); if (box) continue; const q = { x: t.x - 2, y: t.y - 2, x2: t.x2 + 2, y2: t.y2 + 2 }; if (through(s, q)) bad.push(`an arrow runs through a text: "${name(t.e)}"`); }
  return bad;
}

async function inBrowser(names, write) {
  const { launch } = await import(pathToFileURL(path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'lib', 'browser.mjs')).href);
  const b = await launch('soft');
  let red = 0;
  try {
    for (const name of names) {
      const p = await b.newPage({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: write ? 2 : 1 });
      await p.setContent(page(name), { waitUntil: 'load' });
      await p.evaluate(() => document.fonts.ready);
      await p.waitForTimeout(200);
      const bad = await p.evaluate(measureInPage);
      if (bad.length) { red++; console.log(`${name}: ${bad.length} breach${bad.length === 1 ? '' : 'es'}${write ? ' (no picture written)' : ''}:\n- ${bad.join('\n- ')}`); await p.close(); continue; }
      if (write) {
        const out = R(`${DIR}/${name}.png`);
        fs.writeFileSync(out, stamped(await (await p.$('svg.map')).screenshot(), sourceHash(name)));
        console.log(`${name}: clean; written ${DIR}/${name}.png (${Math.round(fs.statSync(out).size / 1024)} KB)`);
      } else console.log(`${name}: clean (every text inside its box with room to spare, no overlaps, no arrow through a panel or a text)`);
      await p.close();
    }
  } finally { await b.close(); }
  return red;
}

// ---- the maps on another page (--measure --page architecture.html): the same rules on each svg.map of that page as
// served, light and dark, and every element's computed look (fill, stroke, font ...) the same as on the map's own page in
// that scheme, so the kit's style reaches the maps there and the page's own style changes nothing in them; then, 420 px
// wide, the page itself never scrolls sideways (a map's figure scrolls inside itself)
function lookOf(i) {   // (the page gives a map's ids its name in front: url(#overview-ah) is read as url(#ah))
  const svg = document.querySelectorAll('svg.map')[i], pre = svg.dataset.map ? '#' + svg.dataset.map + '-' : null;
  const P = ['fill', 'stroke', 'stroke-width', 'stroke-dasharray', 'stroke-opacity', 'fill-opacity', 'opacity', 'font-family', 'font-size', 'font-weight', 'font-style', 'letter-spacing', 'word-spacing', 'font-kerning', 'text-anchor', 'display', 'visibility'];
  return [svg, ...svg.querySelectorAll('*')].map(e => { const c = getComputedStyle(e); const v = e.tagName + ' ' + (e.getAttribute('class') || '') + ': ' + P.map(k => c.getPropertyValue(k)).join(' | '); return pre ? v.split(pre).join('#') : v; });
}
async function onPage(file) {
  const { launch } = await import(pathToFileURL(path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'lib', 'browser.mjs')).href);
  const { serve } = await import(pathToFileURL(path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'lib', 'serve.mjs')).href);
  if (!fs.existsSync(R(file))) { console.log(`no page ${file} in ${root}`); return 1; }
  const srv = await serve(root), b = await launch('soft'), bad = [];
  let seen = [];
  try {
    for (const scheme of ['light', 'dark']) {
      const p = await b.newPage({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1, colorScheme: scheme });
      await p.goto(`${srv.url.replace(/\/$/, '')}/${file}`, { waitUntil: 'load' });
      await p.evaluate(() => document.fonts.ready);
      await p.waitForTimeout(200);
      const names = await p.evaluate(() => [...document.querySelectorAll('svg.map')].map(s => s.dataset.map || '(unnamed)'));
      if (!names.length) bad.push(`${file}: no <svg class="map"> on the page`);
      seen = names;
      for (let i = 0; i < names.length; i++) {
        const tag = `${file}, ${names[i]}, ${scheme}`;
        for (const x of await p.evaluate(measureInPage, i)) bad.push(`${tag}: ${x}`);
        if (!mapNames().includes(names[i])) { bad.push(`${tag}: no map of that name in ${DIR}/`); continue; }
        const own = await b.newPage({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1, colorScheme: scheme });
        await own.setContent(page(names[i], scheme), { waitUntil: 'load' });
        await own.evaluate(() => document.fonts.ready);
        const want = await own.evaluate(lookOf, 0), got = await p.evaluate(lookOf, i);
        await own.close();
        const diff = want.map((w, k) => w === got[k] ? null : `${got[k] || '(missing)'}  (on its own page: ${w})`).filter(Boolean);
        if (want.length !== got.length) bad.push(`${tag}: ${got.length} elements, ${want.length} on its own page`);
        if (diff.length) bad.push(`${tag}: ${diff.length} element${diff.length === 1 ? ' looks' : 's look'} other than on the map's own page, first: ${diff[0]}`);
      }
      await p.setViewportSize({ width: 420, height: 900 });
      await p.waitForTimeout(100);
      const w = await p.evaluate(() => ({ page: document.documentElement.scrollWidth, wraps: [...document.querySelectorAll('svg.map')].map(s => { const f = s.parentElement; return f.scrollWidth > f.clientWidth && getComputedStyle(f).overflowX === 'auto'; }) }));
      if (w.page > 420) bad.push(`${file}, ${scheme}, 420 px wide: the page scrolls sideways (${w.page} px)`);
      w.wraps.forEach((ok, i) => { if (!ok) bad.push(`${file}, ${names[i]}, ${scheme}, 420 px wide: the map's box does not scroll sideways inside itself`); });
      await p.close();
    }
  } finally { await b.close(); await srv.close(); }
  if (bad.length) { console.log(`${file}: ${bad.length} breach${bad.length === 1 ? '' : 'es'}:\n- ${bad.join('\n- ')}`); return 1; }
  console.log(`${file}: ${seen.length} maps (${seen.join(', ')}) clean in light and dark: every text inside its box, each element as on its own page; at 420 px the page does not scroll sideways, each map scrolls inside its box`);
  return 0;
}

const t0 = Date.now();
const names = mapNames();
if (only && !names.includes(only)) { console.log(`no map ${only} in ${DIR}/ (the maps: ${names.join(', ')})`); process.exit(1); }
const kit = kitClasses();
const maps = Object.fromEntries(names.map(n => [n, parse(read(`${DIR}/${n}.svg`))]));
if (!mode) {
  const F = JSON.parse(read(`${DIR}/facts.json`));
  console.log(`${names.length} maps in ${DIR}/: ${names.join(', ')}; ${F.facts.length} facts and ${(F.allow || []).length} allowed phrases in ${DIR}/facts.json.`);
  console.log('Nothing written. The flags:\n  --check            the lint and the facts, Node only (under a second)\n  --measure [name]   every text inside its box, in headless Chromium (a few seconds)\n  --render [name]    measure, then write ' + DIR + '/<name>.png (2560 px wide, dark); refuses a map that breaks a rule');
  process.exit(0);
}
if (mode === '--check') {
  const bad = names.flatMap(n => lint(n, read(`${DIR}/${n}.svg`), kit));
  const f = await facts(maps);
  bad.push(...f.bad, ...pictures(names));
  const ms = Date.now() - t0;
  if (bad.length) { console.log(`docs/maps: ${bad.length} problem${bad.length === 1 ? '' : 's'} (${ms} ms):\n- ${bad.join('\n- ')}`); process.exit(1); }
  console.log(`docs/maps: ${names.length} maps clean; ${f.n} facts current, ${f.allow} allowed phrases (${ms} ms)`);
  process.exit(0);
}
if (mode === '--measure' && opt('--page')) process.exit(await onPage(opt('--page')));
const red = await inBrowser(only ? [only] : names, mode === '--render');
console.log(`${red ? red + ' of ' : ''}${only ? 1 : names.length} map${(only ? 1 : names.length) === 1 ? '' : 's'} ${red ? 'with breaches' : (mode === '--render' ? 'measured clean and rendered' : 'measured clean')} (${((Date.now() - t0) / 1000).toFixed(1)} s)`);
process.exit(red ? 1 : 0);
