// All the way in 3 frame by frame: what a viewer sees from one frame to the next, measured, and the fall as a film. The
// picture tests of src/shot.mjs step through the zoom in decades; this draws consecutive frames at the headset's rate, carries
// each into the next by the known motion (src/film-page.js: the depth, the growth, the turn, the head) and looks at what is
// left: shimmer, pops, things that move strangely, flicker of the light. Software graphics, one eye: no headset's compositor,
// no lens distortion, no frame rate. Everything it writes goes to --out (default src/shots/film, git-ignored).
// usage (from anywhere): node packages/dive3/src/film.mjs <one of:>
//   --strip <moment> [--n 24]     consecutive frames: <out>/strip-<moment>-<view>.png (a sheet), -close.png (the worst place,
//                                 every frame x3) and .mp4 (four times slower), and their measures. <moment>: story seconds,
//                                 rec:<seconds of the recording> or z:<Z>
//   --scan <key|1..12|a,b|all>    a chapter's measures: short runs across every hand-over and change of level (found without
//                                 drawing; the worst dozen), long ones spread evenly, one of the ruler and ladder alone; a table by moment, the
//                                 worst as pictures (the frames before, at, after x3 | left over), <out>/scan-<..>.json.
//                                 About a minute a chapter; all: two browsers side by side. [--pics 3] [--runs 4]
//   --table <a.json,b.json>       the table again from such files, one for all
//   --test                        the measures on a scene of their own: still under a swaying head they must stay silent, eight
//                                 planted faults must each be found; the known motion against the story itself. Under a minute
//   --film <out.mp4> [--from s --to s, of the recording] [--size 640x360] [--fps 15|30|60] [--ss 1|1.5|2] [--lens 0..3] [--sound]
//                                 [--parts n [--part k]] [--for s]   the fall as a film, h264, straight into ffmpeg. --ss 2: each
//                                 frame the mean of four camera places inside the pixel (as drawn at twice the size); --sound:
//                                 the narration under it; --parts: that many pieces, kept in <out>.parts under the settings' and
//                                 the story's own fingerprint, so one that is there is not made again; --part k: only that one;
//                                 --for s: start no new piece after so many seconds (run it again until it says it is joined).
//                                 The preview: --size 640x360 --fps 15 --lens 0. The final: --size 1920x1080 --fps 60 --ss 2 --sound
//   --jumps <film.mp4>            a finished film's every frame looked through in seconds, no browser: 40 x 24 cells, those that step in
//                                 one frame by over 5 of 255 more than in the two frames before and after. It sees what the scans
//                                 leave out (the page's camera effects, moments between the runs); then --strip rec:<s> there
//   --time [the film's options]   how long such a film takes here: one frame a chapter, timed
//   --board <reference picture> <query>   the reference and our frame (the harness's query) side by side at equal size; --out
//                                 must lie outside the repository (a reference is for looking at only)
// all: [--view page|sur|ar] [--out <dir>] [--size WxH] [--bundle <file>] [--pkg <folder>]
//   page   the laptop's page, 960 x 600; its camera effects with --lens (3 in strips and films, 0 in scans: they hide little)
//   sur    around you in a headset, ar the same in AR: a window of one eye at its true pixels. The Quest 3's eye picture is 1680 x
//          1760 (docs/headset-runs.md), 760 pixels a unit of tangent, 13 a degree in the middle (read off the ruler, 0.576 m wide
//          at 1.2 m, in the headset's own pictures: 364 pixels); --ppd 25 draws it as fine as the display. --at x,y: where the
//          window's middle is, shares of the eye (.5,.5 the focus); --look fwd|up|down|back|level; --sway a seated head's movement
//   --rate 72                     frames a second of the viewer's clock (the story's runs 1.1 times slower)
import fs from 'fs';
import os from 'os';
import path from 'path';
import http from 'http';
import crypto from 'crypto';
import { spawn, execFileSync } from 'child_process';
import { harness, makeBundle, here, root, SCAN } from './pic.mjs';
const args = process.argv.slice(2), opt = (n, d = null) => { const i = args.indexOf(n); return i >= 0 ? args.splice(i, 2)[1] : d; }, flag = n => { const i = args.indexOf(n); if (i >= 0) args.splice(i, 1); return i >= 0; };
const strip = opt('--strip'), scan = opt('--scan'), table = opt('--table'), film = opt('--film'), test = flag('--test'), time = flag('--time'), board = opt('--board'), jumps = opt('--jumps');
const kind = opt('--view', 'page'), n = +opt('--n', 24), rate = +opt('--rate', 72), sway = flag('--sway'), look = opt('--look'), sizeArg = opt('--size'), lensArg = opt('--lens'), pics = +opt('--pics', 3), runs = +opt('--runs', 4), ppd = opt('--ppd'), atArg = opt('--at');
const out = path.resolve(opt('--out') || path.join(here, 'shots', 'film')), bundleArg = opt('--bundle'), pkg = opt('--pkg'), fps = +opt('--fps', film ? 15 : 60), ss = +opt('--ss', 1), from = +opt('--from', 0), to = +opt('--to', 255.75), sound = flag('--sound'), partsArg = opt('--parts'), partArg = opt('--part'), limit = +opt('--for', 1e9);
const t00 = Date.now(), eye = kind !== 'page', secs = () => ((Date.now() - t00) / 1000).toFixed(0), fail = m => { console.log(m); process.exit(1); };
if (!(strip || scan || table || film || test || time || board || jumps)) fail('usage: node packages/dive3/src/film.mjs --strip <moment> | --scan <chapter|all> | --test | --film <out.mp4> | --jumps <film.mp4> | --time | --board <picture> <query>\n(the head of this file says the rest)');
if (!['page', 'sur', 'ar'].includes(kind)) fail('--view page, sur or ar');
const [W, H] = (sizeArg || (film || time ? '640x360' : test ? '520x420' : eye ? (scan ? '720x640' : '640x480') : '960x600')).split('x').map(Number);
const view = { kind, w: W, h: H, ppt: ppd ? +ppd * 180 / Math.PI : 760, sway: sway && eye, lens: lensArg !== null ? +lensArg : scan || test ? 0 : 3, at: atArg ? atArg.split(',').map(Number) : scan && eye ? [.5, .41] : [.5, .5] };
if (sway && !eye) console.log('(--sway is a head\'s: the page has none, left out)');
const STEP = 1 / rate / 1.1, run1 = (cmd, a, o = {}) => execFileSync(cmd, a, { stdio: ['ignore', 'pipe', 'inherit'], maxBuffer: 1e9, ...o });
const DATA = path.join(pkg ? path.resolve(pkg) : path.join(here, '..'), 'data');

// ------------------------------------------------------------------------------------------------------ the table --
// which files say they are stand-ins: a fault of theirs goes with them
const STAND = new Set(); for (const f of fs.readdirSync(path.join(here, 'sets'))) if (/^\/\/ All the way in 3,[^\n]*a stand-in/.test(fs.readFileSync(path.join(here, 'sets', f), 'utf8'))) STAND.add(f.slice(0, -3));
const WHAT = { pop: 'a pop', edge: 'an edge steps, not smoothed', shimmer: 'shimmer', jump: 'its motion jumps', spark: 'lone pixels blink, a frame', still: 'stands still while the rest grows', light: 'the light flickers', tint: 'the colour flickers', speed: 'the zoom changes speed' };
const FLOORS = { pop: .02, edge: .02, shimmer: .047, jump: .35, spark: 1, still: .15, light: .004, tint: .004, speed: .0017 };   // (as film-page.js's FLOOR; how bad: times its floor; a lone pixel a frame weighs as one floor)
const bad = f => f.value / FLOORS[f.kind] * Math.min(3, 1 + Math.log10(Math.max(1, f.tiles)));
function print(R) {
  const all = R.flatMap(r => r.found.map(f => Object.assign({ view: r.view, chapter: r.chapter }, f))), G = new Map();
  for (const f of all) { const k = [f.kind, f.mesh || '?', f.view].join('|'); if (!G.has(k)) G.set(k, []); G.get(k).push(f); }
  const rows = [...G.values()].map(l => { l.sort((a, b) => bad(b) - bad(a)); return { f: l[0], n: l.length, ch: [...new Set(l.map(x => x.chapter))] }; }).sort((a, b) => bad(b.f) - bad(a.f));
  const own = f => { const l = (f.mesh || '?').replace(/^[-+<>~]/, '').split('.')[0]; return f.mesh === '?' || !f.mesh ? 'not named' : STAND.has(l) ? 'stand-ins (these go)' : 'the base, the person, the picnic, the DNA (these stay)'; };
  for (const g of ['the base, the person, the picnic, the DNA (these stay)', 'not named', 'stand-ins (these go)']) {
    const l = rows.filter(r => own(r.f) === g); if (!l.length) continue;
    console.log(`\n${g}: ${l.length}\n  ${'recording'.padEnd(10)}${'Z'.padEnd(9)}${'view'.padEnd(6)}${'bad'.padEnd(6)}${'what'.padEnd(36)}${'mesh'.padEnd(34)}size, place, how often`);
    for (const { f, n, ch } of l) console.log(`  ${(f.t * 1.1).toFixed(2).padEnd(10)}${f.Z.toFixed(3).padEnd(9)}${f.view.padEnd(6)}${bad(f).toFixed(1).padEnd(6)}${(WHAT[f.kind] + ' ' + (f.kind === 'shimmer' ? (100 * f.value).toFixed(0) + ' %' : f.value)).padEnd(36)}${(f.mesh || '?').padEnd(34)}${/light|tint|speed/.test(f.kind) ? 'the whole picture' : `${f.tiles} tiles about ${f.where}`}${f.share ? `, ${(1000 * f.share).toFixed(1)} per thousand of the view` : ''}; ${n} time${n > 1 ? 's' : ''}${ch.join('') ? ' in ' + ch.join(', ') : ''}${f.pic ? '  ' + f.pic : ''}`);
  }
  if (!rows.length) console.log('\nnothing over the floors');
}
// a film's one-frame steps: cells of a small picture [n frames of w x h, 3 bytes], each step against the two before and after it
function stepsOf(a, w, h) {
  const m = 3 * w * h, n = a.length / m | 0, st = (i, o) => Math.max(...[0, 1, 2].map(c => Math.abs(a[(i + 1) * m + o + c] - a[i * m + o + c]))), l = [];
  for (let i = 2; i < n - 3; i++) {
    let k = 0, sum = 0, x = 0, y = 0; for (let j = 0; j < w * h; j++) { const v = st(i, 3 * j); if (v <= 5) continue; const e = v - Math.max(st(i - 2, 3 * j), st(i - 1, 3 * j), st(i + 1, 3 * j), st(i + 2, 3 * j)); if (e > 5) { k++; sum += e; x += j % w; y += j / w | 0; } }
    if (k > 1) l.push({ i: i + 1, cells: k, by: sum / k, x: (x / k + .5) / w, y: (y / k + .5) / h });
  }
  return l.sort((p, q) => q.cells * q.by - p.cells * p.by);
}
if (jumps) {
  const r = run1('ffprobe', ['-v', 'error', '-select_streams', 'v', '-show_entries', 'stream=r_frame_rate', '-of', 'csv=p=0', jumps]).toString().split('/').map(Number), a = run1('ffmpeg', ['-v', 'error', '-i', jumps, '-vf', 'scale=40:24:flags=area', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-']), l = stepsOf(a, 40, 24);
  console.log(`${a.length / 2880} frames, ${l.length} with a step of their own${from ? ` (the film starts at ${from} s: --from)` : ''}, the largest first (under a dozen cells it is mostly an edge passing)`);
  for (const q of l.slice(0, 40)) console.log(`  ${(from + q.i * (r[1] || 1) / r[0]).toFixed(2).padEnd(9)}${String(q.cells).padStart(4)} of 960 cells, by ${q.by.toFixed(1)} of 255, about ${q.x.toFixed(2)}, ${q.y.toFixed(2)}`);
  process.exit(0);
}
if (table) { print(table.split(',').flatMap(f => JSON.parse(fs.readFileSync(f, 'utf8')).runs)); process.exit(0); }

// ------------------------------------------------------------------------------------------------------ the page --
const bundle = bundleArg ? path.resolve(bundleArg) : null;
let T = null;
async function start(q = 'z=7.3', o = {}) {
  if (!T) T = await harness({ w: W, h: H, bundle, pkg, out, stdio: 'ignore', ...o });
  if (!await T.open(`${q}&nofocus&noscale${eye ? `&sur${kind === 'ar' ? '&ar' : ''}` : ''}${look ? `&look=${look}` : ''}`)) { console.log(T.real().join('\n')); await T.end(1); }
  await T.pg.addScriptTag({ content: fs.readFileSync(path.join(here, 'film-page.js'), 'utf8').replace('/*SCAN*/', () => SCAN) });
  return T.pg.evaluate(v => __fm.view(v), view);
}
const finish = async (ok = true) => { const e = T.real(); if (e.length) console.log('errors: ' + e.slice(0, 6).join('\n').slice(0, 2000)); await T.end(ok && !e.length ? 0 : 1); };
// frames out of the page: a little server of our own, each answered once its taker has it
async function sink() {
  let take = null; const srv = http.createServer((q, r) => { const l = []; q.on('data', c => l.push(c)); q.on('end', async () => { try { await take(Buffer.concat(l)); } catch (e) { console.log('ffmpeg: ' + e.message); } r.writeHead(200, { 'Access-Control-Allow-Origin': '*' }); r.end(); }); });
  await new Promise(r => srv.listen(0, '127.0.0.1', r));
  return { url: `http://127.0.0.1:${srv.address().port}/`, to: f => { take = f; }, close: () => srv.close() };
}
// ffmpeg fed raw rows from below; end() once it has written its file
const RGB = ['-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709', '-color_range', 'tv'];
function encoder(file, w, h, r, more) {
  const p = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', `${w}x${h}`, '-r', String(r), '-i', '-', '-vf', 'vflip,scale=trunc(iw/2)*2:trunc(ih/2)*2:flags=accurate_rnd+full_chroma_int:out_color_matrix=bt709:out_range=tv,format=yuv420p', '-c:v', 'libx264', ...more, ...RGB, '-movflags', '+faststart', file], { stdio: ['pipe', 'inherit', 'inherit'] });
  const done = new Promise((r, j) => { p.on('error', j); p.on('exit', c => (c ? j(new Error('ffmpeg ended with ' + c)) : r())); });
  return { write: b => new Promise((r, j) => { p.stdin.write(b, e => (e ? j(e) : r())); }), end: () => { p.stdin.end(); return done; } };
}
const moment = s => { const m = /^(rec|z):(-?[\d.]+)$/.exec(s); return m ? (m[1] === 'rec' ? +m[2] / 1.1 : T.pg.evaluate(z => diveTAt(z), +m[2])) : +s; };
// a finding told and its picture kept; its place in shares of the window from the left and the top
const place = (f, v) => { f.where = `${(f.mid[0] / v.w).toFixed(2)}, ${(1 - f.mid[1] / v.h).toFixed(2)} of the window`; return f; };

// ------------------------------------------------------------------------------------------------ B the self-test --
if (test) {
  let fails = 0; const say = (ok, s) => { if (!ok) fails++; console.log(`${ok ? 'ok  ' : 'FAIL'} ${s}`); };
  Object.assign(view, { kind: 'sur', sway: true }); await T0();
  async function T0() { T = await harness({ w: W, h: H, bundle, pkg, out, stdio: 'ignore' }); await T.open('z=7.3&nofocus&noscale&sur'); await T.pg.addScriptTag({ content: fs.readFileSync(path.join(here, 'film-page.js'), 'utf8').replace('/*SCAN*/', () => SCAN) }); await T.pg.evaluate(v => __fm.view(v), view); }
  const go = (k, z, hold) => T.pg.evaluate(([k, z, dt, hold]) => { __fm.plant(k, z); const r = __fm.run({ t0: diveTAt(z), n: 24, dt, hold }), f = r.found; for (const x of f.slice(0, 2)) if (!x.who && x.tiles < 60) x.who = __fm.who(x).at.map(q => q.name); __fm.plant(null); return r; }, [k, z, STEP, hold]);
  const tell = r => (r.found.length ? r.found.map(f => `${f.kind} ${f.value}${f.who && f.who.length ? ' (' + f.who[0] + ')' : ''}`).slice(0, 4).join(', ') : 'nothing') + `; shimmer at most ${r.worst} of 256 pixels in a tile (floor 12), steps at most ${r.near.toFixed(4)} (floor 0.02), ${r.blink} lone pixels (floor 5)`;
  for (const [k, z, hold, s] of [['still', -2, true, 'a still scene under a swaying head'], ['zoom', 2, false, 'the same scene falling as fast as the park does'], ['idle', -2, false, 'a thing that moves and one that brightens smoothly']]) { const r = await go(k, z, hold); say(!r.found.length, `${s}: silent (${tell(r)})`); }
  for (const [k, z, hold, want, mesh, s] of [['levels', -2, true, ['pop', 'shimmer'], /ball|rough/, 'a level switched back and forth every three frames'], ['line', -2, true, ['shimmer'], /line/, 'a line one pixel wide'], ['hop', -2, false, ['pop'], /box/, 'a mesh that jumps for one frame'],
    ['flash', -2, true, ['light'], null, 'the light 5 % brighter for one frame'], ['comes', -2, false, ['pop'], /extra/, 'a small thing there at once'], ['blink', -2, true, ['spark'], /extra/, 'a thing a pixel or two large there every third frame'], ['stuck', -2, false, ['still'], /box/, 'a thing that stands still while all else grows'], ['turns', -2, true, ['jump'], /box/, 'a thing that turns back in one frame']]) {
    const r = await go(k, z, hold), got = r.found.map(f => f.kind), named = r.found.some(f => want.includes(f.kind) && (f.who || []).concat(f.change || []).some(x => mesh && mesh.test(x)));
    say(want.every(x => got.includes(x)) && (!mesh || named), `${s}: found${mesh ? ' and named' : ''} (${tell(r)})`);
  }
  // a film's steps: a slope silent, one patch that steps found where it is
  const film0 = hit => { const a = new Uint8Array(20 * 2880); for (let i = 0; i < 20; i++) for (let j = 0; j < 960; j++) for (let c = 0; c < 3; c++) a[i * 2880 + 3 * j + c] = 60 + 3 * i + 2 * (j % 40) + (hit && i >= 9 && j % 40 < 6 && j < 240 ? 12 : 0); return stepsOf(a, 40, 24); }, s0 = film0(false), s1 = film0(true);
  say(!s0.length && s1.length === 1 && s1[0].i === 9 && s1[0].cells === 36, `a film's one-frame steps: silent on a slope (${s0.length}), a patch 12 of 255 brighter from frame 9 on found (frame ${s1[0] && s1[0].i}, ${s1[0] && s1[0].cells} cells)`);
  // the known motion on the story itself: twelve frames apart, what is left with it and without it
  const M = await T.pg.evaluate(dt => [5.2, 2.2, -.9, -3, -3.8, -5, -7.2].map(z => { const t = diveTAt(z), a = __fm.grab(t, 0, 0), b = __fm.grab(t + 12 * dt, 12 * dt * 1.1, 12), l = __fm.left(b, a).mean; let s = 0; for (let i = 0; i < a.C.length; i += 3) s += Math.max(...[0, 1, 2].map(j => Math.abs(a.C[i + j] - b.C[i + j]))); return [z, l, 3 * s / a.C.length]; }), STEP);
  say(M.every(m => m[1] < .5 * m[2] || m[1] < .004), `the known motion on the story, twelve frames apart, left over with it and without: ${M.map(m => `Z ${m[0]} ${m[1].toFixed(4)} / ${m[2].toFixed(4)}`).join(', ')}`);
  console.log(`${fails ? `FAIL: ${fails} failed` : 'ok'} (${secs()} s)`); await finish(!fails);
}

// ------------------------------------------------------------------------------------------------------ A a strip --
if (strip) {
  const v = await start(), t0 = await moment(strip), k = `strip-${strip.replace(/[^\w.-]/g, '')}-${kind}${look ? '-' + look : ''}`, S = await sink();
  console.log(`${n} frames at ${rate} a second from story time ${t0.toFixed(3)} (${(t0 * 1.1).toFixed(2)} s of the recording), ${kind}, ${v.w} x ${v.h} of ${v.fw} x ${v.fh}, ${v.pxdeg.toFixed(1)} pixels a degree${view.sway ? ', the head swaying' : ''}`);
  const mp4 = path.join(out, k + '.mp4'), E = encoder(mp4, W, H, rate / 4, ['-crf', '12', '-preset', 'medium']), tiles = [], tw = Math.min(W, Math.round(1920 / Math.min(6, n))), th = Math.round(tw * H / W);
  S.to(b => E.write(b));
  for (let i = 0; i < n; i++) {
    const url = await T.pg.evaluate(async ([o, url]) => { const px = __fm.drawn(o); await __fm.send(url, px); const { w, h } = __fm.V, c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'), m = g.createImageData(w, h); for (let y = 0; y < h; y++) m.data.set(px.subarray(4 * (h - 1 - y) * w, 4 * (h - y) * w), 4 * y * w); for (let j = 3; j < m.data.length; j += 4) m.data[j] = 255; g.putImageData(m, 0, 0); return c.toDataURL('image/jpeg', .92); }, [{ t: t0 + i * STEP, s: i / rate }, S.url]);
    tiles.push({ url, label: `${i}  ${((t0 + i * STEP) * 1.1).toFixed(3)} s`, w: tw, h: th, x: (i % 6) * (tw + 2), y: (i / 6 | 0) * (th + 2) });
  }
  await E.end(); S.close(); console.log(`${T.savePic(await T.sheet(6 * (tw + 2), Math.ceil(n / 6) * (th + 2), tiles), k + '.png')}\n${mp4} (four times slower)`);
  const r = (await measure([{ t0, n, label: strip }], k))[0], f = r.found[0];
  console.log(`${T.savePic(await T.pg.evaluate(p => __fm.close(...p), f ? [f.x, f.y] : [W / 2, H / 2]), k + '-close.png')} (${f ? 'the worst place' : 'the middle'}, every frame x3)`); await finish();
}

// ------------------------------------------------------------------------------------------------------ C the scan --
// runs [{ t0, n, full, scale, chapter }] drawn and measured one after the other; the worst of each kind and mesh named and
// pictured. The page view's camera effects stay as --lens says
async function measure(L, tag) {
  const R = [], named = new Map(); let shots = [];
  let was = false;
  for (const l of L) {
    // (a headset's window goes where the ruler and the ladder stand, for their own run)
    if (eye && !!l.scale !== was) { was = !!l.scale; await T.pg.evaluate(([v, s]) => { __fm.view(v); if (s) __fm.view(Object.assign({}, v, { at: __fm.scaleAt() })); }, [view, was]); }
    const r = await T.pg.evaluate(([l, dt]) => { __fm.V.scale = !!l.scale; const r = __fm.run({ t0: l.t0, n: l.n, dt, full: l.full }); __fm.V.scale = false; return r; }, [l, STEP]);
    r.view = kind; r.chapter = l.chapter || ''; r.scale = !!l.scale; R.push(r);
    // (at most two a kind in one run are told apart; a mesh once named for the same change is not looked for again)
    const seen = {}; r.found = r.found.sort((a, b) => bad(b) - bad(a)).filter(f => (seen[f.kind] = (seen[f.kind] || 0) + 1) <= 2);
    for (const f of r.found) {
      place(f, view); const ch = (f.change || []).join(' ');
      if (l.scale) f.mesh = 'scale.ruler and ladder'; else if (/light|tint|speed/.test(f.kind) || f.tiles > .3 * view.w * view.h / 256) f.mesh = ch ? f.change[0] : 'the whole picture';
      else if (ch && named.has(f.kind + ch)) f.mesh = named.get(f.kind + ch);
      else { const w = await T.pg.evaluate(([f, l]) => { __fm.V.scale = !!l.scale; const w = __fm.who(f); __fm.V.scale = false; return w; }, [f, l]); f.here = w.here; f.mesh = w.at.length ? w.at[0].name : ch ? f.change[0] : w.here[0] || '?'; if (ch) named.set(f.kind + ch, f.mesh); }
      const same = shots.find(s => s.f.kind === f.kind && s.f.mesh === f.mesh);
      if (pics && (same ? bad(f) > bad(same.f) : shots.length < pics || bad(f) > bad(shots[shots.length - 1].f))) { const url = await T.pg.evaluate(([f, l]) => { __fm.V.scale = !!l.scale; const u = __fm.pic(f); __fm.V.scale = false; return u; }, [f, l]); if (same) shots.splice(shots.indexOf(same), 1); shots.push({ f, url }); shots.sort((a, b) => bad(b.f) - bad(a.f)); shots = shots.slice(0, pics); }
    }
    if (strip) console.log(`left over a step ${r.left.toFixed(4)}; ${(1000 * r.share).toFixed(2)} per thousand of the pixels go up, down and up again, at most ${r.worst} of 256 in a tile (floor 12); brightness ${r.light.map(x => x.toFixed(3)).join(' to ')}`);
  }
  if (!strip) tag += '-' + kind;
  shots.forEach((s, i) => { s.f.pic = T.savePic(s.url, `${tag}-worst-${i + 1}.png`); });
  const file = path.join(out, `${tag}.json`); fs.writeFileSync(file, JSON.stringify({ view, rate, runs: R }, null, 1));
  print(R); console.log(`\n${file}`); return R;
}
if (scan) {
  const KEYS = ['earth', 'river', 'city', 'park', 'skin', 'liver', 'lobules', 'cells', 'cell', 'nucleus', 'chromatin', 'helix'];
  const list = scan === 'all' ? KEYS.slice() : scan.split(',').map(k => (/^\d+$/.test(k) ? KEYS[+k - 1] : k)); if (list.some(k => !KEYS.includes(k))) fail(`no such chapter: ${scan} (${KEYS.join(', ')}, all)`);
  if (scan === 'all') {   // (two browsers, each every other chapter, one bundle)
    const f = bundle || path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'dive3-')), 'bundle.js'); if (!bundle) makeBundle(f, 'ignore');
    const pass = ['--view', kind, '--rate', String(rate), '--pics', String(pics), '--runs', String(runs), '--bundle', f, '--size', `${W}x${H}`, '--out', out, '--lens', String(view.lens), '--at', view.at.join(','), ...(sway ? ['--sway'] : []), ...(look ? ['--look', look] : []), ...(pkg ? ['--pkg', pkg] : []), ...(ppd ? ['--ppd', ppd] : [])];
    const half = [0, 1].map(h => list.filter((k, i) => i % 2 === h).join(','));
    const codes = await Promise.all(half.map(l => new Promise(r => { const p = spawn(process.execPath, [path.join(here, 'film.mjs'), '--scan', l, ...pass], { stdio: ['ignore', 'pipe', 'inherit'] }); p.stdout.resume(); p.on('exit', r); })));
    print(half.flatMap(l => JSON.parse(fs.readFileSync(path.join(out, `scan-${l.replace(/,/g, '-')}-${kind}.json`), 'utf8')).runs)); console.log(`(${secs()} s)`); process.exit(codes.some(Boolean) ? 1 : 0);
  }
  const v = await start(), L = [];
  for (const k of list) {
    const b = await T.pg.evaluate(k => { const b = DIVE_BANDS.find(b => b.key === k); return { t0: b.t0, t1: b.t1, ev: __fm.scan(b.z0, b.z1).map(e => ({ ta: diveTAt(e.za), t: diveTAt(e.zb), what: e.what })) }; }, k), T1 = b.t1, near = 5 * STEP;
    // each change seen alone first, just before against just after: what shows less than half a pop is left at that, the worst
    // dozen get a run of 11 frames (those nearer than five frames share one)
    for (let i = 0; i < b.ev.length; i += 8) (await T.pg.evaluate(l => l.map(e => __fm.swap(e.ta, e.t)), b.ev.slice(i, i + 8))).forEach((v, j) => { b.ev[i + j].v = v; });
    const show = b.ev.filter(e => e.v > FLOORS.pop / 2), g = []; for (const e of show.slice().sort((p, q) => q.v - p.v).slice(0, 12).sort((p, q) => p.t - q.t)) { const l = g[g.length - 1]; if (l && e.t - l[0] < near) l.push(e.t); else g.push([e.t]); }
    for (const l of g) L.push({ t0: Math.max(0, (l[0] + l[l.length - 1]) / 2 - 5 * STEP), n: 11, full: false, chapter: k });
    for (let i = 0; i < runs; i++) L.push({ t0: b.t0 + (i + .5) / runs * (T1 - b.t0), n, full: true, chapter: k });
    L.push({ t0: b.t0 + .37 * (T1 - b.t0), n, full: true, scale: true, chapter: k });
    console.log(`${k}: ${b.ev.length} changes of what is drawn, ${show.length} that show, in ${g.length} short runs${show.length > 12 ? ' (the worst dozen)' : ''}, ${runs} long ones, one of the scale`);
  }
  L.sort((a, b) => a.t0 - b.t0);
  console.log(`${kind}, ${v.w} x ${v.h} of ${v.fw} x ${v.fh}, ${v.pxdeg.toFixed(1)} pixels a degree${view.sway ? ', the head swaying' : ''}, ${rate} frames a second`);
  const R = await measure(L, `scan-${list.join('-')}`); console.log(`${R.length} runs, ${R.reduce((s, r) => s + r.n, 0)} frames, ${secs()} s`); await finish();
}

// ------------------------------------------------------------------------------------------------------ D the film --
// the stage is 1280 wide whatever the picture's size: the ruler and ladder stand in a preview as they will in the final
const stage = () => T.pg.setViewportSize({ width: 1280, height: Math.round(1280 * H / W) }), SUB = Math.max(1, Math.round(ss * ss));
if (![1, 2, 4].includes(SUB)) fail('--ss 1, 1.5 or 2');
if (time) {
  const v = await start(); await stage();
  const ms = await T.pg.evaluate(([sub, zs]) => zs.map(z => { __fm.drawn({ t: diveTAt(z), sub: 1 }); const a = performance.now(); __fm.drawn({ t: diveTAt(z) + .01, sub }); return performance.now() - a; }), [SUB, [6.7, 5.3, 3.8, 1.6, -.4, -1.5, -2.7, -4, -4.9, -6, -7.1, -8]]);
  const f = ms.reduce((a, b) => a + b, 0) / ms.length / 1000; console.log(`${W} x ${H}, ${kind}, camera effects ${await T.pg.evaluate(() => LENS.step)}, --ss ${ss}: ${ms.map(x => (x / 1000).toFixed(2)).join(' ')} s a frame by chapter, ${f.toFixed(2)} on average\na second of film at ${fps}: ${(f * fps).toFixed(0)} s; the whole fall (${to - from} s): ${((to - from) * fps * f / 3600).toFixed(1)} hours`); await finish();
}
if (film) {
  const file = path.resolve(film), dir = file + '.parts', N = Math.round((to - from) * fps), parts = partsArg ? +partsArg : Math.max(1, Math.ceil(N / 900)), only = partArg ? +partArg : null;
  if (only !== null && !(only >= 1 && only <= parts)) fail(`--part 1 to ${parts}`);
  fs.mkdirSync(dir, { recursive: true }); const bf = bundle || path.join(dir, 'bundle.js'); if (!bundle) makeBundle(bf, 'ignore');
  // the story's fingerprint and the settings': pieces of another make are never joined with these
  const sum = crypto.createHash('md5'); sum.update(fs.readFileSync(bf)); for (const f of fs.readdirSync(DATA).sort()) sum.update(fs.readFileSync(path.join(DATA, f)));
  for (const f of ['film-page.js', 'harness.html']) sum.update(fs.readFileSync(path.join(here, f))); sum.update(JSON.stringify([view, look, fps, SUB, from, to, parts]));
  const id = sum.digest('hex').slice(0, 8), cut = k => Math.floor(N * k / parts), seg = k => path.join(dir, `${id}-${k + 1}of${parts}.mp4`), todo = Array.from({ length: parts }, (_, k) => k).filter(k => (only === null || k === only - 1) && !fs.existsSync(seg(k)));
  const final = W >= 1280, X = ['-crf', final ? '14' : '20', '-preset', final ? 'slow' : 'medium', '-g', String(2 * fps), '-x264-params', 'open-gop=0', '-threads', '2']; let made = 0, t1 = 0;
  if (todo.length) {
    T = await harness({ w: W, h: H, bundle: bf, pkg, out: dir, stdio: 'ignore' }); await start(); await stage(); const S = await sink(); t1 = Date.now();
    for (const k of todo) {
      if (made && (Date.now() - t00) / 1000 > limit) break;
      const tmp = seg(k).replace(/\.mp4$/, `.${process.pid}.part.mp4`), E = encoder(tmp, W, H, fps, X); S.to(b => E.write(b));
      for (let i = cut(k); i < cut(k + 1); i += 8) await T.pg.evaluate(async ([a, sub, url]) => { for (const o of a) await __fm.send(url, __fm.drawn(Object.assign(o, { sub }))); }, [Array.from({ length: Math.min(8, cut(k + 1) - i) }, (_, j) => ({ t: (from + (i + j) / fps) / 1.1, s: from + (i + j) / fps })), SUB, S.url]);
      await E.end(); fs.renameSync(tmp, seg(k)); made += cut(k + 1) - cut(k);
      console.log(`piece ${k + 1} of ${parts}: ${cut(k + 1) - cut(k)} frames; ${((Date.now() - t1) / 1000 / made).toFixed(2)} s a frame, a second of film in ${((Date.now() - t1) / 1000 / made * fps).toFixed(0)} s`);
    }
    S.close();
  }
  const miss = Array.from({ length: parts }, (_, k) => k).filter(k => !fs.existsSync(seg(k)));
  if (miss.length) console.log(`${miss.length} of ${parts} pieces still to make (the same command goes on)`);
  else {
    const l = path.join(dir, `${id}.txt`); fs.writeFileSync(l, Array.from({ length: parts }, (_, k) => `file '${seg(k)}'\n`).join(''));
    run1('ffmpeg', ['-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', l, ...(sound ? ['-ss', String(from), '-i', path.join(here, '..', 'audio', 'narration.mp3'), '-map', '0:v', '-map', '1:a', '-c:a', 'aac', '-b:a', '192k', '-t', String(N / fps)] : []), '-c:v', 'copy', '-movflags', '+faststart', file]);
    const p = JSON.parse(run1('ffprobe', ['-v', 'error', '-count_packets', '-show_entries', 'stream=codec_name,width,height,pix_fmt,r_frame_rate,nb_read_packets,duration', '-of', 'json', file])).streams, vs = p[0], ok = +vs.nb_read_packets === N;
    console.log(`${ok ? 'ok  ' : 'FAIL'} ${file}: ${vs.width} x ${vs.height}, ${vs.r_frame_rate} a second, ${vs.nb_read_packets} frames (${N} asked), ${(+vs.duration).toFixed(2)} s, ${vs.codec_name} ${vs.pix_fmt}${p[1] ? `, sound ${p[1].codec_name} ${(+p[1].duration).toFixed(2)} s` : ''}, ${(fs.statSync(file).size / 1e6).toFixed(1)} MB (${secs()} s)`); if (!T) process.exit(ok ? 0 : 1);
  }
  await finish();
}

// ------------------------------------------------------------------------------------------------------ E a board --
if (board) {
  const q = args[0]; if (!q || !fs.existsSync(board)) fail('--board <reference picture> <query>, both');
  if (!path.relative(root, out).startsWith('..')) fail('--board writes only outside the repository: give --out (a reference is for looking at, never kept with the story)');
  const [rw, rh] = run1('ffprobe', ['-v', 'error', '-select_streams', 'v', '-show_entries', 'stream=width,height', '-of', 'csv=p=0', board]).toString().trim().split(',').map(Number);
  const k = Math.min(1100 / rw, 900 / rh), w = Math.round(rw * k), h = Math.round(rh * k), png = path.join(out, `board-ref-${process.pid}.png`), S = await harness({ w, h, bundle, pkg, out, stdio: 'ignore' }); T = S;
  run1('ffmpeg', ['-v', 'error', '-y', '-i', board, '-frames:v', '1', '-vf', `scale=${w}:${h}:flags=lanczos`, png]);
  await T.open(`${q}&nofocus${/lens|sur/.test(q) ? '' : '&lens=3'}`); await T.pg.waitForTimeout(200); await T.pg.evaluate(() => { document.getElementById('info').textContent = ''; }); const ours = 'data:image/png;base64,' + (await T.pg.screenshot()).toString('base64');
  await T.pg.goto('about:blank'); console.log(T.savePic(await T.sheet(2 * w + 6, h, [{ url: 'data:image/png;base64,' + fs.readFileSync(png).toString('base64'), label: 'the real thing', w, h, x: 0, y: 0 }, { url: ours, label: q, w, h, x: w + 6, y: 0 }]), `board-${path.basename(board).replace(/\W+/g, '-')}-${q.replace(/[^\w.-]+/g, '-')}.png`)); await finish();
}
