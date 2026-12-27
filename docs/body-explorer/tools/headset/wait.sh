#!/bin/bash
# wait.sh <job>...: until the last named job is through (twice in a row)
cd ${REPO:?set REPO to the checkout}; L=${@: -1}; q=0; until [ $q -ge 2 ]; do sleep 15; s=$(timeout 20 node tools/bench/bench.mjs show $L --json 2>/dev/null | node -e "let s='';process.stdin.on('data',d=>s+=d).on('end',()=>{try{console.log(JSON.parse(s).state)}catch(e){console.log('?')}})"); case "$s" in done|failed|error|cancelled|expired) q=$((q+1));; *) q=0;; esac; done; date -u +%H:%M:%S
