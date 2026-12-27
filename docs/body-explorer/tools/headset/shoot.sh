#!/bin/bash
# shoot.sh <worktree: tissue, hall ... or bench> <places> [seconds a place, .7]: your own version of Inside us, as it lies in your worktree now, photographed and measured in the Quest 3.
#   places as JSON: [["w.liver",-2.9,"open"],["hall",null,"glass",true]]  (way's end, lw or null for home, look closed|open|glass, true: with the network); at most 16
# One at a time, in the order they came (waits up to 40 minutes: start it in the background). About a minute and a half once it is its turn; no load for this machine.
# Prints a line a place (ms a frame, missed frames, draws, triangles of BOTH eyes, triangles and draws a set) and the folder with 1.jpg .. n.jpg and sheet.jpg.
# AR=1: with the real room behind it (black in the picture).
F=${FB:?set FB to a folder outside the repository}; W=${TREES:?set TREES to the folder of the worktrees}; N=$1; AT=$2; SEC=${3:-.7}
[[ $N =~ ^[a-z]+$ ]] && [ -d $W/inside-$N ] || { echo "no worktree inside-$N"; exit 64; }
A=$(node -e 'const a=JSON.parse(process.argv[1]),s=+process.argv[2];if(!Array.isArray(a)||!a.length||a.length>16||a.some(q=>!Array.isArray(q)||typeof q[0]!=="string"||!(q[1]===null||isFinite(q[1]))||!["closed","open","glass"].includes(q[2])))throw 0;console.log(JSON.stringify({sec:Math.min(3,Math.max(.3,s)),pics:true,at:a}))' "$AT" "$SEC" 2>/dev/null) || { echo "places: a JSON list of [end, lw or null, closed|open|glass, true?], 1 to 16"; exit 64; }
C=$(node -e 'console.log(JSON.parse(process.argv[1]).at.length)' "$A"); S=$F/tri2.js; [ -n "$AR" ] && S=$F/tri-ar.js
. $F/hs/turn.sh
[ -f $F/hs/CLOSED ] && [ -z "$FIRST" ] && { echo "the headset is closed: $(cat $F/hs/CLOSED)"; exit 75; }
H=$(timeout 20 node $W/inside-bench/tools/bench/bench.mjs status 2>/dev/null | grep "| q3x |" | head -1); case "$H" in *"| q3x |"*) ;; *) echo "q3x does not listen now; nothing sent"; exit 75;; esac
$F/hs/put.sh $N || exit 65
J=$(cd $W/inside-bench && timeout 40 node tools/bench/bench.mjs script $S --open inside --need xr --any-fp --hs q3x --with occl=off,auto=false,hz=90,fps=false,fov=story --limit 400 --label "Inside us, $N: pictures" --args "$A" --no-wait 2>&1 | tail -1)
[[ $J =~ ^[0-9]{8}-[0-9]{6}-[a-z0-9]+$ ]] || { echo "the job was not taken: $J"; exit 65; }
for i in $(seq 1 110); do s=$($F/hs/read.sh $J shoot-$N | head -1 | cut -c1-6); [ "$s" = "done  " -o "$s" = "failed" ] && break; node -e "setTimeout(()=>{},4000)"; done
D=$F/look/$N/hs-$(date -u +%H%M); mkdir -p $D; echo "$J $s"; $F/hs/read.sh $J shoot-$N | grep -i "|\|err\|not \|fail" | cut -c1-420
if [ "$s" = "failed" ]; then # it did not open: a second job opens it by itself and writes down what the page threw
  K=$(cd $W/inside-bench && timeout 40 node tools/bench/bench.mjs script $F/hs/why.js --any-fp --hs q3x --limit 120 --label "Inside us, $N: why it does not open" --args '{"s":60}' --no-wait 2>&1 | tail -1)
  for i in $(seq 1 50); do t=$($F/hs/read.sh $K shoot-$N | head -1 | cut -c1-6); [ "$t" = "done  " -o "$t" = "failed" ] && break; node -e "setTimeout(()=>{},4000)"; done
  echo "IT DID NOT OPEN. Opened once more by itself, this is what the page said (job $K):"; node -e '
  const j=JSON.parse(require("fs").readFileSync(process.argv[1],"utf8"));const f=o=>{if(o&&typeof o==="object"){if(Array.isArray(o.err)&&Array.isArray(o.prog))return o;for(const k in o){const r=f(o[k]);if(r)return r}}return null};const r=f(j);
  if(!r)console.log("nothing:",j.state,j.why||"");else{console.log(r.ok?"this time it opened, after "+r.s+" s":"not open after "+r.s+" s");for(const e of r.err)console.log("  ",e);console.log("   loading steps:",r.prog.slice(-14).join(" | "))}' $F/hs/shoot-$N.json; exit 65
fi
for i in $(seq 1 $C); do timeout 30 node $W/inside-bench/tools/bench/bench.mjs pic $J $i --out $D/$i.jpg >/dev/null 2>&1; done
for i in 1 2 3 4 5 6 7 8; do (cd $W/inside-bench && timeout 40 node tools/bench/bench.mjs show $J --json > $F/hs/shoot-$N.json 2>/dev/null); G=$(node $F/hs/gpu.mjs $F/hs/shoot-$N.json); case "$G" in "gpu: "*) node -e "setTimeout(()=>{},4000)";; *) break;; esac; done; echo "$G"
python3 $F/hs/sheet.py $D $D/sheet.jpg $C 470 >/dev/null 2>&1; echo "$D"; ls $D | wc -l
