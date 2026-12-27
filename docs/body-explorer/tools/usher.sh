#!/bin/bash
# usher.sh <seconds>: 'nice' counts only inside a session here (sched_autogroup), so a builder's 'nice -n 10' was worth nothing against another session.
# What a process of ours asked for itself (nice 5 or more) is handed to its session's group: the low ones really step back. Changes nothing else, stops nothing.
exec 9<> <(:)   # nothing ever comes here: a wait without a process of its own
end=$(( $(date +%s) + ${1:-3000} ))
while [ "$(date +%s)" -lt "$end" ]; do
  ps -eo pid=,ni=,sid= | awk '$2 ~ /^[0-9]+$/ && $2 >= 5 && !s[$3]++ {print $1}' | while read -r p; do
    a=$(cat /proc/$p/autogroup 2>/dev/null) || continue; case "$a" in *"nice 19") ;; *) echo 19 > /proc/$p/autogroup 2>/dev/null ;; esac
  done
  read -r -t 3 -u 9 _ || true
done
