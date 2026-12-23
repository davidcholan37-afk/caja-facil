# Página para vender Caja Fácil (spec)

## Intención (interview-me, confirmada por David)
- **Qué es:** una página para que dueños de bodegas, minimarkets y fruterías conozcan Caja Fácil.
- **Para quién:** dueños de negocios pequeños en Lima, que llegan casi siempre desde el celular (WhatsApp, TikTok, Facebook).
- **Qué deben hacer:** dos caminos. Botón principal **«Pruébala gratis»**, que abre la caja y se activa con Google. Botón secundario **«Escríbeme por WhatsApp»** (904 623 137).
- **Prueba:** 15 días gratis. Al terminar, David decide si suspende desde «Mis clientes»; la app no cambia.
- **Precio:** S/ 150 al mes, visible en la página.
- **Fuera de alcance:** pagos en línea, formularios, blog, boletas o facturas SUNAT (la página debe decir con honestidad que aún no las emite), analítica.

## Dónde vive
- `web/index.html` → `https://davidcholan37-afk.github.io/caja-facil/web/`
- «Pruébala gratis» lleva a `../` (la caja).
- Archivos propios en `web/` (CSS, fuentes, imágenes). La caja (`index.html`, `src/`) no se toca.

## Lectura de diseño (taste-skill)
Landing de software para dueños de bodegas de Lima, con un lenguaje claro y de confianza de producto moderno, apoyado en capturas reales de la caja. HTML y CSS nativos con Geist, sin frameworks.
- Diales: DESIGN_VARIANCE 6 · MOTION_INTENSITY 4 · VISUAL_DENSITY 4 (negocio pequeño, primero la confianza).
- Colores: los mismos de la caja. Fondo #F4F5F7, tinta #0E1420, un solo acento azul #0A66FF. Modo oscuro según el sistema.
- Forma: radios 12 px en botones y 20 px en paneles, en toda la página.
- El elemento memorable: el **precio como un ticket impreso** (papel térmico, Geist Mono), porque el ticket es lo que la caja imprime todos los días. El resto queda tranquilo.

## Secciones (cada una con un formato distinto)
1. Barra: logo, Funciones, Precio, Preguntas, «Pruébala gratis».
2. Portada dividida: titular, una frase de hasta 20 palabras, dos botones; a la derecha, capturas reales de la PC y del celular.
3. Funciones en mosaico (bento) de 6 celdas con capturas reales: lector y cámara, venta por kilo, cobro con vuelto y Yape/Plin, fiado, proveedores, caja y cierre.
4. Franja «Sin internet también vende»: copia en la nube y ver tus tiendas desde el celular.
5. Cómo empiezas: 3 pasos reales en línea de tiempo.
6. Precio: el ticket.
7. Preguntas frecuentes (acordeón).
8. Cierre con los dos botones y pie con privacidad, términos, correo y WhatsApp.
- Botón flotante de WhatsApp (punto 18 de la lista de 20 del video).

## Lista del video «20 cosas antes de lanzar tu web»
Aviso legal y privacidad (enlazados), sin cookies de seguimiento, HTTPS (GitHub), título y descripción, datos estructurados (SoftwareApplication con precio), sitemap, favicon, texto alternativo en imágenes, imágenes comprimidas (WebP), carga rápida, contraste AA, bien en celular, página 404, WhatsApp visible, una sola llamada a la acción principal. Pendiente: ficha de Google, analítica y robots.txt (necesitan dominio propio o cuentas).

## Cómo se prueba
Playwright en 390 px y 1366 px, modo claro y oscuro: capturas revisadas, sin scroll horizontal, sin errores de consola, enlaces funcionando, cero rayas largas (—) en el texto (regla de taste-skill).

---

# Rediseño v2 (nivel Apple, identidad propia)

## Auditoría de la v1 (redesign-skill, taste-skill, frontend-design, emil-design-eng)
| Problema en la v1 | Por qué se ve genérico | Cambio en la v2 |
| --- | --- | --- |
| Portada dividida: texto a la izquierda, captura chica a la derecha y un celular encima | Es la plantilla de landing más común; el producto se ve pequeño | Titular centrado y corto, y la caja enorme saliendo de un escenario gris claro |
| Insignia «15 días gratis» y botón relleno + botón con borde repetidos 3 veces | Etiquetas decorativas y la pareja de botones de siempre | Un botón píldora principal y un enlace de texto «Escríbeme por WhatsApp ›» |
| Mosaico de 6 tarjetas con borde, una azul y una negra | Kit de tarjetas SaaS; el bloque negro rompe el tema claro | Capítulos: pesar (dividido), cobrar (imagen grande apilada), caja (dividido) y una rejilla tipográfica sin tarjetas |
| Franja «sin internet» de solo texto | Sección plana | Declaración grande con 3 datos y la caja en el celular |
| Pasos dentro de cajitas numeradas | Plantilla | Numerales grandes y finos en una sola línea |
| Preguntas en acordeón | Patrón genérico que esconde las respuestas | Lista lado a lado: título fijo a la izquierda, respuestas visibles |
| Burbuja verde flotante de WhatsApp | Segundo color de acento sobre todo | WhatsApp fijo en la barra superior (siempre visible) |
| Pesos 700 y titulares gruesos | Se ven pesados | Geist 600 con tracking negativo, cuerpo 17-19 px |
| Capturas de ventanas con esquinas del fondo borroso | Recortes sucios | Capturas con fondo transparente y en alta resolución (srcset) |

## Lectura de diseño
Página de producto de consumo para dueños de bodegas de Lima, con el refinamiento de una página de producto de Apple (titular centrado, producto enorme, mucho aire), identidad propia por el ticket impreso y el «S/». HTML y CSS nativos, Geist.
- Diales: DESIGN_VARIANCE 6 · MOTION_INTENSITY 5 · VISUAL_DENSITY 3.
- Color: blanco #FFFFFF y escenarios #F4F5F7, tinta #111418, gris #5B6270, acento único #0A66FF (el de la caja). Oscuro automático.
- Forma: botones en píldora, escenarios de imagen 28 px, capturas 14 px. Nada más.
- Movimiento (Emil): entrada única de la portada; las imágenes se descubren con clip-path una sola vez al aparecer; el ticket sale de la ranura. Todo con ease-out fuerte, solo transform/opacity/clip-path, y nada si el sistema pide menos movimiento.

# v3 (más Apple, menos IA)
- Sin paneles grises alrededor de las imágenes: franjas a todo lo ancho (blanco, gris #F5F5F7 y un único momento oscuro en «Se va el internet»).
- Frases de Apple: la idea en negrita y la explicación en gris en el mismo párrafo.
- Letra del sistema de Apple (SF Pro) en iPhone y Mac; Geist en Windows y Android.
- Precio en la portada («Desde S/ 150 al mes.»), como Apple muestra «Desde…».
- La plantilla de Figma del usuario era genérica (fotos de comida y textos de relleno); no se usó como base.

# v4: «Un día en la bodega» (aprobado por David)

## Auditoría de la v3 (redesign-skill + taste-skill)
| En la v3 | Problema | En la v4 |
| --- | --- | --- |
| Funciones sueltas (kilo, vuelto, caja) | Muestra piezas, no cuenta cómo ayuda en el día | Historia con hora: 7:00 abres, 10:00 vendes, 13:00 cobras con Yape, 21:00 cierras y la caja cuadra |
| Portada clara | Correcta pero sin impacto | Portada oscura y cinematográfica: la caja iluminada sobre negro, se acerca al bajar |
| Dos bloques oscuros posibles | Rompería el tema | Un solo cambio deliberado: portada oscura → resto claro; «Se va el internet» pasa a claro |
| Sin dónde funciona | El cliente no sabe si sirve en su equipo | Sección PC + celular + app instalada, con capturas reales |

## Lectura de diseño (taste-skill 0.B)
Página de producto para dueños de bodegas de Lima, con lenguaje de lanzamiento de Apple (portada cinematográfica, narrativa con pantalla fija, mucho aire), identidad propia por el ticket impreso y el «S/». HTML y CSS nativos (sin React, GSAP ni Tailwind: el proyecto lo prohíbe), Geist / SF Pro.
- Diales: DESIGN_VARIANCE 6 · MOTION_INTENSITY 6 · VISUAL_DENSITY 3.
- Movimiento (emil-design-eng): scroll-driven CSS (`animation-timeline: view()`) con respaldo estático; cambios de pantalla de la historia con IntersectionObserver (sin escuchar el scroll); fundido + blur suave; nada con teclado ni con «reducir movimiento».
- Solo se edita `web/`. El POS (`src/`, `index.html`, `script.js`, `style.css`, `sw.js`) no se toca.

## Rediseño claro con fondo 3D (octubre 2026)
- Toda la página en tema claro (`data-theme="light"` en `<html>`); portada con título, botones y pantalla 3D con el video propio de la caja (`web/video/`).
- «Tu caja, paso a paso» (`#funciones`): 7 pasos reales (abrir caja, vender, cobrar, cerrar caja, productos, fiado y proveedores, sin internet). Esta sección es la única oscura. Detrás, un `<canvas class="story-bg">` fijo dibuja una esfera 3D de luz con puntos LED y un anillo; los puntos se encienden con un dibujo distinto en cada paso y hay un destello al cambiar. Sin librerías, sin escuchar el scroll: `requestAnimationFrame` solo mientras la sección se ve. Con «menos movimiento» se dibuja una vez, quieta.
- Pendiente de confirmar: capturas reales con datos de fiado, proveedores y reportes (las pantallas de ejemplo salen vacías).

## v5: portada cinematográfica en 3D + paso de voz (octubre 2026)
- Portada: al bajar, la cámara gira alrededor de la caja y 4 pantallas reales (cobrar con Yape, voz, cierre de caja, productos) salen hacia el cliente. Solo CSS (`view-timeline` + `animation-timeline`, transform/opacity), sin librerías ni escuchar el scroll.
- Solo en PC (≥ 900 px), con `@supports (animation-timeline:view())` y sin «reducir movimiento». En celular, navegadores sin soporte o equipos lentos (`lite3d`: ≤ 2 núcleos, ≤ 2 GB o ahorro de datos) queda la portada anterior.
- Historia «Tu caja, paso a paso»: nuevo paso «Voz» (captura real de «Entendí») después de «Vender»; aclara que la voz es un extra que activa el proveedor.
- Imágenes nuevas: `dia_voz-light-*`, y recortes `dia_voz-card`, `dia_yape-card`, `dia_arqueo-card` para las pantallas flotantes.

## v6: voz destacada y arreglo de imágenes apiladas (octubre 2026)
- Causa de «las imágenes salen abajo»: el navegador tenía el `web.css` viejo en caché con el HTML nuevo, y las pantallas flotantes quedaban en el flujo de la página. Arreglo: `?v=` en `web.css` y `web.js` (subirlo en cada cambio) y `hidden` en `.orbit`, que solo el CSS nuevo muestra.
- Nueva sección `#voz` «Háblale a tu caja» (después de la portada): micrófono con ondas, frases que sí entiende la caja y la tarjeta real «Entendí». Dice que es un extra que activa el proveedor.
- La tarjeta de voz es la estrella de la escena 3D (más grande, con burbuja de voz y etiqueta «Nuevo»).
- Imágenes con la caja actual: `pc_escaner-*` (botones Efectivo/Yape/Plin de colores), `dia_yape-*` y `dia_yape-card-720`. Video de la portada regrabado con la voz: «anota dos atunes y un aceite y tres pan francés y cobra con Yape».

---

# v3 «La página es la caja» (23 dic 2026, descartada el mismo día)

- **Por qué:** 16 pantallas de celular, capturas de octubre, fiado y proveedores repetidos, «Yape y Plin» (la caja ya no cobra con Plin), soporte «solo para mirar» (ya puede ayudar a cambiar cosas) y nada de lo nuevo.
- **Lectura:** página de venta para dueños de bodega de Lima que llegan del celular; confianza primero; el lenguaje es el de la propia caja. Diales: variedad 6, movimiento 3, densidad 4.
- **Lo memorable:** la caja de verdad vendiendo en la portada y una cajita que funciona («Haz una venta aquí mismo»).
- **Movimiento:** solo el video, las teclas que se hunden y el ticket del precio que se imprime una vez. Con «reducir movimiento» el video queda en foto con controles.
- **No se dice:** testimonios, número de clientes ni ahorros que no se han medido. Cuando un cliente dé permiso, va una frase suya con foto debajo de la portada.
- **Se prueba con** `web/rev.js` (8 tamaños: contraste, cortes, dedo, enlaces, peso), `web/dem.js` (la venta de prueba) de la rama `pruebas-guardadas`.

# v4 «Empresa grande» (23 dic 2026, reemplaza a la v3)
David: «hazlo más profesional, investiga cómo se ven las webs de empresas importantes de Estados Unidos y cópiate».

- **Qué se miró:** Square, Shopify POS, Toast y Stripe. Se copió la estructura y la sobriedad; nada de sus marcas, textos ni fotos.
- **Qué hacía poco profesional a la v3:** teclas con relieve por toda la página, letra angosta gritando, una celda roja gigante, la venta de prueba en segundo lugar y el precio como broma de ticket.
- **Decisiones:** menú por función y por tipo de negocio (Square) · pantalla de la caja encima de una foto de tienda (Square) · 4 datos en vez de logos de clientes, porque todavía no hay permiso de ninguno · tarjetas por tipo de tienda (Shopify) · las 8 partes en pestañas con su pantalla (Toast) · líneas finas y un solo azul (Stripe) · pie de 4 columnas.
- **Pruebas:** guiones `rev.js` (8 tamaños), `dem.js` (venta de prueba) y `men.js` (menú, pestañas, enlaces, teclado) en la rama `pruebas-guardadas`, carpeta `web/`.

## 3D y video tutorial (23 dic 2026)
David: «pon más cosas 3D y un video 3D tutorial de cómo se usa el sistema».
- El 3D muestra cosas de la tienda (caja, lector, balanza, impresora, cajón, celulares), no adornos: portada que se gira, equipos con cámara que viaja, celulares y el video.
- El video es vertical (4:5) porque casi todos entran desde el celular y así también sirve para mandarlo por WhatsApp. Siete pasos: abrir, pasar productos, por kilo, efectivo, Yape, fiado y cierre. No tiene voz: las frases van escritas.
