// The compat file's test (three.js stage 1, plan row TJ; tools/three/README.md): three-compat.js on both copies.
//   node tools/three/test-compat.mjs [--no-browser] [--repairs] [--final]
// In Node vm contexts (r128 alone, r128 with compat, r187 alone, r187 with compat) and, unless --no-browser, in headless
// Chromium (Playwright, software graphics) with a page a copy:
// - loud probes of the r187 internals compat leans on, by the committed three-r187.min.js's behaviour (or a string in it
//   where minifying keeps one): when one fails, three.js has moved under compat and compat needs a look first;
// - each repair still needed (its r128 name gone from r187 alone);
// - r128 with compat: addUpdateRange against a table of K.upload call sequences (tools/engine/kit.js upload as it is, in
//   r187's names since step 3, and as it was, its merge into r128's updateRange written by hand), colorSpace round trips,
//   copyTextureToTexture in r187's order; on r187 the same sequences bring the card's copy of the used part to what r128's
//   brings, and r187's list of update ranges stays within 17 (compat folds it past 16: r187 alone keeps a range a call);
// - both copies with compat give equal results: rotations to the bit, the see-through and opaque orders of merged
//   geometries at one origin from three views, point and spot lights' falloff (r128's, not physical), the culling of an
//   InstancedMesh whose instances moved off its geometry, a stand-in XR session with depth sensing and camera access
//   through one frame, the buffer uploads of K.upload (the card's copy read back), the programs and draws of a
//   small scene with no GL error, no draw for an object with nothing to draw but its buffers bound for its onAfterRender
//   (crowds' impostors), the colour and alpha read back of an additive quad over a clear of alpha 0, and a sphere of
//   MeshStandardMaterial under each light kind (r128's light: no specular share taken off the diffuse);
//   the engine's panelPatch (a band of a card sent by hand) after a resetState: the pixel store the card was sent with;
// - r187 with compat, COMPAT.eyeOrder: a lit scene in a stand-in headset session whose eyes are turned apart, drawn in
//   r187's order of the eyes and in r128's (each object for both eyes): the same pixels in both eyes, the hooks called
//   once an eye in that order, seeing the XR camera's second camera as their own in that eye and its viewport in
//   getCurrentViewport, an object whose hooks draw it into a render target of its own drawn for both, fewer program and
//   buffer binds, and a frame given back to r187's order (an override material) counted with its reason;
// - r187 with compat: every standard-material line compat swaps found (COMPAT.swapMisses empty);
// - r128 with compat gives what r128 alone gives (the identity: compat never changes r128's own pictures);
// - the r128 names step 3 retired from the shell and the engine (DataTexture2DArray, encodings_fragment,
//   floatVertexTextures, whose repairs went then): none left in a source but beside its r187 form, chosen by revision;
// - a source guard: no CustomBlending material in tools/engine, tools/studio/engine, packages/*/src or the shell files
//   with (One, One) alpha factors (compat turns r187's additive (SRC_ALPHA, ONE, ONE, ONE) into r128's blendFunc, and
//   would turn such a custom one too).
// --repairs: the temporary repairs left (COMPAT.repairs, each with the step that ends it), nothing else run.
// --final: also fails while any repair is left (the last step's check). --no-browser: the vm part only.
// Exit 1 when any check failed.
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import http from 'node:http';
import { fileURLToPath } from 'node:url';
import { ROOT, COMPAT_FILE, loadThree, threeFile } from '../lib/three.mjs';

const A = process.argv.slice(2);
if (A.includes('--help') || A.includes('-h')) {
  const text = fs.readFileSync(fileURLToPath(import.meta.url), 'utf8').split('\n');
  console.log(text.slice(0, text.findIndex(l => !l.startsWith('//'))).map(l => l.replace(/^\/\/ ?/, '')).join('\n'));
  process.exit(0);
}
const F128 = threeFile(128), F187 = threeFile(187);
const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const context = files => { const c = vm.createContext({ console }); for (const f of files) vm.runInContext(read(f), c, { filename: f }); return c; };
const X = { r128: context([F128]), a128: context([F128, COMPAT_FILE]), raw: context([F187]), c187: context([F187, COMPAT_FILE]) };
const [R128, A128, RAW, C187] = [X.r128.THREE, X.a128.THREE, X.raw.THREE, X.c187.THREE];

if (A.includes('--repairs')) {
  const L = C187.COMPAT.repairs;
  console.log(`three-compat.js: ${L.length} temporary repair${L.length === 1 ? '' : 's'} left on r${C187.REVISION}`);
  for (const r of L) console.log(`  ${r.name} (until ${r.until})`);
  for (const r of C187.COMPAT.r128Only) console.log(`  (an r128-only name, kept: ${r.name}: ${r.why})`);
  process.exit(0);
}

let checks = 0, bad = 0;
const ok = (c, what, more) => { checks++; if (!c) bad++; console.log(`${c ? 'ok  ' : 'FAIL'} ${what}${!c && more !== undefined ? ' (' + (typeof more === 'string' ? more : JSON.stringify(more)) + ')' : ''}`); };
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

// ---- the copies
console.log('-- the copies');
ok(R128.REVISION === '128' && A128.REVISION === '128' && RAW.REVISION === '187' && C187.REVISION === '187', `${F128} is r128 and ${F187} r187`, [R128.REVISION, RAW.REVISION]);
ok(!R128.COMPAT && !RAW.COMPAT && A128.COMPAT.rev === 128 && C187.COMPAT.rev === 187, 'COMPAT only where the compat file ran, with its revision');
ok(A128.COMPAT.LIGHT === 1 && C187.COMPAT.LIGHT === Math.PI, 'COMPAT.LIGHT: 1 on r128, pi on r187', [A128.COMPAT.LIGHT, C187.COMPAT.LIGHT]);
ok(A128.COMPAT.repairs.length === 0 && C187.COMPAT.repairs.every(r => r.name && /^steps? \d/.test(r.until) && !/\b[345]\b/.test(r.until)), 'a temporary repair on r187 names the step that ends it, none of steps 3 to 5 (they ended theirs: none left after step 5); none on r128', C187.COMPAT.repairs.map(r => r.until));
ok(A128.COMPAT.ownDepth === false && C187.COMPAT.ownDepth === false, 'COMPAT.ownDepth off on both');
ok(C187.COMPAT.r128Only.some(r => r.name === 'THREE.LuminanceFormat' && r.why) && C187.LuminanceFormat === C187.RedFormat, 'LuminanceFormat on r187: an r128-only name, recorded with its reason');
ok(Array.isArray(C187.COMPAT.swapMisses) && C187.COMPAT.swapMisses.length === 0 && A128.COMPAT.swapMisses === undefined, 'r187\'s standard-material lines all found by compat\'s swap (COMPAT.swapMisses empty)', C187.COMPAT.swapMisses);
{
  const before = C187.WebGLRenderer, n = C187.COMPAT.repairs.length;
  vm.runInContext(read(COMPAT_FILE), X.c187, { filename: COMPAT_FILE });
  ok(C187.WebGLRenderer === before && C187.COMPAT.repairs.length === n, 'the compat file runs once however often it is loaded (a route and the page\'s own tag)');
}
{
  const d = Object.getOwnPropertyDescriptor(RAW, 'Mesh');
  ok(d && d.writable && 'value' in d, 'r187\'s THREE has plain, writable properties (exposome\'s halfSpheres)');
  const q128 = loadThree(null, 128), q187 = loadThree(null, 187);
  ok(q128.REVISION === '128' && q128.COMPAT && q128.COMPAT.rev === 128 && q187.REVISION === '187' && q187.COMPAT && q187.COMPAT.repairs.length === C187.COMPAT.repairs.length, 'tools/lib/three.mjs loadThree through require: each copy with compat applied');
  const c = vm.createContext({ console }), t = loadThree(c, 187);
  ok(t && t.REVISION === '187' && t.COMPAT && c.THREE === t, 'tools/lib/three.mjs loadThree into a vm context');
}

// ---- probes of the r187 internals compat leans on
console.log('-- probes of r187 (when one fails, three.js moved under compat: look at compat first)');
const T187 = read(F187);
ok(T187.includes('"createProjectionLayer"in XRWebGLBinding.prototype'), 'r187 takes a projection layer when XRWebGLBinding.prototype has createProjectionLayer (an `in` test, so deleting it brings back the XRWebGLLayer)');
ok(/this\.getBinding=function\(\)\{return \w+===null&&\w+&&\(\w+=new XRWebGLBinding\(/.test(T187), 'r187\'s getBinding is an instance property that makes the binding');
ok(/"depth-sensing"\)&&\w+\.depthUsage=="gpu-optimized"&&\w+\)\{(\w+)=(\w+)\.getBinding\(\);let \w+=\1\.getDepthInformation\(/.test(T187), 'r187\'s depth path asks scope.getBinding() each frame, then getDepthInformation');
ok(/"camera-access"\)&&\w+\)\{[^{}]*?(\w+)=\w+\.getBinding\(\);for\([^]*?\1\.getCameraImage\(/.test(T187), 'r187\'s camera-access path asks scope.getBinding() each frame, then getCameraImage');
ok(/#ifdef OPAQUE[\s\S]*?#endif/.test(RAW.ShaderChunk.opaque_fragment), 'r187\'s opaque_fragment forces alpha to 1 under #ifdef OPAQUE', RAW.ShaderChunk.opaque_fragment);
ok(/opaque:(\w+)\.transparent===!1&&\1\.blending===\w+&&\1\.alphaToCoverage===!1,/.test(T187) && T187.split('alphaToCoverage').length === 17 && /alphaToCoverage:!!\w+\.alphaToCoverage,/.test(T187) && (T187.match(/\.alphaToCoverage===!0/g) || []).length === 3,
  'r187 keys a program by opaque (transparent false, normal blending, alphaToCoverage === false) and reads alphaToCoverage elsewhere only as !! or === true (compat\'s 0 leaves opaque unset: one program either way)');
ok(/hasPositionAttribute:(\w+)\.attributes\.position!==void 0,/.test(T187) && /vertexNormals:!!(\w+)\.attributes\.normal,/.test(T187),
  'r187 keys a program by whether its geometry has a position and a normal (compat compiles a placeholder as it is and with stand-ins for both)');
ok(/this\.updateCamera=function\((\w+)\)\{[^]*?\w+\(\1,\w+,\w+\)\};function \w+\((\w+),(\w+),\w+\)\{[^}]*?\2\.projectionMatrix\.copy\(\3\.projectionMatrix\)[^}]*?\2\.fov=/.test(T187),
  'r187\'s updateCamera gives the camera a story draws with the XR camera\'s projection and fov (compat puts its own back)');
{ const U = T187.slice(T187.indexOf('this.updateCamera=function('), T187.indexOf('this.getCamera=function'));
  ok(U.length > 0 && U.split('isPerspectiveCamera').length === 3 && /===null&&(\w+)\.isPerspectiveCamera&&\(\w+=\{camera:\1,fov:\1\.fov,zoom:\1\.zoom\}\)/.test(U) && /(\w+)\.isPerspectiveCamera&&\(\1\.fov=[^,]+,\1\.zoom=1\)/.test(U)
    && /if\(\w+\.setRenderTarget\(\w+\),[^]*?(\w+)!==null\)\{let (\w+)=\1\.camera;\2\.fov=\1\.fov,\2\.zoom=\1\.zoom,\2\.updateProjectionMatrix\(\),\1=null\}\w+\.dispatchEvent\(\{type:"sessionend"\}\)/.test(T187),
    'r187\'s updateCamera asks isPerspectiveCamera twice, to keep the first frame\'s fov and zoom (put back at the session\'s end) and to write them (compat\'s camera says no while it runs)'); }
ok(new RAW.MeshBasicMaterial().forceSinglePass === false && new C187.MeshBasicMaterial({ forceSinglePass: false }).forceSinglePass === true, 'r187\'s materials set forceSinglePass false (compat: always true, its setter ignored)');
ok(/copyTextureToTexture=function\(\w+,\w+,\w+=null,\w+=null,\w+=0,\w+=0\)/.test(T187), 'r187\'s copyTextureToTexture(src, dst, srcRegion = null, dstPosition = null, srcLevel = 0, dstLevel = 0)');
ok(RAW.ColorManagement.enabled === true && C187.ColorManagement.enabled === false, 'r187\'s colour management is on (compat: off)');
ok(/this\.info\.render\.frame\+\+/.test(T187) && /setTransparentSort=function\(\w+\)\{\w+=\w+\}/.test(T187) && /setOpaqueSort=function\(\w+\)\{\w+=\w+\}/.test(T187), 'r187 counts info.render.frame each render and takes setTransparentSort and setOpaqueSort');
ok(/float getDistanceAttenuation\([^)]*\) \{[^}]*?1\.0 \/ max\( pow\( lightDistance, decayExponent \), 0\.01 \)[\s\S]*?\n\}/.test(RAW.ShaderChunk.lights_pars_begin) && new RAW.PointLight().decay === 2 && new RAW.SpotLight().decay === 2, 'r187\'s point and spot lights fall off by the inverse square (getDistanceAttenuation in lights_pars_begin), decay 2 when not given');
ok(/resetState=function\(\)\{[^}]*=null/.test(T187), 'r187\'s resetState sets the current target to null');
const STD = { // (r187's standard-material lines compat swaps for r128's: each once in r187 alone)
  lights_physical_pars_fragment: ['reflectedLight.directSpecular += irradiance * specularBRDF * material.multiScatteringCompensation;', 'reflectedLight.directDiffuse += irradiance * diffuseBRDF * ( 1.0 - F );',
    'vec3 diffuse = irradiance * BRDF_Lambert( material.diffuseContribution ) * ( 1.0 - singleScattering - multiScattering );', 'vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;'],
  lights_physical_fragment: ['material.roughness = max( roughnessFactor, 0.045 );'] };
ok(Object.keys(STD).every(k => STD[k].every(l => RAW.ShaderChunk[k].split(l).length === 2)), 'r187\'s standard material takes the specular share off its diffuse light ((1 - F) direct, the scattering ambient), lifts a rough metal\'s highlight (multiScatteringCompensation) and floors roughness at 0.045: each line once in lights_physical_pars_fragment and lights_physical_fragment');
{
  // Frustum.intersectsObject: r187 reads the object's own bounding sphere when it has one (an InstancedMesh's spans its instances)
  const probe = (T) => {
    const c = new T.PerspectiveCamera(50, 1, 0.1, 100); c.position.set(0, 0, 5); c.lookAt(0, 0, 0); c.updateMatrixWorld();
    const F = new T.Frustum().setFromProjectionMatrix(new T.Matrix4().multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse));
    const o = new T.Mesh(new T.BoxGeometry(), new T.MeshBasicMaterial()); o.updateMatrixWorld();
    o.boundingSphere = new T.Sphere(new T.Vector3(100, 0, 0), 1);
    return F.intersectsObject(o);
  };
  ok(probe(RAW) === false && probe(C187) === true && probe(R128) === true, 'r187\'s Frustum.intersectsObject reads object.boundingSphere first (compat and r128: the geometry\'s only)', [probe(RAW), probe(C187), probe(R128)]);
}
// rotations: a table of vectors and quaternions, to the bit
const QT = (() => {
  const r = rng(7), L = [[1, 0, 0, 0, 0, 0, 1], [0, 1, 0, 0, 0, Math.SQRT1_2, Math.SQRT1_2], [1, 2, 3, 0.5, 0.5, 0.5, 0.5], [-4, 0.25, 9, 0, 0, 0, 1]];
  for (let i = 0; i < 4000; i++) {
    let x = r() * 2 - 1, y = r() * 2 - 1, z = r() * 2 - 1, w = r() * 2 - 1; const n = Math.hypot(x, y, z, w) || 1;
    if (i % 4 === 0) { const a = r() * 6.3, s = Math.sin(a / 2); const ax = [r() - 0.5, r() - 0.5, r() - 0.5], m = Math.hypot(...ax) || 1; x = ax[0] / m * s; y = ax[1] / m * s; z = ax[2] / m * s; w = Math.cos(a / 2); } else { x /= n; y /= n; z /= n; w /= n; }
    L.push([(r() * 2 - 1) * 10 ** Math.floor(r() * 4 - 1), (r() * 2 - 1) * 10, (r() * 2 - 1) * 100, x, y, z, w]);
  }
  return L;
})();
const rotate = T => { const v = new T.Vector3(), q = new T.Quaternion(), out = []; for (const [a, b, c, x, y, z, w] of QT) { v.set(a, b, c).applyQuaternion(q.set(x, y, z, w)); out.push(v.x, v.y, v.z); } return out; };
const bits = (p, q) => { let d = 0; for (let i = 0; i < p.length; i++) if (!Object.is(p[i], q[i])) d++; return d; };
const ROT = { r128: rotate(R128), a128: rotate(A128), raw: rotate(RAW), c187: rotate(C187) };
ok(bits(ROT.r128, ROT.raw) > 0, `r187's Vector3.applyQuaternion differs from r128's in the last bits (${bits(ROT.r128, ROT.raw)} of ${ROT.r128.length} numbers)`);
// each mapping still needed: its r128 name gone from r187 alone
const gone = {
  'LuminanceFormat (an r128-only name)': RAW.LuminanceFormat === undefined,
};
for (const [k, v] of Object.entries(gone)) ok(v, `r187 alone has no ${k}: compat's mapping is still needed`);
// (updateRange, gone r169: our code uses updateRanges and clearUpdateRanges on both copies since steps 3 to 5, so its repair went)
{
  const ur = T => { const a = new T.BufferAttribute(new Float32Array(3), 3), b = new T.InterleavedBuffer(new Float32Array(3), 3); return [a, b].every(x => x.updateRange === undefined && Array.isArray(x.updateRanges) && x.hasOwnProperty('updateRanges') && typeof x.clearUpdateRanges === 'function'); };
  ok(ur(RAW) && ur(C187), 'r187, alone and with compat: no updateRange, its own updateRanges and clearUpdateRanges (BufferAttribute and InterleavedBuffer; the repair went in step 5)');
}
{
  // update ranges: r187 alone keeps a range a call until three.js sends the buffer, which it does only for what it draws (a
  // buffer told of changes while not drawn gathers them without end); compat folds the list past 16 into one stretch
  const many = T => { const a = new T.BufferAttribute(new Float32Array(4000), 4), L = []; for (let i = 0; i < 200; i++) { const s = (i * 37) % 900 * 4; a.addUpdateRange(s, 8); L.push([s, s + 8]); } return { a, L }; };
  const r = many(RAW), c = many(C187), lo = Math.min(...c.L.map(x => x[0])), hi = Math.max(...c.L.map(x => x[1]));
  const covered = c.L.every(([s, e]) => c.a.updateRanges.some(x => x.start <= s && x.start + x.count >= e)), inside = c.a.updateRanges.every(x => x.start >= lo && x.start + x.count <= hi);
  ok(r.a.updateRanges.length === 200, 'r187 alone keeps a range a call until the buffer is sent (200 calls, 200 ranges): compat\'s fold is still needed', r.a.updateRanges.length);
  ok(c.a.updateRanges.length <= 17 && covered && inside, `compat on r187: the list folded past 16 (${c.a.updateRanges.length} left after 200 calls), every range added inside one left, none past their envelope`, [c.a.updateRanges.length, covered, inside]);
  const ib = new C187.InterleavedBuffer(new Float32Array(400), 4); for (let i = 0; i < 50; i++) ib.addUpdateRange(i * 8, 2);
  ok(ib.updateRanges.length <= 17, 'compat on r187: an InterleavedBuffer\'s list folded too', ib.updateRanges.length);
}

// ---- r128 learns r187's names
console.log('-- r128 with compat');
const KIT = read('tools/engine/kit.js');
const ADD = 'attr.addUpdateRange(o, e - o); attr.needsUpdate = true;';
ok(KIT.includes(ADD), 'tools/engine/kit.js upload adds its range in r187\'s names as this test reads it');
// the kit as it was before step 3: its range merged by hand into r128's one updateRange
const OLD = KIT.replace(ADD, '{ const R = attr.updateRange; if (R.count !== -1) { e = Math.max(e, R.offset + R.count); o = Math.min(o, R.offset); } R.offset = o; R.count = e - o; } attr.needsUpdate = true;');
const kitIn = (c, old) => {
  vm.runInContext((old ? OLD : KIT).replace('function makeKit(', old ? 'function makeKitOld(' : 'function makeKitNow('), c, { filename: 'tools/engine/kit.js' });
  return old ? c.makeKitOld(c.THREE) : c.makeKitNow(c.THREE);
};
const Kold = kitIn(X.a128, true), Knew = kitIn(X.a128, false), K187 = kitIn(X.c187, false);
// a sequence: w i j v (write the words i..j-1), u n (K.upload of n items), g (three.js sends it: r128 sets count back to -1;
// in r187's names clearUpdateRanges), r o c (a range set by hand before, not sent yet)
const SEQ = [
  [3, 10, 'u10'], [3, 10, 'u10 g w3,6 u10'], [3, 10, 'u10 g w3,6 u10 w20,23 u10'], [3, 10, 'u10 g w21,24 u10 w3,4 u10 g'],
  [3, 10, 'u10 g u10'], [3, 10, 'u10 g u5'], [3, 10, 'u10 g r6,3 w24,25 u10'], [3, 10, 'u10 w0,1 u10 g w27,30 u10 g w12,13 w15,16 u10'],
  [4, 8, 'u8 g w5,6 u8 g w31,32 u8 w0,1 u8'], [2, 12, 'u12 g w23,24 u12 g u3 g w1,2 u3'], [1, 9, 'u9 g w4,5 u9 w4,5 u9 g'],
  // (many uploads before a send, as for a set updated while it is not drawn: r187's list folded by compat past 16)
  [4, 100, 'u100 g ' + Array.from({ length: 40 }, (_, i) => `w${(i * 53 % 100) * 4},${(i * 53 % 100) * 4 + 1} u100`).join(' ') + ' g'],
  [3, 60, 'u60 g ' + Array.from({ length: 25 }, (_, i) => `w${(i * 17 % 60) * 3 + 1},${(i * 17 % 60) * 3 + 2} u60`).join(' ') + ' g w0,1 u60 g'],
];
{ // and random ones
  const r = rng(3);
  for (let s = 0; s < 300; s++) {
    const k = 1 + Math.floor(r() * 4), n = 2 + Math.floor(r() * 12), L = [];
    for (let i = 0; i < 14; i++) {
      const p = r(), m = 1 + Math.floor(r() * n);
      if (p < 0.35) { const a = Math.floor(r() * n * k), b = Math.min(n * k, a + 1 + Math.floor(r() * 5)); L.push(`w${a},${b}`); }
      else if (p < 0.7) L.push(`u${r() < 0.8 ? n : m}`);
      else if (p < 0.92) L.push('g');
      else { const o = Math.floor(r() * n) * k, c = k * (1 + Math.floor(r() * 3)); L.push(`r${o},${c}`); }
    }
    SEQ.push([k, n, L.join(' ')]);
  }
}
let envBad = [], cardBad = [], val = 1, most = 0;
for (const [k, n, seq] of SEQ) {
  const mk = T => { const a = new T.BufferAttribute(new Float32Array(n * k), k); a.array.forEach((_, i) => { a.array[i] = i; }); return a; };
  const a = mk(A128), b = mk(A128), c = mk(C187);
  // the card's copies (the buffers as made: the whole array), what three.js sends at g: r128 its one range or the whole,
  // r187 each of its ranges or the whole; compared over the part last uploaded (used: what a draw reads)
  const Ga = a.array.slice(), Gc = c.array.slice();
  let va = a.version, vc = c.version, used = 0;
  for (const step of seq.split(' ')) {
    const op = step[0], [p, q] = step.slice(1).split(',').map(Number);
    if (op === 'w') { val++; for (const x of [a, b, c]) for (let i = p; i < q; i++) x.array[i] = val + i; }
    else if (op === 'u') { Kold.upload(a, p); Knew.upload(b, p); K187.upload(c, p); used = p * k; }
    else if (op === 'r') { a.updateRange.offset = p; a.updateRange.count = q; for (const x of [b, c]) { x.clearUpdateRanges(); x.addUpdateRange(p, q); } }
    else if (op === 'g') {
      // (as each copy's WebGLAttributes: sent, and its ranges cleared, only when the version moved since)
      if (a.version !== va) { const u = a.updateRange; if (u.count === -1) Ga.set(a.array); else Ga.set(a.array.subarray(u.offset, u.offset + u.count), u.offset); va = a.version; a.updateRange.count = -1; b.clearUpdateRanges(); }
      if (c.version !== vc) { const L = c.updateRanges; if (!L.length) Gc.set(c.array); else for (const x of L) Gc.set(c.array.subarray(x.start, x.start + x.count), x.start); vc = c.version; c.clearUpdateRanges(); }
      let d = -1;
      // (words r128 has as the kit last sent them: r187 has them too. A word written since its last K.upload is no part of
      // it: r128's one range may carry it by chance, as the words between two ranges, r187's ranges not)
      const Sa = a.sent ? new Float32Array(a.sent.buffer, a.sent.byteOffset, a.sent.length) : null;
      for (let i = 0; i < used && d < 0; i++) if (Sa && Ga[i] === Sa[i] && Gc[i] !== Ga[i]) d = i;
      if (d >= 0 && cardBad.length < 3) cardBad.push(`${seq} at ${step}: word ${d} on the card ${Gc[d]} for r128's ${Ga[d]}`);
    }
    most = Math.max(most, c.updateRanges.length);
    const ra = [a.updateRange.offset, a.updateRange.count], rb = [b.updateRange.offset, b.updateRange.count];
    if ((ra[1] !== rb[1] || (ra[1] !== -1 && ra[0] !== rb[0]) || a.version !== b.version) && envBad.length < 3) envBad.push(`${seq} at ${step}: ${ra} for ${rb}`);
  }
}
ok(!envBad.length, `addUpdateRange on r128 gives the range K.upload merged by hand before step 3 after every step of ${SEQ.length} call sequences`, envBad.join(' | '));
ok(!cardBad.length, `r187: K.upload's ranges bring the card's copy of the used part to what r128's one range brings of what the kit sent, over the same ${SEQ.length} sequences`, cardBad.join(' | '));
ok(most <= 17, `r187: K.upload's list never longer than 17 before a send over those sequences (two of them 25 and 40 uploads long: ${most} at most)`, most);
{
  const T = A128, t = new T.Texture(), rt = [];
  for (const v of ['srgb', 'srgb-linear', '', 'srgb-linear', 'srgb']) { t.colorSpace = v; rt.push([v, t.colorSpace, t.encoding]); }
  ok(rt.every(([v, g, e]) => g === v && e === (v === 'srgb' ? T.sRGBEncoding : T.LinearEncoding)), 'r128: colorSpace round trips over encoding (srgb, srgb-linear and none)', rt);
  t.colorSpace = 'srgb-linear'; const cl = t.clone(), t2 = new T.Texture(); t2.encoding = T.sRGBEncoding; const s1 = t2.colorSpace; t2.encoding = T.LinearEncoding;
  ok(cl.colorSpace === 'srgb-linear' && s1 === 'srgb' && t2.colorSpace === '' && T.SRGBColorSpace === 'srgb' && T.LinearSRGBColorSpace === 'srgb-linear' && T.NoColorSpace === '', 'r128: a clone keeps its colour space; encoding set by r128\'s own names reads back as colorSpace; the three constants', [cl.colorSpace, s1, t2.colorSpace]);
  ok(T.DataArrayTexture === T.DataTexture2DArray && typeof T.BufferAttribute.prototype.addUpdateRange === 'function' && typeof T.InterleavedBuffer.prototype.clearUpdateRanges === 'function', 'r128: DataArrayTexture, addUpdateRange and clearUpdateRanges (InterleavedBuffer too)');
  const C = C187;
  // (step 5: the studio in r187's names, so compat's encodings, its common chunk's vUv and mapTexelToLinear and
  // LoaderUtils.decodeText went; r187 alone has none of them, and compat no longer gives them)
  const none = T => T.sRGBEncoding === undefined && T.LinearEncoding === undefined && !('encoding' in new T.Texture()) && !('outputEncoding' in T.WebGLRenderer.prototype) &&
    !/mapTexelToLinear|define vUv/.test(T.ShaderChunk.common) && T.LoaderUtils.decodeText === undefined;
  ok(none(RAW) && none(C) && /vMapUv/.test(C.ShaderChunk.map_fragment), 'r187 with compat: no encodings, Texture.encoding, renderer.outputEncoding, mapTexelToLinear, vUv for a map or LoaderUtils.decodeText any more (their repairs went in step 5)');
  ok(C.DataTexture2DArray === undefined && C.ShaderChunk.encodings_fragment === undefined, 'r187 with compat: no DataTexture2DArray or encodings_fragment any more (their repairs went in step 3)');
  ok(/float getDistanceAttenuation\([^)]*\) \{\n\tif \( cutoffDistance > 0\.0 && decayExponent > 0\.0 \) return pow\( saturate\( - lightDistance \/ cutoffDistance \+ 1\.0 \), decayExponent \);\n\treturn 1\.0;\n\}/.test(C.ShaderChunk.lights_pars_begin) && !/1\.0 \/ max\( pow\( lightDistance/.test(C.ShaderChunk.lights_pars_begin) && new C.PointLight().decay === 1 && new C.SpotLight().decay === 1 && new C.PointLight(0, 1, 2, 2).decay === 2 && new C.PointLight().isPointLight, 'r187 with compat: r128\'s falloff for point and spot lights, decay 1 when not given');
  {
    const P = C.ShaderChunk.lights_physical_pars_fragment, F = C.ShaderChunk.lights_physical_fragment, L = STD.lights_physical_pars_fragment;
    ok(L.slice(0, 3).every(l => !P.includes(l)) && P.split(L[3]).length === 2 && P.includes('reflectedLight.directDiffuse += irradiance * diffuseBRDF;') && P.includes('reflectedLight.directSpecular += irradiance * specularBRDF;') &&
      P.includes('(r128: BRDF_Specular_Multiscattering_Environment)') && !F.includes(STD.lights_physical_fragment[0]) && F.includes('max( roughnessFactor, 0.0525 )'),
      'r187 with compat: the standard material\'s light as r128\'s (no (1 - F) or scattering off the diffuse, no multiple-scattering lift, r128\'s environment lobe, roughness floor 0.0525)');
  }
  ok(!/#ifdef OPAQUE/.test(C.ShaderChunk.opaque_fragment) && /gl_FragColor = vec4\( outgoingLight, diffuseColor\.a \)/.test(C.ShaderChunk.opaque_fragment), 'r187 with compat: opaque_fragment without the forced alpha, its colour line kept');
}

// ---- both copies give equal results (vm)
console.log('-- both copies with compat (vm)');
ok(bits(ROT.a128, ROT.c187) === 0, `applyQuaternion: r187 with compat equals r128 to the bit over ${QT.length} vectors and quaternions`, bits(ROT.a128, ROT.c187));
ok(bits(ROT.r128, ROT.a128) === 0, 'applyQuaternion: r128 with compat is r128\'s own');
{
  const cull = T => {
    const im = new T.InstancedMesh(new T.BoxGeometry(), new T.MeshBasicMaterial(), 3), m = new T.Matrix4();
    for (let i = 0; i < 3; i++) im.setMatrixAt(i, m.makeTranslation(50 + i, 0, 0));
    im.updateMatrixWorld();
    return [[0, 0, 5, 0], [51, 0, 5, 51]].map(([x, y, z, tx]) => {
      const c = new T.PerspectiveCamera(50, 1, 0.1, 100); c.position.set(x, y, z); c.lookAt(tx, 0, 0); c.updateMatrixWorld();
      return new T.Frustum().setFromProjectionMatrix(new T.Matrix4().multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse)).intersectsObject(im);
    });
  };
  const k = { r128: cull(R128), a128: cull(A128), raw: cull(RAW), c187: cull(C187) };
  ok(same(k.r128, [true, false]) && same(k.a128, k.r128) && same(k.c187, k.r128), 'Frustum.intersectsObject of an InstancedMesh whose instances moved off its geometry: by the geometry, as r128 (in view at its origin, not at its instances)', k);
  ok(!same(k.raw, k.r128), 'probe: r187 alone tests it by its instances', k.raw);
  const fc = T => new T.InstancedMesh(new T.BoxGeometry(), new T.MeshBasicMaterial(), 2).frustumCulled;
  ok(fc(R128) === false && fc(A128) === false && fc(C187) === false && new C187.InstancedMesh(new C187.BoxGeometry(), new C187.MeshBasicMaterial(), 1) instanceof RAW.InstancedMesh === false && new C187.InstancedMesh(new C187.BoxGeometry(), new C187.MeshBasicMaterial(), 1).isInstancedMesh, 'an InstancedMesh is made with frustumCulled false, as r128\'s', [fc(R128), fc(A128), fc(C187)]);
  ok(fc(RAW) === true, 'probe: r187 alone makes it with frustumCulled true', fc(RAW));
}

// ---- the source guard
console.log('-- the source guard');
const guard = text => {
  const out = [], re = /blendSrcAlpha\s*[:=]\s*([\w.]+)/g;
  let m;
  while ((m = re.exec(text))) {
    const rest = text.slice(m.index + m[0].length, m.index + m[0].length + 300), d = /blendDstAlpha\s*[:=]\s*([\w.]+)/.exec(rest);
    const one = v => /(^|\.)OneFactor$/.test(v) || v === '201';
    if (d && !/blendSrcAlpha/.test(rest.slice(0, d.index)) && one(m[1]) && one(d[1])) out.push(text.slice(0, m.index).split('\n').length);
  }
  return out;
};
ok(same(guard('m = new THREE.ShaderMaterial({ blending: THREE.CustomBlending,\n blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneFactor })'), [2]) && !guard('blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor').length, 'the guard finds a (One, One) pair of alpha factors and passes another');
{
  const files = [], walk = (d, re) => { let L = []; try { L = fs.readdirSync(path.join(ROOT, d), { withFileTypes: true }); } catch (e) { return; } for (const e of L) { const p = d + '/' + e.name; if (e.isDirectory()) walk(p, re); else if (re.test(e.name)) files.push(p); } };
  walk('tools/engine', /\.(js|mjs)$/); walk('tools/studio/engine', /\.(js|mjs)$/);
  for (const k of fs.readdirSync(path.join(ROOT, 'packages'))) walk(`packages/${k}/src`, /\.(js|mjs|html)$/);
  for (const f of fs.readdirSync(ROOT)) if (/\.js$/.test(f) && !/^three|\.min\.js$/.test(f) || f === 'index.html') files.push(f);
  const hits = [];
  let custom = 0;
  for (const f of files) { const t = read(f); if (t.includes('CustomBlending')) custom++; for (const l of guard(t)) hits.push(`${f}:${l}`); }
  ok(!hits.length, `no CustomBlending material with (One, One) alpha factors in ${files.length} files (${custom} of them blend their own way)`, hits.join(', '));
  // the r128 names step 3 retired from the shell and the engine, whose repairs went then: a line of code that names one
  // names its r187 form too, chosen by revision or by what the renderer has (the stories' and the studio's sources, the shell
  // files, the engine, the home's sources)
  walk('tools/home', /\.(js|mjs)$/); walk('tools/studio/sets', /\.(js|mjs)$/);
  const RETIRED = [[/\bDataTexture2DArray\b/, /\bDataArrayTexture\b/], [/\bencodings_fragment\b/, /\bcolorspace_fragment\b/], [/\bfloatVertexTextures\b/, /floatVertexTextures !== (undefined|false)[^;]*maxVertexTextures/]];
  const left = [];
  for (const f of files) {
    if (f === COMPAT_FILE || /^tools\/three\//.test(f)) continue;
    read(f).split('\n').forEach((l, i) => { if (/^\s*(\/\/|\*)/.test(l)) return; for (const [old, now] of RETIRED) if (old.test(l) && !now.test(l)) left.push(`${f}:${i + 1}`); });   // (a comment's mention left alone)
  }
  ok(!left.length, `the r128 names step 3 retired (DataTexture2DArray, encodings_fragment, floatVertexTextures) only beside their r187 forms in ${files.length} files`, left.slice(0, 8).join(', '));
}

// ---- the browser part
if (!A.includes('--no-browser')) {
  let pw = null;
  try { pw = await import(process.env.PLAYWRIGHT_MODULE || 'playwright'); } catch (e) { try { pw = await import('/opt/node22/lib/node_modules/playwright/index.js'); } catch (e2) { /* none */ } }
  const chromium = pw && (pw.chromium || (pw.default && pw.default.chromium));
  if (!chromium) console.log('(no playwright: the browser part skipped)');
  else await browser(chromium);
}
if (A.includes('--final')) ok(C187.COMPAT.repairs.length === 0, 'no temporary repair left (--final)', C187.COMPAT.repairs.map(r => r.name).join('; '));
console.log(`${checks - bad} of ${checks} checks passed`);
process.exit(bad ? 1 : 0);

// ---- the page's own part, the same on each copy (serialised into /lab.js)
function lab() {
  const T = window.THREE, C = T.COMPAT || null, W = 64, H = 64, L = {};
  const mk = () => {
    const canvas = document.createElement('canvas'); canvas.width = W; canvas.height = H; document.body.appendChild(canvas);
    const r = new T.WebGLRenderer({ canvas, antialias: false, alpha: true, preserveDrawingBuffer: true });
    r.setPixelRatio(1); r.setSize(W, H, false);
    return r;
  };
  const done = r => { r.dispose(); r.forceContextLoss(); r.domElement.remove(); };
  const cam = (x, y, z, tx = 0, ty = 0, tz = 0) => { const c = new T.PerspectiveCamera(50, 1, 0.1, 100); c.position.set(x, y, z); c.lookAt(tx, ty, tz); c.updateMatrixWorld(); return c; };
  L.info = () => ({ rev: T.REVISION, compat: !!C, repairs: C ? C.repairs.length : null, layerIn: 'createProjectionLayer' in XRWebGLBinding.prototype, kept: !!(C && typeof C.projectionLayer === 'function') });
  // the probes that need a renderer
  L.probes = () => {
    const r = mk(), gl = r.getContext(), out = {};
    out.getBindingOwn = Object.prototype.hasOwnProperty.call(r.xr, 'getBinding') && typeof r.xr.getBinding === 'function';
    out.pixelStorei = !!(r.state && typeof r.state.pixelStorei === 'function');
    out.copyLen = r.copyTextureToTexture.length;
    if (r.resetState) { const rt = new T.WebGLRenderTarget(4, 4); r.setRenderTarget(rt); r.resetState(); out.reset = r.getRenderTarget() === null; r.setRenderTarget(null); rt.dispose(); }
    const c = cam(0, 0, 5), s1 = new T.Scene(); s1.add(new T.Mesh(new T.BoxGeometry(), new T.MeshBasicMaterial()));
    const f0 = r.info.render.frame; r.render(s1, c); r.render(s1, c); out.frameStep = r.info.render.frame - f0;
    let links = 0; const gpp = gl.getProgramParameter;
    gl.getProgramParameter = function (p, n) { if (n === gl.LINK_STATUS) links++; return gpp.call(gl, p, n); };
    const s2 = new T.Scene(); s2.add(new T.Mesh(new T.SphereGeometry(1, 8, 6), new T.MeshLambertMaterial({ color: 0x336699 })), new T.DirectionalLight(0xffffff, 1));
    const got = r.compile(s2, c);
    out.compileSet = got instanceof Set; out.compileLinks = links;
    gl.getProgramParameter = gpp;
    const s3 = new T.Scene(); s3.add(new T.Mesh(new T.PlaneGeometry(), new T.MeshBasicMaterial({ transparent: true, opacity: 0.5, side: T.DoubleSide })));
    r.render(s3, c); out.doubleCalls = r.info.render.calls;
    // what reaches the context for an additive material
    const log = [], bf = gl.blendFunc, bfs = gl.blendFuncSeparate;
    gl.blendFunc = function (a, b) { log.push(['f', a, b]); return bf.call(gl, a, b); };
    gl.blendFuncSeparate = function (a, b, c2, d) { log.push(['s', a, b, c2, d]); return bfs.call(gl, a, b, c2, d); };
    const s4 = new T.Scene(); s4.add(new T.Mesh(new T.PlaneGeometry(4, 4), new T.MeshBasicMaterial({ color: new T.Color(0.5, 0.25, 1), transparent: true, opacity: 0.5, blending: T.AdditiveBlending, depthWrite: false })));
    r.setClearColor(0x000000, 0); r.render(s4, c);
    gl.blendFunc = bf; gl.blendFuncSeparate = bfs;
    out.blend = log.map(x => x.join(','));
    const px = new Uint8Array(4); gl.readPixels(W / 2, H / 2, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); out.rgba = Array.from(px);
    out.err = gl.getError();
    out.SRC_ALPHA = gl.SRC_ALPHA; out.ONE = gl.ONE;
    done(r);
    return out;
  };
  // a small scene: programs, draws, triangles, GL errors
  L.scene = () => {
    const r = mk(), gl = r.getContext(), s = new T.Scene(), c = cam(0, 1, 7), k = C ? C.LIGHT : 1;
    s.add(new T.AmbientLight(0xffffff, 0.3 * k), new T.HemisphereLight(0xffffff, 0x223344, 0.5 * k));
    const dl = new T.DirectionalLight(0xffffff, 0.8 * k); dl.position.set(2, 3, 4); s.add(dl);
    const g = new T.SphereGeometry(0.5, 12, 8), at = (o, x, y) => { o.position.set(x, y, 0); s.add(o); return o; };
    at(new T.Mesh(g, new T.MeshBasicMaterial({ color: 0xff8800 })), -2, 1);
    at(new T.Mesh(g, new T.MeshLambertMaterial({ color: 0x88ff00 })), -1, 1);
    at(new T.Mesh(g, new T.MeshPhongMaterial({ color: 0x0088ff })), 0, 1);
    at(new T.Mesh(g, new T.MeshStandardMaterial({ color: 0xff0088, roughness: 0.5 })), 1, 1);
    at(new T.Mesh(g, new T.MeshBasicMaterial({ color: 0x00ffff, transparent: true, opacity: 0.5, side: T.DoubleSide })), 2, 1);
    at(new T.Mesh(g, new T.MeshBasicMaterial({ color: 0xffff00, transparent: true, opacity: 0.6, blending: T.AdditiveBlending, depthWrite: false })), -2, -1);
    at(new T.Points(g, new T.PointsMaterial({ size: 3, sizeAttenuation: false, color: 0xffffff })), -1, -1);
    at(new T.LineSegments(new T.EdgesGeometry(new T.BoxGeometry()), new T.LineBasicMaterial({ color: 0xffffff })), 0, -1);
    at(new T.Mesh(g, new T.ShaderMaterial({ uniforms: { uC: { value: new T.Color(0.2, 0.4, 0.6) } }, vertexShader: 'void main() { gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'uniform vec3 uC; void main() { gl_FragColor = vec4(uC, 1.0); }' })), 1, -1);
    const tex = new T.DataTexture(new Uint8Array([255, 0, 0, 255, 0, 255, 0, 255, 0, 0, 255, 255, 255, 255, 255, 255]), 2, 2, T.RGBAFormat); tex.needsUpdate = true;
    at(new T.Mesh(g, new T.MeshBasicMaterial({ map: tex })), 2, -1);
    const im = new T.InstancedMesh(g, new T.MeshStandardMaterial({ color: 0x777777 }), 4), m = new T.Matrix4();
    for (let i = 0; i < 4; i++) im.setMatrixAt(i, m.makeTranslation(i - 1.5, -2.2, 0));
    s.add(im);
    r.render(s, c);
    const out = { programs: r.info.programs.length, calls: r.info.render.calls, tris: r.info.render.triangles, err: gl.getError() };
    done(r);
    return out;
  };
  // objects with nothing to draw (a draw range of none, an empty index, a group past the end): no draw, their programs made
  L.empty = () => {
    const r = mk(), gl = r.getContext(), s = new T.Scene(), c = cam(0, 0, 5);
    const g1 = new T.BufferGeometry().setAttribute('position', new T.BufferAttribute(new Float32Array(30), 3)); g1.setDrawRange(0, 0);
    s.add(new T.LineSegments(g1, new T.LineBasicMaterial({ color: 0xff0000 })));
    const g2 = new T.BoxGeometry(); g2.setIndex(new T.BufferAttribute(new Uint16Array(0), 1));
    s.add(new T.Mesh(g2, new T.MeshLambertMaterial({ color: 0x00ff00 })));
    const g3 = new T.BoxGeometry(); g3.clearGroups(); g3.addGroup(0, 36, 0); g3.addGroup(36, 6, 1);
    s.add(new T.Mesh(g3, [new T.MeshBasicMaterial({ color: 0x0000ff }), new T.MeshPhongMaterial({ color: 0xffff00 })]));
    s.add(new T.DirectionalLight(0xffffff, 1));
    r.render(s, c);
    const out = { calls: r.info.render.calls, programs: r.info.programs.length, err: gl.getError() };
    done(r);
    return out;
  };
  // (step 9b) programs a story's middle must not link: a material compiled on a placeholder geometry (no position yet)
  // then drawn on its model, and a see-through material turned opaque at a fade's end (r128: one program each)
  L.keys = () => {
    const r = mk(), gl = r.getContext(), s = new T.Scene(), c = cam(0, 0, 5);
    const mat = new T.ShaderMaterial({ vertexShader: 'void main() { gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'void main() { gl_FragColor = vec4(1.0); }' });
    const o = new T.Mesh(new T.BufferGeometry(), mat), held = o.geometry; s.add(o);
    r.compile(s, c);
    const out = { compiled: r.info.programs.length, left: Object.keys(held.attributes).join() };
    o.geometry = new T.BoxGeometry(); r.render(s, c); out.drawn = r.info.programs.length - out.compiled;
    const m2 = new T.MeshBasicMaterial({ color: 0xff0000, transparent: true, opacity: 0.5 }), o2 = new T.Mesh(new T.BoxGeometry(), m2); o2.position.x = 1; s.add(o2);
    r.render(s, c); const n = r.info.programs.length;
    m2.transparent = false; m2.opacity = 1; m2.needsUpdate = true; r.render(s, c); out.fade = r.info.programs.length - n;
    const m3 = new T.MeshBasicMaterial(); m3.alphaToCoverage = 1;
    out.a2c = [m2.alphaToCoverage, new T.MeshBasicMaterial({ alphaToCoverage: true }).alphaToCoverage, m2.clone().alphaToCoverage, m3.alphaToCoverage, m2.toJSON().alphaToCoverage, Object.keys(m2).includes('alphaToCoverage'), Object.keys(m2).includes('_a2c')];
    // placeholders of every kind (one shader of their own each, so no two share a program): compiled, then given their
    // model (or left empty) and drawn; the programs the draw added, what compile left on them, the buffers it made
    const sm = tag => new T.ShaderMaterial({ vertexShader: `// ${tag}\nvoid main() { gl_PointSize = 1.0; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`, fragmentShader: 'void main() { gl_FragColor = vec4(1.0); }' });
    const fill = (g, n) => { g.setAttribute('position', new T.BufferAttribute(new Float32Array([0, 0, 0, 1, 0, 0, 0, 1, 0]), 3)); if (n) g.setAttribute('normal', new T.BufferAttribute(new Float32Array([0, 0, 1, 0, 0, 1, 0, 0, 1]), 3)); };
    const cnt = { b: 0, v: 0 }, cb = gl.createBuffer, cv = gl.createVertexArray;
    const kase = (make, then) => {
      const sc = new T.Scene(), objs = make(), gs = [...new Set(objs.map(o => o.geometry))]; objs.forEach(o => sc.add(o));
      cnt.b = cnt.v = 0; gl.createBuffer = function () { cnt.b++; return cb.apply(this, arguments); }; gl.createVertexArray = function () { cnt.v++; return cv.apply(this, arguments); };
      r.compile(sc, c);
      gl.createBuffer = cb; gl.createVertexArray = cv;
      const res = { left: gs.map(g => Object.keys(g.attributes).join('+')).join(), bufs: cnt.b + cnt.v }, n0 = r.info.programs.length;
      then(gs); r.render(sc, c); res.drawn = r.info.programs.length - n0;
      return res;
    };
    out.kinds = {
      points: kase(() => [new T.Points(new T.BufferGeometry(), sm('points'))], ([g]) => fill(g)),
      line: kase(() => [new T.Line(new T.BufferGeometry(), sm('line'))], ([g]) => fill(g)),
      inst: kase(() => [new T.InstancedMesh(new T.BufferGeometry(), sm('inst'), 2)], ([g]) => fill(g, true)),
      shared: kase(() => { const g = new T.BufferGeometry(); return [new T.Line(g, sm('sharedL')), new T.Mesh(g, sm('sharedM'))]; }, ([g]) => fill(g, true)),
      empty: kase(() => [new T.Mesh(new T.BufferGeometry(), sm('empty'))], () => {})
    };
    // an attribute set while compile runs (here by an onBeforeCompile) is the geometry's own: kept
    { const g = new T.BufferGeometry(), N = new T.BufferAttribute(new Float32Array(9), 3), mk2 = sm('kept'); mk2.onBeforeCompile = () => { g.setAttribute('normal', N); };
      const sc = new T.Scene(); sc.add(new T.Mesh(g, mk2)); r.compile(sc, c); out.kept = g.attributes.normal === N && g.attributes.position === undefined; }
    out.err = gl.getError();
    done(r);
    // a compile that throws (an onBeforeCompile) leaves the placeholder as it was, and a later one works
    { const r2 = mk(), g = new T.BufferGeometry(), sc = new T.Scene(), bad = sm('throw'); bad.onBeforeCompile = () => { throw new Error('boom'); };
      sc.add(new T.Mesh(g, bad)); try { r2.compile(sc, c); out.threw = null; } catch (e) { out.threw = e.message; }
      out.afterThrow = Object.keys(g.attributes).join('+'); bad.onBeforeCompile = () => {}; bad.needsUpdate = true;
      try { r2.compile(sc, c); out.again = r2.info.programs.length; } catch (e) { out.again = e.message; }
      done(r2); }
    return out;
  };
  // an object with an empty range: r128 still bound its buffers before it returned, so its onAfterRender may draw on what
  // is bound (crowds' impostors draw all their ranges so, in one WEBGL_multi_draw call): ten red points in the middle
  // drawn that way, after a box at the top left whose buffers were bound before them; the red read back in the middle rows
  L.bound = () => {
    const r = mk(), gl = r.getContext(), s = new T.Scene(), c = cam(0, 0, 5);
    s.add(new T.Mesh(new T.BoxGeometry(0.3, 0.3, 0.3).translate(-1.8, 1.8, 0), new T.MeshBasicMaterial({ color: 0x0000ff })));
    const pos = new Float32Array(30); for (let i = 0; i < 10; i++) pos.set([(i - 4.5) * 0.3, 0, 0], 3 * i);
    const g = new T.BufferGeometry().setAttribute('position', new T.BufferAttribute(pos, 3)); g.setDrawRange(0, 0);
    const p = new T.Points(g, new T.ShaderMaterial({ vertexShader: 'void main() { gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); gl_PointSize = 4.0; }', fragmentShader: 'void main() { gl_FragColor = vec4(1.0, 0.0, 0.0, 1.0); }' }));
    p.frustumCulled = false; p.onAfterRender = rr => { const g2 = rr.getContext(); g2.drawArrays(g2.POINTS, 0, 10); };
    s.add(p);
    r.render(s, c);
    const px = new Uint8Array(W * H * 4); gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, px);
    let mid = 0, all = 0;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = 4 * (y * W + x); if (px[i] > 200 && px[i + 1] < 50 && px[i + 2] < 50) { all++; if (Math.abs(y - H / 2) <= 4) mid++; } }
    const out = { mid, all, calls: r.info.render.calls, err: gl.getError() };
    done(r);
    return out;
  };
  // the see-through order: merged geometries at one origin and two more, from three views
  L.sort = () => {
    const r = mk(), s = new T.Scene(), out = [], order = [];
    const add = (name, g, x, y, z, ro) => { const m = new T.Mesh(g, new T.MeshBasicMaterial({ transparent: true, opacity: 0.4, depthWrite: false })); m.name = name; m.position.set(x, y, z); if (ro) m.renderOrder = ro; m.onBeforeRender = () => order.push(name); s.add(m); };
    const box = (x, y, z) => new T.BoxGeometry(0.6, 0.6, 0.6).translate(x, y, z);
    add('west', box(-2, 0, 0), 0, 0, 0); add('north', box(0, 0, -2), 0, 0, 0); add('east', box(2, 0, 0), 0, 0, 0); add('south', box(0, 0, 2), 0, 0, 0);
    add('lifted', box(0, 0, 0), 0, 1, 1); add('late', box(0, -1, 0), 0, 0, 0, 1);
    for (const c of [cam(0.5, 1, 7), cam(-0.5, 1, -7), cam(7, 2, 0.5)]) { order.length = 0; r.render(s, c); out.push(order.join(' ')); }
    done(r);
    return out;
  };
  // the opaque order: merged geometries at one origin sharing a material (one of them instanced), another material, a
  // later render order, from three views
  L.opaque = () => {
    const r = mk(), s = new T.Scene(), out = [], order = [], m1 = new T.MeshBasicMaterial({ color: 0x8899aa }), m2 = new T.MeshBasicMaterial({ color: 0xaa9988 });
    const tag = (o, name) => { o.name = name; o.onBeforeRender = () => order.push(name); s.add(o); return o; };
    const box = (x, y, z) => new T.BoxGeometry(0.6, 0.6, 0.6).translate(x, y, z);
    tag(new T.Mesh(box(-2, 0, 0), m1), 'west'); tag(new T.Mesh(box(0, 0, -2), m1), 'north');
    tag(new T.InstancedMesh(box(0, 0, 0), m1, 1), 'inst').setMatrixAt(0, new T.Matrix4());
    tag(new T.Mesh(box(2, 0, 0), m1), 'east'); tag(new T.Mesh(box(0, 0, 2), m1), 'south');
    tag(new T.Mesh(box(0, 0, 0), m2), 'other').position.set(0, 1, 1);
    tag(new T.Mesh(box(0, -1, 0), m1), 'late').renderOrder = 1;
    for (const c of [cam(0.5, 1, 7), cam(-0.5, 1, -7), cam(7, 2, 0.5)]) { order.length = 0; r.render(s, c); out.push(order.join(' ')); }
    done(r);
    return out;
  };
  // point and spot lights over a plane (Phong, no specular), each times COMPAT.LIGHT: the colour read back at the middle,
  // one metre from the light. With a distance and decay 2 (a glTF's), with a distance and no decay given, with neither
  L.lights = () => {
    const r = mk(), gl = r.getContext(), k = C ? C.LIGHT : 1, c = cam(0, 0, 5), out = {};
    const shot = light => {
      const s = new T.Scene(); s.add(new T.Mesh(new T.PlaneGeometry(6, 6), new T.MeshPhongMaterial({ color: 0xffffff, specular: 0x000000, shininess: 1 })));
      light.position.set(0, 0, 1); s.add(light);
      r.setClearColor(0x000000, 1); r.render(s, c);
      const px = new Uint8Array(4); gl.readPixels(W / 2, H / 2, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);
      return Array.from(px.slice(0, 3));
    };
    out.decay2 = shot(new T.PointLight(0xffffff, k, 3, 2));
    out.decayLeft = shot(new T.PointLight(0xffffff, k, 3));
    out.none = shot(new T.PointLight(0xffffff, 0.5 * k));
    out.spot = shot(new T.SpotLight(0xffffff, k, 4, Math.PI / 4, 0.3, 2));
    out.err = gl.getError();
    done(r);
    return out;
  };
  // a sphere of MeshStandardMaterial under each light kind (times COMPAT.LIGHT), dielectric and half metal, rough and
  // glossy, with and without a map: every pixel's RGB read back
  L.standard = () => {
    const r = mk(), gl = r.getContext(), k = C ? C.LIGHT : 1, c = cam(0.4, 0.3, 3.4), out = { px: [] }, geo = new T.SphereGeometry(1, 48, 32);
    const N = 16, d = new Uint8Array(N * N * 4);
    for (let i = 0; i < N * N; i++) { const q = ((i % N >> 2) + (i / N >> 2)) & 1; d.set(q ? [230, 200, 90, 255] : [60, 120, 210, 255], i * 4); }
    const tex = new T.DataTexture(d, N, N, T.RGBAFormat); tex.needsUpdate = true; tex.magFilter = tex.minFilter = T.NearestFilter; tex.colorSpace = T.NoColorSpace;
    const light = { hemi: () => new T.HemisphereLight(0xffffff, 0x404858, 0.9 * k), ambient: () => new T.AmbientLight(0xffffff, 0.7 * k),
      dir: () => { const l = new T.DirectionalLight(0xffffff, 0.8 * k); l.position.set(1.5, 2, 2.5); return l; },
      point: () => { const l = new T.PointLight(0xffffff, 0.9 * k); l.position.set(-1.5, 1.8, 2.2); return l; } };
    for (const [ls, rough, metal, map] of [['hemi', 0.2, 0, 0], ['ambient', 0.5, 0.5, 1], ['dir', 0.5, 0, 0], ['dir', 1, 0.5, 0], ['point', 0.2, 0.5, 1], ['hemi+dir', 1, 0, 1], ['hemi+dir', 0.03, 1, 0]]) {
      const s = new T.Scene(), m = new T.MeshStandardMaterial({ color: 0x9fb8d8, roughness: rough, metalness: metal, map: map ? tex : null });
      s.add(new T.Mesh(geo, m)); for (const x of ls.split('+')) s.add(light[x]());
      r.setClearColor(0x000000, 1); r.render(s, c);
      const px = new Uint8Array(W * H * 4); gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, px);
      out.px.push(Array.from(px).filter((x, i) => i % 4 !== 3)); m.dispose();
    }
    out.err = gl.getError(); tex.dispose(); geo.dispose();
    done(r);
    return out;
  };
  // an InstancedMesh whose instances moved off its geometry: draws seen at its origin and at its instances
  L.cull = () => {
    const r = mk(), s = new T.Scene(), im = new T.InstancedMesh(new T.BoxGeometry(), new T.MeshBasicMaterial(), 3), m = new T.Matrix4();
    for (let i = 0; i < 3; i++) im.setMatrixAt(i, m.makeTranslation(50 + i, 0, 0));
    s.add(im);
    const views = [cam(0, 0, 5), cam(51, 0, 5, 51, 0, 0)], draws = () => views.map(c => { r.render(s, c); return r.info.render.calls; });
    const out = { made: im.frustumCulled, asMade: draws() };
    im.frustumCulled = true; out.culled = draws();
    done(r);
    return out;
  };
  // copyTextureToTexture in both orders: the texSubImage2D calls that reach the context
  L.copy = () => {
    const r = mk(), gl = r.getContext(), rec = [], ts = gl.texSubImage2D, out = {};
    const src = new T.DataTexture(new Uint8Array(4 * 4 * 4).fill(200), 4, 4, T.RGBAFormat);
    const dst = () => { const d = new T.DataTexture(new Uint8Array(16 * 16 * 4), 16, 16, T.RGBAFormat); d.needsUpdate = true; r.initTexture(d); return d; };
    gl.texSubImage2D = function (...a) { rec.push(a.slice(0, 6).map(x => (x === undefined ? 0 : x)).join(',')); return ts.apply(gl, a); };   // (a level left out is 0 to GL)
    const run = f => { rec.length = 0; let e = null; try { f(); } catch (x) { e = x.message; } const err = gl.getError(); return { calls: rec.slice(), e, err }; };
    const D = []; for (let i = 0; i < 8; i++) D.push(dst());   // (each uploaded before: only the copy's own calls are counted)
    // (r128's order only on r128: r187 takes r187's alone, its repair gone in step 5)
    const old = T.REVISION === '128';
    if (old) out.old0 = run(() => r.copyTextureToTexture(new T.Vector2(3, 5), src, D[0], 0));
    out.new0 = run(() => r.copyTextureToTexture(src, D[1], null, new T.Vector2(3, 5), 0, 0));
    if (old) out.oldNoLevel = run(() => r.copyTextureToTexture(new T.Vector2(3, 5), src, D[2]));
    out.newNoPos = run(() => r.copyTextureToTexture(src, D[3]));
    if (old) { out.old1 = run(() => r.copyTextureToTexture(new T.Vector2(2, 1), src, D[4], 1)); out.old1.err = null; }
    out.new1 = run(() => r.copyTextureToTexture(src, D[5], null, new T.Vector2(2, 1), 0, 1)); out.new1.err = null;
    if (T.REVISION === '128' && C) {
      out.region = run(() => r.copyTextureToTexture(src, D[6], new T.Box2(new T.Vector2(0, 0), new T.Vector2(2, 2)), new T.Vector2(1, 1)));
      out.srcLevel = run(() => r.copyTextureToTexture(src, D[7], null, new T.Vector2(1, 1), 1, 0));
    }
    gl.texSubImage2D = ts;
    done(r);
    return out;
  };
  // K.upload over frames: the bufferSubData calls that reach the context, the floats they send, and whether the card's copy
  // of the used part (kept from the calls) is the array after each frame. The kit as it is (r187's names) where compat
  // ran; as it was before step 3 (kit-old.js: its range merged by hand into r128's updateRange) on a copy alone
  L.upload = () => {
    const r = mk(), gl = r.getContext(), K = (C ? makeKit : makeKitOld)(T), s = new T.Scene(), c = cam(0, 0, 5), n = 40;
    const a = new T.BufferAttribute(new Float32Array(n * 3).map((_, i) => (i % 3 - 1) * 0.01 * i), 3); a.setUsage(T.DynamicDrawUsage);
    const g = new T.BufferGeometry(); g.setAttribute('position', a);
    const p = new T.Points(g, new T.PointsMaterial({ size: 2, sizeAttenuation: false })); p.frustumCulled = false; s.add(p);
    const rec = [], card = new Float32Array(a.array.length), bd = gl.bufferData, bsd = gl.bufferSubData;
    let floats = 0, used = n * 3;
    gl.bufferData = function (...x) { if (x[1] === a.array) card.set(a.array); return bd.apply(gl, x); };
    gl.bufferSubData = function (...x) {
      rec.push([x[1], x[3] === undefined ? null : x[3], x[4] === undefined ? null : x[4]].join(','));
      if (x[2] === a.array) { const o = x[3] || 0, k = x[4] === undefined ? a.array.length - o : x[4]; card.set(a.array.subarray(o, o + k), x[1] / 4); floats += k; }
      return bsd.apply(gl, x);
    };
    const out = { calls: [], floats: [], card: [] }, frame = () => {
      rec.length = 0; floats = 0; r.render(s, c);
      let same = true; for (let i = 0; i < used; i++) if (card[i] !== a.array[i]) same = false;
      out.calls.push(rec.join(' ')); out.floats.push(floats); out.card.push(same);
    };
    const w = (i, j) => { for (let k = i; k < j; k++) a.array[k] += 0.001; };
    K.upload(a, n); frame();
    w(9, 12); K.upload(a, n); frame();
    w(30, 33); K.upload(a, n); w(90, 93); K.upload(a, n); frame();
    frame();
    w(3, 4); K.upload(a, n); w(117, 118); K.upload(a, n); frame();
    used = 60; K.upload(a, 20); frame();
    w(0, 1); K.upload(a, 20); w(57, 60); K.upload(a, 20); frame();
    gl.bufferData = bd; gl.bufferSubData = bsd;
    out.err = gl.getError();
    done(r);
    return out;
  };
  // a stand-in XR session with depth sensing and camera access: one frame
  L.xr = async (layer) => {
    const out = {}, r = mk(), gl = r.getContext(); r.xr.enabled = true;
    gl.makeXRCompatible = () => Promise.resolve();
    const FW = 128, FH = 64, fb = gl.createFramebuffer(), cb = gl.createRenderbuffer(), db = gl.createRenderbuffer();
    gl.bindRenderbuffer(gl.RENDERBUFFER, cb); gl.renderbufferStorage(gl.RENDERBUFFER, gl.RGBA8, FW, FH);
    gl.bindRenderbuffer(gl.RENDERBUFFER, db); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, FW, FH);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, cb); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, db);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.bindRenderbuffer(gl.RENDERBUFFER, null);
    window.XRWebGLLayer = class XRWebGLLayer {
      constructor() { this.framebuffer = fb; this.framebufferWidth = FW; this.framebufferHeight = FH; this.ignoreDepthValues = false; this.antialias = false; this._ff = 0; }
      get fixedFoveation() { return this._ff; } set fixedFoveation(v) { this._ff = v; out.fovSets.push(v); }
      getViewport(v) { return { x: v.eye === 'right' ? FW / 2 : 0, y: 0, width: FW / 2, height: FH }; }
    };
    const raf = [], ls = {};
    const S = { enabledFeatures: ['local-floor', 'depth-sensing', 'camera-access'], depthUsage: 'gpu-optimized', depthDataFormat: 'luminance-alpha', inputSources: [], renderState: { depthNear: 0.1, depthFar: 1000, baseLayer: null }, environmentBlendMode: 'alpha-blend', visibilityState: 'visible',
      addEventListener(t, f) { (ls[t] = ls[t] || []).push(f); }, removeEventListener(t, f) { ls[t] = (ls[t] || []).filter(g => g !== f); },
      updateRenderState(o) { Object.assign(this.renderState, o); }, requestReferenceSpace: () => Promise.resolve({ getOffsetReferenceSpace() { return this; } }),
      requestAnimationFrame(f) { raf.push(f); return raf.length; }, cancelAnimationFrame() {}, end() { (ls.end || []).slice().forEach(f => f({ type: 'end' })); return Promise.resolve(); } };
    const P = new T.PerspectiveCamera(90, 1, 0.1, 1000).projectionMatrix.elements;
    const view = (eye, x) => ({ eye, transform: { matrix: new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, 1.6, 0, 1]), position: { x, y: 1.6, z: 0, w: 1 }, orientation: { x: 0, y: 0, z: 0, w: 1 } }, projectionMatrix: new Float32Array(P), camera: { width: 4, height: 4 } });
    const pose = { views: [view('left', -0.032), view('right', 0.032)], transform: { matrix: new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 1.6, 0, 1]) } };
    const frame = { session: S, getViewerPose: () => pose, getPose: () => null };
    const s = new T.Scene();
    const m1 = new T.Mesh(new T.BoxGeometry(0.4, 0.4, 0.4), new T.MeshBasicMaterial({ color: 0x3366ff })); m1.position.set(0, 1.6, -2); s.add(m1);
    const m2 = new T.Mesh(new T.BoxGeometry(0.4, 0.4, 0.4).translate(0.3, 1.6, -1.5), new T.MeshBasicMaterial({ color: 0xff6633, transparent: true, opacity: 0.5 })); s.add(m2);
    const c = new T.PerspectiveCamera();
    let calls = -1;
    c.zoom = 1.5; c.updateProjectionMatrix();
    // (a story's lens set in the session, after the frame: the pass story's setLens; r128 keeps it after the session)
    // (the layer's foveation: set by a call in the session (0.75 at the first frame) only; r187 alone also sets it at the
    // session's start, to the value of a call before the session (0.25), which with compat does nothing, as r128 has none)
    out.fovSets = [];
    if (r.xr.setFoveation) r.xr.setFoveation(0.25);
    r.xr.setAnimationLoop(() => { if (!out.fovIn && r.xr.setFoveation) { out.fovIn = 1; r.xr.setFoveation(0.75); } r.render(s, c); calls = r.info.render.calls; out.camP5 = +c.projectionMatrix.elements[5].toFixed(4); out.fov = c.fov; out.zoom = c.zoom; c.fov = 40; c.updateProjectionMatrix(); out.lensP5 = +c.projectionMatrix.elements[5].toFixed(4); });
    out.camP5at = +c.projectionMatrix.elements[5].toFixed(4);
    if (!layer && 'createProjectionLayer' in XRWebGLBinding.prototype) delete XRWebGLBinding.prototype.createProjectionLayer;   // (r187 alone, past its layer)
    try { await r.xr.setSession(S); } catch (e) { out.setSession = e.message; }
    if (!out.setSession) {
      try { raf.shift()(1000, frame); out.threw = null; } catch (e) { out.threw = e.message; }
      out.calls = calls; out.err = gl.getError(); out.presenting = r.xr.isPresenting;
      try { await S.end(); out.after = r.xr.isPresenting; } catch (e) { out.end = e.message; }
      out.endLens = [c.fov, c.zoom, +c.projectionMatrix.elements[5].toFixed(4)];
    }
    r.xr.setAnimationLoop(null);
    done(r);
    return out;
  };
  // the eyes' order (r187 with compat): a stand-in session whose eyes are turned 6 degrees apart, a lit scene (standard,
  // Lambert and Phong; hemisphere, directional, point and spot lights), a see-through box, an object whose hooks log the
  // camera they are given and draw on what its draw left bound; one frame with COMPAT.eyeOrder 'eye', one with 'object':
  // both eyes read back, the hooks' log and the GL calls counted
  L.eyes = async () => {
    if (!C || !('eyeOrder' in C)) return null;
    const r = mk(), gl = r.getContext(); r.xr.enabled = true;
    gl.makeXRCompatible = () => Promise.resolve();
    const FW = 160, FH = 80, fb = gl.createFramebuffer(), cb = gl.createRenderbuffer(), db = gl.createRenderbuffer();
    gl.bindRenderbuffer(gl.RENDERBUFFER, cb); gl.renderbufferStorage(gl.RENDERBUFFER, gl.RGBA8, FW, FH);
    gl.bindRenderbuffer(gl.RENDERBUFFER, db); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, FW, FH);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, cb); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, db);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.bindRenderbuffer(gl.RENDERBUFFER, null);
    window.XRWebGLLayer = class XRWebGLLayer {
      constructor() { this.framebuffer = fb; this.framebufferWidth = FW; this.framebufferHeight = FH; this.ignoreDepthValues = false; this.antialias = false; this.fixedFoveation = 0; }
      getViewport(v) { return { x: v.eye === 'right' ? FW / 2 : 0, y: 0, width: FW / 2, height: FH }; }
    };
    const raf = [], ls = {};
    const S = { enabledFeatures: ['local-floor'], inputSources: [], renderState: { depthNear: 0.1, depthFar: 1000, baseLayer: null }, environmentBlendMode: 'opaque', visibilityState: 'visible',
      addEventListener(t, f) { (ls[t] = ls[t] || []).push(f); }, removeEventListener(t, f) { ls[t] = (ls[t] || []).filter(g => g !== f); },
      updateRenderState(o) { Object.assign(this.renderState, o); }, requestReferenceSpace: () => Promise.resolve({ getOffsetReferenceSpace() { return this; } }),
      requestAnimationFrame(f) { raf.push(f); return raf.length; }, cancelAnimationFrame() {}, end() { (ls.end || []).slice().forEach(f => f({ type: 'end' })); return Promise.resolve(); } };
    const P = new T.PerspectiveCamera(80, 1, 0.1, 1000).projectionMatrix.elements;
    const view = (eye, x, a) => { const c = Math.cos(a), sn = Math.sin(a); return { eye, transform: { matrix: new Float32Array([c, 0, -sn, 0, 0, 1, 0, 0, sn, 0, c, 0, x, 1.6, 0, 1]), position: { x, y: 1.6, z: 0, w: 1 }, orientation: { x: 0, y: Math.sin(a / 2), z: 0, w: Math.cos(a / 2) } }, projectionMatrix: new Float32Array(P) }; };
    const pose = { views: [view('left', -0.032, 0.05), view('right', 0.032, -0.05)], transform: { matrix: new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 1.6, 0, 1]) } };
    const frame = { session: S, getViewerPose: () => pose, getPose: () => null };
    const s = new T.Scene(), k = C.LIGHT, geo = new T.SphereGeometry(0.25, 24, 16);
    s.add(new T.HemisphereLight(0xffffff, 0x334455, 0.4 * k));
    const dl = new T.DirectionalLight(0xffeedd, 0.5 * k); dl.position.set(1, 3, 1); s.add(dl);
    const pl = new T.PointLight(0x88ccff, 0.8 * k, 4); pl.position.set(-0.6, 2, -1.2); s.add(pl);
    const sl = new T.SpotLight(0xffcc88, 1.2 * k, 6, 0.5, 0.3); sl.position.set(0.8, 2.4, -0.4); sl.target.position.set(0, 1.4, -2); s.add(sl, sl.target);
    const mats = [new T.MeshStandardMaterial({ color: 0x9fb8d8, roughness: 0.3, metalness: 0.2 }), new T.MeshLambertMaterial({ color: 0xd8b89f }), new T.MeshPhongMaterial({ color: 0xa8d89f, shininess: 40 }), new T.MeshBasicMaterial({ color: 0xff6633, transparent: true, opacity: 0.5 })];
    mats.forEach((m, i) => { const o = new T.Mesh(geo, m); o.position.set(-0.6 + i * 0.4, 1.6 + (i % 2) * 0.2, -1.6 - i * 0.2); s.add(o); });
    // (a hook pair: a uniform from the camera it is given, and a second draw on what the object's draw left bound)
    const log = [], hm = new T.MeshBasicMaterial({ color: 0x22ff88 }), ho = new T.Mesh(new T.BoxGeometry(0.2, 0.2, 0.2), hm); ho.position.set(0, 1.25, -1.3); s.add(ho);
    let onFb = 0;   // (each eye's draw on the layer's framebuffer, the one read back)
    ho.onBeforeRender = (rr, sc, camera) => { log.push('b' + camera.viewport.x); onFb += gl.getParameter(gl.FRAMEBUFFER_BINDING) === fb; hm.color.setRGB(0.1, camera.viewport.x ? 1 : 0.4, 0.5); };
    ho.onAfterRender = (rr, sc, camera) => { log.push('a' + camera.viewport.x); gl.drawArrays(gl.POINTS, 0, 1); };
    const h2 = new T.Mesh(new T.BoxGeometry(0.15, 0.15, 0.15), new T.MeshBasicMaterial({ color: 0xff2288 })); h2.position.set(0.3, 1.25, -1.3); h2.renderOrder = 1; s.add(h2);
    h2.onBeforeRender = (rr, sc, camera) => log.push('B' + camera.viewport.x); h2.onAfterRender = (rr, sc, camera) => log.push('A' + camera.viewport.x);
    // (what a hook reads of the session: is its camera the XR camera's second, that camera's layers, getCurrentViewport,
    // as drawlab's balls ask which eye they draw for; and a last object whose hooks draw it elsewhere, a mirror's or a
    // portal's way: a render target of its own set before its draw and the layer's put back after)
    const seen = [], V4 = new T.Vector4(), rt = new T.WebGLRenderTarget(16, 16);
    const look = (tag, camera) => { const L = r.xr.getCamera().cameras; seen.push(`${tag}${camera.viewport.x}:${camera === L[1] ? 'R' : 'L'}${L[1].layers.mask}:v${r.getCurrentViewport(V4).x}`); };
    const hb = ho.onBeforeRender; ho.onBeforeRender = function (rr, sc, camera) { look('b', camera); return hb.apply(this, arguments); };
    const h3 = new T.Mesh(new T.BoxGeometry(0.1, 0.1, 0.1), new T.MeshBasicMaterial({ color: 0x2288ff, transparent: true })); h3.renderOrder = 9; h3.position.set(-0.3, 1.25, -1.3); s.add(h3);
    let back = null;
    h3.onBeforeRender = (rr, sc, camera) => { look('m', camera); back = rr.getRenderTarget(); rr.setRenderTarget(rt); };
    h3.onAfterRender = (rr, sc, camera) => { look('n', camera); rr.setRenderTarget(back); };
    const c = new T.PerspectiveCamera(), out = {};
    const cnt = { on: false }, wrap = {};
    for (const f of ['useProgram', 'bindVertexArray', 'viewport']) { const g = gl[f]; wrap[f] = g; gl[f] = function () { if (cnt.on) cnt[f] = (cnt[f] || 0) + 1; return g.apply(gl, arguments); }; }
    const shot = order => {
      C.eyeOrder = order; log.length = seen.length = 0; onFb = 0; for (const f in wrap) cnt[f] = 0; cnt.on = true;
      const armed = C.eyeFrames || 0;
      raf.shift()(1000, frame);
      cnt.on = false;
      const px = new Uint8Array(FW * FH * 4), was = gl.getParameter(gl.FRAMEBUFFER_BINDING);   // (put back as found: three.js's own cache says what is bound)
      gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.readPixels(0, 0, FW, FH, gl.RGBA, gl.UNSIGNED_BYTE, px); gl.bindFramebuffer(gl.FRAMEBUFFER, was);
      return { px: Array.from(px), log: log.join(' '), seen: seen.slice().sort().join(' '), onFb, calls: r.info.render.calls, armed: (C.eyeFrames || 0) - armed, gl: Object.assign({}, cnt, { on: undefined }) };
    };
    r.xr.setAnimationLoop(() => r.render(s, c));
    try { await r.xr.setSession(S); } catch (e) { out.setSession = e.message; }
    if (!out.setSession) {
      try {
        shot('eye'); out.eye = shot('eye'); out.object = shot('object'); out.eye2 = shot('eye');
        // (a frame it gives back to r187's order, counted with its reason: an override material)
        const why = () => (C.eyeWhy || {}).override || 0, w = why(), m = C.eyeMisses || 0;
        s.overrideMaterial = mats[1]; const o = shot('object'); s.overrideMaterial = null;
        out.miss = { armed: o.armed, misses: (C.eyeMisses || 0) - m, override: why() - w };
      } catch (e) { out.threw = e.message; }
      out.err = gl.getError(); out.ownAfter = Object.prototype.hasOwnProperty.call(ho, 'onAfterRender') && typeof ho.onAfterRender === 'function' && /drawArrays/.test(String(ho.onAfterRender));
      await S.end();
    }
    C.eyeOrder = 'eye';
    for (const f in wrap) gl[f] = wrap[f];
    r.xr.setAnimationLoop(null);
    rt.dispose(); done(r);
    return out;
  };
  // the engine's panelPatch (a band of a card sent by hand; shared.js's sheets the same lines): the pixel store as three.js
  // sent the card whole, set after resetState put the browser's defaults back (the colour-space conversion among them)
  L.unpack = () => {
    const r = mk(), gl = r.getContext(), cv = document.createElement('canvas'), band = document.createElement('canvas'); cv.width = cv.height = 8; band.width = band.height = 4;
    const t = new T.CanvasTexture(cv), s = new T.Scene(), P = { tex: t, h: 8 }, panelPatch = window.panelPatchOf({ renderer: r }, T);
    s.add(new T.Mesh(new T.PlaneGeometry(), new T.MeshBasicMaterial({ map: t }))); r.render(s, cam(0, 0, 3));
    const whole = gl.getParameter(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL);
    r.resetState(); const reset = gl.getParameter(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL);
    panelPatch(P, band, 2, 2, true);
    const out = { whole, reset, conv: gl.getParameter(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL), NONE: gl.NONE, DEF: gl.BROWSER_DEFAULT_WEBGL, patched: P.patched || 0,
      flip: gl.getParameter(gl.UNPACK_FLIP_Y_WEBGL) === t.flipY, pre: gl.getParameter(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL) === t.premultiplyAlpha, align: gl.getParameter(gl.UNPACK_ALIGNMENT), err: gl.getError() };
    done(r);
    return out;
  };
  window.LAB = L;
}

async function browser(chromium) {
  // a stand-in binding, there before three.js and compat load: every way into it but the ones compat keeps says so
  const BIND = `window.XRWebGLBinding = class XRWebGLBinding {
  constructor(s, gl) { this.s = s; }
  createProjectionLayer() { throw new Error('stand-in: a projection layer asked for'); }
  getDepthInformation() { throw new Error('stand-in: depth asked for'); }
  getCameraImage() { throw new Error('stand-in: a camera image asked for'); }
  getViewSubImage() { throw new Error('stand-in: a sub-image asked for'); }
};`;
  const PAGES = { r128: [F128], a128: [F128, COMPAT_FILE], raw: [F187], c187: [F187, COMPAT_FILE] };
  const page = k => `<!doctype html><html><body style="margin:0;background:#000"><script>${BIND}</script>
${PAGES[k].map(f => `<script src="/${f}"></script>`).join('')}<script src="/tools/engine/kit.js"></script><script src="/kit-old.js"></script><script src="/panel-patch.js"></script><script src="/lab.js"></script></body></html>`;
  const LAB = `(${lab.toString()})();`;
  const PATCH = read('tools/engine/e6_panels.js').split(/^\/\/#part (\S+)\n/m).reduce((f, x, i, a) => (a[i - 1] === 'panelPatch' ? x : f), '');   // (the part's text as the builds paste it)
  const srv = http.createServer((req, res) => {
    const u = decodeURIComponent(new URL(req.url, 'http://x').pathname), send = (b, t) => { res.writeHead(200, { 'Content-Type': t, 'Cache-Control': 'no-store' }); res.end(b); };
    const k = /^\/(\w+)\.html$/.exec(u);
    if (k && PAGES[k[1]]) return send(page(k[1]), 'text/html');
    if (u === '/lab.js') return send(LAB, 'text/javascript');
    if (u === '/panel-patch.js') return send(`window.panelPatchOf = function (GL, THREE) {\n${PATCH}\nreturn panelPatch;\n};`, 'text/javascript');
    if (u === '/kit-old.js') return send(OLD.replace('function makeKit(', 'function makeKitOld(').replace(/\nif \(typeof module[^\n]*\n?$/, '\n'), 'text/javascript');
    if ([F128, F187, COMPAT_FILE, 'tools/engine/kit.js'].includes(u.slice(1))) return send(fs.readFileSync(path.join(ROOT, u.slice(1))), 'text/javascript');
    res.writeHead(404); res.end();
  });
  await new Promise(r => srv.listen(0, '127.0.0.1', r));
  const br = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const G = {};
  try {
    for (const k of Object.keys(PAGES)) {
      const p = await br.newPage({ viewport: { width: 320, height: 200 } }), errs = [];
      p.on('pageerror', e => errs.push(e.message));
      p.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') errs.push(m.type() + ': ' + m.text()); });
      await p.goto(`http://127.0.0.1:${srv.address().port}/${k}.html`);
      await p.waitForFunction(() => window.LAB, null, { timeout: 30000 });
      const o = G[k] = { info: await p.evaluate(() => LAB.info()) };
      for (const f of ['probes', 'scene', 'empty', 'keys', 'bound', 'sort', 'opaque', 'lights', 'standard', 'cull', 'copy', 'upload', 'unpack']) o[f] = await p.evaluate(f2 => { try { return LAB[f2](); } catch (e) { return { error: e.message }; } }, f);   // (r187 alone: K.upload's updateRange is not there)
      if (k === 'raw') o.xrLayer = await p.evaluate(() => LAB.xr(true));   // (first: the next takes the layer off)
      o.xr = await p.evaluate(() => LAB.xr(false));
      if (k === 'c187') o.eyes = await p.evaluate(() => LAB.eyes());
      o.errs = errs.filter(e => !/GPU stall due to ReadPixels|WebGL context was lost|THREE\.WebGLRenderer: Context Lost/.test(e));
      await p.close();
    }
  } finally { await br.close(); srv.close(); }
  const { r128, a128, raw, c187 } = G;
  console.log('-- probes of r187 in a page');
  ok(raw.info.layerIn && c187.info.kept && !c187.info.layerIn, 'the projection layer: offered by the stand-in binding; compat keeps it in COMPAT.projectionLayer and takes it off the prototype');
  ok(raw.xrLayer.setSession && /projection layer/.test(raw.xrLayer.setSession), 'probe: r187 alone starts a session on a projection layer when the binding offers one', raw.xrLayer);
  ok(raw.probes.getBindingOwn && c187.probes.getBindingOwn, 'probe: renderer.xr.getBinding is an instance property');
  ok(raw.xr.threw && /depth asked/.test(raw.xr.threw), 'probe: r187 alone asks the binding for depth in its frame (depth-sensing, gpu-optimized)', raw.xr);
  ok(raw.probes.pixelStorei && c187.probes.pixelStorei, 'probe: renderer.state.pixelStorei');
  ok(raw.probes.copyLen === 2, 'probe: copyTextureToTexture takes two arguments before its defaults', raw.probes.copyLen);
  ok(raw.probes.reset === true, 'probe: resetState sets the target to null');
  ok(raw.probes.frameStep === 2 && c187.probes.frameStep === 2, 'probe: info.render.frame counts each render', [raw.probes.frameStep, c187.probes.frameStep]);
  ok(raw.probes.compileSet === true && raw.probes.compileLinks === 0, 'probe: r187 alone compiles into a Set of materials and links nothing until first use', raw.probes);
  ok(raw.probes.doubleCalls === 2, 'probe: r187 alone draws a double-sided see-through material twice', raw.probes.doubleCalls);
  const SEP = `s,${raw.probes.SRC_ALPHA},${raw.probes.ONE},${raw.probes.ONE},${raw.probes.ONE}`, FUNC = `f,${raw.probes.SRC_ALPHA},${raw.probes.ONE}`;
  ok(raw.probes.blend.includes(SEP) && !raw.probes.blend.includes(FUNC), 'probe: r187 alone sends additive blending as blendFuncSeparate(SRC_ALPHA, ONE, ONE, ONE)', raw.probes.blend);
  ok(raw.probes.rgba[3] !== r128.probes.rgba[3], 'probe: so its alpha differs from r128\'s over a clear of alpha 0', [raw.probes.rgba, r128.probes.rgba]);
  ok(!same(raw.sort, r128.sort), 'probe: r187 alone puts merged geometries at one origin in another see-through order', raw.sort);
  ok(!same(raw.opaque, r128.opaque), 'probe: r187 alone puts them in another opaque order too', raw.opaque);
  ok(!same(raw.lights.decay2, r128.lights.decay2) && !same(raw.lights.decayLeft, r128.lights.decayLeft), 'probe: r187 alone gives a point light with a distance another falloff', [raw.lights, r128.lights]);
  ok(raw.cull.made === true && same(raw.cull.culled, [0, 1]), 'probe: r187 alone culls the moved InstancedMesh, by its instances', raw.cull);
  ok(raw.scene.calls !== r128.scene.calls, 'probe: r187 alone draws the small scene with other draws (the double-sided pass)', [raw.scene, r128.scene]);
  ok(raw.empty.calls > r128.empty.calls, 'probe: r187 alone makes a draw of no vertices for an object with nothing to draw', [raw.empty, r128.empty]);

  console.log('-- both copies with compat in a page');
  ok(!r128.errs.length && !a128.errs.length && !c187.errs.length, 'no page error or console error or warning on r128, r128 with compat, r187 with compat', [r128.errs, a128.errs, c187.errs].map(e => e.slice(0, 2)));
  ok(c187.probes.blend.includes(SEP) && c187.probes.blend.includes(FUNC) && a128.probes.blend.includes(FUNC) && !a128.probes.blend.includes(SEP), 'additive: r187 with compat turns (SRC_ALPHA, ONE, ONE, ONE) into r128\'s blendFunc(SRC_ALPHA, ONE)', [c187.probes.blend, a128.probes.blend]);
  ok(same(c187.probes.rgba, a128.probes.rgba) && same(a128.probes.rgba, r128.probes.rgba) && c187.probes.err === 0 && a128.probes.err === 0, `the additive quad over a clear of alpha 0 reads back the same RGBA on both (${a128.probes.rgba})`, [c187.probes.rgba, a128.probes.rgba, r128.probes.rgba]);
  ok(c187.probes.compileSet && c187.probes.compileLinks > 0 && a128.probes.compileLinks > 0, 'r187 with compat links its programs at compile, as r128', [c187.probes.compileLinks, a128.probes.compileLinks]);
  ok(c187.probes.doubleCalls === 1 && a128.probes.doubleCalls === 1, 'a double-sided see-through material draws once on both', [c187.probes.doubleCalls, a128.probes.doubleCalls]);
  ok(c187.scene.calls === a128.scene.calls && c187.scene.tris === a128.scene.tris && same(a128.scene, r128.scene) && a128.scene.err === 0 && c187.scene.err === 0, `a small scene: the same draws (${a128.scene.calls}) and triangles (${a128.scene.tris}) on both, no GL error`, [c187.scene, a128.scene, r128.scene]);
  // (r187 alone keys a program by whether its material is see-through, #define OPAQUE: the opaque and the additive basic
  // materials share one on r128; compat's alphaToCoverage keeps them on one, step 9b; nothing else in this scene)
  ok(c187.scene.programs === a128.scene.programs && raw.scene.programs === a128.scene.programs + 1, `programs counted: r128 ${a128.scene.programs}, r187 with compat ${c187.scene.programs} (the same: one program whether see-through or not), r187 alone ${raw.scene.programs} (one more)`, [c187.scene.programs, a128.scene.programs, raw.scene.programs]);
  {
    const K = [c187.keys, a128.keys, r128.keys, raw.keys];
    ok(K.every(k => k && k.err === 0) && c187.keys.compiled === 2 && a128.keys.compiled === 1 && r128.keys.compiled === 1 && raw.keys.compiled === 1 && c187.keys.left === '' && c187.keys.drawn === 0 && a128.keys.drawn === 0 && raw.keys.drawn === 1,
      `a material compiled on a placeholder geometry (no position yet), then drawn on its model: no program at the draw on r128 and on r187 with compat (which compiled both, as it is and as its model: ${c187.keys.compiled}; stand-ins only while compile runs: '${c187.keys.left}' left), r187 alone links one at the draw (${raw.keys.drawn})`, K.map(k => k && [k.compiled, k.drawn, k.left]));
    ok(c187.keys.fade === 0 && a128.keys.fade === 0 && raw.keys.fade === 1 && same(c187.keys.a2c, [0, true, 0, 1, false, true, false]) && same(raw.keys.a2c.slice(1, 6), [true, false, 1, false, true]),
      `a see-through material turned opaque at a fade's end: no new program on r128 and on r187 with compat, one on r187 alone; alphaToCoverage unset reads 0 (falsy, not false), set true reads true, a clone keeps it, 1 stays 1, toJSON writes false, Object.keys lists it as r187's and nothing more (${JSON.stringify(c187.keys.a2c)})`, K.map(k => k && [k.fade, k.a2c]));
    const KK = ['points', 'line', 'inst', 'shared', 'empty'];
    ok(KK.every(q => c187.keys.kinds[q].drawn === 0 && a128.keys.kinds[q].drawn === 0 && c187.keys.kinds[q].left === (q === 'shared' ? '' : '') && c187.keys.kinds[q].bufs === 0) && KK.some(q => raw.keys.kinds[q].drawn > 0),
      `placeholders of every kind (points, a line, an instanced mesh, a geometry a line and a mesh share, one drawn still empty): no program at the draw on r128 and on r187 with compat, nothing left on them, no buffer made at compile (r187 alone: ${KK.map(q => q + ' ' + raw.keys.kinds[q].drawn).join(', ')})`, [c187.keys.kinds, a128.keys.kinds, raw.keys.kinds]);
    ok(c187.keys.kept === true && a128.keys.kept === true && c187.keys.threw === 'boom' && a128.keys.threw === 'boom' && c187.keys.afterThrow === '' && typeof c187.keys.again === 'number',
      `an attribute set while compile runs stays the geometry's own, and a compile that throws leaves the placeholder as it was ('${c187.keys.afterThrow}'), a later one works`, K.map(k => k && [k.kept, k.threw, k.afterThrow, k.again]));
  }
  ok(c187.empty.calls === a128.empty.calls && same(a128.empty, r128.empty) && c187.empty.programs >= a128.empty.programs && c187.empty.err === 0, `objects with nothing to draw: no draw on both (${a128.empty.calls}), their programs still made (${a128.empty.programs}; r187 ${c187.empty.programs})`, [c187.empty, a128.empty]);
  ok(c187.bound.mid >= 60 && c187.bound.mid === c187.bound.all && same(c187.bound, a128.bound) && same(a128.bound, r128.bound) && c187.bound.err === 0, `an object with an empty range: its buffers bound as r128 bound them (an onAfterRender draws its own ten points on them: ${a128.bound.mid} red pixels in the middle rows on r128, ${c187.bound.mid} on r187 with compat), no draw counted for it (${a128.bound.calls} draws on both)`, [c187.bound, a128.bound, r128.bound]);
  ok(same(c187.sort, a128.sort) && same(a128.sort, r128.sort), 'the see-through order of merged geometries at one origin, from three views, is r128\'s on both', [c187.sort, a128.sort]);
  ok(same(c187.opaque, a128.opaque) && same(a128.opaque, r128.opaque), `the opaque order of merged geometries at one origin (one instanced), another material and a later render order, from three views, is r128's on both (${a128.opaque[0]})`, [c187.opaque, a128.opaque]);
  const near = (p, q) => p.every((x, i) => Math.abs(x - q[i]) <= 1);
  ok(['decay2', 'decayLeft', 'none', 'spot'].every(k => near(c187.lights[k], a128.lights[k])) && same(a128.lights, r128.lights) && c187.lights.err === 0 && a128.lights.decay2[0] < a128.lights.decayLeft[0],
    `point and spot lights (times COMPAT.LIGHT): r128's falloff and default decay on both, within one level (r128 ${['decay2', 'decayLeft', 'none', 'spot'].map(k => a128.lights[k][0]).join(', ')})`, [c187.lights, a128.lights]);
  {
    // (the largest difference of a channel over every pixel, and the brightness of B over A, a picture each)
    const cmp = (P, Q) => P.px.map((p, i) => { let mx = 0, sp = 0, sq = 0; p.forEach((x, j) => { const y = Q.px[i][j]; mx = Math.max(mx, Math.abs(x - y)); sp += x; sq += y; }); return [mx, +(sq / Math.max(1, sp)).toFixed(3)]; });
    const ca = cmp(a128.standard, c187.standard);
    ok(ca.every(x => x[0] <= 2) && c187.standard.err === 0 && same(a128.standard, r128.standard), `a sphere of MeshStandardMaterial under each light kind, glossy and rough, dielectric and metal, with and without a map: r128's picture on both, within two levels a pixel (largest differences ${ca.map(x => x[0]).join(' ')})`, ca);
  }
  ok(same(c187.cull, a128.cull) && same(a128.cull, { made: false, asMade: [1, 1], culled: [1, 0] }), 'the moved InstancedMesh: never culled as made; with frustumCulled set, culled by its geometry (drawn seen at its origin, not at its instances), on both', [c187.cull, a128.cull]);
  const cp = c187.copy, ca = a128.copy, cr = r128.copy;
  ok(ca.old0.calls.length === 1 && same(cp.new0, ca.new0) && same(ca.new0, ca.old0) && same(ca.old0, cr.old0) && cp.old0 === undefined, `copyTextureToTexture: r187's order gives on both the upload r128's own order gives on r128 (${ca.old0.calls})`, { c187: cp.new0, a128: [ca.old0, ca.new0], r128: cr.old0 });
  ok(same(ca.oldNoLevel, cr.oldNoLevel) && same(cp.newNoPos.calls, ca.newNoPos.calls) && !ca.newNoPos.e && !cp.newNoPos.e, 'copyTextureToTexture with its position left out: the same on both (and r128\'s order with its level left out, as on r128 alone)', [ca.oldNoLevel, cr.oldNoLevel, cp.newNoPos, ca.newNoPos]);
  ok(same(cp.new1.calls, ca.new1.calls) && same(ca.new1.calls, ca.old1.calls) && /^\d+,1,2,1,/.test(ca.new1.calls[0] || ''), 'copyTextureToTexture to level 1: the level goes to the destination on both (NETD\'s levels)', [cp.new1, ca.old1, ca.new1]);
  ok(ca.region.e && /copyTextureToTexture/.test(ca.region.e) && ca.srcLevel.e && !ca.region.calls.length, 'r128 with compat: a source region or level, which r128 has no form for, throws with the call named', [ca.region, ca.srcLevel]);
  ok(same(a128.upload, r128.upload) && a128.upload.err === 0 && a128.upload.card.every(Boolean), `K.upload over seven frames on r128: the same bufferSubData calls as the kit before step 3 (${a128.upload.calls.filter(Boolean).length} frames send), the card's copy right after each`, [a128.upload, r128.upload]);
  ok(c187.upload.err === 0 && c187.upload.card.every(Boolean) && c187.upload.floats.every((f, i) => f <= a128.upload.floats[i]), `K.upload over seven frames on r187: the card's copy right after each, in no more floats than r128 sends (${c187.upload.floats.join(' ')} against ${a128.upload.floats.join(' ')})`, [c187.upload, a128.upload]);
  {
    const u = c187.unpack, v = a128.unpack;
    ok(u.patched === 1 && u.whole === u.NONE && u.reset === u.DEF && u.conv === u.NONE && u.flip && u.pre && u.align === 4 && u.err === 0, 'panelPatch on r187: a band sent after resetState with the pixel store three.js sent the card with (no colour-space conversion, as r187 sets for our pictures; its flip and alpha; rows of 4), no GL error', u);
    ok(v.patched === 1 && v.whole === v.NONE && v.conv === v.reset && v.flip && v.pre && v.align === 4 && v.err === 0, 'panelPatch on r128: its flip, alpha and rows as before, the conversion left alone (r128 sets none at every upload of its own), no GL error', v);
  }
  ok(c187.xr.threw === null && a128.xr.threw === null && r128.xr.threw === null && c187.xr.presenting && a128.xr.presenting, 'a stand-in XR session with depth sensing and camera access runs a frame without throwing on both (r187: no binding asked)', [c187.xr, a128.xr]);
  {
    const E = c187.eyes || {}, d = (P, Q) => P && Q ? P.px.reduce((n, x, i) => n + (x !== Q.px[i]), 0) : -1, x0 = '0', x1 = '80';
    const perObject = E.object && E.object.log === `b${x0} a${x0} b${x1} a${x1} B${x0} A${x0} B${x1} A${x1}`, perEye = E.eye && E.eye.log === `b${x0} a${x0} B${x0} A${x0} b${x1} a${x1} B${x1} A${x1}`;
    ok(!E.threw && !E.setSession && E.err === 0 && E.eye && E.object && E.object.armed === 1 && E.eye.armed === 0 && E.eye.onFb === 2 && E.object.onFb === 2 && E.eye2.onFb === 2 && d(E.eye, E.object) === 0 && d(E.eye, E.eye2) === 0 && E.eye.calls === E.object.calls && E.ownAfter,
      `the eyes' order 'object' (r128's: each object for both eyes): a lit scene in a stand-in session with its eyes turned apart draws the same pixels in both eyes as r187's own order (${E.eye ? E.eye.px.length / 4 : 0} pixels, ${E.eye ? E.eye.calls : '?'} draws), its hooks' own onAfterRender kept`, Object.assign({}, E, { eye: E.eye && Object.assign({}, E.eye, { px: undefined }), object: E.object && Object.assign({}, E.object, { px: undefined }), eye2: undefined, diff: d(E.eye, E.object) }));
    ok(perObject && perEye, `the eyes' order: the hooks see each eye's camera, per object for both eyes ('${E.object && E.object.log}') against r187's eye at a time ('${E.eye && E.eye.log}'), each called once an eye`, [E.object && E.object.log, E.eye && E.eye.log]);
    // (the second eye's camera's layers 5, 1 and 2's; after its own target is set a hook reads that target's viewport)
    const seen = `b${x0}:L5:v${x0} b${x1}:R5:v${x1} m${x0}:L5:v${x0} m${x1}:R5:v${x1} n${x0}:L5:v0 n${x1}:R5:v0`;
    ok(E.object && E.eye && E.eye.seen === seen && E.object.seen === E.eye.seen,
      `the eyes' order 'object': a hook's camera is still the XR camera's second (layers and all) in that eye, getCurrentViewport the eye's, and an object drawn elsewhere by its own hooks (a render target set and put back) is drawn for both eyes ('${E.object && E.object.seen}')`, [E.eye && E.eye.seen, E.object && E.object.seen]);
    ok(E.miss && E.miss.armed === 0 && E.miss.misses === 1 && E.miss.override === 1, `the eyes' order 'object': a frame kept in r187's order counts in COMPAT.eyeMisses, by its reason in COMPAT.eyeWhy (an override material)`, E.miss);
    ok(E.object && E.eye && E.object.gl.useProgram < E.eye.gl.useProgram && E.object.gl.bindVertexArray < E.eye.gl.bindVertexArray, `the eyes' order 'object' binds programs and buffers fewer times (useProgram ${E.eye && E.eye.gl.useProgram} -> ${E.object && E.object.gl.useProgram}, bindVertexArray ${E.eye && E.eye.gl.bindVertexArray} -> ${E.object && E.object.gl.bindVertexArray})`, E.object && [E.eye.gl, E.object.gl]);
  }
  ok(a128.xr.camP5 === a128.xr.camP5at && c187.xr.camP5 === c187.xr.camP5at && c187.xr.fov === a128.xr.fov && c187.xr.zoom === 1.5 && a128.xr.zoom === 1.5 && c187.xr.camP5at !== 1,
    `in a headset frame the camera a story draws with keeps its own projection, fov and zoom on r128 and on r187 with compat (${c187.xr.camP5at}, fov ${c187.xr.fov}, zoom ${c187.xr.zoom}, not the stand-in eyes' 1, 90 and 1; r187 alone's frame stops at its depth, above: the source probes say what it does)`, [a128.xr, c187.xr].map(x => [x.camP5at, x.camP5, x.fov, x.zoom]));
  ok(same(c187.xr.endLens, a128.xr.endLens) && same(a128.xr.endLens, [40, 1.5, a128.xr.lensP5]),
    `a lens a story sets in the session stays after its end on r128 and on r187 with compat (${JSON.stringify(c187.xr.endLens)}; r187 alone puts the first frame's fov back with updateProjectionMatrix: the source probe)`, [a128.xr.endLens, c187.xr.endLens]);
  ok(same(c187.xr.fovSets, [0.75]) && raw.xr.fovSets[0] === 0.25 && same(a128.xr.fovSets, []) && same(r128.xr.fovSets, []),
    `the layer's fixed foveation is the page's at a session's start: r187 with compat sets none of its own there (r187 alone sets the value of a call before the session, ${JSON.stringify(raw.xr.fovSets)}; r128 has no setFoveation), and a call in the session writes the layer`, { c187: c187.xr.fovSets, raw: raw.xr.fovSets, a128: a128.xr.fovSets });
  ok(c187.xr.calls === a128.xr.calls && c187.xr.calls > 0 && c187.xr.err === 0 && a128.xr.err === 0 && c187.xr.after === false && a128.xr.after === false, `the XR frame draws the same (${a128.xr.calls} draws) with no GL error, and the session ends`, [c187.xr, a128.xr]);
  console.log('-- r128 with compat against r128 alone');
  const pick = o => ({ probes: Object.assign({}, o.probes, { blend: undefined, copyLen: undefined }), scene: o.scene, empty: o.empty, sort: o.sort, opaque: o.opaque, lights: o.lights, standard: o.standard, cull: o.cull, copy: { old0: o.copy.old0, old1: o.copy.old1 }, upload: o.upload, xr: o.xr });
  ok(same(pick(a128), pick(r128)), 'r128 with compat gives r128\'s own results throughout (the identity)', [pick(a128), pick(r128)]);
}
