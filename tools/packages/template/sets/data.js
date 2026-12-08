// The story's data and the numbers it quotes (tools/packages/AUTHORING.md, section 3, "A file of data or helpers"): a file of
// sets/ that is not a set. It declares one constant, made by a function run once, and ends with its Node export line,
// which the build drops (in the story it is a plain constant inside the story's closure, read by the sets and the text);
// src/test-data.mjs reads the same file in Node. List it first in build.mjs's SETS, before the sets that read it. Every
// number the story quotes is computed here, once, into YOURKEY_DATA.facts, which engine/e3_story.js reads as FACTS:
// never typed into the text. (tools/packages/new.mjs names the constant after the story's key: TRIAL_DATA for trial.)
const YOURKEY_DATA = (() => {
  // the template's points: how many, and the seed of their draw (K.rng: the same on every device and every run)
  const N = 1500, SEED = 7;
  // what the text quotes, computed from the data above
  const facts = { points: N };
  return { N, SEED, facts };
})();
if (typeof module !== 'undefined') module.exports = YOURKEY_DATA;
