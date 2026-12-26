export default {
  key: 'genome', name: 'Your genes', lead: 1.6, tail: 2.33,
  words: `
    title @ begin+.4 = Sixteen thousand threads
    all = Your chromosomes, one of each: each gene at its place.
      say = These are your chromosomes, one of each kind. Long, long threads, wound up. And nearly every one of your genes has its place here.
    bap = Genes this one molecule was seen to change: <b>{0}</b>.
      say = And these are the genes our molecule has been seen to change. More than sixteen thousand.
    few = Most are quieter: half of all substances here touch <b>{0} genes or fewer</b>.
      say = It's one of the most studied chemicals there is. Most aren't like that. Half of all the substances on our shelves touch three genes, or fewer.  [.4]
    casp = Turned round: <b>CASP3</b> is touched by {0} substances, the most of any gene.
      say = Now turn it round, and pick one gene. Caspase three. When a cell is too badly damaged, this is what takes it apart. And about seventeen hundred different substances pull on it.
    tie = Two substances, the same genes?
      say = So here's a thought. If two substances pull on the same genes, shouldn't we tie them together?
    credits @ bap = {0} links between {1} substances and {2} human genes, each from a published experiment (Comparative Toxicogenomics Database). Each light stands where its gene lies on the human genome (GRCh38); nearly nine genes in ten could be placed. CASP3 is also one of the genes most often tested. The chromosomes are to scale in length; how they are wound is our drawing.
  `,
  on: {
    begin: [
      [0, 'show', 'genome', .5],
      [0, 'view', 'genome.join'],
      [.5, 'hide', 'entry', .5],
      [1.1, 'move', 'genome_all', 'all:3+.6', 1],
      [1.3, 'label', 'genome.home', 4.2, '{lbl.home}'],
      [1.4, 'view', 'genome.join'],
    ],
    all: [
      [0, 'sound', 'ratchet', 'genome.core', { dur: 4, gain: .35 }],
      [':3', 'view', 'genome.all'],
    ],
    bap: [
      [0, 'view', 'genome.all', { spin: 4, ease: 'spin' }],
      [.3, 'move', 'genome_bap', 5.6, 1],
      [.6, 'sound', 'spark', 'genome.core', { dur: 4 }],
    ],
    few: [
      [2.6, 'view', 'genome.all', { spin: 14, ease: 'spin' }],
      [2.6, 'move', 'genome_bap', 1.4, 0],
      [3.5, 'move', 'genome_few', 2.4, 1],
      ['>', 'view', 'genome.all', { spin: 7, ease: 'spin' }],
    ],
    casp: [
      [-.1, 'move', 'genome_few', 1.2, 0],
      [':2-.4', 'move', 'genome_gene', 1.8, 1],
      [':2-.2', 'sound', 'ping', 'genome.casp', { gain: .4 }],
      [':2+.4', 'view', 'genome.casp'],
      [':3+.8', 'move', 'genome_casp', '>+.2', 1],
      [':4', 'sound', 'rush', 'genome.casp', { dur: 3, gain: .5 }],
      ['>', 'view', 'genome.casp', { spin: -12, ease: 'spin' }],
    ],
    tie: [
      [-.5, 'move', 'genome_casp', 1.8, 0],
      [-.3, 'move', 'genome_gene', 1.6, 0],
      [0, 'move', 'genome_two', 4.6, 1],
      [':2', 'sound', 'link', 'genome.core', { gain: .5 }],
      [':2+.4', 'view', 'genome.two'],
      ['>', 'view', 'genome.two', { spin: 3, ease: 'spin' }],
    ],
    end: [
      [-.2, 'view', 'genome.pair'],
    ],
  },
};
