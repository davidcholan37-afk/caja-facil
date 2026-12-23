/* Caja Fácil · página de ventas: el video de la portada, la venta de prueba y el ticket del precio. Sin librerías. */
(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var calm = matchMedia("(prefers-reduced-motion: reduce)").matches, IO = "IntersectionObserver" in window;
  var net = navigator.connection || {};

  /* Video: corre solo mientras se ve. Con «reducir movimiento» o ahorro de datos queda la foto y botones para verlo. */
  (function () {
    var v = $("#demo"); if (!v) return;
    if (calm || net.saveData || !IO) { v.controls = true; return; }
    new IntersectionObserver(function (es) {
      if (!es[0].isIntersecting) return v.pause();
      var p = v.play(); if (p && p.catch) p.catch(function (e) { if (e.name === "NotAllowedError") v.controls = true; });
    }, { threshold: .25 }).observe(v);
  })();

  /* El ticket del precio se imprime una vez, al llegar. */
  (function () {
    var p = $(".printer"); if (!p || !IO || calm) return;
    document.documentElement.classList.add("js");
    var io = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { p.classList.add("in"); io.disconnect(); } }, { threshold: .25 });
    io.observe(p);
  })();

  /* Haz una venta aquí mismo: suma, cobra y da el vuelto como la caja. Nada sale de esta página. */
  (function () {
    var sec = $("#prueba"), tk = $("#tk"), voz = $("#tk-voz"); if (!sec || !tk) return; sec.hidden = false;
    var P = { leche: ["Leche", 450, 1], arroz: ["Arroz", 480, 1], pan: ["Pan francés", 30, 5], aceite: ["Aceite", 1090, 1], tomate: ["Tomate", 420, .5, 1], palta: ["Palta", 1000, .5, 1] }; // precio en céntimos, cuánto suma cada toque, 1 = por kilo
    var T = [{ k: "leche", q: 1 }], ult = "leche", t0 = 0; // empieza con una leche ya pasada, para que se entienda de un vistazo
    var S = function (c) { return "S/ " + (c / 100).toFixed(2); };
    var imp = function (l) { return Math.round(P[l.k][1] * l.q); }, total = function () { return T.reduce(function (a, l) { return a + imp(l); }, 0); };
    var cant = function (n) { return n === 1 ? "1 producto" : n + " productos"; };
    function poner(h, dice, foco) { tk.innerHTML = h; if (dice) voz.textContent = dice; if (foco) { var b = $("[data-f]", tk); if (b) b.focus({ preventScroll: true }); } }
    function cab(t) { return '<div class="tk-h"><span>' + t + "</span><span>" + (T.length ? cant(T.length) : "") + "</span></div>"; }
    function ticket() {
      var n = total();
      poner(cab("Ticket 1") + (T.length ? '<ul class="tk-l">' + T.map(function (l) {
        var p = P[l.k], uno = !p[3] && l.q === 1;
        return '<li class="' + (l.k === ult ? "on" : "") + '"><i>' + l.q + (p[3] ? "<u>kg</u>" : "") + "</i><span>" + p[0].toUpperCase() + "</span><span>" + (imp(l) / 100).toFixed(2) + "</span>" + (uno ? "" : "<small>" + S(p[1]) + (p[3] ? " el kg" : " c/u") + "</small>") + "</li>";
      }).join("") + "</ul>" : '<div class="tk-v"><b>Caja lista</b>Toca un producto para empezar.</div>') +
        '<div class="tk-t"><span>TOTAL A PAGAR</span><b>' + S(n) + '</b></div><div class="tk-k"><button type="button" class="tecla" data-c="efectivo"' + (n ? "" : " disabled") + '>EFECTIVO</button><button type="button" class="tecla y" data-c="yape"' + (n ? "" : " disabled") + ">YAPE</button></div>",
        n ? P[ult][0] + ". Total " + S(n) : "");
      var li = $(".on", tk), ul = $(".tk-l", tk); if (li) ul.scrollTop = li.offsetTop - ul.offsetTop - ul.clientHeight + li.offsetHeight + 40;
    }
    function efectivo() {
      var n = total(), B = [1000, 2000, 5000, 10000, 20000].filter(function (b) { return b > n; }).slice(0, 3); // sin billetes que alcancen: solo exacto
      poner(cab("Cobro en efectivo") + '<div class="tk-c"><div class="tk-m">A cobrar<b>' + S(n) + '</b></div><p>¿Con cuánto te paga?</p><div class="tk-b"><button type="button" class="tecla g" data-f data-pg="' + n + '">Exacto<small>Sin vuelto</small></button>' +
        B.map(function (b) { return '<button type="button" class="tecla g" data-pg="' + b + '">S/ ' + b / 100 + "<small>Billete</small></button>"; }).join("") + '</div><button type="button" class="tecla g" data-c="volver">Volver</button></div>', "A cobrar " + S(n) + ". ¿Con cuánto te paga?", 1);
    }
    function yape() {
      var n = total();
      poner(cab("Cobro con Yape") + '<div class="tk-c"><div class="tk-m y">A cobrar con Yape<b>' + S(n) + '</b><span>Tu cliente ve el monto y tu número.</span></div><button type="button" class="tecla" data-f data-pg="y">Ya llegó, cobrar</button><button type="button" class="tecla g" data-c="volver">Volver</button></div>', "A cobrar con Yape " + S(n), 1);
    }
    function listo(pago) {
      var n = total(), y = pago === "y", v = y ? 0 : pago - n, s = Math.max(1, Math.round((Date.now() - t0) / 1000));
      var tit = y ? "Venta pagada con Yape" : v ? "Entrega el vuelto" : "Pago exacto, sin vuelto";
      poner(cab(tit) + '<div class="tk-c"><div class="tk-m' + (y ? " y" : "") + '">' + (v ? "Vuelto" : "Pagado") + "<b>" + S(v || n) + "</b>" + (v ? "<span>Te pagó con " + S(+pago) + " y la venta fue de " + S(n) + ".</span>" : "") + "</div><p><strong>Listo, vendiste " + cant(T.length) + (t0 && s <= 90 ? " en " + s + (s === 1 ? " segundo" : " segundos") : "") + '.</strong> En la caja de verdad esta venta ya estaría en tu cierre.</p><button type="button" class="tecla" data-f data-c="nueva">Nueva venta</button></div>', tit + ". " + (v ? "Vuelto " + S(v) : S(n)), 1);
      T = []; t0 = 0;
    }
    sec.addEventListener("click", function (e) {
      var b = e.target.closest("[data-p]");
      if (b) {
        var k = b.dataset.p, l = T.filter(function (x) { return x.k === k; })[0]; if (!t0) t0 = Date.now();
        if (l) l.q = Math.round((l.q + P[k][2]) * 10) / 10; else T.push({ k: k, q: P[k][2] }); ult = k; return ticket();
      }
      b = e.target.closest("[data-pg]"); if (b) return listo(b.dataset.pg);
      b = e.target.closest("[data-c]"); if (!b) return;
      if (b.dataset.c === "efectivo") efectivo(); else if (b.dataset.c === "yape") yape(); else ticket();
    });
    ticket();
  })();
})();
