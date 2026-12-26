// The story tools without a browser: what a story declares of itself is read and checked, what it does not declare comes from
// its own files, and no story's name, price or end stands in a tool that all of them share.
//   node tools/story/test-story-tools.mjs                    (Node, some seconds; tools/test-own.mjs and the push tier run it)
//   node tools/story/test-story-tools.mjs --browser [key]    by hand, after a change to a tool: the four that draw, on one story
//                                                            (hello, about a minute), and what they take for a surface, on a ball round
//                                                            the seat that fades, turns solid and changes its picture
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { args } from '../lib/args.mjs';
import { OPENING } from '../lib/manifest.mjs';
import { root, FIELDS, readDecl, storyOf, finer, momentsOf, middles, seconds, fill } from './lib.mjs';
import { part } from './part.mjs';
import { isFilm } from '../engine/groups.mjs';
import { whyNot } from '../lib/refused.mjs';

const { values: V, positionals } = args({ tool: 'tools/story/test-story-tools.mjs', usage: 'node tools/story/test-story-tools.mjs [--browser [key]]', about: 'The story tools\' own test.', positionals: '[key]', flags: { browser: { type: 'boolean', help: 'the tools that draw, run on one story (hello)' } } });
const here = path.dirname(fileURLToPath(import.meta.url)); let n = 0, bad = 0;
const ok = (yes, what, but) => { n++; if (!yes) bad++; console.log(`${yes ? 'ok  ' : 'FAIL'} ${what}${yes || but === undefined ? '' : '\n     ' + (typeof but === 'string' ? but : JSON.stringify(but)).slice(0, 900)}`); };
const run = (t, ...a) => { const r = spawnSync(process.execPath, [path.join(here, t + '.mjs'), ...a], { cwd: root, encoding: 'utf8', maxBuffer: 1 << 26 }); return { code: r.status, text: (r.stdout || '') + (r.stderr || '') }; };
const lines = t => t.split('\n').filter(l => l.trim());
const TOOLS = ['shot', 'film', 'cost', 'seat', 'opening', 'gate', 'all'], PK = path.join(root, 'packages'), keys = fs.readdirSync(PK).filter(k => fs.existsSync(path.join(PK, k, 'story.json')));

// what a material is at one moment it need not be at the next: a ball of 0.2 m round the seat, there, not there and there again, by everything that
// may change; both what comes near (near.mjs) and what is counted (count.mjs) must see it as it is now, however it was first seen
/* global GL, THREE */
function BALL(k) {
  const pic = a => { const t = new THREE.DataTexture(new Uint8Array([200, 90, 60, a]), 1, 1); t.needsUpdate = true; return t; }, none = pic(0), full = pic(255), m = { v: null }, V = 'void main() { gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', F = a => 'uniform float uA; void main() { ' + a + ' }';
  const basic = o => new THREE.MeshBasicMaterial({ color: 0xc86040, side: THREE.DoubleSide, ...o }), shader = (o, a = 'gl_FragColor = vec4(0.0, 0.0, 0.0, uA);') => new THREE.ShaderMaterial({ vertexShader: V, fragmentShader: F(a), uniforms: { uA: { value: 0 } }, side: THREE.DoubleSide, ...o });
  // (each: its material, what makes it stand there, what makes it go)
  const ways = { opacity: [basic({ transparent: true }), m => { m.opacity = 1; }, m => { m.opacity = 0; }], picture: [basic({ transparent: true, map: none }), m => { m.map = full; }, m => { m.map = none; }], 'alpha test': [basic({ alphaTest: .5 }), m => { m.opacity = 1; }, m => { m.opacity = .2; }],
    visible: [basic({}), m => { m.visible = true; }, m => { m.visible = false; }], 'see-through': [shader({}), m => { m.transparent = false; }, m => { m.transparent = true; }], 'a uniform': [shader({ transparent: true }), m => { m.uniforms.uA = { value: 1 }; }, m => { m.uniforms.uA = { value: 0 }; }],
    'its program': [shader({}), m => { m.fragmentShader = F('gl_FragColor = vec4(1.0);'); m.needsUpdate = true; }, m => { m.fragmentShader = F('discard;'); m.needsUpdate = true; }], side: [basic({ side: THREE.FrontSide }), m => { m.side = THREE.BackSide; }, m => { m.side = THREE.FrontSide; }] };
  const e = new THREE.Mesh(new THREE.SphereGeometry(.2, 64, 32), basic({})), c = new THREE.Vector3(); e.name = 'the ball'; e.renderOrder = -99; e.frustumCulled = false; GL.world.add(e);
  return { ways: Object.keys(ways), see(way, there) { const w = ways[way]; e.material = w[0]; w[there ? 1 : 2](w[0]); return k.seated(false, 1760, (S, t) => { k.lit(S, t); e.position.copy(GL.world.worldToLocal(c.copy(GL.rig.position))); e.scale.setScalar(1 / GL.world.scale.x); GL.scene.updateMatrixWorld(true); const b = window.__look(.6), n = window.__count(); return { d: +b.d.toFixed(3), who: b.who || '', other: n.layers.other || 0 }; }); } };
}
async function followed(k, at) {
  const { start } = await import('./page.mjs'), { LOOKER } = await import('./near.mjs'), { COUNTER, pricesOf } = await import('./count.mjs'), app = await start(), pg = await app.page(k, { w: 480, h: 270, bare: true, lens: 0 }), wrong = [], seen = [];
  await pg.at(at); await pg.put('__look', LOOKER, { not: [] }); await pg.put('__count', COUNTER, { prices: Object.keys(pricesOf({})) }); await pg.put('__ball', BALL);
  for (const w of await pg.p.evaluate(() => window.__ball.ways)) {
    const r = []; for (const there of [false, true, false, true]) r.push(await pg.p.evaluate(a => window.__ball.see(...a), [w, there]));
    // (the eye among it: the ball fills it. How near asks both sides of a surface, how dear only the one that is drawn; what is see-through and clear is worked on all the same)
    const near = r.map(x => x.d < .21 && /the ball/.test(x.who)), dear = r.map(x => x.other > .9), n = w === 'side' ? 'true,true,true,true' : 'false,true,false,true', c = ['visible', 'alpha test', 'its program', 'side'].includes(w) ? 'false,true,false,true' : 'true,true,true,true';
    seen.push(w); if (near.join() !== n || (c && dear.join() !== c)) wrong.push([w, r]);
  }
  ok(seen.length === 8 && !wrong.length && !pg.errors.length, `${k}: a surface is there when it is there, however it was first seen: ${seen.join(', ')}`, [wrong, pg.errors]); await app.end();
}

// a story the app refuses, or whose file does not come, is said at once: not waited for
async function unopened(k) {
  const { start } = await import('./page.mjs'), app = await start(), r = [];
  const refuse = ctx => ctx.route('**/packages/index.json*', async h => { const f = await h.fetch(), J = await f.json(); J.packages.find(p => p.key === k).needs = 9999; await h.fulfill({ json: J }); }), lose = ctx => ctx.route(`**/packages/${k}/main.js*`, h => h.fulfill({ status: 404, body: '' }));
  for (const route of [refuse, lose]) { const t = Date.now(), pg = await app.page(k, { w: 480, h: 270, route }); r.push([pg.dead, Date.now() - t, pg.errors.join(' | ')]); await pg.close(); }
  ok(r.every(x => x[0] && x[1] < 60000) && /asks for a newer app/.test(r[0][2]) && /Could not load/.test(r[1][2]), `${k}: a page that will not open says so at once (${r.map(x => Math.round(x[1] / 1000) + ' s').join(', ')})`, r); await app.end();
}

// check.mjs's look at explore mode's controls (tools/packages/look.mjs, controls): each of the story's own moves something, one put in that nothing follows is named, and one that waits for another is not
async function steered(k) {
  const { start } = await import('./page.mjs'), { LOOK, differs } = await import('../packages/look.mjs'), app = await start(), pg = await app.page(k, { w: 640, h: 360, lens: 0 }); await pg.at(5);
  const r = await pg.p.evaluate(src => {
    const peek = t => HOST.cur.peek(t); if (!peek("typeof XDEF !== 'undefined' && typeof SCENES !== 'undefined' && typeof openScene === 'function'")) return null;
    peek("APP.mode === 'explore' || APP.enterExplore()"); window.__look = peek(src); const key = peek('(s => (Array.isArray(s) ? s[0] : s.key || s))(SCENES[0])'); peek(`openScene(${JSON.stringify(key)})`); __look.arrive(); const L = () => __look.controls(key).map(c => [c.name, c.moves]), own = L();
    // (two made up: one whose param no set has; one without which the first moves nothing, a thing in the sets that grows where both are on)
    peek("XDEF.test_idle = { first: false, kind: 'bool', param: 'nobody_reads_this' }; X.test_idle = false; 0"); const idle = L();
    peek("XDEF.test_lets = { first: false, kind: 'bool', param: 'nobody_either' }; (() => { const v = { test_idle: false, test_lets: false }, O = Object.values(GL.sets).filter(q => q.group).map(q => { const o = new THREE.Object3D(); q.group.add(o); return o; }); for (const n in v) Object.defineProperty(X, n, { get: () => v[n], set: x => { v[n] = x; for (const o of O) o.scale.setScalar(v.test_idle && v.test_lets ? 2 : 1); }, enumerable: true, configurable: true }); const C = HOST.cur.collab, { state, apply } = C; C.state = () => ({ ...state.call(C), ...v }); C.apply = o => { apply.call(C, o); X.test_idle = o.test_idle; X.test_lets = o.test_lets; }; })(); 0");
    return { own, idle, both: L() };
  }, `(${LOOK})(${differs})`), of = (L, n) => (L.find(c => c[0] === n) || [])[1];
  if (r) ok(!r.own.some(c => c[1] === false) && of(r.idle, 'test_idle') === false && of(r.both, 'test_idle') === true && of(r.both, 'test_lets') === true && !pg.errors.length, `${k}: a control of explore mode that moves nothing is found, and one that waits for another is not taken for it (${r.own.length} of its own)`, [r, pg.errors]); await app.end();
}

// ---- in the page: a picture of one colour on an upright phone is told from any other (shot.mjs, --phone)
async function plain(k, at) {
  const { start } = await import('./page.mjs'), app = await start(), pg = await app.page(k, { w: 390, h: 844, lens: 0 }); await pg.at(at);
  const r = await pg.p.evaluate(s => { const a = __k.flat(s), peek = t => HOST.cur.peek(t); peek("(() => { const m = new THREE.Mesh(new THREE.PlaneGeometry(9, 9), new THREE.MeshBasicMaterial({ color: 0x208040, transparent: true, depthTest: false, toneMapped: false })); m.renderOrder = 1e6; m.frustumCulled = false; const g = Object.values(GL.sets).find(x => x.group.visible).group; g.add(m); m.onBeforeRender = (r, s, c) => { m.matrixWorld.makeTranslation(0, 0, -1).premultiply(c.matrixWorld); m.modelViewMatrix.multiplyMatrices(c.matrixWorldInverse, m.matrixWorld); }; })()"); return [a, __k.flat(s)]; }, at); await app.end();
  ok(r[0] && r[1] && !r[0].plain && r[1].plain && r[1].one > .98 && r[1].cover > .9 && !pg.errors.length, `${k}: a picture of one colour on a phone is told from the story's own (${Math.round(100 * r[1].one)} against ${Math.round(100 * r[0].one)} %)`, [r, pg.errors]);
}

// ---- what the stories declare
{
  const files = keys.map(k => [k, path.join(PK, k, 'src', 'tools.json')]).filter(([, f]) => fs.existsSync(f)), wrong = files.flatMap(([k, f]) => readDecl(fs.readFileSync(f, 'utf8'), k).bad);
  ok(files.length > 0 && !wrong.length, `the ${files.length} stories' tools.json are read, no field nobody knows`, wrong.join('\n'));
  const lost = files.flatMap(([k]) => ((storyOf(k).decl.gate || {}).sets || []).filter(s => !fs.existsSync(path.join(PK, k, 'src', 'sets', s + '.js'))).map(s => `${k}: no sets/${s}.js`));
  ok(!lost.length, 'the set files gate.sets names are there', lost.join(', '));
  // (a tools.json in the wrong place is read by nobody, and a story whose opening nobody asks for falls out of the push tier without a word: both are said here)
  const stray = keys.flatMap(k => (function find(d) { return fs.readdirSync(d, { withFileTypes: true }).flatMap(e => (e.isDirectory() ? (e.name === 'shots' ? [] : find(path.join(d, e.name))) : e.name === 'tools.json' ? [path.join(d, e.name)] : [])); })(path.join(PK, k)).filter(f => f !== path.join(PK, k, 'src', 'tools.json')));
  ok(!stray.length, 'no tools.json stands anywhere but in a story\'s src/', stray.map(f => path.relative(root, f) + ': nobody reads it there').join('\n'));
  const MUST = ['exposome3d', 'future', 'infection', 'muscle', 'soil3d'], out = MUST.filter(k => !OPENING.list(root).includes(`${OPENING.tool} ${k}`));
  ok(!out.length, `the push tier opens the ${MUST.length} stories whose load was cut into turns (${MUST.join(', ')})`, `${out.join(', ')}: src/tools.json does not say "opening": { "push": true }`);
  const push = files.filter(([, f]) => (JSON.parse(fs.readFileSync(f, 'utf8')).opening || {}).push).map(([k]) => `${OPENING.tool} ${k}`).sort();
  ok(push.join() === OPENING.list(root).join() && push.every(OPENING.is) && fs.existsSync(path.join(root, OPENING.tool)), `the push tier's opening tests are those stories' that ask for one (${push.length})`, [push, OPENING.list(root)]);
}
{
  const no = (t, re) => { const r = readDecl(typeof t === 'string' ? t : JSON.stringify(t), 'x/tools.json'); return r.bad.length === 1 && re.test(r.bad[0]) ? '' : `${JSON.stringify(t)} -> ${JSON.stringify(r.bad)}`; };
  const L = [no({ prices: {} }, /^x\/tools\.json: no field prices \(there are about, at, cost, seat, opening, gate/), no({ cost: { price: 1 } }, /no field cost\.price /), no({ seat: { nots: [] } }, /no field seat\.nots/), no({ gate: { set: 'a' } }, /no field gate\.set \(there is sets/),
    no({ at: '5' }, /at is not a list of story seconds/), no({ at: [-1] }, /at is not/), no({ cost: { prices: { sky: '2' } } }, /cost\.prices is not/), no({ cost: { prices: { other: 2 } } }, /cost\.prices is not .*other is no material/), no({ cost: { most: 12 } }, /cost\.most needs cost\.why/), no({ seat: { not: [{ name: 'ShaderMaterial', why: 'x' }] } }, /seat\.not is not .*never a type as ShaderMaterial/), no({ seat: { not: ['wheel'] } }, /seat\.not is not a list of \{ name, why \}/),
    no({ seat: { agreed: [{ from: 5, to: 1, least: .3, why: 'x' }] } }, /seat\.agreed is not/), no({ seat: { agreed: [{ from: 1, to: 5, least: .3 }] } }, /seat\.agreed is not/), no({ opening: { push: 'yes' } }, /opening\.push is not/), no({ seat: 3 }, /seat is not an object/), no('[]', /the file is not an object/), no('{', /is not JSON/)].filter(Boolean);
  ok(!L.length, 'a field nobody reads, a value of the wrong kind and a limit without its reason are refused, each in a sentence', L.join('\n'));
  const all = { about: 'x', at: [1, 2], cost: { prices: { a: 1 }, most: 12, why: 'x' }, seat: { not: [{ name: 'a', why: 'b' }], agreed: [{ from: 1, to: 2, least: .2, why: 'x' }] }, opening: { push: true, most: 200, over15: 100, over30: 30, parts: ['X.prep'] }, gate: { sets: ['away'] } }, r = readDecl(JSON.stringify(all));
  const names = (F, w = '') => Object.entries(F).flatMap(([k, f]) => (Array.isArray(f) ? [w + k] : names(f, w + k + '.'))), given = (o, F, w = '') => Object.keys(o).flatMap(k => (Array.isArray(F[k]) ? [w + k] : given(o[k], F[k], w + k + '.')));
  ok(!r.bad.length && names(FIELDS).sort().join() === given(all, FIELDS).sort().join(), 'every field is accepted as it is meant', [r.bad, names(FIELDS)]);
  const doc = fs.readFileSync(path.join(here, 'README.md'), 'utf8'), un = names(FIELDS).filter(f => !doc.includes('`' + f + '`')); ok(!un.length, 'README.md tells every field', un.join(' '));
  const ut = TOOLS.filter(t => !doc.includes(t + '.mjs')); ok(!ut.length, 'README.md tells every tool', ut.join(' '));
}

// ---- what a story does not declare
{
  const built = keys.filter(k => fs.existsSync(path.join(PK, k, 'src', 'build.mjs'))), off = [], none = [];
  for (const k of built) { const S = storyOf(k), f = path.join(PK, k, 'src', 'timeline.json'), t = fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : null; if (!t || !t.chapters || !t.chapters.length) { none.push(k); if (S.end !== null) off.push(k); continue; } if (S.end !== t.chapters[t.chapters.length - 1].b || S.sj.title !== JSON.parse(fs.readFileSync(path.join(PK, k, 'story.json'), 'utf8')).title || middles(S).length !== t.chapters.length) off.push(k); }
  ok(built.length > 20 && !off.length, `${built.length} built stories: the title from story.json, the chapters and the end from the timeline (${none.length} without one: from the running story)`, off.join(' '));
  const S = fill({ key: 'x', chapters: [], end: null, decl: {} }, { chapters: [{ a: 0, b: 10 }, { a: 10, b: 25 }], end: 25 });
  ok(S.end === 25 && momentsOf(S).join() === '5,17.5' && momentsOf({ ...S, decl: { at: [3, 4] } }).join() === '3,4' && momentsOf({ ...S, decl: { at: [3, 4] } }, '1,2:4:3').join() === '1,2,3,4' && seconds('7.25').join() === '7.25', 'the moments: --at, else the story\'s own, else each chapter\'s middle; a:b:n shares a stretch out');
}

// (a skin that comes to .33 m for a second between two moments six, or three, seconds apart, and one that stays well away)
{
  const way = (from, far) => s => (s > from && s < from + 1 ? .33 : far), walk = async (f, h) => { const L = []; for (let s = 0; s <= 24; s += h) L.push([s, f(s)]); const least = [Math.min(...L.map(x => x[1]))], n = await finer(L, async s => { least.push(f(s)); return f(s); }); return [n, Math.min(...least)]; };
  const near = await Promise.all([3.6, 7.2, 13.4, 19.7].map(a => walk(way(a, .46), 3))), away = await walk(() => 1.04, 3);
  ok(near.every(r => r[1] === .33) && away[0] === 0, `what comes near for a second between two moments is found (${near.map(r => r[0]).join(', ')} moments more), and nothing more is looked at where nothing is near`, [near, away]);
}

// ---- nothing of one story in what they share
{
  const code = f => fs.readFileSync(f, 'utf8').replace(/^\s*\/\/.*$/gm, '').replace(/\s\/\/ .*$/gm, ''), files = [...fs.readdirSync(here).filter(f => /\.mjs$/.test(f) && !/^test-/.test(f)).map(f => path.join(here, f)), path.join(root, 'tools', 'engine', 'slices.mjs'), path.join(root, 'tools', 'engine', 'shot.mjs'), path.join(root, 'tools', 'lib', 'sheet.mjs')];
  // (gate.mjs draws its scenes over the example package: the one name there is)
  const found = files.flatMap(f => { const t = code(f); return keys.filter(k => new RegExp(`(['"\`/])${k}(?=['"\`/])`).test(t) && !(k === 'hello' && /gate\.mjs$/.test(f))).map(k => `${path.relative(root, f)}: ${k}`); });
  ok(!found.length, `no story's key in the ${files.length} files they share`, found.join(', '));
  // (a whole number of seconds may be anything, 78 triangles say: it counts where its line speaks of an end or names the story)
  const ends = new Map(keys.map(k => [k, storyOf(k).end]).filter(([, e]) => e)), round = [90, 100, 120, 128, 160, 180, 200, 240, 300, 320, 360, 420, 480, 500];
  const typed = t => [...ends].filter(([k, e]) => e > 60 && !round.includes(e) && t.split('\n').some(l => new RegExp(`(?<![\\w.#%-])${String(e).replace('.', '\\.')}(?![\\w.%])`).test(l) && (e % 1 || /end|last|length|\blen\b|dur/i.test(l) || l.includes(k))));
  const num = files.flatMap(f => typed(code(f)).map(([k, e]) => `${path.basename(f)}: ${e}, ${k}'s end`)), [key, end] = [...ends].find(([, e]) => e > 60 && !(e % 1) && !round.includes(e)) || [];
  ok(!num.length, 'no story\'s end either', num.join(', '));
  ok(!key || typed(`const END = ${end};`).length && typed(`const T = { ${key}: ${end} };`).length && !typed(`many(${end}, 8);`).length, 'and one typed in would be seen, whole seconds too');
}

// ---- the command lines
{
  const h = TOOLS.map(t => [t, run(t, '--help')]).filter(([, r]) => r.code !== 0 || !/usage:/.test(r.text)), u = TOOLS.map(t => [t, run(t, 'hello', '--nonsense')]).filter(([, r]) => r.code !== 2 || !/--nonsense/.test(r.text)), w = TOOLS.map(t => [t, run(t, 'nosuchstory')]).filter(([, r]) => r.code !== 2 || lines(r.text).length !== 1 || !/there is no story nosuchstory/.test(r.text));
  ok(!h.length, 'each says how it is used (--help)', h.map(x => x[0])); ok(!u.length, 'each refuses a flag it does not know', u.map(x => x[0])); ok(!w.length, 'each says in one line that there is no such story', w.map(([t, r]) => [t, r]));
  // (a number that would leave a tool with nothing to look at: it said ok to that once)
  const few = [['seat', '--every', '-6'], ['seat', '--every', '0'], ['cost', '--every', '-6'], ['all', '--every', '-6'], ['all', '--every', '0'], ['opening', '--runs', '0'], ['film', '--fps', '0'], ['seat', '--at', ''], ['cost', '--at', '3', '--every', '4']].map(([t, ...a]) => [[t, ...a].join(' '), run(t, 'hello', ...a)]).filter(([, r]) => r.code !== 2 || !/--(every|runs|fps|at) /.test(r.text) || /moments in|things,/.test(r.text));
  ok(!few.length, 'each refuses a number that leaves it nothing to look at, before it starts', few);
  const g = run('gate', 'hello', 'plan', path.join(os.tmpdir(), 'never.json')); ok(g.code === 2 && lines(g.text).length === 1 && /does not draw with the film layer's materials/.test(g.text) && !fs.existsSync(path.join(os.tmpdir(), 'never.json')), 'gate says why it cannot, where a story does not draw with the film layer', g);
  // (every story whose head asks for the film layer, or whose light is the film layer's, however its head says so)
  const film = keys.filter(k => { const src = path.join(PK, k, 'src'), f = path.join(src, 'sets', 'look.js'); return isFilm(src) || (fs.existsSync(f) && /(?<![\w$.])FX\.\w/.test(fs.readFileSync(f, 'utf8'))); }), d = fs.mkdtempSync(path.join(os.tmpdir(), 'story-tools-'));
  const G = film.map(k => { const f = path.join(d, k + '.json'), r = run('gate', k, 'plan', f), p = fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : null; return p && r.code === 0 && p.label.startsWith(storyOf(k).sj.title) && p.steps.some(s => s.cmd === 'script' && s.code.length > 3e4) ? '' : k + ': ' + r.text; }).filter(Boolean);
  ok(film.length > 6 && !G.length, `gate writes a plan for each of the ${film.length} that do (${film.join(', ')}; its code read by Node)`, G.join('\n')); fs.rmSync(d, { recursive: true, force: true });
}

// ---- a part of all.mjs is not believed for its exit code alone
{
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'story-tools-')), stub = (n, t) => { const f = path.join(d, n + '.mjs'); fs.writeFileSync(f, t); return f; }, ends = /^all of it: ok$/, o = { ends, quiet: 1, grace: 1 };
  const [good, mute, short, bad, hang, deaf, slow] = await Promise.all([part(stub('good', "console.log('all of it: ok')"), [], o), part(stub('mute', ''), [], o), part(stub('short', "console.log('half of it')"), [], o), part(stub('bad', "console.log('all of it: ok'); process.exit(1)"), [], o),
    part(stub('hang', "setInterval(() => {}, 1000)"), [], o), part(stub('deaf', "process.on('SIGTERM', () => {}); setInterval(() => {}, 1000)"), [], o), part(stub('slow', "let i = 0; const w = setInterval(() => { console.error('  frame ' + ++i + ' of 8, 1 s; about 1 s more'); if (i === 8) { clearInterval(w); console.log('all of it: ok'); } }, 250)"), [], { ...o, quiet: 1.5 })]);
  ok(good.ok && !good.why && slow.ok && slow.t > 1.7, 'all.mjs: a part that ends as it should is ok, one that is slow but says how far it is too', [good, slow]);
  ok(!mute.ok && /said nothing, and exited 0/.test(mute.why) && !short.ok && /stopped short of its last line/.test(short.why) && !bad.ok, 'one that says nothing, stops short or exits 1 is not', [mute, short, bad]);
  ok(!hang.ok && /said nothing for 1 s: stopped/.test(hang.why) && hang.t < 8 && !deaf.ok && /stopped/.test(deaf.why) && deaf.t < 9, 'one that hangs is stopped, and one that will not be told is ended', [hang, deaf]);
  fs.rmSync(d, { recursive: true, force: true });
}

// ---- the build's own step
{
  const r = spawnSync(process.execPath, ['--input-type=module', '-e', `import { build } from ${JSON.stringify(new URL('../engine/story.mjs', import.meta.url).href)}; build({ src: ${JSON.stringify(path.join(PK, 'hello', 'src'))}, sets: 'SETS.x = 1;', slices: true, args: ['--check'] });`], { cwd: root, encoding: 'utf8' }), t = r.stdout + r.stderr;
  ok(r.status === 1 && /slices cuts the sets of a list.*sets is not a list here/.test(t), 'a build that asks for slices and gives its sets as one text is told so', t);
}

// ---- a story the app will not open: why, and what to run
{
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'story-tools-')), put = (f, t) => { fs.mkdirSync(path.dirname(path.join(d, f)), { recursive: true }); fs.writeFileSync(path.join(d, f), typeof t === 'string' ? t : JSON.stringify(t)); };
  const say = (needs, listed, said) => { put('sw.js', "const VERSION = 'networks-v407';\n"); put('packages/x/story.json', { key: 'x', api: 1, engine: 1, needs }); put('packages/index.json', { packages: listed === null ? [] : [{ key: 'x', needs: listed }] }); return whyNot(d, 'x', said); };
  const L = [[say(407, 407), /^$/], [say(408, 408), /"needs": 408, a newer app than this one, 407 .*Write "needs": 407 there, then node tools\/packages\/scan\.mjs/], [say(407, 408), /index\.json is older than its story\.json/], [say(407, null), /does not list x, .*scan\.mjs/], [say(407, 407, 'refused'), /by its api \(1\) or its engine \(1\)/],
    [say(407, 407, 'The X story needs a newer version of the app'), /node tools\/engine\/pack\.mjs, then node tools\/release\.mjs$/], [say(407, 407, 'Could not load the x story'), /Could not load the x story\. Is packages\/x\/main\.js what its sources build/]].filter(([t, re]) => !re.test(t));
  ok(!L.length, 'a story the app will not open: the reason and what to run', L.map(String)); fs.rmSync(d, { recursive: true, force: true });
}

// ---- by hand: the four that draw
if (V.browser) {
  const k = positionals[0] || 'hello', S = storyOf(k), d = fs.mkdtempSync(path.join(os.tmpdir(), 'story-tools-')), at = S.end ? String(Math.round(S.end / 2)) : '10', same = (a, b) => fs.readFileSync(a).equals(fs.readFileSync(b)), pngs = o => fs.readdirSync(o).filter(f => /\.png$/.test(f)).map(f => path.join(o, f));
  const a = run('shot', k, '--at', at, '--bare', '--out', d + '/a'), b = run('shot', k, '--at', at, '--bare', '--out', d + '/b');   // (bare: the shell's own buttons may stand a fraction of a pixel elsewhere)
  ok(a.code === 0 && b.code === 0 && pngs(d + '/a').length === 1 && same(pngs(d + '/a')[0], pngs(d + '/b')[0]), `${k}: a picture, and the same picture twice`, a.text + b.text);
  const h = run('shot', k, '--at', at, '--headset', '--six', '--size', '300x300', '--out', d + '/h'); ok(h.code === 0 && pngs(d + '/h').length === 6, `${k}: six ways from the headset's seat`, h.text);
  const f = run('film', k, '--from', at, '--to', String(+at + .5), '--fps', '10', '--out', d + '/f'), R = fs.existsSync(d + '/f/report.json') ? JSON.parse(fs.readFileSync(d + '/f/report.json', 'utf8')) : []; ok(f.code === 0 && R.length === 6 && R.every(Boolean), `${k}: half a second frame by frame`, f.text);
  const c = run('cost', k, '--at', at, '--json', d + '/c.json'), C = fs.existsSync(d + '/c.json') ? JSON.parse(fs.readFileSync(d + '/c.json', 'utf8')) : []; ok(C.length === 1 && C[0].ms > 3.5 && C[0].tris > 0 && Object.keys(C[0].layers).length > 0, `${k}: what the moment costs`, c.text);
  const s = run('seat', k, '--at', at); ok([0, 1].includes(s.code) && /nearest \d+\.\d\d m/.test(s.text), `${k}: how near it comes`, s.text); fs.rmSync(d, { recursive: true, force: true });
  await unopened(k);
  await followed(k, +at);
  await steered(k);
  await plain(k, +at);
}
console.log(`${n - bad} of ${n} checks passed`); process.exitCode = bad ? 1 : 0;
