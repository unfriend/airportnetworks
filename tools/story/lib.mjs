// What the story tools (tools/story/README.md) know of a story without a browser: its files, its length, its chapters, and
// what it declares of itself in packages/<key>/src/tools.json. Nothing about any one story stands in these tools: a name, an
// end time or a price that is one story's own comes from its folder (tools/story/test-story-tools.mjs holds that).
//   const { S, V } = tool({ name, usage, about, flags });   S: the story (storyOf), V: the flags
//   storyOf(key)        { key, dir, src, sj, tl, end, chapters, decl }; what it cannot find is said in one sentence, exit 2
//   readDecl(text, at)  tools.json read and checked: { decl, bad: [sentences] }; a field nobody reads is a fault
//   momentsOf(S, at, n) the story seconds to look at: --at's, else the story's own (tools.json, at), else its chapters' middles
//   timesOf(S, V)       the moments of a tool that takes --at or --every: never none
//   finer(D, look)      more moments between those that were looked at, where something is near (seat.mjs)
//   told                a line of progress on the error output, so a result can still be piped
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { args } from '../lib/args.mjs';

export const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
// (Playwright from a fresh clone too: what PLAYWRIGHT_MODULE names, node_modules, or the global folder beside this node)
if (!process.env.PLAYWRIGHT_MODULE) {
  try { process.env.PLAYWRIGHT_MODULE = pathToFileURL(createRequire(import.meta.url).resolve('playwright')).href; }
  catch (e) { const f = path.join(path.dirname(process.execPath), '..', 'lib', 'node_modules', 'playwright', 'index.mjs'); if (fs.existsSync(f)) process.env.PLAYWRIGHT_MODULE = pathToFileURL(f).href; }
}
export const fail = m => { console.log(m); process.exit(2); };

// ---- what a story may declare (README.md, "tools.json", tells each field): its shape, read by readDecl alone
// (seat.not by a type, ShaderMaterial, would leave out every drawing whose material nobody named)
const TYPE = /^(Mesh|Shader|RawShader|Line|Points|Sprite|Shadow)[A-Za-z]*Material$/;
const num = x => typeof x === 'number' && Number.isFinite(x), str = x => typeof x === 'string' && x.trim() !== '', list = (x, f) => Array.isArray(x) && x.length > 0 && x.every(f);
export const FIELDS = {
  about: [str, 'a sentence'],
  at: [x => list(x, s => num(s) && s >= 0), 'a list of story seconds'],
  cost: { prices: [x => !!x && typeof x === 'object' && !Array.isArray(x) && !('other' in x) && Object.values(x).every(v => num(v) && v >= 0), 'an object: a material\'s name, its ms a layer (other is no material: what nobody measured is counted at one price in every story)'],
    most: [x => num(x) && x > 0, 'ms'], why: [str, 'a sentence'] },
  seat: { not: [x => list(x, o => !!o && str(o.name) && !TYPE.test(o.name) && str(o.why) && Object.keys(o).length === 2), 'a list of { name, why }: a material\'s or a drawing\'s own name, never a type as ShaderMaterial, and a sentence'],
    agreed: [x => list(x, o => !!o && num(o.from) && num(o.to) && o.to >= o.from && num(o.least) && o.least >= 0 && str(o.why) && Object.keys(o).length === 4), 'a list of { from, to, least, why }: story seconds, metres, a sentence'] },
  opening: { push: [x => x === true, 'true, or left out'], most: [x => num(x) && x > 0, 'ms'], over15: [x => num(x) && x >= 0, 'how many turns'], over30: [x => num(x) && x >= 0, 'how many turns'], parts: [x => list(x, str), 'a list of the names of functions'] },
  gate: { sets: [x => list(x, str), 'a list of the story\'s own set files'] },
};
export function readDecl(text, at = 'tools.json') {
  const bad = [];
  let D;
  try { D = JSON.parse(text); } catch (e) { return { decl: {}, bad: [`${at} is not JSON: ${e.message}`] }; }
  const walk = (o, F, where) => {
    if (!o || typeof o !== 'object' || Array.isArray(o)) { bad.push(`${at}: ${where || 'the file'} is not an object`); return; }
    for (const k of Object.keys(o)) {
      const f = F[k], name = where ? `${where}.${k}` : k;
      if (!f) bad.push(`${at}: no field ${name} (there ${Object.keys(F).length > 1 ? 'are' : 'is'} ${Object.keys(F).join(', ')}: tools/story/README.md)`);
      else if (Array.isArray(f)) { if (!f[0](o[k])) bad.push(`${at}: ${name} is not ${f[1]}`); } else walk(o[k], f, name);
    }
  };
  walk(D, FIELDS, '');
  if (D && D.cost && D.cost.most !== undefined && !D.cost.why) bad.push(`${at}: cost.most needs cost.why, who agreed to it and why`);
  return { decl: D && typeof D === 'object' ? D : {}, bad };
}

// ---- a story
const json = f => JSON.parse(fs.readFileSync(f, 'utf8'));
export function storyOf(key) {
  if (!/^[a-z][a-z0-9-]{1,30}$/.test(key || '')) fail(`${key || 'nothing'} is not a story's key`);
  const dir = path.join(root, 'packages', key), src = path.join(dir, 'src');
  if (!fs.existsSync(path.join(dir, 'story.json'))) fail(`there is no story ${key} (packages/${key}/story.json)`);
  const S = { key, dir, src, sj: json(path.join(dir, 'story.json')), tl: null, end: null, chapters: [], decl: {} };
  const tl = path.join(src, 'timeline.json'), dj = path.join(src, 'tools.json');
  if (fs.existsSync(tl)) { S.tl = json(tl); S.chapters = S.tl.chapters || []; }
  if (S.chapters.length) S.end = S.chapters[S.chapters.length - 1].b;
  if (fs.existsSync(dj)) { const r = readDecl(fs.readFileSync(dj, 'utf8'), `packages/${key}/src/tools.json`); if (r.bad.length) fail(r.bad.join('\n')); S.decl = r.decl; }
  return S;
}
// (a story without a timeline.json: its chapters and its end as the running story has them, in story seconds: page.mjs, facts)
export function fill(S, facts) { if (!S.chapters.length && facts) { S.chapters = facts.chapters; S.end = facts.end; } return S; }

// "10,22.5,60" and "a:b:n" for n of them evenly from a to b
export function seconds(text) {
  const L = String(text).split(',').filter(x => x.trim()).flatMap(x => { const [a, b, n] = x.split(':').map(Number); return n ? Array.from({ length: n }, (_, i) => a + (b - a) * i / Math.max(1, n - 1)) : [a]; });
  if (!L.length || L.some(s => !Number.isFinite(s))) fail(`--at ${text}: story seconds, as 10,22.5,60, or a:b:n for n of them evenly from a to b`);
  return L;
}
export const middles = S => S.chapters.map(c => Math.round(5 * (c.a + c.b)) / 10);
export function momentsOf(S, at) {
  const L = at !== undefined ? seconds(at) : S.decl.at || middles(S), late = S.end === null ? [] : L.filter(s => s > S.end);
  if (!L.length) fail(`${S.key} says neither chapters nor moments: give --at <story seconds>`);
  if (late.length) console.log(`(${late.join(', ')} s: after the story's end, ${S.end} s)`);
  return L;
}
export function timesOf(S, V) {
  if (V.every === undefined) return momentsOf(S, V.at);
  if (V.at !== undefined) fail('--at or --every, not both');
  const L = Array.from({ length: Math.floor(S.end / V.every) + 1 || 0 }, (_, i) => i * V.every); if (!L.length) fail(`${S.key} does not say how long it is: give --at <story seconds>`); return L;
}

// between moments D ([[s, metres], ..], in order) that were looked at, where something is near: the gap between two is halved, and halved again down to .4 s,
// while one of its ends is nearer than the rule, .35 m, and a tenth of a metre more for each second of the gap. look(s) gives the metres; returns how many more it asked
export async function finer(D, look) {
  let n = 0;
  const go = async (a, b) => { if (b[0] - a[0] <= .4 || Math.min(a[1], b[1]) >= .35 + (b[0] - a[0]) / 10) return; const s = (a[0] + b[0]) / 2, m = [s, await look(s)]; n++; await go(a, m); await go(m, b); };
  for (let i = 1; i < D.length; i++) await go(D[i - 1], D[i]);
  return n;
}

// ---- a tool's command line: node tools/story/<name>.mjs <key> [flags]
export function tool({ name, usage, about, flags, positionals = '<key>', most = 1 }) {
  const r = args({ tool: `tools/story/${name}.mjs`, usage, about, flags, positionals });
  if (!r.positionals.length || r.positionals.length > most) fail(`usage: ${[].concat(usage)[0]}   (--help: every flag)`);
  return { S: storyOf(r.positionals[0]), V: r.values, more: r.positionals.slice(1) };
}
// where a tool writes: --out, else packages/<key>/src/shots/<name>, which git ignores
export function outOf(S, V, name) { const d = path.resolve(V.out || path.join(S.src, 'shots', name)); fs.mkdirSync(d, { recursive: true }); return d; }
export const shown = f => { const r = path.relative(process.cwd(), f); return r && !r.startsWith('..') ? r : f; };
export function sizeOf(text, d) { const m = /^(\d+)x(\d+)$/.exec(text || d); if (!m || !+m[1] || !+m[2]) fail(`--size ${text}: <width>x<height>, as ${d}`); return [+m[1], +m[2]]; }

// progress, on the error output, every 5 s at most: done(k) of n
export function told(what, n) {
  const t0 = Date.now(); let last = t0, k = 0;
  return (more = 1) => { k += more; const t = Date.now(); if (t - last < 5000 || k >= n) return; last = t; process.stderr.write(`  ${what} ${k} of ${n}, ${Math.round((t - t0) / 1000)} s; about ${Math.ceil((t - t0) / k * (n - k) / 1000)} s more\n`); };
}
export const secs = t0 => `${((Date.now() - t0) / 1000).toFixed(0)} s`;
