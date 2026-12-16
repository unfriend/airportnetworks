// QR trial (16 December 2026): writes the printable page for the range test, three QR codes on A4 (code A at A4 width,
// B at A5 width, C at A6 width), each holding a short text. Takes the pinned qrcode generator from a scratch folder
// (`npm pack qrcode-generator@1.4.4`, integrity checked); it never goes into the repository or the app.
// node tools/bench/camera/qr-print.mjs <path to qrcode-generator's qrcode.js> <out.html>
// A PDF: print the page at 100 % on A4 (or Playwright's page.pdf with preferCSSPageSize).
import { createRequire } from 'node:module';
const [lib, out] = process.argv.slice(2);
if (!lib || !out) { console.error('Usage: node tools/bench/camera/qr-print.mjs <qrcode.js> <out.html>'); process.exit(2); }
const qrcode = createRequire(import.meta.url)(lib.startsWith('/') ? lib : process.cwd() + '/' + lib); const fs = await import('node:fs');
const codes = [['networks-qr-A', 190, 'A4 width'], ['networks-qr-B', 128, 'A5 width'], ['networks-qr-C', 85, 'A6 width']];
const svg = (text, mm) => { const q = qrcode(0, 'M'); q.addData(text); q.make(); const m = q.getModuleCount(); let d = '';
  for (let y = 0; y < m; y++) for (let x = 0; x < m; x++) if (q.isDark(y, x)) d += `M${x + 2} ${y + 2}h1v1h-1z`;
  return { m, side: Math.round(mm * m / (m + 4)), s: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${m + 4} ${m + 4}" width="${mm}mm" height="${mm}mm" shape-rendering="crispEdges"><rect width="100%" height="100%" fill="#fff"/><path d="${d}" fill="#000"/></svg>` }; };
const blk = ([t, mm, what]) => { const { m, side, s } = svg(t, mm); return `<figure>${s}<figcaption><b>${t}</b>: ${what}, the code ${side} mm edge to edge, black to black (${m} x ${m} modules, ${(side / m).toFixed(1)} mm each), in a white border. Measure it after printing and note the real size.</figcaption></figure>`; };
const html = `<!DOCTYPE html><html lang="en-GB"><head><meta charset="utf-8"><title>QR range test for q3u</title><style>
@page { size: A4; margin: 8mm 10mm; } body { font: 10pt sans-serif; margin: 0; } section { page-break-after: always; text-align: center; } section:last-child { page-break-after: auto; }
figure { margin: 0 0 4mm; } figcaption { margin-top: 1mm; } h1 { font-size: 12pt; margin: 0 0 2mm; } p { margin: 0 0 2mm; text-align: left; }
@media print { .hint { display: none; } }
</style></head><body>
<section><h1>QR range test (networks, q3u): code A</h1><p class="hint">Print at 100 % (no "fit to page"), on A4. Three codes on two pages.</p>${blk(codes[0])}
<p>Set each code upright on a wall or stand, facing q3u's front cameras, at 0.5 m, 1 m, 2 m and 3 m from the headset's front (measured to the paper), in normal room light, and leave it still for about 20 s at each distance.</p></section>
<section><h1>QR range test: codes B and C</h1>${blk(codes[1])}${blk(codes[2])}</section>
</body></html>`;
fs.writeFileSync(out, html); console.log('written', out, html.length);
