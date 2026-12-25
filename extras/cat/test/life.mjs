// Watches the cat live by itself for a while, without drawing it, and says where a movement is not a movement: a bone that
// jumps from one frame to the next, a paw that slides while it stands or sinks into the floor, a cat that walks through
// you or stays away, something that never happens. node extras/cat/test/life.mjs [minutes, 20] [seed] [--list] [--room: with furniture] [--trace <s> --leg <0-3>]
import { chromium } from 'playwright';
import fs from 'node:fs'; import http from 'node:http'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '../../..'), A = process.argv.slice(2), LIST = A.includes('--list'), TR = A.includes('--trace') ? +A[A.indexOf('--trace') + 1] : -1, LEG = A.includes('--leg') ? +A[A.indexOf('--leg') + 1] : 0, nums = A.filter((a, i) => !a.startsWith('--') && !/^--(trace|leg)$/.test(A[i - 1] || '')).map(Number), MIN = nums[0] || 20, SEED = nums[1] || 1;
const T = { '.html': 'text/html', '.js': 'text/javascript', '.webp': 'image/webp', '.bin': 'application/octet-stream' };
const srv = http.createServer((q, r) => { const f = path.join(root, decodeURIComponent(q.url.split('?')[0])); fs.readFile(f, (e, b) => { if (e) { r.writeHead(404); r.end(); } else { r.writeHead(200, { 'content-type': T[path.extname(f)] || 'text/plain' }); r.end(b); } }); });
await new Promise(ok => srv.listen(0, '127.0.0.1', ok));
const br = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const pg = await br.newPage({ viewport: { width: 320, height: 200 } }); let failed = 0; pg.on('pageerror', e => { failed++; console.log('page error', e.stack || e.message); });
await pg.goto(`http://127.0.0.1:${srv.address().port}/extras/cat/test/view.html?w=320&h=200`);
const R = await pg.evaluate(async ([MIN, SEED, TR, LEG, ROOM]) => {
  let s = SEED * 7919 + 1; Math.random = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  await VIEW.start({ shells: 2 }); const d = CAT.debug, b = VIEW.b, HZ = 90, dt = 1 / HZ, O = d.O, pops = new Map(), does = {}, poses = {}, acts = {}, said = {}, IX = d.IX, NB = d.NAMES.length;
  d.place(b, 0.6, 1.6, 2.6); VIEW.mind({}); const N = VIEW.n; if (ROOM) VIEW.room([[1.1, 1.2, 0.9, 0.5, 0.42, false], [-1.6, 0.6, 0.9, 1.7, 0.45, true], [0.2, 2.6, 1.4, 0.5, 0.75, true]]); N.say = n => { said[n] = (said[n] || 0) + 1; return 0; };
  const p1 = [], v1 = [], R1 = []; for (let i = 0; i < NB; i++) { p1.push([0, 0, 0]); v1.push([0, 0, 0]); R1.push(new Float64Array(9)); }
  let warm = 2, through = 0, inBox = 0, wasIn = 0, up = 0, onAir = 0, far = 0, slide = 0, slideMax = 0, sink = 0, nan = 0, led = 0, stick = [0, 0], goal = [0, 0], plan = 'free', planT = 20, tl = [], was = '';
  const note = (kind, bone, v) => { const k = kind + ' ' + bone + ' | ' + (N.led ? 'led' : N.k + N.step) + ' ' + b.pose + (b.act ? '/' + b.act.k : '') + (b.jump ? ' jump:' + b.jump.k : ''), e = pops.get(k) || { n: 0, max: 0, t: 0 }; e.n++; if (v > e.max) { e.max = v; e.t = b.t; e.at = b.act ? b.act.t : 0; } pops.set(k, e); };
  const foot = [0, 1, 2, 3].map(() => null);
  for (let f = 0; f < MIN * 60 * HZ; f++) {
    // the person: stays, strolls somewhere else, holds a hand low, strokes it, takes the stick
    if ((planT -= dt) < 0) { const r = Math.random(); plan = r < 0.45 ? 'free' : r < 0.62 ? 'walk' : r < 0.72 ? 'hand' : r < 0.82 ? 'stroke' : 'stick'; planT = plan === 'free' ? 25 + 70 * Math.random() : plan === 'stick' ? 6 + 10 * Math.random() : 8 + 8 * Math.random(); goal = [(Math.random() - 0.5) * 5, (Math.random() - 0.5) * 5]; for (const h of O.hands) h.ok = false; }
    if (plan === 'walk') { const dx = goal[0] - O.x, dz = goal[1] - O.z, l = Math.hypot(dx, dz); if (l > 0.05) { O.x += dx / l * 0.9 * dt; O.z += dz / l * 0.9 * dt; const a = Math.atan2(O.fx, O.fz), w = Math.atan2(dx, dz), e = Math.atan2(Math.sin(w - a), Math.cos(w - a)); O.fx = Math.sin(a + e * dt * 3); O.fz = Math.cos(a + e * dt * 3); } }
    const h = O.hands[1]; if (plan === 'hand') { h.ok = true; h.v = 0.02; h.x = O.x + O.fx * 0.6; h.z = O.z + O.fz * 0.6; h.y = 0.3; }
    if (plan === 'stroke' && b.v < 0.1 && !b.jump) { h.ok = true; h.v = 0.2; const u = 0.5 + 0.5 * Math.sin(b.t * 1.7), p = b.G.P[IX.head], q = b.G.P[IX.hips]; h.x = p[0] + (q[0] - p[0]) * u; h.y = Math.max(p[1], q[1]) + 0.06; h.z = p[2] + (q[2] - p[2]) * u; }
    let on = false; if (plan === 'stick') { on = true; if (f % 40 === 0 && Math.random() < 0.5) { const m = Math.random() < 0.2 ? 0 : 0.3 + 0.7 * Math.random(), a = Math.random() * 6.28; stick = [Math.sin(a) * m, Math.cos(a) * m]; const ux = O.x - b.x, uz = O.z - b.z, ul = Math.hypot(ux, uz); if (ul > 2.5) stick = [(uz * O.fx - ux * O.fz) / ul, -(ux * O.fx + uz * O.fz) / ul]; } if (f % 90 === 0 && Math.random() < 0.3) d.hop(N, Math.random() < 0.5); if (b.jump && f % 25 === 0) b.jump.held = false; d.steer(N, O, stick[0], stick[1], dt); if (Math.hypot(stick[0], stick[1]) < 0.2) { b.wantV = 0; b.wantYaw = null; } }
    d.ballStep(N, O, dt); d.think(N, O, dt, on); d.step(b, dt); VIEW.now += dt;
    const key = N.led ? 'led' : N.k; does[key] = (does[key] || 0) + dt; poses[b.pose] = (poses[b.pose] || 0) + dt; if (b.act) acts[b.act.k] = (acts[b.act.k] || 0) + dt; if (key !== was) { tl.push(b.t.toFixed(0) + ' ' + key); was = key; }
    if (ROOM && !b.jump) { for (const s of N.surf) if (s.solid && b.y < s.y - 0.1 && d.inside(s, b.x + Math.sin(b.yaw) * 0.1, b.z + Math.cos(b.yaw) * 0.1, 0.02)) { if (!wasIn) { note('in furniture', plan, 0.01); } wasIn = 1; inBox += dt; } else wasIn = 0; if (b.y > 0.05) { up += dt; if (d.groundAt(N, b.x, b.z, b.y) < b.y - 0.05) onAir += dt; } } const q = Math.hypot(b.x - O.x, b.z - O.z); if (q < 0.16 && plan !== 'stick') through += dt; if (q > 3.6 && plan !== 'stick') far += dt;
    // each bone, against where its last two frames say it should be (m), and its turn from the last frame (rad)
    for (let i = 0; i < NB; i++) {
      const p = b.G.P[i], a = p1[i], v = v1[i], r = b.G.R[i], o = R1[i], n = d.NAMES[i]; if (!(p[0] === p[0] && r[0] === r[0])) { nan++; continue; }
      const vx = (p[0] - a[0]) / dt, vy = (p[1] - a[1]) / dt, vz = (p[2] - a[2]) / dt;
      if (warm <= 0) { const j = Math.hypot(vx - v[0], vy - v[1], vz - v[2]); if (j > 1.2 + 0.6 * Math.max(b.v, b.jump ? 1.5 : 0)) note('jerk', n, j); let c = 0; for (let k = 0; k < 9; k++) c += r[k] * o[k]; const w = Math.acos(Math.max(-1, Math.min(1, (c - 1) / 2))); if (w > 0.42) note('turn', n, w); if (p[1] < b.y - (/arm|blade/.test(n) ? 0.055 : 0.004) && i > 0 && b.y === 0) { sink++; note('sink', n, b.y - p[1]); } }
      a[0] = p[0]; a[1] = p[1]; a[2] = p[2]; v[0] = vx; v[1] = vy; v[2] = vz; for (let k = 0; k < 9; k++) o[k] = r[k];
    }
    for (let i = 0; i < 4; i++) { const t = b.feet[i]; if (!t.sw && !t.rel && !t.pose && b.v > 0.2 && !b.jump) { if (foot[i]) { const g = Math.hypot(t.x - foot[i][0], t.z - foot[i][1]) / dt; if (g > 0.02) { slide++; slideMax = Math.max(slideMax, g); if (g > 0.6) note('slide', 'leg' + i, g / 1.5); } } foot[i] = [t.x, t.z]; } else foot[i] = null; }
    if (TR >= 0 && Math.abs(b.t - TR) < 0.07) { const g = b.feet[LEG], l = b.S.legs[LEG], q = v => +v.toFixed(3), ft = b.G.R[d.Z.legs[LEG].ft], to = b.G.P[d.Z.legs[LEG].to]; (window.TRACE = window.TRACE || []).push([b.t.toFixed(3), N.k + N.step, b.pose, b.act ? b.act.k : '-', b.jump ? b.jump.k : '-', 'rel ' + +l.rel + ' sw ' + +g.sw + ' pose ' + +g.pose, 'a ' + q(l.a), 'yw ' + q(l.yw) + '/' + q(b.yaw), 'toe ' + q(l.toe), 'foot ' + [ft[2], ft[5], ft[8]].map(q), 'at ' + [to[0], to[1], to[2]].map(q), 'p ' + q((b.ph + b.off[LEG]) % 1) + ' s ' + q(g.s) + (g.over ? ' over' : '') + ' hz ' + q(b.hz) + ' gw ' + b.gw.map(q), 'xz ' + [b.x, b.z, b.S.hx, b.S.hz, b.y, b.S.floor].map(q) + ' hy ' + q(b.S.hy), 'up ' + q(b.S.up) + ' bd ' + q(b.S.bend) + ' nk ' + q(b.S.neck) + ' tn ' + q(b.S.turn) + ' head ' + [0, 1, 2].map(j => q(b.G.P[IX.head][j])), 'pole ' + b.G.leg[LEG].pole.map(q) + ' knee ' + [0, 1, 2].map(j => q(b.G.P[d.Z.legs[LEG].lo][j] - b.G.P[d.Z.legs[LEG].up][j])), 'wrist ' + [0, 1, 2].map(j => q(b.G.P[d.Z.legs[LEG].ft][j] - b.G.P[d.Z.legs[LEG].up][j])), 'd ' + q(Math.hypot(...[0, 1, 2].map(j => b.G.P[d.Z.legs[LEG].ft][j] - b.G.P[d.Z.legs[LEG].up][j]))), 'v ' + q(b.v)].join('  ')); }
    if (warm > 0) warm -= dt;
  }
  return { pops: [...pops].sort((x, y) => y[1].max / (y[0][0] === 't' ? 0.42 : y[0][0] === 's' ? 0.004 : 1.6) - x[1].max / (x[0][0] === 't' ? 0.42 : x[0][0] === 's' ? 0.004 : 1.6)), does, poses, acts, said, through, far, slide, slideMax, sink, nan, tl, inBox, up, onAir, trace: window.TRACE };
}, [MIN, SEED, TR, LEG, A.includes('--room')]);
await br.close(); srv.close();
const pc = o => Object.entries(o).sort((a, b) => b[1] - a[1]).map(([k, v]) => k + ' ' + (v / MIN / 60 * 100).toFixed(1) + '%').join(', ');
console.log(MIN + ' minutes. It did: ' + pc(R.does)); console.log('Poses: ' + pc(R.poses)); console.log('Acts: ' + pc(R.acts)); console.log('Heard: ' + JSON.stringify(R.said));
console.log('Not a number ' + R.nan + '; paws sliding ' + R.slide + ' frames, at most ' + R.slideMax.toFixed(2) + ' m/s; through you ' + R.through.toFixed(1) + ' s; far away ' + R.far.toFixed(1) + ' s');
if (A.includes('--room')) console.log('In the room: up on something ' + R.up.toFixed(0) + ' s, standing on air ' + R.onAir.toFixed(1) + ' s, inside furniture ' + R.inBox.toFixed(1) + ' s'); console.log(R.pops.length + ' kinds of jerk:'); for (const [k, e] of R.pops.slice(0, LIST ? 400 : 45)) console.log('  ' + k + ': ' + e.n + ' times, at most ' + e.max.toFixed(3) + ' (at ' + e.t.toFixed(2) + ' s, act ' + e.at.toFixed(2) + ')');
if (LIST) console.log(R.tl.join('; '));
if (R.trace) console.log(R.trace.join('\n'));
process.exit(failed || R.nan ? 1 : 0);
