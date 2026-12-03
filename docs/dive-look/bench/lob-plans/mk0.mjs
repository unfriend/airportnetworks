import fs from 'fs';
const W = { occl: 'off', auto: false, hz: 120, fps: false, fov: 'story' };
const peek = `(function(){const o=[];for(const k of DIVE_CHAIN){const st=GL.sets[k];if(!st||!st.group)continue;let m=0,tr=0;st.group.traverseVisible(c=>{if(c.isMesh||c.isPoints||c.isLine){m++;const g=c.geometry;if(g){const n=g.index?g.index.count:(g.attributes.position?g.attributes.position.count:0);tr+=(g.instanceCount&&isFinite(g.instanceCount)?g.instanceCount:1)*n/3;}}});o.push(k+':'+(st.group.visible?1:0)+' m'+m+' t'+Math.round(tr/1000)+'k'+(st.rooms?' rooms '+st.rooms.map(r=>(r.room.visible?'R':'-')+(r.face.visible?'F':'-')).join(','):''));}return 'Z='+(X&&X.z)+' bg='+(DIVE.bg&&DIVE.bg.visible)+' :: '+o.join(' | ')})()`;
const sc = (code) => ({ cmd: 'script', code, limit: 30 });
const steps = [{ cmd: 'open', story: 'dive' }, { cmd: 'script', file: 'check-overlay.js', limit: 30 }];
for (const t of [125, 128, 133, 139, 141, 145, 150, 155]) steps.push({ cmd: 'seek', t, play: false }, { cmd: 'wait', sec: 4 }, sc('return {t:' + t + ', app: api.app(), what: api.peek(' + JSON.stringify(peek) + ')};'));
// does a dive.off come back? (rooms off, read, off cleared, read)
steps.push(sc('api.ab("dive.off","rooms,faces,bg,lobule"); await api.wait(1500); const a=api.peek(' + JSON.stringify(peek) + '); api.ab("dive.off",""); await api.wait(1500); return {off:a, back:api.peek(' + JSON.stringify(peek) + ')};'));
fs.writeFileSync('plans/disc.json', JSON.stringify({ v: 1, label: 'dive-lob: what is on show at s 125 to 155 (peek)', need: 'xr', limit: 300, ttl: 3600, adb: false, with: W, steps }, null, 1));
