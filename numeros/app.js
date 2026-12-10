/* Mis números — ¿la tienda está en azul o en rojo? (pedido de David, 8 dic 2026; estilo «Oracle Xstore Back Office», opción A)
   App aparte de Caja Fácil: entra con la misma cuenta de Google y lee lo que la caja sube a la nube.
   Sin librerías. Usa la clave PÚBLICA de Supabase: los datos los protegen las reglas (RLS).
   Funciones de la nube: numeros_tiendas(), numeros_mes() y la tabla gastos_fijos (supabase/finanzas.sql). */
"use strict";
const SB_URL = "https://ohdpfdzledddmhanscln.supabase.co";
const SB_KEY = "sb_publishable_ZTDGiZUQYzGXQ0Pv0J33pQ_759qa460";
const KEY = "cf-num";      // sesión propia de esta app (no se toca la de la caja: cada una tiene su propia sesión de Google)
const FWD = "cf-numeros";  // aviso para que la caja (../) reenvíe aquí la vuelta de Google
const MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
const RAPIDOS = ["Alquiler", "Luz", "Agua", "Internet", "Teléfono", "Impuestos (SUNAT)", "Contador", "Seguridad"];

const $ = (s, r = document) => r.querySelector(s);
const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const r2 = (n) => Math.round((+n || 0) * 100) / 100;
const NF = new Intl.NumberFormat("es-PE", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const money = (n) => "S/ " + NF.format(Math.abs(r2(n)) < 0.005 ? 0 : r2(n));
const plain = (n) => { const v = r2(n); return Math.abs(v) < 0.005 ? NF.format(0) : (v < 0 ? "−" : "") + NF.format(Math.abs(v)); }; // «−» de verdad, no un guion
const num = (v) => { const n = parseFloat(String(v || "").replace(/[^\d.,-]/g, "").replace(",", ".")); return isFinite(n) ? n : 0; };
const pad = (n) => String(n).padStart(2, "0");
const hoy = () => { const d = new Date(); return { mes: `${d.getFullYear()}-${pad(d.getMonth() + 1)}`, dia: d.getDate() }; };
const addM = (mes, k) => { const [y, m] = mes.split("-").map(Number), d = new Date(y, m - 1 + k, 1); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}`; };
const diasDe = (mes) => { const [y, m] = mes.split("-").map(Number); return new Date(y, m, 0).getDate(); };
const mesNom = (mes, corto) => { const [y, m] = mes.split("-").map(Number), n = MESES[m - 1]; return corto ? `${n.slice(0, 3)} ${y}` : `${n[0].toUpperCase()}${n.slice(1)} ${y}`; };

/* ---------- estado ---------- */
let st = {}; try { st = JSON.parse(localStorage.getItem(KEY) || "{}") || {}; } catch (e) { st = {}; }
const store = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} };
const S = { tiendas: null, sel: "", mes: hoy().mes, m: {}, f: {}, t: {}, err: "", aviso: "", menu: false, at: 0 };

/* ---------- sesión con Google (Supabase Auth, sin librerías) ---------- */
function userOf(at) { try { const p = JSON.parse(atob(at.split(".")[1].replace(/-/g, "+").replace(/_/g, "/"))); return { id: p.sub, email: p.email || "" }; } catch (e) { return { id: "", email: "" }; } }
function catchRedirect() {
  const h = new URLSearchParams(location.hash.replace(/^#/, "")), q = new URLSearchParams(location.search);
  const err = h.get("error_description") || q.get("error_description");
  if (err) { S.err = "No se pudo entrar con Google: " + err.replace(/\+/g, " "); history.replaceState(null, "", location.pathname); return; }
  const at = h.get("access_token"); if (!at) return;
  st.ses = { at, rt: h.get("refresh_token") || "", exp: Date.now() + (+h.get("expires_in") || 3600) * 1000, user: userOf(at) };
  store(); history.replaceState(null, "", location.pathname);
}
function login() {
  // Google vuelve a la caja (../, dirección que la nube ya acepta) y la caja, al ver este aviso, nos pasa la sesión.
  try { localStorage.setItem(FWD, String(Date.now())); } catch (e) {}
  const back = new URL("../", location.href).href;
  location.href = `${SB_URL}/auth/v1/authorize?provider=google&prompt=select_account&redirect_to=${encodeURIComponent(back)}`;
}
function logout() { st = {}; store(); S.tiendas = null; S.sel = ""; S.m = {}; S.f = {}; S.t = {}; S.menu = false; paint(); }
async function token() {
  if (!st.ses) throw new Error("auth");
  if (Date.now() < st.ses.exp - 60000) return st.ses.at;
  const r = await fetch(`${SB_URL}/auth/v1/token?grant_type=refresh_token`, { method: "POST", headers: { apikey: SB_KEY, "Content-Type": "application/json" }, body: JSON.stringify({ refresh_token: st.ses.rt }) });
  if (!r.ok) { if (r.status === 400 || r.status === 401) { st.ses = null; store(); S.err = "Tu sesión venció. Vuelve a entrar con Google."; } throw new Error("auth"); }
  const j = await r.json();
  st.ses = { at: j.access_token, rt: j.refresh_token, exp: Date.now() + (j.expires_in || 3600) * 1000, user: j.user ? { id: j.user.id, email: j.user.email || "" } : userOf(j.access_token) };
  store(); return st.ses.at;
}
async function sb(path, opt = {}) {
  const tk = await token();
  const r = await fetch(`${SB_URL}/rest/v1/${path}`, { method: opt.method || "GET", headers: Object.assign({ apikey: SB_KEY, Authorization: "Bearer " + tk, "Content-Type": "application/json" }, opt.headers || {}), body: opt.body ? JSON.stringify(opt.body) : undefined });
  if (r.status === 401) { st.ses = null; store(); S.err = "Tu sesión venció. Vuelve a entrar con Google."; throw new Error("auth"); }
  if (!r.ok) { const t = await r.text().catch(() => ""); throw new Error(r.status + " " + t.slice(0, 160)); }
  const txt = await r.text(); return txt ? JSON.parse(txt) : null;
}

/* ---------- tiendas ---------- */
const tKey = (t) => `${t.negocio_id}|${t.tienda}`;
const tNom = (t) => t.nombre || t.negocio || t.tienda;
async function loadTiendas() {
  const rows = await sb("rpc/numeros_tiendas", { method: "POST", body: {} });
  const act = rows.filter((t) => +t.ventas_60 > 0), list = act.length ? act : rows;
  const dup = {}; list.forEach((t) => { const n = tNom(t); dup[n] = (dup[n] || 0) + 1; });
  list.forEach((t) => { t.k = tKey(t); t.label = tNom(t) + (dup[tNom(t)] > 1 ? ` · ${t.tienda}` : ""); });
  S.tiendas = { act: list, otras: rows.filter((t) => !list.includes(t)) };
  S.tiendas.otras.forEach((t) => { t.k = tKey(t); t.label = `${tNom(t)} · ${t.tienda}`; });
  const keys = [...list, ...S.tiendas.otras].map((t) => t.k);
  if (!S.sel) S.sel = st.sel && (keys.includes(st.sel) || (st.sel === "todas" && list.length > 1)) ? st.sel : (list[0] ? list[0].k : "");
}
// Grupos a pedir a la nube: [{neg, tiendas:[…]}]
function grupos(sel) {
  const all = [...S.tiendas.act, ...S.tiendas.otras], pick = sel === "todas" ? S.tiendas.act : all.filter((t) => t.k === sel), g = {};
  pick.forEach((t) => { (g[t.negocio_id] = g[t.negocio_id] || []).push(t.tienda); });
  return Object.entries(g).map(([neg, tiendas]) => ({ neg, tiendas }));
}
const tiendaDe = (k) => [...S.tiendas.act, ...S.tiendas.otras].find((t) => t.k === k);

/* ---------- datos del mes ---------- */
const VACIO = () => ({ n: 0, dias: 0, voids: 0, total: 0, ret: 0, costo: 0, bruto: 0, sin_costo: 0, costo_ret: 0, pays: {}, pays_n: {}, mv: {}, sm: {}, stm: {} });
function sumar(a, b) {
  const o = Object.assign(VACIO(), a);
  ["n", "dias", "voids", "total", "ret", "costo", "bruto", "sin_costo", "costo_ret"].forEach((k) => { o[k] = r2((+o[k] || 0) + (+b[k] || 0)); });
  ["pays", "pays_n", "mv", "sm", "stm"].forEach((k) => { o[k] = Object.assign({}, o[k]); Object.entries(b[k] || {}).forEach(([x, v]) => { o[k][x] = r2((o[k][x] || 0) + (+v || 0)); }); });
  return o;
}
// Trae (si hace falta) los 6 meses que terminan en el mes elegido. El mes en curso se vuelve a pedir cada 3 minutos.
async function loadMeses(sel, mes, force) {
  const now = hoy().mes, m = (S.m[sel] = S.m[sel] || {}), f = (S.f[sel] = S.f[sel] || {}), t = (S.t[sel] = S.t[sel] || {});
  const want = []; for (let i = 5; i >= 0; i--) want.push(addM(mes, -i));
  const falta = want.filter((x) => x <= now && (force || !m[x] || (x === now && Date.now() - (t[x] || 0) > 180000)));
  if (!falta.length) return;
  const desde = falta[0], hasta = falta[falta.length - 1], gs = grupos(sel);
  const [res, fij] = await Promise.all([
    Promise.all(gs.map((g) => sb("rpc/numeros_mes", { method: "POST", body: { p_neg: g.neg, p_tiendas: g.tiendas, p_desde: desde, p_hasta: hasta } }))),
    Promise.all(gs.map((g) => sb(`gastos_fijos?select=id,negocio_id,tienda,mes,nombre,monto&negocio_id=eq.${g.neg}&tienda=in.(${g.tiendas.map(encodeURIComponent).join(",")})&mes=gte.${desde}&mes=lte.${hasta}&order=id`))),
  ]);
  for (let x = desde; x <= hasta; x = addM(x, 1)) { m[x] = VACIO(); f[x] = []; t[x] = Date.now(); }
  res.forEach((r) => Object.entries(r || {}).forEach(([x, v]) => { if (m[x]) m[x] = sumar(m[x], v); }));
  fij.flat().forEach((g) => { if (f[g.mes]) f[g.mes].push(g); });
}

/* ---------- las dos cuentas ---------- */
function cuentas(M, fijos, mes) {
  M = M || VACIO();
  const { mes: now, dia } = hoy(), enCurso = mes === now, dias = diasDe(mes), parte = enCurso ? Math.min(dia, dias) / dias : 1;
  const mv = M.mv || {}, sm = M.sm || {}, stm = M.stm || {}, pays = M.pays || {};
  const yapes = r2(mv.yape), fijosMes = r2((fijos || []).reduce((a, g) => a + (+g.monto || 0), 0)), fijosVan = r2(fijosMes * parte);
  // 1) Ganancia = ventas − costo de lo vendido − gastos
  const ventas = r2(M.total - M.ret + yapes), costo = r2(M.costo - M.costo_ret), bruta = r2(ventas - costo);
  const gastos = r2(mv.gasto), personal = r2((stm.adelanto || 0) + (stm.pago || 0));
  const neta = r2(bruta - gastos - personal - fijosVan);
  const sinCosto = r2(M.sin_costo + yapes);
  // A este ritmo (solo el mes en curso): lo que va por día × días del mes − los gastos fijos completos
  const ritmo = enCurso && dia >= 3 ? r2(((bruta - gastos - personal) / Math.min(dia, dias)) * dias - fijosMes) : null;
  // 2) Plata que entró y salió (no cuentan los fiados hasta que pagan, ni los retiros u otros ingresos: es tu plata)
  const cobradas = r2(Object.entries(pays).reduce((a, [k, v]) => a + (k === "credito" || k === "puntos" ? 0 : +v || 0), 0) - (mv.devolucion || 0));
  const abonos = r2(mv.abono), entro = r2(cobradas + abonos + yapes);
  const prov = r2((sm.pago || 0) + (sm.compra || 0) + (mv.proveedor || 0));
  const salio = r2(prov + gastos + personal + fijosVan), queda = r2(entro - salio);
  return { M, enCurso, dia: Math.min(dia, dias), dias, parte, ventas, costo, bruta, margen: ventas ? (bruta / ventas) * 100 : 0, gastos, personal, fijosMes, fijosVan, neta, ritmo, sinCosto, yapes, cobradas, abonos, entro, prov, salio, queda, fiado: r2(pays.credito), retiros: r2(mv.retiro), ingresos: r2(mv.ingreso), sinFijos: !(fijos || []).length, vacio: !M.n && !fijosMes && !gastos && !personal && !prov };
}

/* ---------- pintar (estilo Oracle Xstore Back Office, como la caja) ---------- */
const app = () => $("#app");
const MED = { efectivo: "Efectivo", yape: "Yape", plin: "Plin", bcp: "BCP", culqi: "Culqi", tarjeta: "Tarjeta", transferencia: "Transferencia", credito: "Fiado (crédito)", puntos: "Puntos" };
const pct = (a, b) => (b ? `${((a / b) * 100).toFixed(1)} %` : "—");
const MES_UP = (mes) => { const [y, m] = mes.split("-").map(Number); return `${MESES[m - 1].slice(0, 3).toUpperCase()} ${y}`; };
const hm = (t) => { const d = new Date(t); return `${pad(d.getHours())}:${pad(d.getMinutes())}`; };
const ICO = {
  caja: '<path d="M6 7h13l-1.5 8H8zM6 7 5 3H2"/><circle cx="9" cy="19" r="1.4"/><circle cx="17" cy="19" r="1.4"/>',
  num: '<path d="M3 20h18M5 15l4-5 4 3 6-8"/><path d="M15 5h4v4"/>',
  re: '<path d="M20 11a8 8 0 1 0-2.3 5.7M20 4v7h-7"/>',
  pr: '<path d="M7 9V3h10v6M7 17H4v-7h16v7h-3M7 14h10v7H7z"/>',
  out: '<path d="M15 4h4v16h-4M10 8l-4 4 4 4M6 12h11"/>',
};
const ico = (k) => `<svg viewBox="0 0 24 24" aria-hidden="true">${ICO[k]}</svg>`;

function paintBar() {
  const t = S.tiendas && S.sel && S.sel !== "todas" ? tiendaDe(S.sel) : null, now = hoy();
  $("#tbn").textContent = S.sel === "todas" ? "Todas mis tiendas" : t ? tNom(t) : "Mis números";
  const M = S.sel && S.m[S.sel] ? S.m[S.sel][S.mes] : null;
  const dias = S.mes === now.mes ? `${Math.min(now.dia, diasDe(S.mes))} DE ${diasDe(S.mes)}` : M ? `${M.dias} CON VENTAS` : "—";
  const user = st.ses && st.ses.user ? (st.ses.user.email || "").split("@")[0].toUpperCase() : "";
  $("#tbs").innerHTML = !st.ses ? "" : `${t ? `<div><small>TIENDA</small><b class="n">${esc(t.tienda)}</b></div>` : ""}<div><small>PERIODO</small><b>${MES_UP(S.mes)}</b></div><div><small>DÍAS</small><b class="n">${dias}</b></div><div><small>NUBE</small><b>${S.at ? `<span class="dot ${navigator.onLine ? "" : "off"}"></span>${navigator.onLine ? "AL DÍA" : "SIN INTERNET"} ${hm(S.at)}` : "—"}</b></div><div class="su"><small>USUARIO</small><b>${esc(user.slice(0, 18))}</b></div>`;
}
function paintMenu() {
  const m = $("#mnu"), b = $(".mn"), sc = $(".scrim");
  b.setAttribute("aria-expanded", S.menu ? "true" : "false");
  if (!S.menu) { m.hidden = true; if (sc) sc.remove(); return; }
  m.innerHTML = `<a class="mk" href="../">${ico("caja")}Abrir Caja Fácil</a><button class="mk on" data-a="menu">${ico("num")}Mis números</button>${st.ses ? `<button class="mk" data-a="actualizar">${ico("re")}Actualizar</button><button class="mk" data-a="imprimir">${ico("pr")}Imprimir</button>` : ""}
    ${st.ses ? `<div class="who"><b>Entraste como</b>${esc(st.ses.user && st.ses.user.email)}</div><button class="mk" data-a="salir">${ico("out")}Salir</button>` : ""}`;
  m.hidden = false;
  if (!sc) { const d = document.createElement("div"); d.className = "scrim"; d.dataset.a = "menu"; document.body.appendChild(d); }
}
function paint() {
  paintBar(); paintMenu();
  if (!st.ses) return paintLogin();
  if (!S.tiendas) { app().innerHTML = `<main>${S.err ? errHtml() : `<p class="loading">Buscando tus cajas…</p>`}</main>`; return; }
  if (!S.tiendas.act.length && !S.tiendas.otras.length) return paintSinCajas();
  paintMain();
}
const tbl = (title, right, body, extra = "") => `<section class="tbl"><h2>${title}${right ? `<span>${right}</span>` : ""}</h2>${body}${extra}</section>`;
function errHtml() { return `<div style="max-width:560px;margin:24px auto">${tbl("NO SE PUDO TRAER TUS NÚMEROS", "", `<p class="empty">${esc(S.err)}</p><div style="padding:0 14px 14px"><button class="btn p" data-a="reintentar">Intentar otra vez</button></div>`)}</div>`; }
function paintLogin() {
  app().innerHTML = `<main><section class="hello"><h2>MIS NÚMEROS · CAJA FÁCIL</h2><div class="in">
    <div class="sample" aria-hidden="true"><span class="sa">EN AZUL</span><span class="sr">EN ROJO</span></div>
    <h1>¿Tu tienda está en azul o en rojo?</h1>
    <p>Tu utilidad bruta y tu utilidad neta del mes con lo que vendió tu caja, lo que te costó la mercadería, los gastos y el personal. También la plata que entró y la que salió.</p>
    ${S.err ? `<p class="err">${esc(S.err)}</p>` : ""}
    <button class="btn p big" data-a="entrar"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#fff" d="M21.6 12.2c0-.7-.1-1.4-.2-2H12v3.8h5.4a4.6 4.6 0 0 1-2 3v2.5h3.2c1.9-1.7 3-4.3 3-7.3z"/><path fill="#fff" opacity=".85" d="M12 22c2.7 0 5-.9 6.6-2.4l-3.2-2.5c-.9.6-2 1-3.4 1-2.6 0-4.8-1.8-5.6-4.1H3.1v2.6A10 10 0 0 0 12 22z"/><path fill="#fff" opacity=".7" d="M6.4 14c-.2-.6-.3-1.3-.3-2s.1-1.4.3-2V7.4H3.1a10 10 0 0 0 0 9.2L6.4 14z"/><path fill="#fff" opacity=".85" d="M12 5.9c1.5 0 2.8.5 3.8 1.5l2.9-2.9A10 10 0 0 0 3.1 7.4L6.4 10c.8-2.3 3-4.1 5.6-4.1z"/></svg>Entrar con Google</button>
    <p class="small">Usa la misma cuenta de Google con la que activaste tu Caja Fácil. Lee lo que tu caja sube a la nube; la caja sigue igual.</p>
  </div></section></main>`;
}
function paintSinCajas() {
  app().innerHTML = `<main><div style="max-width:560px;margin:24px auto">${tbl("NO ENCONTRAMOS CAJAS EN ESTA CUENTA", "", `<p class="empty">Entraste con <b>${esc(st.ses.user.email)}</b>. Sal y entra con la cuenta de Google con la que activaste la caja de tu tienda.</p><div style="padding:0 14px 14px"><button class="btn p" data-a="salir">Entrar con otra cuenta</button></div>`)}</div></main>`;
}
function selHtml() {
  const T = S.tiendas, opt = (t) => `<option value="${esc(t.k)}" ${t.k === S.sel ? "selected" : ""}>${esc(t.label)}</option>`;
  if (T.act.length + T.otras.length === 1) return `<span class="sel one"><small>TIENDA</small>${esc(T.act[0].label)}</span>`;
  return `<label class="sel"><small>TIENDA</small><select id="sel" aria-label="Tienda">${T.act.length > 1 ? `<option value="todas" ${S.sel === "todas" ? "selected" : ""}>Todas mis tiendas (${T.act.length})</option>` : ""}${T.act.map(opt).join("")}${T.otras.length ? `<optgroup label="Sin ventas los últimos 60 días">${T.otras.map(opt).join("")}</optgroup>` : ""}</select></label>`;
}
function paintMain() {
  const sel = S.sel, mes = S.mes, now = hoy().mes, M = (S.m[sel] || {})[mes], F = (S.f[sel] || {})[mes];
  const ph = `<div class="ph"><div><div class="crumb">MENÚ &nbsp;›&nbsp; MIS NÚMEROS</div><h1>¿Cómo va el mes?</h1></div><div class="acts">${selHtml()}<span class="mon" role="group" aria-label="Mes"><button data-a="mesmenos" aria-label="Mes anterior">‹</button><b>${esc(mesNom(mes))}</b><button data-a="mesmas" aria-label="Mes siguiente" ${mes >= now ? "disabled" : ""}>›</button></span><button class="btn" data-a="imprimir">Imprimir</button></div></div>`;
  if (!M) { app().innerHTML = ph + `<main>${S.err ? errHtml() : `<div class="skel" aria-label="Cargando"><i></i><i></i><i></i></div>`}</main>`; return; }
  const C = cuentas(M, F, mes);
  // Si estabas escribiendo en un gasto fijo, se conserva lo escrito y el cursor al volver a pintar.
  const a = document.activeElement, fx = a && a.closest && a.closest(".fxr"), keep = fx ? { id: fx.dataset.id, k: a.dataset.k, v: a.value, s: a.selectionStart, e: a.selectionEnd } : null;
  const had = !!$(".visor", app());
  // Opción A elegida por David (9 dic 2026): arriba el visor y la cuenta del mes; lo demás en pestañas (entra en la pantalla de la NCR sin bajar).
  const T = S.tab || "pagos", tab = (k, t) => `<button role="tab" class="${T === k ? "on" : ""}" aria-selected="${T === k}" data-a="ntab" data-t="${k}">${t}</button>`;
  const pan = (k, h) => `<div class="np" role="tabpanel" ${T === k ? "" : "hidden"}>${h}</div>`;
  app().innerHTML = ph + `<main class="m2"><div class="top2">${visorHtml(C)}${cuentaHtml(C)}</div>
    <div class="ntabs" role="tablist">${tab("pagos", "Cómo te pagaron")}${tab("flujo", "Plata que entró y salió")}${tab("fijos", "Gastos fijos")}${tab("meses", "Últimos meses")}</div>
    ${pan("pagos", mediosHtml(C))}${pan("flujo", flujoHtml(C))}${pan("fijos", fijosHtml(C, F))}${pan("meses", mesesHtml() || tbl("ÚLTIMOS MESES", "UTILIDAD NETA", `<p class="empty">Aún no hay meses anteriores con ventas en la nube.</p>`))}
    ${avisoHtml(C)}</main>`;
  if (had) { const v = $(".visor", app()); if (v) v.style.animation = "none"; } // la entrada se ve una sola vez
  if (keep) { const el = $(`.fxr[data-id="${keep.id}"] [data-k="${keep.k}"]`); if (el) { el.value = keep.v; el.focus(); try { el.setSelectionRange(keep.s, keep.e); } catch (e) {} } }
}
function visorHtml(C) {
  const nom = MESES[+S.mes.slice(5) - 1], Nom = nom[0].toUpperCase() + nom.slice(1);
  if (C.vacio) return `<section class="visor none"><small>${Nom.toUpperCase()}</small><span class="vtag">SIN VENTAS</span><div class="big"><i>S/</i>0.00</div><p>No hay ventas de ${esc(nom)} en la nube. Si tu caja vendió, revisa que tenga internet y la nube conectada (Ajustes › Nube).</p><p>Elige otro mes con ‹ ›.</p></section>`;
  const azul = C.neta >= 0, mini = [];
  for (const k of [1, 2]) { const x = addM(S.mes, -k), Mx = (S.m[S.sel] || {})[x]; if (!Mx) continue; const Cx = cuentas(Mx, (S.f[S.sel] || {})[x], x); if (!Cx.vacio) mini.push(`<div><small>${MESES[+x.slice(5) - 1].toUpperCase()}</small><b class="${Cx.neta < 0 ? "rj" : ""}">${plain(Cx.neta)}</b></div>`); }
  if (C.ventas) mini.push(`<div><small>MARGEN</small><b>${C.margen.toFixed(1)} %</b></div>`);
  return `<section class="visor ${azul ? "azul" : "rojo"}"><small>${C.enCurso ? `${Nom.toUpperCase()} · VAN ${C.dia} DE ${C.dias} DÍAS` : Nom.toUpperCase()}</small><span class="vtag">${azul ? "EN AZUL" : "EN ROJO"}</span>
    <div class="big">${azul ? "" : "−"}<i>S/</i>${NF.format(Math.abs(C.neta))}</div>
    <p>${azul ? `Es lo que ganaste ${C.enCurso ? "este mes" : `en ${esc(nom)}`} después de pagar la mercadería y los gastos.` : `Es lo que perdiste ${C.enCurso ? "este mes" : `en ${esc(nom)}`}: los gastos fueron más que la ganancia de lo vendido.`}</p>
    ${C.ritmo != null ? `<p>Si sigue así, cierras ${esc(nom)} ${C.ritmo >= 0 ? "con" : "con una pérdida de"} <b>S/ ${NF.format(Math.abs(C.ritmo))}</b>.</p>` : ""}
    ${mini.length ? `<div class="mini">${mini.join("")}</div>` : ""}</section>`;
}
// La cuenta del mes en palabras simples: Vendiste − lo que costó − gastos = Ganaste (antes «Estado de resultados»).
function cuentaHtml(C) {
  const M = C.M, V = C.ventas, sc = V > 0 ? (C.sinCosto / V) * 100 : 0, n = M.n;
  const ln = (op, t, v, sub) => `<tr><td class="op">${op}</td><td>${t}${sub ? `<small>${sub}</small>` : ""}</td><td class="r n">${plain(Math.abs(v))}</td></tr>`;
  const vsub = [`${n.toLocaleString("es-PE")} tickets${n ? ` · promedio S/ ${plain(V / n)}` : ""}`, M.ret ? `ya sin devoluciones (${plain(M.ret)})` : "", C.yapes ? `con Yapes anotados (${plain(C.yapes)})` : ""].filter(Boolean).join(" · ");
  return tbl("LA CUENTA DEL MES", MES_UP(S.mes), `<table class="cta"><tbody>
    ${ln("", "Vendiste", V, vsub)}
    ${ln("−", "Lo que te costó la mercadería", C.costo)}
    ${ln("−", "Gastos de la caja", C.gastos, "pasajes, bolsas…")}
    ${ln("−", "Personal", C.personal, "sueldos y adelantos")}
    ${ln("−", "Gastos fijos", C.fijosVan, C.enCurso && C.fijosMes ? `${C.dia} de ${C.dias} días de ${money(C.fijosMes)}` : "alquiler, luz, agua…")}
    <tr class="tot ${C.neta >= 0 ? "" : "rojo"}"><td class="op">=</td><td>${C.neta >= 0 ? "Ganaste" : "Perdiste"}</td><td class="r n">${plain(Math.abs(C.neta))}</td></tr>
  </tbody></table>`, sc >= 0.5 ? `<div class="warn">${money(C.sinCosto)} de lo vendido no tiene costo anotado (${sc < 10 ? sc.toFixed(1) : Math.round(sc)} %). Ponle costo a esos productos en la caja para que la ganancia salga exacta.</div>` : "");
}
function avisoHtml(C) {
  if (!C.sinFijos || S.sel === "todas" || C.vacio) return "";
  const nom = MESES[+S.mes.slice(5) - 1];
  return `<div class="aviso"><span>⚠</span><p>Aún no anotaste los <b>gastos fijos</b> de ${esc(nom)} (alquiler, luz…). Sin ellos la ganancia sale más alta.</p>${S.tab === "fijos" ? "" : `<button class="btn" data-a="ntab" data-t="fijos">Anotar</button>`}</div>`;
}
const row = (l, v, o = {}) => `<tr class="${o.cls || ""}"><td>${l}${o.sub ? `<small>${o.sub}</small>` : ""}</td><td class="r n ${v < 0 ? "neg" : ""}">${plain(v)}</td>${o.pc === false ? "" : `<td class="r n pc">${o.pc != null ? o.pc : ""}</td>`}</tr>`;
function mediosHtml(C) {
  const P = C.M.pays || {}, N = C.M.pays_n || {}, tot = Object.values(P).reduce((a, v) => a + (+v || 0), 0) + C.yapes;
  const ks = Object.keys(P).sort((a, b) => (a === "credito") - (b === "credito") || P[b] - P[a]);
  if (!ks.length && !C.yapes) return tbl("MEDIOS DE PAGO", `COBRADO EN ${MESES[+S.mes.slice(5) - 1].toUpperCase()}`, `<p class="empty">Sin ventas en este mes.</p>`);
  const nT = ks.reduce((a, k) => a + (+N[k] || 0), 0);
  return tbl("MEDIOS DE PAGO", `COBRADO EN ${MESES[+S.mes.slice(5) - 1].toUpperCase()}`, `<table><thead><tr><th>MEDIO</th><th class="r">N.º DE PAGOS</th><th class="r">S/</th><th class="r">%</th><th class="bc"></th></tr></thead><tbody>
    ${ks.map((k) => `<tr><td><i class="pmq m-${esc(k)}"></i>${esc(MED[k] || k)}</td><td class="r n">${(+N[k] || 0).toLocaleString("es-PE")}</td><td class="r n">${plain(P[k])}</td><td class="r n pc">${pct(P[k], tot)}</td><td class="bc"><div class="bar"><i style="width:${tot ? Math.max(1, (P[k] / tot) * 100).toFixed(1) : 0}%"></i></div></td></tr>`).join("")}
    ${C.yapes ? `<tr><td><i class="pmq m-yape"></i>Yapes anotados<small>en Caja, sin venta</small></td><td class="r n">—</td><td class="r n">${plain(C.yapes)}</td><td class="r n pc">${pct(C.yapes, tot)}</td><td class="bc"><div class="bar"><i style="width:${Math.max(1, (C.yapes / tot) * 100).toFixed(1)}%"></i></div></td></tr>` : ""}
    <tr class="s"><td>Total</td><td class="r n">${nT.toLocaleString("es-PE")}</td><td class="r n">${plain(tot)}</td><td class="r n">100.0 %</td><td class="bc"></td></tr>
  </tbody></table>`, `<div class="foot">N.º = cuántos pagos hubo con cada medio (una venta con pago dividido cuenta en cada medio).</div>`);
}
function flujoHtml(C) {
  const mx = Math.max(C.entro, C.salio, 1), w = (v) => Math.max(1.5, (v / mx) * 100).toFixed(1), ok = C.queda >= 0, notes = [];
  if (C.fiado > 0) notes.push(`Fiaste ${money(C.fiado)} este mes: entra cuando te pagan.`);
  if (C.costo > 0 && C.prov < C.costo * 0.6) notes.push(`En la caja anotaste ${money(C.prov)} en pagos a proveedores, pero lo que vendiste costó ${money(C.costo)}. Si compras mercadería con plata de fuera de la caja, anótala en Proveedores (Llegó un proveedor › Caja central) para que esta cuenta salga bien.`);
  if (C.retiros || C.ingresos) notes.push(`No cuentan ${[C.retiros ? `los retiros (${money(C.retiros)})` : "", C.ingresos ? `los otros ingresos (${money(C.ingresos)})` : ""].filter(Boolean).join(" ni ")}: es tu plata que sale o entra de la caja.`);
  const l = (t, v, sub) => `<tr><td>${t}${sub ? `<small>${sub}</small>` : ""}</td><td class="r n ${v < 0 ? "neg" : ""}">${plain(v)}</td><td class="bc"></td></tr>`;
  return tbl("FLUJO DE CAJA", "PLATA QUE ENTRÓ Y SALIÓ", `<table><thead><tr><th>CONCEPTO</th><th class="r">S/</th><th class="bc"></th></tr></thead><tbody>
    <tr class="grp"><td colspan="3">ENTRÓ</td></tr>
    ${l("Cobros de ventas", C.cobradas, "efectivo, Yape, tarjeta… (sin fiados)")}
    ${C.abonos ? l("Cobros de fiados", C.abonos) : ""}${C.yapes ? l("Yapes anotados", C.yapes) : ""}
    <tr class="s"><td>Total que entró</td><td class="r n">${plain(C.entro)}</td><td class="bc"><div class="bar"><i style="width:${w(C.entro)}%"></i></div></td></tr>
    <tr class="grp"><td colspan="3">SALIÓ</td></tr>
    ${l("Proveedores", -C.prov, "pagos y compras anotadas")}${l("Gastos de caja", -C.gastos)}${l("Personal", -C.personal)}${l("Gastos fijos", -C.fijosVan)}
    <tr class="s"><td>Total que salió</td><td class="r n">${plain(-C.salio)}</td><td class="bc"><div class="bar"><i class="out" style="width:${w(C.salio)}%"></i></div></td></tr>
    <tr class="tot ${ok ? "" : "rojo"}"><td>${ok ? "TE QUEDÓ" : "SALIÓ MÁS DE LO QUE ENTRÓ"}</td><td class="r n">${plain(C.queda)}</td><td class="bc"></td></tr>
  </tbody></table>`, notes.map((n) => `<div class="warn">${esc(n)}</div>`).join(""));
}
function fijosHtml(C, F) {
  F = F || []; const nom = MESES[+S.mes.slice(5) - 1].toUpperCase();
  if (S.sel === "todas") {
    const por = {}; F.forEach((g) => { const t = tiendaDe(`${g.negocio_id}|${g.tienda}`), n = t ? t.label : g.tienda; por[n] = r2((por[n] || 0) + (+g.monto || 0)); });
    return `<section class="tbl" id="fijos"><h2>GASTOS FIJOS · ${nom}<span>TODAS LAS TIENDAS</span></h2>${Object.keys(por).length ? `<table><thead><tr><th>TIENDA</th><th class="r">S/ AL MES</th></tr></thead><tbody>${Object.entries(por).map(([n, v]) => `<tr><td>${esc(n)}</td><td class="r n">${plain(v)}</td></tr>`).join("")}<tr class="s"><td>Total al mes</td><td class="r n">${plain(C.fijosMes)}</td></tr></tbody></table>` : `<p class="empty">Ninguna tienda tiene gastos fijos anotados en este mes.</p>`}<div class="foot">Para anotarlos, elige una tienda arriba.</div></section>`;
  }
  const prev = ((S.f[S.sel] || {})[addM(S.mes, -1)]) || [], usados = new Set(F.map((g) => g.nombre.toLowerCase()));
  return `<section class="tbl fx" id="fijos"><h2>GASTOS FIJOS · ${nom}<span>FUERA DE LA CAJA</span></h2>
    ${F.length ? `<table><thead><tr><th>CONCEPTO</th><th class="r">S/ AL MES</th><th class="fxx"></th></tr></thead><tbody>${F.map((g) => `<tr class="fxr" data-id="${g.id}"><td><input value="${esc(g.nombre)}" maxlength="60" aria-label="Gasto" data-k="nombre"></td><td class="fm"><span>S/</span><input value="${(+g.monto).toFixed(2)}" inputmode="decimal" aria-label="Monto de ${esc(g.nombre)}" data-k="monto"></td><td class="fxx"><button class="x" data-a="fxdel" aria-label="Quitar ${esc(g.nombre)}">✕</button></td></tr>`).join("")}
      <tr class="s"><td>Total al mes</td><td class="r n">${plain(C.fijosMes)}</td><td class="fxx"></td></tr></tbody></table>` : `<p class="empty">Aún no hay gastos fijos en ${esc(MESES[+S.mes.slice(5) - 1])}. Anota el alquiler, la luz, el agua, internet o los impuestos que pagas cada mes.</p>`}
    ${!F.length && prev.length ? `<div class="copy"><button class="btn p" data-a="fxcopy" style="width:100%">Usar los del mes pasado · ${money(prev.reduce((a, g) => a + (+g.monto || 0), 0))}</button></div>` : ""}
    <div class="chips" role="group" aria-label="Agregar gasto">${RAPIDOS.filter((n) => !usados.has(n.toLowerCase())).map((n) => `<button class="chip" data-a="fxadd" data-n="${esc(n)}">+ ${esc(n)}</button>`).join("")}<button class="chip" data-a="fxadd" data-n="">+ Otro</button></div>
    ${S.aviso ? `<p class="saved">${esc(S.aviso)}</p>` : ""}</section>`;
}
function mesesHtml() {
  const now = hoy().mes, rows = [];
  for (let i = 0; i < 6; i++) {
    const x = addM(S.mes, -i), M = (S.m[S.sel] || {})[x]; if (!M) continue;
    const C = cuentas(M, (S.f[S.sel] || {})[x], x); if (C.vacio) continue;
    rows.push({ x, C });
  }
  if (rows.length < 2) return "";
  const mx = Math.max(...rows.map((r) => Math.abs(r.C.neta)), 1), two = rows.some((r) => r.C.neta < 0);
  return tbl("ÚLTIMOS MESES", "UTILIDAD NETA", `<table class="meses"><thead><tr><th>MES</th><th class="r">VENTAS</th><th class="r">UTILIDAD NETA</th><th class="bc"></th></tr></thead><tbody>
    ${rows.map(({ x, C }) => { const az = C.neta >= 0, w = Math.max(1.5, (Math.abs(C.neta) / mx) * (two ? 50 : 100)).toFixed(1);
      return `<tr class="${x === S.mes ? "on" : ""}" data-a="mesir" data-m="${x}" tabindex="0" title="Ver ${esc(mesNom(x))}"><td>${esc(mesNom(x))}${x === now ? `<span class="tagx va">VA</span>` : ""}${C.sinFijos ? `<span class="tagx">SIN FIJOS</span>` : ""}</td><td class="r n">${plain(C.ventas)}</td><td class="r n ${az ? "az" : "rj"}">${plain(C.neta)}</td><td class="bc"><div class="bar ${two ? "two" : ""}"><i class="${az ? "azul" : "rojo"}" style="width:${w}%"></i></div></td></tr>`; }).join("")}
  </tbody></table>`, `<div class="foot">Toca un mes para verlo.</div>`);
}

/* ---------- acciones ---------- */
async function cargar(force) {
  S.err = "";
  try {
    if (!S.tiendas) { paint(); await loadTiendas(); }
    if (!S.sel) return paint();
    paint();
    const t0 = S.t[S.sel] ? S.t[S.sel][S.mes] : 0;
    await loadMeses(S.sel, S.mes, force);
    if ((S.t[S.sel] || {})[S.mes] !== t0) S.at = Date.now();
  } catch (e) { if (String(e.message) !== "auth") S.err = navigator.onLine ? "Revisa tu internet e intenta otra vez." : "No hay internet. Conéctate e intenta otra vez."; }
  paint();
}
const fxList = () => (S.f[S.sel] = S.f[S.sel] || {}, S.f[S.sel][S.mes] = S.f[S.sel][S.mes] || []);
function avisar(t) { S.aviso = t; clearTimeout(avisar.t); avisar.t = setTimeout(() => { S.aviso = ""; const el = $(".saved"); if (el) el.remove(); }, 2500); }
async function fxAdd(nombre) {
  const t = tiendaDe(S.sel); if (!t) return;
  try {
    const r = await sb("gastos_fijos", { method: "POST", headers: { Prefer: "return=representation" }, body: { negocio_id: t.negocio_id, tienda: t.tienda, mes: S.mes, nombre: nombre || "Otro gasto", monto: 0 } });
    fxList().push(r[0]); paint();
    const tr = $(`.fxr[data-id="${r[0].id}"]`); if (tr) { const i = tr.querySelector(nombre ? '[data-k="monto"]' : '[data-k="nombre"]'); i.focus(); i.select(); }
  } catch (e) { avisar("No se pudo guardar. Revisa tu internet."); paint(); }
}
async function fxSave(input) {
  const tr = input.closest(".fxr"), id = +tr.dataset.id, g = fxList().find((x) => x.id === id); if (!g) return;
  const k = input.dataset.k, v = k === "monto" ? r2(Math.max(0, num(input.value))) : (input.value.trim() || "Otro gasto").slice(0, 60);
  input.value = k === "monto" ? v.toFixed(2) : v;
  if (g[k] == v) return;
  const old = g[k]; g[k] = v;
  try { await sb(`gastos_fijos?id=eq.${id}`, { method: "PATCH", headers: { Prefer: "return=minimal" }, body: { [k]: v } }); avisar("Guardado ✓"); }
  catch (e) { g[k] = old; avisar("No se pudo guardar. Revisa tu internet."); }
  paint();
}
async function fxDel(id) {
  const L = fxList(), g = L.find((x) => x.id === id); if (!g) return;
  L.splice(L.indexOf(g), 1); paint();
  try { await sb(`gastos_fijos?id=eq.${id}`, { method: "DELETE", headers: { Prefer: "return=minimal" } }); avisar("Quitado ✓"); paint(); }
  catch (e) { L.push(g); L.sort((a, b) => a.id - b.id); avisar("No se pudo quitar. Revisa tu internet."); paint(); }
}
async function fxCopy() {
  const t = tiendaDe(S.sel), prev = ((S.f[S.sel] || {})[addM(S.mes, -1)]) || []; if (!t || !prev.length) return;
  try {
    const r = await sb("gastos_fijos", { method: "POST", headers: { Prefer: "return=representation" }, body: prev.map((g) => ({ negocio_id: t.negocio_id, tienda: t.tienda, mes: S.mes, nombre: g.nombre, monto: g.monto })) });
    fxList().push(...r); avisar("Listo: copiados del mes pasado ✓"); paint();
  } catch (e) { avisar("No se pudo copiar. Revisa tu internet."); paint(); }
}
function irMes(m) { const now = hoy().mes; if (m > now) m = now; S.mes = m; paint(); cargar(); }
function menu(on) { S.menu = on == null ? !S.menu : on; paintMenu(); if (S.menu) { const f = $("#mnu .mk"); if (f && document.documentElement.classList.contains("kbd")) f.focus(); } }

document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-a]"); if (!b || b.disabled) return;
  const a = b.dataset.a;
  if (a === "menu") return menu();
  if (S.menu && a !== "fxadd") menu(false);
  if (a === "entrar") login();
  else if (a === "salir") logout();
  else if (a === "reintentar" || a === "actualizar") cargar(true);
  else if (a === "imprimir") setTimeout(() => window.print(), 50);
  else if (a === "mesmenos") irMes(addM(S.mes, -1));
  else if (a === "mesmas") irMes(addM(S.mes, 1));
  else if (a === "mesir") { irMes(b.dataset.m); window.scrollTo({ top: 0, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); }
  else if (a === "ntab") { S.tab = b.dataset.t; paint(); const t = $(`.ntabs [data-t="${S.tab}"]`); if (t && document.documentElement.classList.contains("kbd")) t.focus(); }
  else if (a === "fxadd") fxAdd(b.dataset.n);
  else if (a === "fxdel") fxDel(+b.closest(".fxr").dataset.id);
  else if (a === "fxcopy") fxCopy();
});
document.addEventListener("change", (e) => {
  if (e.target.id === "sel") { S.sel = e.target.value; st.sel = S.sel; store(); cargar(); }
  else if (e.target.closest(".fxr")) fxSave(e.target);
});
document.addEventListener("keydown", (e) => {
  document.documentElement.classList.add("kbd");
  if (e.key === "Escape" && S.menu) { menu(false); $(".mn").focus(); return; }
  if (e.key === "Enter" && e.target.closest(".fxr")) { e.preventDefault(); e.target.blur(); return; }
  if (e.key === "Enter" && e.target.matches("tr[data-a=mesir]")) { e.target.click(); return; }
  if (e.target.closest("input,select,textarea")) return;
  if (e.key === "ArrowLeft" && st.ses && S.sel) irMes(addM(S.mes, -1));
  else if (e.key === "ArrowRight" && st.ses && S.sel && S.mes < hoy().mes) irMes(addM(S.mes, 1));
});
// En el programa de Windows la ventana de «Mis números» puede abrir chica (800×600): se agranda a toda la pantalla.
if (/Electron|CajaFacilEscritorio/.test(navigator.userAgent)) {
  try { const w = screen.availWidth, h = screen.availHeight; if (window.outerWidth < w - 60 || window.outerHeight < h - 60) { window.moveTo(screen.availLeft || 0, screen.availTop || 0); window.resizeTo(w, h); } } catch (e) {}
}
document.addEventListener("pointerdown", () => document.documentElement.classList.remove("kbd"));
// Al volver a la pestaña, se trae lo último del mes en curso (cada 3 minutos como máximo).
document.addEventListener("visibilitychange", () => { if (!document.hidden && st.ses && S.sel && S.mes === hoy().mes) cargar(); });
window.addEventListener("online", paintBar); window.addEventListener("offline", paintBar);

catchRedirect();
if (st.ses) cargar(); else paint();
