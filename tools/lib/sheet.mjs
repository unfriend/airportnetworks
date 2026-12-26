// Pictures side by side in one file, each with a line of words: for the tools that take several (tools/story/page.mjs,
// tools/engine/shot.mjs).
//   await sheet(browser, [{ file, label }], 'out.jpg', cols, cw)      cols across, each cw wide -> 'out.jpg'
import fs from 'node:fs';

export async function sheet(browser, tiles, file, cols, cw) {
  const ctx = await browser.newContext(), p = await ctx.newPage();
  const data = tiles.map(t => ({ label: t.label, url: `data:image/${/\.jpe?g$/.test(t.file) ? 'jpeg' : 'png'};base64,` + fs.readFileSync(t.file).toString('base64') }));
  const url = await p.evaluate(async ([ts, cols, cw]) => {
    const im = await Promise.all(ts.map(async t => { const i = new Image(); i.src = t.url; await i.decode(); return i; })), ch = Math.round(cw * im[0].height / im[0].width), c = document.createElement('canvas'); c.width = cols * cw; c.height = Math.ceil(ts.length / cols) * ch;
    const x = c.getContext('2d'); x.fillStyle = '#15171b'; x.fillRect(0, 0, c.width, c.height); x.font = '13px sans-serif'; x.textBaseline = 'top'; x.imageSmoothingQuality = 'high';
    im.forEach((m, k) => { const X = k % cols * cw, Y = Math.floor(k / cols) * ch; x.drawImage(m, X, Y, cw, ch); if (!ts[k].label) return; x.fillStyle = 'rgba(0,0,0,.6)'; x.fillRect(X, Y, x.measureText(ts[k].label).width + 10, 18); x.fillStyle = '#ffe2a8'; x.fillText(ts[k].label, X + 5, Y + 3); });
    return c.toDataURL('image/jpeg', .92);
  }, [data, cols, cw]);
  fs.writeFileSync(file, Buffer.from(url.split(',')[1], 'base64')); await ctx.close(); return file;
}

// how much each picture differs from the one before: [{ mean, most }], 0 to 255 a colour, both shrunk to 320 across
export async function steps(browser, files) {
  const ctx = await browser.newContext(), p = await ctx.newPage(), out = []; await p.evaluate(() => { window.last = null; });
  for (const f of files) {
    const d = await p.evaluate(async url => {
      const i = new Image(); i.src = url; await i.decode(); const c = document.createElement('canvas'); c.width = 320; c.height = Math.max(1, Math.round(320 * i.height / i.width));
      const x = c.getContext('2d', { willReadFrequently: true }); x.imageSmoothingQuality = 'high'; x.drawImage(i, 0, 0, c.width, c.height); const a = x.getImageData(0, 0, c.width, c.height).data, b = window.last; window.last = a; if (!b) return null;
      let s = 0, most = 0; for (let k = 0; k < a.length; k++) { if (k % 4 === 3) continue; const e = Math.abs(a[k] - b[k]); s += e; if (e > most) most = e; } return { mean: s / (a.length * .75), most };
    }, `data:image/${/\.jpe?g$/.test(f) ? 'jpeg' : 'png'};base64,` + fs.readFileSync(f).toString('base64'));
    if (d) out.push(d);
  }
  await ctx.close(); return out;
}
