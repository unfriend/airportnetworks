// The story's data and the numbers it quotes (tools/packages/AUTHORING.md, section 3, "A file of data or helpers"): a file of
// sets/ that is not a set. It declares one constant, made by a function run once, and ends with its Node export line,
// which the build drops (in the story it is a plain constant inside the story's closure, read by the sets, the scene and
// the text); src/test-data.mjs reads the same file in Node. List it first in build.mjs's SETS, before the sets that read
// it. Every number the story quotes is computed here, once, into YOURKEY_DATA.facts, which engine/e3_story.js reads as
// FACTS: never typed into the text. (tools/packages/new.mjs names the constant after the story's key: TRIAL_DATA for trial.)
const YOURKEY_DATA = (() => {
  // The proteins, one a line: key | name | what it does | credit | share | the cell proteins it stands for (read by
  // PROTK.parse; tools/engine/SPEC.md, "Proteins (S2)"). The key is its structure file's name in the package's models/
  // folder (models/<key>.mol, built by tools/mol/build.py from src/models.json; tools/mol/README.md), the credit where that
  // structure comes from (the file's own: src/test-data.mjs checks they agree), the share its part of the crowd (relative),
  // and the last field the gene symbols a cell story's lines name it by (CELLK.parse's SYM: the same protein, or a close
  // relative of the same fold, so a cell story can open one of its proteins as its structure). These four are
  // illustrative and well documented, each a structure from the Protein Data Bank (public domain, CC0): ubiquitin (1UBQ,
  // human), calmodulin (1CLL, a recombinant calmodulin, nearly the same in every animal), actin (1ATN, skeletal muscle
  // actin, a close relative of the actin in every cell) and tubulin (1JFF, an alpha-beta pair, the building block of
  // microtubules), four abundant proteins of a cell, as ppicell's crowd has them; the shares are illustrative too. Replace them with your own (src/models.json, then
  // tools/mol/build.py); say "in this crowd" for anything counted from them
  const proteins = `
ubq|Ubiquitin|marks proteins to be broken down|PDB 1UBQ (Vijay-Kumar et al., 1987)|0.45|UBB UBC
cam|Calmodulin|carries calcium signals to other proteins|PDB 1CLL (Chattopadhyaya et al., 1992)|0.15|CALM1 CALM2 CALM3
actin|Actin|builds the filaments that shape a cell|PDB 1ATN (Kabsch et al., 1990)|0.25|ACTA1 ACTB
tub|Tubulin|an alpha-beta pair: the building block of microtubules|PDB 1JFF (Lowe et al., 2001)|0.15|TUBA1A TUBB
`;
  // the crowd (protSet's crowd option, sets/prot.js): a cube 550 angstroms (55 nm) across, 600 molecules by the shares
  // above, packed from seed 23 so that none overlaps (PROTK.packer: the same crowd on every device and at every seek)
  const crowd = { side: 550, want: 600, seed: 23 };
  // the complex the third chapter shows: tubulin's two chains, alpha (chain A of 1JFF) and beta (chain B), a textbook pair
  const complex = { key: 'tub', chains: ['A', 'B'] };
  // what the text quotes, computed from the lines above (each read as PROTK.parse reads it: src/test-data.mjs checks that
  // they agree): the proteins, the molecules wanted (src/test-data.mjs packs the crowd as the story does and checks that all
  // of them fit) and the cube's side in nanometres
  const lines = proteins.split('\n').map(l => l.trim()).filter(l => l && l[0] !== '#'), keys = lines.map(l => l.split('|')[0]);
  // the complex's protein's number in the list and its chains; the protein the crowd lights (calmodulin), its number and name
  const lit = keys.indexOf('cam');
  const facts = { proteins: lines.length, molecules: crowd.want, sideNm: crowd.side / 10, complexIx: keys.indexOf(complex.key), chains: complex.chains.length,
    litIx: lit, litName: lit >= 0 ? lines[lit].split('|')[1].toLowerCase() : '' };
  return { proteins, crowd, complex, facts };
})();
if (typeof module !== 'undefined') module.exports = YOURKEY_DATA;
