/* ===================== 63 · SORTEO: tickets numerados por cada compra, con talón para el ánfora ===================== */
// 23 dic 2026 (David: «mi papá quiere hacer un sorteo de canastas… tú vas a configurar los tickets»). Se prende en
// Ajustes › Cobros y puntos › Sorteo. Al cobrar, la venta guarda `s.sor = {k, a, n, m, u}`: sorteo, primer número, cuántos
// y con qué regla se ganaron (mínimo y si es uno por compra), así reimprimir da los mismos números aunque cambien la regla.
// El último número va en `cfg.sorN = {k, n}`, aparte de `cfg.sorteo`, para que un cambio a distancia nunca lo pise.
const sorC = () => DB.cfg.sorteo;
const sorFin = (c = sorC()) => { if (!/^\d{4}-\d\d-\d\d$/.test(c.hasta || "")) return 0; const [h, m] = String(c.hora || "23:59").split(":").map(Number); return pk(c.hasta).getTime() + ((h || 0) * 60 + (m || 0)) * 6e4; };
const sorOn = (t = Date.now()) => { const c = sorC(); return !!c.on && +c.min > 0 && t < sorFin(c); };
// En céntimos: 60.00 entre 20 da 3 justos (con decimales puede salir 2.9999).
function sorCuantos(monto, c = sorC()) {
  const m = Math.round(monto * 100), k = Math.round(+c.min * 100);
  if (!(k > 0) || m < k) return 0;
  const n = c.uno ? 1 : Math.floor(m / k);
  return +c.tope > 0 ? Math.min(n, +c.tope) : n;
}
const sorLast = () => { const x = DB.cfg.sorN; return x && x.k === sorC().id ? +x.n || 0 : 0; };
// Lo llama `finalizeSale` antes de guardar la venta.
function sorDa(s) {
  if (!sorOn(s.t)) return;
  const c = sorC(), n = sorCuantos(s.total); if (!n) return;
  const a = sorLast() + 1;
  DB.cfg.sorN = { k: c.id, n: a + n - 1 };
  s.sor = { k: c.id, a, n, m: +c.min, u: c.uno ? 1 : 0 };
}
const sorN4 = (n) => String(n).padStart(4, "0");
const sorRango = (a, n) => (n === 1 ? `N.º ${sorN4(a)}` : n === 2 ? `N.º ${sorN4(a)} y ${sorN4(a + 1)}` : `N.º ${sorN4(a)} al ${sorN4(a + n - 1)}`);
// Cuántos siguen valiendo: anulada = ninguno; con devolución, los que alcanzan con lo que quedó pagado (salen los últimos).
function sorValen(s) {
  const r = s.sor; if (!r) return 0;
  if (s.void) return 0;
  const d = retTotal(s); if (!d) return r.n;
  return Math.min(r.n, sorCuantos(r2(s.total - d), { min: r.m, uno: r.u }));
}
// De este sorteo (no de uno que ya se cerró): solo esos se pueden volver a imprimir.
const sorMio = (s) => !!s.sor && s.sor.k === sorC().id;
const sorNoValen = (s) => { const v = sorValen(s), n = s.sor ? s.sor.n - v : 0; return n > 0 ? sorRango(s.sor.a + v, n) : ""; };
const sorTxt = (n) => (n === 1 ? "1 ticket del sorteo" : n + " tickets del sorteo");
function sorHora(h) { const [a, b] = String(h || "").split(":").map(Number); return isNaN(a) ? "" : `${a % 12 || 12}:${String(b || 0).padStart(2, "0")} ${a < 12 ? "a. m." : "p. m."}`; }
const F_SOR = new Intl.DateTimeFormat("es-PE", { weekday: "long", day: "2-digit", month: "2-digit", year: "numeric" });
const sorCuando = (c) => { if (!sorFin(c)) return "Fecha por poner"; const d = F_SOR.format(pk(c.hasta)).replace(",", ""); return d[0].toUpperCase() + d.slice(1) + ", " + sorHora(c.hora); };
const SOR_CESTA = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7.2 9.5 10.6 4M16.8 9.5 13.4 4" fill="none" stroke="#000" stroke-width="2" stroke-linecap="round"/><path d="M2.5 9.2h19l-2.2 10.2a1.6 1.6 0 0 1-1.6 1.3H6.3a1.6 1.6 0 0 1-1.6-1.3z" fill="#000"/></svg>';

// Un ticket: arriba lo que se lleva el cliente, abajo el talón que va al ánfora. Solo negro sobre blanco (papel térmico).
function sorUno(num, doc, c = sorC()) {
  return `<div class="so"><div class="so-h">${SOR_CESTA}<span>${esc(DB.biz.name)}</span></div>
    <div class="so-t">${esc(c.t || "Sorteo")}</div>
    <div class="so-n"><small>N.º</small>${num}</div>
    ${c.pr ? `<div class="so-p">${esc(c.pr)}</div>` : ""}
    <div class="so-f">${esc(sorCuando(c))}</div>
    <div class="so-s">Guarda esta parte: con ella recoges tu premio.</div>
    <div class="so-x"><span>corta aquí</span></div>
    <div class="so-a"><b>Para el ánfora</b><b>N.º ${num}</b></div>
    <div class="so-l">Nombre</div><div class="so-l">Celular</div>
    <div class="so-s">${doc ? esc(doc) + ". " : ""}Tus datos solo se usan para avisarte si ganas.</div></div>`;
}
function sorHtml(s) {
  const n = sorValen(s), o = [];
  for (let i = 0; i < n; i++) o.push(sorUno(sorN4(s.sor.a + i), docShort(s)));
  return o.join("");
}
// Después de cobrar: comprobante (si está en automático) y tickets del sorteo salen en una sola impresión.
function salePrint(s) {
  const h = (DB.cfg.autoPrint ? receiptHtml(s) : "") + (s.sor && sorC().auto ? sorHtml(s) : "");
  if (h) printHtml(h);
}
const sorBtn = (s, cls) => (sorMio(s) && sorValen(s) ? `<button class="${cls}" data-a="sorprint" data-id="${s.id}">${svg("print", "bi")}<span>Ganó ${sorTxt(sorValen(s))}<small>${sorRango(s.sor.a, sorValen(s))}</small></span><b>Imprimir</b></button>` : "");

/* ---------- ajustes ---------- */
function sorEstado() {
  const c = sorC(), f = sorFin(c), last = sorLast();
  if (!(+c.min > 0)) return `<p class="warnbox">Escribe desde cuánto de compra se gana un ticket.</p>`;
  if (!f) return `<p class="warnbox">Pon la fecha del sorteo: mientras falte no se dan tickets.</p>`;
  const mal = last ? DB.sales.filter((s) => s.sor && s.sor.k === c.id).map(sorNoValen).filter(Boolean) : [];
  return `${Date.now() >= f ? `<p class="warnbox">Ya pasó la hora del sorteo: la caja dejó de dar tickets.</p>` : ""}
    <p class="muted" style="margin-top:10px">${last ? `<b>${last === 1 ? "Va 1 ticket" : `Van ${last} tickets`}</b> (${sorRango(1, last)}).` : "Todavía no se da ningún ticket."}</p>
    ${mal.length ? `<p class="warnbox"><b>Ya no valen</b> por ventas anuladas o devueltas: ${mal.join(" · ")}. Sácalos del ánfora.</p>` : ""}`;
}
function sorCard() {
  const c = sorC(), P = +DB.cfg.paper === 58 ? "p58" : "p80";
  return `<div class="card" id="sorcard"><h2>Sorteo</h2>${tog("cfg.sorteo.on", c.on, "Dar tickets de sorteo por la compra", "Cada ticket sale numerado: una parte se la lleva el cliente y la otra va al ánfora con su nombre y celular")}
    ${c.on ? `<div class="two">${fld("Nombre del sorteo", inp("cfg.sorteo.t", c.t, { max: 32 }))}${fld("Premio", inp("cfg.sorteo.pr", c.pr, { ph: "Ej: 3 canastas navideñas", max: 60 }))}</div>
    <div class="two">${fld("Desde cuánto de compra (S/)", inp("cfg.sorteo.min", c.min, { num: true, max: 7 }))}${fld("Cuántos tickets gana", `<select class="inp" data-set="cfg.sorteo.uno"><option value="" ${c.uno ? "" : "selected"}>Uno por cada vez que llega a ese monto</option><option value="1" ${c.uno ? "selected" : ""}>Solo uno por compra</option></select>`)}</div>
    <div class="two">${fld("Fecha del sorteo", `<input class="inp" type="date" data-set="cfg.sorteo.hasta" value="${esc(c.hasta)}">`)}${fld("Hora", `<input class="inp" type="time" data-set="cfg.sorteo.hora" value="${esc(c.hora)}">`, "Después de esa hora ya no se dan tickets")}</div>
    ${c.uno ? "" : fld("Máximo de tickets por compra", inp("cfg.sorteo.tope", c.tope, { num: true, max: 3 }), "0 = sin máximo. Evita que una compra grande imprima muchos metros de papel")}
    ${tog("cfg.sorteo.auto", c.auto, "Imprimirlos solos al cobrar", "Apagado: después de cobrar sale el botón para imprimirlos")}
    <div id="sorprev">${sorPrev(P)}</div>` : ""}</div>`;
}
const sorPrev = (P = +DB.cfg.paper === 58 ? "p58" : "p80") => `${sorEstado()}<div class="sopv ${P}">${sorUno("0001", "Nota NV01-000123")}</div>
  <div class="sobt"><button class="btn sec" data-a="sortest">${svg("print", "bi")}Imprimir uno de prueba</button>${sorLast() ? `<button class="btn sec" data-a="sornew">Empezar otro sorteo</button>` : ""}</div>`;
// Lo que se escribe en Ajustes, ya limpio. Devuelve el valor que se guarda.
function sorSet(key, v) {
  if (key === "cfg.sorteo.uno") return !!v;
  if (key === "cfg.sorteo.tope") return Math.min(99, Math.max(0, parseInt(v, 10) || 0));
  if (key === "cfg.sorteo.min") return r2(num(v));
  if (key === "cfg.sorteo.hora") return /^\d\d:\d\d/.test(v) ? v.slice(0, 5) : "18:00";
  return v;
}
function sorPaint(key) { if (key === "cfg.sorteo.uno") return render(); const p = $("#sorprev"); if (p) p.innerHTML = sorPrev(); }

Object.assign(A, {
  sorprint: (el) => { const s = saleById(el.dataset.id); if (s && sorMio(s) && sorValen(s)) printHtml(sorHtml(s)); },
  sortest: () => printHtml(sorUno("PRUEBA", "Este ticket no vale")),
  sornew: () => confirmBox(`¿Empezar otro sorteo? Los números vuelven a 0001 y los ${sorLast()} tickets de este ya no se cuentan.`, "Empezar otro", () => { sorC().id = uid(); sorC().hasta = ""; log("Sorteo nuevo", "Los tickets vuelven a empezar en 0001"); save(); render(); })
});
