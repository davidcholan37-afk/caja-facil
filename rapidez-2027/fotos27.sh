cd /home/claude/work/vel; export NODE_PATH=$(npm root -g)
for c in "1024 768" "1366 768" "1920 1080"; do set -- $c; for r in pub n7; do W=$1 H=$2 SHOT=solo VIEW=vit ROOT=/home/claude/work/nuevo/$r/ OUT=/home/claude/work/vel/cs27/f-$1-$r timeout 300 node csv_foto.js > cs27/f-$1-$r.log 2>&1; done; done; echo FIN > cs27/f.fin
