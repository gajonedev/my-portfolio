// Draws the maquette with plain WebGL 2. Its light was computed beforehand
// (scripts/maquette), so a frame is three draw calls and a few texture reads.
import { WIDE, rooms, shots, tallOpening, type TextPlace } from "./shots";

const BASE = "/maquette/";
const FOV = (24 * Math.PI) / 180;

interface Header {
  n: number;
  t: number;
  mins: number[];
  span: number;
  range: { light: [number, number]; ground: [number, number] };
  ground: { x: number; z: number; size: number };
  ball: number;
  path: number[][];
  materials: { color: number[]; night: number[] }[];
}

export interface Maquette {
  /** Draws one frame. `story`: 0 (opening) to the last shot. */
  render(state: FrameState): void;
  resize(width: number, height: number, ratio: number): void;
  destroy(): void;
}
export interface FrameState {
  story: number;
  /** 0 day, 1 night. */
  night: number;
  /** Pointer, -1 to 1 on both axes. */
  px: number;
  py: number;
  /** How far the ball still is from its place, along the road, as it enters. */
  shift?: number;
  text?: TextPlace;
}


const COMMON = `#version 300 es
precision highp float;
const vec3 SUN = vec3(-.541, .776, .325);
uniform vec3 uBall, uEye, uBg; uniform float uR, uNight;
`;
const SHADING = COMMON + `
vec3 lin(vec3 c){ return mix(c/12.92, pow((c+.055)/1.055, vec3(2.4)), step(.04045, c)); }
vec3 srgb(vec3 c){ c=max(c,0.); return mix(c*12.92, 1.055*pow(c, vec3(1./2.4))-.055, step(.0031308, c)); }
float hash(vec2 p){ return fract(52.9829189*fract(dot(p, vec2(.06711056,.00583715)))); }
vec3 encode(vec3 c){ return srgb(c) + (hash(gl_FragCoord.xy)-.5)/255.; }
vec3 finish(vec3 c){ return encode(mix(c, .8+.2*tanh((c-.8)*4.), step(.8, c))); }
// what the ball takes from a point by day: contact shade and sun shadow
float ballShade(vec3 p, vec3 n){
  vec3 d = uBall-p; float l2 = dot(d,d), l = sqrt(l2);
  float ao = clamp(dot(n,d)/l,0.,1.)*min(1.,uR*uR/l2);
  float b = dot(d,SUN), h = l2-b*b, pen = .05+b*.17;
  float sh = b>0. ? (1.-smoothstep(uR-pen, uR+pen, sqrt(h))) * smoothstep(0.,.12,dot(n,SUN)) : 0.;
  return (1.-ao*.85)*(1.-sh*.52*(1.-ao));
}
// what it gives by night
vec3 ballGlow(vec3 p, vec3 n){
  vec3 d = uBall-p; float l2 = dot(d,d), l = sqrt(l2);
  float f = (clamp(dot(n,d)/l,0.,1.)*.85+.15)*min(1.,uR*uR/l2);
  return vec3(5.2,2.15,1.05)*f;
}
`;
const MESH_VS = COMMON + `
layout(location=0) in vec3 aP; layout(location=1) in vec3 aN; layout(location=2) in vec2 aT; layout(location=3) in float aM;
uniform mat4 uVP; uniform vec3 uMin; uniform float uSpan; uniform vec3 uCol[10]; uniform vec3 uLit[10];
out vec3 vP, vN; out vec2 vT; flat out vec3 vC, vE;
void main(){ vP=uMin+aP*uSpan; vN=aN; vT=aT; int m=int(aM+.5); vC=uCol[m]; vE=uLit[m]; gl_Position=uVP*vec4(vP,1.); }`;
const MESH_FS = SHADING + `
in vec3 vP, vN; in vec2 vT; flat in vec3 vC, vE; uniform sampler2D uDay, uDark; uniform vec2 uRange; out vec4 o;
void main(){
  vec3 n=normalize(vN), v=normalize(uEye-vP);
  vec3 d=texture(uDay,vT).rgb, k=texture(uDark,vT).rgb;
  vec3 day=d*d*uRange.x*ballShade(vP,n), dark=k*k*uRange.y+ballGlow(vP,n);
  vec3 e=mix(day,dark,uNight), c=vC*e+vE*uNight;
  float f=pow(1.-max(dot(n,v),0.),4.);                       // satin edge
  vec3 h=normalize(SUN+v); float s=pow(max(dot(n,h),0.),26.);
  float lit=dot(day,vec3(.33));
  c+=mix(vec3(.16,.14,.2)*min(lit,1.)*f+vec3(.10,.085,.08)*s*smoothstep(.55,1.05,lit), vec3(.09,.07,.14)*f, uNight);
  o=vec4(finish(c),1.);
}`;
const GROUND_VS = COMMON + `
uniform mat4 uVP; out vec3 vP;
void main(){ vec2 q=vec2(gl_VertexID&1, gl_VertexID>>1)*2.-1.; vP=vec3(q.x*160.+4.,0.,q.y*160.-4.); gl_Position=uVP*vec4(vP,1.); }`;
const GROUND_FS = SHADING + `
in vec3 vP; uniform sampler2D uDay, uDark; uniform vec2 uRange; uniform vec3 uArea; out vec4 o;
void main(){
  vec2 t=(vP.xz-uArea.xy)/uArea.z; vec3 n=vec3(0.,1.,0.);
  vec2 m=smoothstep(vec2(0.),vec2(.07),t)*smoothstep(vec2(0.),vec2(.07),1.-t); float in_=m.x*m.y;
  vec3 d=texture(uDay,t).rgb, k=texture(uDark,t).rgb;
  vec3 day=mix(vec3(1.),d*d*uRange.x,in_), dark=mix(vec3(1.),k*k*uRange.y,in_);
  day=mix(vec3(.55,.5,.6),vec3(1.),day);                     // shadows stay light
  vec3 e=mix(day*ballShade(vP,n), dark+ballGlow(vP,n)*vec3(3.2,2.9,2.3), uNight);
  o=vec4(encode(uBg*e),1.);                                  // not softened: far away it must equal the page
}`;
const BALL_VS = COMMON + `
layout(location=0) in vec3 aP; uniform mat4 uVP; out vec3 vN,vP;
void main(){ vN=aP; vP=uBall+aP*uR; gl_Position=uVP*vec4(vP,1.); }`;
const BALL_FS = SHADING + `
in vec3 vN,vP; out vec4 o;
void main(){
  vec3 n=normalize(vN), v=normalize(uEye-vP), c=lin(vec3(.941,.604,.463));
  float sun=max(0.,dot(n,SUN)*.86+.14), up=n.y*.5+.5;
  vec3 e=vec3(.98,.80,.68)*sun*.86+mix(vec3(.36,.27,.36),vec3(.62,.58,.68),up)*mix(.62,1.,smoothstep(-.9,.1,n.y));
  vec3 h=normalize(SUN+v); float f=pow(1.-max(dot(n,v),0.),3.5);
  vec3 day=c*e+vec3(1.,.93,.88)*(pow(max(dot(n,h),0.),42.)*.20)+vec3(.9,.8,.85)*f*.12;
  float g=max(dot(n,v),0.);
  vec3 dark=mix(vec3(.90,.30,.13),vec3(1.5,.86,.52),pow(g,1.6));
  o=vec4(finish(mix(day,dark,uNight)),1.);
}`;
/** Side, in pixels, of the depth view that tells how much of the ball shows. */
const SIGHT = 16;
const HALO_VS = COMMON + `
uniform mat4 uVP; uniform vec3 uRight,uUp,uAt; uniform float uSize, uHides; uniform highp sampler2D uSight; out vec2 q; flat out float vSeen;
// part of the ball that nothing hides, read in the small depth view framed on it
float seen(){
  vec4 c=uVP*vec4(uBall+normalize(uEye-uBall)*uR*.5,1.); float z=c.z/c.w*.5+.5, n=0., s=0.;
  for(int i=0;i<${SIGHT*SIGHT};i++){ ivec2 t=ivec2(i%${SIGHT},i/${SIGHT}); vec2 p=(vec2(t)+.5)/${SIGHT/2}.-1.; if(dot(p,p)<1.){ n++; s+=step(z,texelFetch(uSight,t,0).r); } }
  return s/n;
}
void main(){ q=vec2(gl_VertexID&1, gl_VertexID>>1)*2.-1.; vSeen=uHides>0. ? seen() : 1.; gl_Position=uVP*vec4(uAt+(uRight*q.x+uUp*q.y)*uSize,1.); }`;
const HALO_FS = SHADING + `
in vec2 q; flat in float vSeen; out vec4 o;
void main(){ float r=length(q), a=pow(max(0.,1.-r),2.6)*.5*uNight*vSeen; o=vec4(vec3(.96,.56,.38)*a,0.); }`;

type Vec = [number, number, number];
const sub = (a: Vec, b: Vec): Vec => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cross = (a: Vec, b: Vec): Vec => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = (a: Vec): Vec => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const dot = (a: Vec, b: Vec) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const ease = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);

export interface View { eye: Vec; right: Vec; up: Vec; matrix: Float32Array }

/** Camera for a moment of the story, on a screen of this shape. */
export function view(story: number, aspect: number, px = 0, py = 0, text?: TextPlace): View {
  const wide = aspect > WIDE, room = rooms(wide, text);
  const last = shots.length - 1, s = Math.min(last, Math.max(0, story));
  const i = Math.min(last - 1, Math.floor(s)), k = ease(s - i);
  const a = !wide && i === 0 ? tallOpening : shots[i], b = shots[i + 1], ra = room(i), rb = room(i + 1);
  const at = a.at.map((x, c) => mix(x, b.at[c], k)) as Vec;
  const r = ra.map((x, c) => mix(x, rb[c], k));
  // The distance eases on a log scale, so zooming keeps a steady pace.
  const reach = (shot: typeof a, q: readonly number[]) =>
    Math.max(shot.w / ((q[1] - q[0]) * aspect), shot.h / (q[3] - q[2])) / (2 * Math.tan(FOV / 2));
  const far = Math.exp(mix(Math.log(reach(a, ra)), Math.log(reach(b, rb)), k));
  const yaw = ((mix(a.yaw, b.yaw, k) + px * 3.2) * Math.PI) / 180, pitch = ((mix(a.pitch, b.pitch, k) + py * 1.6) * Math.PI) / 180;
  const eye: Vec = [at[0] + Math.sin(yaw) * Math.cos(pitch) * far, at[1] + Math.sin(pitch) * far, at[2] + Math.cos(yaw) * Math.cos(pitch) * far];
  const f = unit(sub(at, eye)), right = unit(cross(f, [0, 1, 0])), up = cross(right, f);
  // The point looked at lands in the middle of the free room.
  const sx = r[0] + r[1] - 1, sy = 1 - (r[2] + r[3]);
  const y = 1 / Math.tan(FOV / 2), x = y / aspect, near = 1, end = 400, z = (end + near) / (near - end), w = (2 * end * near) / (near - end);
  const e = [dot(right, eye), dot(up, eye), dot(f, eye)];
  const row = (c: number) => [x * right[c] + sx * f[c], y * up[c] + sy * f[c], -z * f[c], f[c]];
  const m = new Float32Array([...row(0), ...row(1), ...row(2), -x * e[0] - sx * e[2], -y * e[1] - sy * e[2], z * e[2] + w, -e[2]]);
  return { eye, right, up, matrix: m };
}

/** The same view, cropped to a sphere. */
function frameOn(v: View, p: Vec, radius: number) {
  const m = v.matrix, clip = (q: Vec) => [0, 1, 3].map((k) => m[k] * q[0] + m[k + 4] * q[1] + m[k + 8] * q[2] + m[k + 12]);
  const [cx, cy, w] = clip(p), side = clip(p.map((c, i) => c + v.right[i] * radius) as Vec), top = clip(p.map((c, i) => c + v.up[i] * radius) as Vec);
  const x = cx / w, y = cy / w, kx = 1 / (side[0] / side[2] - x), ky = 1 / (top[1] / top[2] - y), out = new Float32Array(m);
  for (let c = 0; c < 16; c += 4) { out[c] = (m[c] - x * m[c + 3]) * kx; out[c + 1] = (m[c + 1] - y * m[c + 3]) * ky; }
  return out;
}

/** Screen position (0 to 1) of a point. */
export function project(v: View, p: readonly number[]) {
  const m = v.matrix, c = (k: number) => m[k] * p[0] + m[k + 4] * p[1] + m[k + 8] * p[2] + m[k + 12], w = c(3);
  return { x: (c(0) / w) * 0.5 + 0.5, y: 0.5 - (c(1) / w) * 0.5, w };
}

export const ballPlace = (story: number) => {
  const last = shots.length - 1, s = Math.min(last, Math.max(0, story)), i = Math.min(last - 1, Math.floor(s));
  return mix(shots[i].ball, shots[i + 1].ball, ease(s - i));
};

const undo = <T extends Uint16Array | Int8Array | Uint8Array>(a: T, c: number): T => {
  const out = new (a.constructor as new (n: number) => T)(a.length), m = a.length / c;
  for (let k = 0; k < c; k++) { let v = 0; for (let i = 0; i < m; i++) { v += a[k * m + i]; out[i * c + k] = v; } }
  return out;
};

async function load(signal: AbortSignal) {
  const image = async (name: string) => {
    const response = await fetch(`${BASE}${name}.webp`, { signal });
    if (!response.ok) throw new Error(name);
    return createImageBitmap(await response.blob(), { colorSpaceConversion: "none", premultiplyAlpha: "none" });
  };
  const geometry = async () => {
    const response = await fetch(`${BASE}scene.bin`, { signal });
    if (!response.ok || !response.body) throw new Error("scene");
    return new Response(response.body.pipeThrough(new DecompressionStream("gzip"))).arrayBuffer();
  };
  const [buffer, ...images] = await Promise.all([geometry(), image("light-day"), image("light-night"), image("ground-day"), image("ground-night")]);
  return { buffer, images };
}

export async function createMaquette(canvas: HTMLCanvasElement, background: { day: Vec; night: Vec }, signal: AbortSignal): Promise<Maquette> {
  const { buffer, images } = await load(signal);
  const gl = canvas.getContext("webgl2", { antialias: true, alpha: false, powerPreference: "high-performance" });
  if (!gl) throw new Error("webgl2");

  const size = new DataView(buffer).getUint32(0, true);
  const head = JSON.parse(new TextDecoder().decode(new Uint8Array(buffer, 4, size))) as Header;
  let o = 4 + size; o += o % 2;
  const take = <T,>(C: new (b: ArrayBuffer, o: number, n: number) => T, n: number, bytes: number) => { const a = new C(buffer, o, n); o += n * bytes; return a; };
  const pos = undo(take(Uint16Array, head.n * 3, 2), 3), uv = undo(take(Uint16Array, head.n * 2, 2), 2), index = undo(take(Uint16Array, head.t, 2), 3);
  const nor = undo(take(Int8Array, head.n * 3, 1), 3), mat = undo(take(Uint8Array, head.n, 1), 1);

  const program = (vs: string, fs: string) => {
    const p = gl.createProgram()!;
    for (const [type, source] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]] as const) {
      const s = gl.createShader(type)!; gl.shaderSource(s, source); gl.compileShader(s); gl.attachShader(p, s);
    }
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error([gl.getProgramInfoLog(p), ...gl.getAttachedShaders(p)!.map((s) => gl.getShaderInfoLog(s))].join(" "));
    const at = new Map<string, WebGLUniformLocation | null>();
    return { p, u: (name: string) => { if (!at.has(name)) at.set(name, gl.getUniformLocation(p, name)); return at.get(name)!; } };
  };
  const mesh = program(MESH_VS, MESH_FS), ground = program(GROUND_VS, GROUND_FS), ball = program(BALL_VS, BALL_FS), halo = program(HALO_VS, HALO_FS);

  const attribute = (slot: number, data: ArrayBufferView<ArrayBuffer>, n: number, type: number, normalized: boolean) => {
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(slot); gl.vertexAttribPointer(slot, n, type, normalized, 0, 0);
  };
  const vao = gl.createVertexArray(); gl.bindVertexArray(vao);
  attribute(0, pos, 3, gl.UNSIGNED_SHORT, true); attribute(1, nor, 3, gl.BYTE, true); attribute(2, uv, 2, gl.UNSIGNED_SHORT, true); attribute(3, mat, 1, gl.UNSIGNED_BYTE, false);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, index, gl.STATIC_DRAW);

  const sv: number[] = [], si: number[] = [], U = 48, W = 32;
  for (let j = 0; j <= W; j++) for (let i = 0; i <= U; i++) { const a = (i / U) * Math.PI * 2, b = (j / W) * Math.PI; sv.push(Math.sin(b) * Math.cos(a), Math.cos(b), -Math.sin(b) * Math.sin(a)); }
  for (let j = 0; j < W; j++) for (let i = 0; i < U; i++) { const a = j * (U + 1) + i, c = a + U + 1; si.push(a, c, a + 1, a + 1, c, c + 1); }
  const ballVao = gl.createVertexArray(); gl.bindVertexArray(ballVao); attribute(0, new Float32Array(sv), 3, gl.FLOAT, false);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(si), gl.STATIC_DRAW);
  const empty = gl.createVertexArray();

  const aniso = gl.getExtension("EXT_texture_filter_anisotropic");
  images.forEach((image, unitIndex) => {
    gl.activeTexture(gl.TEXTURE0 + unitIndex); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB8, gl.RGB, gl.UNSIGNED_BYTE, image); image.close();
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    // mipmaps would mix neighbouring patches of the light texture: ground only
    if (unitIndex > 1) { gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); if (aniso) gl.texParameteri(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, 4); }
    else gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  });

  // depth of the maquette alone, seen from the camera but framed on the ball
  const sight = gl.createFramebuffer();
  gl.activeTexture(gl.TEXTURE4); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, SIGHT, SIGHT);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
  gl.bindFramebuffer(gl.FRAMEBUFFER, sight);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, gl.getParameter(gl.TEXTURE_BINDING_2D), 0);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  gl.useProgram(halo.p); gl.uniform1i(halo.u("uSight"), 4);

  const flat = (key: "color" | "night") => new Float32Array(30).map((_, i) => head.materials[Math.floor(i / 3)]?.[key][i % 3] ?? 0);
  gl.useProgram(mesh.p); gl.uniform3fv(mesh.u("uCol"), flat("color")); gl.uniform3fv(mesh.u("uLit"), flat("night"));
  gl.uniform3fv(mesh.u("uMin"), head.mins); gl.uniform1f(mesh.u("uSpan"), head.span); gl.uniform1i(mesh.u("uDay"), 0); gl.uniform1i(mesh.u("uDark"), 1); gl.uniform2fv(mesh.u("uRange"), head.range.light);
  gl.useProgram(ground.p); gl.uniform1i(ground.u("uDay"), 2); gl.uniform1i(ground.u("uDark"), 3); gl.uniform2fv(ground.u("uRange"), head.range.ground);
  gl.uniform3f(ground.u("uArea"), head.ground.x, head.ground.z, head.ground.size);
  gl.enable(gl.DEPTH_TEST); gl.enable(gl.CULL_FACE);

  const lin = (c: number) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  const LAMP: Vec = [18.6, 9.1, -14.6];
  const along = (t: number): Vec => {
    const f = Math.min(1, Math.max(0, t)) * (head.path.length - 1), i = Math.min(head.path.length - 2, Math.floor(f));
    return [0, 1, 2].map((k) => mix(head.path[i][k], head.path[i + 1][k], f - i)) as Vec;
  };

  return {
    resize(width, height, ratio) {
      const w = Math.round(width * ratio), h = Math.round(height * ratio);
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; gl.viewport(0, 0, w, h); }
    },
    render({ story, night, px, py, shift = 0, text }) {
      const cam = view(story, canvas.width / canvas.height, px, py, text), at = along(ballPlace(story) + shift);
      const bg = [0, 1, 2].map((i) => mix(background.day[i], background.night[i], night) / 255);
      gl.clearColor(bg[0], bg[1], bg[2], 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      const bind = (x: typeof mesh) => {
        gl.useProgram(x.p); gl.uniformMatrix4fv(x.u("uVP"), false, cam.matrix); gl.uniform3fv(x.u("uEye"), cam.eye); gl.uniform3fv(x.u("uBall"), at);
        gl.uniform1f(x.u("uR"), head.ball); gl.uniform1f(x.u("uNight"), night); gl.uniform3f(x.u("uBg"), lin(bg[0]), lin(bg[1]), lin(bg[2]));
      };
      bind(mesh); gl.bindVertexArray(vao); gl.drawElements(gl.TRIANGLES, head.t, gl.UNSIGNED_SHORT, 0);
      const lit = night > 0.01;
      if (lit) {
        gl.bindFramebuffer(gl.FRAMEBUFFER, sight); gl.viewport(0, 0, SIGHT, SIGHT); gl.clear(gl.DEPTH_BUFFER_BIT);
        gl.uniformMatrix4fv(mesh.u("uVP"), false, frameOn(cam, at, head.ball)); gl.drawElements(gl.TRIANGLES, head.t, gl.UNSIGNED_SHORT, 0);
        gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, canvas.width, canvas.height);
      }
      gl.disable(gl.CULL_FACE); gl.bindVertexArray(empty);
      bind(ground); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      const glow = (p: Vec, radius: number, hides: boolean) => {
        gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.depthMask(false);
        bind(halo); gl.uniform3fv(halo.u("uRight"), cam.right); gl.uniform3fv(halo.u("uUp"), cam.up);
        gl.uniform3fv(halo.u("uAt"), p); gl.uniform1f(halo.u("uSize"), radius); gl.uniform1f(halo.u("uHides"), hides ? 1 : 0);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        gl.disable(gl.BLEND); gl.depthMask(true);
      };
      if (lit) {
        glow(LAMP, 2.6, false);
        // A flat image around the ball would be cut by the road and the ground:
        // it ignores depth and fades with what hides the ball instead.
        gl.disable(gl.DEPTH_TEST); glow(at, head.ball * 5, true); gl.enable(gl.DEPTH_TEST);
      }
      gl.enable(gl.CULL_FACE);
      bind(ball); gl.bindVertexArray(ballVao); gl.drawElements(gl.TRIANGLES, si.length, gl.UNSIGNED_SHORT, 0);
    },
    destroy() {
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    },
  };
}
