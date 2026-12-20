// The story's data and the numbers it quotes (tools/packages/AUTHORING.md, section 3, "A file of data or helpers"): a file of
// sets/ that is not a set. It declares one constant, made by a function run once, and ends with its Node export line,
// which the build drops (in the story it is a plain constant inside the story's closure, read by the sets, the scene and
// the text); src/test-data.mjs reads the same file in Node. List it first in build.mjs's SETS, before the sets that read
// it. Every number the story quotes is computed here, once, into EXHUBS_DATA.facts (one of the made network in madeFacts,
// below), which engine/e3_story.js reads as FACTS: never typed into the text.
const EXHUBS_DATA = (() => {
  // the network, made from a seed by netGen (tools/nets/SPEC.md, "netGen"): the same nodes, links and layouts on every
  // device and every run. A small world: n nodes round a ring, each linked to its k nearest, a share p of those links moved
  // to a node drawn at random; its layouts the ring and springs (the force layout), named for the Layout chips by labels.
  // Other kinds: 'scalefree', 'communities' (groups, out), 'ring', 'grid'; up to 10,000 nodes (spheres up to 2,000)
  // A scale-free network (growth with preference: each new node links to k / 2 of the nodes before it, chosen by how many
  // links they have already), so a few early nodes gather most links: the hubs. Made up, from a seed.
  const gen = { kind: 'scalefree', n: 320, k: 4, seed: 23, layouts: ['sphere', 'force', 'ring'], labels: { sphere: 'Cloud', force: 'Springs', ring: 'Ring' } };
  // what the text quotes, computed from the recipe above
  const facts = { nodes: gen.n, each: gen.k / 2 };
  // and what it quotes of the made network: deg, each node's links (NET.deg), and hub, the node with the most (NET.hub),
  // known once the story has made the network in the load's steps; engine/e3_story.js merges this into FACTS before the
  // words are written (buildStory), and src/test-data.mjs checks it on the same network made in Node (tools/nets/netgen.mjs)
  // top: how many of the best-linked nodes are counted as "the hubs"; topShare their share of all link ends (in 100);
  // median: half the nodes have this many links or fewer; wider: how many times more nodes the hub reaches in one step
  // than a typical (median) node does
  const madeFacts = (deg, hub) => {
    const s = deg.slice().sort((a, b) => b - a), ends = deg.reduce((a, d) => a + d, 0), top = 10;
    const median = s[Math.floor(s.length / 2)];
    return { hubLinks: deg[hub], links: ends / 2, top, topPer: Math.round(100 * top / deg.length), topShare: Math.round(100 * s.slice(0, top).reduce((a, d) => a + d, 0) / ends), median, wider: Math.round(deg[hub] / median) };
  };
  return { gen, facts, madeFacts };
})();
if (typeof module !== 'undefined') module.exports = EXHUBS_DATA;
