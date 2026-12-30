# Letrero grande «SOLO PARA CLIENTES» (30 dic 2026)

Tres hojas A4 echadas que se pegan una debajo de otra (30 × 63 cm, sin cortar nada: el borde blanco queda como raya entre tableros) y una versión de 1 hoja.

1. `python3 solo.py 1 1 46 f1.png` y `python3 solo.py 3 1 40 f3.png` (4 min; letras L, X, V, H, B dibujadas aquí; usa `pide.py`).
2. `python3 bond.py f1.png b1.png`, lo mismo con f3 (papel bond).
3. `python3 arma6.py b1.png b3.png _b "4:30"` (el último dato es la hora tope) y `node saca6.js _b 1.25 h1 h2 h3 u`; los PDF son una imagen opaca por hoja (PIL).
