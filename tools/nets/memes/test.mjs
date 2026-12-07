// node tools/nets/memes/test.mjs <sample folder>
// The meme set's tool on the sample (tools/nets/SPEC.md, "The meme set"): a folder outside the repository holding the
// scraper's list (nodesALL.json), raw pages (html/<KYM id>.html) and optionally pictures (img/). Without the folder it says
// so and passes (no data is in the repository). Nothing is written: the broken pages and the ZIP are made in memory.
// Checks: the links read from the pages (the site's boxes never counted, the family kept apart, Rickroll's series and
// origin), a page that fails reported and the rest read, a ZIP read like a folder, the tables as NETK reads them, the type
// rule, the tag links against the main conversation's run, the looks reader; on the 50 pages of 7 December 2026 the counts.
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { NETC } from '../netc.mjs';
import { NETK } from '../netk.mjs';
import { parsePage, normLink } from './page.mjs';
import { build, openSource, typeForms } from './build.mjs';
import { nearest, keyId } from './looks.mjs';

const dir = process.argv[2];
if (!dir || !fs.existsSync(path.join(dir, 'html'))) {
  console.log(`the meme set's test: no sample folder${dir ? ` at ${dir} (it needs html/ and nodesALL.json)` : ''}: skipped (usage: node tools/nets/memes/test.mjs <folder with nodesALL.json, html/, img/>)`);
  process.exit(0);
}
let checks = 0, fails = 0;
const ok = (c, what, more) => { checks++; if (!c) { fails++; console.log('FAIL ' + what + (more !== undefined ? ': ' + more : '')); } };
const say = s => console.log('  ' + s);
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
ok(normLink('/users/jamie-dubs') === null && normLink('https://example.org/memes/x') === null && normLink('/photos/33') === null, 'no entry: users, other sites, photos');

// ---- one page: Rickroll
console.log('a page: Rickroll (7.html)');
const has7 = pages.includes('7.html');
if (has7) {
  const s7 = read('7.html'), r = parsePage(s7);
  ok(r.ok && r.kymId === 7 && r.self === 'rickroll' && r.name === 'Rickroll', 'its id, address and name', JSON.stringify([r.ok, r.kymId, r.self, r.name]));
  ok(r.series && r.series.id === 'bait-and-switch-media', 'its series: bait-and-switch-media', JSON.stringify(r.series));
  ok(r.origin && r.origin.text === '4chan' && r.origin.links.length === 1 && r.origin.links[0].id === 'sites/4chan', 'its origin: 4chan, linked to sites/4chan (the floating bar)', JSON.stringify(r.origin));
  ok(r.status === 'confirmed' && r.year === 2006 && r.views === 1586792 && r.type.join() === 'pop-culture-reference,viral-video,song', 'its details: status, year, views, types', JSON.stringify([r.status, r.year, r.views, r.type]));
  ok(r.tags.length === 16 && r.tags.includes('cotter548'), 'its 16 tags');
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
  ok(!rg.mentions.has('zz-trending-probe'), 'a link in a gallery (Various Examples) is left out');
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
  ok(cut && cut.id === 'zz-cut-short' && cut.from === 'page' && BB.report.pages.warn['no article'] === 1, 'a page cut short before its article is read with a warning (no article), not failed', JSON.stringify([cut && cut.id, BB.report.pages.warn]));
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

// ---- every page with the list
console.log('every page, with the list');
const B = await build({ list, pages: [htmlDir], images: fs.existsSync(path.join(dir, 'img')) ? [path.join(dir, 'img')] : [] });
const R = B.report;
ok(R.pages.read === pages.length && !R.pages.failed.length, `every page read (${R.pages.read})`, JSON.stringify(R.pages.failed));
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
if (has7) {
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

// ---- the tags, and the looks
console.log('tags and looks');
const tg = R.links.tags;
if (THE50) ok(tg.links === 97810 && tg.linked === 26104 && tg.median === 5 && tg.items === 29610, 'the tag links as the main conversation\'s run: 97,810 over 26,104 entries, median 5', JSON.stringify([tg.links, tg.linked, tg.median, tg.items]));
ok(['shape', 'users', 'lonely'].every(k => tg.rules[k] && tg.rules[k].effect) && !tg.dropped, 'the three username rules measured, none applied');
const E = { keys: ['7', '8.jpg', 'img/13.jpg', 'x'], dim: 2, v: new Float32Array([1, 0, 0.9, 0.1, 0, 1, -1, 0]) };
for (let i = 0; i < 4; i++) { const a = E.v[2 * i], b = E.v[2 * i + 1], l = Math.hypot(a, b); E.v[2 * i] = a / l; E.v[2 * i + 1] = b / l; }
const NB = nearest(E, 1);
ok(NB.best[0][0][1] === 1 && NB.best[2][0][1] === 1 && NB.links.size === 3 && keyId('img/13.jpg') === 13 && keyId('8.jpg') === 8 && keyId('7') === 7, 'the looks reader: nearest by cosine, keys read as KYM ids', JSON.stringify(NB.best.map(b => b.map(x => x[1]))));

// ---- the counts on the 50 pages
const K = R.nodes.byKind, L = R.links.byKind;
say(`nodes ${R.nodes.total}: ${JSON.stringify(K)}; links ${R.links.total}: ${JSON.stringify(L)}`);
say(`mentions a page: median ${R.links.mention.perPageMedian}, most ${R.links.mention.perPageMost}; family ${R.links.family.pairs} pairs, ${R.links.family.new} new; ${R.pages.msPerPage} ms a page`);
if (THE50) {
  ok(R.links.mention.perPageMedian === 10 && R.links.mention.rows === 578, 'mentions: 578, median 10 a page', JSON.stringify(R.links.mention));
  ok(L.series === 35 && R.links.family.pairs === 448 && R.links.family.new === 428 && L.origin === 43, 'series 35, family 448 pairs of which 428 new, origin 43', JSON.stringify([L.series, R.links.family, L.origin]));
  ok(K.type === 20 && K.origin === 12 && K.site === 640 && K.meme === 22156, 'nodes: 20 types, 12 origin hubs, 640 sites, 22,156 memes', JSON.stringify(K));
}
console.log(`${checks - fails} of ${checks} checks ${fails ? 'passed, ' + fails + ' FAILED' : 'passed'}`);
process.exit(fails ? 1 : 0);
