cd /home/claude/work/vel; export NODE_PATH=$(npm root -g)
(for c in "W=1024 H=768 VIEW=vit SEM=5" "W=1366 H=768 VIEW=tiles SEM=17" "W=390 H=844 VIEW=vit SEM=31" "W=1024 H=768 VIEW=scan SEM=44"; do env $c N=200 timeout 280 node vivo.js; done) > vivo1.log 2>&1 &
(for c in "W=1024 H=768 VIEW=vit DARK=1 SEM=8" "W=1366 H=900 VIEW=scan DARK=1 SEM=19" "W=390 H=844 VIEW=tiles DARK=1 SEM=71" "W=800 H=600 VIEW=vit SEM=90"; do env $c N=200 timeout 280 node vivo.js; done) > vivo2.log 2>&1
wait
