// Renders the pieces of the inner pages on a transparent background, by day
// and by night, into public/maquette/<name>-{day,night}.webp.
//
//   node scripts/maquette/stills.mjs [names, or "all"] [samples] [width]
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { flatten, here, readF32, run, work, writeScene } from "./lib.mjs";
import { PIECES } from "./pieces.mjs";

const require = createRequire(import.meta.url);
const sharp = createRequire(require.resolve("next/package.json"))("sharp");
const asked = process.argv[2] && process.argv[2] !== "all" ? process.argv[2].split(",") : Object.keys(PIECES);
const spp = Number(process.argv[3] || 40), W = Number(process.argv[4] || 960), H = Math.round((W * 5) / 6);
const out = process.env.STILLS_OUT || path.join(here, "../../public/maquette");
fs.mkdirSync(out, { recursive: true });

// Around and above, in degrees.
const VIEW = {
  benin: [-14, 44], audit: [-30, 24], tarifs: [-20, 13], blog: [-26, 26], expertise: [-16, 10],
  contact: [-8, 7], vitrine: [-18, 9], perdu: [-10, 14], saas: [-16, 24], reseau: [-20, 15], serveur: [-20, 11],
};
const FOV = 20;

/** Camera that frames the piece with room for its shadow, on the right. */
function frame(mesh, [yaw, pitch]) {
  const a = (yaw * Math.PI) / 180, b = (pitch * Math.PI) / 180, k = Math.tan((FOV * Math.PI) / 360), aspect = W / H;
  const back = [Math.sin(a) * Math.cos(b), Math.sin(b), Math.cos(a) * Math.cos(b)], right = [Math.cos(a), 0, -Math.sin(a)];
  const up = [-Math.sin(a) * Math.sin(b), Math.cos(b), -Math.cos(a) * Math.sin(b)];
  const dot = (p, q) => p[0] * q[0] + p[1] * q[1] + p[2] * q[2];
  const box = { left: 0.06, right: 0.9, top: 0.06, bottom: 0.9 };
  let far = 30, at = [0, 1.5, 0];
  for (let i = 0; i < 24; i++) {
    let x0 = 9, x1 = -9, y0 = 9, y1 = -9;
    for (const p of mesh.P) {
      const q = [p[0] - at[0], p[1] - at[1], p[2] - at[2]], z = far - dot(q, back);
      const x = dot(q, right) / z / (k * aspect), y = dot(q, up) / z / k;
      x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
    }
    far *= Math.max((x1 - x0) / 2 / (box.right - box.left), (y1 - y0) / 2 / (box.bottom - box.top));
    const mx = (x0 + x1) / 2 * k * aspect * far, my = (y0 + y1) / 2 * k * far;
    at = at.map((c, j) => c + right[j] * mx + up[j] * my);
  }
  const eye = at.map((c, j) => c + back[j] * far), sx = (1 - box.left - box.right) * k * aspect, sy = (box.top + box.bottom - 1) * k;
  return [W, H, ...eye, ...at, FOV, sx, sy, 1].join(" ");
}

const srgb = (x) => (x <= 0.0031308 ? x * 12.92 : 1.055 * x ** (1 / 2.4) - 0.055);
for (const name of asked) {
  const mesh = flatten(PIECES[name]()), scene = path.join(work, `${name}.bin`), camera = path.join(work, `${name}.txt`);
  writeScene(mesh, scene);
  fs.writeFileSync(camera, frame(mesh, VIEW[name] ?? [-22, 15]));
  for (const [night, time] of [[0, "day"], [1, "night"]]) {
    const file = path.join(work, `${name}.f32`);
    run(["render", scene, file, camera, spp, night]);
    const px = readF32(file), rgba = Buffer.alloc(W * H * 4);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const i = (y * W + x) * 4, edge = Math.min(x, W - 1 - x, y, H - 1 - y) / (W * 0.06);
      const fade = edge >= 1 ? 1 : edge * edge * (3 - 2 * edge);    // shadows never stop at the border
      let c = [px[i], px[i + 1], px[i + 2]].map((v) => Math.max(0, v)), a = Math.min(1, px[i + 3]);
      // a glow is light without matter: give it just enough to be seen
      a = Math.max(a, Math.min(1, Math.max(...c) * (night ? 1.15 : 1)));
      if (a < 0.004) continue;
      c = c.map((v) => v / a).map((v) => (v > 0.8 ? 0.8 + 0.2 * Math.tanh((v - 0.8) * 4) : v));
      for (let q = 0; q < 3; q++) rgba[i + q] = Math.round(255 * Math.min(1, srgb(c[q])));
      rgba[i + 3] = Math.round(255 * a * fade);
    }
    const target = path.join(out, `${name}-${time}.webp`);
    await sharp(rgba, { raw: { width: W, height: H, channels: 4 } }).webp({ quality: 82, alphaQuality: 88, effort: 6, smartSubsample: true }).toFile(target);
    console.log(path.basename(target), `${Math.round(fs.statSync(target).size / 1024)} Ko`);
  }
}
