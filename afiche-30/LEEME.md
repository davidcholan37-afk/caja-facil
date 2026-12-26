# Afiche del sorteo del miércoles 30 de diciembre (26 dic 2026)

Todo está hecho desde cero en 3D, sin fotos ni marcas de nadie. Orden para volver a sacarlo:

1. `gcc -O3 -march=native -ffast-math traza.c -o traza2 -lm -lpthread` (el programa que dibuja la luz) y una carpeta `d/` vacía.
2. Etiquetas: `node etiq.js`, `python3 granos.py`, `node ficha.js` (la fecha está en `ficha.html`).
3. Etiquetas peruanas: `python3 etiq2.py`, `node etiq2.js`, `python3 granos2.py` (quinua, frejol canario y la manta). Los dibujos de telar están en `andino.py`.
4. La canasta: `peru.py` (formas y sitio de cada cosa). Prueba rápida: `python3 peru.py 16 1000`.
5. Foto entera: `python3 escena.py 2480 64 fin/foto.png 2760` (~13 min). Un pedazo: `REC=x,y,ancho,alto python3 escena.py 0 64 pedazo.png`. La canasta peruana se sacó con `REC=0,1080,2480,1680` (10 min), `retoca.py` (brillo de la botella; café y chocolate más oscuros) y `junta.py`.
6. Hoja A4: `python3 arma.py fin/peru.jpg final`, `node saca.js final`, `node pdf.js`. Para la vitrina de la caja: `python3 arma_vit.py …`, `node saca_v.js`.
7. Foto del ticket: `ALTO=23.4 CX=-18.6 CY=14.3 python3 tick.py 2420 64 fin/ticket.png` y `retoca.py d/tick fin/ticket2.png "[(2008,183),(2185,215),(2242,440)]" 2.4`.

`fin/peru.jpg` es la foto final con la canasta peruana y `fin/toda.jpg` la de antes: para cambiar solo los textos de abajo no hace falta volver a dibujarla.
Las letras del título salen de `rotulo.py` (mismo estilo del logo) y `letras3.py` (cantos limpios).
