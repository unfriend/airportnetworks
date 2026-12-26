// One ordinary morning, a chapter a file (script/<chapter>.mjs): what the panel shows, what the voice says, and what moves while it does (how to write one:
// tools/story/README.md, "The script"). After a change: node tools/story/score.mjs exposome3d --speak, then node packages/exposome3d/src/build.mjs.
// The words: {0} {1} ... are looked up in the data as the page runs. British spelling; one speaker; the voice has its own words, the panel the numbers.
import morning from './script/morning.mjs';
import hall from './script/hall.mjs';
import entry from './script/entry.mjs';
import genome from './script/genome.mjs';
import pair from './script/pair.mjs';
import fall from './script/fall.mjs';
import clot from './script/clot.mjs';
import web from './script/web.mjs';
import airway from './script/airway.mjs';
import europe from './script/europe.mjs';
import dew from './script/dew.mjs';

export default {
  // (snap: its moments were laid out before a line began on a hundredth of a second)
  pace: { lead: 1.4, after: .8 / 1.1, tail: 1.93, round: .5, snap: false },
  chapters: [morning, hall, entry, genome, pair, fall, clot, web, airway, europe, dew],
};
