#!/bin/bash
# heavy.sh <MB> <command ...>: a heavy command (a browser, a build of everything, Python over 300 MB) takes one of three places, in the order they came,
# and starts only when the memory it names is free with 1.2 GB to spare (one whose memory is not there lets the next one by). While fb/QUIET is there (the push checks run)
# no new one starts. A page that stays open (live.mjs) has a place of its own beside the three: LIVE=1 heavy.sh 1500 ... ; at most 20 minutes, then it is ended.
# Waits at most WAIT seconds (default 900) and then ends with 75: "no place", nothing was started. The command's own exit code otherwise.
S=${FB:?set FB to a folder outside the repository}; MB=$1; shift; t0=$(date +%s); told=0; exec 9<> <(:)
[ "$MB" -gt 0 ] 2>/dev/null || { echo "heavy.sh <MB> <command ...>"; exit 64; }
case "$*" in *live.mjs*) LIVE=1;; esac
P="1 2 3"; LIM=(); K=q; [ -n "$LIVE" ] && { P="live"; LIM=(timeout -k 20 1200); K=live; }
T=$S/slots/q/$(date +%s%N)-$$-$MB-$K; : > "$T"; trap '[ -e "$T" ] && mv -f "$T" $S/slots/q/.gone 2>/dev/null' EXIT; trap 'exit 143' TERM INT HUP
ahead() {   # is somebody before me who could start now (alive, the same kind, its memory there)?
  for f in $S/slots/q/*-$K; do [ -e "$f" ] || continue; [ "$f" = "$T" ] && return 1; b=${f##*/}; IFS=- read -r _ p m _ <<< "$b"
    if ! kill -0 "$p" 2>/dev/null; then mv -f "$f" $S/slots/q/.gone 2>/dev/null; continue; fi
    [ "$1" -ge $((m + 1200)) ] && return 0; done; return 1; }
while :; do
  why="the places are taken, $(ls $S/slots/q 2>/dev/null | wc -l) wait"
  if [ -e $S/QUIET ]; then why="the push checks have the machine ($(cat $S/QUIET 2>/dev/null))"; else
    free=$(awk '/MemAvailable/{print int($2/1024)}' /proc/meminfo)
    if [ "$free" -lt $((MB + 1200)) ]; then why="$free MB free, $MB and 1200 to spare wanted"
    elif ! ahead "$free"; then
      for n in $P; do
        exec 8> $S/slots/$n
        if flock -n 8; then
          mv -f "$T" $S/slots/q/.gone 2>/dev/null
          w=$(( $(date +%s) - t0 )); echo "$(date -u +%H:%M:%S) $$ $MB MB: $*" | cut -c1-200 > $S/slots/$n.who; [ $w -gt 2 ] && echo "(heavy.sh: waited $w s)"
          "${LIM[@]}" nice -n 10 "$@" 9>&-; c=$?; : > $S/slots/$n.who; exit $c
        fi
      done
    fi
  fi
  [ $told = 0 ] && { echo "(heavy.sh: waiting, $why)"; told=1; }
  [ $(( $(date +%s) - t0 )) -ge "${WAIT:-900}" ] && { echo "(heavy.sh: no place after ${WAIT:-900} s, $why; nothing was started)"; exit 75; }
  read -r -t $((2 + RANDOM % 2)) -u 9 _
done
