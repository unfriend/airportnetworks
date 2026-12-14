#!/usr/bin/env node
// The contract test's own test: tools/spec/scan.mjs's parsing, on small texts and on a made-up checkout in the system's
// temporary folder (no page, no browser). node tools/spec/test-contract.mjs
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

// the page
eq('address switches read', S.switchReads("hp.get('relay') || hp.has(\"dev\"); x.get('nope')"), ['dev', 'relay']);
eq('address names in a tool', S.addressNames("url + '#airports&t=60&dev', '?bench=1', '#s=ABC'"), ['airports', 'bench', 'dev', 's', 't']);
eq('ids looked up', S.idRefs("document.getElementById('btnVR'); $('#panel'); q.querySelector('#xrgo .b'); byId(\"shared\"); 'a#b'"), ['btnVR', 'panel', 'shared', 'xrgo']);
eq('ids in markup', S.markupIds('<div id="a"></div><b id="b-c">'), ['a', 'b-c']);
eq('ids a script makes', S.scriptIds("e.id = 'benchBar'; h = '<div id=\"benchCard\">'; o = { id: 'x1' }"), ['benchBar', 'benchCard', 'x1']);
eq('storage keys', S.storageKeys("localStorage.setItem('runAuto', 'off'); sessionStorage.getItem(\"livePlace\"); localStorage.removeItem(`benchOn`)"), ['benchOn', 'livePlace', 'runAuto']);
eq('a quoted key', [S.quoted("x('collabMenus')", 'collabMenus'), S.quoted('`collabRoom.${c}`', 'collabRoom.'), S.quoted('collabMenus', 'collabMenus')], [true, true, false]);
eq('story.json fields entry() reads', S.entryFields("x\n  function entry(o) {\n    if (o.key && o.api) y(o.title, files['main.js']);\n    return m;\n  }\nz(o.other)"), ['api', 'key', 'title']);
eq('FORMAT', S.formatOf("  const FORMAT = 'networks-78';   // c"), 'networks-78');
eq('VERSION', S.versionOf("const VERSION = 'networks-v363';"), 'networks-v363');
eq('the stamp', S.stampOf("  shell: { n: 363, id: '468907848cc9804a', format: 'networks-78' },"), { n: 363, id: '468907848cc9804a', format: 'networks-78' });

// a made-up checkout: the whole scan, end to end
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'contract-'));
const put = (f, t) => { fs.mkdirSync(path.dirname(path.join(root, f)), { recursive: true }); fs.writeFileSync(path.join(root, f), t); };
put('packages/one/src/sets/a.js', "HOST.room.away(); document.getElementById('panel'); // HOST.old\n");
put('packages/one/src/vendor/x.js', 'HOST.vendored();\n');
put('packages/one/story.json', '{"key":"one","api":1,"title":"One","order":3}');
put('tools/engine/e1.js', 'HOST.collab.effect(); HOST.makeRenderer();\n');
put('tools/smoke.mjs', "page.evaluate(() => HOST.cur.peek('XR.on')); page.goto(url + '#one&dev'); localStorage.setItem('runAuto', 'off'); $('#btnVR'); $('#benchBar');\n");
put('index.html', "<div id=\"panel\"></div><button id=\"btnVR\"></button>\n<script>\nconst hp = new URLSearchParams(''); hp.get('dev'); hp.has('bench');\nHOST.cur.dispose(); HOST.cur.collab.state(); localStorage.getItem('runAuto');\n  function entry(o) {\n    o.key; o.title;\n    return m;\n  }\n</script>\n");
put('bench.js', "el.id = 'benchBar'; HOST.cur.peek('setCtl(X.scene, 1)');\n");
const all = S.scanAll(root), pg = S.scanPage(root);
eq('scan: story-side members (vendor left out)', Object.keys(all.members), ['collab', 'makeRenderer', 'room']);
eq('scan: forms', Object.keys(all.forms), ['collab.effect', 'room.away']);
eq('scan: tool members', Object.keys(all.toolMembers), ['cur']);
eq('scan: the shell reads (bench.js too)', [all.curReads, all.collabReads], [['collab', 'dispose', 'peek'], ['state']]);
eq('scan: peek roots (shell and tools)', Object.keys(all.peekRoots), ['X', 'XR', 'setCtl']);
eq('scan: switches the shell reads', all.switches, ['bench', 'dev']);
eq('page: ids', pg.ids, { benchBar: { made: 'bench.js', by: 'tools' }, btnVR: { made: 'html', by: 'tools' }, panel: { made: 'html', by: 'stories' } });
eq('page: storage', pg.storage, { runAuto: ['tools/smoke.mjs'] });
eq('page: switches the tools use', pg.switches, ['dev']);
eq('page: fields', [pg.entryFields, pg.storyFields], [['key', 'title'], ['api', 'key', 'order', 'title']]);

fs.rmSync(root, { recursive: true, force: true });   // (its own made-up checkout)

console.log(bad ? `${bad} of ${n} failed` : `all ${n} passed`);
process.exitCode = bad ? 1 : 0;
