# Ideas y proyectos guardados de Caja Fácil

Guardado el 23 dic 2026, a pedido de David (última actualización: 24 dic 2026). Nada de esto está publicado en la caja: cada idea vive en su rama.

| Idea | Rama | Cómo está | Qué falta |
|---|---|---|---|
| Tu tienda en 3D | `tienda3d` | Construida y probada con una tienda inventada | Fotos y ventas reales, revisión de Codex |
| Luis, el gerente | `gerente` | Construida y probada con una tienda inventada | Ventas reales, oír la voz, revisión de Codex |
| Yape que se cobra solo (Yapes por asignar) | `yape-solo` | La parte de la caja, probada con Yapes simulados | La app Android que lee el aviso de Yape; saber si el celular de la tienda es Android |
| Sorteo por las compras, con tickets de papel (sin ticketera) | `sorteo-listo` (la misma idea de `sorteo-papel`, ya puesta encima de la versión del 24 dic) | Construido y probado con datos de ejemplo | Desde cuánto de compra, cuántas canastas, día y hora, y qué tienda; una hoja de prueba en una impresora de verdad; revisión de Codex y el sí de David |

Las notas de cada una están en el `CLAUDE.md` de su rama. `tienda3d` y `gerente` se juntan a mano: tocan las mismas líneas del menú y las teclas.
`yape-solo` sale de una versión anterior a la publicada el 23 dic (PR #22): hay que ponerla al día primero.

Las demás ramas salen de versiones anteriores al 24 dic (PR #23): hay que ponerlas al día antes de publicarlas, y pasar sus `:has()` y `save()` a las reglas nuevas del `CLAUDE.md` («Rapidez para el 24 de diciembre»).

## Ya publicado
- «Toshiba pulida» y la caja más rápida: 24 dic 2026, PR #23. La versión anterior es el commit `320e11d`.

## Ideas conversadas, sin construir
- Cámara que reconoce la verdura al pesarla.
- Pedidos del cliente con un QR.
- Lista de compra del mercado con enlace propio (la lista ya está dentro de «Luis, el gerente»).
- Cámara antirrobo.

## Pruebas (esta rama)
Scripts de Playwright. Las rutas `/home/claude/...` son del espacio donde se hicieron: hay que cambiarlas.
`ncr/cj.js` abre la caja · `ger/tienda.js` arma la tienda inventada · `t3/` tienda en 3D · `ger/` gerente · `ncr/yp*.js` Yape · `ncr/cjm.js` y `pub/` hoja del día y cuadre · `sis/` y `qr/` cobros y pantallas · `rapidez/` velocidad y guardado (24 dic: `punta.js`, `tabs.js`, `jornada.js`, `azar.js`, `guardado.js`, `corte.js`, `vivo.js`, `csrun.sh`) · `sorteo/` sorteo con ticketera · `papel/` sorteo con tickets de papel (`t.js` pruebas, `hoja.js` las hojas A4 en PDF) · `papel/video/` video de demostración (`cap.js` toma las pantallas, `stage.html` el escenario, `rend.js` lo graba).

## Web de ventas nueva (rama `web-nueva`, sin publicar)
Carpeta `web/`: guiones que toman las pantallas con una bodega inventada (`cap2.js`, `cap3.js`, `num.js`), graban el video (`vid.js`), preparan las imágenes (`mkimg.py`, `og.js`) y revisan la página (`rev.js`, `dem.js`). Falta: que David diga «publícala» y una frase o foto de un cliente con su permiso.
