/* ===================== 10 · INTERFAZ: estado, imágenes, avisos, ventanas, navegación ===================== */
const ui = { tab: "venta", q: "", cat: "", user: null, date: dkey(), range: "hoy", from: dkey(), to: dkey(), pay: null, locked: false, sel: null, pq: "", ptab: "lista", cq: "", vq: "", vtab: "ventas", rscope: "local", atab: "negocio", kxp: "" };
const DESK = () => window.matchMedia("(min-width:960px)").matches;
const A = {}; // acciones: data-a="nombre" en cualquier botón
const act = (o) => Object.assign(A, o);

/* ---------- imágenes de productos ---------- */
const IMGMAP = [
  [/papas? (fritas|lays)|papitas|\bchips|pringles|doritos|chizito|cuates|piqueo/, "papas_fritas"],
  [/sandwich|sanguche|butifarra|\btriple\b/, "sandwich"], [/hamburguesa/, "hamburguesa"], [/pizza/, "pizza"],
  [/\bsopa|\bcaldo|ramen|aji-no-men|maruchan|calducho/, "sopa"], [/\btamal|humita/, "tamal"],
  [/manzana verde/, "manzana_verde"], [/manzana/, "manzana"], [/panqueque|pancake/, "panqueque"], [/\bpanal|biberon|mamadera/, "biberon"],
  [/papaya/, "papaya"], [/\bmelon/, "melon"], [/pan frances|baguette|ciabatta/, "pan_frances"], [/croissant|cachito/, "croissant"],
  [/paneton|\bkeke|queque|cupcake|muffin|pionono/, "keke"], [/\btorta|pastel/, "torta"],
  [/\bpan\b|\bpanes\b|tostada|\bmolde\b|bizcocho/, "pan"],
  [/tomate/, "tomate"], [/\bcol\b|repollo/, "col"], [/lechuga|espinaca|acelga|\bapio/, "lechuga"], [/cebolla/, "cebolla"],
  [/\bpapas?\b|olluco|\byuca/, "papa"], [/camote/, "camote"], [/beterraga|betarraga|remolacha/, "beterraga"], [/zanahoria|\bnabo/, "zanahoria"], [/\bajos?\b/, "ajo"],
  [/pimiento (rojo|morron)|pimenton/, "pimiento_rojo"], [/pimiento amarillo/, "pimiento_amarillo"], [/pimiento/, "pimiento"], [/\baji\b|rocoto|\bchile\b/, "aji"], [/zapallito|calabac|zucchini/, "zapallito"], [/pepino/, "pepino"],
  [/brocoli|coliflor/, "brocoli"], [/choclo|\bmaiz|\bcancha\b/, "choclo"], [/berenjena/, "berenjena"], [/palta|aguacate/, "palta"],
  [/limon amarillo/, "limon_amarillo"], [/limon|\blima\b/, "limon"], [/champi|\bhongo/, "champinon"], [/\bkion|jengibre/, "kion"], [/arveja|vainita|\bhaba/, "arveja"],
  [/maracuy|granadilla/, "maracuya"], [/\bgranadas?\b/, "granada"], [/ciruela/, "ciruela"], [/esparrago/, "esparrago"], [/\bporo\b|puerro/, "poro"],
  [/frejol|frijol|lenteja|pallar|garbanzo|menestra/, "menestra"], [/aceituna/, "aceituna"],
  [/culantro|perejil|hierbabuena|huacatay|albahaca|\bmenta\b|oregano|romero/, "hierbas"],
  [/platano|banana|guineo/, "platano"], [/mandarina|tangelo|clementina/, "mandarina"], [/toronja|pomelo/, "toronja"], [/naranja/, "naranja"], [/\bmango/, "mango"], [/\bpinas?\b/, "pina"],
  [/\buvas?\b/, "uva"], [/fresa|frutilla/, "fresa"], [/\bperas?\b/, "pera"], [/durazno|melocoton|nectarin/, "durazno"], [/sandia/, "sandia"],
  [/cereza|guinda/, "cereza"], [/\bkiwi/, "kiwi"], [/\bcoco\b/, "coco"],
  [/\barroz/, "arroz"], [/avena|quinua|\btrigo|cereal|kiwicha|harina|semola/, "cereal"],
  [/huevo/, "huevo"], [/leche|yogur/, "leche"], [/queso/, "queso"], [/mantequilla|margarina/, "mantequilla"],
  [/\bsal\b/, "sal"], [/\bmiel\b/, "miel"], [/mermelada|mayonesa|ketchup|mostaza|\bsalsa|manjar|frasco/, "frasco"],
  [/\batun|sardina|conserva|\blata\b|filete de/, "conserva"], [/fideo|tallarin|spaghetti|macarron|canuto|tornillo|\bpasta\b|codito/, "fideos"],
  [/aceite/, "aceite"], [/vinagre|sillao|\bsoya\b|botella/, "botella"],
  [/chocolate|sublime|cua cua|beso de moza|princesa|wafer/, "chocolate"], [/caramelo|gomita|chicle|marshmallow|golosina/, "caramelo"], [/chupetin|chupete|\bpaleta\b/, "chupetin"],
  [/galleta|\bsoda\b|vainilla|\boreo|casino|morocha|chomp/, "galleta"], [/canchita|popcorn|palomita/, "canchita"], [/\bmani\b|pecana|\bnuez|almendra/, "mani"],
  [/\bdonas?\b|picaron/, "dona"], [/helado|frio rico/, "helado"],
  [/\bagua\b|san luis|\bcielo\b/, "agua"], [/cerveza|pilsen|cusquena|\bcristal\b/, "cerveza"], [/\bvino|pisco|\bron\b|whisky|vodka|coctel/, "vino"],
  [/espumante|champan|sidra/, "espumante"], [/\bjugo|nectar|frugos|\bpulp|cifrut|chicha/, "jugo"], [/\bcafe\b|nescafe|kirma|altomayo/, "cafe"],
  [/\bte\b|infusion|manzanilla|\banis\b|hierba luisa|mate de/, "te"], [/\bmate\b/, "mate"],
  [/gaseosa|\bcola\b|\bkola\b|\bcoca\b|sprite|fanta|pepsi|guarana|seven up|7 ?up|bebida|refresco|energizante|\bvolt\b|gatorade|sporade/, "gaseosa"],
  [/pollo|gallina|pechuga|\balitas?\b/, "pollo"], [/chancho|cerdo|costilla|chuleta/, "cerdo"], [/tocino|jamon|chorizo/, "tocino"],
  [/salchicha|hot ?dog/, "salchicha"], [/carne|\bres\b|bistec|\blomo\b|molida|guiso/, "carne"],
  [/pescado|jurel|bonito|tilapia|trucha|caballa|merluza/, "pescado"], [/langostino|camaron|marisco/, "langostino"],
  [/detergente|\bace\b|bolivar|\bopal\b|ariel|suavizante|lejia|clorox|limpiador|poett/, "detergente"],
  [/papel bond|cuaderno|\bblock\b/, "cuaderno"], [/jabon/, "jabon"], [/esponja|lavavajilla|sapolio/, "esponja"],
  [/papel|servilleta/, "papel"], [/cepillo|pasta dental|dental|colgate|kolynos/, "cepillo"],
  [/shampoo|champu|acondicionador|crema|locion|desodorante|\bgel\b/, "shampoo"], [/escoba|recogedor|trapeador/, "escoba"], [/\bbalde|\btina\b|batea/, "balde"],
  [/cigarr|hamilton|marlboro|lucky/, "cigarro"], [/\bbolsas?\b/, "bolsa"], [/taper|descartable|tecnopor/, "taper"],
  [/hielo|cubito/, "hielo"], [/\bvelas?\b/, "vela"], [/pastilla|paracetamol|panadol|ibuprofeno|medicina|jarabe|aspirina/, "medicina"],
  [/\bpilas?\b|bateria|duracell/, "pilas"], [/\bfoco|lampara/, "foco"], [/perro|ricocan|mimaskot|canbo/, "perro"], [/\bgato|whiskas|michi/, "gato"],
  [/lapiz|lapicero|plumon|borrador|colores/, "lapiz"], [/juguete|peluche|pelota/, "peluche"], [/labial|maquillaje|esmalte|rimel/, "labial"], [/recarga|servicio/, "billete"]
];
const CATMAP = [[/verdur|hortaliza/, "brocoli"], [/fruta/, "manzana"], [/licor|cerveza|vino/, "cerveza"], [/bebida|gaseosa|refresco/, "gaseosa"], [/lacteo|leche/, "leche"], [/panader|\bpan/, "pan"], [/carne|pollo|embutido/, "carne"], [/pescad|marisco/, "pescado"], [/limpieza/, "detergente"], [/higiene|cuidado|perfum|tocador/, "shampoo"], [/golosina|dulce|confite/, "caramelo"], [/snack|piqueo/, "canchita"], [/abarrote/, "canasta"], [/farmacia|botica|medic/, "medicina"], [/mascota/, "perro"], [/libreria|util|escolar/, "lapiz"], [/bazar|plastico/, "bolsa"], [/comida|menu|plato|cocina/, "sopa"], [/helado/, "helado"]];
const IMGNAME = { tomate: "Tomate", lechuga: "Lechuga", cebolla: "Cebolla", papa: "Papa", zanahoria: "Zanahoria", ajo: "Ajo", pimiento: "Pimiento", aji: "Ají", pepino: "Pepino", brocoli: "Brócoli", choclo: "Choclo", berenjena: "Berenjena", palta: "Palta", limon: "Limón", limon_amarillo: "Limón amarillo", papaya: "Papaya", col: "Col", mandarina: "Mandarina", toronja: "Toronja", maracuya: "Maracuyá", granada: "Granada", ciruela: "Ciruela", esparrago: "Espárrago", poro: "Poro", beterraga: "Beterraga", zapallito: "Zapallito", pimiento_rojo: "Pimiento rojo", pimiento_amarillo: "Pimiento amarillo", champinon: "Champiñón", kion: "Kion", arveja: "Arveja", menestra: "Menestras", camote: "Camote", aceituna: "Aceituna", hierbas: "Hierbas", platano: "Plátano", manzana: "Manzana", manzana_verde: "Manzana verde", naranja: "Naranja", mango: "Mango", pina: "Piña", uva: "Uva", fresa: "Fresa", pera: "Pera", durazno: "Durazno", sandia: "Sandía", melon: "Melón", cereza: "Cereza", kiwi: "Kiwi", coco: "Coco", arroz: "Arroz", cereal: "Cereales", pan: "Pan", pan_frances: "Pan francés", croissant: "Cachito", huevo: "Huevo", huevos: "Huevos", leche: "Leche", queso: "Queso", mantequilla: "Mantequilla", sal: "Sal", miel: "Miel", frasco: "Frasco", conserva: "Conserva", fideos: "Fideos", aceite: "Aceite", botella: "Botella", chocolate: "Chocolate", caramelo: "Caramelo", chupetin: "Chupetín", galleta: "Galleta", canchita: "Canchita", mani: "Maní", dona: "Dona", keke: "Keke", torta: "Torta", pastel: "Pastel", helado: "Helado", helado_cono: "Helado de cono", gaseosa: "Gaseosa", agua: "Agua", cerveza: "Cerveza", brindis: "Cervezas", vino: "Vino", espumante: "Espumante", jugo: "Jugo", cafe: "Café", te: "Té", mate: "Mate", vaso: "Vaso", biberon: "Biberón", carne: "Carne", pollo: "Pollo", cerdo: "Cerdo", tocino: "Tocino", pescado: "Pescado", langostino: "Langostino", salchicha: "Hot dog", jabon: "Jabón", detergente: "Detergente", esponja: "Esponja", papel: "Papel", cepillo: "Cepillo", shampoo: "Shampoo", escoba: "Escoba", balde: "Balde", cigarro: "Cigarro", caja: "Caja", carrito: "Carrito", bolsa: "Bolsa", canasta: "Canasta", taper: "Táper", sandwich: "Sándwich", hamburguesa: "Hamburguesa", papas_fritas: "Papitas", pizza: "Pizza", sopa: "Sopa", tamal: "Tamal", pretzel: "Pretzel", panqueque: "Panqueque", hielo: "Hielo", dinero: "Dinero", billete: "Billete", vela: "Vela", galleta_arroz: "Galleta de arroz", medicina: "Medicina", pilas: "Pilas", foco: "Foco", perro: "Perro", gato: "Gato", cuaderno: "Cuaderno", lapiz: "Lápiz", peluche: "Peluche", labial: "Labial" };
const imgKeyMemo = new Map();
function imgKey(p) {
  if (p.img && /^(lib|foto):/.test(p.img)) return p.img.slice(p.img.indexOf(":") + 1);
  const mk = p.name + "\u0001" + (p.cat || ""), hit = imgKeyMemo.get(mk); if (hit) return hit;
  const v = imgKeyCalc(p); if (imgKeyMemo.size > 40000) imgKeyMemo.clear(); imgKeyMemo.set(mk, v); return v;
}
function imgKeyCalc(p) {
  const n = norm(p.name);
  for (const [re, k] of IMGMAP) if (re.test(n)) return k;
  const c = norm(p.cat);
  for (const [re, k] of CATMAP) if (re.test(c)) return k;
  return "caja";
}
const FOTO = () => window.CF_FOTO || {};
// "foto": fotografía real (de la tienda o del celular); "art": ilustración 3D sobre fondo de color.
const imgKindMemo = new WeakMap();
function imgKind(p) {
  if (!p) return "art";
  if (p.img && p.img.startsWith("data:")) return "foto";
  if (p.img && p.img.startsWith("lib:")) return "art";
  if (!window.CF_FOTO) return "art"; // las fotos aún no llegan (arranque): todo es ilustración, sin calcular la clave de cada producto
  const F = FOTO(), c = imgKindMemo.get(p);
  if (c && c.F === F && c.n === p.name && c.c === p.cat && c.i === p.img) return c.k;
  const k = F[imgKey(p)] ? "foto" : "art"; imgKindMemo.set(p, { F, n: p.name, c: p.cat, i: p.img, k }); return k;
}
// Las imágenes viven como texto (data:) en img.js, fotos.js y en la ficha del producto. Pegarlas tal cual en el HTML
// obliga al navegador a leer cientos de KB en cada pintada; se convierten una sola vez en una dirección corta (blob:).
const imgBlob = new Map();
function bu(key, uri) {
  if (!uri || uri.slice(0, 5) !== "data:") return uri || "";
  key += "|" + uri.length;
  let u = imgBlob.get(key); if (u) return u;
  try {
    const i = uri.indexOf(","), bin = atob(uri.slice(i + 1)), b = new Uint8Array(bin.length);
    for (let j = 0; j < bin.length; j++) b[j] = bin.charCodeAt(j);
    u = URL.createObjectURL(new Blob([b], { type: uri.slice(5, uri.indexOf(";")) }));
  } catch (e) { return uri; }
  imgBlob.set(key, u); return u;
}
const IB = (k) => bu("i:" + k, (window.CF_IMG || {})[k]);
const FB = (k) => bu("f:" + k, FOTO()[k]);
function imgSrc(p) {
  if (p && p.img && p.img.startsWith("data:")) return bu("p:" + p.id, p.img);
  const k = imgKey(p);
  if (imgKind(p) === "foto") return FB(k);
  return IB(k) || IB("caja");
}
// pick (opcional) = Map categoría → producto ya elegido en una sola pasada (paintCats); sin él busca como antes.
const catPick = () => { const f = new Map(), a = new Map();
  for (const x of DB.products) { const c = x.cat; if (!c || f.has(c)) continue; if (!a.has(c)) a.set(c, x); if (imgKind(x) === "foto") f.set(c, x); }
  a.forEach((x, c) => { if (!f.has(c)) f.set(c, x); }); return f; };
const catImg = (c, pick) => {
  if (c === "__top") return IB("carrito"); if (c === "__fav") return IB("canasta");
  const p = pick ? pick.get(c) : DB.products.find((x) => x.cat === c && imgKind(x) === "foto") || DB.products.find((x) => x.cat === c);
  if (p) return imgSrc(p);
  const n = norm(c); for (const [re, k] of CATMAP) if (re.test(n)) return FB(k) || IB(k);
  return IB("caja");
};
// img.js y fotos.js pesan más de 900 KB: se bajan DESPUÉS de que la caja ya está lista (con la cola libre) y, al llegar,
// se vuelve a pintar la pantalla para que salgan las imágenes. Mientras tanto se ven las letras de cada producto.
const libUrl = (n) => n + ((window.CF_V || {})[n] ? "?v=" + window.CF_V[n] : "");
function libsLater() {
  const falta = [["img.js", "CF_IMG"], ["fotos.js", "CF_FOTO"]].filter(([, g]) => !window[g]);
  if (!falta.length) return;
  let n = falta.length;
  // Al llegar se repinta UNA vez (sin rehacer toda la pantalla de venta) y las fotos de los productos se preparan después,
  // en ratos libres, sin volver a pintar al final (antes, con 6 600 productos, la NCR repintaba todo justo al cobrar).
  // Solo en «Fichas con fotos» se ven las de todos; en Vitrina y Escáner cada foto se prepara cuando sale (con 6 600 productos era casi un segundo de trabajo al abrir).
  const fin = () => { if (!--n) { imgRefresh(0); if (DB.cfg.view === "tiles") calentar(DB.products.slice(), 0); } };
  const bajar = () => falta.forEach(([f]) => { const s = document.createElement("script"); s.src = libUrl(f); s.async = true; s.onload = fin; s.onerror = fin; document.head.appendChild(s); });
  if (window.requestIdleCallback) requestIdleCallback(bajar, { timeout: 2500 }); else setTimeout(bajar, 600);
}
// Convierte las imágenes de los productos en tandas chicas (así la primera pintada con fotos no se traba en equipos lentos).
function calentar(l, i) {
  const t0 = performance.now();
  for (; i < l.length && performance.now() - t0 < 8; i++) try { imgSrc(l[i]); } catch (e) {}
  if (i < l.length) (window.requestIdleCallback ? requestIdleCallback(() => calentar(l, i), { timeout: 1000 }) : setTimeout(() => calentar(l, i), 30));
}
// Volver a pintar porque llegaron imágenes o cambios de otro equipo. En Vender NO se rehace la pantalla: solo cambian el
// ticket, las categorías y las fichas/vitrina si de verdad son distintas (así no pestañea ni se cierra lo que estás haciendo).
function imgRefresh(tries) {
  if (ui.tab === "venta" && $("#grid") && !ui.locked) { softSale(); return; }
  const a = document.activeElement, lk = $("#lock"), escribiendo = a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName) && a.value;
  if (ui.locked || (lk && !lk.hidden) || escribiendo || modalOpen()) { if (tries < 24) setTimeout(() => imgRefresh(tries + 1), 1500); return; }
  render();
}
function softSale() {
  document.body.dataset.tienda = DB.biz.name || "";
  const br = $(".brandrow > b"); if (br && br.textContent !== (DB.biz.name || "Caja Fácil")) br.textContent = DB.biz.name || "Caja Fácil";
  paintSale(); paintNav();
}
// Cartulinas fosforescentes de mercado: el color del precio de cada producto.
const CARDS = ["#FFE53D", "#9BEA5A", "#FF9A3D", "#6FD3FF", "#FF6FB0", "#FFFFFF"];
const CARDNAME = ["Amarillo", "Verde", "Naranja", "Celeste", "Rosado", "Blanco"];
const OLDTINT = { "#E8F5E9": 1, "#FFF3E0": 2, "#E3F2FD": 3, "#FCE4EC": 4, "#F3E5F5": 4, "#E0F7FA": 3, "#FFFDE7": 0, "#EFEBE9": 5 };
const CATCARD = [[/verdur|hortaliza/, 1], [/fruta/, 2], [/bebida|gaseosa|refresco|licor|cerveza|\bagua/, 3], [/snack|golosina|dulce|confite|piqueo/, 4], [/abarrote/, 0], [/lacteo|leche|queso/, 5], [/panader|\bpan/, 2], [/limpieza|higiene|tocador|aseo/, 3], [/carne|pollo|embutido|pescad/, 4]];
function tintOf(p) {
  const c = String(p.color || "").toUpperCase();
  if (c) return CARDS.includes(c) ? c : OLDTINT[c] != null ? CARDS[OLDTINT[c]] : c;
  const n = norm(p.cat || "");
  for (const [re, i] of CATCARD) if (re.test(n)) return CARDS[i];
  return CARDS[[...norm(p.cat || p.name)].reduce((a, ch) => a + ch.charCodeAt(0), 0) % 5];
}
// Cuadrito de color con las iniciales del producto (fichas tipo Square; 3 dic 2026): usa el color de cartulina (tintOf).
const PIN_STOP = /^(de|del|la|el|los|las|y|con|en|x|ml|l|lt|lts|kg|kgs|g|gr|grs|und|unid|un|pack|cc|oz)$/i;
function pinIni(n) {
  const w = String(n || "?").split(/\s+/).filter((x) => /^\p{L}/u.test(x) && !PIN_STOP.test(x.replace(/\.$/, "")));
  if (!w.length) return esc(String(n || "?").slice(0, 2));
  return esc(w.length > 1 ? (w[0][0] + w[1][0]).toUpperCase() : w[0].slice(0, 1).toUpperCase() + w[0].slice(1, 2).toLowerCase());
}
const pinHtml = (p) => { const c = tintOf(p); return `<em class="pin${c === "#FFFFFF" ? " blanco" : ""}" style="--cc:${c}" aria-hidden="true">${pinIni(p.name)}</em>`; };
const pimg = (p, cls = "pim") => { const s = imgSrc(p); return s ? `<img class="${cls} k-${imgKind(p)}" src="${s}" alt="" loading="lazy" decoding="async">` : `<span class="${cls} noimg" aria-hidden="true">${esc((p.name || "?").slice(0, 1).toUpperCase())}</span>`; };
// Foto tomada con el celular o elegida de la PC: se recorta cuadrada y se achica para que ocupe poco.
function readPhoto(file, cb) {
  if (!file) return;
  const img = new Image(), url = URL.createObjectURL(file);
  img.onload = () => {
    const S = 320, c = document.createElement("canvas"); c.width = c.height = S;
    const x = c.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, S, S);
    const r = Math.max(S / img.width, S / img.height), w = img.width * r, h = img.height * r;
    x.drawImage(img, (S - w) / 2, (S - h) / 2, w, h); URL.revokeObjectURL(url);
    cb(c.toDataURL("image/jpeg", 0.82));
  };
  img.onerror = () => { URL.revokeObjectURL(url); toast("No se pudo leer esa imagen"); };
  img.src = url;
}

/* ---------- sonido y avisos ---------- */
// El sonido se prende con la primera tecla o toque (el lector escribe ~0,1 s antes del «bip», así suena al instante) y se apaga solo a los 2 min
// sin tocar nada: prendido y callado, Chrome seguía «tocando silencio» 100 veces por segundo todo el día (1 ene 2027). Mientras se atiende
// queda prendido, para que el «bip» de cada producto no llegue tarde.
const AC_DUERME = 12e4;
let ac, acT = 0, acU = 0;
function acVivo() {
  if (!(DB.cfg && DB.cfg.mute)) try {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)();
    if (ac.state !== "running") ac.resume().catch(() => {});
    acU = Date.now(); if (!acT) acT = setTimeout(acDuerme, AC_DUERME);
  } catch (e) {}
}
function acDuerme() { const f = acU + AC_DUERME - Date.now(); if (f > 50) { acT = setTimeout(acDuerme, f); return; } acT = 0; try { if (ac && ac.state === "running") ac.suspend().catch(() => {}); } catch (e) {} }
["pointerdown", "keydown"].forEach((ev) => addEventListener(ev, acVivo, { capture: true, passive: true }));
function beep(ok = true) {
  if (DB.cfg.mute) return;
  acVivo();
  if (ac) try {
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = "sine"; o.frequency.value = ok ? 880 : 200;
    g.gain.setValueAtTime(0.08, ac.currentTime); g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + 0.12);
    o.connect(g); g.connect(ac.destination); o.start(); o.stop(ac.currentTime + 0.13);
  } catch (e) {}
  if (!ok && navigator.vibrate) navigator.vibrate(60);
}
let toastT;
function toast(msg, long) {
  const t = $("#toast"); if (!t) return;
  t.textContent = msg; t.classList.add("show");
  if (long && typeof helpToastAdd === "function") helpToastAdd(t, msg); // «Pedir ayuda a Luis» (71-ayuda.js)
  clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove("show"), long ? 4200 : 2400);
}

/* ---------- ventanas ---------- */
let modalBack = null;
// Marcas para el CSS (24 dic 2026): antes el CSS preguntaba «¿la página tiene adentro…?» con body:has(…), y por eso cada cambio
// chico (un producto, la hora, el afiche que se turna) obligaba al navegador a recalcular TODA la pantalla. Ahora lo dice el código.
const marca = (c, on) => { const l = document.body.classList; if (l.contains(c) !== !!on) l.toggle(c, !!on); };
// Ventanas con su propio diseño (ficha del producto, contar la caja, voz…): las demás usan el diseño común.
const SHEET_PROPIA = ":scope>#pe,:scope>.arqv,:scope>.arqfin,:scope>.vzbox,:scope>.remfresh";
function openModal(html, cls = "") {
  // El foco se suelta antes solo si está dentro de la ventana que se reemplaza; si está afuera (el buscador), después de
  // poner la ventana: así el navegador calcula los estilos una sola vez y no dos (mega optimización, 8 dic 2026).
  const m = $("#modal"), ae = document.activeElement, dentro = !!(ae && ae !== document.body && m.contains(ae));
  if (dentro && ae.blur) ae.blur();
  ui.mk = "";
  const sh = $(".sheet", m), st = m.hidden ? 0 : sh.scrollTop; sh.className = "sheet " + cls; sh.innerHTML = html; if (sh.querySelector(SHEET_PROPIA)) sh.classList.add("propia"); marca("m-mnu", sh.classList.contains("mnu")); m.hidden = false; if (st) sh.scrollTop = 0;
  document.body.classList.add("noscroll");
  if (!dentro && ae && ae !== document.body && ae.blur) ae.blur();
  const f = $("[autofocus]", m); if (f && (DESK() || f.dataset.mfocus !== undefined)) setTimeout(() => { f.focus(); if (f.select && f.value) f.select(); }, 60);
}
// Al cerrar con el mouse o el dedo, el fondo oscuro se desvanece en 160 ms (antes desaparecía de golpe junto con la
// ventana y se veía como un pestañeo). Con el teclado, en modo rápido o con movimiento reducido: al instante.
function modalGhost(m) {
  const h = document.documentElement;
  if (m.hidden || h.dataset.input === "kbd" || h.classList.contains("lite") || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const g = document.createElement("div"); g.className = "modal mghost"; g.setAttribute("aria-hidden", "true");
  document.body.appendChild(g);
  requestAnimationFrame(() => requestAnimationFrame(() => g.classList.add("out")));
  setTimeout(() => g.remove(), 260);
}
function closeModal() {
  const m = $("#modal"), ae = document.activeElement; if (ae && ae !== document.body && m.contains(ae)) ae.blur(); // igual que en render(): soltar el foco antes de vaciar
  ui.hel = null; modalGhost(m); m.hidden = true; m.classList.remove("na"); $(".sheet", m).innerHTML = ""; document.body.classList.remove("noscroll"); marca("m-mnu", false);
  const pg = ui.mk === "pay"; ui.pay = null; ui.mk = ""; ui.ll = null; stopScaleRead(); stopCam(); stopVoz(); if (pg) stPaint();
  if (ui.lost) setTimeout(() => { if (ui.lost && !ui.lostBusy && !modalOpen() && !ui.locked) lostUI(); }, 60); // la caja abrió vacía: la elección no se puede saltar
  const b = modalBack; modalBack = null; if (b) return b();
  focusQ();
}
const modalOpen = () => !$("#modal").hidden;
function confirmBox(msg, label, cb, danger = true, detail = "") {
  openModal(`<h2>${esc(msg)}</h2>${detail ? `<p class="muted" style="margin-bottom:6px">${detail}</p>` : ""}<div class="btns h"><button class="btn sec" data-a="close">Cancelar</button><button class="btn ${danger ? "red" : ""}" id="cfYes" data-enter>${esc(label)}</button></div>`);
  $("#cfYes").onclick = (e) => { e.stopPropagation(); closeModal(); cb(); };
}
// Pide un dato (motivo, nombre, monto...) en una ventana pequeña.
function promptBox(o, cb) {
  openModal(`<h2>${esc(o.title)}</h2>${o.text ? `<p class="muted" style="margin-bottom:12px">${o.text}</p>` : ""}
    <label class="fld"><span>${esc(o.label)}</span>${o.area ? `<textarea class="inp" id="pbv" rows="3" placeholder="${esc(o.ph || "")}" autofocus>${esc(o.value || "")}</textarea>` : `<input class="inp ${o.num ? "num" : ""}" id="pbv" ${o.num ? 'inputmode="decimal"' : ""} value="${esc(o.value || "")}" placeholder="${esc(o.ph || "")}" maxlength="${o.max || 80}" autofocus autocomplete="off">`}</label>
    <div class="btns h"><button class="btn sec" data-a="close">Cancelar</button><button class="btn ${o.danger ? "red" : ""}" id="pbok" data-enter>${esc(o.ok || "Guardar")}</button></div>`);
  $("#pbok").onclick = (e) => { e.stopPropagation(); const v = $("#pbv").value.trim(); if (o.required && !v) { toast(o.required); return; } closeModal(); cb(v); };
}
function download(name, text, type) {
  const a = document.createElement("a"); a.href = URL.createObjectURL(text instanceof Blob ? text : new Blob([text], { type })); a.download = name;
  document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 3000);
}
function csvOut(rows, name) { download(name, "﻿" + rows.map((r) => r.map((c) => `"${String(c ?? "").replace(/"/g, '""')}"`).join(";")).join("\n"), "text/csv;charset=utf-8"); }
function readText(file, cb) {
  const rd = new FileReader();
  rd.onload = () => { const txt = String(rd.result); if (txt.includes("�")) { const r2d = new FileReader(); r2d.onload = () => cb(String(r2d.result)); r2d.readAsText(file, "windows-1252"); } else cb(txt); };
  rd.readAsText(file);
}
// Imprime en la ticketera (58 u 80 mm) o en hoja A4 para informes.
function printHtml(html, kind = "ticket") {
  const p = $("#print"); p.className = kind === "ticket" ? "pt" + DB.cfg.paper : "rep"; p.innerHTML = html;
  setTimeout(() => window.print(), 30);
}

/* ---------- íconos ---------- */
const IC = {
  venta: '<path d="M6 7h13l-1.5 8H8zM6 7 5 3H2"/><circle cx="9" cy="19" r="1.4"/><circle cx="17" cy="19" r="1.4"/>',
  ventas: '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6"/>',
  prod: '<path d="M3 7l9-4 9 4v10l-9 4-9-4zM3 7l9 4 9-4M12 11v10"/>',
  cli: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 7M18 14a6 6 0 0 1 3.5 6"/>',
  prov: '<path d="M2.5 6.5h11v10h-11zM13.5 10h4l3 3v3.5h-7"/><circle cx="7" cy="17.5" r="1.8"/><circle cx="17" cy="17.5" r="1.8"/>',
  pers: '<rect x="3" y="4.5" width="18" height="15" rx="2"/><circle cx="9" cy="11" r="2.5"/><path d="M5.5 17a3.5 3.5 0 0 1 7 0M14.5 9.5h4M14.5 13h4"/>',
  caja: '<rect x="3" y="6" width="18" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/><path d="M6 9v.01M18 15v.01"/>',
  rep: '<path d="M4 20V10M10 20V4M16 20v-8M22 20H2"/>',
  num: '<path d="M3 20h18M5 15l4-5 4 3 6-8"/><path d="M15 5h4v4"/>',
  aj: '<circle cx="12" cy="12" r="3"/><path d="M19 12a7 7 0 0 0-.1-1.2l2-1.5-2-3.4-2.3 1a7 7 0 0 0-2-1.2L14 3h-4l-.5 2.7a7 7 0 0 0-2 1.2l-2.3-1-2 3.4 2 1.5A7 7 0 0 0 5 12c0 .4 0 .8.1 1.2l-2 1.5 2 3.4 2.3-1a7 7 0 0 0 2 1.2L10 21h4l.5-2.7a7 7 0 0 0 2-1.2l2.3 1 2-3.4-2-1.5c.1-.4.2-.8.2-1.2z"/>',
  mas: '<circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  scale: '<path d="M4 20h16l-2-9H6zM12 11V6M8 6h8"/><circle cx="12" cy="15.5" r="2"/>',
  mesa: '<path d="M3 9h18M5 9v11M19 9v11M8 9V5h8v4"/>',
  prev: '<path d="M7 3h10v18l-5-3-5 3z"/>',
  cam: '<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>',
  print: '<path d="M7 9V3h10v6M7 17H4v-7h16v7h-3M7 14h10v7H7z"/>',
  wa: '<path d="M4 20l1.3-4A8 8 0 1 1 8 18.7z"/>',
  mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21M9 21h6"/>',
  scan: '<path d="M4 8V5.5A1.5 1.5 0 0 1 5.5 4H8M16 4h2.5A1.5 1.5 0 0 1 20 5.5V8M20 16v2.5a1.5 1.5 0 0 1-1.5 1.5H16M8 20H5.5A1.5 1.5 0 0 1 4 18.5V16"/><path d="M7.5 9v6M10.5 9v6M14 9v6M16.5 9v6" stroke-width="1.6"/>',
  search: '<circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.3-4.3"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
  next: '<path d="M5 12h13M13 6l6 6-6 6"/>',
  hold: '<path d="M6 4h12v16l-6-4-6 4z"/><path d="M12 8v4"/>',
  trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
  edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/>',
  close: '<path d="M6 6l12 12M18 6 6 18"/>',
  torch: '<path d="M9 3h6v4l-1.5 3v10h-3V10L9 7z"/>',
  moon: '<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/>',
  money: '<rect x="2.5" y="6" width="19" height="12" rx="1.5"/><circle cx="12" cy="12" r="2.6"/><path d="M6 9.5v.01M18 14.5v.01"/>',
  swap: '<path d="M17 3l4 4-4 4M3 7h18M7 21l-4-4 4-4M21 17H3"/>',
  lock: '<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>'
};
const svg = (k, cls = "") => `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true">${IC[k] || ""}</svg>`;

/* ---------- navegación ---------- */
const TABS = [["venta", "Vender", null], ["ventas", "Ventas", null], ["prod", "Productos", null], ["cli", "Clientes", null], ["prov", "Proveedores", "caja"], ["pers", "Personal", "personal"], ["caja", "Caja", "caja"], ["rep", "Reportes", "reportes"], ["aj", "Ajustes", "ajustes"]];
const TAB_GRUPO = { prod: 1, caja: 1 }; // en el menú de la izquierda: línea antes de cada grupo
const tabOk = (t) => { const x = TABS.find((y) => y[0] === t); return x && (!x[2] || can(x[2])) && !(REM && REM_TABS_NO[t]); };
function paintNav() {
  const u = me(), tabs = TABS.filter((t) => tabOk(t[0]));
  const btn = ([id, label]) => `<button class="tab ${ui.tab === id ? "on" : ""} ${TAB_GRUPO[id] ? "g" : ""}" data-a="tab" data-t="${id}" ${ui.tab === id ? 'aria-current="page"' : ""}><span class="ic">${svg(id)}</span><span>${label}</span></button>`;
  const setH = (el, h) => { if (el && el._gh !== h) { el.innerHTML = h; el._gh = h; } };
  setH($("#sideNav"), tabs.map(btn).join(""));
  if ($("#topbar")) topBar(); // la franja de arriba al toque cuando se abre o cierra la caja (antes esperaba hasta 15 s)
  const mob = ["venta", "ventas", "caja", "prod"].filter((t) => tabs.some((x) => x[0] === t)).map((t) => tabs.find((x) => x[0] === t));
  const moreOn = !mob.some((x) => x[0] === ui.tab);
  setH($("#tabNav"), mob.map(btn).join("") + `<button class="tab ${moreOn ? "on" : ""}" data-a="more"><span class="ic">${svg("mas")}</span><span>Más</span></button>`);
  $("#bizName").textContent = DB.biz.name || "Caja Fácil";
  $("#storeName").textContent = DB.biz.store || "Punto de venta";
  setH($("#userChip"), u ? `<span class="av" style="--h:${avHue(u)}">${esc(initials(u.name))}</span><span class="un"><b>${esc(u.name)}</b><small>${esc(ROLE_LABEL[u.role] || u.role)}${curShift() ? " · caja abierta" : ""}</small></span>` : "");
  document.title = (DB.biz.name ? DB.biz.name + " · " : "") + "Caja Fácil";
}
function go(tab) {
  if (!tabOk(tab)) { if (REM) return remNo(); toast("Tu usuario no tiene acceso a esa sección"); tab = "venta"; }
  mkTop(); // ANTES de pintar: aquí la pantalla aún está calculada y volver arriba no cuesta (después de pintar obligaba a calcularla dos veces)
  ui.hj = null; ui.tab = tab; document.body.classList.remove("cart-open"); render(); // la hoja a medias queda guardada en este equipo
}
const VIEWS = {};
function render() {
  // 5 dic 2026 (ultra optimización): si el cursor está en un campo de la pantalla que se va a reemplazar (casi siempre el
  // buscador de Vender), se suelta ANTES de cambiar nada. Si se quita el campo con el cursor adentro, el navegador hace un
  // cálculo extra de toda la pantalla: cambiar de pestaña tardaba más del doble (CPU 6x, Caja 253 → 112 ms).
  const ae = document.activeElement, vw = $("#view"); if (ae && ae !== document.body && vw && vw.contains(ae)) ae.blur();
  if (!tabOk(ui.tab)) ui.tab = REM ? "prod" : "venta";
  paintNav();
  document.body.dataset.tab = document.documentElement.dataset.pt = ui.tab;
  document.body.dataset.tienda = (DB.biz && DB.biz.name) || "Caja Fácil"; // cartel del toldo (CSS body::before)
  VIEWS[ui.tab]($("#view"));
  marca("m-hoja", $("#hjroot")); marca("m-cjlu", $("#view .cjlu"));
  fkPaint(); // las teclas de abajo de esta pantalla (12-marco)
  topBar();
}
// Barra de arriba «de caja» (opción 1 elegida por David, 4 dic 2026; reemplaza al toldo; solo PC ≥960 px):
// tienda a la izquierda, caja y cajero al centro, internet + fecha + hora a la derecha (como las cajas NCR de supermercado).
const F_TBS = new Intl.DateTimeFormat("es-PE", { weekday: "short", day: "2-digit", month: "2-digit", year: "numeric" });
// 13 dic 2026 (David: «cambia lo que dice arriba Minimarket Don Lucho por la franja roja de las ofertas»): el nombre se parte
// en el tipo de negocio («Minimarket», chiquito en blanco) y el nombre («Don Lucho», grande en amarillo), como el letrero
// de los afiches. En los demás temas los dos pedazos se ven seguidos como antes.
const TB_KIND = /^(minimarket|mini market|minimercado|market|bodega|tienda|comercial|abarrotes|distribuidora|multiservicios|fruter[ií]a|panader[ií]a|librer[ií]a|botica|farmacia)\s+(.+)$/i;
function tbNom(n) {
  const m = TB_KIND.exec(String(n).trim());
  return m ? `<span class="tb-k">${esc(m[1])} </span><span class="tb-n2">${esc(m[2])}</span>` : `<span class="tb-n2">${esc(n)}</span>`;
}
// Logo propio de una tienda (David, 26 dic 2026: de los logos que se le hicieron a Don Lucho eligió el «7B»: letras rojas,
// MINIMARKET verde y la bolsa de papel con «DL»). `DB.cfg.logo` = nombre de su carpeta en img/logos/ (se manda por la tabla
// `cambios`; no tiene pantalla en Ajustes): «tira» va en la franja de arriba y las otras arman el letrero del ticket vacío
// (`celLogo` en 31-sale). Sin logo, o mientras sus imágenes no bajen, sale el letrero rojo con el nombre, como siempre.
// `ar` = ancho/alto del letrero, `b` = lugar de la bolsa y `t` = pedazos que se encienden uno por uno (cada letra y MINIMARKET).
const LOGOS = {
  "don-lucho": { ar: "669/262", b: "left:2.69%;top:1.53%;width:17.24%;height:70.59%", t: [
    "left:21.27%;top:29.73%;width:31.82%;height:41.05%;background-size:314.24% 243.59%;background-position:31.2% 50.44%;clip-path:polygon(0% 0%,100% 0%,100% 21.86%,37.34% 21.86%,37.34% 100%,0% 100%)",
    "left:33.15%;top:38.71%;width:9.66%;height:32.08%;background-size:1035.62% 311.74%;background-position:36.7% 56.99%",
    "left:42.81%;top:38.71%;width:10.28%;height:32.08%;background-size:972.4% 311.74%;background-position:47.72% 56.99%",
    "left:53.09%;top:29.73%;width:42.5%;height:41.05%;background-size:235.32% 243.59%;background-position:92.33% 50.44%;clip-path:polygon(0% 0%,9.74% 0%,9.74% 72.47%,100% 72.47%,100% 100%,0% 100%)",
    "left:57.24%;top:29.73%;width:9.24%;height:29.75%;background-size:1082.54% 336.15%;background-position:63.06% 42.32%",
    "left:66.47%;top:29.73%;width:9.15%;height:29.75%;background-size:1093.15% 336.15%;background-position:73.17% 42.32%",
    "left:75.62%;top:29.73%;width:9.52%;height:29.75%;background-size:1050.25% 336.15%;background-position:83.58% 42.32%",
    "left:85.14%;top:29.73%;width:10.45%;height:29.75%;background-size:957.09% 336.15%;background-position:95.08% 42.32%",
    "left:4.26%;top:73.84%;width:91.33%;height:15.66%;background-size:109.5% 638.68%;background-position:49.16% 87.55%"] },
};
const LG_F = { tira: ["tira"], cel: ["letras", "apagado", "luz", "bolsa"] }, lgSt = {};
// Cada imagen viene en dos tamaños: el justo para la NCR (con la grande, girar el letrero gastaba bastante más) y el doble («2») para
// las pantallas de más puntos.
const lgUrl = (f) => `img/logos/${DB.cfg.logo}/${f}${window.devicePixelRatio > 1.2 ? "2" : ""}.webp`;
// Devuelve el logo de la tienda si las imágenes de esa parte ya están listas; si no, las pide y mientras tanto devuelve null.
// El equipo recuerda que ya bajaron (cf-logo-…) para no mostrar un instante el letrero rojo cada vez que se abre la caja.
function logoDe(parte) {
  const k = DB.cfg.logo, L = typeof k === "string" && Object.prototype.hasOwnProperty.call(LOGOS, k) ? LOGOS[k] : null; if (!L) return null;
  const id = parte + "-" + k;
  if (!lgSt[id]) {
    let ya = false; try { ya = localStorage.getItem("cf-logo-" + parte) === k; } catch (e) {}
    lgSt[id] = ya ? "ok" : "baja";
    const fin = (st) => { const cambio = lgSt[id] !== st; lgSt[id] = st; if (cambio) { if (parte === "tira") topBar(); else if ($("#view .cart-empty .celg")) paintCart(); } };
    Promise.all(LG_F[parte].map((f) => new Promise((ok, no) => { const i = new Image(); i.onload = ok; i.onerror = no; i.src = lgUrl(f); })))
      .then(() => { try { localStorage.setItem("cf-logo-" + parte, k); } catch (e) {} fin("ok"); }, () => { fin("no"); setTimeout(() => { delete lgSt[id]; }, 60000); });
  }
  return lgSt[id] === "ok" ? L : null;
}
function topBar() {
  let b = $("#topbar"); if (!b) { b = document.createElement("div"); b.id = "topbar"; document.body.appendChild(b); }
  const u = typeof me === "function" ? me() : null, ab = typeof openShifts === "function" && openShifts().length > 0, on = navigator.onLine;
  // 5 dic 2026 (David: «que la franja de arriba tenga la hora» y «que parezca una caja de supermercado»): bloques con su
  // etiqueta como en las cajas de súper: Caja · Cajero · Ticket (el número que saldrá) a la izquierda, el letrero al centro,
  // Red · Fecha · Hora a la derecha.
  const ty = (DB.cart && DB.cart.doc) || DB.cfg.docDef || "NV", ser = (DB.cfg.series || {})[ty] || (DB.cfg.series || {}).NV;
  const tk = ser ? `${ser.s}-${String((ser.n || 0) + 1).padStart(6, "0")}` : "";
  const seg = (cls, lab, val) => `<span class="tb-seg ${cls}"><small>${lab}</small><b>${val}</b></span>`;
  // «Ultra» (5 dic 2026, David: «aún se ve simple, dale un ultra mejora»): el cajero con su inicial, el ticket en un visor
  // oscuro, el día de la semana arriba de la fecha y la hora partida (hh, dos puntos que laten, mm y a. m./p. m.).
  const now = new Date(), hm = /^(\d+):(\d+)\s*(.*)$/.exec(hhmm(now.getTime())), un = (u && u.name) || "";
  const ini = un.trim().split(/\s+/).slice(0, 2).map((w) => w[0] || "").join("").toUpperCase();
  const time = hm ? `<span class="tb-hh">${hm[1]}</span><i class="tb-col">:</i><span class="tb-mm">${hm[2]}</span>${hm[3] ? `<small class="tb-ap">${esc(hm[3])}</small>` : ""}` : hhmm(now.getTime());
  const lg = logoDe("tira");
  const h = `<div class="tb-l"><button class="tb-menu" data-a="menu" title="Menú (F12)" aria-label="Menú"><i class="tb-hb"><b></b><b></b><b></b></i><span>Menú</span></button>${seg("tb-caja" + (ab ? "" : " off"), "Caja", `<i class="tb-dot"></i>${ab ? "Abierta" : "Cerrada"}`)}${u ? seg("tb-user", "Cajero", `<i class="tb-av">${esc(ini)}</i>${esc(un)}`) : ""}${tk ? seg("tb-tk", "Ticket", `<span class="num">${esc(tk)}</span>`) : ""}</div>
    <div class="tb-c${lg ? " lg" : ""}"><i class="tb-logo"></i><b class="tb-name">${tbNom((DB.biz && DB.biz.name) || "Caja Fácil")}</b>${lg ? `<img class="tb-lg" src="${lgUrl("tira")}" alt="${esc(DB.biz.name)}" decoding="sync">` : ""}</div>
    <div class="tb-r">${seg("tb-net" + (on ? "" : " off"), "Red", `<i class="tb-dot"></i>${on ? "En línea" : "Sin internet"}`)}${seg("tb-date", "Fecha", `<span class="num">${esc(F_TBS.format(now).replace(/\./g, "").replace(",", ""))}</span>`)}<b class="tb-time num">${time}</b></div>`;
  if (b._h !== h) { b._h = h; b.innerHTML = h; }
  // Franja de estado de abajo (caja «Kroger», David, 10 dic 2026): como la línea de estado de las cajas Toshiba/Oracle de EE. UU.
  // Solo se ve en Vender con PC y tema claro (CSS); trae el botón de Luis, que ahí ya no flota encima de la vitrina.
  let s = $("#stbar"); if (!s) { s = document.createElement("div"); s.id = "stbar"; document.body.appendChild(s); }
  const sh = `<span class="msg" id="stmsg" role="status"></span>${un ? `<span class="s1">Cajero <b>${esc(un)}</b></span>` : ""}${tk ? `<span class="s2 stk">Ticket <b class="num">${esc(tk)}</b></span>` : ""}<span class="s1 ${ab ? "ok" : "warn"}">${ab ? "Caja abierta" : "Caja cerrada"}</span><span class="s2 ${on ? "ok" : "bad"}">${on ? "En línea" : "Sin internet"}</span><span class="sk">F1 Cliente · F4 Anular · F5 Espera · F6 Cantidad · F12 Menú</span><button class="sl" data-a="stluis" title="Pedir ayuda a Luis"><i>L</i>Luis</button>`;
  if (s._h !== sh) { s._h = sh; s.innerHTML = sh; }
  stPaint();
}
// La hora cambia justo al pasar el minuto (y cada 15 s se revisa caja/red por si acaso).
setInterval(() => { if ($("#topbar") && !document.hidden) topBar(); }, 15000);
(function tbMin() { setTimeout(() => { if ($("#topbar") && !document.hidden) topBar(); tbMin(); }, 60050 - (Date.now() % 60000)); })();
window.addEventListener("online", () => topBar()); window.addEventListener("offline", () => topBar());
// Menú «B» (David, 6 dic 2026: de 4 lugares para el menú (teclas abajo, botón «Menú», pestañas arriba, teclas a la izquierda;
// `menu/` del scratchpad) eligió la B): en PC con tema claro el menú de la izquierda se va (CSS) y queda el botón «MENÚ» de la
// franja de arriba, como el ☰ de Square y el «More…» de Oracle Xstore. F12 lo abre y cierra. Al abrirlo (David: las teclas
// grandes «les puede parecer un poco difícil como ya estaban acostumbrados al anterior»; eligió la A de 2): sale por la
// izquierda un panel oscuro con el mismo orden, dibujos y grupos del menú de antes, en teclas de registradora.
const FS_IC = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V5a1 1 0 0 1 1-1h4M15 4h4a1 1 0 0 1 1 1v4M20 15v4a1 1 0 0 1-1 1h-4M9 20H5a1 1 0 0 1-1-1v-4"/></svg>';
function mainMenu() {
  if (modalOpen() && $("#modal .sheet.mnu")) return closeModal(); // tocar «MENÚ» otra vez lo cierra
  const u = me(), dark = document.documentElement.dataset.theme === "dark";
  const row = ([id, label]) => `<button class="mk${ui.tab === id ? " on" : ""}${TAB_GRUPO[id] ? " g" : ""}" data-a="tab" data-t="${id}"${ui.tab === id ? ' aria-current="page" autofocus' : ""}><span class="ic">${svg(id)}</span><span>${label}</span></button>`;
  // «Mis números» (numeros/, app aparte vinculada a la caja) va justo después de Reportes y se abre en otra pestaña.
  const num = can("costos") ? `<button class="mk" data-a="numeros"><span class="ic">${svg("num")}</span><span>Mis números</span></button>` : "";
  // «Configurar mi caja» (guía de la primera vez, 72-guia): solo en cajas que la empezaron.
  const gu = DB.cfg.guia && can("ajustes") && !REM ? `<button class="mk" data-a="guopen"><span class="ic">${svg("aj")}</span><span>Configurar mi caja</span></button>` : "";
  openModal(`<nav class="mnul" aria-label="Menú">${TABS.filter((t) => tabOk(t[0])).map((t) => row(t) + (t[0] === "rep" ? num : "")).join("")}${tabOk("rep") ? "" : num}${gu}</nav>
    <div class="mnuf"><div class="mnus"><button data-a="mnufull">${FS_IC}<span>${fsOn() ? "Salir de completa" : "Pantalla completa"}</span></button><button data-a="mnutheme">${svg("moon")}<span>${dark ? "Tema claro" : "Tema oscuro"}</span></button></div>
    ${u ? `<div class="mnuu"><span class="av" style="--h:${avHue(u)}">${esc(initials(u.name))}</span><span class="un"><b>${esc(u.name)}</b><small>${esc(ROLE_LABEL[u.role] || u.role)}</small></span><button class="mnuo" data-a="switchuser">${svg("lock")}<span>Salir</span></button></div>` : ""}</div>`, "mnu");
}
act({ menu: mainMenu, mnufull: () => { closeModal(); A.fulltoggle(); }, mnutheme: () => { closeModal(); toggleTheme(); }, numeros: () => {
  if (modalOpen()) closeModal();
  // En el programa de Windows una ventana nueva salía de 800×600 y «Mis números» se veía como en celular (9 dic 2026): se abre del tamaño de la pantalla.
  const desk = /Electron|CajaFacilEscritorio/.test(navigator.userAgent), sc = window.screen || {};
  window.open("numeros/", "_blank", desk ? `noopener,left=0,top=0,width=${sc.availWidth || 1024},height=${sc.availHeight || 768}` : "noopener");
} });
function moreMenu() {
  const items = [["cli", "Clientes"], ["prov", "Proveedores", "caja"], ["rep", "Reportes", "reportes"], ["aj", "Ajustes", "ajustes"]].filter((x) => !x[2] || can(x[2]));
  openModal(`<h2>Más opciones</h2><div class="menu">${items.map(([t, l]) => `<button class="mi" data-a="tab" data-t="${t}"><span class="ic">${svg(t)}</span>${l}</button>`).join("")}
    ${can("costos") ? `<button class="mi" data-a="numeros"><span class="ic">${svg("num")}</span>Mis números</button>` : ""}
    <button class="mi" data-a="theme"><span class="ic">${svg("moon")}</span>${document.documentElement.dataset.theme === "dark" ? "Tema claro" : "Tema oscuro"}</button>
    <button class="mi" data-a="switchuser"><span class="ic">${svg("user")}</span>Cambiar de usuario</button></div>`);
}
// Tema claro u oscuro: solo cambia la apariencia y se recuerda en este navegador.
function toggleTheme() {
  const dark = document.documentElement.dataset.theme !== "dark";
  document.documentElement.dataset.theme = dark ? "dark" : "light";
  try { localStorage.setItem("cf-theme", dark ? "dark" : "light"); } catch (e) {}
  const m = $('meta[name="theme-color"]'); if (m) m.content = dark ? "#07090D" : "#F3F4F7";
  if (modalOpen()) closeModal();
}
// Pantalla completa (botón «Completa» del menú, solo PC). La preferencia va por equipo en localStorage cf-full.
// El navegador no deja entrar solo al abrir: si estaba activada, entra con el primer clic, toque o tecla (escanear cuenta).
// Con Keyboard Lock, Esc sigue cerrando ventanas de la caja; para salir de pantalla completa se mantiene Esc o se usa el botón.
const fsOn = () => !!document.fullscreenElement;
function fsPref(v) { try { if (v === undefined) return localStorage.getItem("cf-full") === "1"; localStorage.setItem("cf-full", v ? "1" : "0"); } catch (e) {} return false; }
function fsEnter() {
  const el = document.documentElement; if (!el.requestFullscreen || fsOn()) return;
  el.requestFullscreen({ navigationUI: "hide" }).then(() => { try { const k = navigator.keyboard; if (k && k.lock) k.lock(["Escape"]).catch(() => {}); } catch (e) {} }).catch(() => {});
}
function fsArm() {
  if (!fsPref() || fsOn() || !DESK() || !document.documentElement.requestFullscreen) return;
  const off = () => { removeEventListener("keydown", go, true); removeEventListener("pointerup", go, true); };
  const go = (e) => { if (e.type === "keydown" && (e.key === "Escape" || e.key === "F11")) return; off(); if (fsPref()) fsEnter(); };
  addEventListener("keydown", go, true); addEventListener("pointerup", go, true);
}
document.addEventListener("fullscreenchange", () => { const on = fsOn(); document.documentElement.classList.toggle("fs-on", on); if (!on) { try { navigator.keyboard && navigator.keyboard.unlock && navigator.keyboard.unlock(); } catch (e) {} } });

act({ fulltoggle: () => { if (fsOn()) { fsPref(false); document.exitFullscreen().catch(() => {}); } else { fsPref(true); fsEnter(); } } });
act({ tab: (el) => { if (modalOpen()) closeModal(); go(el.dataset.t); }, more: moreMenu, close: closeModal, theme: toggleTheme , sidetoggle: () => { const off = document.documentElement.classList.toggle("side-off"); try { localStorage.setItem("cf-side", off ? "0" : "1"); } catch (e) {} (off ? $(".siderail") : $(".sidehide"))?.focus({ preventScroll: true }); } });
