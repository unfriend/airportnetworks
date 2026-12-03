// dive-lob plans: usage node mk1.mjs ; writes p128.json p139.json p150.json fill.json
import fs from 'fs';
const W = { occl: 'off', auto: false, hz: 120, fps: false, fov: 'story' }, R = 2, SEC = 6, SET = 3;
const ab = (name, a, b, t, sec = SEC) => ({ cmd: 'ab', name, a, b, sec, rounds: R, settle: SET, t, play: false });
const CEIL = 'rooms,faces,bg,body,liver,lobule,cell,nucleus,chromatin,helix', DXALL = 'veil,dome,fat,spool,cloud,ramps,lights,relief,blocklight,shadows';
const exps = t => [
  ['rooms', ab('dive.off', '', 'rooms', t)], ['faces', ab('dive.off', '', 'faces', t)], ['bg', ab('dive.off', '', 'bg', t)],
  ['lobule', ab('dive.off', '', 'lobule', t)], ['body+liver', ab('dive.off', '', 'body,liver', t)], ['cell+nucleus+chromatin+helix', ab('dive.off', '', 'cell,nucleus,chromatin,helix', t)],
  ['lod 0.06', ab('dive.lod', 0.12, 0.06, t)], ['lod 0.25', ab('dive.lod', 0.12, 0.25, t)],
  ['ceiling off', ab('dive.off', '', CEIL, t)], ['dx ceiling', ab('dive.dx', '', DXALL, t)], ['mito 0', ab('dive.mito', 6, 0, t)]];
const base = [{ cmd: 'open', story: 'dive' }, { cmd: 'script', file: 'check-overlay.js', limit: 30 }];
const write = (file, label, steps) => { const secs = steps.filter(s => s.cmd === 'ab').reduce((n, s) => n + 4 * R * (s.sec + SET + 4.5), 0);
  fs.writeFileSync(file, JSON.stringify({ v: 1, label: label.slice(0, 80), need: 'xr', limit: 3600, ttl: 3600, adb: true, with: W, steps: base.concat(steps) }, null, 1) + '\n'); console.log(file, steps.filter(s => s.cmd === 'ab').length, 'ab steps ~' + Math.round(secs / 60) + ' min'); };
const only = process.argv[2];
if (!only || only === 'p') for (const t of [128, 139]) write('p' + t + '.json', `dive-lob: switches at rec s ${t}, still, 6 s stretches`, exps(t).filter(e => !(t === 128 && e[0] === 'mito 0')).map(e => e[1]));
if (!only || only === 'fill') { const st = [];
  for (const v of ['story', 0, 1, 'story', 0, 1]) st.push({ cmd: 'script', code: `HOST.xr.setFov(${JSON.stringify(v)}); await api.wait(1500); return { fov: HOST.xr.fov() };`, limit: 20 }, { cmd: 'ab', name: 'dive.nop', a: 0, b: 0, sec: 6, rounds: 1, settle: 3, t: +(process.argv[3] || 139), play: false });
  st.push({ cmd: 'script', code: 'HOST.xr.setFov("story"); return { fov: HOST.xr.fov() };', limit: 20 });
  write('fill' + (process.argv[3] || 139) + '.json', 'dive-lob: fixed foveation 0, 0.5, 1 at the slowest second (fill?)', st); }
if (!only || only === 'p150') { const keep = ['rooms', 'faces', 'lobule', 'cell+nucleus+chromatin+helix', 'lod 0.06', 'lod 0.25', 'ceiling off', 'dx ceiling', 'mito 0'];
  write('p150.json', 'dive-lob: switches at rec s 150 (among the cells), still, 6 s stretches', exps(150).filter(e => keep.includes(e[0])).map(e => e[1])); }
if (!only || only === 'lod') write('lod139.json', 'dive-lob: lod 0 and 0.03 at rec s 139, still', [ab('dive.lod', 0.12, 0, 139), ab('dive.lod', 0.12, 0.03, 139)]);
