# Caja Fácil — instrucciones para agentes

Punto de venta para bodegas y minimarkets de Lima (HTML/CSS/JS sin frameworks, GitHub Pages, datos en el navegador y copia en Supabase). El contexto completo del proyecto está en `CLAUDE.md`: léelo antes de revisar.

## Code Review Rules

- Escribe los comentarios en español simple.
- El código se cambia en `src/`. `script.js` y `style.css` de la raíz se generan con `sh build.sh`: un cambio en esos dos archivos que no esté también en `src/` es un error (se pierde al volver a generar).
- Sin frameworks, npm ni librerías nuevas (nada de React, Tailwind ni librerías de íconos). `img.js`, `fotos.js` y `escaner.js` son datos: no se cambia lo que ya tienen (a `fotos.js` solo se le suman fotos que manda David, como las de víveres `_v_*`).
- Nunca claves secretas en el código (service_role de Supabase, claves de API de IA). La URL y la clave «publishable» de Supabase sí son públicas.
- Revisa con mucho cuidado todo lo que toca plata: total, vuelto, redondeo (`redTo`), IGV, medios de pago (`paysOf`), caja (`shiftSummary`, `expectedCash`), cierre del día (`zSummary`) y deudas de clientes y proveedores. Un error ahí hace que la caja de una tienda no cuadre.
- Hay cajas vendiendo de verdad: un cambio no debe borrar ni romper datos ya guardados (IndexedDB, localStorage y la tabla `registros` de la nube). Los datos viejos tienen que seguir funcionando.
- Cambios a distancia (`src/66-remoto.js`, tabla `cambios`): un formato nuevo que una versión vieja no entiende tiene que ir con la fecha de `REM_HASTA`, para que la caja vieja no lo marque como aplicado sin hacerlo.
- La caja se usa en pantallas de 1024×768 (NCR) y en celular: nada importante debe quedar fuera de la pantalla.
- Un rediseño solo cambia la apariencia; si un cambio de diseño cambia cómo funciona algo, márcalo.
