// The numbers the story quotes, worked out from what each source gives, never typed into the text; test-data.mjs works them out again. A file of helpers, not a set.
const FACTS = (() => {
  const chain = { a: 8, b: 6, yellow: 4 }, chains = 3;          // the pigments of one part of light-harvesting complex II, and its parts (Protein Data Bank 1RWT: Liu et al., Nature 428:287, 2004)
  const cell = { tall: 60, wide: 20, grains: 40 };              // a palisade cell, micrometres, and its chloroplasts (textbooks: 30 to 40 a cell)
  const pile = { least: 10, most: 20, wide: .46, step: .0175 }; // a pile of plates: how many, how wide, from plate to plate, micrometres (Mustardy and Garab, Trends Plant Sci 8:117, 2003)
  return { ...cell, pile, plates: (pile.least + pile.most) / 2, chlorophylls: chains * (chain.a + chain.b), a: chains * chain.a, b: chains * chain.b, yellow: chains * chain.yellow, wave: 530 };   // (wave: green light, nanometres)
})();
if (typeof module !== 'undefined') module.exports = { FACTS };
