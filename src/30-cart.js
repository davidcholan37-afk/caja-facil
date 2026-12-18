/* ===================== 30 · TICKET: líneas, presentaciones, totales con IGV, mesas y preventas ===================== */
const lineKey = (id, pres) => id + (pres ? ":" + pres : "");
// Cobro por monto (pollo «54*00» = 54 × S/ 0.10, pedido de David, 9 dic 2026): p.mk = {pk: precio del kilo, ck: costo del kilo}.
const mkCost = (p) => r4((p.price || 0) * p.mk.ck / p.mk.pk);
// Ventas de antes de «¿Lo cobras por monto?» (pollo «54*00», 9 dic 2026): si el producto trae p.mk.fix = "AAAA-MM-DD",
// sus líneas vendidas desde ese día pasan a tener el costo real (precio de la línea × costo del kilo ÷ precio del kilo),
// así Reportes y «Mis números» dan la ganancia de verdad. Se hace una sola vez (p.mk.fixOk) y queda en la Bitácora.
function mkFix() {
  if (REM) return 0;
  const ps = DB.products.filter((p) => p.mk && p.mk.pk > 0 && p.mk.ck >= 0 && p.mk.fix && p.mk.fixOk !== p.mk.fix);
  if (!ps.length) return 0;
  const by = new Map(ps.map((p) => [p.id, p])), days = new Set();
  let n = 0;
  DB.sales.forEach((s) => (s.items || []).forEach((i) => {
    const p = !i.quick && !i.pres ? by.get(i.id) : null;
    if (!p || !(s.date >= p.mk.fix)) return;
    const c = r4((+i.price || 0) * p.mk.ck / p.mk.pk);
    if (i.cost !== c) { i.cost = c; n++; days.add(s.date); }
  }));
  ps.forEach((p) => { p.mk.fixOk = p.mk.fix; });
  if (n) log("Costo corregido", `${ps.map((p) => p.name).join(", ")}: ${n} línea${n === 1 ? "" : "s"} vendida${n === 1 ? "" : "s"} desde el ${ps.map((p) => p.mk.fix.split("-").reverse().join("/")).join(", ")}`);
  save(...days);
  return n;
}
const costOf = (p) => (p.mk && p.mk.pk > 0 ? mkCost(p) : p.recipe && p.recipe.length && !(p.cost > 0) ? r2(p.recipe.reduce((a, rc) => { const i = prod(rc.id); return a + (i ? (i.cost || 0) * rc.qty : 0); }, 0)) : p.cost || 0);
// Precio por mayor: desde cierta cantidad, cada unidad cuesta menos (solo producto sin presentación y sin precio cambiado a mano).
const mayorOf = (p, qty) => (p && p.mayor && p.mayor.q > 0 && p.mayor.p > 0 && qty >= p.mayor.q ? p.mayor.p : null);
// Precio de oferta: p.oferta = {p, hasta}; vale hasta el día «hasta» (inclusive); sin fecha vale siempre.
const ofertaOf = (p) => (p && p.oferta && p.oferta.p > 0 && (!p.oferta.hasta || dkey() <= p.oferta.hasta) ? p.oferta.p : null);
function resolveLine(l) {
  if (l.quick) return { name: l.name, price: l.price, base: l.price, cost: 0, stock: null, quick: true, unit: "u", code: "", f: 1, igv: true, p: null };
  const p = prod(l.id); if (!p) return null;
  const ps = l.pres ? (p.pres || []).find((x) => x.id === l.pres) : null;
  if (l.pres && !ps) return null;
  const base = ps ? ps.price : p.price, my0 = !ps && l.pr == null ? mayorOf(p, l.qty) : null, of = !ps && l.pr == null ? ofertaOf(p) : null, my = of != null && (my0 == null || of <= my0) ? of : my0, tn = my != null && my === of ? "oferta" : "mayor";
  return { p, ps, name: ps ? `${p.name} (${ps.name})` : p.name, price: l.pr != null ? l.pr : my != null ? my : base, tier: my != null, tn, base, cost: (p.mk && p.mk.pk > 0 ? r4 : r2)(costOf(p) * (ps ? ps.f : 1)), stock: p.stock, unit: ps ? "u" : p.unit, code: ps ? ps.code : p.code, f: ps ? ps.f : 1, igv: p.igv !== false, quick: false };
}
// «Lleva 3 por S/ 1» (David, 17 dic 2026: «a todas las Doña Gusta de 40 céntimos… que sea 3 x 1 sol», mezclando sabores):
// p.pack = {q: 3, p: 1, g: "grupo"}. Los productos con el mismo g (y la misma promo) se juntan; sin g, solo el mismo producto.
// Cada q unidades del grupo cuestan p y las que sobran van a su precio de siempre (4 = S/ 1.40). Se arma con las más caras primero
// y solo si la promo sale más barata (una oferta menor no sube). No cuentan presentaciones, kilos ni precio cambiado a mano.
// Para no tocar cómo se guardan las ventas (precio × cantidad), a cada línea se le pone el precio que le toca: los céntimos del
// grupo se reparten para que sumen justo (3 sabores distintos: 0.34 + 0.33 + 0.33 = 1.00).
const packOf = (p) => (p && p.pack && p.pack.q >= 2 && p.pack.p > 0 && p.unit !== "kg" ? p.pack : null);
function packApply(lines) {
  const gs = new Map();
  lines.forEach((x) => {
    const k = !x.r.quick && !x.r.ps && x.l.pr == null ? packOf(x.r.p) : null; if (!k) return;
    const key = `${k.g || "p:" + x.r.p.id}|${k.q}|${k.p}`;
    if (!gs.has(key)) gs.set(key, []); gs.get(key).push(x);
  });
  gs.forEach((xs) => {
    // Se cuenta por línea, sin armar una entrada por unidad (Codex, PR #14: un código de barras escrito como cantidad
    // trababa la caja). Unidades enteras ordenadas de la más cara a la más barata; el grupo k son las posiciones [kq, (k+1)q).
    const { q, p } = packOf(xs[0].r.p);
    const ord = xs.map((x, i) => i).sort((a, b) => xs[b].r.price - xs[a].r.price || a - b);
    const cnt = xs.map((x) => Math.max(0, Math.floor(x.l.qty + 1e-9))), U = cnt.reduce((a, b) => a + b, 0);
    const sumAt = (a, b) => { let s = 0, pos = 0; for (const i of ord) { const lo = Math.max(a, pos), hi = Math.min(b, pos + cnt[i]); if (hi > lo) s += (hi - lo) * xs[i].r.price; pos += cnt[i]; if (pos >= b) break; } return s; };
    // Los grupos van de más caro a más barato: se busca el último que todavía sale más caro que la promo.
    let lo = 0, hi = Math.floor(U / q);
    while (lo < hi) { const m = Math.ceil((lo + hi) / 2); if (sumAt((m - 1) * q, m * q) > p + 1e-9) lo = m; else hi = m - 1; }
    const G = lo; if (!G) return;
    const n = xs.map(() => 0); let pos = 0;
    for (const i of ord) { n[i] = Math.max(0, Math.min(cnt[i], G * q - pos)); pos += cnt[i]; }
    const cents = Math.round(G * p * 100), N = G * q, sh = n.map((k) => Math.floor((cents * k) / N));
    let rest = cents - sh.reduce((a, b) => a + b, 0);
    n.map((k, i) => [(cents * k) / N - sh[i], i]).filter(([, i]) => n[i]).sort((a, b) => b[0] - a[0] || a[1] - b[1]).forEach(([, i]) => { if (rest > 0) { sh[i]++; rest--; } });
    xs.forEach(({ l, r }, i) => {
      if (!n[i]) return;
      r.price = (sh[i] / 100 + r2((l.qty - n[i]) * r.price)) / l.qty; r.tier = true; r.tn = "pack"; r.pk = { q, p };
    });
  });
  return lines;
}
// Lo que dice una línea con precio especial: «oferta», «promo» (lleva 3 por S/ 1) o «mayor».
const tierTag = (r) => (r.tn === "oferta" ? "oferta" : r.tn === "pack" ? "promo" : "mayor");
const tierName = (r) => (r.tn === "oferta" ? "Oferta" : r.tn === "pack" ? `${fmtQ(r.pk.q)} x ${money(r.pk.p)}` : "Por mayor");
const linesOf = (t) => packApply(t.items.map((l) => ({ l, r: resolveLine(l) })).filter((x) => x.r));
const cartLines = () => linesOf(DB.cart);
function totalsOf(t) {
  const lines = linesOf(t);
  const sub = r2(lines.reduce((a, { l, r }) => a + r2(r.price * l.qty), 0));
  const disc = Math.min(Math.max(0, r2(t.disc)), sub);
  // Redondeo automático a los 10 céntimos más cercanos (1.92 → 1.90, 1.95 → 2.00), salvo que se apague en Ajustes › Cobros.
  // red > 0 baja el total; red < 0 lo sube.
  const t0 = r2(sub - disc), red = DB.cfg.redAuto !== false && t0 > 0 ? r2(t0 - redTo(t0)) : 0;
  const total = r2(t0 - red), ratio = sub ? total / sub : 0;
  const gAmt = r2(lines.reduce((a, { l, r }) => a + (r.igv ? r2(r.price * l.qty) : 0), 0) * ratio);
  const rate = DB.cfg.igvOn ? (+DB.cfg.igv || 0) / 100 : 0;
  const gravada = rate ? r2(gAmt / (1 + rate)) : 0, igv = rate ? r2(gAmt - gravada) : 0;
  return { lines, sub, disc, red, total, gravada, igv, exo: rate ? r2(total - gAmt) : 0, count: lines.length };
}
const cartTotals = () => totalsOf(DB.cart);
const redTo = (n) => Math.round(r2(n * 10)) / 10;
const ticketTotal = (t) => totalsOf(t).total;
const unitTxt = (r) => (r.unit === "kg" ? " kg" : "");
// Cuánto de un producto (en unidades base) hay en el ticket, sin contar una línea.
const usedInCart = (pid, exceptKey) => r3(DB.cart.items.filter((i) => i.id === pid && lineKey(i.id, i.pres) !== exceptKey).reduce((a, i) => { const r = resolveLine(i); return a + (r ? i.qty * r.f : 0); }, 0));
function setLine(id, pres, qty, opts = {}) {
  const k = lineKey(id, pres), l = DB.cart.items.find((i) => lineKey(i.id, i.pres) === k);
  const r = resolveLine(l || { id, pres }); if (!r) return false;
  if (qty <= 0) DB.cart.items = DB.cart.items.filter((i) => i !== l);
  else {
    if (!r.quick && r.stock != null && !DB.cfg.negStock) {
      const need = r3(usedInCart(id, k) + qty * r.f);
      if (need > r.stock + 1e-9) { toast(r.stock <= 0 ? "Sin stock: " + r.p.name : `Solo quedan ${fmtQ(r.stock)}${r.p.unit === "kg" ? " kg" : ""} de ${r.p.name}`); beep(false); return false; }
    }
    if (!l || qty > l.qty) { ui.fresh = k; ui.bump = id; }
    if (l) l.qty = r3(qty); else DB.cart.items.push({ id, pres: pres || "", qty: r3(qty) });
    ui.sel = k;
  }
  saveCart(); if (!opts.quiet) beep(true); paintSale(); return true;
}
// Al cobrar se vuelve a revisar el stock de todo el ticket (Codex, 13 dic 2026): con stock 1 y sin «vender sin stock»,
// esa misma unidad podía estar en dos tickets en espera (o el dueño bajó el stock mientras esperaba) y se cobraban los dos.
function stockFalta(t) {
  if (DB.cfg.negStock) return "";
  const need = new Map();
  linesOf(t).forEach(({ l, r }) => { if (r.quick || r.stock == null) return; const o = need.get(l.id) || { r, q: 0 }; o.q = r3(o.q + l.qty * r.f); need.set(l.id, o); });
  for (const { r, q } of need.values()) if (q > r.stock + 1e-9) return r.stock <= 0 ? "Sin stock: " + r.p.name : `Solo quedan ${fmtQ(r.stock)}${r.p.unit === "kg" ? " kg" : ""} de ${r.p.name}`;
  return "";
}
function addToCart(p, qty = 1, pres = "") {
  const l = DB.cart.items.find((i) => lineKey(i.id, i.pres) === lineKey(p.id, pres));
  return setLine(p.id, pres, r3((l ? l.qty : 0) + qty));
}
function changeQty(k, d) {
  const l = DB.cart.items.find((i) => lineKey(i.id, i.pres) === k); if (!l) return;
  const r = resolveLine(l); if (!r) return;
  if (l.quick) { l.qty = Math.max(0, l.qty + d); if (!l.qty) DB.cart.items = DB.cart.items.filter((i) => i !== l); saveCart(); paintSale(); return; }
  setLine(l.id, l.pres, r3(l.qty + d * (r.unit === "kg" ? 0.1 : 1)));
}
function dropCurrentTicket() {
  if (DB.tickets.length > 1) { DB.tickets.splice(DB.cur, 1); DB.cur = Math.max(0, Math.min(DB.cur, DB.tickets.length - 1)); }
  else { DB.tickets = [newTicket(1)]; DB.tseq = 1; DB.cur = 0; }
  ui.sel = null;
}
// Después de cobrar (o guardar una preventa) el ticket cobrado se borra y la caja queda en un ticket NUEVO vacío,
// listo para el siguiente cliente; los «En espera» con productos siguen esperando (se vuelve a ellos con ← →).
// Los vacíos no se acumulan: queda uno solo, y si no hay nada en espera vuelve a «Ticket 1». (David, 24 oct 2026)
function freshTicketAfterSale() {
  DB.tickets.splice(DB.cur, 1); ui.sel = null;
  DB.tickets = DB.tickets.filter((t) => t.items.length || t.mesa || t.prev || t.name);
  if (!DB.tickets.length) { DB.tickets = [newTicket(1)]; DB.tseq = 1; DB.cur = 0; return; }
  DB.tickets.push(newTicket(++DB.tseq)); DB.cur = DB.tickets.length - 1;
}
function tkStep(d) {
  const n = DB.tickets.length; if (n < 2) return;
  DB.cur = (DB.cur + d + n) % n; ui.sel = null; ui.done = null; saveCart(); paintSale(); focusQ();
}
function newTicketNow(extra = {}) {
  DB.tickets.push(Object.assign(newTicket(++DB.tseq), extra)); DB.cur = DB.tickets.length - 1; ui.sel = null; saveCart();
}
const ticketLabel = (t) => t.mesa ? `Mesa ${t.mesa}` : t.prev ? `Preventa ${t.prev}` : t.name || "Ticket " + t.n;

/* ---------- mesas (restaurantes y cuentas abiertas) ---------- */
function openTables() {
  const n = +DB.cfg.tables || 0; if (!n) return toast("Activa las mesas en Ajustes › Venta");
  openModal(`<h2>Mesas</h2><p class="muted" style="margin-bottom:12px">Toca una mesa para abrir o seguir su cuenta.</p><div class="mesas">${Array.from({ length: n }, (_, i) => {
    const m = i + 1, t = DB.tickets.find((x) => x.mesa === m), busy = t && t.items.length;
    const mins = t && t.t0 ? Math.round((Date.now() - t.t0) / 60000) : 0;
    return `<button class="mesa ${busy ? "busy" : ""} ${t && DB.tickets.indexOf(t) === DB.cur ? "on" : ""}" data-a="mesa" data-m="${m}"><b>${m}</b><small>${busy ? money(ticketTotal(t)) : "Libre"}</small>${busy && mins ? `<em>${mins} min</em>` : ""}</button>`;
  }).join("")}</div><div class="btns"><button class="btn sec" data-a="close">Cerrar</button></div>`, "wide");
}
function goTable(m) {
  let i = DB.tickets.findIndex((x) => x.mesa === m);
  if (i < 0) {
    if (!DB.cart.items.length && !DB.cart.mesa && !DB.cart.prev) { Object.assign(DB.cart, { mesa: m, name: "", t0: Date.now() }); i = DB.cur; }
    else { newTicketNow({ mesa: m, t0: Date.now() }); i = DB.cur; }
  }
  DB.cur = i; saveCart(); closeModal(); paintSale(); toast(`Mesa ${m}`);
}

/* ---------- preventas: el vendedor arma el pedido, la caja lo cobra ---------- */
function savePrev() {
  const lines = cartLines(); if (!lines.length) return toast("Agrega productos primero");
  const t = DB.cart, no = ++DB.pseq;
  const pv = { no, t: Date.now(), date: dkey(), u: me().id, un: me().name, items: t.items.map((i) => Object.assign({}, i)), disc: t.disc || 0, client: t.client || "", total: ticketTotal(t), status: "pendiente", sale: 0 };
  DB.prev.push(pv); log("Preventa", `N° ${no} ${money(pv.total)}`);
  freshTicketAfterSale(); save(); paintSale();
  openModal(`<div class="bigok"><span>Preventa guardada</span><b class="num">N° ${no}</b><p>El cliente paga en caja diciendo este número. Total ${money(pv.total)}.</p></div>
    <div class="btns h"><button class="btn sec" data-a="prevprint" data-n="${no}">${svg("print", "bi")}Imprimir</button><button class="btn" data-a="close" data-enter>Seguir vendiendo</button></div>`);
}
function loadPrev(no) {
  const pv = DB.prev.find((x) => x.no === +no);
  if (!pv) { toast(`No existe la preventa N° ${no}`); beep(false); return false; }
  if (pv.status !== "pendiente") { toast(pv.status === "cobrada" ? `La preventa N° ${no} ya fue cobrada` : `La preventa N° ${no} está anulada`); beep(false); return false; }
  const open = DB.tickets.findIndex((x) => x.prev === pv.no);
  if (open >= 0) { DB.cur = open; saveCart(); paintSale(); return true; }
  const data = { prev: pv.no, items: pv.items.map((i) => Object.assign({}, i)), disc: pv.disc, client: pv.client };
  if (!DB.cart.items.length && !DB.cart.mesa && !DB.cart.prev) Object.assign(DB.cart, data); else newTicketNow(data);
  save(); beep(true); paintSale(); toast(`Preventa N° ${no} lista para cobrar`); return true;
}
function prevHtml(pv) {
  const lines = linesOf(pv);
  return `<h3>${esc(DB.biz.name)}</h3><div class="c big">PREVENTA N° ${pv.no}</div><div class="c">${fmtDT(pv.t)} · Vendedor: ${esc(pv.un)}</div><hr>` +
    lines.map(({ l, r }) => `<div class="l"><span>${fmtQ(l.qty)}${unitTxt(r)} x ${esc(r.name)}</span><span>${money(r.price * l.qty)}</span></div>`).join("") +
    `<hr>${pv.disc ? `<div class="l"><span>Descuento</span><span>- ${money(pv.disc)}</span></div>` : ""}<div class="l t"><span>TOTAL</span><span>${money(pv.total)}</span></div><hr><div class="c">Pague en caja indicando el N° ${pv.no}</div>`;
}
act({
  mesas: openTables,
  mesa: (el) => goTable(+el.dataset.m),
  prevsave: savePrev,
  prevprint: (el) => { const pv = DB.prev.find((x) => x.no === +el.dataset.n); if (pv) printHtml(prevHtml(pv)); },
  prevload: () => promptBox({ title: "Cobrar una preventa", label: "Número de preventa", num: true, ph: "Ej: 15", ok: "Buscar", required: "Escribe el número" }, (v) => loadPrev(parseInt(v.replace(/\D/g, ""), 10)))
});
