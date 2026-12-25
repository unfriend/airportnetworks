// The light and the materials of The living ovary (FX; src/README.md, "The look"): the film layer's (fxLight; tools/engine/SPEC.md, "The film layer", says what each maker takes) and what is
// this story's own: the light of a place round you (sets/place.js), a set that goes by thinning out, the warm light between two scenes, its two pictures made in a Worker (AWAY), and at the
// end each material's text made whole (FX.plain). A helpers file, not a set.
const FX = (() => {
  const v1 = x => ({ value: x }), v3 = (x, y, z) => ({ value: new THREE.Vector3(x, y, z) }), v4 = (x, y, z, w) => ({ value: new THREE.Vector4(x, y, z, w) }), { back } = FXK;
  // the studio's picture and the grain are worked out away from the frames, and with the first the light all round, as a plain surface takes it
  AWAY.add('studio', function* (room, picture, round) { return { levels: yield* picture(room), sh: round(room) }; }, FXK.room, FXK.picture, FXK.round);
  AWAY.add('grain', FXK.grain);
  // the warm light a scene goes out in and the next comes out of: a lamp's in the dark, or for a set with light: 1 all round you
  const GLOW = [[...back('#1a1114'), ...back('#0d0809'), ...back('#a07860'), 22], [...back('#6b4a3c'), ...back('#3a2522'), ...back('#d9ab84'), 4.2]];
  // a set that `goes`: its share of the light is on f.uA, its shape's on f.uLeave
  const light = fxLight({
    // uPlace, uPlaceK (sets/place.js): the light of the place round you in nine numbers a colour, which way it stands, how far it is what lies behind. uThree, uFour are always 3 and 4: a slope is
    // one long function at three places, and a loop whose end the driver cannot know holds it once: a shorter program to make, the same picture: on a Quest 3 the egg's ball took 100 ms so,
    // where its rounds one after the other would have been 250
    uniforms: { uThree: v1(3), uFour: v1(4), uPlace: { value: Array.from({ length: 9 }, () => new THREE.Vector3()) }, uPlaceK: v4(1, 0, 0, 0) },
    names: ', uLeave', places: ', uPlace[9]; uniform highp vec4 uPlaceK', head: 'uniform highp int uThree, uFour;\n',
    // what lies behind, that way: the place round you, softly; in a scene with walls of its own two colours and a pool of light
    back: `
vec3 fxPlace(vec3 d) { d = vec3(uPlaceK.x * d.x + uPlaceK.y * d.z, d.y, uPlaceK.x * d.z - uPlaceK.y * d.x); return max(uPlace[0] + uPlace[1] * d.y + uPlace[2] * d.z + uPlace[3] * d.x + uPlace[4] * (d.x * d.y) + uPlace[5] * (d.y * d.z) + uPlace[6] * (3.0 * d.z * d.z - 1.0) + uPlace[7] * (d.x * d.z) + uPlace[8] * (d.x * d.x - d.y * d.y), 0.0); }
vec3 fxBack(vec3 d) { vec3 c = mix(uLow, uTop, smoothstep(-0.55, 0.65, d.y)) + uPool * exp2((dot(d, uPoolD.xyz) - 1.0) * uPoolD.w); return mix(c, fxPlace(d), uPlaceK.z); }
`,
    // (FX_PLAIN: in the story what is the same for all corners of a draw comes worked out, once a draw and eye: onDraw)
    eye: `uniform highp vec3 uSeat;
#ifdef FX_PLAIN
uniform highp mat4 uDrawS, uShowS; uniform highp vec3 uEyeS, uSeatS; vec3 fxSeat() { return uSeatS; }
vec3 fxEye() { return uEyeS; }
#else
vec3 fxSeat() { return (uSI * vec4(uSeat, 1.0)).xyz; }
vec3 fxEye() { return (uSI * vec4(cameraPosition, 1.0)).xyz; }
#endif
`,
    clip: `#ifdef FX_PLAIN
vec4 fxClip(vec3 P) { return uShowS * vec4(P, 1.0); }
#else
${FXK.CLIP}#endif
`,
    // the backdrop is worked out in the pixel, not at the corners, since a page's or a cut's corners lie far apart; a colour is finished once, for the room and without; a set's body stands in
    // brackets of its own (its names are its own); and everything see-through is drawn before the backdrop
    pixel: true, ask: o => (o.body ? Object.assign({}, o, { body: `{ ${o.body} }` }) : o), order: { beads: 45, threads: 46, glow: 48 },
    out: { solid: '{ bool ar = uAR > 0.5; gl_FragColor = vec4(fxFin(ar ? c : mix(vBk, c, vOn)), 1.0) * (ar ? vOn : 1.0); }', bead: c => `{ bool ar = uAR > 0.5; gl_FragColor = vec4(fxFin(ar ? ${c} : mix(vBk, ${c}, vOn)), a * (ar ? vOn : 1.0)); }` },
    // uA: how much of it is on show. A set that `goes` (the ovary's, the page's) does so in two ways at once, and comes the same way backwards: all that is on it melts into the tone of what lies
    // behind (uA, down to .25 of it), and from .62 its shape itself thins out to nothing (uLeave), the place's own picture coming through. In your own room it melts into the room, and that is all
    set(set, f) {
      f.goes = false; const away = () => f.goes && light.u.uAR.value < .5;
      return { uA: { get value() { const a = set.uA.value; return away() ? Math.max(0, (a - .25) / .75) : a; } }, uLeave: { of: f, get value() { return away() ? Math.min(1, set.uA.value / .62) : 1; } } };
    },
    // between: 1 where one scene may follow another: the backdrop then wells up warm as the picture empties, so what fades goes into light, never into black; 0 at the story's first moment.
    // uJoin: 1 while two sets hand over or one comes out of the light: the lens then draws no shade round things that are hardly there
    tone(W, sets, a1, a2, first, sum, between = 1) {
      light.u.uJoin.value = Math.min(1, Math.max(a2 / .3, (1 - a1) / .3, first && first.join || 0));
      let g = Math.min(1, Math.max(0, 1 - a1 / .75)); g = g * g * (3 - 2 * g) * between; let l = 0; for (const k in sets) if (sets[k].group.visible && sets[k].light) l += sets[k].uA.value * sets[k].light; l /= sum;
      if (g > 0) for (let i = 0; i < 10; i++) W[i] += (GLOW[0][i] + (GLOW[1][i] - GLOW[0][i]) * l - W[i]) * g;
    },
    // (ms: how long it may work here where there is no Worker, about 8; true when both pictures are made)
    prep(u, ms) {
      if (!u.uEnv.value) { const L = AWAY.take('studio', ms); if (!L) return false; u.uEnv.value = FXK.studioMap(L.levels); [u.uShR, u.uShG, u.uShB].forEach((v, k) => v.value.set(...L.sh[k])); }
      const g = AWAY.take('grain', ms); if (!g) return false; u.uGrain.value = FXK.grainMap(g); return true;
    },
    each: s => s.traverse(o => { for (const m of [].concat(o.material || [], Array.isArray(o.userData.alt) ? o.userData.alt : [])) plain(m, o); }),   // (as in the story)
  }), { u } = light;
  // ================================================ the text a card is given ==
  // Once a set is built (sets/calm.js, loadSet) its materials' texts are made whole here: three.js puts nothing before them (RawShaderMaterial), so its own names, its precision and GLSL 3's
  // words for the old ones stand in PLAIN_V, PLAIN_F, and a program is its text alone: two materials that differ by a side or by how they blend share one. src/shaders.mjs has worked out what
  // each text comes to without what its main never uses (data/shaders.bin: list, the texts; of, a whole text's number -> its place in the list): materials whose texts come to the same share one
  // program too, and the load can ask for them all before a set is built. Several texts of one kind stand together in one (src/merge.mjs): uPick says which of them a material is, uN has the
  // numbers in which they differ, `as` its uniforms' names in there, `none` the pictures some of them have (an empty one stands in: two kinds of sampler on one unit would refuse to draw). A text the file does not know stays whole and is asked for on the spot: no fault, only slower.
  const PRECISE = ['float', 'int', 'sampler2D', 'sampler2DArray', 'samplerCube', 'sampler3D'].map(t => `precision highp ${t};\n`).join('');
  const PLAIN_V = PRECISE + '#define FX_PLAIN 1\n#define attribute in\n#define varying out\n#define texture2D texture\n#define textureCube texture\nuniform mat4 modelMatrix, viewMatrix, projectionMatrix;\nuniform vec3 cameraPosition;\nattribute vec3 position;\nattribute vec3 normal;\n';
  const PLAIN_F = PRECISE + '#define varying in\n#define texture2D texture\n#define textureCube texture\n#define gl_FragColor fxOut\nuniform mat4 viewMatrix;\nuniform vec3 cameraPosition;\nout highp vec4 fxOut;\n';
  const LEAN = new Map(), given = M => { for (const k in M.of) { const [p, pick, as, n] = M.of[k]; LEAN.set(k, { t: M.list[p], none: M.none[p], pick, as, n }); } };
  const sum = s => { let a = 0xdeadbeef, b = 0x41c6ce57; for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); } a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909); b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909); return (4294967296 * (2097151 & b) + (a >>> 0)).toString(36); };
  // uDrawS: from the mesh's own frame into its set's (uSI * modelMatrix), uShowS: from there onto the picture, uEyeS and uSeatS: this eye and your seat in the set's frame
  const DU = { uDrawS: v1(new THREE.Matrix4()), uShowS: v1(new THREE.Matrix4()), uEyeS: v3(0, 0, 0), uSeatS: v3(0, 0, 0) }, drawn = { cam: null, m: null };
  function onDraw(m, cam, o) {
    const U = m.uniforms, I = U.uSI.value; DU.uDrawS.value.multiplyMatrices(I, o.matrixWorld);
    DU.uShowS.value.multiplyMatrices(cam.matrixWorldInverse, U.uS.value).premultiply(cam.projectionMatrix); DU.uEyeS.value.setFromMatrixPosition(cam.matrixWorld).applyMatrix4(I); DU.uSeatS.value.copy(u.uSeat.value).applyMatrix4(I);
    // (three.js sends a material's numbers once for all the meshes that follow each other with it: these are each mesh's own)
    if (drawn.cam === cam && drawn.m === m) m.uniformsNeedUpdate = true; drawn.cam = cam; drawn.m = m;
  }
  const hook = function (r, scene, cam, geo, o) { onDraw(this, cam, o); }, old = typeof THREE !== 'undefined' && THREE.COMPAT && THREE.COMPAT.rev < 150;
  const drawnV = t => t.split('uSI * modelMatrix').join('uDrawS');
  // (what it was stays to be read in userData.was, for the tools: { name, v, f, defines, key }, and `was` gives it as a material again; its name would stand in the program's text)
  const was = m => (m.userData.was ? { isShaderMaterial: true, name: m.userData.was.name, defines: m.userData.was.defines, vertexShader: m.userData.was.v, fragmentShader: m.userData.was.f, uniforms: m.uniforms, extensions: m.extensions, glslVersion: null } : m);
  // a solid thing of a set that goes: under .62 it is laid over what is there by that share (a number of the blending: its program stays), after the place behind it. It hides what is behind it
  // in its own set until half of it is gone: all of the set is nearly one tone by then
  // (goes 2: laid over what is there in your own room too, by its own share, where another set may stand behind it; else it takes the place of what is there)
  function thins(m, f) {
    const ar = () => u.uAR.value > .5, out = () => (ar() ? f.goes > 1 && f.uA.value < .999 : f.uLeave.value < 1), d = m.depthWrite, get = (k, g) => Object.defineProperty(m, k, { configurable: true, enumerable: true, get: g, set() {} });
    m.blendEquation = THREE.AddEquation; m.blendColor = new THREE.Color(0, 0, 0);
    for (const k of ['blendSrc', 'blendSrcAlpha']) get(k, () => (ar() ? THREE.OneFactor : THREE.ConstantAlphaFactor)); for (const k of ['blendDst', 'blendDstAlpha']) get(k, () => (ar() ? THREE.OneMinusSrcAlphaFactor : THREE.OneMinusConstantAlphaFactor));
    get('blending', () => (out() ? THREE.CustomBlending : THREE.NoBlending)); get('transparent', out); get('depthWrite', () => d && f.uLeave.value > .5); get('blendAlpha', () => f.uLeave.value);
  }
  function plain(m, o) {
    if (old && o && m.isShaderMaterial && m.uniforms.uSI && !(o.userData.drawn)) { const was = o.onBeforeRender; o.userData.drawn = 1; o.onBeforeRender = function (r, scene, cam, geo, x) { was.apply(this, arguments); if (x.uniforms && x.uniforms.uDrawS) onDraw(x, cam, o); }; }   // (three.js r128 asks the mesh alone, not its material)
    if (!m.isShaderMaterial || m.userData.was || m.isRawShaderMaterial) return; if (m.uniforms.uSI) { Object.assign(m.uniforms, DU); if (!old) m.onBeforeRender = hook; }
    { const q = m.uniforms.uLeave && m.uniforms.uLeave.of; if (q && q.goes && m.blending === THREE.NoBlending && !m.transparent && !m.userData.laid && THREE.ConstantAlphaFactor) thins(m, q); }
    const d = Object.keys(m.defines || {}).map(k => `#define ${k} ${m.defines[k]}\n`).join('');
    const v = PLAIN_V + d + drawnV(m.vertexShader), f = PLAIN_F + d + m.fragmentShader, key = sum(v + f), L = LEAN.get(key);
    m.userData.was = { name: m.name, v: m.vertexShader, f: m.fragmentShader, defines: m.defines, key };
    m.isRawShaderMaterial = true; m.type = 'RawShaderMaterial'; m.glslVersion = THREE.GLSL3; m.defines = {}; m.name = ''; m.vertexShader = L ? L.t[0] : v; m.fragmentShader = L ? L.t[1] : f;
    // (a list of its own, the values in it still everyone's: two materials may stand on one list, the room's wall and its first pass)
    if (L && L.as) { const U = m.uniforms = Object.assign({}, m.uniforms); U.uPick = v1(L.pick); if (L.n.length) U.uN = v1(L.n); for (const k in L.as) U[k] = U[L.as[k]]; for (const k of L.none) if (!U[k]) U[k] = v1(null); }
  }
  // (for a set's own shader: FX.code.shared for both halves, FX.code.vshared for the vertex half, FX.own(set, more) its uniforms with the studio's)
  return Object.assign(light, { plain, given, was, whole: m => [PLAIN_V, PLAIN_F].map((h, i) => h + Object.keys(m.userData.was.defines || {}).map(k => `#define ${k} ${m.userData.was.defines[k]}\n`).join('') + (i ? m.userData.was.f : drawnV(m.userData.was.v))) });
})();
if (typeof module !== 'undefined') module.exports = { FX };
