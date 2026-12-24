// Work away from the frames (AWAY): the big pictures made of numbers (the light's and the grain, sets/look.js; the egg's inside, sets/eggk.js; the wall's
// cells, sets/room.js) are worked out in a Worker while the load goes on, about 2 s of work that no frame feels. A helpers file, not a set.
//   AWAY.add('grain', function* (paint) { ... yield; ... return { d: a typed array }; }, paint)   a piece of work, before the story is made. What it needs beside
//                             Math comes in as its arguments, functions that name nothing outside themselves either: their text is what the Worker runs
//   AWAY.take('grain', ms)    null until it is done, then what it returned (once: it is let go). The first call starts the Worker with all there is, in the order added
//   AWAY.clerk(async (arg, rest) => ...) -> (arg, own) => a promise of what that function gives: a second Worker, which answers questions (the data files, sets/models.js; what is worked out
//                             of them). The function names nothing outside itself, and says `await rest()` now and then in long work (for where there is no Worker); what it gives comes
//                             over whole: arrays and decoded pictures are handed on, not copied. `own`: what of arg is handed over for good
//   AWAY.dispose()
// Without a Worker, or when it fails or says nothing for 8 s, the same is done here, ms long a call (Infinity: here, at once): the same numbers either way.
const AWAY = (() => {
  const jobs = new Map(); let w = null, url = '', on = false, heard = 0;
  const end = () => { if (w) w.terminate(); w = null; if (url) URL.revokeObjectURL(url); url = ''; };
  // (in the Worker, so it names nothing of this file's; a word at every rest: it lives)
  const run = async (list, post) => {
    for (const [name, make, own] of list) {
      const g = make(...own); let r = g.next(), t = performance.now(); while (!r.done) { if (performance.now() - t > 500) { t = performance.now(); post(0); } r = g.next(); }
      const L = new Set(), see = v => { if (ArrayBuffer.isView(v)) L.add(v.buffer); else if (v && typeof v === 'object') Object.values(v).forEach(see); }; see(r.value); post([name, r.value], [...L]);
    }
    post(1);
  };
  function start() {
    on = true; if (typeof Worker === 'undefined' || typeof Blob === 'undefined' || typeof URL === 'undefined' || !URL.createObjectURL) return;
    const list = [...jobs].map(([k, j]) => `[${JSON.stringify(k)}, (${j.make}), [${j.own.map(f => `(${f})`).join(', ')}]]`).join(',\n');
    try {
      url = URL.createObjectURL(new Blob([`postMessage(0);\n(${run})([${list}], (m, own) => postMessage(m, own || [])).catch(e => postMessage(String(e && e.message || e)));`], { type: 'text/javascript' }));
      w = new Worker(url); heard = performance.now();
      w.onmessage = e => { const m = e.data; heard = performance.now(); if (Array.isArray(m)) { const j = jobs.get(m[0]); if (j && !j.out) { j.out = m[1]; j.g = null; } } else if (m !== 0) end(); };
      w.onerror = e => { if (e && e.preventDefault) e.preventDefault(); end(); }; w.onmessageerror = end;
    } catch (e) { end(); }
  }
  // the clerk: started by its first question, with every function it was given till then
  const fns = [], wait = new Map(); let c = null, curl = '', id = 0, late = 0, idle = 0, nap = 0, lost = false;
  const cend = () => { clearTimeout(late); clearTimeout(idle); if (c) c.terminate(); c = null; if (curl) URL.revokeObjectURL(curl); curl = ''; };
  // (without it, or when it fails: here, as before there was one, with a rest between the pieces)
  const here = q => { fns[q.k](q.arg, () => new Promise(r => { nap = setTimeout(r, 0); })).then(q.yes, q.no); }, fail = () => { lost = true; cend(); const l = [...wait.values()]; wait.clear(); l.forEach(here); };
  const desk = (fns, post) => {
    post([0]); onmessage = e => { const [id, k, arg] = e.data; fns[k](arg, async () => {}).then(v => {
      const own = new Set(), see = x => { if (x instanceof ArrayBuffer || (typeof ImageBitmap !== 'undefined' && x instanceof ImageBitmap)) own.add(x); else if (ArrayBuffer.isView(x)) own.add(x.buffer); else if (x && typeof x === 'object') Object.values(x).forEach(see); };
      see(v); post([id, v], [...own]); }).catch(e => post([id, null, String(e && e.message || e)])); };
  };
  function hire() {
    try {
      if (typeof Worker === 'undefined' || typeof Blob === 'undefined' || !URL.createObjectURL) throw 0;
      curl = URL.createObjectURL(new Blob([`(${desk})([${fns.map(f => `(${f})`).join(',\n')}], (m, own) => postMessage(m, own || []));`], { type: 'text/javascript' })); c = new Worker(curl); late = setTimeout(fail, 5000);
      c.onmessage = e => { const [k, v, why] = e.data; if (!k) { clearTimeout(late); return; } const q = wait.get(k); wait.delete(k); if (q) { if (why === undefined) q.yes(v); else q.no(new Error(why)); } clearTimeout(idle); idle = setTimeout(() => { if (!wait.size) cend(); }, 8000); };   // (8 s without a question: it goes, and its memory with it)
      c.onerror = e => { if (e && e.preventDefault) e.preventDefault(); fail(); }; c.onmessageerror = fail;
    } catch (e) { lost = true; cend(); }
  }
  function clerk(fn) {
    const k = fns.push(fn) - 1;
    return (arg, own = []) => new Promise((yes, no) => { const q = { k, arg, yes, no }; if (!c && !lost) hire(); if (!c) { here(q); return; } wait.set(++id, q); c.postMessage([id, k, arg], own); });
  }
  return {
    clerk, add(name, make, ...own) { jobs.set(name, { make, own, g: null, out: null }); },
    take(name, ms = 8) {
      const j = jobs.get(name); if (!j) throw new Error(`AWAY: no work '${name}'`); if (!on) start();
      if (w && ms < Infinity && !j.out && !j.g) { if (performance.now() - heard < 8000) return null; end(); }
      const t0 = performance.now(); if (!j.out) { j.g = j.g || j.make(...j.own); do { const r = j.g.next(); if (r.done) j.out = r.value; } while (!j.out && performance.now() - t0 < ms); }
      if (j.out) jobs.delete(name); return j.out;
    },
    dispose() { clearTimeout(late); clearTimeout(idle); clearTimeout(nap); end(); jobs.clear(); lost = true; cend(); wait.clear(); },
  };
})();
if (typeof module !== 'undefined') module.exports = { AWAY };
