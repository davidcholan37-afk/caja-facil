/* Caja Fácil · 3D de la página de ventas (dic 2026). Sin librerías ni modelos descargados: todo se arma aquí con WebGL2.
   Partes: 1) cuentas y figuras, 2) el dibujo (luz de estudio con sombras suaves), 3) la caja y sus equipos.
   Cada cuadro se dibuja varias veces con la luz un poquito movida y se promedia: así salen las sombras suaves. Quieto, no gasta nada.
   Medidas en decímetros: x a la derecha, y hacia arriba, z hacia quien mira. */
(function () {
  "use strict";
  var W = window, PI = Math.PI, sin = Math.sin, cos = Math.cos;

  /* ---------- 1) cuentas y figuras ---------- */
  var mul = function (a, b) { var o = new Float32Array(16), i, j; for (i = 0; i < 4; i++) for (j = 0; j < 4; j++) o[i * 4 + j] = a[j] * b[i * 4] + a[4 + j] * b[i * 4 + 1] + a[8 + j] * b[i * 4 + 2] + a[12 + j] * b[i * 4 + 3]; return o; };
  var nor = function (v) { var l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
  var cru = function (a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; };
  var pun = function (a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; };
  var mira = function (e, t) { var z = nor([e[0] - t[0], e[1] - t[1], e[2] - t[2]]), x = nor(cru(Math.abs(z[1]) > .99 ? [0, 0, 1] : [0, 1, 0], z)), y = cru(z, x); return new Float32Array([x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -pun(x, e), -pun(y, e), -pun(z, e), 1]); };
  var orto = function (r, n, f) { return new Float32Array([1 / r, 0, 0, 0, 0, 1 / r, 0, 0, 0, 0, -2 / (f - n), 0, 0, 0, -(f + n) / (f - n), 1]); };
  // posición, giro (y, x, z en ese orden) y tamaño
  function trs(p, r, s) {
    var a = r[1], b = r[0], c = r[2], ca = cos(a), sa = sin(a), cb = cos(b), sb = sin(b), cc = cos(c), sc = sin(c), x = s[0], y = s[1], z = s[2];
    return new Float32Array([(ca * cc + sa * sb * sc) * x, cb * sc * x, (-sa * cc + ca * sb * sc) * x, 0, (-ca * sc + sa * sb * cc) * y, cb * cc * y, (sa * sc + ca * sb * cc) * y, 0, sa * cb * z, -sb * z, ca * cb * z, 0, p[0], p[1], p[2], 1]);
  }
  var F = {}; // figuras: {p, n, u, i}
  F.malla = function (nu, nv, fn) { // superficie por fórmula: fn(u, v) → [x, y, z]; las normales salen solas
    var p = [], n = [], u = [], ix = [], a, b, e = 1e-3; for (b = 0; b <= nv; b++) for (a = 0; a <= nu; a++) {
      var s = a / nu, t = b / nv, q = fn(s, t), s1 = fn(s + e, t), s0 = fn(s - e, t), t1 = fn(s, t + e), t0 = fn(s, t - e), m = cru([s1[0] - s0[0], s1[1] - s0[1], s1[2] - s0[2]], [t1[0] - t0[0], t1[1] - t0[1], t1[2] - t0[2]]);
      m = Math.hypot(m[0], m[1], m[2]) < 1e-12 ? [0, t < .5 ? -1 : 1, 0] : nor(m); p.push(q[0], q[1], q[2]); n.push(m[0], m[1], m[2]); u.push(s, 1 - t);
    } for (b = 0; b < nv; b++) for (a = 0; a < nu; a++) { var k = b * (nu + 1) + a; ix.push(k, k + 1, k + nu + 2, k, k + nu + 2, k + nu + 1); } return { p: p, n: n, u: u, i: ix };
  };
  // caja con bordes redondeados (r) y s pasos en cada curva
  F.caja = function (w, h, d, r, s) {
    s = s || 4; r = Math.min(r, w / 2, h / 2, d / 2); var p = [], n = [], u = [], ix = [], X = [w / 2 - r, h / 2 - r, d / 2 - r], T = [], i;
    for (i = 0; i <= s; i++) T.push([-1, -Math.tan((1 - i / s) * PI / 4)]); for (i = 0; i <= s; i++) T.push([1, Math.tan(i / s * PI / 4)]);
    [[0, 1, 2, 1], [1, 0, 2, -1], [2, 1, 0, 1], [0, 2, 1, -1], [2, 0, 1, 1], [1, 2, 0, -1]].forEach(function (f) { // eje a, eje b, eje de la cara y su sentido
      var b0 = p.length / 3, N = T.length, a, b; for (b = 0; b < N; b++) for (a = 0; a < N; a++) {
        var c = [0, 0, 0], q = [0, 0, 0]; c[f[0]] = T[a][0] * X[f[0]]; c[f[1]] = T[b][0] * X[f[1]]; c[f[2]] = f[3] * X[f[2]]; q[f[0]] = T[a][1]; q[f[1]] = T[b][1]; q[f[2]] = f[3]; q = nor(q);
        p.push(c[0] + q[0] * r, c[1] + q[1] * r, c[2] + q[2] * r); n.push(q[0], q[1], q[2]); var P = p.slice(-3); u.push(P[f[0]] / [w, h, d][f[0]] + .5, .5 - P[f[1]] / [w, h, d][f[1]]);
      } for (b = 0; b < N - 1; b++) for (a = 0; a < N - 1; a++) { var k = b0 + b * N + a; ix.push(k, k + 1, k + N + 1, k, k + N + 1, k + N); }
    }); return { p: p, n: n, u: u, i: ix };
  };
  // torneado: perfil [[radio, alto], …] que gira alrededor de y; las esquinas del perfil quedan vivas si se repite el punto
  F.torno = function (L, s) {
    s = s || 48; var p = [], n = [], u = [], ix = [], i, a, al = 0, t = 0; for (i = 1; i < L.length; i++) al += Math.hypot(L[i][0] - L[i - 1][0], L[i][1] - L[i - 1][1]);
    for (i = 0; i < L.length; i++) { var A = L[i - 1], B = L[i], C = L[i + 1], q = function (a, b) { return a && b ? [b[1] - a[1], -(b[0] - a[0])] : [0, 0]; }, m1 = q(A, B), m2 = q(B, C), z1 = Math.hypot(m1[0], m1[1]), z2 = Math.hypot(m2[0], m2[1]), m = z1 && z2 ? [m1[0] / z1 + m2[0] / z2, m1[1] / z1 + m2[1] / z2] : z1 ? m1 : m2, l = Math.hypot(m[0], m[1]) || 1; if (A) t += Math.hypot(B[0] - A[0], B[1] - A[1]);
      for (a = 0; a <= s; a++) { var g = a / s * 2 * PI; p.push(B[0] * sin(g), B[1], B[0] * cos(g)); n.push(m[0] / l * sin(g), m[1] / l, m[0] / l * cos(g)); u.push(a / s, 1 - t / al); } }
    for (i = 0; i < L.length - 1; i++) for (a = 0; a < s; a++) { var k = i * (s + 1) + a; ix.push(k, k + 1, k + s + 2, k, k + s + 2, k + s + 1); } return { p: p, n: n, u: u, i: ix };
  };
  F.lata = function (r, h, b, s) { b = b || .02; return F.torno([[0, 0], [r - b, 0], [r - b, 0], [r, b], [r, b], [r, h - b], [r, h - b], [r - b, h], [r - b, h], [0, h]], s); };
  F.plano = function (w, h) { return { p: [-w / 2, -h / 2, 0, w / 2, -h / 2, 0, w / 2, h / 2, 0, -w / 2, h / 2, 0], n: [0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1], u: [0, 1, 1, 1, 1, 0, 0, 0], i: [0, 1, 2, 0, 2, 3] }; };
  F.bola = function (r, ay, fn) { return F.malla(40, 26, function (a, b) { var g = a * 2 * PI, t = (b - .5) * PI, q = [cos(t) * sin(g) * r, sin(t) * r * (ay || 1), cos(t) * cos(g) * r]; return fn ? fn(q, g, t) : q; }); };
  // tubo por una curva (cables, soportes)
  F.tubo = function (fn, r, nu, nv) { return F.malla(nv || 12, nu || 40, function (a, b) { var t = Math.min(1, Math.max(0, b)), c = fn(t), d = nor([fn(t + .01)[0] - fn(t - .01)[0], fn(t + .01)[1] - fn(t - .01)[1], fn(t + .01)[2] - fn(t - .01)[2]]), x = nor(cru(Math.abs(d[0]) > .97 ? [0, 1, 0] : [1, 0, 0], d)), y = cru(d, x), g = a * 2 * PI, R = typeof r === "function" ? r(t) : r; return [c[0] + (x[0] * cos(g) + y[0] * sin(g)) * R, c[1] + (x[1] * cos(g) + y[1] * sin(g)) * R, c[2] + (x[2] * cos(g) + y[2] * sin(g)) * R]; }); };

  /* ---------- 2) el dibujo ---------- */
  var VS = "#version 300 es\nlayout(location=0) in vec3 p;layout(location=1) in vec3 n;layout(location=2) in vec2 u;uniform mat4 M,VP;out vec3 w;out vec3 m;out vec2 q;void main(){vec4 a=M*vec4(p,1.);w=a.xyz;m=mat3(M)*n;q=u;gl_Position=VP*a;}";
  var VZ = "#version 300 es\nlayout(location=0) in vec3 p;uniform mat4 M,VP;void main(){gl_Position=VP*M*vec4(p,1.);}", FZ = "#version 300 es\nprecision mediump float;void main(){}";
  var FS = ["#version 300 es", "precision highp float;precision highp sampler2DShadow;", "in vec3 w;in vec3 m;in vec2 q;out vec4 o;",
    "uniform vec3 col,ojo,K,D,bg;uniform float ru,me,emi,pisoR,op,sp;uniform int tipo,conT;uniform sampler2D T;uniform sampler2DShadow SK,SD;uniform mat4 LK,LD;",
    "float som(sampler2DShadow s,mat4 L,vec3 n,vec3 l,float t){vec3 c=(L*vec4(w+n*(.012+.03*(1.-max(dot(n,l),0.))),1.)).xyz*.5+.5;if(c.x<=0.||c.y<=0.||c.x>=1.||c.y>=1.||c.z>=1.)return 1.;c.z-=.0006;float a=0.;",
    "for(int i=0;i<4;i++){vec2 d=vec2(float(i&1)-.5,float(i>>1)-.5)*t;a+=texture(s,vec3(c.xy+d,c.z));}return a*.25;}",
    // el estudio: techo claro, una caja de luz grande a la izquierda, una tira a la derecha y el piso
    "float caja(vec3 r,vec3 c,vec3 x,float a,float b,float s){float z=dot(r,c);if(z<=0.)return 0.;vec3 y=cross(c,x);vec2 k=vec2(dot(r,x),dot(r,y))/z;vec2 e=smoothstep(vec2(a,b)+s,vec2(a,b)-s,abs(k));return e.x*e.y;}",
    "vec3 est(vec3 r,float ru){float s=.04+ru*.9;vec3 c=mix(vec3(.30,.34,.42),vec3(.80,.86,.95),smoothstep(-.5-ru,.5+ru,r.y));",
    "c+=vec3(2.6,2.55,2.45)*caja(r,normalize(vec3(-.62,.62,.48)),normalize(vec3(.61,0.,.79)),.62,.42,s)/(1.+ru*1.6);",
    "c+=vec3(1.5,1.6,1.8)*caja(r,normalize(vec3(.92,.22,.32)),normalize(vec3(-.33,0.,.94)),.16,.8,s)/(1.+ru*2.);return c;}",
    "vec3 lin(vec3 c){return pow(c,vec3(2.2));}",
    "void main(){vec3 n=normalize(m),v=normalize(ojo-w);if(tipo!=1&&dot(n,v)<0.)n=-n;",
    "if(tipo>1){vec4 t=texture(T,q);float g=pow(1.-max(dot(n,v),0.),4.);vec3 e=est(reflect(-v,n),.02)*(.012+.12*g);o=tipo==3?vec4(e,dot(normalize(m),v)>0.?0.:1.):vec4(lin(t.rgb)*emi+e,1.);return;}", // 3 = hueco: ahí va la pantalla, que se pone al final
    "float a=som(SK,LK,n,K,1.6*sp),b=som(SD,LD,n,D,6.*sp);",
    "if(tipo==1){float d=length(w.xz)/pisoR;float f=1.-smoothstep(.55,1.,d);float s=((1.-a)*.40+(1.-b)*D.y*1.16)*f;o=vec4(lin(bg)*(1.-s*vec3(.93,.90,.85)),1.);return;}",
    "vec3 c=lin(col);float al=op;if(conT==1){vec4 t=texture(T,q);if(emi<0.){al*=t.a;c=lin(t.rgb);}else c=mix(c,lin(t.rgb),t.a);}",
    "float nv=max(dot(n,v),0.);vec3 dif=vec3(1.,.985,.96)*a*max(dot(n,K),0.)*1.3+vec3(.90,.95,1.)*b*max(dot(n,D),0.)*1.3+vec3(.13,.135,.145)*(1.2-.5*n.y);",
    "vec3 f0=mix(vec3(.04),c,me),fr=f0+(max(vec3(1.-ru),f0)-f0)*pow(1.-nv,5.);vec3 r=reflect(-v,n);float oc=mix(1.,.45+.55*b,.7);",
    "vec3 x=c*(1.-me)*dif*(1.-fr)+fr*est(r,ru)*oc*(r.y<0.?.8:1.)+c*max(emi,0.);x=mix(x,.72+(x-.72)/(1.+(x-.72)/.34),step(.72,x));o=vec4(x,al);}"].join("\n");
  var VQ = "#version 300 es\nout vec2 q;void main(){q=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(q*2.-1.,0.,1.);}";
  // pasa la suma; al final pone la pantalla de la caja en su hueco (alfa 0), así cambia sin repetir las sombras y lo que está delante la tapa
  var FQ = "#version 300 es\nprecision highp float;in vec2 q;out vec4 o;uniform sampler2D T,S;uniform float k,fin,conS;uniform vec3 ojo,O,U,V,N,rx,ry,rz;uniform vec2 tam,ab;void main(){vec4 a=texture(T,q)*k;vec3 c=a.rgb;if(fin>.5){if(conS>.5){vec2 d=(q*2.-1.)*ab;vec3 r=rx*d.x+ry*d.y+rz;vec3 p=ojo+r*(dot(O-ojo,N)/dot(r,N))-O;c+=(1.-a.a)*pow(texture(S,vec2(dot(p,U)/tam.x+.5,.5-dot(p,V)/tam.y)).rgb,vec3(2.2));}c=pow(max(c,0.),vec3(1./2.2));c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/255.;}o=vec4(c,fin>.5?1.:a.a);}";
  var hex = function (h) { return [1, 3, 5].map(function (i) { return parseInt(h.substr(i, 2), 16) / 255; }); };

  function crea(cv, op) {
    op = op || {}; var gl = cv.getContext("webgl2", { alpha: false, antialias: false, preserveDrawingBuffer: !!op.guarda, powerPreference: "high-performance" });
    if (!gl || !gl.getExtension("EXT_color_buffer_float") && !gl.getExtension("EXT_color_buffer_half_float")) return null;
    function prog(v, f) { var p = gl.createProgram(), U = {}, i; [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]].forEach(function (x) { var s = gl.createShader(x[0]); gl.shaderSource(s, x[1]); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); gl.attachShader(p, s); }); gl.linkProgram(p); for (i = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i--;) { var n = gl.getActiveUniform(p, i).name; U[n] = gl.getUniformLocation(p, n); } return { p: p, u: U }; }
    var P = prog(VS, FS), Z = prog(VZ, FZ), Q = prog(VQ, FQ), vacio = gl.createVertexArray(), SM = op.sombra || 1024;
    function mapa(SM) { var t = gl.createTexture(), f = gl.createFramebuffer(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, SM, SM); [["MIN_FILTER", gl.LINEAR], ["MAG_FILTER", gl.LINEAR], ["COMPARE_MODE", gl.COMPARE_REF_TO_TEXTURE], ["COMPARE_FUNC", gl.LEQUAL], ["WRAP_S", gl.CLAMP_TO_EDGE], ["WRAP_T", gl.CLAMP_TO_EDGE]].forEach(function (x) { gl.texParameteri(gl.TEXTURE_2D, gl["TEXTURE_" + x[0]], x[1]); }); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, t, 0); gl.drawBuffers([gl.NONE]); return { t: t, f: f, n: SM }; }
    var MK = mapa(SM), MD = mapa(SM / 2), A = null, B = null, w = 0, h = 0;
    function lienzo(prof) { var t = gl.createTexture(), f = gl.createFramebuffer(), d = null; gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA16F, w, h); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); if (prof) { d = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, d); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, w, h); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, d); } return { t: t, f: f, d: d }; }
    function suelta(x) { if (x) { gl.deleteTexture(x.t); gl.deleteFramebuffer(x.f); if (x.d) gl.deleteRenderbuffer(x.d); } }
    var E = { gl: gl, nodos: [], bg: hex(op.bg || "#E8EEF7"), pisoR: 26, luzR: op.luzR || 9, luzC: [0, 1.5, 0], cam: { p: [0, 3, 14], t: [0, 2, 0], f: 28, dx: 0, dy: 0 }, n: 0 };
    E.fig = function (g, din) { var v = gl.createVertexArray(), b = [], c = g.p.length / 3 > 65535 ? Uint32Array : Uint16Array; gl.bindVertexArray(v); [g.p, g.n, g.u].forEach(function (d, i) { b[i] = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b[i]); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(d), din ? gl.DYNAMIC_DRAW : gl.STATIC_DRAW); gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, i < 2 ? 3 : 2, gl.FLOAT, false, 0, 0); }); var ib = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new c(g.i), gl.STATIC_DRAW); gl.bindVertexArray(null); return { v: v, b: b, n: g.i.length, t: c === Uint32Array ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT }; };
    E.mueve = function (f, g) { [g.p, g.n].forEach(function (d, i) { gl.bindBuffer(gl.ARRAY_BUFFER, f.b[i]); gl.bufferSubData(gl.ARRAY_BUFFER, 0, new Float32Array(d)); }); };
    E.tex = function (src) { var t = { t: gl.createTexture(), ok: false }; t.pon = function (s) { gl.bindTexture(gl.TEXTURE_2D, t.t); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, s); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); var an = gl.getExtension("EXT_texture_filter_anisotropic"); if (an) gl.texParameterf(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, 8); t.ok = true; }; if (src) t.pon(src); return t; };
    // nodo: {g figura, c color, ru aspereza, me metal, t dibujo, tipo, emi, p, r, s, pa padre, ver, sin (no hace sombra)}
    E.nodo = function (o) { o.p = o.p || [0, 0, 0]; o.r = o.r || [0, 0, 0]; o.s = o.s || [1, 1, 1]; if (typeof o.c === "string") o.c = hex(o.c); if (o.ver === undefined) o.ver = true; if (o.ru === undefined) o.ru = .5; E.nodos.push(o); return o; };
    var blanco = E.tex(); blanco.pon(new ImageData(new Uint8ClampedArray([255, 255, 255, 255]), 1, 1));
    var piso = E.nodo({ g: E.fig({ p: [-60, 0, 60, 60, 0, 60, 60, 0, -60, -60, 0, -60], n: [0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0], u: [0, 0, 1, 0, 1, 1, 0, 1], i: [0, 1, 2, 0, 2, 3] }), tipo: 1, sin: true }); E.piso = piso;
    function matrices() { E.nodos.forEach(function (o) { o.k = 0; }); var f = function (o) { if (!o.k) { o.m = trs(o.p, o.r, o.s); o.v = o.ver && (o.op === undefined || o.op > .003); if (o.pa) { f(o.pa); o.m = mul(o.pa.m, o.m); o.v = o.v && o.pa.v; } o.k = 1; } }; E.nodos.forEach(f); E.L = E.nodos.filter(function (o) { return o.v && o.g; }).sort(function (a, b) { return (a.z || 0) - (b.z || 0); }); }
    function sombra(M, d) { var c = E.luzC, R = E.luzR, L = mul(orto(R, 1, 60), mira([c[0] + d[0] * 30, c[1] + d[1] * 30, c[2] + d[2] * 30], c)); gl.bindFramebuffer(gl.FRAMEBUFFER, M.f); gl.viewport(0, 0, M.n, M.n); gl.clear(gl.DEPTH_BUFFER_BIT); gl.useProgram(Z.p); gl.uniformMatrix4fv(Z.u.VP, false, L); E.L.forEach(function (o) { if (o.sin || o.op !== undefined && o.op < .5) return; gl.uniformMatrix4fv(Z.u.M, false, o.m); gl.bindVertexArray(o.g.v); gl.drawElements(gl.TRIANGLES, o.g.n, o.g.t, 0); }); return L; }
    var KEY = nor([-.55, .78, .46]), kx = nor(cru([0, 1, 0], KEY)), ky = cru(KEY, kx);
    // la muestra i: luz principal en un punto de su caja, cielo en otra dirección y el píxel corrido
    function muestra(i, N) {
      var g1 = .7548776662, g2 = .5698402910, a = (.5 + i * g1) % 1, b = (.5 + i * g2) % 1, r = .2 * Math.sqrt((i * .6180339887 + .35) % 1), t = 2 * PI * a, K = nor([KEY[0] + (kx[0] * cos(t) + ky[0] * sin(t)) * r, KEY[1] + (kx[1] * cos(t) + ky[1] * sin(t)) * r, KEY[2] + (kx[2] * cos(t) + ky[2] * sin(t)) * r]);
      var y = .16 + .8 * ((b * .97 + i / Math.max(N, 1)) % 1), q = Math.sqrt(1 - y * y), z = i * 2.399963 + .6, D = [cos(z) * q, y, sin(z) * q]; return { K: K, D: D, x: a - .5, y: b - .5 };
    }
    function camara(jx, jy) { var c = E.cam, f = 1 / Math.tan(c.f * PI / 360), as = w / h, n = .5, l = 90, P4 = new Float32Array([f / as, 0, 0, 0, 0, f, 0, 0, (jx * 2 / w) + (c.dx || 0), (jy * 2 / h) + (c.dy || 0), (l + n) / (n - l), -1, 0, 0, 2 * l * n / (n - l), 0]); return mul(P4, mira(c.p, c.t)); }
    function uno(o) { var u = P.u; gl.uniformMatrix4fv(u.M, false, o.m); gl.uniform1i(u.tipo, o.tipo || 0); if (o.c) gl.uniform3fv(u.col, o.c); gl.uniform1f(u.ru, o.ru); gl.uniform1f(u.me, o.me || 0); gl.uniform1f(u.emi, o.emi || 0); gl.uniform1f(u.op, o.op === undefined ? 1 : o.op); var t = o.t && o.t.ok; gl.uniform1i(u.conT, t ? 1 : 0); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, (t ? o.t : blanco).t); gl.bindVertexArray(o.g.v); gl.drawElements(gl.TRIANGLES, o.g.n, o.g.t, 0); }
    function prepara(s, vp) { var u = P.u; gl.useProgram(P.p); gl.uniformMatrix4fv(u.VP, false, vp); gl.uniform3fv(u.ojo, E.cam.p); gl.uniform3fv(u.K, s.K); gl.uniform3fv(u.D, s.D); gl.uniform3fv(u.bg, E.bg); gl.uniform1f(u.pisoR, E.pisoR); gl.uniform1f(u.sp, 1 / SM); gl.uniform1i(u.T, 0); gl.uniform1i(u.SK, 1); gl.uniform1i(u.SD, 2); }
    // suma muestras hasta llegar a `hasta`; si algo se movió, empieza de cero
    E.suma = function (de, hasta, N) {
      if (!A) return; if (!de) { matrices(); E.n = 0; } gl.disable(gl.BLEND);
      for (var i = de; i < hasta; i++) {
        var s = muestra(i, N); gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1.5, 3); var lk = sombra(MK, s.K), ld = sombra(MD, s.D); gl.disable(gl.POLYGON_OFFSET_FILL);
        gl.bindFramebuffer(gl.FRAMEBUFFER, A.f); gl.viewport(0, 0, w, h); var b = E.bg; gl.clearColor(Math.pow(b[0], 2.2), Math.pow(b[1], 2.2), Math.pow(b[2], 2.2), 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
        prepara(s, camara(s.x, s.y)); gl.uniformMatrix4fv(P.u.LK, false, lk); gl.uniformMatrix4fv(P.u.LD, false, ld); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, MK.t); gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, MD.t);
        E.L.forEach(function (o) { var tr = o.z > 0; if (tr) { gl.enable(gl.BLEND); gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ZERO, gl.ONE); gl.depthMask(false); } uno(o); if (tr) { gl.disable(gl.BLEND); gl.depthMask(true); } });
        gl.bindFramebuffer(gl.FRAMEBUFFER, B.f); gl.disable(gl.DEPTH_TEST); gl.useProgram(Q.p); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, A.t); gl.uniform1i(Q.u.T, 0); gl.uniform1i(Q.u.S, 3); gl.uniform1f(Q.u.k, 1); gl.uniform1f(Q.u.fin, 0); if (i) { gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); } gl.bindVertexArray(vacio); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.disable(gl.BLEND); E.n = i + 1;
      }
    };
    E.sale = function (ap) {
      if (!A) return; var u = Q.u, c = E.cam, m = ap && ap.t && ap.t.ok && ap.m, L; gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, w, h); gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.useProgram(Q.p); gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, (m ? ap.t : blanco).t); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, B.t); gl.uniform1i(u.T, 0); gl.uniform1i(u.S, 3); gl.uniform1f(u.k, 1 / Math.max(1, E.n)); gl.uniform1f(u.fin, 1); gl.uniform1f(u.conS, m ? 1 : 0);
      if (m) { L = mira(c.p, c.t); var f = Math.tan(c.f * PI / 360); gl.uniform3fv(u.ojo, c.p); gl.uniform3f(u.O, m[12], m[13], m[14]); gl.uniform3f(u.U, m[0], m[1], m[2]); gl.uniform3f(u.V, m[4], m[5], m[6]); gl.uniform3f(u.N, m[8], m[9], m[10]); gl.uniform3f(u.rx, L[0], L[4], L[8]); gl.uniform3f(u.ry, L[1], L[5], L[9]); gl.uniform3f(u.rz, -L[2], -L[6], -L[10]); gl.uniform2fv(u.tam, ap.tam); gl.uniform2f(u.ab, f * w / h, f); }
      gl.bindVertexArray(vacio); gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    E.mide = function (a, b) { a = Math.max(2, Math.round(a)); b = Math.max(2, Math.round(b)); if (a === w && b === h && A) return false; w = cv.width = a; h = cv.height = b; suelta(A); suelta(B); A = lienzo(true); B = lienzo(false); return true; };
    E.orbita = function (t, yaw, pit, dist) { E.cam.t = t; E.cam.p = [t[0] + sin(yaw) * cos(pit) * dist, t[1] + sin(pit) * dist, t[2] + cos(yaw) * cos(pit) * dist]; };
    E.donde = function (o, p) { matrices(); var a = mul(camara(0, 0), o.m), x = p[0], y = p[1], z = p[2], k = a[3] * x + a[7] * y + a[11] * z + a[15]; return [((a[0] * x + a[4] * y + a[8] * z + a[12]) / k * .5 + .5) * w, (.5 - (a[1] * x + a[5] * y + a[9] * z + a[13]) / k * .5) * h]; };
    return E;
  }
  W.T3 = { crea: crea, F: F, hex: hex };
})();
