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
//             model's textures and the previews, by what they show: no 8 x 8 block's mean off by more than 24 of 255),
//             then scan.mjs --check; exits 1 when not
//   --only    builds only those parts' models and pictures into the folder (while working on them; no layout, no sounds)
//   --out     builds into another folder (the listings, examples/index.json and files.json, are then left alone)
//   --sheet   also writes a contact sheet of every part's picture (for looking at them in one go)
// Budgets (it stops when one is passed): every model under 30,000 triangles and the room under 250,000 as placed, its
// pictures at most 1,024 px, the folder under 6 MB.
// Needs Playwright with a Chromium build (as tools/smoke.mjs; PLAYWRIGHT_MODULE and CHROMIUM_PATH as there) and the font
// files FONTS names (Liberation Sans Bold Italic and DejaVu Sans Bold: on Debian and Ubuntu fonts-liberation and
// fonts-dejavu-core).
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

// ---- the font files whose own outlines the 3D letters are made of (kit.js XP.FF, XP.textShapes): asked of fontconfig,
// else looked for in the usual folders; only a file of that very name will do, since fontconfig answers a missing font
// with a stand-in
const FONTS = { 'LiberationSans-BoldItalic': 'Liberation Sans:bold:italic', 'DejaVuSans-Bold': 'DejaVu Sans:bold' };
const PACKAGES = 'Debian and Ubuntu: fonts-liberation and fonts-dejavu-core';
const fontFile = name => {
  try { const f = execFileSync('fc-match', ['-f', '%{file}', FONTS[name]], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim(); if (path.basename(f) === name + '.ttf' && fs.existsSync(f)) return f; } catch {}
  const look = (d, depth) => { let es = []; try { es = fs.readdirSync(d, { withFileTypes: true }); } catch { return null; } for (const e of es) { if (e.isFile() && e.name === name + '.ttf') return path.join(d, e.name); } for (const e of es) { if (e.isDirectory() && depth < 4) { const f = look(path.join(d, e.name), depth + 1); if (f) return f; } } return null; };
  for (const d of ['/usr/share/fonts', '/usr/local/share/fonts', path.join(os.homedir(), '.local/share/fonts'), path.join(os.homedir(), '.fonts'), '/Library/Fonts', path.join(os.homedir(), 'Library/Fonts'), 'C:\\Windows\\Fonts']) { const f = look(d, 0); if (f) return f; }
  return null;
};
const fontFiles = {};
for (const n of Object.keys(FONTS)) { const f = fontFile(n); if (f) fontFiles[n] = f; else fail(`no font file ${n}.ttf here (${PACKAGES})`); }
if (process.exitCode) { if (check) fs.rmSync(out, { recursive: true, force: true }); process.exit(); }
console.log('the letters from ' + Object.values(fontFiles).map(f => `${f} (${fs.statSync(f).size} bytes)`).join(', '));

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
  const ALLOW = [/^tools\/studio\/xp\/[\w./-]+\.(html|js)$/, /^tools\/studio\/vendor\/GLTF(Exporter|Loader)\.js$/, /^three\.min\.js$/];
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
    built.set(p.name, { file: r.file, glb, pic, info: I });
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
// previews) by what they show: the same size, and no 8 x 8 block's mean off by more than PIC_TOL of 255 in a channel.
// (Chromium's text drawing and its JPEG and PNG encoders change between its versions: 8 December 2026, against the build
// of 15 November, every texture's bytes had changed, by up to 2 %, and the pictures differed by at most 13 in a block.)
const PIC_TOL = 24;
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
        let worst = 0;
        // (colours weighed by their alpha, so a see-through pixel's colour counts as little as it shows)
        const at = (D, j, c) => (c === 3 ? D[j + 3] : D[j + c] * D[j + 3] / 255);
        for (let by = 0; by < H; by += 8) for (let bx = 0; bx < W; bx += 8) for (let c = 0; c < 4; c++) {
          let s = 0, k = 0;
          for (let y = by; y < Math.min(H, by + 8); y++) for (let x = bx; x < Math.min(W, bx + 8); x++, k++) { const j = (y * W + x) * 4; s += at(X.data, j, c) - at(Y.data, j, c); }
          worst = Math.max(worst, Math.abs(s / k));
        }
        return worst;
      }, [mime, a.toString('base64'), b.toString('base64')])]);
    }
  } finally { await br.close(); }
  return res;
};
const scan = extra => execFileSync(process.execPath, [path.join(REPO, 'tools/studio/scan.mjs'), EXAMPLES, ...extra], { stdio: 'inherit' });
if (check) {
  const here = path.join(EXAMPLES, SCENE), pairs = [];
  let stale = 0;
  for (const [rel, b] of files) {
    const f = path.join(here, ...rel.split('/'));
    if (!fs.existsSync(f)) { console.log(`MISSING ${rel}`); stale++; continue; }
    const d = differ(rel, fs.readFileSync(f), b);
    if (d.why) { console.log(`NOT CURRENT ${rel} (${d.why})`); stale++; } else pairs.push(...d.pics);
  }
  const walk = (d, rel) => fs.existsSync(d) ? fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(path.join(d, e.name), rel + e.name + '/') : [rel + e.name]) : [];
  for (const rel of walk(here, '')) if (!files.has(rel) && rel !== 'files.json') { console.log(`NOT MADE ${rel} (a fresh build has no such file)`); stale++; }
  fs.rmSync(out, { recursive: true, force: true });
  let most = 0;
  for (const [name, r] of await comparePics(pairs)) {
    if (typeof r === 'string') { console.log(`NOT CURRENT ${name}: ${r}`); stale++; continue; }
    most = Math.max(most, r);
    if (r > PIC_TOL) { console.log(`NOT CURRENT ${name}: an 8 x 8 block of it differs by ${r.toFixed(1)} of 255 (at most ${PIC_TOL})`); stale++; }
  }
  console.log(`the pictures: ${pairs.length} not the same bytes, compared by what they show; the most an 8 x 8 block differs: ${most.toFixed(1)} of 255 (at most ${PIC_TOL})`);
  try { scan(['--check']); } catch { stale++; }
  if (stale) { console.log(`examples/${SCENE} is not current: run node tools/studio/xp/make.mjs`); process.exitCode = 1; }
  else console.log(`examples/${SCENE} is current`);
} else if (!only && !process.exitCode && out === path.join(EXAMPLES, SCENE)) scan([]);   // (a build into another folder leaves the listings alone)
if (process.exitCode) console.log('something failed (above)');
