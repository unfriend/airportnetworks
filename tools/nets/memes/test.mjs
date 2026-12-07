// node tools/nets/memes/test.mjs <sample folder> [<today's pages>]
// The meme set's tool on the sample (tools/nets/SPEC.md, "The meme set"): a folder outside the repository holding the
// scraper's list (nodesALL.json), raw pages (html/<KYM id>.html) and optionally pictures (img/). Without the folder it says
// so and passes (no data is in the repository). Nothing is written: the broken pages and the ZIP are made in memory.
// Checks: the links read from the pages (the site's boxes never counted, the family kept apart, Rickroll's series and
// origin, an anchor inside another, KYM's list pages), a page that fails reported and the rest read, a page cut short
// said, a second page of one entry left out, a ZIP read like a folder, the tables as NETK reads them, mutual mentions,
// origins in any script, the type rule, the tag links against the main conversation's run, picture names, the --out guard,
// the looks reader; on the 50 pages of 7 December 2026 the counts. (No account's name is written here: the sample's own.)
// Part 2: today's markup (a page of December 2026 made here: single quotes, the details in the article's aside, the tags'
// list with its references, the family's "N total", the trending box in a sidebar outside the article, /sensitive/memes/,
// a title that starts with a number), Rickroll's page with single quotes read the same, a later page of an entry read in
// place of the scrape's, the sets (set_c), a picture no browser draws whole copied as its small one (a JPEG cut short,
// baseline or progressive; one with bytes after its end marker drawn), an older address read as the entry it names (a hub's
// old folder, an apostrophe's slug, a --N twin), an origin naming the entry itself left out; the layouts' parts on
// made-up nodes (the box scaled and pulled in past its 95th percentile, no two nodes nearer than SEP, the year's colour,
// the timeline up to the last year a main entry has, hubs without a year kept out of the unknown block, the extra set placed
// without moving the main set), the five layouts written for a set of a few nodes and again over themselves; with a
// folder of today's pages (the second argument) each read and checked against the list, its sidebar never counted.
// Part 3 (the owner's type decision): pluralGroups and mergeRows on made-up names and links, and on made-up pages a type's
// singular and plural made one node (the entry kept, else the one with more links in; links moved and made one as step 5
// makes them, so a page naming both spellings gives one mention of weight 1; none to itself, the other's name in aka, the
// merge in the report, an entry merged into another named with its KYM id), the topics memes by default and types with
// notTypes [].
// Nothing is written into the repository: a small embeddings file, a link and a folder of four made-up pictures go into a
// folder of the system's temporary folder, and they are taken away again at the end.
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { NETC } from '../netc.mjs';
import { NETK } from '../netk.mjs';
import { parsePage, normLink } from './page.mjs';
import { scaled, separate, yearColour, timeline, lastYearOf, fillBoth, layouts, writeSet, SIZE, SEP } from './layouts.mjs';
import { build, openSource, typeForms, picOf, insideRepo, writeOut, jpegTrouble, slugify, TAG_SEP, pluralGroups, mergeRows, notTypesOf, NOT_TYPES } from './build.mjs';
import { nearest, keyId, readEmbeddings } from './looks.mjs';
import os from 'node:os';
import { fileURLToPath } from 'node:url';
const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..', '..');

const dir = process.argv[2];
if (!dir || !fs.existsSync(path.join(dir, 'html'))) {
  console.log(`the meme set's test: no sample folder${dir ? ` at ${dir} (it needs html/ and nodesALL.json)` : ''}: skipped (usage: node tools/nets/memes/test.mjs <folder with nodesALL.json, html/, img/>)`);
  process.exit(0);
}
let checks = 0, fails = 0;
const ok = (c, what, more) => { checks++; if (!c) { fails++; console.log('FAIL ' + what + (more !== undefined ? ': ' + more : '')); } };
const say = s => console.log('  ' + s);
const colIx = (text, name) => text.slice(0, text.indexOf('\n')).split('\t').indexOf(name);   // (a column of nodes.tsv by its name)
const list = fs.existsSync(path.join(dir, 'nodesALL.json')) ? JSON.parse(fs.readFileSync(path.join(dir, 'nodesALL.json'), 'utf8')) : [];
const htmlDir = path.join(dir, 'html'), pages = fs.readdirSync(htmlDir).filter(f => /^\d+\.html$/.test(f)).sort((a, b) => parseInt(a) - parseInt(b));
const read = f => fs.readFileSync(path.join(htmlDir, f), 'utf8');
const THE50 = pages.length === 50 && pages[0] === '7.html' && pages[49] === '57.html' && !pages.includes('12.html') && list.length === 29610;
console.log(`the meme set on ${pages.length} pages and a list of ${list.length} entries${THE50 ? ' (the 50 pages of 7 December 2026: their counts checked)' : ''}`);

// ---- addresses
console.log('addresses');
const n1 = normLink('https://knowyourmeme.com/memes/sites/4chan/photos?page=2#x'), n2 = normLink('//knowyourmeme.com:443/memes/subcultures/stonetoss-flurk-nft');
ok(n1 && n1.id === 'sites/4chan' && n1.kind === 'site' && n1.sub, 'a hub\'s own page read as the hub, marked', JSON.stringify(n1));
ok(n2 && n2.id === 'subcultures/stonetoss-flurk-nft' && !n2.sub, 'an address with the port read', JSON.stringify(n2));
ok(normLink('/memes/sites').list && normLink('/memes/sites/').list, 'a hub kind\'s list is a list');
ok(normLink('/memes/%E0%B2%A0_%E0%B2%A0-look-of-disapproval').id === 'ಠ_ಠ-look-of-disapproval', 'percent escapes decoded');
ok(normLink('/memes/Rickroll/children').id === 'rickroll' && normLink('/memes/rickroll/children').sub, 'an entry\'s own page read as the entry, marked; letters in lower case');
ok(normLink('/users/someone') === null && normLink('https://example.org/memes/x') === null && normLink('/photos/33') === null, 'no entry: users, other sites, photos');

// ---- one page: Rickroll
console.log('a page: Rickroll (7.html)');
const has7 = pages.includes('7.html');
if (has7) {
  const s7 = read('7.html'), r = parsePage(s7);
  ok(r.ok && r.kymId === 7 && r.self === 'rickroll' && r.name === 'Rickroll', 'its id, address and name', JSON.stringify([r.ok, r.kymId, r.self, r.name]));
  ok(r.series && r.series.id === 'bait-and-switch-media', 'its series: bait-and-switch-media', JSON.stringify(r.series));
  ok(r.origin && r.origin.text === '4chan' && r.origin.links.length === 1 && r.origin.links[0].id === 'sites/4chan', 'its origin: 4chan, linked to sites/4chan (the floating bar)', JSON.stringify(r.origin));
  ok(r.status === 'confirmed' && r.year === 2006 && r.views === 1586792 && r.type.join() === 'pop-culture-reference,viral-video,song', 'its details: status, year, views, types', JSON.stringify([r.status, r.year, r.views, r.type]));
  ok(r.tags.length === 16 && r.tags.includes('rick astley'), 'its 16 tags');
  ok(r.relatedN === 23 && r.related.length === 16 && r.subN === 1 && r.sub.length === 1 && r.sub[0].id === 'you-know-the-rules-and-so-do-i', 'its family kept apart: 16 of 23 related shown, 1 sub-entry', JSON.stringify([r.relatedN, r.related.length, r.subN, r.sub.map(x => x.id)]));
  ok(!r.related.some(x => x.id === 'bait-and-switch-media'), 'the family\'s "View All Related Entries" (the parent\'s /children) is no member');
  ok(!r.mentions.has('wood-sitting-on-a-bed') && !r.mentions.has('you-know-the-rules-and-so-do-i'), 'the family not counted as mentions');
  ok(r.mentions.has('sites/4chan') && r.mentions.get('sites/4chan').heads.includes('Usage on 4chan') && r.mentions.has('duckroll'), 'mentions under the entry\'s own headings (Usage on 4chan)');
  ok(r.mentions.size === 37, 'Rickroll names 37 entries in its article', r.mentions.size);
  // the trending box: its entries are never mentions; a probe there is left out, the same probe in About counted
  const box = /<div class="entry-insert top-entries[^"]*">[\s\S]*?<div class="content">/.exec(s7);
  ok(!!box, 'the page has the trending box (Top entries this week)');
  const inBox = [...s7.slice(box.index, s7.indexOf('Latest Editorial And News', box.index)).matchAll(/href="(\/memes\/[^"]+)"/g)].map(m => normLink(m[1]).id);
  ok(inBox.length >= 4 && inBox.every(id => !r.mentions.has(id)), 'none of the trending box\'s entries is a mention', JSON.stringify(inBox));
  const probe = '<a class="photo" href="/memes/zz-trending-probe" title="probe">probe</a>';
  const rb = parsePage(s7.replace(box[0], box[0] + probe)), ra = parsePage(s7.replace('<h2 id="about">About</h2><p>', '<h2 id="about">About</h2><p>' + probe));
  ok(!rb.mentions.has('zz-trending-probe') && ra.mentions.has('zz-trending-probe'), 'a link put into the trending box is left out; the same link in About is counted', JSON.stringify([rb.mentions.has('zz-trending-probe'), ra.mentions.has('zz-trending-probe')]));
  const rn = parsePage(s7.replace(/(<h5 class="title">Latest Editorial And News<\/h5>\s*<div class="content">)/, '$1' + probe));
  ok(!rn.mentions.has('zz-trending-probe'), 'a link in the news box (Latest Editorial And News) is left out');
  const rg = parsePage(s7.replace('<h2 id="various-examples">Various Examples</h2>', '<h2 id="various-examples">Various Examples</h2>' + probe));
  ok(rg.mentions.has('zz-trending-probe') && rg.mentions.get('zz-trending-probe').heads.join() === 'Various Examples', 'a link in the text under Various Examples is a mention (its gallery\'s pictures link to /photos/, never an entry)', JSON.stringify(rg.mentions.get('zz-trending-probe')));
  const xr = /<h2[^>]*>External References<\/h2>/.exec(s7);
  ok(!!xr, 'the page has External References');
  const rx = parsePage(s7.replace(xr[0], xr[0] + probe + '<h3>A sub-heading</h3><p>' + probe.replace('zz-trending-probe', 'zz-sub-probe') + '</p>'));
  ok(!rx.mentions.has('zz-trending-probe') && !rx.mentions.has('zz-sub-probe'), 'a link under External References is left out, and under its sub-heading too', JSON.stringify([rx.mentions.has('zz-trending-probe'), rx.mentions.has('zz-sub-probe')]));
  // an anchor inside another: both links (the site's auto-link inside an internal link)
  const rv = parsePage(s7.replace('<h2 id="about">About</h2><p>', '<h2 id="about">About</h2><p><a href="/memes/zz-outer"><em><a class="auto-link" href="/memes/zz-inner">In</a> Out</em></a> '));
  ok(rv.mentions.has('zz-outer') && rv.mentions.has('zz-inner') && rv.mentions.get('zz-outer').texts[0] === 'In Out' && rv.mentions.get('zz-inner').texts[0] === 'In', 'an anchor inside another: both are mentions, each with its text', JSON.stringify([rv.mentions.get('zz-outer'), rv.mentions.get('zz-inner')]));
  // KYM's list pages: no mention, unless the list holds an entry of that name
  const lp = '<a href="/memes/all">all</a> <a href="/memes/search?q=x">s</a> <a href="/memes/popular">p</a> ';
  const rl = parsePage(s7.replace('<h2 id="about">About</h2><p>', '<h2 id="about">About</h2><p>' + lp)), rk = parsePage(s7.replace('<h2 id="about">About</h2><p>', '<h2 id="about">About</h2><p>' + lp), { known: new Set(['popular']) });
  ok(!['all', 'search', 'popular'].some(id => rl.mentions.has(id)) && rl.skipped.list === r.skipped.list + 3 && rk.mentions.has('popular') && !rk.mentions.has('all'), 'links to KYM\'s list pages are no mention (counted as such), one the list holds as an entry is', JSON.stringify([rl.skipped.list, r.skipped.list, rk.mentions.has('popular')]));
  ok(!r.warn.some(w => /^cut short/.test(w)), 'a whole page is not said to be cut short', JSON.stringify(r.warn));
  const bi = s7.search(/<section class="[^"]*bodycopy/), rc = parsePage(s7.slice(0, bi + 3000));
  ok(rc.ok && rc.warn.some(w => /^cut short inside its article/.test(w)) && rc.series && rc.series.id === 'bait-and-switch-media', 'a page cut short inside its article: read (its header kept) and said', JSON.stringify(rc.warn));
} else say('(no 7.html: Rickroll\'s checks skipped)');

// ---- pages that fail, beside six good ones (no list, so it is quick)
console.log('pages that fail');
const folder = await openSource(htmlDir);
const six = pages.slice(0, 6);
const extra = {
  '99999991.html': new Uint8Array(4096).map((_, i) => (i * 37) & 255),
  '99999992.html': new TextEncoder().encode('<html><head><title>Page Not Found (404) - Know Your Meme</title></head><body>' + 'x'.repeat(400) + '</body></html>'),
  '99999993.html': new TextEncoder().encode(''),
};
if (has7) { const s7 = read('7.html'); extra['99999994.html'] = new TextEncoder().encode(s7.slice(0, s7.indexOf('<section class="bodycopy">')).replace(/entry_7/g, 'entry_99999994').replace(/\/memes\/rickroll"/g, '/memes/zz-cut-short"')); }
const withBroken = { name: 'html+broken', list: six.concat(Object.keys(extra)), bytes: async p => (extra[p] ? extra[p] : folder.bytes(p)) };
const BB = await build({ list: [], pages: [withBroken] }), failed = BB.report.pages.failed.map(f => f.file + ': ' + f.why);
ok(BB.report.pages.read === six.length + (has7 ? 1 : 0) && failed.length === 3, `every page read but the three broken ones (${BB.report.pages.read} read)`, JSON.stringify(failed));
ok(failed.some(f => /^99999991\.html: not text/.test(f)) && failed.some(f => /^99999992\.html: an error page/.test(f)) && failed.some(f => /^99999993\.html: empty/.test(f)), 'each failure named with why', JSON.stringify(failed));
ok(/failed: 99999991\.html: not text/.test(BB.text), 'the report lists them');
if (has7) {
  const cut = BB.entries.find(e => e.kym === 99999994);
  ok(cut && cut.id === 'zz-cut-short' && cut.from === 'page' && BB.report.pages.warn['no article'] === 1 && BB.report.pages.warn['cut short (no </html>)'] === 1, 'a page cut short before its article is read with warnings (no article, cut short), not failed', JSON.stringify([cut && cut.id, BB.report.pages.warn]));
  ok(BB.report.pages.warnEx['cut short (no </html>)'].join() === '99999994.html' && /1 pages: cut short \(no <\/html>\): 99999994\.html/.test(BB.text), 'the report names the page cut short');
  // a second page of one entry (its copy under another file and id, the same address): left out and said, the first kept
  const s7 = read('7.html'), copy = new TextEncoder().encode(s7.replace(/entry_7"/g, 'entry_99999995"'));
  const BT = await build({ list: [], pages: [{ name: 'twice', list: ['7.html', '99999995.html'], bytes: async p => (p === '7.html' ? folder.bytes(p) : copy) }] });
  ok(BT.report.pages.read === 1 && BT.report.pages.twice === 1 && /99999995\.html: entry 99999995 \(rickroll\) is rickroll, read already/.test(BT.report.pages.conflict.join()) && BT.entries.filter(e => e.id === 'rickroll').length === 1 && BT.entries.find(e => e.id === 'rickroll').kym === 7, 'a second page with the same address: left out, said, the first kept', JSON.stringify([BT.report.pages.read, BT.report.pages.twice, BT.report.pages.conflict]));
  // a page whose Type line is missing keeps the list's types (and says so)
  const L7 = list.filter(x => x.id === 7), noType = new TextEncoder().encode(s7.replace(/<div class="detail">\s*<span>Type:<\/span>[\s\S]*?<\/span>\s*<\/div>/, ''));
  if (L7.length) {
    const BN = await build({ list: L7, pages: [{ name: 'notype', list: ['7.html'], bytes: async () => noType }] });
    const row = BN.nodes.split('\n').find(l => l.startsWith('rickroll\t')).split('\t');
    const ti = colIx(BN.nodes, 'type');
    ok(row[ti] === L7[0].cat.join(', ') && L7[0].cat.length > 0 && BN.report.pages.warn["no Type: on the page (the list's types kept)"] === 1 && !BN.report.diff.type, 'a page without its Type line keeps the list\'s types, with a warning', JSON.stringify([row[ti], BN.report.pages.warn]));
  }
}

// ---- the pages against the list: a list whose entries differ from their pages (the pages are kept)
if (THE50) {
  console.log('the pages against the list');
  const byId = new Map(list.map(x => [x.id, x])), cp = x => JSON.parse(JSON.stringify(x));
  const L6 = [7, 8, 9, 10, 11, 13].map(i => cp(byId.get(i)));
  L6[0].views = 1; L6[1].name = 'Techno Viking'; L6[2].tags = L6[2].tags.slice(1); L6[3].link = '/memes/chocolate-rain-old';
  const BD = await build({ list: L6, pages: [{ name: 'six', list: six, bytes: p => folder.bytes(p) }] }), d = BD.report.diff;
  ok(d.views && d.views.n === 1 && d.name && d.name.n === 1 && d.tags && d.tags.n === 1 && d.address && d.address.n === 1 && !d.year && !d.type, 'each difference counted once, by field', JSON.stringify(Object.fromEntries(Object.entries(d).map(([k, v]) => [k, v.n]))));
  const ids = new Set(BD.nodes.split('\n').slice(1).map(l => l.split('\t')[0]));
  ok(ids.has('chocolate-rain') && !ids.has('chocolate-rain-old') && BD.report.pages.renamed.join() === 'chocolate-rain-old -> chocolate-rain', 'an entry whose address the list has differently: the page\'s kept, the list\'s read as the same node', JSON.stringify(BD.report.pages.renamed));
  ok(/^rickroll\tRickroll\t.*\t1586792\t/m.test(BD.nodes) && /^technoviking\tTechnoviking\t/m.test(BD.nodes), 'the page\'s values written, not the list\'s');
}

// ---- part 3: a type's singular and plural (made-up names and links)
console.log('types: singular and plural one node');
{
  const nd = names => names.map((name, i) => ({ id: 't' + i, name }));
  const G = pluralGroups(nd(['Image Macro', 'Memes', 'Image Macros', 'Hashtags', 'Hashtag', 'Story', 'Stories', 'Box', 'Boxes', 'Dance', 'Reaction Images', 'Shock Sites', 'Viral  video', 'Viral Videos']));
  ok(G.map(g => g.map(x => x.name).join('+')).join(', ') === 'Image Macro+Image Macros, Hashtags+Hashtag, Story+Stories, Box+Boxes, Viral  video+Viral Videos',
    'pluralGroups: names that are one word\'s singular and plural (-s, -es, -ies; case and spaces aside), the rest alone', JSON.stringify(G.map(g => g.map(x => x.name))));
  const rows = [['a', 'd', 1, 'mention', 'one', 'About'], ['k', 'a', 1, 'mention', 'one', 'Spread'], ['b', 'd', 1, 'mention', 'one', 'About'], ['b', 'k', 1, 'mention', 'one', 'Origin'],
    ['k', 'd', 1, 'mention', 'one', 'See'], ['a', 'd', 0.5, 'tags', 'none', 'x | y'], ['a', 'k', 0.25, 'tags', 'none', 'y | z'], ['c', 'd', 1, 'family', 'none', 'sibling'], ['d', 'c', 1, 'family', 'one', 'sub-entry'], ['a', 'b', 1, 'mention', 'one', ''],
    ['m', 'k', 2, 'mention', 'both', 'Spread / About'], ['m', 'd', 1, 'mention', 'one', 'See; Spread'], ['x', 'd', 1, 'origin', 'one', 'link'], ['x', 'k', 1, 'origin', 'one', 'link'], ['k', 'y', 1, 'origin', 'one', 'link'], ['y', 'd', 1, 'origin', 'one', 'name']];
  const M = mergeRows(rows, new Map([['d', 'k']])), S = M.rows.map(r => r.join('/')).join(' ; ');
  ok(S === 'a/k/2/mention/both/About / Spread ; b/k/1/mention/one/About; Origin ; a/k/0.75/tags/none/x | y | z ; k/c/1/family/one/sub-entry ; a/b/1/mention/one/ ; m/k/2/mention/both/Spread; See / About ; x/k/1/origin/one/link ; k/y/1/origin/one/link ; y/k/1/origin/one/name'
    && M.moved === 9 && M.self === 1 && M.combined === 6 && M.rows[4] === rows[9] && M.rows[7] === rows[14],
    'mergeRows: ends renamed, one to itself left out, links met made one as step 5 makes them (a mention one a pair, weight 1 a way, so one page\'s two names for a node one mention of weight 1 and one way each way both, 2, the headings of each way once; series and origin one a way, one each way two links; family a sub-entry before a sibling; tags weights added, tags once), other rows untouched', S);
  const hd = new Map([[rows[10], [['Origin / Spread'], ['About']]]]), S2 = mergeRows(rows, new Map([['d', 'k']]), hd).rows.map(r => r.join('/')).join(' ; ');
  ok(S2.includes('m/k/2/mention/both/Origin / Spread; See; Spread / About'), 'mergeRows: a mention\'s headings each way taken from heads where given (a heading with " / " in it kept whole)', S2);
}

// ---- every page with the list
console.log('every page, with the list');
const B = await build({ list, pages: [htmlDir], images: fs.existsSync(path.join(dir, 'img')) ? [path.join(dir, 'img')] : [] });
const R = B.report;
ok(R.pages.read === pages.length && !R.pages.failed.length, `every page read (${R.pages.read})`, JSON.stringify(R.pages.failed));
ok(!Object.keys(R.pages.warn).some(w => /^cut short/.test(w)) && !R.pages.twice && !R.pages.unmatched, 'no page cut short, none twice, no file unmatched', JSON.stringify([R.pages.warn, R.pages.twice, R.pages.unmatched]));
// the tables, read as the studio's reader reads them
const T = NETK.tables({ nodes: B.nodes, edges: B.edges });
ok(T.n === R.nodes.total && T.m === R.links.total && T.skipped === 0 && T.dup === 0 && !T.warn.length, 'NETK reads the tables: every link\'s ends found, no id twice, no warning', JSON.stringify([T.n, T.m, T.skipped, T.dup, T.warn]));
const col = (tb, n) => tb.cols.find(c => c.name === n);
ok(col(T.nodes, 'kind_c') && col(T.nodes, 'views_n').k === 'f' && col(T.nodes, 'year_n').k === 'f' && col(T.edges, 'weight').k === 'f' && col(T.edges, 'kind'), 'the columns: kind_c, views_n and year_n as numbers, the links\' weight and kind');
const P = NETK.pack(T, {});
ok(P && P.byteLength > 0, 'the tables pack (no layout: NETK.pack seeds a stand-in scatter, and says so)');
const kindsOf = new Set(col(T.nodes, 'kind_c').v), linkKinds = new Set(col(T.edges, 'kind').v);
ok(['meme', 'type', 'site', 'culture', 'subculture', 'event', 'person', 'origin'].every(k => kindsOf.has(k)), 'every node kind present', JSON.stringify([...kindsOf]));
ok(['mention', 'series', 'family', 'origin', 'tags'].every(k => linkKinds.has(k)) && !linkKinds.has('looks'), 'every link kind present (looks only with an embeddings file)', JSON.stringify([...linkKinds]));
const rows = B.rows, rowOf = (a, kind) => rows.filter(r => r[0] === a && r[3] === kind).map(r => r[1]);
const nodeRow = id => (B.nodes.split('\n').find(l => l.startsWith(id + '\t')) || '').split('\t');
if (has7) {
  const rr = nodeRow('rickroll'), r7 = parsePage(read('7.html'));
  ok(rr[colIx(B.nodes, 'tags')].split(TAG_SEP).join('\n') === r7.tags.join('\n'), 'the tags column splits back into the page\'s tags', JSON.stringify(rr[colIx(B.nodes, 'tags')]));
  ok(rowOf('rickroll', 'series').join() === 'bait-and-switch-media', 'Rickroll\'s series link: bait-and-switch-media', JSON.stringify(rowOf('rickroll', 'series')));
  ok(rowOf('rickroll', 'origin').join() === 'sites/4chan', 'Rickroll\'s origin link: sites/4chan', JSON.stringify(rowOf('rickroll', 'origin')));
  ok(!rows.some(r => r[3] === 'mention' && r[0] === 'rickroll' && r[1] === 'aunt-cass-checks-your-browser-history'), 'the trending box makes no mention link');
}
ok(!rows.some(r => r[3] === 'mention' && r[1] === r[0]) && !rows.some(r => r[3] === 'mention' && /^(all|popular|page)$/.test(r[1])), 'no link to itself, none to a list page');
const famRows = rows.filter(r => r[3] === 'family'), parentOf = new Map(rows.filter(r => r[3] === 'series').map(r => [r[0], r[1]]));
ok(famRows.every(r => !(parentOf.get(r[1]) === r[0]) && !(parentOf.get(r[0]) && parentOf.get(r[0]) === parentOf.get(r[1]))), 'no family link where series already says it');
const ty = new Set(rows.length ? B.nodes.split('\n').filter(l => l.split('\t')[2] === 'type').map(l => l.split('\t')[0]) : []);
ok(['viral-videos', 'image-macros', 'exploitables', 'memes', 'internet-slang'].every(t => ty.has(t)) && !ty.has('dance') && !ty.has('character'), 'the type rule: Viral Videos, Image Macros, Exploitables, Memes, Internet Slang; not D.A.N.C.E. (dance) nor character:', JSON.stringify([...ty]));
ok(typeForms(['image-macro', 'shock-media']).has('image-macros') && typeForms(['shock-media']).has('shock-sites') && typeForms(['reaction']).has('reaction-images'), 'the type forms');
// a meme's origin text matched by name, a hub of its own, none for Unknown
const og = R.links.origin;
if (THE50) ok(og.link === 29 && og.name === 2 && og.own === 12 && og.none === 7, 'origins: 29 linked, 2 by name, 12 hubs of their own, 7 unknown', JSON.stringify(og));
ok(!rows.some(r => r[3] === 'origin' && /^origin\/(unknown|2006)$/.test(r[1])), 'no origin hub for Unknown or a year');
if (THE50) {
  const m39 = rows.filter(r => r[3] === 'mention' && r[0] === 'hitlers-downfall-parodies').map(r => r[1]), m45 = rows.filter(r => r[3] === 'mention' && r[0] === 'lolwut').map(r => r[1]);
  ok(['cultures/gaming', 'people/barack-obama', 'kanye-interrupts-imma-let-you-finish'].every(id => m39.includes(id)), 'the links in Notable Examples\' text are mentions (39.html, Downfall parodies)', JSON.stringify(m39));
  ok(m45.includes('sites/yahoo') && m45.includes('sites/yahoo-answers'), 'an auto-link inside an internal link: both mentions (45.html, LOLWUT)', JSON.stringify(m45));
  ok(nodeRow('sites/knowyourmeme')[1] === 'Know Your Meme' && nodeRow('cultures/japan--2')[1] === 'Japan' && nodeRow('subcultures/ascii-art')[1] === 'Ascii Art', 'a hub named by a link only: its name as the links write it (Know Your Meme), KYM\'s --2 dropped (Japan), the address in words where no link writes it as a name', JSON.stringify([nodeRow('sites/knowyourmeme')[1], nodeRow('cultures/japan--2')[1], nodeRow('subcultures/ascii-art')[1]]));
}
const ev = id => R.types.evidence.find(x => x.id === id) || {};
ok(R.types.evidence.length === R.types.list.length && /the evidence, for the owner to confirm/.test(B.text) && (!THE50 || (ev('lip-dub').typedOn === 61 && ev('lip-dub').sub === 4 && ev('internet-slang').children === 4 && ev('memes').typedOn === null)), 'each type\'s evidence in the report (entries typed with it, series children, sub-entries)', JSON.stringify([ev('lip-dub'), ev('internet-slang')]));

// ---- two pages that name each other: one link of weight 2, both ways; origins in any script, a slug shared
console.log('mutual mentions and origins');
if (has7 && pages.includes('8.html')) {
  const ab = '<h2 id="about">About</h2><p>', p7 = read('7.html').replace(ab, ab + '<a href="/memes/technoviking">Technoviking</a> '), p8 = read('8.html').replace(ab, ab + '<a href="/memes/rickroll">Rickroll</a> ');
  const BM = await build({ list: [], pages: [{ name: 'mutual', list: ['7.html', '8.html'], bytes: async p => new TextEncoder().encode(p === '7.html' ? p7 : p8) }] });
  const mm = BM.rows.filter(r => r[3] === 'mention' && [r[0], r[1]].sort().join() === 'rickroll,technoviking');
  ok(mm.length === 1 && mm[0][2] === 2 && mm[0][4] === 'both' && / \/ /.test(mm[0][5]) && BM.report.links.mention.both === 1, 'two pages that name each other: one link, weight 2, dir both, both sides\' headings', JSON.stringify(mm));
}
const ogPage = pages.map(f => [f, parsePage(read(f))]).find(([, r]) => r.ok && r.self && r.origin && !r.origin.links.length && r.origin.text.length > 3 && !/unknown/i.test(r.origin.text));
if (!ogPage) say('(no page with an origin in words only: the origin checks skipped)');
else {
  const [f0, r0] = ogPage, s0 = read(f0), texts = ['ニコニコ動画', 'Пикабу', 'Zq++', 'Zq#'];
  const made = texts.map((tx, k) => new TextEncoder().encode(s0.split(r0.origin.text).join(tx).replace(new RegExp('entry_' + r0.kymId + '"', 'g'), 'entry_' + (99999981 + k) + '"').split('/memes/' + r0.self + '"').join('/memes/zz-origin-' + k + '"')));
  const BO = await build({ list: [], pages: [{ name: 'origins', list: texts.map((x, k) => (99999981 + k) + '.html'), bytes: async p => made[+p.slice(0, 8) - 99999981] }] });
  const to = k => (BO.rows.find(r => r[3] === 'origin' && r[0] === 'zz-origin-' + k) || [])[1];
  const ids = texts.map((x, k) => to(k));
  ok(new Set(ids).size === 4 && ids[0] === 'origin/ニコニコ動画' && ids[1] === 'origin/пикабу' && ids[2] === 'origin/zq' && /^origin\/zq-[0-9a-f]{6}$/.test(ids[3]), 'origins in Japanese and Russian each a hub of their own; two texts with one slug (Zq++, Zq#) two hubs', JSON.stringify(ids));
  ok(slugify('Ünïcödé Café') === 'unicode-cafe' && slugify('東方 Project') === '東方-project' && slugify('???') === 'x', 'slugs: Latin accents dropped, other scripts kept');
}

// ---- picture names, the --out guard, a rule's name checked first
console.log('pictures, the --out guard, --drop-tags');
const pc = (q, n) => { const x = picOf(q, n); return x ? x.id + ' ' + x.size + ' ' + x.ext : 'none'; };
ok(pc('imagesSmall\\7.jpg') === '7 small jpg' && pc('images/7.jpeg') === '7 large jpg' && pc('7_small.jpg') === '7 small jpg' && pc('1234-large.png') === '1234 large png' && pc('images-7.jpg') === '7 large jpg' && pc('imagesSmall-7.jpg') === '7 small jpg'
  && pc('7.jpg', 'imagesSmall.zip') === '7 small jpg' && pc('images/small-world/7.jpg') === '7 large jpg' && pc('thumbs/7.webp', 'images') === '7 small webp' && pc('2023-05-07.jpg') === 'none' && pc('__MACOSX/._7.jpg') === 'none',
  'picture names: either separator, the size by its own word, folder or source, never "small" elsewhere in a path', JSON.stringify(['imagesSmall\\7.jpg', '7_small.jpg', '1234-large.png', 'images/small-world/7.jpg', '2023-05-07.jpg'].map(q => pc(q))));
if (has7) {
  const BP = await build({ list: list.filter(x => x.id === 7), pages: [{ name: 'p', list: ['7.html'], bytes: p => folder.bytes(p) }], images: [{ name: 'images', list: ['images\\7.jpg', 'imagesSmall\\7.jpg', 'other/photo-7.jpg', 'x/2023-05-07.png'], bytes: async () => new Uint8Array(4) }] });
  ok(BP.report.pictures.either === 1 && BP.report.pictures.large === 1 && BP.report.pictures.small === 1 && BP.report.pictures.unmatched === 2 && /2 files that look like pictures but match no name/.test(BP.text), 'pictures listed with \\ paths, the two sizes told apart, names that match nothing counted and named', JSON.stringify(BP.report.pictures));
}
const scratch = fs.mkdtempSync(path.join(fs.realpathSync(os.tmpdir()), 'memes-test-'));
ok(insideRepo(path.join(REPO, 'zz-out')) && insideRepo(REPO) && !insideRepo(scratch) && !insideRepo(path.join(scratch, 'a', 'b')), 'the --out guard: the repository refused, a folder outside it taken', JSON.stringify([REPO, scratch]));
const gitFile = path.join(REPO, '.git');
if (fs.existsSync(gitFile) && fs.statSync(gitFile).isFile()) {
  const main = /gitdir:\s*(.+)/.exec(fs.readFileSync(gitFile, 'utf8'))[1].trim().split(path.sep);
  const mainDir = main.slice(0, main.lastIndexOf('.git')).join(path.sep);
  ok(insideRepo(path.join(mainDir, 'zz-out')), 'the --out guard, from a worktree: the main checkout that holds it refused too', mainDir);
}
const fsLink = path.join(scratch, 'link-to-repo');
let linked = false;
try { fs.symlinkSync(REPO, fsLink, 'dir'); linked = true; } catch (e) { say('(no symbolic link here: that check skipped)'); }
if (linked) ok(insideRepo(path.join(fsLink, 'zz-out')), 'the --out guard: a folder reached through a link into the repository refused'); 
let refused = '';
try { await writeOut(path.join(REPO, 'zz-memes-out'), { nodes: '', edges: '', description: '', text: '', report: {}, entries: [] }); } catch (e) { refused = String(e.message); }
ok(/lies inside the repository/.test(refused) && !fs.existsSync(path.join(REPO, 'zz-memes-out')), 'writeOut refuses a folder inside the repository and writes nothing', refused);
// a JPEG no browser draws whole (part 2: two of the scrape's large pictures cut short, one of 11,123 x 6,257): the small
// picture copied in its place, and said
const jpg = (w, h, end) => Uint8Array.from([0xff, 0xd8, 0xff, 0xe0, 0, 4, 0, 0, 0xff, 0xc2, 0, 11, 8, h >> 8, h & 255, w >> 8, w & 255, 1, 1, 0x11, 0,
  0xff, 0xda, 0, 8, 1, 1, 0, 0, 63, 0, 1, 2, 0xff, 0, 3, ...(end ? [0xff, 0xd9] : [])]);
ok(jpegTrouble(jpg(600, 403, true)) === null && jpegTrouble(jpg(600, 403, false)) === 'cut short' && /11123 x 6257 pixels: over 50 megapixels/.test(jpegTrouble(jpg(11123, 6257, true)) || '') &&
  jpegTrouble(Uint8Array.from([0x89, 0x50, 0x4e, 0x47, 0, 0])) === null && jpegTrouble(Uint8Array.from([...jpg(9, 9, true), 0, 0, 0])) === null,
  'jpegTrouble: a whole JPEG none, one cut short, one over 50 megapixels, a PNG none, bytes after the end marker none');
// (Chromium's createImageBitmap refuses a cut-short baseline JPEG as it does a progressive one, tried on 7 December 2026;
// an EXIF thumbnail's end marker before the scan is not the picture's end; 9 KB after the end are no trouble)
const exif = [0xff, 0xe1, 0, 8, 0xff, 0xd8, 0, 0xff, 0xd9, 0], base = b => Uint8Array.from([...b.slice(0, 2), ...exif, ...b.slice(2)].map((x, k, a) => (a[k - 1] === 0xff && x === 0xc2 ? 0xc0 : x)));
ok(jpegTrouble(base(jpg(600, 403, false))) === 'cut short' && jpegTrouble(base(jpg(600, 403, true))) === null && jpegTrouble(Uint8Array.from([...jpg(600, 403, true), ...new Array(9000).fill(32)])) === null &&
  jpegTrouble(Uint8Array.from([0xff, 0xd8, ...exif, 0xff, 0xe0])) === 'cut short',
  'jpegTrouble: a baseline JPEG with an EXIF thumbnail cut short (its thumbnail\'s end marker not taken for the picture\'s), the same whole, 9 KB after the end, one that ends before its scan');
const outPics = path.join(scratch, 'out-pics'), src = b => ({ S: { bytes: async () => b }, p: 'x' });
const small = Uint8Array.from([0xff, 0xd8, 7, 7, 0xff, 0xd9]), good = jpg(600, 403, true), cut = jpg(600, 403, false);
const WP = await writeOut(outPics, { nodes: '', edges: '', description: '', text: 'the report\n', report: { pictures: {} }, entries: [
  { kym: 1, name: 'Cut', image: 'img/1.jpg', pic: src(cut), picSmall: src(small) }, { kym: 2, name: 'Good', image: 'img/2.jpg', pic: src(good), picSmall: src(small) },
  { kym: 3, name: 'Only', image: 'img/3.jpg', pic: src(cut), picSmall: null }, { kym: 4, name: 'Huge', image: 'img/4.jpg', pic: src(jpg(11123, 6257, true)), picSmall: src(small) }] }, { copy: true });
const rd = f => [...fs.readFileSync(path.join(outPics, 'img', f))].join();
ok(WP.copied === 4 && rd('1.jpg') === [...small].join() && rd('2.jpg') === [...good].join() && rd('3.jpg') === [...cut].join() && rd('4.jpg') === [...small].join() &&
  WP.instead.map(x => x.kym + ':' + x.why).join() === '1:cut short,4:11123 x 6257 pixels: over 50 megapixels' &&
  /the small one in place of the large for 2: 1 Cut \(cut short\); 4 Huge/.test(fs.readFileSync(path.join(outPics, 'report.txt'), 'utf8')) &&
  JSON.parse(fs.readFileSync(path.join(outPics, 'report.json'), 'utf8')).pictures.smallInstead.length === 2,
  'copying the pictures: the small one where the large one is cut short or too large (and only where there is a small one), said in the report', JSON.stringify(WP.instead));
let readOne = 0, dropErr = '';
try { await build({ dropTags: 'toString', pages: [{ name: 'p', list: ['1.html'], bytes: async () => { readOne++; return new Uint8Array(0); } }] }); } catch (e) { dropErr = String(e.message); }
ok(/no rule toString/.test(dropErr) && readOne === 0, 'a wrong --drop-tags refused before any page is read', dropErr);

// ---- a ZIP read like the folder (deflated entries, as Drive's are), without unpacking
console.log('a ZIP');
const some = pages.slice(0, 6), zipParts = [], cd = [];
let off = 0;
const enc = new TextEncoder();
for (const f of some) {
  const name = enc.encode('rawHtml/' + f), raw = fs.readFileSync(path.join(htmlDir, f)), comp = zlib.deflateRawSync(raw), crc = NETC.crc32(raw, 0);
  const h = Buffer.alloc(30); h.writeUInt32LE(0x04034b50, 0); h.writeUInt16LE(20, 4); h.writeUInt16LE(8, 8); h.writeUInt32LE(crc, 14); h.writeUInt32LE(comp.length, 18); h.writeUInt32LE(raw.length, 22); h.writeUInt16LE(name.length, 26);
  const c = Buffer.alloc(46); c.writeUInt32LE(0x02014b50, 0); c.writeUInt16LE(20, 4); c.writeUInt16LE(20, 6); c.writeUInt16LE(8, 10); c.writeUInt32LE(crc, 16); c.writeUInt32LE(comp.length, 20); c.writeUInt32LE(raw.length, 24); c.writeUInt16LE(name.length, 28); c.writeUInt32LE(off, 42);
  zipParts.push(h, name, comp); cd.push(c, name); off += 30 + name.length + comp.length;
}
const cdl = cd.reduce((a, b) => a + b.length, 0), end = Buffer.alloc(22);
end.writeUInt32LE(0x06054b50, 0); end.writeUInt16LE(some.length, 8); end.writeUInt16LE(some.length, 10); end.writeUInt32LE(cdl, 12); end.writeUInt32LE(off, 16);
const zip = Buffer.concat([...zipParts, ...cd, end]);
const zsrc = await NETC.zipSource('rawHtml', async (o, l) => new Uint8Array(zip.buffer, zip.byteOffset + o, Math.min(l, zip.length - o)), zip.length).open();
const BZ = await build({ list: [], pages: [zsrc] }), BF = await build({ list: [], pages: [{ name: 'six', list: some, bytes: p => folder.bytes(p) }] });
ok(BZ.report.pages.read === some.length && BZ.edges === BF.edges && BZ.nodes === BF.nodes, `${some.length} pages from a ZIP (rawHtml/<id>.html, deflated) make the same tables as from the folder`, JSON.stringify([BZ.report.pages.read, BZ.edges.length, BF.edges.length]));

// ---- part 2: today's markup, later pages, the sets
console.log('today\'s markup, later pages, the sets');
{
  const today = `<!DOCTYPE html><html><head><title>420 Blaze It | Know Your Meme</title><link href='https://knowyourmeme.com/sensitive/memes/420-blaze-it' rel='canonical'></head><body>
<article class='entry' id='entry_99999970'><header><section class='info wide'><h1 class='content-title'> 420 Blaze It </h1><aside class='stats right'><dl><dd class='views' title='1,234 Views'><a href='/memes/420-blaze-it' rel='nofollow'>1,234</a></dd></dl></aside>
<h5 class='parent'> Part of a series on <span><a href="/memes/internet-slang">Internet Slang</a>.</span> <a href="/memes/internet-slang/children">[View Related Entries]</a></h5></section></header>
<div class='c' id='entry_body'><aside class='left desktop-only'><dl><a href="/categories/meme" class="entry-category-badge">Meme</a><dt> Status </dt><dd> Confirmed </dd><dt> Type: </dt><dd><a href="/types/slang?status=all" class="entry-type-link">Slang</a></dd>
<dt> Year </dt><dd><a href="/search?query=year%3A2011" rel="nofollow">2011</a></dd><dt> Origin </dt><dd class='entry_origin_link'><a href="/memes/sites/4chan">4chan</a></dd></dl>
<dl id='entry_tags'><dt> Tags </dt><dd><a href="/search?q=tags%3A%28%22weed%22%29" data-tag="weed">weed</a>, <a data-tag="420" href="/search?q=420">420</a></dd><dt> Additional References </dt><dd><a href="https://en.wikipedia.org/wiki/420">Wikipedia</a></dd></dl></aside>
<section class='bodycopy'><h2 id='about'>About</h2><p>Said on <a href="/memes/sites/reddit">Reddit</a> and <a href='https://knowyourmeme.com/memes/snoop-dogg'>Snoop</a>.</p><h2 id='external-references'>External References</h2><p><a href="/memes/sites/wikipedia">Wikipedia</a></p></section>
<div class='desktop-only'><div class='related_memes section_content'><h2> Related Entries <small class='nb'> 37 total </small></h2><a href="https://knowyourmeme.com/memes/dank-memes" class="photo"><img alt="x" /></a><h2><a href="https://knowyourmeme.com/memes/dank-memes">Dank Memes</a></h2><a href="/memes/internet-slang/children" class="large red button">View All Related Entries</a></div>
<div class='related_memes section_content'><h2> Sub-entries <small class='nb'> 2 total </small></h2><h2><a href="https://knowyourmeme.com/memes/blazing-sub">Blazing Sub</a></h2></div></div></div></article>
<div class='sidebar desktop-only'><div class='sidebar_box grey' id='top-entries-sidebar'><h3> Top Entries This Month </h3><h4><a href="/memes/zz-trending-now">Trending</a></h4></div></div>
<p><a href="/users/someone--2">a user</a></p></body></html>`;
  const t = parsePage(today);
  ok(t.ok && t.kymId === 99999970 && t.self === '420-blaze-it' && t.name === '420 Blaze It' && !t.warn.length, 'today\'s page: an entry, though its title starts with a number; its address under /sensitive/memes/ read as the entry', JSON.stringify([t.ok, t.why, t.kymId, t.self, t.name, t.warn]));
  ok(t.status === 'Confirmed' && t.year === 2011 && t.views === 1234 && t.type.join() === 'slang' && t.category === 'meme', 'today\'s details from the article\'s aside: status, year, views, type, category', JSON.stringify([t.status, t.year, t.views, t.type, t.category]));
  ok(t.series && t.series.id === 'internet-slang' && t.origin && t.origin.text === '4chan' && t.origin.links.length === 1 && t.origin.links[0].id === 'sites/4chan', 'today\'s series and origin link', JSON.stringify([t.series, t.origin]));
  ok(t.tags.join() === 'weed,420', 'today\'s tags: the Tags entry only, not the references after it', JSON.stringify(t.tags));
  ok([...t.mentions.keys()].sort().join() === 'sites/reddit,snoop-dogg', 'today\'s mentions: the article\'s, not its references nor the sidebar\'s trending box', JSON.stringify([...t.mentions.keys()]));
  ok(t.relatedN === 37 && t.related.map(x => x.id + ':' + x.name).join() === 'dank-memes:Dank Memes' && t.subN === 2 && t.sub.map(x => x.id).join() === 'blazing-sub', 'today\'s family: "N total", each entry once with its name, the parent\'s list page no member', JSON.stringify([t.relatedN, t.related, t.subN, t.sub]));
  ok(t.users.join() === 'someone--2', 'today\'s users');
  // older addresses (made-up pages from today's): a link to /memes/twitter is the hub sites/twitter, to arthur-s-fist the
  // list's arthurs-fist, to abridged-series--2 the list's Abridged Series, to sites/barack-obama the list's
  // people/barack-obama, to /memes/cats and cultures/cats the list's subcultures/cats; a page that names one entry by two
  // addresses one mention; a hub whose origin text is its own name no link to itself
  const made = o => today.replace(/entry_99999970/g, 'entry_' + o.kym).replace(/420 Blaze It/g, o.name).replace('https://knowyourmeme.com/sensitive/memes/420-blaze-it', 'https://knowyourmeme.com/memes/' + o.self).replace("/memes/420-blaze-it'", `/memes/${o.self}'`)
    .replace(`<dd class='entry_origin_link'><a href="/memes/sites/4chan">4chan</a></dd>`, o.origin ? `<dd> ${o.origin} </dd>` : `<dd class='entry_origin_link'><a href="/memes/sites/4chan">4chan</a></dd>`)
    .replace(`<p>Said on <a href="/memes/sites/reddit">Reddit</a> and <a href='https://knowyourmeme.com/memes/snoop-dogg'>Snoop</a>.</p>`, `<p>${o.about || 'Nothing.'}</p>`);
  const mp = { '900001.html': made({ kym: 900001, name: 'Omegle', self: 'sites/omegle', origin: 'Omegle' }),
    '900002.html': made({ kym: 900002, name: 'Some Meme', self: 'some-meme', about: `On <a href="/memes/twitter">Twitter</a>, <a href="/memes/sites/twitter">Twitter</a>, <a href="/memes/arthur-s-fist">Arthur's Fist</a>, <a href="/memes/abridged-series--2">Abridged Series</a>, <a href="/memes/sites/barack-obama">Obama</a>, <a href="/memes/cats">Cats</a> and <a href="/memes/cultures/cats">cats</a>.` }) };
  const ml = [[900001, 'sites/omegle', 'Omegle'], [900002, 'some-meme', 'Some Meme'], [900003, 'sites/twitter', 'Twitter'], [900004, 'arthurs-fist', 'Arthur\'s Fist'], [900005, 'abridged-series', 'Abridged Series'], [900006, 'people/barack-obama', 'Barack Obama'], [900007, 'subcultures/cats', 'Cats']].map(([id, l, name]) => ({ id, link: '/memes/' + l, name, views: 1, year: 2011, tags: [], cat: ['slang'] }));
  const BM = await build({ list: ml, pages: [{ name: 'made', list: Object.keys(mp), bytes: async p => new TextEncoder().encode(mp[p]) }] });
  const ids = BM.nodes.split('\n').slice(1).map(l => l.split('\t')[0]), er = BM.edges.split('\n').slice(1).filter(Boolean).map(l => l.split('\t'));
  const fromSome = er.filter(c => c[0] === 'some-meme' && c[3] === 'mention').map(c => c[1]).sort().join();
  const mv = BM.report.nodes.olderAddresses;
  ok(!ids.includes('twitter') && !ids.includes('arthur-s-fist') && !ids.includes('abridged-series--2') && !ids.includes('sites/barack-obama') && !ids.includes('cats') && !ids.includes('cultures/cats')
    && fromSome === 'abridged-series,arthurs-fist,people/barack-obama,sites/twitter,subcultures/cats' && mv.address === 1 && mv.hub === 2 && mv.twin === 1 && mv.kind === 2,
    'older addresses: the entry each names (a list entry\'s other spelling, a hub before its folder, a second entry of the same title, a hub under another kind, a meme\'s address that fits two hubs the one that is an entry), one mention for the addresses of one entry', JSON.stringify([fromSome, mv]));
  ok(BM.report.links.self === 0 && !er.some(c => c[0] === c[1]) && BM.report.links.origin.self === 1 && !er.some(c => c[0] === 'sites/omegle' && c[3] === 'origin'), 'no link from a node to itself: a hub whose origin names itself has no origin link, and the report says so', JSON.stringify([BM.report.links.self, BM.report.links.origin.self]));
  // part 3, the owner's type decision (7 December 2026: "Merge, and topics are not types"): a type's singular and plural one
  // node (the entry kept, else the one with more links in; the other's links moved and made one as step 5 makes them, none
  // to itself, its name in aka); the five topics memes by default (made-up pages: Image Macros read, Image Macro an address only; Snowclone and
  // Snowclones both addresses only, Snowclones named by two pages)
  const mp3 = { '900101.html': made({ kym: 900101, name: 'Image Macros', self: 'image-macros', about: `See <a href="/memes/image-macro">Image Macro</a> and <a href="/memes/meme-a">Meme A</a>.` }),
    '900102.html': made({ kym: 900102, name: 'Meme A', self: 'meme-a', about: `An <a href="/memes/image-macro">Image Macro</a>, <a href="/memes/image-macros">Image Macros</a>, <a href="/memes/snowclone">Snowclone</a>, <a href="/memes/snowclones">Snowclones</a>, <a href="/memes/music">Music</a>, <a href="/memes/parody">Parody</a>.` }),
    '900103.html': made({ kym: 900103, name: 'Meme B', self: 'meme-b', about: `An <a href="/memes/image-macro">Image Macro</a> and <a href="/memes/snowclones">Snowclones</a>.` }) };
  const ml3 = [[900101, 'image-macros', 'Image Macros', ['image-macro']], [900102, 'meme-a', 'Meme A', ['snowclone', 'parody']], [900103, 'meme-b', 'Meme B', ['slang']], [900104, 'music', 'Music', ['music']]]
    .map(([id, l, name, cat]) => ({ id, link: '/memes/' + l, name, views: 1, year: 2011, tags: [], cat }));
  const src3 = { name: 'made3', list: Object.keys(mp3), bytes: async p => new TextEncoder().encode(mp3[p]) };
  const B3 = await build({ list: ml3, pages: [src3] }), R3 = B3.report;
  const n3 = new Map(B3.nodes.split('\n').slice(1).filter(Boolean).map(l => l.split('\t')).map(c => [c[0], c])), e3 = B3.edges.split('\n').slice(1).filter(Boolean).map(l => l.split('\t'));
  const kc = colIx(B3.nodes, 'kind_c'), ac = colIx(B3.nodes, 'aka'), mOf = (a, b) => e3.filter(c => c[3] === 'mention' && [c[0], c[1]].sort().join() === [a, b].sort().join());
  ok(!n3.has('image-macro') && !n3.has('snowclone') && n3.get('image-macros')[kc] === 'type' && n3.get('snowclones')[kc] === 'type' && n3.get('image-macros')[ac] === 'Image Macro' && n3.get('snowclones')[ac] === 'Snowclone',
    'a type\'s singular and plural, one node: the entry kept (Image Macros), else the one with more links in (Snowclones); the other\'s name in aka', JSON.stringify([[...n3.keys()], ac, n3.get('image-macros') && n3.get('image-macros')[ac]]));
  const ma = mOf('meme-a', 'image-macros'), ms = mOf('meme-a', 'snowclones'), mb = mOf('meme-b', 'image-macros');
  ok(ma.length === 1 && ma[0][2] === '2' && ma[0][4] === 'both' && ms.length === 1 && ms[0][2] === '1' && ms[0][4] === 'one' && ms[0][0] === 'meme-a' && !/; .*; /.test(ms[0][5]) && new Set(ms[0][5].split('; ')).size === ms[0][5].split('; ').length && mb.length === 1 && mb[0][2] === '1' && mb[0][0] === 'meme-b',
    'the merged node\'s links: moved onto the kept one, made one where they meet the same node as step 5 makes a mention (a page naming both spellings: one mention, weight 1, its headings once; two pages naming each other: both, weight 2), no link twice', JSON.stringify([ma, ms, mb]));
  const pk = new Set(e3.map(c => c[3] + ' ' + [c[0], c[1]].sort().join(' ')));
  ok(pk.size === e3.length && !e3.some(c => c[0] === c[1]) && R3.links.self === 0 && R3.types.mergedLinks.self === 1 && R3.types.mergedLinks.moved === 4 && R3.types.mergedLinks.combined === 2,
    'no link of one kind twice between two nodes, none to itself (Image Macros\' mention of Image Macro left out, said)', JSON.stringify(R3.types.mergedLinks));
  const mg = R3.types.merged.map(m => `${m.drop.map(x => x.id).join()}>${m.keep}:${m.why}`).join(' ');
  ok(mg === 'image-macro>image-macros:the entry: its page read snowclone>snowclones:more links in' && /one node for a type's singular and plural .*Image Macros \(image-macros, page, links in 1\) took Image Macro \(image-macro, link, links in 3\): the entry: its page read; Snowclones \(snowclones, link, links in 2\) took Snowclone \(snowclone, link, links in 1\): more links in/.test(B3.text) && R3.types.list.length === 3,
    'the report lists each merge, which id is kept and why', mg + ' ' + JSON.stringify(R3.types.list));
  ok(n3.get('music')[kc] === 'meme' && n3.get('parody')[kc] === 'meme' && R3.types.keptAsMemes.sort().join() === 'music,parody' && R3.types.notTypes.byDefault && R3.types.notTypes.unused.sort().join() === 'anime,photoshops,sports' && /kept as memes \(--not-types, by default/.test(B3.text),
    'topics are not types by default (NOT_TYPES: Music and Parody memes), the ids named but no type said', JSON.stringify([R3.types.keptAsMemes, R3.types.notTypes]));
  const B3t = await build({ list: ml3, pages: [src3], notTypes: [] }), n3t = new Map(B3t.nodes.split('\n').slice(1).filter(Boolean).map(l => l.split('\t')).map(c => [c[0], c]));
  ok(n3t.get('music')[kc] === 'type' && n3t.get('parody')[kc] === 'type' && !B3t.report.types.keptAsMemes.length && B3t.report.types.list.length === 5, 'notTypes [] (--not-types none): every type the rule finds kept a type', JSON.stringify(B3t.report.types.list));
  ok(notTypesOf([]) === undefined && notTypesOf(['none']).length === 0 && notTypesOf(['anime, music', 'sports']).join() === 'anime,music,sports' && NOT_TYPES.join() === 'anime,music,parody,sports,photoshops',
    'the --not-types values: none given the default, none for none, the ids given in place of it');
  // (an entry merged into another, made up: Hashtags a list entry with its KYM id, no page; Hashtag's page read, so kept;
  // Meme C's page names Hashtags, Hashtag's names Meme C: one mention each way, both, weight 2)
  const mp4 = { '900201.html': made({ kym: 900201, name: 'Hashtag', self: 'hashtag', about: `Used by <a href="/memes/meme-c">Meme C</a>.` }),
    '900203.html': made({ kym: 900203, name: 'Meme C', self: 'meme-c', about: `A <a href="/memes/hashtags">Hashtags</a> thing.` }) };
  const ml4 = [[900201, 'hashtag', 'Hashtag', ['hashtag']], [900202, 'hashtags', 'Hashtags', []], [900203, 'meme-c', 'Meme C', ['hashtag']]]
    .map(([id, l, name, cat]) => ({ id, link: '/memes/' + l, name, views: 1, year: 2012, tags: [], cat }));
  const B4 = await build({ list: ml4, pages: [{ name: 'made4', list: Object.keys(mp4), bytes: async p => new TextEncoder().encode(mp4[p]) }] }), R4 = B4.report;
  const e4 = B4.edges.split('\n').slice(1).filter(Boolean).map(l => l.split('\t')), m4 = e4.filter(c => c[3] === 'mention' && [c[0], c[1]].sort().join() === 'hashtag,meme-c');
  ok(!/^hashtags\t/m.test(B4.nodes) && R4.types.mergedLinks.entries === 1 && R4.types.merged[0].drop[0].kym === 900202 && /entries merged into another .*: Hashtags \(hashtags, KYM 900202\) into hashtag/.test(B4.text)
    && m4.length === 1 && m4[0][2] === '2' && m4[0][4] === 'both',
    'an entry merged into another: no row of its own, its KYM id named in the report; a mention each way met: both, weight 2', JSON.stringify([R4.types.merged, m4]));
  const T3 = NETK.tables({ nodes: B3.nodes, edges: B3.edges });
  ok(T3.n === R3.nodes.total && T3.m === R3.links.total && !T3.skipped && !T3.dup && T3.nodes.cols.some(c => c.name === 'aka'), 'the merged tables read back by NETK, with the aka column', JSON.stringify([T3.n, T3.m, T3.skipped, T3.dup]));
  const err = parsePage('<html><head><title>404 | Know Your Meme</title></head><body>' + 'x'.repeat(400) + '</body></html>');
  ok(!err.ok && /error page/.test(err.why), 'a page titled 404 without an entry is still an error page', JSON.stringify(err));
  if (has7) {
    const s7 = read('7.html'), q = s7.replace(/(\s[\w:-]+)="([^"']*)"/g, "$1='$2'"), a = parsePage(s7), b = parsePage(q);
    const sum = r => JSON.stringify([r.ok, r.kymId, r.self, r.name, r.category, r.series, r.status, r.origin, r.year, r.type, r.views, r.tags, [...r.mentions.keys()], r.related, r.relatedN, r.sub, r.subN, r.users.length]);
    ok(q !== s7 && sum(a) === sum(b), 'Rickroll\'s page with single quotes read the same', sum(b).slice(0, 300));
    // a later page of Rickroll (its views changed) read in place of the scrape's, and said
    const later = new TextEncoder().encode(s7.replace(/title="1,586,792 Views"/, 'title="2,000,000 Views"'));
    const BL = await build({ list: list.filter(x => x.id === 7), pages: [{ name: 'scrape', list: ['7.html'], bytes: p => folder.bytes(p) }], later: [{ name: 'today', list: ['7.html'], bytes: async () => later }] });
    const rr = BL.nodes.split('\n').find(l => l.startsWith('rickroll\t')).split('\t');
    ok(rr[colIx(BL.nodes, 'views_n')] === '2000000' && BL.report.pages.read === 1 && BL.report.pages.replaced.length === 1 && BL.report.pages.later === 1 && /left out, its later page read/.test(BL.text), 'a later page of an entry is read, the scrape\'s left out and said', JSON.stringify([rr[colIx(BL.nodes, 'views_n')], BL.report.pages.replaced]));
    const BF2 = await build({ list: list.filter(x => x.id === 7), pages: [{ name: 'scrape', list: ['7.html'], bytes: p => folder.bytes(p) }], later: [{ name: 'today', list: ['7.html'], bytes: async () => new Uint8Array(0) }] });
    ok(BF2.report.pages.read === 1 && BF2.report.pages.failed.length === 1 && BF2.nodes.includes('\t1586792\t'), 'a later page that fails: the scrape\'s is read', JSON.stringify([BF2.report.pages.read, BF2.report.pages.failed]));
  }
  // the sets: main, the pages read and the hubs they name; extra, the list's entries without a page
  const si = colIx(B.nodes, 'set_c'), ki = colIx(B.nodes, 'kind_c'), pi = colIx(B.nodes, 'page_c'), rows2 = B.nodes.split('\n').slice(1).filter(Boolean).map(l => l.split('\t'));
  const named = new Set(); for (const l of B.edges.split('\n').slice(1)) { const c = l.split('\t'); if (['mention', 'series', 'origin', 'family'].includes(c[3])) named.add(c[1]); }
  const wrong = rows2.filter(c => (c[pi] === 'page' ? c[si] !== 'main' : c[pi] === 'list' && c[ki] === 'meme' ? c[si] !== 'extra' : c[pi] === 'link' || c[pi] === 'text' ? c[si] !== 'main' : c[si] !== (named.has(c[0]) ? 'main' : 'extra')));
  ok(si > 0 && !wrong.length && rows2.some(c => c[si] === 'extra') && R.nodes.bySet.main + R.nodes.bySet.extra === R.nodes.total, 'set_c: main (pages read, the hubs, types, origins and entries not in the list they name), extra (the list\'s entries without a page)', JSON.stringify([si, wrong.slice(0, 3).map(c => c.slice(0, 5)), R.nodes.bySet]));
}
// today's pages, when given: each read, checked against the list, its sidebar never counted
const todayDir = process.argv[3];
if (todayDir && fs.existsSync(todayDir)) {
  const files = fs.readdirSync(todayDir).filter(f => /^\d+\.html$/.test(f)), byId = new Map(list.map(x => [+x.id, x]));
  for (const f of files) {
    const h = fs.readFileSync(path.join(todayDir, f), 'utf8'), r = parsePage(h), L = byId.get(parseInt(f));
    const noSide = h.replace(/<div\b[^>]*\bid=['"]top-entries-sidebar['"][\s\S]*$/i, '</body></html>'), r2 = parsePage(noSide);
    const lt = L ? new Set(L.tags) : new Set(), kept = L ? L.tags.filter(x => r.tags.includes(x)).length : 0;
    ok(r.ok && !r.warn.length && L && r.kymId === +L.id && r.name && r.year === L.year && r.views > 0 && r.type.length && r.status && r.origin && r.series && r.mentions.size > 5 && r.related.length && kept >= 0.5 * lt.size,
      `today's ${f} (${L ? L.name : '?'}): read, its name, year, views, types, status, origin, series, mentions, family and most of the list's tags`, JSON.stringify([r.ok, r.warn, r.kymId, r.name, r.year, L && L.year, r.views, r.type, r.status, r.origin && r.origin.text, r.series && r.series.id, r.mentions.size, r.related.length, kept, lt.size]));
    ok([...r.mentions.keys()].join() === [...r2.mentions.keys()].join(), `today's ${f}: nothing of its trending sidebar counted`);
  }
  say(`today's pages: ${files.length} read`);
}

// ---- the tags, and the looks
console.log('tags and looks');
const tg = R.links.tags;
if (THE50) ok(tg.links === 97810 && tg.linked === 26104 && tg.median === 5 && tg.items === 29610, 'the tag links as the main conversation\'s run: 97,810 over 26,104 entries, median 5', JSON.stringify([tg.links, tg.linked, tg.median, tg.items]));
ok(['shape', 'users', 'lonely'].every(k => tg.rules[k] && tg.rules[k].effect) && !tg.dropped, 'the three username rules measured, none applied');
const E = { keys: ['7', '8.jpg', 'img/13.jpg', 'x'], dim: 2, v: new Float32Array([1, 0, 0.9, 0.1, 0, 1, -1, 0]) };
for (let i = 0; i < 4; i++) { const a = E.v[2 * i], b = E.v[2 * i + 1], l = Math.hypot(a, b); E.v[2 * i] = a / l; E.v[2 * i + 1] = b / l; }
const NB = nearest(E, 1);
ok(NB.best[0][0][1] === 1 && NB.best[2][0][1] === 1 && NB.links.size === 3 && keyId('img/13.jpg') === 13 && keyId('8.jpg') === 8 && keyId('7') === 7 && keyId('imagesSmall_7.jpg') === 7, 'the looks reader: nearest by cosine, keys read as KYM ids', JSON.stringify(NB.best.map(b => b.map(x => x[1]))));
ok(keyId('2023-05-07.jpg') === null && keyId('photo-small-12.jpg') === null && keyId('x') === null, 'a key whose name is not an id names no entry (no last number taken)');
const ef = path.join(scratch, 'emb.txt');
fs.writeFileSync(ef, 'key\ta\tb\n7\t1\t0\r\n8.jpg\t0.9\t0.1\nimg/13.jpg\t0\t1\nshort\t1\n');
const ER = readEmbeddings(ef);
ok(ER.keys.join() === '7,8.jpg,img/13.jpg' && ER.dim === 2 && ER.bad.length === 1 && Math.abs(ER.v[2] - 0.9939) < 1e-3, 'the embeddings text read a line at a time: header skipped, CR LF read, a short row left out', JSON.stringify([ER.keys, ER.dim, ER.bad]));

// ---- the layouts' parts (layouts.mjs) on made-up nodes
console.log('the layouts');
{
  const P0 = Float64Array.from([0, 0, 0, 2, 1, 0.5, 1, 0.5, 0.25]), L0 = scaled(P0, 3), xs = [L0[0], L0[3]], ys = [L0[1], L0[4]];
  ok(Math.abs(xs[0] + SIZE / 2) < 1e-4 && Math.abs(xs[1] - SIZE / 2) < 1e-4 && Math.abs(ys[0] + SIZE / 4) < 1e-4 && Math.abs(L0[6]) < 1e-4, 'scaled: centred, the box\'s longest side 40', JSON.stringify([...L0]));
  // (200 main nodes in a ball of radius 1 and one far node at 100: pulled in, the body fills the box instead of a dot in it)
  const nb = 201, PB = new Float64Array(3 * nb), r0 = (k => () => (k = (k * 16807) % 2147483647) / 2147483647)(7), mainB = new Array(nb).fill(true);
  for (let i = 0; i < 200; i++) { let v; do { v = [r0() * 2 - 1, r0() * 2 - 1, r0() * 2 - 1]; } while (Math.hypot(...v) > 1); PB.set(v, 3 * i); }
  PB.set([100, 0, 0], 600);
  const med = L => { const c = [0, 1, 2].map(a => { let t = 0; for (let i = 0; i < 200; i++) t += L[3 * i + a]; return t / 200; }), d = []; for (let i = 0; i < 200; i++) d.push(Math.hypot(L[3 * i] - c[0], L[3 * i + 1] - c[1], L[3 * i + 2] - c[2])); d.sort((a, b) => a - b); return d[100]; };
  const LP = scaled(PB, nb, { pull: true, main: mainB }), LN = scaled(PB, nb), far = L => L[600] - Math.max(...Array.from({ length: 200 }, (_, i) => L[3 * i]));
  ok(med(LP) > 5 * med(LN) && far(LP) > 0 && Math.max(...[0, 1, 2].map(a => Math.max(...Array.from({ length: nb }, (_, i) => LP[3 * i + a])) - Math.min(...Array.from({ length: nb }, (_, i) => LP[3 * i + a])))) - SIZE < 1e-3,
    'scaled with pull: a far node pulled in (still the farthest, its direction kept), the body\'s size set by its own 95th percentile, the box still 40', JSON.stringify([med(LP), med(LN), far(LP)]));
  // (separate: two main nodes on one spot and an extra one beside them: all at least SEP apart, the main ones' places the
  // same as without the extra one)
  const LS = Float32Array.from([0, 0, 0, 0, 0, 0, 0, 0, 0.001, 5, 5, 5]), LM = Float32Array.from([0, 0, 0, 0, 0, 0]);
  const mvS = separate(LS, 4, [true, true, false, true], 1), mvM = separate(LM, 2, [true, true], 1);
  const dd = (L, i, j) => Math.hypot(L[3 * i] - L[3 * j], L[3 * i + 1] - L[3 * j + 1], L[3 * i + 2] - L[3 * j + 2]);
  ok(mvS === 2 && mvM === 1 && dd(LS, 0, 1) >= SEP * 0.999 && dd(LS, 0, 2) >= SEP * 0.999 && dd(LS, 1, 2) >= SEP * 0.999 && [...LS.slice(0, 6)].join() === [...LM].join() && LS[9] === 5,
    'separate: no two nodes nearer than SEP, the main set settled among itself first (the extra set moves only itself), a far node untouched', JSON.stringify([mvS, [...LS]]));
  ok(yearColour(1990) === '#313695' && yearColour(1503) === '#313695' && yearColour(2026) === '#a50026' && yearColour(0) === '#8c8c8c' && yearColour(2343) === '#8c8c8c' && yearColour(NaN) === '#8c8c8c',
    'the year\'s colour: deep blue up to 1990, dark red now, grey for none or an impossible year');
  // (nodes: 0 to 2 main entries of 2000 with KYM ids 5, 3, 9; 3 one of 1503; 4 one of year 0; 5 an extra entry of 2000 with id 4; 6 a
  // hub without an id; 7 a main entry of 2010 whose origin is node 6; 8 another extra entry of 2000 with id 4, in the same gap
  // as 5; 9 a main site with an id and no year; 10 an extra entry of 2025, after the main entries end in 2010)
  const T = { n: 11, year: [2000, 2000, 2000, 1503, 0, 2000, NaN, 2010, 2000, NaN, 2025], views: [10, 1e6, 0, 5, 5, 100, NaN, 1000, 100, 50, 7], kym: ['5', '3', '9', '1', '2', '4', '', '8', '4', '10', '11'],
    id: ['a', 'b', 'c', 'd', 'e', 'f', 'sites/x', 'g', 'h', 'sites/y', 'k'], kind: ['meme', 'meme', 'meme', 'meme', 'meme', 'meme', 'site', 'meme', 'meme', 'site', 'meme'], originOf: Int32Array.from([-1, -1, -1, -1, -1, -1, -1, 6, -1, -1, -1]) };
  const main = [1, 1, 1, 1, 1, 0, 1, 1, 0, 1, 0].map(Boolean), TL = timeline(T, main), X = i => TL.P[3 * i], Y = i => TL.P[3 * i + 1];
  ok(X(1) < X(5) && X(5) < X(0) && X(0) < X(2) && X(1) >= 10 && X(2) < 11 && X(3) < 0 && X(3) >= -3 && X(4) < -4.5 && TL.have[6] === 0 && TL.have[5] === 1 && TL.old === 1 && TL.unknown === 1,
    'the timeline: a year\'s entries by KYM id within its unit (the extra one at its id\'s place), the old before 1990, the unknown before them, a hub without an id left to place', JSON.stringify([X(1), X(5), X(0), X(2), X(3), X(4)]));
  ok(X(1) < X(8) && X(8) < X(0) && Math.abs(X(8) - X(5)) > 0.05 && TL.have[9] === 0 && TL.last === 2010 && lastYearOf(T, main) === 2010 && X(10) < -4.5 && yearColour(2025, 2010) === '#8c8c8c',
    'the timeline: two extra entries in one gap spread across it, a hub with an id but no year left to its links, the main entries\' last year 2010 (a lone 2025 after it an impossible year: unknown, grey)', JSON.stringify([X(5), X(8), TL.have[9], TL.last, X(10)]));
  ok(Y(1) > Y(0) && Y(0) > Y(2) && TL.lanes[0].id === 'sites/x' && Math.abs(TL.P[3 * 7 + 2]) < 1 && TL.P[3 * 0 + 2] > 1, 'the timeline: the views up, an origin\'s lane, the rest behind', JSON.stringify(TL.lanes));
  // (fill: 0 and 1 placed; 2, a main node linked to both; 3, an extra one whose nearest is 1; 4, an extra one with nothing)
  const csr = (n, pairs) => { const ro = new Uint32Array(n + 1), nb = []; const by = Array.from({ length: n }, () => []); for (const [a, b] of pairs) { by[a].push(b); by[b].push(a); } by.forEach((l, i) => { ro[i + 1] = ro[i] + l.length; nb.push(...l); }); return { ro, nb: Uint32Array.from(nb) }; };
  const F = { n: 5, net: csr(5, [[0, 2], [1, 2]]), any: csr(5, [[0, 2], [1, 2], [3, 0]]) };
  const PF = new Float64Array(15); PF[3] = 10;
  const isM = [1, 1, 1, 0, 0].map(Boolean), cnt = fillBoth(F, PF, Uint8Array.from([1, 1, 0, 0, 0]), isM, i => (i === 3 ? [[1, 1]] : []), 1);
  const at = i => [PF[3 * i], PF[3 * i + 1], PF[3 * i + 2]], d = (i, p) => Math.hypot(...at(i).map((v, a) => v - p[a]));
  ok(at(0).join() === '0,0,0' && at(1).join() === '10,0,0' && d(2, [5, 0, 0]) < 1.5 && d(3, [10, 0, 0]) < 0.1 && at(4)[0] > 10 && cnt.main.net === 1 && cnt.extra.first === 1 && cnt.extra.aside === 1,
    'fill: the main set unmoved, a main node at its links\' middle, an extra one by its nearest (not by its link to the main set first), one with nothing beside the box', JSON.stringify([at(2), at(3), at(4), cnt]));
  // (the whole of layouts() on a set too small for UMAP, with no extra picture: no Python asked (its path is none), every
  // node placed in all five; then writeSet: the description's sentence, and a set written again from other tables takes
  // their edges.tsv and pictures, never the earlier run's)
  const LD = path.join(scratch, 'lay'), TD = path.join(LD, 'tables'), TD2 = path.join(LD, 'tables2'), OD = path.join(LD, 'set');
  for (const d of [path.join(TD, 'img'), path.join(TD2, 'img')]) fs.mkdirSync(d, { recursive: true });
  const nodesT = ['id\tname\tkind_c\tset_c\tkym\tyear_n\tviews_n\ttags\tcolor', 'a\tA\tmeme\tmain\t1\t2010\t100\tx | y\t#000000', 'b\tB\tmeme\tmain\t2\t2011\t200\tx | z\t#000000', 'c\tC\tmeme\tmain\t3\t2012\t300\ty | z\t#000000',
    'sites/h\tH\tsite\tmain\t4\t\t50\t\t#000000', 'd\tD\tmeme\tmain\t\t\t\t\t#000000', 'e\tE\tmeme\textra\t6\t2011\t10\tx | y\t#000000', 'f\tF\tmeme\textra\t7\t2011\t10\t\t#000000', 'g\tG\tmeme\textra\t8\t\t\t\t#000000'].join('\n') + '\n';
  const edgesT = ['source\ttarget\tweight\tkind', 'a\tb\t1\tmention', 'b\tc\t1\tmention', 'a\tsites/h\t1\tmention', 'c\tsites/h\t1\torigin', 'd\ta\t1\tmention', 'e\ta\t1\tmention', 'a\te\t0.5\ttags'].join('\n') + '\n';
  for (const [d, extra, pic] of [[TD, '', 'one'], [TD2, 'b\ta\t1\tseries\n', 'two']]) {
    fs.writeFileSync(path.join(d, 'nodes.tsv'), nodesT); fs.writeFileSync(path.join(d, 'edges.tsv'), edgesT + extra);
    fs.writeFileSync(path.join(d, 'data_description.txt'), 'Know Your Meme, made up. Made by tools/nets/memes/build.mjs; no layout yet.\n'); fs.writeFileSync(path.join(d, 'img', '1.jpg'), pic);
  }
  const fpv = new Float32Array([1, 0, 0, 0, 0.9, 0.1, 0, 0, 0, 1, 0, 0]);
  fs.writeFileSync(path.join(LD, 'fp.f32'), Buffer.from(fpv.buffer)); fs.writeFileSync(path.join(LD, 'fp.ids.txt'), '1\n2\n3\n');
  let LR = null, lerr = '';
  try { LR = await layouts({ tables: TD, fp: path.join(LD, 'fp.f32'), work: path.join(LD, 'work'), python: path.join(LD, 'no-python'), seed: 1, redo: new Set(), log: null }); } catch (e) { lerr = String(e.message || e); }
  const allPlaced = LR && ['looks', 'net', 'net_memes', 'tags', 'time'].every(k => LR.lay[k] && LR.lay[k].length === 24 && LR.lay[k].every(Number.isFinite));
  ok(allPlaced && LR.said.lastYear === 2012, 'layouts() on a set too small for UMAP and without extra pictures: no Python asked, every node placed in all five layouts', lerr || JSON.stringify(LR && LR.said));
  if (LR) {
    writeSet(OD, TD, LR);
    const W2 = writeSet(OD, TD2, LR), desc = fs.readFileSync(path.join(OD, 'data_description.txt'), 'utf8'), hd = fs.readFileSync(path.join(OD, 'nodes.tsv'), 'utf8').split('\n')[0].split('\t');
    ok(/build\.mjs\. Layouts \(/.test(desc) && !/no layout yet/i.test(desc) && ['x', 'z_time', 'views_log_n'].every(c => hd.includes(c)), 'writeSet: the layouts\' columns, and the description without the tables\' "no layout yet"', desc.slice(0, 160));
    ok(fs.readFileSync(path.join(OD, 'edges.tsv'), 'utf8') === edgesT + 'b\ta\t1\tseries\n' && fs.readFileSync(path.join(OD, 'img', '1.jpg'), 'utf8') === 'two' && W2.files.replaced === 2,
      'writeSet again from other tables into the same folder: their edges.tsv and picture, the earlier ones replaced', JSON.stringify(W2.files));
  }
}

// ---- the counts on the 50 pages
const K = R.nodes.byKind, L = R.links.byKind;
say(`nodes ${R.nodes.total}: ${JSON.stringify(K)}; links ${R.links.total}: ${JSON.stringify(L)}`);
say(`mentions a page: median ${R.links.mention.perPageMedian}, most ${R.links.mention.perPageMost}; family ${R.links.family.pairs} pairs, ${R.links.family.new} new; ${R.pages.msPerPage} ms a page`);
if (THE50) {
  ok(R.links.mention.perPageMedian === 10 && R.links.mention.rows === 587, 'mentions: 587, median 10 a page (590 before the older addresses were read as their entries: three pages name one entry by two addresses)', JSON.stringify(R.links.mention));
  ok(L.series === 35 && R.links.family.pairs === 448 && R.links.family.new === 428 && L.origin === 43, 'series 35, family 448 pairs of which 428 new, origin 43', JSON.stringify([L.series, R.links.family, L.origin]));
  ok(K.type === 17 && K.origin === 12 && K.site === 640 && K.meme === 22114 && K.culture === 230 && K.subculture === 2237 && R.nodes.total === 29631 && R.nodes.olderAddresses.hub === 46 && R.nodes.olderAddresses.twin === 1 && R.nodes.olderAddresses.kind === 6 && R.links.self === 0,
    'nodes: 29,631: 17 types (Music and Sports memes by default: topics are not types), 12 origin hubs, 640 sites, 230 cultures, 2,237 subcultures, 22,114 memes (53 older addresses read as their entries: 46 memes\' to hubs, Catchphrases the culture among them, one of the same name, 6 hubs\' under another kind)', JSON.stringify([K, R.nodes.olderAddresses]));
}
// (the two temporary files taken away: the link itself, never what it points to, then the empty folder)
for (const f of [ef, fsLink]) { try { fs.unlinkSync(f); } catch (e) { /* not made */ } }
for (const d of [outPics, path.join(scratch, 'lay')]) { try { fs.rmSync(d, { recursive: true }); } catch (e) { /* not made */ } }
try { fs.rmdirSync(scratch); } catch (e) { say(`(${scratch} left: ${e.code})`); }
console.log(`${checks - fails} of ${checks} checks ${fails ? 'passed, ' + fails + ' FAILED' : 'passed'}`);
process.exit(fails ? 1 : 0);
