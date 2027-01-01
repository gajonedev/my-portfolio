// The maquette: one road from end to end, and what a digital solution is made
// of along the way. Units are free; y is up, the road starts in front (+z).
import { CatmullRomCurve3, Vector3 } from "three";
import { Group, V, box, extrude, gateway, lathe, rect, road, rounded, slab, sphere } from "./kit.mjs";

// Colours (sRGB) and the light some surfaces give at night.
export const MATERIALS = {
  porcelain: { color: "#FBF8FD" },
  lilac: { color: "#DCD0EA" },
  mauve: { color: "#B7A2D0" },
  plum: { color: "#7B6199" },
  aubergine: { color: "#3E2B50" },
  apricot: { color: "#F2A07E" },
  // screens and lamps: lit at night
  screen: { color: "#FAF7FE", night: [0.62, 0.5, 0.86] },
  tile: { color: "#CDBDE2", night: [0.36, 0.26, 0.58] },
  lamp: { color: "#F2A07E", night: [3.4, 1.5, 0.72] },
  slit: { color: "#F2A07E", night: [2.0, 0.82, 0.4] },
};

/** Only used by the still images: the live scene draws its own ball. */
export const EXTRA = {
  ball: { color: "#F2A07E", night: [3.4, 1.5, 0.72] },
  window: { color: "#E6DCF1", night: [1.0, 0.6, 0.44] },
};

export const BALL = 0.46;
const ROAD_TOP = 0.24 - 0.11;

// ---- the road
const route = [
  [-8.6, 0, 7.4], [-5.6, 0, 7.0], [-2.9, 0, 4.9], [-1.2, 0, 2.0], [1.4, 0, 0.2],
  [4.6, 0, -0.9], [7.0, 0, -2.9], [7.3, 0.35, -6.0], [7.4, 1.25, -8.9], [9.6, 2.1, -11.0],
  [12.4, 2.2, -11.6], [15.4, 2.2, -11.8],
];
const curve = new CatmullRomCurve3(route.map((p) => new Vector3(...p)), false, "centripetal");
const N = 190;
export const frames = Array.from({ length: N + 1 }, (_, i) => {
  const p = curve.getPointAt(i / N), t = curve.getTangentAt(i / N);
  return { p: [p.x, Math.max(0, p.y), p.z], t: V.norm([t.x, 0, t.z]) };
});
const nearest = (x, z) => frames.reduce((a, f) => (Math.hypot(f.p[0] - x, f.p[2] - z) < Math.hypot(a.p[0] - x, a.p[2] - z) ? f : a));
const heading = (f) => Math.atan2(f.t[0], f.t[2]);               // ry that turns +z along the road
/** Centre of the ball along the road. */
export const ballPath = frames.map((f) => [f.p[0], f.p[1] + ROAD_TOP + BALL, f.p[2]]);

// ---- small things
export const tree = (h = 1.5, r = 0.52, mat = "mauve") => new Group()
  .add(lathe([[0, h], [0.045, h], [0.045, 0]], { round: 0.02, seg: 8 }), "aubergine")
  .add(sphere(r, { seg: 26 }), mat, { at: [0, h, 0] });

export const person = (s = 1) => new Group()
  .add(lathe([[0, 0.56], [0.1, 0.55], [0.125, 0.42], [0.075, 0]], { round: 0.05, seg: 14 }), "aubergine", { s })
  .add(sphere(0.085, { seg: 14 }), "aubergine", { at: [0, 0.69 * s, 0], s });

/** Stack of discs: what keeps the memory of the system. */
export const discs = (n, r = 0.95, mats = ["porcelain", "lilac"], h = 0.46) => {
  const g = new Group(), gap = 0.09;
  for (let i = 0; i < n; i++) {
    const y = i * (h + gap);
    const top = i < n - 1 ? r - 0.16 : 0;                        // covered faces are left out
    g.add(lathe([[top, y + h], [r, y + h], [r, y], [i ? r - 0.16 : r, y]].slice(0, i ? 4 : 3), { round: 0.085 }), mats[i % mats.length]);
    if (i < n - 1) g.add(lathe([[r - 0.13, y + h + gap + 0.01], [r - 0.13, y + h - 0.01]], { round: 0, seg: 36 }), "slit");
  }
  return g;
};

/** Ring standing on the ground, axis along z, partly sunk so a road passes. */
export const ring = (R, { tube = 0.62, width = 0.95, mat = "aubergine" } = {}) => {
  const r = R - tube, w = width / 2, sink = tube - 0.03;     // the inside lies under the road
  const loop = rounded([[r, -w], [R, -w], [R, w], [r, w]], 0.16, { closed: true, steps: 4 });
  const pts = [...loop, loop[0]], L = [0];
  for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y));
  const su = 84, g = { P: [], N: [], UV: [], I: [], w: Math.PI * 2 * R, h: L[L.length - 1] };
  pts.forEach((q, j) => { for (let i = 0; i <= su; i++) {
    const a = (Math.PI * 2 * i) / su - Math.PI / 2, c = Math.cos(a), s = Math.sin(a);
    g.P.push([q.x * c, q.x * s + R - sink, q.y]); g.N.push([q.nx * c, q.nx * s, q.ny]); g.UV.push([i / su, L[j] / g.h]);
  } });
  for (let j = 0; j < pts.length - 1; j++) for (let i = 0; i < su; i++) { const a = j * (su + 1) + i, c = a + su + 1; g.I.push(a, a + 1, c + 1, a, c + 1, c); }
  return new Group().add([g], mat);
};

// ---- screens
const tile = (g, x, y, w, h, mat, { z = 0.1, d = 0.07, r = 0.07 } = {}) => g.add(box(w, h, d, { r: Math.min(r, h / 2 - 0.001, w / 2 - 0.001), bevel: 0.02 }), mat, { at: [x, y, z] });
const disc = (g, x, y, r, mat, z = 0.1, d = 0.07) => g.add(lathe([[0, d / 2], [r, d / 2], [r, -d / 2]], { round: 0.025, seg: 30 }), mat, { at: [x, y, z], rx: Math.PI / 2 });

/** A large window: management space on a computer. */
export const browser = () => {
  const g = new Group(), y = 1.75;
  g.add(box(5.2, 3.3, 0.24, { r: 0.28, bevel: 0.06 }), "porcelain", { at: [0, y, 0] });
  g.add(box(3.75, 2.5, 0.05, { r: 0.14, bevel: 0.015 }), "screen", { at: [0.52, y - 0.18, 0.125] });
  [0, 1, 2].forEach((i) => disc(g, -2.3 + i * 0.2, y + 1.37, 0.055, i ? "mauve" : "apricot", 0.13, 0.06));
  tile(g, 0.3, y + 1.37, 2.2, 0.17, "lilac", { z: 0.13, d: 0.05 });
  [0, 1, 2, 3, 4].forEach((i) => tile(g, -1.95, y + 0.9 - i * 0.36, i === 1 ? 0.86 : 0.7, 0.18, i === 1 ? "plum" : "lilac", { z: 0.14 }));
  [0, 1, 2].forEach((i) => tile(g, -0.72 + i * 1.22, y + 0.72, 1.06, 0.5, i === 1 ? "tile" : "porcelain", { z: 0.19, d: 0.09, r: 0.1 }));
  [0.5, 0.78, 0.62, 1.05, 0.86, 1.28, 1.12].forEach((h, i) => tile(g, -1.0 + i * 0.37, y - 1.22 + h / 2, 0.2, h, i === 5 ? "apricot" : i % 2 ? "plum" : "mauve", { z: 0.19, d: 0.1, r: 0.08 }));
  disc(g, 1.86, y - 0.66, 0.4, "mauve", 0.19, 0.1); disc(g, 1.86, y - 0.66, 0.2, "screen", 0.25, 0.06);
  return g;
};

/** A phone: the same solution in the hand of a client. */
export const phone = () => {
  const g = new Group(), y = 1.72;
  g.add(box(1.72, 3.44, 0.26, { r: 0.36, bevel: 0.07 }), "aubergine", { at: [0, y, 0] });
  g.add(box(1.5, 3.2, 0.05, { r: 0.27, bevel: 0.015 }), "screen", { at: [0, y, 0.135] });
  tile(g, 0, y + 1.42, 0.42, 0.1, "aubergine", { z: 0.17, d: 0.05 });
  tile(g, -0.24, y + 1.1, 0.78, 0.15, "plum", { z: 0.18 });
  disc(g, 0.52, y + 1.1, 0.13, "mauve", 0.18);
  tile(g, 0, y + 0.42, 1.26, 0.92, "mauve", { z: 0.2, d: 0.1, r: 0.15 });
  disc(g, 0.3, y + 0.42, 0.25, "porcelain", 0.27, 0.07);
  tile(g, -0.33, y - 0.44, 0.6, 0.58, "porcelain", { z: 0.19, d: 0.09, r: 0.12 });
  tile(g, 0.33, y - 0.44, 0.6, 0.58, "tile", { z: 0.19, d: 0.09, r: 0.12 });
  tile(g, 0, y - 1.16, 1.22, 0.34, "apricot", { z: 0.2, d: 0.1, r: 0.17 });
  return g;
};

/** Gateway. */
export const gate = (w, h, t = 0.55, depth = 0.8, mat = "porcelain") => new Group()
  .add(extrude(gateway(w, h, t), depth, { bevel: 0.06 }), mat);

/** Slender tower with a lamp. */
export const beacon = (h = 7) => new Group()
  .add(lathe([[0, 0.3], [1.0, 0.3], [1.0, 0]], { round: 0.08 }), "lilac")
  .add(lathe([[0, h], [0.3, h], [0.46, 0.2]], { round: 0.05 }), "porcelain")
  .add(lathe([[0, h + 0.14], [0.62, h + 0.14], [0.62, h], [0.2, h]], { round: 0.06 }), "aubergine")
  .add(sphere(0.34, { seg: 30 }), "lamp", { at: [0, h + 0.48, 0] });

export const steps = (n = 5, w = 7.4, d = 5.4, h = 0.44, mats = ["porcelain"]) => {
  const g = new Group();
  for (let i = 0; i < n; i++) g.add(slab(rect(w - i * 0.95, d - i * 0.7, 0.9), h, { bevel: 0.06 }), mats[i % mats.length], { at: [i * 0.28, i * h, -i * 0.18] });
  return g;
};

// ---- everything together
export function maquette() {
  const g = new Group();
  g.add(road(frames), "aubergine");

  // 1. the starting point: an idea and its loose parts
  g.add(lathe([[0, 0.12], [2.2, 0.12], [2.2, 0]], { round: 0.05 }), "porcelain", { at: [-8.3, 0, 7.5] });
  g.add(box(0.8, 0.8, 0.8, { r: 0.14, bevel: 0.12 }), "lilac", { at: [-9.3, 0.4, 4.6], ry: 0.5 });
  g.add(lathe([[0, 0.5], [0.5, 0.5], [0.5, 0]], { round: 0.1 }), "mauve", { at: [-7.7, 0, 4.1] });
  g.add(extrude(gateway(1.3, 1.15, 0.36), 0.5, { bevel: 0.05 }), "porcelain", { at: [-5.9, 0, 3.9], ry: 0.5 });
  g.join(tree(1.25, 0.46, "lilac"), { at: [-11.3, 0, 6.0] });
  g.join(person(), { at: [-9.3, 0.12, 8.5] });

  // 2. the screens
  g.join(browser(), { at: [-5.9, 0, 0.0], ry: 0.42 });
  g.join(phone(), { at: [-2.6, 0, -1.6], ry: 0.3 });
  g.join(person(), { at: [-3.9, 0, 1.9], ry: 1 });
  g.join(person(0.92), { at: [-3.4, 0, 1.55], ry: 1 });
  g.join(tree(1.7, 0.6, "mauve"), { at: [-9.6, 0, 0.6] });
  g.join(tree(1.2, 0.44, "lilac"), { at: [-9.0, 0, 1.7] });

  // 3. the engine: three rings the road goes through
  const through = (x, z, R, o) => { const f = nearest(x, z); g.join(ring(R, o), { at: [f.p[0], 0, f.p[2]], ry: heading(f) }); };
  through(0.7, 0.1, 3.05, { mat: "aubergine", width: 1.05, tube: 0.66 });
  through(2.9, -0.7, 2.6, { mat: "mauve", width: 0.8, tube: 0.52 });
  through(4.8, -1.2, 2.2, { mat: "porcelain", width: 0.62, tube: 0.42 });

  // 4. the data
  g.join(discs(6, 1.05, ["porcelain", "lilac"]), { at: [9.3, 0, -2.4] });
  g.join(discs(4, 1.05, ["mauve", "porcelain"]), { at: [9.6, 0, 0.3] });
  g.join(discs(3, 0.85, ["lilac", "porcelain"]), { at: [11.5, 0, -1.3] });
  g.join(discs(5, 0.95, ["porcelain", "mauve"]), { at: [4.2, 0, -5.4] });
  g.join(discs(2, 0.8, ["plum", "lilac"]), { at: [3.1, 0, -3.9] });
  g.join(person(), { at: [7.9, 0, 0.7] });

  // the road takes height: pillars
  frames.forEach((f, i) => {
    if (f.p[1] < 0.5 || i % 9 || f.p[0] > 9.4) return;
    g.add(lathe([[0.13, f.p[1] + 0.03], [0.13, 0]], { round: 0, seg: 16 }), "lilac", { at: [f.p[0], 0, f.p[2]] });
  });

  // 5. the opening: terrace, gateways, lamp
  g.join(steps(5, 9.4, 7.0, 0.44, ["porcelain", "lilac"]), { at: [12.4, 0, -11.4] });
  const door = (x, w, h, t, d, mat) => { const f = nearest(x, -11.4); g.join(gate(w, h, t, d, mat), { at: [f.p[0], 2.2, f.p[2]], ry: heading(f) }); };
  door(11.2, 4.5, 5.6, 0.62, 0.8, "aubergine");
  door(12.6, 3.7, 4.7, 0.52, 0.7, "mauve");
  door(13.9, 3.0, 3.9, 0.44, 0.6, "porcelain");
  g.join(beacon(8.6), { at: [18.6, 0, -14.6] });
  g.join(person(), { at: [10.3, 2.2, -9.7] });
  g.join(person(0.92), { at: [10.75, 2.2, -9.5] });
  g.join(person(), { at: [8.9, 0.44, -8.4] });
  g.join(tree(2.0, 0.72, "mauve"), { at: [6.0, 0, -14.4] });
  g.join(tree(1.5, 0.55, "lilac"), { at: [7.3, 0, -15.2] });
  g.join(tree(1.8, 0.62, "mauve"), { at: [16.8, 0, -7.0] });
  g.join(tree(1.3, 0.48, "lilac"), { at: [15.6, 0, -6.1] });
  g.join(tree(1.6, 0.58, "lilac"), { at: [-1.2, 0, -5.6] });
  return g;
}
