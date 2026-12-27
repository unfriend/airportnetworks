#!/bin/bash
# get.sh <job> <name> <pictures> [width]: waits for a picture job in the background, then its numbers and its sheet
F=${FB:?set FB to a folder outside the repository}; for i in $(seq 1 60); do s=$($F/hs/read.sh $1 x | head -1 | cut -c1-6); [ "$s" = "done  " -o "$s" = "failed" ] && break; node -e "setTimeout(()=>{},5000)"; done
echo "$s"; $F/hs/read.sh $1 x | cut -c1-150 | sed -n 2,20p | grep "|\|failed\|error"; $F/hs/pics.sh $1 $2 $3 ${4:-480} | tail -1
