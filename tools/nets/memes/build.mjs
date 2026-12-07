// node tools/nets/memes/build.mjs --list <nodesALL.json> --pages <folder | ZIP> [--pages ...] [--images <folder | ZIP> ...]
//                                 --out <dir> [--copy-images] [--looks <embeddings file>] [--drop-tags shape|users|lonely]
//                                 [--quiet]
// The meme set, part 1 (tools/nets/SPEC.md, "The meme set"): a scrape of Know Your Meme (the scraper's list, nodesALL.json,
// and its raw pages, <KYM id>.html, in a folder or in ZIPs read without unpacking) made wwiznet's two tables: nodes.tsv,
// every entry of the list and of the pages (no content left out) and every hub a link names, with kind_c to filter hubs;
// edges.tsv, every link kind in one table with its kind column (mention, series, family, origin, tags, and looks when an
// embeddings file is given). No layout yet. The pages are read one at a time, so memory stays small. Writes nodes.tsv,
// edges.tsv, data_description.txt, report.txt and report.json into --out, which must lie outside the repository (the data
// never goes into it); --copy-images also writes each entry's picture as img/<id>.<ext> (the large one where both are given),
// so the folder is a dataset tools/nets/convert.mjs takes.
//   import { build } from './build.mjs';   build(o) -> { nodes, edges, rows, report, text } (nothing written)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { sourceFrom } from '../convert.mjs';
import { NETK } from '../netk.mjs';
import { parsePage, normLink } from './page.mjs';
import { tagLinks, shared, userTagRules, compareLinks } from './tags.mjs';
import { readEmbeddings, nearest, keyId } from './looks.mjs';
const SELF = fileURLToPath(import.meta.url), REPO = path.resolve(path.dirname(SELF), '..', '..', '..');

export const KYM = 'https://knowyourmeme.com/memes/';
// the nodes' kinds (kind_c) and their colours (a node without a picture is drawn in its colour)
export const KINDS = { meme: '#4e79a7', type: '#f28e2b', site: '#e15759', culture: '#76b7b2', subculture: '#59a14f', event: '#edc948', person: '#b07aa1', origin: '#9c755f' };
export const HUBS = ['site', 'subculture', 'culture', 'person', 'event'];   // (a text origin's match: the first kind wins)
export const LINK_KINDS = ['mention', 'series', 'family', 'origin', 'tags', 'looks'];
// origin texts that name no place: no origin link
export const NO_ORIGIN = /^(unknown|unk|n\/?a|none|various|multiple|unclear|unsure|other|tbd|\?+|-+|\d{4})$/i;
const PAGE_RE = /(?:^|\/)(\d+)\.html?$/i, PIC_RE = /(?:^|\/)(?:images(?:small)?[-_])?(\d+)\.(jpe?g|png|gif|webp)$/i, JUNK = /(^|\/)(__MACOSX\/|\._)/;

// a name reduced for matching: letters and digits only, accents dropped, & read as "and"
export const key = s => String(s || '').normalize('NFKD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '');
const slugName = id => { const s = id.split('/').pop().replace(/-+/g, ' ').trim(); return s ? s.replace(/(^|\s)([a-z])/g, (m, a, b) => a + b.toUpperCase()) : id; };
const slugify = s => String(s).normalize('NFKD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 80) || 'x';
const cell = v => (v == null ? '' : String(v).replace(/[\t\r\n]+/g, ' '));
const sameSet = (a, b) => { const A = new Set(a), B = new Set(b); return A.size === B.size && [...A].every(x => B.has(x)); };

// KYM's own kinds of meme: an entry (not a hub) whose name, in lower case with dashes for spaces, is one of KYM's types
// (the list's cat values and the pages' Type: links) in its singular or plural (image-macro -> Image Macros), with
// "internet" before it (Internet Slang) or "images", "videos", "sites" after its stem (Reaction Images, Shock Sites for
// shock-media), or is the entry Memes itself
export function typeForms(vocab) {
  const F = new Set(['memes']);
  for (const t of vocab) {
    const stem = t.replace(/-media$/, '');
    for (const f of [t, t + 's', t + 'es', t.replace(/y$/, 'ies'), 'internet-' + t, stem + '-images', stem + '-videos', stem + '-sites']) F.add(f);
  }
  return F;
}
const typeKey = name => String(name || '').trim().toLowerCase().replace(/\s+/g, '-');

// a dataset path (folder or ZIP) or a source object ({ name, list, bytes(path) }) -> a source
export const openSource = async p => (p && typeof p === 'object' && p.list ? p : sourceFrom(p));

// o: { list (the scraper's list, an array), pages ([path | source]), images ([path | source]), looks (embeddings file),
//      dropTags ('shape' | 'users' | 'lonely'), tagK 5, tagMin 0.15, log (s -> void) }
export async function build(o = {}) {
  const say = o.log || (() => {}), T0 = Date.now();
  let peak = 0;
  const mem = () => { const r = process.memoryUsage().rss; if (r > peak) peak = r; };
  const R = { list: { entries: 0, bad: [], dup: 0 }, pages: { found: 0, dup: 0, read: 0, failed: [], warn: {}, idDiffers: [], renamed: [], conflict: [] },
    diff: {}, pictures: { sources: 0, large: 0, small: 0, either: 0, checked: false }, times: {} };
  // ---- 1. the list: every entry, keyed by its address after /memes/
  const E = new Map(), byKym = new Map(), alias = new Map(), vocab = new Set(), names = new Map();
  for (const x of o.list || []) {
    const t = x && normLink(String(x.link || ''));
    if (!t || !t.id) { if (R.list.bad.length < 20) R.list.bad.push(String(x && x.link)); else R.list.bad.push(null); continue; }
    if (E.has(t.id)) { R.list.dup++; continue; }
    const e = { id: t.id, kind: t.kind, kym: Number.isFinite(+x.id) && x.id !== null && x.id !== '' ? +x.id : null, name: String(x.name || ''),
      views: Number.isFinite(+x.views) ? +x.views : null, year: +x.year > 0 ? +x.year : null, tags: Array.isArray(x.tags) ? x.tags.map(String) : [],
      type: Array.isArray(x.cat) ? x.cat.map(String) : [], status: '', origin: '', page: null, from: 'list' };
    E.set(e.id, e); R.list.entries++;
    if (e.kym != null && !byKym.has(e.kym)) byKym.set(e.kym, e);
    for (const c of e.type) vocab.add(c);
  }
  R.list.bad = R.list.bad.filter(Boolean).concat(R.list.bad.filter(b => b === null).length ? [`... ${R.list.bad.filter(b => b === null).length} more`] : []);
  // ---- 2. the pages, one at a time (each reduced to what the network needs, its text let go)
  const pageSrc = [];
  for (const p of o.pages || []) pageSrc.push(await openSource(p));
  const files = [], seen = new Set();
  for (const S of pageSrc) for (const p of S.list) { const m = PAGE_RE.exec(p); if (m && !JUNK.test(p)) files.push({ S, p, kym: +m[1] }); }
  files.sort((a, b) => a.kym - b.kym || (a.p < b.p ? -1 : 1));
  R.pages.found = files.length;
  const users = new Set(), dec = new TextDecoder('utf-8');
  // (every text kept from a page copied into a string of its own, once: a piece cut from a page's text would keep the
  // whole page alive in V8, 150 KB for each id; the same id, heading or tag is kept once)
  const pool = new Map(), own = x => { if (x == null) return x; let c = pool.get(x); if (c === undefined) { c = Buffer.from(String(x), 'utf8').toString('utf8'); pool.set(c, c); } return c; };
  let tRead = 0, tParse = 0, bytes = 0;
  const diff = (field, e, a, b) => { const d = R.diff[field] || (R.diff[field] = { n: 0, ex: [] }); d.n++; if (d.ex.length < 6) d.ex.push(`${e.kym} ${e.name || e.id}: list ${JSON.stringify(a)}, page ${JSON.stringify(b)}`); };
  for (const f of files) {
    if (seen.has(f.kym)) { R.pages.dup++; continue; }
    seen.add(f.kym);
    let t = Date.now(), text;
    try { const b = await f.S.bytes(f.p); bytes += b.length; text = dec.decode(b); }
    catch (err) { R.pages.failed.push({ file: f.p, kym: f.kym, why: 'could not be read: ' + String(err && err.message || err) }); continue; }
    tRead += Date.now() - t; t = Date.now();
    let r;
    try { r = parsePage(text, { file: f.p }); } catch (err) { r = { ok: false, why: 'the reader failed: ' + String(err && err.message || err) }; }
    tParse += Date.now() - t;
    text = null;
    if (!r.ok) { R.pages.failed.push({ file: f.p, kym: f.kym, why: r.why }); continue; }
    R.pages.read++;
    for (const w of r.warn) R.pages.warn[w] = (R.pages.warn[w] || 0) + 1;
    if (r.kymId != null && r.kymId !== f.kym && R.pages.idDiffers.length < 50) R.pages.idDiffers.push(`${f.p}: the page says entry ${r.kymId}`);
    const kym = r.kymId != null ? r.kymId : f.kym;
    let e = byKym.get(kym) || byKym.get(f.kym) || (r.self ? E.get(r.self) : null);
    if (!e) {
      const id = own(r.self || 'kym/' + kym);
      if (E.has(id)) { R.pages.conflict.push(`${f.p}: ${id} is another entry's address already`); continue; }
      e = { id, kind: r.self ? normLink(KYM + r.self).kind : 'meme', kym, name: '', views: null, year: null, tags: [], type: [], status: '', origin: '', page: null, from: 'page' };
      E.set(id, e); byKym.set(kym, e);
    } else {
      // (the pages are the source: compare, then take the page's)
      if (r.self && r.self !== e.id) {
        if (E.has(r.self) && E.get(r.self) !== e) R.pages.conflict.push(`${f.p}: its address ${r.self} is another entry's; kept as ${e.id}`);
        else { diff('address', e, e.id, r.self); R.pages.renamed.push(`${e.id} -> ${r.self}`); E.delete(e.id); alias.set(e.id, own(r.self)); e.id = own(r.self); e.kind = normLink(KYM + r.self).kind; E.set(e.id, e); }
      }
      if (r.name && r.name !== e.name.trim()) diff('name', e, e.name, r.name);
      if ((r.year || null) !== (e.year || null)) diff('year', e, e.year, r.year);
      if (r.views != null && r.views !== e.views) diff('views', e, e.views, r.views);
      if (!sameSet(r.tags, e.tags)) diff('tags', e, e.tags.length + ' tags', r.tags.length + ' tags');
      if (!sameSet(r.type, e.type)) diff('type', e, e.type, r.type);
    }
    if (r.name) e.name = own(r.name);
    if (r.year) e.year = r.year;
    if (r.views != null) e.views = r.views;
    if (r.tags.length || !e.tags.length) e.tags = r.tags.map(own);
    e.type = r.type.map(own); e.status = own(r.status); e.origin = r.origin ? own(r.origin.text) : ''; e.from = 'page';
    for (const t of e.type) vocab.add(t);
    for (const u of r.users) users.add(own(u));
    const nm = (id, n) => { if (n && !names.has(id)) names.set(own(id), own(n)); };
    if (r.series) nm(r.series.id, r.series.name);
    for (const x of r.related.concat(r.sub)) nm(x.id, x.name);
    if (r.origin) for (const x of r.origin.links) nm(x.id, x.name);
    e.page = { series: r.series ? own(r.series.id) : null, origin: r.origin ? { text: own(r.origin.text), links: r.origin.links.map(x => ({ id: own(x.id), kind: x.kind })) } : null,
      mentions: [...r.mentions].map(([id, m]) => [own(id), m.kind, m.heads.map(own)]), related: r.related.map(x => [own(x.id), x.kind]), sub: r.sub.map(x => [own(x.id), x.kind]),
      relatedN: r.relatedN, subN: r.subN, category: own(r.category), skipped: r.skipped };
    mem();
  }
  R.times.read = tRead; R.times.parse = tParse; R.pages.mb = +(bytes / 1e6).toFixed(1);
  const res = id => alias.get(id) || id;
  mem();
  // ---- 3. every node a link names that is no entry: a hub (or an entry not in the dump), its name from the pages' links
  const N = new Map(E);   // id -> node (the entries, then the rest)
  const stub = (id, kind, from) => { if (!N.has(id)) N.set(id, { id, kind, kym: null, name: names.get(id) || slugName(id), views: null, year: null, tags: [], type: [], status: '', origin: '', page: null, from }); return N.get(id); };
  const pageEntries = [...E.values()].filter(e => e.page);
  for (const e of pageEntries) {
    const P = e.page;
    for (const [id, kind] of P.mentions) stub(res(id), kind, 'link');
    if (P.series) stub(res(P.series), normLink(KYM + P.series).kind, 'link');
    for (const [id, kind] of P.related.concat(P.sub)) stub(res(id), kind, 'link');
    if (P.origin) for (const x of P.origin.links) stub(res(x.id), x.kind, 'link');
  }
  // ---- 4. KYM's own kinds of meme (kind type)
  const forms = typeForms(vocab), types = [];
  for (const nd of N.values()) if (nd.kind === 'meme' && forms.has(typeKey(nd.name))) { nd.kind = 'type'; types.push(nd); }
  // ---- 5. the links
  const rows = [];   // [source, target, weight, kind, dir, note]
  const count = {};
  const add = (a, b, w, kind, dir, note) => { rows.push([a, b, w, kind, dir, note || '']); count[kind] = (count[kind] || 0) + 1; };
  // mention: source the page, weight 1; a pair that names each other is one link of weight 2 (dir both)
  const M = new Map();
  let selfVia = 0;
  for (const e of pageEntries) for (const [id, , heads] of e.page.mentions) { const b = res(id); if (b === e.id) { selfVia++; continue; } M.set(e.id + '\u0000' + b, heads); }
  const done = new Set();
  let both = 0;
  for (const [k, heads] of M) {
    const [a, b] = k.split('\u0000'), back = M.get(b + '\u0000' + a);
    if (back) { const pk = a < b ? a + '\u0000' + b : b + '\u0000' + a; if (done.has(pk)) continue; done.add(pk); both++; add(a, b, 2, 'mention', 'both', heads.join('; ') + ' / ' + back.join('; ')); }
    else add(a, b, 1, 'mention', 'one', heads.join('; '));
  }
  // series: child to parent
  const parentOf = new Map();
  for (const e of pageEntries) if (e.page.series) { const p = res(e.page.series); if (p !== e.id) { parentOf.set(e.id, p); add(e.id, p, 1, 'series', 'one', ''); } }
  // family: Related Entries (the parent's other children, sibling) and Sub-entries (the entry's own children, sub-entry),
  // each pair once, left out where series already says it (a child's own page names its parent; two siblings' pages name
  // the same parent)
  const fam = new Map();
  let famSaid = 0;
  for (const e of pageEntries) {
    for (const [id] of e.page.related) { const b = res(id); if (b === e.id) continue; const pk = e.id < b ? e.id + '\u0000' + b : b + '\u0000' + e.id; if (!fam.has(pk)) fam.set(pk, [e.id, b, 'sibling']); }
    for (const [id] of e.page.sub) { const b = res(id); if (b === e.id) continue; const pk = e.id < b ? e.id + '\u0000' + b : b + '\u0000' + e.id; if (!fam.has(pk) || fam.get(pk)[2] === 'sibling') fam.set(pk, [e.id, b, 'sub-entry']); }
  }
  for (const [a, b, rel] of fam.values()) {
    const pa = parentOf.get(a), pb = parentOf.get(b);
    const said = rel === 'sub-entry' ? pb === a : (pa && pa === pb) || pa === b || pb === a;
    if (said) { famSaid++; continue; }
    add(a, b, 1, 'family', rel === 'sub-entry' ? 'one' : 'none', rel);
  }
  // origin: the page's origin link, else its text matched to a hub by name, else a hub of its own (kind origin)
  const hubIdx = new Map();
  const rank = nd => HUBS.indexOf(nd.kind) * 1e12 - (nd.views || 0);
  for (const nd of N.values()) if (HUBS.includes(nd.kind)) for (const k of new Set([key(nd.name), key(nd.id.split('/').pop())])) { if (!k) continue; const o2 = hubIdx.get(k); if (!o2 || rank(nd) < rank(o2)) hubIdx.set(k, nd); }
  const og = { link: 0, name: 0, own: 0, none: 0, empty: 0, ownHubs: 0, noneTexts: {}, ownEx: [], nameEx: [] };
  for (const e of pageEntries) {
    const o2 = e.page.origin;
    if (!o2 || !o2.text && !o2.links.length) { og.empty++; continue; }
    if (o2.links.length) { for (const x of o2.links) { const b = res(x.id); if (b !== e.id) { add(e.id, b, 1, 'origin', 'one', 'link'); } } og.link++; continue; }
    const txt = o2.text.trim();
    if (NO_ORIGIN.test(txt)) { og.none++; og.noneTexts[txt] = (og.noneTexts[txt] || 0) + 1; continue; }
    const hit = hubIdx.get(key(txt)) || hubIdx.get(key(txt.replace(/\s*\([^)]*\)\s*/g, ' ')));
    if (hit) { add(e.id, hit.id, 1, 'origin', 'one', 'name'); og.name++; if (og.nameEx.length < 12) og.nameEx.push(`${txt} -> ${hit.id}`); continue; }
    const id = 'origin/' + slugify(txt);
    if (!N.has(id)) { N.set(id, { id, kind: 'origin', kym: null, name: txt, views: null, year: null, tags: [], type: [], status: '', origin: '', page: null, from: 'text' }); og.ownHubs++; }
    add(e.id, id, 1, 'origin', 'one', 'own'); og.own++;
    if (og.ownEx.length < 12) og.ownEx.push(txt);
  }
  // tags: over every entry (the list's and the pages'), each entry's 5 strongest at 0.15 or more
  const ents = [...E.values()], T = ents.map(e => e.tags);
  const hubNames = new Set([...N.values()].map(nd => nd.name.toLowerCase()));
  let t = Date.now();
  const rules = userTagRules(T, users, hubNames);
  const drop = o.dropTags ? (rules[o.dropTags] || null) : null;
  if (o.dropTags && !drop) throw new Error(`--drop-tags: no rule ${o.dropTags} (shape, users, lonely)`);
  const TL = tagLinks(T, { k: o.tagK || 5, min: o.tagMin == null ? 0.15 : o.tagMin, drop: drop ? drop.tags : null });
  for (const [k, s] of TL.links) { const [i, j] = k.split(' ').map(Number); add(ents[i].id, ents[j].id, NETK.f32(Math.round(s * 1e4) / 1e4), 'tags', 'none', shared(TL, i, j).join(', ')); }
  const tagMeasure = {};
  for (const name of ['shape', 'users', 'lonely']) {
    const r = rules[name];
    tagMeasure[name] = { distinct: r.distinct, often: r.often, uses: r.uses, examples: r.examples,
      effect: r.often ? compareLinks(drop ? tagLinks(T, { k: o.tagK || 5, min: o.tagMin == null ? 0.15 : o.tagMin }) : TL, tagLinks(T, { k: o.tagK || 5, min: o.tagMin == null ? 0.15 : o.tagMin, drop: r.tags })) : { links: TL.links.size, lost: 0, gained: 0, itemsChanged: 0 } };
  }
  R.times.tags = Date.now() - t;
  mem();
  // looks: each picture's 5 nearest in an embeddings file (none made here)
  let looks = null;
  if (o.looks) {
    t = Date.now();
    const EM = readEmbeddings(o.looks), idx = EM.keys.map(k => { const id = keyId(k); return id != null && byKym.has(id) ? byKym.get(id) : null; });
    const NB = nearest(EM, 5);
    let unknown = idx.filter(x => !x).length;
    for (const [k, s] of NB.links) { const [i, j] = k.split(' ').map(Number); if (idx[i] && idx[j] && idx[i] !== idx[j]) add(idx[i].id, idx[j].id, NETK.f32(Math.round(s * 1e4) / 1e4), 'looks', 'none', ''); }
    looks = { pictures: EM.keys.length, dim: EM.dim, unknown, bad: EM.bad.slice(0, 10), ms: Date.now() - t };
  }
  // ---- 6. pictures: each entry's key, by its KYM id (checked against the picture sources when given)
  const pics = new Map();   // kym -> { large: { S, p, ext }, small }
  for (const p of o.images || []) {
    const S = await openSource(p);
    R.pictures.sources++;
    for (const q of S.list) {
      const m = PIC_RE.exec(q);
      if (!m || JUNK.test(q)) continue;
      const id = +m[1], size = /small/i.test(q) ? 'small' : 'large', x = pics.get(id) || {};
      if (!x[size]) { x[size] = { S, p: q, ext: m[2].toLowerCase().replace('jpeg', 'jpg') }; pics.set(id, x); }
    }
  }
  R.pictures.checked = R.pictures.sources > 0;
  const noPic = [];
  for (const e of ents) {
    if (e.kym == null) { e.image = ''; continue; }
    if (!R.pictures.checked) { e.image = `img/${e.kym}.jpg`; continue; }
    const x = pics.get(e.kym);
    if (x && x.large) R.pictures.large++;
    if (x && x.small) R.pictures.small++;
    if (x && (x.large || x.small)) { R.pictures.either++; e.image = `img/${e.kym}.${(x.large || x.small).ext}`; e.pic = x.large || x.small; }
    else { e.image = ''; noPic.push(e); }
  }
  // ---- 7. the tables
  const nodeRows = [['id', 'name', 'kind_c', 'page_c', 'url', 'image', 'kym', 'year_n', 'views_n', 'status_c', 'origin', 'type', 'tags', 'color'].join('\t')];
  const pageC = nd => (nd.from === 'page' ? 'page' : nd.from === 'list' ? 'list' : nd.from === 'text' ? 'text' : 'link');
  const url = nd => (nd.kind === 'origin' ? '' : KYM + nd.id.split('/').map(encodeURIComponent).join('/'));
  const kindOrder = ['meme', 'type', ...HUBS, 'origin'];
  const all = [...N.values()];
  const listed = all.filter(nd => E.has(nd.id)), rest = all.filter(nd => !E.has(nd.id)).sort((a, b) => kindOrder.indexOf(a.kind) - kindOrder.indexOf(b.kind) || (a.id < b.id ? -1 : 1));
  for (const nd of listed.concat(rest)) nodeRows.push([nd.id, nd.name, nd.kind, pageC(nd), url(nd), nd.image || '', nd.kym == null ? '' : nd.kym, nd.year || '', nd.views == null ? '' : nd.views,
    nd.status ? nd.status.toLowerCase() : '', nd.origin, nd.type.join(', '), nd.tags.join(', '), KINDS[nd.kind]].map(cell).join('\t'));
  rows.sort((a, b) => LINK_KINDS.indexOf(a[3]) - LINK_KINDS.indexOf(b[3]));   // (stable: each kind in the order made)
  const edgeRows = [['source', 'target', 'weight', 'kind', 'dir', 'note'].join('\t')].concat(rows.map(r => r.map(cell).join('\t')));
  const nodesText = nodeRows.join('\n') + '\n', edgesText = edgeRows.join('\n') + '\n';
  // the tables read back as NETK reads them (the studio's reader): every link's ends found, no id twice
  t = Date.now();
  const back = NETK.tables({ nodes: nodesText, edges: edgesText });
  R.times.check = Date.now() - t;
  mem();
  // ---- 8. the report
  const byKind = {}, byPage = {};
  for (const nd of all) { byKind[nd.kind] = (byKind[nd.kind] || 0) + 1; const pc = pageC(nd); byPage[pc] = (byPage[pc] || 0) + 1; }
  const inL = new Map();
  for (const r of rows) if (r[3] === 'mention' || r[3] === 'series' || r[3] === 'origin') { const x = inL.get(r[1]) || { mention: 0, series: 0, origin: 0 }; x[r[3]]++; inL.set(r[1], x); }
  const tot = x => x.mention + x.series + x.origin;
  const hubs = [...inL].filter(([id]) => N.get(id).kind !== 'meme').sort((a, b) => tot(b[1]) - tot(a[1]) || (a[0] < b[0] ? -1 : 1)).slice(0, 20)
    .map(([id, x]) => ({ id, name: N.get(id).name, kind: N.get(id).kind, links: tot(x), mention: x.mention, series: x.series, origin: x.origin }));
  const parents = [...inL].filter(([, x]) => x.series).sort((a, b) => b[1].series - a[1].series || (a[0] < b[0] ? -1 : 1)).slice(0, 20).map(([id, x]) => ({ id, kind: N.get(id).kind, children: x.series }));
  const famPairs = fam.size;
  const mentionKinds = {};
  for (const r of rows) if (r[3] === 'mention') { const k = N.get(r[1]).kind; mentionKinds[k] = (mentionKinds[k] || 0) + 1; }
  const perPage = pageEntries.map(e => e.page.mentions.length).sort((a, b) => a - b);
  const ms = Date.now() - T0;
  const report = {
    made: new Date().toISOString(), ms, peakMB: Math.round(peak / 1e6),
    list: R.list, pages: Object.assign({}, R.pages, { msRead: tRead, msParse: tParse, msPerPage: R.pages.read ? +((tRead + tParse) / R.pages.read).toFixed(2) : null }),
    nodes: { total: all.length, byKind, byPage },
    links: { total: rows.length, byKind: count,
      mention: { rows: count.mention || 0, both, perPageMedian: perPage.length ? perPage[perPage.length >> 1] : 0, perPageMost: perPage.length ? perPage[perPage.length - 1] : 0, toKind: mentionKinds, selfViaAlias: selfVia,
        skippedBoxes: pageEntries.reduce((a, e) => a + e.page.skipped.box, 0), skippedLists: pageEntries.reduce((a, e) => a + e.page.skipped.list, 0) },
      series: { rows: count.series || 0, parents: parentOf.size ? new Set(parentOf.values()).size : 0 },
      family: { pairs: famPairs, saidBySeries: famSaid, new: count.family || 0, shown: pageEntries.reduce((a, e) => a + e.page.related.length + e.page.sub.length, 0), given: pageEntries.reduce((a, e) => a + (e.page.relatedN || 0) + (e.page.subN || 0), 0) },
      origin: og,
      tags: { items: TL.n, links: TL.links.size, linked: TL.linked, median: TL.median, most: TL.most, none: TL.none, dropped: o.dropTags || null, rules: tagMeasure, users: users.size },
      looks },
    types: { rule: 'an entry (no hub) whose name, lower case with dashes, is a KYM type (list cat, page Type:) singular or plural, internet-<type>, <stem>-images|-videos|-sites, or memes', vocabulary: vocab.size,
      list: types.map(nd => `${nd.name} (${nd.id})`).sort() },
    hubs, parents,
    pictures: Object.assign({}, R.pictures, { without: noPic.length, withoutList: noPic.slice(0, 20).map(e => `${e.kym} ${e.name}`), noKymId: ents.filter(e => e.kym == null).length }),
    diff: R.diff,
    netk: { n: back.n, m: back.m, skipped: back.skipped, dup: back.dup, warn: back.warn, layout: 'none (NETK.tables needs none; NETK.pack seeds a stand-in scatter, tools/nets/convert.mjs a layout up to 50,000 nodes)' },
    times: R.times,
  };
  const desc = `Know Your Meme, as scraped (${R.list.entries.toLocaleString('en-GB')} entries in the scraper's list, ${R.pages.read.toLocaleString('en-GB')} pages read): ` +
    `every entry and every hub a link names (kind_c: meme, type, site, culture, subculture, event, person, origin), ` +
    `with every link kind in one table (kind: ${LINK_KINDS.filter(k => count[k]).join(', ')}). Made by tools/nets/memes/build.mjs; no layout yet.\n`;
  return { nodes: nodesText, edges: edgesText, description: desc, rows, report, text: reportText(report), entries: ents };
}

// the report in words
export function reportText(r) {
  const n = v => (v == null ? '-' : Number(v).toLocaleString('en-GB')), L = [];
  const kinds = o => Object.entries(o).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} ${n(v)}`).join(', ');
  L.push(`The meme set: ${n(r.nodes.total)} nodes, ${n(r.links.total)} links (${(r.ms / 1000).toFixed(1)} s, at most ${r.peakMB} MB)`);
  L.push(`  the list: ${n(r.list.entries)} entries${r.list.dup ? `, ${r.list.dup} repeated` : ''}${r.list.bad.length ? `, unreadable: ${r.list.bad.join('; ')}` : ''}`);
  L.push(`  the pages: ${n(r.pages.found)} found, ${n(r.pages.read)} read (${r.pages.mb} MB; ${r.pages.msPerPage} ms a page: reading ${n(r.pages.msRead)} ms, parsing ${n(r.pages.msParse)} ms), ${r.pages.failed.length} failed${r.pages.dup ? `, ${r.pages.dup} repeated` : ''}`);
  for (const f of r.pages.failed.slice(0, 30)) L.push(`    failed: ${f.file}: ${f.why}`);
  for (const [w, c] of Object.entries(r.pages.warn)) L.push(`    ${c} pages: ${w}`);
  for (const x of r.pages.idDiffers.slice(0, 10)) L.push(`    ${x}`);
  for (const x of r.pages.conflict.slice(0, 10)) L.push(`    ${x}`);
  if (r.pages.renamed.length) L.push(`    ${r.pages.renamed.length} entries' addresses differ from the list's (the page's kept, the list's read as the same): ${r.pages.renamed.slice(0, 5).join('; ')}`);
  L.push(`Nodes by kind: ${kinds(r.nodes.byKind)}`);
  L.push(`  by source (page_c): ${kinds(r.nodes.byPage)}`);
  L.push(`Links by kind: ${kinds(r.links.byKind)}`);
  const m = r.links.mention;
  L.push(`  mention: ${n(m.rows)} (${n(m.both)} pairs that name each other, weight 2); ${m.perPageMedian} a page (median, most ${m.perPageMost}); to ${kinds(m.toKind)}; links left out: ${n(m.skippedBoxes)} in the site's boxes and galleries, ${n(m.skippedLists)} to list pages`);
  L.push(`  series: ${n(r.links.series.rows)} children to ${n(r.links.series.parents)} parents`);
  const f = r.links.family;
  L.push(`  family: ${n(f.pairs)} pairs from Related Entries and Sub-entries (${n(f.shown)} shown on the pages, of the ${n(f.given)} the pages count), ${n(f.saidBySeries)} already said by series, ${n(f.new)} new`);
  const o = r.links.origin;
  L.push(`  origin: ${n(o.link)} by the page's link, ${n(o.name)} by name, ${n(o.own)} to a hub of their own (${n(o.ownHubs)} hubs, kind origin), ${n(o.none)} unknown or none (${Object.entries(o.noneTexts).map(([k, v]) => `${k} ${v}`).join(', ')}), ${n(o.empty)} without an origin`);
  if (o.nameEx.length) L.push(`    by name: ${o.nameEx.join('; ')}`);
  if (o.ownEx.length) L.push(`    own: ${o.ownEx.join('; ')}`);
  const t = r.links.tags;
  L.push(`  tags: ${n(t.links)} links over ${n(t.linked)} of ${n(t.items)} entries (median ${t.median}, most ${t.most}; ${n(t.none)} with no tag shared by another)${t.dropped ? `, the ${t.dropped} rule applied` : ''}`);
  for (const [k, v] of Object.entries(t.rules)) L.push(`    rule ${k}: ${n(v.distinct)} tags (${n(v.often)} on 2 or more entries, ${n(v.uses)} uses); left out, the tag links would be ${n(v.effect.links)} (${n(v.effect.lost)} lost, ${n(v.effect.gained)} new, ${n(v.effect.itemsChanged)} entries' strongest five changed): ${v.examples.slice(0, 15).join(', ')}`);
  L.push(`    (users seen on the pages: ${n(t.users)}; recommended, not applied: lonely, --drop-tags lonely; users to be measured again on every page)`);
  if (r.links.looks) L.push(`  looks: ${n(r.links.looks.pictures)} pictures of ${r.links.looks.dim} numbers, ${n(r.links.looks.unknown)} not matched to an entry, ${r.links.looks.ms} ms`);
  else L.push('  looks: none (no embeddings file given)');
  L.push(`Types (kind type): ${r.types.list.length}: ${r.types.list.join(', ')}`);
  L.push(`  the rule: ${r.types.rule} (${r.types.vocabulary} types known)`);
  L.push('Top hubs (links in: mention + series + origin):');
  for (const h of r.hubs) L.push(`  ${h.name} (${h.id}, ${h.kind}): ${h.links} (${h.mention} + ${h.series} + ${h.origin})`);
  L.push(`Series parents: ${r.parents.map(p => `${p.id} (${p.kind}) ${p.children}`).join(', ')}`);
  const p = r.pictures;
  L.push(p.checked ? `Pictures: ${n(p.either)} entries have one (${n(p.large)} large, ${n(p.small)} small); ${n(p.without)} entries without one${p.without ? ': ' + p.withoutList.join('; ') + (p.without > 20 ? ' ...' : '') : ''}; ${n(p.noKymId)} entries without a KYM id`
    : `Pictures: not checked (no --images given): every entry with a KYM id keyed img/<id>.jpg; ${n(p.noKymId)} entries without a KYM id`);
  L.push('The pages against the list:');
  if (!Object.keys(r.diff).length) L.push('  no difference');
  for (const [k, v] of Object.entries(r.diff)) L.push(`  ${k}: ${n(v.n)} differ, e.g. ${v.ex.slice(0, 3).join('; ')}`);
  L.push(`Read back as NETK reads it: ${n(r.netk.n)} nodes, ${n(r.netk.m)} links, ${r.netk.skipped} links skipped, ${r.netk.dup} ids repeated${r.netk.warn.length ? '; ' + r.netk.warn.join('; ') : ''}; layout: ${r.netk.layout}`);
  return L.join('\n') + '\n';
}

// the folder written: the tables, the description, the report (and with copy, each entry's picture as img/<id>.<ext>)
export async function writeOut(out, B, o = {}) {
  const abs = path.resolve(out);
  if (abs === REPO || abs.startsWith(REPO + path.sep)) throw new Error(`--out ${out} lies inside the repository: the meme data never goes into it`);
  fs.mkdirSync(abs, { recursive: true });
  fs.writeFileSync(path.join(abs, 'nodes.tsv'), B.nodes);
  fs.writeFileSync(path.join(abs, 'edges.tsv'), B.edges);
  fs.writeFileSync(path.join(abs, 'data_description.txt'), B.description);
  fs.writeFileSync(path.join(abs, 'report.txt'), B.text);
  fs.writeFileSync(path.join(abs, 'report.json'), JSON.stringify(B.report, null, 1) + '\n');
  let copied = 0;
  if (o.copy) {
    fs.mkdirSync(path.join(abs, 'img'), { recursive: true });
    for (const e of B.entries) if (e.pic) { fs.writeFileSync(path.join(abs, ...e.image.split('/')), await e.pic.S.bytes(e.pic.p)); copied++; }
  }
  return { out: abs, copied };
}

if (process.argv[1] && path.resolve(process.argv[1]) === SELF) {
  const A = process.argv.slice(2), many = k => A.flatMap((a, i) => (a === k && A[i + 1] ? [A[i + 1]] : [])), arg = k => many(k)[0];
  const listFile = arg('--list'), out = arg('--out');
  if (!out || (!listFile && !many('--pages').length)) {
    console.log('usage: node tools/nets/memes/build.mjs --list <nodesALL.json> --pages <folder | ZIP> [--pages ...] [--images <folder | ZIP> ...] --out <dir> [--copy-images] [--looks <file>] [--drop-tags shape|users|lonely] [--quiet]');
    process.exit(2);
  }
  const quiet = A.includes('--quiet');
  try {
    const B = await build({ list: listFile ? JSON.parse(fs.readFileSync(listFile, 'utf8')) : [], pages: many('--pages'), images: many('--images'), looks: arg('--looks'),
      dropTags: arg('--drop-tags'), log: quiet ? null : s => console.log(s) });
    const W = await writeOut(out, B, { copy: A.includes('--copy-images') });
    if (!quiet) process.stdout.write(B.text);
    console.log(`written: ${W.out} (nodes.tsv, edges.tsv, data_description.txt, report.txt, report.json${W.copied ? `, ${W.copied} pictures in img/` : ''})`);
  } catch (e) { console.log(String(e && e.message || e)); process.exit(1); }
}
