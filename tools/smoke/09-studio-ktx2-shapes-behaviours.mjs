import { base, block, browser, errors, step } from './head.mjs';
// The studio's compressed textures (v151, tools/studio/SPEC.md, "Compressed textures (KTX2)"; engine/ktx2.js), on a page
// of its own at the test scene with the page's default texture kind (KTX2 up to 8k: { studioTex: null }): a GLB written in
// the page from a quad whose colour picture is 4,096 px (with its mips more than the encoder's 12,582,912 texels: encoded in
// strips) and has alpha in its top rows, and whose normal map is 1,002 x 602 (made 1,004 x 604): its glTF (KHR_texture_basisu
// used and required, every image image/ktx2 with no other source, the record's ktx2) and its KTX2s (UASTC, the level
// chains down to 1 x 1, colour sRGB with alpha and data linear); loaded for display through the studio's KTX2Loader as
// compressed textures (ASTC 4 x 4 here: SwiftShader offers it), the full chain, colour as sRGB, and drawn at 1:1 within a
// small tolerance of the picture it was made from; the cap dropping its top levels (an explicit &maxtex=); read for
// conversion as plain pictures (the level nearest under maxTex, its full size counted) and made again as a JPEG/PNG GLB that
// a plain GLTFLoader reads, a fill record kept; placed in the scene, its card's words; the Upload pane's Textures row and
// its line, a choice kept on this device; a pretend headset session offering no KTX2 (JPEG/PNG at most 2,048 px, and the
// words say compressed textures are made on a laptop or desktop)
block('studio ktx2', async () => {
  const kp = await browser.newPage({ viewport: { width: 1280, height: 800 }, studioTex: null });
  kp.on('pageerror', e => errors.push('studio ktx2: ' + (e.stack || e.message)));
  kp.on('console', m => { if (m.type() === 'error' && !/404|Failed to load resource/.test(m.text())) errors.push('studio ktx2: ' + m.text()); });
  const ss = s => kp.evaluate(s => HOST.cur.peek(s), s);
  const until = (src, ms) => kp.waitForFunction(src => HOST.cur.peek(src), src, { timeout: ms || 20000 }).then(() => true, () => false);
  const bad = list => { if (list.length) errors.push(...list.map(b => 'studio ktx2: ' + b)); };
  let made = false;
  await step('studio ktx2: a GLB written with KTX2 textures in the page (a 4,096 px picture with alpha, in strips; a 1,002 x 602 normal map): KHR_texture_basisu used and required, every image image/ktx2 with no other source, its record, UASTC level chains to 1 x 1, colour sRGB and data linear', async () => {
    const out = [];
    await kp.goto(base + 'index.html#studio&scenes=tools/studio/test/scenes&scene=test&edit');
    await kp.waitForFunction(() => typeof HOST !== 'undefined' && HOST.curKey === 'studio' && HOST.cur && HOST.cur.collab.scene(), null, { timeout: 60000 });
    if (!await until(`STU.scene === 'test' && STU.listing === 'ok'`, 30000)) { bad(['the test scene did not open']); return; }
    const kind = await ss(`[texKind(), maxTexNow(), JSON.stringify(ktxNow()), ktxCan(), CONV.ktx2.EFFORT]`);
    if (JSON.stringify(kind) !== '["ktx8",8192,"{\\"effort\\":1}",true,1]') out.push('the page\'s texture kind by default: ' + JSON.stringify(kind));
    const r = await ss(`(async () => {
      const T = THREE, cv = document.createElement('canvas'); cv.width = cv.height = 4096; const x = cv.getContext('2d');
      const g = x.createLinearGradient(0, 0, 4096, 4096); g.addColorStop(0, '#c0392b'); g.addColorStop(0.5, '#27ae60'); g.addColorStop(1, '#2c3e8f'); x.fillStyle = g; x.fillRect(0, 0, 4096, 4096);
      let s = 3; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
      for (let i = 0; i < 400; i++) { x.fillStyle = 'hsl(' + Math.round(rnd() * 360) + ',60%,' + Math.round(30 + rnd() * 40) + '%)'; x.fillRect(rnd() * 4096, rnd() * 4096, 8 + rnd() * 300, 8 + rnd() * 300); }
      x.fillStyle = '#fff'; x.font = '220px sans-serif'; x.fillText('KTX2 strips', 1500, 2100);
      x.clearRect(0, 0, 4096, 64); x.fillStyle = 'rgba(255, 200, 0, 0.5)'; x.fillRect(0, 0, 4096, 64);   // (alpha in its top rows only)
      const nv = document.createElement('canvas'); nv.width = 1002; nv.height = 602; const y = nv.getContext('2d'); y.fillStyle = '#8080ff'; y.fillRect(0, 0, 1002, 602);
      for (let i = 0; i < 60; i++) { y.fillStyle = 'rgb(' + Math.round(100 + rnd() * 60) + ',' + Math.round(100 + rnd() * 60) + ',255)'; y.fillRect(rnd() * 1002, rnd() * 602, 40, 40); }
      const map = new T.Texture(cv), nrm = new T.Texture(nv); map.needsUpdate = nrm.needsUpdate = true;
      const geo = new T.PlaneGeometry(2, 2), mat = new T.MeshStandardMaterial({ name: 'quad', map, normalMap: nrm, transparent: true }), mesh = new T.Mesh(geo, mat); mesh.name = 'quad';
      const root = new T.Group(); root.add(mesh);
      const m = { root, clips: [], guess: { unit: 100, up: 1, sign: 1, read: true, gltf: true, format: 'test' }, ext: 'glb', missing: [] }, steps = [];
      const res = await CONV.toGLB(m, { name: 'quad', maxTex: maxTexNow(), ktx2: ktxNow(), fill: false, from: 'quad.glb', step: (l, f) => steps.push(l) });
      window.__ktx = { glb: res.glb, src: cv, nrm: nv };
      const K = CONV.ktx2, { json, bin } = K.glbSplit(res.glb), infos = (json.images || []).map(im => { const v = json.bufferViews[im.bufferView]; return Object.assign({ mime: im.mimeType }, K.info(bin.subarray(v.byteOffset, v.byteOffset + v.byteLength))); });
      const lv = (json.images || []).map(im => { const v = json.bufferViews[im.bufferView], P = K.parse(bin.slice(v.byteOffset, v.byteOffset + v.byteLength)); return P.lv.map((L, i) => [Math.max(1, P.w >> i), Math.max(1, P.h >> i)]).pop(); });
      const aligned = (json.bufferViews || []).every(v => (v.byteOffset || 0) % 4 === 0);
      return { ok: res.ok, why: res.why, used: json.extensionsUsed, req: json.extensionsRequired, tex: json.textures, rec: res.record.ktx2, infos, lv, aligned, list: res.ktx2 && res.ktx2.list, notes: res.notes.filter(n => /KTX2/.test(n)), steps: steps.filter(l => /Compressing texture/.test(l)).slice(0, 3), bytes: res.glb.byteLength, len: new DataView(res.glb).getUint32(8, true) };
    })()`);
    if (!r.ok) { bad(['the KTX2 GLB was not written: ' + r.why]); return; }
    made = true;
    if (!r.used.includes('KHR_texture_basisu') || !r.req.includes('KHR_texture_basisu')) out.push('the extension used and required: ' + JSON.stringify([r.used, r.req]));
    if (r.tex.length !== 2 || !r.tex.every(t => t.source === undefined && t.extensions && Number.isInteger(t.extensions.KHR_texture_basisu.source))) out.push('the textures: ' + JSON.stringify(r.tex));
    if (JSON.stringify(r.rec) !== '{"n":2,"effort":1,"max":8192,"zstd":true}') out.push('the record\'s ktx2: ' + JSON.stringify(r.rec));
    if (r.len !== r.bytes || !r.aligned) out.push('the GLB\'s length or alignment: ' + JSON.stringify([r.len, r.bytes, r.aligned]));
    const col = r.infos.find(i => i.w === 4096), nm = r.infos.find(i => i.w === 1004);
    if (!col || !nm || !r.infos.every(i => i.mime === 'image/ktx2' && i.uastc && i.sc === 2)) out.push('the images: ' + JSON.stringify(r.infos));
    else {
      if (!(col.h === 4096 && col.levels === 13 && col.srgb && col.alpha)) out.push('the colour picture\'s KTX2: ' + JSON.stringify(col));
      if (!(nm.h === 604 && nm.levels === 10 && !nm.srgb && !nm.alpha)) out.push('the normal map\'s KTX2 (1,004 x 604, linear): ' + JSON.stringify(nm));
    }
    if (!r.lv.every(p => p[0] === 1 && p[1] === 1)) out.push('the level chains do not end at 1 x 1: ' + JSON.stringify(r.lv));
    const big = (r.list || []).find(x => x.w === 4096);
    if (!big || !(big.strips > big.levels + 4) || !big.alpha) out.push('the 4,096 px picture was not encoded in strips with alpha: ' + JSON.stringify(r.list));
    if (!r.notes.length || !r.steps.length) out.push('its notes and progress: ' + JSON.stringify([r.notes, r.steps]));
    console.log(`     KTX2 GLB: ${(r.bytes / 1048576).toFixed(1)} MB; ${(r.list || []).map(x => `${x.w}x${x.h} ${x.levels} levels in ${x.strips} strips, ${(x.ms / 1000).toFixed(1)} s`).join('; ')}`);
    bad(out);
  });
  // one picture used both as colour and as data (base colour and emission, a normal map and roughness and metalness: three
  // textures of one picture): written twice, sRGB for its colour uses and linear for its data uses (a texture used both
  // ways copied for its data use); a black and white checkerboard's level 1 is 188 in the sRGB copy (averaged in linear
  // light) and 128 in the linear one
  await step('studio ktx2: a picture used both as colour and as data written twice, an sRGB KTX2 for base colour and emission and a linear one for the normal map and roughness, each use pointed at its own (a texture used both ways copied); its mips 188 and 128', async () => {
    const r = await ss(`(async () => {
      const T = THREE, cv = document.createElement('canvas'); cv.width = cv.height = 64; const x = cv.getContext('2d'), id = x.createImageData(64, 64);
      for (let i = 0; i < 64 * 64; i++) { const v = ((i % 64) + Math.floor(i / 64)) % 2 ? 255 : 0; id.data.set([v, v, v, 255], i * 4); }
      x.putImageData(id, 0, 0);
      const t1 = new T.Texture(cv), t2 = new T.Texture(cv), t3 = new T.Texture(cv); t1.needsUpdate = t2.needsUpdate = t3.needsUpdate = true;
      const mat = new T.MeshStandardMaterial({ name: 'both', map: t1, normalMap: t1, emissiveMap: t2, emissive: 0xffffff, roughnessMap: t3, metalnessMap: t3 });
      const root = new T.Group(), mesh = new T.Mesh(new T.PlaneGeometry(1, 1), mat); mesh.name = 'both'; root.add(mesh);
      const m = { root, clips: [], guess: { unit: 100, up: 1, sign: 1, read: true, gltf: true, format: 'test' }, ext: 'glb', missing: [] };
      const res = await CONV.toGLB(m, { name: 'both', maxTex: 1024, ktx2: ktxNow(), fill: false, from: 'both.glb' });
      const K = CONV.ktx2, { json, bin } = K.glbSplit(res.glb), bytesOf = i => { const v = json.bufferViews[json.images[i].bufferView]; return bin.slice(v.byteOffset, v.byteOffset + v.byteLength); };
      const src = t => t.extensions.KHR_texture_basisu.source, M = json.materials[0], P = M.pbrMetallicRoughness;
      const slot = s => { const t = json.textures[s.index]; return { tex: s.index, img: src(t), srgb: K.info(bytesOf(src(t))).srgb }; };
      const lv1 = async i => { const d = await K.decode(bytesOf(i), 32); let a = 0; for (let k = 0; k < d.data.length; k += 4) a += d.data[k]; return { w: d.w, level: d.level, mean: a / (d.data.length / 4) }; };
      return { r187: !!(T.COMPAT && T.COMPAT.rev >= 150), ok: res.ok, why: res.why, n: json.images.length, mimes: json.images.map(i => i.mimeType), tex: json.textures.length, rec: res.record.ktx2, notes: res.notes.filter(n => /second cop/.test(n)),
        base: slot(P.baseColorTexture), em: slot(M.emissiveTexture), nrm: slot(M.normalTexture), mr: slot(P.metallicRoughnessTexture),
        copies: (res.ktx2.list || []).map(x => [x.srgb, x.copy]), l1: [await lv1(0), await lv1(1)], plain: K.roles({ images: [{}], textures: [{ source: 0 }], materials: [{ normalTexture: { index: 0 }, extensions: { KHR_materials_clearcoat: { clearcoatRoughnessTexture: { index: 0 } } } }] }).get(0) };
    })()`);
    const out = [];
    if (!r.ok) { bad(['the GLB was not written: ' + r.why]); return; }
    // (r187's exporter writes a normal map of a mesh without tangents turned over in its green, a picture of its own, so
    // the GLB loaded back looks as the original: three images there, the normal map's apart from the roughness's copy)
    const n = r.r187 ? 3 : 2;
    if (r.n !== n || !r.mimes.every(x => x === 'image/ktx2') || r.tex !== 4 || JSON.stringify(r.rec) !== `{"n":${n},"effort":1,"max":1024,"zstd":true}`) out.push(`${n === 2 ? 'two' : 'three'} images, four textures, its record: ` + JSON.stringify([r.n, r.mimes, r.tex, r.rec]));
    if (!(r.base.srgb && r.em.srgb && r.base.img === r.em.img && !r.nrm.srgb && !r.mr.srgb && (r.r187 ? r.nrm.img !== r.mr.img && r.mr.img !== r.base.img : r.nrm.img === r.mr.img) && r.nrm.img !== r.base.img && r.nrm.tex !== r.base.tex)) out.push('each use pointed at its own: ' + JSON.stringify([r.base, r.em, r.nrm, r.mr]));
    if (JSON.stringify(r.copies) !== (r.r187 ? '[[true,false],[false,true],[false,false]]' : '[[true,false],[false,true]]') || !r.notes.length) out.push('the list and the note: ' + JSON.stringify([r.copies, r.notes]));
    const [a, b] = r.l1;
    if (!(a.w === 32 && a.level === 1 && Math.abs(a.mean - 188) < 6 && b.w === 32 && b.level === 1 && Math.abs(b.mean - 128) < 6)) out.push('level 1 of the sRGB and the linear copy (188 and 128): ' + JSON.stringify(r.l1));
    if (r.plain !== false) out.push('a clearcoat slot not taken as data: ' + JSON.stringify(r.plain));
    console.log(`     one picture as colour and as data: level 1 ${a.mean.toFixed(1)} (sRGB) and ${b.mean.toFixed(1)} (linear)`);
    bad(out);
  });
  await step('studio ktx2: loaded for display through the studio\'s KTX2Loader (compressed: ASTC 4 x 4 here, the full chain, colour sRGB), drawn at 1:1 within a small tolerance of the picture it was made from; the cap drops its top levels', async () => {
    if (!made) { bad(['no KTX2 GLB to load']); return; }
    const r = await ss(`(async () => {
      const T = THREE, m = await CONV.load({ ext: 'glb', data: window.__ktx.glb.slice(0), base: '', maxTex: OPT.maxtex, ktx2: ktxLoader(), url: () => null });
      let map = null, nrm = null; m.root.traverse(o => { if (o.isMesh) { map = o.material.map; nrm = o.material.normalMap; } });
      const astc = GL.renderer.extensions.has('WEBGL_compressed_texture_astc');
      // (r187's KTX2Loader takes BC7 over ASTC on a desktop that offers both: detectSupport; a Quest offers no BC7)
      const info = map && { c: !!map.isCompressedTexture, f: map.format, astc: map.format === T.RGBA_ASTC_4x4_Format, bc7: !!(T.COMPAT && T.COMPAT.rev >= 150) && map.format === T.RGBA_BPTC_Format && GL.renderer.extensions.has('EXT_texture_compression_bptc'), mips: map.mipmaps.length, w: map.image.width, enc: map.colorSpace === T.SRGBColorSpace ? 'sRGB' : 'linear',
        n: nrm && { c: !!nrm.isCompressedTexture, mips: nrm.mipmaps.length, w: nrm.image.width, h: nrm.image.height, enc: nrm.colorSpace === T.SRGBColorSpace ? 'sRGB' : 'linear' } };
      // drawn at 1:1, nearest, a 1,024 px window of its middle, the KTX2 one and the picture it was made from
      const draw = tex => {
        const R = GL.renderer, sc = new T.Scene(), cam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 2), rt = new T.WebGLRenderTarget(1024, 1024), px = new Uint8Array(1024 * 1024 * 4);
        tex.minFilter = tex.magFilter = T.NearestFilter; tex.repeat.set(0.25, 0.25); tex.offset.set(0.375, 0.375); tex.colorSpace = T.NoColorSpace; tex.needsUpdate = true;
        const mesh = new T.Mesh(new T.PlaneGeometry(2, 2), new T.MeshBasicMaterial({ map: tex })); mesh.position.z = -1; sc.add(mesh);
        const was = R.getRenderTarget(), xr = R.xr.enabled;
        try { R.xr.enabled = false; R.setRenderTarget(rt); R.clear(); R.render(sc, cam); R.readRenderTargetPixels(rt, 0, 0, 1024, 1024, px); } finally { R.setRenderTarget(was); R.xr.enabled = xr; rt.dispose(); mesh.geometry.dispose(); mesh.material.dispose(); }
        return px;
      };
      // (the picture as three.js draws it on the quad, the right way up: its texture's flipY, which the exporter wrote into
      // the GLB's image by turning it over; the GLB's own texture is not flipped)
      const A = draw(map), src = new T.Texture(window.__ktx.src); src.flipY = true; src.generateMipmaps = false;
      const B = draw(src);
      let sum = 0, worst = 0, n = 0, lit = 0, far = 0;
      for (let i = 0; i < A.length; i += 4) for (let k = 0; k < 3; k++) { const d = Math.abs(A[i + k] - B[i + k]); sum += d; worst = Math.max(worst, d); n++; if (B[i + k] > 20) lit++; if (d > 24) far++; }
      src.dispose();
      // the cap: an explicit &maxtex= of 1,024 drops its top two levels (capCompressed), its words and its bytes
      const was = [OPT.maxtexSet, OPT.maxtex]; OPT.maxtexSet = true; OPT.maxtex = 1024;
      let cap = null; try { cap = capCompressed(map); } finally { OPT.maxtexSet = was[0]; OPT.maxtex = was[1]; }
      const after = { mips: map.mipmaps.length, w: map.image.width, top: map.mipmaps[0].width };
      CONV.disposeTree(m.root);
      return { astc, info, mean: sum / n, worst, far: far / n, lit: lit / n, cap, after };
    })()`);
    const out = [], I = r.info;
    if (!I || !I.c || !I.n || !I.n.c) out.push('not compressed textures: ' + JSON.stringify(I));
    else {
      if (r.astc && !I.astc && !I.bc7) out.push('this renderer offers ASTC, but the texture is not ASTC 4 x 4 (nor, on r187, BC7): ' + JSON.stringify(I));
      if (!r.astc) console.log('     (no ASTC here: format ' + I.f + ')');
      if (!(I.mips === 13 && I.w === 4096 && I.enc === 'sRGB')) out.push('the colour picture: ' + JSON.stringify(I));
      if (!(I.n.mips === 10 && I.n.w === 1004 && I.n.h === 604 && I.n.enc === 'linear')) out.push('the normal map: ' + JSON.stringify(I.n));
    }
    // (UASTC is lossy: a texel at a hard edge in a 4 x 4 block of three colours may be far off, as in any block format)
    if (!(r.mean < 2 && r.far < 0.002 && r.lit > 0.3)) out.push(`drawn at 1:1, not within the tolerance of the picture it was made from: mean ${r.mean.toFixed(2)}, ${(r.far * 100).toFixed(3)} % more than 24 off (worst ${r.worst}), lit ${r.lit.toFixed(2)}`);
    console.log(`     drawn at 1:1 against the picture: mean difference ${r.mean.toFixed(2)} of 255, ${(r.far * 100).toFixed(3)} % of samples more than 24 off, worst ${r.worst}`);
    if (!r.cap || r.cap.to !== 1024 || r.after.mips !== 11 || r.after.w !== 1024 || r.after.top !== 1024 || !/^KTX2, (ASTC|BC7|ETC2|BC3|RGBA|compressed|uncompressed)/.test(r.cap.ktx) || !(r.cap.bytes > 1000000 && r.cap.bytes < 2000000)) out.push('the cap: ' + JSON.stringify([r.cap, r.after]));
    bad(out);
  });
  await step('studio ktx2: read for conversion as plain pictures (the level nearest under maxTex, the full size counted) and made again as a JPEG/PNG GLB that a plain GLTFLoader reads; a KTX2 GLB\'s fill record kept', async () => {
    if (!made) { bad(['no KTX2 GLB to read']); return; }
    const r = await ss(`(async () => {
      const T = THREE, K = CONV.ktx2;
      // (its record said filled, as a scan's GLB made with its gaps filled says: read for conversion, its pictures count as filled)
      const glb = CONV.glbPatch(window.__ktx.glb.slice(0), j => { j.asset.extras.studio.fill = 2; });
      const m = await CONV.load({ ext: 'glb', data: glb, base: '', maxTex: 2048, url: () => null });
      let map = null, nrm = null; m.root.traverse(o => { if (o.isMesh) { map = o.material.map; nrm = o.material.normalMap; } });
      const got = { c: !!(map && map.isCompressedTexture), canvas: !!(map && map.image instanceof HTMLCanvasElement), w: map && map.image.width, of: map && K.of(map.image), nw: nrm && nrm.image.width, filled: !!(map && CONV.filled(map) && CONV.filled(nrm)) };
      const st = CONV.stats(m.root, []);
      got.stats = st.textures.map(t => t.w + 'x' + t.h + ' ' + t.kind);
      const res = await CONV.toGLB(m, { name: 'quad', maxTex: 2048, from: 'quad.glb' });
      const j = CONV.glbJSON(res.glb), back = await new Promise((ok, no) => new T.GLTFLoader().parse(res.glb.slice(0), '', ok, no));
      let bm = null; back.scene.traverse(o => { if (o.isMesh) bm = o.material.map; });
      return { got, ok: res.ok, why: res.why, mimes: (j.images || []).map(i => i.mimeType), ext: j.extensionsUsed || [], fill: res.record.fill, ktx2: res.record.ktx2 || null, back: bm && [bm.image.width, bm.image.height] };
    })()`);
    const out = [];
    if (r.got.c || !r.got.canvas || r.got.w !== 2048 || !r.got.of || r.got.of.w !== 4096 || r.got.of.level !== 1 || r.got.nw !== 1004) out.push('read for conversion: ' + JSON.stringify(r.got));
    if (!r.got.filled) out.push('its pictures did not count as filled (the record\'s fill): ' + JSON.stringify(r.got));
    if (JSON.stringify(r.got.stats) !== '["4096x4096 KTX2","1004x604 KTX2"]') out.push('its numbers: ' + JSON.stringify(r.got.stats));
    if (!r.ok || r.mimes.some(x => x === 'image/ktx2') || r.ext.includes('KHR_texture_basisu') || r.ktx2 || r.fill !== 2 || !r.back || r.back[0] !== 2048) out.push('made again as JPEG/PNG: ' + JSON.stringify(r));
    bad(out);
  });
  await step('studio ktx2: placed in the scene (its card: KTX2, ASTC here, kept compressed, its memory); the Upload pane\'s Textures row and its line, a choice kept on this device; a pretend headset session offers no KTX2', async () => {
    const out = [];
    if (made) {
      const bytes = Buffer.from(await ss(`(() => { const u = new Uint8Array(window.__ktx.glb); let s = ''; for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode.apply(null, u.subarray(i, i + 8192)); return btoa(s); })()`), 'base64');
      await kp.route('**/scenes/test/models/quad.glb*', route => route.fulfill({ body: bytes, contentType: 'model/gltf-binary' }));
      await ss(`(setFiles(STU.files.concat({ path: 'models/quad.glb', bytes: ${bytes.length}, at: 5, kind: 'model' })), addModel('models/quad.glb'), 0)`);
      if (!await until(`(() => { const E = LIB.get('models/quad.glb'); return !!(E && (E.state === 'ready' || E.state === 'failed')); })()`, 60000)) out.push('the KTX2 GLB placed did not load');
      else {
        const e = await ss(`(() => { const E = LIB.get('models/quad.glb'); return { state: E.state, err: E.err, tex: E.info && E.info.textures }; })()`);
        if (e.state !== 'ready' || !e.tex || !e.tex.every(t => /^KTX2, /.test(t.ktx) && t.bytes > 0)) out.push('its model: ' + JSON.stringify(e));
        const id = await ss(`([...STU.items.values()].find(it => it.rec.file === 'models/quad.glb') || {}).id || ''`);
        await ss(`(select(${JSON.stringify(id)}), X.tab = 'item', renderPanes(), 0)`);
        const cardText = await kp.evaluate(() => document.querySelector('#pane-item').textContent.replace(/\s+/g, ' '));
        if (!/4096 × 4096 \(KTX2, (ASTC|BC7|ETC2|RGBA|compressed|uncompressed)[^)]* here\)/.test(cardText) || !/Its textures are KTX2 \(compressed\): all kept compressed on the GPU, \d+(\.\d)? MB with their mipmaps\./.test(cardText)) out.push('its card: ' + cardText.slice(0, 700));
        await ss(`(select(''), 0)`);
      }
    }
    // what is only looked at is read at most 4,096 px whatever the kind (the viewer's Add card, here: maxTexView), what is
    // written at the kind's own size
    if (made) {
      const b2 = Buffer.from(await ss(`(() => { const u = new Uint8Array(window.__ktx.glb); let s = ''; for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode.apply(null, u.subarray(i, i + 8192)); return btoa(s); })()`), 'base64');
      await kp.route('**/scenes/test/models/quad2.glb*', route => route.fulfill({ body: b2, contentType: 'model/gltf-binary' }));
      const v = await ss(`(async () => {
        setFiles(STU.files.concat({ path: 'models/quad2.glb', bytes: 1, at: 6, kind: 'model' }));
        const L = CONV.load, seen = []; CONV.load = o => { seen.push(o.maxTex); return L(o); };
        let got = null, w = 0;
        try { got = await vwLoad({ kind: 'add', path: 'models/quad2.glb' }); got.root.traverse(o => { if (o.isMesh && o.material.map) w = o.material.map.image.width; }); } finally { CONV.load = L; if (got) vwFreeGot(got); }
        const was = localStorage.getItem('studioTexKind'); localStorage.setItem('studioTexKind', 'img2');
        const two = [maxTexNow(), maxTexView()]; if (was === null) localStorage.removeItem('studioTexKind'); else localStorage.setItem('studioTexKind', was);
        return { seen, w, kind: [texKind(), maxTexNow(), maxTexView()], two };
      })()`);
      if (JSON.stringify(v) !== '{"seen":[4096],"w":4096,"kind":["ktx8",8192,4096],"two":[2048,2048]}') out.push('the viewer\'s reading at most 4,096 px: ' + JSON.stringify(v));
    }
    // the Upload pane: the Textures row, KTX2 up to 8k on, its line; JPEG/PNG up to 4k pressed and kept on this device; back
    await ss(`(X.tab = 'upload', renderPanes(), 0)`);
    const pane = () => kp.evaluate(() => document.querySelector('#pane-upload').textContent.replace(/\s+/g, ' '));
    const p0 = await pane();
    if (!/Compressed \(KTX2\), up to 8k/.test(p0) || !/Compressed: textures stay compressed on a headset's GPU \(ASTC on a Quest, a quarter of the memory of JPEG or PNG\), so they may be 8,192 px/.test(p0)) out.push('the Upload pane\'s Textures row: ' + p0.slice(0, 800));
    const on = () => kp.evaluate(() => [...document.querySelectorAll('#pane-upload [data-act="up:tex"]')].map(b => b.dataset.v + ':' + (b.classList.contains('on') || b.getAttribute('aria-pressed') === 'true')));
    await kp.click('#pane-upload [data-act="up:tex"][data-v="img4"]');
    const k1 = await ss(`[texKind(), maxTexNow(), ktxNow(), localStorage.getItem('studioTexKind'), texKindWords()]`), b1 = await on();
    if (JSON.stringify(k1.slice(0, 4)) !== '["img4",4096,null,"img4"]' || k1[4] !== 'textures JPEG/PNG, at most 4,096 px' || !b1.includes('img4:true')) out.push('JPEG/PNG up to 4k: ' + JSON.stringify([k1, b1]));
    await kp.click('#pane-upload [data-act="up:tex"][data-v="ktx4"]');
    const k2 = await ss(`[texKind(), maxTexNow(), localStorage.getItem('studioTexKind'), texKindWords()]`);
    if (JSON.stringify(k2) !== '["ktx4",4096,"ktx4","textures compressed (KTX2), at most 4,096 px"]') out.push('KTX2 up to 4k: ' + JSON.stringify(k2));
    await kp.click('#pane-upload [data-act="up:tex"][data-v="ktx8"]');
    if (await ss(`localStorage.getItem('studioTexKind')`) !== null) out.push('KTX2 up to 8k (the default) not stored as the default');
    // a pretend headset session: JPEG/PNG at most 2,048 px whatever this device chose, no KTX2, and the words say why
    await ss(`(localStorage.setItem('studioTexKind', 'ktx4'), 0)`);
    const h = await ss(`(() => { const was = XR.on; XR.on = true; try { return [texKind(), maxTexNow(), ktxNow(), texKindWords(), texLine()]; } finally { XR.on = was; } })()`);
    if (JSON.stringify(h.slice(0, 3)) !== '["img2",2048,null]' || h[3] !== 'textures JPEG/PNG, at most 2,048 px: compressed (KTX2) textures are made on a laptop or desktop' || !/compressed \(KTX2\) textures are made on a laptop or desktop page/.test(h[4])) out.push('in a headset session: ' + JSON.stringify(h));
    await ss(`(localStorage.removeItem('studioTexKind'), 0)`);
    bad(out);
  });
  await kp.close();
});

// The studio's shapes, empties, locks, the scene's settings and the lobby hook (tools/studio/SPEC.md, "Shapes and
// empties", "Locked in place", "The scene's settings"), on a page of its own at the test scene: the Add pane's four shapes
// and an empty, a shape's card (its kind, look, colour, size; page and headset); pixels read back from renders: a shape that
// hides things hides an object behind it (the stage behind shows there) and one in its colour draws it; a sound following
// an empty (as it moves, the cards on both sides, a cube hiding the empty silencing it); Lock in place refusing every way
// (the card's buttons, the Delete key, the page's arrows, a pretend headset's grip, both grips, a corner, Hold it, a group
// with a locked member saying which, an object with a locked cut-out not deleted) and Unlock, one Undo step each; the
// scene's settings rows (page and headset) and the shell's hooks told (stubbed) at a pretend station, away, for another
// scene and when the studio goes; the lobby hook forgetting what was seen; the state and layout.json with all of it
block('studio shapes', async () => {
  const sp = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  sp.on('pageerror', e => errors.push('studio shapes: ' + (e.stack || e.message)));
  sp.on('console', m => { if (m.type() === 'error' && !/404|Failed to load resource/.test(m.text())) errors.push('studio shapes: ' + m.text()); });
  const ss = s => sp.evaluate(s => HOST.cur.peek(s), s);
  const until = (src, ms) => sp.waitForFunction(src => HOST.cur.peek(src), src, { timeout: ms || 20000 }).then(() => true, () => false);
  const bad = list => { if (list.length) errors.push(...list.map(b => 'studio shapes: ' + b)); };
  // (in the page: the scene drawn from a camera of its own and read back where scene points land, the items named hidden
  // for that drawing and nothing of editing drawn; the hooks the shell would be told, recorded)
  const HELP = `window.__sh = window.__sh || {
    shot: (eye, tgt, pts, hide) => {
      const W = 320, H = 200, r = GL.renderer, rt = new THREE.WebGLRenderTarget(W, H), cam = new THREE.PerspectiveCamera(60, W / H, 0.02, 200);
      itemsStep(0, performance.now()); GL.world.updateMatrixWorld(true);
      cam.position.copy(GL.items.localToWorld(new THREE.Vector3(...eye))); cam.lookAt(GL.items.localToWorld(new THREE.Vector3(...tgt))); cam.updateMatrixWorld();
      const hid = [GL.edit, GL.selBox, GL.hoverBox, GL.tc].filter(Boolean).concat([...STU.items.values()].filter(i => (i.kind !== 'o' && i.kind !== 'p') || (hide || []).includes(i.id)).map(i => i.holder));
      const keep = hid.map(o => o.visible);
      hid.forEach(o => { o.visible = false; });
      const q0 = GL.camera.quaternion.clone(); GL.camera.quaternion.copy(cam.quaternion); updateLight(false);   // (lit from this camera: the page's own moves only in its frames, which come seconds apart on a slow machine)
      r.setRenderTarget(rt); r.render(GL.scene, cam); GL.camera.quaternion.copy(q0); updateLight(false);
      const px = pts.map(p => { const v = GL.items.localToWorld(new THREE.Vector3(...p)).project(cam), b = new Uint8Array(4); r.readRenderTargetPixels(rt, Math.round((v.x + 1) / 2 * W), Math.round((v.y + 1) / 2 * H), 1, 1, b); return [b[0], b[1], b[2]]; });
      r.setRenderTarget(null); hid.forEach((o, i) => { o.visible = keep[i]; }); rt.dispose();
      return px;
    },
  }`;
  const dpx = (a, b) => Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) + Math.abs(a[2] - b[2]);
  // (the shell's two hooks, recorded instead: only those methods replaced, whatever else the shell keeps on them)
  const hooks = `(window.__hk = [], HOST.collab.hideOthers = v => window.__hk.push(['hide', v]), HOST.occlusion = HOST.occlusion || {}, HOST.occlusion.scene = v => window.__hk.push(['occ', v]), 0)`;
  const hk = n => sp.waitForFunction(n => window.__hk.length >= n, n, { timeout: 15000 }).then(() => true, () => false);
  await step('studio shapes: the Add pane\'s shapes and empty, a shape\'s card (kind, look, colour, size, page and headset), the arrows sizing it per axis, the Items pane, one Undo step each', async () => {
    await sp.goto(base + 'index.html#studio&scenes=tools/studio/test/scenes&scene=test&edit');
    await sp.waitForFunction(() => typeof HOST !== 'undefined' && HOST.curKey === 'studio' && HOST.cur && HOST.cur.collab.scene(), null, { timeout: 60000 });
    if (!await until(`STUDIO.ready() && !!STU.items.get('box001').model`, 120000)) { errors.push('studio shapes: the test scene did not load'); return; }
    await ss(`(${HELP}, ${hooks}, X.tab = 'add', renderPanes(), 0)`);
    const out = [];
    // (each placed is selected, its card shown: the Add pane again for the next)
    for (const k of ['shape:cube', 'shape:sphere', 'shape:cylinder', 'shape:plane', 'empty']) { await ss(`(X.tab = 'add', renderPanes(), 0)`); await sp.click(`#pane-add [data-id="${k}"]`); }
    const r = await ss(`(() => {
      const ps = [...STU.items.values()].filter(i => i.kind === 'p'), es = [...STU.items.values()].filter(i => i.kind === 'e');
      STUDIO.ids = { box: ps[0].id, ball: ps[1].id, cyl: ps[2].id, plane: ps[3].id, emp: es[0].id };
      return { n: [ps.length, es.length, UNDO.length], recs: ps.map(i => [i.rec.name, i.rec.shape, i.rec.size.join(), i.rec.colour, i.rec.look, i.rec.p[1], i.look.mesh.geometry.type]),
        e: es.map(i => [i.rec.name, i.rec.p[1], JSON.stringify(i.rec.q), i.holder.visible]), sel: STU.sel === es[0].id };
    })()`);
    if (JSON.stringify(r.n) !== '[4,1,5]' || !r.sel) out.push('the Add pane\'s shapes and empty: ' + JSON.stringify(r));
    if (JSON.stringify(r.recs) !== JSON.stringify([['Box 2', 'cube', '0.5,0.5,0.5', '#c9d1dc', 'colour', 0.25, 'BoxGeometry'], ['Ball', 'sphere', '0.5,0.5,0.5', '#c9d1dc', 'colour', 0.25, 'SphereGeometry'], ['Cylinder', 'cylinder', '0.5,1,0.5', '#c9d1dc', 'colour', 0.5, 'CylinderGeometry'], ['Plane', 'plane', '1,1,0.01', '#c9d1dc', 'colour', 0.5, 'PlaneGeometry']]))
      out.push('the shapes placed: ' + JSON.stringify(r.recs));
    if (JSON.stringify(r.e) !== JSON.stringify([['Empty', 1.2, '[0,0,0,1]', true]])) out.push('the empty placed: ' + JSON.stringify(r.e));
    // the shape's card on the page: its colour (a swatch), its look, its kind, its size per side and every side
    await ss(`(select(STUDIO.ids.box), X.tab = 'item', renderPanes(), 0)`);
    const u0 = await ss('UNDO.length');
    const card = (await sp.textContent('#pane-item')).replace(/\s+/g, ' ');
    if (!/Shape.*Cube.*Sphere.*Cylinder.*Plane/.test(card) || !/Hides things/.test(card) || !/Light grey/.test(card) || !/Lock in place/.test(card) || !(await sp.$('#pane-item [data-id="colour:#ff5a4b"] .stu-sw'))) out.push('the shape\'s card: ' + card.slice(0, 500));
    await sp.click('#pane-item [data-id="colour:#ff5a4b"]');
    await sp.click('#pane-item [data-id="look:hide"]');
    await sp.click('#pane-item [data-id="pgrow:1:+"]');
    await sp.click('#pane-item [data-id="psize:2"]');
    const c = await ss(`(() => { const i = STU.items.get(STUDIO.ids.box); return [i.rec.colour, i.rec.look, i.rec.size.join(), UNDO.length, i.look.mesh.material.colorWrite, i.look.mesh.renderOrder, '#' + i.look.fill.material.color.getHexString()]; })()`);
    if (JSON.stringify(c) !== JSON.stringify(['#ff5a4b', 'hide', '1,1.2,1', u0 + 4, false, -1, '#ff5a4b'])) out.push('the card\'s colour, look and size: ' + JSON.stringify(c));
    await sp.click('#pane-item [data-id="pshape:cylinder"]');
    const k = await ss(`(() => { const i = STU.items.get(STUDIO.ids.box); return [i.rec.shape, i.look.mesh.geometry.type, i.rec.size.join()]; })()`);
    if (JSON.stringify(k) !== '["cylinder","CylinderGeometry","1,1.2,1"]') out.push('another kind of shape: ' + JSON.stringify(k));
    await ss('(undo(), undo(), undo(), undo(), undo(), 0)');
    const back = await ss(`(() => { const i = STU.items.get(STUDIO.ids.box); return JSON.stringify([i.rec.shape, i.rec.colour, i.rec.look, i.rec.size]); })()`);
    if (back !== '["cube","#c9d1dc","colour",[0.5,0.5,0.5]]') out.push('Undo did not take the card\'s changes back one at a time: ' + back);
    // the page's arrows size a shape per axis (in its own frame)
    const tc = await ss(`(() => {
      const i = STU.items.get(STUDIO.ids.box), u = UNDO.length;
      select(i.id); tcSetMode('scale'); const on = GL.tc.object === i.holder, space = GL.tc.space;
      GL.tc.dispatchEvent({ type: 'dragging-changed', value: true }); i.holder.scale.set(1, 0.5, 2); GL.tc.dispatchEvent({ type: 'objectChange' }); GL.tc.dispatchEvent({ type: 'dragging-changed', value: false });
      tcSetMode('translate');
      return [on, space, i.rec.size.join(), UNDO.length - u];
    })()`);
    if (JSON.stringify(tc) !== '[true,"local","1,0.5,2",1]') out.push('the page\'s arrows sizing a shape: ' + JSON.stringify(tc));
    // the Items pane lists shapes and empties
    await ss(`(X.tab = 'items', renderPanes(), 0)`);
    const items = (await sp.textContent('#pane-items')).replace(/\s+/g, ' ');
    if (!/Shapes.*Box 2.*Ball.*Cylinder.*Plane.*Empties.*Empty/.test(items) || !/4 shapes · 1 empties/.test(items)) out.push('the Items pane: ' + items.slice(0, 500));
    // the headset's card: the same rows, a colour pressed by its button
    const xr = await ss(`(() => {
      XR.on = true;
      const draw = () => { for (const P of XR.panels) { P.last = ''; P.t = -1e9; panelTick(P, performance.now() + 1e6); } };
      const ids = new Set(), press = id => { for (let off = 0; off < 5000; off += 150) { X.scroll.item = off; draw(); const q = XR.main.regions.find(z => z.id === id); if (q && q.fn) { q.fn(); X.scroll = {}; draw(); return true; } } X.scroll = {}; return false; };
      select(STUDIO.ids.ball); X.tab = 'item';
      for (let off = 0; off < 5000; off += 150) { X.scroll.item = off; draw(); for (const q of XR.main.regions) ids.add(q.id); }
      X.scroll = {};
      const miss = ['lock', 'pshape:cube', 'pshape:plane', 'look:colour', 'look:hide', 'colour:#46d9ff', 'pgrow:0:+', 'psize:2', 'turn', 'floor', 'mkgroup', 'hold', 'dup', 'del'].filter(i => !ids.has(i));
      const pr = press('colour:#46d9ff'), col = STU.items.get(STUDIO.ids.ball).rec.colour;
      XR.on = false; X.tab = 'scene'; renderPanes();
      return { miss, pr, col };
    })()`);
    if (xr.miss.length || !xr.pr || xr.col !== '#46d9ff') out.push('the headset\'s shape card: ' + JSON.stringify(xr));
    bad(out);
  });
  await step('studio shapes: pixels: a shape that hides things hides an object behind it (the stage behind it shows there), one in its colour draws it, and with editing on the first is its opaque edges alone and still hides (v131: no fill)', async () => {
    const out = [];
    // the box (box001, 0.5 m at [-1, 0.25, -2]) seen from in front; a hiding box 0.6 m across put between, 1 m in front of it
    const id = await ss(`(() => { const id = addShape('cube'); setRec(id, { p: [-1, 0.3, -1], size: [0.6, 0.6, 0.6], look: 'hide' }); setRec('box001', { anim: 'off' }); setEdit(false); return id; })()`);
    if (!await until(`STU.items.get('${id}').a > 0.99 && STU.items.get('box001').a > 0.99`, 10000)) out.push('the shapes did not fade in');
    // (seen a little upwards: the sky behind the box, not the floor's grid)
    const eye = [-1, 0.2, 1.5], tgt = [-1, 0.4, -1.75], pt = [[-1, 0.4, -1.75]];
    const others = await ss(`[...STU.items.values()].filter(i => (i.kind === 'o' || i.kind === 'p') && i.id !== 'box001' && i.id !== '${id}').map(i => i.id)`);
    const [box] = await ss(`window.__sh.shot(${JSON.stringify(eye)}, ${JSON.stringify(tgt)}, ${JSON.stringify(pt)}, ${JSON.stringify(others.concat(id))})`);
    const [none] = await ss(`window.__sh.shot(${JSON.stringify(eye)}, ${JSON.stringify(tgt)}, ${JSON.stringify(pt)}, ${JSON.stringify(others.concat(id, 'box001'))})`);
    const [hid] = await ss(`window.__sh.shot(${JSON.stringify(eye)}, ${JSON.stringify(tgt)}, ${JSON.stringify(pt)}, ${JSON.stringify(others)})`);
    if (dpx(box, none) < 40) out.push('the box does not show in the view: ' + JSON.stringify([box, none]));
    if (dpx(hid, none) > 12) out.push('a shape that hides things did not hide the box behind it (the stage should show): ' + JSON.stringify({ box, none, hid }));
    await ss(`(setRec('${id}', { look: 'colour', colour: '#ff5a4b' }), 0)`);
    const [col] = await ss(`window.__sh.shot(${JSON.stringify(eye)}, ${JSON.stringify(tgt)}, ${JSON.stringify(pt)}, ${JSON.stringify(others)})`);
    if (!(col[0] > col[1] + 40 && col[0] > col[2] + 40)) out.push('a shape in red did not draw red: ' + JSON.stringify(col));
    // (v131: while editing its edges only, opaque, and an unseen fill for the pointer; it still hides)
    const ed = await ss(`(setRec('${id}', { look: 'hide' }), setEdit(true), itemsStep(0, performance.now()), (L => [L.fill.material.visible, L.line.visible, L.mesh.visible, L.line.material.transparent, pickables().includes(L.mesh)])(STU.items.get('${id}').look))`);
    if (JSON.stringify(ed) !== '[false,true,true,false,true]') out.push('a shape that hides things while editing: not its opaque edges alone (it still hides, pointable): ' + JSON.stringify(ed));
    const [edPx] = await ss(`window.__sh.shot(${JSON.stringify(eye)}, ${JSON.stringify(tgt)}, ${JSON.stringify(pt)}, ${JSON.stringify(others)})`);
    if (dpx(edPx, none) > 12) out.push('editing, a shape that hides things did not hide the box behind it (its fill drawn?): ' + JSON.stringify({ edPx, none }));
    await ss(`(deleteItem('${id}'), 0)`);
    bad(out);
  });
  await step('studio shapes: a sound follows an empty (as it moves; the cards on both sides; picked by pointing), a cube hiding the empty silences it, an empty is drawn only while editing', async () => {
    const r = await ss(`(() => {
      const out = [], e = STUDIO.ids.emp, snd = addSound('tone.wav');
      select(snd); itemAct('followPick');
      pressItem(e);   // (the pointer on the empty, picking what the sound follows)
      const sr = STU.items.get(snd).rec;
      if (sr.on !== e || STUDIO.follow(snd).d > 0.001) out.push('the sound did not follow the empty: ' + JSON.stringify([sr, STUDIO.follow(snd)]));
      setRec(e, { p: [2, 1.5, -1], q: [0, 0.7071, 0, 0.7071] }); itemsStep(0, performance.now());
      const f = STUDIO.follow(snd);
      if (!f || f.d > 0.001) out.push('the sound did not follow the empty as it moved: ' + JSON.stringify(f));
      select(snd); X.tab = 'item'; renderPanes();
      const sc = document.querySelector('#pane-item').textContent.replace(/\\s+/g, ' ');
      if (!/Follows.*Empty/.test(sc) || /Bone/.test(sc)) out.push('the sound\\'s card: ' + sc.slice(0, 400));
      select(e); renderPanes();
      const ec = document.querySelector('#pane-item').textContent.replace(/\\s+/g, ' ');
      if (!/Followed by.*tone/i.test(ec)) out.push('the empty\\'s card: ' + ec.slice(0, 400));
      // a cube hiding the empty: the sound shown but not heard (its object hidden)
      const cb = addCube(); setRec(cb, { p: [5, 1, 5], hide: [e] });
      const sh = shownFor([5, 1.6, 5]);
      if (sh[e] || !sh[snd] || STU.items.get(snd).heard) out.push('a cube hiding the empty did not silence its sound: ' + JSON.stringify([sh[e], sh[snd], STU.items.get(snd).heard]));
      shownFor(null);
      // not editing: the empty is not drawn
      setEdit(false); itemsStep(0.5, performance.now()); itemsStep(0.5, performance.now());
      const vis = STU.items.get(e).holder.visible;
      setEdit(true); itemsStep(0.5, performance.now());
      if (vis || !STU.items.get(e).holder.visible) out.push('an empty is not drawn only while editing');
      deleteItem(cb); STUDIO.snd = snd;
      return out;
    })()`);
    bad(r);
  });
  await step('studio shapes: Lock in place refuses moving, turning, sizing and deleting every way (the card, the Delete key, the arrows, a pretend headset\'s grip, both grips, a corner, Hold it, a group with a locked member, an object with a locked cut-out) and Unlock gives them back, one Undo step each', async () => {
    const out = [];
    // the card's Lock button (one Undo step), the lock mark in the labels and the Items pane
    // (Undo keeps 30 steps: emptied first, so each count here is this step's own)
    await ss(`(UNDO.length = 0, select(STUDIO.ids.box), X.tab = 'item', renderPanes(), STUDIO.u0 = UNDO.length, 0)`);
    await sp.click('#pane-item [data-id="lock"]');
    const st = await ss(`(() => {
      const i = STU.items.get(STUDIO.ids.box); renderPanes(); updateExtraLabels();
      const dis = id => { const b = document.querySelector('#pane-item [data-id="' + id + '"]'); return !!b && b.disabled; };
      return { locked: i.rec.locked, undo: UNDO.length - STUDIO.u0, dis: ['turn', 'floor', 'psize:2', 'pgrow:0:+', 'del', 'tc:translate'].map(dis), colour: dis('colour:#ff5a4b'), un: document.querySelector('#pane-item [data-id="lock"]').textContent,
        line: /Locked in place: it does not move, turn, size or go/.test(document.querySelector('#pane-item').textContent), label: LBL.extra[1].txt, tc: !!GL.tc.object };
    })()`);
    if (st.locked !== true || st.undo !== 1 || st.dis.some(d => !d) || st.colour || !/Unlock/.test(st.un) || !st.line || st.tc) out.push('locking from the card: ' + JSON.stringify(st));
    if (!/🔒 Box 2/.test(JSON.stringify(st.label))) out.push('the selection\'s label has no lock mark: ' + JSON.stringify(st.label));
    // every way of moving or deleting it refused, the record untouched
    await sp.keyboard.press('Delete');
    const r = await ss(`(() => {
      const out = [], i = STU.items.get(STUDIO.ids.box), rec0 = JSON.stringify(i.rec), u = UNDO.length;
      for (const a of ['turn', 'floor', 'del']) itemAct(a);
      itemAct('psize', 2); itemAct('pgrow', '0:0.1'); deleteItem(i.id); itemAct('hold');
      if (!STU.items.has(i.id) || JSON.stringify(i.rec) !== rec0 || UNDO.length !== u || XR.hold) out.push('the card\\'s actions or Delete moved, sized or deleted it: ' + JSON.stringify([STU.items.has(i.id), i.rec, UNDO.length - u]));
      if (!STU.lockSaid || STU.lockSaid.id !== i.id) out.push('the refusal was not said');
      tcAttach(); if (GL.tc.object) out.push('the arrows are on a locked shape');
      // a pretend headset: the grip, a corner and Hold it refused (a buzz), nothing carried
      XR.on = true; XR.clear = true; GL.world.updateMatrixWorld(true);
      const ctl = (c, p) => { c.src = { targetRayMode: 'tracked-pointer', handedness: 'right', gamepad: null }; c.g.visible = true; c.g.matrix.compose(new THREE.Vector3(...p), new THREE.Quaternion(), new THREE.Vector3(1, 1, 1)); c.o.setFromMatrixPosition(c.g.matrix); };
      const [a, b] = XR.ctrls, w = i.holder.getWorldPosition(new THREE.Vector3());
      ctl(a, [w.x, w.y, w.z + 0.4]); a.hover = { kind: 'item', id: i.id }; xrGrab(a, true);
      ctl(b, [w.x + 0.3, w.y, w.z + 0.4]); b.hover = { kind: 'item', id: i.id }; xrGrab(b, true);
      if (a.grab || b.grab || i.carry) out.push('the grips took a locked shape');
      xrGrab(a, false); xrGrab(b, false);
      a.hover = { kind: 'item', id: i.id, corner: 7 }; xrGrab(a, true);
      if (a.grab) out.push('a corner took a locked shape');
      xrGrab(a, false);
      XR.hold = i.id; a.hover = null; xrGrab(a, true);
      if (a.grab) out.push('Hold it carried a locked shape');
      xrGrab(a, false); XR.on = false; XR.hold = '';
      if (JSON.stringify(i.rec) !== rec0 || UNDO.length !== u) out.push('the headset moved it: ' + JSON.stringify(i.rec));
      // a group with a locked member: it does not move, and says which; an unlocked one moves
      const e = STUDIO.ids.emp; select(e); itemAct('mkgroup'); groupToggle(STU.gpick.id, i.id); const g = STU.gpick.id; gpickEnd();
      const gp0 = JSON.stringify(STU.items.get(e).rec.p);
      select(g); itemAct('turn'); itemAct('size', 2); deleteItem(g);
      if (!STU.items.has(g) || JSON.stringify(STU.items.get(e).rec.p) !== gp0) out.push('a group with a locked member moved or went');
      if (!/^Box 2 is locked in place: the group does not move/.test(lockLine(STU.items.get(g)))) out.push('the group\\'s card does not say which member is locked: ' + lockLine(STU.items.get(g)));
      XR.on = true; ctl(a, [w.x, w.y, w.z + 0.4]); a.hover = { kind: 'item', id: e }; select(''); xrGrab(a, true);
      if (a.grab) out.push('the grip took a group with a locked member');
      xrGrab(a, false); XR.on = false;
      // the group's own lock holds its members, even selected alone
      select(i.id); itemAct('lock'); select(g); itemAct('lock');
      const eq = JSON.stringify(STU.items.get(e).rec.q);
      select(e); itemAct('turn');
      if (JSON.stringify(STU.items.get(e).rec.q) !== eq) out.push('a member of a locked group turned');
      if (!/^Its group .* is locked in place/.test(lockLine(STU.items.get(e)))) out.push('a member\\'s card does not say its group is locked: ' + lockLine(STU.items.get(e)));
      select(g); itemAct('ungroup');
      if (!STU.items.has(g)) out.push('a locked group was ungrouped');
      itemAct('lock'); itemAct('turn');
      if (JSON.stringify(STU.items.get(e).rec.p) === gp0) out.push('the group unlocked did not turn');
      itemAct('ungroup');
      // an object with a locked cut-out is not deleted (the cut-out moves with it)
      select('box001'); itemAct('cut'); const x = STU.sel; itemAct('lock');
      select('box001'); deleteItem('box001');
      if (!STU.items.has('box001') || !/is locked in place: it cannot be deleted/.test(lockLine(STU.items.get('box001')))) out.push('an object with a locked cut-out was deleted, or it is not said: ' + lockLine(STU.items.get('box001')));
      select(x); itemAct('lock'); deleteItem(x);
      select(i.id); itemAct('lock');   // (the shape locked again, for its card's Unlock below)
      return out;
    })()`);
    // unlocked again from the card: it turns, one Undo step
    await ss(`(UNDO.length = 0, select(STUDIO.ids.box), X.tab = 'item', renderPanes(), STUDIO.u1 = UNDO.length, 0)`);
    await sp.click('#pane-item [data-id="lock"]');
    await sp.click('#pane-item [data-id="turn"]');
    const un = await ss(`(() => { const i = STU.items.get(STUDIO.ids.box); return ['locked' in i.rec, UNDO.length - STUDIO.u1, JSON.stringify(i.rec.q) !== '[0,0,0,1]']; })()`);
    if (JSON.stringify(un) !== '[false,2,true]') out.push('Unlock from the card: ' + JSON.stringify(un));
    // the headset's card: Lock pressed there, the turn and Delete then not offered
    const xr = await ss(`(() => {
      XR.on = true;
      const draw = () => { for (const P of XR.panels) { P.last = ''; P.t = -1e9; panelTick(P, performance.now() + 1e6); } };
      const ids = () => { const s = new Set(); for (let off = 0; off < 5000; off += 150) { X.scroll.item = off; draw(); for (const q of XR.main.regions) s.add(q.id); } X.scroll = {}; return s; };
      select(STUDIO.ids.ball); X.tab = 'item'; X.scroll = {}; draw();
      let q = null;
      for (let off = 0; off < 5000 && !q; off += 150) { X.scroll.item = off; draw(); q = XR.main.regions.find(z => z.id === 'lock'); }
      if (q) q.fn();
      X.scroll = {};
      const s = ids(), r = [!!q, STU.items.get(STUDIO.ids.ball).rec.locked, s.has('turn'), s.has('del'), s.has('lock'), s.has('dup')];
      itemAct('lock'); XR.on = false; X.tab = 'scene'; renderPanes();
      return r;
    })()`);
    if (JSON.stringify(xr) !== '[true,true,false,false,true,true]') out.push('the headset\'s Lock: ' + JSON.stringify(xr));
    bad(out.concat(r));
  });
  await step('studio shapes: the scene\'s settings (page and headset rows, one Undo step each) tell the shell to hide the other circles at this studio\'s circle and how the real world hides the scene, and stop when away, for another scene and when the studio goes', async () => {
    const out = [];
    await ss(`(${hooks}, UNDO.length = 0, X.tab = 'scene', renderPanes(), STUDIO.u2 = UNDO.length, 0)`);
    const txt = (await sp.textContent('#pane-scene')).replace(/\s+/g, ' ');
    if (!/Other circles.*Shown.*Hidden/.test(txt) || !/Real world hides the scene.*As each headset has it.*Always.*Never/.test(txt) || !/Floor grid.*Shown.*Hidden/.test(txt)) out.push('the Scene pane\'s settings rows: ' + txt.slice(0, 500));
    await sp.click('#pane-scene [data-id="set:others:hidden"]');
    await sp.click('#pane-scene [data-id="set:real:always"]');
    await hk(1);
    const s1 = await ss(`[JSON.stringify(STU.settings), UNDO.length - STUDIO.u2 + (UNDO.every(l => l.length === 1 && l[0].kind === 'set') ? 0 : 10), JSON.stringify(window.__hk), unsaved()]`);
    // (outside a room: no circles to hide; the real world: always)
    if (s1[0] !== '{"others":"hidden","real":"always"}' || s1[1] !== 2 || s1[2] !== '[["occ","depth"]]' || !s1[3]) out.push('the settings set outside a room: ' + JSON.stringify(s1));
    // at a pretend station of the studio: the other circles hidden; away: both back; Never; the device's own
    await ss(`(STUDIO.live = HOST.collab.live, HOST.collab.live = () => ({ id: 'st9', story: 'studio' }), 0)`);
    await hk(2);
    await ss(`(HOST.room = HOST.room || {}, STUDIO.away = HOST.room.away, HOST.room.away = () => true, 0)`);
    await hk(4);
    await ss(`(HOST.room.away = STUDIO.away, setSetting('real:never'), 0)`);
    await hk(6);
    await ss(`(setSetting('real:device'), setSetting('others:shown'), 0)`);
    await hk(8);
    const s2 = await ss(`JSON.stringify(window.__hk)`);
    if (s2 !== '[["occ","depth"],["hide",true],["hide",false],["occ",null],["hide",true],["occ","off"],["hide",false],["occ",null]]') out.push('the hooks at a station, away and back: ' + s2);
    // Undo takes the settings back (one step each)
    await ss(`(undo(), 0)`); await hk(9);
    const s3 = await ss(`[JSON.stringify(STU.settings), JSON.stringify(window.__hk.slice(8))]`);
    if (s3[0] !== '{"others":"hidden","real":"device"}' || s3[1] !== '[["hide",true]]') out.push('Undo of a setting: ' + JSON.stringify(s3));
    // the floor grid (v156; the owner: "add an option to hide the blue studio floor grid for a studio scene"): written only
    // when hidden, the stage's grid and origin mark not drawn (its floor and sky still), Undo brings it back; and a camera
    // (camera mode or the desktop preview camera) shows no editing, whatever this device's Edit
    await ss(`(STUDIO.sg = JSON.stringify(STU.settings), setSetting('grid:hidden'), 0)`);
    await sp.waitForTimeout(400);
    const g1 = await ss(`(() => { const G = GL.sets.stage, c = G.group.children; G.setAlpha(1); G.update({ stage_floor: 1, stage_grid: 0 }); const d = [c[1].visible, c[2].visible, c[0].visible]; return [JSON.stringify(STU.settings), JSON.stringify(normSettings({ others: 'shown', real: 'device', grid: 'shown' })), normSettings({ grid: 'x' }), d]; })()`);
    if (g1[0] !== '{"others":"hidden","real":"device","grid":"hidden"}' || g1[1] !== '{"others":"shown","real":"device"}' || g1[2] !== null || g1[3].join() !== 'false,false,true') out.push('the floor grid hidden: ' + JSON.stringify(g1));
    const gw = await ss(`(() => { const G = GL.sets.stage; return G.group.visible ? [G.group.children[1].visible, G.group.children[2].visible] : 'stage not shown'; })()`);
    if (Array.isArray(gw) && gw.join() !== 'false,false') out.push('the floor grid hidden in the frame: ' + JSON.stringify(gw));
    await ss(`(undo(), 0)`);
    await sp.waitForTimeout(400);
    const g2 = await ss(`[JSON.stringify(STU.settings) === STUDIO.sg, GL.sets.stage.group.visible ? GL.sets.stage.group.children[1].visible : true]`);
    if (!g2[0] || !g2[1]) out.push('the floor grid back by Undo: ' + JSON.stringify(g2));
    const cm = await ss(`(() => { const was = HOST.collab.cameraMode; const a = editOn(); HOST.collab.cameraMode = () => true; const b = editOn(); HOST.collab.cameraMode = was; return [a, b, editOn()]; })()`);
    if (!cm[0] || cm[1] || !cm[2]) out.push('a camera shows no editing: ' + JSON.stringify(cm));
    // the headset's Scene pane: the same rows, one pressed
    const xr = await ss(`(() => {
      XR.on = true;
      const draw = () => { for (const P of XR.panels) { P.last = ''; P.t = -1e9; panelTick(P, performance.now() + 1e6); } };
      X.tab = 'scene'; let q = null;
      for (let off = 0; off < 5000 && !q; off += 150) { X.scroll.scene = off; draw(); q = XR.main.regions.find(z => z.id === 'set:real:never'); }
      const all = q ? ['set:others:shown', 'set:others:hidden', 'set:real:device', 'set:real:always'].every(id => XR.main.regions.some(z => z.id === id)) : false;
      if (q) q.fn();
      X.scroll = {}; XR.on = false; renderPanes();
      return [!!q, all, STU.settings.real];
    })()`);
    if (JSON.stringify(xr) !== '[true,true,"never"]') out.push('the headset\'s settings rows: ' + JSON.stringify(xr));
    // not editing: no rows
    const ne = await ss(`(setEdit(false), renderPanes(), [/Other circles/.test(document.querySelector('#pane-scene').textContent), setEdit(true)][0])`);
    if (ne) out.push('the settings rows show while not editing');
    await ss(`(HOST.collab.live = STUDIO.live, 0)`);
    if (!await hk(11)) out.push('the hooks after leaving the pretend station: ' + await ss('JSON.stringify(window.__hk)'));
    bad(out);
  });
  await step('studio shapes: the lobby hook forgets what this device has seen (a cube that stays, an animation started when shown starts again) and writes nothing to the room', async () => {
    const r = await ss(`(() => {
      const out = [], b = STU.items.get('box001'), cb = addCube();
      setRec(cb, { p: [6, 1, 6], mode: 'stay', show: ['box001'] }); setRec('box001', { start: 'shown', anim: 'loop' });
      shownFor([6, 1.6, 6]); const t1 = b.shownAt; shownFor([0, 1.6, 9]);
      if (!STU.seen.has(cb) || !b.shown) out.push('the stay cube did not hold');
      const s0 = JSON.stringify(collabState());
      HOST.cur.lobby();
      const s1 = JSON.stringify(collabState());
      if (STU.seen.size || !(STU.lobbyAt > 0) || s0 !== s1) out.push('the lobby did not forget, or wrote to the state: ' + JSON.stringify([STU.seen.size, STU.lobbyAt, s0 === s1]));
      const sh = shownFor([0, 1.6, 9]);
      if (sh.box001) out.push('after the lobby the box waits for its cube again: ' + JSON.stringify(sh));
      const t0 = performance.now(); shownFor([6, 1.6, 6]);
      if (!(b.shownAt >= t0)) out.push('the box\\'s animation did not start again from its beginning: ' + JSON.stringify([t1, b.shownAt, t0]));
      shownFor(null); deleteItem(cb); setRec('box001', { start: 'always' });
      return out;
    })()`);
    bad(r);
  });
  await step('studio shapes: the state and layout.json carry shapes, empties, locks and the settings, and give them back; bad records ignored, limits kept, an older layout read as before', async () => {
    const r = await ss(`(() => {
      const out = [], J = JSON.stringify, same = () => { const a = J(collabState()); collabApply(JSON.parse(a)); return J(collabState()) === a; };
      const ball = STUDIO.ids.ball, e = STUDIO.ids.emp;
      select(ball); itemAct('lock'); setSetting('others:hidden');
      const s0 = collabState();
      if (!s0['p.' + ball] || !s0['e.' + e] || s0['p.' + ball].locked !== true || J(s0.settings) !== '{"others":"hidden","real":"never"}' || !same()) out.push('the state: ' + J(s0).slice(0, 500));
      // the room's: a new shape and empty taken; bad ones ignored (the items kept); settings bad (kept) or absent (a new scene's)
      const st = JSON.parse(J(s0));
      st['p.zz0001'] = { name: 'Wall', shape: 'plane', p: [0, 1, -3], size: [3, 2, 0.01], colour: '#FFFFFF', look: 'hide', locked: false };
      st['e.zz0002'] = { name: 'Here', p: [1, 1.7, -1], locked: true };
      collabApply(st);
      const w = STU.items.get('zz0001'), h = STU.items.get('zz0002');
      if (!w || w.rec.colour !== '#ffffff' || 'locked' in w.rec || !h || h.rec.locked !== true || !same()) out.push('the room\\'s shape and empty: ' + J([w && w.rec, h && h.rec]));
      const was = J(collabState()), b2 = JSON.parse(was);
      Object.assign(b2, { 'p.zz0001': { shape: 'cone', p: [0, 0, 0] }, 'p.zz0003': { p: [0, 0, 0], colour: 'red' }, 'e.zz0002': { p: [0, 0, 0], locked: 'yes' }, 'p.zz0004': { p: [0, 0, 0], size: 2 }, settings: { others: 'gone' } });
      collabApply(b2);
      if (J(collabState()) !== was) out.push('bad records or settings were taken: ' + J(collabState()).slice(0, 500));
      const b3 = JSON.parse(was); delete b3.settings; collabApply(b3);
      if (J(STU.settings) !== '{"others":"shown","real":"device"}') out.push('a state without settings did not give a new scene\\'s: ' + J(STU.settings));
      collabApply(JSON.parse(was));
      // limits: 200 shapes from the room at most
      const many = JSON.parse(was); for (let k = 0; k < 230; k++) many['p.m' + String(k).padStart(5, '0')] = { p: [k * 0.01, 0, 0] };
      collabApply(many);
      if (countOf('p') !== 200) out.push('the room\\'s shapes past 200 were taken: ' + countOf('p'));
      collabApply(JSON.parse(was));
      // layout.json: written and read back the same (Unsaved changes follows); a v118 layout reads as before; bad settings counted
      const L = layoutOut(), back = readLayout(JSON.parse(J(L)));
      if (!L.shapes.length || !L.empties.length || J(L.settings) !== '{"others":"hidden","real":"never"}' || back.bad || keyOf(back.items, back.settings) !== keyOf()) out.push('layout.json with shapes, empties and settings: ' + J([L.shapes.length, L.empties.length, L.settings, back.bad]));
      const old = readLayout({ studio: 1, objects: [{ id: 'aaa111', file: 'box.glb', p: [0, 0, 0] }] });
      if (old.bad || J(old.settings) !== '{"others":"shown","real":"device"}' || old.items.length !== 1) out.push('an older layout: ' + J(old));
      const bs = readLayout({ studio: 1, settings: { real: 'sometimes' }, shapes: [{ id: 'bbb222', p: [0, 0, 0], shape: 'cube' }, { id: 'bbb333', p: [0, 0, 0], look: 'glass' }], empties: [{ id: 'ccc444', p: [0, 1, 0] }], groups: [{ id: 'ggg555', items: ['bbb222', 'ccc444'] }] });
      if (bs.bad !== 2 || bs.items.length !== 3 || J(bs.settings) !== '{"others":"shown","real":"device"}') out.push('bad settings and a bad shape in a layout, a group of a shape and an empty: ' + J(bs));
      select(ball); itemAct('lock');
      return out;
    })()`);
    bad(r);
  });
  await step('studio shapes: the studio\'s hooks told off for another scene (a new scene\'s settings) and when the studio goes (the other circles shown, the real world as each headset has it)', async () => {
    await ss(`(${hooks}, setSetting('real:always'), 0)`);
    await hk(1);
    await ss(`(openScene('textures', 'pick'), 0)`);
    await hk(2);
    const sc = await ss(`[JSON.stringify(STU.settings), JSON.stringify(window.__hk)]`);
    if (sc[0] !== '{"others":"shown","real":"device"}' || sc[1] !== '[["occ","depth"],["occ",null]]') bad(['another scene\'s settings and the hooks: ' + JSON.stringify(sc)]);
    await until(`STU.listing === 'ok'`, 30000);
    await ss(`(setSetting('real:never'), 0)`);
    await hk(3);
    await sp.evaluate(() => HOST.go('flock'));   // (another page: the design room until v217, parked)
    await sp.waitForFunction(() => HOST.curKey === 'flock', null, { timeout: 60000 }).catch(() => {});
    const got = await sp.evaluate(() => JSON.stringify(window.__hk));
    if (!/\["hide",false\],\["occ",null\]\]$/.test(got)) bad(['the hooks when the studio went: ' + got]);
    await sp.close();
  });
});
// The studio's behaviours (tools/studio/SPEC.md, "Behaviours"), on a page of its own at the test scene, with a turned shape
// that looks, a ball that follows, an empty that keeps away and a cube that follows the ball put in for these steps, and a
// pretend head moved about (STU.head, and pretend others: BEH.fake), the clock held (behNow): each kind's pose against the
// head (its front to them, dist in front of them at its own height, at least dist away within its area, an item at its
// offset, not following its target's spin), never faster than its speed, home with nobody in range, the record never
// changed; nearest and first with several heads (another nearer by more than 0.3 m, kept until range + 0.5 m, ties by id,
// pages never counting); going on while selected (editing), resting while carried or paused and starting again from its place; a driver's samples
// drawn 120 ms behind them (on one page, by a pretend other device's effect); the cards' rows (page and headset, Follow an
// item... by pointing and by the list), one Undo step each; the state and layout.json, bad values refused, a group's copy
block('studio behaviours', async () => {
  const bp = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  bp.on('pageerror', e => errors.push('studio behaviours: ' + (e.stack || e.message)));
  bp.on('console', m => { if (m.type() === 'error' && !/404|Failed to load resource/.test(m.text())) errors.push('studio behaviours: ' + m.text()); });
  const ss = s => bp.evaluate(s => HOST.cur.peek(s), s);
  const until = (src, ms) => bp.waitForFunction(src => HOST.cur.peek(src), src, { timeout: ms || 20000 }).then(() => true, () => false);
  const bad = list => { if (list.length) errors.push(...list.map(b => 'studio behaviours: ' + b)); };
  // (in the page: the items these steps need, and frames run with the clock held: n frames of dt s, the pretend head moved
  // first; drawn: an item's drawn matrix; mid: its middle as drawn; front: which way its front faces (atan2 of x, z))
  const PUT = `(putItem('bhl001', 'p', norm('p', { name: 'Looker', shape: 'cube', p: [2, 0.5, -1], q: [0, 0.3827, 0, 0.9239], size: [0.4, 0.6, 0.2], behaviour: { kind: 'look' } })),
    putItem('bhf001', 'p', norm('p', { name: 'Ball', shape: 'sphere', p: [0, 0.5, -2], behaviour: { kind: 'follow', dist: 1 } })),
    putItem('bha001', 'e', norm('e', { name: 'Shy', p: [-2, 1.2, -2], behaviour: { kind: 'avoid', dist: 1.5, area: 2, speed: 1 } })),
    putItem('bhi001', 'p', norm('p', { name: 'Tail', shape: 'cube', p: [0.8, 0.25, -2], behaviour: { kind: 'item', target: 'bhf001', speed: 2 } })), select(''), 0)`;
  const HELP = `window.__bh = window.__bh || {
    T: 0, V: (...a) => new THREE.Vector3(...a),
    // (exact: the time others' samples are drawn at put right on the clock's 120 ms ago every frame, not eased to it)
    run: (n, dt, head, exact) => { const B = window.__bh, keep = behNow, sc = sceneClock; if (!B.T) B.T = performance.now(); if (head !== undefined) STU.head = head; behNow = () => B.T; sceneClock = () => B.T / 1000;
      const mids = {};
      try { for (let k = 0; k < n; k++) { B.T += dt * 1000; if (exact) BEH.rt.at = 0; behaveStep(dt, performance.now()); itemsStep(dt, performance.now()); for (const id of ['bhl001', 'bhf001', 'bha001', 'bhi001']) if (STU.items.has(id)) (mids[id] = mids[id] || []).push(B.mid(id)); } } finally { behNow = keep; sceneClock = sc; }
      return mids; },
    drawn: id => { const H = STU.items.get(id).holder; return H.matrixAutoUpdate ? new THREE.Matrix4().compose(H.position, H.quaternion, H.scale) : H.matrix.clone(); },
    placed: id => { const H = STU.items.get(id).holder; return new THREE.Matrix4().compose(H.position, H.quaternion, H.scale); },
    mid: id => { const it = STU.items.get(id); return (it.kind === 'o' && it.model ? it.proxy.position.clone() : new THREE.Vector3()).applyMatrix4(window.__bh.drawn(id)); },
    front: id => { const d = new THREE.Vector3(0, 0, 1).transformDirection(window.__bh.drawn(id)); return Math.atan2(d.x, d.z); },
    // the fastest a list of middles moved in a frame, along the floor
    fastest: L => Math.max(0, ...L.slice(1).map((p, k) => Math.hypot(p.x - L[k].x, p.z - L[k].z))),
    far: (a, b) => Math.max(...a.elements.map((v, i) => Math.abs(v - b.elements[i]))),
    ang: (a, b) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b))),
  }`;
  await step('studio behaviours: each kind against a pretend head moved about (look, follow, keep away, follow an item, not its spin), never faster than its speed, home with nobody in range, the record unchanged', async () => {
    await bp.goto(base + 'index.html#studio&scenes=tools/studio/test/scenes&scene=test&edit');
    await bp.waitForFunction(() => typeof HOST !== 'undefined' && HOST.curKey === 'studio' && HOST.cur && HOST.cur.collab.scene(), null, { timeout: 60000 });
    if (!await until(`STUDIO.ready() && !!STU.items.get('box001').model`, 120000)) { bad(['the test scene did not load']); return; }
    await ss(`(${HELP}, ${PUT}, 0)`);
    const r = await ss(`(() => {
      const B = window.__bh, o = [], recsOf = () => JSON.stringify(Object.fromEntries([...STU.items.values()].filter(it => it.id !== 'box001').map(it => [it.id, it.rec]))), recs = recsOf();
      // far away: nothing reacts, everything where it is placed (the pipeline on: a behaviour is in the scene)
      B.run(10, 1 / 30, [20, 1.6, 20, 0]);
      if (!STUDIO.behave('bhf001').base || ['bhl001', 'bhf001', 'bha001', 'bhi001'].some(id => STUDIO.behave(id).on || B.far(B.drawn(id), B.placed(id)) > 1e-9)) o.push('far away, something moved: ' + JSON.stringify(STUDIO.behave('bhf001')));
      // look: its front turns to the head (2.5 m to its right, along x), its middle where it is
      const m0 = B.mid('bhl001');
      B.run(120, 1 / 30, [4.5, 1.6, -1, 0]);
      const lk = STUDIO.behave('bhl001');
      if (lk.who !== 'me' || !lk.drive || Math.abs(B.front('bhl001') - Math.PI / 2) > 0.01 || B.mid('bhl001').distanceTo(m0) > 1e-6) o.push('look: ' + JSON.stringify([lk, B.front('bhl001'), B.mid('bhl001')]));
      // follow: comes to 1 m in front of the head (looking along -x), at its own height, turned to them, never faster than 0.6 m/s
      const fm = B.run(300, 1 / 30, [0.5, 1.6, -0.5, Math.PI / 2]).bhf001, fw = B.mid('bhf001');
      if (fw.distanceTo(B.V(-0.5, 0.5, -0.5)) > 0.01 || Math.abs(B.front('bhf001') - Math.PI / 2) > 0.01 || B.fastest(fm) > 0.6 / 30 + 1e-6) o.push('follow: ' + JSON.stringify([fw, B.front('bhf001'), B.fastest(fm)]));
      // an item following it: at its offset as they are placed, on the ball as drawn (before its motion); then the ball spins:
      // the tail stays put
      const want = B.drawn('bhf001').multiply(B.placed('bhf001').invert()).multiply(B.placed('bhi001')), got = B.drawn('bhi001');
      if (B.far(want, got) > 0.01) o.push('the item following the ball: ' + B.far(want, got));
      setRec('bhf001', { motion: { kind: 'spin', speed: 30 } });
      B.run(1, 1 / 30);
      const t0 = B.drawn('bhi001'), f0 = B.front('bhf001');
      B.run(15, 1 / 30);   // (half a second: a quarter turn)
      if (B.far(B.drawn('bhi001'), t0) > 1e-3 || Math.abs(B.ang(B.front('bhf001'), f0) - Math.PI / 2) > 0.01) o.push('the ball spinning: its tail moved, or the ball did not spin: ' + [B.far(B.drawn('bhi001'), t0), B.front('bhf001'), f0]);
      setRec('bhf001', { motion: undefined });
      // Faces: The item (v128): settled, the tail's middle where its offset on the ball puts it (as before) and its front to
      // the ball's middle, within a degree; As placed again, it turns back with the ball
      setRec('bhi001', { behaviour: { kind: 'item', target: 'bhf001', speed: 2, face: 'them' } });
      B.run(90, 1 / 30);
      const tw = B.drawn('bhf001').multiply(B.placed('bhf001').invert()).multiply(B.placed('bhi001')), tm = new THREE.Vector3().setFromMatrixPosition(tw), tg = B.mid('bhi001'), bb = B.mid('bhf001');
      if (tg.distanceTo(tm) > 1e-3 || B.ang(B.front('bhi001'), Math.atan2(bb.x - tg.x, bb.z - tg.z)) > Math.PI / 180) o.push('the tail facing the ball: ' + JSON.stringify([tg.distanceTo(tm), B.front('bhi001'), Math.atan2(bb.x - tg.x, bb.z - tg.z)]));
      setRec('bhi001', { behaviour: { kind: 'item', target: 'bhf001', speed: 2 } });
      B.run(90, 1 / 30);
      if (B.far(B.drawn('bhi001'), B.drawn('bhf001').multiply(B.placed('bhf001').invert()).multiply(B.placed('bhi001'))) > 0.01) o.push('the tail as placed again: ' + B.far(B.drawn('bhi001'), B.drawn('bhf001').multiply(B.placed('bhf001').invert()).multiply(B.placed('bhi001'))));
      // keep away: the head 0.36 m from its place: it goes to 1.5 m from the head, never more than 2 m from its place
      const am = B.run(240, 1 / 30, [-2.3, 1.6, -2.2, 0]).bha001, aw = B.mid('bha001'), h = B.V(-2.3, aw.y, -2.2), home = B.V(-2, aw.y, -2);
      if (aw.distanceTo(h) < 1.49 || aw.distanceTo(home) > 2 + 1e-6 || Math.abs(aw.y - 1.2) > 1e-9 || B.fastest(am) > 1 / 30 + 1e-6) o.push('keep away: ' + JSON.stringify([aw, aw.distanceTo(h), aw.distanceTo(home), B.fastest(am)]));
      // cornered: the head between its place and it, where pushing it on would take it past its area: the far side instead
      const hc = B.V(-2, 0, -2).lerp(B.V(aw.x, 0, aw.z), 0.5).setY(1.6);
      B.run(240, 1 / 30, hc.toArray());
      const ac = B.mid('bha001'), hd = Math.hypot(ac.x - hc.x, ac.z - hc.z);
      if (hd < 1.49 || ac.distanceTo(B.V(-2, ac.y, -2)) > 2 + 1e-6 || (ac.x - hc.x) * (aw.x - hc.x) + (ac.z - hc.z) * (aw.z - hc.z) > 0) o.push('keep away, cornered: ' + JSON.stringify([ac, hd]));
      // home once home is clear of the head (1.8 m from it, still within range)
      B.run(240, 1 / 30, [-2, 1.6, -0.2, 0]);
      if (STUDIO.behave('bha001').who !== 'me' || STUDIO.behave('bha001').on) o.push('keep away, home clear of them: ' + JSON.stringify(STUDIO.behave('bha001')));
      // nobody in range: home, the ball never faster than 0.6 m/s on the way
      const hm = B.run(300, 1 / 30, [20, 1.6, 20, 0]).bhf001;
      if (['bhl001', 'bhf001', 'bha001', 'bhi001'].some(id => STUDIO.behave(id).on || STUDIO.behave(id).who || B.far(B.drawn(id), B.placed(id)) > 1e-9) || B.fastest(hm) > 0.6 / 30 + 1e-6) o.push('home again: ' + JSON.stringify([STUDIO.behave('bhf001'), B.fastest(hm)]));
      // an object (its middle its model's): looks too
      setRec('box001', { behaviour: { kind: 'look', range: 5 } });
      const bm = B.mid('box001');
      B.run(120, 1 / 30, [-1, 1.6, 1, 0]);
      const bf = B.front('box001'), bw = Math.atan2(-1 - bm.x, 1 - bm.z);
      if (B.ang(bf, bw) > 0.01 || B.mid('box001').distanceTo(bm) > 1e-6) o.push('an object looking: ' + [bf, bw, B.mid('box001').distanceTo(bm)]);
      setRec('box001', { behaviour: undefined });
      B.run(200, 1 / 30, [20, 1.6, 20, 0]);
      if (recsOf() !== recs) o.push('a record changed');
      return o;
    })()`);
    bad(r);
  });
  await step('studio behaviours: who it reacts to with several heads: nearest (another nearer by more than 0.3 m takes over, kept until range + 0.5 m, ties by id), first (until they leave), this device driving only when it is the one; pages never count', async () => {
    const r = await ss(`(() => {
      const B = window.__bh, o = [], who = () => STUDIO.behave('bhl001').who;
      // (heads at a distance along +x from the looker's middle (2, -1); this device's own far away)
      const at = (d, z) => [2 + d, 1.6, z === undefined ? -1 : z];
      const fake = (list) => { BEH.fake = list.map(([id, d, ts]) => ({ id, p: at(d), yaw: 0, ts })); B.run(3, 1 / 30, [20, 1.6, 20, 0]); return who(); };
      const seq = [[[['a', 2, 1], ['b', 2.5, 1]], 'a'], [[['a', 2, 1], ['b', 1.8, 1]], 'a'], [[['a', 2, 1], ['b', 1.6, 1]], 'b'], [[['a', 5, 1], ['b', 3.3, 1]], 'b'], [[['a', 5, 1], ['b', 3.6, 1]], ''],
        [[['b', 2, 1], ['a', 2, 1]], 'a']];
      const got = seq.map(([l]) => fake(l));
      if (got.join() !== seq.map(s => s[1]).join()) o.push('nearest: ' + got.join());
      setRec('bhl001', { behaviour: { kind: 'look', who: 'first' } });
      const seqF = [[[], ''], [[['b', 2.5, 100]], 'b'], [[['b', 2.5, 100], ['a', 1, 200]], 'b'], [[['b', 3.4, 100], ['a', 1, 200]], 'b'], [[['b', 3.6, 100], ['a', 1, 200]], 'a'],
        [[['b', 2, 300], ['a', 1, 200]], 'a'], [[['b', 2, 300], ['a', 3.6, 200]], 'b'], [[], ''], [[['b', 2, 400], ['a', 2.5, 400]], 'a']];
      const gotF = seqF.map(([l]) => fake(l));
      if (gotF.join() !== seqF.map(s => s[1]).join()) o.push('first: ' + gotF.join());
      // this device's own head with another: driven here only while it is the one (nearest)
      setRec('bhl001', { behaviour: { kind: 'look' } });
      BEH.fake = [{ id: 'a', p: at(2), yaw: 0, ts: 1 }]; B.run(3, 1 / 30, at(1));
      const mine = STUDIO.behave('bhl001');
      BEH.fake = [{ id: 'a', p: at(0.5), yaw: 0, ts: 1 }]; B.run(3, 1 / 30, at(1));
      const theirs = STUDIO.behave('bhl001');
      if (mine.who !== 'me' || !mine.drive || mine.src !== 'me' || theirs.who !== 'a' || theirs.drive || theirs.src !== 'home') o.push('this device driving: ' + JSON.stringify([mine, theirs]));
      // a page with no head (Orbit view, no pretend head): nobody
      BEH.fake = null; STU.head = null; X.view = 'orbit';
      B.run(3, 1 / 30);
      if (['bhl001', 'bhf001', 'bha001'].some(id => STUDIO.behave(id).who)) o.push('a page with no head counted');
      B.run(200, 1 / 30, [20, 1.6, 20, 0]);
      return o;
    })()`);
    bad(r);
  });
  await step('studio behaviours: going on while selected (editing; its ghost where it is placed), resting while carried and while paused, starting again from its place; a driver\'s samples (a pretend other device\'s effect) drawn 120 ms behind them, home once they end', async () => {
    const r = await ss(`(() => {
      const B = window.__bh, o = [];
      setEdit(true); select('');
      B.run(150, 1 / 30, [0.5, 1.6, -0.5, Math.PI / 2]);
      if (!STUDIO.behave('bhf001').on) o.push('not following at first');
      select('bhf001'); B.run(2, 1 / 30);
      const s = STUDIO.behave('bhf001'), g = STUDIO.ghost('bhf001');
      if (!s.on || !s.drive || B.far(B.drawn('bhf001'), B.placed('bhf001')) < 0.05 || STUDIO.pose('bhf001').rests) o.push('selected, it did not go on: ' + JSON.stringify(s));
      if (!g || !g.shown || g.at.some((v, i) => Math.abs(v - B.placed('bhf001').elements[i]) > 1e-9)) o.push('selected and away from its place, no ghost there: ' + JSON.stringify(g));
      STU.items.get('bhf001').carry = {}; B.run(2, 1 / 30);
      if (STUDIO.behave('bhf001').on || STUDIO.behave('bhf001').drive || B.far(B.drawn('bhf001'), B.placed('bhf001')) > 1e-9) o.push('carried, it did not rest at its place');
      delete STU.items.get('bhf001').carry;
      { const L = B.run(1, 1 / 30).bhf001; if (Math.hypot(L[0].x, L[0].z + 2) > 0.6 / 30 + 1e-6 || !STUDIO.behave('bhf001').on) o.push('let go, it did not start from its place: ' + JSON.stringify(L[0])); }
      B.run(30, 1 / 30); pauseSet(true); B.run(2, 1 / 30);
      if (STUDIO.behave('bhf001').on || STUDIO.behave('bhf001').drive || B.far(B.drawn('bhf001'), B.placed('bhf001')) > 1e-9) o.push('paused, it did not rest at its place');
      pauseSet(false);
      { const L = B.run(1, 1 / 30).bhf001; if (Math.hypot(L[0].x, L[0].z + 2) > 0.6 / 30 + 1e-6 || !STUDIO.behave('bhf001').on) o.push('played again, it did not start from its place: ' + JSON.stringify(L[0])); }
      select('');
      // a driver elsewhere (member zz, in range as a pretend head): its samples drawn 120 ms behind, between them; ended: home
      B.run(200, 1 / 30, [20, 1.6, 20, 0]);
      BEH.fake = [{ id: 'zz', p: [0, 1.6, -0.5], yaw: 0, ts: 1 }];
      const T0 = window.__bh.T;
      const send = (t, tx, end) => studioEffect('beh', { at: Math.round(t), b: [['bhf001', tx, 0, 0, 5].concat(end ? [1] : [])] }, 'zz');
      for (let k = 0; k <= 15; k++) send(T0 + k * 100, k * 0.1);   // (the last 8 are kept)
      B.T = T0 + 1000; B.run(15, 1 / 30, undefined, true);   // (half a second: blended in, then on its samples)
      const v = STUDIO.behave('bhf001'), wantTx = (B.T - 120 - T0) / 1000;
      if (v.src !== 'by:zz' || v.drive || v.who !== 'zz' || Math.abs(v.t[0] - wantTx) > 0.002 || Math.abs(B.mid('bhf001').x - wantTx) > 0.002) o.push('a driver\\'s samples: ' + JSON.stringify([v, wantTx]));
      send(T0 + 1600, 1.6, true);
      B.run(2, 1 / 30);
      if (STUDIO.behave('bhf001').src !== 'home') o.push('its samples ended: not going home: ' + JSON.stringify(STUDIO.behave('bhf001')));
      BEH.fake = null; B.run(200, 1 / 30, [20, 1.6, 20, 0]);
      return o;
    })()`);
    bad(r);
  });
  await step('studio behaviours: the cards\' rows (page and headset), Follow an item... by pointing and by the list, one Undo step each', async () => {
    const out = [];
    await ss(`(setEdit(true), setRec('bhf001', { behaviour: undefined }), select('bhf001'), X.tab = 'item', renderPanes(), 0)`);
    const u0 = await ss('UNDO.length'), seq = [['beh:follow', '{"kind":"follow","who":"nearest","range":3,"dist":1,"speed":0.6}'], ['bwho:first', '"who":"first"'], ['brange:+', '"range":4'],
      ['bdist:-', '"dist":0.75'], ['bspeed:+', '"speed":0.8'], ['beh:avoid', '{"kind":"avoid","who":"first","range":4,"dist":1.5,"speed":0.8,"area":2}'], ['barea:-', '"area":1.5'], ['beh:look', '{"kind":"look","who":"first","range":4}']];
    for (const [id, want] of seq) {
      await ss('renderPanes()');
      await bp.click(`#pane-item [data-id="${id}"]`);
      const got = await ss(`JSON.stringify(STU.items.get('bhf001').rec.behaviour)`);
      if (!got || !got.includes(want)) out.push('the page\'s card ' + id + ': ' + got);
    }
    await ss('renderPanes()');
    const said = await ss(`/the same for everyone at a circle/.test(document.querySelector('#pane-item').textContent)`);
    // Follow an item...: the pick, then the scene's pointer (pressItem) on the tail
    await bp.click('#pane-item [data-id="beh:item"]');
    const pk = await ss(`[STU.follow, UNDO.length]`);
    await ss(`(pressItem('bhi001'), renderPanes(), 0)`);
    const it1 = await ss(`[JSON.stringify(STU.items.get('bhf001').rec.behaviour), STU.follow, UNDO.length]`);
    // and by the card's list
    await ss('renderPanes()');
    await bp.click('#pane-item [data-id="beh:item"]');
    await ss('renderPanes()');
    await bp.click('#pane-item [data-id="btarget:bhl001"]');
    const it2 = await ss(`[JSON.stringify(STU.items.get('bhf001').rec.behaviour), STU.follow, UNDO.length]`);
    // Faces (v128): As placed lit by default, The item pressed (one Undo step), kept when it follows another item
    await ss('renderPanes()');
    const if0 = await ss(`[document.querySelector('#pane-item [data-id="bface:along"]').getAttribute('aria-pressed'), /turning with it as the two are placed/.test(document.querySelector('#pane-item').textContent)]`);
    await bp.click('#pane-item [data-id="bface:them"]');
    const it3 = await ss(`(renderPanes(), [JSON.stringify(STU.items.get('bhf001').rec.behaviour), UNDO.length, document.querySelector('#pane-item [data-id="bface:them"]').getAttribute('aria-pressed'), /turned to look at it/.test(document.querySelector('#pane-item').textContent)])`);
    await ss(`(itemAct('btarget', 'bhi001', 'bhf001'), renderPanes(), 0)`);
    const it4 = await ss(`[JSON.stringify(STU.items.get('bhf001').rec.behaviour), UNDO.length]`);
    await ss('renderPanes()');
    await bp.click('#pane-item [data-id="beh:none"]');
    const end = await ss(`['behaviour' in STU.items.get('bhf001').rec, UNDO.length]`);
    const n = seq.length;
    if (!said || pk[0] !== 'bhf001' || pk[1] !== u0 + n || it1[0] !== '{"kind":"item","target":"bhi001","speed":0.6}' || it1[1] || it1[2] !== u0 + n + 1 ||
      it2[0] !== '{"kind":"item","target":"bhl001","speed":0.6}' || it2[1] || it2[2] !== u0 + n + 2 || if0.join() !== 'true,true' ||
      it3.join() !== '{"kind":"item","target":"bhl001","speed":0.6,"face":"them"},' + (u0 + n + 3) + ',true,true' || it4.join() !== '{"kind":"item","target":"bhi001","speed":0.6,"face":"them"},' + (u0 + n + 4) ||
      end[0] || end[1] !== u0 + n + 5) out.push('the page\'s Behaviour rows (one Undo step each): ' + JSON.stringify({ said, pk, it1, it2, if0, it3, it4, end, u0 }));
    // the headset's card: its rows pressed
    const xr = await ss(`(() => {
      XR.on = true;
      const draw = () => { for (const P of XR.panels) { P.last = ''; P.t = -1e9; panelTick(P, performance.now() + 1e6); } };
      const press = id => { for (let off = 0; off < 6000; off += 150) { X.scroll.item = off; draw(); const q = XR.main.regions.find(z => z.id === id); if (q && q.fn) { q.fn(); X.scroll = {}; draw(); return true; } } X.scroll = {}; return false; };
      select('bha001'); X.tab = 'item'; X.scroll = {}; draw();
      const r = [press('beh:follow'), JSON.stringify(STU.items.get('bha001').rec.behaviour), press('bspeed:-'), press('bwho:first'), JSON.stringify(STU.items.get('bha001').rec.behaviour),
        press('beh:item'), STU.follow, press('btarget:bhl001'), JSON.stringify(STU.items.get('bha001').rec.behaviour), press('beh:avoid'), JSON.stringify(STU.items.get('bha001').rec.behaviour)];
      // Faces (v128): Follow at their right, Them pressed (one Undo step), then Look at drops it
      const u = UNDO.length;
      r.push(press('beh:follow'), press('bside:right'), press('bface:them'), JSON.stringify(STU.items.get('bha001').rec.behaviour), UNDO.length - u, press('beh:look'), JSON.stringify(STU.items.get('bha001').rec.behaviour));
      XR.on = false; select(''); X.tab = 'scene'; renderPanes();
      return r;
    })()`);
    if (!xr[0] || xr[1] !== '{"kind":"follow","who":"nearest","range":3,"dist":1,"speed":1}' || !xr[2] || !xr[3] || xr[4] !== '{"kind":"follow","who":"first","range":3,"dist":1,"speed":0.8}' ||
      !xr[5] || xr[6] !== 'bha001' || !xr[7] || xr[8] !== '{"kind":"item","target":"bhl001","speed":0.8}' || !xr[9] || xr[10] !== '{"kind":"avoid","who":"nearest","range":3,"dist":1.5,"speed":0.8,"area":2}' ||
      !xr[11] || !xr[12] || !xr[13] || xr[14] !== '{"kind":"follow","who":"nearest","range":3,"dist":1,"speed":0.8,"side":"right","face":"them"}' || xr[15] !== 3 || !xr[16] || xr[17] !== '{"kind":"look","who":"nearest","range":3}') out.push('the headset\'s Behaviour rows: ' + JSON.stringify(xr));
    bad(out);
  });
  await step('studio behaviours: the state and layout.json carry a behaviour and give it back; bad values refused, out of range held, fields of another kind dropped; a group\'s copy follows its own', async () => {
    const r = await ss(`(() => {
      const J = x => JSON.stringify(x), out = [];
      setRec('bhf001', { behaviour: { kind: 'avoid', who: 'first', range: 2.5, dist: 0.8, speed: 1.2, area: 3 } }); setRec('bhi001', { behaviour: { kind: 'item', target: 'bhf001', speed: 2, face: 'them' } }); setRec('box001', { behaviour: { kind: 'look' } });
      setRec('bha001', { behaviour: { kind: 'follow', side: 'behind', face: 'them' } });   // (Faces, v128: in the state and layout.json as given)
      const s = collabState(), a = J(s); collabApply(JSON.parse(a));
      if (J(collabState()) !== a || J(s['p.bhf001'].behaviour) !== '{"kind":"avoid","who":"first","range":2.5,"dist":0.8,"speed":1.2,"area":3}' || J(s['o.box001'].behaviour) !== '{"kind":"look","who":"nearest","range":3}' ||
        J(s['p.bhi001'].behaviour) !== '{"kind":"item","target":"bhf001","speed":2,"face":"them"}' || J(s['e.bha001'].behaviour) !== '{"kind":"follow","who":"nearest","range":3,"dist":1,"speed":0.6,"side":"behind","face":"them"}') out.push('the state: ' + J([s['p.bhf001'], s['o.box001'], s['p.bhi001'], s['e.bha001']]));
      const L = layoutOut(), back = readLayout(JSON.parse(J(L)));
      const got = id => J(back.items.find(x => x.id === id).rec.behaviour);
      if (back.bad || got('bhf001') !== J(s['p.bhf001'].behaviour) || got('bhi001') !== '{"kind":"item","target":"bhf001","speed":2,"face":"them"}' || got('bha001') !== J(s['e.bha001'].behaviour) || 'behaviour' in L.objects.find(o => o.id === 'fig001')) out.push('layout.json: ' + J([back.bad, got('bhf001'), got('bhi001'), got('bha001')]));
      const N = (k, b) => norm(k, Object.assign(k === 'o' ? { file: 'box.glb' } : {}, { p: [0, 0, 0], behaviour: b }));
      const res = [N('o', null) && !('behaviour' in N('o', null)), N('p', { kind: 'dance' }), N('e', { kind: 'look', who: 'last' }), N('o', { kind: 'follow', range: 'far' }), N('p', { kind: 'item' }), N('e', { kind: 'item', target: 'Bad id' }), N('o', 'follow'),
        J(N('o', { kind: 'follow', range: 100, dist: 0.01, speed: 9 }).behaviour), J(N('p', { kind: 'look', dist: 5, area: 2, target: 'abc123' }).behaviour), J(N('e', { kind: 'avoid', range: 1.234 }).behaviour), J(N('p', { kind: 'item', target: 'abc123', who: 'first' }).behaviour),
        norm('c', { p: [0, 0, 0], behaviour: { kind: 'look' } }).behaviour, norm('s', { file: 'tone.wav', p: [0, 0, 0], behaviour: { kind: 'look' } }).behaviour,
        J(N('o', { kind: 'follow', face: 'along' }).behaviour), N('p', { kind: 'item', target: 'abc123', face: 'up' }), J(N('e', { kind: 'avoid', face: 'them' }).behaviour)];
      const want = [true, null, null, null, null, null, null, '{"kind":"follow","who":"nearest","range":20,"dist":0.2,"speed":5}', '{"kind":"look","who":"nearest","range":3}', '{"kind":"avoid","who":"nearest","range":1.23,"dist":1.5,"speed":0.6,"area":2}',
        '{"kind":"item","target":"abc123","speed":0.6}', undefined, undefined, '{"kind":"follow","who":"nearest","range":3,"dist":1,"speed":0.6,"face":"along"}', null, '{"kind":"avoid","who":"nearest","range":3,"dist":1.5,"speed":0.6,"area":2}'];
      if (J(res) !== J(want)) out.push('norm\\'s rules: ' + J(res));
      const bl = readLayout({ studio: 1, empties: [{ id: 'bbb222', p: [0, 0, 0], behaviour: { kind: 'look' } }, { id: 'bbb333', p: [0, 0, 0], behaviour: { kind: 'hide' } }] });
      if (bl.bad !== 1 || bl.items.length !== 1) out.push('a bad behaviour in a layout: ' + J(bl));
      // a group of the ball and its tail duplicated: the tail's copy follows the ball's copy
      setEdit(true);
      change(() => putItem('grpbh1', 'g', norm('g', { name: 'Pair', items: ['bhf001', 'bhi001'] })));
      const g2 = duplicateGroup(STU.items.get('grpbh1')), ms = members(STU.items.get(g2)), ball = ms.find(m => m.rec.name.startsWith('Ball')), tail = ms.find(m => m.rec.name.startsWith('Tail'));
      if (!ball || !tail || tail.rec.behaviour.target !== ball.id) out.push('the group\\'s copy: ' + J(ms.map(m => [m.id, m.rec.name, m.rec.behaviour])));
      return out;
    })()`);
    bad(r);
    await bp.close();
  });
});
