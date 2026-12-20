#!/usr/bin/env node
// The contract test's own test: tools/spec/scan.mjs's parsing, on small texts and on a made-up checkout in the system's
// temporary folder (no page, no browser). node tools/spec/test-contract.mjs
// The made-up checkout is left where it is (SPEC_TMP, else the system's temporary folder) for the system to clear: this
// test deletes nothing, so a session that may not delete can run it.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import * as S from './scan.mjs';
import * as SF from './surface.mjs';

let bad = 0, n = 0;
const eq = (what, got, want) => {
  n++;
  const g = JSON.stringify(got instanceof Set ? [...got].sort() : got instanceof Map ? Object.fromEntries([...got].sort()) : got);
  const w = JSON.stringify(want);
  if (g !== w) { bad++; console.log('FAIL ' + what + '\n     got  ' + g + '\n     want ' + w); }
};

// comments out, strings, template literals and regular expressions kept
eq('line comment', S.stripComments('a = 1; // HOST.x\nb'), 'a = 1; \nb');
eq('block comment', S.stripComments('a /* HOST.y */ b'), 'a   b');
eq('slashes in a string', S.stripComments("u = 'http://x'; // c"), "u = 'http://x'; ");
eq('slashes in a template', S.stripComments('u = `//${a}//`;'), 'u = `//${a}//`;');
eq('a regular expression', S.stripComments('r = /a\\/\\/b/g; // c'), 'r = /a\\/\\/b/g; ');
eq('a regular expression after return', S.stripComments('return /x\\/y/.test(s); // c'), 'return /x\\/y/.test(s); ');
eq('a division', S.stripComments('c = a / b / 2; // d'), 'c = a / b / 2; ');
eq('a class with a slash', S.stripComments('r = /[/]x/; // d'), 'r = /[/]x/; ');
eq('an escaped quote', S.stripComments("s = 'it\\'s // no'; // yes"), "s = 'it\\'s // no'; ");

// HOST names
const u = S.hostUses('HOST.room.away(); HOST.collab.effect(1); if (HOST.room && HOST.room.recenter) x; // HOST.gone\nmyHOST.no; a.HOST.no2; HOST.bench.ab');
eq('HOST members', u.one, { bench: 1, collab: 1, room: 3 });
eq('HOST forms', u.two, { 'bench.ab': 1, 'collab.effect': 1, 'room.away': 1, 'room.recenter': 1 });
const c = S.curReads('if (HOST.cur && HOST.cur.peek) this.cur.dispose(); HOST.cur.collab.state(); HOST.cur.collab.APP; // HOST.cur.old');
eq('the shell reads of a story', c.cur, ['collab', 'dispose', 'peek']);
eq('and of its collab', c.collab, ['APP', 'state']);

// peek
eq('peek arguments', S.peekArgs("p.peek('XR.on') + c.peek(\"GL.camera\") + c.peek(`setCtl(X.scene, ${v})`) + c.peek(name)"), ['XR.on', 'GL.camera', 'setCtl(X.scene,  0 )']);
eq('peek roots', S.peekRoots('XR.on && XR.stories && showTab(\'x\')'), ['XR', 'showTab']);
eq('peek roots leave locals out', S.peekRoots('(() => { const a = GL.camera; let { b, c: d } = APP; return [a, b, d].map(x => x + LOAD.ms); })()'), ['APP', 'GL', 'LOAD']);
eq('peek roots leave keys, comments and built-ins out', S.peekRoots('({ key: CH.length, t: Math.round(storyT) }) // XR'), ['CH', 'storyT']);
eq('peek roots leave strings out', S.peekRoots('APP["XR"] + \'GL\''), ['APP']);
eq('peek roots leave every declarator out', S.peekRoots('(() => { let sd = 7, x = f(1, 2), y = [0, 1]; const a = 1, a3 = GL.rig; return x + y + a3 + XR.on; })()'), ['GL', 'XR', 'f']);
eq('peek roots leave catch and loop names out', S.peekRoots('(() => { for (const k of Object.keys(X)) try { k; } catch (e) { e; } return 0; })()'), ['X']);
eq('declared names', S.declared('const a = 1, b = g(2, 3), { c, d: e, ...f } = o; let [h, i = 2] = p; var j;'), ['a', 'b', 'c', 'e', 'f', 'h', 'i', 'j']);
eq('peek chains', S.peekChains('(() => { const a = APP; XR.session && XR.session.visibilityState; APP.seek(3); GL.rig.matrixWorld.elements; a.t; X?.sel; })()'),
  ['APP.seek', 'GL.rig', 'GL.rig.matrixWorld', 'X.sel', 'XR.session', 'XR.session.visibilityState']);
eq('three.js names', S.threeNames('new THREE.Mesh(g, m); x.THREE.no; // THREE.Gone\nT = THREE.LuminanceFormat;'), ['LuminanceFormat', 'Mesh']);
eq('renderer names', S.rendererNames('renderer.xr.getController(0); GL.renderer.setAnimationLoop(f); R.state.bindTexture(1); r.info.render; a.r.no; R.foo.bar; r.toString();'),
  ['foo', 'info', 'info.render', 'setAnimationLoop', 'state', 'state.bindTexture', 'xr', 'xr.getController']);
eq('renderer names in a tool (renderer. only)', S.rendererNames('GL.renderer.info.memory; r.vr.length', { short: false }), ['info', 'info.memory']);

// the page
eq('address switches read', S.switchReads("hp.get('relay') || hp.has(\"dev\"); x.get('nope')"), ['dev', 'relay']);
eq('address names in a tool', S.addressNames("url + '#airports&t=60&dev', '?bench=1', '#s=ABC'"), ['airports', 'bench', 'dev', 's', 't']);
eq('ids looked up', S.idRefs("document.getElementById('btnVR'); $('#panel'); q.querySelector('#xrgo .b'); byId(\"shared\"); 'a#b'"), ['btnVR', 'panel', 'shared', 'xrgo']);
eq('ids in markup', S.markupIds('<div id="a"></div><b id="b-c">'), ['a', 'b-c']);
eq('ids a script makes', S.scriptIds("e.id = 'benchBar'; h = '<div id=\"benchCard\">'; o = { id: 'x1' }"), ['benchBar', 'benchCard', 'x1']);
eq('storage keys', S.storageKeys("localStorage.setItem('runAuto', 'off'); sessionStorage.getItem(\"livePlace\"); localStorage.removeItem(`benchOn`)"), ['benchOn', 'livePlace', 'runAuto']);
eq('storage keys through the shell\'s helpers', S.storageKeys("ses.get('liveReloadAt'); ses.put('liveReloadAt', 1); getJ('benchJob')"), ['benchJob', 'liveReloadAt']);
eq('a quoted key', [S.quoted("x('collabMenus')", 'collabMenus'), S.quoted('`collabRoom.${c}`', 'collabRoom.'), S.quoted('collabMenus', 'collabMenus')], [true, true, false]);
eq('story.json fields entry() reads', S.entryFields("x\n  function entry(o) {\n    if (o.key && o.api) y(o.title, files['main.js']);\n    return m;\n  }\nz(o.other)"), ['api', 'key', 'title']);
eq('FORMAT', S.formatOf("  const FORMAT = 'networks-78';   // c"), 'networks-78');
eq('VERSION', S.versionOf("const VERSION = 'networks-v363';"), 'networks-v363');
eq('the stamp', S.stampOf("  shell: { n: 363, id: '468907848cc9804a', format: 'networks-78' },"), { n: 363, id: '468907848cc9804a', format: 'networks-78' });

// a made-up checkout: the whole scan, end to end
const root = fs.mkdtempSync(path.join(process.env.SPEC_TMP || os.tmpdir(), 'contract-'));
const put = (f, t) => { fs.mkdirSync(path.dirname(path.join(root, f)), { recursive: true }); fs.writeFileSync(path.join(root, f), t); };
put('packages/one/src/sets/a.js', "HOST.room.away(); document.getElementById('panel'); // HOST.old\n");
put('packages/one/src/vendor/x.js', 'HOST.vendored();\n');
put('packages/one/story.json', '{"key":"one","api":1,"title":"One","order":3,"needs":340}');
put('packages/one/main.js', "HOST.register('one', function () { function selectCity() {} const NET_ALL = []; });\n");
put('packages/two/story.json', '{"key":"two","api":1,"title":"Two","needs":355}');
put('packages/two/src/e7.js', "const hp = new URLSearchParams(''); hp.get('tab'); hp.has('explore'); localStorage.getItem('passLang');\n");
put('tools/engine/e1.js', 'HOST.collab.effect(); HOST.makeRenderer(); new THREE.Mesh(); GL.renderer.xr.getController(0);\n');
put('tools/smoke.mjs', "page.evaluate(() => HOST.cur.peek('XR.on')); page.goto(url + '#one&dev&tab=x'); localStorage.setItem('runAuto', 'off'); $('#btnVR'); $('#benchBar'); HOST.xr.setHz(90);\n" +
  "c.peek('selectCity(2); let q = 1, junk = 2; NET_ALL.length + q + nowhere');\n");
put('index.html', "<div id=\"panel\"></div><button id=\"btnVR\"></button>\n<script>\nconst hp = new URLSearchParams(''); hp.get('dev'); hp.has('bench');\nHOST.cur.dispose(); HOST.cur.collab.state(); localStorage.getItem('runAuto');\n  function entry(o) {\n    o.key; o.title;\n    return m;\n  }\n</script>\n");
// the bench as a developer tool of the extras' slot (extras/bench/, dev: true), as it lives since it left the root
put('extras/bench/extra.json', '{"key":"bench","api":1,"title":"Bench","entry":"bench.js","needs":377,"dev":true,"global":"bench"}');
put('extras/bench/bench.js', "el.id = 'benchBar'; HOST.cur.peek('setCtl(X.scene, 1)'); HOST.bench.state(); R.state.bindTexture(0);\n");
const all = S.scanAll(root), pg = S.scanPage(root);
eq('scan: story-side members (vendor left out)', Object.keys(all.members), ['collab', 'makeRenderer', 'room']);
eq('scan: forms', Object.keys(all.forms), ['collab.effect', 'room.away']);
eq('scan: tool members', Object.keys(all.toolMembers), ['cur', 'xr']);
eq('scan: tool and module forms', Object.keys(all.toolForms), ['bench.state', 'cur.peek', 'xr.setHz']);
eq('scan: three.js names', all.three, ['Mesh']);
eq('scan: renderer candidates', all.renderer, ['state', 'state.bindTexture', 'xr', 'xr.getController']);
eq('scan: where the roots are declared', all.peekDecl, { NET_ALL: ['packages/one/main.js'], selectCity: ['packages/one/main.js'] });
eq('scan: chains', all.peekChains, ['NET_ALL.length', 'X.scene', 'XR.on']);
eq('the highest needs', S.topNeeds(root), { n: 355, key: 'two' });
eq('scan: the shell reads (bench.js too)', [all.curReads, all.collabReads], [['collab', 'dispose', 'peek'], ['state']]);
eq('scan: peek roots (shell and tools)', Object.keys(all.peekRoots), ['NET_ALL', 'X', 'XR', 'nowhere', 'selectCity', 'setCtl']);
eq('scan: switches the shell reads', all.switches, ['bench', 'dev']);
eq('page: ids', pg.ids, { benchBar: { made: 'extras/bench/bench.js', by: 'tools' }, btnVR: { made: 'html', by: 'tools' }, panel: { made: 'html', by: 'stories' } });
eq('page: storage', pg.storage, { runAuto: ['tools/smoke.mjs'] });
eq('page: the keys the shell and the stories keep', pg.settings, { passLang: ['packages/two/src/e7.js'], runAuto: ['index.html'] });
eq('page: switches a story reads that the tools use', pg.storySwitches, ['tab']);
eq('page: switches the tools use', pg.switches, ['dev']);
eq('page: fields', [pg.entryFields, pg.storyFields], [['key', 'title'], ['api', 'key', 'needs', 'order', 'title']]);


// ---- HOST's groups (the modularity and code review, plan row MR, row 8): the pure parts, then a made-up checkout with each
// refusal, every one in a sentence that says what to do
eq('globs: ** any folders, * one name', [S.globRe('packages/*/src/**').test('packages/one/src/sets/a.js'), S.globRe('packages/*/src/**').test('packages/one/main.js'),
  S.globRe('tools/engine/**/*.js').test('tools/engine/e1.js'), S.globRe('tools/engine/**/*.js').test('tools/engine/defaults/e7.js'), S.globRe('tools/engine/**/*.js').test('tools/engine/pack.mjs'),
  S.globRe('stories/studio*.js').test('stories/studio-edit.js'), S.globRe('sw.js').test('xsw.js')], [true, false, true, true, false, true, false]);
const FM = { 'packages/*/src/**': 'story:<package>', 'tools/engine/**/*.js': 'story', 'tools/studio/engine/**': 'story:studio', 'index.html': 'skip',
  'tools/shell/**': 'shell', 'tools/spec/**': 'skip', 'tools/**': 'tools' };
eq('audiences: the first glob that matches', ['packages/two/src/sets/b.js', 'tools/engine/e1.js', 'tools/studio/engine/e2.js', 'tools/shell/index/03.js', 'tools/smoke.mjs', 'tools/spec/x.mjs', 'nowhere.js']
  .map(f => { const a = S.audienceOf(f, FM); return a ? a.aud + ':' + a.key : null; }), ['story:two', 'story:', 'story:studio', 'shell:', 'tools:', 'skip:', null]);
eq('audiences: the pass story\'s git-ignored copies of another story\'s sources are skipped, its own sources are its own', ['packages/pass/src/gen/airports.js', 'packages/pass/src/sets/a.js']
  .map(f => S.audienceOf(f, S.FILES_SEED).aud + ':' + S.audienceOf(f, S.FILES_SEED).key), ['skip:', 'story:pass']);
const hf = S.hostForms("if (HOST.bench) HOST.bench.ab('x'); HOST.room = {}; HOST.go?.(1); x = `HOST.${n}`; function f() { const Co = HOST.collab; Co.keypad(); Co?.now(); }\nCo.notHere(); // HOST.gone");
eq('hostForms: uses, bare reads, an alias in its block, no write and no template', [hf.one, hf.two, hf.bare].map(m => Object.fromEntries([...m].sort())),
  [{ bench: 2, collab: 1, go: 1 }, { 'bench.ab': 1, 'collab.keypad': 1, 'collab.now': 1 }, { bench: 1, collab: 1, go: 1 }]);
eq('literalKeys: own keys, getters and methods, not inner ones', S.literalKeys("const HOST = { list: [], cur: null, a: { inner: 1 }, f(x) { return { no: x }; }, get picking() { return /}/.test(''); }, last };", /\bconst HOST = \{/),
  ['list', 'cur', 'a', 'f', 'picking', 'last']);
eq('allowed: tools any, shell story and shell, a story the story group (only where listed)',
  [S.allowed({ g: 'tools' }, 'tools', ''), S.allowed({ g: 'shell' }, 'shell', ''), S.allowed({ g: 'tools' }, 'shell', ''), S.allowed({ g: 'story', only: ['a'] }, 'shell', ''),
    S.allowed({ g: 'shell' }, 'story', 'a'), S.allowed({ g: 'story', only: ['a'] }, 'story', 'a'), S.allowed({ g: 'story', only: ['a'] }, 'story', 'b'), S.allowed({ g: 'story', only: ['a'] }, 'story', '')],
  [true, true, false, true, false, true, false, false]);

const gr = fs.mkdtempSync(path.join(process.env.SPEC_TMP || os.tmpdir(), 'groups-'));
const gput = (f, t) => { fs.mkdirSync(path.dirname(path.join(gr, f)), { recursive: true }); fs.writeFileSync(path.join(gr, f), t); };
gput('packages/one/story.json', '{"key":"one"}');
gput('index.html', '<script>const HOST = { list: [], cur: null, register(k, f) {}, get picking() { return 0; } };\nHOST.room = {}; HOST.cards = () => 1; HOST.notes = {}; HOST.flight = {};\n' +
  'HOST.collab = { effect() {}, press() {}, keypad() {}, internals() {}, idle() {} };</script>\n');
// (the bench as it lives since it left the root: a developer tool's folder, the tools' audience by the scan's rule, no line of FM's)
gput('extras/bench/extra.json', '{"key":"bench","api":1,"title":"Bench","entry":"bench.js","needs":377,"dev":true,"global":"bench"}');
gput('extras/bench/bench.js', "HOST.bench = { ab() {}, state() {} };\n");
gput('tools/smoke.mjs', "page.evaluate(() => HOST.bench.state() + HOST.collab.internals() + HOST.cur);\n");
gput('tools/spec/fixture.mjs', "'HOST.made.up';\n");
const GOOD = { one: "HOST.register('one'); HOST.room.inRoom; HOST.collab.effect(); if (HOST.bench && HOST.bench.ab) HOST.bench.ab('x'); HOST.picking;\n",
  engine: 'HOST.collab.press(); HOST.room.away(); HOST.list;\n', studio: 'HOST.flight.on(); HOST.collab.keypad();\n', shell: 'HOST.cards(); HOST.notes.x; HOST.room.away(); HOST.cur;\n' };
const base = () => { gput('packages/one/src/a.js', GOOD.one); gput('tools/engine/e1.js', GOOD.engine); gput('tools/studio/engine/e1.js', GOOD.studio); gput('tools/shell/index/03.js', GOOD.shell); gput('newmod.js', '// no names\n'); gput('tools/smoke.mjs', "page.evaluate(() => HOST.bench.state() + HOST.collab.internals() + HOST.cur);\n"); };
const SURF = { files: FM, host: { list: { g: 'story' }, cur: { g: 'shell' }, register: { g: 'story' }, picking: { g: 'story' }, room: { g: 'story' }, cards: { g: 'shell' },
  collab: { g: 'story' }, bench: { g: 'tools', forms: { ab: 'story' } }, flight: { g: 'story', only: ['studio'] }, notes: { g: 'story', only: ['two'] } },
  collab: { effect: { g: 'story' }, press: { g: 'story' }, keypad: { g: 'story', only: ['studio'] }, internals: { g: 'tools' } }, unused: { host: [], collab: ['idle'] } };
const breaks = (surf = SURF) => S.groupBreaks(surf, S.groupUses(gr, surf.files)).breaks;
const refused = (what, file, text, re, surf) => { base(); gput(file, text); const b = breaks(surf); eq('groups refuse ' + what, b.some(l => re.test(l)) ? 'refused' : b.join(' | ') || 'nothing said', 'refused'); };
base();
eq('groups: the made-up checkout as it is passes', breaks(), []);
eq('groups: the seed reads it (only: the stories that use a name no code every story runs uses; set and called nowhere: unused)', (() => {
  const z = S.seedSurface(S.groupUses(gr, FM), FM); return [z.host.flight, z.host.notes, z.host.room, z.host.bench, z.host.cards, z.collab.keypad, z.collab.internals, z.unused];
})(), [{ g: 'story', only: ['studio'] }, { g: 'shell' }, { g: 'story' }, { g: 'story', only: ['one'] }, { g: 'shell' }, { g: 'story', only: ['studio'] }, { g: 'tools' }, { host: [], collab: ['idle'] }]);
refused('a story using a shell name', 'packages/one/src/a.js', GOOD.one + 'HOST.cards();\n', /^packages\/one\/src\/a\.js \(the story one\) uses HOST\.cards, which is shell: a story uses only the story group/);
refused('a story using a tools form of a split name', 'packages/one/src/a.js', GOOD.one + 'HOST.bench.state();\n', /^packages\/one\/src\/a\.js \(the story one\) uses HOST\.bench\.state, which is tools/);
refused('an only name of another story', 'packages/one/src/a.js', GOOD.one + 'HOST.notes.x;\n', /uses HOST\.notes\.x, which is only for two: use what the story group offers/);
refused('an only name in code every story runs', 'tools/engine/e1.js', GOOD.engine + 'HOST.flight.on();\n', /^tools\/engine\/e1\.js \(code every story runs \(the engine's parts\)\) uses HOST\.flight\.on, which is only for studio: an only name may not be used where every story runs it/);
refused('a studio-only member in a story, through an alias too', 'packages/one/src/a.js', GOOD.one + 'function f() { const Co = HOST.collab; Co.keypad(); }\n', /uses HOST\.collab\.keypad, which is only for studio/);
refused('a name in no group', 'packages/one/src/a.js', GOOD.one + 'HOST.mystery();\n', /^HOST\.mystery, used by packages\/one\/src\/a\.js, is in no group: add "mystery": \{ "g": "story" \} to tools\/spec\/surface\.json's host/);
refused('a member in no group', 'tools/smoke.mjs', 'HOST.collab.brandNew();\n', /^HOST\.collab\.brandNew, used by tools\/smoke\.mjs, is in no group: add "brandNew"/);
for (const [what, text, form] of [['a whole-object alias', 'const H = HOST;\n', '= HOST'], ['destructuring', 'const { room } = HOST;\n', '} = HOST'], ['HOST passed as a value', 'f(1, HOST);\n', 'f(HOST)'],
  ['HOST?.', 'HOST?.room;\n', 'HOST?.'], ['HOST[name]', "HOST['room'];\n", 'HOST['], ['window.HOST', 'window.HOST.room;\n', 'window.HOST']])
  refused(`a story reaching HOST by ${what}`, 'packages/one/src/a.js', GOOD.one + text, new RegExp('^packages/one/src/a\\.js \\(the story one\\) reaches HOST as ' + form.replace(/[.?[\]()$]/g, '\\$&') + ', which the groups cannot read: write each use out as HOST\\.name'));
refused('the engine\'s parts reaching HOST by a whole-object alias', 'tools/engine/e1.js', GOOD.engine + 'const H = HOST;\n', /^tools\/engine\/e1\.js \(code every story runs \(the engine's parts\)\) reaches HOST as = HOST/);
base();
gput('packages/one/src/a.js', GOOD.one + "if (typeof HOST === 'undefined' || !HOST) throw 1;\nHOST.register('one', function (HOST) { return HOST.list; });\n");
gput('tools/shell/index/03.js', GOOD.shell + 'const L = HOST[name];\n');
eq('groups: typeof HOST, a test of it and a parameter named HOST pass in a story; the shell may write HOST[name]', breaks(), []);
refused('a file in no audience', 'newmod.js', 'HOST.list;\n', /^newmod\.js uses HOST but is in no audience: add a glob for it to tools\/spec\/surface\.json's files/);
refused('a name set and in no group', 'tools/shell/index/03.js', GOOD.shell + 'HOST.fresh = 1;\n', /^HOST\.fresh is set by tools\/shell\/index\/03\.js but is in no group/);
refused('the shell using a tools name', 'tools/shell/index/03.js', GOOD.shell + 'HOST.collab.internals();\n', /\(the shell\) uses HOST\.collab\.internals, which is tools: the shell uses only story and shell names/);
refused('an entry that names nothing', 'newmod.js', '// no names\n', /^HOST\.gone is in tools\/spec\/surface\.json but nothing sets or uses it: take it out/, { ...SURF, host: { ...SURF.host, gone: { g: 'shell' } } });
refused('an unused member that is used', 'tools/smoke.mjs', 'HOST.collab.idle();\n', /^HOST\.collab\.idle, used by tools\/smoke\.mjs, is in no group: .*, and take it out of unused$/);
refused('an unused member that is used and grouped', 'tools/smoke.mjs', 'HOST.collab.idle();\n', /^HOST\.collab\.idle is listed as unused, but tools\/smoke\.mjs uses it: take it out/, { ...SURF, collab: { ...SURF.collab, idle: { g: 'tools' } } });
refused('an entry with a group that is none', 'newmod.js', '// no names\n', /^HOST\.cards has g "bogus": one of story, shell, tools/, { ...SURF, host: { ...SURF.host, cards: { g: 'bogus' } } });
refused('only on a name that is not story', 'newmod.js', '// no names\n', /^HOST\.cards has only but is shell/, { ...SURF, host: { ...SURF.host, cards: { g: 'shell', only: ['one'] } } });
base();
gput('tools/shell/index/03.js', GOOD.shell + 'HOST.flight.on();\n');
eq('groups: the shell may use an only story name', breaks(), []);
base();

// ---- the contract given meaning (the second modularity review's row 7, plan row MR2): a story's writes need w, a name
// with rest refuses its unlisted members to a story, every story name says what it does, a story's return is held to the
// member table and its state's shape to its record
const hw = S.hostForms("HOST.session = s; HOST.mode += 1; if (HOST.a == b) HOST.c === d; f(HOST.e => 1); HOST.room.x = 2; HOST.go(HOST.list);");
eq('hostForms: a bare assignment (=, +=) is a write, not a use; == and === are reads; HOST.a.b = is a form', [hw.write, hw.one, hw.two].map(m => Object.fromEntries([...m].sort())),
  [{ mode: 1, session: 1 }, { a: 1, c: 1, e: 1, go: 1, list: 1, room: 1 }, { 'room.x': 1 }]);
refused('a story writing a name without w', 'packages/one/src/a.js', GOOD.one + 'HOST.picking = true;\n', /^packages\/one\/src\/a\.js \(the story one\) writes HOST\.picking = \.\.\., which a story may read but not write: a story writes a HOST name only where its entry says w: true/);
refused('the engine\'s parts writing a name without w', 'tools/engine/e1.js', GOOD.engine + 'HOST.list = [];\n', /^tools\/engine\/e1\.js \(code every story runs \(the engine's parts\)\) writes HOST\.list = \.\.\./);
refused('a story writing a shell name', 'packages/one/src/a.js', GOOD.one + 'HOST.cards = 2;\n', /uses HOST\.cards = \.\.\., which is shell/);
// (the review of row 7: the other ways of writing a name, and a write of a form or a collab member, which needs its own w)
const hw2 = S.hostForms('HOST.listRev++; ++HOST.n; delete HOST.landingVR; [HOST.mode] = [1]; ({ a: HOST.session } = o); [[HOST.deep]] = z; for (HOST.k of x) f(); HOST.w\n          = 3; HOST . sp = 2;\n' +
  'x[HOST.i] = 1; const y = [HOST.j]; f({ d = HOST.dflt } = {}); f(a, HOST.arg, b); if (HOST.cmp >= 2) g(); HOST.a.b.c = 1; HOST.q[0] = 1; delete HOST.o.p.q; HOST.nl\n++i; HOST.xr.sig = 1; HOST.collab.z += 1;');
eq('hostForms: ++, --, delete, a destructuring target, a for target and an = on the next line are writes; a member\'s [ ], a default value, a deeper member, a comparison and a ++ on the next line are reads; HOST.a.b = is a form\'s write',
  [hw2.write, hw2.one, hw2.two, hw2.write2].map(m => Object.keys(Object.fromEntries(m)).sort()),
  [['deep', 'k', 'landingVR', 'listRev', 'mode', 'n', 'session', 'sp', 'w'], ['a', 'arg', 'cmp', 'collab', 'dflt', 'i', 'j', 'nl', 'o', 'q', 'xr'], ['a.b', 'collab.z', 'o.p', 'xr.sig'], ['collab.z', 'xr.sig']]);
refused('a story writing with ++', 'packages/one/src/a.js', GOOD.one + 'HOST.picking++;\n', /writes HOST\.picking = \.\.\., which a story may read but not write/);
refused('a story writing by destructuring', 'packages/one/src/a.js', GOOD.one + '[HOST.picking] = [1];\n', /writes HOST\.picking = \.\.\./);
refused('a story writing a form without w', 'packages/one/src/a.js', GOOD.one + 'HOST.room.away = 1;\n', /^packages\/one\/src\/a\.js \(the story one\) writes HOST\.room\.away = \.\.\., which a story may read but not write/, { ...SURF, host: { ...SURF.host, room: { g: 'story', rest: 'shell', forms: { away: { g: 'story', does: 'away(): whether this headset is away.' } } } } });
refused('a story writing a collab member without w', 'packages/one/src/a.js', GOOD.one + 'HOST.collab.effect = null;\n', /writes HOST\.collab\.effect = \.\.\., which a story may read but not write/);
base();
gput('packages/one/src/a.js', GOOD.one + 'HOST.collab.effect = null;\n');
eq('groups: a story writes a collab member whose entry says w', breaks({ ...SURF, collab: { ...SURF.collab, effect: { g: 'story', w: true } } }), []);
base();
eq('useBreaks: a form\'s write without w, at the write; with w it passes', [S.useBreaks({ ...SURF, host: { ...SURF.host, room: { g: 'story', forms: { away: { g: 'story' } } } } }, 'story', 'one', 'HOST.room.away();\nHOST.room.away = 1;\n').map(b => [b.what, !!b.write, b.at]),
  S.useBreaks({ ...SURF, host: { ...SURF.host, room: { g: 'story', forms: { away: { g: 'story', w: true } } } } }, 'story', 'one', 'HOST.room.away = 1;\n').length], [[['HOST.room.away', true, 18]], 0]);
base();
gput('packages/one/src/a.js', GOOD.one + 'HOST.picking = true;\n');
gput('tools/shell/index/03.js', GOOD.shell + 'HOST.cards = () => 2;\n');
eq('groups: a story writes a name whose entry says w; the shell writes its own', breaks({ ...SURF, host: { ...SURF.host, picking: { g: 'story', w: true } } }), []);
const SURF_R = { ...SURF, host: { ...SURF.host, room: { g: 'story', rest: 'shell', forms: { away: { g: 'story', does: 'away()' }, inRoom: { g: 'story', does: 'inRoom' } } } } };
base();
eq('groups: a name with rest passes its listed members', breaks(SURF_R), []);
refused('a story using a member a name with rest does not list', 'packages/one/src/a.js', GOOD.one + 'HOST.room.secret();\n', /^packages\/one\/src\/a\.js \(the story one\) uses HOST\.room\.secret, which is shell/, SURF_R);
refused('the engine\'s parts using a member a name with rest does not list', 'tools/engine/e1.js', GOOD.engine + 'HOST.room.secret();\n', /uses HOST\.room\.secret, which is shell/, SURF_R);
base();
gput('tools/shell/index/03.js', GOOD.shell + 'HOST.room.secret();\n');
eq('groups: the shell uses a member a name with rest does not list', breaks(SURF_R), []);
refused('rest on a form', 'newmod.js', '// no names\n', /^HOST\.room\.forms\.away's rest is "shell"/, { ...SURF_R, host: { ...SURF_R.host, room: { ...SURF_R.host.room, forms: { away: { g: 'story', rest: 'shell' } } } } });
refused('rest below the name\'s group', 'newmod.js', '// no names\n', /^HOST\.room's rest is "story"/, { ...SURF_R, host: { ...SURF_R.host, room: { ...SURF_R.host.room, rest: 'story' } } });
refused('w on a shell name', 'newmod.js', '// no names\n', /^HOST\.cards has w but is shell/, { ...SURF, host: { ...SURF.host, cards: { g: 'shell', w: true } } });
refused('a does that is no text', 'newmod.js', '// no names\n', /^HOST\.list's does is no text/, { ...SURF, host: { ...SURF.host, list: { g: 'story', does: 1 } } });
base();
eq('useBreaks: a package\'s write without w, at the write (its index: line 2)', S.useBreaks(SURF, 'story', 'one', 'HOST.list;\nHOST.picking = 1;\n').map(b => [b.what, !!b.write, b.at]), [['HOST.picking', true, 11]]);
eq('useBreaks: a write with w passes; a member rest leaves to the shell is refused', [S.useBreaks({ ...SURF, host: { ...SURF.host, picking: { g: 'story', w: true } } }, 'story', 'one', 'HOST.picking = 1;').length,
  S.useBreaks(SURF_R, 'story', 'one', 'HOST.room.away(); HOST.room.secret();').map(b => b.what)], [0, ['HOST.room.secret']]);
// every story name says what it does; the member table's rows are whole
eq('surface: the story names with no does, or one too short to say anything (a story form and member too; a shell name needs none)', SF.undescribed({ host: { a: { g: 'story', does: 'a(): the thing a gives, when a story asks.' }, b: { g: 'story' }, c: { g: 'shell' }, d: { g: 'tools', forms: { x: { g: 'story', does: ' ' }, y: 'shell' } }, e: { g: 'story', does: 'e' } }, collab: { m: { g: 'story' }, n: { g: 'tools' } } }),
  ['HOST.b', 'HOST.d.x', 'HOST.e', 'HOST.collab.m']);
eq('surface: a returns row short of a field, of an unknown type or need', SF.returnsBad({ returns: { a: { t: 'function', need: 'every', sig: 'a()', reads: 'x' }, b: { t: 'thing', need: 'every', sig: 'b', reads: 'x' }, 'collab.c': { t: 'object', need: 'maybe', sig: 'c' }, 'x.d': { t: 'number', need: 'every', sig: 'd', reads: 'y' } } }),
  ['returns.b: t is "thing", not one of function, object, number, boolean, string', 'returns.collab.c: need is "maybe", not every or optional', 'returns.collab.c has no reads', 'returns.x.d: a member is a name, collab.<name> or info.<name>']);
eq('surface: the story table says what each name does (a write too)', SF.storyTable({ host: { a: { g: 'story', w: true, does: 'a(x): gives y.', why: 'old' } }, collab: {} }).split('\n')[2], '| `HOST.a` | every story (may write it) | a(x): gives y. (old) |');
const RT = { a: { t: 'function', need: 'every' }, b: { t: 'object', need: 'optional' }, collab: { t: 'object', need: 'every' }, 'collab.state': { t: 'function', need: 'every' }, 'info.v': { t: 'number', need: 'every' } };
eq('returnsBreaks: a package missing a member, of another type, or with one in no row', S.returnsBreaks(RT, { ret: { b: 'function', collab: 'object', z: 'function' }, col: { state: 'function', extra: 'number' }, info: { v: 'number' } }, 'one'),
  ['one returns no a, which every story returns (tools/packages/SPEC.md, "What a story returns")', 'one\'s b is a function, not the object the member table says (tools/packages/SPEC.md, "What a story returns")',
    'one returns z, which is in no row of the member table: add its row to tools/spec/surface.json\'s returns (what it is, who reads it), or drop it (tools/packages/SPEC.md, "What a story returns")',
    'one returns collab.extra, which is in no row of the member table: add its row to tools/spec/surface.json\'s returns (what it is, who reads it), or drop it (tools/packages/SPEC.md, "What a story returns")']);
eq('returnsBreaks: a page is held to names and types only; an undefined member is none', S.returnsBreaks(RT, { ret: { collab: 'object', b: 'undefined' }, col: { state: 'function' }, info: {} }, 'studio', false), []);
eq('shapeMerge: null takes the other\'s kind, two kinds joined, keys united', S.shapeMerge({ a: 'null', b: 'number', c: { x: 'string' } }, { a: 'number', b: 'string', c: { y: 'boolean' }, d: 'array' }),
  { a: 'number', b: 'number|string', c: { x: 'string', y: 'boolean' }, d: 'array' });
const REC = { v: 'number', sel: 'number', ctl: { net: { view: 'string' } }, k: 'number|string' };
eq('shapeDiff: the same shape, null for a value not chosen, one kind of a joined two: no change', [S.shapeDiff(REC, REC), S.shapeDiff(REC, { v: 'number', sel: 'null', ctl: { net: { view: 'string' } }, k: 'string' })], [[], []]);
eq('shapeDiff: a key new or gone, a kind changed, an object become a kind', S.shapeDiff(REC, { v: 'number', sel: 'string', ctl: 'string', k: 'number', more: 'boolean' }),
  ['state().more is new', 'state().ctl was an object, is now string', 'state().sel was number, is now string']);
eq('stateV: a whole number from 1, else 0', [S.stateV({ v: 2 }), S.stateV({ v: 0 }), S.stateV({ v: '1' }), S.stateV(null), S.stateV({})], [2, 0, 0, 0, 0]);

console.log(bad ? `${bad} of ${n} failed` : `all ${n} passed`);
process.exitCode = bad ? 1 : 0;
