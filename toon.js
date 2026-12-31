// Ortak çizgi film görünümü ve yontma araçları. Bütün modeller bunu kullanır.
import * as T from './three.module.min.js';
export const INK = 0x1b0f2b;
export const PAL = {suit:0xff5a36,suitDark:0xc92f2f,cream:0xfff3dc,teal:0x22a6a1,gold:0xffc93c,skin:0xffcf9f,hair:0x6b3018,glass:0x8fe3f0,
  worm:0x4f97ea,wormBelly:0xbfe3ff,wormDark:0x2f5fc0,mouth:0x7a1238,tongue:0xff6f8f,rock:0x6b2f5c,rockDark:0x3d1236,rockLight:0xa8486a,lava:0xff7a1c,lavaHot:0xffe27a,crystal:0x35d0ba};
const ramp = (() => { const t = new T.DataTexture(new Uint8Array([95,95,95,255, 175,175,175,255, 255,255,255,255, 255,255,255,255]), 4, 1); t.minFilter = t.magFilter = T.NearestFilter; t.needsUpdate = true; return t; })();
/** Basamaklı gölgeli malzeme. opts: rim (kenar ışığı rengi), rimPow, emissive, vertexColors, transparent, opacity, side */
export function toon(color, opts = {}) {
  const {rim = 0xffb27a, rimAmt = .35, ...rest} = opts;
  const m = new T.MeshToonMaterial({color, gradientMap: ramp, ...rest});
  m.userData.rim = {value: new T.Color(rim)}; m.userData.rimAmt = {value: rimAmt};
  m.onBeforeCompile = s => { s.uniforms.uRim = m.userData.rim; s.uniforms.uRimAmt = m.userData.rimAmt;
    s.fragmentShader = 'uniform vec3 uRim;uniform float uRimAmt;\n' + s.fragmentShader.replace('#include <opaque_fragment>',
      'float rimF=smoothstep(.62,.68,1.-abs(dot(normalize(vViewPosition),normal)));outgoingLight+=uRim*rimF*uRimAmt;\n#include <opaque_fragment>'); };
  return m;
}
/** Mürekkep kontur malzemesi: ters yüz kabuk, kalınlık ekranda yaklaşık sabit (w = piksel benzeri, 3 ince, 6 kalın) */
export function inkMat(w = 4, color = INK) {
  const m = new T.MeshBasicMaterial({color, side: T.BackSide, fog: false}); m.userData.w = {value: w};
  m.onBeforeCompile = s => { s.uniforms.uW = m.userData.w; s.vertexShader = 'uniform float uW;\n' + s.vertexShader.replace('#include <begin_vertex>',
    'vec3 transformed=position;').replace('#include <project_vertex>', `
    vec4 mvPosition=vec4(transformed,1.);
    #ifdef USE_INSTANCING
    mvPosition=instanceMatrix*mvPosition;
    #endif
    mvPosition=modelViewMatrix*mvPosition;
    vec3 nI=normal;
    #ifdef USE_SKINNING
    nI=(skinMatrix*vec4(normal,0.)).xyz;
    #endif
    #ifdef USE_INSTANCING
    nI=mat3(instanceMatrix)*nI;
    #endif
    vec3 nV=normalize(normalMatrix*nI);
    mvPosition.xyz+=nV*uW*.0011*clamp(-mvPosition.z,1.2,16.);
    gl_Position=projectionMatrix*mvPosition;`);
    if (!s.vertexShader.includes('#include <skinbase_vertex>')) s.vertexShader = s.vertexShader.replace('#include <begin_vertex>', '#include <skinbase_vertex>\n#include <begin_vertex>');
  };
  m.customProgramCacheKey = () => 'ink'; return m;
}
const inks = {}; const sharedInk = w => inks[w] ||= inkMat(w);
/** Mesh'e kontur çocuğu ekler (SkinnedMesh ve InstancedMesh dahil). Sert kenarlı geometri için yumuşak normal üretir. */
export function outline(mesh, w = 4, smooth = false) {
  let g = mesh.geometry;
  if (smooth) { g = g.clone(); const p = g.attributes.position, map = new Map(), n = g.attributes.normal; const key = i => [p.getX(i), p.getY(i), p.getZ(i)].map(v => Math.round(v * 1e3)).join();
    for (let i = 0; i < p.count; i++) { const k = key(i), v = map.get(k) || new T.Vector3(); v.x += n.getX(i); v.y += n.getY(i); v.z += n.getZ(i); map.set(k, v); }
    const a = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) { const v = map.get(key(i)).clone().normalize(); a.set([v.x, v.y, v.z], i * 3); } g.setAttribute('normal', new T.BufferAttribute(a, 3)); }
  let o; if (mesh.isSkinnedMesh) { o = new T.SkinnedMesh(g, sharedInk(w)); o.bind(mesh.skeleton, mesh.bindMatrix); }
  else if (mesh.isInstancedMesh) { o = new T.InstancedMesh(g, sharedInk(w), mesh.count); o.instanceMatrix = mesh.instanceMatrix; }
  else o = new T.Mesh(g, sharedInk(w));
  o.frustumCulled = mesh.frustumCulled; o.name = 'ink'; o.raycast = () => {}; mesh.add(o); return o;
}
/** Kısa yol: geometri + renk + kontur */
export function part(geo, color, w = 4, opts) { const m = new T.Mesh(geo, color.isMaterial ? color : toon(color, opts)); if (w) outline(m, w); m.castShadow = true; return m; }

/* ---- Yontma: yuvarlak koniler ve elipsoidler yumuşakça kaynaşıp tek kabuk olur ----
 prim: {a:[x,y,z], b:[x,y,z], r:0.1, r2:0.08, k:0.05, bone:3, bone2:4, cut:true}  -> iki uç arası yuvarlak koni (b yoksa küre)
       {c:[x,y,z], e:[rx,ry,rz], k, bone, cut}                                    -> elipsoid
 k: komşusuna ne kadar yumuşak kaynasın. cut: gövdeden oyar. bone: kemik sırası (skin için), bone2 verilirse a'dan b'ye geçiş yapar.
 opts: {res:0.03 hücre boyu, skin:true|false, soft:0.05 kemik geçiş yumuşaklığı}
 döner: BufferGeometry (position, normal, uv yok, skin ise skinIndex/skinWeight). */
function dist(p, x, y, z) {
  if (p.e) { const X = x - p.c[0], Y = y - p.c[1], Z = z - p.c[2], [a, b, c] = p.e; const k0 = Math.hypot(X / a, Y / b, Z / c), k1 = Math.hypot(X / (a * a), Y / (b * b), Z / (c * c)); return k1 < 1e-9 ? -Math.min(a, b, c) : k0 * (k0 - 1) / k1; }
  const a = p.a, b = p.b || a, bx = b[0] - a[0], by = b[1] - a[1], bz = b[2] - a[2], X = x - a[0], Y = y - a[1], Z = z - a[2], l = bx * bx + by * by + bz * bz;
  const h = l ? Math.max(0, Math.min(1, (X * bx + Y * by + Z * bz) / l)) : 0; return Math.hypot(X - bx * h, Y - by * h, Z - bz * h) - (p.r + ((p.r2 ?? p.r) - p.r) * h);
}
export function sculpt(prims, {res = .03, skin = false, soft = .05} = {}) {
  const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
  for (const p of prims) if (!p.cut) for (let i = 0; i < 3; i++) { const v = p.e ? [[p.c[i], p.e[i]]] : [[p.a[i], p.r], [(p.b || p.a)[i], p.r2 ?? p.r]]; for (const [c, r] of v) { lo[i] = Math.min(lo[i], c - r); hi[i] = Math.max(hi[i], c + r); } }
  const m = res * 3, n = lo.map((l, i) => Math.ceil((hi[i] - l + 2 * m) / res) + 1), [nx, ny, nz] = n, o = lo.map(l => l - m);
  const F = (x, y, z) => { let d = 1e9; for (const p of prims) { const q = dist(p, x, y, z), k = p.k ?? .04; if (p.cut) { const h = Math.max(k - Math.abs(d + q), 0) / (k || 1); d = Math.max(d, -q) + h * h * k * .25; } else { const h = Math.max(k - Math.abs(d - q), 0) / (k || 1); d = Math.min(d, q) - h * h * k * .25; } } return d; };
  const V = new Float32Array(nx * ny * nz), I = (i, j, k) => i + nx * (j + ny * k);
  for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) V[I(i, j, k)] = F(o[0] + i * res, o[1] + j * res, o[2] + k * res);
  const id = new Int32Array(V.length).fill(-1), P = [], Q = [], C = [[0,0,0],[1,0,0],[0,1,0],[1,1,0],[0,0,1],[1,0,1],[0,1,1],[1,1,1]], E = [[0,1],[2,3],[4,5],[6,7],[0,2],[1,3],[4,6],[5,7],[0,4],[1,5],[2,6],[3,7]];
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) { const v = C.map(c => V[I(i + c[0], j + c[1], k + c[2])]); let s = 0; for (const q of v) if (q < 0) s++; if (!s || s == 8) continue; let x = 0, y = 0, z = 0, c = 0;
    for (const [a, b] of E) if (v[a] < 0 != v[b] < 0) { const t = v[a] / (v[a] - v[b]); x += C[a][0] + (C[b][0] - C[a][0]) * t; y += C[a][1] + (C[b][1] - C[a][1]) * t; z += C[a][2] + (C[b][2] - C[a][2]) * t; c++; }
    id[I(i, j, k)] = P.length / 3; P.push(o[0] + (i + x / c) * res, o[1] + (j + y / c) * res, o[2] + (k + z / c) * res); }
  const quad = (a, b, c, d, f) => f ? Q.push(a, b, c, a, c, d) : Q.push(a, c, b, a, d, c);
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) { const s = V[I(i, j, k)] < 0;
    if (s != V[I(i + 1, j, k)] < 0) quad(id[I(i, j - 1, k - 1)], id[I(i, j, k - 1)], id[I(i, j, k)], id[I(i, j - 1, k)], s);
    if (s != V[I(i, j + 1, k)] < 0) quad(id[I(i - 1, j, k - 1)], id[I(i - 1, j, k)], id[I(i, j, k)], id[I(i, j, k - 1)], s);
    if (s != V[I(i, j, k + 1)] < 0) quad(id[I(i - 1, j - 1, k)], id[I(i, j - 1, k)], id[I(i, j, k)], id[I(i - 1, j, k)], s); }
  const c = P.length / 3, N = new Float32Array(P.length), h = res * .5, g = new T.BufferGeometry();
  for (let i = 0; i < c; i++) { const x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2]; let a = F(x + h, y, z) - F(x - h, y, z), b = F(x, y + h, z) - F(x, y - h, z), d = F(x, y, z + h) - F(x, y, z - h); const l = Math.hypot(a, b, d) || 1; N[i * 3] = a / l; N[i * 3 + 1] = b / l; N[i * 3 + 2] = d / l; }
  g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(N, 3)); g.setIndex(Q);
  if (skin) { const si = new Uint16Array(c * 4), sw = new Float32Array(c * 4); for (let i = 0; i < c; i++) { const x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2], w = new Map();
    for (const p of prims) { if (p.cut || p.bone == null) continue; const q = Math.exp(-Math.max(0, dist(p, x, y, z)) / soft * 2); let t = 0; if (p.bone2 != null && p.b) { const a = p.a, b = p.b, u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = u[0] ** 2 + u[1] ** 2 + u[2] ** 2; t = Math.max(0, Math.min(1, ((x - a[0]) * u[0] + (y - a[1]) * u[1] + (z - a[2]) * u[2]) / l)); t = t * t * (3 - 2 * t); w.set(p.bone2, (w.get(p.bone2) || 0) + q * t); } w.set(p.bone, (w.get(p.bone) || 0) + q * (1 - t)); }
    const s = [...w].sort((a, b) => b[1] - a[1]).slice(0, 4), S = s.reduce((a, b) => a + b[1], 0) || 1; s.forEach(([b, v], j) => { si[i * 4 + j] = b; sw[i * 4 + j] = v / S; }); if (!s.length) sw[i * 4] = 1; }
    g.setAttribute('skinIndex', new T.BufferAttribute(si, 4)); g.setAttribute('skinWeight', new T.BufferAttribute(sw, 4)); }
  return g;
}
/** Deneme ışığı: oyunla aynı kurulum. Model denemelerinde kullanın. */
export function lights(scene) { const h = new T.HemisphereLight(0xffc9a0, 0x5a2a7a, 1.0), s = new T.DirectionalLight(0xfff0d8, 2.6); s.position.set(4, 9, 3); s.castShadow = true; scene.add(h, s, s.target); return {hemi: h, sun: s}; }
export {T};
