//#use head GL
// the sets, in the order they appear in the story
const SET_ORDER = ['scan', 'body', 'organs', 'liver'];
// sets drawn in another set's frame: the organs lie in the PET body, so the two always turn together
const FRAME = { body: 'organs' };
//#use frameOf buildScene buildSet sceneJoin BUILD buildMs buildTurn PRIME primeCheck primeStep
// show each set as far as S fades it in, and let the visible ones update (the hidden ones idle); in the story a set
// may be turned to meet the camera (see buildCamera)
function updateSets(S, t, dt, story) {
  const hid = [];
  for (const k of SET_ORDER) {
    const s = GL.sets[k], a = S[k + '_a'] || 0;
    s.group.rotation.y = story ? setYaw(k, t) * D2R : 0;
    if (s.riseTo) s.riseTo.yaw = story ? ST.riseYaw || 0 : 0;   // (where the scanner's patient stands up: the body set's turn less its own)
    s.setAlpha(a);
    if (a > 0.003) s.update(S, t, dt);
    else { if (s.idle) hid.push(s); primeCheck(s); }   // a hidden set may build in slices (buildTurn, below), and is sent to the card when done (primeStep)
  }
  buildTurn(hid, dt);
  primeStep(dt);
}

// how much further back a view stands on a narrow screen (the engine's narrowK); on a phone held sideways the organs'
// network, which the page's fit left half the picture's height, stands nearer (the scanner and the body fill it as they are)
const narrowK = () => (GL.wide && !GL.bare ? 1 : GL.bare && window.innerHeight < 500 && GL.aspect > 1 ? 1 - .24 * smooth(clamp(APP.mode === 'story' ? evalTrack('organs_net', storyT(APP.t)) : XS.organs_net || 0, 0, 1))
  : !(GL.nf > 1) ? 1 : 1 + (GL.nf - 1) * clamp((1 - (GL.aspect || 1)) / 0.5, 0, 1));
//#use STRIP_FIT _vd viewDir lowK applyCamera _yA keepCamera resize LV updateLight
