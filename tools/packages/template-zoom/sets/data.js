// The story's data and the numbers it quotes (tools/packages/AUTHORING.md, section 3, "A file of data or helpers"): a file of
// sets/ that is not a set. It declares one constant, made by a function run once, and ends with its Node export line,
// which the build drops (in the story it is a plain constant inside the story's closure, read by the sets, the scene and
// the text); src/test-data.mjs reads the same file in Node. List it first in build.mjs's SETS, before the sets that read
// it. Every number the story quotes is computed here, once, into YOURKEY_DATA.facts, which engine/e3_story.js reads as
// FACTS (with the sizes it reads off the zoom's levels, sets/zoom.js): never typed into the text.
// (tools/packages/new.mjs names the constant after the story's key: TRIAL_DATA for trial.)
const YOURKEY_DATA = (() => {
  // where on the Earth the body stands: a name and [latitude, longitude] (the globe's place, the zoom's first step down)
  const place = { key: 'vienna', name: 'Vienna', at: [48.21, 16.37] };
  // the body's organs, one a line, in the order the story shows them: key | name | what it does (BODYK.parse; tools/engine/
  // SPEC.md, "The body (S3)"): each one of BODYK's, placed by anatomy. The zoom goes into the one named in, below
  const organs = `
brain|Brain|thinks, feels and steers the rest of the body
lungs|Lungs|take in oxygen and give off carbon dioxide
heart|Heart|pumps blood round the body
liver|Liver|stores sugar, makes proteins for the blood and clears waste
stomach|Stomach|churns food with acid and starts to digest it
kidneys|Kidneys|filter the blood and make urine
intestine|Small intestine|digests food and takes it into the blood
`;
  // the cell's proteins, one a line: symbol | name | what it does | where it is (CELLK.parse; tools/engine/SPEC.md, "The cell
  // (S1)"): each place a documented one (the Human Protein Atlas, UniProt), a textbook's line for what it does
  const cell = `
ALB|Albumin|the blood's main protein, made in the liver|er:in ext
INSR|Insulin receptor|senses insulin at the surface|pm
GAPDH|GAPDH|a step in breaking down sugar|cyto
TUBB|Beta-tubulin|builds microtubules|cytosk:mt
ACTB|Actin|builds filaments under the membrane|cytosk:actin
POLR2A|RNA polymerase II|reads genes into messenger RNA|nuc
NPM1|Nucleophosmin|helps build ribosomes|nucl
NUP62|Nup62|lines the nuclear pore|ne:pore
SEC61A1|Sec61 alpha|the channel into the ER|er
CS|Citrate synthase|starts the citric acid cycle|mito:in
CAT|Catalase|breaks down hydrogen peroxide|perox:in
`;
  // the proteins of the crowd, one a line: key | name | what it does | credit | share | genes (PROTK.parse; tools/engine/
  // SPEC.md, "Proteins (S2)"), each with its structure file in the package's models/ folder (src/models.json's recipe); the
  // first is the one the zoom ends on
  const proteins = `
ubq|Ubiquitin|marks proteins to be broken down|PDB 1UBQ (Vijay-Kumar et al., 1987)|0.45|UBB UBC
cam|Calmodulin|carries calcium signals to other proteins|PDB 1CLL (Chattopadhyaya et al., 1992)|0.15|CALM1 CALM2 CALM3
actin|Actin|builds the filaments that shape a cell|PDB 1ATN (Kabsch et al., 1990)|0.25|ACTA1 ACTB
tub|Tubulin|an alpha-beta pair: the building block of microtubules|PDB 1JFF (Lowe et al., 2001)|0.15|TUBA1A TUBB
`;
  const crowd = { side: 550, want: 600, seed: 23 };
  // the organ the zoom goes into (a key above)
  const into = 'liver';
  // what the text quotes, computed from the lines above (src/test-data.mjs checks that they agree with the parts' reading)
  const rows = t => t.split('\n').map(l => l.trim()).filter(l => l && l[0] !== '#').map(l => l.split('|').map(s => s.trim()));
  const O = rows(organs), C = rows(cell), P = rows(proteins), ix = O.findIndex(r => r[0] === into);
  const facts = { organs: O.length, intoIx: ix, intoName: ix >= 0 ? O[ix][1].toLowerCase() : '', cellProteins: C.length, proteins: P.length,
    molecules: crowd.want, sideNm: crowd.side / 10, hero: P.length ? P[0][1].toLowerCase() : '', place: place.name };
  return { place, organs, cell, proteins, crowd, into, facts };
})();
if (typeof module !== 'undefined') module.exports = YOURKEY_DATA;
