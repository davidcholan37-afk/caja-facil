# copia lo de src/ y tools/ del repo a la carpeta de prueba y la arma ahí (sin tocar la del repo)
cp -r /home/claude/caja-facil/src /home/claude/caja-facil/tools /home/claude/caja-facil/build.sh /home/claude/caja-facil/sw.js /home/claude/work/vel/dev/ && cd /home/claude/work/vel/dev && sh build.sh | tail -1 | cut -c1-60 && node --check script.js && echo armado
