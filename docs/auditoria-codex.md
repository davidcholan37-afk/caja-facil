# Revisión de toda la caja: errores y lentitud

Pedido de David (13 dic 2026): que ChatGPT (Codex) busque errores y cosas que hagan lenta a Caja Fácil. Claude revisa y prueba cada cosa que se encuentre antes de cambiar el código.

## Dónde corre
- Caja de verdad: Minimarket Don Lucho, una NCR de 1024×768 con Windows, en el programa de escritorio (`desktop/`, Electron) o en Chrome. Es un equipo lento.
- Datos de esa caja: unos 6 600 productos, más de 30 000 ventas, 300 clientes y 40 proveedores, todo guardado en el navegador (IndexedDB + copia en localStorage) y copiado a Supabase (`src/67-cloud.js`).
- El código está en `src/*.js` (se une en `script.js`) y `src/style.css`. El contexto completo está en `CLAUDE.md`.

## Qué revisar
1. **Errores**: cosas que pueden fallar, dar un número mal o perder datos. Sobre todo lo que toca plata (total, vuelto, redondeo, medios de pago, caja, cierre del día, deudas), guardar en el equipo (`save`, `flush`, `saveCart`) y la nube (`cloudPush`, `remPull`, `remApply`).
2. **Lentitud**: lo que se hace en cada escaneo, en cada producto agregado y en cada cobro (`submitCode`, `codeFind`, `paintGrid`, `saleSort`, `paintCart`, `finalizeSale`, `openPay`), relojes que corren solos (`setInterval`/`setTimeout`: `topBar`, `vitTurn`, `remPull`, nube, licencia), recorridos de todas las ventas o todos los productos, y `localStorage`/IndexedDB en momentos de apuro.
3. **Memoria**: cosas que crecen sin límite mientras la caja está abierta todo el día (listas, mapas, `blob:` que no se sueltan, eventos que se suman).

## Lo que ya se optimizó (no hace falta repetirlo)
Ver «Rendimiento (equipos lentos)» en `CLAUDE.md`: ticket guardado aparte (`saveCart`), índices por `DBV`, `codeFind`, `saleSort`, `prodIdx`, `saleById`, `topIds`, formateadores de fecha creados una vez, el foco que se suelta antes de repintar, CSS limpio. Si algo de eso igual está mal, sí avísalo.

## Cómo responder
- En español simple.
- Una lista de lo más grave a lo menos grave. En cada cosa: archivo y función (o línea), qué pasa, cuándo pasa (pasos o datos para que se vea) y qué tan grave es (pierde datos / número mal / lento / detalle).
- Solo lo que estés seguro de que pasa con el código de ahora; si es una sospecha, dilo.
- No cambies el código: Claude revisa y arregla.

## Segunda vuelta: solo lentitud y memoria
La primera vuelta encontró 6 errores (archivar ventas, `remPull`/`remApply`, stock al cobrar, costo de devoluciones y redondeo de devoluciones); Claude los está revisando. Esta vuelta es solo para lo que hace lenta la caja en la NCR o lo que crece en memoria durante el día: cálculos que se repiten de más, recorridos de todas las ventas/productos en cada acción, relojes, guardados grandes, listas o `blob:` que no se sueltan, eventos que se suman al repintar.
