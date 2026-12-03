// dive-lob: the test place now serves another dive build (v270): measure nothing, only say which and that the switches exist
const t = api.peek('typeof DIVE_DX'), fp = String(HOST.packages.ran('dive') || ''), key = HOST.curKey;
if (key !== 'dive') throw new Error('the story on show is ' + key);
if (t !== 'object') throw new Error('no bench switches in fp ' + fp.slice(0, 8));
return { fp: fp.slice(0, 8), release: HOST.release || null };
