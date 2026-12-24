// The story's data and the numbers it quotes. The map is the first CDK5 story's (packages/cdk5/src/sets/data.js and cdata.js, taken by the
// build as they are: the authors' layouts and links, never laid out again); here only what this story counts from it.
const NEURON_DATA = (() => {
  const D = typeof CDATA !== 'undefined' ? CDATA : null; if (!D) return { facts: {} };
  const P = Array.from(D.nb(D.cdk5)).filter(p => p !== D.cdk5), term = D.terms.find(t => /^parkinson/i.test(t.name)) || {};
  const facts = { n: D.n, links: D.e, partners: P.length, park: term.partners || 0, parkExp: term.expP || 0 };
  return { partners: P, park: term, facts };
})();
if (typeof module !== 'undefined') module.exports = NEURON_DATA;
