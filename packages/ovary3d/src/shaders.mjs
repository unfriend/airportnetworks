// The texts of every program the story draws with, as the card is given them (src/lean.mjs), in one small file, data/shaders.bin, and with them how long each takes a Quest 3 (ms), which
// only the page's lens asks for (page), and the moments of the story a load goes through once, unseen, so that nothing is used for the first time later (at; sets/calm.js, loadThrough).
//   node packages/ovary3d/src/shaders.mjs [--check] [--list] [--salt word] [--cap 106]
// The load fetches it first and can so have the programs made one by one from its first second on, while the models still come (sets/calm.js, askTurn). Run it after the build, after any change to
// a scene's looks, to the timeline or to the shared light and makers (FXK, fxMakers, fxLight in tools/engine/e1_head.js; test-data.mjs, tools/engine/reach.mjs and all.mjs --check say when the
// file is behind). An old file is no fault in a headset: a text it does not know is asked for on the spot, one that nobody uses any
// more costs its 50 to 100 ms of a first opening.
// --list: every program, by scene, with what it costs and which parts of the scenes draw with it.
// Texts of one kind stand together in one program (src/merge.mjs), so long as that takes a driver no more than --cap ms.
// --salt: for a trial of a very first opening on a headset that has kept these programs from an earlier one, never for a commit (test-data.mjs is red with such a file; the same command without
// it writes the true one back). The word goes into every text as a comment, for a browser that keeps programs by the text it is given, and on to the names of what goes from the corners to the
// pixels, for a driver that keeps them by what it is handed, where no comment is left. Nothing else changes: the same operations, the same picture. three.js's own few programs stay as they are.
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { lean, cost, ops } from './lean.mjs';
import { groups } from './merge.mjs';
import { story } from '../../../tools/forms/models.mjs';
const { read, write } = story(import.meta.url, { magic: 'OVA1' });
import { parts } from '../../../tools/engine/parts.mjs';
import { tokens } from '../../../tools/engine/slim.mjs';
const here = path.dirname(fileURLToPath(import.meta.url)), a = process.argv.slice(2), sa = a.indexOf('--salt'), salt = sa < 0 ? '' : a[sa + 1] || '-';
if (salt && (!/^[A-Za-z0-9]{1,16}$/.test(salt) || a.includes('--check'))) { console.log('--salt <word>: up to 16 letters and digits, and not with --check'); process.exit(2); }
// what the texts and the moments come from: the sets' files, the timeline, and of the engine's parts those the story's light and its things are made by (as engine/e1_head.js takes them; their words
// alone: a comment in a part changes no text). P: the parts, name -> text (test-data.mjs tries a changed one)
export function sources(P = parts('e1_head')) { const h = crypto.createHash('sha256'); for (const n of [...fs.readFileSync(path.join(here, 'engine', 'e1_head.js'), 'utf8').matchAll(/^\/\/#use (.+)$/gm)].flatMap(m => m[1].trim().split(/\s+/)).filter(n => /^fx/i.test(n)).sort()) h.update(n + '\n').update(tokens(P.get(n)).filter(t => t.k !== 'c').map(t => t.v).join(' '));
  for (const f of [...fs.readdirSync(path.join(here, 'sets')).filter(f => f.endsWith('.js')).sort().map(f => 'sets/' + f), 'timeline.json', 'lean.mjs', 'merge.mjs']) h.update(f + '\n').update(fs.readFileSync(path.join(here, f), 'utf8').replace(/\r/g, '')); return h.digest('hex').slice(0, 16); }
// '' while the file is what they give, else what to run (tools/engine/reach.mjs and all.mjs ask every package's src/shaders.mjs that has it)
export const behind = () => (read('shaders').meta.src === sources() ? '' : 'packages/ovary3d/data/shaders.bin is behind the scenes or the shared makers: run node packages/ovary3d/src/shaders.mjs (a browser, about a minute), then node tools/packages/scan.mjs');
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { start } = await import('../../../tools/story/page.mjs'), app = await start(), pg = await app.page('ovary3d', { w: 320, h: 200, bare: true, lens: 0, route: c => c.route(u => u.pathname.endsWith('/ovary3d/data/shaders.bin'), r => r.fulfill({ status: 404, body: '' })) });   // (without the file as it was: the scenes alone say what is in it)
  if (pg.dead) { console.log(pg.errors.join('\n')); await app.end(); process.exit(1); }
  const got = await pg.p.evaluate(() => HOST.cur.peek(`(() => { const L = new Map(), who = {}; let stage = [['', LOOK.back]]; for (const k of SET_ORDER) GL.sets[k].group.traverse(o => { if (o.geometry && o.material) stage.push([k, o]); });
    for (const [k, o] of stage) for (const m of [].concat(o.material, Array.isArray(o.userData.alt) ? o.userData.alt : [])) { const w = m.userData.was; if (!w) { if (m.isShaderMaterial) throw new Error('a material never made plain: ' + m.name + ' in ' + k); continue; } let e = L.get(w.key); if (!e) L.set(w.key, e = { key: w.key, t: FX.whole(m), page: true, sets: [], who: [], has: {} });
      for (const n in m.uniforms) { const v = m.uniforms[n].value, one = v => (typeof v === 'number' || typeof v === 'boolean' ? 'float' : v && v.isTexture ? (v.isCubeTexture || (v.image && v.image.isCube) ? 'samplerCube' : v.isDataArrayTexture ? 'sampler2DArray' : v.isData3DTexture ? 'sampler3D' : 'sampler2D') : v && v.isVector2 ? 'vec2' : v && (v.isVector3 || v.isColor) ? 'vec3' : v && (v.isVector4 || v.isQuaternion) ? 'vec4' : v && v.isMatrix3 ? 'mat3' : v && v.isMatrix4 ? 'mat4' : ''),
        c = v === null || v === undefined ? '' : (Array.isArray(v) ? one(v[0]) + '[' + v.length : ArrayBuffer.isView(v) ? '#' + v.length : one(v) || '?'); if (c && !(e.has[n] = e.has[n] || []).includes(c)) e.has[n].push(c); } if (!o.userData.page) e.page = false; if (!e.sets.includes(k)) e.sets.push(k); const n = w.name + (o.name ? ' ' + o.name : ''); if (!e.who.includes(n)) e.who.push(n); }
    return [...L.values()]; })()`));
  // each different text once, in the order the story comes to it; then those of one kind together (src/merge.mjs), the page's own among themselves, the backdrop alone (every pixel of every second is its), the desk too (a third of a headset's view in the story's dearest seconds)
  const at = new Map(), one = [], info = []; for (const g of got) { const l = lean(g.t), k = l.join('|'); if (!at.has(k)) { at.set(k, one.length); one.push(l); l.has = {}; info.push({ sets: new Set(), who: new Set(), page: true, keys: [] }); } const x = info[at.get(k)]; x.keys.push(g.key); for (const n in g.has) for (const c of g.has[n]) if (!(one[at.get(k)].has[n] = one[at.get(k)].has[n] || []).includes(c)) one[at.get(k)].has[n].push(c); if (!g.page) x.page = false; for (const s of g.sets) x.sets.add(s); for (const w of g.who) x.who.add(w); }
  // (a uniform a text reads and its material does not hand over is nought where the text is a program of its own; in one of several texts it would be what the last one drawn left there)
  { const own = /^(modelMatrix|viewMatrix|modelViewMatrix|projectionMatrix|normalMatrix|cameraPosition|isOrthographic)$/, bad = one.flatMap((l, i) => [...l.join('\n').matchAll(/uniform ([^;]+);/g)].flatMap(m => m[1].replace(/^(highp|mediump|lowp) /, '').split(' ').slice(1).join(' ').split(',')).map(n => n.trim().replace(/\[.*/, '')).filter((n, k, A) => A.indexOf(n) === k && !own.test(n) && !l.has[n]).map(n => `${[...info[i].sets].join('+')} ${[...info[i].who].join(', ')}: ${n}`)); if (bad.length) console.log('NOT HANDED OVER (or null as it was read): ' + bad.join(' | ')); }
  const nums = one.map((_, i) => i), back = i => info[i].sets.has(''), desk = i => info[i].who.has('fx-floor'), G = [back, desk, i => !back(i) && !desk(i) && !info[i].page, i => !back(i) && info[i].page].flatMap(is => { const l = nums.filter(is); return groups(l.map(i => one[i]), { cost, ops, cap: +(a[a.indexOf('--cap') + 1] * a.includes('--cap')) || 106 }).map(g => ({ ...g, l: g.l.map(i => l[i]) })); }).sort((x, y) => Math.min(...x.l) - Math.min(...y.l));
  const list = G.map(g => (g.r ? g.r.t : one[g.l[0]])), of = {}, page = [], none = G.map(g => (g.r ? g.r.none : [])), ms = G.map(g => g.ms);
  G.forEach((g, i) => { if (info[g.l[0]].page) page.push(i); g.l.forEach((x, k) => { for (const key of info[x].keys) of[key] = g.r ? [i, g.r.pick[k], g.r.of[k].as, g.r.of[k].n] : [i]; }); });
  // the fewest moments (greedily) at which every program is met in each of its states (it blends, its sides, its smooth edges), and every list of corners and every picture that is ever drawn with
  const times = await pg.p.evaluate(of => HOST.cur.peek(`(of => { const out = {}; GL.seat = true;
    for (const ar of [false, true]) { const id = new Map(), U = [], T = [], end = storyT(T_END), clear = XR.clear; XR.clear = !ar;
      for (let t = .05; t < end; t += .2) { loadSetAt(t); const L = new Set(), put = (k, x) => { if (!id.has(x)) id.set(x, id.size); L.add(k + id.get(x)); };
        GL.scene.traverseVisible(o => { const m = o.material, g = o.geometry; if (!g || !m || !m.userData.was || (g.isInstancedBufferGeometry && !(g.instanceCount > 0))) return; if (g.index) put('i', g.index);
          put('p', of[m.userData.was.key][0] + ' ' + [m.transparent, m.alphaToCoverage, m.blending, m.blendSrc, m.blendDst, m.blendSrcAlpha, m.blendDstAlpha, m.side, m.depthWrite, m.depthTest, m.polygonOffset, m.colorWrite]);
          for (const k in m.uniforms) { const v = m.uniforms[k].value; if (v && v.isTexture && m.fragmentShader.includes(k)) put('t', v); } });
        U.push(L); T.push(Math.round(100 * t) / 100); }
      const left = new Set(U.flatMap(l => [...l])), at = []; while (left.size) { let best = 0, most = 0; U.forEach((l, i) => { let n = 0; for (const x of l) if (left.has(x)) n++; if (n > most) { most = n; best = i; } }); at.push(T[best]); for (const x of U[best]) left.delete(x); }
      out[ar ? 'ar' : 'vr'] = at.sort((a, b) => a - b); XR.clear = clear; }
    return out; })`)(of), of);
  { const e = pg.errors.filter(e => !/shaders\.bin|status of 404/.test(e)); if (e.length) console.log('PAGE SAYS\n' + e.join('\n').slice(0, 1500)); } await app.end();
  let bare = 0;   // (programs whose corners hand nothing on: only the comment tells them apart)
  function salted([v, f]) {
    const names = t => new Set([...t.matchAll(/(?:^|[;{}\s])(?:(?:flat|centroid)\s+)?(?:in|out)\s+(?:highp\s+|mediump\s+|lowp\s+)?(?:float|vec[234]|mat[234]|int)\s+([^;(){}]+);/g)].flatMap(x => x[1].split(',').map(n => n.trim().replace(/\[.*/, '')))), V = names(v), both = [...names(f)].filter(n => V.has(n));
    if (!both.length) bare++;
    return [v, f].map(t => `// ${salt}\n` + both.reduce((t, n) => t.replace(new RegExp('\\b' + n + '\\b', 'g'), `${n}_${salt}`), t));
  }
  const meta = { ...(salt ? { salt } : {}), list: salt ? list.map(salted) : list, of, none, ms, page, at: times, src: sources() }, file = path.join(process.env.OVARY3D_DATA || path.join(here, '..', 'data'), 'shaders.bin'), was = fs.existsSync(file) ? read('shaders').meta : null, same = !!was && JSON.stringify(was) === JSON.stringify(meta);
  if (a.includes('--list')) { const S = {}; G.forEach((g, i) => { const X = g.l.map(k => info[k]), sets = new Set(X.flatMap(x => [...x.sets])), v = ops(list[i][0]).o, f = ops(list[i][1]); for (const k of sets) (S[k || 'behind'] = S[k || 'behind'] || []).push(i);
    console.log(String(i).padStart(3), String(ms[i]).padStart(4) + ' ms', `v ${v} f ${f.o} r ${f.reads}`.padEnd(22), (page.includes(i) ? 'page ' : '') + X.map(x => [...x.sets].join('+') + ' ' + [...x.who].join(', ').slice(0, 40)).join(' | ')); }); console.log(Object.entries(S).map(([k, l]) => `${k} ${l.filter(i => !page.includes(i)).length}`).join(', ')); }
  const told = `${list.length - page.length} programs (${(ms.reduce((s, x, i) => s + (page.includes(i) ? 0 : x), 0) / 1000).toFixed(1)} s of a Quest 3's driver) and ${page.length} for the page alone, for ${one.length} texts of ${got.length} materials' kinds; ${times.vr.length} moments to go through in VR, ${times.ar.length} in AR`;
  if (a.includes('--check')) { console.log(same ? `data/shaders.bin is what the scenes make: ${told}` : 'data/shaders.bin is behind the scenes: run node packages/ovary3d/src/shaders.mjs'); process.exit(same ? 0 : 1); }
  if (!same) write('shaders', { meta });
  console.log(`${same ? 'data/shaders.bin stands' : `wrote data/shaders.bin (${(fs.statSync(file).size / 1024).toFixed(0)} kB)`}: ${told}${salt ? `. SALTED with ${salt}: for a trial only, do not commit it; without --salt this command writes the true file back${bare ? ` (${bare} of them by the comment alone)` : ''}` : ''}`);
}
