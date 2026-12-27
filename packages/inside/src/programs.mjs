// The graphics programs of each wing as a headset's card is given them, in one small file a wing: data/links_<wing>.bin, from which sets/links.js makes them ahead while one stands in the hall. The story is opened in the pretend headset,
// each wing built whole, every thing of it asked under which text, with which switches and which kinds of numbers it is drawn; then a stand-in is made of each and must find the very same program.
//   node packages/inside/src/programs.mjs [--check] [--only liver,nose] [--list]      after anything changed a wing's materials (some two minutes; a wing behind its file still works: what is not in it is made as it comes, with a stop)
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';
import { args } from '../../../tools/lib/args.mjs';
import { start } from '../../../tools/story/page.mjs';
const { values: V } = args({ tool: 'packages/inside/src/programs.mjs', usage: ['node packages/inside/src/programs.mjs [--check] [--only <wing,..>] [--list]'], about: 'The graphics programs of the wings of Inside us, written down for making them ahead.', flags: {
  check: { type: 'boolean', help: 'write nothing: say whether the files are what the wings make' }, only: { type: 'string', value: '<wing,..>', help: 'these alone' }, list: { type: 'boolean', help: 'each program with the length of its texts' },
} });
const data = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'data'), app = await start(); let bad = 0, pg = null;
async function open() {
  if (pg) await pg.p.close(); pg = await app.page('inside', { w: 160, h: 100, scale: 1, bare: true, lens: 0, headset: 'vr' }); if (pg.dead) { console.log(pg.errors.join('\n')); await app.end(); process.exit(1); }
  await pg.put('__m', () => {
    /* global APP, BODY, WINGS, WING_LIST, LINKS, SEND, sendTurn, sendAsk, LOAD_WAIT, GL, CARD, THREE */
    if (APP.mode !== 'explore') APP.enterExplore(); APP.playing = false; BODY.test = true; WINGS.BIG.page = WINGS.BIG.xr = 5000; let job = null;
    const KIND = a => ({ Uint8Array: 'u1', Uint8ClampedArray: 'u1', Int8Array: 'i1', Uint16Array: 'u2', Int16Array: 'i2', Uint32Array: 'u4', Int32Array: 'i4' })[a.constructor.name] || 'f4';
    // (switches of a material that change its program, or how the card is set as it is first drawn; only what is not as a new one has it)
    const FLAGS = ['side', 'transparent', 'blending', 'blendEquation', 'blendSrc', 'blendDst', 'blendSrcAlpha', 'blendDstAlpha', 'alphaToCoverage', 'depthWrite', 'depthTest', 'premultipliedAlpha', 'dithering', 'toneMapped', 'fog', 'lights', 'clipping', 'vertexColors', 'flatShading', 'glslVersion', 'index0AttributeName', 'precision', 'alphaTest'];
    return {
      names: () => Object.keys(WING_LIST), at: () => WINGS.at,
      async build(n, ms) { job = job || WINGS.whole(n); const t = performance.now(); while (performance.now() - t < ms) { if (SEND.q.length) sendTurn(5e6); const r = job.next(); if (r.done) return true; if (r.value === LOAD_WAIT) await new Promise(q => setTimeout(q, 5)); } await new Promise(q => setTimeout(q, 1)); return false; },
      take(n) {
        const r = GL.renderer, by = new Map(), texts = [], at = t => { let i = texts.indexOf(t); if (i < 0) i = texts.push(t) - 1; return i; }, no = [], P = WING_LIST[n].sets;
        const w = WINGS.on.get(n).W, all = Object.keys(GL.sets).filter(id => id.startsWith(n + ':')).map(id => [id, GL.sets[id].group]), inSet = new Set(all.map(x => x[1])); if (w.root) for (const c of w.root.children) if (!inSet.has(c) && c.isMesh) all.unshift([n + ':' + Object.keys(P)[0], c]);   // (what a wing hangs beside its sets, the dark round the liver's: with its first)
        for (const [id, G] of all) G.traverse(o => {
          if (!o.geometry || !o.material) return; for (const m of [].concat(o.material, o.userData && Array.isArray(o.userData.alt) ? o.userData.alt : [])) {
            // (the threads' middles are for the page's lens; what is not of our own writing is three.js's, small and quick)
            if (!m || m.name === 'fx-threads-depth' || !m.isShaderMaterial) continue; if (!CARD.prog(r, m)) sendAsk({ o, m }); const q = CARD.prog(r, m); if (!q) { no.push(id + ' ' + m.name); continue; } const k = id.split(':')[1], e = by.get(q.cacheKey); if (e) { if (!e.s.includes(k)) e.s.push(k); continue; }
            const M = new (m.isRawShaderMaterial ? THREE.RawShaderMaterial : THREE.ShaderMaterial)(), f = {}, d = {}; for (const x of FLAGS) { let v = m[x]; if (x === 'alphaToCoverage') v = !!v; if (v !== M[x] && v !== undefined) f[x] = v; } for (const x in m.defines) d[x] = m.defines[x]; const ext = Object.keys(m.extensions || {}).filter(x => m.extensions[x]);
            const a = Object.entries(o.geometry.attributes).filter(([x]) => new RegExp('\\b' + x + '\\b').test(m.vertexShader)).map(([x, v]) => [x, v.itemSize, KIND((v.data || v).array), !!v.normalized, v.isInstancedBufferAttribute || (v.data && v.data.isInstancedInterleavedBuffer) ? (v.data || v).meshPerAttribute || 1 : 0]); if (o.geometry.attributes.position && !a.some(x => x[0] === 'position')) a.unshift(['position', 3, 'f4', false, 0]); if (o.geometry.attributes.normal && !a.some(x => x[0] === 'normal')) a.push(['normal', 3, 'i1', true, 0]);
            by.set(q.cacheKey, { n: m.name, v: at(m.vertexShader), f: at(m.fragmentShader), raw: m.isRawShaderMaterial ? 1 : 0, d, m: f, x: ext.length ? Object.fromEntries(ext.map(x => [x, true])) : undefined, a, k: o.isPoints ? 'points' : o.isLineSegments ? 'lines' : o.isLine ? 'line' : o.isInstancedMesh ? 'many' : 'mesh', s: [k], q });
          }
        });
        // (what shows first is made first)
        const top = e => Math.max(...e.s.map(k => P[k].lw[0] - (P[k].net ? 50 : 0))), list = [...by.values()].sort((a, b) => top(b) - top(a)), L = { texts, list }, off = [];
        for (const e of list) { const o = LINKS.stand(L, e); sendAsk({ o, m: o.material }); const q = CARD.prog(r, o.material); if (q !== e.q) off.push(`${e.s.join('+')} ${e.n}: ${q ? q.cacheKey.slice(-120) + ' | ' + e.q.cacheKey.slice(-120) : 'none'}`); delete e.q; }
        return { file: L, off, no, sizes: list.map(e => [e.s.join('+'), e.n, texts[e.v].length, texts[e.f].length, Object.keys(e.d).join(' ')]) };
      },
    };
  });
}
await open(); const N = (await pg.p.evaluate(() => window.__m.names())).filter(n => !V.only || V.only.split(',').includes(n)); let first = true;
for (const n of N) {
  if (!first) await open(); first = false; const t = Date.now(); let there = true; while (!await pg.p.evaluate(n => window.__m.build(n, 2000), n)) if (Date.now() - t > 150000) { there = false; break; }
  if (!there) { bad++; console.log(`${n}: not built in 150 s, at ${await pg.p.evaluate(() => window.__m.at())}`); continue; }
  const r = await pg.p.evaluate(n => window.__m.take(n), n), raw = Buffer.from(JSON.stringify(r.file)), file = path.join(data, `links_${n}.bin`), old = fs.existsSync(file) ? zlib.gunzipSync(fs.readFileSync(file)) : Buffer.alloc(0), same = old.equals(raw); if (r.off.length) { bad++; console.log(`${n}: a stand-in finds another program than the thing itself:\n  ${r.off.join('\n  ')}`); } if (r.no.length) console.log(`${n}: never drawn, so without a program: ${[...new Set(r.no)].join(', ')}`);
  if (!same && V.check) bad++; if (!same && !V.check) { const z = zlib.gzipSync(raw, { level: 9 }); z[9] = 255; fs.writeFileSync(file, z); }
  console.log(`${n}: ${r.file.list.length} programs, ${Math.round(r.sizes.reduce((s, x) => s + x[2], 0) / 1000)} thousand letters of vertex text; ${same ? 'data/links_' + n + '.bin stands' : V.check ? 'data/links_' + n + '.bin is behind the wing: node packages/inside/src/programs.mjs --only ' + n : `wrote data/links_${n}.bin (${Math.round(fs.statSync(file).size / 1024)} KB)`}`);
  if (V.list) for (const x of r.sizes) console.log(`   ${String(x[2]).padStart(6)} ${String(x[3]).padStart(6)}  ${x[1].padEnd(16)} ${x[0].padEnd(24)} ${x[4]}`); if (pg.errors.length) { bad++; console.log(pg.errors.join('\n').slice(0, 1500)); pg.errors.length = 0; }
}
await app.end(); process.exit(bad ? 1 : 0);
