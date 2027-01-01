// Path tracer of the "maquette" (see README.md in this folder).
//
//   trace bake   scene.bin out.f32  size spp night   lightmap, one texel per surface point
//   trace ground scene.bin out.f32  size spp night   light received by the ground
//   trace render scene.bin out.f32  camera.txt spp night   RGBA still, transparent background
//
// Everything is diffuse: what the lights and the bounces give can be stored
// once in a texture, the page only has to read it.
#include <math.h>
#include <omp.h>
#include <stdint.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

typedef struct { float x, y, z; } V;
static inline V v(float x, float y, float z) { return (V){x, y, z}; }
static inline V add(V a, V b) { return v(a.x + b.x, a.y + b.y, a.z + b.z); }
static inline V sub(V a, V b) { return v(a.x - b.x, a.y - b.y, a.z - b.z); }
static inline V mul(V a, float s) { return v(a.x * s, a.y * s, a.z * s); }
static inline V had(V a, V b) { return v(a.x * b.x, a.y * b.y, a.z * b.z); }
static inline float dot(V a, V b) { return a.x * b.x + a.y * b.y + a.z * b.z; }
static inline V cross(V a, V b) { return v(a.y * b.z - a.z * b.y, a.z * b.x - a.x * b.z, a.x * b.y - a.y * b.x); }
static inline V norm(V a) { float l = sqrtf(dot(a, a)); return l > 0 ? mul(a, 1 / l) : a; }

typedef struct { V p[3], n[3]; float uv[6]; int m; } Tri;      // p: positions
typedef struct { V a, e1, e2; } Fast;
typedef struct { V lo, hi; int left, count; } Node;
typedef struct { V albedo, emitDay, emitNight; } Mat;

static Tri *T; static Fast *F; static Node *N; static Mat *M; static int *ORD;
static int nT, nM, nN, night;
static float groundY = 0; static int hasGround = 1;
static V groundAlbedo;

// ---- random numbers (one generator per texel, so a bake is reproducible)
typedef struct { uint64_t s; } Rng;
static inline float rnd(Rng *r) {
  r->s = r->s * 6364136223846793005ULL + 1442695040888963407ULL;
  uint32_t x = (uint32_t)(((r->s >> 18) ^ r->s) >> 27), k = (uint32_t)(r->s >> 59);
  x = (x >> k) | (x << ((-k) & 31));
  return (x >> 8) * (1.0f / 16777216.0f);
}

// ---- bounding volumes
static V cen(int i) { return mul(add(add(T[i].p[0], T[i].p[1]), T[i].p[2]), 1 / 3.f); }
static float axis(V a, int k) { return k == 0 ? a.x : k == 1 ? a.y : a.z; }
static void grow(V *lo, V *hi, V p) {
  lo->x = fminf(lo->x, p.x); lo->y = fminf(lo->y, p.y); lo->z = fminf(lo->z, p.z);
  hi->x = fmaxf(hi->x, p.x); hi->y = fmaxf(hi->y, p.y); hi->z = fmaxf(hi->z, p.z);
}
static float area(V lo, V hi) { V d = sub(hi, lo); return d.x < 0 ? 0 : d.x * d.y + d.y * d.z + d.z * d.x; }
static void build(int id, int from, int count) {
  Node *n = &N[id]; n->lo = v(1e9, 1e9, 1e9); n->hi = v(-1e9, -1e9, -1e9);
  V cl = n->lo, ch = n->hi;
  for (int i = from; i < from + count; i++) {
    for (int k = 0; k < 3; k++) grow(&n->lo, &n->hi, T[ORD[i]].p[k]);
    grow(&cl, &ch, cen(ORD[i]));
  }
  n->left = from; n->count = count;
  if (count <= 4) return;
  enum { B = 16 };
  float best = area(n->lo, n->hi) * count; int ba = -1, bs = 0;
  for (int a = 0; a < 3; a++) {
    float lo = axis(cl, a), ext = axis(ch, a) - lo; if (ext < 1e-6f) continue;
    V bl[B], bh[B]; int c[B] = {0};
    for (int b = 0; b < B; b++) bl[b] = v(1e9, 1e9, 1e9), bh[b] = v(-1e9, -1e9, -1e9);
    for (int i = from; i < from + count; i++) {
      int b = (int)((axis(cen(ORD[i]), a) - lo) / ext * B); if (b >= B) b = B - 1;
      c[b]++; for (int k = 0; k < 3; k++) grow(&bl[b], &bh[b], T[ORD[i]].p[k]);
    }
    for (int s = 1; s < B; s++) {
      V l1 = v(1e9, 1e9, 1e9), h1 = v(-1e9, -1e9, -1e9), l2 = l1, h2 = h1; int c1 = 0, c2 = 0;
      for (int b = 0; b < B; b++) if (c[b]) {
        if (b < s) { grow(&l1, &h1, bl[b]); grow(&l1, &h1, bh[b]); c1 += c[b]; }
        else { grow(&l2, &h2, bl[b]); grow(&l2, &h2, bh[b]); c2 += c[b]; }
      }
      if (!c1 || !c2) continue;
      float cost = area(l1, h1) * c1 + area(l2, h2) * c2;
      if (cost < best) best = cost, ba = a, bs = s;
    }
  }
  if (ba < 0) return;
  float lo = axis(cl, ba), ext = axis(ch, ba) - lo; int i = from, j = from + count - 1;
  while (i <= j) {
    int b = (int)((axis(cen(ORD[i]), ba) - lo) / ext * B); if (b >= B) b = B - 1;
    if (b < bs) i++; else { int t = ORD[i]; ORD[i] = ORD[j]; ORD[j--] = t; }
  }
  int c1 = i - from; if (!c1 || c1 == count) return;
  int l = nN; nN += 2; n->left = l; n->count = 0;
  build(l, from, c1); build(l + 1, i, count - c1);
}
static inline float slab(const Node *n, V o, V inv, float tmax) {
  float a = (n->lo.x - o.x) * inv.x, b = (n->hi.x - o.x) * inv.x, t0 = fminf(a, b), t1 = fmaxf(a, b);
  a = (n->lo.y - o.y) * inv.y; b = (n->hi.y - o.y) * inv.y; t0 = fmaxf(t0, fminf(a, b)); t1 = fminf(t1, fmaxf(a, b));
  a = (n->lo.z - o.z) * inv.z; b = (n->hi.z - o.z) * inv.z; t0 = fmaxf(t0, fminf(a, b)); t1 = fminf(t1, fmaxf(a, b));
  return t1 >= fmaxf(t0, 0) && t0 < tmax ? t0 : 1e30f;
}
typedef struct { float t, u, v; int tri; } Hit;                 // tri -2: ground
static int trace(V o, V d, float tmax, Hit *h, int any) {
  V inv = v(1 / d.x, 1 / d.y, 1 / d.z); int st[64], sp = 0; h->t = tmax; h->tri = -1;
  if (hasGround && d.y < -1e-6f) { float t = (groundY - o.y) / d.y; if (t > 1e-4f && t < h->t) { h->t = t; h->tri = -2; if (any) return 1; } }
  if (slab(&N[0], o, inv, h->t) < 1e29f) st[sp++] = 0;
  while (sp) {
    const Node *n = &N[st[--sp]];
    if (n->count) {
      for (int i = n->left; i < n->left + n->count; i++) {
        const Fast *f = &F[i]; V p = cross(d, f->e2); float det = dot(f->e1, p);
        if (fabsf(det) < 1e-12f) continue;
        float id = 1 / det; V s = sub(o, f->a); float u = dot(s, p) * id; if (u < 0 || u > 1) continue;
        V q = cross(s, f->e1); float w = dot(d, q) * id; if (w < 0 || u + w > 1) continue;
        float t = dot(f->e2, q) * id;
        if (t > 1e-4f && t < h->t) { h->t = t; h->u = u; h->v = w; h->tri = ORD[i]; if (any) return 1; }
      }
    } else {
      float a = slab(&N[n->left], o, inv, h->t), b = slab(&N[n->left + 1], o, inv, h->t);
      if (a < b) { if (b < 1e29f) st[sp++] = n->left + 1; if (a < 1e29f) st[sp++] = n->left; }
      else { if (a < 1e29f) st[sp++] = n->left; if (b < 1e29f) st[sp++] = n->left + 1; }
    }
  }
  return h->tri != -1;
}

// ---- light: a large soft sun and a sky (day), a pale moon (night)
// Brings the light of an open surface close to 1, so white stays just below it.
static float expo = 1;
static V sunDir, sunCol; static float sunR;
static V sky(V d) {
  float h = d.y * 0.5f + 0.5f;
  if (night) return add(mul(v(0.055f, 0.040f, 0.095f), 1 - h), mul(v(0.150f, 0.120f, 0.255f), h));
  return add(mul(v(0.62f, 0.56f, 0.70f), 1 - h), mul(v(0.70f, 0.68f, 0.84f), h));
}
static void basis(V n, V *t, V *b) {
  V a = fabsf(n.x) > .9f ? v(0, 1, 0) : v(1, 0, 0); *t = norm(cross(a, n)); *b = cross(n, *t);
}
static V cosine(V n, Rng *r) {
  float a = 6.2831853f * rnd(r), q = rnd(r), s = sqrtf(q); V t, b; basis(n, &t, &b);
  return norm(add(add(mul(t, s * cosf(a)), mul(b, s * sinf(a))), mul(n, sqrtf(1 - q))));
}
static V sun(V p, V n, Rng *r) {
  V t, b; basis(sunDir, &t, &b); float a = 6.2831853f * rnd(r), s = sqrtf(rnd(r)) * sunR;
  V d = norm(add(sunDir, add(mul(t, s * cosf(a)), mul(b, s * sinf(a))))); float c = dot(n, d); Hit h;
  if (c <= 0 || trace(p, d, 1e9, &h, 1)) return v(0, 0, 0);
  return mul(sunCol, c);
}
static void surface(const Hit *h, V o, V d, V *p, V *n, Mat *m) {
  *p = add(o, mul(d, h->t));
  if (h->tri == -2) { *n = v(0, 1, 0); m->albedo = groundAlbedo; m->emitDay = m->emitNight = v(0, 0, 0); return; }
  const Tri *t = &T[h->tri]; float w = 1 - h->u - h->v;
  *n = norm(add(add(mul(t->n[0], w), mul(t->n[1], h->u)), mul(t->n[2], h->v)));
  V g = norm(cross(sub(t->p[1], t->p[0]), sub(t->p[2], t->p[0]))); if (dot(g, *n) < 0) g = mul(g, -1);
  if (dot(g, d) > 0) *n = mul(*n, -1), g = mul(g, -1);
  *p = add(*p, mul(g, 2e-3f)); *m = M[t->m];
}
// The ball is a small, strong lamp at night: it is aimed at, not met by chance.
static int lampMat = -1; static V lampAt; static float lampR;
static V lamp(V p, V n, Rng *r) {
  if (!night || lampMat < 0) return v(0, 0, 0);
  V w = sub(lampAt, p); float d2 = dot(w, w); if (d2 <= lampR * lampR * 1.02f) return v(0, 0, 0);
  float cmax = sqrtf(1 - lampR * lampR / d2), c = 1 - rnd(r) * (1 - cmax), s = sqrtf(fmaxf(0, 1 - c * c)), a = 6.2831853f * rnd(r);
  w = norm(w); V t = norm(fabsf(w.y) < .9f ? cross(w, v(0, 1, 0)) : cross(w, v(1, 0, 0))), b = cross(w, t);
  V d = add(mul(w, c), add(mul(t, s * cosf(a)), mul(b, s * sinf(a)))); float f = dot(n, d); if (f <= 0) return v(0, 0, 0);
  Hit h; if (!trace(p, d, 1e9, &h, 0) || h.tri < 0 || T[h.tri].m != lampMat) return v(0, 0, 0);
  return mul(M[lampMat].emitNight, f * 2 * (1 - cmax));
}
// Light arriving on a point (not yet multiplied by its own colour).
static V gather(V p, V n, Rng *r, int depth) {
  V L = v(0, 0, 0), T0 = v(1, 1, 1);
  for (int k = 0; k < depth; k++) {
    L = add(L, had(T0, add(sun(p, n, r), lamp(p, n, r))));
    V d = cosine(n, r); Hit h;
    if (!trace(p, d, 1e9, &h, 0)) { L = add(L, had(T0, sky(d))); break; }
    V q, m; Mat mt; surface(&h, p, d, &q, &m, &mt);
    if (h.tri < 0 || T[h.tri].m != lampMat) L = add(L, had(T0, night ? mt.emitNight : mt.emitDay));
    T0 = had(T0, mt.albedo); p = q; n = m;
  }
  return L;
}
static V clampV(V a, float m) { float k = fmaxf(a.x, fmaxf(a.y, a.z)); return k > m ? mul(a, m / k) : a; }

/* One pixel of an image: light, colour and direction of what it shows. */
typedef struct { V irr, alb, extra, n, light; float solid, ground; } Px;

int main(int argc, char **argv) {
  if (argc < 7) return 1;
  const char *mode = argv[1]; night = atoi(argv[6]); int spp = atoi(argv[5]);
  FILE *f = fopen(argv[2], "rb"); int32_t head[4]; if (!f || fread(head, 4, 4, f) != 4) return 2;
  nT = head[0]; nM = head[1]; hasGround = head[2];
  M = malloc(sizeof(Mat) * nM); T = malloc(sizeof(Tri) * nT);
  if (fread(M, sizeof(Mat), nM, f) != (size_t)nM || fread(T, sizeof(Tri), nT, f) != (size_t)nT) return 3;
  fclose(f);
  ORD = malloc(sizeof(int) * nT); N = malloc(sizeof(Node) * (2 * nT + 2)); F = malloc(sizeof(Fast) * nT);
  for (int i = 0; i < nT; i++) ORD[i] = i;
  nN = 1; build(0, 0, nT);
  for (int i = 0; i < nT; i++) { Tri *t = &T[ORD[i]]; F[i] = (Fast){t->p[0], sub(t->p[1], t->p[0]), sub(t->p[2], t->p[0])}; }
  if (head[3]) {                                               // the lamp: middle of its triangles
    lampMat = head[3] - 1; V lo = v(1e9, 1e9, 1e9), hi = v(-1e9, -1e9, -1e9);
    for (int i = 0; i < nT; i++) if (T[i].m == lampMat) for (int q = 0; q < 3; q++) { V a = T[i].p[q]; lo = v(fminf(lo.x, a.x), fminf(lo.y, a.y), fminf(lo.z, a.z)); hi = v(fmaxf(hi.x, a.x), fmaxf(hi.y, a.y), fmaxf(hi.z, a.z)); }
    if (hi.x < lo.x) lampMat = -1; else lampAt = mul(add(lo, hi), .5f), lampR = (hi.x - lo.x) * .5f;
  }
  sunDir = norm(v(-0.60f, 0.86f, 0.36f)); sunR = night ? 0.20f : 0.13f;
  sunCol = night ? v(0.150f, 0.130f, 0.270f) : v(0.98f, 0.80f, 0.68f);
  expo = night ? 1.0f : 0.72f;
  groundAlbedo = night ? v(0.030f, 0.018f, 0.045f) : v(0.80f, 0.77f, 0.85f);

  if (!strcmp(mode, "bake") || !strcmp(mode, "ground")) {
    int S = atoi(argv[4]), ground = mode[0] == 'g'; float *out = calloc((size_t)S * S * 4, 4);
    float gx0 = 0, gz0 = 0, gs = 1;
    if (ground) sscanf(argv[7], "%f,%f,%f", &gx0, &gz0, &gs);
    int *own = malloc(sizeof(int) * (size_t)S * S); memset(own, -1, sizeof(int) * (size_t)S * S);
    // which triangle covers each texel
    if (!ground) for (int i = 0; i < nT; i++) {
      float *u = T[i].uv, x0 = fminf(u[0], fminf(u[2], u[4])) * S, x1 = fmaxf(u[0], fmaxf(u[2], u[4])) * S;
      float y0 = fminf(u[1], fminf(u[3], u[5])) * S, y1 = fmaxf(u[1], fmaxf(u[3], u[5])) * S;
      float A = (u[2] - u[0]) * (u[5] - u[1]) - (u[4] - u[0]) * (u[3] - u[1]); if (fabsf(A) < 1e-14f) continue;
      for (int y = (int)floorf(y0 - .5f); y <= (int)ceilf(y1); y++) for (int x = (int)floorf(x0 - .5f); x <= (int)ceilf(x1); x++) {
        if (x < 0 || y < 0 || x >= S || y >= S) continue;
        float px = (x + .5f) / S, py = (y + .5f) / S;
        float a = ((px - u[0]) * (u[5] - u[1]) - (u[4] - u[0]) * (py - u[1])) / A, b = ((u[2] - u[0]) * (py - u[1]) - (px - u[0]) * (u[3] - u[1])) / A;
        float e = 1e-4f; if (a < -e || b < -e || a + b > 1 + e) continue;
        own[(size_t)y * S + x] = i;
      }
    }
    #pragma omp parallel for schedule(dynamic, 4)
    for (int y = 0; y < S; y++) for (int x = 0; x < S; x++) {
      size_t k = (size_t)y * S + x; V p, n; Rng r = {k * 7919ULL + 1000003ULL}; rnd(&r);
      if (ground) { p = v(gx0 + (x + .5f) / S * gs, groundY + 1e-3f, gz0 + (y + .5f) / S * gs); n = v(0, 1, 0); }
      else {
        if (own[k] < 0) continue;
        Tri *t = &T[own[k]]; float *u = t->uv, px = (x + .5f) / S, py = (y + .5f) / S;
        float A = (u[2] - u[0]) * (u[5] - u[1]) - (u[4] - u[0]) * (u[3] - u[1]);
        float a = ((px - u[0]) * (u[5] - u[1]) - (u[4] - u[0]) * (py - u[1])) / A, b = ((u[2] - u[0]) * (py - u[1]) - (px - u[0]) * (u[3] - u[1])) / A, w = 1 - a - b;
        p = add(add(mul(t->p[0], w), mul(t->p[1], a)), mul(t->p[2], b)); n = norm(add(add(mul(t->n[0], w), mul(t->n[1], a)), mul(t->n[2], b)));
        V g = norm(cross(sub(t->p[1], t->p[0]), sub(t->p[2], t->p[0]))); if (dot(g, n) < 0) g = mul(g, -1);
        p = add(p, mul(g, 3e-3f));
      }
      V s = v(0, 0, 0); for (int i = 0; i < spp; i++) s = add(s, clampV(gather(p, n, &r, 6), 12));
      s = mul(s, expo / spp); out[k * 4] = s.x; out[k * 4 + 1] = s.y; out[k * 4 + 2] = s.z; out[k * 4 + 3] = 1;
    }
    if (ground) {                                                // 1 = the light of an empty ground
      Rng r0 = {42}; V ref = v(0, 0, 0); for (int i = 0; i < 40000; i++) ref = add(ref, gather(v(900, groundY + 1e-3f, 900), v(0, 1, 0), &r0, 6)); ref = mul(ref, expo / 40000.f);
      for (size_t k = 0; k < (size_t)S * S; k++) out[k * 4] /= ref.x, out[k * 4 + 1] /= ref.y, out[k * 4 + 2] /= ref.z;
    }
    f = fopen(argv[3], "wb"); fwrite(out, 4, (size_t)S * S * 4, f); fclose(f);
  } else {
    // camera.txt: width height  eye  target  vertical-fov  shift-x shift-y  ground(0/1)
    int W, H, showGround; float e[3], t[3], fov, sx, sy; f = fopen(argv[4], "r");
    if (fscanf(f, "%d %d %f %f %f %f %f %f %f %f %f %d", &W, &H, e, e + 1, e + 2, t, t + 1, t + 2, &fov, &sx, &sy, &showGround) != 12) return 4;
    fclose(f); V eye = v(e[0], e[1], e[2]), fw = norm(sub(v(t[0], t[1], t[2]), eye)), rt = norm(cross(fw, v(0, 1, 0))), up = cross(rt, fw);
    float k = tanf(fov * .5f * 3.14159265f / 180); float *out = calloc((size_t)W * H * 4, 4);
    // light of the empty ground: what is missing from it is the shadow
    Rng r0 = {42}; V ref = v(0, 0, 0); for (int i = 0; i < 20000; i++) ref = add(ref, gather(v(900, groundY + 1e-3f, 900), v(0, 1, 0), &r0, 6)); ref = mul(ref, 1 / 20000.f);
    size_t Z = (size_t)W * H; Px *A = calloc(Z, sizeof(Px)), *B = calloc(Z, sizeof(Px));
    #pragma omp parallel for schedule(dynamic, 2)
    for (int y = 0; y < H; y++) for (int x = 0; x < W; x++) {
      Rng r = {(size_t)y * W * 104729ULL + x * 7919ULL + 17}; rnd(&r); Px c = {0};
      for (int i = 0; i < spp; i++) {
        float px = ((x + rnd(&r)) / W * 2 - 1) * k * W / H + sx, py = (1 - (y + rnd(&r)) / H * 2) * k + sy;
        V d = norm(add(fw, add(mul(rt, px), mul(up, py)))); Hit h; if (!trace(eye, d, 1e9, &h, 0)) continue;
        V p, n; Mat m; surface(&h, eye, d, &p, &n, &m);
        if (h.tri == -2) {
          if (!showGround) continue;
          V L = gather(p, n, &r, 3); c.ground += 1;
          c.light = add(c.light, v(L.x / ref.x - 1, L.y / ref.y - 1, L.z / ref.z - 1));
          continue;
        }
        V L = gather(p, n, &r, 5), e = night ? m.emitNight : m.emitDay;
        if (night && lampMat >= 0 && T[h.tri].m == lampMat) {   // seen by the eye, softer than what it gives
          float u = powf(fmaxf(0, -dot(n, d)), 1.6f); L = v(0, 0, 0); e = add(mul(v(.90f, .30f, .13f), 1 - u), mul(v(1.5f, .86f, .52f), u));
        }
        float fr = powf(1 - fmaxf(0, -dot(n, d)), 4) * .10f; V rf = sub(d, mul(n, 2 * dot(d, n)));
        c.irr = add(c.irr, mul(clampV(L, 8), expo)); c.extra = add(c.extra, add(mul(e, expo), mul(sky(rf), fr)));
        c.alb = add(c.alb, m.albedo); c.n = add(c.n, n); c.solid += 1;
      }
      float q = 1.f / spp, o = c.solid > 0 ? 1 / c.solid : 0, g = c.ground > 0 ? 1 / c.ground : 0;
      c.irr = mul(c.irr, o); c.alb = mul(c.alb, o); c.extra = mul(c.extra, o); c.n = mul(c.n, o); c.light = mul(c.light, g); c.solid *= q; c.ground *= q;
      A[(size_t)y * W + x] = c;
    }
    // smooth the grain of the light without crossing edges, colours or shadows
    for (int pass = 0; pass < 5; pass++) {
      int st = 1 << pass; static const float K[3] = {.375f, .25f, .0625f};
      #pragma omp parallel for schedule(dynamic, 8)
      for (int y = 0; y < H; y++) for (int x = 0; x < W; x++) {
        Px c = A[(size_t)y * W + x]; V I = v(0, 0, 0), G = v(0, 0, 0); float wi = 1e-9f, wg = 1e-9f;
        for (int j = -2; j <= 2; j++) for (int i = -2; i <= 2; i++) {
          int X = x + i * st, Y = y + j * st; if (X < 0 || Y < 0 || X >= W || Y >= H) continue;
          Px *o = &A[(size_t)Y * W + X]; float w = K[abs(i)] * K[abs(j)];
          V dn = sub(c.n, o->n), da = sub(c.alb, o->alb), dl = sub(c.irr, o->irr), dg = sub(c.light, o->light);
          float s1 = .55f / (1 + pass), s2 = .9f / (1 + pass) * (1 + (night ? fabsf(c.light.x) : 0));
          float a = w * o->solid * expf(-dot(dn, dn) * 26 - dot(da, da) * 60 - dot(dl, dl) / (s1 * s1)), b = w * o->ground * expf(-dot(dg, dg) / (s2 * s2));
          I = add(I, mul(o->irr, a)); wi += a; G = add(G, mul(o->light, b)); wg += b;
        }
        if (wi > 1e-6f) c.irr = mul(I, 1 / wi);
        if (wg > 1e-6f) c.light = mul(G, 1 / wg);
        B[(size_t)y * W + x] = c;
      }
      Px *t = A; A = B; B = t;
    }
    for (size_t i = 0; i < Z; i++) {
      Px c = A[i]; V L = mul(add(had(c.alb, c.irr), c.extra), c.solid); float a = c.solid;
      // on the ground: a plum shadow where light is missing, a glow where it is added
      float l = c.light.x * .3f + c.light.y * .6f + c.light.z * .1f, shade = fmaxf(0, -l) * c.ground;
      a += shade; L = add(L, mul(v(0.10f, 0.055f, 0.16f), night ? 0 : shade));
      if (night) { V bg = v(.0130f, .0070f, .0212f); float *gl = &c.light.x, *bb = &bg.x, *LL = &L.x; for (int q = 0; q < 3; q++) LL[q] += .5f * tanhf(fmaxf(0, gl[q]) * bb[q] * 2) * c.ground; }
      out[i * 4] = L.x; out[i * 4 + 1] = L.y; out[i * 4 + 2] = L.z; out[i * 4 + 3] = a;      // premultiplied
    }
    f = fopen(argv[3], "wb"); fwrite(out, 4, (size_t)W * H * 4, f); fclose(f);
  }
  return 0;
}
