const fs=require('fs');
const runs={b1:'rv-20261203-065048-9whq.json',a1:'rv-20261203-065711-qhhe.json',a2:'rv-20261203-065712-y3kd.json',b2:'rv-20261203-080018-zs8d.json'};
const B=[['Earth',0],['River',22],['City',36.9],['Park',56.1],['Skin',80.9],['Liver',102.3],['Lobules',120.5],['Cells',141.4],['Cell',160.1],['Nucleus',179.9],['Chromatin',206.8],['Helix',228.8],['end',1e9]];
const band=x=>{for(let i=B.length-2;i>=0;i--) if(x>=B[i][1]) return i; return 0;};
const sl={};for(const [k,f] of Object.entries(runs)){const j=JSON.parse(fs.readFileSync(f));const r=j.result||j;sl[k]=(r.steps||j.steps).find(s=>s.out&&s.out.slices).out.slices;}
const K=['b1','a1','a2','b2'];const n=sl.b1.length;const rows=[];
for(let i=0;i<n;i++){const ts=K.map(k=>sl[k][i][0]);const t=ts.reduce((a,b)=>a+b)/4;const b0=band(t),b1=band(t+5);const m=K.map(k=>sl[k][i][2]);
 rows.push({i,t,b0,b1,m}); console.log(i,t.toFixed(2),'['+ts.map(x=>x.toFixed(2)).join(' ')+']',B[b0][0]+(b0!==b1?'>'+B[b1][0]:''),m.join(' '));}
const mean=a=>a.reduce((x,y)=>x+y,0)/a.length;
console.log('\nband (slices wholly inside, by mean t), n, before, after, diff, pair1(a1-b1), pair2(a2-b2)');
for(let b=0;b<B.length-1;b++){const R=rows.filter(r=>r.b0===b&&r.b1===b);if(!R.length){console.log(B[b][0],'none');continue;}
 const v=K.map((k,j)=>mean(R.map(r=>r.m[j])));const bef=(v[0]+v[3])/2,aft=(v[1]+v[2])/2;
 console.log(B[b][0].padEnd(10),R.length,'t',R.map(r=>r.t.toFixed(0)).join(','),bef.toFixed(2),aft.toFixed(2),(aft-bef).toFixed(2),(v[1]-v[0]).toFixed(2),(v[2]-v[3]).toFixed(2));}
const all=K.map((k,j)=>mean(rows.map(r=>r.m[j])));console.log('all slices',all.map(x=>x.toFixed(2)).join(' '));
