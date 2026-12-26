// Which level of which wing is made next, and which wing is let go: numbers only, no three.js, so test-order.mjs asks it as the story does (sets/wings.js). A file of helpers, not a set.
// A wing here is { name, D: { place or organ, sets: { <set>: { lw: [there from, whole, whole till, gone], fork, net, after: the set it is made of } } }, up: { <set>: made }, fail, mb, size (what it took last time), W (its program), used (when it last showed, ms) }.
// The view, V: { lw: where it stands, goal: where it goes (the same: it rests), organ, fork: where it goes, from: the organ it is still in, skip: it goes there through the dark, net: the network switch,
//   hint: an organ pointed at, still: it has stood a while, big: how many MB the wings may hold, now: ms }
//   ORDER.next(wings, V, not)   { w, set, rank } or null (not: a set already in hand).   rank below 10: the view needs it (what shows where it stands, then what comes on its way, the nearest first); below 40: somebody is about to; else while one looks
//   ORDER.drop(wings, V, w)   the wing to let go for the room it takes, or null: never one that shows, is needed, or is being made (w)
const ORDER = (() => {
  const TOP = -.3, R = { w: null, set: '', rank: 0 };   // (between two organs the way goes over the whole figure)
  // from a to b along the way: how far off the set [hi .. lo] begins; 0: it shows at a; none: -1
  function along(s, a, b) { const hi = s.lw[0], lo = s.lw[3]; if (a < hi && a > lo) return 0; if (b < a) return a >= hi && b < hi ? a - hi : -1; if (b > a) return a <= lo && b > lo ? lo - a : -1; return -1; }
  function rank(w, k, V) {
    const s = w.D.sets[k], p = !!w.D.place, own = p || w.D.organ === V.organ, was = !p && w.D.organ === V.from, off = s.net ? .5 : 0; let d = -1; if (s.net && !V.net) return 95;
    if (!s.fork || (own && !p ? s.fork === V.fork : false) || (was && V.from !== V.organ && s.fork === V.fromFork)) {
      if (V.skip) { if (own) { d = along(s, V.goal, V.goal); if (d < 0 && !p) d = .5 + (s.lw[0] > V.goal ? Math.abs(s.lw[3] - V.goal) : 9); } }
      else if (p) { d = along(s, V.lw, V.from && V.from !== V.organ && V.organ ? TOP : V.goal); }
      else if (own && V.from === V.organ) d = along(s, V.lw, V.goal);
      else if (own) { d = along(s, Math.max(V.lw, TOP), V.goal); if (d >= 0) d += V.from ? TOP - Math.min(TOP, V.lw) : 0; }
      else if (was) d = along(s, V.lw, TOP);
      if (d >= 0 && d < 10) return Math.min(9.9, d + off);
      // beyond where it goes: the next in the way it goes, then the rest of the way of the organ it goes to
      const ahead = V.goal - V.lw; if (p && !V.organ) { const up = s.lw[3] >= V.goal, x = up ? s.lw[3] - V.goal : V.goal - s.lw[0]; if (V.goal > .25 || V.lw > .25) return 10 + Math.max(0, x) + (ahead && up !== ahead > 0 ? 5 : 0) + off; }
      if (own && !p) return 10 + (V.goal > s.lw[0] ? V.goal - s.lw[0] : 9) + off;
    }
    if (V.hint && w.D.organ === V.hint) return 30 - Math.max(-9, s.lw[0]) / 2 + (s.fork ? 3 : 0) + off;
    // while one looks: of each wing first what shows first
    let n = 0; for (const j in w.D.sets) if (j !== k && (p ? w.D.sets[j].lw[0] < s.lw[0] : w.D.sets[j].lw[0] > s.lw[0])) n++; return 40 + 2 * n + (p ? 1 : 0) + off;
  }
  // of this wing alone, or of all: what is made next
  function next(wings, V, not) {
    R.w = null; R.rank = 1e9; let held = 0; for (const w of wings) if (w.W) held += w.mb;
    for (const w of wings) { if (w.fail) continue; for (const k in w.D.sets) { if (w.up[k] || k === not) continue; const r = rank(w, k, V); if (r >= R.rank || r >= 90 || (r >= 10 && r < 25 && w.D.place && held + (w.W ? 30 : w.size || 80) > V.big) || (r >= 40 && (!V.still || held + (w.W ? 30 : w.size || 80) > V.big))) continue; R.w = w; R.set = k; R.rank = r; } }
    // (a level that is made of what another holds: that one first)
    if (R.w) { const a = R.w.D.sets[R.set].after; if (a && !R.w.up[a] && a !== not) R.set = a; } return R.w ? R : null;
  }
  function drop(wings, V, made) {
    let held = 0, old = null; for (const w of wings) if (w.W) held += w.mb; if (held <= V.big) return null;
    for (const w of wings) { if (!w.W || w === made || V.now - w.used < 6000 || (w.D.organ && (w.D.organ === V.organ || w.D.organ === V.from))) continue; let need = false; for (const k in w.D.sets) if (w.up[k] && rank(w, k, V) < 10) need = true; if (!need && (!old || w.used < old.used)) old = w; }
    return old;
  }
  return { next, drop, rank, along };
})();
if (typeof module !== 'undefined') module.exports = { ORDER };
