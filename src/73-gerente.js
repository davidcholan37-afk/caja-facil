/* ===================== 73 · LUIS, EL GERENTE: estudia las ventas y trae decisiones listas para aprobar ===================== */
// David, 23 dic 2026: «una actualización innovadora, nunca antes vista en Perú, solo en Estados Unidos, pero que sea muy grande».
// La idea sale de Andon Market (San Francisco, abril 2026), una tienda que maneja una IA. Allá la IA decide sola y se equivoca (pidió
// velas de más); aquí Luis PROPONE con su cuenta a la vista y una persona aprueba. Nada cambia en la caja sin «Aprobar».
// Todo se calcula en este equipo con las ventas guardadas: sin internet, sin pagar IA y sin mandar datos a nadie.
const GE_DIAS = 63; // cuánto mira hacia atrás (9 semanas)
const GE_FRESCO = /verdura|fruta|hortaliza|tub[eé]rculo|legumbre/i;
const geCfg = () => DB.cfg.ger || {};
const geCfgPon = (k, v) => { DB.cfg.ger = Object.assign({}, DB.cfg.ger, { [k]: v }); };
const geR10 = (x) => Math.max(0.1, Math.round(x * 10 + 1e-6) / 10);
const geMs = (x) => (x < 0 ? "−" : "") + money(Math.abs(x)); // con signo delante
const geM0 = (x) => "S/ " + Math.round(x).toLocaleString("en-US"); // montos calculados: sin céntimos, porque no son exactos
const geMed = (l) => { if (!l.length) return 0; const a = l.slice().sort((x, y) => x - y), m = a.length >> 1; return a.length % 2 ? a[m] : (a[m - 1] + a[m]) / 2; };
const geSuma = (a, de = 0, a2 = a.length) => { let s = 0; for (let i = Math.max(0, de); i < a2; i++) s += a[i]; return s; };

/* ---------- 1 · lo que se vendió, ordenado por día y por producto ---------- */
let geMemo = null;
// Una pasada por las ventas: por día (0 = hace 63 días … 62 = ayer; hoy va aparte porque no terminó), por producto y por hora.
function geDatos(hoy = dkey()) {
  const key = hoy + "|" + DB.sales.length + "|" + DB.products.length + "|" + (DB.sales.length ? DB.sales[DB.sales.length - 1].t : 0);
  if (geMemo && geMemo.key === key) return geMemo;
  const D = GE_DIAS, dias = Array.from({ length: D }, (_, i) => addD(hoy, i - D)), idx = new Map(dias.map((k, i) => [k, i])), wd = dias.map((k) => pk(k).getDay());
  const tot = new Float64Array(D), tk = new Float64Array(D), hora = Array.from({ length: 7 }, () => new Float64Array(24)), horaT = Array.from({ length: 7 }, () => new Float64Array(24)), P = new Map(), sinCosto = new Map(), cest = [];
  const desde = dias[0]; let hoyS = 0, hoyN = 0;
  for (let n = DB.sales.length - 1; n >= 0; n--) {
    const s = DB.sales[n]; if (s.date < desde) { if (s.date < addD(desde, -3)) break; continue; } if (s.void) continue;
    if (s.date === hoy) { hoyS += s.total; hoyN++; continue; }
    const d = idx.get(s.date); if (d === undefined) continue; const net = s.total - retTotal(s); tot[d] += net; tk[d]++;
    const h = s.hoja ? -1 : new Date(s.t).getHours(); if (h >= 0) { hora[wd[d]][h] += net; horaT[wd[d]][h]++; }
    const ids = new Set();
    for (const i of s.items) {
      if (i.quick || !i.id) continue; let p = P.get(i.id); if (!p) P.set(i.id, p = { id: i.id, q: new Float64Array(D), r: new Float64Array(D), c: new Float64Array(D), t: new Float64Array(D) });
      const q = i.qty * (i.f || 1), r = i.price * i.qty; p.q[d] += q; p.r[d] += r; p.c[d] += (+i.cost || 0) * i.qty; if (!ids.has(i.id)) { p.t[d]++; ids.add(i.id); }
      if (!(+i.cost > 0)) sinCosto.set(i.id, (sinCosto.get(i.id) || 0) + r);
    }
    if (ids.size > 1 && ids.size < 40) cest.push(ids);
  }
  let pri = 0; while (pri < D && !tk[pri]) pri++; // desde qué día hay ventas
  const abierto = tk.map((x) => (x > 0 ? 1 : 0));
  return (geMemo = { key, hoy, D, dias, wd, tot, tk, hora, horaT, P, sinCosto, cest, pri, abierto, n: geSuma(abierto), hoyS: r2(hoyS), hoyN });
}

/* ---------- 2 · pronóstico ---------- */
// Cuánto se vende cada día de la semana contra el promedio (1 = igual). Con pocas semanas se acerca a 1.
function geSemana(a, G, hasta = G.D) {
  const s = new Array(7).fill(0), n = new Array(7).fill(0); let S = 0, N = 0;
  for (let i = G.pri; i < hasta; i++) if (G.abierto[i]) { s[G.wd[i]] += a[i]; n[G.wd[i]]++; S += a[i]; N++; }
  const m = N ? S / N : 0; return s.map((x, w) => (m > 0 ? (x + 3 * m) / ((n[w] + 3) * m) : 1));
}
// Nivel de hoy: promedio de los días abiertos sin el efecto del día de la semana; lo reciente pesa más (la mitad cada `vida` días).
function geNivel(a, G, wf, hasta = G.D, vida = 10) {
  let s = 0, w = 0; for (let i = Math.max(G.pri, hasta - 42); i < hasta; i++) if (G.abierto[i]) { const k = Math.pow(0.5, (hasta - 1 - i) / vida); s += (a[i] / wf[G.wd[i]]) * k; w += k; }
  return w ? s / w : 0;
}
// Cuánto se espera el día `k` (AAAA-MM-DD). `hasta` = solo mira hasta ese día (para probarse con días que ya pasaron).
function geEspera(a, G, wd, hasta = G.D, wfT = null) {
  const wf = geSemana(a, G, hasta), mez = wfT ? wf.map((x, i) => (x + wfT[i]) / 2) : wf; return geNivel(a, G, mez, hasta) * mez[wd];
}
// La prueba: predice cada uno de los últimos 14 días abiertos usando solo lo anterior, y compara con lo que pasó.
function gePrueba(a, G, n = 14) {
  const L = []; for (let i = G.D - 1; i >= G.pri + 14 && L.length < n; i--) if (G.abierto[i]) L.unshift({ i, k: G.dias[i], real: a[i], esp: geEspera(a, G, G.wd[i], i) });
  const R = L.reduce((x, y) => x + y.real, 0); return { L, acierto: L.length >= 7 && R > 0 ? Math.max(0, 1 - L.reduce((x, y) => x + Math.abs(y.real - y.esp), 0) / R) : null };
}
// Días que no se parecen a ninguno. Luis no inventa cuánto más se vende: si no tiene ese día del año pasado, lo pregunta (geCfg().esp).
const GE_FIESTA = { "12-24": "Nochebuena", "12-25": "Navidad", "12-31": "Fin de año", "01-01": "Año Nuevo", "07-27": "víspera de Fiestas Patrias", "07-28": "Fiestas Patrias", "07-29": "Fiestas Patrias", "10-31": "Halloween y Canción Criolla", "02-14": "San Valentín" };
function geFiesta(k) {
  const m = k.slice(5); if (GE_FIESTA[m]) return GE_FIESTA[m]; const d = pk(k);
  if (m.startsWith("05-") && d.getDay() === 0 && d.getDate() > 7 && d.getDate() < 15) return "Día de la Madre"; if (m.startsWith("06-") && d.getDay() === 0 && d.getDate() > 14 && d.getDate() < 22) return "Día del Padre"; return "";
}
const geFactor = (k) => { const e = (geCfg().esp || {})[k]; return e >= 0 ? e : 1; };
function gePronostico(G = geDatos()) {
  const T = gePrueba(G.tot, G), wf = geSemana(G.tot, G), niv = geNivel(G.tot, G, wf), nk = geNivel(G.tk, G, geSemana(G.tk, G)), err = T.L.length ? geMed(T.L.map((x) => Math.abs(x.real - x.esp) / (x.esp || 1))) : 0.2;
  const dias = Array.from({ length: 7 }, (_, i) => { const k = addD(G.hoy, i + 1), w = pk(k).getDay(), v = niv * wf[w] * geFactor(k); return { k, w, v, lo: v * (1 - err), hi: v * (1 + err), f: geFiesta(k) }; });
  const m = dias[0], hz = G.hora[m.w], ht = G.horaT[m.w], sum = geSuma(hz), nd = G.wd.reduce((a, w, i) => a + (w === m.w && G.abierto[i] ? 1 : 0), 0) || 1;
  const horas = Array.from({ length: 24 }, (_, h) => ({ h, v: sum ? (hz[h] / sum) * m.v : 0, t: (ht[h] / nd) * geFactor(m.k) }));
  return { G, T, wf, niv, dias, m, horas, tk: nk * geSemana(G.tk, G)[m.w] * geFactor(m.k) };
}

/* ---------- 3 · la compra de mañana (lo fresco) ---------- */
// Lo que se vende por kilo o es de verduras y frutas, y salió al menos 3 de los últimos 14 días abiertos.
function geCompra(G = geDatos()) {
  const C = geCfg(), cad = Math.min(7, Math.max(1, +C.cad || 1)), quedaK = C.quedaK === G.hoy ? C.queda || {} : {}, no = C.noC || {}, wfT = geSemana(G.tot, G), L = [];
  let ult = []; for (let i = G.D - 1; i >= 0 && ult.length < 14; i--) if (G.abierto[i]) ult.push(i);
  G.P.forEach((x) => {
    const p = prod(x.id); if (!p || p.on === false || p.mk || no[p.id]) return; if (!(p.unit === "kg" || GE_FRESCO.test(p.cat || ""))) return;
    if (ult.reduce((a, i) => a + (x.q[i] > 0 ? 1 : 0), 0) < 3) return;
    const wf = geSemana(x.q, G).map((v, i) => (v + wfT[i]) / 2), niv = geNivel(x.q, G, wf); let esp = 0; for (let d = 1; d <= cad; d++) { const k = addD(G.hoy, d); esp += niv * wf[pk(k).getDay()] * geFactor(k); }
    const res = ult.map((i) => x.q[i]), media = geSuma(res) / res.length, sd = Math.sqrt(res.reduce((a, v) => a + (v - media) * (v - media), 0) / res.length);
    const colchon = Math.min(esp * 0.25, 0.5 * sd * Math.sqrt(cad)), kg = p.unit === "kg", qk = quedaK[p.id], queda = qk !== undefined && qk !== "" ? num(qk) : p.stock != null ? Math.max(0, p.stock) : null;
    const falta = Math.max(0, esp + colchon - (queda || 0)), q = kg ? (falta < 5 ? Math.ceil(falta * 2) / 2 : falta < 30 ? Math.ceil(falta) : Math.ceil(falta / 5) * 5) : Math.ceil(falta);
    const costo = +p.cost > 0 ? +p.cost : 0; L.push({ p, esp, colchon, queda, q, costo, tot: r2(q * costo), v: esp * p.price });
  });
  L.sort((a, b) => b.v - a.v); return { L, cad, tot: r2(L.reduce((a, x) => a + x.tot, 0)), sinC: L.filter((x) => x.q > 0 && !x.costo).length };
}

/* ---------- 4 · decisiones ---------- */
// Cada una: {id (se repite si es la misma idea), k tipo, imp S/ al mes (0 = no se puede calcular), t título, why, ev [[dato, valor]], g gráfico, hace qué hará la caja, act}
const GE_K = { perdida: "Precio", margen: "Precio", costo: "Costo", baja: "Oferta", vence: "Oferta", combo: "Vitrina", sube: "Compra", gente: "Personal", hueco: "Revisar", anula: "Revisar", falta: "Revisar", dscto: "Revisar", fiado: "Cobrar", fin: "Resultado" };
const geMargenCat = () => { const c = {}; DB.products.forEach((p) => { if (p.on !== false && +p.cost > 0 && +p.price > p.cost && !p.mk) (c[p.cat || ""] = c[p.cat || ""] || []).push(1 - p.cost / p.price); }); Object.keys(c).forEach((k) => { c[k] = c[k].length >= 4 ? geMed(c[k]) : null; }); return c; };
const geUn = (p) => (p.unit === "kg" ? "kg" : "und");
const geNq = (q, p) => `${fmtQ(p.unit === "kg" ? Math.round(q * 10) / 10 : Math.round(q))} ${geUn(p)}`;
function geDecide(G = geDatos()) {
  const out = [], hoy = G.hoy, D = G.D, pct = (x) => Math.round(x * 100) + " %", cat = geMargenCat(), usados = new Set(), F = gePronostico(G);
  const add = (d) => { const e = geEstado(d.id); if (e && (e.st === "si" || (e.hasta && hoy < e.hasta))) return; out.push(d); if (d.pid) usados.add(d.pid); };
  const libre = (p) => p && p.on !== false && !p.mk && !p.pack && !geMidiendo(p.id) && !usados.has(p.id);
  const top = [...G.P.values()].map((x) => ({ x, p: prod(x.id), q30: geSuma(x.q, D - 30), r30: geSuma(x.r, D - 30) })).filter((o) => o.p).sort((a, b) => b.r30 - a.r30);
  // resultado de una decisión que ya cumplió su prueba
  DB.ger.filter((e) => e.st === "si" && e.mide && !e.fin).forEach((e) => { const R = geResultado(e, G); if (R && R.listo) out.push({ id: "fin:" + e.id, k: "fin", pid: e.pid, imp: 0, pri: 1e6, t: R.gan >= 0 ? `${e.nom}: el cambio funcionó` : `${e.nom}: el cambio no funcionó`, why: `Desde el ${dmy(e.d)} ganas ${money(Math.abs(R.gan / R.n))} ${R.gan >= 0 ? "más" : "menos"} por día con ${e.nom} que antes, ya descontando si la tienda vendió más o menos.`, ev: [["Vendías al día", geNq(R.q0, R.p)], ["Vendes al día", geNq(R.q1, R.p)], ["Ganabas al día", geMs(R.g0)], ["Ganas al día", geMs(R.g1)]], hace: R.gan >= 0 ? `Dejar ${e.nom} a ${money(R.p.price)}.` : `Volver ${e.nom} a ${money(e.de)}, como antes.`, act: R.gan >= 0 ? { fin: e.id } : { fin: e.id, precio: e.de, pid: e.pid } }); });
  // vende perdiendo
  top.forEach(({ x, p, q30 }) => {
    if (!libre(p) || !(+p.cost > 0) || q30 < 3 || ofertaOf(p) || p.mayor) return; const pr = +p.price; if (pr > p.cost) return;
    const m = cat[p.cat || ""] || 0.15; let nue = Math.min(p.cost / (1 - m), Math.max(pr * 1.15, p.cost * 1.08)); nue = geR10(nue); if (nue < p.cost * 1.03) nue = Math.ceil(p.cost * 10.5 - 1e-6) / 10; if (nue <= pr) return; // un paso prudente: si aún gana poco, después propone otro
    add({ id: `perdida:${p.id}:${pr}:${p.cost}`, k: "perdida", pid: p.id, imp: r2(q30 * (nue - pr)), t: `${p.name}: lo vendes ${pr < p.cost ? "perdiendo" : "sin ganar"}`, why: `Te cuesta ${money(p.cost)} y lo vendes a ${money(pr)}. En 30 días salieron ${geNq(q30, p)}. ${m > 0.15 || cat[p.cat || ""] ? `En ${p.cat || "esa categoría"} ganas normalmente ${pct(m)}.` : ""}`.trim(), ev: [["Costo", money(p.cost)], ["Precio de hoy", money(pr)], ["Precio que propongo", money(nue)], ["Vendido en 30 días", geNq(q30, p)]], g: { a: x.q, p }, hace: `Cambiar el precio de ${money(pr)} a ${money(nue)}. Si el costo está mal escrito, di «No» y corrígelo en la ficha.`, act: { pid: p.id, precio: nue, mide: 1 } });
  });
  // gana mucho menos que sus parecidos y se vende bastante
  let n = 0; top.forEach(({ x, p, q30, r30 }) => {
    if (n >= 3 || !libre(p) || !(+p.cost > 0) || ofertaOf(p) || p.mayor || r30 < 30) return; const pr = +p.price, m = 1 - p.cost / pr, mc = cat[p.cat || ""]; if (!mc || m <= 0 || m > mc - 0.08) return;
    let nue = geR10(Math.min(p.cost / (1 - mc), pr * 1.06)); if (nue - pr < 0.1 - 1e-9 && pr * 1.12 >= pr + 0.1) nue = r2(pr + 0.1); if (nue - pr < 0.1 - 1e-9) return; n++;
    add({ id: `margen:${p.id}:${pr}:${p.cost}`, k: "margen", pid: p.id, imp: r2(q30 * (nue - pr)), t: `${p.name}: súbelo ${money(nue - pr)}`, why: `Ganas ${pct(m)} con este producto. Con los demás de ${p.cat} ganas ${pct(mc)}. Propongo una subida chica y medir 7 días si se sigue vendiendo.`, ev: [["Precio de hoy", money(pr)], ["Precio que propongo", money(nue)], ["Ganas por " + geUn(p), `${money(pr - p.cost)} → ${money(nue - p.cost)}`], ["Vendido en 30 días", geNq(q30, p)]], g: { a: x.q, p }, hace: `Cambiar el precio de ${money(pr)} a ${money(nue)} y medirlo 7 días.`, act: { pid: p.id, precio: nue, mide: 1 } });
  });
  // se está enfriando: vendía bien y bajó
  n = 0; if (G.n >= 35) top.concat([...G.P.values()].map((x) => ({ x, p: prod(x.id), q30: 0, r30: 0 })).filter((o) => o.p && !geSuma(o.x.q, D - 30))).forEach(({ x, p }) => {
    if (n >= 2 || !libre(p) || ofertaOf(p)) return; const a = geProm(x.q, G, D - 42, D - 14), b = geProm(x.q, G, D - 14, D), v = a * p.price; if (v < 3 || b > a * 0.5) return; const real = geProm(G.tot, G, D - 14, D) / (geProm(G.tot, G, D - 42, D - 14) || 1); if (b > a * 0.55 * real) return; n++;
    const of = geR10(p.price * 0.92), ok = of < p.price && (!(+p.cost > 0) || of > p.cost * 1.03);
    add({ id: `baja:${p.id}:${hoy.slice(0, 7)}`, k: "baja", pid: p.id, imp: 0, pri: v * 30, t: `${p.name}: se vende la mitad que antes`, why: `Vendías ${geNq(a * 7, p)} por semana y ahora ${geNq(b * 7, p)}. La tienda en total no bajó así. ${ok ? "Puede ser el precio, que esté escondido o que se haya acabado. Pruebo con una oferta de 7 días." : "Puede que esté escondido o que se haya acabado. No le bajo el precio porque ya ganas poco."}`, ev: [["Antes, por semana", geNq(a * 7, p)], ["Ahora, por semana", geNq(b * 7, p)], ["Precio", money(p.price)], ok ? ["Oferta que propongo", money(of)] : ["Costo", p.cost ? money(p.cost) : "sin anotar"]], g: { a: x.q, p }, hace: ok ? `Poner la oferta a ${money(of)} hasta el ${dmy(addD(hoy, 7)).slice(0, 5)} y su afiche en la vitrina.` : "Guardo que ya lo viste. Mira si está a la vista.", act: ok ? { pid: p.id, oferta: of, hasta: addD(hoy, 7), afiche: 1, mide: 1 } : {} });
  });
  // por vencer
  expItems(10).filter((p) => libre(p) && daysTo(p.exp) >= 0 && +p.price > 0).slice(0, 2).forEach((p) => { const of = vitR10(p.price * 0.8); if (of >= p.price) return; add({ id: `vence:${p.id}:${p.exp}`, k: "vence", pid: p.id, imp: 0, pri: 900, t: `${p.name}: ${expTxt(p).toLowerCase()}`, why: `${p.stock != null ? `Te quedan ${geNq(p.stock, p)}. ` : ""}Si no sale antes de esa fecha, se pierde. Bajarlo un 20 % ayuda a que salga.`, ev: [["Vence", dmy(p.exp)], ["Precio", money(p.price)], ["Oferta que propongo", money(of)]], hace: `Poner la oferta a ${money(of)} hasta el ${dmy(p.exp).slice(0, 5)} y su afiche en la vitrina.`, act: { pid: p.id, oferta: of, hasta: p.exp, afiche: 1 } }); });
  // lo más vendido sin costo: no se sabe si se gana
  const sc = [...G.sinCosto].map(([id, r]) => ({ p: prod(id), r })).filter((o) => o.p && !(+o.p.cost > 0) && o.p.on !== false).sort((a, b) => b.r - a.r);
  if (sc.length) { const s = sc.reduce((a, o) => a + o.r, 0), t = geSuma(G.tot), L = sc.slice(0, 5); add({ id: "costo:" + hoy.slice(0, 7) + ":" + L[0].p.id, k: "costo", imp: 0, pri: Math.min(5000, s / 2), t: `No sé si ganas con ${sc.length} ${sc.length === 1 ? "producto" : "productos"}`, why: `Les falta el costo. Son ${pct(s / (t || 1))} de lo que vendes. Escribe cuánto te cuestan los que más salen y te digo si su precio está bien.`, ev: [], costos: L.map((o) => ({ id: o.p.id, n: o.p.name, r: r2(o.r) })), hace: "Guardar esos costos en sus fichas.", act: { costos: L.map((o) => o.p.id) } }); }
  // van juntos
  const par = gePares(G); if (par) add({ id: `combo:${par.a.id}:${par.b.id}`, k: "combo", imp: 0, pri: 120, t: `${par.a.name} y ${par.b.name} van juntos`, why: `De cada 10 clientes que llevan ${par.a.name}, ${Math.round(par.conf * 10)} también llevan ${par.b.name}. Los que no, quizá se olvidaron: ponlos uno al lado del otro y recuérdalo en la vitrina.`, ev: [["Tickets con los dos", String(par.n)], [`Llevan ${par.a.name}`, String(par.na)], ["Contra lo normal", `${(Math.round(par.lift * 10) / 10).toLocaleString("es-PE")} veces más`]], hace: "Poner un afiche con los dos y sus precios de siempre, 7 días.", act: { lista: [par.a.id, par.b.id], hasta: addD(hoy, 7) } });
  // subiendo rápido
  if (G.n >= 35) { const s = top.filter((o) => libre(o.p)).map((o) => ({ p: o.p, x: o.x, a: geProm(o.x.q, G, D - 42, D - 14), b: geProm(o.x.q, G, D - 14, D) })).filter((o) => o.a * o.p.price >= 2 && o.b > o.a * 1.6).sort((x, y) => (y.b - y.a) * y.p.price - (x.b - x.a) * x.p.price)[0]; if (s) add({ id: `sube:${s.p.id}:${hoy.slice(0, 7)}`, k: "sube", pid: s.p.id, imp: 0, pri: 200, t: `${s.p.name}: que no te falte`, why: `Antes vendías ${geNq(s.a * 7, s.p)} por semana y ahora ${geNq(s.b * 7, s.p)}. Si pides lo mismo de siempre, se te va a acabar.`, ev: [["Antes, por semana", geNq(s.a * 7, s.p)], ["Ahora, por semana", geNq(s.b * 7, s.p)], ["Para 7 días necesitas", geNq(s.b * 7 * 1.1, s.p)]], g: { a: s.x.q, p: s.p }, hace: "Guardo que ya lo viste. Acuérdate de pedir más.", act: {} }); }
  // la hora fuerte de mañana
  const hf = F.horas.reduce((a, h) => (h.t > a.t ? h : a), F.horas[0]); if (hf && hf.t >= 35) add({ id: "gente:" + F.m.k, k: "gente", imp: 0, pri: 150, t: `Mañana a las ${geHora(hf.h)}, dos personas en caja`, why: `A esa hora pasan unos ${Math.round(hf.t)} clientes, uno cada ${Math.round(3600 / hf.t)} segundos. Una sola persona no se da abasto y se arma la cola.`, ev: F.horas.filter((h) => h.t >= 1).sort((a, b) => b.t - a.t).slice(0, 4).map((h) => [geHora(h.h), `${Math.round(h.t)} clientes`]), hace: "Guardo que ya lo viste.", act: {} });
  geRevisa(G, F).forEach(add);
  // deudas viejas
  const deu = DB.clients.map((c) => ({ c, b: balanceOf(c) })).filter((x) => x.b > 5).sort((a, b) => b.b - a.b), sr = deu.filter((x) => !x.c.rem || x.c.rem < addD(hoy, -14)); if (sr.length) { const s = r2(sr.reduce((a, x) => a + x.b, 0)); add({ id: "fiado:" + hoy.slice(0, 7), k: "fiado", imp: 0, pri: s, t: `Te deben ${money(s)} y no les avisas hace 2 semanas`, why: `Son ${sr.length} ${sr.length === 1 ? "cliente" : "clientes"}. Un recordatorio amable por WhatsApp ayuda a cobrar sin pelear.`, ev: sr.slice(0, 4).map((x) => [x.c.name, money(x.b)]), hace: "Abro Clientes: ahí está «Recordar deudas».", act: { ir: "cli" } }); }
  return out.sort((a, b) => (b.pri || b.imp * 3 || 0) - (a.pri || a.imp * 3 || 0));
}
const geProm = (a, G, de, hasta) => { let s = 0, n = 0; for (let i = Math.max(G.pri, de); i < hasta; i++) if (G.abierto[i]) { s += a[i]; n++; } return n ? s / n : 0; };
const geHora = (h) => `${h % 12 || 12} ${h < 12 ? "a. m." : "p. m."}`;
// Productos que la gente lleva juntos mucho más de lo que tocaría por casualidad.
function gePares(G) {
  const nT = geSuma(G.tk); if (nT < 300) return null; const c = new Map(); G.P.forEach((x) => { const t = geSuma(x.t); if (t >= 25) c.set(x.id, t); });
  const ids = [...c].sort((a, b) => b[1] - a[1]).slice(0, 120).map((x) => x[0]), ix = new Map(ids.map((id, i) => [id, i])), N = ids.length, M = new Uint16Array(N * N);
  G.cest.forEach((s) => { const l = []; s.forEach((id) => { const i = ix.get(id); if (i !== undefined) l.push(i); }); for (let a = 0; a < l.length; a++) for (let b = 0; b < l.length; b++) if (a !== b) M[l[a] * N + l[b]]++; });
  let best = null; for (let a = 0; a < N; a++) for (let b = 0; b < N; b++) { const n = M[a * N + b]; if (n < 15) continue; const na = c.get(ids[a]), nb = c.get(ids[b]), conf = n / na, lift = conf / (nb / nT); if (conf < 0.3 || conf > 0.85 || lift < 1.8) continue; const pa = prod(ids[a]), pb = prod(ids[b]); if (!pa || !pb || pa.on === false || pb.on === false || pa.mk || pb.mk || geEstado(`combo:${ids[a]}:${ids[b]}`) || geEstado(`combo:${ids[b]}:${ids[a]}`)) continue; const pt = Math.log(lift) * n; if (!best || pt > best.pt) best = { a: pa, b: pb, n, na, conf, lift, pt }; }
  return best;
}

/* ---------- 5 · cosas raras para revisar ---------- */
// Luis no acusa a nadie: dice qué vio, a qué hora y contra qué lo compara. Lo revisa una persona.
function geRevisa(G, F) {
  const out = [], ay = G.D - 1; // ayer
  // rato sin ninguna venta en una hora en que siempre hay movimiento
  if (G.abierto[ay] && G.n >= 14) {
    const k = G.dias[ay], ts = DB.sales.filter((s) => s.date === k && !s.hoja).map((s) => s.t).sort((a, b) => a - b), w = G.wd[ay], nd = G.wd.reduce((a, x, i) => a + (x === w && G.abierto[i] ? 1 : 0), 0) || 1; let best = null;
    for (let i = 1; i < ts.length; i++) { const min = (ts[i] - ts[i - 1]) / 6e4; if (min < 25) continue; let esp = 0; for (let t = ts[i - 1]; t < ts[i]; t += 6e4) esp += G.horaT[w][new Date(t).getHours()] / nd / 60; if (esp >= 10 && (!best || esp > best.esp)) best = { a: ts[i - 1], b: ts[i], min, esp }; }
    if (best) out.push({ id: "hueco:" + k, k: "hueco", imp: 0, pri: 700, t: `Ayer hubo ${Math.round(best.min)} minutos sin ninguna venta`, why: `De ${hhmm(best.a)} a ${hhmm(best.b)} la caja no registró nada. Ese día de la semana, en ese rato, pasan unos ${Math.round(best.esp)} clientes. Puede ser que se fue la luz, que vendieron sin pasarlo por la caja o que lo anotaron en papel.`, ev: [["Última venta antes", hhmm(best.a)], ["Primera venta después", hhmm(best.b)], ["Clientes que tocaban", "unos " + Math.round(best.esp)]], hace: "Guardo que ya lo revisaste.", act: { rev: 1 } });
  }
  const d7 = addD(G.hoy, -7), d35 = addD(G.hoy, -35), U = {}, u = (s) => (U[s.uname || "?"] = U[s.uname || "?"] || { n7: 0, v7: 0, m7: 0, n28: 0, v28: 0, ds7: 0, ds28: 0, t7: 0, t28: 0 });
  DB.sales.forEach((s) => { if (s.date < d35 || s.date >= G.hoy) return; const o = u(s), a = s.date >= d7 ? "7" : "28"; o["n" + a]++; o["t" + a] += s.total; if (s.void) { o["v" + a]++; if (a === "7") o.m7 += s.total; } else if (s.disc > 0) o["ds" + a] += s.disc; });
  Object.entries(U).forEach(([nom, o]) => {
    const r7 = o.v7 / (o.n7 || 1), r28 = o.v28 / (o.n28 || 1); if (o.v7 >= 5 && r7 > Math.max(0.01, r28 * 2.5)) out.push({ id: `anula:${nom}:${G.hoy}`, k: "anula", imp: 0, pri: 600, t: `${o.v7} ventas anuladas en 7 días en la caja de ${nom}`, why: `Suman ${money(o.m7)}. Lo normal en esa caja eran ${(Math.round(r28 * o.n7 * 10) / 10).toLocaleString("es-PE")} por semana. Mira el motivo que escribieron en cada una.`, ev: [["Anuladas, 7 días", String(o.v7)], ["Monto anulado", money(o.m7)], ["Antes, por semana", (Math.round((o.v28 / 4) * 10) / 10).toLocaleString("es-PE")]], hace: "Abro Ventas para que las mires.", act: { rev: 1, ir: "ventas" } });
    const p7 = o.ds7 / (o.t7 || 1), p28 = o.ds28 / (o.t28 || 1); if (o.ds7 >= 20 && p7 > Math.max(0.01, p28 * 2.5)) out.push({ id: `dscto:${nom}:${G.hoy}`, k: "dscto", imp: 0, pri: 500, t: `Más descuentos que antes en la caja de ${nom}`, why: `En 7 días dio ${money(o.ds7)} en descuentos. Las 4 semanas de antes, ${money(o.ds28 / 4)} por semana.`, ev: [["Descuentos, 7 días", money(o.ds7)], ["Antes, por semana", money(o.ds28 / 4)]], hace: "Guardo que ya lo revisaste.", act: { rev: 1 } });
  });
  // la misma persona con faltantes seguidos
  const S = {}; DB.shifts.filter((s) => s.t1 && s.d0 >= addD(G.hoy, -21)).sort((a, b) => a.t1 - b.t1).forEach((s) => (S[s.un] = S[s.un] || []).push(s));
  Object.entries(S).forEach(([nom, l]) => { const u5 = l.slice(-5), f = u5.filter((s) => s.diff <= -5), tot = r2(f.reduce((a, s) => a - s.diff, 0)); if (f.length >= 3 && tot >= 20) out.push({ id: `falta:${nom}:${u5[u5.length - 1].id}`, k: "falta", imp: 0, pri: 800, t: `A la caja de ${nom} le faltó plata ${f.length} de ${u5.length} veces`, why: `Faltaron ${money(tot)} en total. Muchas veces es un Yape marcado como efectivo o un pago sin anotar: las «Pistas» de Caja ayudan a encontrarlo.`, ev: u5.slice().reverse().map((s) => [dmy(s.d0).slice(0, 5), s.diff < 0 ? "faltó " + money(-s.diff) : s.diff > 0 ? "sobró " + money(s.diff) : "cuadró"]), hace: "Abro Caja para que lo mires.", act: { rev: 1, ir: "caja" } }); });
  return out;
}

/* ---------- 6 · lo que se aprobó y cómo salió ---------- */
const geEstado = (id) => DB.ger.find((e) => e.id === id) || null;
const geMidiendo = (pid) => DB.ger.some((e) => e.st === "si" && e.mide && !e.fin && e.pid === pid);
const GE_PRUEBA = 7; // días abiertos que dura la medición
// Compara la ganancia por día antes y después. Lo de antes se ajusta con lo que vendió el resto de la tienda, para no darle a la
// decisión el mérito (o la culpa) de una semana buena o mala.
function geResultado(e, G = geDatos()) {
  const x = G.P.get(e.pid), p = prod(e.pid), i0 = G.dias.indexOf(e.d); if (!p) return null; const de = i0 < 0 ? (e.d < G.dias[0] ? 0 : G.D) : i0 + 1; let n = 0; for (let i = de; i < G.D && n < GE_PRUEBA; i++) if (G.abierto[i]) n++;
  let hasta = de, c = 0; while (hasta < G.D && c < GE_PRUEBA) { if (G.abierto[hasta]) c++; hasta++; }
  const Q = x ? geSuma(x.q, de, hasta) : 0, R = x ? geSuma(x.r, de, hasta) : 0, C = x ? geSuma(x.c, de, hasta) : 0, tT = geSuma(G.tot, de, hasta) - R;
  const aj = n && e.b.t > 0 ? Math.min(1.6, Math.max(0.6, tT / n / e.b.t)) : 1, g1 = n ? (R - C) / n : 0, g0 = e.b.g * aj; return { p, n, listo: n >= GE_PRUEBA && (e.b.q * n >= 5 || Q >= 5), q0: e.b.q, q1: n ? Q / n : 0, g0, g1, gan: r2((g1 - g0) * n), aj };
}
// Cómo iba antes: promedio de los 14 días abiertos anteriores.
function geBase(pid, G = geDatos()) { const x = G.P.get(pid), n = 14; let c = 0, q = 0, r = 0, k = 0, t = 0; for (let i = G.D - 1; i >= 0 && c < n; i--) if (G.abierto[i]) { c++; if (x) { q += x.q[i]; r += x.r[i]; k += x.c[i]; } t += G.tot[i] - (x ? x.r[i] : 0); } return c ? { q: r3(q / c), g: r2((r - k) / c), t: r2(t / c) } : { q: 0, g: 0, t: 0 }; }

/* ---------- 7 · pantalla ---------- */
const GR_TABS = [["dec", "Decisiones"], ["compra", "Compra<i> de mañana</i>"], ["pron", "Pronóstico"], ["res", "Resultados"]];
const grDia = (k) => { const s = fmtDate(k); return s.charAt(0).toUpperCase() + s.slice(1); };
const grUI = () => (ui.gr = ui.gr || { tab: "dec", sel: "" });
// Barras de una sola medida. `n` = etiquetas [i, texto]; `cla(i)` = clase extra. Cada barra dice su valor al pasar el mouse.
function grBarras(vals, tips, { w = 560, h = 120, cla = () => "", pie = [], linea = null, sup = 0 } = {}) {
  const mx = Math.max(1e-6, sup, ...vals, ...(linea || [])), n = vals.length, paso = w / n, an = Math.min(34, Math.max(3, paso - 4)), H = h - 20, y = (v) => H - (v / mx) * (H - 16);
  return `<svg class="gr-g" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(tips.join("; "))}"><line x1="0" x2="${w}" y1="${H}" y2="${H}" class="gr-ej"/>${vals.map((v, i) => { const x = i * paso + (paso - an) / 2, t = Math.min(y(v), H - (v > 0 ? 2 : 0)), r = Math.min(4, an / 2, H - t); return `<g><title>${esc(tips[i])}</title><rect x="${i * paso}" y="0" width="${paso}" height="${H}" fill="transparent"/>${v > 0 ? `<path class="gr-ba ${cla(i)}" d="M${x} ${H}V${t + r}q0 ${-r} ${r} ${-r}h${an - 2 * r}q${r} 0 ${r} ${r}V${H}z"/>` : ""}</g>`; }).join("")}${linea ? `<polyline class="gr-li" points="${linea.map((v, i) => `${i * paso + paso / 2},${y(v)}`).join(" ")}"/>${linea.map((v, i) => `<circle class="gr-pu" cx="${i * paso + paso / 2}" cy="${y(v)}" r="4"/>`).join("")}` : ""}${pie.map(([i, t, arr]) => `<text class="${arr ? "gr-va" : "gr-pi"}" x="${Math.min(w - 4, Math.max(4, i * paso + paso / 2))}" y="${arr ? y(vals[i]) - 5 : h - 5}" text-anchor="${i === 0 && !arr && n > 8 ? "start" : i === n - 1 && !arr && n > 8 ? "end" : "middle"}">${esc(t)}</text>`).join("")}</svg>`;
}
// Lo vendido de un producto por semana, las últimas 9.
function grSemanas(g, G) {
  const v = [], t = []; for (let s = 0; s < 9; s++) { const de = G.D - (9 - s) * 7; let q = 0, ab = 0; for (let i = Math.max(0, de); i < de + 7; i++) { q += g.a[i]; ab += G.abierto[i]; } v.push(ab ? q : 0); t.push(`Semana del ${dmy(G.dias[Math.max(0, de)]).slice(0, 5)}: ${geNq(q, g.p)}`); }
  const im = v.indexOf(Math.max(...v)); return `<figure class="gr-f"><figcaption>${esc(g.p.name)}: vendido por semana (${geUn(g.p) === "kg" ? "kilos" : "unidades"})</figcaption>${grBarras(v, t, { pie: [[0, "hace 9 semanas"], [8, "la última"], [im, fmtQ(Math.round(v[im])), 1], ...(im === 8 ? [] : [[8, fmtQ(Math.round(v[8])), 1]])] })}</figure>`;
}
function grFiesta(F) {
  const x = F.dias.slice(0, 2).find((d) => d.f && (geCfg().esp || {})[d.k] === undefined); if (!x) return null; const m = x.k === F.m.k ? "Mañana" : "Pasado mañana";
  return { id: "fiesta:" + x.k, k: "fiesta", imp: 0, pri: 9e5, dia: x.k, t: `${m} es ${x.f}: ¿cuánto más se vende?`, why: `Todavía no tengo ventas tuyas de ${x.f} del año pasado y no quiero inventarte un número. Dime cuánto esperas y ajusto el pronóstico y la compra. El próximo año ya lo sabré solo.`, ev: [["Un " + F_TBW.format(pk(x.k)) + " normal se vendería", geM0((x.v))]], hace: "Usar tu respuesta en el pronóstico y en la compra de ese día." };
}
const grLista = (G, F) => { const f = can("reportes") ? grFiesta(F) : null; return (f ? [f] : []).concat(geDecide(G)); };
const grImp = (d) => (d.imp > 0 ? "+" + geM0(d.imp) : "");
function grDetalle(d, G, F) {
  const inp = d.costos ? `<div class="gr-cos">${d.costos.map((c) => `<label><span><b>${esc(c.n)}</b><small>Vendiste ${geM0(c.r)} en 9 semanas</small></span><input class="num" data-gc="${c.id}" inputmode="decimal" placeholder="0.00" aria-label="Costo de ${esc(c.n)} en soles" autocomplete="off" maxlength="8"></label>`).join("")}</div>` : "";
  const hace = d.act && (d.act.precio || d.act.oferta || d.act.lista || d.costos); // ¿cambia algo en la caja, o es solo para mirar?
  const bot = d.k === "fiesta" ? `<div class="gr-fi">${[[1, "Igual"], [1.2, "20 % más"], [1.4, "40 % más"], [1.7, "70 % más"], [2, "El doble"], [0, "No abrimos"]].map(([v, t]) => `<button class="gr-b" data-a="grfie" data-k="${d.dia}" data-v="${v}">${t}</button>`).join("")}</div>`
    : `<div class="gr-bs"><button class="gr-b ok" data-a="grsi" data-id="${esc(d.id)}">${d.k === "fin" ? "De acuerdo" : hace ? "Aprobar" : d.act.ir ? "Ir a verlo" : "Ya lo vi"}</button>${d.k === "fin" ? "" : `${hace ? `<button class="gr-b no" data-a="grno" data-id="${esc(d.id)}">No</button>` : ""}<button class="gr-b" data-a="grlu" data-id="${esc(d.id)}">Mañana lo veo</button>`}</div>`;
  return `<article class="gr-d k${d.k}" data-id="${esc(d.id)}"><div class="gr-dc"><header><span class="gr-k k-${d.k}">${d.k === "fiesta" ? "Pregunta" : GE_K[d.k]}</span><h2>${esc(d.t)}</h2>${d.imp > 0 ? `<p class="gr-im"><b class="num">${grImp(d)}</b> al mes, si se sigue vendiendo igual</p>` : ""}</header>
    <p class="gr-w">${esc(d.why)}</p>${d.ev && d.ev.length ? `<dl class="gr-e">${d.ev.map(([a, b]) => `<div><dt>${esc(a)}</dt><dd class="num">${esc(b)}</dd></div>`).join("")}</dl>` : ""}${d.g ? grSemanas(d.g, G) : ""}${inp}</div>
    <footer><p><b>${d.k === "fiesta" ? "Qué haré" : hace ? "Si apruebas" : "Al tocar"}:</b> ${esc(d.hace)}</p>${bot}</footer></article>`;
}
function grDec(G, F) {
  const L = grLista(G, F), U = grUI(); if (!L.length) return `<div class="gr-v"><h2>No hay nada que decidir</h2><p>Revisé las ventas, los precios y la caja y no encontré nada urgente. Mañana vuelvo a mirar.</p></div>`;
  if (!L.some((d) => d.id === U.sel)) U.sel = L[0].id;
  if (!DESK()) return `<div class="gr-ce">${L.map((d) => grDetalle(d, G, F)).join("")}</div>`;
  return `<div class="gr-md"><div class="gr-l" role="listbox" aria-label="Decisiones"><div class="gr-lh"><span>Decisión</span><span>Al mes</span></div>${L.map((d) => `<button role="option" aria-selected="${d.id === U.sel}" class="gr-i ${d.id === U.sel ? "on" : ""}" data-a="grsel" data-id="${esc(d.id)}"><span class="gr-k k-${d.k}">${d.k === "fiesta" ? "Pregunta" : GE_K[d.k]}</span><b>${esc(d.t)}</b><i class="num">${grImp(d)}</i></button>`).join("")}</div>${grDetalle(L.find((d) => d.id === U.sel), G, F)}</div>`;
}
/* compra */
const grCpDia = (C) => (C.cad === 1 ? "mañana " + F_TBW.format(pk(addD(dkey(), 1))) : `los próximos ${C.cad} días`);
function grCompra(G) {
  const C = geCompra(G), U = grUI(), qk = geCfg().quedaK === G.hoy ? geCfg().queda || {} : {}, ya = !!U.ya, V = U.pag || (U.pag = {});
  if (!C.L.length) return `<div class="gr-v"><h2>Todavía no hay lista</h2><p>Armo la compra con lo que se vende por kilo o está en verduras y frutas. Necesito al menos 3 días de ventas de cada producto.</p></div>`;
  const cad = `<div class="gr-op"><span>Compro para</span>${[[1, "1 día"], [2, "2 días"], [3, "3 días"], [7, "Una semana"]].map(([n, t]) => `<button class="gr-b ch ${C.cad === n ? "on" : ""}" data-a="grcad" data-v="${n}" aria-pressed="${C.cad === n}">${t}</button>`).join("")}<button class="gr-b ch go" data-a="grya">${ya ? "Volver a la lista" : "Ya compré: anotar precios"}</button></div>`;
  if (ya) return cad + `<div class="gr-t c-ya"><div class="gr-th"><span>Producto</span><span>Compré</span><span>Pagué en total S/</span><span>Te costó</span><span>Precio nuevo</span></div>${C.L.filter((x) => x.q > 0 || V[x.p.id]).map((x) => { const v = V[x.p.id] || {}; return `<div class="gr-tr" data-id="${x.p.id}"><span><b>${esc(x.p.name)}</b><small>antes ${x.costo ? money(x.costo) : "sin costo"} · lo vendes a ${money(x.p.price)}</small></span><span><input class="num" data-gq="${x.p.id}" value="${esc(v.q ?? String(x.q))}" inputmode="decimal" aria-label="Compré de ${esc(x.p.name)}" autocomplete="off"><em>${geUn(x.p)}</em></span><span><input class="num" data-gp="${x.p.id}" value="${esc(v.t ?? "")}" inputmode="decimal" placeholder="0.00" aria-label="Pagué por ${esc(x.p.name)}" autocomplete="off"></span><span class="num gr-cu"></span><span class="gr-nu"></span></div>`; }).join("")}</div><div class="gr-pie"><p id="grpt"></p><button class="gr-b ok" data-a="grcpok">Guardar costos y precios</button></div>`;
  return cad + `<div class="gr-t"><div class="gr-th"><span>Producto</span><span>Se vendería</span><span>Te queda</span><span>Comprar</span><span>Más o menos S/</span></div>${C.L.map((x) => `<div class="gr-tr ${x.q > 0 ? "" : "cero"}" data-id="${x.p.id}"><span><b>${esc(x.p.name)}</b><small>${x.costo ? `última vez a ${money(x.costo)}` : "sin costo anotado"}</small></span><span class="num">${geNq(x.esp, x.p)}</span><span><input class="num" data-gk="${x.p.id}" value="${esc(qk[x.p.id] ?? (x.p.stock != null ? fmtQ(Math.max(0, x.p.stock)) : ""))}" inputmode="decimal" placeholder="0" aria-label="Te queda de ${esc(x.p.name)}" autocomplete="off"><em>${geUn(x.p)}</em></span><span class="num gr-q"><b>${fmtQ(x.q)}</b> ${geUn(x.p)}</span><span class="num gr-to">${x.costo ? money(x.tot).replace("S/ ", "") : "—"}</span></div>`).join("")}</div>
    <div class="gr-pie"><p>Lleva unos <b class="num" id="grct">${money(C.tot)}</b>${C.sinC ? ` y falta sumar ${C.sinC} sin costo` : ""}. Lo que se vendería más un poco, para que no falte.</p><button class="gr-b" data-a="grprint">Imprimir</button><button class="gr-b ok" data-a="grwa">Mandar por WhatsApp</button></div>`;
}
const grCompraTxt = (C) => `*COMPRA ${C.cad === 1 ? "PARA " + grDia(addD(dkey(), 1)).toUpperCase() : `PARA ${C.cad} DÍAS`}*\n${DB.biz.name}\n\n${C.L.filter((x) => x.q > 0).map((x) => `☐ ${x.p.name}: *${fmtQ(x.q)} ${geUn(x.p)}*${x.costo ? ` (última vez ${money(x.costo)})` : ""}`).join("\n")}\n\nLleva unos ${money(C.tot)}`;
// Al anotar lo pagado: costo por kilo y precio que deja la misma ganancia de antes (se redondea a 10 céntimos).
function grPagado(x, v) { const q = num(v.q ?? String(x.q)), t = num(v.t ?? ""); if (!(q > 0) || !(t > 0)) return null; const c = r2(t / q), m = x.costo && x.p.price > x.costo ? 1 - x.costo / x.p.price : 0.28, pr = geR10(c / (1 - m)); return { q, t, c, m, pr, cambia: Math.abs(pr - x.p.price) >= 0.1 - 1e-9 }; }
function grYaUpd() {
  const C = geCompra(), V = grUI().pag || {}; let s = 0, n = 0;
  $$(".c-ya .gr-tr").forEach((r) => { const x = C.L.find((y) => y.p.id === r.dataset.id), g = x && grPagado(x, V[x.p.id] || {}), cu = $(".gr-cu", r), nu = $(".gr-nu", r); if (g) { s += g.t; n++; } const sub = g && x.costo ? g.c - x.costo : 0; cu.innerHTML = g ? `${money(g.c)}${Math.abs(sub) >= 0.01 ? `<small class="${sub > 0 ? "su" : "ba"}">${sub > 0 ? "subió" : "bajó"} ${money(Math.abs(sub))}</small>` : ""}` : ""; const h = !g ? "" : g.cambia ? `<label><input type="checkbox" data-gn="${x.p.id}" ${(V[x.p.id] || {}).no ? "" : "checked"}> <b class="num">${money(g.pr)}</b></label>` : "<small>déjalo igual</small>"; if (nu._h !== h) { nu._h = h; nu.innerHTML = h; } });
  const e = $("#grpt"); if (e) e.innerHTML = n ? `Gastaste <b class="num">${money(r2(s))}</b> en ${n} ${n === 1 ? "producto" : "productos"}. El precio nuevo deja la misma ganancia de antes.` : "Escribe cuánto pagaste por cada cosa. Lo que dejes vacío no cambia.";
}
/* pronóstico */
function grPron(F) {
  const L = F.T.L, hz = F.horas.filter((h) => h.t >= 0.5), e = F.m, G = F.G;
  const top = [...G.P.values()].map((x) => ({ p: prod(x.id), q: geEspera(x.q, G, F.m.w, G.D, F.wf) * geFactor(F.m.k) })).filter((x) => x.p && x.p.on !== false && !x.p.mk).map((x) => Object.assign(x, { v: x.q * x.p.price })).sort((a, b) => b.v - a.v).slice(0, 10);
  const maxH = hz.reduce((a, h) => (h.t > a.t ? h : a), hz[0] || { h: 0, t: 0 });
  return `<div class="gr-p2"><section class="gr-s"><h2>Los próximos 7 días</h2>${grBarras(F.dias.map((d) => d.v), F.dias.map((d) => `${grDia(d.k)}: unos ${geM0((d.v))} (entre ${geM0((d.lo))} y ${geM0((d.hi))})${d.f ? " · " + d.f : ""}`), { cla: () => "f", pie: F.dias.flatMap((d, i) => [[i, fmtDate(d.k).slice(0, 3)], [i, nf0(d.v), 1]]) })}<p class="gr-n">${e.f ? `<b>${esc(e.f)}.</b> ` : ""}Mañana, lo más probable es entre <b class="num">${geM0((e.lo))}</b> y <b class="num">${geM0((e.hi))}</b>.${geFactor(e.k) !== 1 ? ` Ya cuenta tu respuesta (${geFactor(e.k) === 0 ? "no abren" : Math.round((geFactor(e.k) - 1) * 100) + " % más"}). <button class="gr-a" data-a="grfieno" data-k="${e.k}">Cambiar</button>` : ""}</p></section>
    <section class="gr-s"><h2>¿Le atino? Los últimos ${L.length} días</h2>${L.length >= 7 ? grBarras(L.map((x) => x.real), L.map((x) => `${grDia(x.k)}: dije ${geM0((x.esp))}, se vendió ${geM0((x.real))}`), { linea: L.map((x) => x.esp), pie: [[0, dmy(L[0].k).slice(0, 5)], [L.length - 1, dmy(L[L.length - 1].k).slice(0, 5)]] }) + `<p class="gr-le"><i class="re"></i>Lo que se vendió<i class="es"></i>Lo que yo habría dicho el día antes</p><p class="gr-n">Acierto de <b class="num">${Math.round(F.T.acierto * 100)} %</b>, probado con días que ya pasaron y sin mirar la respuesta.</p>` : `<p class="gr-n">Necesito unas 3 semanas de ventas para probarme.</p>`}</section>
    <section class="gr-s"><h2>Clientes por hora, mañana</h2>${hz.length ? grBarras(hz.map((h) => h.t), hz.map((h) => `${geHora(h.h)}: unos ${Math.round(h.t)} clientes`), { cla: (i) => (hz[i].h === maxH.h ? "" : "f"), pie: hz.flatMap((h, i) => (i % 3 === 0 ? [[i, geHora(h.h).replace(/ ([ap])\. m\./, "$1")]] : [])).concat([[hz.indexOf(maxH), String(Math.round(maxH.t)), 1]]) }) : ""}<p class="gr-n">La hora más fuerte: <b>${geHora(maxH.h)}</b>, con unos ${Math.round(maxH.t)} clientes.</p></section>
    <section class="gr-s"><h2>Lo que más se vendería mañana</h2><div class="gr-t c-top">${top.map((x) => `<div class="gr-tr"><span><b>${esc(x.p.name)}</b></span><span class="num">${geNq(x.q, x.p)}</span><span class="num">${geM0((x.v))}</span></div>`).join("")}</div></section></div>`;
}
const nf0 = (x) => Math.round(x).toLocaleString("en-US");
/* resultados */
function grEstado(e, G) {
  if (e.st === "no") return ["—", "Dijiste que no"]; if (e.st === "luego") return ["—", "Para mañana"]; if (e.des) return ["—", "Deshecho"];
  if (e.fin) return [`${e.fin.g >= 0 ? "+" : "−"}${money(Math.abs(e.fin.g))}`, e.fin.v ? "No funcionó: volvió al precio de antes" : e.fin.g >= 0 ? "Funcionó y se quedó" : "Se quedó igual", e.fin.g >= 0 ? "ok" : "ma"];
  if (!e.mide) return ["—", "Hecho"]; const R = geResultado(e, G); if (!R) return ["—", "El producto ya no está"]; return [R.n ? `${R.gan >= 0 ? "+" : "−"}${money(Math.abs(R.gan))}` : "—", `Midiendo: día ${R.n} de ${GE_PRUEBA}`, ""];
}
function grRes(G) {
  const L = DB.ger.filter((e) => e.st !== "luego").sort((a, b) => b.t - a.t).slice(0, 80); if (!L.length) return `<div class="gr-v"><h2>Todavía no has decidido nada</h2><p>Cuando apruebes un cambio de precio o una oferta, aquí te cuento cuánto ganaste o perdiste con eso, medido 7 días.</p></div>`;
  return `<div class="gr-t c-re"><div class="gr-th"><span>Decisión</span><span>Quién</span><span>Ganaste con eso</span><span>Cómo va</span><span></span></div>${L.map((e) => { const [g, t, c] = grEstado(e, G), des = e.st === "si" && !e.des && !e.fin && (e.de != null || e.of); return `<div class="gr-tr ${e.pid ? "" : "tx"}"><span><b>${esc(e.nom)}</b><small>${dmy(e.d).slice(0, 5)}${e.de != null && e.a != null ? ` · ${money(e.de)} → ${money(e.a)}` : ""}</small></span><span>${esc(e.un || "")}</span><span class="num ${c || ""}">${g}</span><span>${t}</span><span>${des ? `<button class="gr-b ch" data-a="grdes" data-id="${esc(e.id)}">Deshacer</button>` : ""}</span></div>`; }).join("")}</div>`;
}
const grGanado = (G) => r2(DB.ger.reduce((a, e) => a + (e.st === "si" && e.fin && !e.fin.v ? e.fin.g : 0), 0));
VIEWS.ger = function viewGer(v) {
  const U = grUI(), G = geDatos();
  if (G.n < 7) { v.innerHTML = `<div class="gr"><div class="ph"><h1>Luis, gerente</h1></div><div class="gr-v"><h2>Estoy aprendiendo de tu tienda</h2><p>Llevo ${G.n} ${G.n === 1 ? "día" : "días"} de ventas. Con 7 días empiezo a darte consejos y con 3 semanas ya puedo decirte cuánto le atino.</p></div></div>`; return; }
  const F = gePronostico(G), n = grLista(G, F).length, gan = grGanado(G), cuerpo = U.tab === "compra" ? grCompra(G) : U.tab === "pron" ? grPron(F) : U.tab === "res" ? grRes(G) : grDec(G, F);
  ui.geN = { k: dkey(), n };
  v.innerHTML = `<div class="gr"><div class="ph"><h1>Luis, gerente</h1><span class="gr-su">Estudié ${nf0(geSuma(G.tk))} ventas de ${Math.round((G.D - G.pri) / 7)} semanas</span><button class="btn sm sec" data-a="grvoz">Escuchar</button></div>
    <div class="seg tabs2" role="tablist">${GR_TABS.map(([k, t]) => `<button role="tab" aria-selected="${U.tab === k}" class="${U.tab === k ? "on" : ""}" data-a="grtab" data-t="${k}">${t}${k === "dec" && n ? ` <em class="gr-nn">${n}</em>` : ""}</button>`).join("")}</div>
    <div class="pvsum gr-sum"><div class="card pvs"><small>Mañana se vendería</small><b class="num">${geM0((F.m.v))}</b></div><div class="card pvs"><small>Le atino en</small><b class="num">${F.T.acierto == null ? "aún no sé" : Math.round(F.T.acierto * 100) + " %"}</b></div><div class="card pvs ${n ? "big" : ""}"><small>Por decidir</small><b class="num">${n}</b></div><div class="card pvs"><small>Ganado con Luis</small><b class="num">${money(gan)}</b></div></div>
    <div class="gr-c t-${U.tab}">${cuerpo}</div></div>`;
  if (U.tab === "compra" && U.ya) grYaUpd();
};

/* ---------- 8 · acciones ---------- */
function geGuarda(e) { DB.ger = DB.ger.filter((x) => x.id !== e.id); const u = me(); DB.ger.push(Object.assign({ t: Date.now(), d: dkey(), u: u ? u.id : "", un: u ? u.name : "" }, e)); if (DB.ger.length > 300) DB.ger.splice(0, DB.ger.length - 300); }
const grBusca = (id) => { const G = geDatos(); return grLista(G, gePronostico(G)).find((d) => d.id === id); };
function grAfiche(v) { const L = vitList(); if (L.length >= VIT_MAX) return ""; const n = Object.assign({ id: vitId(), on: true, kind: "tpl", tone: 0, title: "", sub: "", h: "", price: 0 }, v); L.push(n); return n.id; }
function grAprueba(d) {
  const x = d.act, p = x.pid ? prod(x.pid) : null, e = { id: d.id, k: d.k, st: "si", nom: d.t }, dice = [];
  if (d.k === "fin") { const o = DB.ger.find((y) => y.id === x.fin), R = o && geResultado(o); if (!o) return; o.fin = { t: Date.now(), g: R ? R.gan : 0, v: x.precio != null ? 1 : 0 }; if (x.precio != null && p) { const de = p.price; if (o.of) delete p.oferta; else p.price = x.precio; log("Cambio de precio", `${p.name}: ${money(de)} → ${money(x.precio)} (Luis, no funcionó)`); } save(); render(); return toast(x.precio != null ? `${o.nom}: volvió como antes` : "Listo, se queda así"); }
  if (p) { e.pid = p.id; e.nom = p.name; }
  if (x.precio != null && p) { e.de = p.price; e.a = x.precio; p.price = x.precio; log("Cambio de precio", `${p.name}: ${money(e.de)} → ${money(x.precio)} (Luis)`); dice.push(`${p.name} ahora cuesta ${money(x.precio)}`); }
  if (x.oferta && p) { e.de = p.price; e.a = x.oferta; e.of = 1; p.oferta = { p: x.oferta, hasta: x.hasta || "" }; log("Precio de oferta", `${p.name}: ${money(x.oferta)}${x.hasta ? " hasta " + dmy(x.hasta) : ""} (Luis)`); dice.push(`${p.name} está en oferta a ${money(x.oferta)}`); }
  if (x.afiche && p) { e.vit = grAfiche({ tpl: "oferta", st: "super", pid: p.id, price: x.oferta || 0, h: x.hasta || "" }); if (e.vit) dice.push("puse el afiche"); }
  if (x.lista) { e.vit = grAfiche({ tpl: "lista", st: "super", title: "Llévalos juntos", h: x.hasta || "", rows: x.lista.map((id) => { const q = prod(id); return { pid: id, name: q ? q.name : "", price: 0 }; }) }); dice.push(e.vit ? "Puse el afiche en la vitrina" : "La vitrina está llena: borra un afiche y vuelve a probar"); }
  if (x.costos) { let n = 0; $$("[data-gc]").forEach((i) => { const q = prod(i.dataset.gc), c = num(i.value); if (q && c > 0) { q.cost = r2(c); n++; } }); if (!n) return toast("Escribe al menos un costo"); log("Costos anotados", `${n} ${n === 1 ? "producto" : "productos"} (Luis)`); dice.push(`Guardé ${n} ${n === 1 ? "costo" : "costos"}`); e.st = "hecho"; }
  if (x.mide && p) { e.mide = 1; e.b = geBase(p.id); }
  geGuarda(e); log("Decisión aprobada", d.t); save(); geMemo = null; grUI().sel = "";
  if (x.ir) return go(x.ir); render(); toast(dice.length ? dice.join(" y ") + "." : "Anotado");
}
act({
  grtab: (el) => { grUI().tab = el.dataset.t; render(); },
  grsel: (el) => { grUI().sel = el.dataset.id; render(); },
  grsi: (el) => { const d = grBusca(el.dataset.id); if (!d) return render(); const x = d.act, ok = () => grAprueba(d); need("gerente", () => (x.precio != null || x.oferta || x.costos ? need("precios", ok, "Cambiar precios") : x.lista ? need("ajustes", ok, "Cambiar la vitrina") : ok()), "Aprobar decisiones"); },
  grno: (el) => { const d = grBusca(el.dataset.id); if (!d) return render(); need("gerente", () => { geGuarda({ id: d.id, k: d.k, st: "no", hasta: addD(dkey(), 30), nom: d.t }); save(); grUI().sel = ""; render(); toast("Está bien. No te lo vuelvo a proponer en 30 días."); }); },
  grlu: (el) => { const d = grBusca(el.dataset.id); if (!d) return render(); geGuarda({ id: d.id, k: d.k, st: "luego", hasta: addD(dkey(), 1), nom: d.t }); save(); grUI().sel = ""; render(); toast("Mañana te lo recuerdo"); },
  grfie: (el) => need("gerente", () => { geCfgPon("esp", Object.assign({}, geCfg().esp, { [el.dataset.k]: +el.dataset.v })); save(); grUI().sel = ""; render(); toast("Gracias. Ya ajusté el pronóstico y la compra."); }),
  grfieno: (el) => { const e = Object.assign({}, geCfg().esp); delete e[el.dataset.k]; geCfgPon("esp", e); save(); grUI().tab = "dec"; grUI().sel = "fiesta:" + el.dataset.k; render(); },
  grcad: (el) => { geCfgPon("cad", +el.dataset.v); save(); render(); },
  grya: () => { const U = grUI(); U.ya = !U.ya; render(); },
  grwa: () => window.open("https://wa.me/?text=" + encodeURIComponent(grCompraTxt(geCompra())), "_blank", "noopener"),
  grprint: () => { const C = geCompra(); printHtml(`<h3>${esc(DB.biz.name)}</h3><div class="c doc"><b>COMPRA</b></div><div class="c">${C.cad === 1 ? grDia(addD(dkey(), 1)) : `Para ${C.cad} días`}</div><hr>${C.L.filter((x) => x.q > 0).map((x) => `<div class="l"><span>[ ] ${esc(x.p.name)}</span><span>${fmtQ(x.q)} ${geUn(x.p)}</span></div>`).join("")}<hr><div class="l"><span>Lleva unos</span><span>${money(C.tot)}</span></div>`); },
  grcpok: () => need("precios", () => {
    const C = geCompra(), V = grUI().pag || {}; let n = 0, c = 0; C.L.forEach((x) => { const v = V[x.p.id] || {}, g = grPagado(x, v); if (!g) return; n++; x.p.cost = g.c; if (x.p.stock != null) stockAdd(x.p, g.q, "ingreso", "Compra del mercado"); if (g.cambia && !v.no) { log("Cambio de precio", `${x.p.name}: ${money(x.p.price)} → ${money(g.pr)} (Luis, compra)`); x.p.price = g.pr; c++; } });
    if (!n) return toast("Escribe cuánto pagaste por al menos un producto"); log("Compra del mercado", `${n} ${n === 1 ? "producto" : "productos"}, ${c} ${c === 1 ? "precio nuevo" : "precios nuevos"}`); grUI().pag = {}; grUI().ya = false; save(); render(); toast(`Guardé ${n} ${n === 1 ? "costo" : "costos"} y cambié ${c} ${c === 1 ? "precio" : "precios"}.`);
  }, "Cambiar precios"),
  grdes: (el) => need("precios", () => { const e = DB.ger.find((x) => x.id === el.dataset.id), p = e && prod(e.pid); if (!e || !p) return; if (e.of) delete p.oferta; else if (e.de != null) { log("Cambio de precio", `${p.name}: ${money(p.price)} → ${money(e.de)} (deshecho)`); p.price = e.de; } if (e.vit && Array.isArray(DB.cfg.vits)) DB.cfg.vits = DB.cfg.vits.filter((v) => v.id !== e.vit); e.des = 1; e.mide = 0; save(); render(); toast(`${p.name} volvió como estaba`); }, "Cambiar precios"),
  grvoz: () => {
    const S = window.speechSynthesis; if (!S) return toast("Este equipo no puede hablar"); if (S.speaking) return S.cancel();
    const G = geDatos(), F = gePronostico(G), L = grLista(G, F), sol = (x) => Math.round(x).toLocaleString("en-US") + " soles", h = new Date().getHours();
    const u = new SpeechSynthesisUtterance(`${h < 12 ? "Buenos días" : h < 19 ? "Buenas tardes" : "Buenas noches"}. Soy Luis. Mañana ${F_TBW.format(pk(F.m.k))} se venderían unos ${sol(F.m.v)}. ${L.length ? `Tengo ${L.length} ${L.length === 1 ? "cosa" : "cosas"} para que decidas. La primera: ${L[0].t.replace(/S\/ ?([\d.,]+)/g, "$1 soles")}.` : "No hay nada que decidir hoy."}`); u.lang = "es-PE"; const vz = S.getVoices(); u.voice = vz.find((x) => /es[-_]PE/i.test(x.lang)) || vz.find((x) => /es[-_](MX|US|419|CO)/i.test(x.lang)) || vz.find((x) => /^es/i.test(x.lang)) || null; u.rate = 1.02; S.speak(u);
  }
});
document.addEventListener("input", (e) => {
  const t = e.target, D = t.dataset; if (!D || ui.tab !== "ger") return;
  if (D.gk) { const c = geCfg(), q = c.quedaK === dkey() ? Object.assign({}, c.queda) : {}; q[D.gk] = t.value; DB.cfg.ger = Object.assign({}, c, { queda: q, quedaK: dkey() }); clearTimeout(grUI().tq); grUI().tq = setTimeout(save, 400); const C = geCompra(), x = C.L.find((y) => y.p.id === D.gk), r = t.closest(".gr-tr"); if (x && r) { $(".gr-q b", r).textContent = fmtQ(x.q); $(".gr-to", r).textContent = x.costo ? money(x.tot).replace("S/ ", "") : "—"; r.classList.toggle("cero", !(x.q > 0)); } const g = $("#grct"); if (g) g.textContent = money(C.tot); }
  else if (D.gq || D.gp) { const id = D.gq || D.gp, V = grUI().pag; (V[id] = V[id] || {})[D.gq ? "q" : "t"] = t.value; grYaUpd(); }
  else if (D.gn) { const V = grUI().pag; (V[D.gn] = V[D.gn] || {}).no = !t.checked; }
});

// Cuántas decisiones esperan (el número al lado de «Gerente» en el MENÚ). Se cuenta una vez al día, cuando la caja está tranquila.
const geCuantas = () => (ui.geN && ui.geN.k === dkey() ? ui.geN.n : 0);
function geCuenta() { try { if (!can("gerente") || modalOpen()) return; const G = geDatos(); ui.geN = { k: dkey(), n: G.n < 7 ? 0 : grLista(G, gePronostico(G)).length }; } catch (e) {} }
setTimeout(function luego() { const f = () => { if (!geCuantas() && ui.geDia !== dkey()) { ui.geDia = dkey(); geCuenta(); } }; window.requestIdleCallback ? requestIdleCallback(f, { timeout: 60000 }) : f(); setTimeout(luego, 36e5); }, 45000);
