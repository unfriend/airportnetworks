// The outdoors' own test: the way from the globe to the roof (wings/outside.js) and each level of the two outer wings with its own files and no others, as a view that comes straight there has it.
// and the house as it comes and goes over a real room: no picture of its way changes by a jump.
// usage: node packages/inside/src/test-outside.mjs [--way | --alone | --house]        exits 1 on a failure; the last line sums it up
import fs from 'node:fs'; import path from 'node:path'; import os from 'node:os'; import { spawnSync } from 'node:child_process'; import { createRequire } from 'node:module'; import { fileURLToPath, pathToFileURL } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url)), root = path.join(here, '..', '..', '..'), { OUTSIDE: O } = createRequire(import.meta.url)('./wings/outside.js'), args = process.argv.slice(2); let bad = 0, n = 0;
const ok = (c, what, got) => { n++; if (!c) bad++; console.log(`${c ? 'ok  ' : 'FAIL'} ${what}${got === undefined ? '' : ': ' + got}`); }, deg = 180 / Math.PI;
if (!args.includes('--alone') && !args.includes('--house')) {
  for (const xr of [false, true]) {
    const who = xr ? 'headset' : 'page'; let near = 1e9, nearAt = 0, turn = 0, turnAt = 0, step = 0, stepAt = 0, last = null; const d = .01;
    for (let Z = xr ? O.AT.topXR : O.AT.top; Z > 1.9; Z -= d) {
      const P = O.pose(Z, { xr, eye: 1.6 }), E = O.eyeOf(P), gap = (Math.hypot(E[0], E[1] + O.R, E[2]) - O.R) / P.w * .45; if (gap < near) { near = gap; nearAt = Z; }
      if (last) { const t = O.apart(P.q, last.q) / d * .3; if (t > turn) { turn = t; turnAt = Z; } const s = Math.hypot(...P.f.map((v, i) => v - last.f[i])) / P.w; if (s > step) { step = s; stepAt = Z; } } last = P;
    }
    ok(turn < (xr ? 62 : 30), `${who}: the ball's turn at the usual speed, degrees a second${xr ? ' (which the hand holds to 28: under two seconds longer)' : ''}`, `${turn.toFixed(1)} at Z ${turnAt.toFixed(2)}`); ok(step < .1, `${who}: what is looked at goes evenly, view units a hundredth of a tenfold`, `${step.toFixed(3)} at Z ${stepAt.toFixed(2)}`);
    if (xr) ok(near > .65, `${who}: the ground from the seat, metres`, `${near.toFixed(2)} at Z ${nearAt.toFixed(2)}`);
    // (outdoors the whole view stands further off at the same angles, clouds and all behind the panel, which hangs a metre off: a ball that grew went through it)
    if (xr) { let least = 9, at = 0, jump = 0, was = 0; for (let l = 0; l < 6.95; l += .02) { const k = O.stands(l); if (was) jump = Math.max(jump, Math.abs(k / was - 1)); was = k; if (l < 2.1) continue; const P = O.pose(O.z(l), { xr }), E = O.eyeOf(P), m = (Math.hypot(E[0], E[1] + O.R, E[2]) - O.R * (l > 6 ? 1.012 : 1)) / P.w * .45 * k; if (m < least) { least = m; at = l; } }
      ok(least > 2.15 && O.stands(.02) === 1 && O.stands(.9) === 1, 'headset: outdoors nothing nearer than the panel, metres; in the hall a metre is a metre', `${least.toFixed(2)} at lw ${at.toFixed(2)}`); ok(jump < .035, 'headset: and it goes there evenly, a fiftieth of a tenfold', `${(100 * jump).toFixed(1)} per cent`); }
  }
  { const V = O.toHall(O.dir(O.LAT, O.LON)); ok(Math.abs(V[1] - 1) < 1e-9, 'Vienna is on top of the hall\'s frame'); const s = O.toHall(O.sun); ok(Math.abs(Math.asin(s[1]) * deg - O.SUN[1]) < .01, 'the sun over Vienna, degrees', (Math.asin(s[1]) * deg).toFixed(1)); }
  // (where it is evening: the sun's height over some places; the night begins east of Vienna)
  { const up = (a, o) => Math.asin(O.dir(a, o).reduce((s, v, i) => s + v * O.sun[i], 0)) * deg, say = (w, a, o, lo, hi) => ok(up(a, o) > lo && up(a, o) < hi, `the sun over ${w}, degrees`, up(a, o).toFixed(0)); say('Lisbon', 38.7, -9.1, 35, 60); say('the Black Sea', 43, 35, 0, 14); say('Tehran', 35.7, 51.4, -8, 6); say('Delhi', 28.6, 77.2, -40, -10); }
  // (the five old trees on the meadow, whose shade is in its picture, models/meadow.mjs: one of their two forms stands over it at every height. At the park's own stop there was the shade and no tree)
  { const { read } = await import(pathToFileURL(path.join(root, 'tools/forms/pack.mjs')).href), { OURS } = await import('./models/meadow.mjs'), C = read(fs.readFileSync(path.join(here, '../data/grove.bin'))).crowds, near = (p, t) => Math.hypot(p[0] - t.e, p[2] + t.n) < .2, gaps = [];
    for (const t of OURS) { const W = []; for (const [k, off] of [['a', .12], ['o', .3]]) { const c = C['grove.at.' + k], P = c.pos || c.arrays.iPos, w = c.win || c.arrays.iWin; for (let i = 0; i < c.n; i++) if (near([P[4 * i], 0, P[4 * i + 2]], t)) W.push([w[2 * i] - off, w[2 * i + 1]]); } for (let Z = 2.85; Z > .4; Z -= .01) if (!W.some(w => w[0] >= Z && w[1] <= Z)) { gaps.push(`${t.e}, ${t.n} at ${Z.toFixed(2)}`); break; } }
    ok(!gaps.length, 'each old tree on the meadow stands over its own shade at every height', gaps.join('; ') || undefined); }
}
if (!args.includes('--way') && !args.includes('--house')) {
  const tool = f => import(pathToFileURL(path.join(root, 'tools/lib', f)).href), { bundle } = await import('./wings/bundle.mjs'), made = await bundle(); process.on('exit', () => fs.writeFileSync(made, ''));   // (emptied when done: what lies in the folder counts towards the package's 64 MB)
  const srv = await (await tool('serve.mjs')).serve(root), b = await (await (await tool('browser.mjs')).chromium()).launch({ executablePath: process.env.CHROMIUM_PATH || undefined, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  for (const [w, k, Z] of [['vienna', 'globe', 5.9], ['vienna', 'region', 5.2], ['vienna', 'city', 3.6], ['vienna', 'park', 2.4], ['globe', 'world', 6.8]]) {
    const pg = await b.newPage({ viewport: { width: 320, height: 200 } }), errs = []; pg.on('pageerror', e => errs.push(e.message)); pg.on('console', m => { if (['error', 'warning'].includes(m.type()) && !/favicon|GL Driver|GPU stall/.test(m.text())) errs.push(m.text().slice(0, 300)); });
    await pg.goto(`${srv.url}packages/inside/src/wings/outside.html?only=${w}&alone=${k}`); await pg.waitForFunction('window.__ready === true', null, { timeout: 200000 }); const s = await pg.evaluate(z => { try { return window.__shot(z, {}); } catch (e) { return { bad: String(e.stack || e) }; } }, Z); errs.push(...await pg.evaluate(() => window.__errors)); if (s.bad) errs.push(s.bad);
    ok(!errs.length, `${w}:${k} is made and drawn with its own files alone`, errs.length ? errs[0].slice(0, 260) : `${s.calls} draws`); ok(s.calls > 0, `${w}:${k} shows`);
    // (airports pressed one after the other: a word that means the same on every device)
    if (k === 'world') { const late = await pg.evaluate(() => { const L = []; W_.globe.set.group.traverse(o => { if (o.isGroup ? o.renderOrder : o.renderOrder >= 10) L.push(o.name || o.type); }); return L; }); ok(!late.length, 'nothing of the globe is drawn after the names, the panel and the pointer', late.join()); }
    if (k === 'world') { const a = await pg.evaluate(() => { const g = W_.globe.net, P = (s, c) => g.next(s, g.find(c)), one = P('', 'VIE'), two = P(one, 'SYD'), draw = sel => __shot(6.8, { net: 1, sel, t: 9 }); for (const s of [one, two, 'air:NOPE-VIE', 'air:^', 'map:GRB2', '']) draw(s); return { one, two, next: P(two, 'JFK'), same: P(one, 'VIE'), by: g.between(two).slice(1, -1).map(i => g.name(i)[1]), none: g.between('air:VIE'), odd: g.between('air:NOPE-VIE'), errs: __errors.length }; });
      ok(a.one === 'air:VIE' && a.two === 'air:VIE-SYD' && a.next === 'air:JFK' && a.same === 'air:VIE' && a.none === null && a.odd === null && !a.errs, 'airports pressed one after the other: chosen, the way between two, begun anew', JSON.stringify(a)); ok(a.by.length > 0, 'Sydney is a change away from Vienna', a.by.join()); }
    await pg.close();
  }
  // (and whichever level is made first, the picture is the same: one goes to them from the hall too, from below)
  const pics = []; for (const order of ['globe,region,city,park', 'park,city,region,globe']) {
    const pg = await b.newPage({ viewport: { width: 320, height: 200 } }); await pg.goto(`${srv.url}packages/inside/src/wings/outside.html?only=vienna&order=${order}`); await pg.waitForFunction('window.__ready === true', null, { timeout: 200000 });
    pics.push(await pg.evaluate(() => [5.75, 4.6, 3.6, 3, 2.2].map(Z => { window.__shot(Z, { xr: 1, look: 'eye', pitch: -14 }); return window.__small(64, 40); })));
    // (what the story asks for at a height is all it makes there, sets/wings.js `busy`: with that much and no more, all of it must show. Somebody who came up out of the hall once stood in a grey void)
    if (order[0] === 'p') { const { default: D } = await import('./wings/vienna.mjs'), W = Object.fromEntries(Object.entries(D.widths).map(([k, s]) => [k, s.lw])), R = await pg.evaluate(W => { const V = W_.vienna, all = { ...V.up }, L = []; for (const xr of [0, 1]) for (let lw = .45; lw < 5.7; lw += .15) { const need = Object.keys(W).filter(k => lw < W[k][0] && lw > W[k][3]); Object.assign(V.up, all); __shot(lw + .3, { xr }); const full = Object.keys(W).filter(k => V.on[k]); for (const k in all) V.up[k] = need.includes(k); const s = __shot(lw + .3, { xr }), dark = full.filter(k => !V.on[k] && lw < W[k][0]);   // (the town from over 70 km is a speck in the region, which has one of its own)
 if (dark.length || !s.calls) L.push(`${xr ? 'headset' : 'page'} ${lw.toFixed(2)}: ${dark.join('+') || 'nothing drawn'}`); } Object.assign(V.up, all); return L; }, W);
      ok(!R.length, 'with only what a height asks for, all shows that would with everything made, from the roof to Austria', R.length ? R.join(', ') : undefined); }
    await pg.close();
  }
  [5.75, 4.6, 3.6, 3, 2.2].forEach((Z, i) => { let s = 0, l = 0; pics[0][i].forEach((v, j) => { s += Math.abs(v - pics[1][i][j]); l += v; }); const n = pics[0][i].length; ok(s / n < .6 && l / n > 70, `Z ${Z}: the same picture made from above and from below, 0 to 255 apart`, (s / n).toFixed(2)); });
  await b.close(); await srv.close();
}
// (over a real room the house goes in one order, tied to the width: the ceiling up and out of the picture, the walls into the floor, the floor in to the two stones. A thing put away at a threshold shows as one picture that
// changes far more than those beside it. The test page draws the room but does not say it is one, LOOK.o.ar: said here, or the park outside stands as in a closed headset and goes by a switch)
if (!args.includes('--way') && !args.includes('--alone')) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'house-')), r = spawnSync(process.execPath, [path.join(here, 'look.mjs'), '--way', 'hall', '--from=.44', '--to=.04', '--step', '.01', '--headset', '--ar', '--size', '480x320', '--out', dir, '--eval', "Object.defineProperty(LOOK.o, 'ar', { configurable: true, get: () => true, set() {} })"], { cwd: root, encoding: 'utf8' });
  let L = []; try { L = JSON.parse(fs.readFileSync(path.join(dir, 'report.json'), 'utf8')); L = Array.isArray(L) ? L : L.frames || L.R || []; } catch (e) { console.log((r.stderr || r.stdout || '').slice(-600)); }
  let most = 0, at = 0; for (let i = 1; i < L.length; i++) { const k = L[i].mean / Math.max(.004, ...[i - 2, i - 1, i + 1, i + 2].filter(j => j > 0 && j < L.length).map(j => L[j].mean)); if (k > most) { most = k; at = L[i].lw; } }
  ok(L.length > 35 && most < 1.5, 'over a real room the house comes and goes without a jump: the greatest change from one hundredth to the next against its neighbours', `${most.toFixed(2)} times at lw ${at.toFixed(2)}`);
}
console.log(bad ? `${n - bad} of ${n} checks passed, ${bad} FAILED` : `${n} of ${n} checks passed`); process.exit(bad ? 1 : 0);
