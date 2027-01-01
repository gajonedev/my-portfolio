// The pieces shown alone on the inner pages, built from the same bricks as the
// maquette. Each returns a group standing on the ground around the origin; the
// camera frames it by itself (stills.mjs).
import { CatmullRomCurve3, Vector3 } from "three";
import { Group, V, box, extrude, gateway, lathe, rect, road, rounded, slab, sphere } from "./kit.mjs";
import { BALL, beacon, browser, discs, gate, person, phone, ring, steps, tree } from "./scene.mjs";

const way = (points, options) => {
  const curve = new CatmullRomCurve3(points.map((p) => new Vector3(...p)), false, "centripetal"), n = 70;
  return road(Array.from({ length: n + 1 }, (_, i) => {
    const p = curve.getPointAt(i / n), t = curve.getTangentAt(i / n);
    return { p: [p.x, Math.max(0, p.y), p.z], t: V.norm([t.x, 0, t.z]) };
  }), options);
};
/** The ball is a lamp at night. */
const ball = (g, at, r = BALL) => g.add(sphere(r, { seg: 40 }), "ball", { at: [at[0], at[1] + r, at[2]] });
const onRoad = (g, x, z, y = 0) => ball(g, [x, y + 0.13, z]);
const cyl = (r, h, round = 0.07) => lathe([[0, h], [r, h], [r, 0]], { round });
const plinth = (g, r, h = 0.16, at = [0, 0, 0], mat = "porcelain") => g.add(cyl(r, h, 0.05), mat, { at });
const sheet = (w, h, d = 0.09) => box(w, h, d, { r: 0.14, bevel: 0.03 });
const prism = (w, h, d, bevel = 0.05) => extrude(rounded([[-w / 2, 0], [w / 2, 0], [0, h]], 0.12, { closed: true }), d, { bevel });
const bar = (w, h, d = 0.08) => box(w, h, d, { r: Math.min(w, h) / 2 - 0.001, bevel: 0.02 });

/** A house: body, roof, door and windows lit at night. */
const house = (w, h, d, { body = "porcelain", roof = "aubergine", slope = 0.5 } = {}) => {
  const g = new Group();
  g.add(box(w, h, d, { r: 0.1, bevel: 0.06 }), body, { at: [0, h / 2, 0] });
  g.add(prism(w * 1.18, w * slope, d * 1.14), roof, { at: [0, h - 0.02, 0] });
  g.add(extrude(rounded([[-0.24, 0], [0.24, 0], [0.24, 0.62], [0.12, 0.84], [-0.12, 0.84], [-0.24, 0.62]], 0.1, { closed: true }), 0.06, { bevel: 0.02 }), "plum", { at: [-w * 0.22, 0.02, d / 2 + 0.01] });
  g.add(box(w * 0.3, h * 0.3, 0.06, { r: 0.07, bevel: 0.02 }), "window", { at: [w * 0.2, h * 0.56, d / 2 + 0.01] });
  return g;
};
/** Shop counter with a striped awning. */
const kiosk = () => {
  const g = new Group(), w = 3.9;
  g.add(box(w, 1.25, 1.5, { r: 0.16, bevel: 0.07 }), "porcelain", { at: [0, 0.63, 0] });
  g.add(box(w + 0.35, 0.16, 1.85, { r: 0.07, bevel: 0.05 }), "aubergine", { at: [0, 1.32, 0] });
  for (const x of [-1, 1]) g.add(cyl(0.09, 3.3, 0.02), "lilac", { at: [x * (w / 2 - 0.1), 0, -0.62] });
  g.add(box(w, 1.7, 0.16, { r: 0.1, bevel: 0.05 }), "lilac", { at: [0, 2.2, -0.72] });
  const n = 7, s = (w + 0.5) / n;
  for (let i = 0; i < n; i++) g.add(box(s * 0.985, 0.16, 2.0, { r: 0.07, bevel: 0.05 }), i % 2 ? "porcelain" : "aubergine", { at: [-(w + 0.5) / 2 + s * (i + 0.5), 3.22, 0.22], rx: 0.3 });
  for (let i = 0; i < n; i++) g.add(lathe([[0, 0.05], [s * 0.49, 0.05], [s * 0.49, -0.05]], { round: 0.03, seg: 26 }), i % 2 ? "porcelain" : "aubergine", { at: [-(w + 0.5) / 2 + s * (i + 0.5), 2.9, 1.16], rx: Math.PI / 2 });
  return g;
};
const bag = (w = 0.9, h = 1.05, mat = "mauve") => new Group()
  .add(box(w, h * 1.18, w * 0.5, { r: 0.05, bevel: 0.04 }), mat, { at: [0, h * 0.59, 0] })
  .add(extrude(gateway(w * 0.5, 0.42, 0.07, 14), 0.07, { bevel: 0.02 }), "aubergine", { at: [0, h * 1.18 - 0.08, 0] });
const coins = (n, r, mat) => { const g = new Group(); for (let i = 0; i < n; i++) g.add(cyl(r, 0.2, 0.06), mat, { at: [Math.sin(i * 2.1) * 0.035, i * 0.215, Math.cos(i * 1.7) * 0.035] }); return g; };
const plant = (h = 1.1) => {
  const g = new Group().add(lathe([[0, 0.72], [0.5, 0.72], [0.58, 0.62], [0.4, 0]], { round: 0.06 }), "porcelain").add(cyl(0.44, 0.05, 0.02), "plum", { at: [0, 0.7, 0] });
  for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2, t = i % 2 ? 0.62 : 0.42; g.add(sphere(0.3, { seg: 20 }).map((p) => ({ ...p, P: p.P.map(([x, y, z]) => [x * 0.55, y * 1.5, z * 0.28]) })), i % 2 ? "mauve" : "lilac", { at: [Math.cos(a) * 0.3, 0.98 + h * 0.32, -Math.sin(a) * 0.3], rz: -t * Math.cos(a), rx: -t * Math.sin(a), ry: 0 }); }
  return g.add(sphere(0.2, { seg: 20 }), "mauve", { at: [0, 1.15 + h * 0.5, 0] });
};
const paper = (lines = 4, total = true) => {
  const g = new Group().add(sheet(1.75, 2.35), "porcelain", { at: [0, 1.24, 0] });
  g.add(bar(0.75, 0.17), "plum", { at: [-0.36, 2.08, 0.07] });
  for (let i = 0; i < lines; i++) { g.add(bar(0.8, 0.11), "lilac", { at: [-0.34, 1.66 - i * 0.28, 0.07] }); g.add(bar(0.32, 0.11), "mauve", { at: [0.52, 1.66 - i * 0.28, 0.07] }); }
  if (total) g.add(bar(1.38, 0.3, 0.12), "apricot", { at: [0, 0.42, 0.08] });
  return g;
};
/** Speech bubble; `side` is where its tail points: -1 left, 1 right. */
const bubble = (w, h, side, mat, d = 0.75) => {
  const a = w / 2, b = h / 2, tail = [[a - 1.15, -b], [a - 0.35, -b - 0.62], [a - 0.45, -b]];
  const foot = side > 0 ? tail : tail.map(([x, y]) => [-x, y]).reverse();
  return new Group().add(extrude(rounded([[-a, -b], ...foot, [a, -b], [a, b], [-a, b]], [side > 0 ? 0.55 : 0.3, 0.04, 0.12, 0.04, side > 0 ? 0.3 : 0.55, 0.55, 0.55], { closed: true }), d, { bevel: 0.12 }), mat);
};
const chevron = (mat) => extrude(rounded([[0.95, 1.5], [0.35, 1.5], [-0.95, 0], [0.35, -1.5], [0.95, -1.5], [-0.28, 0]], [0.22, 0.22, 0.28, 0.22, 0.22, 0.1], { closed: true }), 0.7, { bevel: 0.11, mat });

export const PIECES = {
  plateforme() {
    const g = new Group();
    g.add(way([[-4.0, 0, 2.3], [-1.2, 0, 2.5], [1.6, 0, 2.1], [3.3, 0, 0.6], [3.9, 0, -1.6]]), "aubergine");
    g.join(browser(), { at: [-0.5, 0, 0], ry: 0.16 });
    g.join(discs(4, 0.85, ["porcelain", "mauve"]), { at: [3.1, 0, -2.3] });
    g.join(tree(1.5, 0.55, "lilac"), { at: [-3.9, 0, -0.9] });
    g.join(person(), { at: [-2.9, 0, 1.2] }); g.join(person(0.92), { at: [-2.4, 0, 1.05] });
    return onRoad(g, 0.9, 2.28);
  },
  mobile() {
    const g = new Group(); plinth(g, 2.9);
    g.join(phone(), { at: [-0.75, 0.16, 0.35], ry: 0.3 });
    g.add(box(1.72, 3.1, 0.26, { r: 0.36, bevel: 0.07 }), "lilac", { at: [1.1, 1.68, -0.75], ry: 0.3 });
    g.add(box(1.5, 2.86, 0.05, { r: 0.27, bevel: 0.015 }), "tile", { at: [1.14, 1.68, -0.62], ry: 0.3 });
    g.join(person(), { at: [-2.0, 0.16, 1.1] });
    return ball(g, [1.15, 0.16, 1.15]);
  },
  boutique() {
    const g = new Group(); g.join(kiosk());
    g.join(bag(0.72, 0.8, "mauve"), { at: [-1.15, 1.4, 0.2], ry: 0.2 });
    g.add(box(0.72, 0.62, 0.6, { r: 0.09, bevel: 0.06 }), "plum", { at: [-0.2, 1.71, 0.15], ry: -0.15 });
    g.add(cyl(0.3, 0.72, 0.1), "lilac", { at: [0.62, 1.4, 0.15] });
    g.join(bag(0.95, 1.1, "lilac"), { at: [2.75, 0, 1.2], ry: -0.3 });
    g.join(person(1.25), { at: [-2.7, 0, 1.7] }); g.join(tree(1.9, 0.62, "mauve"), { at: [-3.3, 0, -0.7] });
    return ball(g, [1.35, 1.4, 0.3], 0.3);
  },
  saas() {
    const g = new Group(), spots = [[-3.3, 1.5], [0, 3.1], [3.3, 1.5]];
    spots.forEach(([x, z]) => g.add(way([[0, 0, -0.6], [x * 0.5, 0, z * 0.45], [x, 0, z]], { width: 0.72, groove: 0.26, depth: 0.08, height: 0.2 }), "aubergine"));
    g.join(discs(6, 1.15, ["porcelain", "lilac", "mauve"]), { at: [0, 0, -0.9] });
    spots.forEach(([x, z], i) => { plinth(g, 1.05, 0.26, [x, 0, z], i === 1 ? "mauve" : "porcelain"); g.join(browser(), { at: [x, 0.26, z], s: 0.34, ry: -x * 0.07 }); });
    g.join(person(), { at: [-1.5, 0, 2.9] }); g.join(person(), { at: [1.9, 0, 2.9] });
    return ball(g, [1.65, 0.13, 0.62], 0.3);
  },
  serveur() {
    const g = new Group();
    g.add(way([[-4.6, 0, 1.6], [-2, 0, 1.0], [1, 0, 0.2], [4.6, 0, -1.4]]), "aubergine");
    g.join(ring(2.35, { mat: "aubergine", width: 0.95, tube: 0.55 }), { at: [-1.5, 0, 0.86], ry: Math.PI / 2 + 0.24 });
    g.join(ring(1.95, { mat: "mauve", width: 0.72, tube: 0.44 }), { at: [0.5, 0, 0.34], ry: Math.PI / 2 + 0.27 });
    g.join(ring(1.6, { mat: "porcelain", width: 0.56, tube: 0.36 }), { at: [2.1, 0, -0.22], ry: Math.PI / 2 + 0.36 });
    g.join(discs(3, 0.8, ["porcelain", "lilac"]), { at: [3.6, 0, 1.3] });
    return onRoad(g, -3.5, 1.38);
  },
  vitrine() {
    const g = new Group();
    g.join(steps(3, 6.2, 4.2, 0.3, ["porcelain", "lilac"]), { at: [0, 0, 0] });
    g.join(gate(4.3, 4.6, 0.6, 0.9, "aubergine"), { at: [0.4, 0.9, -0.5] });
    g.add(extrude(rounded([[-1.5, 0], [1.5, 0], ...Array.from({ length: 25 }, (_, i) => { const a = (Math.PI * i) / 24; return [1.5 * Math.cos(a), 2.45 + 1.5 * Math.sin(a)]; })], 0.05, { closed: true, steps: 1 }), 0.1, { bevel: 0.02 }), "window", { at: [0.4, 0.9, -0.62] });
    g.add(bar(1.7, 0.24, 0.1), "plum", { at: [0.4, 3.3, -0.5] }); g.add(bar(1.15, 0.15, 0.1), "mauve", { at: [0.4, 2.92, -0.5] });
    g.add(bar(1.05, 0.34, 0.12), "apricot", { at: [0.4, 2.3, -0.5] });
    for (const x of [-1, 1]) g.join(tree(1.35, 0.5, x < 0 ? "mauve" : "lilac"), { at: [0.4 + x * 2.6, x < 0 ? 0.3 : 0.3, 1.0] });
    g.join(person(1.1), { at: [-0.9, 0.6, 1.25] });
    return ball(g, [1.5, 0.6, 1.2], 0.36);
  },
  audit() {
    const g = new Group(), H = [0.9, 0.55, 0.75, 1.0, 0.6, 0.7, 1.15, 0.5, 0.85, 0.65, 0.95, 0.55, 0.6, 0.8, 0.5, 0.75, 0.9, 0.6, 0.7, 0.55];
    for (let i = 0; i < 5; i++) for (let j = 0; j < 4; j++) { const k = i * 4 + j, h = H[k]; g.add(box(0.92, h, 0.92, { r: 0.1, bevel: 0.06 }), k === 10 ? "lamp" : ["porcelain", "lilac", "porcelain", "mauve"][(i * 3 + j * 2) % 4], { at: [(i - 2) * 1.0, h / 2, (j - 1.5) * 1.0] }); }
    const lens = new Group(), loop = [...rounded([[1.28, -0.2], [1.62, -0.2], [1.62, 0.2], [1.28, 0.2]], 0.12, { closed: true, steps: 4 })]; void loop;
    lens.add(lathe([[1.25, 0.2], [1.62, 0.2], [1.62, -0.2], [1.25, -0.2], [1.25, 0.199]], { round: 0.12, seg: 64 }), "aubergine", { rx: Math.PI / 2 });
    lens.add(lathe([[0, 1.75], [0.2, 1.75], [0.23, 0]], { round: 0.14 }), "aubergine", { at: [0, -3.3, 0] });
    g.join(lens, { at: [0.55, 2.95, 1.5], rz: -0.62, rx: -0.12 });
    return g;
  },
  services() {
    const g = new Group(); g.join(steps(3, 8.6, 5.0, 0.42, ["porcelain", "lilac", "porcelain"]));
    g.join(browser(), { at: [-0.3, 1.26, -0.6], s: 0.72, ry: 0.06 });
    g.join(phone(), { at: [2.35, 0.84, 0.75], s: 0.62, ry: -0.2 });
    g.join(discs(4, 0.62, ["mauve", "porcelain"], 0.34), { at: [-2.85, 0.42, 1.0] });
    g.join(gate(1.5, 1.9, 0.3, 0.5, "aubergine"), { at: [3.55, 0.42, -0.9], ry: -0.4 });
    g.join(person(), { at: [-1.5, 0.84, 1.55] }); g.join(person(0.92), { at: [-1.1, 0.84, 1.5] });
    g.join(tree(1.4, 0.5, "lilac"), { at: [-4.5, 0, -0.7] });
    return ball(g, [0.75, 0.84, 1.35], 0.4);
  },
  tarifs() {
    const g = new Group();
    [[2, "porcelain"], [4, "lilac"], [7, "porcelain"], [10, "mauve"], [14, "porcelain"]].forEach(([n, mat], i) => g.join(coins(n, 0.78, mat), { at: [-3.5 + i * 1.75, 0, 0.5 - i * 0.22] }));
    g.add(way([[-4.7, 0, 2.3], [-1, 0, 2.2], [2.4, 0, 1.7], [4.6, 0, 1.4]]), "aubergine");
    g.join(person(1.1), { at: [-4.1, 0.48, 0.5] });
    return ball(g, [3.5, 14 * 0.215, -0.38], 0.46);
  },
  projets() {
    const g = new Group();
    const stand = (x, z, h, mat) => g.add(box(1.9, h, 1.9, { r: 0.14, bevel: 0.06 }), mat, { at: [x, h / 2, z] });
    stand(-2.6, 0.3, 1.1, "porcelain"); stand(0, -0.5, 1.9, "lilac"); stand(2.6, 0.3, 0.7, "porcelain");
    g.join(browser(), { at: [-2.6, 1.1, 0.3], s: 0.36, ry: 0.25 });
    g.join(phone(), { at: [0, 1.9, -0.5], s: 0.58, ry: 0.12 });
    g.join(discs(3, 0.6, ["mauve", "porcelain"], 0.32), { at: [2.6, 0.7, 0.3] });
    g.join(person(1.15), { at: [-0.9, 0, 1.9] }); g.join(person(1.05), { at: [-0.35, 0, 1.75] }); g.join(tree(1.6, 0.55, "mauve"), { at: [4.3, 0, -0.9] });
    return ball(g, [1.45, 0, 1.75], 0.4);
  },
  blog() {
    const g = new Group(), mats = ["mauve", "porcelain", "lilac", "aubergine", "porcelain"];
    mats.forEach((mat, i) => g.add(slab(rect(4.3 - i * 0.12, 3.1 - i * 0.08, 0.28), 0.34, { bevel: 0.08 }), mat, { at: [Math.sin(i * 2) * 0.12, i * 0.36, 0], ry: Math.sin(i * 1.7) * 0.13 }));
    const y = 5 * 0.36 + 0.01;
    g.add(slab(rect(1.5, 0.22, 0.1), 0.05, { bevel: 0.015 }), "plum", { at: [-0.75, y, -0.75], ry: 0.08 });
    [0, 1, 2, 3].forEach((i) => g.add(slab(rect(2.9 - (i === 3 ? 1.1 : 0), 0.14, 0.069), 0.05, { bevel: 0.015 }), "lilac", { at: [-0.05 - (i === 3 ? 0.55 : 0), y, -0.3 + i * 0.34], ry: 0.08 }));
    g.add(lathe([[0, 3.1], [0.15, 2.8], [0.15, 0.35], [0, 0]], { round: 0.03, seg: 20 }), "aubergine", { at: [3.3, 0.16, 1.2], rz: 1.45, rx: 0, ry: 0.5 });
    g.join(person(1.1), { at: [-2.9, 0, 1.6] });
    return ball(g, [1.45, y, 0.75], 0.42);
  },
  contact() {
    const g = new Group();
    g.join(bubble(3.9, 2.3, -1, "porcelain"), { at: [-0.9, 3.15, -0.5], ry: 0.2 });
    [-0.95, 0, 0.95].forEach((x, i) => g.add(sphere(0.27, { seg: 30 }), i === 2 ? "apricot" : i ? "mauve" : "plum", { at: [-0.9 + x * Math.cos(0.2) + 0.45 * Math.sin(0.2), 3.15, -0.5 + 0.45 * Math.cos(0.2) - x * Math.sin(0.2)] }));
    g.join(bubble(2.9, 1.7, 1, "aubergine"), { at: [1.9, 1.5, 1.35], ry: -0.1 });
    g.add(bar(1.7, 0.17, 0.1), "lilac", { at: [1.95, 1.72, 1.76], ry: -0.1 }); g.add(bar(1.1, 0.17, 0.1), "mauve", { at: [1.65, 1.34, 1.73], ry: -0.1 });
    g.add(lathe([[0, 1.5], [0.07, 1.5], [0.07, 0]], { round: 0.02, seg: 12 }), "lilac", { at: [-0.9, 0, -0.5] });
    plinth(g, 0.9, 0.14, [-0.9, 0, -0.5]);
    g.add(cyl(0.07, 0.5, 0.02), "lilac", { at: [1.9, 0, 1.35] }); plinth(g, 0.7, 0.12, [1.9, 0, 1.35], "mauve");
    g.join(person(1.15), { at: [-2.5, 0, 1.3] }); g.join(person(1.1), { at: [4.0, 0, 2.3] });
    return ball(g, [0.1, 0, 2.2], 0.42);
  },
  benin() {
    // outline of the country, longitude and latitude
    const shape = [[2.69, 6.37], [1.87, 6.24], [1.62, 6.83], [1.66, 9.13], [1.46, 9.33], [1.43, 9.83], [1.08, 10.18], [0.77, 10.47], [0.9, 11.0], [1.24, 11.11], [1.45, 11.55], [1.94, 11.64], [2.15, 11.94], [2.49, 12.23], [2.85, 12.24], [3.61, 11.66], [3.57, 11.33], [3.8, 10.73], [3.6, 10.33], [3.71, 10.06], [3.22, 9.44], [2.91, 9.14], [2.72, 8.51], [2.75, 7.87]];
    const k = 1.28, at = (lon, lat) => [(lon - 2.25) * k, -(lat - 9.2) * k], g = new Group();
    const line = shape.map(([a, b]) => { const [x, z] = at(a, b); return [x, -z]; }).reverse();
    g.add(slab(rounded(line, 0.1, { closed: true, steps: 3 }), 0.5, { bevel: 0.07 }), "porcelain");
    const pin = (lon, lat, h, mat) => { const [x, z] = at(lon, lat); g.add(lathe([[0, h], [0.17, h], [0.2, 0]], { round: 0.05, seg: 24 }), mat, { at: [x, 0.5, z] }); };
    pin(2.6, 6.62, 0.7, "mauve"); pin(1.78, 6.7, 0.5, "lilac"); pin(2.63, 9.34, 1.0, "aubergine"); pin(1.38, 10.3, 0.55, "mauve"); pin(2.94, 11.13, 0.7, "plum"); pin(2.05, 7.2, 0.6, "aubergine"); pin(3.2, 11.75, 0.45, "lilac"); pin(1.72, 9.7, 0.45, "lilac");
    const [x, z] = at(2.3, 6.47); return ball(g, [x, 0.5, z], 0.36);
  },
  ville() {
    const g = new Group();
    g.add(way([[-4.8, 0, 2.7], [-1.6, 0, 2.2], [1.4, 0, 2.4], [4.8, 0, 1.5]]), "aubergine");
    g.join(house(1.9, 1.9, 1.7, { roof: "aubergine" }), { at: [-2.9, 0, 0.2], ry: 0.15 });
    g.join(house(1.6, 2.7, 1.5, { body: "lilac", roof: "plum", slope: 0.6 }), { at: [-0.8, 0, -0.6] });
    g.add(box(1.7, 3.9, 1.6, { r: 0.14, bevel: 0.07 }), "porcelain", { at: [1.3, 1.95, -0.9] });
    for (let i = 0; i < 4; i++) for (const x of [-0.38, 0.38]) g.add(box(0.42, 0.46, 0.06, { r: 0.07, bevel: 0.02 }), (i + (x > 0)) % 3 ? "window" : "tile", { at: [1.3 + x, 0.95 + i * 0.8, -0.09] });
    g.join(gate(1.7, 2.3, 0.32, 0.8, "mauve"), { at: [3.3, 0, -0.1], ry: -0.15 });
    g.join(tree(1.5, 0.52, "lilac"), { at: [-4.3, 0, 0.9] }); g.join(tree(1.2, 0.44, "mauve"), { at: [0.35, 0, 0.9] });
    g.join(person(0.95), { at: [-1.7, 0, 1.2] }); g.join(person(0.9), { at: [2.3, 0, 0.9] });
    return onRoad(g, 1.2, 2.39);
  },
  expertise() {
    const g = new Group(); g.add(slab(rect(7.6, 2.5, 0.5), 0.3, { bevel: 0.08 }), "lilac");
    g.add(chevron(), "porcelain", { at: [-2.15, 1.9, 0], ry: 0.1 }); g.add(chevron(), "aubergine", { at: [2.15, 1.9, 0], ry: Math.PI - 0.1 });
    g.add(box(0.52, 3.3, 0.6, { r: 0.24, bevel: 0.1 }), "mauve", { at: [0.02, 1.96, 0], rz: -0.3 });
    g.join(person(1.05), { at: [-3.3, 0.3, 0.75] });
    return ball(g, [1.0, 0.3, 0.85], 0.38);
  },
  perdu() {
    const g = new Group();
    g.add(way([[-4.3, 0, 1.9], [-2.9, 0.45, 1.3], [-1.3, 1.25, 0.8]]), "aubergine"); g.add(way([[1.7, 1.25, -0.2], [3.0, 0.7, -0.7], [4.4, 0, -1.6]]), "aubergine");
    for (const [x, y, z] of [[-2.6, 0.6, 1.2], [-1.5, 1.15, 0.86], [1.9, 1.17, -0.25], [3.1, 0.66, -0.76]]) g.add(cyl(0.13, y + 0.03, 0.01), "lilac", { at: [x, 0, z] });
    g.add(box(0.95, 0.24, 1.1, { r: 0.1, bevel: 0.05 }), "aubergine", { at: [-0.25, 0.22, 1.25], rz: 0.35, ry: 0.5 });
    g.join(beacon(4.2), { at: [2.9, 0, -2.4] }); g.join(tree(2.1, 0.72, "mauve"), { at: [-3.2, 0, -0.9] }); g.join(tree(1.4, 0.52, "lilac"), { at: [-2.1, 0, -1.3] });
    g.join(person(1.25), { at: [-1.65, 1.2, 0.72] });
    return ball(g, [0.95, 0, 1.35], 0.55);
  },
  comptoir() {
    const g = new Group();
    g.add(slab(rect(6.4, 3.3, 0.5), 0.34, { bevel: 0.08 }), "lilac");
    g.join(phone(), { at: [0.25, 0.34, 0], ry: -0.08, s: 0.98 });
    g.join(coins(5, 0.5, "porcelain"), { at: [-1.75, 0.34, 0.55] }); g.join(coins(3, 0.5, "mauve"), { at: [-0.95, 0.34, 1.1] }); g.join(coins(8, 0.5, "aubergine"), { at: [-2.3, 0.34, -0.55] });
    g.add(box(1.05, 0.95, 0.95, { r: 0.1, bevel: 0.07 }), "porcelain", { at: [2.2, 0.82, 0.1], ry: -0.2 }); g.add(box(0.8, 0.7, 0.75, { r: 0.1, bevel: 0.07 }), "mauve", { at: [2.2, 1.65, 0.1], ry: 0.15 });
    return ball(g, [1.5, 0.34, 1.15], 0.34);
  },
  villa() {
    const g = new Group(); g.add(slab(rect(7.6, 4.2, 0.6), 0.22, { bevel: 0.07 }), "lilac");
    g.add(box(3.6, 1.55, 2.3, { r: 0.12, bevel: 0.07 }), "porcelain", { at: [-1.1, 1.0, -0.3] }); g.add(box(4.1, 0.2, 2.8, { r: 0.09, bevel: 0.05 }), "aubergine", { at: [-1.1, 1.87, -0.3] });
    g.add(box(2.1, 1.35, 1.9, { r: 0.12, bevel: 0.07 }), "porcelain", { at: [-0.3, 2.64, -0.5] }); g.add(box(2.6, 0.2, 2.4, { r: 0.09, bevel: 0.05 }), "aubergine", { at: [-0.3, 3.41, -0.5] });
    g.add(box(1.5, 1.0, 0.06, { r: 0.08, bevel: 0.02 }), "window", { at: [-1.9, 0.98, 0.87] }); g.add(box(0.6, 1.15, 0.06, { r: 0.08, bevel: 0.02 }), "plum", { at: [-0.1, 0.8, 0.87] }); g.add(box(1.3, 0.75, 0.06, { r: 0.08, bevel: 0.02 }), "window", { at: [-0.3, 2.68, 0.47] });
    g.join(phone(), { at: [2.35, 0.22, 0.75], s: 0.78, ry: -0.25 }); g.join(tree(1.5, 0.55, "mauve"), { at: [1.6, 0.22, -1.1] }); g.join(tree(1.1, 0.42, "mauve"), { at: [-3.3, 0.22, 1.0] });
    return ball(g, [0.95, 0.22, 1.35], 0.34);
  },
  formation() {
    const g = new Group(); g.join(steps(2, 7.0, 4.2, 0.34, ["porcelain", "lilac"]));
    for (const x of [-2.3, -1.25]) { g.add(lathe([[0, 2.7], [0.27, 2.7], [0.32, 0]], { round: 0.03 }), "porcelain", { at: [x, 0.84, -0.4] }); for (const y of [0.68, 3.5]) g.add(box(0.86, 0.2, 0.86, { r: 0.06, bevel: 0.04 }), "mauve", { at: [x, y + 0.1, -0.4] }); }
    g.add(box(2.35, 0.34, 0.95, { r: 0.08, bevel: 0.05 }), "aubergine", { at: [-1.78, 3.88, -0.4] });
    g.join(gate(2.1, 2.7, 0.42, 0.7, "aubergine"), { at: [0.85, 0.68, -0.5], ry: -0.1 });
    g.add(extrude(rounded([[-0.9, 0], [1.15, 0], [-0.9, 2.2]], 0.1, { closed: true }), 0.16, { bevel: 0.05, holes: [rounded([[-0.48, 0.4], [0.3, 0.4], [-0.48, 1.25]], 0.05, { closed: true })] }), "lilac", { at: [2.55, 0.34, 0.95], ry: -0.35 });
    g.join(person(1.05), { at: [-0.5, 0.68, 0.9] }); g.join(person(0.98), { at: [-0.05, 0.68, 1.0] });
    return ball(g, [1.25, 0.68, 0.95], 0.36);
  },
  factures() {
    const g = new Group(); plinth(g, 3.0);
    g.join(paper(4, false), { at: [-1.35, 0.16, -0.85], ry: 0.42, s: 1.05 }); g.join(paper(4, true), { at: [-0.3, 0.16, 0.3], ry: 0.2, s: 1.2 });
    g.join(phone(), { at: [1.65, 0.16, 0.35], s: 0.72, ry: -0.18 });
    return ball(g, [0.75, 0.16, 1.55], 0.36);
  },
  budget() {
    const g = new Group(); g.add(slab(rect(7.2, 3.4, 0.5), 0.3, { bevel: 0.08 }), "lilac");
    const part = (from, to, mat, out = 0, h = 0.75) => { const a = (from + to) / 2; g.add(extrudeRing(from, to, h), mat, { at: [-1.75 + Math.cos(a) * out, 2.0 + Math.sin(a) * out, 0] }); };
    part(0.06, 2.3, "porcelain"); part(2.4, 3.9, "mauve"); part(4.0, 5.2, "aubergine"); part(5.3, 6.18, "apricot", 0.16, 0.85);
    [0.8, 1.35, 1.05, 1.9, 2.6].forEach((h, i) => g.add(box(0.5, h, 0.62, { r: 0.12, bevel: 0.07 }), ["porcelain", "mauve", "porcelain", "plum", "aubergine"][i], { at: [0.75 + i * 0.64, 0.3 + h / 2, 0] }));
    g.join(person(1.05), { at: [0.35, 0.3, 1.05] });
    return ball(g, [3.31, 2.9, 0], 0.3);
  },
  capteurs() {
    const g = new Group(); g.add(slab(rect(7.4, 3.3, 0.5), 0.26, { bevel: 0.08 }), "lilac");
    g.join(plant(1.0), { at: [-2.5, 0.26, -0.2], s: 1.25 }); g.join(plant(1.3), { at: [-0.5, 0.26, -0.45], s: 1.45 }); 
    for (const [x, z, h] of [[-1.55, 0.75, 1.5], [0.65, 0.5, 1.9]]) { g.add(cyl(0.06, h, 0.02), "aubergine", { at: [x, 0.26, z] }); g.add(box(0.46, 0.34, 0.3, { r: 0.1, bevel: 0.05 }), "porcelain", { at: [x, 0.26 + h, z] }); g.add(sphere(0.08, { seg: 16 }), "lamp", { at: [x, 0.26 + h, z + 0.17] }); }
    g.join(phone(), { at: [2.35, 0.26, 0.2], s: 0.85, ry: -0.2 });
    return ball(g, [1.35, 0.26, 1.1], 0.34);
  },
  reseau() {
    const g = new Group(); plinth(g, 3.3, 0.2, [0, 0, 0], "lilac"); plinth(g, 0.9, 0.34, [0, 0.2, 0], "porcelain");
    g.add(sphere(1.35, { seg: 60 }), "porcelain", { at: [0, 1.85, 0] });
    const loop = (rx, rz, mat) => g.add(lathe([[1.5, 0.07], [1.64, 0.07], [1.64, -0.07], [1.5, -0.07], [1.5, 0.069]], { round: 0.05, seg: 72 }), mat, { at: [0, 1.85, 0], rx, rz });
    loop(0.35, 0.25, "aubergine"); loop(1.35, 0.5, "mauve");
    for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI * 2 + 0.35; g.join(person(1.05), { at: [Math.cos(a) * 2.55, 0.2, Math.sin(a) * 2.55] }); }
    return ball(g, [1.28, 2.52, 0.85], 0.26);
  },
};

/** Part of a thick ring, standing. */
function extrudeRing(from, to, depth, R = 1.5, r = 0.82) {
  const n = Math.max(6, Math.round((to - from) * 9)), pts = [];
  for (let i = 0; i <= n; i++) { const a = from + ((to - from) * i) / n; pts.push([R * Math.cos(a), R * Math.sin(a)]); }
  for (let i = n; i >= 0; i--) { const a = from + ((to - from) * i) / n; pts.push([r * Math.cos(a), r * Math.sin(a)]); }
  return extrude(rounded(pts, 0.07, { closed: true, steps: 3 }), depth, { bevel: 0.07 });
}
