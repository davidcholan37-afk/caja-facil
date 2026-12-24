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
/* ---------- seguridad del ticket ---------- */
// SHA-256 (norma FIPS 180-4) sin esperar respuesta: `crypto.subtle` es asíncrono y aquí se arman 500 claves de un golpe.
const SHK = []; { const p = []; for (let n = 2; p.length < 64; n++) if (p.every((x) => n % x)) { p.push(n); SHK.push((Math.cbrt(n) % 1) * 2 ** 32 | 0); } }
function sha256(txt) {
  const b = [...new TextEncoder().encode(txt)], L = b.length * 8, h = [0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19], w = new Int32Array(64), r = (x, n) => (x >>> n) | (x << (32 - n));
  b.push(128); while (b.length % 64 !== 56) b.push(0); for (let i = 7; i >= 0; i--) b.push(i > 3 ? 0 : (L >>> (i * 8)) & 255);
  for (let o = 0; o < b.length; o += 64) {
    for (let i = 0; i < 64; i++) {
      if (i < 16) w[i] = (b[o + i * 4] << 24) | (b[o + i * 4 + 1] << 16) | (b[o + i * 4 + 2] << 8) | b[o + i * 4 + 3];
      else { const x = w[i - 15], y = w[i - 2]; w[i] = (w[i - 16] + (r(x, 7) ^ r(x, 18) ^ (x >>> 3)) + w[i - 7] + (r(y, 17) ^ r(y, 19) ^ (y >>> 10))) | 0; }
    }
    let [A0, B, C, D, E, F, G, H] = h;
    for (let i = 0; i < 64; i++) {
      const t = (H + (r(E, 6) ^ r(E, 11) ^ r(E, 25)) + ((E & F) ^ (~E & G)) + SHK[i] + w[i]) | 0, u = ((r(A0, 2) ^ r(A0, 13) ^ r(A0, 22)) + ((A0 & B) ^ (A0 & C) ^ (B & C))) | 0;
      H = G; G = F; F = E; E = (D + t) | 0; D = C; C = B; B = A0; A0 = (t + u) | 0;
    }
    [A0, B, C, D, E, F, G, H].forEach((v, i) => { h[i] = (h[i] + v) | 0; });
  }
  const out = []; h.forEach((v) => out.push((v >>> 24) & 255, (v >>> 16) & 255, (v >>> 8) & 255, v & 255)); return out;
}
// Cada sorteo tiene un secreto que nadie ve (`clv`). De él y del número sale la clave de cada ticket: con ver un ticket no se
// puede sacar la de otro. Va solo en la parte del cliente; el talón del ánfora no la lleva.
const SOR_ABC = "ACDEFHJKMNPRTUVWXY34679"; // sin letras que se confunden (0 O, 1 I L, 5 S, 2 Z, 8 B)
function sorSec() {
  const c = sorC(); if (c.clv) return c.clv;
  c.clv = [...crypto.getRandomValues(new Uint8Array(16))].map((x) => x.toString(16).padStart(2, "0")).join(""); save(); return c.clv;
}
const sorBytes = (n, para) => { const k = sorSec(); return sha256(`${k}|${para}|${n}|${k}`); };
const sorClave = (n) => { const b = sorBytes(n, "clave"); let o = ""; for (let i = 0; i < 6; i++) o += SOR_ABC[(b[i * 2] * 256 + b[i * 2 + 1]) % SOR_ABC.length]; return o.slice(0, 3) + "-" + o.slice(3); };
const sorLimpia = (t) => String(t || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
const sorGanados = () => { const g = DB.cfg.sorG; return g && g.k === sorC().id ? g.l : []; };
// ¿Vale este ticket? Devuelve por qué no, o la venta con la que se ganó.
function sorRevisa(n, clave) {
  n = parseInt(n, 10); if (!(n > 0)) return { why: "Escribe el número del ticket" };
  const s = DB.sales.find((x) => x.sor && x.sor.k === sorC().id && n >= x.sor.a && n < x.sor.a + x.sor.n), k = sorLimpia(clave);
  if (!s) return { n, why: `El N.º ${sorN4(n)} no se entregó en ninguna venta` };
  if (!k) return { n, falta: 1, why: "Escribe la clave que está en la parte del cliente" };
  if (k !== sorLimpia(sorClave(n))) return { n, why: `La clave no es la del N.º ${sorN4(n)}` };
  if (n >= s.sor.a + sorValen(s)) return { n, s, why: s.void ? "Esa venta se anuló" : "Esa compra se devolvió" };
  const g = sorGanados().find((x) => x.n === n); if (g) return { n, s, why: `El premio de este ticket ya se entregó el ${fmtDT(g.t)}${g.a ? " a " + g.a : ""}` };
  return { n, s, ok: true };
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
function sorUno(num, doc, ej, c = sorC()) {
  return `<div class="so"><div class="so-h">${SOR_CESTA}<span>${esc(DB.biz.name)}</span></div>
    <div class="so-t">${esc(c.t || "Sorteo")}</div>
    <div class="so-n"><small>N.º</small>${num}</div>
    ${c.pr ? `<div class="so-p">${esc(c.pr)}</div>` : ""}
    <div class="so-f">${esc(sorCuando(c))}</div>
    ${num > 0 || ej ? `<div class="so-c"><small>Clave</small>${ej ? "•••-•••" : sorClave(+num)}</div>` : ""}
    <div class="so-s">Guarda esta parte: sin ella y su clave no se entrega el premio.</div>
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
  const h = (DB.cfg.autoPrint ? receiptHtml(s) : "") + (s.sor && sorC().auto && !sorC().pap ? sorHtml(s) : "");
  if (h) printHtml(h);
}
// Con tickets de papel no se imprime nada: la caja dice cuáles cortar del bloque, que va en el mismo orden.
const sorBtn = (s, cls) => (sorMio(s) && sorValen(s) ? (sorC().pap ? `<div class="${cls.replace("btn sec ", "")} pap">${svg("sorteo", "bi")}<span>Dale ${sorValen(s) === 1 ? "1 ticket" : sorValen(s) + " tickets"} del bloque<b>${sorRango(s.sor.a, sorValen(s))}</b></span></div>` : `<button class="${cls}" data-a="sorprint" data-id="${s.id}">${svg("print", "bi")}<span>Ganó ${sorTxt(sorValen(s))}<small>${sorRango(s.sor.a, sorValen(s))}</small></span><b>Imprimir</b></button>`) : "");

/* ---------- tickets de papel: hojas A4 de 10, para imprimir en cualquier impresora ---------- */
// Lo que lo protege: la clave va solo en la parte del cliente; las rayas cruzan el corte y son distintas en cada ticket (las
// dos mitades tienen que empatar); la firma o el sello también va encima del corte; y la letra chiquita y las curvas de fondo
// son difíciles de volver a dibujar. Todo en SVG, no en fondos de CSS: el navegador no imprime los fondos.
function sorFondo() {
  const o = [];
  for (let k = 0; k < 14; k++) { let d = ""; for (let x = 0; x <= 56; x += 1) { const y = 28 + Math.sin(x / 5.2 + k * .45) * (7 + k * 1.3) * Math.cos(x / 17 + k * .12); d += (x ? "L" : "M") + x + " " + y.toFixed(2); } o.push(`<path d="${d}"/>`); }
  return `<svg class="sorfd" aria-hidden="true" width="0" height="0"><symbol id="sorfd" viewBox="0 0 56 56" preserveAspectRatio="none"><g fill="none" stroke="#a9a9a9" stroke-width=".13">${o.join("")}</g></symbol></svg>`;
}
function sorRayas(n) {
  const b = sorBytes(n, "rayas"), H = 36; let y = 0; const r = [];
  for (let i = 0; y < H && i < 64; i++) { const v = (b[(i >> 1) % 32] >> (i % 2 ? 4 : 0)) & 7, t = [.35, .6, .9, 1.3, 1.7, 2.1, .45, 1.1][v]; if (i % 2 === 0) r.push(`<rect y="${y.toFixed(2)}" width="7" height="${Math.min(t, H - y).toFixed(2)}"/>`); y += i % 2 ? Math.max(.5, t * .75) : t; }
  return `<svg class="sp-r" viewBox="0 0 7 ${H}" preserveAspectRatio="none" aria-hidden="true">${r.join("")}</svg>`;
}
function sorPapel(n, ej, c = sorC()) { // ej = el de ejemplo de Ajustes: sin la clave de verdad
  const num = sorN4(n), mic = `${DB.biz.name} ticket original ${num} `.toUpperCase();
  return `<div class="sp">
    <div class="sp-c"><svg class="sp-f" aria-hidden="true"><use href="#sorfd"/></svg>
      <div class="sp-h">${SOR_CESTA}<span>${esc(DB.biz.name)}</span></div>
      <div class="sp-t" style="font-size:${Math.min(4.5, 74 / (c.t || "Sorteo").length).toFixed(2)}mm">${esc(c.t || "Sorteo")}</div>
      <div class="sp-n"><small>N.º</small>${num}</div>
      <div class="sp-k"><small>Clave</small><b>${ej ? "•••-•••" : sorClave(n)}</b></div>
      <div class="sp-p">${c.pr ? `<b>${esc(c.pr)}</b>` : ""}${esc(sorCuando(c))}</div>
      <div class="sp-s">Guarda esta parte. Sin ella no se entrega el premio.</div>
      <div class="sp-m">${esc(mic.repeat(4))}</div></div>
    <div class="sp-x">${sorRayas(n)}<span class="sp-g">Firma<br>o sello</span></div>
    <div class="sp-a"><b class="sp-at">Para el ánfora</b><div class="sp-an"><small>N.º</small>${num}</div>
      <div class="sp-l">Nombre</div><div class="sp-l"></div><div class="sp-l">Celular</div>
      <div class="sp-s">Tus datos solo se usan para avisarte si ganas.</div></div></div>`;
}
// Los números van «por pila»: al cortar todas las hojas juntas, cada montoncito queda ya en orden (0001, 0002, 0003…).
function sorHojas(de, cant) {
  const P = Math.ceil(cant / 10), o = [sorFondo()];
  for (let p = 0; p < P; p++) { let h = ""; for (let j = 0; j < 10; j++) h += sorPapel(de + j * P + p); o.push(`<section class="sp-pg">${h}<p>Hoja ${p + 1} de ${P}. No las mezcles: corta toda la pila junta y cada montoncito queda en orden.</p></section>`); }
  return o.join("");
}
const sorHojasIn = () => { const de = Math.max(1, Math.min(9990, parseInt($("#sohd").value, 10) || 1)), n = Math.max(10, Math.min(2000, parseInt($("#sohn").value, 10) || 0)), c = Math.min(Math.ceil(n / 10) * 10, 9999 - (9999 % 10) - (de - 1 - ((de - 1) % 10))); return { de, n: c }; };
function sorHojasTx() { const { de, n } = sorHojasIn(), e = $("#sohtx"); if (e) e.innerHTML = `<b>${n / 10} ${n === 10 ? "hoja" : "hojas"} A4</b> · tickets del ${sorN4(de)} al ${sorN4(de + n - 1)}`; }
function sorHojasUI() {
  const sig = (+sorC().imp || 0) + 1;
  openModal(`<h2>Imprimir las hojas</h2><div class="two">${fld("Desde el N.º", `<input class="inp num" id="sohd" inputmode="numeric" maxlength="4" value="${sig}" data-in="sorhj">`)}${fld("Cuántos tickets", `<input class="inp num" id="sohn" inputmode="numeric" maxlength="4" value="${sig > 1 ? 100 : 500}" data-in="sorhj" autofocus>`)}</div>
    <p class="muted" id="sohtx" style="margin:12px 0"></p>
    <p class="muted">En la ventana de imprimir elige hoja A4 y tamaño real (100 %). Usa papel de color: así una copia en papel blanco se nota al toque.</p>
    <div class="btns h"><button class="btn sec" data-a="close">Cancelar</button><button class="btn" data-a="sorhojasok" data-enter>Imprimir</button></div>`);
  sorHojasTx();
}

/* ---------- revisar un ticket (el día del sorteo) ---------- */
function sorRevUI() {
  openModal(`<h2>Revisar un ticket</h2><div class="two">${fld("Número", `<input class="inp num" id="sorvn" inputmode="numeric" maxlength="5" autocomplete="off" autofocus>`)}${fld("Clave", `<input class="inp num" id="sorvk" maxlength="8" autocomplete="off" autocapitalize="characters" spellcheck="false" style="text-transform:uppercase">`)}</div>
    <div id="sorvr" role="status"><p class="muted" style="margin:14px 0">El número y la clave están en la parte que guardó el cliente.</p></div>
    <div class="btns h"><button class="btn sec" data-a="close">Cerrar</button><button class="btn" data-a="sorrevok" data-enter>Revisar</button></div>`, "sorv");
}
function sorRevHtml(r) {
  const s = r.s, l = s ? [["Venta", docShort(s)], ["Fecha", fmtDT(s.t)], ["Compra", money(s.total)], ["Cajero", s.uname || ""], ["Cliente", s.cname || ""]].filter((x) => x[1]) : [];
  return `<div class="sorres ${r.ok ? "ok" : r.falta ? "falta" : "no"}">${r.falta ? "" : svg(r.ok ? "check" : "close")}<b>${r.ok ? "Sí vale" : r.falta ? "Falta la clave" : "No vale"}</b><span>${r.ok ? `Ticket N.º ${sorN4(r.n)}` : esc(r.why)}</span></div>
    ${l.length ? `<div class="sorli">${l.map(([a, b]) => `<div><span>${a}</span><b>${esc(b)}</b></div>`).join("")}</div>` : ""}
    ${r.ok ? `${fld("¿A quién le entregas el premio?", `<input class="inp" id="sorva" maxlength="60" placeholder="Nombre de su DNI" autocomplete="off">`)}<button class="btn sec" data-a="sorgan" data-n="${r.n}" style="width:100%;margin-top:10px">Anotar premio entregado</button>` : ""}`;
}

/* ---------- ajustes ---------- */
function sorEstado() {
  const c = sorC(), f = sorFin(c), last = sorLast();
  if (!(+c.min > 0)) return `<p class="warnbox">Escribe desde cuánto de compra se gana un ticket.</p>`;
  if (!f) return `<p class="warnbox">Pon la fecha del sorteo: mientras falte no se dan tickets.</p>`;
  const mal = last ? DB.sales.filter((s) => s.sor && s.sor.k === c.id).map(sorNoValen).filter(Boolean) : [];
  const imp = +c.imp || 0, quedan = imp - last;
  return `${Date.now() >= f ? `<p class="warnbox">Ya pasó la hora del sorteo: la caja dejó de dar tickets.</p>` : ""}
    <p class="muted" style="margin-top:10px">${last ? `<b>${last === 1 ? "Va 1 ticket" : `Van ${last} tickets`}</b> (${sorRango(1, last)}).` : "Todavía no se da ningún ticket."}</p>
    ${c.pap ? `<div class="sorsg"><span>El siguiente del bloque debe ser</span><b class="num">N.º ${sorN4(last + 1)}</b><button class="link" data-a="sorsig">No coincide</button></div>
    ${!imp ? `<p class="warnbox">Falta imprimir las hojas con los tickets.</p>` : quedan < 30 ? `<p class="warnbox">${quedan > 0 ? `Quedan ${quedan} tickets impresos.` : "Ya no quedan tickets impresos."} Imprime más hojas.</p>` : ""}` : ""}
    ${mal.length ? `<p class="warnbox"><b>Ya no valen</b> por ventas anuladas o devueltas: ${mal.join(" · ")}. Sácalos del ánfora.</p>` : ""}`;
}
function sorCard() {
  const c = sorC(), P = +DB.cfg.paper === 58 ? "p58" : "p80";
  return `<div class="card" id="sorcard"><h2>Sorteo</h2>${tog("cfg.sorteo.on", c.on, "Dar tickets de sorteo por la compra", "Cada ticket sale numerado: una parte se la lleva el cliente y la otra va al ánfora con su nombre y celular")}
    ${c.on ? `<div class="two">${fld("Nombre del sorteo", inp("cfg.sorteo.t", c.t, { max: 32 }))}${fld("Premio", inp("cfg.sorteo.pr", c.pr, { ph: "Ej: 3 canastas navideñas", max: 60 }))}</div>
    <div class="two">${fld("Desde cuánto de compra (S/)", inp("cfg.sorteo.min", c.min, { num: true, max: 7 }))}${fld("Cuántos tickets gana", `<select class="inp" data-set="cfg.sorteo.uno"><option value="" ${c.uno ? "" : "selected"}>Uno por cada vez que llega a ese monto</option><option value="1" ${c.uno ? "selected" : ""}>Solo uno por compra</option></select>`)}</div>
    <div class="two">${fld("Fecha del sorteo", `<input class="inp" type="date" data-set="cfg.sorteo.hasta" value="${esc(c.hasta)}">`)}${fld("Hora", `<input class="inp" type="time" data-set="cfg.sorteo.hora" value="${esc(c.hora)}">`, "Después de esa hora ya no se dan tickets")}</div>
    ${c.uno ? "" : fld("Máximo de tickets por compra", inp("cfg.sorteo.tope", c.tope, { num: true, max: 3 }), "0 = sin máximo. Evita que una compra grande imprima muchos metros de papel")}
    ${tog("cfg.sorteo.pap", c.pap, "Tickets de papel (sin ticketera)", "Imprimes hojas A4 con los tickets ya numerados. Al cobrar, la caja dice cuáles dar")}
    ${c.pap ? "" : tog("cfg.sorteo.auto", c.auto, "Imprimirlos solos al cobrar", "Apagado: después de cobrar sale el botón para imprimirlos")}
    <div id="sorprev">${sorPrev(P)}</div>` : ""}</div>`;
}
const sorPrev = (P = +DB.cfg.paper === 58 ? "p58" : "p80") => `${sorEstado()}${sorC().pap ? `<div class="sopa">${sorFondo()}${sorPapel(1, true)}</div>` : `<div class="sopv ${P}">${sorUno("0001", "Nota NV01-000123", true)}</div>`}
  <div class="sobt">${sorC().pap ? `<button class="btn" data-a="sorhojas">${svg("print", "bi")}Imprimir hojas</button>` : `<button class="btn sec" data-a="sortest">${svg("print", "bi")}Imprimir uno de prueba</button>`}<button class="btn sec" data-a="sorrev">${svg("check", "bi")}Revisar un ticket</button>${sorLast() ? `<button class="btn sec" data-a="sornew">Empezar otro sorteo</button>` : ""}</div>`;
// Lo que se escribe en Ajustes, ya limpio. Devuelve el valor que se guarda.
function sorSet(key, v) {
  if (key === "cfg.sorteo.uno" || key === "cfg.sorteo.pap") return !!v;
  if (key === "cfg.sorteo.tope") return Math.min(99, Math.max(0, parseInt(v, 10) || 0));
  if (key === "cfg.sorteo.min") return r2(num(v));
  if (key === "cfg.sorteo.hora") return /^\d\d:\d\d/.test(v) ? v.slice(0, 5) : "18:00";
  return v;
}
function sorPaint(key) { if (ui.tab !== "aj") return; if (key === "cfg.sorteo.uno" || key === "cfg.sorteo.pap") return render(); const p = $("#sorprev"); if (p) p.innerHTML = sorPrev(); }

Object.assign(A, {
  sorprint: (el) => { const s = saleById(el.dataset.id); if (s && sorMio(s) && sorValen(s)) printHtml(sorHtml(s)); },
  sortest: () => printHtml(sorUno("PRUEBA", "Este ticket no vale", true)),
  sorhojas: () => sorHojasUI(),
  sorhojasok: () => { const { de, n } = sorHojasIn(), c = sorC(); c.imp = Math.max(+c.imp || 0, de + n - 1); log("Sorteo", `Hojas de tickets: ${sorRango(de, n)}`); save(); closeModal(); sorPaint(); printHtml(sorHojas(de, n), "hojas"); },
  sorrev: () => sorRevUI(),
  sorrevok: () => { const r = sorRevisa($("#sorvn").value, $("#sorvk").value); $("#sorvr").innerHTML = sorRevHtml(r); if (r.falta) $("#sorvk").focus(); },
  sorgan: (el) => {
    const n = +el.dataset.n, a = $("#sorva").value.trim(), r = sorRevisa(n, $("#sorvk").value); if (!r.ok) return void ($("#sorvr").innerHTML = sorRevHtml(r));
    if (!a) { toast("Escribe el nombre de quien recibe el premio"); return $("#sorva").focus(); }
    DB.cfg.sorG = { k: sorC().id, l: [...sorGanados(), { n, t: Date.now(), a }] }; log("Premio entregado", `Ticket N.º ${sorN4(n)} · ${docShort(r.s)} · ${a}`); save();
    closeModal(); toast(`Premio del N.º ${sorN4(n)} entregado a ${a}`); sorPaint();
  },
  // El bloque se adelantó (se malogró un ticket): se salta hasta el que toca. Nunca hacia atrás: repetiría números ya dados.
  sorsig: () => openModal(`<h2>¿Qué número sigue en el bloque?</h2><p class="muted" style="margin-bottom:12px">Si se malogró un ticket, escribe el que toca ahora. Los que te saltas quedan sin valor.</p>${fld("Siguiente ticket", `<input class="inp num" id="sorsn" inputmode="numeric" maxlength="5" value="${sorLast() + 1}" autofocus>`)}<div class="btns h"><button class="btn sec" data-a="close">Cancelar</button><button class="btn" data-a="sorsigok" data-enter>Guardar</button></div>`),
  sorsigok: () => {
    const v = parseInt($("#sorsn").value, 10), u = sorLast(); if (!(v > 0)) return toast("Escribe el número");
    if (v <= u) return toast(`El N.º ${sorN4(v)} ya se dio. Si tu bloque va atrás, a alguien le faltó su ticket: revisa las últimas ventas.`, true);
    if (v > u + 1) { DB.cfg.sorN = { k: sorC().id, n: v - 1 }; log("Sorteo", `Se saltaron los tickets ${sorRango(u + 1, v - 1 - u)}`); save(); }
    closeModal(); sorPaint();
  },
  sornew: () => confirmBox(`¿Empezar otro sorteo? Los números vuelven a 0001 y los ${sorLast()} tickets de este ya no se cuentan.`, "Empezar otro", () => { Object.assign(sorC(), { id: uid(), hasta: "", clv: "", imp: 0 }); log("Sorteo nuevo", "Los tickets vuelven a empezar en 0001"); save(); render(); })
});
