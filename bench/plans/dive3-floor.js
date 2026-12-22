// The script steps of bench/plans/dive3-floor.json: every frame of All the way in 3 where the whole-story run does not look: while it opens, at a jump into each
// chapter, in explore mode all the way through the sizes and back, and at the way back into the story. A second frame callback in the headset's own session writes
// down each frame's time stamp from `start` to `read`, across the steps between (the story's opening is one of them).
// part 'start': begins to count. 'drive': the jumps and explore mode. 'read': a row a stretch: frames, frames later than the floor allows (args.floor, 72 a second,
// and half a frame's play), the longest frame, and the fewest frames in any one second.
async function dive3Floor(api, args) {
  const a = args || {}, W = window, mark = (name, more) => { const F = W.__dive3Floor; F.marks.push(Object.assign({ name, at: performance.now(), i: F.n }, more)); };
  if (a.part === 'start') {
    const S = HOST.session; if (!S) return { err: 'no headset session' };
    const F = W.__dive3Floor = { t: new Float64Array(60000), n: 0, on: true, marks: [], hz: S.frameRate || null };
    const loop = t => { if (!F.on || F.n >= F.t.length) return; F.t[F.n++] = t; S.requestAnimationFrame(loop); };
    S.requestAnimationFrame(loop); mark('still, before the story opens'); await api.wait(2000); mark('the story opens');
    return { hz: F.hz };
  }
  const F = W.__dive3Floor; if (!F) return { err: 'not started' };
  if (a.part === 'drive') {
    const A = HOST.cur.collab.APP, C = api.peek('CH.map(c => +(c.na !== undefined ? c.na : c.a) || 0)'), n = C.length, order = [];
    // (far apart, one after the other: 1, 7, 2, 8 ...)
    for (let i = 0; i < Math.ceil(n / 2); i++) { order.push(i); if (i + Math.ceil(n / 2) < n) order.push(i + Math.ceil(n / 2)); }
    mark('the first seconds after it opened'); A.playing = true; await api.wait(3000);
    for (const c of order) { mark('jump to chapter ' + (c + 1), { ch: c + 1 }); A.seek(C[c] + 0.05); A.playing = true; await api.wait(2600); }
    mark('explore mode opens'); A.enterExplore(); await api.wait(1500);
    const [top, bot] = api.peek('[Z_TOP, Z_BOT]');
    // (the walk goes at 0.6 powers of ten a second at most)
    for (const [z, name] of [[top, 'explore: out to the Earth'], [bot, 'explore: in to the helix']]) { mark(name); api.peek('diveTarget(' + z + ', 1)'); await api.until(() => Math.abs(api.peek('X.z') - z) < 0.02, 60000); }
    mark('back into the story'); A.enterStory(C[Math.floor(n / 2)]); A.playing = true; await api.wait(2500); mark('end');
    return { at: api.app() };
  }
  F.on = false; if (!F.marks.length || F.marks[F.marks.length - 1].name !== 'end') mark('end');
  const lim = 1000 / (a.floor || 72) * 1.5, r = v => Math.round(v * 10) / 10, rows = [];
  for (let k = 0; k + 1 < F.marks.length; k++) {
    const m = F.marks[k], i0 = Math.max(1, m.i), i1 = Math.max(i0, F.marks[k + 1].i); let late = 0, worst = 0, at = 0, few = null, j = i0;
    for (let i = i0; i < i1; i++) {
      const d = F.t[i] - F.t[i - 1]; if (d > lim) late++; if (d > worst) { worst = d; at = F.t[i] - F.t[i0]; }
      while (F.t[i] - F.t[j] > 1000) j++;
      if (F.t[i] - F.t[i0] >= 1000 && (few === null || i - j + 1 < few)) few = i - j + 1;
    }
    rows.push({ what: m.name, s: r((F.t[i1 - 1] - F.t[i0]) / 1000), frames: i1 - i0, late, longest: r(worst), longestAt: r(at / 1000), fewest1s: few });
  }
  return { hz: F.hz, limitMs: r(lim), rows };
}
