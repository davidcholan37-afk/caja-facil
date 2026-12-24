# Video «Así se entrega el ticket del sorteo» (24 dic 2026)
Vertical 1080 × 1920, 47 s, 30 cuadros por segundo. Arriba la caja de verdad, abajo la tienda en 3D.
1. `node cap.js` saca las pantallas de la caja (rama `sorteo-listo`) y los tickets firmados a `s/`. Copia `src/fonts/` a `fonts/`.
2. `guion.js`: tiempos (`TI`), sonidos (`SON`), movimientos (`mundo0`) y títulos (`cuadro`). `mundo()` promedia 0.17 s antes y después para que nadie se mueva de golpe.
3. `node comp.js 5,12,20` revisa cuadros sueltos; `node brinco.js` busca brincos sin dibujar.
4. `node filma.js inicio fin parte.mp4 1 8 30` por partes (dos a la vez), se unen con `concat -c copy`; `python3 sonido.py` hace el sonido.
Al cortar un archivo con `-c copy`, el corte tiene que caer en un cuadro clave (si no, repite cuadros).
