// A stretch of a built story frame by frame: every frame drawn at its own time, never played, so two runs give the same film.
// It finds pops (a frame that changes far more than those round it) and flicker (a place that changes and changes back).
//   node tools/story/film.mjs <key> [--from 60 --to 75] [--headset | --ar] [--mp4 <file>]
// With no stretch it looks at every hand-over, a second and a half round each chapter's beginning, where most jumps are, and in a
// story with a way of the view (sets/way.js) also where that way is fastest: a second and a half of each, SWIFT of them at most.
// How it measures: each frame shrunk to 320 x 180, compared with the one before (mean and 99th percentile of the change, 0 to 1)
// and, tile by tile (32 x 18), with the two before: a tile that changes by over 0.04 a frame, twice, and is then where it was
// has flickered; one that changes six times as much as it does in the three frames either side, and by over 0.08, has popped; the
// whole picture has popped where its mean change is over three times its neighbours' middle value, and over 0.004.
// (How the view moves, leaps of the camera and views of nothing, over a whole story in seconds: node tools/packages/check.mjs
// packages/<key> --load, tools/packages/look.mjs. That one looks at where things are, this one at the picture.)
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { tool, fill, outOf, shown, sizeOf, told, secs, fail } from './lib.mjs';
import { start } from './page.mjs';
import { MOST, tripOf, speeds } from './way.mjs';

const { S, V } = tool({ name: 'film', usage: 'node tools/story/film.mjs <key> [--from 60 --to 75] [--headset | --ar] [--mp4 <file>]',
  about: 'The built story frame by frame: pops and flicker, in report.txt, report.json (every frame) and worst.jpg.',
  flags: {
    from: { type: 'number', value: '<s>', help: 'story seconds (none: a second and a half round each chapter\'s beginning, and where the way of the view is fastest)' }, to: { type: 'number', value: '<s>', help: 'the last' },
    fps: { type: 'number', over: 0, value: '<n>', help: 'frames a second (30; round the chapters\' beginnings 15)' },
    headset: { type: 'boolean', help: 'as an eye at the headset\'s seat sees it' }, ar: { type: 'boolean', help: 'the same over a drawn room' },
    panel: { type: 'boolean', help: 'the page with its panel, bars and labels (else the picture alone, the view centred)' }, bare: { type: 'boolean', help: 'without them: as it is anyway' }, lens: { type: 'number', value: '<0..3>', default: 3, help: 'the page\'s lens (3)' },
    size: { type: 'string', value: '<WxH>', help: 'the picture (640x360)' }, jobs: { type: 'number', least: 1, value: '<n>', help: 'pages side by side (2 from 300 frames on)' },
    mp4: { type: 'string', value: '<file>', help: 'the frames joined with ffmpeg' }, out: { type: 'string', value: '<dir>', help: 'where (packages/<key>/src/shots/film, which git ignores)' },
  } });
const [w, h] = sizeOf(V.size, '640x360'), headset = V.ar ? 'ar' : V.headset ? 'vr' : '', bare = !V.panel, inside = bare || !!headset, t0 = Date.now(), TX = 32, TY = 18;
if ((V.from === undefined) !== (V.to === undefined) || V.to <= V.from) fail('--from and --to go together, the first before the second');
const out = outOf(S, V, 'film'), app = await start(), errors = new Set(), opts = { w, h, bare, lens: V.lens, headset }, first = await app.page(S.key, opts);
const quit = async code => { await app.end(); if (errors.size) console.log('THE PAGE SAID\n' + [...errors].join('\n').slice(0, 5000)); process.exit(errors.size ? 1 : code); };
if (first.dead) { for (const e of first.errors) errors.add(e); await quit(1); }
if (!S.chapters.length) fill(S, await first.facts());
// the stretches, and each frame of them: R[i] = { s, piece }; a frame is compared only with those of its own stretch
// (swift: the middles of up to SWIFT stretches in which the way goes over half as fast as it ever may, the fastest first, none that a chapter's beginning has already)
const SWIFT = 6, HALF = .75, swift = (S, took) => {
  if (!fs.existsSync(path.join(S.src, 'sets', 'way.js'))) return [];
  const L = speeds(tripOf(S.src), S.end).map(v => [v.t, Math.max(v.width / MOST.width, v.go / MOST.go, v.turn / MOST.turn)]).filter(v => v[1] > .5).sort((a, b) => b[1] - a[1]), out = [];
  for (const [t] of L) if (out.length < SWIFT && ![...took, ...out].some(x => Math.abs(x - t) < 2 * HALF)) out.push(Math.max(HALF, Math.min(S.end - HALF, t)));
  return out;
};
const starts = S.chapters.slice(1).map(c => c.a), fast = V.from === undefined ? swift(S, starts) : [];
const fps = V.fps || (V.from === undefined ? 15 : 30), pieces = V.from !== undefined ? [[V.from, V.to]] : [...starts, ...fast].sort((a, b) => a - b).map(t => [Math.max(0, t - HALF), Math.min(S.end, t + HALF)]);
if (!pieces.length) { console.log(`${S.key} says no chapters after its first: give --from and --to`); await quit(2); }
const F = pieces.flatMap(([a, b], q) => Array.from({ length: Math.round((b - a) * fps) + 1 }, (_, i) => ({ s: a + i / fps, q }))), N = F.length, R = Array(N), file = i => path.join(out, `f${String(i).padStart(5, '0')}.jpg`), done = told('frame', N);

// (in the page: a frame drawn, its change against the two before it, and, inside the canvas alone, its picture)
const FILM = ([TX, TY]) => {
  const c = document.createElement('canvas'); c.width = 320; c.height = 180; const x = c.getContext('2d', { willReadFrequently: true }), keep = []; x.imageSmoothingQuality = 'medium';
  window.__film = async (s, dt, jpg, fresh) => {
    if (fresh) keep.length = 0;
    const st = window.__k.draw(s, dt), gl = document.querySelector('#gl'); x.fillStyle = '#000'; x.fillRect(0, 0, 320, 180); x.drawImage(gl, 0, 0, 320, 180); const q = x.getImageData(0, 0, 320, 180).data, o = { calls: st.calls, tris: st.tris };
    const dif = p => { const t = new Float64Array(TX * TY), hist = new Uint32Array(256); let sum = 0; for (let i = 0, n = 0; i < q.length; i += 4, n++) { const a = Math.abs(q[i] - p[i]), b = Math.abs(q[i + 1] - p[i + 1]), d = Math.abs(q[i + 2] - p[i + 2]), m = (a + b + d) / 3, X = n % 320, Y = (n - X) / 320; sum += m; hist[Math.max(a, b, d)]++; t[Math.floor(Y / 180 * TY) * TX + Math.floor(X / 320 * TX)] += m; } let k = 255, c = 0; while (k > 0 && (c += hist[k]) < 576) k--; const per = 57600 / (TX * TY) * 255; return { mean: sum / 57600 / 255, p99: k / 255, t: Array.from(t, v => Math.round(v / per * 1e4) / 1e4) }; };
    if (keep[0]) o.d1 = dif(keep[0]); if (keep[1]) o.d2 = dif(keep[1]).t; keep[1] = keep[0]; keep[0] = q;
    if (jpg) { const bl = await new Promise(r => { window.__k.draw(s, 0.0001); gl.toBlob(r, 'image/jpeg', .93); }), u = new Uint8Array(await bl.arrayBuffer()); let t = ''; for (let i = 0; i < u.length; i += 32768) t += String.fromCharCode.apply(null, u.subarray(i, i + 32768)); o.jpg = btoa(t); }
    return o;
  };
};
const jobs = Math.max(1, Math.min(4, V.jobs || (N >= 300 ? 2 : 1)));
await Promise.all(Array.from({ length: jobs }, async (_, j) => {
  const i0 = Math.floor(N * j / jobs), i1 = Math.floor(N * (j + 1) / jobs); if (i1 <= i0) return; const pg = j ? await app.page(S.key, opts) : first; if (pg.dead) { for (const e of pg.errors) errors.add(e); return; }
  await pg.p.evaluate(FILM, [TX, TY]);
  // (two frames before its first, so that a share's first frames are compared like any other)
  let from = i0; while (from > 0 && i0 - from < 2 && F[from - 1].q === F[i0].q) from--;
  for (let i = from; i < i1; i++) {
    const fresh = i === from || F[i - 1].q !== F[i].q; if (fresh) await pg.at(F[i].s);
    const o = await pg.p.evaluate(([s, dt, j, f]) => window.__film(s, dt, j, f), [F[i].s, 1 / fps, inside && i >= i0, fresh]); if (i < i0) continue;
    if (inside) fs.writeFileSync(file(i), Buffer.from(o.jpg, 'base64')); else await pg.p.screenshot({ path: file(i), type: 'jpeg', quality: 93 }); delete o.jpg; R[i] = o; done();
  }
  for (const e of pg.errors) errors.add(e);
}));

// ---- what it saw
const sec = i => Math.round(F[i].s * 1000) / 1000, bad = [], line = [], mid = l => { l = l.slice().sort((x, y) => x - y); return l.length ? l[l.length >> 1] : 0; };
const near = (i, k, f) => { const l = []; for (let j = i - k; j <= i + k; j++) if (j !== i && R[j] && R[j].d1 && F[j].q === F[i].q) l.push(f(R[j].d1)); return l; };
for (let i = 1; i < N; i++) {
  const o = R[i]; if (!o || !o.d1) continue;
  const m = mid(near(i, 4, d => d.mean)); if (o.d1.mean > 3 * m && o.d1.mean > 0.004) bad.push({ i, kind: 'pop', how: o.d1.mean / Math.max(m, 1e-4) * o.d1.mean, note: `the whole picture changes by ${o.d1.mean.toFixed(4)}, ${(o.d1.mean / Math.max(m, 1e-4)).toFixed(1)} times its neighbours` });
  let pops = 0, flips = 0, wp = 0, wf = 0, at = 0, af = 0; const p = R[i - 1] && F[i - 1].q === F[i].q && R[i - 1].d1;
  for (let k = 0; k < TX * TY; k++) {
    const v = o.d1.t[k]; if (v > 0.08) { const q = Math.max(...near(i, 3, d => d.t[k])); if (v > 6 * q) { pops++; if (v > wp) { wp = v; at = k; } } }
    if (p && o.d2 && v > 0.04 && p.t[k] > 0.04 && o.d2[k] < 0.3 * Math.min(v, p.t[k])) { flips++; if (v > wf) { wf = v; af = k; } }
  }
  const xy = k => `${Math.round((k % TX + .5) / TX * w)}, ${Math.round((Math.floor(k / TX) + .5) / TY * h)}`;
  if (pops) bad.push({ i, kind: 'pop here', how: wp, note: `${pops} of ${TX * TY} tiles, worst ${wp.toFixed(3)} at ${xy(at)} px` }); if (flips) bad.push({ i: i - 1, kind: 'flicker', how: 2 * wf, note: `${flips} of ${TX * TY} tiles, worst ${wf.toFixed(3)} at ${xy(af)} px` });
}
const D = R.filter(o => o && o.d1), max = D.reduce((x, o) => (o.d1.mean > x.d1.mean ? o : x), D[0]), all = R.filter(Boolean);
if (!D.length) await quit(1);
line.push(`${N} frames, ${V.from === undefined ? `round ${starts.length} chapters' beginnings${fast.length ? ` and ${fast.length} place${fast.length > 1 ? 's' : ''} where the way is fastest` : ''}` : `${sec(0)} to ${sec(N - 1)} s`} at ${fps} a second, ${w} x ${h}`, `change a frame: middle ${mid(D.map(o => o.d1.mean)).toFixed(5)} (99th percentile ${mid(D.map(o => o.d1.p99)).toFixed(3)}), most ${max.d1.mean.toFixed(5)} (${max.d1.p99.toFixed(3)}) at ${sec(R.indexOf(max))} s`,
  `draws ${Math.min(...all.map(o => o.calls))} to ${Math.max(...all.map(o => o.calls))}, triangles to ${Math.round(Math.max(...all.map(o => o.tris)) / 1000)}k`, bad.length ? `${bad.length} place${bad.length > 1 ? 's' : ''} to look at:` : 'no pop and no flicker found');
for (const x of bad) line.push(`  ${sec(x.i)} s (f${String(x.i).padStart(5, '0')})  ${x.kind}: ${x.note}`);
fs.writeFileSync(path.join(out, 'report.txt'), line.join('\n') + '\n'); fs.writeFileSync(path.join(out, 'report.json'), JSON.stringify(R.map((o, i) => (o ? { s: sec(i), mean: o.d1 ? o.d1.mean : 0, p99: o.d1 ? o.d1.p99 : 0, calls: o.calls, tris: o.tris } : null))));
console.log(line.slice(0, 44).join('\n')); if (line.length > 44) console.log(`  ... ${line.length - 44} more in ${shown(path.join(out, 'report.txt'))}`);
const worst = []; for (const x of bad.slice().sort((x, y) => y.how - x.how)) if (worst.length < 8 && !worst.some(y => Math.abs(y.i - x.i) < 3)) worst.push(x);
const tiles = worst.sort((x, y) => x.i - y.i).flatMap(x => [-1, 0, 1].map(d => Math.max(0, Math.min(N - 1, x.i + d))).map((i, k) => ({ file: file(i), label: `${sec(i)} s${k === 1 ? ' ' + x.kind : ''}` }))).filter(t => fs.existsSync(t.file));
if (tiles.length) console.log(shown(await app.sheet(tiles, path.join(out, 'worst.jpg'), 3, 480)));
if (V.mp4) { const r = spawnSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(fps), '-i', path.join(out, 'f%05d.jpg'), '-frames:v', String(N), '-c:v', 'libx264', '-crf', '17', '-pix_fmt', 'yuv420p', '-vf', 'pad=ceil(iw/2)*2:ceil(ih/2)*2', '-movflags', '+faststart', V.mp4], { stdio: 'inherit' }); console.log(r.status === 0 ? V.mp4 : 'ffmpeg did not join them (' + (r.error ? r.error.message : 'code ' + r.status) + ')'); }
console.log(`${N} frames in ${secs(t0)}: ${bad.length ? `${bad.length} place${bad.length > 1 ? 's' : ''} to look at (worst.jpg)` : 'no pop and no flicker'}`);
await quit(0);
