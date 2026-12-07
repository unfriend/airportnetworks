// node tools/nets/memes/build.mjs --list <nodesALL.json> --pages <folder | ZIP> [--pages ...] [--later <folder | ZIP> ...]
//                                 [--images <folder | ZIP> ...] --out <dir> [--copy-images] [--looks <embeddings file>]
//                                 [--drop-tags shape|users|lonely] [--not-types <id,id> | none] [--quiet]
// The meme set, part 1 (tools/nets/SPEC.md, "The meme set"): a scrape of Know Your Meme (the scraper's list, nodesALL.json,
// and its raw pages, <KYM id>.html, in a folder or in ZIPs read without unpacking) made wwiznet's two tables: nodes.tsv,
// every entry of the list and of the pages (no content left out) and every hub a link names, with kind_c to filter hubs;
// edges.tsv, every link kind in one table with its kind column (mention, series, family, origin, tags, and looks when an
// embeddings file is given). No layout yet. The pages are read one at a time, so memory stays small. Writes nodes.tsv,
// edges.tsv, data_description.txt, report.txt and report.json into --out, which must lie outside the repository (the data
// never goes into it, nor into the main checkout when this one is a git worktree); --copy-images also writes each entry's
// picture as img/<id>.<ext> (the large one where both are given, but the small one where the large one is a JPEG no browser
// draws whole: cut short, or over the converter's 50 megapixels), so the folder is a dataset tools/nets/convert.mjs takes.
// A link to an older address of an entry (a hub's old folder, /memes/twitter for /memes/sites/twitter; a slug spelt with or
// without an apostrophe's s; a --N twin) is read as the entry it names; a meme no list entry or page holds, named only by a
// link, is kept as a node of its own (the report counts both). An origin that names the entry itself makes no link.
// --not-types keeps entries the type rule names as memes (the report gives each type's evidence); by default the five
// topics the owner named (NOT_TYPES; --not-types none keeps every type the rule finds). Two types whose names are one
// word's singular and plural (Image Macro, Image Macros) are one node (the owner, 7 December 2026: "Merge, and topics are
// not types"): the entry kept (its page read, else in the list, else the one with more links in), the other's links moved
// onto it (made one where they meet as step 5 makes them: a page that names both, one mention), its name in the kept row's
// aka column, the merge in the report.
// --later names pages fetched after the scrape (part 2: the 7 most viewed entries, whose pages the scrape lacks, fetched
// on 7 December 2026 in today's markup): an entry's later page is read and its scrape's page left out, which the report
// says. set_c marks the set: main (an entry whose page was read, and every hub, type, origin or entry not in the list that
// a main page links to), extra (the list's entries without a page: the scraper never fetched one; a layer the studio shows
// only when asked).
//   import { build } from './build.mjs';   build(o) -> { nodes, edges, rows, report, text } (nothing written)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { sourceFrom, insideRepo } from '../convert.mjs';
import { NETK } from '../netk.mjs';
import { parsePage, normLink } from './page.mjs';
import { tagLinks, shared, userTagRules, compareLinks } from './tags.mjs';
import { readEmbeddings, nearestThreads, keyId } from './looks.mjs';
const SELF = fileURLToPath(import.meta.url);

export const KYM = 'https://knowyourmeme.com/memes/';
// the nodes' kinds (kind_c) and their colours (a node without a picture is drawn in its colour)
export const KINDS = { meme: '#4e79a7', type: '#f28e2b', site: '#e15759', culture: '#76b7b2', subculture: '#59a14f', event: '#edc948', person: '#b07aa1', origin: '#9c755f' };
export const HUBS = ['site', 'subculture', 'culture', 'person', 'event'];   // (a text origin's match: the first kind wins)
export const LINK_KINDS = ['mention', 'series', 'family', 'origin', 'tags', 'looks'];
// origin texts that name no place: no origin link
export const NO_ORIGIN = /^(unknown|unk|n\/?a|none|various|multiple|unclear|unsure|other|tbd|\?+|-+|\d{4})$/i;
export const TAG_RULES = ['shape', 'users', 'lonely'];
// the tags column's separator (and the tag links' note's): no tag in the list holds it (one holds a comma, ten a semicolon,
// three a bar without spaces); a tag that does is counted in the report
export const TAG_SEP = ' | ';
// a dump's paths (any separator: a ZIP written on Windows may use \): a page is <id>.html; a picture <id>.<ext>,
// images-<id>.<ext>, imagesSmall_<id>.<ext>, <id>_small.<ext>, <id>-large.<ext> ...; its size the name's own word, else a
// folder or the source named small, thumbs or imagesSmall, else large. Paths that look like a page or a picture but match
// none of these are counted and named in the report
const PAGE_RE = /(?:^|\/)(\d+)\.html?$/i, JUNK = /(^|\/)(__MACOSX\/|\._)/;
const PIC_RE = /(?:^|\/)(?:(images?(?:[-_ ]?small)?)[-_])?(\d+)(?:[-_](small|thumbs?|thumbnail|large|big|full))?\.(jpe?g|png|gif|webp)$/i;
const SMALL_DIR = /^(?:images?[-_ ]?)?(?:small|thumbs?|thumbnails?)$/i, PIC_LIKE = /\.(jpe?g|png|gif|webp|avif|heic|bmp)$/i, PAGE_LIKE = /\.html?$/i;
const slash = p => String(p).replace(/\\/g, '/');
export function picOf(q, srcName) {
  const p = slash(q), m = PIC_RE.exec(p);
  if (!m || JUNK.test(p)) return null;
  const small = m[3] ? /^(small|thumbs?|thumbnail)$/i.test(m[3]) : /small/i.test(m[1] || '') || p.split('/').slice(0, -1).some(d => SMALL_DIR.test(d)) || SMALL_DIR.test(String(srcName || '').replace(/\.zip$/i, ''));
  return { id: +m[2], size: small ? 'small' : 'large', ext: m[4].toLowerCase().replace('jpeg', 'jpg') };
}

// a text folded for matching: accents dropped (Latin letters' marks only; every script's letters kept), lower case
const fold = s => String(s || '').normalize('NFKD').replace(/[\u0300-\u036f]/g, '').normalize('NFC').toLowerCase();
// a name reduced for matching: letters and digits only (of any script), accents dropped, & read as "and"
export const key = s => fold(s).replace(/&/g, 'and').replace(/[^\p{L}\p{N}]+/gu, '');
// an id's last part without KYM's "--N" ending (cultures/japan--2 -> japan)
const slugBase = id => id.split('/').pop().replace(/--\d+$/, '');
const slugName = id => { const s = slugBase(id).replace(/-+/g, ' ').trim(); return s ? s.replace(/(^|\s)([a-z])/g, (m, a, b) => a + b.toUpperCase()) : id; };
export const slugify = s => Array.from(fold(s).replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-+|-+$/g, '')).slice(0, 80).join('').replace(/-+$/, '') || 'x';
// an origin text compared with another: case, accents, white space and the punctuation at its ends aside
const originKey = t => fold(t).replace(/\s+/g, ' ').replace(/^[\s.,;:!?'"]+|[\s.,;:!?'"]+$/g, '');
const hash6 = t => { let h = 0x811c9dc5; for (let i = 0; i < t.length; i++) h = Math.imul(h ^ t.charCodeAt(i), 0x01000193); return (h >>> 0).toString(16).padStart(8, '0').slice(0, 6); };
const cell = v => (v == null ? '' : String(v).replace(/[\t\r\n]+/g, ' '));
const sameSet = (a, b) => { const A = new Set(a), B = new Set(b); return A.size === B.size && [...A].every(x => B.has(x)); };

// KYM's own kinds of meme: an entry (not a hub) whose name, in lower case with dashes for spaces, is one of KYM's types
// (the list's cat values and the pages' Type: links) in its singular or plural (image-macro -> Image Macros), with
// "internet" before it (Internet Slang) or "images", "videos", "sites" after its stem (Reaction Images, Shock Sites for
// shock-media), or is the entry Memes itself. -> Map form -> Set of the types it stands for (the report's evidence: how many
// entries KYM types with it)
export function typeForms(vocab) {
  const F = new Map([['memes', new Set()]]), put = (f, t) => { let x = F.get(f); if (!x) F.set(f, x = new Set()); x.add(t); };
  for (const t of vocab) {
    const stem = t.replace(/-media$/, '');
    for (const f of [t, t + 's', t + 'es', t.replace(/y$/, 'ies'), 'internet-' + t, stem + '-images', stem + '-videos', stem + '-sites']) put(f, t);
  }
  return F;
}
const typeKey = name => String(name || '').trim().toLowerCase().replace(/\s+/g, '-');
// the topics the owner keeps as memes though KYM lists them as types (7 December 2026: "topics are not types"): the
// default of --not-types
export const NOT_TYPES = ['anime', 'music', 'parody', 'sports', 'photoshops'];
// the singular a name's plural may stand for (image-macros -> image-macro, hashtags -> hashtag, ...es, ...ies -> ...y)
const singulars = k => [k.replace(/s$/, ''), k.replace(/es$/, ''), k.replace(/ies$/, 'y')].filter(s => s && s !== k);
// the types that are one word in its singular and plural, by their names (lower case, dashes for spaces): nodes
// ({ id, name }) -> groups of two or more, in the nodes' order (a name that is no other's singular or plural stays alone)
export function pluralGroups(nodes) {
  const byKey = new Map(), up = new Map(), top = x => { while (up.get(x) !== x) x = up.get(x); return x; };
  for (const nd of nodes) { up.set(nd, nd); const k = typeKey(nd.name), a = byKey.get(k); if (a) a.push(nd); else byKey.set(k, [nd]); }
  for (const nd of nodes) for (const s of singulars(typeKey(nd.name))) for (const o of byKey.get(s) || []) { const a = top(nd), b = top(o); if (a !== b) up.set(b, a); }
  const G = new Map();
  for (const nd of nodes) { const t = top(nd), g = G.get(t); if (g) g.push(nd); else G.set(t, [nd]); }
  return [...G.values()].filter(g => g.length > 1);
}
// the links when nodes are merged into others (via: id -> the id kept): each end renamed, a link that then joins a node to
// itself left out, and links of one kind between the same two nodes, one of them renamed, made one by the rule that made
// them (step 5), so a weight means what it meant before the merge: a mention, one a pair, weight 1 a way (a page that names
// the kept node and the other: one mention, as for one entry's two addresses; one way each way: both, 2), each way's
// headings once (heads: a mention row -> [its headings a to b, b to a]; else read from the note); a series or origin link,
// one a way (weight 1, each note once; one each way stays two links); a family link, one a pair (a sub-entry before a
// sibling); a tag or looks link (two entries' measures, no way), one a pair, the weights added, each note once (a tag
// link's tags split and joined again). Rows no end of which was renamed are left as they are. -> { rows, moved (rows
// renamed), self (left out), combined (rows folded into another), at (the rows renamed or made) }
export function mergeRows(rows, via, heads) {
  const out = [], at = new Set(), H = new Map(), st = { moved: 0, self: 0, combined: 0 };
  // (a mention's headings each way: given, else from its note, the two ways of a both split at the first ' / ')
  const hOf = r => H.get(r) || (heads && heads.get(r)) || (r[4] === 'both' && String(r[5]).includes(' / ')
    ? [String(r[5]).slice(0, String(r[5]).indexOf(' / ')).split('; '), String(r[5]).slice(String(r[5]).indexOf(' / ') + 3).split('; ')]
    : [String(r[5] || '').split('; '), []]);
  for (const r of rows) {
    const a = via.get(r[0]) || r[0], b = via.get(r[1]) || r[1];
    if (a === r[0] && b === r[1]) { out.push(r); continue; }
    st.moved++;
    if (a === b) { st.self++; continue; }
    const n = [a, b, r[2], r[3], r[4], r[5]]; at.add(n); out.push(n);
    if (r[3] === 'mention') H.set(n, hOf(r));
  }
  const kept = new Set(via.values()), G = new Map(), WAY = new Set(['series', 'origin']);
  out.forEach((r, i) => { if (!kept.has(r[0]) && !kept.has(r[1])) return; const k = r[3] + '\u0000' + (WAY.has(r[3]) || r[0] < r[1] ? r[0] + '\u0000' + r[1] : r[1] + '\u0000' + r[0]), g = G.get(k); if (g) g.push(i); else G.set(k, [i]); });
  const gone = new Set(), once = (L, xs) => { for (const x of xs) if (x && !L.includes(x)) L.push(x); };
  for (const g of G.values()) {
    if (g.length < 2 || !g.some(i => at.has(out[i]))) continue;
    const f = out[g[0]], kind = f[3];
    let m;
    if (kind === 'mention') {
      const ab = [], ba = [];
      let fwd = false, back = false;
      for (const i of g) {
        const r = out[i], [x, y] = hOf(r), same = r[0] === f[0];
        if (r[4] === 'both') { fwd = back = true; once(same ? ab : ba, x); once(same ? ba : ab, y); }
        else if (same) { fwd = true; once(ab, x); } else { back = true; once(ba, x); }
      }
      m = fwd && back ? [f[0], f[1], 2, kind, 'both', ab.join('; ') + ' / ' + ba.join('; ')] : fwd ? [f[0], f[1], 1, kind, 'one', ab.join('; ')] : [f[1], f[0], 1, kind, 'one', ba.join('; ')];
      H.set(m, fwd && back ? [ab, ba] : [fwd ? ab : ba, []]);
    } else if (WAY.has(kind)) {
      const notes = [];
      for (const i of g) once(notes, [String(out[i][5] || '')]);
      m = [f[0], f[1], 1, kind, f[4], notes.join('; ')];
    } else if (kind === 'family') {
      const s = g.map(i => out[i]).find(r => r[5] === 'sub-entry') || f;
      m = [s[0], s[1], 1, kind, s[4], s[5]];
    } else {
      const notes = [];
      let w = 0, fwd = false, back = false;
      for (const i of g) {
        const r = out[i]; w += +r[2] || 0;
        if (r[4] === 'both') fwd = back = true; else if (r[4] === 'one') { if (r[0] === f[0]) fwd = true; else back = true; }
        once(notes, kind === 'tags' ? String(r[5] || '').split(TAG_SEP) : [String(r[5] || '')]);
      }
      const turn = back && !fwd;
      m = [turn ? f[1] : f[0], turn ? f[0] : f[1], NETK.f32(Math.round(w * 1e4) / 1e4), kind, fwd && back ? 'both' : fwd || back ? 'one' : 'none', notes.join(kind === 'tags' ? TAG_SEP : '; ')];
    }
    for (const i of g) if (i !== g[0]) gone.add(i);
    at.add(m); out[g[0]] = m; st.combined += g.length - 1;
  }
  return Object.assign({ rows: gone.size ? out.filter((r, i) => !gone.has(i)) : out, at }, st);
}

// a dataset path (folder or ZIP) or a source object ({ name, list, bytes(path) }) -> a source
export const openSource = async p => (p && typeof p === 'object' && p.list ? p : sourceFrom(p));

// o: { list (the scraper's list, an array), pages ([path | source]), later ([path | source]: pages fetched after the
//      scrape; an entry's later page is read, its scrape's page left out), images ([path | source]), looks (embeddings file),
//      dropTags ('shape' | 'users' | 'lonely'), notTypes ([ids] kept as memes though the type rule names them; NOT_TYPES
//      when not given, [] for none), tagK 5,
//      threads (the looks' nearest search: 2 worker threads),
//      tagMin 0.15, log (s -> void: progress) }
export async function build(o = {}) {
  if (o.dropTags != null && !TAG_RULES.includes(o.dropTags)) throw new Error(`--drop-tags: no rule ${o.dropTags} (${TAG_RULES.join(', ')})`);
  const T0 = Date.now(), say = o.log ? s => o.log(`  ${((Date.now() - T0) / 1000).toFixed(1)} s: ${s}`) : () => {};
  let peak = 0;
  const mem = () => { const r = process.memoryUsage().rss; if (r > peak) peak = r; };
  const R = { list: { entries: 0, bad: [], dup: 0, tagsRepeated: 0 }, pages: { found: 0, dup: 0, read: 0, failed: [], warn: {}, warnEx: {}, idDiffers: [], renamed: [], conflict: [], twice: 0, unmatched: 0, unmatchedEx: [], later: 0, replaced: [] },
    diff: {}, pictures: { sources: 0, large: 0, small: 0, either: 0, checked: false, unmatched: 0, unmatchedEx: [] }, times: {} };
  // ---- 1. the list: every entry, keyed by its address after /memes/
  const E = new Map(), byKym = new Map(), alias = new Map(), vocab = new Set(), names = new Map();
  for (const x of o.list || []) {
    const t = x && normLink(String(x.link || ''));
    if (!t || !t.id) { if (R.list.bad.length < 20) R.list.bad.push(String(x && x.link)); else R.list.bad.push(null); continue; }
    if (E.has(t.id)) { R.list.dup++; continue; }
    const e = { id: t.id, kind: t.kind, kym: Number.isFinite(+x.id) && x.id !== null && x.id !== '' ? +x.id : null, name: String(x.name || ''),
      views: Number.isFinite(+x.views) ? +x.views : null, year: +x.year > 0 ? +x.year : null, tags: Array.isArray(x.tags) ? [...new Set(x.tags.map(String))] : [],
      type: Array.isArray(x.cat) ? x.cat.map(String) : [], status: '', origin: '', page: null, from: 'list' };
    if (Array.isArray(x.tags) && e.tags.length !== x.tags.length) R.list.tagsRepeated++;
    E.set(e.id, e); R.list.entries++;
    if (e.kym != null && !byKym.has(e.kym)) byKym.set(e.kym, e);
    for (const c of e.type) vocab.add(c);
  }
  R.list.bad = R.list.bad.filter(Boolean).concat(R.list.bad.filter(b => b === null).length ? [`... ${R.list.bad.filter(b => b === null).length} more`] : []);
  // ---- 2. the pages, one at a time (each reduced to what the network needs, its text let go)
  const pageSrc = [];
  for (const p of o.pages || []) pageSrc.push(await openSource(p));
  for (const p of o.later || []) { const S = await openSource(p); S.later = true; pageSrc.push(S); }
  say(`the list: ${R.list.entries} entries`);
  const files = [], seen = new Map();   // (seen: KYM id -> whether its page read was a later one)
  for (const S of pageSrc) for (const p of S.list) {
    const q = slash(p), m = PAGE_RE.exec(q);
    if (m && !JUNK.test(q)) files.push({ S, p, kym: +m[1], later: !!S.later });
    else if (PAGE_LIKE.test(q) && !JUNK.test(q)) { R.pages.unmatched++; if (R.pages.unmatchedEx.length < 10) R.pages.unmatchedEx.push(`${S.name}: ${p}`); }
  }
  // (by id, an entry's later page first: it is the one read)
  files.sort((a, b) => a.kym - b.kym || (b.later - a.later) || (a.p < b.p ? -1 : 1));
  R.pages.found = files.length; R.pages.later = files.filter(f => f.later).length;
  say(`the pages: ${files.length} found in ${pageSrc.length} sources`);
  const users = new Set(), dec = new TextDecoder('utf-8'), said = new Map();   // (said: a link target's names as the pages' links write them)
  // (every text kept from a page copied into a string of its own, once: a piece cut from a page's text would keep the
  // whole page alive in V8, 150 KB for each id; the same id, heading or tag is kept once)
  const pool = new Map(), own = x => { if (x == null) return x; let c = pool.get(x); if (c === undefined) { c = Buffer.from(String(x), 'utf8').toString('utf8'); pool.set(c, c); } return c; };
  let tRead = 0, tParse = 0, bytes = 0;
  const diff = (field, e, a, b) => { const d = R.diff[field] || (R.diff[field] = { n: 0, ex: [] }); d.n++; if (d.ex.length < 6) d.ex.push(`${e.kym} ${e.name || e.id}: list ${JSON.stringify(a)}, page ${JSON.stringify(b)}`); };
  const warnPage = (w, file) => { R.pages.warn[w] = (R.pages.warn[w] || 0) + 1; const x = R.pages.warnEx[w] || (R.pages.warnEx[w] = []); if (x.length < 10) x.push(file); };
  let nth = 0;
  for (const f of files) {
    if (++nth % 2000 === 0) say(`page ${nth} of ${files.length} (${R.pages.read} read, ${R.pages.failed.length} failed)`);
    if (seen.has(f.kym)) { if (seen.get(f.kym) && !f.later) R.pages.replaced.push(`${f.kym}: ${f.S.name}/${f.p} left out, its later page read`); else R.pages.dup++; continue; }
    seen.set(f.kym, f.later);
    let t = Date.now(), text;
    try { const b = await f.S.bytes(f.p); bytes += b.length; text = dec.decode(b); }
    catch (err) { R.pages.failed.push({ file: f.p, kym: f.kym, why: 'could not be read: ' + String(err && err.message || err) }); if (f.later) seen.delete(f.kym); continue; }
    tRead += Date.now() - t; t = Date.now();
    let r;
    try { r = parsePage(text, { known: E }); } catch (err) { r = { ok: false, why: 'the reader failed: ' + String(err && err.message || err) }; }
    tParse += Date.now() - t;
    text = null;
    if (!r.ok) { R.pages.failed.push({ file: f.p, kym: f.kym, why: r.why }); if (f.later) seen.delete(f.kym); continue; }   // (a later page that fails: the scrape's is read)
    if (r.kymId != null && r.kymId !== f.kym && R.pages.idDiffers.length < 50) R.pages.idDiffers.push(`${f.p}: the page says entry ${r.kymId}`);
    const kym = r.kymId != null ? r.kymId : f.kym;
    let e = byKym.get(kym) || byKym.get(f.kym) || null;
    const byAddress = !e && r.self && E.has(r.self);
    if (byAddress) e = E.get(r.self);
    // (a second page of one entry, by its id or its address, is left out and said: the first read is kept)
    if (e && e.page) { R.pages.twice++; R.pages.conflict.push(`${f.p}: entry ${kym} (${r.self || 'no address'}) is ${e.id}, read already from another page; this one left out`); continue; }
    if (byAddress && e.kym != null && e.kym !== kym) { R.pages.twice++; R.pages.conflict.push(`${f.p}: entry ${kym}'s address ${r.self} is entry ${e.kym}'s in the list; this page left out`); continue; }
    if (byAddress && e.kym == null) { e.kym = kym; byKym.set(kym, e); }
    const newId = e ? null : own(r.self || 'kym/' + kym);
    if (newId && E.has(newId)) { R.pages.twice++; R.pages.conflict.push(`${f.p}: ${newId} is another entry's address already; this page left out`); continue; }
    R.pages.read++;
    for (const w of r.warn) warnPage(w, f.p);
    if (!e) {
      const id = newId;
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
      if (r.type.length && !sameSet(r.type, e.type)) diff('type', e, e.type, r.type);
      if (!r.type.length && e.type.length) warnPage('no Type: on the page (the list\'s types kept)', f.p);
    }
    if (r.name) e.name = own(r.name);
    if (r.year) e.year = r.year;
    if (r.views != null) e.views = r.views;
    if (r.tags.length || !e.tags.length) e.tags = r.tags.map(own);
    if (r.type.length) e.type = r.type.map(own);
    e.status = own(r.status); e.origin = r.origin ? own(r.origin.text) : ''; e.from = 'page';
    for (const t of e.type) vocab.add(t);
    for (const u of r.users) users.add(own(u));
    const nm = (id, n) => { if (n && !names.has(id)) names.set(own(id), own(n)); };
    if (r.series) nm(r.series.id, r.series.name);
    for (const x of r.related.concat(r.sub)) nm(x.id, x.name);
    if (r.origin) for (const x of r.origin.links) nm(x.id, x.name);
    // (a mention's text is a name for its target only where it spells the target's address and is written as a name, with
    // a capital: Know Your Meme for sites/knowyourmeme, Japan for cultures/japan--2, not "trolling" in a sentence; counted,
    // the most used wins)
    for (const [id, m] of r.mentions) if (!E.has(id)) for (const tx of m.texts) {
      if (!tx || !/\p{Lu}/u.test(tx) || key(tx) !== key(slugBase(id))) continue;
      let v = said.get(id); if (!v) said.set(own(id), v = new Map());
      v.set(own(tx), (v.get(tx) || 0) + 1);
    }
    e.page = { series: r.series ? own(r.series.id) : null, origin: r.origin ? { text: own(r.origin.text), links: r.origin.links.map(x => ({ id: own(x.id), kind: x.kind })) } : null,
      mentions: [...r.mentions].map(([id, m]) => [own(id), m.kind, m.heads.map(own)]), related: r.related.map(x => [own(x.id), x.kind]), sub: r.sub.map(x => [own(x.id), x.kind]),
      relatedN: r.relatedN, subN: r.subN, category: own(r.category), skipped: r.skipped };
    mem();
  }
  R.times.read = tRead; R.times.parse = tParse; R.pages.mb = +(bytes / 1e6).toFixed(1);
  say(`the pages: ${R.pages.read} read, ${R.pages.failed.length} failed`);
  const res = id => alias.get(id) || id;
  mem();
  const pageEntries = [...E.values()].filter(e => e.page);
  const voted = id => { const v = said.get(id); if (!v) return ''; let best = '', bn = 0; for (const [t, c] of v) if (c > bn || (c === bn && t < best)) { best = t; bn = c; } return best; };
  const linkName = id => names.get(id) || voted(id) || slugName(id);
  // ---- 2b. a link to an address that is no entry of the list (KYM's older addresses, which its site still answers):
  // the entry it names, where exactly one fits, so one thing is one node. In order: a list entry whose address has the
  // same letters and digits and the same --N ending (KYM once wrote an apostrophe as a dash: arthur-s-fist for
  // arthurs-fist); a hub whose address after its kind is the same so (KYM's addresses before the hubs had folders:
  // /memes/twitter for sites/twitter, /memes/2014-ferguson-riots for events/2014-ferguson-riots); a list entry of the same
  // name whose address differs only by its --N ending (KYM numbers a second entry of a title already taken, and the list
  // holds one of the two: abridged-series--2 for abridged-series). A hub's address no entry has is read as the one hub entry
  // of the same letters and digits under any hub kind (KYM moved hubs between kinds: sites/barack-obama for
  // people/barack-obama, sites/boingboing for sites/boing-boing), and a meme's address that fits several hubs as the one of
  // them that is an entry. The rest stay nodes of their own (page_c link: KYM's entries the list lacks), counted apart in
  // the report
  const linkKind = new Map();   // (every link's target, its address as the pages write it after the renames -> its kind)
  const target = (id, kind) => { const r = res(id); if (!E.has(r) && !linkKind.has(r)) linkKind.set(r, kind); };
  for (const e of pageEntries) {
    const P = e.page;
    for (const [id, kind] of P.mentions) target(id, kind);
    if (P.series) target(P.series, normLink(KYM + P.series).kind);
    for (const [id, kind] of P.related.concat(P.sub)) target(id, kind);
    if (P.origin) for (const x of P.origin.links) target(x.id, x.kind);
  }
  const slugKey = id => { const b = id.split('/').pop(), m = /--(\d+)$/.exec(b); return key(m ? b.slice(0, m.index) : b) + (m ? '--' + m[1] : ''); };
  const index = (ids, f) => { const m = new Map(); for (const id of ids) { const k = f(id); if (!k) continue; const a = m.get(k); if (a) { if (!a.includes(id)) a.push(id); } else m.set(k, [id]); } return m; };
  const memeIds = [...E.values()].filter(e => e.kind === 'meme' && !e.id.startsWith('kym/')).map(e => e.id);
  const hubIds = [...E.values()].filter(e => HUBS.includes(e.kind)).map(e => e.id).concat([...linkKind].filter(([, k]) => HUBS.includes(k)).map(([id]) => id));
  const bySlug = index(memeIds, slugKey), byHub = index(hubIds, slugKey), byBase = index(memeIds, id => key(slugBase(id)));
  const moved = { address: [], hub: [], twin: [], kind: [] };
  // (a hub's address first, so a meme's address finds the hub entry among the hubs of its letters)
  for (const [id, kind] of [...linkKind]) {
    if (!HUBS.includes(kind)) continue;
    const h = (byHub.get(slugKey(id)) || []).filter(x => x !== id && E.has(x));
    if (h.length !== 1) continue;
    alias.set(id, h[0]); linkKind.delete(id); moved.kind.push(`${id} -> ${h[0]}`);
  }
  for (const [id, kind] of [...linkKind]) {
    if (kind !== 'meme') continue;
    const a = bySlug.get(slugKey(id)), h = byHub.get(slugKey(id)), nm = key(linkName(id));
    const he = h && h.filter(x => E.has(x)), t = a ? null : (byBase.get(key(slugBase(id))) || []).filter(x => key(E.get(x).name) === nm);
    const [to, how] = a && a.length === 1 ? [a[0], 'address'] : !a && h && (h.length === 1 || he.length === 1) ? [res(he.length === 1 ? he[0] : h[0]), 'hub'] : !a && !h && t.length === 1 ? [t[0], 'twin'] : [null, null];
    if (!to) continue;
    alias.set(id, to); linkKind.delete(id); moved[how].push(`${id} -> ${to}`);
  }
  R.moved = { address: moved.address.length, hub: moved.hub.length, twin: moved.twin.length, kind: moved.kind.length, ex: Object.fromEntries(Object.entries(moved).map(([k, v]) => [k, v.slice(0, 8)])) };
  say(`older addresses: ${moved.address.length} to a list entry, ${moved.hub.length} to a hub, ${moved.twin.length} to a list entry of the same name, ${moved.kind.length} hubs' to a hub entry of another kind or spelling`);
  // ---- 3. every node a link names that is no entry: a hub (or an entry not in the dump), its name from the pages' links
  // (series, family, origin links' texts; else a mention's text that spells its address; else the address in words)
  const N = new Map(E);   // id -> node (the entries, then the rest)
  const stub = (id, kind, from) => { if (!N.has(id)) N.set(id, { id, kind: linkKind.get(id) || kind, kym: null, name: linkName(id), views: null, year: null, tags: [], type: [], status: '', origin: '', page: null, from }); return N.get(id); };
  for (const e of pageEntries) {
    const P = e.page;
    for (const [id, kind] of P.mentions) stub(res(id), kind, 'link');
    if (P.series) stub(res(P.series), normLink(KYM + P.series).kind, 'link');
    for (const [id, kind] of P.related.concat(P.sub)) stub(res(id), kind, 'link');
    if (P.origin) for (const x of P.origin.links) stub(res(x.id), x.kind, 'link');
  }
  // ---- 4. KYM's own kinds of meme (kind type), but those the owner keeps as memes (--not-types; NOT_TYPES by default);
  // a type's singular and plural are one node, merged once the links are made (5b)
  const forms = typeForms(vocab), types = [], notTypes = new Set((o.notTypes == null ? NOT_TYPES : o.notTypes).map(x => String(x).trim().toLowerCase()).filter(Boolean)), keptMemes = [];
  for (const nd of N.values()) if (nd.kind === 'meme' && forms.has(typeKey(nd.name))) { if (notTypes.has(nd.id)) keptMemes.push(nd.id); else { nd.kind = 'type'; types.push(nd); } }
  const groups = pluralGroups(types);
  say(`the nodes: ${N.size} (${types.length} types, ${groups.length} of them pairs of a singular and its plural)`);
  // ---- 5. the links
  let rows = [];   // [source, target, weight, kind, dir, note]
  const count = {};
  const add = (a, b, w, kind, dir, note) => { const r = [a, b, w, kind, dir, note || '']; rows.push(r); count[kind] = (count[kind] || 0) + 1; return r; };
  // mention: source the page, weight 1; a pair that names each other is one link of weight 2 (dir both)
  const M = new Map(), HD = new Map();   // (HD: a mention row -> its headings each way, for the merge in 5b)
  let selfVia = 0;
  // (a page that names one entry by two addresses: one mention, the headings of both)
  for (const e of pageEntries) for (const [id, , heads] of e.page.mentions) { const b = res(id); if (b === e.id) { selfVia++; continue; } const k = e.id + '\u0000' + b, was = M.get(k); M.set(k, was ? [...new Set(was.concat(heads))] : heads); }
  const done = new Set();
  let both = 0;
  for (const [k, heads] of M) {
    const [a, b] = k.split('\u0000'), back = M.get(b + '\u0000' + a);
    if (back) { const pk = a < b ? a + '\u0000' + b : b + '\u0000' + a; if (done.has(pk)) continue; done.add(pk); both++; HD.set(add(a, b, 2, 'mention', 'both', heads.join('; ') + ' / ' + back.join('; ')), [heads, back]); }
    else HD.set(add(a, b, 1, 'mention', 'one', heads.join('; ')), [heads, []]);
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
  // origin: the page's origin link, else its text matched to a hub by name, else a hub of its own (kind origin; its id the
  // text as a slug in any script, with a short hash of the text where another text gives the same slug: C++ and C#)
  const hubIdx = new Map(), ogText = new Map();
  const rank = nd => HUBS.indexOf(nd.kind) * 1e12 - (nd.views || 0);
  for (const nd of N.values()) if (HUBS.includes(nd.kind)) for (const k of new Set([key(nd.name), key(slugBase(nd.id))])) { if (!k) continue; const o2 = hubIdx.get(k); if (!o2 || rank(nd) < rank(o2)) hubIdx.set(k, nd); }
  const og = { link: 0, name: 0, own: 0, none: 0, empty: 0, self: 0, ownHubs: 0, slugShared: 0, noneTexts: {}, ownEx: [], nameEx: [], selfEx: [] };
  for (const e of pageEntries) {
    const o2 = e.page.origin;
    if (!o2 || !o2.text && !o2.links.length) { og.empty++; continue; }
    if (o2.links.length) { const to = new Set(o2.links.map(x => res(x.id))); to.delete(e.id); for (const b of to) add(e.id, b, 1, 'origin', 'one', 'link'); if (to.size) og.link++; else og.self++; continue; }
    const txt = o2.text.trim();
    if (NO_ORIGIN.test(txt)) { og.none++; og.noneTexts[txt] = (og.noneTexts[txt] || 0) + 1; continue; }
    const hit = hubIdx.get(key(txt)) || hubIdx.get(key(txt.replace(/\s*\([^)]*\)\s*/g, ' ')));
    // (a hub whose origin text is its own name, Omegle's "Omegle": no link to itself)
    if (hit && hit.id === e.id) { og.self++; if (og.selfEx.length < 12) og.selfEx.push(e.id); continue; }
    if (hit) { add(e.id, hit.id, 1, 'origin', 'one', 'name'); og.name++; if (og.nameEx.length < 12) og.nameEx.push(`${txt} -> ${hit.id}`); continue; }
    // (an origin of its own: its id under origin/, which no entry's address can be, so never the entry itself)
    const ok = originKey(txt);
    let id = 'origin/' + slugify(txt);
    if (ogText.has(id) && ogText.get(id) !== ok) { id += '-' + hash6(ok); og.slugShared++; }
    if (!N.has(id)) { N.set(id, { id, kind: 'origin', kym: null, name: txt, views: null, year: null, tags: [], type: [], status: '', origin: '', page: null, from: 'text' }); ogText.set(id, ok); og.ownHubs++; }
    add(e.id, id, 1, 'origin', 'one', 'own'); og.own++;
    if (og.ownEx.length < 12) og.ownEx.push(txt);
  }
  // tags: over every entry (the list's and the pages'), each entry's 5 strongest at 0.15 or more
  const ents = [...E.values()], T = ents.map(e => e.tags);
  const hubNames = new Set([...N.values()].map(nd => nd.name.toLowerCase()));
  let t = Date.now();
  const rules = userTagRules(T, users, hubNames);
  const drop = o.dropTags ? rules[o.dropTags] : null;   // (checked at the start)
  say('the tag links');
  const TL = tagLinks(T, { k: o.tagK || 5, min: o.tagMin == null ? 0.15 : o.tagMin, drop: drop ? drop.tags : null });
  for (const [k, s] of TL.links) { const [i, j] = k.split(' ').map(Number); add(ents[i].id, ents[j].id, NETK.f32(Math.round(s * 1e4) / 1e4), 'tags', 'none', shared(TL, i, j).join(TAG_SEP)); }
  say(`the tag links: ${TL.links.size}; the three username rules measured next`);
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
    say(`the looks: ${EM.keys.length} pictures of ${EM.dim} numbers`);
    let lastSaid = 0;
    const NB = await nearestThreads(EM, 5, -1, o.threads || 2, (i, n) => { if (i - lastSaid >= 2000) { lastSaid = i; say(`looks: picture ${i} of ${n}`); } });
    const unknownEx = EM.keys.filter((k, i) => !idx[i]).slice(0, 10);
    let unknown = idx.filter(x => !x).length;
    for (const [k, s] of NB.links) { const [i, j] = k.split(' ').map(Number); if (idx[i] && idx[j] && idx[i] !== idx[j]) add(idx[i].id, idx[j].id, NETK.f32(Math.round(s * 1e4) / 1e4), 'looks', 'none', ''); }
    looks = { pictures: EM.keys.length, dim: EM.dim, unknown, unknownEx, bad: EM.bad.slice(0, 10), ms: Date.now() - t, threads: o.threads || 2 };
  }
  // ---- 5b. a type's singular and plural, one node (the owner, 7 December 2026: "Merge"): the one kept is the entry (its
  // page read, else in the list: KYM's own address for it, where the other is an address no entry has), else the one with
  // more links in (mention + series + origin), else the first id; the other's links moved onto it (mergeRows), its name
  // kept in the row's aka column. A family link the merge puts beside a series link that says it is left out, as in 5
  const merged = [], via = new Map(), mergedLinks = { moved: 0, self: 0, combined: 0, familySaid: 0, entries: 0 };
  if (groups.length) {
    const inOf = new Map(), inG = new Set(groups.flat().map(nd => nd.id));
    // (a link both ways, two pages that name each other, is a link in at both ends)
    for (const r of rows) if (r[3] === 'mention' || r[3] === 'series' || r[3] === 'origin') for (const x of r[4] === 'both' ? [r[0], r[1]] : [r[1]]) if (inG.has(x)) inOf.set(x, (inOf.get(x) || 0) + 1);
    const ent = nd => (nd.from === 'page' ? 2 : nd.from === 'list' ? 1 : 0), cmp = (a, b) => ent(b) - ent(a) || (inOf.get(b.id) || 0) - (inOf.get(a.id) || 0) || (a.id < b.id ? -1 : 1);
    for (const g of groups) {
      const s = g.slice().sort(cmp), k = s[0], d = s.slice(1);
      const why = ent(k) > ent(d[0]) ? (k.from === 'page' ? 'the entry: its page read' : 'the entry: in the list') : (inOf.get(k.id) || 0) > (inOf.get(d[0].id) || 0) ? 'more links in' : 'the first id';
      for (const x of d) { via.set(x.id, k.id); N.delete(x.id); types.splice(types.indexOf(x), 1); (k.aka || (k.aka = [])).push(x.name); }
      merged.push({ keep: k.id, name: k.name, from: k.from, in: inOf.get(k.id) || 0, why, drop: d.map(x => ({ id: x.id, name: x.name, from: x.from, in: inOf.get(x.id) || 0, kym: x.kym == null ? null : x.kym })) });
    }
    // (an older address that named a node now merged: the kept one)
    for (const [a, b] of alias) if (via.has(b)) alias.set(a, via.get(b));
    const MR = mergeRows(rows, via, HD);
    Object.assign(mergedLinks, { moved: MR.moved, self: MR.self, combined: MR.combined });
    const par = new Map();
    for (const r of MR.rows) if (r[3] === 'series') { const s = par.get(r[0]); if (s) s.add(r[1]); else par.set(r[0], new Set([r[1]])); }
    const said = r => { const pa = par.get(r[0]), pb = par.get(r[1]); return (pb && pb.has(r[0])) || (pa && pa.has(r[1])) || (r[5] === 'sibling' && pa && pb && [...pa].some(p => pb.has(p))); };
    rows = MR.rows.filter(r => { if (r[3] !== 'family' || !MR.at.has(r) || !said(r)) return true; mergedLinks.familySaid++; return false; });
    for (const k of Object.keys(count)) delete count[k];
    for (const r of rows) count[r[3]] = (count[r[3]] || 0) + 1;
    both = rows.filter(r => r[3] === 'mention' && r[4] === 'both').length;
    say(`merged: ${merged.map(m => `${m.drop.map(x => x.id).join(', ')} -> ${m.keep}`).join('; ')} (${MR.moved} links moved, ${MR.combined} folded into another, ${MR.self} to itself left out)`);
  }
  // ---- 6. pictures: each entry's key, by its KYM id (checked against the picture sources when given)
  const pics = new Map();   // kym -> { large: { S, p, ext }, small }
  for (const p of o.images || []) {
    const S = await openSource(p);
    R.pictures.sources++;
    for (const q of S.list) {
      const m = picOf(q, S.name);
      if (!m) { if (PIC_LIKE.test(q) && !JUNK.test(slash(q))) { R.pictures.unmatched++; if (R.pictures.unmatchedEx.length < 10) R.pictures.unmatchedEx.push(`${S.name}: ${q}`); } continue; }
      const x = pics.get(m.id) || {};
      if (!x[m.size]) { x[m.size] = { S, p: q, ext: m.ext }; pics.set(m.id, x); }
    }
  }
  R.pictures.checked = R.pictures.sources > 0;
  // (an entry merged into another keeps no row: its KYM id, picture, views and year are not in the tables; the report names it)
  for (const m of merged) for (const x of m.drop) if (x.kym != null) { mergedLinks.entries++; x.picture = R.pictures.checked ? !!pics.get(x.kym) : null; }
  const noPic = [], entsKept = via.size ? ents.filter(e => N.get(e.id) === e) : ents;   // (an entry merged into another: no row, no picture)
  for (const e of entsKept) {
    if (e.kym == null) { e.image = ''; continue; }
    if (!R.pictures.checked) { e.image = `img/${e.kym}.jpg`; continue; }
    const x = pics.get(e.kym);
    if (x && x.large) R.pictures.large++;
    if (x && x.small) R.pictures.small++;
    if (x && (x.large || x.small)) { R.pictures.either++; e.image = `img/${e.kym}.${(x.large || x.small).ext}`; e.pic = x.large || x.small; e.picSmall = x.large && x.small ? x.small : null; }
    else { e.image = ''; noPic.push(e); }
  }
  // ---- 7. the sets: main, an entry whose page was read and every node a main page links to (mention, series, origin,
  // family) that is no list entry without a page of its own (a hub, a type, an origin, an entry not in the list); extra,
  // the rest: the list's entries the scraper never fetched a page for (a meme a main page names among them)
  const NET_KINDS = new Set(['mention', 'series', 'origin', 'family']), fromMain = new Set();
  for (const r of rows) if (NET_KINDS.has(r[3])) { const a = N.get(r[0]), b = N.get(r[1]); if (a && a.from === 'page') fromMain.add(r[1]); if (b && b.from === 'page') fromMain.add(r[0]); }
  const setOf = nd => (nd.from === 'page' || (fromMain.has(nd.id) && !(nd.kind === 'meme' && nd.from === 'list')) ? 'main' : 'extra');
  // ---- 8. the tables
  const nodeRows = [['id', 'name', 'kind_c', 'page_c', 'set_c', 'url', 'image', 'kym', 'year_n', 'views_n', 'status_c', 'origin', 'type', 'tags', 'aka', 'color'].join('\t')];
  const pageC = nd => (nd.from === 'page' ? 'page' : nd.from === 'list' ? 'list' : nd.from === 'text' ? 'text' : 'link');
  const url = nd => (nd.kind === 'origin' ? '' : KYM + nd.id.split('/').map(encodeURIComponent).join('/'));
  const kindOrder = ['meme', 'type', ...HUBS, 'origin'];
  const all = [...N.values()];
  const listed = all.filter(nd => E.has(nd.id)), rest = all.filter(nd => !E.has(nd.id)).sort((a, b) => kindOrder.indexOf(a.kind) - kindOrder.indexOf(b.kind) || (a.id < b.id ? -1 : 1));
  for (const nd of listed.concat(rest)) nodeRows.push([nd.id, nd.name, nd.kind, pageC(nd), setOf(nd), url(nd), nd.image || '', nd.kym == null ? '' : nd.kym, nd.year || '', nd.views == null ? '' : nd.views,
    nd.status ? nd.status.toLowerCase() : '', nd.origin, nd.type.join(', '), nd.tags.join(TAG_SEP), (nd.aka || []).join(TAG_SEP), KINDS[nd.kind]].map(cell).join('\t'));
  const sepTags = new Set();
  for (const e of ents) for (const tg of e.tags) if (tg.includes(TAG_SEP)) sepTags.add(tg);
  say('the tables written in memory');
  rows.sort((a, b) => LINK_KINDS.indexOf(a[3]) - LINK_KINDS.indexOf(b[3]));   // (stable: each kind in the order made)
  const edgeRows = [['source', 'target', 'weight', 'kind', 'dir', 'note'].join('\t')].concat(rows.map(r => r.map(cell).join('\t')));
  const nodesText = nodeRows.join('\n') + '\n', edgesText = edgeRows.join('\n') + '\n';
  // the tables read back as NETK reads them (the studio's reader): every link's ends found, no id twice
  t = Date.now();
  const back = NETK.tables({ nodes: nodesText, edges: edgesText });
  R.times.check = Date.now() - t;
  mem();
  // ---- 9. the report
  const byKind = {}, byPage = {}, bySet = {}, kindSet = {}, mainListMemes = { linked: 0 }, linkMemes = { main: 0, extra: 0, ex: [] };
  for (const nd of all) {
    byKind[nd.kind] = (byKind[nd.kind] || 0) + 1; const pc = pageC(nd); byPage[pc] = (byPage[pc] || 0) + 1;
    const st = setOf(nd), ks = kindSet[nd.kind] || (kindSet[nd.kind] = { main: 0, extra: 0 }); ks[st]++; bySet[st] = (bySet[st] || 0) + 1;
    if (st === 'extra' && fromMain.has(nd.id)) mainListMemes.linked++;
    if (nd.kind === 'meme' && pc === 'link') { linkMemes[st]++; if (linkMemes.ex.length < 12) linkMemes.ex.push(nd.id); }
  }
  const selfLinks = rows.filter(r => r[0] === r[1]).length;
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
  // each type's evidence, for the owner to confirm the list: how many entries KYM types with it, its series children on
  // the pages read, the sub-entries its own page counts
  const typed = new Map(), kids = new Map();
  for (const e of ents) for (const ty of new Set(e.type)) typed.set(ty, (typed.get(ty) || 0) + 1);
  for (const r of rows) if (r[3] === 'series') kids.set(r[1], (kids.get(r[1]) || 0) + 1);
  const typeRows = types.map(nd => { let on = 0; for (const ty of forms.get(typeKey(nd.name)) || []) on += typed.get(ty) || 0; return { id: nd.id, name: nd.name, typedOn: nd.id === 'memes' ? null : on, children: kids.get(nd.id) || 0, sub: nd.page ? nd.page.subN || 0 : null, aka: nd.aka || [] }; })
    .sort((a, b) => (a.name < b.name ? -1 : 1));
  const ms = Date.now() - T0;
  const report = {
    made: new Date().toISOString(), ms, peakMB: Math.round(peak / 1e6),
    list: R.list, pages: Object.assign({}, R.pages, { msRead: tRead, msParse: tParse, msPerPage: R.pages.read ? +((tRead + tParse) / R.pages.read).toFixed(2) : null }),
    nodes: { total: all.length, byKind, byPage, bySet, kindSet, extraNamedByMain: mainListMemes.linked, linkMemes, olderAddresses: R.moved },
    links: { total: rows.length, byKind: count, self: selfLinks,
      mention: { rows: count.mention || 0, both, perPageMedian: perPage.length ? perPage[perPage.length >> 1] : 0, perPageMost: perPage.length ? perPage[perPage.length - 1] : 0, toKind: mentionKinds, selfViaAlias: selfVia,
        skippedBoxes: pageEntries.reduce((a, e) => a + e.page.skipped.box, 0), skippedLists: pageEntries.reduce((a, e) => a + e.page.skipped.list, 0) },
      series: { rows: count.series || 0, parents: kids.size },
      family: { pairs: famPairs, saidBySeries: famSaid, new: count.family || 0, shown: pageEntries.reduce((a, e) => a + e.page.related.length + e.page.sub.length, 0), given: pageEntries.reduce((a, e) => a + (e.page.relatedN || 0) + (e.page.subN || 0), 0) },
      origin: og,
      tags: { items: TL.n, links: TL.links.size, linked: TL.linked, median: TL.median, most: TL.most, none: TL.none, dropped: o.dropTags || null, rules: tagMeasure, users: users.size,
        sep: TAG_SEP, holdingSep: [...sepTags].slice(0, 10), repeatedInList: R.list.tagsRepeated },
      looks },
    types: { rule: 'an entry (no hub) whose name, lower case with dashes, is a KYM type (list cat, page Type:) singular or plural, internet-<type>, <stem>-images|-videos|-sites, or memes', vocabulary: vocab.size,
      list: types.map(nd => `${nd.name} (${nd.id})`).sort(), evidence: typeRows, keptAsMemes: keptMemes,
      notTypes: { ids: [...notTypes], byDefault: o.notTypes == null, unused: [...notTypes].filter(id => !keptMemes.includes(id)) }, merged, mergedLinks },
    hubs, parents,
    pictures: Object.assign({}, R.pictures, { without: noPic.length, withoutList: noPic.slice(0, 20).map(e => `${e.kym} ${e.name}`), noKymId: entsKept.filter(e => e.kym == null).length }),
    diff: R.diff,
    netk: { n: back.n, m: back.m, skipped: back.skipped, dup: back.dup, warn: back.warn, layout: 'none (NETK.tables needs none; NETK.pack seeds a stand-in scatter, tools/nets/convert.mjs a layout up to 50,000 nodes)' },
    times: R.times,
  };
  const desc = `Know Your Meme, as scraped (${R.list.entries.toLocaleString('en-GB')} entries in the scraper's list, ${R.pages.read.toLocaleString('en-GB')} pages read): ` +
    `every entry and every hub a link names (kind_c: meme, type, site, culture, subculture, event, person, origin), ` +
    `with every link kind in one table (kind: ${LINK_KINDS.filter(k => count[k]).join(', ')})${merged.length ? `; a type's singular and plural are one node, the other's name in aka` : ''}. Made by tools/nets/memes/build.mjs; no layout yet.\n`;
  return { nodes: nodesText, edges: edgesText, description: desc, rows, report, text: reportText(report), entries: entsKept };
}

// the report in words
export function reportText(r) {
  const n = v => (v == null ? '-' : Number(v).toLocaleString('en-GB')), L = [];
  const kinds = o => Object.entries(o).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} ${n(v)}`).join(', ');
  L.push(`The meme set: ${n(r.nodes.total)} nodes, ${n(r.links.total)} links (${(r.ms / 1000).toFixed(1)} s, at most ${r.peakMB} MB)`);
  L.push(`  the list: ${n(r.list.entries)} entries${r.list.dup ? `, ${r.list.dup} repeated` : ''}${r.list.bad.length ? `, unreadable: ${r.list.bad.join('; ')}` : ''}`);
  L.push(`  the pages: ${n(r.pages.found)} found, ${n(r.pages.read)} read (${r.pages.mb} MB; ${r.pages.msPerPage} ms a page: reading ${n(r.pages.msRead)} ms, parsing ${n(r.pages.msParse)} ms), ${r.pages.failed.length} failed${r.pages.dup ? `, ${r.pages.dup} repeated` : ''}`);
  if (r.pages.later) L.push(`    ${n(r.pages.later)} pages fetched later (--later)${r.pages.replaced.length ? `; ${r.pages.replaced.length} scrape pages left out for a later page of their entry: ${r.pages.replaced.slice(0, 10).join('; ')}` : '; none of their entries had a page in the scrape'}`);
  for (const f of r.pages.failed.slice(0, 30)) L.push(`    failed: ${f.file}: ${f.why}`);
  for (const [w, c] of Object.entries(r.pages.warn)) L.push(`    ${c} pages: ${w}: ${(r.pages.warnEx[w] || []).join(', ')}${c > 10 ? ' ...' : ''}`);
  if (r.pages.twice) L.push(`    ${r.pages.twice} pages left out: a second page of an entry already read`);
  if (r.pages.unmatched) L.push(`    ${r.pages.unmatched} files that look like pages but are not named <id>.html: ${r.pages.unmatchedEx.join('; ')}`);
  for (const x of r.pages.idDiffers.slice(0, 10)) L.push(`    ${x}`);
  for (const x of r.pages.conflict.slice(0, 10)) L.push(`    ${x}`);
  if (r.pages.renamed.length) L.push(`    ${r.pages.renamed.length} entries' addresses differ from the list's (the page's kept, the list's read as the same): ${r.pages.renamed.slice(0, 5).join('; ')}`);
  L.push(`Nodes by kind: ${kinds(r.nodes.byKind)}`);
  L.push(`  by source (page_c): ${kinds(r.nodes.byPage)}`);
  if (r.nodes.bySet) {
    L.push(`  by set (set_c): ${kinds(r.nodes.bySet)} (extra: the list's entries without a page; ${n(r.nodes.extraNamedByMain)} of them named by a main page's link)`);
    L.push(`    kind: main / extra: ${Object.entries(r.nodes.kindSet).sort((a, b) => b[1].main + b[1].extra - a[1].main - a[1].extra).map(([k, v]) => `${k} ${n(v.main)} / ${n(v.extra)}`).join(', ')}`);
  }
  const lm = r.nodes.linkMemes, mv = r.nodes.olderAddresses;
  if (lm) L.push(`  memes named only by a link (page_c link: no page, not in the list; KYM's entries the list lacks): ${n(lm.main + lm.extra)}, ${n(lm.main)} of them main${lm.ex.length ? ': ' + lm.ex.slice(0, 8).join(', ') : ''}`);
  if (mv) L.push(`  older addresses read as the entry they name: ${n(mv.address)} a list entry's (the same letters and digits), ${n(mv.hub)} a hub's (before the hubs had folders), ${n(mv.twin)} a list entry of the same name (another --N ending), ${n(mv.kind || 0)} a hub's to the one hub entry of its letters (another hub kind or spelling)${['address', 'hub', 'twin', 'kind'].map(k => mv.ex[k].length ? `; ${mv.ex[k].slice(0, 4).join(', ')}` : '').join('')}`);
  L.push(`Links by kind: ${kinds(r.links.byKind)}${r.links.self ? `; ${n(r.links.self)} from a node to itself` : '; none from a node to itself'}`);
  const m = r.links.mention;
  L.push(`  mention: ${n(m.rows)} (${n(m.both)} pairs that name each other, weight 2); ${m.perPageMedian} a page (median, most ${m.perPageMost}); to ${kinds(m.toKind)}; links left out: ${n(m.skippedBoxes)} in the site's boxes and the parts it adds (references, search charts, video strips), ${n(m.skippedLists)} to list pages`);
  L.push(`  series: ${n(r.links.series.rows)} children to ${n(r.links.series.parents)} parents`);
  const f = r.links.family;
  L.push(`  family: ${n(f.pairs)} pairs from Related Entries and Sub-entries (${n(f.shown)} shown on the pages, of the ${n(f.given)} the pages count), ${n(f.saidBySeries)} already said by series, ${n(f.new)} new`);
  const o = r.links.origin;
  L.push(`  origin: ${n(o.link)} by the page's link, ${n(o.name)} by name, ${n(o.own)} to a hub of their own (${n(o.ownHubs)} hubs, kind origin), ${n(o.none)} unknown or none (${Object.entries(o.noneTexts).map(([k, v]) => `${k} ${v}`).join(', ')}), ${n(o.empty)} without an origin, ${n(o.self || 0)} naming the entry itself (no link${o.selfEx && o.selfEx.length ? ': ' + o.selfEx.slice(0, 6).join(', ') : ''})`);
  if (o.nameEx.length) L.push(`    by name: ${o.nameEx.join('; ')}`);
  if (o.ownEx.length) L.push(`    own: ${o.ownEx.join('; ')}${o.slugShared ? ` (${o.slugShared} texts shared a slug with another and took a hash after it)` : ''}`);
  const t = r.links.tags;
  L.push(`  tags: ${n(t.links)} links over ${n(t.linked)} of ${n(t.items)} entries (median ${t.median}, most ${t.most}; ${n(t.none)} with no tag shared by another)${t.dropped ? `, the ${t.dropped} rule applied` : ''}`);
  for (const [k, v] of Object.entries(t.rules)) L.push(`    rule ${k}: ${n(v.distinct)} tags (${n(v.often)} on 2 or more entries, ${n(v.uses)} uses); left out, the tag links would be ${n(v.effect.links)} (${n(v.effect.lost)} lost, ${n(v.effect.gained)} new, ${n(v.effect.itemsChanged)} entries' strongest five changed): ${v.examples.slice(0, 15).join(', ')}`);
  L.push(`    (users seen on the pages: ${n(t.users)}; ${t.dropped ? `applied: the ${t.dropped} rule (--drop-tags ${t.dropped})` : 'recommended, not applied: lonely, --drop-tags lonely'}; users to be measured again on every page)`);
  L.push(`    (the tags column and the notes: tags split by "${t.sep}"; ${t.holdingSep.length ? 'tags holding it: ' + t.holdingSep.join(', ') : 'no tag holds it'}; ${n(t.repeatedInList)} list entries named a tag twice, kept once)`);
  if (r.links.looks) L.push(`  looks: ${n(r.links.looks.pictures)} pictures of ${r.links.looks.dim} numbers, ${n(r.links.looks.unknown)} not matched to an entry${r.links.looks.unknown ? ' (' + r.links.looks.unknownEx.join(', ') + ')' : ''}, ${r.links.looks.ms} ms`);
  else L.push('  looks: none (no embeddings file given)');
  L.push(`Types (kind type): ${r.types.list.length}: ${r.types.list.join(', ')}`);
  L.push(`  the rule: ${r.types.rule} (${r.types.vocabulary} types known)`);
  const nt = r.types.notTypes;
  if (nt) L.push(`  kept as memes (--not-types${nt.byDefault ? ', by default: the owner\'s "topics are not types"' : ''}): ${r.types.keptAsMemes.length ? r.types.keptAsMemes.join(', ') : 'none'}${nt.unused.length ? `; named but no type by the rule: ${nt.unused.join(', ')}` : ''}`);
  const mg = r.types.merged || [], ml = r.types.mergedLinks;
  L.push(`  one node for a type's singular and plural (the owner's "Merge"): ${mg.length ? mg.map(m => `${m.name} (${m.keep}, ${m.from}, links in ${n(m.in)}) took ${m.drop.map(x => `${x.name} (${x.id}, ${x.from}${x.kym != null ? `, KYM ${x.kym}` : ''}, links in ${n(x.in)})`).join(', ')}: ${m.why}`).join('; ') : 'none'}`);
  if (mg.length) L.push(`    their links: ${n(ml.moved)} moved, ${n(ml.combined)} folded into a link of the same kind between the same two nodes (as step 5 makes one: a mention one a way, a page's two names for one node one mention; tag and looks weights added), ${n(ml.self)} to itself left out, ${n(ml.familySaid)} family links series then says left out`);
  const dropEnt = mg.flatMap(m => m.drop.filter(x => x.kym != null).map(x => `${x.name} (${x.id}, KYM ${x.kym}${x.picture ? ', a picture' : x.picture === false ? ', no picture' : ''}) into ${m.keep}`));
  if (mg.length) L.push(`    entries merged into another (their row, KYM id, picture, views and year not in the tables; their links moved, their name in aka): ${dropEnt.length ? dropEnt.join('; ') : 'none (each one merged an address only)'}`);
  L.push('  the evidence, for the owner to confirm (entries KYM types with it; series children on the pages read; sub-entries its page counts, - where its page was not read):');
  for (const x of r.types.evidence) L.push(`    ${x.name} (${x.id}): typed on ${x.typedOn == null ? '- (the entry Memes itself)' : n(x.typedOn)}, ${n(x.children)} series children, ${x.sub == null ? '-' : n(x.sub)} sub-entries${x.aka && x.aka.length ? `; also ${x.aka.join(', ')}` : ''}`);
  L.push('Top hubs (links in: mention + series + origin):');
  for (const h of r.hubs) L.push(`  ${h.name} (${h.id}, ${h.kind}): ${h.links} (${h.mention} + ${h.series} + ${h.origin})`);
  L.push(`Series parents: ${r.parents.map(p => `${p.id} (${p.kind}) ${p.children}`).join(', ')}`);
  const p = r.pictures;
  L.push(p.checked ? `Pictures: ${n(p.either)} entries have one (${n(p.large)} large, ${n(p.small)} small); ${n(p.without)} entries without one${p.without ? ': ' + p.withoutList.join('; ') + (p.without > 20 ? ' ...' : '') : ''}; ${n(p.noKymId)} entries without a KYM id${p.unmatched ? `; ${n(p.unmatched)} files that look like pictures but match no name: ${p.unmatchedEx.join('; ')}` : ''}`
    : `Pictures: not checked (no --images given): every entry with a KYM id keyed img/<id>.jpg; ${n(p.noKymId)} entries without a KYM id`);
  L.push('The pages against the list:');
  if (!Object.keys(r.diff).length) L.push('  no difference');
  for (const [k, v] of Object.entries(r.diff)) L.push(`  ${k}: ${n(v.n)} differ, e.g. ${v.ex.slice(0, 3).join('; ')}`);
  L.push(`Read back as NETK reads it: ${n(r.netk.n)} nodes, ${n(r.netk.m)} links, ${r.netk.skipped} links skipped, ${r.netk.dup} ids repeated${r.netk.warn.length ? '; ' + r.netk.warn.join('; ') : ''}; layout: ${r.netk.layout}`);
  return L.join('\n') + '\n';
}

// (insideRepo: the checkouts the data must stay out of, this one and the main checkout that holds a worktree;
// tools/nets/convert.mjs's, which guards its --out and --cache the same way)
export { insideRepo };

// a JPEG no browser draws whole -> why, or null: cut short (no end marker after its first scan begins: Chromium's
// createImageBitmap refuses such a JPEG, baseline or progressive, as the converter's picture worker found; a thumbnail in
// its EXIF ends with a marker of its own, before the scan, and bytes after the end are no trouble), or over PIC_PX pixels
// (the converter's limit, netconv.js: refused unread); any other kind of file -> null
export const PIC_PX = 50e6;
export function jpegTrouble(b) {
  if (!(b && b.length > 4 && b[0] === 0xff && b[1] === 0xd8)) return null;
  let i = 2, sos = -1;
  while (i + 8 < b.length && i < 4194304) {
    if (b[i] !== 0xff) { i++; continue; }
    const m = b[i + 1];
    if (m === 0xd8 || m === 0x01 || (m >= 0xd0 && m <= 0xd7) || m === 0xff) { i++; continue; }
    if (m === 0xda) { sos = i; break; }
    if (m >= 0xc0 && m <= 0xcf && m !== 0xc4 && m !== 0xc8 && m !== 0xcc) {
      const h = b[i + 5] * 256 + b[i + 6], w = b[i + 7] * 256 + b[i + 8];
      if (w * h > PIC_PX) return `${w} x ${h} pixels: over ${PIC_PX / 1e6} megapixels`;
    }
    i += 2 + b[i + 2] * 256 + b[i + 3];
  }
  if (sos < 0 && i + 8 >= b.length) return 'cut short';   // (it ends before its first scan)
  for (let k = b.length - 2, lo = sos >= 0 ? sos : i; k > lo; k--) if (b[k] === 0xff && b[k + 1] === 0xd9) return null;
  return 'cut short';
}

// --not-types' values -> the ids kept as memes: undefined where none is given (build() then takes NOT_TYPES, the owner's),
// [] for "none" (every type the rule finds kept a type), else the ids given (in place of the default, not beside it)
export const notTypesOf = vals => (vals && vals.length ? vals.flatMap(x => String(x).split(',')).map(x => x.trim()).filter(x => x && x.toLowerCase() !== 'none') : undefined);

// the folder written: the tables, the description, the report (and with copy, each entry's picture as img/<id>.<ext>: the
// large one, or the small one where the large one is a JPEG no browser draws whole, jpegTrouble, which the report says)
export async function writeOut(out, B, o = {}) {
  const abs = path.resolve(out);
  if (insideRepo(abs)) throw new Error(`--out ${out} lies inside the repository (or the checkout that holds this worktree): the meme data never goes into it`);
  fs.mkdirSync(abs, { recursive: true });
  let copied = 0, text = B.text;
  const instead = [];
  if (o.copy) {
    fs.mkdirSync(path.join(abs, 'img'), { recursive: true });
    for (const e of B.entries) {
      if (!e.pic) continue;
      let b = await e.pic.S.bytes(e.pic.p);
      const why = e.picSmall ? jpegTrouble(b) : null;
      if (why) { b = await e.picSmall.S.bytes(e.picSmall.p); instead.push({ kym: e.kym, name: e.name, why }); }
      fs.writeFileSync(path.join(abs, ...e.image.split('/')), b);
      copied++;
    }
    if (B.report.pictures) B.report.pictures.smallInstead = instead;
    text = text.replace(/\n?$/, '\n') + `Pictures copied: ${copied}; the small one in place of the large for ${instead.length}` +
      (instead.length ? ': ' + instead.slice(0, 20).map(x => `${x.kym} ${x.name} (${x.why})`).join('; ') + (instead.length > 20 ? ' ...' : '') : '') + '\n';
  }
  fs.writeFileSync(path.join(abs, 'nodes.tsv'), B.nodes);
  fs.writeFileSync(path.join(abs, 'edges.tsv'), B.edges);
  fs.writeFileSync(path.join(abs, 'data_description.txt'), B.description);
  fs.writeFileSync(path.join(abs, 'report.txt'), text);
  fs.writeFileSync(path.join(abs, 'report.json'), JSON.stringify(B.report, null, 1) + '\n');
  return { out: abs, copied, instead };
}

if (process.argv[1] && path.resolve(process.argv[1]) === SELF) {
  const A = process.argv.slice(2), many = k => A.flatMap((a, i) => (a === k && A[i + 1] ? [A[i + 1]] : [])), arg = k => many(k)[0];
  const listFile = arg('--list'), out = arg('--out');
  if (!out || (!listFile && !many('--pages').length && !many('--later').length)) {
    console.log('usage: node tools/nets/memes/build.mjs --list <nodesALL.json> --pages <folder | ZIP> [--pages ...] [--later <folder | ZIP> ...] [--images <folder | ZIP> ...] --out <dir> [--copy-images] [--looks <file>] [--drop-tags shape|users|lonely] [--not-types <id,id> | none] [--quiet]');
    process.exit(2);
  }
  // (refused before any page is read: the whole dump takes minutes)
  if (arg('--drop-tags') != null && !TAG_RULES.includes(arg('--drop-tags'))) { console.log(`--drop-tags: no rule ${arg('--drop-tags')} (${TAG_RULES.join(', ')})`); process.exit(2); }
  if (insideRepo(out)) { console.log(`--out ${out} lies inside the repository (or the checkout that holds this worktree): the meme data never goes into it`); process.exit(2); }
  const quiet = A.includes('--quiet');
  try {
    const B = await build({ list: listFile ? JSON.parse(fs.readFileSync(listFile, 'utf8')) : [], pages: many('--pages'), later: many('--later'), images: many('--images'), looks: arg('--looks'),
      dropTags: arg('--drop-tags'), notTypes: notTypesOf(many('--not-types')), log: quiet ? null : s => console.log(s) });
    const W = await writeOut(out, B, { copy: A.includes('--copy-images') });
    if (!quiet) process.stdout.write(B.text);
    console.log(`written: ${W.out} (nodes.tsv, edges.tsv, data_description.txt, report.txt, report.json${W.copied ? `, ${W.copied} pictures in img/` : ''}${W.instead && W.instead.length ? `; the small picture for ${W.instead.length} whose large one no browser draws whole` : ''})`);
  } catch (e) { console.log(String(e && e.message || e)); process.exit(1); }
}
