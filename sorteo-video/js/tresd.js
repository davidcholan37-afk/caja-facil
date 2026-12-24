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
    s = Math.min(s || 3, 4); if (Math.max(w, h, d) < 1.2) s = Math.min(s, 2); r = Math.min(r, w / 2, h / 2, d / 2); var p = [], n = [], u = [], ix = [], X = [w / 2 - r, h / 2 - r, d / 2 - r], T = [], i;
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
  F.bola = function (r, ay, fn, a1, b1) { return F.malla(a1 || 28, b1 || 18, function (a, b) { var g = a * 2 * PI, t = (b - .5) * PI, q = [cos(t) * sin(g) * r, sin(t) * r * (ay || 1), cos(t) * cos(g) * r]; return fn ? fn(q, g, t) : q; }); };
  // tubo por una curva (cables, soportes)
  F.tubo = function (fn, r, nu, nv) { return F.malla(nv || 12, nu || 40, function (a, b) { var t = Math.min(1, Math.max(0, b)), c = fn(t), d = nor([fn(t + .01)[0] - fn(t - .01)[0], fn(t + .01)[1] - fn(t - .01)[1], fn(t + .01)[2] - fn(t - .01)[2]]), x = nor(cru(Math.abs(d[0]) > .97 ? [0, 1, 0] : [1, 0, 0], d)), y = cru(d, x), g = a * 2 * PI, R = typeof r === "function" ? r(t) : r; return [c[0] + (x[0] * cos(g) + y[0] * sin(g)) * R, c[1] + (x[1] * cos(g) + y[1] * sin(g)) * R, c[2] + (x[2] * cos(g) + y[2] * sin(g)) * R]; }); };

  /* ---------- 2) el dibujo ---------- */
  var VS = "#version 300 es\nlayout(location=0) in vec3 p;layout(location=1) in vec3 n;layout(location=2) in vec2 u;layout(location=3) in vec3 k;layout(location=4) in vec2 kr;uniform mat4 M,VP;out vec3 w;out vec3 m;out vec2 q;out vec3 vc;out vec2 vr;void main(){vec4 a=M*vec4(p,1.);w=a.xyz;m=mat3(M)*n;q=u;vc=k;vr=kr;gl_Position=VP*a;}";
  var VZ = "#version 300 es\nlayout(location=0) in vec3 p;uniform mat4 M,VP;void main(){gl_Position=VP*M*vec4(p,1.);}", FZ = "#version 300 es\nprecision mediump float;void main(){}";
  // dos luces por pasada (cada una con su sombra) y cuentas cortas: en estas PCs sin tarjeta de video es el doble de rápido
  var FS = ["#version 300 es", "precision highp float;precision highp sampler2DShadow;", "in vec3 w;in vec3 m;in vec2 q;in vec3 vc;in vec2 vr;out vec4 o;",
    "uniform vec3 ojo,K,D,K1,D1,bg;uniform float emi,pisoR,op,sp;uniform vec2 jt;uniform int tipo,conT;uniform sampler2D T;uniform sampler2DShadow SK,SD,SK1,SD1;uniform mat4 LK,LD,LK1,LD1;",
    "float som(sampler2DShadow s,mat4 L,vec3 n,float nl,vec2 t){vec3 c=(L*vec4(w+n*(.012+.03*(1.-max(nl,0.))),1.)).xyz*.5+.5;if(c.x<=0.||c.y<=0.||c.x>=1.||c.y>=1.||c.z>=1.)return 1.;return texture(s,vec3(c.xy+t,c.z-.0006));}",
    "float caja(vec3 r,vec3 c,vec3 x,vec3 y,vec2 ab,float s){float z=dot(r,c);if(z<=0.)return 0.;vec2 k=abs(vec2(dot(r,x),dot(r,y)))/z;vec2 e=clamp((ab+s-k)/(2.*s),0.,1.);e=e*e*(3.-2.*e);return e.x*e.y;}",
    "vec3 est(vec3 r,float ru){float s=.04+ru*.9;float h=clamp((r.y+.5+ru)/(1.+2.*ru),0.,1.);h=h*h*(3.-2.*h);vec3 c=mix(vec3(.30,.34,.42),vec3(.80,.86,.95),h);",
    "c+=vec3(2.6,2.55,2.45)*(caja(r,vec3(-.6203,.6203,.4802),vec3(.6112,0.,.7915),vec3(.4909,.7845,-.3791),vec2(.62,.42),s)/(1.+ru*1.6));",
    "c+=vec3(1.5,1.6,1.8)*(caja(r,vec3(.9217,.2204,.3206),vec3(-.3313,0.,.9435),vec3(.2080,-.9758,.0730),vec2(.16,.8),s)/(1.+ru*2.));return c;}",
    "vec3 lin(vec3 c){return c*(c*(c*.305306+.682171)+.012523);}",
    "void main(){vec3 n=normalize(m),v=normalize(ojo-w);if(tipo!=1&&dot(n,v)<0.)n=-n;",
    "if(tipo==2){vec4 t=texture(T,q);float g=1.-max(dot(n,v),0.);g*=g;g*=g;vec3 e=est(reflect(-v,n),.02);o=vec4(lin(t.rgb)*emi+e*(.012+.12*g),1.);return;}",
    "vec2 tk=jt*sp,td=jt*sp*2.;float k0=dot(n,K),d0=dot(n,D),k1=dot(n,K1),d1=dot(n,D1);float a0=k0>0.?som(SK,LK,n,k0,tk):0.,b0=d0>0.?som(SD,LD,n,d0,td):0.,a1=k1>0.?som(SK1,LK1,n,k1,tk):0.,b1=d1>0.?som(SD1,LD1,n,d1,td):0.;",
    "if(tipo==1){float d=length(w.xz)/pisoR;float f=1.-smoothstep(.55,1.,d);float s=((2.-a0-a1)*.20+((1.-b0)*D.y+(1.-b1)*D1.y)*.58)*f;o=vec4(bg*(1.-s*vec3(.94,.90,.82)),1.);return;}",
    "float ru=vr.x,me=vr.y,al=op;vec3 c=vc;if(conT==1){vec4 t=texture(T,q);if(emi<0.){al*=t.a;c=lin(t.rgb);}else c=mix(c,lin(t.rgb),t.a);}",
    "float nv=max(dot(n,v),0.);vec3 dif=vec3(.65,.64025,.624)*(a0*max(k0,0.)+a1*max(k1,0.))+vec3(.585,.6175,.65)*(b0*max(d0,0.)+b1*max(d1,0.))+vec3(.13,.135,.145)*(1.2-.5*n.y);",
    "float p5=1.-nv;p5=p5*p5*p5*p5*p5;vec3 f0=mix(vec3(.04),c,me),fr=f0+(max(vec3(1.-ru),f0)-f0)*p5;vec3 r=reflect(-v,n);float oc=.3+.7*(.45+.275*(b0+b1));",
    "vec3 x=c*(1.-me)*dif*(1.-fr)+fr*est(r,ru)*(oc*(r.y<0.?.8:1.))+c*max(emi,0.);x=mix(x,.72+(x-.72)/(1.+(x-.72)/.34),step(.72,x));o=vec4(x,al);}"].join("\n");
  var VQ = "#version 300 es\nout vec2 q;void main(){q=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(q*2.-1.,0.,1.);}";
  var FQ = "#version 300 es\nprecision highp float;in vec2 q;out vec4 o;uniform sampler2D T;uniform float k,fin;void main(){vec3 c=texture(T,q).rgb*k;if(fin>.5){c=pow(max(c,0.),vec3(1./2.2));c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/255.;}o=vec4(c,1.);}";
  var li3 = function (c) { return c.map(function (x) { return x * (x * (x * .305306 + .682171) + .012523); }); };
  var hex = function (h) { return [1, 3, 5].map(function (i) { return parseInt(h.substr(i, 2), 16) / 255; }); };

  function crea(cv, op) {
    op = op || {}; var gl = cv.getContext("webgl2", { alpha: false, antialias: !!op.aparte, preserveDrawingBuffer: !!op.guarda, powerPreference: "high-performance" });
    if (!gl || !gl.getExtension("EXT_color_buffer_float") && !gl.getExtension("EXT_color_buffer_half_float")) return null;
    function prog(v, f) { var p = gl.createProgram(), U = {}, i; [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]].forEach(function (x) { var s = gl.createShader(x[0]); gl.shaderSource(s, x[1]); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); gl.attachShader(p, s); }); gl.linkProgram(p); for (i = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i--;) { var n = gl.getActiveUniform(p, i).name; U[n] = gl.getUniformLocation(p, n); } return { p: p, u: U }; }
    var P = prog(VS, FS), Z = prog(VZ, FZ), Q = prog(VQ, FQ), vacio = gl.createVertexArray(), SM = op.sombra || 1024;
    function mapa(SM) { var t = gl.createTexture(), f = gl.createFramebuffer(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, SM, SM); [["MIN_FILTER", gl.LINEAR], ["MAG_FILTER", gl.LINEAR], ["COMPARE_MODE", gl.COMPARE_REF_TO_TEXTURE], ["COMPARE_FUNC", gl.LEQUAL], ["WRAP_S", gl.CLAMP_TO_EDGE], ["WRAP_T", gl.CLAMP_TO_EDGE]].forEach(function (x) { gl.texParameteri(gl.TEXTURE_2D, gl["TEXTURE_" + x[0]], x[1]); }); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, t, 0); gl.drawBuffers([gl.NONE]); return { t: t, f: f, n: SM }; }
    var MK = mapa(SM), MD = mapa(SM / 2), MK1 = mapa(SM), MD1 = mapa(SM / 2), A = null, B = null, w = 0, h = 0;
    function lienzo(prof) { var t = gl.createTexture(), f = gl.createFramebuffer(), d = null; gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA16F, w, h); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); if (prof) { d = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, d); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, w, h); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, d); } return { t: t, f: f, d: d }; }
    function suelta(x) { if (x) { gl.deleteTexture(x.t); gl.deleteFramebuffer(x.f); if (x.d) gl.deleteRenderbuffer(x.d); } }
    var E = { gl: gl, nodos: [], bg: hex(op.bg || "#E8EEF7"), pisoR: 26, luzR: op.luzR || 9, luzC: [0, 1.5, 0], cam: { p: [0, 3, 14], t: [0, 2, 0], f: 28, dx: 0, dy: 0 }, n: 0 };
    var esf = function (p) { var a = [1e9, 1e9, 1e9], b = [-1e9, -1e9, -1e9], i, k, c, m = 0; for (i = 0; i < p.length; i += 3) for (k = 0; k < 3; k++) { a[k] = Math.min(a[k], p[i + k]); b[k] = Math.max(b[k], p[i + k]); } c = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]; for (i = 0; i < p.length; i += 3) m = Math.max(m, Math.hypot(p[i] - c[0], p[i + 1] - c[1], p[i + 2] - c[2])); return [c[0], c[1], c[2], m]; };
    E.fig = function (g, din) { var v = gl.createVertexArray(), b = [], c = g.p.length / 3 > 65535 ? Uint32Array : Uint16Array; gl.bindVertexArray(v); [g.p, g.n, g.u].forEach(function (d, i) { b[i] = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b[i]); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(d), din ? gl.DYNAMIC_DRAW : gl.STATIC_DRAW); gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, i < 2 ? 3 : 2, gl.FLOAT, false, 0, 0); }); if (g.k) { [[3, g.k, 3], [4, g.kr, 2]].forEach(function (q) { var y = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, y); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(q[1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(q[0]); gl.vertexAttribPointer(q[0], q[2], gl.FLOAT, false, 0, 0); }); } var ib = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new c(g.i), gl.STATIC_DRAW); gl.bindVertexArray(null); return { v: v, b: b, n: g.i.length, t: c === Uint32Array ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT, e: esf(g.p), k: !!g.k, src: g }; };
    E.mueve = function (f, g) { f.e = esf(g.p); [g.p, g.n].forEach(function (d, i) { gl.bindBuffer(gl.ARRAY_BUFFER, f.b[i]); gl.bufferSubData(gl.ARRAY_BUFFER, 0, new Float32Array(d)); }); };
    E.tex = function (src) { var t = { t: gl.createTexture(), ok: false }; t.pon = function (s) { gl.bindTexture(gl.TEXTURE_2D, t.t); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, s); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); var an = gl.getExtension("EXT_texture_filter_anisotropic"); if (an) gl.texParameterf(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, 8); t.ok = true; }; if (src) t.pon(src); return t; };
    // nodo: {g figura, c color, ru aspereza, me metal, t dibujo, tipo, emi, p, r, s, pa padre, ver, sin (no hace sombra)}
    E.nodo = function (o) { o.p = o.p || [0, 0, 0]; o.r = o.r || [0, 0, 0]; o.s = o.s || [1, 1, 1]; if (typeof o.c === "string") o.c = hex(o.c); if (o.ver === undefined) o.ver = true; if (o.ru === undefined) o.ru = .5; E.nodos.push(o); return o; };
    E.hornea = function (pa, junta) {
      var M = [], es = function (o) { var q = o.pa; while (q) { if (q === pa) return true; if (q.din) return false; q = q.pa; } return false; };
      E.nodos.forEach(function (o) { if ((junta ? junta.indexOf(o) >= 0 : es(o)) && o.g && !o.din && o.ver && !o.g.k && o.g.src) M.push(o); });
      var G = []; M.forEach(function (o) { var k = G.filter(function (x) { return x.t === o.t && x.emi === (o.emi || 0) && x.z === (o.z || 0) && x.op === o.op && x.sin === !!o.sin && x.tipo === (o.tipo || 0); })[0]; if (!k) G.push(k = { t: o.t, emi: o.emi || 0, z: o.z || 0, op: o.op, sin: !!o.sin, tipo: o.tipo || 0, L: [] }); k.L.push(o); });
      G.forEach(function (k) { if (k.L.length < 2) return; var p = [], n = [], u = [], c = [], cr = [], ix = []; k.L.forEach(function (o) { var m = o.mat ? new Float32Array(o.mat) : trs(o.p, o.r, o.s), q = o.pa, g = o.g.src, b = p.length / 3, i, x, y, z, v; while (q && q !== pa) { m = mul(q.mat ? new Float32Array(q.mat) : trs(q.p, q.r, q.s), m); q = q.pa; }
          for (i = 0; i < g.p.length; i += 3) { x = g.p[i]; y = g.p[i + 1]; z = g.p[i + 2]; p.push(m[0] * x + m[4] * y + m[8] * z + m[12], m[1] * x + m[5] * y + m[9] * z + m[13], m[2] * x + m[6] * y + m[10] * z + m[14]); x = g.n[i]; y = g.n[i + 1]; z = g.n[i + 2]; v = nor([m[0] * x + m[4] * y + m[8] * z, m[1] * x + m[5] * y + m[9] * z, m[2] * x + m[6] * y + m[10] * z]); n.push(v[0], v[1], v[2]); var lc = li3(o.c); c.push(lc[0], lc[1], lc[2]); cr.push(o.ru, o.me || 0); }
          for (i = 0; i < g.u.length; i++) u.push(g.u[i]); for (i = 0; i < g.i.length; i++) ix.push(g.i[i] + b); });
        var H = E.nodo({ pa: pa || undefined, g: E.fig({ p: p, n: n, u: u, i: ix, k: c, kr: cr }), t: k.t, emi: k.emi, z: k.z, op: k.op, sin: k.sin, tipo: k.tipo, c: "#ffffff" }); H.g.src = null; E.nodos = E.nodos.filter(function (o) { return k.L.indexOf(o) < 0; }); });
      return G.length;
    };
    var blanco = E.tex(); blanco.pon(new ImageData(new Uint8ClampedArray([255, 255, 255, 255]), 1, 1));
    var piso = E.nodo({ g: E.fig({ p: [-60, 0, 60, 60, 0, 60, 60, 0, -60, -60, 0, -60], n: [0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0], u: [0, 0, 1, 0, 1, 1, 0, 1], i: [0, 1, 2, 0, 2, 3] }), tipo: 1, sin: true }); E.piso = piso;
    function matrices() { E.nodos.forEach(function (o) { o.k = 0; }); var f = function (o) { if (!o.k) { o.m = o.mat ? new Float32Array(o.mat) : trs(o.p, o.r, o.s); o.v = o.ver && (o.op === undefined || o.op > .003); if (o.pa) { f(o.pa); o.m = mul(o.pa.m, o.m); o.v = o.v && o.pa.v; } o.k = 1; } }; E.nodos.forEach(f); E.nodos.forEach(function (o) { if (!o.v || !o.g) return; var c = o.g.e, m = o.m; o.w = [m[0] * c[0] + m[4] * c[1] + m[8] * c[2] + m[12], m[1] * c[0] + m[5] * c[1] + m[9] * c[2] + m[13], m[2] * c[0] + m[6] * c[1] + m[10] * c[2] + m[14], c[3] * Math.max(Math.hypot(m[0], m[1], m[2]), Math.hypot(m[4], m[5], m[6]), Math.hypot(m[8], m[9], m[10]))]; }); var ojo = E.cam.p; E.L = E.nodos.filter(function (o) { if (!o.v || !o.g) return false; var c = o.cen || [0, 0, 0], m = o.m, x = m[0] * c[0] + m[4] * c[1] + m[8] * c[2] + m[12] - ojo[0], y = m[1] * c[0] + m[5] * c[1] + m[9] * c[2] + m[13] - ojo[1], z = m[2] * c[0] + m[6] * c[1] + m[10] * c[2] + m[14] - ojo[2]; o.dd = o.tipo === 1 ? 1e9 : x * x + y * y + z * z; return true; }).sort(function (a, b) { return (a.z || 0) - (b.z || 0) || (a.z ? b.dd - a.dd : a.dd - b.dd); }); }
    function sombra(M, d) { var c = E.luzC, R = E.luzR, L = mul(orto(R, 1, 60), mira([c[0] + d[0] * 30, c[1] + d[1] * 30, c[2] + d[2] * 30], c)); gl.bindFramebuffer(gl.FRAMEBUFFER, M.f); gl.viewport(0, 0, M.n, M.n); gl.clear(gl.DEPTH_BUFFER_BIT); gl.useProgram(Z.p); gl.uniformMatrix4fv(Z.u.VP, false, L); E.L.forEach(function (o) { if (o.sin || o.op !== undefined && o.op < .5) return; var q = o.w, e = q[3] / R + 1; if (q[3] < .1 || Math.abs(L[0] * q[0] + L[4] * q[1] + L[8] * q[2] + L[12]) > e || Math.abs(L[1] * q[0] + L[5] * q[1] + L[9] * q[2] + L[13]) > e) return; gl.uniformMatrix4fv(Z.u.M, false, o.m); gl.bindVertexArray(o.g.v); gl.drawElements(gl.TRIANGLES, o.g.n, o.g.t, 0); }); return L; }
    var KEY = nor([-.55, .78, .46]), kx = nor(cru([0, 1, 0], KEY)), ky = cru(KEY, kx);
    // la muestra i: luz principal en un punto de su caja, cielo en otra dirección y el píxel corrido
    function muestra(i, N) {
      var g1 = .7548776662, g2 = .5698402910, a = (.5 + i * g1) % 1, b = (.5 + i * g2) % 1, r = .2 * Math.sqrt((i * .6180339887 + .35) % 1), t = 2 * PI * a, K = nor([KEY[0] + (kx[0] * cos(t) + ky[0] * sin(t)) * r, KEY[1] + (kx[1] * cos(t) + ky[1] * sin(t)) * r, KEY[2] + (kx[2] * cos(t) + ky[2] * sin(t)) * r]);
      var y = .16 + .8 * ((b * .97 + i / Math.max(N, 1)) % 1), q = Math.sqrt(1 - y * y), z = i * 2.399963 + .6, D = [cos(z) * q, y, sin(z) * q]; return { K: K, D: D, x: a - .5, y: b - .5 };
    }
    function camara(jx, jy) { var c = E.cam, f = 1 / Math.tan(c.f * PI / 360), as = w / h, n = .5, l = 90, P4 = new Float32Array([f / as, 0, 0, 0, 0, f, 0, 0, (jx * 2 / w) + (c.dx || 0), (jy * 2 / h) + (c.dy || 0), (l + n) / (n - l), -1, 0, 0, 2 * l * n / (n - l), 0]); return mul(P4, mira(c.p, c.t)); }
    function uno(o) { var u = P.u; gl.uniformMatrix4fv(u.M, false, o.m); gl.uniform1i(u.tipo, o.tipo || 0); if (!o.g.k) { gl.vertexAttrib3fv(3, li3(o.c || [1, 1, 1])); gl.vertexAttrib2f(4, o.ru, o.me || 0); } gl.uniform1f(u.emi, o.emi || 0); gl.uniform1f(u.op, o.op === undefined ? 1 : o.op); var t = o.t && o.t.ok; gl.uniform1i(u.conT, t ? 1 : 0); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, (t ? o.t : blanco).t); gl.bindVertexArray(o.g.v); gl.drawElements(gl.TRIANGLES, o.g.n, o.g.t, 0); }
    function prepara(s, vp) { var u = P.u; gl.useProgram(P.p); gl.uniformMatrix4fv(u.VP, false, vp); gl.uniform3fv(u.ojo, E.cam.p); gl.uniform3fv(u.K, s.K); gl.uniform3fv(u.D, s.D); gl.uniform3fv(u.bg, E.bg.map(function (x) { return Math.pow(x, 2.2); })); gl.uniform1f(u.pisoR, E.pisoR); gl.uniform1f(u.sp, 1 / SM); gl.uniform2f(u.jt, s.x * 2.2, s.y * 2.2); gl.uniform1i(u.T, 0); gl.uniform1i(u.SK, 1); gl.uniform1i(u.SD, 2); gl.uniform1i(u.SK1, 3); gl.uniform1i(u.SD1, 4); }
    // suma muestras hasta llegar a `hasta`; si algo se movió, empieza de cero
    E.suma = function (de, hasta, N) {
      if (!A) return; if (!de) { matrices(); E.n = 0; var V = mira(E.cam.p, E.cam.t), ty = Math.tan(E.cam.f * PI / 360), tx = ty * w / h, iy = 1 / Math.sqrt(1 + ty * ty), ix = 1 / Math.sqrt(1 + tx * tx), dx = (E.cam.dx || 0) * tx, dy = (E.cam.dy || 0) * ty; E.LV = E.L.filter(function (o) { if (o.tipo === 1) return true; var q = o.w, x = V[0] * q[0] + V[4] * q[1] + V[8] * q[2] + V[12], y = V[1] * q[0] + V[5] * q[1] + V[9] * q[2] + V[13], z = -(V[2] * q[0] + V[6] * q[1] + V[10] * q[2] + V[14]), r = q[3] + .1; if (z < -r) return false; return (x - tx * z - Math.abs(dx) * z) * ix < r && (-x - tx * z - Math.abs(dx) * z) * ix < r && (y - ty * z - Math.abs(dy) * z) * iy < r && (-y - ty * z - Math.abs(dy) * z) * iy < r; }); } gl.disable(gl.BLEND);
      for (var i = de; i < hasta; i += 2) {
        var s = muestra(i, N), s1 = muestra(i + 1, N), jj = i / 2; s.x = (.5 + jj * .7548776662) % 1 - .5; s.y = (.5 + jj * .5698402910) % 1 - .5; gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1.5, 3); var lk = sombra(MK, s.K), ld = sombra(MD, s.D), lk1 = sombra(MK1, s1.K), ld1 = sombra(MD1, s1.D); gl.disable(gl.POLYGON_OFFSET_FILL);
        gl.bindFramebuffer(gl.FRAMEBUFFER, A.f); gl.viewport(0, 0, w, h); var b = E.bg; gl.clearColor(Math.pow(b[0], 2.2), Math.pow(b[1], 2.2), Math.pow(b[2], 2.2), 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
        prepara(s, camara(s.x, s.y)); gl.uniformMatrix4fv(P.u.LK, false, lk); gl.uniformMatrix4fv(P.u.LD, false, ld); gl.uniformMatrix4fv(P.u.LK1, false, lk1); gl.uniformMatrix4fv(P.u.LD1, false, ld1); gl.uniform3fv(P.u.K1, s1.K); gl.uniform3fv(P.u.D1, s1.D); gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, MK1.t); gl.activeTexture(gl.TEXTURE4); gl.bindTexture(gl.TEXTURE_2D, MD1.t); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, MK.t); gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, MD.t);
        E.LV.forEach(function (o) { var tr = o.z > 0; if (tr) { gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); } uno(o); if (tr) { gl.disable(gl.BLEND); gl.depthMask(true); } });
        gl.bindFramebuffer(gl.FRAMEBUFFER, B.f); gl.disable(gl.DEPTH_TEST); gl.useProgram(Q.p); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, A.t); gl.uniform1i(Q.u.T, 0); gl.uniform1f(Q.u.k, 1); gl.uniform1f(Q.u.fin, 0); if (i) { gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); } gl.bindVertexArray(vacio); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.disable(gl.BLEND); E.n = i / 2 + 1;
      }
    };
    // pasa lo sumado a la pantalla; lo de `aparte` (la pantalla de la caja) se dibuja encima, así cambia sin repetir las sombras
    E.sale = function (aparte) {
      if (!A) return; gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, w, h); gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.useProgram(Q.p); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, B.t); gl.uniform1i(Q.u.T, 0); gl.uniform1f(Q.u.k, 1 / Math.max(1, E.n)); gl.uniform1f(Q.u.fin, 1); gl.bindVertexArray(vacio); gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (aparte && aparte.t && aparte.t.ok) { gl.useProgram(PA.p); gl.uniformMatrix4fv(PA.u.VP, false, camara(0, 0)); gl.uniformMatrix4fv(PA.u.M, false, aparte.m); gl.uniform1i(PA.u.T, 0); gl.uniform3fv(PA.u.ojo, E.cam.p); gl.bindTexture(gl.TEXTURE_2D, aparte.t.t); gl.bindVertexArray(aparte.g.v); gl.drawElements(gl.TRIANGLES, aparte.g.n, aparte.g.t, 0); }
    };
    var PA = op.aparte ? prog(VS, "#version 300 es\nprecision highp float;in vec3 w;in vec3 m;in vec2 q;out vec4 o;uniform sampler2D T;uniform vec3 ojo;void main(){float g=pow(1.-max(dot(normalize(m),normalize(ojo-w)),0.),4.);o=vec4(texture(T,q).rgb*.985+.05*g,1.);}") : null;
    E.mide = function (a, b) { a = Math.max(2, Math.round(a)); b = Math.max(2, Math.round(b)); if (a === w && b === h && A) return false; w = cv.width = a; h = cv.height = b; suelta(A); suelta(B); A = lienzo(true); B = lienzo(false); return true; };
    E.orbita = function (t, yaw, pit, dist) { E.cam.t = t; E.cam.p = [t[0] + sin(yaw) * cos(pit) * dist, t[1] + sin(pit) * dist, t[2] + cos(yaw) * cos(pit) * dist]; };
    E.donde = function (o, p) { matrices(); var a = mul(camara(0, 0), o.m), x = p[0], y = p[1], z = p[2], k = a[3] * x + a[7] * y + a[11] * z + a[15]; return [((a[0] * x + a[4] * y + a[8] * z + a[12]) / k * .5 + .5) * w, (.5 - (a[1] * x + a[5] * y + a[9] * z + a[13]) / k * .5) * h]; };
    return E;
  }
  W.T3 = { crea: crea, F: F, hex: hex, mul: mul, trs: trs, nor: nor, cru: cru, pun: pun };
})();
