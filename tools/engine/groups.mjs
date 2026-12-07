// Part groups, shared default engine files and the duplicate-name check of the story builds (slice P1-3; tools/engine/
// SPEC.md, "Groups, defaults and the duplicate-name check"). All three are resolved when a story is built
// (tools/engine/story.mjs): the story's main.js keeps plain //#use lines, so engine.js and the shells that open the
// stories never see a group.
// - A group names a list of parts of one area (GROUPS below). A story's engine file writes `//#use @xr`, and the build
//   puts the group's own lines in its place: plain //#use lines, in the group's order and wrapping (and its comment
//   lines), the very text a story that wrote them out holds. `-name` on the group's line drops a part of it (the story
//   declares its own, or takes it on a line of its own elsewhere); a //#use line the drops empty goes, and with it the
//   comment lines just above it in the group. A line that names a group names only groups and -names, and no part twice
//   (a group once, never beside a group that holds it).
// - A story whose src/engine/ has no e1_head.js, e2_scene.js, e5_xr.js, e6_panels.js or e7_app.js takes the file of that
//   name in tools/engine/defaults/ (all five since 7 December 2026: e5_xr.js is `//#use @xr`, the other four were the
//   template's). A missing file with no default fails the build; e3_story.js and e4_explore.js are always the story's own.
// - twice(): a name declared at top level more than once in a story's program (by a part it takes and again: another
//   part, the same part taken twice, or the story's own text, its sets and the kit; or twice by its own text) fails the
//   build, naming every place: a replaced part the story forgot to drop would otherwise win, or lose, silently by its
//   place. Copied from the studio's guard (tools/studio/build.mjs, "the guard"): top level is column 0, as every engine
//   file writes it, and (unlike the studio's) at the text's own depth of braces.
// usage: node tools/engine/groups.mjs          (each group: its area, size and the stories that name it; each default and
//                                               the stories that take it, hold a file equal to it, or one that differs
//                                               only in comment and blank lines)
//        node tools/engine/groups.mjs @xr ...  (a group's lines as a story's main.js gets them, its parts' names in order)
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { parts } from './parts.mjs';
const here = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.join(here, '..', '..');
const rel = f => path.relative(ROOT, f).split(path.sep).join('/');
// the engine files a story may leave out (tools/engine/defaults/<name>.js, where one is there)
export const DEFAULTABLE = ['e1_head', 'e2_scene', 'e5_xr', 'e6_panels', 'e7_app'];
export const DEFAULTS = path.join(here, 'defaults');

// ---- the groups: { name: { area, text } }; text: //#use lines (of parts, or of groups of the same area) and comments
const XR_CORE = [
  '//#use WEBXR XR _xd _xq2 _xa _xX xrPlace xrPlaceLife xrCap xrRecenterAsk xrRecenter xrLifeHome xrLabelMode xrCardMode',
  '//#use xrFreeOn xrSig xrWalking xrPanels xrRoomOnly xrAway _xrNoWalk xrIdle compileLate xrWarm xrCards xrAllHere xrCaption _fq yawOf',
  '//#use xrQ xrSceneRot xrPanelPose xrRigTurn xrFace xrSettings LBL_STYLE labelWords labelPaint labelTex labelRedraw',
  '//#use labelSprite labelSign dropSprite hideLabelXR placeLabelXR xrLabelH xrTip _prc pickMemo pickRay xrController xrLetGo buzz',
  '//#use rayAngles startDrag dragGlobe xrPress xrPressScene xrRelease xrReleaseScene xrGrab xrGrabScene _gq carry',
  '//#use xrCarryScene xrResize xrPoint xrBallHit xrSceneHit xrDrag xrSticks _xUp xrBegin xrPosed xrPointed xrUpdate',
  '//#use xrExtraAlpha xrClickPick xrMinD xrZoom xrMsg xrStart xrOnReset xrEnterScene xrOnEnter xrStars XR_AWAY_MS',
  '//#use xrVisibility xrFreshStart xrAdopt xrEnded xrOnEnd xrSetup',
].join('\n');
const XR_HOME_COMMENT = '// the shell\'s Stories screen and the sticks on a carried scene or panel (v270)';
export const GROUPS = {
  // e5_xr: the headset, 93 parts: the session, placing, labels, pointing, the grip, the sticks, the panels' frame
  'xr-core': { area: 'e5_xr', text: XR_CORE },
  // e5_xr: the shell's Stories screen and the sticks on a carried scene or panel (v270), 20 parts
  'xr-home': { area: 'e5_xr', text: '//#use XR_HOME xrHomeOK xrHome steers stkCarry trigOnly trigFree holdStick HS holdSticks HOLD holdDz holdTrig holdInit OWN_ORDER ownNear ownUp ownFacing ownTurn ownIdx' },
  // e5_xr: the whole list of nine stories (micro, mutation, ovary, qubits, soil, topo, and as @xr-core, a blank line and
  // @xr-home: cellstress, crowds, hello), 113 parts; tools/engine/defaults/e5_xr.js
  xr: { area: 'e5_xr', text: ['//#use @xr-core', XR_HOME_COMMENT, '//#use @xr-home'].join('\n') },
  // e5_xr: @xr with xrOn after xrZoom (what a story hears of the headset: xrOn('enter' | 'end' | 'reset', fn)), 114 parts:
  // airports takes it (step 18, its own lines after it); proteins and spatial hold the same list, wrapped otherwise there
  // and with their own code between its lines
  'xr-on': { area: 'e5_xr', text: [XR_CORE.replace(' xrZoom ', ' xrZoom xrOn '), XR_HOME_COMMENT, '//#use @xr-home'].join('\n') },
  // e6_panels: a headset panel's drawing, painting and fades, and the main panel's signature, 21 parts
  panel: { area: 'e6_panels', text: [
    '//#use head VC vfont cssColor rr wrapLines textBlock fitText fitTitle vButton swatch makePanel panelDepth panelTick',
    '//#use panelPaint FADE FADECV panelFade panelSend panelPatch',
    '//#use sigMain',
  ].join('\n') },
  // e7_app: the narration's sync, the slideshow and the sound effects, 26 parts
  audio: { area: 'e7_app', text: [
    '//#use audioSync audioFollow audioLabel audioToggle SLIDE slidesOn slideStop slideVoice slideStep slideTail slideSound',
    '//#use slideNext slideToggle slideSig slideDOM SFXQ sfxCue sfxHold sfxN _sfv sfxWhere sfxPlay sfxHidden sfxAct sfxStep',
    '//#use sfxPos',
  ].join('\n') },
  // e3_story: the story panel's chapter sections and their timed elements (ST.items), 2 parts (slice P1-5): a block inside
  // buildStory, where the story's html (one chapter's panel text a key) is written
  chapters: { area: 'e3_story', text: '//#use chapterSections chapterItems' },
  // e7_app: the start of initEnd (slice P1-5), 3 parts: the labels' lists, the theme, the buttons, the space bar, playing
  // or paused, the shell's pause and restart, the address (hp) and its &t
  init: { area: 'e7_app', text: '//#use initStart initKeys initPlay' },
  // e2_scene: the globe's look (step 19, 7 December 2026: the globe parts), 17 parts: the land and lakes, the options, the
  // land's picture, the surface's and the glow's shaders and meshes, the light, a point's fade behind it, places and km;
  // what pass and the exposome take (their globes are made by the airports story's buildScene and their own set)
  'globe-look': { area: 'e2_scene', text: [
    '//#use GLOBE_LAND globeOptions globeBytes globeRings globeW globeMask globeTexture globeGLSL globeMaterial atmosphereMaterial',
    '//#use globeSphere globeAtmosphere globeLight globeShows globeXYZ globeLL globeKm',
  ].join('\n') },
  // e2_scene: @globe-look, a globe as a set (globeSet, globePrep) and the globe's camera on a page (globePose, applyCamera~2),
  // 21 parts: a globe story's e2_scene.js takes it in place of applyCamera, after const GLOBE = globeOptions({ ... })
  globe: { area: 'e2_scene', text: ['//#use @globe-look', '//#use globeSet globePrep globePose applyCamera~2'].join('\n') },
  // e3_story: a globe story's camera ([lat, lon, height, tilt, heading] waypoints, eased, the longitude unwrapped) and its
  // labels' fade behind the globe, 10 parts, in place of buildCamera, storyCam and setYaw
  globecam: { area: 'e3_story', text: '//#use globeToView globeFromView globeCam globeSetCam buildCamera~4 globeCamAt storyCam~3 setYaw~2 labelFade' },
  // e4_explore: a globe story's explore camera and its view in a shared room, 8 parts, in place of orbit, flyTo, orbitStep,
  // collabView and collabSetView
  'globe-orbit': { area: 'e4_explore', text: '//#use orbit~2 flyTo~2 orbitStep~2 orbitZoom orbitDrag globeOrbitFrom collabView~3 collabSetView~3' },
};

const USE = /^\/\/#use (.+)$/;
const toks = line => line.trim().split(/\s+/);
// (own keys only: @toString or @constructor is no group)
const isGroup = g => Object.prototype.hasOwnProperty.call(GROUPS, g);
// a group's lines with the drops taken out: [text] (a //#use line left with no part goes, with the comments just above it)
function groupLines(g, drops, stack = []) {
  if (!isGroup(g)) throw new Error(`no group @${g} (tools/engine/groups.mjs: ${Object.keys(GROUPS).map(n => '@' + n).join(' ')})`);
  if (stack.includes(g)) throw new Error(`the group @${g} names itself (${[...stack, g].map(n => '@' + n).join(' > ')})`);
  const out = [];
  let pend = [];
  for (const l of GROUPS[g].text.split('\n')) {
    const m = USE.exec(l);
    if (!m) { if (l && !/^\/\//.test(l)) throw new Error(`the group @${g} holds a line that is neither //#use nor a comment: ${l}`); pend.push(l); continue; }
    const t = toks(m[1]);
    let lines;
    if (t.some(n => n[0] === '@')) {
      if (!t.every(n => n[0] === '@')) throw new Error(`the group @${g}: a //#use line naming a group names only groups: ${l}`);
      lines = t.flatMap(n => {
        const h = n.slice(1);
        if (isGroup(h) && GROUPS[h].area !== GROUPS[g].area) throw new Error(`the group @${g} (${GROUPS[g].area}) names @${h}, a group of ${GROUPS[h].area}`);
        return groupLines(h, drops, [...stack, g]);
      });
    } else {
      const keep = t.filter(n => !drops.has(n));
      lines = !keep.length ? [] : keep.length === t.length ? [l] : ['//#use ' + keep.join(' ')];
    }
    if (lines.length) out.push(...pend, ...lines);
    pend = [];
  }
  return out.concat(pend);
}
// a group's part names, in order
export function groupNames(g) {
  return groupLines(g, new Set()).flatMap(l => { const m = USE.exec(l); return m ? toks(m[1]) : []; });
}
// every group well formed: its parts in its area's parts file, no part twice, no group of another area
export function checkGroups() {
  const bad = [];
  for (const g of Object.keys(GROUPS)) {
    try {
      const names = groupNames(g), P = parts(GROUPS[g].area), seen = new Set();
      for (const n of names) {
        if (!P.has(n)) bad.push(`@${g}: tools/engine/${GROUPS[g].area}.js has no part ${n}`);
        if (seen.has(n)) bad.push(`@${g} names ${n} twice`);
        seen.add(n);
      }
    } catch (e) { bad.push(e.message); }
  }
  return bad;
}

// a story's engine file with its group lines resolved: { text, uses: [{ name, line, via }] } (via: the group line's text,
// for a part a group brought; line: the line of the file that named it). Throws, naming the file and the line, on an
// unknown group, a group of another area, a -name not in the line's groups, a line that mixes groups and parts, a group
// line that drops every part, groups on one line that name a part twice, or an indented //#use line naming a group (it
// would be neither expanded nor taken out). A line ending in \r (a checkout with Windows line ends) is read without it,
// and the group's lines it becomes end in \r too
export function resolve(text, area, file = `engine/${area}.js`) {
  const out = [], uses = [];
  text.split('\n').forEach((whole, i) => {
    const at = `${file} line ${i + 1}`, cr = whole.endsWith('\r') ? '\r' : '', line = cr ? whole.slice(0, -1) : whole;
    if (/^\s+\/\/#use\s(.*\s)?[@-]\S/.test(line)) throw new Error(`${at}: an indented //#use line with a group or a -name; write it at column 0`);
    const m = USE.exec(line);
    if (!m) { out.push(whole); return; }
    const t = toks(m[1]), gs = t.filter(n => n[0] === '@'), drops = t.filter(n => n[0] === '-');
    if (!gs.length && !drops.length) { out.push(whole); for (const n of t) uses.push({ name: n, line: i + 1, via: null }); return; }
    if (!gs.length) throw new Error(`${at}: ${drops.join(' ')} with no group: a -name drops a part of a group named on the same line (//#use @group -name)`);
    const plain = t.filter(n => n[0] !== '@' && n[0] !== '-');
    if (plain.length) throw new Error(`${at}: a //#use line naming a group names only groups and -names; put ${plain.join(' ')} on a //#use line of its own`);
    const D = new Set(drops.map(n => n.slice(1)));
    let lines, all;
    try {
      for (const n of gs) if (isGroup(n.slice(1)) && GROUPS[n.slice(1)].area !== area) throw new Error(`@${n.slice(1)} is a group of ${GROUPS[n.slice(1)].area}, not of ${area}`);
      all = gs.flatMap(n => groupNames(n.slice(1)));
      lines = gs.flatMap(n => groupLines(n.slice(1), D));
    } catch (e) { throw new Error(`${at}: ${e.message}`); }
    const two = [...new Set(all.filter((n, k) => all.indexOf(n) !== k))];
    if (two.length) throw new Error(`${at}: ${gs.join(' ')} name ${two.slice(0, 3).join(' ')}${two.length > 3 ? ` and ${two.length - 3} more` : ''} twice: name each group once, and no group beside one that holds it`);
    for (const d of D) if (!all.includes(d)) throw new Error(`${at}: -${d}: ${gs.join(' ')} has no part ${d}`);
    if (!lines.some(l => USE.test(l))) throw new Error(`${at}: the drops leave ${gs.join(' ')} no part`);
    out.push(...lines.map(l => l + cr));
    for (const l of lines) { const u = USE.exec(l); if (u) for (const n of toks(u[1])) uses.push({ name: n, line: i + 1, via: line }); }
  });
  return { text: out.join('\n'), uses };
}

// a story's engine file f (e1_head, e5_xr ...) as the build reads it: its own (src/engine/<f>.js) or the default
// (tools/engine/defaults/<f>.js), groups resolved. { text, raw, file, isDefault, uses }; file: the path from the repository
// root. defaults: another checkout's defaults folder (tools/engine/hooks.mjs --root)
export function engineFile(src, f, defaults = DEFAULTS) {
  const own = path.join(src, 'engine', f + '.js'), def = path.join(defaults, f + '.js');
  let file, isDefault = false;
  if (fs.existsSync(own)) file = own;
  else if (DEFAULTABLE.includes(f) && fs.existsSync(def)) { file = def; isDefault = true; }
  else throw new Error(`${rel(own)} is missing${DEFAULTABLE.includes(f) ? ` and tools/engine/defaults/ has no ${f}.js` : `: ${f}.js is always the story's own`}`);
  const raw = fs.readFileSync(file, 'utf8'), name = rel(file), r = resolve(raw, f, name);
  return { text: r.text, raw, file: name, isDefault, uses: r.uses, area: f };
}
// whether a story has an engine file of that area (its own or a default)
export function hasEngine(src, f, defaults = DEFAULTS) {
  return fs.existsSync(path.join(src, 'engine', f + '.js')) || (DEFAULTABLE.includes(f) && fs.existsSync(path.join(defaults, f + '.js')));
}

// ---- the duplicate-name check
// the names a text declares at top level (column 0 and at the text's own depth of braces, base: e1_head's own text is
// inside HOST.register's function, 1; outside comments, strings, template literals and regular expressions): [{ name,
// line }] (a function, a class, each declarator of a const, let or var at depth 0 of its first line). (The depth, which the
// studio's guard does not count: airports', proteins' and spatial's sets/model.js, pasted inside a function of their own,
// declare GL, $, buildScene ... at column 0 without meeting the parts'.)
const KW = new Set(['return', 'typeof', 'instanceof', 'in', 'of', 'new', 'delete', 'void', 'throw', 'case', 'do', 'else', 'yield', 'await']);
function declNames(l) {
  let m = /^(?:async\s+)?function\s*\*?\s*([\w$]+)/.exec(l) || /^class\s+([\w$]+)/.exec(l);
  if (m) return [m[1]];
  if (!(m = /^(?:const|let|var)\s+/.exec(l))) return [];
  const names = [];
  let d = 0, q = null, head = true, pat = '';   // each declarator at depth 0: its name, or the names of its { } or [ ] pattern
  for (let k = m[0].length; k < l.length; k++) {
    const c = l[k];
    if (q) { if (c === '\\') k++; else if (c === q) q = null; continue; }
    if (c === '/' && l[k + 1] === '/') break;
    if (c === '/' && l[k + 1] === '*') { const e = l.indexOf('*/', k + 2); if (e < 0) break; k = e + 1; continue; }
    if (c === '\'' || c === '"' || c === '`') { q = c; continue; }
    if (head) {
      if (d === 0 && /[\w$]/.test(c)) { const w = /^[\w$]+/.exec(l.slice(k, k + 200))[0]; names.push(w); k += w.length - 1; head = false; continue; }
      if ('{['.includes(c)) { d++; continue; }
      if ('}]'.includes(c)) { if (--d === 0) { names.push(...pat.replace(/[\w$]+\s*:/g, '').replace(/=[^,}\]]*/g, '').match(/[\w$]+/g) || []); pat = ''; head = false; } continue; }
      if (d > 0) { pat += c; continue; }
      continue;
    }
    if ('{(['.includes(c)) d++; else if ('})]'.includes(c)) d--; else if (c === ',' && d === 0) head = true;
  }
  return names;
}
export function topLevel(text, base = 0) {
  const res = [], n = text.length, tpl = [];   // tpl: for each template literal whose ${} we are in, the braces open inside it
  let i = 0, prev = '', line = 1, start = true, depth = 0;   // prev: the last token's kind ('id', 'kw', 'num', 'str' or the punctuator)
  const lines = (a, b) => { for (let k = a; k < b; k++) if (text.charCodeAt(k) === 10) line++; };
  const template = () => {   // from just after a backtick, or a ${}'s closing brace, to the closing backtick or the next ${
    while (i < n) {
      const c = text[i];
      if (c === '\\') { lines(i, i + 2); i += 2; continue; }
      if (c === '`') { i++; prev = 'str'; return; }
      if (c === '$' && text[i + 1] === '{') { i += 2; tpl.push(0); prev = '{'; return; }
      if (c === '\n') line++;
      i++;
    }
  };
  while (i < n) {
    if (start) {
      start = false;
      if (!tpl.length && depth === base && /[cfvla]/.test(text[i])) { const e = text.indexOf('\n', i); for (const name of declNames(text.slice(i, e < 0 ? n : e))) res.push({ name, line }); }
    }
    const c = text[i], d = text[i + 1];
    if (c === '\n') { line++; i++; start = true; continue; }
    if (c === ' ' || c === '\t' || c === '\r') { i++; continue; }
    if (c === '/' && d === '/') { const e = text.indexOf('\n', i); i = e < 0 ? n : e; continue; }
    if (c === '/' && d === '*') { const e = text.indexOf('*/', i + 2), s = e < 0 ? n : e + 2; lines(i, s); i = s; continue; }
    if (c === '\'' || c === '"') {
      let j = i + 1;
      while (j < n && text[j] !== c && text[j] !== '\n') { if (text[j] === '\\') { lines(j + 1, j + 2); j++; } j++; }
      i = text[j] === c ? j + 1 : j; prev = 'str'; continue;
    }
    if (c === '`') { i++; template(); continue; }
    if (c === '{') { if (tpl.length) tpl[tpl.length - 1]++; else depth++; prev = '{'; i++; continue; }
    if (c === '}') {
      if (tpl.length && tpl[tpl.length - 1] === 0) { tpl.pop(); i++; template(); continue; }
      if (tpl.length) tpl[tpl.length - 1]--; else depth--;
      prev = '}'; i++; continue;
    }
    if (c === '/') {   // a regular expression where a value may start (after '}' too, as the studio's strip reads it)
      if (prev === '' || prev === 'kw' || (prev !== 'id' && prev !== 'num' && prev !== 'str' && prev !== ')' && prev !== ']')) {
        let j = i + 1, cls = false;
        while (j < n && text[j] !== '\n') { const x = text[j]; if (x === '\\') { j += 2; continue; } if (cls) { if (x === ']') cls = false; } else if (x === '[') cls = true; else if (x === '/') break; j++; }
        if (j < n && text[j] === '/') { j++; while (j < n && /[a-z]/i.test(text[j])) j++; i = j; prev = 'str'; continue; }
      }
      prev = '/'; i++; continue;
    }
    if (/[A-Za-z_$\u0080-￿]/.test(c)) { let j = i + 1; while (j < n && /[\w$\u0080-￿]/.test(text[j])) j++; prev = KW.has(text.slice(i, j)) ? 'kw' : 'id'; i = j; continue; }
    if (/[0-9]/.test(c) || (c === '.' && /[0-9]/.test(d))) { let j = i + 1; while (j < n && /[\w.]/.test(text[j])) j++; prev = 'num'; i = j; continue; }
    prev = c; i++;
  }
  return res;
}
// the check: files, engineFile()'s for each of the story's engine files; own, [[where(line, name), text]] of the story's
// other text pasted into its program (the sets, the kit). [] when no name is declared twice at top level, else one message
// a name, each place named (a part: its area and name, the file and line that took it, the group line it came by) and
// what to do
export function twice(files, own = []) {
  const by = new Map(), say = (n, p) => { if (!by.has(n)) by.set(n, []); by.get(n).push(p); };
  for (const f of files) {
    const P = parts(f.area);
    for (const u of f.uses) {
      if (!P.has(u.name)) continue;   // (expand names an unknown part)
      for (const d of topLevel(P.get(u.name))) say(d.name, { part: u.name, area: f.area, file: f.file, isDefault: f.isDefault, line: u.line, via: u.via });
    }
  }
  // (the story's own declarations count whether a part declares the name or not: no built story declares a name twice
  // at top level, 6 December 2026, so two of its own fail too, which the studio's guard leaves alone)
  for (const f of files) for (const d of topLevel(f.raw.replace(/^\/\/#use .*$/gm, ''), f.area === 'e1_head' ? 1 : 0)) say(d.name, { at: `${f.file} line ${d.line}` });
  for (const [where, t] of own) for (const d of topLevel(t)) say(d.name, { at: where(d.line, d.name) });
  const out = [];
  for (const [n, ps] of by) {
    if (ps.length < 2) continue;
    const place = p => p.at || `the part ${p.area} ${p.part} (${p.file} line ${p.line}${p.via ? `, ${p.via.trim()}` : ''})`;
    const fix = [...new Set(ps.filter(p => !p.at).map(p => p.isDefault
      ? `give the story its own engine/${p.area}.js (it takes ${p.file}): ${p.via ? `${p.via.trim()} -${p.part}` : `without ${p.part}`}`
      : p.via ? `write -${p.part} on the group's line (${p.file} line ${p.line})` : `take ${p.part} off the //#use line (${p.file} line ${p.line})`))];
    if (ps.some(p => p.at)) fix.push(fix.length ? 'take out the story\'s own' : 'take out one of the story\'s own');
    out.push(`${n} is declared at top level ${ps.length} times: ${ps.map(place).join(' and ')}. Keep one: ${fix.join('; or ')}`);
  }
  return out;
}

// ---- the report
if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const asked = process.argv.slice(2).filter(a => a[0] === '@');
  if (asked.length) {
    for (const g of asked) {
      if (!isGroup(g.slice(1))) { console.log(`no group ${g} (${Object.keys(GROUPS).map(n => '@' + n).join(' ')})`); process.exit(1); }
      console.log(`${g} (${GROUPS[g.slice(1)].area}, ${groupNames(g.slice(1)).length} parts):\n${groupLines(g.slice(1), new Set()).join('\n')}`);
    }
    process.exit(0);
  }
  const bad = checkGroups();
  for (const b of bad) console.log(b);
  const keys = fs.readdirSync(path.join(ROOT, 'packages')).sort().filter(k => fs.existsSync(path.join(ROOT, 'packages', k, 'src', 'engine')));
  const named = new Map(Object.keys(GROUPS).map(g => [g, []]));
  for (const k of keys) {
    const src = path.join(ROOT, 'packages', k, 'src');
    for (const f of fs.readdirSync(path.join(src, 'engine')).filter(f => f.endsWith('.js'))) {
      for (const m of fs.readFileSync(path.join(src, 'engine', f), 'utf8').matchAll(/^\/\/#use (.*@.*)$/gm))
        for (const t of toks(m[1])) if (t[0] === '@' && named.has(t.slice(1))) named.get(t.slice(1)).push(k + (/ -/.test(' ' + m[1]) ? ` (${toks(m[1]).filter(x => x[0] === '-').join(' ')})` : ''));
    }
  }
  for (const [g, ks] of named) console.log(`@${g.padEnd(8)} ${GROUPS[g].area.padEnd(10)} ${String(groupNames(g).length).padStart(3)} parts  ${ks.length ? ks.join(', ') : '(no story names it)'}`);
  // (near: the same but for whole comment lines and blank lines (//#use and //@@ lines kept): without its own file such a
  // story's main.js changes in those lines only, so whether it goes is a choice, its comments lost)
  const norm = t => t.split('\n').filter(l => /\S/.test(l) && !/^\s*\/\/(?!#use |@@)/.test(l)).join('\n');
  for (const f of DEFAULTABLE) {
    const def = path.join(DEFAULTS, f + '.js');
    if (!fs.existsSync(def)) continue;
    const want = resolve(fs.readFileSync(def, 'utf8'), f, rel(def)).text, take = [], same = [], near = [];
    for (const k of keys) {
      const src = path.join(ROOT, 'packages', k, 'src');
      if (!fs.existsSync(path.join(src, 'engine', f + '.js'))) take.push(k);
      else if (engineFile(src, f).text === want) same.push(k);
      else if (norm(engineFile(src, f).text) === norm(want)) near.push(k);
    }
    console.log(`defaults/${f}.js: taken by ${take.length ? take.join(', ') : 'no story'}; the same text in ${same.length ? same.join(', ') + ' (each may go)' : 'no story\'s own file'}${near.length ? `; the same but for comment and blank lines in ${near.join(', ')}` : ''}`);
  }
  process.exit(bad.length ? 1 : 0);
}
