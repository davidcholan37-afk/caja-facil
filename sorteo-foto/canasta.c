// Canasta «grabada» como en los billetes: se traza en 3D y cada superficie se dibuja con rayas que siguen su forma,
// más gruesas en la sombra. Sale un mapa de tintas (0 = papel) para imprimir a 1200 dpi.
#include <stdio.h>
#include <stdlib.h>
#include <math.h>
#include <string.h>
#include <pthread.h>
typedef float F; typedef struct { F x, y, z; } V;
static inline V v(F x, F y, F z) { V a = { x, y, z }; return a; }
static inline V add(V a, V b) { return v(a.x + b.x, a.y + b.y, a.z + b.z); } static inline V sub(V a, V b) { return v(a.x - b.x, a.y - b.y, a.z - b.z); } static inline V mul(V a, F k) { return v(a.x * k, a.y * k, a.z * k); }
static inline F dot(V a, V b) { return a.x * b.x + a.y * b.y + a.z * b.z; } static inline F len(V a) { return sqrtf(dot(a, a)); } static inline V nor(V a) { return mul(a, 1.f / (len(a) + 1e-9f)); }
static inline F cl(F x, F a, F b) { return x < a ? a : x > b ? b : x; } static inline F mx(F a, F b) { return a > b ? a : b; } static inline F mn(F a, F b) { return a < b ? a : b; }
static inline F ss(F a, F b, F x) { x = cl((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); }
static inline V rotY(V p, F a) { F c = cosf(a), s = sinf(a); return v(c * p.x - s * p.z, p.y, s * p.x + c * p.z); } static inline V rotZ(V p, F a) { F c = cosf(a), s = sinf(a); return v(c * p.x - s * p.y, s * p.x + c * p.y, p.z); } static inline V rotX(V p, F a) { F c = cosf(a), s = sinf(a); return v(p.x, c * p.y - s * p.z, s * p.y + c * p.z); }
static inline F box(V p, V b, F r) { V q = v(fabsf(p.x) - b.x + r, fabsf(p.y) - b.y + r, fabsf(p.z) - b.z + r); V m = v(mx(q.x, 0), mx(q.y, 0), mx(q.z, 0)); return len(m) + mn(mx(q.x, mx(q.y, q.z)), 0) - r; }
static inline F cyl(V p, F r, F h, F rr) { F dx = sqrtf(p.x * p.x + p.z * p.z) - r + rr, dy = fabsf(p.y) - h + rr; F a = mx(dx, 0), b = mx(dy, 0); return sqrtf(a * a + b * b) + mn(mx(dx, dy), 0) - rr; }
static inline F ell(V p, V r) { V q = v(p.x / r.x, p.y / r.y, p.z / r.z), g = v(p.x / (r.x * r.x), p.y / (r.y * r.y), p.z / (r.z * r.z)); F k = len(q); return k * (k - 1) / (len(g) + 1e-6f); }
enum { NADA, CESTA, VARA, ARO, ASA, CAJA, BOT, TAPA, LATA, LATA2, PAN, ARROZ, UVA, MANZ, NARJ, LAZO, NUDO, COLA, TALLO, FIDEO };
#define BH 11.f
static inline F brad(F y) { return 10.4f + 4.1f * y / BH; }
static const V UV[] = { {6.2,12.6,10.4},{8.3,12.7,9.3},{10.2,12.4,7.6},{7.1,10.9,11.6},{9.2,10.8,10.4},{11.2,10.6,8.7},{6.6,9.1,11.9},{8.4,9.0,11.6},{10.3,8.9,10.2},{12,9.1,8.2},{7.6,7.3,11.9},{9.5,7.2,10.9},{11.1,7.4,9.2},{8.4,5.6,11.7},{10.1,5.6,10.3},{9.1,4.0,11.0} };
static F mapa(V p, int *id) {
  F d = 1e9; int o = NADA; F e;
#define U(D, I) { e = (D); if (e < d) { d = e; o = I; } }
  F r = sqrtf(p.x * p.x + p.z * p.z), th = atan2f(p.x, p.z);
  // canasta: tiras que pasan por delante y por detrás de las varas
  if (p.y < BH + 3) {
    F bb = mx(fabsf(r - brad(cl(p.y, 0, BH))) - 1.6f, mx(p.y - BH - 1.2f, -p.y - .6f));
    if (bb > .8f) U(bb, CESTA) else {
      const int N = 26; const F dy = 1.2f; int i0 = (int)floorf(p.y / dy);
      for (int i = i0 - 1; i <= i0 + 1; i++) { if (i < 0 || i > 8) continue; F yc = (i + .5f) * dy, R = brad(yc) + .36f * cosf(N * .5f * th + (i & 1 ? 3.14159f : 0)); F a = r - R, b = p.y - yc; e = (sqrtf(a * a * 1.35f + b * b) - .62f) * .72f; if (e < d) { d = e; o = CESTA; } }
      F st = 6.28318f / N, tj = (floorf(th / st) + .5f) * st, Rv = brad(p.y); F lx = r * sinf(th - tj), lz = r * cosf(th - tj) - Rv; e = mx(sqrtf(lx * lx + lz * lz) - .36f, p.y - BH) * .8f; if (e < d) { d = e; o = VARA; }
    }
    // borde trenzado
    F R = brad(BH), a = r - R, b = p.y - BH; F tw = .16f * sinf(20 * th + 2.2f * atan2f(b, a)); U((sqrtf(a * a + b * b) - .95f - tw) * .75f, ARO)
  }
  // asa
  { V q = v(p.x / 14.1f, (p.y - BH) / 19.2f, p.z); if (p.y > BH - 1) { F k = sqrtf(q.x * q.x + q.y * q.y); F g = sqrtf(p.x * p.x / (14.1f * 14.1f * 14.1f * 14.1f) + (p.y - BH) * (p.y - BH) / (19.2f * 19.2f * 19.2f * 19.2f)) / (k + 1e-6f); F a = (k - 1) / (g + 1e-6f); F tw = .13f * sinf(34 * atan2f(q.y, q.x) + 2 * atan2f(p.z, a)); U((sqrtf(a * a + p.z * p.z) - .82f - tw) * .7f, ASA) } }
  // caja de panetón
  { V q = rotY(sub(p, v(2.2f, 15.6f, -5.2f)), .42f); U(box(q, v(5.6f, 8.6f, 5.6f), .25f), CAJA) }
  // botella de aceite
  { V q = sub(p, v(-7.4f, 0, -1.6f)); q = rotZ(q, -.05f); F rr = sqrtf(q.x * q.x + q.z * q.z); F R = q.y < 19.4f ? 3.15f : 1.12f + 2.03f * (1 - ss(19.4f, 23.2f, q.y)); R -= .16f * ss(.8f, 1, cosf(q.y * 3.3f)) * (q.y > 9 && q.y < 12.2f); U(mx((rr - R) * .8f, mx(q.y - 25.4f, 6 - q.y)), BOT) U(cyl(sub(q, v(0, 26.2f, 0)), 1.5f, 1.15f, .2f), TAPA) }
  // latas de leche
  { V q = sub(p, v(8.6f, 14.1f, -.6f)); F rr = .16f * ss(.86f, 1, fabsf(q.y) / 4.3f); U(cyl(q, 3.3f + rr, 4.3f, .18f) * .95f, LATA) }
  { V q = sub(p, v(9.4f, 21.6f, -4.6f)); (void)q; }
  // pan francés
  { V q = rotZ(sub(p, v(-11.2f, 15.6f, 3.2f)), -.42f); F c = .13f * ss(.55f, 1, sinf(q.y * 1.75f + q.x * .9f)); U(ell(q, v(2.25f, 6.2f, 2.1f)) * .8f + c * .6f, PAN) }
  { V q = rotZ(rotX(sub(p, v(-8.6f, 14.2f, 6.4f)), .22f), -.2f); F c = .13f * ss(.55f, 1, sinf(q.y * 1.75f + q.x * .9f)); U(ell(q, v(2.2f, 5.6f, 2.0f)) * .8f + c * .6f, PAN) }
  // bolsa de arroz
  { V q = rotZ(rotX(sub(p, v(-2.2f, 13.9f, 5.2f)), -.16f), .06f); F in = 1.2f * (1 - ss(.3f, 1, fabsf(q.x) / 4.3f)) * (1 - ss(.35f, 1, fabsf(q.y) / 5.6f)); U((box(q, v(4.3f, 5.6f, .75f), .5f) - in) * .75f, ARROZ) }
  // manzana y naranja
  { V q = sub(p, v(4.3f, 13.2f, 7.9f)); F rr = sqrtf(q.x * q.x + q.z * q.z); F R = 2.75f; F yy = q.y + .55f * expf(-rr * rr * 1.1f) * (q.y > 0 ? 1.4f : 0); U((sqrtf(rr * rr + yy * yy * 1.12f) - R) * .8f, MANZ) V t = rotZ(sub(q, v(.25f, 2.7f, 0)), .3f); U(cyl(t, .16f, .85f, .05f), TALLO) }
  // uvas
  { V c = v(9, 8.6f, 10.2f); F bb = len(sub(p, c)) - 7.2f; if (bb > 1) U(bb, UVA) else for (int i = 0; i < 16; i++) U(len(sub(p, UV[i])) - 1.2f, UVA) }
  // lazo
  { V c = v(-1.6f, 6.6f, 13.3f); V q = rotX(sub(p, c), -.1f); if (len(q) > 11) U(len(q) - 10, NUDO) else {
    for (int s = -1; s <= 1; s += 2) { V k = q; k.x *= s; k = rotZ(k, -.2f); V m = v(k.x - 3.1f, k.y, k.z - .7f); F ang = m.x / 3.2f, w = .55f + 1.75f * ss(.2f, 4.6f, k.x); F kk = sqrtf(ang * ang + m.z * m.z / (1.35f * 1.35f)); F gg = sqrtf(m.x * m.x / 104.86f + m.z * m.z / 3.32f) / (kk + 1e-5f); F ring = fabsf((kk - 1) / (gg + 1e-5f)) - .16f; U(mx(ring, fabsf(m.y) - w) * .6f, LAZO)
      V t = rotZ(v(q.x * s, q.y, q.z), .3f); t = sub(t, v(.2f, -3.9f, -.3f + .12f * sinf(t.y * 1.4f))); U(box(t, v(.55f + .1f * cl(-t.y, 0, 4), 3.7f, .12f), .06f) * .7f, COLA) }
    U(ell(sub(q, v(0, 0, .6f)), v(1.25f, 1.35f, 1.1f)) * .8f, NUDO) } }
  if (id) *id = o; return d;
}
static V normal(V p) { const F h = .02f; F a = mapa(add(p, v(h, -h, -h)), 0), b = mapa(add(p, v(-h, -h, h)), 0), c = mapa(add(p, v(-h, h, -h)), 0), d = mapa(add(p, v(h, h, h)), 0); return nor(v(a - b - c + d, -a - b + c + d, -a + b - c + d)); }
static int W, H; static int *ID; static F *Z, *TON, *HA, *HB; static V *NR; static V CAM, FX, FY, FZ; static F ALTO;
static void rayo(F px, F py, V *o, V *d) { F u = (px / W - .5f) * ALTO * W / H, w = (.5f - py / H) * ALTO; *o = CAM; *d = nor(add(add(mul(FX, u), mul(FY, w)), mul(FZ, 78))); }
static void punto(int x, int y) {
  V o, d; rayo(x + .5f, y + .5f, &o, &d); F t = 40; int id = 0, k = y * W + x; ID[k] = 0; Z[k] = 1e6f; TON[k] = 1; F s = 1;
  for (int i = 0; i < 260 && t < 118; i++) { s = mapa(add(o, mul(d, t)), &id); if (s < .004f) break; t += s; }
  if (s > .03f || t >= 118) return; V p = add(o, mul(d, t)), n = normal(p); if (dot(n, d) > 0) n = mul(n, -1);
  V L = nor(v(-.52f, .72f, .62f)); F dif = mx(dot(n, L), 0), sh = 1, tt = .25f; for (int i = 0; i < 34 && tt < 22; i++) { F h = mapa(add(p, add(mul(n, .06f), mul(L, tt))), 0); sh = mn(sh, 9 * h / tt); if (sh < .02f) break; tt += cl(h, .15f, 1.8f); } sh = cl(sh, 0, 1);
  F ao = 0, w = 1; for (int i = 1; i <= 5; i++) { F h = .28f * i * i * .42f + .1f; ao += w * (h - mapa(add(p, mul(n, h)), 0)); w *= .72f; } ao = cl(1 - .62f * ao, 0, 1);
  V hv = nor(sub(L, d)); F sp = powf(mx(dot(n, hv), 0), 46), alb = .9f, ga = 1; F ha = p.y, hb = p.x; F r = sqrtf(p.x * p.x + p.z * p.z), th = atan2f(p.x, p.z);
  switch (id) {
    case CESTA: { const F dy = 1.2f; int i = (int)cl(floorf(p.y / dy), 0, 8); F yc = (i + .5f) * dy, R = brad(yc) + .36f * cosf(13 * th + (i & 1 ? 3.14159f : 0)); ha = .62f * atan2f(p.y - yc, r - R) + yc; hb = r * th; alb = .8f; break; }
    case VARA: ha = r * th; hb = p.y; alb = .62f; break;
    case ARO: ha = .95f * atan2f(p.y - BH, r - brad(BH)) + .55f * brad(BH) * th * .55f; hb = r * th; alb = .84f; break;
    case ASA: { F a = atan2f((p.y - BH) / 19.2f, p.x / 14.1f); ha = 16.f * a + .7f * p.z; hb = p.z * 2; alb = .8f; break; }
    case CAJA: { V q = rotY(sub(p, v(2.2f, 15.6f, -5.2f)), .42f), m = rotY(n, .42f); alb = .52f; if (fabsf(m.y) > .7f) { ha = q.x; hb = q.z; alb = .8f; } else { F u = fabsf(m.z) > fabsf(m.x) ? q.x : q.z; int fr = fabsf(m.z) > fabsf(m.x); ha = fr ? q.y : q.y + u * .45f; hb = u; F el = sqrtf(u * u / 14.5f + (q.y - 2.4f) * (q.y - 2.4f) / 12.f); if (el < 1) alb = 1.05f; if (el > .86f && el < 1) alb = .15f; if (fabsf(q.y - 7.5f) < .32f) alb = .98f; if (fabsf(q.y - 6.7f) < .12f) alb = .98f; if (el < .62f && fr) { F st = fabsf(q.y - 2.4f); if (st < .75f) alb = .4f; } } break; }
    case BOT: { V q = rotZ(sub(p, v(-7.4f, 0, -1.6f)), -.05f); ha = q.y; hb = atan2f(q.x, q.z) * 3.1f; alb = .82f; F a = atan2f(q.x, q.z); if (q.y > 12.6f && q.y < 18.6f) { alb = 1.02f; F el = sqrtf(a * a * 9.6f / 3.4f + (q.y - 15.6f) * (q.y - 15.6f) / 3.8f); if (el < 1) alb = .42f; if (q.y < 13 || q.y > 18.2f) alb = .3f; } else { F b = expf(-powf((a + .62f) / .13f, 2)); sp += b * .9f; alb -= .16f * expf(-powf((a - .75f) / .35f, 2)); } break; }
    case TAPA: ha = atan2f(p.x + 7.4f, p.z + 1.6f) * 1.5f; hb = p.y; alb = .5f; break;
    case LATA: { V q = sub(p, v(8.6f, 14.1f, -.6f)); F a = atan2f(q.x, q.z); ha = q.y; hb = a * 3.3f; if (fabsf(n.y) > .75f) { ha = q.x; hb = q.z; alb = 1; F rr = sqrtf(q.x * q.x + q.z * q.z); if (fabsf(rr - 2.6f) < .14f || fabsf(rr - 1.7f) < .1f) alb = .3f; } else if (fabsf(q.y) < 3.55f) { alb = .56f; F el = sqrtf(a * a * 10.9f / 4.2f + q.y * q.y / 4.4f); if (el < 1) alb = 1.05f; if (el > .84f && el < 1) alb = .15f; } else { alb = .95f; sp += .6f * expf(-powf((a + .6f) / .18f, 2)); alb -= .4f * expf(-powf((a - .3f) / .25f, 2)); } break; }
    case PAN: ha = p.y * .8f + p.x * .6f; hb = p.x - p.y; alb = .86f; ga = 1.1f; break;
    case ARROZ: { V q = rotZ(rotX(sub(p, v(-2.2f, 13.9f, 5.2f)), -.16f), .06f); ha = q.y + .025f * q.x * q.x; hb = q.x; alb = 1.12f; if (q.y > -1.9f && q.y < 2.7f) { alb = .5f; F el = sqrtf(q.x * q.x / 6.2f + (q.y - .4f) * (q.y - .4f) / 2.5f); if (el < 1) alb = 1.12f; if (el > .86f && el < 1) alb = .15f; if (q.y < -1.55f || q.y > 2.35f) alb = 1.12f; } if (fabsf(q.y - 4.9f) < .1f) alb = .3f; break; }
    case UVA: { int b = 0; F bd = 1e9; for (int i = 0; i < 16; i++) { F e = len(sub(p, UV[i])); if (e < bd) { bd = e; b = i; } } V q = sub(p, UV[b]); ha = dot(q, nor(v(.55f, .8f, .1f))) * 1.12f + b * .37f; hb = q.x; alb = .6f; ga = 1.2f; break; }
    case MANZ: { V q = sub(p, v(4.3f, 13.2f, 7.9f)); ha = atan2f(q.x, q.z) * 2.5f * sqrtf(mx(1 - q.y * q.y / 8.5f, .12f)) + q.y * .12f; hb = q.y; alb = .62f; ga = 1.2f; break; }
    case TALLO: ha = p.y; alb = .15f; break;
    case LAZO: { V q = sub(p, v(-1.6f, 6.6f, 13.3f)); ha = q.y * .9f - fabsf(q.x) * .28f * (q.y > 0 ? .6f : -.6f); hb = q.x; alb = .74f; break; }
    case NUDO: ha = p.x; hb = p.y; alb = .72f; break;
    case COLA: { V q = sub(p, v(-1.6f, 6.6f, 13.3f)); ha = q.y + q.x * .3f; hb = q.x; alb = .74f; break; }
  }
  F am = id == CESTA || id == VARA ? .46f : id == LAZO || id == COLA || id == NUDO ? .3f : .2f; F lit = am * ao + .92f * dif * sh * (.45f + .55f * ao) + .1f * mx(dot(n, nor(v(.8f, .1f, .4f))), 0) * ao; F T = cl(alb * lit * 1.08f + sp * .55f, 0, 1); T = powf(T, .86f / ga * (ga > 1 ? 1.0f : 1));
  ID[k] = id; Z[k] = t; TON[k] = T; HA[k] = ha; HB[k] = hb; NR[k] = n;
}
static void *hilo(void *a) { long q = (long)a; for (int y = q; y < H; y += 2) for (int x = 0; x < W; x++) punto(x, y); return 0; }
// tinta de cada cosa: 1 café, 2 rojo, 3 verde, 4 azul tinta, 5 oro
static const unsigned char TIN[] = { 0, 1, 1, 1, 1, 2, 3, 2, 4, 4, 1, 4, 3, 2, 1, 2, 2, 2, 1, 1 };
int main(int c, char **a) {
  int S = atoi(a[1]), SS = c > 3 ? atoi(a[3]) : 2; F mm = c > 4 ? atof(a[4]) : 27.5f; W = H = S * SS; size_t n = (size_t)W * H; ID = calloc(n, 4); Z = malloc(n * 4); TON = malloc(n * 4); HA = calloc(n, 4); HB = calloc(n, 4); NR = calloc(n, sizeof(V));
  CAM = v(0, 32, 80); V ce = v(0, 13.7f, 0); FZ = nor(sub(ce, CAM)); FX = nor(v(-FZ.z, 0, FZ.x)); FY = v(FX.y * FZ.z - FX.z * FZ.y, FX.z * FZ.x - FX.x * FZ.z, FX.x * FZ.y - FX.y * FZ.x); ALTO = 31.f; { F D = len(sub(ce, CAM)); ALTO = 37.6f * 78 / D; }
  pthread_t h[2]; for (long i = 0; i < 2; i++) pthread_create(h + i, 0, hilo, (void *)i); for (int i = 0; i < 2; i++) pthread_join(h[i], 0);
  // bordes: donde cambia el objeto, salta la distancia o se dobla la superficie
  F pxmm = W / mm; int R = (int)(pxmm * .05f + .5f); if (R < 1) R = 1; unsigned char *E = calloc(n, 1), *O = calloc(n, 1), *HL = calloc(n, 1);
  for (int y = 2; y < H - 2; y++) for (int x = 2; x < W - 2; x++) { int k = y * W + x; int q[2] = { k + 1, k + W }; for (int j = 0; j < 2; j++) { int m = q[j]; int ed = 0; if (ID[k] != ID[m]) { int A = ID[k], B = ID[m]; ed = !((A == CESTA && B == VARA) || (A == VARA && B == CESTA)) ? 2 : 1; } else if (ID[k] && fabsf(Z[k] - Z[m]) > (ID[k] == CESTA || ID[k] == VARA ? .5f : .55f)) ed = 2; else if (ID[k] && ID[k] == CAJA && dot(NR[k], NR[m]) < .6f) ed = 2; if (ed) { int f = Z[k] < Z[m] ? k : m; if (E[f] < ed) E[f] = ed; } } }
  const F PASO = .27f * (37.6f / mm); // 0,27 mm en el papel
  for (int y = 0; y < H; y++) for (int x = 0; x < W; x++) { int k = y * W + x; if (!ID[k]) continue; F cov = 1 - TON[k]; cov = cl((cov - .07f) * 1.02f, 0, .86f); if (cov < .1f) cov = cov > .03f ? .1f : 0; F f = HA[k] / PASO; f -= floorf(f); F tri = fabsf(f - .5f) * 2; int ink = tri > 1 - cov; if (cov > .52f) { F g = HB[k] / (PASO * 1.15f); g -= floorf(g); if (fabsf(g - .5f) * 2 > 1 - (cov - .52f) * 1.5f) ink = 1; } if (ink) O[k] = TIN[ID[k]]; }
  for (int y = 0; y < H; y++) for (int x = 0; x < W; x++) { int k = y * W + x; if (!E[k]) continue; int r = E[k] == 2 ? R : (R + 1) / 2; for (int j = -r; j <= r; j++) for (int i = -r; i <= r; i++) { int X = x + i, Y = y + j; if (i * i + j * j > r * r || X < 0 || Y < 0 || X >= W || Y >= H) continue; int m = Y * W + X; if (ID[m] == ID[k] || !ID[m]) O[m] = TIN[ID[k]]; } }
  // halo de papel alrededor de la canasta, para que el fondo no la toque
  int RH = (int)(pxmm * .42f); { int *D = malloc(n * 4); for (size_t i = 0; i < n; i++) D[i] = ID[i] ? 0 : 1 << 20; for (int y = 1; y < H; y++) for (int x = 1; x < W - 1; x++) { int k = y * W + x; D[k] = mn(D[k], mn(mn(D[k - 1] + 10, D[k - W] + 10), mn(D[k - W - 1] + 14, D[k - W + 1] + 14))); } for (int y = H - 2; y >= 0; y--) for (int x = W - 2; x > 0; x--) { int k = y * W + x; D[k] = mn(D[k], mn(mn(D[k + 1] + 10, D[k + W] + 10), mn(D[k + W + 1] + 14, D[k + W - 1] + 14))); } for (size_t i = 0; i < n; i++) HL[i] = D[i] < RH * 10; free(D); }
  // rayos de oro detrás
  F cx = W * .5f, cy = H * .47f; for (int y = 0; y < H; y++) for (int x = 0; x < W; x++) { int k = y * W + x; if (HL[k]) continue; F dx = x - cx, dy = y - cy, rr = sqrtf(dx * dx + dy * dy) / pxmm; F an = atan2f(dy, dx) / 6.2831853f * 144; F f = an - floorf(an), w = rr * 6.2831853f / 144; F q = (int)floorf(an) & 1 ? .085f : .16f; if (fabsf(f - .5f) * w < q * .5f && rr > 3) O[k] = 5; }
  // a la medida final: gana la tinta que cubre más de la mitad
  FILE *g = fopen(a[2], "wb"); fprintf(g, "P5\n%d %d\n255\n", S, S); for (int y = 0; y < S; y++) for (int x = 0; x < S; x++) { int cn[6] = { 0 }, b = 0; for (int j = 0; j < SS; j++) for (int i = 0; i < SS; i++) cn[O[(y * SS + j) * W + x * SS + i]]++; for (int i = 1; i < 6; i++) if (cn[i] > cn[b]) b = i; int tot = SS * SS - cn[0]; fputc(tot * 2 >= SS * SS ? b ? b : 0 : 0, g); } fclose(g); return 0;
}
