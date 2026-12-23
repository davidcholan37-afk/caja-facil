export NODE_PATH=$(npm root -g); i=0
for p in "0 4" "4 11.5" "11.5 20.5" "20.5 28.5" "28.5 40" "40 49.5" "49.5 57.5" "57.5 68.4" "68.4 72.5"; do i=$((i+1)); set -- $p; [ -n "$SOLO" ] && [[ ",$SOLO," != *",$i,"* ]] && continue; node filma.js video $1 $2 e$i.mp4 864x1080 10 30; done; echo fin
