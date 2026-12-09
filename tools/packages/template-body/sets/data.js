// The story's data and the numbers it quotes (tools/packages/AUTHORING.md, section 3, "A file of data or helpers"): a file of
// sets/ that is not a set. It declares one constant, made by a function run once, and ends with its Node export line,
// which the build drops (in the story it is a plain constant inside the story's closure, read by the sets, the scene and
// the text); src/test-data.mjs reads the same file in Node. List it first in build.mjs's SETS, before the sets that read
// it. Every number the story quotes is computed here, once, into YOURKEY_DATA.facts, which engine/e3_story.js reads as
// FACTS (with the numbers it counts from the organs as the story reads them): never typed into the text.
// (tools/packages/new.mjs names the constant after the story's key: TRIAL_DATA for trial.)
const YOURKEY_DATA = (() => {
  // The organs, one a line, in the order the story shows them: key | name | what it does (read by BODYK.parse;
  // tools/engine/SPEC.md, "The body (S3)"). The key is one of BODYK's organs (each placed by anatomy in the figure, with its
  // model, its body system and its size: tools/engine/e1_head.js, BODYK.ORGANS), the name the story's own word for it, and
  // what it does a short, well-documented line (a textbook's, as a school would say it). These twelve are the LBI tour's
  // network of organs (packages/lbi/src/sets/body.js). Replace them with your own: any of BODYK's thirty, in any order
  const organs = `
brain|Brain|thinks, feels and steers the rest of the body
thyroid|Thyroid|sets the pace of the body's chemistry with its hormones
lungs|Lungs|take in oxygen and give off carbon dioxide
heart|Heart|pumps blood round the body
liver|Liver|stores sugar, makes proteins for the blood and clears waste
stomach|Stomach|churns food with acid and starts to digest it
spleen|Spleen|filters the blood and keeps white blood cells ready
pancreas|Pancreas|makes digestive juices and insulin, which controls blood sugar
kidneys|Kidneys|filter the blood and make urine
intestine|Small intestine|digests food and takes it into the blood
marrow|Bone marrow|makes the blood's cells
bladder|Bladder|holds urine until it is let out
`;
  // the system the third chapter shows alone (a key of BODYK.SYSTEMS) and the organ the fourth brings out (a key above)
  const show = { sys: 'digestion', organ: 'heart' };
  // what the text quotes, computed from the lines above (each read as BODYK.parse reads it: src/test-data.mjs checks that
  // they agree): the organs, and the one brought out, its number in the list, its name and what it does
  const lines = organs.split('\n').map(l => l.trim()).filter(l => l && l[0] !== '#'), keys = lines.map(l => l.split('|')[0].trim());
  const sel = keys.indexOf(show.organ), f = sel >= 0 ? lines[sel].split('|').map(s => s.trim()) : ['', '', ''];
  const facts = { organs: lines.length, sys: show.sys, selIx: sel, selName: f[1].toLowerCase(), selWhat: f[2] };
  return { organs, show, facts };
})();
if (typeof module !== 'undefined') module.exports = YOURKEY_DATA;
