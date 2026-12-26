// ================================================================== STORY ==
// The panel's words are the script's (text.json), a line an entry; here only which line stands out and the numbers in its words.
//#use @story-std -FIT -DEF_MORE
//#use FIT~2 panelHTML
const DEF_MORE = {}, LIN = new Set(['trip_at']), LOG = new Set();   // (the way runs at an even pace, not eased)
const FACTS = STARTER_FILM_DATA.facts;

// CHANGE: amber, the line of each chapter that stands out; values, the numbers for {0}, {1} in a line's words
function storyHTML() {
  const F = FACTS;
  return panelHTML({
    amber: ['cell.in', 'crowd.many', 'seats.full'],
    values: { 'cell.hero': [F.across.toFixed(1), F.row], 'crowd.many': [F.millions, F.apart.toFixed(0)], 'seats.full': [F.millions, F.seats] },
  });
}

// the story panel from storyHTML(), then everything timed, built from the data (@story-end)
function buildStory() {
//#use @story-end
}
