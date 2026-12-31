import { EXTRA, STORY_KEYS, base, block, browser, code, errors, group, inGroup, page, runs, startReqs, startSW, step } from './head.mjs';
import { FPS_FAKE } from '../lib/fakexr.mjs';
import { LIVE, SEEK_MOVING } from '../packages/lint.mjs';
group('start page', async () => {
await step('start screen is the landing page', async () => {
  if (!await page.evaluate(() => HOST.picking)) errors.push('start screen not shown on load');
});
// v219 (the owner, 26 November 2026: "the start page should load nothing in the background, just have the cards there"):
// no story started, built or fetched by the page (no packages/<key>/main.js, no narration) until a card is picked, while
// the worker's install takes every story's main.js and miniatures (v220, the owner: "just fetch all stories at install");
// the loading line gone, nothing to play; closing the Stories screen (Escape, a top-bar button) leaves it open over nothing
await step('start page: the cards only, no story fetched or built', async () => {
  const bad = startReqs.filter(u => /\/packages\/[^/]+\/main\.js|\.mp3(\?|$)/.test(u));
  if (bad.length) errors.push('the start page fetched ' + bad.map(u => u.replace(base, '')).join(', '));
  // the worker's install has put every listed story's main.js and miniatures into the packages' cache (v220)
  const mains = startSW ? await page.evaluate(async () => {
    const ix = await (await fetch('packages/index.json', { cache: 'no-store' })).json(), c = await caches.open('networks-packages'), miss = [];
    let n = 0;
    for (const p of ix.packages.filter(p => p.list !== 'hidden')) for (const f of ['main.js', p.minis]) {
      if (typeof f !== 'string' || !p.files[f]) continue;
      n++;
      if (!(await c.match(new URL(`packages/${p.key}/${f}?v=${f === 'main.js' ? p.fp : p.files[f]}`, location.href).href))) miss.push(p.key + '/' + f);
    }
    return { n, miss };
  }) : null;
  if (!mains) errors.push('the start page: no service worker active within two minutes');
  else if (!mains.n || mains.miss.length) errors.push(`the worker's install left out of ${mains.n} stories' files: ${mains.miss.join(', ')}`);
  const st = await page.evaluate(() => ({ key: HOST.curKey, cur: !!HOST.cur, r: !!HOST.renderer, gone: document.getElementById('loading').classList.contains('gone'),
    nostory: document.body.classList.contains('nostory'), mode: getComputedStyle(document.getElementById('btnMode')).display }));
  if (st.key || st.cur || st.r) errors.push('a story or the renderer was made on the start page: ' + JSON.stringify(st));
  if (!st.gone || !st.nostory || st.mode !== 'none') errors.push('the start page shows the loading line or a story\'s buttons: ' + JSON.stringify(st));
  await page.keyboard.press('Escape');
  await page.evaluate(() => HOST.closePicker());
  if (!await page.evaluate(() => HOST.picking)) errors.push('the Stories screen closed with no story behind it');
});
});
// sound effects (phase 2): one explore action per story and the sound it asks for (code run inside the story, the name);
// a built story with more than one scene and no entry here is checked with another scene opened (a whoosh), and every
// story with a scene in its state with that scene applied as from the room (silent)
// seeking (the second modularity review, row 5): a set's update depends only on its params and the time (AGENTS.md), so
// each set on show at a time shows the same there whether the story was sought there from a later time or an earlier one.
// Numbers, not pictures: every object on show, its place, its materials' opacity, colour and uniforms (numbers, colours,
// vectors, arrays of them; uTime left out: the shared clock K.U.uTime, one value for every set, e2_scene.js, which runs on
// with the page whatever a set does; a texture is no number), its instances' matrices and colours, its buffers as drawn
// (the draw range, through the index where there is one, the instances counted: a buffer filled anew for fewer keeps old
// values past them, undrawn; an interleaved one, the engine's ball cloud and Line2's ends, read through its buffer's
// stride and offset), each vertex's values summed in any order (a pool of labels hands out its slots in the order they
// come, the picture the same), each read once the page has settled (three frames alike, no build pending: pageBusy). The
// exceptions to the rule (tools/packages/lint.mjs, one place for both: LIVE, the live simulations, and SEEK_MOVING, sets
// on the page's own clock) are left out, and the batched labels' pages (e2_scene.js, a mesh <name>:page<n>: their words
// painted into pages over frames, within a budget, each label fading by the frame); a set still moving with the time
// standing still fails
const SEEK_SAME = async ([live, moving]) => {
  const peek = s => HOST.cur.peek(s), frame = () => new Promise(r => requestAnimationFrame(() => r()));
  const T = peek('T_END'), sets = peek('GL.sets') || {}, r4 = x => Math.round(x * 1e4) / 1e4, back = peek('APP.t');
  // (a buffer: items i0 to i1 of z values each, w apart from off on (an interleaved buffer's stride and offset; else w = z),
  // or those the index's entries ix[i0..i1] name, as ['#', count, sum, sum of sizes, hash]: each item's values hashed in
  // order, the items summed in any order; at most about 2 million items read, evenly. deep (the reads the times are
  // compared by): and each value's column of at most SAMPLE items, evenly, sorted, for a count of the items that differ)
  const SAMPLE = 4096, q3 = v => (Number.isFinite(v) ? Math.round(v * 1000) : 2147483647);
  const sum = (a, z, i0, i1, ix, deep, w = z, off = 0) => {
    i1 = Math.min(i1, ix ? ix.length : Math.floor((a.length - off + w - z) / w)); const st = Math.max(1, Math.floor((i1 - i0) / 2e6)); let s = 0, q = 0, h = 0, n = 0;
    for (let i = i0; i < i1; i += st) { const k = (ix ? ix[i] : i) * w + off; let e = 0; for (let c = 0; c < z; c++) { const v = Math.round(a[k + c] * 1000); s += v; q += Math.abs(v); e = (e * 31 + v) | 0; } h = (h + e) | 0; n++; }
    if (!deep) return ['#', n, s, q, h];
    const cols = Array.from({ length: z }, () => []), ds = Math.max(1, Math.ceil((i1 - i0) / SAMPLE));
    for (let i = i0; i < i1; i += ds) { const k = (ix ? ix[i] : i) * w + off; for (let c = 0; c < z; c++) cols[c].push(q3(a[k + c])); }
    return ['#', n, s, q, h, cols.map(c => c.sort((x, y) => x - y))];
  };
  // (a uniform's value as numbers: a number, a boolean, a colour, a vector or matrix, an array or typed array of those (a
  // long one as a buffer's sums); null for what is no number, a texture, an object)
  const nums = v => (typeof v === 'number' ? [r4(v)] : typeof v === 'boolean' ? [+v] : v && (v.isColor || (typeof v.toArray === 'function' && !v.isTexture)) ? v.toArray().map(r4) : null);
  const uni = u => {
    const v = u && u.value;
    if (ArrayBuffer.isView(v)) return v.length > 256 ? sum(v, 1, 0, v.length) : Array.from(v, r4);
    if (Array.isArray(v)) { const L = v.map(nums); if (L.some(x => x === null)) return null; const f = L.flat(); return f.length > 256 ? sum(f, 1, 0, f.length) : f; }
    return nums(v);
  };
  // (an object on show as [what, value] pairs: a value a word, numbers, or a buffer's sums)
  const one = (o, deep) => {
    const L = [['object', o.type + ' ' + o.name], ['place', [o.position, o.quaternion, o.scale].flatMap(v => v.toArray().map(r4))]];
    if (!o.matrixAutoUpdate) L.push(['matrix', o.matrix.elements.map(r4)]);
    if (o.isInstancedMesh) {
      L.push(['instances', o.count + ''], ['instance matrices', sum(o.instanceMatrix.array, 16, 0, o.count, null, deep)]);
      if (o.instanceColor) L.push(['instance colours', sum(o.instanceColor.array, 3, 0, o.count, null, deep)]);
    }
    for (const m of [].concat(o.material || [])) {
      L.push(['material', m.type + (m.visible ? '' : ' hidden')], ['opacity', [r4(m.opacity)]]);
      if (m.color) L.push(['colour', m.color.toArray().map(r4)]);
      // (uTime: the shared clock, above)
      if (m.uniforms) for (const n of Object.keys(m.uniforms).sort()) { const v = n === 'uTime' ? null : uni(m.uniforms[n]); if (v !== null) L.push([n, v]); }
    }
    const g = o.geometry;
    if (g) {
      const dr = g.drawRange, ic = g.instanceCount;
      L.push(['draw range', dr.start + ',' + dr.count + (ic !== undefined && ic !== Infinity ? ',' + ic : '')]);
      for (const n of Object.keys(g.attributes).sort()) {
        const A = g.attributes[n], z = A.itemSize || 1, il = !!A.isInterleavedBufferAttribute, arr = il ? A.data && A.data.array : A.array;
        if (!arr) continue;
        const inst = A.isInstancedBufferAttribute || (il && !!A.data.isInstancedInterleavedBuffer);
        const [a, b] = inst ? [0, Number.isFinite(ic) ? ic : Infinity] : [dr.start, Number.isFinite(dr.count) ? dr.start + dr.count : Infinity];
        L.push([n, sum(arr, z, a, b, !inst && g.index ? g.index.array : null, deep, il ? A.data.stride : z, il ? A.offset : 0)]);
      }
    }
    return L;
  };
  // (the same within what a frame's easing leaves: numbers within 0.1 %, at least 0.001; a buffer of as many items, its
  // hash the same, or its sum within 0.1 % of its sum of sizes and, of its items read (deep: the columns sorted, so the
  // order of a pool's slots does not count), at most SHARE of them (0.1 %: none of fewer than 1,000) differing by more than
  // 0.005 and 0.1 % in a value, the most a frame's easing was seen to leave being none (every listed story swept, 20
  // December 2026): a few stale items among many, which a sum loses, fail. Fewer, and more than none, are said in a note)
  const SHARE = 0.001, notes = [];
  const differ = (x, y) => {
    if (!x[5] || !y[5] || x[5].length !== y[5].length || x[5][0].length !== y[5][0].length) return null;
    let k = 0;
    for (let i = 0; i < x[5][0].length; i++) if (x[5].some((c, j) => Math.abs(c[i] - y[5][j][i]) > 5 + 1e-3 * Math.max(Math.abs(c[i]), Math.abs(y[5][j][i])))) k++;
    return [k, x[5][0].length];
  };
  const many = d => !!d && d[0] > Math.floor(SHARE * d[1]);
  const close = (x, y) => (typeof x === 'string' ? x === y : x[0] === '#' ? y[0] === '#' && x[1] === y[1] && (x[4] === y[4] || (Math.abs(x[2] - y[2]) <= 5 + 1e-3 * Math.max(x[3], y[3]) && !many(differ(x, y))))
    : Array.isArray(y) && x.length === y.length && x.every((v, i) => Math.abs(v - y[i]) <= 1e-3 * Math.max(1, Math.abs(v), Math.abs(y[i]))));
  const word = v => (typeof v === 'string' ? v : v[0] === '#' ? `${v[1]} items, sum ${v[2]}` : v.join(','));
  const judged = n => !live.includes('*') && !live.includes(n) && !moving.includes(n);
  const snap = deep => { const out = {}; for (const [n, s] of Object.entries(sets)) { if (!s || !s.group || !s.group.visible || !judged(n)) continue; const L = []; s.group.traverseVisible(o => { if (!/:page\d+$/.test(o.name)) L.push(one(o, deep)); }); out[n] = L; } return out; };
  const busy = () => !!peek('typeof pageBusy === "function" && pageBusy()');
  // (after a seek, frames until three in a row show exactly the same and nothing builds: at least 120 frames and 8 s
  // before it gives up, so a slow machine's frames get their 8 s and a fast one its 120 frames, and 30 s at most; then the
  // sets still changing are named, with the frames, the seconds and the last frame's time)
  const settle = async t => {
    peek(`APP.seek(${t})`);
    let a = null, b = snap(), n = 0, same = 0, last = 0, tf = performance.now();
    const t0 = tf, J = x => JSON.stringify(x);
    while ((n < 120 || performance.now() - t0 < 8000) && performance.now() - t0 < 30000) {
      await frame(); n++; const now = performance.now(); last = now - tf; tf = now;
      a = b; b = snap(); same = J(a) === J(b) ? same + 1 : 0;
      if (same >= 2 && !busy()) return { t, s: snap(true), restless: [] };
    }
    return { t, s: snap(true), restless: Object.keys(b).filter(k => J(a[k]) !== J(b[k])), frames: n, secs: (performance.now() - t0) / 1000, last };
  };
  if (peek('APP.mode') !== 'story') peek('APP.enterStory(0)');
  if (peek('APP.playing')) peek('APP.togglePlay()');
  const t1 = r4(T * 0.45), t2 = r4(T * 0.85), t0 = r4(T * 0.1), bad = [];
  const A = await settle(t1), B2 = await settle(t2), B = await settle(t1), C0 = await settle(t0), C = await settle(t1);
  const restless = [...new Set([A, B2, B, C0, C].flatMap(x => x.restless))];
  for (const n of restless) {
    const R = [A, B2, B, C0, C].find(x => x.restless.includes(n));
    bad.push(`${n}: still moving with the time standing still at ${R.t} s: it did not settle in ${R.frames} frames, ${R.secs.toFixed(1)} s (the last frame ${R.last.toFixed(0)} ms; paused, a set's look depends only on its params and the time)`);
  }
  for (const [n, L] of Object.entries(A.s)) {
    if (restless.includes(n)) continue;
    for (const [how, X] of [['after a later time', B], ['after an earlier time', C]]) {
      const M = X.s[n];
      if (!M) { bad.push(`${n}: on show at ${t1} s, hidden there ${how}`); continue; }
      let d = '';
      for (let i = 0; i < Math.max(L.length, M.length) && !d; i++) {
        const a = L[i] || [], b = M[i] || [];
        if (a.length !== b.length || a[0][1] !== b[0][1]) { d = `part ${i}: ${a.length ? a[0][1] : 'none'}, then ${b.length ? b[0][1] : 'none'}`; break; }
        const k = a.findIndex((x, j) => x[0] !== b[j][0] || !close(x[1], b[j][1]));
        if (k >= 0) { const f = a[k][1][0] === '#' ? differ(a[k][1], b[k][1]) : null; d = `part ${i}, a ${a[0][1]}: its ${a[k][0]} ${word(a[k][1])}, then ${word(b[k][1])}${f ? `; ${f[0]} of ${f[1]} items read differ` : ''}`.slice(0, 400); }
        // (a buffer within the sum's tolerance with a few items differing, under SHARE: said, not failed)
        if (!d) a.forEach((x, j) => { if (x[1][0] !== '#' || x[1][4] === b[j][1][4]) return; const f = differ(x[1], b[j][1]); if (f && f[0]) notes.push(`${n}: at ${t1} s ${how}, part ${i}, a ${a[0][1]}: its ${x[0]}: ${f[0]} of ${f[1]} items read differ (at most ${Math.floor(SHARE * f[1])} taken as easing)`); });
      }
      if (d) bad.push(`${n}: at ${t1} s ${how} differs (${d})`);
    }
  }
  for (const [how, X] of [['after a later time', B], ['after an earlier time', C]]) for (const n of Object.keys(X.s)) if (!A.s[n] && !restless.includes(n)) bad.push(`${n}: hidden at ${t1} s, on show there ${how}`);
  peek(`APP.seek(${back})`);
  return { sets: Object.keys(A.s), bad, notes };
};
// (what the slideshow step returns for a story with no slideshow: NONE in the page)
const NO_SLIDES = 'no slideshow in this story';
// the stories that never wait at a chapter's end, their own slidesOn false whatever the switch, and why: any other story
// whose slidesOn is false fails the slideshow step, and one named here that gains a slideshow too (the second modularity
// review, row 5, which took every listed story into these steps)
const NO_SLIDES_FOR = { dive: 'one shot of four minutes (its src/SPEC.md, section 11)', dive2: 'dive\'s copy, one shot of four minutes (the Cloud Forest test scene, plan row CF)',
  dive3: 'dive told again, the same one shot of four minutes (its src/SPEC.md)', inside: 'no clock: seven seconds of opening, then one goes where one likes (docs/body-explorer/README.md)' };
// the stories with no sound cue at all, and why (the second modularity review, row 5, which took every listed story into
// these steps: the two test benches, the dive, its copy dive2, dive3 and the picnic have none; any other story without a cue fails the step)
const NO_CUES = { cellstress: 'a measuring bench, a story of 16 s', drawlab: 'a test bench for judging, a story of 8 s', dive: 'none in its timeline: one shot of four minutes',
  dive2: 'dive\'s copy (the Cloud Forest test scene, plan row CF): none in its timeline, one shot of four minutes',
  dive3: 'dive told again: none in its timeline, one shot of four minutes',
  inside: 'no clock and no timeline: seven seconds of opening, then one goes where one likes (docs/body-explorer/README.md)',
  picnic: 'a quiet test of the look, no narration and no sound by design (its README): one held moment of 48 s' };
const SFX_PICK = {
  airports: ['selectAirport(A("SYD"))', 'pick'],
  cdk5: ['openScene("calpain")', 'whoosh'],   // (its scenes are the authors' arrangements, not sets)
  flock: ['setCtl("flock", "birds", ctlValue("flock", GL.sets.flock.controls[1]) === "400" ? "100" : "400")', 'flutter'],
  tutorial: ['sendSignal(3)', 'pulse'],
};
// The headset Stories screen (since v270 the shell's, HOST.home.parts().land, hosted by a story in a session: run in the
// home block's hosted steps, the Stories screen open and its cards drawn; before, every story's own XR.land): its header only
// the title, the hint and Back to the story (the rest is the shell's menu's); one card per story in two rows on one arc,
// the first half of the list (rounded up) in the upper row, each row centred, left to right in the list's order, the
// rows apart and under the header, all within about 0.65 m of the eyes up and down
export const LAND_CHECK = `{
  const LANDS = HOST.home.parts().land;
  const ids = LANDS[0].regions.map(r => r.id).join();
  if (ids !== 'back') throw new Error('the Stories screen\\'s header has [' + ids + '] (only Back to the story)');
  const L = HOST.menu.cards(), n = L.length, per = Math.ceil(n / 2), cards = LANDS.slice(1), ch = P => P.mesh.geometry.parameters.height;
  if (cards.length !== n || !LANDS.every(P => P.mesh.visible)) throw new Error('the Stories screen shows ' + cards.length + ' cards of ' + n + (LANDS.every(P => P.mesh.visible) ? '' : ' (hidden: ' + LANDS.map((P, k) => P.mesh.visible ? '' : k).filter(String).join() + ')'));
  const wrong = cards.findIndex((P, k) => !P.sig().endsWith(L[k].key));
  if (wrong >= 0) throw new Error('the Stories screen\\'s card ' + wrong + ' is not ' + L[wrong].key);
  const rows = [cards.slice(0, per), cards.slice(per)], y = R => R.map(P => P.mesh.position.y), x = R => R.map(P => P.mesh.position.x);
  for (const R of rows) {
    if (R.length && Math.max(...y(R)) - Math.min(...y(R)) > 1e-6) throw new Error('a row of the Stories screen is not level: ' + y(R));
    if (R.length && Math.abs(x(R).reduce((a, b) => a + b, 0)) > 1e-6) throw new Error('a row of the Stories screen is not centred: ' + x(R));
    if (x(R).some((v, k) => k && v <= x(R)[k - 1])) throw new Error('a row of the Stories screen is not in the list\\'s order');
  }
  const head = LANDS[0].mesh, top = head.position.y + ch(LANDS[0]) / 2, up = rows[0][0].mesh.position.y;
  if (head.position.y - ch(LANDS[0]) / 2 < up + ch(rows[0][0]) / 2) throw new Error('the Stories screen\\'s header overlaps its upper row');
  if (rows[1].length && up - rows[1][0].mesh.position.y < ch(rows[0][0]) + 0.02) throw new Error('the Stories screen\\'s rows overlap');
  const low = (rows[1].length ? rows[1][0] : rows[0][0]).mesh.position.y - ch(rows[0][0]) / 2;
  if (top > 0.65 || low < -0.65) throw new Error('the Stories screen reaches from ' + top.toFixed(2) + ' to ' + low.toFixed(2) + ' m of the eyes');
}`;
// (v270, T-1) a story's own Stories screen is gone (the shell's hosts it: LAND_CHECK in the home block): with its Stories
// screen open (no session here) the story holds no cards of its own, its panels and scene are hidden (xrUpdate: the shell's cards
// stand there), and its built file has none of the landing's parts (xrLandingCards, xrLandingSetup; the second is no
// engine part since v292, the landing package and its parts gone, so that half is only a guard against its return)
export const STORY_NO_CARDS = `{
  if (XR.land && XR.land.length) throw new Error('the story built its own Stories cards (' + XR.land.length + '; the shell\\'s since v270)');
  if (typeof xrLandingCards !== 'undefined' || typeof xrLandingSetup !== 'undefined') throw new Error('the story still pastes the landing\\'s cards (xrLandingCards, xrLandingSetup)');
  if (XR.main.mesh.visible || XR.foot.mesh.visible || GL.world.visible) throw new Error('the story\\'s panels or scene show behind its Stories screen (the shell\\'s cards stand there)');
}`;
// (the load step runs whenever its story's block does: --only tutorial once ran the tutorial's steps on the airports)
code(async () => { for (const key of STORY_KEYS.filter(k => runs(k) || runs('load ' + k))) {
  await step(`load ${key}`, async () => {
    await page.evaluate(k => HOST.menu.open(HOST.menu.of(k)), key);
    await page.click(`#picker [data-story="${key}"]`).catch(async () => { await page.click('#btnOther'); await page.evaluate(k => HOST.menu.open(HOST.menu.of(k)), key); await page.click(`#picker [data-story="${key}"]`); });
    await page.waitForFunction(k => HOST.curKey === k && HOST.cur && HOST.cur.collab.scene() && HOST.cur.peek('typeof ST !== "undefined" && ST.items.length > 0'), key, { timeout: 30000 });
  }, true);
  await step(`${key}: scrub through the story`, () => page.evaluate(async () => {
    const sleep = ms => new Promise(r => setTimeout(r, ms));
    const T = HOST.cur.peek('T_END');
    for (let t = 0; t < T; t += 3) { HOST.cur.peek(`APP.seek(${t})`); await sleep(15); }
  }));
  await step(`${key}: seeking: each set shows the same at a time sought from a later one and from an earlier one`, async () => {
    const r = await page.evaluate(SEEK_SAME, [LIVE[key] || [], Object.keys(SEEK_MOVING[key] || {})]);
    for (const [n, why] of Object.entries(SEEK_MOVING[key] || {})) console.log(`     (${key}: its set ${n} not judged: ${why})`);
    if (LIVE[key]) console.log(`     (${key}: ${LIVE[key].includes('*') ? 'every set' : 'its set ' + LIVE[key].join(', ')} left out: a live simulation)`);
    for (const n of r.notes) console.log(`     (${key}: seeking: ${n})`);
    errors.push(...r.bad.map(b => `${key}: seeking: ${b}`));
  });
  // Slideshow: the story waits at the end of a chapter (exactly at its stop, Next shown on the page and the
  // headset panel), Next goes on; the last chapter waits too before the end opens explore mode
  await step(`${key}: slideshow stops at the end of a chapter, Next goes on`, async () => {
    const bad = await page.evaluate(async ([k, NONE, none]) => {
      const sleep = ms => new Promise(r => setTimeout(r, ms)), peek = src => HOST.cur.peek(src), out = [];
      const until = async (f, ms) => { for (let n = 0; n < ms / 50 && !f(); n++) await sleep(50); return f(); };
      const foot = () => peek(`(() => { XR.on = true; for (const P of XR.panels) { P.last = ''; P.t = -1e9; panelTick(P, performance.now() + 1e6); } XR.on = false; return XR.foot.regions.map(r => r.id); })()`);
      const back = peek('APP.t');   // where the story was: the steps after this one start from there, as before
      HOST.slides.set(k, true);
      // (a story that never waits at a chapter's end says so with its own slidesOn, false whatever the switch: only those
      // NO_SLIDES_FOR names, the dive; taken into these steps by the second modularity review, row 5. One it names that has
      // a slideshow, and any other without one, fail)
      const has = !!peek('typeof slidesOn !== "function" || slidesOn()');
      if (none && has) { HOST.slides.set(k, false); return [`NO_SLIDES_FOR names this story (${none}), but its slidesOn is true: take it out of the table`]; }
      if (!has) { HOST.slides.set(k, false); return none ? [NONE] : ['its slidesOn is false with the Slideshow on: it never waits at a chapter\'s end (a story that means it is named in NO_SLIDES_FOR, with why)']; }
      if (!HOST.slides.on(k) || HOST.slides.on(k === 'airports' ? 'proteins' : 'airports')) out.push('the story\'s own switch is not its own');
      const last = peek('CH.length - 1'), frames = n => until(((f0) => () => window.__frames >= f0 + n)(window.__frames), 30000);
      // (headless frames can be slow: the clock is put a frame before each stop, and the checks wait for frames)
      for (const i of [Math.min(1, last), last]) {
        const s = peek(`slideStop(${i})`), v = peek(`slideVoice(${i})`);
        // a scrub while paused, just before the stop, stays where it was put (no stop, no Next)
        peek(`(APP.mode === 'story' || APP.enterStory(0), APP.playing = false)`); await frames(2);
        peek(`APP.seek(${s} - 0.2)`); await frames(2);
        if (Math.abs(peek('APP.t') - (s - 0.2)) > 1e-6 || peek('SLIDE.at') >= 0) out.push(`chapter ${i + 1}: a paused scrub 0.2 s before the stop was moved to it (t ${peek('APP.t')}, stop ${s})`);
        peek(`(APP.seek(${s} - 0.05), APP.playing = true)`);
        if (!await until(() => !peek('APP.playing'), 30000) || peek('APP.t') !== s || peek('APP.mode') !== 'story') { out.push(`did not wait at the end of chapter ${i + 1} (t ${peek('APP.t')}, stop ${s}, ${peek('APP.mode')})`); continue; }
        // a story with a recording: the voice finishes the chapter while the story waits, then the narration is quiet
        // (from where the sound is: a slow page's clock can lag it, even past the words' end)
        const tail = v > s, T = peek('SLIDE.tail');
        if (tail && !(T && T.v === Math.max(v, T.t) && (T.t > v - 0.1 || peek('slideSound()[0]')))) out.push(`chapter ${i + 1}: the voice does not finish its chapter at the stop (${JSON.stringify(T)}, ${peek('slideSound()')})`);
        // (a story with no recording yet, a starter or one new.mjs made, has no AUD: the second modularity review, row 5)
        if (!tail && !peek('AUD && AUD.pos()') && (T || peek('slideSound()[0]'))) out.push(`chapter ${i + 1}: the narration plays on at a stop with no voice to finish`);
        await frames(2);
        const nb = document.getElementById('btnNext'), bar = document.getElementById('btnNextBar');
        if (!nb || nb.hidden || !nb.offsetParent) out.push(`chapter ${i + 1}: no Next on the page`);
        if (!bar || bar.hidden) out.push(`chapter ${i + 1}: no Next in the bar (shown there on a phone)`);
        if (!foot().includes('slideNext') || !foot().includes('prev') || !foot().includes('next')) out.push(`chapter ${i + 1}: no Next, or no chapter arrows, on the headset panel at the stop (${foot()})`);
        if (tail) {
          await until(() => !peek('slideSound()[0]'), 30000);
          if (peek('slideSound()[0]') || peek('APP.playing') || peek('APP.t') !== s) out.push(`chapter ${i + 1}: the voice did not stop at the chapter's end while the story waits (${peek('slideSound()')}, t ${peek('APP.t')})`);
        }
        // sound effects: no cue past the stop while the story waits there (SFXQ.hi: the latest cue played)
        if (peek('typeof SFXQ !== "undefined"') && peek('SFXQ.hi') > s + 0.001) out.push(`chapter ${i + 1}: a sound cue past the stop played while the story waits (${peek('SFXQ.hi')}, stop ${s})`);
        const nextCue = peek(`typeof SFXQ !== "undefined" ? SFXQ.cues.map(c => c.n).filter(n => n > ${s}).sort((a, b) => a - b)[0] : undefined`);
        nb.click();
        if (!await until(() => peek('APP.playing') && peek('APP.t') > s, 30000)) out.push(`Next did not go on (playing ${peek('APP.playing')}, t ${peek('APP.t')})`);
        // after Next, the next cue as the clock passes it (when it comes soon; a heavy scene draws about a frame a second
        // headlessly and each frame moves the clock at most 0.1 s, so 3 s of story can take 30 s)
        if (nextCue !== undefined && nextCue < s + 3 && i !== last && (!await until(() => peek('APP.t') > nextCue + 0.2 || !peek('APP.playing'), 60000) || peek('SFXQ.hi') < nextCue - 0.001)) out.push(`chapter ${i + 1}: after Next the next cue (${nextCue.toFixed(2)} s) did not play (latest ${peek('SFXQ.hi')}, t ${peek('APP.t')})`);
        if (tail && peek('APP.t') < T.v - 0.2 && peek('slideSound()[0]')) out.push(`chapter ${i + 1}: after Next the narration says the chapter's end again (t ${peek('APP.t')}, voice ended ${T.v})`);
        if (tail && !await until(() => !peek('SLIDE.tail') && peek('APP.t') >= T.v, 30000)) out.push(`chapter ${i + 1}: the narration does not follow the story again past the voice's end (t ${peek('APP.t')})`);
        if (bar && !bar.hidden && peek('APP.mode') === 'story') out.push('Next still in the bar once playing');
        if (foot().includes('slideNext')) out.push('Next still on the headset panel once playing');
        // past the last stop the story ends as before (explore mode, Repeat being off)
        if (i === last) { peek('APP.seek(T_END - 0.05)'); if (!await until(() => peek('APP.mode') === 'explore', 30000)) out.push('the story did not end after the last stop'); }
      }
      peek('(APP.enterStory(0), APP.playing = false)');
      document.getElementById('btnSlides').click();   // the page's switch: off again for this story
      if (HOST.slides.on(k) || !await until(() => document.getElementById('btnSlides').textContent === 'Slideshow: off', 30000)) out.push('the Slideshow switch did not turn it off');
      HOST.slides.setGlobal(false);
      peek(`APP.enterStory(${back})`);
      return out;
    }, [key, NO_SLIDES, NO_SLIDES_FOR[key] || '']);
    if (bad[0] === NO_SLIDES) console.log(`     (${key}: no slideshow, as NO_SLIDES_FOR says: ${NO_SLIDES_FOR[key]})`);
    else if (bad.length) errors.push(...bad.map(b => `${key}: ${b}`));
  });
  // Sound effects (phase 2): the story's cue table (names the shell knows, places that resolve, times within the story;
  // a background only for the flock and the pass story),
  // none over a scrub, exactly the cues the clock crosses while it plays, an explore action's sound (SFX_PICK) and a
  // pretend headset's press on a story panel button clicking (the log of what was asked for: SFXQ.log)
  await step(`${key}: sound effects: its cues, a scrub, a stretch played, a pick, a panel press`, async () => {
    const bad = await page.evaluate(async ([k, pick, noCues]) => {
      const sleep = ms => new Promise(r => setTimeout(r, ms)), peek = src => HOST.cur.peek(src), out = [];
      const until = async (f, ms) => { for (let n = 0; n < ms / 50 && !f(); n++) await sleep(50); return f(); };
      const frames = n => until(((f0) => () => window.__frames >= f0 + n)(window.__frames), 30000);
      if (!peek('typeof SFXQ !== "undefined"')) return ['no sound effects block (SFXQ, sfxStep) in this story'];
      const T = peek('T_END'), cues = peek('SFXQ.cues.map(c => [c.name, c.n, c.o]).sort((a, b) => a[1] - b[1])');
      const where = peek('SFXQ.cues.map(c => { const v = new THREE.Vector3(); return sfxPos(c.set, c.at, v) && [v.x, v.y, v.z].every(Number.isFinite); })');
      cues.forEach(c => { if (!window.SFX_LIB.SOUNDS[c[0]]) out.push(`unknown sound ${c[0]} at ${c[1]}`); if (!(c[1] >= 0 && c[1] <= T)) out.push(`a cue outside the story: ${c[0]} at ${c[1]}`); });
      if (where.some(w => !w)) out.push(`${where.filter(w => !w).length} cues without a place`);
      if (peek('SFXQ.spans.some(s => !SFX_LIB.DRONES[s.name])')) out.push('a span of an unknown continuous sound');
      // a background only for the flock and the pass story (the owner, 30 October 2026: the others went)
      if (!!window.SFX_LIB.bedOf(k) !== (k === 'flock' || k === 'pass')) out.push(`a background where none belongs, or none for the flock or pass: '${window.SFX_LIB.bedOf(k)}'`);
      // (a story with no cue at all fails, but the explore action and the panel press below still run; those NO_CUES names,
      // taken in by the second modularity review's row 5, are said in a note)
      if (!cues.length && !noCues) out.push('no cues');
      const back = peek('APP.t'), n0 = () => peek('SFXQ.n');
      if (cues.length) {
        // a scrub across cues while paused adds none
        peek('(APP.mode === "story" || APP.enterStory(0), APP.playing = false)'); await frames(2);
        let k0 = n0();
        for (const c of cues.slice(0, 6)) { peek(`APP.seek(${c[1]} + 0.05)`); await frames(1); }
        const live = peek('typeof sfxLive === "function"');
        if (!live && n0() !== k0) out.push(`a scrub played ${n0() - k0} sounds: ${JSON.stringify(peek('SFXQ.log.slice(-3)'))}`);
        // a stretch played: exactly the cues it crosses (a live story's own sounds aside)
        const c = cues.find(c => c[1] >= 1.5) || cues[0], a = Math.max(0, c[1] - 0.5);
        peek(`(APP.seek(${a}), APP.playing = true)`);
        k0 = n0();
        if (!await until(() => peek('APP.t') >= c[1] + 0.4 || !peek('APP.playing'), 30000)) out.push('the story did not play on');
        peek('APP.playing = false');
        const t1 = peek('APP.t'), got = peek(`SFXQ.log.slice(-${Math.min(64, Math.max(1, n0() - k0))})`).filter(e => e[2] === 'story');
        const want = cues.filter(q => q[1] > a && q[1] <= t1 + 1e-6), match = (e, q) => e[0] === q[0] && e[1] >= q[1] - 0.006 && e[1] - q[1] < 1.6;   // (the log keeps APP.t to the hundredth)
        const cueLike = got.filter(e => cues.some(q => match(e, q)));
        if (n0() === k0 || cueLike.length !== want.length || want.some(q => !cueLike.some(e => match(e, q)))) out.push(`played ${a.toFixed(2)} to ${t1.toFixed(2)} s: logged ${JSON.stringify(cueLike)}, expected ${JSON.stringify(want.map(q => [q[0], q[1]]))}`);
      }
      // an explore action's sound (the table's, else another scene), and a room's state applied in silence
      if (!pick && peek('typeof openScene === "function" && typeof GL !== "undefined" && !!GL.sets && (typeof SCENES !== "undefined" ? SCENES.length : Object.keys(GL.sets).length) > 1'))   // (a story of one scene, as Back into the cell: no other to open) pick = ['openScene((typeof SCENES !== "undefined" ? SCENES.map(s => s[0]) : Object.keys(GL.sets)).find(k => GL.sets[k] && k !== X.scene))', 'whoosh'];
      if (pick) {
        peek('APP.enterExplore()'); await frames(2);
        const k1 = n0();
        peek(pick[0]); await frames(2);
        const l = peek(`SFXQ.log.slice(-${Math.min(64, Math.max(1, n0() - k1))})`);
        if (n0() === k1 || !l.some(e => e[0] === pick[1] && e[2] === 'explore')) out.push(`explore: ${pick[0]} did not ask for ${pick[1]} (${JSON.stringify(l)})`);
        const quiet = peek(`(() => {
          const C = HOST.cur.collab, s = JSON.parse(JSON.stringify(C.state()));
          const k = s && 'scene' in s && typeof GL !== 'undefined' && GL.sets ? (typeof SCENES !== 'undefined' ? SCENES.map(s => s[0]) : Object.keys(GL.sets)).find(k => GL.sets[k] && k !== s.scene) : null;
          if (!k) return -1;
          s.scene = k; const n = SFXQ.n; C.apply(s); return SFXQ.n - n;
        })()`);
        if (quiet > 0) out.push(`a room's state applied in explore mode asked for ${quiet} sound(s): ${JSON.stringify(peek('SFXQ.log.slice(-' + quiet + ')'))}`);
        peek('APP.enterStory(0)'); peek('APP.playing = false'); await frames(1);
      }
      // a pretend headset's press on a story panel button: a click (its own sound aside)
      const r = peek(`(() => {
        XR.on = true; for (const P of XR.panels) { P.last = ''; P.t = -1e9; panelTick(P, performance.now() + 1e6); }
        const P = XR.foot, r = P.regions.find(x => x.id === 'next' && x.fn) || P.regions.find(x => x.fn && !x.drag), c = XR.ctrls[0];
        if (!r) { XR.on = false; return 'no button'; }
        const n = SFXQ.n;
        c.hover = { kind: 'panel', P, x: r.x + r.w / 2, y: r.y + r.h / 2, point: new THREE.Vector3(0, 1.4, -0.8) };
        xrPress(c); xrRelease(c); c.hover = null; c.press = null; XR.on = false;
        return SFXQ.n > n ? SFXQ.log[SFXQ.log.length - 1][0] : 'nothing';
      })()`);
      if (r !== 'click') out.push(`a press on the story panel's button: ${r}`);
      peek(`(APP.enterStory(${back}), APP.playing = false)`);
      return out;
    }, [key, SFX_PICK[key], NO_CUES[key] || '']);
    if (NO_CUES[key]) console.log(`     (${key}: no cues, as NO_CUES says: ${NO_CUES[key]})`);
    if (bad.length) errors.push(...bad.map(b => `${key}: sound effects: ${b}`));
  });
  await step(`${key}: explore mode and headset panels`, () => page.evaluate(L => HOST.cur.peek(`(() => {
    APP.enterExplore();
    document.querySelectorAll('.tabs button').forEach(b => b.click());
    XR.on = true;
    for (const P of XR.panels) { P.last = ''; P.t = -1e9; panelTick(P, performance.now() + 1e6); }
    if (XR.main.regions.some(r => r.id === 'exit')) throw new Error('Exit is on the story panel (it belongs in the menu on the left wrist)');
    const was = XR.inStory; XR.stories = true; XR.inStory = true; xrUpdate(storyState(0));
    for (const P of XR.panels) { P.last = ''; P.t = -1e9; panelTick(P, performance.now() + 1e6); }
    ${L}
    XR.inStory = was; XR.stories = false; XR.on = false;
  })()`), STORY_NO_CARDS));
  // (after v226, 27 November 2026) a draw hook (onBeforeRender) leaves the camera it is given as it is: in a headset
  // that camera is one of three.js r128's eye cameras, whose pose is only in its matrix (position and quaternion unset, matrixAutoUpdate on), so a
  // camera.getWorldDirection / getWorldPosition there (updateWorldMatrix) set that eye at the space's origin for everything
  // drawn after it, the scene and the controllers' rays and the shell's read-outs stuck to the head (the exposome's cloud,
  // v212 to v226: the owner's "my virtual beams are way lower than the hands and the exposome is stuck to my head")
  await step(`${key}: draw hooks leave a headset's eye camera where it is`, async () => {
    const bad = await page.evaluate(() => HOST.cur.peek(`(() => {
      const eye = new THREE.PerspectiveCamera(), out = [];
      eye.matrix.compose(new THREE.Vector3(0.4, 1.3, -0.6), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), 0.7), new THREE.Vector3(1, 1, 1));
      const want = eye.matrix.clone(), reset = () => { eye.matrix.copy(want); eye.matrixWorld.copy(want); eye.matrixWorldInverse.copy(want).invert(); }, same = (a, b) => a.elements.every((v, i) => Math.abs(v - b.elements[i]) < 1e-9);
      const none = THREE.Object3D.prototype.onBeforeRender, xr = GL.renderer.xr, was = xr.isPresenting;
      xr.isPresenting = true;   // (each hook takes its headset branch: a page's camera has its pose in its position)
      try {
        GL.scene.traverse(o => {
          if (!o.onBeforeRender || o.onBeforeRender === none) return;
          reset();
          try { o.onBeforeRender(GL.renderer, GL.scene, eye, o.geometry, o.material, null); } catch (e) { return; }
          if (!same(eye.matrixWorld, want) || !same(eye.matrixWorldInverse, want.clone().invert())) out.push((o.name || o.type) + ' (' + o.uuid.slice(0, 6) + ')');
        });
      } finally { xr.isPresenting = was; }
      return out;
    })()`));
    if (bad.length) errors.push(`${key}: a draw hook moved the eye camera it was given (in a headset: the scene stuck to the head): ${bad.join(', ')}`);
  });
  // (v265) airports' and proteins' camera (spatial's view is never tilted) [lat, lon, dist, tilt, heading]: in a headset a tilted chapter's globe or cell
  // is turned by the camera's own direction (storyCam), and Explore pressed there must not turn it (airports, v264: 27
  // degrees in the Degree chapter, the tilt dropped). Every tilted moment, a pretend session: xrPlace before and after
  if (key === 'airports' || key === 'proteins') await step(`${key}: Explore in a tilted chapter leaves the headset's globe as it is`, async () => {
    const bad = await page.evaluate(() => HOST.cur.peek(`(() => {
      const out = [], xr = GL.renderer.xr, was = xr.isPresenting, on = XR.on, t0 = APP.t, p0 = APP.playing;
      let n = 0;
      try {
        for (let t = 1; t < T_END - 1; t += 3) {
          const c = (typeof globeCamAt === "function" ? globeCamAt : camAt)(storyT(t));   // (airports: the shared globeCamAt since 7 December 2026)
          if (!c[3] && !c[4]) continue;
          n++;
          APP.enterStory(t); APP.playing = false;
          xr.isPresenting = true; XR.on = true;
          xrPlace(storyCam(storyT(APP.t)));
          const q0 = GL.world.quaternion.clone();
          APP.enterExplore();
          xrPlace(orbit.cur);
          const a = q0.angleTo(GL.world.quaternion) * 180 / Math.PI;
          if (a > 0.5) out.push('at ' + t + ' s (tilt ' + c[3].toFixed(0) + ') the globe turned ' + a.toFixed(1) + ' degrees');
          xr.isPresenting = was; XR.on = on;
        }
      } finally { xr.isPresenting = was; XR.on = on; APP.enterStory(t0); APP.playing = p0; }
      if (!n) out.push('no tilted moment found (the check tests nothing)');
      return out;
    })()`));
    if (bad.length) errors.push(`${key}: Explore in a tilted chapter, in a headset: ${bad.join('; ')}`);
  });
  if (key === 'lbi') await step('lbi: every scene and control in explore mode', () => page.evaluate(async () => {
    const sleep = ms => new Promise(r => setTimeout(r, ms));
    for (const [k] of HOST.cur.peek('SCENES')) {
      HOST.cur.peek(`openScene('${k}')`);
      for (const c of HOST.cur.peek(`GL.sets['${k}'].controls || []`)) for (const [v] of c.options) {
        HOST.cur.peek(`setCtl('${k}', '${c.key}', '${v}')`);
        await sleep(60);
        HOST.cur.peek(`(() => { XR.on = true; for (const P of XR.panels) { P.last = ''; P.t = -1e9; panelTick(P, performance.now() + 1e6); } XR.on = false; })()`);
      }
    }
    HOST.cur.peek(`(() => { showTab('protein'); runQuery('TP53'); runQuery('TP53 to BRCA1'); XR.routing = true; XR.on = true;
      for (const P of XR.panels) { P.last = ''; P.t = -1e9; panelTick(P, performance.now() + 1e6); } XR.on = false; XR.routing = false; })()`);
    await sleep(200);
  }));
  if (key === 'flock') await step('flock: every control, a falcon from the page and from a headset trigger', () => page.evaluate(async () => {
    const sleep = ms => new Promise(r => setTimeout(r, ms)), peek = src => HOST.cur.peek(src);
    for (const c of peek('GL.sets.flock.controls')) for (const [v] of c.options) {
      peek(`setCtl('flock', '${c.key}', '${v}')`); await sleep(150);
      peek(`(() => { XR.on = true; for (const P of XR.panels) { P.last = ''; P.t = -1e9; panelTick(P, performance.now() + 1e6); } XR.on = false; })()`);
    }
    // (the count follows on the next frames: a busy machine draws slowly, so wait up to 3 s)
    for (let k = 0; k < 30 && peek('GL.sets.flock.birds()') !== 400; k++) await sleep(100);
    if (peek('GL.sets.flock.birds()') !== 400) throw new Error('the bird count did not follow its control');
    peek('sendFalcon([0, 0.3, -1])'); await sleep(100);
    if (!peek('GL.sets.flock.falconOn()')) throw new Error('a click on the sky sent no falcon');
    // a headset trigger on the sky sends one too (once the first has gone)
    peek(`(() => { GL.sets.flock.state().falcon.on = false; const c = XR.ctrls[0]; c.hover = { kind: 'sky', point: new THREE.Vector3() }; c.d.set(0, 0.3, -1).normalize(); xrPress(c); c.hover = null; c.press = null; })()`);
    if (!peek('GL.sets.flock.falconOn()')) throw new Error('the trigger on the sky sent no falcon');
    await sleep(400);
    if (!peek('(() => { const st = GL.sets.flock.state(); for (let i = 0; i < st.N * 3; i++) if (!isFinite(st.P[i])) return false; return true; })()')) throw new Error('a bird flew off to NaN');
  }));
  // the tutorial (v173): the guide drawn by bodies.js (or the plain figure where float vertex textures are missing), one
  // figure, then the network out of its chest, its copy, practice's tasks by calls, the shared state, the narration hold
  if (key === 'tutorial') await step('tutorial: the guide', () => page.evaluate(async () => {
    const sleep = ms => new Promise(r => setTimeout(r, ms)), peek = src => HOST.cur.peek(src), out = [];
    const frames = async n => { const f0 = window.__frames; for (let k = 0; k < 600 && window.__frames < f0 + n; k++) await sleep(50); };
    const at = async t => { peek(`(APP.mode === 'story' || APP.enterStory(0), APP.seek(narrT(${t})), APP.playing = false)`); await frames(3); return peek('GL.sets.guide.state()'); };
    const can = peek('!!(HOST.bodies && HOST.bodies.can(GL.renderer))'), want = can ? 'bodies' : 'plain';
    let s = await at(20);
    if (s.figure !== want) out.push(`at 20 s the figure is ${s.figure}, not ${want} (${s.fail})`);
    if (s.n !== 1) out.push(`at 20 s ${s.n} figures drawn, not 1`);
    s = await at(95);
    if (s.nodes !== 10 || !(s.hide & 2)) out.push(`at 95 s the network has ${s.nodes} nodes (10) and the badge is ${s.hide & 2 ? '' : 'not '}hidden`);
    s = await at(155);
    if (s.n !== 2 || !s.copy) out.push(`at 155 s ${s.n} figures (the guide and its copy: 2)`);
    if (peek('holdCan()')) out.push('the narration hold would wait on a page');
    peek('APP.enterExplore()'); await frames(3);
    if (!peek('sendSignal(0)') || !peek('GL.sets.guide.signalOn()')) out.push('a signal from the hub did not spread');
    peek('practiceReset()');
    peek("tick('hub')"); peek('sendSignal(1)'); peek('practiceToggle()'); peek('practiceToggle()'); peek('practiceStepBy(1)');
    const done = peek('PR.done.slice(0, 4)'), cnt = peek('taskCount()');
    if (!done.every(Boolean) || cnt[0] !== 4 || cnt[1] !== 4) out.push(`practice's first four tasks did not tick (${done}, ${cnt})`);
    const st = peek('JSON.stringify(HOST.cur.collab.state())');
    peek(`HOST.cur.collab.apply(${st})`);
    if (peek('JSON.stringify(HOST.cur.collab.state())') !== st) out.push('apply(state()) did not give the same state back');
    peek("HOST.cur.collab.apply({ net: 'badge', mk: 3, run: 0, nope: 1 })"); await frames(3);
    const s2 = peek('HOST.cur.collab.state()');
    if (s2.net !== 'badge' || s2.mk !== 3 || s2.run !== 0) out.push(`a room's state was not taken (${JSON.stringify(s2)})`);
    peek("(HOST.cur.collab.apply({ net: 'grown', mk: -1, run: 1 }), practiceReset())");
    peek('APP.enterStory(0)'); peek('APP.playing = false');
    if (out.length) throw new Error(out.join('; '));
  }));
  if (key === 'robots') await step('robots: every control and rule, a click to walk, crumbs, the gang stays on the floor', async () => {
    const bad = await page.evaluate(async () => {
      const sleep = ms => new Promise(r => setTimeout(r, ms)), peek = src => HOST.cur.peek(src);
      for (const c of peek('GL.sets.robots.controls')) for (const [v] of c.options) {
        peek(`setCtl('robots', '${c.key}', '${v}')`); await sleep(120);
        peek(`(() => { XR.on = true; for (const P of XR.panels) { P.last = ''; P.t = -1e9; panelTick(P, performance.now() + 1e6); } XR.on = false; })()`);
      }
      return peek(`(() => {
        const F = GL.sets.robots, out = [];
        simExplore(0.1);
        if (F.robots() !== 24) out.push('the robot count did not follow its control');
        setCtl('robots', 'view', 'default'); setCtl('robots', 'robots', '12'); setCtl('robots', 'trails', 'off'); setCtl('robots', 'links', 'off');
        const inPoly = (P, x, z) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const a = P[i], b = P[j]; if ((a[1] > z) !== (b[1] > z) && x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
        const edge = (P, x, z) => { let m = Infinity; for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
          const [ax, az] = P[j], dx = P[i][0] - ax, dz = P[i][1] - az, u = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1)));
          m = Math.min(m, Math.hypot(x - ax - u * dx, z - az - u * dz)); } return m; };
        // every robot on the floor (its centre at least its radius from the edge), none in furniture, none overlapping, no NaN
        const check = (what, n) => {
          const rs = F.state().robots, room = F.room();
          if (rs.length !== n) out.push(\`\${what}: \${rs.length} robots instead of \${n}\`);
          for (const r of rs) {
            if (![r.x, r.z, r.h, r.v].every(isFinite)) { out.push(what + ': a robot went to NaN'); return; }
            if (!inPoly(room.floor, r.x, r.z) || edge(room.floor, r.x, r.z) < 0.15) out.push(\`\${what}: robot \${r.i} left the floor (\${r.x.toFixed(2)}, \${r.z.toFixed(2)})\`);
            for (const b of room.blocks) if (!(b.under > 0.12) && inPoly(b.poly, r.x, r.z)) out.push(\`\${what}: robot \${r.i} drove into the \${b.label}\`);
          }
          for (let i = 0; i < rs.length; i++) for (let j = i + 1; j < rs.length; j++) {
            const d = Math.hypot(rs[i].x - rs[j].x, rs[i].z - rs[j].z);
            if (d < 0.32) out.push(\`\${what}: robots \${rs[i].i} and \${rs[j].i} overlap (\${d.toFixed(2)} m apart)\`);
          }
        };
        const R = { follow: 2, chain: 3, flee: 4, bounce: 1 };
        for (const rule in R) {
          setCtl('robots', 'rule', rule); simExplore(20);
          if (F.state().rule !== R[rule]) out.push(rule + ': the rule control did not change the rule');
          check(rule, 12);
        }
        const c0 = F.coverage(); dustAgain(); simExplore(0.2);
        // the robots' own footprints count as cleaned at once (about 5 % with 12 robots)
        if (!(c0 > 0.2 && F.coverage() < Math.min(0.15, c0 / 3))) out.push(\`Dust again did not make the floor dusty (\${c0.toFixed(2)} to \${F.coverage().toFixed(2)})\`);
        // a big open floor (paths on a coarser grid once hung here) and a floor with no area: the gang carries on
        for (const fl of [[[-8, -7.5], [8, -7.5], [8, 7.5], [-8, 7.5]], [[0, 0], [1, 0], [2, 0]]]) {
          F.setRoom({ kind: 'real', floor: fl }); setCtl('robots', 'rule', 'follow'); F.walkTo(1.5, 1.2); simExplore(3);
          if (F.state().robots.some(r => !isFinite(r.x + r.z + r.h + r.v)) || !inPoly(F.room().floor, F.state().robots[0].x, F.state().robots[0].z)) out.push(\`a room with the floor \${JSON.stringify(fl)} lost its robots\`);
        }
        F.setRoom(F.modelRoom());
        // the story's first chapter: six robots go to their places at the dock and rest there (20 s, up to 40: from where
        // the steps above left them one sometimes takes longer to get out of a jam, also in v103)
        const docked = s => s.rule === 0 && !s.robots.some(r => !s.slots[r.slot] || Math.hypot(r.x - s.slots[r.slot][0], r.z - s.slots[r.slot][1]) > 0.1 || Math.abs(r.v) > 0.02);
        simStory(0, 10); simStory(0, 10);
        for (let k = 0; k < 2 && !docked(F.state()); k++) simStory(0, 10);
        check('dock', 6);
        const st = F.state();
        if (!docked(st)) out.push('the robots did not rest at the dock ' + JSON.stringify(st.robots.filter(r => !st.slots[r.slot] || Math.hypot(r.x - st.slots[r.slot][0], r.z - st.slots[r.slot][1]) > 0.1 || Math.abs(r.v) > 0.02).map(r => [r.slot, +r.x.toFixed(2), +r.z.toFixed(2), +r.v.toFixed(2)])));
        // crumbs: a pile from the button lands on the floor, and the robots eat it
        setCtl('robots', 'rule', 'bounce'); setCtl('robots', 'robots', '6'); simExplore(1);
        if (F.crumbs(50, 50) !== false) out.push('crumbs spilled off the floor');
        const n0 = F.state().piles.length; spillCrumbs(); simExplore(0.2);
        const ps = F.state().piles, pile = ps[ps.length - 1];
        if (ps.length !== n0 + 1 || !inPoly(F.room().floor, pile.x, pile.z)) out.push('Spill crumbs spilled no pile on the floor');
        else {
          let s = 0;
          for (; s < 30; s++) { simExplore(1); if (!F.state().piles.some(p => p.t === pile.t && !p.done && p.left > 0)) break; }
          if (s === 30) out.push('no robot reached the crumbs in 30 s');
          check('crumbs', 6);
        }
        // ready for the clicks: from above, still, no robots underfoot
        orbit.to = null; orbit.cur = view('robots', 'default'); setTurn('off'); simExplore(3);
        return out;
      })()`);
    });
    // a click on the floor walks you there; a drag turns the view and walks nowhere (with a small gang in the way)
    await page.waitForTimeout(300);
    const peek = s => page.evaluate(s => HOST.cur.peek(s), s);
    await peek(`(setCtl('robots', 'robots', '6'), simExplore(2))`);
    const spot = far => peek(`(() => {
      const p = GL.sets.robots.state().player;
      GL.scene.updateMatrixWorld(true); GL.camera.updateMatrixWorld();
      for (const [x, z] of [[1.6, 1.3], [1.8, -1.0], [0.3, -1.8], [-1.2, 1.6], [1.0, -1.6], [-0.2, -1.4], [-1.8, 0.4], [0.4, 1.5]]) {
        const v = GL.sets.robots.group.localToWorld(new THREE.Vector3(x, 0, z)).project(GL.camera), sx = (v.x + 1) / 2 * innerWidth, sy = (1 - v.y) / 2 * innerHeight;
        if (Math.hypot(x - p.x, z - p.z) > ${far} && document.elementFromPoint(sx, sy) === GL.canvas && floorAt(sx, sy)) return [sx, sy, x, z];
      }
      return null; })()`);
    const pl = () => peek('GL.sets.robots.state().player');
    const a = await spot(1.5);
    if (!a) bad.push('no open floor in view to click on');
    else {
      const p0 = await pl();
      await page.mouse.click(a[0], a[1]);
      await page.waitForTimeout(100);
      const p1 = await pl();
      if (!p1.target || Math.hypot(p1.target[0] - a[2], p1.target[1] - a[3]) > 0.3) bad.push(`a click on the floor at (${a[2]}, ${a[3]}) set no walk there (${JSON.stringify(p1.target)})`);
      await peek('simExplore(5)');   // it turns first and gives way to robots, so allow it time
      const p2 = await pl(), d0 = Math.hypot(p0.x - a[2], p0.z - a[3]), d2 = Math.hypot(p2.x - a[2], p2.z - a[3]);
      if (!(d2 < 0.3 || d2 < d0 * 0.5)) bad.push(`after a click on the floor the avatar did not walk there (${d0.toFixed(2)} m to go, then ${d2.toFixed(2)})`);
      const b = await spot(1.5);
      if (b) {
        const az0 = await peek('orbit.cur[0]');
        await page.mouse.move(b[0], b[1]); await page.mouse.down();
        await page.mouse.move(b[0] + 30, b[1], { steps: 3 }); await page.mouse.move(b[0] + 90, b[1] + 10, { steps: 3 }); await page.mouse.up();
        await page.waitForTimeout(100);
        const p3 = await pl(), az1 = await peek('orbit.cur[0]'), ends = [[b[2], b[3]], await peek(`floorAt(${b[0] + 90}, ${b[1] + 10})`)];
        if (p3.target && ends.some(e => e && Math.hypot(p3.target[0] - e[0], p3.target[1] - e[1]) < 0.5)) bad.push('a drag across the floor sent the avatar walking');
        if (!(Math.abs(az1 - az0) > 3)) bad.push('a drag did not turn the view');
      } else bad.push('no open floor in view to drag across');
    }
    await peek('setTurn("on")');
    if (bad.length) errors.push(...bad.map(b => `robots: ${b}`));
  });
  if (key === 'robots') await step('robots: a pretend headset room (floor, walls, a couch) for the gang', async () => {
    const bad = await page.evaluate(async () => {
      const sleep = ms => new Promise(r => setTimeout(r, ms)), out = [], peek = s => HOST.cur.peek(s);
      const V = (x, y, z) => new THREE.Vector3(x, y, z), FY = -1.55;   // the floor, 1.55 m below the reference space's origin
      // a detected plane: its pose (+y turned to its normal) and its polygon in plane space
      const plane = (label, ori, centre, normal, pts) => {
        const q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), normal), inv = new THREE.Matrix4().compose(centre, q, V(1, 1, 1)).invert();
        return { semanticLabel: label, orientation: ori, lastChangedTime: 1, planeSpace: { c: centre, q },
          polygon: pts.map(p => { const v = p.clone().applyMatrix4(inv); return { x: v.x, y: v.y, z: v.z, w: 1 }; }) };
      };
      const wall = (ax, az, bx, bz, nx, nz) => plane('wall', 'vertical', V((ax + bx) / 2, FY + 1.25, (az + bz) / 2), V(nx, 0, nz),
        [V(ax, FY, az), V(bx, FY, bz), V(bx, FY + 2.5, bz), V(ax, FY + 2.5, az)]);
      const rect = (x0, x1, z0, z1, y) => [V(x0, y, z0), V(x1, y, z0), V(x1, y, z1), V(x0, y, z1)];
      const planes = new Set([plane('floor', 'horizontal', V(0, FY, 0), V(0, 1, 0), rect(-2, 2, -2.5, 2.5, FY)),
        wall(-2, -2.5, 2, -2.5, 0, 1), wall(2, -2.5, 2, 2.5, -1, 0), wall(2, 2.5, -2, 2.5, 0, -1), wall(-2, 2.5, -2, -2.5, 1, 0),
        plane('couch', 'horizontal', V(1.45, FY + 0.45, 0), V(0, 1, 0), rect(1.0, 1.9, -1, 1, FY + 0.45))]);
      const pose = (p, q) => ({ transform: { position: { x: p.x, y: p.y, z: p.z }, orientation: { x: q.x, y: q.y, z: q.z, w: q.w } } });
      // (the head at its seat, window.__xrSeat, inside this room: the room is the world's, the head stands and turns in it)
      const S = window.__xrSeat, HEAD = S.origin ? V(0.3, FY + 1.6, 0.2) : V(S.x, FY + 1.6, S.z), HQ = new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), S.yaw);
      window.__frame = { getViewerPose: () => pose(HEAD, HQ), getPose: s => pose(s.c, s.q), get detectedPlanes() { return planes; } };
      const s = { visibilityState: 'visible', renderState: {}, enabledFeatures: ['local', 'plane-detection'], environmentBlendMode: 'opaque', addEventListener() {}, removeEventListener() {} };
      const xr = HOST.renderer.xr, getRef = xr.getReferenceSpace, anchorWas = HOST.anchor.on;
      xr.getReferenceSpace = () => ({}); HOST.anchor.set(false);
      const frames = async n => { for (let i = 0; i < n; i++) { peek('(xrBegin(window.__frame, 0.016), xrUpdate(exploreStep(0.016, performance.now())))'); await sleep(20); } };
      const run = sec => peek(`for (let k = 0; k < ${sec * 10}; k++) { tellRobots(true); updateSets(exploreStep(0.1, performance.now()), 0, 0.1, false); }`);
      try {
        window.__s = s; HOST.session = s; peek('(XR.session = window.__s, XR.mode = "immersive-vr", xrEnterScene())');
        await frames(3);
        const room = peek('GL.sets.robots.room()');
        if (room.kind !== 'real' || room.walls.length !== 4 || room.blocks.length !== 1) out.push(`the set got a ${room.kind} room with ${room.walls.length} walls and ${room.blocks.length} blocks`);
        // the set's floor is the floor plane: x and z as in the reference space, y up from the floor
        const w = peek('(GL.scene.updateMatrixWorld(true), GL.sets.robots.group.localToWorld(new THREE.Vector3(1, 0, 1)).toArray())');
        if (Math.abs(w[0] - 1) + Math.abs(w[1] - FY) + Math.abs(w[2] - 1) > 1e-4) out.push(`the room's floor is at (${w.map(v => v.toFixed(3))}), not (1, ${FY}, 1)`);
        peek('setCtl("robots", "rule", "bounce"); setCtl("robots", "robots", "12")'); run(20);
        const st = peek('GL.sets.robots.state()');
        if (Math.hypot(st.player.x - HEAD.x, st.player.z - HEAD.z) > 1e-3) out.push(`the player is at (${st.player.x.toFixed(2)}, ${st.player.z.toFixed(2)}), not where the head is (${HEAD.x}, ${HEAD.z})`);
        const off = st.robots.filter(r => !(Math.abs(r.x) < 1.85 && Math.abs(r.z) < 2.35)).length, couch = st.robots.filter(r => r.x > 1 && r.x < 1.9 && Math.abs(r.z) < 1).length;
        if (st.robots.length !== 12 || off || couch) out.push(`${st.robots.length} robots, ${off} off the floor, ${couch} in the couch`);
        // the trigger aimed at the floor spills crumbs there (the dot lies on the floor)
        const n0 = st.piles.length;
        peek(`(() => { const c = XR.ctrls[0], eye = new THREE.Vector3(0.2, ${FY} + 1.2, -0.1); c.src = { targetRayMode: 'tracked-pointer', gamepad: null }; c.g.visible = true;
          c.g.matrix.lookAt(eye, new THREE.Vector3(0.5, ${FY}, -1.2), new THREE.Vector3(0, 1, 0)).setPosition(eye); c.g.matrixWorld.copy(c.g.matrix); })()`);
        await frames(1);
        const h = peek('XR.ctrls[0].hover && [XR.ctrls[0].hover.kind, XR.ctrls[0].dot.position.y]');
        if (!h || h[0] !== 'floor' || Math.abs(h[1] - FY - 0.005) > 1e-3) out.push('the ray at the floor does not put the dot on the floor');
        peek('XR.ctrls[0].wantPress = true'); await frames(1);
        const ps = peek('GL.sets.robots.state().piles'), p = ps[ps.length - 1];
        if (ps.length !== n0 + 1 || Math.hypot(p.x - 0.5, p.z + 1.2) > 0.05) out.push('the trigger on the floor spilled no crumbs where it pointed');
        peek('(XR.ctrls[0].src = null, XR.ctrls[0].g.visible = false, XR.ctrls[0].hover = null)');
        peek('xrEnded()'); HOST.session = null;
        if (peek('GL.sets.robots.room().kind') !== 'model' || !peek('GL.sets.robots.avatar().shown')) out.push('leaving the headset did not bring back the model room and the avatar');
      } finally {
        if (HOST.session) { peek('xrEnded()'); HOST.session = null; }
        xr.getReferenceSpace = getRef; HOST.anchor.set(anchorWas);
        delete window.__frame; delete window.__s;
      }
      return out;
    });
    if (bad.length) errors.push(...bad.map(b => `robots: ${b}`));
  });
  if (key === 'nmd') await step('nmd: every explore tool, on the page and in the headset', () => page.evaluate(async () => {
    const sleep = ms => new Promise(r => setTimeout(r, ms));
    const bad = HOST.cur.peek(`(() => {
      const out = [], T = GL.sets.tower;
      for (const g of [0, 5, 11]) { selectGroup(g); X.showZ = true; X.colour = 'endo'; X.grid = true; }
      runQuery('TTN'); if (X.gene !== findGene('TTN')) out.push('gene search did not select TTN');
      togglePick(5, 13); togglePick(11, 7); if (!endoStats().rows.length) out.push('no links between two picked endotypes');
      runWalk(5); if (!X.walk || !X.walk.top.length) out.push('the walk found nothing');
      const top = X.walk ? X.walk.top[0] : -1;
      setLayers(L => L.cat === 'ppi'); knockRandom(10); runWalk(5); if (!X.walk) out.push('the walk failed with layers knocked out');
      addMine(findGene('DES')); addMine(findGene('MYH7')); runWalk('mine'); if (!X.walk) out.push('a walk from your own genes failed');
      if (T.pick && typeof T.pick(new THREE.Vector3(0, 0, 5), new THREE.Vector3(0, 0, -1)) !== 'number') out.push('pick returned no number');
      setRoom(true); setRoom(false);
      for (const s of ['motor', 'hpc', 'tower']) { openScene(s); for (const c of GL.sets[s].controls || []) for (const [v] of c.options) setCtl(s, c.key, v); }
      XR.on = true;
      for (const [k] of TABS) { showTab(k); for (const P of XR.panels) { P.last = ''; P.t = -1e9; panelTick(P, performance.now() + 1e6); } }
      XR.kbd.open = true; showTab('genes'); XR.kbd.q = 'MYH'; for (const P of XR.panels) { P.last = ''; P.t = -1e9; panelTick(P, performance.now() + 1e6); }
      XR.kbd.open = false; XR.on = false;
      clearWalk(); clearPick(); setLayers(() => true); selectGene(-1); selectGroup(-1);
      return out;
    })()`);
    await sleep(300);
    if (bad.length) throw new Error(bad.join('; '));
  }));
  if (key === 'endo') await step('endo: every explore tool, on the page and in the headset', () => page.evaluate(async () => {
    const sleep = ms => new Promise(r => setTimeout(r, ms));
    const bad = HOST.cur.peek(`(() => {
      const out = [], N = GL.sets.net.api();
      for (const e of [0, 2, 7, 11]) { selectEndo(e); if (X.endo !== e) out.push('endotype ' + e + ' not selected'); }
      runQuery('COLQ'); if (X.gene !== N.geneIndex('COLQ')) out.push('gene search did not select COLQ');
      showHood(); showInTree(X.gene);
      for (let i = 0; i < 5; i++) showStep(i);
      for (let j = 0; j < 13; j++) setK(j);
      replayTests(); setGap(true); setGap(false);
      for (const s of ['syn', 'net', 'tree', 'motor']) { openScene(s); for (const c of GL.sets[s].controls || []) for (const [v] of c.options) setCtl(s, c.key, v); }
      const rc = new THREE.Raycaster(new THREE.Vector3(0, 0, 8), new THREE.Vector3(0, 0, -1));
      for (const s of ['net', 'tree']) { const r = GL.sets[s].api().pick(rc); if (r === undefined) out.push(s + ' pick returned nothing'); }
      XR.on = true;
      for (const [k] of TABS) { showTab(k); for (const P of XR.panels) { P.last = ''; P.t = -1e9; panelTick(P, performance.now() + 1e6); } }
      XR.kbd.open = true; showTab('genes'); XR.kbd.q = 'SNA'; for (const P of XR.panels) { P.last = ''; P.t = -1e9; panelTick(P, performance.now() + 1e6); }
      XR.kbd.open = false; XR.on = false;
      selectGene(-1); selectEndo(-1); showTab('endo');
      return out;
    })()`);
    await sleep(300);
    if (bad.length) throw new Error(bad.join('; '));
  }));
  if (key === 'pet') await step('pet: every explore tool, on the page and in the headset', () => page.evaluate(async () => {
    const sleep = ms => new Promise(r => setTimeout(r, ms));
    const bad = HOST.cur.peek(`(() => {
      const out = [];
      for (const id of NET_ALL) { showNet(id); if (curNet() !== id) out.push('network ' + id + ' not shown'); }
      for (let i = 0; i < PET_DATA.table2.length; i++) { selectCmp(i); if (X.cmp !== i) out.push('comparison ' + i + ' not selected'); }
      for (const o of PET_DATA.organs) { selectOrgan(o.id); if (X.organ !== o.id) out.push('organ ' + o.id + ' not selected'); }
      setLife(true); setLife(false);
      for (const s of ['scan', 'body', 'organs', 'liver']) { openScene(s); for (const c of GL.sets[s].controls || []) for (const [v] of c.options) setCtl(s, c.key, v); }
      const st = JSON.stringify(collabState()); collabApply(JSON.parse(st));
      if (JSON.stringify(collabState()) !== st) out.push('apply(state()) changed the state');
      const rc = new THREE.Raycaster(new THREE.Vector3(0, 0.2, 6), new THREE.Vector3(0, 0, -1));
      try { GL.sets.organs.api().pick(rc); } catch (e) { out.push('organs pick threw: ' + e.message); }
      XR.on = true;
      for (const [k] of TABS) { showTab(k); for (const P of XR.panels) { P.last = ''; P.t = -1e9; panelTick(P, performance.now() + 1e6); } }
      XR.on = false;
      selectOrgan(null); showNet('full'); showTab('networks');
      return out;
    })()`);
    await sleep(300);
    if (bad.length) throw new Error(bad.join('; '));
  }));
  // the story's hand-over between the scanner and the body, played by explore's Scenes (on synthetic time: the targets
  // at given seconds of it), backwards to the scanner; a pick of an organ from the scanner showing it at once; and a
  // turn back halfway starting where the patient is
  if (key === 'pet') await step('pet: explore plays the scanner-to-body hand-over and back, only for a scene picked', () => page.evaluate(async () => {
    const bad = HOST.cur.peek(`(() => {
      const out = [], r2 = x => Math.round(x * 100) / 100;
      const settle = () => { X.hand = null; Object.assign(XS, exploreTargets()); };
      const at = u => { const T = exploreTargets(X.hand.t0 + u * 1000); return { rise: r2(T.scan_rise), scan: r2(T.scan_a), body: r2(T.body_a), pet: r2(T.body_pet), org: r2(T.organs_a) }; };
      selectCmp(-1, false);   // (no comparison left from the step before: its network would dim the organs)
      openScene('scan', false); settle();
      openScene('body', true, true);
      if (!X.hand || X.hand.dir !== 'fwd') out.push('Scanner to Body: no hand-over (' + JSON.stringify(X.hand) + ')');
      else {
        const a0 = at(0), a3 = at(3), a7 = at(7), a15 = at(15);
        if (a0.rise !== 0 || a0.scan !== 1 || a0.pet !== 0) out.push('at 0 s ' + JSON.stringify(a0));
        if (!(a3.rise > 0.25 && a3.rise < 0.75) || a3.body !== 0) out.push('at 3 s the patient not standing up: ' + JSON.stringify(a3));
        if (a7.rise !== 1 || a7.body !== 1 || a7.pet > 0.1) out.push('at 7 s ' + JSON.stringify(a7));
        if (a15.pet !== 1) out.push('at 15 s the tracer not arrived: ' + JSON.stringify(a15));
        handStep(X.hand.t0 + 15100);
        if (X.hand) out.push('the hand-over did not end at 15 s');
      }
      settle();
      openScene('scan', true, true);
      if (!X.hand || X.hand.dir !== 'back') out.push('Body to Scanner: no hand-over back');
      else {
        const b0 = at(0), b1 = at(1), b4 = at(4);
        if (b0.pet !== 1 || b0.rise !== 1) out.push('back at 0 s not where the body was: ' + JSON.stringify(b0));
        if (!(b1.pet < 1) || b1.rise !== 1) out.push('back at 1 s the tracer not draining: ' + JSON.stringify(b1));
        if (!(b4.rise > 0.25 && b4.rise < 0.75)) out.push('back at 4 s the patient not lying down: ' + JSON.stringify(b4));
        handStep(X.hand.t0 + 6100);
        if (X.hand || exploreTargets().scan_rise !== 0) out.push('back: not ended with the room there at 6 s');
      }
      settle();
      const o = PET_DATA.organs[0].id;
      selectOrgan(o);
      const oa = exploreTargets().organs_a;   // (a hand-over holds the organs at 0 until its end)
      if (X.hand || X.scene !== 'organs' || !(oa > 0)) out.push('an organ picked from the scanner waited for a hand-over (' + JSON.stringify({ hand: X.hand, scene: X.scene, oa }) + ')');
      selectOrgan(null); openScene('scan', false); settle();
      openScene('body', true, true);
      const mid = exploreTargets(X.hand.t0 + 3000);
      Object.assign(XS, mid);
      openScene('scan', true, true);
      const u = (performance.now() - X.hand.t0) / 1000, back = exploreTargets(X.hand.t0 + u * 1000);
      if (X.hand.dir !== 'back' || Math.abs(back.scan_rise - mid.scan_rise) > 0.05) out.push('turned back halfway it jumps: rise ' + r2(mid.scan_rise) + ' to ' + r2(back.scan_rise) + ' (from ' + r2(u) + ' s)');
      settle(); openScene('organs', false); settle();
      return out;
    })()`);
    if (bad.length) throw new Error(bad.join('; '));
  }));
  if (key === 'micro') await step('micro: every explore tool, on the page and in the headset', () => page.evaluate(async () => {
    const sleep = ms => new Promise(r => setTimeout(r, ms));
    const bad = HOST.cur.peek(`(() => {
      const out = [];
      for (const o of MICRO_DATA.organs) { selectOrgan(o.name); if (X.organ !== o.name) out.push('organ ' + o.name + ' not selected'); }
      for (const d of ['submucosa', 'corpus albicans', 'adenohypophysis', 'connective tissue']) selectDomain(d);
      for (let i = 0; i < MICRO_DATA.examples.length; i++) showExample(i);
      for (const a of [20, 45, 70]) { setAge(a); if (X.age !== a) out.push('age ' + a + ' not set'); }
      for (let s = 1; s <= 4; s++) { setStep(s); if (X.step !== s) out.push('step ' + s + ' not set'); }
      for (const s of ['body', 'slide', 'atlas', 'hier']) { openScene(s); for (const c of ctlsOf(s)) for (const [v] of c.options) setCtl(s, c.key, v); }
      const rc = new THREE.Raycaster(new THREE.Vector3(0, 0.2, 6), new THREE.Vector3(0, 0, -1));
      try { pickWith(rc); } catch (e) { out.push('pick threw: ' + e.message); }
      XR.on = true;
      for (const [k] of TABS) { showTab(k); for (const P of XR.panels) { P.last = ''; P.t = -1e9; panelTick(P, performance.now() + 1e6); } }
      XR.on = false;
      selectOrgan(null); setAge(20); setStep(1); showTab('organs');
      return out;
    })()`);
    await sleep(300);
    if (bad.length) throw new Error(bad.join('; '));
  }));
  if (key === 'ovary') await step('ovary: every explore tool, on the page and in the headset', () => page.evaluate(async () => {
    const sleep = ms => new Promise(r => setTimeout(r, ms));
    const bad = HOST.cur.peek(`(() => {
      const out = [];
      for (const k of KINDS) { selectKind(k); if (X.kind !== k) out.push('kind ' + k + ' not picked'); }
      for (const a of [20, 45, 70]) { setAge(a); if (X.age !== a) out.push('age ' + a + ' not set'); }
      for (const m of ['rf', 'seg']) { setMethod(m); if (X.method !== m) out.push('method ' + m + ' not set'); }
      for (const s of ['organ', 'section']) { openScene(s); for (const c of ctlsOf(s)) for (const [v] of c.options) setCtl(s, c.key, v); }
      const st = JSON.stringify(collabState()); collabApply(JSON.parse(st));
      if (JSON.stringify(collabState()) !== st) out.push('apply(state()) changed the state');
      openScene('section'); setCtl('section', 'view', 'section'); Object.assign(XS, exploreTargets());
      const rc = new THREE.Raycaster(new THREE.Vector3(0, 0.2, 6), new THREE.Vector3(0, 0, -1));
      try { pickWith(rc); } catch (e) { out.push('pick threw: ' + e.message); }
      XR.on = true;
      for (const [k] of TABS) { pickTab(k); for (const P of XR.panels) { P.last = ''; P.t = -1e9; panelTick(P, performance.now() + 1e6); } }
      XR.on = false;
      selectKind(null); setAge(30); showTab('objects');
      return out;
    })()`);
    await sleep(300);
    if (bad.length) throw new Error(bad.join('; '));
  }));
  if (key === 'qubits') await step('qubits: every explore tool, on the page and in the headset', () => page.evaluate(async () => {
    const sleep = ms => new Promise(r => setTimeout(r, ms));
    const bad = HOST.cur.peek(`(() => {
      const out = [];
      for (let i = 0; i < Q.NETS.length; i++) for (const c of ['0', '1']) for (const b of ['1', '2', '3']) {
        sceneCtl('cube', 'net', String(i)); setCtl('cube', 'cut', c); setCtl('cube', 'bits', b);
        if (cubeNet() !== i || cubeBits() !== +b) out.push('network ' + i + ', cut ' + c + ', bits ' + b + ' not shown');
      }
      sceneCtl('cube', 'net', String(NETI)); setCtl('cube', 'cut', '0'); setCtl('cube', 'bits', '3');
      for (const nm of kindsAt(3).concat(largestAt(curAn()))) { selectBrick(nm); if (X.brick !== nm) out.push('brick ' + nm + ' not picked'); }
      for (let n = 0; n <= NB(); n++) { setSum(n); if (X.sum !== n) out.push('sum ' + n + ' not set'); }
      setGal('kinds'); setGal('largest');
      for (const a of ['0', '1']) setCtl('cube', 'alg', a);
      for (const s of ['pairs', 'cube', 'chart']) { openScene(s); for (const c of ctlsOf(s)) for (const [v] of c.options) setCtl(s, c.key, v); }
      const st = JSON.stringify(collabState()); collabApply(JSON.parse(st));
      if (JSON.stringify(collabState()) !== st) out.push('apply(state()) changed the state');
      openScene('cube'); showView('cube', 'bricks');
      const rc = new THREE.Raycaster(new THREE.Vector3(0, 0.2, 6), new THREE.Vector3(0, 0, -1));
      try { pickWith(rc); } catch (e) { out.push('pick threw: ' + e.message); }
      XR.on = true;
      for (const [k] of TABS) { pickTab(k); for (const P of XR.panels) { P.last = ''; P.t = -1e9; panelTick(P, performance.now() + 1e6); } }
      XR.on = false;
      selectBrick(null); setSum(0); showTab('network');
      return out;
    })()`);
    await sleep(300);
    if (bad.length) throw new Error(bad.join('; '));
  }));
  if (key === 'mutation') await step('mutation: every explore tool, on the page and in the headset', async () => {
    const bad = await page.evaluate(async () => {
      const sleep = ms => new Promise(r => setTimeout(r, ms)), peek = src => HOST.cur.peek(src);
      const until = async (f, ms) => { for (let n = 0; n < ms / 50 && !f(); n++) await sleep(50); return f(); };
      const out = peek(`(() => {
        const out = [], txt = k => document.getElementById('pane-' + k).textContent;
        // Letters: every letter and mix in the two qubits, read out, cleared, read again
        pickTab('letters');
        for (const [v] of MIXES()) { setMix(v); if (letMix() !== v || X.scene !== 'letters' || !viewIs('letters', 'qubits')) out.push('the mix ' + v + ' not shown'); }
        setMix('G'); readOut(100);
        if (X.reads !== 100 || readCounts()[2] !== 100 || !txt('letters').includes('G is ')) out.push('G read out 100 times gave ' + readCounts() + ' (' + txt('letters').slice(0, 80) + ')');
        readOut(0); if (X.reads) out.push('Clear left read-outs');
        setMix('even'); readOut(100); if (readCounts().some(n => n < 10)) out.push('an even mix read out lopsided: ' + readCounts());
        const r0 = X.rseed; readAgain(); if (X.rseed === r0 || X.reads) out.push('Read again kept the seed or the piles');
        setMix('rule'); setTime(0.45); if (X.time !== 0.45 || !txt('letters').includes('0.45 swaps per letter')) out.push('the rule\\'s mix does not follow the branch length');
        // Rule: every rule, view, start and parent letter, the branch length from 0 to 2
        pickTab('rule');
        for (const m of M.MODELS) { sceneCtl('rule', 'model', m.key); if (M.MODELS[ruleModel()] !== m || !txt('rule').includes(m.note)) out.push('the rule ' + m.key + ' not shown'); }
        for (const [v] of ctlOf('rule', 'view').options) { showView('rule', v); if (ruleView() !== v || !ruleInfo().rows.length) out.push('the rule\\'s view ' + v + ' not shown'); }
        showView('rule', 'path'); for (const l of LET) { sceneCtl('rule', 'start', l); if (LET[letterOf('start')] !== l) out.push('start ' + l + ' not set'); }
        showView('rule', 'steps'); for (const l of LET) { sceneCtl('rule', 'parent', l); if (LET[letterOf('parent')] !== l) out.push('parent ' + l + ' not set'); }
        for (const t of [0, 0.8, 2]) setTime(t);
        if (X.time !== 2 || !txt('rule').includes('after 2.00') || !txt('rule').includes('Simple steps')) out.push('the Rule pane does not follow the branch length or the steps');
        // Tree: every tree and speed (fourteen branches each), every branch picked, a new tree, every view, the machines
        pickTab('tree');
        for (const s of ['1', '2', '3', '4', '5']) for (const sp of ['0', '1', '2', '3']) {
          sceneCtl('tree', 'seed', s); sceneCtl('tree', 'speed', sp);
          if (treeNow().branches.length !== 14) out.push('tree ' + s + ' at speed ' + sp + ' has ' + treeNow().branches.length + ' branches');
        }
        sceneCtl('tree', 'seed', '3'); sceneCtl('tree', 'speed', '1');
        for (let b = 0; b < 14; b++) { selectBranch(b); if (X.branch !== b || !txt('tree').includes('Branch ' + (b + 1) + ' · ')) out.push('branch ' + (b + 1) + ' not shown'); }
        nextTree(); if (X.branch !== -1 || ctlValue('tree', ctlOf('tree', 'seed')) !== '4') out.push('New tree did not bring the next tree');
        for (const [v] of ctlOf('tree', 'view').options) { showView('tree', v); for (const [r] of ctlOf('tree', 'run').options) sceneCtl('tree', 'run', r); }
        for (const c of ['default', 'stand', 'up', 'crown']) if (!GL.sets.tree.cam[c]) out.push('no tree view ' + c);
        // Stem: both sources and every method, the authors' shares, the pair favour, rebuilt again
        pickTab('stem');
        for (const [s] of ctlOf('stem', 'src').options) for (const [m] of ctlOf('stem', 'method').options) {
          sceneCtl('stem', 'src', s); sceneCtl('stem', 'method', m);
          if (stemInfo().rows.some(r => r[1] === '–') || stemInfo().ex.length !== 3) out.push('no shares or examples for ' + s + ', ' + m);
        }
        sceneCtl('stem', 'src', 'test'); sceneCtl('stem', 'method', 'all');
        const share = m => stemInfo().rows.find(r => r[3] === m)[1];
        if (share('indep') !== '10 % intact' || share('coupled') !== '43 % intact' || share('exact') !== '20 % intact') out.push('the authors\\' shares are not shown: ' + stemInfo().rows.map(r => r[1]));
        for (const w of [1, 8, 20, 30]) { setW(w); if (X.w !== w || !stemLive() || !txt('stem').includes('matching pairs ' + w + ' × as likely')) out.push('the pair favour ' + w + ' not shown live'); }
        setW(8);
        const R = api('stem').results(1, 8, X.sseed);
        if (!(R.indep.share < R.exact.share && R.exact.share < R.coupled.share)) out.push('the live example does not go the poster\\'s way (letter by letter < exact < coupled)');
        const s0 = X.sseed; rebuildAgain(); if (X.sseed === s0) out.push('Rebuild again kept its seed');
        for (const [v] of ctlOf('stem', 'view').options) showView('stem', v);
        // Scenes: every scene's every control; the shared state round trip
        for (const [k] of SCENES) { openScene(k); for (const c of ctlsOf(k)) for (const [v] of c.options) setCtl(k, c.key, v); }
        const st = JSON.stringify(collabState()); collabApply(JSON.parse(st));
        if (JSON.stringify(collabState()) !== st) out.push('apply(state()) changed the state');
        // the headset's panels, every tab
        XR.on = true;
        for (const [k] of TABS) { pickTab(k); for (const P of XR.panels) { P.last = ''; P.t = -1e9; panelTick(P, performance.now() + 1e6); } }
        XR.on = false;
        // ready to pick: the family tree grown, and the rebuilt fields
        sceneCtl('tree', 'seed', '1'); sceneCtl('tree', 'speed', '1'); showView('tree', 'tree'); selectBranch(-1);
        orbit.cur = view('tree', 'default'); orbit.to = null; Object.assign(XS, exploreTargets());
        return out;
      })()`);
      // picks with the pointer, once the sets have drawn the tree: a branch, then a field of rebuilt stems
      const f0 = window.__frames; await until(() => window.__frames >= f0 + 3, 30000);
      // (the first point on a grid over the scene, beside the side panel, that picks a thing of that kind)
      const pickOn = kind => peek(`(() => { applyCamera(orbit.cur); GL.camera.updateMatrixWorld(); GL.world.updateMatrixWorld(true);
        for (let y = 0.15; y < 0.9; y += 0.03) for (let x = 0.3; x < 0.95; x += 0.03) { const p = pickAt(innerWidth * x, innerHeight * y); if (p && p.${kind} !== undefined) return p; }
        return null; })()`);
      const pb = pickOn('branch');
      if (!pb || pb.branch === undefined) out.push('no branch picked on the family tree (' + JSON.stringify(pb) + ')');
      else { peek(`(pickText(${JSON.stringify(pb)}), choosePick(${JSON.stringify(pb)}))`); if (peek('X.branch') !== pb.branch) out.push('a branch clicked was not picked'); }
      peek(`(selectBranch(-1), showView('stem', 'rebuild'), sceneCtl('stem', 'method', 'all'), orbit.cur = view('stem', viewCam('stem')), orbit.to = null, Object.assign(XS, exploreTargets()))`);
      const f1 = window.__frames; await until(() => window.__frames >= f1 + 3, 30000);
      const pf = pickOn('field');
      if (!pf || !pf.field) out.push('no field picked among the rebuilt stems (' + JSON.stringify(pf) + ')');
      else { peek(`(pickText(${JSON.stringify(pf)}), choosePick(${JSON.stringify(pf)}))`); if (peek('stemMethod()') !== pf.field) out.push('a field clicked did not light its method'); }
      peek(`(sceneCtl('stem', 'method', 'all'), sceneCtl('stem', 'src', 'test'), pickTab('rule'))`);
      return out;
    });
    if (bad.length) errors.push(...bad.map(b => 'mutation: ' + b));
  });
  if (key === 'mutation') await step('mutation: its links open explore mode on what they say', async () => {
    // (a page of its own: a link differing only in its hash would not load the story again)
    const lp = await browser.newPage({ viewport: { width: 1280, height: 760 } });
    lp.on('pageerror', e => errors.push('mutation link: ' + (e.stack || e.message)));
    lp.on('console', m => { if (m.type() === 'error' && !/404|Failed to load resource/.test(m.text())) errors.push('mutation link: ' + m.text()); });
    const LINKS = [
      ['tab=letters&mix=G', "X.tab === 'letters' && X.scene === 'letters' && viewIs('letters', 'qubits') && letMix() === 'G' && txt('letters').includes('G is ')"],
      ['tab=rule&model=even&start=C&time=0.8', "X.tab === 'rule' && ruleView() === 'path' && M.MODELS[ruleModel()].key === 'even' && LET[letterOf('start')] === 'C' && X.time === 0.8 && txt('rule').includes('after 0.80')"],
      ['tab=tree&seed=3&speed=2&branch=5', "X.tab === 'tree' && X.scene === 'tree' && treeSeed() === 3 && ctlValue('tree', ctlOf('tree', 'speed')) === '2' && X.branch === 4 && txt('tree').includes('Branch 5 · ')"],
      ['tab=stem&src=live&w=20', "X.tab === 'stem' && X.scene === 'stem' && stemLive() && X.w === 20 && txt('stem').includes('matching pairs 20 × as likely')"],
      ['scene=tree&view=up', "X.tab === 'scenes' && X.scene === 'tree' && orbit.cur[1] === view('tree', 'up')[1] && orbit.cur[2] === view('tree', 'up')[2]"],
    ];
    try {
      for (const [h, ok] of LINKS) {
        await lp.goto('about:blank');
        await lp.goto(base + 'index.html#mutation&explore&' + h);
        await lp.waitForFunction(() => typeof HOST !== 'undefined' && HOST.curKey === 'mutation' && HOST.cur && HOST.cur.peek('APP.mode') === 'explore', null, { timeout: 30000 });
        const shown = await lp.evaluate(ok => HOST.cur.peek(`(() => { const txt = k => document.getElementById('pane-' + k).textContent; return ${ok}; })()`), ok);
        if (!shown) errors.push(`mutation: the link #mutation&explore&${h} does not show what it says (${await lp.evaluate(() => JSON.stringify(HOST.cur.collab.state()))})`);
      }
    } finally { await lp.close(); }
  });
  if (key === 'topo') await step('topo: every explore tool, on the page and in the headset', async () => {
    const bad = await page.evaluate(async () => {
      const sleep = ms => new Promise(r => setTimeout(r, ms)), peek = src => HOST.cur.peek(src);
      const until = async (f, ms) => { for (let n = 0; n < ms / 50 && !f(); n++) await sleep(50); return f(); };
      // (the cells' own bars are inflated a frame or two after load)
      if (!await until(() => peek('TDATA.localReady'), 30000)) return ['the cells\' own bars were never unpacked'];
      const out = peek(`(() => {
        const out = [], txt = k => document.getElementById('pane-' + k).textContent;
        // the value of a row of a pane, read from the page (a sign as the panes print it: − or +)
        const dd = (k, name) => { const t = [...document.querySelectorAll('#pane-' + k + ' dt')].find(d => d.textContent === name), v = t && t.nextElementSibling.firstChild;
          return v ? parseFloat(v.textContent.replace('−', '-')) : NaN; };
        // Patch: the poster's four snapshots give its counts; every view and what is lit
        pickTab('patch'); if (X.scene !== 'tower') out.push('the Patch tab did not bring up the patch');
        for (const s of FACTS.snaps) {
          setR(s.r);
          if (X.r !== Math.round(s.r * 100) / 100 || dd('patch', 'Pieces') !== s.pieces || dd('patch', 'Loops') !== s.loops) out.push('at ' + s.r + ' µm the pane shows ' + dd('patch', 'Pieces') + ' pieces and ' + dd('patch', 'Loops') + ' loops, not ' + s.pieces + ' and ' + s.loops);
        }
        for (const r of [1.5, 60]) { setR(r); if (X.r !== r) out.push('the radius ' + r + ' not set'); }
        for (const [v] of ctlOf('tower', 'view').options) { showView('tower', v); if (towerView() !== v) out.push('the patch\\'s view ' + v + ' not shown'); }
        for (const [v] of ctlOf('tower', 'lit').options) sceneCtl('tower', 'lit', v);
        // Cohort: both kinds of curve and every view, every slide picked; the held-out test as the poster's
        pickTab('cohort'); if (X.scene !== 'cohort') out.push('the Cohort tab did not bring up the cohort');
        for (const [d] of ctlOf('cohort', 'dim').options) for (const [v] of COHORT_VIEWS()) {
          sceneCtl('cohort', 'dim', d); showView('cohort', v);
          if (cohortDim() !== +d || cohortView() !== v) out.push('the cohort\\'s ' + v + ' of dimension ' + d + ' not shown');
        }
        sceneCtl('cohort', 'dim', '1');
        const P = TOPO_DATA.poster, cf = P.confusion, N = TOPO_DATA.labels.length;
        if (!txt('cohort').includes((cf[0] + cf[3]) + ' of ' + N + ' right') || !txt('cohort').includes(cf[0] + ' of ' + (cf[0] + cf[1]) + ' right') || !txt('cohort').includes(cf[3] + ' of ' + (cf[2] + cf[3]) + ' right') || !txt('cohort').includes(P.accuracy.toFixed(3)))
          out.push('the Cohort pane does not show the poster\\'s held-out test ' + cf + ', ' + P.accuracy);
        for (let i = 0; i < N; i++) { selectSlide(i); if (X.slide !== i || !txt('cohort').includes('Slide ' + (i + 1) + ' · ')) { out.push('slide ' + (i + 1) + ' not shown'); break; } }
        stepSlide(1); if (X.slide !== 0) out.push('Next after the last slide did not go round to the first');
        selectSlide(-1);
        // Scales: a window of radii of your own, read from the pane, is the sum of the stored shares; the poster's windows
        pickTab('scales'); if (X.scene !== 'cohort' || cohortView() !== 'scales') out.push('the Scales tab did not bring up the column of radii');
        for (const [d] of ctlOf('cohort', 'dim').options) {
          sceneCtl('cohort', 'dim', d);
          for (const [a, b] of [[5, 15], [0, 5], [15, 100.5]]) {
            setFrom(a); setTo(b);
            const want = TDATA.share(+d, a, b > 100 ? Infinity : b);
            if (X.from !== a || X.to !== b || Math.abs(dd('scales', 'Adds') - want) > 0.006) out.push('the window ' + a + '-' + b + ' µm of dimension ' + d + ' reads ' + dd('scales', 'Adds') + ', not ' + want.toFixed(3));
          }
        }
        sceneCtl('cohort', 'dim', '1'); setFrom(5); setTo(15);
        for (const [a, b, s] of P.windows) if (Math.abs(TDATA.share(1, a, b) - s) > 0.005 || !txt('scales').includes(f2s(s))) out.push('the poster\\'s window ' + a + '-' + b + ' µm (' + s + ') is not shown');
        if (Math.abs(TOPO_DATA.h1.shares.gap - P.gap) > 0.005 || dd('scales', 'The gap') !== +P.gap.toFixed(2)) out.push('the gap ' + dd('scales', 'The gap') + ' is not the poster\\'s ' + P.gap);
        // Cells: every way to show the map, both radii, a cell picked and its network's radius; cell v's score as the data's
        pickTab('cells'); if (X.scene !== 'map') out.push('the Cells tab did not bring up the map');
        for (const [d] of ctlOf('map', 'delta').options) for (const [s] of ctlOf('map', 'show').options) {
          sceneCtl('map', 'delta', d); showView('map', s);
          if (mapDelta() !== +d || mapShow() !== s) out.push('the map\\'s ' + s + ' at ' + d + ' µm not shown');
          if (s === 'split') { const z = TOPO_DATA.slide['comp' + d].sizes; if (!txt('cells').includes(fmt(z[1]) + ' cirrhosis-like and ' + fmt(z[0]) + ' healthy-like')) out.push('the groups at ' + d + ' µm are not ' + z); }
        }
        sceneCtl('map', 'delta', '50'); showView('map', 'cell');
        selectCell(-1); if (!txt('cells').includes('Cell v') || dd('cells', 'Score') !== +TOPO_DATA.slide.e.logOdds.toFixed(2)) out.push('cell v\\'s score reads ' + dd('cells', 'Score') + ', not the data\\'s ' + TOPO_DATA.slide.e.logOdds);
        selectCell(1233); setMR(4.8);
        const lo = TDATA.slide.lo50[1233];
        if (X.cell !== 1233 || X.mr !== 4.8 || !txt('cells').includes('Cell 1,234') || (Number.isFinite(lo) ? Math.abs(dd('cells', 'Score') - lo) > 0.006 : !txt('cells').includes('none'))) out.push('cell 1,234 at 4.8 µm not shown (' + txt('cells').slice(0, 120) + ')');
        if (cellsInfo().rows.some(r => r[1] === '…' || r[1] === 'unpacking…')) out.push('cell 1,234\\'s own bars are not shown');
        // Scenes: every scene's every control; the shared state round trip
        for (const [k] of SCENES) { openScene(k); for (const c of ctlsOf(k)) for (const [v] of c.options) setCtl(k, c.key, v); }
        const st = JSON.stringify(collabState()); collabApply(JSON.parse(st));
        if (JSON.stringify(collabState()) !== st) out.push('apply(state()) changed the state');
        // the headset's panels, every tab
        XR.on = true;
        for (const [k] of TABS) { pickTab(k); for (const P of XR.panels) { P.last = ''; P.t = -1e9; panelTick(P, performance.now() + 1e6); } }
        XR.on = false;
        // ready to pick: the slides in the space of their scores
        selectCell(-1); selectSlide(-1); pickTab('cohort'); showView('cohort', 'space');
        orbit.cur = view('cohort', viewCam('cohort')); orbit.to = null; Object.assign(XS, exploreTargets());
        return out;
      })()`);
      // picks with the pointer, once the sets have drawn: a slide of the cohort, then a cell of the new slide
      const f0 = window.__frames; await until(() => window.__frames >= f0 + 3, 30000);
      // (the first point on a grid over the scene, beside the side panel, that picks a thing of that kind)
      const pickOn = kind => peek(`(() => { applyCamera(orbit.cur); GL.camera.updateMatrixWorld(); GL.world.updateMatrixWorld(true);
        for (let y = 0.15; y < 0.9; y += 0.03) for (let x = 0.3; x < 0.95; x += 0.03) { const p = pickAt(innerWidth * x, innerHeight * y); if (p && p.${kind} !== undefined) return p; }
        return null; })()`);
      const ps = pickOn('slide');
      if (!ps) out.push('no slide picked in the space of scores');
      else { peek(`(pickText(${JSON.stringify(ps)}), choosePick(${JSON.stringify(ps)}))`); if (peek('X.slide') !== ps.slide) out.push('a slide clicked was not picked'); }
      peek(`(selectSlide(-1), pickTab('cells'), showView('map', 'map'), orbit.cur = view('map', viewCam('map')), orbit.to = null, Object.assign(XS, exploreTargets()))`);
      const f1 = window.__frames; await until(() => window.__frames >= f1 + 3, 30000);
      const pc = pickOn('cell');
      if (!pc) out.push('no cell picked on the map');
      else { peek(`(pickText(${JSON.stringify(pc)}), choosePick(${JSON.stringify(pc)}))`); if (peek('X.cell') !== (pc.cell === peek("api('map').e") ? -1 : pc.cell)) out.push('a cell clicked was not picked'); }
      peek(`(selectCell(-1), sceneCtl('map', 'delta', '50'), pickTab('patch'))`);
      return out;
    });
    if (bad.length) errors.push(...bad.map(b => 'topo: ' + b));
  });
  if (key === 'topo') await step('topo: its links open explore mode on what they say', async () => {
    // (a page of its own: a link differing only in its hash would not load the story again)
    const lp = await browser.newPage({ viewport: { width: 1280, height: 760 } });
    lp.on('pageerror', e => errors.push('topo link: ' + (e.stack || e.message)));
    lp.on('console', m => { if (m.type() === 'error' && !/404|Failed to load resource/.test(m.text())) errors.push('topo link: ' + m.text()); });
    // (dd: a row's value read from a pane, as the mutation story's txt reads its text)
    const LINKS = [
      ['tab=patch&r=13.5&tower=on', "X.tab === 'patch' && X.scene === 'tower' && X.r === 13.5 && towerView() === 'tower' && txt('patch').includes('13.50 µm') && dd('patch', 'Pieces') === api('tower').counts(13.5).pieces"],
      ['tab=cohort&dim=1&view=space&slide=17', "X.tab === 'cohort' && X.scene === 'cohort' && cohortView() === 'space' && cohortDim() === 1 && X.slide === 16 && txt('cohort').includes('Slide 17 · ')"],
      ['tab=scales&dim=1&from=5&to=15', "X.tab === 'scales' && cohortView() === 'scales' && cohortDim() === 1 && X.from === 5 && X.to === 15 && Math.abs(dd('scales', 'Adds') - TDATA.share(1, 5, 15)) < 0.006"],
      ['tab=cells&cell=1234&r=4.8&delta=50', "X.tab === 'cells' && X.scene === 'map' && mapShow() === 'cell' && mapDelta() === 50 && X.cell === 1233 && X.mr === 4.8 && txt('cells').includes('Cell 1,234')"],
      ['scene=slide&mode=points', "X.tab === 'scenes' && X.scene === 'slide' && ctlValue('slide', ctlOf('slide', 'look')) === 'points'"],
      ['scene=body&liver=slice', "X.tab === 'scenes' && X.scene === 'body' && ctlValue('body', ctlOf('body', 'liver')) === 'slice'"],
      ['scene=tower&view=up', "X.tab === 'scenes' && X.scene === 'tower' && orbit.cur[1] === view('tower', 'up')[1] && orbit.cur[2] === view('tower', 'up')[2]"],
    ];
    try {
      for (const [h, ok] of LINKS) {
        await lp.goto('about:blank');
        await lp.goto(base + 'index.html#topo&explore&' + h);
        await lp.waitForFunction(() => typeof HOST !== 'undefined' && HOST.curKey === 'topo' && HOST.cur && HOST.cur.peek('APP.mode') === 'explore', null, { timeout: 30000 });
        const shown = await lp.evaluate(ok => HOST.cur.peek(`(() => { const txt = k => document.getElementById('pane-' + k).textContent;
          const dd = (k, name) => { const t = [...document.querySelectorAll('#pane-' + k + ' dt')].find(d => d.textContent === name), v = t && t.nextElementSibling.firstChild;
            return v ? parseFloat(v.textContent.replace('−', '-')) : NaN; };
          return ${ok}; })()`), ok);
        if (!shown) errors.push(`topo: the link #topo&explore&${h} does not show what it says (${await lp.evaluate(() => JSON.stringify(HOST.cur.collab.state()))})`);
      }
    } finally { await lp.close(); }
  });
  if (key === 'soil') await step('soil: every explore tool, on the page and in the headset', async () => {
    const bad = await page.evaluate(async () => {
      const sleep = ms => new Promise(r => setTimeout(r, ms)), peek = src => HOST.cur.peek(src);
      const until = async (f, ms) => { for (let n = 0; n < ms / 50 && !f(); n++) await sleep(50); return f(); };
      const out = peek(`(() => {
        const out = [], txt = k => document.getElementById('pane-' + k).textContent, f1 = v => num(v, 1);
        // Field: every date with every measure, both wheats and every regime, every view; each group of plots picked
        pickTab('field'); if (X.scene !== 'field') out.push('the Field tab did not bring up the field');
        for (const [d] of DATE_OPTS()) for (const s of SHOWS) {
          sceneCtl('field', 'date', d); pickShow(s);
          if (fieldDate() !== +d || fieldShow() !== s || !txt('field').includes(MEASURE[s][0] + ' · Day ' + FACTS.days[+d])) out.push('the field on day ' + FACTS.days[+d] + ' with ' + s + ' not shown');
        }
        for (const c of ['line', 'fert']) for (const [v] of ctlOf('field', c).options) sceneCtl('field', c, v);
        for (const [v] of ctlOf('field', 'view').options) { showView('field', v); if (!viewIs('field', v)) out.push('the field\\'s view ' + v + ' not shown'); }
        for (let g = 0; g < 6; g++) { selectPlot(g); if (X.plot !== g || !txt('field').includes(LINE_NAME[Math.floor(g / 3)] + ', ' + FERT_NAME[g % 3].toLowerCase())) out.push('the group of plots ' + g + ' not picked'); }
        selectPlot(-1); showView('field', 'default');
        // the data's numbers in the pane: nitrate on day 24 in fertilised soil (BNI · control); day 70's chlorophyll read
        // off the slides; the jars' N2O peaks
        sceneCtl('field', 'date', '2'); pickShow('no3');
        if (!txt('field').includes(f1(SD.meta('no3', 0, 1, 2).mean) + ' · ' + f1(SD.meta('no3', 1, 1, 2).mean))) out.push('nitrate on day 24 is not the data\\'s ' + f1(SD.meta('no3', 0, 1, 2).mean) + ' · ' + f1(SD.meta('no3', 1, 1, 2).mean));
        sceneCtl('field', 'date', '4'); pickShow('chl');
        if (!txt('field').includes(f1(SD.chl70(0, 0).v) + ' · ' + f1(SD.chl70(0, 1).v)) || !txt('field').includes('read off the slides')) out.push('day 70\\'s chlorophyll is not the slides\\' reading');
        sceneCtl('field', 'date', '0'); pickShow('n2o');
        if (!viewIs('field', 'jars') || !txt('field').includes('ppm') || !txt('field').includes('unit not given')) out.push('N2O did not bring the jars and both measurements');
        sceneCtl('field', 'date', '4'); pickShow('chl'); showView('field', 'default');
        // Nitrogen: every switch of the sketch, said to be a sketch
        pickTab('nitrogen'); if (X.scene !== 'soil') out.push('the Nitrogen tab did not bring up the soil block');
        for (const c of ctlsOf('soil')) for (const [v] of c.options) { sceneCtl('soil', c.key, v); if (ctlv('soil', c.key) !== v) out.push('the sketch\\'s ' + c.key + ' ' + v + ' not set'); }
        if (!txt('nitrogen').includes('A sketch, not data')) out.push('the Nitrogen pane does not say it is a sketch');
        // Microbes: the cloud by phylum and the nitrifiers, their shares; a kind by its number
        pickTab('microbes'); if (X.scene !== 'net' || netView() !== 'cloud') out.push('the Microbes tab did not bring up the cloud');
        for (const v of ['guild', 'phylum']) sceneCtl('net', 'colour', v);
        for (const k of D.guilds.keys) if (!txt('microbes').includes(D.guilds[k].name)) out.push('the guild ' + k + ' is not in the Microbes pane');
        const k215 = kindOfRank(215); selectKind(k215);
        if (X.kind !== k215 || !txt('microbes').includes('Kind 215')) out.push('kind 215 not picked');
        selectKind(-1);
        // Network: every big module, the threshold's ends and its counts, the shuffle, the split three ways
        pickTab('network'); if (X.scene !== 'net' || netView() !== 'net') out.push('the Network tab did not bring up the network');
        for (const m of BIG) { selectModule(m); if (X.mod !== m || !txt('network').includes('Module ' + (m + 1) + ' · ' + fmt(D.net.mods[m].n) + ' kinds')) out.push('module ' + (m + 1) + ' not shown'); }
        stepModule(1); stepModule(-1); selectModule(-1);
        for (const r of [0.6, 0.7, 0.8]) {
          setRho(r); const want = (D.net.thresholds.find(x => Math.abs(x.rho - r) < 1e-9) || {}).links;
          if (X.rho !== r || SD.net.cut(r) !== want || !txt('network').includes(fmt(want))) out.push('at ρ ' + r + ' the network has ' + SD.net.cut(r) + ' links, the data ' + want);
        }
        setRho(0.6);
        setShuffle(true); if (!X.shuf || !txt('network').includes(fmt(D.net.null.links) + ' (shuffled)')) out.push('the shuffle does not leave the data\\'s ' + D.net.null.links + ' links'); setShuffle(false);
        for (const [by] of SPLIT_OPTS) { setSplit(by); if (splitNow() !== by) out.push('the split ' + by + ' not shown'); }
        setSplit('line');
        const sp = D.net.splits;
        if (!txt('network').includes(fmt(sp.line[0].links)) || !txt('network').includes(fmt(sp.line[1].links)) || !txt('network').includes(fmt(sp.lineDiff))) out.push('the split by wheat line does not show the data\\'s networks');
        setSplit('off');
        // Scenes: every scene's every control; the shared state round trip
        for (const [k] of SCENES) { openScene(k); for (const c of ctlsOf(k)) for (const [v] of c.options) setCtl(k, c.key, v); }
        const st = JSON.stringify(collabState()); collabApply(JSON.parse(st));
        if (JSON.stringify(collabState()) !== st) out.push('apply(state()) changed the state');
        // the headset's panels, every tab
        XR.on = true;
        for (const [k] of TABS) { pickTab(k); for (const P of XR.panels) { P.last = ''; P.t = -1e9; panelTick(P, performance.now() + 1e6); } }
        XR.on = false;
        // ready to pick: the field from above
        pickTab('field'); showView('field', 'plots'); orbit.cur = view('field', viewCam('field')); orbit.to = null; Object.assign(XS, exploreTargets());
        return out;
      })()`);
      // picks with the pointer, once the sets have drawn: a plot of the field, then a kind of the network
      const f0 = window.__frames; await until(() => window.__frames >= f0 + 3, 30000);
      // (the first point on a grid over the scene, beside the side panel, that picks a thing of that kind)
      const pickOn = kind => peek(`(() => { applyCamera(orbit.cur); GL.camera.updateMatrixWorld(); GL.world.updateMatrixWorld(true);
        for (let y = 0.15; y < 0.9; y += 0.03) for (let x = 0.3; x < 0.95; x += 0.03) { const p = pickAt(innerWidth * x, innerHeight * y); if (p && p.${kind} !== undefined) return p; }
        return null; })()`);
      const pp = pickOn('plot');
      if (!pp) out.push('no plot picked on the field');
      else { peek(`(pickText(${JSON.stringify(pp)}), choosePick(${JSON.stringify(pp)}))`); const o = peek(`SD.ofPlot(${pp.plot})`); if (peek('X.plot') !== o.line * 3 + o.fert) out.push('a plot clicked did not pick its group'); }
      peek(`(selectPlot(-1), pickTab('network'), showView('net', 'net'), orbit.cur = view('net', viewCam('net')), orbit.to = null, Object.assign(XS, exploreTargets()))`);
      const f1 = window.__frames; await until(() => window.__frames >= f1 + 3, 30000);
      const pk = pickOn('kind');
      if (!pk) out.push('no kind picked in the network');
      else { peek(`(pickText(${JSON.stringify(pk)}), choosePick(${JSON.stringify(pk)}))`); if (peek('X.kind') !== pk.kind) out.push('a kind clicked was not picked'); }
      peek(`(selectKind(-1), pickTab('field'))`);
      return out;
    });
    if (bad.length) errors.push(...bad.map(b => 'soil: ' + b));
  });
  if (key === 'soil') await step('soil: its links open explore mode on what they say', async () => {
    // (a page of its own: a link differing only in its hash would not load the story again)
    const lp = await browser.newPage({ viewport: { width: 1280, height: 760 } });
    lp.on('pageerror', e => errors.push('soil link: ' + (e.stack || e.message)));
    lp.on('console', m => { if (m.type() === 'error' && !/404|Failed to load resource/.test(m.text())) errors.push('soil link: ' + m.text()); });
    const LINKS = [
      ['tab=field&date=4&show=chl', "X.tab === 'field' && X.scene === 'field' && fieldDate() === 4 && fieldShow() === 'chl' && txt('field').includes('Chlorophyll · Day ' + FACTS.days[4])"],
      ['tab=field&plot=1', "X.tab === 'field' && X.plot === 1 && txt('field').includes(LINE_NAME[0] + ', ' + FERT_NAME[1].toLowerCase())"],
      ['tab=nitrogen&wheat=bni&dcd=on', "X.tab === 'nitrogen' && X.scene === 'soil' && ctlv('soil', 'wheat') === 'bni' && ctlv('soil', 'dcd') === 'on'"],
      ['tab=microbes&colour=guild&kind=215', "X.tab === 'microbes' && X.scene === 'net' && ctlv('net', 'colour') === 'guild' && X.kind === kindOfRank(215) && txt('microbes').includes('Kind 215')"],
      ['tab=network&mod=3&rho=0.7', "X.tab === 'network' && X.mod === 2 && X.rho === 0.7 && txt('network').includes('Module 3 · ')"],
      ['tab=network&split=line', "X.tab === 'network' && netView() === 'split' && ctlv('net', 'by') === 'line' && txt('network').includes(fmt(D.net.splits.lineDiff))"],
      ['tab=network&shuffle', "X.tab === 'network' && X.shuf === 1 && txt('network').includes('(shuffled)')"],
      ['scene=web', "X.tab === 'scenes' && X.scene === 'web'"],
    ];
    try {
      for (const [h, ok] of LINKS) {
        await lp.goto('about:blank');
        await lp.goto(base + 'index.html#soil&explore&' + h);
        await lp.waitForFunction(() => typeof HOST !== 'undefined' && HOST.curKey === 'soil' && HOST.cur && HOST.cur.peek('APP.mode') === 'explore', null, { timeout: 60000 });
        const shown = await lp.evaluate(ok => HOST.cur.peek(`(() => { const txt = k => document.getElementById('pane-' + k).textContent; return ${ok}; })()`), ok);
        if (!shown) errors.push(`soil: the link #soil&explore&${h} does not show what it says (${await lp.evaluate(() => JSON.stringify(HOST.cur.collab.state()))})`);
      }
    } finally { await lp.close(); }
  });
  if (key === 'cdk5') await step('cdk5: its data, and its links open explore mode on what they say', async () => {
    // (the numbers the story shows, against CDATA; then a page of its own per link: a link differing only in its hash
    // would not load the story again)
    const nums = await page.evaluate(() => HOST.cur.peek(`(() => { const C = CDATA; return [C.n, C.e, C.deg(C.cdk5), C.scene('ntrk2').links.reduce((a, l) => a + l.pairs.length / 2, 0), C.scene('disease').links.reduce((a, l) => a + l.pairs.length / 2, 0), C.clouds.length, typeof GL.sets.net.api === 'function', typeof GL.sets.core.api === 'function']; })()`));
    if (JSON.stringify(nums) !== JSON.stringify([16376, 309355, 205, 83, 1283, 14, true, true])) errors.push('cdk5: its data or sets: ' + JSON.stringify(nums));
    const lp = await browser.newPage({ viewport: { width: 1280, height: 760 } });
    lp.on('pageerror', e => errors.push('cdk5 link: ' + (e.stack || e.message)));
    lp.on('console', m => { if (m.type() === 'error' && !/404|Failed to load resource/.test(m.text())) errors.push('cdk5 link: ' + m.text()); });
    const LINKS = [
      ['scene=disease', "X.scene === 'disease'"],
      ['scene=ntrk2&links=off', "X.scene === 'ntrk2' && JSON.stringify(HOST.cur.collab.state()).includes('\"links\":\"off\"')"],
      ['tab=proteins&q=CDK5R1', "X.prot === CDATA.r1"],
      ['tab=diseases&term=lissencephaly', "X.term >= 0 && CDATA.terms[X.term].name === 'lissencephaly'"],
      ['path=alzheimer', "X.path === 1"],
    ];
    try {
      for (const [h, ok] of LINKS) {
        await lp.goto('about:blank');
        await lp.goto(base + 'index.html#cdk5&explore&' + h);
        await lp.waitForFunction(() => typeof HOST !== 'undefined' && HOST.curKey === 'cdk5' && HOST.cur && HOST.cur.peek('APP.mode') === 'explore', null, { timeout: 60000 });
        const shown = await lp.evaluate(ok => HOST.cur.peek(ok), ok);
        if (!shown) errors.push(`cdk5: the link #cdk5&explore&${h} does not show what it says (${await lp.evaluate(() => JSON.stringify(HOST.cur.collab.state()))})`);
      }
    } finally { await lp.close(); }
  });
  if (key === 'pass') await step('pass: both languages and their switch, every explore tool, on the page and in the headset', () => page.evaluate(async () => {
    const sleep = ms => new Promise(r => setTimeout(r, ms)), peek = src => HOST.cur.peek(src), out = [];
    const panels = () => peek(`(() => { XR.on = true; for (const P of XR.panels) { P.last = ''; P.t = -1e9; panelTick(P, performance.now() + 1e6); } XR.on = false; return XR.main.regions.map(r => r.id); })()`);
    // every string of the story in both languages
    out.push(...peek(`Object.entries(STR).filter(([k, v]) => !Array.isArray(v) || v.length !== 2 || !v[0] || !v[1]).map(([k]) => 'the string ' + k + ' lacks a language')`));
    // the switch on the story panel (page and headset), and its words everywhere
    peek('(APP.enterStory(narrT(20)), APP.playing = false)'); await sleep(200);
    for (const l of ['de', 'en']) {
      const b = document.querySelector(`#story button[data-lang="${l}"]`);
      if (!b) { out.push('no language switch on the story panel'); break; }
      b.click(); await sleep(100);
      const h1 = document.querySelector('#story h1').textContent, ch = document.querySelector('#track .name').textContent;
      if (peek('LANG') !== l || h1 !== (l === 'de' ? 'Weitersagen!' : 'Pass it on')) out.push(`the switch did not show ${l} (${h1})`);
      if (ch !== peek('CH[1].name') || localStorage.getItem('passLang') !== l) out.push(`the timeline or the remembered language did not follow ${l}`);
      if (!panels().includes('lang:' + (l === 'de' ? 'en' : 'de'))) out.push('no language switch on the headset panel');
    }
    // explore mode: every tool, in both languages, on the page and the headset's panels
    for (const l of ['de', 'en']) out.push(...peek(`(() => {
      const out = [];
      setLang('${l}');
      APP.enterExplore();
      if (!document.querySelector('#explore button[data-lang="${l}"][aria-pressed="true"]')) out.push('no language switch above the explore tabs');
      pickTab('fish');
      for (const k of [1, 2, 3, 7, 12]) { setFishK(k); if (fishK() !== k) out.push('neighbours ' + k + ' not set'); }
      setFishN(600); setFishN(100); setFishN(300);
      setShark(true); GL.sets.fish.steer([0, 1.6, -4]); if (!GL.sets.fish.sharkOn()) out.push('being the shark brought no shark'); setShark(false);
      for (const c of ctlsOf('fish')) for (const [v] of c.options) setCtl('fish', c.key, v);
      setCtl('fish', 'view', 'default'); setFishK(7);
      pickTab('outbreak');
      for (const c of QUICK_START) { setStart(c); if (X.out.start !== c) out.push('start ' + c + ' not set'); }
      setStart('VIE');
      for (const [k, v] of [['inc', 1], ['inc', 21], ['inf', 2], ['inf', 30], ['spread', 'low'], ['spread', 'high'], ['cut', 90], ['cut', 0], ['inc', 5], ['inf', 7], ['spread', 'medium']]) setOut(k, v);
      X.out.click = 'look'; selectCity('SYD'); setDay(20); playOut(true); playOut(false);
      if (api('globe').arrivalDay(outIndex('SYD')) === null) out.push('the outbreak from Vienna never reached Sydney');
      searchList('out', '${l === 'de' ? 'Wien' : 'Vienna'}');
      if (!document.querySelector('[data-res="out"] [data-v="VIE"]')) out.push('the airport search did not find Vienna');
      pickTab('cell');
      for (const s of QUICK_PROT) selectProtein(s);
      for (const m of ['none'].concat(MOVE_KEYS())) { setMove(m); if (ctlVal('cell', 'move') !== m) out.push('move ' + m + ' not set'); }
      searchList('cell', 'CFTR');
      for (const [k] of SCENES) { openScene(k); for (const c of ctlsOf(k)) for (const [v] of c.options) setCtl(k, c.key, v); }
      // picks with a ray: an airport, a protein
      for (const k of ['globe', 'cell']) { openScene(k, false); orbit.cur = view(k, 'default'); orbit.to = null; applyCamera(orbit.cur); GL.camera.updateMatrixWorld(); GL.world.updateMatrixWorld(true);
        let p = null; for (let y = 0.3; y < 0.7 && !p; y += 0.05) p = pickAt(innerWidth * 0.62, innerHeight * y);
        if (!p) out.push('no pick on the ' + k); else { pickText(p); choosePick(p); } }
      const st = JSON.stringify(collabState()); collabApply(JSON.parse(st));
      if (JSON.stringify(collabState()) !== st) out.push('apply(state()) changed the state');
      if ('lang' in collabState() || /"(de|en)"/.test(st)) out.push('the language is in the shared state');
      // the school's place at a station (sea): taken to the centimetre within reach (2 m up or down, 6 m to the side),
      // a bad one ignored, and the same state back when applied again
      for (const [v, want] of [[[0.5, -0.25, 1.2], '[0.5,-0.25,1.2]'], [[1, 2], '[0.5,-0.25,1.2]'], [[0, 'x', 0], '[0.5,-0.25,1.2]'], [[0.004, 5, -8], '[0,2,-6]'], [[0, 0, 0], '[0,0,0]']]) {
        collabApply(Object.assign(JSON.parse(st), { sea: v }));
        const s2 = JSON.stringify(collabState()); collabApply(JSON.parse(s2));
        if (JSON.stringify(collabState().sea) !== want || JSON.stringify(collabState()) !== s2) out.push('the sea ' + JSON.stringify(v) + ' gave ' + JSON.stringify(collabState().sea));
      }
      XR.on = true;
      for (const [k] of TABS) { pickTab(k); for (const P of XR.panels) { P.last = ''; P.t = -1e9; panelTick(P, performance.now() + 1e6); } }
      XR.on = false;
      selectProtein(-1); selectCity(''); setMove('none'); pickTab('fish');
      return out.map(o => '${l}: ' + o);
    })()`));
    await sleep(300);
    if (out.length) throw new Error(out.join('; '));
  }));
  await page.click('#btnOther');
} });
// Each story builds in steps (its LOAD queue, HOST.progress): the reports rise from 0 to the total, the page shows its
// bar and the step under the loading line and hides them once the story is built, no task of the load runs longer than
// LOAD_LIMIT (generous: the machine is slow and SwiftShader compiles each shader in software, one at a time; a quiet
// run's longest was about 0.5 s, a loaded one's 2.9 s), and the shared-room hooks see the scene only once all of it is
// built. A story picked while another builds stops that one's steps and keeps the headset's controllers and place
const LOAD_LIMIT = 4000;
// (a story that takes longer here, in software drawing, and not in a headset: soil3d's longest step was 15 to 16 ms on q3x,
// headset-runs part 156; the owner, 26 December 2026)
const LOAD_SLOW = { soil3d: 6000 };
code(async () => { for (const key of [...STORY_KEYS, ...EXTRA]) if (inGroup(key)) await step(`${key}: loads in steps, the page's bar shows and goes`, async () => {
  const built = k => page.waitForFunction(k => HOST.curKey === k && HOST.cur && HOST.cur.collab.scene(), k, { timeout: 60000 });
  if (await page.evaluate(k => HOST.curKey === k, key)) { const o = key === 'flock' ? 'robots' : 'flock'; await page.evaluate(o => HOST.start(o), o); await built(o); }
  const bad = await page.evaluate(async ([k, limit]) => {
    const out = [], rep = [], seen = { bar: false, step: false, early: false }, tasks = [], el = id => document.getElementById(id);
    const po = new PerformanceObserver(l => { for (const e of l.getEntries()) tasks.push(Math.round(e.duration)); });
    try { po.observe({ entryTypes: ['longtask'] }); } catch (e) { /* no long tasks reported here */ }
    const p = HOST.progress, t0 = performance.now();
    HOST.progress = (d, n, l) => {
      p(d, n, l);
      rep.push([d, n]);
      if (getComputedStyle(el('ldBar')).visibility === 'visible' && !el('loading').classList.contains('gone')) seen.bar = true;
      if (el('ldStep').textContent) seen.step = true;
      if (d < n && HOST.curKey === k && HOST.cur && HOST.cur.collab.scene()) seen.early = true;
    };
    try {
      HOST.start(k);
      while (!(HOST.curKey === k && HOST.cur && HOST.cur.collab.scene()) && performance.now() - t0 < 60000) await new Promise(r => setTimeout(r, 30));
      await new Promise(r => setTimeout(r, 900));   // (the loading screen goes 120 ms after the first frame)
    } finally { HOST.progress = p; po.disconnect(); }
    const n = rep.length ? rep[0][1] : 0, ms = HOST.cur.peek('LOAD.ms').map(x => x[1]);
    if (rep.length < 5 || rep[0][0] !== 0) out.push(`${rep.length} progress reports, the first ${JSON.stringify(rep[0])}`);
    if (rep.some((r, i) => r[1] !== n || (i && r[0] < rep[i - 1][0]))) out.push('the reports do not rise steadily to one total: ' + JSON.stringify(rep));
    if (rep.length && rep[rep.length - 1][0] !== n) out.push(`the last report is ${JSON.stringify(rep[rep.length - 1])}, not the total`);
    if (rep.length !== ms.length + 1) out.push(`${rep.length} reports for ${ms.length} steps`);
    if (!seen.bar || !seen.step) out.push(`the page's bar ${seen.bar ? 'showed' : 'never showed'}, its step ${seen.step ? 'showed' : 'never showed'}`);
    if (!el('loading').classList.contains('gone')) out.push('the loading screen did not go');
    if (seen.early) out.push('the shared-room hooks saw the scene before it was all built');
    if (Math.max(0, ...tasks) > limit || Math.max(...ms) > limit) out.push(`a task of ${Math.max(0, ...tasks)} ms (steps up to ${Math.max(...ms)} ms) while it loaded`);
    return out;
  }, [key, LOAD_SLOW[key] || LOAD_LIMIT]);
  if (bad.length) errors.push(...bad.map(b => `${key} load: ${b}`));
}); });
group('switch while loading', () => step('a story picked while another builds: its steps stop, the headset\'s controllers and place stay', async () => {
  const bad = await page.evaluate(async () => {
    const out = [], sleep = ms => new Promise(r => setTimeout(r, ms)), keep = [HOST.inputs, HOST.xrPose], mark = { mark: 1 }, src = { src: 1 };
    try {
      HOST.start('nmd');
      for (let n = 0; n < 600 && !(HOST.curKey === 'nmd' && HOST.cur && HOST.cur.peek('LOAD.i') >= 2); n++) await sleep(10);
      const half = HOST.cur;
      if (!half || HOST.curKey !== 'nmd' || half.collab.scene()) { out.push('could not catch the muscle story half built'); return out; }
      HOST.inputs = [src]; HOST.xrPose = mark;   // (the story before's, as a headset session would have left them)
      HOST.start('flock');
      for (let n = 0; n < 600 && !(HOST.curKey === 'flock' && HOST.cur && HOST.cur.collab.scene()); n++) await sleep(25);
      const i = half.peek('LOAD.i');
      await sleep(300);
      if (!half.peek('LOAD.gone') || half.peek('LOAD.i') !== i || half.peek('LOAD.done')) out.push('the half-built story went on building');
      if (HOST.inputs[0] !== src || HOST.xrPose !== mark) out.push('a half-built story took the controllers or the place with it');
    } finally { [HOST.inputs, HOST.xrPose] = keep; }
    return out;
  });
  if (bad.length) errors.push(...bad.map(b => 'switch while loading: ' + b));
}));
// The headset's loading scene with a pretend headset (its frames driven by the test, the renderer's drawing recorded): a
// story that takes a while to build shows a card with its name and a bar 1.2 m in front of you and a little below your
// eyes (nothing at the wrist: the watch went in v103), from 0.4 s on, drawn in a scene of its own (never in the story's, its listeners
// the shell's); it fades out over the story's first frames; in AR the room still shows through (the clear colour stays
// see-through). (23 December 2026) And while a story says its load must hold frames up (HOST.progress's fourth value) the
// card stands still in the room, whatever the head does, its line going on; then it eases after the head again
block('headset', async () => {
  // the main page parked meanwhile (the Stories screen, its story paused and its frame loop stopped): a story left
  // running there shares the GPU process with this page and slowed its frames so much that the card's fade timed out
  // (with --only the main page is still the start page, no story on it since v219)
  await page.evaluate(() => { HOST.openPicker(); if (HOST.cur) HOST.cur.peek('GL.renderer.setAnimationLoop(null)'); });
  const hp = await browser.newPage({ viewport: { width: 640, height: 400 } });
  hp.on('pageerror', e => errors.push('loading scene: ' + (e.stack || e.message)));
  hp.on('console', m => { if (m.type() === 'error' && !/404|Failed to load resource/.test(m.text())) errors.push('loading scene: ' + m.text()); });
  await step('headset: the loading scene in front of you, gone as the story starts (VR and AR)', async () => {
    await hp.goto(base + 'index.html#flock');
    await hp.waitForFunction(() => typeof HOST !== 'undefined' && HOST.curKey === 'flock' && HOST.cur && HOST.cur.collab.scene(), null, { timeout: 60000 });
    for (const [mode, key] of [['immersive-vr', 'lbi'], ['immersive-ar', 'lbi']]) {
      const bad = await hp.evaluate(async ([mode, key]) => {
        const out = [], sleep = ms => new Promise(r => setTimeout(r, ms)), L = HOST.loading, r = HOST.renderer, xr = r.xr;
        const keep = { render: r.render, sal: xr.setAnimationLoop, ref: xr.getReferenceSpace, mode: HOST.mode }, drawn = [];
        let cb = null;
        r.render = s => { drawn.push(s); };
        xr.setAnimationLoop = f => { cb = f; };   // (the loop three would run on the session's frames)
        xr.getReferenceSpace = () => ({});
        xr.isPresenting = true; HOST.mode = mode;
        r.setClearColor(0x000000, mode === 'immersive-ar' ? 0 : 1);   // (as the story before left it)
        // (the head at its seat, window.__xrSeat: 1.6 m up, off the origin and turned; the grip held in the head's frame)
        const S = window.__xrSeat, grip = new THREE.Matrix4().fromArray(S.m(new THREE.Matrix4().makeTranslation(-0.2, 1.1, -0.3).elements));
        const frame = { session: { inputSources: [{ handedness: 'left', gripSpace: { grip: 1 } }] },
          getViewerPose: () => ({ transform: { position: S.p({ x: 0, y: 1.6, z: 0 }), orientation: S.q({ x: 0, y: 0, z: 0, w: 1 }) } }),
          getPose: s => (s && s.grip ? { transform: { matrix: grip.elements }, emulatedPosition: false } : null) };
        const near = (a, b, what) => { if (!a || a.some((v, i) => Math.abs(v - b[i]) > 0.01)) out.push(`${what} at ${JSON.stringify(a && a.map(v => +v.toFixed(3)))}, not ${JSON.stringify(b)}`); };
        const t0 = performance.now();
        let early = false, shown = null, alpha = 1, inStory = 0;
        try {
          HOST.start(key);
          while (performance.now() - t0 < 60000 && !(HOST.curKey === key && HOST.cur && HOST.cur.collab.scene())) {
            if (cb) cb(performance.now(), frame);
            const S = L.state();
            if (S.on && S.since < 350 && S.card) early = true;
            if (S.on && S.since > 700 && S.card && !shown) { shown = S; alpha = r.getClearAlpha(); }
            await sleep(25);
          }
          if (early) out.push('the loading scene showed before 0.4 s');
          if (!shown) out.push('no card while the story built');
          else {
            const at = S.p({ x: 0, y: 1.45, z: -1.2 });   // (1.2 m ahead of the head, a little below the eyes)
            near(shown.cardAt, [at.x, at.y, at.z], 'the card');
            if (!drawn.includes(L.parts().scene)) out.push('the loading scene was not drawn');
            if (alpha !== (mode === 'immersive-ar' ? 0 : 1)) out.push(`the clear colour's alpha was ${alpha} while it loaded`);
            HOST.cur.peek('GL.scene').traverse(o => { if (o === L.parts().card) inStory++; });
            if (inStory) out.push('the loading scene is in the story\'s scene');
            if (HOST_REC.some(([t]) => t === L.parts().card || t === L.parts().card.material || t === L.parts().card.material.map)) out.push('a listener of the loading scene is the story\'s');
            // the story's first frames: the card fades out over them, drawn after them
            if (!L.state().fade) out.push('the card did not fade over the story\'s first frames');
            const d0 = drawn.length;
            for (let i = 0; i < 60 && L.state().fade; i++) { cb(performance.now(), frame); await sleep(25); }
            if (L.state().fade || L.state().card) out.push('the card did not go once the story started');
            if (!drawn.slice(d0).includes(L.parts().scene) || !drawn.slice(d0).includes(HOST.cur.peek('GL.scene'))) out.push('the story and the fading card were not both drawn');
            // (three.js stage 1, TJ: no frame of the loading scene or the story needed the shell's mend, settle, on either copy)
            if (HOST.xrSettled !== 0) out.push(`HOST.xrSettled is ${HOST.xrSettled} after the story's frames, not 0 (a frame left the renderer drawing elsewhere than the headset)`);
          }
        } finally { r.render = keep.render; xr.setAnimationLoop = keep.sal; xr.getReferenceSpace = keep.ref; xr.isPresenting = false; HOST.mode = keep.mode; }
        return out;
      }, [mode, key]);
      if (bad.length) errors.push(...bad.map(b => `loading scene (${mode}): ${b}`));
      await hp.evaluate(() => HOST.start('flock'));
      await hp.waitForFunction(() => HOST.curKey === 'flock' && HOST.cur && HOST.cur.collab.scene(), null, { timeout: 60000 });
    }
  });
  await step('headset: the loading card stands still in the room while the story says so', async () => {
    const bad = await hp.evaluate(async () => {
      const out = [], L = HOST.loading, r = HOST.renderer, xr = r.xr, keep = { render: r.render, ref: xr.getReferenceSpace, pres: xr.isPresenting }, S = window.__xrSeat;
      let x = 0;
      const frame = { session: { inputSources: [] }, getViewerPose: () => ({ transform: { position: S.p({ x, y: 1.6, z: 0 }), orientation: S.q({ x: 0, y: 0, z: 0, w: 1 }) } }), getPose: () => null };
      const run = async (loop, ms) => { for (const t = performance.now(); performance.now() - t < ms;) { loop(performance.now(), frame); await new Promise(q => setTimeout(q, 20)); } return L.state(); };
      const far = (a, b) => (a && b ? Math.hypot(...a.map((v, i) => v - b[i])) : NaN);
      r.render = () => {}; xr.getReferenceSpace = () => ({}); xr.isPresenting = true;
      try {
        const loop = L.start(true);
        L.progress(1, 10, 'one'); const a = await run(loop, 700);
        L.progress(2, 10, 'two', true); x = 0.5; const b = await run(loop, 500);
        L.progress(3, 10, 'three'); const c = await run(loop, 1500);
        if (!a.card || a.still) out.push(`before: ${JSON.stringify(a)}`);
        if (!b.still || b.label !== 'two' || !(far(a.cardAt, b.cardAt) < 1e-6)) out.push(`told to stand still, the head half a metre to the side: the card moved ${far(a.cardAt, b.cardAt)} m, ${JSON.stringify(b)}`);
        if (c.still || !(far(a.cardAt, c.cardAt) > 0.4)) out.push(`let go: the card came ${far(a.cardAt, c.cardAt)} m of 0.5, ${JSON.stringify(c)}`);
        L.progress(4, 10, 'four', true); L.start(true); if (L.state().still) out.push('the next load began standing still');
      } finally { r.render = keep.render; xr.getReferenceSpace = keep.ref; xr.isPresenting = keep.pres; }
      return out;
    });
    if (bad.length) errors.push(...bad.map(b => `loading card standing still: ${b}`));
  });
  await hp.close();
  await page.evaluate(() => { if (HOST.cur) { HOST.cur.peek('GL.renderer.setAnimationLoop(frame)'); HOST.closePicker(); } });
});
// Enter VR from the start page (HOST.bare, v219) with a pretend Quest (FPS_FAKE, three.js r128's own WebXR path) that
// announces its controllers by an inputsourceschange a moment after the session starts, as Quest Browser does, long
// before anything makes its controllers: the trigger still reaches what is pointed at (v220: in v219 three.js had mapped
// none, so nothing was pressed). v268: what opens is the shell's own Stories screen, HOST.home (home.js, 'bare': no story
// loaded); where home.js cannot be used, the first story (v270). The pretend controller is aimed at a
// card from the seat (window.__xrSeat), never from the origin:
//  (a) it is the home, bare: no story, its cards drawn (two first draws a frame at most), placed at your head, the menu's
//      overlay in its scene, the controllers announced late known, the trigger heard;
//  (b2) the trigger down on one card and up on another: nothing starts;
//  (b) the trigger down and up on the first card (airports): its story in the same session, at the home's place, the
//      controllers kept, the home let go (no listeners, no cards);
//  (c) the session ended on the home: the start page with no story, as fresh (SHOTS=<dir>: both pictures);
//  (h) a card pressed there, the session ended while its story loads, and that load failing: the start page too;
//  (g2) a card whose story does not load: the session and the cards stay, the reason on their header;
//  (d) home.js missing: the first story in the same session, at its start, playing, with no Stories button (v270);
//  (d2) home.js of another release (api 0, api 1): the first story too;
//  (k) a usable home.js whose enterBare returns false or throws: the session ends, 'Could not start VR', the start page;
//  (e) home.js missing: no story's file but the first story's asked for (before v270 the landing's came first);
//  (f) home.js and every story missing: the session ends and the start page says why (v220);
//  (j) home.js missing, the session ended while the first story still loads: the start page with no story;
//  (i) #landing on a page, a key this app does not know (the landing package, removed in v292): the start page, no story,
//      nothing started or asked for, and no such card in developer mode
// (the pretend headset of these two blocks: FPS_FAKE, its controllers announced 30 ms late, a frame every 15 ms, and the
// helpers that aim a controller at the home's card k from the seat, point it at nothing and press its trigger)
export async function homeContext() {
  const ctx = await browser.newContext({ viewport: { width: 640, height: 400 }, serviceWorkers: 'block' });
  await ctx.addInitScript(FPS_FAKE);
  await ctx.addInitScript(() => {
    const xr = navigator.xr, ask = xr.requestSession;
    xr.requestSession = async (m, init) => {
      const s = await ask.call(xr, m, init), srcs = s.inputSources;
      s.inputSources = [];
      setTimeout(() => { s.inputSources = srcs; const e = new Event('inputsourceschange'); e.added = srcs; e.removed = []; e.session = s; s.dispatchEvent(e); }, 30);
      return s;
    };
    setInterval(() => { const F = window.__fp; if (F.session && !F.session.ended) try { F.step(1); } catch (e) { /* the test's */ } }, 15);
    // a controller (0 the right, 1 the left) beside the head, aimed at the middle of the home's card k (0: the header), as
    // a pose in the head's frame (FPS_FAKE's getPose puts targetRaySpace through the seat): the inverse of the seat's
    window.__aimM = (k, idx) => {
      const S = window.__xrSeat, m = HOST.home.parts().land[k].mesh;
      m.updateMatrixWorld(true);
      const hp = new THREE.Vector3().setFromMatrixPosition(m.matrixWorld).applyMatrix4(new THREE.Matrix4().fromArray(Array.from(S.M)).invert());
      hp.y -= S.H;
      const o = new THREE.Vector3(idx ? -0.2 : 0.2, -0.35, -0.3), L = new THREE.Matrix4().lookAt(o, hp, new THREE.Vector3(0, 1, 0));
      L.setPosition(o);
      return new Float32Array(L.elements);
    };
    window.__aim = (k, idx) => { window.__fp.session.inputSources[idx || 0].targetRaySpace.matrix = window.__aimM(k, idx || 0); };
    // pointing straight down beside the head: at nothing
    window.__away = idx => { window.__fp.session.inputSources[idx || 0].targetRaySpace.matrix = new Float32Array([1, 0, 0, 0, 0, 0, -1, 0, 0, 1, 0, 0, idx ? -0.2 : 0.2, -0.35, -0.3, 1]); };
    // the trigger, as the session sends it (three.js passes it to its controller group)
    window.__ev = (t, idx) => { const s = window.__fp.session, e = new Event(t); e.inputSource = s.inputSources[idx || 0]; e.frame = window.__fp.frame(); s.dispatchEvent(e); };
    // the most first card draws in one frame, and the home's frame by which every card was drawn
    window.__hw = { maxN: 0, allAt: 0 };
    window.__fp.onFrame = () => {
      const H = typeof HOST !== 'undefined' && HOST.home;   // (HOST is the page's const, not a property of window)
      if (!H || H.mode !== 'bare') return;
      const S = H.state(), W = window.__hw;
      W.maxN = Math.max(W.maxN, S.landN);
      if (!W.allAt && S.cards && S.drawn === S.cards) W.allAt = S.frames;
    };
  });
  return ctx;
}
