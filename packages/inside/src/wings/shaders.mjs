// The texts of the programs the wing `vienna` draws with, as the card is given them (dive3's D3.lean, which leaves out of a program what it does not use), in one small file: data/outside_sh.bin.
// Worked out while the story runs they take a headset some fifty milliseconds each: frames missed. The driver page builds the wing without the file, and what it made is written here, each text once.
//   node packages/inside/src/wings/shaders.mjs [--check]      after anything of the wing's materials changed (outer.mjs EDITS, dive3's sets); a text that is not in the file is worked out as before
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { bundle } from './bundle.mjs';
const here = path.dirname(fileURLToPath(import.meta.url)), root = path.join(here, '..', '..', '..', '..'), file = path.join(root, 'packages/inside/data/outside_sh.bin'), tool = f => import(pathToFileURL(path.join(root, 'tools/lib', f)).href);
// (the format of tools/forms/pack.mjs, D3F1: a head and nothing after it)
const pack = tables => { const head = Buffer.from(JSON.stringify({ tables })), top = Buffer.alloc(8); top.writeUInt32LE(0x31463344, 0); top.writeUInt32LE(head.length, 4); return Buffer.concat([top, head]); };
await bundle(); if (!fs.existsSync(file)) fs.writeFileSync(file, pack({ 'sh.list': [], 'sh.of': {} }));
const srv = await (await tool('serve.mjs')).serve(root), b = await (await (await tool('browser.mjs')).chromium()).launch({ executablePath: process.env.CHROMIUM_PATH || undefined, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), pg = await b.newPage({ viewport: { width: 320, height: 200 } });
await pg.context().route('**/outside_sh.bin', r => r.fulfill({ body: pack({ 'sh.list': [], 'sh.of': {} }), contentType: 'application/octet-stream' }));
await pg.goto(`${srv.url}packages/inside/src/wings/outside.html?only=vienna`); await pg.waitForFunction('window.__ready === true', null, { timeout: 200000 });
const got = await pg.evaluate(() => { const list = [], at = new Map(), of = {}; for (const [k, L] of V.D3.leaned()) { const x = L.v + '|' + L.f; if (!at.has(x)) { at.set(x, list.length); list.push([L.v, L.f]); } of[k] = at.get(x); } return { list, of, errors: window.__errors }; });
await b.close(); await srv.close(); if (got.errors.length || !got.list.length) { console.log(got.errors.join('\n') || 'no program at all'); process.exit(1); }
const raw = pack({ 'sh.list': got.list, 'sh.of': got.of }), old = fs.readFileSync(file), same = (old[0] === 0x1f ? zlib.gunzipSync(old) : old).equals(raw);
if (process.argv.includes('--check')) { console.log(same ? 'data/outside_sh.bin is what the wing makes' : 'data/outside_sh.bin is behind the wing: run node packages/inside/src/wings/shaders.mjs'); process.exit(same ? 0 : 1); }
if (!same) { const z = zlib.gzipSync(raw, { level: 9 }); z[9] = 255; fs.writeFileSync(file, z); }
console.log(`${same ? 'data/outside_sh.bin stands' : 'wrote data/outside_sh.bin'} (${(fs.statSync(file).size / 1024).toFixed(0)} KB): ${got.list.length} programs for ${Object.keys(got.of).length} texts`);
