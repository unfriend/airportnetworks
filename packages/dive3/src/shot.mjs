// Pictures of All the way in 3 in its harness (src/harness.html), and the tests that need a picture (I, J, K, M, N, P, R;
// src/SPEC.md, "Tests"). Builds the harness's bundle and serves the app's folder on a free port itself.
//
// Pictures: for each query writes <out>/<prefix>-<k>.png, printing the draw counts and page errors.
// usage (from anywhere): node packages/dive3/src/shot.mjs "<query>|<query>|..." <prefix> [--out <dir>] [--size 640x400]
//                                                         [--sheet <n>] [--bundle <file>]
//   A page's picture is the REAL page's: a window of 1440 x 810 with the view shifted clear of the story's panel, which is a pale card there (&page), made
//   as wide as --size asks and 16 : 9. With &bare in the query the picture's middle is the view's and nothing covers it, as the tests below draw it.
//   each query is the harness's (z=3.2, t=100&noscale, rec=96&sur&ar, z=-5&only=cell,nucleus ...); <dir> defaults to
//   src/shots/ (git-ignored). --sheet n: also one contact sheet, n across (<prefix>-sheet.png); with --sheet the single
//   pictures are left out. --bundle <file>: a bundle built elsewhere (build.mjs --harness --out <file>) in place of
//   src/shots/bundle.js; none is built here then. Shortcuts: "along:8" for 8 pictures evenly along Z, "rec:6,16,24" for
//   these seconds of the recording. Pictures take --also "<more of the query>" (--also "anim=0&noscale") too.
//
// A model alone: node packages/dive3/src/shot.mjs --turn <model> [--level 0] [--out <dir>]
//   One sheet, 1600 x 1200: the model's six sides, how the story looks at it and its nearest moment at true size, in its own
//   material and the light of that moment; under them the same as plain grey clay, and its triangles. What it is, how big
//   and how near it comes is read from its model file (src/models/*.mjs: mat, close); without one it is dry, 700 px wide.
//
// The picture tests (320 x 200 unless --size; the scale, the focus's cross and the camera effects off; one page a run).
// All take --sur (around you, from your eyes) [--ar] [--look fwd|up|down|back|left|right], --only a,b, --off a,b, --bundle, --pkg <folder> (its data/*.bin); they exit 1
// when a check fails. Each run stays under about two minutes: split a longer one by band.
//   I  the pop sweep: --sweep z0:z1[:0.01] | --band <key|name|1..12|all> [--step 0.01] [--pics 2]
//      Frame n, magnified by 10^(Z_n - Z_n+1) about the focus's point on screen, predicts frame n+1 (the zoom is pure growth
//      about the focus, so whatever else differs is a pop, a cut or a blink). A step: mean difference (0..1, RGB) at most
//      0.03, 99th percentile of the 16 x 16 pixel tiles' means at most 0.15; and the picture's mean luminance never falls
//      over 30 % within 0.05 decades (a fade to black). A ground seen aslant grows in perspective, not like a picture: where the
//      magnified picture differs by more than 0.02, the frame is also predicted as a flat ground at the focus's height and one
//      in the cutting plane (0.4 units over it), and, where that is still more than 0.02, pixel by pixel by its own depth, for what stands up from its ground; the best of them counts: a pop is in none
//      of them. What moves by itself (a bead that slides on its sheet, an opening that opens) is in none either: look at the picture. --pass sweeps the cell and the nucleus at twice the size. The worst steps come as pictures (predicted | drawn | difference x 4).
//      Where the body moves over the liver as you go in (PL.body.lift), a frame is no pure growth of the one before: a step over the limits there is looked at again in parts, half a pixel of that movement
//      (at the focus) each, and the worst part counts, by the same limits: a movement gets less in a shorter step, a pop does not. The line says how many steps, in how many parts.
//      --pop <Z>:<mm> or <Z>:<mesh> plants one, to see that it is found: from that Z on the body lies so far to the side, or that mesh is gone
//   J  changes of level: --swaps <z0:z1|key|all>
//      Z is scanned (0.005 decades, nothing drawn) for a change of what is drawn (a mesh comes or goes, or draws a tenth
//      more or less of itself at once), each change bisected, and the pictures just before and just after compared: at most
//      0.02, and where something only goes, the 99th percentile of the tiles at most 0.15 (a whole thing gone in a corner of the view). At a change of
//      level the finer one stands at uMorph 0, on the coarser one's surface, so this holds the morph.
//      And through each hand-over, in twelve steps, nothing opens: no tile of 20 x 20 pixels is darker than before and after by over 0.05, but for what was as dark there
//      already as it grew or passed (followed as a ground, and pixel by pixel by its depth); and in AR none is covered by less than before and after by over 0.15
//   R  whole things in AR: --solid <z0:z1|key|all>   (around you in AR) every 0.05 decades: in the 60 x 60 pixels round the
//      focus nothing nearer than the clear radius (D3.edge(Z).x) is see-through, and of all that is drawn there at most an eighth
//      (the far band past the radius, seen behind the thing); and outdoors no clear strip shows in a column between two grounds
//      (the meshes named `ground`, everything else hidden)
//   What every scene must pass, by chapter: --pass <key|1..12|all>
//      J and I on the page, J and I (every 0.004 decades) around you, J and R in AR, one after the other in one browser: half a minute
//      to a minute a chapter (its hand-overs at both ends in it); pictures only of what fails
//   K  your head's room: --clear <step>   (around you) every step decades nothing is drawn nearer your seated eyes than
//      0.35 m, seen all ways (a cube of 48 x 48 pictures, each pixel's distance from its depth)
//   T  the text panel's room: --text <step> [--ar]   (around you) every step decades nothing is drawn between your eyes and the story's panel or the
//      bar of buttons under it (over a thousandth of it all, so that a thing's edge at a corner is no failure), at the place both have as you begin (src/models/seat.mjs): the levels seen through a frustum with the
//      panel as its far end, as wide at your eyes as your head's small moves (10 cm each way). What stands behind the panel or beside it is no matter
//      --block: the same for the ladder with its names and the ruler on your other side, which are drawn over everything: nothing nearer than they are goes by behind them
//   M  the shaders in every mode: --compile [step, default 0.25]
//      page, around you, around you in AR, each drawn from Z 7.3 to -8.4 with the scale on: any page error, console error or
//      warning (three.js's shader errors among them) fails it; and no material costs more than D3.limit allows. In AR the
//      share of the view your room shows through is printed a band.
//   P  the bench's still tests (src/sets/probe.js): --probes [--ar]
//      each drawn once as the bench's fixed view sees it: no shader error, it fills what it should, its draws, triangles,
//      operations and layers counted here against what it says of itself; then the fall again, every pixel as it was
//   N  the lens's finishing: --linear [n=8]   n scenes along Z on the page, drawn linear into a half-float picture and
//      finished with d3Curve, against the finished one: within 2 % (mean); with the real lens in, also LENS at step 1 with
//      every part of it at 0
import fs from 'fs';
import path from 'path';
import { pathToFileURL } from 'url';
import { harness, here, SCAN } from './pic.mjs';
import { TEXT, BLOCK } from './models/seat.mjs';   // (where the story's panel hangs, and the ladder's block, from your eyes)
const args = process.argv.slice(2), opt = n => { const i = args.indexOf(n); return i >= 0 ? args.splice(i, 2)[1] : null; };
const flag = n => { const i = args.indexOf(n); if (i >= 0) args.splice(i, 1); return i >= 0; };
// (a flag with an optional number after it)
const num = (n, d) => { const i = args.indexOf(n); if (i < 0) return null; const v = /^[\d.]+$/.test(args[i + 1] || '') ? +args[i + 1] : null; args.splice(i, v === null ? 1 : 2); return v === null ? d : v; };
const sweepArg = opt('--sweep'), bandArg = opt('--band'), swapsArg = opt('--swaps'), solidArg = opt('--solid'), passArg = opt('--pass'), clearArg = num('--clear', .1), textArg = num('--text', .02), compileArg = num('--compile', .25), linearArg = num('--linear', 8), turnArg = opt('--turn'), probesArg = flag('--probes');
const testing = !!(probesArg || sweepArg || bandArg || swapsArg || solidArg || passArg || clearArg || textArg || compileArg || linearArg);
const out = path.resolve(opt('--out') || path.join(here, 'shots')), [w, h] = (opt('--size') || (turnArg ? '400x400' : testing ? '320x200' : '640x400')).split('x').map(Number);
const bundle = opt('--bundle'), pkgArg = opt('--pkg'), stepArg = opt('--step'), onlyArg = opt('--only'), offArg = opt('--off'), picsArg = opt('--pics'), sheetArg = opt('--sheet'), alsoArg = opt('--also'), level = +(opt('--level') || 0);
const popArg = opt('--pop'), POP = popArg && (([z, q]) => ({ z: +z, mm: +q || 0, name: q }))(popArg.split(/:(.*)/)), blockArg = flag('--block'); const ar = flag('--ar') || !!solidArg, sur = flag('--sur') || ar || !!clearArg || !!textArg, lookArg = opt('--look'), pics = picsArg === null ? 2 : Math.max(0, +picsArg | 0);
let [queries, prefix = 'shot'] = args;
if (testing || turnArg) { prefix = args[0] || (turnArg ? `turn-${turnArg}` : passArg ? `pass-${passArg}` : swapsArg ? 'swaps' : 'sweep'); queries = null; }
if (!queries && !testing && !turnArg) { console.log('usage: node packages/dive3/src/shot.mjs "<query>|<query>" <prefix> [--out <dir>] [--size 640x400] [--sheet <n>]\n       node packages/dive3/src/shot.mjs --turn <model> | --band <key|all> | --sweep z0:z1 | --swaps <key|all> | --solid <key|all> | --pass <key|all> | --clear [step] | --compile [step] | --linear [n]\n(the head of this file says the rest)'); process.exit(1); }
const more = (alsoArg ? '&' + alsoArg : '') + (sur ? `&sur${ar ? '&ar' : ''}` : '') + (lookArg ? `&look=${lookArg}` : '') + (onlyArg ? `&only=${onlyArg}` : '') + (offArg ? `&off=${offArg}` : ''), al = queries && /^along:(\d+)$/.exec(queries), rc = queries && /^rec:([\d.,]+)$/.exec(queries);
if (al) { const n = +al[1]; queries = Array.from({ length: n }, (_, i) => `z=${(7.3 - 15.7 * i / Math.max(1, n - 1)).toFixed(3)}`).join('|'); }
if (rc) queries = rc[1].split(',').map(s => `rec=${s}`).join('|');
const { pg, errs, real, open, end, savePic, sheet } = await harness({ w, h, bundle, pkg: pkgArg, out });

// ------------------------------------------------------------------------------------------------ a model alone --
if (turnArg) {
  let info = null, from = null;
  const dir = path.join(here, 'models');
  for (const f of fs.existsSync(dir) ? fs.readdirSync(dir).filter(x => x.endsWith('.mjs')).sort() : []) {
    try { const m = (await import(pathToFileURL(path.join(dir, f)).href)).default, o = m && m.models && m.models[turnArg]; if (o) { info = { mat: o.mat, close: o.close, seen: o.seen || [], levels: o.levels }; from = f; } } catch (e) { if (new RegExp(`\\b${turnArg}\\b`).test(fs.readFileSync(path.join(dir, f), 'utf8'))) console.log(`src/models/${f} does not load: ${e.message}`); }
  }
  if (info) await pg.addInitScript(o => { window.__model = o; }, { mat: info.mat || { family: 'dry' }, close: info.close || { px: 700, seat: 1.4, Z: 0 } });
  else console.log(`no model file names ${turnArg}: drawn dry, 700 px wide at the focus`);
  if (!await open(`model=${encodeURIComponent(turnArg)}&nofocus`)) { console.log(real().join('\n')); await end(1); }
  const tiles = [], names = ['front', 'right', 'back', 'left', 'below', 'above', 'from the seat', 'true size, nearest'];
  let st = null;
  const shot = async (side, look) => { st = await pg.evaluate(([s, l, v]) => window.__turn(s, l, v), [side, look, level]); return 'data:image/png;base64,' + (await pg.screenshot()).toString('base64'); };
  for (let i = 0; i < 8; i++) tiles.push({ url: await shot(i, 'own'), label: names[i], w: 400, h: 400, x: 400 * (i % 4), y: 400 * (i >> 2) });
  const own = st;
  for (let i = 0; i < 8; i++) { tiles.push({ url: await shot(i, 'clay'), w: 200, h: 200, x: 200 * i, y: 800 }); tiles.push({ url: await shot(i, 'wire'), w: 200, h: 200, x: 200 * i, y: 1000 }); }
  await pg.goto('about:blank');
  const f = savePic(await sheet(1600, 1200, tiles), `${prefix}.png`);
  console.log(`${f}: ${turnArg}${from ? ` (src/models/${from})` : ''}, level ${level}, ${own.tris} triangles, ${own.px} px wide at ${own.seat} m, the light of Z ${own.Z}; its material ${own.ops.f} operations a pixel`);
  if (info && info.seen.length) console.log('must be seen, on the clay as well as in colour:\n' + info.seen.map(s => '  - ' + s).join('\n'));
  const e = real(); if (e.length) console.log('errors:', e.slice(0, 6).join('\n'));
  await end(e.length ? 1 : 0);
}

// ----------------------------------------------------------------------------------------------------- pictures --
if (!testing) {
  let k = 0; const tiles = [], n = +sheetArg || 0;
  for (const q of queries.split('|')) {
    const laptop = !/(^|&)(sur|model|bare)\b/.test(q + more), W = laptop ? 1440 : w, H = laptop ? 810 : h, k1 = laptop ? Math.min(1, h / Math.round(w * 9 / 16)) : 1, tw = Math.round(w * k1), th = laptop ? Math.round(w * 9 / 16 * k1) : h;
    await pg.setViewportSize({ width: W, height: H }); await open(q + more + (laptop ? '&page' : ''));
    await pg.waitForTimeout(200);
    const st = await pg.evaluate(() => window.__stats) || {}, f = path.join(out, `${prefix}-${k}.png`), png = await pg.screenshot(n || laptop ? {} : { path: f });
    if (n) tiles.push({ url: 'data:image/png;base64,' + png.toString('base64'), label: `${q.replace(/&?(noscale|nofocus)/g, '')}  Z ${st.Z}`, w: tw, h: th, x: (k % n) * (w + 4), y: Math.floor(k / n) * (h + 4) }); else if (laptop) savePic(await sheet(tw, th, [{ url: 'data:image/png;base64,' + png.toString('base64'), w: tw, h: th, x: 0, y: 0 }]), `${prefix}-${k}.png`);
    k++; console.log(n ? '' : f, q, JSON.stringify(st));
  }
  if (n) { await pg.goto('about:blank'); console.log(savePic(await sheet(n * (w + 4) - 4, Math.ceil(k / n) * (h + 4) - 4, tiles), `${prefix}-sheet.png`)); }
  const e = real(); console.log('errors:', JSON.stringify(e));
  await end(e.length ? 1 : 0);
}

// ------------------------------------------------------------------------------------------------ M the shaders --
if (compileArg) {
  let failsM = 0;
  for (const m of ['', 'sur', 'sur&ar']) {
    errs.length = 0;
    if (!await open(`z=7.3&nofocus${m ? '&' + m : ''}`)) { failsM++; console.log(real()); continue; }
    const r = await pg.evaluate(st => {
      const gl = renderer.getContext(), cv = renderer.domElement, W = cv.width, H = cv.height, sc = GL.sets.scale;
      const step = z => { const t = diveTAt(z); put(z, t, { linear: false }); sc.group.visible = true; sc.update(S, t, 0); renderer.render(scene, camera); };
      let n = 0, most = 0;
      for (let z = 7.3; z >= -8.4 - 1e-9; z -= st) { step(z); n++; most = Math.max(most, renderer.info.render.calls); }
      const bands = DIVE_BANDS.map((b, i) => { step((b.z0 + b.z1) / 2); const px = new Uint8Array(W * H * 4); gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, px); let c = 0; for (let j = 3; j < px.length; j += 4) if (px[j] < 8) c++; return { i: i + 1, room: c / (W * H) }; });
      const over = [];
      for (const k of DIVE_CHAIN) for (const x of GL.sets[k].mats) if (x.userData.d3) { const o = D3.ops(x), l = D3.limit ? D3.limit(x) : null; if (l && (o.f > l.f || (l.reads !== undefined && o.reads > l.reads))) over.push(`${k} ${x.userData.d3.family}/${x.userData.d3.cut} ${o.f} operations, ${o.reads} reads (${l.f}, ${l.reads})`); }
      return { n, most, bands, over, programs: renderer.info.programs.length };
    }, compileArg);
    const e = real(), okm = !e.length && !r.over.length;
    if (!okm) failsM++;
    console.log(`${okm ? 'ok  ' : 'FAIL'} M ${m || 'page'} (${r.n} Z every ${compileArg} decades): ${e.length} errors${e.length ? ': ' + e.slice(0, 3).join(' | ').slice(0, 1200) : ''}; ${r.programs} programs, at most ${r.most} draws${r.over.length ? `; over the limit: ${r.over.slice(0, 4).join('; ')}` : ''}${/ar/.test(m) ? `; the room shows ${r.bands.map(x => `${x.i} ${(100 * x.room).toFixed(0)}`).join(', ')} %` : ''}`);
  }
  console.log(failsM ? `FAIL: ${failsM} failed` : 'ok');
  await end(failsM ? 1 : 0);
}

// -------------------------------------------------------------------------------------------- P the bench's probes --
// Each of src/sets/probe.js's still tests as the bench's fixed view sees it (level, an eye of about a Quest 3's shape): drawn
// without an error, something there, its numbers what it says of itself; the layers its shaders work on counted by drawing
// each pixel's light as one step (a cut writes its own depth, so every one of its triangles' pixels counts, hidden or not;
// the rest only what is not hidden when it is drawn). Then the fall again: every pixel as it was, nothing left behind.
if (probesArg) {
  let bad = 0; const say = (ok, name, text) => { if (!ok) bad++; console.log(`${ok ? 'ok  ' : 'FAIL'} P ${name}: ${text}`); };
  for (const m of ar ? ['', '&ar'] : ['']) {
    errs.length = 0;
    if (!await open(`z=-5&nofocus&sur&look=level&fov=96${m}`)) { say(false, 'page', real().join(' | ')); continue; }
    const r = await pg.evaluate(count => {
      const gl = renderer.getContext(), cv = renderer.domElement, W = cv.width, H = cv.height, sc = GL.sets.scale, N = W * H;
      const step = (z, p) => { probe = p; sc.group.visible = true; const t = diveTAt(z); sc.update(S, t, 0); put(z, t); renderer.render(scene, camera); };
      const read = () => { const px = new Uint8Array(N * 4); gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, px); return px; };
      step(-5, 'wet'); const at = [-5, 2.6, 7.2], was = at.map(z => { step(z, ''); return read(); }), mem = JSON.stringify(renderer.info.memory), out = [];
      for (const name of Object.keys(DIVE_PROBES)) {
        step(-5, name); const px = read(), I = renderer.info.render, o = { say: diveProbeSay(), calls: I.calls, tris: I.triangles, points: I.points };
        let lit = 0; for (let i = 0; i < px.length; i += 4) if (Math.abs(px[i] - 4) + Math.abs(px[i + 1] - 9) + Math.abs(px[i + 2] - 18) > 3 && px[i] + px[i + 1] + px[i + 2] > 3) lit++;
        o.lit = lit / N;
        if (count) {   // (one part at a time adds 1/255 a pixel it works on, the ones before it in the depth alone)
          const P = DPROBE.now.parts, own = P.map(p => p.material); o.layers = [];
          const col = renderer.getClearColor(new THREE.Color()), al = renderer.getClearAlpha(); renderer.setClearColor(0, 0);
          const made = own.map(m => {
            const c = m.clone(), cut = /gl_FragDepth/.test(m.fragmentShader) && m.userData.d3.cut === 'cap'; for (const k in m.uniforms) c.uniforms[k] = m.uniforms[k];
            const raw = m.isRawShaderMaterial, out = raw ? 'd3Out' : 'gl_FragColor';   // (a lean text names its own way out)
            c.fragmentShader = cut ? (raw ? 'precision highp float; out highp vec4 d3Out; ' : '') + `void main() { ${out} = vec4(1.0 / 255.0); }` : m.fragmentShader.replace(/void main\(/, 'void d3Main0(') + `\nvoid main() { d3Main0(); ${out} = vec4(1.0 / 255.0); }`;
            c.transparent = false; c.alphaToCoverage = false; c.blending = THREE.CustomBlending; c.blendEquationAlpha = c.blendSrcAlpha = c.blendDstAlpha = null; c.blendSrc = c.blendDst = THREE.OneFactor; if (cut) { c.depthTest = false; c.depthWrite = false; }
            return c;
          });
          P.forEach((p, i) => {
            P.forEach((q, j) => { q.material = made[j]; made[j].blendSrc = j === i ? THREE.OneFactor : THREE.ZeroFactor; });
            renderer.render(scene, camera); const q = read(); let s = 0; for (let k = 0; k < q.length; k += 4) s += q[k]; o.layers.push(s / N);
          });
          P.forEach((p, i) => { p.material = own[i]; }); for (const c of made) c.dispose(); renderer.setClearColor(col, al);
          o.ops = P.reduce((s, p, i) => s + o.layers[i] * D3.ops(p.material).f, 0); o.sum = o.layers.reduce((a, b) => a + b, 0);
        }
        out.push(o);
      }
      step(-5, 'nosuch'); const no = diveProbeSay(), warned = DPROBE.now === null;
      const back = at.map((z, i) => { step(z, ''); const q = read(); let n = 0; for (let k = 0; k < q.length; k++) if (q[k] !== was[i][k]) n++; return n; });
      return { out, back, no, warned, mem, after: JSON.stringify(renderer.info.memory), off: DPROBE.on === '' && !DPROBE.g && !root.children.some(o => o.name === 'd3:probe') };
    }, m === '');
    const e = real().filter(x => !/dive3\.probe: no probe nosuch/.test(x)), w = m ? 'AR, ' : '';
    say(!e.length, `${w}shaders`, e.length ? e.slice(0, 3).join(' | ').slice(0, 1500) : `${r.out.length} probes drawn, no error`);
    for (const o of r.out) {
      const s = o.say, f = [];
      if (o.calls !== s.draws || Math.abs(o.tris - s.tris) > .5 || o.points !== s.points) f.push(`it says ${s.draws} draws, ${s.tris} triangles, ${s.points} points; drawn ${o.calls}, ${o.tris}, ${o.points}`);
      const full = /^(dry|gloss|leaf|wet|lacquer|water|haze|glass)$/.test(s.name);
      if (s.name === 'empty' ? o.lit > 0 : o.lit < (full ? .995 : .2)) f.push('that is not what it should fill');
      if (!s.held) f.push('over its family\'s limit');
      let ms = 0;
      if (o.layers) { ms = .006 * o.ops * s.work / (s.over || 1) + 1.5 * (s.tris + s.points) / 1e5 + s.add; if (Math.abs(ms - s.ms) > .1 + .1 * ms) f.push(`it expects ${s.ms} ms, the count gives ${ms.toFixed(2)}`); }
      if (f.length || o.layers) say(!f.length, w + s.name, `${s.draws} draws, ${s.tris} triangles${s.points ? ', ' + s.points + ' points' : ''}, ${s.programs} programs; ${(100 * o.lit).toFixed(0)} % of the eye lit; ${s.ops} operations (limit ${s.limit})${o.layers ? `, ${o.sum.toFixed(2)} layers (${s.over} said), ${ms.toFixed(2)} ms (${s.ms} said, ${s.most} at the limit)` : ''}${f.length ? '; ' + f.join('; ') : ''}`);
    }
    say(r.back.every(n => n === 0) && r.off && r.warned && r.no === null, `${w}leaving`, `the fall again at three places: ${r.back.join(', ')} bytes differ; ${r.off ? 'nothing of the probes left' : 'something left behind'}; a name it does not know draws nothing`);
    say(r.after === r.mem, `${w}memory`, `${r.mem} before, ${r.after} after`);
  }
  console.log(bad ? `FAIL: ${bad} failed` : 'ok');
  await end(bad ? 1 : 0);
}

// ------------------------------------------------------------------------------------------- the picture tests --
// The page's side: drawn in the harness's own scene with its camera, read back at once (readPixels in the same task as the
// draw), compared in the page; only numbers and the worst pictures come back.
// (a step's mean difference, and its tiles')
const STEP_LIM = { mean: 0.03, p99: 0.15 };
const PAGE = String.raw`
window.__dv = (() => {
  const LIM = ${JSON.stringify(STEP_LIM)}, POP = ${JSON.stringify(POP)};
  const gl = renderer.getContext(), cv = renderer.domElement, W = cv.width, H = cv.height, V = new THREE.Vector3();
  const set = z => {
    put(z, diveTAt(z), { linear: false }); GL.sets.scale.group.visible = false;
    if (POP && z <= POP.z) { if (POP.mm) for (const k of DIVE_CHAIN.slice(0, DIVE_LIVER)) GL.sets[k].group.position.x += POP.mm * .002 * Math.pow(10, -z); else DIVE.root.traverse(o => { if (o.name === POP.name) o.visible = false; }); }   // (--pop: a planted one)
  };
  const read = () => { const px = new Uint8Array(W * H * 4); gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, px); return px; };
  // (in AR the picture as it stands before a light grey room, or a dark thing gone would not show)
  const room = px => { if (AR) for (let i = 0; i < px.length; i += 4) for (let c = 0; c < 3; c++) px[i + c] = Math.min(255, px[i + c] + (255 - px[i + 3]) * 0.78); return px; };
  const shoot = z => {
    set(z); renderer.render(scene, camera);
    const raw = read(), cov = AR ? raw.filter((v, i) => i % 4 === 3) : null, px = room(raw);
    V.set(0, 0, 0).project(camera);   // (the focus on screen, GL's pixels, bottom-up: the world's origin)
    let L = 0; for (let i = 0; i < px.length; i += 4) L += 0.2126 * px[i] + 0.7152 * px[i + 1] + 0.0722 * px[i + 2];
    return { px, cov, z, root: DIVE.root.matrixWorld.clone(), cx: (V.x + 1) / 2 * W, cy: (V.y + 1) / 2 * H, lum: L / (W * H * 255) };
  };
  // B predicted from A magnified by k about the focus: mean |diff| over RGB (0..1), the 16 x 16 tiles' 99th percentile; keep:
  // the three panels as a picture. h: null: the picture as it is, magnified; else a flat ground h units over the focus, whose
  // points go outwards as the zoom grows (a true perspective, the root's own turn with it): what lies in it moves just so
  const S = new THREE.Vector3(), Q = new THREE.Vector3(), inv = new THREE.Matrix4();
  // (between four pixels each way, a curve that keeps rows of two and three pixels as sharp as they are; the middle of the nearest two dulls them, and that was counted as a change)
  const X4 = new Int32Array(4), Y4 = new Int32Array(4), U4 = new Float64Array(4), V4 = new Float64Array(4), bend = (f, o) => { o[0] = f * (-.5 + f * (1 - .5 * f)); o[1] = 1 + f * f * (1.5 * f - 2.5); o[2] = f * (.5 + f * (2 - 1.5 * f)); o[3] = f * f * (.5 * f - .5); };
  const cubic = (qx, qy) => { const x = Math.floor(qx), y = Math.floor(qy); bend(qx - x, U4); bend(qy - y, V4); for (let i = 0; i < 4; i++) { X4[i] = Math.max(0, Math.min(W - 1, x + i - 1)); Y4[i] = Math.max(0, Math.min(H - 1, y + i - 1)); } };
  const four = (px, c) => { let a = 0; for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) a += V4[j] * U4[i] * px[4 * (Y4[j] * W + X4[i]) + c]; return Math.max(0, Math.min(255, a)); };
  // D (seen(), at B's moment): each pixel by its own depth, back to where that very place of the model was: what stands up from the ground, and hides and shows what is behind it, moves just so too
  const cmp = (A, B, k, keep, h = null, D = null) => {
    inv.copy(B.root).invert(); if (h !== null) S.setFromMatrixPosition(camera.matrixWorld).applyMatrix4(inv);
    const T = 16, tw = Math.ceil(W / T), th = Math.ceil(H / T), ts = new Float64Array(tw * th), tn = new Float64Array(tw * th);
    const P = keep ? new Uint8ClampedArray(W * H * 4) : null, Dd = keep ? new Uint8ClampedArray(W * H * 4) : null;
    let sum = 0;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      let qx = A.cx + (x + 0.5 - B.cx) / k - 0.5, qy = A.cy + (y + 0.5 - B.cy) / k - 0.5;
      if (D) {
        const d = D[4 * (y * W + x)]; if (d < 1) { Q.set(2 * (x + 0.5) / W - 1, 2 * (y + 0.5) / H - 1, 2 * d - 1).unproject(camera).applyMatrix4(inv).divideScalar(k).applyMatrix4(A.root).project(camera); qx = (Q.x + 1) / 2 * W - 0.5; qy = (Q.y + 1) / 2 * H - 0.5; } else { qx = x; qy = y; }
      } else if (h !== null) {
        Q.set(2 * (x + 0.5) / W - 1, 2 * (y + 0.5) / H - 1, 0.5).unproject(camera).applyMatrix4(inv).sub(S); const t = (h - S.y) / Q.y;
        if (t > 0 && t * Q.length() < 400) { Q.multiplyScalar(t).add(S); Q.x /= k; Q.z /= k; Q.applyMatrix4(A.root).project(camera); qx = (Q.x + 1) / 2 * W - 0.5; qy = (Q.y + 1) / 2 * H - 0.5; }
      }
      const x0 = Math.max(0, Math.min(W - 1, Math.floor(qx))), y0 = Math.max(0, Math.min(H - 1, Math.floor(qy)));
      const x1 = Math.min(W - 1, x0 + 1), y1 = Math.min(H - 1, y0 + 1), fx = Math.max(0, Math.min(1, qx - x0)), fy = Math.max(0, Math.min(1, qy - y0)), o = 4 * (y * W + x);
      let d = 0; if (D) cubic(qx, qy);
      for (let c = 0; c < 3; c++) {
        const a = D ? four(A.px, c) : A.px[4 * (y0 * W + x0) + c] * (1 - fx) * (1 - fy) + A.px[4 * (y0 * W + x1) + c] * fx * (1 - fy) + A.px[4 * (y1 * W + x0) + c] * (1 - fx) * fy + A.px[4 * (y1 * W + x1) + c] * fx * fy, e = Math.abs(a - B.px[o + c]);
        d += e; if (keep) { P[o + c] = a; Dd[o + c] = e * 4; }
      }
      d /= 3 * 255; sum += d;
      const ti = Math.floor(y / T) * tw + Math.floor(x / T); ts[ti] += d; tn[ti]++;
    }
    const tm = Array.from(ts, (s, i) => s / tn[i]).sort((a, b) => a - b), p99 = tm[Math.min(tm.length - 1, Math.floor(0.99 * tm.length))];
    let pic = null;
    if (keep) {
      const c2 = document.createElement('canvas'); c2.width = 3 * W + 8; c2.height = H;
      const x2 = c2.getContext('2d'); x2.fillStyle = '#fff'; x2.fillRect(0, 0, c2.width, H);
      [P, B.px, Dd].forEach((buf, j) => { const im = x2.createImageData(W, H); for (let y = 0; y < H; y++) im.data.set(buf.subarray(4 * (H - 1 - y) * W, 4 * (H - y) * W), 4 * y * W); for (let i = 3; i < im.data.length; i += 4) im.data[i] = 255; x2.putImageData(im, j * (W + 4), 0); });
      pic = c2.toDataURL('image/png');
    }
    return { mean: sum / (W * H), p99, pic };
  };
  let prev = null;
  // how far the body moves over the liver from za to zb besides its growth (PL.body.lift), whichever way, in pixels as they are at the focus
  const LA = [0, 0, 0], LB = [0, 0, 0], slid = (za, zb) => {
    PL.body.lift(za, SUR && !AR, LA); PL.body.lift(zb, SUR && !AR, LB); V.setFromMatrixColumn(DIVE.root.matrixWorld, 0); const u = .002 * Math.pow(10, -zb) * V.length();
    return u * Math.hypot(LB[0] - LA[0], LB[1] - LA[1], LB[2] - LA[2]) * camera.projectionMatrix.elements[5] * H / 2 / V.setFromMatrixPosition(DIVE.root.matrixWorld).distanceTo(camera.getWorldPosition(Q));
  };
  // I: one step of the sweep (the first only draws). Where the body moves over the liver a frame is no pure growth of the one before, and the more it moves in a step the more is left over.
  // A pop is there however short the step, a movement is not: so a step over the limits in which the body moves is looked at again in shorter ones, half a pixel of its movement each (its wall is up to three times nearer than the focus), and
  // the worst of those counts, by the same limits
  const step = (z, keepWorse) => {
    const p0 = prev, r = pair1(shoot(z), keepWorse); if (!p0 || !(r.mean > LIM.mean || r.p99 > LIM.p99)) return r;
    const last = prev, n = Math.ceil(2 * slid(p0.z, z)); if (n < 2) return r; prev = p0; const w = { z, lum: r.lum, mean: 0, p99: 0, parts: n, whole: [r.mean, r.p99] };
    for (let i = 1; i <= n; i++) { const q = pair1(i < n ? shoot(p0.z + (z - p0.z) * i / n) : last.f, keepWorse === null ? null : Math.max(keepWorse, w.mean)); if (q.mean > w.mean) { w.mean = q.mean; w.h = q.h; if (q.pic) w.pic = q.pic; } w.p99 = Math.max(w.p99, q.p99); }
    return w;
  };
  const pair1 = (cur, keepWorse) => {
    const z = cur.z; let r = { z, lum: cur.lum, mean: 0, p99: 0 };
    if (prev) {
      const k = Math.pow(10, prev.z - z); let c = cmp(prev.f, cur, k, false), best = null, D = null;
      if (c.mean > 0.02) for (const h of [0, 0.4]) { const q = cmp(prev.f, cur, k, false, h); if (q.mean < c.mean) { c = q; best = h; } }
      if (c.mean > 0.02) { const E = seen(), q = cmp(prev.f, cur, k, false, null, E); if (q.mean < c.mean) { c = q; D = E; best = 'own depth'; } }
      r = { z, lum: cur.lum, mean: c.mean, p99: c.p99, h: best }; if (keepWorse !== null && c.mean > keepWorse) r.pic = cmp(prev.f, cur, k, true, D ? null : best, D).pic;
    }
    prev = { z, f: cur };
    return r;
  };
  const reset = () => { prev = null; };
  // J: where what is drawn changes (src/pic.mjs)
  const dvSet = set;
${SCAN}
  // R: the share of the box round the focus that is see-through inside (the pixel and its eight neighbours all between clear
  // and whole: an edge's are not); and the columns with a clear strip between two grounds, how tall
  const solid = z => {
    set(z); renderer.render(scene, camera); const px = Uint8Array.from(read()), B = Math.round(.15 * H), at = (x, y) => px[4 * (y * W + x) + 3], part = (x, y) => { const a = at(x, y); return a > 7 && a < 248; };
    V.set(0, 0, 0).project(camera); const cx = Math.round((V.x + 1) / 2 * W), cy = Math.round((V.y + 1) / 2 * H); let n = 0, all = 0, clear = 0;
    for (let y = cy - B; y < cy + B; y++) for (let x = cx - B; x < cx + B; x++) { all++; if (at(x, y) < 8) clear++; if (!part(x, y)) continue; let k = 0; for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) if (part(x + i, y + j)) k++; if (k === 9) n++; }
    // and the same picture with everything past the clear radius left out sharply: what it still shows whole lies inside the radius
    // (its own neighbours too), and there the true picture must be whole
    const e = D3.u.uEdge.value.clone(), R = D3.edge(z).x; D3.u.uEdge.value.set(1 + 40 * R * R, 40, e.z, e.w); renderer.render(scene, camera); const s = Uint8Array.from(read()); D3.u.uEdge.value.copy(e);
    const whole = (x, y) => { for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) if (s[4 * ((y + j) * W + x + i) + 3] < 248) return false; return true; }; let near = 0;
    for (let y = cy - B; y < cy + B; y++) for (let x = cx - B; x < cx + B; x++) if (px[4 * (y * W + x) + 3] < 248 && whole(x, y)) near++;
    let gaps = 0, tall = 0;
    if (z > -.35) {
      const hid = []; root.traverse(o => { if (o.isMesh && o.name !== 'ground' && o.visible) { hid.push(o); o.visible = false; } }); renderer.render(scene, camera); for (const o of hid) o.visible = true;
      const q = read(); for (let x = 0; x < W; x += 2) { let seen = 0, run = 0, g = 0; for (let y = 0; y < H; y++) { const a = q[4 * (y * W + x) + 3]; if (a > 60) { if (seen) g = Math.max(g, run); seen = 1; run = 0; } else if (a < 8) run++; } if (g > 1) gaps++; tall = Math.max(tall, g); }
    }
    return { z, near: near / all, see: n / all, clear: clear / all, gaps: gaps / (W / 2), tall };
  };
  // J's second question: while one level hands over to the next nothing opens between them. Pictures from before (zA) to after
  // (zB); a tile of 20 x 20 pixels that is darker than it and its neighbours are both before and after is a hole: how much, where.
  // A dark channel or a vessel's bore that goes through a tile as the ground grows is none: where a tile is too dark, the picture
  // before and the picture after are moved to this moment as a flat ground moves (cmp's; at the focus and .4 units over it), and
  // what is as dark there in one of them was there already. (A hole is in neither.) And what hangs free, a bead that passes before the light, is on no ground: so each
  // pixel of the dark tile is followed by itself too, by its own depth (seen): to where that very place of the model stood before, and stands after. A hole has the depth of what one sees
  // through it, and at that place there was something before it; through to the backdrop, it is compared where it is, as that does not move.
  const DP = {}, seen = () => {
    if (!DP.rt) {
      DP.rt = new THREE.WebGLRenderTarget(W, H); DP.rt.depthTexture = new THREE.DepthTexture(W, H); DP.rt.depthTexture.type = THREE.UnsignedIntType; DP.to = new THREE.WebGLRenderTarget(W, H, { type: THREE.FloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }); DP.px = new Float32Array(4 * W * H);
      const q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms: { tD: { value: DP.rt.depthTexture } }, vertexShader: 'varying vec2 vU; void main() { vU = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }', fragmentShader: 'uniform highp sampler2D tD; varying vec2 vU; void main() { gl_FragColor = vec4(texture2D(tD, vU).x); }', depthTest: false, depthWrite: false })); q.frustumCulled = false; DP.sc = new THREE.Scene(); DP.sc.add(q); DP.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    }
    renderer.setRenderTarget(DP.rt); renderer.clear(); renderer.render(scene, camera); renderer.setRenderTarget(DP.to); renderer.clear(); renderer.render(DP.sc, DP.cam); renderer.readRenderTargetPixels(DP.to, 0, 0, W, H, DP.px); renderer.setRenderTarget(null); return DP.px;
  };
  const followed = (A, z, D, T, tw, th, val = LUM) => {
    const k = Math.pow(10, A.z - z), o = new Float64Array(tw * th); inv.copy(DIVE.root.matrixWorld).invert();
    for (let y = 0; y < th * T; y++) for (let x = 0; x < tw * T; x++) {
      const i = Math.floor(y / T) * tw + Math.floor(x / T), d = D[4 * (y * W + x)]; let u = x, v = y;
      if (d < 1) { Q.set(2 * (x + 0.5) / W - 1, 2 * (y + 0.5) / H - 1, 2 * d - 1).unproject(camera).applyMatrix4(inv).divideScalar(k).applyMatrix4(A.root).project(camera); u = Math.floor((Q.x + 1) / 2 * W); v = Math.floor((Q.y + 1) / 2 * H); if (!(u >= 0 && v >= 0 && u < W && v < H)) { o[i] = Infinity; continue; } }
      o[i] += val(A, v * W + u) / (T * T);
    }
    return o;
  };
  const LUM = (A, j) => (.2126 * A.px[4 * j] + .7152 * A.px[4 * j + 1] + .0722 * A.px[4 * j + 2]) / 255, COV = (A, j) => A.cov[j] / 255;
  const moved = (A, z, h, T, tw, th, val = LUM) => {
    const now = DIVE.root.matrixWorld, k = Math.pow(10, A.z - z), o = new Float64Array(tw * th); inv.copy(now).invert(); S.setFromMatrixPosition(camera.matrixWorld).applyMatrix4(inv);
    for (let y = 0; y < th * T; y++) for (let x = 0; x < tw * T; x++) {
      const i = Math.floor(y / T) * tw + Math.floor(x / T); Q.set(2 * (x + 0.5) / W - 1, 2 * (y + 0.5) / H - 1, 0.5).unproject(camera).applyMatrix4(inv).sub(S); const t = (h - S.y) / Q.y; if (!(t > 0 && t * Q.length() < 400)) { o[i] = Infinity; continue; }
      Q.multiplyScalar(t).add(S); Q.x /= k; Q.z /= k; Q.applyMatrix4(A.root).project(camera); const u = Math.floor((Q.x + 1) / 2 * W), v = Math.floor((Q.y + 1) / 2 * H); if (u < 0 || v < 0 || u >= W || v >= H) { o[i] = Infinity; continue; }
      o[i] += val(A, v * W + u) / (T * T);
    }
    return o;
  };
  // (in AR your room is as light as anything, and a hole shows no dark: there it is asked a second time, of how much of a tile is covered at all: open)
  const dip = (zA, zB, n) => {
    const T = 20, tw = Math.floor(W / T), th = Math.floor(H / T), ways = AR ? [LUM, COV] : [LUM], F = [shoot(zA), shoot(zB)];
    const tile = (f, val) => { const o = new Float64Array(tw * th); for (let y = 0; y < th * T; y++) for (let x = 0; x < tw * T; x++) o[Math.floor(y / T) * tw + Math.floor(x / T)] += val(f, y * W + x) / (T * T); return o; };
    const least = a => a.map((v, i) => { const x = i % tw, y = (i - x) / tw; let m = v; for (let j = -1; j < 2; j++) for (let k = -1; k < 2; k++) if (x + k >= 0 && x + k < tw && y + j >= 0 && y + j < th) m = Math.min(m, a[(y + j) * tw + x + k]); return m; });
    const E = ways.map(val => F.map(f => least(tile(f, val)))), out = ways.map(() => ({ d: 0, z: zA, x: 0, y: 0 }));
    for (let q = 1; q < n; q++) {
      const z = zA + (zB - zA) * q / n, f = shoot(z), C = ways.map(val => tile(f, val)), dark = C.map((c, w) => c.some((v, i) => Math.min(E[w][0][i], E[w][1][i]) - v > .05)), D = dark.some(Boolean) && seen();
      C.forEach((c, w) => { const [a, b] = E[w], as = dark[w] ? F.flatMap(g => [least(moved(g, z, 0, T, tw, th, ways[w])), least(moved(g, z, .4, T, tw, th, ways[w])), least(followed(g, z, D, T, tw, th, ways[w]))]) : []; c.forEach((v, i) => { const d = Math.min(a[i], b[i], ...as.map(m => m[i])) - v; if (d > out[w].d) out[w] = { d, z, x: (i % tw + .5) / tw, y: 1 - (Math.floor(i / tw) + .5) / th }; }); });
    }
    return { ...out[0], open: out[1] || null };
  };
  const pair = (zA, zB, keep) => { const A = shoot(zA), B = shoot(zB); return cmp(A, B, Math.pow(10, zA - zB), keep); };
  // K: what is drawn nearer your seated eyes than near metres: six views, each pixel's depth turned into its true distance by
  // a second quad; returns the pixels, the level and the mesh drawing them, and the least distance
  const rt = new THREE.WebGLRenderTarget(48, 48), rt2 = new THREE.WebGLRenderTarget(48, 48), cc = new THREE.PerspectiveCamera(90, 1, 0.002, 1), buf = new Uint8Array(48 * 48 * 4);
  rt.depthTexture = new THREE.DepthTexture(48, 48); rt.depthTexture.type = THREE.UnsignedIntType;
  const qm = new THREE.ShaderMaterial({ uniforms: { tD: { value: rt.depthTexture }, uN: { value: 0.002 }, uF: { value: 1 }, uLim: { value: 1 } },
    vertexShader: 'varying vec2 vU; void main() { vU = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
    fragmentShader: 'uniform highp sampler2D tD; uniform float uN, uF, uLim; varying vec2 vU; void main() { float d = texture2D(tD, vU).x; if (d >= 1.0 || d < 1e-4) { gl_FragColor = vec4(0.0); return; } float z = 2.0 * d - 1.0, e = 2.0 * uN * uF / (uF + uN - z * (uF - uN)); vec2 p = 2.0 * vU - 1.0; float r = e * sqrt(1.0 + dot(p, p)); gl_FragColor = r < uLim ? vec4(r / uLim, 0.0, 0.0, 1.0) : vec4(0.0); }',
    depthTest: false, depthWrite: false });
  const qs = new THREE.Scene(), qc = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), qq = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), qm); qq.frustumCulled = false; qs.add(qq);
  let DMIN = 1;
  const near1 = () => { renderer.setRenderTarget(rt); renderer.clear(); renderer.render(scene, cc); renderer.setRenderTarget(rt2); renderer.clear(); renderer.render(qs, qc); renderer.readRenderTargetPixels(rt2, 0, 0, 48, 48, buf); let k = 0; for (let i = 3; i < buf.length; i += 4) if (buf[i] > 100) { k++; DMIN = Math.min(DMIN, buf[i - 3] / 255); } return k; };
  const DIRS = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
  const clear = (z, near) => {
    const m = DIVE.seat.m, E = new THREE.Vector3(0, DIVE.seat.below / m, DIVE.seat.ahead / m);
    set(z);
    cc.far = near / m * 1.75; cc.updateProjectionMatrix(); cc.position.copy(E); qm.uniforms.uF.value = cc.far; qm.uniforms.uLim.value = near / m;
    D3.u.uFarD.value = cc.far / (cc.far - cc.near); D3.u.uNearD.value = cc.near * D3.u.uFarD.value;   // (a cap writes its own depth, for the camera that looks)
    D3.u.uNigh.value = 1;   // (which of two is before the other, no place: left out like the offsets, or this camera, near as 2 mm, would read it as a hand nearer)
    const po = []; scene.traverse(o => { const x = o.material; if (x && x.polygonOffset) { po.push(x); x.polygonOffset = false; } });
    if (DIVE.bg) DIVE.bg.visible = false;
    const cl = renderer.getClearColor(new THREE.Color()), ca = renderer.getClearAlpha(); renderer.setClearColor(0x000000, 0);
    let n = 0, who = ''; DMIN = 1;
    for (const d of DIRS) {
      cc.up.set(0, d[1] ? 0 : 1, d[1] ? -1 : 0); cc.lookAt(E.x + d[0], E.y + d[1], E.z + d[2]); cc.updateMatrixWorld(true);
      const k = near1(); n += k;
      if (k && !who) {   // which of its meshes: drawn alone, one at a time
        const objs = []; root.traverseVisible(o => { if (o.isMesh || o.isPoints || o.isLine) objs.push(o); });
        for (const o of objs) { for (const x of objs) x.visible = x === o; if (near1()) { let l = o; while (l.parent && l.parent !== root) l = l.parent; who = DIVE_CHAIN.find(q => GL.sets[q].group === l) + ':' + (o.name || o.type); break; } }
        for (const x of objs) x.visible = true;
      }
    }
    renderer.setRenderTarget(null); renderer.setClearColor(cl, ca); for (const x of po) x.polygonOffset = true;
    return { z, n, who, d: +(DMIN * near).toFixed(3) };
  };
  // T: what is drawn between your eyes and the story's panel (and the bar under it): a frustum whose far end is the panel's own rectangle and whose
  // tip stands behind your eyes, so that at your eyes it is as wide as your head moves, 10 cm each way (exactly so across; up and down a little more).
  const TP = ${JSON.stringify(TEXT)}, tw = 62, th = 85, rt3 = new THREE.WebGLRenderTarget(tw, th), ct = new THREE.PerspectiveCamera(50, 1, .01, 1), bt = new Uint8Array(tw * th * 4);
  const text = (z, near = .3, sway = TP.sway, pic, PN = TP) => {
    const m = DIVE.seat.m, D = Math.hypot(PN.at[0], PN.at[2]), yaw = Math.atan2(-PN.at[0], -PN.at[2]), back = sway ? D * sway / (PN.hw - sway) : 0, L = D + back, n = back + near;   // (metres; from near on: nothing at all stands nearer, K)
    set(z);
    ct.position.set(Math.sin(yaw) * back / m, DIVE.seat.below / m, (DIVE.seat.ahead + Math.cos(yaw) * back) / m); ct.rotation.set(0, yaw, 0); ct.near = n / m; ct.far = L / m; ct.updateMatrixWorld(true);
    ct.projectionMatrix.makePerspective(-PN.hw * n / L / m, PN.hw * n / L / m, (PN.at[1] + PN.top) * n / L / m, (PN.at[1] + PN.foot) * n / L / m, ct.near, ct.far); ct.projectionMatrixInverse.copy(ct.projectionMatrix).invert();
    D3.u.uFarD.value = ct.far / (ct.far - ct.near); D3.u.uNearD.value = ct.near * D3.u.uFarD.value;
    if (DIVE.bg) DIVE.bg.visible = false;
    const cl = renderer.getClearColor(new THREE.Color()), ca = renderer.getClearAlpha(); renderer.setClearColor(0x000000, 0);
    const inside = (x, y) => !PN.line || PN.line.every((a, i) => { const b = PN.line[(i + 1) % PN.line.length]; return (b[0] - a[0]) * (y - a[1]) - (b[1] - a[1]) * (x - a[0]) <= 0; });   // (the ladder's block is no rectangle)
    const count = () => { renderer.setRenderTarget(rt3); renderer.clear(); renderer.render(scene, ct); renderer.readRenderTargetPixels(rt3, 0, 0, tw, th, bt); let k = 0, mx = 0, my = 0; for (let y = 0; y < th; y++) for (let x = 0; x < tw; x++) if (bt[4 * (y * tw + x) + 3] > 25 && inside((x + .5) / tw, (y + .5) / th)) { k++; mx += x + .5; my += y + .5; } return [k, mx / k / tw, 1 - my / k / th]; };
    const [k, x, y] = count(), who = {};
    if (k && pic !== 0) {
      const objs = []; root.traverseVisible(o => { if (o.isMesh || o.isPoints || o.isLine) objs.push(o); });
      for (const o of objs) { for (const x of objs) x.visible = x === o; const [q] = count(); if (q) { let l = o; while (l.parent && l.parent !== root) l = l.parent; const key = DIVE_CHAIN.find(q => GL.sets[q].group === l) + ':' + (o.name || o.type); who[key] = (who[key] || 0) + q / (tw * th); } }
      for (const x of objs) x.visible = true;
    }
    renderer.setRenderTarget(null); renderer.setClearColor(cl, ca);
    return { z, all: k / (tw * th), x, y, who };   // (x, y: the middle of what is in the way, shares of the panel from its left and its top)
  };
  // (and the same for the ladder with its names and the ruler, the block at SCALE.xr: it is always drawn on top, so what is nearer would lie behind it to one eye's depth and before it to both)
  const BK = ${JSON.stringify(BLOCK)}, block = (z, near) => { const L = BK.line, X = L.map(q => q[0]), Y = L.map(q => q[1]), a = Math.min(...X), b = Math.max(...X), t = Math.max(...Y), f = Math.min(...Y), l = Math.hypot(BK.at[0], BK.at[2]), c = (a + b) / 2; return text(z, near, BK.sway, 1, { at: [BK.at[0] - c * BK.at[2] / l, BK.at[1], BK.at[2] + c * BK.at[0] / l], hw: (b - a) / 2, top: t, foot: f, line: L.map(q => [(q[0] - a) / (b - a), (q[1] - f) / (t - f)]) }); };
  // N: the same frame finished in the shaders, and drawn linear and finished with d3Curve afterwards; and by the lens itself
  let half = null, fin = null;
  const linear = (z, curve) => {
    set(z); renderer.render(scene, camera); const a = read();
    if (!half) {
      half = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, samples: 4 });
      fin = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms: { tC: { value: half.texture } }, vertexShader: 'varying vec2 vU; void main() { vU = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }', fragmentShader: 'uniform sampler2D tC; varying vec2 vU; ' + curve + ' void main() { gl_FragColor = vec4(d3Curve(texture2D(tC, vU).rgb), 1.0); }', depthTest: false, depthWrite: false }));
      fin.frustumCulled = false; fin.sc = new THREE.Scene(); fin.sc.add(fin);
    }
    put(z, diveTAt(z), { linear: true }); GL.sets.scale.group.visible = false;
    renderer.setRenderTarget(half); renderer.render(scene, camera); renderer.setRenderTarget(null); renderer.render(fin.sc, qc);
    const b = read(), diff = (p, q) => { let s = 0; for (let i = 0; i < p.length; i += 4) for (let c = 0; c < 3; c++) s += Math.abs(p[i + c] - q[i + c]); return s / (W * H * 3 * 255); };
    // (what writes a finished colour of its own, three.js's materials say, would get the curve twice under the lens)
    const stock = []; const look = o => { if (!o.visible || (LENS.after || []).includes(o)) return; if (o.material && !(o.material.userData && o.material.userData.d3)) stock.push(o.name || o.type); o.children.forEach(look); }; look(scene);
    const r = { z, own: diff(a, b), lens: null, stock };
    if (!LENS.stub) {
      const tune = Object.assign({}, LENS.tune); for (const k in LENS.tune) LENS.tune[k] = 0;
      LENS.set(1, false); put(z, diveTAt(z), { linear: true }); GL.sets.scale.group.visible = false;
      r.lens = LENS.draw(renderer, scene, camera, z, 0, 0.011) ? diff(a, read()) : 'not drawn: ' + LENS.why;
      Object.assign(LENS.tune, tune); LENS.set(0, false);
    }
    D3.u.uFin.value = 1;
    return r;
  };
  return { step, reset, scan: dvScan, pair, dip, solid, clear, text, block, linear, W, H };
})();
`;
const z0z1 = () => {
  const B = BANDS, a = swapsArg || bandArg || solidArg || passArg;
  if (sweepArg) { const [p, q, s] = sweepArg.split(':').map(Number); return [{ key: 'sweep', z0: Math.max(p, q), z1: Math.min(p, q), step: s || +stepArg || 0.01 }]; }
  if (a === 'all') return B.map(x => Object.assign({}, x));
  if (/^-?[\d.]+:-?[\d.]+$/.test(a)) { const [p, q] = a.split(':').map(Number); return [{ key: 'range', z0: Math.max(p, q), z1: Math.min(p, q) }]; }
  const x = B.find((y, i) => y.key === a || y.name === a || String(i + 1) === a);
  return x ? [Object.assign({}, x)] : null;
};
let BANDS = null, fails = 0;
const look0 = async (sur, ar, big = 1) => {
  await pg.setViewportSize({ width: w * big, height: h * big });
  if (!await open(`z=7.3&noscale&nofocus${sur ? `&sur${ar ? '&ar' : ''}&look=${lookArg || 'fwd'}` : ''}${onlyArg ? `&only=${onlyArg}` : ''}${offArg ? `&off=${offArg}` : ''}`)) { console.log(real().join('\n')); await end(1); }
  await pg.addScriptTag({ content: PAGE });
};
await look0(sur, ar);
BANDS = await pg.evaluate(() => DIVE_BANDS.map(x => ({ key: x.key, name: x.name, z0: x.z0, z1: x.z1 })));
if ((swapsArg || bandArg || solidArg || passArg) && !z0z1()) { console.log(`no band ${swapsArg || bandArg || solidArg || passArg}: ${BANDS.map(y => y.key).join(', ')}, all`); await end(1); }
if (!passArg) console.log(`dive3 picture tests at ${w} x ${h}${sur ? `, around you${ar ? ' in AR' : ''} (looking ${lookArg || 'fwd'})` : ''}${onlyArg ? `, only ${onlyArg}` : ''}${bundle ? `, bundle ${bundle}` : ''}`);

// ---------------------------------------------------------------------------------------------- I the sweep --
const tag = how => (how ? '-' + how.trim().replace(/\W+/g, '-') : '');
// (FINE: chapters of rows and grains a pixel or two wide at 320 x 200. There a picture moved by half a pixel is no longer the picture drawn there: they are swept at twice the size, where
// that is a third of it, and a true change shows all the more, since a tile is a smaller piece of the scene)
const FINE = ['cell', 'nucleus'];
async function sweepRun(step0, how = '', look = null) {
  const was = fails, worst = []; let big = 1;   // the steps kept as pictures: [{ mean, z, pic }]
  for (const band of z0z1()) {
    const b = look && w === 320 && FINE.includes(band.key) ? 2 : 1; if (b !== big) await look0(...look, big = b);
    const st = band.step || +stepArg || step0, n = Math.max(1, Math.round((band.z0 - band.z1) / st));
    await pg.evaluate(() => __dv.reset());
    const R = [];
    for (let i = 0; i <= n; i += 20) {
      const zs = []; for (let j = i; j <= Math.min(n, i + 19); j++) zs.push(band.z0 - (band.z0 - band.z1) * j / n);
      // a step's three panels come back only when it is worse than the least of the worst kept so far
      const keep = pics ? (worst.length < pics ? -1 : worst[worst.length - 1].mean) : null;
      for (const r of await pg.evaluate(([zs, keep]) => zs.map(z => __dv.step(z, keep)), [zs, keep])) {
        if (r.pic) { worst.push({ mean: r.mean, z: r.z, pic: r.pic, band: band.key }); worst.sort((a, c) => c.mean - a.mean); worst.length = Math.min(worst.length, pics); }
        delete r.pic; R.push(r);
      }
    }
    const S = R.slice(1), bad = [];
    const wm = S.reduce((a, r) => (r.mean > a.mean ? r : a), { mean: 0, z: NaN }), wp = S.reduce((a, r) => (r.p99 > a.p99 ? r : a), { p99: 0, z: NaN });
    for (const r of S) { if (r.mean > STEP_LIM.mean) bad.push(`Z ${r.z.toFixed(3)} mean ${r.mean.toFixed(3)}`); else if (r.p99 > STEP_LIM.p99) bad.push(`Z ${r.z.toFixed(3)} tiles ${r.p99.toFixed(3)}`); }
    // luminance: never down over 30 % within 0.05 decades (frames darker than 2 % are counted from 2 %)
    const falls = [];
    for (let i = 0; i < R.length; i++) for (let j = i + 1; j < R.length && R[i].z - R[j].z <= 0.05 + 1e-9; j++) if (R[j].lum < 0.7 * Math.max(R[i].lum, 0.02)) { falls.push(`Z ${R[i].z.toFixed(3)} to ${R[j].z.toFixed(3)}: ${R[i].lum.toFixed(3)} to ${R[j].lum.toFixed(3)}`); break; }
    const lm = R.reduce((a, r) => Math.min(a, r.lum), 1), fine = S.filter(r => r.parts), okb = !bad.length && !falls.length;
    if (!okb) fails++;
    console.log(`${okb ? 'ok  ' : 'FAIL'} I ${how}${band.key} (Z ${band.z0} to ${band.z1}, ${S.length} steps): worst mean ${wm.mean.toFixed(4)} at ${wm.z.toFixed(3)}, worst tiles ${wp.p99.toFixed(3)} at ${wp.z.toFixed(3)}, darkest ${lm.toFixed(3)}`
      + (fine.length ? `; ${fine.length} steps looked at in up to ${Math.max(...fine.map(r => r.parts))} parts, the body moving in them: the worst part mean ${Math.max(...fine.map(r => r.mean)).toFixed(4)}, tiles ${Math.max(...fine.map(r => r.p99)).toFixed(3)} (whole ${Math.max(...fine.map(r => r.whole[0])).toFixed(4)}, ${Math.max(...fine.map(r => r.whole[1])).toFixed(3)})` : '')
      + (bad.length ? `; ${bad.length} steps over: ${bad.slice(0, 6).join(', ')}${bad.length > 6 ? ' ...' : ''}` : '') + (falls.length ? `; luminance falls: ${falls.slice(0, 3).join(', ')}${falls.length > 3 ? ` (+${falls.length - 3})` : ''}` : ''));
  }
  if (!passArg || fails > was) worst.forEach((x, i) => console.log(`  picture ${savePic(x.pic, `${prefix}${tag(how)}-worst-${i}.png`)}: ${x.band}, the step to Z ${x.z.toFixed(3)}, mean ${x.mean.toFixed(4)} (predicted | drawn | difference x4)`));
}
if (sweepArg || bandArg) await sweepRun(0.01);

// ------------------------------------------------------------------------------------------ J changes of level --
// (one level opens on the next with nothing coming or going: from, to, what)
const OPENS = [[-1.46, -1.54, 'the liver opens on its lobules'], [-1.54, -1.64, 'the liver opens on its lobules'], [-1.64, -1.78, 'the liver opens on its lobules']];
async function swapsRun(how = '') {
  const R = [], H = [];
  for (const band of z0z1()) {
    const ev = await pg.evaluate(([a, c]) => __dv.scan(a, c), [band.z0, band.z1]);
    for (let i = 0; i < ev.length; i += 10) { const part = ev.slice(i, i + 10); (await pg.evaluate(p => p.map(e => { const c = __dv.pair(e.za, e.zb, false); return { mean: c.mean, p99: c.p99 }; }), part)).forEach((r, j) => R.push(Object.assign({ z: part[j].zb }, part[j], r))); }
    // the hand-overs: changes closer together than one takes (D3.meltW) are one; looked at in twelve steps from just before to just after
    const mw = await pg.evaluate(p => p.map(e => D3.meltW(e.za)), ev), G = []; ev.forEach((e, i) => { if (!/[+<>-]/.test(e.what)) return; const g = G[G.length - 1]; if (g && g.b - e.zb < mw[i]) { g.b = e.zb; g.what.push(e.what); g.w = mw[i]; } else G.push({ a: e.za, b: e.zb, w: mw[i], what: [e.what] }); });
    for (const [a, b, what] of OPENS) if (a <= band.z0 && b >= band.z1) G.push({ a, b, w: 0, what: [what] });
    for (const g of G) H.push(Object.assign(await pg.evaluate(([a, b]) => __dv.dip(a, b, 12), [g.a + .1 * g.w, g.b - .1 * g.w]), { what: g.what.join(', ') }));
  }
  H.sort((a, b) => b.d - a.d); const holes = H.filter(h => h.d > 0.05); if (holes.length) fails++;
  console.log(`${holes.length ? 'FAIL' : 'ok  '} J ${how}nothing opens in ${H.length} hand-overs (a tile darker than before and after, at most 0.05): ${(holes.length ? holes : H.slice(0, 4)).map(h => `Z ${h.z.toFixed(4)} ${h.d.toFixed(3)} at ${h.x.toFixed(2)},${h.y.toFixed(2)} (${h.what.slice(0, 80)})`).join('; ') || 'none'}`);
  { const O = H.filter(h => h.open).map(h => ({ ...h.open, what: h.what })).sort((a, b) => b.d - a.d), bad = O.filter(h => h.d > 0.15); if (bad.length) fails++;   // (.15: chains hang free, and gaps go through them: .11 at most as it should be; one crowd of beads left out for two frames: .23; the liver: 1)
    if (O.length) console.log(`${bad.length ? 'FAIL' : 'ok  '} J ${how}your room shows through nothing in ${O.length} hand-overs (a tile covered less than before and after, at most 0.15): ${(bad.length ? bad : O.slice(0, 4)).map(h => `Z ${h.z.toFixed(4)} ${h.d.toFixed(3)} at ${h.x.toFixed(2)},${h.y.toFixed(2)} (${h.what.slice(0, 60)})`).join('; ')}`); }
  const bad = R.filter(r => r.mean > 0.02 || (r.p99 > 0.15 && !/[+<>]/.test(r.what))), top = R.slice().sort((a, c) => c.mean - a.mean);
  if (bad.length) fails++;
  console.log(`${bad.length ? 'FAIL' : 'ok  '} J ${how}(${R.length} changes): worst ${top.slice(0, 5).map(r => `Z ${r.z.toFixed(4)} ${r.mean.toFixed(4)} (${r.what})`).join(', ') || 'none'}`);
  for (const r of bad) console.log(`  over 0.02, or tiles over 0.15: Z ${r.z.toFixed(5)}: ${r.what}: mean ${r.mean.toFixed(4)}, tiles ${r.p99.toFixed(3)}`);
  if (!passArg || bad.length) for (let i = 0; i < Math.min(pics, top.length); i++) { const r = top[i]; if (!r.mean) break; const pic = await pg.evaluate(e => __dv.pair(e.za, e.zb, true).pic, r); console.log(`  picture ${savePic(pic, `${prefix}${tag(how)}-swap-${i}.png`)}: Z ${r.z.toFixed(4)} ${r.what}, mean ${r.mean.toFixed(4)} (before | after | difference x4)`); }
}
if (swapsArg) await swapsRun();

// ------------------------------------------------------------------------------------------ R whole in AR --
async function solidRun(how = '') {
  for (const band of z0z1()) {
    const n = Math.max(1, Math.round((band.z0 - band.z1) / .05)), R = await pg.evaluate(zs => zs.map(z => __dv.solid(z)), Array.from({ length: n + 1 }, (_, i) => band.z0 - (band.z0 - band.z1) * i / n));
    const a = R.reduce((p, q) => (q.see > p.see ? q : p)), k = R.reduce((p, q) => (q.near > p.near ? q : p)), g = R.reduce((p, q) => (q.gaps > p.gaps ? q : p)), bad = k.near > .002 || a.see > .125 || g.gaps > .01; if (bad) fails++;
    console.log(`${bad ? 'FAIL' : 'ok  '} R ${how}${band.key} (${n + 1} Z): of the box round the focus at most ${(100 * k.near).toFixed(1)} % is see-through inside the clear radius${k.near ? ` (Z ${k.z.toFixed(2)})` : ''}, with the far band ${(100 * a.see).toFixed(1)} %${a.see ? ` (Z ${a.z.toFixed(2)})` : ''}, your room shows past it on at most ${(100 * Math.max(...R.map(r => r.clear))).toFixed(0)} %${band.z0 > -.35 ? `; a clear strip between two grounds in at most ${(100 * g.gaps).toFixed(0)} % of the columns${g.gaps ? ` (Z ${g.z.toFixed(2)}, ${g.tall} pixels)` : ''}` : ''}`);
  }
}
if (solidArg) await solidRun();

// ------------------------------------------------------------------------------- what every scene must pass --
if (passArg) {
  const t0 = Date.now(); console.log(`dive3, what every scene must pass, at ${w} x ${h}: ${z0z1().map(b => b.key).join(', ')}`);
  await swapsRun('page '); await sweepRun(z0z1().every(b => ['cells', 'cell', 'nucleus', 'chromatin', 'helix'].includes(b.key)) ? 0.004 : 0.01, 'page ', [false, false]);
  await look0(true, false); await swapsRun('around you '); await sweepRun(0.004, 'around you ', [true, false]);
  await look0(true, true); await swapsRun('AR '); await solidRun('');
  console.log(`(${((Date.now() - t0) / 1000).toFixed(0)} s)`);
}

// ------------------------------------------------------------------------------------------ K your head's room --
if (clearArg) {
  const n = Math.round(15.7 / clearArg), hits = [];
  for (let i = 0; i <= n; i += 25) { const zs = []; for (let j = i; j <= Math.min(n, i + 24); j++) zs.push(7.3 - 15.7 * j / n); for (const r of await pg.evaluate(zs => zs.map(z => __dv.clear(z, 0.35)), zs)) if (r.n) hits.push(r); }
  if (hits.length) fails++;
  console.log(`${hits.length ? 'FAIL' : 'ok  '} K (${n + 1} Z every ${clearArg} decades): ${hits.length ? `${hits.length} Z with something nearer your eyes than 0.35 m: ${hits.slice(0, 8).map(r => `Z ${r.z.toFixed(2)} ${r.who} ${r.d} m`).join(', ')}` : 'nothing nearer your seated eyes than 0.35 m'}`);
}

// ------------------------------------------------------------------------------------------ T the text's room --
if (textArg) {
  const [from, to] = args[1] && /:/.test(args[1]) ? args[1].split(':').map(Number) : [7.3, -8.4], n = Math.round((from - to) / textArg), hits = [];
  for (let i = 0; i <= n; i += 25) { const zs = []; for (let j = i; j <= Math.min(n, i + 24); j++) zs.push(from - (from - to) * j / n); for (const r of await pg.evaluate(([zs, b]) => zs.map(z => (b ? __dv.block(z) : __dv.text(z))), [zs, blockArg])) if (r.all) hits.push(r); }
  // (a corner of the panel touched by a thing's edge, a few points of the 5270 looked at, covers no letter: said, no failure)
  // (of the ladder's block two hundredths: the cell's skin and some of what is in it go by its lowest edge, Z -4.7 and -6.3 to -6.45, over no word)
  const bad = hits.filter(r => r.all > (blockArg ? .02 : .001)); if (bad.length) fails++;
  // (the runs of Z in which a thing crosses, and how much of the panel it takes at the most)
  const runs = new Map(); for (const r of hits) for (const k in r.who) { const l = runs.get(k) || []; runs.set(k, l); const q = l[l.length - 1]; if (q && q.z1 - r.z < 2.5 * textArg) { q.z1 = r.z; if (r.who[k] > q.most) { q.most = r.who[k]; q.at = r.z; } } else l.push({ z0: r.z, z1: r.z, most: r.who[k], at: r.z }); }
  for (const [k, l] of runs) console.log(`     ${k}: ${l.map(q => `Z ${q.z0.toFixed(2)} to ${q.z1.toFixed(2)}, at most ${(100 * q.most).toFixed(1)} % at ${q.at.toFixed(2)}`).join('; ')}`);
  const w = hits.reduce((p, q) => (!p || q.all > p.all ? q : p), null);
  console.log(`${bad.length ? 'FAIL' : 'ok  '} T ${blockArg ? 'ladder ' : ''}${ar ? 'AR ' : ''}(${n + 1} Z every ${textArg} decades): ${bad.length ? `${bad.length} Z with something between your eyes and the ${blockArg ? 'ladder' : 'text'}` : `nothing between your eyes and the ${blockArg ? 'ladder, its names and the ruler' : 'text'}`}${w ? `; the most ${(100 * w.all).toFixed(2)} % of ${blockArg ? 'it' : 'the panel'} at Z ${w.z.toFixed(2)}, about ${(100 * w.x).toFixed(0)} % from its left and ${(100 * w.y).toFixed(0)} % from its top` : ''}`);
}

// ------------------------------------------------------------------------------------------ N the linear output --
if (linearArg) {
  const CURVE = 'vec3 d3Curve(vec3 c) { vec3 q = 6.2 * c; return c * (q + 0.5) / (c * (q + 1.7) + 0.06); }';   // (the plan's line, 01 section 4; test-dive3.mjs holds look.js and lens.js to it)
  const zs = Array.from({ length: linearArg }, (_, i) => 6.9 - 15 * i / Math.max(1, linearArg - 1)), R = await pg.evaluate(([zs, c]) => zs.map(z => __dv.linear(z, c)), [zs, CURVE]);
  const bad = R.filter(r => r.own > .02 || (r.lens !== null && !(r.lens <= .02)));
  if (bad.length) fails++;
  const stock = [...new Set(R.flatMap(r => r.stock))]; if (stock.length) { fails++; console.log(`FAIL N: drawn before the lens though no material of D3's (D3.mat, or into LENS.after): ${stock.join(', ')}`); }
  console.log(`${bad.length ? 'FAIL' : 'ok  '} N (${R.length} scenes): ${R.map(r => `Z ${r.z.toFixed(1)} ${(100 * r.own).toFixed(2)} %${r.lens === null ? '' : ` / lens ${typeof r.lens === 'number' ? (100 * r.lens).toFixed(2) + ' %' : r.lens}`}`).join(', ')}`);
}
const e = real(); if (e.length) { fails++; console.log('errors:', e.slice(0, 6).join('\n').slice(0, 2000)); }
console.log(fails ? `FAIL: ${fails} failed` : 'ok');
await end(fails ? 1 : 0);
