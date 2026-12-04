// dive-lob builder plans: node mk.mjs <name> <fp8> <t,t> <switch> <a> <b,b,...> [rounds]  -> <name>.json (+ guard <name>-guard.js)
import fs from 'fs';
const [name, fp, ts, sw, a, bs, rr] = process.argv.slice(2);
const W = { occl: 'off', auto: false, hz: 120, fps: false, fov: 'story' }, R = +(rr || 1), SEC = 6, SET = 3;
const val = v => (v === 'true' ? true : v === 'false' ? false : v !== '' && isFinite(+v) ? +v : v === '-' ? '' : v);
const steps = [{ cmd: 'open', story: 'dive' }, { cmd: 'script', file: name + '-guard.js', limit: 30 }];
for (const t of ts.split(',').map(Number)) for (const b of bs.split('|')) steps.push({ cmd: 'ab', name: sw, a: val(a), b: val(b), sec: SEC, rounds: R, settle: SET, t, play: false });
fs.writeFileSync(name + '-guard.js', `const FP = '${fp}';\n` + fs.readFileSync('check-overlay.js', 'utf8'));
fs.writeFileSync(name + '.json', JSON.stringify({ v: 1, label: `dive-lob: ${sw} at rec s ${ts}, still`.slice(0, 80), need: 'xr', limit: 3600, ttl: 3600, adb: true, with: W, steps }, null, 1) + '\n');
const n = steps.filter(s => s.cmd === 'ab').length; console.log(name + '.json', n, 'ab steps ~' + Math.round(n * 4 * R * (SEC + SET + 4.5) / 60) + ' min');
