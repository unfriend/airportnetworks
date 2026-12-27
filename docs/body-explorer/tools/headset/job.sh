#!/bin/bash
# job.sh <worktree> <script.js> <args JSON> <name> [pictures]: one script with Inside us open, in the q3x; waits for the lock and the end, prints the answer
F=${FB:?set FB to a folder outside the repository}; W=${TREES:?set TREES to the folder of the worktrees}; . $F/hs/turn.sh
[ -f $F/hs/CLOSED ] && [ -z "$FIRST" ] && { echo "the headset is closed: $(cat $F/hs/CLOSED)"; exit 75; }
$F/hs/put.sh $1 || exit 65
J=$(cd $W/inside-bench; timeout 40 node tools/bench/bench.mjs script $2 --open inside --need xr --any-fp --hs q3x --with occl=off,auto=false,hz=90,fps=false,fov=story --limit 500 --label "Inside us, $1: $4" --args "$3" --no-wait 2>&1 | tail -1)
for i in $(seq 1 160); do s=$($F/hs/read.sh $J $4 | head -1 | cut -c1-6); [ "$s" = "done  " -o "$s" = "failed" ] && break; node -e "setTimeout(()=>{},4000)"; done
echo "$J $s $(git -C $W/inside-$1 rev-parse --short HEAD)"; node -e '
const j=JSON.parse(require("fs").readFileSync(process.argv[1],"utf8")); const f=o=>{if(o&&typeof o==="object"){if(Array.isArray(o.rides)||Array.isArray(o.pics))return o;for(const k in o){const r=f(o[k]);if(r)return r}}return null}; const r=f((j.result||j)); if(!r){console.log(j.state,j.why||"",JSON.stringify(j.result||{}).slice(0,600));process.exit()}
for(const q of r.rides||[])console.log(q.end,q.from,"->",q.lw,"mean",q.mean,"p95",q.p95,"max",q.max,"miss",q.miss,"/",q.n,JSON.stringify(q.slow).slice(0,1500)); for(const p of r.pics||[])console.log(JSON.stringify(p));' $F/hs/$4.json
if [ -n "$5" ]; then D=$F/look/bench/$4-$(date -u +%H%M); mkdir -p $D; for i in $(seq 1 $5); do timeout 30 node $W/inside-bench/tools/bench/bench.mjs pic $J $i --out $D/$i.jpg >/dev/null 2>&1; done; python3 $F/hs/sheet.py $D $D/sheet.jpg $5 470 >/dev/null 2>&1; echo $D; fi
