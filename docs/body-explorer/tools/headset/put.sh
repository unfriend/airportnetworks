#!/bin/bash
# put.sh <worktree>: that worktree's copy of Inside us for the bench, in place of the one before (ours alone: the test place has no such story); call it with hs/LOCK held. Exit 65 and the reason when refused.
# Every fourth copy the headset's page is loaded anew first: each opening leaves some 80 MB behind, and under 330 MB free the headset itself eats the frames (27 December, 07:22). The helper on the owner's laptop presses Enter AR again (35 s).
W=${TREES:?set TREES to the folder of the worktrees}; F=${FB:?set FB to a folder outside the repository}; cd $W/inside-$1 || exit 64; B="node tools/bench/bench.mjs"
n=$(cat $F/hs/since 2>/dev/null || echo 0)
if [ "$n" -ge 4 ]; then R=$(timeout 40 $B send reload --hs q3x --need any --no-wait 2>&1 | tail -1); ok=0; for i in $(seq 1 40); do node -e "setTimeout(()=>{},4000)"; timeout 25 $B jobs 2>/dev/null | grep -q "$R | reload | done" || continue; s=$(timeout 25 $B status 2>/dev/null | grep "| q3x |"); case "$s" in *"| idle | - | ar |"*) ok=$((ok+1)); [ $ok -ge 2 ] && break;; *) ok=0;; esac; done; [ $ok -ge 2 ] || { echo "the headset did not come back into AR after loading its page anew"; exit 65; }; n=0; echo "the headset's page loaded anew"; fi
echo $((n+1)) > $F/hs/since
timeout 40 $B overlay clear inside >/dev/null 2>&1
for k in 1 2; do O=$(timeout 100 $B overlay put inside --new --ttl 1h 2>&1); case "$O" in *"takes it within"*) node -e "setTimeout(()=>{},21000)"; echo "copy of inside-$1 $(git rev-parse --short HEAD)$(git diff --quiet || echo +)"; exit 0;; esac; timeout 40 $B overlay clear inside >/dev/null 2>&1; node -e "setTimeout(()=>{},4000)"; done
echo "the copy was refused:"; echo "$O" | grep -v "^ok" | tail -4 | cut -c1-400; exit 65
