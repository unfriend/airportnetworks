// Files read beside the picture: one Worker of ours fetches, unpacks and reads them and decodes their pictures, and hands all of it over without a copy. On the page's own thread the unpacking of a file of 7 MB is one step of
// 40 ms that nobody can cut, and sixteen pictures decoded at once keep every core of a headset from the picture's own threads (measured on a Quest 3: 5 to 7 frames late, the longest 50 ms; here none). A file of helpers, not a set.
//   PORTER.read(url, say, pics)   a model file (tools/forms/models.mjs, 'FUT1'), at once: { ready, error, head, base, ab, pics }, ready once it is there; say: what to call it where it cannot be read ('the liver's cut'); pics: true, its pictures too
//   PORTER.fetch(url)             as the page's own fetch, for a giver's program that reads its files itself; what was packed comes unpacked;   PORTER.bitmap(blob, how)   as createImageBitmap.  Every wing has the two under those names (src/wings.mjs, GIVES)
//   PORTER.pace(n)                how many files, and how many pictures, at a time: 1 while nobody waits for them, 2 while the view is on its way there, 0: all of them (a page; the hand waits)
//   PORTER.end()                  the story goes
// The Worker ends when it has had nothing to do for four seconds (its room is given back at once then) and begins again with the next file. Where there is none, or it fails or falls silent, the page does the same by itself
const PORTER = (() => {
  // (both its text goes into the Worker, and the wings' twins: it names nothing outside itself) turns: work(a job) => what it gives; .many = how many of a kind at a time
  function turns() {
    const lane = () => { const L = { most: 1e9, n: 0, wait: [], next() { while (L.n < L.most && L.wait.length) { L.n++; L.wait.shift()(); } }, async do(f) { await new Promise(r => { L.wait.push(r); L.next(); }); try { return await f(); } finally { L.n--; L.next(); } } }; return L; }, files = lane(), pics = lane();
    async function work(m) {
      if (m.pic) return pics.do(() => createImageBitmap(m.pic, m.how));
      return files.do(async () => {
        const ask = async () => { const r = await fetch(m.url); if (!r.ok) throw new Error('HTTP ' + r.status); return r.arrayBuffer(); };
        let ab = await ask().catch(ask); if (ab.byteLength > 2) { const h = new Uint8Array(ab, 0, 2); if (h[0] === 0x1f && h[1] === 0x8b) ab = await new Response(new Blob([ab]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(); } if (!m.open) return { ab };
        const d = new DataView(ab); if (d.getUint32(0, true) !== 0x31545546) throw new Error('not a model file'); const n = d.getUint32(4, true), head = JSON.parse(new TextDecoder().decode(new Uint8Array(ab, 8, n))), base = Math.ceil((8 + n) / 4) * 4, got = {};
        if (m.open > 1) await Promise.all(Object.entries(head.images || {}).map(([k, [o, len, type]]) => pics.do(async () => { got[k] = await createImageBitmap(new Blob([new Uint8Array(ab, base + o, len)], { type }), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }); })));
        return { ab, head, base, pics: got };
      });
    }
    work.pace = n => { for (const L of [files, pics]) { L.most = n || 1e9; L.next(); } }; return work;
  }
  let W = null, url = '', id = 0, pace = 0, lost = 0, quiet = 0, over = 0, watch = 0, gone = false, own = null; const due = new Map();
  const here = m => { if (!own) { own = turns(); own.pace(pace); } return own(m); }, shut = () => { clearTimeout(over); clearTimeout(watch); watch = 0; if (W) W.terminate(); W = null; if (url) URL.revokeObjectURL(url); url = ''; };
  // (it failed as a whole: what it had in hand is done here; a third time, and it is not asked any more)
  const fail = why => { if (!W) return; shut(); lost++; console.warn(`inside: the files' Worker was lost (${why}); the page reads them itself`); for (const [k, q] of [...due]) { due.delete(k); here(q.m).then(q.yes, q.no); } };
  const look = () => { watch = 0; if (!W || !due.size) return; if (++quiet > 3) fail('it went silent'); else watch = setTimeout(look, 5000); };
  function start() {
    if (W || gone || lost > 2 || typeof Worker === 'undefined' || typeof Blob === 'undefined' || typeof URL === 'undefined' || !URL.createObjectURL) return !!W;
    try {
      url = URL.createObjectURL(new Blob([`const work = (${turns})(); work.pace(${pace}); setInterval(() => postMessage(0), 2000);\nonmessage = e => { const m = e.data; if (m.pace !== undefined) { work.pace(m.pace); return; } work(m).then(v => postMessage({ id: m.id, v }, v.ab ? [v.ab, ...Object.values(v.pics || {})] : [v]), e => postMessage({ id: m.id, no: String(e && e.message || e) })); };`], { type: 'text/javascript' }));
      W = new Worker(url);
    } catch (e) { lost = 9; shut(); return false; }
    W.onerror = e => { if (e && e.preventDefault) e.preventDefault(); fail(e && e.message || 'an error'); }; W.onmessageerror = () => fail('a message it could not read');
    // (what it could not do is tried here once more, but for a file that is not there: an older browser may have less in a Worker than on a page)
    W.onmessage = e => { const t0 = performance.now(), m = e.data, q = m && due.get(m.id); quiet = 0; if (!q) return; STALLS.did('a file handed over', t0); due.delete(m.id); if (!due.size) over = setTimeout(shut, 4000); if (m.no === undefined) q.yes(m.v); else if (/^HTTP/.test(m.no)) q.no(new Error(m.no)); else here(q.m).then(q.yes, q.no); };
    return true;
  }
  const ask = m => { if (gone) return new Promise(() => {}); if (!start()) return here(m); clearTimeout(over); m.id = ++id; return new Promise((yes, no) => { due.set(m.id, { m, yes, no }); if (!watch) { quiet = 0; watch = setTimeout(look, 5000); } W.postMessage(m); }); }, whole = u => (typeof document === 'undefined' ? u : new URL(u, document.baseURI).href);
  return {
    turns,
    read(url, say, pics) { const f = { ready: false, error: null, pics: {} }; ask({ url: whole(url), open: pics ? 2 : 1 }).then(v => { Object.assign(f, v); f.ready = true; }).catch(e => { f.error = new Error(`${say} could not be read: ${e.message}`); }); return f; },
    async fetch(url, o) { if (o || typeof url !== 'string') return fetch(url, o); let v; try { v = await ask({ url: whole(url) }); } catch (e) { const s = /^HTTP (\d+)/.exec(e.message); if (!s) throw e; return { ok: false, status: +s[1] }; } const words = async () => new TextDecoder().decode(v.ab); return { ok: true, status: 200, arrayBuffer: async () => v.ab, blob: async () => new Blob([v.ab]), text: words, json: async () => JSON.parse(await words()) }; },
    bitmap(b, how, ...more) { return b instanceof Blob && !more.length ? ask({ pic: b, how: how || {} }) : createImageBitmap(b, how, ...more); },
    pace(n) { if (n === pace) return; pace = n; if (W) W.postMessage({ pace }); if (own) own.pace(pace); },
    end() { gone = true; due.clear(); shut(); }, get busy() { return due.size; },
  };
})();
