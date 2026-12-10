// starter-zoom's own test (tools/packages/AUTHORING.md, section 10, "Your own tests"): its data, sets/data.js, read in Node as
// the story reads it, and the numbers it quotes (STARTER_ZOOM_DATA.facts, FACTS in the text). Add a check for each number the
// story quotes, computed again here from the data. Exits 1 on a failure; the last line sums it up.
// usage: node packages/starter-zoom/src/test-data.mjs [--root <the app's folder>]
import fs from 'fs';
import path from 'path';
import vm from 'vm';
import { fileURLToPath, pathToFileURL } from 'url';
const here = path.dirname(fileURLToPath(import.meta.url));
// (the app's folder, which holds tools/engine/zoomk.mjs: --root <dir>, else the first folder up from here or from where the
// command runs)
const ri = process.argv.indexOf('--root'), up = d => { for (let p = path.resolve(d); ; p = path.dirname(p)) { if (fs.existsSync(path.join(p, 'tools', 'engine', 'zoomk.mjs'))) return p; if (path.dirname(p) === p) return null; } };
const app = ri >= 0 ? path.resolve(process.argv[ri + 1] || '.') : up(here) || up(process.cwd());
if (!app || !fs.existsSync(path.join(app, 'tools', 'engine', 'zoomk.mjs'))) { console.log('FAIL no tools/engine/zoomk.mjs found: run it from the folder of the app, or give that folder with --root <dir>'); process.exit(1); }
let bad = 0, n = 0;
const ok = (c, m, more) => { n++; if (c) console.log('ok   ' + m); else { bad++; console.log('FAIL ' + m + (more !== undefined ? ': ' + more : '')); } };
// (the data file as the story has it: its Node export line finds no module here, so the constant is read back by name)
const ctx = vm.createContext({});
vm.runInContext(fs.readFileSync(path.join(here, 'sets', 'data.js'), 'utf8') + '\nthis.D = STARTER_ZOOM_DATA;', ctx, { filename: 'sets/data.js' });
const D = ctx.D;
ok(D && D.facts && typeof D.facts === 'object', 'the data has its facts (FACTS in the story)');
for (const [k, v] of Object.entries((D && D.facts) || {})) ok(typeof v !== 'number' || Number.isFinite(v), `facts.${k} is a finite number where it is a number`, v);
// the zoom's levels as the story chains them (tools/engine/zoomk.mjs: ZOOMK's text run here; sets/zoom.js read with the
// data), each level's own lines read as its part reads them (the organs BODYK's, the cell's proteins CELLK's, the crowd's
// PROTK's, packed from the structure files as the story packs it), and the timeline's zoom: in range and at a scale's pace
const E = n => pathToFileURL(path.join(app, 'tools', 'engine', n)).href;
const { ZOOMK } = await import(E('zoomk.mjs')), { BODYK } = await import(E('bodyk.mjs')), { CELLK } = await import(E('cellk.mjs')), { PROTK, protMade } = await import(E('protk.mjs'));
const zc = vm.createContext({ SETS: {}, globeOptions: o => o });
vm.runInContext(fs.readFileSync(path.join(here, 'sets', 'data.js'), 'utf8') + '\n' + fs.readFileSync(path.join(here, 'sets', 'zoom.js'), 'utf8') + '\nthis.Z = ZOOM;', zc, { filename: 'sets/zoom.js' });
const Z = zc.Z;
ok(Z && Array.isArray(Z.levels) && Z.levels.length >= 2, `sets/zoom.js's ZOOM has its levels (${Z && Z.levels ? Z.levels.length : 0})`);
let O = [], C = [], P = [];
try { O = BODYK.parse(D.organs); ok(O.length > 0, `the organs read as the body reads them (BODYK.parse): ${O.length}`); } catch (e) { ok(false, 'the organs read as the body reads them (BODYK.parse)', e.message); }
ok(D.facts.organs === O.length, 'facts.organs is the number of organs', D.facts.organs);
const io = O[D.facts.intoIx];
ok(!!io && io.key === D.into && io.name.toLowerCase() === D.facts.intoName, 'facts.intoIx and intoName: the organ the zoom goes into (into), by number and name', D.facts.intoName);
try { C = CELLK.parse(D.cell); ok(C.length > 0, `the cell's proteins read as the cell reads them (CELLK.parse): ${C.length}`); } catch (e) { ok(false, 'the cell\'s proteins read as the cell reads them (CELLK.parse)', e.message); }
ok(D.facts.cellProteins === C.length, 'facts.cellProteins is the number of the cell\'s proteins', D.facts.cellProteins);
const per = +((/\bper: (\d+)/.exec(fs.readFileSync(path.join(here, 'sets', 'zoom.js'), 'utf8')) || [])[1] || 6), CL = CELLK.layout(CELLK.model(), C, { per });
ok(CL.n <= 10000, `the cell's balls (${CL.n}: ${per} a protein in each of its places) within DRAW.spheres80, 10,000`, CL.n);
try { P = PROTK.parse(D.proteins); ok(P.length > 0, `the crowd's proteins read as the proteins read them (PROTK.parse): ${P.length}`); } catch (e) { ok(false, 'the crowd\'s proteins read as the proteins read them (PROTK.parse)', e.message); }
ok(D.facts.proteins === P.length, 'facts.proteins is the number of the crowd\'s proteins', D.facts.proteins);
ok(!!P[0] && P[0].name.toLowerCase() === D.facts.hero, 'facts.hero: the protein the zoom ends on, the first', D.facts.hero);
const MD = path.join(here, '..', 'models');
let idx = [];
try { idx = JSON.parse(fs.readFileSync(path.join(MD, 'index.json'), 'utf8')).models; } catch (e) { ok(false, 'models/index.json read', e.message); }
for (const p of P) {
  const m = idx.find(x => x.name === p.key);
  ok(!!m && fs.existsSync(path.join(MD, m.file)) && m.credit === p.credit, `${p.key}: its structure file models/${p.key}.mol is there, listed in models/index.json with the credit the line gives`);
}
const M = protMade(MD, { proteins: D.proteins, crowd: D.crowd });
ok(M.A.n === D.facts.molecules, `the crowd: every molecule it wants fits (${M.A.n} of ${D.facts.molecules})`, M.A.n);
ok(D.facts.sideNm === D.crowd.side / 10, 'facts.sideNm is the cube\'s side in nanometres', D.facts.sideNm);
// (the levels as zoomSet hands them to ZOOMK.chain: each its set's key, the one its make names; an anchor's name read where
// the body puts it, BODYK's points and its organs; a globe's radius GLOBE.r, 1)
const keyOf = (d, i) => (/'([a-z][a-z0-9]*)'\s*\)\s*$/.exec(String(d.make)) || [])[1] || 'level' + i;
const anc = (d, a) => (/bodySet/.test(String(d.make)) ? BODYK.ANCHORS[a] || (O.find(o => o.key === a) || {}).at : null);
// (a unit given as a function of the level's made set, as the one protein's: its hero's radius read off its file here, the
// hero one of the data's proteins, as the template's MOL takes them)
const madeAs = { protv: { info: i => { const m = P[i] && M.models[P[i].key]; return m && m.head ? { radius: m.head.radius, size: m.head.size } : null; } } };
const spec = (Z.levels || []).map((d, i) => {
  const o = Object.assign({}, d, { key: keyOf(d, i) });
  if (typeof d.unit === 'function') { try { o.unit = d.unit(madeAs); } catch (e) { o.unit = NaN; } ok(o.unit > 0, `${o.key}: its unit, a function of its made set, worked out here (${o.unit} m)`); }
  if (d.globe) o.globe = { r: 1 };
  if (i && typeof d.at === 'string') { o.at = anc(Z.levels[i - 1], d.at); ok(!!o.at, `${o.key}: at ${d.at}, an anchor of the level before, read here (the body's points and organs)`); }
  if (typeof d.focus === 'string') o.focus = [0, 0, 0];
  return o;
});
const F = ZOOMK.chain(spec, Z);
ok(!F.err.length, `the levels chain (ZOOMK.chain): ${spec.map(o => o.key + ' ' + ZOOMK.words(o.size)).join(', ')}`, F.err.join('; '));
let most = 0;
if (!F.err.length) for (let z = F.zMax; z >= F.zMin; z -= 0.01) for (const xr of [false, true]) { ZOOMK.weights(z, xr, F); most = Math.max(most, F.w.filter(w => w > 0).length); }
ok(most <= 2, 'at most two levels drawn at any view, on a page and in a headset (ZOOMK.weights)', most);
const TL = JSON.parse(fs.readFileSync(path.join(here, 'timeline.json'), 'utf8')), zs = (TL.ev || []).filter(e => e.on === 'zoom_z');
const inR = v => typeof v !== 'number' || (v >= F.zMin - 1e-9 && v <= F.zMax + 1e-9);
ok(inR(TL.start && TL.start.zoom_z) && zs.every(e => inR(e.from) && inR(e.to) && inR(e.v)), `the timeline's zoom_z within the zoom's range, ${F.zMin.toFixed(2)} to ${F.zMax.toFixed(2)}`);
const fast = ZOOMK.pace(TL.ev, 'zoom_z');
ok(!fast.length, `the timeline's zoom at most ${ZOOMK.RATE.max} decades a second at a ramp's peak (ZOOMK.pace; the build warns too)`, JSON.stringify(fast));
// (the one protein's level: its size, the view's there, a number in sets/zoom.js since the slider's ends are read before any
// set is made, as large as the first protein's longest side read off its structure file, which the words quote)
const lz = (Z.levels || [])[(Z.levels || []).length - 1], hs = madeAs.protv.info(0);
if (lz && typeof lz.unit === 'function' && hs) {
  const long = 1e-10 * Math.max(hs.size[0], hs.size[1], hs.size[2]);
  ok(Math.abs(lz.size / long - 1) < 0.15, `the last level's size, ${ZOOMK.words(lz.size)}, the first protein's longest side read off its file (${ZOOMK.words(long)}): give it that`, lz.size);
}
// (the labels' words name the data's place, organ and first protein: a timeline label's {lbl.*} takes no values, so they
// change with the data, by hand)
const TJ = JSON.parse(fs.readFileSync(path.join(here, 'text.json'), 'utf8')), L0 = (TJ.langs || ['en'])[0], TX = TJ.strings || {};
for (const [k, w] of [['lbl.place', D.place.name], ['lbl.into', D.facts.intoName], ['lbl.hero', D.facts.hero]])
  if (TX[k]) ok(String(TX[k][L0] || '').toLowerCase().includes(String(w).toLowerCase()), `text.json's ${k} names the data's ${w} (change the label's words with the data)`, TX[k][L0]);
console.log(bad ? `${n - bad} of ${n} checks passed, ${bad} FAILED` : `${n} of ${n} checks passed`);
process.exit(bad ? 1 : 0);
