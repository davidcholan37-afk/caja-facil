/* Caja Fácil · los equipos y productos en 3D (dic 2026). Usa web/tresd.js. Medidas en decímetros.
   Son genéricos a propósito: ninguna marca, y los billetes son fichas de color con su número, no copias de billetes. */
(function () {
  "use strict";
  var T3 = window.T3; if (!T3) return; var F = T3.F, PI = Math.PI, sin = Math.sin, cos = Math.cos;
  var BL = "#F3F5F9", GR = "#D2D9E3", OS = "#1B212B", NE = "#0C1017", AZ = "#1557C0", AC = "#C9CFD8";
  var lienzo = function (w, h, f) { var c = document.createElement("canvas"), g; c.width = w; c.height = h; g = c.getContext("2d"); f(g, w, h); return c; };
  var red = function (g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };

  window.C3 = function (E) {
    var C = {}, G = {}, fig = function (k, f) { return G[k] || (G[k] = E.fig(f())); };
    var caja = function (w, h, d, r, s) { return fig("c" + [w, h, d, r, s], function () { return F.caja(w, h, d, r, s); }); };
    var plano = function (w, h) { return fig("p" + w + "," + h, function () { return F.plano(w, h); }); };
    var lata = function (r, h, b, s) { return fig("l" + [r, h, b, s], function () { return F.lata(r, h, b, s); }); };
    var N = function (pa, g, c, p, o) { o = o || {}; o.pa = pa; o.g = g; o.c = c; o.p = p; return E.nodo(o); };
    var grupo = function (p, r, pa) { return E.nodo({ p: p || [0, 0, 0], r: r || [0, 0, 0], pa: pa }); };
    var dib = function (w, h, f) { return E.tex(lienzo(w, h, f)); };
    var Fu = "Geist, system-ui, Arial, sans-serif", Mo = "'Caja Mono', 'Courier New', monospace";
    C.lienzo = lienzo; C.dib = dib; C.red = red; C.N = N; C.grupo = grupo; C.caja = caja; C.plano = plano;

    /* ---------- el monitor, sobre su pie ---------- */
    C.monitor = function (p, pa) {
      var g = grupo(p, [0, 0, 0], pa);
      N(g, caja(2.3, .16, 1.9, .08), BL, [0, .08, 0], { ru: .42 }); N(g, caja(1.98, .05, 1.58, .02), GR, [0, .17, 0], { ru: .5 });
      N(g, caja(1.0, 1.75, .3, .12), BL, [0, .92, -.42], { r: [-.12, 0, 0], ru: .42 }); N(g, caja(.5, 1.2, .04, .02), GR, [0, .86, -.24], { r: [-.12, 0, 0], ru: .5 });
      var t = grupo([0, 2.02, .1], [-.2, 0, 0], g); g.cabeza = t;
      N(t, caja(2.5, 1.9, .5, .16), BL, [0, 0, -.36], { ru: .45 }); N(t, caja(3.62, 2.86, .26, .11, 6), OS, [0, 0, -.08], { ru: .34 }); N(t, caja(3.5, 2.74, .05, .025), NE, [0, 0, .045], { ru: .12 });
      g.pantalla = E.nodo({ pa: t, g: plano(3.2, 2.4), c: "#0A1424", p: [0, .03, .074], tipo: 2, emi: 1, t: E.tex(lienzo(4, 4, function (q) { q.fillStyle = "#0B2F5E"; q.fillRect(0, 0, 4, 4); })) });
      N(t, lata(.022, .012, .003, 16), "#35D07F", [1.62, -1.3, .07], { r: [PI / 2, 0, 0], emi: .9, sin: true });
      return g;
    };

    /* ---------- cajón del dinero: C.cajon(...).abre(0..1) ---------- */
    C.moneda = function (pa, p, dorada, r) { var a = r || .125; return N(pa, fig("mo" + a, function () { return F.torno([[0, 0], [a - .012, 0], [a, .01], [a, .01], [a, .03], [a, .03], [a - .012, .04], [a - .024, .034], [a - .028, .034], [0, .034]], 36); }), dorada ? "#E0B048" : "#C6CCD4", p, { me: .9, ru: .3 }); };
    var BI = { 10: "#2E9E6B", 20: "#C8763B", 50: "#C24E7A", 100: "#3E78C4", 200: "#7D6BC0" };
    C.billeteT = function (n) { return G["bt" + n] || (G["bt" + n] = dib(560, 260, function (g, w, h) { var c = BI[n]; g.fillStyle = c; g.fillRect(0, 0, w, h); g.fillStyle = "rgba(255,255,255,.86)"; red(g, 16, 16, w - 32, h - 32, 18); g.fill(); g.fillStyle = c; g.globalAlpha = .16; for (var i = 0; i < 9; i++) { g.beginPath(); g.arc(w * .5, h * .5, 20 + i * 26, 0, 7); g.lineWidth = 9; g.strokeStyle = c; g.stroke(); } g.globalAlpha = 1; g.font = "700 128px " + Fu; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(n, w / 2, h / 2 + 8); g.font = "600 44px " + Fu; g.fillText("S/", 62, 58); g.fillText(n, w - 74, h - 50); })); };
    // billete que se puede doblar un poquito: cur = curva
    C.billete = function (pa, n, p, r, cur) { cur = cur || 0; return N(pa, fig("bi" + cur, function () { var a = F.malla(18, 2, function (u, v) { return [(u - .5) * 1.4, sin((u - .5) * PI) * cur * .5 + cos((u - .5) * PI) * cur, (.5 - v) * .65]; }); return a; }), "#ffffff", p, { r: r || [0, 0, 0], t: C.billeteT(n), ru: .7 }); };
    C.cajon = function (p, pa) {
      var g = grupo(p, [0, 0, 0], pa), H = 1, A = 4.3, D = 4.1;
      N(g, caja(A, .08, D, .04), BL, [0, H - .04, 0], { ru: .42 }); N(g, caja(A, .06, D, .03), GR, [0, .07, 0]); [-1, 1].forEach(function (s) { N(g, caja(.07, H - .06, D, .03), BL, [s * (A / 2 - .035), H / 2 + .02, 0], { ru: .42 }); }); N(g, caja(A, H - .06, .07, .03), BL, [0, H / 2 + .02, -D / 2 + .035]);
      N(g, caja(A - .16, H - .2, .02, .005), "#2A313C", [0, H / 2, D / 2 - .16], { ru: .8 });
      [-1, 1].forEach(function (x) { [-1, 1].forEach(function (z) { N(g, lata(.13, .05, .01, 20), OS, [x * 1.8, 0, z * 1.7]); }); });
      var b = grupo([0, 0, 0], [0, 0, 0], g); g.bandeja = b;
      N(b, caja(A - .1, H - .17, .09, .035), BL, [0, H / 2 - .005, D / 2 - .02], { ru: .4 }); N(b, caja(1.1, .035, .02, .01), OS, [0, .74, D / 2 + .022], { ru: .7 });
      N(b, lata(.115, .04, .012, 32), AC, [1.6, .5, D / 2 + .02], { r: [PI / 2, 0, 0], me: .9, ru: .25 }); N(b, caja(.02, .1, .01, .004), OS, [1.6, .5, D / 2 + .062]);
      N(b, caja(A - .3, .05, 3.5, .02), "#39424F", [0, .2, .2], { ru: .7 }); [-1, 1].forEach(function (s) { N(b, caja(.05, .5, 3.5, .02), "#39424F", [s * (A / 2 - .17), .44, .2], { ru: .7 }); }); N(b, caja(A - .3, .5, .05, .02), "#39424F", [0, .44, -1.54], { ru: .7 }); N(b, caja(A - .3, .42, .05, .02), "#39424F", [0, .4, .62], { ru: .7 });
      var i, k, w = (A - .4) / 4; for (i = 1; i < 4; i++) { N(b, caja(.04, .42, 3.4, .015), "#39424F", [-(A - .4) / 2 + i * w, .4, .22], { ru: .7 }); }
      var bi = [10, 20, 50, 100]; for (i = 0; i < 4; i++) { var x = -(A - .4) / 2 + (i + .5) * w; N(b, caja(.64, .1 + .05 * ((i * 7) % 3), 1.42, .02), "#F1F3F0", [x, .29, -.42], { ru: .8 }); C.billete(b, bi[i], [x, .352 + .025 * ((i * 7) % 3), -.42], [0, PI / 2, 0]); }
      [[1, .16, 0], [1, .14, 0], [0, .15, 1], [0, .125, 1]].forEach(function (q, i) { var x = -(A - .4) / 2 + (i + .5) * w; for (k = 0; k < 9; k++) { var m = C.moneda(b, [x + sin(k * 2.4 + i) * .22, .235 + .045 * Math.floor(k / 3) + .01 * (k % 3), 1.25 + cos(k * 2.4 + i) * .3], q[2] ? false : i < 2 && k % 2 === 0, q[1]); m.r = [sin(k * 3.1) * .16, k, cos(k * 1.7) * .16]; } });
      g.abre = function (t) { b.p[2] = t * 2.5; }; return g;
    };

    /* ---------- impresora: .papel(largo, dibujo) ---------- */
    C.impresora = function (p, pa) {
      var g = grupo(p, [0, 0, 0], pa); N(g, caja(1.5, 1.15, 1.95, .17, 6), BL, [0, .6, 0], { ru: .4 }); N(g, caja(1.3, .06, 1.6, .02), GR, [0, .04, 0]); N(g, caja(1.38, .05, .95, .02), GR, [0, 1.17, -.36], { ru: .45 }); N(g, caja(1.02, .02, .1, .008), NE, [0, 1.185, .24], { ru: .8 }); N(g, caja(1.04, .02, .05, .008), AC, [0, 1.19, .31], { me: .9, ru: .3 });
      N(g, lata(.035, .02, .004, 16), "#35D07F", [.52, 1.17, .58], { emi: .9 }); N(g, caja(.24, .02, .13, .01), GR, [.3, 1.178, .58]);
      var fn = function (L) { return function (u, v) { var s = Math.max(.0001, v * L), a = Math.max(0, s - .7), k = Math.min(a * .62, 1.9), y = s < .7 ? s : .7 + (sin(k) / .62), z = s < .7 ? 0 : (1 - cos(k)) / .62; if (a * .62 > 1.9) { y += (a - 1.9 / .62) * cos(1.9); z += (a - 1.9 / .62) * sin(1.9); } return [(u - .5) * .92, y * .96, z * .9 - y * .1]; }; }, f = null;
      g.papel = function (L, tx) { if (!f) { f = N(g, E.fig(F.malla(3, 40, fn(.01)), true), "#ffffff", [0, 1.18, .24], { ru: .8 }); g.tira = f; } f.ver = L > .02; if (f.ver) { var q = F.malla(3, 40, fn(L)); E.mueve(f.g, q); var gl = E.gl, m = q.u, i; for (i = 1; i < m.length; i += 2) m[i] = m[i] * L / 3.1; gl.bindBuffer(gl.ARRAY_BUFFER, f.g.b[2]); gl.bufferSubData(gl.ARRAY_BUFFER, 0, new Float32Array(m)); } if (tx) f.t = tx; };
      return g;
    };
    C.ticketT = function (tienda, L, total, pie) { return dib(368, 1240, function (g, w, h) { g.fillStyle = "#FDFDFB"; g.fillRect(0, 0, w, h); g.fillStyle = "#1A2230"; g.textAlign = "center"; g.font = "700 34px " + Fu; g.fillText(tienda, w / 2, 74); g.font = "500 21px " + Fu; g.fillText("Nota de venta", w / 2, 108); var y = 150; g.fillRect(24, y, w - 48, 2); L.forEach(function (l) { y += 40; g.font = "600 23px " + Mo; g.textAlign = "left"; g.fillText(l[0], 24, y); g.textAlign = "right"; g.fillText(l[1], w - 24, y); }); y += 24; g.fillRect(24, y, w - 48, 2); y += 48; g.font = "700 32px " + Mo; g.textAlign = "left"; g.fillText("TOTAL", 24, y); g.textAlign = "right"; g.fillText(total, w - 24, y); (pie || []).forEach(function (l) { y += 38; g.font = "600 23px " + Mo; g.textAlign = "left"; g.fillText(l[0], 24, y); g.textAlign = "right"; g.fillText(l[1], w - 24, y); }); y += 64; g.textAlign = "center"; g.font = "500 22px " + Fu; g.fillText("¡Gracias por su compra!", w / 2, y); }); };

    /* ---------- lector de códigos con su láser ---------- */
    C.lector = function (p, pa) {
      var g = grupo(p, [0, 0, 0], pa); N(g, fig("lb", function () { return F.torno([[0, 0], [.74, 0], [.78, .03], [.78, .08], [.74, .13], [.4, .19], [.2, .26], [0, .28]], 56); }), OS, [0, 0, 0], { ru: .4 });
      N(g, fig("lt", function () { return F.tubo(function (t) { return [0, .2 + t * 1.35, -.1 - sin(t * PI * .9) * .34]; }, .1, 30, 18); }), "#39424F", [0, 0, 0], { ru: .35 });
      var c = grupo([0, 1.95, -.06], [.2, 0, 0], g); g.cabeza = c; N(c, caja(1.06, 1.36, .62, .24, 8), OS, [0, 0, -.12], { ru: .36 }); N(c, caja(.84, 1.08, .06, .03), "#050608", [0, 0, .185], { ru: .1 }); N(c, caja(.72, .94, .03, .015), "#4A0A10", [0, 0, .205], { ru: .08 });
      N(c, caja(.36, .05, .02, .008), "#35D07F", [0, .6, .195], { emi: .7 });
      g.luz = N(c, plano(.7, .92), "#ff2a2a", [0, 0, .225], { t: dib(256, 336, function (q, w, h) { q.clearRect(0, 0, w, h); q.strokeStyle = "#FF3B30"; q.shadowColor = "#FF3B30"; q.shadowBlur = 14; q.lineWidth = 4; for (var i = 0; i < 5; i++) { var a = i * PI / 5 + .3; q.beginPath(); q.moveTo(w / 2 - cos(a) * 200, h / 2 - sin(a) * 200); q.lineTo(w / 2 + cos(a) * 200, h / 2 + sin(a) * 200); q.stroke(); } }), emi: -1, z: 2, sin: true, op: 0 });
      return g;
    };

    /* ---------- balanza: .marca("1.350") ---------- */
    C.balanza = function (p, pa) {
      var g = grupo(p, [0, 0, 0], pa); N(g, caja(3.0, .52, 2.7, .16, 6), BL, [0, .34, 0], { ru: .42 }); N(g, caja(1.2, .2, 1.1, .08), OS, [0, .62, -.1]); [-1, 1].forEach(function (x) { [-1, 1].forEach(function (z) { N(g, lata(.16, .1, .02, 20), OS, [x * 1.15, 0, z * 1]); }); });
      N(g, fig("pl", function () { return F.caja(3.3, .1, 2.5, .05, 5); }), "#D9DEE5", [0, .77, -.1], { me: .85, ru: .34 }); N(g, caja(3.34, .16, .04, .02), "#D9DEE5", [0, .8, -1.36], { me: .85, ru: .34 });
      var c = E.tex(), cv = document.createElement("canvas"); cv.width = 512; cv.height = 128; g.marca = function (t) { var q = cv.getContext("2d"); q.fillStyle = "#0C1A12"; q.fillRect(0, 0, 512, 128); q.fillStyle = "#6BF0A6"; q.font = "700 92px " + Mo; q.textAlign = "right"; q.textBaseline = "middle"; q.fillText(t, 400, 68); q.font = "600 42px " + Fu; q.fillText("kg", 484, 84); c.pon(cv); };
      N(g, caja(1.5, .42, .04, .02), NE, [-.5, .34, 1.345], { ru: .2 }); E.nodo({ pa: g, g: plano(1.36, .34), c: "#000000", p: [-.5, .34, 1.37], tipo: 2, emi: 1, t: c }); [0, 1, 2].forEach(function (i) { N(g, caja(.2, .16, .04, .02), i ? GR : AZ, [.58 + i * .3, .34, 1.35], { ru: .5 }); }); g.marca("0.000"); return g;
    };

    /* ---------- celular: .pantalla.t = dibujo ---------- */
    C.celular = function (p, r, pa) { var g = grupo(p, r, pa); N(g, caja(1.5, 3.1, .15, .07, 5), "#1A1F29", [0, 0, 0], { ru: .28, me: .35 }); N(g, caja(1.44, 3.04, .03, .015), NE, [0, 0, .07], { ru: .08 }); g.pantalla = E.nodo({ pa: g, g: plano(1.36, 2.944), c: "#000000", p: [0, 0, .088], tipo: 2, emi: 1 }); return g; };

    /* ---------- tecla grande que se aprieta: .baja(0..1) ---------- */
    C.tecla = function (p, r, col, t1, t2, pa) { var g = grupo(p, r, pa), b; N(g, caja(1.9, .3, 1.5, .14), "#C3CBD7", [0, .15, 0], { ru: .6 }); b = grupo([0, .5, 0], [0, 0, 0], g); N(b, caja(1.7, .55, 1.3, .16, 7), col, [0, 0, 0], { ru: .38 }); N(b, plano(1.44, 1.04), "#ffffff", [0, .279, 0], { r: [-PI / 2, 0, 0], t: dib(432, 312, function (q, w, h) { q.fillStyle = "#fff"; q.font = "700 " + (t2 ? 132 : 150) + "px " + Fu; q.textAlign = "center"; q.textBaseline = "middle"; q.fillText(t1, w / 2, t2 ? h * .4 : h * .52); if (t2) { q.font = "600 58px " + Fu; q.fillText(t2, w / 2, h * .8); } }), emi: -1, z: 1, sin: true, ru: .5 }); g.baja = function (t) { b.p[1] = .5 - .2 * t; }; return g; };

    /* ---------- productos ---------- */
    var etiqueta = function (bg, col, t, s, dib2) { return dib(1024, 420, function (g, w, h) { g.fillStyle = bg; g.fillRect(0, 0, w, h); [0, 1].forEach(function (k) { g.save(); g.translate(k * 512, 0); if (dib2) dib2(g, 512, h); g.fillStyle = col; g.font = "800 104px " + Fu; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(t, 256, h * .5); g.font = "600 38px " + Fu; g.fillText(s, 256, h * .74); g.restore(); }); }); };
    var cod = function (g, x, y, w, h) { g.fillStyle = "#fff"; g.fillRect(x, y, w, h); g.fillStyle = "#111"; for (var i = x + 10, k = 7; i < x + w - 12; k = (k * 29 + 11) % 97) { var a = 2 + k % 5; g.fillRect(i, y + 8, a, h - 16); i += a + 2 + (k >> 3) % 5; } };
    C.leche = function (p, pa) { var g = grupo(p, [0, 0, 0], pa); N(g, lata(.37, 1.02, .03, 48), "#D5DAE1", [0, 0, 0], { me: .9, ru: .3 }); N(g, fig("eq", function () { return F.torno([[.376, .07], [.376, .95]], 48); }), "#ffffff", [0, 0, 0], { r: [0, -PI / 2, 0], t: etiqueta("#2F6FC9", "#FFFFFF", "LECHE", "evaporada 400 g", function (q, w, h) { q.fillStyle = "#F5F8FC"; q.fillRect(0, h * .84, w, h * .16); q.fillRect(0, 0, w, h * .1); }), ru: .35 }); [1.02].forEach(function (y) { N(g, fig("an", function () { return F.torno([[.35, 0], [.375, .02], [.36, .045], [.335, .02], [.335, -.02]], 40); }), "#D5DAE1", [0, y - .01, 0], { me: .9, ru: .25 }); }); return g; };
    C.aceite = function (p, pa) { var g = grupo(p, [0, 0, 0], pa); N(g, fig("ac", function () { var L = [[0, 0], [.34, 0], [.4, .05], [.41, .12]], y; for (y = .2; y < 1.5; y += .1) L.push([.41 - .018 * Math.abs(sin(y * 15.7)), y]); return F.torno(L.concat([[.41, 1.55], [.36, 1.8], [.24, 2.02], [.15, 2.14], [.14, 2.3], [0, 2.3]]), 48); }), "#E3A21A", [0, 0, 0], { ru: .1 }); N(g, lata(.17, .2, .025, 28), "#D8232A", [0, 2.22, 0], { ru: .4 }); N(g, fig("ae", function () { return F.torno([[.418, .5], [.418, 1.3]], 48); }), "#ffffff", [0, 0, 0], { r: [0, -PI / 2, 0], t: etiqueta("#FFF7DC", "#B3221F", "ACEITE", "vegetal 1 litro", function (q, w, h) { q.fillStyle = "#D8232A"; q.fillRect(0, 0, w, h * .14); q.fillRect(0, h * .9, w, h * .1); }), ru: .45 }); return g; };
    C.arroz = function (p, pa) { var g = grupo(p, [0, 0, 0], pa); N(g, fig("ar", function () { return F.malla(44, 30, function (u, v) { var a = u * 2 * PI, t = v, e = Math.pow(Math.max(0, sin(Math.min(1, Math.max(0, t)) * PI)), .42), n = 2.6, c = cos(a), s = sin(a), k = Math.pow(Math.pow(Math.abs(c), n) + Math.pow(Math.abs(s), n), -1 / n); return [s * k * (.62 - .05 * (1 - e)), t * 1.75 + .02 * sin(a * 7) * e, c * k * .3 * e + .012 * sin(t * 40) * (t > .86 || t < .1 ? 1 : 0)]; }); }), "#F3F1EA", [0, 0, 0], { ru: .32, t: dib(1024, 760, function (q, w, h) { q.fillStyle = "#F5F2E8"; q.fillRect(0, 0, w, h); for (var i = 0; i < 5200; i++) { q.fillStyle = i % 3 ? "#E9E4D3" : "#FFFFFF"; q.fillRect((i * 97.3) % w, (i * 61.7) % h, 9, 4); } q.fillStyle = "#C4262E"; q.fillRect(0, 0, w, 84); q.fillRect(0, h - 84, w, 84); [0, 1, 2].forEach(function (k) { var x = k * 512; q.fillStyle = "#C4262E"; red(q, x - 170, 210, 340, 330, 40); q.fill(); q.fillStyle = "#fff"; q.font = "800 92px " + Fu; q.textAlign = "center"; q.textBaseline = "middle"; q.fillText("ARROZ", x, 340); q.font = "600 42px " + Fu; q.fillText("extra 750 g", x, 430); }); }) }); return g; };
    C.galletas = function (p, pa) { var g = grupo(p, [0, 0, 0], pa); N(g, caja(1.25, 1.5, .5, .03), "#ffffff", [0, .75, 0], { ru: .42, t: dib(500, 600, function (q, w, h) { q.fillStyle = "#F4B81C"; q.fillRect(0, 0, w, h); q.fillStyle = "#1D4F91"; q.beginPath(); q.moveTo(0, h * .62); q.quadraticCurveTo(w / 2, h * .5, w, h * .62); q.lineTo(w, h); q.lineTo(0, h); q.fill(); q.fillStyle = "#1D4F91"; q.font = "800 92px " + Fu; q.textAlign = "center"; q.fillText("AVENA", w / 2, 190); q.font = "600 40px " + Fu; q.fillText("en hojuelas", w / 2, 246); q.fillStyle = "#F7E3B0"; for (var i = 0; i < 26; i++) { q.beginPath(); q.ellipse(90 + (i * 83) % 330, 430 + (i * 47) % 120, 30, 20, i, 0, 7); q.fill(); q.strokeStyle = "#D9A94A"; q.lineWidth = 3; q.stroke(); } }) }); return g; };
    C.tomate = function (p, pa, s) { var g = grupo(p, [0, 0, 0], pa); g.s = [s || 1, s || 1, s || 1]; N(g, fig("to", function () { return F.bola(.36, .84, function (q, a, t) { var k = 1 + .035 * cos(a * 5) * Math.max(0, sin(t)), h = Math.max(0, sin(t) - .8) * .9; return [q[0] * k, q[1] - h * .3, q[2] * k]; }); }), "#D22A1E", [0, .3, 0], { ru: .2 }); N(g, fig("th", function () { return F.malla(60, 4, function (u, v) { var a = u * 2 * PI, r = v * (.1 + .12 * Math.pow(Math.abs(cos(a * 2.5)), 1.6)); return [sin(a) * r, .02 - r * r * 1.2, cos(a) * r]; }); }), "#2F7D32", [0, .565, 0], { ru: .6 }); N(g, lata(.022, .1, .006, 10), "#3B7A32", [0, .56, 0], { r: [.2, 0, .15] }); return g; };
    C.palta = function (p, pa, s) { var g = grupo(p, [0, 0, 0], pa); g.s = [s || 1, s || 1, s || 1]; N(g, fig("pa", function () { return F.bola(.36, 1.32, function (q, a, t) { var k = 1 - .3 * Math.max(0, sin(t)) + .012 * sin(a * 9 + t * 21) + .01 * sin(a * 17 - t * 15); return [q[0] * k, q[1], q[2] * k]; }); }), "#2E4A22", [0, .34, 0], { r: [0, 0, 1.45], ru: .42 }); return g; };
    // cuaderno de fiados, de tapa dura con anillos
    C.cuaderno = function (p, pa) { var g = grupo(p, [0, 0, 0], pa), i; N(g, caja(1.9, .22, 2.6, .03), "#F4F1E8", [.03, .15, 0], { ru: .8 }); N(g, caja(2.0, .04, 2.7, .02), "#A9324A", [0, .03, 0], { ru: .55 }); N(g, caja(2.0, .04, 2.7, .02), "#A9324A", [0, .27, 0], { ru: .55 }); N(g, plano(1.2, .62), "#ffffff", [.05, .293, -.35], { r: [-PI / 2, 0, 0], t: dib(480, 248, function (q, w, h) { q.fillStyle = "#FBFAF4"; red(q, 0, 0, w, h, 24); q.fill(); q.fillStyle = "#1B212B"; q.font = "700 92px " + Fu; q.textAlign = "center"; q.textBaseline = "middle"; q.fillText("FIADOS", w / 2, h / 2 + 6); }), emi: -1, z: 1, sin: true }); for (i = 0; i < 11; i++) N(g, fig("ani", function () { return F.malla(20, 8, function (u, v) { var a = u * 2 * PI, b = v * 2 * PI; return [cos(a) * (.17 + .022 * cos(b)), sin(a) * (.17 + .022 * cos(b)), .022 * sin(b)]; }); }), AC, [-.98, .16, -1.15 + i * .23], { me: .9, ru: .3 }); return g; };
    C.cable = function (pa, fn, r, c) { return N(pa, E.fig(F.tubo(fn, r || .045, 40, 10)), c || OS, [0, 0, 0], { ru: .5 }); };
    C.cod = cod;
    return C;
  };
})();
