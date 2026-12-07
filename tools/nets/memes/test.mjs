// node tools/nets/memes/test.mjs <sample folder>
// The meme set's tool on the sample (tools/nets/SPEC.md, "The meme set"): a folder outside the repository holding the
// scraper's list (nodesALL.json), raw pages (html/<KYM id>.html) and optionally pictures (img/). Without the folder it says
// so and passes (no data is in the repository). Nothing is written: the broken pages and the ZIP are made in memory.
// Checks: the links read from the pages (the site's boxes never counted, the family kept apart, Rickroll's series and
// origin, an anchor inside another, KYM's list pages), a page that fails reported and the rest read, a page cut short
// said, a second page of one entry left out, a ZIP read like a folder, the tables as NETK reads them, mutual mentions,
// origins in any script, the type rule, the tag links against the main conversation's run, picture names, the --out guard,
// the looks reader; on the 50 pages of 7 December 2026 the counts. (No account's name is written here: the sample's own.)
// Nothing is written into the repository: a small embeddings file and a link go into a folder of the system's temporary
// folder, and those two are taken away again at the end.
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { NETC } from '../netc.mjs';
import { NETK } from '../netk.mjs';
import { parsePage, normLink } from './page.mjs';
import { build, openSource, typeForms, picOf, insideRepo, writeOut, slugify, TAG_SEP } from './build.mjs';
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
    ok(row[11] === L7[0].cat.join(', ') && L7[0].cat.length > 0 && BN.report.pages.warn["no Type: on the page (the list's types kept)"] === 1 && !BN.report.diff.type, 'a page without its Type line keeps the list\'s types, with a warning', JSON.stringify([row[11], BN.report.pages.warn]));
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
  ok(rr[12].split(TAG_SEP).join('\n') === r7.tags.join('\n'), 'the tags column splits back into the page\'s tags', JSON.stringify(rr[12]));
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
  ok(nodeRow('sites/knowyourmeme')[1] === 'Know Your Meme' && nodeRow('cultures/japan--2')[1] === 'Japan' && nodeRow('subcultures/trolling')[1] === 'Trolling', 'a hub named by a link only: its name as the links write it (Know Your Meme), KYM\'s --2 dropped (Japan), the address in words where no link writes it as a name', JSON.stringify([nodeRow('sites/knowyourmeme')[1], nodeRow('cultures/japan--2')[1], nodeRow('subcultures/trolling')[1]]));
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

// ---- the counts on the 50 pages
const K = R.nodes.byKind, L = R.links.byKind;
say(`nodes ${R.nodes.total}: ${JSON.stringify(K)}; links ${R.links.total}: ${JSON.stringify(L)}`);
say(`mentions a page: median ${R.links.mention.perPageMedian}, most ${R.links.mention.perPageMost}; family ${R.links.family.pairs} pairs, ${R.links.family.new} new; ${R.pages.msPerPage} ms a page`);
if (THE50) {
  ok(R.links.mention.perPageMedian === 10 && R.links.mention.rows === 590, 'mentions: 590, median 10 a page', JSON.stringify(R.links.mention));
  ok(L.series === 35 && R.links.family.pairs === 448 && R.links.family.new === 428 && L.origin === 43, 'series 35, family 448 pairs of which 428 new, origin 43', JSON.stringify([L.series, R.links.family, L.origin]));
  ok(K.type === 20 && K.origin === 12 && K.site === 640 && K.meme === 22158 && R.nodes.total === 29684, 'nodes: 29,684: 20 types, 12 origin hubs, 640 sites, 22,158 memes', JSON.stringify(K));
}
// (the two temporary files taken away: the link itself, never what it points to, then the empty folder)
for (const f of [ef, fsLink]) { try { fs.unlinkSync(f); } catch (e) { /* not made */ } }
try { fs.rmdirSync(scratch); } catch (e) { say(`(${scratch} left: ${e.code})`); }
console.log(`${checks - fails} of ${checks} checks ${fails ? 'passed, ' + fails + ' FAILED' : 'passed'}`);
process.exit(fails ? 1 : 0);
