// The story's data and the numbers it quotes (tools/packages/AUTHORING.md, section 3, "A file of data or helpers"): a file of
// sets/ that is not a set. It declares one constant, made by a function run once, and ends with its Node export line,
// which the build drops (in the story it is a plain constant inside the story's closure, read by the sets, the scene and
// the text); src/test-data.mjs reads the same file in Node. List it first in build.mjs's SETS, before the sets that read
// it. Every number the story quotes is computed here, once, into YOURKEY_DATA.facts (those of the made cell in madeFacts,
// below), which engine/e3_story.js reads as FACTS: never typed into the text. (tools/packages/new.mjs names the constant after the story's key: TRIAL_DATA for trial.)
const YOURKEY_DATA = (() => {
  // The proteins, one a line: symbol | name | what it does | where it is found, its usual place first (spatial's format,
  // read by CELLK.parse; tools/engine/SPEC.md, "The cell (S1)"). A place is one of thirteen: ext (outside the cell), pm (the
  // plasma membrane), cyto (the cytosol), cytosk (the cytoskeleton), nuc (the nucleus), nucl (the nucleolus), ne (the
  // nuclear envelope), er, golgi, mito, lyso, endo (endosomes and vesicles), perox. A hint after a colon says where in it:
  // in (inside an organelle: its lumen or matrix; the envelope's inner face), out (an organelle's outer face, the cytosol's
  // side), pore (in a nuclear pore; pore-in and pore-out at its nuclear and cytosolic faces), mt or actin (on microtubules,
  // on actin under the membrane); none: in the membrane of
  // the membranes and organelles, through the volume of the others. One hint a place, only where it means something (in
  // and out on pm, ne and the organelles; the pores on ne; mt and actin on cytosk), and no | inside a field.
  // These are illustrative, well-documented locations, each the main one UniProt's subcellular location and the Human
  // Protein Atlas give (a protein found in many places shows its usual ones only), and no links: a story that draws
  // interactions keeps to textbook complexes. Replace them with your own; say "in this map" for anything counted from them
  const proteins = `
INS|Insulin|a hormone that lowers blood sugar|ext
INSR|Insulin receptor|senses insulin at the surface|pm
EGFR|EGF receptor|senses a growth signal|pm
ATP1A1|Sodium-potassium pump|pumps sodium out and potassium in|pm
GAPDH|GAPDH|a step in breaking down sugar|cyto
NFKBIA|IκB-alpha|holds NF-κB in the cytosol|cyto
RELA|NF-κB p65|switches on inflammation genes|cyto nuc
TUBB|Beta-tubulin|builds microtubules|cytosk:mt
ACTB|Actin|builds filaments under the membrane|cytosk:actin
POLR2A|RNA polymerase II|reads genes into messenger RNA|nuc
NPM1|Nucleophosmin|helps build ribosomes|nucl
FBL|Fibrillarin|modifies ribosomal RNA|nucl
NUP62|Nup62|lines the nuclear pore|ne:pore
LMNA|Lamin A|supports the nucleus from inside|ne:in
SEC61A1|Sec61 alpha|the channel into the ER|er
HSPA5|BiP|folds new proteins inside the ER|er:in
CALR|Calreticulin|checks that proteins are folded|er:in
GOLGA2|GM130|holds Golgi membranes together|golgi:out
TOMM20|TOM20|receives proteins for the mitochondria|mito:out
CS|Citrate synthase|starts the citric acid cycle|mito:in
LAMP1|LAMP1|lines the lysosome's membrane|lyso
CTSD|Cathepsin D|digests proteins inside lysosomes|lyso:in
RAB5A|RAB5A|marks early endosomes|endo:out
EEA1|EEA1|tethers early endosomes|endo:out
CAT|Catalase|breaks down hydrogen peroxide|perox:in
PEX14|PEX14|docks cargo at the peroxisome|perox
`;
  // the move the last chapter shows: NF-κB (its p65 part, RELA) from the cytosol into the nucleus, through a nuclear pore,
  // as a signal frees it from IκB-alpha (a textbook step); at: the stretch of the param cell_move it takes (0 to 1 all of it)
  const moves = [{ sym: 'RELA', from: 'cyto', to: 'nuc', at: [0, 1] }];
  // what the text quotes, computed from the lines above (each read as CELLK.parse reads it: src/test-data.mjs checks that
  // they agree): the proteins, the places they are in, the protein that moves
  const lines = proteins.split('\n').map(l => l.trim()).filter(l => l && l[0] !== '#'), at = l => l.split('|')[3].split(/\s+/).map(w => w.split(':')[0]);
  const facts = { proteins: lines.length, places: new Set(lines.flatMap(at)).size, mover: moves[0].sym, moverIx: lines.findIndex(l => l.split('|')[0] === moves[0].sym) };
  // and what it quotes of the made cell (CELLK.model's: its organelles counted), known once the story runs, which
  // engine/e3_story.js merges into FACTS before the words are written (buildStory); src/test-data.mjs checks it on the
  // same cell made in Node (tools/engine/cellk.mjs)
  const madeFacts = C => ({ mitos: C.mitos.length, lysos: C.lysos.length, endos: C.endos.length, peroxs: C.peroxs.length, pores: C.pores.length });
  return { proteins, moves, facts, madeFacts };
})();
if (typeof module !== 'undefined') module.exports = YOURKEY_DATA;
