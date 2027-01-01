// Shared by build.mjs (light of the live scene) and stills.mjs (images).
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { V } from "./kit.mjs";
import { EXTRA, MATERIALS } from "./scene.mjs";

const ALL = { ...MATERIALS, ...EXTRA };

export const here = import.meta.dirname;
export const work = process.env.MAQUETTE_TMP || path.join(os.tmpdir(), "maquette");
fs.mkdirSync(work, { recursive: true });
export const toLinear = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
export const hex = (h) => [1, 3, 5].map((i) => toLinear(parseInt(h.slice(i, i + 2), 16) / 255));
export const names = Object.keys(ALL);

export function tracer() {
  const bin = path.join(work, "trace"), src = path.join(here, "trace.c");
  if (!fs.existsSync(bin) || fs.statSync(bin).mtimeMs < fs.statSync(src).mtimeMs)
    execFileSync("gcc", ["-O3", "-march=native", "-ffast-math", "-fopenmp", src, "-o", bin, "-lm"]);
  return bin;
}
// Leaves some cores to the rest of the machine.
export const run = (args) => execFileSync(tracer(), args.map(String), { stdio: "inherit", env: { ...process.env, OMP_NUM_THREADS: String(Math.max(1, os.cpus().length - 4)) } });

/** Flat list of vertices and triangles, facing outwards. */
export function flatten(group) {
  const out = { P: [], N: [], UV: [], M: [], I: [], charts: [] };
  for (const { patches, mat } of group.items) for (const g of patches) {
    const base = out.P.length, chart = out.charts.length;
    out.charts.push({ w: g.w, h: g.h, from: base, to: base + g.P.length });
    g.P.forEach((p, i) => { out.P.push(p); out.N.push(V.norm(g.N[i])); out.UV.push(g.UV[i]); out.M.push(names.indexOf(mat)); });
    for (let i = 0; i < g.I.length; i += 3) {
      let [a, b, c] = [g.I[i], g.I[i + 1], g.I[i + 2]];
      const n = V.cross(V.sub(g.P[b], g.P[a]), V.sub(g.P[c], g.P[a]));
      if (V.dot(n, V.add(V.add(g.N[a], g.N[b]), g.N[c])) < 0) [b, c] = [c, b];
      out.I.push(base + a, base + b, base + c);
    }
    void chart;
  }
  return out;
}

export function writeScene(mesh, file, ground = true) {
  const nT = mesh.I.length / 3, mats = names.flatMap((n) => [...hex(ALL[n].color), 0, 0, 0, ...(ALL[n].night ?? [0, 0, 0])]);
  const buf = Buffer.alloc(16 + mats.length * 4 + nT * 100); let o = 0;
  for (const x of [nT, names.length, ground ? 1 : 0, names.indexOf("ball") + 1]) o = buf.writeInt32LE(x, o);
  for (const x of mats) o = buf.writeFloatLE(x, o);
  for (let t = 0; t < nT; t++) {
    const k = [mesh.I[t * 3], mesh.I[t * 3 + 1], mesh.I[t * 3 + 2]];
    for (const i of k) for (const x of mesh.P[i]) o = buf.writeFloatLE(x, o);
    for (const i of k) for (const x of mesh.N[i]) o = buf.writeFloatLE(x, o);
    for (const i of k) for (const x of mesh.UV[i]) o = buf.writeFloatLE(x, o);
    o = buf.writeInt32LE(mesh.M[k[0]], o);
  }
  fs.writeFileSync(file, buf);
}
export const readF32 = (file) => { const b = fs.readFileSync(file); return new Float32Array(b.buffer, b.byteOffset, b.byteLength / 4); };
