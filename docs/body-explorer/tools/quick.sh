#!/bin/bash
# quick.sh: the quick checks of inside-bench side by side, one line each
cd ${REPO:?set REPO to the checkout}; O=${FB:?set FB to a folder outside the repository}/quick; mkdir -p $O; I=packages/inside
r() { n=$1; shift; t0=$(date +%s); timeout 170 "$@" > $O/$n.txt 2>&1; c=$?; echo "$([ $c = 0 ] && echo ok || echo "FAIL $c") $n $(( $(date +%s) - t0 )) s $([ $c = 0 ] || tail -n 3 $O/$n.txt | cut -c1-300)"; }
( r arch node tools/docs/arch.mjs --check; r toc node tools/docs/toc.mjs --check; r rules node tools/docs/rules.mjs; r scan node tools/packages/scan.mjs --check; r uses node tools/engine/uses.mjs --check ) &
( r build node $I/src/build.mjs --check; r check node tools/packages/check.mjs $I ) &
( r tree node $I/src/test-tree.mjs; r data node $I/src/test-data.mjs; r order node $I/src/test-order.mjs ) &
( r hand node $I/src/test-hand.mjs; r net node $I/src/test-net.mjs; r outside node $I/src/test-outside.mjs; r models node tools/forms/test-models.mjs ) &
wait
