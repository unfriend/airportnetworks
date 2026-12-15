// three-compat.js (three.js stage 1, plan row TJ; tools/three/README.md): loaded right after three.js, either copy, on a
// page or in a Node vm (or through require, a function given THREE). It sets THREE.COMPAT and acts by revision:
// - r128 (three.min.js) learns r187's names, so our code is written in r187's names only; r128's own keep working.
// - r187 (three-r187.min.js) keeps today's look and the session seam, and repairs the r128 names our code still uses,
//   each repair listed in COMPAT.repairs with the step that ends it (node tools/three/test-compat.mjs --repairs).
// COMPAT.LIGHT: what a page multiplies the intensities of its own lights by (1 on r128, pi on r187: r187's lights are
// physical). COMPAT.ownDepth: true lets r187 start its own depth sensing (off: we sense depth ourselves, occlusion.js).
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
    // (each line once in r187's chunk: test-compat's probe says when three.js moved it)
    const swap = (k, a, b) => { T.ShaderChunk[k] = T.ShaderChunk[k].replace(a, () => b); };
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
        // the link where r128 linked: at compile, not at the program's first use
        const compile = this.compile;
        this.compile = function () {
          const mats = compile.apply(this, arguments);
          if (mats && mats.forEach) mats.forEach(m => { const p = self.properties.get(m).currentProgram; if (p && p.getUniforms) p.getUniforms(); });
          return mats;
        };
        // the draw order as r128, by the depth of the object's origin under the camera drawn with (r187: its bounding
        // sphere's centre, which puts merged geometries at one origin in another order). See-through: group order, render
        // order, that depth far to near, id. Opaque: group order, render order, material id, that depth near to far, id
        // (r128's program id before the material's was never set, so it never told two apart; r187 also puts instanced
        // and skinned objects after plain ones of the same material)
        const render = this.render;
        let cam = null;
        this.render = function (scene, camera) {
          const was = cam; cam = camera;
          try { return render.call(this, scene, camera); } finally { cam = was; }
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
        this.renderBufferDirect = function (camera, scene, geometry, material, object, group) {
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
      }
    };
  }
});
