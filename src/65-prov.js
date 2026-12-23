/* ===================== 65 · PROVEEDORES: lo que debes, lo que abonas y lo que pagas ===================== */
// DB.supp = proveedores. DB.sm = movimientos: "deuda" (te fiaron mercadería), "pago" (abono o pago) y "compra"
// (boleta pagada en el momento: no cambia lo que le debes; pedido de David, 27 oct 2026: «se pone un fiado sin haber aplastado fiado»).
const supp = (id) => DB.supp.find((x) => x.id === id);
// Lo que le debes. Nunca baja de 0: si le pagas más de lo que le debías (o le pagas sin deberle, al contado), eso fue una compra
// al contado y no queda «a tu favor» (pedido de David, 26 oct 2026: «yo solo quiero anotar que pagué 70 de la boleta»).
const suppBal = (s) => { let b = 0; DB.sm.filter((x) => x.sid === s.id).sort((x, y) => x.t - y.t).forEach((x) => { if (x.type !== "compra") b = Math.max(0, r2(b + (x.type === "deuda" ? x.amt : -x.amt))); }); return b; };
const suppTotalDebt = () => r2(DB.supp.reduce((a, s) => a + Math.max(0, suppBal(s)), 0));
const suppLast = (s) => DB.sm.filter((x) => x.sid === s.id).reduce((a, x) => Math.max(a, x.t), 0);

// Lista «con botones» (opción A de David, 26 oct 2026): resumen, buscador, filtros y en cada fila Pagar (todo), Abonar y Me fiaron.
const PV_COL = ["#0E7490", "#B45309", "#7C3AED", "#15803D", "#BE123C", "#1E4E8C"];
const pvIni = (n) => (String(n || "?").trim().split(/\s+/).slice(0, 2).map((w) => w[0]).join("") || "?").toUpperCase();
const pvCol = (n) => PV_COL[[...String(n || "")].reduce((a, c) => a + c.charCodeAt(0), 0) % PV_COL.length];
const PV_IC = { pay: '<rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/>', abono: '<path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>', box: '<path d="M21 8l-9-5-9 5 9 5 9-5z"/><path d="M3 8v8l9 5 9-5V8"/>', srch: '<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/>', truck: '<path d="M3 7h11v9H3zM14 10h4l3 3v3h-7"/><circle cx="7" cy="17.5" r="1.8"/><circle cx="17" cy="17.5" r="1.8"/>' };
const pvI = (k) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${PV_IC[k]}</svg>`;
function pvFilter() {
  const q = norm(ui.psq || ""), f = ui.pf || "all"; let n = 0;
  $$("#pvlist .pvrow").forEach((r) => { const ok = (!q || nameHit(r.dataset.n, q)) && (f === "all" || (f === "debo" ? r.dataset.b === "1" : r.dataset.b !== "1")); r.hidden = !ok; if (ok) n++; });
  const e = $("#pvnone"); if (e) e.hidden = n > 0;
}
VIEWS.prov = function viewProv(v) {
  if (ui.ps && !supp(ui.ps)) ui.ps = null;
  if (ui.ps) return provDetail(v, supp(ui.ps));
  if (ui.pvTab === "pagos" && DB.supp.length) return provPagos(v);
  const list = DB.supp.slice().sort((a, b) => suppBal(b) - suppBal(a) || cmpEs(a.name, b.name));
  const debt = suppTotalDebt(), owing = DB.supp.filter((s) => suppBal(s) > 0).length, mes = dkey().slice(0, 7);
  const hoy = r2(DB.sm.filter((x) => (x.type === "pago" || x.type === "compra") && x.date === dkey()).reduce((a, x) => a + x.amt, 0));
  const fiado = r2(DB.sm.filter((x) => x.type === "deuda" && (x.date || "").slice(0, 7) === mes).reduce((a, x) => a + x.amt, 0));
  const f = ui.pf || "all";
  const row = (s) => {
    const b = suppBal(s), last = suppLast(s), sub = [s.phone ? esc(s.phone) : "", s.note ? esc(s.note) : "", last ? "últ. mov. " + dmy(dkeyOf(last)) : ""].filter(Boolean).join(" · ");
    return `<div class="card pvrow" data-n="${esc(norm(s.name + " " + (s.phone || "") + " " + (s.note || "")))}" data-b="${b > 0 ? 1 : 0}">
      <button class="pvopen" data-a="psopen" data-id="${s.id}" aria-label="Ver a ${esc(s.name)}"><span class="pvav" style="background:${pvCol(s.name)}">${esc(pvIni(s.name))}</span><span class="pvnm"><b>${esc(s.name)}</b><small>${sub || "Sin movimientos"}</small></span></button>${mkC("tel num", s.phone ? esc(fmtPhone(s.phone)) : "—")}${mkC("ult num", last ? dmy(dkeyOf(last)) : "—")}
      <div class="pvsal"><b class="num ${b > 0 ? "debe" : "cero"}">${b > 0 ? money(b) : "Sin deuda"}</b><small>${b > 0 ? "le debes" : ""}</small></div>
      <div class="pvacts">${b > 0 ? `<button class="pvb pay" data-a="pspayall" data-id="${s.id}">${pvI("pay")}Pagar</button><button class="pvb abo" data-a="pspay" data-id="${s.id}">${pvI("abono")}Abonar</button>` : `<button class="pvb fio" data-a="pspay" data-id="${s.id}">${pvI("pay")}Pagar</button>`}</div></div>`;
  };
  v.innerHTML = `<div class="ph"><h1>Proveedores</h1><button class="btn sm" data-a="psnew">${svg("plus", "bi")}Nuevo proveedor</button></div>
    ${list.length ? `${pvTabs()}<button class="pvllego" data-a="llego">${pvI("truck")}<span>Llegó un proveedor</span><small>anota lo que dejó y lo que le pagas, de una</small></button><div class="pvsum"><div class="card pvs ${debt > 0 ? "big" : ""}"><small>Debes en total${owing ? ` · ${owing} ${owing === 1 ? "proveedor" : "proveedores"}` : ""}</small><b class="num">${money(debt)}</b></div><div class="card pvs pvgo" data-a="pvtab" data-t="pagos" data-r="hoy" role="button" tabindex="0" title="Ver los pagos de hoy"><small>Pagado hoy <i>Ver ›</i></small><b class="num">${money(hoy)}</b></div><div class="card pvs"><small>Te fiaron este mes</small><b class="num">${money(fiado)}</b></div></div>
    <div class="pvtools"><label class="pvq">${pvI("srch")}<input type="search" id="psq" placeholder="Buscar proveedor…" value="${esc(ui.psq || "")}" autocomplete="off" aria-label="Buscar proveedor"></label><div class="pvfl" role="group" aria-label="Mostrar">${[["all", "Todos"], ["debo", "Les debo"], ["cero", "Sin deuda"]].map(([k, t]) => `<button class="${f === k ? "on" : ""}" data-a="pvf" data-f="${k}" aria-pressed="${f === k}">${t}</button>`).join("")}</div></div>
    ${mkHead("mk-prov", ["Proveedor", "Celular", "Últ. movimiento", "Le debes S/", ""])}<div id="pvlist">${list.map(row).join("")}<p class="muted pvnone" id="pvnone" hidden>No hay proveedores así.</p></div>`
      : `<div class="empty"><h2>Aún no tienes proveedores</h2><p>Agrega a quien te surte para anotar lo que le debes y lo que le vas pagando.</p><button class="btn" data-a="psnew">Agregar proveedor</button></div>`}`;
  const q = $("#psq"); if (q) { q.oninput = () => { ui.psq = q.value; pvFilter(); }; pvFilter(); }
};
// Pagos a proveedores por día (opción A de David, 9 dic 2026: «que aparezca los pagos de hoy, ayer… como caja de supermercado
// de EE. UU. o Europa»): copia el reporte «Paid In / Paid Out» de Oracle Xstore: Hoy / Ayer / Últimos 7 días / Este mes /
// Otro día, totales según de dónde salió la plata y la lista con hora, proveedor, tipo, cajero y monto. Se imprime.
const PVP_R = [["hoy", "Hoy"], ["ayer", "Ayer"], ["7", "Últimos 7 días"], ["mes", "Este mes"]];
const pvpMed = (m) => (m === "efectivo" ? "Efectivo de caja" : m === "central" ? "Caja central" : METHODS[m] || m || "—");
const pvTabs = () => `<div class="seg tabs2 pvtabs">${[["", "Proveedores"], ["pagos", "Pagos a proveedores"]].map(([k, t]) => `<button class="${(ui.pvTab || "") === k ? "on" : ""}" data-a="pvtab" data-t="${k}" aria-pressed="${(ui.pvTab || "") === k}">${t}</button>`).join("")}</div>`;
function pvpRange() {
  const r = ui.pvpR || "hoy", t = dkey(), add = (n) => { const d = pk(t); d.setDate(d.getDate() + n); return dkeyOf(d.getTime()); };
  if (r === "ayer") { const a = add(-1); return [a, a, "ayer"]; }
  if (r === "7") return [add(-6), t, "en 7 días"];
  if (r === "mes") return [t.slice(0, 8) + "01", t, "este mes"];
  if (r === "dia" && ui.pvpD) return [ui.pvpD, ui.pvpD, ui.pvpD === t ? "hoy" : "el " + dmy(ui.pvpD)];
  return [t, t, "hoy"];
}
const pvpList = (f, to) => DB.sm.filter((x) => (x.type === "pago" || x.type === "compra") && x.date >= f && x.date <= to).sort((a, b) => b.t - a.t);
function pvpData() {
  const [f, to, lab] = pvpRange(), l = pvpList(f, to), sum = (fn) => r2(l.filter(fn).reduce((a, x) => a + x.amt, 0));
  const tot = sum(() => true), ef = sum((x) => x.m === "efectivo"), ce = sum((x) => x.m === "central");
  return { f, to, lab, l, tot, ef, ce, ot: r2(tot - ef - ce) };
}
const pvpN = (n) => `${n} ${n === 1 ? "pago" : "pagos"}`;
function pvpRows(D, print) {
  let out = "", last = "";
  D.l.forEach((x) => {
    if (D.f !== D.to && x.date !== last) { last = x.date; const dl = D.l.filter((y) => y.date === x.date); out += `<tr class="pvpday"><td colspan="2">${esc(print ? dmy(x.date) : pvDia(x.date))} · ${pvpN(dl.length)}</td><td class="pvpt"></td><td class="pvpx"></td><td class="pvpu"></td><td class="r num">${money(r2(dl.reduce((a, y) => a + y.amt, 0)))}</td></tr>`; }
    const s = supp(x.sid), go = s && !print ? ` class="click" data-a="psopen" data-id="${s.id}"` : "";
    out += `<tr${go}><td class="num pvph">${hhmm(x.t)}</td><td class="pvpn"><b>${esc(s ? s.name : "Proveedor borrado")}</b>${x.note ? `<small>${esc(x.note)}</small>` : ""}${print ? "" : `<small class="pvpmm">${esc(pvpMed(x.m))}${x.un ? " · " + esc(x.un) : ""}</small>`}</td><td class="pvpt">${x.type === "compra" ? "Boleta pagada" : "Pago"}</td><td class="pvpx"><span class="pvpm md-${esc(x.m || "x")}">${esc(pvpMed(x.m))}</span></td><td class="pvpu">${esc(x.un || "")}</td><td class="r num pvpa">${money(x.amt)}</td></tr>`;
  });
  return out;
}
function provPagos(v) {
  const D = pvpData(), r = ui.pvpR || "hoy";
  v.innerHTML = `<div class="ph"><h1>Proveedores</h1><div class="row"><button class="btn sec sm" data-a="pvpprint">${svg("print", "bi")}Imprimir</button><button class="btn sm" data-a="psnew">${svg("plus", "bi")}Nuevo proveedor</button></div></div>
    ${pvTabs()}
    <div class="pvfl pvpf" role="group" aria-label="¿Qué días?">${PVP_R.map(([k, t]) => `<button class="${r === k ? "on" : ""}" data-a="pvpr" data-r="${k}" aria-pressed="${r === k}">${t}</button>`).join("")}<label class="pvpdt ${r === "dia" ? "on" : ""}"><span>${r === "dia" && ui.pvpD ? dmy(ui.pvpD) : "Otro día…"}</span><input type="date" id="pvpd" value="${esc(ui.pvpD || "")}" max="${dkey()}" aria-label="Elegir otro día"></label></div>
    <div class="pvsum pvp5"><div class="card pvs pvptot"><small>Total pagado ${esc(D.lab)}</small><b class="num">${money(D.tot)}</b></div><div class="card pvs"><small>Efectivo de caja</small><b class="num">${money(D.ef)}</b></div><div class="card pvs"><small>Caja central</small><b class="num">${money(D.ce)}</b></div><div class="card pvs"><small>Yape / otros</small><b class="num">${money(D.ot)}</b></div><div class="card pvs"><small>Pagos</small><b class="num">${D.l.length}</b></div></div>
    ${D.l.length ? `<div class="card pvpcard"><div class="tablewrap"><table class="tbl pvptbl"><thead><tr><th>Hora</th><th>Proveedor</th><th class="pvpt">Tipo</th><th class="pvpx">Sale de</th><th class="pvpu">Cajero</th><th class="r">Monto</th></tr></thead><tbody>${pvpRows(D)}</tbody><tfoot><tr><td colspan="2">Total · ${pvpN(D.l.length)}</td><td class="pvpt"></td><td class="pvpx"></td><td class="pvpu"></td><td class="r num">${money(D.tot)}</td></tr></tfoot></table></div></div>`
      : `<div class="empty pvpempty"><h2>No hay pagos a proveedores ${esc(D.lab)}</h2><p>Cuando pagues a un proveedor (con «Llegó un proveedor», Pagar o Abonar) aparece aquí con la hora y de dónde salió la plata.</p></div>`}`;
  const dt = $("#pvpd");
  if (dt) {
    dt.onclick = () => { try { dt.showPicker(); } catch (e) {} };
    dt.onchange = () => { if (dt.value && dt.value <= dkey()) { ui.pvpD = dt.value; ui.pvpR = "dia"; } else { ui.pvpD = ""; ui.pvpR = "hoy"; } render(); };
  }
}
function pvpPrint() {
  const D = pvpData(), u = me();
  return `<h2>Pagos a proveedores · ${esc(DB.biz.name)}</h2><p>${D.f === D.to ? dmy(D.f) : `${dmy(D.f)} al ${dmy(D.to)}`} · impreso ${fmtDT(Date.now())}${u ? " por " + esc(u.name) : ""}</p>
    <table class="tbl"><tbody><tr><td>Total pagado</td><td class="r"><b>${money(D.tot)}</b></td></tr><tr><td>Efectivo de caja</td><td class="r">${money(D.ef)}</td></tr><tr><td>Caja central</td><td class="r">${money(D.ce)}</td></tr><tr><td>Yape / otros</td><td class="r">${money(D.ot)}</td></tr><tr><td>N.º de pagos</td><td class="r">${D.l.length}</td></tr></tbody></table>
    ${D.l.length ? `<h3>Detalle</h3><table class="tbl"><thead><tr><th>Hora</th><th>Proveedor</th><th>Tipo</th><th>Sale de</th><th>Cajero</th><th class="r">Monto</th></tr></thead><tbody>${pvpRows(D, true)}</tbody></table>` : `<p>No hay pagos a proveedores ${esc(D.lab)}.</p>`}`;
}
const dkeyOf = (t) => { const d = new Date(t), p = (n) => String(n).padStart(2, "0"); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`; };

// Día de un movimiento como lo dice la gente: «Hoy», «Ayer», «Hace 3 días · jueves 23 de octubre» (hasta 30 días) y luego «lunes 19 de octubre».
const PV_DOW = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];
function pvDia(k) {
  const t = dkey(), n = Math.round((pk(t) - pk(k)) / 864e5), d = pk(k), dia = `${PV_DOW[d.getDay()]} ${d.getDate()}`;
  if (n <= 0) return "Hoy";
  if (n === 1) return "Ayer";
  if (n < 31) return `Hace ${n} días · ${dia} de ${MONTHS[d.getMonth()]}`;
  return `${dia} de ${MONTHS[d.getMonth()]}${k.slice(0, 4) !== t.slice(0, 4) ? " de " + k.slice(0, 4) : ""}`;
}
// Detalle del proveedor «lista simple» (opción 2 de David, 26 oct 2026; antes «conversación»): arriba cuánto le debes
// con Pagar todo / Abonar / Me fiaron, y abajo los movimientos del más nuevo al más viejo con «Hoy / Ayer / Hace N días».
const PV_MAX = 60;
function provDetail(v, s) {
  const b = suppBal(s), rows = DB.sm.filter((x) => x.sid === s.id).sort((x, y) => y.t - x.t);
  const all = ui.pvAll === s.id || rows.length <= PV_MAX, shown = all ? rows : rows.slice(0, PV_MAX);
  const nuevo = ui.pvNew; ui.pvNew = null;
  const list = shown.map((x) => {
    const pg = x.type === "pago", cp = x.type === "compra", sub = [pvDia(x.date), hhmm(x.t), (pg || cp) && x.m ? "con " + (METHODS[x.m] || x.m) : ""].filter(Boolean).join(" · ");
    return `<div class="pvmv ${cp ? "cp" : pg ? "p" : "d"}${x.id === nuevo ? " nuevo" : ""}"><div class="pvmt"><b>${cp ? "Boleta pagada" : pg ? "Le pagaste" : "Te fió"}${x.note ? " · " + esc(x.note) : ""}</b><small>${sub}</small></div>
      <span class="pvma num">${cp ? "" : pg ? "− " : "+ "}${money(x.amt)}</span><button class="pvdel" data-a="psdel" data-id="${x.id}" aria-label="Borrar este movimiento" title="Borrar">✕</button></div>`;
  }).join("");
  v.innerHTML = `<button class="link pvback" data-a="psback">‹ Proveedores</button>
    <div class="pvhd"><span class="pvav big" style="background:${pvCol(s.name)}">${esc(pvIni(s.name))}</span>
      <div class="pvchn"><h1>${esc(s.name)}</h1><p>${[s.phone ? esc(s.phone) : "", s.note ? esc(s.note) : ""].filter(Boolean).join(" · ") || "Sin celular ni nota"}</p></div>
      <button class="btn sec sm pved" data-a="psedit" data-id="${s.id}" aria-label="Editar proveedor">${svg("edit", "bi")}<span>Editar</span></button></div>
    <div class="card pvtop"><div class="pvdebe ${b > 0 ? "owe" : b < 0 ? "fav" : "ok"}"><small>${b > 0 ? "Le debes" : b < 0 ? "A tu favor" : "No le debes"}</small><b class="num">${b === 0 ? "S/ 0.00 ✓" : money(Math.abs(b))}</b></div>
      <div class="pvtacts">${b > 0 ? `<button class="pvb pay" data-a="pspayall" data-id="${s.id}">${pvI("pay")}Pagar todo</button><button class="pvb abo" data-a="pspay" data-id="${s.id}">${pvI("abono")}Abonar</button>` : `<button class="pvb abo" data-a="pspay" data-id="${s.id}">${pvI("pay")}Pagar</button>`}<button class="pvb fio" data-a="llego" data-id="${s.id}">${pvI("box")}Me fiaron</button></div></div>
    <div class="card pvlist">${list || `<div class="pvvac"><b>Todavía no hay movimientos</b><span>Cuando ${esc(s.name)} te deje mercadería, toca «Me fiaron». Cuando le pagues, toca «Pagar todo» o «Abonar».</span></div>`}
      ${!all ? `<button class="pvmore" data-a="pvall" data-id="${s.id}">Ver ${rows.length - PV_MAX} movimientos anteriores</button>` : ""}</div>`;
}
// «Llegó un proveedor» (opción 1 de 5 elegida por David, 26 oct 2026: «lo único que veo difícil y demorado es proveedores»):
// en una sola ventana se elige al proveedor, se escribe lo que dejó y cuánto se le paga ahora (Nada / Todo / Solo lo de hoy / Otro)
// con qué medio; abajo se ve al toque en cuánto queda la deuda. Guarda la deuda y el pago juntos.
function llegoUI(id) {
  ui.ll = { id: id || "", pay: "hoy", m: "efectivo", dejo: "", otro: "", note: "" };
  llegoPaint();
}
function llegoRead() {
  const L = ui.ll; if (!L) return; const g = (k) => $("#" + k);
  if (g("lla")) L.dejo = g("lla").value; if (g("llo")) L.otro = g("llo").value; if (g("lln")) L.note = g("lln").value;
}
function llegoCalc() {
  const L = ui.ll, s = supp(L.id); if (!s) return null;
  const b = suppBal(s), dejo = Math.max(0, r2(num(L.dejo))), total = r2(b + dejo);
  const pago = L.pay === "todo" ? total : L.pay === "hoy" ? dejo : L.pay === "otro" ? Math.max(0, r2(num(L.otro))) : 0;
  return { s, b, dejo, total, pago, queda: Math.max(0, r2(total - pago)) };
}
function llegoPaint() {
  const L = ui.ll; if (!L) return;
  const s = supp(L.id);
  if (!s) {
    const list = DB.supp.slice().sort((a, b) => suppLast(b) - suppLast(a) || cmpEs(a.name, b.name));
    openModal(`<h2>Llegó un proveedor</h2><p class="muted" style="margin-bottom:10px">¿Quién llegó?</p>
      <label class="pvq llsrch">${pvI("srch")}<input type="search" id="llq" placeholder="Buscar proveedor…" autocomplete="off" aria-label="Buscar proveedor" autofocus></label>
      <div class="llpick" id="llpick">${list.map((x) => { const b = suppBal(x); return `<button class="llp" data-a="llpick" data-id="${x.id}" data-n="${esc(norm(x.name))}"><span class="pvav" style="background:${pvCol(x.name)}">${esc(pvIni(x.name))}</span><b>${esc(x.name)}</b><small class="num ${b > 0 ? "debe" : ""}">${b > 0 ? "debes " + money(b) : "sin deuda"}</small></button>`; }).join("") || `<p class="muted">Aún no tienes proveedores.</p>`}</div>
      <div class="btns h"><button class="btn sec" data-a="close">Cancelar</button><button class="btn sec" data-a="psnew">${svg("plus", "bi")}Nuevo proveedor</button></div>`);
    const q = $("#llq");
    if (q) {
      q.oninput = () => { const v = norm(q.value); $$("#llpick .llp").forEach((b) => { b.hidden = !!v && !nameHit(b.dataset.n, v); }); };
      q.onkeydown = (e) => { if (e.key === "Enter") { e.preventDefault(); e.stopPropagation(); const b = $$("#llpick .llp").find((x) => !x.hidden); if (b) b.click(); } };
    }
    return;
  }
  const b = suppBal(s), cash = can("caja");
  // «ordenado y más chico» (David, 26 oct 2026): cabecera de una línea, cada pregunta en su fila con la etiqueta a la izquierda,
  // cuánto pagas y con qué en botones del mismo ancho, y abajo la cuenta (debías + boleta − pagas = quedas debiendo).
  const chip = (k, t, sub) => `<button class="llc${L.pay === k ? " on" : ""}" data-a="llpay" data-k="${k}" aria-pressed="${L.pay === k}"><span>${t}</span><small class="num"${sub[0] === "#" ? ` id="${sub.slice(1)}"` : ""}>${sub[0] === "#" ? "" : sub}</small></button>`;
  const row = (lab, body, cls = "") => `<div class="llrow${cls}"><span class="lllab">${lab}</span><div class="llval">${body}</div></div>`;
  openModal(`<div class="llhd"><span class="pvav" style="background:${pvCol(s.name)}">${esc(pvIni(s.name))}</span><div><h2>Llegó ${esc(s.name)}</h2><small>${b > 0 ? `Ya le debías <b class="num">${money(b)}</b>` : "No le debías nada"}</small></div><button class="link" data-a="llcambiar">Cambiar</button></div>
    ${row(`Boleta<small>vacía si solo cobra</small>`, `<label class="llbox"><i>S/</i><input id="lla" class="num" inputmode="decimal" placeholder="0.00" autocomplete="off" value="${esc(L.dejo)}" aria-label="De cuánto es la boleta"></label>`)}
    ${row("Le pagas", `<div class="llseg${b > 0 ? " c4" : ""}">${chip("hoy", "La boleta", "#llh")}${b > 0 ? chip("todo", "Todo", "#llt") : ""}${chip("otro", "Abono", "una parte")}${chip("nada", "Nada", "me fió")}</div>
      ${L.pay === "otro" ? `<label class="llbox sm"><i>S/</i><input id="llo" class="num" inputmode="decimal" placeholder="¿Cuánto abonas?" autocomplete="off" value="${esc(L.otro)}" aria-label="Cuánto abonas"></label>` : ""}`)}
    ${L.pay !== "nada" ? row(`Con${L.m === "efectivo" ? `<small class="${cash ? "" : "bad"}">${cash ? "sale de la caja" : "no puedes sacar de la caja"}</small>` : L.m === "central" ? `<small>no sale de esta caja</small>` : ""}`, `<div class="llseg c5 llm">${["efectivo", "yape", "plin", "bcp", "central"].map((m) => `<button class="llc${L.m === m ? " on" : ""}" data-a="llmet" data-m="${m}" aria-pressed="${L.m === m}"><i class="pmi m-${m}" aria-hidden="true"></i><span>${METHODS[m]}</span></button>`).join("")}</div>`) : ""}
    ${row("Nota", `<input class="inp" id="lln" maxlength="50" placeholder="Opcional: factura 123, gaseosas…" value="${esc(L.note)}" aria-label="Nota">`)}
    <div class="llres" id="llres" aria-live="polite"></div>
    <div class="btns h"><button class="btn sec" data-a="close">Cancelar</button><button class="btn" id="llok" data-a="llok" data-enter>Guardar</button></div>`, "llsheet");
  ["lla", "llo", "lln"].forEach((k) => { const i = $("#" + k); if (i) i.oninput = () => { llegoRead(); llegoUpd(); }; });
  llegoUpd();
  setTimeout(() => { const i = $(L.pay === "otro" && !L.otro ? "#llo" : "#lla"); if (i && !L.dejo) { i.focus(); i.select(); } }, 30);
}
function llegoUpd() {
  const c = llegoCalc(); if (!c) return;
  const t = $("#llt"), h = $("#llh"), r = $("#llres"), ok = $("#llok");
  if (t) t.textContent = money(Math.max(0, c.total)); if (h) h.textContent = money(c.dejo);
  if (r) {
    r.className = "llres " + (c.queda > 0 ? "debe" : "ok");
    const ln = (t, v) => `<p><span>${t}</span><span class="num">${v}</span></p>`;
    const parts = (c.b > 0 ? ln("Ya le debías", money(c.b)) : "") + (c.dejo > 0 ? ln("+ Boleta de hoy", money(c.dejo)) : "") + (c.pago > 0 ? ln("− Le pagas", money(c.pago)) : "");
    r.innerHTML = (parts ? `<div class="llcta">${parts}</div>` : "") + `<p class="lltot"><span>${c.queda > 0 ? "Le quedarás debiendo" : "No le debes nada"}</span><b class="num">${c.queda > 0 ? money(c.queda) : "✓"}</b></p>`;
  }
  if (ok) ok.disabled = !(c.dejo > 0 || c.pago > 0);
}
act({
  llego: (el) => llegoUI(el.dataset.id),
  llpick: (el) => { if (!ui.ll) return; ui.ll.id = el.dataset.id; llegoPaint(); },
  llcambiar: () => { if (!ui.ll) return; llegoRead(); ui.ll.id = ""; llegoPaint(); },
  llpay: (el) => { if (!ui.ll) return; llegoRead(); ui.ll.pay = el.dataset.k; llegoPaint(); if (el.dataset.k === "otro") setTimeout(() => { const i = $("#llo"); if (i) i.focus(); }, 40); },
  llmet: (el) => { if (!ui.ll) return; llegoRead(); ui.ll.m = el.dataset.m; llegoPaint(); },
  llok: () => {
    llegoRead(); const L = ui.ll, c = L && llegoCalc(); if (!c) return;
    if (!(c.dejo > 0 || c.pago > 0)) return toast("Escribe lo que te dejó o cuánto le pagas");
    if (c.pago > 0 && REM) return toast("Los pagos a proveedores se anotan en la caja de la tienda", true);
    if (c.pago > 0 && L.m === "efectivo" && !can("caja")) return toast("Tu usuario no puede sacar dinero de la caja");
    const s = c.s, u = me(), note = (L.note || "").trim(), t = Date.now();
    let nuevo = null;
    // Lo de la boleta que se paga ahora es una compra al contado («Boleta pagada»), no un fiado + un pago.
    // Solo lo que queda sin pagar de la boleta es deuda, y lo que se paga de más va a la deuda de antes.
    const contado = Math.min(c.dejo, c.pago), resto = r2(c.dejo - contado), abono = r2(c.pago - contado);
    const mk = (type, amt, dt, pay) => {
      const e = { id: uid(), sid: s.id, t: t + dt, date: dkey(), type, amt, note, m: pay ? L.m : "", u: u ? u.id : "", un: u ? u.name : "" };
      if (pay && L.m !== "central") e.mv = addMove("proveedor", amt, `${s.name}${note ? " · " + note : ""}`, { m: L.m, sup: s.id }).id;
      DB.sm.push(e); nuevo = e.id;
    };
    if (resto > 0) mk("deuda", resto, 0, false);
    if (contado > 0) mk("compra", contado, 1, true);
    if (abono > 0) mk("pago", abono, 2, true);
    log("Llegó un proveedor", `${s.name}: dejó ${money(c.dejo)}${c.pago > 0 ? `, le pagaste ${money(c.pago)} (${METHODS[L.m]})` : ""}`); save();
    if (ui.ps === s.id) ui.pvNew = nuevo;
    ui.ll = null; closeModal();
    toast(c.queda > 0 ? `Anotado: le debes ${money(c.queda)} a ${s.name}` : c.pago > 0 ? `Anotado: le pagaste ${money(c.pago)} a ${s.name} ✓` : `Anotado ✓`);
    render();
  }
});
function suppForm(id) {
  const s = id ? supp(id) : { name: "", phone: "", note: "" };
  openModal(`<h2>${id ? "Editar proveedor" : "Nuevo proveedor"}</h2>
    <label class="fld"><span>Nombre</span><input class="inp" id="pf-name" value="${esc(s.name)}" maxlength="50" placeholder="Ej: Distribuidora Lima" autofocus></label>
    <label class="fld"><span>Teléfono (opcional)</span><input class="inp" id="pf-phone" value="${esc(s.phone || "")}" inputmode="tel" maxlength="20"></label>
    <label class="fld"><span>Nota (opcional)</span><input class="inp" id="pf-note" value="${esc(s.note || "")}" maxlength="80" placeholder="Ej: viene los martes"></label>
    <div class="btns h"><button class="btn sec" data-a="close">Cancelar</button><button class="btn" data-enter data-a="pssave" data-id="${id || ""}">Guardar</button></div>
    ${id ? `<button class="link" data-a="psrm" data-id="${id}" style="width:100%;color:var(--red)">Eliminar proveedor</button>` : ""}`);
}
function suppMoney(kind, id, modo, monto) {
  const s = supp(id); if (!s) return; const b = suppBal(s), todo = modo === "todo" && b > 0, pre = monto > 0 ? r2(monto).toFixed(2) : ""; // monto: viene de «200*Dario» en Vender
  ui.sp = { id, kind, m: "efectivo", b };
  const pago = kind === "pago", tit = pago ? (todo ? "Pagar todo" : b > 0 ? "Abonar" : "Pagar") : "Anotar lo que me fiaron", sub = [s.phone, s.note].filter(Boolean).map(esc).join(" · ");
  // Lo marcado con .spx solo se ve en el diseño «Salida de caja» (Oracle Xstore, tema claro y ≥960 px); lo de .spo, en los demás
  const SPM_SUB = { efectivo: "Sale del cajón: baja el «debe haber»", central: "Plata de la mañana, caja fuerte o tu bolsillo. No toca esta caja" };
  openModal(`<div class="sphd spx"><b>${pago ? "Pago a proveedor" : "Deuda con proveedor"}</b><span>${tit}</span><button class="sphx" data-a="close">Cerrar <kbd>Esc</kbd></button></div>
    <h2 class="spo">${tit}</h2><p class="muted spo" style="margin-bottom:12px">${esc(s.name)}${b > 0 ? ` · le debes <b>${money(b)}</b>` : ""}</p>
    <div class="spwho spx"><i style="background:${pvCol(s.name)}">${esc(pvIni(s.name))}</i><div><b>${esc(s.name)}</b>${sub ? `<small>${sub}</small>` : ""}</div>${b > 0 ? `<p><small>Le debes</small><b>${money(b)}</b></p>` : ""}</div>
    <div class="spbd"><div class="spaw"><label class="fld"><span>Monto<i class="spo"> (S/)</i><i class="spx"> ${pago ? "a pagar" : "que te fió"}</i></span><input class="inp num big" id="spa" inputmode="decimal" placeholder="0.00" autocomplete="off" autofocus${todo ? ` value="${b.toFixed(2)}"` : pre ? ` value="${pre}"` : ""}></label><i class="spcur spx" aria-hidden="true">S/</i>
    ${pago && b > 0 && !todo ? `<button class="link xs" data-a="spall" data-v="${b.toFixed(2)}" style="margin:-6px 0 10px">Pagar todo<i class="spo">:</i> <b>${money(b)}</b></button>` : ""}</div>
    <p class="sprest spx" id="sprest" aria-live="polite"></p>
    ${pago ? `<div class="splbl spx">¿De dónde sale la plata?</div><div class="methods spm" id="spm">${["efectivo", "central", "yape", "plin", "transferencia"].map((m) => `<button class="mth ${m === "efectivo" ? "on" : ""}" data-a="spm" data-m="${m}"><i class="pmi m-${m} spx" aria-hidden="true"></i><span>${METHODS[m]}${m === "efectivo" ? `<i class="spx"> de esta caja</i>` : ""}${SPM_SUB[m] ? `<small class="spx">${SPM_SUB[m]}</small>` : ""}</span></button>`).join("")}</div><p class="muted sm spo" style="margin:-4px 0 10px">Si es efectivo, sale de la caja. Con «Caja central» no toca esta caja.</p>` : ""}
    <label class="fld"><span>Nota (opcional)</span><input class="inp" id="spn" maxlength="50" placeholder="${pago ? "Ej: factura 123" : "Ej: gaseosas y arroz"}"></label></div>
    <div class="btns h"><button class="btn sec" data-a="close">Cancelar<kbd class="spx">Esc</kbd></button><button class="btn" data-enter data-a="spok">${pago ? "Registrar pago" : "Anotar deuda"}<span class="spx" id="spamt"></span><kbd class="spx">Enter</kbd></button></div>`, "spay");
  const i = $("#spa"); if (i) i.oninput = spUpd; spUpd();
  if (todo || pre) setTimeout(() => { const i = $("#spa"); if (i) i.select(); }, 0);
}
// «Le quedarás debiendo» y el monto en el botón, al toque (solo se ven en el diseño «Salida de caja»)
function spUpd() {
  const p = ui.sp, i = $("#spa"), r = $("#sprest"), a = $("#spamt"); if (!p || !i) return;
  const amt = r2(num(i.value)) || 0, b = p.b || 0;
  if (a) a.textContent = amt > 0 ? " " + money(amt) : "";
  if (!r) return;
  if (p.kind !== "pago") r.innerHTML = amt > 0 ? `Le deberás <b>${money(r2(b + amt))}</b>` : "";
  else if (b > 0 && amt > 0) r.innerHTML = amt >= b - 0.005 ? `<b class="ok">No le debes nada ✓</b>` : `Le quedarás debiendo <b>${money(r2(b - amt))}</b>`;
  else r.innerHTML = "";
}
act({
  psback: () => { ui.ps = null; render(); },
  pvtab: (el) => { ui.pvTab = el.dataset.t || ""; if (el.dataset.r) { ui.pvpR = el.dataset.r; ui.pvpD = ""; } render(); mkTop(); },
  pvpr: (el) => { ui.pvpR = el.dataset.r; ui.pvpD = ""; render(); },
  pvpprint: () => printHtml(pvpPrint(), "rep"),
  psopen: (el) => { ui.ps = el.dataset.id; render(); mkTop(); },
  pvall: (el) => { ui.pvAll = el.dataset.id; render(); },
  psnew: () => suppForm(""),
  psedit: (el) => suppForm(el.dataset.id),
  pssave: (el) => {
    const g = (k) => ($("#pf-" + k) || { value: "" }).value.trim(), name = g("name"), id = el.dataset.id;
    if (!name) return toast("Escribe el nombre");
    if (DB.supp.some((x) => x.id !== id && x.name.toLowerCase() === name.toLowerCase())) return toast("Ya tienes un proveedor con ese nombre");
    let s = id ? supp(id) : null;
    if (s) Object.assign(s, { name, phone: g("phone"), note: g("note") }); else { s = { id: uid(), name, phone: g("phone"), note: g("note"), t: Date.now() }; DB.supp.push(s); log("Proveedor creado", name); }
    save(); toast("Proveedor guardado");
    if (ui.ll && !id) { ui.ll.id = s.id; render(); return llegoPaint(); } // vino de «Llegó un proveedor»: sigue ahí con el nuevo
    closeModal(); ui.ps = s.id; render();
  },
  psrm: (el) => { const s = supp(el.dataset.id); if (!s) return; const n = DB.sm.filter((x) => x.sid === s.id).length;
    confirmBox(`¿Eliminar a ${s.name}?`, "Eliminar", () => { DB.supp = DB.supp.filter((x) => x !== s); DB.sm = DB.sm.filter((x) => x.sid !== s.id); log("Proveedor eliminado", s.name); save(); ui.ps = null; toast("Proveedor eliminado"); render(); }, true, n ? `Se borran también sus ${n} movimientos. Los pagos en efectivo ya salieron de la caja y no se devuelven.` : ""); },
  pspay: (el) => suppMoney("pago", el.dataset.id),
  pspayall: (el) => suppMoney("pago", el.dataset.id, "todo"),
  pvf: (el) => { ui.pf = el.dataset.f; $$(".pvfl button").forEach((b) => { const on = b === el; b.classList.toggle("on", on); b.setAttribute("aria-pressed", on); }); pvFilter(); },
  psdebt: (el) => suppMoney("deuda", el.dataset.id),
  spm: (el) => { ui.sp.m = el.dataset.m; $$("#spm .mth").forEach((b) => b.classList.toggle("on", b.dataset.m === ui.sp.m)); },
  spall: (el) => { const i = $("#spa"); if (i) { i.value = el.dataset.v; i.focus(); spUpd(); } },
  spok: () => {
    const p = ui.sp; if (!p) return; const s = supp(p.id); if (!s) return;
    const amt = r2(num($("#spa").value)); if (!(amt > 0)) return toast("Escribe un monto mayor a 0");
    const note = ($("#spn").value || "").trim(), u = me();
    const e = { id: uid(), sid: s.id, t: Date.now(), date: dkey(), type: p.kind, amt, note, m: p.kind === "pago" ? p.m : "", u: u ? u.id : "", un: u ? u.name : "" };
    if (p.kind === "pago") {
      if (p.m === "efectivo" && !can("caja")) return toast("Tu usuario no puede sacar dinero de la caja");
      if (p.m !== "central") { const mv = addMove("proveedor", amt, `${s.name}${note ? " · " + note : ""}`, { m: p.m, sup: s.id }); e.mv = mv.id; }
    }
    DB.sm.push(e); log(p.kind === "pago" ? "Pago a proveedor" : "Deuda con proveedor", `${s.name} ${money(amt)}`); save();
    if (ui.ps === s.id) ui.pvNew = e.id;
    ui.sp = null; closeModal(); toast(p.kind === "pago" ? `Pago registrado: ${money(amt)}` : `Anotado: le debes ${money(suppBal(s))}`); render();
  },
  psdel: (el) => { const x = DB.sm.find((y) => y.id === el.dataset.id); if (!x) return; const s = supp(x.sid);
    need("cierre", () => confirmBox("¿Borrar este movimiento?", "Borrar", () => {
      DB.sm = DB.sm.filter((y) => y !== x);
      if (x.mv) { const m = DB.moves.find((y) => y.id === x.mv); if (m) { DB.moves = DB.moves.filter((y) => y !== m); save(m.date); } }
      log("Movimiento de proveedor borrado", `${s ? s.name : ""} ${money(x.amt)}`); save(); render();
    }, true, x.mv ? "Si fue en efectivo, el dinero vuelve a la caja." : ""));
  }
});
