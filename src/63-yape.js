/* ===================== 63 · YAPES POR ASIGNAR: el aviso de Yape llega a la caja y espera su venta (PRUEBA) ===================== */
// David, 22 dic 2026: «si hay mucha gente y yapean pero no está el producto en el sistema, ¿cómo hacemos?». Cada Yape que llega queda
// en `DB.yps` = [{id, t, date, amt, name, code, st, sale}] esperando su venta (st "" = espera, "ok" = ya tiene venta, "no" = no era
// una venta). Se cobra sola solo si no hay duda (ver `ypSolo`); si no, elige el cajero. Los Yapes entran por `yapeLlega` (hoy
// solo en la prueba; después, desde una app en el celular Android de la tienda que lee el aviso). Sin Yapes esperando no se ve nada.
const yps = () => DB.yps || (DB.yps = []);
const ypEspera = (k) => yps().filter((y) => !y.st && (!k || y.date === k));
const ypMonto = (a) => ypEspera().filter((y) => Math.abs(y.amt - a) < 0.005).sort((x, y) => x.t - y.t); // primero el que llegó antes
// El cliente demora en yapear: su ticket quedó en espera (`t.yw` = desde cuándo) y se atiende a otros. Al llegar un Yape de ese monto
// se sabe de qué ticket es. Primero los que esperan un Yape, del más antiguo al más nuevo.
const ypTks = (y) => DB.tickets.filter((t) => t !== DB.cart && t.items.length && Math.abs(ticketTotal(t) - y.amt) < 0.005).sort((a, b) => (b.yw ? 1 : 0) - (a.yw ? 1 : 0) || (a.yw || 0) - (b.yw || 0));
const ypNom = (y) => y.name || "Yape";
// Texto del aviso → datos. Yape muestra el primer nombre y 3 letras del apellido («Juan Pér*»). El texto exacto hay que confirmarlo
// con un aviso real antes de usarlo en una tienda.
function yapeLee(txt) {
  const s = String(txt || "").replace(/\s+/g, " "), m = s.match(/S\/\s*([\d,]+(?:\.\d{1,2})?)/i); if (!m) return null;
  const amt = r2(parseFloat(m[1].replace(/,/g, ""))), n = s.match(/(?:yape!?[\s:]*)?([^.!:]+?)\s+te\s+(?:envi[oó]|yape[oó])/i), c = s.match(/seguridad[^\d]*(\d{3})\b/i);
  return amt > 0 ? { amt, name: n ? n[1].replace(/^¡?yape!?\s*/i, "").trim() : "", code: c ? c[1] : "" } : null;
}
function yapeLlega(d) {
  if (!d || !(d.amt > 0) || REM) return null; const t = d.t || Date.now();
  if (d.id && yps().some((y) => y.id === d.id)) return null; // el mismo aviso dos veces
  const y = { id: d.id || uid(), t, date: dkey(new Date(t)), amt: r2(d.amt), name: d.name || "", code: d.code || "", st: "" };
  // El cajero ya cobró a mano con «Ya llegó el Yape»: es el de esa venta, no uno nuevo.
  const s = DB.sales.slice(-60).reverse().find((v) => !v.void && !v.yp && Math.abs(t - v.t) < 6e5 && paysOf(v).some((p) => p.m === "yape" && Math.abs(p.amt - y.amt) < 0.005));
  if (s) { y.st = "ok"; y.sale = s.id; s.yp = y.id; }
  yps().push(y); const viejo = addD(dkey(), -7); DB.yps = yps().filter((x) => x.date >= viejo);
  save(y.date); if (!s && !ypSolo(y)) beep(true); ypPinta(); return y;
}
function ypUsa(id, s) { const y = yps().find((x) => x.id === id); if (!y || y.st) return; y.st = "ok"; y.sale = s.id; s.yp = y.id; save(s.date); }
// Una venta de hoy en efectivo con el mismo monto y casi a la misma hora: seguro el cajero apretó Efectivo y era este Yape.
const ypEraEfectivo = (y) => DB.sales.slice(-80).reverse().find((s) => s.date === y.date && !s.yp && Math.abs(s.t - y.t) < 6e5 && Math.abs(s.total - y.amt) < 0.005 && paysOf(s)[0].m === "efectivo" && !pmChgWhy(s));

/* ---------- en Vender: la lista de los que esperan ---------- */
function ypTrayHtml() {
  const L = ypEspera().sort((a, b) => b.t - a.t), o = ui.ypOk, listo = o ? `<div class="ypt ypok"><button class="ypr" data-a="sale" data-id="${o.s}"><i aria-hidden="true">✓</i><span><b>${esc(o.nom)} pagado</b><small>${esc(o.y)}</small></span><b class="num">${money(o.a)}</b></button></div>` : "";
  if (!L.length || !can("cobrar")) return listo;
  const tot = cartLines().length ? cartTotals().total : 0, si = tot ? ypMonto(tot) : [], tk = new Map(L.filter((y) => !si.includes(y)).map((y) => [y, ypTks(y)[0]]).filter((x) => x[1])), ord = si.concat([...tk.keys()], L.filter((y) => !si.includes(y) && !tk.has(y))), max = innerHeight < 700 ? 2 : 3, busca = !!String(ui.q || "").trim();
  return `${listo}<div class="ypt"><button class="yph" data-a="yplista"><i class="pmi m-yape" aria-hidden="true"></i><b>${L.length === 1 ? "1 Yape por asignar" : `${L.length} Yapes por asignar`}</b><span class="num">${money(r2(L.reduce((a, y) => a + y.amt, 0)))}</span></button>${busca ? "" : ord.slice(0, max).map((y) => `<button class="ypr${si.includes(y) || tk.has(y) ? " si" : ""}" data-a="ypabre" data-id="${y.id}"><span><b>${esc(ypNom(y))}</b><small>${si.includes(y) ? "Es el monto de este ticket" : tk.has(y) ? `Es el ${esc(ticketLabel(tk.get(y)))}, en espera` : hhmm(y.t)}</small></span><b class="num">${money(y.amt)}</b>${si.includes(y) ? `<kbd>F10</kbd>` : tk.has(y) ? `<kbd>Cobrar</kbd>` : ""}</button>`).join("")}</div>`;
}
function ypPinta() {
  const el = $("#yptray"); if (el) { const h = ypTrayHtml(); if (el._h !== h) { el._h = h; el.innerHTML = h; } if (ui.tab === "venta") paintTickets(); }
  if (ui.mk === "pay" && modalOpen() && ui.pay && !ui.pay.split && ui.pay.method === "yape") paintPay();
  else if (ui.tab === "caja" && !ui.hj && !modalOpen()) render();
}
// En el cobro con Yape: si ya llegó uno de ese monto lo dice (y con dos iguales, se elige de quién es). Si no, el botón de siempre.
function ypCobro(due) {
  const L = ypMonto(due), p = ui.pay; if (!L.length) { p.yp = ""; return { h: `<p class="ypw">Esperando el Yape…<small>¿Demora? Pasa el siguiente producto y esta cuenta queda pendiente</small></p>`, t: "" }; }
  if (!L.some((y) => y.id === p.yp)) p.yp = L[0].id;
  const y = L.find((x) => x.id === p.yp);
  return { h: `<div class="ypll"><span>${L.length > 1 ? `Llegaron ${L.length} Yapes de ${money(due)}. ¿De quién es?` : "Llegó el Yape"}</span>${L.slice(0, 4).map((x) => `<button class="${x.id === p.yp ? "on" : ""}" data-a="ypelige" data-id="${x.id}" aria-pressed="${x.id === p.yp}"><b>${esc(ypNom(x))}</b><small>${hhmm(x.t)}${x.code ? ` · código ${esc(x.code)}` : ""}</small></button>`).join("")}</div>`, t: `Cobrar ${money(due)} con el Yape de ${esc(ypNom(y).split(" ")[0])}` };
}

/* ---------- un Yape: qué hacer con él ---------- */
function ypAbre(id) {
  const y = yps().find((x) => x.id === id); if (!y || y.st) return ypPinta();
  const hay = ui.tab === "venta" && cartLines().length > 0, tot = hay ? cartTotals().total : 0, igual = hay && Math.abs(tot - y.amt) < 0.005, menos = hay && y.amt < tot - 0.004, ef = !igual && ypEraEfectivo(y), tks = ypTks(y).slice(0, 3);
  ui.yp = y.id;
  openModal(`<h2>Yape de ${esc(ypNom(y))}</h2><div class="ypm"><b class="num">${money(y.amt)}</b><span>Llegó a las ${hhmm(y.t)}${y.code ? ` · código ${esc(y.code)}` : ""}</span></div>
    ${tks.map((t, i) => `<button class="btn lg ypgo ypgt" data-a="ypcobtk" data-n="${t.n}" ${i || igual ? "" : "data-enter"}><b>Cobrar el ${esc(ticketLabel(t))}, en espera</b><small>${esc(t.items.slice(0, 3).map((l) => resolveLine(l).name).join(", "))}${t.items.length > 3 ? ` y ${t.items.length - 3} más` : ""}</small></button>`).join("")}
    ${igual ? `<button class="btn lg ypgo" data-a="ypcobra" data-enter>Cobrar este ticket con el Yape</button>` : ""}
    ${menos && !tks.length ? `<button class="btn lg ypgo" data-a="ypparte" data-enter>Cobrar el ticket: ${money(y.amt)} con Yape y faltan ${money(r2(tot - y.amt))}</button>` : ""}
    ${hay && !igual && !menos && !tks.length ? `<p class="ypn">El ticket suma ${money(tot)} y yapeó ${money(r2(y.amt - tot))} de más. ¿Falta pasar algo?</p>` : ""}
    ${ef ? `<button class="btn lg ypgo" data-a="ypcamb" data-s="${ef.id}">Es la venta de las ${hhmm(ef.t)}, marcada como Efectivo: pasarla a Yape</button>` : ""}
    <div class="ypx"><label class="fld"><span>¿No está en el sistema? Escribe qué se llevó (opcional)</span><input class="inp" id="ypq" placeholder="Ej: escoba" maxlength="40" autocomplete="off"${igual || menos || tks.length ? "" : " autofocus"}></label><button class="btn ${igual || menos || ef || tks.length ? "sec" : ""}" data-a="ypvende" ${igual || menos || tks.length ? "" : "data-enter"}>Vender por monto ${money(y.amt)}</button></div>
    <div class="btns h"><button class="btn sec" data-a="close">Dejar esperando</button><button class="btn sec" data-a="ypno">No es una venta</button></div>`);
}
// Venta por monto con ese Yape, sin tocar el ticket que se está armando.
function ypVende(y, nom) {
  if (can("caja") && !curShift()) autoShift(); const sh = curShift(), u = me(); const s = hjVenta({ k: y.date, t: y.date === dkey() ? Date.now() : y.t, sh: { u: u ? u.id : "", un: u ? u.name : "", id: sh ? sh.id : "" }, a: y.amt, m: "yape", nom: nom || "Varios" });
  ypUsa(y.id, s); return s;
}
function ypListaUI(k) {
  const L = ypEspera(k).sort((a, b) => a.t - b.t); if (!L.length) { closeModal(); return ui.tab === "caja" ? render() : ypPinta(); }
  openModal(`<h2>Yapes por asignar</h2><p class="muted" style="margin-bottom:10px">Entraron a Yape pero todavía no tienen su venta.</p><div class="ypl">${L.map((y) => `<button class="ypr" data-a="ypabre" data-id="${y.id}"><span><b>${esc(ypNom(y))}</b><small>${y.date === dkey() ? "" : dmy(y.date) + " · "}${hhmm(y.t)}</small></span><b class="num">${money(y.amt)}</b></button>`).join("")}</div>
    <div class="btns h"><button class="btn sec" data-a="close">Cerrar</button><button class="btn" data-a="yptodos" data-k="${k || ""}">Vender ${L.length === 1 ? "por monto" : `los ${L.length} por monto`} · ${money(r2(L.reduce((a, y) => a + y.amt, 0)))}</button></div>`);
}
// Cobra un ticket en espera con su Yape y vuelve al que se estaba atendiendo, tal como estaba. `solo` = lo hizo la caja sin que nadie
// toque nada: no cierra la ventana abierta ni mueve el cursor, y avisa en la lista de Yapes.
function ypCobraTk(y, t, solo) {
  const vuelve = DB.cart, sel = ui.sel, i = DB.tickets.indexOf(t); if (i < 0) return false;
  DB.cur = i; const mal = stockFalta(t) || docCheck();
  if (mal) { if (solo) { DB.cur = DB.tickets.indexOf(vuelve); return false; } ui.sel = null; saveCart(); closeModal(); paintSale(); beep(false); toast(mal, true); return false; } // se queda en ese ticket para corregirlo
  if (can("caja") && !curShift()) autoShift();
  const nom = ticketLabel(t), s = finalizeSale([{ m: "yape", amt: cartTotals().total }], 0), k = DB.tickets.indexOf(vuelve);
  if (k >= 0 && vuelve !== DB.cart) { DB.tickets = DB.tickets.filter((x) => x !== DB.cart); DB.cur = DB.tickets.indexOf(vuelve); ui.sel = sel; }
  ypUsa(y.id, s); saveCart(); beep(true); ypListo(nom, y, s);
  if (!solo) { closeModal(); paintSale(); focusQ(); } else if (vuelve === t && ui.tab === "venta") paintSale(); else ypPinta();
  paintNav(); if (DB.cfg.autoPrint) printHtml(receiptHtml(s)); return true;
}
// «✓ Ticket 1 pagado · Juan» en la lista de Yapes por 15 segundos, para entregar la bolsa.
function ypListo(nom, y, s) { ui.ypOk = { nom, y: ypNom(y), a: y.amt, s: s.id }; clearTimeout(ypListo.t); ypListo.t = setTimeout(() => { ui.ypOk = null; ypPinta(); }, 15000); }
/* Un solo botón (David, 22 dic 2026: «quiero que sea rápido, no poner muchos botones»). El cajero aprieta Yape y ya: si el ticket pidió
   Yape (cobro abierto o en espera con `yw`) y llega uno de ese monto exacto, la caja lo cobra sola. Solo cuando no hay duda: un único
   ticket y un único Yape con ese monto. Con dos iguales, o si nadie apretó Yape, espera a que el cajero elija. */
// El Yape ya había llegado (hasta 10 minutos antes) cuando el cajero aprieta Yape: también se cobra de una vez.
function ypYa() {
  if (DB.cfg.ypMano || REM || !ui.pay || ui.pay.split || ui.pay.method !== "yape" || ui.pay.pts) return;
  const L = ypMonto(payDue()); if (L.length !== 1 || Date.now() - L[0].t > 6e5 || ypTks(L[0]).some((t) => t.yw)) return;
  ui.pay.yp = L[0].id; confirmPay();
}
function ypSolo(y) {
  if (DB.cfg.ypMano || !can("cobrar") || REM) return false;
  const pide = ui.mk === "pay" && modalOpen() && ui.pay && !ui.pay.split && ui.pay.method === "yape" && !ui.pay.pts, igual = (t) => Math.abs(ticketTotal(t) - y.amt) < 0.005;
  const L = DB.tickets.filter((t) => t.items.length && igual(t) && (t.yw || (pide && t === DB.cart)));
  if (L.length !== 1 || ypMonto(y.amt).length !== 1) return false;
  if (pide && L[0] === DB.cart) { ui.pay.yp = y.id; confirmPay(); return !modalOpen(); }
  return ypCobraTk(y, L[0], true);
}
const ypEl = () => yps().find((y) => y.id === ui.yp && !y.st);
act({
  yplista: () => ypListaUI(""),
  yprev: (el) => ypListaUI(el.dataset.k),
  ypabre: (el) => ypAbre(el.dataset.id),
  ypelige: (el) => { ui.pay.yp = el.dataset.id; paintPay(); },
  yppend: () => { if (!DB.cart.items.length) return; const t = DB.cart; closeModal(); t.yw = t.yw || Date.now(); newTicketNow(); ui.done = null; paintSale(); focusQ(); },
  ypcobtk: (el) => { const y = ypEl(), t = DB.tickets.find((x) => x.n === +el.dataset.n && y && ypTks(y).includes(x)); if (y && t) need("cobrar", () => ypCobraTk(y, t), "Cobrar esta venta"); },
  ypcobra: () => { const y = ypEl(); if (!y) return; closeModal(); startPay("yape"); if (ui.pay) { ui.pay.yp = y.id; paintPay(); } },
  ypparte: () => { const y = ypEl(); if (!y) return; closeModal(); startPay("yape", true); if (ui.pay && ui.pay.split) { ui.pay.parts = [{ m: "yape", amt: y.amt }]; ui.pay.yp = y.id; paintPay(); } },
  ypvende: () => { const y = ypEl(), n = $("#ypq") ? $("#ypq").value.trim() : ""; if (!y) return; need("cobrar", () => { ypVende(y, n); closeModal(); beep(true); toast(`Venta de ${money(y.amt)} registrada con el Yape de ${ypNom(y)}`); if (ui.tab === "caja") render(); else { paintSale(); paintNav(); } }, "Cobrar esta venta"); },
  yptodos: (el) => need("cobrar", () => { const L = ypEspera(el.dataset.k); L.forEach((y) => ypVende(y, "")); log("Yapes vendidos por monto", `${L.length} · ${money(r2(L.reduce((a, y) => a + y.amt, 0)))}`); save(); closeModal(); toast(L.length === 1 ? "Listo: 1 venta por monto" : `Listo: ${L.length} ventas por monto`); if (ui.tab === "caja") render(); else { paintSale(); paintNav(); } }, "Cobrar esta venta"),
  ypcamb: (el) => { const y = ypEl(), s = saleById(+el.dataset.s) || saleById(el.dataset.s); if (!y || !s || pmChgWhy(s)) return; need("anular", (sup) => { pmChgDo(s, "yape", sup); ypUsa(y.id, s); closeModal(); toast("Listo: esa venta ahora dice Yape"); render(); }, "Cambiar medio de pago " + docShort(s)); },
  ypno: () => { const y = ypEl(); if (!y) return; y.st = "no"; log("Yape sin venta", `${ypNom(y)} ${money(y.amt)} · no era una venta`); save(); closeModal(); if (ui.tab === "caja") render(); else ypPinta(); }
});
