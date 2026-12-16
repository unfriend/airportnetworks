// three-compat.js (three.js stage 1, plan row TJ; tools/three/README.md): loaded right after three.js, either copy, on a
// page or in a Node vm (or through require, a function given THREE). It sets THREE.COMPAT and acts by revision:
// - r128 (three.min.js) learns r187's names, so our code is written in r187's names only; r128's own keep working.
// - r187 (three-r187.min.js) keeps today's look and the session seam, and repairs the r128 names our code still uses,
//   each repair listed in COMPAT.repairs with the step that ends it (node tools/three/test-compat.mjs --repairs).
// COMPAT.LIGHT: what a page multiplies the intensities of its own lights by (1 on r128, pi on r187: r187's lights are
// physical). COMPAT.ownDepth: true lets r187 start its own depth sensing (off: we sense depth ourselves, occlusion.js).
// COMPAT.eyeOrder (r187, read each headset frame): 'eye', r187's own order of the eyes, or 'object', r128's (each object
// drawn for both eyes); eyeFrames and eyeMisses count the frames drawn in r128's order and those given back to r187's.
(function (root, apply) {
  // Node's require: the function, given THREE (tools/lib/three.mjs loadThree); a page or a vm context: the global THREE
  if (typeof module !== 'undefined' && module.exports) module.exports = apply;
  else if (root.THREE) apply(root.THREE);
})(typeof globalThis !== 'undefined' ? globalThis : this, function (T) {
  if (T.COMPAT) return T;   // (once, however often it is loaded: a tool's route and the page's own tag)
  const C = T.COMPAT = { rev: +T.REVISION, LIGHT: 1, repairs: [], ownDepth: false, r128Only: [], projectionLayer: null };
  if (C.rev < 150) r128(T, C); else r187(T, C);
  return T;

  // ---- r128 learns r187's names
  function r128(T, C) {
    C.LIGHT = 1;
    // update ranges over r128's one updateRange: an add after an upload (count -1 again) is exact, a second one takes the
    // envelope, as K.upload merges (tools/engine/kit.js upload)
    for (const K of [T.BufferAttribute, T.InterleavedBuffer]) {
      K.prototype.addUpdateRange = function (start, count) {
        const R = this.updateRange;
        if (R.count === -1) { R.offset = start; R.count = count; return; }
        const e = Math.max(R.offset + R.count, start + count);
        R.offset = Math.min(R.offset, start); R.count = e - R.offset;
      };
      K.prototype.clearUpdateRanges = function () { this.updateRange.count = -1; };
    }
    // colour spaces over r128's encodings ('srgb-linear' and '' are both LinearEncoding: which one was set is kept aside)
    T.SRGBColorSpace = 'srgb'; T.LinearSRGBColorSpace = 'srgb-linear'; T.NoColorSpace = '';
    const linear = new WeakSet();
    Object.defineProperty(T.Texture.prototype, 'colorSpace', { configurable: true,
      get() { return this.encoding === T.sRGBEncoding ? 'srgb' : linear.has(this) ? 'srgb-linear' : ''; },
      set(v) { this.encoding = v === 'srgb' ? T.sRGBEncoding : T.LinearEncoding; if (v === 'srgb-linear') linear.add(this); else linear.delete(this); } });
    const copy = T.Texture.prototype.copy;   // (a clone keeps which of the two linear ones it was)
    T.Texture.prototype.copy = function (s) { copy.call(this, s); if (linear.has(s)) linear.add(this); else linear.delete(this); return this; };
    T.DataArrayTexture = T.DataTexture2DArray;
    const R = T.WebGLRenderer;
    T.WebGLRenderer = class WebGLRenderer extends R {
      constructor(o) {
        super(o);
        // (r128 sets copyTextureToTexture in its constructor, so a prototype patch would miss it) r187's order, mapped to
        // r128's; r128's own (position, src, dst, level) passes as it is
        const copy = this.copyTextureToTexture;
        this.copyTextureToTexture = function (src, dst, srcRegion, dstPosition, srcLevel, dstLevel) {
          if (src && (src.isVector2 || src.isVector3)) return copy.apply(this, arguments);
          if (srcRegion == null && !srcLevel) return copy.call(this, dstPosition || new T.Vector2(), src, dst, dstLevel || 0);
          throw new Error('three-compat: copyTextureToTexture(src, dst, srcRegion, dstPosition, srcLevel, dstLevel) with a srcRegion or a srcLevel has no r128 form');
        };
      }
      get outputColorSpace() { return this.outputEncoding === T.sRGBEncoding ? 'srgb' : 'srgb-linear'; }
      set outputColorSpace(v) { this.outputEncoding = v === 'srgb' ? T.sRGBEncoding : T.LinearEncoding; }
    };
  }

  // ---- r187 keeps today's look and the session seam
  function r187(T, C) {
    C.LIGHT = Math.PI;
    C.eyeOrder = 'eye';   // (the renderer's eye order below: 'eye', r187's own, or 'object', r128's)
    const repair = (name, until) => C.repairs.push({ name, until });
    T.ColorManagement.enabled = false;
    // the classic XRWebGLLayer, as r128 made (WebXRManager's setSession takes a projection layer when the binding offers
    // one); kept here for whoever asks for it
    if (typeof XRWebGLBinding !== 'undefined' && 'createProjectionLayer' in XRWebGLBinding.prototype) {
      C.projectionLayer = XRWebGLBinding.prototype.createProjectionLayer;
      delete XRWebGLBinding.prototype.createProjectionLayer;
    }
    // one pass for a double-sided see-through material, as r128 (r187's constructor assigns false through this setter)
    Object.defineProperty(T.Material.prototype, 'forceSinglePass', { get() { return true; }, set() {}, configurable: true });
    // a fade never sticks opaque: no alpha forced to 1 for a material that is not transparent
    T.ShaderChunk.opaque_fragment = T.ShaderChunk.opaque_fragment.replace(/#ifdef OPAQUE[\s\S]*?#endif\s*/, '');
    // one program whether a material is see-through or not, as r128 (step 9b): r187 keys a program by its parameter
    // opaque (transparent false, normal blending, alphaToCoverage === false), so a fade's end or start linked a second
    // program in the middle of a story (endo 8 on a Quest 3, starter-protein, zoom 4). Unset, alphaToCoverage reads 0:
    // falsy wherever r187 asks (!!x, x === true), but not === false, so opaque is never set (no OPAQUE define, the same
    // key; OPAQUE's only other line, MeshNormalMaterial's forced alpha, was not r128's either); any other value reads as
    // set (true stays true, 1 stays 1, as r187's !! and === true read them). Each material's own field, listed by
    // Object.keys as r187's (the first set, in the constructor, puts it on the material; its value in a hidden field),
    // and toJSON writes false where it reads 0
    const A2C = { configurable: true, enumerable: true, get() { return this._a2c || 0; }, set(v) { this._a2c = v; } };
    Object.defineProperty(T.Material.prototype, 'alphaToCoverage', { configurable: true, get() { return 0; },
      set(v) { Object.defineProperty(this, '_a2c', { value: v, writable: true, configurable: true }); Object.defineProperty(this, 'alphaToCoverage', A2C); } });
    const toJSON = T.Material.prototype.toJSON;
    T.Material.prototype.toJSON = function () { const d = toJSON.apply(this, arguments); if (d && d.alphaToCoverage === 0) d.alphaToCoverage = false; return d; };
    // culling as r128: an InstancedMesh is never culled unless asked (r128's constructor set frustumCulled false; r187's
    // leaves it true), and then, as everything else, by the geometry's bounding sphere only, never the object's own (an
    // InstancedMesh's spans its instances: endo's synapses set the geometry's to cover them); FrustumArray asks this per eye
    const IM = T.InstancedMesh;
    T.InstancedMesh = class InstancedMesh extends IM { constructor(g, m, n) { super(g, m, n); this.frustumCulled = false; } };
    const sphere = new T.Sphere();
    T.Frustum.prototype.intersectsObject = function (object) {
      const geometry = object.geometry;
      if (geometry.boundingSphere === null) geometry.computeBoundingSphere();
      sphere.copy(geometry.boundingSphere).applyMatrix4(object.matrixWorld);
      return this.intersectsSphere(sphere);
    };
    // rotation as r128, to the last bit (ppicell's crowd packs on it)
    T.Vector3.prototype.applyQuaternion = function (q) {
      const x = this.x, y = this.y, z = this.z, qx = q.x, qy = q.y, qz = q.z, qw = q.w;
      const ix = qw * x + qy * z - qz * y, iy = qw * y + qz * x - qx * z, iz = qw * z + qx * y - qy * x, iw = -qx * x - qy * y - qz * z;
      this.x = ix * qw + iw * -qx + iy * -qz - iz * -qy;
      this.y = iy * qw + iw * -qy + iz * -qx - ix * -qz;
      this.z = iz * qw + iw * -qz + ix * -qy - iy * -qx;
      return this;
    };
    // point and spot lights as r128 drew them (its lights were not physical): no falloff without a distance, else
    // (1 - d / distance) to the decay's power, and decay 1 when none is given (r187: an inverse square, decay 2). Only the
    // studio's model loaders make one (a glTF's or an FBX's own lights); their intensity is times COMPAT.LIGHT as any light's
    T.ShaderChunk.lights_pars_begin = T.ShaderChunk.lights_pars_begin.replace(/float getDistanceAttenuation\(([^)]*)\) \{[\s\S]*?\n\}/,
      'float getDistanceAttenuation($1) {\n\tif ( cutoffDistance > 0.0 && decayExponent > 0.0 ) return pow( saturate( - lightDistance / cutoffDistance + 1.0 ), decayExponent );\n\treturn 1.0;\n}');
    // the standard (and physical) material as bright as r128's: r187 takes the specular share off the diffuse light, the
    // direct by (1 - F) of the half vector, the ambient and hemisphere light by the environment's single and multiple
    // scattering (about 4 % darker for a dielectric, more at the rim and at low roughness), and lifts a rough metal's direct
    // highlight by its multiple-scattering compensation (up to 12 % brighter); r128 did none of these. Its environment
    // light as r128's too: one lobe for the blended specular colour, r128's Fresnel and analytic DFG, the diffuse by
    // what that lobe leaves (PMREM's own maps still differ by revision). The roughness floor r128's 0.0525 (r187: 0.045)
    // (each line once in r187's chunk: test-compat's probe says when three.js moved it, and a line no longer there is
    // listed in COMPAT.swapMisses and said once on the console, so a page on a new copy is not darker without a word).
    // Sheen, clearcoat, transmission and anisotropy keep r187's own terms after the block (they compile and draw); the
    // scattering r187 worked out before it goes unused there, which the shader compiler drops
    C.swapMisses = [];
    const swap = (k, a, b) => { const s = T.ShaderChunk[k]; if (!s.includes(a)) C.swapMisses.push(k + ': ' + a); else T.ShaderChunk[k] = s.replace(a, () => b); };
    swap('lights_physical_pars_fragment', 'reflectedLight.directSpecular += irradiance * specularBRDF * material.multiScatteringCompensation;', 'reflectedLight.directSpecular += irradiance * specularBRDF;');
    swap('lights_physical_pars_fragment', 'reflectedLight.directDiffuse += irradiance * diffuseBRDF * ( 1.0 - F );', 'reflectedLight.directDiffuse += irradiance * diffuseBRDF;');
    swap('lights_physical_pars_fragment', 'vec3 diffuse = irradiance * BRDF_Lambert( material.diffuseContribution ) * ( 1.0 - singleScattering - multiScattering );', 'vec3 diffuse = irradiance * BRDF_Lambert( material.diffuseContribution );');
    swap('lights_physical_pars_fragment', 'vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;', [
      '#if !defined( USE_IRIDESCENCE ) && !defined( USE_DIFFUSE_ROUGHNESS )',
      '\t{ // (r128: BRDF_Specular_Multiscattering_Environment)',
      '\t\tfloat dotNV = saturate( dot( geometryNormal, geometryViewDir ) ), rough = material.roughness;',
      '\t\tvec3 F0 = material.specularColorBlended;',
      '\t\tvec3 Fr = ( max( vec3( 1.0 - rough ), F0 ) - F0 ) * exp2( ( - 5.55473 * dotNV - 6.98316 ) * dotNV ) + F0;',
      '\t\tvec4 r = rough * vec4( - 1, - 0.0275, - 0.572, 0.022 ) + vec4( 1, 0.0425, 1.04, - 0.04 );',
      '\t\tvec2 brdf = vec2( - 1.04, 1.04 ) * ( min( r.x * r.x, exp2( - 9.28 * dotNV ) ) * r.x + r.y ) + r.zw;',
      '\t\tvec3 FssEss = Fr * brdf.x + brdf.y;',
      '\t\tfloat Ems = 1.0 - ( brdf.x + brdf.y );',
      '\t\tvec3 Favg = F0 + ( 1.0 - F0 ) * 0.047619;',
      '\t\tsingleScattering = FssEss;',
      '\t\tmultiScattering = FssEss * Favg / ( 1.0 - Ems * Favg ) * Ems;',
      '\t\tdiffuse = material.diffuseContribution * ( 1.0 - ( singleScattering + multiScattering ) );',
      '\t}',
      '#endif',
      'vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;'].join('\n\t'));
    swap('lights_physical_fragment', 'material.roughness = max( roughnessFactor, 0.045 );', 'material.roughness = max( roughnessFactor, 0.0525 );');
    if (C.swapMisses.length) console.warn('three-compat: r187\'s standard material lines not found, so not made as bright as r128\'s:', C.swapMisses);
    const PL = T.PointLight, SL = T.SpotLight;
    T.PointLight = class PointLight extends PL { constructor(c, i, d, decay) { super(c, i, d, decay === undefined ? 1 : decay); } };
    T.SpotLight = class SpotLight extends SL { constructor(c, i, d, a, p, decay) { super(c, i, d, a, p, decay === undefined ? 1 : decay); } };
    if (!T.LuminanceFormat) {
      T.LuminanceFormat = T.RedFormat;
      C.r128Only.push({ name: 'THREE.LuminanceFormat', why: "the globe mask's WebGL1 branch (tools/engine/e2_scene.js), never reached: r187's capabilities.isWebGL2 is always true" });
    }

    // update ranges kept few, as r128 kept one: r187 keeps a list that only a send clears, and sends only what it draws, so
    // a buffer told of changes while it is not drawn (a hidden way of BALLD's, a level of MOLC's with no slot in use, a page
    // of LABELD's, a set on hold) gathers a range a call, every frame, and then sends them one by one when it is drawn. Past
    // 16 the list is folded into the one stretch that holds them all (what the array holds there now: no change lost, and
    // no more sent than r128's one range sends)
    for (const K of [T.BufferAttribute, T.InterleavedBuffer]) {
      const P = K.prototype, add = P.addUpdateRange;
      P.addUpdateRange = function (start, count) {
        add.call(this, start, count);
        const L = this.updateRanges;
        if (L.length <= 16) return;
        let lo = Infinity, hi = -Infinity;
        for (const x of L) { if (x.start < lo) lo = x.start; if (x.start + x.count > hi) hi = x.start + x.count; }
        L.length = 0; L.push({ start: lo, count: hi - lo });
      };
    }

    // -- temporary repairs of r128 names our code still used: none left. Step 3 ended three (DataTexture2DArray,
    // encodings_fragment, floatVertexTextures), step 4 put the stories in r187's names and step 5 the studio (colour spaces
    // for the encodings, the board's vMapUv for vUv and no mapTexelToLinear, r187's own add-ons for the r128 loaders that
    // asked for LoaderUtils.decodeText), so updateRange and copyTextureToTexture's r128 order went then too. A new one is
    // listed with repair(name, step that ends it) (node tools/three/test-compat.mjs --repairs)

    // -- the renderer
    const R = T.WebGLRenderer;
    const STUB = { getDepthInformation() { return null; }, getCameraImage() { return null; } };
    T.WebGLRenderer = class WebGLRenderer extends R {
      constructor(o) {
        super(o);
        const self = this, gl = this.getContext(), xr = this.xr;
        this.outputColorSpace = T.LinearSRGBColorSpace;   // (r128's LinearEncoding output; colour management is off above)
        // additive alpha as r128's blendFunc(SRC_ALPHA, ONE): r187 writes alpha with (ONE, ONE). Only that exact call;
        // three.js keeps its own blend state, so it never sees this (a custom (One, One) alpha would be caught too:
        // test-compat's source guard refuses one)
        if (!gl.__compatBlend) {
          const bfs = gl.blendFuncSeparate;
          gl.blendFuncSeparate = function (a, b, c, d) {
            if (a === gl.SRC_ALPHA && b === gl.ONE && c === gl.ONE && d === gl.ONE) return gl.blendFunc(a, b);
            return bfs.call(gl, a, b, c, d);
          };
          gl.__compatBlend = true;
        }
        // depth off: no binding of r187's own, so its depth sensing and camera access never start (an instance property,
        // read by its frame loop as scope.getBinding())
        const getBinding = xr.getBinding;
        xr.getBinding = function () { return C.ownDepth ? getBinding.call(xr) : STUB; };
        // (step 9b) the camera a story draws with keeps its own projection in a headset, as r128 (whose getCamera gave it
        // the headset's place only): r187's updateCamera also gives it the first eye's projection, fov and zoom, so what
        // reads the camera's projection there took another size on screen (MOLC's levels: the starter's crowd drew more of
        // its molecules as far balls, 192.6k triangles for r128's 401.6k on a Quest 3, and its fades sent five times the
        // bytes). Its place is r187's; three.js draws with the eyes' own cameras, as before. Its fov and zoom: r187 writes
        // them, and keeps the first frame's to put back (with updateProjectionMatrix) at the session's end, only for a
        // camera that says isPerspectiveCamera; it says no while updateCamera runs, so neither happens: a lens a story sets
        // in the session stays after it, as r128 (the pass story's setLens)
        const updateCamera = xr.updateCamera, PM = new T.Matrix4(), PMI = new T.Matrix4();
        xr.updateCamera = function (camera) {
          PM.copy(camera.projectionMatrix); PMI.copy(camera.projectionMatrixInverse);
          const pc = camera.isPerspectiveCamera === true;
          if (pc) camera.isPerspectiveCamera = false;
          try { return updateCamera.apply(this, arguments); } finally {
            if (pc) camera.isPerspectiveCamera = true;
            camera.projectionMatrix.copy(PM); camera.projectionMatrixInverse.copy(PMI);
          }
        };
        // (step 10) the layer's fixed foveation left to the page at a session's start, as r128 (which has no setFoveation and
        // never sets it): r187's setSession sets it to its own value (1 unless setFoveation was called) on each new layer
        // before the session presents, so the layer went 1 then the story's 0.5 (the story sets it at its first frame, the
        // shell's foveation row and automatic quality after the story's frame, each once). A call outside a session does
        // nothing, setSession's own included; in a session it writes the layer, as r187's
        const setFoveation = xr.setFoveation;
        xr.setFoveation = function (v) { if (this.isPresenting === true) return setFoveation.call(this, v); };
        // the link where r128 linked: at compile, not at the program's first use
        // (step 9b) and a placeholder (a geometry with no position yet: its model comes later) compiled both as it is and as
        // the model it will hold: r187 keys a program by whether the geometry has a position and a normal
        // (hasPositionAttribute, the position bound to location 0; vertexNormals, HAS_NORMAL, read by shadow maps alone),
        // r128 by neither, so a warm-up on an empty geometry linked a program no draw used and the model's first frame
        // another, in the story (micro's organ beside its dot). Compiled first as it is (drawn while still empty, it needs
        // that one: one more program at load, not one in the story), then with stand-ins: a position, and a normal where a
        // mesh holds it (any of its users), as our models are (a line's or a point's position alone). The stand-ins only
        // while compile runs (it reads nothing else of them), and only they are taken off after it
        const compile = this.compile, POS = new T.BufferAttribute(new Float32Array(3), 3), NRM = new T.BufferAttribute(new Float32Array(3), 3), held = new Map();
        const link = mats => { if (mats && mats.forEach) mats.forEach(m => { const p = self.properties.get(m).currentProgram; if (p && p.getUniforms) p.getUniforms(); }); };
        this.compile = function (scene) {
          held.clear();
          if (scene && scene.traverse) scene.traverse(o => {
            const g = o.geometry, A = g && g.attributes;
            if (!A || A.position !== undefined || !(o.isMesh || o.isPoints || o.isLine)) return;
            held.set(g, held.get(g) || (o.isMesh === true && A.normal === undefined));
          });
          if (!held.size) { const mats = compile.apply(this, arguments); link(mats); return mats; }
          const H = [...held]; held.clear();
          link(compile.apply(this, arguments));
          let mats;
          try {
            for (const [g, n] of H) { const A = g.attributes; if (A.position === undefined) A.position = POS; if (n && A.normal === undefined) A.normal = NRM; }
            mats = compile.apply(this, arguments);
          } finally {
            for (const [g] of H) { const A = g.attributes; if (A.position === POS) delete A.position; if (A.normal === NRM) delete A.normal; }
          }
          link(mats);
          return mats;
        };
        // the draw order as r128, by the depth of the object's origin under the camera drawn with (r187: its bounding
        // sphere's centre, which puts merged geometries at one origin in another order). See-through: group order, render
        // order, that depth far to near, id. Opaque: group order, render order, material id, that depth near to far, id
        // (r128's program id before the material's was never set, so it never told two apart; r187 also puts instanced
        // and skinned objects after plain ones of the same material)
        const render = this.render;
        let cam = null, depth = 0, E = null;
        const EO = { scene: null, rt: null, phase: 0, list: null, L: null, c0: null, c1: null, S: null, cur: 0, at: -1, vp: null, skips: [], own: [], after: [] };   // (one a renderer: no garbage a frame)
        this.render = function (scene, camera) {
          const was = cam; cam = camera;
          const top = ++depth === 1 && C.eyeOrder === 'object' && xr.enabled && xr.isPresenting && scene.isScene === true;
          if (top) { E = EO; E.scene = scene; E.rt = this.getRenderTarget(); E.phase = 0; }
          try { return render.call(this, scene, camera); } finally { depth--; cam = was; if (top) { eyesEnd(); E = null; } }
        };
        const PS = new T.Matrix4(), v = new T.Vector3();
        let frame = -1;
        const zOf = item => {
          const f = self.info.render.frame;
          if (frame !== f) {
            const c = xr.enabled && xr.isPresenting ? xr.getCamera() : cam;
            if (c) PS.multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse);
            frame = f;
          }
          if (item.__zf !== f) { item.__z = v.setFromMatrixPosition(item.object.matrixWorld).applyMatrix4(PS).z; item.__zf = f; }
          return item.__z;
        };
        this.setTransparentSort((a, b) => {
          if (a.groupOrder !== b.groupOrder) return a.groupOrder - b.groupOrder;
          if (a.renderOrder !== b.renderOrder) return a.renderOrder - b.renderOrder;
          const za = zOf(a), zb = zOf(b);
          return za !== zb ? zb - za : a.id - b.id;
        });
        this.setOpaqueSort((a, b) => {
          if (a.groupOrder !== b.groupOrder) return a.groupOrder - b.groupOrder;
          if (a.renderOrder !== b.renderOrder) return a.renderOrder - b.renderOrder;
          if (a.material.id !== b.material.id) return a.material.id - b.material.id;
          const za = zOf(a), zb = zOf(b);
          return za !== zb ? za - zb : a.id - b.id;
        });
        // nothing to draw, no draw, as r128. An empty range: r128 set the program and material and bound the object's
        // buffers (bindingStates.setup), then returned without a draw, so an onAfterRender may draw on what it left bound
        // (crowds' impostors, every range in one WEBGL_multi_draw call); r187 goes on to a draw of no vertices, counted as
        // a draw: let through to its setup, that draw held back and the count put back. A geometry with no vertices at
        // all: r128 returned before the setup, as r187 does for a group that ends before it starts (NONE)
        const direct = this.renderBufferDirect, NONE = { start: 0, count: -1 }, I = this.info.render;
        if (!gl.__compatHold) {
          for (const f of ['drawArrays', 'drawElements', 'drawArraysInstanced', 'drawElementsInstanced']) {
            const d = gl[f];
            if (typeof d === 'function') gl[f] = function () { if (!gl.__compatHeld) return d.apply(gl, arguments); };
          }
          gl.__compatHold = true;
        }
        const draw = function (camera, scene, geometry, material, object, group) {
          if (!material.wireframe) {
            const dr = geometry.drawRange, p = geometry.attributes.position, n = geometry.index ? geometry.index.count : p ? p.count : Infinity;
            if (!n || !p && !geometry.index) return direct.call(this, camera, scene, geometry, material, object, NONE);
            let s = dr.start, e = dr.start + dr.count;
            if (group) { s = Math.max(s, group.start); e = Math.min(e, group.start + group.count); }
            if (Math.min(e, n) - Math.max(s, 0) === 0) {
              const was = [I.calls, I.triangles, I.points, I.lines];
              gl.__compatHeld = true;
              try { return direct.apply(this, arguments); } finally { gl.__compatHeld = false; [I.calls, I.triangles, I.points, I.lines] = was; }
            }
          }
          return direct.apply(this, arguments);
        };

        // the eyes' order in a headset frame (COMPAT.eyeOrder, read each frame): 'eye', r187's own, draws the first eye's
        // whole list, then the second's; 'object', r128's, draws each object for both eyes in turn, so a program, its state
        // and its buffers are bound once for the two (half of r187's useProgram, enable, disable, depthMask, bindVertexArray
        // and bindTexture calls), and both eyes' opaque draws come before any see-through one. The same draws on the same
        // pixels of each eye. How: r187's pass for the first eye draws each object for both (renderObject's steps for the
        // second eye: its viewport, the object's onBeforeRender, model-view and normal matrices, the material's
        // onBeforeRender, the draw and onAfterRender, the first eye's onAfterRender brought forward and r187's own call of it
        // then skipped once; a lit material's lights in the eye's view as r187's setupView puts them; getCurrentViewport the
        // second eye's while its hooks run), and once that pass has made its last draw the second eye's pass gets a camera of
        // no layers (that eye's matrices and viewport), which draws nothing; till then cameras[1] is the second eye's own, so
        // a hook that compares its camera with it finds its eye (drawlab's balls). Decided a frame at a time, at the first
        // eye's first draw after the projection (the shadows' turn): only two eyes, no transmission, no global clipping, no
        // override material, each item seen by both eyes or by neither, and, when anything is lit, every lit material on the
        // one set of light values, which holds what ours gives for the first eye (r187 set it), no sun or rect-area light.
        // Else that frame keeps r187's order, counted in COMPAT.eyeMisses and by reason in COMPAT.eyeWhy. Unlike 'eye' and as
        // r128: the material's uniforms are refreshed at every draw, the camera changing each time (about 1 microsecond a
        // draw on a laptop), and a hook's effect on a shared material reaches the other eye's next object, not its own
        // pass's (an unhooked object sharing it, a nested render in a hook: r128's pixels, not r187's)
        const AFTER = T.Object3D.prototype.onAfterRender, DUMMY = new T.PerspectiveCamera(), Vt = new T.Vector3();
        DUMMY.layers.mask = 0;
        const lit = m => m.isMeshLambertMaterial || m.isMeshToonMaterial || m.isMeshPhongMaterial || m.isMeshStandardMaterial || m.isShadowMaterial || (m.isShaderMaterial && m.lights === true);
        const shadows = this.shadowMap.render;   // (r187 calls it once a render, after the projection and the sort, before the passes)
        this.shadowMap.render = function () { const r = shadows.apply(this, arguments); if (E && depth === 1 && !E.phase) E.phase = 1; return r; };
        // the second eye's viewport while its hooks run (r187's _currentViewport is the pass's: the first eye's here)
        const currentViewport = this.getCurrentViewport;
        this.getCurrentViewport = function (t) { return E && E.vp && self.getRenderTarget() === E.rt ? t.copy(E.vp) : currentViewport.call(this, t); };
        // the lights as r187's projection lists them (seen, by the frame's camera's layers; in the scene's order) and its
        // setup sorts them (shadow casters, then those with a map; stable); kept a scene at a time, listed again in place
        // once when they no longer give r187's values
        const lights = new WeakMap();
        const lightsOf = (o, mask, out) => {
          if (o.visible === false) return out;
          if (o.isLight && !o.isLightProbeGrid && o.layers.test(mask)) out.push(o);
          for (let i = 0, ch = o.children; i < ch.length; i++) lightsOf(ch[i], mask, out);
          return out;
        };
        const byKind = (a, b) => (b.castShadow ? 2 : 0) - (a.castShadow ? 2 : 0) + (b.map ? 1 : 0) - (a.map ? 1 : 0);
        const relist = (scene, mask) => { let a = lights.get(scene); if (!a) lights.set(scene, a = []); a.length = 0; return lightsOf(scene, mask, a).sort(byKind); };
        const V3 = (a, i) => a[i] || (a[i] = new T.Vector3());
        const view = (list, m, v) => {   // (r187's WebGLLights.setupView, into v's own vectors)
          let nd = 0, ns = 0, np = 0, nh = 0;
          for (const light of list) {
            if (light.isSunLight || light.isRectAreaLight) return null;
            if (light.isDirectionalLight) { Vt.setFromMatrixPosition(light.target.matrixWorld); V3(v.dir, nd++).setFromMatrixPosition(light.matrixWorld).sub(Vt).transformDirection(m); }
            else if (light.isSpotLight) { V3(v.sp, ns).setFromMatrixPosition(light.matrixWorld).applyMatrix4(m); Vt.setFromMatrixPosition(light.target.matrixWorld); V3(v.sd, ns++).setFromMatrixPosition(light.matrixWorld).sub(Vt).transformDirection(m); }
            else if (light.isPointLight) V3(v.pp, np++).setFromMatrixPosition(light.matrixWorld).applyMatrix4(m);
            else if (light.isHemisphereLight) V3(v.hd, nh++).setFromMatrixPosition(light.matrixWorld).transformDirection(m);
          }
          v.dir.length = nd; v.sp.length = v.sd.length = ns; v.pp.length = np; v.hd.length = nh;
          return v;
        };
        const VW = [0, 1].map(() => ({ dir: [], sp: [], sd: [], pp: [], hd: [] }));
        const eq = (a, b) => a.x === b.x && a.y === b.y && a.z === b.z;
        const holds = (S, v) => S.dir.length === v.dir.length && S.spot.length === v.sp.length && S.point.length === v.pp.length && S.hemi.length === v.hd.length &&
          v.dir.every((d, i) => eq(S.dir[i].direction, d)) && v.sp.every((p, i) => eq(S.spot[i].position, p) && eq(S.spot[i].direction, v.sd[i])) &&
          v.pp.every((p, i) => eq(S.point[i].position, p)) && v.hd.every((d, i) => eq(S.hemi[i].direction, d));
        const put = e => {
          if (E.cur === e) return;
          const S = E.S, v = VW[e];
          v.dir.forEach((d, i) => S.dir[i].direction.copy(d)); v.pp.forEach((p, i) => S.point[i].position.copy(p)); v.hd.forEach((d, i) => S.hemi[i].direction.copy(d));
          v.sp.forEach((p, i) => { S.spot[i].position.copy(p); S.spot[i].direction.copy(v.sd[i]); });
          E.cur = e;
        };
        const miss = why => { E.phase = 3; C.eyeMisses = (C.eyeMisses || 0) + 1; const w = C.eyeWhy || (C.eyeWhy = {}); w[why] = (w[why] || 0) + 1; };
        // the pass's list, opaque then see-through, without joining them (no new array a frame), and the next item after i
        // the first eye's pass draws (its layers as r187's renderObjects tests them, now: no code of ours or a story's runs
        // between that test and the draw it lets through but the item's own onBeforeRender), or -1
        const item = i => { const O = E.list.opaque; return i < O.length ? O[i] : E.list.transparent[i - O.length]; };
        const next = i => { for (const n = E.list.opaque.length + E.list.transparent.length; ++i < n;) if (item(i).object.layers.test(E.c0.layers)) return i; return -1; };
        const eyesArm = (camera, scene, object) => {
          const ac = xr.getCamera(), L = ac.cameras;
          if (camera !== L[0] || self.getRenderTarget() !== E.rt || scene !== E.scene) return;   // (not the first eye's pass yet: a shadow's draw)
          if (L.length !== 2) return miss('eyes');
          const c0 = L[0], c1 = L[1], list = self.renderLists.get(scene, 0);
          if (list.transmissive.length) return miss('transmission');
          if (self.clippingPlanes.length) return miss('clipping');
          if (scene.overrideMaterial) return miss('override');
          E.list = list; E.c0 = c0;
          const at = next(-1);
          if (at < 0 || item(at).object !== object) return miss('list');   // (not this frame's list)
          let S = null;
          for (let i = 0, n = list.opaque.length + list.transparent.length; i < n; i++) {
            const it = item(i);
            if (it.object.layers.test(c0.layers) !== it.object.layers.test(c1.layers)) return miss('layers');
            if (!lit(it.material)) continue;
            const u = self.properties.get(it.material).uniforms;
            if (!u || !u.directionalLights) return miss('unlinked');   // (a lit material's first frame keeps r187's order)
            if (!S) S = { dir: u.directionalLights.value, spot: u.spotLights.value, point: u.pointLights.value, hemi: u.hemisphereLights.value, sun: u.sunLights.value, rect: u.rectAreaLights.value };
            else if (S.dir !== u.directionalLights.value || S.hemi !== u.hemisphereLights.value || S.point !== u.pointLights.value || S.spot !== u.spotLights.value) return miss('lights');
          }
          if (S) {
            if (S.sun.length || S.rect.length) return miss('light kind');
            let ls = lights.get(scene), ok = false;
            for (let k = 0; k < 2 && !ok; k++) {
              if (!ls || k) ls = relist(scene, ac.layers);
              ok = !!view(ls, c0.matrixWorldInverse, VW[0]) && holds(S, VW[0]);
            }
            if (!ok) return miss('light values');
            view(ls, c1.matrixWorldInverse, VW[1]);
          }
          DUMMY.viewport = c1.viewport; DUMMY.matrixWorld.copy(c1.matrixWorld); DUMMY.matrixWorldInverse.copy(c1.matrixWorldInverse);
          E.phase = 2; E.L = L; E.c1 = c1; E.S = S; E.cur = 0; E.at = at;
          C.eyeFrames = (C.eyeFrames || 0) + 1;
        };
        // r187's own call of the first eye's onAfterRender, skipped once (this: the object; its own hook put back first)
        const SKIP = function () { const k = E ? E.skips.lastIndexOf(this) : -1; if (k >= 0) back(k); };
        const back = k => { const o = E.skips[k]; if (E.own[k]) o.onAfterRender = E.after[k]; else delete o.onAfterRender; };
        const both = (scene, geometry, material, object, group) => {
          const { c0, c1 } = E, L = E.S && lit(material);
          let i = E.at;   // (this item: where the list says, else further on; not in the list, a hook's own draw: none)
          while (i >= 0) { const it = item(i); if (it.object === object && it.material === material && it.group === group) break; i = next(i); }
          if (L) put(0);
          if (self.getRenderTarget() === E.rt) self.state.viewport(c0.viewport);   // (a hook that drew elsewhere set its own)
          draw.call(self, c0, scene, geometry, material, object, group);
          if (object.onAfterRender !== AFTER) object.onAfterRender(self, scene, c0, geometry, material, group);
          if (object.layers.test(c1.layers)) {
            self.state.viewport(c1.viewport); E.vp = c1.viewport;
            object.onBeforeRender(self, scene, c1, geometry, material, group);
            object.modelViewMatrix.multiplyMatrices(c1.matrixWorldInverse, object.matrixWorld);
            object.normalMatrix.getNormalMatrix(object.modelViewMatrix);
            material.onBeforeRender(self, scene, c1, geometry, object, group);
            if (L) put(1);
            draw.call(self, c1, scene, geometry, material, object, group);
            object.onAfterRender(self, scene, c1, geometry, material, group);
            E.vp = null;
          }
          if (object.onAfterRender !== AFTER) {   // (r187 calls it next, for the first eye: done above)
            E.own.push(Object.prototype.hasOwnProperty.call(object, 'onAfterRender')); E.after.push(object.onAfterRender); E.skips.push(object);
            object.onAfterRender = SKIP;
          }
          if (i >= 0 && (E.at = next(i)) < 0) E.L[1] = DUMMY;   // (the pass's last draw: the second eye's pass draws nothing now)
        };
        const eyesEnd = () => {
          if (E.phase === 2) {
            E.L[1] = E.c1;
            for (let k = E.skips.length; k--;) if (E.skips[k].onAfterRender === SKIP) back(k);
          }
          E.skips.length = E.own.length = E.after.length = 0;
          E.scene = E.rt = E.list = E.L = E.c0 = E.c1 = E.S = E.vp = null;
        };
        this.renderBufferDirect = function (camera, scene, geometry, material, object, group) {
          if (E && depth === 1 && (E.phase === 1 || E.phase === 2)) {
            if (E.phase === 1) eyesArm(camera, scene, object);
            if (E.phase === 2 && camera === E.c0) return both(scene, geometry, material, object, group);
            if (E.phase === 2 && camera === E.c1 && E.L[1] === E.c1) return;   // (the second pass, never reached: both drew it)
          }
          return draw.apply(this, arguments);
        };
      }
    };
  }
});
