// ================================================================== STORY ==
// The panel's words are the script's (text.json), a line an entry.
//#use @story-film

// CHANGE: amber, the line of each chapter that stands out; values, the numbers for {0}, {1} in a line's words
const panelSays = () => ({
  amber: ['cell.in', 'crowd.many', 'seats.full'],
  values: { 'cell.hero': [FACTS.across.toFixed(1), FACTS.row], 'crowd.many': [FACTS.millions, FACTS.apart.toFixed(0)], 'seats.full': [FACTS.millions, FACTS.seats] },
});

// the panel, then everything timed, built from the script's files
function buildStory() {
//#use @story-end
}
