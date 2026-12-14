#!/usr/bin/env node
// The contract test's own test: tools/spec/scan.mjs's parsing, on small texts and on a made-up checkout in the system's
// temporary folder (no page, no browser). node tools/spec/test-contract.mjs
// The made-up checkout is left where it is (SPEC_TMP, else the system's temporary folder) for the system to clear: this
// test deletes nothing, so a session that may not delete can run it.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import * as S from './scan.mjs';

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
put('bench.js', "el.id = 'benchBar'; HOST.cur.peek('setCtl(X.scene, 1)'); HOST.bench.state(); R.state.bindTexture(0);\n");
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
eq('page: ids', pg.ids, { benchBar: { made: 'bench.js', by: 'tools' }, btnVR: { made: 'html', by: 'tools' }, panel: { made: 'html', by: 'stories' } });
eq('page: storage', pg.storage, { runAuto: ['tools/smoke.mjs'] });
eq('page: the keys the shell and the stories keep', pg.settings, { passLang: ['packages/two/src/e7.js'], runAuto: ['index.html'] });
eq('page: switches a story reads that the tools use', pg.storySwitches, ['tab']);
eq('page: switches the tools use', pg.switches, ['dev']);
eq('page: fields', [pg.entryFields, pg.storyFields], [['key', 'title'], ['api', 'key', 'needs', 'order', 'title']]);


console.log(bad ? `${bad} of ${n} failed` : `all ${n} passed`);
process.exitCode = bad ? 1 : 0;
