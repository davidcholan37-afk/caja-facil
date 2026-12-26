# Afiche del sorteo del miércoles 30 de diciembre (26 dic 2026)

Todo está hecho desde cero en 3D, sin fotos ni marcas de nadie. Orden para volver a sacarlo:

1. `gcc -O3 -march=native -ffast-math traza.c -o traza2 -lm -lpthread` (el programa que dibuja la luz).
2. Etiquetas: `node etiq.js`, `python3 granos.py`, `node ficha.js` (la fecha está en `ficha.html`).
3. Foto: `python3 escena.py 2480 64 fin/foto.png 2760` (~13 min). Un pedazo: `REC=x,y,ancho,alto python3 escena.py 0 64 pedazo.png`.
4. Hoja A4: `python3 arma.py fin/toda.jpg final`, `node saca.js final`, `node pdf.js`. Para la vitrina de la caja: `python3 arma_vit.py …`, `node saca_v.js`.

`fin/toda.jpg` es la foto final: para cambiar solo los textos de abajo no hace falta volver a dibujarla.
Las letras del título salen de `rotulo.py` (mismo estilo del logo) y `letras3.py` (cantos limpios).
