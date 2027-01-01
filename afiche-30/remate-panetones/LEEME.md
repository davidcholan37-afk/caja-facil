# Remate de panetones (30 dic 2026)

Dos letreros para cartulina de 50 × 65 cm (8 hojas A4 cada uno) y la versión de 2 hojas A4. Como los carteles de liquidación de los súper de Estados Unidos: amarillo con el precio en rojo, «Antes» tachado y «Ahorra».

1. `remate3d.py titulos|precios|hoy escala muestras salida.png`: letras y números inflados en 3D (usa `real.py` de `../papelote`).
2. `fin3b.py`: quita el granito del brillo (`IDS=` material de la cara y del canto; `AN`/`AL` medidas del recorte).
3. `fotos.py`: recorta las fotos de los productos, las pone sobre blanco y les hace la sombra (las fotos chicas se agrandan antes con `nitida.py` y `fiel.py`).
4. `cartel.py titulos.png precios.png hoy.png`: arma `A.html` y `B.html`. Cada producto va en una hoja, así ninguna unión corta un precio y lo que se acabe se tapa. Los precios se escriben en `X`.
5. `saca.js 2 fA.png fB.png`, luego `bond.py` (tono para papel bond) y `hojas.py` (PDF).

Las fotos de los panetones no están en el repo.

## Versión grande (la que se usó)

David: «ocupa todo el espacio, ya no pongas el logo, que los precios se vean». Dos panetones por fila con **un solo precio gigante al medio** (los que cuestan igual van juntos) y uno solo en la última. Sin logo ni recuadro de «Ahorra».

- `remate3d2.py titulos,14,18,20,22,25 1.2 14 g_`, luego `fin3b.py` (precios: `AN=1012 AL=960 IDS=3,4`; títulos: `AN=2480 AL=1352 IDS=4,3,2`) → `s_*.png`.
- `fotos2.py`: las fotos chicas pasan antes por `nitida.py` y `fiel.py`; se nota mucho al imprimir.
- `todo2.sh`: cartulina llena (49.6 × 64.5 cm, 8 hojas; la unión del medio cae entre las dos cifras) y hoja A4 llena (20 × 28.5 cm).
- `cajabf.py`: la foto de la caja Blanca Flor era de 225 px. La forma sale de ella (agrandada con la red) y el logo, la tajada, los adornos y los octógonos se pasan de la foto grande de la bolsa, que tiene el mismo arte.
- Última fila de la cartulina 2: dos productos, cada uno con su precio (`22n`, `20n` = números angostos, tarjeta de 690 px).

## Versión ordenada (la última)

David: «solo pon las letras de remate nomás, para que ahorres espacio, y los ordenes más bien». Arriba solo «¡REMATE!» (9 cm de alto) y cada panetón en su recuadro con su precio, del más barato al más caro. Cada recuadro es una hoja; la caja D'Onofrio (la única a S/ 25) ocupa la última fila entera.

- `remate3d3.py titulos,14n,18n,20n,22n 1.2 14 h_`, `fin3b.py` (precios `AN=690 AL=960 IDS=3,4`, título `AN=2480 AL=460 IDS=3,2`) → `t_*.png`; el 25 es `s_25.png` de la versión grande.
- `fotos3.py`, `todo3.sh` (usa `cartel3.py` y `hojas3.py`).

## Sin nombres (la última de verdad)

David: «que el panetón ocupe todo el recuadro, que no haya nombre porque es obvio». El panetón va recortado (`fotos4.py`, con transparencia y sombra), llena el blanco y se monta un poco en el amarillo; el precio va encima, recortado de la pared con el número de material del dibujo (`suelto` en `cartel4.py`), y el «S/» abajo, sobre la esquina del panetón. «Antes» arriba, en el amarillo.

- `remate3d4.py 14b,18b,20b,22b,25b 1.2 14 z_`, `fin3b.py` (`AN=760 AL=896 IDS=3,4`; el 25 con `AN=980`) → `u_*.png`; el título es el mismo `t_titulos.png`. Luego `todo4.sh`.

## Para pegar sin cortar (30 dic 2026, 23:16)
David: «dame las partes y a veces sobra un espacio en blanco, no quiero que sobre nada y tampoco quiero cortar las hojas».
- `remate3d5.py`: el letrero «¡REMATE!» de 2480 × 877 (REM | ATE! a cada lado de la unión). Se termina con `fin3b.py` (`AN=2480 AL=877 IDS=3,2`).
- `cartel5.py cartulina`: el afiche de 2480 × 3508 con 4 filas iguales de 877; ninguna tarjeta cruza una unión (solo el 2 | 5 de la caja de 25).
- `saca2.js 2 fA.png fB.png`, `n7/bond.py` (color para papel bond) y `hojas5.py`: `foto` = cómo van pegadas; `pdf` = 8 hojas A4 paradas (cada afiche 42 × 59 cm, para la cartulina de 50 × 65) y 16 echadas (59 × 84 cm, para la pared). Cada página va llena hasta la orilla.
- La Canon G3010 deja un filo blanco de 3 a 5 mm por lado en papel bond: es de la impresora.

## Que llene la cartulina (31 dic 2026, 00:32)
David: «¿Pero ocupa toda la cartulina?». La de 8 hojas (42 × 59 cm) dejaba un marco de 3 a 4 cm en la cartulina de 50 × 65.
- Cartulina ECHADA (65 × 50) con 6 hojas A4 paradas, 3 × 2 = 63 × 59,4 cm. Lo que sobra abajo (9,4 cm) va en rojo y se dobla hacia atrás. Queda 1 cm libre a cada costado. Cada panetón va en su propia hoja; ninguna letra, precio ni panetón cruza una unión (la caja de 25: el panetón en una hoja y el precio en la otra).
- `remate3d6.py`: título ancho con la letra Chango (¡RE | MA | TE!), 2480 × 423 a escala 1.8 (`fin3b.py` con `AN=2480 AL=423 IDS=3,2`, sigma 1.75) → `w_titulos.png`.
- `cartel6.py` → `saca3.js 2 fA.png fB.png` → `n7/bond.py` → `hojas6.py pdf` y `hojas6.py foto`.

## Hojas sueltas (31 dic 2026, 16:19)
Un panetón por hoja A4 echada, solo con su precio y sin título: Doña Gumi bolsa, Todinno bolsa y Blanca Flor caja. Precios dibujados otra vez a escala 2.0 (`remate3d4.py 14b 2.0 12 y_` y `fin3b.py` con `AN=760 AL=896 IDS=3,4`, sigma 2) para 300 puntos por pulgada. `solos.py k_ 2.0` → `solos.js 2.829` → `n7/bond.py` → `solos_pdf.py`. Los octógonos de cada panetón quedan a la vista.

## Video para la tele (31 dic 2026, 19:29)
David: «¿puedes conectarte a mi tele y poner panetón remate?». No se puede; se le hizo un video de 1920 × 1080 para ponerlo desde el iPhone (AirPlay) o con un USB. `tele/tv.py` arma la página (portada + un panetón por pantalla, del más barato al más caro; todo al 94,8 % por las teles que recortan la orilla), `tele/cuadros.js` saca los cuadros con `pon(escena, segundos, salida)` y ffmpeg los une con una lista de duraciones (51 s por vuelta; el archivo lleva 6 vueltas pegadas sin volver a comprimir, 5 min 8 s, 31 MB). Las letras y los precios recortados (`tv_rem.png`, `tv_<precio>.png`) salen de `w_titulos.png` y `c<precio>b.png`.
