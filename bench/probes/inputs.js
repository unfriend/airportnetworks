// A bench probe (tools/bench/SPEC.md 10): what the headset's inputs are, and what draws at the middle of the left eye (the
// eye the bench's pictures show). Every picture of a headset lying on the table shows a pale blue ball with a thin ray from
// it; the stories' controller rays (tools/engine/e5_xr.js xrController, the studio's e8_xr.js, home.js) are 0x9fe8ff, a
// 6 mm ball at the ray's start, and show whenever the session has an input source at that index with a pose (a
// controller lying idle, or a hand that hand tracking thinks it sees: three.js gives a hand's source a ray too). This says
// which. Read-only: one session frame callback a sample (no listener added), three.js's controller groups as they are
// (getController only: every story has made both; the grip and hand spaces are read from the frame, not made, unless
// args.make), its own raycaster over the visible meshes. args: { samples (1 to 6, 3), gap (ms, 100 to 600, 250), make }.
// Reports: sources (a), poses (b: the target ray, grip and the hand's wrist and fingertips in the reference space, each
// from the head and from the left eye: distance, off the eye's axis, where it falls in the picture, how wide the 6 mm
// ball looks there), ctrls (c: three.js's groups 0 and 1, the story's own XR.ctrls state, and every visible thing under
// them), centre (d: the first visible things on rays from the left eye, straight ahead and 5 and 12 degrees round it),
// pale (e: visible things coloured near #a8e4ff) and near (visible things within 0.5 m of the left eye)
HOST.bench.probe('inputs', async (api, args) => {
  const T0 = performance.now(), A = args && typeof args === 'object' ? args : {};
  const samples = Math.min(6, Math.max(1, Math.round(+A.samples || 3))), gap = Math.min(600, Math.max(100, +A.gap || 250));
  const r = HOST.renderer, S = HOST.session, D2R = Math.PI / 180;
  const R3 = v => Math.round(v * 1000) / 1000, R1 = v => Math.round(v * 10) / 10;
  const P3 = v => [R3(v.x), R3(v.y), R3(v.z)];
  const G = (f, d) => { try { const v = f(); return v === undefined ? d : v; } catch (e) { return d; } };
  const out = { story: api.story(), xr: api.session(), mode: HOST.mode || '', home: !HOST.curKey };
  if (!S || !r) { out.why = 'no headset session'; return out; }
  out.session = { visibility: S.visibilityState, features: G(() => Array.from(S.enabledFeatures || []), null), hostInputs: (HOST.inputs || []).length };
  // (a) the session's input sources
  const desc = (s, i) => {
    const gp = s.gamepad;
    return { i, hand: s.handedness, mode: s.targetRayMode, xrHand: s.hand ? s.hand.size : null, profiles: Array.from(s.profiles || []).slice(0, 6), grip: !!s.gripSpace,
      gamepad: gp ? { buttons: gp.buttons.length, axes: gp.axes.length, pressed: gp.buttons.map((b, k) => (b.pressed ? k : -1)).filter(k => k >= 0), touched: gp.buttons.map((b, k) => (b.touched ? k : -1)).filter(k => k >= 0), axesNow: Array.from(gp.axes).map(R3), mapping: gp.mapping } : null };
  };
  out.sources = Array.from(S.inputSources || []).map(desc);
  // (b) poses: a session frame callback of our own (the frame is live only inside it), samples spaced by gap
  const T = THREE, M4 = () => new T.Matrix4(), V3 = () => new T.Vector3();
  const cam = G(() => api.peek("typeof GL !== 'undefined' ? GL.camera : null"), null);
  // (three.js's world from the reference space: the camera's parent, if any; three.js poses its camera as parent x viewer pose)
  const W = cam && cam.parent ? cam.parent.matrixWorld.clone() : M4();
  const frameOnce = () => new Promise(res => {
    let id = 0, done = false;
    const to = setTimeout(() => { if (!done) { done = true; G(() => S.cancelAnimationFrame(id)); res(null); } }, 1500);
    id = S.requestAnimationFrame((t, fr) => {
      if (done) return;
      done = true; clearTimeout(to);
      try {
        const ref = r.xr.getReferenceSpace(), vp = ref ? fr.getViewerPose(ref) : null;
        if (!vp) { res({ why: 'no viewer pose' }); return; }
        const head = M4().fromArray(vp.transform.matrix), eye = vp.views && vp.views[0] ? M4().fromArray(vp.views[0].transform.matrix) : head.clone();
        const proj = vp.views && vp.views[0] ? M4().fromArray(vp.views[0].projectionMatrix) : null;
        const hi = head.clone().invert(), ei = eye.clone().invert();
        // a point in the reference space: from the head and from the left eye, and where the left eye's picture has it
        const see = (p, rad) => {
          const h = p.clone().applyMatrix4(hi), e = p.clone().applyMatrix4(ei), d = e.length(), o = { d: R3(h.length()), eye: R3(d) };
          o.off = R1(d > 1e-6 ? Math.acos(Math.max(-1, Math.min(1, -e.z / d))) / D2R : 0);
          o.bearing = R1(Math.atan2(e.x, -e.z) / D2R); o.elev = R1(Math.atan2(e.y, Math.hypot(e.x, e.z)) / D2R);
          if (proj) { const c = new T.Vector4(e.x, e.y, e.z, 1).applyMatrix4(proj); if (c.w > 0) o.pic = [R3((c.x / c.w + 1) / 2), R3((1 - c.y / c.w) / 2)]; else o.pic = 'behind'; }
          if (rad) o.deg = R1(2 * Math.atan(rad / Math.max(1e-6, d)) / D2R);   // (how wide a ball of that radius looks)
          return o;
        };
        const pose = (space, rad) => {
          if (!space) return null;
          const p = fr.getPose(space, ref);
          if (!p) return { pose: null };
          const m = M4().fromArray(p.transform.matrix), at = V3().setFromMatrixPosition(m), fw = V3().set(0, 0, -1).transformDirection(m), hf = fw.clone().transformDirection(hi);
          return Object.assign({ at: P3(at), emulated: !!p.emulatedPosition, dirFromHead: [R1(Math.atan2(hf.x, -hf.z) / D2R), R1(Math.asin(Math.max(-1, Math.min(1, hf.y))) / D2R)] }, see(at, rad));
        };
        const joint = (s, name) => { const j = s.hand && s.hand.get && s.hand.get(name), p = j && fr.getJointPose ? fr.getJointPose(j, ref) : null; return p ? Object.assign({ r: R3(p.radius || 0) }, see(V3().setFromMatrixPosition(M4().fromArray(p.transform.matrix)))) : null; };
        const src = Array.from(fr.session.inputSources || []).map((s, i) => {
          const o = { i, hand: s.handedness, mode: s.targetRayMode, ray: pose(s.targetRaySpace, 0.006), grip: pose(s.gripSpace) };
          if (s.hand) {
            let n = 0;
            if (fr.getJointPose) for (const j of s.hand.values()) if (fr.getJointPose(j, ref)) n++;
            o.joints = { tracked: n, of: s.hand.size, wrist: joint(s, 'wrist'), index: joint(s, 'index-finger-tip'), thumb: joint(s, 'thumb-tip') };
          }
          return o;
        });
        const hp = V3().setFromMatrixPosition(head), hfw = V3().set(0, 0, -1).transformDirection(head);
        const fov = proj ? { h: R1(2 * Math.atan(1 / proj.elements[0]) / D2R), v: R1(2 * Math.atan(1 / proj.elements[5]) / D2R) } : null;
        res({ t: Math.round(t), head: { at: P3(hp), yaw: R1(Math.atan2(-hfw.x, -hfw.z) / D2R), pitch: R1(Math.asin(Math.max(-1, Math.min(1, hfw.y))) / D2R), emulated: !!vp.emulatedPosition },
          eyeOff: P3(V3().setFromMatrixPosition(eye).applyMatrix4(hi)), fov, src, _head: head, _eye: eye, _proj: proj });
      } catch (e) { res({ why: 'the frame threw: ' + String(e && e.message || e).slice(0, 120) }); }
    });
  });
  const got = [];
  for (let k = 0; k < samples; k++) { if (k) await api.wait(gap); got.push(await frameOnce()); }
  const F = got.find(x => x && x._head) || null;
  const strip = x => (x ? Object.assign({}, x, { _head: undefined, _eye: undefined, _proj: undefined }) : null);
  out.poses = strip(F) || (got[0] ? { why: got[0].why || 'no frame' } : { why: 'no session frame came within 1.5 s' });
  // (the later samples: only where each source's ray starts, so a hand that jitters or a controller lying still shows)
  out.later = got.slice(1).map(x => (x && x.src ? x.src.map(s => (s.ray && s.ray.at ? s.ray.at : null)) : null));
  // the left eye and the head in three.js's world (W x the frame's pose), for the scene's side below
  const headW = F ? W.clone().multiply(F._head) : (cam ? cam.matrixWorld.clone() : null), eyeW = F ? W.clone().multiply(F._eye) : headW;
  if (!headW) { out.why = 'no head pose'; return out; }
  const eyeP = V3().setFromMatrixPosition(eyeW), eyeI = eyeW.clone().invert(), headI = headW.clone().invert(), proj = F && F._proj;
  const seeW = (p, rad) => {
    const e = p.clone().applyMatrix4(eyeI), d = e.length(), o = { d: R3(p.clone().applyMatrix4(headI).length()), eye: R3(d), off: R1(d > 1e-6 ? Math.acos(Math.max(-1, Math.min(1, -e.z / d))) / D2R : 0) };
    if (proj) { const c = new T.Vector4(e.x, e.y, e.z, 1).applyMatrix4(proj); o.pic = c.w > 0 ? [R3((c.x / c.w + 1) / 2), R3((1 - c.y / c.w) / 2)] : 'behind'; }
    if (rad) o.deg = R1(2 * Math.atan(rad / Math.max(1e-6, d)) / D2R);
    return o;
  };
  // the scene: the story's (GL.scene), the studio's (collab.scene()), or the shell's Stories screen's (HOST.home.scene)
  const scene = G(() => api.peek("typeof GL !== 'undefined' && GL.scene ? GL.scene : null"), null) || G(() => HOST.cur.collab.scene(), null) || G(() => HOST.home.scene, null);
  out.scene = scene ? (scene.name || scene.type) + (HOST.curKey ? '' : ' (home)') : null;
  const chain = o => { const a = []; for (let p = o; p && a.length < 5; p = p.parent) a.push(p.name || p.type); return a; };
  const shown = o => { for (let p = o; p; p = p.parent) if (!p.visible) return false; return true; };
  const radOf = o => {
    const g = o.geometry;
    if (!g) return 0;
    let r0 = g.boundingSphere ? g.boundingSphere.radius : -1;
    if (r0 < 0) { const a = g.attributes && g.attributes.position; r0 = 0; if (a) { const n = Math.min(a.count, 4000); for (let k = 0; k < n; k++) r0 = Math.max(r0, Math.hypot(a.getX(k), a.getY(k), a.getZ(k))); } }
    const s = V3().setFromMatrixScale(o.matrixWorld);
    return r0 * Math.max(s.x, s.y, s.z);
  };
  const matOf = o => {
    const m = [].concat(o.material || [])[0];
    if (!m) return null;
    return { type: m.type, color: m.color ? '#' + m.color.getHexString() : null, opacity: m.opacity, transparent: !!m.transparent, depthTest: m.depthTest, vertexColors: !!m.vertexColors, name: m.name || undefined };
  };
  const thing = o => { const c = V3().setFromMatrixPosition(o.matrixWorld), rad = radOf(o); return Object.assign({ name: o.name || '', type: o.type, geo: o.geometry ? o.geometry.type : null, r: R3(rad), at: P3(c), order: o.renderOrder, mat: matOf(o), chain: chain(o.parent) }, seeW(c, o.isLine || o.isPoints ? 0 : rad)); };   // (a line's or points' width: not a ball's)
  // (c) three.js's controller groups and what hangs under them
  out.ctrls = [0, 1].map(i => {
    const g = G(() => r.xr.getController(i), null);
    if (!g) return { i, why: 'none' };
    const p = V3().setFromMatrixPosition(g.matrixWorld), fw = V3().set(0, 0, -1).transformDirection(g.matrixWorld).transformDirection(headI);
    const o = { i, visible: g.visible, shown: shown(g), inScene: !!g.parent, parent: g.parent ? g.parent.name || g.parent.type : null, rel: seeW(p, 0.006), dirFromHead: [R1(Math.atan2(fw.x, -fw.z) / D2R), R1(Math.asin(Math.max(-1, Math.min(1, fw.y))) / D2R)], kids: [] };
    g.traverse(x => { if (x !== g && (x.isMesh || x.isLine || x.isPoints || x.isSprite) && o.kids.length < 12) o.kids.push(Object.assign({ visibleSelf: x.visible, shown: shown(x), scaleZ: R3(x.scale.z) }, thing(x))); });
    if (A.make) {
      const gr = r.xr.getControllerGrip(i), hd = r.xr.getHand(i);
      o.grip = { visible: gr.visible, inScene: !!gr.parent, at: P3(V3().setFromMatrixPosition(gr.matrixWorld)) };
      o.handSpace = { visible: hd.visible, inScene: !!hd.parent, joints: Object.keys(hd.joints || {}).length };
    }
    return o;
  });
  out.storyCtrls = G(() => api.peek("typeof XR !== 'undefined' && XR.ctrls ? XR.ctrls.map(c => ({ i: c.i, src: c.src ? c.src.targetRayMode + ' ' + c.src.handedness + (c.src.hand ? ' hand' : '') : null, g: c.g.visible, ray: c.ray.visible, rayLen: Math.round(c.ray.scale.z * 1000) / 1000, dot: c.dot.visible, hover: c.hover ? c.hover.kind || 'yes' : null })) : null"), null);
  out.homeRays = !HOST.curKey ? G(() => HOST.home.scene.children.filter(x => x.isLine && x.material && x.material.color && x.material.color.getHex() === 0x9fe8ff).map(x => ({ visible: x.visible, at: P3(x.position), len: R3(x.scale.z) })), null) : null;
  // the visible things of the scene, once
  const vis = [];
  if (scene) scene.traverseVisible(o => { if ((o.isMesh || o.isLine || o.isPoints || o.isSprite) && vis.length < 20000) vis.push(o); });
  out.visible = vis.length;
  // (the raycast skips the very big ones, a network's lines or a crowd's instances: counted, not cast)
  const size = o => { const g = o.geometry, a = g && g.attributes && g.attributes.position; return (a ? a.count : 0) * (o.isInstancedMesh ? o.count : 1); };
  const cast = vis.filter(o => size(o) <= 200000);
  out.uncast = vis.length - cast.length;
  // (d) what the left eye's middle sees: rays from the eye, straight ahead and round it
  const rc = new T.Raycaster();
  rc.params.Line.threshold = 0.004; rc.params.Points.threshold = 0.004;
  rc.camera = G(() => { const c = new T.PerspectiveCamera(); c.matrixWorld.copy(eyeW); c.matrixWorldInverse.copy(eyeI); return c; }, null);   // (a camera of our own for sprites: never an eye camera)
  const dirs = [[0, 0], [5, 0], [-5, 0], [0, 5], [0, -5], [12, 0], [-12, 0], [0, 12], [0, -12]];
  out.centre = [];
  for (const [az, el] of dirs) {
    if (performance.now() - T0 > 1700) { out.centre.push({ az, el, why: 'out of time' }); continue; }
    const d = V3().set(Math.sin(az * D2R) * Math.cos(el * D2R), Math.sin(el * D2R), -Math.cos(az * D2R) * Math.cos(el * D2R)).transformDirection(eyeW);
    rc.set(eyeP, d);
    let hits = [];
    try { hits = rc.intersectObjects(cast, false); } catch (e) { out.centre.push({ az, el, why: String(e && e.message || e).slice(0, 80) }); continue; }
    const seen = new Set(), list = [];
    for (const h of hits) { if (seen.has(h.object) || list.length >= 4) continue; seen.add(h.object); const t = thing(h.object); list.push({ dist: R3(h.distance), name: t.name, type: t.type, geo: t.geo, r: t.r, mat: t.mat, order: t.order, chain: t.chain, inst: h.instanceId }); }
    out.centre.push({ az, el, hits: list });
  }
  // (e) visible things coloured near pale blue (#a8e4ff: hue 185 to 210, light), their own colour or an instance's
  const hsl = {}, pale = c => { c.getHSL(hsl); const h = hsl.h * 360; return h >= 185 && h <= 210 && hsl.l >= 0.68 && hsl.s >= 0.4; };
  out.pale = []; out.near = [];
  const tc = new T.Color();
  for (const o of vis) {
    const ms = [].concat(o.material || []);
    let hit = ms.some(m => m && m.color && pale(m.color)), inst = null;
    if (!hit && o.isInstancedMesh && o.instanceColor) for (let k = 0; k < Math.min(o.count, 256); k++) { tc.fromArray(o.instanceColor.array, k * 3); if (pale(tc)) { hit = true; inst = k; break; } }
    if (hit && out.pale.length < 30) {
      const t = thing(o);
      if (inst !== null) { const im = M4(); o.getMatrixAt(inst, im); const p = V3().setFromMatrixPosition(im.premultiply(o.matrixWorld)); Object.assign(t, { inst, instColor: '#' + tc.getHexString(), at: P3(p) }, seeW(p)); }
      out.pale.push(t);
    }
    // (anything within 0.5 m of the eye: a small thing that close looks big)
    const c = V3().setFromMatrixPosition(o.matrixWorld);
    if (!o.isInstancedMesh && c.distanceTo(eyeP) < 0.5 && out.near.length < 30) out.near.push(thing(o));
  }
  out.ms = Math.round(performance.now() - T0);
  const ns = out.sources.length;
  api.log(`inputs: ${ns} source${ns === 1 ? '' : 's'} (${out.sources.map(s => s.mode + ' ' + s.hand + (s.xrHand ? ' hand' : s.gamepad ? ' pad' : '')).join(', ') || 'none'}); controllers shown ${out.ctrls.map(c => c.shown ? 'yes' : 'no').join('/')}; ${out.pale.length} pale blue; ${out.near.length} near the eye; ${out.ms} ms`);
  return out;
});
