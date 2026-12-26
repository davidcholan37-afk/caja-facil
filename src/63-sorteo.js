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
const SOR_MAX = 9999; // los códigos llevan 4 cifras
// Lo llama `finalizeSale` antes de guardar la venta.
function sorDa(s) {
  if (!sorOn(s.t)) return;
  const c = sorC(), k = sorCuantos(s.total); if (!k) return;
  // por la ticketera nunca sale un número que ya está impreso en las hojas (si cambian de modo a la mitad, habría dos iguales)
  const a = Math.max(sorLast(), c.pap ? 0 : +c.imp || 0) + 1, n = Math.min(k, SOR_MAX - a + 1); if (n < 1) return;
  const t = (sorLast() && DB.cfg.sorN.t ? DB.cfg.sorN.t : []).slice(), u = t[t.length - 1]; // tramos que salieron por la ticketera: no se imprimen en las hojas
  if (!c.pap) { if (u && u[1] === a - 1) t[t.length - 1] = [u[0], a + n - 1]; else t.push([a, a + n - 1]); }
  DB.cfg.sorN = t.length ? { k: c.id, n: a + n - 1, t } : { k: c.id, n: a + n - 1 };
  s.sor = { k: c.id, a, n, m: +c.min, u: c.uno ? 1 : 0 };
  if (c.pap) s.sor.p = 1; // del bloque de papel: aunque después apaguen ese modo, la ticketera no saca otro igual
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
const SOR_ABC = "CDFHJKMNPRTVWY34679"; // sin letras que se confunden (0 O, 1 I L, 5 S, 2 Z, 8 B), sin vocales (no salen palabras) y sin X (en Vender «51X…» sería cantidad)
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
  const k = sorLimpia(clave); n = parseInt(n, 10);
  if (n === 0 && (k === SOR_PRU || k === SOR_PRT)) return { why: "Es de la hoja de prueba: el lector lee bien este papel" };
  if (!(n > 0)) return { why: "Escribe el número del ticket" };
  const s = DB.sales.find((x) => x.sor && x.sor.k === sorC().id && n >= x.sor.a && n < x.sor.a + x.sor.n);
  if (!s) return { n, why: `El N.º ${sorN4(n)} no se entregó en ninguna venta` };
  if (k.length === 3) { // el talón del ánfora
    if (k !== sorControl(n)) return { n, why: `Ese talón es inventado: el control no es el del N.º ${sorN4(n)}` };
    if (n >= s.sor.a + sorValen(s)) return { n, s, why: s.void ? "Esa venta se anuló" : "Esa compra se devolvió" };
    return { n, s, falta: 1, talon: 1, why: "Ahora pasa la parte que guardó el cliente" };
  }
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
const sorCuandoTk = (c) => { const f = sorFin(c); if (!f) return "Fecha por poner"; const [d, m] = [new Intl.DateTimeFormat("es-PE", { weekday: "long" }), new Intl.DateTimeFormat("es-PE", { month: "long" })].map((x) => x.format(pk(c.hasta))); return `${d} ${+c.hasta.slice(8)} ${m.slice(0, 3)}, ${sorHora(c.hora)}`; };
const sorCuando = (c) => { if (!sorFin(c)) return "Fecha por poner"; const d = F_SOR.format(pk(c.hasta)).replace(",", ""); return d[0].toUpperCase() + d.slice(1) + ", " + sorHora(c.hora); };
const SOR_CESTA = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7.2 9.5 10.6 4M16.8 9.5 13.4 4" fill="none" stroke="#000" stroke-width="2" stroke-linecap="round"/><path d="M2.5 9.2h19l-2.2 10.2a1.6 1.6 0 0 1-1.6 1.3H6.3a1.6 1.6 0 0 1-1.6-1.3z" fill="#000"/></svg>';

// Lo que llega de otro equipo («Manejar otra caja»): el secreto de los tickets ya impresos no cambia y la cuenta de impresos no baja
// (podrían volver a salir los mismos números), salvo que allá digan «No salieron» de esas mismas hojas. Otro sorteo va completo.
function sorRem(c) {
  const s = sorC(), I = "cfg.sorteo.imp", K = "cfg.sorteo.clv", N = "cfg.sorteo.no", id = "cfg.sorteo.id"; if (id in c && c[id] !== s.id) return c;
  const o = { ...c }, no = o[N], imp = +s.imp || 0; delete o[N];
  if (K in o && s.clv) delete o[K];
  if (I in o) o[I] = no && +no.de === imp ? +o[I] || 0 : Math.max(imp, +o[I] || 0);
  return o;
}

// Un ticket: arriba lo que se lleva el cliente, abajo el talón que va al ánfora. Solo negro sobre blanco (papel térmico).
function sorUno(num, doc, ej, c = sorC()) {
  return `<div class="so"><div class="so-h">${SOR_CESTA}<span>${esc(DB.biz.name)}</span></div>
    <div class="so-t">${esc(c.t || "Sorteo")}</div>
    <div class="so-n"><small>N.º</small>${num}</div>
    ${c.pr ? `<div class="so-p">${esc(c.pr)}</div>` : ""}
    <div class="so-f">${esc(sorCuando(c))}</div>
    ${num > 0 || ej ? `<div class="so-c"><small>Clave</small>${ej ? "•••-•••" : sorClave(+num)}</div>` : ""}
    <div class="so-x"><span>corta aquí</span></div>
    <div class="so-a"><b>Para el ánfora</b><b>N.º ${num}</b></div>
    <div class="so-l">Nombre</div><div class="so-l">DNI</div><div class="so-l">Celular</div>
    <div class="so-s">${doc ? esc(doc) + ". " : ""}Tus datos solo se usan para este sorteo.</div></div>`;
}
function sorHtml(s) {
  const n = sorValen(s), o = [];
  for (let i = 0; i < n; i++) o.push(sorUno(sorN4(s.sor.a + i), docShort(s)));
  return o.join("");
}
// Después de cobrar: comprobante (si está en automático) y tickets del sorteo salen en una sola impresión.
function salePrint(s) {
  const h = (DB.cfg.autoPrint ? receiptHtml(s) : "") + (s.sor && sorC().auto && !s.sor.p ? sorHtml(s) : "");
  if (h) printHtml(h);
}
// Con tickets de papel no se imprime nada: la caja dice cuáles cortar del bloque, que va en el mismo orden.
const sorBtn = (s, cls) => {
  const n = sorMio(s) ? sorValen(s) : 0; if (!n) return "";
  if (!s.sor.p) return `<button class="${cls}" data-a="sorprint" data-id="${s.id}">${svg("print", "bi")}<span>Ganó ${sorTxt(n)}<small>${sorRango(s.sor.a, n)}</small></span><b>Imprimir</b></button>`;
  const f = Math.max(s.sor.a, (+sorC().imp || 0) + 1), z = s.sor.a + n - 1; // desde cuál todavía no está impreso
  return `<div class="${cls.replace("btn sec ", "")} pap">${svg("sorteo", "bi")}<span>Dale ${n === 1 ? "1 ticket" : n + " tickets"} del bloque<b>${sorRango(s.sor.a, n)}</b>${f <= z ? `<small>Falta imprimir: ${sorRango(f, z - f + 1)}</small>` : ""}</span></div>`;
};

// Con cola (David, 24 dic 2026: «¿qué vamos a hacer si hay mucha gente y se le tiene que dar su ticket?»): apenas pasaba el primer
// producto del siguiente cliente se iba de la pantalla el ticket que le tocaba al anterior. Ahora se queda en la barra de abajo
// (`#stsor`, lo pinta `stPaint`) hasta la otra venta, o 10 minutos.
const sorAntes = () => {
  const s = ui.tab === "venta" && !ui.done && sorC().pap ? DB.sales[DB.sales.length - 1] : 0;
  const n = s && sorMio(s) && s.sor.p && Date.now() - s.t < 6e5 ? sorValen(s) : 0;
  return n ? [`Cliente anterior: ticket${n === 1 ? "" : "s"} `, sorRango(s.sor.a, n).slice(4)] : ["", ""];
};

/* ---------- tickets para papel fotográfico: hojas A4 echadas, de 18 ---------- */
// 24 dic 2026 (David: «hazlo más profesional porque lo voy a imprimir en papel fotográfico y pon más seguridad») y 25 dic («haz que
// alcancen muchos tickets en una hoja pero que se vean bien»): eran 8 de 143 × 50 mm y ahora son 18 de 95.4 × 33.3 mm. Cada ticket es
// un solo SVG en décimas de milímetro (954 × 333; el corte va en x = 520): se ve igual en Ajustes y en el papel, y las rayas salen con
// toda la fineza de la impresora. La foto del premio es una sola imagen (`sorFotoU`).
// Lo que lo protege, de lo que más vale a lo que menos:
// 1) La caja: solo vale el número que salió en una venta, con su clave (parte del cliente) y su control (talón). Van en códigos de barras.
// 2) La roseta: la dibuja el secreto del sorteo, es otra en cada ticket, cruza el corte (las mitades empatan) y la caja la vuelve a mostrar.
// 3) La firma o el sello de la tienda encima de la roseta. 4) La letra chiquita, el número repetido de fondo y en palabras, y las rayas
//    finas: una foto o una fotocopia las empasta.
const SOR_HOJ = 18, SOR_FIL = 6; // por hoja: 3 columnas de 6
const C128 = "212222222122222221121223121322131222122213122312132212221213221312231212112232122132122231113222123122123221223211221132221231213212223112312131311222321122321221312212322112322211212123212321232121111323131123131321112313132113132311211313231113231311112133112331132131113123113321133121313121211331231131213113213311213131311123311321331121312113312311332111314111221411431111111224111422121124121421141122141221112214112412122114122411142112142211241211221114413111241112134111111242121142121241114212124112124211411212421112421211212141214121412121111143111341131141114113114311411113411311113141114131311141411131211412211214211232".match(/.{6}/g);
// Código de barras Code 128 (lo lee cualquier lector de tienda): 4 cifras de dos en dos y luego letras. Da [módulos de ancho, trazo].
function sorBarras(t) {
  const c = [105, +t.slice(0, 2), +t.slice(2, 4), 100, ...[...t.slice(4)].map((x) => x.charCodeAt(0) - 32)];
  c.push(c.reduce((a, v, i) => a + v * (i || 1), 0) % 103);
  let x = 0, d = ""; [...c.map((v) => C128[v]), "2331112"].forEach((p) => [...p].forEach((w, i) => { if (!(i % 2)) d += `M${x} 0h${w}v1h-${w}z`; x += +w; }));
  return [x, d];
}
// El control del talón: no es la clave del cliente, así con un talón no se cobra, pero un talón inventado se nota.
const sorControl = (n) => { const b = sorBytes(n, "talon"); return [0, 1, 2].map((i) => SOR_ABC[(b[i * 2] * 256 + b[i * 2 + 1]) % SOR_ABC.length]).join(""); };
// Lo que manda el lector: 4 cifras y la clave (6) o el control (3).
function sorLee(t) { const m = /^(\d{4})([A-Z0-9]{6}|[A-Z0-9]{3})$/.exec(sorLimpia(t)); return m ? { n: +m[1], k: m[2] } : null; }
const SOR_TINTA = [["#C1121F", "roja"], ["#0B6E3A", "verde"], ["#1D3E9E", "azul"], ["#8A4B00", "marrón"]];
// Curva suave que pasa por la mitad de cada par de puntos (sin esquinas aunque se imprima a 1200 puntos por pulgada).
function sorSuave(P, cierra) {
  const f = (v) => +v.toFixed(1), m = (a, b) => f((a[0] + b[0]) / 2) + " " + f((a[1] + b[1]) / 2), n = P.length; let d = "M" + (cierra ? m(P[n - 1], P[0]) : f(P[0][0]) + " " + f(P[0][1]));
  for (let i = 0; i < n - (cierra ? 0 : 1); i++) d += "Q" + f(P[i][0]) + " " + f(P[i][1]) + " " + m(P[i], P[(i + 1) % n]);
  return d + (cierra ? "z" : "L" + f(P[n - 1][0]) + " " + f(P[n - 1][1]));
}
function sorRoseta(n, para = "roseta", k = "r", W = .9) { // centro en 0,0; radio 100 (1 cm): el encaje, la cadena y la flor
  const b = para === "muestra" ? sha256("muestra" + n) : sorBytes(n, para), A = 8 + b[0] % 9, B = 4 + b[1] % 5, ta = b[2] % 4, tb = (ta + 1 + b[3] % 3) % 4, giro = b[4] % 3, a1 = 13 + b[5] / 28, a2 = b[6] / 32 - 4, K = 7;
  const curva = (N, f) => sorSuave(Array.from({ length: N }, (_, i) => { const t = i / N * 2 * Math.PI, r = f(t); return [r * Math.sin(t), -r * Math.cos(t)]; }), true);
  const p = "sr" + k + n, R = 98 - a1 - Math.abs(a2), q = R - a1 - Math.abs(a2) - 7, z = Math.min(1, (q - 12) / 40);
  const uso = (x, e, g = 0) => `<use href="#${p}${x}"${g ? ` transform="rotate(${g.toFixed(2)})${e !== 1 ? ` scale(${e.toFixed(3)})` : ""}"` : e !== 1 ? ` transform="scale(${e.toFixed(3)})"` : ""}${e !== 1 ? ` stroke-width="${(W / e).toFixed(2)}"` : ""}/>`;
  const pet = curva(A * 14, (t) => R + (a1 * Math.cos(A * t) + a2 * Math.cos(2 * A * t)) * 1.03), flor = curva(B * 24, (t) => 7 + 33 * Math.pow(Math.abs(Math.cos(B * t / 2)), .75)), cad = curva(B * 40, (t) => q - 4.5 + 4.9 * Math.cos(B * 4 * t));
  const o = [], c = []; for (let i = 0; i < K; i++) { const g = i * 360 / A / K; o.push(giro === 0 ? uso("a", 1, g) : giro === 1 ? uso("a", 1 - i * .05) : uso("a", 1 - i * .035, i % 2 ? -g : g)); c.push(uso("b", (1 - i * .13) * z)); }
  return { svg: `<defs><path id="${p}a" d="${pet}"/><path id="${p}b" d="${flor}"/><path id="${p}c" d="${cad}"/></defs><g fill="none" stroke-width="${W}" stroke-linejoin="round"><g stroke="${SOR_TINTA[ta][0]}">${o.join("")}</g><g stroke="${SOR_TINTA[tb][0]}">${uso("c", 1)}${uso("c", 1, 45 / B)}${c.join("")}</g></g>`, txt: `Por fuera es ${SOR_TINTA[ta][1]} y en el centro tiene una flor ${SOR_TINTA[tb][1]} de ${B} pétalos` };
}
const sorMide = (() => { let c; return (t, f) => { c = c || document.createElement("canvas").getContext("2d"); c.font = f; return c.measureText(t).width; }; })();
const sorCabe = (t, px, max, k = 1, peso = 800) => +Math.min(px, px * max / ((sorMide(t, `${peso} ${px}px Archivo, Arial`) || 1) * k)).toFixed(1); // letra que entra en ese ancho
// Un texto que en un renglón saldría muy chico va en dos, partido cerca de la mitad: [[renglón, …], tamaño]
function sorDos(t, px, max, k, peso, minimo, px2) {
  const u = sorCabe(t, px, max, k, peso), w = t.split(" "); if (u >= minimo || w.length < 2) return [[t], u];
  let mejor = 0, dif = 1e9; for (let i = 1; i < w.length; i++) { const d = Math.abs(w.slice(0, i).join(" ").length - w.slice(i).join(" ").length) + (/^\d+$/.test(w[i - 1]) ? 9 : 0); if (d < dif) { dif = d; mejor = i; } }
  const p = [w.slice(0, mejor).join(" "), w.slice(mejor).join(" ")]; return [p, Math.min(...p.map((x) => sorCabe(x, px2, max, k, peso)))];
}
// Renglón de letra chiquita que llena justo el ancho
const sorMicro = (x, y, w, px, t, mas = "") => { const u = t.toUpperCase() + " ", v = Math.max(1, Math.round(w / (u.length * px * .7))), q = Math.max(px * .85, Math.min(px * 1.2, w / (v * u.length * .7))); return `<text x="${x}" y="${y}" font-size="${q.toFixed(2)}" textLength="${w}" class="sfm" ${mas}>${esc(u.repeat(v).trim())}</text>`; };
const SOR_CIF = ["cero", "uno", "dos", "tres", "cuatro", "cinco", "seis", "siete", "ocho", "nueve"];
// El premio en grande, como los tickets de rifa de Estados Unidos («WIN A …» primero y lo más grande): «¡GANA / UNA CANASTA / Y MÁS SORPRESAS!».
// Lo que va después de «y», «e», «con» o «más» sale en el renglón chico. Da [[texto, tamaño, alto del renglón], …].
function sorPremio(pr) {
  const p = String(pr || "").replace(/[¡!.\s]+/g, " ").trim(), m = /^(.{4,}?)\s((?:y|e|con|más|\+)\s.+)$/i.exec(p), k = .8;
  const [a, b] = !p ? ["", ""] : m ? [m[1], m[2]] : (([l]) => [l[0], l[1] || ""])(sorDos(p, 41, 240, k, 850, 25, 41));
  const pa = sorCabe(a.toUpperCase(), 41, 240, k, 850), pb = Math.min(pa, sorCabe(b.toUpperCase(), 24, 240, k, 850));
  return [a && [a.toUpperCase(), pa], b && [b.toUpperCase(), pb]].filter(Boolean);
}
// Lo que es igual en todos los tickets de la hoja. Como un ticket de rifa de supermercado de Estados Unidos: a la izquierda lo que se
// lleva el cliente (foto del premio, qué se gana y cuándo) y a la derecha el talón con sus datos para el ánfora; el mismo número en los dos.
// La foto es una sola imagen opaca, con su borde: nada transparente (Windows volvería imagen toda la hoja) ni rojos que tengan que empatar.
// La canasta de siempre lleva empaques propios, sin marcas; la tienda con su propia foto (`sor` en `LOGOS`) usa la suya.
const SOR_FOTO = "img/sorteo/canasta-peru.jpg", sorFotoU = () => { const L = logoEs(); return L && L.sor ? `img/logos/${DB.cfg.logo}/sorteo.jpg` : SOR_FOTO; };
function sorBase(k, c = sorC()) { // «k» = v en pantalla, p en papel: al imprimir, lo de la pantalla está escondido y sus degradados no salen
  const raya = (de, a, paso, f) => { const P = []; for (let x = de; x <= a; x += paso) P.push([x, f(x)]); return sorSuave(P); };
  const ondas = []; for (let i = 0; i < 31; i++) ondas.push(raya(-11, 970, 18, (x) => i * 11.4 - 4 + 14 * Math.sin(x / 58 + i * .37) + 7 * Math.sin(x / 24 - i * .23)));
  const m = TB_KIND.exec(String(DB.biz.name).trim()), tipo = m ? m[1].toUpperCase() : "", nom = m ? m[2] : String(DB.biz.name).trim(), lg = logoDe("papel"), np = sorCabe(nom, 27, 101, .94, 850);
  const [tit, tp] = sorDos((c.t || "Sorteo").toUpperCase(), 25, lg ? 84 : 80, .8, 850, 24, 19), cu = sorCuandoTk(c).toUpperCase(), pre = sorPremio(c.pr);
  // La tienda con logo propio (`LOGOS` en 10-ui) lo lleva en una placa blanca; las demás, la canasta y el nombre en amarillo.
  const let_ = lg ? `<path d="M18 15h146v43H18z" fill="#fff"/><image href="${lgUrl("papel")}" x="27" y="17.5" width="${(38 * 3.306).toFixed(1)}" height="38"/>` : `<g transform="translate(25 19) scale(1.42)" fill="none" stroke="#fff" stroke-width="2.1" stroke-linecap="round"><path d="M7.2 9.5 10.6 4M16.8 9.5 13.4 4"/><path d="M2.5 9.2h19l-2.2 10.2a1.6 1.6 0 0 1-1.6 1.3H6.3a1.6 1.6 0 0 1-1.6-1.3z" fill="#fff" stroke="none"/></g>
      ${tipo ? `<text x="65" y="29" font-size="10.5" font-weight="700" fill="#fff" letter-spacing=".9">${esc(tipo)}</text>` : ""}<text x="64" y="${m ? 50 : 44}" font-size="${np}" font-weight="850" fill="#FFE500" transform="skewX(-10) translate(9 0)" style="font-stretch:94%">${esc(nom)}</text>`;
  const gana = [["¡GANA" + (pre.length ? "" : "!"), 57, 105.5, "#fff"], ...pre.map(([t, p], i) => [t + (i === pre.length - 1 ? "!" : ""), p, 0, i ? "#fff" : "#FFDD00"])];
  gana.forEach((g, i) => { if (i) g[2] = gana[i - 1][2] + 5.8 + g[1] * .7; }); const baja = Math.max(0, (162.5 - gana[gana.length - 1][2]) / 2); gana.forEach((g) => { g[2] += baja; });
  const letras = (dx, dy, color) => gana.map(([t, p, y, f]) => `<text x="${27 + dx}" y="${(y + dy).toFixed(1)}" font-size="${p}" fill="${color || f}">${t[0] === "¡" ? `<tspan dy="${(-p * .17).toFixed(1)}">¡</tspan><tspan dy="${(p * .17).toFixed(1)}">${esc(t.slice(1))}</tspan>` : esc(t)}</text>`).join("");
  return `<svg class="sfd" width="0" height="0" aria-hidden="true"><defs>
    <linearGradient id="soriris${k}" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="954" y2="0"><stop offset="0" stop-color="#C1121F"/><stop offset=".3" stop-color="#C08A12"/><stop offset=".62" stop-color="#0B6E3A"/><stop offset="1" stop-color="#C08A12"/></linearGradient>
    <path id="soraro${k}" d="M0 57a57 57 0 1 1 .1 0"/></defs>
    <symbol id="sorbase${k}" viewBox="0 0 954 333"><rect width="954" height="333" fill="#fff"/><path d="${ondas.join("")}" fill="none" stroke="url(#soriris${k})" stroke-width=".7"/>
      <path d="M14 11h492v202H14zM534 11h406v316H590V262H534z" fill="#fff"/><path d="M2 268h440v42H2z" fill="#fff"/>
      <image href="${sorFotoU()}" x="18" y="15" width="484" height="156" preserveAspectRatio="none"/>
      ${let_}
      <g font-size="${tp}" font-weight="850" fill="#fff" style="font-stretch:80%">${tit.map((x, i) => `<text x="${lg ? 174 : 180}" y="${(37 + tp * .35 + (tit.length > 1 ? (i - .5) * tp * 1.04 : 0)).toFixed(1)}">${esc(x)}</text>`).join("")}</g>
      <g font-weight="850" style="font-stretch:75%">${letras(1.8, 2, "#7E0812")}${letras(0, 0)}</g>
      <path d="M18 171h484v40H18z" fill="#FFD400"/><text x="27" y="203.5" font-size="${sorCabe(cu, 37, 424, .72, 850)}" font-weight="850" fill="#A30B1B" style="font-stretch:75%">${esc(cu)}</text><circle cx="520" cy="265" r="69" fill="#fff"/>
      <path d="M538 15h398v54H538z" fill="#CE0C20"/><path d="M538 69h398v7H538z" fill="#FFD400"/>
      <g font-size="22" font-weight="850" fill="#fff" style="font-stretch:80%"><text x="550" y="39.5">PARA EL</text><text x="550" y="61">ÁNFORA</text></g>
      <g transform="translate(520 43) scale(.72)" fill="none" stroke="#1A1F36" stroke-width="3"><circle cx="-8" cy="-16" r="6"/><circle cx="8" cy="-16" r="6"/><path d="M-5-11 7 20M5-11-7 20"/></g>
      <g transform="translate(520 265)"><text font-size="14" font-weight="750" fill="#4A4F63" class="sfm"><textPath href="#soraro${k}" textLength="352">FIRMA O SELLO DE LA TIENDA AQUÍ · </textPath></text></g>
      <g font-size="17.5" font-weight="650" fill="#1A1F36"><text x="548" y="126.5">Nombre</text><text x="548" y="179.5">DNI</text><text x="598" y="232.5">Celular</text></g>
      <text x="936" y="296" font-size="17" font-weight="800" fill="#C1121F" text-anchor="end">Copias no valen</text>
      <text x="598" y="317" font-size="17.6" font-weight="600" fill="#1A1F36" textLength="338">Tus datos solo se usan para este sorteo.</text>
    </symbol></svg>`;
}
// Un ticket. «ej» = de muestra: N.º 0000, clave de prueba y otra roseta, para que nadie copie uno de verdad desde la pantalla.
// Sus barras se leen (sirven para probar el lector con ese papel) y la caja contesta que no vale.
const SOR_PRU = "PRUEBA", SOR_PRT = "NNN";
function sorFoto(n, k, ej, sello) {
  const num = ej ? "0000" : sorN4(n), cl = ej ? "PRU-EBA" : sorClave(n), ct = ej ? SOR_PRT : sorControl(n), B = sorBarras(num + sorLimpia(cl)), T = sorBarras(num + ct), base = `${DB.biz.name} ticket original ${num}`, corto = `${DB.biz.name} ${num}`;
  const fondo = []; for (let k = 0; k < 4; k++) fondo.push(`<text x="${44 + (k % 2) * 6}" y="${(231 + k * 10.4).toFixed(1)}" textLength="166">${(num + " ").repeat(6).trim()}</text>`);
  return `<use href="#sorbase${k}" width="954" height="333"/>
    <g font-size="9.4" font-weight="700" fill="#C08A12" class="sfm">${fondo.join("")}</g>
    <g font-weight="850" fill="#C1121F" stroke="#fff" stroke-width="6" stroke-linejoin="round" paint-order="stroke"><text x="18" y="263" font-size="20">N.º</text><text x="52" y="263" font-size="58" textLength="154" lengthAdjust="spacingAndGlyphs" class="sfn">${num}</text></g>
    <path d="${B[1]}" transform="translate(28 272) scale(2.8 34)" fill="#000"/>
    <g stroke="#fff" stroke-width="5" stroke-linejoin="round" paint-order="stroke" fill="#1A1F36"><text x="236" y="260" font-size="17" font-weight="700">Clave</text><text x="284" y="263" font-size="38" class="sfo">${cl}</text>
    <text x="18" y="323" font-size="12.4" font-weight="750" fill="#C1121F" letter-spacing=".5">${[...num].map((d) => SOR_CIF[d].toUpperCase()).join(" ")}</text><text x="438" y="323" font-size="15" font-weight="750" text-anchor="end">Guarda esta parte</text></g>
    ${sorMicro(538, 75, 398, 7.4, base, 'fill="#9E0014"')}${sorMicro(18, 217, 446, 5.4, corto, 'fill="#9E0014"')}
    <g transform="translate(520 265) scale(.48)">${sorRoseta(n, ej ? "muestra" : "roseta", k, 1.45).svg}</g>
    <path d="M520 0V26M520 62V196" stroke="#1A1F36" stroke-width="2.2" stroke-dasharray="8 6" fill="none"/><path d="M520 199V331" stroke="#1A1F36" stroke-width="1" stroke-dasharray="3 5" fill="none"/>
    <g font-weight="850" fill="#fff"><text x="728" y="37" font-size="19">N.º</text><text x="764" y="64.5" font-size="64" textLength="162" lengthAdjust="spacingAndGlyphs" class="sfn">${num}</text></g>
    ${sorMicro(548, 135.5, 388, 5.6, corto)}${sorMicro(548, 188.5, 388, 5.6, corto)}${sorMicro(598, 241.5, 338, 5.6, corto)}
    <path d="${T[1]}" transform="translate(634 247) scale(2.7 32)" fill="#000"/><text x="598" y="297" font-size="19" class="sfo">${num} ${ct}</text>
    ${sello ? `<text x="292" y="150" font-size="68" font-weight="850" text-anchor="middle" textLength="300" lengthAdjust="spacingAndGlyphs" fill="#fff" stroke="#C1121F" stroke-width="5" paint-order="stroke" transform="rotate(-7 292 128)">MUESTRA</text>` : ""}`;
}
// Los números van seguidos en cada hoja (bajan por la izquierda y siguen en la columna de al lado): el papel fotográfico se corta de a pocas hojas.
function sorHojas(de, hojas, muestra) {
  const o = [sorBase("p")];
  for (let h = 0; h < hojas; h++) {
    let t = ""; for (let j = 0; j < SOR_HOJ && de + h * SOR_HOJ + j <= SOR_MAX; j++) if (muestra || !sorTira(de + h * SOR_HOJ + j)) t += `<g transform="translate(${54 + Math.floor(j / SOR_FIL) * 954} ${51 + (j % SOR_FIL) * 333})">${sorFoto(de + h * SOR_HOJ + j, "p", muestra, muestra)}</g>`;
    o.push(`<svg class="sfp" viewBox="0 0 2970 2098">${t}<path d="${[0, 1, 2, 3, 4, 5, 6].map((i) => `M0 ${51 + i * 333}H2970`).join("")}${[0, 1, 2, 3].map((i) => `M${54 + i * 954} 0V2098`).join("")}" stroke="#8A8A8A" stroke-width="1.2" fill="none"/></svg>`);
  }
  return o.join("");
}
const sorLetras = () => Promise.all(['900 20px Archivo', '700 20px "Caja Mono"'].map((f) => document.fonts.load(f).catch(() => [])));
// La hoja va echada y sin márgenes; y no se imprime hasta que el dibujo de la canasta llegó.
// Lo mismo con el logo de la tienda, si tiene: se espera a que baje; si no llega (8 s), el ticket sale con el nombre de siempre.
const lgEspera = (parte) => new Promise((ok) => {
  const t0 = Date.now();
  (function ver() {
    const L = logoDe(parte); if (L) { const i = new Image(); i.src = lgUrl(LG_F[parte][0]); return void i.decode().then(ok, () => { lgSt[parte + "-" + DB.cfg.logo] = "no"; ok(); }); }
    if (lgSt[parte + "-" + DB.cfg.logo] !== "baja" || Date.now() - t0 > 8000) return ok();
    setTimeout(ver, 60);
  })();
});
function sorImprime(de, hojas, muestra) {
  const im = new Image(); im.src = sorFotoU(); // el dibujo y las letras tienen que estar antes: al imprimir ya no se espera nada
  return Promise.all([im.decode(), sorLetras(), lgEspera("papel")]).then(() => { printHtml("<style>@page{size:297mm 210mm;margin:0}</style>" + sorHojas(de, hojas, muestra), "fotos"); return true; }, () => toast("No llegó el dibujo del ticket. Conéctate a internet y vuelve a imprimir", true));
}
// Un número que ya se entregó en una venta no se vuelve a imprimir: así nadie de adentro saca otra vez el ticket que ganó. Solo se
// puede con los que se dieron cuando el bloque ya se había acabado (más allá de `imp`), menos los que salieron por la ticketera.
const sorTira = (n) => !!sorLast() && (DB.cfg.sorN.t || []).some(([a, b]) => n >= a && n <= b);
function sorDesde() { let d = Math.min(sorLast(), +sorC().imp || 0) + 1; while (sorTira(d)) d++; return d; }
// Y siempre seguidos de lo ya impreso (sin huecos): `imp` dice hasta cuál hay.
const sorHojasIn = () => {
  const de = Math.max(sorDesde(), Math.min((+sorC().imp || 0) + 1, SOR_MAX, parseInt($("#sohd").value, 10) || 1)), h = Math.max(1, Math.min(50, Math.ceil((SOR_MAX - de + 1) / SOR_HOJ), parseInt($("#sohn").value, 10) || 1));
  return { de, h, n: Math.min(h * SOR_HOJ, SOR_MAX - de + 1) };
};
function sorHojasTx() {
  const { de, h, n } = sorHojasIn(), e = $("#sohtx"), v = parseInt($("#sohd").value, 10) || 1; if (!e) return;
  e.innerHTML = `<b>${h === 1 ? "1 hoja" : h + " hojas"}</b> = ${n} tickets, del ${sorN4(de)} al ${sorN4(de + n - 1)}${v === de ? "" : `<br><small class="muted">${v < de ? `Hasta el ${sorN4(de - 1)} ya se entregaron: no se vuelven a imprimir` : `Se imprimen seguidos: ahora toca desde el ${sorN4(de)}`}</small>`}`;
}
function sorHojasUI() {
  const sig = Math.max((+sorC().imp || 0) + 1, sorDesde());
  openModal(`<h2>Imprimir los tickets</h2><div class="two">${fld("Desde el N.º", `<input class="inp num" id="sohd" inputmode="numeric" maxlength="4" value="${sig}" data-in="sorhj">`)}${fld("Cuántas hojas", `<input class="inp num" id="sohn" inputmode="numeric" maxlength="2" value="10" data-in="sorhj" autofocus>`)}</div>
    <p id="sohtx" style="margin:12px 0"></p>
    <ol class="sorpa"><li>Primero saca una <b>hoja de prueba</b> en tu papel fotográfico.</li><li>En la ventana de imprimir elige <b>A4 horizontal</b>, márgenes <b>ninguno</b> y escala <b>100</b>.</li><li>En las propiedades de la impresora elige <b>papel fotográfico</b> y calidad <b>alta</b>: así sale la letra chiquita.</li><li>Mejor en papel <b>mate</b>: se escribe con lapicero. En el brillante se corre, y hay que usar plumón permanente fino.</li></ol>
    <div class="btns h"><button class="btn sec" data-a="sorprueba">Hoja de prueba</button><button class="btn" data-a="sorhojasok" data-enter>Imprimir</button></div>`);
  sorHojasTx();
}

/* ---------- revisar un ticket (el día del sorteo) ---------- */
function sorRevUI() {
  const c = sorC(), van = DB.sales.reduce((a, x) => a + (x.sor && x.sor.k === c.id ? sorValen(x) : 0), 0);
  openModal(`<h2>Revisar un ticket</h2><div class="two">${fld("Número", `<input class="inp num" id="sorvn" inputmode="numeric" maxlength="12" autocomplete="off" autocapitalize="characters" spellcheck="false" autofocus>`)}${fld("Clave", `<input class="inp num" id="sorvk" maxlength="8" autocomplete="off" autocapitalize="characters" spellcheck="false" style="text-transform:uppercase">`)}</div>
    <div id="sorvr" role="status"><p class="muted" style="margin:14px 0">Pasa el ticket por el lector, o escribe el número y la clave que están en la parte del cliente.</p>${van ? `<p class="muted" style="margin:0 0 14px">Antes de sacar al ganador cuenta los talones del ánfora: ${van === 1 ? "solo puede haber <b>1</b>" : `no puede haber más de <b>${van}</b>`}.</p>` : ""}</div>
    <div class="btns h"><button class="btn sec" data-a="close">Cerrar</button><button class="btn" data-a="sorrevok" data-enter>Revisar</button></div>`, "sorv");
}
function sorRevHtml(r) {
  const s = r.s, l = s ? [["Venta", docShort(s)], ["Fecha", fmtDT(s.t)], ["Compra", money(s.total)], ["Cajero", s.uname || ""], ["Cliente", s.cname || ""]].filter((x) => x[1]) : [];
  return `<div class="sorres ${r.ok ? "ok" : r.falta ? "falta" : "no"}">${r.falta ? "" : svg(r.ok ? "check" : "close")}<b>${r.ok ? "Sí vale" : r.talon ? `Talón N.º ${sorN4(r.n)} verdadero` : r.falta ? "Falta la clave" : "No vale"}</b><span>${r.ok ? `Ticket N.º ${sorN4(r.n)}` : esc(r.why)}</span></div>
    ${(r.ok || r.talon) && s.sor.p ? (() => { const x = sorRoseta(r.n, "roseta", "r", 1.5); return `<div class="sorro"><svg viewBox="-104 -104 208 208" aria-hidden="true">${x.svg}</svg><p><b>Su roseta tiene que ser igual a esta</b><br>${x.txt}. Junta las dos partes: el dibujo y la firma tienen que empatar.</p></div>`; })() : ""}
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
  return `<div class="card" id="sorcard"><h2>Sorteo</h2>${tog("cfg.sorteo.on", c.on, "Dar tickets de sorteo por la compra", "Cada ticket sale numerado: una parte se la lleva el cliente y la otra va al ánfora con su nombre, DNI y celular")}
    ${c.on ? `<div class="two">${fld("Nombre del sorteo", inp("cfg.sorteo.t", c.t, { max: 32 }))}${fld("Premio", inp("cfg.sorteo.pr", c.pr, { ph: "Ej: 3 canastas navideñas", max: 60 }))}</div>
    <div class="two">${fld("Desde cuánto de compra (S/)", inp("cfg.sorteo.min", c.min, { num: true, max: 7 }))}${fld("Cuántos tickets gana", `<select class="inp" data-set="cfg.sorteo.uno"><option value="" ${c.uno ? "" : "selected"}>Uno por cada vez que llega a ese monto</option><option value="1" ${c.uno ? "selected" : ""}>Solo uno por compra</option></select>`)}</div>
    <div class="two">${fld("Fecha del sorteo", `<input class="inp" type="date" data-set="cfg.sorteo.hasta" value="${esc(c.hasta)}">`)}${fld("Hora", `<input class="inp" type="time" data-set="cfg.sorteo.hora" value="${esc(c.hora)}">`, "Después de esa hora ya no se dan tickets")}</div>
    ${c.uno ? "" : fld("Máximo de tickets por compra", inp("cfg.sorteo.tope", c.tope, { num: true, max: 3 }), c.pap ? "0 = sin máximo. Así una compra grande no se lleva todo el bloque" : "0 = sin máximo. Evita que una compra grande imprima muchos metros de papel")}
    ${tog("cfg.sorteo.pap", c.pap, "Tickets de papel (sin ticketera)", "Imprimes hojas A4 con los tickets ya numerados, mejor en papel fotográfico. Al cobrar, la caja dice cuáles dar")}
    ${c.pap ? "" : tog("cfg.sorteo.auto", c.auto, "Imprimirlos solos al cobrar", "Apagado: después de cobrar sale el botón para imprimirlos")}
    <div id="sorprev">${sorPrev(P)}</div>` : ""}</div>`;
}
let sorListo = false; // los tamaños se miden con la letra Archivo: si todavía no llegó, el ejemplo se dibuja otra vez cuando llega
const sorPrev = (P) => { if (sorC().pap && !sorListo) { sorListo = true; sorLetras().then(() => sorPaint()); } return sorPrevHtml(P); };
const sorPrevHtml = (P = +DB.cfg.paper === 58 ? "p58" : "p80") => `${sorEstado()}${sorC().pap ? `<div class="sopa">${sorBase("v")}<svg viewBox="0 0 954 333" role="img" aria-label="Así sale el ticket">${sorFoto(1, "v", true)}</svg></div>` : `<div class="sopv ${P}">${sorUno("0001", "Nota NV01-000123", true)}</div>`}
  <div class="sobt">${sorC().pap ? `<button class="btn" data-a="sorhojas">${svg("print", "bi")}Imprimir los tickets</button>` : `<button class="btn sec" data-a="sortest">${svg("print", "bi")}Imprimir uno de prueba</button>`}<button class="btn sec" data-a="sorrev">${svg("check", "bi")}Revisar un ticket</button>${sorLast() ? `<button class="btn sec" data-a="sornew">Empezar otro sorteo</button>` : ""}</div>`;
// Lo que se escribe en Ajustes, ya limpio. Devuelve el valor que se guarda.
function sorSet(key, v) {
  if (key === "cfg.sorteo.uno" || key === "cfg.sorteo.pap") return !!v;
  if (key === "cfg.sorteo.tope") return Math.min(99, Math.max(0, parseInt(v, 10) || 0));
  if (key === "cfg.sorteo.min") return r2(num(v));
  if (key === "cfg.sorteo.hora") return /^\d\d:\d\d/.test(v) ? v.slice(0, 5) : "18:00";
  return v;
}
function sorPaint(key) { if (ui.tab !== "aj") return; if (key === "cfg.sorteo.uno" || key === "cfg.sorteo.pap") return render(); const p = $("#sorprev"); if (p) p.innerHTML = sorPrev(); }

// Los números no salieron: vuelven a estar libres. A distancia se dice de qué hojas se habla, para no borrar otras que la tienda imprimió después.
function sorSuelta(antes, de = sorC().imp) { const c = sorC(); if (REM) c.no = { de, t: Date.now() }; c.imp = antes; save(); sorPaint(); }
// Primero se reservan los números y después se imprimen: así la tienda y la laptop del dueño nunca sacan los mismos.
async function sorSaca({ de, h, n }, antes) {
  sorSec(); // el secreto viaja junto con la reserva: si naciera después, la tienda podría sacar el suyo y estas claves no valdrían (Codex)
  const c = sorC(), yo = c.imp = Math.max(antes, de + n - 1); save();
  if (REM) {
    const r = await remReserva(antes);
    if (r) { sorSuelta(Math.max(antes, remState.simp || 0), yo); return toast(r === "red" ? "No se pudieron reservar los números en la nube: no se imprimió nada" : "En la tienda imprimieron en ese mismo momento: no se imprimió nada. Vuelve a tocar «Imprimir los tickets»", true); }
  }
  if (!(await sorImprime(de, h))) return sorSuelta(antes, yo);
  log("Sorteo", `Hojas de tickets: ${sorRango(de, n)}`); save(); if (!REM) cloudSchedule(300); sorPaint(); // que la laptop lo vea pronto
  // la caja no sabe si cancelaron la impresión: si nadie contesta, los da por impresos (así no salen dos veces los mismos números)
  ui.sorNo = { de, n, antes };
  openModal(`<h2>¿Salieron bien los tickets?</h2><p style="margin:0 0 6px"><b>${sorRango(de, n)}</b></p><p class="muted">Si cancelaste o la impresora falló, toca «No salieron» para volver a imprimirlos.</p>
    <div class="btns h"><button class="btn sec" data-a="sornosal">No salieron</button><button class="btn" data-a="close" data-enter autofocus>Sí, salieron</button></div>`);
}

Object.assign(A, {
  sorprint: (el) => {
    const s = saleById(el.dataset.id); if (!s || !sorMio(s) || !sorValen(s) || s.sor.p) return;
    if (Date.now() >= sorFin()) return toast("Ya pasó la hora del sorteo: no se imprimen más tickets", true);
    if (sorC().auto) { log("Sorteo", `Volvió a imprimir ${sorRango(s.sor.a, sorValen(s))} (${docShort(s)})`); save(); }
    printHtml(sorHtml(s));
  },
  sortest: () => printHtml(sorUno("PRUEBA", "Este ticket no vale", true)),
  sorhojas: async () => {
    if (REM && !(await remSorteo())) return; // a distancia: primero la clave y la numeración de la tienda
    const c = sorC(); if (!c.pr || !sorFin(c)) return toast("Primero pon el premio y la fecha: van impresos en el ticket", true);
    if (Date.now() >= sorFin(c)) return toast("Ya pasó la hora del sorteo: no se imprimen más tickets", true);
    if (sorDesde() > SOR_MAX) return toast("Ya se usaron los 9999 números. Empieza otro sorteo", true);
    sorHojasUI();
  },
  sorhojasok: async () => {
    const v = sorHojasIn(), { id } = sorC(), antes = +sorC().imp || 0, cambio = () => sorC().id !== id || (+sorC().imp || 0) !== antes;
    if (REM) {
      if (!(await remSorteo()) || !$("#sohd")) return;
      if (cambio() || sorHojasIn().de !== v.de) { sorHojasUI(); return toast("La tienda avanzó mientras tanto: mira desde qué número sigue", true); }
      closeModal(); return sorSaca(v, antes);
    }
    closeModal(); if (!cloudOn()) return sorSaca(v, antes);
    if (!navigator.onLine) return confirmBox("Sin internet no puedo ver si el dueño ya imprimió estos números desde otro equipo. Si lo hizo, saldrían repetidos. ¿Imprimir igual?", "Imprimir igual", () => sorSaca(v, antes));
    await remTrae(); if (cambio()) { A.sorhojas(); return toast("Desde otro equipo imprimieron mientras tanto: mira desde qué número sigue", true); }
    sorSaca(v, antes);
  },
  sornosal: () => { const x = ui.sorNo; ui.sorNo = null; closeModal(); if (!x) return; sorSuelta(x.antes); log("Sorteo", `No salieron las hojas: ${sorRango(x.de, x.n)}`); save(); },
  sorprueba: () => sorImprime(1, 1, true),
  sorrev: () => sorRevUI(),
  sorrevok: () => {
    const N = $("#sorvn"), K = $("#sorvk"), l = sorLee(N.value) || sorLee(K.value); if (l) { N.value = sorN4(l.n); K.value = l.k.length === 6 ? l.k.slice(0, 3) + "-" + l.k.slice(3) : l.k; }
    const r = sorRevisa(N.value, K.value); $("#sorvr").innerHTML = sorRevHtml(r);
    if (l) { N.focus(); N.select(); } else if (r.falta) { K.focus(); K.select(); } // con el lector: listo para pasar el siguiente
  },
  sorgan: (el) => {
    const n = +el.dataset.n, a = $("#sorva").value.trim(), r = sorRevisa(n, $("#sorvk").value); if (!r.ok) return void ($("#sorvr").innerHTML = sorRevHtml(r));
    if (!a) { toast("Escribe el nombre de quien recibe el premio"); return $("#sorva").focus(); }
    DB.cfg.sorG = { k: sorC().id, l: [...sorGanados(), { n, t: Date.now(), a }] }; log("Premio entregado", `Ticket N.º ${sorN4(n)} · ${docShort(r.s)} · ${a}`); save();
    closeModal(); toast(`Premio del N.º ${sorN4(n)} entregado a ${a}`); sorPaint();
  },
  // El bloque se adelantó (se malogró un ticket): se salta hasta el que toca. Nunca hacia atrás: repetiría números ya dados.
  sorsig: () => openModal(`<h2>¿Qué número sigue en el bloque?</h2><p class="muted" style="margin-bottom:12px">Si se malogró un ticket, escribe el que toca ahora. Los que te saltas quedan sin valor.</p>${fld("Siguiente ticket", `<input class="inp num" id="sorsn" inputmode="numeric" maxlength="5" value="${sorLast() + 1}" autofocus>`)}<div class="btns h"><button class="btn sec" data-a="close">Cancelar</button><button class="btn" data-a="sorsigok" data-enter>Guardar</button></div>`),
  sorsigok: () => {
    const v = parseInt($("#sorsn").value, 10), u = sorLast(); if (!(v > 0 && v <= SOR_MAX)) return toast(`Escribe el número (hasta ${SOR_MAX})`);
    if (v <= u) return toast(`El N.º ${sorN4(v)} ya se dio. Si tu bloque va atrás, a alguien le faltó su ticket: revisa las últimas ventas.`, true);
    if (v > u + 1) { DB.cfg.sorN = Object.assign(u ? DB.cfg.sorN : {}, { k: sorC().id, n: v - 1 }); log("Sorteo", `Se saltaron los tickets ${sorRango(u + 1, v - 1 - u)}`); save(); }
    closeModal(); sorPaint();
  },
  sornew: () => confirmBox(`¿Empezar otro sorteo? Los números vuelven a 0001 y los ${sorLast()} tickets de este ya no se cuentan.`, "Empezar otro", () => { Object.assign(sorC(), { id: uid(), hasta: "", clv: "", imp: 0 }); log("Sorteo nuevo", "Los tickets vuelven a empezar en 0001"); save(); render(); })
});
