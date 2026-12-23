/* ===================== 12 · MARCO: lo mismo en el mismo lugar en todas las pantallas ===================== */
// David, 23 dic 2026: «una actualización grande… investiga las cajas de súper de EE. UU. y cópiate lo sistemático, que no parezca
// hecho por IA». Regla copiada de Oracle Xstore: los botones de cada pantalla van SIEMPRE abajo, cada uno con su tecla F, y la barra
// de estado se ve en todas. Aquí cada pantalla dice qué teclas tiene; la tecla aprieta el mismo botón que ya existía en la pantalla
// (en celular y tema oscuro esos botones siguen arriba y esta barra no sale), así las funciones y los permisos no cambian.
// Las casillas son fijas: F2 Vender · F3 Buscar (o Esc Volver) · F5 lo principal · F6 · F7 · F8 imprimir, exportar o más · F12 Menú.
const FKS = {
  ventas: [["F8", "Exportar", "[data-a=vcsv]"]],
  prod: [["F5", "Nuevo producto", ".ph [data-a=pnew]"], ["F8", "Más opciones", ".ph [data-a=prodmas]"]],
  cli: [["F5", "Nuevo cliente", ".ph [data-a=clinewv]"], ["F6", "Recordar deudas", ".ph [data-a=clirem]"]],
  prov: [["F5", "Llegó proveedor", ".pvllego"], ["F6", "Nuevo proveedor", ".ph [data-a=psnew]"], ["F8", "Imprimir", ".ph [data-a=pvpprint]"]],
  pers: [["F5", "Nuevo trabajador", ".ph [data-a=stnew]"]],
  caja: [["F5", "Gasto", ".cjac [data-t=gasto]"], ["F6", "Retiro", ".cjac [data-t=retiro]"], ["F7", "Anotar Yapes", ".cjac [data-t=yape]"], ["F8", "Más opciones", ".cjac [data-a=cajamas]"]],
  rep: [["F5", "Mis números", ".ph [data-a=numeros]"], ["F7", "Exportar", ".ph [data-a=vcsv]"], ["F8", "Imprimir", ".ph [data-a=repprint]"]],
  ger: [["F5", "", ".gr-d [data-a=grsi]"], ["F6", "No", ".gr-d [data-a=grno]"], ["F7", "Escuchar", ".ph [data-a=grvoz]"], ["F8", "Imprimir", "[data-a=grprint]"]],
  aj: [],
};
const FK_CASILLAS = ["F2", "F3", "F5", "F6", "F7", "F8", "F12"];
const fkBuscador = () => $$("#view input[type=search]").find((x) => x.getClientRects().length);
const fkVolver = () => $("#view :is([data-a=psback],[data-a=stback],[data-a=hjback])");
function fkPaint() {
  let b = $("#fkbar"); if (!b) { b = document.createElement("nav"); b.id = "fkbar"; b.setAttribute("aria-label", "Teclas de esta pantalla"); document.body.appendChild(b); }
  if (ui.tab === "venta") return; // en Vender no se ve (CSS): borrarla aquí obligaba a calcular la pantalla otra vez
  const K = { F12: ["F12", "Menú"] };
  if (tabOk("venta")) K.F2 = ["F2", "Vender"];
  if (fkVolver()) K.F3 = ["Esc", "Volver"]; else if ($("#view input[type=search]")) K.F3 = ["F3", "Buscar"];
  (FKS[ui.tab] || []).forEach(([k, t, s]) => { const e = $("#view " + s); if (e) K[k] = [k, t || e.textContent.trim()]; }); // sin texto: el del botón
  const h = FK_CASILLAS.map((k) => (K[k] ? `<button class="fkt${k === "F2" ? " ve" : ""}" data-a="fk" data-k="${k}"><kbd>${K[k][0]}</kbd><span>${K[k][1]}</span></button>` : `<i class="fkt no" aria-hidden="true"></i>`)).join("");
  if (b._h !== h) { b._h = h; b.innerHTML = h; }
}
const fkVisible = () => { const b = $("#fkbar"); return !!(b && b.getClientRects().length); };
function fkRun(k) {
  if (k === "F2") { if (!tabOk("venta")) return false; go("venta"); return true; }
  if (k === "F12") { mainMenu(); return true; }
  if (k === "F3") { const v = fkVolver(); if (v) { v.click(); return true; } const q = fkBuscador(); if (!q) return false; q.focus(); q.select(); return true; }
  const f = (FKS[ui.tab] || []).find((x) => x[0] === k), el = f && $("#view " + f[2]); if (!el) return false;
  el.click(); return true;
}
// Lo que dice la barra de estado en cada pantalla: qué hacer aquí, en una línea.
const MK_MSG = {
  ventas: "Toca una venta para verla, imprimirla o anularla", prod: "Escribe el nombre o pasa el código. Enter abre la ficha",
  cli: "Toca un cliente para ver su cuenta o cobrarle", prov: "F5 cuando llega un proveedor. Toca su nombre para ver su cuenta",
  pers: "Anota adelantos y sueldos. Al pagar se descuentan los adelantos", caja: "Al terminar el día, cuenta el cajón y cierra la caja",
  rep: "Elige los días y después el reporte", ger: "Luis propone y tú decides. Nada cambia sin tu permiso", aj: "Los cambios se guardan solos",
};
const mkMsg = () => (!navigator.onLine ? ["warn", "Sin internet. Todo se guarda aquí y se sube cuando vuelva"] : ["ok", ui.tab === "caja" && ui.hj ? "Pasa lo que anotaron en papel. Nada se registra hasta que lo confirmes" : fkVolver() ? "Esc vuelve a la lista" : ui.tab === "prov" && ui.pvTab === "pagos" ? "Elige el día para ver qué se pagó. F8 lo imprime" : MK_MSG[ui.tab] || ""]);
// La hoja blanca de cada pantalla se desliza por dentro (el marco no se mueve): al cambiar de pantalla, vuelve arriba.
const mkTop = () => { window.scrollTo(0, 0); const v = $("#view"); if (v) v.scrollTop = 0; };
const mkHead = (cls, cols) => `<div class="mkh ${cls}" aria-hidden="true">${cols.map((c) => `<span>${c}</span>`).join("")}</div>`;
const mkC = (cls, html) => `<span class="mkc ${cls}">${html}</span>`;
act({ fk: (el) => fkRun(el.dataset.k) });
