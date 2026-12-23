/* ===================== 75 · TU TIENDA EN 3D: cuánto deja cada mueble, dónde está cada cosa, reponer, marcas, consejos y armar ===================== */
// David, 23 dic 2026: «dame otra idea innovadora pero que sea grande» → «Tu tienda en 3D» → «ok, a ver, hay que intentarlo».
// No necesita stock: todo sale de las ventas (en Don Lucho ningún producto tiene stock). Cada categoría vive en un mueble; un producto suelto
// puede ir en otro (`pl`). Guardado: DB.cfg.t3 = { w, d, ok, m: [{ id, k, n, x, y, r, w, c: [categorías] }], pl: { idProducto: idMueble } };
// DB.cfg.t3rep = { idMueble: hora en que se llenó }; DB.cfg.t3tr = cambios de sitio que se están midiendo; DB.cfg.t3no = consejos con «No».
// Van aparte para que, manejando la caja a distancia, armar la tienda no borre lo que el cajero marcó como repuesto.
const T3_DIAS = 70, T3_PRUEBA = 7;
const t3U = () => ui.t3 || (ui.t3 = { tab: "", sel: "", per: 7, met: "", q: "", pid: "", mar: "" });
const t3L = () => (DB.cfg.t3 && Array.isArray(DB.cfg.t3.m) && DB.cfg.t3.m.length ? DB.cfg.t3 : null);
const t3Cat = (p) => (p && p.cat) || "Sin categoría";
const t3M0 = (x) => "S/ " + (Math.abs(x) < 10 ? r2(x).toFixed(2) : Math.round(x).toLocaleString("en-US"));
const t3Mt = (x) => (x < 1.5 ? "1 metro" : Math.round(x) + " metros");
const t3N = (n, a, b) => `${n} ${n === 1 ? a : b}`;
const t3Q = (q, p) => (p && p.unit === "kg" ? `${fmtQ(Math.round(q * 10) / 10)} kg` : fmtQ(r2(q)));
let t3Ver = 0; // sube con cada cambio del dibujo: rehace lo calculado

/* ---------- 1 · qué mueble le toca a cada producto ---------- */
let t3LgM = null;
function t3Lg() {
  const T = t3L(); if (t3LgM && t3LgM.T === T && t3LgM.v === t3Ver) return t3LgM; const C = new Map(), I = new Map();
  if (T) T.m.forEach((m) => { I.set(m.id, m); (m.c || []).forEach((c) => { if (!C.has(c)) C.set(c, m.id); }); }); return (t3LgM = { T, v: t3Ver, C, I });
}
function t3Lugar(p, cat) { const G = t3Lg(); if (!G.T) return null; const x = p && G.T.pl && G.T.pl[p.id]; return G.I.get(x) || G.I.get(G.C.get(p ? t3Cat(p) : cat || "Sin categoría")) || null; }

/* ---------- 2 · lo que se vendió: una pasada por las ventas de 70 días ---------- */
let t3DtM = null;
function t3Datos(hoy = dkey()) {
  const D = T3_DIAS, desde = addD(hoy, -D); let i0 = DB.sales.length, f = 0, n = 0; while (i0 > 0 && DB.sales[i0 - 1].date >= addD(desde, -3)) { const s = DB.sales[--i0]; n++; f += s.total * 7 + (s.void ? 13.7 : 0) + (s.returns ? s.returns.length * 3.1 : 0); }
  const key = `${hoy}|${n}|${DB.sales.length}|${f.toFixed(2)}`; if (t3DtM && t3DtM.key === key) return t3DtM;
  const idx = new Map(), dias = []; for (let i = 0; i <= D; i++) { const k = addD(desde, i); dias.push(k); idx.set(k, i); }
  const P = new Map(), tot = new Float64Array(D + 1), tk = new Float64Array(D + 1), libre = new Float64Array(D + 1), cest = [];
  for (let j = i0; j < DB.sales.length; j++) {
    const s = DB.sales[j], d = idx.get(s.date); if (d === undefined || s.void) continue; const su = s.items.reduce((a, i) => a + i.price * i.qty, 0), k = su > 0 ? s.total / su : 1, dv = {}; tk[d]++;
    (s.returns || []).forEach((r) => (r.items || []).forEach((x) => { const o = dv[x.i] || (dv[x.i] = { q: 0, c: 0 }); o.q += x.qty; if (r.restock) o.c += x.qty; }));
    const ids = []; s.items.forEach((i, n) => {
      const b = dv[n] || { q: 0, c: 0 }, r = i.price * (i.qty - b.q) * k, c = (+i.cost || 0) * (i.qty - b.c); tot[d] += r; if (i.quick || !i.id) { libre[d] += r; return; }
      let p = P.get(i.id); if (!p) P.set(i.id, (p = { id: i.id, cat: i.cat || "", q: new Float64Array(D + 1), r: new Float64Array(D + 1), g: new Float64Array(D + 1), s: new Float64Array(D + 1), t: new Float64Array(D + 1) }));
      p.q[d] += (i.qty - b.q) * (i.f || 1); p.r[d] += r; if (+i.cost > 0) p.g[d] += r - c; else p.s[d] += r; p.t[d]++; if (!ids.includes(i.id)) ids.push(i.id);
    });
    if (d > D - 30 && ids.length > 1 && ids.length < 30) cest.push(ids);
  }
  return (t3DtM = { key, hoy, D, dias, P, tot, tk, libre, cest });
}
const t3Su = (a, x, y) => { let s = 0; for (let i = Math.max(0, x); i <= y; i++) s += a[i]; return s; };
// Lo que dejó cada mueble en los últimos `per` días (1 = solo hoy).
let t3SmM = new Map();
function t3Suma(per) {
  const G = t3Datos(), k = per + "|" + G.key + "|" + t3Ver + "|" + DBV; if (t3SmM.k0 === k.slice(k.indexOf("|")) && t3SmM.has(per)) return t3SmM.get(per);
  if (t3SmM.k0 !== k.slice(k.indexOf("|"))) { t3SmM = new Map(); t3SmM.k0 = k.slice(k.indexOf("|")); }
  const a = G.D - per + 1, b = G.D, M = new Map(), nv = () => ({ r: 0, g: 0, s: 0, L: [] }), sin = nv(), T = nv();
  G.P.forEach((x) => { const r = t3Su(x.r, a, b), q = t3Su(x.q, a, b); if (!r && !q) return; const p = prod(x.id) || null, m = t3Lugar(p, x.cat), g = t3Su(x.g, a, b), s = t3Su(x.s, a, b); let o = sin; if (m) { o = M.get(m.id); if (!o) M.set(m.id, (o = nv())); } [o, T].forEach((y) => { y.r += r; y.g += g; y.s += s; }); o.L.push({ id: x.id, p, r, g, q, s, t: t3Su(x.t, a, b) }); });
  M.forEach((o) => o.L.sort((x, y) => y.r - x.r)); sin.L.sort((x, y) => y.r - x.r); const R = { M, sin, T, libre: t3Su(G.libre, a, b), dias: G.tk.slice(a, b + 1).filter((x) => x > 0).length }; t3SmM.set(per, R); return R;
}
const t3Val = (o, met) => (o ? (met === "g" ? o.g : o.r) : 0);
// Los productos que se ven dibujados en cada mueble: primero los que más salen.
let t3PrM = null;
function t3Prods(m) {
  const k = t3Ver + "|" + DBV + "|" + dkey(); if (!t3PrM || t3PrM.k !== k) { const S = t3Suma(30), X = new Map(); t3PrM = { k, X }; S.M.forEach((o, id) => X.set(id, o.L.filter((x) => x.p).slice(0, 48).map((x) => x.p)));
    const falta = new Set(); (t3L() || { m: [] }).m.forEach((y) => { if ((X.get(y.id) || []).length < 10) falta.add(y.id); }); if (falta.size) for (const p of DB.products) { if (p.on === false) continue; const y = t3Lugar(p); if (!y || !falta.has(y.id)) continue; let L = X.get(y.id); if (!L) X.set(y.id, (L = [])); if (L.length < 24 && !L.includes(p)) L.push(p); } }
  return t3PrM.X.get(m.id) || [];
}

/* ---------- 3 · la primera tienda, armada sola con las categorías ---------- */
const T3_GR = [
  ["ver", "Verduras y frutas", /verdura|fruta|hortaliza|tuberculo|legumbre/, /^(tomate|cebolla|papa|zanahoria|limon|platano|manzana|palta|lechuga|brocoli|choclo|mandarina|naranja|camote|zapallito|arveja|papaya|mango|pina|uva|fresa|pera|sandia|ajo|aji|pepino|hierbas|pimiento)/],
  ["ref", "Bebidas", /gaseosa|agua|refresco|jugo|nectar|re?h?idrat|energ|bebida|isoton/, /^(gaseosa|agua|jugo)$/],
  ["ref", "Cervezas y licores", /cerveza|licor|vino|\bron\b|pisco|trago/, /^(cerveza|vino|espumante)$/],
  ["ref", "Lácteos y embutidos", /lacteo|leche|yogur|queso|mantequ|embutid|jamon|fiambre|refrigerad/, /^(leche|queso|mantequilla|salchicha|tocino)$/],
  ["con", "Helados y congelados", /helado|congelad|pollo|carne|pescad|ave/, /^(helado|pollo|carne|pescado|cerdo|hielo)$/],
  ["est", "Panadería", /\bpan|pastel|torta|reposter|keke|panader/, /^(pan|pan_frances|keke|torta|croissant|dona)$/],
  ["gon", "Golosinas y galletas", /golosin|dulce|chocolat|caramel|chicle|galleta|snack|piqueo|papita/, /^(chocolate|caramelo|chupetin|galleta|papas_fritas|canchita|mani)$/],
  ["gon", "Limpieza", /limpieza|detergent|lejia|hogar|descartable|plastic|papel/, /^(detergente|esponja|escoba|balde|bolsa|taper|papel)$/],
  ["est", "Cuidado personal", /higiene|aseo|personal|cuidado|bebe|panal|belleza|shampoo|farmacia|medic|cosmet/, /^(shampoo|jabon|cepillo|biberon|medicina|labial)$/],
  ["est", "Librería y bazar", /librer|escolar|bazar|juguete|pila|ferret|mascota|cigarr/, /^(cuaderno|lapiz|pilas|foco|perro|gato|peluche|vela|cigarro)$/],
  ["gon", "Abarrotes", /abarrot|arroz|azucar|aceite|fideo|pasta|menestra|conserva|enlatad|salsa|condiment|especia|sazon|harina|cereal|avena|cafe|infusi|huevo|viver/, /^(arroz|aceite|fideos|conserva|menestra|cereal|sal|cafe|te|frasco|botella|huevo|miel|sopa)$/],
];
// A qué grupo va una categoría: por su nombre y, si no dice nada («GLORIA», «VARIOS»), por lo que son la mayoría de sus productos.
function t3Grupos() {
  const cats = new Map(); for (const p of DB.products) { if (p.on === false) continue; const c = t3Cat(p); let o = cats.get(c); if (!o) cats.set(c, (o = { c, n: 0, v: new Map() })); o.n++; if (o.n <= 60) { const k = imgKey(p), i = T3_GR.findIndex((g) => g[3].test(k)); if (i >= 0) o.v.set(i, (o.v.get(i) || 0) + 1); } }
  const G = T3_GR.map((g) => ({ k: g[0], n: g[1], c: [], t: 0 })), otros = { k: "gon", n: "Varios", c: [], t: 0 };
  cats.forEach((o) => { const nc = norm(o.c); let i = T3_GR.findIndex((g) => g[2].test(nc)); if (i < 0) { let b = 0; o.v.forEach((n, j) => { if (n > b && n >= Math.min(o.n, 60) * 0.4) { b = n; i = j; } }); } const g = i < 0 ? otros : G[i]; g.c.push(o.c); g.t += o.n; });
  return G.concat(otros).filter((g) => g.c.length);
}
const t3Id = () => "t" + uid().slice(-7);
const t3Cabe = (T, m, sin) => { const f = t3Pie(m); return f[0] >= -0.01 && f[1] >= -0.01 && f[2] <= T.w + 0.01 && f[3] <= T.d + 0.01 && !T.m.some((o) => o.id !== m.id && o.id !== sin && t3Toca(f, t3Pie(o))); };
const T3_TAM = [["Chica", 6, 6], ["Mediana", 9, 8], ["Grande", 13, 10]];
function t3Arma(w, d) {
  const T = { w, d, ok: false, m: [], pl: {} }, G = t3Grupos(), pon = (g, k, L) => { for (const [x, y, r, lar] of L) { const m = { id: t3Id(), k, n: g.n, x, y, r, w: lar || T3K[k].w, c: g.c || [] }; if (t3Cabe(T, m)) { T.m.push(m); return m; } } return null; };
  pon({ n: "Entrada" }, "pta", [[w * 0.4, d - 0.35, 2]]); pon({ n: "Caja" }, "caja", [[w - 1.5, d - 1.3, 3, 1.5], [w - 0.5, d - 1.2, 3, 1.4], [w - 0.5, d - 0.7, 3, 1], [w - 0.4, d / 2, 3, 1]]);
  // contra las paredes: el fondo, luego la izquierda y la derecha
  const pared = (k, lar) => { const e = T3K[k].d / 2, L = []; for (let x = 0.1 + lar / 2; x <= w - lar / 2; x += 0.2) L.push([x, e, 0, lar]); for (let y = d - 1.2 - lar / 2; y >= lar / 2 + 1; y -= 0.2) L.push([e, y, 1, lar]); for (let y = 1 + lar / 2; y <= d - 2.4 - lar / 2; y += 0.2) L.push([w - e, y, 3, lar]); return L; };
  const izq = (k, lar) => pared(k, lar).filter((p) => p[2] === 1).concat(pared(k, lar)), hueco = d - 3.9, sobra = [];
  const peso = (g) => Math.max(1, Math.min(1.5, Math.sqrt(g.t / 25))), chica = w * d < 45;
  G.filter((g) => g.k === "ver").forEach((g) => { pon(g, "ver", izq("ver", Math.min(d - 2.6, 2.4 * peso(g) + 0.4))) || sobra.push(g); });
  G.filter((g) => g.k !== "ver" && g.k !== "gon").sort((a, b) => (a.k === "ref" ? 0 : 1) - (b.k === "ref" ? 0 : 1) || b.t - a.t).forEach((g) => { const l = T3K[g.k].w * (chica ? 0.75 : 0.85) * peso(g); pon(g, g.k, pared(g.k, l)) || pon(g, g.k, pared(g.k, T3K[g.k].min)) || sobra.push(g); });
  const cols = []; for (let x = 2.35; x <= w - 1.5; x += 2.05) cols.push(x); if (cols.length && hueco >= 1.2) { const gs = G.filter((g) => g.k === "gon").sort((a, b) => b.t - a.t), cx = (w - (cols[cols.length - 1] - cols[0])) / 2 - cols[0] + 0.25; gs.forEach((g, i) => { const c = cols[i % cols.length] + Math.max(0, Math.min(0.5, cx)); pon(g, "gon", [[c, 1.9 + hueco / 2, 1, hueco], [c, 1.9 + hueco / 2, 1, hueco * 0.8], [c - 0.2, 1.9 + hueco / 2, 1, hueco * 0.7]]) || sobra.push(g); }); } else sobra.push(...G.filter((g) => g.k === "gon"));
  sobra.forEach((g) => { const m = pon(g, "est", pared("est", 1.2)) || T.m.filter((x) => x.c && x.c.length).sort((a, b) => (a.k === "gon" || a.k === "est" ? 0 : 1) - (b.k === "gon" || b.k === "est" ? 0 : 1) || a.c.length - b.c.length)[0]; if (m && !m.c.includes(g.c[0])) { m.c = m.c.concat(g.c); m.n = m.n.length + g.n.length < 24 ? `${m.n} y ${g.n.charAt(0).toLowerCase() + g.n.slice(1)}` : m.n; } });
  T.m.forEach((m) => { m.x = r2(m.x); m.y = r2(m.y); m.w = r2(m.w); }); return T;
}

/* ---------- 4 · caminos, reponer y marcas ---------- */
let t3CaM = new Map();
function t3Desde(m) { const T = t3L(), k = t3Ver + "|" + m.id; if (t3CaM.v !== t3Ver) { t3CaM = new Map(); t3CaM.v = t3Ver; } let F = t3CaM.get(k); if (!F) t3CaM.set(k, (F = t3Campo(T, t3Fren(m)))); return F; }
const t3Caja = () => { const T = t3L(); return T && (T.m.find((m) => m.k === "caja") || T.m.find((m) => m.k === "pta")); };
const t3Hay = (a, b) => t3Ruta(t3Desde(a), t3Fren(b)).m; // metros caminando entre dos muebles
const t3Venden = (T) => T.m.filter((m) => m.k !== "caja" && m.k !== "pta");
// Lo que salió de cada mueble desde la última vez que se llenó (si nunca, desde hoy; como mucho 3 días atrás).
function t3Reponer() {
  const T = t3L(), R = DB.cfg.t3rep || {}, h0 = pk(dkey()).getTime(), lim = h0 - 2 * 864e5, M = new Map(); let min = Infinity;
  t3Venden(T).forEach((m) => { const t = R[m.id] ? Math.max(lim, R[m.id]) : h0; M.set(m.id, { m, t, L: new Map(), u: 0 }); min = Math.min(min, t); });
  for (let j = DB.sales.length - 1; j >= 0; j--) { const s = DB.sales[j]; if (s.t < min) { if (s.date < addD(dkey(), -4)) break; continue; } if (s.void) continue; const dv = {}; (s.returns || []).forEach((r) => (r.items || []).forEach((x) => { if (r.restock) dv[x.i] = (dv[x.i] || 0) + x.qty; }));
    s.items.forEach((i, n) => { if (i.quick || !i.id) return; const p = prod(i.id); if (!p) return; const m = t3Lugar(p), o = m && M.get(m.id); if (!o || s.t <= o.t) return; const q = (i.qty - (dv[n] || 0)) * (i.f || 1); if (q > 0) { o.L.set(p.id, (o.L.get(p.id) || 0) + q); if (p.unit !== "kg") o.u += q; } }); }
  const F = [...M.values()].map((o) => ({ m: o.m, t: o.t, u: Math.round(o.u), L: [...o.L].map(([id, q]) => ({ p: prod(id), q })).sort((a, b) => b.q - a.q) })), con = F.filter((o) => o.L.length), listo = F.filter((o) => !o.L.length && R[o.m.id] >= h0);
  // el orden: siempre al mueble más cercano de donde estás, empezando por la caja
  const ruta = [], cam = []; let de = t3Caja(); const q = con.slice(); while (q.length) { let b = 0, bm = 1e9; if (de) { const K = t3Desde(de); q.forEach((o, i) => { const r = t3Ruta(K, t3Fren(o.m)); if (r.m < bm) { bm = r.m; b = i; o._r = r; } }); } const o = q.splice(b, 1)[0]; if (de && o._r) cam.push(...o._r.L.slice(cam.length ? 1 : 0)); delete o._r; ruta.push(o); de = o.m; } return { ruta, listo, cam };
}
const T3_MAR = [["Inca Kola", /inc?k?a ?[ck]ola/], ["Coca-Cola", /coca[ -]?cola/], ["Sprite", /sprite/], ["Fanta", /\bfanta/], ["Pepsi", /pepsi/], ["Guaraná", /guarana/], ["Big Cola", /big cola/], ["Cielo", /\bcielo\b/], ["San Luis", /san luis/], ["San Mateo", /san mateo/], ["Sporade", /sporade/], ["Gatorade", /gatorade/], ["Powerade", /powerade/], ["Volt", /\bvolt\b/], ["Red Bull", /red ?bull/], ["Monster", /monster/], ["Frugos", /frugos/], ["Pulp", /\bpulp\b/], ["Cifrut", /cifrut/], ["Pilsen", /pilsen/], ["Cristal", /\bcristal\b/], ["Cusqueña", /cusquena/], ["Corona", /\bcorona\b/], ["Heineken", /heineken/],
  ["Gloria", /\bgloria\b/], ["Laive", /laive/], ["Pura Vida", /pura vida/], ["Nestlé", /nestle/], ["Milo", /\bmilo\b/], ["Nescafé", /nescafe/], ["Altomayo", /altomayo/], ["D’Onofrio", /d.?onofrio/], ["Sublime", /sublime/], ["Oreo", /\boreo/], ["Field", /\bfield\b/], ["Costa", /\bcosta\b/], ["Casino", /\bcasino\b/], ["Lay’s", /\blay.?s\b/], ["Doritos", /doritos/], ["Cheetos", /cheetos|chee tos/], ["Chizitos", /chizito/], ["Piqueo Snax", /piqueo/], ["Cuates", /\bcuates\b/], ["Inka Chips", /inka chips/], ["Halls", /\bhalls\b/], ["Trident", /trident/], ["Ambrosoli", /ambrosoli/],
  ["Don Vittorio", /vittorio/], ["Nicolini", /nicolini/], ["Molitalia", /molitalia/], ["Primor", /\bprimor\b/], ["Cocinero", /cocinero/], ["Costeño", /costeno/], ["Paisana", /paisana/], ["Faraón", /faraon/], ["Bimbo", /\bbimbo\b/], ["San Fernando", /san fernando/], ["Otto Kunz", /otto kunz/], ["Braedt", /braedt/], ["Razzeto", /razzeto/], ["Florida", /\bflorida\b/], ["Campomar", /campomar/], ["A-1", /\ba-1\b/], ["Maggi", /maggi/], ["Ajinomoto", /aji-?no-?moto/], ["Doña Gusta", /dona gusta/], ["Sibarita", /sibarita/], ["Alacena", /alacena/],
  ["Ace", /\bace\b/], ["Ariel", /\bariel\b/], ["Bolívar", /\bbolivar\b/], ["Opal", /\bopal\b/], ["Sapolio", /sapolio/], ["Clorox", /clorox/], ["Poett", /poett/], ["Suavitel", /suavitel/], ["Downy", /downy/], ["Elite", /\belite\b/], ["Suave", /\bsuave\b/], ["Noble", /\bnoble\b/], ["Scott", /\bscott\b/], ["Nova", /\bnova\b/], ["Huggies", /huggies/], ["Pampers", /pampers/], ["Babysec", /babysec/], ["Kotex", /kotex/], ["Nosotras", /nosotras/], ["Colgate", /colgate/], ["Kolynos", /kolynos/], ["Dento", /\bdento\b/], ["Head & Shoulders", /head (&|and|y) shoulders|\bh&s\b/], ["Pantene", /pantene/], ["Sedal", /\bsedal\b/], ["Savital", /savital/], ["Rexona", /rexona/], ["Nivea", /nivea/], ["Protex", /protex/], ["Ricocan", /ricocan/], ["Mimaskot", /mimaskot/]];
const t3MarM = new Map();
const t3Marca = (p) => { const n = norm(p.name); let x = t3MarM.get(n); if (x === undefined) { x = (T3_MAR.find((m) => m[1].test(n)) || [""])[0]; if (t3MarM.size > 20000) t3MarM.clear(); t3MarM.set(n, x); } return x; };
// Cuánto vende cada marca en 30 días y qué parte es de lo que vende el mueble donde está.
function t3Marcas() {
  const S = t3Suma(30), B = new Map(); const mira = (o, id) => o.L.forEach((x) => { if (!x.p) return; const n = t3Marca(x.p); if (!n) return; let b = B.get(n); if (!b) B.set(n, (b = { n, r: 0, g: 0, s: 0, q: 0, L: [], M: new Map() })); b.r += x.r; b.g += x.g; b.s += x.s; b.q += x.q; b.L.push(x); if (id) b.M.set(id, (b.M.get(id) || 0) + x.r); });
  S.M.forEach(mira); mira(S.sin, ""); const G = t3Lg(); return [...B.values()].map((b) => { b.L.sort((x, y) => y.r - x.r); const m = [...b.M].sort((x, y) => y[1] - x[1])[0]; if (m) { b.m = G.I.get(m[0]); b.parte = m[1] / S.M.get(m[0]).r; } return b; }).sort((x, y) => y.r - x.r);
}
const t3MarTxt = (b) => `Hola, le escribo de ${DB.biz.name}.\n\nEn los últimos 30 días vendí ${t3M0(b.r)} de ${b.n} (${Math.round(b.q)} unidades)${b.m && b.parte >= 0.1 ? `. Es el ${Math.round(b.parte * 100)} % de lo que se vende en mi mueble de ${b.m.n.toLowerCase()}` : ""}.\n\nLe estoy dando ese espacio. ¿Qué me pueden ofrecer por mantenerlo o darle un mejor sitio? Puede ser un exhibidor, producto de regalo o un descuento.`;

/* ---------- 5 · consejos: qué mover, con su cuenta ---------- */
const T3_IMP = /^(chocolate|caramelo|chupetin|galleta|mani|papas_fritas|pilas|canchita)$/;
// Un sitio libre pegado a la caja para un exhibidor chico, sin tapar el paso.
function t3JuntoCaja(T, caja, w = 0.8) {
  const F = t3Fren(caja, 0), L = []; for (let r = 0; r < 4; r++) for (let dx = -2; dx <= 2; dx += 0.1) for (let dy = -2; dy <= 2; dy += 0.1) L.push([Math.hypot(dx, dy), { id: "_n", k: "exh", x: r2(caja.x + dx), y: r2(caja.y + dy), r, w }]);
  L.sort((a, b) => a[0] - b[0]); for (const [, m] of L) { const f = T3F[m.r], hacia = f[0] * (F[0] - m.x) + f[1] * (F[1] - m.y); if (hacia < -0.35) continue; if (!t3Cabe(T, m)) continue; const p = t3Fren(m, 0.35); if (p[0] < 0.2 || p[1] < 0.2 || p[0] > T.w - 0.2 || p[1] > T.d - 0.2) continue; if (T.m.some((o) => { const q = t3Pie(o); return p[0] > q[0] - 0.1 && p[0] < q[2] + 0.1 && p[1] > q[1] - 0.1 && p[1] < q[3] + 0.1; })) continue; return m; } return null;
}
const t3Midiendo = () => (DB.cfg.t3tr || []).filter((e) => !e.fin);
let t3IdM = null;
function t3Ideas() {
  const T = t3L(), G = t3Datos(), k = `${G.key}|${t3Ver}|${DBV}`; if (t3IdM && t3IdM.k === k) return t3IdM.L;
  const S = t3Suma(30), caja = t3Caja(), no = DB.cfg.t3no || {}, ya = t3Midiendo(), L = [], ab = G.tk.slice(G.D - 30, G.D).filter((x) => x > 0).length, met = can("costos") && S.T.s < S.T.r * 0.5 ? "g" : "r";
  const ocup = (id) => ya.some((e) => (e.p || []).includes(id)), V = t3Venden(T).map((m) => { const o = S.M.get(m.id) || { r: 0, g: 0, s: 0, L: [] }, lar = m.w * (T3K[m.k].dos ? 2 : 1); return { m, o, v: t3Val(o, met), lar, pm: t3Val(o, met) / lar, d: caja ? t3Hay(caja, m) : 0 }; }).filter((x) => !t3Sc(x.o, met));
  if (ab >= 7 && caja) {
    // 1 · lo que se compra por antojo, lejos de la caja
    const im = []; V.forEach((x) => { if (x.d > 2.6) x.o.L.forEach((y) => { if (y.p && T3_IMP.test(imgKey(y.p)) && y.p.price <= 12 && !ocup(y.id)) im.push({ y, x }); }); }); im.sort((a, b) => t3Val(b.y, met) - t3Val(a.y, met)); const top = im.slice(0, 8);
    if (top.length >= 4 && !V.some((x) => x.d <= 2.6 && x.o.L.filter((y) => y.p && T3_IMP.test(imgKey(y.p))).length >= 4)) { const s = t3JuntoCaja(T, caja), v = top.reduce((a, b) => a + b.y.r, 0), dd = Math.max(...top.map((z) => z.x.d)); if (s) L.push({ id: "caja", t: "Pon golosinas junto a la caja", why: `El cliente espera su turno mirando la caja, y lo que se compra por antojo está a ${t3Mt(dd)}. En los súper, chocolates y galletas van siempre ahí. Empieza con estos ${top.length}, que son los que más salen.`, ev: [["Hoy están a", t3Mt(dd)], ["Venden juntos", `${t3M0(v / ab)} por día`]], lista: top.map((z) => z.y.p.name), hace: "Un exhibidor chico al lado de la caja", op: { k: "exh", m: s, p: top.map((z) => z.y.id) }, p: top.map((z) => z.y.id) }); }
    // 2 · un buen sitio (cerca de la caja) que deja poco, y uno lejos que deja mucho
    const cam = V.filter((x) => (x.m.k === "gon" || x.m.k === "est" || x.m.k === "exh" || x.m.k === "mos") && x.o.L.length >= 3 && !x.o.L.some((y) => ocup(y.id))); let mej = null; cam.forEach((a) => cam.forEach((b) => { if (a.d + 1.2 < b.d && a.pm * 1.5 < b.pm && a.v > 0 && (!mej || b.pm / a.pm > mej.b.pm / mej.a.pm)) mej = { a, b }; }));
    if (mej) L.push({ id: `cambia-${mej.a.m.id}-${mej.b.m.id}`, t: `Cambia de sitio ${mej.a.m.n} con ${mej.b.m.n}`, why: `${mej.a.m.n} está más cerca de la caja, donde pasa todo el mundo, pero deja poco. ${mej.b.m.n} deja ${(mej.b.pm / mej.a.pm).toFixed(1)} veces más por metro y está más al fondo.`, ev: [[mej.a.m.n, `${t3M0(mej.a.pm / ab)} por metro al día`], [mej.b.m.n, `${t3M0(mej.b.pm / ab)} por metro al día`]], hace: "Lo que hay en uno pasa al otro. Los muebles no se mueven", op: { k: "cambia", a: mej.a.m.id, b: mej.b.m.id }, mide: mej.b.m.id });
    // 3 · dos cosas que se llevan juntas y están lejos
    const n = G.cest.length; if (n >= 200) { const c = new Map(), par = new Map(); G.cest.forEach((x) => { x.forEach((id) => c.set(id, (c.get(id) || 0) + 1)); if (x.length < 14) for (let i = 0; i < x.length; i++) for (let j = i + 1; j < x.length; j++) { const q = x[i] < x[j] ? x[i] + "\n" + x[j] : x[j] + "\n" + x[i]; par.set(q, (par.get(q) || 0) + 1); } });
      const P = []; par.forEach((v, q) => { if (v < 12) return; const [a, b] = q.split("\n"), lift = (v * n) / (c.get(a) * c.get(b)); if (lift < 1.7) return; const pa = prod(a), pb = prod(b); if (!pa || !pb || pa.unit === "kg" || pb.unit === "kg" || ocup(a) || ocup(b)) return; const ma = t3Lugar(pa), mb = t3Lugar(pb); if (!ma || !mb || ma === mb || /ref|con|ver/.test(ma.k)) return; const d = t3Hay(ma, mb); if (d < 3) return; P.push({ a: pa, b: pb, v, lift, d, ma, mb, pt: v * Math.min(3, lift) }); if (!/ref|con|ver/.test(mb.k)) P.push({ a: pb, b: pa, v, lift, d, ma: mb, mb: ma, pt: v * Math.min(3, lift) * 0.99 }); });
      P.sort((x, y) => y.pt - x.pt); const u = P[0]; if (u) L.push({ id: `junta-${u.a.id}-${u.b.id}`, t: `Pon ${u.a.name} junto a ${u.b.name}`, why: `En 30 días los llevaron juntos ${u.v} veces, ${u.lift.toFixed(1)} veces más de lo que saldría por casualidad. Hoy están a ${t3Mt(u.d)} uno del otro.`, ev: [["Los llevaron juntos", t3N(u.v, "vez", "veces")], ["Distancia entre los dos", t3Mt(u.d)]], hace: `${u.a.name} pasa al mueble de ${u.mb.n}`, op: { k: "junta", p: [u.a.id], a: u.mb.id }, p: [u.a.id] }); }
  }
  // 4 · productos que antes salían y ya no
  const dor = V.map((x) => ({ x, L: [] })), ix = new Map(dor.map((z) => [z.x.m.id, z])); if (ab >= 20) G.P.forEach((y) => { if (t3Su(y.t, 0, G.D - 31) < 3 || t3Su(y.r, G.D - 30, G.D) > 0) return; const p = prod(y.id); if (!p || p.on === false) return; const m = t3Lugar(p), z = m && ix.get(m.id); if (z) z.L.push(p); });
  const z = dor.filter((q) => q.L.length >= 3).sort((a, b) => b.L.length - a.L.length)[0]; if (z) L.push({ id: "dor-" + z.x.m.id, t: `Libera espacio en ${z.x.m.n}`, why: `Estos ${z.L.length} productos se vendían y en los últimos 30 días no salió ni uno. Si todavía los tienes, ponlos en oferta y dale ese sitio a lo que sí sale.`, ev: [["Sin vender en 30 días", t3N(z.L.length, "producto", "productos")]], lista: z.L.slice(0, 12).map((p) => p.name), hace: "" });
  // 5 · mucho espacio para poca plata
  const tl = V.reduce((a, x) => a + x.lar, 0), tv = V.reduce((a, x) => a + Math.max(0, x.v), 0); if (tv > 0 && ab >= 7 && V.length >= 4) { const E = V.filter((x) => x.o.L.length && x.m.k !== "ver").map((x) => Object.assign(x, { e: x.v / tv / (x.lar / tl) })), ma = E.slice().sort((a, b) => b.e - a.e)[0], me = E.slice().sort((a, b) => a.e - b.e)[0]; if (ma && me && ma !== me && ma.e > 1.5 && me.e < 0.5 && me.lar >= 1.5) L.push({ id: `esp-${me.m.id}-${ma.m.id}`, t: `${me.m.n} ocupa mucho para lo que deja`, why: `Usa el ${Math.round((me.lar / tl) * 100)} % de tus estantes y deja el ${Math.round((me.v / tv) * 100)} % de la ${met === "g" ? "ganancia" : "venta"}. ${ma.m.n} usa el ${Math.round((ma.lar / tl) * 100)} % y deja el ${Math.round((ma.v / tv) * 100)} %.`, ev: [[me.m.n, `${Math.round((me.lar / tl) * 100)} % del espacio, ${Math.round((me.v / tv) * 100)} % de la plata`], [ma.m.n, `${Math.round((ma.lar / tl) * 100)} % del espacio, ${Math.round((ma.v / tv) * 100)} % de la plata`]], hace: "" }); }
  const hoy = dkey(), R = L.filter((x) => !(no[x.id] && addD(no[x.id], 30) > hoy)); t3IdM = { k, L: R }; return R;
}

/* ---------- 6 · medir si un cambio de sitio vendió más ---------- */
// Qué productos entran en la cuenta: los que se movieron (sueltos `p`) o los de las categorías `c`, menos los que están en otro mueble (`x`).
const t3Es = (e, id, cat) => (e.p || []).includes(id) || ((e.c || []).includes(cat) && !(e.x || []).includes(id));
function t3Serie(e, G) { const D = G.D, r = new Float64Array(D + 1), g = new Float64Array(D + 1), s = new Float64Array(D + 1); G.P.forEach((x) => { const p = prod(x.id); if (!t3Es(e, x.id, p ? t3Cat(p) : x.cat || "Sin categoría")) return; for (let i = 0; i <= D; i++) { r[i] += x.r[i]; g[i] += x.g[i]; s[i] += x.s[i]; } }); return { r, g, s }; }
// Cómo iba antes: los 28 días anteriores al cambio, solo días abiertos.
function t3Base(e, G = t3Datos()) {
  const S = t3Serie(e, G), L = []; for (let i = G.D - 28; i < G.D; i++) if (i >= 0 && G.tk[i] > 0) L.push(i); const n = L.length; if (n < 7) return null; const md = (a) => L.reduce((s, i) => s + a[i], 0) / n, r = md(S.r), sd = Math.sqrt(L.reduce((s, i) => s + (S.r[i] - r) ** 2, 0) / Math.max(1, n - 1));
  return { n, r: r4(r), g: md(S.s) > r * 0.1 ? null : r4(md(S.g)), o: r4(L.reduce((s, i) => s + G.tot[i] - S.r[i], 0) / n), sd: r4(sd) };
}
// Los 7 días abiertos después del cambio contra lo que se esperaba. Si toda la tienda vendió más esos días, eso se descuenta.
function t3Result(e, G = t3Datos()) {
  const B = e.b, i0 = G.dias.indexOf(e.d); if (!B || i0 < 0) return null; const S = t3Serie(e, G), L = []; for (let i = i0 + 1; i < G.D && L.length < T3_PRUEBA; i++) if (G.tk[i] > 0) L.push(i); const n = L.length; if (!n) return { n };
  const md = (a) => L.reduce((s, i) => s + a[i], 0) / n, r = md(S.r), o = L.reduce((s, i) => s + G.tot[i] - S.r[i], 0) / n, k = B.o > 0 ? Math.max(0.5, Math.min(2, o / B.o)) : 1, es = B.r * k, dif = r - es, se = (B.sd || 0) * Math.sqrt(1 / n + 1 / B.n), claro = Math.abs(dif) > 1.3 * se && Math.abs(dif) > es * 0.08;
  return { n, r, es, dif, pc: es > 0 ? dif / es : 0, g: B.g == null ? null : md(S.g) - B.g * k, v: !claro ? "igual" : dif > 0 ? "mas" : "menos" };
}
function t3Cierra() { // guarda el resultado apenas se cumplen los 7 días (después esas ventas se archivan)
  let c = false; const G = t3Midiendo().length ? t3Datos() : null; t3Midiendo().forEach((e) => { const R = t3Result(e, G); if (R && R.n >= T3_PRUEBA) { e.fin = { t: Date.now(), r: r2(R.r), es: r2(R.es), dif: r2(R.dif), pc: r4(R.pc), g: R.g == null ? null : r2(R.g), v: R.v }; c = true; } }); if (c) save();
}
function t3Empieza(e) { e.b = t3Base(e); e.id = t3Id(); e.d = dkey(); e.t = Date.now(); const u = me(); e.un = u ? u.name : ""; if (!e.b) return false; DB.cfg.t3tr = [e].concat(DB.cfg.t3tr || []).slice(0, 40); log("Cambio de sitio en la tienda", e.nom); return true; }

/* ---------- 7 · cambiar el dibujo ---------- */
const t3Pila = []; // para «Deshacer»
function t3Edita(f, guarda = true) { const T = t3L(); if (!T) return; t3Pila.push(JSON.stringify(T)); if (t3Pila.length > 30) t3Pila.shift(); f(T); t3Ver++; if (guarda) save(); }
function t3Pon(c, id) { t3Edita((T) => { T.m.forEach((m) => { if (m.c) m.c = m.c.filter((x) => x !== c); }); const m = T.m.find((x) => x.id === id); if (m) m.c = (m.c || []).concat(c); }); }
// Aplica un consejo al dibujo y devuelve cómo volver atrás.
function t3Aplica(op) {
  const T = t3L(), v = { k: op.k }; T.pl = T.pl || {}; if (op.k === "cambia") { const a = T.m.find((m) => m.id === op.a), b = T.m.find((m) => m.id === op.b); if (!a || !b) return null; const pl = T.pl; [a.c, b.c] = [b.c, a.c]; [a.n, b.n] = [b.n, a.n]; Object.keys(pl).forEach((p) => { pl[p] = pl[p] === a.id ? b.id : pl[p] === b.id ? a.id : pl[p]; }); v.a = op.a; v.b = op.b; return v; }
  v.pl = {}; let id = op.a; if (op.k === "exh") { const caja = t3Caja(), s = caja && t3JuntoCaja(T, caja); if (!s) return null; id = t3Id(); T.m.push(Object.assign({}, s, { id, n: "Antojos", c: [] })); v.quita = id; } if (!T.m.some((m) => m.id === id)) return null; op.p.forEach((p) => { v.pl[p] = T.pl[p] || ""; T.pl[p] = id; }); return v;
}
function t3Vuelve(v) { const T = t3L(); if (!T || !v) return; T.pl = T.pl || {}; if (v.k === "cambia") return void t3Aplica(v); if (v.m) { const m = T.m.find((x) => x.id === v.m.id); if (m) { const de = { x: m.x, y: m.y, r: m.r }; Object.assign(m, v.m); if (!t3Cabe(T, m)) Object.assign(m, de); } } Object.keys(v.pl || {}).forEach((p) => { if (v.pl[p]) T.pl[p] = v.pl[p]; else delete T.pl[p]; }); if (v.quita && !Object.values(T.pl).includes(v.quita)) T.m = T.m.filter((m) => m.id !== v.quita || (m.c || []).length); }

/* ---------- 8 · pantalla ---------- */
const T3_TABS = [["plata", "Cuánto deja"], ["donde", "¿Dónde está?"], ["rep", "Reponer"], ["marca", "Marcas"], ["idea", "Consejos"], ["arm", "Acomodar"]];
const t3Tabs = () => T3_TABS.filter(([k]) => (k === "donde" || k === "rep" ? true : k === "arm" ? can("ajustes") : can("reportes")));
const T3_COL = ["#FBE8CF", "#F6CB97", "#EE9F55", "#D4701D", "#A3450B"];
const t3Met = () => { const U = t3U(); return U.met && (U.met !== "g" || can("costos")) ? U.met : can("costos") ? "g" : "r"; };
const t3Esc = (v, mx) => (mx > 0 && v > 0 ? Math.min(4, Math.max(1, Math.ceil(Math.sqrt(v / mx) * 4.999) - 0)) : 0);
function t3Vista() {
  const U = t3U(), T = t3L(), tab = U.tab, V = { sel: "", prods: t3Prods, tocar: (m) => t3Tocar(m), mover: t3Mover, edita: tab === "arm" };
  const nom = (m) => m.n || T3K[m.k].n, fijo = { a: "" };
  if (tab === "plata") {
    const S = t3Suma(U.per), met = t3Met(), mx = Math.max(0, ...t3Venden(T).map((m) => t3Val(S.M.get(m.id), met))); V.sel = U.sel; if (U.sel) V.foco = "";
    V.color = (m) => { if (m.k === "caja" || m.k === "pta") return null; const i = t3Esc(t3Val(S.M.get(m.id), met), mx); return { top: T3_COL[i], cinta: i > 2 ? T3_COL[4] : i > 1 ? "#B4560F" : "#7A5A34", letra: "#fff" }; };
    V.rotulo = (m) => { if (m.k === "pta") return null; if (m.k === "caja") return { a: "Caja", imp: 1 }; const o = S.M.get(m.id), v = t3Val(o, met); return Object.assign({ a: nom(m), b: t3Sc(o, met) ? "sin costo" : t3M0(v), imp: 2 + v }, m.id === U.sel ? { col: "#1D63C4", tx: "#fff", fijo: 1, imp: 1e9 } : {}); };
  } else if (tab === "donde") {
    const p = U.pid && prod(U.pid), m = p && t3Lugar(p), c = t3Caja(); if (m) { V.foco = V.sel = m.id; if (c && c !== m) V.camino = t3Ruta(t3Desde(c), t3Fren(m)).L; V.rotulo = (x) => (x === m ? { a: p.name.length > 26 ? p.name.slice(0, 25) + "…" : p.name, b: nom(m), col: "#1D63C4", tx: "#fff", fijo: 1, imp: 9 } : x === c ? { a: "Caja", imp: 1 } : null); } else V.rotulo = (x) => (x.k === "pta" ? null : { a: nom(x), imp: x.w });
  } else if (tab === "rep") {
    const R = t3Reponer(), n = new Map(R.ruta.map((o, i) => [o.m.id, i + 1])); V.sel = U.sel; V.camino = R.cam; V.color = (m) => (R.listo.some((o) => o.m === m) ? { top: "#8FD3A8", cinta: "#17693A", letra: "#fff" } : null); V.rotulo = (m) => (n.has(m.id) ? Object.assign({ a: `${n.get(m.id)}. ${nom(m)}`, imp: 100 - n.get(m.id) }, m.id === U.sel ? { col: "#1D63C4", tx: "#fff", fijo: 1, imp: 999 } : {}) : m.k === "caja" ? { a: "Caja", imp: 1 } : null);
  } else if (tab === "marca") {
    const b = t3Marcas().find((x) => x.n === U.mar); V.color = (m) => { if (!b) return null; const v = b.M.get(m.id); return v ? { top: v >= b.r * 0.5 ? T3_COL[4] : T3_COL[2], cinta: T3_COL[4], letra: "#fff" } : null; }; V.rotulo = (m) => (b ? (b.M.get(m.id) ? { a: b.n, b: t3M0(b.M.get(m.id)), imp: b.M.get(m.id), fijo: 1 } : null) : m.k === "pta" ? null : { a: nom(m), imp: m.w });
  } else if (tab === "idea") {
    const I = T.ok ? t3Ideas() : [], i = I.find((x) => x.id === U.idea) || I[0], S = new Set(), fan = i && i.op && i.op.k === "exh" ? Object.assign({}, i.op.m, { n: "Antojos", c: [] }) : null; if (fan) { V.T = Object.assign({}, T, { m: T.m.concat(fan) }); S.add(fan.id); V.prods = (m) => (m === fan ? i.op.p.map(prod).filter(Boolean) : t3Prods(m)); } if (i && i.op) { if (i.op.k === "cambia") { S.add(i.op.a); S.add(i.op.b); const a = T.m.find((m) => m.id === i.op.a), b = T.m.find((m) => m.id === i.op.b); if (a && b) V.camino = t3Ruta(t3Desde(a), t3Fren(b)).L; } else { const de = t3Lugar(prod(i.op.p[0])), a = T.m.find((m) => m.id === i.op.a), c = t3Caja(), h = a || fan || c; if (de) { S.add(de.id); if (h) { S.add(h.id); if (c && fan) S.delete(c.id); V.camino = t3Ruta(t3Desde(de), t3Fren(h)).L; } } } } else if (i) T.m.forEach((m) => { if (i.id.includes(m.id)) S.add(m.id); });
    V.color = (m) => (S.has(m.id) ? { top: "#8DB8F2", cinta: "#1D63C4", letra: "#fff" } : null); V.rotulo = (m) => (m.k === "pta" ? null : S.has(m.id) ? { a: m === fan ? "Aquí" : nom(m), col: "#1D63C4", tx: "#fff", fijo: 1, imp: 99 } : { a: nom(m), imp: m.w });
  } else { V.sel = U.sel; V.malo = U.malo; V.rotulo = (m) => Object.assign({ a: nom(m), imp: m.w }, m.id === U.sel ? { col: "#1D63C4", tx: "#fff", fijo: 1, imp: 99 } : {}); }
  return V;
}
function t3Tocar(m) {
  const U = t3U(), T = t3L(); if (U.tab === "arm") { U.sel = m && m.id !== U.sel ? m.id : m ? m.id : ""; U.que = false; return t3Pinta(); }
  if (!m || m.k === "pta" || m.k === "caja") { if (U.tab === "plata" || U.tab === "rep") { U.sel = ""; t3Pinta(); } return; }
  if (U.tab === "plata" || U.tab === "rep") { U.sel = U.sel === m.id ? "" : m.id; t3Pinta(); if (U.tab === "rep" && U.sel) { const e = $(`.t3-r[data-id="${U.sel}"]`); if (e) e.scrollIntoView({ block: "nearest" }); } return; }
  if (U.tab === "marca" || U.tab === "idea") { U.tab = "plata"; U.sel = m.id; return T && render(); }
}
// Arrastrar un mueble: a pasos de 5 cm, se pega a la pared y, si es de pared, gira solo para mirar hacia adentro. Si choca, vuelve.
function t3Mover(m, x, y, fin) {
  const U = t3U(), T = t3L(); if (!T || !T.m.includes(m)) return; if (!U.mv || U.mv.id !== m.id) { U.mv = { id: m.id, x: m.x, y: m.y, r: m.r, a: JSON.stringify(T) }; U.sel = m.id; }
  const e = t3D(m) / 2, cer = 0.35; let r = m.r; if (T3K[m.k].pared) { if (y - e < cer) r = 0; else if (x - e < cer) r = 1; else if (T.w - x - e < cer) r = 3; else if (T.d - y - e < cer) r = 2; } m.r = r; const a = r % 2 ? e : m.w / 2, b = r % 2 ? m.w / 2 : e, red = (v) => Math.round(v * 20) / 20;
  let X = Math.max(a, Math.min(T.w - a, red(x))), Y = Math.max(b, Math.min(T.d - b, red(y))); if (X - a < 0.2) X = a; if (T.w - X - a < 0.2) X = T.w - a; if (Y - b < 0.2) Y = b; if (T.d - Y - b < 0.2) Y = T.d - b; m.x = r2(X); m.y = r2(Y); U.malo = t3Cabe(T, m) ? "" : m.id;
  if (fin) { const de = U.mv; U.mv = null; if (U.malo) { U.malo = ""; Object.assign(m, { x: de.x, y: de.y, r: de.r }); toast("Ahí no entra: choca con otro mueble"); } else if (de.x !== m.x || de.y !== m.y || de.r !== m.r) { t3Pila.push(de.a); t3Ver++; save(); } t3Pinta(); } else { t3.V.malo = U.malo; t3.V.sel = m.id; }
}

/* los paneles */
const t3Sc = (o, met) => met === "g" && !!o && o.s > 0.5 && o.s > o.r * 0.5; // casi todo lo vendido ahí no tiene costo: la ganancia no se sabe
const t3Pun = (c) => `<i class="t3-pu" style="background:${c}"></i>`;
const t3Li = (L, met) => L.map((x) => `<li><span>${esc(x.p ? x.p.name : "Producto borrado")}</span><small class="num">${t3Q(x.q, x.p)}</small><b class="num">${met === "g" && x.s > x.r * 0.5 ? "sin costo" : t3M0(met === "g" ? x.g : x.r)}</b></li>`).join("");
function t3PPlata() {
  const U = t3U(), T = t3L(), S = t3Suma(U.per), met = t3Met(), G = t3Venden(T).map((m) => { const o = S.M.get(m.id) || { r: 0, g: 0, s: 0, L: [] }, lar = m.w * (T3K[m.k].dos ? 2 : 1); return { m, o, v: t3Val(o, met), lar }; }).sort((a, b) => b.v - a.v), mx = G.length ? G[0].v : 0, tot = t3Val(S.T, met), pmT = G.reduce((a, x) => a + x.v, 0) / Math.max(1, G.reduce((a, x) => a + x.lar, 0));
  const cab = `<div class="t3-op">${[[1, "Hoy"], [7, "7 días"], [30, "30 días"]].map(([n, t]) => `<button class="t3-b ch ${U.per === n ? "on" : ""}" data-a="t3per" data-v="${n}" aria-pressed="${U.per === n}">${t}</button>`).join("")}${can("costos") ? `<span class="t3-sp"></span>${[["g", "Ganancia"], ["r", "Venta"]].map(([k, t]) => `<button class="t3-b ch ${met === k ? "on" : ""}" data-a="t3met" data-v="${k}" aria-pressed="${met === k}">${t}</button>`).join("")}` : ""}</div>`;
  const x = G.find((y) => y.m.id === U.sel);
  if (x) {
    const D = t3Datos(), vi = []; D.P.forEach((y) => { if (t3Su(y.t, 0, D.D - 31) < 3 || t3Su(y.r, D.D - 30, D.D) > 0) return; const p = prod(y.id); if (p && p.on !== false && t3Lugar(p) === x.m) vi.push(p.name); });
    return cab + `<div class="t3-de"><button class="t3-a" data-a="t3back">‹ Todos los muebles</button><h2>${esc(x.m.n)}</h2><p class="t3-su">${T3K[x.m.k].n} de ${fmtQ(x.m.w)} m${T3K[x.m.k].dos ? ", dos caras" : ""}</p>
      <p class="t3-im"><b class="num">${t3M0(x.v)}</b> ${met === "g" ? "de ganancia" : "vendidos"} ${U.per === 1 ? "hoy" : `en ${U.per} días`}</p>
      <dl class="t3-e"><div><dt>De cada S/ 100 de la tienda</dt><dd class="num">${tot > 0 ? t3M0((x.v / tot) * 100) : "S/ 0"}</dd></div><div><dt>Por metro de estante</dt><dd class="num">${t3M0(x.v / x.lar)}</dd></div><div><dt>Promedio de la tienda por metro</dt><dd class="num">${t3M0(pmT)}</dd></div>${met === "g" && x.o.s > 0 ? `<div><dt>Vendido sin costo anotado</dt><dd class="num">${t3M0(x.o.s)}</dd></div>` : ""}</dl>
      <h3>Lo que más ${met === "g" ? "deja" : "vende"}</h3>${x.o.L.length ? `<ol class="t3-ol">${t3Li(x.o.L.slice().sort((a, b) => t3Val(b, met) - t3Val(a, met)).slice(0, 8), met)}</ol>` : `<p class="t3-n">No salió nada en estos días.</p>`}
      ${vi.length ? `<h3>Antes salían y ya no</h3><p class="t3-n">${vi.slice(0, 10).map(esc).join(", ")}${vi.length > 10 ? ` y ${vi.length - 10} más` : ""}.</p>` : ""}</div>${can("ajustes") ? `<div class="t3-pie"><button class="t3-b ok" data-k5 data-a="t3que" data-id="${x.m.id}">Qué va aquí</button><button class="t3-b" data-a="t3ir" data-id="${x.m.id}">Moverlo</button></div>` : ""}`;
  }
  return cab + `<p class="t3-im"><b class="num">${t3M0(tot)}</b> ${met === "g" ? "ganó la tienda" : "vendió la tienda"} ${U.per === 1 ? "hoy" : `en ${U.per} días`}</p>
    <div class="t3-l"><div class="t3-lh"><span>Mueble</span><span>${met === "g" ? "Ganancia" : "Venta"}</span></div>${G.map((y) => `<button class="t3-i" data-a="t3sel" data-id="${y.m.id}">${t3Pun(T3_COL[t3Esc(y.v, mx)])}<b>${esc(y.m.n)}</b><small class="num">${t3Sc(y.o, met) ? `vendió ${t3M0(y.o.r)}` : `${t3M0(y.v / y.lar)} por metro`}</small><i class="num">${t3Sc(y.o, met) ? "sin costo" : t3M0(y.v)}</i></button>`).join("")}
    ${S.sin.L.length ? `<button class="t3-i av" data-a="t3sin">${t3Pun("#fff")}<b>Todavía sin lugar</b><small>${t3N(S.sin.L.length, "producto", "productos")}</small><i class="num">${t3M0(t3Val(S.sin, met))}</i></button>` : ""}</div>
    ${S.libre > 0.5 ? `<p class="t3-n">Falta ${t3M0(S.libre)} de ventas por monto: no dicen qué producto era, así que no están en ningún mueble.</p>` : ""}${met === "g" && S.T.s > 0.5 ? `<p class="t3-n">Hay ${t3M0(S.T.s)} vendidos de productos sin costo. De esos no sé cuánto ganaste.</p>` : ""}`;
}
function t3Busca(q) {
  const s = q.trim(); if (!s) return []; const h = /^\d+$/.test(s) && codeFind(s), n = norm(s), V = t3Suma(30), sal = new Map(); V.M.forEach((o) => o.L.forEach((x) => sal.set(x.id, x.t))); const L = []; if (h) L.push(h[0]); if (s.length < 2 && !h) return L;
  const R = []; for (const p of DB.products) if (p.on !== false && p !== L[0] && nameHit(p.name, n)) R.push(p); R.sort((a, b) => (sal.get(b.id) || 0) - (sal.get(a.id) || 0) || nameRank(a.name, n) - nameRank(b.name, n) || (norm(a.name) < norm(b.name) ? -1 : 1)); return L.concat(R).slice(0, 8);
}
const t3Resu = (L, U) => (L.length === 1 && L[0].id === U.pid ? "" : L.length ? L.map((p) => { const m = t3Lugar(p); return `<button class="t3-i dn ${p.id === U.pid ? "on" : ""}" data-a="t3pid" data-id="${esc(p.id)}"><b class="t3-up">${esc(p.name)}</b><small>${m ? esc(m.n) : "sin lugar"}</small><i class="num">${money(p.price)}</i></button>`; }).join("") : U.q.trim().length > 1 ? `<p class="t3-n">No hay ningún producto con ese nombre.</p>` : "");
function t3PDonde() {
  const U = t3U(), p = U.pid && prod(U.pid), m = p && t3Lugar(p), c = t3Caja(), T = t3L(); let r = "";
  if (p) { const d = m && c && c !== m ? t3Hay(c, m) : 0; r = `<div class="t3-de"><h2 class="t3-up">${esc(p.name)}</h2>${m ? `<p class="t3-im"><b>${esc(m.n)}</b></p><p class="t3-n">${T3K[m.k].n}${d ? `, a ${t3Mt(d)} de la caja. Sigue la línea azul` : ""}. Cuesta ${money(p.price)}${p.unit === "kg" ? " el kilo" : ""}.${p.stock != null ? ` Quedan ${t3Q(p.stock, p)}.` : ""}</p>` : `<p class="t3-n">Todavía no tiene lugar en la tienda.</p>`}${can("ajustes") ? `<label class="t3-se"><span>${m ? "Está en otro mueble:" : "Ponlo en:"}</span><select class="inp" data-t3lug="${esc(p.id)}"><option value="">Elige el mueble</option>${t3Venden(T).map((x) => `<option value="${x.id}"${x === m ? " selected" : ""}>${esc(x.n)}</option>`).join("")}</select></label>` : ""}</div>`; }
  return `<div class="t3-bu"><input type="search" class="inp" id="t3q" value="${esc(U.q)}" placeholder="Nombre o código del producto" autocomplete="off" enterkeyhint="search" aria-label="Buscar un producto en la tienda"></div>${r}<div class="t3-l" id="t3res">${t3Resu(t3Busca(U.q), U)}</div>${!U.q && !p ? `<p class="t3-n">Escribe «lentejas» o pasa el código, y te enseño en qué mueble está y cómo llegar desde la caja. Sirve para el cajero nuevo.</p>` : ""}`;
}
function t3PRep() {
  const U = t3U(), R = t3Reponer(), h0 = pk(dkey()).getTime(); if (!R.ruta.length) return `<div class="t3-v"><h2>${R.listo.length ? "Todo repuesto" : "Nada que reponer todavía"}</h2><p>${R.listo.length ? "Cuando se vuelva a vender, aquí sale qué falta." : "Apenas vendas algo hoy, aquí sale qué llevar a cada mueble."}</p></div>`;
  return `<p class="t3-n">Lo que salió de cada mueble desde que lo llenaste. Va en orden, para dar una sola vuelta empezando por la caja.</p>${R.ruta.map((o, i) => { const ab = U.sel === o.m.id || (!U.sel && i === 0), L = ab ? o.L.slice(0, 14) : []; return `<section class="t3-r ${ab ? "ab" : ""}" data-id="${o.m.id}"><button class="t3-rh" data-a="t3sel" data-id="${o.m.id}" aria-expanded="${ab}"><em class="num">${i + 1}</em><b>${esc(o.m.n)}</b><small>${t3N(o.L.length, "producto", "productos")}, desde ${o.t <= h0 ? "que abriste hoy" : (dkey(new Date(o.t)) === dkey() ? "las " : fmtDate(dkey(new Date(o.t))).toLowerCase() + " a las ") + hhmm(o.t)}</small></button>${ab ? `<ol class="t3-ol">${L.map((x) => `<li><span>${esc(x.p.name)}</span><small class="num">${x.p.stock != null ? "quedan " + t3Q(x.p.stock, x.p) : ""}</small><b class="num">${t3Q(x.q, x.p)}</b></li>`).join("")}</ol>${o.L.length > 14 ? `<p class="t3-n">y ${o.L.length - 14} más.</p>` : ""}<button class="t3-b ok" ${i === 0 || U.sel === o.m.id ? "data-k5" : ""} data-a="t3ya" data-id="${o.m.id}">Ya repuse</button>` : ""}</section>`; }).join("")}<div class="t3-pie"><button class="t3-b" data-a="t3print">Imprimir la lista</button></div>`;
}
function t3PMarca() {
  const U = t3U(), B = t3Marcas(), b = B.find((x) => x.n === U.mar), G = can("costos");
  if (b) return `<div class="t3-de"><button class="t3-a" data-a="t3back">‹ Todas las marcas</button><h2>${esc(b.n)}</h2><p class="t3-im"><b class="num">${t3M0(b.r)}</b> vendidos en 30 días</p><dl class="t3-e"><div><dt>Unidades</dt><dd class="num">${Math.round(b.q)}</dd></div>${G && b.s < b.r * 0.2 ? `<div><dt>Tu ganancia</dt><dd class="num">${t3M0(b.g)}</dd></div>` : ""}${b.m ? `<div><dt>De lo que vende ${esc(b.m.n)}</dt><dd class="num">${Math.round(b.parte * 100)} %</dd></div>` : ""}</dl><h3>Lo que más sale</h3><ol class="t3-ol">${t3Li(b.L.slice(0, 6), "r")}</ol><h3>Para decirle al vendedor</h3><p class="t3-ms">${esc(t3MarTxt(b)).replace(/\n+/g, "<br>")}</p></div><div class="t3-pie"><button class="t3-b ok" data-k5 data-a="t3marwa">Mandar por WhatsApp</button><button class="t3-b" data-a="t3marcop">Copiar</button></div>`;
  if (!B.length) return `<div class="t3-v"><h2>No reconocí ninguna marca</h2><p>Las saco del nombre del producto. Si dice «Inca Kola 1.5 L», ya la cuento.</p></div>`;
  return `<p class="t3-n">Tu estante vale. Toca una marca y te doy el número para pedirle algo a su vendedor. Solo cuento las marcas que conozco por el nombre.</p><div class="t3-l"><div class="t3-lh"><span>Marca</span><span>Vendido en 30 días</span></div>${B.slice(0, 40).map((x) => `<button class="t3-i dn" data-a="t3mar" data-v="${esc(x.n)}"><b>${esc(x.n)}</b><small>${x.m ? esc(x.m.n) : "sin lugar"}</small><i class="num">${t3M0(x.r)}</i></button>`).join("")}</div>`;
}
function t3Prueba1(e) {
  const f = e.fin, G = f ? null : t3Result(e), n = G ? G.n : 0, pd = (x) => t3M0(Math.abs(x)); const c = !f ? "" : f.v === "mas" ? "ok" : f.v === "menos" ? "ma" : "";
  const tx = !f ? (e.b ? `Midiendo: ${n ? `van ${t3N(n, "día", "días")} de ${T3_PRUEBA}` : "empieza mañana"}. Antes vendía ${t3M0(e.b.r)} por día.` : "") : f.v === "igual" ? `Casi igual: antes se esperaba ${pd(f.es)} por día y vendió ${pd(f.r)}. La diferencia puede ser casualidad.` : `Vendió ${pd(f.dif)} ${f.v === "mas" ? "más" : "menos"} por día (${Math.round(Math.abs(f.pc) * 100)} %)${f.g != null ? `, ${pd(f.g)} ${f.g >= 0 ? "más" : "menos"} de ganancia` : ""}. Ya descontado cómo le fue al resto de la tienda.`;
  return `<section class="t3-t ${c}"><b>${esc(e.nom)}</b><small>${dmy(e.d).slice(0, 5)}</small><p>${tx}</p>${f && !e.st ? `<div class="t3-bs"><button class="t3-b" data-a="t3deja" data-id="${e.id}">Dejarlo así</button><button class="t3-b" data-a="t3atras" data-id="${e.id}">Volver como antes</button></div>` : e.st ? `<p class="t3-n">${e.st === "atras" ? "Volvió a su sitio de antes." : "Se quedó así."}</p>` : ""}</section>`;
}
function t3PIdea() {
  const U = t3U(), T = t3L(), tr = DB.cfg.t3tr || []; if (!T.ok) return `<div class="t3-v"><h2>Primero acomoda tu tienda</h2><p>Los consejos dependen de dónde está cada mueble. Por ahora el dibujo lo armé yo, sin ver tu tienda.</p>${can("ajustes") ? `<button class="t3-b ok" data-k5 data-a="t3tab" data-t="arm">Acomodar mi tienda</button>` : ""}</div>`;
  const I = t3Ideas(), i = I.find((x) => x.id === U.idea) || I[0], v = tr.filter((e) => !e.fin || !e.st), viejos = tr.filter((e) => e.fin && e.st).slice(0, 8);
  return `${v.map(t3Prueba1).join("")}${i ? `<div class="t3-de"><h2>${esc(i.t)}</h2><p class="t3-n">${esc(i.why)}</p><dl class="t3-e">${i.ev.map(([a, b]) => `<div><dt>${esc(a)}</dt><dd class="num">${esc(b)}</dd></div>`).join("")}</dl>${i.lista ? `<p class="t3-n t3-li">${i.lista.map(esc).join(", ")}.</p>` : ""}${i.op ? `<p class="t3-n"><b>Qué cambia:</b> ${esc(i.hace)}. Muévelo en tu tienda y toca «Ya lo moví»: desde mañana mido ${T3_PRUEBA} días si vendió más.</p>` : ""}</div><div class="t3-pie">${i.op ? `<button class="t3-b ok" data-k5 data-a="t3hago" data-id="${esc(i.id)}">Ya lo moví</button>` : `<button class="t3-b ok" data-k5 data-a="t3no" data-id="${esc(i.id)}">Ya lo vi</button>`}${i.op ? `<button class="t3-b" data-a="t3no" data-id="${esc(i.id)}">No</button>` : ""}</div>` : `<div class="t3-v"><h2>${v.length ? "No hay otro consejo por ahora" : "No encontré nada que mover"}</h2><p>${t3Datos().tk.filter((x) => x > 0).length < 8 ? "Necesito al menos una semana de ventas." : "Con lo que vendiste estos 30 días, cada cosa está en buen sitio."}</p></div>`}
    ${I.length > 1 ? `<h3>Otros consejos</h3><div class="t3-l">${I.filter((x) => x !== i).map((x) => `<button class="t3-i un" data-a="t3idea" data-id="${esc(x.id)}"><b>${esc(x.t)}</b></button>`).join("")}</div>` : ""}${viejos.length ? `<h3>Lo que ya probaste</h3>${viejos.map(t3Prueba1).join("")}` : ""}`;
}
function t3PArm() {
  const U = t3U(), T = t3L(), m = T.m.find((x) => x.id === U.sel), S = t3Suma(30), des = t3Pila.length ? `<button class="t3-b" data-a="t3des">Deshacer</button>` : "";
  if (m && U.que) {
    const cs = new Map(); for (const p of DB.products) if (p.on !== false) { const c = t3Cat(p); cs.set(c, (cs.get(c) || 0) + 1); } const G = t3Lg(), L = [...cs].map(([c, n]) => ({ c, n, de: G.I.get(G.C.get(c)) })).sort((a, b) => (b.de === m) - (a.de === m) || !!a.de - !!b.de || b.n - a.n), su = Object.keys(T.pl || {}).filter((p) => T.pl[p] === m.id).map((id) => prod(id)).filter(Boolean);
    return `<div class="t3-de"><button class="t3-a" data-a="t3back">‹ Volver al mueble</button><h2>¿Qué va en ${esc(m.n)}?</h2><p class="t3-n">Marca las categorías. Lo que marques aquí sale de donde estaba.</p></div><div class="t3-l t3-cs">${L.map((x) => `<label class="t3-c"><input type="checkbox" data-t3cat="${esc(x.c)}"${x.de === m ? " checked" : ""}><b>${esc(x.c)}</b><small>${x.de ? (x.de === m ? "aquí" : "en " + esc(x.de.n)) : "sin lugar"} · ${x.n}</small></label>`).join("")}</div>${su.length ? `<h3>Productos sueltos aquí</h3><ol class="t3-ol">${su.map((p) => `<li><span>${esc(p.name)}</span><small></small><button class="t3-a" data-a="t3suel" data-id="${esc(p.id)}">Quitar</button></li>`).join("")}</ol>` : ""}<p class="t3-n">¿Un solo producto? Búscalo en «¿Dónde está?» y elige su mueble.</p>`;
  }
  if (m) { const K = T3K[m.k], v = m.k !== "caja" && m.k !== "pta"; return `<div class="t3-de"><button class="t3-a" data-a="t3back">‹ Listo con este mueble</button>${v ? `<label class="t3-no"><span>Nombre</span><input class="inp" data-t3nom="${m.id}" value="${esc(m.n)}" maxlength="26"></label>` : `<h2>${esc(m.n)}</h2>`}<p class="t3-n">${K.n}. Arrástralo en el dibujo para moverlo.</p>${v ? `<p class="t3-n"><b>Aquí va:</b> ${(m.c || []).length ? m.c.map(esc).join(", ") : "nada todavía"}.</p>` : ""}
    <div class="t3-me"><span>Largo <b class="num">${fmtQ(m.w)} m</b></span><button class="t3-b" data-a="t3lar" data-v="-0.2" aria-label="Más corto">−</button><button class="t3-b" data-a="t3lar" data-v="0.2" aria-label="Más largo">+</button><button class="t3-b" data-a="t3gir">Girar</button></div></div>
    <div class="t3-pie">${v ? `<button class="t3-b ok" data-k5 data-a="t3que" data-id="${m.id}">Qué va aquí</button>` : ""}${des}${v ? `<button class="t3-b no" data-a="t3qui">Quitar mueble</button>` : ""}</div>`; }
  const sc = new Set(); for (const p of DB.products) if (p.on !== false && !t3Lugar(p)) sc.add(t3Cat(p));
  return `<div class="t3-de"><h2>${T.ok ? "Acomoda tu tienda" : "Haz que se parezca a tu tienda"}</h2><p class="t3-n">Toca un mueble y arrástralo a su sitio. ${matchMedia("(pointer:coarse)").matches ? "Con dos dedos giras y acercas el dibujo" : "Arrastra el fondo para girar y usa la rueda para acercar"}.</p></div>
    <h3>Tamaño del local</h3><div class="t3-me">${[["w", "Ancho"], ["d", "Fondo"]].map(([k, t]) => `<div><span>${t} <b class="num">${fmtQ(T[k])} m</b></span><button class="t3-b" data-a="t3tam" data-k="${k}" data-v="-0.5" aria-label="${t} menos">−</button><button class="t3-b" data-a="t3tam" data-k="${k}" data-v="0.5" aria-label="${t} más">+</button></div>`).join("")}</div>
    <h3>Agregar un mueble</h3><div class="t3-ag">${Object.keys(T3K).filter((k) => k !== "caja" && k !== "pta" && k !== "exh").concat("exh").map((k) => `<button class="t3-b" data-a="t3mas" data-k="${k}"><b>${T3K[k].n}</b><small>${T3K[k].s}</small></button>`).join("")}</div>
    ${sc.size ? `<h3>Todavía sin lugar</h3><p class="t3-n">${[...sc].slice(0, 12).map(esc).join(", ")}${sc.size > 12 ? ` y ${sc.size - 12} más` : ""}. Toca el mueble donde van y elige «Qué va aquí».</p>` : ""}
    <div class="t3-pie"><button class="t3-b ok" data-k5 data-a="t3ok">${T.ok ? "Listo" : "Así es mi tienda"}</button>${des}<button class="t3-b" data-a="t3cero">Empezar de nuevo</button></div>${S.T.r ? "" : ""}`;
}
const T3_P = { plata: t3PPlata, donde: t3PDonde, rep: t3PRep, marca: t3PMarca, idea: t3PIdea, arm: t3PArm };
const t3Leyenda = () => { const U = t3U(); return U.tab === "plata" ? `<span>Deja poco</span>${T3_COL.map((c) => `<i style="background:${c}"></i>`).join("")}<span>Deja mucho</span>` : ""; };
// Cambia solo el panel y el dibujo (no toda la pantalla): así no se pierde lo que está escrito ni parpadea.
function t3Pinta() {
  const pn = $("#t3pn"), T = t3L(); if (!pn || !T) return render(); const U = t3U(), k = `${U.tab}|${U.sel}|${U.mar}|${U.que ? 1 : 0}|${U.pid}`, st = pn._k === k ? pn.scrollTop : 0; pn.innerHTML = T3_P[U.tab](); pn._k = k; pn.scrollTop = st; const l = $("#t3ley"); if (l) l.innerHTML = t3Leyenda(); const b = $("#t3des"); if (b) b.hidden = !t3Pila.length; t3.V = t3Vista(); t3.T = t3.V.T || T; t3Pide(); fkPaint();
}
VIEWS.tie = function viewTienda(v) {
  const U = t3U(), T = t3L(), tabs = t3Tabs(); if (!tabs.some((x) => x[0] === U.tab)) U.tab = tabs[0][0];
  if (!T) {
    const G = DB.products.length ? t3Grupos() : [], pu = can("ajustes"), z = U.tam == null ? 1 : U.tam;
    v.innerHTML = `<div class="t3"><div class="ph"><h1>Tu tienda en 3D</h1></div><div class="t3-ini"><div><h2>Mira tu tienda como en un mapa</h2><p>La caja dibuja tus estantes con tus productos y los pinta según la plata que deja cada uno. No necesita stock: usa las ventas que ya hiciste.</p>${!DB.products.length ? `<p>Primero agrega tus productos.</p>` : !pu ? `<p>El dueño todavía no arma la tienda. Lo hace con su usuario.</p>` : `<h3>¿De qué tamaño es el local?</h3><div class="t3-tm">${T3_TAM.map(([n, w, d], i) => `<button class="t3-b ${z === i ? "on" : ""}" data-a="t3tama" data-v="${i}" aria-pressed="${z === i}"><b>${n}</b><small>${w} × ${d} metros</small></button>`).join("")}</div><p class="t3-n">Voy a poner ${t3N(G.length, "mueble", "muebles")} según tus categorías. Después tú los acomodas.</p><button class="t3-b ok gr" data-k5 data-a="t3arma">Armar mi tienda</button>`}</div></div></div>`; return;
  }
  t3Cierra(); const m0 = t3Midiendo().length, res = (DB.cfg.t3tr || []).filter((e) => e.fin && !e.st).length;
  v.innerHTML = `<div class="t3 t-${U.tab}"><div class="ph"><h1>Tu tienda en 3D</h1></div>
    <div class="seg tabs2" role="tablist">${tabs.map(([k, t]) => `<button role="tab" aria-selected="${U.tab === k}" class="${U.tab === k ? "on" : ""}" data-a="t3tab" data-t="${k}">${t}${k === "idea" && res ? ` <em class="t3-nn">${res}</em>` : ""}</button>`).join("")}</div>
    <div class="t3-md"><div class="t3-lz">${!T.ok && U.tab !== "arm" && can("ajustes") ? `<p class="t3-ej"><span>Este dibujo lo armé yo. Acomódalo como tu tienda.</span><button class="t3-b" data-a="t3tab" data-t="arm">Acomodar</button></p>` : ""}<div class="t3-cv"><canvas id="t3cv" tabindex="-1" role="img" aria-label="Dibujo en 3D de la tienda. La lista de al lado dice lo mismo en texto."></canvas>
      <div class="t3-ct"><button class="t3-b" data-a="t3gira" title="Girar" aria-label="Girar el dibujo"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 12a8 8 0 1 1-2.6-5.9M20 3v5h-5"/></svg></button><button class="t3-b" data-a="t3zoom" data-v="1.3" aria-label="Acercar">+</button><button class="t3-b" data-a="t3zoom" data-v="0.77" aria-label="Alejar">−</button><button class="t3-b" data-a="t3alto">${t3.pit > 1.2 ? "De costado" : "Desde arriba"}</button></div><p class="t3-ley" id="t3ley">${t3Leyenda()}</p></div></div>
      <aside class="t3-pn" id="t3pn" data-m="${m0}">${T3_P[U.tab]()}</aside></div></div>`;
  const V = t3Vista(); t3Monta($("#t3cv"), V.T || T, V);
  const tb = $(".t3 .tabs2"), on = tb && $(".on", tb); if (on && tb.scrollWidth > tb.clientWidth + 4) tb.scrollLeft = on.offsetLeft - (tb.clientWidth - on.offsetWidth) / 2; // en el celular, la pestaña elegida siempre a la vista
};

/* ---------- 9 · acciones ---------- */
const t3Limpio = () => { const U = t3U(); U.sel = ""; U.que = false; U.mar = ""; U.malo = ""; t3.an = null; t3.z = 1; t3.px = t3.py = 0; };
// Al terminar de acomodar: ¿qué cambió de verdad de sitio? (más de 80 cm, girado o con otras categorías)
function t3Movidos(a, T) { const A = JSON.parse(a), I = new Map(A.m.map((m) => [m.id, m])); return t3Venden(T).filter((m) => { const o = I.get(m.id); return o && (m.c || []).length && (Math.hypot(o.x - m.x, o.y - m.y) > 0.8 || (o.r !== m.r && Math.hypot(o.x - m.x, o.y - m.y) > 0.3)); }).map((m) => ({ m, o: I.get(m.id) })); }
function t3Sale(tab) { // salir de «Acomodar»: si movió muebles de una tienda que ya estaba bien, ofrece medirlo
  const U = t3U(), T = t3L(), a = U.antes; U.antes = null; t3Limpio(); if (tab) U.tab = tab; t3Pila.length = 0; const L = a && T && JSON.parse(a).ok ? t3Movidos(a, T) : []; render();
  if (!L.length || !t3Base({ c: L[0].m.c, p: [] })) return; U.mov = L.slice(0, 3).map(({ m, o }) => ({ id: m.id, o: { id: m.id, x: o.x, y: o.y, r: o.r } })); const n = L.slice(0, 3).map((x) => x.m.n);
  openModal(`<h2>¿También ${n.length > 1 ? "los moviste" : "lo moviste"} en la tienda?</h2><p class="muted">Cambiaste de sitio ${esc(n.length > 1 ? n.slice(0, -1).join(", ") + " y " + n[n.length - 1] : n[0])}. Si ya está así en la tienda, mido ${T3_PRUEBA} días y te digo si vende más ahí.</p><div class="btns h"><button class="btn sec" data-a="close">Solo acomodé el dibujo</button><button class="btn" data-a="t3mide" data-enter autofocus>Sí, mídelo</button></div>`);
}
act({
  t3tab: (el) => { const U = t3U(), T = t3L(), de = U.tab, a = el.dataset.t; if (de === a && T) return; if (de === "arm" && U.antes) return t3Sale(a); t3Limpio(); U.tab = a; if (a === "arm" && T) { U.antes = JSON.stringify(T); t3Pila.length = 0; } render(); },
  t3tama: (el) => { t3U().tam = +el.dataset.v; render(); },
  t3arma: () => need("ajustes", () => { const [, w, d] = T3_TAM[t3U().tam == null ? 1 : t3U().tam]; DB.cfg.t3 = t3Arma(w, d); DB.cfg.t3rep = {}; t3Ver++; log("Tienda en 3D armada", `${w} × ${d} m, ${DB.cfg.t3.m.length} muebles`); save(); Object.assign(t3, { yaw: Math.PI / 4, pit: T3_PIT, z: 1, px: 0, py: 0 }); t3U().tab = ""; t3Limpio(); render(); }),
  t3cero: () => openModal(`<h2>¿Empezar de nuevo?</h2><p class="muted">Se borra el dibujo y lo que elegiste para cada mueble. Tus productos y ventas no se tocan.</p><div class="btns h"><button class="btn sec" data-a="close">No, dejarlo</button><button class="btn red" data-a="t3cerosi" data-enter>Borrar el dibujo</button></div>`),
  t3cerosi: () => need("ajustes", () => { closeModal(); DB.cfg.t3 = null; DB.cfg.t3rep = {}; t3Ver++; t3U().antes = null; t3Limpio(); save(); render(); }),
  t3per: (el) => { t3U().per = +el.dataset.v; t3Pinta(); }, t3met: (el) => { t3U().met = el.dataset.v; t3Pinta(); },
  t3sel: (el) => { const U = t3U(), id = el.dataset.id; U.sel = U.sel === id && U.tab === "rep" ? "" : id; t3Pinta(); },
  t3back: () => { const U = t3U(); if (U.tab === "arm" && U.que) U.que = false; else { U.sel = ""; U.mar = ""; } t3Pinta(); },
  t3sin: () => { const U = t3U(); if (!can("ajustes")) return toast("El dueño todavía no les puso lugar"); U.sel = ""; U.tab = "arm"; U.antes = JSON.stringify(t3L()); render(); },
  t3que: (el) => { const U = t3U(); if (U.tab !== "arm") { U.tab = "arm"; U.antes = JSON.stringify(t3L()); U.sel = el.dataset.id; U.que = true; return render(); } U.sel = el.dataset.id; U.que = true; t3Pinta(); },
  t3ir: (el) => { const U = t3U(); U.tab = "arm"; U.antes = JSON.stringify(t3L()); U.sel = el.dataset.id; render(); },
  t3pid: (el) => { const U = t3U(), p = prod(el.dataset.id), m = p && t3Lugar(p); U.pid = el.dataset.id; t3Pinta(); if (m && t3.w) t3Centra(m.x, m.y, 1.25); },
  t3ya: (el) => { DB.cfg.t3rep = Object.assign({}, DB.cfg.t3rep, { [el.dataset.id]: Date.now() }); t3U().sel = ""; save(); t3Pinta(); },
  t3mar: (el) => { t3U().mar = el.dataset.v; t3Pinta(); },
  t3marwa: () => { const b = t3Marcas().find((x) => x.n === t3U().mar); if (b) window.open("https://wa.me/?text=" + encodeURIComponent(t3MarTxt(b)), "_blank", "noopener"); },
  t3marcop: () => { const b = t3Marcas().find((x) => x.n === t3U().mar); if (b) navigator.clipboard && navigator.clipboard.writeText(t3MarTxt(b)).then(() => toast("Mensaje copiado"), () => toast("No se pudo copiar. Mándalo por WhatsApp")); },
  t3idea: (el) => { t3U().idea = el.dataset.id; const p = $("#t3pn"); t3Pinta(); if (p) p.scrollTop = 0; },
  t3no: (el) => { DB.cfg.t3no = Object.assign({}, DB.cfg.t3no, { [el.dataset.id]: dkey() }); t3U().idea = ""; save(); t3Pinta(); },
  t3hago: (el) => need("ajustes", () => { const i = t3Ideas().find((x) => x.id === el.dataset.id), T = t3L(); if (!i || !i.op) return t3Pinta(); const mb = i.mide && T.m.find((m) => m.id === i.mide), e = { nom: i.t, c: mb ? (mb.c || []).slice() : [], p: i.p || (mb ? Object.keys(T.pl || {}).filter((p) => T.pl[p] === mb.id) : []), x: mb ? Object.keys(T.pl || {}).filter((p) => T.pl[p] !== mb.id) : [] }; if (!t3Empieza(e)) return toast("Necesito al menos 7 días de ventas para poder comparar"); const v = t3Aplica(i.op); if (!v) { DB.cfg.t3tr = DB.cfg.t3tr.filter((x) => x !== e); return toast("No encontré sitio libre junto a la caja. Hazle un espacio en «Acomodar»"); } e.v = v; t3Ver++; t3U().idea = ""; save(); t3Pinta(); toast("Listo. Desde mañana mido si vende más"); }),
  t3deja: (el) => { const e = (DB.cfg.t3tr || []).find((x) => x.id === el.dataset.id); if (e) { e.st = "queda"; save(); render(); } },
  t3atras: (el) => need("ajustes", () => { const e = (DB.cfg.t3tr || []).find((x) => x.id === el.dataset.id); if (!e) return; t3Vuelve(e.v); e.st = "atras"; t3Ver++; save(); render(); toast("Volvió en el dibujo. Regrésalo también en la tienda"); }),
  t3mide: () => { const U = t3U(), T = t3L(); closeModal(); let n = 0; (U.mov || []).forEach(({ id, o }) => { const m = T.m.find((x) => x.id === id); if (m && t3Empieza({ nom: `${m.n}, en otro sitio`, c: (m.c || []).slice(), p: Object.keys(T.pl || {}).filter((p) => T.pl[p] === id), x: Object.keys(T.pl || {}).filter((p) => T.pl[p] !== id), v: { m: o } })) n++; }); U.mov = null; if (n) { save(); U.tab = "idea"; render(); toast("Listo. Desde mañana mido si vende más"); } },
  t3ok: () => { const T = t3L(); if (!T.ok) { T.ok = true; t3Ver++; t3U().antes = null; log("Tienda en 3D", "El dueño confirmó cómo es su tienda"); save(); } t3Sale("plata"); },
  t3mas: (el) => { const k = el.dataset.k, K = T3K[k], T = t3L(), L = []; for (let y = 0.1; y < T.d; y += 0.2) for (let x = 0.1; x < T.w; x += 0.2) for (let r = 0; r < 4; r++) L.push([Math.hypot(x - T.w / 2, y - T.d / 2) - (K.pared ? 100 * (r === 0 && y < K.d ? 1 : r === 1 && x < K.d ? 1 : r === 3 && T.w - x < K.d ? 1 : 0) : 0), x, y, r]); L.sort((a, b) => a[0] - b[0]); const m = { id: t3Id(), k, n: K.n, x: 0, y: 0, r: 0, w: K.w, c: [] }; for (const w of [K.w, (K.w + K.min) / 2, K.min]) for (const [, x, y, r] of L) { Object.assign(m, { x: r2(x), y: r2(y), r, w: r2(w) }); if (K.pared) { if (r === 0 && y < K.d) m.y = K.d / 2; if (r === 1 && x < K.d) m.x = K.d / 2; if (r === 3 && T.w - x < K.d) m.x = r2(T.w - K.d / 2); } if (t3Cabe(T, m)) { t3Edita((t) => t.m.push(m)); t3U().sel = m.id; return t3Pinta(); } } toast("No hay espacio libre. Agranda el local o quita un mueble"); },
  t3qui: () => { const U = t3U(); t3Edita((T) => { T.m = T.m.filter((m) => m.id !== U.sel); Object.keys(T.pl || {}).forEach((p) => { if (T.pl[p] === U.sel) delete T.pl[p]; }); }); U.sel = ""; t3Pinta(); toast("Mueble quitado. «Deshacer» lo devuelve"); },
  t3lar: (el) => { const U = t3U(), T = t3L(), m = T.m.find((x) => x.id === U.sel); if (!m) return; const K = T3K[m.k], w = r2(Math.max(K.min, Math.min(K.max, m.w + +el.dataset.v))), o = Object.assign({}, m, { w }), e = m.r % 2 ? "y" : "x", c0 = m[e]; if (w === m.w) return; for (const c of [0, 0.1, -0.1]) { o[e] = c0 + c; const f = t3Pie(o); o.x = r2(o.x + Math.max(0, -f[0]) - Math.max(0, f[2] - T.w)); o.y = r2(o.y + Math.max(0, -f[1]) - Math.max(0, f[3] - T.d)); if (t3Cabe(T, o)) { t3Edita(() => Object.assign(m, { w, x: o.x, y: o.y })); return t3Pinta(); } } toast("No entra: choca con otro mueble"); },
  t3gir: () => { const U = t3U(), T = t3L(), m = T.m.find((x) => x.id === U.sel); if (!m) return; for (let i = 1; i < 4; i++) { const o = Object.assign({}, m, { r: (m.r + i) % 4 }), f = t3Pie(o); o.x = r2(o.x + Math.max(0, -f[0]) - Math.max(0, f[2] - T.w)); o.y = r2(o.y + Math.max(0, -f[1]) - Math.max(0, f[3] - T.d)); if (t3Cabe(T, o)) { t3Edita(() => Object.assign(m, { r: o.r, x: o.x, y: o.y })); return t3Pinta(); } } toast("No entra girado. Hazle espacio primero"); },
  t3tam: (el) => { const T = t3L(), k = el.dataset.k, v = r2(Math.max(3, Math.min(30, T[k] + +el.dataset.v))), d = v - T[k]; if (!d) return; const a = JSON.stringify(T), B = JSON.parse(a); B[k] = v; const e = k === "w" ? "x" : "y"; if (d) B.m.forEach((m) => { const f = t3Pie(m), l = k === "w" ? f[2] : f[3]; if (l > T[k] - 0.3) m[e] = r2(m[e] + d); }); if (B.m.some((m) => !t3Cabe(B, m))) return toast("Primero mueve los muebles: así no entran"); t3Edita((t) => { t.w = B.w; t.d = B.d; B.m.forEach((m, i) => Object.assign(t.m[i], { x: m.x, y: m.y })); }); t3Pinta(); },
  t3suel: (el) => { t3Edita((T) => { delete T.pl[el.dataset.id]; }); t3Pinta(); },
  t3des: () => { const a = t3Pila.pop(); if (!a) return; DB.cfg.t3 = JSON.parse(a); t3Ver++; const U = t3U(); if (!DB.cfg.t3.m.some((m) => m.id === U.sel)) U.sel = ""; save(); t3Pinta(); },
  t3gira: () => t3Va({ yaw: t3.yaw + Math.PI / 4 }), t3zoom: (el) => { const z = Math.max(0.7, Math.min(4, t3.z * +el.dataset.v)); t3Va(z <= 1.02 ? { z, px: 0, py: 0 } : { z, px: (t3.px * z) / t3.z, py: (t3.py * z) / t3.z }); },
  t3alto: (el) => { const a = t3.pit > 1.2; t3Va({ pit: a ? T3_PIT : T3_ALTO, yaw: a ? Math.PI / 4 : 0, px: 0, py: 0, z: 1 }); const b = $(".t3-ct [data-a=t3alto]") || el; if (b) b.textContent = a ? "Desde arriba" : "De costado"; fkPaint(); },
  t3print: () => { const R = t3Reponer(); if (!R.ruta.length) return toast("No hay nada que reponer"); printHtml(`<h3>${esc(DB.biz.name)}</h3><div class="c doc"><b>REPONER</b></div><div class="c">${fmtDT(Date.now())}</div>${R.ruta.map((o, i) => `<hr><div class="l"><b>${i + 1}. ${esc(o.m.n)}</b></div>${o.L.map((x) => `<div class="l"><span>[ ] ${esc(x.p.name)}</span><span>${t3Q(x.q, x.p)}</span></div>`).join("")}`).join("")}`); },
});
document.addEventListener("input", (e) => { const t = e.target; if (t.id === "t3q") { const U = t3U(); U.q = t.value; const r = $("#t3res"); if (r) r.innerHTML = t3Resu(t3Busca(U.q), U); } });
document.addEventListener("change", (e) => {
  const d = e.target.dataset || {}, U = t3U(); if (d.t3cat != null) { if (e.target.checked) t3Pon(d.t3cat, U.sel); else t3Edita((T) => { const m = T.m.find((x) => x.id === U.sel); if (m) m.c = (m.c || []).filter((c) => c !== d.t3cat); }); t3Pinta(); }
  else if (d.t3nom) { const n = e.target.value.trim(); if (n) t3Edita((T) => { const m = T.m.find((x) => x.id === d.t3nom); if (m) m.n = n; }); t3Pinta(); }
  else if (d.t3lug != null && e.target.value) { t3Edita((T) => { const p = prod(d.t3lug); T.pl = T.pl || {}; delete T.pl[d.t3lug]; t3Ver++; if (p && t3Lg().C.get(t3Cat(p)) !== e.target.value) T.pl[d.t3lug] = e.target.value; }); t3Pinta(); }
});
document.addEventListener("keydown", (e) => { if (e.key === "Enter" && e.target.id === "t3q") { e.preventDefault(); e.stopPropagation(); const b = $("#t3res [data-a=t3pid]"); if (b) { b.click(); const q = $("#t3q"); if (q) { q.focus(); q.select(); } } } }, true);
