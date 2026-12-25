// The app's files (--static): the relay serves them as a page asks (content tags, packed copies, one byte range), the
// bench overlay's bytes in their place, and the studio's upload page (GET /upload); relay/README.md, "The relay's files".
// Its state is made by makeFilesApi(ctx), called once by relay/server.mjs; nothing runs on import. The three lists
// tools/release.mjs stamps (APP_FILES, APP_DIRS with APP_DEEP, SHELL_FILES) and the fingerprint's copy are at the top
// level, where it and tools/lib/fingerprint.mjs find their text.
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import crypto from 'node:crypto';
import { promisify } from 'node:util';
import { pipeline } from 'node:stream';
import { SCENE_TYPES } from '../scenes.mjs';
import { reply, plain } from '../http.mjs';

// Only the app's own files are served, not the rest of the repository (the authors' data in ikerdata/, tools/, docs/, the
// relay's certificate): these files at the top, and the files directly inside these folders (APP_DIRS; deeper in APP_DEEP:
// examples/<scene>/, packages/<key>/, extras/<key>/ and bench/, at most five folders further). The lists are stamped from
// tools/app-files.mjs by tools/release.mjs (the relay's image holds no tools/, so it cannot read that file as it starts),
// which says why each file and folder is here and which of them sw.js caches. Every folder is only ever read here: no
// endpoint writes to it
const APP_FILES = new Set(['index.html', 'sfx.js', 'occlusion.js', 'shared.js', 'home.js', 'engine.js', 'globe-land.js', 'film-layer.js', 'ik.js', 'bodies.js', 'flight.js', 'chooser.js', 'proteins.html', 'spatial.html', 'lowpoly.js', 'three.min.js', 'three-compat.js', 'peerjs.min.js', 'output.js', 'manifest.webmanifest', 'sw.js', 'three-r128.min.js', 'three-r187.min.js', 'three.LICENSE.txt', 'PEERJS-LICENSE.txt', 'README.txt', 'version.json', 'whatsnew.json', 'LICENSE', 'NOTICE.md', 'logbook.html', 'logbook.js', 'logbook.css', 'headsets.html', 'headsets.js', 'headsets.css', 'architecture.html']);   // (stamped by tools/release.mjs from tools/app-files.mjs, where each file's reason is: edit that, then run it)
const APP_DIRS = new Set(['stories', 'icons', 'p2p', 'room-test', 'examples', 'notes', 'whatsnew', 'basis', 'packages', 'extras', 'fonts', 'bench']), APP_DEEP = new Set(['examples', 'packages', 'extras', 'bench']);   // (stamped by tools/release.mjs from tools/app-files.mjs, where each file's reason is: edit that, then run it)
// the shell's files the watch (--watch, relay/watch.mjs) tells as shell files: the pages reload when one changes
const SHELL_FILES = ['index.html', 'shared.js', 'home.js', 'three.min.js', 'three-r128.min.js', 'three-r187.min.js', 'three-compat.js', 'peerjs.min.js', 'output.js', 'sfx.js', 'occlusion.js', 'engine.js', 'globe-land.js', 'ik.js', 'bodies.js', 'flight.js', 'chooser.js', 'film-layer.js', 'sw.js'];   // (stamped by tools/release.mjs from tools/app-files.mjs, where each file's reason is: edit that, then run it)
// (a copy of tools/lib/fingerprint.mjs, which the relay's image does not hold: node tools/release.mjs --check holds it to that)
function fingerprint(s) {
  let a = 0xdeadbeef, b = 0x41c6ce57;
  for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); }
  a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909);
  b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909);
  return (b >>> 0).toString(16).padStart(8, '0') + (a >>> 0).toString(16).padStart(8, '0');
}
export { SHELL_FILES, fingerprint };

export function makeFilesApi(ctx) {
  const { OPT, R2C, ROOT, REAL, APP_URL, MAX_MSG, overlay } = ctx;
  const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8',
    '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.css': 'text/css; charset=utf-8', '.txt': 'text/plain; charset=utf-8',
    '.md': 'text/markdown; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp',
    '.ico': 'image/x-icon', '.gif': 'image/gif', '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg', '.wav': 'audio/wav', '.mp4': 'video/mp4', '.wasm': 'application/wasm',
    '.woff2': 'font/woff2', '.glb': 'model/gltf-binary', '.pdf': 'application/pdf',
    // the studio's scenes (--scenes): models, their data and textures, sounds (relay/scenes.mjs: R2 stores them so too)
    ...SCENE_TYPES };
  const SQUEEZE = /^(text\/|application\/(json|manifest\+json|wasm)|image\/svg)/;   // worth sending gzipped
  const gzip = promisify(zlib.gzip), brotli = promisify(zlib.brotliCompress);
  // each file's packed copies, one per kind, made once per ETag and kept (keyed by path: bounded by the app's files); one
  // on its way is shared, so many headsets asking for the same changed file at once pack it once
  const GZ = new Map(), BR = new Map();
  function packed(map, file, base, how) {
    let z = map.get(file);
    if (z && z.etag === base) return z;
    z = { etag: base, buf: null, p: null };
    z.p = fs.promises.readFile(file).then(how).then(b => { z.buf = b; return b; }, err => { if (map.get(file) === z) map.delete(file); throw err; });
    z.p.catch(() => {});   // (a failure is the next asker's to see: it packs again)
    map.set(file, z);
    return z;
  }
  const brOf = b => brotli(b, { params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 9, [zlib.constants.BROTLI_PARAM_SIZE_HINT]: b.length } });
  // each file's content tag (v295): the first 16 hex digits of the SHA-256 of its bytes, read once and kept with the stat it
  // was read at (size, times, inode), so a file only touched keeps its tag and a changed one is read again. (Before, the tag
  // was the file's size and time: the test place's every deploy clones afresh, every file got a new time, and every device
  // fetched every file whole after each push.) SHA-256: as fast as SHA-1 where the processor has SHA instructions (about
  // 1 GB/s here), no made collisions (MD5's and SHA-1's can be), and read as the file streams (64 KB at a time, never whole).
  // A file that changed while it was read (its stat moved) is not kept: '' and that one answer is tagged by its size and
  // time, as before. One read on its way is shared (many headsets asking at once read it once). At most MAX_TAGS kept, the
  // least recently asked for going first: the app's files are about 1,300, a scene's files are people's uploads, without end.
  // At most HASH_AT_ONCE files are read for their tags at a time, the rest wait their turn (v295 review: after a start every
  // file is new to the relay, and many headsets asking for many files at once would each open one more file to read it)
  const TAGS = new Map(), MAX_TAGS = 4096, HASH_AT_ONCE = 8, HASH_Q = [];
  let hashN = 0;
  const hashSlot = () => (hashN < HASH_AT_ONCE ? (hashN++, Promise.resolve()) : new Promise(res => HASH_Q.push(res)));
  const hashFree = () => { const next = HASH_Q.shift(); if (next) next(); else hashN--; };
  const sameStat = (a, b) => a.size === b.size && a.mtimeMs === b.mtimeMs && a.ctimeMs === b.ctimeMs && a.ino === b.ino;
  function contentTag(file, st) {
    let t = TAGS.get(file);
    TAGS.delete(file);   // (set again at the end: the Map's order is the order of last asking)
    if (t && sameStat(t.st, st)) { TAGS.set(file, t); return t.p; }
    t = { st: { size: st.size, mtimeMs: st.mtimeMs, ctimeMs: st.ctimeMs, ino: st.ino }, p: null };
    t.p = (async () => {
      await hashSlot();
      try {
        const h = crypto.createHash('sha256');
        for await (const c of fs.createReadStream(file)) h.update(c);
        if (!sameStat(await fs.promises.stat(file), t.st)) throw new Error('changed while read');
        return h.digest('hex').slice(0, 16);
      } finally { hashFree(); }
    })().catch(() => { if (TAGS.get(file) === t) TAGS.delete(file); return ''; });
    TAGS.set(file, t);
    if (TAGS.size > MAX_TAGS) TAGS.delete(TAGS.keys().next().value);
    return t.p;
  }
  // the logbook's page as this relay sends it: a narrower policy than its own meta (which must also serve a copy on another
  // host): connections only to this relay and its R2 bucket's signed links, and never inside another page's frame
  const LOGBOOK_HEAD = { 'Content-Security-Policy': "default-src 'none'; script-src 'self'; style-src 'self'; font-src 'self'; img-src 'self' blob:; connect-src 'self'" +
    (R2C ? ' ' + R2C.protocol + '//' + R2C.host : '') + "; base-uri 'none'; form-action 'none'; frame-ancestors 'none'", 'X-Frame-Options': 'DENY' };
  // the headset overview's page (HO, tools/bench/SPEC.md 41.1): its own script, style and font only, pictures as blob:, connections
  // to this relay alone, never framed, no referrer, never indexed. Served by every relay as the logbook's page is (a relay with
  // no bench answers its reads 404 and the page says so; a copy on another host has only its meta policy, which cannot say
  // frame-ancestors)
  const HEADSETS_HEAD = { 'Content-Security-Policy': "default-src 'none'; script-src 'self'; style-src 'self'; font-src 'self'; img-src 'self' blob:; connect-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'",
    'X-Frame-Options': 'DENY', 'Referrer-Policy': 'no-referrer', 'X-Robots-Tag': 'noindex, nofollow' };
  // the architecture page as this relay sends it: no script at all (the page has none), its one inline style element, its
  // font from fonts/, nothing fetched from elsewhere
  const ARCH_HEAD = { 'Content-Security-Policy': "default-src 'none'; style-src 'self' 'unsafe-inline'; font-src 'self'; img-src 'self' data:; base-uri 'none'; form-action 'none'" };
  const appFile = segs => ((segs.length === 1 && APP_FILES.has(segs[0])) || (segs.length === 2 && APP_DIRS.has(segs[0])) || (segs.length > 2 && segs.length <= 7 && APP_DEEP.has(segs[0])));

  async function serve(req, res, url) {
    if (req.method !== 'GET' && req.method !== 'HEAD') return plain(res, 405, 'Method not allowed', { Allow: 'GET, HEAD' });
    let p;
    try { p = decodeURIComponent(url.pathname); } catch { return plain(res, 400, 'Bad path'); }
    const segs = p.split('/').filter(Boolean);
    // no way out of the folder and nothing hidden: no '..', no dot files (.git), no backslashes, no NUL
    if (p.includes('\0') || p.includes('\\') || segs.some(s => s.startsWith('.'))) return plain(res, 404, 'Not found');
    // the app under s/<n>/ as well: a room's fresh shared space (Quest Browser keeps one shared space per page
    // address, and two headsets had each kept their own copy of the old one; shared.js, SG)
    if (segs[0] === 's' && /^\d{1,4}$/.test(segs[1] || '')) {
      if (segs.length === 2 && !p.endsWith('/')) return plain(res, 301, 'Moved', { Location: url.pathname + '/' + url.search });
      segs.splice(0, 2);
    }
    // (the developer notebook's page, notes/: /notes goes to /notes/, as a folder's address does)
    if (segs.length === 1 && segs[0] === 'notes' && !p.endsWith('/')) return plain(res, 301, 'Moved', { Location: url.pathname + '/' + url.search });
    if (!segs.length || p.endsWith('/')) segs.push('index.html');   // / is the app, a folder its index.html; no listings
    if (!appFile(segs)) return plain(res, 404, 'Not found');
    // (the bench's overlay, tools/bench/SPEC.md 22.2: only with its cookie; else null and the checkout's answer, as ever)
    const OVERLAY = overlay();   // (the bench's, made after this family: null without --bench-overlay)
    if (OVERLAY && segs[0] === 'packages') {
      const o = await OVERLAY.lookup(segs, url, req);
      if (o) return o.status === 404 ? plain(res, 404, 'Not found', OV_HEAD) : sendBuf(req, res, o.buf, o.type, o.fp, OV_HEAD);
    }
    const file = path.join(REAL, ...segs);
    let st;
    try {
      st = await fs.promises.stat(file);
      const real = await fs.promises.realpath(file);   // a link must lead to an app file too, not out of the folder
      if (!st.isFile() || !appFile(path.relative(REAL, real).split(path.sep))) throw new Error('not an app file');
    } catch { return plain(res, 404, 'Not found'); }
    // (the release's version file and what is new in it are never kept: live updates compare the first with what a page
    // runs, and developer mode shows the second; whatsnew/ holds one file for each earlier release)
    // (nor the story packages' index or the extras', which change without a release)
    return sendFile(req, res, file, st, { cache: /^(version\.json|whatsnew\.json|whatsnew\/[^/]+\.json|(packages|extras)\/index\.json)$/.test(segs.join('/')) ? 'no-store' : 'no-cache',
      extra: segs.length === 1 && segs[0] === 'logbook.html' ? LOGBOOK_HEAD : segs.length === 1 && segs[0] === 'architecture.html' ? ARCH_HEAD : segs.length === 1 && segs[0] === 'headsets.html' ? HEADSETS_HEAD : {} });
  }
  // a file as the app's and the scenes' are sent: an ETag from its size and content (contentTag, v295; 304 when it
  // matches), Cache-Control no-cache (asked again each time, so a changed file is never stale), one byte range (the audio
  // element asks for them; If-Range compared with the plain tag),
  // text packed (squeeze: the app's files; a scene's are models, pictures and sounds, already packed): brotli for an asker
  // that takes it once its copy is made (made in the background the first time, gzip meanwhile; v219), else gzip. Each
  // kind has an ETag of its own (-br, -gz); an If-None-Match naming any of the file's is a 304 (the same content). A HEAD
  // packs nothing: it says what is ready
  async function sendFile(req, res, file, st, { cache = 'no-cache', squeeze = true, extra = {}, type = '' } = {}) {
    type = type || (path.basename(file) === 'LICENSE' ? 'text/plain; charset=utf-8' : TYPES[path.extname(file).toLowerCase()]) || 'application/octet-stream';
    const range = /^bytes=(\d*)-(\d*)$/.exec(String(req.headers.range || '').trim());
    // (the packed copies are kept by base too: a new one when the content changes, the same when only the time moved)
    const base = `"${st.size.toString(36)}-${(await contentTag(file, st)) || Math.floor(st.mtimeMs).toString(36)}"`, tag = k => base.slice(0, -1) + '-' + k + '"';
    const useRange = range && (range[1] || range[2]) && (!req.headers['if-range'] || req.headers['if-range'] === base);
    const ae = String(req.headers['accept-encoding'] || ''), head0 = req.method === 'HEAD';
    const can = squeeze && !useRange && SQUEEZE.test(type) && st.size > 1024 && st.size < 32 * MAX_MSG;
    let enc = '';
    if (can && /\bbr\b/.test(ae)) {
      const b = head0 ? BR.get(file) : packed(BR, file, base, brOf);
      if (b && b.etag === base && b.buf) enc = 'br';
    }
    if (can && !enc && /\bgzip\b/.test(ae) && (!head0 || (GZ.get(file) && GZ.get(file).etag === base && GZ.get(file).buf))) enc = 'gzip';
    const etag = enc === 'br' ? tag('br') : enc === 'gzip' ? tag('gz') : base;
    const head = { 'Content-Type': type, 'Cache-Control': cache, ETag: etag, 'Last-Modified': st.mtime.toUTCString(), 'Accept-Ranges': 'bytes', 'X-Content-Type-Options': 'nosniff',
      ...(squeeze && SQUEEZE.test(type) ? { Vary: 'Accept-Encoding' } : {}), ...extra };
    const same = String(req.headers['if-none-match'] || '').split(',').map(t => t.trim().replace(/^W\//, '')).find(t => t === base || t === tag('gz') || t === tag('br'));
    if (same) { res.writeHead(304, { ...head, ETag: same }); return res.end(); }
    const stream = (opts, status, more) => {
      res.writeHead(status, { ...head, ...more });
      if (req.method === 'HEAD') return res.end();
      pipeline(fs.createReadStream(file, opts), res, () => {});   // a download cut short closes the file too
    };
    if (useRange) {   // one range (the audio element asks for them); several ranges get the whole file
      let start = range[1] ? +range[1] : Math.max(0, st.size - +range[2]), end = range[1] && range[2] ? Math.min(+range[2], st.size - 1) : st.size - 1;
      if (start >= st.size || start > end || (!range[1] && +range[2] === 0)) return reply(res, 416, '', type, { 'Content-Range': `bytes */${st.size}` });
      return stream({ start, end }, 206, { 'Content-Range': `bytes ${start}-${end}/${st.size}`, 'Content-Length': end - start + 1 });
    }
    if (enc) {
      const z = enc === 'br' ? BR.get(file) : packed(GZ, file, base, gzip);
      const buf = z.buf || await z.p;
      res.writeHead(200, { ...head, 'Content-Encoding': enc, 'Content-Length': buf.length });
      return res.end(head0 ? undefined : buf);
    }
    stream({}, 200, { 'Content-Length': st.size });
  }

  // bytes as a file is sent (the overlay's, tools/bench/SPEC.md 22.2): an ETag from their fingerprint (304 when it matches),
  // one byte range, text gzipped when the asker takes it, a HEAD with no body
  const OV_HEAD = { 'Cache-Control': 'no-store', Vary: 'Cookie', 'X-Bench-Overlay': '1' };
  async function sendBuf(req, res, buf, type, fp, extra = {}) {
    const range = /^bytes=(\d*)-(\d*)$/.exec(String(req.headers.range || '').trim()), etag = `"ov-${fp}"`, head0 = req.method === 'HEAD';
    const useRange = range && (range[1] || range[2]) && (!req.headers['if-range'] || req.headers['if-range'] === etag);
    const head = { 'Content-Type': type, ETag: etag, 'Accept-Ranges': 'bytes', 'X-Content-Type-Options': 'nosniff', ...extra, ...(SQUEEZE.test(type) ? { Vary: 'Cookie, Accept-Encoding' } : {}) };
    if (String(req.headers['if-none-match'] || '').split(',').some(t => t.trim().replace(/^W\//, '') === etag)) { res.writeHead(304, head); return res.end(); }
    if (useRange) {
      const start = range[1] ? +range[1] : Math.max(0, buf.length - +range[2]), end = range[1] && range[2] ? Math.min(+range[2], buf.length - 1) : buf.length - 1;
      if (start >= buf.length || start > end || (!range[1] && +range[2] === 0)) return reply(res, 416, '', type, { ...extra, 'Content-Range': `bytes */${buf.length}` });
      res.writeHead(206, { ...head, 'Content-Range': `bytes ${start}-${end}/${buf.length}`, 'Content-Length': end - start + 1 });
      return res.end(head0 ? undefined : buf.subarray(start, end + 1));
    }
    if (SQUEEZE.test(type) && buf.length > 1024 && /\bgzip\b/.test(String(req.headers['accept-encoding'] || ''))) {
      const z = await gzip(buf);
      res.writeHead(200, { ...head, ETag: etag.slice(0, -1) + '-gz"', 'Content-Encoding': 'gzip', 'Content-Length': z.length });
      return res.end(head0 ? undefined : z);
    }
    res.writeHead(200, { ...head, 'Content-Length': buf.length });
    res.end(head0 ? undefined : buf);
  }

  // GET /upload: the studio's Upload pane. Sent there without a password (the pane asks for it, as for the API), and never
  // with the request's query (a password may ride in it): the relay's own app when it serves one, else the app's public
  // address with this relay's address (wss:// when the page reached it over HTTPS: its certificate, or behind --proxy the
  // proxy's X-Forwarded-Proto)
  function uploadPage(req, res) {
    if (req.method !== 'GET' && req.method !== 'HEAD') return plain(res, 405, 'Method not allowed', { Allow: 'GET, HEAD' });
    const go = to => { res.writeHead(302, { Location: to, 'Cache-Control': 'no-store', 'Content-Length': 0 }); res.end(); };
    if (ROOT) return go('/#studio&upload');
    const host = String(req.headers.host || '').trim().toLowerCase();
    if (!/^(?:[a-z0-9-]+\.)*[a-z0-9-]+(?::\d{1,5})?$|^\[[0-9a-f:.]+\](?::\d{1,5})?$/.test(host)) return plain(res, 400, 'Bad Host');
    const fwd = OPT.proxy ? String(req.headers['x-forwarded-proto'] || '').split(',').map(s => s.trim()).filter(Boolean) : [];
    const proto = fwd.length ? fwd[Math.max(0, fwd.length - OPT.proxy)].toLowerCase() : '';
    const secure = proto ? proto === 'https' || proto === 'wss' : !!OPT.cert;
    go(APP_URL + '#studio&upload&relay=' + encodeURIComponent((secure ? 'wss://' : 'ws://') + host));
  }
  // (serve: GET and HEAD of the app's files, request() hands it what is not the API's, the peers', the scenes' or the upload
  // page's; sendFile: the scenes' files are sent so too; TYPES and contentTag: the bench's overlay and the scenes read them)
  return { serve, sendFile, uploadPage, TYPES, contentTag };
}
