# detalle por propiedad de unas pantallas: sh det.sh "1024 768 0 vit" "02 Vender,60 Rico"
cd /home/claude/work/vel; export NODE_PATH=$(npm root -g); A=${A:-/home/claude/work/vel/pul/}; B=${B:-/home/claude/caja-facil/}; O=$2; set -- $1; D=""; [ $3 = 1 ] && D=1; T="det-$1-$3-$4"; mkdir -p cs/A-$T cs/B-$T
(DET=1 ONLY="$O" W=$1 H=$2 DARK=$D VIEW=$4 ROOT=$A OUT=/home/claude/work/vel/cs/A-$T timeout 280 node csv.js >cs/a-$T.log 2>&1 & DET=1 ONLY="$O" W=$1 H=$2 DARK=$D VIEW=$4 ROOT=$B OUT=/home/claude/work/vel/cs/B-$T timeout 280 node csv.js >cs/b-$T.log 2>&1; wait)
python3 det.py cs/A-$T cs/B-$T "$O"
