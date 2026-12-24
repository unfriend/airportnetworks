// Pictures of the BUILT story in the app's own page, at story seconds (build it first: src/build.mjs, tools/packages/scan.mjs).
// usage: node packages/ovary3d/src/shot.mjs "10,22.5,60" --out <dir> [options]
//        node packages/ovary3d/src/shot.mjs --explore <set> [--ctl key=value,key=value] ... --out <dir>
//   "10,22.5,60"      story seconds (the timeline's, not the recording's); a:b:n for n of them evenly from a to b
//   --size 1280x720   --scale 2 (the device's pixels a CSS pixel)   --lens 0..3 (3; 0: as a headset sees it, without the page's lens)
//   --no-ui           no panel, bars or labels, the view centred
//   --sheet <n>       also one sheet, n across (sheet.jpg; --name changes it); --only-sheet leaves the single pictures in a temporary folder
//   --explore <set>   explore mode's scene instead; --ctl again for another picture; --turn <deg> round the view; --tab years|month|page
//   --seat | --ar     as an eye at the headset's seat sees it, in the dark or over a drawn room, with the panel where it hangs and the small labels (--no-ui: without them; no lens); --look <deg> turned that far to the left; --tilt <deg> up; --fov 84
//   --six             (with --seat or --ar) each moment ahead, to the left, right, behind, up and down
//   --jobs 2          pages side by side (each loads the story once: worth it from about 12 pictures)
// Prints each picture's draws and triangles and what the page said was wrong; exits 1 on a page error.
import fs from 'fs';
import path from 'path';
import os from 'os';
import { start, args } from './pages.mjs';
const { opt, flag, rest } = args, out = opt('--out'), [w, h] = opt('--size', '1280x720').split('x').map(Number), noUi = flag('--no-ui'), cols = +opt('--sheet', 0), only = flag('--only-sheet'), name = opt('--name', 'sheet'), jobs = Math.max(1, Math.min(4, +opt('--jobs', 1)));
const seat = flag('--ar') ? 'ar' : flag('--seat') ? 'vr' : '', six = flag('--six'), look = +opt('--look', 0), tilt = +opt('--tilt', 0), fov = +opt('--fov', 84), lens = +opt('--lens', 3), scale = +opt('--scale', 1), set = opt('--explore'), turn = +opt('--turn', 0), tab = opt('--tab', ''), ctls = []; for (let c; (c = opt('--ctl')) !== null;) ctls.push(Object.fromEntries(c.split(',').map(x => x.split('='))));
const list = set ? (ctls.length ? ctls : [{}]).map(c => ({ ctl: c, label: `${set} ${Object.entries(c).map(x => x.join('=')).join(' ')}` })) : (rest[0] || '').split(',').filter(Boolean).flatMap(x => { const [a, b, n] = x.split(':').map(Number); return n ? Array.from({ length: n }, (_, i) => a + (b - a) * i / Math.max(1, n - 1)) : [a]; }).map(s => ({ s, label: `${Math.round(s * 100) / 100} s` })).flatMap(L => (six ? [[0, 0, 'ahead'], [90, 0, 'left'], [-90, 0, 'right'], [180, 0, 'behind'], [0, 60, 'up'], [0, -60, 'down']].map(([l, t, n]) => ({ ...L, way: [l, t], label: `${L.label} ${n}` })) : [L]));
if (!out || !list.length || list.some(l => l.s !== undefined && !Number.isFinite(l.s))) { console.log('usage: node packages/ovary3d/src/shot.mjs "10,22.5,60" --out <dir> [--size 1280x720] [--sheet 4] [--no-ui] [--explore <set> --ctl key=value,...] [--turn <deg>] [--lens 0] [--jobs 2]'); process.exit(1); }
fs.mkdirSync(out, { recursive: true });
// (the single pictures of a sheet: small ones, in one folder a sheet's name, written over by the next run)
const dir = only ? path.join(process.env.OVARY3D_OUT || os.tmpdir(), 'ovary3d-shots', name) : out, ext = only ? 'jpg' : opt('--type', 'png'), app = (fs.mkdirSync(dir, { recursive: true }), await start()), errors = new Set(), t0 = Date.now(), res = []; let next = 0;
await Promise.all(Array.from({ length: Math.min(jobs, list.length) }, async () => {
  const pg = await app.page({ w, h, noUi, lens, scale, seat, look, tilt, fov });
  while (!pg.dead) {
    const i = next++; if (i >= list.length) break; const L = list[i];
    if (L.way) await pg.turn(...L.way);
    try { L.st = set ? await pg.explore(set, L.ctl, turn, tab) : await pg.at(L.s); } catch (e) { errors.add(`${L.label}: ${e.message}`); continue; }
    L.file = path.join(dir, set ? `${set}-${Object.values(L.ctl).join('-') || 'default'}.${ext}` : `t${L.s.toFixed(2).padStart(6, '0')}${L.way ? '-' + L.label.split(' ').pop() : ''}.${ext}`); await pg.p.screenshot(ext === 'jpg' ? { path: L.file, type: 'jpeg', quality: 90 } : { path: L.file }); res[i] = L;
  }
  for (const e of pg.errors) errors.add(e);
}));
const got = res.filter(Boolean); for (const L of got) console.log(`${L.label}  ${L.st.calls} draws, ${Math.round(L.st.tris / 1000)}k triangles${L.st.lens ? '' : ' (no lens)'}  ${only ? '' : L.file}`);
if (cols && got.length) console.log(await app.sheet(got, path.join(out, name + '.jpg'), cols, Math.min(w, cols > 3 ? 480 : 640)));
await app.end();
console.log(`${got.length} pictures in ${((Date.now() - t0) / 1000).toFixed(0)} s`);
if (errors.size) { console.log('PAGE ERRORS\n' + [...errors].join('\n').slice(0, 5000)); process.exit(1); }
process.exit(0);
