/* ===================== 66 · MANEJAR OTRA CAJA (cambios a distancia) ===================== */
// Desde otro equipo (la laptop del dueño o del proveedor con permiso de soporte) se abre la tienda de una caja
// tal como está en la nube y se usa la caja de siempre: productos, clientes, proveedores, usuarios, ajustes y vitrina.
// Lo que cambia se manda a la tabla «cambios»; la caja de la tienda la revisa cada minuto y los aplica sola.
// Los datos propios de este equipo no se tocan (mientras dura, no se guarda nada aquí) y las ventas,
// la caja y los cobros solo se hacen en la caja de la tienda.
const REM_KEY = "cf-remoto"; // sessionStorage: { neg, sid, name } de la caja que se está manejando
// En un equipo que no es caja (celular del dueño de viaje: «solo ver mis tiendas») se recuerda también en localStorage,
// así al volver a abrir entra directo a manejar su caja (pedido de David, 25 oct 2026).
const REM_FIJO = "cf-remoto-fijo";
const remFijoGet = () => { try { return cloudLoad().ver ? JSON.parse(localStorage.getItem(REM_FIJO) || "null") : null; } catch (e) { return null; } };
const REM_T = ["products", "clients", "supp", "sm", "staff", "stm", "users", "moves", "shifts", "closes", "periods"]; // registros que viajan por su clave (como en la nube)
// Caja a distancia (pedido de David, 26 oct 2026: «que aparezca caja… y todas las funciones»): gastos, ingresos, retiros,
// Yapes anotados, abrir caja, sencillo, cambiar turno, cerrar cajas, cierre del día y del mes viajan como los productos.
// Al aplicarlos, la caja de la tienda vuelve a calcular lo que debía haber con SUS ventas (siguió vendiendo).
const REM_CFG_NO = { lastBackup: 1, avisoDia: 1, series: 1, sorN: 1, sorG: 1 }; // ajustes que cambian solos o llevan el correlativo
// Acciones que mueven dinero o datos de toda la tienda: solo en la caja de la tienda.
const REM_NO = { sorsig: 1, sorsigok: 1, sorgan: 1, pmchg: 1, pmchgok: 1, void: 1, ret: 1, retok: 1, dispatch: 1, prevgo: 1, prevvoid: 1, abono: 1, abok: 1, pspay: 1, pspayall: 1, stpay: 1, stadv: 1, stok: 1, stmdel: 1, sample: 1, reset: 1, archive: 1, dbcheck: 1, cloudrecover: 1, cloudrec: 1, cloudnew: 1, cloudout: 1, cloudpush: 1, cloudview: 1, sopon: 1, sopoff: 1, lock: 1, codecanje: 1, remgo: 1, remcli: 1, rempick: 1 };
const remState = { busy: false, err: "", sent: [], timer: 0, watch: 0, pull: false };
const remNo = () => toast("Eso se hace en la caja de la tienda. Desde aquí cambias productos, clientes, proveedores, usuarios y ajustes.");

/* ---------- lo que se compara: foto de cómo estaba la última vez que se envió ---------- */
function remCfgDoc() {
  const o = {};
  Object.keys(DB.biz).forEach((k) => { if (k !== "sid") o["biz." + k] = DB.biz[k]; });
  Object.keys(DB.cfg).forEach((k) => {
    if (k === "series") Object.keys(DB.cfg.series || {}).forEach((d) => { o["cfg.series." + d + ".s"] = (DB.cfg.series[d] || {}).s; });
    else if (k === "sorteo") Object.keys(DB.cfg.sorteo || {}).forEach((q) => { o["cfg.sorteo." + q] = DB.cfg.sorteo[q]; }); // por partes: cambiar el premio no pisa lo que se imprimió en la tienda
    else if (!REM_CFG_NO[k]) o["cfg." + k] = DB.cfg[k];
  });
  o.roles = DB.roles;
  return o;
}
function remSnap() {
  const base = {}, cfg = new Map(), cd = remCfgDoc();
  REM_T.forEach((t) => { const m = new Map(); cloudEach(t, (x, k) => m.set(k, JSON.stringify(x))); base[t] = m; });
  Object.keys(cd).forEach((p) => cfg.set(p, JSON.stringify(cd[p])));
  return { base, cfg, kxRef: DB.kx[DB.kx.length - 1] || null, logRef: DB.log[DB.log.length - 1] || null };
}
// Lo agregado al final de una lista desde la foto (kardex y bitácora solo crecen).
function remSince(arr, ref) { const i = ref ? arr.lastIndexOf(ref) : -1; return ref && i < 0 ? [] : arr.slice(i + 1); }

// Qué cambió: registros nuevos, borrados o con campos distintos (solo esos campos, para no pisar lo que la caja
// cambió mientras tanto). El stock viaja como «sumar/restar» (kardex), porque la caja sigue vendiendo.
function remDiff() {
  const r = [], kx = remSince(DB.kx, REM.kxRef), lg = remSince(DB.log, REM.logRef), c = {}, cu = [], sum = {};
  kx.forEach((e) => { sum[e.p] = r3((sum[e.p] || 0) + (+e.q || 0)); });
  const kxOut = kx.map((e) => ({ p: e.p, ty: e.ty, q: e.q, r: e.r || "" }));
  REM_T.forEach((t) => {
    const base = REM.base[t], seen = new Set();
    cloudEach(t, (x, k) => {
      seen.add(k); const j = JSON.stringify(x), b = base.get(k);
      if (b === j) return;
      if (b === undefined) { const v = JSON.parse(j); if (t === "products" && v.stock != null) v.stock = r3(v.stock - (sum[v.id] || 0)); r.push({ t, k, op: "add", v }); return; }
      const o = JSON.parse(b), f = {}, un = [];
      new Set([...Object.keys(o), ...Object.keys(x)]).forEach((q) => {
        if (t === "products" && q === "stock") return;
        if (JSON.stringify(o[q]) !== JSON.stringify(x[q])) { if (x[q] === undefined) un.push(q); else f[q] = x[q]; }
      });
      if (t === "products") {
        const a = o.stock, z = x.stock;
        if (z == null && a != null) f.stock = null;
        else if (z != null && a == null) f.stock = r3(z - (sum[x.id] || 0));
        else if (z != null) { const rest = r3(z - a - (sum[x.id] || 0)); if (rest) kxOut.push({ p: x.id, ty: "ajuste", q: rest, r: "Cambio desde otro equipo" }); }
      }
      if (Object.keys(f).length || un.length) r.push({ t, k, op: "set", f, un });
    });
    base.forEach((_, k) => { if (!seen.has(k)) r.push({ t, k, op: "del" }); });
  });
  const cd = remCfgDoc();
  Object.keys(cd).forEach((p) => { if (REM.cfg.get(p) !== JSON.stringify(cd[p])) c[p] = cd[p] === undefined ? null : cd[p]; });
  // Otro sorteo va completo: la tienda pudo imprimir o cambiar la fecha del anterior después de que se abrió esta copia.
  if ("cfg.sorteo.id" in c) Object.keys(cd).forEach((p) => { if (p.startsWith("cfg.sorteo.")) c[p] = cd[p] === undefined ? null : cd[p]; });
  REM.cfg.forEach((_, p) => { if (!(p in cd)) cu.push(p); });
  return { r, kx: kxOut, log: lg.map((e) => ({ a: e.a, x: e.x, u: e.u })), c, cu, n: r.length + kxOut.length + Object.keys(c).length + cu.length };
}
const REM_NOM = { products: ["producto", "productos"], clients: ["cliente", "clientes"], supp: ["proveedor", "proveedores"], sm: ["deuda de proveedor", "deudas de proveedor"], staff: ["trabajador", "trabajadores"], stm: ["pago al personal", "pagos al personal"], users: ["usuario", "usuarios"], moves: ["movimiento de caja", "movimientos de caja"], shifts: ["turno de caja", "turnos de caja"], closes: ["cierre del día", "cierres del día"], periods: ["cierre de mes", "cierres de mes"] };
function remResumen(d) {
  const by = {}, partes = [];
  d.r.forEach((x) => { (by[x.t] = by[x.t] || new Set()).add(x.k); });
  const stock = new Set(d.kx.map((e) => e.p).filter((p) => !(by.products && by.products.has(p))));
  REM_T.forEach((t) => { const n = by[t] ? by[t].size : 0; if (n) partes.push(`${n} ${REM_NOM[t][n === 1 ? 0 : 1]}`); });
  if (stock.size) partes.push(`stock de ${stock.size} ${stock.size === 1 ? "producto" : "productos"}`);
  const cfg = Object.keys(d.c).concat(d.cu);
  if (cfg.some((p) => p === "cfg.vits" || p === "cfg.vitRot")) partes.push("vitrina");
  if (cfg.some((p) => p !== "cfg.vits" && p !== "cfg.vitRot")) partes.push("ajustes");
  const precio = d.log.find((e) => e.a === "Cambio de precio");
  return (partes.join(", ") || "cambios") + (precio && d.log.length === 1 ? ` (${precio.x})` : "");
}

/* ---------- aplicar un paquete de cambios (en la caja de la tienda, o al abrir la laptop si aún no llegó) ---------- */
function remSetPath(path, v) {
  const ks = path.split("."); let o = DB;
  for (let i = 0; i < ks.length - 1; i++) { if (!o[ks[i]] || typeof o[ks[i]] !== "object") o[ks[i]] = {}; o = o[ks[i]]; }
  const k = ks[ks.length - 1]; if (v === undefined) delete o[k]; else o[k] = v;
}
function remApply(d, quiet, meta) {
  if (!d) return;
  const idx = {}, mapOf = (t) => idx[t] || (idx[t] = (() => { const m = new Map(); cloudEach(t, (x, k) => m.set(k, x)); return m; })());
  const cerradas = [], zs = [], mvs = [];
  // Corregir el medio de pago de ventas (David, 10 dic 2026: ventas cobradas por Yape que se anotaron como efectivo,
  // encontradas con el estado de cuenta de Yape). Solo si la venta sigue como cuando se revisó (`de` y `total`); si
  // alguien ya la cambió aquí, no se toca. La caja de esas ventas y su cierre del día se vuelven a calcular abajo.
  const vp = { fechas: new Set(), cajas: new Set(), n: 0, s: 0, de: "", a: "" };
  // `pays` (12 dic 2026): el cliente pagó con dos medios (S/ 126.30 = S/ 100 por Yape + S/ 26.30 en efectivo); tienen que sumar el total.
  (d.vp || []).forEach((c) => {
    const s = saleById(String(c.k)); if (!s || s.void) return;
    const nv = Array.isArray(c.pays) ? c.pays.map((q) => ({ m: q.m, amt: r2(+q.amt || 0) })).filter((q) => q.amt > 0) : [{ m: c.m, amt: s.total }];
    if (!nv.length || nv.some((q) => !PM_CH.includes(q.m)) || Math.abs(nv.reduce((a, q) => a + q.amt, 0) - s.total) > 0.005) return;
    const p = paysOf(s); if (p.length !== 1 || p[0].m !== c.de || Math.abs(s.total - (+c.total || 0)) > 0.005) return;
    const ef = nv.find((q) => q.m === "efectivo"), a = nv.map((q) => q.m).join("+");
    s.pays = nv; s.recv = ef ? ef.amt : 0; s.change = 0;
    s.pmChg = (s.pmChg || []).concat({ t: Date.now(), de: c.de, a, u: c.u || "Dueño", by: c.u || "Dueño", nota: c.nota || "" });
    vp.fechas.add(s.date); if (s.shift) vp.cajas.add(s.shift); vp.n++; vp.s = r2(vp.s + s.total); vp.de = c.de; vp.a = a;
  });
  // Ventas, movimientos, kardex y bitácora se guardan por mes: si llega uno de otro mes (un Yape anotado `fijo` de noviembre),
  // ese mes también se tiene que volver a guardar; antes solo se guardaba el mes actual y al reiniciar se perdía (Codex, 13 dic 2026).
  const mesDe = (t, o) => { if (BIG[t] && o) { const k = BIG[t](o); if (k) remState.fechas = (remState.fechas || []).concat(String(k)); } };
  (d.r || []).forEach((c) => {
    const arr = DB[c.t]; if (!Array.isArray(arr) || !REM_NOM[c.t]) return;
    const m = mapOf(c.t), x = m.get(c.k); mesDe(c.t, x);
    if (c.op === "del") { if (x) { const i = arr.indexOf(x); if (i >= 0) arr.splice(i, 1); m.delete(c.k); } }
    else if (c.op === "add") {
      if (c.t === "closes" && !x && DB.closes.some((z) => z.date === (c.v || {}).date)) return; // ese día ya se cerró aquí
      if (c.t === "closes" && !x && openShifts().length) { if (!quiet) log("Cierre del día pendiente", `Llegó a distancia, pero falta cerrar la caja de ${openShifts().map((o) => o.un).join(", ")}`); return; }
      let v = x; if (x) Object.assign(x, c.v); else { v = Object.assign({}, c.v); arr.push(v); m.set(c.k, v); }
      mesDe(c.t, v);
      // `fijo`: movimiento de un día pasado (p. ej. Yapes del estado de cuenta): se queda en su caja aunque esté cerrada.
      if (c.t === "closes") zs.push(v); else if (c.t === "moves") { if (!c.fijo) mvs.push(v); } else if (c.t === "shifts" && v.t1) cerradas.push(v);
    } else if (c.op === "set" && x) {
      const cierra = c.t === "shifts" && c.f && c.f.t1;
      if (cierra && x.t1) return; // el cajero ya la cerró aquí: vale la de la tienda
      Object.assign(x, c.f || {}); (c.un || []).forEach((q) => { delete x[q]; }); mesDe(c.t, x);
      if (cierra) cerradas.push(x);
    }
  });
  // Movimientos hechos a distancia: van a la caja abierta de la tienda (la de esa persona o la única abierta).
  mvs.forEach((mv) => {
    const sh = DB.shifts.find((x) => x.id === mv.shift);
    if (sh && !sh.t1) return;
    const ab = openShifts(), o = ab.find((x) => x.u === mv.uid) || (ab.length === 1 ? ab[0] : null);
    if (o) mv.shift = o.id;
  });
  // Cajas cerradas y cierres del día: lo que debía haber se calcula con las ventas de la tienda (siguió vendiendo).
  cerradas.forEach((sh) => { const S = shiftSummary(sh); sh.expected = S.expected; sh.diff = r2((+sh.counted || 0) - S.expected); sh.sum = S; });
  zs.forEach((z) => { z.sum = zSummary(z.date); z.z = ++DB.zseq; });
  if (vp.n) {
    vp.cajas.forEach((id) => { const sh = DB.shifts.find((x) => x.id === id); if (sh && sh.t1) { const S = shiftSummary(sh); sh.expected = S.expected; sh.diff = r2((+sh.counted || 0) - S.expected); sh.sum = S; } });
    vp.fechas.forEach((k) => { const z = DB.closes.find((x) => x.date === k); if (z) z.sum = zSummary(k, z.t); }); // mismo n.º de Z, sin cajas abiertas después
    remState.fechas = (remState.fechas || []).concat([...vp.fechas]);
    if (!quiet) log("Medio de pago cambiado (a distancia)", `${vp.n} venta${vp.n === 1 ? "" : "s"} · ${money(vp.s)} · ${METHODS[vp.de] || vp.de} → ${vp.a.split("+").map((m) => METHODS[m] || m).join(" + ")}${d.vpNota ? " · " + d.vpNota : ""}`);
  }
  // Volver a calcular un Z ya hecho (mismo n.º), solo con lo que había hasta la hora del Z.
  (d.zre || []).forEach((k) => {
    const z = DB.closes.find((x) => x.date === k); if (!z) return;
    z.sum = zSummary(k, z.t); remState.fechas = (remState.fechas || []).concat(k);
    if (!quiet) log("Cierre del día corregido (a distancia)", `Z ${z.z} · ${dmy(k)}${d.zreNota ? " · " + d.zreNota : ""}`);
  });
  (d.kx || []).forEach((e) => { const p = prod(e.p); if (p && p.stock != null) stockAdd(p, +e.q || 0, e.ty || "ajuste", (e.r ? e.r + " · " : "") + "desde otro equipo"); });
  const dc = sorRem(d.c || {}); Object.keys(dc).forEach((p) => remSetPath(p, dc[p]));
  (d.cu || []).forEach((p) => remSetPath(p, undefined));
  if (d.cierre) remCierreApply(d.cierre, quiet); // paquetes del primer «Cerrar caja» a distancia (26 oct 2026)
  if (!DB.users.some((u) => u.on && u.role === "admin")) { const a = DB.users.find((u) => u.role === "admin") || DB.users[0]; if (a) { a.on = true; a.role = "admin"; } }
  if (quiet) return;
  const quien = (meta && meta.autor) || "otro equipo";
  (d.log || []).forEach((e) => DB.log.push({ t: Date.now(), d: dkey(), u: (e.u || "Dueño") + " (a distancia)", a: e.a, x: e.x }));
  log("Cambios desde otro equipo", `${(meta && meta.resumen) || ""} · ${quien}`);
}

/* ---------- en la laptop: abrir, enviar y salir ---------- */
async function remLoad() {
  let o = null; try { o = JSON.parse(sessionStorage.getItem(REM_KEY) || "null"); } catch (e) {}
  if (!o) o = remFijoGet();
  if (!o || !o.neg || !o.sid) return false;
  try {
    const rows = []; let from = 0;
    for (;;) {
      const part = await sb(`registros?select=tipo,id,datos&negocio_id=eq.${o.neg}&tienda=eq.${encodeURIComponent(o.sid)}&borrado=eq.false&order=tipo.asc,id.asc&limit=1000&offset=${from}`);
      rows.push(...part); if (part.length < 1000) break; from += 1000;
    }
    const cfg = rows.find((r) => r.tipo === "config"); if (!cfg) throw new Error("sin tienda");
    const d = Object.assign({}, cfg.datos); CLOUD_TYPES.forEach((t) => { d[t] = []; });
    rows.forEach((r) => { if (r.tipo !== "config" && d[r.tipo]) d[r.tipo].push(r.datos); });
    const pend = await sb(`cambios?select=id,datos,resumen,creado&negocio_id=eq.${o.neg}&tienda=eq.${encodeURIComponent(o.sid)}&or=(aplicado.is.null,aplicado.lt.${REM_HASTA})&order=id.asc`);
    DB = normalize(d); DB.biz.sid = o.sid; DB.tickets = [newTicket(1)]; DB.cur = 0;
    REM = { neg: o.neg, sid: o.sid, name: o.name || DB.biz.name };
    pend.forEach((c) => remApply(c.datos, true));
    remState.sent = pend.map((c) => ({ id: c.id, res: c.resumen, t: Date.parse(c.creado), ok: false, sor: ((c.datos || {}).c || {})["cfg.sorteo.id"] }));
    Object.assign(REM, remSnap());
    const a = DB.users.find((u) => u.on && u.role === "admin") || DB.users[0]; ui.user = a.id; ui.tab = "prod";
    return true;
  } catch (e) {
    try { sessionStorage.removeItem(REM_KEY); if (e && e.message === "sin tienda") localStorage.removeItem(REM_FIJO); } catch (er) {}
    REM = null; setTimeout(() => toast("No se pudo abrir esa caja. Revisa tu internet e inténtalo otra vez.", true), 600);
    return false;
  }
}
function remSchedule(ms = 1200) { if (!REM) return; clearTimeout(remState.timer); remState.timer = setTimeout(remSend, ms); }
// Antes de imprimir tickets del sorteo a distancia: el secreto y la numeración tienen que ser los de la tienda (pudo imprimir o
// vender mientras esta pantalla seguía abierta). Sin conexión no se imprime.
async function remSorteo() {
  const c = sorC(); let t;
  try { t = (await sb(`registros?select=s:datos->cfg->sorteo,n:datos->cfg->sorN&negocio_id=eq.${REM.neg}&tienda=eq.${encodeURIComponent(REM.sid)}&tipo=eq.config&borrado=eq.false`))[0]; } catch (e) { toast("Sin conexión con la nube: hace falta para seguir la numeración de la tienda", true); return false; }
  const s = (t && t.s) || {}; remState.simp = (s.id || "") === c.id ? +s.imp || 0 : 0; // hasta dónde imprimió la tienda, según la nube
  // ¿El sorteo nuevo lo empezó este equipo y todavía no llega (o recién llegó y la tienda aún no sube su copia)?
  const mio = REM.cfg.get("cfg.sorteo.id") !== JSON.stringify(c.id) || remState.sent.some((x) => x.sor === c.id && (!x.ok || Date.now() - x.ok < 6e5));
  if ((s.id || "") !== c.id) { if (mio) return true; toast("En la tienda empezaron otro sorteo. Sal y vuelve a entrar", true); return false; }
  if (s.clv && s.clv !== c.clv) { c.clv = s.clv; REM.cfg.set("cfg.sorteo.clv", JSON.stringify(c.clv)); }
  if (+s.imp > (+c.imp || 0)) { c.imp = +s.imp; REM.cfg.set("cfg.sorteo.imp", JSON.stringify(c.imp)); }
  if (t.n && t.n.k === c.id && +t.n.n > sorLast()) DB.cfg.sorN = t.n;
  return true;
}
// Los números se reservan en la nube y recién entonces se imprimen, para que la tienda y la laptop nunca saquen los mismos (Codex, PR #24).
// "" = reservados; "red" = no se pudo; "choque" = la tienda imprimió en ese mismo momento.
const remEspera = (ms) => new Promise((r) => setTimeout(r, ms));
async function remReserva(antes) {
  const c = sorC(), yo = c.imp;
  for (let i = 0; i < 24 && remState.busy; i++) await remEspera(250);
  await remSend();
  if (REM.cfg.get("cfg.sorteo.imp") !== JSON.stringify(yo) || !(await remSorteo())) return "red";
  return remState.simp > antes && remState.simp !== yo ? "choque" : "";
}
// En la tienda, antes de imprimir: que lleguen las hojas que el dueño sacó desde otro equipo (6 s como mucho).
async function remTrae() {
  for (let i = 0; i < 24 && remState.pull; i++) await remEspera(250);
  await Promise.race([remPull(), remEspera(6000)]);
}
async function remSend() {
  if (!REM) return;
  if (remState.busy) return remSchedule(1500);
  const d = remDiff(); if (!d.n) { remPaint(); return; }
  const snap = remSnap(); // la foto se toma ya: lo que cambie mientras se envía va en el siguiente
  // Lo del sorteo va en su propio paquete, reservado para las cajas que ya lo entienden (REM_SORTEO): una versión anterior lo daría
  // por aplicado y seguiría vendiendo sin dar tickets.
  const so = {}, co = {}, base = { negocio_id: REM.neg, tienda: REM.sid, dispositivo: cloudLoad().dev }, filas = []; Object.keys(d.c).forEach((p) => { (p.startsWith("cfg.sorteo.") ? so : co)[p] = d.c[p]; });
  const ns = Object.keys(so).length, otros = d.n > ns;
  if (otros) filas.push({ ...base, datos: { r: d.r, kx: d.kx, log: d.log, c: co, cu: d.cu }, resumen: remResumen({ ...d, c: co }), aplicado: null });
  if (ns) filas.push({ ...base, datos: { r: [], kx: [], log: otros ? [] : d.log, c: so, cu: [] }, resumen: "sorteo", aplicado: REM_SORTEO });
  remState.busy = true; remState.err = ""; remPaint();
  try {
    const row = await sb("cambios", { method: "POST", headers: { Prefer: "return=representation" }, body: filas });
    Object.assign(REM, snap);
    row.forEach((x) => remState.sent.push({ id: x.id, res: x.resumen, t: Date.now(), ok: false, sor: ((x.datos || {}).c || {})["cfg.sorteo.id"] }));
    remWatchSoon(8000);
  } catch (e) {
    remState.err = navigator.onLine ? "No se pudo enviar. Se reintenta solo." : "Sin internet: tus cambios esperan.";
    remSchedule(10000);
  } finally { remState.busy = false; remPaint(); }
}
// ¿La caja ya los aplicó? Se pregunta seguido mientras falte alguno.
function remWatchSoon(ms) { clearTimeout(remState.watch); remState.watch = setTimeout(remWatch, ms); }
async function remWatch() {
  const ids = remState.sent.filter((x) => !x.ok).map((x) => x.id);
  if (!REM || !ids.length) return;
  try {
    const l = await sb(`cambios?select=id,aplicado&id=in.(${ids.join(",")})`);
    l.forEach((c) => { const x = remState.sent.find((y) => y.id === c.id); if (x && c.aplicado && c.aplicado >= REM_HASTA) { x.ok = Date.parse(c.aplicado); } }); // antes de esa fecha = reservado, aún no llega
    remPaint();
  } catch (e) {}
  if (remState.sent.some((x) => !x.ok)) remWatchSoon(15000);
}
async function remSalir() {
  if (remState.busy) { toast("Enviando tus cambios…"); return setTimeout(remSalir, 1200); }
  if (REM && remDiff().n) { await remSend(); if (remState.err) return toast("Aún no se envían tus cambios. Revisa tu internet antes de salir.", true); }
  try { sessionStorage.removeItem(REM_KEY); localStorage.removeItem(REM_FIJO); } catch (e) {}
  location.reload();
}
function remGo(neg, sid, name) {
  const copia = sid === DB.biz.sid && !cloudLoad().ver;
  confirmBox(`¿Manejar la caja de ${name} desde aquí?`, "Manejar", () => {
    if (copia) { cloud.st.ver = true; cloudStore(); } // este equipo era una copia: deja de ser caja (no sube ni recibe como ella)
    try { sessionStorage.setItem(REM_KEY, JSON.stringify({ neg, sid, name })); if (cloudLoad().ver) localStorage.setItem(REM_FIJO, JSON.stringify({ neg, sid, name })); } catch (e) { return toast("Este navegador no lo permite", true); }
    location.reload();
  }, false, copia ? "Este equipo tiene una copia de esa caja: desde ahora deja de ser caja (no sube ni recibe nada como ella) y solo la maneja a distancia. Lo que tenía guardado no se borra. Hazlo solo en tu celular o laptop, nunca en la caja de la tienda." : "Los datos de este equipo no se tocan. Lo que cambies le llega solo a su caja en un minuto, cuando esté prendida y con internet. Vender se hace solo allá; la Caja (gastos, turnos y cierre del día) también desde aquí.");
}
function remPickHtml(neg, tiendas, cli = []) {
  // Si una caja de cliente tiene el mismo código que una de «Tu negocio» y es más nueva, la nuestra es una copia vieja
  // (31 oct 2026: David manejaba la copia de su laptop, del 27 oct, y no veía las ventas de la caja de verdad).
  const nueva = new Map(); cli.forEach((t) => { const d = Date.parse(t.actualizado) || 0; if (d > (nueva.get(t.tienda) || 0)) nueva.set(t.tienda, d); });
  const vieja = (t) => (nueva.get(t.tienda) || 0) > (Date.parse(t.actualizado) || 0);
  const it = (t, n, mine) => `<button class="it" data-a="remone" data-n="${esc(n)}" data-s="${esc(t.tienda)}" data-name="${esc(tiendaNom(t))}"><div class="t"><b>${esc(tiendaNom(t))}</b><small>${!mine && t.correo ? esc(t.correo) + " · " : ""}${t.negocio && t.nombre ? esc(t.nombre) + " · " : ""}Código ${esc(t.tienda)} · última copia ${fmtDT(Date.parse(t.actualizado))}${t.tienda === DB.biz.sid && !cloudLoad().ver ? " · este equipo tiene una copia" : ""}${mine && vieja(t) ? `</small><small class="loss">Copia vieja: la caja de verdad está abajo, en «Cajas de tus clientes»` : ""}</small></div></button>`;
  return `<h2>¿Qué caja quieres manejar?</h2><p class="muted" style="margin-bottom:12px">Cambia sus productos, precios, clientes, proveedores, usuarios, ajustes, vitrina y caja desde aquí.</p>
    ${(() => { const mias = tiendas.length ? `${cli.length ? `<h3 class="remh">Tu negocio</h3>` : ""}<div class="list">${tiendas.map((t) => it(t, neg, true)).join("")}</div>` : "",
      suyas = cli.length ? `<h3 class="remh">Cajas de tus clientes <small class="muted">· te dieron permiso</small></h3><div class="list">${cli.map((t) => it(t, t.neg, false)).join("")}</div>` : "";
      return tiendas.some(vieja) ? suyas + mias : mias + suyas; })()}
    <div class="btns"><button class="btn sec" data-a="close">Cancelar</button></div>`;
}
// Cajas de clientes que le dieron permiso de soporte al proveedor (pedido de David, 26 oct 2026: «ya me dio acceso pero no me aparece al manejar caja»).
async function remClientes() {
  const st = cloudLoad(); if (!st.admin) return [];
  const out = [];
  try {
    const ns = await sb("rpc/admin_negocios", { method: "POST", body: {} });
    for (const n of (ns || []).filter((n) => n.id !== st.neg && n.soporte_hasta && Date.parse(n.soporte_hasta) > Date.now())) {
      try { const r = await sb(`registros?select=tienda,actualizado,nombre:datos->biz->>store,negocio:datos->biz->>name&negocio_id=eq.${n.id}&tipo=eq.config&borrado=eq.false&order=actualizado.desc`); r.forEach((x) => out.push({ ...x, neg: n.id, correo: n.correo || "" })); } catch (e) {}
    }
  } catch (e) {}
  return out;
}
async function remPick() {
  try {
    const dev = cloudLoad().dev, ver = cloudLoad().ver;
    // La tienda de este equipo no se ofrece… salvo que en la nube la escriba OTRO equipo: entonces este es solo una
    // copia (p. ej. un celular donde se usó «Recuperar una tienda» de la caja de la tienda) y sí se puede manejar.
    const [t0, cli] = await Promise.all([cloudTiendas(), remClientes()]);
    const t = t0.filter((x) => ver || x.tienda !== DB.biz.sid || (x.dispositivo && x.dispositivo !== dev));
    if (!t.length && !cli.length) return toast(cloudLoad().admin ? "No hay otra caja de tu negocio y ningún cliente te dio permiso de soporte" : "No hay otra caja de tu negocio en la nube");
    openModal(remPickHtml(cloudLoad().neg, t, cli));
  } catch (e) { toast("Sin conexión con la nube", true); }
}
async function remCliente(id) {
  try {
    const t = await sb(`registros?select=tienda,actualizado,nombre:datos->biz->>store,negocio:datos->biz->>name&negocio_id=eq.${id}&tipo=eq.config&borrado=eq.false&order=actualizado.desc`);
    if (!t.length) return toast("Ese cliente aún no tiene cajas en la nube");
    if (t.length === 1) return remGo(id, t[0].tienda, tiendaNom(t[0]));
    openModal(remPickHtml(id, t));
  } catch (e) { toast("No se pudo: el cliente debe darte acceso de soporte", true); }
}

/* ---------- cerrar la caja del día a distancia (pedido de David, 26 oct 2026: «quiero cerrar caja desde mi laptop») ---------- */
// La laptop no ve el cajón: alguien de la tienda le dice cuánto hay y él lo escribe. Va como un cambio más (`cierre`);
// la caja de la tienda cierra esas cajas con lo que debe haber EN ESE MOMENTO (puede seguir vendiendo hasta que llegue)
// y, si ya no queda ninguna abierta, hace el cierre del día (Z). Nada se imprime solo.
function remCierreApply(ci, quiet) {
  if (!ci) return;
  const por = (ci.autor || "Dueño") + " (a distancia)", k = ci.k || dkey(), dias = [k];
  (ci.cajas || []).forEach((c) => {
    const sh = DB.shifts.find((x) => x.id === c.id && !x.t1); if (!sh) return;
    const S = shiftSummary(sh), counted = r2(+c.counted || 0);
    Object.assign(sh, { t1: Date.now(), d1: dkey(), q: {}, counted, expected: S.expected, diff: r2(counted - S.expected), note: "Cerrada a distancia", by: por, sum: S });
    dias.push(sh.d0);
    if (!quiet) log("Cierre de caja", `${sh.un}: esperado ${money(S.expected)}, contado ${money(counted)} · ${por}`);
  });
  const quedan = openShifts();
  if (!quedan.length && !DB.closes.some((x) => x.date === k)) {
    const z = { id: uid(), z: ++DB.zseq, date: k, t: Date.now(), un: por, sum: zSummary(k) };
    DB.closes.push(z); if (!quiet) log("Cierre del día", `Z ${z.z} · ${dmy(k)} · ${por}`);
  } else if (quedan.length && !quiet) log("Cierre del día pendiente", `Falta cerrar la caja de ${quedan.map((x) => x.un).join(", ")}`);
  if (!quiet) save(...dias);
}
function remCierreUI() {
  const k = dkey(), abiertas = openShifts(), z = DB.closes.some((x) => x.date === k);
  if (!abiertas.length && z) return toast("Su caja ya tiene el cierre de hoy");
  if (!abiertas.length && !DB.sales.some((x) => x.date === k) && !DB.shifts.some((x) => x.d0 === k)) return toast("Hoy su caja no tiene ventas ni cajas abiertas");
  openModal(`<h2>Cerrar caja del día</h2><p class="muted" style="margin-bottom:10px">${esc(REM.name)} · ${dmy(k)}</p>
    ${abiertas.length ? `<p class="rch">Escribe cuánto contaron en el cajón:</p>${abiertas.map((sh) => { const S = shiftSummary(sh); return `<div class="rcrow"><div class="rcwho"><b>${esc(sh.un)}</b><small>Abrió ${hhmm(sh.t0)} · debe haber <b class="num">${money(S.expected)}</b></small></div><label class="llbox"><i>S/</i><input class="num rcq" data-id="${sh.id}" data-e="${S.expected}" inputmode="decimal" placeholder="0.00" autocomplete="off" aria-label="Cuánto contaron en la caja de ${esc(sh.un)}"></label><small class="rcres" data-r="${sh.id}"></small></div>`; }).join("")}`
      : `<p style="margin-bottom:8px">No hay cajas abiertas: se hará el cierre del día (Z).</p>`}
    <p class="muted sm">Su caja lo hace sola en un minuto si está prendida y con internet. Si venden algo más antes, allá se vuelve a calcular lo que debe haber.</p>
    <div class="btns h"><button class="btn sec" data-a="close">Cancelar</button><button class="btn" id="rcok" data-a="remcierreok" data-enter${abiertas.length ? " disabled" : ""}>Cerrar caja del día</button></div>`, "rcsheet");
  const upd = () => {
    const ins = $$("#modal .rcq"); let all = true;
    ins.forEach((i) => {
      const r = $(`#modal [data-r="${i.dataset.id}"]`), v = i.value.trim();
      if (v === "") { all = false; if (r) { r.textContent = ""; r.className = "rcres"; } return; }
      const d = r2(num(v) - +i.dataset.e);
      if (r) { r.textContent = d === 0 ? "Cuadra ✓" : d < 0 ? `Falta ${money(-d)}` : `Sobra ${money(d)}`; r.className = "rcres " + (d === 0 ? "ok" : d < 0 ? "short" : "over"); }
    });
    const b = $("#rcok"); if (b) b.disabled = !all;
  };
  $$("#modal .rcq").forEach((i) => { i.oninput = upd; });
  setTimeout(() => { const i = $("#modal .rcq"); if (i) i.focus(); }, 40);
}
// Se cierra aquí mismo (como en la tienda) y viaja con los demás cambios; allá se recalcula lo que debía haber.
function remCierreSend() {
  const ins = $$("#modal .rcq");
  if (ins.some((i) => i.value.trim() === "")) return toast("Escribe cuánto contaron en cada caja");
  const k = dkey(), u = me(), por = ((u && u.name) || "Dueño") + " (a distancia)", dias = [k];
  ins.forEach((i) => {
    const sh = DB.shifts.find((x) => x.id === i.dataset.id && !x.t1); if (!sh) return;
    const S = shiftSummary(sh), counted = r2(num(i.value));
    Object.assign(sh, { t1: Date.now(), d1: k, q: {}, counted, expected: S.expected, diff: r2(counted - S.expected), note: "Cerrada a distancia", by: por, sum: S });
    dias.push(sh.d0); log("Cierre de caja", `${sh.un}: contado ${money(counted)}`);
  });
  let z = null;
  if (!openShifts().length && !DB.closes.some((x) => x.date === k)) {
    z = { id: uid(), z: ++DB.zseq, date: k, t: Date.now(), un: por, sum: zSummary(k) };
    DB.closes.push(z); log("Cierre del día", `Z ${z.z} · ${dmy(k)}`);
  }
  save(...dias); closeModal(); render();
  toast("Listo: su caja se cierra en un minuto si está prendida y con internet");
}

/* ---------- barra «Manejando la caja de…» ---------- */
function remPaint() {
  if (!REM) return;
  let el = $("#rembar");
  if (!el) { el = document.createElement("div"); el.id = "rembar"; el.setAttribute("role", "status"); document.body.appendChild(el); document.documentElement.classList.add("rem"); }
  const falta = remState.sent.filter((x) => !x.ok).length, pend = remDiff().n;
  const st = remState.busy ? ["env", "Enviando tus cambios…"] : remState.err ? ["err", remState.err]
    : falta || pend ? ["esp", `Esperando a su caja · ${falta + (pend ? 1 : 0)} ${falta + (pend ? 1 : 0) === 1 ? "envío" : "envíos"}`]
    : remState.sent.length ? ["ok", "Su caja ya aplicó todo"] : ["ok", "Lo que cambies se envía solo"];
  const html = `<span class="rb-dot ${st[0]}" aria-hidden="true"></span><span class="rb-tx"><b>Manejando: ${esc(REM.name)}</b><small>${esc(st[1])}</small></span><button class="rb-btn" data-a="remver">Ver</button><button class="rb-btn out" data-a="remsalir">Salir</button>`;
  if (el.innerHTML !== html) el.innerHTML = html;
  if (ui.tab === "aj" && ui.atab === "nube" && !modalOpen() && $("#remlist")) $("#remlist").innerHTML = remListHtml();
}
function remListHtml() {
  if (!remState.sent.length) return `<p class="muted">Aún no envías cambios.</p>`;
  return remState.sent.slice().reverse().slice(0, 30).map((x) => `<div class="kv"><span>${esc(x.res)}<small class="muted"> · ${hhmm(x.t)}</small></span><b class="${x.ok ? "" : "muted"}">${x.ok ? "✓ Aplicado " + hhmm(x.ok) : "Esperando a su caja"}</b></div>`).join("");
}
// En Ajustes › Nube mientras se maneja otra caja.
function remSettingsHtml() {
  return `<div class="card"><h2>Manejando: ${esc(REM.name)}</h2><p class="muted" style="margin-bottom:10px">Lo que cambias aquí (productos, precios, stock, clientes, proveedores, usuarios, ajustes, vitrina y caja) se envía solo. Su caja lo aplica en un minuto si está prendida y con internet; si no, cuando se conecte.</p>
    <div class="kv"><span>Código de la caja</span><b>${esc(REM.sid)}</b></div>
    <h3 style="margin:12px 0 6px">Lo que enviaste</h3><div id="remlist">${remListHtml()}</div>
    <p class="muted sm" style="margin-top:10px">Vender, anular ventas y cobrar deudas se hacen solo en la caja de la tienda. La Caja sí: gastos, Yapes, abrir, cambiar turno y cerrar la caja del día (te dicen cuánto contaron y tú lo escribes).</p>
    <div class="btns h"><button class="btn sec" data-a="remcierre">Cerrar caja del día</button><button class="btn" data-a="remsalir">Salir y volver a mi caja</button></div></div>`;
}
function remOfrecerHtml() {
  return `<div class="card"><h2>Manejar otra caja</h2><p class="muted" style="margin-bottom:10px">Cambia productos, precios, stock, clientes, usuarios, ajustes, vitrina y caja de otra caja de tu negocio${cloudLoad().admin ? " (o de un cliente que te dio permiso)" : ""} desde este equipo. Su caja recibe los cambios sola en un minuto. Tus datos de aquí no se tocan.</p><button class="btn sec" data-a="rempick">Elegir caja</button></div>`;
}

/* ---------- en la caja de la tienda: recibir y aplicar ---------- */
// Cambios que solo entiende una versión nueva llegan con «aplicado» en una fecha del año 2000: 2000-01-01 = medio de
// pago de ventas (`vp`, 10 dic 2026), 2000-01-02 = volver a calcular un Z (`zre`) y movimientos `fijo` (11 dic 2026),
// 2001-01-01 = `vp` con `pays` (una venta pagada con dos medios, 12 dic 2026), 2002-01-01 = productos con `pack` («lleva 3
// por S/ 1», 17 dic 2026), 2003-01-01 = ajustes del sorteo (`REM_SORTEO`, 24 dic 2026: los manda `remSend` solo). Esta versión toma
// todo lo anterior a 2004 (`REM_HASTA`); la del 17 dic tomaba hasta 2003, la del 12 dic hasta 2002, la del
// 11 dic solo el año 2000 y la del 10 dic solo 2000-01-01, así no marcan como aplicado lo que no entienden.
const REM_NUEVA = "2000-01-01T00:00:00Z", REM_SORTEO = "2003-01-01T00:00:00Z", REM_HASTA = "2004-01-01T00:00:00Z";
// Ids ya aplicados aquí: si falla el «aplicado» en la nube, no se aplican dos veces. Desde el 13 dic 2026 van en `DB.remOk`,
// que se guarda en la misma escritura que los datos que cambiaron: antes iban a localStorage ANTES de guardar los datos y, con
// un corte de luz justo en ese momento, el cambio quedaba como aplicado sin estarlo (lo encontró Codex). La lista vieja de
// localStorage (`cf-rem-ok`) se sigue leyendo para no volver a aplicar lo de antes.
const REM_OK_KEY = "cf-rem-ok";
function remOkList() { let l = []; try { const x = JSON.parse(localStorage.getItem(REM_OK_KEY) || "[]"); if (Array.isArray(x)) l = x; } catch (e) {} return [...new Set(l.concat(Array.isArray(DB.remOk) ? DB.remOk : []))]; }
async function remPull() {
  if (REM || !cloudOn() || cloudLoad().ver || remState.pull || !navigator.onLine) return;
  remState.pull = true;
  try {
    const s = cloudLoad();
    // Si en la nube esta tienda la escribe OTRO equipo, este es una copia: no recibe (los cambios son para la caja de verdad).
    if (!remState.dueno || Date.now() - remState.dueno.t > 6e5) {
      const c = await sb(`registros?select=dispositivo&negocio_id=eq.${s.neg}&tienda=eq.${encodeURIComponent(DB.biz.sid)}&tipo=eq.config&limit=1`);
      remState.dueno = { t: Date.now(), dev: c[0] && c[0].dispositivo };
    }
    if (remState.dueno.dev && remState.dueno.dev !== s.dev) return;
    // Cambios para versiones nuevas: ver REM_HASTA.
    const l = await sb(`cambios?select=id,datos,resumen,autor&negocio_id=eq.${s.neg}&tienda=eq.${encodeURIComponent(DB.biz.sid)}&or=(aplicado.is.null,aplicado.lt.${REM_HASTA})&order=id.asc&limit=40`);
    if (!l.length) return;
    const ok = remOkList(), nuevos = l.filter((c) => !ok.includes(c.id));
    if (nuevos.length && modalOpen()) { setTimeout(remPull, 15000); return; } // está cobrando o con una ventana: espera a que termine
    nuevos.forEach((c) => { remApply(c.datos, false, c); ok.push(c.id); });
    if (nuevos.length) mkFix();
    if (nuevos.length) {
      DB.remOk = nuevos.map((c) => c.id).concat((DB.remOk || []).filter((id) => !nuevos.some((c) => c.id === id))).slice(0, 400);
      const f = remState.fechas || []; remState.fechas = [];
      save(...f); flush(); // se escribe YA (no por tandas): abajo se le dice a la nube que quedó aplicado
      toast(`Cambios del dueño: ${nuevos.map((c) => c.resumen).join(" · ")}`);
      imgRefresh(0); // vuelve a pintar cuando no estés escribiendo
    }
    await sb(`cambios?id=in.(${l.map((c) => c.id).join(",")})`, { method: "PATCH", headers: { Prefer: "return=minimal" }, body: { aplicado: new Date().toISOString(), aplicado_por: s.dev } });
  } catch (e) {} finally { remState.pull = false; }
}
function remBoot() {
  if (REM) { remPaint(); remWatchSoon(2000); setInterval(remPaint, 30000); return; }
  setTimeout(remPull, 4000);
  setInterval(remPull, 60000);
  window.addEventListener("online", () => setTimeout(remPull, 2000));
}

act({
  remcierre: () => { if (!REM) return; if (modalOpen()) closeModal(); ui.tab = "caja"; ui.date = dkey(); render(); remCierreUI(); },
  remcierreok: () => { if (REM) remCierreSend(); },
  remver: () => { if (modalOpen()) closeModal(); ui.tab = "aj"; ui.atab = "nube"; render(); },
  remsalir: () => remSalir(),
  rempick: () => remPick(),
  // Equipo nuevo (celular del dueño): no se vuelve caja, solo maneja la suya. Si hay una sola tienda va directo.
  remfresh: async () => {
    closeModal(); cloud.st.ver = true; cloudStore(); ui.tab = "aj"; ui.atab = "nube"; render();
    try {
      const t = await cloudTiendas();
      if (!t.length) return toast("Aún no hay cajas de tu negocio en la nube");
      if (t.length === 1) return remGo(cloudLoad().neg, t[0].tienda, tiendaNom(t[0]));
      openModal(remPickHtml(cloudLoad().neg, t));
    } catch (e) { toast("Sin conexión con la nube", true); }
  },
  remcli: (el) => remCliente(el.dataset.id),
  remone: (el) => { closeModal(); remGo(el.dataset.n, el.dataset.s, el.dataset.name); }
});
