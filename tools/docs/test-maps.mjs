// The test of tools/docs/maps.mjs --check (the maps' lint and facts): node tools/docs/test-maps.mjs
// It writes a small pretend repository into a folder of the system's temporary folder (os.tmpdir(); tools/test-own.mjs
// gives each test its own and removes a passed test's; run alone, the folder stays): a kit, one made-up map, a facts file and the files its probes
// read. It runs --check on the clean tree (it must pass), then breaks one thing at a time and expects --check to refuse
// it, naming what broke. No browser. Exit 1 on a failure.
import fs from 'fs';
import os from 'os';
import path from 'path';
import crypto from 'crypto';
import zlib from 'zlib';
import { spawnSync } from 'child_process';
import { fileURLToPath } from 'url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const TOOL = path.join(HERE, 'maps.mjs');
let fails = 0, n = 0;
const ok = (c, what, out) => { n++; if (!c) { fails++; console.log('FAIL ' + what + (out ? '\n' + out : '')); } };
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'test-maps-'));
const W = (f, t) => { fs.mkdirSync(path.dirname(path.join(dir, f)), { recursive: true }); fs.writeFileSync(path.join(dir, f), t); };
const run = () => spawnSync(process.execPath, [TOOL, '--root', dir, '--check'], { encoding: 'utf8' });

const KIT = 'svg.map { display: block; }\nsvg.map .bg { fill: #000; } svg.map .panel { fill: #111; } svg.map .chip { fill: #222; }\n'
  + 'svg.map .chip.closed { stroke: #0ff; } svg.map .h, svg.map .tag, svg.map .t, svg.map .mono { fill: #fff; } svg.map .arrow { stroke: #fff; } svg.map .ah { fill: #fff; }\n';
const MAP = `<svg class="map" viewBox="0 0 1280 800" role="img" aria-label="A made-up map.">
  <defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse"><path class="ah" d="M0 0 L10 5 L0 10 z"/></marker></defs>
  <rect class="bg" x="0" y="0" width="1280" height="800"/>
  <text class="h" x="40" y="62">A made-up map</text>
  <text class="tag" x="1240" y="62" text-anchor="end">drawn at v1 · 1 Jan 2026</text>
  <rect class="panel" x="40" y="120" width="300" height="200" rx="10"/>
  <text class="t" x="58" y="178">3 widgets, a file each</text>
  <rect class="chip closed" x="58" y="200" width="200" height="36" rx="6"/>
  <text class="t" x="70" y="223">Alpha</text>
  <text class="mono" x="58" y="300">widgets/</text>
  <line class="arrow" x1="340" y1="220" x2="500" y2="220" marker-end="url(#ah)"/>
</svg>
`;
const FACTS = { facts: [
  { map: 'one', says: '3 widgets, a file each', value: 3, probe: { count: 'widgets', match: '\\.js$' } },
  { map: 'one', says: 'Alpha', value: 1, probe: { read: 'widgets/list.json', re: '"closed": \\[([^\\]]*)\\]', get: 'items', items: '"[^"]+"' }, names: ['Alpha'], chip: 'closed' },
  { map: 'one', says: 'widgets/', value: true, probe: { exists: 'widgets', dir: true } },
], allow: [] };
// a picture as --render stamps it: a png's signature, the tEXt chunk "maps-source" (the sha256 of the svg and kit.css), IEND
const chunk = (type, data) => { const t = Buffer.from(type, 'latin1'), l = Buffer.alloc(4), c = Buffer.alloc(4); l.writeUInt32BE(data.length); c.writeUInt32BE(zlib.crc32(Buffer.concat([t, data])) >>> 0); return Buffer.concat([l, t, data, c]); };
const png = (svg, kit) => Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
  chunk('tEXt', Buffer.from('maps-source\0sha256:' + crypto.createHash('sha256').update(svg + '\n' + kit).digest('hex'), 'latin1')), chunk('IEND', Buffer.alloc(0))]);
const clean = () => {
  W('docs/maps/kit.css', KIT); W('docs/maps/one.svg', MAP); W('docs/maps/facts.json', JSON.stringify(FACTS, null, 1)); W('docs/maps/one.png', png(MAP, KIT));
  for (const f of ['a', 'b', 'c']) W(`widgets/${f}.js`, '');
  W('widgets/list.json', '{ "closed": ["alpha"] }');
};
const refuses = (what, change, want) => {
  clean(); change(); const r = run(), out = r.stdout + r.stderr;
  ok(r.status === 1 && want.test(out), `--check should refuse ${what} (${want})`, out);
};

clean();
{ const r = run(); ok(r.status === 0 && /1 maps clean; 3 facts current/.test(r.stdout), 'the clean tree passes', r.stdout + r.stderr); }
refuses('a class the kit lacks', () => W('docs/maps/one.svg', MAP.replace('class="t" x="58" y="178"', 'class="t big" x="58" y="178"')), /uses the class "big", which kit\.css does not define/);
refuses('a colour written by hand', () => W('docs/maps/one.svg', MAP.replace('<rect class="bg"', '<rect fill="#ff0000" class="bg"')), /fill="#ff0000" written by hand/);
refuses('a font size written by hand', () => W('docs/maps/one.svg', MAP.replace('<text class="h"', '<text font-size="30" class="h"')), /font-size="30" written by hand/);
refuses('a transform', () => W('docs/maps/one.svg', MAP.replace('<rect class="panel"', '<rect transform="rotate(5)" class="panel"')), /transform attribute/);
refuses('a <style> in the map', () => W('docs/maps/one.svg', MAP.replace('<defs>', '<style>.t{}</style><defs>')), /has a <style>/);
refuses('an id that is not the kit\'s', () => W('docs/maps/one.svg', MAP.replace('id="ah"', 'id="arrowhead"').replace('url(#ah)', 'url(#arrowhead)')), /id="arrowhead"/);
refuses('a wrong viewBox', () => W('docs/maps/one.svg', MAP.replace('0 0 1280 800', '0 0 1200 800')), /viewBox is "0 0 1200 800"/);
refuses('a number with no fact', () => W('docs/maps/one.svg', MAP.replace('<text class="mono"', '<text class="t" x="58" y="260">7 more</text>\n  <text class="mono"')), /"7" in "7 more" is covered by no fact/);
refuses('a file name with no fact', () => W('docs/maps/one.svg', MAP.replace('<text class="mono"', '<text class="t" x="58" y="260">see main.js</text>\n  <text class="mono"')), /"main\.js" in "see main\.js" is covered by no fact/);
refuses('a probe whose value differs', () => W('widgets/list.json', '{ "closed": ["alpha", "beta"] }'), /one: "Alpha" says 1; today 2 \(probe: items of /);
refuses('words no longer on the map', () => W('docs/maps/one.svg', MAP.replace('3 widgets, a file each', '3 widgets, one file each')), /"3 widgets, a file each" is not on the map/);
refuses('a named text outside its chip class', () => W('docs/maps/one.svg', MAP.replace('chip closed', 'chip')), /"Alpha" should sit in a chip marked closed/);
refuses('a <use>', () => W('docs/maps/one.svg', MAP.replace('<text class="mono"', '<use x="1"/>\n  <text class="mono"')), /has a <use>/);
refuses('an href', () => W('docs/maps/one.svg', MAP.replace('<line class="arrow"', '<line href="x.svg" class="arrow"')), /has a href attribute/);
refuses('a number in the aria-label', () => W('docs/maps/one.svg', MAP.replace('A made-up map.', 'A made-up map of 3 widgets.')), /aria-label holds a number/);
refuses('an svg changed without a new picture', () => W('docs/maps/one.svg', MAP.replace('>Alpha<', '>Alpha <')), /one\.png was drawn from another svg or kit\.css/);
refuses('a picture with no stamp', () => W('docs/maps/one.png', Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])), /one\.png carries no stamp/);
refuses('a folder that became a file', () => { fs.renameSync(path.join(dir, 'widgets'), path.join(dir, 'widgets-old')); W('widgets', ''); for (const f of ['a', 'b', 'c']) W(`widgets-old/${f}.js`, ''); }, /"widgets\/" says true; today false \(probe: widgets is a folder\)/);
fs.renameSync(path.join(dir, 'widgets'), path.join(dir, 'widgets-file')); fs.renameSync(path.join(dir, 'widgets-old'), path.join(dir, 'widgets'));   // the folder back for what follows
// the allow-list covers a phrase, with its reason
clean(); { const m = MAP.replace('<text class="mono"', '<text class="t" x="58" y="260">a Quest 3</text>\n  <text class="mono"'); W('docs/maps/one.svg', m); W('docs/maps/one.png', png(m, KIT)); }
W('docs/maps/facts.json', JSON.stringify({ ...FACTS, allow: [{ map: 'one', words: 'Quest 3', why: 'a headset\'s name' }] }));
{ const r = run(); ok(r.status === 0, 'an allowed phrase passes', r.stdout + r.stderr); }

console.log(`${n - fails} of ${n} passed${fails ? ` (the pretend tree: ${dir})` : ''}`);
process.exit(fails ? 1 : 0);
