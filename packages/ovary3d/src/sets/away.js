// Work away from the frames (AWAY): the big pictures made of numbers (the light's and the grain, sets/look.js; the egg's inside, sets/eggk.js; the wall's
// cells, sets/room.js) are worked out in a Worker while the load goes on, about 2 s of work that no frame feels. A helpers file, not a set.
//   AWAY.add('grain', function* (paint) { ... yield; ... return { d: a typed array }; }, paint)   a piece of work, before the story is made. What it needs beside
//                             Math comes in as its arguments, functions that name nothing outside themselves either: their text is what the Worker runs
//   AWAY.take('grain', ms)    null until it is done, then what it returned (once: it is let go). The first call starts the Worker with all there is, in the order added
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
  return {
    add(name, make, ...own) { jobs.set(name, { make, own, g: null, out: null }); },
    take(name, ms = 8) {
      const j = jobs.get(name); if (!j) throw new Error(`AWAY: no work '${name}'`); if (!on) start();
      if (w && ms < Infinity && !j.out && !j.g) { if (performance.now() - heard < 8000) return null; end(); }
      const t0 = performance.now(); if (!j.out) { j.g = j.g || j.make(...j.own); do { const r = j.g.next(); if (r.done) j.out = r.value; } while (!j.out && performance.now() - t0 < ms); }
      if (j.out) jobs.delete(name); return j.out;
    },
    dispose() { end(); jobs.clear(); },
  };
})();
if (typeof module !== 'undefined') module.exports = { AWAY };
