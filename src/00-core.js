/* ===================== 00 · NÚCLEO: utilidades, datos y guardado ===================== */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const pad = (n, l = 2) => String(n).padStart(l, "0");
const dkey = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const pk = (k) => { const [y, m, d] = k.split("-").map(Number); return new Date(y, m - 1, d || 1); };
const addD = (k, n) => { const d = pk(k); d.setDate(d.getDate() + n); return dkey(d); };
const r2 = (n) => Math.round((+n || 0) * 100 + Number.EPSILON * 100) / 100;
const r3 = (n) => Math.round((+n || 0) * 1000) / 1000;
const r4 = (n) => Math.round((+n || 0) * 10000) / 10000; // costo de lo que se cobra por monto (pollo: S/ 0.0815 cada S/ 0.10)
const fmtQ = (n) => String(+(+n || 0).toFixed(3));
const money = (n) => "S/ " + r2(n).toFixed(2);
const num = (v) => { const n = parseFloat(String(v ?? "").replace(/\s/g, "").replace(",", ".")); return isFinite(n) ? n : 0; };
const normCalc = (s) => String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
// norm() se usa por cada producto en cada tecla de la búsqueda: se recuerda el resultado (nombres de productos se repiten mucho).
const normMemo = new Map();
const norm = (s) => { if (s == null || s === "") return ""; const k = typeof s === "string" ? s : String(s), h = normMemo.get(k); if (h !== undefined) return h; const v = normCalc(k); if (normMemo.size > 80000) normMemo.clear(); normMemo.set(k, v); return v; };
// Buscar por palabras sueltas, en cualquier orden: «manz vin» encuentra «Vinagre de manzana». q ya viene con norm().
// Las palabras de cada nombre y de lo buscado se separan una sola vez (se repetía por cada producto en cada tecla).
const wordsMemo = new Map();
const wordsOf = (n) => { let w = wordsMemo.get(n); if (!w) { w = n.split(/\s+/); if (wordsMemo.size > 80000) wordsMemo.clear(); wordsMemo.set(n, w); } return w; };
let nhQ = null, nhW = [];
const qWords = (q) => { if (q !== nhQ) { nhQ = q; nhW = q.split(/\s+/).filter(Boolean); } return nhW; };
const nameHit = (name, q) => { const n = norm(name), pw = wordsOf(n), ws = qWords(q); for (let i = 0; i < ws.length; i++) { const w = ws[i]; let ok = w.length >= 3 && n.includes(w); for (let j = 0; !ok && j < pw.length; j++) ok = pw[j].startsWith(w); if (!ok) return false; } return true; };
// Primero los que empiezan con lo escrito, luego los que lo tienen en otra palabra, al final el resto.
// Igual que nameHit, pero cada palabra puede estar en el nombre o en la categoría.
const nameCatHit = (name, cat, q) => { const n = norm(name), c = norm(cat), pw = wordsOf(n), cw = c ? wordsOf(c) : [], ws = qWords(q); for (let i = 0; i < ws.length; i++) { const w = ws[i]; let ok = w.length >= 3 && (n.includes(w) || (c && c.includes(w))); for (let j = 0; !ok && j < pw.length; j++) ok = pw[j].startsWith(w); for (let j = 0; !ok && j < cw.length; j++) ok = cw[j].startsWith(w); if (!ok) return false; } return true; };
const nameRank = (name, q) => { const ws = qWords(q), n = norm(name); if (!ws.length || n.startsWith(ws[0])) return 0; return wordsOf(n).some((w) => w.startsWith(ws[0])) ? 1 : 2; };
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
// Formateadores creados una sola vez: toLocale…String con opciones crea uno nuevo en cada llamada (lento en listas largas). Mismo texto.
const F_HM = new Intl.DateTimeFormat("es-PE", { hour: "2-digit", minute: "2-digit" }), F_D = new Intl.DateTimeFormat("es-PE"), F_WD = new Intl.DateTimeFormat("es-PE", { weekday: "short", day: "numeric", month: "short" });
const hhmm = (ts) => F_HM.format(new Date(ts));
const dmy = (k) => k.split("-").reverse().join("/");
const fmtDT = (ts) => F_D.format(new Date(ts)) + " " + hhmm(ts);
const fmtDate = (k) => {
  const t = dkey();
  if (k === t) return "Hoy";
  if (k === addD(t, -1)) return "Ayer";
  return F_WD.format(pk(k));
};
const MONTHS = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
const monthName = (m) => { const [y, mm] = m.split("-"); return MONTHS[+mm - 1] + " " + y; };
const parseQty = (v) => {
  v = String(v).trim().toLowerCase().replace(",", ".");
  const grams = /\d\s*(g|gr)$/.test(v);
  v = v.replace(/\s*(kg|gr|g)$/, "");
  let n;
  if (v.includes("/")) { const [a, b] = v.split("/").map(parseFloat); n = b ? a / b : 0; } else n = parseFloat(v);
  n = isFinite(n) ? n : 0;
  return grams ? n / 1000 : n;
};
const fmtPhone = (v) => String(v || "").replace(/\D/g, "").replace(/(\d{3})(?=\d)/g, "$1 ").trim();
const parseAmounts = (s) => String(s).replace(/(\d),(\d{1,2})(?!\d)/g, "$1.$2").split(/[\s;,]+/).map((x) => parseFloat(x)).filter((n) => isFinite(n) && n > 0).map(r2);

const METHODS = { efectivo: "Efectivo", yape: "Yape", plin: "Plin", bcp: "BCP", culqi: "Culqi", tarjeta: "Tarjeta", transferencia: "Transferencia", central: "Caja central", credito: "Crédito", puntos: "Puntos" };
const DOCS = { NV: "Nota de venta", B: "Boleta", F: "Factura" };
const DENOMS = [200, 100, 50, 20, 10, 5, 2, 1, 0.5, 0.2, 0.1];
const paysOf = (s) => (s.pays && s.pays.length ? s.pays : [{ m: s.method || "efectivo", amt: s.total }]);
const methodLabel = (s) => { const p = paysOf(s); return p.length > 1 ? p.map((x) => `${METHODS[x.m] || x.m} ${money(x.amt)}`).join(" + ") : METHODS[p[0].m] || p[0].m; };
const docNo = (s) => (s.doc ? `${s.doc.s}-${pad(s.doc.n, 8)}` : "#" + pad(s.id, 4));
const docShort = (s) => (s.doc ? `${s.doc.s}-${s.doc.n}` : "#" + s.id);

// Importe en letras para el comprobante: "SON: DIEZ CON 50/100 SOLES"
function letras(n) {
  const U = ["", "UNO", "DOS", "TRES", "CUATRO", "CINCO", "SEIS", "SIETE", "OCHO", "NUEVE", "DIEZ", "ONCE", "DOCE", "TRECE", "CATORCE", "QUINCE", "DIECISÉIS", "DIECISIETE", "DIECIOCHO", "DIECINUEVE", "VEINTE", "VEINTIUNO", "VEINTIDÓS", "VEINTITRÉS", "VEINTICUATRO", "VEINTICINCO", "VEINTISÉIS", "VEINTISIETE", "VEINTIOCHO", "VEINTINUEVE"];
  const D = ["", "", "", "TREINTA", "CUARENTA", "CINCUENTA", "SESENTA", "SETENTA", "OCHENTA", "NOVENTA"];
  const C = ["", "CIENTO", "DOSCIENTOS", "TRESCIENTOS", "CUATROCIENTOS", "QUINIENTOS", "SEISCIENTOS", "SETECIENTOS", "OCHOCIENTOS", "NOVECIENTOS"];
  const h = (x) => {
    if (!x) return ""; if (x === 100) return "CIEN";
    const c = Math.floor(x / 100), r = x % 100;
    let s = C[c];
    if (r) s += (s ? " " : "") + (r < 30 ? U[r] : D[Math.floor(r / 10)] + (r % 10 ? " Y " + U[r % 10] : ""));
    return s;
  };
  n = r2(Math.abs(n));
  const ent = Math.floor(n + 1e-9), cent = Math.round((n - ent) * 100);
  const mill = Math.floor(ent / 1e6), mil = Math.floor((ent % 1e6) / 1000), rest = ent % 1000;
  let s = "";
  if (mill) s += mill === 1 ? "UN MILLÓN" : h(mill) + " MILLONES";
  if (mil) s += (s ? " " : "") + (mil === 1 ? "MIL" : h(mil) + " MIL");
  if (rest) s += (s ? " " : "") + h(rest);
  if (!s) s = "CERO";
  s = s.replace(/VEINTIUNO (MIL|MILLONES)/g, "VEINTIÚN $1").replace(/(^| )UNO (MIL|MILLONES)/g, "$1UN $2");
  return `${s} CON ${pad(cent)}/100 SOLES`;
}

// RUC peruano: 11 dígitos con dígito verificador. DNI: 8 dígitos.
function rucOk(r) {
  r = String(r || "").trim();
  if (!/^(10|15|16|17|20)\d{9}$/.test(r)) return false;
  const w = [5, 4, 3, 2, 7, 6, 5, 4, 3, 2];
  const s = w.reduce((a, x, i) => a + x * +r[i], 0);
  let d = 11 - (s % 11); if (d === 10) d = 0; else if (d === 11) d = 1;
  return d === +r[10];
}
const dniOk = (d) => /^\d{8}$/.test(String(d || "").trim());

/* ---------- permisos ---------- */
const PERMS = [
  ["cobrar", "Cobrar ventas"], ["descuento", "Hacer descuentos"], ["credito", "Vender al crédito (fiado)"],
  ["anular", "Anular ventas"], ["devolver", "Hacer devoluciones"], ["precios", "Crear y editar productos y precios"],
  ["stock", "Ingresos, ajustes y transferencias de stock"], ["clientes", "Crear y editar clientes"], ["abonos", "Cobrar deudas de clientes"],
  ["caja", "Abrir y cerrar su caja, anotar gastos"], ["cierre", "Cierre del día y de períodos"], ["reportes", "Ver reportes y liquidaciones"],
  ["costos", "Ver costos y ganancias"], ["limite", "Vender pasando el límite de crédito"], ["libre", "Vender por voz algo que no está en productos"], ["personal", "Ver y pagar al personal (sueldos y adelantos)"], ["ajustes", "Ajustes, usuarios y respaldos"]
];
const ROLE_LABEL = { admin: "Administrador", cajero: "Cajero", vendedor: "Vendedor (preventa)" };
const DEF_ROLES = () => ({
  admin: PERMS.map((p) => p[0]),
  cajero: ["cobrar", "descuento", "credito", "clientes", "abonos", "caja"],
  vendedor: ["clientes"]
});
const SENSITIVE = { limite: "Pasar el límite de crédito", anular: "Anular venta", devolver: "Devolución", descuento: "Descuento", cierre: "Cierre", credito: "Venta al crédito", precios: "Editar productos", stock: "Cambiar stock", ajustes: "Ajustes", reportes: "Reportes", caja: "Caja", personal: "Personal", abonos: "Cobrar deuda", clientes: "Clientes", costos: "Costos", cobrar: "Cobrar" };

/* ---------- modelo de datos ---------- */
const newTicket = (n) => ({ n, name: "", items: [], disc: 0, client: "", doc: "", mesa: 0, prev: 0 });
const defCfg = () => ({
  mute: false, yapeNum: "", yapeQr: "", plinNum: "", payName: "", igv: 18, igvOn: true, paper: 80, autoPrint: false, redAuto: true, tables: 0,
  pts: { on: false, per: 1, val: 0.02, min: 100 }, lock: 3, tile: "m", view: "scan", showImg: true, needShift: false, negStock: false,
  scale: { baud: 9600, cmd: "", unit: "auto", fmt: "8N1" }, labels: { on: true, pre: 2, len: 5, kind: "peso" },
  series: { NV: { s: "NV01", n: 0 }, B: { s: "B001", n: 0 }, F: { s: "F001", n: 0 } }, docDef: "NV", lastBackup: 0
});
const blank = () => ({
  v: 5,
  biz: { name: "Mi negocio", ruc: "", addr: "", phone: "", foot: "¡Gracias por su compra!", store: "Tienda principal", sid: "T" + uid().slice(-5).toUpperCase() },
  cfg: defCfg(), roles: DEF_ROLES(),
  users: [{ id: "u1", name: "Administrador", role: "admin", pin: "", on: true }],
  products: [], clients: [], sales: [], moves: [], kx: [], log: [], shifts: [], closes: [], periods: [], prev: [], stores: {}, recv: [], supp: [], sm: [], staff: [], stm: [],
  tickets: [newTicket(1)], cur: 0, tseq: 1, seq: 0, pseq: 0, zseq: 0, opening: {}, counts: {}
});
const pinHash = (p) => { let h = 5381; for (const c of p + "|cf") h = ((h * 33) ^ c.charCodeAt(0)) >>> 0; return String(h); };

// Convierte datos de versiones anteriores (v1-v3) y completa campos nuevos sin perder nada.
function normalize(o) {
  const d = blank();
  if (!o || typeof o !== "object") return wire(d);
  const old = !o.v || o.v < 4;
  const db = Object.assign(d, o);
  if (old) {
    db.biz = Object.assign(blank().biz, { name: typeof o.biz === "string" ? o.biz : "Mi negocio" });
    db.cfg = Object.assign(defCfg(), { mute: !!o.mute, yapeNum: o.yapeNum || "", plinNum: o.plinNum || "", payName: o.payName || "", lastBackup: o.lastBackup || 0 });
    db.users = [{ id: "u1", name: "Administrador", role: "admin", pin: o.pin || "", on: true }];
    ["pin", "mute", "yapeNum", "plinNum", "payName", "lastBackup"].forEach((k) => delete db[k]);
    let maxId = 0;
    (db.sales || []).forEach((s) => {
      maxId = Math.max(maxId, s.id || 0);
      if (!s.doc) s.doc = { type: "NV", s: "NV01", n: s.id };
      if (!s.pays) s.pays = [{ m: s.method || "efectivo", amt: s.total }];
      s.user = s.user || "u1"; s.uname = s.uname || "Administrador";
      if (s.void === true) s.void = { t: s.t, u: "Administrador", why: "" };
    });
    db.cfg.series.NV.n = Math.max(db.cfg.series.NV.n, maxId);
    (db.moves || []).forEach((m) => { m.u = m.u || "Administrador"; });
    db.v = 4;
  }
  db.biz = Object.assign(blank().biz, db.biz);
  const oc = db.cfg || {};
  db.cfg = Object.assign(defCfg(), oc);
  ["pts", "scale", "labels"].forEach((k) => { db.cfg[k] = Object.assign(defCfg()[k], oc[k] || {}); });
  db.cfg.series = Object.assign(defCfg().series, oc.series || {});
  if ((db.v || 0) < 5) { db.cfg.needShift = false; db.v = 5; } // v5: la caja se abre sola al primer cobro
  db.roles = Object.assign(DEF_ROLES(), db.roles || {});
  db.roles.admin = PERMS.map((p) => p[0]);
  if (!Array.isArray(db.users) || !db.users.length) db.users = blank().users;
  ["products", "clients", "sales", "moves", "kx", "log", "shifts", "closes", "periods", "prev", "recv", "supp", "sm", "staff", "stm"].forEach((k) => { if (!Array.isArray(db[k])) db[k] = []; });
  if (!db.stores || typeof db.stores !== "object") db.stores = {};
  db.products.forEach((p) => {
    if (!p.id) p.id = uid();
    if (p.unit !== "kg") p.unit = "u";
    if (!Array.isArray(p.pres)) p.pres = [];
    if (!Array.isArray(p.recipe)) p.recipe = [];
    if (p.igv === undefined) p.igv = true;
    if (p.img === undefined) p.img = "";
    if (p.min === undefined) p.min = 0;
  });
  if (!Array.isArray(db.tickets) || !db.tickets.length) db.tickets = [newTicket(1)];
  db.tickets = db.tickets.map((t, i) => Object.assign(newTicket(t.n || i + 1), t));
  ["seq", "tseq", "pseq", "zseq"].forEach((k) => { db[k] = +db[k] || 0; });
  if (!db.tseq) db.tseq = db.tickets.length;
  return wire(db);
}
// "DB.cart" siempre apunta al ticket que se está atendiendo.
function wire(db) {
  delete db.cart;
  if (!(db.cur >= 0 && db.cur < db.tickets.length)) db.cur = 0;
  Object.defineProperty(db, "cart", { get() { return db.tickets[db.cur]; }, enumerable: false, configurable: true });
  return db;
}
let DB = normalize(null);
// «Manejar otra caja» (66-remoto): mientras dura, aquí no se guarda nada y Vender/Caja no se muestran.
let REM = null;
const REM_TABS_NO = { venta: 1 }; // Caja sí se ve a distancia (pedido de David, 26 oct 2026)
// Ordenar por nombre en español (localeCompare con "es": V8 lo hace rápido; un Intl.Collator propio resultó más lento).
const cmpEs = (a, b) => String(a).localeCompare(String(b), "es");

/* ---------- guardado: IndexedDB por meses (rápido aunque haya miles de ventas) ---------- */
const LSKEY = "caja-facil-v1";
const BIG = { sales: (x) => x.date, moves: (x) => x.date, kx: (x) => x.d, log: (x) => x.d };
let idb = null, saveT = 0, dirtyCore = false, dirtyCart = false, dirtyM = new Set(), inflight = 0, knownMonths = [], monthsScan = true;
// El ticket en curso se guarda aparte («tk»): agregar un producto ya no vuelve a escribir todos los productos ni el mes de ventas.
const CART_KEYS = ["tickets", "cur", "tseq"];
// Marca de lo último que tenía la caja (n.º de productos y ventas, en localStorage, que es aparte de la base de datos).
// Si tras un corte de luz la base de datos se pierde y la caja abre vacía, se nota (`ui.lost`) y NO se guarda ni se sube
// nada hasta que la persona elija (traer de la nube, restaurar un respaldo o seguir vacía). Ver `lostUI` en 67-cloud.
const SEEN_KEY = "cf-seen"; let seenLast = "";
function seenGet() { try { const o = JSON.parse(localStorage.getItem(SEEN_KEY)); return o && typeof o === "object" ? o : null; } catch (e) { return null; } }
function seenPut() {
  if (ui.lost || REM) return;
  const o = { sid: DB.biz.sid, p: DB.products.length, s: DB.sales.length }, k = o.sid + "|" + o.p + "|" + o.s; if (k === seenLast) return;
  seenLast = k; o.t = Date.now(); try { localStorage.setItem(SEEN_KEY, JSON.stringify(o)); } catch (e) {}
}
// «strict» = el navegador espera a que el disco confirme cada guardado (con un corte de luz, lo guardado no se pierde ni se daña).
const idbRW = () => { try { return idb.transaction("kv", "readwrite", { durability: "strict" }); } catch (e) { return idb.transaction("kv", "readwrite"); } };
const cartJSON = () => JSON.stringify({ tickets: DB.tickets, cur: DB.cur, tseq: DB.tseq });
const mOf = (date) => String(date || dkey()).slice(0, 7);
function idbOpen() {
  return new Promise((ok, no) => {
    if (!window.indexedDB) return no();
    try { const r = indexedDB.open("caja-facil", 1); r.onupgradeneeded = () => r.result.createObjectStore("kv"); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); r.onblocked = () => no(); } catch (e) { no(e); }
  });
}
const idbGet = (k) => new Promise((ok, no) => { const q = idb.transaction("kv").objectStore("kv").get(k); q.onsuccess = () => ok(q.result); q.onerror = () => no(q.error); });
// Lee varias claves en una sola transacción y en paralelo (antes cada mes se pedía y esperaba uno por uno).
const idbGetMany = (keys) => new Promise((ok, no) => {
  if (!keys.length) return ok([]);
  const st = idb.transaction("kv").objectStore("kv"), out = new Array(keys.length); let left = keys.length;
  keys.forEach((k, i) => { const q = st.get(k); q.onsuccess = () => { out[i] = q.result; if (!--left) ok(out); }; q.onerror = () => no(q.error); });
});
function coreJSON() { const o = {}; Object.keys(DB).forEach((k) => { if (!BIG[k]) o[k] = DB[k]; }); return JSON.stringify(o); }
// Mismo resultado que filtrar con mOf(fecha) === m, sin llamar a mOf por cada venta (con 30 000 ventas se notaba al cobrar).
const deMes = (d, m, cur) => (d ? (typeof d === "string" ? d.startsWith(m) : String(d).slice(0, 7) === m) : cur === m);
function monthObj(m) {
  const cur = mOf(), o = {};
  Object.keys(BIG).forEach((k) => { const g = BIG[k], a = DB[k], r = [];
    for (let i = 0; i < a.length; i++) if (deMes(g(a[i]), m, cur)) r.push(a[i]);
    o[k] = r; });
  return o;
}
const monthJSON = (m) => JSON.stringify(monthObj(m));
function allMonths() { const s = new Set(); Object.keys(BIG).forEach((k) => DB[k].forEach((x) => s.add(mOf(BIG[k](x))))); s.add(mOf()); return [...s].sort(); }
function lsSave(str) { try { localStorage.setItem(LSKEY, str); return true; } catch (e) { toast("No se pudo guardar: el almacenamiento está lleno. Descarga un respaldo."); return false; } }
// ---------- Guardar sin trabar la caja (24 dic 2026, David: «que mañana vaya fluido») ----------
// Después de CADA venta se vuelve a escribir la lista de productos y el mes entero: a fin de mes, con 6 600 productos y 5 800 ventas,
// armar ese texto trababa la caja ~200 ms (PC lenta) justo cuando se pasa el primer producto del siguiente cliente. Ahora:
// 1) El texto ya armado se recuerda (`memo`). Una venta solo agrega al final, así que se le suma lo nuevo y se escribe al toque: queda en el
//    disco antes que con lo de antes. Cualquier otro save() (precio, devolución, gasto…) bota el recuerdo.
// 2) Cuando hay que armarlo de nuevo se hace en pedazos de ~8 ms, dejando pasar las teclas y el lector entre uno y otro. Si mientras tanto
//    algo cambia, lo armado se bota y se empieza otra vez; si pasa más de 1,5 s así, se guarda de una vez como siempre.
// Lo que se escribe es lo mismo de siempre (mismos datos, mismas claves, todo en una sola escritura). Al cerrar la ventana se arma completo.
const respiro = (() => { const q = [], c = new MessageChannel(); c.port1.onmessage = () => { const r = q.shift(); if (r) r(); }; return () => new Promise((r) => { q.push(r); c.port2.postMessage(0); }); })();
const teclaEspera = () => { try { return !!(navigator.scheduling && navigator.scheduling.isInputPending && navigator.scheduling.isInputPending()); } catch (e) { return false; } };
let toque = 0; ["keydown", "pointerdown"].forEach((t) => window.addEventListener(t, () => { toque = Date.now(); }, { capture: true, passive: true })); // última tecla o toque
let flushJob = 0, flushV = -1, dirtyT = 0, memo = null, esVenta = false, ventaPend = false, memoT = 0, stockV = 0; // stockV sube cada vez que se mueve el stock de un producto
// Un solo «→» de la bitácora hacía que TODO el texto del mes ocupara el doble (y tardara el doble en escribirse): esas letras van como \uXXXX,
// que al leer es exactamente lo mismo (atob+btoa: para que el navegador lo guarde de nuevo a un byte por letra).
const liviano = (s) => (s && /[^\x00-\xff]/.test(s) ? atob(btoa(s.replace(/[^\x00-\xff]/g, (c) => "\\u" + c.charCodeAt(0).toString(16).padStart(4, "0")))) : s);
const texto = (v) => liviano(JSON.stringify(v));
// Lo mismo que texto(v), en pedazos de 60. «sigue» dice si hay que continuar (null = se dejó a medias).
const corta = (v) => !Array.isArray(v) || v.length <= 100, pedazo = (v, i) => texto(v.slice(i, i + 60)).slice(1, -1);
async function enTandas(v, sigue) {
  if (corta(v)) { const s = texto(v); return (await sigue()) ? s : null; }
  const a = []; for (let i = 0; i < v.length; i += 60) { a.push(pedazo(v, i)); if (!(await sigue())) return null; }
  return "[" + a.join(",") + "]";
}
function deUna(v) { if (corta(v)) return texto(v); const a = []; for (let i = 0; i < v.length; i += 60) a.push(pedazo(v, i)); return "[" + a.join(",") + "]"; }
function memoBase() {
  const M = { db: DB, m: mOf(), pa: DB.products, pv: stockV, ps: "", big: {}, k: 0 };
  Object.keys(BIG).forEach((k) => { const a = DB[k]; M.big[k] = { a, n: a.length, u: a[a.length - 1], s: "" }; });
  return M;
}
async function memoArma(sigue) {
  const M = memoBase(), o = monthObj(M.m);
  if ((M.ps = await enTandas(DB.products, sigue)) === null) return null;
  for (const k of Object.keys(BIG)) { const s = await enTandas(o[k], sigue); if (s === null) return null; M.big[k].s = s.slice(1, -1); }
  return M;
}
// Lo mismo, de una vez (para una venta cuando no hay recuerdo que sirva: la plata no espera).
function memoYa() {
  const M = memoBase(), o = monthObj(M.m); M.ps = deUna(DB.products);
  Object.keys(BIG).forEach((k) => { M.big[k].s = deUna(o[k]).slice(1, -1); });
  return M;
}
// ¿Sirve el recuerdo? Solo si es de estos mismos datos y de este mes, y las listas solo crecieron por el final. (La bitácora bota lo más
// viejo al pasar de 4 000: una lista así de corta se vuelve a armar entera.)
const memoCrecio = (k) => { const b = memo.big[k], a = DB[k]; return b.a === a && a.length >= b.n && (!b.n || a[b.n - 1] === b.u); };
const memoSirve = () => !!memo && memo.db === DB && memo.m === mOf() && memo.pa === DB.products && dirtyM.size === 1 && dirtyM.has(memo.m) && Object.keys(BIG).every((k) => memoCrecio(k) || DB[k].length <= 4000);
// Escribe todo con lo recordado + lo nuevo. «otros» = meses pasados que también cambiaron.
function memoEscribe(otros) {
  const M = memo, core = [], mes = []; flushJob++; flushV = -1;
  if (M.pv !== stockV) { M.pv = stockV; M.ps = deUna(DB.products); } // una venta movió el stock
  Object.keys(DB).forEach((k) => { if (BIG[k]) return; const s = k === "products" ? M.ps : texto(DB[k]); if (s !== undefined) core.push(JSON.stringify(k) + ":" + s); });
  Object.keys(BIG).forEach((k) => { const a = DB[k], g = BIG[k]; if (!memoCrecio(k)) M.big[k] = { a, n: 0, u: null, s: "" }; const b = M.big[k];
    if (a.length > b.n) { const r = a.slice(b.n).filter((x) => deMes(g(x), M.m, M.m)); if (r.length) b.s += (b.s ? "," : "") + deUna(r).slice(1, -1); b.n = a.length; b.u = a[a.length - 1]; }
    mes.push(JSON.stringify(k) + ":[" + b.s + "]"); });
  seenPut(); dirtyCore = false; dirtyCart = false; dirtyM.clear(); dirtyT = 0; ventaPend = false;
  escribe([["tk", cartJSON()], ["months", JSON.stringify(knownMonths)], ["core", "{" + core.join(",") + "}"], ["m:" + M.m, "{" + mes.join(",") + "}"], ...otros], []);
  if (++M.k >= 30) { memo = null; memoSoon(); } // por si acaso, cada 30 ventas se vuelve a armar completo
}
// Deja listo el recuerdo (al abrir y cada 30 ventas), mejor cuando nadie toca la caja, así la siguiente venta ya se guarda al toque.
function memoSoon(ms = 1500, t0 = Date.now()) {
  clearTimeout(memoT); memoT = setTimeout(async () => {
    if (memo || REM || ui.lost || !idb) return;
    if (document.hidden || dirtyCore || dirtyM.size || (Date.now() - toque < 2000 && Date.now() - t0 < 15000)) return memoSoon(1500, t0);
    if (monthsScan && allMonths().join() === knownMonths.join()) monthsScan = false;
    const v = DBV, db = DB; let t = performance.now();
    const M = await memoArma(async () => { if (performance.now() - t < 8 && !teclaEspera()) return true; await respiro(); t = performance.now(); return v === DBV && db === DB; });
    if (memo) return; if (M && v === DBV && db === DB) memo = M; else memoSoon(1500, t0);
  }, ms);
}
// Una sola escritura (o entra todo o no entra nada).
function escribe(puts, gone) {
  try {
    const tx = idbRW(), st = tx.objectStore("kv");
    puts.forEach(([k, v]) => st.put(v, k)); gone.forEach((m) => st.delete("m:" + m));
    inflight++;
    tx.oncomplete = () => { inflight--; if (!inflight) { try { localStorage.removeItem(LSKEY); } catch (e) {} } };
    tx.onerror = () => { inflight--; idb = null; lsSave(JSON.stringify(DB)); };
  } catch (e) { idb = null; lsSave(JSON.stringify(DB)); }
}
async function flushSuave() {
  if (flushV === DBV && flushV >= 0) return; // ya se está armando esto mismo: al terminar escribe también el ticket de ese momento
  // Lo chico (solo el ticket) y lo raro (otra caja, base de datos caída, un mes nuevo, la ventana escondida) se guarda como siempre, de una vez.
  if (monthsScan && dirtyM.size === 1 && allMonths().join() === knownMonths.join()) monthsScan = false; // al abrir: los meses ya se conocen
  if (REM || ui.lost || !idb || !(dirtyCore || dirtyM.size) || monthsScan || document.hidden || !dirtyM.has(mOf()) || [...dirtyM].some((m) => !knownMonths.includes(m))) return flush();
  if (memoSirve()) { try { return memoEscribe([]); } catch (e) { memo = null; return flush(); } }
  if (ventaPend && dirtyM.size === 1 && dirtyM.has(mOf())) { try { memo = memoYa(); return memoEscribe([]); } catch (e) { memo = null; return flush(); } } // una venta nunca espera más que antes
  if (ventaPend || dirtyM.size > 2 || performance.now() - dirtyT > 1500) { flush(); return memoSoon(); }
  const job = ++flushJob, v = flushV = DBV, db = DB, meses = [...dirtyM], otros = []; let t = performance.now();
  const vale = () => job === flushJob && v === DBV && db === DB && !!idb;
  const sigue = async () => { if (performance.now() - t < 8 && !teclaEspera()) return true; await respiro(); t = performance.now(); return vale(); };
  try {
    const M = await memoArma(sigue); if (!M) return;
    for (const m of meses) { if (m === M.m) continue; const o = monthObj(m), a = []; for (const k of Object.keys(o)) { const s = await enTandas(o[k], sigue); if (s === null) return; a.push(JSON.stringify(k) + ":" + s); } otros.push(["m:" + m, "{" + a.join(",") + "}"]); }
    await respiro(); if (!vale()) return;
    memo = M; memoEscribe(otros);
  } catch (e) { memo = null; if (dirtyCore || dirtyM.size) flush(); } finally { if (job === flushJob) flushV = -1; }
}
function flush(hiding) {
  flushJob++; flushV = -1; // si se estaba guardando por tandas, se deja: esto lo escribe todo
  if (REM) { dirtyCore = false; dirtyCart = false; dirtyM.clear(); return; } // otra caja: sus cambios viajan a la nube, no a este equipo
  if (ui.lost) return; // la caja abrió vacía y antes tenía datos: no se escribe nada hasta que la persona elija (los cambios quedan pendientes)
  if (dirtyCore || dirtyM.size || dirtyCart) {
    seenPut();
    if (!idb) { dirtyCore = false; dirtyCart = false; dirtyM.clear(); lsSave(JSON.stringify(DB)); return; }
    // Recorrer toda la historia para saber qué meses hay solo cuando hace falta (al cargar, al borrar o con un mes nuevo).
    const fast = !monthsScan && [...dirtyM].every((m) => knownMonths.includes(m));
    const months = fast ? knownMonths : allMonths(), puts = [["tk", cartJSON()]];
    if (dirtyCore || dirtyM.size) puts.push(["core", coreJSON()], ["months", JSON.stringify(months)]);
    dirtyM.forEach((m) => puts.push(["m:" + m, monthJSON(m)]));
    const gone = knownMonths.filter((m) => !months.includes(m));
    dirtyCore = false; dirtyCart = false; dirtyM.clear(); dirtyT = 0; ventaPend = false; knownMonths = months; monthsScan = false;
    escribe(puts, gone);
  }
  if (hiding === true && idb && inflight) { try { localStorage.setItem(LSKEY, JSON.stringify(DB)); } catch (e) {} }
}
// save() guarda lo general y el mes actual; si se cambia algo de otro mes, se pasa su fecha.
function saveCart() { dirtyCart = true; clearTimeout(saveT); saveT = setTimeout(flushSuave, 30); }
let DBV = 0; // sube con cada cambio guardado: los índices (ventas por cliente…) se rehacen solo cuando cambia
function save(...dates) { DBV++; if (!esVenta) memo = null; dirtyCore = true; dirtyM.add(mOf()); dates.forEach((d) => d && dirtyM.add(mOf(d))); if (!dirtyT) dirtyT = performance.now(); clearTimeout(saveT); saveT = setTimeout(flushSuave, 30); }
// Solo para una venta recién hecha: lo único que cambió en las listas grandes es que se agregó al final (y el stock, que avisa en `stockAdd`).
function saveVenta() { esVenta = ventaPend = true; try { save(); } finally { esVenta = false; } }
function saveAll() { monthsScan = true; allMonths().forEach((m) => dirtyM.add(m)); save(); }
window.addEventListener("pagehide", () => flush(true));
document.addEventListener("visibilitychange", () => { if (document.hidden) flush(true); });
async function loadDB() {
  let ls = null, obj = null, fresh = false;
  try { ls = localStorage.getItem(LSKEY); } catch (e) {}
  try { idb = await idbOpen(); } catch (e) { idb = null; }
  if (idb) {
    try {
      const core = await idbGet("core");
      if (core) {
        obj = JSON.parse(core);
        const months = JSON.parse((await idbGet("months")) || "[]"); knownMonths = months;
        Object.keys(BIG).forEach((k) => { obj[k] = []; });
        const raws = await idbGetMany(months.map((m) => "m:" + m));
        raws.forEach((raw) => { const ch = JSON.parse(raw || "null"); if (ch) Object.keys(BIG).forEach((k) => { const a = ch[k], t = obj[k]; if (a) for (let i = 0; i < a.length; i++) t.push(a[i]); }); });
        try { const tk = JSON.parse((await idbGet("tk")) || "null"); if (tk && Array.isArray(tk.tickets) && tk.tickets.length) CART_KEYS.forEach((k) => { obj[k] = tk[k]; }); } catch (e) {}
      } else {
        const old = await idbGet("db"); // versión 3
        if (old) { obj = JSON.parse(old); fresh = true; }
      }
    } catch (e) { obj = null; }
  }
  if (ls) { try { const o = JSON.parse(ls); if (o && typeof o === "object") { obj = o; fresh = true; } } catch (e) {} }
  DB = normalize(obj);
  { const sn = seenGet(); if (sn && sn.p + sn.s > 0 && !DB.products.length && !DB.sales.length) ui.lost = sn; } // abrió vacía y antes tenía datos
  if (fresh && idb && !ui.lost) {
    saveAll(); flush();
    try { const tx = idb.transaction("kv", "readwrite"); tx.objectStore("kv").delete("db"); } catch (e) {}
  }
}

/* ---------- ayudas de datos ---------- */
// Los n primeros de a.sort(cmp).slice(0, n), en el mismo orden (también en empates), sin ordenar toda la lista:
// con los 6 600 productos de la NCR, ordenar todo con localeCompare en cada venta era lo más lento de Vender.
function topN(a, cmp, n) {
  const out = [];
  for (let j = 0; j < a.length; j++) {
    const x = a[j];
    if (out.length === n && cmp(x, out[n - 1]) >= 0) continue;
    let i = out.length; while (i > 0 && cmp(x, out[i - 1]) < 0) i--;
    out.splice(i, 0, x); if (out.length > n) out.pop();
  }
  return out;
}
// Producto por id con un índice (antes recorría los 6 000+ productos en cada búsqueda: ticket, cobro, kardex…).
// Se rehace si cambia la lista o los datos (DBV); si algo no está en el índice, se busca como antes. Lo que no existe
// (productos borrados) se recuerda hasta que se rehaga el índice: antes se volvía a recorrer todo el catálogo por cada
// línea así, y Reportes con miles de esas líneas hacía millones de comparaciones (lo vio Codex, 13 dic 2026).
let prodIdx = { a: null, n: -1, v: -1, m: null, no: null };
const prod = (id) => { const a = DB.products; if (!a) return undefined;
  if (prodIdx.a !== a || prodIdx.n !== a.length || prodIdx.v !== DBV || !prodIdx.m) { const m = new Map(); for (const p of a) if (!m.has(p.id)) m.set(p.id, p); prodIdx = { a, n: a.length, v: DBV, m, no: new Set() }; }
  const p = prodIdx.m.get(id); if (p && p.id === id) return p;
  if (prodIdx.no.has(id)) return undefined;
  const f = a.find((x) => x.id === id); if (!f) prodIdx.no.add(id); return f; };
const cli = (id) => DB.clients.find((c) => c.id === id);
const usr = (id) => DB.users.find((u) => u.id === id);
// Índice id → venta (la primera con ese id, igual que find); se rehace solo si cambia la lista de ventas.
// Si la lista solo creció (venta nueva al final), se agregan las nuevas; si cambió de otra forma, se rehace.
let saleIdx = { a: null, n: -1, m: null, last: null };
const saleById = (id) => { const a = DB.sales; id = +id; const I = saleIdx;
  if (I.a === a && I.m && a.length > I.n && I.n > 0 && a[I.n - 1] === I.last) { for (let i = I.n; i < a.length; i++) if (!I.m.has(a[i].id)) I.m.set(a[i].id, a[i]); I.n = a.length; I.last = a[a.length - 1]; }
  else if (I.a !== a || I.n !== a.length || (a.length && a[a.length - 1] !== I.last)) { const m = new Map(); for (const s of a) if (!m.has(s.id)) m.set(s.id, s); saleIdx = { a, n: a.length, m, last: a[a.length - 1] }; }
  const s = saleIdx.m.get(id); return s && s.id === id ? s : a.find((x) => x.id === id); };
// Ventas de un día, en el mismo orden de DB.sales (1 ene 2027): Caja, Ventas y Reportes recorrían las 18 000 ventas de toda la historia varias
// veces para quedarse con las de hoy. El índice solo suma las ventas nuevas (la fecha de una venta nunca cambia) y se rehace si cambia la lista.
// Devuelve la lista guardada: no se ordena ni se cambia, se usa con filter/map. Si es un solo día, `ventasEntre` sale de ahí.
let diaIdx = { a: null, n: 0, last: null, m: null, pv: null };
function ventasIdx() {
  const a = DB.sales; let I = diaIdx;
  if (I.a !== a || a.length < I.n || (I.n && a[I.n - 1] !== I.last)) I = diaIdx = { a, n: 0, last: null, m: new Map(), pv: [] };
  for (; I.n < a.length; I.n++) { const s = a[I.n], l = I.m.get(s.date); if (l) l.push(s); else I.m.set(s.date, [s]); if (s.prev) I.pv.push(s); I.last = s; }
  return I;
}
const ventasDe = (k) => ventasIdx().m.get(k) || [];
// Preventas ya pagadas que falta entregar.
const porDespachar = () => ventasIdx().pv.filter((s) => !s.void && !s.disp);
const ventasEntre = (from, to) => (from === to ? ventasDe(from).slice() : DB.sales.filter((s) => s.date >= from && s.date <= to));
const nextCode = () => { const used = new Set(DB.products.map((p) => p.code)); let i = 1; while (used.has(String(i))) i++; return String(i); };
function log(a, d) {
  const u = me();
  DB.log.push({ t: Date.now(), d: dkey(), u: u ? u.name : "", a, x: d || "" });
  if (DB.log.length > 4000) DB.log.splice(0, DB.log.length - 4000);
}
// Movimiento de inventario (kardex). Los productos sin control de stock no generan movimiento.
function stockAdd(p, delta, ty, ref) {
  if (!p || p.stock == null || !delta) return;
  p.stock = r3(p.stock + delta); stockV++;
  DB.kx.push({ t: Date.now(), d: dkey(), p: p.id, ty, q: r3(delta), b: p.stock, r: ref || "", u: (me() || {}).name || "" });
}
// Descuenta un producto vendido (y sus insumos si tiene receta). qty en unidades base (ya multiplicado por la presentación).
function consume(p, qty, ty, ref) {
  if (!p) return;
  (p.recipe || []).forEach((rc) => { const ing = prod(rc.id); if (ing && ing !== p) stockAdd(ing, -r3(rc.qty * qty), ty === "venta" ? "receta" : ty + "-receta", ref); });
  stockAdd(p, -qty, ty, ref);
}
const KXL = { venta: "Venta", receta: "Usado en receta", anulacion: "Anulación", "anulacion-receta": "Anulación (receta)", devolucion: "Devolución", "devolucion-receta": "Devolución (receta)", ingreso: "Ingreso de mercadería", ajuste: "Ajuste de inventario", merma: "Merma / pérdida", trf_out: "Transferencia enviada", trf_in: "Transferencia recibida", inicial: "Stock inicial", import: "Importación" };
const isLocked = (date) => DB.periods.some((p) => date >= p.from && date <= p.to);

/* ---------- productos de ejemplo ---------- */
const SAMPLE = [
  ["Tomate", 4.5, 3, 30, "Verduras", "1", "kg"], ["Cebolla", 3.5, 2.4, 40, "Verduras", "2", "kg"],
  ["Papa blanca", 2.8, 1.9, 60, "Verduras", "3", "kg"], ["Zanahoria", 2.5, 1.6, 25, "Verduras", "4", "kg"],
  ["Limón", 6, 4.5, 15, "Verduras", "5", "kg"], ["Lechuga", 2.5, 1.5, 20, "Verduras", "6", "u"],
  ["Palta fuerte", 12, 9, 18, "Verduras", "7", "kg"], ["Plátano de seda", 3.5, 2.4, 22, "Frutas", "8", "kg"],
  ["Manzana roja", 6.5, 4.8, 20, "Frutas", "9", "kg"], ["Mandarina", 4, 2.8, 25, "Frutas", "10", "kg"],
  ["Inca Kola 500 ml", 3, 2.2, 48, "Bebidas", "7750001"], ["Coca Cola 500 ml", 3, 2.2, 48, "Bebidas", "7750002"],
  ["Agua mineral 625 ml", 1.5, 1, 36, "Bebidas", "7750003"], ["Cerveza 620 ml", 7, 5.4, 24, "Bebidas", "7750004"],
  ["Galleta soda", 1, 0.7, 40, "Snacks", "7750005"], ["Papas fritas clásicas", 2.5, 1.8, 18, "Snacks", "7750006"],
  ["Chocolate", 1.5, 1, 30, "Snacks", "7750007"], ["Pan francés", 0.3, 0.2, 100, "Panadería", "11"],
  ["Leche evaporada 400 g", 4.8, 4, 20, "Abarrotes", "7750008"], ["Arroz 1 kg", 4.5, 3.6, 15, "Abarrotes", "7750009"],
  ["Aceite 1 L", 9.5, 8, 8, "Abarrotes", "7750010"], ["Huevos", 0.6, 0.45, 90, "Abarrotes", "12"],
  ["Fideos 500 g", 3.2, 2.5, 30, "Abarrotes", "7750011"], ["Atún en lata", 6.5, 5.2, 24, "Abarrotes", "7750012"],
  ["Queso fresco", 22, 17, 6, "Lácteos", "13", "kg"], ["Pollo entero", 10.5, 8.6, 20, "Carnes", "14", "kg"],
  ["Detergente 500 g", 6, 4.8, 6, "Limpieza", "7750013"], ["Papel higiénico x4", 5, 3.8, 10, "Limpieza", "7750014"],
  ["Jabón de tocador", 2.5, 1.7, 15, "Limpieza", "7750015"], ["Cigarro", 0.5, 0.35, 200, "Otros", "15"],
  ["Naranja", 3.5, 2.3, 30, "Frutas", "17", "kg"], ["Papaya", 4, 2.8, 15, "Frutas", "18", "kg"], ["Mango", 5.5, 3.8, 20, "Frutas", "20", "kg"],
  ["Maracuyá", 5, 3.4, 14, "Frutas", "25", "kg"], ["Piña", 5, 3.5, 12, "Frutas", "19"], ["Sandía", 2.2, 1.4, 40, "Frutas", "26", "kg"],
  ["Pimiento", 6, 4.2, 10, "Verduras", "21", "kg"], ["Camote", 2.5, 1.6, 25, "Verduras", "22", "kg"], ["Ajo", 12, 8.5, 5, "Verduras", "23", "kg"], ["Kion", 9, 6, 4, "Verduras", "24", "kg"],
  ["Arroz Costeño suelto", 4.2, 3.4, 50, "Abarrotes", "27", "kg"], ["Arroz Paisana suelto", 4.6, 3.8, 40, "Abarrotes", "28", "kg"]
];
function loadSample() {
  SAMPLE.forEach(([name, price, cost, stock, cat, code, unit]) => {
    if (DB.products.some((p) => p.name === name)) return;
    const p = { id: uid(), name, price, cost, stock, min: unit === "kg" ? 3 : 5, cat, code, unit: unit || "u", pres: [], recipe: [], igv: true, img: "" };
    if (name === "Huevos") p.pres = [{ id: uid(), name: "Jaba x30", f: 30, price: 16.5, code: "1230" }];
    if (name === "Cigarro") p.pres = [{ id: uid(), name: "Cajetilla x20", f: 20, price: 9, code: "1520" }];
    if (name === "Inca Kola 500 ml") p.pres = [{ id: uid(), name: "Paquete x12", f: 12, price: 33, code: "7750001012" }];
    if (["Inca Kola 500 ml", "Pan francés", "Tomate", "Huevos", "Cigarro"].includes(name)) p.fav = true;
    DB.products.push(p);
  });
  if (!DB.products.some((p) => p.name === "Sándwich de pollo")) {
    const pan = DB.products.find((p) => p.name === "Pan francés"), pollo = DB.products.find((p) => p.name === "Pollo entero");
    DB.products.push({ id: uid(), name: "Sándwich de pollo", price: 4, cost: 1.4, stock: null, min: 0, cat: "Panadería", code: "16", unit: "u", pres: [], igv: true, img: "", recipe: [pan && { id: pan.id, qty: 1 }, pollo && { id: pollo.id, qty: 0.08 }].filter(Boolean) });
  }
  if (!DB.clients.length) {
    DB.clients.push({ id: uid(), name: "Rosa Quispe", dt: "DNI", doc: "45678912", phone: "987111222", addr: "Jr. Las Flores 120", limit: 150, days: 15, note: "Paga los sábados", t: Date.now() });
    DB.clients.push({ id: uid(), name: "Comercial Los Andes S.A.C.", dt: "RUC", doc: "20100070970", phone: "", addr: "Av. Perú 456, Lima", limit: 0, days: 0, note: "", t: Date.now() });
  }
  save();
}
