// Writes what the live scene needs, in public/maquette:
//   scene.bin          geometry (gzip), road of the ball
//   light-*.webp       light received by every surface, by day and by night
//   ground-*.webp      light received by the ground (shadows, glow of the screens)
//
//   node scripts/maquette/build.mjs [size] [samples]
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import { createRequire } from "node:module";
import { maquette, ballPath, BALL, MATERIALS } from "./scene.mjs";
import { flatten, hex, here, readF32, run, work, writeScene } from "./lib.mjs";

const require = createRequire(import.meta.url);
const sharp = createRequire(require.resolve("next/package.json"))("sharp");
const size = Number(process.argv[2] || 2048), spp = Number(process.argv[3] || 160);
const out = path.join(here, "../../public/maquette");
fs.mkdirSync(out, { recursive: true });

// ---- geometry, without the faces lying on the ground
const mesh = flatten(maquette());
{
  const keep = [];
  for (let i = 0; i < mesh.I.length; i += 3) {
    const t = mesh.I.slice(i, i + 3);
    if (!t.every((k) => mesh.P[k][1] < 0.004)) keep.push(...t);
  }
  mesh.I = keep;
}

// ---- one rectangle per patch in the light texture
const gutter = 2 / size;
const pack = (density) => {
  const list = mesh.charts.map((c, i) => ({ i, w: Math.max(3 / size, c.w * density), h: Math.max(3 / size, c.h * density) }))
    .map((c) => (c.h > c.w ? { ...c, w: c.h, h: c.w, turn: true } : c)).sort((a, b) => b.h - a.h);
  let x = gutter, y = gutter, row = 0;
  for (const c of list) {
    if (c.w > 1 - 2 * gutter) return null;
    if (x + c.w + gutter > 1) { x = gutter; y += row + gutter * 2; row = 0; }
    c.x = x; c.y = y; x += c.w + gutter * 2; row = Math.max(row, c.h);
    if (y + c.h + gutter > 1) return null;
  }
  return list;
};
let lo = 0, hi = 1, best;
for (let k = 0; k < 24; k++) { const mid = (lo + hi) / 2, r = pack(mid); if (r) { best = r; lo = mid; } else hi = mid; }
for (const c of best) for (let k = mesh.charts[c.i].from; k < mesh.charts[c.i].to; k++) {
  const [u, v] = mesh.UV[k], h = 0.5 / size, a = c.turn ? v : u, b = c.turn ? u : v;
  mesh.UV[k] = [c.x + h + a * (c.w - 2 * h), c.y + h + b * (c.h - 2 * h)];
}
console.log(`${mesh.P.length} sommets, ${mesh.I.length / 3} triangles, ${Math.round(lo * size)} texels par unité`);

const bin = path.join(work, "scene.bin");
writeScene(mesh, bin);

// ---- light
const GROUND = { x: -24, z: -30, size: 56 };
const RANGE = { light: [1.5, 3.2], ground: [1.25, 7] };
/** Soft blur of the noise inside each patch, then bleed into the gutters. */
const clean = (a, S) => {
  const b = new Float32Array(a.length), K = [[0, 0, 4], [1, 0, 2], [-1, 0, 2], [0, 1, 2], [0, -1, 2], [1, 1, 1], [-1, 1, 1], [1, -1, 1], [-1, -1, 1]];
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const k = (y * S + x) * 4; if (!a[k + 3]) continue; let w = 0, r = 0, g = 0, l = 0;
    for (const [dx, dy, c] of K) { const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= S || Y >= S) continue; const q = (Y * S + X) * 4; if (!a[q + 3]) continue; w += c; r += a[q] * c; g += a[q + 1] * c; l += a[q + 2] * c; }
    b[k] = r / w; b[k + 1] = g / w; b[k + 2] = l / w; b[k + 3] = 1;
  }
  for (let pass = 0; pass < 4; pass++) {
    const src = b.slice();
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const k = (y * S + x) * 4; if (src[k + 3]) continue; let w = 0, r = 0, g = 0, l = 0;
      for (const [dx, dy] of K) { const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= S || Y >= S) continue; const q = (Y * S + X) * 4; if (!src[q + 3]) continue; w++; r += src[q]; g += src[q + 1]; l += src[q + 2]; }
      if (w) { b[k] = r / w; b[k + 1] = g / w; b[k + 2] = l / w; b[k + 3] = 1; }
    }
  }
  return b;
};
const save = async (a, S, range, file, quality) => {
  const px = Buffer.alloc(S * S * 3);
  for (let i = 0; i < S * S; i++) for (let c = 0; c < 3; c++) px[i * 3 + c] = Math.round(Math.min(1, Math.sqrt(Math.max(0, a[i * 4 + c]) / range)) * 255);
  await sharp(px, { raw: { width: S, height: S, channels: 3 } }).webp({ quality, effort: 6, smartSubsample: true }).toFile(path.join(out, file));
  console.log(file, Math.round(fs.statSync(path.join(out, file)).size / 1024), "Ko");
};
const lightOnly = process.argv[4];                                // "geometry" skips the light
const raw = path.join(work, "bake.f32"), GS = size / 2;
for (const night of lightOnly === "geometry" ? [] : [0, 1]) {
  const t = ["day", "night"][night];
  run(["bake", bin, raw, size, spp, night]);
  await save(clean(readF32(raw), size), size, RANGE.light[night], `light-${t}.webp`, 88);
  run(["ground", bin, raw, GS, spp * 2, night, `${GROUND.x},${GROUND.z},${GROUND.size}`]);
  await save(clean(readF32(raw), GS), GS, RANGE.ground[night], `ground-${t}.webp`, 90);
}

// ---- file: JSON header, then quantised attributes
const mins = [0, 1, 2].map((k) => Math.min(...mesh.P.map((p) => p[k]))), span = Math.max(...[0, 1, 2].map((k) => Math.max(...mesh.P.map((p) => p[k])) - mins[k]));
const n = mesh.P.length, pos = new Uint16Array(n * 3), uv = new Uint16Array(n * 2), nor = new Int8Array(n * 3), mat = new Uint8Array(n), idx = new Uint16Array(mesh.I);
if (n > 65535) throw new Error("trop de sommets");
for (let i = 0; i < n; i++) {
  for (let k = 0; k < 3; k++) { pos[i * 3 + k] = Math.round(((mesh.P[i][k] - mins[k]) / span) * 65535); nor[i * 3 + k] = Math.round(mesh.N[i][k] * 127); }
  uv[i * 2] = Math.round(mesh.UV[i][0] * 65535); uv[i * 2 + 1] = Math.round(mesh.UV[i][1] * 65535); mat[i] = mesh.M[i];
}
const header = Buffer.from(JSON.stringify({
  n, t: idx.length, mins, span, range: RANGE, ground: GROUND, ball: BALL,
  path: ballPath.map((p) => p.map((x) => +x.toFixed(3))),
  materials: Object.keys(MATERIALS).map((k) => ({ color: hex(MATERIALS[k].color).map((x) => +x.toFixed(4)), night: MATERIALS[k].night ?? [0, 0, 0] })),
}));
// attributes are stored one component after the other: they compress better
// and as differences with the previous value (the readers add them up)
const planar = (a, c) => { const b = new a.constructor(a.length), m = a.length / c; for (let k = 0; k < c; k++) for (let i = 0; i < m; i++) b[k * m + i] = a[i * c + k] - (i ? a[(i - 1) * c + k] : 0); return Buffer.from(b.buffer); };
const size4 = Buffer.alloc(4); size4.writeUInt32LE(header.length);
const pad = Buffer.alloc((2 - ((4 + header.length) % 2)) % 2);
const gz = zlib.gzipSync(Buffer.concat([size4, header, pad, planar(pos, 3), planar(uv, 2), planar(idx, 3), planar(nor, 3), planar(mat, 1)]), { level: 9 });
fs.writeFileSync(path.join(out, "scene.bin"), gz);
console.log("scene.bin", Math.round(gz.length / 1024), "Ko");
