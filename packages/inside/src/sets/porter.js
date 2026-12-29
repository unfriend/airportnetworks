// Files read beside the picture: one Worker of ours fetches, unpacks and reads them and decodes their pictures, and hands all of it over without a copy. On the page's own thread the unpacking of a file of 7 MB is one step of
// 40 ms that nobody can cut, and sixteen pictures decoded at once keep every core of a headset from the picture's own threads (measured on a Quest 3: 5 to 7 frames late, the longest 50 ms; here none). A file of helpers, not a set.
//   P = PORTER.of(name)          for a wing (sets/wings.js, gives): what it asks for in its own name.  Without a name (the trunk's own): PORTER.read, .fetch, .bitmap
//   P.read(url, say, pics)       a model file (tools/forms/models.mjs, 'FUT1'), at once: { ready, error, head, base, ab, pics }, ready once it is there; say: what to call it where it cannot be read ('the liver's cut'); pics: true, its pictures too
//   P.fetch(url)                 as the page's own fetch, for a giver's program that reads its files itself; what was packed comes unpacked;   P.bitmap(blob, how)   as createImageBitmap.  Every wing has the two under those names (src/wings.mjs, GIVES)
//   PORTER.pace(n)               how many files are unpacked, and how many pictures decoded, at a time: 1 while nobody waits for them, 2 while the view is on its way there, 0: all of them (a page; the hand waits). Fetched are four at a time, or all: that
//                                costs no frame, and so one slow file holds no other back
//   PORTER.first(name)           this wing's come before all others, and beside those already in hand
//   PORTER.drop(name)            this wing was put away: what it still waits for is not read any more, what is on its way is broken off, and pictures that come all the same are closed
//   PORTER.wake()                the Worker begun now, a step of its own (3 ms and more of a headset), ahead of the first file;   PORTER.end()   the story goes
// The Worker ends when it has had nothing to do for four seconds (its room is given back at once then) and begins again with the next file. Where there is none, or it fails or falls silent, the page does the same by itself
const PORTER = (() => {
  // (both its text goes into the Worker, and the wings' twins: it names nothing outside itself) turns: work(a job) => what it gives; .pace, .first, .drop as above. A job: { url, open: 1 (read), 2 (its pictures too) } or { pic, how }, who
  function turns() {
    let first = ''; const hand = new Set(), off = () => new Error('put away');
    const lane = () => { const L = { most: 1e9, wait: [], on: [],
      pick() { const i = L.wait.findIndex(q => q.m.who === first); return i >= 0 && L.on.filter(q => q.m.who === first).length < L.most ? i : L.wait.length && L.on.length < L.most ? 0 : -1; },
      next() { for (let i; (i = L.pick()) >= 0;) { const q = L.wait.splice(i, 1)[0]; L.on.push(q); q.go(); } },
      async do(m, f) { const q = { m }; await new Promise((go, no) => { q.go = go; q.no = no; if (m.off) { no(off()); return; } L.wait.push(q); L.next(); }); try { return await f(); } finally { L.on.splice(L.on.indexOf(q), 1); L.next(); } } }; return L; }, nets = lane(), files = lane(), pics = lane(), lanes = [nets, files, pics];
    const picture = (m, blob, how) => pics.do(m, async () => { const b = await createImageBitmap(blob, how); if (m.off) { b.close(); throw off(); } return b; });
    async function one(m) {
      if (m.pic) return picture(m, m.pic, m.how);
      const stop = typeof AbortController === 'undefined' ? null : new AbortController(); m.stop = () => { if (stop) stop.abort(); };
      const ask = async () => { if (m.off) throw off(); const r = await fetch(m.url, stop ? { signal: stop.signal } : undefined); if (!r.ok) throw new Error('HTTP ' + r.status); return r.arrayBuffer(); }; let ab = await nets.do(m, () => ask().catch(ask));
      return files.do(m, async () => {
        if (ab.byteLength > 2) { const h = new Uint8Array(ab, 0, 2); if (h[0] === 0x1f && h[1] === 0x8b) ab = await new Response(new Blob([ab]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(); } if (!m.open) return { ab };
        const d = new DataView(ab); if (d.getUint32(0, true) !== 0x31545546) throw new Error('not a model file'); const n = d.getUint32(4, true), head = JSON.parse(new TextDecoder().decode(new Uint8Array(ab, 8, n))), base = Math.ceil((8 + n) / 4) * 4, got = m.got = {};
        if (m.open > 1) await Promise.all(Object.entries(head.images || {}).map(async ([k, [o, len, type]]) => { got[k] = await picture(m, new Blob([new Uint8Array(ab, base + o, len)], { type }), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }); }));
        return { ab, head, base, pics: got };
      });
    }
    const work = async m => { hand.add(m); try { return await one(m); } finally { hand.delete(m); } };
    work.pace = n => { nets.most = n ? 4 : 1e9; files.most = pics.most = n || 1e9; for (const L of lanes) L.next(); }; work.first = who => { first = who; for (const L of lanes) L.next(); };
    work.drop = who => { for (const m of hand) if (m.who === who) { m.off = true; if (m.stop) m.stop(); for (const k in m.got || {}) m.got[k].close(); } for (const L of lanes) { const out = L.wait.filter(q => q.m.who === who); L.wait = L.wait.filter(q => q.m.who !== who); for (const q of out) q.no(off()); } };
    return work;
  }
  let W = null, url = '', id = 0, pace = 0, first = '', lost = 0, quiet = 0, over = 0, watch = 0, gone = false, own = null; const due = new Map(), shut = () => { clearTimeout(over); clearTimeout(watch); watch = 0; if (W) W.terminate(); W = null; if (url) URL.revokeObjectURL(url); url = ''; };
  // (what comes for nobody any more: its pictures are closed at once, a browser clears them up when it thinks of it)
  const away = v => { for (const b of v instanceof ArrayBuffer || !v ? [] : v.close ? [v] : Object.values(v.pics || {})) if (b && b.close) b.close(); }, over4 = () => { clearTimeout(over); if (!due.size && W) over = setTimeout(shut, 4000); };
  const done = (k, v) => { const q = due.get(k); if (!q) { away(v); return; } due.delete(k); q.yes(v); }, failed = (k, e) => { const q = due.get(k); if (q) { due.delete(k); q.no(e); } };
  const here = k => { if (!own) { own = turns(); own.pace(pace); own.first(first); } own(due.get(k).m).then(v => done(k, v), e => failed(k, e)); };
  // (it failed as a whole: what it had in hand is done here; a third time, and it is not asked any more)
  const fail = why => { if (!W) return; shut(); lost++; console.warn(`inside: the files' Worker was lost (${why}); the page reads them itself`); for (const [k, q] of due) if (!q.here) { q.here = true; here(k); } };
  const look = () => { watch = 0; if (!W || !due.size) return; if (++quiet > 3) fail('it went silent'); else watch = setTimeout(look, 5000); };
  function start() {
    const t0 = performance.now(); if (W || gone || lost > 2 || typeof Worker === 'undefined' || typeof Blob === 'undefined' || typeof URL === 'undefined' || !URL.createObjectURL) return !!W;
    try {
      url = URL.createObjectURL(new Blob([`const work = (${turns})(); work.pace(${pace}); work.first(${JSON.stringify(first)}); setInterval(() => postMessage(0), 2000);\nonmessage = e => { const m = e.data; for (const k of ['pace', 'first', 'drop']) if (m[k] !== undefined) { work[k](m[k]); return; } const id = m.id; work(m).then(v => postMessage({ id, v }, v.ab ? [v.ab, ...Object.values(v.pics || {})] : [v]), e => postMessage({ id, no: String(e && e.message || e) })); };`], { type: 'text/javascript' }));
      W = new Worker(url);
    } catch (e) { lost = 9; shut(); return false; }
    W.onerror = e => { if (e && e.preventDefault) e.preventDefault(); fail(e && e.message || 'an error'); }; W.onmessageerror = () => fail('a message it could not read');
    // (what it could not do is tried here once more, but for a file that is not there: an older browser may have less in a Worker than on a page)
    W.onmessage = e => { const t0 = performance.now(), m = e.data; quiet = 0; if (!m) return; const q = due.get(m.id); if (m.no === undefined) done(m.id, m.v); else if (!q) { /* put away */ } else if (/^HTTP/.test(m.no)) failed(m.id, new Error(m.no)); else { q.here = true; here(m.id); } STALLS.did('a file handed over', t0); over4(); };
    STALLS.did('the files\' Worker begun', t0); return true;
  }
  const ask = m => { if (gone) return new Promise(() => {}); const k = m.id = ++id; return new Promise((yes, no) => { const q = { m, yes, no, here: false }; due.set(k, q); if (!start()) { q.here = true; here(k); return; } clearTimeout(over); if (!watch) { quiet = 0; watch = setTimeout(look, 5000); } W.postMessage(m); }); }, whole = u => (typeof document === 'undefined' ? u : new URL(u, document.baseURI).href);
  const of = who => ({
    read(url, say, pics) { const f = { ready: false, error: null, pics: {} }; ask({ who, url: whole(url), open: pics ? 2 : 1 }).then(v => { Object.assign(f, v); f.ready = true; }).catch(e => { f.error = new Error(`${say} could not be read: ${e.message}`); }); return f; },
    async fetch(url, o) { if (o || typeof url !== 'string') return fetch(url, o); let v; try { v = await ask({ who, url: whole(url) }); } catch (e) { const s = /^HTTP (\d+)/.exec(e.message); if (!s) throw e; return { ok: false, status: +s[1] }; } const words = async () => new TextDecoder().decode(v.ab); return { ok: true, status: 200, arrayBuffer: async () => v.ab, blob: async () => new Blob([v.ab]), text: words, json: async () => JSON.parse(await words()) }; },
    bitmap(b, how, ...more) { return b instanceof Blob && !more.length ? ask({ who, pic: b, how: how || {} }) : createImageBitmap(b, how, ...more); },
  }), tell = (k, v) => { if (W) W.postMessage({ [k]: v }); if (own) own[k](v); };
  return Object.assign(of(''), {
    turns, of, wake() { if (start()) over4(); }, pace(n) { if (n !== pace) { pace = n; tell('pace', n); } }, first(who) { if (who !== first) { first = who; tell('first', who); } },
    // (a job of another wing by the same name asked for after this has a number of its own: only what was asked for till now is let go)
    drop(who) { let any = false; for (const [k, q] of due) if (q.m.who === who) { due.delete(k); any = true; } if (any) { tell('drop', who); over4(); } },
    end() { gone = true; due.clear(); if (own) for (const w of ['', ...Object.keys(WING_LIST)]) own.drop(w); shut(); }, get busy() { return due.size; },
  });
})();
