// How near a built story comes to your face in a headset: an eye at the seat looks all six ways and says what is nearest.
// The house rule: nothing nearer than 0.35 m to where your head was as the scene was placed (docs/agents/stories.md, "A free head").
//   node tools/story/seat.mjs <key> [--at 30,95 | --every 4] [--near .6]
// Every surface counts, clear and faint ones too; the backdrop does not, nor points, lines and labels. Exits 1 on a page error
// and where something is nearer than the rule, or than what the story agreed to there (tools.json, seat.agreed); what is no
// surface at all, a veil of fog about the seat, a story names (seat.not). Against false readings it does what the six film
// stories' own copies had each found out:
//   what a drawing cuts away near your seat goes by this eye, not the page's camera (FX.u.uSeat);
//   the story stands as in a session, its own turn for a headset with it (page.mjs, seated: frameView, frameSets);
//   one pixel alone is the arithmetic of a sheet seen along its edge, or a speck of dust: its neighbour must say much the same
//   (a lone pixel inside the rule is told, and is no failure);
//   what is near is looked at twice more, the eye turned by a hair, and the farthest answer counts: in a triangle thin as a
//   thread one pixel's distance can come out wrong, a thing that is there is there all three times;
//   what a see-through material leaves wholly clear is not there, a thing that has faded out before it is put away.
import { tool, fill, momentsOf, told, secs } from './lib.mjs';
import { start } from './page.mjs';

const { S, V } = tool({ name: 'seat', usage: 'node tools/story/seat.mjs <key> [--at 30,95 | --every 4] [--near .6]',
  about: 'The nearest thing to the viewer\'s face, as the headset places the story (0.35 m is the house rule).',
  flags: {
    at: { type: 'string', value: '<s,s>', help: 'story seconds, or a:b:n (none: the story\'s own, else each chapter\'s middle)' },
    every: { type: 'number', value: '<s>', help: 'the whole story, a moment every so many seconds' }, near: { type: 'number', value: '<m>', default: .6, help: 'names what is nearer than this (0.6)' },
  } });
/* global GL, FX, THREE */
function LOOKER(k, { not }) {   // (in the page, inside the story)
  const N = 160, r = GL.renderer, rt = new THREE.WebGLRenderTarget(N, N, { type: THREE.FloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, depthBuffer: false }), px = new Float32Array(4 * N * N), made = new Map();
  const cam = new THREE.PerspectiveCamera(90, 1, .02, 100), WAY = { ahead: [0, 0], left: [0, 90], right: [0, -90], behind: [0, 180], up: [90, 0], down: [-90, 0] };
  // (one over the distance, the largest kept. A maximum takes no factors: these are only kept apart from an additive pair, tools/three/test-compat.mjs)
  const MAX = { side: THREE.DoubleSide, depthTest: false, depthWrite: false, transparent: true, blending: THREE.CustomBlending, blendEquation: THREE.MaxEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendEquationAlpha: THREE.MaxEquation, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor };
  // (what a blended material leaves wholly clear, no cover and no light, is not there: a wheel that has faded out before it is put away)
  const twin = m => { let o = made.get(m); if (!o) made.set(m, o = k.twin(m, m.transparent || m.alphaToCoverage ? 'vec4(max({it}.a, max({it}.r, max({it}.g, {it}.b)) * ' + (m.premultipliedAlpha || m.blending !== THREE.NormalBlending ? '1.0' : '0.0') + ') > 0.004 ? gl_FragCoord.w : 0.0, 0.0, 0.0, 1.0)' : 'vec4(gl_FragCoord.w, 0.0, 0.0, 1.0)', MAX)); return o; };
  return function look(near) {
    const w = GL.world, all = [], hid = []; GL.scene.updateMatrixWorld(true);
    const left = e => { const n = k.nameOf([].concat(e.material)[0]); return n === 'fx-back' || not.includes(n) || (!!e.name && not.includes(e.name)); };
    const see = (e, on) => { on = on && e.visible; if (on && e.isMesh && e.material && !left(e)) all.push([e, e.material, e.layers.mask]); for (const c of e.children) see(c, on); }; see(w, true);
    const mine = new Set(all.map(a => a[0])); GL.scene.traverse(e => { if ((e.isSprite || e.isLine || e.isPoints || (e.isMesh && !mine.has(e))) && e.visible && !e.children.length) { hid.push(e); e.visible = false; } });
    for (const [e, m] of all) e.material = Array.isArray(m) ? m.map(twin) : twin(m);
    const tt = r.getRenderTarget(), auto = r.autoClear, cc = new THREE.Color(), ca = r.getClearAlpha(); r.getClearColor(cc); r.setClearColor(0, 0); r.autoClear = true;
    const fx = (() => { try { return FX.u.uSeat.value; } catch (e) { return null; } })();
    const run = (turn = 0) => {
      let best = { d: 1e3, lone: 1e3 }; if (fx) fx.copy(GL.rig.position); cam.position.copy(GL.rig.position);
      for (const way in WAY) {
        cam.rotation.set((WAY[way][0] + turn) * Math.PI / 180, (WAY[way][1] + .7 * turn) * Math.PI / 180, 0); cam.updateMatrixWorld(true); GL.lensOff = true; r.setRenderTarget(rt); k.raw.call(r, GL.scene, cam); r.readRenderTargetPixels(rt, 0, 0, N, N, px);
        for (let i = 0; i < N * N; i++) {
          let q = px[4 * i]; if (!(q > .02)) continue;
          const c = i % N, l = (i - c) / N, x = (c + .5) / N * 2 - 1, y = (l + .5) / N * 2 - 1, far = Math.hypot(1, x, y); if (far / q < best.lone) best.lone = far / q; let m = 0; if (c) m = px[4 * i - 4]; if (c < N - 1) m = Math.max(m, px[4 * i + 4]); if (l) m = Math.max(m, px[4 * (i - N)]); if (l < N - 1) m = Math.max(m, px[4 * (i + N)]); q = Math.min(q, 1.15 * m); if (!(q > .02)) continue;
          const d = far / q; if (d < best.d) best = { d, lone: best.lone, way, x: +x.toFixed(2), y: +y.toFixed(2) };
        }
      }
      return best;
    };
    const sure = () => { let b = run(), lone = b.lone; if (b.d < near || lone < .35) for (const t of [.31, -.43]) { const c = run(t); lone = Math.max(lone, c.lone); if (c.d > b.d) b = c; } b.lone = lone; return b; };
    try {
      const b = sure();
      if (b.d < near) {   // whose it is: each drawing alone
        let q = 1e3; const name = e => { let n = ''; for (let p = e; p && p !== w; p = p.parent) if (p.name) n = p.name + (n ? '/' + n : ''); return n; }, of = e => { for (const s in GL.sets) for (let p = e; p; p = p.parent) if (p === GL.sets[s].group) return s; return ''; };
        for (const a of all) a[0].layers.set(5);
        for (const a of all) { if (!a[2]) continue; a[0].layers.set(0); const c = sure(); a[0].layers.set(5); if (c.d < q) { q = c.d; b.who = `${of(a[0])}: ${name(a[0]) || 'no name'}, ${k.nameOf([].concat(a[1])[0])}`; } }
        for (const a of all) a[0].layers.mask = a[2];
      }
      b.R = w.scale.x; return b;
    } finally {
      for (const [e, m] of all) e.material = m; for (const e of hid) e.visible = true; r.setRenderTarget(tt); r.autoClear = auto; r.setClearColor(cc, ca);
    }
  };
}
const t0 = Date.now(), app = await start(), pg = await app.page(S.key, { w: 480, h: 270, bare: true, lens: 0 });
const quit = async code => { await app.end(); if (pg.errors.length) console.log('THE PAGE SAID\n' + pg.errors.join('\n').slice(0, 3000)); process.exit(pg.errors.length ? 1 : code); };
if (pg.dead) await quit(1);
if (!S.chapters.length) fill(S, await pg.facts());
const no = (S.decl.seat || {}).not || []; await pg.put('__look', LOOKER, { not: no.map(n => n.name) });
for (const n of no) console.log(`(not counted: ${n.name}, ${n.why})`);
const T = V.every ? Array.from({ length: Math.floor(S.end / V.every) + 1 }, (_, i) => i * V.every) : momentsOf(S, V.at), done = told('moment', T.length), agreed = (S.decl.seat || {}).agreed || []; let low = { d: 1e3 }, bad = [];
for (const s of T) {
  await pg.at(s); const b = await pg.p.evaluate(near => window.__k.seated(false, 1760, (S, t) => { window.__k.lit(S, t); return window.__look(near); }), V.near), a = agreed.find(a => s >= a.from && s <= a.to); if (b.d < low.d) low = { ...b, s };
  const ok = b.d >= .35 || (a && b.d >= a.least); if (!ok) bad.push(+s.toFixed(2));
  console.log(`${String(+s.toFixed(2)).padStart(7)} s  ${b.d > 50 ? 'nothing' : b.d.toFixed(2) + ' m ' + b.way.padEnd(7)}  a view unit is ${b.R.toFixed(2)} m${b.who ? '   ' + b.who : ''}${b.lone < .35 && b.d >= .35 ? `   (a speck, one pixel wide, at ${b.lone.toFixed(2)} m)` : ''}${b.d >= .35 ? '' : ok ? `   (agreed to ${a.least} m: ${a.why})` : '   TOO NEAR'}`); done();
}
console.log(`${T.length} moments in ${secs(t0)}; nearest ${low.d > 50 ? 'nothing' : `${low.d.toFixed(2)} m at ${+low.s.toFixed(2)} s`}${bad.length ? `; TOO NEAR at ${bad.join(', ')} s` : ', the rule 0.35 m kept'}. How it feels: only a headset shows`);
await quit(bad.length ? 1 : 0);
