// Trazador de luz: sigue los rayos como una cámara de verdad (rebotes, sombras suaves, brillo). Mallas de triángulos + BVH.
#include <stdio.h>
#include <stdlib.h>
#include <math.h>
#include <string.h>
#include <stdint.h>
#include <pthread.h>
typedef float F; typedef struct { F x, y, z; } V;
static inline V v3(F x, F y, F z) { V a = { x, y, z }; return a; }
#define OP(n, o) static inline V n(V a, V b) { return v3(a.x o b.x, a.y o b.y, a.z o b.z); }
OP(add, +) OP(sub, -) OP(had, *)
static inline V mul(V a, F k) { return v3(a.x * k, a.y * k, a.z * k); }
static inline F dot(V a, V b) { return a.x * b.x + a.y * b.y + a.z * b.z; }
static inline V cross(V a, V b) { return v3(a.y * b.z - a.z * b.y, a.z * b.x - a.x * b.z, a.x * b.y - a.y * b.x); }
static inline V nor(V a) { return mul(a, 1.f / (sqrtf(dot(a, a)) + 1e-20f)); }
static inline F mx(F a, F b) { return a > b ? a : b; } static inline F mn(F a, F b) { return a < b ? a : b; } static inline F cl(F x, F a, F b) { return x < a ? a : x > b ? b : x; }
static inline F lum(V a) { return .2126f * a.x + .7152f * a.y + .0722f * a.z; }
typedef struct { uint64_t s; } R; static inline F rn(R *r) { r->s = r->s * 6364136223846793005ULL + 1442695040888963407ULL; uint32_t x = (uint32_t)(((r->s >> 18) ^ r->s) >> 27), k = r->s >> 59; x = (x >> k) | (x << ((-k) & 31)); return (x >> 8) * (1.f / 16777216.f); }
// ---- escena
typedef struct { F rug, f0, tras, emi, bump, bfre, tex, tipo; } Mat;           // tipo: 0 normal, 1 hoja (deja pasar luz), 2 metal
typedef struct { F c[3], u[3], w[3], e[3], ve; } Luz;                          // rectángulo de luz; ve = se ve en la cámara
static int NV, NT, NM, NL, NX; static V *P, *N, *C; static F *UV; static int *T, *MI; static Mat *M; static Luz *L;
static int TW[64], TH[64]; static F *TX[64];
typedef struct { F a[3]; int l; F b[3]; int n; } Nodo; static Nodo *B; static int nB; static int *IX; static V *cen; static V (*TV)[3];
static F area(V a, V b) { V d = sub(b, a); return d.x * d.y + d.y * d.z + d.z * d.x; }
static inline V vmin(V a, V b) { return v3(mn(a.x, b.x), mn(a.y, b.y), mn(a.z, b.z)); } static inline V vmax(V a, V b) { return v3(mx(a.x, b.x), mx(a.y, b.y), mx(a.z, b.z)); }
static void arma(int k, int ini, int fin) {
  V a = v3(1e30f, 1e30f, 1e30f), b = mul(a, -1), ca = a, cb = b;
  for (int i = ini; i < fin; i++) { int t = IX[i]; for (int j = 0; j < 3; j++) { a = vmin(a, P[T[3 * t + j]]); b = vmax(b, P[T[3 * t + j]]); } ca = vmin(ca, cen[t]); cb = vmax(cb, cen[t]); }
  Nodo *n = B + k; memcpy(n->a, &a, 12); memcpy(n->b, &b, 12); int c = fin - ini; if (c <= 3) { n->l = ini; n->n = c; return; }
  F mejor = 1e30f; int ej = -1, co = 0; V ext = sub(cb, ca); F *e = &ext.x, *c0 = &ca.x;
  for (int x = 0; x < 3; x++) { if (e[x] < 1e-9f) continue; enum { Q = 16 }; int cn[Q] = { 0 }; V ba[Q], bb[Q]; for (int i = 0; i < Q; i++) { ba[i] = v3(1e30f, 1e30f, 1e30f); bb[i] = mul(ba[i], -1); }
    F s = Q * .9999f / e[x]; for (int i = ini; i < fin; i++) { int t = IX[i], q = (int)(((&cen[t].x)[x] - c0[x]) * s); cn[q]++; for (int j = 0; j < 3; j++) { V p = P[T[3 * t + j]]; ba[q] = vmin(ba[q], p); bb[q] = vmax(bb[q], p); } }
    F al[Q]; int nl[Q]; V u = v3(1e30f, 1e30f, 1e30f), w = mul(u, -1); int m = 0; for (int i = 0; i < Q - 1; i++) { u = vmin(u, ba[i]); w = vmax(w, bb[i]); m += cn[i]; al[i] = m ? area(u, w) * m : 0; nl[i] = m; }
    u = v3(1e30f, 1e30f, 1e30f), w = mul(u, -1); m = 0; for (int i = Q - 1; i > 0; i--) { u = vmin(u, ba[i]); w = vmax(w, bb[i]); m += cn[i]; if (!m || !nl[i - 1]) continue; F co_ = al[i - 1] + area(u, w) * m; if (co_ < mejor) { mejor = co_; ej = x; co = i; } } }
  int mid; if (ej < 0) mid = (ini + fin) / 2; else { F s = 16 * .9999f / e[ej]; int i = ini, j = fin - 1; while (i <= j) { int q = (int)(((&cen[IX[i]].x)[ej] - c0[ej]) * s); if (q < co) i++; else { int t = IX[i]; IX[i] = IX[j]; IX[j] = t; j--; } } mid = i; if (mid == ini || mid == fin) mid = (ini + fin) / 2; }
  int h = nB; nB += 2; n->l = h; n->n = 0; arma(h, ini, mid); arma(h + 1, mid, fin);
}
typedef struct { F t, u, v; int k; } Hit;
static inline F caja(const Nodo *n, V o, V id, F t) { F x0 = (n->a[0] - o.x) * id.x, x1 = (n->b[0] - o.x) * id.x, y0 = (n->a[1] - o.y) * id.y, y1 = (n->b[1] - o.y) * id.y, z0 = (n->a[2] - o.z) * id.z, z1 = (n->b[2] - o.z) * id.z; F a = mx(mx(mn(x0, x1), mn(y0, y1)), mx(mn(z0, z1), 0)), b = mn(mn(mx(x0, x1), mx(y0, y1)), mn(mx(z0, z1), t)); return a <= b * 1.0000004f ? a : 1e30f; }
static int corta(V o, V d, Hit *h, int solo) {
  V id = v3(1 / (fabsf(d.x) < 1e-12f ? 1e-12f : d.x), 1 / (fabsf(d.y) < 1e-12f ? 1e-12f : d.y), 1 / (fabsf(d.z) < 1e-12f ? 1e-12f : d.z)); int st[64], s = 0, k = 0, r = 0; if (caja(B, o, id, h->t) > 1e29f) return 0;
  for (;;) { const Nodo *n = B + k; if (n->n) { for (int i = 0; i < n->n; i++) { const V *q = TV[n->l + i]; V pv = cross(d, q[2]); F det = dot(q[1], pv); if (fabsf(det) < 1e-14f) continue; F iv = 1 / det; V tv = sub(o, q[0]); F u = dot(tv, pv) * iv; if (u < 0 || u > 1) continue; V qv = cross(tv, q[1]); F w = dot(d, qv) * iv; if (w < 0 || u + w > 1) continue; F t = dot(q[2], qv) * iv; if (t > 1e-4f && t < h->t) { if (solo && M[MI[IX[n->l + i]]].tipo >= 2.5f) continue; h->t = t; h->u = u; h->v = w; h->k = IX[n->l + i]; r = 1; if (solo) return 1; } } }
    else { int a = n->l, b = a + 1; F ta = caja(B + a, o, id, h->t), tb = caja(B + b, o, id, h->t); if (ta > tb) { F x = ta; ta = tb; tb = x; int y = a; a = b; b = y; } if (ta < 1e29f) { if (tb < 1e29f) st[s++] = b; k = a; continue; } }
    for (;;) { if (!s) return r; k = st[--s]; if (caja(B + k, o, id, h->t) < 1e29f) break; } }
}
// ---- ruido para relieves finos
static inline F hs(int x, int y, int z) { uint32_t h = (uint32_t)x * 374761393u + (uint32_t)y * 668265263u + (uint32_t)z * 2147483647u * 3u; h = (h ^ (h >> 13)) * 1274126177u; h ^= h >> 16; return (h & 0xffffff) * (1.f / 16777216.f); }
static F ru(V p) { F fx = floorf(p.x), fy = floorf(p.y), fz = floorf(p.z); int x = fx, y = fy, z = fz; F u = p.x - fx, v = p.y - fy, w = p.z - fz; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); w = w * w * (3 - 2 * w);
#define LE(a, b, t) ((a) + ((b) - (a)) * (t))
  return LE(LE(LE(hs(x, y, z), hs(x + 1, y, z), u), LE(hs(x, y + 1, z), hs(x + 1, y + 1, z), u), v), LE(LE(hs(x, y, z + 1), hs(x + 1, y, z + 1), u), LE(hs(x, y + 1, z + 1), hs(x + 1, y + 1, z + 1), u), v), w); }
static F fb(V p) { return ru(p) + .5f * ru(mul(p, 2.03f)) + .25f * ru(mul(p, 4.1f)); }
static V tex(int k, F u, F w) { int W = TW[k], H = TH[k]; F x = cl(u, 0, .99999f) * (W - 1), y = cl(w, 0, .99999f) * (H - 1); int i = x, j = y; F a = x - i, b = y - j; F *t = TX[k]; V o; F *p = &o.x; for (int c = 0; c < 3; c++) p[c] = LE(LE(t[(j * W + i) * 3 + c], t[(j * W + i + 1) * 3 + c], a), LE(t[((j + 1) * W + i) * 3 + c], t[((j + 1) * W + i + 1) * 3 + c], a), b); return o; }
// ---- cielo / estudio
static F EN[32]; // 0 modo; 1-3 arriba; 4-6 horizonte; 7-9 abajo; 10-12 dir brillo; 13-15 color brillo; 16 dureza
static V cielo(V d) { F t = d.y; V a = v3(EN[1], EN[2], EN[3]), h = v3(EN[4], EN[5], EN[6]), b = v3(EN[7], EN[8], EN[9]); V c = t > 0 ? add(mul(h, 1 - powf(t, .55f)), mul(a, powf(t, .55f))) : add(mul(h, 1 - mn(1, -t * 4)), mul(b, mn(1, -t * 4))); if (EN[16] > 0) { F q = mx(0, dot(d, v3(EN[10], EN[11], EN[12]))); c = add(c, mul(v3(EN[13], EN[14], EN[15]), powf(q, EN[16]))); } return c; }
static void base(V n, V *a, V *b) { F s = n.z >= 0 ? 1.f : -1.f, k = -1 / (s + n.z), m = n.x * n.y * k; *a = v3(1 + s * n.x * n.x * k, s * m, -s * n.x); *b = v3(m, s + n.y * n.y * k, -n.y); }
static inline F Dg(F nh, F a) { F a2 = a * a, q = nh * nh * (a2 - 1) + 1; return a2 / (3.14159265f * q * q); }
static inline F G1(F c, F a) { F a2 = a * a; return 2 * c / (c + sqrtf(a2 + (1 - a2) * c * c)); }
static F TOPE = 12;
typedef struct { V n, al; F z; int id; } Aov;
static V camino(V o, V d, R *r, int maxb, Aov *av, F *alfa, int fondo) {
  V Lo = v3(0, 0, 0), th = v3(1, 1, 1); F pd = 0; int esp = 1; *alfa = 1;
  for (int bz = 0; bz <= maxb; bz++) {
    Hit h = { 1e30f, 0, 0, -1 }; int si = corta(o, d, &h, 0); F tl = 1e30f; int kl = -1;
    for (int i = 0; i < NL; i++) { V c = *(V *)L[i].c, u = *(V *)L[i].u, w = *(V *)L[i].w, nl = cross(u, w); F dn = dot(d, nl); if (dn >= 0) continue; F t = dot(sub(c, o), nl) / dn; if (t < 1e-3f || t > h.t || t > tl) continue; V q = sub(add(o, mul(d, t)), c); F a = dot(q, u) / dot(u, u), b = dot(q, w) / dot(w, w); if (fabsf(a) <= 1 && fabsf(b) <= 1) { tl = t; kl = i; } }
    if (kl >= 0 && !(bz == 0 && !L[kl].ve)) { V u = *(V *)L[kl].u, w = *(V *)L[kl].w, nl = cross(u, w); F ar = 4 * sqrtf(dot(nl, nl)); nl = nor(nl); F we = 1; if (!esp) { F pl = tl * tl / (mx(1e-6f, -dot(d, nl)) * ar * NL); we = pd * pd / (pd * pd + pl * pl); } V e = mul(had(th, *(V *)L[kl].e), we); F q = lum(e); if (bz && q > TOPE) e = mul(e, TOPE / q); Lo = add(Lo, e); if (bz == 0) { av->n = v3(0, 0, 1); av->al = v3(1, 1, 1); av->z = tl; av->id = -2; } return Lo; }
    if (!si) { if (bz == 0) { av->n = v3(0, 0, 0); av->al = v3(1, 1, 1); av->z = 1e6f; av->id = -1; *alfa = 0; if (!fondo) return Lo; } V e = had(th, cielo(d)); F q = lum(e); if (bz && q > TOPE) e = mul(e, TOPE / q); return add(Lo, e); }
    int k = h.k; int *t = T + 3 * k; F w0 = 1 - h.u - h.v; V p = add(o, mul(d, h.t)); Mat *m = M + MI[k];
    V gn = nor(cross(sub(P[t[1]], P[t[0]]), sub(P[t[2]], P[t[0]]))); V n = nor(add(add(mul(N[t[0]], w0), mul(N[t[1]], h.u)), mul(N[t[2]], h.v))); V al = add(add(mul(C[t[0]], w0), mul(C[t[1]], h.u)), mul(C[t[2]], h.v));
    F tu = 0, tw = 0; if (m->tex >= 0) { tu = UV[2 * t[0]] * w0 + UV[2 * t[1]] * h.u + UV[2 * t[2]] * h.v; tw = UV[2 * t[0] + 1] * w0 + UV[2 * t[1] + 1] * h.u + UV[2 * t[2] + 1] * h.v; al = had(al, tex((int)m->tex, tu, tw)); }
    if (dot(gn, n) < 0) gn = mul(gn, -1); int dentro = dot(gn, d) > 0; if (dentro) { gn = mul(gn, -1); n = mul(n, -1); }
    if (m->bump > 0) { V q = mul(p, m->bfre); const F e = .08f; F h0 = fb(q); V g = mul(v3(fb(v3(q.x + e, q.y, q.z)) - h0, fb(v3(q.x, q.y + e, q.z)) - h0, fb(v3(q.x, q.y, q.z + e)) - h0), m->bump / e); g = sub(g, mul(n, dot(g, n))); n = nor(sub(n, g)); }
    if (dot(n, d) > -1e-3f) { n = nor(sub(n, mul(d, dot(n, d) + .01f))); }
    if (bz == 0) { av->n = n; av->al = al; av->z = h.t; av->id = MI[k]; }
    if (m->tipo > 3.5f) { // vidrio o aceite macizo: refracta y tiñe según lo que recorre por dentro
      if (dentro) th = had(th, v3(powf(mx(al.x, 1e-4f), h.t / m->bfre), powf(mx(al.y, 1e-4f), h.t / m->bfre), powf(mx(al.z, 1e-4f), h.t / m->bfre)));
      F et = dentro ? 1.46f : 1 / 1.46f, ci = -dot(d, n), s2 = et * et * (1 - ci * ci), R0 = 1, ct = 0; if (s2 < 1) { ct = sqrtf(1 - s2); F n1 = dentro ? 1.46f : 1, n2 = dentro ? 1 : 1.46f; F a = (n1 * ci - n2 * ct) / (n1 * ci + n2 * ct), b = (n1 * ct - n2 * ci) / (n1 * ct + n2 * ci); R0 = .5f * (a * a + b * b); }
      if (rn(r) < R0) { d = nor(add(d, mul(n, 2 * ci))); o = add(p, mul(gn, 2e-3f + 1e-5f * h.t)); } else { d = nor(add(mul(d, et), mul(n, et * ci - ct))); o = sub(p, mul(gn, 2e-3f + 1e-5f * h.t)); } esp = 1; if (bz >= maxb) return Lo; continue; }
    if (m->tipo > 2.5f) { // celofán: refleja un poco y deja pasar lo demás
      F ci = mx(-dot(d, n), 0), R0 = m->f0 + (1 - m->f0) * powf(1 - ci, 5); R0 = 2 * R0 / (1 + R0); if (rn(r) < R0) { d = nor(add(d, mul(n, 2 * ci))); o = add(p, mul(gn, 2e-3f + 1e-5f * h.t)); esp = 1; } else { o = add(p, mul(d, 3e-3f + 1e-5f * h.t)); } if (bz >= maxb) return Lo; continue; }
    if (m->emi > 0) { V e = mul(had(th, al), m->emi * (dentro ? 0 : 1)); F q = lum(e); if (bz && q > TOPE) e = mul(e, TOPE / q); Lo = add(Lo, e); if (m->emi > .5f) return Lo; }
    if (bz == maxb) return Lo;
    V wo = mul(d, -1), po = add(p, mul(gn, 2e-3f + 1e-5f * h.t)); F nv = mx(dot(n, wo), 1e-3f); F a = mx(m->rug * m->rug, .0025f); F Fr = m->f0 + (1 - m->f0) * powf(1 - nv, 5) * (1 - m->rug * .7f); V kd = m->tipo == 2 ? v3(0, 0, 0) : mul(al, 1 - Fr); V ks = m->tipo == 2 ? al : v3(1, 1, 1);
    F ps = m->tipo == 2 ? 1 : cl(Fr / (Fr + lum(al) * (1 - Fr) + 1e-4f), .08f, .7f); if (m->f0 <= 0) ps = 0; F tr = m->tipo == 1 ? m->tras : 0;
    // luz directa
    if (NL) { int i = (int)(rn(r) * NL); if (i >= NL) i = NL - 1; Luz *l = L + i; V u = *(V *)l->u, w = *(V *)l->w; V q = add(*(V *)l->c, add(mul(u, 2 * rn(r) - 1), mul(w, 2 * rn(r) - 1))); V dl = sub(q, po); F d2 = dot(dl, dl), dd = sqrtf(d2); dl = mul(dl, 1 / dd); V nl = cross(u, w); F ar = 4 * sqrtf(dot(nl, nl)); nl = nor(nl); F cl_ = -dot(dl, nl), cn = dot(n, dl);
      int atras = tr > 0 && cn < 0; if (cl_ > 0 && (cn > 0 || atras)) { V oo = atras ? sub(p, mul(gn, 2e-3f + 1e-5f * h.t)) : po; if (!atras && dot(gn, dl) <= 0) goto sin; Hit s = { dd * .9995f, 0, 0, -1 }; if (!corta(oo, dl, &s, 1)) { F pl = d2 / (cl_ * ar * NL); V f; F pb;
          if (atras) { f = mul(kd, tr / 3.14159265f); pb = (1 - ps) * tr * -cn / 3.14159265f; cn = -cn; } else { V hv = nor(add(wo, dl)); F nh = dot(n, hv), vh = mx(dot(wo, hv), 1e-3f); F Dd = Dg(nh, a), Fh = m->f0 + (1 - m->f0) * powf(1 - vh, 5); F sp = ps > 0 ? Dd * G1(nv, a) * G1(cn, a) * Fh / (4 * nv * cn) : 0; f = add(mul(kd, (1 - tr) / 3.14159265f), mul(ks, sp)); pb = (1 - ps) * (1 - tr) * cn / 3.14159265f + ps * Dd * nh / (4 * vh); }
          F we = pl * pl / (pl * pl + pb * pb); V e = mul(had(had(th, f), *(V *)l->e), cn * we / pl); F qq = lum(e); if (bz && qq > TOPE) e = mul(e, TOPE / qq); Lo = add(Lo, e); } } sin:; }
    // siguiente rebote
    V tx, ty; base(n, &tx, &ty); F r1 = rn(r), r2 = rn(r); V wi;
    if (rn(r) < ps) { F c2 = (1 - r1) / (1 + (a * a - 1) * r1), c = sqrtf(c2), s = sqrtf(mx(0, 1 - c2)), ph = 6.2831853f * r2; V hv = add(add(mul(tx, s * cosf(ph)), mul(ty, s * sinf(ph))), mul(n, c)); wi = sub(mul(hv, 2 * dot(wo, hv)), wo); if (dot(wi, n) <= 0 || dot(wi, gn) <= 0) return Lo; }
    else if (tr > 0 && rn(r) < tr) { F s = sqrtf(r1), ph = 6.2831853f * r2; wi = add(add(mul(tx, s * cosf(ph)), mul(ty, s * sinf(ph))), mul(n, -sqrtf(1 - r1))); th = had(th, mul(kd, 1 / (1 - ps))); pd = (1 - ps) * tr * sqrtf(1 - r1) / 3.14159265f; esp = 0; o = sub(p, mul(gn, 2e-3f + 1e-5f * h.t)); d = wi; goto ruleta; }
    else { F s = sqrtf(r1), ph = 6.2831853f * r2; wi = add(add(mul(tx, s * cosf(ph)), mul(ty, s * sinf(ph))), mul(n, sqrtf(1 - r1))); if (dot(wi, gn) <= 0) return Lo; }
    { F cn = dot(n, wi); V hv = nor(add(wo, wi)); F nh = mx(dot(n, hv), 0), vh = mx(dot(wo, hv), 1e-3f); F Dd = Dg(nh, a), Fh = m->f0 + (1 - m->f0) * powf(1 - vh, 5); F sp = ps > 0 ? Dd * G1(nv, a) * G1(cn, a) * Fh / (4 * nv * mx(cn, 1e-4f)) : 0; V f = add(mul(kd, (1 - tr) / 3.14159265f), mul(ks, sp)); pd = (1 - ps) * (1 - tr) * cn / 3.14159265f + ps * Dd * nh / (4 * vh); if (pd < 1e-7f) return Lo; th = had(th, mul(f, cn / pd)); esp = 0; o = po; d = wi; }
  ruleta: if (bz > 2) { F q = cl(mx(th.x, mx(th.y, th.z)), .05f, .95f); if (rn(r) > q) return Lo; th = mul(th, 1 / q); }
  } return Lo;
}
static int W, H, SPP, MAXB, FONDO; static F CAMV[16]; static F *SAL; static volatile int fila;
static void *hilo(void *x) { V eye = *(V *)CAMV, ce = *(V *)(CAMV + 3); F alto = CAMV[6], rot = CAMV[7], dx0 = CAMV[8], dy0 = CAMV[9]; V fz = sub(ce, eye); F dist = sqrtf(dot(fz, fz)); fz = nor(fz); V fx = nor(cross(fz, v3(sinf(rot), cosf(rot), 0))), fy = cross(fx, fz);
  for (;;) { int y = __sync_fetch_and_add(&fila, 1); if (y >= H) return 0; for (int i = 0; i < W; i++) { R r = { ((uint64_t)y * W + i) * 2654435761ULL + 12345 }; for (int q = 0; q < 6; q++) rn(&r); V s = v3(0, 0, 0), sn = s, sa = s; F al = 0, z = 0; int g = (int)sqrtf(SPP); int tot = 0; int id = -1;
      for (int k = 0; k < SPP; k++) { F jx = ((k % g) + rn(&r)) / g, jy = ((k / g % g) + rn(&r)) / g; F u = ((i + jx) / W - .5f + dx0) * alto * W / H, w = (.5f - (y + jy) / H + dy0) * alto; V d = nor(add(mul(fz, dist), add(mul(fx, u), mul(fy, w)))); Aov a; F af; V c = camino(eye, d, &r, MAXB, &a, &af, FONDO); if (!(c.x >= 0 && c.y >= 0 && c.z >= 0 && c.x < 1e6f && c.y < 1e6f && c.z < 1e6f)) continue; s = add(s, c); sn = add(sn, a.n); sa = add(sa, mul(a.al, af)); al += af; z += a.z; if (!tot) id = a.id; tot++; }
      F *o = SAL + ((size_t)y * W + i) * 12, q = 1.f / tot; o[0] = s.x * q; o[1] = s.y * q; o[2] = s.z * q; o[3] = al * q; o[4] = sn.x * q; o[5] = sn.y * q; o[6] = sn.z * q; o[7] = sa.x * q; o[8] = sa.y * q; o[9] = sa.z * q; o[10] = z * q; o[11] = id; } } }
int main(int c, char **a) { // traza escena.bin salida.raw W H spp rebotes fondo
  FILE *f = fopen(a[1], "rb"); int h[6]; if (fread(h, 4, 6, f) != 6) return 1; NV = h[0]; NT = h[1]; NM = h[2]; NL = h[3]; NX = h[4]; size_t ok = 0;
  P = malloc(NV * 12L); N = malloc(NV * 12L); C = malloc(NV * 12L); UV = malloc(NV * 8L); T = malloc(NT * 12L); MI = malloc(NT * 4L); M = malloc(NM * sizeof(Mat)); L = malloc((NL + 1) * sizeof(Luz));
  ok += fread(P, 12, NV, f); ok += fread(N, 12, NV, f); ok += fread(C, 12, NV, f); ok += fread(UV, 8, NV, f); ok += fread(T, 12, NT, f); ok += fread(MI, 4, NT, f); ok += fread(M, sizeof(Mat), NM, f); ok += fread(L, sizeof(Luz), NL, f); ok += fread(CAMV, 4, 16, f); ok += fread(EN, 4, 32, f);
  for (int i = 0; i < NX; i++) { int q[2]; ok += fread(q, 4, 2, f); TW[i] = q[0]; TH[i] = q[1]; TX[i] = malloc(12L * q[0] * q[1]); ok += fread(TX[i], 12, (size_t)q[0] * q[1], f); } fclose(f);
  W = atoi(a[3]); H = atoi(a[4]); SPP = atoi(a[5]); MAXB = atoi(a[6]); FONDO = atoi(a[7]);
  IX = malloc(NT * 4L); cen = malloc(NT * 12L); B = malloc((2L * NT + 2) * sizeof(Nodo)); for (int i = 0; i < NT; i++) { IX[i] = i; cen[i] = mul(add(add(P[T[3 * i]], P[T[3 * i + 1]]), P[T[3 * i + 2]]), 1 / 3.f); } nB = 1; arma(0, 0, NT); free(cen);
  TV = malloc(NT * 36L); for (int i = 0; i < NT; i++) { int *t = T + 3 * IX[i]; TV[i][0] = P[t[0]]; TV[i][1] = sub(P[t[1]], P[t[0]]); TV[i][2] = sub(P[t[2]], P[t[0]]); }
  SAL = malloc((size_t)W * H * 48); pthread_t t[2]; for (int i = 0; i < 2; i++) pthread_create(t + i, 0, hilo, 0); for (int i = 0; i < 2; i++) pthread_join(t[i], 0);
  f = fopen(a[2], "wb"); fwrite(SAL, 48, (size_t)W * H, f); fclose(f); fprintf(stderr, "tri %d nodos %d ok %zu\n", NT, nB, ok); return 0; }
