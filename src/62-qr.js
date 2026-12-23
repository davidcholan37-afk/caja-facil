/* ===================== 62 · QR DE YAPE: el QR de la tienda, grande y nítido en el cobro ===================== */
// David, 22 dic 2026: de 3 opciones para el cobro con Yape en la NCR eligió «QR grande (como Walmart)» «pero mejóralo más».
// El dueño sube una foto o captura de su QR (Ajustes › Cobros y puntos). La caja lo LEE y guarda solo el texto que lleva
// (DB.cfg.yapeQr); al cobrar lo vuelve a dibujar con cuadritos perfectos, así se lee aunque la pantalla sea vieja o la foto
// haya salido torcida. Ese QR no lleva el monto: lo escribe el cliente, por eso el monto sale en grande encima.
const QR_E = [0, 10, 16, 26, 18, 24, 16, 18, 22, 22, 26, 30, 22, 22, 24, 24, 28, 28, 26, 26, 26]; // corrección «M» por bloque
const QR_B = [0, 1, 1, 1, 2, 2, 4, 4, 4, 5, 5, 5, 8, 9, 9, 10, 10, 11, 13, 14, 16]; // bloques por versión
const qrRaw = (v) => { let n = (16 * v + 128) * v + 64; if (v >= 2) { const a = Math.floor(v / 7) + 2; n -= (25 * a - 10) * a - 55; if (v >= 7) n -= 36; } return n; };
const qrCap = (v) => Math.floor(qrRaw(v) / 8) - QR_E[v] * QR_B[v];
const qrMul = (x, y) => { let z = 0; for (let i = 7; i >= 0; i--) { z = (z << 1) ^ ((z >>> 7) * 0x11D); z ^= ((y >>> i) & 1) * x; } return z; };
// Devuelve la matriz (filas de true/false) o null si el texto no entra (más de 666 letras).
function qrMake(text) {
  const data = [...new TextEncoder().encode(text)];
  let v = 1; while (v <= 20 && data.length + (v < 10 ? 2 : 3) > qrCap(v)) v++;
  if (v > 20 || !data.length) return null;
  const bits = [], put = (x, n) => { for (let i = n - 1; i >= 0; i--) bits.push((x >>> i) & 1); };
  put(4, 4); put(data.length, v < 10 ? 8 : 16); data.forEach((b) => put(b, 8));
  const cap = qrCap(v) * 8; put(0, Math.min(4, cap - bits.length)); put(0, (8 - (bits.length % 8)) % 8);
  for (let p = 0xEC; bits.length < cap; p ^= 0xEC ^ 0x11) put(p, 8);
  const cw = []; for (let i = 0; i < bits.length; i += 8) cw.push(parseInt(bits.slice(i, i + 8).join(""), 2));
  // corrección de errores (Reed-Solomon) y bloques intercalados
  const nb = QR_B[v], el = QR_E[v], raw = Math.floor(qrRaw(v) / 8), short = nb - (raw % nb), sl = Math.floor(raw / nb);
  const gen = new Array(el).fill(0); gen[el - 1] = 1; let root = 1;
  for (let i = 0; i < el; i++) { for (let j = 0; j < el; j++) { gen[j] = qrMul(gen[j], root); if (j + 1 < el) gen[j] ^= gen[j + 1]; } root = qrMul(root, 2); }
  const blocks = [];
  for (let i = 0, k = 0; i < nb; i++) {
    const d = cw.slice(k, k + sl - el + (i < short ? 0 : 1)); k += d.length;
    const r = new Array(el).fill(0); d.forEach((b) => { const f = b ^ r.shift(); r.push(0); gen.forEach((g, j) => { r[j] ^= qrMul(g, f); }); });
    if (i < short) d.push(null); blocks.push(d.concat(r));
  }
  const all = []; for (let i = 0; i < blocks[0].length; i++) blocks.forEach((b) => { if (b[i] !== null) all.push(b[i]); });
  // dibujo: esquinas, alineación, líneas de tiempo, versión y formato
  const n = v * 4 + 17, m = Array.from({ length: n }, () => new Array(n).fill(false)), fx = m.map((r) => r.slice());
  const set = (x, y, on) => { m[y][x] = !!on; fx[y][x] = true; };
  for (let i = 0; i < n; i++) { set(6, i, i % 2 === 0); set(i, 6, i % 2 === 0); }
  [[3, 3], [n - 4, 3], [3, n - 4]].forEach(([cx, cy]) => { for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) { const x = cx + dx, y = cy + dy, d = Math.max(Math.abs(dx), Math.abs(dy)); if (x >= 0 && x < n && y >= 0 && y < n) set(x, y, d !== 2 && d !== 4); } });
  if (v > 1) {
    const k = Math.floor(v / 7) + 2, st = Math.floor((v * 8 + k * 3 + 5) / (k * 4 - 4)) * 2, al = [6]; for (let p = n - 7; al.length < k; p -= st) al.splice(1, 0, p);
    al.forEach((cx, i) => al.forEach((cy, j) => { if ((i === 0 && j === 0) || (i === 0 && j === k - 1) || (i === k - 1 && j === 0)) return; for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) set(cx + dx, cy + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1); }));
  }
  const fmt = (mask) => {
    let r = mask; for (let i = 0; i < 10; i++) r = (r << 1) ^ ((r >>> 9) * 0x537); // «M» = 00
    const b = ((mask << 10) | r) ^ 0x5412, g = (i) => (b >>> i) & 1;
    for (let i = 0; i <= 5; i++) set(8, i, g(i)); set(8, 7, g(6)); set(8, 8, g(7)); set(7, 8, g(8)); for (let i = 9; i < 15; i++) set(14 - i, 8, g(i));
    for (let i = 0; i < 8; i++) set(n - 1 - i, 8, g(i)); for (let i = 8; i < 15; i++) set(8, n - 15 + i, g(i)); set(8, n - 8, 1);
  };
  fmt(0);
  if (v >= 7) { let r = v; for (let i = 0; i < 12; i++) r = (r << 1) ^ ((r >>> 11) * 0x1F25); const b = (v << 12) | r; for (let i = 0; i < 18; i++) { const o = (b >>> i) & 1, a = n - 11 + (i % 3), c = Math.floor(i / 3); set(a, c, o); set(c, a, o); } }
  let i = 0;
  for (let R = n - 1; R >= 1; R -= 2) { if (R === 6) R = 5; for (let q = 0; q < n; q++) for (let j = 0; j < 2; j++) { const x = R - j, y = ((R + 1) & 2) === 0 ? n - 1 - q : q; if (!fx[y][x] && i < all.length * 8) { m[y][x] = ((all[i >>> 3] >>> (7 - (i & 7))) & 1) === 1; i++; } } }
  // máscara: se prueban las 8 y queda la más fácil de leer
  const MK = [(x, y) => (x + y) % 2, (x, y) => y % 2, (x) => x % 3, (x, y) => (x + y) % 3, (x, y) => (Math.floor(x / 3) + Math.floor(y / 2)) % 2, (x, y) => ((x * y) % 2) + ((x * y) % 3), (x, y) => (((x * y) % 2) + ((x * y) % 3)) % 2, (x, y) => (((x + y) % 2) + ((x * y) % 3)) % 2];
  const flip = (f) => { for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (!fx[y][x] && f(x, y) === 0) m[y][x] = !m[y][x]; };
  const pena = () => {
    let p = 0, dark = 0;
    for (let a = 0; a < 2; a++) for (let y = 0; y < n; y++) { let s = "", run = 1; for (let x = 0; x < n; x++) s += (a ? m[x][y] : m[y][x]) ? "1" : "0"; for (let x = 1; x <= n; x++) { if (x < n && s[x] === s[x - 1]) run++; else { if (run >= 5) p += run - 2; run = 1; } } for (let x = 0; x + 11 <= n; x++) { const t = s.substr(x, 11); if (t === "10111010000" || t === "00001011101") p += 40; } }
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { if (m[y][x]) dark++; if (y && x && m[y][x] === m[y - 1][x] && m[y][x] === m[y][x - 1] && m[y][x] === m[y - 1][x - 1]) p += 3; }
    return p + Math.floor(Math.abs(dark * 20 - n * n * 10) / (n * n)) * 10;
  };
  let best = 0, bp = Infinity;
  MK.forEach((f, k) => { flip(f); fmt(k); const p = pena(); if (p < bp) { bp = p; best = k; } flip(f); });
  flip(MK[best]); fmt(best);
  return m;
}
// Dibujo en SVG con su margen blanco de 4 cuadritos (sin ese margen los celulares no lo encuentran). Se recuerda el último.
let qrMemo = ["", ""];
function qrSvg(text) {
  if (qrMemo[0] === text) return qrMemo[1];
  const m = text ? qrMake(text) : null; let h = "";
  if (m) {
    const n = m.length; let d = "";
    m.forEach((r, y) => { for (let x = 0; x < n; x++) if (r[x]) { let w = 1; while (r[x + w]) w++; d += `M${x + 4} ${y + 4}h${w}v1h-${w}z`; x += w; } });
    h = `<svg class="qrs" viewBox="0 0 ${n + 8} ${n + 8}" shape-rendering="crispEdges" role="img" aria-label="QR de Yape de la tienda"><path stroke="none" fill="#fff" d="M0 0h${n + 8}v${n + 8}H0z"/><path stroke="none" fill="#000" d="${d}"/></svg>`;
  }
  qrMemo = [text, h]; return h;
}
// Lee el QR de una foto o captura: primero con el lector del navegador (si tiene) y si no con escaner.js, probando varios
// tamaños y recortes porque una captura muy grande o con mucho borde a veces no se lee a la primera.
async function qrRead(file) {
  const url = URL.createObjectURL(file);
  try {
    const im = await new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error("img")); i.src = url; });
    const W = im.naturalWidth, H = im.naturalHeight, sq = Math.min(W, H);
    const cut = (x, y, w, h, side, pad) => { const k = Math.min(1, side / Math.max(w, h)), c = document.createElement("canvas"), cw = Math.max(1, Math.round(w * k)), ch = Math.max(1, Math.round(h * k)); c.width = cw + pad * 2; c.height = ch + pad * 2; const g = c.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height); g.drawImage(im, x, y, w, h, pad, pad, cw, ch); return c; };
    const tries = [[0, 0, W, H, 1000, 40], [0, 0, W, H, 600, 30], [0, 0, W, H, 1600, 40], [(W - sq) / 2, (H - sq) / 2, sq, sq, 800, 30], [W * .1, H * .15, W * .8, H * .6, 900, 30], [0, 0, W, H, 420, 20]];
    if ("BarcodeDetector" in window) { try { const det = new BarcodeDetector({ formats: ["qr_code"] }); for (const t of tries) { const r = await det.detect(cut(...t)); if (r[0] && r[0].rawValue) return r[0].rawValue; } } catch (e) { /* sigue con escaner.js */ } }
    const L = await loadScanLib(), box = document.createElement("div"); box.id = "qrtmp"; box.style.cssText = "position:fixed;left:-9999px;top:0;width:300px;height:300px"; document.body.appendChild(box);
    try {
      const lib = new L.Html5Qrcode("qrtmp", { verbose: false, formatsToSupport: [L.Html5QrcodeSupportedFormats.QR_CODE] });
      for (const t of tries) { const b = await new Promise((ok) => cut(...t).toBlob(ok, "image/png")); try { const r = await lib.scanFile(new File([b], "qr.png", { type: "image/png" }), false); if (r) return r; } catch (e) { /* otro tamaño */ } }
    } finally { box.remove(); }
    return "";
  } finally { URL.revokeObjectURL(url); }
}
// Los QR de pago (los de Yape y Plin) empiezan con 000201 y terminan con su suma de control; si no calza, se avisa.
const qrEsPago = (t) => /^000201/.test(t);
async function yqFile(file) {
  const st = $("#yqst"); if (st) st.textContent = "Leyendo tu QR…";
  let t = ""; try { t = await qrRead(file); } catch (e) { t = ""; }
  if (!t || !qrMake(t)) { if (st) st.textContent = ""; return toast("No pude leer el QR de esa foto. Prueba con una captura de pantalla de «Mi QR» en tu Yape, completa y derecha.", true); }
  const old = DB.cfg.yapeQr; DB.cfg.yapeQr = t; log("QR de Yape", old && old !== t ? "Cambiado" : "Guardado"); save(); render();
  toast(qrEsPago(t) ? "QR guardado. Escanéalo con un celular y mira que salga tu nombre." : "Se guardó, pero no parece un QR de pago. Escanéalo con un celular antes de usarlo.", !qrEsPago(t));
}
// Tarjeta de Ajustes › Cobros y puntos
function yqCard() {
  const q = DB.cfg.yapeQr, h = q ? qrSvg(q) : "";
  return `<div class="card"><h2>Tu QR de Yape</h2><p class="muted" style="margin-bottom:12px">Sale grande en el cobro para que el cliente lo escanee de la pantalla.</p>
    <div class="yqset">${h ? `<div class="yqp">${h}</div>` : ""}<div>${h ? `<p><b>Pruébalo antes de usarlo:</b> escanéalo con otro celular y mira que salga tu nombre.</p>` : `<p>En tu Yape toca <b>Mi QR</b>, hazle una captura de pantalla y súbela aquí.</p>`}
    <div class="row wrap"><label class="btn ${h ? "sec" : ""}">${h ? "Cambiar mi QR" : "Subir mi QR"}<input type="file" accept="image/*" data-in="yqfile" hidden></label>${h ? `<button class="btn sec" data-a="yqdel">Quitar</button>` : ""}</div><p class="muted sm" id="yqst" aria-live="polite"></p></div></div></div>`;
}
// Lo que ve el cliente en el cobro. Tocar el QR lo pone en toda la pantalla (para el que está lejos); tocar otra vez, vuelve.
function yqPay(due) {
  const h = DB.cfg.yapeQr ? qrSvg(DB.cfg.yapeQr) : "", n = DB.cfg.yapeNum;
  if (!h) return payTo("yape");
  return `<div class="yq"><div class="yqm"><span>Escanea y paga con Yape</span><b class="num" style="--L:${money(due).length}">${money(due)}</b></div><button class="yqc" data-a="yqbig" tabindex="-1" aria-label="Ver el QR en toda la pantalla">${h}</button>
    ${n ? `<div class="yqn"><span>o yapea al</span><b class="num">${fmtPhone(n)}</b>${DB.cfg.payName ? `<small>${esc(DB.cfg.payName)}</small>` : ""}</div>` : ""}</div>`;
}
// Se deja dibujado en un rato libre, para que el primer Yape del día abra igual de rápido que los demás.
setTimeout(() => { const f = () => { if (typeof DB !== "undefined" && DB && DB.cfg && DB.cfg.yapeQr) qrSvg(DB.cfg.yapeQr); }; if (window.requestIdleCallback) requestIdleCallback(f); else f(); }, 5000);
act({
  // suelta el foco del QR: así Enter sigue cobrando (si no, Enter volvía a tocar el QR)
  yqbig: () => { const e = $("#modal .yq"); if (e) { e.classList.toggle("big"); if (document.activeElement) document.activeElement.blur(); } },
  yqdel: () => confirmBox("¿Quitar tu QR de Yape?", "Quitar", () => { DB.cfg.yapeQr = ""; log("QR de Yape", "Quitado"); save(); render(); }),
});
