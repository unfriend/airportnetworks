// The story's numbers in Node: counted by sets/data.js, held against the story Back into the cell's own reading and against the model
// files. usage: node packages/ppicell3d/src/test-data.mjs
import fs from 'fs';
import path from 'path';
import { createRequire } from 'module';
import { fileURLToPath } from 'url';
const here = path.dirname(fileURLToPath(import.meta.url)), q = createRequire(import.meta.url), N = q('./sets/data.js'), t0 = Date.now(); while (!N.step(1000));
const F = N.facts, bad = [], ok = (c, m) => { console.log((c ? 'ok    ' : 'FAIL  ') + m); if (!c) bad.push(m); };
ok(F.N === 13460 && F.E === 141296, `the interactome: ${F.N} proteins, ${F.E} links`);
ok(F.s[0] + F.s[1] + F.s[2] + F.notC + F.unpl === F.E, `every link counted once: ${F.s} judged, ${F.notC} no contact, ${F.unpl} without an address`);
ok(F.g[2] <= F.s[2], `read generously no more are impossible: ${F.g[2]} of ${F.s[2]}`);
const file = n => { const b = fs.readFileSync(path.join(here, '..', 'data', n + '.bin')), l = b.readUInt32LE(4); return { h: JSON.parse(b.toString('utf8', 8, 8 + l)), arr(k, T) { const a = this.h.arrays[k]; return new T(b.buffer.slice(b.byteOffset + 8 + l + a.o, b.byteOffset + 8 + l + a.o + a.n * T.BYTES_PER_ELEMENT)); } }; };
const net = file('net'), P = N.P, S = N.S, ends = net.arr('ends', Uint16Array), v = net.arr('verdict', Uint8Array), pair = new Map(); for (let i = 0; i < P.E; i++) { pair.set(P.la[i] * 20000 + P.lb[i], i); pair.set(P.lb[i] * 20000 + P.la[i], i); }
let wrong = 0, none = 0; for (let i = 0; i < v.length; i++) { const e = pair.get(P.lProt[ends[2 * i]] * 20000 + P.lProt[ends[2 * i + 1]]); if (e === undefined) none++; else if (S.judge(e, false, true) !== v[i]) wrong++; }
ok(!none && !wrong, `${v.length} links drawn at home, each a link of the data under its own verdict (${none} not, ${wrong} wrong)`);
ok(net.h.arrays.home.n === 3 * P.L && net.h.arrays.map.n === 3 * P.N, 'a place for every protein in the map, a home for every address');
// each bead on the right side of the nucleus's cut and of the section: none in the open air before the cell
const cell = file('cell').h, by = net.h.by / 32767, H = net.arr('home', Int16Array); let out = 0; for (let l = 0; l < P.L; l++) { const d = [0, 1, 2].reduce((s, j) => s + H[3 * l + j] * by * cell.cut[j], 0) - cell.cut[3]; if (d > (P.lPlace[l] === 1 || P.lPlace[l] === 2 || P.lPlace[l] === 10 ? .5 : .06)) out++; } ok(out === 0, `no bead before the section (${out})`);
console.log(`${bad.length ? bad.length + ' failed' : 'all well'}, ${Date.now() - t0} ms`); process.exit(bad.length ? 1 : 0);
