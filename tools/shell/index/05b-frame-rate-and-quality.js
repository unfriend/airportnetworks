// ------------------------------------------------------------- the refresh rate and the picture's quality --
// (added to HOST.xr, made in 05-headset-session.js: the refresh rate, fixed foveation and resolution, automatic quality
// and frameTimes; HOST.xr.watch wrapped, so a new session's rate, scale and quality are set before its ladder counts it)
Object.assign(HOST.xr, (function () {
  const S = HOST.settings;
  // The refresh rate (v136; the owner, 11 November 2026: "make sure that we get a good framerate everywhere, even in the
  // lobby with only the stations visible i could not reach 90fps"): Quest Browser runs a WebXR session at 72 Hz unless the
  // page asks for more (Meta's docs; Browser 16.4 and later have session.supportedFrameRates and updateTargetFrameRate),
  // and nothing asked until v136. This headset's own, never a room's and not in sig(): xrHz, 90 by default, #hz=72|90|120
  // in a link; on each new session (watch) and again whenever it changes, the highest listed rate at or below it is asked
  // for (else the lowest listed), logged as 'frame rate' { want, list, asked, got }, and the session's frameratechange
  // logged too. hz() the rate wanted, setHz(n), hzState() { want, list, asked, got, err, api } for tests and the menu's
  // Debug tab (shared.js: Refresh rate, each press the next listed rate)
  S.def({ key: 'hz', store: 'xrHz', def: 90, kind: 'num', min: 30, max: 240, round: true, link: 'hz', get: () => HZ.want, set: v => HOST.xr.setHz(v) });
  const HZ = { want: S.load('hz'), list: null, asked: 0, got: 0, err: '', api: null, s: null };
  const hzLog = (ev, o) => { try { if (HOST.collab && HOST.collab.log) HOST.collab.log(ev, o); } catch (e) { /* no log */ } };
  const hzPick = (list, want) => { const lo = list.filter(r => r <= want + 0.5); return lo.length ? lo[lo.length - 1] : list[0]; };
  const hzNow = s => { try { const v = Number(s && s.frameRate); return Number.isFinite(v) && v > 0 ? Math.round(v * 10) / 10 : 0; } catch (e) { return 0; } };
  function hzAsk(s, why) {
    if (!s) return;
    HZ.s = s; HZ.got = hzNow(s); HZ.err = '';
    HZ.api = typeof s.updateTargetFrameRate === 'function' && !!s.supportedFrameRates;
    let list = [];
    if (HZ.api) try { list = Array.from(s.supportedFrameRates, Number).filter(v => Number.isFinite(v) && v > 0).sort((a, b) => a - b); } catch (e) { list = []; }
    HZ.list = HZ.api ? list : null;
    if (!list.length) { HZ.asked = 0; hzLog('frame rate', { want: HZ.want, list: HZ.list, asked: 0, got: HZ.got, why, api: HZ.api }); return; }
    const r = HZ.asked = hzPick(list, AQ.auto && AQ.low ? Math.min(HZ.want, AQ.lowHz) : HZ.want), done = e => {
      if (HZ.s !== s) return;   // (a session gone meanwhile)
      if (e) HZ.err = String((e && (e.name || e.message)) || e);
      HZ.got = hzNow(s) || HZ.got;
      hzLog('frame rate', Object.assign({ want: HZ.want, list, asked: r, got: HZ.got, why }, e ? { err: HZ.err } : {}));
    };
    let p = null;
    try { p = s.updateTargetFrameRate(r); } catch (e) { done(e); return; }
    Promise.resolve(p).then(() => done(null), done);
  }
  // Two developer experiments on the Debug tab, each headset's own, never a room's, the defaults as before v136. Fixed
  // foveation (xrFov: 'story', as the story sets it, 0.5 in every story's first xrBegin, the default; or 0, 0.5, 1;
  // #fov=story|0|0.5|1): set on the session's layer after the story's frame (layerStep, from HOST.loading.wrap), only when
  // its value or the layer changes; back to 'story', the layer's value from before is put back once. Resolution (xrScale:
  // 1, 0.9 or 0.8 of the browser's own; #scale=1|0.9|0.8 or 100|90|80): three.js r128's framebuffer scale, read as it makes
  // the layer, so set as each new session is first seen (watch, before the story hands it to three.js) and while none runs:
  // it applies from the next session
  // v145 (the owner, 14 November 2026: "auto quality by default"): both are 'auto' by default, which is the automatic
  // quality below; a value chosen by hand wins over it. Auto off (HOST.xr.setAuto): the story's foveation and a scale of 1,
  // as before v145.
  const FOVS = ['auto', 'story', 0, 0.5, 1], SCALES = ['auto', 1, 0.9, 0.8];
  const FV = { v: 'auto', layer: null, orig: null, set: null, seen: null }, SC = { v: 'auto', cur: 1, next: 1 };
  const fovOf = v => (v === 'story' || v === 'auto' ? v : FOVS.find(x => typeof x === 'number' && Math.abs(x - +v) < 1e-6));
  const scaleOf = v => { if (v === 'auto') return 'auto'; let n = +v; if (n > 2) n /= 100; return SCALES.find(x => typeof x === 'number' && Math.abs(x - n) < 1e-6); };
  // (the words as fovOf and scaleOf read them; xrAqScale is automatic quality's own memory, no setting)
  S.def({ key: 'fov', store: 'xrFov', def: 'auto', kind: 'pick', values: ['auto', 'story', 0, 0.5, 1], link: 'fov', get: () => FV.v, set: v => HOST.xr.setFov(v),
    parse: w => (w === 'story' || w === 'auto' ? w : [0, 0.5, 1].find(x => Math.abs(x - +w) < 1e-6)) });
  S.def({ key: 'scale', store: 'xrScale', def: 'auto', kind: 'pick', values: ['auto', 1, 0.9, 0.8], link: 'scale', get: () => SC.v, set: v => HOST.xr.setScale(v),
    parse: w => { if (w === 'auto') return 'auto'; let x = +w; if (x > 2) x /= 100; return [1, 0.9, 0.8].find(y => Math.abs(y - x) < 1e-6); } });
  FV.v = S.load('fov'); SC.v = S.load('scale');
  if (HOST.settings.raw('xrAqScale') === '0.9') SC.next = 0.9;
  const presenting = () => { try { return !!(HOST.renderer && HOST.renderer.xr.isPresenting); } catch (e) { return false; } };
  function scaleSet() {
    const r = HOST.renderer;
    if (!r || !r.xr || typeof r.xr.setFramebufferScaleFactor !== 'function' || presenting()) return false;
    r.xr.setFramebufferScaleFactor(scaleEff());
    return true;
  }
  const scaleEff = () => (SC.v === 'auto' ? (AQ.auto ? SC.next : 1) : SC.v);
  function layerWatch(s) {
    if (scaleSet()) SC.cur = scaleEff();
    aqSession(s);
    hzAsk(s, 'session');
    const q = HOST.quiet; HOST.quiet = true;   // (the shell's own listener: a story change never takes it)
    try {
      if (s.addEventListener) s.addEventListener('frameratechange', () => { if (HZ.s !== s) return; HZ.got = hzNow(s); hzLog('frame rate change', { got: HZ.got, asked: HZ.asked, want: HZ.want }); });
    } finally { HOST.quiet = q; }
  }
  // after the story's frame: this headset's fixed foveation on the session's layer, when its value or the layer changes
  // (the story sets 0.5 at its first xrBegin; a story that takes over the session sets it again, and it is set back)
  function layerStep() {
    const s = HOST.session, bl = s && s.renderState && s.renderState.baseLayer;
    if (!bl || !('fixedFoveation' in bl)) return;
    if (bl !== FV.layer) { FV.layer = bl; FV.orig = FV.set = FV.seen = null; }
    const want = fovEff();
    if (want === 'story') {
      if (FV.set !== null) { if (FV.orig !== null && bl.fixedFoveation === FV.seen) bl.fixedFoveation = FV.orig; FV.set = FV.seen = null; }
      return;
    }
    if (FV.set === want && bl.fixedFoveation === FV.seen) return;
    if (FV.set === null) FV.orig = bl.fixedFoveation;
    bl.fixedFoveation = want; FV.set = want; FV.seen = bl.fixedFoveation;
  }
  // ---- Automatic quality (v145; the owner, 14 November 2026: "auto quality by default", and a Quest 3S may drop to 72 Hz).
  // A Quest has no variable refresh rate: a frame that is late is not shown late, the last one is shown again, and the
  // picture judders. So a headset session watches its own frames and, when a scene is too heavy for the rate, gives up a
  // little of the picture, one step at a time, and takes it back when the scene is light again.
  //  - Frames: the session's own frame callback (the walk hook below calls aqFrame with the frame's time) measures the time
  //    between frames. A frame is late when that is over 1.5 periods of the rate the session runs at now (hzNow). Not
  //    counted: the first 1.5 s of a session, a story, a rate or a quality step; the session not visible.
  //  - Only a heavy scene steps down, not one hitch (plan row AQ, 8 December 2026: on q3x at the users' defaults nine
  //    stories dropped to 72 Hz as they opened and the ovary stayed there, at 30 to 42 % GPU, while airports, endo and the
  //    exposome held 90 Hz at 77 to 84 %; docs/headset-runs-2026-12-08.md parts 27 and 29). Not judged:
  //    - a story loading: HOST.busy, then its build steps between frames until it gives its frame loop
  //      (HOST.loading.ran: every story that built for over about 1.2 s stepped down there before), and the first 3 s of
  //      its own frames;
  //    - 2.5 s after a moment of the story's, read from its APP and CH (HOST.cur.collab.APP, info.chapters()): its clock
  //      jumped (a seek, a chapter jump, the start again; not by playing), its mode changed (story, explore) or a chapter
  //      began; longer while its sets still build between frames (GL.jobPend) or wait to go to the card (PRIME), as its
  //      info.building() says, up to 6 s;
  //      a window at 1.5 % before the moment does not make two in a row with one after it;
  //    - a hitch: a window at 1.5 % or more for one or two late frames in one run, its other frames on time (their mean
  //      within 1.1 periods), let pass as a clean window while fewer than 6 of the last 10 judged windows were (a hitch
  //      every other second never steps; one in every window is judged on its numbers from the seventh). Logged as act
  //      'hitch' (at most every 10 s, with the count since and the recent ones). A window with a late frame that is
  //      under 1.5 % anyway is clean, as before.
  //  - Windows of 1 s: at 4 % late, or 1.5 % in two windows in a row (or, where the session says its rate, a late frame
  //    and the others over 1.1 periods on average, twice: a scene slow all through), it steps down, unless the
  //    window is CPU-bound (the story's script, which HOST.perf measures, over 0.6 of the period: less picture does not
  //    help the CPU): that is logged as 'cpu' and not stepped. After 10 clean windows (under 1.5 % late) it steps back
  //    up, after 3 where the step down came within 8 s of a moment (soft: a story that can hold 90 Hz is back in a few
  //    seconds); a step up that has to be taken back within 15 s holds further steps up for 60 s (not for a soft step
  //    down, which the moment explains). The step is kept per scene (sessionStorage), and the hold too: a new scene starts
  //    without one (plan row AQ: micro's step up held the ovary's 72 Hz).
  //  - The ladder: L0 to L5 are the picture (fixed foveation 0.5, 0.75, 1, 1; the view's scale 1, 1, 1, 0.9, 0.8, 0.7, the
  //    latter by requestViewportScale on the views of getViewerPose, in dress: without that API it stops at L2). The refresh
  //    rate is one more step (90 to 72 Hz, where the session lists 72 and updateTargetFrameRate exists): the first step down
  //    on every headset (rateStep 'first', v151; the owner, 16 November 2026: "fallback first to 72 fps before reducing
  //    resolution etc"; until then only a Quest 3S), the last ('last') or none ('never') when set so on the Debug tab;
  //    stepping up reverses it. Each step is logged as 'auto quality' with the deciding window's late frames (lateN, runs,
  //    the others' mean as rest), whether that window was a hitch (hitch: false on a step down; often: a hitch's shape
  //    judged because hitches came too often, recent: the hitches among the last 10 windows), the hitch windows let pass
  //    since the last step, and soft with its moment.
  //  - L4 or deeper for 30 s makes the next session's framebuffer 0.9 (Resolution auto); 2 minutes at L1 or lighter takes it back.
  //  - Off (setAuto(false), #aq=off): the story's foveation and a scale of 1, as before.
  const LV = [{ fov: 0.5, vs: 1 }, { fov: 0.75, vs: 1 }, { fov: 1, vs: 1 }, { fov: 1, vs: 0.9 }, { fov: 1, vs: 0.8 }, { fov: 1, vs: 0.7 }];
  const AQ = { auto: true, lv: 0, low: false, lowHz: 72, why: '', vs: 1, vsSent: 1, vsApi: null, vp: null, vpLogged: false, s: null, key: null,
    t: 0, skipUntil: 0, started: 0, win: null, bad: false, clean: 0, noUp: 0, upAt: -1e9, cpuAt: -1e9, deep: 0, light: 0, ring: [], rs: 'first', frames: 0, steps: 0, lowSent: false,
    // (plan row AQ) the story built (its first own frame seen), its last moment (mo: when, moWhy: what), a soft step
    // down, the late frames' run, the last 10 judged windows let pass as hitches (hm, a bit each, the newest lowest),
    // hitch windows let pass (hitches; hitchN since the last 'hitch' line)
    built: false, mo: -1e9, moWhy: '', soft: false, lastLate: false, hm: 0, hitches: 0, hitchN: 0, hitchAt: -1e9,
    // the story's own, read once a story (HOST.cur): its APP, CH and info (building); its clock, mode and chapter last frame
    cur: null, app: null, ch: null, info: null, at: null, tw: 0, mode: '', ci: -1 };
  // (hitch: a hitch's late frames at most; often: a hitch is let pass while fewer of the last 10 judged windows were; rest:
  // the mean of a window's other frames, in periods, over which it is slow; open: not judged after a story's first frame;
  // moment: after a jump, a mode change or a chapter; build: longer while its sets build, up to; soon: a step down this
  // soon after a moment is soft; upSoft: clean windows that take a soft one back)
  const AQT0 = { win: 1000, up: 10, hold: 60000, warm: 1500, settle: 1000, upFail: 15000, deep: 30000, light: 120000, rate: 2000, cpu: 0.6, late: 1.5, minN: 8,
    hitch: 2, often: 6, rest: 1.1, open: 3000, moment: 2500, build: 6000, soon: 8000, upSoft: 3 };
  const AQT = Object.assign({}, AQT0);
  // a Quest 3S by what Quest Browser says about itself ('Quest 3S'; a 'Quest 3' is not one)
  const rate3S = ua => /\bQuest\s?3S\b/i.test(String(ua === undefined ? (navigator.userAgent || '') : ua));
  const RSTEPS = ['first', 'last', 'never'];
  S.def({ key: 'auto', store: 'xrAuto', def: true, kind: 'bool', on: 'on', off: 'off', link: 'aq', get: () => AQ.auto, set: v => HOST.xr.setAuto(v) });
  // (72 Hz first on every headset, v151; rate3S stays for the logs and tests)
  S.def({ key: 'rateStep', store: 'xrRateStep', def: 'first', kind: 'pick', values: ['first', 'last', 'never'], get: () => AQ.rs, set: v => HOST.xr.setRateStep(v) });
  AQ.auto = S.load('auto'); AQ.rs = S.load('rateStep');
  const fovEff = () => (FV.v === 'auto' ? (AQ.auto ? LV[AQ.lv].fov : 'story') : FV.v);
  const rateCan = () => !!(HZ.api && HZ.list && HZ.list.includes(AQ.lowHz) && HZ.want > AQ.lowHz);
  // the steps, lightest first: { lv, low }
  function ladder() {
    const top = AQ.vsApi === false ? 2 : 5, L = [];
    for (let i = 0; i <= top; i++) L.push({ lv: i, low: false });
    if (!rateCan() || AQ.rs === 'never') return L;
    if (AQ.rs === 'first') return [L[0], { lv: 0, low: true }, ...L.slice(1).map(x => ({ lv: x.lv, low: true }))];
    return [...L, { lv: top, low: true }];
  }
  const rateNow = s => hzNow(s) || HZ.got || HZ.asked || HZ.want || 72;
  const aqKeep = () => { try { const o = JSON.parse(sessionStorage.getItem('aqLevels') || '{}'); if (AQ.key !== null) o[AQ.key] = [AQ.lv, AQ.low ? 1 : 0]; sessionStorage.setItem('aqLevels', JSON.stringify(o)); } catch (e) { /* storage blocked */ } };
  const aqLoad = key => { try { const v = (JSON.parse(sessionStorage.getItem('aqLevels') || '{}'))[key]; return Array.isArray(v) ? { lv: Math.max(0, Math.min(5, v[0] | 0)), low: !!v[1] } : null; } catch (e) { return null; } };
  function aqLog(act, o) { hzLog('auto quality', Object.assign({ act, level: AQ.lv, fov: fovEff(), vs: AQ.vs, rate: AQ.s ? rateNow(AQ.s) : 0, low: AQ.low, story: HOST.curKey || '' }, o)); }
  // the quality now: the picture's values, and the rate when it changed
  function aqApply(why, t) {
    const L = ladder(), top = L[L.length - 1];
    if (!L.some(x => x.lv === AQ.lv && x.low === AQ.low)) {   // (a step the ladder no longer has: the nearest)
      const same = L.filter(x => x.low === AQ.low), pick = (same.length ? same : L).reduce((m, x) => (Math.abs(x.lv - AQ.lv) < Math.abs(m.lv - AQ.lv) ? x : m));
      AQ.lv = pick.lv; AQ.low = pick.low;
    }
    AQ.vs = AQ.auto ? LV[AQ.lv].vs : 1;
    AQ.why = why || AQ.why;
    if (!AQ.auto) AQ.low = false;
    if (AQ.lowSent !== AQ.low && HOST.session && HOST.session === AQ.s) { AQ.lowSent = AQ.low; try { hzAsk(AQ.s, 'auto quality'); } catch (e) { /* only asked */ } if (t !== undefined) AQ.skipUntil = Math.max(AQ.skipUntil, t + AQT.rate); }
    return top;
  }
  function aqSession(s) {
    if (AQ.s === s) return;
    AQ.s = s; AQ.t = 0; AQ.skipUntil = 0; AQ.started = 0; AQ.win = null; AQ.bad = false; AQ.clean = 0; AQ.ring.length = 0; AQ.vsSent = 1; AQ.vsApi = null; AQ.vp = null; AQ.vpLogged = false; AQ.key = null; AQ.deep = AQ.light = 0;
    AQ.lv = 0; AQ.low = false; AQ.vs = 1; AQ.lowSent = false;
    AQ.built = false; aqCalm(); AQ.cur = null;
  }
  // (plan row AQ) a new scene or session, or the tests' reset: no moment, no soft step, no hold carried over from
  // another scene
  function aqCalm() {
    AQ.mo = -1e9; AQ.moWhy = ''; AQ.soft = false; AQ.lastLate = false; AQ.hm = 0; AQ.hitchN = 0; AQ.hitchAt = -1e9; AQ.noUp = 0; AQ.upAt = -1e9;
  }
  // a moment of the story's (plan row AQ): the next ms are not judged, and a step down within AQT.soon of it is soft; a
  // window at 1.5 % before it is not the first of two in a row with one after it (the moment's frames are another scene's)
  function aqMoment(t, ms, why) {
    AQ.skipUntil = Math.max(AQ.skipUntil, t + ms); AQ.mo = t; AQ.moWhy = why; AQ.win = null; AQ.lastLate = false; AQ.bad = false;
  }
  // the story's moments as the shell sees them, once a frame (nothing made): its APP's clock and mode, and its CH's chapter
  // (chAt as focus mode's); its info for the sets still building. Read from HOST.cur once a story (the declared hook: its
  // info, the shell's legacyInfo for an older story)
  function aqWatch(t) {
    const c = HOST.cur;
    if (c !== AQ.cur) {
      AQ.cur = c; AQ.app = AQ.ch = AQ.info = null; AQ.at = null; AQ.mode = ''; AQ.ci = -1;
      try { const A = c && c.collab && c.collab.APP; AQ.app = A && typeof A === 'object' ? A : null; } catch (e) { AQ.app = null; }
      try { const i = AQ.app && c.info; if (i && typeof i.building === 'function') AQ.info = i; } catch (e) { AQ.info = null; }   // (a story without: never building)
      let ch = null;
      try { ch = AQ.info && typeof AQ.info.chapters === 'function' ? AQ.info.chapters() : null; } catch (e) { ch = null; HOST.storyFault('info.chapters', e); }   // (a part the story has not: none)
      if (Array.isArray(ch) && ch.length > 1) AQ.ch = ch;
    }
    const A = AQ.app;
    if (!A) return;
    const mode = String(A.mode || ''), at = +A.t || 0, ch = AQ.ch;
    let ci = -1;
    if (ch && mode === 'story') { ci = 0; for (let k = 1; k < ch.length; k++) if (at >= ch[k].na) ci = k; }
    if (AQ.at !== null) {
      const dReal = Math.max(0, t - AQ.tw) / 1000;   // (playing moves the clock by the frame's time at most: more, or back, is a jump)
      const why = mode !== AQ.mode ? mode || 'mode' : at < AQ.at - 0.25 || at > AQ.at + dReal + 0.25 ? 'jump' : ci !== AQ.ci ? 'chapter' : '';
      if (why) aqMoment(t, AQT.moment, why);
    }
    AQ.at = at; AQ.tw = t; AQ.mode = mode; AQ.ci = ci;
  }
  // the story's sets still building between frames (buildTurn's GL.jobPend) or waiting to go to the card (PRIME's queue)
  const aqBuilding = () => { try { return !!(AQ.info && AQ.info.building()); } catch (e) { HOST.storyFault('info.building', e); return false; } };
  const aqPeriod = s => 1000 / rateNow(s);
  // the frame the session gives (the walk hook, before any callback draws): its time, ms
  function aqFrame(s, t) {
    if (s !== HOST.session) return;
    if (AQ.s !== s) aqSession(s);
    const prev = AQ.t; AQ.t = t;
    if (!AQ.started) { AQ.started = t; AQ.skipUntil = Math.max(AQ.skipUntil, t + AQT.warm); }
    // the scene: its step kept apart, and put back when it comes again (plan row AQ: no hold or moment carried over
    // from another)
    const key = HOST.curKey || '';
    if (key !== AQ.key) {
      if (AQ.key !== null) aqKeep();
      AQ.key = key;
      const st = aqLoad(key) || { lv: 0, low: false };
      AQ.lv = st.lv; AQ.low = st.low; AQ.clean = 0; AQ.bad = false; AQ.win = null;
      AQ.skipUntil = Math.max(AQ.skipUntil, t + AQT.warm);
      aqCalm();
      aqApply('scene ' + key, t);
    }
    // a story loading (plan row AQ: after HOST.busy its build steps run between the loading card's frames until it gives
    // its frame loop, HOST.loading.ran) or the session hidden: not judged, nor the next 1.5 s; then the story's first own
    // frame is a moment of its own (open: its first draws compile and upload)
    const loading = HOST.busy || (!!key && !!HOST.loading && HOST.loading.ran === false);
    if (loading || s.visibilityState !== 'visible') { AQ.skipUntil = Math.max(AQ.skipUntil, t + AQT.warm); AQ.win = null; if (loading) AQ.built = false; return; }
    if (!AQ.built) { AQ.built = true; aqMoment(t, AQT.open, 'open'); }
    aqWatch(t);
    if (!prev || t <= prev) return;
    const dt = t - prev, per = aqPeriod(s), late = dt > AQT.late * per;
    if (t < AQ.skipUntil || (t - AQ.mo < AQT.build && aqBuilding())) { AQ.win = null; AQ.lastLate = false; return; }
    if (dt > 1000) return;
    const e = { t, dt, late, js: -1, tri: 0, calls: 0 };
    AQ.ring.push(e);
    while (AQ.ring.length > 1 && t - AQ.ring[0].t > 10000) AQ.ring.shift();
    if (dt > 250) return;   // (a stall, the next story or a system menu: in the numbers, not a reason to lower the picture)
    const w = AQ.win || (AQ.win = { t0: t, n: 0, late: 0, runs: 0, sum: 0, lateMs: 0, js: 0, jsN: 0, max: 0 });
    w.n++; w.sum += dt; if (dt > w.max) w.max = dt;
    if (late) { w.late++; w.lateMs += dt; if (!AQ.lastLate) w.runs++; }   // (runs: late frames one after another are one)
    AQ.lastLate = late;
    if (t - w.t0 >= AQT.win) { AQ.win = null; aqWindow(s, t, w, per); }
  }
  const r1 = x => Math.round(x * 10) / 10;
  const bits = x => { let c = 0; for (; x; x &= x - 1) c++; return c; };   // (the windows let pass as hitches, of AQ.hm)
  function aqWindow(s, t, w, per) {
    if (!AQ.auto || w.n < AQT.minN) return;
    const frac = w.late / w.n, js = w.jsN ? w.js / w.jsN : 0, cpu = js > AQT.cpu * per;
    // (plan row AQ) the window's other frames, between the late ones: their mean over AQT.rest periods, with a late frame
    // among them, is a scene slow all through (a steady pace with none late is the display's own, as when the session's
    // rate has just changed; and only where the session says its rate: a browser without one may run at 72 Hz while 90
    // is assumed)
    const rest = w.n > w.late ? (w.sum - w.lateMs) / (w.n - w.late) : per, slow = w.late > 0 && hzNow(s) > 0 && rest > AQT.rest * per;
    const bad4 = frac >= 0.04, bad15 = frac >= 0.015 || slow;
    // a hitch: a window that would count against the scene (1.5 % or more) for one or two late frames in one run, its
    // other frames on time; let pass as a clean window while fewer than AQT.often of the last 10 judged windows were
    // (the review of plan row AQ: a hitch every other window never steps, one in every window is judged on its numbers
    // after six; a hitch counts towards the clean windows that step up, as a lone late frame under 1.5 % always did)
    const shape = bad15 && !slow && w.late <= AQT.hitch && w.runs <= 1, few = bits(AQ.hm) < AQT.often, hitch = shape && few;
    AQ.hm = ((AQ.hm << 1) | (hitch ? 1 : 0)) & 1023;
    // time at the deep and light ends, for the next session's framebuffer
    if (AQ.lv >= 4) { AQ.deep += AQT.win; AQ.light = 0; } else if (AQ.lv <= 1 && !AQ.low) { AQ.light += AQT.win; AQ.deep = 0; } else AQ.deep = AQ.light = 0;
    if (SC.v === 'auto') {
      if (AQ.deep >= AQT.deep && SC.next !== 0.9) { SC.next = 0.9; HOST.settings.put('xrAqScale', '0.9'); aqLog('scale', { next: 0.9, why: 'L4 or deeper for ' + Math.round(AQ.deep / 1000) + ' s: the next session is drawn at 0.9' }); }
      else if (AQ.light >= AQT.light && SC.next !== 1) { SC.next = 1; HOST.settings.put('xrAqScale', null); aqLog('scale', { next: 1, why: 'light for ' + Math.round(AQ.light / 1000) + ' s' }); }
    }
    if (hitch) {
      AQ.hitches++; AQ.hitchN++;
      if (t - AQ.hitchAt >= 10000) { AQ.hitchAt = t; aqLog('hitch', { lateN: w.late, runs: w.runs, n: w.n, max: r1(w.max), rest: r1(rest), period: r1(per), hitch: true, count: AQ.hitchN, recent: bits(AQ.hm), why: w.late + ' late of ' + w.n + ' in one run, the others on time: let pass as clean' }); AQ.hitchN = 0; }
    }
    const down = !hitch && (bad4 || (bad15 && AQ.bad));
    AQ.bad = bad15 && !hitch;
    const L = ladder(), i = L.findIndex(x => x.lv === AQ.lv && x.low === AQ.low);
    if (down) {
      AQ.clean = 0;
      if (cpu) { if (t - AQ.cpuAt > 10000) { AQ.cpuAt = t; aqLog('cpu', { late: Math.round(frac * 1000) / 10, lateN: w.late, n: w.n, js: r1(js), period: r1(per), hitch: false, often: shape, why: 'script ' + js.toFixed(1) + ' ms of ' + per.toFixed(1) + ' ms: not stepped' }); } AQ.why = 'cpu'; return; }
      if (i < L.length - 1) {
        // (plan row AQ) soft: within AQT.soon of the story's last moment, taken back after AQT.upSoft clean windows,
        // and a step up it follows holds nothing (the moment explains it); else as before
        const n = L[i + 1], from = { lv: AQ.lv, low: AQ.low }, ago = t - AQ.mo, soft = ago < AQT.soon;
        if (t - AQ.upAt < AQT.upFail && !soft) AQ.noUp = t + AQT.hold;
        AQ.lv = n.lv; AQ.low = n.low; AQ.bad = false; AQ.steps++; AQ.soft = soft;
        aqApply(w.late + ' of ' + w.n + ' frames late' + (slow ? ', the others ' + rest.toFixed(1) + ' ms' : '') + (shape ? ', hitches too often' : '') + (soft ? ', ' + (ago / 1000).toFixed(1) + ' s after ' + AQ.moWhy : ''), t);
        AQ.skipUntil = Math.max(AQ.skipUntil, t + AQT.settle);
        aqKeep();
        // (often: the window was a hitch's shape, judged because hitches came too often; recent: those let pass of the
        // last 10 judged windows)
        aqLog('down', { from: from.lv + (from.low ? 'r' : ''), late: Math.round(frac * 1000) / 10, lateN: w.late, runs: w.runs, n: w.n, rest: r1(rest), hitch: false, often: shape, recent: bits(AQ.hm), hitches: AQ.hitches, soft, after: soft ? AQ.moWhy : '', ago: soft ? r1(ago / 1000) : null, js: r1(js), period: r1(per), why: AQ.why, hold: AQ.noUp > t ? Math.round((AQ.noUp - t) / 1000) : 0 });
        AQ.hitches = 0;
      } else AQ.why = 'at the lowest step';
      return;
    }
    if (!bad15 || hitch) AQ.clean++; else AQ.clean = 0;
    const need = AQ.soft ? AQT.upSoft : AQT.up;
    if (AQ.clean >= need && i > 0 && t >= AQ.noUp) {
      const n = L[i - 1], from = { lv: AQ.lv, low: AQ.low };
      AQ.lv = n.lv; AQ.low = n.low; AQ.clean = 0; AQ.upAt = t; AQ.steps++;
      if (i - 1 === 0) AQ.soft = false;   // (back at the top: the next step down is judged afresh)
      aqApply('clean for ' + need + ' windows' + (need !== AQT.up ? ' (soft)' : ''), t);
      AQ.skipUntil = Math.max(AQ.skipUntil, t + AQT.settle);
      aqKeep();
      aqLog('up', { from: from.lv + (from.low ? 'r' : ''), lateN: w.late, n: w.n, hitch, hitches: AQ.hitches, clean: need, soft: need !== AQT.up, why: AQ.why });
      AQ.hitches = 0;
    }
  }
  // the story's frame, from HOST.perf: script ms, triangles and draw calls
  function aqStory(js, tri, calls) {
    const e = AQ.ring.length ? AQ.ring[AQ.ring.length - 1] : null;
    if (e && e.t === AQ.t) { e.js = js; e.tri = tri; e.calls = calls; }
    if (AQ.win) { AQ.win.js += js; AQ.win.jsN++; }
  }
  // the views of a frame's viewer pose (dress, the walk hook): the view's scale asked for, when it is not 1 or has just gone back
  function aqView(vp) {
    const views = vp && vp.views;
    if (!views || !views.length) return;
    // (never on a Pico, v166: its browser has the call but shows the smaller picture small instead of filling the view, so
    // everything shrank once the ladder reached L3; its ladder stops at L2, as without the API)
    if (AQ.vsApi === null) AQ.vsApi = typeof views[0].requestViewportScale === 'function' && !/Pico/i.test(navigator.userAgent || '');
    if (!AQ.vsApi) return;
    const vs = AQ.vs;
    if (vs === 1 && AQ.vsSent === 1) return;
    for (let i = 0; i < views.length; i++) { try { views[i].requestViewportScale(vs); } catch (e) { AQ.vsApi = false; return; } }
    AQ.vsSent = vs;
    if (vs !== 1 && !AQ.vpLogged && ++AQ.frames > 3) {   // (what viewport came back, once)
      AQ.vpLogged = true;
      let vpt = null;
      try { const bl = HOST.session.renderState.baseLayer, v = bl.getViewport(views[0]); vpt = [Math.round(v.width), Math.round(v.height), bl.framebufferWidth, bl.framebufferHeight]; } catch (e) { /* none */ }
      AQ.vp = vpt;
      aqLog('viewport', { api: true, asked: vs, viewport: vpt, why: 'requestViewportScale' });
    }
  }
  const aqDress = () => AQ.vs !== 1 || AQ.vsSent !== 1 || (AQ.auto && AQ.vsApi === null);
  // a 10 s ring of the session's frames: { p50, p95, max, late, n, js, jsMax, calls, tri, fov, vs, level, hz }, or null
  function frameTimes() {
    const R = AQ.ring, n = R.length;
    if (!HOST.session || n < 5) return null;
    const cnt = new Map(); let max = 0, late = 0, js = 0, jn = 0, jmax = 0, calls = 0, tri = 0;
    for (const e of R) {
      const b = Math.min(2000, Math.floor(e.dt * 2)); cnt.set(b, (cnt.get(b) || 0) + 1);
      if (e.dt > max) max = e.dt; if (e.late) late++;
      if (e.js >= 0) { js += e.js; jn++; if (e.js > jmax) jmax = e.js; calls += e.calls; tri += e.tri; }
    }
    const keys = [...cnt.keys()].sort((a, b) => a - b), pct = q => { let c = 0; for (const k of keys) { c += cnt.get(k); if (c >= q * n) return (k + 0.5) / 2; } return max; };
    const r = x => Math.round(x * 10) / 10;
    let fov = null; try { const bl = HOST.session.renderState.baseLayer; fov = bl && 'fixedFoveation' in bl ? bl.fixedFoveation : null; } catch (e) { /* none */ }
    return { p50: r(pct(0.5)), p95: r(pct(0.95)), max: r(max), late, n, js: jn ? r(js / jn) : 0, jsMax: r(jmax), calls: jn ? Math.round(calls / jn) : 0, tri: jn ? Math.round(tri / jn) : 0, fov, vs: AQ.vs, level: AQ.lv, hz: rateNow(HOST.session) };
  }
  function aq() {
    return { level: AQ.lv, fov: fovEff(), vs: AQ.vs, why: AQ.why, auto: AQ.auto, rate: AQ.s ? rateNow(AQ.s) : 0, low: AQ.low, rateStep: AQ.rs, vsApi: AQ.vsApi, steps: AQ.steps, next: SC.next, noUp: AQ.noUp > AQ.t ? Math.round(AQ.noUp - AQ.t) : 0, clean: AQ.clean,
      // (plan row AQ) a soft step down, hitch windows let pass since the last step (recent: of the last 10 judged), the
      // story's last moment and how long ago (ms), and how long frames are not judged yet (ms)
      soft: AQ.soft, hitches: AQ.hitches, recent: bits(AQ.hm), moment: AQ.moWhy, ago: AQ.mo > -1e8 ? Math.round(AQ.t - AQ.mo) : null, quiet: AQ.skipUntil > AQ.t ? Math.round(AQ.skipUntil - AQ.t) : 0 };
  }
  // HOST.xr.watch (HOST.session's setter) wrapped: a new session first has its refresh rate asked for, its resolution set
  // before three.js makes the layer and automatic quality started (layerWatch), once a session, then the ladder counts it
  // (05); 06, 11 and 13 wrap this in turn
  const watch0 = HOST.xr.watch;
  let seen = null;
  return {
    watch(s) {
      if (s && s !== seen) { seen = s; try { layerWatch(s); } catch (e) { console.warn('The refresh rate and resolution were not asked for:', e); } }   // (v136: the frame rate asked for, the resolution set before three.js makes the layer)
      return watch0.apply(this, arguments);
    },
    // the refresh rate this headset asks for (v136): the rate wanted, set (kept, and asked for again in a running
    // session), and what the session said ({ want, list, asked, got, err, api }: got its frameRate now; api null before a
    // session has been seen, false for a browser without the frame-rate API)
    hz: () => HZ.want,
    setHz(n) {
      n = Math.round(+n);
      if (!(n >= 30 && n <= 240)) return;
      HZ.want = n;
      S.save('hz', n);
      if (HOST.session && HOST.session === HZ.s) hzAsk(HOST.session, 'setting');   // (HZ.s: the session the rate was last asked for, as each new one is watched)
    },
    hzState: () => ({ want: HZ.want, list: HZ.list ? HZ.list.slice() : null, asked: HZ.asked, got: HOST.session && HOST.session === HZ.s ? hzNow(HZ.s) || HZ.got : HZ.got, err: HZ.err, api: HZ.api }),
    // fixed foveation and resolution (v136, developer experiments; this headset's own): fov() 'story' or 0, 0.5, 1;
    // scale() 1, 0.9 or 0.8 (scaleNow(): the one this session was made with); layerStep() after the story's frame
    // (HOST.loading.wrap)
    fov: () => FV.v,
    setFov(v) {
      const f = fovOf(v);
      if (f === undefined) return;
      FV.v = f;
      S.save('fov', f);
    },
    // automatic quality (v145): on by default (xrAuto, #aq=on|off); aq() { level, fov, vs, why, auto, rate, rateStep, ... };
    // the refresh rate as a step of it ('first' by default, v151; 'last' or 'never': xrRateStep); frameTimes() the last
    // 10 s of frames (shared.js logs it); aqTest({ win, up, hold, warm, settle, ..., hitch, often, rest, open, moment, build,
    // soon, upSoft }) shortens its times for tests (null: the defaults, AQT0)
    auto: () => AQ.auto,
    setAuto(on) {
      AQ.auto = !!on;
      S.save('auto', AQ.auto);
      aqApply(AQ.auto ? 'turned on' : 'turned off', AQ.t);
    },
    aq, frameTimes, aqFrame, aqView, aqStory, aqDress,
    rate3S, rateStep: () => AQ.rs, rateSteps: () => RSTEPS.slice(),
    setRateStep(v) {
      if (!RSTEPS.includes(v)) return;
      AQ.rs = v;
      S.save('rateStep', v);
      aqApply('rate step ' + v, AQ.t);
    },
    aqTest(o) {
      if (o === null) Object.assign(AQT, AQT0);
      else if (o && typeof o === 'object') {
        for (const k of Object.keys(AQT)) if (o[k] > 0) AQT[k] = +o[k];
        if (o.reset) { AQ.lv = 0; AQ.low = false; AQ.clean = 0; AQ.bad = false; AQ.cpuAt = -1e9; AQ.win = null; AQ.ring.length = 0; AQ.deep = AQ.light = 0; AQ.steps = 0; AQ.skipUntil = 0; AQ.hitches = 0; aqCalm(); try { sessionStorage.removeItem('aqLevels'); } catch (e) { /* storage blocked */ } aqApply('reset', AQ.t); }
        if (o.next === 0.9 || o.next === 1) SC.next = o.next;
      }
      return Object.assign({}, AQT);
    },
    fovs: () => FOVS.slice(),
    fovNow() { const s = HOST.session, bl = s && s.renderState && s.renderState.baseLayer; return bl && 'fixedFoveation' in bl ? bl.fixedFoveation : null; },
    scale: () => SC.v,
    scaleNow: () => SC.cur,
    scales: () => SCALES.slice(),
    setScale(v) {
      const c = scaleOf(v);
      if (c === undefined) return;
      SC.v = c;
      S.save('scale', c);
      scaleSet();
    },
    // (v328, the room's settings reset: shared.js) automatic quality's learned 0.9 for the next session forgotten
    scaleNextForget() { SC.next = 1; HOST.settings.put('xrAqScale', null); scaleSet(); },
    layerStep,
  };
})());
