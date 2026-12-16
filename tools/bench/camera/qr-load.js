// QR trial (a bench script, 16 December 2026): carries jsQR into the page's memory, in parts, since a job holds at most
// 64 KB and its args 8 KB. `node tools/bench/camera/qr-pack.mjs` writes one script a part: this body with the part
// { i, n, sha, b64 } (part i of n of the gzipped, minified jsQR, base64) put first as __QR_PART__. Kept only in
// window.__qrTrial (gone at the next reload; qr-cost.js and qr-abba.js clear it with { clear: true }).
// Once every part is in, it is unzipped and its sha256 checked against the pinned one; jsQR never goes into the app.
const A = typeof __QR_PART__ !== 'undefined' ? __QR_PART__ : args;
const T = window.__qrTrial = window.__qrTrial || { parts: [] };
if (A.i == null || !A.n || typeof A.b64 !== 'string') return { err: 'no part: run the scripts qr-pack.mjs writes' };
T.parts[A.i] = A.b64; T.n = A.n; T.sha = A.sha;
const have = T.parts.filter(Boolean).length;
if (have < A.n) return { part: A.i, have, of: A.n };
const bin = atob(T.parts.join('')); const u = new Uint8Array(bin.length); for (let k = 0; k < bin.length; k++) u[k] = bin.charCodeAt(k);
const src = await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'))).text();
const h = Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(src)))).map(b => b.toString(16).padStart(2, '0')).join('');
T.parts = [];
if (h !== T.sha) { T.src = null; return { err: 'sha256 differs', got: h, want: T.sha }; }
T.src = src;
return { ok: true, bytes: src.length, sha: h };
