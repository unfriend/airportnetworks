// The outdoors' own test: the way from the globe to the roof (wings/outside.js) and each level of the two outer wings with its own files and no others, as a view that comes straight there has it.
// usage: node packages/inside/src/test-outside.mjs [--way | --alone]        exits 1 on a failure; the last line sums it up
import path from 'node:path'; import { createRequire } from 'node:module'; import { fileURLToPath, pathToFileURL } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url)), root = path.join(here, '..', '..', '..'), { OUTSIDE: O } = createRequire(import.meta.url)('./wings/outside.js'), args = process.argv.slice(2); let bad = 0, n = 0;
const ok = (c, what, got) => { n++; if (!c) bad++; console.log(`${c ? 'ok  ' : 'FAIL'} ${what}${got === undefined ? '' : ': ' + got}`); }, deg = 180 / Math.PI;
if (!args.includes('--alone')) {
  for (const xr of [false, true]) {
    const who = xr ? 'headset' : 'page'; let near = 1e9, nearAt = 0, turn = 0, turnAt = 0, step = 0, stepAt = 0, last = null; const d = .01;
    for (let Z = xr ? O.AT.topXR : O.AT.top; Z > 1.9; Z -= d) {
      const P = O.pose(Z, { xr, eye: 1.6 }), E = O.eyeOf(P), gap = (Math.hypot(E[0], E[1] + O.R, E[2]) - O.R) / P.w * .45; if (gap < near) { near = gap; nearAt = Z; }
      if (last) { const t = O.apart(P.q, last.q) / d * .3; if (t > turn) { turn = t; turnAt = Z; } const s = Math.hypot(...P.f.map((v, i) => v - last.f[i])) / P.w; if (s > step) { step = s; stepAt = Z; } } last = P;
    }
    ok(turn < (xr ? 62 : 30), `${who}: the ball's turn at the usual speed, degrees a second${xr ? ' (which the hand holds to 28: under two seconds longer)' : ''}`, `${turn.toFixed(1)} at Z ${turnAt.toFixed(2)}`); ok(step < .1, `${who}: what is looked at goes evenly, view units a hundredth of a tenfold`, `${step.toFixed(3)} at Z ${stepAt.toFixed(2)}`);
    if (xr) ok(near > .65, `${who}: the ground from the seat, metres`, `${near.toFixed(2)} at Z ${nearAt.toFixed(2)}`);
  }
  { const V = O.toHall(O.dir(O.LAT, O.LON)); ok(Math.abs(V[1] - 1) < 1e-9, 'Vienna is on top of the hall\'s frame'); const s = O.toHall(O.sun); ok(Math.abs(Math.asin(s[1]) * deg - O.SUN[1]) < .01, 'the sun over Vienna, degrees', (Math.asin(s[1]) * deg).toFixed(1)); }
  // (where it is evening: the sun's height over some places; the night begins east of Vienna)
  { const up = (a, o) => Math.asin(O.dir(a, o).reduce((s, v, i) => s + v * O.sun[i], 0)) * deg, say = (w, a, o, lo, hi) => ok(up(a, o) > lo && up(a, o) < hi, `the sun over ${w}, degrees`, up(a, o).toFixed(0)); say('Lisbon', 38.7, -9.1, 35, 60); say('the Black Sea', 43, 35, 0, 14); say('Tehran', 35.7, 51.4, -8, 6); say('Delhi', 28.6, 77.2, -40, -10); }
}
if (!args.includes('--way')) {
  const tool = f => import(pathToFileURL(path.join(root, 'tools/lib', f)).href), { bundle } = await import('./wings/bundle.mjs'); await bundle();
  const srv = await (await tool('serve.mjs')).serve(root), b = await (await (await tool('browser.mjs')).chromium()).launch({ executablePath: process.env.CHROMIUM_PATH || undefined, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  for (const [w, k, Z] of [['vienna', 'globe', 5.9], ['vienna', 'region', 5.2], ['vienna', 'city', 3.6], ['vienna', 'park', 2.4], ['globe', 'world', 6.8]]) {
    const pg = await b.newPage({ viewport: { width: 320, height: 200 } }), errs = []; pg.on('pageerror', e => errs.push(e.message)); pg.on('console', m => { if (['error', 'warning'].includes(m.type()) && !/favicon|GL Driver|GPU stall/.test(m.text())) errs.push(m.text().slice(0, 300)); });
    await pg.goto(`${srv.url}packages/inside/src/wings/outside.html?only=${w}&alone=${k}`); await pg.waitForFunction('window.__ready === true', null, { timeout: 200000 }); const s = await pg.evaluate(z => { try { return window.__shot(z, {}); } catch (e) { return { bad: String(e.stack || e) }; } }, Z); errs.push(...await pg.evaluate(() => window.__errors)); if (s.bad) errs.push(s.bad);
    ok(!errs.length, `${w}:${k} is made and drawn with its own files alone`, errs.length ? errs[0].slice(0, 260) : `${s.calls} draws`); ok(s.calls > 0, `${w}:${k} shows`);
    // (airports pressed one after the other: a word that means the same on every device)
    if (k === 'world') { const a = await pg.evaluate(() => { const g = W_.globe, P = (s, c) => g.press(s, { air: c }), one = P('', 'VIE'), two = P(one, 'SYD'); __shot(6.8, { net: 1, sel: two, t: 9 }); __shot(6.8, { net: 1, sel: 'air:NOPE-VIE^', t: 9 }); return { one, two, off: P(one, 'VIE'), next: P(two, 'JFK'), up: g.say(one).turn, back: g.say(one + '^').turn, routes: g.say(one).routes, by: g.say(two).by, bad: g.say('map:GRB2').from, errs: __errors.length }; });
      ok(a.one === 'air:VIE' && a.two === 'air:VIE-SYD' && a.off === '' && a.next === 'air:JFK' && a.up === 'air:VIE^' && a.back === 'air:VIE' && a.bad === '' && !a.errs, 'airports pressed: chosen, a way between two, let go, towers', JSON.stringify(a)); ok(a.routes > 100 && a.by && a.by.length > 0, 'Vienna has its routes, and Sydney is a change away', `${a.routes}; by ${a.by}`); }
    await pg.close();
  }
  // (and whichever level is made first, the picture is the same: one goes to them from the hall too, from below)
  const pics = []; for (const order of ['globe,region,city,park', 'park,city,region,globe']) {
    const pg = await b.newPage({ viewport: { width: 320, height: 200 } }); await pg.goto(`${srv.url}packages/inside/src/wings/outside.html?only=vienna&order=${order}`); await pg.waitForFunction('window.__ready === true', null, { timeout: 200000 });
    pics.push(await pg.evaluate(() => [5.75, 4.6, 3.6, 3, 2.2].map(Z => { window.__shot(Z, { xr: 1, look: 'eye', pitch: -14 }); return window.__small(64, 40); }))); await pg.close();
  }
  [5.75, 4.6, 3.6, 3, 2.2].forEach((Z, i) => { let s = 0, l = 0; pics[0][i].forEach((v, j) => { s += Math.abs(v - pics[1][i][j]); l += v; }); const n = pics[0][i].length; ok(s / n < .6 && l / n > 70, `Z ${Z}: the same picture made from above and from below, 0 to 255 apart`, (s / n).toFixed(2)); });
  await b.close(); await srv.close();
}
console.log(bad ? `${n - bad} of ${n} checks passed, ${bad} FAILED` : `${n} of ${n} checks passed`); process.exit(bad ? 1 : 0);
