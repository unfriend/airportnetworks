// The order in which the wings' levels are made and let go (sets/order.js), asked as the story asks it: a visitor who goes about, each level taking its time and its megabytes. What must hold: what the view needs comes
// first, in the order the view meets it; nothing that shows is ever let go; nobody waits for good, however small the room.   node packages/inside/src/test-order.mjs [-v]
import fs from 'node:fs'; import path from 'node:path'; import vm from 'node:vm'; import { fileURLToPath, pathToFileURL } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url)), box = { module: {}, Math }; vm.runInNewContext(fs.readFileSync(path.join(here, 'sets', 'order.js'), 'utf8'), box); const { ORDER } = box.module.exports, V = process.argv.includes('-v');
let bad = 0; const ok = (c, t) => { if (!c) { bad++; console.log('NO  ' + t); } else if (V) console.log('ok  ' + t); };
// the wings as they are described
const D = {}; for (const f of fs.readdirSync(path.join(here, 'wings')).filter(f => f.endsWith('.mjs') && /^export default \{/m.test(fs.readFileSync(path.join(here, 'wings', f), 'utf8')))) { const m = (await import(pathToFileURL(path.join(here, 'wings', f)).href)).default; if (m && (m.organ || m.place)) D[f.slice(0, -4)] = { place: m.place, organ: m.organ, sets: m.widths || m.sets }; }
ok(Object.keys(D).length >= 6, 'wings: ' + Object.keys(D).join(' '));
const fresh = () => Object.keys(D).map(n => ({ name: n, D: D[n], up: {}, fail: '', mb: 0, W: null, used: 0 }));
const shows = (w, k, v) => { const l = w.D.sets[k].lw, s = w.D.sets[k]; return v.lw < l[0] && v.lw > l[3] && (!s.fork || s.fork === v.fork) && (!s.net || v.net) && (w.D.place ? true : w.D.organ === v.from); };
// a visit: from place to place (organ, fork, lw), .3 a second; a level takes `sec` seconds and `mb` megabytes; the view waits before a level that is not there
function visit(legs, { sec = 2, mb = 25, big = 200, skip = false } = {}) {
  const W = fresh(), view = { lw: .02, goal: .02, organ: '', fork: '', from: '', fromFork: '', skip: false, net: false, hint: '', still: false, big, now: 0 }; let job = null, waits = 0, most = 0, made = [], let_ = [], held = 0;
  for (const [organ, fork, goal] of legs) {
    let t = 0, wait = 0; Object.assign(view, { organ, fork, goal, skip });
    for (; t < 400; t += .1) {
      view.now += 100; for (const w of W) for (const k in w.up) if (shows(w, k, view)) w.used = view.now;
      if (!job || job.left <= 0) { if (job) { job.w.up[job.set] = 1; job.w.W = 1; job.w.mb += mb; made.push(job.w.name + ':' + job.set); job = null; } const n = ORDER.next(W, view); if (n) job = { w: n.w, set: n.set, left: sec, rank: n.rank }; } job && (job.left -= .1);
      const d = ORDER.drop(W, view, job && job.w); if (d) { ok(!Object.keys(d.up).some(k => shows(d, k, view)), 'let go, not showing: ' + d.name + ' at ' + view.lw.toFixed(2)); let_.push(d.name); d.up = {}; d.W = null; d.mb = 0; }
      held = Math.max(held, W.reduce((a, w) => a + w.mb, 0));
      // the way: up over the figure if it is another organ, down to the goal; before a level that is missing it waits
      if (view.skip) { const all = W.every(w => Object.keys(w.D.sets).every(k => w.up[k] || !shows(w, k, { ...view, lw: goal, from: organ }))); if (all) { view.lw = goal; view.from = organ; view.fromFork = fork; view.skip = false; } else wait += .1; continue; }
      const top = view.from && view.from !== organ ? -.3 : goal; if (view.from !== organ && (view.lw >= -.31 || !view.from)) { view.from = organ; view.fromFork = fork; }
      const to = view.from === organ ? goal : top, step = Math.sign(to - view.lw) * Math.min(.03, Math.abs(to - view.lw)), then = { ...view, lw: view.lw + step }; if (!step && view.from === organ) { if (!job || job.rank >= 10) break; continue; }
      if (W.every(w => Object.keys(w.D.sets).every(k => w.up[k] || !shows(w, k, then) || shows(w, k, view)))) { view.lw = then.lw; wait = 0; } else { wait += .1; waits += .1; } most = Math.max(most, wait);
    }
    ok(t < 399, `there: ${organ || 'the hall'} ${goal}, after ${t.toFixed(0)} s` + (t < 399 ? '' : ', job ' + JSON.stringify(job && [job.w.name, job.set])));
  }
  return { waits, most, made, let_, held, W, view };
}
// the visit that got stuck on the headset (26 December): out by steps, 100 MB
let r = visit([['', '', 5.75], ['', '', 5], ['', '', 4.6], ['', '', 3.6], ['', '', 3], ['', '', 2.4]], { big: 100, mb: 30 }); ok(r.most < 9, `out by steps in 100 MB: the longest wait ${r.most.toFixed(1)} s; made ${r.made.join(' ')}; let go ${r.let_.join(' ') || 'none'}`);
for (const big of [60, 100, 200, 400]) { r = visit([['nose', 'virus', -7], ['liver', '', -8.5], ['heart', '', -7.8], ['', '', 6.8], ['', '', .02], ['nose', 'nucleus', -5.8]], { big, mb: 30 }); ok(r.most < 14, `all about in ${big} MB: the longest wait ${r.most.toFixed(1)} s, at most ${r.held} MB held, let go ${r.let_.length}`); }
r = visit([['liver', '', -8.5]], { sec: 1.5 }); const L = r.made.filter(k => k.startsWith('liver')); ok(L.every((k, i) => !i || D.liver.sets[k.slice(6)].lw[0] <= D.liver.sets[L[i - 1].slice(6)].lw[0]), 'down into the liver, as the view meets them: ' + L.join(' '));
r = visit([['liver', '', -5]], { skip: true }); ok(r.made[0] !== 'liver:liver' && D.liver.sets[r.made[0].slice(6)].lw[0] > -5, 'through the dark: what shows there first: ' + r.made.join(' '));
{ const W = fresh(), v = { lw: .02, goal: .02, organ: '', fork: '', from: '', skip: false, net: false, hint: 'heart', still: false, big: 200, now: 0 }, n = ORDER.next(W, v); ok(n && n.w.name === 'heart' && n.set === 'ht_wall' && n.rank >= 10, 'pointed at the heart: its wall is begun'); v.hint = ''; ok(!ORDER.next(W, v), 'nobody points, the view just came: nothing'); v.still = true; ok(ORDER.next(W, v), 'it stands: something is made ahead'); }
{ const W = fresh(), v = { lw: -8, goal: -8, organ: 'liver', fork: '', from: 'liver', fromFork: '', skip: false, net: false, hint: '', still: false, big: 200, now: 0 }, l = W.find(w => w.name === 'liver'); for (const k of ['chromatin', 'helix']) l.up[k] = 1; const n = ORDER.next(W, v); ok(n && n.set === 'nucleus', 'what surrounds one in the liver\'s cell is made of the nucleus: that one first (' + (n && n.set) + ')'); }
console.log(bad ? `test-order: ${bad} not right` : 'test-order: ok'); process.exit(bad ? 1 : 0);
