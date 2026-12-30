# Letrero «¡PIDE TU TICKET!» (29 dic 2026)

Para el costado de la caja: algunos clientes no piden su ticket o el cajero se olvida. Misma escena del afiche, con un ticket de muestra (N.º 0000) gigante adelante.

1. Ticket: `N=0 DS=3 node una31.js` (en `foto/`) y recortar 2862 × 999 → `ticket.png`.
2. Escena: `KB=.80 DY=8 DZ=-7 DX=6 WT=38 GZ=-3 LW=106 python3 pide.py 1 52 final.png` (8 min; prueba: `.22 24 p.png`). Va al lado de `n3` y `n4`. Aquí están dibujadas las letras P, I, D y K.
3. `python3 bond.py final.png final_bond.png` (aclarada para papel bond), `python3 arma.py final.png letrero`, `node saca.js letrero 1`. El PDF para la Canon es una sola imagen opaca (PIL).
