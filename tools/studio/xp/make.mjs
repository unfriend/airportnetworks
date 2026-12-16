// node tools/studio/xp/make.mjs [--check] [--only <part,part>] [--out <folder>] [--sheet <file.png>]
// Makes the Bliss XP room, the studio's first example scene (examples/bliss-xp/; tools/studio/xp/README.md): every
// component of the video "Bliss (Windows XP)" as a model of our own, built in headless Chromium by the generator's page
// (page.html: three.js r128, its own GLTFExporter and GLTFLoader, kit.js and parts/*.js), written as a binary glTF with
// its clips, read back, checked and pictured for the studio's Add pane (previews/<the model's path>.jpg, 256 px); its
// sounds synthesised here (sounds.mjs: mono 16-bit WAV); its layout.json (layout.mjs); then examples/index.json and
// examples/bliss-xp/files.json by tools/studio/scan.mjs. Deterministic: run it again and nothing changes; under another
// Chromium only the pictures' bytes change (its text drawing and its JPEG and PNG encoders), never the geometry, the
// clips, the layout or the sounds (the 3D letters are read from the font files' own outlines, FONTS). When a check or a
// budget fails nothing is written (the folder keeps the last good build).
//   --check   builds into a temporary folder and says whether examples/bliss-xp is current (the same files; layout.json,
//             the sounds and every model's glTF, geometry and clips byte for byte; the pictures the browser paints, a
//             model's textures and the previews, by what they show: in no channel a mean off by more than 16 of 255
//             over an 8 x 8 block, 8 over a 32 x 32 block or 2 over the whole picture, PIC_TOL), then scan.mjs --check;
//             exits 1 when not
//   --only    builds only those parts' models and pictures into the folder (while working on them; no layout, no sounds)
//   --out     builds into another folder (the listings, examples/index.json and files.json, are then left alone)
//   --sheet   also writes a contact sheet of every part's picture (for looking at them in one go)
// Budgets (it stops when one is passed): every model under 30,000 triangles and the room under 250,000 as placed, its
// pictures at most 1,024 px, the folder under 6 MB.
// Needs Playwright with a Chromium build (as tools/smoke.mjs; PLAYWRIGHT_MODULE and CHROMIUM_PATH as there). The font
// files FONTS names (the 3D letters' Liberation Sans Bold Italic 2.1.5 and DejaVu Sans Bold 2.37, and the faces the
// pictures' text is drawn in, kit.js XP.FACES; FONTS' `made`) are vendored beside it (tools/studio/xp/fonts/, with their
// licences: M1, 8 December 2026), so no fonts need be installed.
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { layoutText } from '../../../relay/scenes.mjs';
import { makeSounds } from './sounds.mjs';
import { makeLayout } from './layout.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url)), REPO = path.resolve(HERE, '../../..');
const SCENE = 'bliss-xp', EXAMPLES = path.join(REPO, 'examples');
const LIMIT = { tris: 30000, room: 250000, tex: 1024, folder: 6 << 20 };
const args = process.argv.slice(2), opt = k => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : null; };
const check = args.includes('--check'), only = opt('--only') ? opt('--only').split(',') : null, sheet = opt('--sheet');
const out = check ? fs.mkdtempSync(path.join(os.tmpdir(), 'bliss-xp-')) : path.resolve(opt('--out') || path.join(EXAMPLES, SCENE));
const fail = m => { console.log('FAIL ' + m); process.exitCode = 1; };

// ---- the font files: those whose own outlines the 3D letters are made of (kit.js XP.FF, XP.textShapes; `letters`) and
// the faces the pictures' text is drawn in (kit.js XP.FACES, loaded into the page as web fonts), each the vendored copy in
// fonts/ (M1, 8 December 2026: until then the letters' files were asked of fontconfig or looked for in the system's font
// folders and the text was drawn in the machine's fonts, so the check failed on a machine without them; fonts/README.md
// says where they came from and their licences), never the system's. `made` is the file the room was made from
// (MADE_WITH): another file (another version of the font, put in fonts/ on purpose) may give other letters or text, so a
// run says which file it read and whether it is that one, and --check names a letters' file beside a model with letters
// whose geometry differs.
const FONTS = {
  'LiberationSans-BoldItalic': { letters: 1, made: { version: 'Version 2.1.5', bytes: 409108, sha256: 'c80fa7f2ffa0e01d4d8dcd6a6d1e43eda665222d1b4db597dde1174c456006cf' } },
  'DejaVuSans-Bold': { letters: 1, made: { version: 'Version 2.37', bytes: 708920, sha256: '5c1247acef7f2b8522a31742c76d6adcb5569bacc0be7ceaa4dc39dd252ce895' } },
  'DejaVuSans': { made: { version: 'Version 2.37', bytes: 759720, sha256: 'ae7b7855e115a5966d8b1b3f80f254ccc117ec86f9965e202ee2940453837280' } },
  'DejaVuSansMono': { made: { version: 'Version 2.37', bytes: 343140, sha256: 'c805f9436dbc268644c1d9584f01a601a653e028e08fd74b9b949f6cf8304d88' } },
  'DejaVuSansMono-Bold': { made: { version: 'Version 2.37', bytes: 334268, sha256: '3a3c502eeff669a231549e80df9f7c49de109bafe303170409e905d0b31a38fe' } },
  'LiberationSans-Bold': { made: { version: 'Version 2.1.5', bytes: 414568, sha256: '3973aa5054fb467dd5627245d3dc82e37bf16fe075756156a570455871351582' } },
  'LiberationSerif-Bold': { made: { version: 'Version 2.1.5', bytes: 370196, sha256: '9e66c25e20868756bf12eb24a520a4552727c9cd108f577f7ae33e3c0110e39c' } },
};
const FONT_DIR = path.join(HERE, 'fonts');
const MADE_WITH = "8 December 2026, Debian's fonts-liberation 1:2.1.5-3, fonts-dejavu-core 2.37-8 and fonts-dejavu-mono 2.37-8";
const fontFile = name => { const f = path.join(FONT_DIR, name + '.ttf'); return fs.existsSync(f) ? f : null; };
const fontFiles = {};
for (const n of Object.keys(FONTS)) { const f = fontFile(n); if (f) fontFiles[n] = f; else fail(`no font file ${n}.ttf in tools/studio/xp/fonts/ (vendored: fonts/README.md)`); }
if (process.exitCode) { if (check) fs.rmSync(out, { recursive: true, force: true }); process.exit(); }
// a TrueType file's version as its name table gives it (name 5, e.g. "Version 2.1.5")
const fontVersion = b => {
  try {
    let nt = -1;
    for (let i = 0, n = b.readUInt16BE(4); i < n; i++) if (b.toString('latin1', 12 + i * 16, 16 + i * 16) === 'name') nt = b.readUInt32BE(12 + i * 16 + 8);
    if (nt < 0) return 'no name table';
    const strs = nt + b.readUInt16BE(nt + 4);
    for (let i = 0, n = b.readUInt16BE(nt + 2); i < n; i++) {
      const r = nt + 6 + i * 12, pid = b.readUInt16BE(r), len = b.readUInt16BE(r + 8), off = strs + b.readUInt16BE(r + 10);
      if (b.readUInt16BE(r + 6) !== 5) continue;
      if (pid === 1) return b.toString('latin1', off, off + len).trim();
      const u = Buffer.from(b.subarray(off, off + len)); u.swap16(); return u.toString('utf16le').trim();
    }
  } catch {}
  return 'no version in its name table';
};
const fontSays = {}, fontOther = [];   // (each file as found here, against the one the room was made with)
for (const [n, f] of Object.entries(fontFiles)) {
  const b = fs.readFileSync(f), M = FONTS[n].made, same = crypto.createHash('sha256').update(b).digest('hex') === M.sha256;
  fontSays[n] = `${path.relative(REPO, f).split(path.sep).join('/')} (${fontVersion(b)}, ${b.length.toLocaleString('en-GB')} bytes: ${same ? 'the file the room was made with' : `not the file the room was made with, which was ${M.version} of ${M.bytes.toLocaleString('en-GB')} bytes, SHA-256 ${M.sha256.slice(0, 16)}...`})`;
  if (!same) fontOther.push(n);
}
const fontsFor = l => Object.keys(fontSays).filter(n => !FONTS[n].letters === !l).map(n => fontSays[n]).join(', ');
console.log('the 3D letters from ' + fontsFor(true));
console.log("the pictures' text in " + fontsFor(false));
if (fontOther.length) console.log(`NOTE ${fontOther.join(' and ')}: not the font file the room was made with (above; it was made ${MADE_WITH}), so its 3D letters or its pictures' text may come out otherwise`);

// ---- the page: served from the repository (only the generator, its libraries and three.js) and the font files
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const LAUNCH = { executablePath: process.env.CHROMIUM_PATH || undefined,
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--js-flags=--max-old-space-size=4096'] };
const browser = await chromium.launch(LAUNCH);
const built = new Map();
let pics = [];
try {
  const page = await browser.newPage();
  const logs = [];
  page.on('console', m => { if (m.type() === 'error') logs.push(m.text()); });
  page.on('pageerror', e => logs.push('page error: ' + e.message));
  const ALLOW = [/^tools\/studio\/xp\/[\w./-]+\.(html|js)$/, /^tools\/studio\/vendor\/GLTF(Exporter|Loader)\.js$/, /^(three\.min|three-r128\.min|three-r187\.min|three-compat)\.js$/, /^tools\/three\/pick\.js$/];
  await page.route('http://xp.local/**', route => {
    const p = decodeURIComponent(new URL(route.request().url()).pathname).slice(1), ff = /^xp-fonts\/([\w-]+)\.ttf$/.exec(p);
    if (ff) return fontFiles[ff[1]] ? route.fulfill({ contentType: 'font/ttf', body: fs.readFileSync(fontFiles[ff[1]]) }) : route.fulfill({ status: 404, body: 'not found' });
    if (!ALLOW.some(r => r.test(p)) || p.includes('..') || !fs.existsSync(path.join(REPO, p))) return route.fulfill({ status: 404, body: 'not found' });
    return route.fulfill({ contentType: p.endsWith('.html') ? 'text/html' : 'text/javascript', body: fs.readFileSync(path.join(REPO, p)) });
  });
  await page.goto('http://xp.local/tools/studio/xp/page.html');
  await page.waitForFunction(() => window.XP && XP.ready, null, { timeout: 30000 });
  await page.evaluate(() => XP.ready);
  const list = await page.evaluate(() => XP.list());
  if (only) for (const n of only) if (!list.some(p => p.name === n)) fail(`no part ${n} (the parts: ${list.map(p => p.name).join(', ')})`);
  for (const p of list) {
    if (only && !only.includes(p.name)) continue;
    const t0 = Date.now();
    let r;
    try { r = await page.evaluate(n => XP.make(n), p.name); } catch (e) { fail(`${p.name}: ${String(e.message).split('\n')[0]}`); continue; }
    const glb = Buffer.from(r.glb, 'base64'), pic = Buffer.from(r.pic, 'base64'), I = r.info;
    built.set(p.name, { file: r.file, glb, pic, info: I, fonts: r.fonts || [] });
    pics.push([p.name, r.pic]);
    const big = Math.max(0, ...I.tex.flat());
    console.log(`${p.name.padEnd(24)} ${r.file.padEnd(36)} ${String(Math.round(I.tris)).padStart(6)} tris ${String(I.draws).padStart(3)} draws ${(glb.length / 1024).toFixed(0).padStart(5)} KB` +
      `${I.tex.length ? ' tex ' + I.tex.map(t => t.join('x')).join(' ') : ''}${I.clips.length ? ' clips ' + I.clips.map(c => `${c.name} ${c.duration}s`).join(', ') : ''} (${Date.now() - t0} ms)`);
    if (I.tris > LIMIT.tris) fail(`${p.name}: ${Math.round(I.tris)} triangles (at most ${LIMIT.tris})`);
    if (big > LIMIT.tex) fail(`${p.name}: a picture of ${big} px (at most ${LIMIT.tex})`);
    if (pic.length > 200 << 10) fail(`${p.name}: its picture is ${pic.length} bytes (the studio takes at most 200 KB)`);
  }
  if (sheet) {
    const png = await page.evaluate(P => {
      const n = P.length, cols = Math.min(8, n), rows = Math.ceil(n / cols), s = 192, { cv, g } = XP.canvas(cols * s, rows * (s + 18));
      g.fillStyle = '#111'; g.fillRect(0, 0, cv.width, cv.height);
      return Promise.all(P.map(([name, b], i) => new Promise(res => { const im = new Image(); im.onload = () => { const x = (i % cols) * s, y = Math.floor(i / cols) * (s + 18); g.drawImage(im, x, y, s, s); XP.text(g, name, x + 4, y + s + 13, { size: 12, color: '#ddd' }); res(); }; im.src = 'data:image/jpeg;base64,' + b; }))).then(() => cv.toDataURL('image/png').split(',')[1]);
    }, pics);
    fs.mkdirSync(path.dirname(path.resolve(sheet)), { recursive: true });
    fs.writeFileSync(path.resolve(sheet), Buffer.from(png, 'base64'));
    console.log(`wrote the contact sheet ${path.resolve(sheet)}`);
  }
  for (const l of logs) fail('the page said: ' + l.slice(0, 300));
} finally { await browser.close(); }

// ---- the files
const files = new Map();   // path in the scene -> bytes
for (const [, b] of built) { files.set(b.file, b.glb); files.set(`previews/${b.file}.jpg`, b.pic); }
if (!only) {
  for (const s of makeSounds()) files.set(s.path, s.bytes);
  const info = Object.fromEntries([...built].map(([n, b]) => [n, Object.assign({ file: b.file }, b.info)]));
  const L = makeLayout(info, [...files.keys()]);
  for (const e of L.errors) fail('layout: ' + e);
  files.set('layout.json', Buffer.from(layoutText(L.layout)));
  const room = L.layout.objects.reduce((s, o) => s + ((built.get(L.partOf[o.file]) || {}).info || { tris: 0 }).tris, 0);
  const total = [...files.values()].reduce((s, b) => s + b.length, 0);
  console.log(`the room: ${L.layout.objects.length} objects, ${L.layout.cubes.length} cubes, ${L.layout.sounds.length} sounds, ${(L.layout.groups || []).length} groups, ${(L.layout.sequences || []).length} sequences; ${Math.round(room).toLocaleString('en-GB')} triangles as placed; ${files.size} files, ${(total / 1048576).toFixed(2)} MB`);
  if (room > LIMIT.room) fail(`the room has ${Math.round(room)} triangles as placed (at most ${LIMIT.room})`);
  if (total > LIMIT.folder) fail(`the folder is ${(total / 1048576).toFixed(2)} MB (at most 6 MB)`);
}
const write = (rel, bytes) => { const f = path.join(out, ...rel.split('/')); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, bytes); };
// (a build that failed writes nothing, so a good folder is never overwritten by a bad one; --check writes into its own
// temporary folder and compares)
const failed = !!process.exitCode && !check;
if (failed) console.log(`nothing written to ${out.startsWith(REPO + path.sep) ? path.relative(REPO, out) : out}: the build failed`);
else for (const [rel, b] of files) write(rel, b);
if (!only && !check && !failed) {
  // (files of an earlier build that this one no longer makes go)
  const walk = (d, rel) => fs.existsSync(d) ? fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(path.join(d, e.name), rel + e.name + '/') : [rel + e.name]) : [];
  for (const rel of walk(out, '')) if (!files.has(rel) && rel !== 'files.json') { fs.rmSync(path.join(out, ...rel.split('/'))); console.log(`removed ${rel} (no longer made)`); }
}

// ---- --check: the folder against this build. What Node makes (the layout, the sounds) byte for byte; a model's glTF (its
// nodes, meshes, materials, clips and accessors, the byte lengths and offsets left out) and every buffer view that is not a
// picture (its geometry and clips) byte for byte too; the pictures the browser paints and encodes (a model's textures, the
// previews) by what they show: the same size, and in no channel a mean off by more than PIC_TOL's, in 255ths, over an
// 8 x 8 block (a letter or a small mark changed: one letter of a window's text gives 93), a 32 x 32 block (a colour or a
// tint changed over a patch) or the whole picture (a tint over all of it). (Chromium's text drawing and its JPEG and PNG
// encoders change between its versions: 8 December 2026, against the build of 15 November, every texture's bytes had
// changed, by up to 2 %, and the pictures differed by at most 13.1 in an 8 x 8 block, 4.7 in a 32 x 32 block and 0.64
// over a whole picture.)
const PIC_TOL = [['an 8 x 8 block', 16], ['a 32 x 32 block', 8], ['the whole picture', 2]];
const glbParts = b => {
  if (b.length < 28 || b.readUInt32LE(0) !== 0x46546c67) return null;
  const jl = b.readUInt32LE(12), J = JSON.parse(b.subarray(20, 20 + jl).toString()), bin = b.subarray(28 + jl);
  const views = (J.bufferViews || []).map(v => bin.subarray(v.byteOffset || 0, (v.byteOffset || 0) + v.byteLength));
  const pics = new Map((J.images || []).filter(im => im.bufferView !== undefined).map(im => [im.bufferView, im.mimeType]));
  for (const v of J.bufferViews || []) { delete v.byteOffset; delete v.byteLength; }
  for (const v of J.buffers || []) delete v.byteLength;
  return { json: JSON.stringify(J), views, pics };
};
// why the folder's file is not this build's ('' when it is), and its pictures to compare by what they show
const differ = (rel, have, made) => {
  if (rel.endsWith('.jpg')) return { why: '', pics: have.equals(made) ? [] : [[rel, 'image/jpeg', have, made]] };
  if (!rel.endsWith('.glb')) return { why: have.equals(made) ? '' : 'not the same bytes', pics: [] };
  const A = glbParts(have), B = glbParts(made);
  if (!A || !B) return { why: 'not a binary glTF', pics: [] };
  if (A.json !== B.json) return { why: 'its glTF differs (nodes, meshes, materials, clips or accessors)', pics: [] };
  const pics = [];
  for (let i = 0; i < B.views.length; i++) {
    if (B.pics.has(i)) { if (!A.views[i].equals(B.views[i])) pics.push([`${rel} (its picture in buffer view ${i})`, B.pics.get(i), A.views[i], B.views[i]]); }
    else if (!A.views[i].equals(B.views[i])) return { why: `its geometry or clips differ (buffer view ${i})`, pics: [] };
  }
  return { why: '', pics };
};
// each pair of pictures decoded in the browser: [name, the worst block's difference] or [name, a reason]
const comparePics = async pairs => {
  if (!pairs.length) return [];
  const br = await chromium.launch(LAUNCH), res = [];
  try {
    const page = await br.newPage();
    for (const [name, mime, a, b] of pairs) {
      res.push([name, await page.evaluate(async ([mime, a, b]) => {
        const dec = async s => { const bm = await createImageBitmap(new Blob([Uint8Array.from(atob(s), c => c.charCodeAt(0))], { type: mime }), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }); const cv = new OffscreenCanvas(bm.width, bm.height), g = cv.getContext('2d'); g.drawImage(bm, 0, 0); return g.getImageData(0, 0, bm.width, bm.height); };
        const X = await dec(a), Y = await dec(b), W = X.width, H = X.height;
        if (W !== Y.width || H !== Y.height) return `${W} x ${H} px here, ${Y.width} x ${Y.height} in a fresh build`;
        // each channel's difference summed over the 8 x 8 blocks, the 32 x 32 blocks and the whole picture (colours
        // weighed by their alpha, so a see-through pixel's colour counts as little as it shows); the worst mean of each
        const at = (D, j, c) => (c === 3 ? D[j + 3] : D[j + c] * D[j + 3] / 255);
        const sizes = [8, 32, Math.max(W, H)], grids = sizes.map(s => { const nx = Math.ceil(W / s), n = nx * Math.ceil(H / s); return { s, nx, sum: new Float64Array(n * 4), k: new Uint32Array(n) }; });
        for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
          const j = (y * W + x) * 4;
          for (const G of grids) { const i = Math.floor(y / G.s) * G.nx + Math.floor(x / G.s); G.k[i]++; for (let c = 0; c < 4; c++) G.sum[i * 4 + c] += at(X.data, j, c) - at(Y.data, j, c); }
        }
        return grids.map(G => { let w = 0; for (let i = 0; i < G.k.length; i++) for (let c = 0; c < 4; c++) w = Math.max(w, Math.abs(G.sum[i * 4 + c] / G.k[i])); return w; });
      }, [mime, a.toString('base64'), b.toString('base64')])]);
    }
  } finally { await br.close(); }
  return res;
};
const scan = extra => execFileSync(process.execPath, [path.join(REPO, 'tools/studio/scan.mjs'), EXAMPLES, ...extra], { stdio: 'inherit' });
if (check) {
  const here = path.join(EXAMPLES, SCENE), pairs = [];
  // (a model whose letters are read from a font file: its messages name the file, which another version of the font changes)
  const lettersOf = new Map([...built.values()].filter(b => b.fonts.length).map(b => [b.file, b.fonts]));
  let stale = 0;
  for (const [rel, b] of files) {
    const f = path.join(here, ...rel.split('/'));
    if (!fs.existsSync(f)) { console.log(`MISSING ${rel}`); stale++; continue; }
    const d = differ(rel, fs.readFileSync(f), b);
    const letters = d.why && lettersOf.has(rel) ? `; its 3D letters are read from ${lettersOf.get(rel).map(n => fontSays[n]).join(' and ')}` : '';
    if (d.why) { console.log(`NOT CURRENT ${rel} (${d.why}${letters})`); stale++; } else pairs.push(...d.pics);
  }
  const walk = (d, rel) => fs.existsSync(d) ? fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(path.join(d, e.name), rel + e.name + '/') : [rel + e.name]) : [];
  for (const rel of walk(here, '')) if (!files.has(rel) && rel !== 'files.json') { console.log(`NOT MADE ${rel} (a fresh build has no such file)`); stale++; }
  fs.rmSync(out, { recursive: true, force: true });
  const most = PIC_TOL.map(() => 0);
  for (const [name, r] of await comparePics(pairs)) {
    if (typeof r === 'string') { console.log(`NOT CURRENT ${name}: ${r}`); stale++; continue; }
    r.forEach((v, i) => { most[i] = Math.max(most[i], v); });
    const over = PIC_TOL.map(([what, tol], i) => (r[i] > tol ? `${what} by ${r[i].toFixed(1)} of 255 (at most ${tol})` : '')).filter(Boolean);
    if (over.length) { console.log(`NOT CURRENT ${name}: it differs over ${over.join(', ')}`); stale++; }
  }
  console.log(`the pictures: ${pairs.length} not the same bytes, compared by what they show; the most they differ, in 255ths: ${PIC_TOL.map(([what, tol], i) => `${most[i].toFixed(1)} over ${what} (at most ${tol})`).join(', ')}`);
  try { scan(['--check']); } catch { stale++; }
  if (stale) { console.log(`examples/${SCENE} is not current: run node tools/studio/xp/make.mjs`); process.exitCode = 1; }
  else console.log(`examples/${SCENE} is current`);
} else if (!only && !process.exitCode && out === path.join(EXAMPLES, SCENE)) scan([]);   // (a build into another folder leaves the listings alone)
if (process.exitCode) console.log('something failed (above)');
