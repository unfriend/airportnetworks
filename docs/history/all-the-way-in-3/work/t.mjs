import * as N from './places-numbers.mjs';
const B = N.BODY, um = 1e6, near = (a, b, e) => Math.abs(a - b) < e; let bad = 0;
const ok = (name, v) => { if (!v) bad++; console.log(v ? 'ok  ' : 'BAD ', name); };
console.log('skin', N.skin(-.033,.245).toFixed(4), 'wall mm', Object.values(B.wall).reduce((a,b)=>a+b,0).toFixed(1), 'dome top', (B.C[2]+B.Rd).toFixed(4), 'plan wall', ((N.skin(-.033,.245)-B.C[2]-B.Rd)*1000).toFixed(1));
for (const Z of [-3,-3.8,-3.9,-4,-4.07,-4.1,-4.25,-4.4,-4.5,-4.63,-4.95,-5.2,-5.44,-5.46,-6]) { const s=N.slab(Z); console.log(Z, ...Object.entries(s).map(([k,v])=>k+' '+v.toFixed(2))); }
console.log(N.LOB.width(-2.3), N.DNA.arc(50).p.map(v=>v.toFixed(1)));
ok('lobule0 = Fo = C + Rd - 6 lobules', B.lobule0.every((v, i) => v === B.Fo[i]) && near(B.lobule0[2], B.C[2] + B.Rd - 6e-3, 1e-9));
ok('our channels 5 um outside our plate, in LOB and CELL alike', N.LOB.channels.own.every((v, i) => near(Math.abs(v) * um, N.CELL.box[2] + 5, .01) && near(v * um, N.CELL.channels[i].z, 1e-6)));
let jump = 0, last = N.slab(7.3); for (let Z = 7.3; Z > -8.5; Z -= .001) { const s = N.slab(Z); for (const k in s) jump = Math.max(jump, Math.abs(s[k] - last[k])); last = s; }
ok('slab without a jump: at most ' + jump.toFixed(4) + ' units in 0.001 decades', jump < .01);
let foot = 1e9; for (let Z = -3; Z > -8.5; Z -= .01) { const u = Math.pow(10, Z) / 2 * um, s = N.slab(Z); foot = Math.min(foot, s.cut * u - N.CELL.walls.foot(.4 * u)); }
ok('S6 wall foot under S7 wall top by at least ' + foot.toFixed(2) + ' um', foot > .2);
console.log(bad ? bad + ' BAD' : 'all right'); process.exitCode = bad ? 1 : 0;
