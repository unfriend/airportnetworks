// The picnic's own test (tools/packages/AUTHORING.md, section 10, "Your own tests"; the build spec's step 6,
// docs/history/cloud-forest-picnic-design-2026-12-20.md). Two halves, one line a check, then a summary; exits 1 on a failure.
//   In Node, data/scene.bin and data/glass.bin:
//     A  its hash is the sources' (gen_scene.mjs --check: the generator's files, sets/data.js, its parameters)
//     B  every mesh whole (indices inside, boxes finite) and its bakes in range and alive: occlusion and sun visibility
//        between 0 and 1 (bytes), the skin with contact shade and sunlit parts both, the shade maps the size they say and
//        not flat
//     I  glass.bin (the glass test, picnic.glass: stage 2b of the plan for All the way in at the Cloud Forest fidelity, the
//        Cloud Forest test scene, plan row CF): its hash the sources' (gen_glass.mjs --check), its two meshes whole, and
//        the organs where they lie, measured again on the file's own positions (src/glass/organs.mjs glassChecks): the
//        liver under the wall, every bone 3 mm or more under the skin and clear of the window's carved frame, the
//        window's floor the liver, nothing of the person over the window
//   In a headless page (the app served from this checkout, the test kit's browser and settings), the story at t 8:
//     C  the eleven programs compiled with no shader error, every one of them in the renderer; no call of a load job
//        over 18 ms (PLOOK.jobMs: the aim is about 15 ms on a laptop, a headset's three to four times under the 60 ms a
//        step; 18 leaves room for a busy machine's pauses)
//     D  the caps at the standing view (the package README's): triangles <= 160,000, draws <= 14, programs <= 12, no
//        blended layer at full fade
//     E  two updates at one t give the same uniforms, draw ranges, instance counts, visibility and draw order (another t
//        between, which moves the time the sway reads); the park's sway: its weights between 0 and 1, its function
//        reading no uniform but the time (so its trees move with the time alone)
//     F  the free head: every vertex at least 0.35 m from the seat's head, the floor 1.6 m and 1.0 m below it, less an
//        allowance for what moves it in the vertex stage: the grass's blades their reach and 6 cm, the flowers' sway and
//        the person's breath 6 cm, the park's trees 25 cm (their sway at most about 22 cm)
//     G  AR shows the whole park but the sky (the owner's decision 2a); VR the sky too
//     H  the Look tab is this device's: plain and no grass change the switches and the drawing, and collab.state() not;
//        the draw order (picnic.order 1, the default: the cloth and the hair before the skin; 0 the skin first) the same
//     J  the glass and size tests (picnic.glass, picnic.size) off change nothing: nothing of the glass made or fetched at
//        the load; armed at 0 (a bench job's 0, through a stand-in HOST.bench.ab) the glass made, fetched and compiled
//        but nothing drawn differently; after both are tried (K) and put back, every mesh's arrays, draw range,
//        visibility, order and place, every uniform and the picture (a render of the scene's camera, its pixels hashed)
//        as before them
//     K  glass 1, 2 and 3 and size 0.35 and 0.1 compile and draw: one program more (picnic.glass), none failing, the
//        triangles and draws they add, the layers shown and hidden as they say, the pictures changed; each size scales the
//        sets about the point 1.2 m ahead of and 0.7 m below the seat's eyes and never moves GL.world or GL.rig, and keeps
//        the free head (as F, at 1.6 m and 1.0 m, the allowances scaled; the near trees left out at 0.1)
// usage: node packages/picnic/src/test-picnic.mjs [--only A,B,...] [--no-browser]   (about 5 s; the page's half with
//   Playwright and Chromium, as check.mjs; --no-browser runs A and B alone, as the push tier's own tests want:
//   tools/test-own.mjs --no-browser passes it once tools/lib/manifest.mjs knownTests names it)
import fs from 'fs';
import path from 'path';
import { spawnSync } from 'child_process';
import { fileURLToPath } from 'url';
import { createRequire } from 'module';
import { readScene } from './data/pack.mjs';
const here = path.dirname(fileURLToPath(import.meta.url)), PKG = path.join(here, '..'), root = path.join(PKG, '..', '..');
const args = process.argv.slice(2), oi = args.indexOf('--only'), only = oi >= 0 ? new Set(args[oi + 1].split(',')) : null, noPage = args.includes('--no-browser');
const NODE = new Set(['A', 'B', 'I']), want = k => (!only || only.has(k)) && !(noPage && !NODE.has(k));
let fails = 0, oks = 0;
const check = (id, cond, m, more) => { if (cond) { oks++; console.log(`ok   ${id}: ${m}`); } else { fails++; console.log(`FAIL ${id}: ${m}${more !== undefined ? ': ' + (typeof more === 'string' ? more : JSON.stringify(more)) : ''}`); } };
const CAP = { tris: 160000, calls: 14, programs: 12, jobMs: 18 }, CLEAR = 0.35, PROGS = ['grass', 'plants', 'ground', 'park', 'sky', 'blanket', 'gloss', 'craft', 'skin', 'hair', 'cloth'];

// ------------------------------------------------------------------------------------------------ Node --
if (want('A')) {
  const r = spawnSync(process.execPath, [path.join(here, 'data', 'gen_scene.mjs'), '--check'], { encoding: 'utf8' });
  check('A', r.status === 0, 'scene.bin\'s hash is the sources\' (gen_scene.mjs --check)', (r.stdout || '').trim() || r.stderr);
}
if (want('B')) {
  const S = readScene(fs.readFileSync(path.join(PKG, 'data', 'scene.bin'))), bad = [];
  for (const [k, m] of Object.entries(S.meshes)) {
    let top = 0;
    for (let i = 0; i < m.idx.length; i++) if (m.idx[i] > top) top = m.idx[i];
    if (!(m.n > 0 && m.idx.length % 3 === 0 && top < m.n)) bad.push(`${k}: ${m.n} vertices, ${m.idx.length} indices up to ${top}`);
    if (![...m.box[0], ...m.box[1], ...m.uvBox].every(Number.isFinite) || m.box[0].some((v, j) => v > m.box[1][j])) bad.push(`${k}: box ${JSON.stringify(m.box)}`);
  }
  check('B', !bad.length, `every mesh whole: ${Object.keys(S.meshes).join(', ')} (indices inside, boxes finite)`, bad);
  // the skin's bakes: occlusion (r) and sun visibility (g) as bytes, so 0 to 1 by construction; alive: contact shade and
  // light both, thickness and curvature not one value
  const sk = S.meshes.skin, n = sk.n, ch = c => { let lo = 255, hi = 0, s = 0; for (let i = 0; i < n; i++) { const v = sk.bake[4 * i + c]; lo = Math.min(lo, v); hi = Math.max(hi, v); s += v; } return { lo: lo / 255, hi: hi / 255, mean: s / n / 255 }; };
  const ao = ch(0), sun = ch(1), th = ch(2), cu = ch(3);
  let lit = 0, shade = 0;
  for (let i = 0; i < n; i++) { const v = sk.bake[4 * i + 1] / 255; if (v > 0.8) lit++; if (v < 0.2) shade++; }
  check('B', ao.lo < 0.5 && ao.hi > 0.9 && ao.mean > 0.3 && ao.mean < 0.98, 'the skin\'s occlusion between 0 and 1 with contact shade and open parts', ao);
  check('B', lit > n * 0.05 && shade > n * 0.05, 'the skin\'s sun visibility both sunlit and shaded (each over 5 % of its vertices)', { lit: (lit / n).toFixed(2), shade: (shade / n).toFixed(2) });
  check('B', th.hi > th.lo && cu.hi > cu.lo, 'the skin\'s thickness and curvature vary', { th, cu });
  for (const [k, mp] of Object.entries(S.maps)) {
    const span = c => { let lo = 255, hi = 0; for (let i = c; i < mp.data.length; i += 4) { lo = Math.min(lo, mp.data[i]); hi = Math.max(hi, mp.data[i]); } return hi - lo; };
    check('B', mp.data.length === mp.w * mp.h * 4 && span(0) > 64 && span(1) > 32 && mp.box.every(Number.isFinite), `the ${k} shade map ${mp.w} x ${mp.h}, its sun and occlusion not flat`, { len: mp.data.length, sun: span(0), ao: span(1) });
  }
}

if (want('I')) {
  const r = spawnSync(process.execPath, [path.join(here, 'glass', 'gen_glass.mjs'), '--check'], { encoding: 'utf8' });
  check('I', r.status === 0, 'glass.bin\'s hash is the sources\' (gen_glass.mjs --check)', (r.stdout || '').trim() || r.stderr);
  const S = readScene(fs.readFileSync(path.join(PKG, 'data', 'glass.bin'))), bad = [];
  for (const [k, m] of Object.entries(S.meshes)) {
    let top = 0;
    for (let i = 0; i < m.idx.length; i++) if (m.idx[i] > top) top = m.idx[i];
    if (!(m.n > 0 && m.idx.length % 3 === 0 && top < m.n && [...m.box[0], ...m.box[1]].every(Number.isFinite))) bad.push(`${k}: ${m.n} vertices, ${m.idx.length} indices up to ${top}`);
  }
  const w = S.header.window;
  check('I', !bad.length && S.meshes.organs && S.meshes.under && w && w.c.every(Number.isFinite), `its meshes whole (organs ${S.meshes.organs.idx.length / 3}, under ${S.meshes.under.idx.length / 3} triangles) and the window recorded`, bad);
  // the organs as the file holds them (positions decoded as the page decodes them), by region: the liver 50, bones 51 and 52
  const D = createRequire(import.meta.url)(path.join(here, 'sets', 'data.js'));
  const { personFields } = await import('./data/person.mjs'), { compile } = await import('./data/sdf.mjs'), O = await import('./glass/organs.mjs');
  const P = personFields(D), G = O.glassFields(D, P), m = S.meshes.organs, lo = m.box[0], hi = m.box[1], M = { liver: { pos: [] }, bones: { pos: [] } };
  for (let i = 0; i < m.n; i++) {
    const reg = m.misc[4 * i], p = [0, 1, 2].map(k => lo[k] + (m.pos[3 * i + k] + 32768) / 65535 * (hi[k] - lo[k]));
    if (reg === 50) M.liver.pos.push(...p); else if (reg === 51 || reg === 52) M.bones.pos.push(...p);
  }
  const c = O.glassChecks(D, compile(P.skin), G.liver, M);
  // (the floors glassChecks holds, the generator's and this test's alike: the liver the wall's depth less 5 mm under the skin,
  // the bones 3 mm, the front's bones the carved frame's width and 3 mm outside the window's column)
  const mm = v => (v * 1000).toFixed(1), fl = [O.WALL.deep - 0.005, 0.003, O.WINDOW.M + 0.003].map(mm);
  check('I', c.ok, `the organs where they lie: the liver ${mm(c.liverDepth)} mm or more under the skin (floor ${fl[0]}), the bones ${mm(c.boneDepth)} mm (floor ${fl[1]}), ${mm(c.boneWin)} mm or more outside the window's column (floor ${fl[2]}), the window's floor the liver (${c.floor} of ${c.floorN}), nothing over it (${c.clear} of ${c.clearN})`, c);
}

// ------------------------------------------------------------------------------------------- the page --
if (['C', 'D', 'E', 'F', 'G', 'H', 'J', 'K'].some(want)) {
  const { serve } = await import(path.join(root, 'tools', 'lib', 'serve.mjs'));
  const { launch, setTestPage } = await import(path.join(root, 'tools', 'lib', 'browser.mjs'));
  const srv = await serve(root, { port: 0 }), port = srv.port || (srv.address && srv.address().port);
  const b = await launch('soft');
  try {
    const ctx = await b.newContext({ viewport: { width: 640, height: 400 }, serviceWorkers: 'block' });
    await setTestPage(ctx);
    const pg = await ctx.newPage(), errs = [], shaderErr = [];
    pg.on('pageerror', e => errs.push((e.stack || e.message).split('\n').slice(0, 2).join(' | ')));
    pg.on('console', m => { const t = m.text(); if (/shader|WebGLProgram|compile/i.test(t) && m.type() !== 'log') shaderErr.push(t.slice(0, 300)); });
    await pg.goto(`http://127.0.0.1:${port}/index.html?nosw#picnic&t=8`);
    await pg.waitForFunction(() => typeof HOST === 'object' && HOST.curKey === 'picnic' && HOST.cur && HOST.cur.peek('LOAD.done'), null, { timeout: 180000 });
    await pg.waitForTimeout(2000);   // (a few frames drawn at the standing view)
    const peek = src => pg.evaluate(s => JSON.stringify(HOST.cur.peek(s)), src).then(s => (s === undefined ? undefined : JSON.parse(s)));
    if (want('C')) {
      const r = await peek(`(() => { const I = GL.renderer.info, names = (I.programs || []).map(p => p.name);
        return { names, bad: (I.programs || []).filter(p => p.diagnostics && p.diagnostics.runnable === false).map(p => p.name), mats: PLOOK.mats.map(m => m.name), err: PLOOK.err ? String(PLOOK.err) : null, jobs: PLOOK.jobMs }; })()`);
      const want11 = PROGS.map(k => 'picnic.' + k), missing = want11.filter(n => !r.names.includes(n));
      check('C', !missing.length && r.mats.length === 11, 'the eleven programs are in the renderer (each material compiled)', { missing, mats: r.mats.length });
      check('C', !r.bad.length && !shaderErr.length && !r.err, 'no shader error, and scene.bin was had', { bad: r.bad, console: shaderErr.slice(0, 3), err: r.err });
      check('C', !errs.length, 'no error on the page', errs.slice(0, 3));
      const slow = r.jobs.slice().sort((p, q) => q[1] - p[1]).slice(0, 3).map(([j, ms]) => `job ${j} ${ms} ms`).join(', ');
      check('C', r.jobs.length > 20 && r.jobs.every(([, ms]) => ms <= CAP.jobMs), `no call of a load job over ${CAP.jobMs} ms (${r.jobs.length} calls; slowest: ${slow})`);
    }
    if (want('D')) {
      const r = await peek(`(() => { const I = GL.renderer.info.render, progs = (GL.renderer.info.programs || []).filter(p => /^picnic\\./.test(p.name)).length;
        return { tris: I.triangles, calls: I.calls, progs, blended: PLOOK.mats.filter(m => m.transparent).map(m => m.name), t: APP.t }; })()`);
      check('D', r.tris > 50000 && r.tris <= CAP.tris, `triangles at the standing view <= ${CAP.tris}`, r.tris);
      check('D', r.calls <= CAP.calls, `draws <= ${CAP.calls}`, r.calls);
      check('D', r.progs <= CAP.programs, `the picnic's programs <= ${CAP.programs}`, r.progs);
      check('D', !r.blended.length, 'no blended layer at full fade', r.blended);
    }
    if (want('E')) {
      const r = await peek(`(() => {
        const S = { meadow_a: 1, rug_a: 1, person_a: 1 }, val = v => v === null || v === undefined ? null : typeof v === 'number' || typeof v === 'boolean' ? v
          : v.isTexture ? 'tex:' + v.uuid : v.elements ? Array.from(v.elements) : v.toArray ? v.toArray() : String(v);
        const snap = () => { const o = {};
          for (const m of PLOOK.mats) for (const k in m.uniforms) o[m.name + '.' + k] = val(m.uniforms[k].value);
          for (const k of SET_ORDER) GL.sets[k].group.traverse(x => { if (x.isMesh) o['vis.' + k + '.' + (x.name || x.material.name)] = [x.visible, x.geometry.drawRange.start, x.geometry.drawRange.count, x.geometry.instanceCount === undefined ? null : x.geometry.instanceCount, x.renderOrder]; });
          return JSON.stringify(o); };
        const up = t => { for (const k of SET_ORDER) { PLOOK.last = -1; GL.sets[k].update(S, t, 0); } };
        up(8); up(8); const a = snap(); up(8); const a2 = snap(); up(23.3); const mid = snap(); up(8); const b = snap();
        const diff = Object.keys(JSON.parse(a)).filter(k => JSON.stringify(JSON.parse(a)[k]) !== JSON.stringify(JSON.parse(b)[k]));
        // (the park's sway: its weights, Int16 normalised, between 0 and 1; its function in the vertex stage reading no
        // uniform but uTime, and main moving the position by it)
        const pm = PLOOK.mats.find(m => m.name === 'picnic.park'), vs = pm.vertexShader, body = (vs.match(/vec3 parkSway\\([^)]*\\)\\s*\\{([\\s\\S]*?)\\n\\}/) || [])[1] || '';
        const reads = [...new Set(body.match(/\\bu[A-Z]\\w*/g) || [])], sw = MEADOW.geo.park.attributes.aSway, w = sw.array, sc = sw.normalized ? 32767 : 1;
        let lo = Infinity, hi = -Infinity; for (let i = 0; i < w.length; i += 2) { lo = Math.min(lo, w[i] / sc); hi = Math.max(hi, w[i] / sc); }
        return { same: a === a2 && a === b, moved: mid !== a, timeMoved: JSON.parse(mid)['picnic.park.uTime'] !== JSON.parse(a)['picnic.park.uTime'], diff, n: Object.keys(JSON.parse(a)).length,
          sway: { reads, lo, hi, used: /position \\+ parkSway\\(position, n, aSway\\.x, ph\\)/.test(vs) } };
      })()`);
      check('E', r.same, `two updates at one t give the same uniforms, draw ranges, instance counts, visibility and draw order (${r.n} values; another t between)`, r.diff.slice(0, 6));
      check('E', r.moved && r.timeMoved, 'and another t moves something, the time the park\'s sway reads among it (the test sees the time)');
      check('E', r.sway.lo >= 0 && r.sway.hi <= 1 && r.sway.hi > 0.5 && r.sway.used && r.sway.reads.length === 1 && r.sway.reads[0] === 'uTime', 'the park\'s sway: its weights between 0 and 1, reading no uniform but uTime, the position moved by it', r.sway);
    }
    if (want('F')) {
      const r = await peek(`(() => {
        const inv = new THREE.Matrix4().copy(GL.world.matrixWorld).invert(), M = new THREE.Matrix4(), v = new THREE.Vector3(), out = {};
        for (const h of [1.6, 1.0]) for (const k of SET_ORDER) GL.sets[k].group.traverse(o => {
          if (!o.isMesh || !o.geometry.attributes.position) return;
          const g = o.geometry, P = g.attributes.position, name = k + '.' + (o.name || o.material.name);
          let best = Infinity;
          M.multiplyMatrices(inv, o.matrixWorld);
          if (g.attributes.iP) {   // (the grass: each tuft's root, less its blades' reach and its sway)
            let reach = 0; for (let i = 0; i < P.count; i++) reach = Math.max(reach, Math.hypot(P.getX(i), P.getY(i), P.getZ(i)));
            const I = g.attributes.iP, n = Math.min(I.count, Math.max(g.instanceCount || 0, I.count));
            for (let i = 0; i < n; i++) { v.set(I.getX(i), 0, I.getY(i)).applyMatrix4(M); best = Math.min(best, Math.hypot(v.x, v.y - h, v.z) - reach * I.getW(i) - 0.06); }
          } else { const sway = o.material.name === 'picnic.park' ? 0.25 : 0.06;   // (the park's trees: their sway at most about 22 cm)
            for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).applyMatrix4(M); best = Math.min(best, Math.hypot(v.x, v.y - h, v.z) - sway); } }
          out[name + '@' + h] = Math.round(best * 1000) / 1000;
        });
        return out;
      })()`);
      const low = Object.entries(r).filter(([, d]) => !(d >= CLEAR)), near = Object.entries(r).sort((p, q) => p[1] - q[1]).slice(0, 3);
      check('F', Object.keys(r).length >= 22 && !low.length, `every vertex at least ${CLEAR} m from the seat's head, standing (1.6 m) and seated (1.0 m), with an allowance for sway and breath (6 cm, the park's 25 cm; nearest: ${near.map(([k, d]) => `${k} ${d.toFixed(2)} m`).join(', ')})`, low);
    }
    if (want('G')) {
      const r = await peek(`(() => {
        const S = { meadow_a: 1 }, was = { on: XR.on, mode: XR.mode }, s = GL.sets.meadow, vis = () => { const o = {}; s.group.traverse(x => { if (x.isMesh) o[x.material.name] = x.visible; }); return o; };
        let ar, vr;
        try { XR.on = true; XR.mode = 'immersive-ar'; PLOOK.last = -1; s.update(S, 8, 0); ar = vis(); XR.mode = 'immersive-vr'; PLOOK.last = -1; s.update(S, 8, 0); vr = vis(); }
        finally { XR.on = was.on; XR.mode = was.mode; PLOOK.last = -1; s.update(S, 8, 0); }
        return { ar, vr };
      })()`);
      const hidden = Object.entries(r.ar).filter(([, on]) => !on).map(([k]) => k);
      check('G', hidden.length === 1 && hidden[0] === 'picnic.sky', 'AR draws the whole park but the sky (grass, flowers, ground, trees)', r.ar);
      check('G', Object.values(r.vr).every(Boolean), 'VR draws the sky too', r.vr);
    }
    if (want('H')) {
      const r = await peek(`(() => {
        const st = () => JSON.stringify(HOST.cur.collab.state()), s0 = st(), S = { meadow_a: 1 }, g = GL.sets.meadow;
        const grassOn = () => { let on = null; g.group.traverse(x => { if (x.isMesh && x.material.name === 'picnic.grass') on = x.visible; }); return on; };
        setLook('look', 'plain'); setLook('grass', 0); g.update(S, 8, 0);
        const plain = PLOOK.U.uSw.value.toArray().concat([PLOOK.U.uSw2.value.x]), grass = grassOn(), s1 = st(), x1 = Object.assign({}, PLOOK.X);
        setLook('look', 'full'); setLook('grass', 1); g.update(S, 8, 0);
        const full = PLOOK.U.uSw.value.toArray().concat([PLOOK.U.uSw2.value.x]), grass2 = grassOn(), s2 = st();
        // (the draw order: picnic.order 0 the skin first, 1 the cloth and the hair before it; collab.state() the same)
        const P = GL.sets.person, ord = () => { const o = {}; P.group.traverse(x => { if (x.isMesh && /^(skin|hair|cloth)$/.test(x.name)) o[x.name] = x.renderOrder; }); return o; };
        setLook('order', 0); P.update({ person_a: 1 }, 8, 0); const o0 = ord(), s3 = st();
        setLook('order', 1); P.update({ person_a: 1 }, 8, 0); const o1 = ord(), s4 = st();
        return { plain, full, grass, grass2, same: s0 === s1 && s0 === s2, x1, state: s0, o0, o1, sameOrd: s0 === s3 && s0 === s4 };
      })()`);
      check('H', r.plain.every(v => v === 0) && r.full.every(v => v === 1), 'Look plain turns glint, tone, ao, sss and detail off together, full back on', { plain: r.plain, full: r.full });
      check('H', r.grass === false && r.grass2 === true, 'Grass none hides the grass, full shows it again');
      check('H', r.same && !/look|grass|detail|far/.test(r.state), 'collab.state() is the same through it all, with nothing of the look in it', r.state);
      check('H', r.o1.cloth < r.o1.hair && r.o1.hair < r.o1.skin && r.o0.skin < r.o0.hair && r.o0.hair < r.o0.cloth && r.sameOrd && !/order/.test(r.state),
        'picnic.order 1 (the default) draws the cloth and the hair before the skin, 0 the skin first; collab.state() the same', { o0: r.o0, o1: r.o1 });
    }
    if (want('J') || want('K')) {
      await peek(`(APP.playing = false, APP.seek(8), 1)`);
      await pg.waitForTimeout(1500);
      // the snapshot (every mesh of the sets but the glass test's own: its arrays hashed, draw range, visibility, order,
      // place; every uniform of the look's materials but the time) and the picture: the scene's camera rendered at 320 x
      // 200, its pixels hashed, with the draw's triangles and calls
      const SNAP = `(() => {
        const S = { meadow_a: 1, rug_a: 1, person_a: 1 }; for (const k of SET_ORDER) { PLOOK.last = -1; GL.sets[k].update(S, 8, 0); }
        const h = a => { const u = new Uint8Array(a.buffer, a.byteOffset, a.byteLength); let x = 2166136261; for (let i = 0; i < u.length; i++) { x ^= u[i]; x = Math.imul(x, 16777619); } return (x >>> 0).toString(16) + ':' + u.length; };
        const val = v => v === null || v === undefined ? null : typeof v === 'number' || typeof v === 'boolean' ? v : v.isTexture ? 'tex:' + v.uuid : v.elements ? Array.from(v.elements) : v.toArray ? v.toArray() : String(v);
        const o = {};
        for (const k of SET_ORDER) GL.sets[k].group.traverse(x => { if (!x.isMesh || /^glass\./.test(x.name)) return; const g = x.geometry, at = [];
          for (const n in g.attributes) at.push(n + '=' + h(g.attributes[n].array)); if (g.index) at.push('index=' + h(g.index.array));
          o[k + '.' + (x.name || x.material.name)] = [x.visible, g.drawRange.start, g.drawRange.count, g.instanceCount === undefined ? null : g.instanceCount, x.renderOrder, x.material.name, at.join(' '), Array.from(x.matrixWorld.elements)]; });
        for (const m of PLOOK.mats) for (const k in m.uniforms) if (k !== 'uTime') o[m.name + '.' + k] = val(m.uniforms[k].value);
        const R = GL.renderer, rt = new THREE.WebGLRenderTarget(320, 200), was = R.getRenderTarget();
        R.setRenderTarget(rt); R.clear(); R.render(GL.scene, GL.camera);
        const tris = R.info.render.triangles, calls = R.info.render.calls, px = new Uint8Array(320 * 200 * 4);
        R.readRenderTargetPixels(rt, 0, 0, 320, 200, px); R.setRenderTarget(was); rt.dispose();
        const progs = (R.info.programs || []).filter(p => /^picnic\./.test(p.name)), bad = progs.filter(p => p.diagnostics && p.diagnostics.runnable === false).map(p => p.name);
        return { snap: JSON.stringify(o), pic: h(px), tris, calls, progs: progs.length, names: progs.map(p => p.name).sort(), bad,
          rig: Array.from(GL.rig.matrixWorld.elements).concat(GL.world.position.toArray(), GL.world.scale.toArray()) };
      })()`;
      const before = await peek(SNAP), made0 = await peek('PGLASS.G.made');
      const errs0 = errs.length, shader0 = shaderErr.length, res = {};
      // armed at 0: a bench job that set picnic.glass to 0 (a stand-in HOST.bench.ab for the moment, then put back as it was)
      let armed = null, armInfo = null;
      await pg.evaluate(() => { window.__benchWas = [('bench' in HOST), HOST.bench]; HOST.bench = { ab: (n, d) => (n === 'picnic.glass' ? 0 : d) }; });
      try {
        await peek('(PLOOK.last = -1, 1)');
        await pg.waitForFunction(() => HOST.cur.peek('!!(PGLASS.G.organs || PGLASS.G.err)'), null, { timeout: 30000 });
        await pg.waitForTimeout(400);
        armed = await peek(SNAP);
        armInfo = await peek(`({ arm: PLOOK.sw.arm, glass: PLOOK.sw.glass, err: PGLASS.G.err ? String(PGLASS.G.err) : null, shown: ['skin', 'shirt', 'rest', 'organs', 'under'].filter(k => PGLASS.G[k] && PGLASS.G[k].visible) })`);
      } finally {
        await pg.evaluate(() => { const [had, was] = window.__benchWas; if (had) HOST.bench = was; else delete HOST.bench; delete window.__benchWas; });
        await peek('(PLOOK.last = -1, 1)');
      }
      const glassOn = async (g, k) => {
        await peek(`(PLOOK.X.glass = ${g}, PLOOK.X.size = ${k}, PLOOK.last = -1, 1)`);
        if (g) await pg.waitForFunction(() => HOST.cur.peek('!!(PGLASS.G.organs || PGLASS.G.err)'), null, { timeout: 30000 });
        await pg.waitForTimeout(400);
        const r = await peek(SNAP), v = await peek(`(() => { const o = {}; GL.sets.person.group.traverse(x => { if (x.isMesh) o[x.name] = x.visible; });
          const gs = SET_ORDER.map(k => GL.sets[k].group), Ms = PLOOK.Ms ? Array.from(PLOOK.Ms.elements) : null, inv = new THREE.Matrix4().copy(GL.world.matrixWorld);
          if (PLOOK.Ms) inv.multiply(PLOOK.Ms); inv.invert();
          return { vis: o, scale: gs.map(g => g.scale.x), pos: gs.map(g => g.position.toArray()), Ms, invOk: inv.elements.every((e, i) => Math.abs(e - PLOOK.U.uWorldInv.value.elements[i]) < 1e-9),
            cut: MEADOW.geo.park.drawRange.start, err: PGLASS.G.err ? String(PGLASS.G.err) : null, head: PGLASS.G.head ? PGLASS.G.head.stats : null,
            shirtTris: PGLASS.G.shirt ? PGLASS.G.shirt.geometry.index.count / 3 : 0, rest: !!(PGLASS.G.rest && PGLASS.G.rest.visible) }; })()`);
        res[`g${g}s${k}`] = Object.assign(r, v);
        return res[`g${g}s${k}`];
      };
      // the free head at a size (as F, with the scaled allowances; the park's vertices only those its draw range draws), in
      // a pretend placement: XR on, GL.world at -h (the eyes h up), each set updated, then all put back
      const FREE = (k, h) => `(() => {
        const was = { on: XR.on, y: GL.world.position.y }, S = { meadow_a: 1, rug_a: 1, person_a: 1 }, out = {};
        try {
          XR.on = true; GL.world.position.y = -${h}; GL.world.updateMatrixWorld(true);
          PLOOK.X.size = ${k}; for (const s of SET_ORDER) { PLOOK.last = -1; GL.sets[s].update(S, 8, 0); }
          GL.world.updateMatrixWorld(true);
          const inv = new THREE.Matrix4().copy(GL.world.matrixWorld).invert(), M = new THREE.Matrix4(), v = new THREE.Vector3();
          for (const s of SET_ORDER) GL.sets[s].group.traverse(o => {
            if (!o.isMesh || !o.visible || !o.geometry.attributes.position) return;
            const g = o.geometry, P = g.attributes.position, name = s + '.' + (o.name || o.material.name);
            M.multiplyMatrices(inv, o.matrixWorld); const sc = M.getMaxScaleOnAxis();
            let best = Infinity;
            if (g.attributes.iP) {
              let reach = 0; for (let i = 0; i < P.count; i++) reach = Math.max(reach, Math.hypot(P.getX(i), P.getY(i), P.getZ(i)));
              const I = g.attributes.iP, n = Math.min(I.count, Math.max(g.instanceCount || 0, I.count));
              for (let i = 0; i < n; i++) { v.set(I.getX(i), 0, I.getY(i)).applyMatrix4(M); best = Math.min(best, Math.hypot(v.x, v.y - ${h}, v.z) - (reach * I.getW(i) + 0.06) * sc); }
            } else {
              const sway = (o.material.name === 'picnic.park' ? 0.25 : 0.06) * sc, ix = g.index, used = ix && g.drawRange.start > 0 ? new Uint8Array(P.count) : null;
              if (used) for (let i = g.drawRange.start; i < ix.count; i++) used[ix.getX(i)] = 1;
              for (let i = 0; i < P.count; i++) { if (used && !used[i]) continue; v.fromBufferAttribute(P, i).applyMatrix4(M); best = Math.min(best, Math.hypot(v.x, v.y - ${h}, v.z) - sway); }
            }
            out[name] = Math.round(best * 1000) / 1000;
          });
          out.$cut = MEADOW.geo.park.drawRange.start; out.$eye = PLOOK.sw.eye; out.$q = GL.sets.person.group.position.toArray().map(x => Math.round(x * 1e4) / 1e4);
        } finally { XR.on = was.on; GL.world.position.y = was.y; GL.world.updateMatrixWorld(true); for (const s of SET_ORDER) { PLOOK.last = -1; GL.sets[s].update(S, 8, 0); } }
        return out;
      })()`;
      const g1 = await glassOn(1, 1), g2 = await glassOn(2, 1), g3 = await glassOn(3, 1), s35 = await glassOn(2, 0.35), s10 = await glassOn(2, 0.1), z35 = await glassOn(0, 0.35), z10 = await glassOn(0, 0.1);
      const free = {};
      for (const k of [0.35, 0.1]) for (const h of [1.6, 1.0]) { await peek(`(PLOOK.X.glass = 2, 1)`); free[`${k}@${h}`] = await peek(FREE(k, h)); }
      await peek(`(PLOOK.X.glass = 0, PLOOK.X.size = 1, PLOOK.last = -1, 1)`);
      await pg.waitForTimeout(400);
      const after = await peek(SNAP);
      if (want('K')) {
        const st = g1.head || {}, org = (st.tris || {}).liver + (st.tris || {}).bones + (st.tris || {}).slab, und = (st.tris || {}).under;
        check('K', !g1.err && !g1.bad.length && !s10.bad.length && shaderErr.length === shader0 && errs.length === errs0 && g1.names.includes('picnic.glass') && g1.progs === before.progs + 1 && s10.progs === g1.progs && g1.progs <= CAP.programs,
          `glass and size compile: one program more (picnic.glass; ${g1.progs} of the picnic's in all, cap ${CAP.programs}), none failing, no error on the page`, { err: g1.err, bad: g1.bad.concat(s10.bad), progs: [before.progs, g1.progs, s10.progs], console: shaderErr.slice(shader0, shader0 + 3), page: errs.slice(errs0, errs0 + 3) });
        const sh = g3.shirtTris;
        check('K', g1.tris - before.tris === org + und && g1.calls === before.calls + 2 && g2.tris - before.tris === org + und && g2.calls === before.calls + 3 && g2.calls <= CAP.calls
          && sh > 0 && g3.tris - before.tris === org + und - sh && g3.calls === before.calls + 2,
          `glass 1 draws the organs and the skin under the shirt (${org} and ${und} triangles, two draws more: ${g1.tris}, ${g1.calls} draws), glass 2 the shirt in two too (${g2.tris}, ${g2.calls} draws, cap ${CAP.calls}), glass 3 the shirt left out (${sh} fewer: ${g3.tris}, ${g3.calls} draws)`, { before: [before.tris, before.calls], g1: [g1.tris, g1.calls], g2: [g2.tris, g2.calls], g3: [g3.tris, g3.calls], org, und, sh });
        const v1 = g1.vis, v2 = g2.vis, v3 = g3.vis, on = o => Object.entries(o).filter(([, x]) => x).map(([n]) => n).sort().join(' ');
        check('K', !v1.skin && v1.cloth && v1['glass.22'] && v1['glass.19'] && v1['glass.20'] && !v1['glass.21'] && !g1.rest && !v2.skin && !v2.cloth && v2['glass.22'] && v2['glass.21'] && v2['glass.20'] && v2['glass.19'] && g2.rest && v2.hair
          && !v3.skin && !v3.cloth && v3['glass.22'] && !v3['glass.21'] && v3['glass.20'] && v3['glass.19'] && g3.rest && v3.hair,
          'glass 1 the skin as glass (22) with the organs (19) and the skin under the shirt (20), the cloth as it is; glass 2 the shirt as glass (21) over it, the shorts and jumper as they were; glass 3 the same without the shirt', { g1: on(v1), g2: on(v2), g3: on(v3) });
        check('K', new Set([before.pic, g1.pic, g2.pic, g3.pic, s35.pic, s10.pic, z35.pic, z10.pic]).size === 8, 'every picture of glass 1, 2 and 3, size 0.35 and 0.1 (with glass 2 and without) differs from the others and from the picnic as it is');
        const q = (k, eye) => [0, eye - 0.7, -1.2].map(x => x * (1 - k));
        const placed = (r, k) => r.scale.every(x => x === k) && r.pos.every(p => p.every((x, i) => Math.abs(x - q(k, 1.6)[i]) < 1e-9)) && r.invOk;
        check('K', placed(s35, 0.35) && placed(s10, 0.1) && placed(z10, 0.1) && s35.rig.join() === before.rig.join() && s10.rig.join() === before.rig.join(),
          'each size scales every set about the point 1.2 m ahead of and 0.7 m below the eyes (the shaders\' camera with it); GL.world and GL.rig never moved', { s35: [s35.scale, s35.pos[0]], s10: [s10.scale, s10.pos[0]] });
        const lows = [], near = [];
        for (const [kh, o] of Object.entries(free)) for (const [n, d] of Object.entries(o)) if (n[0] !== '$') { near.push([kh + ' ' + n, d]); if (!(d >= CLEAR)) lows.push([kh + ' ' + n, d]); }
        near.sort((p, r) => p[1] - r[1]);
        const qOk = Object.entries(free).every(([kh, o]) => { const [k, h] = kh.split('@').map(Number); return o.$eye === h && o.$q.every((x, i) => Math.abs(x - q(k, h)[i]) < 1e-3); });
        check('K', near.length >= 40 && !lows.length && qOk && s35.cut === 0 && free['0.1@1.6'].$cut > 0,
          `the free head at sizes 0.35 and 0.1, standing and seated: every vertex ${CLEAR} m or more from the seat's head with the allowances scaled (nearest: ${near.slice(0, 2).map(([n, d]) => `${n} ${d.toFixed(2)} m`).join(', ')}); the near trees left out at 0.1 (the park's draw from index ${free['0.1@1.6'].$cut}), kept at 0.35`, { lows: lows.slice(0, 6), qOk, cut: [s35.cut, free['0.1@1.6'].$cut] });
      }
      if (want('J')) {
        check('J', made0 === false, 'nothing of the glass test made or fetched at the load (picnic.glass 0)');
        check('J', armed && armInfo && armInfo.arm && armInfo.glass === 0 && !armInfo.err && !armInfo.shown.length && armed.names.includes('picnic.glass') && armed.snap === before.snap && armed.pic === before.pic && armed.tris === before.tris && armed.calls === before.calls,
          `armed at 0 (a bench job's 0): the glass made, glass.bin come and its program linked (${armed && armed.progs} of the picnic's), nothing of it shown, the picture, triangles and draws as before`, { armInfo, progs: armed && armed.progs, pic: armed && [before.pic, armed.pic], tris: armed && [before.tris, armed.tris] });
        const a = JSON.parse(before.snap), b = JSON.parse(after.snap), diff = Object.keys(a).filter(k => JSON.stringify(a[k]) !== JSON.stringify(b[k])).concat(Object.keys(b).filter(k => !(k in a)));
        check('J', !diff.length && before.pic === after.pic && before.tris === after.tris && before.calls === after.calls && before.rig.join() === after.rig.join(),
          `both off again after them: every mesh's arrays, draw range, visibility, order and place, every uniform (${Object.keys(a).length} values) and the picture (${before.tris} triangles, ${before.calls} draws) as before`, { diff: diff.slice(0, 6), pic: [before.pic, after.pic], tris: [before.tris, after.tris] });
      }
    }
    await ctx.close();
  } finally {
    await b.close();
    if (srv.close) srv.close();
  }
}
if (noPage) console.log('(the page\'s checks, C to H, J and K, left out: --no-browser)');
console.log(fails ? `${oks} of ${oks + fails} checks passed, ${fails} FAILED` : `${oks} of ${oks} checks passed`);
process.exit(fails ? 1 : 0);
