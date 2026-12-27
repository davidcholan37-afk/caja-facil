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

## Canasta con los productos de verdad (carpeta `marcas/`)

Las fotos de los productos las mandó David (17, el 26 dic 2026) y no están aquí: hay que ponerlas en `fo/<nombre>.png` ya derechas (los nombres están en `CM` de `recortes.py`). `n4` va al lado de `n3` (la carpeta de arriba) porque usa sus formas y su trazador.

1. `python3 nitida.py fo/X.png upscayl-standard-4x` para las fotos chicas (modelos de https://github.com/upscayl/upscayl, clonado en `/home/claude/upscayl/upscayl`) y `python3 fiel.py tallarin arroz fannyt fannyf atun avena aceite soda sol`.
2. Las de la tienda: `luz.py`; la lata `gloria.py` y `gloria2.py`; `harina.py`; el panetón `caja_pan.py`.
3. `python3 recortes.py` deja todo en `pr/`.
4. Prueba: `python3 canasta4.py .42 14 p.png`. Final: `LETRAS=1 python3 canasta4.py 1 64 final_abajo.png 0,1080,2480,1680` (7 min), `junta.py`, `arma.py fin/marcas.png final`, `saca.js final`, `arma.py fin/marcas.jpg finalpdf`, `pdf.js`; la vitrina con `arma_vit.py fin/marcas.png` y `saca_v.js`.
5. Foto del ticket: `python3 tick4.py 2420 64 fin/ticket.png` (2 min).

`marcas/fin/marcas.jpg` es la foto final del afiche y `marcas/fin/ticket.jpg` la del ticket: para cambiar solo textos no hace falta volver a dibujar.

**PDF para imprimir desde el celular (Canon PRINT):** no usar `pdf.js`. La app de Canon pinta de NEGRO el degradado transparente de abajo. Se arma con `arma_pan.py fin/marcas_bond.jpg plano_bond`, `saca.js plano_bond 2` y se guarda como PDF de una sola imagen opaca (600 ppp, PIL).
