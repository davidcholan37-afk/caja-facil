/* ===================== 72 · GUÍA PARA CLIENTES NUEVOS («Configura tu caja») ===================== */
// David, 19 dic 2026: «que Luis guíe al cliente nuevo… muy avanzado, como una IA profesional; investiga cómo se ve en
// Estados Unidos y cópiate». Copia lo que hacen Square, Toast y Shopify al arrancar: una lista de configuración siempre a
// la mano (Toast, por etapas), 4 formas de subir productos (Square), probar los equipos y una venta de prueba
// (Shopify/Square) y un «día de estreno» (Toast «go live»). Hasta estrenar, todo lo que se vende es de práctica y se borra.
// Solo se arma sola en una caja RECIÉN activada (sin ventas, sin productos y con el nombre de fábrica): las cajas que ya
// venden (la NCR) nunca la ven. Estado en DB.cfg.guia = {v, t, ok: {tienda, prod, equipos, cajeros, practica, cierre, estreno}}.
const GU_KINDS = ["Minimarket", "Bodega", "Frutería", "Market", "Tienda", "Panadería", "Otro"];
const GU_WA = "51904623137";
const guSt = () => DB.cfg.guia || null;
const guOn = () => { const g = guSt(); return !!(g && !(g.ok || {}).estreno && !REM); }; // la caja está «en práctica»
const guOk = (k) => { const g = guSt(); return !!(g && g.ok && g.ok[k]); };
const guMark = (k) => { const g = guSt(); if (!g) return; g.ok = g.ok || {}; if (!g.ok[k]) { g.ok[k] = Date.now(); save(); } };
// Pasos en 3 etapas (como Toast: cuenta → armar → practicar y estrenar). «min» = minutos aproximados.
const GU_STEPS = [
  ["Tu cuenta", [["google", "Entraste con Google"], ["activa", "Caja activada"], ["tienda", "Tu tienda", "Nombre, Yape y RUC", 1]]],
  ["Arma tu caja", [["prod", "Tus productos", "Lista típica de bodega, Excel o uno por uno", 5], ["equipos", "Lector, balanza e impresora", "Pasa un producto y prueba un ticket", 3], ["cajeros", "Tus cajeros y sus claves", "Qué puede hacer cada uno", 2]]],
  ["Practica y estrena", [["practica", "Venta de práctica con Luis", "En efectivo y con Yape. No cuenta en tus ventas", 4], ["cierre", "Practica el cierre de caja", "Contar los billetes y ver si cuadra", 3], ["estreno", "Día de estreno", "Borro lo de práctica y abres tu caja con sencillo", 1]]]
];
const GU_KEYS = GU_STEPS.flatMap(([, s]) => s.map((x) => x[0]));
function guDone(k) {
  if (k === "google" || k === "activa") return true;
  if (k === "prod") return DB.products.length > 0;
  return guOk(k);
}
const guNext = () => GU_KEYS.find((k) => !guDone(k)) || "estreno";
// Lo que dice Luis según el paso que toca.
const GU_SAY = {
  tienda: "Empecemos por tu tienda: su nombre sale en el letrero de la caja y en tus tickets.",
  prod: "Ahora tus productos. Si vendes lo típico de una bodega, <b>en un minuto te armo la lista</b> y tú solo corriges precios.",
  equipos: "Probemos tu lector y tu impresora hoy, y no con un cliente esperando.",
  cajeros: "Si alguien más va a cobrar, dale su propia clave. Así sabes quién vendió qué.",
  practica: "Hagamos dos ventas de práctica. Yo te voy marcando en la pantalla qué tocar.",
  cierre: "Al final del día se cuenta la caja. Practiquemos una vez para que no te agarre de sorpresa.",
  estreno: "¡Ya casi! Al estrenar borro todo lo de práctica y abres tu caja con tu sencillo."
};

// Se arma y se abre sola solo en una caja recién activada.
function guAuto() {
  if (REM || $("#susp") || ui.locked) return; // con el PIN en pantalla no (Codex, PR #18): se abre al entrar
  let g = guSt();
  if (!g) {
    if (DB.sales.length || DB.products.length || (DB.biz.name && DB.biz.name !== "Mi negocio")) return;
    if (!cloudOn()) return;
    g = DB.cfg.guia = { v: 1, t: Date.now(), ok: {} }; save();
  }
  guBanner();
  if (g.ok.estreno || ui.guShown) return;
  ui.guShown = 1;
  setTimeout(() => { if (!$("#susp") && !modalOpen()) guOpen(g.ok.tienda ? "lista" : "tienda"); }, 300);
}
// Cartel «Modo práctica» arriba mientras no se estrena.
function guBanner() {
  let b = $("#gupr");
  if (!guOn()) { if (b) b.remove(); return; }
  if (!b) { b = document.createElement("button"); b.id = "gupr"; b.dataset.a = "guopen"; document.body.appendChild(b); }
  b.innerHTML = `<b>Modo práctica</b><span>Lo que vendas se borra al estrenar</span><u>Configurar mi caja ›</u>`;
}

/* ---------- la pantalla de la guía (encima de todo, menos de los avisos) ---------- */
function guOpen(v) {
  if (modalOpen()) closeModal();
  guCoachEnd(); guBackOff();
  ui.gu = v || "lista";
  let el = $("#guia");
  if (!el) { el = document.createElement("div"); el.id = "guia"; el.setAttribute("role", "dialog"); el.setAttribute("aria-modal", "true"); el.setAttribute("aria-label", "Configura tu caja"); document.body.appendChild(el); }
  el.innerHTML = guHtml(ui.gu); el.scrollTop = 0; guFotos();
  const f = el.querySelector("[autofocus]") || el.querySelector("[data-enter]"); if (f) f.focus({ preventScroll: true });
  if (ui.gu === "tienda") guSignUpd();
}
function guClose() { const el = $("#guia"); if (el) el.remove(); ui.gu = ""; }
const guTop = (sub) => {
  const n = GU_KEYS.filter(guDone).length, pct = Math.round((n / GU_KEYS.length) * 100);
  return `<header class="gutop"><span class="gulogo">S/</span><b>Configura tu caja${DB.biz.name && DB.biz.name !== "Mi negocio" ? ` · ${esc(DB.biz.name)}` : ""}</b><span class="gupr">${sub || `${n} de ${GU_KEYS.length} listo`}<i><s style="width:${pct}%"></s></i></span>${ui.gu === "lista" ? `<button class="guout" data-a="guclose">Seguir después</button>` : `<button class="guout" data-a="gulista">‹ Volver a la lista</button>`}</header>`;
};
const guOrb = `<span class="guorb" aria-hidden="true"></span>`;
function guHtml(v) {
  if (v === "tienda") return guTienda();
  if (v === "prod") return guProd();
  if (v === "tipica") return guTipica();
  if (v === "equipos") return guEquipos();
  if (v === "estreno") return guEstrenoHtml();
  return guLista();
}
function guLista() {
  const nx = guNext();
  const row = ([k, t, sub, min]) => {
    const ok = guDone(k), now = k === nx && !guOk("estreno"), fixed = k === "google" || k === "activa";
    const extra = k === "tienda" && ok ? esc(DB.biz.name) + (DB.cfg.yapeNum ? " · Yape " + esc(DB.cfg.yapeNum) : "") : k === "prod" && ok ? `${DB.products.length} productos` : k === "activa" ? guVence() : sub || "";
    const tag = now ? `<span class="gugo">${k === "estreno" ? "Estrenar" : ok ? "Seguir" : "Empezar"}</span>` : ok ? `<span class="gum">listo</span>` : min ? `<span class="gum">${min} min</span>` : "";
    return `<${fixed ? "div" : "button"} class="guit${ok ? " ok" : ""}${now ? " now" : ""}"${fixed ? "" : ` data-a="gustep" data-k="${k}"`}><span class="gun">${ok ? "✓" : GU_KEYS.indexOf(k) + 1}</span><span class="gut"><b>${t}</b>${extra ? `<small>${extra}</small>` : ""}</span>${tag}</${fixed ? "div" : "button"}>`;
  };
  const left = GU_STEPS.map(([ph, s], i) => `<p class="guph">${i + 1} · ${ph}</p>${s.map(row).join("")}`).join("");
  const done = guOk("estreno");
  return `${guTop()}<main class="gubody gul"><div class="guhd"><h1>${done ? "Tu caja ya está estrenada" : "Tu caja estará lista hoy"}</h1><p>${done ? "Puedes repasar cualquier paso cuando quieras." : "Unos 20 minutos en total. Puedes hacerlo por partes: lo que dejes queda aquí, en MENÚ › Configurar mi caja."}</p></div>
    <section class="gucard gusteps">${left}</section>
    <aside class="guside"><div class="gucard guluis"><div class="guwho">${guOrb}<b>Luis te acompaña</b></div><p>${done ? "¡Felicitaciones por tu caja! Si necesitas algo, búscame en la barra de abajo." : GU_SAY[nx] || ""}</p>${done ? "" : `<button class="gubtn" data-a="gustep" data-k="${nx}" data-enter>${nx === "estreno" ? "Ir al estreno" : "Empezar este paso"}<kbd>Enter</kbd></button>`}</div>
      <div class="gucard guhelp"><b>¿Prefieres que te ayude una persona?</b><p>Te llamamos por WhatsApp y lo dejamos listo juntos, en 15 minutos.</p><a class="gubtn sec" href="https://wa.me/${GU_WA}?text=${encodeURIComponent(`Hola, quiero ayuda para configurar mi caja (${DB.biz.name}).`)}" target="_blank" rel="noopener">Pedir ayuda por WhatsApp</a></div>
      ${done ? "" : `<p class="gunote">Hasta que estrenes, lo que vendas es de práctica y se borra al estrenar.</p>`}</aside></main>`;
}
function guVence() { const s = cloudLoad(); return s.vence ? "Plan mensual · vence el " + dmy(dkey(new Date(s.vence))) : "Plan mensual"; }

/* ---------- paso «Tu tienda»: tipo, nombre con el letrero en vivo, Yape y RUC ---------- */
function guTienda() {
  const m = TB_KIND.exec(String(DB.biz.name || "").trim()), def = DB.biz.name === "Mi negocio" ? "" : DB.biz.name;
  const kind = ui.guKind || (m ? GU_KINDS.find((k) => norm(k) === norm(m[1])) : "") || "Minimarket", name = ui.guName != null ? ui.guName : m ? m[2] : def;
  ui.guKind = kind;
  return `${guTop(`Paso 3 de ${GU_KEYS.length} · Tu tienda`)}<main class="gubody gut2"><div class="guform">${gateSteps(3)}<h1>¿Cómo se llama tu tienda?</h1><p class="gusub">Puedes cambiarlo después en Ajustes.</p>
    <div class="guchips" role="radiogroup" aria-label="Tipo de negocio">${GU_KINDS.map((k) => `<button role="radio" aria-checked="${k === kind}" class="${k === kind ? "on" : ""}" data-a="gukind" data-k="${k}">${k}</button>`).join("")}</div>
    <input class="guin" id="guname" value="${esc(name)}" placeholder="Ej: Don Lucho" maxlength="40" autocomplete="off" autofocus aria-label="Nombre de tu tienda">
    <div class="gusignw"><span>Así se verá tu letrero</span><div class="gusign"><i aria-hidden="true"></i><span id="gusignt"></span></div></div>
    <div class="gutwo"><label><span>Celular del Yape</span><input class="guin num" id="guyape" inputmode="numeric" value="${esc(DB.cfg.yapeNum || "")}" placeholder="999 999 999" maxlength="11"></label><label><span>RUC <em>(opcional)</em></span><input class="guin num" id="guruc" inputmode="numeric" value="${esc(DB.biz.ruc || "")}" placeholder="Para boletas y facturas" maxlength="11"></label></div>
    <button class="gubtn" data-a="gutienda" data-enter>Seguir: tus productos<kbd>Enter</kbd></button></div>
    <div class="gupic" aria-hidden="true"><img src="web/img/bodega-1280.webp" alt=""><div><b>¡Caja activada!</b><span>Ahora cuéntanos de tu tienda. Su nombre sale en el letrero de la caja y en tus tickets.</span></div></div></main>`;
}
function guSignUpd() {
  const t = $("#gusignt"), i = $("#guname"); if (!t || !i) return;
  ui.guName = i.value;
  const n = i.value.trim() || "Tu tienda", k = ui.guKind && ui.guKind !== "Otro" ? ui.guKind : "";
  t.innerHTML = (k ? `<small>${esc(k)}</small>` : "") + `<b>${esc(n)}</b>`;
}

/* ---------- paso «Tus productos»: 3 formas (como las 4 de Square, sin la foto por ahora) ---------- */
function guProd() {
  const n = DB.products.length;
  return `${guTop(`Paso 4 de ${GU_KEYS.length} · Tus productos`)}<main class="gubody"><div class="guhd"><h1>¿Cómo quieres subir tus productos?</h1><p>${n ? `Ya tienes <b>${n} productos</b>. Puedes sumar más de cualquiera de estas formas.` : "Elige lo que tengas a la mano. Siempre puedes agregar más después."}</p></div>
    <div class="guways">
      <button class="guway on" data-a="gutipica"><span class="guph2"><img data-foto="_v_arroz" alt=""></span><span><b>Empieza con una lista típica de bodega</b><small>Te armo ${GU_TIPICA.length} productos comunes de Lima con precios de referencia. Tú quitas lo que no vendes y corriges precios.</small><em>~1 minuto · sin internet</em></span><span class="gubd">Más rápido</span></button>
      <button class="guway" data-a="guexcel"><span class="guph2 txt">XLS</span><span><b>Copia desde tu Excel</b><small>De tu sistema anterior o tu lista de precios: copias las filas y las pegas. También sirve un archivo CSV.</small><em>~3 minutos</em></span></button>
      <button class="guway" data-a="gumanual"><span class="guph2 txt">+</span><span><b>Uno por uno</b><small>Escribe nombre y precio, y pasa el código por el lector en la ficha del producto.</small><em>a tu ritmo</em></span></button>
    </div>
    <div class="gucard guluis row">${guOrb}<p>${n ? `¡Bien! Con tus ${n} productos ya puedes vender. Lo que falte lo agregas cuando quieras.` : "Para empezar rápido te recomiendo la <b>lista típica</b>: los códigos de barras se aprenden solos, la primera vez que pases cada producto la caja te pregunta cuál es."}</p><button class="gubtn" data-a="${n ? "guprodok" : "gutipica"}" data-enter>${n ? "Seguir: tus equipos" : "Armar mi lista"}<kbd>Enter</kbd></button></div></main>`;
}
// Lista típica de una bodega/minimarket de Lima (dic 2026). Precios de REFERENCIA: el dueño los revisa. Sin costo: lo pone
// cuando quiera (Reportes ya avisa «lo vendido sin costo»). Sin códigos de barras: la caja los aprende al pasar cada uno.
const GU_TIPICA = `Inca Kola 500 ml|2.5|Bebidas;Coca Cola 500 ml|2.5|Bebidas;Inca Kola 1.5 L|6.5|Bebidas;Coca Cola 1.5 L|6.5|Bebidas;Inca Kola 3 L|11.5|Bebidas;Sprite 500 ml|2.5|Bebidas;Fanta 500 ml|2.5|Bebidas;Pepsi 500 ml|2|Bebidas;Guaraná 500 ml|2|Bebidas;Agua San Luis 625 ml|1.5|Bebidas;Agua Cielo 625 ml|1|Bebidas;Agua Cielo 2.5 L|3|Bebidas;Sporade 500 ml|2.5|Bebidas;Gatorade 500 ml|3.5|Bebidas;Frugos 1 L|4.5|Bebidas;Cifrut 500 ml|1.5|Bebidas;Pulp 315 ml|1.5|Bebidas;Volt 300 ml|1.5|Bebidas;Red Bull 250 ml|6.5|Bebidas;Cerveza Pilsen 630 ml|7|Bebidas;Cerveza Cristal 650 ml|6.5|Bebidas;Cerveza Cusqueña 620 ml|7.5|Bebidas;Cerveza Pilsen lata 355 ml|4.5|Bebidas;Chicha morada 1 L|4|Bebidas;Leche Gloria azul 400 g|4.3|Lácteos;Leche Ideal 400 g|3.6|Lácteos;Leche Pura Vida 395 g|3.2|Lácteos;Leche Gloria UHT 1 L|5.2|Lácteos;Yogurt Gloria 1 L|6.5|Lácteos;Yogurt Gloria 180 g|2.2|Lácteos;Mantequilla Gloria 90 g|4.5|Lácteos;Margarina Dorina 225 g|4.5|Lácteos;Queso fresco|22|Lácteos|kg;Leche condensada 393 g|6.5|Lácteos;Arroz a granel|4.2|Abarrotes|kg;Arroz Costeño 750 g|4.2|Abarrotes;Azúcar rubia|3.8|Abarrotes|kg;Azúcar blanca|4.3|Abarrotes|kg;Aceite Primor 1 L|10.5|Abarrotes;Aceite Cocinero 1 L|9.5|Abarrotes;Fideos Don Vittorio 500 g|3.5|Abarrotes;Tallarín Molitalia 500 g|3|Abarrotes;Fideo cabello de ángel 250 g|1.8|Abarrotes;Lentejas|7.5|Abarrotes|kg;Frejol canario|9|Abarrotes|kg;Garbanzos|8|Abarrotes|kg;Pallares|12|Abarrotes|kg;Quinua|12|Abarrotes|kg;Avena 3 Ositos 900 g|6.5|Abarrotes;Harina Blanca Flor 1 kg|5.5|Abarrotes;Sal Emsal 1 kg|1.5|Abarrotes;Atún Florida 170 g|6.5|Abarrotes;Atún Campomar 140 g|4.5|Abarrotes;Sardina en salsa 425 g|6|Abarrotes;Mayonesa Alacena 95 g|3.5|Abarrotes;Ketchup Alacena 95 g|2.8|Abarrotes;Sillao 160 ml|2|Abarrotes;Vinagre 625 ml|2.5|Abarrotes;Ajinomoto 100 g|3|Abarrotes;Comino sobre|0.5|Abarrotes;Orégano sobre|0.5|Abarrotes;Sazonador en sobre|0.5|Abarrotes;Cubitos de gallina x8|2|Abarrotes;Sopa instantánea 85 g|1.5|Abarrotes;Gelatina 150 g|2.5|Abarrotes;Mazamorra morada 150 g|3|Abarrotes;Café instantáneo 50 g|7.5|Abarrotes;Té filtrante x25|4.5|Abarrotes;Huevos|7.5|Abarrotes|kg;Pan francés|0.3|Panadería;Pan de yema|0.3|Panadería;Pan integral|0.4|Panadería;Galleta soda|1|Snacks;Galleta Casino|1|Snacks;Galleta Oreo|1.5|Snacks;Galleta Margarita|1|Snacks;Wafer|1|Snacks;Chocolate Sublime|1.5|Snacks;Chocolate Princesa|1.5|Snacks;Chocolate Triángulo|2|Snacks;Papas Lay's 42 g|2.5|Snacks;Doritos 45 g|2.5|Snacks;Chifles|1.5|Snacks;Maní salado|1.5|Snacks;Chicle|1.5|Snacks;Caramelos Halls|1|Snacks;Keke|2.5|Snacks;Detergente 500 g|5.5|Limpieza;Detergente 750 g|12|Limpieza;Jabón para ropa|4|Limpieza;Lejía 1 L|3.5|Limpieza;Lavavajilla 500 g|3.5|Limpieza;Desinfectante 900 ml|6.5|Limpieza;Papel higiénico x4|6|Limpieza;Papel higiénico x2|3|Limpieza;Papel toalla|3.5|Limpieza;Esponja|1.5|Limpieza;Bolsas de basura x10|3|Limpieza;Jabón de tocador 110 g|3.5|Cuidado personal;Champú sachet|1|Cuidado personal;Pasta dental 75 ml|5.5|Cuidado personal;Cepillo de dientes|3.5|Cuidado personal;Toallas higiénicas x10|5.5|Cuidado personal;Desodorante|9|Cuidado personal;Papa amarilla|4.5|Verduras|kg;Papa blanca|2.5|Verduras|kg;Cebolla roja|3|Verduras|kg;Tomate|3.5|Verduras|kg;Zanahoria|2.5|Verduras|kg;Ajo|12|Verduras|kg;Ají amarillo|8|Verduras|kg;Zapallo|3|Verduras|kg;Camote|2.5|Verduras|kg;Yuca|3|Verduras|kg;Choclo|1.5|Verduras;Lechuga|1.5|Verduras;Culantro atado|1|Verduras;Perejil atado|1|Verduras;Limón|4|Frutas|kg;Plátano de seda|3.5|Frutas|kg;Manzana|5.5|Frutas|kg;Mandarina|4|Frutas|kg;Naranja|3.5|Frutas|kg;Palta|10|Frutas|kg;Papaya|4|Frutas|kg;Piña|5|Frutas;Pollo|11|Carnes|kg;Menudencia de pollo|6.5|Carnes|kg;Hot dog de pollo x5|4.5|Carnes;Jamonada 100 g|2|Carnes;Cigarro|0.6|Otros;Fósforos|0.5|Otros;Velas|1|Otros;Pilas AA x2|2.5|Otros;Hielo bolsa|2|Otros`.split(";").map((x) => { const [name, price, cat, u] = x.split("|"); return { name, price: +price, cat, unit: u === "kg" ? "kg" : "u" }; });
function guTipica() {
  const off = ui.guOff || (ui.guOff = {}), cats = {};
  GU_TIPICA.forEach((x) => { cats[x.cat] = (cats[x.cat] || 0) + 1; });
  const have = new Set(DB.products.map((p) => norm(p.name))), pick = GU_TIPICA.filter((x) => !off[x.cat] && !have.has(norm(x.name)));
  const kg = pick.filter((x) => x.unit === "kg").length;
  const show = pick.slice(0, 7);
  return `${guTop(`Paso 4 de ${GU_KEYS.length} · Lista típica`)}<main class="gubody gutip"><div class="guhd"><h1>Tu lista típica de bodega</h1><p>Quita lo que no vendes tocando cada grupo. Después corriges precios en Productos.</p></div>
    <div class="guchips gucats">${Object.entries(cats).map(([c, n]) => `<button class="${off[c] ? "" : "on"}" data-a="gucat" data-c="${esc(c)}" aria-pressed="${!off[c]}">${esc(c)} <small>${n}</small></button>`).join("")}</div>
    <div class="gucard guluis guread">${guOrb}<div><p>Te armé <b>${pick.length} productos</b>${kg ? ` (${kg} por kilo)` : ""} en ${Object.keys(cats).filter((c) => !off[c]).length} grupos. Los precios son <b>de referencia</b> de Lima: revísalos. El costo lo pones cuando quieras para ver tu ganancia.</p>
      <table class="gutab"><thead><tr><th>Producto</th><th>Grupo</th><th>Precio S/</th></tr></thead><tbody>${show.map((x) => `<tr><td>${esc(x.name)}${x.unit === "kg" ? " <small>por kilo</small>" : ""}</td><td>${esc(x.cat)}</td><td class="num">${x.price.toFixed(2)}</td></tr>`).join("")}</tbody></table>${pick.length > show.length ? `<p class="gumore">… y ${pick.length - show.length} más</p>` : ""}</div></div>
    <div class="guact"><button class="gubtn sec" data-a="guprod">Volver</button><button class="gubtn" data-a="gutipok" data-enter ${pick.length ? "" : "disabled"}>Agregar los ${pick.length}<kbd>Enter</kbd></button></div></main>`;
}

/* ---------- paso «Equipos»: lector (lo detecta solo), impresora y balanza ---------- */
function guEquipos() {
  const r = ui.guScan, bal = scaleState.on;
  const scan = r ? `<div class="guscan ok"><span>✓</span><div><b>¡${r.fast ? "Tu lector funciona" : "Leí lo que escribiste"}!</b><code>${esc(r.code)}</code><small>${r.p ? esc(r.p.name) + " · " + money(r.p.price) : "Aún no está en tu caja: la primera vez que lo vendas, la caja te pregunta cuál es."}</small></div></div>`
    : `<div class="guscan"><span class="gubar" aria-hidden="true"></span><div><b>Esperando…</b><small>Pasa el código de barras de cualquier producto por tu lector.</small></div></div>`;
  return `${guTop(`Paso 5 de ${GU_KEYS.length} · Equipos`)}<main class="gubody"><div class="guhd"><h1>Probemos tus equipos</h1><p>Así sabes hoy, y no con un cliente esperando, que todo funciona.</p></div>
    <div class="gueq"><section class="gucard"><p class="gulb">Lector de códigos</p><h2>Pasa cualquier producto por tu lector</h2>${scan}
      <input id="guscanin" class="gusr" aria-label="Código leído" autocomplete="off" autofocus>
      <p class="guchk ${r ? "" : "w"}"><i>${r ? "✓" : "?"}</i>${r ? (r.fast ? "Leyó rápido y mandó «Enter» al final" : "Si lo escribiste a mano, prueba también con el lector") : "Si no pasa nada, revisa que el lector esté conectado"}</p>
      <p class="guchk ${bal ? "" : "w"}"><i>${bal ? "✓" : "?"}</i>Balanza: ${bal ? "conectada" : "no conectada"}${!bal && serialOk() ? `<button class="link" data-a="scaleconnect">Conectar</button>` : ""}</p></section>
    <section class="gucard"><p class="gulb">Impresora de tickets</p><h2>Imprime un ticket de prueba</h2><div class="guticket"><b>${esc((DB.biz.name || "Mi negocio").toUpperCase())}</b><span>TICKET DE PRUEBA</span><hr>Si lees esto, tu impresora está lista.<hr><span>${esc(DB.biz.foot || "¡Gracias por su compra!")}</span></div>
      <button class="gubtn sec" data-a="guprint">Imprimir ticket de prueba</button><p class="gusm">¿No tienes impresora? No pasa nada: el ticket también se manda por WhatsApp.</p></section></div>
    <div class="guact"><button class="gubtn sec" data-a="guprod">Volver</button><button class="gubtn" data-a="guequipok" data-enter>Seguir: tus cajeros<kbd>Enter</kbd></button></div></main>`;
}
// El lector «escribe» el código y aprieta Enter en menos de un tercio de segundo; a mano se tarda más.
function guScanKey(e) {
  const i = e.target; if (i.id !== "guscanin") return false;
  if (!i._t0) i._t0 = performance.now();
  if (e.key !== "Enter") return true;
  const code = i.value.trim(), ms = performance.now() - i._t0; i.value = ""; i._t0 = 0;
  if (!code) return false; // Enter sin código: aprieta el botón principal
  e.preventDefault();
  const f = codeFind(code);
  ui.guScan = { code, p: f ? f[0] : null, fast: ms < 400 && code.length >= 6 }; beep();
  guOpen("equipos"); return true;
}

/* ---------- Día de estreno: borra lo de práctica y abre la primera caja ---------- */
function guEstrenoHtml() {
  const kg = DB.products.filter((p) => p.unit === "kg").length, cats = new Set(DB.products.map((p) => p.cat).filter(Boolean)).size;
  const us = DB.users.filter((u) => u.on), ps = DB.sales.filter((s) => !s.void), tot = r2(ps.reduce((a, s) => a + s.total, 0));
  const li = (ok, t) => `<p class="guchk ${ok ? "" : "w"}"><i>${ok ? "✓" : "–"}</i>${t}</p>`;
  return `${guTop(`Paso 9 de ${GU_KEYS.length} · Día de estreno`)}<main class="gubody gues"><div class="guhd"><h1>¡Tu caja está lista para estrenar!</h1><p>Esto es lo que dejamos listo:</p></div>
    <section class="gucard"><div class="gulist">${li(DB.products.length, `<b>${DB.products.length} productos</b>${kg ? ` · ${kg} por kilo` : ""}${cats ? ` · ${cats} grupos` : ""}`)}${li(us.length > 1, `<b>${us.length} ${us.length === 1 ? "usuario" : "usuarios"}</b> · ${esc(us.map((u) => u.name).join(", "))}`)}${li(guOk("equipos"), "Lector e impresora probados")}${li(DB.cfg.yapeNum, DB.cfg.yapeNum ? `Yape al ${esc(DB.cfg.yapeNum)}` : "Sin número de Yape")}${li(guOk("practica"), guOk("practica") ? "Practicaste ventas" + (guOk("cierre") ? " y el cierre de caja" : "") : "Sin venta de práctica")}</div>
      ${ps.length || DB.moves.length || DB.shifts.length ? `<div class="guwarn"><b>Lo de práctica se borra:</b> ${ps.length} ${ps.length === 1 ? "venta" : "ventas"} (${money(tot)}), sus cajas y cierres. Tus reportes y tus números de ticket empiezan desde cero.</div>` : ""}</section>
    <section class="gucard guopen"><p class="gulb">Abre tu primera caja</p><h2>¿Con cuánto sencillo empiezas?</h2><label class="gumoney"><span>S/</span><input id="gusen" class="num" inputmode="decimal" value="${ui.guSen || ""}" placeholder="0.00" autofocus aria-label="Sencillo inicial"></label>
      <div class="guchips gusenc">${[20, 50, 100, 200].map((v) => `<button data-a="gusen" data-v="${v}">${v}</button>`).join("")}</div>
      <button class="gubtn go" data-a="guestreno" data-enter>Estrenar mi caja<kbd>Enter</kbd></button><p class="gusm">Luis sigue a la mano en la barra de abajo para lo que necesites.</p></section></main>`;
}
// Movimientos de stock que hizo la práctica (también los insumos de recetas; Codex, PR #18).
const GU_KXV = ["venta", "anulacion", "devolucion", "receta", "anulacion-receta", "devolucion-receta"];
function guEstreno() {
  // Una caja ya estrenada tiene ventas de verdad: nunca se vuelve a borrar nada (Codex, PR #18).
  if (guOk("estreno")) { toast("Tu caja ya está estrenada.", true); return guOpen("lista"); }
  const open = Math.max(0, r2(num(($("#gusen") || {}).value)));
  // Devuelve al stock lo que se movió vendiendo en práctica (ventas, anulaciones y devoluciones); lo demás (lo que
  // pusiste al crear o importar productos) se queda.
  const by = new Map(DB.products.map((p) => [p.id, p]));
  DB.kx.forEach((e) => { if (GU_KXV.includes(e.ty)) { const p = by.get(e.p); if (p && p.stock != null) p.stock = r3(p.stock - e.q); } });
  const n = DB.sales.length;
  DB.kx = DB.kx.filter((e) => !GU_KXV.includes(e.ty));
  DB.sales = []; DB.moves = []; DB.shifts = []; DB.closes = []; DB.periods = []; DB.prev = [];
  DB.seq = 0; DB.pseq = 0; DB.zseq = 0; DB.opening = {}; DB.counts = {};
  Object.values(DB.cfg.series || {}).forEach((s) => { s.n = 0; });
  DB.tickets = [newTicket(1)]; DB.cur = 0; DB.tseq = 1;
  const u = me() || DB.users[0];
  DB.shifts.push({ id: uid(), u: u.id, un: u.name, t0: Date.now(), d0: dkey(), open, t1: 0 });
  guSt().ok.estreno = Date.now();
  log("Estreno de la caja", `Se borró lo de práctica (${n} ${n === 1 ? "venta" : "ventas"}). Caja abierta con ${money(open)}.`);
  if (typeof soldReset === "function") soldReset();
  saveAll(); saveCart();
  guClose(); guBanner(); go("venta");
  toast(`¡Caja estrenada! Empezaste con ${money(open)}. ¡Buenas ventas!`);
}

/* ---------- Luis marca en la pantalla qué tocar (práctica y cierre) ---------- */
// Como los «coach marks» de Square/Shopify: se oscurece todo menos lo que hay que tocar y Luis explica al costado.
// Avanza solo cuando el cliente lo hace. Solo transform/opacity en lo que se mueve; revisa 4 veces por segundo y solo
// cambia la pantalla si algo cambió.
const GU_PRAC = [
  { sel: ".sbox, #q", t: "Pasa un producto por el lector, o escribe su nombre y aprieta <b>Enter</b>.", ok: () => DB.cart.items.length > 0 },
  { sel: ".paybox .pm.efectivo", t: "El cliente paga con billete: toca <b>Efectivo</b> o aprieta <b>F9</b>.", ok: () => modalOpen() && ui.mk === "pay" },
  { sel: "#modal .sheet", t: "Toca el billete con que te paga, o el botón azul si te da justo. La caja calcula el vuelto.", ok: (c) => DB.sales.length > c.n0 },
  { sel: ".paper.done, .sbox", t: "¡Vendido! La caja te dice cuánto vuelto dar. Aprieta <b>Enter</b> para seguir.", ok: () => !$(".paper.done"), wait: 1 },
  { sel: ".sbox, #q", t: "Ahora una venta con <b>Yape</b>: pasa otro producto.", ok: () => DB.cart.items.length > 0 },
  { sel: ".paybox .pm.yape", t: "Toca <b>Yape</b> o aprieta <b>F10</b>.", ok: () => modalOpen() && ui.mk === "pay" },
  { sel: "#modal .sheet", t: "Cuando te llegue el Yape al celular, toca <b>«Ya llegó el Yape»</b>.", ok: (c) => DB.sales.length > c.n0 + 1 }
];
const GU_CIERRE = [
  { sel: "[data-a=cerrardia]", t: "Al final del día toca <b>Cerrar caja del día</b>.", ok: () => modalOpen(), pre: () => { if (ui.tab !== "caja") go("caja"); } },
  { sel: "#modal .sheet", t: "Cuenta los billetes y monedas con <b>+</b> y <b>−</b>. La caja te dice si cuadra. Luego toca el botón azul.", ok: (c) => DB.closes.length > c.z0 || (!DB.shifts.some((s) => !s.t1) && DB.shifts.length > 0 && !modalOpen()) },
  { sel: "#modal .sheet", t: "¡Listo! Así se cierra cada día. Toca <b>Listo</b> para terminar.", ok: () => !modalOpen(), wait: 1 }
];
function guCoach(name) {
  guClose(); guBackOff();
  const steps = name === "cierre" ? GU_CIERRE : GU_PRAC;
  ui.gc = { name, steps, i: 0, n0: DB.sales.length, z0: DB.closes.length, key: "" };
  if (name === "practica" && ui.tab !== "venta") go("venta");
  let o = $("#gucoach");
  if (!o) { o = document.createElement("div"); o.id = "gucoach"; o.innerHTML = `<i></i><i></i><i></i><i></i><b class="gcring"></b><div class="gctip" role="status" aria-live="polite"><div class="gcrow">${guOrb}<div><p class="gcst"></p><p class="gctx"></p></div></div><div class="gcbt"><button data-a="gucoachskip">Salir de la práctica</button></div></div>`; document.body.appendChild(o); }
  clearInterval(ui.gcT); ui.gcT = setInterval(guCoachTick, 250); guCoachTick();
}
function guCoachEnd() { clearInterval(ui.gcT); ui.gcT = 0; const o = $("#gucoach"); if (o) o.remove(); ui.gc = null; }
function guCoachTick() {
  const c = ui.gc, o = $("#gucoach"); if (!c || !o) return guCoachEnd();
  let s = c.steps[c.i];
  if (s.pre && !c.pre) { c.pre = 1; s.pre(); }
  if (s.ok(c)) {
    c.i++; c.pre = 0;
    if (c.i >= c.steps.length) { guCoachEnd(); guMark(c.name); toast(c.name === "cierre" ? "¡Muy bien! Ya sabes cerrar tu caja." : "¡Muy bien! Ya sabes cobrar en efectivo y con Yape."); return guOpen("lista"); }
    s = c.steps[c.i];
  }
  const el = s.sel.split(",").map((x) => $(x.trim())).find((x) => x && x.offsetWidth);
  const W = innerWidth, H = innerHeight, r = el ? el.getBoundingClientRect() : null;
  const key = c.i + "|" + (r ? [r.left, r.top, r.width, r.height].map(Math.round).join(",") : "") + "|" + W + "x" + H;
  if (key === c.key) return; c.key = key;
  const [d1, d2, d3, d4] = o.querySelectorAll(":scope > i"), ring = o.querySelector(".gcring"), tip = o.querySelector(".gctip");
  o.querySelector(".gcst").textContent = `${c.name === "cierre" ? "Cierre de práctica" : "Venta de práctica"} · ${c.i + 1} de ${c.steps.length}`;
  o.querySelector(".gctx").innerHTML = s.t;
  if (!r) { [d1, d2, d3, d4].forEach((d) => (d.style.cssText = "display:none")); ring.style.display = "none"; tip.style.cssText = `left:${W / 2 - 170}px;top:${H / 2 - 60}px`; return; }
  const p = 6, x0 = Math.max(0, r.left - p), y0 = Math.max(0, r.top - p), x1 = Math.min(W, r.right + p), y1 = Math.min(H, r.bottom + p);
  const box = (d, l, t, w, h) => (d.style.cssText = `left:${l}px;top:${t}px;width:${Math.max(0, w)}px;height:${Math.max(0, h)}px`);
  box(d1, 0, 0, W, y0); box(d2, 0, y1, W, H - y1); box(d3, 0, y0, x0, y1 - y0); box(d4, x1, y0, W - x1, y1 - y0);
  ring.style.cssText = `display:block;left:${x0}px;top:${y0}px;width:${x1 - x0}px;height:${y1 - y0}px`;
  // Luis va donde haya más espacio: a la izquierda del objetivo, encima o debajo.
  const tw = 340, th = 170;
  let tl, tt;
  if (x0 > tw + 24) { tl = x0 - tw - 16; tt = Math.min(H - th - 12, Math.max(12, r.top + r.height / 2 - th / 2)); }
  else if (y0 > th + 24) { tl = Math.min(W - tw - 12, Math.max(12, r.left + r.width / 2 - tw / 2)); tt = y0 - th - 16; }
  else { tl = Math.min(W - tw - 12, Math.max(12, r.left)); tt = Math.min(H - th - 12, y1 + 16); }
  tip.style.cssText = `left:${tl}px;top:${tt}px`;
}

/* ---------- «Volver a la guía»: cuando un paso se hace en la caja misma (Excel, cajeros, uno por uno) ---------- */
function guBack(k, txt) {
  guClose(); ui.guBk = k;
  let b = $("#guback");
  if (!b) { b = document.createElement("button"); b.id = "guback"; b.dataset.a = "gubackok"; document.body.appendChild(b); }
  b.innerHTML = `<span class="guorb" aria-hidden="true"></span><span><b>${txt}</b><small>Toca aquí cuando termines</small></span><span class="gubk">✓ Listo, volver</span>`;
}
function guBackOff() { const b = $("#guback"); if (b) b.remove(); ui.guBk = ""; }

act({
  guopen: () => guOpen(guSt() && guSt().ok.tienda ? "lista" : "tienda"),
  guclose: () => guClose(),
  gulista: () => guOpen("lista"),
  guprod: () => guOpen("prod"),
  gustep: (el) => {
    const k = el.dataset.k;
    if (k === "tienda") return guOpen("tienda");
    if (k === "prod") return guOpen("prod");
    if (k === "equipos") { ui.guScan = null; return guOpen("equipos"); }
    if (k === "cajeros") { ui.atab = "usuarios"; go("aj"); return guBack("cajeros", "Crea a tus cajeros con su clave"); }
    if (k === "practica") return guCoach("practica");
    if (k === "cierre") { if (!DB.shifts.some((s) => !s.t1)) { toast("Primero haz la venta de práctica: la caja se abre sola con la primera venta.", true); return; } return guCoach("cierre"); }
    if (k === "estreno") { if (guOk("estreno")) return toast("Tu caja ya está estrenada.", true); return guOpen("estreno"); }
  },
  gukind: (el) => { ui.guKind = el.dataset.k; const i = $("#guname"); ui.guName = i ? i.value : ui.guName; guOpen("tienda"); const n = $("#guname"); if (n) { n.focus(); n.setSelectionRange(n.value.length, n.value.length); } },
  gutienda: () => {
    const name = ($("#guname").value || "").trim(); if (!name) { toast("Escribe el nombre de tu tienda", true); $("#guname").focus(); return; }
    const k = ui.guKind && ui.guKind !== "Otro" && !TB_KIND.test(name) ? ui.guKind + " " : "";
    DB.biz.name = (k + name).slice(0, 50);
    const y = ($("#guyape").value || "").replace(/\D/g, ""); if (y) DB.cfg.yapeNum = y;
    const r = ($("#guruc").value || "").replace(/\D/g, ""); DB.biz.ruc = r;
    ui.guKind = ""; ui.guName = null;
    guSt().ok.tienda = Date.now(); log("Configuración", `Tienda: ${DB.biz.name}`); save(); render(); guOpen("prod");
  },
  gutipica: () => guOpen("tipica"),
  gucat: (el) => { const c = el.dataset.c, o = ui.guOff || (ui.guOff = {}); o[c] = !o[c]; guOpen("tipica"); },
  gutipok: () => {
    const off = ui.guOff || {}, have = new Set(DB.products.map((p) => norm(p.name)));
    const pick = GU_TIPICA.filter((x) => !off[x.cat] && !have.has(norm(x.name)));
    pick.forEach((x) => DB.products.push({ id: uid(), name: x.name, price: x.price, cost: 0, stock: null, min: 0, cat: x.cat, code: "", unit: x.unit, pres: [], recipe: [], igv: true, img: "" }));
    log("Lista típica de bodega", `${pick.length} productos`); guMark("prod"); save(); render();
    toast(`Listo: ${pick.length} productos en tu caja`); guOpen("prod");
  },
  guexcel: () => { guBack("prod", "Pega tus productos desde Excel"); go("prod"); openImport(); },
  gumanual: () => { guBack("prod", "Crea tus productos uno por uno"); go("prod"); openProduct(); },
  guprodok: () => { guMark("prod"); ui.guScan = null; guOpen("equipos"); },
  guprint: () => printHtml(`<div class="tk"><div class="c b">${esc((DB.biz.name || "").toUpperCase())}</div><div class="c">TICKET DE PRUEBA</div><div class="hr"></div><div>Si lees esto, tu impresora está lista.</div><div class="hr"></div><div class="c">${esc(DB.biz.foot || "¡Gracias por su compra!")}</div></div>`),
  guequipok: () => { guMark("equipos"); ui.atab = "usuarios"; go("aj"); guBack("cajeros", "Crea a tus cajeros con su clave"); },
  gubackok: () => { const k = ui.guBk; guBackOff(); if (k === "cajeros" || k === "prod") { if (k !== "prod" || DB.products.length) guMark(k); } guOpen(k === "prod" ? "prod" : "lista"); },
  gucoachskip: () => { guCoachEnd(); guOpen("lista"); },
  gusen: (el) => { const i = $("#gusen"); if (i) { i.value = el.dataset.v; ui.guSen = el.dataset.v; i.focus(); } },
  guestreno: () => guEstreno()
});
// Teclado dentro de la guía: Enter aprieta el botón principal; Esc vuelve a la lista o la cierra. Lo demás no llega a la caja.
document.addEventListener("keydown", (e) => {
  const g = $("#guia"); if (!g || ui.locked) return; // el PIN siempre recibe sus teclas
  if (guScanKey(e)) { e.stopImmediatePropagation(); return; }
  if (e.key === "Escape") { e.preventDefault(); e.stopImmediatePropagation(); return ui.gu === "lista" ? guClose() : guOpen("lista"); }
  if (e.key === "Enter" && e.target.tagName !== "BUTTON" && e.target.tagName !== "A") { const b = g.querySelector("[data-enter]:not([disabled])"); if (b) { e.preventDefault(); e.stopImmediatePropagation(); b.click(); } return; }
  e.stopImmediatePropagation();
}, true);
document.addEventListener("input", (e) => {
  if (e.target.id === "guname") guSignUpd();
  else if (e.target.id === "gusen") ui.guSen = e.target.value;
  else if (e.target.id === "gcode") { const t = e.target, v = codeFmt(t.value); if (t.value !== v) { t.value = v; t.setSelectionRange(v.length, v.length); } }
});
// Las fotos de las tarjetas salen de fotos.js (llega después del arranque: si aún no está, se ponen cuando llega).
function guFotos() { const g = $("#guia"); if (!g) return; let falta = 0; g.querySelectorAll("img[data-foto]").forEach((i) => { if (i.src) return; const f = window.CF_FOTO && CF_FOTO[i.dataset.foto]; if (f) i.src = f; else falta = 1; }); if (falta) setTimeout(guFotos, 800); }
