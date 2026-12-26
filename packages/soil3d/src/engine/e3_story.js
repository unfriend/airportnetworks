// ================================================================== STORY ==
// The story's content: which way the view is clear of the side panel, the numbers it quotes, each chapter's words. The rest is shared (the group
// @story-std: tools/engine/SPEC.md, "The standard story and explore mode"). The chapters and every timed change are data, src/timeline.json, the
// words src/text.json, the way of the view sets/way.js; all three are written from src/script.mjs by tools/story/score.mjs.
//#use @story-std -FIT -DEF_MORE
//#use FIT~2 panelHTML
const DEF_MORE = {}, LIN = new Set(['trip_at', 'field_day', 'crowd_feed']), LOG = new Set();   // (the way, the field's days and the front through the crowd run at an even pace, not eased)
const FACTS = TRIAL.facts;

// The panel's words are the script's (text.json, written by tools/story/score.mjs), a line an entry; here only which line stands out and the numbers in its words
function storyHTML() {
  const F = FACTS;
  const H = panelHTML({
    amber: ['sack.half', 'under.clings', 'relay.next', 'ways.again', 'hold.idea', 'trial.jar', 'crowd.two', 'one.hints'],
    values: {
      'trial.plots': [F.plots],
      'trial.days': [F.samples],
      'trial.nitrate': [F.no3[0], F.no3[1], F.no3p],
      'trial.jar': [F.jar[0], F.jar[1], F.n2o[0], F.n2o[1], F.n2op],
      'trial.green': [F.green[0], F.green[1]],
      'crowd.lights': [num(F.kindsRound), num(F.drawn)],
      'crowd.feed': [num(F.byFert), num(F.common)],
      'crowd.wheat': [F.byLine, num(F.common)],
      'crowd.hang': [num(F.nodes), num(F.links), num(LIGHTS.drawn())],
    },
  });
  // (the crowd's and the trial's chapters are long: on a wide page that is not tall the lines stand a little closer, so the small print ends inside the panel)
  H.sack = '<style>@media (min-width: 900px) and (max-height: 900px) { #story h2 { font-size: 32px; margin-bottom: 10px; } #story p { margin-bottom: 9px; line-height: 1.4; } #story .credits { line-height: 1.28; } #slides { margin-top: 10px; padding-top: 10px; } }</style>' + H.sack;
  return H;
}

// the story panel from storyHTML(), then everything timed, built from the data (@story-end)
function buildStory() {
//#use @story-end
}
