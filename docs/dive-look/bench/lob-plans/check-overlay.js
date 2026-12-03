// dive-ft: a cheap guard after each plan's open: fail the job (a failed step ends it) unless the dive on show is the
// overlay's build with the bench switches (DIVE_DX) and the package fingerprint the plans were made for (365d2d11), so no
// ab step measures the deploy's dive, where both arms are the same
const t = api.peek('typeof DIVE_DX'), fp = String(HOST.packages.ran('dive') || ''), key = HOST.curKey;
if (key !== 'dive') throw new Error('the story on show is ' + key + ', not the dive');
if (t !== 'object') throw new Error('this dive has no bench switches (typeof DIVE_DX ' + t + ', fp ' + fp.slice(0, 8) + '): put the overlay again');
if (!fp.startsWith('365d2d11')) throw new Error('the dive runs fp ' + fp.slice(0, 8) + ', the plans expect 365d2d11: put the overlay again');
return { fp: fp.slice(0, 8), dx: api.peek('JSON.stringify(DIVE_DX)') };
