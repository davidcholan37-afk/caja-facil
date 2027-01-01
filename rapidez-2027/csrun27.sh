# compara el estilo calculado de TODOS los elementos entre dos carpetas: A=pulido (tal cual) y B=lo nuevo. Uso: sh csrun.sh "1024 768 0 vit" …
cd /home/claude/work/vel; export NODE_PATH=$(npm root -g); A=${A:-/home/claude/work/vel/pul/}; B=${B:-/home/claude/caja-facil/}
for c in "$@"; do set -- $c; D=""; [ $3 = 1 ] && D=1; T="$1-$3-$4"; mkdir -p cs27/A-$T cs27/B-$T
(W=$1 H=$2 DARK=$D VIEW=$4 ROOT=$A OUT=/home/claude/work/vel/cs27/A-$T timeout 280 node csv.js >cs27/a-$T.log 2>&1 & W=$1 H=$2 DARK=$D VIEW=$4 ROOT=$B OUT=/home/claude/work/vel/cs27/B-$T timeout 280 node csv.js >cs27/b-$T.log 2>&1; wait)
grep -h "errores\|FALLO\|EXC\|ERR" cs27/a-$T.log cs27/b-$T.log | sort | uniq -c; python3 cscmp27.py cs27/A-$T cs27/B-$T; done
