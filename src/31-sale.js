/* ===================== 31 · VENDER: pantalla de caja, cobro y comprobantes ===================== */
function focusQ() {
  if (!DESK() || ui.tab !== "venta" || ui.locked || modalOpen()) return;
  const q = $("#q"); if (q && document.activeElement !== q) q.focus();
}
VIEWS.venta = function viewSale(v) {
  const cobra = can("cobrar"), tables = +DB.cfg.tables;
  v.innerHTML = `<div class="pos">
    <section class="left">
      <div class="searchbar">
        <label class="sbox${ui.anula ? " anula" : ""}">${svg("search")}<input id="q" type="search" enterkeyhint="go" placeholder="${qPh()}" autocomplete="off" value="${esc(ui.q)}" aria-label="Buscar producto o código"></label>
        <button class="tool cam" data-a="camscan" title="Escanear códigos con la cámara">${svg("scan")}<span>Cámara</span></button>
        <button class="tool xtra ${scaleState.on ? "live" : ""}" data-a="scaletool" id="scaleTool" title="Balanza">${svg("scale")}<span>${scaleState.on ? "Balanza lista" : "Balanza"}</span></button>
        ${tables ? `<button class="tool xtra" data-a="mesas" title="Mesas">${svg("mesa")}<span>Mesas</span></button>` : ""}
        ${cobra ? `<button class="tool xtra" data-a="prevload" title="Cobrar una preventa">${svg("prev")}<span>Preventa</span></button>` : ""}
        <button class="tool xtra" data-a="quick" title="Cobrar un monto suelto">${svg("plus")}<span>Monto</span></button>
        ${vozOk() ? `<button class="tool vozb" data-a="voz" title="Hablar: anota productos, fiado o pagos" aria-label="Hablar">${svg("mic")}<span>Voz</span></button>` : ""}
        <button class="tool more" data-a="tools" title="Balanza, mesas, monto suelto y más (Ctrl K)" aria-label="Más herramientas">${svg("mas")}<span>Más</span></button>
      </div>
      <div class="chips cats" id="cats"></div>
      <div class="grid t-${DB.cfg.tile}" id="grid"></div>
      <div class="xkeys" role="group" aria-label="Teclas de caja"><button class="xk" data-a="pickcli"><kbd>F1</kbd>Cliente</button><button class="xk" data-a="qeditsel"><kbd>F6</kbd>Cantidad</button><button class="xk red" data-a="anulakey"><kbd>F4</kbd>Anular</button><button class="xk" data-a="tools"><kbd>Ctrl K</kbd>Más</button></div>
      <div class="brandrow"><b>${esc(DB.biz.name || "Caja Fácil")}</b>${curShift() ? `<i class="cstat">Caja abierta</i>` : ""}<i class="cstat net ${navigator.onLine ? "" : "off"}" id="net">${navigator.onLine ? "En línea" : "Sin internet"}</i><span>${esc((me() || {}).name || "")}</span></div>
      <div class="fkeys"><button class="fk fun" data-a="tools" title="Todas las funciones (Ctrl K)">${svg("mas")}<span>Funciones</span><kbd>Ctrl K</kbd></button>
    </div>
    </section>
    <aside class="cart" id="cart" aria-label="Ticket actual"></aside>
  </div>
  <div class="cartbar" id="cartbar" hidden></div>`;
  paintSale(); focusQ();
  const q = $("#q"); if (q && q.value && document.activeElement === q) q.setSelectionRange(q.value.length, q.value.length); // si se redibuja con algo escrito, se sigue al final (antes el cursor quedaba al inicio y un código a medias salía revuelto)
};
function paintSale() { if (typeof topBar === "function") topBar(); if (ui.tab !== "venta" || !$("#grid")) return; paintCats(); paintGrid(); paintCart(); }
// Más vendidos (30 días). Se recuerda mientras no cambien las ventas: antes recorría toda la historia en cada pintada.
// Tras una venta nueva (mismo día, la lista solo creció) suma solo esa venta a la cuenta guardada (antes recorría 30 días).
let topMemo = { k: "", v: [], m: null, n: 0, day: "", lid: null };
function topIds() {
  const a = DB.sales, n = a.length, last = a[n - 1], day = dkey(), k = day + "|" + n + "|" + (last ? last.id + (last.void ? "v" : "") : "");
  if (topMemo.k === k) return topMemo.v;
  const t = topMemo, grow = t.m && t.a === a && t.day === day && n > t.n && t.n > 0 && a[t.n - 1] && a[t.n - 1].id === t.lid && !a[t.n - 1].void;
  const m = grow ? t.m : {}; topAdd(m, a, grow ? t.n : 0, addD(day, -30));
  topMemo = { k, v: topPick(m), m, a, n, day, lid: last ? last.id : null }; return topMemo.v;
}
function topAdd(m, a, i0, from) {
  for (let j = i0; j < a.length; j++) { const x = a[j]; if (x.void || x.date < from) continue; const it = x.items; for (let k = 0; k < it.length; k++) { const i = it[k]; if (!i.quick) m[i.id] = (m[i.id] || 0) + i.qty * (i.f || 1); } }
}
// Los 18 con más unidades, en el mismo orden que antes (ordenar de mayor a menor; con empate, el que aparece primero).
function topPick(m) {
  const top = [];
  for (const e of Object.entries(m)) {
    if (top.length === 18 && e[1] <= top[17][1]) continue;
    let i = top.length; while (i > 0 && top[i - 1][1] < e[1]) i--;
    top.splice(i, 0, e); if (top.length > 18) top.pop();
  }
  return top.map((e) => e[0]);
}
function paintCats() {
  const el = $("#cats"); if (!el) return;
  if (vit()) { if (el.firstChild) el.textContent = ""; el._gh = null; catMemo = { k: "", el: null }; return; } // en Vitrina esta fila nunca se ve (CSS `body.vit #cats`)
  if (catMemo.el === el && catMemo.k === catKey()) return; // nada cambió: ni siquiera se recalcula (6 600 productos en la NCR)
  const cats = [...new Set(DB.products.map((p) => p.cat).filter(Boolean))].sort((a, b) => cmpEs(a, b));
  if (!cats.length && !DB.products.length) { el.innerHTML = ""; return; }
  const pick = scanMode() ? null : catPick(), im = (c) => { const s = pick && catImg(c, pick); return s ? `<img src="${s}" alt="">` : ""; }; // en Escáner van sin foto
  const chip = (c, label, img = true) => `<button class="chip ${ui.cat === c ? "on" : ""}" data-a="cat" data-c="${esc(c)}"${img ? ` style="--cc:${tintOf({ cat: c, name: c })}"` : ""}>${img ? im(c) : ""}${label}</button>`;
  const h = chip("", "Todo", false) + (DB.products.some((p) => p.fav) ? chip("__fav", "★ Favoritos", false) : "") + chip("__top", "Más vendidos", false) + cats.map((c) => chip(c, esc(c))).join("");
  if (el._gh !== h) { el.innerHTML = h; el._gh = h; } // igual que antes: no se rehace (las fotos de las categorías no parpadean)
  catMemo = { k: catKey(), el };
}
// Las categorías solo cambian si cambian los productos (DBV), la elegida o si llegaron las imágenes.
let catMemo = { k: "", el: null };
const catKey = () => DBV + "|" + ui.cat + "|" + !!window.CF_IMG + !!window.CF_FOTO;
// Ficha de producto: foto real (o ilustración) con su precio en cartulina, como en el mercado.
function tileHtml(p, qn) {
  const kg = p.unit === "kg", u = kg ? " kg" : "";
  const low = p.stock != null && p.stock <= (p.min || 0), out = p.stock != null && p.stock <= 0;
  const st = p.stock == null || out ? "" : `${low ? "Quedan" : "Stock"} ${fmtQ(p.stock)}${u}`;
  const tilt = ([...String(p.id)].reduce((a, c) => a + c.charCodeAt(0), 0) % 5) - 2;
  return `<button class="pt k-${imgKind(p)} ${qn ? "in" : ""} ${out ? "out" : low ? "low" : ""}" data-a="add" data-id="${p.id}" style="--cc:${tintOf(p)};--tilt:${tilt * 0.9 - 1.5}deg">
    <span class="pbox">${pimg(p)}<span class="badges">${p.code && p.code.length <= 5 ? `<span class="cd" title="Código">${esc(p.code)}</span>` : ""}${kg ? `<span class="kgb" title="Se vende por peso">${svg("scale")}kg</span>` : ""}${(p.pres || []).length ? `<span class="presb" title="Tiene presentaciones">+${p.pres.length}</span>` : ""}</span>${out ? `<span class="tape">Agotado</span>` : ""}${qn ? `<span class="qty num ${ui.bump === p.id ? "bump" : ""}">${fmtQ(qn)}${u}</span>` : ""}</span>
    <span class="prc num"><i>S/</i>${p.price.toFixed(2)}${kg ? "<em>kilo</em>" : ""}</span>
    <b class="nm">${esc(p.name)}</b>
    <small class="st">${st || (out ? "Sin stock" : "&nbsp;")}</small></button>`;
}
// Modo escáner (minimarket): sin fotos; lo último que pasaste en grande, accesos para lo que no tiene código y búsqueda en lista.
const scanMode = () => DB.cfg.view !== "tiles";
function rowHtml(p, qn) {
  const kg = p.unit === "kg", out = p.stock != null && p.stock <= 0;
  return `<button class="prow ${qn ? "in" : ""} ${out ? "out" : ""}" data-a="add" data-id="${p.id}" style="--cc:${tintOf(p)}">${pinHtml(p)}<span class="pn"><b>${esc(p.name)}</b><small>${p.code ? "Cód. " + esc(p.code) : "Sin código"}${p.stock != null ? ` · ${out ? "sin stock" : "stock " + fmtQ(p.stock) + (kg ? " kg" : "")}` : ""}</small></span>${qn ? `<span class="pq num">${fmtQ(qn)}${kg ? " kg" : ""}</span>` : ""}<span class="pp num">${money(p.price)}${kg ? "<small>/kg</small>" : ""}</span></button>`;
}
// «Vitrina (prueba)»: mosaico de fotos cuando no buscas; al escribir salen los productos con foto y una vista previa (↑ ↓ elige, Enter agrega).
const vit = () => DB.cfg.view === "vit";
// Fotos de adorno de la vitrina: grupos de 12, cada día sale otro grupo. Se ponen colores distintos uno al lado del otro
// (rojo junto a verde, amarillo junto a morado…) para que cada foto resalte; las de color café van pocas y repartidas.
// Víveres (_v_*, fotos que David hizo con ChatGPT, 12 dic 2026): dos grupos con otra foto grande y otro orden, así entre
// los dos se ven las 12 también en la NCR (ahí solo entran las 7 primeras).
const VIT_SETS = [
  ["tomate", "limon", "naranja", "berenjena", "platano", "pimiento_rojo", "manzana_verde", "cebolla", "palta", "zanahoria", "papa", "limon_amarillo"],
  ["_v_huevos", "_v_canario", "_v_lentejas", "_v_arroz", "_v_azucar", "_v_fideos", "_v_garbanzos", "_v_leche", "_v_pallares", "_v_pan", "_v_aceite", "_v_quinua"],
  ["manzana", "pina", "pimiento", "mandarina", "col", "granada", "pimiento_amarillo", "kiwi", "ciruela", "papaya", "ajo", "sandia"],
  ["_v_pan", "_v_quinua", "_v_aceite", "_v_canario", "_v_leche", "_v_pallares", "_v_lentejas", "_v_huevos", "_v_arroz", "_v_azucar", "_v_fideos", "_v_garbanzos"],
  ["durazno", "pimiento", "toronja", "beterraga", "mango", "esparrago", "pimiento_rojo", "pera", "zapallito", "mandarina", "camote", "platano"],
];
const vitFotos = () => VIT_SETS[Math.floor((Date.now() - new Date().getTimezoneOffset() * 6e4) / 864e5) % VIT_SETS.length];
// El mosaico de fotos del día (se ve solo cuando no hay afiches, y entre afiche y afiche: vitLoop en 34-vitrina).
const vitMosHtml = () => `<div class="vmos" aria-hidden="true">${vitFotos().map((k) => { const s = FB(k); return `<i${s ? ` style="background-image:url('${s}')"` : ""}></i>`; }).join("")}</div>`;
let quickMemo = { k: "", v: [] };
// Orden de los accesos «sin código»: favoritos, luego los más vendidos (en su orden) y luego por nombre.
const quickCmp = (tops) => { const ti = new Map(tops.map((id, i) => [id, i + 1])); return (a, b) => ((b.fav ? 1 : 0) - (a.fav ? 1 : 0)) || ((ti.get(a.id) || 999) - (ti.get(b.id) || 999)) || cmpEs(a.name, b.name); };
function vitHome() {
  const lines = cartLines(), cur = lines.find(({ l }) => lineKey(l.id, l.pres) === ui.sel) || lines[lines.length - 1];
  const tops = topIds();
  // Los accesos «sin código» solo cambian si cambian los productos o las ventas: antes se ordenaban los 6 600 productos de la NCR en cada venta.
  const qk = DBV + "|" + topMemo.k;
  if (quickMemo.k !== qk) quickMemo = { k: qk, v: topN(DB.products.filter((p) => p.on !== false && (!p.code || p.code.length <= 5)), quickCmp(tops), 10) };
  const quick = quickMemo.v;

  const sl = vitSlidesHtml(); if (sl) return sl;
  return `<div class="vit-home">${vitMosHtml()}</div>`;
}
function vitResults(list, key) {
  const k = norm(key), hit = (n) => { const i = norm(n).indexOf(k); return k && i >= 0 && norm(n).length === n.length ? esc(n.slice(0, i)) + "<mark>" + esc(n.slice(i, i + k.length)) + "</mark>" + esc(n.slice(i + k.length)) : esc(n); };
  const sel = list[ui.vsel] || list[0], kg = (p) => p.unit === "kg" ? "/kg" : "";
  const st = (p) => p.stock == null ? "" : p.stock <= 0 ? "Sin stock" : `${fmtQ(p.stock)}${p.unit === "kg" ? " kg" : ""} en stock`;
  // «Lista de consulta» (David, 6 dic 2026; como la lista de artículos de Oracle Xstore): en PC con tema claro el CSS muestra
  // una tabla Cód. · Producto · Stock · Precio con la barra de teclas abajo (.vhd, .vc, .vsk, .vpr, .vft; ocultos en lo demás).
  const sk = (p) => p.stock == null ? "—" : p.stock <= 0 ? "Sin stock" : `${fmtQ(p.stock)} ${p.unit === "kg" ? "kg" : "und"}`;
  return `<div class="vres"><div class="vhd" aria-hidden="true"><span>Cód.</span><span></span><span>Producto</span><span>Stock</span><span>Precio S/</span></div><div class="vlist" role="listbox">${list.map((p, i) => `<button class="vr ${i === ui.vsel && !(ui.ssel >= 0) ? "on" : ""} ${p.stock != null && p.stock <= 0 ? "out" : ""}" role="option" aria-selected="${i === ui.vsel}" data-a="add" data-id="${p.id}"><span class="vc">${esc(p.code || "")}</span><span class="vth">${pimg(p)}</span><b>${hit(p.name)}</b><span class="vsk">${sk(p)}</span><span class="num">${money(p.price)}${kg(p)}</span><span class="vpr">${(+p.price || 0).toFixed(2)}${kg(p)}</span></button>`).join("")}</div>
    <div class="vft" aria-hidden="true"><span class="vfn">${list.length} producto${list.length === 1 ? "" : "s"}</span><span><kbd>↑ ↓</kbd>elegir</span><span><kbd>Enter</kbd>agregar</span><span><kbd>0.5*</kbd>peso</span></div>
    <div class="vpv"><div class="vbig">${pimg(sel)}</div><h3>${esc(sel.name)}</h3><div class="vpp num">${money(sel.price)}${kg(sel)}</div><div class="vch">${st(sel) ? `<span>${st(sel)}</span>` : ""}<span>${sel.code ? "Cód. " + esc(sel.code) : "Sin código"}</span>${sel.cat ? `<span>${esc(sel.cat)}</span>` : ""}</div><button class="vbtn" data-a="add" data-id="${sel.id}">Agregar al ticket<span class="kbd">Enter</span></button></div></div>`;
}
let quickMemoS = { k: "", v: [] };
function scanHome() {
  const lines = cartLines(), cur = lines.find(({ l }) => lineKey(l.id, l.pres) === ui.sel) || lines[lines.length - 1];
  const tops = topIds(), qk = "s|" + DBV + "|" + topMemo.k;
  if (quickMemoS.k !== qk) quickMemoS = { k: qk, v: topN(DB.products.filter((p) => p.on !== false && (!p.code || p.code.length <= 5)), quickCmp(tops), 18) };
  const quick = quickMemoS.v;
  const last = cur ? `<div class="lastp ${ui.bump ? "fresh" : ""}">${cur.r.p ? pinHtml(cur.r.p) : ""}<small>Último</small><b class="ln1">${esc(cur.r.name)}</b><span class="ln2 num">${fmtQ(cur.l.qty)}${unitTxt(cur.r)} × ${money(cur.r.price)}</span><b class="ln3 num">${money(r2(cur.r.price * cur.l.qty))}</b></div>`
    : `<div class="lastp idle">${svg("scan")}<b class="ln1">Escanea un producto</b></div>`;
  return `${last}${quick.length ? `<div class="quick"><h3>Sin código</h3><div class="qgrid">${quick.map((p) => `<button class="qk" data-a="add" data-id="${p.id}" style="--cc:${tintOf(p)}">${pinHtml(p)}${p.code ? `<i class="num">${esc(p.code)}</i>` : ""}<b>${esc(p.name)}</b><span class="num">${money(p.price)}${p.unit === "kg" ? "/kg" : ""}</span></button>`).join("")}</div></div>` : ""}`;
}
// Orden de la búsqueda en Vender: el código exacto primero; al buscar por nombre, primero lo más vendido (ver soldN) y,
// con empate, lo que se vende por kilo (pedido de David, 24 oct); luego lo que empieza igual, favoritos y A-Z.
// Igual que saleCmp pero rápido con miles de productos: cada clave se calcula una sola vez (antes nameRank se llamaba en
// cada comparación: con un código «775…» que coincide con 6 000 productos tardaba ~0,5 s en una PC lenta).
// 15 dic 2026 (David: «que al buscar aparezcan los productos más vendidos, cuando busco algo me demoro mucho»; eligió
// «más vendidos primero»): al buscar por nombre, después del código exacto va primero lo que salió en más tickets en los
// últimos 30 días (`soldN`); con empate sigue lo de siempre: kilo, lo que empieza igual, favoritos y A-Z.
// Si se escribe un código (solo números) no cambia nada.
let soldMemo = { k: "", m: null, a: null, n: 0, day: "", lid: null };
function soldN() {
  const a = DB.sales, n = a.length, last = a[n - 1], day = dkey(), k = day + "|" + n + "|" + (last ? last.id + (last.void ? "v" : "") : "");
  if (soldMemo.k === k) return soldMemo.m;
  const t = soldMemo, grow = t.m && t.a === a && t.day === day && n > t.n && t.n > 0 && a[t.n - 1] && a[t.n - 1].id === t.lid && !a[t.n - 1].void;
  const m = grow ? t.m : new Map(), from = addD(day, -30);
  for (let j = grow ? t.n : 0; j < n; j++) {
    const x = a[j]; if (x.void || x.date < from) continue;
    const seen = new Set(); for (const i of x.items) if (!i.quick && !seen.has(i.id)) { seen.add(i.id); m.set(i.id, (m.get(i.id) || 0) + 1); }
  }
  soldMemo = { k, m, a, n, day, lid: last ? last.id : null }; return m;
}
// Anular una venta que no es la última no cambia la clave: se vacía a mano (también «Más vendidos» de las fichas).
function soldReset() { soldMemo = { k: "", m: null, a: null, n: 0, day: "", lid: null }; topMemo = { k: "", v: [], m: null, n: 0, day: "", lid: null }; }
function saleSort(list, key, q, favs) {
  const kg = !!q && !/^\d+$/.test(key), sm = kg ? soldN() : null;
  const d = list.map((p) => [p, p.code === key ? 0 : 1, sm ? -(sm.get(p.id) || 0) : 0, kg && p.unit === "kg" ? 0 : 1, q ? nameRank(p.name, q) : 0, favs && p.fav ? 0 : 1, norm(p.name)]);
  d.sort((a, b) => a[1] - b[1] || a[2] - b[2] || a[3] - b[3] || a[4] - b[4] || a[5] - b[5] || (a[6] < b[6] ? -1 : a[6] > b[6] ? 1 : 0));
  return d.map((x) => x[0]);
}
function saleCmp(key, q, favs) {
  const kg = !!q && !/^\d+$/.test(key), sm = kg ? soldN() : null;
  return (a, b) => ((b.code === key) - (a.code === key)) || (sm ? (sm.get(b.id) || 0) - (sm.get(a.id) || 0) : 0) || (kg ? (b.unit === "kg") - (a.unit === "kg") : 0) || (q ? nameRank(a.name, q) - nameRank(b.name, q) : 0) || ((b.fav ? 1 : 0) - (a.fav ? 1 : 0)) * (favs ? 1 : 0) || cmpEs(a.name, b.name);
}
function gMark(scroll) {
  const its = $$("#grid > [data-a=add]");
  if (!ui.gq || !its.length) { its.forEach((x) => x.classList.remove("ksel")); return; }
  ui.gsel = Math.max(0, Math.min(its.length - 1, ui.gsel || 0));
  its.forEach((x, i) => x.classList.toggle("ksel", i === ui.gsel && !(ui.ssel >= 0)));
  if (scroll) its[ui.gsel].scrollIntoView({ block: "nearest" });
}
// ↑ ↓ (y ← → en Fichas): d = ±1 lado a lado, ±"fila" arriba/abajo.
function gMove(d, rows) {
  const its = $$("#grid > [data-a=add]"); if (!its.length) return;
  let step = 1;
  if (rows) { const top = its[0].offsetTop; step = Math.max(1, its.filter((x) => x.offsetTop === top).length); }
  ui.gsel = Math.max(0, Math.min(its.length - 1, (ui.gsel || 0) + d * step)); gMark(true);
}
// ↑ ↓ entre las filas «Pagar a un proveedor» y los productos de abajo (en los 3 modos). Devuelve true si movió la marca de proveedor.
function supMark() {
  $$("#grid .supr").forEach((x, i) => { const on = i === ui.ssel; x.classList.toggle("ksel", on); x.setAttribute("aria-selected", on); });
  $$("#grid .vr").forEach((x, i) => x.classList.toggle("on", i === (ui.vsel || 0) && !(ui.ssel >= 0)));
  gMark(false);
  const on = $("#grid .supr.ksel"); if (on) on.scrollIntoView({ block: "nearest" });
}
function supMove(d) {
  if (!(ui.ssn > 0) || !$("#grid .supr")) return false;
  const v = vit(), nprod = v ? (ui.vlist || []).length : (ui.glist || []).length;
  if (ui.ssel >= 0) {
    if (d > 0) { if (ui.ssel < ui.ssn - 1) ui.ssel++; else if (nprod) { ui.ssel = -1; ui.gsel = 0; ui.vsel = 0; } else return true; }
    else if (ui.ssel > 0) ui.ssel--;
    supMark(); if (ui.ssel < 0) { const on = $("#grid .vr.on, #grid .ksel"); if (on) on.scrollIntoView({ block: "nearest" }); } return true;
  }
  if (d > 0) return false;
  const its = v ? [] : $$("#grid > [data-a=add]");
  let first = 1; if (!v && DB.cfg.view === "tiles" && its.length) { const top = its[0].offsetTop; first = Math.max(1, its.filter((x) => x.offsetTop === top).length); }
  if ((v ? (ui.vsel || 0) : (ui.gsel || 0)) < first) { ui.ssel = ui.ssn - 1; supMark(); return true; }
  return false;
}
// Inicio de la vitrina / escáner: al buscar se cambia por la lista y al agregar vuelve. Se guardan sus elementos y se
// vuelven a poner tal cual (las fotos no se recargan ni parpadean); solo se rehace si su contenido cambió.
function homePut(el, h) {
  if (el._gh === h) return;
  const c = el._home;
  if (c && c.h === h && c.nodes.length) el.replaceChildren(...c.nodes);
  else { el.innerHTML = h; el._home = { h, nodes: [...el.childNodes] }; }
  el._gh = h;
}
// «200*Dario»: proveedores que coinciden con lo escrito, como filas «Pagar S/ 200.00 a Dario» arriba de la lista de productos
// (tocar la fila, o Enter si es una sola, abre «Pagar» con el monto puesto). Solo con permiso de caja.
// ui.ssn = cuántas filas hay; ui.ssel = la marcada con ↑ ↓ (-1 = la marcada está en los productos). Si no hay productos que coincidan, empieza
// marcada la primera fila (Enter paga); si también hay productos (ej. Gloria), empieza marcado el primer producto (Enter pregunta).
function supBox(raw, nprod) {
  const none = () => { ui.ssn = 0; ui.ssel = -1; ui.sraw = ""; return ""; };
  const m = raw.match(/^([\d.,\/]+)\s*[*xX]\s*(.+)$/); if (!m || !can("caja") || !DB.supp.length) return none();
  const amt = r2(parseQty(m[1])), k = norm(m[2].trim()); if (!(amt > 0) || !k) return none();
  const ls = DB.supp.filter((s) => nameHit(s.name, k)).slice(0, 4); if (!ls.length) return none();
  if (ui.sraw !== raw) { ui.sraw = raw; ui.ssel = nprod ? -1 : 0; }
  ui.ssn = ls.length; if (ui.ssel >= ls.length) ui.ssel = ls.length - 1;
  return `<div class="supbox"><small class="sbt">Pagar a un proveedor</small>${ls.map((s, i) => { const b = suppBal(s); return `<button class="it supr${i === ui.ssel ? " ksel" : ""}" role="option" aria-selected="${i === ui.ssel}" data-a="paysup" data-id="${s.id}" data-m="${amt}"><span class="pvav" style="background:${pvCol(s.name)}">${esc(pvIni(s.name))}</span><div class="t"><b>${esc(s.name)}</b><small>${b > 0 ? "Le debes " + money(b) : "No le debes"}</small></div><span class="pp num">Pagar ${money(amt)}</span></button>`; }).join("")}</div>`;
}
// Lo que se ve a la derecha (vitrina, resultados o lista) se marca en su cajón para el CSS (antes: section.left:has(> #grid > .vit-home)).
function paintGrid() {
  paintGridIn(); const el = $("#grid"); if (!el) return;
  const hay = (c) => { for (const x of el.children) if (x.classList.contains(c)) return true; return false; }, h = hay("vit-home");
  el.classList.toggle("convit", h); el.parentElement.classList.toggle("convit", h); el.classList.toggle("conres", hay("vres")); el.classList.toggle("conprow", hay("prow"));
}
function paintGridIn() {
  const el = $("#grid"); if (!el) return;
  if (!DB.products.length) {
    el._gh = null; el.innerHTML = `<div class="empty hero" style="grid-column:1/-1"><h2>Empecemos por tus productos</h2><p>Agrégalos uno por uno, súbelos desde Excel o prueba primero con una lista de ejemplo.</p><div class="row" style="justify-content:center;gap:10px;flex-wrap:wrap">${can("precios") ? `<button class="btn" data-a="pnew">Agregar producto</button>` : ""}<button class="btn sec" data-a="sample">Cargar ejemplos</button></div></div>`;
    return;
  }
  const sm = scanMode(); document.body.classList.toggle("scanmode", sm); el.classList.toggle("scanlist", sm);
  document.body.classList.toggle("vit", sm && vit());
  document.body.classList.add("vtk"); // el ticket y los botones de pago se ven como en Vitrina en todos los modos (pedido de David)
  if (sm && vit() && !ui.q.trim() && !ui.cat) { homePut(el, vitHome()); ui.bump = null; ui.vlist = []; return; }
  if (sm && !ui.q.trim() && !ui.cat) { homePut(el, scanHome()); ui.bump = null; return; }
  const raw = ui.q.trim(), mm = raw.match(/^[\d.,\/]+\s*(?:k?g|gr)?\s*[*xX]\s*(.*)$/i), key = mm ? mm[1].trim() : raw, q = norm(key);
  const tops = ui.cat === "__top" ? topIds() : [];
  const catOk = (p) => !ui.cat || (ui.cat === "__top" ? tops.includes(p.id) : ui.cat === "__fav" ? p.fav : p.cat === ui.cat);
  let list = DB.products.filter((p) => p.on !== false && catOk(p) && (!q || nameHit(p.name, q) || (p.code || "") === key || (p.code || "").startsWith(key) || (p.pres || []).some((x) => x.code === key)));
  if (ui.cat === "__top" && !q) list.sort((a, b) => tops.indexOf(a.id) - tops.indexOf(b.id));
  else list = saleSort(list, key, q, !ui.cat);
  const sup = mm ? supBox(raw, list.length) : (ui.ssn = 0, ui.ssel = -1, ui.sraw = "", "");
  if (!list.length && sup) { el._gh = null; el.innerHTML = sup; ui.gq = null; ui.glist = []; ui.vlist = []; return; }
  if (!list.length) { el._gh = null; el.innerHTML = ui.cat === "__top" && !q ? `<div class="empty" style="grid-column:1/-1"><h2>Aún no hay más vendidos</h2><p>Aparecerán aquí con tus primeras ventas.</p></div>` : `<div class="empty" style="grid-column:1/-1"><h2>No encontré «${esc(raw)}»${ui.cat && !ui.cat.startsWith("__") ? ` en ${esc(ui.cat)}` : ""}</h2><p>${ui.cat ? "Toca «Todo» para buscar en todos los productos." : "Prueba con otro nombre o código, o usa «Monto» para cobrar un importe suelto."}</p></div>`; return; }
  if (sm && vit() && q) { ui.vsq = key; ui.vlist = list.slice(0, 12).map((p) => p.id); ui.vsel = Math.min(ui.vsel || 0, ui.vlist.length - 1); { const h = sup + vitResults(list.slice(0, 12), key); if (el._gh !== h) { el.innerHTML = h; el._gh = h; } } ui.bump = null; return; }
  // Resultados de la búsqueda (Escáner y Fichas): uno marcado que se mueve con las flechas y Enter agrega (gMark).
  if (q) { if (ui.graw !== raw) ui.gsel = 0; ui.graw = raw; ui.gq = key; ui.glist = list.slice(0, 120).map((p) => p.id); } else { ui.gq = null; ui.glist = []; }
  const inCart = {}; DB.cart.items.forEach((i) => { const r = resolveLine(i); if (r && !i.quick) inCart[i.id] = r3((inCart[i.id] || 0) + i.qty * r.f); });
  const MAXL = 120, shown = list.slice(0, MAXL);
  // Si la lista es la misma (solo cambió el ticket), no se vuelve a dibujar: solo se ponen las cantidades. En PC lentas redibujar 120 fichas por producto agregado pesaba.
  const html = sup + shown.map((p) => (sm ? rowHtml : tileHtml)(p, 0)).join("") + (list.length > MAXL ? `<p class="muted" style="grid-column:1/-1;padding:8px 4px">Mostrando ${MAXL} de ${list.length}. Escribe más para encontrar el producto.</p>` : "");
  if (el._gh !== html || !el.firstElementChild) { el.innerHTML = html; el._gh = html; }
  qtyMarks(el, inCart, sm); gMark();
  ui.bump = null;
}
// Pone o quita la cantidad que ya está en el ticket sobre cada ficha/fila, sin redibujar la lista.
function qtyMarks(el, inCart, sm) {
  el.querySelectorAll("[data-a=add][data-id]").forEach((b) => {
    const id = b.dataset.id, q = inCart[id], cur = b.querySelector(sm ? ".pq" : ".qty");
    b.classList.toggle("in", !!q);
    if (!q) { if (cur) cur.remove(); return; }
    const txt = fmtQ(q) + ((prod(id) || {}).unit === "kg" ? " kg" : ""), bump = !sm && ui.bump === id;
    if (cur && cur.textContent === txt && !bump) return;
    const n = document.createElement("span"); n.className = (sm ? "pq" : "qty") + " num" + (bump ? " bump" : ""); n.textContent = txt;
    if (cur) cur.replaceWith(n); else if (sm) b.insertBefore(n, b.querySelector(".pp")); else (b.querySelector(".pbox") || b).appendChild(n);
  });
}
// Texto del buscador. En PC con tema claro el campo lleva las etiquetas «CÓDIGO»/«ANULAR» y «ENTER» (CSS), así el texto es corto
// (David, 6 dic 2026: buscador «CÓDIGO» como el campo de una caja de súper).
const qLbl = () => DESK() && document.documentElement.dataset.theme !== "dark";
const qPh = () => ui.anula ? (qLbl() ? "Cantidad*código · Esc cancela" : "Anular: cantidad*código y Enter (Esc cancela)") : DESK() ? "Código o nombre" : "Busca o escanea";
function paintTickets() {
  const el = $("#tks"); if (!el) return;
  el.innerHTML = DB.tickets.map((t, i) => `<button class="tk ${i === DB.cur ? "on" : t.items.length ? "esp" : ""} ${t.mesa ? "mesa" : ""}" data-a="tk" data-i="${i}">${esc(t.mesa || t.prev || t.name ? ticketLabel(t) : "T" + t.n)}<small class="num">${t.items.length ? money(ticketTotal(t)).replace(/^S\/ /, '<i class="cu">S/ </i>') : "vacío"}</small></button>`).join("");
  // Si las fichas no entran (se deslizan), la del ticket que estás usando siempre queda a la vista.
  const on = el.querySelector(".tk.on"); if (on && el.scrollWidth > el.clientWidth + 2) el.scrollLeft = Math.max(0, on.offsetLeft - el.offsetLeft - el.clientWidth + on.offsetWidth + 4);
}
// «S/ » en su propia etiqueta (`.cu`): en la caja «Kroger» (PC, tema claro) el ticket va sin «S/» en cada línea, como un recibo.
const cuS = (t) => t.replace(/^S\/ /, '<i class="cu">S/ </i>');
const nItems = (n) => `${n} ${n === 1 ? "producto" : "productos"}`;
// Ticket vacío: el letrero de la tienda como los de los súper de EE. UU. (David, 22 dic 2026: «una mejora muy buena… que se vea
// profesional, investiga cómo se ven los de Estados Unidos y cópiate»): letras corpóreas («channel letters») sobre el panel rojo que
// se encienden por dentro. Solo se ve en PC con tema claro (CSS); en lo demás sigue el dibujo de siempre.
function celSign() {
  const lg = logoDe("cel"); if (lg) return celLogo(lg);
  const n = String((DB.biz && DB.biz.name) || "Caja Fácil").trim(), k = TB_KIND.exec(n), t = k ? k[2] : n, L = t.length;
  const off = (L > 16 ? [t] : [...t]).map((x) => `<i class="cll">${esc(x)}</i>`).join("");
  return `<span class="celg" aria-hidden="true"><i class="clh"></i><b class="cl0"><i class="cle"></i><b class="cl3"><b class="clf"><i class="clw"><i class="clsh"></i></i>`
    + `<b class="clk"><img class="clp" alt=""><img class="clp" alt=""><img class="clp" alt=""><i class="clb"></i></b>`
    + `<b class="cln" data-l="${L > 16 ? 3 : L > 11 ? 2 : 1}">${k ? `<span class="tb-k">${esc(k[1])}</span>` : ""}<b class="clo"><i class="cly clg">${esc(t)}</i><i class="cly clt">${esc(t)}</i><i class="cly clz">${off}</i></b></b></b></b></b></span>`;
}
// Lo mismo con el logo propio de la tienda (`LOGOS` en 10-ui): sin panel rojo, sus letras en 3D sueltas y la bolsa, donde caen los productos.
function celLogo(L) {
  const im = '<img class="clp" alt="">';
  return `<span class="celg lg" aria-hidden="true"><i class="clh"></i><b class="cl0"><b class="cl3"><b class="clf" style="aspect-ratio:${L.ar}"><img class="cly" src="${lgUrl("letras")}" alt="">`
    + `<b class="clz">${L.t.map((t) => `<i class="cll" style="background-image:url(${lgUrl("apagado")});${t}"></i>`).join("")}</b><img class="cly clg" src="${lgUrl("luz")}" alt="">`
    + `<b class="clk" style="${L.b}">${im}${im}${im}<img class="clb" src="${lgUrl("bolsa")}" alt=""></b></b></b></b></span>`;
}
// Cada 12 s: caen 3 productos a la canasta (como los que entran al logo en la animación de Walmart de 2025), las letras se encienden
// una por una y el letrero gira hacia el cliente con un brillo. Va por partes para que la PC mueva poco a la vez. Web Animations
// API, solo transform/opacity, y quieto entre una y otra: quieto no gasta nada. No corre con la pestaña escondida, con una ventana
// abierta (cobro) ni si el letrero no se ve. SÍ corre con «reducir movimiento» de Windows y en el modo rápido (David, 17 dic 2026:
// en la NCR no giraba; «quiero que gire aunque esté bajo rendimiento»). Las fotos son las de `img.js` (sin ellas, solo la luz).
const CEL_E = " translateX(calc(50% - 1px)) rotateY(90deg) translateX(50%)", CEL_P = [["palta", "pan", "naranja"], ["zanahoria", "queso", "limon"], ["choclo", "pollo", "jugo"], ["platano", "brocoli", "galleta"]];
// 1 ene 2027: el letrero nunca le quita fuerza a la venta. No empieza si hace menos de 4 s se tocó algo y se corta con la primera tecla o
// toque (el lector del siguiente cliente lo agarraba a medio giro). Y en el modo rápido va a 30 cuadros por segundo: se ve igual y dibuja la mitad.
const celB = (p, a, b) => 3 * (1 - p) * (1 - p) * p * a + 3 * (1 - p) * p * p * b + p * p * p;
const celCurva = (x, c) => { let lo = 0, hi = 1; for (let i = 0; i < 22; i++) { const m = (lo + hi) / 2; if (celB(m, c[0], c[2]) < x) lo = m; else hi = m; } return celB((lo + hi) / 2, c[1], c[3]); }; // cubic-bezier(x1,y1,x2,y2)
// Escalera de 30 por segundo con la misma curva: entre un escalón y otro no cambia nada y el navegador no vuelve a dibujar.
function cel30(ms, e) {
  const n = Math.max(1, Math.round(ms * 0.03)), c = e === "ease-in-out" ? [0.42, 0, 0.58, 1] : e ? e.slice(13, -1).split(",").map(Number) : null, r = [];
  for (let i = 0; i < n; i++) { const v = i / (n - 1 || 1), y = +(c ? celCurva(v, c) : v).toFixed(4); r.push(`${y} ${(i / n * 100).toFixed(2)}% ${((i + 1) / n * 100).toFixed(2)}%`); }
  return `linear(${r.join(",")})`;
}
const celLin = () => document.documentElement.classList.contains("lite") && !!(window.CSS && CSS.supports && CSS.supports("animation-timing-function", "linear(0, 0.5 50%, 1)"));
let celN = 0, celT = 0, celR = 0, celU = 0, celV = 0;
function celCorta() {
  celV++; clearTimeout(celT); ["keydown", "pointerdown"].forEach((t) => window.removeEventListener(t, celCorta, true));
  const g = document.querySelector("#view .cart-empty .celg"); if (g && g.getAnimations) g.getAnimations({ subtree: true }).forEach((a) => a.cancel());
}
function celGo() {
  const m = $("#modal");
  if (document.hidden || (m && !m.hidden)) return;
  const g = document.querySelector("#view .cart-empty .celg"); if (!g || !g.animate) return;
  if (g.checkVisibility ? !g.checkVisibility() : !g.offsetParent) return;
  const quieto = Date.now() - toque; clearTimeout(celR); if (quieto < 4000) { celR = setTimeout(celGo, 4050 - quieto); return; } // alguien está usando la caja: gira apenas pare
  if (!g.querySelector(".cl3") || !g.querySelector(".clz") || g.querySelector(".clz").getAnimations().length || Date.now() - celU < 9000) return;
  celU = Date.now(); const v = ++celV, set = CEL_P[celN++ % CEL_P.length];
  ["keydown", "pointerdown"].forEach((t) => window.addEventListener(t, celCorta, { capture: true, passive: true }));
  // Las fotos de los productos se alistan antes de empezar: si llegaban a mitad, esa parte la movía el hilo de la caja (y no el dibujo solo).
  Promise.all([...g.querySelectorAll(".clp")].map((im, i) => { const u = IB(set[i]); if (!u) return null; if (im.getAttribute("src") !== u) im.src = u; return im.decode ? im.decode().catch(() => {}) : null; }))
    .then(() => requestAnimationFrame(() => { if (v === celV && g.isConnected) celMueve(g, v); }));
}
function celMueve(g, v) {
  const q = (s) => g.querySelector(s), lg = g.classList.contains("lg"), ls = [...g.querySelectorAll(".cll")], fin = ls.length * 45 + 160, D = 880 + fin, lin = celLin();
  // En el modo rápido todo cae en los mismos 30 cuadros por segundo (tiempos redondeados a 1/30 s): así no se dibuja nada entre uno y otro.
  const r30 = (ms) => Math.round(ms * 0.03) / 0.03, mueve = (x, kf, o) => { if (!x) return; if (lin) { const d = Math.max(1 / 0.03, r30(o.duration)); o = { duration: d, delay: r30(o.delay || 0), easing: cel30(d, o.easing) }; } x.animate(kf, o); };
  // 1) Se apaga y caen los productos; la canasta se hunde un poquito con cada uno.
  if (!lg) mueve(q(".clg"), [{ opacity: 1 }, { opacity: 0, offset: 0.12 }, { opacity: 0, offset: 0.64 }, { opacity: 1 }], { duration: 1400 });
  g.querySelectorAll(".clp").forEach((im, i) => {
    if (!im.getAttribute("src")) return;
    const x = [-12, 11, -2][i], r = [-50, 40, -30][i];
    mueve(im, [{ opacity: 0, transform: `translate(${x * 2}px,-146px) rotate(${r}deg)`, easing: "linear" }, { opacity: 1, transform: `translate(${x * 1.8}px,-128px) rotate(${r * 0.86}deg)`, offset: 0.16, easing: "cubic-bezier(.5,0,.9,.6)" },
      { opacity: 1, transform: `translate(${x * 0.5}px,-10px) rotate(${r * 0.1}deg)`, offset: 0.86, easing: "linear" }, { opacity: 1, transform: "translate(0,12px) rotate(0deg) scale(.5)" }], { duration: 460, delay: 80 + i * 220 });
  });
  // La canasta se hunde tres veces (220 ms cada una, curva .23,1,.32,1) en UNA sola animación: con tres a la vez, el navegador las movía con el hilo de la caja.
  const baja = (t) => { const p = celCurva(t, [0.23, 1, 0.32, 1]), y = p < 0.3 ? p / 0.3 : (1 - p) / 0.7; return { transform: `translateY(${(4 * y).toFixed(2)}px) scaleY(${(1 - 0.07 * y).toFixed(4)})` }; };
  mueve(q(".clb"), [0, 1, 2].flatMap((n) => Array.from({ length: 13 }, (_, i) => baja(i / 13))).concat(baja(1)), { duration: 660, delay: 510 });
  mueve(q(".clz"), [{ opacity: 0 }, { opacity: 1, offset: 160 / D }, { opacity: 1 }], { duration: D });
  // 2) Las letras se encienden una por una y el letrero, ya prendido, gira hacia el cliente y vuelve, con un brillo que cruza el
  // panel. Se arma recién aquí (y no todo junto al empezar) para que en una PC lenta no se junte el trabajo en un solo cuadro.
  clearTimeout(celT); celT = setTimeout(() => {
    if (!g.isConnected || v !== celV) return;
    ls.forEach((l, i) => mueve(l, [{ opacity: 1 }, { opacity: 1, offset: (i * 45) / (fin + 200) }, { opacity: 0, offset: (i * 45 + 100) / (fin + 200) }, { opacity: 0 }], { duration: fin + 200 }));
    [[q(".cl3"), ""], [q(".cle"), CEL_E]].forEach(([x, e]) => mueve(x, [-26, -3, -26].map((a, i) => ({ transform: `rotateY(${a}deg)${e}`, offset: [0, 0.45, 1][i], easing: "cubic-bezier(.65,0,.35,1)" })), { duration: lg ? 1000 : 1150, delay: 400 }));
    if (lg) return void mueve(q(".clg"), [{ opacity: 0 }, { opacity: 1, offset: 0.45 }, { opacity: 0 }], { duration: 700, delay: 530, easing: "ease-in-out" }); // sin panel no hay brillo que cruce: se iluminan las letras
    mueve(q(".clsh"), [{ transform: "translateX(-140%) skewX(-18deg)" }, { transform: "translateX(620%) skewX(-18deg)" }], { duration: 750, delay: 600, easing: "cubic-bezier(.3,0,.2,1)" });
  }, 850);
}
setInterval(celGo, 12000);
// Mensaje para el cajero en la franja de abajo: dice cómo está la caja y qué toca hacer (David, 21 dic 2026: «investiga las cajas
// de EE. UU. y cópiate»; sale del «Focus Bar» y la «Status Bar» de Oracle Xstore). Verde = lista, ámbar = aviso, rojo = anulando.
function stMsg() {
  if (ui.pay && ui.mk === "pay") { // qué toca hacer en el cobro
    const m = ui.pay.method;
    return ["ok", ui.pay.split ? "Anota con qué paga cada parte" : m === "yape" || m === "plin" ? `Pide el ${METHODS[m]}. Cuando llegue, aprieta Enter` : m === "efectivo" ? "Enter si paga exacto, o toca el billete que te dio" : m === "credito" ? (cli(DB.cart.client) ? "Enter para anotarlo en su cuenta" : "Elige a qué cliente le fías") : "Pasa la tarjeta en el POS. Cuando apruebe, aprieta Enter"];
  }
  if (ui.tab !== "venta") return mkMsg();
  if (ui.anula) return ["bad", "Anulando. Escanea el producto que vas a quitar. Esc para salir"];
  if (!openShifts().length) return ["warn", "Caja cerrada. Se abre al cobrar la primera venta"];
  if (!navigator.onLine) return ["warn", "Sin internet. Sigue vendiendo: se sube solo cuando vuelva"];
  if (ui.done) return ["ok", "Venta terminada. Escanea el siguiente producto"];
  return ["ok", DB.cart.items.length ? "Escanea otro producto o cobra con F9 o F10" : "Caja lista. Escanea el primer producto"];
}
function stPaint() {
  const el = $("#stmsg"); if (!el) return;
  const [c, t] = stMsg(); if (el.textContent === t && el.classList.contains(c)) return;
  // Solo se cambia lo que cambió y el texto por dentro: poner un texto nuevo con textContent hacía recalcular toda la pantalla.
  if (el.className !== "msg " + c) el.className = "msg " + c;
  if (el.firstChild) el.firstChild.nodeValue = t; else el.textContent = t;
}
// 24 dic 2026 (David: «que mañana vaya fluido»): con cada producto se rehacía TODO el ticket y el navegador volvía a calcular cada
// línea; con 30 productos tardaba el doble que con uno. Ahora se cambian solo las piezas que cambiaron (a y b = lo que había y lo que toca).
// Si el cursor está dentro del ticket (− +, descuento…) devuelve false y se rehace entero, como siempre.
function ticketRetoca(el, a, b) {
  const ae = document.activeElement; if (ae && ae !== document.body && el.contains(ae)) return false;
  const R = $(".rhead", el), L = $(".lines", el), T = $(".tot", el), P = $(".paybox", el);
  if (!R || !L || !T || !P || L.children.length !== a.l.length + 1) return false; // +1: la cabecera de las columnas
  if (a.r !== b.r) R.outerHTML = b.r;
  const x = a.l, y = b.l; let i = 0; while (i < x.length && i < y.length && x[i] === y[i]) i++;
  if (y.length === x.length - 1 && y.slice(i).every((h, j) => h === x[i + 1 + j])) L.children[i + 1].remove(); // se quitó una línea
  else {
    for (let j = i; j < y.length && j < x.length; j++) if (x[j] !== y[j]) L.children[j + 1].outerHTML = y[j];
    for (let j = x.length; j > y.length; j--) L.lastElementChild.remove();
    if (y.length > x.length) L.insertAdjacentHTML("beforeend", y.slice(x.length).join(""));
  }
  // Tocar una línea (o ↑ ↓) la marca directo en la pantalla: se deja marcada solo la que toca.
  for (const n of L.children) if (n.dataset.k) n.classList.toggle("sel", n.dataset.k === ui.sel);
  if (a.t !== b.t) { if (/<input/.test(a.t + b.t)) T.outerHTML = b.t; else retoca(T, b.t); }
  if (a.p !== b.p) retoca(P, b.p);
  return true;
}
// Deja «n» igual que el HTML «h» cambiando solo los textos, clases y piezas distintas (los dibujos y logos no se vuelven a cargar).
function retoca(n, h) {
  const t = document.createElement("template"); t.innerHTML = h;
  (function igual(a, b) {
    if (a.nodeType !== 1) { if (a.nodeValue !== b.nodeValue) a.nodeValue = b.nodeValue; return; }
    for (const x of [...b.attributes]) if (a.getAttribute(x.name) !== x.value) a.setAttribute(x.name, x.value);
    for (const x of [...a.attributes]) if (!b.hasAttribute(x.name)) a.removeAttribute(x.name);
    let x = a.firstChild, y = b.firstChild;
    while (y) { const y2 = y.nextSibling; if (!x) a.appendChild(y); else { const x2 = x.nextSibling; if (x.nodeType === y.nodeType && x.nodeName === y.nodeName) igual(x, y); else a.replaceChild(y, x); x = x2; } y = y2; }
    while (x) { const x2 = x.nextSibling; x.remove(); x = x2; }
  })(n, t.content.firstElementChild);
}
function paintCart() {
  const el = $("#cart"); if (!el) return;
  const t = DB.cart, T = cartTotals(), lines = T.lines, cobra = can("cobrar"), c = cli(t.client), doc = t.doc || DB.cfg.docDef || "NV";
  // Tras cobrar, si la caja pasó a un ticket en espera, «¡Vendido!» se sigue viendo hasta que se escanea algo o se sigue.
  if (lines.length && !(ui.doneTk === t && t.items.length === ui.doneN)) ui.done = null;
  const bar = $("#cartbar");
  if (!(ui.done && saleById(ui.done))) ui.done = null;
  stPaint();
  if (ui.done && saleById(ui.done)) { const h = doneHtml(saleById(ui.done)); if (el._gh !== h) { el.innerHTML = h; el._gh = h; } el._pz = null; if (bar) bar.hidden = true; marca("m-barra", false); return; }
  ui.done = null;
  if (!lines.length) document.body.classList.remove("cart-open");
  if (!lines.some((x) => lineKey(x.l.id, x.l.pres) === ui.sel)) ui.sel = lines.length ? lineKey(lines[lines.length - 1].l.id, lines[lines.length - 1].l.pres) : null;
  const debt = c ? balanceOf(c) : 0, pts = c && DB.cfg.pts.on ? pointsOf(c) : 0, dis = lines.length ? "" : "disabled";
  const fresh = ui.fresh; ui.fresh = null;
  const hR = `<div class="rhead${DB.tickets.length > 1 ? " contk" : ""}">
        <div class="rtop"><span class="rtime num">${hhmm(Date.now())}</span><button class="cart-x" data-a="closecart" aria-label="Cerrar ticket">${svg("close")}</button></div>
        <div class="rmeta">${t.mesa || t.prev ? `<b class="tkn">${esc(ticketLabel(t))}</b>` : `<button class="tkn" data-a="tkname" title="Ponerle un nombre a este ticket">${esc(ticketLabel(t))}${svg("edit")}</button>`}
          <span class="racts"><button class="ib" data-a="tknew" title="Poner en espera y atender a otro cliente (F5)">${svg("hold")}<span>En espera</span></button>${lines.length || DB.tickets.length > 1 ? `<button class="ib" data-a="clear" title="${DB.tickets.length > 1 ? "Quitar este ticket" : "Vaciar el ticket"}">${svg("trash")}<span>${DB.tickets.length > 1 ? "Quitar" : "Vaciar"}</span></button>` : ""}</span></div>
        ${DB.tickets.length > 1 ? `<div class="tks" id="tks"></div>` : ""}
        <div class="who">
          <button class="cl ${c ? "set" : ""}" data-a="pickcli">${c ? `<span class="av" style="--h:${avHue(c)}">${esc(initials(c.name))}</span>` : `<span class="av none">${svg("user")}</span>`}<span><b>${c ? esc(c.name) : "Público general"}</b><small>${c ? `${c.doc ? esc(c.dt) + " " + esc(c.doc) : "Sin documento"}${debt > 0 ? " · debe " + money(debt) : ""}${pts ? ` · ${pts} pts` : ""}` : "Elegir cliente"}</small></span></button>
          <div class="seg" role="group" aria-label="Comprobante">${Object.keys(DOCS).map((d) => `<button class="${doc === d ? "on" : ""}" data-a="doc" data-d="${d}" title="${DOCS[d]}">${d === "NV" ? "Nota" : DOCS[d]}</button>`).join("")}</div>
          <button class="docb" data-a="tkmenu" title="Comprobante, cliente y ticket">${doc === "NV" ? "Nota" : DOCS[doc]}<i>▾</i></button>
        </div>
      </div>`, hL = lines.map(({ l, r }) => { const k = lineKey(l.id, l.pres), im = r.p ? pimg(r.p, "lim") : ""; return `<div class="ln ${ui.sel === k ? "sel" : ""} ${fresh === k ? "fresh" : ""}${r.unit === "kg" ? " kg" : l.qty === 1 ? " q1" : ""}${r.name.length > 21 ? " nl" : ""}${r.name.length > 30 ? " nx" : ""}${fmtQ(l.qty).length > 4 ? fmtQ(l.qty).length > 5 ? " ql qx" : " ql" : ""}${money(r2(r.price * l.qty)).length > 9 ? " al" : ""}" data-a="sel" data-k="${k}">
        <span class="qc step"><button class="sb" data-a="dec" data-k="${k}" aria-label="Quitar uno">−</button><button class="qv num" data-a="qedit" data-k="${k}" aria-label="Cambiar cantidad">${fmtQ(l.qty)}${r.unit === "kg" ? `<small class="qu"> kg</small>` : ""}</button><button class="sb" data-a="inc" data-k="${k}" aria-label="Agregar uno">+</button></span>
        <span class="nm${im.startsWith("<img") ? " conimg" : ""}">${im}<span><b>${esc(r.name)}</b>${r.code ? `<small>Cód. ${esc(r.code)}</small>` : ""}</span></span>
        <button class="pu num ${l.pr != null || r.tier ? "chg" : ""}${r.unit === "kg" || r.tier ? " consm" : ""}" data-a="lprice" data-k="${k}" title="${r.tier ? (r.tn === "oferta" ? "Precio de oferta" : r.tn === "pack" ? "Promo " + tierName(r) : "Precio por mayor") : "Cambiar precio"}">${cuS(money(r.price))}${r.unit === "kg" ? "<small>/kg</small>" : r.tier ? `<small>${tierTag(r)}</small>` : ""}</button>
        <span class="amt num">${cuS(money(r2(r.price * l.qty)))}</span>
        <button class="rm" data-a="rmline" data-k="${k}" aria-label="Quitar ${esc(r.name)}">${svg("close")}</button>${r.tier && r.base > r.price ? `<span class="ahs">${tierName(r)} · antes ${money(r.base)}${r.unit === "kg" ? " el kg" : " c/u"} · ahorras ${money(r2((r.base - r.price) * l.qty))}</span>` : ""}</div>`; }),
  hT = `<div class="tot${lines.length ? "" : " vac"}">
        ${lines.length ? `<div class="tart"><i>Artículos</i><b class="num">${T.count}</b></div><div class="trow"><div class="trl${ui.showDisc || t.disc ? " condis" : ""}">${ui.showDisc || t.disc ? `<label class="disc"><span>Descuento S/</span><input class="inp num" id="disc" data-in="disc" inputmode="decimal" placeholder="0.00" value="${t.disc ? t.disc : ""}"></label>` : `<b class="tdv num">0.00</b><button class="link xs" data-a="showdisc">+ Descuento</button>`}</div>
          <div class="sumx" ${DB.cfg.igvOn || T.disc ? "" : "hidden"}><span>Subtotal <b class="num">${money(T.sub)}</b></span>${DB.cfg.igvOn ? `<span>IGV ${DB.cfg.igv}% <b class="num">${money(T.igv)}</b></span>` : ""}</div></div>` : ""}
        <div class="bigtot${T.red ? " conred" : ""}"><span>Total<small>${nItems(T.count)}${T.disc ? ` · descuento ${money(T.disc)}` : ""}${T.red ? ` · redondeo ${T.red > 0 ? "−" : "+"}${money(Math.abs(T.red))}` : ""}</small><em class="tt-l">Total a pagar</em><small class="tt-n">${nItems(T.count)}${T.disc ? `<i class="tt-ds"> · descuento ${money(T.disc)}</i>` : ""}</small>${T.red ? `<i class="tt-rd">Redondeo ${T.red > 0 ? "−" : "+"}${money(Math.abs(T.red))}</i>` : ""}</span><b class="num" id="cartTotal" data-n="${money(T.total).length}">${money(T.total).replace(/^S\/ /, '<i class="cur">S/ </i>')}</b></div>
      </div>`, hP = `<div class="paybox${cobra ? " conpay" : ""}">
      ${cobra ? `<div class="paymini pay4 pay2"><button class="pm efectivo" data-a="pay" data-m="efectivo" ${dis}><small class="pc">Pagar con</small>Efectivo<span class="pmx num">${lines.length ? money(T.total) : "<small>Agrega un producto</small>"}</span><span class="kbd">F9</span><i class="pmk" aria-hidden="true">${svg("money")}</i><span class="pmc" aria-hidden="true"><small>${svg("money")}Efectivo</small><b data-n="${money(T.total).length}">${money(T.total)}</b></span></button><button class="pm yape" data-a="pay" data-m="yape" ${dis}><small class="pc">Pagar con</small>Yape<span class="kbd">F10</span><span class="pmc" aria-hidden="true"><small><img src="img/pagos/yape.png" alt="">Yape</small><b data-n="${money(T.total).length}">${money(T.total)}</b></span></button></div>`
      : `<button class="cobrar" data-a="prevsave" ${dis}><span>Guardar preventa</span><span class="kbd">F2</span></button><p class="phint">El cliente paga en caja con el número de preventa.</p>`}
    </div>`;
  const html = `<div class="cart-in">
    <div class="paper">
      ${hR}
      <div class="lines${lines.length ? " hay" : ""}">${lines.length ? `<div class="lh" aria-hidden="true"><span>Cant.</span><span>Producto</span><span>P. unit.</span><span>Importe</span><span></span></div>` + hL.join("") : `<div class="cart-empty">${svg("scan")}${celSign()}<p><b>Escanea o busca un producto</b></p></div>`}</div>
      ${hT}
    </div>
    ${hP}</div>`;
  // Si el ticket no cambió, no se rehace (sin parpadeo). Si ya tenía productos, se cambia solo la línea y los montos que cambiaron.
  const pz = lines.length ? { r: hR, l: hL, t: hT, p: hP } : null;
  if (el._gh !== html) { if (pz && el._pz && ticketRetoca(el, el._pz, pz)) paintCart.rt = true; else el.innerHTML = html; el._gh = html; }
  el._pz = pz;
  paintTickets();
  // Mostrar la línea elegida en el siguiente cuadro (antes medía la pantalla en medio de pintar: lento en la NCR).
  cancelAnimationFrame(paintCart.raf); paintCart.raf = requestAnimationFrame(() => { const sel = $(".ln.sel"); if (paintCart.rt) { paintCart.rt = false; for (let n = sel && sel.parentElement; n && n.id !== "cart"; n = n.parentElement) if (n.scrollTop) n.scrollTop = 0; } if (sel && sel.scrollIntoViewIfNeeded) sel.scrollIntoViewIfNeeded(false); else if (sel) sel.scrollIntoView({ block: "nearest" }); });
  if (bar) {
    bar.hidden = !lines.length; marca("m-barra", !bar.hidden);
    const hB = `<button class="cb-open ${fresh ? "bump" : ""}" data-a="opencart"><span class="cbn num">${T.count}</span><span class="cbt">Ver ticket<b class="num">${money(T.total)}</b></span></button>${cobra ? `<button class="cb-pay" data-a="pay" data-m="efectivo">Cobrar</button>` : `<button class="cb-pay" data-a="prevsave">Guardar</button>`}`;
    if (bar._h !== hB) { bar.innerHTML = hB; bar._h = hB; }
  }
}
// Después de cobrar: el ticket muestra el vuelto bien grande hasta que empiece la siguiente venta.
function doneHtml(s) {
  const pays = paysOf(s), cash = s.recv > 0 && pays.some((p) => p.m === "efectivo"), c = cli(s.client);
  return `<div class="cart-in fin"><div class="paper done" role="status">
    <div class="rtop"><span class="rtime num">${hhmm(s.t)}</span><button class="cart-x" data-a="newsale" aria-label="Cerrar">${svg("close")}</button></div>
    <div class="stamp">${svg("check")}<span>¡Vendido!</span></div>
    <p class="dno">${DOCS[s.doc ? s.doc.type : "NV"]} ${docNo(s)}${s.cname ? ` · ${esc(s.cname)}` : ""}</p>
    ${cash ? `<div class="vu"><span>Vuelto</span><b class="num" id="doneChange">${money(s.change)}</b><small>Pagó con ${money(s.recv)} · total ${money(s.total)}</small></div>`
      : `<div class="vu paid"><span>${esc(methodLabel(s))}</span><b class="num">${money(s.total)}</b><small>${s.ref ? "Operación " + esc(s.ref) : pays.some((p) => p.m === "credito") ? "Anotado en la cuenta del cliente" : "Pago completo"}</small></div>`}
    ${s.ptsEarn ? `<p class="dpts">${esc(s.cname.split(" ")[0])} ganó ${s.ptsEarn} puntos</p>` : ""}
    <div class="dacts"><button class="btn sec" data-a="print" data-id="${s.id}">${svg("print", "bi")}Imprimir</button><button class="btn sec" data-a="wa" data-id="${s.id}">${svg("wa", "bi")}WhatsApp${c && c.phone ? "" : ""}</button></div>
    <button class="link" data-a="seercpt" data-id="${s.id}">Ver comprobante</button>${pmChgOk(s) ? `<button class="link" data-a="pmchg" data-id="${s.id}" data-f="1">¿Te equivocaste? Cambiar medio de pago</button>` : ""}
    ${doneXHtml(s, pays, cash, c)}
  </div>
  <div class="paybox"><button class="cobrar next" data-a="newsale"><span class="nvi">${svg("venta")}</span><span class="nvt">${DB.cart.items.length ? "Seguir con " + esc(ticketLabel(DB.cart)) : "Nueva venta"}<small>${DB.cart.items.length ? `${esc(ticketLabel(DB.cart))} estaba en espera · ${money(ticketTotal(DB.cart))}` : "O escanea el siguiente producto"}</small></span><span class="kbd">Enter</span></button><p class="phint">${DB.cart.items.length ? `${esc(ticketLabel(DB.cart))} estaba en espera (${money(ticketTotal(DB.cart))}).` : "O escanea el siguiente producto y seguimos."}</p></div></div>`;
}
// «Entregue el vuelto» (como el «Issue Change» de Oracle Retail POS): solo se ve en PC con tema claro; en oscuro y celular, lo de arriba.
function doneXHtml(s, pays, cash, c) {
  const vuelto = cash && s.change > 0, fiado = pays.some((p) => p.m === "credito"), one = pays.length === 1;
  const t = vuelto ? "Entregue el vuelto" : cash && one ? "Pago exacto · sin vuelto" : fiado && one ? "Anotado en la cuenta" : "Venta pagada";
  const k = vuelto || (cash && one) ? "Vuelto" : fiado && one ? `Fiado a ${s.cname || "cliente"}` : `Pagado con ${methodLabel(s)}`;
  const v = vuelto || (cash && one) ? s.change : s.total;
  const h = vuelto ? "Cuente el vuelto y cierre el cajón" : cash && one ? "Pagó justo: no hay vuelto" : fiado && one ? "Quedó en su cuenta de fiados" : s.ref ? "Operación " + esc(s.ref) : "Pago completo";
  const cells = [["Total", money(s.total)], cash ? ["Efectivo recibido", money(s.recv)] : ["Medio de pago", esc(methodLabel(s))], ["Productos", String(s.items.length)]];
  if (s.cname) cells.push(["Cliente", esc(s.cname)]);
  const vs = money(v).replace(/^S\/ /, "");
  const dm = one ? pays[0].m : "mix";
  return `<div class="dx" data-m="${dm}">
    <div class="dxh"><b>${t}</b><span class="num">${DOCS[s.doc ? s.doc.type : "NV"]} ${docNo(s)} · ${hhmm(s.t)}</span></div>
    <div class="dxs">${cells.map(([a, b]) => `<span>${a}<b class="num">${b}</b></span>`).join("")}</div>
    <div class="dxb">
      <div class="dxv"><span class="dxk">${esc(k)}</span><div class="dxn"><i>S/</i><b class="num" data-n="${vs.length}">${vs}</b></div><span class="dxt">${h}</span></div>
      ${s.ptsEarn ? `<p class="dxp">${esc(s.cname.split(" ")[0])} ganó ${s.ptsEarn} puntos</p>` : ""}
      <p class="dxq">¿Ticket para el cliente?</p>
      <div class="dxa"><button data-a="print" data-id="${s.id}">${svg("print")}Imprimir</button><button data-a="wa" data-id="${s.id}">${svg("wa")}WhatsApp</button><button data-a="seercpt" data-id="${s.id}">${svg("ventas")}Ver comprobante</button></div>
      ${pmChgOk(s) ? `<button class="dxc" data-a="pmchg" data-id="${s.id}" data-f="1">¿Te equivocaste? Cambiar medio de pago</button>` : ""}
    </div></div>`;
}

/* ---------- cliente y comprobante del ticket ---------- */
function pickClient(cb) {
  const list = () => {
    const q = norm(ui.pcq || ""), cs = DB.clients.filter((c) => !q || nameHit(c.name, q) || (c.doc || "").includes(ui.pcq || "") || (c.phone || "").includes(ui.pcq || "")).sort((a, b) => cmpEs(a.name, b.name)).slice(0, 60);
    return cs.map((c) => { const d = balanceOf(c); return `<button class="it" data-a="clipick" data-id="${c.id}"><span class="av" style="--h:${avHue(c)}">${esc(initials(c.name))}</span><div class="t"><b>${esc(c.name)}</b><small>${c.doc ? esc(c.dt + " " + c.doc) : "Sin documento"}${c.phone ? " · " + esc(fmtPhone(c.phone)) : ""}</small></div>${d > 0 ? `<div class="v num warn">Debe ${money(d)}</div>` : ""}</button>`; }).join("") || `<p class="muted" style="padding:10px 2px">No encontré clientes con ese dato.</p>`;
  };
  ui.clicb = cb || null;
  openModal(`<h2>Cliente de esta venta</h2>
    <input class="inp" id="pcq" type="search" placeholder="Nombre, DNI, RUC o celular" value="${esc(ui.pcq || "")}" autofocus autocomplete="off" style="margin-bottom:10px">
    <div class="list scroll" id="pclist">${list()}</div>
    <div class="btns h"><button class="btn sec" data-a="clinone">Público general</button><button class="btn" data-a="clinew">+ Cliente nuevo</button></div>`, "wide");
  ui.mk = "pickcli"; ui.pclist = list;
}
function setClient(id) {
  DB.cart.client = id || ""; const c = cli(id);
  if (c && c.dt === "RUC" && rucOk(c.doc) && (DB.cart.doc || DB.cfg.docDef) === "NV") DB.cart.doc = "F";
  if (c && c.dt === "DNI" && (DB.cart.doc || DB.cfg.docDef) === "F") DB.cart.doc = "B";
  saveCart(); const cb = ui.clicb; ui.clicb = null; closeModal(); paintSale(); if (cb) cb();
}
function docCheck() {
  const t = DB.cart, doc = t.doc || DB.cfg.docDef || "NV", c = cli(t.client), T = cartTotals();
  if (doc === "F" && (!c || c.dt !== "RUC" || !rucOk(c.doc))) return "Para factura elige un cliente con RUC válido (F1)";
  if (doc === "B" && T.total >= 700 && (!c || !c.doc)) return "Boletas desde S/ 700 necesitan DNI del cliente (F1)";
  return "";
}

/* ---------- cobro ---------- */
function startPay(method, split) {
  if (!cartLines().length) return toast("Primero agrega algo al ticket");
  if (!can("cobrar")) return need("cobrar", () => openPay(method, split), "Cobrar esta venta");
  const chk = docCheck(); if (chk) { toast(chk, true); beep(false); return; }
  if (can("caja") && !curShift()) { if (DB.cfg.needShift) return openShift(() => openPay(method, split)); autoShift(); }
  openPay(method, split);
}
function openPay(method, split) {
  ui.pay = { method: METHODS[method] && method !== "puntos" ? method : "efectivo", recv: "", split: !!split, parts: [], ref: "", pts: 0 };
  document.body.classList.remove("cart-open");
  paintPay();
  // «*Maria» con productos: se anota al crédito sin tocar nada más (fiarAhora). Vale solo un momento, así no se dispara después.
  const auto = ui.fiarYa && Date.now() - ui.fiarYa < 60000; ui.fiarYa = 0;
  if (auto && ui.pay.method === "credito" && !split && cli(DB.cart.client)) confirmPay();
}
// «*Maria» + Enter con productos en el ticket: la venta se anota a la cuenta de Maria al toque (pedido de David, 5 dic 2026).
// Pasa por el cobro de siempre (permiso de cobrar y de crédito, caja abierta, límite de crédito); con el ticket vacío solo pone el cliente.
function fiarAhora() {
  if (!cartLines().length || !cli(DB.cart.client)) return;
  ui.fiarYa = Date.now(); startPay("credito");
}
const payDue = () => r2(cartTotals().total - ((ui.pay && ui.pay.pts) || 0));
function payTo(method) {
  const n = method === "yape" ? DB.cfg.yapeNum : method === "plin" ? DB.cfg.plinNum : "";
  if (!n) return `<p class="muted" style="margin-bottom:14px">Confirma cuando veas el pago en tu ${esc(METHODS[method])}. ${can("ajustes") ? `<button class="link" data-a="gosettings" style="min-height:32px;padding:0 4px">Guardar mi número</button>` : ""}</p>`;
  return `<div class="payto ${method}"><span>Que el cliente ${method === "yape" ? "yapee" : "plinee"} al</span><b class="num">${fmtPhone(n)}</b>${DB.cfg.payName ? `<small>${esc(DB.cfg.payName)}</small>` : ""}</div>`;
}
function ptsBlock() {
  const c = cli(DB.cart.client); if (!c || !DB.cfg.pts.on) return "";
  const have = pointsOf(c), val = DB.cfg.pts.val, min = DB.cfg.pts.min || 0;
  if (have < min || have <= 0) return c ? `<p class="muted pts">${esc(c.name.split(" ")[0])} tiene ${have} puntos${min ? ` (canjea desde ${min})` : ""}.</p>` : "";
  const amt = Math.min(r2(have * val), cartTotals().total);
  return `<button class="ptsbtn ${ui.pay.pts ? "on" : ""}" data-a="usepts"><span>${ui.pay.pts ? "Usando" : "Usar"} ${Math.round(amt / val)} puntos</span><b class="num">− ${money(amt)}</b></button>`;
}
function creditBlock() {
  const c = cli(DB.cart.client);
  if (!c) return `<div class="credit none"><p>Para vender al crédito elige a quién.</p><button class="btn sec" data-a="pickcli" data-back="pay">Elegir cliente</button></div>`;
  const debt = balanceOf(c), due = payDue(), after = r2(debt + due), over = c.limit > 0 && after > c.limit;
  return `<div class="credit ${over ? "over" : ""}"><div class="kv"><span>Cliente</span><b>${esc(c.name)}</b></div><div class="kv"><span>Debe ahora</span><b class="num">${money(debt)}</b></div><div class="kv"><span>Debería después</span><b class="num">${money(after)}</b></div>${c.limit > 0 ? `<div class="kv"><span>Límite de crédito</span><b class="num">${money(c.limit)}</b></div>` : ""}${over ? `<p class="warn">Pasa su límite: necesita autorización.</p>` : ""}${c.days ? `<p class="muted">Plazo para pagar: ${c.days} días.</p>` : ""}</div>`;
}
// Billetes y monedas sugeridos: el monto exacto y los que la gente suele dar (redondeos, 10, 20, 50, 100, 200).
function cashOpts(due) {
  const c = [Math.ceil(due - 0.001), Math.ceil(due / 5) * 5, Math.ceil(due / 10) * 10, 20, 50, 100, 200].filter((n) => n > due + 0.001);
  return [...new Set(c)].sort((a, b) => a - b).slice(0, 4);
}
const BILLS = [10, 20, 50, 100, 200];
const billCls = (v) => (BILLS.includes(v) ? "b" + v : "coin");
// Ticket al costado del cobro (como en Walmart y Tottus): lo que lleva, descuento, redondeo y total (sin IGV, como el ticket). Solo se ve en PC (CSS).
function payRcHtml() {
  const t = DB.cart, T = cartTotals(), tot = money(T.total);
  const row = (n, v) => `<div><span>${n}</span><b class="num">${v}</b></div>`;
  return `<aside class="payrc" aria-label="Ticket"><div class="rch"><b>${esc(t.mesa || t.prev || t.name ? ticketLabel(t) : "Ticket T" + t.n)}</b><span class="num">${hhmm(Date.now())}</span></div><small class="rcn">${nItems(T.count)}</small>
    <div class="rcl">${T.lines.map(({ l, r }) => `<div class="rci"><span class="q num">${fmtQ(l.qty)}${r.unit === "kg" ? "<small>kg</small>" : ""}</span><span class="n"><b>${esc(r.name)}</b>${r.unit === "kg" || l.qty !== 1 || r.tier ? `<small class="num">${r.price.toFixed(2)}${r.unit === "kg" ? "/kg" : " c/u"}${r.tier ? `<i>${tierTag(r)}</i>` : ""}</small>` : ""}</span><span class="a num">${r2(r.price * l.qty).toFixed(2)}</span></div>`).join("")}</div>
    <div class="rcs">${T.disc ? row("Subtotal", money(T.sub)) + row("Descuento", "−" + money(T.disc)) : ""}${T.red ? row("Redondeo", (T.red > 0 ? "−" : "+") + money(Math.abs(T.red))) : ""}</div>
    <div class="rct"><span>Total</span><b class="num" data-n="${tot.length}">${tot}</b></div></aside>`;
}
// Cobro «Oracle Xstore» (David, 7 dic 2026): en PC con tema claro el cobro se pone justo encima de la columna de la derecha
// (vitrina + botones de pago) y el ticket de verdad queda a la vista a la izquierda. Aquí solo se mide dónde va; el resto es CSS
// (bloque «Cobro «Oracle Xstore»» de style.css). Sin Vender a la vista, en celular o en oscuro sale la ventana de siempre.
// Las medidas van en #modal (antes en <html>: cambiar una variable de <html> hacía recalcular el estilo de TODA la pantalla
// dos veces al abrir el cobro) y solo se vuelven a poner si cambiaron (mega optimización, 8 dic 2026).
let payPP = "";
function payPlace() {
  const H = document.documentElement, M = $("#modal"), L = $(".pos > section.left"), B = $(".pos .paybox");
  const l = L && L.getBoundingClientRect(), b = B && B.getBoundingClientRect();
  if (!l || !b || !l.width || !b.height || innerWidth < 960 || H.dataset.theme === "dark") { H.classList.remove("payin"); return; }
  const v = [l.left, l.top, l.width, Math.max(l.height, b.bottom - l.top)].map((x) => x + "px"), k = v.join();
  if (payPP !== k || !M.style.getPropertyValue("--px")) { payPP = k; ["--px", "--py", "--pw", "--ph"].forEach((n, i) => M.style.setProperty(n, v[i])); }
  if (!H.classList.contains("payin")) H.classList.add("payin");
}
addEventListener("resize", () => { if ($("#modal .sheet.paym")) payPlace(); const im = $("#grid .vsl .vimg"); if (im) vimFit(im); });
// Un afiche «entero» que casi tiene la forma de la vitrina (menos de 6 % de diferencia) la llena: así no quedan franjitas a los lados.
function vimFit(im) {
  if (im.style.objectFit !== "contain" && !im.dataset.lleno) return;
  const w = im.parentNode, r = im.naturalWidth * w.clientHeight / (im.naturalHeight * w.clientWidth || 1), si = r > .94 && r < 1.06;
  im.style.objectFit = si ? "cover" : "contain"; if (si) im.dataset.lleno = "1"; else delete im.dataset.lleno;
}
document.addEventListener("load", (e) => { const im = e.target; if (im.classList && im.classList.contains("vimg") && im.closest("#grid .vsl")) vimFit(im); }, true);
function paintPay() {
  const p = ui.pay, total = cartTotals().total, due = payDue(), t = DB.cart, doc = t.doc || DB.cfg.docDef || "NV", c = cli(t.client);
  payPlace();
  if (p.split) return paintSplit();
  const M = ["efectivo", "yape", "tarjeta", "credito"].filter((m) => m !== "credito" || DB.clients.length || can("clientes")); // sin Plin ni BCP (pedido de David, 3 dic 2026)
  const KEYL = { efectivo: "E", yape: "Y", tarjeta: "T", credito: "C" };
  let body;
  if (p.method === "efectivo" && due <= 0) body = `<button class="btn lg" id="payok" data-a="payok" data-enter>Cobrar ${money(due)}</button>`;
  else if (p.method === "efectivo") body = `<div class="bills"><button class="bill exact" data-a="cashgo" data-v="${due}" data-enter><small>Exacto</small><b class="num">${money(due)}</b><em>Sin vuelto</em></button>${cashOpts(due).map((v) => `<button class="bill ${billCls(v)}" data-a="cashgo" data-v="${v}"><small>${BILLS.includes(v) ? "Billete" : "Paga con"}</small><b class="num">S/ ${v}</b><em class="num">Vuelto ${money(r2(v - due))}</em></button>`).join("")}</div>
      ${p.other ? `<div class="other"><label class="fld"><span>Otro monto</span><input class="inp num big" id="recv" data-in="recv" inputmode="decimal" enterkeyhint="done" placeholder="${due.toFixed(2)}" value="${esc(p.recv)}" ${p.recv === "" ? "autofocus" : ""}></label><div class="vuelto" id="vuelto"></div></div>
      <button class="btn lg" id="payok" data-a="payok">Cobrar en efectivo</button>` : `<button class="link" data-a="payother" style="margin:0 0 6px">Paga con otro monto</button>`}`;
  else if (p.method === "yape") body = `${yqPay(due)}<button class="btn lg go yape" id="payok" data-a="payok"><span>Ya llegó, cobrar <span class="ymt">${money(due)}</span></span><kbd class="yent">Enter</kbd></button>`;
  else if (p.method === "plin") body = `${payTo(p.method)}<button class="btn lg go ${p.method}" id="payok" data-a="payok">Ya llegó el ${METHODS[p.method]}: cobrar ${money(due)}</button>`;
  else if (p.method === "credito") body = `${creditBlock()}<button class="btn lg" id="payok" data-a="payok" ${c ? "" : "disabled"}>Anotar ${money(due)} al crédito</button>`;
  else body = `<label class="fld"><span>${p.method === "tarjeta" ? "Pasa la tarjeta en tu POS. N° de operación (opcional)" : p.method === "bcp" ? "Cobra con BCP. N° de operación (opcional)" : p.method === "culqi" ? "Cobra con Culqi (enlace, QR o POS). N° de operación (opcional)" : "N° de operación de la transferencia (opcional)"}</span><input class="inp" id="pref" value="${esc(p.ref)}" placeholder="Ej: 004512" autocomplete="off" autofocus></label>
      <button class="btn lg${p.method === "culqi" || p.method === "bcp" ? " go " + p.method : ""}" id="payok" data-a="payok">Cobrar ${money(due)} con ${p.method === "culqi" || p.method === "bcp" ? METHODS[p.method] : METHODS[p.method].toLowerCase()}</button>`;
  openModal(`${payRcHtml()}<div class="payhead"><div class="paytot"><span>${p.method === "yape" && DB.cfg.yapeQr ? "Escanea y paga" : "A cobrar"}</span><b class="num">${money(due)}</b>${p.pts ? `<small>Total ${money(total)} − puntos ${money(p.pts)}</small>` : ""}</div><span class="tag">${DOCS[doc]}${c ? " · " + esc(c.name) : ""}</span></div>
    ${ptsBlock()}
    <div class="methods" role="tablist" aria-label="Medio de pago">${M.map((k) => `<button class="mth ${k} ${p.method === k ? "on" : ""}" role="tab" aria-selected="${p.method === k}" data-a="method" data-m="${k}" data-k="${KEYL[k]}"><span>${METHODS[k]}</span></button>`).join("")}</div>
    <div class="paybody">${body}</div>
    <div class="payfoot"><button class="link" data-a="close">Volver</button><button class="link" data-a="split">Dividir pago <span class="kbd">F7</span></button></div>`, `paym pq m-${p.method}${p.method === "efectivo" && p.other ? " otro" : ""}`);
  ui.mk = "pay"; updPay(); stPaint();
}
function splitCalc() {
  const total = payDue(), parts = ui.pay.parts;
  const cashGiven = r2(parts.filter((x) => x.m === "efectivo").reduce((a, x) => a + x.amt, 0));
  const nonCash = r2(parts.filter((x) => x.m !== "efectivo").reduce((a, x) => a + x.amt, 0));
  const rem = r2(total - cashGiven - nonCash), change = rem < 0 ? -rem : 0;
  const ok = parts.length > 0 && rem <= 0 && nonCash <= total && change <= cashGiven;
  const acc = {}; parts.forEach((x) => { acc[x.m] = r2((acc[x.m] || 0) + x.amt); });
  if (acc.efectivo != null) acc.efectivo = r2(acc.efectivo - change);
  return { ok, rem, change, cashGiven, nonCash, pays: Object.entries(acc).filter(([, a]) => a > 0).map(([m, amt]) => ({ m, amt })) };
}
// Dividir pago (rehecho el 25 oct 2026 a pedido de David, para que sea fácil): arriba el total y una barra con lo que ya
// se pagó por cada medio; «Falta» / «Vuelto» en grande; paso 1 «¿Cuánto paga?» (vacío = lo que falta, o montos rápidos)
// y paso 2 «¿Con qué paga?» (cada medio con su logo; tocarlo agrega esa parte). Crédito sin cliente pide elegirlo.
function paintSplit() {
  const p = ui.pay, r = splitCalc(), due = payDue(), falta = Math.max(0, r.rem), c = cli(DB.cart.client);
  const paid = r2(r.cashGiven + r.nonCash);
  let st, cls;
  if (r.nonCash > due) { st = `<span>Yape, Plin, BCP, tarjeta o crédito no pueden pasar el total</span><b></b>`; cls = "bad"; }
  else if (r.rem > 0) { st = `<span>${p.parts.length ? "Falta" : "Por pagar"}</span><b class="num">${money(r.rem)}</b>`; cls = "falta"; }
  else if (r.change > 0) { st = `<span>Vuelto</span><b class="num">${money(r.change)}</b>`; cls = "ok"; }
  else { st = `<span>Pago completo</span><b>✓</b>`; cls = "ok"; }
  const M = ["efectivo", "yape", "tarjeta"].concat(DB.clients.length || can("clientes") ? ["credito"] : []);
  const base = Math.max(due, paid) || 1;
  const quick = [];
  if (falta > 0) {
    quick.push([falta, "Lo que falta"]);
    if (!p.parts.length && due >= 2) quick.push([r2(Math.round(due * 5) / 10), "La mitad"]);
    [10, 20, 50, 100].filter((v) => v < falta - 0.001).slice(-3).forEach((v) => quick.push([v, ""]));
  }
  openModal(`<div class="sphead"><div><h2>Dividir pago</h2><p class="muted">Una parte con un medio y el resto con otro.</p></div><div class="sptot"><span>Total</span><b class="num">${money(due)}</b></div></div>
    ${ptsBlock()}
    <div class="spbar" aria-hidden="true">${p.parts.map((x) => `<i class="m-${x.m}" style="width:${Math.min(100, (x.amt / base) * 100).toFixed(2)}%"></i>`).join("")}</div>
    <div class="vuelto spst ${cls}" id="splitst">${st}</div>
    ${p.parts.length ? `<div class="parts">${p.parts.map((x, i) => `<div class="part"><i class="pmi m-${x.m}" aria-hidden="true"></i><span>${METHODS[x.m]}</span><b class="num">${money(x.amt)}</b><button class="x" data-a="partdel" data-i="${i}" aria-label="Quitar este pago">✕</button></div>`).join("")}</div>` : ""}
    ${falta > 0 ? `<div class="spstep"><span class="spn">1</span><b>¿Cuánto paga?</b></div>
    <div class="sprow"><input class="inp num big" id="pamt" inputmode="decimal" placeholder="${falta.toFixed(2)}" aria-label="Monto de esta parte (vacío = lo que falta)" autofocus>
      <div class="spq">${quick.map(([v, t]) => `<button class="spc" data-a="pamtset" data-v="${v}">${t ? `<small>${t}</small>` : ""}<b class="num">${money(v)}</b></button>`).join("")}</div></div>
    <div class="spstep"><span class="spn">2</span><b>¿Con qué paga?</b></div>
    <div class="spm">${M.map((m) => `<button class="spmb" data-a="partadd" data-m="${m}"><i class="pmi m-${m}" aria-hidden="true"></i><span>${METHODS[m]}</span></button>`).join("")}</div>` : ""}
    ${p.parts.some((x) => x.m === "yape") && DB.cfg.yapeNum ? `<p class="muted" style="margin:8px 0 0">Yape: <b>${fmtPhone(DB.cfg.yapeNum)}</b></p>` : ""}
    <div class="btns h spfoot"><button class="btn sec" data-a="split">Volver</button><button class="btn" id="payok" data-a="payok" ${r.ok ? "data-enter" : "disabled"}>${r.ok ? `Cobrar ${money(due)}` : "Confirmar cobro"}</button></div>`, "paym spl");
  ui.mk = "pay";
}
function updPay() {
  const p = ui.pay; if (!p || p.split || p.method !== "efectivo") return;
  const due = payDue(), empty = p.recv.trim() === "", recv = empty ? due : num(p.recv), ch = r2(recv - due), bad = ch < 0;
  const vu = $("#vuelto"); if (!vu) return;
  vu.className = "vuelto" + (bad ? " bad" : empty ? " idle" : "");
  vu.innerHTML = empty ? `<span>Si lo dejas vacío</span><b>Paga exacto</b>` : bad ? `<span>Falta</span><b class="num">${money(-ch)}</b>` : `<span>Vuelto</span><b class="num">${money(ch)}</b>`;
  const ok = $("#payok"); ok.disabled = bad; ok.textContent = empty ? `Cobrar ${money(due)} exacto` : bad ? "Falta dinero" : `Cobrar y dar ${money(ch)} de vuelto`;
}
function confirmPay() {
  const T = cartTotals(); if (!T.lines.length) return closeModal();
  const p = ui.pay; if (!p) return;
  const sf = stockFalta(DB.cart); if (sf) { beep(false); return toast(sf + ". Corrige el ticket antes de cobrar.", true); }
  const due = payDue(), ptsPart = p.pts ? [{ m: "puntos", amt: p.pts }] : [];
  let pays, given = 0;
  if (p.split) { const r = splitCalc(); if (!r.ok) return; pays = ptsPart.concat(r.pays); given = r.cashGiven; }
  else {
    if (p.method === "efectivo") { given = p.recv === "" ? due : r2(num(p.recv)); if (given < due) return; }
    if (p.method === "credito" && !cli(DB.cart.client)) return toast("Elige el cliente para el crédito");
    pays = ptsPart.concat(due > 0 ? [{ m: p.method, amt: due }] : []);
  }
  const ref = p.ref || "";
  const go2 = () => {
    const s = finalizeSale(pays, given, { ref });
    beep(true); closeModal(); ui.done = s.id; ui.doneTk = DB.cart; ui.doneN = DB.cart.items.length; ui.q = ""; const qi = $("#q"); if (qi) qi.value = "";
    if (!DESK()) document.body.classList.add("cart-open");
    paintSale(); paintNav();
    if (DB.cfg.autoPrint) printHtml(receiptHtml(s));
  };
  const credit = pays.filter((x) => x.m === "credito").reduce((a, x) => a + x.amt, 0);
  if (credit > 0) {
    const c = cli(DB.cart.client);
    const run = () => (c.limit > 0 && r2(balanceOf(c) + credit) > c.limit ? need("limite", go2, `Pasar el límite de crédito de ${c.name}`) : go2());
    return can("credito") ? run() : need("credito", run, "Venta al crédito");
  }
  go2();
}
function finalizeSale(pays, cashGiven, extra = {}) {
  const t = DB.cart, T = cartTotals(), c = cli(t.client), u = me(), sh = curShift();
  const type = t.doc || DB.cfg.docDef || "NV", ser = DB.cfg.series[type] || DB.cfg.series.NV; ser.n++;
  const items = T.lines.map(({ l, r }) => ({ id: l.id, pres: l.pres || "", name: r.name, price: r.price, cost: r.cost, qty: l.qty, unit: r.unit, f: r.f, quick: !!r.quick, igv: r.igv }));
  const cashApplied = r2(pays.filter((p) => p.m === "efectivo").reduce((a, p) => a + p.amt, 0));
  const hasCash = cashApplied > 0;
  const s = {
    id: ++DB.seq, doc: { type, s: ser.s, n: ser.n }, t: Date.now(), date: dkey(), user: u ? u.id : "", uname: u ? u.name : "", shift: sh ? sh.id : "",
    client: c ? c.id : "", cname: c ? c.name : "", cdt: c ? c.dt : "", cdoc: c ? c.doc : "", caddr: c ? c.addr || "" : "",
    items, sub: T.sub, disc: T.disc, red: T.red || 0, total: T.total, gravada: T.gravada, igv: T.igv, exo: T.exo, pays,
    recv: hasCash ? cashGiven : 0, change: hasCash ? r2(cashGiven - cashApplied) : 0, ref: extra.ref || "", mesa: t.mesa || 0, prev: t.prev || 0, returns: []
  };
  if (DB.cfg.pts.on && c) {
    const used = pays.filter((p) => p.m === "puntos").reduce((a, p) => a + p.amt, 0);
    s.ptsUsed = used ? Math.round(used / DB.cfg.pts.val) : 0;
    s.ptsEarn = Math.floor(r2(T.total - used) * (+DB.cfg.pts.per || 0));
  }
  T.lines.forEach(({ l, r }) => { if (!r.quick) consume(r.p, r3(l.qty * r.f), "venta", docShort(s)); });
  if (t.prev) { const pv = DB.prev.find((x) => x.no === t.prev); if (pv) { pv.status = "cobrada"; pv.sale = s.id; save(pv.date); } }
  DB.sales.push(s);
  freshTicketAfterSale(); saveVenta();
  return s;
}

/* ---------- comprobante ---------- */
const DOCTITLE = { NV: "NOTA DE VENTA", B: "BOLETA DE VENTA", F: "FACTURA" };
function payBlock(s) {
  const pays = paysOf(s), cash = pays.some((p) => p.m === "efectivo");
  let h = pays.map((p) => `<div class="l"><span>${METHODS[p.m] || p.m}${p.m === "puntos" && s.ptsUsed ? ` (${s.ptsUsed} pts)` : ""}</span><span>${money(p.amt)}</span></div>`).join("");
  if (s.pmChg && s.pmChg.length) { const u = s.pmChg[s.pmChg.length - 1]; h += `<div class="l"><span style="font-size:.85em">Cambiado de ${METHODS[u.de] || u.de} a las ${hhmm(u.t)}</span><span></span></div>`; }
  if (cash && s.recv) h += `<div class="l"><span>Recibido</span><span>${money(s.recv)}</span></div><div class="l"><span>Vuelto</span><span>${money(s.change)}</span></div>`;
  if (s.ref) h += `<div class="l"><span>N° operación</span><span>${esc(s.ref)}</span></div>`;
  return h;
}
function receiptHtml(s) {
  const b = DB.biz, ret = (s.returns || []).reduce((a, r) => a + r.amount, 0);
  return `<h3>${esc(b.name)}</h3>${b.ruc ? `<div class="c">RUC ${esc(b.ruc)}</div>` : ""}${b.addr ? `<div class="c">${esc(b.addr)}</div>` : ""}${b.phone ? `<div class="c">Tel. ${esc(b.phone)}</div>` : ""}
    <div class="c doc"><b>${DOCTITLE[s.doc ? s.doc.type : "NV"]}</b><br><b>${docNo(s)}</b></div>
    <div class="l"><span>Fecha</span><span>${fmtDT(s.t)}</span></div><div class="l"><span>Cajero</span><span>${esc(s.uname || "")}</span></div>
    ${s.cname ? `<div class="l"><span>Cliente</span><span>${esc(s.cname)}</span></div>${s.cdoc ? `<div class="l"><span>${esc(s.cdt || "Doc.")}</span><span>${esc(s.cdoc)}</span></div>` : ""}${s.caddr && s.doc && s.doc.type === "F" ? `<div class="l"><span>Dirección</span><span>${esc(s.caddr)}</span></div>` : ""}` : ""}
    ${s.mesa ? `<div class="l"><span>Mesa</span><span>${s.mesa}</span></div>` : ""}<hr>
    ${s.items.map((i) => `<div class="it2"><span>${fmtQ(i.qty)}${i.unit === "kg" ? " kg" : ""} × ${esc(i.name)}</span><span>${money(i.price * i.qty)}</span>${i.qty !== 1 ? `<small>${money(i.price)}${i.unit === "kg" ? " /kg" : " c/u"}</small>` : ""}</div>`).join("")}<hr>
    ${s.disc || s.red ? `<div class="l"><span>Subtotal</span><span>${money(s.sub)}</span></div>` : ""}${s.disc ? `<div class="l"><span>Descuento</span><span>- ${money(s.disc)}</span></div>` : ""}${s.red ? `<div class="l"><span>Redondeo</span><span>${s.red > 0 ? "-" : "+"} ${money(Math.abs(s.red))}</span></div>` : ""}
    ${s.doc && s.doc.type !== "NV" && s.igv ? `<div class="l"><span>Op. gravada</span><span>${money(s.gravada)}</span></div>${s.exo ? `<div class="l"><span>Op. exonerada</span><span>${money(s.exo)}</span></div>` : ""}<div class="l"><span>IGV ${DB.cfg.igv}%</span><span>${money(s.igv)}</span></div>` : ""}
    <div class="l t"><span>TOTAL</span><span>${money(s.total)}</span></div><div class="c sm">SON: ${letras(s.total)}</div><hr>
    ${payBlock(s)}
    ${s.ptsEarn ? `<div class="l"><span>Puntos ganados</span><span>${s.ptsEarn}</span></div>` : ""}
    ${ret ? `<div class="l"><span>Devuelto</span><span>- ${money(ret)}</span></div>` : ""}
    ${s.void ? `<div class="c big">ANULADA</div>` : ""}
    <hr><div class="c">${esc(b.foot || "")}</div>
    <div class="c sm">${s.doc && s.doc.type === "NV" ? "Canjee por boleta o factura." : "Documento de control interno. El comprobante electrónico se emite en SUNAT."}</div>`;
}
function receiptText(s) {
  let t = `*${DB.biz.name}*\n${DOCS[s.doc ? s.doc.type : "NV"]} ${docNo(s)}\n${fmtDT(s.t)}\n\n`;
  s.items.forEach((i) => { t += `${fmtQ(i.qty)}${i.unit === "kg" ? " kg" : ""} x ${i.name}  ${money(i.price * i.qty)}\n`; });
  if (s.disc) t += `\nDescuento: -${money(s.disc)}`;
  if (s.red) t += `\nRedondeo: ${s.red > 0 ? "-" : "+"}${money(Math.abs(s.red))}`;
  t += `\n*TOTAL: ${money(s.total)}* (${methodLabel(s)})`;
  if (s.ptsEarn) t += `\nPuntos ganados: ${s.ptsEarn}`;
  return t + `\n\n${DB.biz.foot || "Gracias por su compra"}`;
}
function showReceipt(s, fromSale = false) {
  const c = cli(s.client), ret = (s.returns || []).length;
  openModal(`<div class="rcpt">${receiptHtml(s)}</div>
    ${s.void ? `<p class="tag void" style="margin-top:8px">Venta anulada${s.void.why ? ": " + esc(s.void.why) : ""}</p>` : ""}
    <div class="btns h"><button class="btn sec" data-a="print" data-id="${s.id}">${svg("print", "bi")}Imprimir</button><button class="btn sec" data-a="wa" data-id="${s.id}">${svg("wa", "bi")}WhatsApp${c && c.phone ? "" : ""}</button></div>
    ${pmChgOk(s) ? `<div class="btns"><button class="btn sec" data-a="pmchg" data-id="${s.id}" data-f="${fromSale ? 1 : ""}">${svg("swap", "bi")}Cambiar medio de pago</button></div>` : ""}
    ${!fromSale && !s.void ? `<div class="btns h"><button class="btn sec" data-a="ret" data-id="${s.id}">Devolución${ret ? ` (${ret})` : ""}</button><button class="btn red sec" data-a="void" data-id="${s.id}">Anular</button></div>` : ""}
    ${!fromSale && s.prev && !s.void ? `<div class="btns"><button class="btn sec" data-a="dispatch" data-id="${s.id}" ${s.disp ? "disabled" : ""}>${s.disp ? "Despachado " + hhmm(s.disp.t) : "Marcar como despachado"}</button></div>` : ""}
    <div class="btns"><button class="btn lg" data-a="${fromSale ? "newsale" : "close"}" data-enter>${fromSale ? "Nueva venta" : "Cerrar"}</button></div>`, "rc");
  ui.mk = fromSale ? "receipt" : "";
}

/* ---------- ventas rápidas, cantidades y precios ---------- */
function openQuick() {
  openModal(`<h2>Venta por monto</h2><p class="muted" style="margin-bottom:12px">Cobra un importe que no está en tu lista de productos.</p>
    <label class="fld"><span>Monto (S/)</span><input class="inp num big" id="qa" inputmode="decimal" placeholder="0.00" autofocus></label>
    <label class="fld"><span>Detalle (opcional)</span><input class="inp" id="qn" placeholder="Varios" maxlength="40"></label>
    <div class="btns h"><button class="btn sec" data-a="close">Cancelar</button><button class="btn" data-a="quickok" data-enter>Agregar al ticket</button></div>`);
}
function openQtyUnits(k, mode) {
  const l = DB.cart.items.find((i) => lineKey(i.id, i.pres) === k), r = l && resolveLine(l); if (!r) return;
  ui.qty = { k, id: l.id, pres: l.pres, price: r.price };
  openModal(`<div class="qhead">${r.p ? pimg(r.p, "qimg") : ""}<div><h2>${esc(r.name)}</h2><p class="muted">${money(r.price)} por unidad</p></div></div>
    <label class="fld"><span>Cantidad</span><input class="inp num big" id="qv" inputmode="decimal" value="${fmtQ(l.qty)}" autofocus></label>
    <div class="vuelto" id="qprev"></div>
    <div class="btns h"><button class="btn sec" data-a="close">Cancelar</button><button class="btn" data-a="qok" data-enter>Guardar</button></div>`);
  ui.mk = "qty"; updQty();
}
function updQty() { const q = ui.qty, el = $("#qprev"); if (!q || !el) return; const v = r3(parseQty($("#qv").value)); el.innerHTML = `<span>${fmtQ(v)} × ${money(q.price)}</span><b class="num">${money(r2(v * q.price))}</b>`; }
function editLine(k) {
  const l = DB.cart.items.find((i) => lineKey(i.id, i.pres) === k); if (!l) return toast("Elige una línea del ticket");
  const r = resolveLine(l); if (!r) return;
  if (r.unit === "kg") openWeigh(l.id, "set"); else openQtyUnits(k);
}
function presPicker(p) {
  openModal(`<div class="qhead">${pimg(p, "qimg")}<div><h2>${esc(p.name)}</h2><p class="muted">¿Qué presentación lleva?</p></div></div>
    <div class="presl"><button class="pres" data-a="addpres" data-id="${p.id}" data-p=""><b>${p.unit === "kg" ? "Por kilo" : "Unidad"}</b><span class="num">${money(p.price)}</span></button>
    ${p.pres.map((x) => `<button class="pres" data-a="addpres" data-id="${p.id}" data-p="${x.id}"><b>${esc(x.name)}</b><small>${fmtQ(x.f)} ${p.unit === "kg" ? "kg" : "unidades"}</small><span class="num">${money(x.price)}</span></button>`).join("")}</div>
    <div class="btns"><button class="btn sec" data-a="close">Cancelar</button></div>`);
}
// Código de barras que la caja no conoce: se busca el producto una vez y queda enlazado.
function learnOpen(code) {
  ui.lc = code; const q = norm(ui.lq2 || ""), found = q ? DB.products.filter((p) => p.on !== false && nameHit(p.name, q)).slice(0, 8) : [];
  openModal(`<h2>Código nuevo</h2>
    <p class="muted" style="margin-bottom:10px">La caja no conoce <b class="num">${esc(code)}</b>. Busca el producto: la próxima vez ya lo reconoce.</p>
    <label class="fld"><span>¿Qué producto es?</span><input class="inp" id="wq" type="search" value="${esc(ui.lq2 || "")}" placeholder="Escribe el nombre" autocomplete="off"></label>
    <div class="list" id="wfound">${found.map((p) => `<button class="it sm" data-a="learnpick" data-id="${p.id}"><span class="iti">${pimg(p, "lim")}</span><div class="t"><b>${esc(p.name)}</b><small>${p.code ? "Cód. " + esc(p.code) + " · " : ""}${money(p.price)}</small></div><div class="v">Es este</div></button>`).join("") || (q ? `<p class="muted" style="padding:8px 2px">No encontré ese producto. Prueba con otra palabra.</p>` : "")}</div>
    <div class="btns h"><button class="btn sec" data-a="close">Cancelar</button></div>`, "wide");
  ui.mk = "learn"; setTimeout(() => { const i = $("#wq"); if (i) i.focus(); }, 30);
}
// Código escrito o escaneado: "6", "3*6", "P15" (preventa), etiqueta de balanza (2xxxxx...), código de presentación.
// Códigos → producto en un mapa (se rehace solo cuando cambian los datos, DBV). Mismo orden de antes: código del
// producto, código de una presentación y por último los códigos de barras aprendidos (p.bar).
let codeIdx = { v: -1, m: null };
function codeFind(code) {
  if (codeIdx.v !== DBV || !codeIdx.m) {
    const m = new Map();
    for (const x of DB.products) if (x.code && !m.has(x.code)) m.set(x.code, [x, ""]);
    for (const x of DB.products) for (const y of x.pres || []) if (y.code && !m.has(y.code)) m.set(y.code, [x, y.id]);
    for (const x of DB.products) for (const b of x.bar || []) if (b && !m.has(b)) m.set(b, [x, ""]);
    codeIdx = { v: DBV, m };
  }
  return codeIdx.m.get(code);
}
function submitCode(raw) {
  raw = raw.trim(); if (!raw) return;
  const clear = () => { ui.q = ""; ui.vsel = 0; const qi = $("#q"); if (qi) qi.value = ""; };
  const sb = ui.ssel >= 0 && ui.sraw === raw ? $("#grid .supr.ksel") : null; // fila de proveedor marcada con las flechas: Enter paga a ese
  if (sb) { A.paysup(sb); return; }
  if (ui.anula) { clear(); anulaCode(raw); return; }
  // «*Maria»: esta venta es para la cuenta de Maria; si no existe, se crea con un Enter. «*3»: cantidad de la línea elegida; «*» solo: la ventana de cantidad.
  if (raw === "*") { clear(); editLine(ui.sel); return; }
  const qs = raw.match(/^\*\s*([\d.,\/]+)$/);
  if (qs) { clear(); const l = DB.cart.items.find((i) => lineKey(i.id, i.pres) === ui.sel); const v = r3(parseQty(qs[1])); if (l && v > 0) setLine(l.id, l.pres, v); else editLine(ui.sel); return; }
  const cm = raw.match(/^\*\s*(\S.*)$/);
  if (cm) { clear(); paintGrid(); quickClient(cm[1].trim()); return; }
  const pv = raw.match(/^p\s*-?\s*(\d+)$/i);
  if (pv && can("cobrar")) { clear(); loadPrev(+pv[1]); paintGrid(); return; }
  let qty = null, code = raw;
  const m = raw.match(/^([\d.,\/]+\s*(?:k?g|gr)?)\s*[*xX]\s*(.+)$/i);
  if (m) { qty = r3(parseQty(m[1])); code = m[2].trim(); if (!(qty > 0)) { toast("Cantidad no válida"); beep(false); return; } }
  const hit = codeFind(code); // código del producto, de una presentación o de barras aprendido
  let p = hit && !hit[1] && hit[0].code === code ? hit[0] : null, pres = "";
  const lab = !p && qty == null ? parseLabel(code) : null;
  if (lab) { clear(); addToCart(lab.p, lab.qty); paintGrid(); return; }
  if (!p && hit) { p = hit[0]; pres = hit[1]; }
  const exact = !!p;
  if (!p) { const k = norm(code), list = DB.products.filter((x) => nameHit(x.name, k)); if (list.length === 1) p = list[0]; else if (list.length > 1) { list.sort(saleCmp(code, k, true)); const kgs = list.filter((x) => x.unit === "kg");
      // En Vitrina, Enter toma el marcado de la lista (si la lista es de esta misma búsqueda; si no, el primero). Con peso «0.250*…» y un solo producto por kilo, ese.
      const vp = vit() ? (ui.vsq === code && ui.vlist && ui.vlist.length > 1 ? prod(ui.vlist[ui.vsel || 0]) : list[0]) : ui.gq === code && ui.glist && ui.glist.length ? prod(ui.glist[ui.gsel || 0]) || list[0] : list[0]; if (vp) p = vp; else { toast("Hay varios productos así: toca el que quieras"); return; } } }
  // «200*Dario»: monto*proveedor, igual que «2*leche» pero para pagar a un proveedor (pedido de David, 22 nov 2026). Si el nombre
  // es solo de un proveedor, abre «Pagar» con el monto puesto (nunca paga solo). Si también es de un producto (ej. Gloria), pregunta.
  if (!exact && qty != null && can("caja")) {
    const ks = norm(code), ls = DB.supp.filter((x) => nameHit(x.name, ks)), sp = ls.find((x) => norm(x.name) === ks) || (ls.length === 1 ? ls[0] : null);
    if (ls.length > 1 && !sp && !p) { toast("Hay varios proveedores así: toca el que quieras"); beep(false); return; }
    if (sp && !p) { clear(); suppMoney("pago", sp.id, "", r2(qty)); return; }
    if (sp && p) { clear(); ui.xsp = { sid: sp.id, pid: p.id, pres, qty }; openModal(`<h2>¿Qué haces con «${esc(sp.name)}»?</h2><p class="muted" style="margin-bottom:12px">Hay un producto y un proveedor con ese nombre.</p>
      <div class="btns"><button class="btn" data-enter data-a="xspprod">Agregar ${fmtQ(qty)} × ${esc(p.name)}</button><button class="btn sec" data-a="xsppay">Pagar ${money(qty)} al proveedor ${esc(sp.name)}</button></div>`); return; }
  }
  if (!p && qty == null && /^\d{6,}$/.test(code) && can("cobrar")) { beep(false); clear(); ui.lq2 = ""; learnOpen(code); return; } // código de barras nuevo: se enlaza a un producto
  if (!p) { toast("No encontramos «" + code + "»"); beep(false); return; }
  clear();
  if (pres) addSale(p, qty || 1, pres);
  else if (qty != null) addSale(p, qty);
  else if (!exact && (p.pres || []).length) presPicker(p);
  // Por kilo con su código (p. ej. «1» la cebolla): entra 1 kg directo al ticket, sin la ventana del peso (pedido de
  // David, 5 nov 2026). Se pide el peso si hay balanza conectada o si en Ajustes se prendió «Pedir el peso».
  else if (p.unit === "kg") { if (exact && !DB.cfg.kgPide && !scaleState.on) addToCart(p, 1); else openWeigh(p.id, "add"); }
  else addSale(p, 1);
  paintGrid();
}

/* ---------- F4: anular del ticket («2.5*200», «200» o el nombre) (pedido de David, 4 dic 2026) ---------- */
function anulaMark() {
  const b = $(".sbox"), q = $("#q"); if (b) b.classList.toggle("anula", !!ui.anula);
  if (q) { q.placeholder = qPh(); if (ui.anula) q.focus(); }
  stPaint();
}
function anulaKey() {
  const q = $("#q"), v = q ? q.value.trim() : "";
  if (!DB.cart.items.length) { toast("El ticket está vacío"); beep(false); return; }
  if (v) { ui.q = ""; q.value = ""; ui.anula = false; anulaMark(); anulaCode(v); paintGrid(); return; }
  ui.anula = !ui.anula; anulaMark();
}
function anulaCode(raw) {
  ui.anula = false; anulaMark();
  let qty = null, code = raw.trim();
  const m = code.match(/^([\d.,\/]+\s*(?:k?g|gr)?)\s*[*xX]\s*(.+)$/i);
  if (m) { qty = r3(parseQty(m[1])); code = m[2].trim(); if (!(qty > 0)) { toast("Cantidad no válida"); beep(false); return; } }
  const lines = DB.cart.items, hit = codeFind(code);
  let l = hit ? lines.find((i) => lineKey(i.id, i.pres) === lineKey(hit[0].id, hit[1] || "")) || lines.find((i) => i.id === hit[0].id) : null;
  if (!l) { const k = norm(code), ls = lines.filter((i) => { const r = resolveLine(i); return r && nameHit(r.name, k); }); if (ls.length > 1) { toast("Hay varios así en el ticket: escribe su código"); beep(false); return; } l = ls[0]; }
  if (!l) { toast(`«${code}» no está en este ticket`); beep(false); return; }
  const r = resolveLine(l); if (!r) return;
  const kg = r.unit === "kg" ? " kg" : "", q = qty == null ? (r.unit === "kg" ? l.qty : Math.min(1, l.qty)) : qty; // sin cantidad: 1 unidad (por kilo, toda la línea)
  if (q > l.qty + 1e-9) { toast(`En el ticket solo hay ${fmtQ(l.qty)}${kg} de ${r.name}`); beep(false); return; }
  const left = r3(l.qty - q);
  if (l.quick) { if (left > 0) l.qty = left; else DB.cart.items = lines.filter((i) => i !== l); saveCart(); beep(true); paintSale(); }
  else if (!setLine(l.id, l.pres, left)) return;
  toast(`Anulado ${fmtQ(q)}${kg} de ${r.name}${left > 0 ? ` · quedan ${fmtQ(left)}${kg}` : ""}`);
}
/* ---------- «*Maria»: cliente de la venta en un toque; si no existe se crea con un Enter (pedido de David, 4 dic 2026) ---------- */
function quickClient(name) {
  if (!name) return;
  const k = norm(name), ls = DB.clients.filter((c) => nameHit(c.name, k)), c = ls.find((x) => norm(x.name) === k) || (ls.length === 1 ? ls[0] : null);
  if (c) { setClient(c.id); toast("Cliente: " + c.name); fiarAhora(); return; }
  if (ls.length > 1) { ui.pcq = name; pickClient(fiarAhora); return; }
  const nm = name.replace(/\s+/g, " ").replace(/(^|\s)(\p{Ll})/gu, (a, b, ch) => b + ch.toUpperCase());
  ui.qcn = nm;
  openModal(`<h2>¿Crear el cliente «${esc(nm)}»?</h2><p class="muted" style="margin-bottom:12px">No hay ningún cliente con ese nombre. Se crea solo con el nombre${cartLines().length ? " y esta venta se anota a su cuenta" : " y queda en esta venta"}; el DNI y el celular los pones después en Clientes.</p>
    <div class="btns h"><button class="btn sec" data-a="close">Cancelar</button><button class="btn" data-enter data-a="qcnew">${cartLines().length ? "Crear y fiarle" : "Crear y poner en la venta"}</button></div>`);
}

/* ---------- ¿Helada o sin helar? (David, 19 dic 2026: «en las gaseosas heladas se cobra 20 céntimos… que al presionar o
   al pasar el código de barras diga helado o sin helar»; eligió la ventanita rápida) ---------- */
// DB.cfg.helada = {on, pid: producto que se cobra (en la NCR «BEBIDAS HELADAS», código 88, S/ 0.20), cats: categorías que
// preguntan}. Al agregar una de esas bebidas desde Vender (lector, código, tocarla en la lista) sale la ventanita: Enter =
// helada (agrega ese producto con la misma cantidad), Esc = sin helar. Si el lector ya pasa el siguiente producto, se toma
// como «sin helar» y el código sigue al buscador, así no se pierde ni se cobra nada por error.
function helCfg() {
  const h = DB.cfg.helada; if (!h || !h.on || REM) return null;
  const hp = prod(h.pid); return hp ? { h, hp } : null;
}
// ¿Esta bebida pregunta? (también la usa la cámara, que cierra su ventana para que salga la pregunta; Codex, PR #19)
function helNeeds(p) {
  const c = helCfg(); if (!c || !p || p.id === c.hp.id || p.unit === "kg") return null;
  const cat = norm(p.cat || ""); return cat && (c.h.cats || []).some((x) => norm(x) === cat) ? c : null;
}
function helAsk(p, qty, pres) {
  const c = helNeeds(p); if (!c || modalOpen()) return;
  const r = resolveLine({ id: p.id, pres: pres || "" }), n = Math.max(1, Math.round(qty * (r && r.f ? r.f : 1)));
  ui.hel = { n, pid: c.hp.id };
  openModal(`<p class="muted help">${esc(p.name)}${n > 1 ? ` × ${n}` : ""}</p><h2>¿Helada o sin helar?</h2>
    <div class="btns h helb"><button class="btn sec" data-a="close">Sin helar</button><button class="btn" data-a="helsi" data-enter autofocus>❄ Helada +${money(r2(c.hp.price * n))}</button></div>`, "helm");
}
function addSale(p, qty = 1, pres = "") { const ok = addToCart(p, qty, pres); if (ok) helAsk(p, qty, pres); return ok; }
// Con la ventanita abierta: lo que escribe el lector (o el cajero) es el siguiente producto → «sin helar» y sigue al buscador.
// F2/F8/F9/F10 cierran la ventanita y siguen a cobrar como siempre.
document.addEventListener("keydown", (e) => {
  if (!ui.hel || !modalOpen() || !$("#modal .helm")) return;
  if (["F2", "F8", "F9", "F10"].includes(e.key)) { ui.hel = null; closeModal(); return; }
  if (e.key.length !== 1 || e.ctrlKey || e.altKey || e.metaKey || e.key === " ") return;
  e.preventDefault(); e.stopImmediatePropagation(); ui.hel = null; closeModal();
  const q = $("#q"); if (q) { q.value = e.key; ui.q = q.value; q.focus(); } // empieza una búsqueda nueva (no se pega a «inca»; Codex, PR #19)
}, true);

/* ---------- acciones de la pantalla de venta ---------- */
act({
  helsi: () => { const h = ui.hel, hp = h && prod(h.pid); ui.hel = null; closeModal(); if (hp && addToCart(hp, h.n)) paintGrid(); focusQ(); },
  qcnew: () => { const nm = ui.qcn; ui.qcn = ""; if (!nm) return closeModal(); const c = { id: uid(), name: nm, dt: "", doc: "", phone: "", email: "", addr: "", limit: 0, days: 0, note: "", t: Date.now() }; DB.clients.push(c); log("Cliente creado", nm + " (rápido, desde Vender)"); save(); setClient(c.id); toast("Cliente nuevo: " + nm); focusQ(); fiarAhora(); },
  xspprod: () => { const x = ui.xsp, p = x && prod(x.pid); ui.xsp = null; closeModal(); if (!p) return; addSale(p, x.qty, x.pres || undefined); paintGrid(); focusQ(); },
  paysup: (el) => { const id = el.dataset.id, m = +el.dataset.m; ui.q = ""; ui.vsel = 0; const qi = $("#q"); if (qi) qi.value = ""; paintGrid(); suppMoney("pago", id, "", m); },
  xsppay: () => { const x = ui.xsp; ui.xsp = null; closeModal(); if (x) suppMoney("pago", x.sid, "", r2(x.qty)); },
  learnpick: (el) => { const p = prod(el.dataset.id), c = ui.lc; if (!p || !c) return; p.bar = p.bar || []; if (!p.bar.includes(c)) p.bar.push(c); save(); log("Código enlazado", `${c} → ${p.name}`); ui.lq2 = ""; ui.lc = ""; closeModal(); submitCode(c); },
  add: (el) => { const p = prod(el.dataset.id); if (!p) return;
    // Si en el buscador se escribió la cantidad o el peso con asterisco («0.250*pal») y se toca un producto de la
    // lista (aunque no sea el primero), se agrega con esa cantidad, sin pedir el peso otra vez.
    const qi = $("#q"), m = qi && ui.tab === "venta" ? qi.value.trim().match(/^([\d.,\/]+\s*(?:k?g|gr)?)\s*[*xX]\s*(.*)$/i) : null;
    if (m) { const q = r3(parseQty(m[1])); if (q > 0) { ui.q = ""; ui.vsel = 0; qi.value = ""; addSale(p, q); paintGrid(); if (!modalOpen()) focusQ(); return; } }
    if ((p.pres || []).length) presPicker(p); else if (p.unit === "kg") openWeigh(p.id, "add"); else addSale(p); },
  addpres: (el) => { const p = prod(el.dataset.id); if (!p) return; const pres = el.dataset.p; closeModal(); if (!pres && p.unit === "kg") openWeigh(p.id, "add"); else addSale(p, 1, pres); },
  inc: (el) => changeQty(el.dataset.k, 1),
  dec: (el) => changeQty(el.dataset.k, -1),
  sel: (el) => { ui.sel = el.dataset.k; $$(".ln").forEach((x) => x.classList.toggle("sel", x.dataset.k === ui.sel)); },
  qedit: (el) => editLine(el.dataset.k),
  qeditsel: () => editLine(ui.sel),
  anulakey: () => anulaKey(),
  stluis: () => { if (typeof helpOpen === "function") helpOpen(); },
  qok: () => { const q = ui.qty; if (!q || !$("#qv")) return; const v = r3(parseQty($("#qv").value)); if (setLine(q.id, q.pres, v)) closeModal(); },
  rmline: (el) => { const k = el.dataset.k; DB.cart.items = DB.cart.items.filter((i) => lineKey(i.id, i.pres) !== k); saveCart(); beep(true); paintSale(); focusQ(); },
  rmsel: () => { if (ui.sel && DB.cart.items.some((i) => lineKey(i.id, i.pres) === ui.sel)) A.rmline({ dataset: { k: ui.sel } }); else toast("Elige una línea del ticket"); },
  lprice: (el) => {
    const k = el.dataset.k, l = DB.cart.items.find((i) => lineKey(i.id, i.pres) === k); if (!l || l.quick) return;
    const r = resolveLine(l);
    need("precios", () => promptBox({ title: "Precio en esta venta", text: `${esc(r.name)} · precio normal ${money(r.base)}${r.unit === "kg" ? " /kg" : ""}. Solo cambia en este ticket.`, label: "Nuevo precio (S/)", num: true, value: r.price, ok: "Cambiar precio" }, (v) => {
      const n = r2(num(v)); if (!(n > 0)) return toast("Precio no válido");
      l.pr = n === r.base ? null : n; if (l.pr == null) delete l.pr; save(); paintSale(); log("Cambio de precio en venta", `${r.name}: ${money(r.base)} → ${money(n)}`);
    }), "Cambiar precio en la venta");
  },
  clear: () => confirmBox(DB.tickets.length > 1 ? "¿Quitar este ticket?" : "¿Vaciar el ticket?", DB.tickets.length > 1 ? "Quitar" : "Vaciar", () => {
    const t = DB.cart; if (t.prev) { const pv = DB.prev.find((x) => x.no === t.prev); if (pv) toast(`La preventa N° ${pv.no} sigue pendiente`); }
    dropCurrentTicket(); saveCart(); paintSale(); focusQ();
  }),
  // Menú del ticket (David, 6 dic 2026: quitó de la cabecera el cliente, Nota/Boleta/Factura y los íconos para que entren más
  // tickets en espera). En PC con tema claro todo eso queda aquí, detrás del botón «Nota ▾» (`.docb`); las teclas F1 y F5 siguen.
  tkmenu: () => {
    const doc = DB.cart.doc || DB.cfg.docDef || "NV", c = cli(DB.cart.client), many = DB.tickets.length > 1;
    const f = (act, ic, name, key) => `<button class="fb" data-a="fn" data-f="${act}">${svg(ic)}<span>${name}</span>${key ? `<kbd>${key}</kbd>` : ""}</button>`;
    openModal(`<h2>Este ticket</h2>
      <h3 class="fh">Comprobante</h3><div class="tkmdocs">${Object.keys(DOCS).map((d) => `<button class="btn ${doc === d ? "pri" : "sec"}" data-a="tkmdoc" data-d="${d}">${DOCS[d]}</button>`).join("")}</div>
      <h3 class="fh">Cliente y ticket</h3><div class="fgrid">
      ${f("pickcli", "cli", c ? esc(c.name) : "Elegir cliente", "F1")}${f("tknew", "hold", "Poner en espera", "F5")}${f("tkname", "edit", "Ponerle nombre")}${DB.cart.items.length || many ? f("clear", "trash", many ? "Quitar este ticket" : "Vaciar el ticket") : ""}
      </div>`);
  },
  tkmdoc: (el) => { closeModal(); A.doc(el); },
  tknew: () => { if (!DB.cart.items.length) { toast("Este ticket ya está vacío: úsalo"); return; } newTicketNow(); paintSale(); focusQ(); toast("Ticket nuevo. El anterior quedó en espera"); },
  tk: (el) => { const i = +el.dataset.i; if (i === DB.cur) return; DB.cur = i; ui.sel = null; saveCart(); paintSale(); focusQ(); },
  tkname: () => promptBox({ title: "Nombre del ticket", text: "Ayuda a reconocerlo cuando hay varios en espera. Ej: señora de azul.", label: "Nombre", value: DB.cart.name, max: 24 }, (v) => { DB.cart.name = v; save(); paintSale(); }),
  cat: (el) => { ui.cat = el.dataset.c; paintCats(); paintGrid(); focusQ(); },
  opencart: () => document.body.classList.add("cart-open"),
  closecart: () => document.body.classList.remove("cart-open"),
  pickcli: (el) => { const back = el && el.dataset && el.dataset.back === "pay" && ui.pay ? Object.assign({}, ui.pay) : null; pickClient(back ? () => { ui.pay = back; paintPay(); } : null); },
  clipick: (el) => setClient(el.dataset.id),
  clinone: () => { DB.cart.client = ""; if (DB.cart.doc === "F") DB.cart.doc = ""; setClient(""); },
  clinew: () => { const cb = ui.clicb; openClient("", (c) => { ui.clicb = cb; setClient(c.id); }); },
  doc: (el) => { DB.cart.doc = el.dataset.d; saveCart(); paintCart(); const m = docCheck(); if (m) toast(m, true); },
  pay: (el) => { const m = el.dataset.m; if (modalOpen() && ui.pay) { ui.pay.method = m; ui.pay.split = false; paintPay(); } else startPay(m); },
  method: (el) => { ui.pay.method = el.dataset.m; ui.pay.ref = ""; paintPay(); },
  recv: (el) => { ui.pay.recv = String(el.dataset.v); const i = $("#recv"); if (i) { i.value = ui.pay.recv; i.focus(); } updPay(); },
  usepts: () => { const c = cli(DB.cart.client); if (!c) return; ui.pay.pts = ui.pay.pts ? 0 : Math.min(r2(Math.floor(pointsOf(c)) * DB.cfg.pts.val), cartTotals().total); ui.pay.parts = []; paintPay(); },
  payok: confirmPay,
  split: () => { if (ui.pay && modalOpen() && $("#payok")) { ui.pay.split = !ui.pay.split; ui.pay.parts = []; paintPay(); } else startPay("efectivo", true); },
  partadd: (el) => {
    const p = ui.pay; if (!p || !p.split) return;
    const r = splitCalc(), m = el.dataset.m, falta = Math.max(0, r.rem);
    const raw = ($("#pamt") || { value: "" }).value.trim(), a = r2(raw === "" ? falta : num(raw));
    if (!(a > 0)) { toast(falta <= 0 ? "El total ya está cubierto" : "Escribe un monto"); return; }
    if (m === "credito" && !cli(DB.cart.client)) { toast("Elige a quién le fías"); return A.pickcli({ dataset: { back: "pay" } }); }
    if (m !== "efectivo" && a > falta + 0.001) { toast(`${METHODS[m]} no puede pasar de lo que falta (${money(falta)})`); beep(false); return; }
    p.parts.push({ m, amt: a }); paintPay();
  },
  pamtset: (el) => { const i = $("#pamt"); if (i) { i.value = String(el.dataset.v); i.focus(); i.select(); } },
  partdel: (el) => { ui.pay.parts.splice(+el.dataset.i, 1); paintPay(); },
  gosettings: () => { closeModal(); ui.atab = "cobros"; go("aj"); },
  focusq: () => { const q = $("#q"); if (q) { q.focus(); q.select(); } },
  // Siguiente venta: en Vender solo se repinta el ticket (antes se rehacía toda la pantalla y la vitrina pestañeaba).
  newsale: () => {
    if (modalOpen()) closeModal(); ui.done = null; ui.doneTk = null; ui.q = ""; document.body.classList.remove("cart-open");
    if (ui.tab === "venta" && $("#grid")) { const q = $("#q"); if (q) q.value = ""; paintSale(); focusQ(); } else render();
  },
  payother: () => { if (ui.pay) { ui.pay.other = true; paintPay(); } },
  cashgo: (el) => { if (!ui.pay) return; ui.pay.recv = String(el.dataset.v); confirmPay(); },
  showdisc: () => { if (!can("descuento")) return need("descuento", () => { ui.showDisc = true; paintCart(); const d = $("#disc"); if (d) d.focus(); }, "Descuento"); ui.showDisc = true; paintCart(); const d = $("#disc"); if (d) d.focus(); },
  seercpt: (el) => { const s = saleById(el.dataset.id); if (s) showReceipt(s, true); },
  tools: () => {
    const cobra = can("cobrar");
    const f = (act, ic, name, key, m) => `<button class="fb" data-a="fn" data-f="${act}"${m ? ` data-m="${m}"` : ""}>${svg(ic)}<span>${name}</span>${key ? `<kbd>${key}</kbd>` : ""}</button>`;
    openModal(`<h2>Funciones</h2>
      <h3 class="fh">Cobrar</h3><div class="fgrid">
      ${cobra ? f("pay", "money", "Efectivo", "F9", "efectivo") + f("pay", "money", "Yape", "F10", "yape") + f("pay", "caja", "Tarjeta", "", "tarjeta") + f("split", "ventas", "Dividir pago", "F7") + f("pay", "cli", "Crédito", "", "credito") : ""}
      ${f("prevsave", "prev", "Guardar preventa", cobra ? "" : "F2")}${cobra ? f("prevload", "prev", "Cobrar preventa") : ""}
      </div>
      <h3 class="fh">Ticket</h3><div class="fgrid">
      ${f("pickcli", "cli", "Cliente", "F1")}${f("focusq", "search", "Buscar", "F3")}${f("tknew", "hold", "En espera", "F5")}${f("qeditsel", "edit", "Cantidad", "F6")}${f("rmsel", "trash", "Quitar línea", "Supr")}${f("showdisc", "plus", "Descuento")}
      </div>
      <h3 class="fh">Más</h3><div class="fgrid">
      ${vozOk() ? f("voz", "mic", "Voz") : ""}${f("camscan", "scan", "Cámara")}${f("scaletool", "scale", "Balanza")}${f("quick", "plus", "Monto suelto")}${+DB.cfg.tables ? f("mesas", "mesa", "Mesas") : ""}
      </div>`, "wide");
  },
  fn: (el) => { const a = el.dataset.f; closeModal(); if (A[a]) A[a]({ dataset: { m: el.dataset.m || "" } }); },
  quick: openQuick,
  quickok: () => {
    const a = num($("#qa").value); if (!(a > 0)) return toast("Escribe un monto mayor a 0");
    DB.cart.items.push({ id: "q" + uid(), pres: "", quick: true, name: $("#qn").value.trim() || "Varios", price: r2(a), qty: 1 });
    save(); closeModal(); beep(true); paintSale();
  },
  print: (el) => { const s = saleById(el.dataset.id); if (s) printHtml(receiptHtml(s)); },
  wa: (el) => { const s = saleById(el.dataset.id); if (!s) return; const c = cli(s.client), ph = c && c.phone ? "51" + c.phone.replace(/\D/g, "").slice(-9) : ""; window.open(`https://wa.me/${ph}?text=` + encodeURIComponent(receiptText(s)), "_blank", "noopener"); },
  sample: () => { loadSample(); toast("Listo: cargamos productos de prueba"); render(); }
});

const paintNet = () => { const n = $("#net"); if (!n) return; const on = navigator.onLine; n.classList.toggle("off", !on); n.textContent = on ? "En línea" : "Sin internet"; };
window.addEventListener("online", paintNet); window.addEventListener("offline", paintNet);
