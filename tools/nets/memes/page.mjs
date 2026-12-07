// One Know Your Meme entry page, as the scraper saved it (BeautifulSoup's str(soup), UTF-8), read as text: searched with
// plain string scans and simple patterns, never parsed by a browser or run (tools/nets/SPEC.md, "The meme set").
//   import { parsePage, normLink, HUB_KINDS } from './page.mjs';
//   parsePage(html, { known }) -> { ok, why, ... } (below); normLink(href) -> { id, kind, sub } | { list: true } | null
//   (known: the ids of the list's entries, anything with has(id), so a list page's name that is an entry stays one)

// the five kinds of hub entry KYM keeps under /memes/<kind>/<slug>, and the kind each gives a node
export const HUB_KINDS = { sites: 'site', cultures: 'culture', subcultures: 'subculture', events: 'event', people: 'person' };
// KYM's own list pages under /memes/ (a link to one is no mention, nor a family member, series or origin, unless the list of
// entries holds an entry of that name: parsePage's o.known)
export const LIST_PAGES = new Set(['all', 'popular', 'submissions', 'research', 'confirmed', 'deadpool', 'page', 'trending', 'newsworthy',
  'random', 'new', 'unconfirmed', 'rejected', 'sort', 'search']);
// the article's parts that are no part of its text: the site's trending list, its news, the references, the search charts,
// the site's video and image strips; a part under one of these headings is left out with every part under its sub-headings
// (to the next heading of the same level or higher). *Various Examples* and *Notable Examples* are the article's own: their
// galleries' pictures link to /photos/ (never an entry), and the links in their text (39.html, Downfall: a table of
// examples) are mentions like any other
export const SKIP = /^(Top entries this week|Latest Editorial And News|External References|Search Interest|Search Trends|Recent Videos|Recent Images)/i;
// the entry's family: its series' other entries (Related Entries, the parent's children) and its own (Sub-entries)
export const FAMILY = /^(Related Entries|Sub-entries)/i;

const NAMED = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', ndash: '–', mdash: '—', hellip: '…',
  lsquo: '‘', rsquo: '’', ldquo: '“', rdquo: '”', laquo: '«', raquo: '»', copy: '©', reg: '®',
  trade: '™', eacute: 'é', egrave: 'è', aacute: 'á', agrave: 'à', iacute: 'í', oacute: 'ó',
  uacute: 'ú', ntilde: 'ñ', ouml: 'ö', uuml: 'ü', auml: 'ä', szlig: 'ß', ccedil: 'ç', deg: '°',
  times: '×', middot: '·', bull: '•', shy: '' };
// entities decoded (named ones the site uses, any numeric one); an unknown name kept as written
export const unent = s => String(s).replace(/&(#[xX][0-9a-fA-F]{1,6}|#\d{1,7}|[a-zA-Z]{2,8});/g, (m, e) => {
  if (e[0] === '#') { const c = e[1] === 'x' || e[1] === 'X' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10); return c > 0 && c < 0x110000 ? String.fromCodePoint(c) : m; }
  return Object.prototype.hasOwnProperty.call(NAMED, e) ? NAMED[e] : m;
});
// an HTML fragment's text: block tags read as spaces, other tags dropped, entities decoded, white space one space
export const strip = h => unent(String(h).replace(/<(?:br|\/?p|\/?div|\/?li|\/?h\d|\/?td|\/?tr)\b[^>]*>/gi, ' ').replace(/<[^>]*>/g, '')).replace(/\s+/g, ' ').trim();
const lowerAscii = s => s.replace(/[A-Z]/g, c => c.toLowerCase());
const dec = s => { try { return decodeURIComponent(s); } catch (e) { return s; } };

// a link's address -> the entry it names: { id ('rickroll', 'sites/4chan'), kind ('meme' or a hub kind), sub (it was one of
// the entry's own pages: /photos, /children, /editorships ...) }, { list: true } (a hub kind's list, /memes/sites), or null
// (no KYM entry: another site, /users/, /photos/, /search ...). Ids are the path after /memes/, percent-escapes decoded,
// ASCII letters in lower case, so the list's links and the pages' links meet; /sensitive/memes/... is read as /memes/....
export function normLink(href) {
  // (today's site puts an entry it calls sensitive under /sensitive/memes/<slug>: the same entry)
  let h = unent(href).trim().replace(/^(?:https?:)?\/\/(?:www\.)?knowyourmeme\.com(?::\d+)?(?=\/)/i, '').replace(/^\/sensitive(?=\/memes\/)/i, '');
  if (!/^\/memes\//i.test(h)) return null;
  h = h.replace(/[?#][\s\S]*$/, '');
  const p = h.split('/').filter(Boolean).map(x => lowerAscii(dec(x)).replace(/[\/\t\r\n]/g, ' ').trim()).filter(Boolean);
  if (p.length < 2) return null;
  if (Object.prototype.hasOwnProperty.call(HUB_KINDS, p[1])) return p.length < 3 ? { list: true } : { id: p[1] + '/' + p[2], kind: HUB_KINDS[p[1]], sub: p.length > 3 };
  return { id: p[1], kind: 'meme', sub: p.length > 2 };
}

// the end (after its closing tag) of the element <t ...> that opens at i, counting nested ones; the text's end when it is
// never closed (a page cut short)
function closeOf(s, i, t) {
  const re = new RegExp('<(/?)' + t + '\\b[^>]*>', 'gi');
  re.lastIndex = i;
  let depth = 0, m;
  while ((m = re.exec(s))) {
    if (m[1]) { if (--depth <= 0) return m.index + m[0].length; }
    else if (!m[0].endsWith('/>')) depth++;
  }
  return s.length;
}
// an attribute's value in a tag's text, in double or single quotes (the scrape's pages write class="...", today's pages
// class='...'), or null
const attr = (tag, name) => { const m = new RegExp('\\s' + name + '\\s*=\\s*(?:"([^"]*)"|\'([^\']*)\')', 'i').exec(tag); return m ? (m[1] != null ? m[1] : m[2]) : null; };
// every element <t class="... cls ..."> -> [{ at, end, html }] (outermost first; one inside another is listed too)
function byClass(s, t, cls) {
  const re = new RegExp('<' + t + '\\b[^>]*\\bclass=(?:"([^"]*)"|\'([^\']*)\')[^>]*>', 'gi'), out = [];
  let m;
  while ((m = re.exec(s))) if ((m[1] != null ? m[1] : m[2]).split(/\s+/).includes(cls)) { const end = closeOf(s, m.index, t); out.push({ at: m.index, end, html: s.slice(m.index, end) }); }
  return out;
}
// the element <t ... id="id"> -> { at, end, html } or null
function byId(s, t, id) {
  const m = new RegExp('<' + t + '\\b[^>]*\\sid=["\']' + id + '["\'][^>]*>', 'i').exec(s);
  if (!m) return null;
  const end = closeOf(s, m.index, t);
  return { at: m.index, end, html: s.slice(m.index, end) };
}
const firstByClass = (s, t, cls) => byClass(s, t, cls)[0] || null;
// a fragment's links: [{ href, text, cls }], one for each opening <a href> in the order they open. An anchor inside another
// (the site's auto-link inside an internal link: <a href="/memes/sites/yahoo-answers"><em><a href="/memes/sites/yahoo">Yahoo
// </a>! Answers</em></a>) is a link of its own, and the outer one's text holds the inner's. One pass over the anchor tags
// with a stack: an anchor's text runs to its own closing tag, or, never closed or longer than 20,000 characters, to the next
// anchor tag (so a page of anchors never closed costs one pass, not one a link)
function anchors(h) {
  const re = /<(\/?)a\b([^>]*)>/gi, all = [], stack = [];
  let m, last = null;
  while ((m = re.exec(h))) {
    if (last) { last.next = m.index; last = null; }
    if (m[1]) { const r = stack.pop(); if (r) r.to = m.index; continue; }
    const r = { attrs: m[2], from: m.index + m[0].length, to: -1, next: -1 };
    all.push(r); last = r;
    if (/\/\s*$/.test(m[2])) r.to = r.from; else stack.push(r);
  }
  const out = [];
  for (const r of all) {
    const a = /\bhref=(?:"([^"]*)"|'([^']*)')/i.exec(r.attrs);
    if (!a) continue;
    const end = r.to >= 0 && r.to - r.from <= 20000 ? r.to : r.next >= 0 ? r.next : Math.min(h.length, r.from + 20000);
    out.push({ href: a[1] != null ? a[1] : a[2], text: strip(h.slice(r.from, end)), cls: attr(r.attrs, 'class') || '' });
  }
  return out;
}
// a fragment cut at its headings: [{ head, level, html }] (the part before the first heading under `first`, level 9)
function byHeading(h, first) {
  const re = /<h([1-6])\b[^>]*>([\s\S]{0,4000}?)<\/h\1>/gi, out = [];
  let m, last = 0, head = first, level = 9;
  while ((m = re.exec(h))) { out.push({ head, level, html: h.slice(last, m.index) }); head = strip(m[2]); level = +m[1]; last = m.index + m[0].length; }
  out.push({ head, level, html: h.slice(last) });
  return out;
}

// a page -> { ok: true, kymId, self (its own id, from its canonical address), name, category, series { id, kind, name },
//   status, origin { text, links: [{ id, kind, name }] }, year, type [slugs], views, tags [text], mentions (Map id ->
//   { kind, heads: [headings], texts: [the links' texts, at most 4 different] }), related [{ id, kind, name }] and relatedN
//   (the count the page gives), sub, subN, users [slugs], heads (the article's headings, in order), skipped (links not
//   counted: { list, self, box }), warn [] (a page cut short, no </html>, is read with a warning: its parts before the cut
//   are kept, and the report names it) }
// or { ok: false, why } (no entry on the page: empty, cut short before its header and article, a ban or error page, not HTML)
export function parsePage(html, o = {}) {
  const raw = String(html || '');
  if (raw.length < 200) return { ok: false, why: raw.trim() ? `too short to be an entry (${raw.length} characters)` : 'empty' };
  const sample = raw.slice(0, 4096);
  if (/[\u0000-\u0008\u000e-\u001a]/.test(sample) || (sample.match(/�/g) || []).length > 16) return { ok: false, why: 'not text (a binary file?)' };
  if (!/<html\b|<body\b|<head\b/i.test(sample) && !/<section\b/i.test(raw)) return { ok: false, why: 'not an HTML page' };
  // scripts, styles and comments out first: their text could hold anything that looks like a tag
  const s = raw.replace(/<script\b[\s\S]*?<\/script\s*>/gi, '').replace(/<style\b[\s\S]*?<\/style\s*>/gi, '').replace(/<!--[\s\S]*?-->/g, '');
  const warn = [];
  const title = strip((/<title\b[^>]*>([\s\S]*?)<\/title>/i.exec(s) || [])[1] || '');
  // (an error page by its title, unless it holds an entry: 404, 420 Blaze It and 360 No Scope are entries too)
  const artAt = /<article\b[^>]*\bid=["']entry_\d+["'][^>]*>/i.exec(s);
  if (!artAt && /^(Page Not Found|Access denied|Attention Required|Just a moment|Too Many Requests|\d{3}\b)/i.test(title)) return { ok: false, why: `an error page ("${title.slice(0, 60)}")` };
  const canon = (/<link\b[^>]*\brel=["']canonical["'][^>]*>/i.exec(s) || [''])[0], og = (/<meta\b[^>]*\bproperty=["']og:url["'][^>]*>/i.exec(s) || [''])[0];
  const addr = attr(canon, 'href') || attr(og, 'content') || '';
  const me = addr ? normLink(addr) : null, self = me && me.id ? me.id : null;
  const kymId = +((/<article\b[^>]*\bid=["']entry_(\d+)["']/i.exec(s) || [])[1] || NaN);
  // (two headers: the entry's own, <section class="info wide"> in <article class="entry">, with its series, details (Status,
  // Origin as text, Year, Type) and views; and the floating bar, <section class="info ... floafbar">, a <dl> of Status, Year
  // and Origin, where the origin is a link when KYM has an entry for it)
  // (today's pages, December 2026, have no floating bar: Status, Type, Year and Origin are a <dl> of <dt>/<dd> in the
  // article's <aside class='left'>, the origin a link there when KYM has an entry for it)
  const infos = byClass(s, 'section', 'info'), isBar = x => /^<section\b[^>]*\bclass=["'][^"']*\bfloafbar\b/i.test(x.html);
  const info = infos.find(x => !isBar(x)) || null, bar = infos.find(isBar) || null, body = firstByClass(s, 'section', 'bodycopy');
  const art = artAt ? s.slice(artAt.index, closeOf(s, artAt.index, 'article')) : '', side = art ? firstByClass(art, 'aside', 'left') : null;
  if (!info && !bar && !body) return { ok: false, why: `no entry on the page (no header, no article${title ? `; its title "${title.slice(0, 60)}"` : ''})` };
  if (!info) warn.push('no header (series, details, views)');
  if (!body) warn.push('no article');
  const R = { ok: true, kymId: Number.isFinite(kymId) ? kymId : null, self, name: '', category: '', series: null, status: '', origin: null, year: null,
    type: [], views: null, tags: [], mentions: new Map(), related: [], relatedN: null, sub: [], subN: null, users: [], heads: [],
    skipped: { list: 0, self: 0, box: 0 }, warn };
  const isSelf = id => id === self;
  const isList = t => t.kind === 'meme' && LIST_PAGES.has(t.id) && !(o.known && o.known.has(t.id));
  if (!/<\/html\s*>/i.test(raw.slice(-4096))) warn.push(body && !/<\/section\b[^>]*>$/i.test(body.html) ? 'cut short inside its article (no </html>: its mentions, family and tags partial)' : 'cut short (no </html>)');
  // ---- the headers: name, category, series, details, views
  const det = {}, barDet = {}, sideDet = {};
  const dl = (h, into) => { for (let re = /<dt\b[^>]*>\s*([^<:]{1,40}?)\s*:?\s*<\/dt>\s*<dd\b[^>]*>([\s\S]*?)<\/dd>/gi, m; (m = re.exec(h));) { const k = m[1].trim().toLowerCase(); if (into[k] == null) into[k] = m[2]; } };
  if (info) {
    const h = info.html;
    R.name = strip((/<h1\b[^>]*>([\s\S]*?)<\/h1>/i.exec(h) || [])[1] || '');
    R.category = (/<a\b[^>]*\bclass=["']category["'][^>]*\bhref=["']\/categories\/([^"'\/]+)["']/i.exec(h) || /<a\b[^>]*\bhref=["']\/categories\/([^"'\/]+)["'][^>]*\bclass=["']category["']/i.exec(h) || [])[1] || '';
    const dd = firstByClass(h, 'div', 'details');
    if (dd) for (const part of dd.html.split(/<div\b[^>]*\bclass=["']detail["'][^>]*>/i).slice(1)) {
      const lab = /<span\b[^>]*>\s*([^<:]{1,40}?)\s*:\s*<\/span>([\s\S]*)$/i.exec(part);
      if (lab) det[lab[1].trim().toLowerCase()] = lab[2];
    }
    const v = /\bclass=["']views["'][^>]*\btitle=["']([\d,.\s]+)Views?["']/i.exec(h) || /\btitle=["']([\d,.\s]+)Views?["'][^>]*\bclass=["']views["']/i.exec(h);
    if (v) R.views = +v[1].replace(/[^\d]/g, '');
  }
  if (bar) {
    const h = bar.html;
    if (!R.name) R.name = strip((/<a\b[^>]*\bclass=["']header__entry-title["'][^>]*>([\s\S]*?)<\/a>/i.exec(h) || [])[1] || '');
    if (!R.category) R.category = (/<a\b[^>]*\bhref=["']\/categories\/([^"'\/]+)["']/i.exec(h) || [])[1] || '';
    for (let re = /<dt\b[^>]*>\s*([^<:]{1,40}?)\s*:?\s*<\/dt>\s*<dd\b[^>]*>([\s\S]*?)<\/dd>/gi, m; (m = re.exec(h));) barDet[m[1].trim().toLowerCase()] = m[2];
  }
  if (side) {
    dl(side.html, sideDet);
    if (!R.category) R.category = (/<a\b[^>]*\bhref=["']\/categories\/([^"'\/]+)["']/i.exec(side.html) || [])[1] || '';
  }
  const sr = /Part of a series on\s*(?:<[^a\/][^>]*>\s*)*<a\b([^>]*)>([\s\S]*?)<\/a>/i.exec(info ? info.html : s);
  if (sr) {
    const a = attr(' ' + sr[1], 'href'), t = a != null && normLink(a);
    if (t && t.id && !isSelf(t.id) && !isList(t)) R.series = { id: t.id, kind: t.kind, name: strip(sr[2]) };
  }
  const either = k => (det[k] != null ? det[k] : barDet[k] != null ? barDet[k] : sideDet[k]);
  if (either('status') != null) R.status = strip(either('status'));
  if (either('origin') != null) {
    const links = [];
    for (const h of [det.origin, barDet.origin, sideDet.origin]) if (h != null) for (const a of anchors(h)) { const t = normLink(a.href); if (t && t.id && !isSelf(t.id) && !isList(t) && !links.some(l => l.id === t.id)) links.push({ id: t.id, kind: t.kind, name: a.text }); }
    R.origin = { text: strip(either('origin')), links };
  }
  // (a year as written, any of three or four digits: 1503 for the Mona Lisa, and the typing errors too, 2343)
  if (either('year') != null) { const y = /\b(\d{3,4})\b/.exec(strip(either('year'))); R.year = y && +y[1] > 0 ? +y[1] : null; }
  if (either('type') != null) R.type = anchors(either('type')).map(a => (/\/types\/([^"\/?#]+)/.exec(a.href) || [])[1]).filter(Boolean).map(t => lowerAscii(dec(t)));
  if (R.views == null) { const u = /UserPageVisits:(\d+)/.exec(s); if (u) R.views = +u[1]; }
  if (!R.name) R.name = title.replace(/\s*\|\s*Know Your Meme\s*$/i, '').trim();
  // ---- the article: the body cut at its headings, the boxes and the parts under SKIP left out; every other link to an entry a mention
  const fam = { related: new Map(), sub: new Map() };
  const famAdd = (which, html) => {
    for (const a of anchors(html)) {
      const t = normLink(a.href);
      if (!t || !t.id || t.sub || isSelf(t.id) || isList(t)) continue;   // (the family's own pages, /children, are no member)
      const m = fam[which];
      // (today's pages link each member twice, its picture first: the name from the link with text)
      if (!m.has(t.id) || (!m.get(t.id).name && a.text)) m.set(t.id, { id: t.id, kind: t.kind, name: /entry-name/.test(a.cls) || !m.has(t.id) || !m.get(t.id).name ? a.text : m.get(t.id).name });
    }
  };
  // (the count a family list gives: "Related Entries (23)" in the scrape's pages, "Related Entries 37 total" in today's)
  const famCount = head => { const c = /\((\d[\d,]*)\)/.exec(head) || /(\d[\d,]*)\s+total\b/i.exec(head); return c ? +c[1].replace(/,/g, '') : null; };
  if (body) {
    let h = body.html;
    // (the boxes the site inserts into every article, the trending list and its news among them, cut out whole first)
    const boxes = byClass(h, 'div', 'entry-insert').concat(byClass(h, 'div', 'aside'));
    boxes.sort((a, b) => b.at - a.at);
    let lastAt = Infinity;
    for (const b of boxes) {
      if (b.end > lastAt) continue;   // (one inside a box already cut)
      R.skipped.box += anchors(b.html).filter(a => { const t = normLink(a.href); return t && t.id; }).length;
      h = h.slice(0, b.at) + h.slice(b.end); lastAt = b.at;
    }
    let skipAt = 0;   // (the level of the left-out heading whose parts these are; 0: none)
    for (const part of byHeading(h, 'About')) {
      if (part.html.trim() && !R.heads.includes(part.head)) R.heads.push(part.head);
      if (skipAt && part.level <= skipAt) skipAt = 0;
      if (!skipAt && SKIP.test(part.head)) skipAt = part.level;
      if (skipAt) { R.skipped.box += anchors(part.html).filter(a => { const t = normLink(a.href); return t && t.id; }).length; continue; }
      if (FAMILY.test(part.head)) { const w = /^Sub/i.test(part.head) ? 'sub' : 'related'; famAdd(w, part.html); R[w + 'N'] = famCount(part.head); continue; }
      for (const a of anchors(part.html)) {
        const t = normLink(a.href);
        if (!t) continue;
        if (t.list || !t.id || isList(t)) { R.skipped.list++; continue; }
        if (isSelf(t.id)) { R.skipped.self++; continue; }   // (another entry's own page, /memes/<other>/photos, names that entry: a mention)
        const m = R.mentions.get(t.id);
        if (m) { if (!m.heads.includes(part.head)) m.heads.push(part.head); if (a.text && m.texts.length < 4 && !m.texts.includes(a.text)) m.texts.push(a.text); }
        else R.mentions.set(t.id, { kind: t.kind, heads: [part.head], texts: a.text ? [a.text] : [] });
      }
    }
  }
  // ---- the family lists below the article (<details class="related_memes"> in the scrape's pages, <div class='related_memes
  // section_content'> in today's), each under its heading
  for (const d of byClass(s, 'details', 'related_memes').concat(byClass(s, 'div', 'related_memes'))) {
    if (body && d.at > body.at && d.end <= body.end) continue;   // (inside the article: read above)
    const head = strip((/<h[1-6]\b[^>]*>([\s\S]*?)<\/h[1-6]>/i.exec(d.html) || [])[1] || '');
    if (!FAMILY.test(head)) continue;
    const w = /^Sub/i.test(head) ? 'sub' : 'related';
    famAdd(w, d.html); R[w + 'N'] = famCount(head);
  }
  R.related = [...fam.related.values()]; R.sub = [...fam.sub.values()];
  // ---- the tags, and the users the page names (its author, editors, commenters: for the tag rule's measurement)
  // (the tags: <div class="tags"> in the scrape's pages; in today's the <dd> after <dt>Tags</dt> in <dl id='entry_tags'>,
  // whose next <dt>, Additional References, links other sites; a link a tag)
  let tg = firstByClass(s, 'div', 'tags');
  if (!tg) { const d = byId(s, 'dl', 'entry_tags'), into = {}; if (d) dl(d.html, into); if (into.tags != null) tg = { html: into.tags }; }
  if (tg) { const seen = new Set(); for (const a of anchors(tg.html)) { const t = a.text.replace(/\s+/g, ' ').trim(); if (t && !seen.has(t)) { seen.add(t); R.tags.push(t); } } }
  const us = new Set();
  for (let re = /\bhref=["']\/users\/([^"'\/?#]+)["']/gi, m; (m = re.exec(s));) us.add(lowerAscii(dec(m[1])));
  R.users = [...us];
  if (!self) warn.push('no canonical address');
  return R;
}
