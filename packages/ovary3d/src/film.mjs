// A stretch of the BUILT story frame by frame: every frame drawn at its own time, never played, so two runs give the same film. Finds
// pops (a frame that changes far more than those round it) and flicker (a place that changes and changes back).
// usage: node packages/ovary3d/src/film.mjs <from> <to> --out <dir> [--fps 30] [--size 960x540] [--no-ui] [--lens 0..3] [--seat | --ar] [--jobs 2] [--mp4 <file>]
//   story seconds; --seat, --ar: as an eye at the headset's seat sees it (src/shot.mjs). Writes <dir>/f00000.jpg ..., report.txt, report.json (every frame) and worst.jpg (the frame before, the frame, the one
//   after, at the worst places). --jobs n: the stretch split over n pages. --mp4: joined with ffmpeg. --no-report: frames alone.
// How it measures: each frame shrunk to 320 x 180, compared with the one before (mean and 99th percentile of the change, 0 to 1) and,
// tile by tile (32 x 18), with the two before: a tile that changes by over 0.04 a frame, twice, and is then where it was has flickered;
// one that changes six times as much as it does in the three frames either side, and by over 0.08, has popped; the whole picture has
// popped where its mean change is over three times its neighbours' middle value, and over 0.004.
import fs from 'fs';
import path from 'path';
import { spawnSync } from 'child_process';
import { start, args } from './pages.mjs';
const { opt, flag, rest } = args, out = opt('--out'), fps = +opt('--fps', 30), [w, h] = opt('--size', '960x540').split('x').map(Number), noUi = flag('--no-ui'), lens = +opt('--lens', 3), jobs = Math.max(1, Math.min(4, +opt('--jobs', 1))), mp4 = opt('--mp4'), seat = flag('--ar') ? 'ar' : flag('--seat') ? 'vr' : '', quiet = flag('--no-report'), a = +rest[0], b = +rest[1];
if (!out || !(b > a)) { console.log('usage: node packages/ovary3d/src/film.mjs <from> <to> --out <dir> [--fps 30] [--size 960x540] [--no-ui] [--lens 3] [--jobs 2] [--mp4 <file>]'); process.exit(1); }
fs.mkdirSync(out, { recursive: true });
const N = Math.round((b - a) * fps) + 1, file = i => path.join(out, `f${String(i).padStart(5, '0')}.jpg`), app = await start(), errors = new Set(), R = Array(N), t0 = Date.now(), TX = 32, TY = 18;
await Promise.all(Array.from({ length: jobs }, async (_, j) => {
  const i0 = Math.floor(N * j / jobs), i1 = Math.floor(N * (j + 1) / jobs); if (i1 <= i0) return; const pg = await app.page({ w, h, noUi: noUi || !!seat, lens, seat }); if (pg.dead) { for (const e of pg.errors) errors.add(e); return; }
  await pg.p.evaluate(([TX, TY]) => {
    const c = document.createElement('canvas'); c.width = 320; c.height = 180; const x = c.getContext('2d', { willReadFrequently: true }), keep = []; x.imageSmoothingQuality = 'medium';
    window.__film = async (s, dt, jpg) => {
      const st = window.__k.draw(s, dt), gl = document.querySelector('#gl'); x.fillStyle = '#000'; x.fillRect(0, 0, 320, 180); x.drawImage(gl, 0, 0, 320, 180); const q = x.getImageData(0, 0, 320, 180).data, o = { calls: st.calls, tris: st.tris };
      const dif = p => { const t = new Float64Array(TX * TY), hist = new Uint32Array(256); let sum = 0; for (let i = 0, n = 0; i < q.length; i += 4, n++) { const a = Math.abs(q[i] - p[i]), b = Math.abs(q[i + 1] - p[i + 1]), d = Math.abs(q[i + 2] - p[i + 2]), m = (a + b + d) / 3, X = n % 320, Y = (n - X) / 320; sum += m; hist[Math.max(a, b, d)]++; t[Math.floor(Y / 180 * TY) * TX + Math.floor(X / 320 * TX)] += m; } let k = 255, c = 0; while (k > 0 && (c += hist[k]) < 576) k--; const per = 57600 / (TX * TY) * 255; return { mean: sum / 57600 / 255, p99: k / 255, t: Array.from(t, v => Math.round(v / per * 1e4) / 1e4) }; };
      if (keep[0]) o.d1 = dif(keep[0]); if (keep[1]) o.d2 = dif(keep[1]).t; keep[1] = keep[0]; keep[0] = q;
      if (jpg) { const bl = await new Promise(r => { window.__k.draw(s, 0.0001); gl.toBlob(r, 'image/jpeg', .93); }), u = new Uint8Array(await bl.arrayBuffer()); let t = ''; for (let i = 0; i < u.length; i += 32768) t += String.fromCharCode.apply(null, u.subarray(i, i + 32768)); o.jpg = btoa(t); }
      return o;
    };
  }, [TX, TY]);
  const from = Math.max(0, i0 - 2); await pg.at(a + from / fps);
  for (let i = from; i < i1; i++) {
    const o = await pg.p.evaluate(([s, dt, j]) => window.__film(s, dt, j), [a + i / fps, 1 / fps, (noUi || seat) && i >= i0]); if (i < i0) continue;
    if (noUi || seat) fs.writeFileSync(file(i), Buffer.from(o.jpg, 'base64')); else await pg.p.screenshot({ path: file(i), type: 'jpeg', quality: 93 }); delete o.jpg; R[i] = o;
  }
  for (const e of pg.errors) errors.add(e);
}));
const sec = i => Math.round((a + i / fps) * 1000) / 1000, bad = [], line = [];
if (!quiet) {
  const mid = l => { l = l.slice().sort((x, y) => x - y); return l.length ? l[l.length >> 1] : 0; }, near = (i, k, f) => { const l = []; for (let j = i - k; j <= i + k; j++) if (j !== i && R[j] && R[j].d1) l.push(f(R[j].d1)); return l; };
  for (let i = 1; i < N; i++) {
    const o = R[i]; if (!o || !o.d1) continue;
    const m = mid(near(i, 4, d => d.mean)); if (o.d1.mean > 3 * m && o.d1.mean > 0.004) bad.push({ i, kind: 'pop', how: o.d1.mean / Math.max(m, 1e-4) * o.d1.mean, note: `the whole picture changes by ${o.d1.mean.toFixed(4)}, ${(o.d1.mean / Math.max(m, 1e-4)).toFixed(1)} times its neighbours` });
    let pops = 0, flips = 0, wp = 0, wf = 0, at = 0, af = 0; const p = R[i - 1] && R[i - 1].d1;
    for (let k = 0; k < TX * TY; k++) {
      const v = o.d1.t[k]; if (v > 0.08) { const q = Math.max(...near(i, 3, d => d.t[k])); if (v > 6 * q) { pops++; if (v > wp) { wp = v; at = k; } } }
      if (p && o.d2 && v > 0.04 && p.t[k] > 0.04 && o.d2[k] < 0.3 * Math.min(v, p.t[k])) { flips++; if (v > wf) { wf = v; af = k; } }
    }
    const xy = k => `${Math.round((k % TX + .5) / TX * w)}, ${Math.round((Math.floor(k / TX) + .5) / TY * h)}`;
    if (pops) bad.push({ i, kind: 'pop here', how: wp, note: `${pops} of ${TX * TY} tiles, worst ${wp.toFixed(3)} at ${xy(at)} px` }); if (flips) bad.push({ i: i - 1, kind: 'flicker', how: 2 * wf, note: `${flips} of ${TX * TY} tiles, worst ${wf.toFixed(3)} at ${xy(af)} px` });
  }
  const D = R.filter(o => o && o.d1), max = D.reduce((x, o) => (o.d1.mean > x.d1.mean ? o : x), D[0]);
  line.push(`${N} frames, ${sec(0)} to ${sec(N - 1)} s at ${fps} a second, ${w} x ${h}`, `change a frame: middle ${mid(D.map(o => o.d1.mean)).toFixed(5)} (99th percentile ${mid(D.map(o => o.d1.p99)).toFixed(3)}), most ${max.d1.mean.toFixed(5)} (${max.d1.p99.toFixed(3)}) at ${sec(R.indexOf(max))} s`,
    `draws ${Math.min(...R.map(o => (o ? o.calls : 1e9)))} to ${Math.max(...R.map(o => (o ? o.calls : 0)))}, triangles to ${Math.round(Math.max(...R.map(o => (o ? o.tris : 0))) / 1000)}k`, bad.length ? `${bad.length} places to look at:` : 'no pop and no flicker found');
  for (const x of bad) line.push(`  ${sec(x.i)} s (f${String(x.i).padStart(5, '0')})  ${x.kind}: ${x.note}`);
  fs.writeFileSync(path.join(out, 'report.txt'), line.join('\n') + '\n'); fs.writeFileSync(path.join(out, 'report.json'), JSON.stringify(R.map((o, i) => (o ? { s: sec(i), mean: o.d1 ? o.d1.mean : 0, p99: o.d1 ? o.d1.p99 : 0, calls: o.calls, tris: o.tris } : null))));
  console.log(line.slice(0, 44).join('\n')); if (line.length > 44) console.log(`  ... ${line.length - 44} more in ${path.join(out, 'report.txt')}`);
  const worst = []; for (const x of bad.sort((x, y) => y.how - x.how)) if (worst.length < 8 && !worst.some(y => Math.abs(y.i - x.i) < 3)) worst.push(x);
  const tiles = worst.sort((x, y) => x.i - y.i).flatMap(x => [-1, 0, 1].map(d => Math.max(0, Math.min(N - 1, x.i + d))).map((i, k) => ({ file: file(i), label: `${sec(i)} s${k === 1 ? ' ' + x.kind : ''}` }))).filter(t => fs.existsSync(t.file));
  if (tiles.length) console.log(await app.sheet(tiles, path.join(out, 'worst.jpg'), 3, 480));
}
await app.end();
if (mp4) { const r = spawnSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(fps), '-i', path.join(out, 'f%05d.jpg'), '-c:v', 'libx264', '-crf', '17', '-pix_fmt', 'yuv420p', '-vf', 'pad=ceil(iw/2)*2:ceil(ih/2)*2', '-movflags', '+faststart', mp4], { stdio: 'inherit' }); console.log(r.status === 0 ? mp4 : 'ffmpeg did not join them (' + (r.error ? r.error.message : 'code ' + r.status) + ')'); }
console.log(`${((Date.now() - t0) / 1000).toFixed(0)} s in all`);
if (errors.size) { console.log('PAGE ERRORS\n' + [...errors].join('\n').slice(0, 5000)); process.exit(1); }
process.exit(0);
