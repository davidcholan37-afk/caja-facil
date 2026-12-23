/* Caja Fácil · las dos escenas en 3D que se mueven en la página: la caja de la portada y los equipos (dic 2026).
   Debajo de cada <canvas> hay una foto igual, hecha con esta misma escena: si el equipo no puede con el 3D, se queda la foto. */
(function () {
  "use strict";
  var T3 = window.T3, C3 = window.C3; if (!T3 || !C3) return;
  var PI = Math.PI, calm = matchMedia("(prefers-reduced-motion: reduce)").matches, io = function (x) { return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
  var ticket = function (C) { return C.ticketT("Bodega Doña Rosa", [["1 LECHE", "4.50"], ["1 ARROZ", "4.80"], ["1 ACEITE", "10.90"], ["1.35 TOMATE", "5.67"]], "S/ 25.90", [["Efectivo", "50.00"], ["Vuelto", "24.10"]]); };
  var ES = {};

  /* ---------- la caja de la portada ---------- */
  ES.portada = {
    vista: { t: [.1, 2.02, .4], y: .42, p: .2, d: 18.2, f: 27 }, cel: 1.13, luz: 8.5, gira: true, // cel: en el celular la cámara se aleja un poco, para que entre completa
    arma: function (E, C) {
      C.cajon([0, 0, 0]); var m = C.monitor([0, 1, -.3]), i = C.impresora([3.3, 0, -.25]), l = C.lector([-3.25, 0, .85]); i.papel(2.5, ticket(C)); l.r = [0, .5, 0]; l.luz.op = .5;
      C.leche([-2.75, 0, 2.95]).r = [0, .3, 0]; C.tomate([-1.75, 0, 3.2]); C.tomate([-1.15, 0, 2.85], 0, .92); C.aceite([2.55, 0, 2.55]).r = [0, .4, 0]; C.arroz([3.65, 0, 2.05]).r = [0, .22, 0];
      E.luzC = [0, 1.4, .4]; return { pantalla: m.pantalla };
    }
  };

  /* ---------- los equipos, uno al lado del otro ---------- */
  ES.equipos = {
    vista: { t: [-6.6, 1.25, .2], y: .3, p: .24, d: 12.5, f: 27 }, luz: 6,
    vistas: { lector: [-6.6, 1.25, .2, .3, .24, 12.5], balanza: [-1.6, 1.0, .2, .22, .34, 13.5], impresora: [3.0, 1.75, .1, .34, .24, 13.5], cajon: [8.6, .75, 1.3, -.32, .5, 15.5], celular: [13.6, 1.6, .2, -.22, .14, 12.5] },
    arma: function (E, C) {
      var l = C.lector([-7.3, 0, 0]); l.r = [0, .45, 0]; l.luz.op = .9; C.leche([-5.75, .0, 1.2]).r = [0, .25, 0]; C.galletas([-4.75, 0, .2]).r = [0, -.1, 0];
      var b = C.balanza([-1.6, 0, 0]); b.marca("1.350"); [[-2.15, .15, 1], [-1.2, .4, .94], [-1.6, -.45, 1.04], [-1.05, -.35, .9]].forEach(function (q, i) { C.tomate([q[0], .82, q[1]], 0, q[2]).r = [0, i * 1.3, 0]; });
      var i = C.impresora([3.0, 0, 0]); i.papel(2.7, ticket(C));
      var c = C.cajon([8.6, 0, -.4]); c.abre(.95);
      var f = C.celular([13.4, 1.72, .1], [-.2, .12, 0]); C.N(0, C.caja(1.1, .2, 1.3, .08), "#D2D9E3", [13.4, .1, -.05], { ru: .5 }); f.pantalla.t = E.tex(); C.aceite([15.0, 0, .2]).r = [0, -.2, 0]; C.leche([14.75, 0, 1.15]).r = [0, -.15, 0]; C.palta([12.05, 0, .9]); C.palta([12.5, 0, 1.5], 0, .92).r = [0, 2, 0];
      return { celular: f.pantalla };
    }
  };
  ES.pon = function (E, v) { E.cam.f = v.f || E.cam.f; E.orbita(v.t, v.y, v.p, v.d); };
  window.Escenas3D = ES; if (window.SOLO_FOTO) return;

  /* ---------- lo que hace que se muevan ---------- */
  function vive(caja, D, op) {
    var cv = document.createElement("canvas"), E; cv.setAttribute("aria-hidden", "true"); try { E = T3.crea(cv, { sombra: 1024, luzR: D.luz }); } catch (e) { return null; } if (!E) return null;
    var C = C3(E), P = D.arma(E, C), ap = P.pantalla && op.video ? P.pantalla : null, v = { t: D.vista.t.slice(), y: D.vista.y, p: D.vista.p, d: D.vista.d * (innerWidth <= 480 && D.cel || 1), f: D.vista.f }, base = D.vista.y, NF = 24, nm = 3, esc = Math.min(2, window.devicePixelRatio || 1), raf = 0, ve = false, listo = false, mueve = 0, fin = false, sucio = false, S = { E: E, P: P, v: v };
    var mide = function () { var r = caja.getBoundingClientRect(), k = r.width < 700 ? 1 : Math.min(1, 1500 / (r.width * esc)); return r.width > 20 && E.mide(r.width * esc * k, r.height * esc * k); };
    if (ap) ap.tipo = 3; // deja el hueco: la pantalla se pone al final, para no repetir las sombras en cada cuadro del video
    var saca = function () { E.sale(ap); };
    // ¿puede este equipo? una muestra de prueba decide cuántas usar al moverse; si es muy lento, se queda la foto
    mide(); ES.pon(E, v); var px = new Uint8Array(4), gl = E.gl, prueba = function () { var t = performance.now(); E.suma(0, 1, 1); gl.bindFramebuffer(gl.FRAMEBUFFER, null); E.sale(); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); return performance.now() - t; };
    prueba(); var ms = Math.min(prueba(), prueba()); if (ms > 45 && esc > 1) { esc = 1; mide(); ms = Math.min(prueba(), prueba()); } if (ms > 90 && !window.FUERZA_3D) return null; nm = Math.max(1, Math.min(6, Math.floor(15 / ms)));
    cv.addEventListener("webglcontextlost", function (e) { e.preventDefault(); caja.classList.remove("viva"); ve = false; });
    S.pide = function (seMovio) { if (seMovio) { fin = false; mueve = 3; } if (!raf && ve) raf = requestAnimationFrame(cuadro); };
    function cuadro(t) {
      raf = 0; if (!ve) return; var sigue = S.paso ? S.paso(t) : false; if (mide()) { fin = false; mueve = 2; }
      if (sigue || mueve > 0) { ES.pon(E, v); E.suma(0, nm, nm); saca(); mueve--; fin = false; E.n = 1e9; S.pide(); }
      else if (!fin) { var a = E.n > NF ? 0 : E.n; E.suma(a, Math.min(NF, a + Math.max(1, nm)), NF); if (E.n >= NF) { fin = true; saca(); if (!listo) { listo = true; caja.classList.add("viva"); S.empieza && S.empieza(); } } S.pide(); }
      else if (sucio) saca(); sucio = false;
    }
    S.pantalla = function () { sucio = true; S.pide(); }; S.muestra = function () { S.pide(); };
    caja.appendChild(cv); new IntersectionObserver(function (es) { ve = es[es.length - 1].isIntersecting; op.alVer && op.alVer(ve); if (ve) S.pide(); }, { rootMargin: "80px" }).observe(caja);
    addEventListener("resize", function () { S.pide(true); });
    // girar con el dedo o el mouse, con un poquito de impulso al soltar
    if (D.gira) {
      var ag = null, vel = 0, ini = 0, ult = 0; caja.addEventListener("pointerdown", function (e) { if (e.button) return; ag = { x: e.clientX, y: v.y }; vel = 0; ini = 0; caja.classList.add("agarra"); caja.setPointerCapture(e.pointerId); });
      caja.addEventListener("pointermove", function (e) { if (!ag) return; var y = ag.y - (e.clientX - ag.x) / caja.clientWidth * 4.2; vel = y - v.y; v.y = y; caja.classList.add("girada"); S.pide(true); });
      ["pointerup", "pointercancel", "lostpointercapture"].forEach(function (n) { caja.addEventListener(n, function () { ag = null; caja.classList.remove("agarra"); S.pide(true); }); });
      S.gira = function (k) { base = v.y; ini = 0; S.va = { de: v.y, a: v.y + k, t: 0 }; caja.classList.add("girada"); S.pide(true); };
      S.empieza = function () { if (!calm) { ini = performance.now(); S.pide(true); } };
      S.paso = function (t) { var dt = Math.min(50, t - (ult || t)); ult = t; if (ag) return false;
        if (S.va) { S.va.t += dt / (calm ? 1 : 700); v.y = S.va.de + (S.va.a - S.va.de) * io(Math.min(1, S.va.t)); if (S.va.t >= 1) S.va = null; return true; }
        if (ini) { var u = (t - ini) / 2600; if (u >= 1) { ini = 0; v.y = base; return true; } v.y = base - Math.sin(io(Math.max(0, u)) * PI) * .42; return true; } // se mece una vez, para que se note que es 3D
        if (!calm && Math.abs(vel) > .0006) { v.y += vel; vel *= Math.pow(.94, dt / 16.7); return true; } vel = 0; return false; };
    }
    return S;
  }

  /* ---------- portada ---------- */
  ES.vivePortada = function (caja) {
    var vd = document.getElementById("demo"), tx = null, S = vive(caja, ES.portada, { video: !!vd, alVer: function (ve) { if (!vd) return; if (ve && !calm) { var p = vd.play(); if (p && p.catch) p.catch(function () {}); } else vd.pause(); } }); if (!S) return false;
    if (vd) { tx = S.E.tex(); S.P.pantalla.t = tx; var im = new Image(); im.onload = function () { if (!tx.ok || vd.currentTime === 0) { tx.pon(im); S.pantalla(); } }; im.src = vd.poster; var pinta = function () { if (vd.readyState > 1 && !vd.paused) { tx.pon(vd); S.pantalla(); } if (vd.requestVideoFrameCallback) vd.requestVideoFrameCallback(pinta); }; if (vd.requestVideoFrameCallback) vd.requestVideoFrameCallback(pinta); else setInterval(pinta, 160); }
    document.querySelectorAll("[data-gira]").forEach(function (b) { b.addEventListener("click", function () { S.gira(+b.dataset.gira); }); }); return true;
  };

  /* ---------- equipos: cada botón lleva la cámara a su equipo ---------- */
  ES.viveEquipos = function (caja, aviso) {
    var D = ES.equipos, S = vive(caja, D, {}); if (!S) return null; var v = S.v, va = null, im = new Image(); im.onload = function () { var c = document.createElement("canvas"); c.width = 600; c.height = 1298; c.getContext("2d").drawImage(im, 0, 0, 600, 1298); S.P.celular.t.pon(c); S.pide(true); }; im.src = caja.dataset.celular;
    S.paso = function (t) { if (!va) return false; if (!va.t0) va.t0 = t; var u = calm ? 1 : Math.min(1, (t - va.t0) / va.ms), e = io(u), lejos = Math.sin(e * PI) * va.sube; ["0", "1", "2"].forEach(function (i) { v.t[i] = va.de.t[i] + (va.a[i] - va.de.t[i]) * e; }); v.y = va.de.y + (va.a[3] - va.de.y) * e; v.p = va.de.p + (va.a[4] - va.de.p) * e; v.d = va.de.d + (va.a[5] - va.de.d) * e + lejos; S.E.luzC = [v.t[0], 1.2, v.t[2]]; if (u >= 1) va = null; return true; };
    S.a = function (k) { var a = D.vistas[k]; if (!a) return; var L = Math.abs(a[0] - v.t[0]); va = { de: { t: v.t.slice(), y: v.y, p: v.p, d: v.d }, a: a, t0: 0, ms: 620 + Math.min(500, L * 40), sube: Math.min(5, L * .35) }; S.pide(true); };
    return S;
  };
})();
