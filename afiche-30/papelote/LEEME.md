# Letrero para el papelote: «¡YA EMPEZÓ EL GRAN SORTEO!» (30 dic 2026)

Para pegarlo afuera cuando empieza el sorteo. 2 × 4 hojas A4 echadas = 56,6 × 78,4 cm (entra en un papelote de 61 × 86). Las uniones caen siempre entre dos letras, así no importa si quedan un poco chuecas. Estilo de las marquesinas de Estados Unidos: marco con focos, rayos y papel picado.

1. `python3 fiesta.py A 1.35 28 A.png` (6 min), `B .704 50 B.png` (5 min; la canasta con los productos, usa `n4`) y `C 1.35 34 C.png` (1 min).
2. `python3 d.py && node d.js` (hoja del logo), `bond.py` a A, B y C.
3. `python3 junta.py Ab.png Bb.png Cb.png D.png 2 Tb.png` (junta y pone el marco) y `python3 parte.py Tb.png papelote.pdf` (8 hojas). `python3 parte.py mapa T.png mapa.jpg` = cómo se pega.

## Frase final: «¡HOY GRAN SORTEO!» (30 dic, 1:30 p. m.)

David: «no pongas ya empezó el sorteo, pon otra frase como gran sorteo… y mejóralo más». `python3 hoy.py 1.35 27 H.png` (7 min) dibuja las tres filas rojas y deja en `focos.json` dónde van los focos de SORTEO; `junta.py … focos` los prende. Las hojas 2, 7 y 8 no cambiaron.

## Versión que se quedó: como afiche de supermercado de EE. UU. (30 dic, 2:40 p. m.)

David: «hazlo ver más como de los supermercados de USA» (los focos se veían a casino). Pared roja lisa, «GRAN SORTEO», la canasta el doble de grande y un cartel de precio con «HOY · ¡Ven con tu ticket!», logo y letra chica en el pie. `node cartel.js` (cartel), `python3 super.py abajo 1.1 22 Sab.png` y `arriba 1.35 22 Sar.png` (10 min), `bond.py`, `python3 pie.py && node pie.js`, `python3 junta2.py Sarb.png Sabb.png 2 Sb.png` y `parte.py`.

## La última: más llamativa (30 dic, 3:07 p. m.)

`super2.py` = la de supermercado con rayos en la pared, placa azul detrás de las letras y estallido «¡GANA!» (`abajo 1.05 19 Gab.png`, `arriba 1.2 19 Gar.png`, 9 min) y `junta2.py … marco` pone el marco amarillo.

## Letras nuevas (30 dic, 4:23 p. m.) — la última

David: «mejora las letras de gran sorteo». `fondo2.py` saca la pared con rayos sin letras (`Fon.png`; `Fon2.png` = igualada a la de abajo) y `letras4.py 2 T.png lilita Fon2.png` dibuja «GRAN SORTEO» con la letra Lilita One (OFL): borde redondeado, contorno azul relleno, filo blanco y bloque 3D. Solo cambian las hojas 1 a 4 (`parte.py … 4`); las 5 a 8 son iguales.

## Letras realistas (30 dic, 4:35 p. m.) — la que se usó

David: «que se vea más realista». `real.py 1.2 14 R.png` hace las letras infladas en 3D con la luz de la canasta; `fin3.py` limpia el grano, `brillo3.py` pone el reflejo y `une3.py` calza con las hojas 5 a 8. Para su cartulina de 50 × 65: `ESCALA=.8 python3 parte.py Gb3.png salida.pdf`.
