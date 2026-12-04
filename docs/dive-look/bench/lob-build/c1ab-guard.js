const FP = '6f2f3bf0';
// dive-lob builder: fail the job unless the dive on show is this overlay's build (fp in FP below) with the lobules' switches
const t = api.peek('typeof DIVE_DX'), lob = api.peek('typeof dxTxt'), fp = String(HOST.packages.ran('dive') || ''), key = HOST.curKey;
if (key !== 'dive') throw new Error('the story on show is ' + key + ', not the dive');
if (t !== 'object' || lob !== 'function') throw new Error('this dive has not the lobules\' switches (fp ' + fp.slice(0, 8) + '): put the overlay again');
if (!fp.startsWith(FP)) throw new Error('the dive runs fp ' + fp.slice(0, 8) + ', the plan expects ' + FP + ': put the overlay again');
return { fp: fp.slice(0, 8), dx: api.peek('JSON.stringify(DIVE_DX)') };
