/* ===================== 71 · LUIS: asistente de ayuda (IA + órdenes + sin internet) ===================== */
// Luis tiene tres modos, siempre en el mismo chat:
//  1) Órdenes escritas («anota 2 leche», «cuánto vendí hoy»): las entiende el mismo intérprete local de la voz y,
//     antes de tocar nada, muestra la tarjeta «Entendí» con Aceptar. Necesita el extra de voz (vozOk).
//  2) Preguntas: las contesta la IA (función `ayuda`), que ahora sabe en qué pantalla estás y puede mandar botones «Ir a…».
//  3) Sin internet: contesta con pasos guardados en la app (HELP_KB). Todo es local y no manda nada.
let helpMessages = [], helpBusy = false, helpLastErr = "", helpCards = {}, helpCardN = 0, helpTick = 0;
const hn = (s) => String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim();

/* ---------- a dónde puede llevarte (solo navegar; nunca cambia datos) ---------- */
// clave → [pestaña, subpestaña, nombre]
const HELP_DEST = {
  venta: ["venta", "", "Vender"],
  ventas: ["ventas", "ventas", "Ventas"], "ventas.prev": ["ventas", "prev", "Preventas"], "ventas.desp": ["ventas", "desp", "Por despachar"], "ventas.dev": ["ventas", "dev", "Devoluciones"],
  prod: ["prod", "lista", "Productos"], "prod.low": ["prod", "low", "Por reponer"], "prod.exp": ["prod", "exp", "Por vencer"], "prod.idle": ["prod", "idle", "Sin mover"], "prod.kx": ["prod", "kx", "Movimientos"],
  cli: ["cli", "", "Clientes"], caja: ["caja", "", "Caja"], prov: ["prov", "", "Proveedores"], pers: ["pers", "", "Personal"], rep: ["rep", "", "Reportes"],
  aj: ["aj", "negocio", "Ajustes"], "aj.negocio": ["aj", "negocio", "Ajustes › Negocio"], "aj.comp": ["aj", "comp", "Comprobantes"], "aj.cobros": ["aj", "cobros", "Cobros y puntos"],
  "aj.venta": ["aj", "venta", "Pantalla de venta"], "aj.balanza": ["aj", "balanza", "Balanza"], "aj.usuarios": ["aj", "usuarios", "Usuarios y permisos"], "aj.tiendas": ["aj", "tiendas", "Tiendas"],
  "aj.nube": ["aj", "nube", "Nube"], "aj.datos": ["aj", "datos", "Datos y respaldo"], "aj.bitacora": ["aj", "bitacora", "Bitácora"]
};
const HELP_NAV = [["sin mover", "prod.idle"], ["por vencer", "prod.exp"], ["vencimiento", "prod.exp"], ["vencer", "prod.exp"], ["por reponer", "prod.low"], ["reponer", "prod.low"], ["stock bajo", "prod.low"],
  ["kardex", "prod.kx"], ["movimientos", "prod.kx"], ["preventas", "ventas.prev"], ["devoluciones", "ventas.dev"], ["despachar", "ventas.desp"], ["historial", "ventas"],
  ["productos", "prod"], ["inventario", "prod"], ["clientes", "cli"], ["fiados", "cli"], ["proveedores", "prov"], ["reportes", "rep"], ["ganancia", "rep"],
  ["ajustes", "aj"], ["configuracion", "aj"], ["nube", "aj.nube"], ["respaldo", "aj.datos"], ["copia de seguridad", "aj.datos"], ["usuarios", "aj.usuarios"],
  ["balanza", "aj.balanza"], ["cobros", "aj.cobros"], ["tiendas", "aj.tiendas"], ["bitacora", "aj.bitacora"], ["ventas", "ventas"], ["vender", "venta"], ["venta", "venta"], ["arqueo", "caja"], ["caja", "caja"]
].sort((a, b) => b[0].length - a[0].length);
function helpGo(k) {
  const d = HELP_DEST[k]; if (!d) return;
  if (!tabOk(d[0])) return toast("No tienes permiso para entrar ahí");
  if (modalOpen()) closeModal();
  if (d[0] === "prod") ui.ptab = d[1]; else if (d[0] === "ventas") ui.vtab = d[1];
  else if (d[0] === "aj") { ui.atab = d[1]; if (!ATABS_BASIC.includes(d[1])) ui.amore = true; }
  go(d[0]);
  if (window.matchMedia && matchMedia("(max-width:640px)").matches) helpClose();
  toast("Aquí está: " + d[2]); helpStatus();
}
const helpDest = (k) => { const d = HELP_DEST[k]; return d && tabOk(d[0]) ? d : null; };

/* ---------- pantalla actual y sugerencias ---------- */
function helpScreen() {
  const t = (TABS.find((x) => x[0] === ui.tab) || [])[1] || "Caja Fácil", sub = [];
  if (ui.tab === "prod") { const d = Object.values(HELP_DEST).find((x) => x[0] === "prod" && x[1] === ui.ptab); if (d && ui.ptab !== "lista") sub.push(d[2]); }
  if (ui.tab === "ventas") { const d = Object.values(HELP_DEST).find((x) => x[0] === "ventas" && x[1] === ui.vtab); if (d && ui.vtab !== "ventas") sub.push(d[2]); }
  if (ui.tab === "aj") { const x = ATABS.find((y) => y[0] === ui.atab); if (x) sub.push(x[1]); }
  return [t].concat(sub).join(" › ");
}
const HELP_CHIPS = {
  venta: { q: ["¿Cómo cobro con Yape?", "¿Cómo dejo una venta en espera?", "¿Cómo uso la balanza?"], c: ["cuánto vendí hoy", "qué se vende más"] },
  ventas: { q: ["¿Cómo anulo una venta?", "¿Cómo mando el ticket por WhatsApp?"], c: ["anula la última venta", "cuánto vendí hoy"] },
  prod: { q: ["¿Cómo creo un producto?", "¿Cómo pongo precio por mayor?", "¿Cómo registro vencimientos?"], c: ["qué hay que comprar", "qué vence pronto"] },
  cli: { q: ["¿Cómo fío a un cliente?", "¿Cómo le recuerdo su deuda?"], c: ["nuevo cliente Rosa celular 987654321"] },
  caja: { q: ["¿Cómo cierro mi caja?", "¿Cómo anoto un gasto?"], c: ["anota un gasto de 20 en bolsas", "cierra la caja", "cuánto vendí hoy"] },
  pers: { q: ["¿Cómo le pago el sueldo a un trabajador?", "¿Cómo doy un adelanto?"], c: [] },
  prov: { q: ["¿Cómo pago a un proveedor?", "¿Cómo anoto lo que me fiaron?"], c: ["crea el proveedor Gloria celular 987654321", "qué hay que comprar"] },
  rep: { q: ["¿Cómo veo mi ganancia?"], c: ["cuánto vendí hoy", "cuánto vendí esta semana"] },
  aj: { q: ["¿Cómo hago una copia de seguridad?", "¿Cómo creo un cajero con PIN?", "¿Cómo instalo la app?"], c: [] }
};
function helpChips() {
  const box = $("#helpChips"); if (!box) return;
  const s = HELP_CHIPS[ui.tab] || HELP_CHIPS.venta, list = ((ui.tab === "venta" || ui.tab === "aj") && can("ajustes") ? [{ t: "¿Qué oferta hago?", c: 1 }, { t: "Haz una oferta para la vitrina", c: 1 }] : []).concat(vozOk() ? s.c.map((t) => ({ t, c: 1 })) : []).concat(s.q.map((t) => ({ t })));
  const key = ui.tab + "|" + (vozOk() ? 1 : 0); if (box.dataset.k === key) return; box.dataset.k = key;
  box.innerHTML = list.slice(0, 5).map((x, i) => `<button type="button" class="hl-chip${x.c ? " cmd" : ""}" data-a="ayudaChip" data-q="${esc(x.t)}" style="--i:${i}">${x.c ? '<b aria-hidden="true">›_</b>' : ""}${esc(x.t)}</button>`).join("");
}
function helpStatus() {
  const online = cloudOn() && navigator.onLine !== false, ord = vozOk(), w = $("#helpWhere"), s = $("#helpStatus"), p = $("#helpChat");
  if (s) { s.classList.toggle("off", !online); s.lastChild.textContent = online ? (ord ? "En línea · listo para órdenes" : "En línea") : (ord ? "Sin internet · órdenes y pasos guardados" : "Sin internet · pasos guardados"); }
  if (w) { const t = helpScreen(); if (w.dataset.t !== t) { w.dataset.t = t; w.innerHTML = `<i aria-hidden="true"></i>Estás en <b>${esc(t)}</b>`; } }
  if (p && !p.hidden) helpChips();
}

/* ---------- sin internet: pasos guardados ---------- */
// k = pedazos de palabra (sin tildes) que delatan el tema; gana el que más coincide.
const HELP_KB = [
  { k: ["cobr", "yape", "plin", "vuelto", "tarjeta", "efectivo"], t: "Cobrar una venta", go: "venta", s: ["En Vender, agrega los productos al ticket.", "Toca Efectivo o Yape (atajos: F9 o F2 efectivo, F10 o F8 Yape; dentro del cobro, T tarjeta y C crédito; ← → cambian de medio).", "Si es efectivo, escribe con cuánto paga y verás el vuelto.", "Confirma y la venta queda guardada."] },
  { k: ["buscar", "escane", "codigo de barras", "agregar al ticket", "agrego un producto a la venta", "anotar un producto"], t: "Agregar productos al ticket", go: "venta", s: ["Escribe el nombre arriba (F3) o escanea el código de barras.", "Toca el producto para sumarlo.", "Cambia la cantidad con F6 y quita una línea con Supr."] },
  { k: ["producto nuevo", "crear producto", "crear un producto", "nuevo producto", "agregar producto", "registrar producto", "creo un producto"], t: "Crear un producto", go: "prod", s: ["Entra a Productos.", "Toca el botón para agregar un producto.", "Escribe nombre, precio, costo y stock.", "Guarda. Ya aparece en Vender."] },
  { k: ["cambiar precio", "cambiar el precio", "editar producto", "subir precio", "precio de un producto", "cambio el precio"], t: "Cambiar un precio", go: "prod", s: ["Entra a Productos.", "Toca el producto.", "Cambia el precio y guarda."] },
  { k: ["stock", "reponer", "se acaba", "agotad", "poco", "pedido"], t: "Ver qué falta y pedir al proveedor", go: "prod.low", s: ["En Productos abre «Por reponer».", "Verás lo que falta ordenado por proveedor.", "Toca el botón de WhatsApp de cada proveedor para mandarle el pedido."] },
  { k: ["venc", "caduc"], t: "Controlar vencimientos", go: "prod.exp", s: ["En la ficha del producto pon la fecha de vencimiento.", "En Productos abre «Por vencer» para ver lo que vence pronto."] },
  { k: ["pagos a proveedores", "pagos de hoy", "pagos de ayer", "cuanto pague", "pague a proveedores", "pagado hoy"], t: "Ver los pagos a proveedores de hoy, ayer u otro día", go: "prov", s: ["Entra a Proveedores y toca la pestaña «Pagos a proveedores» (o toca «Pagado hoy»).", "Elige Hoy, Ayer, Últimos 7 días, Este mes u «Otro día…».", "Arriba ves el total y cuánto salió del efectivo de la caja, de la Caja central y por Yape u otros; abajo cada pago con la hora, el proveedor y el cajero.", "Toca un pago para abrir a ese proveedor. «Imprimir» saca el reporte."] },
  { k: ["por monto", "pollo", "54*00", "ganancia del pollo", "sillao", "vinagre", "precio del kilo"], t: "Cobrar por monto (pollo) y ver tu ganancia", go: "prod", s: ["Abre el producto (por ejemplo el pollo, código 00) en Productos y toca «Oferta y más».", "En «¿Lo cobras por monto?» pon el precio del kilo (10.80) y lo que te cuesta el kilo (8.80).", "Sigue cobrando igual: 54*00 = S/ 5.40. La caja calcula sola el costo y tu ganancia sale bien en Reportes y en Mis números.", "Cuando cambie lo que te cuesta el pollo, cambia solo el «Costo del kilo»."] },
  { k: ["mayor", "docena", "por cantidad", "mayorista"], t: "Precio por mayor", go: "prod", s: ["Abre el producto en Productos y toca «Oferta y más» (arriba).", "Pon desde cuántas unidades y el precio por unidad.", "En la venta el precio baja solo cuando llegas a esa cantidad."] },
  { k: ["sin mover", "no se vende", "no vende", "estancad"], t: "Productos que no se mueven", go: "prod.idle", s: ["En Productos abre «Sin mover».", "Ahí están los productos que no se venden hace tiempo."] },
  { k: ["fiad", "credito", "cliente", "abono", "deben", "me debe"], t: "Vender fiado y cobrar abonos", go: "cli", s: ["Crea al cliente en Clientes.", "En la venta elige al cliente (F1) y cobra con Crédito.", "Cuando pague, abre al cliente y registra el abono."] },
  { k: ["recordar", "recordatorio", "avisar deuda", "cobrarle"], t: "Recordarle su deuda a un cliente", go: "cli", s: ["Entra a Clientes.", "Abre al cliente que debe.", "Manda el recordatorio por WhatsApp."] },
  { k: ["imprim", "whatsapp", "compartir ticket", "enviar ticket", "mandar ticket"], t: "Mandar o imprimir el ticket", go: "ventas", s: ["Entra a Ventas y abre la venta.", "Elige imprimir o enviarlo por WhatsApp."] },
  { k: ["boleta", "factura", "ruc", "dni", "sunat"], t: "Boleta y factura", go: "aj.comp", s: ["En Vender toca el botón «Nota ▾» arriba del ticket (a la derecha) y elige Nota de venta, Boleta o Factura.", "Para factura, elige un cliente con RUC válido (F1).", "Las boletas desde S/ 700 piden el DNI del cliente.", "Los datos de comprobantes están en Ajustes › Comprobantes."] },
  { k: ["cambiar medio", "medio de pago", "era yape", "era plin", "pulse efectivo", "puse efectivo", "me equivoque de pago", "cambiar pago"], t: "Cambiar el medio de pago de una venta", go: "ventas", s: ["Entra a Ventas y toca la venta (o, recién cobrada, toca «¿Te equivocaste? Cambiar medio de pago»).", "Toca «Cambiar medio de pago» y elige con qué pagó de verdad (Efectivo, Yape, Plin, BCP o Tarjeta).", "La caja se acomoda sola y queda en la Bitácora. Solo se puede mientras la caja de esa venta siga abierta."] },
  { k: ["anular", "devol", "me equivoque", "cancelar venta", "error en la venta"], t: "Anular o devolver una venta", go: "ventas", s: ["Entra a Ventas.", "Abre la venta equivocada.", "Elige anular o devolver. Necesitas permiso para hacerlo."] },
  { k: ["abrir caja", "cerrar caja", "cierro mi caja", "arqueo", "cierre", "cerrar dia", "contar"], t: "Abrir y cerrar la caja", go: "caja", s: ["En Caja toca «Abrir caja» y pon el sencillo inicial.", "En la noche toca «Cerrar caja del día»: cuenta los billetes y monedas con − y + (o escribe el total) y te dice si cuadra; «Ver lo que contaste» muestra el detalle.", "Al cerrar se guarda el cierre del día (Z). Si quieres papel, toca «Imprimir caja» o «Imprimir Z»."] },
  { k: ["hoja", "hoja del dia", "pasar la hoja", "hoja de papel", "anotaron en papel", "cuaderno", "anotaciones"], t: "Pasar la hoja del día", go: "caja", s: ["En Caja, paso 2, toca «Pasar la hoja». Tiene las 4 partes de la hoja: ventas, retiros, proveedores y fiados.", "Escribe y pasa con Enter: «330» es 3:30 p. m.; en el monto, E, Y o T dicen con qué se pagó. Si la caja ya tiene ventas de ese turno te pregunta si la hoja es el total o ventas aparte.", "Al costado sale cuánto debe haber. Escribe lo que contaste y toca «Registrar la hoja». Si no terminas, queda guardada en este equipo."] },
  { k: ["no cuadra", "falta plata", "falta dinero", "sobra dinero", "sobra plata", "pistas", "por que no cuadra", "descuadre"], t: "La caja no cuadra", go: "caja", s: ["Primero cuenta otra vez.", "Al contar, toca «¿Por qué no cuadra?»: la caja busca ventas o pagos de ese monto, Yapes marcados como efectivo y números al revés.", "En una caja ya cerrada, toca «Pistas» en «Cajas del día»."] },
  { k: ["turno", "cambio de turno", "cambiar turno", "turno de la tarde", "turno de la noche", "pasar la caja", "otro cajero"], t: "Cambiar turno", go: "caja", s: ["En Caja toca «Cambiar turno».", "Escribe cuánto hay en el cajón y toca «Cerrar y pasar la caja».", "El que sigue abre la caja: ya sale lo que se contó como sencillo."] },
  { k: ["flechas", "teclado", "sin mouse", "sin el mouse", "moverme"], t: "Usar la caja con las flechas", s: ["Fuera de Vender, las flechas ↑ ↓ ← → mueven el borde marcado al botón de al lado, también al botón «MENÚ» de arriba (o al menú de la izquierda en tema oscuro). F12 abre el menú.", "Enter aprieta lo marcado; Esc cierra la ventana o vuelve atrás.", "En Vender las flechas siguen igual: tickets, líneas del ticket, resultados y cobro."] },
  { k: ["gasto", "retiro", "ingreso de dinero", "sale dinero", "saque plata"], t: "Anotar un gasto, ingreso o retiro", go: "caja", s: ["Entra a Caja.", "Toca Gasto, Ingreso de dinero o Retiro de dinero.", "Escribe el monto y el motivo, y guarda."] },
  { k: ["mis numeros", "en rojo", "en azul", "ganancia del mes", "utilidad", "utilidades", "estoy ganando", "estoy perdiendo", "gastos fijos"], t: "Mis números: ¿estás en azul o en rojo?", go: "rep", s: ["Abre el MENÚ y toca «Mis números» (también está en Reportes, o entra desde el celular a la dirección de tu caja agregando numeros/ al final). Entra con la misma cuenta de Google de tu caja.", "Arriba a la izquierda sale lo que vas ganando en el mes, con EN AZUL si vas ganando o EN ROJO si vas perdiendo; a la derecha «La cuenta del mes»: Vendiste − lo que te costó la mercadería − gastos de la caja − personal − gastos fijos = Ganaste.", "Debajo, en pestañas: Cómo te pagaron, Plata que entró y salió, Gastos fijos y Últimos meses.", "En la pestaña «Gastos fijos» anotas el alquiler, la luz, el agua, internet o los impuestos de cada mes; el mes siguiente puedes usar los del mes pasado con un toque."] },
  { k: ["personal", "trabajador", "sueldo", "adelanto", "vale", "pagar al personal", "planilla", "empleado"], t: "Pagar al personal y dar adelantos", go: "pers", s: ["Abre el MENÚ y entra a Personal. Si es la primera vez, toca «Nuevo trabajador» y escribe su nombre, cargo y sueldo (por día, semana, quincena o mes; es solo para tenerlo a la mano).", "Para un adelanto (vale): toca «Adelanto» en su fila, escribe el monto y elige de dónde sale la plata (Efectivo de esta caja o Caja central si sale de otra caja o de tu bolsillo). Queda guardado para descontarlo del sueldo.", "Para pagar: toca «Pagar». Ya sale su sueldo y abajo los adelantos que se le descuentan; «Le pagas» es lo que le das. Puedes cambiar los montos. Elige de dónde sale la plata y toca «Registrar pago».", "Si sale de esta caja, baja el efectivo que debe haber y aparece en Caja como «Pago al personal». Necesita el permiso «Ver y pagar al personal» (los cajeros no lo tienen)."] },
  { k: ["proveedor", "me fiaron", "llego", "debo a", "pago a", "pagar a", "abonar"], t: "Pagar a un proveedor", go: "prov", s: ["Entra a Proveedores y toca «Llegó proveedor» (en la computadora está abajo, tecla F5; en el celular, arriba).", "Elige al proveedor y escribe de cuánto es la boleta. Ya sale marcado «La boleta» (le pagas eso); si te fió toca «Nada, me fió», o «Una parte (abono)».", "Elige con qué pagas (Efectivo, Yape, Plin, BCP o Caja central si la plata no sale de la caja donde vendes), mira abajo cuánto le quedas debiendo y toca «Guardar». Si solo viene a cobrar, deja la boleta vacía y toca «Todo lo que le debes» o «Una parte».", "Rápido desde Vender: escribe el monto, un asterisco y el proveedor en el buscador (por ejemplo 200*Dario) y Enter. Salen los proveedores que coinciden: con las flechas ↑ ↓ eliges uno y Enter abre «Pagar» con el monto puesto; revisa y toca «Registrar pago». Hace falta el permiso de caja."] },
  { k: ["report", "ganancia", "cuanto vendi", "resumen", "utilidad", "por hora", "hora mas fuerte", "mas vendido", "por categoria", "por cajero", "igv"], t: "Ver ventas y ganancia", go: "rep", s: ["Entra a Reportes y elige el periodo arriba (Hoy, Ayer, 7 días, Este mes…).", "La franja muestra ventas netas, tickets, ticket promedio y ganancia. Debajo, las pestañas: Resumen, Por hora (la hora más fuerte sale en rojo), Por producto, Por categoría, Por cajero y Comprobantes e IGV.", "Si tienes la voz activa, también puedes escribirme: «cuánto vendí hoy»."] },
  { k: ["balanza", "kilo", "peso", "gramos", "fruta", "verdura"], t: "Vender por peso", go: "venta", s: ["Pon el producto como «por kilo» en Productos.", "En Vender, si escribes su código (por ejemplo «1») entra 1 kg directo; cámbialo con − / + o escribe «0.5*1» para medio kilo. Si buscas por nombre, escribe el peso o usa la balanza.", "Configura la balanza en Ajustes › Balanza."] },
  { k: ["usuario", "pin", "cajero", "permiso", "clave"], t: "Cajeros y PIN", go: "aj.usuarios", s: ["Entra a Ajustes › Usuarios y permisos.", "Crea al cajero y elige qué puede hacer.", "Cada uno entra con su PIN. No compartas tu PIN."] },
  { k: ["respaldo", "copia", "nube", "otro equipo", "recuperar", "google"], t: "Copia de seguridad y nube", go: "aj.nube", s: ["Con internet, la nube copia tu caja sola (Ajustes › Nube).", "Para tener un archivo propio, usa Ajustes › Datos y respaldo.", "Para usarla en otro equipo, entra con la misma cuenta de Google."] },
  { k: ["sin internet", "offline", "no hay internet", "se cayo el internet", "wifi"], t: "Trabajar sin internet", go: "venta", s: ["La caja sigue vendiendo con sus datos guardados.", "La nube copia sola cuando vuelve el internet.", "La licencia se revisa con internet al menos cada 15 días."] },
  { k: ["voz", "micro", "hablar", "dictar", "dicta"], t: "Usar la voz", go: "venta", s: ["Toca el micrófono y di, por ejemplo, «anota dos leches».", "Aparece la tarjeta «Entendí». Si está bien, toca Aceptar.", "Si algo no está en tus productos, di el precio («anota un audífono de 14.50») y se anota como venta libre, sin crear el producto (solo con permiso).", "Es un extra: si no ves el micrófono, pídelo a tu proveedor."] },
  { k: ["instalar", "aplicacion", "programa", "escritorio", "icono"], t: "Instalar Caja Fácil", go: "aj.negocio", s: ["Entra a Ajustes › Negocio.", "Toca «Instalar Caja Fácil»."] },
  { k: ["licencia", "suspend", "bloquead", "activar", "vencio mi"], t: "Caja bloqueada o sin activar", go: "aj.nube", s: ["Entra con tu cuenta de Google en la pantalla de activación.", "Si dice suspendida, habla con el proveedor.", "Si pasaron 15 días sin internet, conéctate un momento para revisar la licencia."] },
  { k: ["qr", "qr de yape", "mi qr", "codigo qr", "escanear yape"], t: "Poner tu QR de Yape en el cobro", go: "aj.cobros", s: ["En tu celular abre Yape, toca «Mi QR» y hazle una captura de pantalla.", "En la caja entra a Ajustes › Cobros y puntos › «Subir mi QR» y elige esa foto.", "Escanéalo con otro celular y mira que salga tu nombre.", "Desde ahí sale grande al cobrar con Yape (F10). Si el cliente está lejos, toca el QR y ocupa toda la pantalla."] },
  { k: ["fichas", "fotos", "pantalla de venta", "minimarket", "modo escaner"], t: "Cambiar la pantalla de venta", go: "aj.venta", s: ["Entra a Ajustes › Pantalla de venta.", "Elige «Escáner (minimarket)» o «Fichas con fotos»."] },
  { k: ["anular", "f4", "quitar", "sacar", "restar", "menos"], t: "Anular algo del ticket (F4)", go: "venta", s: ["En Vender aprieta F4: el buscador se pone rojo.", "Escribe cantidad*código, por ejemplo 2.5*200, y Enter: quita 2.5 del producto 200 del ticket.", "Solo el código quita 1 unidad (si es por kilo, toda la línea). Esc cancela.", "También puedes escribir primero 2.5*200 y luego apretar F4."] },
  { k: ["helada", "heladas", "fria", "gaseosa helada", "20 centimos", "sin helar"], t: "Gaseosa helada (+S/ 0.20)", go: "venta", s: ["Al pasar una gaseosa, agua, refresco o rehidratante sale «¿Helada o sin helar?».", "Enter = helada: se agrega «Bebidas heladas» con la misma cantidad. Esc = sin helar.", "Si pasas el siguiente producto sin responder, se toma como sin helar. Se apaga en Ajustes › Pantalla de venta."] },
  { k: ["fiar", "fiado", "credito", "cuenta", "cliente rapido", "asterisco"], t: "Fiar rápido a un cliente (*Maria)", go: "venta", s: ["Con los productos ya en el ticket, escribe *Maria en el buscador y Enter: la venta se anota sola a la cuenta de Maria (fiado).", "Si no existe, te pregunta y con Enter la crea solo con el nombre y le fía la venta.", "Con el ticket vacío, *Maria solo pone a Maria como cliente de la venta."] },
  { k: ["atajo", "tecla", "teclado", "f1", "f2"], t: "Teclas rápidas", go: "venta", s: ["F1 cliente · F3 buscar · F4 anular · F5 en espera · F6 cantidad.", "F9 (o F2) efectivo · F10 (o F8) Yape · En el cobro, flechas ↑ ↓ bajan por Efectivo, Yape, Tarjeta y Crédito, → va al botón de cobrar y a los billetes, ← vuelve a los medios; Enter cobra con el marcado (en Crédito sin cliente abre «Elegir cliente») · F7 dividir pago.", "Supr quita la línea elegida.", "En las demás pantallas, las teclas están abajo y siempre en el mismo sitio: F2 Vender · F3 Buscar (o Esc para volver) · F5 lo principal de esa pantalla (nuevo producto, llegó proveedor, gasto…) · F8 imprimir, exportar o más opciones · F12 Menú."] },
  { k: ["donde esta luis", "boton de luis", "luis", "barra de abajo", "teclas de abajo", "cliente cantidad anular"], t: "Teclas de la caja y Luis en Vender", go: "venta", s: ["En la computadora, debajo de la vitrina hay 4 teclas grandes: Cliente (F1), Cantidad (F6), Anular (F4) y Más (Ctrl K).", "Abajo de todo va la barra de la caja: cajero, número de ticket, caja abierta o cerrada, internet y las teclas rápidas.", "En Vender, Luis está en esa barra de abajo, a la derecha: tócalo para pedirle ayuda. En la computadora está ahí en todas las pantallas; en el celular es el botón redondo."] },
  { k: ["preventa", "en espera", "guardar venta", "dejar pendiente"], t: "Dejar una venta en espera", go: "venta", s: ["En Vender toca «En espera» (F5) para guardar el ticket y atender a otro.", "O usa «Guardar preventa» y luego «Cobrar preventa»."] },
  { k: ["donde esta el menu", "boton menu", "f12", "ocultar menu", "esconder menu", "quitar menu", "menu de la izquierda", "mas espacio", "mostrar menu", "volver a poner el menu"], t: "Dónde está el menú", s: ["En la computadora, el menú está en el botón «MENÚ» de arriba a la izquierda (o con la tecla F12): abre Vender, Ventas, Productos, Clientes, Proveedores, Caja, Reportes y Ajustes, y abajo Pantalla completa, Tema oscuro y Salir.", "En tema oscuro el menú sigue a la izquierda: abajo toca «Ocultar» y queda una pestaña verde para volver a mostrarlo.", "En el celular el menú va abajo."] },
  { k: ["manejar otra caja", "cambiar desde mi laptop", "cambiar a distancia", "otra caja", "desde otra computadora", "remoto", "cambios a distancia"], t: "Manejar otra caja desde aquí", s: ["Ve a Ajustes › Nube › «Manejar otra caja» y toca «Elegir caja».", "Elige la caja y toca «Manejar». Arriba sale la barra «Manejando: …».", "Cambia productos, precios, stock, clientes, proveedores, usuarios, ajustes, la vitrina o la Caja (gastos, Yapes, turnos y cierre del día) como siempre: se envía solo.", "Su caja lo aplica en un minuto si está prendida y con internet. En «Ver» sale si ya lo aplicó.", "Para terminar toca «Salir»: vuelves a tus datos de este equipo, que no se tocaron."] },
  { k: ["cerrar caja a distancia", "cerrar caja desde mi laptop", "cerrar caja desde el celular", "cerrar la caja de mi cliente", "cierre a distancia", "cerrar caja remoto"], t: "Cerrar la caja del día a distancia", s: ["Entra a manejar esa caja (Ajustes › Nube › «Manejar otra caja» › «Elegir caja»).", "Entra a Caja (sí sale a distancia; ahí también puedes anotar gastos, Yapes, abrir caja o cambiar turno) y toca «Cerrar caja del día».", "Pregunta en la tienda cuánto hay en el cajón y escríbelo en cada caja abierta: sale si cuadra, falta o sobra.", "Toca «Cerrar caja del día» en la ventana. Su caja la cierra sola en un minuto (si está prendida y con internet) y hace el cierre del día (Z). No imprime nada."] },
  { k: ["celular", "de viaje", "desde mi celular", "desde el celular", "fuera de la tienda", "no estoy en la tienda", "precios desde"], t: "Cambiar precios desde el celular (de viaje)", s: ["En el celular abre la página de Caja Fácil en Chrome (la misma dirección de siempre).", "Toca «Continuar con Google» y entra con la cuenta de Google del dueño (la misma de la caja).", "Sale una ventana: toca «Manejar mi caja desde aquí» y luego «Manejar».", "Cambia precios, productos, stock o ajustes como siempre: le llegan solos a la caja en un minuto si está prendida y con internet.", "El celular lo recuerda: la próxima vez entra directo. Para dejar de manejarla toca «Salir» arriba."] },
  { k: ["pantalla completa", "f11", "barra de windows", "barra de tareas", "maximizar"], t: "Pantalla completa", s: ["Toca «MENÚ» arriba a la izquierda (o F12) y luego «Pantalla completa»: la caja ocupa toda la pantalla, sin la barra de Windows.", "Para volver, toca «MENÚ» › «Salir de pantalla completa» o mantén apretada la tecla Esc.", "La caja lo recuerda en ese equipo: al abrirla otra vez entra sola en pantalla completa con el primer clic o el primer producto que escanees."] },
  { k: ["sorteo", "sorteos", "rifa", "canasta", "canastas", "anfora", "tickets del sorteo"], t: "Hacer un sorteo por las compras", go: "aj.cobros", s: ["Entra a Ajustes › Cobros y puntos y prende «Dar tickets de sorteo por la compra».", "Pon el premio, desde cuánto de compra se gana un ticket, y la fecha y la hora del sorteo.", "Toca «Imprimir uno de prueba» para ver cómo sale en tu ticketera.", "Al cobrar, si la compra llega al monto, salen los tickets numerados: el cliente se queda una parte y la otra va al ánfora con su nombre, DNI y celular.", "Si anulas o devuelves una venta, ahí mismo te dice qué números ya no valen."] },
  { k: ["sorteo sin ticketera", "sorteo sin impresora", "tickets de papel", "papel fotografico", "revisar ticket", "ticket ganador", "ticket falso", "hojas del sorteo"], t: "Sorteo sin ticketera y sin trampas", go: "aj.cobros", s: ["En Ajustes › Cobros y puntos › Sorteo prende «Tickets de papel (sin ticketera)» y toca «Imprimir los tickets»: salen 18 por hoja A4. Saca primero la «Hoja de prueba» en tu papel fotográfico.", "Corta hoja por hoja (los números van seguidos) y guárdalos bajo llave. Firma o sella encima del dibujo redondo, que cruza el corte.", "Al cobrar, la caja dice qué tickets dar, y el número se queda abajo mientras pasas los productos del siguiente cliente. El cliente escribe su nombre, DNI y celular en el talón, que va al ánfora, y se lleva la parte con la clave.", "Si hay cola: deja los tickets cortados, sellados y en orden antes de abrir, que uno cobre y otro entregue, y que el cliente llene su talón en una mesa aparte.", "Cada noche mira «El siguiente del bloque debe ser»: tiene que ser el mismo que sigue en tu bloque.", "El día del sorteo toca «Revisar un ticket» y pasa por el lector el talón y la parte del cliente (o escribe el número y la clave): te dice si vale, de qué venta es y qué dibujo debe tener.", "Entrega el premio solo a la persona escrita en el talón, con su DNI y su parte del ticket. El ticket dice «Un premio por persona»: deja en la mesa los talones que ya ganaron y, si sale otra vez el mismo DNI o celular, saca otro talón. Al terminar rompe todos los talones: tienen los datos de tus clientes."] },
  { k: ["redondear", "redondeo", "centimos", "redondea"], t: "Redondear el total", go: "aj.cobros", s: ["La caja redondea el total sola a los 10 céntimos más cercanos: S/ 1.92 → S/ 1.90 y S/ 1.95 → S/ 2.00.", "En el ticket y en el comprobante sale como «Redondeo».", "Se apaga o se prende en Ajustes › Cobros y puntos › Redondeo."] },
  { k: ["vitrina", "afiche", "oferta", "promocion", "anuncio", "aviso", "imagen", "publicidad", "cartel", "dibuja", "2x1", "combo", "lista de precios", "pizarra", "estilo", "ideas"], t: "Afiches para la vitrina", go: "aj.venta", s: ["Pídemelo aquí: «haz una oferta de Inca Kola a 2.90 hasta el domingo», «2x1 en yogur», «lleva 3 paga 2 en atún», «lista de precios de frutas», «oferta de papaya 3.50, mango 5 y plátano 2» o «aviso: hoy cerramos a las 9 pm».", "Elige el estilo con un toque: Clásico, A mano, Súper, Pizarra, Encarte, Verde, Fiestas Patrias, Navidad o Día de la Madre. También puedes decirlo: «… estilo pizarra».", "Si la oferta baja el precio, marca «Cobrar … en la caja» y la caja cobra ese precio hasta la fecha del afiche.", "Escribe «¿qué oferta hago?» y te propongo afiches con lo que vence pronto o no se vende.", "Los afiches se turnan solos y entre uno y otro salen las fotos de la tienda, como en las cajas de los súper. En Ajustes › Pantalla de venta ves todas: ocultar, ordenar, editar y cada cuántos segundos cambian. «Dibuja …» hace un dibujo con IA (necesita internet y el extra de IA)."] },
  { k: ["soporte", "contacto", "ayuda humana", "hablar con alguien"], t: "Hablar con una persona", go: "aj.nube", s: ["En Ajustes › Nube puedes darle permiso a soporte por 24 horas o 7 días.", "También puedes escribir por WhatsApp al 904 623 137."] }
];
function helpKB(text) {
  const n = " " + hn(text) + " ";
  let best = null, bs = 0;
  for (const e of HELP_KB) {
    const sc = e.k.reduce((t, k) => t + (n.includes(k.length < 4 ? " " + k + " " : k) ? 1 : 0), 0);
    if (sc > bs) { bs = sc; best = e; }
  }
  return best;
}
const helpKBText = (e) => `${e.t}:\n${e.s.map((x, i) => `${i + 1}. ${x}`).join("\n")}`;

/* ---------- el chat ---------- */
const helpReduced = () => document.documentElement.classList.contains("lite") || (window.matchMedia && matchMedia("(prefers-reduced-motion:reduce)").matches);
function helpType(el, text, done) {
  if (helpReduced() || text.length < 40) { el.textContent = text; return done(); }
  const parts = text.split(/(\s+)/), step = Math.max(2, Math.ceil(parts.length / 24)); let i = 0;
  const tick = () => {
    if (!el.isConnected) return done();
    i = Math.min(parts.length, i + step); el.textContent = parts.slice(0, i).join("");
    const l = $("#helpMessages"); if (l) l.scrollTop = l.scrollHeight;
    if (i >= parts.length) done(); else setTimeout(tick, 26);
  };
  tick();
}
function helpGoBtns(keys) {
  const ok = [...new Set(keys)].map((k) => [k, helpDest(k)]).filter((x) => x[1]).slice(0, 3);
  if (!ok.length) return null;
  const w = document.createElement("div"); w.className = "hl-go";
  w.innerHTML = ok.map(([k, d]) => `<button type="button" class="hl-gob" data-a="ayudaIr" data-k="${k}"><span>Ir a ${esc(d[2])}</span>${svg("next")}</button>`).join("");
  return w;
}
function helpAppend(role, text, o) {
  o = o || {};
  const list = $("#helpMessages"); if (!list) return null;
  const item = document.createElement("div");
  item.className = "help-message " + (role === "assistant" ? "assistant" : "user") + (o.temporary ? " temporary" : "");
  item.setAttribute("role", "listitem");
  const body = document.createElement("span"); body.className = "help-message-text"; item.appendChild(body);
  const extras = () => {
    [o.node, o.go && helpGoBtns(o.go)].forEach((n) => { if (n) item.appendChild(n); });
    list.scrollTop = list.scrollHeight;
  };
  list.appendChild(item);
  // Si Luis se usa todo el día, la conversación ya no crece sin fin: quedan los últimos 60 mensajes y se sueltan las tarjetas
  // que ya no se ven (Codex, 13 dic 2026).
  while (list.children.length > 60) { const old = list.firstElementChild; for (const k in helpCards) if (helpCards[k].el && old.contains(helpCards[k].el)) delete helpCards[k]; old.remove(); }
  if (o.temporary) {
    body.innerHTML = '<span class="hl-dots" aria-hidden="true"><i></i><i></i><i></i></span><span class="hl-tt"></span>';
    body.lastChild.textContent = text;
  } else if (role === "assistant" && text && !o.instant) helpType(body, String(text), extras);
  else { body.textContent = String(text || ""); extras(); }
  if (!body.textContent && !o.temporary) body.remove();
  list.scrollTop = list.scrollHeight;
  return item;
}
function helpSay(text, o) { // respuesta de Luis que también queda en la conversación
  helpMessages.push({ role: "assistant", content: String(text).slice(0, 1200) });
  if (helpMessages.length > 10) helpMessages = helpMessages.slice(-10);
  return helpAppend("assistant", text, o);
}
function helpOpen() {
  const panel = $("#helpChat"), launch = $("#helpLauncher");
  if (!panel) return;
  panel.hidden = false;
  if (launch) launch.hidden = true;
  if (!helpMessages.length) {
    const hello = vozOk()
      ? "Hola, soy Luis. Pregúntame cómo se hace algo o dame una orden, por ejemplo «anota 2 leches» o «cuánto vendí hoy». Antes de tocar algo te pido que aceptes."
      : "Hola, soy Luis. Pregúntame cómo se hace algo en Caja Fácil y te llevo a la pantalla correcta. Tampoco cambio tus datos por mi cuenta.";
    helpMessages.push({ role: "assistant", content: hello });
    helpAppend("assistant", hello);
  }
  helpStatus(); clearInterval(helpTick); helpTick = setInterval(helpStatus, 1200);
  const input = $("#helpInput");
  if (input) setTimeout(() => input.focus(), 0);
}
function helpClose() {
  const panel = $("#helpChat"), launch = $("#helpLauncher");
  if (panel) panel.hidden = true;
  if (launch) launch.hidden = false;
  clearInterval(helpTick);
}
function helpError(status, code) {
  if (status === 401) return "Tu sesión venció. Vuelve a entrar con Google y prueba otra vez.";
  if (status === 403 || status === 429) return "El chat no está disponible ahora para esta cuenta o alcanzó su límite diario. Consulta al proveedor de Caja Fácil.";
  if (status === 503 || code === "sin_ia") return "El servicio de ayuda aún no está configurado. Consulta al proveedor de Caja Fácil.";
  return "";
}

/* ---------- órdenes escritas (mismo intérprete que la voz) ---------- */
const HELP_Q = /^(como|donde|por que|porque|para que|que es|que significa|que hago|que pasa|cuando|puedo|se puede|no puedo|no me|no funciona|no sale|no aparece|ayuda|explica|ensena|dime como|tengo un problema|me sale|me salio|me aparece|error)\b/;
function helpAnswerNode(rs) {
  const w = document.createElement("div"); w.className = "hl-ans";
  w.innerHTML = rs.map((r) => `<div class="hl-at">${esc(r.title)}</div>${r.big ? `<div class="hl-big num">${esc(r.big)}</div>` : ""}<p>${esc(r.w)}</p>${r.rows && r.rows.length ? `<div class="hl-rows">${r.rows.slice(0, 8).map(([l, v, f]) => `<div class="hl-row"><span>${esc(l)}</span><b class="num">${esc(v)}</b>${f != null && f !== false ? `<i style="transform:scaleX(${Math.max(.04, Math.min(1, +f || 0))})"></i>` : ""}</div>`).join("")}</div>` : ""}`).join("");
  return w;
}
function helpPlanCard(plan, texto) {
  const id = ++helpCardN, ok = plan.some((x) => x.ok), w = document.createElement("div");
  w.className = "hl-card"; helpCards[id] = { plan, texto };
  w.innerHTML = `${ok ? '<div class="hl-ch"><i aria-hidden="true"></i>Entendí</div>' : ""}
    <div class="hl-cl">${plan.map((x, i) => `<div class="hl-pl ${x.ok ? "" : "bad"}" style="--i:${i}"><span class="hl-pi">${svg(x.ok ? "check" : "close")}</span><span>${esc(x.rc ? `${x.rc.q} ${x.rc.n}` : x.txt)}${x.pick ? `<span class="hl-pick">${x.pick.map((pk, k) => `<button type="button" class="hl-b sec" data-a="ayudaPick" data-id="${id}" data-i="${i}" data-j="${k}">${esc(pk.label)}</button>`).join("")}</span>` : ""}</span></div>`).join("")}</div>
    ${ok ? `<div class="hl-cb"><button type="button" class="hl-b sec" data-a="ayudaNo" data-id="${id}">Cancelar</button><button type="button" class="hl-b" data-a="ayudaSi" data-id="${id}">Aceptar</button></div>` : ""}`;
  helpCards[id].el = w;
  return w;
}
// Devuelve true si el texto era una orden y ya se atendió.
function helpTryCommand(text) {
  if (!vozOk() || HELP_Q.test(hn(text))) return false;
  let acc, plan;
  try { acc = vzParse(text); if (!acc || !acc.length) return false; plan = vzPlan(acc); } catch (e) { return false; }
  if (!plan || !plan.length) return false;
  if (plan.every((x) => x.ok && x.ans)) {
    const rs = plan.map((x) => { try { return x.ans(); } catch (e) { return null; } }).filter(Boolean);
    if (!rs.length) return false;
    helpSay(rs.map((r) => `${r.title}: ${r.w}`).join(" "), { node: helpAnswerNode(rs), instant: true });
    return true;
  }
  helpSay(plan.some((x) => x.ok) ? "Esto es lo que entendí. ¿Lo hago?" : plan.some((x) => x.pick) ? "Elige uno:" : "No pude hacerlo:", { node: helpPlanCard(plan, text), instant: true });
  return true;
}
function helpNavIntent(n) {
  const m = n.match(/^(llevame|llevarme|vamos|ir|abre|abreme|abrir|muestrame|muestra|mostrar|quiero ir|quiero ver|anda)( a| al| a la| a los| a las| el| la| los| las| mi| mis)* (.+)$/);
  if (!m || m[3].split(" ").length > 6 || /\d|\bcon\b/.test(m[3])) return null;
  const hit = HELP_NAV.find(([k]) => (" " + m[3] + " ").includes(" " + k + " ") || (k.length > 5 && m[3].includes(k)));
  return hit ? hit[1] : null;
}

/* ---------- enviar ---------- */
async function helpSend(value) {
  const input = $("#helpInput"), textValue = String(value == null && input ? input.value : value || "").trim().slice(0, 1200);
  if (!textValue || helpBusy) return;
  if (input) input.value = "";
  helpAppend("user", textValue, { instant: true });
  helpMessages.push({ role: "user", content: textValue });
  const n = hn(textValue);
  // 1) «llévame a productos»: no hace falta IA
  const nav = helpNavIntent(n);
  if (nav && helpDest(nav)) { helpSay("Te llevo a " + HELP_DEST[nav][2] + ".", { go: [nav], instant: true }); setTimeout(() => helpGo(nav), 120); return; }
  // 2) afiches e imágenes para la vitrina (gratis; el dibujo con IA pide internet)
  if (vitLuis(textValue)) return;
  // 3) órdenes
  if (helpTryCommand(textValue)) return;
  // 3) sin internet: pasos guardados
  if (!cloudOn() || navigator.onLine === false) {
    const kb = helpKB(textValue);
    if (kb) return void helpSay(helpKBText(kb), { go: [kb.go] });
    return void helpSay("Sin internet no puedo usar la IA, pero la caja sigue vendiendo." + (vozOk() ? " Aún puedo hacer órdenes como «anota 2 leches» o «cuánto vendí hoy»." : " Prueba con palabras como «cobrar», «caja» o «proveedor» y te muestro los pasos."));
  }
  // 4) la IA
  helpBusy = true; $("#helpChat").classList.add("busy");
  const send = $("#helpSend");
  if (send) send.disabled = true;
  const waiting = helpAppend("assistant", "Pensando…", { temporary: true });
  try {
    const session = cloudLoad(), token = await cloudToken();
    const r = await fetch(SB_URL + "/functions/v1/ayuda", {
      method: "POST",
      headers: { apikey: SB_KEY, Authorization: "Bearer " + token, "Content-Type": "application/json" },
      body: JSON.stringify({ neg: session.neg, mensajes: helpMessages.slice(-8), pantalla: helpScreen(), ordenes: vozOk() }),
      signal: AbortSignal.timeout(30000)
    });
    const data = await r.json().catch(() => ({}));
    if (!r.ok) throw Object.assign(new Error("ayuda"), { status: r.status, code: data.error });
    let answer = String(data.respuesta || "").trim().slice(0, 2200);
    const go = [...answer.matchAll(/\[\[ir:([a-z.]+)\]\]/g)].map((x) => x[1]).filter((k) => HELP_DEST[k]);
    answer = answer.replace(/\[\[ir:[a-z.]*\]\]/g, "").replace(/\n{3,}/g, "\n\n").trim() || "No recibí una respuesta. Cuéntame qué pantalla estás usando y qué pasó.";
    if (waiting) waiting.remove();
    helpSay(answer, { go });
  } catch (e) {
    if (waiting) waiting.remove();
    const msg = helpError(e.status || 0, e.code || "");
    if (msg) helpSay(msg);
    else {
      const kb = helpKB(textValue);
      helpSay(kb ? "No pude conectar con la IA. Esto es lo que tengo guardado:\n" + helpKBText(kb) : "No pude conectar con la IA. Revisa tu conexión e inténtalo otra vez.", kb ? { go: [kb.go] } : {});
    }
  } finally {
    if (waiting) waiting.remove();
    helpBusy = false; $("#helpChat").classList.remove("busy");
    if (send) send.disabled = false;
    if (input) input.focus();
  }
}

/* ---------- «Pedir ayuda a Luis» cuando sale un aviso ---------- */
// Solo se manda el texto del aviso y el nombre de la pantalla, nada del negocio.
function helpToastAdd(t, msg) {
  helpLastErr = String(msg || "");
  const chat = $("#helpChat");
  if (!/\b(no|error|falta|fallo|sin|elige|revisa|invalid|incorrect|vencid|necesit|debes|solo)\b/i.test(hn(msg)) || (chat && !chat.hidden)) return;
  const b = document.createElement("button"); b.type = "button"; b.className = "tbtn"; b.dataset.a = "ayudaError"; b.textContent = "Pedir ayuda a Luis";
  t.appendChild(b);
}

const helpForm = $("#helpForm");
if (helpForm) helpForm.addEventListener("submit", (e) => { e.preventDefault(); helpSend(); });
const helpPanel = $("#helpChat");
if (helpPanel) helpPanel.addEventListener("keydown", (e) => { if (e.key === "Escape") { e.stopPropagation(); helpClose(); const l = $("#helpLauncher"); if (l) l.focus(); } });
act({
  ayudaAbrir: helpOpen,
  ayudaCerrar: helpClose,
  ayudaChip: (el) => helpSend(el.dataset.q),
  ayudaIr: (el) => helpGo(el.dataset.k),
  ayudaError: () => { const e = helpLastErr; helpOpen(); if (e) helpSend("Me salió este aviso: «" + e.slice(0, 200) + "». ¿Qué hago?"); },
  ayudaSi: (el) => {
    const c = helpCards[el.dataset.id]; if (!c || c.done) return; c.done = true;
    const bar = c.el.querySelector(".hl-cb"); if (bar) bar.outerHTML = `<div class="hl-done">${svg("check")}Hecho</div>`;
    const abre = c.plan.some((x) => x.ok && x.run);
    vz = { plan: c.plan, texto: c.texto }; vozAccept();
    if (abre) { helpClose(); return; }
    helpSay(c.plan.some((x) => x.ok && x.add) ? "Listo, ya está en tu ticket." : "Listo.", { go: c.plan.some((x) => x.ok && x.add) ? ["venta"] : [], instant: true });
  },
  // «¿cuál?»: tocas el que quieres y la tarjeta se vuelve a armar con ese
  ayudaPick: (el) => {
    const c = helpCards[el.dataset.id]; if (!c || c.done) return;
    const i = +el.dataset.i, pk = c.plan[i] && c.plan[i].pick && c.plan[i].pick[+el.dataset.j]; if (!pk) return;
    c.plan[i] = vzPlan([pk.a], c.plan.filter((_, k) => k !== i))[0];
    c.done = true; c.el.replaceWith(helpPlanCard(c.plan, c.texto)); delete helpCards[el.dataset.id];
  },
  ayudaNo: (el) => {
    const c = helpCards[el.dataset.id]; if (!c || c.done) return; c.done = true;
    const bar = c.el.querySelector(".hl-cb"); if (bar) bar.outerHTML = `<div class="hl-done no">${svg("close")}Cancelado</div>`;
    helpSay("Cancelado. No cambié nada.", { instant: true });
  }
});
