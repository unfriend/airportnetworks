// QR trial (16 December 2026): cuts a minified jsQR into parts and writes one bench script a part (qr-load.js with its part
// put first), each under the job's 64 KB: `bench.mjs script <out dir>/qr-load-<i>.js`, in order.
// node tools/bench/camera/qr-pack.mjs <jsQR.min.js> <out dir> [--sha <sha256 of the minified file>]
// The jsQR file comes from `npm pack jsqr@1.4.0` in a scratch folder (integrity checked against the registry's), minified
// there with terser; it never goes into the repository or the app.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { gzipSync } from 'node:zlib';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const body = readFileSync(join(dirname(fileURLToPath(import.meta.url)), 'qr-load.js'), 'utf8');
const [file, dir] = process.argv.slice(2); const si = process.argv.indexOf('--sha');
if (!file || !dir) { console.error('Usage: node tools/bench/camera/qr-pack.mjs <jsQR.min.js> <out dir> [--sha <hex>]'); process.exit(2); }
const src = readFileSync(file); const sha = createHash('sha256').update(src).digest('hex');
if (si > 0 && process.argv[si + 1] !== sha) { console.error('sha256 differs: ' + sha); process.exit(1); }
const b64 = gzipSync(src, { level: 9 }).toString('base64'); const CUT = 40000, n = Math.ceil(b64.length / CUT);
mkdirSync(dir, { recursive: true });
for (let i = 0; i < n; i++) writeFileSync(join(dir, `qr-load-${i}.js`), 'const __QR_PART__ = ' + JSON.stringify({ i, n, sha, b64: b64.slice(i * CUT, (i + 1) * CUT) }) + ';\n' + body);
console.log(`${n} parts, ${b64.length} base64 characters, sha256 ${sha}`);
