/* ===================== 60 · CAJA: turnos por cajero, movimientos, arqueo, cierre del día y períodos ===================== */
const MOVE = { ingreso: ["Otro ingreso", 1], abono: ["Cobro de deuda", 1], proveedor: ["Pago a proveedor", -1], personal: ["Pago al personal", -1], gasto: ["Gasto", -1], retiro: ["Retiro de efectivo", -1], devolucion: ["Devolución", -1], anulacion: ["Venta anulada (reembolso)", -1], yape: ["Yape anotado", 0] };
function addMove(type, amount, note, extra = {}) {
  const sh = curShift(), u = me();
  const m = Object.assign({ id: uid(), date: dkey(), t: Date.now(), type, amount: r2(amount), note: note || "", u: u ? u.name : "", uid: u ? u.id : "", shift: sh ? sh.id : "", m: "efectivo" }, extra);
  DB.moves.push(m); save(); return m;
}
// Efecto de un movimiento en el efectivo del cajón.
const cashEffect = (m) => { const d = (MOVE[m.type] || ["", 0])[1]; return d && (m.m || "efectivo") === "efectivo" ? d * m.amount : 0; };
const curShift = () => DB.shifts.find((s) => s.u === ui.user && !s.t1) || null;
const openShifts = () => DB.shifts.filter((s) => !s.t1);
// Ventas que cuentan en un turno: las anuladas en ese mismo turno no cuentan; si se anularon después, el reembolso sale en el turno donde se anuló.
const shiftSales = (sh) => DB.sales.filter((s) => s.shift === sh.id && (!s.void || (s.void.shift && s.void.shift !== sh.id)));
function sumPays(sales) { const by = {}; sales.forEach((s) => paysOf(s).forEach((p) => { by[p.m] = r2((by[p.m] || 0) + p.amt); })); return by; }
function shiftSummary(sh, sales = shiftSales(sh)) {
  const by = sumPays(sales), moves = DB.moves.filter((m) => m.shift === sh.id);
  const mv = (t, cashOnly) => r2(moves.filter((m) => m.type === t && (!cashOnly || (m.m || "efectivo") === "efectivo")).reduce((a, m) => a + m.amount, 0));
  const cashMoves = r2(moves.reduce((a, m) => a + cashEffect(m), 0));
  const expected = r2((sh.open || 0) + (by.efectivo || 0) + cashMoves);
  return { n: sales.length, total: r2(sales.reduce((a, s) => a + s.total, 0)), by, abonos: mv("abono"), abonosCash: mv("abono", true), ingresos: mv("ingreso"), gastos: mv("gasto"), prov: mv("proveedor"), pers: mv("personal"), retiros: mv("retiro"), devol: mv("devolucion"), anul: mv("anulacion"), yapes: mv("yape"), expected, voids: DB.sales.filter((s) => s.void && s.void.shift === sh.id).length };
}
// `upto` (opcional): solo lo hecho hasta esa hora (ms). Sirve para volver a calcular un Z ya hecho sin meter la caja que
// se abrió después (11 dic 2026: en la NCR abrieron la caja de hoy 13 s después del Z del 9 y salía en ese Z).
const zEn = (upto) => (x) => !upto || (+x.t || +x.t0 || 0) <= upto;
function dayTotals(k, upto) {
  const en = zEn(upto), delDia = ventasDe(k), sales = delDia.filter((s) => !s.void && en(s)), by = sumPays(sales), moves = DB.moves.filter((m) => m.date === k && en(m));
  const mv = (t) => r2(moves.filter((m) => m.type === t).reduce((a, m) => a + m.amount, 0));
  const ret = r2(sales.reduce((a, s) => a + (s.returns || []).reduce((b, r) => b + r.amount, 0), 0));
  const total = r2(sales.reduce((a, s) => a + s.total, 0));
  return { n: sales.length, total, by, efectivo: by.efectivo || 0, yape: by.yape || 0, plin: by.plin || 0, tarjeta: by.tarjeta || 0, yapeMan: mv("yape"), yapeAll: r2((by.yape || 0) + mv("yape")), abonos: mv("abono"), gastos: mv("gasto"), prov: mv("proveedor"), pers: mv("personal"), retiros: mv("retiro"), ingresos: mv("ingreso"), devol: mv("devolucion"), ret, sales: r2(total + mv("yape")), voids: delDia.filter((s) => s.void && en(s)).length };
}
function expectedCash(k, upto) { return r2(DB.shifts.filter((s) => s.d0 === k && zEn(upto)(s)).reduce((a, s) => a + (s.t1 ? s.expected : shiftSummary(s).expected), 0)); }
const countTotal = (q) => r2(DENOMS.reduce((a, d) => a + d * (q[d] || 0), 0));

/* ---------- cajas cerradas sin contar ---------- */
// David, 28 dic 2026: la caja de la NCR se quedó abierta desde el 25 y juntó las ventas de cuatro días («cierra la caja de esos días y
// de ayer también, haz como un pendiente a esas cajas»). `pend` = 1: se cerró sabiendo cuánto debía haber, pero nadie contó la plata.
// `counted` y `diff` quedan en 0 solo para que ninguna cuenta falle: no valen hasta que alguien toque «Contar» (`shcount`), que quita `pend`.
const cajaContada = (s) => !!s.t1 && !s.pend;
const cajasPend = () => DB.shifts.filter((s) => s.t1 && s.pend).sort((a, b) => a.t0 - b.t0);
// Vuelve a calcular una caja cerrada con las ventas y movimientos que tiene ahora.
function cajaRecalc(sh) { const S = shiftSummary(sh); sh.expected = S.expected; sh.diff = sh.pend ? 0 : r2((+sh.counted || 0) - S.expected); sh.sum = S; }
// El día de la caja: lo de 12 a 5 a. m. es de la noche anterior (igual que `hjDia` en 61-hoja).
const cajaDia = (t, k) => { const d = new Date(t); return d.getHours() < 5 && k === dkey(d) ? addD(k, -1) : k; };
// Separa por día una caja que se quedó abierta (o que se cerró varios días después). Cada venta y movimiento pasa a la caja de su día;
// los días pasados quedan cerrados «sin contar» y con su Z, y lo de hoy sigue en una caja abierta. Si ya la habían cerrado, lo contado
// queda en el último día, que es cuando se contó. La suma de lo que debía haber no cambia. Las claves salen de la caja y el día: así el
// equipo que la mira a distancia arma las mismas. Devuelve {dias, fechas} (días que quedaron sin contar y fechas por guardar) o null.
function cajaPorDias(sh, por) {
  if (!sh || sh.pend || hjArchivado(sh.d0)) return null;
  const ya = Date.now(), ult = sh.t1 ? cajaDia(sh.t1, dkey(new Date(sh.t1))) : cajaDia(ya, dkey()); if (sh.d0 >= ult) return null;
  const D = new Map(), en = (t, k) => { let d = cajaDia(t, k); if (d < sh.d0) d = sh.d0; if (d > ult) d = ult; const o = D.get(d); if (!o) D.set(d, { a: t, z: t }); else { o.a = Math.min(o.a, t); o.z = Math.max(o.z, t); } return d; };
  const id = (k) => (k === sh.d0 ? sh.id : `${sh.id}-${k.slice(5).replace("-", "")}`), fin = sh.t1 ? { t1: sh.t1, d1: sh.d1, q: sh.q, counted: sh.counted, note: sh.note, by: sh.by } : null, fechas = new Set();
  D.set(sh.d0, { a: sh.t0, z: sh.t0 }); if (fin) D.set(ult, { a: fin.t1, z: fin.t1 });
  const ventas = DB.sales.filter((s) => s.shift === sh.id).map((s) => [s, en(s.t, s.date)]), movs = DB.moves.filter((m) => m.shift === sh.id).map((m) => [m, en(m.t, m.date)]);
  // Anuladas: si la venta era de esta misma caja, la anulación va con ella (no hubo movimiento de reembolso); si no, al día en que se anuló.
  const anul = DB.sales.filter((s) => s.void && s.void.shift === sh.id).map((s) => [s, s.shift === sh.id ? "" : en(s.void.t, dkey(new Date(s.void.t)))]);
  const ks = [...D.keys()].sort(), cajas = new Map(ks.map((k) => [k, k === sh.d0 ? sh : { id: id(k), u: sh.u, un: sh.un, t0: D.get(k).a, d0: k, open: 0, t1: 0, auto: true }]));
  ventas.forEach(([s, k]) => { if (k !== sh.d0) { s.shift = id(k); fechas.add(s.date); } });
  movs.forEach(([m, k]) => { if (k !== sh.d0) { m.shift = id(k); fechas.add(m.date); } });
  anul.forEach(([s, k]) => { const n = k ? id(k) : s.shift; if (s.void.shift !== n) { s.void.shift = n; fechas.add(s.date); } });
  ks.forEach((k) => {
    const c = cajas.get(k); if (c !== sh) DB.shifts.push(c);
    if (k === ult) { if (fin) Object.assign(c, fin); } else Object.assign(c, { t1: D.get(k).z, d1: k, q: {}, counted: 0, note: "", by: por, pend: 1 });
  });
  ks.forEach((k) => { const c = cajas.get(k); if (c.t1) cajaRecalc(c); });
  const dias = ks.filter((k) => k !== ult);
  ks.forEach((k) => {
    const z = DB.closes.find((x) => x.date === k); fechas.add(k);
    if (z) z.sum = zSummary(k, z.t);
    else if (k !== ult && !DB.shifts.some((s) => s.d0 === k && !s.t1)) DB.closes.push({ id: `${id(k)}-z`, z: ++DB.zseq, date: k, t: ya, un: por, sum: zSummary(k) });
  });
  return { dias, fechas: [...fechas] };
}

/* ---------- abrir y cerrar caja ---------- */
function openShift(after) {
  const ult = DB.shifts.filter((s) => s.t1).sort((a, b) => b.t1 - a.t1)[0], last = ult && !ult.pend ? ult : null;
  openModal(`<div class="qhead"><img class="qimg" src="${IB("dinero")}" alt=""><div><h2>Abrir caja</h2><p class="muted">${esc(me().name)} · ${fmtDT(Date.now())}</p></div></div>
    <label class="fld"><span>¿Con cuánto efectivo empiezas? (sencillo en el cajón)</span><input class="inp num big" id="shopen" inputmode="decimal" placeholder="0.00" autofocus${last && last.d1 === dkey() ? ` value="${last.counted.toFixed(2)}"` : ""}></label>
    ${last ? `<p class="muted" style="margin:-4px 0 12px">${last.d1 === dkey() ? `El turno anterior (${esc(last.un)}) dejó ${money(last.counted)} en el cajón.` : `El último cierre (${esc(last.un)}) contó ${money(last.counted)}.`}</p>` : ult ? `<p class="muted" style="margin:-4px 0 12px">La última caja se cerró sin contar: cuenta el sencillo que hay ahora.</p>` : ""}
    <div class="btns h"><button class="btn sec" data-a="close">Ahora no</button><button class="btn" data-enter id="shok">Abrir caja</button></div>`);
  $("#shok").onclick = (e) => {
    e.stopPropagation();
    const u = me(), sh = { id: uid(), u: u.id, un: u.name, t0: Date.now(), d0: dkey(), open: Math.max(0, r2(num($("#shopen").value))), t1: 0 };
    DB.shifts.push(sh); log("Apertura de caja", `${u.name}: ${money(sh.open)}`); save(); closeModal(); toast("Caja abierta"); paintNav();
    if (after) after(); else render();
  };
}
// Sin rodeos: la caja se abre sola en el primer cobro; el sencillo inicial se anota cuando quieras desde Caja.
function autoShift() {
  const u = me(); if (!u || curShift()) return;
  const sh = { id: uid(), u: u.id, un: u.name, t0: Date.now(), d0: dkey(), open: 0, t1: 0, auto: true };
  DB.shifts.push(sh); log("Apertura de caja", `${u.name}: automática al primer cobro`); save(); paintNav();
  toast("Abrimos tu caja. Anota tu sencillo en Caja");
}
// Cambiar turno (pedido de David, 26 oct 2026): se cuenta la caja y, al cerrar, el que sigue abre con lo contado ya puesto.
// No imprime solo: «Imprimir» queda como botón.
const arqRes = (sh) => (sh.diff === 0 ? "La caja cuadra ✓" : sh.diff < 0 ? `Faltó ${money(-sh.diff)}` : `Sobró ${money(sh.diff)}`);
function turnoSigue(sh) {
  openModal(`<div class="arqfin"><span class="arqico ${sh.diff === 0 ? "ok" : sh.diff < 0 ? "short" : "over"}">${sh.diff === 0 ? "✓" : "!"}</span><h2>Turno cerrado</h2>
    <p>${esc(sh.un)} dejó <b class="num">${money(sh.counted)}</b> en el cajón · ${arqRes(sh)}</p><p class="muted">¿Quién recibe la caja?</p></div>
    <div class="btns h">${needLogin() ? `<button class="btn sec" data-a="shopen">Sigo yo</button><button class="btn" data-a="turnolock" data-enter>Entra otro cajero</button>` : `<button class="btn sec" data-a="close">Ahora no</button><button class="btn" data-a="shopen" data-enter>Abrir el siguiente turno</button>`}</div>
    <button class="link arqprn" data-a="liqprint" data-id="${sh.id}">${svg("print", "bi")}Imprimir el cierre del turno</button>`);
}
// Al terminar: lo que pasó y botones para imprimir si quiere.
function cajaListo(sh, z) {
  openModal(`<div class="arqfin"><span class="arqico ${!sh || sh.diff === 0 ? "ok" : sh.diff < 0 ? "short" : "over"}">${!sh || sh.diff === 0 ? "✓" : "!"}</span><h2>${z ? "Día cerrado" : "Caja cerrada"}</h2>
    ${sh ? `<p>Contaste <b class="num">${money(sh.counted)}</b> · ${arqRes(sh)}</p>` : ""}${z ? `<p class="muted">Cierre del día (Z) N° ${pad(z.z, 4)} guardado.</p>` : ""}</div>
    <div class="btns h">${sh ? `<button class="btn sec" data-a="liqprint" data-id="${sh.id}">${svg("print", "bi")}Imprimir caja</button>` : ""}${z ? `<button class="btn sec" data-a="zprint" data-id="${z.id}">${svg("print", "bi")}Imprimir Z</button>` : ""}<button class="btn" data-a="close" data-enter>Listo</button></div>`);
}
// Cerrar caja del día: cuenta tu caja si está abierta y luego hace el cierre del día (Z).
function cerrarDia() {
  if (REM) return remCierreUI(); // a distancia: todas las cajas abiertas en una sola ventana
  const k = dkey(); ui.date = k;
  const mine = curShift(), z = DB.closes.some((x) => x.date === k);
  if (z) { if (mine) { ui.cnt = null; ui.turno = ui.dia = false; return closeShiftUI(mine.id); } return toast("Hoy ya tiene cierre del día"); }
  const abiertas = DB.shifts.filter((s) => !s.t1 && s.u !== ui.user);
  if (abiertas.length && ui.lastSh) { cajaListo(ui.lastSh); ui.lastSh = null; }
  if (abiertas.length) return toast(`Primero cierren ${abiertas.length === 1 ? "la caja de" : "las cajas de"} ${abiertas.map((s) => s.un).join(", ")}. Tócala en «Cajas del día».`, true);
  if (mine) { ui.cnt = null; ui.turno = false; ui.dia = true; return closeShiftUI(mine.id); }
  need("cierre", () => A.zclose(), "Cierre del día");
}
// Contar la caja: la ventana de siempre (resumen a la izquierda, billetes y monedas a la derecha) pero más compacta
// (pedido de David, 26 oct 2026) y con «Contaste S/ X» + «Ver lo que contaste». Todo se pone al día sin redibujar la ventana.
const denLbl = (d) => (d < 1 ? `S/ ${d.toFixed(2)}` : `S/ ${d}`);
function closeShiftUI(id) {
  const sh = DB.shifts.find((s) => s.id === id); if (!sh) return; if (sh.pend) { if (hjArchivado(sh.d0)) return toast("Las ventas de ese mes ya se archivaron: no se puede contar esa caja", true); ui.turno = ui.dia = false; }
  ui.cnt = ui.cnt && ui.cnt.id === id ? ui.cnt : { id, q: {}, direct: "" };
  const S = shiftSummary(sh), q = ui.cnt.q, conDen = Object.values(q).some((n) => n > 0);
  const val = ui.cnt.direct !== "" ? ui.cnt.direct : conDen ? countTotal(q).toFixed(2) : "";
  const tit = sh.pend ? `Contar la caja del ${cajaFecha(sh.d0)}` : ui.turno ? "Cambiar turno" : ui.dia ? "Cerrar caja del día" : `Cerrar la caja de ${esc(sh.un)}`;
  const ok = sh.pend ? "Guardar lo contado" : ui.turno ? "Cerrar y pasar la caja" : ui.dia ? "Cerrar caja del día" : "Cerrar caja";
  const ln = (t, a, cls) => `<div class="kv${cls ? " " + cls : ""}"><span>${t}</span><b class="num">${money(a)}</b></div>`;
  const dig = (S.by.yape || 0) + (S.by.plin || 0) + (S.by.bcp || 0) + (S.by.culqi || 0) + (S.by.tarjeta || 0) + (S.by.transferencia || 0);
  openModal(`<div class="arqv"><h2>${tit}</h2><p class="muted">${esc(sh.un)} · abierta ${fmtDT(sh.t0)} · ${S.n === 1 ? "1 venta" : S.n + " ventas"}</p>
    <div class="cols2"><div>
      ${cuentaCaja(sh).map(([t, a, sg, k], i) => ln(i ? `${sg < 0 ? "−" : "+"} ${t}` : "Caja inicial", a)).join("")}
      ${ln("Debe haber", S.expected, "strong")}${ln("Yape / Plin / BCP / tarjeta", dig)}${S.by.credito ? ln("Ventas al crédito", S.by.credito) : ""}
      <div class="arqsum"><span>Contaste</span><b class="num" id="arqtot">S/ 0.00</b></div>
      <div class="verdict" id="arqres" aria-live="polite"></div>
      <button class="link arqver" data-a="arqver" id="arqverb">Ver lo que contaste</button><button class="link arqver" data-a="arqpis" id="arqpib" hidden>¿Por qué no cuadra?</button>
      <div class="arqlist" id="arqlist" hidden></div>
    </div><div>
      <p class="muted sm" style="margin-bottom:4px">Cuenta billetes y monedas (o escribe el total abajo):</p>
      ${DENOMS.map((d) => `<div class="den"><b class="num">${denLbl(d)}</b><span class="step"><button data-a="den" data-d="${d}" data-v="-1" aria-label="Quitar ${denLbl(d)}">−</button><span class="num" data-dq="${d}">${q[d] || 0}</span><button data-a="den" data-d="${d}" data-v="1" aria-label="Agregar ${denLbl(d)}">+</button></span><span class="s num" data-ds="${d}">${money(d * (q[d] || 0))}</span></div>`).join("")}
      <label class="fld" style="margin-top:6px"><span>Total contado (S/)</span><input class="inp num" id="cntd" inputmode="decimal" placeholder="0.00" autocomplete="off" value="${esc(val)}"></label>
    </div></div>
    <label class="fld"><span>Observación (opcional)</span><input class="inp" id="cntn" maxlength="60"></label></div>
    <div class="btns h"><button class="btn sec" data-a="cntcancel">Cancelar</button><button class="btn" id="arqok" data-a="shclose" data-id="${sh.id}" data-enter disabled>${ok}</button></div>`, "wide");
  ui.mk = "count"; ui.cnt.exp = S.expected; ui.cnt.ver = ui.cnt.pis = false; arqUpd();
}
// Pone al día lo contado, el resultado y la lista sin volver a dibujar la ventana (así no se pierde lo que se escribe).
function arqUpd() {
  const c = ui.cnt, r = $("#arqres"), b = $("#arqok"); if (!c || !r) return;
  const dir = c.direct.trim() !== "", any = dir || Object.values(c.q).some((n) => n > 0), counted = dir ? r2(num(c.direct)) : countTotal(c.q), diff = r2(counted - (c.exp || 0));
  DENOMS.forEach((d) => { const e = $(`[data-ds="${d}"]`); if (e) e.textContent = money(d * (c.q[d] || 0)); });
  const t = $("#arqtot"); if (t) t.textContent = money(any ? counted : 0);
  r.hidden = !any; r.className = "verdict " + (diff === 0 ? "ok" : diff < 0 ? "short" : "over");
  r.innerHTML = `<span>${diff === 0 ? "La caja cuadra" : diff < 0 ? "Falta dinero" : "Sobra dinero"}</span><b class="num">${diff === 0 ? "✓" : money(Math.abs(diff))}</b>`;
  const L = $("#arqlist"), vb = $("#arqverb"), pb = $("#arqpib"), noc = any && Math.abs(diff) >= 0.05;
  if (!noc) c.pis = false; if (pb) { pb.hidden = !noc; pb.textContent = c.pis ? "Ocultar pistas" : "¿Por qué no cuadra?"; }
  if (vb) vb.textContent = c.ver ? "Ocultar lo que contaste" : "Ver lo que contaste";
  if (L) {
    L.hidden = !c.ver && !c.pis; L.classList.toggle("hjp", !!c.pis);
    if (c.pis) { const sh = DB.shifts.find((x) => x.id === c.id); L.innerHTML = `<ul>${pistasHtml(cajaPistas({ diff, yd: null, k: sh.d0, sh }).map((p) => ({ s: p.s, t: p.t })))}</ul>`; // sin «Ver venta»: abriría otra ventana y se perdería lo contado
      if (b) b.disabled = !any; L.scrollIntoView({ block: "nearest" }); return; }
    const rows = DENOMS.filter((d) => c.q[d] > 0).map((d) => `<div><span>${c.q[d]} × ${denLbl(d)}</span><b class="num">${money(d * c.q[d])}</b></div>`).join("");
    L.innerHTML = rows || dir ? `${rows}${dir && rows && r2(countTotal(c.q)) !== counted ? `<div class="muted"><span>Escribiste el total a mano</span><b class="num">${money(counted)}</b></div>` : ""}${!rows && dir ? `<div><span>Escribiste el total</span><b class="num">${money(counted)}</b></div>` : ""}<div class="tot"><span>Total contado</span><b class="num">${money(counted)}</b></div>` : `<p class="muted sm">Todavía no contaste nada.</p>`;
  }
  if (b) b.disabled = !any;
}
function liqHtml(sh) {
  const S = sh.sum || shiftSummary(sh);
  return `<h3>${esc(DB.biz.name)}</h3><div class="c doc"><b>LIQUIDACIÓN DE CAJA</b></div>
    <div class="l"><span>Cajero</span><span>${esc(sh.un)}</span></div><div class="l"><span>Apertura</span><span>${fmtDT(sh.t0)}</span></div>${sh.t1 ? `<div class="l"><span>Cierre</span><span>${fmtDT(sh.t1)}</span></div>` : ""}<hr>
    <div class="l"><span>Ventas (${S.n})</span><span>${money(S.total)}</span></div>
    ${Object.entries(S.by).map(([m, a]) => `<div class="l"><span>  ${METHODS[m] || m}</span><span>${money(a)}</span></div>`).join("")}
    ${S.abonos ? `<div class="l"><span>Cobros de deudas</span><span>${money(S.abonos)}</span></div>` : ""}${S.ingresos ? `<div class="l"><span>Otros ingresos</span><span>${money(S.ingresos)}</span></div>` : ""}
    ${S.prov ? `<div class="l"><span>Proveedores</span><span>- ${money(S.prov)}</span></div>` : ""}${S.pers ? `<div class="l"><span>Personal</span><span>- ${money(S.pers)}</span></div>` : ""}${S.gastos ? `<div class="l"><span>Gastos</span><span>- ${money(S.gastos)}</span></div>` : ""}${S.retiros ? `<div class="l"><span>Retiros</span><span>- ${money(S.retiros)}</span></div>` : ""}${S.devol || S.anul ? `<div class="l"><span>Devoluciones/anulaciones</span><span>- ${money(S.devol + S.anul)}</span></div>` : ""}
    <hr><div class="l"><span>Caja inicial</span><span>${money(sh.open)}</span></div><div class="l t"><span>EFECTIVO ESPERADO</span><span>${money(sh.t1 ? sh.expected : S.expected)}</span></div>
    ${sh.pend ? `<div class="l t"><span>CONTADO</span><span>FALTA CONTAR</span></div>` : sh.t1 ? `<div class="l t"><span>CONTADO</span><span>${money(sh.counted)}</span></div><div class="l t"><span>${sh.diff === 0 ? "CUADRA" : sh.diff < 0 ? "FALTANTE" : "SOBRANTE"}</span><span>${money(Math.abs(sh.diff))}</span></div>` : ""}
    ${sh.note ? `<div class="c">${esc(sh.note)}</div>` : ""}<hr><div class="c">Firma: ____________________</div>`;
}
function zSummary(k, upto) {
  const en = zEn(upto), T = dayTotals(k, upto), sales = ventasDe(k).filter(en), docs = {};
  sales.forEach((s) => { const d = s.doc || { type: "NV", s: "NV01", n: s.id }, o = docs[d.s] || (docs[d.s] = { type: d.type, from: d.n, to: d.n, n: 0, total: 0, igv: 0 }); o.from = Math.min(o.from, d.n); o.to = Math.max(o.to, d.n); if (!s.void) { o.n++; o.total = r2(o.total + s.total); o.igv = r2(o.igv + (s.igv || 0)); } });
  const shifts = DB.shifts.filter((s) => s.d0 === k && en(s));
  return { T, docs, shifts: shifts.map((s) => ({ un: s.un, expected: s.t1 ? s.expected : shiftSummary(s).expected, counted: s.counted || 0, diff: s.diff || 0, open: !s.t1, ...(s.pend ? { pend: 1 } : {}) })), counted: r2(shifts.reduce((a, s) => a + (s.counted || 0), 0)), expected: expectedCash(k, upto) };
}
function zHtml(z) {
  const S = z.sum, T = S.T;
  return `<h3>${esc(DB.biz.name)}</h3>${DB.biz.ruc ? `<div class="c">RUC ${esc(DB.biz.ruc)}</div>` : ""}<div class="c doc"><b>CIERRE DEL DÍA (Z) N° ${pad(z.z, 4)}</b></div><div class="c">${dmy(z.date)} · ${esc(DB.biz.store)}</div><div class="c">Hecho por ${esc(z.un)} · ${fmtDT(z.t)}</div><hr>
    <div class="l"><span>Ventas (${T.n})</span><span>${money(T.total)}</span></div>${Object.entries(T.by).map(([m, a]) => `<div class="l"><span>  ${METHODS[m] || m}</span><span>${money(a)}</span></div>`).join("")}
    ${T.yapeMan ? `<div class="l"><span>Yapes anotados</span><span>${money(T.yapeMan)}</span></div>` : ""}${T.abonos ? `<div class="l"><span>Cobros de deudas</span><span>${money(T.abonos)}</span></div>` : ""}
    ${T.ret ? `<div class="l"><span>Devoluciones</span><span>- ${money(T.ret)}</span></div>` : ""}${T.voids ? `<div class="l"><span>Ventas anuladas</span><span>${T.voids}</span></div>` : ""}
    ${T.gastos || T.prov ? `<div class="l"><span>Gastos y proveedores</span><span>- ${money(T.gastos + T.prov)}</span></div>` : ""}${T.pers ? `<div class="l"><span>Personal</span><span>- ${money(T.pers)}</span></div>` : ""}<hr>
    <div class="c"><b>Comprobantes</b></div>${Object.entries(S.docs).map(([s, o]) => `<div class="l"><span>${s} ${o.from}–${o.to} (${o.n})</span><span>${money(o.total)}</span></div>`).join("") || `<div class="c">Sin comprobantes</div>`}
    ${DB.cfg.igvOn ? `<div class="l"><span>IGV incluido</span><span>${money(Object.values(S.docs).reduce((a, o) => a + o.igv, 0))}</span></div>` : ""}<hr>
    <div class="c"><b>Cajas</b></div>${S.shifts.map((s) => `<div class="l"><span>${esc(s.un)}${s.open ? " (abierta)" : s.pend ? " (sin contar)" : ""}</span><span>${money(s.counted)} / ${money(s.expected)}</span></div>`).join("")}
    <div class="l t"><span>EFECTIVO ESPERADO</span><span>${money(S.expected)}</span></div>${S.shifts.some((s) => s.pend) ? `<div class="l t"><span>CONTADO</span><span>FALTA CONTAR</span></div>` : `<div class="l t"><span>CONTADO</span><span>${money(S.counted)}</span></div><div class="l t"><span>DIFERENCIA</span><span>${money(r2(S.counted - S.expected))}</span></div>`}`;
}

/* ---------- pantalla de caja ---------- */
// David, 22 dic 2026: «investiga cómo se ven los de los supermercados de Estados Unidos y cópiate, muy innovador y muy sistemático».
// De Toast: el cierre es una lista de pasos y cada uno se marca con ✓ al terminar. De Oracle Xstore: la tabla con lo que debe haber,
// lo contado y la diferencia de cada caja. De arriba a abajo: 4 números · los pasos del cierre y la cuenta del cajón · ventas por
// medio y cajas del día · movimientos · cómo cuadró la semana. Las acciones son las mismas de siempre.
const CJ_D = ["dom", "lun", "mar", "mié", "jue", "vie", "sáb"], cajaFecha = (k) => `${CJ_D[pk(k).getDay()]} ${dmy(k).slice(0, 5)}`;
// Aviso arriba de Caja: los días que se cerraron sin contar. Tocar uno lleva a ese día, donde está «Contar».
function cajaPendHtml(k) {
  const l = cajasPend(); if (!l.length || !can("cierre")) return "";
  const ks = [...new Set(l.map((s) => s.d0))].sort();
  return `<div class="cjpd"><div><b>${ks.length === 1 ? "Falta contar 1 día" : `Falta contar ${ks.length} días`}</b><span>Se cerraron sin contar la plata. Debía haber ${money(r2(l.reduce((a, s) => a + s.expected, 0)))}${ks.length > 1 ? " en total" : ""}.</span></div><div class="cjpb">${ks.slice(-7).map((d) => `<button class="cjb${d === k ? " on" : ""}" data-a="cjdia" data-k="${d}"${d === k ? ` aria-current="date"` : ""}>${cajaFecha(d)}</button>`).join("")}</div></div>`;
}
const cjDif = (d) => (d === 0 ? `<i class="cjt ok">cuadra</i>` : `<i class="cjt ${d < 0 ? "short" : "over"}">${d < 0 ? "falta" : "sobra"} ${money(Math.abs(d))}</i>`);
function cajaMedios(T, sales) {
  const n = {}; sales.forEach((s) => paysOf(s).forEach((p) => { n[p.m] = (n[p.m] || 0) + 1; }));
  const rows = ["efectivo", "yape", "plin", "bcp", "culqi", "tarjeta", "transferencia", "credito", "puntos"]
    .map((m) => ({ m, n: n[m] || 0, amt: (m === "yape" ? T.yapeAll : T.by[m]) || 0 })).filter((r) => r.amt || r.m === "efectivo" || r.m === "yape");
  const sum = rows.reduce((a, r) => a + r.amt, 0), pct = (a) => (sum > 0 ? Math.round((a / sum) * 100) : 0);
  return `<div class="cjtb md"><div class="hd"><span>Medio</span><span>Ventas</span><span>%</span><span>Monto</span></div>${rows.map((r) => `<div class="tr${r.amt ? "" : " cero"}"><span class="cjm"><i class="pmi m-${r.m}" aria-hidden="true"></i><b>${METHODS[r.m]}${r.m === "yape" && T.yapeMan ? `<small>${money(T.yapeMan)} anotados a mano</small>` : ""}</b></span><span class="num">${r.n}</span><span class="cjp"><i class="m-${r.m}" style="width:${pct(r.amt)}%"${r.amt ? "" : " hidden"}></i><em class="num">${pct(r.amt)}%</em></span><b class="num">${money(r.amt)}</b></div>`).join("")}
    <div class="tr tt"><span>Total</span><span class="num">${T.n}</span><span></span><b class="num">${money(T.sales)}</b></div></div>
    ${[[T.abonos, "Cobros de deudas", money(T.abonos)], [T.ret, "Devoluciones", "− " + money(T.ret)], [T.voids, "Ventas anuladas", T.voids]].filter((x) => x[0]).map((x) => `<div class="hjk"><span>${x[1]}</span><b class="num">${x[2]}</b></div>`).join("")}`;
}
// Los pasos del cierre: qué ya está, qué toca ahora y qué falta.
function cajaPasos({ k, today, mine, shifts, z, T }) {
  const ab = shifts.filter((s) => !s.t1), pe = shifts.filter((s) => s.t1 && s.pend), ce = shifts.filter(cajaContada), hay = shifts.length > 0, hi = REM ? null : hojaInfo(k), bo = REM || !can("cierre") ? null : hjBorrador(k), P = [];
  const p1 = mine || ab[0] || shifts[0];
  P.push({ ok: hay, now: !hay && today, t: hay ? (mine ? (REM ? `Caja abierta · ${esc(mine.un)}` : "Tu caja está abierta") : ab.length ? "Caja abierta" : "Se abrió la caja") : REM ? "Su caja está cerrada" : "Abrir la caja",
    d: hay ? `${hhmm(p1.t0)} · ${esc(p1.un)} · sencillo ${money(p1.open)}${mine ? ` <button class="hjl" data-a="shopenedit" data-id="${mine.id}">${mine.open ? "Cambiar" : "Anotar sencillo"}</button>` : ""}` : today ? (REM ? "Se abre sola con su primera venta, o ábrela aquí con el sencillo del cajón." : "Pon el sencillo del cajón y empieza a cobrar.") : "Nadie abrió caja este día.",
    b: today && !mine ? `<button class="cjb ${hay ? "" : "go"}" data-a="shopen">Abrir caja</button>` : "" });
  if (!REM && can("cierre")) P.push({ ok: !!hi && !bo, op: 1, now: !!bo, t: "Pasar la hoja del día", d: bo ? `Te falta terminar: ${bo.n === 1 ? "1 anotación escrita" : `${bo.n} anotaciones escritas`}, sin registrar.` : hi ? `${hi.n === 1 ? "1 anotación" : hi.n + " anotaciones"} a las ${hhmm(hi.t)}` : "Solo si alguien anotó en papel: ventas, pagos, retiros y fiados.",
    b: hay && !isLocked(k) && !hjArchivado(k) ? `<button class="cjb ${bo ? "go" : ""}" data-a="hoja">${bo ? "Seguir" : hi ? "Pasar otra" : "Pasar la hoja"}</button>` : "" });
  const mio = !!mine, difs = r2(ce.reduce((a, s) => a + (s.diff || 0), 0));
  if (pe.length && !ab.length) P.push({ ok: false, now: !bo, t: "Falta contar", d: `Se cerró sin contar la plata. Debía haber ${money(r2(pe.reduce((a, s) => a + s.expected, 0)))}.`,
    b: can("cierre") ? pe.slice(0, 2).map((s) => `<button class="cjb go" data-a="shcount" data-id="${s.id}">Contar${pe.length > 1 ? ` la caja de ${esc(s.un)}` : ""}</button>`).join("") : "" });
  else P.push({ ok: hay && !ab.length, now: !!ab.length && !bo, t: hay && !ab.length ? "Caja contada" : "Contar y cerrar", d: hay && !ab.length ? `Contaron ${money(r2(ce.reduce((a, s) => a + (s.counted || 0), 0)))} · ${cjDif(difs)}` : mio ? "Cuenta los billetes y monedas: la caja te dice si cuadra." : ab.length ? `Falta cerrar la caja de ${ab.map((s) => esc(s.un)).join(", ")}.` : "Se cuenta el efectivo en la noche.",
    b: mio ? `<button class="cjb go" data-a="cerrardia">${svg("lock", "bi")}Cerrar caja del día</button><button class="cjb" data-a="shturno" data-id="${mine.id}">${svg("swap", "bi")}Cambiar turno</button>` : ab.length && can("cierre") ? ab.slice(0, 2).map((s) => `<button class="cjb go" data-a="shcount" data-id="${s.id}">Contar la caja de ${esc(s.un)}</button>`).join("") : "" });
  const lista = !z && !ab.length && (hay || (!today && T.n > 0));
  if (can("cierre") || z || lista) P.push({ ok: !!z, now: lista && !bo, t: z ? "Día cerrado" : "Cierre del día (Z)", d: z ? `Z N° ${pad(z.z, 4)} · ${esc(z.un)} · ${hhmm(z.t)}` : lista ? "Todas las cajas están contadas." : "Se hace solo al cerrar la última caja.",
    b: z ? `<button class="cjb" data-a="zprint" data-id="${z.id}">${svg("print", "bi")}Imprimir Z</button>` : lista && (today || can("cierre")) ? `<button class="cjb go" data-a="${today ? "cerrardia" : "zclose"}">${svg("lock", "bi")}Cerrar caja del día</button>` : "" });
  return `<ol class="cjps">${P.map((p, i) => `<li class="${p.ok ? "ok" : p.now ? "now" : ""}${p.b.split("<button").length > 2 ? " b2" : ""}"><i class="num" aria-hidden="true">${p.ok ? "✓" : i + 1}</i><div><b>${p.t}${p.op && !p.ok && !p.now ? `<em>opcional</em>` : ""}</b><span>${p.d}</span></div>${p.b ? `<div class="cjbs">${p.b}</div>` : ""}</li>`).join("")}</ol>`;
}
// Cómo cuadró cada día, como el registro de «over/short» de las cajas de EE. UU.: la barra sale del centro, a la izquierda lo que
// faltó y a la derecha lo que sobró. Así se ve de un vistazo si se repite.
function cajaSemana(k) {
  const D = CJ_D, hoy = dkey(), ult = addD(k, 3) > hoy ? hoy : addD(k, 3);
  const L = Array.from({ length: 7 }, (_, i) => addD(ult, i - 6)).map((d) => { const c = DB.shifts.filter((s) => s.d0 === d), ce = c.filter((s) => s.t1), df = r2(ce.reduce((a, s) => a + (s.diff || 0), 0)); return { d, df, st: !c.length ? "no" : !ce.length ? "ab" : ce.some((s) => s.pend) ? "pe" : df === 0 ? "ok" : df < 0 ? "short" : "over" }; });
  const max = Math.max(20, ...L.map((x) => Math.abs(x.df))), con = L.filter((x) => !["no", "ab", "pe"].includes(x.st)), tot = r2(con.reduce((a, x) => a + x.df, 0));
  return `<div class="cjsm">${L.map((x) => `<button class="${x.st}${x.d === k ? " on" : ""}" data-a="cjdia" data-k="${x.d}" aria-label="${dmy(x.d)}"${x.d === k ? ` aria-current="date"` : ""}><span>${x.d === hoy ? "hoy" : D[pk(x.d).getDay()]} ${+x.d.slice(8)}</span><i><em style="width:${x.st === "short" || x.st === "over" ? Math.max(3, Math.round((Math.abs(x.df) / max) * 50)) : 0}%"></em></i><b class="num">${x.st === "no" ? "sin caja" : x.st === "ab" ? "abierta" : x.st === "pe" ? "sin contar" : x.st === "ok" ? "✓ cuadra" : (x.df < 0 ? "falta " : "sobra ") + money(Math.abs(x.df))}</b></button>`).join("")}</div>${con.length > 1 ? `<p class="cjv">En ${con.length} días cerrados ${tot === 0 ? "la caja cuadra" : `${tot < 0 ? "faltan" : "sobran"} ${money(Math.abs(tot))} en total`}.</p>` : ""}`;
}
const CJ_MAX = 8;
VIEWS.caja = function viewCash(v) {
  if (ui.hj) return hojaView(v);
  // A distancia la caja abierta es la del cajero de la tienda (no la de este equipo).
  const k = ui.date, T = dayTotals(k), mine = REM ? openShifts().sort((a, b) => a.t0 - b.t0)[0] || null : curShift(), today = k === dkey();
  const shifts = DB.shifts.filter((s) => s.d0 === k || (!s.t1 && today)).sort((a, b) => a.t0 - b.t0);
  const moves = DB.moves.filter((m) => m.date === k).sort((a, b) => b.t - a.t), sales = ventasDe(k).filter((s) => !s.void);
  const z = DB.closes.find((x) => x.date === k);
  // Las ventas de cada caja se buscan una sola vez por pintada (antes, tres veces en toda la historia).
  const mv = new Map(), suyas = (s) => mv.get(s) || (mv.set(s, shiftSales(s)), mv.get(s)), mr = new Map(), resu = (s) => mr.get(s) || (mr.set(s, shiftSummary(s, suyas(s))), mr.get(s));
  const foco = (today && mine) || shifts.filter((s) => !s.t1)[0] || shifts[shifts.length - 1] || null, exp = foco ? (foco.t1 ? foco.expected : resu(foco).expected) : 0;
  // Una caja vieja con sus ventas ya archivadas: solo el total que se guardó al cerrarla.
  const lin0 = foco ? cuentaCaja(foco, suyas(foco)) : [], lin = Math.abs(lin0.reduce((a, l) => a + l[1] * l[2], 0) - exp) < 0.005 ? lin0 : [];
  const salio = r2(moves.reduce((a, m) => a - Math.min(0, cashEffect(m)), 0)), ver = ui.cjTodo ? moves : moves.slice(0, CJ_MAX);
  const f1 = foco && foco.pend ? `<div class="cjn pend"><span>Falta contar · debía haber</span><b class="num">${money(exp)}</b></div>` : foco && foco.t1 ? `<div class="cjn ${foco.diff === 0 ? "ok" : foco.diff < 0 ? "short" : "over"}"><span>${foco.diff === 0 ? "La caja cuadró" : foco.diff < 0 ? "Faltó en la caja" : "Sobró en la caja"}</span><b class="num">${foco.diff === 0 ? money(foco.counted) : money(Math.abs(foco.diff))}</b></div>` : `<div class="cjn main"><span>${foco ? "Debe haber en el cajón" : "Caja cerrada"}</span><b class="num">${money(exp)}</b></div>`;
  v.innerHTML = `<section class="cj"><header class="cjh"><h1>Caja</h1>
      <div class="cjdt"><button data-a="dstep" data-d="-1" aria-label="Día anterior">‹</button><label><span>${esc(fmtDate(k))}${!today ? ` · ${dmy(k)}` : ""}</span><input type="date" value="${k}" max="${dkey()}" data-in="date" aria-label="Elegir fecha"></label><button data-a="dstep" data-d="1" aria-label="Día siguiente" ${today ? "disabled" : ""}>›</button></div>
      ${can("caja") ? `<div class="cjac"><button class="cjb" data-a="mv" data-t="gasto">Gasto</button><button class="cjb" data-a="mv" data-t="retiro">Retiro</button><button class="cjb" data-a="mv" data-t="yape">Anotar Yapes</button><button class="cjb" data-a="cajamas">Más</button><button class="cjb cjlu" data-a="stluis"><i aria-hidden="true">L</i>Luis</button></div>` : ""}</header>
    ${cajaPendHtml(k)}<div class="cjns">${f1}<div class="cjn"><span>Vendiste</span><b class="num">${money(T.sales)}</b><small>${T.n === 1 ? "1 venta" : T.n + " ventas"}</small></div><div class="cjn"><span>Yape</span><b class="num">${money(T.yapeAll)}</b></div><div class="cjn"><span>Salió del cajón</span><b class="num">${money(salio)}</b></div></div>
    <div class="cjg"><div class="cjco"><section class="cjc"><h2>Cierre del día</h2>${can("caja") ? cajaPasos({ k, today, mine: today ? mine : null, shifts, z, T }) : `<p class="cjv">Tu usuario solo puede ver la caja.</p>`}${REM ? `<p class="cjv">Ves la última copia que subió su caja. Lo que hagas aquí le llega en un minuto y allá se calcula con todas sus ventas.</p>` : ""}</section>
      <section class="cjc"><h2>Ventas por medio de pago</h2>${cajaMedios(T, sales)}</section>
      <section class="cjc"><h2>Movimientos${moves.length ? `<small>${moves.length}</small>` : ""}</h2>${moves.length ? `<div class="cjtb mv"><div class="hd"><span>Hora</span><span>Movimiento</span><span>Medio</span><span>Monto</span><span></span></div>${ver.map((m) => { const sg = (MOVE[m.type] || [0, 0])[1] < 0, d = esc(m.note || ""); return `<div class="tr ${sg ? "sale" : ""}"><span class="num">${hhmm(m.t)}</span><span><b>${MOVE[m.type] ? MOVE[m.type][0] : esc(m.type)}${m.hoja ? `<i class="cjt">hoja</i>` : ""}</b>${d ? `<small>${d}</small>` : ""}</span><span>${METHODS[m.m || "efectivo"]}${m.u ? `<small>${esc(m.u)}</small>` : ""}</span><b class="num">${sg ? "−" : "+"} ${money(m.amount)}</b><span>${can("cierre") && !["abono", "devolucion", "anulacion"].includes(m.type) && !isLocked(m.date) ? `<button class="hjdel" data-a="mvdel" data-id="${m.id}" aria-label="Borrar movimiento">✕</button>` : ""}</span></div>`; }).join("")}</div>${moves.length > CJ_MAX ? `<button class="hjl cjmas" data-a="cjtodo">${ui.cjTodo ? "Ver menos" : `Ver los ${moves.length} movimientos`}</button>` : ""}` : `<p class="cjv">Sin gastos, pagos ni ingresos anotados.</p>`}</section></div>
      <div class="cjco"><section class="cjc"><h2>La cuenta del cajón${foco && shifts.length > 1 ? `<small>${esc(foco.un)} · ${hhmm(foco.t0)}</small>` : ""}</h2>${foco ? `${lin.map(([t, a, sg, c]) => `<div class="hjk"><span>${sg < 0 ? "−" : c === "open" ? "" : "+"} ${t}</span><b class="num">${money(a)}</b></div>`).join("")}<div class="hjexp"><span>${foco.pend ? "Debía haber" : "Debe haber"}</span><b class="num">${money(exp)}</b></div>${foco.pend ? `<div class="hjk"><span>Contaron</span><b class="cjt pend">sin contar</b></div>` : foco.t1 ? `<div class="hjk"><span>Contaron</span><b class="num">${money(foco.counted)}</b></div>` : ""}` : `<p class="cjv">Aún no hay caja este día.</p>`}</section>
      <section class="cjc"><h2>Cajas del día</h2>${shifts.length ? `<div class="cjtb cs"><div class="hd"><span>Cajero</span><span>Debe haber</span><span>Contado</span><span>Diferencia</span></div>${shifts.map((s) => `<div class="tr click" data-a="liq" data-id="${s.id}" tabindex="0" role="button"><span><b>${esc(s.un)}</b><small><span>${hhmm(s.t0)}</span>${s.t1 ? ` <span>a ${hhmm(s.t1)}</span>` : ""}</small></span><span class="num">${money(s.t1 ? s.expected : resu(s).expected)}</span><span class="num">${cajaContada(s) ? money(s.counted) : "—"}</span><span>${s.pend ? `<i class="cjt pend">sin contar</i>${can("cierre") ? `<button class="hjl" data-a="shcount" data-id="${s.id}">Contar</button>` : ""}` : s.t1 ? cjDif(s.diff) + (s.diff && can("cierre") ? `<button class="hjl" data-a="cjpis" data-id="${s.id}">Pistas</button>` : "") : `<i class="cjt">abierta</i>`}</span></div>`).join("")}</div>` : `<p class="cjv">Nadie abrió caja este día.</p>`}
        </section>
      ${can("cierre") ? `<section class="cjc"><h2>Cómo cuadró la semana</h2>${cajaSemana(k)}</section>` : ""}</div></div></section>`;
};
function openMove(type) {
  const T = { yape: ["Anotar Yapes", "Yapes que recibiste y no registraste como venta. Escribe los montos separados por espacio. Ej: 5 10 7.50"], proveedor: ["Pago a proveedor", "Sale del efectivo de la caja."], gasto: ["Gasto", "Sale del efectivo de la caja. Ej: pasaje, bolsas, luz."], ingreso: ["Otro ingreso", "Entra dinero a la caja que no es venta. Ej: sencillo que trajiste."], retiro: ["Retiro de efectivo", "Dinero que sacas de la caja para guardarlo o depositarlo."] }[type];
  openModal(`<h2>${T[0]}</h2><p class="muted" style="margin-bottom:12px">${T[1]}</p>
    ${type === "yape" ? `<label class="fld"><span>Montos recibidos (S/)</span><input class="inp num" id="mva" inputmode="decimal" placeholder="5 10 7.50" autofocus autocomplete="off"></label><p class="muted" id="mvsum" style="margin-bottom:6px"></p>`
      : `<label class="fld"><span>Monto (S/)</span><input class="inp num big" id="mva" inputmode="decimal" placeholder="0.00" autofocus></label><label class="fld"><span>${type === "proveedor" ? "Proveedor" : "Detalle"}</span><input class="inp" id="mvn" placeholder="${type === "proveedor" ? "Ej: Distribuidora Lima" : "Opcional"}" maxlength="50"></label>`}
    <div class="btns h"><button class="btn sec" data-a="close">Cancelar</button><button class="btn" data-enter data-a="mvsave" data-t="${type}">Guardar</button></div>`);
}
function closePeriodUI() {
  const cur = mOf(), months = [...new Set(DB.sales.map((s) => mOf(s.date)))].filter((m) => !DB.periods.some((p) => p.m === m)).sort();
  if (!months.length) return toast("No hay meses con ventas por cerrar");
  openModal(`<h2>Cerrar un mes</h2><p class="muted" style="margin-bottom:12px">Guarda el resumen del mes y bloquea anulaciones y devoluciones de esas ventas.</p>
    <label class="fld"><span>Mes</span><select class="inp" id="pmon">${months.map((m) => `<option value="${m}" ${m === (months.includes(addD(cur + "-01", -1).slice(0, 7)) ? addD(cur + "-01", -1).slice(0, 7) : cur) ? "selected" : ""}>${monthName(m)}${m === cur ? " (en curso)" : ""}</option>`).join("")}</select></label>
    <div class="btns h"><button class="btn sec" data-a="close">Cancelar</button><button class="btn" data-a="periodok">Cerrar mes</button></div>`);
}
act({
  dstep: (el) => { const k = addD(ui.date, +el.dataset.d); if (k <= dkey()) { ui.date = k; ui.cjTodo = false; render(); } },
  shopen: () => openShift(),
  shopenedit: (el) => {
    const sh = DB.shifts.find((x) => x.id === el.dataset.id); if (!sh || sh.t1) return;
    promptBox({ title: "Sencillo inicial", text: "¿Con cuánto efectivo empezaste en el cajón? Sirve para que el arqueo cuadre.", label: "Monto (S/)", num: true, value: sh.open ? sh.open.toFixed(2) : "", ph: "0.00", ok: "Guardar" }, (v) => {
      const n = Math.max(0, r2(num(v))); log("Sencillo inicial", `${sh.un}: ${money(sh.open)} → ${money(n)}`); sh.open = n; save(); toast("Guardado"); render();
    });
  },
  shcount: (el) => { ui.cnt = null; ui.turno = ui.dia = false; ui.lastSh = null; closeShiftUI(el.dataset.id); },
  shturno: (el) => { ui.cnt = null; ui.turno = true; ui.dia = false; closeShiftUI(el.dataset.id); },
  turnolock: () => { closeModal(); lockNow(); },
  cerrardia: () => { ui.lastSh = null; cerrarDia(); },
  liq: (el) => {
    const sh = DB.shifts.find((s) => s.id === el.dataset.id); if (!sh) return; ui.turno = ui.dia = false;
    if (!sh.t1 && sh.u !== ui.user) return can("cierre") ? confirmBox(`¿Cerrar la caja de ${sh.un}?`, "Hacer arqueo", () => { ui.cnt = null; closeShiftUI(sh.id); }, false) : toast("Solo un supervisor puede cerrar una caja ajena");
    if (!sh.t1) { ui.cnt = null; return closeShiftUI(sh.id); }
    openModal(`<div class="rcpt">${liqHtml(sh)}</div><div class="btns h"><button class="btn sec" data-a="close">Cerrar</button><button class="btn${sh.pend && can("cierre") ? " sec" : ""}" data-a="liqprint" data-id="${sh.id}">${svg("print", "bi")}Imprimir</button>${sh.pend && can("cierre") ? `<button class="btn" data-a="shcount" data-id="${sh.id}">Contar</button>` : ""}</div>`);
  },
  liqprint: (el) => { const sh = DB.shifts.find((s) => s.id === el.dataset.id); if (sh) printHtml(liqHtml(sh)); },
  den: (el) => {
    const c = ui.cnt; if (!c) return; const d = el.dataset.d; c.q[d] = Math.max(0, (c.q[d] || 0) + +el.dataset.v); c.direct = "";
    const n = $(`[data-dq="${d}"]`); if (n) n.textContent = c.q[d]; const i = $("#cntd"); if (i) i.value = Object.values(c.q).some((x) => x > 0) ? countTotal(c.q).toFixed(2) : ""; arqUpd();
  },
  arqver: () => { if (ui.cnt) { ui.cnt.ver = !ui.cnt.ver; ui.cnt.pis = false; arqUpd(); } },
  arqpis: () => { if (ui.cnt) { ui.cnt.pis = !ui.cnt.pis; ui.cnt.ver = false; arqUpd(); } },
  cjdia: (el) => { if (el.dataset.k > dkey()) return; ui.date = el.dataset.k; ui.cjTodo = false; render(); },
  cjtodo: () => { ui.cjTodo = !ui.cjTodo; render(); },
  cntcancel: () => { ui.cnt = null; ui.turno = ui.dia = false; closeModal(); },
  shclose: (el) => {
    const sh = DB.shifts.find((s) => s.id === el.dataset.id), c = ui.cnt; if (!sh || !c) return;
    const S = shiftSummary(sh), counted = c.direct !== "" ? r2(num(c.direct)) : countTotal(c.q);
    // Una caja que se había cerrado sin contar: solo se completa lo contado (sigue cerrada ese mismo día) y se rehace su Z, con el mismo número.
    if (sh.pend) {
      Object.assign(sh, { q: c.q, counted, note: ($("#cntn") || { value: "" }).value.trim(), by: me().name, tc: Date.now() }); delete sh.pend; cajaRecalc(sh);
      const z = DB.closes.find((x) => x.date === sh.d0); if (z) z.sum = zSummary(sh.d0, z.t);
      log("Caja contada después", `${sh.un}, ${dmy(sh.d0)}: esperado ${money(sh.expected)}, contado ${money(counted)}`);
      ui.cnt = null; save(sh.d0); closeModal(); render(); return cajaListo(sh);
    }
    Object.assign(sh, { t1: Date.now(), d1: dkey(), q: c.q, counted, expected: S.expected, diff: r2(counted - S.expected), note: ($("#cntn") || { value: "" }).value.trim(), by: me().name, sum: S });
    log("Cierre de caja", `${sh.un}: esperado ${money(S.expected)}, contado ${money(counted)}`);
    ui.cnt = null; save(sh.d0); closeModal(); render();
    if (ui.turno) { ui.turno = false; turnoSigue(sh); }
    else if (ui.dia) { ui.dia = false; ui.lastSh = sh; cerrarDia(); }
    else cajaListo(sh);
  },
  zclose: () => need("cierre", () => {
    const k = ui.date; if (DB.closes.some((x) => x.date === k)) return toast("Este día ya tiene cierre");
    const z = { id: uid(), z: ++DB.zseq, date: k, t: Date.now(), un: me().name, sum: zSummary(k) };
    DB.closes.push(z); log("Cierre del día", `Z ${z.z} · ${dmy(k)}`); save(k); render(); cajaListo(ui.lastSh, z); ui.lastSh = null;
  }, "Cierre del día"),
  zprint: (el) => { const z = DB.closes.find((x) => x.id === el.dataset.id); if (z) printHtml(zHtml(z)); },
  cajamas: () => openModal(`<h2>Más movimientos de caja</h2><div class="fgrid" style="margin:12px 0"><button class="fb" data-a="tab" data-t="prov">Proveedores</button><button class="fb" data-a="mv" data-t="ingreso">Ingreso de dinero</button><button class="fb" data-a="mv" data-t="retiro">Retiro de dinero</button>${can("cierre") ? `<button class="fb" data-a="period">Cerrar un mes</button>` : ""}</div>${can("cierre") && DB.periods.length ? `<h3>Meses cerrados</h3>${DB.periods.slice(-4).reverse().map((p) => `<div class="kv"><span>${esc(p.label)}</span><span class="num">${money(p.total)} <small class="muted">· ${p.n} ventas</small></span></div>`).join("")}` : ""}<div class="btns h"><button class="btn sec" data-a="close">Cerrar</button></div>`),
  mv: (el) => need("caja", () => openMove(el.dataset.t)),
  mvsave: (el) => {
    const type = el.dataset.t;
    if (type === "yape") {
      const list = parseAmounts($("#mva").value); if (!list.length) return toast("Escribe al menos un monto");
      list.forEach((a) => addMove("yape", a, "", { m: "yape" }));
      toast(`${list.length} ${list.length === 1 ? "Yape anotado" : "Yapes anotados"}: ${money(list.reduce((a, b) => a + b, 0))}`);
    } else {
      const a = num($("#mva").value); if (!(a > 0)) return toast("Escribe un monto mayor a 0");
      addMove(type, a, $("#mvn").value.trim()); log(MOVE[type][0], `${money(a)} ${$("#mvn").value.trim()}`); toast("Guardado");
    }
    closeModal(); render();
  },
  mvdel: (el) => { const m = DB.moves.find((x) => x.id === el.dataset.id); if (!m) return; if (m.sup) return toast("Este pago es de un proveedor: bórralo desde Proveedores"); if (m.staff) return toast("Este pago es de tu personal: bórralo desde Personal"); need("cierre", () => confirmBox("¿Borrar este movimiento?", "Borrar", () => { DB.moves = DB.moves.filter((x) => x !== m); log("Movimiento borrado", `${MOVE[m.type] ? MOVE[m.type][0] : m.type} ${money(m.amount)}`); save(m.date); render(); })); },
  period: () => need("cierre", closePeriodUI, "Cerrar un mes"),
  periodok: () => {
    const m = $("#pmon").value, from = m + "-01", to = addD(addD(from, 32).slice(0, 7) + "-01", -1);
    const sales = DB.sales.filter((s) => s.date >= from && s.date <= to && !s.void);
    const p = { id: uid(), m, from, to: m === mOf() ? dkey() : to, label: monthName(m), t: Date.now(), un: me().name, n: sales.length, total: r2(sales.reduce((a, s) => a + s.total, 0)), igv: r2(sales.reduce((a, s) => a + (s.igv || 0), 0)) };
    DB.periods.push(p); log("Cierre de período", p.label); save(); closeModal(); toast(`${p.label} cerrado`); render();
  }
});
