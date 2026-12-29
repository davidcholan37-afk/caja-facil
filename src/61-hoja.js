/* ===================== 61 · HOJA DEL DÍA: pasar la hoja de papel a la caja, con el cuadre en vivo y pistas ===================== */
// David, 22 dic 2026: algunos cajeros todavía anotan en una hoja (ventas, retiros, pagos a proveedores, fiados) y él la pasa en la
// noche. Antes eran 4 pantallas distintas; aquí es una sola con las mismas 4 casillas, en el mismo orden y con el mismo número que
// la hoja. Se escribe todo con Enter, al costado se ve al toque cuánto debe haber en el cajón y nada se guarda hasta «Registrar».
// Mientras tanto queda en este equipo (localStorage `cf-hoja`), así no se pierde si se cierra la caja a media hoja.
const HJ_KEY = "cf-hoja";
const HJ_SEC = { v: ["1", "Ventas", "Venta total de la hoja"], r: ["2", "Retiros", "Lo que salió de la caja"], p: ["3", "Proveedores", "Pagos a proveedores"], f: ["4", "Fiados", "Se llevaron sin pagar"] };
const HJ_ORD = ["v", "r", "p", "f"];
const HJ_CAMPOS = { v: ["h", "a", "m"], r: ["h", "d", "q", "a"], p: ["h", "n", "d", "a", "m"], f: ["h", "n", "d", "a"] };
const HJ_MED = { v: [["efectivo", "E", "Efectivo"], ["yape", "Y", "Yape"]], p: [["efectivo", "E", "Efectivo de esta caja"], ["central", "CC", "Caja central"], ["yape", "Y", "Yape"], ["transferencia", "T", "Transferencia"]] };
// La letra que se aprieta: la primera (C = caja central, que en la hoja de papel va al lado de «Mi caja» y «Yape»; David, 28 dic 2026).
const hjLetra = (s, k) => (HJ_MED[s] || []).find((o) => o[1][0].toLowerCase() === String(k).toLowerCase());
const hjFila = (s) => ({ h: "", n: "", id: "", d: "", q: "", a: "", m: s === "v" || s === "p" ? "efectivo" : "", t: "", ab: false });
const hjVacia = (x) => !x.h && !x.n && !x.d && !x.q && !x.a;
const hjNoche = () => { const n = +DB.cfg.hojaN; return n >= 15 && n <= 23 ? n : 19; }; // desde qué hora es «noche»
// «330» = 3:30 p. m., «1530», «8» = 8 p. m., «9a» = 9 a. m. Sin a/p se toma la tarde o la noche, menos los proveedores de 6 a 11, que
// vienen en la mañana (`s` = "p"). Devuelve minutos del día o null.
function hjHora(txt, s) {
  const m = String(txt || "").trim().toLowerCase().match(/^(\d{1,2}?)(?:[:.\s]?(\d{2}))?\s*(?:([ap])\.?\s*m?\.?)?$/); if (!m) return null;
  let h = +m[1]; const mi = +(m[2] || 0); if (h > 23 || mi > 59) return null;
  if (m[3] === "a") h = h === 12 ? 0 : h; else if (m[3] === "p") h = h < 12 ? h + 12 : h; else if (h >= 1 && h <= 11 && !(s === "p" && h >= 6)) h += 12;
  return h * 60 + mi;
}
const hjHoraTxt = (min) => { const h = Math.floor(min / 60), m = min % 60; return `${h % 12 || 12}:${pad(m)} ${h < 12 ? "a. m." : "p. m."}`; };
const hjTurno = (x) => { if (x.t) return x.t; const m = hjHora(x.h); return m == null ? "T" : m > hjNoche() * 60 + 30 || m < 300 ? "N" : "T"; }; // media hora de más: el total de la tarde se anota al cambiar de turno
const hjMonto = (x) => Math.max(0, r2(num(x.a)));

/* ---------- caja a la que va la hoja ---------- */
const hjCajas = (k) => DB.shifts.filter((s) => s.d0 === k || (!s.t1 && k === dkey())).sort((a, b) => a.t0 - b.t0);
function hjCajaDef(k) { const l = hjCajas(k), mia = curShift(); return (mia && l.includes(mia) ? mia : l.find((s) => !s.t1) || l[l.length - 1] || {}).id || ""; }
// Solo lo que entra o sale del cajón en efectivo, por tipo (en `shiftSummary` proveedores, gastos… van con todos los medios).
function cashBy(sh) {
  const o = { ventas: 0, abono: 0, ingreso: 0, proveedor: 0, personal: 0, gasto: 0, retiro: 0, devolucion: 0, anulacion: 0 };
  shiftSales(sh).forEach((s) => paysOf(s).forEach((p) => { if (p.m === "efectivo") o.ventas += p.amt; }));
  DB.moves.forEach((m) => { if (m.shift === sh.id && m.type in o && cashEffect(m)) o[m.type] += m.amount; });
  Object.keys(o).forEach((k) => { o[k] = r2(o[k]); }); return o;
}
// Las líneas de «Debe haber», ya con su signo. Suman justo `shiftSummary(sh).expected`.
function cuentaCaja(sh) {
  const C = cashBy(sh), L = [["Sencillo inicial", r2(sh.open || 0), 1, "open"], ["Ventas en efectivo", C.ventas, 1, "ventas"]];
  [["abono", "Cobros de deudas", 1], ["ingreso", "Otros ingresos", 1], ["proveedor", "Proveedores", -1], ["personal", "Personal", -1], ["gasto", "Gastos", -1], ["retiro", "Retiros", -1]].forEach(([k, t, s]) => { if (C[k]) L.push([t, C[k], s, k]); });
  if (C.devolucion || C.anulacion) L.push(["Devoluciones y anuladas", r2(C.devolucion + C.anulacion), -1, "devolucion"]);
  return L;
}

/* ---------- borrador en este equipo ---------- */
// Uno por día y por tienda: {sid, d: {"2026-12-22": {sh, sec, rows, cont, yape, vm, vmm}}}. Lo vacío no se guarda.
function hjLee() { let o = null; try { o = JSON.parse(localStorage.getItem(HJ_KEY) || "null"); } catch (e) {} return o && o.sid === DB.biz.sid && o.d ? o : { sid: DB.biz.sid, d: {} }; }
function hjPon(k, v) {
  const o = hjLee(); if (v) o.d[k] = v; else if (!o.d[k]) return; else delete o.d[k];
  Object.keys(o.d).sort().slice(0, -10).forEach((x) => { delete o.d[x]; });
  try { localStorage.setItem(HJ_KEY, JSON.stringify(o)); } catch (e) {}
}
const hjCuantas = (rows) => HJ_ORD.reduce((a, s) => a + (rows[s] || []).filter((x) => !hjVacia(x)).length, 0);
function hjGuarda() { const H = ui.hj; if (!H || H.ok) return; hjPon(H.k, hjCuantas(H.rows) ? { sh: H.sh, sec: H.sec, rows: H.rows, cont: H.cont, yape: H.yape, vm: H.vm, vmm: H.vmm } : null); }
function hjBorrador(k) { const o = hjLee().d[k], n = o && o.rows ? hjCuantas(o.rows) : 0; return n ? Object.assign(o, { n }) : null; }
// Lo que ya se pasó ese día: cuántas anotaciones y a qué hora (cada registro lleva `hoja` = hora en que se pasó).
function hojaInfo(k) {
  let n = 0, t = 0; const ve = (x) => { if (x.hoja && x.date === k) { n++; if (x.hoja > t) t = x.hoja; } };
  DB.sales.forEach((s) => { if (!s.void) ve(s); }); DB.sm.forEach(ve); DB.moves.forEach((m) => { if (!m.sup) ve(m); });
  return n ? { n, t } : null;
}
// Días cuyas ventas ya se archivaron: sin ellas, volver a calcular la caja y el Z borraría lo que se guardó al cerrar (Codex, 23 dic 2026).
const hjArchivado = (k) => (DB.archive || []).some((a) => a.m >= mOf(k));
const HJ_ARCH = "Las ventas de ese mes ya se archivaron: no se puede pasar la hoja";
function hojaAbrir() {
  if (REM) return toast("La hoja se pasa en la caja de la tienda, porque registra ventas", true);
  // Pasada la medianoche con la caja de ayer abierta, la hoja es de ayer.
  const ay = ui.date === dkey() && !DB.shifts.some((s) => s.d0 === ui.date) && openShifts().sort((a, b) => b.t0 - a.t0)[0]; if (ay) ui.date = ay.d0;
  const k = ui.date;
  if (isLocked(k)) return toast("Ese mes ya está cerrado: no se puede pasar la hoja", true);
  if (hjArchivado(k)) return toast(HJ_ARCH, true);
  if (!hjCajas(k).length) { if (k !== dkey()) return toast("Ese día nadie abrió caja. Elige otro día.", true); if (!curShift()) autoShift(); }
  const b = hjBorrador(k);
  ui.hj = b ? { k, sh: hjCajas(k).some((s) => s.id === b.sh) ? b.sh : hjCajaDef(k), sec: b.sec || "v", rows: b.rows, cont: b.cont || "", yape: b.yape || "", vm: b.vm || {}, vmm: b.vmm || {} }
    : { k, sh: hjCajaDef(k), sec: "v", rows: { v: [], r: [], p: [], f: [] }, cont: "", yape: "", vm: {}, vmm: {} };
  HJ_ORD.forEach((s) => { const l = ui.hj.rows[s] || (ui.hj.rows[s] = []); if (!l.length || !hjVacia(l[l.length - 1])) l.push(hjFila(s)); });
  render(); mkTop();
  if (DESK()) hjFoco(ui.hj.sec, ui.hj.rows[ui.hj.sec].length - 1, "h");
}

/* ---------- cuentas ---------- */
const hjCaja = () => DB.shifts.find((s) => s.id === ui.hj.sh);
// Hasta qué minuto lo vendido es de la tarde: el corte de la noche o, si el total de la tarde se anotó después (7:15), esa hora.
// Sin esto, lo vendido de 7:00 a 7:15 quedaba en la noche y la hoja de la tarde lo sumaba otra vez (Codex, 23 dic 2026).
const hjCorteT = () => ui.hj.rows.v.reduce((a, x) => { const m = hjMonto(x) > 0 && hjTurno(x) === "T" ? hjHora(x.h) : null; return m != null && m >= a ? m + 1 : a; }, hjNoche() * 60);
// Ventas y movimientos del día de la hoja, y su Yape. La noche termina en la madrugada: lo de 12 a 5 a. m. es del día en que se abrió
// esa caja, no del día del calendario.
function hjDia(k) {
  const sig = addD(k, 1), dia = new Map(DB.shifts.map((s) => [s.id, s.d0])), madr = (x) => new Date(x.t).getHours() < 5;
  const del = (x) => (x.date === k ? !(madr(x) && dia.get(x.shift) < k) : x.date === sig && madr(x) && dia.get(x.shift) === k);
  const sales = DB.sales.filter((s) => !s.void && del(s)), mv = DB.moves.filter(del);
  return { sales, mv, yape: r2((sumPays(sales).yape || 0) + mv.reduce((a, m) => a + (m.type === "yape" ? m.amount : 0), 0)) };
}
// Lo que ya tiene la caja ese día (no cambia mientras se escribe): se recuerda por `DBV`.
function hjBase() {
  const H = ui.hj, corte = hjCorteT(), key = DBV + "|" + H.k + "|" + H.sh + "|" + corte; if (H._b && H._b.key === key) return H._b;
  const sh = hjCaja(), { sales, mv, yape } = hjDia(H.k);
  // s = del turno, man = de la mañana, mia = de esta caja (en la tarde, desde que abrió), otra = del turno en otra caja; de eso, E = en efectivo e Y = con Yape.
  const cero = () => ({ n: 0, y: 0, s: 0, man: 0, mia: 0, otra: 0, E: { s: 0, man: 0, mia: 0, otra: 0 }, Y: { s: 0, man: 0, mia: 0, otra: 0 } }), ya = { T: cero(), N: cero() };
  const pon = (x, a, ef, yp, q) => {
    if (!a || x.hoja) return; const d = new Date(x.t), m = d.getHours() * 60 + d.getMinutes(), o = ya[m >= corte || m < 300 ? "N" : "T"], su = (f) => { o[f] = r2(o[f] + a); o.E[f] = r2(o.E[f] + ef); o.Y[f] = r2(o.Y[f] + yp); };
    if (x.shift === sh.id) su("mia");
    if (m >= 300 && m < 720) return su("man"); // la mañana va aparte: puede estar o no en el total de la tarde
    o[q]++; su("s"); if (x.shift !== sh.id) su("otra");
  };
  const pag = (s, f) => r2(paysOf(s).reduce((x, p) => x + (f(p.m) ? p.amt : 0), 0));
  sales.forEach((s) => pon(s, pag(s, (m) => m !== "credito" && m !== "puntos"), pag(s, (m) => m === "efectivo"), pag(s, (m) => m === "yape"), "n"));
  mv.forEach((m) => { if (m.type === "yape") pon(m, m.amount, 0, m.amount, "y"); }); // «Anotar Yapes» también es venta del turno (Codex, 23 dic 2026)
  return (H._b = { key, sh, lin: cuentaCaja(sh), exp: shiftSummary(sh).expected, yape, ya, sales, sm: DB.sm.filter((x) => x.date === H.k && x.type !== "deuda"), mv });
}
// Ventas de un turno: lo escrito, lo que ya tiene la caja y cuánto se va a sumar. Si la caja ya tiene ventas de ese turno hay que
// decir si la hoja es el total (se suma solo lo que falta) o son ventas aparte (se suma todo): nunca se decide solo. Si hubo ventas
// en la mañana o en otra caja, también se pregunta qué incluye ese total (`ops`: [clave, texto, lo que ya está]) (Codex, 23 dic 2026).
function hjTurnoCalc(w) {
  const H = ui.hj, B = hjBase(), rows = H.rows.v.filter((x) => hjMonto(x) > 0 && hjTurno(x) === w), hoja = r2(rows.reduce((a, x) => a + hjMonto(x), 0)), ya = B.ya[w];
  const E = ya.E, Y = ya.Y, ops = []; // [clave, texto, lo que ya está, de eso en efectivo, de eso con Yape]
  if (ya.s > 0) ops.push(["falta", `El total de la ${w === "T" ? "tarde" : "noche"}`, ya.s, E.s, Y.s]); if (ya.man > 0) ops.push(["dia", "El total desde la mañana", r2(ya.s + ya.man), r2(E.s + E.man), r2(Y.s + Y.man)]);
  if (ya.mia > 0 && !ops.some((o) => o[2] === ya.mia && o[3] === E.mia && o[4] === Y.mia)) ops.push(["mia", `El total de la caja de ${B.sh.un}`, ya.mia, E.mia, Y.mia]);
  const de = (q) => r2(rows.filter((x) => x.m === q).reduce((a, x) => a + hjMonto(x), 0)), hE = de("efectivo"), hY = de("yape"), dos = hE > 0 && hY > 0, m = H.vmm[w] || "efectivo", pos = (n) => Math.max(0, r2(n));
  // Lo que falta sumar. Si la hoja separa efectivo y Yape, cada uno por su lado (la tarjeta no está en la hoja: no se cuenta); si es
  // un solo total, todo con el medio que se elija. Si la caja ya tiene más que la hoja en un medio, eso se descuenta del otro,
  // para que el turno quede en lo que dice la hoja, y se avisa: casi siempre es una venta con el medio equivocado.
  const resta = (o) => {
    if (!dos) { const f = pos(hoja - o[2]); return { ef: m === "efectivo" ? f : 0, yp: m === "yape" ? f : 0, mas: pos(o[2] - hoja), en: "" }; }
    const xE = pos(o[3] - hE), xY = pos(o[4] - hY), en = xE ? "en efectivo" : xY ? "con Yape" : "";
    return { ef: pos(hE - o[3] - xY), yp: pos(hY - o[4] - xE), mas: xE && xY ? r2(xE + xY) : xE || xY, en: xE && xY ? "" : en };
  };
  const v = H.vm[w] || "", op = ops.find((o) => o[0] === v), duda = hoja > 0 && ops.length > 0, modo = duda ? (op ? "falta" : v === "todo" ? "todo" : "") : "todo";
  const S = modo === "falta" ? resta(op) : modo === "todo" ? { ef: hE, yp: hY } : { ef: 0, yp: 0 };
  const mas = modo === "falta" && S.mas > 0.05 ? `En la ${w === "T" ? "tarde" : "noche"} la caja ya tiene ${money(S.mas)} más${S.en ? " " + S.en : ""} que la hoja${S.en ? ": puede ser una venta con el medio de pago equivocado" : ""}` : "";
  return { w, rows, hoja, ya, ops, v: modo ? v : "", duda, modo, dos, resta, falta: modo === "falta" ? r2(S.ef + S.yp) : 0, m, ef: S.ef, yp: S.yp, mas };
}
function hjCalc() {
  const H = ui.hj, B = hjBase(), T = hjTurnoCalc("T"), N = hjTurnoCalc("N");
  const tot = (s, f) => r2(H.rows[s].reduce((a, x) => a + (f && !f(x) ? 0 : hjMonto(x)), 0));
  const ve = r2(T.ef + N.ef), vy = r2(T.yp + N.yp), pr = tot("p", (x) => x.m === "efectivo"), re = tot("r");
  const exp = r2(B.exp + ve - pr - re), conT = String(H.cont).trim() !== "", cont = conT ? r2(num(H.cont)) : null, yaT = String(H.yape).trim() !== "";
  const ys = r2(B.yape + vy);
  return { B, T, N, ve, vy, pr, re, exp, cont, diff: conT ? r2(cont - exp) : null, ys, yd: yaT ? r2(num(H.yape) - ys) : null, tot: { v: r2(T.hoja + N.hoja), r: re, p: tot("p"), f: tot("f") } };
}
// Lo que falta o parece repetido en cada fila: {e: error que no deja registrar, w: aviso}.
function hjRevisa(s, x) {
  if (hjVacia(x)) return null;
  const a = hjMonto(x), B = hjBase(), H = ui.hj;
  if (x.h && hjHora(x.h, s) == null) return { e: "La hora no se entiende. Ej: 3:30", f: "h" };
  if (!(a > 0)) return { e: "Falta el monto", f: "a" };
  if ((s === "p" || s === "f") && !x.n.trim()) return { e: s === "p" ? "Falta el proveedor" : "Falta el cliente", f: "n" };
  const igual = (n) => Math.abs(n - a) < 0.005;
  if (s === "p" && x.id) { const l = B.sm.filter((y) => y.sid === x.id), r = l.find((y) => igual(l.reduce((q, z) => q + (z.t === y.t ? z.amt : 0), 0))); if (r) return { w: `Ya está en la caja: ${money(a)} a las ${hhmm(r.t)}` }; }
  if (s === "r") { const r = B.mv.find((m) => (m.type === "retiro" || m.type === "gasto") && igual(m.amount)); if (r) return { w: `Hay un ${r.type} igual a las ${hhmm(r.t)}` }; }
  if (s === "f" && x.id) { const r = B.sales.find((v) => v.client === x.id && igual(v.total) && paysOf(v).some((p) => p.m === "credito")); if (r) return { w: `Ya está fiado en la caja a las ${hhmm(r.t)}` }; }
  if (s !== "v" && H.rows[s].some((y) => y !== x && !hjVacia(y) && igual(hjMonto(y)) && norm(y.n + y.d) === norm(x.n + x.d) && y.h === x.h)) return { w: "Está dos veces en la hoja" };
  return null;
}
function hjEstado() {
  const H = ui.hj; let n = 0; const err = [], av = [];
  HJ_ORD.forEach((s) => H.rows[s].forEach((x, i) => { if (hjVacia(x)) return; n++; const r = hjRevisa(s, x); if (r) (r.e ? err : av).push({ s, i, f: r.f, t: r.e || r.w }); }));
  ["T", "N"].forEach((w) => { const c = hjTurnoCalc(w); if (c.duda && !c.modo) err.push({ s: "v", w, t: `Responde lo de la ${w === "T" ? "tarde" : "noche"}` }); if (c.mas) av.push({ s: "v", w, mas: 1, t: c.mas }); });
  return { n, err, av };
}

/* ---------- pistas: por qué no cuadra ---------- */
// Lo primero que se revisa en las cajas de EE. UU. cuando un cajón no cuadra: contar otra vez, y buscar ventas con el medio de pago
// equivocado, pagos sin anotar, el sencillo y números volteados (54 por 45). Aquí la caja lo busca sola en lo del día.
// `diff` = contado − debe haber; `yd` = Yape del celular − Yape de la caja (o null); `rows` = filas de la hoja (opcional).
function cajaPistas({ diff, yd, k, sh, rows }) {
  const F = Math.abs(diff), P = []; if (!(F >= 0.05)) return P;
  const casi = (a) => Math.abs(a - F) <= 0.1, sales = DB.sales.filter((s) => s.date === k && !s.void && (!sh || s.shift === sh.id));
  const una = (m) => sales.filter((s) => { const p = paysOf(s); return p.length === 1 && p[0].m === m && Math.abs(s.total - F) < 0.005; });
  if (diff < 0) {
    if (yd != null && yd > 0.05) P.push(casi(yd) ? { s: 1, t: `En Yape hay ${money(yd)} de más: justo lo que falta en el cajón. Lo más probable: ventas con Yape marcadas como Efectivo.` } : { s: 1, t: `En Yape hay ${money(yd)} de más. Ventas con Yape marcadas como Efectivo explican ${yd >= F ? "todo" : "una parte"}.` });
    const v = una("efectivo"); if (v.length) P.push({ t: `La venta de ${money(F)} de las ${hhmm(v[v.length - 1].t)} está en Efectivo. ¿Fue con Yape?`, id: v[v.length - 1].id });
    const y = DB.moves.find((m) => m.date === k && m.type === "proveedor" && m.m && m.m !== "efectivo" && Math.abs(m.amount - F) < 0.005);
    if (y) P.push({ t: `El pago de ${money(F)} a ${esc(y.note || "un proveedor")} está con ${METHODS[y.m]}. ¿Salió del cajón?` });
  } else {
    if (sh && !(sh.open > 0)) P.push({ s: 1, t: "La caja abrió con S/ 0.00. Si había sencillo en el cajón, anótalo y vuelve a mirar." });
    if (yd != null && yd < -0.05) P.push({ s: casi(-yd) ? 1 : 0, t: `En Yape faltan ${money(-yd)}. Ventas en efectivo se marcaron como Yape.` });
    const v = una("yape"); if (v.length) P.push({ t: `La venta de ${money(F)} de las ${hhmm(v[v.length - 1].t)} está en Yape. ¿Pagó en efectivo?`, id: v[v.length - 1].id });
    const g = DB.moves.filter((m) => m.date === k && cashEffect(m) < 0 && Math.abs(m.amount - F) < 0.005 && (!sh || m.shift === sh.id));
    if (g.length > 1) P.push({ s: 1, t: `Hay ${g.length} salidas de ${money(F)} (${hhmm(g[0].t)} y ${hhmm(g[1].t)}). Una puede estar repetida.` });
  }
  // Una fila de la hoja de justo ese monto, con el medio de pago equivocado.
  const ig = (rows || []).find((x) => Math.abs(x.a - F) < 0.005 && x.sg === (diff < 0 ? 1 : -1));
  if (ig) P.push({ t: diff < 0 ? `En la hoja hay una venta de ${money(F)} en efectivo. ¿Fue con Yape?` : `En la hoja, ${money(F)} de ${esc(ig.n)} salió en efectivo. ¿Se pagó con Yape?` });
  // Dos cifras volteadas al escribir: la diferencia es justo lo que cambia (S/ 54 por S/ 45 = 9).
  const lista = (rows || []).concat(rows ? [] : DB.moves.filter((m) => m.date === k && cashEffect(m) && (!sh || m.shift === sh.id)).map((m) => ({ a: m.amount, n: m.note || (MOVE[m.type] || [""])[0], sg: cashEffect(m) < 0 ? -1 : 1 })));
  for (const x of lista) {
    const c = String(Math.round(x.a * 100)); let ok = null;
    for (let i = 0; i < c.length - 1 && ok == null; i++) { if (c[i] === c[i + 1]) continue; const b = +(c.slice(0, i) + c[i + 1] + c[i] + c.slice(i + 2)) / 100; if (b > 0 && Math.abs(r2((b - x.a) * x.sg) - diff) < 0.005) ok = b; }
    if (ok != null) { P.push({ t: `¿${money(x.a)}${x.n ? ` de ${esc(x.n)}` : ""} no era ${money(ok)}? Con esas dos cifras al revés, cuadra.` }); break; }
  }
  if (P.length < 3) P.push({ t: diff < 0 ? `Cuenta otra vez. Si sigue faltando, busca un pago o retiro de ${money(F)} sin anotar.` : `Cuenta otra vez. Si sigue sobrando, busca una venta de ${money(F)} sin registrar.` });
  return P.slice(0, 4);
}
const pistasHtml = (P) => P.map((p) => `<li class="${p.s ? "s" : ""}">${p.t}${p.id ? ` <button class="hjl" data-a="hjventa" data-id="${p.id}">Ver venta</button>` : ""}</li>`).join("");

/* ---------- pantalla ---------- */
const hjId = (s, i, f) => `hj-${s}-${i}-${f}`;
// Al toque (sin esperar): si se escribe rápido, el siguiente número ya cae en la casilla nueva.
function hjFoco(s, i, f) { const e = document.getElementById(hjId(s, i, f)); if (e) { e.focus(); if (e.select && e.value) e.select(); } }
const hjCirc = (s, i, f, ops, val) => `<span class="hjo" id="${hjId(s, i, f)}" tabindex="0" role="radiogroup" aria-label="${f === "m" ? (s === "p" ? "De dónde salió la plata" : "Con qué pagó") : "Turno"}">${ops.map(([v, l, n]) => `<button type="button" tabindex="-1" role="radio" aria-checked="${v === val}" class="${v === val ? "on" : ""} o-${v}" data-a="hjcirc" data-s="${s}" data-i="${i}" data-f="${f}" data-v="${v}" title="${n}" aria-label="${n}">${l}</button>`).join("")}</span>`;
function hjFilaHtml(s, i) {
  const x = ui.hj.rows[s][i], inp = (f, ph, cls = "", mode = "") => `<input class="hji ${cls}" id="${hjId(s, i, f)}" data-s="${s}" data-i="${i}" data-f="${f}" value="${esc(x[f])}" placeholder="${ph}" autocomplete="off" enterkeyhint="next" maxlength="${f === "a" ? 9 : 50}"${mode ? ` inputmode="${mode}"` : ""} aria-label="${{ h: "Hora", a: "Monto", n: s === "p" ? "Proveedor" : "Cliente", d: s === "r" ? "Motivo" : s === "p" ? "Qué entregó o número de factura" : "Qué se llevó", q: "Quién lo sacó" }[f]}">`;
  const nom = () => `<span class="hjn">${inp("n", s === "p" ? "Proveedor" : "Cliente")}</span>`;
  const c = s === "v" ? [inp("h", "3:30", "h"), hjCirc(s, i, "t", [["T", "T", "Tarde"], ["N", "N", "Noche"]], hjTurno(x)), inp("a", "0.00", "a", "decimal"), hjCirc(s, i, "m", HJ_MED.v, x.m)]
    : s === "r" ? [inp("h", "3:30", "h"), inp("d", "Motivo"), inp("q", "Quién"), inp("a", "0.00", "a", "decimal")]
    : s === "p" ? [inp("h", "3:30", "h"), nom(), inp("d", DESK() ? "o N° factura" : "Qué entregó o N° factura"), inp("a", "0.00", "a", "decimal"), hjCirc(s, i, "m", HJ_MED.p, x.m)]
    : [inp("h", "3:30", "h"), nom(), inp("d", "Qué se llevó"), inp("a", "0.00", "a", "decimal")];
  return `<div class="hjr s-${s}" data-i="${i}"><span class="hjno num">${i + 1}</span>${c.join("")}<button class="hjdel" data-a="hjdel" data-s="${s}" data-i="${i}" tabindex="-1" aria-label="Quitar la fila ${i + 1}">✕</button>${s === "p" || s === "f" ? `<span class="hjx" id="${hjId(s, i, "x")}">${hjChip(s, x)}</span>` : ""}<small class="hjav" id="${hjId(s, i, "av")}"></small></div>`;
}
// Debajo de la fila: si es nuevo, o si le debes (para decir que el pago es a cuenta de esa deuda y no una boleta de hoy).
function hjChip(s, x) {
  const cc = s === "p" && x.m === "central" ? `<i class="nv">Caja central: no sale de esta caja</i>` : "";
  if (!x.n.trim()) return cc;
  if (!x.id) return `<i class="nv">${s === "p" ? "Proveedor nuevo" : "Cliente nuevo"}: se crea al registrar</i>${cc}`;
  if (s === "p") { const su = supp(x.id), b = su ? suppBal(su) : 0; return (b > 0 ? `<i>Le debes ${money(b)}.</i> <button type="button" tabindex="-1" class="ab ${x.ab ? "on" : ""}" aria-pressed="${!!x.ab}" data-a="hjabono">${x.ab ? "✓ " : ""}Es a cuenta de esa deuda</button>` : "") + cc; }
  return "";
}
const HJ_CAB = { v: ["", "Hora", "Turno", "Monto S/", "Pagó con", ""], r: ["", "Hora", "Motivo", "Quién", "Monto S/", ""], p: ["", "Hora", "Proveedor", "Qué entregó", "Monto S/", "¿De dónde salió?", ""], f: ["", "Hora", "Cliente", "Qué se llevó", "Monto S/", ""] };
function hjTabla() {
  const H = ui.hj, s = H.sec, el = $("#hjtb"); if (!el) return;
  el.innerHTML = `<div class="hjcab s-${s}">${HJ_CAB[s].map((t) => `<span>${t}</span>`).join("")}</div><div class="hjfs">${H.rows[s].map((x, i) => hjFilaHtml(s, i)).join("")}</div>${s === "v" ? `<div class="hjq" id="hjq"></div>` : ""}`;
  hjUpd();
}
function hjTabs() {
  const H = ui.hj, C = hjCalc();
  return HJ_ORD.map((s) => { const n = H.rows[s].filter((x) => !hjVacia(x)).length; return `<button class="hjtab ${H.sec === s ? "on" : ""} ${n ? "ya" : ""}" data-a="hjsec" data-s="${s}" aria-pressed="${H.sec === s}"><i class="num">${HJ_SEC[s][0]}</i><span>${HJ_SEC[s][1]}</span><b class="num">${money(C.tot[s])}</b><small>${n === 0 ? "sin anotar" : n === 1 ? "1 anotada" : n + " anotadas"}</small></button>`; }).join("");
}
function hjPregunta(c) {
  if (!c.duda) return "";
  const nom = c.w === "T" ? "tarde" : "noche", Y = c.ya, b = (v, t, sub) => `<button data-a="hjmodo" data-w="${c.w}" data-v="${v}" class="${c.v === v ? "on" : ""}" aria-pressed="${c.v === v}"><b>${t}</b><small>${sub}</small></button>`;
  const cu = [Y.n ? (Y.n === 1 ? "1 venta" : Y.n + " ventas") : "", Y.y ? (Y.y === 1 ? "1 Yape anotado" : Y.y + " Yapes anotados") : ""].filter(Boolean).join(" y ");
  const ya = Y.s > 0 ? `<b>La caja ya tiene ${money(Y.s)} de la ${nom}</b> en ${cu}${Y.otra ? ` (${money(Y.otra)} en otra caja)` : ""}${Y.man ? `, y ${money(Y.man)} de la mañana` : ""}` : `<b>La caja ya tiene ${money(Y.man || Y.mia)} de la mañana</b>`;
  return `<div class="hjqq ${c.modo ? "" : "duda"}"><p>${ya}. La hoja dice ${money(c.hoja)}. ¿Qué es lo de la hoja?</p><div class="hjqb">${c.ops.map((o) => { const R = c.resta(o), f = r2(R.ef + R.yp); return b(o[0], esc(o[1]), !f ? "Ya está todo: no se suma nada" : `Sumar solo lo que falta: ${c.dos ? [R.ef ? money(R.ef) + " en efectivo" : "", R.yp ? money(R.yp) + " con Yape" : ""].filter(Boolean).join(" y ") : money(f)}`); }).join("")}${b("todo", "Ventas aparte", `Sumar todo: ${money(c.hoja)}`)}</div>
    ${c.modo === "falta" && c.falta > 0 && !c.dos ? `<p class="hjqm">Esos ${money(c.falta)} entraron con <button class="${c.m === "efectivo" ? "on" : ""}" data-a="hjfm" data-w="${c.w}" data-v="efectivo">Efectivo</button><button class="${c.m === "yape" ? "on" : ""}" data-a="hjfm" data-w="${c.w}" data-v="yape">Yape</button></p>` : ""}${c.mas ? `<p class="hjqm">${c.mas}.</p>` : ""}</div>`;
}
// Pone al día todo lo que se calcula, sin tocar los campos donde se escribe.
function hjUpd() {
  const H = ui.hj; if (!H || H.ok || !$("#hjt")) return;
  const C = hjCalc(), E = hjEstado(), put = (id, h) => { const e = $(id); if (e && e._h !== h) { e._h = h; e.innerHTML = h; } };
  put("#hjt", hjTabs());
  if (H.sec === "v") put("#hjq", hjPregunta(C.T) + hjPregunta(C.N) + (H.rows.v.some((x) => !hjVacia(x)) ? `<p class="hjcorte">La noche empieza a las ${hjHoraTxt(hjNoche() * 60)} <button class="hjl" data-a="hjcorte">Cambiar</button></p>` : ""));
  H.rows[H.sec].forEach((x, i) => { const e = document.getElementById(hjId(H.sec, i, "av")), r = hjRevisa(H.sec, x); if (!e) return; const act = document.activeElement, enFila = act && act.dataset && +act.dataset.i === i && act.dataset.s === H.sec; const t = r ? (r.e ? (enFila ? "" : r.e) : r.w) : ""; if (e.textContent !== t) e.textContent = t; e.classList.toggle("e", !!(r && r.e)); });
  const ln = (t, a) => `<div class="hjk${a ? "" : " cero"}"><span>${t}</span><b class="num">${money(a)}</b></div>`;
  put("#hjk", ln("Lo que ya tiene la caja", C.B.exp) + ln("+ Ventas en efectivo", C.ve) + ln("− Proveedores en efectivo", C.pr) + ln("− Retiros", C.re));
  put("#hjexp", `<span>Debe haber</span><b class="num">${money(C.exp)}</b>`);
  const res = (d, ok, en = "") => (d == null ? "" : `<div class="hjv ${Math.abs(d) < 0.005 ? "ok" : d < 0 ? "short" : "over"}"><span>${Math.abs(d) < 0.005 ? ok : (d < 0 ? "Falta" : "Sobra") + en}</span><b class="num">${Math.abs(d) < 0.005 ? "✓" : money(Math.abs(d))}</b></div>`);
  put("#hjres", res(C.diff, "La caja cuadra"));
  put("#hjyr", res(C.yd, "Yape cuadra", " en Yape")); put("#hjys", `Caja: ${money(C.ys)}`);
  const filas = [["v", 1], ["r", -1], ["p", -1]].flatMap(([s, sg]) => H.rows[s].filter((x) => hjMonto(x) > 0 && (s === "r" || x.m === "efectivo")).map((x) => ({ a: hjMonto(x), n: x.n || x.d || (s === "v" ? "ventas de la hoja" : "retiro"), sg })));
  const P = C.diff != null && Math.abs(C.diff) >= 0.05 ? cajaPistas({ diff: C.diff, yd: C.yd, k: H.k, sh: C.B.sh, rows: filas }) : [];
  put("#hjp", P.length ? `<h3>Pistas para encontrarlo</h3><ul>${pistasHtml(P)}</ul>` : "");
  const b = $("#hjok");
  if (b) { b.disabled = !E.n; b.classList.toggle("falta", !!E.err.length); put("#hjok", !E.n ? "Anota algo de la hoja" : E.err.length ? `Falta completar ${E.err.length}<small>${esc(E.err[0].t)}</small>` : `Registrar la hoja<small>${E.n === 1 ? "1 anotación" : E.n + " anotaciones"}${E.av.length ? ` · ${E.av.length} ${E.av.length === 1 ? "parece repetida" : "parecen repetidas"}` : ""}</small>`); }
  hjGuarda();
}
function hojaView(v) {
  const H = ui.hj; if (H.ok) return hojaLista(v);
  const l = hjCajas(H.k), sh = hjCaja(); if (!sh) { ui.hj = null; return VIEWS.caja(v); }
  const nom = (s) => `${s.un} · ${hhmm(s.t0)}${s.t1 ? " a " + hhmm(s.t1) + (s.pend ? " (sin contar)" : " (cerrada)") : " (abierta)"}`;
  v.innerHTML = `<section class="cj hj" id="hjroot">
    <header class="cjh"><button class="cjb" data-a="hjback">‹ Caja</button><h1>Hoja del día</h1><span class="hjd">${esc(fmtDate(H.k))} · ${dmy(H.k)}</span>${l.length > 1 ? `<label class="hjsel"><span>Va a la caja de</span><select id="hjsh">${l.map((s) => `<option value="${s.id}" ${s.id === H.sh ? "selected" : ""}>${esc(nom(s))}</option>`).join("")}</select></label>` : `<span class="hjd">Caja de ${esc(nom(sh))}</span>`}</header>
    <div class="hjg"><div class="hjm"><nav class="hjt" id="hjt" aria-label="Partes de la hoja"></nav><div class="hjtb" id="hjtb"></div>
      <p class="hjay"><kbd>Enter</kbd> pasa a la siguiente casilla y, en una fila vacía, a la siguiente parte. En el monto, <kbd>E</kbd> <kbd>Y</kbd> <kbd>T</kbd> cambian con qué se pagó y, en proveedores, <kbd>C</kbd> es caja central.</p></div>
      <aside class="hjc"><h2>Cuadre en vivo</h2><div class="hjcs"><div id="hjk"></div><div class="hjexp" id="hjexp"></div>
        <label class="hjin"><span>${cajaContada(sh) ? "Contado al cerrar" : "Efectivo que contaste"}</span><input id="hjcont" class="num" inputmode="decimal" autocomplete="off" placeholder="0.00" maxlength="10" value="${esc(cajaContada(sh) ? sh.counted.toFixed(2) : H.cont)}" ${cajaContada(sh) ? "readonly" : ""}></label><div id="hjres" aria-live="polite"></div>
        <label class="hjin"><span>Yape de tu celular<small id="hjys"></small></span><input id="hjyape" class="num" inputmode="decimal" autocomplete="off" placeholder="Opcional" maxlength="10" value="${esc(H.yape)}"></label><div id="hjyr"></div></div><div class="hjfin"><button class="cjb go" id="hjok" data-a="hjok"></button></div></aside><div class="hjp" id="hjp" aria-live="polite"></div></div></section>`;
  if (cajaContada(sh)) H.cont = sh.counted.toFixed(2);
  hjTabla(); hjEventos($("#hjroot"));
}
// Lista de nombres mientras se escribe (proveedor o cliente): los que coinciden y, al final, «Crear».
function hjSug(el) {
  hjSugCierra(); const s = el.dataset.s, x = ui.hj.rows[s][+el.dataset.i], q = x.n.trim(); if (!q || x.id) return;
  const fu = (s === "p" ? DB.supp : DB.clients), l = fu.filter((o) => nameHit(o.name, q)).sort((a, b) => (norm(b.name) === norm(q)) - (norm(a.name) === norm(q)) || cmpEs(a.name, b.name)).slice(0, 5), exacto = l.some((o) => norm(o.name) === norm(q));
  const d = document.createElement("div"); d.className = "hjsug"; d.id = "hjsug"; d.setAttribute("role", "listbox");
  d.innerHTML = l.map((o, i) => `<button type="button" tabindex="-1" role="option" data-id="${o.id}" class="${i === 0 ? "on" : ""}">${esc(o.name)}${s === "p" && suppBal(o) > 0 ? `<small class="num">le debes ${money(suppBal(o))}</small>` : ""}</button>`).join("") + (exacto ? "" : `<button type="button" tabindex="-1" role="option" data-id="" class="${l.length ? "" : "on"} cr">Crear «${esc(q)}»</button>`);
  d.addEventListener("pointerdown", (e) => { const b = e.target.closest("button"); if (!b) return; e.preventDefault(); hjElige(el, b); hjSigue(el); });
  el.parentNode.appendChild(d);
}
const hjSugCierra = () => { const d = $("#hjsug"); if (d) d.remove(); };
function hjElige(el, b) {
  const s = el.dataset.s, i = +el.dataset.i, x = ui.hj.rows[s][i], o = b && b.dataset.id ? (s === "p" ? supp(b.dataset.id) : cli(b.dataset.id)) : null;
  x.id = o ? o.id : ""; if (o) { x.n = o.name; el.value = o.name; } x.ab = false; hjSugCierra(); hjPinta(s, i); hjUpd();
}
const hjPinta = (s, i) => { const c = document.getElementById(hjId(s, i, "x")); if (c) c.innerHTML = hjChip(s, ui.hj.rows[s][i]); };
// Enter: siguiente casilla; en la última, siguiente fila; en una fila vacía, siguiente parte de la hoja y al final a contar.
function hjSigue(el) {
  const s = el.dataset.s || ui.hj.sec, i = +(el.dataset.i != null ? el.dataset.i : el.id.split("-")[2]), f = el.dataset.f || el.id.split("-")[3], H = ui.hj, x = H.rows[s][i], cs = HJ_CAMPOS[s];
  if (hjVacia(x)) { const n = HJ_ORD[HJ_ORD.indexOf(s) + 1]; if (n) { H.sec = n; hjTabla(); return hjFoco(n, H.rows[n].length - 1, "h"); } const c = $("#hjcont"); if (c) { c.focus(); c.select(); } return; }
  const j = cs.indexOf(f); if (j < cs.length - 1) return hjFoco(s, i, cs[j + 1]);
  hjOtra(s, i); hjUpd(); hjFoco(s, i + 1, "h");
}
// Siempre queda una fila vacía al final (en el celular no hace falta Enter para seguir).
function hjOtra(s, i) { const l = ui.hj.rows[s]; if (i !== l.length - 1 || hjVacia(l[i])) return; l.push(hjFila(s)); const d = document.createElement("div"); d.innerHTML = hjFilaHtml(s, i + 1); $("#hjtb .hjfs").appendChild(d.firstChild); }
function hjMedio(s, i, f, v) {
  const x = ui.hj.rows[s][i]; x[f] = v; const g = document.getElementById(hjId(s, i, f));
  if (g) g.querySelectorAll("button").forEach((b) => { const on = b.dataset.v === v; b.classList.toggle("on", on); b.setAttribute("aria-checked", on); });
  if (s === "p") hjPinta(s, i); hjUpd();
}
function hjEventos(root) {
  root.addEventListener("input", (e) => {
    const t = e.target, H = ui.hj; e.stopPropagation();
    if (t.id === "hjcont") { H.cont = t.value; return hjUpd(); }
    if (t.id === "hjyape") { H.yape = t.value; return hjUpd(); }
    if (!t.dataset.f) return;
    const s = t.dataset.s, i = +t.dataset.i, x = H.rows[s][i], f = t.dataset.f; x[f] = t.value; hjOtra(s, i);
    if (f === "n") { x.id = ""; x.ab = false; hjPinta(s, i); hjSug(t); }
    if (f === "h" && s === "v" && !x.t) { const g = document.getElementById(hjId(s, i, "t")), w = hjTurno(x); if (g) g.querySelectorAll("button").forEach((b) => { b.classList.toggle("on", b.dataset.v === w); b.setAttribute("aria-checked", b.dataset.v === w); }); }
    hjUpd();
  });
  root.addEventListener("change", (e) => { if (e.target.id === "hjsh") { e.stopPropagation(); const H = ui.hj; H.sh = e.target.value; if (!hjCaja().t1) H.cont = ""; hjGuarda(); render(); } });
  root.addEventListener("focusout", (e) => {
    const t = e.target, f = t.dataset && t.dataset.f, H = ui.hj; if (!H || !f || H.ok) return; const x = H.rows[t.dataset.s] && H.rows[t.dataset.s][+t.dataset.i]; if (!x) return;
    if (f === "h" && x.h) { const m = hjHora(x.h, t.dataset.s); if (m != null) { x.h = t.value = hjHoraTxt(m); } }
    if (f === "a" && x.a) { const a = hjMonto(x); if (a > 0) x.a = t.value = a.toFixed(2); }
    if (f === "n") { const q = norm(x.n), o = !x.id && q ? (t.dataset.s === "p" ? DB.supp : DB.clients).find((y) => norm(y.name) === q) : null; if (o) { x.id = o.id; x.n = t.value = o.name; hjPinta(t.dataset.s, +t.dataset.i); } hjSugCierra(); }
    setTimeout(hjUpd, 0);
  });
  root.addEventListener("keydown", (e) => {
    const t = e.target, H = ui.hj; if (!H || H.ok || e.ctrlKey || e.altKey || e.metaKey) return;
    const sug = $("#hjsug"), fin = () => { e.preventDefault(); e.stopPropagation(); };
    if (sug && (e.key === "ArrowDown" || e.key === "ArrowUp")) { fin(); const b = [...sug.children], n = b.findIndex((y) => y.classList.contains("on")); b[n].classList.remove("on"); b[(n + (e.key === "ArrowDown" ? 1 : b.length - 1)) % b.length].classList.add("on"); return; }
    if (sug && e.key === "Escape") { fin(); return hjSugCierra(); }
    if (t.id === "hjcont" || t.id === "hjyape") { if (e.key === "Enter") { fin(); const n = t.id === "hjcont" ? $("#hjyape") : $("#hjok"); if (n) n.focus(); } return; }
    if (t.classList.contains("hjo")) {
      const [, s, i, f] = t.id.split("-"), ops = f === "t" ? [["T", "T"], ["N", "N"]] : HJ_MED[s], v = f === "t" ? ops.find((o) => o[1].toLowerCase() === e.key.toLowerCase()) : hjLetra(s, e.key);
      if (v) { fin(); return hjMedio(s, +i, f, v[0]); }
      if (e.key === "ArrowLeft" || e.key === "ArrowRight") { fin(); const c = ops.findIndex((o) => o[0] === (f === "t" ? hjTurno(H.rows[s][+i]) : H.rows[s][+i][f])); return hjMedio(s, +i, f, ops[(c + (e.key === "ArrowRight" ? 1 : ops.length - 1)) % ops.length][0]); }
      if (e.key === "Enter") { fin(); return hjSigue(t); }
    }
    const f = t.dataset && t.dataset.f; if (!f && !t.classList.contains("hjo")) return;
    const s = f ? t.dataset.s : t.id.split("-")[1], i = +(f ? t.dataset.i : t.id.split("-")[2]);
    if (f === "a" && HJ_MED[s] && /^[eytc]$/i.test(e.key)) { const m = hjLetra(s, e.key); fin(); if (m) hjMedio(s, i, "m", m[0]); return; }
    if (e.key === "Enter" && f) { fin(); if (f === "n" && sug) hjElige(t, $(".on", sug)); return hjSigue(t); }
    if (e.key === "ArrowUp" || e.key === "ArrowDown") { const j = i + (e.key === "ArrowUp" ? -1 : 1); if (H.rows[s][j]) { fin(); hjFoco(s, j, f || t.id.split("-")[3]); } }
  });
}

/* ---------- registrar ---------- */
// Una venta por monto con la fecha y la hora de la hoja: la misma ficha que guarda `finalizeSale` con «Monto suelto».
function hjVenta({ k, t, sh, a, m, nom, c, hoja }) {
  const ser = DB.cfg.series.NV; ser.n++;
  const rate = DB.cfg.igvOn ? (+DB.cfg.igv || 0) / 100 : 0, grav = rate ? r2(a / (1 + rate)) : 0;
  const s = {
    id: ++DB.seq, doc: { type: "NV", s: ser.s, n: ser.n }, t, date: k, user: sh.u, uname: sh.un, shift: sh.id,
    client: c ? c.id : "", cname: c ? c.name : "", cdt: c ? c.dt : "", cdoc: c ? c.doc : "", caddr: c ? c.addr || "" : "",
    items: [{ id: "", pres: "", name: nom, price: a, cost: 0, qty: 1, unit: "u", f: 1, quick: true, igv: true }], sub: a, disc: 0, red: 0, total: a, gravada: grav, igv: rate ? r2(a - grav) : 0, exo: 0,
    pays: [{ m, amt: a }], recv: m === "efectivo" ? a : 0, change: 0, ref: "", mesa: 0, prev: 0, returns: [], hoja
  };
  if (DB.cfg.pts.on && c) { s.ptsUsed = 0; s.ptsEarn = Math.floor(a * (+DB.cfg.pts.per || 0)); }
  DB.sales.push(s); return s;
}
function hjRegistra() {
  const H = ui.hj, k = H.k, sh = hjCaja(), u = me(), C = hjCalc(), z = DB.closes.find((x) => x.date === k), hoja = Date.now(), trasZ = !!z && sh.t0 > z.t, tope = z && !trasZ ? z.t - 1000 : hoja, d0 = pk(k).getTime(); let i = 0;
  // Sin hora: ahora (o las 10 p. m. si es de otro día). Nunca después del cierre del día, para que el Z la cuente; pero si esa caja se
  // abrió después del Z, tampoco antes de abrirla: el Z no la incluye (Codex, 23 dic 2026).
  const cuando = (x, s) => { const m = hjHora(x && x.h, s), base = m == null ? (k === dkey() ? hoja : d0 + 22 * 3600e3) : d0 + (m < 300 ? 1440 + m : m) * 60e3; return Math.min(trasZ ? Math.max(base, sh.t0) : base, tope) + i++; };
  const nuevos = { p: 0, f: 0 }, quien = (s, x) => {
    const fu = s === "p" ? DB.supp : DB.clients; let o = x.id ? fu.find((y) => y.id === x.id) : fu.find((y) => norm(y.name) === norm(x.n));
    if (!o) { const name = x.n.trim(); o = s === "p" ? { id: uid(), name, phone: "", note: "", t: Date.now() } : { id: uid(), name, dt: "", doc: "", phone: "", email: "", addr: "", limit: 0, days: 0, note: "", t: Date.now() }; fu.push(o); nuevos[s]++; log(s === "p" ? "Proveedor creado" : "Cliente creado", name + " (hoja del día)"); }
    return o;
  };
  let n = 0;
  [C.T, C.N].forEach((c) => {
    const nom = `Venta de la ${c.w === "T" ? "tarde" : "noche"} (hoja)`;
    if (c.modo === "falta") [["efectivo", c.ef], ["yape", c.yp]].forEach(([m, a]) => { if (a > 0) { hjVenta({ k, t: cuando(c.rows[c.rows.length - 1]), sh, a, m, nom, hoja }); n++; } });
    else c.rows.forEach((x) => { hjVenta({ k, t: cuando(x), sh, a: hjMonto(x), m: x.m, nom, hoja }); n++; });
  });
  H.rows.r.forEach((x) => { const a = hjMonto(x); if (!(a > 0)) return; addMove("retiro", a, [x.d.trim(), x.q.trim()].filter(Boolean).join(" · "), { date: k, t: cuando(x), shift: sh.id, hoja }); n++; });
  H.rows.p.forEach((x) => {
    const a = hjMonto(x); if (!(a > 0)) return; const s = quien("p", x), t = cuando(x, "p"), note = x.d.trim();
    // Igual que «Llegó un proveedor»: boleta pagada = compra al contado; a cuenta de la deuda = pago. Lo que pase de la deuda es compra.
    const deuda = x.ab ? Math.min(a, suppBal(s)) : 0;
    [["pago", deuda], ["compra", r2(a - deuda)]].forEach(([type, amt]) => {
      if (!(amt > 0)) return;
      // Con «Caja central» la plata no sale de esta caja: no hay movimiento de caja (igual que al pagar en Proveedores).
      const mv = x.m === "central" ? null : addMove("proveedor", amt, `${s.name}${note ? " · " + note : ""}`, { m: x.m, sup: s.id, date: k, t, shift: sh.id, hoja });
      DB.sm.push({ id: uid(), sid: s.id, t, date: k, type, amt, note, m: x.m, u: u ? u.id : "", un: u ? u.name : "", ...(mv ? { mv: mv.id } : {}), hoja });
    }); n++;
  });
  H.rows.f.forEach((x) => { const a = hjMonto(x); if (!(a > 0)) return; hjVenta({ k, t: cuando(x), sh, a, m: "credito", nom: x.d.trim() || "Fiado (hoja)", c: quien("f", x), hoja }); n++; });
  // Si esa caja ya estaba cerrada, se vuelve a calcular lo que debía haber y el cierre del día (mismo número de Z).
  if (sh.t1) cajaRecalc(sh);
  if (z) z.sum = zSummary(k, z.t);
  log("Hoja del día pasada", `${dmy(k)}: ${n} ${n === 1 ? "anotación" : "anotaciones"} · ventas ${money(r2(C.ve + C.vy))} · proveedores ${money(C.tot.p)} · retiros ${money(C.re)} · fiados ${money(C.tot.f)}`);
  save(k, sh.d0); if (typeof soldReset === "function") soldReset(); hjPon(k, null);
  ui.hj = { k, sh: sh.id, ok: { n, ve: C.ve, vy: C.vy, p: C.tot.p, r: C.re, f: C.tot.f, nuevos }, cont: H.cont, yape: H.yape };
  render(); mkTop();
}
function hojaLista(v) {
  const H = ui.hj, o = H.ok, sh = hjCaja(), S = shiftSummary(sh), exp = S.expected, conT = String(H.cont || "").trim() !== "", diff = cajaContada(sh) ? sh.diff : conT ? r2(num(H.cont) - exp) : null;
  const yd = String(H.yape || "").trim() !== "" ? r2(num(H.yape) - hjDia(H.k).yape) : null, P = diff != null && Math.abs(diff) >= 0.05 ? cajaPistas({ diff, yd, k: H.k, sh }) : [];
  const ln = (t, a) => (a ? `<div class="hjk"><span>${t}</span><b class="num">${money(a)}</b></div>` : "");
  v.innerHTML = `<section class="cj hj"><header class="cjh"><button class="cjb" data-a="hjback">‹ Caja</button><h1>Hoja del día</h1><span class="hjd">${esc(fmtDate(H.k))} · ${dmy(H.k)}</span></header>
    <div class="hjokv"><div class="hjoki"><i>✓</i><div><h2>Hoja registrada</h2><p>${o.n === 1 ? "1 anotación" : `${o.n} anotaciones`} en la caja de ${esc(sh.un)}${o.nuevos.p ? ` · ${o.nuevos.p} ${o.nuevos.p === 1 ? "proveedor nuevo" : "proveedores nuevos"}` : ""}${o.nuevos.f ? ` · ${o.nuevos.f} ${o.nuevos.f === 1 ? "cliente nuevo" : "clientes nuevos"}` : ""}</p></div></div>
      ${ln("Ventas en efectivo", o.ve)}${ln("Ventas con Yape", o.vy)}${ln("Pagos a proveedores", o.p)}${ln("Retiros", o.r)}${ln("Fiados", o.f)}
      ${o.ve + o.vy + o.f ? `<p class="cjv">Lo vendido en la hoja no baja el stock ni tiene costo, porque no dice qué productos fueron.</p>` : ""}
      <div class="hjexp"><span>Debe haber en el cajón</span><b class="num">${money(exp)}</b></div>
      ${diff == null ? "" : `<div class="hjv ${diff === 0 ? "ok" : diff < 0 ? "short" : "over"}"><span>${diff === 0 ? "La caja cuadra" : diff < 0 ? "Falta" : "Sobra"}</span><b class="num">${diff === 0 ? "✓" : money(Math.abs(diff))}</b></div>`}
      ${P.length ? `<div class="hjp"><h3>Pistas para encontrarlo</h3><ul>${pistasHtml(P)}</ul></div>` : ""}
      <div class="hjbs"><button class="cjb" data-a="hjback">Volver a Caja</button>${cajaContada(sh) ? "" : `<button class="cjb go" data-a="hjcerrar" data-enter autofocus>${sh.pend ? "Contar esta caja" : "Contar y cerrar la caja"}</button>`}</div></div></section>`;
  const b = $(".hjbs .go"); if (b && DESK()) b.focus();
}
act({
  hoja: () => need("cierre", hojaAbrir, "Pasar la hoja del día"),
  hjback: () => { hjSugCierra(); hjGuarda(); ui.hj = null; render(); mkTop(); },
  hjsec: (el) => { const H = ui.hj; if (!H) return; H.sec = el.dataset.s; hjTabla(); if (DESK()) hjFoco(H.sec, H.rows[H.sec].length - 1, "h"); },
  hjcirc: (el) => { if (ui.hj) hjMedio(el.dataset.s, +el.dataset.i, el.dataset.f, el.dataset.v); },
  hjabono: (el) => { const r = el.closest(".hjr"), i = +r.dataset.i, x = ui.hj.rows.p[i]; x.ab = !x.ab; hjPinta("p", i); hjUpd(); },
  hjdel: (el) => { const H = ui.hj, l = H.rows[el.dataset.s]; l.splice(+el.dataset.i, 1); if (!l.length || !hjVacia(l[l.length - 1])) l.push(hjFila(el.dataset.s)); hjTabla(); },
  hjmodo: (el) => { ui.hj.vm[el.dataset.w] = el.dataset.v; hjUpd(); },
  hjfm: (el) => { ui.hj.vmm[el.dataset.w] = el.dataset.v; hjUpd(); },
  hjcorte: () => promptBox({ title: "¿Desde qué hora es noche?", text: "Así se separan las ventas de la tarde y de la noche de la hoja.", label: "Hora (ej: 7)", num: true, value: String(hjNoche() - 12), ph: "7", ok: "Guardar" }, (v) => { const m = hjHora(v), h = m == null ? 0 : Math.floor(m / 60); if (h < 15 || h > 23) return toast("Escribe una hora entre 3 y 11 de la noche"); DB.cfg.hojaN = h; save(); render(); }),
  hjventa: (el) => { const s = saleById(+el.dataset.id) || saleById(el.dataset.id); if (s) showReceipt(s); },
  hjok: () => {
    const H = ui.hj; if (!H || H.ok) return; if (hjArchivado(H.k)) return toast(HJ_ARCH, true); const E = hjEstado(); if (!E.n) return;
    if (E.err.length) { const e = E.err[0]; H.sec = e.s; hjTabla(); toast(e.t); if (e.i != null) hjFoco(e.s, e.i, e.f || "a"); return; }
    const va = () => { if (ui.hj === H) hjRegistra(); }, ya = hojaInfo(H.k);
    if (ya || E.av.length) return confirmBox(ya ? "Hoy ya pasaste una hoja".replace("Hoy", H.k === dkey() ? "Hoy" : "Ese día") : E.av.every((a) => a.mas) ? "La caja tiene más que la hoja" : "Hay anotaciones que parecen repetidas", "Registrar igual", va, false, ya ? `A las ${hhmm(ya.t)} ${ya.n === 1 ? "se registró 1 anotación" : `se registraron ${ya.n} anotaciones`}. Si es la misma hoja, se contaría dos veces.${E.av.length ? "<br>" + E.av.slice(0, 3).map((a) => esc(a.t)).join("<br>") : ""}` : E.av.slice(0, 4).map((a) => esc(a.t)).join("<br>"));
    va();
  },
  // Pasa lo contado al arqueo de siempre.
  hjcerrar: () => {
    const H = ui.hj, sh = H && hjCaja(); if (!sh || cajaContada(sh)) return; const c = String(H.cont || "").trim(), mia = curShift(); ui.hj = null; ui.date = sh.d0 === dkey() ? dkey() : H.k; render();
    if (mia && mia.id === sh.id && sh.d0 === dkey()) A.cerrardia(); else A.shcount({ dataset: { id: sh.id } });
    if (c && ui.cnt && ui.cnt.id === sh.id) { ui.cnt.direct = r2(num(c)).toFixed(2); closeShiftUI(sh.id); }
  },
  // Pistas de una caja ya cerrada que no cuadró.
  cjpis: (el) => {
    const sh = DB.shifts.find((s) => s.id === el.dataset.id); if (!sh || !cajaContada(sh)) return;
    openModal(`<h2>${sh.diff < 0 ? "Faltan" : "Sobran"} ${money(Math.abs(sh.diff))} en la caja de ${esc(sh.un)}</h2><p class="muted" style="margin-bottom:8px">Debía haber ${money(sh.expected)} y se contaron ${money(sh.counted)}.</p><div class="hjp"><ul>${pistasHtml(cajaPistas({ diff: sh.diff, yd: null, k: sh.d0, sh }))}</ul></div><div class="btns h"><button class="btn" data-a="close" data-enter>Entendido</button></div>`);
  }
});
