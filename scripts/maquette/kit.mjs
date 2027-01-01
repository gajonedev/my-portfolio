// Building blocks of the maquette: soft solids made of patches. A patch is a
// piece of surface with its own rectangle in the light texture (see build.mjs).
import { ShapeUtils, Vector2 } from "three";

const TAU = Math.PI * 2;
export const V = {
  add: (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]],
  sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
  mul: (a, s) => [a[0] * s, a[1] * s, a[2] * s],
  dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
  cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  len: (a) => Math.hypot(...a),
  norm: (a) => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; },
};

/** Polyline with rounded corners. Normals point to the right of the direction. */
export function rounded(points, radius, { closed = false, steps = 5 } = {}) {
  const out = [], n = points.length;
  const push = (x, y, nx, ny) => {
    const last = out[out.length - 1];
    if (last && Math.hypot(last.x - x, last.y - y) < 1e-6 && Math.hypot(last.nx - nx, last.ny - ny) < 1e-3) return;
    out.push({ x, y, nx, ny });
  };
  for (let i = 0; i < n; i++) {
    const p = points[i], r = typeof radius === "number" ? radius : (radius[i] ?? 0);
    const a = points[(i - 1 + n) % n], b = points[(i + 1) % n];
    const end = !closed && (i === 0 || i === n - 1);
    const d1 = [p[0] - a[0], p[1] - a[1]], d2 = [b[0] - p[0], b[1] - p[1]];
    const l1 = Math.hypot(...d1) || 1, l2 = Math.hypot(...d2) || 1;
    d1[0] /= l1; d1[1] /= l1; d2[0] /= l2; d2[1] /= l2;
    const n1 = [d1[1], -d1[0]], n2 = [d2[1], -d2[0]];
    if (end) { const m = i === 0 ? n2 : n1; push(p[0], p[1], m[0], m[1]); continue; }
    const turn = Math.atan2(d1[0] * d2[1] - d1[1] * d2[0], d1[0] * d2[0] + d1[1] * d2[1]);
    if (Math.abs(turn) < 1e-4) { push(p[0], p[1], n1[0], n1[1]); continue; }
    const rr = Math.min(r, (Math.min(l1, l2) * 0.499) / Math.tan(Math.abs(turn) / 2));
    if (rr < 1e-5) { push(p[0], p[1], n1[0], n1[1]); push(p[0], p[1], n2[0], n2[1]); continue; }
    const cut = rr * Math.tan(Math.abs(turn) / 2), s = Math.sign(turn);
    const c = [p[0] - d1[0] * cut - n1[0] * rr * s, p[1] - d1[1] * cut - n1[1] * rr * s];
    const k = Math.max(1, Math.round((steps * Math.abs(turn)) / (Math.PI / 2)));
    for (let j = 0; j <= k; j++) {
      const t = (turn * j) / k, cs = Math.cos(t), sn = Math.sin(t);
      const nx = n1[0] * cs - n1[1] * sn, ny = n1[0] * sn + n1[1] * cs;
      push(c[0] + nx * rr * s, c[1] + ny * rr * s, nx, ny);
    }
  }
  return out;
}

const lengths = (pts, close) => {
  const out = [0];
  for (let i = 1; i < pts.length + (close ? 1 : 0); i++) {
    const a = pts[i - 1], b = pts[i % pts.length];
    out.push(out[i - 1] + Math.hypot(b.x - a.x, b.y - a.y));
  }
  return out;
};

function grid(nu, nv, w, h, at) {
  const g = { P: [], N: [], UV: [], I: [], w, h };
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
    const { p, n, u, v } = at(i, j);
    g.P.push(p); g.N.push(V.norm(n)); g.UV.push([u, v]);
  }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
    const a = j * (nu + 1) + i, b = a + 1, c = a + nu + 1, d = c + 1;
    for (const t of [[a, b, d], [a, d, c]]) {
      const [x, y, z] = t.map((k) => g.P[k]);
      if (V.len(V.cross(V.sub(y, x), V.sub(z, x))) > 1e-9) g.I.push(...t);
    }
  }
  return g;
}

/** Solid of revolution around y. Profile: [r, y] from the top down. */
export function lathe(profile, { round = 0.06, seg, from = 0, to = TAU, steps = 4 } = {}) {
  const pts = rounded(profile, round, { steps });
  const len = lengths(pts), total = len[len.length - 1];
  const R = Math.max(...pts.map((p) => p.x));
  const n = seg ?? Math.max(14, Math.min(72, Math.round(18 + R * 16)));
  const su = Math.max(3, Math.round((n * (to - from)) / TAU));
  return [grid(su, pts.length - 1, R * (to - from), total, (i, j) => {
    const a = from + ((to - from) * i) / su, q = pts[j], c = Math.cos(a), s = Math.sin(a);
    return { p: [q.x * c, q.y, q.x * s], n: [-q.nx * c, -q.ny, -q.nx * s], u: i / su, v: len[j] / total };
  })];
}

export function sphere(r, { seg, rings } = {}) {
  const su = seg ?? Math.max(14, Math.round(14 + r * 26)), sv = rings ?? Math.round(su * 0.6);
  return [grid(su, sv, r * TAU, r * Math.PI, (i, j) => {
    const a = (TAU * i) / su, b = (Math.PI * j) / sv, n = [Math.sin(b) * Math.cos(a), Math.cos(b), Math.sin(b) * Math.sin(a)];
    return { p: V.mul(n, r), n, u: i / su, v: j / sv };
  })];
}

/** Outline helpers, counter-clockwise in the xy plane. */
export const rect = (w, h, r, x = 0, y = 0, steps = 6) =>
  rounded([[x - w / 2, y - h / 2], [x + w / 2, y - h / 2], [x + w / 2, y + h / 2], [x - w / 2, y + h / 2]], r, { closed: true, steps });
export const arch = (w, h, r = 0.05, seg = 26) => {
  const R = w / 2, top = [];
  for (let i = 0; i <= seg; i++) { const a = (Math.PI * i) / seg; top.push([R * Math.cos(a), h - R + R * Math.sin(a)]); }
  return rounded([[-R, 0], [R, 0], ...top], [r, r, ...top.map(() => 0.4)], { closed: true, steps: 3 });
};

/** Gateway in one outline: outer arch, then the opening. */
export const gateway = (w, h, t, seg = 26) => {
  const R = w / 2, r = R - t, pts = [[-R, -0.12], [-r, -0.12]], top = h - R;
  for (let i = seg; i >= 0; i--) { const a = (Math.PI * i) / seg; pts.push([r * Math.cos(a), top + r * Math.sin(a)]); }
  pts.push([r, -0.12], [R, -0.12]);
  for (let i = 0; i <= seg; i++) { const a = (Math.PI * i) / seg; pts.push([R * Math.cos(a), top + R * Math.sin(a)]); }
  const radii = pts.map((_, i) => (i < 2 || i === seg + 3 || i === seg + 4 ? 0.001 : 0.4));
  return rounded(pts, radii, { closed: true, steps: 1 });
};

/** Outline pushed along z, with soft edges. `holes` are outlines too. */
export function extrude(outline, depth, { bevel = 0.05, holes = [], steps = 3, back = true } = {}) {
  const patches = [], Z = depth / 2;
  const prof = [];
  for (let i = 0; i <= steps; i++) { const a = (Math.PI / 2) * (i / steps); prof.push({ o: bevel * (1 - Math.sin(a)), z: Z - bevel * (1 - Math.cos(a)), nz: Math.cos(a), nn: Math.sin(a) }); }
  const all = [...prof, ...prof.slice().reverse().map((q) => ({ ...q, z: -q.z, nz: -q.nz }))];
  const acc = [0]; for (let j = 1; j < all.length; j++) acc.push(acc[j - 1] + Math.hypot(all[j].o - all[j - 1].o, all[j].z - all[j - 1].z));
  const side = (loop, sign) => {
    const L = lengths(loop, true), total = L[L.length - 1], n = loop.length;
    patches.push(grid(n, all.length - 1, total, acc[acc.length - 1], (i, j) => {
      const q = loop[i % n], f = all[j], nx = q.nx * sign, ny = q.ny * sign;
      return { p: [q.x - nx * f.o, q.y - ny * f.o, f.z], n: [nx * f.nn, ny * f.nn, f.nz], u: L[i] / total, v: acc[j] / acc[acc.length - 1] };
    }));
  };
  side(outline, 1); holes.forEach((hole) => side(hole, -1));
  const inset = (loop, sign) => loop.map((q) => new Vector2(q.x - q.nx * sign * bevel, q.y - q.ny * sign * bevel));
  const o = inset(outline, 1), hs = holes.map((x) => inset(x, -1)), flat = [...o, ...hs.flat()];
  const faces = ShapeUtils.triangulateShape(o, hs);
  const x0 = Math.min(...o.map((p) => p.x)), x1 = Math.max(...o.map((p) => p.x)), y0 = Math.min(...o.map((p) => p.y)), y1 = Math.max(...o.map((p) => p.y));
  for (const s of back ? [1, -1] : [1]) patches.push({
    P: flat.map((p) => [p.x, p.y, Z * s]), N: flat.map(() => [0, 0, s]),
    UV: flat.map((p) => [(p.x - x0) / (x1 - x0), (p.y - y0) / (y1 - y0)]), I: faces.flat(), w: x1 - x0, h: y1 - y0,
  });
  return patches;
}
export const box = (w, h, d, { r = 0.08, bevel = 0.04 } = {}) => extrude(rect(w, h, r), d, { bevel });

/** Slab lying on the ground: outline in plan, thickness upwards. */
export const slab = (outline, h, o) => place(extrude(outline, h, o), { rx: -Math.PI / 2, at: [0, h / 2, 0] });

/**
 * Grooved road along a curve, with round ends like the strokes of the logo.
 * `frames`: [{ p, t }] position and horizontal direction.
 */
export function road(frames, { width = 1.15, height = 0.24, groove = 0.44, depth = 0.11 } = {}) {
  const W = width / 2, half = [], k = 6;
  // from the middle of the groove to the outer foot
  const R = (groove * groove + depth * depth) / (2 * depth), A = Math.asin(groove / R);
  for (let i = 0; i <= k; i++) { const a = (A * i) / k; half.push({ x: R * Math.sin(a), y: height - depth + R * (1 - Math.cos(a)), nx: -Math.sin(a), ny: Math.cos(a) }); }
  const edge = rounded([[groove, height], [W, height], [W, 0]], 0.07, { steps: 4 }).map((q) => ({ x: q.x, y: q.y, nx: -q.nx, ny: -q.ny }));
  half.push(...edge);
  const full = [...half.slice(1).reverse().map((q) => ({ ...q, x: -q.x, nx: -q.nx })), ...half];
  const LF = lengths(full), LH = lengths(half);
  const D = [0]; for (let i = 1; i < frames.length; i++) D.push(D[i - 1] + V.len(V.sub(frames[i].p, frames[i - 1].p)));
  const total = D[D.length - 1], side = (t) => V.norm([-t[2], 0, t[0]]);
  const body = grid(frames.length - 1, full.length - 1, total, LF[LF.length - 1], (i, j) => {
    const { p, t } = frames[i], s = side(t), q = full[j];
    return { p: [p[0] + s[0] * q.x, p[1] + q.y, p[2] + s[2] * q.x], n: [s[0] * q.nx, q.ny, s[2] * q.nx], u: D[i] / total, v: LF[j] / LF[LF.length - 1] };
  });
  const cap = (f, sign) => grid(20, half.length - 1, W * Math.PI, LH[LH.length - 1], (i, j) => {
    const a = Math.PI * (i / 20), s = side(f.t), t = V.norm([f.t[0], 0, f.t[2]]), c = Math.cos(a), d = Math.sin(a) * sign, q = half[j];
    const dir = [s[0] * c + t[0] * d, 0, s[2] * c + t[2] * d];
    return { p: [f.p[0] + dir[0] * q.x, f.p[1] + q.y, f.p[2] + dir[2] * q.x], n: [dir[0] * q.nx, q.ny, dir[2] * q.nx], u: i / 20, v: LH[j] / LH[LH.length - 1] };
  });
  return [body, cap(frames[0], -1), cap(frames[frames.length - 1], 1)];
}

/** Rotations (x, then z, then y), scale and translation. */
export function place(patches, { at = [0, 0, 0], rx = 0, ry = 0, rz = 0, s = 1 } = {}) {
  const turn = (p) => {
    let [x, y, z] = p;
    [y, z] = [y * Math.cos(rx) - z * Math.sin(rx), y * Math.sin(rx) + z * Math.cos(rx)];
    [x, y] = [x * Math.cos(rz) - y * Math.sin(rz), x * Math.sin(rz) + y * Math.cos(rz)];
    [x, z] = [x * Math.cos(ry) + z * Math.sin(ry), -x * Math.sin(ry) + z * Math.cos(ry)];
    return [x, y, z];
  };
  return patches.map((g) => ({ ...g, w: g.w * s, h: g.h * s, P: g.P.map((p) => V.add(V.mul(turn(p), s), at)), N: g.N.map(turn) }));
}

/** List of { patches, mat } with chainable placement. */
export class Group {
  constructor() { this.items = []; }
  add(patches, mat, where) { this.items.push({ patches: where ? place(patches, where) : patches, mat }); return this; }
  join(group, where) { group.items.forEach((i) => this.items.push({ patches: where ? place(i.patches, where) : i.patches, mat: i.mat })); return this; }
}
