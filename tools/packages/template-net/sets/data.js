// The story's data and the numbers it quotes (tools/packages/AUTHORING.md, section 3, "A file of data or helpers"): a file of
// sets/ that is not a set. It declares one constant, made by a function run once, and ends with its Node export line,
// which the build drops (in the story it is a plain constant inside the story's closure, read by the sets, the scene and
// the text); src/test-data.mjs reads the same file in Node. List it first in build.mjs's SETS, before the sets that read
// it. Every number the story quotes is computed here, once, into YOURKEY_DATA.facts, which engine/e3_story.js reads as
// FACTS: never typed into the text. (tools/packages/new.mjs names the constant after the story's key: TRIAL_DATA for trial.)
const YOURKEY_DATA = (() => {
  // the network, made from a seed by netGen (tools/nets/SPEC.md, "netGen"): the same nodes, links and layouts on every
  // device and every run. A small world: n nodes round a ring, each linked to its k nearest, a share p of those links moved
  // to a node drawn at random; its layouts the ring and springs (the force layout), named for the Layout chips by labels.
  // Other kinds: 'scalefree', 'communities' (groups, out), 'ring', 'grid'; up to 10,000 nodes (spheres up to 2,000)
  const gen = { kind: 'smallworld', n: 300, k: 4, p: 0.1, seed: 7, layouts: ['ring', 'force'], labels: { ring: 'Ring', force: 'Springs' } };
  // what the text quotes, computed from the data above
  const facts = { nodes: gen.n, near: gen.k, moved: Math.round(gen.p * 100) };
  return { gen, facts };
})();
if (typeof module !== 'undefined') module.exports = YOURKEY_DATA;
