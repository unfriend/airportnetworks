// the C1 whole run against this morning's two "after" runs (o0jp, 585s): whole 5 s slices only, by band
const fs=require('fs');
const runs={a1:'/tmp/claude-0/-home-user-airportnetworks/4aac1ac3-3322-564c-a6ef-42f870c735ab/scratchpad/dive-lob/rv-a1.json',a2:'/tmp/claude-0/-home-user-airportnetworks/4aac1ac3-3322-564c-a6ef-42f870c735ab/scratchpad/dive-lob/rv-a2.json',c1:'/tmp/claude-0/-home-user-airportnetworks/4aac1ac3-3322-564c-a6ef-42f870c735ab/scratchpad/dive-c1/rv-c1.json'};
const B=[['Earth',0],['River',22],['City',36.9],['Park',56.1],['Skin',80.9],['Liver',102.3],['Lobules',120.5],['Cells',141.4],['Cell',160.1],['Nucleus',179.9],['Chromatin',206.8],['Helix',228.8],['end',1e9]];
const band=x=>{for(let i=B.length-2;i>=0;i--) if(x>=B[i][1]) return i; return 0;};
const sl={};for(const [k,f] of Object.entries(runs)){const j=JSON.parse(fs.readFileSync(f));const r=j.result||j;sl[k]=(r.steps||j.steps).find(s=>s.out&&s.out.slices).out.slices;}
const K=Object.keys(runs);const n=Math.min(...K.map(k=>sl[k].length));const rows=[];
console.log('slices', K.map(k=>sl[k].length).join(' '));
for(let i=0;i<n;i++){const ts=K.map(k=>sl[k][i][0]);const t=ts.reduce((a,b)=>a+b)/K.length;const b0=band(t),b1=band(t+5);const m=K.map(k=>sl[k][i][2]);
 rows.push({i,t,b0,b1,m}); console.log(i,t.toFixed(2),'['+ts.map(x=>x.toFixed(2)).join(' ')+']',B[b0][0]+(b0!==b1?'>'+B[b1][0]:''),m.join(' '));}
const mean=a=>a.reduce((x,y)=>x+y,0)/a.length;
console.log('\nband (slices wholly inside), n, a1, a2, morning mean, c1, c1 - morning');
for(let b=0;b<B.length-1;b++){const R=rows.filter(r=>r.b0===b&&r.b1===b);if(!R.length){console.log(B[b][0],'none');continue;}
 const v=K.map((k,j)=>mean(R.map(r=>r.m[j])));const mo=(v[0]+v[1])/2;
 console.log(B[b][0].padEnd(10),R.length,'t',R.map(r=>r.t.toFixed(0)).join(','),v[0].toFixed(2),v[1].toFixed(2),mo.toFixed(2),v[2].toFixed(2),(v[2]-mo).toFixed(2));}
const all=K.map((k,j)=>mean(rows.map(r=>r.m[j])));console.log('all slices',all.map(x=>x.toFixed(2)).join(' '));
for(const [j,k] of K.entries()){const w=rows.reduce((a,r)=>r.m[j]>a.m[j]?r:a);console.log('slowest',k,w.t.toFixed(1),w.m[j]);}
