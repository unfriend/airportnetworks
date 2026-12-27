#!/bin/bash
# read.sh <job id> <name>: the job's rows as a table, its pictures saved
O=${FB:?set FB to a folder outside the repository}/hs; cd ${REPO:?set REPO to the checkout}
timeout 20 node tools/bench/bench.mjs show $1 --json > $O/$2.json 2>/dev/null
node -e "
const fs=require('fs'),j=JSON.parse(fs.readFileSync('$O/$2.json','utf8'));console.log(j.state,j.why||'',JSON.stringify(j.progress||''));
for(const s of (j.result&&j.result.steps)||[]){console.log(s.cmd,s.ok,s.err||'',((s.t1-s.t0)/1000).toFixed(1)+' s');const v=s.value||s.out||s.ret||s.script||s;const r=v.rows?v:(v.out&&v.out.rows?v.out:null);if(s.cmd==='script'&&!r)console.log(Object.keys(s).join(' '),JSON.stringify(s).slice(0,700));if(!r)continue;console.log('hz',r.hz,r.session,'ar',r.ar,r.eye||'');
for(const o of r.rows)console.log([o.at,o.lw,o.look+(o.net?' NET':''),'ready '+o.ready,'mean '+o.mean,'p95 '+o.p95,'max '+o.max,'miss '+o.miss+'/'+o.n,'js '+o.js,'calls '+o.calls,'tris(both eyes) '+o.tris+'k',JSON.stringify(o.parts),o.pic,o.failed?'NOT LOADED: '+o.failed:'',o.err||''].join(' | '));
for(const e of r.err||[])console.log('err',e);if(r.base)console.log('base',JSON.stringify(r.base),JSON.stringify(r.made));for(const o of r.load||[])console.log(['+'+o.add+'k','copies '+o.copies,'mean '+o.mean,'p95 '+o.p95,'max '+o.max,'miss '+o.miss+'/'+o.n,'js '+o.js,'calls '+o.calls,'tris '+o.tris+'k'].join(' | '))}
const p=j.pics||(j.result&&j.result.pics)||[];console.log('pics',JSON.stringify(p).slice(0,300));"
