// A bench probe (tools/bench/SPEC.md 10, 44.7): the shell's own Stories screen (HOST.home, bare: no story) in the headset
// session, as Enter VR from the start page opens it, so a plan (three-look) can measure and picture it without a room
// step (room steps need AR, as is). Needs a session and no shared room; what was on show before is returned.
HOST.bench.probe('home', async (api) => {
  if (!HOST.session) return { why: 'no headset session' };
  if (HOST.collab && HOST.collab.joined) return { why: 'in a shared room: the Stories screen is not taken' };
  const before = HOST.home ? HOST.home.mode || '' : '', storyBefore = HOST.curKey || '';
  if (!HOST.home) return { why: 'no Stories screen (home.js) on this page', before, storyBefore };
  if (before !== 'bare') HOST.home.toBare('bench');
  await api.until(() => HOST.home.mode === 'bare' && !HOST.busy, 30000);
  await api.frames(10);
  return { before, after: HOST.home.mode, storyBefore, story: api.story() };
});
