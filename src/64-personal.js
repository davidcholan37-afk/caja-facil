/* ===================== 64 · PERSONAL: sueldos y adelantos ===================== */
// Pedido de David, 8 dic 2026: «añade un apartado de personal para poner cuánto se le paga al personal». Se le paga
// «cuando el jefe le dé» (por día, semana o mes), así que el sueldo es solo una referencia y se paga cuando se quiera.
// Los adelantos (vales) se descuentan al pagar: sueldo − adelantos = le pagas (como el «Associate Advance» de Oracle Xstore).
// DB.staff = trabajadores {id, name, role, phone, pay, per, t}. DB.stm = movimientos {id, wid, t, date, type:"adelanto"|"pago",
// amt (lo que se le dio), bruto y desc (solo en «pago»: sueldo y adelantos descontados), note, m, mv (movimiento de caja), u, un}.
// La plata sale como con los proveedores: «Efectivo de esta caja» baja el «debe haber» (movimiento de caja «personal»);
// «Caja central» no toca esta caja. Las ventanas usan el mismo diseño «Salida de caja» que Pagar a un proveedor (.sheet.spay).
const staff = (id) => DB.staff.find((x) => x.id === id);
const ST_PER = { dia: "por día", semana: "por semana", quincena: "por quincena", mes: "al mes" };
const ST_PER_OPT = [["dia", "Día"], ["semana", "Semana"], ["quincena", "Quincena"], ["mes", "Mes"]];
// Adelantos que aún no se descuentan de un sueldo.
const stPend = (w) => { let a = 0; DB.stm.forEach((x) => { if (x.wid !== w.id) return; if (x.type === "adelanto") a += x.amt; else if (x.type === "pago") a -= x.desc || 0; }); return Math.max(0, r2(a)); };
const stLast = (w) => DB.stm.reduce((a, x) => (x.wid === w.id && x.type === "pago" && x.t > a ? x.t : a), 0);
const stSueldo = (w) => (w.pay > 0 ? `${money(w.pay)} ${ST_PER[w.per] || ST_PER.mes}` : "");
function stPagado(t) {
  if (!t) return "sin pagos aún";
  const k = dkeyOf(t), n = Math.round((pk(dkey()) - pk(k)) / 864e5);
  return n <= 0 ? "pagado hoy" : n === 1 ? "pagado ayer" : "pagado el " + dmy(k).slice(0, 5);
}
function stFilter() {
  const q = norm(ui.stq || ""); let n = 0;
  $$("#stlist .pvrow").forEach((r) => { const ok = !q || nameHit(r.dataset.n, q); r.hidden = !ok; if (ok) n++; });
  const e = $("#stnone"); if (e) e.hidden = n > 0;
}
VIEWS.pers = function viewPers(v) {
  if (ui.st && !staff(ui.st)) ui.st = null;
  if (ui.st) return staffDetail(v, staff(ui.st));
  const list = DB.staff.slice().sort((a, b) => cmpEs(a.name, b.name)), mes = dkey().slice(0, 7);
  const pagado = r2(DB.stm.filter((x) => (x.date || "").slice(0, 7) === mes).reduce((a, x) => a + x.amt, 0));
  const pend = r2(DB.staff.reduce((a, w) => a + stPend(w), 0));
  const row = (w) => {
    const p = stPend(w), sub = [w.role ? esc(w.role) : "", stSueldo(w), stPagado(stLast(w))].filter(Boolean).join(" · ");
    return `<div class="card pvrow strow" data-n="${esc(norm(w.name + " " + (w.role || "") + " " + (w.phone || "")))}">
      <button class="pvopen" data-a="stopen" data-id="${w.id}" aria-label="Ver a ${esc(w.name)}"><span class="pvav" style="background:${pvCol(w.name)}">${esc(pvIni(w.name))}</span><span class="pvnm"><b>${esc(w.name)}</b><small>${sub}</small></span></button>${mkC("car", w.role ? esc(w.role) : "—")}${mkC("sue", stSueldo(w) || "—")}
      <div class="pvsal"><b class="num ${p > 0 ? "debe" : "cero"}">${p > 0 ? money(p) : "—"}</b><small>${p > 0 ? "adelantos" : "sin adelantos"}</small></div>
      <div class="pvacts"><button class="pvb abo" data-a="stadv" data-id="${w.id}">${pvI("abono")}Adelanto</button><button class="pvb pay" data-a="stpay" data-id="${w.id}">${pvI("pay")}Pagar</button></div></div>`;
  };
  v.innerHTML = `<div class="ph"><h1>Personal</h1><button class="btn sm" data-a="stnew">${svg("plus", "bi")}Nuevo trabajador</button></div>
    ${list.length ? `<div class="pvsum stsum"><div class="card pvs"><small>Trabajadores</small><b class="num">${list.length}</b></div><div class="card pvs"><small>Pagado este mes</small><b class="num">${money(pagado)}</b></div><div class="card pvs ${pend > 0 ? "big" : ""}"><small>Adelantos por descontar</small><b class="num">${money(pend)}</b></div></div>
    <div class="pvtools"><label class="pvq">${pvI("srch")}<input type="search" id="stq" placeholder="Buscar trabajador…" value="${esc(ui.stq || "")}" autocomplete="off" aria-label="Buscar trabajador"></label></div>
    ${mkHead("mk-pers", ["Trabajador", "Cargo", "Sueldo", "Adelantos S/", ""])}<div id="stlist" class="stlist">${list.map(row).join("")}<p class="muted pvnone" id="stnone" hidden>No hay trabajadores así.</p></div>`
      : `<div class="empty"><h2>Aún no tienes personal</h2><p>Agrega a quienes trabajan contigo para anotar sus adelantos y lo que les pagas. Lo que pagues con la plata de la caja baja el efectivo que debe haber.</p><button class="btn" data-a="stnew">Agregar trabajador</button></div>`}`;
  const q = $("#stq"); if (q) { q.oninput = () => { ui.stq = q.value; stFilter(); }; stFilter(); }
};
function staffDetail(v, w) {
  const p = stPend(w), rows = DB.stm.filter((x) => x.wid === w.id).sort((x, y) => y.t - x.t), nuevo = ui.stNew; ui.stNew = null;
  const list = rows.map((x) => {
    const pg = x.type === "pago", sub = [pvDia(x.date), hhmm(x.t), x.m ? "con " + (METHODS[x.m] || x.m) : "", pg && x.desc > 0 ? `sueldo ${money(x.bruto)} − adelantos ${money(x.desc)}` : ""].filter(Boolean).join(" · ");
    return `<div class="pvmv ${pg ? "p" : "d"}${x.id === nuevo ? " nuevo" : ""}"><div class="pvmt"><b>${pg ? "Sueldo" : "Adelanto"}${x.note ? " · " + esc(x.note) : ""}</b><small>${sub}</small></div>
      <span class="pvma num">${money(x.amt)}</span><button class="pvdel" data-a="stmdel" data-id="${x.id}" aria-label="Borrar este movimiento" title="Borrar">✕</button></div>`;
  }).join("");
  v.innerHTML = `<button class="link pvback" data-a="stback">‹ Personal</button>
    <div class="pvhd"><span class="pvav big" style="background:${pvCol(w.name)}">${esc(pvIni(w.name))}</span>
      <div class="pvchn"><h1>${esc(w.name)}</h1><p>${[w.role ? esc(w.role) : "", stSueldo(w), w.phone ? esc(w.phone) : ""].filter(Boolean).join(" · ") || "Sin cargo ni sueldo"}</p></div>
      <button class="btn sec sm pved" data-a="stedit" data-id="${w.id}" aria-label="Editar trabajador">${svg("edit", "bi")}<span>Editar</span></button></div>
    <div class="card pvtop"><div class="pvdebe ${p > 0 ? "owe" : "ok"}"><small>${p > 0 ? "Adelantos por descontar" : "Sin adelantos"}</small><b class="num">${money(p)}</b></div>
      <div class="pvtacts"><button class="pvb abo" data-a="stadv" data-id="${w.id}">${pvI("abono")}Adelanto</button><button class="pvb pay" data-a="stpay" data-id="${w.id}">${pvI("pay")}Pagar sueldo</button></div></div>
    <div class="card pvlist">${list || `<div class="pvvac"><b>Todavía no hay pagos</b><span>Cuando le des un adelanto toca «Adelanto». Cuando le pagues, toca «Pagar sueldo»: se le descuentan los adelantos.</span></div>`}</div>`;
}
function staffForm(id) {
  const w = id ? staff(id) : { name: "", role: "", phone: "", pay: "", per: "mes" };
  openModal(`<h2>${id ? "Editar trabajador" : "Nuevo trabajador"}</h2>
    <label class="fld"><span>Nombre</span><input class="inp" id="wf-name" value="${esc(w.name)}" maxlength="50" placeholder="Ej: Rosa Quispe" autofocus></label>
    <label class="fld"><span>Cargo (opcional)</span><input class="inp" id="wf-role" value="${esc(w.role || "")}" maxlength="30" placeholder="Ej: Cajera, reponedor, ayudante"></label>
    <div class="stfrow"><label class="fld"><span>Sueldo S/ (opcional)</span><input class="inp num" id="wf-pay" inputmode="decimal" value="${w.pay > 0 ? r2(w.pay).toFixed(2) : ""}" placeholder="0.00"></label>
      <label class="fld"><span>Se le paga por</span><select class="inp" id="wf-per">${ST_PER_OPT.map(([k, t]) => `<option value="${k}"${(w.per || "mes") === k ? " selected" : ""}>${t}</option>`).join("")}</select></label></div>
    <label class="fld"><span>Celular (opcional)</span><input class="inp" id="wf-phone" value="${esc(w.phone || "")}" inputmode="tel" maxlength="20"></label>
    <p class="muted sm" style="margin:-4px 0 12px">El sueldo es para tenerlo a la mano: le pagas cuando quieras y cambias el monto al pagar.</p>
    <div class="btns h"><button class="btn sec" data-a="close">Cancelar</button><button class="btn" data-enter data-a="stsave" data-id="${id || ""}">Guardar</button></div>
    ${id ? `<button class="link" data-a="strm" data-id="${id}" style="width:100%;color:var(--red)">Eliminar trabajador</button>` : ""}`);
}
// Medios: los mismos de Pagar a un proveedor (con «Caja central» para la plata que no sale de esta caja).
const ST_SRC = ["efectivo", "central", "yape", "plin", "transferencia"];
const ST_SUB = { efectivo: "Sale del cajón: baja el «debe haber»", central: "Plata de la mañana, caja fuerte o tu bolsillo. No toca esta caja" };
const stSrcHtml = () => `<div class="splbl spx">¿De dónde sale la plata?</div><div class="methods spm" id="spm">${ST_SRC.map((m) => `<button class="mth ${m === "efectivo" ? "on" : ""}" data-a="spm" data-m="${m}"><i class="pmi m-${m} spx" aria-hidden="true"></i><span>${METHODS[m]}${m === "efectivo" ? `<i class="spx"> de esta caja</i>` : ""}${ST_SUB[m] ? `<small class="spx">${ST_SUB[m]}</small>` : ""}</span></button>`).join("")}</div><p class="muted sm spo" style="margin:-4px 0 10px">Si es efectivo, sale de la caja. Con «Caja central» no toca esta caja.</p>`;
const stWho = (w, p) => `<div class="spwho spx"><i style="background:${pvCol(w.name)}">${esc(pvIni(w.name))}</i><div><b>${esc(w.name)}</b><small>${[w.role ? esc(w.role) : "", w.pay > 0 ? "sueldo " + stSueldo(w) : ""].filter(Boolean).join(" · ") || "Personal"}</small></div>${p > 0 ? `<p><small>Adelantos</small><b>${money(p)}</b></p>` : ""}</div>`;
function staffMoney(kind, id) {
  const w = staff(id); if (!w) return; const p = stPend(w), pago = kind === "pago";
  ui.sp = { st: true, id, kind, m: "efectivo", p };
  const bruto = w.pay > 0 ? r2(w.pay) : 0, desc = pago ? Math.min(p, bruto || p) : 0;
  openModal(`<div class="sphd spx"><b>${pago ? "Pago de sueldo" : "Adelanto"}</b><span>${pago ? "Pagar" : "Vale"}</span><button class="sphx" data-a="close">Cerrar <kbd>Esc</kbd></button></div>
    <h2 class="spo">${pago ? "Pagar sueldo" : "Adelanto"}</h2><p class="muted spo" style="margin-bottom:12px">${esc(w.name)}${p > 0 ? ` · adelantos por descontar <b>${money(p)}</b>` : ""}</p>
    ${stWho(w, p)}
    <div class="spbd">${pago ? `<div class="pyrows">
      <label class="fld pyr"><span>Sueldo<small>lo que le toca (puedes cambiarlo)</small></span><span class="pyin"><i class="spx">S/</i><input class="inp num" id="spa" inputmode="decimal" placeholder="0.00" autocomplete="off" autofocus value="${bruto ? bruto.toFixed(2) : ""}"></span></label>
      <label class="fld pyr dsc"><span>− Descontar adelantos<small>${p > 0 ? `tiene ${money(p)} en adelantos` : "no tiene adelantos"}</small></span><span class="pyin"><i class="spx">− S/</i><input class="inp num" id="std" inputmode="decimal" placeholder="0.00" autocomplete="off" value="${desc > 0 ? desc.toFixed(2) : ""}"${p > 0 ? "" : " disabled"}></span></label>
      <div class="pyt"><span>Le pagas</span><b class="num" id="stn">${money(r2(Math.max(0, bruto - desc)))}</b></div></div>`
      : `<div class="spaw"><label class="fld"><span>Monto<i class="spo"> (S/)</i><i class="spx"> del adelanto</i></span><input class="inp num big" id="spa" inputmode="decimal" placeholder="0.00" autocomplete="off" autofocus></label><i class="spcur spx" aria-hidden="true">S/</i></div>
      <p class="sprest spx" id="sprest" aria-live="polite"></p>`}
    ${stSrcHtml()}
    <label class="fld"><span>Nota (opcional)</span><input class="inp" id="spn" maxlength="50" placeholder="${pago ? "Ej: sueldo de noviembre" : "Ej: para pasajes"}"></label></div>
    <div class="btns h"><button class="btn sec" data-a="close">Cancelar<kbd class="spx">Esc</kbd></button><button class="btn" data-enter data-a="stok">${pago ? "Registrar pago" : "Registrar adelanto"}<span class="spx" id="spamt"></span><kbd class="spx">Enter</kbd></button></div>`, "spay stpay");
  ["spa", "std"].forEach((k) => { const i = $("#" + k); if (i) i.oninput = stUpd; });
  stUpd();
  setTimeout(() => { const i = $("#spa"); if (i && i.value) i.select(); }, 0);
}
// Lo que se le paga, al toque: sueldo − adelantos (sin pasar de los adelantos que tiene ni del sueldo).
function stCalc() {
  const p = ui.sp || {}, a = r2(num(($("#spa") || {}).value || "")) || 0;
  if (p.kind !== "pago") return { a, neto: a, desc: 0 };
  const d = Math.min(r2(num(($("#std") || {}).value || "")) || 0, p.p || 0, a);
  return { a, desc: Math.max(0, d), neto: r2(Math.max(0, a - Math.max(0, d))) };
}
function stUpd() {
  const p = ui.sp; if (!p || !p.st) return; const c = stCalc(), am = $("#spamt"), n = $("#stn"), r = $("#sprest");
  if (n) n.textContent = money(c.neto);
  if (am) am.textContent = c.neto > 0 ? " " + money(c.neto) : "";
  if (r) r.innerHTML = c.a > 0 ? `Se le descontará del sueldo · adelantos: <b>${money(r2((p.p || 0) + c.a))}</b>` : "";
}
act({
  stback: () => { ui.st = null; render(); },
  stopen: (el) => { ui.st = el.dataset.id; render(); mkTop(); },
  stnew: () => staffForm(""),
  stedit: (el) => staffForm(el.dataset.id),
  stsave: (el) => {
    const g = (k) => ($("#wf-" + k) || { value: "" }).value.trim(), name = g("name"), id = el.dataset.id, pay = r2(num(g("pay"))) || 0;
    if (!name) return toast("Escribe el nombre");
    if (DB.staff.some((x) => x.id !== id && x.name.toLowerCase() === name.toLowerCase())) return toast("Ya tienes un trabajador con ese nombre");
    const per = ST_PER[g("per")] ? g("per") : "mes";
    let w = id ? staff(id) : null;
    if (w) Object.assign(w, { name, role: g("role"), phone: g("phone"), pay, per }); else { w = { id: uid(), name, role: g("role"), phone: g("phone"), pay, per, t: Date.now() }; DB.staff.push(w); log("Trabajador agregado", name); }
    save(); toast("Trabajador guardado"); closeModal(); ui.st = w.id; render();
  },
  strm: (el) => { const w = staff(el.dataset.id); if (!w) return; const n = DB.stm.filter((x) => x.wid === w.id).length;
    confirmBox(`¿Eliminar a ${w.name}?`, "Eliminar", () => { DB.staff = DB.staff.filter((x) => x !== w); DB.stm = DB.stm.filter((x) => x.wid !== w.id); log("Trabajador eliminado", w.name); save(); ui.st = null; toast("Trabajador eliminado"); render(); }, true, n ? `Se borran también sus ${n} pagos y adelantos. Lo que salió de la caja no vuelve.` : ""); },
  stadv: (el) => staffMoney("adelanto", el.dataset.id),
  stpay: (el) => staffMoney("pago", el.dataset.id),
  stok: () => {
    const p = ui.sp; if (!p || !p.st) return; const w = staff(p.id); if (!w) return;
    const c = stCalc(), pago = p.kind === "pago";
    if (pago ? !(c.a > 0) : !(c.neto > 0)) return toast(pago ? "Escribe el sueldo" : "Escribe un monto mayor a 0");
    if (c.neto > 0 && p.m === "efectivo" && !can("caja")) return toast("Tu usuario no puede sacar dinero de la caja");
    const note = ($("#spn").value || "").trim(), u = me();
    const e = { id: uid(), wid: w.id, t: Date.now(), date: dkey(), type: p.kind, amt: c.neto, note, m: c.neto > 0 ? p.m : "", u: u ? u.id : "", un: u ? u.name : "" };
    if (pago) Object.assign(e, { bruto: c.a, desc: c.desc });
    if (c.neto > 0 && p.m !== "central") { const mv = addMove("personal", c.neto, `${w.name} · ${pago ? "sueldo" : "adelanto"}${note ? " · " + note : ""}`, { m: p.m, staff: w.id }); e.mv = mv.id; }
    DB.stm.push(e); log(pago ? "Pago al personal" : "Adelanto al personal", `${w.name} ${money(c.neto)}${pago && c.desc ? ` (sueldo ${money(c.a)} − adelantos ${money(c.desc)})` : ""}`); save();
    if (ui.st === w.id) ui.stNew = e.id;
    ui.sp = null; closeModal(); toast(pago ? `Pagado: ${money(c.neto)} a ${w.name}` : `Adelanto anotado: ${money(c.neto)}`); render();
  },
  stmdel: (el) => { const x = DB.stm.find((y) => y.id === el.dataset.id); if (!x) return; const w = staff(x.wid);
    need("cierre", () => confirmBox(`¿Borrar este ${x.type === "pago" ? "pago" : "adelanto"}?`, "Borrar", () => {
      DB.stm = DB.stm.filter((y) => y !== x);
      if (x.mv) { const m = DB.moves.find((y) => y.id === x.mv); if (m) { DB.moves = DB.moves.filter((y) => y !== m); save(m.date); } }
      log("Pago al personal borrado", `${w ? w.name : ""} ${money(x.amt)}`); save(); render();
    }, true, x.mv ? "Si fue en efectivo, el dinero vuelve a la caja." : ""));
  }
});
