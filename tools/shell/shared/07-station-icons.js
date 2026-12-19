  // ------------------------------------------------------------ station icons --
  // Over each station's ring its story's main miniature (its entry's icon, story.json's: a key of LOWPOLY_MODELS, from
  // the file that holds it, its package's minis.js or the shell's lowpoly.js, loaded through HOST.lowpoly(name) the first
  // time an icon wants it; a story not on this device: the icon its package's file marks, if this server has the file),
  // small, in the story's colour and slowly turning, so
  // people can tell from across the room which circle is which story (in a room a story is reached only by walking into
  // its circle). Each story's is built once, the first time a station of it shows (one a frame), and kept: the
  // miniature's parts merged into one mesh (one draw call; its see-through parts, glass and haze, in a second), with a
  // soft glow behind it, and lit by its own shader (a light from over your shoulder and a rim, in view space), so it
  // looks the same in every story's scene whatever lights that has. Its colours are the miniature's own drawn towards the
  // story's (ICON.tint: by lightness, from a dark tone of it through the colour to a lighter one). It follows the rings,
  // not the cards: it is part of the station, not a card, and with cards hidden it is all that tells the circles
  // apart. While its file loads, and for a key without a miniature, a glowing polyhedron in the story's colour stands
  // there (swapped for the miniature when it comes: iconStep), so a new story needs only its icon in story.json.
  // y: its middle over the floor (above the heads of people in the circle and the card's top edge, 1.6 m, so it
  // covers neither from across the room); size: 1 model unit in metres (miniDef fits each miniature); turn: s; tint:
  // how far the miniature's colours go to the story's
  const ICON = { y: 2.1, size: 0.3, ball: 0.2, turn: 12, tint: 0.55, defs: new Map(), mat: null, see: null, tex: null, halos: new Map(), ask: new Map(), built: -1 };
  // its file asked for (the first time an icon wants a miniature in it; a failed load again 30 s later): name a
  // miniature's name, or a key not on this device
  // (v328: a story deleted from the app is never asked for, its polyhedron standing there: a room may still hold a circle of
  // the design room, deleted on 7 December 2026, or the landing package, 6 December 2026, whose minis.js failed every 30 s;
  // a key this device does not list, not found, is not asked again until the stories' list changes, iconRev)
  const ICON_GONE = new Set(['design', 'landing']);
  function iconAsk(name) {
    const now = performance.now(), key = String(name).split('.')[0];
    if (!HOST.lowpoly || ICON_GONE.has(key) || now < (ICON.ask.get(name) || 0)) return;
    ICON.ask.set(name, now + 30000);
    const listed = name !== key || HOST.stories().some(m => m.key === key) || (self.STORY_EXTRA || []).some(m => m.key === key);
    HOST.lowpoly(name).then(() => iconIdleKick(), e => { if (!listed) ICON.ask.set(name, Infinity); log('icons', { name, err: String(e && e.message || e) }); });   // (its file here: the icons built, v222)
  }
  // the miniature mk once its file is here (else asked for: null until then)
  function iconModel(mk) {
    const M = self.LOWPOLY_MODELS;
    if (M && M[mk] && typeof M[mk].build === 'function') return M[mk];
    iconAsk(mk);
    return null;
  }
  // a station's miniature: its entry's icon; a story not on this device (HOST.unknown), the one its package's file marks
  // as its icon, once that file is here (every device that has the file shows the same)
  const iconOf = key => {
    const m = meta(key);
    if (m && typeof m.icon === 'string' && m.icon) return m.icon;
    if (!m || !m.unknown) return '';
    const M = self.LOWPOLY_MODELS || {};
    for (const k in M) if (M[k] && M[k].story === key && M[k].icon === true) return k;
    iconAsk(key);
    return '';
  };
  // the story's tones: its colour, a dark one and a nearly white one
  function tones(key) {
    const m = meta(key), b = new THREE.Color((m && m.col) || CYAN), white = new THREE.Color(1, 1, 1);
    return { b, l: b.clone().lerp(white, 0.4), w: b.clone().lerp(white, 0.75), d: b.clone().multiplyScalar(0.42) };
  }
  // the glow behind it, in the story's colour (one material per colour)
  function haloFor(col) {
    const k = col.getHex();
    if (!ICON.halos.has(k)) ICON.halos.set(k, new THREE.SpriteMaterial({ map: glowTex(), color: col, transparent: true, opacity: 0.4, blending: THREE.AdditiveBlending, depthWrite: false }));
    return ICON.halos.get(k);
  }
  // geometry from parts { g (non-indexed: position, normal), c (a colour, or per vertex as an array), e (glow 0 lit to 1
  // glowing), a (see-through: opacity), m (a matrix) }, merged into one; null when there are none
  function mergeParts(parts, see) {
    if (!parts.length) return null;
    let n = 0;
    for (const p of parts) n += p.g.attributes.position.count;
    const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), col = new Float32Array(n * 3), glow = new Float32Array(n), alpha = see ? new Float32Array(n) : null;
    const v = new THREE.Vector3(), nm = new THREE.Matrix3();
    let o = 0;
    for (const p of parts) {
      const P = p.g.attributes.position, N = p.g.attributes.normal, c = p.g.attributes.color, cnt = P.count;
      nm.getNormalMatrix(p.m);
      for (let i = 0; i < cnt; i++, o++) {
        v.fromBufferAttribute(P, i).applyMatrix4(p.m).toArray(pos, o * 3);
        v.fromBufferAttribute(N, i).applyMatrix3(nm).normalize().toArray(nor, o * 3);
        if (p.c) p.c.toArray(col, o * 3); else { col[o * 3] = c.getX(i); col[o * 3 + 1] = c.getY(i); col[o * 3 + 2] = c.getZ(i); }
        glow[o] = p.e; if (alpha) alpha[o] = p.a;
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); geo.setAttribute('glow', new THREE.BufferAttribute(glow, 1));
    if (alpha) geo.setAttribute('alpha', new THREE.BufferAttribute(alpha, 1));
    geo.computeBoundingSphere();
    return geo;
  }
  // a story's icon from its miniature: every mesh of it, centred and sized as the first models were (its box in a ball of
  // 0.6, its longest side at most 0.9: a globe about 0.2 m across), its colours drawn towards the story's; the parts
  // that glow (emissive) stay nearly unlit; the see-through ones (glass, haze) apart
  function miniDef(key, mk, model) {
    const grp = model.build(THREE), T = tones(key), solid = [], see = [], c = new THREE.Color(), t = new THREE.Color();
    grp.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(grp), size = box.getSize(new THREE.Vector3()), mid = box.getCenter(new THREE.Vector3());
    const s = Math.min(0.9 / Math.max(1e-6, size.x, size.y, size.z), 0.6 / Math.max(1e-6, size.length() / 2)), fit = new THREE.Matrix4().makeScale(s, s, s).multiply(new THREE.Matrix4().makeTranslation(-mid.x, -mid.y, -mid.z));
    // its own colour by lightness to the story's tones (dark, the colour, a lighter one: white parts too take the
    // story's colour), then mixed in by ICON.tint
    const tint = (r, g, b) => {
      const L = Math.min(1, 0.2126 * r + 0.7152 * g + 0.0722 * b + 0.1);
      if (L < 0.45) t.copy(T.d).lerp(T.b, L / 0.45); else t.copy(T.b).lerp(T.l, (L - 0.45) / 0.55);
      return c.setRGB(r, g, b).lerp(t, ICON.tint);
    };
    grp.traverse(o => {
      if (!o.isMesh) return;
      const m = o.material, g0 = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry;
      if (!g0.attributes.normal) g0.computeVertexNormals();
      const vc = g0.attributes.color, cnt = g0.attributes.position.count, own = m.color || new THREE.Color(1, 1, 1);
      // per vertex: its colour tinted (a copy, so the miniature's own stays as it was built)
      const tc = new THREE.BufferAttribute(new Float32Array(cnt * 3), 3);
      for (let i = 0; i < cnt; i++) { const k = tint(vc ? vc.getX(i) : own.r, vc ? vc.getY(i) : own.g, vc ? vc.getZ(i) : own.b); tc.setXYZ(i, k.r, k.g, k.b); }
      g0.setAttribute('color', tc);
      const e = m.emissive && m.emissive.getHex() ? Math.min(1, m.emissiveIntensity || 0) : 0, a = m.transparent ? Math.max(0.12, m.opacity) : 1;
      (a < 1 || m.blending === THREE.AdditiveBlending ? see : solid).push({ g: g0, c: null, e, a: Math.min(a, 0.6), m: fit.clone().multiply(o.matrixWorld), own: g0 !== o.geometry });
    });
    const geo = mergeParts(solid, false), seeGeo = mergeParts(see, true);
    for (const p of solid.concat(see)) if (p.own) p.g.dispose();
    grp.traverse(o => { if (o.isMesh) { o.geometry.dispose(); o.material.dispose(); } });
    // the flat ones (a slide, a room) lean back further, so their top always shows: by how low they are
    const flat = Math.max(0, Math.min(0.95, 1.6 * (0.6 - size.y / Math.max(size.x, size.z, 1e-6))));
    return { model: mk, geo: geo || new THREE.BufferGeometry(), see: seeGeo, flat, halo: haloFor(T.b) };
  }
  // any key without its miniature (or before its file is here): a glowing polyhedron with a ring round it
  function fallbackDef(key) {
    const T = tones(key), parts = [];
    const add = (g, col, e, mx) => { const n = g.toNonIndexed(); n.computeVertexNormals(); parts.push({ g: n, c: col, e, a: 1, m: mx || new THREE.Matrix4() }); g.dispose(); };
    add(new THREE.DodecahedronGeometry(0.3), T.b, 0.3);
    add(new THREE.TorusGeometry(0.42, 0.013, 3, 28), T.l, 0.9, new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(1.2, 0, 0.3)));
    const geo = mergeParts(parts, false);
    for (const p of parts) p.g.dispose();
    return { model: '', geo, see: null, flat: 0, halo: haloFor(T.b) };
  }
  // a story's icon, built the first time asked and kept: its miniature once its file is here, else the fallback. soon:
  // a miniature only if none was built this frame (a room's first view would build every one at once)
  function iconDef(key, soon) {
    const mk = iconOf(key), model = mk ? iconModel(mk) : null, want = model ? mk : '', f = C.frameN || 0;
    let D = ICON.defs.get(key + '|' + want);
    if (D) return D;
    // (in a session a miniature is built only on a frame that was not late and only one a frame: about 1.5 ms desktop, 5 on a
    // Quest; the idle timer below has built them long before)
    if (!want || (soon && (ICON.built === f || !ICON.okNow))) {   // (the miniature, if any, next frame)
      if (!ICON.defs.has(key + '|')) ICON.defs.set(key + '|', fallbackDef(key));
      return ICON.defs.get(key + '|');
    }
    try {
      D = miniDef(key, mk, model);
      log('icon built', { key, model: mk, tris: D.geo.attributes.position.count / 3 + (D.see ? D.see.attributes.position.count / 3 : 0) });
    } catch (e) { log('icon failed', { key, model: mk, err: String(e && e.message || e) }); D = fallbackDef(key); }   // (kept: not tried every frame)
    ICON.built = f;
    ICON.defs.set(key + '|' + want, D);
    return D;
  }
  // one material for every icon: the tone lit from over your shoulder (view space, so every side looks alike), glowing
  // parts nearly unlit, and a rim in a paler tone all round (the rings' glow); see: the see-through parts' (their
  // opacity, more at the rim, written after the rest without depth)
  function iconMat(see) {
    const k = see ? 'see' : 'mat';
    return ICON[k] || (ICON[k] = new THREE.ShaderMaterial({
      vertexColors: true, side: THREE.DoubleSide, transparent: !!see, depthWrite: !see, defines: see ? { SEE: '' } : {},
      vertexShader: `attribute float glow; varying vec3 vN, vV, vC; varying float vG;
        #ifdef SEE
        attribute float alpha; varying float vA;
        #endif
        void main() { vec4 p = modelViewMatrix * vec4(position, 1.0); vN = normalMatrix * normal; vV = -p.xyz; vC = color; vG = glow;
          #ifdef SEE
          vA = alpha;
          #endif
          gl_Position = projectionMatrix * p; }`,
      fragmentShader: `varying vec3 vN, vV, vC; varying float vG;
        #ifdef SEE
        varying float vA;
        #endif
        void main() {
          vec3 n = normalize(vN) * (gl_FrontFacing ? 1.0 : -1.0), v = normalize(vV);
          float d = max(dot(n, normalize(vec3(-0.45, 0.7, 0.55))), 0.0), rim = pow(1.0 - abs(dot(n, v)), 2.0);
          vec3 c = mix(vC * (0.24 + 0.16 * n.y + 0.72 * d), vC * 1.15, vG) + mix(vC, vec3(1.0), 0.3) * rim * 0.7;
          #ifdef SEE
          gl_FragColor = vec4(c, clamp(vA * (0.6 + 1.4 * rim), 0.0, 0.9));
          #else
          gl_FragColor = vec4(c, 1.0);
          #endif
        }`,
    }));
  }
  // the soft glow behind it: a white blur tinted with the story's colour, added to what is behind
  function glowTex() {
    if (ICON.tex) return ICON.tex;
    const cv = document.createElement('canvas'), ctx = cv.getContext('2d');
    cv.width = cv.height = 64;
    const gr = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, 'rgba(255,255,255,0.9)'); gr.addColorStop(0.35, 'rgba(255,255,255,0.35)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = gr; ctx.fillRect(0, 0, 64, 64);
    return (ICON.tex = new THREE.CanvasTexture(cv));
  }
  // an icon: g turned to you (the glow behind the model, from where you are), lean tipping the model's top towards
  // you, spin turning it about its own axis. soon: as iconDef (the fallback until its miniature is built)
  function makeIcon(key, ph, soon) {
    // (halo: only the glow's colour now (its material), drawn with every other icon's in one draw: haloStep)
    const I = { key, g: new THREE.Group(), lean: new THREE.Group(), spin: new THREE.Group(), mesh: new THREE.Mesh(undefined, iconMat(false)), see: null,
      halo: { material: null }, flat: 0, ph: ph || 0, k: 1, D: null, model: '' };
    I.mesh.scale.setScalar(ICON.size);
    I.spin.add(I.mesh); I.lean.add(I.spin); I.g.add(I.lean);
    iconUse(I, iconDef(key, soon));
    return I;
  }
  // the miniatures of the room's stations built outside the frames (v137; the first 150 frames of a lobby had a worst script
  // frame of 9 ms, a miniature built each): on a timer, a slice of about 2 ms, as soon as the room is known, where a headset
  // will show them (a headset's browser, or a session); iconStep builds only the ones still missing, one a frame that was
  // not late. The timer runs only while there is something to build (v218): started as the room's keys change, at the
  // welcome and as a session starts, stopped out of a room, on a page with no session, or once every miniature is built
  // (its timer on C, declared early: a room's keys may change before this line has run)
  function iconIdleKick() { if (!C.iconT && C.code) C.iconT = setInterval(iconIdle, 40); }
  function iconIdle() {
    if (!C.code || !(IS_HEADSET || HOST.session)) { clearInterval(C.iconT); C.iconT = 0; return; }
    peopleWarm();
    const t0 = performance.now();
    let left = PPL.warmed !== HOST.renderer;   // (the people's shaders not linked yet: the overlay not in a scene)
    for (const s of C.st) {
      const key = lookKey(s), mk = iconOf(key);
      if (!mk || ICON.defs.has(key + '|' + mk)) continue;
      if (!iconModel(mk) || performance.now() - t0 >= 2) { left = true; continue; }   // (its miniatures still loading, or the slice used)
      iconDef(key, false);
    }
    if (!left) { clearInterval(C.iconT); C.iconT = 0; }
  }
  // the shell's shaders linked before anyone needs them (v137): the people's instanced meshes, their rays and signs and the
  // icons' glows are programs of their own, and the first person to come into a room made a headset link five at once (10 to
  // 100 ms each on a Quest). Once, as the room is known and the story's scene holds the overlay (compile takes every material
  // of it, shown or not)
  function peopleWarm() {
    if (PPL.warmed === HOST.renderer || !HOST.renderer || !OV.root || !OV.room || !OV.root.parent) return;
    PPL.warmed = HOST.renderer;
    try { peopleBuild(); haloBuild(); HOST.renderer.compile(OV.root, new THREE.PerspectiveCamera()); } catch (e) { log('people warm', { err: String(e && e.message || e) }); }
  }
  // an icon takes a def (its miniature in place of the fallback, once built)
  function iconUse(I, D) {
    I.D = D; I.model = D.model; I.flat = D.flat; I.mesh.geometry = D.geo; I.halo.material = D.halo;
    if (I.see) { I.spin.remove(I.see); I.see = null; }
    if (D.see) { I.see = new THREE.Mesh(D.see, iconMat(true)); I.see.scale.setScalar(ICON.size); I.spin.add(I.see); }
  }
  // the glows behind the icons, all of them in one draw (v137; the owner's frame rate: a sprite each, additive, up to 24 in
  // a lobby): one instanced quad turned to the eye in its vertex shader, a centre, a colour and a size an instance, written
  // each frame by iconStep for the icons that show; the glow texture's own fall-off, 0.4 of it added, depth-tested, no
  // depth written, as the sprites were. Placed where each sprite stood (behind its icon, ICON.size * 0.6 from it, away from
  // your head), 2.3 icon sizes across
  const HALO = { cap: 128, n: 0, mesh: null };
  function haloBuild() {
    if (HALO.mesh) return;
    const q = new THREE.PlaneGeometry(1, 1), g = new THREE.InstancedBufferGeometry();
    g.setAttribute('position', q.attributes.position); g.setAttribute('uv', q.attributes.uv); g.setIndex(q.index);
    g.setAttribute('aPos', new THREE.InstancedBufferAttribute(new Float32Array(HALO.cap * 3), 3).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('aCol', new THREE.InstancedBufferAttribute(new Float32Array(HALO.cap * 3), 3).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('aSize', new THREE.InstancedBufferAttribute(new Float32Array(HALO.cap), 1).setUsage(THREE.DynamicDrawUsage));
    g.instanceCount = 0;
    const m = new THREE.ShaderMaterial({
      uniforms: { map: { value: glowTex() } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      vertexShader: 'attribute vec3 aPos; attribute vec3 aCol; attribute float aSize; varying vec2 vUv; varying vec3 vC;\nvoid main() { vec4 mv = modelViewMatrix * vec4(aPos, 1.0); mv.xy += position.xy * aSize; vUv = uv; vC = aCol; gl_Position = projectionMatrix * mv; }',
      fragmentShader: 'uniform sampler2D map; varying vec2 vUv; varying vec3 vC;\nvoid main() { gl_FragColor = vec4(vC, texture2D(map, vUv).a * 0.4); }',
    });
    HALO.mesh = new THREE.Mesh(g, m); HALO.mesh.frustumCulled = false; HALO.mesh.visible = false; HALO.mesh.name = 'halos';
    OV.room.add(HALO.mesh);
  }
  function haloAdd(I, x, y, z, size) {
    if (HALO.n >= HALO.cap || !I.halo.material) return;
    const g = HALO.mesh.geometry, j = HALO.n++, c = I.halo.material.color;
    g.attributes.aPos.array.set([x, y, z], j * 3); g.attributes.aCol.array.set([c.r, c.g, c.b], j * 3); g.attributes.aSize.array[j] = size;
  }
  function haloEnd() {
    const g = HALO.mesh.geometry, n = HALO.n;
    g.instanceCount = n; HALO.mesh.visible = n > 0;
    if (n) for (const [k, w] of [['aPos', 3], ['aCol', 3], ['aSize', 1]]) { const a = g.attributes[k]; a.clearUpdateRanges(); a.addUpdateRange(0, n * w); a.needsUpdate = true; }
  }
  function poseIcon(I, yaw, lean, t) {
    I.g.rotation.y = yaw; I.lean.rotation.x = lean + I.flat; I.spin.rotation.y = I.ph + t * 2 * Math.PI / ICON.turn;
  }
  // over a station's ring (o its ring's group, at its spot, turned its way): turned to your head and leant back as far
  // as you look up at it, plus a little, so its top shows; it shrinks away at your own station (its story is in front of
  // you; seen false). Its miniature takes
  // the fallback's place once built (also while it is hidden, so showing it again costs no build)
  function iconStep(o, S, seen, dt) {
    const I = o.icon;
    if (!I.model && iconOf(I.key)) { const D = iconDef(I.key, true); if (D !== I.D) iconUse(I, D); }
    I.k += ((seen ? 1 : 0) - I.k) * (1 - Math.exp(-dt * 6));
    I.g.visible = I.k > 0.02;
    if (!I.g.visible) return;
    I.g.scale.setScalar(I.k); I.g.position.y = ICON.y / o.g.scale.y;
    let yaw = 0, lean = 0.3;
    if (R.session && R.headOK) {   // (this headset in its session, lined up: its head now)
      const dx = R.hr.x - S.x, dz = R.hr.z - S.z;
      yaw = Math.atan2(dx, dz) - S.yaw; lean = Math.min(0.7, Math.max(0.1, Math.atan2(ICON.y - R.hr.y, Math.hypot(dx, dz)) + 0.2));
    }
    poseIcon(I, yaw, lean, performance.now() / 1000);
    // its glow, behind it from where you are (the sprite's old place), and, while it is still small (shrinking away or
    // growing in: under 0.3 of its size), no see-through mesh of its own, the haze that took a draw an eye for little to see
    const sc = o.g.scale.x, th = S.yaw + yaw, back = ICON.size * 0.6 * I.k * sc;
    haloAdd(I, S.x - back * Math.sin(th), ICON.y, S.z - back * Math.cos(th), ICON.size * 2.3 * I.k * sc);
    if (I.see) I.see.visible = I.k >= 0.3;
  }

  // a preview of a station that is not live here: a ring at its spot in the story's colour, floating RING.y over the
  // floor (the owner, 31 October 2026: "Circles sollten ca 50 cm in der luft sein": a headset that puts the floor a
  // little wrong sinks a ring on the floor into it or lifts it off it, while one in the air reads as floating anyway), its
  // icon over it, and a small upright card over its middle, under the icon (title, who is there, playing at 1:23 /
  // exploring)
  function ringFor(s) {
    let o = OV.rings.get(s.id);
    if (!o) {
      const col = new THREE.Color(meta(lookKey(s)).col), g = new THREE.Group();
      const mat = new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.75, side: THREE.DoubleSide, depthWrite: false });
      const ring = new THREE.Mesh(new THREE.RingGeometry(0.44, 0.52, 48), mat);
      ring.rotation.x = -Math.PI / 2; ring.position.y = RING.y;
      const tip = new THREE.Mesh(new THREE.CircleGeometry(0.09, 3), mat);   // a triangle at the front: which way it faces
      tip.rotation.set(-Math.PI / 2, 0, Math.PI / 2); tip.position.set(0, RING.y + 0.001, -0.62);
      g.add(ring, tip);
      ring.userData.shell = { kind: 'station', id: s.id };
      // an unseen ball round its icon: pointed at like the ring (in a circle the icon stands for the station: the ring is
      // gone there until you come near it)
      const ball = new THREE.Mesh(new THREE.SphereGeometry(ICON.ball, 10, 8), new THREE.MeshBasicMaterial({ visible: false }));
      ball.position.y = ICON.y; ball.userData.shell = ring.userData.shell;
      g.add(ball);
      // its icon turns in its own phase (not in step with the others)
      o = { g, ring, tip, ball, mat, story: lookKey(s), icon: makeIcon(lookKey(s), [...s.id].reduce((a, ch) => a + ch.charCodeAt(0) * 2.39996, 0) % (2 * Math.PI), true) };
      g.add(o.icon.g);
      OV.rings.set(s.id, o); OV.room.add(g);
    }
    if (o.story !== lookKey(s)) {   // (an All stories circle keeps its own look whatever story it shows)
      o.mat.color.set(meta(lookKey(s)).col); o.story = lookKey(s);
      const I = makeIcon(o.story, o.icon.ph, true);
      I.k = o.icon.k; o.g.remove(o.icon.g); o.g.add(I.g); o.icon = I;
    }
    const S = shown(s), held = MV.id === s.id;
    o.g.position.set(S.x, 0, S.z); o.g.rotation.set(0, S.yaw, 0); o.g.scale.setScalar(held ? 1.12 : 1);
    return o;
  }
  // the band round a card (its 560 x 330 canvas on 0.5 m): from its edge 10 px in, its corners round as the card's
  let CARD_EDGE = null;
  function cardEdge() {
    if (CARD_EDGE) return CARD_EDGE;
    const k = 0.5 / 560, rect = (P, i, r) => {
      const x = -280 * k + i * k, y = -165 * k + i * k, w = (560 - 2 * i) * k, h = (330 - 2 * i) * k; r *= k;
      P.moveTo(x + r, y); P.lineTo(x + w - r, y); P.quadraticCurveTo(x + w, y, x + w, y + r); P.lineTo(x + w, y + h - r);
      P.quadraticCurveTo(x + w, y + h, x + w - r, y + h); P.lineTo(x + r, y + h); P.quadraticCurveTo(x, y + h, x, y + h - r);
      P.lineTo(x, y + r); P.quadraticCurveTo(x, y, x + r, y); return P;
    };
    const sh = rect(new THREE.Shape(), 0, 26);
    sh.holes.push(rect(new THREE.Path(), 10, 16));
    return (CARD_EDGE = new THREE.ShapeGeometry(sh, 6));
  }
  function cardFor(s, cm) {
    let o = OV.cards.get(s.id);
    if (!o) {
      o = sheet(560, 330, 0.5, 49);   // on top: drawn before the story's panels (50), so a panel in front stays on top
      o.mesh.material.depthTest = true;
      // two faces back to back, so it reads the right way round from behind too (the card in 3D stays put)
      o.mesh.material.side = THREE.FrontSide;
      o.back = new THREE.Mesh(o.mesh.geometry, o.mesh.material);
      o.back.rotation.y = Math.PI; o.back.renderOrder = 49;
      o.mesh.userData.shell = o.back.userData.shell = { kind: 'station', id: s.id };
      o.mesh.add(o.back);
      // its edge, lit while it is pointed at or its station carried (v137): a band round the card in the story's colour,
      // shown and hidden, so pointing never draws the card again
      o.edge = new THREE.Mesh(cardEdge(), new THREE.MeshBasicMaterial({ color: meta(lookKey(s)).col, transparent: true, depthWrite: false, side: THREE.DoubleSide }));
      o.edge.position.z = 0.002; o.edge.renderOrder = 49.5; o.edge.visible = false;
      o.mesh.add(o.edge);
      OV.cards.set(s.id, o); OV.room.add(o.mesh);
    }
    // cards in 3D (HOST.xr.cards): in the scene as the labels' signs are (drawn first of the see-through things, writing
    // depth, its clear corners cut away), so a glowing or glass model in front hides it; on top: drawn after the scenes.
    // Set only when the mode changes (a new alphaTest needs the material built again)
    const fixed = cm === 'fixed';
    if (o.fixed !== fixed) {
      const m = o.mesh.material;
      o.fixed = m.depthWrite = fixed; m.alphaTest = fixed ? 0.1 : 0; m.needsUpdate = true;
      o.mesh.renderOrder = o.back.renderOrder = fixed ? -1 : 49;
      o.edge.renderOrder = fixed ? -0.5 : 49.5;
    }
    // over the middle of its ring, under its icon (the owner, 31 October 2026: "Circle card soll mittig ueber circle
    // sein"; it stood where the content floats, 1.4 m ahead); turned to you, upright (seen from another row it would be
    // back to front), on top or in 3D alike: it is a card in the room either way; without a head, facing back, where
    // people come from (Arrange all faces its stations away from you)
    const S = shown(s), cx = S.x, cz = S.z;
    o.mesh.position.set(cx, CARD_Y, cz); o.mesh.rotation.set(0, R.headOK ? Math.atan2(R.hr.x - cx, R.hr.z - cz) : S.yaw, 0);
    // (its back face only while it stands at its station's yaw, with no head pose: turned to you, the back faces away and
    // would be a draw of nothing, twice a frame, every card: v136)
    o.back.visible = !R.headOK;
    return o;
  }
  // a station's line, for the page's Shared dialog (the headsets' cards say none of it since v137: drawCard)
  function stationLine(s) {
    if (s.kind === LOBBY_ST) return askFirst() ? 'Walk in or press: back to every circle' : 'Walk in: back to every circle';
    if (s.kind === ALL && !runs(s)) return 'Choosing a story';
    const P = playOf(sessOf(s));
    if (!P) return 'Not started yet';
    if (P.mode === 'explore') return 'Exploring';
    const t = expected(P);
    return (P.playing ? 'Playing at ' : t < 0.5 ? 'Ready to start' : 'Paused at ') + (P.playing || t >= 0.5 ? mmss(t) : '');
  }
  function whoAt(id) {
    const out = [];
    if (C.mine === id) out.push('you');
    for (const [pid, P] of C.pres) if (P.st === id) { const m = member(pid); if (m && m.name) out.push(m.name); }
    return out;
  }
  // what a card shows (v137; the owner, 11 November 2026, of v136's cards, which said Playing or Paused at 1:03: "remove
  // everything that is updated from these cards for now or only leave how many persons are in and only update if this
  // number changes"): its kicker and title (a studio circle for one scene: "Studio: <scene>"; an All stories circle its
  // own title, never the story picked there) and how many people are at it, never their names; no play state, no tips,
  // nothing about moving it or the locks. cardSig is only that, so a card is drawn again (and sent to the GPU) only when
  // its title or its count changes (drawPreviews: at most one card a frame, v136); pointing at it or carrying it lights
  // its edge (o.edge, a mesh of its own: nothing drawn or sent)
  // (v137: the people at each station counted in one pass a frame, whoRefresh, from drawPreviews; the cards' words and
  // signature built without arrays or objects: they were 5 KB of garbage a frame)
  const WHO = { n: new Map(), up: new Map() };
  function whoRefresh() {
    WHO.n.clear();
    C.pres.forEach((P, pid) => { if (P.st) { const m = member(pid); if (m && m.name) WHO.n.set(P.st, (WHO.n.get(P.st) || 0) + 1); } });
  }
  const whoCount = id => (C.mine === id ? 1 : 0) + (WHO.n.get(id) || 0);
  const whoWords = n => (!n ? 'Nobody here' : n === 1 ? '1 person here' : n + ' people here');
  const kickUp = k => { let u = WHO.up.get(k); if (u === undefined) { u = k.toUpperCase(); WHO.up.set(k, u); } return u; };
  function cardText(s) {
    const m = meta(lookKey(s)), n = whoCount(s.id);
    return { m, kick: kickUp(m.kick), title: s.kind === ALL ? m.title : stTitle(s), n, who: whoWords(n) };
  }
  const cardSig = s => { const k = lookKey(s), m = meta(k); return k + '|' + kickUp(m.kick) + '|' + (s.kind === ALL ? m.title : stTitle(s)) + '|' + whoWords(whoCount(s.id)); };
  function drawCard(o, s, sig) {
    const T = cardText(s), m = T.m;
    o.sig = sig || cardSig(s);
    o.drawn = (o.drawn || 0) + 1;
    o.edge.material.color.set(m.col);
    const ctx = o.ctx, W = o.w, H = o.h;
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, W, H); ctx.textBaseline = 'top'; ctx.textAlign = 'left';
    rr(ctx, 4, 4, W - 8, H - 8, 22); ctx.fillStyle = 'rgba(8,15,28,0.92)'; ctx.fill();
    ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(140,170,210,0.35)'; ctx.stroke();
    ctx.save(); ctx.clip(); ctx.fillStyle = m.col; ctx.fillRect(4, 4, W - 8, 9); ctx.restore();   // (v202: the bar's corners the card's)
    ctx.font = FONT(24, 700); ctx.fillStyle = m.col; ctx.fillText(fit(ctx, T.kick, W - 64), 32, 60);
    let tp = 54;   // a long title smaller (down to 44 px, on the same baseline: B612's is 0.8 of its size down), else cut short
    for (; ; tp--) { ctx.font = FONT(tp, 700); if (tp <= 44 || ctx.measureText(T.title).width <= W - 64) break; }
    ctx.fillStyle = INK; ctx.fillText(fit(ctx, T.title, W - 64), 30, 98 + Math.round((54 - tp) * 0.8));
    // a thin rule, then how many people are here, beside a small figure in the story's colour
    ctx.fillStyle = 'rgba(140,170,210,0.25)'; ctx.fillRect(32, 188, W - 64, 2);
    ctx.fillStyle = m.col; ctx.beginPath(); ctx.arc(50, 229, 9, 0, 2 * Math.PI); ctx.fill();
    ctx.beginPath(); ctx.ellipse(50, 257, 17, 14, 0, Math.PI, 2 * Math.PI); ctx.fill();
    ctx.font = FONT(34); ctx.fillStyle = T.n ? INK : MUTED; ctx.fillText(fit(ctx, T.who, W - 116), 82, 222);
    o.tex.needsUpdate = true;
  }
  // the other people, in room coordinates: rays with a bright dot at the end, a name tag over the head and, for
  // people who are not in this room (or for everyone in VR, where you cannot see the room), a simple avatar. Drawn only
  // for the people at your circle (their presence's station is your live one: the owner, 29 October 2026, with ten
  // headsets in a room), or for everyone before you have walked into a circle; People: everyone in the menu draws them
  // all (this headset's own setting, kept here and never in the room: for debugging). Pages' room maps show everyone
  HOST.settings.def({ key: 'people', store: 'collabPeople', def: false, kind: 'bool', on: 'all', off: null, get: () => PEOPLE.all, set: v => setPeopleAll(v) });
  const PEOPLE = { all: HOST.settings.load('people') }, peopleAll = () => PEOPLE.all;
  function setPeopleAll(on) { PEOPLE.all = !!on; HOST.settings.save('people', PEOPLE.all); log('people', { all: !!on }); changed(); }
  // People's bodies (v164; the owner, 18 November 2026: "body with feet possible for everyone even just headset and
  // controllers"): where a head would be drawn, a whole body (bodies.js: the mannequin 'street armour', posed by ik.js's
  // 'head' setup from the head and the grips), all of them in one draw and their glows in one more. Bodies: on / off in
  // the menu's This headset row (this headset's own, collabBodies, on by default, never in the room): off, heads and hands
  // as before. bodies.js and ik.js are loaded the first time a body is wanted (heads and hands meanwhile, and for good
  // where the renderer cannot read floats in a vertex shader: WebGL1 without float textures), by HOST.mods since the one
  // loader (17 December 2026: ik.js first, then bodies.js, each this release's, from the app's root). My body (HOST.xr.body(),
  // index.html: this headset's own, off by default): your own, in VR, from your head and controllers as this frame gives
  // them, the head and neck folded away; in a room or not, never sent
  HOST.settings.def({ key: 'bodies', store: 'collabBodies', def: true, kind: 'bool', on: null, off: 'off', get: () => BODIES.on, set: v => setBodiesOn(v) });
  const BODIES = { on: HOST.settings.load('bodies') }, bodiesOn = () => BODIES.on;
  function setBodiesOn(on) { BODIES.on = !!on; HOST.settings.save('bodies', BODIES.on); log('bodies', { on: !!on }); changed(); }
  const BOD = { lib: null, ready: false, err: '', retry: 0, can: null, drawing: false };
  const myBody = () => !!(HOST.xr && HOST.xr.body && HOST.xr.body());
  // (float textures read in a vertex shader: WebGL2, or WebGL1 with OES_texture_float and vertex texture units;
  // floatVertexTextures is r128's flag, gone in r163, where WebGL2 always has them: no flag is a yes. bodies.js's can())
  const bodiesCan = () => { if (BOD.can === null && HOST.renderer) { try { const c = HOST.renderer.capabilities; BOD.can = !!(c.floatVertexTextures !== false && c.maxVertexTextures > 0); } catch (e) { BOD.can = false; } } return !!BOD.can; };
  // bodies.js ready to draw (true), or on its way: loaded once (ik.js first: it poses them), tried again a minute after
  // a failure
  function bodiesReady() {
    if (BOD.ready) return true;
    if (BOD.lib || !bodiesCan() || performance.now() < BOD.retry) return false;
    log('bodies load', {});
    BOD.lib = HOST.mods.load('bodies').then(() => {
      if (!HOST.bodies || !HOST.bodies.person) throw new Error('bodies.js did not load or gave nothing');
      try { if (HOST.bodies.warm) HOST.bodies.warm(HOST.renderer); } catch (e) { log('bodies warm', { err: String(e && e.message || e) }); }
      BOD.ready = true; BOD.err = ''; log('bodies ready', HOST.bodies.stats());
    }, e => { BOD.err = String(e && e.message || e); BOD.retry = performance.now() + 60000; log('bodies failed', { err: BOD.err }); }).finally(() => { BOD.lib = null; });
    return false;
  }
  // a story's own figures (v173, the tutorial's guide; on a page too): a promise of true once HOST.bodies is ready (the
  // same load), false at once where bodies cannot be drawn or a load failed a moment ago, or once this load fails
  HOST.needBodies = () => {
    if (BOD.ready || bodiesReady()) return Promise.resolve(true);
    const p = BOD.lib;   // (kept: BOD.lib is cleared as the load settles)
    return p ? p.then(() => BOD.ready, () => false) : Promise.resolve(false);
  };
  // each frame of a session: the bodies drawn this frame begun (the people's, then yours), and ended once all are in
  function bodiesBegin() {
    BOD.drawing = (bodiesOn() || myBody()) && bodiesCan() && !!OV.root && (BOD.ready || bodiesWanted()) && bodiesReady() && HOST.bodies.attach(OV.root);
    if (BOD.ready) HOST.bodies.begin(performance.now());   // (begun even when none is drawn: the last frame's go)
  }
  function bodiesEnd() { if (BOD.ready) HOST.bodies.end(); }
  // (anyone to draw as a body: a person in a headset, or your own)
  function bodiesWanted() {
    if (myBodyShown()) return true;
    if (!bodiesOn() || !C.code) return false;
    for (const P of C.pres.values()) if (P.head && !P.cam) return true;
    return false;
  }
  const myBodyShown = () => myBody() && !!HOST.session && HOST.mode !== 'immersive-ar' && !CAM.on;
  // a person's body this frame (drawPeople): their head as drawn, their grips (smoothed as the head is: between the
  // samples, else eased), else a hand from its ray (an app before v126 sent no grips), else hanging; on their own room
  // floor; their feet planted again when they jump (shown again, another station)
  const BIN = { head: [0, 0, 0, 0, 0, 0, 1], g: [null, null], ray: [null, null], floor: 0, toWorld: null, rgb: null, self: false, dt: 0, jump: false, unseen: false };
  // People's bodies nobody here can see (v222; the audit's step 4): a person out of every eye's view this frame is neither
  // solved nor drawn (bodies.js: unseen). v299 (the crowd's cost: 40 people in a ring drew 28 bodies, 14 of them in view):
  // each eye's view is its four sides, planes through the eye from this frame's own views (the same pose and projection the
  // frame is drawn with), each turned out by EYEC.margin (a glow spreads up to about 3 degrees on the screen); a body is a
  // vertical capsule of radius EYEC.r round its drawn head's vertical, from EYEC.low to EYEC.top over the head (every
  // vertex, glow and pool of light at its boots inside it by 0.1 m or more however it stands, crouches, reaches or steps,
  // its head 0.3 m over the floor or more: tools/studio/test-ik.mjs, "the bodies' bound"), seen unless it lies wholly
  // outside one side of every eye. Before, a cone round each eye's diagonal and a 1.6 m ball. Only in a headset's own
  // session, lined up, with its head: never a camera (camera mode), an extra holding the controllers or the goggles on (the view is not
  // the head's then); a side turned past EYEC.max, more than four views or a view not a plain perspective: everyone drawn
  const EYEC = { n: 0, r: 1.1, low: -0.05, top: 0.3, margin: 5 * Math.PI / 180, max: 89 * Math.PI / 180,
    eyes: [0, 1, 2, 3].map(() => ({ n: [0, 1, 2, 3].map(() => new THREE.Vector3()), d: [0, 0, 0, 0] })) };
  // (each side's inward normal in the eye's frame, x and y, its slope along -z from the side's tangent: right, left, top, bottom)
  const EYE_SIDE = [[-1, 0], [1, 0], [0, -1], [0, 1]], _et = [0, 0, 0, 0];
  const _ec = new THREE.Vector3(), _eq = new THREE.Quaternion();
  function eyeCones() {
    EYEC.n = 0;
    const V = HD.views;
    if (!V || !V.length || V.length > 4 || !R.headOK || !R.session || CAM.on || (HOST.extras && !!HOST.extras.running()) || (HOST.flight && HOST.flight.on && HOST.flight.on())) return false;
    for (const v of V) {
      const e = v && v.projectionMatrix, T = v && v.transform;
      if (!e || !T || e[11] !== -1 || !(e[0] > 0) || !(e[5] > 0)) { EYEC.n = 0; return false; }   // (not a plain perspective: everyone drawn)
      // (the sides' tangents from the projection: right (r/n), left (-l/n), top, bottom)
      _et[0] = (1 + e[8]) / e[0]; _et[1] = (1 - e[8]) / e[0]; _et[2] = (1 + e[9]) / e[5]; _et[3] = (1 - e[9]) / e[5];
      const E = EYEC.eyes[EYEC.n++], P = T.position, O = T.orientation;
      _eq.set(O.x, O.y, O.z, O.w);
      _ec.set(P.x, P.y, P.z).applyMatrix4(R.mi);   // (the eye in room coordinates, where the heads are)
      for (let i = 0; i < 4; i++) {
        const a = Math.atan(_et[i]) + EYEC.margin;
        if (!(a < EYEC.max && a > -EYEC.max)) { EYEC.n = 0; return false; }
        const n = E.n[i], S = EYE_SIDE[i];
        n.set(S[0], S[1], -Math.tan(a)).normalize().applyQuaternion(_eq).transformDirection(R.mi);
        E.d[i] = -n.dot(_ec);
      }
    }
    return EYEC.n > 0;
  }
  // a person's body (its drawn head at h, room coordinates) seen by an eye here this frame (eyeCones true first): its capsule
  // not wholly outside one of that eye's sides (both its ends further out than its radius)
  function bodySeen(h) {
    const r = EYEC.r, y0 = EYEC.low, y1 = h.y + EYEC.top;
    for (let i = 0; i < EYEC.n; i++) {
      const E = EYEC.eyes[i];
      let out = false;
      for (let j = 0; j < 4 && !out; j++) {
        const n = E.n[j], b = n.x * h.x + n.z * h.z + E.d[j];
        out = b + n.y * y0 < -r && b + n.y * y1 < -r;
      }
      if (!out) return true;
    }
    return false;
  }
  const _bv = new THREE.Vector3(), _bgq = new THREE.Quaternion();
  function bodyOf(o, id, g, k, jump, dt, unseen) {
    if (!o.body) o.body = HOST.bodies.person(id);
    if (!o.body) return false;
    const E = o.e, H = BIN.head;
    H[0] = E.p.x; H[1] = E.p.y; H[2] = E.p.z; H[3] = E.q.x; H[4] = E.q.y; H[5] = E.q.z; H[6] = E.q.w;
    if (!E.g) { E.g = [[0, 0, 0, 0, 0, 0, 1], [0, 0, 0, 0, 0, 0, 1]]; E.gOK = [false, false]; }
    for (let i = 0; i < 2; i++) {
      const G = g && g[i], A = E.g[i];
      if (!G) { E.gOK[i] = false; BIN.g[i] = null; continue; }
      if (!E.gOK[i] || k >= 1) for (let j = 0; j < 7; j++) A[j] = G[j];
      else { for (let j = 0; j < 3; j++) A[j] += (G[j] - A[j]) * k; _bgq.fromArray(A, 3).slerp(_q.fromArray(G, 3), k).toArray(A, 3); }
      E.gOK[i] = true; BIN.g[i] = A;
    }
    // (a ray for a hand with no grip: which hand by where it starts, right or left of the head)
    BIN.ray[0] = BIN.ray[1] = null;
    if (!BIN.g[0] || !BIN.g[1]) {
      _bv.set(1, 0, 0).applyQuaternion(E.q);
      for (const Ry of E.hands) {
        if (!Ry) continue;
        let i = _v.copy(Ry.o).sub(E.p).dot(_bv) > 0 ? 1 : 0;
        if (BIN.ray[i]) i = 1 - i;
        if (!BIN.g[i] && !BIN.ray[i]) BIN.ray[i] = Ry;
      }
    }
    BIN.floor = 0; BIN.toWorld = R.m; BIN.rgb = o.rgb; BIN.self = false; BIN.dt = dt; BIN.jump = jump; BIN.unseen = !!unseen;
    return HOST.bodies.add(o.body, BIN);
  }
  // your own body (My body): your head and your grips (or a tracked hand's grip space, else its wrist) as this frame
  // gives them, in the world's frame (the overlay root's), on the room's floor in a room lined up, else the reference
  // space's (local-floor's y = 0)
  const SELF = { B: null, g: [[0, 0, 0, 0, 0, 0, 1], [0, 0, 0, 0, 0, 0, 1]], ok: [false, false], was: false,
    I: { head: [0, 0, 0, 0, 0, 0, 1], g: [null, null], ray: null, floor: 0, toWorld: null, rgb: [1, 1, 1], self: true, dt: 0, jump: false } };
  // (v216) a tracked hand's wrist joint (the Hand Input spec: -z towards the palm's middle, +y out of the back of the hand)
  // as the grip that hand would have (WebXR's grip: -z along the hand, +x out of the back of the right hand and the palm of
  // the left, the fist's middle 5.5 cm on and 1.5 cm into the palm), for a hand that gives no grip space: bodies.js and
  // the studio's mirror take every hand as a grip (tools/trackers/SPEC.md, "Grip and wrist frames")
  const WRIST_G = [0, 1].map(k => new THREE.Matrix4().makeRotationZ(k ? Math.PI / 2 : -Math.PI / 2).setPosition(0, -0.015, -0.055));
  const _wg = new THREE.Matrix4(), _wgp = new THREE.Vector3(), _wgq = new THREE.Quaternion(), _wgs = new THREE.Vector3();
  function selfGrips(f, local) {
    SELF.ok[0] = SELF.ok[1] = false;
    const s = HOST.session;
    if (!f || !local || !s || !myBodyShown()) return;
    const src = s.inputSources || [];
    for (let i = 0; i < src.length; i++) {
      const x = src[i], k = !x ? -1 : x.handedness === 'left' ? 0 : x.handedness === 'right' ? 1 : -1;
      if (k < 0) continue;
      let p = null, wr = false;
      try { p = x.gripSpace ? f.getPose(x.gripSpace, local) : x.hand ? (wr = true, f.getJointPose(x.hand.get('wrist'), local)) : null; } catch (e) { /* not tracked now */ }
      if (!p) continue;
      let P = p.transform.position, Q = p.transform.orientation;
      if (wr) { _wg.fromArray(p.transform.matrix).multiply(WRIST_G[k]).decompose(_wgp, _wgq, _wgs); P = _wgp; Q = _wgq; }
      const a = SELF.g[k];
      a[0] = P.x; a[1] = P.y; a[2] = P.z; a[3] = Q.x; a[4] = Q.y; a[5] = Q.z; a[6] = Q.w;
      SELF.ok[k] = true;
    }
  }
  const _cs = new THREE.Color();
  function drawSelf(dt) {
    if (!BOD.drawing || !myBodyShown() || !HD.ok) { SELF.was = false; return; }
    if (!SELF.B) SELF.B = HOST.bodies.person(C.id || 'me');
    if (!SELF.B) return;
    const I = SELF.I, H = I.head;
    H[0] = HD.p.x; H[1] = HD.p.y; H[2] = HD.p.z; H[3] = HD.q.x; H[4] = HD.q.y; H[5] = HD.q.z; H[6] = HD.q.w;
    I.g[0] = SELF.ok[0] ? SELF.g[0] : null; I.g[1] = SELF.ok[1] ? SELF.g[1] : null;
    I.floor = C.code && R.aligned && R.headOK ? _v.set(R.hr.x, 0, R.hr.z).applyMatrix4(R.m).y : 0;
    _cs.set(C.color || CYAN); I.rgb[0] = _cs.r; I.rgb[1] = _cs.g; I.rgb[2] = _cs.b;
    I.dt = dt; I.jump = !SELF.was; SELF.was = true;
    HOST.bodies.add(SELF.B, I);
  }
  // The people are drawn in a handful of draws, however many there are (v137, the owner's frame rate: each person was
  // about 14 draws, head, visor, two hands, two dots, two rays and a two-faced sign, both eyes): the heads (with their visors),
  // the hands and the dots are one InstancedMesh each with a colour per instance, the rays one LineSegments, the signs one
  // InstancedMesh of a quad that reads its picture from an atlas of the people's name tags (one slot a person; the back
  // face mirrors the picture, so it reads the right way round from either side). On top (Cards: on top) a name is still a
  // sprite of its own. `o` keeps what the tests and the rest of the shell know a person by (g, avatar, rays, dots, tag,
  // sign with its two faces, e, name), the rays and dots as empty objects that carry their pose, the rest plain. v296: 64
  // people (the owner, 6 December 2026: "test with 40 maybe even 60", an event with 40 planned): every cap 64 (until then 48,
  // and 32 signs), the signs' atlas 8 x 8 slots in about the bytes it had; n: what the last frame drew (the bench's room
  // people, HOST.collab.peopleDrawn), written in place a frame
  const PPL = { cap: 64, g: null, slots: null, n: { shown: 0, heads: 0, hands: 0, dots: 0, rays: 0, signs: 0, bodies: 0, unsigned: 0, still: 0, presHid: 0 }, at: 0 };   // (presHid: hands whose ray presenter mode leaves out)
  // (v329, the note "I see all these pretend hands in the air", 8 December 2026; the owner: they "Hung still, nobody there")
  // A ray (with its dot, and its hand's ball) that has not moved for STILL.ms, its origin within STILL.d and its direction
  // within STILL.deg of where it was then, shrinks to nothing over STILL.fade and stays away until it moves again: a
  // controller put down on a table or a sofa while its headset runs on (a headset set aside with its proximity sensor
  // off, a reload or What is new left open), drawn here as a ray hanging where nobody is. A ray on something (its hover
  // length, h[6], says it points at a node or a panel) waits STILL.aim instead: someone explaining what they point at.
  // That a held controller moves more than 5 mm or 1 degree within 5 s is our guess, not measured on a Quest (a lying
  // one jitters well under a millimetre, and presence rounds to 1 mm); a hand held very still fades and is back the
  // moment it moves. Their head, body (its hands too) and name are never faded.
  // Measured on what arrives (presence, 15 a second, every sender's release alike), per hand in the order they are sent,
  // on the arrival clock: a stall here (a page in the background) freezes the count rather than fading everyone at once
  const STILL = { ms: 5000, aim: 30000, fade: 1000, d: 0.005, deg: 1, lag: 250 };
  STILL.cos = Math.cos(STILL.deg * Math.PI / 180);
  // (v331) Directions arrive rounded to 0.001 a component (presenceOut's r3), so they are not unit length: an unchanged
  // ray's dot with itself is |d|^2, as low as cos 3.3 degrees, and before v331 four rays in ten never counted as still
  // (the v330 logs of room FJV: every set-down hand drawn whose logged deg was 1 or more). So the directions are compared
  // as unit ones: the dot against STILL.cos times both lengths (the reference's kept as s.n when it is taken); a
  // zero-length direction never counts as still by accident
  function stillIn(P, t) {
    const H = P.hands, S = P.still || (P.still = []);
    if (S.length !== H.length) S.length = 0;   // (a hand came or went: the list's order changed, every hand counts afresh)
    for (let i = 0; i < H.length; i++) {
      const h = H[i], s = S[i];
      if (s && Math.hypot(h[0] - s.p[0], h[1] - s.p[1], h[2] - s.p[2]) <= STILL.d &&
        h[3] * s.p[3] + h[4] * s.p[4] + h[5] * s.p[5] >= STILL.cos * (Math.hypot(h[3], h[4], h[5]) * s.n || 1)) continue;
      if (s) { for (let k = 0; k < 6; k++) s.p[k] = h[k]; s.t = t; } else S[i] = { p: h.slice(0, 6), t, n: 0 };
      const q = S[i].p; S[i].n = Math.hypot(q[3], q[4], q[5]);
    }
  }
  // hand i of a presence as drawn: 1 while it moves or for STILL.ms (STILL.aim on something) after, then down to 0 over
  // STILL.fade (0: not drawn); t the clock now, held at most STILL.lag past the last presence heard
  const stillK = (P, i, t) => {
    const s = P.still && P.still[i];
    if (!s) return 1;
    const h = P.hands[i], x = Math.min(t, P.at + STILL.lag) - s.t - (h && h[6] > 0.05 ? STILL.aim : STILL.ms);
    return x <= 0 ? 1 : Math.max(0, 1 - x / STILL.fade);
  };
  function peopleBuild() {
    if (PPL.g) return;
    const cap = PPL.cap, G = PPL.g = new THREE.Group(); G.name = 'people';
    // head and visor merged, the visor's vertex colour dark (it takes a little of the person's colour with it)
    const hg = new THREE.SphereGeometry(0.1, 20, 14).applyMatrix4(new THREE.Matrix4().makeScale(1, 1.18, 1.08)), vg = new THREE.BoxGeometry(0.17, 0.065, 0.06).translate(0, 0.015, -0.085);
    const parts = [[hg, [1, 1, 1]], [vg, [0.043, 0.071, 0.125]]];
    let nv = 0, ni = 0; for (const [g] of parts) { nv += g.attributes.position.count; ni += g.index.count; }
    const pos = new Float32Array(nv * 3), col = new Float32Array(nv * 3), idx = new Uint16Array(ni);
    let ov = 0, oi = 0;
    for (const [g, c] of parts) {
      const a = g.attributes.position, n = a.count;
      pos.set(a.array, ov * 3); for (let k = 0; k < n; k++) col.set(c, (ov + k) * 3);
      for (let k = 0; k < g.index.count; k++) idx[oi + k] = g.index.array[k] + ov;
      ov += n; oi += g.index.count;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); geo.setIndex(new THREE.BufferAttribute(idx, 1));
    const inst = (g, mat, n, order) => {
      const m = new THREE.InstancedMesh(g, mat, n);
      m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      m.setColorAt(0, new THREE.Color(1, 1, 1)); m.instanceColor.setUsage(THREE.DynamicDrawUsage);   // (before its first draw: the program depends on it)
      m.frustumCulled = false; m.count = 0; m.visible = false; m.renderOrder = order || 0;
      G.add(m);
      return m;
    };
    PPL.heads = inst(geo, new THREE.MeshBasicMaterial({ vertexColors: true }), cap, 0);
    PPL.hands = inst(new THREE.SphereGeometry(0.04, 12, 10), new THREE.MeshBasicMaterial(), cap * 2, 0);
    PPL.dots = inst(new THREE.SphereGeometry(0.012, 10, 8), new THREE.MeshBasicMaterial({ depthTest: false, depthWrite: false }), cap * 2, 59);
    // the rays: one line a hand, from its origin to where it points, in the person's colour
    const rg = new THREE.BufferGeometry();
    rg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(cap * 2 * 2 * 3), 3).setUsage(THREE.DynamicDrawUsage));
    rg.setAttribute('color', new THREE.BufferAttribute(new Float32Array(cap * 2 * 2 * 3), 3).setUsage(THREE.DynamicDrawUsage));
    rg.setDrawRange(0, 0);
    PPL.rays = new THREE.LineSegments(rg, new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.8, depthTest: false, depthWrite: false }));
    PPL.rays.frustumCulled = false; PPL.rays.renderOrder = 58; PPL.rays.visible = false; G.add(PPL.rays);
    // the signs: a quad, one atlas slot a person, double sided, its picture mirrored on the back face, in the scene as the
    // labels' signs are (first of the see-through things, writing depth). v296: 8 x 8 slots of 256 x 64 (2048 x 512: 1.6 %
    // more bytes than v137's 4 x 8 slots of 384 x 84, 1536 x 672), each name tag (384 x 84) drawn at 256 x 56 in the
    // middle of its slot (pw, ph, oy: two thirds of its pixels each way, the sign's shape kept), and only that read back
    const A = PPL.atlas = { cols: 8, rows: 8, cw: 256, ch: 64, pw: 256, ph: 56, oy: 4, cv: document.createElement('canvas') };
    A.cv.width = A.cols * A.cw; A.cv.height = A.rows * A.ch;
    A.tex = new THREE.CanvasTexture(A.cv); A.tex.generateMipmaps = false; A.tex.minFilter = THREE.LinearFilter;
    PPL.slots = new Array(A.cols * A.rows).fill('');
    const sg = new THREE.PlaneGeometry(0.3, 0.066);
    sg.setAttribute('aTag', new THREE.InstancedBufferAttribute(new Float32Array(cap * 4), 4).setUsage(THREE.DynamicDrawUsage));
    const sm = new THREE.MeshBasicMaterial({ map: A.tex, transparent: true, alphaTest: 0.1, side: THREE.DoubleSide });
    // (r187's names from r152: a map's coordinates are vMapUv, and no mapTexelToLinear (the texture is linear, so it was
    // the identity); r128's text on r128)
    const mapNew = !!(THREE.COMPAT && THREE.COMPAT.rev >= 152);
    sm.onBeforeCompile = sh => {
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aTag;\nvarying vec4 vTag;').replace('#include <uv_vertex>', '#include <uv_vertex>\nvTag = aTag;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec4 vTag;').replace('#include <map_fragment>',
        (mapNew ? 'vec2 tuv = vMapUv;' : 'vec2 tuv = vUv;') + ' if (!gl_FrontFacing) tuv.x = 1.0 - tuv.x;\nvec4 texelColor = texture2D( map, vec2( vTag.x + tuv.x * vTag.z, vTag.y + tuv.y * vTag.w ) );\n' +
        (mapNew ? '' : 'texelColor = mapTexelToLinear( texelColor );\n') + 'diffuseColor *= texelColor;');
    };
    sm.customProgramCacheKey = () => 'people-sign';
    PPL.signMat = sm;
    PPL.signs = inst(sg, sm, cap, -1); PPL.signs.instanceColor = null;   // (no colour a sign: its picture is its own)
    PPL.signs.geometry = sg;
    OV.room.add(G);
  }
  // an atlas slot for a person (-1: none free, 64 at most since v296; their name goes unsigned)
  function tagSlot(id) { let k = PPL.slots.indexOf(id); if (k < 0) { k = PPL.slots.indexOf(''); if (k >= 0) PPL.slots[k] = id; } return k; }
  function tagDraw(o) {
    const A = PPL.atlas, k = o.slot;
    if (k < 0 || !o.tagCv) return;
    const x = (k % A.cols) * A.cw, y = Math.floor(k / A.cols) * A.ch, c = A.cv.getContext('2d');
    c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'copy'; c.clearRect(x, y, A.cw, A.ch); c.globalCompositeOperation = 'source-over'; c.drawImage(o.tagCv, 0, 0, o.tagCv.width, o.tagCv.height, x, y + A.oy, A.pw, A.ph);
    A.tex.needsUpdate = true; o.drawnSlot = k;
  }
  function personFor(id) {
    let o = OV.people.get(id);
    if (o) return o;
    peopleBuild();
    o = { g: new THREE.Group(), avatar: new THREE.Group(), rays: [], dots: [], hands: [{ visible: false }, { visible: false }], fade: [0, 0], head: { visible: true }, color: '', rgb: [1, 1, 1], name: null, e: null, slot: tagSlot(id), drawnSlot: -2 };
    for (let i = 0; i < 2; i++) { const line = new THREE.Object3D(), dot = new THREE.Object3D(); o.rays.push(line); o.dots.push(dot); o.g.add(line, dot); }
    o.tagCv = document.createElement('canvas'); o.tagCv.width = 384; o.tagCv.height = 84;
    o.tagTex = new THREE.CanvasTexture(o.tagCv);
    o.tag = new THREE.Sprite(new THREE.SpriteMaterial({ map: o.tagTex, transparent: true, depthTest: false, depthWrite: false }));
    o.tag.renderOrder = 57; o.tag.scale.set(0.3, 0.066, 1);
    // cards in 3D: the tag as a sign turned with the head (an instance of the signs' mesh: its two faces are the shared
    // material, as the tests read them: each reads the right way round, writing depth, corners cut away)
    o.sign = { visible: false, position: new THREE.Vector3(), yaw: 0, children: [0, 1].map(() => ({ visible: true, renderOrder: -1, material: PPL.signMat })) };
    o.g.add(o.avatar, o.tag);
    OV.room.add(o.g); OV.people.set(id, o);
    return o;
  }
  function dropPerson(id) {
    const o = OV.people.get(id);
    if (!o) return;
    o.g.parent.remove(o.g);
    o.g.traverse(x => { if (x.geometry) x.geometry.dispose(); if (x.material) { if (x.material.map) x.material.map.dispose(); x.material.dispose(); } });
    const k = PPL.slots ? PPL.slots.indexOf(id) : -1; if (k >= 0) PPL.slots[k] = '';
    OV.people.delete(id);
  }
  // the cards' mode (HOST.xr.cards: the station cards and the name tags with the story panels; an older shell: its labels)
  const cardMode = () => (HOST.xr.cards ? HOST.xr.cards() : HOST.xr.labels());
  // on the preview camera its own switches (this device's, never the room's): the name tags follow its Labels, the circles'
  // cards its Cards; shown: as the room has them, in 3D where the room hides them (pcShown, the preview camera below)
  const tagMode = () => (CAM.pc ? pcShown(PC.opt.labels, cardMode(), 'fixed') : cardMode());
  const stCardMode = () => (CAM.pc ? pcShown(PC.opt.cards, cardMode(), 'fixed') : cardMode());
  const _M = new THREE.Matrix4(), _c = new THREE.Color(), _ONE = new THREE.Vector3(1, 1, 1), _fs = new THREE.Vector3(1, 1, 1);
  const NOM = Object.freeze({});   // (a person the members list does not have yet)
  function drawPeople(dt) {
    const k0 = 1 - Math.exp(-dt / 0.06);   // without ts: eased towards the latest presence (time constant 60 ms)
    const vr = HOST.mode !== 'immersive-ar', cm = tagMode();
    // (a camera, camera mode: never drawn; a camera itself draws everyone in a headset, or nobody: its People switch)
    for (const id of OV.people.keys()) if (!C.pres.has(id) || !C.pres.get(id).head || C.pres.get(id).cam || (CAM.on && !CAM.people)) dropPerson(id);
    const L = liveSt(), all = !L || peopleAll() || CAM.on;
    // (presenter mode, PR: nobody's ray or dot but the presenter's; their hands and bodies as ever)
    const pz = presId();
    let nH = 0, nHa = 0, nD = 0, nR = 0, nS = 0, nV = 0, nB = 0, nU = 0, nSt = 0, nP = 0;
    const tNow = performance.now();
    const cones = eyeCones();   // (v222: bodies out of view are not solved or drawn)
    const cap = PPL.cap, B = PPL.g ? { h: PPL.heads, ha: PPL.hands, d: PPL.dots, s: PPL.signs, r: PPL.rays } : null;
    for (const [id, P] of C.pres) {
      if (!P.head || P.cam || (CAM.on && !CAM.people)) continue;
      const o = personFor(id), m = member(id) || NOM, col = m.color || '#f2f6fc', name = m.name || 'Someone';
      if (!B) return drawPeople(dt);   // (made just now: again with the meshes)
      o.g.visible = all || P.st === L.id;
      if (!o.g.visible) { o.e = null; continue; }   // (shown again where they are then, not gliding from where they were)
      nV++;
      if (o.color !== col) { o.color = col; _c.set(col); o.rgb = [_c.r, _c.g, _c.b]; }
      if (o.slot < 0) o.slot = tagSlot(id);
      if (o.name !== name || (o.slot >= 0 && o.drawnSlot !== o.slot)) {
        const first = o.name !== name;
        o.name = name;
        const ctx = o.tagCv.getContext('2d');
        ctx.clearRect(0, 0, 384, 84); rr(ctx, 2, 2, 380, 80, 16); ctx.fillStyle = 'rgba(3,8,16,0.85)'; ctx.fill();
        ctx.fillStyle = col; ctx.fillRect(2, 2, 10, 80);
        ctx.font = FONT(40, 700); ctx.fillStyle = INK; ctx.textBaseline = 'middle'; ctx.fillText(fit(ctx, name, 340), 28, 44);
        if (first) o.tagTex.needsUpdate = true;
        tagDraw(o);
      }
      // where they were DELAY ago, between the samples around that moment (smoothing), exactly; else eased to the latest
      const S = bufAt(P.buf, o.mix || (o.mix = personMixer())), k = S ? 1 : k0, h = S ? S.head : P.head, hands = S ? S.hands : P.hands;
      // (shown again, or at another station: a body's feet planted afresh under it, not walked over from where they were)
      const jump = !o.e || o.st !== P.st;
      o.st = P.st;
      if (!o.e) o.e = { p: new THREE.Vector3(h[0], h[1], h[2]), q: new THREE.Quaternion(h[3], h[4], h[5], h[6]), hands: [] };
      o.e.p.lerp(_v.set(h[0], h[1], h[2]), k); o.e.q.slerp(_q.set(h[3], h[4], h[5], h[6]), k);
      o.avatar.position.copy(o.e.p); o.avatar.quaternion.copy(o.e.q);
      o.avatar.visible = vr || !m.here;
      // a body in place of the head and hands (People's bodies, above: Bodies on and bodies.js ready), else the head
      o.asBody = o.avatar.visible && BOD.drawing && bodiesOn();
      if (o.avatar.visible && !o.asBody && nH < cap) { _M.compose(o.e.p, o.e.q, _ONE).toArray(B.h.instanceMatrix.array, nH * 16); B.h.instanceColor.array.set(o.rgb, nH * 3); nH++; }
      // the name, a card as the station cards are (HOST.xr.cards): on top of everything (a sprite), in 3D (a sign over the
      // head, upright and turned to you, hidden by what stands in front of it; just over a body's helmet) or hidden
      o.tag.position.set(o.e.p.x, o.e.p.y + (o.asBody ? 0.2 : 0.24), o.e.p.z);
      o.tag.visible = cm === 'face'; o.sign.visible = cm === 'fixed';
      if (o.sign.visible) {
        o.sign.position.copy(o.tag.position);
        if (R.headOK) o.sign.yaw = Math.atan2(R.hr.x - o.sign.position.x, R.hr.z - o.sign.position.z);
        else { _v.set(0, 0, -1).applyQuaternion(o.e.q); o.sign.yaw = Math.atan2(-_v.x, -_v.z) + Math.PI; }   // (turned with the person)
        if (o.slot < 0) nU++;
        if (o.slot >= 0 && nS < cap) {
          _M.compose(o.sign.position, _q.setFromAxisAngle(_Y, o.sign.yaw), _ONE).toArray(B.s.instanceMatrix.array, nS * 16);
          const A = PPL.atlas, a = B.s.geometry.attributes.aTag.array, j = nS * 4;
          a[j] = (o.slot % A.cols) * A.cw / A.cv.width; a[j + 1] = 1 - (Math.floor(o.slot / A.cols) * A.ch + A.oy + A.ph) / A.cv.height; a[j + 2] = A.pw / A.cv.width; a[j + 3] = A.ph / A.cv.height;
          nS++;
        }
      }
      for (let i = 0; i < 2; i++) {
        // (v329: a ray that has hung still for STILL.ms shrinks away, STILL above; f its size now, 0 gone)
        const H = hands[i], f = H ? stillK(P, i, tNow) : 0, on = f > 0, ray = on && (pz === null || id === pz);
        if (H && !on) nSt++;
        if (on && !ray) nP++;
        o.fade[i] = f;
        // (a hand drawn: a ball where its ray starts, or the body's own, both of them, held or hanging)
        o.rays[i].visible = o.dots[i].visible = ray; o.hands[i].visible = o.avatar.visible && (on || o.asBody);
        if (!on) { o.e.hands[i] = null; continue; }
        let E = o.e.hands[i];
        if (!E) E = o.e.hands[i] = { o: new THREE.Vector3(H[0], H[1], H[2]), d: new THREE.Vector3(H[3], H[4], H[5]), len: H[6] };
        E.o.lerp(_v.set(H[0], H[1], H[2]), k); E.d.lerp(_v.set(H[3], H[4], H[5]), k).normalize(); E.len += (H[6] - E.len) * k;
        const len = (E.len > 0.05 ? E.len : 1.2) * f;
        // the line runs along its +z: turned to the ray's direction in room coordinates (lookAt would want world ones)
        o.rays[i].position.copy(E.o); o.rays[i].quaternion.setFromUnitVectors(_Z, E.d); o.rays[i].scale.set(1, 1, len);
        o.dots[i].position.copy(E.o).addScaledVector(E.d, len);
        _fs.setScalar(f);
        if (ray && nR < cap * 2) {
          const pa = B.r.geometry.attributes.position.array, ca = B.r.geometry.attributes.color.array, j = nR * 6;
          pa[j] = E.o.x; pa[j + 1] = E.o.y; pa[j + 2] = E.o.z; pa[j + 3] = o.dots[i].position.x; pa[j + 4] = o.dots[i].position.y; pa[j + 5] = o.dots[i].position.z;
          for (let v = 0; v < 2; v++) { ca[j + v * 3] = o.rgb[0]; ca[j + v * 3 + 1] = o.rgb[1]; ca[j + v * 3 + 2] = o.rgb[2]; }
          if (nD < cap * 2) { _M.compose(o.dots[i].position, _q.identity(), _fs).toArray(B.d.instanceMatrix.array, nD * 16); const ic = B.d.instanceColor.array; for (let c = 0; c < 3; c++) ic[nD * 3 + c] = o.rgb[c] + (1 - o.rgb[c]) * 0.5; nD++; }
          nR++;
        }
        if (o.hands[i].visible && !o.asBody && nHa < cap * 2) { _M.compose(E.o, _q.identity(), _fs).toArray(B.ha.instanceMatrix.array, nHa * 16); B.ha.instanceColor.array.set(o.rgb, nHa * 3); nHa++; }
      }
      if (o.asBody && !bodyOf(o, id, S ? S.g : P.g, k, jump, dt, cones && !bodySeen(o.e.p))) o.asBody = false;   // (no room left: the head next frame)
      if (o.asBody) nB++;
    }
    { const N = PPL.n; N.shown = nV; N.heads = nH; N.hands = nHa; N.dots = nD; N.rays = nR; N.signs = nS; N.bodies = nB; N.unsigned = nU; N.still = nSt; N.presHid = nP; PPL.at = performance.now(); }
    if (!B) return;
    const set = (m, n, cl) => {
      m.count = n; m.visible = n > 0;
      if (!n) return;
      m.instanceMatrix.clearUpdateRanges(); m.instanceMatrix.addUpdateRange(0, n * 16); m.instanceMatrix.needsUpdate = true;
      if (cl && m.instanceColor) { m.instanceColor.clearUpdateRanges(); m.instanceColor.addUpdateRange(0, n * 3); m.instanceColor.needsUpdate = true; }
    };
    set(B.h, nH, true); set(B.ha, nHa, true); set(B.d, nD, true); set(B.s, nS, false);
    if (nS) { const at = B.s.geometry.attributes.aTag; at.clearUpdateRanges(); at.addUpdateRange(0, nS * 4); at.needsUpdate = true; }
    B.r.visible = nR > 0; B.r.geometry.setDrawRange(0, nR * 2);
    if (nR) for (const n of ['position', 'color']) { const at = B.r.geometry.attributes[n]; at.clearUpdateRanges(); at.addUpdateRange(0, nR * 6); at.needsUpdate = true; }
  }
  // the previews of the stations that are not live here (the live one has no card and no icon, and its ring only with
  // Show all rings). In a circle (a live station here) the others show their icons only (the owner, 30 October 2026,
  // after v100: "Once inside a story hide the circles and show only the 3d icons, show circle once a person moves close
  // to the 3d icon of that story"; before, 29 October, rings only): another station's ring comes back within RING.near of
  // its spot, so you see where to step in, and a ray resting on an icon, a ring or the card it brought up shows that
  // station's card for as long as it points, fading about 2 s after (PEEK), so you can tell which story it is without
  // walking over. Your own station's ring is hidden as long as it is yours, wherever you walk (the owner, 31 October:
  // "just hide it once i am inside, only show it if i turn on the show all rings in the menu"): not drawn and not
  // pointable. Show all rings (the menu's Circles tab; this headset's own, kept here and never in the room) shows every
  // ring at any distance, yours too. Before any circle everything shows
  // With the circles asked first (the room's setting) no ring is drawn at all, the lobby's and your own too, unless Show all
  // rings is on (the owner, 6 November 2026: "Circles should not show at all when not in all circles on mode since entering
  // them is now done via selection by clicking the card and accepting"): the cards and icons stay, they are what you press
  HOST.settings.def({ key: 'rings', store: 'collabRings', def: false, kind: 'bool', on: 'all', off: null, get: () => RINGS.all, set: v => setRingsAll(v) });
  const RINGS = { all: HOST.settings.load('rings') }, ringsAll = () => RINGS.all;
  function setRingsAll(on) { RINGS.all = !!on; HOST.settings.save('rings', RINGS.all); log('rings', { all: !!on }); changed(); }
  // The other circles hidden (HOST.collab.hideOthers, for the studio: a scene of its own in the room): while on and this
  // headset is at a studio station, every other station's ring, card and icon is neither drawn nor pointable (people stay
  // as they are); it lapses when the live station or its story changes (sig: what it was asked for). Pages are as ever
  const HIDE = { on: false, sig: '' };
  const hideSig = () => { const L = liveSt(); return L ? L.id + '|' + L.story : ''; };
  function hideOthers(on) {
    on = !!on;
    if (on !== HIDE.on || (on && HIDE.sig !== hideSig())) log('hide others', { on, st: C.live });
    HIDE.on = on; HIDE.sig = on ? hideSig() : '';
    return hidingOthers();
  }
  function hidingOthers() {
    if (HIDE.on && HIDE.sig !== hideSig()) { HIDE.on = false; HIDE.sig = ''; log('hide others', { on: false, why: 'station' }); }
    const L = HIDE.on && liveSt();
    // (and while Everyone into one story holds: nothing of the other circles in a headset, its own circle's aside)
    return !!(L && (HOST.page(L.story) || {}).hide && HOST.session) || !!(HOST.session && sameNow());
  }
  const HOV = [];   // what the controllers point at, this frame
  // (drawOverlay fills it: C.hov's entries pointed within the last 250 ms, as hovOf; atMenu: one at the menu)
  const HOVT = { t: 0 }, hovPush = h => { if (h && HOVT.t - h.at < 250) HOV.push(h); };
  const atMenu = h => h.target.kind === 'panel' || h.target.kind === 'storypanel';
  const PEEK = { hold: 2000, in: 12, out: 5 };   // (ms shown after the pointing stops; how fast it comes and goes, per s)
  const RING = { y: 0.5, near: 2, far: 2.2, in: 6, out: 4 };   // (its height over the floor; m from its spot: in a circle a ring shows within near and goes beyond far; how fast)
  const CARD_Y = 1.45;   // a station's card: its middle over the floor (its top edge at 1.6 m, under the icon at ICON.y)
  // the card fades as your head comes within CARD_NEAR of its ring's middle (walking in, it would be in your face)
  const CARD_NEAR = [0.45, 0.8];
  const DIRTY = [];   // (the cards whose content changed this frame: one of them drawn, drawPreviews)
  const DP = { ids: new Set(), hov: new Set() };
  function drawPreviews(dt) {
    const ids = DP.ids, hovSt = DP.hov, cm = stCardMode(), L = liveSt(), t = performance.now();
    haloBuild(); HALO.n = 0;
    ICON.okNow = dt < 1.4 / (hzTarget() || 72);   // (this frame was not late: a miniature may be built, iconDef)
    ids.clear(); for (const s of C.st) ids.add(s.id);
    hovSt.clear(); for (const h of HOV) if (h.target.kind === 'station') hovSt.add(h.target.id);
    whoRefresh();
    for (const [id, o] of OV.rings) if (!ids.has(id)) {
      o.g.remove(o.icon.g);   // (its model and glow are the story's, kept for the next station of it)
      o.g.parent.remove(o.g); o.g.traverse(x => { if (x.geometry) x.geometry.dispose(); }); o.mat.dispose(); OV.rings.delete(id);
    }
    const yours = s => s.id === C.live && (s.story === HOST.curKey || cards());   // (your live station: its story, or an All stories circle's cards, in front of you)
    for (const [id, o] of OV.cards) if (!ids.has(id) || yours(C.stById.get(id))) {
      o.mesh.parent.remove(o.mesh); o.mesh.geometry.dispose(); o.tex.dispose(); o.mesh.material.dispose(); o.edge.material.dispose(); OV.cards.delete(id);
    }
    const hide = hidingOthers(), keep = hide && sameNow();   // (Everyone into one story: its circle is never one of the others)
    for (const s of C.st) {
      const r = ringFor(s), live = yours(s), hov = hovSt.has(s.id);
      // its ring: always before any circle, with Show all rings and while carried; in a circle another station's only
      // near its spot, your own never
      // (the room's arc, in a headset at it: nothing, its cards are the circle; one that became a circle while this headset
      // was at it, never walked into: its ring while you stand outside it, so you see where it is)
      // (circles asked first: none, unless Show all rings; the others hidden at a studio station: none of theirs, nor their
      // cards and icons, nothing of them to point at: r.hid, r.noRing)
      const S = shown(s), d = R.headOK ? Math.hypot(R.hr.x - S.x, R.hr.z - S.z) : 0, own = !!L && s.id === L.id, arc = s.arc && here();
      r.hid = hide && !own && !(keep && keep.s.id === s.id); r.noRing = r.hid || (askFor(s) && !RINGS.all);
      const nw = arc || r.noRing ? 0 : !L || RINGS.all || MV.id === s.id || (own && C.arcd === s.id && d > NEAR) || (!own && d < (r.near > 0.5 ? RING.far : RING.near)) ? 1 : 0;
      if (r.near === undefined) r.near = nw;
      r.near += (nw - r.near) * (1 - Math.exp(-dt * (nw ? RING.in : RING.out)));
      if (Math.abs(nw - r.near) < 0.01) r.near = nw;
      r.mat.opacity = (live ? 0.3 : MV.id === s.id ? 1 : 0.75) * r.near;
      r.ring.visible = r.tip.visible = r.near > 0.02;
      if (!r.sh) r.sh = { kind: 'station', id: s.id, live };
      r.sh.live = live; r.ring.userData.shell = r.ball.userData.shell = r.sh;   // (the live one: only to move it; one object kept, v137)
      // in a circle, another station's card and icon only while pointed at (or carried), fading after
      if (hov || MV.id === s.id || ASK.id === s.id) r.seenAt = t;   // (and while you are asked whether to go into it)
      const peek = !L || s.id === L.id || t - (r.seenAt || -1e9) < PEEK.hold, want = peek ? 1 : 0;
      if (r.peek === undefined) r.peek = want;
      r.peek += (want - r.peek) * (1 - Math.exp(-dt * (peek ? PEEK.in : PEEK.out)));
      if (Math.abs(want - r.peek) < 0.01) r.peek = want;
      // its icon in every mode (not a card: with cards hidden it tells the circles apart), but not over your own station
      iconStep(r, S, !live && !arc && !r.hid, dt);
      if (live || arc || r.hid) { const c = OV.cards.get(s.id); if (c) c.mesh.visible = false; continue; }
      // cards hidden: no card (the ring stays, to walk up to, point at and move); in a circle none unless pointed at
      const c = cardFor(s, cm), k = r.peek * Math.min(1, Math.max(0, ((R.headOK ? d : 9) - CARD_NEAR[0]) / (CARD_NEAR[1] - CARD_NEAR[0])));
      const shows = cm !== 'hidden' && k > 0.02;
      c.mesh.visible = shows && !!c.sig;   // (a card never drawn yet waits for its turn: nothing blank goes to the GPU)
      c.mesh.material.opacity = c.edge.material.opacity = k;
      if (!shows) continue;
      c.hover = hov; c.edge.visible = hov || MV.id === s.id;   // (pointed at or carried: its edge lit, the card as it is)
      const sg = cardSig(s);
      if (sg !== c.sig) DIRTY.push({ c, s, sg, pri: hov || MV.id === s.id ? -1 : d });
    }
    haloEnd();
    // at most one card drawn again (and so sent to the GPU) a frame (v136: twenty cards with mipmaps in one frame were a
    // dropped frame on a headset), the one pointed at or carried first, then the nearest; the others wait their turn
    if (DIRTY.length) {
      let b = DIRTY[0];
      for (const e of DIRTY) if (e.pri < b.pri) b = e;
      drawCard(b.c, b.s, b.sg); b.c.mesh.visible = true;
      DIRTY.length = 0;
    }
  }

