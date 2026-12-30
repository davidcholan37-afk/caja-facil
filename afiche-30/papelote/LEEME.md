# Letrero para el papelote: «¡YA EMPEZÓ EL GRAN SORTEO!» (30 dic 2026)

Para pegarlo afuera cuando empieza el sorteo. 2 × 4 hojas A4 echadas = 56,6 × 78,4 cm (entra en un papelote de 61 × 86). Las uniones caen siempre entre dos letras, así no importa si quedan un poco chuecas. Estilo de las marquesinas de Estados Unidos: marco con focos, rayos y papel picado.

1. `python3 fiesta.py A 1.35 28 A.png` (6 min), `B .704 50 B.png` (5 min; la canasta con los productos, usa `n4`) y `C 1.35 34 C.png` (1 min).
2. `python3 d.py && node d.js` (hoja del logo), `bond.py` a A, B y C.
3. `python3 junta.py Ab.png Bb.png Cb.png D.png 2 Tb.png` (junta y pone el marco) y `python3 parte.py Tb.png papelote.pdf` (8 hojas). `python3 parte.py mapa T.png mapa.jpg` = cómo se pega.

## Frase final: «¡HOY GRAN SORTEO!» (30 dic, 1:30 p. m.)

David: «no pongas ya empezó el sorteo, pon otra frase como gran sorteo… y mejóralo más». `python3 hoy.py 1.35 27 H.png` (7 min) dibuja las tres filas rojas y deja en `focos.json` dónde van los focos de SORTEO; `junta.py … focos` los prende. Las hojas 2, 7 y 8 no cambiaron.
