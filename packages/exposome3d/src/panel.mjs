// What of a headset's text panel the scene hides, looked at from the seat: a plain sheet hangs where the panel does (tools/engine/e5_xr.js, xrSetup)
// and what is still seen of it is counted. A flat scene (the room's wall, the web) seen from its left swings through it: xrAside turns it away.
// usage: node packages/exposome3d/src/panel.mjs "42,460" | --from 0 --to 489 --every 2 | --explore table --ctl view=web [--ctl ...]   [--most 1]
// It ends with an error when more than --most percent is hidden anywhere (1 by default: a thread or a leaf crossing the edge).
import { start } from '../../../tools/story/page.mjs';
import { args } from '../../../tools/lib/args.mjs';
const { values: V, positionals: rest } = args({ tool: 'packages/exposome3d/src/panel.mjs', usage: 'node packages/exposome3d/src/panel.mjs "42,460" | --from 0 --to 489 --every 2 | --explore table --ctl view=web', about: 'How much of a headset\'s text panel the scene hides.', positionals: '<s,s>', flags: {
  from: { type: 'number', value: '<s>', default: 0, help: 'story seconds' }, to: { type: 'number', value: '<s>', default: 0, help: 'the last' }, every: { type: 'number', value: '<s>', default: 2, help: 'a moment every so many seconds (2)' },
  explore: { type: 'string', value: '<set>', help: 'a scene of explore mode' }, ctl: { type: 'string', multiple: true, value: '<k=v,k=v>', help: 'its controls; again for another look' }, most: { type: 'number', value: '<n>', default: 1, help: 'percent hidden that is no fault (1)' } } });

function counter() {   // (in the page, inside the story)
  const N = 256, r = GL.renderer, g = new THREE.Group(), m = new THREE.MeshBasicMaterial({ color: '#ff00ff', side: THREE.DoubleSide, toneMapped: false, fog: false }), W = .62, H = W * 1200 / 1024, F = W * 176 / 1024;
  const a = new THREE.Mesh(new THREE.PlaneGeometry(W, H), m), b = new THREE.Mesh(new THREE.PlaneGeometry(W, F), m); b.position.y = -H / 2 - .012 - F / 2; g.add(a, b); g.position.set(-.56, .04, -.86); g.rotation.y = Math.atan2(.56, .86);
  const cam = new THREE.PerspectiveCamera(52, 1, .02, 200), rt = new THREE.WebGLRenderTarget(N, N), px = new Uint8Array(4 * N * N); cam.lookAt(-.56, -.02, -.86); cam.updateMatrixWorld(true);
  const seen = () => { r.setRenderTarget(rt); r.clear(); r.render(GL.scene, cam); r.readRenderTargetPixels(rt, 0, 0, N, N, px); let n = 0; for (let i = 0; i < N * N; i++) { const R = px[4 * i], G = px[4 * i + 1], B = px[4 * i + 2]; if (R > 150 && B > 150 && G < .6 * Math.min(R, B)) n++; } return n; };
  return v => {
    const w = GL.world, keep = [w.position.clone(), w.quaternion.clone(), w.scale.clone()], tt = r.getRenderTarget();
    xrPlace(xrAside(v)); FX.u.uSeat.value.set(0, 0, 0); GL.lensOff = true; GL.scene.add(g); GL.scene.updateMatrixWorld(true);
    const some = seen(), off = GL.scene.children.filter(c => c !== g && c.visible); for (const c of off) c.visible = false; const all = seen(); for (const c of off) c.visible = true;
    GL.scene.remove(g); r.setRenderTarget(tt); w.position.copy(keep[0]); w.quaternion.copy(keep[1]); w.scale.copy(keep[2]); w.updateMatrixWorld(true); GL.lensOff = false; return 100 * (1 - some / all);
  };
}
const { most, explore: set, from, to, every } = V, ctls = V.ctl.map(c => Object.fromEntries(c.split(',').map(x => x.split('='))));
const T = set ? (ctls.length ? ctls : [{}]) : (rest[0] || '').split(',').filter(Boolean).map(Number); for (let t = from; t <= to && to && !set; t += every) T.push(+t.toFixed(2));
const app = await start(), pg = await app.page('exposome3d', { w: 320, h: 320, bare: true, lens: 0 }); if (pg.dead) { console.log(pg.errors.join('\n')); process.exit(1); }
await pg.p.evaluate(src => { window.__hid = HOST.cur.peek(`(${src})()`); window.__view = HOST.cur.peek('(s => (s === null ? orbit.cur : storyCam(s)))'); }, counter.toString());
let bad = 0, worst = [0, ''];
for (const t of T) {
  if (set) await pg.explore(set, t); else await pg.at(t);
  const h = await pg.p.evaluate(s => window.__hid(window.__view(s)), set ? null : t), name = set ? `${set} ${Object.entries(t).map(([k, v]) => k + '=' + v).join(' ')}` : `${t} s`;
  if (h > worst[0]) worst = [h, name]; if (h > most) { bad++; console.log(`${name.padEnd(10)} hides ${h.toFixed(1)} % of the panel`); }
}
console.log(`${T.length} looked at, the most hidden ${worst[0].toFixed(1)} %${worst[1] ? ' (' + worst[1] + ')' : ''}: ${bad ? bad + ' over ' + most + ' %' : 'ok'}`); if (pg.errors.length) console.log(pg.errors.slice(0, 5).join('\n'));
await app.end(); process.exit(bad || pg.errors.length ? 1 : 0);
