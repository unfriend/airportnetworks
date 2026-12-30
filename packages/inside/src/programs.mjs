// The graphics programs of each wing as a headset's card is given them, in one small file a wing: data/links_<wing>.bin, from which sets/links.js makes them ahead while one stands in the hall. The story is opened in the pretend headset,
// each wing built whole, all its ways gone down and up a step at a time, with the network and without, and before one's own room; every thing of it that ever shows is asked under which text, with which switches and which kinds of numbers it is drawn; then a
// stand-in is made of each and must find the very same program. What never shows is named: it has no program made ahead (a wing's giver has minutes our ways do not go through), and might be left out of the wing.
//   node packages/inside/src/programs.mjs [--check] [--only liver,nose] [--list]      after anything changed a wing's materials (some two minutes; a wing behind its file still works: what is not in it is made as it comes, with a stop)
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';
import { args } from '../../../tools/lib/args.mjs';
import { start } from '../../../tools/story/page.mjs';
const { values: V } = args({ tool: 'packages/inside/src/programs.mjs', usage: ['node packages/inside/src/programs.mjs [--check] [--only <wing,..>] [--list]'], about: 'The graphics programs of the wings of Inside us, written down for making them ahead.', flags: {
  check: { type: 'boolean', help: 'write nothing: say whether the files are what the wings make' }, only: { type: 'string', value: '<wing,..>', help: "these alone ('own': the figures' own late things)" }, list: { type: 'boolean', help: 'each program with the length of its texts' },
} });
const data = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'data'), app = await start(); let bad = 0, pg = null;
async function open() {
  if (pg) await pg.p.close(); pg = await app.page('inside', { w: 160, h: 100, scale: 1, bare: true, lens: 0, headset: 'vr' }); if (pg.dead) { console.log(pg.errors.join('\n')); await app.end(); process.exit(1); }
  await pg.put('__m', () => {
    /* global APP, BODY, X, XR, TREE, WAYS, bodyStand, WINGS, WING_LIST, LINKS, SEND, sendTurn, sendAsk, LOAD_WAIT, GL, CARD, THREE */
    HOST.swap = () => {}; if (APP.mode !== 'explore') APP.enterExplore(); APP.playing = false; BODY.test = true; WINGS.BIG.page = WINGS.BIG.xr = 5000; let job = null, to = null, room = false; Object.defineProperty(XR, 'clear', { get: () => !room, set() {}, configurable: true });   // (room: before one's own; the page's tool sets it for each picture)
    const shown = new Set(), late = new Map(), base = new Set(GL.renderer.info.programs); { const gl = GL.renderer.getContext(); for (const k of ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced']) gl[k] = () => {}; }
    // (shown: what three.js itself draws of the scene, asked there: which of a set's things are on show is known only while it draws)
    { const r = GL.renderer, draw = r.renderBufferDirect; r.renderBufferDirect = function (c, s, g, m, o, p) { if (s === GL.scene && g.instanceCount !== 0 && g.drawRange.count !== 0) shown.add(m); return draw.call(r, c, s, g, m, o, p); }; }
    const KIND = a => ({ Uint8Array: 'u1', Uint8ClampedArray: 'u1', Int8Array: 'i1', Uint16Array: 'u2', Int16Array: 'i2', Uint32Array: 'u4', Int32Array: 'i4' })[a.constructor.name] || 'f4';
    // (switches of a material that change its program, or how the card is set as it is first drawn; only what is not as a new one has it)
    const FLAGS = ['side', 'transparent', 'blending', 'blendEquation', 'blendSrc', 'blendDst', 'blendSrcAlpha', 'blendDstAlpha', 'alphaToCoverage', 'depthWrite', 'depthTest', 'premultipliedAlpha', 'dithering', 'toneMapped', 'fog', 'lights', 'clipping', 'vertexColors', 'flatShading', 'glslVersion', 'index0AttributeName', 'precision', 'alphaTest'];
    return {
      names: () => ['own', ...Object.keys(WING_LIST)], at: () => WINGS.at,
      // what the figures' own late things are drawn with (the organs in glass, the brain, an organ alone, the networks' and names' second forms): every look, every organ, both of them; what the load had made is not among it
      async own(ms) {
        if (!to) { to = []; WINGS.step = () => {};   /* (no wing is made meanwhile: they have lists of their own) */ for (const w of ['w', 'm']) for (const end of ['hall', ...new Set(TREE.ends().filter(e => e.split('.')[1] && e[0] === w).map(e => e.split('.').slice(0, 2).join('.')))]) for (const look of ['closed', 'open', 'glass']) for (const net of [false, true]) for (let l = end === 'hall' ? .9 : .02; l > (end === 'hall' ? -.3 : -1.7); l -= .2) to.push([w, end, look, net, l]); for (let again = 0; again < 2; again++) for (const w of ['w', 'm']) for (const look of ['open', 'glass']) for (const o in WAYS) if (WAYS[o].short) { try { TREE.rail(`${w}.${o}`); } catch (e) { continue; } for (const l of [-.4, -.55, -.7]) to.push([w, `${w}.${o}`, look, false, l]); } to.reverse(); }
        const t = performance.now(); let was = ''; while (to.length && performance.now() - t < ms) {
          const [w, end, look, net, l] = to.pop(), s = end + look + net; X.who = w; X.look = look; X.net = net; BODY.net = net ? 1 : 0; bodyStand(end, l); for (let i = 0, k = s === was ? 2 : 14; i < k; i++) { window.__k.draw(null, .17); if (k > 2) await new Promise(q => setTimeout(q, 25)); } was = s;
          for (const id of Object.keys(GL.sets)) if (!id.includes(':')) GL.sets[id].group.traverseVisible(o => { if (o.geometry && o.material) for (const m of [].concat(o.material)) { const q = m.isShaderMaterial && CARD.prog(GL.renderer, m); if (q && !base.has(q) && !late.has(q)) late.set(q, [id, o, m]); } });
        }
        return to.length;
      },
      async build(n, ms) { job = job || WINGS.whole(n); const t = performance.now(); while (performance.now() - t < ms) { if (SEND.q.length) sendTurn(5e6); const r = job.next(); if (r.done) return true; if (r.value === LOAD_WAIT) await new Promise(q => setTimeout(q, 5)); } await new Promise(q => setTimeout(q, 1)); return false; },
      // (its ways, every twentieth of a tenfold; a third of a second passes between two, so that what comes and goes by the clock is met too)
      go(n, ms) {
        const org = WING_LIST[n].organ, S = WING_LIST[n].sets, tops = Object.values(S).map(s => s.lw[0]), lows = Object.values(S).map(s => s.lw[3]);
        if (!to) { to = []; const hi = Math.min(TREE.TOP, Math.max(...tops) + .1), lo = Math.min(...lows) - .1; for (const e of org ? TREE.ends().filter(e => e.split('.')[1] === org) : ['hall']) for (const [net, room] of [[false, false], [true, false], [false, true]]) { if (net && !Object.values(S).some(s => s.net)) continue; for (let l = hi; l >= Math.max(lo, org ? TREE.rail(e).bottom : TREE.home); l -= room ? .1 : .02) to.push([e, l, net, room]); if (org) to.push([e, TREE.rail(e).bottom, net, room]); } to.reverse(); }
        const t = performance.now(); while (to.length && performance.now() - t < ms) {
          const [e, l, net, r] = to.pop(); room = r; X.net = net; BODY.net = net ? 1 : 0; bodyStand(e, l); for (let i = 0; i < 2; i++) window.__k.draw(null, .17);
        }
        return to.length;
      },
      take(n) {
        const r = GL.renderer, by = new Map(), texts = [], idle = [], at = t => { let i = texts.indexOf(t); if (i < 0) i = texts.push(t) - 1; return i; }, no = [], P = (WING_LIST[n] || { sets: {} }).sets;
        const w = n === 'own' ? {} : WINGS.on.get(n).W, all = n === 'own' ? [...late.values()].map(([id, o, m]) => { shown.add(m); return [id, { traverse: f => f(o) }]; }) : Object.keys(GL.sets).filter(id => id.startsWith(n + ':')).map(id => [id, GL.sets[id].group]), inSet = new Set(all.map(x => x[1])); if (w.root) for (const c of w.root.children) if (!inSet.has(c) && c.isMesh) all.unshift([n + ':' + Object.keys(P)[0], c]);   // (what a wing hangs beside its sets, the dark round the liver's: with its first)
        for (const [id, G] of all) G.traverse(o => {
          if (!o.geometry || !o.material) return; for (const m of [].concat(o.material, o.userData && Array.isArray(o.userData.alt) ? o.userData.alt : [])) {
            // (the threads' middles are for the page's lens; what is not of our own writing is three.js's, small and quick)
            if (!m || m.name === 'fx-threads-depth' || !m.isShaderMaterial) continue; if (!shown.has(m) && !(P[id.split(':')[1]] || {}).net && inSet.has(G)) { let kb = 0; for (const x in o.geometry.attributes) kb += (o.geometry.attributes[x].data || o.geometry.attributes[x]).array.byteLength / 1024; idle.push([id.split(':')[1], o.name || m.name, m.uniforms.uKind ? m.uniforms.uKind.value : '', Math.round(kb), m.vertexShader.length, m]); continue; } if (!CARD.prog(r, m)) sendAsk({ o, m }); const q = CARD.prog(r, m); if (!q) { no.push(id + ' ' + m.name); continue; } const k = id.split(':')[1] || id, e = by.get(q.cacheKey); if (e) { if (!e.s.includes(k)) e.s.push(k); continue; }
            const M = new (m.isRawShaderMaterial ? THREE.RawShaderMaterial : THREE.ShaderMaterial)(), f = {}, d = {}; for (const x of FLAGS) { let v = m[x]; if (x === 'alphaToCoverage') v = !!v; if (v !== M[x] && v !== undefined) f[x] = v; } for (const x in m.defines) d[x] = m.defines[x]; const ext = Object.keys(m.extensions || {}).filter(x => m.extensions[x]);
            const a = Object.entries(o.geometry.attributes).filter(([x]) => new RegExp('\\b' + x + '\\b').test(m.vertexShader)).map(([x, v]) => [x, v.itemSize, KIND((v.data || v).array), !!v.normalized, v.isInstancedBufferAttribute || (v.data && v.data.isInstancedInterleavedBuffer) ? (v.data || v).meshPerAttribute || 1 : 0]); if (o.geometry.attributes.position && !a.some(x => x[0] === 'position')) a.unshift(['position', 3, 'f4', false, 0]); if (o.geometry.attributes.normal && !a.some(x => x[0] === 'normal')) a.push(['normal', 3, 'i1', true, 0]);
            by.set(q.cacheKey, { n: m.name, v: at(m.vertexShader), f: at(m.fragmentShader), raw: m.isRawShaderMaterial ? 1 : 0, d, m: f, x: ext.length ? Object.fromEntries(ext.map(x => [x, true])) : undefined, a, k: o.isPoints ? 'points' : o.isLineSegments ? 'lines' : o.isLine ? 'line' : o.isInstancedMesh ? 'many' : 'mesh', s: [k], q, o: o.name || o.type });
          }
        });
        // (what shows first is made first)
        const top = e => Math.max(...e.s.map(k => (P[k] ? P[k].lw[0] - (P[k].net ? 50 : 0) : 0))), list = [...by.values()].sort((a, b) => top(b) - top(a)), L = { texts, list }, off = [];
        for (const e of list) { const o = LINKS.stand(L, e); sendAsk({ o, m: o.material }); const q = CARD.prog(r, o.material); if (q !== e.q) off.push(`${e.s.join('+')} ${e.n} ${JSON.stringify(e.d)} of ${e.o}, with ${e.a.map(x => x[0]).join(' ')}: ${q ? q.cacheKey.slice(-120) + ' | ' + e.q.cacheKey.slice(-120) : 'none'}`); delete e.q; delete e.o; }
        // (the programs nobody needs: those no shown thing shares)
        const kept = new Set(list.map(e => texts[e.v] + '|' + texts[e.f])), spare = new Set(idle.filter(x => !kept.has(x[5].vertexShader + '|' + x[5].fragmentShader)).map(x => x[5].vertexShader + '|' + x[5].fragmentShader + JSON.stringify(x[5].defines))).size;
        return { file: L, off, no, spare, idle: idle.map(x => x.slice(0, 5)), sizes: list.map(e => [e.s.join('+'), e.n, texts[e.v].length, texts[e.f].length, Object.keys(e.d).join(' ')]) };
      },
    };
  });
}
await open(); const N = (await pg.p.evaluate(() => window.__m.names())).filter(n => !V.only || V.only.split(',').includes(n)); let first = true;
for (const n of N) {
  if (!first) await open(); first = false; const t = Date.now(); let there = true; if (n === 'own') { while (await pg.p.evaluate(() => window.__m.own(2000))) if (Date.now() - t > 400000) { bad++; console.log('own: not gone through in 400 s'); break; } } else while (!await pg.p.evaluate(n => window.__m.build(n, 2000), n)) if (Date.now() - t > 150000) { there = false; break; }
  if (!there) { bad++; console.log(`${n}: not built in 150 s, at ${await pg.p.evaluate(() => window.__m.at())}`); continue; }
  if (n !== 'own') while (await pg.p.evaluate(n => window.__m.go(n, 2000), n)) if (Date.now() - t > 400000) { bad++; console.log(`${n}: its ways not gone through in 400 s`); break; }
  const r = await pg.p.evaluate(n => window.__m.take(n), n), raw = Buffer.from(JSON.stringify(r.file)), file = path.join(data, `links_${n}.bin`), old = fs.existsSync(file) ? zlib.gunzipSync(fs.readFileSync(file)) : Buffer.alloc(0), same = old.equals(raw); if (r.off.length) { bad++; console.log(`${n}: a stand-in finds another program than the thing itself:\n  ${r.off.join('\n  ')}`); } if (r.no.length) console.log(`${n}: never drawn, so without a program: ${[...new Set(r.no)].join(', ')}`);
  if (!same && V.check) bad++; if (!same && !V.check) { const z = zlib.gzipSync(raw, { level: 9 }); z[9] = 255; fs.writeFileSync(file, z); }
  console.log(`${n}: ${r.file.list.length} programs, ${Math.round(r.sizes.reduce((s, x) => s + x[2], 0) / 1000)} thousand letters of vertex text; ${same ? 'data/links_' + n + '.bin stands' : V.check ? 'data/links_' + n + '.bin is behind the wing: node packages/inside/src/programs.mjs --only ' + n : `wrote data/links_${n}.bin (${Math.round(fs.statSync(file).size / 1024)} KB)`}`);
  if (r.idle.length) console.log(`${n}: never shown on our ways, ${r.idle.length} things (${Math.round(r.idle.reduce((s, x) => s + x[3], 0) / 1024)} MB of numbers), ${r.spare} programs that nothing else has: ${r.idle.map(x => `${x[0]} ${x[1]}${x[2] === '' ? '' : ' kind ' + x[2]} ${x[3]} KB`).join('; ')}`);
  if (V.list) for (const x of r.sizes) console.log(`   ${String(x[2]).padStart(6)} ${String(x[3]).padStart(6)}  ${x[1].padEnd(16)} ${x[0].padEnd(24)} ${x[4]}`); if (pg.errors.length) { bad++; console.log(pg.errors.join('\n').slice(0, 1500)); pg.errors.length = 0; }
}
await app.end(); process.exit(bad ? 1 : 0);
