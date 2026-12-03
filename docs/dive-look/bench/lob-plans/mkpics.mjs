import fs from 'fs';
const W = { occl: 'off', auto: false, hz: 120, fps: false, fov: 'story' };
const sets = (o) => ({ cmd: 'script', code: Object.entries(o).map(([k, v]) => `api.ab(${JSON.stringify(k)}, ${JSON.stringify(v)});`).join(' ') + ' return {set: ' + JSON.stringify(o) + '};', limit: 10 });
const P = [ [139, { 'dive.off': '', 'dive.lod': 0.12 }, 'ship139'], [139, { 'dive.off': 'rooms' }, 'rooms139'], [139, { 'dive.off': 'faces' }, 'faces139'], [139, { 'dive.off': 'lobule' }, 'lobule139'],
  [139, { 'dive.off': '', 'dive.lod': 0.06 }, 'lod006_139'], [139, { 'dive.lod': 0 }, 'lod0_139'], [128, { 'dive.off': '', 'dive.lod': 0.12 }, 'ship128'], [128, { 'dive.off': 'body,liver' }, 'bodyliver128'],
  [150, { 'dive.off': '', 'dive.lod': 0.12 }, 'ship150'], [150, { 'dive.off': 'rooms' }, 'rooms150'] ];
const steps = [{ cmd: 'open', story: 'dive' }, { cmd: 'script', file: 'check-fp.js', limit: 30 }];
for (const [t, o] of P) steps.push(sets(o), { cmd: 'seek', t, play: false }, { cmd: 'wait', sec: 4 }, { cmd: 'pic', w: 960 });
steps.push(sets({ 'dive.off': '', 'dive.lod': 0.12 }));
fs.writeFileSync('pics.json', JSON.stringify({ v: 1, label: 'dive-lob: pictures of the lobules, each cost switched off', need: 'xr', limit: 900, ttl: 3600, adb: false, with: W, steps }, null, 1) + '\n');
console.log(P.map(p => p[2]).join(' '));
