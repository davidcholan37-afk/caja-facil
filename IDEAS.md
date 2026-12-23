# Ideas y proyectos guardados de Caja Fácil

Guardado el 23 dic 2026, a pedido de David. Nada de esto está publicado en la caja: cada idea vive en su rama.

| Idea | Rama | Cómo está | Qué falta |
|---|---|---|---|
| Tu tienda en 3D | `tienda3d` | Construida y probada con una tienda inventada | Fotos y ventas reales, revisión de Codex |
| Luis, el gerente | `gerente` | Construida y probada con una tienda inventada | Ventas reales, oír la voz, revisión de Codex |
| Yape que se cobra solo (Yapes por asignar) | `yape-solo` | La parte de la caja, probada con Yapes simulados | La app Android que lee el aviso de Yape; saber si el celular de la tienda es Android |

Las notas de cada una están en el `CLAUDE.md` de su rama. `tienda3d` y `gerente` se juntan a mano: tocan las mismas líneas del menú y las teclas.
`yape-solo` sale de una versión anterior a la publicada el 23 dic (PR #22): hay que ponerla al día primero.

## Ideas conversadas, sin construir
- Cámara que reconoce la verdura al pesarla.
- Pedidos del cliente con un QR.
- Lista de compra del mercado con enlace propio (la lista ya está dentro de «Luis, el gerente»).
- Cámara antirrobo.

## Pruebas (esta rama)
Scripts de Playwright. Las rutas `/home/claude/...` son del espacio donde se hicieron: hay que cambiarlas.
`ncr/cj.js` abre la caja · `ger/tienda.js` arma la tienda inventada · `t3/` tienda en 3D · `ger/` gerente · `ncr/yp*.js` Yape · `ncr/cjm.js` y `pub/` hoja del día y cuadre · `sis/` y `qr/` cobros y pantallas.

## Web de ventas nueva (rama `web-nueva`, sin publicar)
Carpeta `web/`: guiones que toman las pantallas con una bodega inventada (`cap2.js`, `cap3.js`, `num.js`), graban el video (`vid.js`), preparan las imágenes (`mkimg.py`, `og.js`) y revisan la página (`rev.js`, `dem.js`). Falta: que David diga «publícala» y una frase o foto de un cliente con su permiso.
