// dive-ft: writes the plan files (one job a group: open the dive once, then its ab steps). t: recording seconds (APP.t,
// story x 1.1); with play the measure starts about t + settle + 0.5 s. rounds 2 = ABBAABBA (4 stretches an arm).
// usage: node make.mjs [rounds]   (writes <group>.json beside this file)
// (review round, 3 December: each plan checks after its open that the overlay's dive runs (check-overlay.js), else the
// job fails there; E8 and C3 moved into the liver's late stretch, C4 and E10 kept inside the river)
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const here = path.dirname(fileURLToPath(import.meta.url)), R = +(process.argv[2] || 2), SET = 3;
const ab = (id, name, a, b, t, sec, play = true) => ({ cmd: 'ab', name, a, b, sec, rounds: R, settle: SET, t, play, id });
const G = {
  city: ['city: ramps, block lights, the lights, relief, clouds, the ceiling', [
    ab('E1', 'dive.ramps', true, false, 33.5, 18),
    ab('E2', 'dive.blocklight', true, false, 49.3, 8, false),
    ab('E3', 'dive.lights', true, false, 35.5, 18),
    ab('E4', 'dive.relief', true, false, 24, 20),
    ab('E5', 'dive.cloud', true, false, 58, 18),
    ab('C1', 'dive.dx', '', 'ramps,blocklight,lights,relief,shadows', 33.5, 20)]],
  skin: ['skin and liver: veil, fat, dome, shadows, two ceilings', [
    ab('E6', 'dive.veil', true, false, 90, 8),
    ab('E7', 'dive.fat', true, false, 90.5, 12),
    ab('E8', 'dive.dome', true, false, 104.5, 12),   // (around you the dome's branch covers 15 % of the view at 106, 94 % at 115: domeprobe.out)
    ab('E9', 'dive.shadows', true, false, 80, 18),
    ab('C2', 'dive.dx', '', 'veil,dome,fat,shadows,stage', 82, 20),
    ab('C3', 'dive.dx', '', 'dome,fat', 104.5, 12)]],   // (the liver's own: veil over by 98, 61 points; ends before the lobules at 120.45)
  river: ['river and park: shadows, the river ceiling', [
    ab('E10', 'dive.shadows', true, false, 23, 10),   // (to 36.5: the river ends at 36.85)
    ab('E11', 'dive.shadows', true, false, 60, 16),
    ab('C4', 'dive.dx', '', 'relief,shadows,lights,ramps', 22, 11)]],   // (25.5 to 36.5; ramps and lights act from 31.6, the city's ground drawn from Z 5.1)
  cell: ['cell and nucleus: rounded mitochondria', [
    ab('E12', 'dive.mito', 6, 0, 162, 16),
    ab('E13', 'dive.mito', 6, 0, 182, 20)]],
  chromatin: ['chromatin: the spools', [
    ab('E14', 'dive.spool', true, false, 207, 18)]],
};
const W = { occl: 'off', auto: false, hz: 120, fps: false, fov: 'story' };
for (const [k, [what, steps]] of Object.entries(G)) {
  const each = s => 4 * R * (s.sec + SET + 2.5);   // (the trial: 15.5 s a stretch of 10 s with settle 3)
  const secs = steps.reduce((n, s) => n + each(s), 0);
  const plan = { v: 1, label: ('dive-ft: ' + what).slice(0, 80), need: 'xr', limit: Math.min(3600, Math.round(secs + 400)), ttl: 21600, adb: true, with: W,
    steps: [{ cmd: 'open', story: 'dive' }, { cmd: 'script', file: 'check-overlay.js', limit: 30 }].concat(steps.map(s => { const o = Object.assign({}, s); delete o.id; return o; })) };
  fs.writeFileSync(path.join(here, k + '.json'), JSON.stringify(plan, null, 1) + '\n');
  console.log(`${k}.json: ${steps.map(s => `${s.id} ${s.name} ${JSON.stringify(s.a)}/${JSON.stringify(s.b)} t ${s.t} sec ${s.sec}${s.play ? '' : ' still'} ~${Math.round(each(s))} s`).join('; ')}; about ${Math.round(secs / 60 * 10) / 10} min + the open`);
}
