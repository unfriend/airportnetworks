// The shell's release a page of an app folder runs (HOST.shell): index.html's stamp, shell: { n, id, format }, written by
// tools/release.mjs (its STAMP). Never sw.js's VERSION: release.mjs moves the stamp only when a shell file changes, so
// VERSION can be ahead of it (networks-v344 changed tools and templates alone and kept shell 343; a package that stated
// needs 344 was refused by the page). The one reader of the stamp for check.mjs, new.mjs, test-check, test-new and test-own
// (9 December 2026, where five copies of the pattern had grown): a change to the stamp's form is made in release.mjs's STAMP
// and here, and in the older copies of their own in tools/packages/publish.mjs (sameBut) and tools/collab/25-reload.mjs (shellOf).
// Node built-ins only.
import fs from 'fs';
import path from 'path';

// index.html's stamp as { n, id }; id '' (and n 0) in a copy never stamped; null when there is no index.html or no stamp
export function shellStamp(dir) {
  let text;
  try { text = fs.readFileSync(path.join(dir, 'index.html'), 'utf8'); } catch (e) { return null; }
  const m = /shell: \{ n: (\d+), id: '([0-9a-f]*)'/.exec(text);
  return m ? { n: +m[1], id: m[2] } : null;
}

// the release the page holds a package's needs against (index.html, the package entry: needs above HOST.shell.n refused only
// while HOST.shell.id is set), or null: a copy never stamped refuses no needs (and a folder with no index.html or no stamp has
// no shell to say)
export function shellRelease(dir) {
  const s = shellStamp(dir);
  return s && s.id ? s.n : null;
}
