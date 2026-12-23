/* ===================== 40 · PRODUCTOS E INVENTARIO ===================== */
let lowMemo = { v: -1, l: [] };
const lowItems = () => { if (lowMemo.v !== DBV) lowMemo = { v: DBV, l: DB.products.filter((p) => p.stock != null && p.stock <= (p.min || 0)).sort((a, b) => a.stock - b.stock || cmpEs(a.name, b.name)) }; return lowMemo.l.slice(); };
// Todos los productos por nombre (para listas y selects); se rehace solo cuando cambia algo.
let pbnMemo = { v: -1, l: [] };
const prodsByName = () => { if (pbnMemo.v !== DBV) { const d = DB.products.map((p) => [norm(p.name), p]); d.sort((a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0)); pbnMemo = { v: DBV, l: d.map((x) => x[1]) }; } return pbnMemo.l; };
// Por vencer (hasta n días, ya vencidos incluidos) y sin mover (con stock y sin movimiento hace n días o más).
const daysTo = (d) => Math.round((pk(d) - pk(dkey())) / 864e5);
let expMemo = { k: "", l: [] };
const expItems = (n = 7) => { const k = DBV + "|" + n + "|" + dkey(); if (expMemo.k !== k) expMemo = { k, l: expItemsCalc(n) }; return expMemo.l.slice(); };
const expItemsCalc = (n) => DB.products.filter((p) => p.exp && (p.stock == null || p.stock > 0) && daysTo(p.exp) <= n).sort((a, b) => a.exp.localeCompare(b.exp) || cmpEs(a.name, b.name));
const expTxt = (p) => { const d = daysTo(p.exp); return d < 0 ? `Vencido hace ${-d} ${d === -1 ? "día" : "días"}` : d === 0 ? "Vence hoy" : d === 1 ? "Vence mañana" : `Vence en ${d} días`; };
let kxLast = { v: -1 };
const idleItems = (n = 30) => {
  if (kxLast.v !== DBV || kxLast.n !== DB.kx.length) { const m = {}; DB.kx.forEach((x) => { if (x.t > (m[x.p] || 0)) m[x.p] = x.t; }); kxLast = { v: DBV, n: DB.kx.length, m }; }
  const last = kxLast.m;
  const lim = Date.now() - n * 864e5;
  return DB.products.filter((p) => p.stock > 0 && last[p.id] && last[p.id] < lim).map((p) => ({ p, days: Math.floor((Date.now() - last[p.id]) / 864e5), val: r2(p.stock * costOf(p)) })).sort((a, b) => b.val - a.val || b.days - a.days);
};
// Pedido por proveedor: agrupa lo que se está acabando según el proveedor de cada producto.
function lowGroups() {
  const g = new Map();
  lowItems().forEach((p) => { const s = p.sup && typeof supp === "function" ? supp(p.sup) : null, k = s ? s.id : ""; if (!g.has(k)) g.set(k, { s, l: [] }); g.get(k).l.push(p); });
  return [...g.values()].sort((a, b) => (a.s ? 0 : 1) - (b.s ? 0 : 1) || (a.s ? cmpEs(a.s.name, b.s.name) : 0));
}
const waNum = (t) => { const d = String(t || "").replace(/\D/g, ""); return d.length >= 9 ? "51" + d.slice(-9) : ""; };
const suggest = (p) => Math.max(1, Math.ceil(Math.max((p.min || 0) * 2 - p.stock, p.min || 1)));
VIEWS.prod = function viewProducts(v) {
  const low = lowItems(), nExp = expItems().length, nIdle = idleItems().length;
  const T = [["lista", "Inventario"], ["low", `Por reponer${low.length ? ` (${low.length})` : ""}`], ["exp", `Por vencer${nExp ? ` (${nExp})` : ""}`], ["idle", `Sin mover${nIdle ? ` (${nIdle})` : ""}`], ["kx", "Movimientos (kardex)"]];
  v.innerHTML = `<div class="ph"><h1>Productos</h1><div class="row wrap">
      <button class="btn sec sm" data-a="prodmas">Más</button>${can("precios") ? `<button class="btn sm" data-a="pnew">+ Nuevo producto</button>` : ""}</div></div>
    <div class="seg tabs2">${T.map(([k, l]) => `<button class="${ui.ptab === k ? "on" : ""}" data-a="ptab" data-t="${k}">${l}</button>`).join("")}</div>
    <div id="pbody"></div>`;
  // La pestaña elegida se centra cuando ya está todo pintado (antes forzaba a medir la pantalla a medio dibujar).
  requestAnimationFrame(() => { const on = $(".tabs2 .on"), t = on && on.parentNode; if (on && t && t.scrollWidth > t.clientWidth + 1) on.scrollIntoView({ inline: "center", block: "nearest" }); });
  if (ui.ptab === "kx") return paintKardex();
  if (ui.ptab === "low") return paintLow();
  if (ui.ptab === "exp") return paintExp();
  if (ui.ptab === "idle") return paintIdle();
  $("#pbody").innerHTML = `<div class="sumrow">${prodSum(low)}</div>
    <label class="mksr"><input class="inp" id="pq" type="search" placeholder="Buscar por nombre, categoría o código (↑ ↓ y Enter)" style="margin-bottom:12px" value="${esc(ui.pq)}"></label>
    ${mkHead("mk-prod", ["Código", "Producto", "Categoría", "Stock", "Precio S/"])}<div class="list" id="plist"></div>`;
  paintPList();
};
let valMemo = { v: -1, x: 0 };
const invVal = () => { if (valMemo.v !== DBV) valMemo = { v: DBV, x: r2(DB.products.reduce((a, p) => a + Math.max(0, p.stock || 0) * costOf(p), 0)) }; return valMemo.x; };
// Sin «Inventario al costo» (David, 8 dic 2026: «es innecesario»): la 3.ª casilla es Categorías para todos.
function prodSum(low) {
  low = low || lowItems();
  return `<div class="sum"><b>${DB.products.length}</b><span>Productos</span></div><button class="sum lowbtn ${low.length ? "warn" : ""}" data-a="ptab" data-t="low"><b>${low.length}</b><span>Stock bajo · ver</span></button><div class="sum"><b>${[...new Set(DB.products.map((p) => p.cat).filter(Boolean))].length}</b><span>Categorías</span></div>`;
}
// Una fila de la lista de Productos (también se usa para cambiar solo esa fila al guardar).
function pRow(p) {
  const kgp = p.unit === "kg", tag = (p.stock == null ? "" : p.stock <= 0 ? `<span class="tag out">Agotado</span>` : p.stock <= (p.min || 0) ? `<span class="tag low">Stock bajo</span>` : "") + (p.exp && (p.stock == null || p.stock > 0) && daysTo(p.exp) <= 7 ? ` <span class="tag ${daysTo(p.exp) < 0 ? "out" : "low"}">${expTxt(p)}</span>` : "");
  // Columnas de la tabla (12-marco): solo se ven en PC con tema claro; en celular y oscuro sigue el nombre con su detalle debajo.
  const cols = mkC("cod num", esc(p.code || "—")) + mkC("cat", esc(p.cat || "Sin categoría")) + mkC("stk num" + (p.stock != null && p.stock <= 0 ? " bad" : p.stock != null && p.stock <= (p.min || 0) ? " low" : ""), p.stock == null ? "—" : fmtQ(p.stock) + (kgp ? " kg" : "")) + mkC("pre num", money(p.price).replace("S/ ", "") + (kgp ? "<i>/kg</i>" : ""));
  const extra = [p.cat || "Sin categoría", p.code ? "Cód. " + p.code : "", p.on === false ? "Oculto en venta" : ""].filter(Boolean).join(" · ");
  return `<button class="it" data-a="pedit" data-id="${p.id}"><span class="iti" style="--tint:${tintOf(p)}">${pimg(p, "lim")}</span><div class="t"><b>${esc(p.name)}${p.fav ? " ★" : ""}</b><small>${esc(extra)}</small> ${tag}</div><div class="v num">${money(p.price)}${kgp ? " /kg" : ""}<small>${p.stock == null ? "Sin control" : fmtQ(p.stock) + (kgp ? " kg" : " und.")}</small></div>${cols}</button>`;
}
function paintPList() {
  const el = $("#plist"); if (!el) return;
  if (!DB.products.length) { el.innerHTML = `<div class="empty"><h2>Inventario vacío</h2><p>Agrega tu primer producto, impórtalos desde Excel o carga ejemplos para probar.</p><button class="btn sec" data-a="sample">Cargar ejemplos</button></div>`; return; }
  const q = norm(ui.pq), raw = ui.pq || "";
  // También por códigos de barras aprendidos (p.bar); el código exacto (lo que manda el lector) sale primero.
  const cod = raw.trim(), exact = (p) => !!cod && (p.code === cod || (p.bar || []).includes(cod) || (p.pres || []).some((x) => x.code === cod));
  const isLow = (p) => p.stock != null && p.stock <= (p.min || 0);
  let list;
  if (!q && !cod) list = prodsByName().filter(isLow).concat(prodsByName().filter((p) => !isLow(p)));
  else {
    const d = DB.products.filter((p) => !q || nameCatHit(p.name, p.cat, q) || (p.code || "").includes(cod) || (p.bar || []).some((b) => String(b).includes(cod)) || (p.pres || []).some((x) => (x.code || "").includes(cod)))
      .map((p) => [p, exact(p) ? 0 : 1, q ? nameRank(p.name, q) : 0, isLow(p) ? 0 : 1, norm(p.name)]);
    d.sort((a, b) => a[1] - b[1] || a[2] - b[2] || a[3] - b[3] || (a[4] < b[4] ? -1 : a[4] > b[4] ? 1 : 0));
    list = d.map((x) => x[0]);
  }
  el.innerHTML = list.slice(0, 120).map(pRow).join("") + (list.length > 120 ? `<p class="muted">Mostrando 120 de ${list.length}. Busca para encontrar el resto.</p>` : "") || `<div class="empty"><p>Nada coincide con tu búsqueda.</p></div>`;
  // Con algo escrito, el primero queda marcado: Enter lo abre; ↑ ↓ se mueven.
  ui.psel = q ? 0 : -1; pselMark();
}
function pselMark() { const it = document.querySelectorAll("#plist .it"); it.forEach((b, i) => b.classList.toggle("sel", i === ui.psel)); if (it[ui.psel] && ui.psel > 0) it[ui.psel].scrollIntoView({ block: "nearest" }); }

/* ---------- ficha del producto ---------- */
function openProduct(id) {
  const p = id ? prod(id) : null;
  if (p && !can("precios")) return productInfo(p);
  const base = p ? JSON.parse(JSON.stringify(p)) : { id: "", name: "", price: "", cost: "", stock: "", min: 5, cat: ui.cat && !ui.cat.startsWith("__") ? ui.cat : "", code: "", unit: "u", pres: [], recipe: [], igv: true, img: "", fav: false, color: "", on: true };
  base.mq = base.mayor ? base.mayor.q : ""; base.mp = base.mayor ? base.mayor.p : ""; base.sup = base.sup || ""; base.exp = base.exp || ""; base.op = base.oferta ? base.oferta.p : ""; base.oh = base.oferta ? base.oferta.hasta || "" : "";
  base.mkp = base.mk ? base.mk.pk : ""; base.mkc = base.mk ? base.mk.ck : "";
  ui.pe = { id: id || "", d: base, stock0: p ? p.stock : null };
  ui.peTab = "";
  paintPE();
}
function readPE() {
  const d = ui.pe && ui.pe.d; if (!d || !$("#pe")) return;
  $$("#pe [data-f]").forEach((el) => { const k = el.dataset.f; d[k] = el.type === "checkbox" ? el.checked : el.value; });
  d.pres = $$("#pe .prow").map((r) => ({ id: r.dataset.id, name: $("[data-pf=name]", r).value.trim(), f: num($("[data-pf=f]", r).value), price: num($("[data-pf=price]", r).value), code: $("[data-pf=code]", r).value.trim() }));
  d.recipe = $$("#pe .rrow").map((r) => ({ id: $("[data-rf=id]", r).value, qty: num($("[data-rf=qty]", r).value) }));
}
// Cobro por monto: lo que cuesta cada unidad (S/ 0.10 de pollo) sale del precio y el costo del kilo.
const pemkOk = (d) => d.unit !== "kg" && num(d.mkp) > 0 && num(d.mkc) > 0;
const pemkCost = (d) => r4(num(d.price) * num(d.mkc) / num(d.mkp));
function pemkTxt(d) {
  if (!pemkOk(d)) return "";
  const pk = num(d.mkp), ck = num(d.mkc), g = r2(pk - ck), pct = Math.round((g / pk) * 1000) / 10;
  return `Cada ${money(num(d.price))} te cuesta S/ ${pemkCost(d).toFixed(4)} · ganas ${money(g)} por kilo (${String(pct).replace(".", ",")} %)`;
}
function pemkUpd() {
  readPE(); const d = ui.pe && ui.pe.d; if (!d) return;
  const h = $("#pmkh"); if (h) h.textContent = pemkTxt(d);
  const c = $("#pecost"); if (c && pemkOk(d)) { c.value = pemkCost(d).toFixed(4); c.readOnly = true; }
}
function paintPE() {
  const { id, d } = ui.pe, cats = [...new Set(DB.products.map((x) => x.cat).filter(Boolean))].sort();
  const kg = d.unit === "kg", others = prodsByName().filter((x) => x.id !== id);
  const imgMode = d.img && d.img.startsWith("data:") ? "Tu foto" : d.img && d.img.startsWith("foto:") ? "Foto elegida" : d.img && d.img.startsWith("lib:") ? "Ilustración elegida" : "Automática por nombre";
  // Ficha «precio arriba» (opción 4 elegida por David, 23 oct 2026): adelante lo principal en grande (precio, costo, nombre,
  // categoría, se vende, código y stock); lo demás en 4 botones de arriba que abren su parte (ui.peTab, se recuerda al repintar).
  const tab = ui.peTab || "", hasOfe = !!(d.mq || d.sup || d.exp || d.op || d.mkp), nPres = (d.pres || []).length, nRec = (d.recipe || []).length;
  const OPI = { foto: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="12" cy="12" r="3.5"/></svg>', ofe: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8.5" r="1.5"/></svg>', pres: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V4h8v3"/></svg>', rec: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3h12v18H6zM9 8h6M9 12h6M9 16h4"/></svg>' };
  const opb = (k, t, badge) => `<button type="button" class="${tab === k ? "on" : ""}" data-a="petab" data-p="${k}" aria-expanded="${tab === k}">${OPI[k]}<span>${t}</span>${badge ? `<i class="opn">${badge}</i>` : ""}</button>`;
  const opp = (k, t, html) => `<div class="oppanel ${tab === k ? "on" : ""}" data-p="${k}"><div class="ophead"><b>${t}</b><button type="button" class="opx" data-a="petab" data-p="${k}">Cerrar</button></div>${html}</div>`;
  openModal(`<div id="pe" class="pe4"><h2>${id ? "Editar producto" : "Nuevo producto"}</h2>
    <div class="opbar">${opb("foto", "Foto y color")}${opb("ofe", "Oferta y más", hasOfe ? "•" : "")}${opb("pres", "Presentaciones", nPres || "")}${opb("rec", "Receta", nRec || "")}</div>
    ${opp("foto", "Foto y color", `
    <div class="pe-top">
      <div class="pe-img k-${imgKind(d)}" style="--cc:${tintOf(d)}">${pimg(d, "big")}<span class="prc num"><i>S/</i>${num(d.price || 0).toFixed(2)}</span><small>${imgMode}</small></div>
      <div class="pe-imgb"><button class="btn sec sm" data-a="imgpick">Elegir imagen</button><label class="btn sec sm">${svg("cam", "bi")}Tomar foto<input type="file" accept="image/*" capture="environment" data-in="pphoto" hidden></label>${d.img ? `<button class="link" data-a="imgauto">Usar automática</button>` : ""}
        <span class="cl-l">Color de la cartulina del precio</span>
        <div class="colors" role="group" aria-label="Color de la cartulina">${["", ...CARDS].map((c, i) => `<button class="sw ${(d.color || "").toUpperCase() === c ? "on" : ""}" data-a="pcolor" data-c="${c}" style="background:${c || "transparent"}" title="${c ? CARDNAME[i - 1] : "Automático según la categoría"}" aria-label="${c ? CARDNAME[i - 1] : "Automático"}">${c ? "" : "A"}</button>`).join("")}</div></div>
    </div>`)}
    ${opp("ofe", "Oferta y más", `
    <div class="two"><label class="fld"><span>Precio de oferta (S/)</span><input class="inp num" data-f="op" inputmode="decimal" value="${esc(d.op)}" placeholder="Ej: 2.50"></label>
      <label class="fld"><span>Oferta hasta (opcional)</span><input class="inp" type="date" data-f="oh" value="${esc(d.oh)}"></label></div>
    <div class="two"><label class="fld"><span>Precio por mayor: desde${kg ? " (kg)" : " (unidades)"}</span><input class="inp num" data-f="mq" inputmode="decimal" value="${esc(d.mq)}" placeholder="Ej: 12"></label>
      <label class="fld"><span>Cada ${kg ? "kilo" : "una"} cuesta (S/)</span><input class="inp num" data-f="mp" inputmode="decimal" value="${esc(d.mp)}" placeholder="Ej: 0.80"></label></div>
    <div class="two"><label class="fld"><span>Proveedor</span><select class="inp" data-f="sup"><option value="">Sin proveedor</option>${DB.supp.slice().sort((a, b) => cmpEs(a.name, b.name)).map((s) => `<option value="${s.id}" ${s.id === d.sup ? "selected" : ""}>${esc(s.name)}</option>`).join("")}</select></label>
      <label class="fld"><span>Fecha de vencimiento</span><input class="inp" type="date" data-f="exp" value="${esc(d.exp)}"></label></div>
    <div class="two"><label class="fld"><span>Avisar si baja de</span><input class="inp num" data-f="min" inputmode="decimal" value="${esc(d.min)}"></label>
      <div class="checks"><label class="ck"><input type="checkbox" data-f="igv" ${d.igv !== false ? "checked" : ""}> Afecto a IGV</label><label class="ck"><input type="checkbox" data-f="fav" ${d.fav ? "checked" : ""}> Favorito (sale primero)</label><label class="ck"><input type="checkbox" data-f="on" ${d.on !== false ? "checked" : ""}> Mostrar en venta</label></div></div>
    ${kg ? "" : `<div class="pmk"><b>¿Lo cobras por monto?</b> <span class="muted">Como el pollo: «54*00» cobra 54 × S/ ${num(d.price || 0).toFixed(2)}. Pon el precio y el costo del kilo y la caja calcula tu ganancia.</span></div>
    <div class="two"><label class="fld"><span>Precio del kilo (S/)</span><input class="inp num" data-f="mkp" data-in="pemk" inputmode="decimal" value="${esc(d.mkp)}" placeholder="Ej: 10.80"></label>
      <label class="fld"><span>Costo del kilo (S/)</span><input class="inp num" data-f="mkc" data-in="pemk" inputmode="decimal" value="${esc(d.mkc)}" placeholder="Ej: 8.80"></label></div>
    <p class="muted pmkh" id="pmkh">${pemkTxt(d)}</p>`}`)}
    ${opp("pres", "Presentaciones", `
      <div class="prows">${(d.pres || []).map((x) => `<div class="prow" data-id="${x.id}"><input class="inp" data-pf="name" value="${esc(x.name)}" placeholder="Paquete x6"><input class="inp num" data-pf="f" inputmode="decimal" value="${esc(x.f || "")}" placeholder="${kg ? "kg" : "Unid."}" title="${kg ? "Kilos" : "Unidades"} que contiene"><input class="inp num" data-pf="price" inputmode="decimal" value="${esc(x.price || "")}" placeholder="Precio"><input class="inp" data-pf="code" value="${esc(x.code || "")}" placeholder="Código"><button class="x" data-a="presdel" data-id="${x.id}" aria-label="Quitar">✕</button></div>`).join("")}</div>
      <button class="btn sec sm" data-a="presadd">+ Agregar presentación</button>`)}
    ${opp("rec", "Receta o insumos", `
      <div class="prows">${(d.recipe || []).map((x, i) => tab !== "rec" ? `<div class="rrow" hidden><input type="hidden" data-rf="id" value="${esc(x.id)}"><input type="hidden" data-rf="qty" value="${esc(x.qty == null ? "" : x.qty)}"></div>` : `<div class="rrow"><select class="inp" data-rf="id">${others.map((o) => `<option value="${o.id}" ${o.id === x.id ? "selected" : ""}>${esc(o.name)}${o.unit === "kg" ? " (kg)" : ""}</option>`).join("")}</select><input class="inp num" data-rf="qty" inputmode="decimal" value="${esc(x.qty || "")}" placeholder="Cantidad"><button class="x" data-a="recdel" data-i="${i}" aria-label="Quitar">✕</button></div>`).join("")}</div>
      ${others.length ? `<button class="btn sec sm" data-a="recadd">+ Agregar insumo</button>` : `<p class="muted">Primero crea los insumos como productos.</p>`}`)}
    <div class="pe-main">
    <div class="tiles"><label class="fld"><span>Precio de venta${kg ? " (por kilo)" : ""}</span><input class="inp num" data-f="price" inputmode="decimal" value="${esc(d.price === "" || d.price == null || isNaN(+d.price) ? d.price : num(d.price).toFixed(2))}" placeholder="0.00"></label>
      ${pemkOk(d) ? `<label class="fld"><span>Costo (lo calcula la caja)</span><input class="inp num" data-f="cost" id="pecost" readonly value="${pemkCost(d).toFixed(4)}" title="Se calcula con el precio y el costo del kilo (Oferta y más)"></label></div>` : `<label class="fld"><span>Costo${kg ? " (por kilo)" : ""}</span><input class="inp num" data-f="cost" id="pecost" inputmode="decimal" value="${esc(d.cost === "" || d.cost == null || isNaN(+d.cost) ? d.cost : num(d.cost).toFixed(2))}" placeholder="${(d.recipe || []).length ? "De la receta" : "Opcional"}"></label></div>`}
    <label class="fld"><span>Nombre</span><input class="inp" data-f="name" value="${esc(d.name)}" ${id ? "" : "autofocus"} autocomplete="off" maxlength="60" placeholder="Ej: Tomate italiano"></label>
    <div class="two"><label class="fld"><span>Categoría</span><input class="inp" data-f="cat" list="catlist" value="${esc(d.cat)}" placeholder="Verduras, Bebidas..."><datalist id="catlist">${cats.map((c) => `<option value="${esc(c)}">`).join("")}</datalist></label>
      <div class="fld"><span>Se vende</span><input type="hidden" data-f="unit" value="${kg ? "kg" : "u"}"><div class="useg" role="group" aria-label="Se vende"><button type="button" class="${!kg ? "on" : ""}" data-a="punit" data-v="u" aria-pressed="${!kg}">Por unidad</button><button type="button" class="${kg ? "on" : ""}" data-a="punit" data-v="kg" aria-pressed="${kg}">Por kilo</button></div></div></div>
    <div class="two"><label class="fld"><span>Código de barras</span><span class="codein"><input class="inp" data-f="code" value="${esc(d.code)}" placeholder="Ej: ${nextCode()}" autocomplete="off"><button type="button" class="scanb" data-a="camcode" title="Leer el código con la cámara" aria-label="Leer el código con la cámara">${svg("scan")}</button></span></label>
      <label class="fld"><span>Stock (cuántos hay)${kg ? " en kg" : ""}</span><input class="inp num" data-f="stock" inputmode="decimal" value="${d.stock == null ? "" : esc(d.stock)}" placeholder="Vacío = sin control"></label></div>
    </div>
    <div class="btns h"><button class="btn sec" data-a="close">Cancelar</button><button class="btn" data-enter data-a="psave">Guardar</button></div>
    ${id ? `<div class="btns three"><button class="btn sec sm" data-a="restock" data-id="${id}">Ingreso de mercadería</button><button class="btn sec sm" data-a="kxof" data-id="${id}">Ver movimientos</button><button class="btn red sec sm" data-a="pdel" data-id="${id}">Eliminar</button></div>` : ""}</div>`, "wide");
  ui.mk = "pe";
}
function productInfo(p) {
  openModal(`<div class="qhead">${pimg(p, "qimg")}<div><h2>${esc(p.name)}</h2><p class="muted">${esc(p.cat || "")} ${p.code ? "· Cód. " + esc(p.code) : ""}</p></div></div>
    <div class="kv"><span>Precio</span><b class="num">${money(p.price)}${p.unit === "kg" ? " /kg" : ""}</b></div>
    <div class="kv"><span>Stock</span><b class="num">${p.stock == null ? "Sin control" : fmtQ(p.stock)}</b></div>
    ${(p.pres || []).map((x) => `<div class="kv"><span>${esc(x.name)}</span><b class="num">${money(x.price)}</b></div>`).join("")}
    <div class="btns h"><button class="btn sec" data-a="close">Cerrar</button>${can("stock") ? `<button class="btn" data-a="restock" data-id="${p.id}">Ingreso de mercadería</button>` : ""}</div>`);
}
function saveProduct() {
  readPE();
  const { id, d } = ui.pe, name = String(d.name).trim(), price = r2(num(d.price));
  if (!name) return toast("Escribe el nombre del producto");
  if (!(price > 0)) return toast("Pon un precio mayor a 0");
  const code = String(d.code).trim();
  const codes = new Map(); DB.products.filter((x) => x.id !== id).forEach((x) => { if (x.code) codes.set(x.code, x.name); (x.pres || []).forEach((y) => { if (y.code) codes.set(y.code, x.name); }); });
  if (code && codes.has(code)) return toast(`El código ${code} ya lo usa «${codes.get(code)}»`);
  const pres = (d.pres || []).filter((x) => x.name || x.price || x.code);
  for (const x of pres) {
    if (!x.name || !(x.f > 0) || !(x.price > 0)) return toast("Cada presentación necesita nombre, cantidad y precio");
    if (x.code && (codes.has(x.code) || x.code === code || pres.filter((y) => y.code === x.code).length > 1)) return toast(`El código ${x.code} está repetido`);
    x.id = x.id || uid(); x.f = r3(x.f); x.price = r2(x.price);
  }
  const recipe = (d.recipe || []).filter((x) => x.id && x.qty > 0).map((x) => ({ id: x.id, qty: r3(x.qty) }));
  const stockStr = String(d.stock ?? "").trim(), stock = stockStr === "" ? null : r3(num(stockStr));
  const mq = String(d.mq ?? "").trim(), mp = String(d.mp ?? "").trim();
  if ((mq || mp) && !(num(mq) >= 2 && num(mp) > 0)) return toast("Precio por mayor: escribe desde cuánto (2 o más) y el precio de cada uno");
  if (mq && num(mp) >= price) return toast("El precio por mayor debe ser menor al precio normal");
  const op = String(d.op ?? "").trim();
  if (op && !(num(op) > 0 && num(op) < price)) return toast("El precio de oferta debe ser menor al precio normal");
  if (d.oh && !op) return toast("Pon el precio de oferta o quita la fecha");
  const mkp = String(d.mkp ?? "").trim(), mkc = String(d.mkc ?? "").trim();
  if (d.unit !== "kg" && (mkp || mkc) && !(num(mkp) > 0 && num(mkc) > 0)) return toast("Cobro por monto: pon el precio y el costo del kilo");
  const mk = d.unit !== "kg" && mkp ? { pk: r2(num(mkp)), ck: r2(num(mkc)) } : null;
  const oferta = op ? { p: r2(num(op)), hasta: d.oh || "" } : null;
  const mayor = mq ? { q: r3(num(mq)), p: r2(num(mp)) } : null;
  const data = { mayor, oferta, mk, sup: d.sup || "", exp: d.exp || "", name, price, cost: mk ? r4(price * mk.ck / mk.pk) : r2(num(d.cost)), min: Math.max(0, r3(num(d.min))), cat: String(d.cat || "").trim(), code, unit: d.unit === "kg" ? "kg" : "u", pres, recipe, igv: !!d.igv, fav: !!d.fav, on: !!d.on, img: d.img || "", color: d.color || "" };
  const apply = () => {
    let p = id ? prod(id) : null;
    if (p) {
      const old = p.stock;
      if (p.price !== data.price) log("Cambio de precio", `${p.name}: ${money(p.price)} → ${money(data.price)}`);
      Object.assign(p, data);
      if (stock === null) p.stock = null;
      else if (old == null) { p.stock = 0; stockAdd(p, stock, "inicial", "Ficha del producto"); if (!stock) p.stock = 0; }
      else if (stock !== old) { stockAdd(p, r3(stock - old), "ajuste", "Editado en la ficha"); }
    } else {
      p = Object.assign({ id: uid(), stock: null }, data); DB.products.push(p);
      if (stock !== null) { p.stock = 0; stockAdd(p, stock, "inicial", "Producto nuevo"); p.stock = stock; }
      log("Producto creado", p.name);
    }
    ui.pe = null; save(); closeModal(); toast("Producto guardado");
    const row = id && ui.tab === "prod" && $(`#plist .it[data-id="${id}"]`), sum = $("#pbody .sumrow");
    if (row) {
      // Solo cambia lo que cambió: la foto se queda tal cual (si se vuelve a crear, parpadea un instante).
      const t = document.createElement("template"); t.innerHTML = pRow(p); const nw = t.content.firstElementChild;
      const oi = $(".iti", row), ni = $(".iti", nw);
      if (oi && ni && oi.outerHTML === ni.outerHTML) { ["t", "v"].forEach((c) => { const a = $("." + c, row), b = $("." + c, nw); if (a && b && a.innerHTML !== b.innerHTML) a.innerHTML = b.innerHTML; });
        const nc = $$(".mkc", nw); $$(".mkc", row).forEach((a, i) => { const b = nc[i]; if (b && a.outerHTML !== b.outerHTML) a.replaceWith(b); }); }
      else row.replaceWith(nw);
      if (sum) sum.innerHTML = prodSum(); pselMark();
      const q = $("#pq"); if (q && DESK()) { q.focus(); if (q.value) q.select(); }
    } else render();
  };
  const p0 = id ? prod(id) : null;
  if (p0 && stock !== p0.stock && !can("stock")) return need("stock", apply, "Cambiar el stock de " + name);
  apply();
}
function imgPicker() {
  readPE();
  const F = FOTO(), I = window.CF_IMG || {};
  const fk = Object.keys(F).filter((k) => k[0] !== "_"), ik = Object.keys(I);
  const ok = (q, k) => !q || norm(IMGNAME[k] || k).includes(norm(q));
  const cell = (pre, k, src) => `<button class="imgc ${pre}" data-a="imgset" data-k="${pre}:${k}"><img src="${src}" alt=""><span>${esc(IMGNAME[k] || k)}</span></button>`;
  const draw = (q) => { const a = fk.filter((k) => ok(q, k)), b = ik.filter((k) => ok(q, k)); return (a.length ? `<p class="igh">Fotos reales</p>` + a.map((k) => cell("foto", k, FB(k))).join("") : "") + (b.length ? `<p class="igh">Ilustraciones</p>` + b.map((k) => cell("lib", k, IB(k))).join("") : "") || `<p class="muted">No hay imágenes con ese nombre. Toma una foto de tu producto.</p>`; };
  openModal(`<h2>Elige una imagen</h2><input class="inp" id="imgq" type="search" placeholder="Buscar: tomate, gaseosa, pan…" autofocus style="margin-bottom:10px"><div class="imggrid" id="imggrid">${draw("")}</div>
    <div class="btns"><button class="btn sec" data-a="imgback">Volver</button></div>
    <p class="muted sm" style="margin-top:8px">Fotos: Grocery Store Dataset de Marcus Klasson (MIT). Ilustraciones: Fluent Emoji de Microsoft (MIT). Para tus productos envasados, lo mejor es una foto tuya.</p>`, "wide");
  ui.mk = "imgpick"; ui.imgdraw = draw;
}

/* ---------- ingreso de mercadería y ajustes ---------- */
function openRestock(id, back) {
  const p = prod(id); if (!p) return;
  const kg = p.unit === "kg";
  ui.rs = { id, back: !!back, kg };
  openModal(`<div class="qhead">${pimg(p, "qimg")}<div><h2>Ingreso de mercadería</h2><p class="muted"><b>${esc(p.name)}</b> · ahora ${p.stock == null ? "sin control de stock" : fmtQ(p.stock) + (kg ? " kg" : " und.")}</p></div></div>
    <div class="two"><label class="fld"><span>Llegaron (${kg ? "kg" : "unidades"})</span><input class="inp num big" id="rsq" inputmode="decimal" placeholder="${kg ? "Ej: 20" : "Ej: 24"}" autofocus></label>
    <label class="fld"><span>Costo por ${kg ? "kilo" : "unidad"} (S/)</span><input class="inp num" id="rsc" inputmode="decimal" placeholder="${p.cost || "0.00"}"></label></div>
    <label class="fld"><span>Proveedor o nota (opcional)</span><input class="inp" id="rsn" placeholder="Ej: Mercado mayorista" maxlength="40"></label>
    ${can("caja") ? `<label class="ck" style="margin-bottom:12px"><input type="checkbox" id="rspay"> Pagué al proveedor con dinero de la caja</label>` : ""}
    <div class="vuelto" id="rsprev"><span>Quedará en stock</span><b class="num">${fmtQ(p.stock || 0)}${kg ? " kg" : ""}</b></div>
    <div class="btns h"><button class="btn sec" data-a="${back ? "ptab" : "close"}" data-t="low">Volver</button><button class="btn" data-enter data-a="restockok">Guardar ingreso</button></div>
    <button class="link" data-a="adjust" data-id="${p.id}" style="width:100%">Corregir stock o registrar merma</button>`);
}
function updRestock() {
  const r = ui.rs, p = r && prod(r.id), el = $("#rsprev"); if (!p || !el) return;
  const q = r3(parseQty(($("#rsq") || { value: "" }).value)), c = num(($("#rsc") || { value: "" }).value) || p.cost || 0;
  el.innerHTML = `<span>Quedará en stock${q > 0 && c ? ` · costo total ${money(q * c)}` : ""}</span><b class="num">${fmtQ(r3((p.stock || 0) + (q > 0 ? q : 0)))}${r.kg ? " kg" : ""}</b>`;
}
function openAdjust(id) {
  const p = prod(id); if (!p) return;
  openModal(`<div class="qhead">${pimg(p, "qimg")}<div><h2>Corregir stock</h2><p class="muted"><b>${esc(p.name)}</b> · sistema dice ${p.stock == null ? "sin control" : fmtQ(p.stock)}</p></div></div>
    <div class="seg" style="margin-bottom:12px"><button class="on" id="adjk1" data-a="adjkind" data-k="conteo">Conté y hay</button><button id="adjk2" data-a="adjkind" data-k="merma">Merma / pérdida</button></div>
    <label class="fld"><span id="adjl">Cantidad real contada</span><input class="inp num big" id="adjq" inputmode="decimal" autofocus></label>
    <label class="fld"><span>Motivo</span><input class="inp" id="adjn" placeholder="Ej: inventario mensual, se malogró, vencido" maxlength="50"></label>
    <div class="btns h"><button class="btn sec" data-a="close">Cancelar</button><button class="btn" data-enter data-a="adjok" data-id="${p.id}">Guardar</button></div>`);
  ui.adj = "conteo";
}

/* ---------- kardex ---------- */
// Movimientos del periodo. Los productos sin control de stock (y las copias en la nube sin kardex) no tienen
// movimiento guardado: sus ventas, anulaciones y devoluciones se arman desde las ventas (pedido de David, 31 oct 2026:
// «no le aparecen los movimientos de ese producto si vendió muchos»). Esas filas no tienen saldo.
function kxRows(from, to, pid, ty) {
  const ok = (x) => (!pid || x.p === pid) && (!ty || x.ty.startsWith(ty));
  const real = DB.kx.filter((x) => x.d >= from && x.d <= to), out = real.filter(ok);
  const ya = new Set(real.map((x) => x.p + "|" + x.ty + "|" + x.r));
  const add = (x) => { if (!ya.has(x.p + "|" + x.ty + "|" + x.r) && ok(x)) out.push(x); };
  DB.sales.forEach((s) => {
    const ref = docShort(s), vd = s.void && s.void.t ? dkey(new Date(s.void.t)) : "";
    if ((s.date < from || s.date > to) && !(vd >= from && vd <= to) && !(s.returns || []).length) return;
    s.items.forEach((it, i) => { if (it.quick || (pid && it.id !== pid)) return; const q = r3(it.qty * (it.f || 1));
      if (s.date >= from && s.date <= to) add({ t: s.t, d: s.date, p: it.id, ty: "venta", q: -q, b: null, r: ref, u: s.uname || "" });
      if (vd && vd >= from && vd <= to) add({ t: s.void.t, d: vd, p: it.id, ty: "anulacion", q, b: null, r: ref, u: s.void.u || "" });
      (s.returns || []).forEach((rt) => { if (!rt.restock) return; const rd = dkey(new Date(rt.t)); if (rd < from || rd > to) return;
        rt.items.forEach((x) => { if (x.i === i) add({ t: rt.t, d: rd, p: it.id, ty: "devolucion", q: r3(x.qty * (it.f || 1)), b: null, r: ref, u: rt.u || "" }); }); });
    });
  });
  return out.sort((a, b) => b.t - a.t);
}
function paintKardex() {
  const el = $("#pbody"); const from = ui.kxfrom || addD(dkey(), -30), to = ui.kxto || dkey();
  const pid = ui.kxp, rows = kxRows(from, to, pid, ui.kxt), pp = pid ? prod(pid) : null;
  const vendido = pid ? r3(-rows.filter((x) => x.ty === "venta").reduce((a, x) => a + x.q, 0)) : 0;
  el.innerHTML = `<div class="filters"><label class="fld"><span>Producto</span><span class="kxbox"><input class="inp" type="search" id="kxq" autocomplete="off" placeholder="Todos · escribe para buscar" value="${pp ? esc(pp.name) : ""}"><span class="kxsug" id="kxsug" hidden></span></span></label>
    <label class="fld"><span>Tipo</span><select class="inp" data-in="kxt"><option value="">Todos</option>${["venta", "ingreso", "ajuste", "merma", "devolucion", "anulacion", "trf", "receta", "inicial", "import"].map((k) => `<option value="${k}" ${ui.kxt === k ? "selected" : ""}>${k === "trf" ? "Transferencias" : KXL[k]}</option>`).join("")}</select></label>
    <label class="fld"><span>Desde</span><input class="inp" type="date" data-in="kxfrom" value="${from}" max="${dkey()}"></label><label class="fld"><span>Hasta</span><input class="inp" type="date" data-in="kxto" value="${to}" max="${dkey()}"></label></div>
    ${pp && vendido ? `<p class="muted" style="margin:0 0 10px">${esc(pp.name)}: vendido ${fmtQ(vendido)}${pp.unit === "kg" ? " kg" : ""} en estas fechas.</p>` : ""}
    ${rows.length ? `<div class="tablewrap"><table class="tbl kxt"><thead><tr><th>Fecha</th><th>Producto</th><th>Movimiento</th><th class="r">Cantidad</th><th class="r">Saldo</th><th>Referencia</th><th>Usuario</th></tr></thead><tbody>
    ${rows.slice(0, 500).map((x) => { const p = prod(x.p); return `<tr><td>${dmy(x.d)} ${hhmm(x.t)}</td><td>${esc(p ? p.name : "(eliminado)")}</td><td>${esc(KXL[x.ty] || x.ty)}</td><td class="r num ${x.q < 0 ? "loss" : "gain"}">${x.q > 0 ? "+" : ""}${fmtQ(x.q)}</td><td class="r num">${x.b == null ? `<span class="muted" title="Este producto no controla stock">—</span>` : fmtQ(x.b)}</td><td>${esc(x.r)}</td><td>${esc(x.u)}</td></tr>`; }).join("")}</tbody></table></div>
    ${rows.length > 500 ? `<p class="muted">Mostrando 500 de ${rows.length}. Exporta para ver todo.</p>` : ""}<button class="btn sec sm" data-a="kxcsv" style="margin-top:10px">Exportar kardex (CSV)</button>`
    : `<div class="empty"><p>No hay movimientos con esos filtros.</p></div>`}`;
  const q = $("#kxq"), sug = $("#kxsug");
  if (q && sug) {
    // Palabras en cualquier orden y a medias: «glori roj» o «roja gloria» encuentran «GLORIA ROJA».
    const pinta = () => { const v = norm(q.value.trim()); if (!v || (pp && q.value === pp.name)) { sug.hidden = true; return; }
      const l = topN(DB.products.filter((p) => nameHit(p.name, v)), (a, b) => nameRank(a.name, v) - nameRank(b.name, v) || cmpEs(a.name, b.name), 12);
      sug.innerHTML = l.map((p, i) => `<button type="button" class="kxs${i ? "" : " on"}" data-a="kxpick" data-id="${p.id}">${esc(p.name)}</button>`).join("") || `<span class="muted">Ningún producto se llama así</span>`; sug.hidden = false; };
    q.addEventListener("input", () => { if (!q.value.trim() && ui.kxp) { ui.kxp = ""; render(); return; } pinta(); });
    q.addEventListener("keydown", (e) => { const bs = $$("#kxsug .kxs"); if (!bs.length || sug.hidden) return; let k = bs.findIndex((b) => b.classList.contains("on"));
      if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); e.stopPropagation(); bs[k] && bs[k].classList.remove("on"); k = (k + (e.key === "ArrowDown" ? 1 : -1) + bs.length) % bs.length; bs[k].classList.add("on"); bs[k].scrollIntoView({ block: "nearest" }); }
      else if (e.key === "Enter") { e.preventDefault(); e.stopPropagation(); (bs[k] || bs[0]).click(); } else if (e.key === "Escape") { sug.hidden = true; } });
    q.addEventListener("blur", () => setTimeout(() => { sug.hidden = true; }, 200)); }
}
function paintLow() {
  const l = lowItems(), el = $("#pbody");
  const G = lowGroups(), sinProv = !DB.supp.length || G.some((g) => !g.s);
  const row = (p) => `<div class="it"><span class="iti" style="--tint:${tintOf(p)}">${pimg(p, "lim")}</span><div class="t"><b>${esc(p.name)}</b><small>Quedan ${fmtQ(p.stock)}${p.unit === "kg" ? " kg" : ""} · mínimo ${fmtQ(p.min || 0)} · pedir ${suggest(p)}${p.unit === "kg" ? " kg" : ""}</small></div>${can("stock") ? `<button class="btn sm" data-a="restock" data-id="${p.id}" data-back="1">Ingreso</button>` : ""}</div>`;
  el.innerHTML = l.length ? `<p class="muted" style="margin-bottom:10px">Productos que llegaron a su mínimo, separados por proveedor. «Pedir» es una sugerencia para cubrir el doble del mínimo.</p>
    ${G.map((g) => `<div class="lgrp"><div class="lgh"><b>${g.s ? esc(g.s.name) : "Sin proveedor"}</b><button class="btn sm" data-a="lowwa" data-s="${g.s ? g.s.id : ""}">${svg("wa", "bi")}${g.s ? "Pedir por WhatsApp" : "Enviar por WhatsApp"}</button></div><div class="list">${g.l.map(row).join("")}</div></div>`).join("")}
    ${sinProv ? `<p class="muted sm" style="margin-top:10px">Elige el proveedor de cada producto en su ficha (Más opciones) para armar un pedido por proveedor.</p>` : ""}
    <div class="row wrap" style="margin-top:12px"><button class="btn sec" data-a="lowprint">${svg("print", "bi")}Imprimir lista</button></div>`
    : `<div class="empty"><img class="eimg" src="${IB("canasta")}" alt=""><h2>Todo en orden</h2><p>Ningún producto está por debajo de su mínimo.</p></div>`;
}

// Una vez al día, al abrir la caja: avisa lo que vence esta semana.
function avisoDia() {
  try {
    if (DB.cfg.avisoDia === dkey()) return;
    const l = expItems(); if (!l.length) return;
    DB.cfg.avisoDia = dkey(); save();
    const n = l.slice(0, 3).map((p) => p.name).join(", ") + (l.length > 3 ? ` y ${l.length - 3} más` : "");
    setTimeout(() => { if (!ui.locked && !modalOpen()) toast(`Por vencer: ${n}. Míralos en Productos`, true); }, 1500);
  } catch (e) {}
}
function paintExp() {
  const l = expItems(), el = $("#pbody");
  el.innerHTML = l.length ? `<p class="muted" style="margin-bottom:10px">Productos vencidos o que vencen en los próximos 7 días. Ponle la fecha en su ficha (Más opciones).</p>
    <div class="list">${l.map((p) => `<button class="it" data-a="pedit" data-id="${p.id}"><span class="iti" style="--tint:${tintOf(p)}">${pimg(p, "lim")}</span><div class="t"><b>${esc(p.name)}</b><small>${dmy(p.exp)}${p.stock != null ? ` · quedan ${fmtQ(p.stock)}${p.unit === "kg" ? " kg" : ""}` : ""}</small></div><span class="tag ${daysTo(p.exp) < 0 ? "out" : "low"}">${expTxt(p)}</span></button>`).join("")}</div>`
    : `<div class="empty"><img class="eimg" src="${IB("canasta")}" alt=""><h2>Nada por vencer</h2><p>${DB.products.some((p) => p.exp) ? "Ningún producto vence esta semana." : "Pon la fecha de vencimiento en la ficha de tus productos (Más opciones) y aquí verás lo que vence pronto."}</p></div>`;
}
function paintIdle() {
  const l = idleItems(), el = $("#pbody"), tot = r2(l.reduce((a, x) => a + x.val, 0));
  el.innerHTML = l.length ? `<p class="muted" style="margin-bottom:10px">Productos con stock que no se mueven hace 30 días o más.${can("costos") ? ` Plata parada al costo: <b class="num">${money(tot)}</b>.` : ""}</p>
    <div class="list">${l.map(({ p, days, val }) => `<button class="it" data-a="pedit" data-id="${p.id}"><span class="iti" style="--tint:${tintOf(p)}">${pimg(p, "lim")}</span><div class="t"><b>${esc(p.name)}</b><small>Sin movimiento hace ${days} días · ${fmtQ(p.stock)}${p.unit === "kg" ? " kg" : " und."}</small></div>${can("costos") && val > 0 ? `<div class="v num">${money(val)}<small>parado</small></div>` : ""}</button>`).join("")}</div>`
    : `<div class="empty"><img class="eimg" src="${IB("canasta")}" alt=""><h2>Todo se mueve</h2><p>Ningún producto con stock lleva 30 días sin venderse ni moverse.</p></div>`;
}

/* ---------- importar / exportar ---------- */
function splitRow(line, d) {
  const out = []; let cur = "", q = false;
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (c === '"') { if (q && line[i + 1] === '"') { cur += '"'; i++; } else q = !q; }
    else if (c === d && !q) { out.push(cur); cur = ""; }
    else cur += c;
  }
  out.push(cur); return out.map((x) => x.trim());
}
function parseImport(text) {
  const lines = String(text).replace(/^﻿/, "").split(/\r?\n/).filter((l) => l.trim());
  const res = { rows: [], errs: [], news: 0, upd: 0 };
  if (!lines.length) return res;
  const d = lines[0].includes("\t") ? "\t" : lines[0].includes(";") ? ";" : ",";
  const numv = (v) => { const n = parseFloat(String(v).replace(/[^\d.,-]/g, "").replace(",", ".")); return isFinite(n) ? n : NaN; };
  const f0 = splitRow(lines[0], d), start = f0.length > 1 && isNaN(numv(f0[1])) ? 1 : 0;
  const seen = new Set(); let rows = [];
  for (let i = start; i < lines.length; i++) {
    const c = splitRow(lines[i], d), ln = i + 1, name = c[0] || "", price = numv(c[1]);
    if (!name || !(price > 0)) { res.errs.push(ln); continue; }
    const cost = numv(c[2]), sr = (c[3] || "").trim(), st = sr === "" ? null : numv(sr), code = (c[5] || "").trim();
    if (code && seen.has(code)) { res.errs.push(ln); continue; }
    if (code) seen.add(code);
    rows.push({ name, price: r2(price), cost: isNaN(cost) ? null : r2(cost), stock: st == null || isNaN(st) ? null : r3(st), cat: (c[4] || "").trim(), code, unit: /^k/i.test((c[6] || "").trim()) ? "kg" : "u", bar: (c[7] || "").split(/[\s|;,]+/).filter((x) => /^\d{6,}$/.test(x)), ln });
  }
  rows.forEach((r) => { r.ex = DB.products.find((p) => (r.code && p.code === r.code) || norm(p.name) === norm(r.name)) || null; });
  rows = rows.filter((r) => { if (r.code && DB.products.some((p) => p.code === r.code && p !== r.ex)) { res.errs.push(r.ln); return false; } return true; });
  res.rows = rows; res.news = rows.filter((r) => !r.ex).length; res.upd = rows.filter((r) => r.ex).length;
  return res;
}
function openImport() {
  openModal(`<h2>Importar productos</h2>
    <p class="muted" style="margin-bottom:8px">Copia las filas desde Excel y pégalas aquí, o elige un archivo CSV. Columnas en este orden:</p>
    <p style="margin-bottom:10px"><b>Nombre · Precio · Costo · Stock · Categoría · Código · Unidad</b> <span class="muted">(Unidad: u o kg; opcional al final: códigos de barras separados por espacio)</span></p>
    <textarea class="inp" id="imp" rows="7" placeholder="Tomate&#9;4.50&#9;3&#9;30&#9;Verduras&#9;1&#9;kg" autofocus></textarea>
    <div class="row wrap" style="margin:8px 0"><label class="btn sec sm">Elegir archivo CSV<input type="file" accept=".csv,.txt,text/csv,text/plain" data-in="impfile" hidden></label><button class="link" data-a="tpl">Descargar plantilla</button></div>
    <p class="muted" id="impsum" style="min-height:1.4em">Si un producto ya existe (mismo código o nombre) se actualizan su precio, costo y stock.</p>
    <div class="btns h"><button class="btn sec" data-a="close">Cancelar</button><button class="btn" id="impok" data-a="impok" disabled>Importar</button></div>`, "wide");
}
function updImport() {
  const el = $("#imp"); if (!el) return;
  const r = parseImport(el.value), sum = $("#impsum"), ok = $("#impok");
  if (!el.value.trim()) { sum.textContent = "Si un producto ya existe (mismo código o nombre) se actualizan su precio, costo y stock."; ok.disabled = true; return; }
  sum.innerHTML = `<b>${r.news}</b> nuevos · <b>${r.upd}</b> se actualizan${r.errs.length ? ` · <span style="color:var(--red)">${r.errs.length} con error (línea${r.errs.length > 1 ? "s" : ""} ${r.errs.slice(0, 6).join(", ")}${r.errs.length > 6 ? "…" : ""})</span>` : ""}`;
  ok.disabled = !r.rows.length;
}
function applyImport() {
  const r = parseImport(($("#imp") || { value: "" }).value); if (!r.rows.length) return;
  const own = new Map(); DB.products.forEach((p) => (p.bar || []).forEach((c) => own.set(c, p)));
  r.rows.forEach((x) => {
    if (x.ex) {
      Object.assign(x.ex, { name: x.name, price: x.price, unit: x.unit }); if (x.cost != null) x.ex.cost = x.cost; if (x.cat) x.ex.cat = x.cat; if (x.code) x.ex.code = x.code;
      if (x.stock != null) { if (x.ex.stock == null) x.ex.stock = 0; stockAdd(x.ex, r3(x.stock - x.ex.stock), "import", "Importación"); }
    } else {
      const p = { id: uid(), name: x.name, price: x.price, cost: x.cost || 0, stock: x.stock == null ? null : 0, min: x.stock == null ? 0 : x.unit === "kg" ? 3 : 5, cat: x.cat, code: x.code, unit: x.unit, pres: [], recipe: [], igv: true, img: "" };
      DB.products.push(p); x.ex = p; if (x.stock) stockAdd(p, x.stock, "import", "Importación");
    }
    // Códigos de barras (columna opcional 8): se suman al producto, salvo los que ya son de otro.
    const t = x.ex; if (t && x.bar.length) { t.bar = t.bar || []; x.bar.forEach((c) => { const o = own.get(c); if ((!o || o === t) && !t.bar.includes(c) && t.code !== c) { t.bar.push(c); own.set(c, t); } }); }
  });
  log("Importación de productos", `${r.news} nuevos, ${r.upd} actualizados`);
  save(); closeModal(); toast(`Importados: ${r.news} nuevos, ${r.upd} actualizados`); render();
}
const exportProducts = () => csvOut([["nombre", "precio", "costo", "stock", "categoria", "codigo", "unidad"], ...DB.products.map((p) => [p.name, p.price, p.cost || 0, p.stock == null ? "" : p.stock, p.cat || "", p.code || "", p.unit === "kg" ? "kg" : "u"])], `productos-${dkey()}.csv`);

/* ---------- transferencias entre tiendas (por archivo) ---------- */
function openTransfer() {
  ui.trf = ui.trf || { to: "", items: [] };
  const t = ui.trf, q = norm(ui.trfq || "");
  const found = q ? DB.products.filter((p) => nameHit(p.name, q) || (p.code || "") === ui.trfq).slice(0, 8) : [];
  openModal(`<h2>Transferir productos a otra tienda</h2>
    <p class="muted" style="margin-bottom:10px">Se descuentan de esta tienda y se descarga un archivo. En la otra tienda ábrelo en Ajustes › Tiendas › Recibir archivo.</p>
    <label class="fld"><span>Tienda que recibe</span><input class="inp" id="trfto" value="${esc(t.to)}" placeholder="Ej: Tienda Los Olivos" maxlength="40"></label>
    <label class="fld"><span>Agregar producto</span><input class="inp" id="trfq" type="search" value="${esc(ui.trfq || "")}" placeholder="Busca por nombre o código" autocomplete="off"></label>
    <div class="list" id="trffound">${found.map((p) => `<button class="it sm" data-a="trfadd" data-id="${p.id}"><span class="iti">${pimg(p, "lim")}</span><div class="t"><b>${esc(p.name)}</b><small>Stock ${p.stock == null ? "sin control" : fmtQ(p.stock)}</small></div><div class="v">+</div></button>`).join("")}</div>
    <div class="trfl">${t.items.length ? t.items.map((x, i) => { const p = prod(x.id); return p ? `<div class="part"><span>${esc(p.name)}</span><input class="inp num" data-trfq="${i}" inputmode="decimal" value="${x.qty}" aria-label="Cantidad"><button class="x" data-a="trfdel" data-i="${i}" aria-label="Quitar">✕</button></div>` : ""; }).join("") : `<p class="muted">Aún no agregas productos.</p>`}</div>
    <div class="btns h"><button class="btn sec" data-a="trfcancel">Cancelar</button><button class="btn" data-a="trfok" ${t.items.length ? "" : "disabled"}>Transferir y descargar</button></div>`, "wide");
  ui.mk = "trf";
}
function trfRead() { const t = ui.trf; if (!t) return; const to = $("#trfto"); if (to) t.to = to.value.trim(); $$("[data-trfq]").forEach((el) => { const x = t.items[+el.dataset.trfq]; if (x) x.qty = r3(parseQty(el.value)); }); }
function doTransfer() {
  trfRead(); const t = ui.trf;
  if (!t.to) return toast("Escribe a qué tienda envías");
  const items = t.items.filter((x) => x.qty > 0 && prod(x.id)); if (!items.length) return toast("Pon cantidades mayores a 0");
  for (const x of items) { const p = prod(x.id); if (p.stock != null && x.qty > p.stock && !DB.cfg.negStock) return toast(`No hay suficiente ${p.name} (quedan ${fmtQ(p.stock)})`); }
  const id = "TR-" + DB.biz.sid + "-" + uid().slice(-6).toUpperCase();
  const pack = { cf: "caja-facil", kind: "transfer", id, t: Date.now(), from: { sid: DB.biz.sid, name: DB.biz.store }, to: t.to, items: items.map((x) => { const p = prod(x.id); return { code: p.code, name: p.name, qty: x.qty, unit: p.unit, price: p.price, cost: p.cost || 0, cat: p.cat || "" }; }) };
  items.forEach((x) => stockAdd(prod(x.id), -x.qty, "trf_out", `A ${t.to} · ${id}`));
  log("Transferencia enviada", `${id} a ${t.to}: ${items.length} productos`);
  save(); download(`transferencia-${id}.json`, JSON.stringify(pack), "application/json");
  ui.trf = null; ui.trfq = ""; closeModal(); toast("Transferencia lista: envía el archivo a la otra tienda", true); render();
}

act({
  // Ficha del producto: botones de arriba (abren/cierran su parte sin repintar) y «Por unidad / Por kilo»
  petab: (el) => {
    const k = el.dataset.p; ui.peTab = ui.peTab === k ? "" : k;
    // La receta arma una lista con TODOS los productos por cada insumo: solo se dibuja al abrir «Receta» (Codex, 13 dic 2026).
    if (ui.peTab === "rec" && $("#pe .rrow[hidden]")) { readPE(); paintPE(); return; }
    $$("#pe .opbar button").forEach((b) => { const on = b.dataset.p === ui.peTab; b.classList.toggle("on", on); b.setAttribute("aria-expanded", on); });
    $$("#pe .oppanel").forEach((x) => x.classList.toggle("on", x.dataset.p === ui.peTab));
  },
  punit: (el) => { if (!ui.pe) return; readPE(); ui.pe.d.unit = el.dataset.v; paintPE(); },
  ptab: (el) => { if (modalOpen()) closeModal(); ui.ptab = el.dataset.t; if (ui.tab !== "prod") go("prod"); else render(); },
  prodmas: () => openModal(`<h2>Más opciones</h2><div class="fgrid" style="margin:12px 0">${can("precios") ? `<button class="fb" data-a="impopen">Importar</button>` : ""}<button class="fb" data-a="expprod">Exportar</button>${can("stock") ? `<button class="fb" data-a="trfopen">Transferir stock</button>` : ""}</div><div class="btns h"><button class="btn sec" data-a="close">Cerrar</button></div>`),
  pnew: () => need("precios", () => openProduct("")),
  pedit: (el) => openProduct(el.dataset.id),
  psave: saveProduct,
  pdel: (el) => { const id = el.dataset.id, p = prod(id); need("precios", () => confirmBox(`¿Eliminar «${p.name}»?`, "Eliminar", () => { DB.products = DB.products.filter((x) => x.id !== id); DB.tickets.forEach((t) => { t.items = t.items.filter((i) => i.id !== id); }); log("Producto eliminado", p.name); save(); toast("Producto eliminado"); render(); }, true, "Las ventas pasadas no cambian.")); },
  presadd: () => { readPE(); ui.pe.d.pres.push({ id: uid(), name: "", f: "", price: "", code: "" }); paintPE(); const r = $$("#pe .prow"); if (r.length) $("[data-pf=name]", r[r.length - 1]).focus(); },
  presdel: (el) => { readPE(); ui.pe.d.pres = ui.pe.d.pres.filter((x) => x.id !== el.dataset.id); paintPE(); },
  recadd: () => { readPE(); const o = DB.products.find((x) => x.id !== ui.pe.id); if (o) ui.pe.d.recipe.push({ id: o.id, qty: "" }); paintPE(); },
  recdel: (el) => { readPE(); ui.pe.d.recipe.splice(+el.dataset.i, 1); paintPE(); },
  pcolor: (el) => { readPE(); ui.pe.d.color = el.dataset.c; paintPE(); },
  imgpick: imgPicker,
  imgset: (el) => { const k = el.dataset.k; ui.pe.d.img = k.includes(":") ? k : "lib:" + k; paintPE(); },
  imgback: () => paintPE(),
  imgauto: () => { readPE(); ui.pe.d.img = ""; paintPE(); },
  restock: (el) => { if (!can("stock")) return need("stock", () => openRestock(el.dataset.id, el.dataset.back === "1"), "Ingreso de mercadería"); openRestock(el.dataset.id, el.dataset.back === "1"); },
  restockok: () => {
    const r = ui.rs, p = r && prod(r.id); if (!p) return;
    const q = r3(parseQty($("#rsq").value)); if (!(q > 0)) return toast("Escribe cuánto llegó");
    const c = num($("#rsc").value), note = $("#rsn").value.trim(), pay = $("#rspay") && $("#rspay").checked;
    if (pay && REM) return toast("Pagar desde la caja se hace en la caja de la tienda. Quita esa marca para anotar solo el ingreso.");
    if (c > 0) { if (p.stock > 0 && p.cost > 0) p.cost = r2((p.stock * p.cost + q * c) / (p.stock + q)); else p.cost = r2(c); }
    if (p.stock == null) p.stock = 0;
    stockAdd(p, q, "ingreso", note || "Ingreso");
    if (pay) { const amt = r2(q * (c || p.cost || 0)); if (amt > 0) addMove("proveedor", amt, `${note || "Proveedor"} · ${p.name}`); }
    save(); toast(`Stock de ${p.name}: ${fmtQ(p.stock)}${r.kg ? " kg" : ""}`);
    closeModal(); if (r.back) { ui.ptab = "low"; } render();
  },
  adjust: (el) => openAdjust(el.dataset.id),
  adjkind: (el) => { ui.adj = el.dataset.k; $("#adjk1").classList.toggle("on", ui.adj === "conteo"); $("#adjk2").classList.toggle("on", ui.adj === "merma"); $("#adjl").textContent = ui.adj === "conteo" ? "Cantidad real contada" : "Cantidad perdida"; $("#adjq").focus(); },
  adjok: (el) => {
    const p = prod(el.dataset.id); if (!p) return;
    const q = r3(parseQty($("#adjq").value)), why = $("#adjn").value.trim();
    if (ui.adj === "conteo") { if (!(q >= 0) || $("#adjq").value.trim() === "") return toast("Escribe cuánto contaste"); if (p.stock == null) p.stock = 0; const d = r3(q - p.stock); if (d) stockAdd(p, d, "ajuste", why || "Conteo físico"); }
    else { if (!(q > 0)) return toast("Escribe cuánto se perdió"); if (p.stock == null) return toast("Este producto no controla stock"); stockAdd(p, -q, "merma", why || "Merma"); }
    log(ui.adj === "conteo" ? "Ajuste de stock" : "Merma", `${p.name}: ${fmtQ(p.stock)}`); save(); closeModal(); toast("Stock actualizado"); render();
  },
  kxpick: (el) => { ui.kxp = el.dataset.id; render(); },
  kxof: (el) => { ui.kxp = el.dataset.id; ui.ptab = "kx"; closeModal(); render(); },
  kxcsv: () => { const from = ui.kxfrom || addD(dkey(), -30), to = ui.kxto || dkey(); csvOut([["fecha", "hora", "producto", "movimiento", "cantidad", "saldo", "referencia", "usuario"], ...kxRows(from, to, ui.kxp, ui.kxt).reverse().map((x) => { const p = prod(x.p); return [x.d, hhmm(x.t), p ? p.name : "", KXL[x.ty] || x.ty, x.q, x.b == null ? "" : x.b, x.r, x.u]; })], `kardex-${dkey()}.csv`); },
  lowwa: (el) => {
    const k = (el && el.dataset.s) || "", g = lowGroups().find((x) => (x.s ? x.s.id : "") === k); if (!g) return;
    const txt = `*Pedido - ${DB.biz.name}*\n${g.s ? `Hola ${g.s.name}, necesito:\n` : ""}` + g.l.map((p) => `- ${p.name}: ${suggest(p)}${p.unit === "kg" ? " kg" : ""}`).join("\n");
    window.open(`https://wa.me/${g.s ? waNum(g.s.phone) : ""}?text=` + encodeURIComponent(txt), "_blank", "noopener");
  },
  lowprint: () => printHtml(`<h2>Lista de reposición · ${esc(DB.biz.name)}</h2><p>${fmtDT(Date.now())}</p><table class="tbl"><thead><tr><th>Producto</th><th class="r">Quedan</th><th class="r">Mínimo</th><th class="r">Pedir</th></tr></thead><tbody>${lowItems().map((p) => `<tr><td>${esc(p.name)}</td><td class="r">${fmtQ(p.stock)}</td><td class="r">${fmtQ(p.min || 0)}</td><td class="r"><b>${suggest(p)}</b></td></tr>`).join("")}</tbody></table>`, "rep"),
  impopen: () => need("precios", openImport),
  impok: applyImport,
  tpl: () => csvOut([["nombre", "precio", "costo", "stock", "categoria", "codigo", "unidad"], ["Tomate", "4.50", "3", "30", "Verduras", "1", "kg"], ["Lechuga", "2.50", "1.5", "20", "Verduras", "2", "u"], ["Gaseosa 500 ml", "3", "2.2", "24", "Bebidas", "7750001", "u"]], "plantilla-productos.csv"),
  expprod: () => { closeModal(); if (!DB.products.length) return toast("Aún no hay productos para exportar"); exportProducts(); },
  trfopen: () => need("stock", () => { ui.trf = null; ui.trfq = ""; openTransfer(); }, "Transferir stock"),
  trfadd: (el) => { trfRead(); const t = ui.trf; if (!t.items.some((x) => x.id === el.dataset.id)) t.items.push({ id: el.dataset.id, qty: 1 }); ui.trfq = ""; openTransfer(); },
  trfdel: (el) => { trfRead(); ui.trf.items.splice(+el.dataset.i, 1); openTransfer(); },
  trfok: doTransfer,
  trfcancel: () => { ui.trf = null; ui.trfq = ""; closeModal(); }
});
