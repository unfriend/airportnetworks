// Pictures of any place on the ways, and a whole way down and up in steps, to judge the hand-overs by.
//   node packages/inside/src/look.mjs --at w.liver --lw=-4,-4.5 [--look open]       one picture a width
//   node packages/inside/src/look.mjs --way w.liver [--from=.02 --to=-8.7] [--step .02] [--back] [--twist 120]      every step a frame: f00000.jpg ..., sheet.jpg, report.txt (what leaps from one to the next)
//   node packages/inside/src/look.mjs --ride hall@.02,w.liver@-4 [--pace normal] [--fps 15]                     as the hand rides it, in seconds
// --headset: as an eye at the headset's seat sees it. --panel: the page with its panel. --size 960x600. --out <folder>. --twist: the base turned by so many degrees and the view with it: from the
// organ's surface down the pictures must be the same as without. --eval '<js>' runs in the story first. Pictures go outside the repository: give --out
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { args } from '../../../tools/lib/args.mjs';
import { start } from '../../../tools/story/page.mjs';
const { values: V } = args({ tool: 'packages/inside/src/look.mjs', usage: ['node packages/inside/src/look.mjs --at <end> --lw <lw,..>', 'node packages/inside/src/look.mjs --way <end> [--from <lw> --to <lw>]', 'node packages/inside/src/look.mjs --ride <end@lw,..>'], about: 'Pictures of places and whole ways of Inside us.', flags: {
  at: { type: 'string', value: '<ends>', help: 'places, by commas: hall, w.liver, m.nose.virus' }, lw: { type: 'string', value: '<lw,..>', help: 'at which widths' }, way: { type: 'string', value: '<end>', help: 'the whole way to this end' }, ride: { type: 'string', value: '<end@lw,..>', help: 'a ride from the first place to the next ...' },
  from: { type: 'number', value: '<lw>', help: 'from (.02)' }, to: { type: 'number', value: '<lw>', help: 'to (its end)' }, step: { type: 'number', over: 0, value: '<lw>', default: .02, help: 'how far a frame' }, back: { type: 'boolean', help: 'and back up' }, twist: { type: 'number', value: '<deg>', default: 0, help: 'the base turned' }, turn: { type: 'number', value: '<deg>', default: 0, help: 'by hand' }, tilt: { type: 'number', value: '<deg>', default: 0, help: 'by hand' },
  late: { type: 'boolean', help: 'a ride: the levels are made while it rides, not before' }, look: { type: 'string', value: '<closed|open|glass>', help: 'the switch' }, net: { type: 'boolean', help: 'the network switch' }, pace: { type: 'string', value: '<calm|normal|quick>', default: 'normal', help: 'a ride\'s speed' }, fps: { type: 'number', over: 0, value: '<n>', default: 15, help: 'a ride\'s frames a second' },
  headset: { type: 'boolean', help: 'as in a headset' }, ar: { type: 'boolean', help: 'over a drawn room' }, panel: { type: 'boolean', help: 'the page with its panel' }, size: { type: 'string', value: '<WxH>', default: '960x600', help: 'the picture' }, scale: { type: 'number', value: '<n>', default: 1, help: 'pixels a pixel' }, lens: { type: 'number', value: '<0..3>', default: 3, help: 'the page\'s lens' },
  out: { type: 'string', value: '<dir>', help: 'where' }, eval: { type: 'string', value: '<js>', help: 'run in the story first' }, parts: { type: 'boolean', help: 'with --at: what each thing of a set draws' }, mp4: { type: 'boolean', help: 'the frames as way.mp4 too' }, every: { type: 'number', value: '<n>', help: 'the sheet: each nth frame' }, cols: { type: 'number', value: '<n>', default: 6, help: 'the sheet\'s columns' }, cw: { type: 'number', value: '<px>', default: 320, help: 'the sheet\'s tiles' },
} });
if (!V.out) { console.log('--out <folder>: pictures stay outside the repository'); process.exit(2); }
const [w, h] = V.size.split('x').map(Number), out = path.resolve(V.out), t0 = Date.now(); fs.mkdirSync(out, { recursive: true });
const app = await start(), pg = await app.page('inside', { w, h, scale: V.scale, bare: !V.panel, lens: V.lens, headset: V.ar ? 'ar' : V.headset ? 'vr' : '' });
const done = async code => { await app.end(); if (pg.errors.length) console.log('THE PAGE SAID\n' + pg.errors.join('\n').slice(0, 4000)); process.exit(pg.errors.length ? 1 : code); };
if (pg.dead) await done(1);
// (in the story: a place stood at, drawn until nothing is on its way, and its picture; ahead: seconds that pass)
await pg.put('__b', (k, given) => {
  /* global updateSets:writable, XR, xrLifeHome, xrPanelPose, panelTick, APP, BODY, X, HAND, TREE, bodyJump, bodyStand, renderAll, GL, XS, frame, ROOT, LOOKS, TRIP */
  // (a build during a long film would be taken for a new version, and the story swapped under the film: the old one's pictures shut while they are on show)
  HOST.swap = () => {}; if (APP.mode !== 'explore') APP.enterExplore(); APP.playing = false; if (given.look) { X.look = given.look; BODY.open = +(given.look === 'open'); BODY.glass = +(given.look === 'glass'); } X.net = !!given.net; BODY.net = +X.net; HAND.speed = given.pace; BODY.test = true;
  // (in a headset the panel hangs at the story's own place, xrLifeHome, and the scale of sizes to the right: page.mjs hangs the panel at the engine's default, which stood before the woman in every picture until 27 December)
  if (given.headset && XR.panelGroup) { xrLifeHome(); xrPanelPose(XR.panelHome.p, XR.panelHome.yaw); const M = XR.main.mesh; let was = M.visible; Object.defineProperty(M, 'visible', { get: () => was, set(v) { was = v; if (v) for (const P of XR.panels) if (P !== XR.main && P !== XR.foot) { P.want = true; for (const c of P.mesh.parent.children) c.visible = true; P.last = ''; panelTick(P, performance.now(), true); } } }); }
  // (and every step of the sets runs as in a session, with the rig and the boards where a headset has them, and never where the page has them: a name asks whether a board lies on its place, sets/tags.js, and stood under it in every such picture)
  if (given.headset) { const up0 = updateSets; let due = 0; updateSets = function (S, t, dt, story) { if (!XR.on) { due += dt || 0; return; } const L = [XR.main, XR.foot].filter(Boolean).map(P => P.mesh), was = L.map(m => m.visible); for (const m of L) m.visible = true; try { return up0.call(this, S, t, dt || due, story); } finally { due = 0; L.forEach((m, i) => { m.visible = was[i]; }); } }; }
  const keep = [], c = document.createElement('canvas'); c.width = 320; c.height = 200; const x = c.getContext('2d', { willReadFrequently: true }), TX = 32, TY = 20;
  const o = {
    end: e => TREE.rail(e).bottom, home: () => TREE.home, busy: () => k.busy() || (BODY.wait && BODY.wait()),
    stand(e, lw) { bodyStand(e, lw, given.twist); if (given.turn || given.tilt) { HAND.turn(given.turn, given.tilt); for (let i = 0; i < 90; i++) HAND.step(1 / 60); } }, go(e, lw) { HAND.go(e, lw); }, riding: () => HAND.riding || HAND.left > 1e-4, where: () => [HAND.end, HAND.lw],
    // (what each set on show draws, in thousands of triangles)
    sets() { const o = {}; for (const n in GL.sets) { let q = 0, by = []; GL.sets[n].group.traverseVisible(m => { const g = m.geometry; if (!g || !m.material || m.material.visible === false) return; const all = g.index ? g.index.count : g.attributes.position ? g.attributes.position.count : 0; const c = Math.min(g.drawRange.count, all) / 3 * (g.isInstancedBufferGeometry ? Math.min(g.instanceCount, 1e7) : m.isInstancedMesh ? m.count : 1); q += c; by.push([m.name || ((m.material.name || '').replace('fx-', '') + (m.material.uniforms && m.material.uniforms.uKind ? ' ' + m.material.uniforms.uKind.value : '')) || '?', Math.round(c / 100) / 10]); }); if (q > 50) o[n] = Math.round(q / 100) / 10 + (given.parts ? ' (' + by.sort((a, b) => b[1] - a[1]).slice(0, 14).map(b => b.join(' ')).join('; ') + ')' : ''); } return o; },
    async shot(dt, jpg) {
      while (dt > .051) { HAND.step(.05); dt -= .05; }   // (the hand takes no longer step than that: a ride of ten frames a second would go at half its speed)
      const st = k.draw(null, dt), gl = document.querySelector('#gl'); x.fillStyle = '#000'; x.fillRect(0, 0, 320, 200); x.drawImage(gl, 0, 0, 320, 200); const q = x.getImageData(0, 0, 320, 200).data, r = { calls: st.calls, tris: st.tris, lw: HAND.lw, at: HAND.rail.id }, p = keep[0];
      if (p) { const t = new Float64Array(TX * TY); let sum = 0; for (let i = 0, n = 0; i < q.length; i += 4, n++) { const m = (Math.abs(q[i] - p[i]) + Math.abs(q[i + 1] - p[i + 1]) + Math.abs(q[i + 2] - p[i + 2])) / 765; sum += m; t[Math.floor((n % 320) / 10) + TX * Math.floor(Math.floor(n / 320) / 10)] += m / 100; } r.mean = sum / 64000; r.t = Array.from(t, v => Math.round(v * 1e4) / 1e4); } keep[0] = q;
      if (jpg) { k.draw(null, .0001); const bl = await new Promise(f => gl.toBlob(f, 'image/jpeg', .93)), u = new Uint8Array(await bl.arrayBuffer()); let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode.apply(null, u.subarray(i, i + 32768)); r.jpg = btoa(s); } return r;
    },
  }; if (given.eval) eval(given.eval); return o;
}, { headset: !!(V.headset || V.ar), look: V.look, net: V.net, pace: V.pace, twist: V.twist, turn: V.turn, tilt: V.tilt, eval: V.eval, parts: V.parts });
const settle = async () => { let calm = 0; for (let i = 0; i < 3000; i++) { const b = await pg.p.evaluate(() => { window.__k.draw(null, .03); return window.__b.busy(); }); calm = b ? 0 : calm + 1; if (calm > 5) return; await pg.p.evaluate(() => new Promise(r => setTimeout(r, 15))); } console.log('something of this place was still on its way after 3000 frames'); };
const stand = (e, lw) => pg.p.evaluate(([e, lw]) => window.__b.stand(e, lw), [e, lw]), frame = async (dt, file) => { const r = await pg.p.evaluate(([dt, j]) => window.__b.shot(dt, j), [dt, !V.panel]); if (V.panel) await pg.p.screenshot({ path: file, type: 'jpeg', quality: 93 }); else fs.writeFileSync(file, Buffer.from(r.jpg, 'base64')); delete r.jpg; return r; };
const R = [], tiles = [], name = i => path.join(out, `f${String(i).padStart(5, '0')}.jpg`);
if (V.at) {
  for (const e of V.at.split(',')) for (const lw of (V.lw || 'end').split(',').map(v => (v === 'end' ? null : Number(v)))) {
    const l = lw === null ? await pg.p.evaluate(e => (e === 'hall' ? window.__b.home() : window.__b.end(e)), e) : lw; await stand(e, l); await settle(); for (let i = 0; i < (V.net ? 80 : 6); i++) await pg.p.evaluate(d => window.__k.draw(null, d), V.net ? .05 : .3);   // (1.8 s: a name takes a second to come)
    const f = path.join(out, `${e}_${l}${V.look ? '_' + V.look : ''}${V.headset ? '_hs' : ''}${V.ar ? '_ar' : ''}${V.twist ? '_t' + V.twist : ''}.jpg`), r = await frame(.016, f); tiles.push({ file: f, label: `${e} ${l}: ${r.calls} draws, ${Math.round(r.tris / 1000)}k` }); console.log(`${f}: ${r.calls} draws, ${Math.round(r.tris / 1000)}k triangles; ${Object.entries(await pg.p.evaluate(() => window.__b.sets())).map(([k, v]) => `${k} ${v}`).join(', ')}`);
  }
  if (tiles.length > 1) console.log(await app.sheet(tiles, path.join(out, 'sheet.jpg'), Math.min(V.cols, tiles.length), V.cw)); await done(0);
}
if (V.way) {
  const a = V.from === undefined ? .02 : V.from, b = V.to === undefined ? await pg.p.evaluate(e => window.__b.end(e), V.way) : V.to, L = []; for (let i = 0, n = Math.round(Math.abs(b - a) / V.step); i <= n; i++) L.push(a + (b - a) * i / n); if (V.back) L.push(...L.slice(0, -1).reverse());
  // (everything the way needs is fetched and built first: the pictures are judged, not the loading)
  for (const l of L.filter((v, i) => i % 8 === 0).concat(L[L.length - 1], L[0])) { await stand(V.way, l); await settle(); }
  for (let i = 0; i < L.length; i++) { await stand(V.way, L[i]); const r = await frame(1 / 30, name(i)); r.lw = L[i]; R.push(r); if (i % 50 === 49) console.error(`frame ${i + 1} of ${L.length}`); }
} else if (V.ride) {
  const S = V.ride.split(',').map(t => { const [e, l] = t.split('@'); return [e, l === undefined ? null : Number(l)]; }); let i = 0;
  // (what the ways need is there first, as for --way: here a picture takes seconds and the building gets a few milliseconds of each, so a ride would stand for minutes before a level; --late: as it comes)
  if (!V.late) for (const [e, l] of S) { const to = l === null ? await pg.p.evaluate(e => window.__b.end(e), e) : l; if (to < -.6) for (let q = -.6; q > to - .5; q -= .5) { await stand(e, Math.max(q, to)); await settle(); } }
  await stand(S[0][0], S[0][1] === null ? .02 : S[0][1]); await settle();
  for (const [e, l] of S.slice(1)) { await pg.p.evaluate(([e, l]) => window.__b.go(e, l === null ? window.__b.end(e) : l), [e, l]); for (let k = 0; k < 4000; k++) { R.push(await frame(1 / V.fps, name(i++))); if (i % 50 === 0) console.error(`frame ${i}: lw ${R[i - 1].lw.toFixed(2)} ${R[i - 1].at}`); if (!await pg.p.evaluate(() => window.__b.riding())) break; } }
} else { console.log('--at, --way or --ride'); await done(2); }
// ---- what leaps: a frame that changes far more than those about it, the whole picture or one tile of it
const mid = l => { l = l.slice().sort((x, y) => x - y); return l.length ? l[l.length >> 1] : 0; }, bad = [], N = R.length, TX = 32;
for (let i = 1; i < N; i++) {
  const near = []; for (let j = i - 4; j <= i + 4; j++) if (j !== i && j > 0 && R[j]) near.push(R[j]); const m = mid(near.map(r => r.mean)), r = R[i]; if (r.mean > 2.5 * m && r.mean > .004) bad.push([i, r.mean / Math.max(m, 1e-4) * r.mean, `the whole picture changes by ${r.mean.toFixed(4)}, ${(r.mean / Math.max(m, 1e-4)).toFixed(1)} times its neighbours`]);
  let n = 0, at = 0, top = 0; for (let k = 0; k < r.t.length; k++) if (r.t[k] > .07) { let q = 0; for (const s of near) if (s.t[k] > q) q = s.t[k]; if (r.t[k] > 5 * q) { n++; if (r.t[k] > top) { top = r.t[k]; at = k; } } } if (n) bad.push([i, top * 2, `${n} tiles leap, the worst by ${top.toFixed(3)} at ${Math.round((at % TX + .5) / TX * w)}, ${Math.round((Math.floor(at / TX) + .5) / 20 * h)} px`]);
}
const say = [`${N} frames, ${V.way || V.ride}, ${w}x${h}${V.headset ? ', headset' : ''}${V.twist ? ', base turned ' + V.twist : ''}: draws to ${Math.max(...R.map(r => r.calls))}, triangles to ${Math.round(Math.max(...R.map(r => r.tris)) / 1000)}k (at lw ${R.reduce((a, r) => (r.tris > a.tris ? r : a)).lw.toFixed(2)})`, ...bad.map(([i, , t]) => `  f${String(i).padStart(5, '0')} lw ${R[i].lw.toFixed(2)} ${R[i].at}: ${t}`), bad.length ? '' : 'nothing leaps'];
fs.writeFileSync(path.join(out, 'report.txt'), say.join('\n') + '\n'); fs.writeFileSync(path.join(out, 'report.json'), JSON.stringify(R.map(r => ({ lw: r.lw, at: r.at, calls: r.calls, tris: r.tris, mean: r.mean })))); console.log(say.slice(0, 40).join('\n'));
const ev = V.every || Math.max(1, Math.ceil(N / 48)); for (let i = 0; i < N; i += ev) tiles.push({ file: name(i), label: `${i}: lw ${R[i].lw.toFixed(2)}  ${Math.round(R[i].tris / 1000)}k` });
console.log(await app.sheet(tiles, path.join(out, 'sheet.jpg'), V.cols, V.cw)); const worst = bad.sort((a, b) => b[1] - a[1]).slice(0, 6).flatMap(([i]) => [-1, 0].map(d => ({ file: name(i + d), label: `${i + d}: lw ${R[i + d].lw.toFixed(2)}` }))); if (worst.length) console.log(await app.sheet(worst, path.join(out, 'worst.jpg'), 4, 480));
if (V.mp4) spawnSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(V.ride ? V.fps : 30), '-i', path.join(out, 'f%05d.jpg'), '-c:v', 'libx264', '-crf', '18', '-pix_fmt', 'yuv420p', '-vf', 'pad=ceil(iw/2)*2:ceil(ih/2)*2', path.join(out, 'way.mp4')], { stdio: 'inherit' });
console.log(`${((Date.now() - t0) / 1000).toFixed(0)} s`); await done(0);
