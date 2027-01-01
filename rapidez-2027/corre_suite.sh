# corre todas las pruebas de siempre contra la versión nueva, una por una: sh corre_suite.sh <carpeta nueva>
N=$1; D=/home/claude/work/nuevo/suite; L=$D/log; mkdir -p $L; export NODE_PATH=$(npm root -g)
while pgrep -f cstodo27.sh > /dev/null; do sleep 5; done
cd $D; for f in ncr_cjm.js pub_arch.js pub_yap.js pub_corte.js pub_dos.js pub_cuatro.js pub_sube.js cierre_t1.js cierre_t2.js cierre_t3.js cierre_t4.js cierre_t5.js cierre_t6.js cierre_t7.js cierre_t8.js qr_reg.js qr_t.js sis_fn.js sis_lock.js pul_tot.js pul_afi.js logo_caja_t_t.js logo_caja_t_igual.js tosh_casos.js ncr_tel.js; do timeout 400 node $f > $L/$f.log 2>&1; echo "$f salida $?" >> $L/_orden.log; done
cd /home/claude/work/vel; for s in 7 23; do SEM=$s timeout 500 node azar.js $N > $L/azar$s.log 2>&1; echo "azar $s salida $?" >> $L/_orden.log; done
for f in guardado.js remoto.js jornada.js; do timeout 500 node $f $N > $L/$f.log 2>&1; echo "$f salida $?" >> $L/_orden.log; done
timeout 500 node corte.js /home/claude/work/nuevo/pub/ $N > $L/corte.log 2>&1; echo "corte salida $?" >> $L/_orden.log
for c in "W=1024 H=768 VIEW=vit SEM=5" "W=1366 H=768 VIEW=tiles SEM=17" "W=390 H=844 VIEW=vit SEM=31" "W=1024 H=768 VIEW=scan DARK=1 SEM=44"; do env $c N=200 timeout 400 node vivo.js $N >> $L/vivo.log 2>&1; echo "vivo $c salida $?" >> $L/_orden.log; done; echo TODO >> $L/_orden.log
