/* ===================== 74 · TIENDA EN 3D, EL DIBUJO: muebles, cámara, tocar y arrastrar ===================== */
// David, 23 dic 2026: «Tu tienda en 3D» (la idea sale de Lowe's, en EE. UU., que tiene copiadas en 3D sus tiendas). Este archivo solo
// dibuja; lo que se vende en cada mueble, los consejos y las pantallas van en 75-tienda.js.
// Sin librerías ni tarjeta de video: es un <canvas> común con vista «de maqueta» (paralela). Cada cara de un mueble es un dibujo que se
// prepara UNA vez (con las imágenes de los productos de esa tienda) y luego solo se estira al girar. No hay nada corriendo cuando está
// quieto: se pinta solo si algo cambia (t3Pide), así no carga la NCR.
// Medidas en metros. x va a la derecha, y hacia la calle; r = hacia dónde mira el frente: 0 la calle, 1 la derecha, 2 el fondo, 3 la izquierda.
const T3K = {
  gon: { n: "Góndola", s: "de dos caras, en medio", w: 3, d: 0.9, h: 1.45, f: 3, dos: 1, min: 1, max: 8 },
  est: { n: "Estante", s: "contra la pared", w: 2.4, d: 0.45, h: 1.9, f: 4, pared: 1, min: 0.8, max: 8 },
  ref: { n: "Refrigeradora", s: "con puertas de vidrio", w: 1.8, d: 0.75, h: 2, f: 3, pared: 1, min: 0.6, max: 6 },
  con: { n: "Congeladora", s: "de tapa", w: 1.5, d: 0.75, h: 0.92, pared: 1, min: 0.8, max: 4 },
  ver: { n: "Exhibidor de verduras", s: "inclinado, con cajas", w: 2.6, d: 1.05, h: 1.1, h0: 0.6, pared: 1, min: 1, max: 8 },
  mos: { n: "Mostrador", s: "vitrina baja", w: 1.8, d: 0.6, h: 1.05, f: 2, min: 0.8, max: 6 },
  exh: { n: "Exhibidor chico", s: "junto a la caja", w: 0.8, d: 0.45, h: 1.2, f: 3, min: 0.5, max: 1.6 },
  caja: { n: "Caja", s: "donde se cobra", w: 1.5, d: 0.7, h: 0.95, min: 1, max: 4 },
  pta: { n: "Entrada", s: "la puerta", w: 1.4, d: 0.7, h: 0, pared: 1, min: 0.8, max: 5 },
};
const T3F = [[0, 1], [1, 0], [0, -1], [-1, 0]];
const t3D = (m) => (T3K[m.k] || T3K.est).d;
// Lo que ocupa en el piso: [x0, y0, x1, y1]
const t3Pie = (m) => { const a = m.r % 2 ? t3D(m) : m.w, b = m.r % 2 ? m.w : t3D(m); return [m.x - a / 2, m.y - b / 2, m.x + a / 2, m.y + b / 2]; };
const t3Toca = (a, b, g = 0.02) => a[0] < b[2] - g && b[0] < a[2] - g && a[1] < b[3] - g && b[1] < a[3] - g;
const t3Fren = (m, e = 0.4) => { const f = T3F[m.r]; return [m.x + f[0] * (t3D(m) / 2 + e), m.y + f[1] * (t3D(m) / 2 + e)]; };

const t3 = { car: new Map(), cv: null, g: null, w: 0, h: 0, dpr: 1, yaw: Math.PI / 4, pit: 0.62, z: 1, px: 0, py: 0, s: 40, raf: 0, an: null, tex: new Map(), img: new Map(), T: null, V: null, ord: null, ordK: "" };
const T3_PIT = 0.62, T3_ALTO = 1.5;
const t3Osc = () => document.documentElement.dataset.theme === "dark";
const t3Quieto = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const t3Pide = () => { if (!t3.raf) t3.raf = requestAnimationFrame(() => { t3.raf = 0; t3Dibuja(); }); };

/* ---------- cámara ---------- */
function t3Medir() {
  const c = t3.cv; if (!c) return false; const r = c.getBoundingClientRect(); if (r.width < 40 || r.height < 40) return false;
  const d = Math.min(2, window.devicePixelRatio || 1), w = Math.round(r.width), h = Math.round(r.height);
  if (w !== t3.w || h !== t3.h || d !== t3.dpr || c.width !== Math.round(w * d)) { t3.w = w; t3.h = h; t3.dpr = d; c.width = Math.round(w * d); c.height = Math.round(h * d); }
  return true;
}
function t3Escala() { // cabe entera en cualquier giro, así no «respira» al rotar
  const T = t3.T, dg = (T.w + T.d) * 0.7072, alto = dg * Math.sin(t3.pit) + 2.75 * Math.cos(t3.pit);
  t3.s = Math.min((t3.w - 16) / dg, (t3.h - (t3.w < 480 ? 66 : 34)) / alto) * t3.z; t3.cs = Math.cos(t3.yaw); t3.sn = Math.sin(t3.yaw); t3.sp = Math.sin(t3.pit); t3.cp = Math.cos(t3.pit);
  t3.cx = t3.w / 2 + t3.px; t3.cy = (t3.h - (t3.w < 480 ? 46 : 0)) / 2 + t3.py + (2.75 * t3.cp * t3.s) / 2 * (t3.z > 1 ? 1 / t3.z : 1);
}
function t3P(x, y, z = 0) { x -= t3.T.w / 2; y -= t3.T.d / 2; const a = x * t3.cs - y * t3.sn, b = x * t3.sn + y * t3.cs; return [t3.cx + a * t3.s, t3.cy + (b * t3.sp - z * t3.cp) * t3.s]; }
function t3Suelo(sx, sy) { const a = (sx - t3.cx) / t3.s, b = (sy - t3.cy) / (t3.s * t3.sp); return [a * t3.cs + b * t3.sn + t3.T.w / 2, -a * t3.sn + b * t3.cs + t3.T.d / 2]; }
const t3Ve = (nx, ny) => nx * t3.sn + ny * t3.cs > 0.015; // ¿esa cara mira a la cámara?
// Mueve la cámara con suavidad (240 ms); con «reducir movimiento», de golpe.
function t3Va(o, ms = 240) {
  const k = Object.keys(o); if (t3Quieto() || !t3.cv) { k.forEach((x) => (t3[x] = o[x])); return t3Pide(); }
  const de = {}, t0 = performance.now(), yo = (t3.an = {}); k.forEach((x) => (de[x] = t3[x]));
  (function paso() { if (t3.an !== yo) return; const u = Math.min(1, (performance.now() - t0) / ms), e = 1 - Math.pow(1 - u, 3); k.forEach((x) => (t3[x] = de[x] + (o[x] - de[x]) * e)); t3Dibuja(); if (u < 1) requestAnimationFrame(paso); else t3.an = null; })();
}
// Pone un punto de la tienda en medio de la vista.
function t3Centra(x, y, z = 1.7, ya = t3.yaw) {
  const T = t3.T, dg = (T.w + T.d) * 0.7072, s = Math.min((t3.w - 16) / dg, (t3.h - (t3.w < 480 ? 66 : 34)) / (dg * Math.sin(t3.pit) + 2.75 * Math.cos(t3.pit))) * z, X = x - T.w / 2, Y = y - T.d / 2, a = X * Math.cos(ya) - Y * Math.sin(ya), b = X * Math.sin(ya) + Y * Math.cos(ya);
  t3Va({ z, yaw: ya, px: -a * s, py: -b * Math.sin(t3.pit) * s });
}

/* ---------- imágenes de los productos ---------- */
function t3Img(src) {
  if (!src) return null; let i = t3.img.get(src); if (i) return i.ok ? i : null;
  if (t3.img.size > 600) t3.img.clear();
  i = new Image(); i.ok = false; t3.img.set(src, i); i.onload = () => { i.ok = true; clearTimeout(t3.tImg); t3.tImg = setTimeout(() => { t3.tex.forEach((t) => { if (t.falta) t.vieja = true; }); t3Pide(); }, 60); }; i.src = src; return null;
}
const t3Tono = (s) => { let h = 0; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h % 360; };
// Un producto en su sitio del estante. Devuelve false si su imagen todavía no llega (se ve una cajita de color).
function t3Prod(g, p, x, y, w, h) {
  const src = imgSrc(p), im = t3Img(src), foto = imgKind(p) === "foto";
  if (foto) {
    const m = Math.min(w, h) * 0.06, X = x + m, Y = y + m, W = w - 2 * m, H = h - m; g.fillStyle = "#fff"; g.fillRect(X, Y, W, H);
    if (!im) return !src; const q = Math.max(W / im.width, H / im.height), sw = W / q, sh = H / q; g.drawImage(im, (im.width - sw) / 2, (im.height - sh) / 2, sw, sh, X, Y, W, H); return true;
  }
  const s = Math.min(w, h) * 0.98; if (im) { g.drawImage(im, x + (w - s) / 2, y + h - s, s, s); return true; }
  g.fillStyle = `hsl(${t3Tono(p.name)} 45% 62%)`; g.fillRect(x + w * 0.14, y + h * 0.18, w * 0.72, h * 0.82); return !src;
}

/* ---------- las caras de cada mueble (se preparan una vez) ---------- */
const T3_PX = 150; // puntos por metro del dibujo de cada cara
// Se guarda una por cada color de cinta: pasar de «Cuánto deja» a otra pestaña no vuelve a dibujar los productos.
function t3Tex(m, lado, W, H, pinta, firma) {
  const k = m.id + "|" + lado, f = `${W.toFixed(2)}x${H.toFixed(2)}|${firma}`; let t = t3.tex.get(k); if (t && t.f === f && !t.vieja) return t.c;
  const px = Math.min(T3_PX, 1400 / Math.max(W, H)), c = (t && t.c) || document.createElement("canvas"); c.width = Math.max(2, Math.round(W * px)); c.height = Math.max(2, Math.round(H * px));
  const g = c.getContext("2d"); g.scale(c.width / W, c.height / H); g.imageSmoothingQuality = "high"; const falta = pinta(g, W, H) === false; if (t3.tex.size > 140) t3.tex.clear(); t3.tex.set(k, { c, f, falta, vieja: false }); return c;
}
const t3Letra = (g, px, t, x, y, col, al = "left", max) => { g.save(); g.translate(x, y); g.scale(1 / 100, 1 / 100); g.font = `800 ${px * 100}px Archivo, Arial, sans-serif`; g.fillStyle = col; g.textAlign = al; g.textBaseline = "middle"; if (max) { const w = g.measureText(t).width; if (w > max * 100) g.scale((max * 100) / w, 1); } g.fillText(t, 0, 0); g.restore(); };
// Repisas con productos. L = productos (el que más sale primero); a la altura de los ojos van los primeros.
function t3Repisas(g, W, H, L, o) {
  let ok = true; const tapa = o.tapa, F = o.f, hf = (H - tapa - 0.1) / F, bd = 0.045, ix = 0.05, iw = W - 2 * ix;
  g.fillStyle = o.fondo; g.fillRect(0, 0, W, H); g.fillStyle = o.dentro; g.fillRect(ix, tapa, iw, H - tapa - 0.1);
  const hc = hf - bd - 0.02, wc = Math.min(hc * 0.86, 0.4), n = Math.max(1, Math.floor(iw / wc)), cw = iw / n, tot = n * F, rep = L.length ? Math.max(1, Math.floor(tot / L.length)) : 1; let i = 0;
  for (let f = 0; f < F; f++) { const y = tapa + f * hf; g.fillStyle = "rgba(8,22,49,.10)"; g.fillRect(ix, y, iw, 0.03);
    for (let c = 0; c < n; c++) { const p = !L.length ? null : L.length <= n ? L[Math.floor((c * L.length) / n)] : L[Math.floor(i / rep) % L.length]; i++; if (p && !t3Prod(g, p, ix + c * cw, y + 0.02, cw, hc)) ok = false; }
    g.fillStyle = o.tabla; g.fillRect(ix, y + hf - bd, iw, bd); g.fillStyle = "rgba(255,255,255,.95)"; for (let c = 0; c < n; c += 2) g.fillRect(ix + c * cw + cw * 0.3, y + hf - bd * 0.86, cw * 0.62, bd * 0.7); }
  g.fillStyle = o.base; g.fillRect(0, H - 0.1, W, 0.1);
  if (o.vidrio) { const pu = Math.max(1, Math.round(W / 0.7)); for (let k = 0; k < pu; k++) { const a = ix + (iw / pu) * k, b = iw / pu; g.fillStyle = "rgba(255,255,255,.16)"; g.beginPath(); g.moveTo(a + b * 0.1, H - 0.1); g.lineTo(a + b * 0.55, tapa); g.lineTo(a + b * 0.8, tapa); g.lineTo(a + b * 0.35, H - 0.1); g.fill(); g.strokeStyle = o.fondo; g.lineWidth = 0.04; g.strokeRect(a, tapa, b, H - tapa - 0.1); g.fillStyle = "#C9D3DF"; g.fillRect(a + b - 0.1, tapa + (H - tapa) * 0.36, 0.028, 0.34); } }
  g.fillStyle = o.cinta; g.fillRect(0, 0, W, tapa); t3Letra(g, tapa * 0.62, o.nom, W / 2, tapa / 2 + 0.005, o.letra, "center", W - 0.14);
  return ok;
}
function t3Cajones(g, W, H, L, o) { // la mesa inclinada del exhibidor de verduras: cajas con fotos
  let ok = true; const n = Math.max(2, Math.round(W / 0.5)), F = 2, cw = W / n, ch = H / F; g.fillStyle = "#7A4A22"; g.fillRect(0, 0, W, H);
  for (let f = 0; f < F; f++) for (let c = 0; c < n; c++) { const p = L.length ? L[(f * n + c) % L.length] : null, x = c * cw + 0.03, y = f * ch + 0.03, w = cw - 0.06, h = ch - 0.06; g.fillStyle = "#C99A5E"; g.fillRect(x, y, w, h);
    if (p) { const im = t3Img(imgSrc(p)), i = 0.03; if (im) { const X = x + i, Y = y + i, W2 = w - 2 * i, H2 = h - 2 * i; if (imgKind(p) === "foto") { const q = Math.max(W2 / im.width, H2 / im.height), sw = W2 / q, sh = H2 / q; g.drawImage(im, (im.width - sw) / 2, (im.height - sh) / 2, sw, sh, X, Y, W2, H2); } else { g.fillStyle = "#EFE0C4"; g.fillRect(X, Y, W2, H2); const s = Math.min(W2, H2) * 0.62; for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) g.drawImage(im, X + (W2 - s) * a, Y + (H2 - s) * b, s, s); } } else ok = false; } }
  return ok;
}
function t3Tabla(g, W, H, o) { // el frente de madera del exhibidor de verduras
  g.fillStyle = "#A8703A"; g.fillRect(0, 0, W, H); g.fillStyle = "rgba(70,38,12,.35)"; for (let y = 0.2; y < H; y += 0.2) g.fillRect(0, y, W, 0.018);
  g.fillStyle = o.cinta; g.fillRect(0, 0, W, 0.2); t3Letra(g, 0.135, o.nom, W / 2, 0.105, o.letra, "center", W - 0.14);
}
function t3Tapa(g, W, H, L, o) { // la congeladora vista por arriba: vidrio con lo que hay adentro
  let ok = true; g.fillStyle = "#E9EEF5"; g.fillRect(0, 0, W, H); g.fillStyle = "#BFE0F2"; g.fillRect(0.07, 0.07, W - 0.14, H - 0.14); const n = Math.max(2, Math.floor((W - 0.2) / 0.27)), cw = (W - 0.2) / n;
  for (let f = 0; f < 2; f++) for (let c = 0; c < n; c++) { const p = L.length ? L[(f * n + c) % L.length] : null; if (p && !t3Prod(g, p, 0.1 + c * cw, 0.1 + f * (H - 0.2) / 2, cw, (H - 0.2) / 2)) ok = false; }
  g.fillStyle = "rgba(255,255,255,.3)"; g.beginPath(); g.moveTo(W * 0.1, H - 0.07); g.lineTo(W * 0.3, 0.07); g.lineTo(W * 0.42, 0.07); g.lineTo(W * 0.22, H - 0.07); g.fill(); g.fillStyle = "#9FB2C6"; g.fillRect(W / 2 - 0.015, 0.05, 0.03, H - 0.1); return ok;
}

/* ---------- pintar ---------- */
function t3Pol(g, P, col, borde) { g.beginPath(); P.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.closePath(); if (col) { g.fillStyle = col; g.fill(); } if (borde) { g.strokeStyle = borde; g.lineWidth = 1; g.lineJoin = "round"; g.stroke(); } }
// Un dibujo estirado sobre una cara: O esquina de arriba a la izquierda, A arriba a la derecha, B abajo a la izquierda.
function t3Cara(g, c, O, A, B) { g.save(); g.transform((A[0] - O[0]) / c.width, (A[1] - O[1]) / c.width, (B[0] - O[0]) / c.height, (B[1] - O[1]) / c.height, O[0], O[1]); g.drawImage(c, 0, 0); g.restore(); }
const t3Luz = (nx, ny) => { const a = nx * Math.sin(t3.yaw + 0.55) + ny * Math.cos(t3.yaw + 0.55); return Math.max(0, 0.42 - a * 0.42); }; // sombra de cada cara: la luz viene de la izquierda de quien mira
const t3Hex = (h, k) => "#" + [1, 3, 5].map((i) => Math.max(0, Math.min(255, Math.round(parseInt(h.substr(i, 2), 16) * k))).toString(16).padStart(2, "0")).join("");
const T3_NEU = { top: "#C9D5E4", cinta: "#0B2F5E", letra: "#FFFFFF" };
// Caja recta: frente `r`, tapa de color y las caras que miran a la cámara. caras = { f: dibujo del frente, b: el de atrás }.
function t3Mueble(m) {
  const g = t3.g, K = T3K[m.k], V = t3.V, [x0, y0, x1, y1] = t3Pie(m), C = (V.color && V.color(m)) || T3_NEU, sel = V.sel === m.id, L = V.prods ? V.prods(m) : [], nom = String(m.n || K.n).toUpperCase(), firma = `${m.k}|${nom}|${C.cinta}|${L.length}:${L.length ? L[0].id + L[Math.min(L.length - 1, 11)].id : ""}`;
  const apagado = V.foco && V.foco !== m.id, caras = [];
  if (m.k === "pta") { const c = t3Tex(m, "p", m.w, K.d, (q, W, H) => { q.fillStyle = "#1D63C4"; q.fillRect(0, 0, W, H); q.strokeStyle = "rgba(255,255,255,.7)"; q.lineWidth = 0.03; q.strokeRect(0.06, 0.06, W - 0.12, H - 0.12); t3Letra(q, 0.2, "ENTRADA", W / 2, H / 2, "#fff", "center", W - 0.3); }, nom); t3Piso(m, c); t3.car.set(m.id, [[t3P(x0, y0), t3P(x1, y0), t3P(x1, y1), t3P(x0, y1)]]); return; }
  // sombra en el piso
  const h = K.h; t3Pol(g, [t3P(x0 - 0.05, y0 - 0.05), t3P(x1 + 0.09, y0 - 0.05), t3P(x1 + 0.09, y1 + 0.09), t3P(x0 - 0.05, y1 + 0.09)], t3Osc() ? "rgba(0,0,0,.35)" : "rgba(8,22,49,.13)");
  const opc = { nom, cinta: C.cinta, letra: C.letra, f: K.f, tapa: m.k === "mos" ? 0.2 : 0.19, fondo: "#D5DEE9", dentro: "#F4F1EA", tabla: "#8FA0B5", base: "#5D6E85" };
  if (m.k === "ref") Object.assign(opc, { fondo: "#27323F", dentro: "#E4F3FB", tabla: "#A9B9C9", base: "#1B242E", vidrio: 1 });
  if (m.k === "mos") Object.assign(opc, { fondo: "#8A5A2E", dentro: "#FBF6EC", tabla: "#A8703A", base: "#5C3A1B", vidrio: 0 });
  const medio = Math.ceil(L.length / 2);
  T3F.forEach(([nx, ny], r) => {
    if (!t3Ve(nx, ny)) return; const fr = r === m.r, at = r === (m.r + 2) % 4, a = [ny, -nx], W = nx ? y1 - y0 : x1 - x0, cx = nx > 0 ? x1 : nx < 0 ? x0 : (x0 + x1) / 2, cy = ny > 0 ? y1 : ny < 0 ? y0 : (y0 + y1) / 2;
    const iz = [cx - a[0] * W / 2, cy - a[1] * W / 2], de = [cx + a[0] * W / 2, cy + a[1] * W / 2]; let hi = h, hd = h;
    if (m.k === "ver") { const hz = (x, y) => { const f = T3F[m.r], e = ((x - m.x) * f[0] + (y - m.y) * f[1]) / K.d + 0.5; return K.h + (K.h0 - K.h) * e; }; hi = hz(...iz); hd = hz(...de); }
    const O = t3P(iz[0], iz[1], hi), A = t3P(de[0], de[1], hd), B = t3P(iz[0], iz[1]), D = t3P(de[0], de[1]), P = [O, A, D, B]; caras.push(P);
    if (m.k === "ver") { if (fr) t3Cara(g, t3Tex(m, "f" + C.cinta, W, K.h0, (q, w, z) => t3Tabla(q, w, z, opc), firma), O, A, B); else t3Pol(g, P, "#8F5E2F"); }
    else if (m.k === "con") t3Pol(g, P, "#F3F6FA");
    else if (m.k === "caja") t3Pol(g, P, "#3B4F6B");
    else if (fr) t3Cara(g, t3Tex(m, "f" + C.cinta, W, h, (q, w, z) => t3Repisas(q, w, z, K.dos ? L.slice(0, medio) : L, opc), firma), O, A, B);
    else if (at && K.dos) t3Cara(g, t3Tex(m, "b" + C.cinta, W, h, (q, w, z) => t3Repisas(q, w, z, L.length > 1 ? L.slice(medio) : L, opc), firma), O, A, B);
    else t3Pol(g, P, C.top === T3_NEU.top ? (m.k === "ref" ? "#3A4757" : "#DCE4EE") : t3Hex(C.top, 0.96));
    const so = t3Luz(nx, ny); if (so > 0.02) t3Pol(g, P, `rgba(8,20,45,${so.toFixed(3)})`); t3Pol(g, P, null, "rgba(8,22,49,.35)");
  });
  // tapa
  const T = m.k === "ver" ? null : [t3P(x0, y0, h), t3P(x1, y0, h), t3P(x1, y1, h), t3P(x0, y1, h)];
  if (T) { t3Pol(g, T, C.top, "rgba(8,22,49,.35)"); caras.push(T); }
  if (m.k === "ver" || m.k === "con") { const f = T3F[m.r], a = [f[1], -f[0]], e = K.d / 2, w = m.w / 2, hz = (q) => (m.k === "ver" ? (q < 0 ? K.h : K.h0) : h), pt = (u, v) => t3P(m.x + a[0] * u * w + f[0] * v * e, m.y + a[1] * u * w + f[1] * v * e, hz(v)), O = pt(-1, -1), A = pt(1, -1), B = pt(-1, 1), P = [O, A, pt(1, 1), B];
    t3Cara(g, t3Tex(m, "t" + C.cinta, m.w, K.d, (q, W, H) => (m.k === "ver" ? t3Cajones(q, W, H, L, opc) : t3Tapa(q, W, H, L, opc)), firma), O, A, B); t3Pol(g, P, C.top === T3_NEU.top ? null : t3Rgba(C.top, 0.28), "rgba(8,22,49,.4)"); caras.push(P); }
  if (m.k === "caja") { const f = T3F[m.r], a = [f[1], -f[0]], q = (u, v, z) => t3P(m.x + a[0] * u + f[0] * v, m.y + a[1] * u + f[1] * v, h + z); // la pantalla de la caja
    const P = [q(-0.24, 0.02, 0.42), q(0.24, 0.02, 0.42), q(0.24, 0.02, 0.06), q(-0.24, 0.02, 0.06)]; t3Pol(g, P, "#16243A", "rgba(255,255,255,.5)"); t3Pol(g, [q(-0.19, 0.02, 0.37), q(0.19, 0.02, 0.37), q(0.19, 0.02, 0.11), q(-0.19, 0.02, 0.11)], "#5FA0F0"); caras.push(P); }
  t3.car.set(m.id, caras);
  if (apagado) caras.forEach((P) => t3Pol(g, P, t3Osc() ? "rgba(16,24,36,.66)" : "rgba(233,239,246,.72)"));
  if (sel || V.malo === m.id) { g.save(); g.lineWidth = 3; g.strokeStyle = V.malo === m.id ? "#D0342C" : "#FFC83D"; caras.forEach((P) => { g.beginPath(); P.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.closePath(); g.stroke(); }); g.restore(); }
}
const t3Rgba = (h, a) => `rgba(${[1, 3, 5].map((i) => parseInt(h.substr(i, 2), 16)).join()},${a})`;
function t3Piso(m, c) { const f = T3F[t3Ve(...T3F[m.r]) ? m.r : (m.r + 2) % 4], a = [f[1], -f[0]], w = m.w / 2, e = t3D(m) / 2, pt = (u, v) => t3P(m.x + a[0] * u * w + f[0] * v * e, m.y + a[1] * u * w + f[1] * v * e, 0); t3Cara(t3.g, c, pt(-1, -1), pt(1, -1), pt(-1, 1)); }
// Orden de atrás hacia adelante. En una vista paralela, dos muebles que no se pisan siempre se pueden ordenar: se compara, sobre una línea que
// cruza a los dos, cuál está más cerca de quien mira.
function t3Orden(L) {
  const k = t3.yaw.toFixed(3) + "|" + L.map((m) => `${m.id}${m.x.toFixed(2)},${m.y.toFixed(2)},${m.r},${m.w}`).join(";"); if (k === t3.ordK && t3.ord) return t3.ord;
  const n = L.length, F = L.map(t3Pie), s = t3.sn, c = t3.cs, R = F.map((f) => { const q = [[f[0], f[1]], [f[2], f[1]], [f[2], f[3]], [f[0], f[3]]].map(([x, y]) => x * c - y * s); return [Math.min(...q), Math.max(...q)]; });
  const tr = (f, u) => { let a = -1e9, b = 1e9; [[u * c, s, f[0], f[2]], [-u * s, c, f[1], f[3]]].forEach(([o, d, m, M]) => { if (Math.abs(d) < 1e-6) return; const p = (m - o) / d, q = (M - o) / d; a = Math.max(a, Math.min(p, q)); b = Math.min(b, Math.max(p, q)); }); return (a + b) / 2; };
  const tras = L.map(() => []); for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) { const a = Math.max(R[i][0], R[j][0]), b = Math.min(R[i][1], R[j][1]); if (b - a < 0.01) continue; const u = (a + b) / 2, p = tr(F[i], u), q = tr(F[j], u); if (p < q) tras[j].push(i); else tras[i].push(j); }
  const out = [], v = new Array(n).fill(0), ir = (i) => { if (v[i]) return; v[i] = 1; tras[i].forEach(ir); out.push(L[i]); }; for (let i = 0; i < n; i++) ir(i); t3.ordK = k; return (t3.ord = out);
}
function t3Dibuja() {
  const T = t3.T; if (!t3.cv || !t3.cv.isConnected || !T || !t3Medir()) return; const g = (t3.g = t3.cv.getContext("2d")), V = t3.V, os = t3Osc(); t3Escala();
  g.setTransform(t3.dpr, 0, 0, t3.dpr, 0, 0); g.clearRect(0, 0, t3.w, t3.h);
  const W = T.w, D = T.d, piso = [t3P(0, 0), t3P(W, 0), t3P(W, D), t3P(0, D)]; t3Pol(g, piso, os ? "#1C2737" : "#F6F8FB");
  g.beginPath(); for (let i = 1; i < W; i++) { g.moveTo(...t3P(i, 0)); g.lineTo(...t3P(i, D)); } for (let i = 1; i < D; i++) { g.moveTo(...t3P(0, i)); g.lineTo(...t3P(W, i)); } g.strokeStyle = os ? "rgba(255,255,255,.07)" : "#DCE4EE"; g.lineWidth = 1; g.stroke();
  // paredes: las dos de atrás, altas; las de adelante, solo el borde
  const PA = [[0, 1, 0, 0, W, 0], [1, 0, 0, D, 0, 0], [0, -1, W, D, 0, D], [-1, 0, W, 0, W, D]], A = 2.3; let letrero = null;
  PA.forEach(([nx, ny, ax, ay, bx, by]) => { if (!t3Ve(nx, ny)) return; const P = [t3P(ax, ay, A), t3P(bx, by, A), t3P(bx, by), t3P(ax, ay)]; t3Pol(g, P, os ? "#2A3950" : "#DCE6F3"); const so = t3Luz(nx, ny) * 0.55; if (so > 0.01) t3Pol(g, P, `rgba(8,20,45,${so.toFixed(3)})`); t3Pol(g, [t3P(ax, ay, 0.12), t3P(bx, by, 0.12), t3P(bx, by), t3P(ax, ay)], os ? "#1D63C4" : "#0E3F8A"); t3Pol(g, P, null, os ? "rgba(255,255,255,.12)" : "rgba(14,63,138,.4)"); const lar = Math.hypot(bx - ax, by - ay), ju = T.m.filter((m) => m.k !== "pta" && Math.abs(nx ? m.x - ax : m.y - ay) < 1).length, cer = ((nx * t3.sn + ny * t3.cs) * lar) / (1 + ju); if (!letrero || cer > letrero.v) letrero = { v: cer, ax, ay, bx, by, lar }; });
  if (letrero && t3.pit < 1.2) { const n = DB.biz.name || "Caja Fácil", w = Math.min(letrero.lar * 0.62, 4.2), hh = w * 0.17, ux = (letrero.bx - letrero.ax) / letrero.lar, uy = (letrero.by - letrero.ay) / letrero.lar, cx = (letrero.ax + letrero.bx) / 2, cy = (letrero.ay + letrero.by) / 2, z = A + hh + 0.06;
    const c = t3Tex({ id: "_letrero" }, "l", w, hh, (q, a, b) => { q.fillStyle = "#E2001A"; q.fillRect(0, 0, a, b); q.fillStyle = "#FFE500"; q.fillRect(0, b * 0.9, a, b * 0.1); t3Letra(q, b * 0.56, n, a / 2, b * 0.47, "#fff", "center", a - 0.3); }, n);
    t3Cara(g, c, t3P(cx - ux * w / 2, cy - uy * w / 2, z), t3P(cx + ux * w / 2, cy + uy * w / 2, z), t3P(cx - ux * w / 2, cy - uy * w / 2, z - hh)); }
  if (V.camino && V.camino.length > 1) t3Camino(g, V.camino, 1);
  const L = t3Orden(T.m); L.filter((m) => m.k === "pta").forEach(t3Mueble); L.filter((m) => m.k !== "pta").forEach(t3Mueble);
  if (V.camino && V.camino.length > 1) t3Camino(g, V.camino, 0.28);
  PA.forEach(([nx, ny, ax, ay, bx, by]) => { if (t3Ve(nx, ny)) return; t3Pol(g, [t3P(ax, ay, 0.1), t3P(bx, by, 0.1), t3P(bx, by), t3P(ax, ay)], os ? "#24344C" : "#B9C9DE", "rgba(14,63,138,.35)"); });
  t3Rotulos(g, T, V);
}
function t3Camino(g, L, al) {
  g.save(); g.globalAlpha = al; g.lineCap = "round"; g.lineJoin = "round"; const tz = () => { g.beginPath(); L.forEach((p, i) => { const q = t3P(p[0], p[1], 0.01); i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]); }); };
  tz(); g.strokeStyle = t3Osc() ? "#0B1420" : "#fff"; g.lineWidth = 9; g.stroke(); tz(); g.setLineDash([2, 11]); g.strokeStyle = t3Osc() ? "#7FB0F5" : "#1D63C4"; g.lineWidth = 6; g.stroke(); g.restore();
}
// Los letreros: cuadritos oscuros encima de cada mueble. Si dos se pisan, el menos importante sube; si no cabe, queda solo su punto.
function t3Rotulos(g, T, V) {
  if (!V.rotulo) return; const f = getComputedStyle(t3.cv).getPropertyValue("--t3f") || "Arial, sans-serif", ch = t3.w < 480, a = ch ? 12.5 : 14, puestos = [], pun = [], dib = [];
  const L = T.m.map((m) => ({ m, r: V.rotulo(m) })).filter((x) => x.r).sort((x, y) => (y.r.imp || 0) - (x.r.imp || 0));
  L.forEach(({ m, r }) => {
    const p = t3P(m.x, m.y, (T3K[m.k].h || 0) + 0.02), t = [r.a, r.b].filter(Boolean); g.font = `700 ${a}px ${f}`; const w1 = Math.max(...t.map((x, i) => { g.font = `${i || t.length < 2 ? 700 : 600} ${i ? a + 1.5 : a}px ${f}`; return g.measureText(x).width; })), w = w1 + 14, h = t.length * (a + 4) + 7; let x = Math.max(4, Math.min(t3.w - w - 4, p[0] - w / 2)), y = p[1] - h - 12, ok = false;
    for (const [dx, dy] of [[0, 0], [0, -h * 0.5], [w * 0.4, 0], [-w * 0.4, 0], [0, h * 0.55], [w * 0.45, h * 0.5], [-w * 0.45, h * 0.5], [w * 0.45, -h * 0.5], [-w * 0.45, -h * 0.5], [0, -h * 1.1]]) { const X = Math.max(4, Math.min(t3.w - w - 4, x + dx)), R = [X - 2, y + dy - 2, X + w + 2, y + dy + h + 2]; if (R[1] < 0 || R[3] > t3.h) continue; if (!puestos.some((q) => t3Toca(q, R, 0))) { x = X; y += dy; puestos.push(R); ok = true; break; } }
    const col = r.col || (t3Osc() ? "#EAF0F8" : "#13233B"), tx = r.tx || (t3Osc() ? "#0B1420" : "#fff");
    if (!ok && !r.fijo) { pun.push([p, col]); return; } dib.push(() => {
    const px = Math.max(x + 8, Math.min(x + w - 8, p[0]));
    g.fillStyle = col; g.beginPath(); g.moveTo(px - 6, y + h - 1); g.lineTo(p[0], p[1] - 2); g.lineTo(px + 6, y + h - 1); g.fill(); g.beginPath(); g.roundRect ? g.roundRect(x, y, w, h, 3) : g.rect(x, y, w, h); g.fill();
    g.fillStyle = tx; g.textAlign = "center"; g.textBaseline = "alphabetic"; t.forEach((s, i) => { g.font = `${i || t.length < 2 ? 700 : 600} ${i ? a + 1.5 : a}px ${f}`; g.fillText(s, x + w / 2, y + 2 + (i + 1) * (a + 3.5)); }); });
  });
  pun.forEach(([p, col]) => { g.beginPath(); g.arc(p[0], p[1] - 4, 5, 0, 7); g.fillStyle = col; g.fill(); g.strokeStyle = "#fff"; g.lineWidth = 1.5; g.stroke(); }); dib.reverse().forEach((d) => d());
}

/* ---------- tocar, girar, acercar y arrastrar ---------- */
function t3Dentro(P, x, y) { let d = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const a = P[i], b = P[j]; if (a[1] > y !== b[1] > y && x < ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1]) + a[0]) d = !d; } return d; }
function t3Que(x, y) { const L = t3.ord || []; for (let i = L.length - 1; i >= 0; i--) if ((t3.car.get(L[i].id) || []).some((P) => t3Dentro(P, x, y))) return L[i]; return null; }
// Pone el <canvas> a trabajar. V = { sel, foco, malo, color, prods, rotulo, camino, tocar(m), mover(m, x, y, fin), edita }.
function t3Monta(cv, T, V) {
  t3.T = T; t3.V = V; if (t3.cv === cv) return t3Pide(); t3.cv = cv; t3.w = 0; const D = new Map(); let ini = null;
  const pos = (e) => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  const dos = () => { const [a, b] = [...D.values()]; return { d: Math.hypot(a[0] - b[0], a[1] - b[1]) || 1, a: Math.atan2(b[1] - a[1], b[0] - a[0]), m: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2] }; };
  cv.addEventListener("pointerdown", (e) => { if (e.button > 0) return; const p = pos(e); D.set(e.pointerId, p); try { cv.setPointerCapture(e.pointerId); } catch (x) {} t3.an = null; if (D.size === 2) { if (ini && ini.m) t3.V.mover(ini.m, ini.mx, ini.my, true); ini = Object.assign({ dos: 1, z: t3.z, yaw: t3.yaw, px: t3.px, py: t3.py }, dos()); return; } const m = t3Que(...p), mv = m && t3.V.edita && (t3.V.sel === m.id || e.pointerType === "mouse"); ini = { p, m0: m, yaw: t3.yaw, pit: t3.pit, px: t3.px, py: t3.py, n: 0 }; if (mv) { const s = t3Suelo(...p); Object.assign(ini, { m, mx: m.x, my: m.y, dx: m.x - s[0], dy: m.y - s[1] }); } });
  cv.addEventListener("pointermove", (e) => {
    if (!D.has(e.pointerId)) { if (e.pointerType === "mouse") cv.style.cursor = t3Que(...pos(e)) ? (t3.V.edita ? "move" : "pointer") : "grab"; return; } const p = pos(e); D.set(e.pointerId, p); if (!ini) return;
    if (ini.dos) { if (D.size < 2) return; const q = dos(); t3.z = Math.max(0.7, Math.min(4, (ini.z * q.d) / ini.d)); let da = q.a - ini.a; if (da > Math.PI) da -= 2 * Math.PI; if (da < -Math.PI) da += 2 * Math.PI; t3.yaw = ini.yaw - da; t3.px = ini.px + q.m[0] - ini.m[0]; t3.py = ini.py + q.m[1] - ini.m[1]; return t3Pide(); }
    const dx = p[0] - ini.p[0], dy = p[1] - ini.p[1]; if (!ini.n && Math.hypot(dx, dy) < 6) return; ini.n = 1;
    if (ini.m) { const s = t3Suelo(...p); t3.V.mover(ini.m, s[0] + ini.dx, s[1] + ini.dy, false); return t3Pide(); }
    if (e.shiftKey) { t3.px = ini.px + dx; t3.py = ini.py + dy; } else { t3.yaw = ini.yaw - dx * 0.008; t3.pit = Math.max(0.3, Math.min(T3_ALTO, ini.pit + dy * 0.005)); } t3Pide();
  });
  const fin = (e) => { if (!D.delete(e.pointerId) || !ini) return; if (ini.dos) { if (!D.size) ini = null; return; } const i = ini; ini = null; if (i.m && i.n) { const s = t3Suelo(...pos(e)); t3.V.mover(i.m, s[0] + i.dx, s[1] + i.dy, true); } else if (!i.n && e.type !== "pointercancel") t3.V.tocar(i.m0); };
  cv.addEventListener("pointerup", fin); cv.addEventListener("pointercancel", fin);
  cv.addEventListener("wheel", (e) => { e.preventDefault(); t3.an = null; t3.z = Math.max(0.7, Math.min(4, t3.z * Math.exp(-e.deltaY * 0.0014))); t3Pide(); }, { passive: false });
  cv.addEventListener("keydown", (e) => { const k = e.key, m = t3.V.edita && t3.T.m.find((x) => x.id === t3.V.sel), F = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -2, ArrowDown: 2 }[k]; if (k === "+" || k === "-") { e.preventDefault(); e.stopPropagation(); return t3Va({ z: Math.max(0.7, Math.min(4, t3.z * (k === "+" ? 1.25 : 0.8))) }); } if (!F || !m) return; e.preventDefault(); e.stopPropagation(); const f = t3Flecha(F); t3.V.mover(m, m.x + f[0] * 0.1, m.y + f[1] * 0.1, true); t3Pide(); }); // las flechas mueven el mueble elegido (10 cm); sin mueble elegido siguen pasando por los botones, como en toda la caja
  if (window.ResizeObserver) { if (t3.ro) t3.ro.disconnect(); t3.ro = new ResizeObserver(() => t3Pide()); t3.ro.observe(cv); }
  t3Pide();
}
// La flecha del teclado, dicha en la tienda: «arriba» en la pantalla es hacia una pared distinta según cómo esté girada.
function t3Flecha(F) { const a = Math.abs(F) === 1 ? [F, 0] : [0, F / 2], x = a[0] * Math.cos(t3.yaw) + a[1] * Math.sin(t3.yaw), y = -a[0] * Math.sin(t3.yaw) + a[1] * Math.cos(t3.yaw); return Math.abs(x) > Math.abs(y) ? [Math.sign(x), 0] : [0, Math.sign(y)]; }

/* ---------- caminar por la tienda ---------- */
// Cuánto hay que caminar desde un punto hasta cualquier otro sin atravesar muebles: cuadritos de 25 cm (Dijkstra con cola por distancia).
const T3_C = 0.25;
function t3Campo(T, a) {
  const C = T3_C, nx = Math.ceil(T.w / C), ny = Math.ceil(T.d / C), N = nx * ny, no = new Uint8Array(N);
  T.m.forEach((m) => { if (m.k === "pta") return; const f = t3Pie(m); for (let j = Math.max(0, Math.floor((f[1] - 0.05) / C)); j < ny && j * C < f[3] + 0.05; j++) for (let i = Math.max(0, Math.floor((f[0] - 0.05) / C)); i < nx && i * C < f[2] + 0.05; i++) no[i + nx * j] = 1; });
  const F = { nx, ny, no, a, ds: new Float32Array(N).fill(1e9), de: new Int32Array(N).fill(-1) }, s = t3Libre(F, a); if (s < 0) return F;
  const B = [[s]]; F.ds[s] = 0; // casilleros por distancia (décimas de cuadrito): más rápido que ordenar
  for (let b = 0; b < B.length; b++) { const L = B[b]; if (!L) continue; for (let q = 0; q < L.length; q++) { const u = L[q], d = F.ds[u]; if (Math.round(d * 10) !== b) continue; const x = u % nx, y = (u - x) / nx;
    for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) { if (!i && !j) continue; const X = x + i, Y = y + j; if (X < 0 || Y < 0 || X >= nx || Y >= ny) continue; const v = X + nx * Y; if (no[v] || (i && j && (no[X + nx * y] || no[x + nx * Y]))) continue; const e = d + (i && j ? 1.4 : 1); if (e < F.ds[v] - 1e-4) { F.ds[v] = e; F.de[v] = u; const k = Math.round(e * 10); (B[k] || (B[k] = [])).push(v); } } } }
  return F;
}
// El cuadrito libre más cercano a un punto (el frente de un mueble puede caer pegado a otro).
function t3Libre(F, p) { const cx = Math.floor(p[0] / T3_C), cy = Math.floor(p[1] / T3_C); let b = -1, bd = 1e9; for (let j = cy - 5; j <= cy + 5; j++) for (let i = cx - 5; i <= cx + 5; i++) { if (i < 0 || j < 0 || i >= F.nx || j >= F.ny || F.no[i + F.nx * j]) continue; const d = (i - cx) ** 2 + (j - cy) ** 2; if (d < bd) { bd = d; b = i + F.nx * j; } } return b; }
// El camino de ese campo hasta `b`: { L: puntos, m: metros }. Si no se puede llegar, en línea recta.
function t3Ruta(F, b) {
  const e = t3Libre(F, b), a = F.a; if (e < 0 || F.ds[e] > 1e8) return { L: [a, b], m: Math.hypot(a[0] - b[0], a[1] - b[1]) };
  const L = []; for (let u = e; u >= 0; u = F.de[u]) L.push([(u % F.nx + 0.5) * T3_C, (Math.floor(u / F.nx) + 0.5) * T3_C]); L.reverse();
  const R = [L[0]]; for (let i = 1; i < L.length - 1; i++) { const p = L[i - 1], q = L[i], r = L[i + 1]; if (Math.abs((q[0] - p[0]) * (r[1] - q[1]) - (q[1] - p[1]) * (r[0] - q[0])) > 1e-3) R.push(q); } if (L.length > 1) R.push(L[L.length - 1]); return { L: R, m: F.ds[e] * T3_C };
}
