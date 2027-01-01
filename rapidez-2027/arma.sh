# arma la caja de la rama y la copia a una carpeta de prueba: sh arma.sh <carpeta>
cd /home/claude/work/cn && sh build.sh > /dev/null && node --check script.js && d=/home/claude/work/nuevo/$1 && mkdir -p $d && cp -r script.js style.css index.html sw.js img.js fotos.js escaner.js fonts img manifest.json icon-192.png lib $d/ && echo "armado $1 $(wc -c < script.js) $(wc -c < style.css)"
