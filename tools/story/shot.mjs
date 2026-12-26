// Pictures of a built story in the app's own page, at story seconds, and one contact sheet of them.
//   node tools/story/shot.mjs <key> [--at 30,95] [--headset | --ar] [--out <dir>]
//   node tools/story/shot.mjs <key> --explore <set> [--ctl key=value,key=value] ...
// Prints each picture's draws and triangles and what the page said was wrong; exits 1 on a page error. README.md tells the rest.
import path from 'node:path';
import { tool, fill, momentsOf, seconds, middles, outOf, shown, sizeOf, told, secs, fail } from './lib.mjs';
import { start } from './page.mjs';

const { S, V } = tool({ name: 'shot',
  usage: ['node tools/story/shot.mjs <key> [--at 30,95] [--headset | --ar] [--out <dir>]', 'node tools/story/shot.mjs <key> --explore <set> [--ctl key=value,key=value] ...'],
  about: 'Pictures of the built story (build it first) and a contact sheet, sheet.jpg.',
  flags: {
    at: { type: 'string', value: '<s,s>', help: 'story seconds (the timeline\'s, not the recording\'s); a:b:n for n of them evenly from a to b (none: the story\'s own, else each chapter\'s middle)' },
    headset: { type: 'boolean', help: 'as an eye at the headset\'s seat sees it, in the dark, with the panel and the labels where they hang (estimate: no headset)' },
    ar: { type: 'boolean', help: 'the same over a drawn room (passthrough)' },
    six: { type: 'boolean', help: 'with --headset or --ar: each moment ahead, to the left, right, behind, up and down' },
    look: { type: 'number', value: '<deg>', default: 0, help: 'with --headset or --ar: the eye turned so far to the left' },
    tilt: { type: 'number', value: '<deg>', default: 0, help: 'and so far up' },
    fov: { type: 'number', over: 0, value: '<deg>', default: 84, help: 'and how much it takes in from top to bottom (84)' },
    bare: { type: 'boolean', help: 'no panel, bars or labels, the view centred' },
    lens: { type: 'number', value: '<0..3>', default: 3, help: 'the page\'s lens (3; 0: without it)' },
    explore: { type: 'string', value: '<set>', help: 'explore mode\'s scene instead' },
    ctl: { type: 'string', value: '<k=v,k=v>', multiple: true, help: 'its controls and the story\'s own sliders and switches (way=<a stop>); a wrong one is told what there is; again for another picture' },
    turn: { type: 'number', value: '<deg>', default: 0, help: 'round its view' }, tab: { type: 'string', value: '<tab>', help: 'the panel\'s tab in explore mode' },
    size: { type: 'string', value: '<WxH>', help: 'the picture (1280x720)' }, scale: { type: 'number', over: 0, value: '<n>', default: 1, help: 'the device\'s pixels a CSS pixel' },
    cols: { type: 'number', least: 1, value: '<n>', help: 'the sheet\'s columns' }, type: { type: 'string', value: 'png|jpg', default: 'png', help: 'the single pictures\' kind' },
    jobs: { type: 'number', least: 1, value: '<n>', help: 'pages side by side (each opens the story once: 2 from 12 pictures on)' },
    out: { type: 'string', value: '<dir>', help: 'where (packages/<key>/src/shots/shot, which git ignores)' },
  } });
const [w, h] = sizeOf(V.size, '1280x720'), headset = V.ar ? 'ar' : V.headset ? 'vr' : '', t0 = Date.now(), out = outOf(S, V, 'shot'), errors = new Set(), ext = V.type === 'jpg' ? 'jpg' : 'png';
if (V.at !== undefined) seconds(V.at);   // (a wrong one is said before a browser is opened)
if (V.six && !headset) fail('--six goes with --headset or --ar');
const app = await start(), opts = { w, h, bare: V.bare, lens: V.lens, scale: V.scale, headset, look: V.look, tilt: V.tilt, fov: V.fov }, first = await app.page(S.key, opts);
const quit = async code => { await app.end(); if (errors.size) console.log('THE PAGE SAID\n' + [...errors].join('\n').slice(0, 5000)); process.exit(errors.size ? 1 : code); };
if (first.dead) { for (const e of first.errors) errors.add(e); await quit(1); }
if (!S.chapters.length && !V.explore && V.at === undefined && !S.decl.at) fill(S, await first.facts());
if (V.explore) { const L = await first.scenes(); if (!L.includes(V.explore)) { console.log(`${S.key} has no scene ${V.explore}: ${L.join(' ')}`); await quit(2); } }
const SIX = [[0, 0, 'ahead'], [90, 0, 'left'], [-90, 0, 'right'], [180, 0, 'behind'], [0, 60, 'up'], [0, -60, 'down']], r2 = x => Math.round(x * 100) / 100, chap = s => (S.chapters.find(c => s >= c.a && s < c.b) || {}).key || '';
const ctls = V.ctl.map(c => Object.fromEntries(c.split(',').map(x => x.split('=')))), list = V.explore ? (ctls.length ? ctls : [{}]).map(c => ({ ctl: c, label: `${V.explore} ${Object.entries(c).map(x => x.join('=')).join(' ')}`.trim(), name: `${V.explore}-${Object.values(c).join('-') || 'default'}` }))
  : momentsOf(S, V.at).map(s => ({ s, label: `${r2(s)} s ${chap(s)}`.trim(), name: `t${s.toFixed(2).padStart(6, '0')}` })).flatMap(L => (V.six ? SIX.map(([l, t, n]) => ({ ...L, way: [l, t], label: `${L.label} ${n}`, name: `${L.name}-${n}` })) : [L]));
const jobs = Math.max(1, Math.min(4, V.jobs || (list.length >= 12 ? 2 : 1), list.length)), done = told('picture', list.length), res = []; let next = 0;
await Promise.all(Array.from({ length: jobs }, async (_, j) => {
  const pg = j ? await app.page(S.key, opts) : first;
  while (!pg.dead) {
    const i = next++; if (i >= list.length) break; const L = list[i];
    try { if (L.way) await pg.turn(...L.way); L.st = V.explore ? await pg.explore(V.explore, L.ctl, V.turn, V.tab) : await pg.at(L.s); } catch (e) { errors.add(`${L.label}: ${String(e.message).split('\n')[0].replace(/^page\.evaluate: (Error: )?/, '')}`); continue; }
    L.file = path.join(out, `${L.name}.${ext}`); await pg.p.screenshot(ext === 'jpg' ? { path: L.file, type: 'jpeg', quality: 90 } : { path: L.file }); res[i] = L; done();
  }
  for (const e of pg.errors) errors.add(e);
}));
const got = res.filter(Boolean), cols = V.cols || (V.six ? 6 : got.length <= 4 ? 2 : got.length <= 9 ? 3 : 4);
for (const L of got) console.log(`${L.label.padEnd(20)} ${L.st.calls} draws, ${Math.round(L.st.tris / 1000)}k triangles${L.st.lens || headset ? '' : ' (no lens)'}  ${shown(L.file)}`);
if (got.length) console.log(`${shown(await app.sheet(got, path.join(out, 'sheet.jpg'), Math.min(cols, got.length), Math.min(w, cols > 3 ? 480 : 640)))}: ${got.length} picture${got.length > 1 ? 's' : ''} in ${secs(t0)}`);
await quit(0);
