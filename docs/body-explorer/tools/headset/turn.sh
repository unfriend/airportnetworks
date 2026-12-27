# sourced: take a ticket and wait for one's turn at the headset, in the order of asking (tickets of the dead are passed over); then the LOCK
Q=$F/hs/q; mkdir -p $Q $F/hs/q.done; ME=$(date +%s%N)-$BASHPID; echo "$0 $*" | cut -c1-160 > $Q/$ME; trap 'mv $Q/$ME $F/hs/q.done/ 2>/dev/null' EXIT
for i in $(seq 1 900); do first=; for t in $(ls $Q | sort); do if [ "$t" = "$ME" ] || kill -0 ${t#*-} 2>/dev/null; then first=$t; break; fi; mv $Q/$t $F/hs/q.done/ 2>/dev/null; done; [ "$first" = "$ME" ] && break; node -e "setTimeout(()=>{},4000)"; done
exec 7> $F/hs/LOCK; flock -w 2400 7 || { echo "the headset was not free"; exit 75; }
