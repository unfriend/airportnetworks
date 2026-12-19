// The studio's scenes (--scenes <dir> or --scenes r2; tools/studio/SPEC.md, "Where scenes come from"): /api/scenes/...,
// /api/prefabs and the scenes' files at /scenes/<name>/<path>, a family of the relay's API (relay/README.md, "The relay's
// files"): the listing, a scene, its layout, uploads, copies, prefabs removed, the change stream and where the scenes are
// kept (a folder or Cloudflare R2). Converting a video is relay/api/video.mjs, made from here. Its state is made by
// makeScenesApi(ctx), called once by relay/server.mjs; nothing runs on import. The pure rules stay in relay/scenes.mjs,
// which the studio's tools import.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import os from 'node:os';
import { spawn } from 'node:child_process';
import { allScenes, sceneDir, sceneFiles, fileOut, summary, layoutAt, readLayout, isLayout, layoutText, validName, inside, kindOf, kindAt,
  uploadPath, newSceneName, MAX_DEPTH, MAX_FILES, MAX_LAYOUT, MAX_SCENES, MAX_PATH, LAYOUT, LISTING, typeOf, listable, scenesOf, MARKER, isRecording, isPainting, isPrefab } from '../scenes.mjs';
import { R2, R2Error } from '../r2.mjs';
import { json, plain, answerEarly, smallBody, sse, makeRouter } from '../http.mjs';
import { makeVideoApi } from './video.mjs';

export function makeScenesApi(ctx) {
  const { auth, OPT, log, tally, scrub, cors, authOk, givenToken, SCENES, SCENES_ON, R2C, SAVE, MAX_UPLOAD, FFMPEG, FF_MAX, VIDEO, APP_ORIGIN, ORIGINS,
    TYPES, contentTag, sendFile, MAX_WATCHERS } = ctx;
  // ---- the studio's scenes (--scenes <dir>; tools/studio/SPEC.md, "Where scenes come from"). Each subfolder is a scene;
  // the listing rules are relay/scenes.mjs's, shared with tools/studio/scan.mjs (a plain folder's index.json and files.json
  // say the same). GET /api/scenes lists them, GET /api/scenes/<name> gives one's files and layout, GET /scenes/<name>/<path>
  // a file, POST /api/scenes/<name>/layout saves its layout.json, GET /api/scenes/watch streams changes. Everything behind
  // the password when there is one, as the API is (the files are the owner's own work, not the app's).
  const SAID = new Set();   // folders whose names cannot be a scene's: said once each
  const sayBad = n => {
    if (SAID.has(n)) return;
    SAID.add(n);
    log(`scenes: left out the folder ${JSON.stringify(n.slice(0, 80))} (${n === 'watch' ? 'watch is the change stream\'s name' :
      'a scene\'s name: up to 64 letters, digits, spaces, _ . or -, not starting with a space, . or -'})`);
  };
  const scenesOut = all => all.map(summary);
  // what R2 answered, as the page is told it (never R2's own body or an address)
  const storeSays = err => `the scenes' storage (R2) ${err.status ? 'answered ' + err.status + (err.code ? ' ' + err.code : '') : 'could not be reached'}`;
  // a route's failure: said in the log, 502 with R2's words or 500 (a socket already answering is cut)
  const failing = res => err => {
    log('scenes: ' + err.message);
    if (!res.headersSent) json(res, err instanceof R2Error ? 502 : 500, { error: err instanceof R2Error ? storeSays(err) : 'internal error' }); else res.destroy();
  };
  // a scene's name in its path, decoded once ('' for a bad escape: no such scene)
  const nameOf = m => { try { return decodeURIComponent(m[1]); } catch { return ''; } };
  const sub = what => new RegExp('^\\/api\\/scenes\\/([^/]+)\\/(' + what + ')$');
  // /api/scenes/... and /api/prefabs (the paths api() hands this family), behind the password: the list GET, a new scene POST,
  // the change stream GET, a video job GET, every change of a scene POST, a scene GET; the prefabs' list GET. Every other
  // method 405 through json() with no Allow, every other path 404 'not found' (the router, relay/http.mjs). Without --scenes
  // every path under /api/scenes 404 whatever the method (/api/prefabs says it after its 405). (upload: this caller may
  // upload, which the password already said; ffmpeg: long sounds made MP3 here; with R2 store, direct (uploads may go
  // straight to the bucket: .../put, .../done) and linkTtl (how long a file's link lives, s))
  const handle = makeRouter([
    ...(!SCENES_ON ? [{ method: '*', path: p => (p === '/api/scenes' || p.startsWith('/api/scenes/') ? [p] : null), run: (req, res) => json(res, 404, { error: 'no scenes here (start the relay with --scenes <folder>)' }) }] : []),
    { method: 'GET', path: '/api/scenes', run: (req, res) => KEPT.all().then(all => json(res, 200, { scenes: scenesOut(all), save: SAVE, upload: SAVE, ffmpeg: !!FFMPEG, ...(VIDEO ? { video: true, videoLimit: OPT['ffmpeg-video-limit'] } : {}), maxUpload: MAX_UPLOAD, prefabs: true, ...KEPT.says() }), failing(res)) },
    { method: 'POST', path: '/api/scenes', run: (req, res) => makeScene(req, res).catch(failing(res)) },
    { method: 'GET', path: '/api/scenes/watch', run: (req, res) => scenesWatch(req, res).catch(failing(res)) },
    { method: 'GET', path: /^\/api\/scenes\/([^/]+)\/jobs\/([A-Za-z0-9]{1,32})$/, run: (req, res, x) => videoJob(res, nameOf(x.m), x.m[2]) },
    { method: 'POST', path: sub('video'), run: (req, res, x) => videoStart(req, res, x.url, nameOf(x.m)).catch(failing(res)) },
    { method: 'POST', path: sub('layout'), run: (req, res, x) => saveLayout(req, res, nameOf(x.m)).catch(failing(res)) },
    { method: 'POST', path: sub('put|done'), run: (req, res, x) => direct(req, res, x.url, nameOf(x.m), x.m[2]).catch(failing(res)) },
    { method: 'POST', path: sub('copy'), run: (req, res, x) => copyFile(req, res, nameOf(x.m)).catch(failing(res)) },
    { method: 'POST', path: sub('remove'), run: (req, res, x) => removeFile(req, res, nameOf(x.m)).catch(failing(res)) },
    { method: 'POST', path: sub('file|sound'), run: (req, res, x) => upload(req, res, x.url, nameOf(x.m), x.m[2] === 'sound').catch(failing(res)) },
    { method: 'GET', path: /^\/api\/scenes\/([^/]+)$/, run: (req, res, x) => {
      const sums = x.url.searchParams.get('sums') === '1', only = x.url.searchParams.getAll('path');
      return sceneOne(res, nameOf(x.m), sums && (only.length ? new Set(only) : true)).catch(failing(res));
    } },
    { method: 'GET', path: '/api/prefabs', run: prefabsList },
  ], { auth });
  // (sums=1: each file also with what says its content exactly, where the store can say it: KEPT.one; with path=<path> once or
  // more, only those files' (the rest are listed as without it). tools/studio/push.mjs asks so for its files of the same size
  // as the relay's, by path and a few at a time, so a folder of scenes reads only those, never a scene of large models whole in
  // one answer: fix round, 7 December 2026)
  async function sceneOne(res, name, sums) {
    const s = await KEPT.one(name, sums);
    if (!s) return json(res, 404, { error: 'no such scene' });
    json(res, 200, { name, files: s.files, layout: s.layout, layoutAt: s.layoutAt, save: SAVE, ...KEPT.says(true) });
  }

  // a scene's file. Its path is decoded once; '..', dot files (.history/), backslashes and NUL are refused, and so is
  // anything whose real path (a link followed) leaves the scene's folder: 404, said in the log by its path (never its query,
  // where a password may ride), at most 20 lines a minute
  const REFUSED = { n: 0, t0: 0 };
  function refusedPath(res, p, why) {
    const now = Date.now();
    if (now - REFUSED.t0 > 60000) { REFUSED.t0 = now; REFUSED.n = 0; }
    if (++REFUSED.n <= 20) log(`scenes: refused ${JSON.stringify(String(p).slice(0, 200))} (${why})`);
    else tally('scene files refused: paths out of their folder');
    plain(res, 404, 'Not found');
  }
  async function sceneFile(req, res, url) {
    if (cors(req, res)) return;   // (a page on another origin: GitHub Pages with &relay=; its preflight needs no password)
    if (!authOk(req, res, givenToken(req, url))) return;
    if (req.method !== 'GET' && req.method !== 'HEAD') return plain(res, 405, 'Method not allowed', { Allow: 'GET, HEAD, OPTIONS' });
    // (the path as sent, not url.pathname: the URL parser resolves '..' and turns '\' into '/', which would hide them)
    const raw = String(req.url).split(/[?#]/)[0];
    let p;
    try { p = decodeURIComponent(raw); } catch { return refusedPath(res, raw, 'a bad escape'); }
    const segs = p.split('/').slice(2);   // ('', 'scenes', then the scene's name and the file's path)
    if (p.includes('\0') || p.includes('\\')) return refusedPath(res, raw, 'a backslash or NUL');
    if (!p.startsWith('/scenes/') || segs.some(x => x === '.' || x === '..')) return refusedPath(res, raw, 'out of its folder');
    if (segs.length < 2 || segs.some(x => !x || x.startsWith('.')) || !validName(segs[0]) || segs.length > MAX_DEPTH + 2) return plain(res, 404, 'Not found');
    return KEPT.send(req, res, segs, raw);
  }
  // a folder's file, sent from the disk
  async function folderSend(req, res, segs, raw) {
    const dir = await sceneDir(SCENES, segs[0]);
    if (!dir) return plain(res, 404, 'Not found');
    const file = path.join(dir, ...segs.slice(1));
    let st, real;
    try { real = await fs.promises.realpath(file); st = await fs.promises.stat(real); } catch { return plain(res, 404, 'Not found'); }
    if (!inside(dir, real)) return refusedPath(res, raw, 'a link out of its folder');
    if (!st.isFile()) return plain(res, 404, 'Not found');
    // (only a model's, picture's, sound's or data's own type, and a recording's JSON: anything else, such as a page or a
    // script kept in originals/, is plain bytes to save, never run on this origin, where the app and its password live; and
    // nothing here runs anyway)
    const rec = isRecording(segs.slice(1).join('/')) || isPainting(segs.slice(1).join('/')) || isPrefab(segs.slice(1).join('/')), k = rec ? 'recording' : kindOf(real);
    const type = rec ? 'application/json' : k === 'other' ? 'application/octet-stream' : TYPES[path.extname(real).toLowerCase()] || 'application/octet-stream';
    return sendFile(req, res, real, st, { squeeze: false, type, extra: { 'Access-Control-Expose-Headers': 'ETag, Content-Range, Accept-Ranges',
      'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'; sandbox", ...(k === 'other' ? { 'Content-Disposition': 'attachment' } : {}) } });
  }

  // POST /api/scenes/<name>/layout: layout.json written whole (a temporary file renamed over it, so it is never half
  // written or missing), the old one copied into the scene's .history/ first (layout-<time>.json, the newest 20 kept).
  // One save at a time per scene.
  const HISTORY = 20, SAVING = new Map();
  async function saveLayout(req, res, name) {
    const early = (status, error) => answerEarly(req, res, status, { error }, { Connection: 'close' });
    if (!SAVE) return early(403, 'saving is off on this relay (--scenes-readonly): use Download layout.json');
    const dir = await KEPT.where(name);   // (a folder's path, or R2's scene name)
    if (!dir) return early(404, 'no such scene');
    if (+req.headers['content-length'] > MAX_LAYOUT) return early(413, 'a layout is at most 2 MB');
    // (as every small body: past its limit answered and the rest thrown away for a while, then the socket closed)
    const body = await smallBody(req, res, MAX_LAYOUT, 'a layout is at most 2 MB');
    if (body === null) return;
    let v, text;
    try { v = JSON.parse(body); text = isLayout(v) ? layoutText(v) : ''; } catch { /* said below */ }
    if (!text) return json(res, 400, { error: 'not a layout: a JSON object with studio: 1' });
    const job = (SAVING.get(dir) || Promise.resolve()).then(() => KEPT.writeLayout(dir, text));
    const done = job.catch(() => {});
    SAVING.set(dir, done);
    done.then(() => { if (SAVING.get(dir) === done) SAVING.delete(dir); });
    try {
      const r = await job;
      log(`scenes: ${name} saved its layout (${r.bytes} bytes)`);
      sceneTold(name, '', async () => r.sig);
      json(res, 200, { ok: true, at: r.at, bytes: r.bytes });
    } catch (err) {
      log(`scenes: ${name} could not save its layout (${err instanceof R2Error ? err.message : err.code || err.message})`);
      if (err instanceof R2Error) json(res, 502, { error: storeSays(err) }); else json(res, 500, { error: 'cannot write layout.json (' + (err.code || 'error') + ')' });
    }
  }
  async function writeLayout(dir, text) {
    const file = path.join(dir, LAYOUT), hist = path.join(dir, '.history');
    let old = null;
    try { old = await fs.promises.stat(file); } catch { /* the first save */ }
    if (old && old.isFile()) {
      await fs.promises.mkdir(hist, { recursive: true });
      // (the time in the name with - for :, which Windows does not allow; never two saves in one millisecond)
      let h;
      for (;;) {
        h = path.join(hist, `layout-${new Date().toISOString().replace(/:/g, '-')}.json`);
        try { await fs.promises.copyFile(file, h, fs.constants.COPYFILE_EXCL); break; } catch (err) { if (err.code !== 'EEXIST') throw err; }
        await new Promise(r => setTimeout(r, 2));
      }
      const kept = (await fs.promises.readdir(hist)).filter(n => /^layout-.+\.json$/.test(n)).sort();
      for (const n of kept.slice(0, Math.max(0, kept.length - HISTORY))) await fs.promises.rm(path.join(hist, n), { force: true });
    }
    const tmp = path.join(dir, `.layout-${process.pid}-${crypto.randomBytes(4).toString('hex')}.tmp`);
    try {
      const fh = await fs.promises.open(tmp, 'wx');
      try { await fh.writeFile(text); await fh.sync(); } finally { await fh.close(); }
      await fs.promises.rename(tmp, file);
    } catch (err) { await fs.promises.rm(tmp, { force: true }); throw err; }
    const st = await fs.promises.stat(file);
    return { at: Math.floor(st.mtimeMs), bytes: st.size, sig: `${st.size}:${Math.floor(st.mtimeMs)}:${st.ino}` };
  }

  // ---- uploads (the studio's Upload pane; tools/studio/SPEC.md, "The upload page"). POST /api/scenes makes a scene's
  // folder; POST /api/scenes/<name>/file?path=<path>[&replace=1] writes one file as it is sent; POST
  // /api/scenes/<name>/sound?path=<path>.mp3[&replace=1] has ffmpeg make a sound a mono MP3 first. A file is received into
  // a temporary dot file beside where it goes (the listing and the watch leave those out), counted against --max-upload as
  // it streams in, and renamed into place whole, so a page never sees half a file; anything refused or cut short leaves
  // nothing behind (nor the folders made for it, when they are empty). All behind the password, as every scene endpoint.
  const NO_SAVE = 'saving is off on this relay (--scenes-readonly): nothing is written';
  const TOO_BIG = `a file is at most ${+(MAX_UPLOAD / (1 << 20)).toFixed(2)} MB here (--max-upload)`;
  // the most a file at that path may hold (uploadPath's want): --max-upload, and a model's picture under previews/ or a
  // recording under recordings/ less (relay/scenes.mjs, MAX_PREVIEW and MAX_RECORDING: uploadPath gives it as want.max),
  // with its own words
  const capOf = want => Math.min(MAX_UPLOAD, want && want.max ? want.max : Infinity);
  const capWord = want => (want && want.kind === 'recording' ? 'a recording in recordings/' : want && want.kind === 'painting' ? 'a painting in paintings/' : want && want.kind === 'prefab' ? 'a prefab in prefabs/' : 'a picture in previews/');
  const bigFor = want => (capOf(want) < MAX_UPLOAD ? `${capWord(want)} is at most ${want.kind === 'recording' || want.kind === 'painting' || want.kind === 'prefab' ? +(capOf(want) / (1 << 20)).toFixed(2) + ' MB' : Math.round(capOf(want) / 1024) + ' KB'}` : TOO_BIG);
  const UPLOAD_IDLE = 120000;   // an upload with no byte for this long is given up (server.requestTimeout is off for slow ones)
  const FF = { running: 0, procs: new Set() };
  const lstatOf = f => fs.promises.lstat(f).catch(() => null);
  const tmpName = () => `.upload-${process.pid}-${crypto.randomBytes(6).toString('hex')}.tmp`;

  // POST /api/scenes { name, from? }: a new scene, an empty folder (the scene name rule; 409 when there is one, or a file, by that
  // name). With from (v167, the studio's Duplicate scene): a copy of that scene, made, then every file its listing shows copied
  // in one by one as a copy from another scene is (copyFile's folderCopy or r2Copy: the same checks and limits), then its
  // layout.json as it was saved (locked items stay locked); its .history/ and files.json are not copied. Answered 201
  // { ok, name, from, files, failed: [paths] } (a file that could not be copied is named, never a half scene removed)
  async function makeScene(req, res) {
    if (!SAVE) return answerEarly(req, res, 403, { error: NO_SAVE });
    const text = await smallBody(req, res, 16384);
    if (text === null) return;
    let b = null;
    try { b = JSON.parse(text); } catch { /* said below */ }
    const name = b && typeof b === 'object' && !Array.isArray(b) ? b.name : undefined, from = b && typeof b === 'object' && !Array.isArray(b) ? b.from : undefined;
    if (typeof name !== 'string' || (from !== undefined && typeof from !== 'string')) return json(res, 400, { error: 'the body is { "name": "<the scene\'s name>", "from": "<a scene to copy>" (optional) }' });
    if (!newSceneName(name)) return json(res, 400, { error: name === 'watch' ? 'watch is the change stream\'s name' : 'a scene\'s name: up to 64 letters, digits, spaces, _ . or -, not starting with a space, . or -, not ending in a space or a dot, and not a device name (con, nul...)' });
    let made, src = null;
    if (from !== undefined) {
      if (!validName(from) || !(src = await KEPT.one(from))) return json(res, 404, { error: 'no such scene to copy from' });
    }
    try { made = await KEPT.make(name); } catch (err) {
      if (err instanceof R2Error) throw err;
      log(`scenes: could not make the scene ${JSON.stringify(name)} (${err.code || err.message})`);
      return json(res, 500, { error: 'cannot make its folder (' + (err.code || 'error') + ')' });
    }
    if (made === 'full') return json(res, 507, { error: `at most ${MAX_SCENES} scenes` });
    if (made === 'exists') return json(res, 409, { error: 'there is a scene (or a file) by that name' });
    log(`scenes: made the scene ${JSON.stringify(name)}`);
    sceneTold();
    if (!src) return json(res, 201, { ok: true, name });
    const [files, failed] = await sceneCopy(name, from, src);
    log(`scenes: ${name}: a copy of ${from} (${files} files${failed.length ? ', ' + failed.length + ' not copied' : ''})`);
    json(res, 201, { ok: true, name, from, files, failed });
  }
  // a scene's files and saved layout copied into the scene just made (makeScene, from): [files copied, paths not copied]
  async function sceneCopy(name, from, src) {
    const failed = [];
    let files = 0;
    const dir = await KEPT.where(name), fromDir = await KEPT.where(from);
    for (const f of src.files) {
      if (f.path === LAYOUT || f.path === LISTING) continue;
      const want = uploadPath(f.path);
      if (want.error || !listable(f.path)) { failed.push(f.path); continue; }
      try {
        const [status] = await (R2C ? r2Copy({ name, from, src: f.path, want, replace: false }) : folderCopy({ name, dir, from, fromDir, src: f.path, want, replace: false }));
        if (status === 200) files++; else failed.push(f.path);
      } catch (err) { log(`scenes: ${name}: could not copy ${from}/${f.path} (${err instanceof R2Error ? err.message : err.code || err.message})`); failed.push(f.path); }
    }
    if (src.layout && isLayout(src.layout)) {
      try { const r = await KEPT.writeLayout(dir, layoutText(src.layout)); sceneTold(name, '', async () => r.sig); } catch (err) { log(`scenes: ${name}: could not copy the layout of ${from} (${err instanceof R2Error ? err.message : err.code || err.message})`); failed.push(LAYOUT); }
    }
    return [files, failed];
  }

  // a folder's scene made: an empty folder (the scene folders counted, not walked: a scene's files do not matter here)
  async function folderMake(name) {
    const folders = (await fs.promises.readdir(SCENES, { withFileTypes: true }).catch(() => [])).filter(e => validName(e.name) && (e.isDirectory() || e.isSymbolicLink()));
    if (folders.length >= MAX_SCENES) return 'full';
    try { await fs.promises.mkdir(path.join(SCENES, name)); } catch (err) { if (err.code === 'EEXIST') return 'exists'; throw err; }
    return 'made';
  }

  // POST /api/scenes/<name>/file and .../sound: the body's bytes as the file at ?path= (relay/scenes.mjs, uploadPath, says
  // which paths); sound: ffmpeg's mono MP3 of them (with R2, also of a file already in the scene: ?from=<its path>)
  async function upload(req, res, url, name, sound) {
    const no = (status, error, extra) => answerEarly(req, res, status, { error }, extra);
    if (!SAVE) return no(403, NO_SAVE);
    if (sound && !FFMPEG) return no(501, 'this relay has no ffmpeg to make sounds MP3 (install ffmpeg, or name it with --ffmpeg <path>)');
    const dir = await KEPT.where(name);
    if (!dir) return no(404, 'no such scene');
    const want = uploadPath(url.searchParams.get('path'));
    if (want.error) return no(400, want.error);
    if (sound && !/\.mp3$/i.test(want.rel)) return no(400, 'a sound made here is an MP3: a path ending in .mp3 (sounds/<name>.mp3)');
    if (url.searchParams.has('from') && !(sound && R2C)) return no(400, 'from= goes with .../sound on a relay whose scenes are kept in R2');
    if (R2C) return r2Upload(req, res, url, name, want, sound);
    const replace = url.searchParams.get('replace') === '1', dest = path.join(dir, ...want.segs), folder = path.dirname(dest);
    const there = await lstatOf(dest);
    if (there && there.isDirectory()) return no(409, 'there is a folder by that name');
    if (there && !replace) return no(409, 'there is a file by that name (replace=1 replaces it)');
    if (+req.headers['content-length'] > capOf(want)) return no(413, bigFor(want));
    // (two sounds at once at most: each conversion takes a core or two for seconds; the body says when to try again too,
    // since a page on another origin cannot read Retry-After unless it is exposed. The slot is taken at once, before
    // anything is awaited, so uploads that come together cannot all pass)
    if (sound && FF.running >= FF_MAX) return answerEarly(req, res, 429, { error: `${FF_MAX} sounds are being made already: try again in a few seconds`, retry: 5 }, { 'Retry-After': '5', 'Access-Control-Expose-Headers': 'Retry-After' });
    if (sound) FF.running++;
    try { await uploadInto(req, res, { name, dir, folder, dest, want, replace, there, sound }); } finally { if (sound) FF.running--; }
  }
  // where a new file of a scene's folder may go (an upload's, a copy's): [status, error] when it may not, else null. A new
  // file in a scene that has as many as a listing shows is refused, rather than taken and never listed; and the deepest
  // folder of the path that is there already must be inside the scene: a link in the scene that leads out refuses the path
  // before anything is made outside
  async function folderRoom(dir, folder, there, what) {
    if (!there && (await sceneFiles(dir)).files.length >= MAX_FILES) return [507, `a scene holds at most ${MAX_FILES} files: this one is full`];
    for (let at = folder; ; at = path.dirname(at)) {
      let real = '';
      try { real = await fs.promises.realpath(at); } catch (err) {
        if (err.code === 'ENOENT' && at !== dir) continue;
        if (err.code === 'ENOTDIR') return [409, 'a file stands where a folder of the path should be'];
        throw err;
      }
      if (!inside(dir, real)) { log(`scenes: refused ${what} (a folder of it leads out of the scene)`); return [400, 'a folder of the path leads out of the scene']; }
      return null;
    }
  }
  async function uploadInto(req, res, { name, dir, folder, dest, want, replace, there, sound }) {
    const no = (status, error) => answerEarly(req, res, status, { error });
    const stop = await folderRoom(dir, folder, there, `an upload to ${JSON.stringify(name + '/' + want.rel)}`);
    if (stop) return no(...stop);
    // (answered once everything else is done: a page told 413 or 500 finds nothing of its upload left)
    const job = { tmp: '', inDir: '', made: undefined, placed: false };
    let answer = null;
    try { answer = await uploadJob(req, job, { name, dir, folder, dest, want, replace, there, sound }); } finally {
      if (job.tmp) await fs.promises.rm(job.tmp, { force: true }).catch(() => {});
      if (job.inDir) await fs.promises.rm(job.inDir, { recursive: true, force: true }).catch(() => {});
      if (!job.placed && job.made) await unmake(folder, job.made);
    }
    if (answer) answerEarly(req, res, ...answer);
  }
  // an upload's work: [status, body] to answer, or null when the page has gone
  async function uploadJob(req, job, { name, dir, folder, dest, want, replace, there, sound }) {
    try { job.made = await fs.promises.mkdir(folder, { recursive: true }); } catch { return [409, { error: 'a file stands where a folder of the path should be' }]; }
    job.tmp = path.join(folder, tmpName());
    let into = job.tmp;
    if (sound) { job.inDir = await fs.promises.mkdtemp(path.join(os.tmpdir(), 'relay-sound-')); into = path.join(job.inDir, 'in'); }
    const t0 = Date.now(), got = await receive(req, into, capOf(want));
    if (got.over) return [413, { error: bigFor(want) }];
    if (got.cut) { log(`scenes: ${name}: an upload of ${want.rel} was cut short (${got.n} bytes came)`); return null; }
    if (got.err) {
      log(`scenes: ${name}: could not write ${want.rel} (${got.err.code || got.err.message})`);
      return [got.err.code === 'ENOSPC' ? 507 : 500, { error: 'cannot write the file (' + (got.err.code || 'error') + ')' }];
    }
    let how = '';
    if (sound) {
      const t1 = Date.now(), r = await ffmpeg(into, job.tmp);
      const size = (await lstatOf(job.tmp))?.size || 0, said = ffSaid(r.err, [into, job.tmp, job.inDir, folder, dir]);
      const fail = (status, error, why) => { log(`scenes: ${name}: no MP3 for ${want.rel} (${why}${said ? ': ' + said : ''})`); return [status, { error }]; };
      if (r.late) return fail(500, `making the MP3 took more than ${OPT['ffmpeg-limit']} s`, 'stopped after ' + OPT['ffmpeg-limit'] + ' s');
      if (!r.ran) return fail(500, 'ffmpeg did not run', r.why);
      if (r.code !== 0) return fail(422, 'ffmpeg could not make an MP3 of it (is it a sound?)', r.sig ? 'ffmpeg ended by ' + r.sig : 'ffmpeg exit ' + r.code);
      if (!size) return fail(422, 'ffmpeg made nothing of it (is it a sound?)', 'an empty MP3');
      how = ` as a mono MP3 (${mb(got.n)} given, ffmpeg ${((Date.now() - t1) / 1000).toFixed(1)} s)`;
    }
    if (!(job.placed = await place(job.tmp, dest, replace))) return [409, { error: 'there is a file by that name (replace=1 replaces it)' }];
    job.tmp = '';
    const st = await fs.promises.stat(dest);
    log(`scenes: ${name}: wrote ${want.rel} (${mb(st.size)} in ${((Date.now() - t0) / 1000).toFixed(1)} s)${how}${there ? ', replacing it' : ''}`);
    sceneTold(name, want.rel, () => fs.promises.stat(dest).then(x => `${x.size}:${Math.floor(x.mtimeMs)}:${x.ino}`, () => null));
    return [200, { ok: true, path: want.rel, bytes: st.size, at: Math.floor(st.mtimeMs) }];
  }
  const mb = n => (n < 1e6 ? (n / 1e3).toFixed(1) + ' kB' : (n / 1e6).toFixed(1) + ' MB');
  // the folders made for an upload that did not land, from the deepest up to the first one made, while they are empty
  async function unmake(folder, made) {
    for (let at = folder; ; at = path.dirname(at)) {
      try { await fs.promises.rmdir(at); } catch { return; }
      if (at === made || path.dirname(at) === at) return;
    }
  }
  // POST /api/scenes/<name>/copy { from, path, as?, replace? } (the studio's Add pane, From another scene...): one file of
  // another scene copied into this one, so each scene keeps its own files. The source: a file of the scene from that its
  // listing shows (not its layout.json or files.json, no dot file, nothing in .history/), at most --max-upload. Where it
  // goes: as (else the same path), by an upload's rules (uploadPath: its path and kind), 409 when a file is there unless
  // replace, 507 when the scene is full. A folder's copy is written to a temporary dot file beside where it goes and put in
  // place whole (place: never half written, never over a file that came meanwhile); R2's is CopyObject (the bucket copies
  // it: nothing passes through the relay). Answered as an upload is ({ ok, path, bytes, at }), the watch told at once
  async function copyFile(req, res, name) {
    if (!SAVE) return answerEarly(req, res, 403, { error: NO_SAVE });
    const text = await smallBody(req, res, 16384);
    if (text === null) return;
    let b = null;
    try { b = JSON.parse(text); } catch { /* said below */ }
    const str = v => typeof v === 'string';
    if (!b || typeof b !== 'object' || Array.isArray(b) || !str(b.from) || !str(b.path) || (b.as !== undefined && !str(b.as)) || (b.replace !== undefined && typeof b.replace !== 'boolean')) {
      return json(res, 400, { error: 'the body is { "from": "<the scene it is in>", "path": "<its path there>", "as": "<its path here>" (optional), "replace": true (optional) }' });
    }
    const dir = await KEPT.where(name);
    if (!dir) return json(res, 404, { error: 'no such scene' });
    const fromDir = await KEPT.where(b.from);
    if (!fromDir) return json(res, 404, { error: 'no such scene to copy from' });
    if (b.path.length > MAX_PATH || !listable(b.path) || b.path === LAYOUT || b.path === LISTING) return json(res, 400, { error: 'path: a file the scene lists (not its layout.json or files.json, no dot files or .history/, at most 4 folders deep)' });
    const want = uploadPath(b.as === undefined ? b.path : b.as);
    if (want.error) return json(res, 400, { error: want.error });
    if (b.from === name && want.rel === b.path) return json(res, 400, { error: 'that is the file itself' });
    const job = { name, dir, from: b.from, fromDir, src: b.path, want, replace: b.replace === true };
    const [status, body] = R2C ? await r2Copy(job) : await folderCopy(job);
    json(res, status, body);
  }
  async function folderCopy({ name, dir, from, fromDir, src, want, replace }) {
    const file = path.join(fromDir, ...src.split('/'));
    let real = '', st = null;
    try { real = await fs.promises.realpath(file); st = await fs.promises.stat(real); } catch { /* none */ }
    if (!st || !st.isFile()) return [404, { error: `there is no file ${src} in ${from}` }];
    if (!inside(fromDir, real)) { log(`scenes: refused a copy from ${JSON.stringify(from + '/' + src)} (a link out of its folder)`); return [404, { error: `there is no file ${src} in ${from}` }]; }
    if (st.size > capOf(want)) return [413, { error: bigFor(want) }];
    const dest = path.join(dir, ...want.segs), folder = path.dirname(dest), there = await lstatOf(dest);
    if (there && there.isDirectory()) return [409, { error: 'there is a folder by that name' }];
    if (there && !replace) return [409, { error: 'there is a file by that name (replace: true replaces it)' }];
    const stop = await folderRoom(dir, folder, there, `a copy to ${JSON.stringify(name + '/' + want.rel)}`);
    if (stop) return [stop[0], { error: stop[1] }];
    let made, tmp = '', placed = false;
    try {
      try { made = await fs.promises.mkdir(folder, { recursive: true }); } catch { return [409, { error: 'a file stands where a folder of the path should be' }]; }
      tmp = path.join(folder, tmpName());
      try { await fs.promises.copyFile(real, tmp, fs.constants.COPYFILE_EXCL); } catch (err) {
        log(`scenes: ${name}: could not copy ${from}/${src} (${err.code || err.message})`);
        return [err.code === 'ENOSPC' ? 507 : 500, { error: 'cannot write the file (' + (err.code || 'error') + ')' }];
      }
      if (!(placed = await place(tmp, dest, replace))) return [409, { error: 'there is a file by that name (replace: true replaces it)' }];
      tmp = '';
    } finally {
      if (tmp) await fs.promises.rm(tmp, { force: true }).catch(() => {});
      if (!placed && made) await unmake(folder, made);
    }
    const at = await fs.promises.stat(dest);
    log(`scenes: ${name}: copied ${want.rel} from ${from}/${src} (${mb(at.size)})${there ? ', replacing it' : ''}`);
    sceneTold(name, want.rel, () => fs.promises.stat(dest).then(x => `${x.size}:${Math.floor(x.mtimeMs)}:${x.ino}`, () => null));
    return [200, { ok: true, path: want.rel, bytes: at.size, at: Math.floor(at.mtimeMs) }];
  }
  // R2: the bucket copies the object (CopyObject, signed with its x-amz-copy-source), after the same checks as an upload's
  // (r2InTheWay: what stands where it goes). The bucket is not asked to refuse an object there (conditions on a copy differ
  // from store to store): of two copies to one new name at once, the second may replace the first, as a save would
  async function r2Copy({ name, from, src, want, replace }) {
    const S = (await r2Listing(from)).rels.get(src);
    if (!S) return [404, { error: `there is no file ${src} in ${from}` }];
    if (S.size > capOf(want)) return [413, { error: bigFor(want) }];
    const L = await r2Listing(name), stop = r2InTheWay(L, want, replace);
    if (stop) return [stop[0], { error: stop[0] === 409 && /replace=1/.test(stop[1]) ? 'there is a file by that name (replace: true replaces it)' : stop[1] }];
    const key = okey(name, want.rel);
    await RX.copy(S.key, key);
    r2Forget();
    const st = await RX.stat(key);
    log(`scenes: ${name}: copied ${want.rel} from ${from}/${src} in the bucket (${mb(st ? st.size : S.size)})${L.rels.has(want.rel) ? ', replacing it' : ''}`);
    if (st) sceneTold(name, want.rel, async () => sigR2(st));
    return [200, { ok: true, path: want.rel, bytes: st ? st.size : S.size, at: st ? st.at : Date.now() }];
  }
  // ---- prefabs (docs/agents/studio.md, "Prefabs"; relay/docs/operations.md, "Prefabs kept as files"). POST /api/scenes/<name>/remove { path }: a prefab
  // (prefabs/<name>.json) or its picture (previews/prefabs/<name>.json.jpg) taken out of the scene's listing, moved into its
  // hidden .trash/<time>/<path> (a dot folder: never listed, served or copied), never deleted and never capped: whoever may
  // write the scene's files may take one out, and the owner can bring it back by hand. Nothing else can be removed this way
  // (a model, a sound, a layout: 400), nor a link (404, as out of its folder). The watch is told it is gone. GET
  // /api/prefabs: every scene's prefabs, [{ scene, path, bytes, at, url? (R2: its signed link), pic? { bytes, at, url? }: its
  // picture, previews/<path>.jpg, when the scene has one (P3) }], for the studio's shelf across scenes (slice P2). Both
  // behind the password, as every scene endpoint
  const removable = p => isPrefab(p) || (typeof p === 'string' && p.startsWith('previews/') && p.endsWith('.jpg') && isPrefab(p.slice(9, -4)));
  const trashStamp = () => new Date().toISOString().replace(/:/g, '-');
  async function removeFile(req, res, name) {
    if (!SAVE) return answerEarly(req, res, 403, { error: NO_SAVE });
    const text = await smallBody(req, res, 4096);
    if (text === null) return;
    let b = null;
    try { b = JSON.parse(text); } catch { /* said below */ }
    const rel = b && typeof b === 'object' && !Array.isArray(b) ? b.path : undefined;
    if (typeof rel !== 'string') return json(res, 400, { error: 'the body is { "path": "<a prefab: prefabs/<name>.json, or its picture>" }' });
    const want = uploadPath(rel);
    if (want.error) return json(res, 400, { error: want.error });
    if (!removable(rel)) return json(res, 400, { error: 'only a prefab (prefabs/<name>.json) and its picture (previews/prefabs/<name>.json.jpg) are removed here' });
    const dir = await KEPT.where(name);
    if (!dir) return json(res, 404, { error: 'no such scene' });
    const to = `.trash/${trashStamp()}/${rel}`;
    if (R2C) {
      const S = (await r2Listing(name)).rels.get(rel);
      if (!S) return json(res, 404, { error: `there is no file ${rel} in ${name}` });
      await RX.copy(S.key, okey(name, to));
      await RX.del(S.key);
      r2Forget();
    } else {
      const file = path.join(dir, ...want.segs), st = await lstatOf(file);
      if (!st || !st.isFile()) {   // (a link is never followed here: said as out of its folder when it is one)
        if (st && st.isSymbolicLink()) log(`scenes: refused to remove ${JSON.stringify(name + '/' + rel)} (a link)`);
        return json(res, 404, { error: `there is no file ${rel} in ${name}` });
      }
      const real = await fs.promises.realpath(path.dirname(file)).catch(() => '');
      if (!real || !inside(dir, real)) { log(`scenes: refused to remove ${JSON.stringify(name + '/' + rel)} (a folder of it leads out of the scene)`); return json(res, 404, { error: `there is no file ${rel} in ${name}` }); }
      const dest = path.join(dir, ...to.split('/'));
      await fs.promises.mkdir(path.dirname(dest), { recursive: true });
      await fs.promises.rename(file, dest);
    }
    log(`scenes: ${name}: ${rel} moved into .trash/`);
    sceneGone(name, rel);
    json(res, 200, { ok: true, path: rel, trash: to });
  }
  async function prefabsList(req, res) {
    if (!SCENES_ON) return json(res, 404, { error: 'no scenes here (start the relay with --scenes <folder>)' });
    try {
      const all = await KEPT.all(), now = Date.now(), out = [];
      const link = (s, f) => (R2C ? { url: RX.getLink(okey(s.name, f.path), { at: f.at, now }) } : {});
      for (const s of all) {
        const pics = new Map(s.files.filter(f => f.kind === 'preview' && f.path.startsWith('previews/prefabs/')).map(f => [f.path, f]));
        for (const f of s.files) if (f.kind === 'prefab') {
          const p = pics.get('previews/' + f.path + '.jpg');
          out.push({ scene: s.name, path: f.path, bytes: f.bytes, at: f.at, ...link(s, f), ...(p ? { pic: { bytes: p.bytes, at: p.at, ...link(s, p) } } : {}) });
        }
      }
      json(res, 200, { prefabs: out });
    } catch (err) {
      log('scenes: ' + err.message);
      json(res, err instanceof R2Error ? 502 : 500, { error: err instanceof R2Error ? storeSays(err) : 'internal error' });
    }
  }
  // the body into a new file (never one that is there): { n } once it is all written and on the disk, { over } past
  // --max-upload, { cut } when the page went (or sent nothing for 2 minutes), { err } when the disk would not take it.
  // One write at a time (the request paused meanwhile), so a slow disk holds the page back rather than filling memory
  function receive(req, file, max = MAX_UPLOAD) {
    return new Promise(done => {
      const open = fs.promises.open(file, 'wx');
      let n = 0, chain = open.then(() => {}), fin = false, idle = 0;
      // (a file that cannot be made, as in a folder gone or not writable, is said by finish: never an unhandled rejection,
      // which would end the relay and every room on it)
      chain.catch(() => {});
      const finish = async r => {
        if (fin) return;
        fin = true; clearTimeout(idle);
        try { await chain; } catch (err) { if (!r.over && !r.cut) r = { err }; }
        const fh = await open.catch(() => null);
        if (fh) {
          try { if (!r.over && !r.cut && !r.err) await fh.sync(); } catch (err) { r = { err }; }
          await fh.close().catch(() => {});
        }
        done({ n, ...r });
      };
      const wake = () => { clearTimeout(idle); idle = setTimeout(() => { finish({ cut: true }); req.socket.destroy(); }, UPLOAD_IDLE); };
      wake();
      req.on('data', c => {
        if (fin) return;
        wake();
        if ((n += c.length) > max) return finish({ over: true });
        req.pause();
        // (a failed write ends it from outside the chain: finish waits for the chain)
        chain = chain.then(() => open).then(fh => fh.write(c)).then(() => { if (!fin) req.resume(); }, err => { queueMicrotask(() => finish({ err })); });
      });
      req.on('end', () => finish({}));
      req.on('error', () => finish({ cut: true }));
      req.on('close', () => { if (!req.complete) finish({ cut: true }); });
    });
  }
  // a received file put where it goes in one step: renamed over what is there (replace=1), else linked in only while
  // nothing is (two uploads of one new name at once: the second is told 409), or on a file system without links (FAT, some
  // network shares) looked at, then renamed. False: something was there after all
  async function place(tmp, dest, replace) {
    if (replace) { await fs.promises.rename(tmp, dest); return true; }
    try { await fs.promises.link(tmp, dest); } catch (err) {
      if (err.code === 'EEXIST' || (await lstatOf(dest))) return false;
      await fs.promises.rename(tmp, dest);
      return true;
    }
    await fs.promises.rm(tmp, { force: true });
    return true;
  }
  // ffmpeg: the sound's first audio stream as a mono MP3, 96 kbit/s at 44.1 kHz (SPEC: mono places best; MP3 plays
  // everywhere, iPhones too), without the given file's tags or pictures. Never asks anything (-nostdin, stdin closed); stopped
  // after --ffmpeg-limit seconds. Its words stay here: the page is told only what went wrong, in ours. Only sound and video
  // containers are read, and only from the file given: never a playlist (HLS, concat), which could name other files on
  // this computer or addresses on its network for ffmpeg to read into the MP3
  const FF_FORMATS = 'mp3,wav,w64,aiff,flac,ogg,mov,aac,matroska,caf,amr,ac3,eac3,dts,wv,ape,au,asf,avi,mpegts,mpeg,flv,tta,mpc,mpc8,voc';
  function ffmpeg(input, output) {
    return new Promise(done => {
      const args = ['-nostdin', '-hide_banner', '-loglevel', 'error', '-y', '-protocol_whitelist', 'file', '-format_whitelist', FF_FORMATS,
        '-i', input, '-map', '0:a:0', '-vn', '-sn', '-dn', '-map_metadata', '-1',
        '-ac', '1', '-ar', '44100', '-c:a', 'libmp3lame', '-b:a', '96k', '-f', 'mp3', output];
      let err = '', late = false, p;
      try { p = spawn(FFMPEG, args, { stdio: ['ignore', 'ignore', 'pipe'], windowsHide: true }); } catch (e) { return done({ ran: false, why: e.code || e.message }); }
      FF.procs.add(p);
      p.stderr.on('data', d => { if (err.length < 16384) err += d; });
      const t = setTimeout(() => { late = true; p.kill('SIGKILL'); }, OPT['ffmpeg-limit'] * 1000);
      p.on('error', e => { clearTimeout(t); FF.procs.delete(p); done({ ran: false, why: e.code || e.message }); });
      p.on('close', (code, sig) => { clearTimeout(t); FF.procs.delete(p); done({ ran: true, code, sig, late, err }); });
    });
  }
  // what ffmpeg said, for the log: its last line, short, the temporary files' and the scene's paths taken out and never a
  // query (where a password could ride)
  function ffSaid(text, paths) {
    let line = String(text || '').split(/\r?\n/).map(s => s.trim()).filter(Boolean).pop() || '';
    for (const p of paths.filter(Boolean).sort((a, b) => b.length - a.length)) line = line.split(p).join('…');
    return scrub(line).replace(/\?[^\s'"]*/g, '?…').slice(0, 160);
  }

  // GET /api/scenes/watch: Server-Sent Events. hello { scenes } at once; scene { name, path, kind, gone } when a file is
  // added, changed or removed, layout { name, at } when a layout.json is (gone: true when removed), scenes { scenes } when a
  // scene comes or goes; a comment every 20 s. The folder is looked at every 2 s while anyone listens (not fs.watch, which
  // differs by system and misses changes on shared folders), and a change is told once it has settled: the same for about
  // 0.5 s (a copy in progress grows meanwhile). Never for .history/, dot or temporary files (the listing leaves them out).
  const SW = { clients: new Set(), known: null, first: null, pending: new Map(), timer: 0, busy: false, beat: 0, q: Promise.resolve() };
  const POLL_MS = R2C ? R2C.poll * 1000 : 2000;   // (R2: R2_POLL seconds, 5 by default; each look is one listing, a Class A operation)
  // the watch's looks and the relay's own writes, one at a time (each compares with what the watch knows, and changes it)
  const sceneSerial = fn => (SW.q = SW.q.then(fn).catch(err => log('scenes: watch: ' + err.message)));
  // a write of the relay's own, told at once (an upload or a layout is whole when it lands: nothing to wait for) and taken
  // into what the watch knows, so the next look does not tell it again: a file (name, rel, getSig: its signature as the
  // watch keeps it, or null), a layout (rel ''), or with no name a scene made
  function sceneTold(name, rel, getSig) {
    if (!SW.clients.size) return;
    sceneSerial(async () => {
      const old = SW.known;
      if (!old) return;
      if (!name) {
        const cur = await sceneState();
        if (SW.known !== old || cur.names === old.names) return;
        tellScenes('scenes', { scenes: cur.scenes });
        old.names = cur.names; old.scenes = cur.scenes;
        return;
      }
      if (!old.names.split('\0').includes(name)) return;   // (a scene the watch has not seen yet: its next look tells it)
      const sig = await getSig(), k = name + '\0' + rel;
      if (!sig || SW.known !== old) return;
      if (old.sig.get(k) === sig) return;
      old.sig.set(k, sig); SW.pending.delete(k);
      if (!rel) tellScenes('layout', { name, at: +sig.split(':')[1] });
      else tellScenes('scene', { name, path: rel, kind: kindAt(rel), gone: false });
    });
  }
  async function sceneState() {
    const all = await KEPT.all(true), sig = new Map();
    for (const s of all) {
      // (a file is changed when its size, time or inode (a folder), or its ETag (R2) is)
      for (const f of s.files) sig.set(s.name + '\0' + f.path, `${f.bytes}:${f.at}:${f.ino ?? f.etag}`);
      if (s.layout) sig.set(s.name + '\0', `${s.layout.size}:${Math.floor(s.layout.mtimeMs)}:${s.layout.ino ?? s.layout.etag}`);   // (its layout.json)
    }
    return { sig, scenes: scenesOut(all), names: all.map(s => s.name).join('\0') };
  }
  const tellScenes = (event, data) => { for (const res of SW.clients) sse(res, event, data); };
  // a file the relay itself took out of a scene (a prefab removed, into .trash/): told gone at once, and known so
  function sceneGone(name, rel) {
    if (!SW.clients.size) return;
    sceneSerial(async () => {
      const old = SW.known, k = name + '\0' + rel;
      if (!old || !old.sig.has(k)) return;
      old.sig.delete(k); SW.pending.delete(k);
      tellScenes('scene', { name, path: rel, kind: kindAt(rel), gone: true });
    });
  }
  async function scenesWatch(req, res) {
    if (SW.clients.size >= MAX_WATCHERS) return json(res, 503, { error: 'too many pages watching' });
    let gone = false;
    res.on('close', () => { gone = true; if (SW.clients.delete(res) && !SW.clients.size) sceneQuiet(); });
    if (!SW.known) SW.known = await (SW.first ||= sceneState().finally(() => { SW.first = null; }));
    if (gone) return;
    res.writeHead(200, { 'Content-Type': 'text/event-stream; charset=utf-8', 'Cache-Control': 'no-store', Connection: 'keep-alive', 'X-Accel-Buffering': 'no' });
    res.write('retry: 2000\n\n');
    sse(res, 'hello', { scenes: SW.known.scenes });
    SW.clients.add(res);
    if (!SW.timer && !SW.busy) SW.timer = setTimeout(scenePoll, POLL_MS);
    if (!SW.beat) SW.beat = setInterval(() => { for (const r of SW.clients) { try { r.write(': still here\n\n'); } catch { /* gone */ } } }, 20000);
  }
  function sceneQuiet() {   // nobody listens: nothing looked at, nothing kept
    clearTimeout(SW.timer); clearInterval(SW.beat);
    SW.timer = 0; SW.beat = 0; SW.known = null; SW.pending.clear();
  }
  async function scenePoll() {
    SW.timer = 0;
    if (!SW.clients.size || !SW.known) return sceneQuiet();
    SW.busy = true;
    await sceneSerial(sceneLook);
    SW.busy = false;
    if (SW.clients.size && SW.known) SW.timer = setTimeout(scenePoll, SW.pending.size ? 500 : POLL_MS);
    else sceneQuiet();
  }
  async function sceneLook() {
    const cur = await sceneState(), old = SW.known, now = Date.now();
    if (!old) return;
    for (const k of new Set([...old.sig.keys(), ...cur.sig.keys()])) {
      const a = old.sig.get(k), b = cur.sig.get(k);
      if (a === b) { SW.pending.delete(k); continue; }
      // (a folder's file settles first: a copy in progress grows meanwhile. An object in R2 lands whole: told at once)
      if (!R2C) {
        const p = SW.pending.get(k);
        if (!p || p.sig !== b) { SW.pending.set(k, { sig: b, since: now }); continue; }
        if (now - p.since < 450) continue;
      }
      SW.pending.delete(k);   // settled: told, and known from now on
      if (b === undefined) old.sig.delete(k); else old.sig.set(k, b);
      const [name, file] = k.split('\0');
      if (!file) tellScenes('layout', b === undefined ? { name, at: null, gone: true } : { name, at: +b.split(':')[1] });
      else tellScenes('scene', { name, path: file, kind: kindAt(file), gone: b === undefined });
    }
    if (cur.names !== old.names) tellScenes('scenes', { scenes: cur.scenes });
    old.names = cur.names; old.scenes = cur.scenes;
  }

  // ---- where the scenes are kept (KEPT): a folder (--scenes <dir>) or a Cloudflare R2 bucket (--scenes r2). Every scene
  // endpoint above goes through it, so both keep the same rules (relay/scenes.mjs) and give the same answers: all(fresh) the
  // scenes, [{ name, files, layout }]; one(name, sums) a scene's answer ({ files, layout parsed, layoutAt }) or null (sums:
  // true or a Set of the paths asked for, each such file also with its content's sum where that is exact: a folder's sha256, the first 16 hex digits of its SHA-256 as
  // its ETag has them (contentTag, kept with its stat, so only a file new or changed since is read), absent when the file
  // changed while read; R2's md5, the object's ETag where that is an MD5 (an object put whole, as the relay, its upload links
  // and r2sync put them), absent for one another tool uploaded in parts (its ETag is not its content's MD5), from a listing
  // asked for now, never the one kept R2_KEEP: another device's replace just before would leave an old md5); where(name)
  // what writeLayout and the uploads take (a folder's path, R2's scene name), '' for no such scene; send(req, res, segs, raw)
  // one of its files; writeLayout(where, text) { at, bytes, sig }; make(name) 'made', 'exists' or 'full'; says(one) what
  // the answers add (R2: store, direct, linkTtl)
  const folderStore = {
    all: () => allScenes(SCENES, sayBad),
    async one(name, sums) {
      const dir = await sceneDir(SCENES, name);
      if (!dir) return null;
      const s = await sceneFiles(dir), files = s.files.map(fileOut);
      if (sums) await Promise.all(files.map(async f => { if (!sumAsked(sums, f.path)) return; const t = await folderSum(dir, f.path); if (t) f.sha256 = t; }));
      return { files, layout: s.layout ? await readLayout(dir) : null, layoutAt: layoutAt(s.layout) };
    },
    where: name => sceneDir(SCENES, name),
    send: folderSend, writeLayout, make: folderMake,
    says: () => ({}),
  };

  // ---- R2 (--scenes r2; relay/README.md, "Scenes in Cloudflare R2"). The bucket (under R2_PREFIX) holds a scene per first
  // folder, as the folder of scenes does, by the same rules. The relay lists it in one go (everything under the prefix,
  // kept 2 s, and listed again at once after a write of its own), answers a scene's listing with a signed link per file
  // (the page fetches each straight from the bucket, from its own origin) and GET /scenes/... with a redirect to one,
  // writes layouts and takes uploads into it (through the relay, or straight from the page: .../put and .../done), and its
  // watch looks at it every R2_POLL seconds while a page listens. What R2 answers that is not expected becomes a short
  // answer of ours (502, storeSays); a signed link is never logged.
  const RX = R2C ? new R2(R2C) : null;
  const okey = (name, rel = '') => R2C.prefix + name + '/' + rel;
  const RC = { all: null, at: 0, gen: 0, job: null, jobGen: -1, warned: false, hist: '' };
  const R2_KEEP = 2000, R2_LIMIT = Math.max(1, +process.env.R2_LIST_LIMIT || 50000), PUT_TTL = 3600;   // (the limit is lowered only by the tests)
  // (the scenes' listing steps over the notes' keys, R2_PREFIX + '.notes/', and the shared networks', '.nets/': they never
  // count against its limit)
  const UPR = { running: 0 }, UPR_MAX = 3;   // uploads through the relay at once (R2: each held in a temporary folder)
  const sigR2 = o => `${o.size}:${o.at}:${o.etag}`;
  async function r2All(fresh) {
    if (!fresh && RC.all && Date.now() - RC.at < R2_KEEP) return RC.all;
    if (RC.job && RC.jobGen === RC.gen) return RC.job;   // (one listing at a time, unless a write came since it began)
    const gen = RC.gen, t = Date.now();
    const job = (async () => {
      const r = await RX.listAll(R2C.prefix, { limit: R2_LIMIT, skip: [R2C.prefix + '.nets/', R2C.prefix + '.notes/'] });
      if (r.more && !RC.warned) { RC.warned = true; log(`scenes: the bucket holds more than ${R2_LIMIT} objects${R2C.prefix ? ' under ' + R2C.prefix : ''}: only the first are listed`); }
      const all = scenesOf(r.keys, R2C.prefix, sayBad);
      if (gen === RC.gen) { RC.all = all; RC.at = t; }
      return all;
    })().finally(() => { if (RC.job === job) RC.job = null; });
    RC.job = job; RC.jobGen = gen;
    return job;
  }
  const r2Forget = () => { RC.gen++; RC.at = 0; };   // (after a write of the relay's own: the next listing is a fresh one)
  async function r2Scene(name, fresh) {
    if (!validName(name)) return null;
    let s = (await r2All(fresh)).find(x => x.name === name);
    if (!s && !fresh && Date.now() - RC.at > 500) s = (await r2All(true)).find(x => x.name === name);
    return s || null;
  }
  const r2Store = {
    all: fresh => r2All(fresh),
    async one(name, sums) {
      const s = await r2Scene(name, !!sums);
      if (!s) return null;
      let layout = null;
      if (s.layout && s.layout.size <= MAX_LAYOUT) {
        try { const v = JSON.parse(String(await RX.get(okey(name, LAYOUT)))); layout = v && typeof v === 'object' && !Array.isArray(v) ? v : null; } catch (err) { if (err instanceof R2Error) throw err; }
      }
      const now = Date.now();
      return { files: s.files.map(f => ({ ...fileOut(f), ...(sumAsked(sums, f.path) && MD5_ETAG.test(f.etag) ? { md5: f.etag } : {}), url: RX.getLink(okey(name, f.path), { at: f.at, now }) })), layout, layoutAt: layoutAt(s.layout) };
    },
    // (a scene is there while any object is under its name: in the listing, or looked for now)
    async where(name) {
      if (!validName(name)) return '';
      if ((await r2All()).some(x => x.name === name)) return name;
      return (await RX.list(okey(name), { max: 1 })).keys.length ? name : '';
    },
    send: r2Send, writeLayout: r2WriteLayout, make: r2Make,
    says: one => (one ? { linkTtl: R2C.ttl } : { store: 'r2', direct: SAVE && DIRECT.sign !== 'off', linkTtl: R2C.ttl }),
  };
  const KEPT = R2C ? r2Store : folderStore;
  // a folder's file's content tag (sums=1), by its real path as folderSend reads it (the same kept tag), '' when it cannot say
  async function folderSum(dir, rel) {
    try {
      const real = await fs.promises.realpath(path.join(dir, ...rel.split('/'))), st = await fs.promises.stat(real);
      return inside(dir, real) && st.isFile() ? await contentTag(real, st) : '';
    } catch { return ''; }
  }
  const MD5_ETAG = /^[0-9a-f]{32}$/;
  const sumAsked = (sums, p) => sums === true || (sums instanceof Set && sums.has(p));


  // GET /scenes/<name>/<path> with R2: the same checks as a folder's (above), then a redirect to the file's signed link: the
  // browser downloads it from the bucket, with R2's own ranges, ETag and 304. Only a file the listing shows (or the scene's
  // layout.json, as a folder serves it)
  async function r2Send(req, res, segs) {
    const name = segs[0], rel = segs.slice(1).join('/');
    const find = s => (!s ? null : rel === LAYOUT ? (s.layout ? { at: s.layout.mtimeMs } : null) : s.files.find(f => f.path === rel));
    let f = find(await r2Scene(name));
    if (!f && Date.now() - RC.at > 1000) f = find(await r2Scene(name, true));
    if (!f) return plain(res, 404, 'Not found');
    res.writeHead(302, { Location: RX.getLink(okey(name, rel), { at: f.at }), 'Cache-Control': 'no-store', 'Content-Length': 0 });
    res.end();
  }
  // a layout saved into the bucket: the old one copied into .history/ first (unless the newest copy there is it already: a
  // save that failed after copying, tried again, adds none), then layout.json put whole (an object lands whole: never half
  // written), and only once that went in the oldest copies past 20 deleted (a save that keeps failing never costs history)
  async function r2WriteLayout(name, text) {
    const key = okey(name, LAYOUT), old = await RX.stat(key);
    let kept = [];
    if (old) {
      kept = (await RX.listAll(okey(name, '.history/'))).keys.filter(o => /\/\.history\/layout-[^/]+\.json$/.test(o.key)).sort((a, b) => (a.key < b.key ? -1 : a.key > b.key ? 1 : 0));
      const last = kept[kept.length - 1];
      if (!last || last.etag !== old.etag || last.size !== old.size) {
        let h = okey(name, `.history/layout-${new Date().toISOString().replace(/:/g, '-')}.json`);
        if (h === RC.hist) { await new Promise(r => setTimeout(r, 2)); h = okey(name, `.history/layout-${new Date().toISOString().replace(/:/g, '-')}.json`); }
        RC.hist = h;
        await RX.copy(key, h);
        kept.push({ key: h });
      }
    }
    await RX.put(key, Buffer.from(text), { type: 'application/json' });
    r2Forget();
    if (kept.length > HISTORY) await RX.delMany(kept.slice(0, kept.length - HISTORY).map(o => o.key)).catch(err => log(`scenes: ${name}: the oldest layouts in .history/ stay for now (${err.message})`));
    const st = await RX.stat(key);
    return { at: st ? st.at : Date.now(), bytes: st ? st.size : Buffer.byteLength(text), sig: st ? sigR2(st) : '' };
  }
  // a scene made: a hidden marker object keeps it in the listing while it is empty (MARKER, a dot file: never listed)
  async function r2Make(name) {
    const all = await r2All(true);
    if (all.length >= MAX_SCENES) return 'full';
    if (all.some(x => x.name === name) || (await RX.list(okey(name), { max: 1 })).keys.length || await RX.stat(R2C.prefix + name)) return 'exists';
    const r = await RX.put(okey(name, MARKER), Buffer.alloc(0), { ifNoneMatch: true });
    r2Forget();
    return r.exists ? 'exists' : 'made';
  }

  // an upload with R2 (POST .../file and .../sound): the scene's objects looked at for what stands in the way (as a folder's
  // files would be), the body received into the relay's temporary folder (counted against --max-upload as it comes), a
  // sound made MP3 there by ffmpeg (from the body, or with ?from=<path> from a file of the scene fetched from the bucket),
  // then put into the bucket whole (If-None-Match: * unless replace=1: of two uploads of one new name the second is told
  // 409). Nothing is left behind: the temporary files go, and a body cut short never reaches the bucket
  async function r2Listing(name) {   // every object of the scene by its path in it, and how many a listing shows
    const base = okey(name), rels = new Map((await RX.listAll(base, { limit: R2_LIMIT })).keys.map(o => [o.key.slice(base.length), o]));
    return { rels, n: [...rels.keys()].filter(r => listable(r) && r !== LAYOUT && r !== LISTING).length };
  }
  function r2InTheWay(L, want, replace) {   // [status, error] or null
    if ([...L.rels.keys()].some(r => r.startsWith(want.rel + '/'))) return [409, 'there is a folder by that name'];
    for (let i = 1; i < want.segs.length; i++) if (L.rels.has(want.segs.slice(0, i).join('/'))) return [409, 'a file stands where a folder of the path should be'];
    const there = L.rels.has(want.rel);
    if (there && !replace) return [409, 'there is a file by that name (replace=1 replaces it)'];
    if (!there && L.n >= MAX_FILES) return [507, `a scene holds at most ${MAX_FILES} files: this one is full`];
    return null;
  }
  async function r2Upload(req, res, url, name, want, sound) {
    const no = (status, error, extra) => answerEarly(req, res, status, { error }, extra);
    const replace = url.searchParams.get('replace') === '1', from = url.searchParams.get('from');
    const L = await r2Listing(name), stop = r2InTheWay(L, want, replace);
    if (stop) return no(...stop);
    let src = null;
    if (from !== null) {
      src = listable(from) && from !== LAYOUT && from !== LISTING ? L.rels.get(from) || null : null;
      if (!src) return no(400, 'from=<the path of a sound already in this scene>: there is no such file');
      if (src.size > capOf(want)) return no(413, bigFor(want));
    } else if (+req.headers['content-length'] > capOf(want)) return no(413, bigFor(want));
    if (sound && FF.running >= FF_MAX) return answerEarly(req, res, 429, { error: `${FF_MAX} sounds are being made already: try again in a few seconds`, retry: 5 }, { 'Retry-After': '5', 'Access-Control-Expose-Headers': 'Retry-After' });
    // (each upload through the relay is held whole in its temporary folder before it goes into the bucket: a few at once,
    // so the container's disk is never filled by them; pages send most files straight into the bucket anyway)
    if (UPR.running >= UPR_MAX) return answerEarly(req, res, 429, { error: `${UPR_MAX} uploads are on their way through the relay already: try again in a few seconds`, retry: 5 }, { 'Retry-After': '5', 'Access-Control-Expose-Headers': 'Retry-After' });
    if (sound) FF.running++;
    UPR.running++;
    let tmp = '', answer = null;
    try {
      tmp = await fs.promises.mkdtemp(path.join(os.tmpdir(), 'relay-r2-'));
      answer = await r2UploadJob(req, { name, want, replace, there: L.rels.has(want.rel), sound, src, tmp });
    } finally {
      UPR.running--;
      if (sound) FF.running--;
      if (tmp) await fs.promises.rm(tmp, { recursive: true, force: true }).catch(() => {});
    }
    if (answer) answerEarly(req, res, ...answer);
  }
  async function r2UploadJob(req, { name, want, replace, there, sound, src, tmp }) {
    const into = path.join(tmp, 'in'), t0 = Date.now();
    let n = 0;
    if (src) {
      req.resume();   // (a body sent with from= is not wanted)
      const g = await RX.getFile(src.key, into, MAX_UPLOAD);
      if (!g) return [400, { error: 'from=: that file is not in the bucket any more' }];
      if (g.over) return [413, { error: TOO_BIG }];
      n = g.bytes;
    } else {
      const got = await receive(req, into, capOf(want));
      if (got.over) return [413, { error: bigFor(want) }];
      if (got.cut) { log(`scenes: ${name}: an upload of ${want.rel} was cut short (${got.n} bytes came)`); return null; }
      if (got.err) {
        log(`scenes: ${name}: could not take ${want.rel} (${got.err.code || got.err.message})`);
        return [got.err.code === 'ENOSPC' ? 507 : 500, { error: 'cannot hold the file on its way (' + (got.err.code || 'error') + ')' }];
      }
      n = got.n;
    }
    let out = into, how = '';
    if (sound) {
      out = path.join(tmp, 'out.mp3');
      const t1 = Date.now(), r = await ffmpeg(into, out);
      const size = (await lstatOf(out))?.size || 0, said = ffSaid(r.err, [into, out, tmp]);
      const fail = (status, error, why) => { log(`scenes: ${name}: no MP3 for ${want.rel} (${why}${said ? ': ' + said : ''})`); return [status, { error }]; };
      if (r.late) return fail(500, `making the MP3 took more than ${OPT['ffmpeg-limit']} s`, 'stopped after ' + OPT['ffmpeg-limit'] + ' s');
      if (!r.ran) return fail(500, 'ffmpeg did not run', r.why);
      if (r.code !== 0) return fail(422, 'ffmpeg could not make an MP3 of it (is it a sound?)', r.sig ? 'ffmpeg ended by ' + r.sig : 'ffmpeg exit ' + r.code);
      if (!size) return fail(422, 'ffmpeg made nothing of it (is it a sound?)', 'an empty MP3');
      how = ` as a mono MP3 (${mb(n)} ${src ? 'from ' + src.key.slice(okey(name).length) : 'given'}, ffmpeg ${((Date.now() - t1) / 1000).toFixed(1)} s)`;
    }
    const size = (await fs.promises.stat(out)).size, key = okey(name, want.rel);
    const p = await RX.put(key, { path: out, size }, { type: typeOf(want.rel), ifNoneMatch: !replace });
    if (p.exists) return [409, { error: 'there is a file by that name (replace=1 replaces it)' }];
    r2Forget();
    const st = await RX.stat(key);
    log(`scenes: ${name}: wrote ${want.rel} into the bucket (${mb(size)} in ${((Date.now() - t0) / 1000).toFixed(1)} s)${how}${there ? ', replacing it' : ''}`);
    if (st) sceneTold(name, want.rel, async () => sigR2(st));
    return [200, { ok: true, path: want.rel, bytes: size, at: st ? st.at : Date.now() }];
  }

  // POST /api/scenes/<name>/put?path=&size=[&replace=1] (R2): a signed link for the page to upload that file straight into
  // the bucket, after the same checks as an upload through the relay: { url, headers, path, expires } (a PUT with exactly
  // those headers and a body of that size: its type, length and, unless replace=1, If-None-Match: * signed; or only its
  // type, when the bucket refused the others signed at the start: DIRECT). POST .../done?path=[&size=]: the page says it
  // has; the relay looks (there, of the size said, within --max-upload: else 400, or 413), tells the watchers at once and
  // answers as an upload does ({ ok, path, bytes, at }). An object past --max-upload is removed only when it came by a link
  // this relay gave for it, signed without its length (else it is left: it came another way, such as r2sync)
  const PENDING = new Map();   // the links given (key -> { size, at, sign }) for an hour
  // what the bucket does with the upload links (tried at the start: r2PutCheck): sign 'all' (type, length, If-None-Match),
  // 'type' (the type alone), 'off' (it refused both: pages send their files through the relay); said: the line it logged
  const DIRECT = { sign: 'all', said: '', inm: true };
  async function direct(req, res, url, name, what) {
    req.resume();   // (no body is wanted)
    const no = (status, error) => json(res, status, { error });
    if (!R2C) return no(501, 'uploads straight into the storage are for scenes kept in R2 (--scenes r2): send the file to .../file here');
    if (!SAVE) return no(403, NO_SAVE);
    if (what === 'put' && DIRECT.sign === 'off') return no(501, 'the bucket refused this relay\'s upload links when it started: send the file to .../file here');
    if (!(await KEPT.where(name))) return no(404, 'no such scene');
    const want = uploadPath(url.searchParams.get('path'));
    if (want.error) return no(400, want.error);
    const key = okey(name, want.rel), sizeQ = url.searchParams.get('size'), size = sizeQ === null ? null : Number(sizeQ);
    if (size !== null && !(Number.isInteger(size) && size >= 0)) return no(400, 'size=<the file\'s size in bytes>');
    if (what === 'put') {
      if (size === null) return no(400, 'size=<the file\'s size in bytes> is needed');
      if (size > capOf(want)) return no(413, bigFor(want));
      const replace = url.searchParams.get('replace') === '1', stop = r2InTheWay(await r2Listing(name), want, replace);
      if (stop) return no(...stop);
      const sign = DIRECT.sign === 'type' ? 'type' : 'all', link = RX.putLink(key, { type: typeOf(want.rel), size, replace, expires: PUT_TTL, sign }), now = Date.now();
      for (const [k, v] of PENDING) if (now - v.at > PUT_TTL * 1000 || PENDING.size > 10000) PENDING.delete(k);
      PENDING.set(key, { size, at: now, sign });
      return json(res, 200, { url: link.url, headers: link.headers, path: want.rel, expires: PUT_TTL });
    }
    const st = await RX.stat(key), pend = PENDING.get(key), said = size !== null ? size : pend?.size;
    if (!st) return no(400, `nothing came to ${want.rel}`);
    if (st.size > capOf(want)) {
      // (by a link of ours: given for this path within the hour, the object put since (R2's clock a little off allowed),
      // its length not signed. A link with its length signed never lands a body past --max-upload: such an object came
      // another way, and is not the relay's to remove)
      if (pend && pend.sign === 'type' && st.at >= pend.at - 120000 && Date.now() - pend.at <= PUT_TTL * 1000) {
        await RX.del(key); r2Forget(); PENDING.delete(key);
        log(`scenes: ${name}: removed ${want.rel} (${mb(st.size)} came straight into the bucket by its link: more than ${capOf(want) < MAX_UPLOAD ? capWord(want) + ' takes' : '--max-upload'})`);
      } else log(`scenes: ${name}: ${want.rel} in the bucket is ${mb(st.size)}, more than ${capOf(want) < MAX_UPLOAD ? capWord(want) + ' takes' : '--max-upload'}: left there (it did not come by a link of this relay's)`);
      return no(413, bigFor(want));
    }
    if (said !== undefined && st.size !== said) return no(400, `${want.rel} holds ${st.size} bytes, not the ${said} said`);
    PENDING.delete(key); r2Forget();
    log(`scenes: ${name}: ${want.rel} came straight into the bucket (${mb(st.size)})`);
    sceneTold(name, want.rel, async () => sigR2(st));
    json(res, 200, { ok: true, path: want.rel, bytes: st.size, at: st.at });
  }

  // the start with R2: the keys must list the bucket. Settings that cannot work (keys refused, no such bucket, no such
  // address) stop it, saying what is wrong; a bucket that does not answer now (a 5xx, too many requests, no answer: R2 or
  // the way to it away for a moment) does not: the relay starts (its rooms never need the bucket), the scenes answer 502
  // until the bucket answers, and it is asked again in the background (R2UP), then checked as at a start. --r2-check also
  // checks the bucket's CORS rule and its upload links, and stops there
  const R2UP = { ok: false, t: 0, n: 0 };
  const r2Passing = err => !(err instanceof R2Error) || (!err.status ? err.code !== 'ENOTFOUND' : err.status >= 500 || err.status === 408 || err.status === 429);
  const r2Refused = err => {
    const b = R2C.bucket, code = err.code ? ' ' + err.code : '';
    if (!err.status) return `--scenes r2: could not reach ${R2C.host} (${err.code || 'no answer'}): check R2_ACCOUNT_ID (and R2_JURISDICTION for a bucket made in a jurisdiction), and that this machine reaches the internet`;
    if (err.status === 404) return `--scenes r2: there is no bucket ${b} there (R2_BUCKET; a bucket made with a jurisdiction such as eu needs R2_JURISDICTION=eu)`;
    if (err.status === 401 || err.status === 403) return `--scenes r2: R2 refused the keys (${err.status}${code}): check R2_ACCESS_KEY_ID and R2_SECRET_ACCESS_KEY, and that the API token may read and write the bucket ${b}`;
    return `--scenes r2: the bucket ${b} answered ${err.status}${code}: try again in a moment`;
  };
  async function r2Ready() {
    try { await RX.list(R2C.prefix, { max: 1 }); R2UP.ok = true; } catch (err) {
      if (OPT['r2-check'] || !r2Passing(err)) { console.log(r2Refused(err)); process.exit(1); }
      console.log(r2Refused(err).replace(/: try again in a moment$/, '') + `\n--scenes r2: the relay starts all the same (its rooms do not need the bucket): the scenes answer 502 until the bucket answers, and it is asked again every 30 s`);
      r2Again();
      return;
    }
    if (!OPT['r2-check']) return;
    console.log(`--r2-check: the keys may list the bucket ${R2C.bucket}${R2C.prefix ? ' (under ' + R2C.prefix + ')' : ''} at ${R2C.host}`);
    const ok = await r2CorsCheck(), ok2 = await r2PutCheck();
    console.log(ok && ok2 ? '--r2-check: all is well' : '--r2-check: see above');
    process.exit(ok && ok2 ? 0 : 1);
  }
  // the bucket asked again until it answers (after 5 s, then every 30 s; R2_RETRY seconds for the tests), then its CORS
  // rule and upload links checked as at a start; settings it refuses then are said and the asking stops
  function r2Again() {
    clearTimeout(R2UP.t);
    R2UP.t = setTimeout(async () => {
      try { await RX.list(R2C.prefix, { max: 1 }); } catch (err) {
        if (!r2Passing(err)) { log(r2Refused(err)); return; }
        if (++R2UP.n === 1 || R2UP.n % 10 === 0) log(`scenes: the bucket ${R2C.bucket} still does not answer (${err.status ? err.status + (err.code ? ' ' + err.code : '') : err.code || 'no answer'}): asked again every 30 s`);
        return r2Again();
      }
      R2UP.ok = true;
      log(`scenes: the bucket ${R2C.bucket} answers now`);
      r2Checks().catch(err => log('scenes: ' + err.message));
    }, (R2UP.n ? 30 : 5) * 1000 * (+process.env.R2_RETRY > 0 ? +process.env.R2_RETRY / 30 : 1));
    R2UP.t.unref?.();
  }
  const r2Checks = async () => { await r2CorsCheck(); await r2PutCheck(); };
  // what the bucket says to an upload link as the pages get one, tried on a hidden object at the top of the prefix (removed
  // again): a PUT with its type, length and If-None-Match: * signed, then the same again (refused: one is there). Taken:
  // the pages' links are so (DIRECT.sign 'all'). Refused (403, 400: a store that will not take those headers signed): a
  // link with only its type signed, as Cloudflare's own documents show ('type'; the relay then checks each upload's size
  // when told it is there). Both refused: pages send their files through the relay ('off'). A second PUT taken means the
  // bucket ignores If-None-Match (said: two uploads of one new name at the same moment could then overwrite each other).
  // No answer: left as it was. With --scenes-readonly there are no uploads to check. True when the pages' links work
  // (If-None-Match ignored is said, not counted: only two uploads of one name at one moment could meet it)
  async function r2PutCheck() {
    if (!SAVE) return true;
    const key = R2C.prefix + '.put-check-' + crypto.randomBytes(5).toString('hex'), body = Buffer.from('studio upload check'), type = 'application/octet-stream';
    const tryLink = async sign => {
      const l = RX.putLink(key, { type, size: body.length, sign, expires: 300 });
      const a = await RX.byLink('PUT', l.url, l.headers, body);
      const b = a.status >= 200 && a.status < 300 ? await RX.byLink('PUT', l.url, l.headers, body) : null;
      return { a, b };
    };
    let r = await tryLink('all'), sign = 'all';
    if (r.a.status === 403 || r.a.status === 400) { sign = 'type'; r = await tryLink('type'); }
    await RX.del(key).catch(() => {});
    const took = r.a.status >= 200 && r.a.status < 300, how = x => (x.status ? x.status + (x.code ? ' ' + x.code : '') : x.code || 'no answer');
    let said;
    if (!r.a.status || r.a.status >= 500) { said = `R2 upload links: not checked (the bucket answered ${how(r.a)}): pages upload straight into it, and through the relay if it refuses them`; }
    else if (!took) { DIRECT.sign = 'off'; said = `R2 upload links: the bucket refused them (${how(r.a)}), even with only their type signed: pages send their files through the relay (each held in a temporary folder on the way)`; }
    else {
      DIRECT.sign = sign; DIRECT.inm = !(r.b && r.b.status >= 200 && r.b.status < 300);
      said = `R2 upload links: ${sign === 'all' ? 'taken with their type, length and If-None-Match signed' : 'taken with only their type signed (the bucket refused their length and If-None-Match signed): the relay checks each upload\'s size when the page says it is there'}` +
        (DIRECT.inm ? `; a second upload to the same new name refused (${how(r.b)})` : '; the bucket did NOT refuse a second upload to the same new name (If-None-Match ignored): two uploads of one new name at the same moment could overwrite each other');
    }
    if (said !== DIRECT.said) { DIRECT.said = said; console.log(said); }
    return took;
  }
  // the bucket's CORS rule as a browser meets it: preflights (unsigned: any keys may ask) for a page at the app's origin that
  // downloads with a range and uploads, and for one sent through the relay's redirect from another origin (Origin: null);
  // and the rule itself, where these keys may read it (an Object Read & Write token may not). Said in the log; true when a
  // page can download and upload
  async function r2CorsCheck() {
    const origin = ORIGINS.size ? [...ORIGINS][0] : APP_ORIGIN, probe = R2C.prefix + '.cors-check';
    const allowed = r => r.status >= 200 && r.status < 300 && ['*', origin].includes(r.headers['access-control-allow-origin']);
    const [g, p, n] = await Promise.all([RX.preflight(probe, origin, 'GET', 'range'), RX.preflight(probe, origin, 'PUT', 'content-type,if-none-match'), RX.preflight(probe, 'null', 'GET', '')]);
    let rules = null;
    try { rules = await RX.cors(); } catch { /* said as unreadable */ }
    const none = Array.isArray(rules) && !rules.length;
    const missing = Array.isArray(rules) && rules.length ? ['ETag', 'Content-Length', 'Content-Range', 'Accept-Ranges'].filter(h => !rules.some(r => r.expose.some(e => e === '*' || e.toLowerCase() === h.toLowerCase()))) : [];
    const yes = x => (x ? 'yes' : 'NO'), ok = allowed(g) && allowed(p) && !none && !missing.length;
    console.log(`R2 CORS (as a page at ${origin} meets it): download with a range ${yes(allowed(g))}, upload ${yes(allowed(p))}; ` +
      `a page sent there by the relay's redirect from another origin (Origin: null) ${allowed(n) ? 'yes' : 'no (only an older studio needs that)'}; ` +
      (rules === null ? 'the rule itself cannot be read with these keys: check in the dashboard that it exposes ETag, Content-Length, Content-Range and Accept-Ranges'
        : none ? 'the bucket has no CORS rule' : missing.length ? `the rule does not expose ${missing.join(', ')}` : 'it exposes ETag, Content-Length, Content-Range and Accept-Ranges'));
    if (!ok) console.log('R2 CORS: paste the rule in relay/README.md ("Scenes in Cloudflare R2") into the bucket\'s Settings, CORS policy');
    return ok;
  }
  // ---- converting a video (relay/api/video.mjs): made here, once everything it uses is ready
  const { videoJob, videoStart } = makeVideoApi({ OPT, log, R2C, SAVE, MAX_UPLOAD, FFMPEG, VIDEO, RX, KEPT, FF, FF_FORMATS, NO_SAVE, TOO_BIG, ffSaid, folderRoom, lstatOf, mb, okey, place,
    r2Forget, r2InTheWay, r2Listing, receive, sceneTold, sigR2, tmpName, unmake });
  // /api/scenes/... and /api/prefabs (the paths api() hands this family); a longer path under /api/prefabs is 404, as api()
  // answered it
  // (file: GET /scenes/<name>/<path>, which request() hands it; stop: every page's change stream ended and every conversion
  // stopped as the relay stops; RX, storeSays: the bucket and its words, which the notes, the nets and the bench use; KEPT,
  // R2UP, r2Ready, r2Checks: the start's checks and lines)
  return { prefix: ['/api/scenes', '/api/prefabs'], routed: true, handle, file: sceneFile, stop() { for (const res of SW.clients) res.end(); for (const p of FF.procs) p.kill('SIGKILL'); },
    RX, storeSays, KEPT, R2UP, r2Ready, r2Checks };
}
