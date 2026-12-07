// node tools/logbook/check.mjs <logbook folder>
// Checks a developer logbook folder before it is sent to the relay (tools/logbook/README.md): originals/data.json parses
// and every post has its fields, every picture a post names is there and is a JPEG or a PNG under 2 MB, no picture in img/
// is unused, nothing else is in the folder, every path is one the relay takes (relay/scenes.mjs uploadPath, as
// tools/studio/push.mjs checks it), and no text holds an email address or a signed link. Exits 1 on an error; warnings
// (posts out of order, a field it does not know) leave it at 0. Node's own modules only.
import fs from 'node:fs';
import path from 'node:path';
import { sceneFiles, uploadPath } from '../../relay/scenes.mjs';

const DATA = 'originals/data.json', MAX_PIC = 2 << 20;
const KINDS = new Set(['decision', 'release', 'finding', 'measurement', 'fix', 'plan']);
const POST_WHERE = new Set(['headset', 'headless', 'both']), PIC_WHERE = new Set(['headset', 'headless', 'page']);
const POST_KEYS = new Set(['id', 'date', 'time', 'title', 'kind', 'tags', 'text', 'quote', 'pics', 'refs']);
const TAG_KEYS = new Set(['release', 'story', 'where', 'topic']), PIC_KEYS = new Set(['file', 'caption', 'where']);
const TOP_KEYS = new Set(['logbook', 'title', 'about', 'updated', 'posts']);
// a picture's path: the same rule as logbook.js's PIC (the page leaves any other out)
const PIC = /^img\/[A-Za-z0-9][A-Za-z0-9._-]{0,150}\.(jpe?g|png)$/i;

const dir = process.argv[2];
if (!dir || process.argv.includes('--help')) { console.error('usage: node tools/logbook/check.mjs <logbook folder>   (the folder holding originals/data.json and img/)'); process.exit(2); }
const DIR = path.resolve(dir);
const errors = [], warnings = [];
const err = m => errors.push(m), warn = m => warnings.push(m);
const isStr = v => typeof v === 'string' && v.trim() !== '';
const isDate = v => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v) && !isNaN(Date.parse(v + 'T00:00:00Z')) && new Date(v + 'T00:00:00Z').toISOString().startsWith(v);
// what must never be in the logbook: an email address, a signed link or an address with a key or password in it
// (and, by its look, a key on its own: a run of 32 or more letters, digits, _ + and / with both letters and digits (a
// post's id, with its -, is not one), or any
// address's query value of 16 or more such signs, whatever the key's name)
const SECRET = [[/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/, 'an email address'], [/X-Amz-(Signature|Credential)|[?&](token|key|sig|signature|password)=/i, 'a signed link or an address with a key'],
  [/\bBearer\s+\S{6,}/, 'a password after Bearer'], [/[?&][A-Za-z0-9_.-]+=[A-Za-z0-9%_.~+/=-]{16,}/, 'an address with a long value in its query (a key?)'],
  [/(?<![A-Za-z0-9_+/])(?=[A-Za-z0-9_+/]*[A-Za-z])(?=[A-Za-z0-9_+/]*\d)[A-Za-z0-9_+/]{32,}(?![A-Za-z0-9_+/])/, 'a long run of letters and digits that looks like a key or token']];
// every https address is shown as a warning: a person reads each once more before the folder is sent
function scan(where, s) {
  for (const [re, what] of SECRET) if (re.test(s)) err(`${where}: holds ${what}`);
  for (const m of s.matchAll(/https?:\/\/[^\s"'<>]+/g)) warn(`${where}: an address, ${m[0].slice(0, 80)} (no key in it?)`);
}

if (!fs.statSync(DIR, { throwIfNoEntry: false })?.isDirectory()) { console.error(`no such folder: ${DIR}`); process.exit(1); }
let d = null;
try { d = JSON.parse(fs.readFileSync(path.join(DIR, DATA), 'utf8')); } catch (e) { err(`${DATA}: ${e.code === 'ENOENT' ? 'missing' : 'does not parse (' + e.message + ')'}`); }

const named = new Map();   // picture path -> the post that names it
let posts = [];
if (d) {
  if (!d || typeof d !== 'object' || Array.isArray(d)) err(`${DATA}: not an object`);
  else {
    if (d.logbook !== 1) err(`${DATA}: "logbook": 1 is missing (the folder's format)`);
    for (const k of Object.keys(d)) if (!TOP_KEYS.has(k)) warn(`${DATA}: an unknown field "${k}"`);
    for (const k of ['title', 'about']) if (d[k] !== undefined && !isStr(d[k])) err(`${DATA}: "${k}" is not a text`);
    if (d.updated !== undefined && !isDate(d.updated)) err(`${DATA}: "updated" is not a date (YYYY-MM-DD)`);
    if (!Array.isArray(d.posts) || !d.posts.length) err(`${DATA}: "posts" is not a list of posts`);
    else posts = d.posts;
  }
}
const ids = new Set();
let lastDate = '';
posts.forEach((p, i) => {
  const at = `post ${i + 1}${p && isStr(p.id) ? ' (' + p.id + ')' : ''}`;
  if (!p || typeof p !== 'object' || Array.isArray(p)) return err(`${at}: not an object`);
  for (const k of Object.keys(p)) if (!POST_KEYS.has(k)) warn(`${at}: an unknown field "${k}"`);
  if (!isStr(p.id) || !/^[a-z0-9][a-z0-9-]{0,100}$/.test(p.id)) err(`${at}: "id" is not lower-case letters, digits and -`);
  else if (ids.has(p.id)) err(`${at}: "id" is used twice`); else ids.add(p.id);
  if (!isDate(p.date)) err(`${at}: "date" is not a date (YYYY-MM-DD)`);
  else { if (lastDate && p.date > lastDate) warn(`${at}: dated ${p.date} after a post of ${lastDate} (newest first)`); lastDate = p.date; }
  if (p.time !== undefined && !(typeof p.time === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(p.time))) err(`${at}: "time" is not HH:MM`);
  if (!isStr(p.title)) err(`${at}: "title" is missing`);
  if (!KINDS.has(p.kind)) err(`${at}: "kind" is not one of ${[...KINDS].join(', ')}`);
  if (!isStr(p.text)) err(`${at}: "text" is missing`);
  if (p.quote !== undefined && !isStr(p.quote)) err(`${at}: "quote" is not a text`);
  const t = p.tags;
  if (t === undefined || !t || typeof t !== 'object' || Array.isArray(t)) err(`${at}: "tags" is not an object ({} for none)`);
  else {
    for (const k of Object.keys(t)) if (!TAG_KEYS.has(k)) warn(`${at}: an unknown tag "${k}"`);
    if (t.release !== undefined && !(typeof t.release === 'string' && /^networks-v\d+$/.test(t.release))) err(`${at}: tag "release" is not networks-v<n>`);
    for (const k of ['story', 'topic']) if (t[k] !== undefined && !isStr(t[k])) err(`${at}: tag "${k}" is not a text`);
    if (t.where !== undefined && !POST_WHERE.has(t.where)) err(`${at}: tag "where" is not one of ${[...POST_WHERE].join(', ')}`);
  }
  if (!Array.isArray(p.pics)) err(`${at}: "pics" is not a list ([] for none)`);
  else p.pics.forEach((x, j) => {
    const pa = `${at}, picture ${j + 1}`;
    if (!x || typeof x !== 'object' || Array.isArray(x)) return err(`${pa}: not an object`);
    for (const k of Object.keys(x)) if (!PIC_KEYS.has(k)) warn(`${pa}: an unknown field "${k}"`);
    if (!isStr(x.file) || !PIC.test(x.file)) err(`${pa}: "file" is not img/<name>.jpg or .png (the name letters, digits, . _ and -: the page shows no other)`);
    else if (named.has(x.file)) err(`${pa}: ${x.file} is shown already (${named.get(x.file)})`);
    else named.set(x.file, at);
    if (!isStr(x.caption)) err(`${pa}: "caption" is missing`);
    if (!PIC_WHERE.has(x.where)) err(`${pa}: "where" is not one of ${[...PIC_WHERE].join(', ')}`);
  });
  if (!Array.isArray(p.refs) || p.refs.some(r => !isStr(r))) err(`${at}: "refs" is not a list of texts ([] for none)`);
  scan(at, JSON.stringify(p));
});
if (d && typeof d === 'object') scan(DATA, JSON.stringify({ title: d.title, about: d.about }));

// the pictures: there, a JPEG or a PNG by their bytes, under 2 MB; none unused; nothing else in the folder
const magic = b => (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff ? 'jpg' : b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47 ? 'png' : '');
let bytes = 0;
for (const [file, at] of named) {
  const f = path.join(DIR, ...file.split('/')), st = fs.statSync(f, { throwIfNoEntry: false });
  if (!st || !st.isFile()) { err(`${at}: ${file} is not in the folder`); continue; }
  bytes += st.size;
  if (st.size > MAX_PIC) err(`${file}: ${(st.size / 1048576).toFixed(1)} MB, more than 2 MB`);
  const head = Buffer.alloc(4), fd = fs.openSync(f, 'r');
  fs.readSync(fd, head, 0, 4, 0); fs.closeSync(fd);
  const m = magic(head), ext = /\.png$/i.test(file) ? 'png' : 'jpg';
  if (!m) err(`${file}: neither a JPEG nor a PNG`); else if (m !== ext) err(`${file}: a ${m.toUpperCase()} named .${ext}`);
}
const listed = (await sceneFiles(DIR)).files.map(f => f.path);
for (const p of listed) {
  if (p === DATA) continue;
  if (/^img\/[^/]+$/.test(p)) { if (!named.has(p)) err(`${p}: no post shows it (take it out, or name it in a post)`); if (!PIC.test(p)) err(`${p}: not a name the page shows (letters, digits, . _ and -; .jpg, .jpeg or .png)`); }
  else err(`${p}: not part of a logbook (only ${DATA} and img/<picture>)`);
  const u = uploadPath(p);
  if (u.error) err(`${p}: the relay would refuse it (${u.error})`);
}
if (fs.existsSync(path.join(DIR, 'layout.json'))) err('layout.json: not part of a logbook (the studio would take the folder for a scene of its own)');

for (const w of warnings) console.log('  warning: ' + w);
for (const e of errors) console.log('  ERROR: ' + e);
const days = new Set(posts.map(p => p && p.date)).size;
console.log(`${DIR}: ${posts.length} posts over ${days} days, ${named.size} pictures (${(bytes / 1048576).toFixed(1)} MB)` +
  (errors.length ? `: ${errors.length} error${errors.length > 1 ? 's' : ''}` : ': fine') + (warnings.length ? `, ${warnings.length} warning${warnings.length > 1 ? 's' : ''}` : ''));
process.exit(errors.length ? 1 : 0);
