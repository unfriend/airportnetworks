// ================================================================== STORY ==
// The story's content: which way the view is clear of the side panel, the numbers it quotes, each chapter's words. The rest is shared (the group
// @story-std: tools/engine/SPEC.md, "The standard story and explore mode"). The chapters and every timed change are data, src/timeline.json, the
// words src/text.json, the way of the view sets/way.js; all three are written from src/script.mjs by tools/story/score.mjs.
//#use @story-std -FIT -DEF_MORE
//#use FIT~2 panelHTML
const DEF_MORE = {}, LIN = new Set(['trip_at', 'globe_day']), LOG = new Set();   // (the way and the outbreak's day run at an even pace, not eased)
const FACTS = INF_DATA.facts;

// The panel's words are the script's (text.json, written by tools/story/score.mjs), a line an entry; here only which line stands out and the numbers in its words
function storyHTML() {
  const F = FACTS;
  return panelHTML({
    amber: ['title.follow', 'wave.ring', 'arrive.you', 'breath.in', 'inside.spot', 'carpet.race', 'door.carried', 'ride.eight', 'copy.hubs', 'out.ring', 'cut.last'],
    values: {
      'wave.net': [num(F.airports), num(F.routes)],
      'wave.ring': [F.fitKm, F.fitMap],
      'wave.vienna': [F.vienna],
      'wave.credits': [num(F.airports)],
      'ride.eight': [num(F.letters)],
      'copy.net': [num(F.proteins || 0), num(F.links || 0)],
      'copy.hubs': [num(F.held || 0), num(F.middle || 0)],
      'copy.credits': [num(F.partners || 0)],
      'cut.time': [F.later],
    },
  });
}

// the story panel from storyHTML(), then everything timed, built from the data (@story-end)
function buildStory() {
//#use @story-end
}
