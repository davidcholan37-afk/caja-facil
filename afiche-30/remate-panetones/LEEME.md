# Remate de panetones (30 dic 2026)

Dos letreros para cartulina de 50 × 65 cm (8 hojas A4 cada uno) y la versión de 2 hojas A4. Como los carteles de liquidación de los súper de Estados Unidos: amarillo con el precio en rojo, «Antes» tachado y «Ahorra».

1. `remate3d.py titulos|precios|hoy escala muestras salida.png`: letras y números inflados en 3D (usa `real.py` de `../papelote`).
2. `fin3b.py`: quita el granito del brillo (`IDS=` material de la cara y del canto; `AN`/`AL` medidas del recorte).
3. `fotos.py`: recorta las fotos de los productos, las pone sobre blanco y les hace la sombra (las fotos chicas se agrandan antes con `nitida.py` y `fiel.py`).
4. `cartel.py titulos.png precios.png hoy.png`: arma `A.html` y `B.html`. Cada producto va en una hoja, así ninguna unión corta un precio y lo que se acabe se tapa. Los precios se escriben en `X`.
5. `saca.js 2 fA.png fB.png`, luego `bond.py` (tono para papel bond) y `hojas.py` (PDF).

Las fotos de los panetones no están en el repo.
