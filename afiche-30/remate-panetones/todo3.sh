set -e
export NODE_PATH=$(npm root -g);cd /home/claude/work/remate
for m in cartulina a4; do
  python3 cartel3.py $m; node saca2.js 2 fA.png fB.png 2>/dev/null
  [ $m = cartulina ] && python3 hojas3.py foto
  for q in A B; do python3 ../afs/n7/bond.py /home/claude/work/remate/f$q.png /home/claude/work/remate/b$q.png >/dev/null; done
  python3 hojas3.py $m
done
