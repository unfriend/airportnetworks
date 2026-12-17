// A starter extra (tools/extras/template/; the contract: extras/README.md). Copied to extras/<name>/ and listed by
// node tools/packages/scan.mjs, the shell fetches this file as a headset session starts (extra.json's load: 'xr') and
// it registers here. Its row in the headset menu (extra.json's menu) turns a small glowing ball 1 m in front of you on
// and off: this headset's own, nothing sent to a room. Its listeners and objects are the shell's (the factory runs
// with HOST.quiet set), so a change of story keeps it; it hangs its ball in the story's scene and takes it out before a
// story is disposed (detach), as the spaceships do (extras/ships/ships.js).
HOST.extras.register(function (X) {   // (X: the slot's context: key, title, url(file), hold, release, busy, quietly)
  'use strict';
  let L = null, on = false, ball = null;
  const say = (title, text) => { try { if (L && L.notice) L.notice(title, text, 3000); } catch (e) { /* no notice */ } };
  const play = name => { try { if (HOST.sfx && HOST.sfx.play) HOST.sfx.play(name); } catch (e) { /* no sound */ } };
  const head = new THREE.Vector3(), fw = new THREE.Vector3();
  function make() {
    if (ball) return ball;
    ball = new THREE.Mesh(new THREE.SphereGeometry(0.05, 16, 12), new THREE.MeshBasicMaterial({ color: 0x46d9ff }));
    ball.name = 'extra:' + X.key;
    return ball;
  }
  function detach() { if (ball && ball.parent) ball.parent.remove(ball); }
  function toggle(why) {
    on = !on;
    if (!on) detach();
    play(on ? 'toggleOn' : 'toggleOff');
    say(X.title, on ? 'On: a small ball in front of you.' : 'Off.');
    if (L && L.log) L.log('extra ' + X.key, { on, by: why || '' });
    return true;
  }
  return {
    link(o) { L = o || null; },
    // the headset menu's row: its label, whether it is on, a line under it
    menu: () => ({ label: on ? X.title + ': off' : X.title + ': on', on, note: 'A small glowing ball 1 m in front of you, for this headset only.' }),
    toggle, running: () => on,
    start(why) { if (!on) toggle(why); return ''; },
    stop(why) { if (on) toggle(why); },
    // each frame of a headset session: the ball 1 m in front of where you look, in the story's scene
    frame(s, t, f) {
      if (!on || !HOST.session || !HOST.renderer) return;
      const sc = HOST.stage ? HOST.stage() : null, cam = HOST.renderer.xr.getCamera();
      if (!sc || !cam) return;
      if (make().parent !== sc) sc.add(ball);
      head.setFromMatrixPosition(cam.matrixWorld);
      fw.set(0, 0, -1).transformDirection(cam.matrixWorld);
      ball.position.copy(head).addScaledVector(fw, 1);
    },
    session(s) { if (!s && on) { on = false; detach(); } },
    detach,
    line: () => (on ? 'on' : 'off'),
  };
});
