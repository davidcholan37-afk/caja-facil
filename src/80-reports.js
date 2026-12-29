/* ===================== 80 · REPORTES: ventas, ganancias, cajeros, comprobantes y tiendas ===================== */
const catOfItem = (i) => i.cat || (i.quick ? "" : (prod(i.id) || {}).cat) || "Sin categoría"; // «Monto» (quick) nunca es del catálogo
// Costo de lo devuelto que regresó al stock (Codex, 13 dic 2026): las devoluciones ya bajaban las ventas netas, pero el costo
// seguía contando esos productos y la ganancia salía como pérdida aunque el producto volvió a la tienda. Si no regresó al stock
// (vencido, roto), su costo sí es una pérdida y se queda.
const retCostOf = (s) => r2((s.returns || []).reduce((a, r) => (r.restock ? a + (r.items || []).reduce((b, x) => { const it = s.items[x.i]; return b + (it ? (it.cost || 0) * x.qty : 0); }, 0) : a), 0));
function repSales(from, to, scope) {
  const local = DB.sales.filter((s) => s.date >= from && s.date <= to).map((s) => ({ store: DB.biz.store, sid: DB.biz.sid, date: s.date, t: s.t, total: s.total, ret: retTotal(s), retCost: retCostOf(s), pays: paysOf(s), items: s.items.map((i) => ({ name: i.name, qty: i.qty, price: i.price, cost: i.cost || 0, cat: catOfItem(i), id: i.id, unit: i.unit })), user: s.uname || "", doc: s.doc, igv: s.igv || 0, gravada: s.gravada || 0, void: !!s.void, id: s.id }));
  if (scope !== "todas") return local;
  const remote = [];
  Object.entries(DB.stores).forEach(([sid, st]) => (st.sales || []).forEach((s) => { if (s.date >= from && s.date <= to) remote.push(Object.assign({ store: st.name, sid }, s)); }));
  return local.concat(remote);
}
function aggregate(list) {
  const ok = list.filter((s) => !s.void), A = { n: ok.length, gross: 0, ret: 0, net: 0, cost: 0, by: {}, day: {}, hour: {}, cat: {}, prod: {}, user: {}, doc: {}, store: {}, voids: list.length - ok.length };
  ok.forEach((s) => {
    A.gross = r2(A.gross + s.total); A.ret = r2(A.ret + (s.ret || 0)); A.cost = r2(A.cost - (s.retCost || 0));
    s.pays.forEach((p) => { A.by[p.m] = r2((A.by[p.m] || 0) + p.amt); });
    A.day[s.date] = r2((A.day[s.date] || 0) + s.total - (s.ret || 0));
    const h = new Date(s.t).getHours(); A.hour[h] = r2((A.hour[h] || 0) + s.total);
    const ratio = s.total && s.items.length ? s.total / s.items.reduce((a, i) => a + i.price * i.qty, 0) || 1 : 1;
    s.items.forEach((i) => {
      const amt = r2(i.price * i.qty * ratio), cost = r2((i.cost || 0) * i.qty);
      A.cost = r2(A.cost + cost);
      A.cat[i.cat] = r2((A.cat[i.cat] || 0) + amt);
      const o = A.prod[i.name] || (A.prod[i.name] = { q: 0, m: 0, c: 0, unit: i.unit }); o.q = r3(o.q + i.qty); o.m = r2(o.m + amt); o.c = r2(o.c + cost);
    });
    const u = A.user[s.user || "—"] || (A.user[s.user || "—"] = { n: 0, m: 0 }); u.n++; u.m = r2(u.m + s.total);
    const dt = s.doc ? s.doc.type : "NV", d = A.doc[dt] || (A.doc[dt] = { n: 0, m: 0, igv: 0, grav: 0 }); d.n++; d.m = r2(d.m + s.total); d.igv = r2(d.igv + (s.igv || 0)); d.grav = r2(d.grav + (s.gravada || 0));
    const st = A.store[s.store] || (A.store[s.store] = { n: 0, m: 0 }); st.n++; st.m = r2(st.m + s.total - (s.ret || 0));
  });
  A.net = r2(A.gross - A.ret); A.profit = r2(A.net - A.cost); A.avg = A.n ? r2(A.gross / A.n) : 0;
  return A;
}
// Reportes «por pestañas» (opción A de David, 9 dic 2026): como el reporte «Flash Sales» de Oracle Xstore.
// Arriba el periodo y una franja fija con lo principal; debajo, una pestaña por reporte (Resumen, Por hora, Por producto…).
const RTABS = [["res", "Resumen"], ["hora", "Por hora"], ["prod", "Por producto"], ["cat", "Por categoría"], ["caj", "Por cajero"], ["doc", "Comprobantes e IGV"]];
const rpBar = (v, mx) => `<div class="rpb"><i style="width:${mx ? Math.max(v > 0 ? 1.5 : 0, (v / mx) * 100).toFixed(1) : 0}%"></i></div>`;
const rpCard = (t, sub, body, foot = "") => `<div class="card rpc"><h2>${t}${sub ? `<small>${sub}</small>` : ""}</h2>${body}${foot}</div>`;
const rpHour = (h) => `${h % 12 || 12} ${h < 12 ? "a. m." : "p. m."}`;
VIEWS.rep = function viewReports(v) {
  const [from, to] = rangeKeys(ui.range, ui.from, ui.to), scope = Object.keys(DB.stores).length ? ui.rscope : "local";
  const list = repSales(from, to, scope), A = aggregate(list), costs = can("costos"), ok = list.filter((s) => !s.void);
  const keys = []; for (let k = from; k <= to && keys.length < 62; k = addD(k, 1)) keys.push(k);
  const moves = scope === "local" ? DB.moves.filter((m) => m.date >= from && m.date <= to) : [];
  const mvs = (t) => moves.filter((m) => m.type === t), mv = (t) => r2(mvs(t).reduce((a, m) => a + m.amount, 0));
  const credit = A.by.credito || 0, abonos = mv("abono"), yapeMan = mv("yape");
  const shifts = scope === "local" ? DB.shifts.filter((s) => s.d0 >= from && s.d0 <= to).sort((a, b) => a.t0 - b.t0) : [];
  const prods = Object.entries(A.prod).sort((a, b) => b[1].m - a[1].m), top = prods.slice(0, 12);
  ui.repData = { from, to, A, shifts, scope, top };
  // cuántos pagos por medio y tickets por hora (para las tablas)
  const byN = {}, hN = {}; ok.forEach((s) => { s.pays.forEach((p) => { byN[p.m] = (byN[p.m] || 0) + 1; }); const h = new Date(s.t).getHours(); hN[h] = (hN[h] || 0) + 1; });
  const nRet = ok.filter((s) => s.ret > 0).length, voidAmt = r2(list.filter((s) => s.void).reduce((a, s) => a + s.total, 0)), nCred = ok.filter((s) => s.pays.some((p) => p.m === "credito")).length;
  const net = r2(A.net + yapeMan), mg = A.net ? (A.profit / A.net) * 100 : 0;
  const T = ui.rtab && RTABS.some(([k]) => k === ui.rtab) || (ui.rtab === "tie" && scope === "todas") ? ui.rtab : "res";
  const tabs = RTABS.map(([k, n]) => k === "hora" && keys.length > 1 ? [k, "Por día y hora"] : [k, n]).concat(scope === "todas" ? [["tie", "Por tienda"]] : []);
  const dl = (k) => { const w = PV_DOW[pk(k).getDay()]; return w[0].toUpperCase() + w.slice(1) + " " + dmy(k); }, per = from === to ? dl(from) : `${dmy(from)} – ${dmy(to)}`, perC = from === to ? (from === dkey() ? "hoy" : dmy(from)) : `${dmy(from)} – ${dmy(to)}`;
  const nf = (n) => Number(n).toLocaleString("es-PE");
  // --- pestañas ---
  const medios = () => {
    const ks = Object.keys(A.by).sort((a, b) => (a === "credito") - (b === "credito") || A.by[b] - A.by[a]), tot = r2(ks.reduce((a, k) => a + A.by[k], 0) + yapeMan), mx = Math.max(1, ...ks.map((k) => A.by[k]), yapeMan);
    return rpCard("Medios de pago", perC, ks.length || yapeMan ? `<table class="tbl rpt"><thead><tr><th>Medio</th><th class="r">N.º</th><th class="r">S/</th><th class="r">%</th><th class="rpbc"></th></tr></thead><tbody>
      ${ks.map((k) => `<tr><td><i class="pmi m-${esc(k)}" aria-hidden="true"></i>${esc(METHODS[k] || k)}</td><td class="r num">${nf(byN[k] || 0)}</td><td class="r num">${money(A.by[k])}</td><td class="r num rpp">${tot ? ((A.by[k] / tot) * 100).toFixed(1) : "0.0"} %</td><td class="rpbc">${rpBar(A.by[k], mx)}</td></tr>`).join("")}
      ${yapeMan ? `<tr><td><i class="pmi m-yape" aria-hidden="true"></i>Yape (anotados en Caja)</td><td class="r num">${mvs("yape").length}</td><td class="r num">${money(yapeMan)}</td><td class="r num rpp">${((yapeMan / tot) * 100).toFixed(1)} %</td><td class="rpbc">${rpBar(yapeMan, mx)}</td></tr>` : ""}
      </tbody><tfoot><tr><td>Total</td><td class="r num">${nf(ks.reduce((a, k) => a + (byN[k] || 0), 0) + mvs("yape").length)}</td><td class="r num">${money(tot)}</td><td class="r num">100 %</td><td class="rpbc"></td></tr></tfoot></table>` : `<p class="muted">Sin ventas en este periodo.</p>`);
  };
  const cajeros = () => rpCard("Por cajero", perC, Object.keys(A.user).length ? `<table class="tbl rpt"><thead><tr><th>Cajero</th><th class="r">Tickets</th><th class="r">S/</th><th class="r">Promedio</th></tr></thead><tbody>${Object.entries(A.user).sort((a, b) => b[1].m - a[1].m).map(([u, o]) => `<tr><td>${esc(u)}</td><td class="r num">${nf(o.n)}</td><td class="r num">${money(o.m)}</td><td class="r num">${money(o.m / o.n)}</td></tr>`).join("")}</tbody></table>` : `<p class="muted">Sin datos.</p>`);
  const tiendas = () => rpCard("Por tienda", perC, `<table class="tbl rpt"><thead><tr><th>Tienda</th><th class="r">Ventas</th><th class="r">Neto</th></tr></thead><tbody>${Object.entries(A.store).map(([s, o]) => `<tr><td>${esc(s)}</td><td class="r num">${nf(o.n)}</td><td class="r num">${money(o.m)}</td></tr>`).join("")}</tbody></table>`, `<p class="muted sm rpf">${Object.values(DB.stores).map((s) => `${esc(s.name)}: datos hasta ${s.to ? dmy(s.to) : "—"}`).join(" · ")}</p>`);
  const row = (l, n, m, cls = "") => `<tr class="${cls}"><td>${l}</td><td class="r num">${n}</td><td class="r num">${m}</td></tr>`;
  const pane = {
    res: () => `<div class="cols rpcols"><div class="stack">${rpCard("Resumen de ventas", perC, `<table class="tbl rpt"><thead><tr><th>Concepto</th><th class="r">N.º</th><th class="r">S/</th></tr></thead><tbody>
        ${row("Ventas", nf(A.n), money(A.gross))}${yapeMan ? row("Yapes anotados en Caja", nf(mvs("yape").length), money(yapeMan)) : ""}${row("Devoluciones", nf(nRet), A.ret ? "−" + money(A.ret) : money(0))}
        ${row("Ventas netas", nf(A.n), money(net), "rps")}
        ${costs ? row("Costo de lo vendido", "", A.cost ? "−" + money(A.cost) : money(0)) + row("Ganancia", `${mg.toFixed(1)} %`, money(A.profit), "rpg") : ""}
        ${row("Anuladas", nf(A.voids), money(voidAmt))}${row("Al crédito (fiado)", nf(nCred), money(credit))}${scope === "local" ? row("Cobrado de deudas", nf(mvs("abono").length), money(abonos)) : ""}
      </tbody></table>`, costs && A.n && A.cost === 0 ? `<p class="muted sm rpf">Tus productos no tienen costo: ponle costo en Productos para ver la ganancia.</p>` : "")}</div>
      <div class="stack">${medios()}${cajeros()}${scope === "todas" ? tiendas() : ""}</div></div>`,
    hora: () => {
      const hk = Object.keys(A.hour).map(Number), h0 = Math.min(6, ...hk), h1 = Math.max(22, ...hk), hours = Array.from({ length: h1 - h0 + 1 }, (_, i) => i + h0), maxH = Math.max(1, ...hours.map((h) => A.hour[h] || 0));
      const best = hk.length ? hk.reduce((a, h) => (A.hour[h] > A.hour[a] ? h : a), hk[0]) : null, low = hk.filter((h) => h >= 7 && h <= 21).sort((a, b) => A.hour[a] - A.hour[b])[0];
      const maxD = Math.max(1, ...keys.map((k) => A.day[k] || 0)), bestD = keys.reduce((a, k) => ((A.day[k] || 0) > (A.day[a] || 0) ? k : a), keys[0]);
      const bar = (cls, title, val, h, lab, big) => `<div class="bar rpbar ${cls}" title="${title}"><b class="num">${val > 0 && big ? Math.round(val) : ""}</b><i style="height:${Math.max(2, h)}%"></i><span>${lab}</span></div>`;
      return `${keys.length > 1 ? rpCard("Ventas por día", "S/ · el día más alto en rojo", `<div class="bars rpbars">${keys.map((k) => bar(k === bestD && A.day[k] ? "mx" : k === dkey() ? "t" : "", `${dmy(k)}: ${money(A.day[k] || 0)}`, A.day[k] || 0, ((A.day[k] || 0) / maxD) * 100, keys.length > 10 ? pk(k).getDate() : ["D", "L", "M", "M", "J", "V", "S"][pk(k).getDay()], keys.length <= 16)).join("")}</div>`, A.day[bestD] ? `<p class="muted sm rpf">El mejor día: <b>${fmtDate(bestD)} · ${money(A.day[bestD])}</b>.</p>` : "") : ""}
        ${rpCard("Ventas por hora", keys.length > 1 ? "S/ · suma de todos los días" : "S/ · la hora más alta en rojo", `<div class="bars hours rpbars">${hours.map((h) => bar(h === best && A.hour[h] ? "mx" : "", `${h}:00 · ${money(A.hour[h] || 0)} · ${hN[h] || 0} tickets`, A.hour[h] || 0, ((A.hour[h] || 0) / maxH) * 100, h, true)).join("")}</div>`, best != null ? `<p class="muted sm rpf">La hora más fuerte: <b>${rpHour(best)} · ${money(A.hour[best])}</b> (${nf(hN[best] || 0)} tickets).${low != null && low !== best ? ` La más floja: <b>${rpHour(low)}</b>.` : ""}</p>` : "")}`;
    },
    prod: () => { const l = prods.slice(0, 40), mx = l.length ? l[0][1].m : 1;
      return rpCard("Productos más vendidos", `por monto · ${perC}`, l.length ? `<div class="tablewrap"><table class="tbl rpt rpprod"><thead><tr><th>Producto</th><th class="r">Cant.</th><th class="r">Vendido</th>${costs ? `<th class="r">Ganancia</th>` : ""}<th class="r">%</th><th class="rpbc"></th></tr></thead><tbody>${l.map(([n, o], i) => `<tr><td><span class="rpn num">${i + 1}</span>${esc(n)}</td><td class="r num">${fmtQ(o.q)}${o.unit === "kg" ? " kg" : ""}</td><td class="r num">${money(o.m)}</td>${costs ? `<td class="r num gain">${money(o.m - o.c)}</td>` : ""}<td class="r num rpp">${A.gross ? ((o.m / A.gross) * 100).toFixed(1) : "0.0"} %</td><td class="rpbc">${rpBar(o.m, mx)}</td></tr>`).join("")}</tbody></table></div>`
        : `<p class="muted">Sin ventas en este periodo.</p>`, prods.length > 40 ? `<p class="muted sm rpf">Se muestran los 40 que más vendieron de ${nf(prods.length)}.</p>` : ""); },
    cat: () => { const e = Object.entries(A.cat).sort((a, b) => b[1] - a[1]), tot = e.reduce((a, [, m]) => a + m, 0), mx = e.length ? e[0][1] : 1;
      return rpCard("Por categoría", perC, e.length ? `<table class="tbl rpt"><thead><tr><th>Categoría</th><th class="r">Vendido</th><th class="r">%</th><th class="rpbc"></th></tr></thead><tbody>${e.map(([c, m]) => `<tr><td>${esc(c)}</td><td class="r num">${money(m)}</td><td class="r num rpp">${tot ? ((m / tot) * 100).toFixed(1) : "0.0"} %</td><td class="rpbc">${rpBar(m, mx)}</td></tr>`).join("")}</tbody><tfoot><tr><td>Total</td><td class="r num">${money(tot)}</td><td class="r num">100 %</td><td class="rpbc"></td></tr></tfoot></table>` : `<p class="muted">Sin datos en este periodo.</p>`); },
    caj: () => `${cajeros()}${shifts.length ? rpCard("Liquidaciones por cajero", "toca una para verla", `<div class="tablewrap"><table class="tbl rpt"><thead><tr><th>Cajero</th><th>Fecha</th><th class="r">Esperado</th><th class="r">Contado</th><th class="r">Diferencia</th></tr></thead><tbody>${shifts.map((s) => { const e = s.t1 ? s.expected : shiftSummary(s).expected; return `<tr class="click" data-a="liq" data-id="${s.id}"><td>${esc(s.un)}</td><td class="num">${dmy(s.d0)} ${hhmm(s.t0)}</td><td class="r num">${money(e)}</td><td class="r num">${s.pend ? "sin contar" : s.t1 ? money(s.counted) : "abierta"}</td><td class="r num ${s.diff < 0 ? "loss" : s.diff > 0 ? "gain" : ""}">${cajaContada(s) ? money(s.diff) : ""}</td></tr>`; }).join("")}</tbody></table></div>`) : ""}`,
    doc: () => rpCard("Comprobantes e IGV", perC, `<table class="tbl rpt"><thead><tr><th>Tipo</th><th class="r">Cant.</th><th class="r">Op. gravada</th><th class="r">IGV</th><th class="r">Total</th></tr></thead><tbody>${Object.entries(A.doc).map(([d, o]) => `<tr><td>${DOCS[d] || d}</td><td class="r num">${nf(o.n)}</td><td class="r num">${money(o.grav)}</td><td class="r num">${money(o.igv)}</td><td class="r num">${money(o.m)}</td></tr>`).join("") || `<tr><td colspan="5" class="muted">Sin comprobantes.</td></tr>`}</tbody></table>`, `<p class="muted sm rpf">Útil para tu declaración mensual. Las notas de venta no son comprobantes de pago.</p>`),
    tie: tiendas,
  };
  v.innerHTML = `<div class="ph"><h1>Reportes</h1><div class="row wrap">${costs ? `<a class="btn sec sm" href="numeros/" target="_blank" rel="noopener" data-a="numeros" title="Abre «Mis números»: ¿tu tienda está en azul o en rojo?">Mis números</a>` : ""}<button class="btn sec sm" data-a="repprint">${svg("print", "bi")}Imprimir</button><button class="btn sm" data-a="vcsv">Exportar ventas</button></div></div>
    ${Object.keys(DB.stores).length ? `<div class="seg tabs2"><button class="${scope === "local" ? "on" : ""}" data-a="rscope" data-s="local">Esta tienda</button><button class="${scope === "todas" ? "on" : ""}" data-a="rscope" data-s="todas">Todas las tiendas (${Object.keys(DB.stores).length + 1})</button></div>` : ""}
    <div class="rpper">${rangeBar()}<span class="rpwhen">${per}${scope === "local" && DB.biz.sid ? ` · Caja ${esc(DB.biz.sid)}` : ""}</span></div>
    <div class="kpis rpk ${costs ? "c6" : "c4"}">
      <div class="kpi main"><span>Ventas netas</span><b class="num">${money(net)}</b></div>
      <div class="kpi"><span>Tickets</span><b class="num">${nf(A.n)}</b></div>
      <div class="kpi"><span>Ticket promedio</span><b class="num">${money(A.avg)}</b></div>
      ${costs ? `<div class="kpi gn"><span>Ganancia</span><b class="num">${money(A.profit)}</b></div><div class="kpi"><span>Margen</span><b class="num">${mg.toFixed(1)} %</b></div>` : ""}
      <div class="kpi"><span>Devoluciones</span><b class="num">${money(A.ret)}</b></div></div>
    <div class="seg tabs2 rptabs" role="tablist">${tabs.map(([k, n]) => `<button role="tab" aria-selected="${T === k}" class="${T === k ? "on" : ""}" data-a="rtab" data-t="${k}">${n}</button>`).join("")}</div>
    <div class="rpbody" role="tabpanel">${pane[T]()}</div>`;
};
function reportHtml() {
  const { from, to, A, shifts, top } = ui.repData;
  return `<h2>Reporte de ventas · ${esc(DB.biz.name)}</h2><p>${dmy(from)} al ${dmy(to)} · impreso ${fmtDT(Date.now())} por ${esc(me().name)}</p>
    <table class="tbl"><tbody><tr><td>Ventas netas</td><td class="r"><b>${money(A.net)}</b></td></tr><tr><td>N° de ventas</td><td class="r">${A.n}</td></tr><tr><td>Ticket promedio</td><td class="r">${money(A.avg)}</td></tr>${can("costos") ? `<tr><td>Costo de lo vendido</td><td class="r">${money(A.cost)}</td></tr><tr><td>Ganancia estimada</td><td class="r"><b>${money(A.profit)}</b></td></tr>` : ""}<tr><td>Devoluciones</td><td class="r">${money(A.ret)}</td></tr><tr><td>Anuladas</td><td class="r">${A.voids}</td></tr></tbody></table>
    <h3>Por medio de pago</h3><table class="tbl"><tbody>${Object.entries(A.by).map(([m, a]) => `<tr><td>${METHODS[m] || m}</td><td class="r">${money(a)}</td></tr>`).join("")}</tbody></table>
    <h3>Comprobantes</h3><table class="tbl"><thead><tr><th>Tipo</th><th class="r">Cant.</th><th class="r">Gravada</th><th class="r">IGV</th><th class="r">Total</th></tr></thead><tbody>${Object.entries(A.doc).map(([d, o]) => `<tr><td>${DOCS[d] || d}</td><td class="r">${o.n}</td><td class="r">${money(o.grav)}</td><td class="r">${money(o.igv)}</td><td class="r">${money(o.m)}</td></tr>`).join("")}</tbody></table>
    <h3>Productos más vendidos</h3><table class="tbl"><thead><tr><th>Producto</th><th class="r">Cant.</th><th class="r">Vendido</th></tr></thead><tbody>${top.map(([n, o]) => `<tr><td>${esc(n)}</td><td class="r">${fmtQ(o.q)}</td><td class="r">${money(o.m)}</td></tr>`).join("")}</tbody></table>
    <h3>Por usuario</h3><table class="tbl"><tbody>${Object.entries(A.user).map(([u, o]) => `<tr><td>${esc(u)}</td><td class="r">${o.n} ventas</td><td class="r">${money(o.m)}</td></tr>`).join("")}</tbody></table>
    ${shifts.length ? `<h3>Liquidaciones</h3><table class="tbl"><thead><tr><th>Cajero</th><th>Apertura</th><th class="r">Esperado</th><th class="r">Contado</th><th class="r">Dif.</th></tr></thead><tbody>${shifts.map((s) => `<tr><td>${esc(s.un)}</td><td>${fmtDT(s.t0)}</td><td class="r">${money(s.t1 ? s.expected : shiftSummary(s).expected)}</td><td class="r">${s.pend ? "sin contar" : s.t1 ? money(s.counted) : "abierta"}</td><td class="r">${cajaContada(s) ? money(s.diff) : ""}</td></tr>`).join("")}</tbody></table>` : ""}`;
}
act({
  rscope: (el) => { ui.rscope = el.dataset.s; render(); },
  rtab: (el) => { ui.rtab = el.dataset.t; render(); },
  repprint: () => printHtml(reportHtml(), "rep")
});
