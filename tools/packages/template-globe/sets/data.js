// The story's data and the numbers it quotes (tools/packages/AUTHORING.md, section 3, "A file of data or helpers"): a file of
// sets/ that is not a set. It declares one constant, made by a function run once, and ends with its Node export line,
// which the build drops (in the story it is a plain constant inside the story's closure, read by the sets, the scene and
// the text); src/test-data.mjs reads the same file in Node. List it first in build.mjs's SETS, before the sets that read
// it. Every number the story quotes is computed here, once, into YOURKEY_DATA.facts, which engine/e3_story.js reads as
// FACTS: never typed into the text. (tools/packages/new.mjs names the constant after the story's key: TRIAL_DATA for trial.)
const YOURKEY_DATA = (() => {
  // the places the globe names, [latitude, longitude] (GLOBE.places in engine/e2_scene.js: a label's or a sound's at)
  const places = { vienna: [48.2, 16.4] };
  // what the text quotes, computed from the data above
  const facts = { places: Object.keys(places).length };
  return { places, facts };
})();
if (typeof module !== 'undefined') module.exports = YOURKEY_DATA;
