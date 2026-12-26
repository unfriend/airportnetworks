// A story the shell will not open: said at once and with what to do, not waited out (the story tools' page, page.mjs and
// opening.mjs, and the package check).
//   SAID(key)                in the page: '' while it may still open, 'refused' where the shell says that it is too new
//                            (story.json's needs, api or engine), or the sentence of a load that failed (HOST.loading.fail)
//   whyNot(root, key, said)  what is wrong and what to run, from the files; said: SAID's, or '' before the page is opened
//                            ('' back: nothing speaks against it); dir: the story's folder, where it stands elsewhere
import fs from 'node:fs';
import path from 'node:path';

/* global HOST */
export const SAID = key => {
  if (typeof HOST !== 'object' || !HOST.packages) return '';
  const m = HOST.packages.get(key), l = document.getElementById('ldLine'), t = (l && l.textContent) || '';
  if (m && m.refused) return 'refused';
  return !HOST.busy && !HOST.cur && /needs a newer version of the app|^Could not load|'s file did not/.test(t) ? t : '';
};
export function whyNot(root, key, said = '', dir = path.join(root, 'packages', key)) {
  const text = f => { try { return fs.readFileSync(path.resolve(root, f), 'utf8'); } catch (e) { return ''; } }, json = f => { try { return JSON.parse(text(f)); } catch (e) { return null; } };
  const sj = json(path.join(dir, 'story.json')) || {}, ix = json('packages/index.json'), P = ix && (Array.isArray(ix.packages) ? ix.packages.find(p => p.key === key) : (ix.packages || {})[key]), n = +(/VERSION = '\D*(\d+)'/.exec(text('sw.js')) || [])[1] || 0, scan = 'node tools/packages/scan.mjs';
  if (ix && !P && !said) return `packages/index.json does not list ${key}, so the app does not know it: ${scan}, which says why where it leaves a story out`;
  if (n && Math.max(sj.needs || 0, (P && P.needs) || 0) > n) {
    if (!(sj.needs > n)) return `the app does not open ${key}: packages/index.json is older than its story.json: ${scan}`;
    return `the app does not open ${key}: packages/${key}/story.json says "needs": ${sj.needs}, a newer app than this one, ${n} (sw.js, VERSION). Write "needs": ${n} there, then ${scan}`;
  }
  if (!said) return '';
  if (said === 'refused') return `the app does not open ${key}: packages/${key}/story.json asks for a newer app than this one by its api (${sj.api}) or its engine (${sj.engine}): both are 1 today. Mend it, then ${scan}`;
  if (/needs a newer version/.test(said)) return `the app does not open ${key}: the engine's files (engine.js, film-layer.js, globe-land.js) are not those the page is stamped with, or lack a part its main.js asks for: node tools/engine/pack.mjs, then node tools/release.mjs`;
  return `the app does not open ${key}: ${said}. Is packages/${key}/main.js what its sources build? node packages/${key}/src/build.mjs, then ${scan}`;
}
