# arma web/index.html v4 (después se edita a mano)
import re
R='/home/claude/caja-facil/web/'
old=open('/tmp/i3.html').read()
WA='https://wa.me/51904623137?text=Hola%2C%20quiero%20saber%20m%C3%A1s%20de%20Caja%20F%C3%A1cil'
spr=open('/home/claude/work/web/iconos.svg').read()
ic=lambda k,c='':f'<svg class="ic{(" "+c) if c else ""}" aria-hidden="true"><use href="#i-{k}"/></svg>'
head=old[:old.index('<body>')]
head=head.replace('content="#0B2F5E"','content="#FFFFFF"').replace('<link rel="preload" href="fonts/letrero.woff2" as="font" type="font/woff2" crossorigin>\n','').replace('og:title" content="Caja Fácil: tu bodega, al céntimo"','og:title" content="Caja Fácil: la caja para bodegas y minimarkets"').replace('?v=20261223','?v=20261224')
P=[ # clave, menú, qué hace (menú), título, texto, tres puntos, alt
('vender','Vender','Lector, código o nombre','Vende con lector, con código o escribiendo el nombre','Cada producto que pasas aparece en letra grande, con su precio. Tu cliente ve el total igual que tú.',['Por unidad, por kilo o por monto','Varios tickets en espera a la vez','Tu oferta de la semana al costado'],'Pantalla de venta: leche, arroz, dos Inca Kola, tomate por kilo y aceite; total a pagar S/ 31.90'),
('cobro','Cobrar','Efectivo, Yape, tarjeta y fiado','Cobra y da el vuelto exacto','Tocas el billete que te dieron y la caja dice cuánto devolver.',['Efectivo, Yape, tarjeta y fiado','Un pago dividido entre dos medios','Ticket impreso o por WhatsApp'],'Cobro en efectivo de S/ 31.90 con los billetes y el vuelto de cada uno'),
('caja','Caja y cierre','Turnos, gastos, retiros y cuadre','El día se cierra paso a paso','La caja lleva la cuenta del cajón: lo que vendiste en efectivo, los gastos y los retiros.',['Cambio de turno entre cajeros','Hoja del día para quien todavía apunta en papel','Cómo cuadró cada día de la semana'],'Pantalla Caja: debe haber S/ 463.30 en el cajón, los pasos del cierre y las cajas del día'),
('productos','Productos','Precios, ofertas y stock','Precios, ofertas y stock en un solo lugar','Cambias un precio y vale desde la siguiente venta.',['Precio de oferta y por mayor','Aviso de lo que falta y de lo que está por vencer','Subes tu lista desde Excel'],'Lista de productos con código, categoría, stock y precio'),
('fiado','Fiado','Clientes, deudas y abonos','Cada fiado en la cuenta de su cliente','Escribes «*Carmen», cobras y queda anotado con fecha y productos.',['Abonos y saldo al día','Límite de fiado por cliente','Recordatorio de la deuda por WhatsApp'],'Lista de clientes con lo que debe cada uno'),
('prov','Proveedores','Boletas, deudas y pagos','Cuánto debes y qué ya pagaste','Anotas la boleta y lo que pagas. La caja resta lo que salió del cajón.',['Pago completo o a cuenta','Boleta fiada o pagada en el momento','Reporte de pagos por día'],'Lista de proveedores con lo que se le debe a cada uno y los botones Abonar y Pagar'),
('personal','Personal','Sueldos y adelantos','Sueldos y adelantos sin enredos','Cuando pagas el sueldo, el adelanto se descuenta solo.',['Pago por día, semana, quincena o mes','Cada cajero entra con su clave','Tú decides qué puede ver y hacer cada uno'],'Lista de trabajadores con su sueldo, sus adelantos y los botones Adelanto y Pagar'),
('numeros','Mis números','Si tu tienda gana o pierde','Si tu tienda gana o pierde, en una pantalla','Junta lo que vendiste, lo que te costó, los sueldos, el alquiler y la luz. El mes sale en azul o en rojo.',['Con cuánto vas a cerrar el mes','Cuánto entró por Yape y cuánto en efectivo','Comparación con los meses anteriores'],'Mis números de diciembre: en azul, S/ 4,853.65 de ganancia después de todos los gastos'),
]
IC={'cobro':'cobrar'}
i_=lambda k:IC.get(k,k)
menuP=''.join(f'<li><a href="#ver-{k}">{ic(i_(k))}<span><b>{m}</b><small>{d}</small></span></a></li>' for k,m,d,*_ in P)
N=[('bodega','Bodegas','Vendes de todo un poco y fías a tus vecinos.','Fiado por cliente, venta por monto y 135 productos típicos ya cargados.','Huevos, pan, lentejas, arroz, azúcar y maíz'),
('minimarket','Minimarkets','Tienes varios cajeros y miles de códigos.','Lector de barras, clave por cajero, cambio de turno y cierre con diferencias.','Café, galletas, gaseosa, conserva, agua y fideos'),
('fruteria','Fruterías y verdulerías','Casi todo se vende por peso.','Precio por kilo, balanza y códigos cortos: 0.5*12 es medio kilo del producto 12.','Tomates, limones, plátanos, mangos, zanahorias y manzanas')]
menuN=''.join(f'<li><a href="#n-{k}">{ic({"bodega":"tienda","minimarket":"carrito","fruteria":"fruta"}[k])}<span><b>{t}</b><small>{d}</small></span></a></li>' for k,t,d,_,_ in N)
tabs=''.join(f'<a class="tab" id="tab-{k}" href="#ver-{k}">{ic(i_(k))}<span>{m}</span></a>' for k,m,*_ in P)
pan=''
for n,(k,m,d,t,x,b,alt) in enumerate(P):
    pan+=f'''
        <article class="panel" id="ver-{k}">
          <div class="panel-t">
            <h3>{t}</h3>
            <p>{x}</p>
            <ul class="checks">{''.join(f'<li>{ic("check")}{y}</li>' for y in b)}</ul>
          </div>
          <picture class="marco">
            <source media="(max-width:760px)" srcset="img/t-{k}-780.webp" width="780" height="975">
            <img src="img/t-{k}-1440.webp" width="1440" height="1080" loading="lazy" alt="{alt}">
          </picture>
        </article>'''
neg=''.join(f'''
        <article class="neg" id="n-{k}">
          <img src="img/n-{k}-732.webp" width="732" height="486" loading="lazy" alt="{alt}">
          <div><h3>{t}</h3><p>{x}</p></div>
        </article>''' for k,t,d,x,alt in N)
prod=re.search(r'<div class="prods".*?</div>',old,re.S).group(0).replace(' el kg<','/kg<')
qa=re.findall(r'<dt>(.*?)</dt><dd>(.*?)</dd>',old,re.S)
qa.insert(2,('¿Qué necesito para empezar?','Una computadora con Windows o un celular Android o iPhone. Si ya tienes lector de códigos, balanza o impresora de tickets, los conectas.'))
faq=''.join(f'<details><summary>{a}{ic("abajo")}</summary><p>{b}</p></details>\n        ' for a,b in qa)
body=f'''<body>
<a class="skip" href="#contenido">Saltar al contenido</a>
{spr}

<header class="nav">
  <div class="navin">
    <a class="brand" href="./" aria-label="Caja Fácil, inicio"><span class="mark" aria-hidden="true">S/</span><span>Caja Fácil</span></a>
    <div class="menu" id="menu">
      <nav class="links" aria-label="Principal">
        <details class="dd"><summary>Funciones{ic("abajo")}</summary><ul class="dd-p dd-2">{menuP}</ul></details>
        <details class="dd"><summary>Tu negocio{ic("abajo")}</summary><ul class="dd-p">{menuN}</ul></details>
        <a href="#precio">Precio</a>
        <a href="#preguntas">Preguntas</a>
      </nav>
      <a class="entrar" href="../">Ingresar a mi caja</a>
    </div>
    <a class="pill sm" href="comprar/">Comprar</a>
    <button type="button" class="burger" aria-expanded="false" aria-controls="menu" aria-label="Menú">{ic("menu","a")}{ic("cerrar","b")}</button>
  </div>
</header>

<main id="contenido">

  <!-- Portada: la caja de verdad, vendiendo -->
  <section class="hero" aria-labelledby="h-hero">
    <div class="wrap hero-g">
      <div class="hero-t">
        <h1 id="h-hero">La caja para bodegas y minimarkets</h1>
        <p class="lead">Cobras rápido, das el vuelto exacto y en la noche sabes si tu caja cuadra.</p>
        <div class="ctas">
          <a class="pill" href="comprar/">Comprar</a>
          <a class="pill sec" href="#prueba">Hacer una venta de prueba</a>
        </div>
      </div>
      <div class="escena">
        <video id="demo" muted loop playsinline preload="none" poster="video/venta-poster.webp" width="1152" height="864" aria-label="Video de la caja: se pasan cinco productos, se cobra en efectivo y sale el vuelto; después una venta con Yape">
          <source src="video/venta.webm" type="video/webm">
          <source src="video/venta.mp4" type="video/mp4">
        </video>
      </div>
    </div>
  </section>

  <!-- Lo que preguntan primero -->
  <section class="datos" aria-label="Lo principal">
    <ul class="wrap">
      <li>{ic("plan")}<b>S/ 150 al mes</b><span>Sin contrato y sin tarjeta</span></li>
      <li>{ic("off")}<b>Vende sin internet</b><span>Y se copia a la nube cuando vuelve la señal</span></li>
      <li>{ic("equipos")}<b>Windows o celular</b><span>Con el equipo que ya tienes</span></li>
      <li>{ic("wa")}<b>Ayuda por WhatsApp</b><span>Al 904 623 137</span></li>
    </ul>
  </section>

  <!-- Por tipo de negocio -->
  <section class="band" id="negocios" aria-labelledby="h-neg">
    <div class="wrap">
      <h2 id="h-neg">Hecha para la forma en que vendes</h2>
      <div class="negs">{neg}
      </div>
    </div>
  </section>

  <!-- Productos: ocho partes, una pantalla cada una (web.js las vuelve pestañas) -->
  <section class="band gris" id="funciones" aria-labelledby="h-fun">
    <div class="wrap">
      <h2 id="h-fun">Todo tu negocio en un solo sistema</h2>
      <p class="txt">Lo que hoy está repartido entre el cuaderno, la calculadora y tu memoria.</p>
      <div class="tabs">{tabs}</div>
      <div class="paneles">{pan}
      </div>
    </div>
  </section>

  <!-- El cierre -->
  <section class="band" aria-labelledby="h-cierre">
    <div class="wrap dos">
      <div>
        <h2 id="h-cierre">Si falta plata, te dice dónde buscar</h2>
        <p class="txt">Cuentas los billetes y sale al toque si cuadra, falta o sobra. Si falta, la caja revisa el día y te da la pista: una venta que pudo ser con Yape o un pago que se repitió.</p>
      </div>
      <picture class="marco">
        <source media="(max-width:760px)" srcset="img/arqueo-cel-930.webp" width="930" height="1245">
        <img src="img/arqueo-1560.webp" width="1560" height="1164" loading="lazy" alt="Cierre de caja: debe haber S/ 716.90, se contaron S/ 696.40, faltan S/ 20.50 y la pista dice que la venta de S/ 20.50 de las 7:32 p. m. está en efectivo y pudo ser con Yape">
      </picture>
    </div>
  </section>

  <!-- Venta de prueba: una cajita que funciona (web.js) -->
  <section class="band gris prueba" id="prueba" aria-labelledby="h-prueba" hidden>
    <div class="wrap prueba-g">
      <div class="prueba-t">
        <h2 id="h-prueba">Haz una venta de prueba</h2>
        <p class="txt">Toca lo que lleva tu cliente y cóbrale.</p>
        {prod}
      </div>
      <div class="tk" id="tk" role="group" aria-label="Ticket de prueba"></div>
      <p class="sr" id="tk-voz" aria-live="polite"></p>
    </div>
  </section>

  <!-- Celular y sin internet -->
  <section class="band" aria-labelledby="h-cel">
    <div class="wrap duo">
      <article class="duo-cel">
        <div>
          <h2 id="h-cel">Tu tienda en el celular</h2>
          <p>Cambias un precio, miras las ventas o cierras la caja desde donde estés. La caja de la tienda lo recibe sola.</p>
        </div>
        <div class="fonos">
          <img src="img/cel-ventas-780.webp" width="780" height="1688" loading="lazy" alt="En el celular: ventas de hoy S/ 2445.20, 149 tickets, ganancia S/ 573.86">
          <img src="img/cel-precio-780.webp" width="780" height="1688" loading="lazy" alt="En el celular: cambiar el precio de la palta, S/ 10.00 el kilo, con su costo">
        </div>
      </article>
      <article class="duo-off">
        <div>
          <h2>Se va el internet y sigues vendiendo</h2>
          <p>Cada venta se guarda en tu equipo. Cuando vuelve la señal, se copia sola a la nube. Si tu computadora se malogra, recuperas todo en otra.</p>
        </div>
        <picture>
          <source media="(max-width:760px)" srcset="img/bodega-cel-800.webp">
          <img src="img/bodega-1280.webp" width="1280" height="960" loading="lazy" alt="">
        </picture>
      </article>
    </div>
  </section>

  <!-- Cómo empiezas -->
  <section class="band gris" aria-labelledby="h-pasos">
    <div class="wrap">
      <h2 id="h-pasos">Empiezas hoy</h2>
      <ol class="pasos">
        <li><h3>Pagas y recibes tu código</h3><p>Yapeas, mandas tu captura por WhatsApp y te llega el código para activar el programa.</p></li>
        <li><h3>Armas tu tienda con la guía</h3><p>Ya trae 135 productos típicos: quitas lo que no vendes y corriges los precios. También puedes pegar tu lista de Excel.</p></li>
        <li><h3>Practicas y estrenas</h3><p>Haces ventas y un cierre de práctica. Al estrenar se borran y tu caja empieza en cero.</p></li>
      </ol>
    </div>
  </section>

  <!-- Precio -->
  <section class="band" id="precio" aria-labelledby="h-precio">
    <div class="wrap precio-g">
      <div>
        <h2 id="h-precio">Un solo plan, un solo precio</h2>
        <p class="txt">Pagas mes a mes con Yape. La dejas cuando quieras y te llevas tus datos.</p>
        <p class="txt nota">Caja Fácil emite notas de venta internas. Las boletas y facturas electrónicas de SUNAT las sigues emitiendo con tu sistema de siempre.</p>
      </div>
      <div class="plan">
        <h3>Plan mensual</h3>
        <p class="monto"><b>S/ 150</b> al mes</p>
        <a class="pill" href="comprar/">Comprar</a>
        <ul class="checks">
          <li>{ic("check")}Ventas, cobro y tickets</li>
          <li>{ic("check")}Caja, turnos y cierre del día</li>
          <li>{ic("check")}Productos, stock y ofertas</li>
          <li>{ic("check")}Fiado, proveedores y personal</li>
          <li>{ic("check")}Reportes y Mis números</li>
          <li>{ic("check")}Cajeros sin límite, cada uno con su clave</li>
          <li>{ic("check")}Copia en la nube y manejo desde el celular</li>
          <li>{ic("check")}Ayuda por WhatsApp</li>
        </ul>
        <p class="extra">Anotar ventas hablando es un extra que se activa a pedido.</p>
      </div>
    </div>
  </section>

  <section class="band gris" id="preguntas" aria-labelledby="h-faq">
    <div class="wrap faq">
      <div>
        <h2 id="h-faq">Preguntas frecuentes</h2>
        <p class="txt">¿Tienes otra? <a href="{WA}" target="_blank" rel="noopener">Escríbeme por WhatsApp</a>.</p>
      </div>
      <div class="qa">
        {faq.strip()}
      </div>
    </div>
  </section>

  <section class="fin" aria-labelledby="h-fin">
    <div class="wrap">
      <h2 id="h-fin">Pon orden en tu caja desde hoy</h2>
      <div class="ctas">
        <a class="pill inv" href="comprar/">Comprar</a>
        <a class="pill sec inv2" href="{WA}" target="_blank" rel="noopener">Escríbeme por WhatsApp</a>
      </div>
    </div>
  </section>
</main>

<footer class="foot">
  <div class="footin">
    <div class="footg">
      <div class="footb">
        <a class="brand" href="./"><span class="mark" aria-hidden="true">S/</span><span>Caja Fácil</span></a>
        <p>Punto de venta para bodegas, minimarkets y fruterías del Perú.</p>
      </div>
      <nav aria-label="Funciones"><h2>Funciones</h2><ul>{''.join(f'<li><a href="#ver-{k}">{m}</a></li>' for k,m,*_ in P)}</ul></nav>
      <nav aria-label="Tu negocio"><h2>Tu negocio</h2><ul>{''.join(f'<li><a href="#n-{k}">{t}</a></li>' for k,t,*_ in N)}</ul></nav>
      <nav aria-label="Ayuda"><h2>Ayuda</h2><ul><li><a href="#preguntas">Preguntas frecuentes</a></li><li><a href="https://wa.me/51904623137" target="_blank" rel="noopener">WhatsApp 904 623 137</a></li><li><a href="mailto:davidcholan37@gmail.com">davidcholan37@gmail.com</a></li><li><a href="../">Ingresar a mi caja</a></li></ul></nav>
    </div>
    <div class="footl">
      <p class="copy">© 2026 Caja Fácil. Lima, Perú.</p>
      <nav aria-label="Legal"><a href="../privacidad.html">Privacidad</a><a href="../terminos.html">Términos</a></nav>
    </div>
    <p class="fine">Las pantallas son de Caja Fácil con una bodega de ejemplo. Precios en soles.</p>
  </div>
</footer>

<script src="web.js?v=20261224" defer></script>
</body>
</html>
'''
open(R+'index.html','w').write(head+body)
