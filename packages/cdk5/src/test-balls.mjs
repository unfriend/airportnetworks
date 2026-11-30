// Checks CDK5_BALLS (sets/balls.js, written by data/gen_balls.py): every protein the story draws has its balls, they
// decode, the counts match, the docked pairs still touch. A second, no browser; the generator's --check (a minute) runs
// too when its download cache is there (CDK5_BALLS_CACHE, or the folder given as the first argument).
// usage (from the repository root): node packages/cdk5/src/test-balls.mjs [cache folder]
import fs from 'fs';
import vm from 'vm';
import path from 'path';
import { execFileSync } from 'child_process';
import { fileURLToPath } from 'url';
const here = path.dirname(fileURLToPath(import.meta.url));
const ctx = { Buffer, module: undefined };
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(here, 'sets/data.js'), 'utf8') + '\nthis.CDK5_DATA = CDK5_DATA;', ctx);
vm.runInContext(fs.readFileSync(path.join(here, 'sets/cdata.js'), 'utf8') + '\nthis.CDATA = CDATA;', ctx);
vm.runInContext(fs.readFileSync(path.join(here, 'sets/balls.js'), 'utf8') + '\nthis.CDK5_BALLS = CDK5_BALLS;', ctx);
const C = ctx.CDATA, B = ctx.CDK5_BALLS;
let bad = 0;
const ok = (cond, what) => { if (!cond) { bad++; console.log('FAIL', what); } };
const dec = e => { const b = Buffer.from(e.b, 'base64'); return new Int16Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); };

// every protein a scene draws, and every pathway member
const want = new Set();
for (const k of C.SCENES) { const s = C.scene(k); for (const i of s.centre) want.add(i); for (const i of s.moved) want.add(i); }
for (const k in C.pathways) for (const i of C.pathways[k].members) want.add(i);
ok(want.size === 325, `325 distinct proteins asked (${want.size})`);
for (const i of want) ok(B.p[C.sym[i]] && B.p[C.sym[i]].i === i, `${C.sym[i]} (${i}) has balls`);
ok(Object.keys(B.p).length === B.totals.proteins, 'totals.proteins');
for (const s of ['CDK5', 'CDK5R1', 'CDK5R2', 'CAPN1', 'BDNF', 'NTRK2', 'SEMA4D', 'PLXNB1', 'NPAS4', 'MAPT']) ok(B.p[s], `the centre's ${s}`);

let balls = 0, kept = 0, len = 0, single = [];
for (const [s, e] of Object.entries(B.p)) {
  const q = dec(e);
  ok(q.length === 4 * e.n, `${s}: ${e.n} balls decode (${q.length / 4})`);
  ok(/^(AlphaFold v\d+|PDB \w{4} \w+|none)/.test(e.src) && /^[A-Z0-9]{6,10}$/.test(e.acc), `${s}: source and accession`);
  ok(e.kept <= e.len || e.src.startsWith('PDB'), `${s}: kept ${e.kept} of ${e.len}`);
  let mx = 0, sx = 0, sy = 0, sz = 0;
  for (let j = 0; j < e.n; j++) {
    const [x, y, z, r] = q.subarray(4 * j, 4 * j + 4);
    ok(Number.isFinite(x + y + z + r), `${s}: ball ${j} finite`);
    ok(e.one ? r >= 30 && r <= 600 : r >= 40 && r <= 200, `${s}: ball ${j} radius ${r / 10} A`);
    sx += x; sy += y; sz += z; mx = Math.max(mx, Math.hypot(x, y, z));
  }
  ok(mx < 30000, `${s}: within int16 (${mx})`);
  if (e.one) { single.push(s); ok(e.n === 1 && q[0] === 0 && q[1] === 0 && q[2] === 0, `${s}: one ball in the middle`); }
  else {
    ok(e.n >= 1 && Math.abs(e.n - e.kept / B.cut.perBall) <= Math.max(2, 0.1 * e.n) * (e.chains ? e.chains.length : 1), `${s}: about one ball per ${B.cut.perBall} residues (${e.n} for ${e.kept})`);
    ok(e.src.startsWith('PDB') || e.kept >= B.cut.minKept, `${s}: at least ${B.cut.minKept} kept`);
    kept += e.kept;
    // the balls' middle near the kept part's middle (balls weigh by group, not residue, so not exactly)
    ok(Math.hypot(sx, sy, sz) / e.n < 0.25 * mx + 50, `${s}: centred`);
  }
  balls += e.n; len += e.len;
}
ok(balls === B.totals.balls && kept === B.totals.kept && len === B.totals.residues, `totals: balls ${balls}, kept ${kept}, residues ${len}`);
ok(single.join() === B.totals.single.join(), 'totals.single');
// scene totals
for (const k of ['subunits', 'partners', 'ntrk2', 'sema', 'npas4', 'calpain', 'alzheimer']) {
  const s = C.scene(k), ids = new Set([...s.centre, ...s.moved]);
  let n = 0; for (const i of ids) n += B.p[C.sym[i]].n;
  ok(n === B.totals.scenes[k], `${k}: ${n} balls`);
}
// the docked pairs share a frame and still touch: some balls overlap, none sink deep into the other
const gap = (a, b) => {
  const qa = dec(B.p[a]), qb = dec(B.p[b]), oa = B.p[a].at, ob = B.p[b].at;
  let min = 1e9, deep = 0;
  for (let i = 0; i < qa.length; i += 4) for (let j = 0; j < qb.length; j += 4) {
    const d = Math.hypot(qa[i] + oa[0] - qb[j] - ob[0], qa[i + 1] + oa[1] - qb[j + 1] - ob[1], qa[i + 2] + oa[2] - qb[j + 2] - ob[2]) - qa[i + 3] - qb[j + 3];
    min = Math.min(min, d); if (d < -60) deep++;
  }
  return { min: min / 10, deep };
};
for (const [a, b, f] of [['CDK5', 'CDK5R1', '1H4L'], ['SEMA4D', 'PLXNB1', '3OL2']]) {
  ok(B.p[a].frame === f && B.p[b].frame === f && B.p[a].at && B.p[b].at, `${a} and ${b} share ${f}'s frame`);
  const g = gap(a, b);
  ok(g.min < 0, `${a} and ${b} touch (closest surfaces ${g.min.toFixed(1)} A)`);
  console.log(`${a} with ${b}: closest surfaces ${g.min.toFixed(1)} A apart, ${g.deep} ball pairs overlapping more than 6 A`);
}
ok(B.p.MAPT.chains && B.p.MAPT.chains.length === 10, "Tau's ten chains (two strands of five layers)");
console.log(`${Object.keys(B.p).length} proteins, ${balls} balls, ${kept} of ${len} residues kept, ${single.length} single; file ${(fs.statSync(path.join(here, 'sets/balls.js')).size / 1024).toFixed(0)} KB`);

// the generator's --check, when its download cache is here
const cache = process.argv[2] || process.env.CDK5_BALLS_CACHE;
if (cache && fs.existsSync(path.join(cache, 'afpdb'))) {
  try { execFileSync('python3', ['-I', path.join(here, 'data/gen_balls.py'), cache, '--check'], { stdio: 'pipe' }); console.log('gen_balls.py --check: current'); }
  catch (e) { bad++; console.log('FAIL gen_balls.py --check:', String(e.stdout || e.message).trim().split('\n').pop()); }
} else console.log('skipped gen_balls.py --check: no download cache (give its folder, or set CDK5_BALLS_CACHE)');
console.log(bad ? `${bad} failed` : 'all passed');
process.exit(bad ? 1 : 0);
