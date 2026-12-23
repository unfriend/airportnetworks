// a file's fingerprint (a 64-bit hash of its text, as hex): a copy of tools/lib/fingerprint.mjs, the one source, which
// tools/release.mjs --check holds this copy, sw.js's and relay/api/files.mjs's to, so they agree on what a file is
HOST.fingerprint = function (s) {
  let a = 0xdeadbeef, b = 0x41c6ce57;
  for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); }
  a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909);
  b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909);
  return (b >>> 0).toString(16).padStart(8, '0') + (a >>> 0).toString(16).padStart(8, '0');
};
// A story's file, run as a script, which registers its factory (HOST.register); its fingerprint noted (HOST.fp, compared
// with version.json and the relay's --watch). A story package's usual start (v219) loads its main.js?v=<the package's
// fp> as a script element, so the browser compiles it off the main thread and keeps the compiled code, and the service
// worker answers that address from its cache (sw.js): its fingerprint is the index's for main.js (tools/packages/scan.mjs
// hashes the text as HOST.fingerprint does). A fresh load (a swap, a story updated meanwhile, the relay's --watch) and a
// page that is not a package (the studio) fetch the text past every cache, hash it and run it as inline script, so a
// fresh copy is compared with the one running. Resolves true when a new file ran, false when a fresh fetch brought the
// file already running. A file that does not register (a syntax error while it is being edited) is refused, and the
// factory before it stays.
HOST.fp = {};
HOST.load = function (key, fresh) {
  if (!fresh && this.loaded[key]) return this.loaded[key];
  // (a story package: its folder's main.js, the index's fingerprint of the whole folder in its address, HOST.packages)
  const pk = this.packages.get(key), url = pk ? pk.base + 'main.js?v=' + pk.fp : 'stories/' + key + '.js';
  if (pk && pk.refused) return Promise.reject(new Error(`The ${pk.title} story needs a newer version of the app`));
  const own = pk && !fresh && /^[0-9a-f]{16}$/.test(pk.files['main.js'] || '');
  // (v276: a package whose index entry says engine is put together when it opens, HOST.loadLate; any other as before)
  const p = pk && pk.engine ? this.loadLate(key, pk, url, fresh) : own ? this.loadSrc(key, pk, url) : (async () => {
    let txt;
    try {
      const r = await fetch(fresh ? url + (pk ? '&' : '?') + 'fresh=' + Date.now() : url, { cache: fresh ? 'no-store' : 'default' });
      if (!r.ok) throw new Error(String(r.status));
      txt = await r.text();
    } catch (e) { throw new Error('Could not load the ' + key + ' story'); }
    const fp = this.fingerprint(txt), was = this.factories[key];
    // (a package whose main.js is the same but another of its files changed is run again: its data's addresses changed)
    if (fresh && was && fp === this.fp[key] && (!pk || this.packages.ran(key) === pk.fp)) return false;
    delete this.factories[key];
    let err = '';
    const onErr = ev => { err = (ev.error && ev.error.message) || ev.message || 'an error'; };
    this.quiet = true;
    try { window.addEventListener('error', onErr); } finally { this.quiet = false; }
    const s = document.createElement('script');
    s.textContent = txt + '\n//# sourceURL=' + new URL(url, location.href).href;
    document.body.appendChild(s); s.remove();
    window.removeEventListener('error', onErr);
    if (!this.factories[key]) {
      if (was) this.factories[key] = was;
      throw new Error(`The ${key} story's file did not run (${err || 'it registered no story'})`);
    }
    this.fp[key] = fp;
    if (pk) this.packages.ran(key, pk.fp);
    return true;
  })();
  this.loaded[key] = p;
  p.catch(() => { if (this.loaded[key] === p) delete this.loaded[key]; });   // (asked again next time)
  return p;
};
// (HOST.load's usual path for a package: a script element; its handlers are properties and its error listener the
// shell's, so a story change takes neither. src and fp: HOST.loadLate's, the put-together program's Blob URL and the
// fingerprint of the story's own text)
HOST.loadSrc = function (key, pk, url, src, fp) {
  return new Promise((res, rej) => {
    const was = this.factories[key];
    delete this.factories[key];
    let err = '';
    const s = document.createElement('script'), abs = new URL(url, location.href).href;
    const onErr = ev => { if (!ev.filename || ev.filename === abs || (src && ev.filename === src)) err = (ev.error && ev.error.message) || ev.message || 'an error'; };
    const done = () => { window.removeEventListener('error', onErr); s.onload = s.onerror = null; s.remove(); };
    const q = this.quiet;
    this.quiet = true;
    try { window.addEventListener('error', onErr); } finally { this.quiet = q; }
    s.async = true; s.src = src || url;
    s.onload = () => {
      done();
      if (!this.factories[key]) {
        if (was) this.factories[key] = was;
        rej(Object.assign(new Error(`The ${key} story's file did not run (${err || 'it registered no story'})`), { ran: true }));   // (ran: it came and threw, so loadAside does not run it again)
        return;
      }
      this.fp[key] = fp || pk.files['main.js'];
      this.packages.ran(key, pk.fp);
      res(true);
    };
    s.onerror = () => { done(); if (was && !this.factories[key]) this.factories[key] = was; rej(new Error('Could not load the ' + key + ' story')); };
    document.body.appendChild(s);
  });
};
// (v276) A story put together when it opens (its index entry's engine, story.json's; docs/agents/shell.md, "Stories put
// together when they open"): its main.js is its own code with //#from and //#use lines, fetched as text (at the usual
// path's address, which the service worker answers, or past every cache when fresh); engine.js comes through HOST.mods
// and puts the program together (HOST.engine.assemble), which runs as a script element whose src is a Blob URL, so its
// compile stays off the frame as loadSrc's does. No engine, or one whose api is below the story's, is the refusal of a
// story too new for this app. HOST.fp is the fingerprint of the story's own text, so a live update compares as before.
// (v276 review) The program is only as good as its parts: a story's own text newer than this page's engine.js (the site
// serves a newer shell, HOST.live.behind) waits for the page to take it, unless it is the text already run here; an
// engine.js that did not come (offline, a 404) is said as such and asked for again at the next opening, not as an app
// too old. The fingerprint is computed only for a fresh load (else it is the index's, which hashes the same text), and
// the program goes into the Blob in pieces, so the main thread does no more than it must.
// (23 December 2026, measured on a Quest 3) A browser compiles a script off the main thread only when it comes from an http address: a program
// of 590 KB from a Blob held the page up for 26 to 37 ms, two or three frames of the loading card. A story whose index entry says aside
// (story.json; tools/packages/SPEC.md) has its program kept for the moment among the packages' files, at an address of its own that the service worker
// answers from there (sw.js, as any packages/ address with its version), and runs from it; then the copy goes again. No service worker in charge, no
// room, or no answer: the Blob, as for every other story; a program that ran and threw is not run again. No server has a file of that name
// (check.mjs refuses one). The address is this load's alone (the time and a random part), and only it is taken out: every tab of the site shares the
// cache, and another's program may be on its way through it. What a page closed in the middle left there goes once it is an hour old
HOST.loadAside = async function (key, pk, url, code, fp) {
  const sw = navigator.serviceWorker;
  if (!pk.aside || !sw || !sw.controller || typeof caches === 'undefined') return false;
  const now = Date.now(), at = new URL(`${pk.base}aside.js?v=${pk.fp}&n=${now.toString(36)}-${Math.random().toString(36).slice(2, 12)}`, location.href).href;
  let c = null;
  try {
    c = await caches.open('networks-packages');
    await c.put(at, new Response(code));
    return await this.loadSrc(key, pk, url, at, fp);
  } catch (e) { if (e.ran) throw e; return false; } finally {
    if (c) c.delete(at).then(() => c.keys(at, { ignoreSearch: true })).then(all => Promise.all(all.map(q => {
      const m = /[?&]n=([0-9a-z]+)-/.exec(q.url); return m && now - parseInt(m[1], 36) > 36e5 && c.delete(q);
    }))).catch(() => {});
  }
};
HOST.loadLate = async function (key, pk, url, fresh) {
  let txt;
  try {
    const r = await fetch(fresh ? url + '&fresh=' + Date.now() : url, { cache: fresh ? 'no-store' : 'default' });
    if (!r.ok) throw new Error(String(r.status));
    txt = await r.text();
  } catch (e) { throw new Error('Could not load the ' + key + ' story'); }
  const fp = fresh ? this.fingerprint(txt) : pk.files['main.js'];
  if (fresh && this.factories[key] && fp === this.fp[key] && this.packages.ran(key) === pk.fp) return false;
  const newer = () => new Error(`The ${pk.title} story needs a newer version of the app`);
  if (fp !== this.fp[key] && this.live && this.live.behind && this.live.behind()) throw newer();
  // (7 December 2026) the files of parts engine.js keeps apart that this text names (the globe's land), fetched beside it
  const need = this.mods.away(txt);
  const [E, ...L] = await Promise.all([this.mods.load('engine', true)].concat(need.map(m => this.mods.load(m, true))));
  if ((!E && this.mods.failed('engine')) || need.some((m, i) => !L[i] && this.mods.failed(m))) throw new Error('Could not load the ' + key + ' story');
  if (!E || typeof E.assemble !== 'function' || !(E.api >= pk.engine) || L.some(l => !l)) throw newer();
  this.mods.join();
  let prog;
  try { prog = E.assemble(txt, E.parts, E.kit); } catch (e) { throw new Error(`The ${key} story's file did not run (${e.message})`); }
  const code = new Blob([prog, '\n//# sourceURL=' + new URL(url, location.href).href], { type: 'text/javascript' });
  if (await this.loadAside(key, pk, url, code, fp)) return true;
  const src = URL.createObjectURL(code);
  try { return await this.loadSrc(key, pk, url, src, fp); } finally { URL.revokeObjectURL(src); }
};
