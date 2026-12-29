// What holds the picture up, named on the device where it happens: each frame's work in steps with their lengths, and the longest frames with what ran in them. A file of helpers, not a set.
//   STALLS.did(name, t0)     a step of ours that began at t0 (performance.now()) is over (from 2 ms on also a performance.measure, 'inside: <name>'); what ran since the step before it and has no name is told as 'before <name>'
//   STALLS.frame(xr, lw, of)    a frame begins (engine/e4_explore.js), at this width; of: the wing being made just now, or ''
//   STALLS.js, .ms, .late   how long the last frame's script was, how long a frame may be here, and whether the last one came too late
//   STALLS.part(name)        what has run since the last part (or the frame's beginning, or the last step) was this: the levels laid, the panels, the drawing
//   STALLS.slow              { <wing, or 'view'>: [{ ms: from this frame to the next, js: of that our script, lw, ran: 'step 12.3, step 4.0 ...', before: the same of the frame before, out: what else held the page up, and what the card was given in the ten frames before (it works a frame or two behind the page) }, ...] }:
//                            the ten longest of each; STALLS.clear() forgets them. WINGS.slow is the same list
const STALLS = (() => {
  const N = 40, two = () => ({ n: 0, ms: new Float64Array(N), who: new Array(N).fill(''), t: 0, end: 0, lw: 0, of: '' }), marks = []; let A = two(), B = two(), since = 0, seen = null, count = [0, 0, 0];
  // (which thing is on show for the first time, where a frame's own drawing had to send something: only such a frame looks for it)
  const met = new WeakSet(); let first = true; const fresh = () => { let name = ''; for (const id in GL.sets) GL.sets[id].group.traverseVisible(o => { if (o.geometry && !met.has(o.geometry)) { met.add(o.geometry); if (!name) name = ', first ' + id + ' ' + (o.name || (o.material && o.material.name) || 'a mesh'); } }); return name; };
  const over = () => { const i = GL.renderer.info; let more = ''; if (i.programs && i.programs.length > count[0]) more += ` +${i.programs.length - count[0]} programs`; if (i.memory.textures > count[1]) more += ` +${i.memory.textures - count[1]} pictures`; if (i.memory.geometries > count[2]) more += ` +${i.memory.geometries - count[2]} meshes`; if (more) { more = 'the drawing (' + more.trim() + fresh() + ')'; note(more); } API.part(more || 'the drawing'); A.end = performance.now(); since = Infinity; };   // (what is pressed between two frames belongs to none)
  const G = 24, went = new Array(G).fill(''), when = new Float64Array(G); let gi = 0, no = 0; const given = () => { const L = []; for (let i = 0; i < G; i++) { const j = (gi + i) % G; if (when[j] > no - 10 && went[j] && !L.includes(went[j])) L.push(went[j]); } return L.length ? 'given: ' + L.join(', ') : ''; };
  const note = name => { if (went[(gi + G - 1) % G] === name) when[(gi + G - 1) % G] = no; else { went[gi] = name; when[gi] = no; gi = (gi + 1) % G; } };
  const add = (n, d) => { if (A.n < N) { A.who[A.n] = n; A.ms[A.n++] = d; } };
  const told = F => { const L = []; for (let i = 0; i < F.n; i++) if (F.ms[i] >= .4) L.push([F.ms[i], F.who[i]]); L.sort((a, b) => b[0] - a[0]); return L.slice(0, 5).map(l => l[1] + ' ' + l[0].toFixed(1)).join(', '); };
  // (the browser's own list of what held the page up for 50 ms or more comes a little later: put to the frames it fell between)
  function watch() { seen = 0; try { seen = new PerformanceObserver(l => { for (const e of l.getEntries()) for (const k in API.slow) for (const r of API.slow[k]) if (e.startTime >= r.end - 2 && e.startTime < r.at + r.ms) r.out += `${r.out ? '; ' : ''}a task of ${Math.round(e.duration)} ms, ${Math.round(e.startTime - r.end)} ms after the frame's script`; }); seen.observe({ type: 'longtask' }); } catch (e) { seen = 0; } }
  const API = {
    slow: {}, all: null, js: 0, ms: 11.1, late: false,
    did(name, t0) {
      const t = performance.now(), d = t - t0; if (t0 - since > .4) add('before ' + name, t0 - since); if (since < Infinity) since = t; if (name !== 'the hand' && !name.startsWith('ways ')) note(name); if (d < .05) return; add(name, d); if (API.all) API.all.push([d, name]);
      if (d >= 2) { const n = 'inside: ' + name; try { performance.measure(n, { start: t0, end: t }); } catch (e) { return; } marks.push(n); if (marks.length > 300) performance.clearMeasures(marks.shift()); }
    },
    part(name) { const t = performance.now(), d = t - since; since = t; if (d > .05) add(name, d); },
    drawn() { if (first) { first = false; fresh(); } API.part('panels and hands'); const i = GL.renderer.info; count[0] = i.programs ? i.programs.length : 0; count[1] = i.memory.textures; count[2] = i.memory.geometries; },
    frame(xr, lw, of) {
      const t = performance.now(), gap = t - A.t, hz = xr && HOST.session && HOST.session.frameRate || (xr ? 72 : 60); if (seen === null) watch(); API.js = A.end - A.t; API.ms = 1000 / hz; API.late = !!A.t && gap > 1500 / hz;
      if (A.t && gap > (xr ? 1500 / hz : 45) && gap < 4000) {
        const k = A.of || 'view', L = API.slow[k] || (API.slow[k] = []); if (L.length < 10 || gap > L[L.length - 1].ms) { L.push({ ms: Math.round(gap * 10) / 10, js: Math.round((A.end - A.t) * 10) / 10, lw: Math.round(A.lw * 100) / 100, ran: told(A), before: told(B), out: given(), at: A.t, end: A.end }); L.sort((a, b) => b.ms - a.ms); L.length = Math.min(L.length, 10); }
      }
      const F = B; B = A; A = F; A.n = 0; A.t = since = t; A.end = t; A.lw = lw; A.of = of; no++; queueMicrotask(over);
    },
    clear() { API.slow = {}; }, gone() { if (seen) seen.disconnect(); seen = null; },
  };
  return API;
})();
