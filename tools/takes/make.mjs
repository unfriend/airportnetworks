// Synthetic takes (takes.js, HOST.takes, v304; docs/agents/shell.md, "Takes"): a take made by maths, not by a headset, for
// the tests and the bench. Two uses:
//   node tools/takes/make.mjs            writes bench/takes/walk.json, the take the bench's probe plays (bench/probes/takes.js:
//                                        the site serves bench/); the one file of this tool the repository keeps
//   node tools/takes/make.mjs --check    says whether bench/takes/walk.json is what this file writes (exit 1 when not)
//   node tools/takes/make.mjs --copy <scenes folder> [--key hello] [--name <key>-takes] [--voice]
//                                        writes a story's copy into a folder a relay serves (--scenes <folder>): its
//                                        layout.json, recordings/take-1.json (poses only), recordings/takes.json, and with
//                                        --voice also recordings/take-2.json with sounds/take-2.mp3 (a beep each second,
//                                        made by ffmpeg, which must be on the PATH). A page plays it at #<key>&arr=<name>
// The take's shapes are takes.js's: a take file { v: 1, kind: 'take', key, n, t0, t1, len, made, by, rgb, eye, from, narr,
// voice, hz, pairs: [[take time, voice time]...], s: [[t, head 7, left 7 or 0, right 7 or 0]...] } in the take's frame (the
// floor under the story's frame at y = 0, -z its heading), rounded as takes.js rounds (mm, 4 decimals a turn); the list
// recordings/takes.json { v: 1, key, next, takes: [{ n, file, t0, t1, len, made, by, rgb, eye, from, narr, voice, hz }] }.
// The figure stands 1 m to the left of where the viewer's head was when the scene was placed and 0.6 m ahead, facing the
// scene, swaying, looking about and moving both hands in slow circles. Nothing random: the same file every run.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const KEPT = path.join(ROOT, 'bench', 'takes', 'walk.json');
const r3 = v => Math.round(v * 1000) / 1000, r4 = v => Math.round(v * 10000) / 10000;

// a turn about +y by yaw, then about +x by pitch (radians), as [qx, qy, qz, qw]
function quat(yaw, pitch) {
  const cy = Math.cos(yaw / 2), sy = Math.sin(yaw / 2), cp = Math.cos(pitch / 2), sp = Math.sin(pitch / 2);
  return [cy * sp, sy * cp, -sy * sp, cy * cp];
}
const pose = (p, q) => [r3(p[0]), r3(p[1]), r3(p[2]), r4(q[0]), r4(q[1]), r4(q[2]), r4(q[3])];

// the poses: o.len seconds from o.t0 at o.hz, eye height o.eye. Returns the take file's fields (without n, voice, pairs)
export function takeDoc(o = {}) {
  const hz = o.hz || 30, len = o.len || 20, t0 = o.t0 || 0, eye = o.eye || 1.6, key = o.key == null ? 'hello' : o.key;
  const base = [-1.0, 0, -0.6], face = Math.atan2(-(0.3 - base[0]), -(-1.2 - base[2]));   // (yaw whose -z looks at the scene's place, 0.3 m right and 1.2 m ahead)
  const s = [];
  for (let i = 0; i <= Math.round(len * hz); i++) {
    const t = i / hz, T = t0 + t;
    const sway = 0.08 * Math.sin(t * 0.9), yaw = face + 0.45 * Math.sin(t * 0.5), pitch = -0.12 + 0.08 * Math.sin(t * 0.7);
    const hx = base[0] + sway * Math.cos(face), hz2 = base[2] - sway * Math.sin(face), hy = eye - 0.02 * (1 - Math.cos(t * 1.8));
    const head = pose([hx, hy, hz2], quat(yaw, pitch));
    // the hands: in front of the body, each in a slow circle of 12 cm (the left a quarter turn behind), the controllers
    // pointing ahead and a little down
    const hands = [1, -1].map((side, k) => {
      const a = t * 1.6 + k * Math.PI / 2, fx = -Math.sin(face), fz = -Math.cos(face), rx = Math.cos(face), rz = -Math.sin(face);
      const along = 0.35 + 0.12 * Math.cos(a), across = -side * 0.22 + 0.06 * Math.sin(a), up = -0.45 + 0.12 * Math.sin(a);
      return pose([hx + fx * along + rx * across, hy + up, hz2 + fz * along + rz * across], quat(face + side * 0.15, -0.35));
    });
    s.push([r3(T), head, hands[0], hands[1]]);
  }
  const t1 = s[s.length - 1][0];
  return { v: 1, kind: 'take', key, t0: r3(t0), t1, len: r3(t1 - t0), made: '2026-12-07T00:00:00.000Z', by: 'synthetic', rgb: [0.95, 0.55, 0.2], eye: r3(eye),
    from: o.from || '', narr: true, hz, s };
}
// a take file's text: one sample a line (readable, and a diff says which moment changed)
export function takeText(doc) {
  const { s, ...head } = doc;
  return '{' + Object.entries(head).map(([k, v]) => JSON.stringify(k) + ':' + JSON.stringify(v)).join(',') + ',"s":[\n' + s.map(x => JSON.stringify(x)).join(',\n') + '\n]}\n';
}
const listEntry = (n, d, voice) => ({ n, file: 'recordings/take-' + n + '.json', t0: d.t0, t1: d.t1, len: d.len, made: d.made, by: d.by, rgb: d.rgb, eye: d.eye, from: d.from, narr: d.narr, voice, hz: d.hz });
// the story's fingerprint in packages/index.json ('' when it is not there): a take made on it is not "an older version"
function fpOf(key) {
  try { const ix = JSON.parse(fs.readFileSync(path.join(ROOT, 'packages', 'index.json'), 'utf8')); const p = ix.packages.find(x => x.key === key); return p ? p.fp || '' : ''; } catch (e) { return ''; }
}
// a copy of story key named name in the scenes folder dir: take 1 (poses only, from t 0 to 20 s), with voice take 2 (2 s
// to 14 s, a beep each second of its voice from its start). Gives { dir, takes: [{ n, file, voice, t0, t1 }] }
export function writeCopy(dir, o = {}) {
  const key = o.key || 'hello', name = o.name || key + '-takes', from = fpOf(key), at = path.join(dir, name);
  fs.mkdirSync(path.join(at, 'recordings'), { recursive: true });
  fs.writeFileSync(path.join(at, 'layout.json'), JSON.stringify({ studio: 1, scene: name, story: { v: 1, key, made: '2026-12-07', from }, saved: '2026-12-07T00:00:00.000Z' }, null, 2) + '\n');
  const takes = [];
  const one = (n, d, voice, pairs) => {
    fs.writeFileSync(path.join(at, 'recordings', 'take-' + n + '.json'), takeText(Object.assign({}, d, { n, voice, pairs })));
    takes.push(listEntry(n, d, voice));
  };
  one(1, takeDoc({ key, from, t0: 0, len: 20 }), '', []);
  if (o.voice) {
    const d = takeDoc({ key, from, t0: 2, len: 12, eye: 1.7 });
    d.rgb = [0.4, 0.95, 0.5];
    fs.mkdirSync(path.join(at, 'sounds'), { recursive: true });
    const mp3 = path.join(at, 'sounds', 'take-2.mp3');
    const r = spawnSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'lavfi', '-i', `aevalsrc=0.5*sin(2*PI*660*t)*lt(mod(t\\,1)\\,0.12):s=48000:d=${d.len}`, '-ac', '1', '-b:a', '48k', mp3], { encoding: 'utf8' });
    if (r.status !== 0) throw new Error('ffmpeg did not make the voice: ' + (r.error ? r.error.message : r.stderr));
    one(2, d, 'sounds/take-2.mp3', [[d.t0, 0]]);
  }
  fs.writeFileSync(path.join(at, 'recordings', 'takes.json'), JSON.stringify({ v: 1, key, next: takes.length + 1, takes }) + '\n');
  return { dir: at, name, takes: takes.map(t => ({ n: t.n, file: t.file, voice: t.voice, t0: t.t0, t1: t.t1 })) };
}
// the bench's take: 20 s from t 0 on no story in particular (the probe shifts it to the moment it starts)
const keptText = () => takeText(Object.assign(takeDoc({ key: '' }), { n: 1, voice: '', pairs: [] }));

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const A = process.argv.slice(2), arg = (f, d) => { const i = A.indexOf(f); return i >= 0 && A[i + 1] && !A[i + 1].startsWith('--') ? A[i + 1] : d; };
  if (A.includes('--copy')) {
    const dir = arg('--copy');
    if (!dir) { console.log('--copy needs the scenes folder'); process.exit(2); }
    const key = arg('--key', 'hello'), r = writeCopy(path.resolve(dir), { key, name: arg('--name', key + '-takes'), voice: A.includes('--voice') });
    console.log(`wrote ${r.dir}: ${r.takes.map(t => 'take ' + t.n + (t.voice ? ' (voice)' : '') + ' ' + t.t0 + ' to ' + t.t1 + ' s').join(', ')}; play it at #${key}&arr=${r.name}`);
  } else {
    const want = keptText(), rel = path.relative(ROOT, KEPT);
    if (A.includes('--check')) {
      let have = null;
      try { have = fs.readFileSync(KEPT, 'utf8'); } catch (e) { /* missing */ }
      if (have !== want) { console.log(`${rel} is ${have == null ? 'missing' : 'out of date'}: run node tools/takes/make.mjs`); process.exit(1); }
      console.log(`${rel} is current`);
    } else {
      fs.mkdirSync(path.dirname(KEPT), { recursive: true });
      fs.writeFileSync(KEPT, want);
      console.log(`wrote ${rel} (${want.length} bytes)`);
    }
  }
}
