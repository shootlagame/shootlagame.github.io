/* Son Saniye: ışık ve derinlik. Yalnızca three'ye dayanır.

 KENAR[saha]                 karakterlerin kenar ışığı için VERi: {renk, guc, yon: [x, y, z], zemin, zeminGuc, golge}
                             yon: karakterden ışığa doğru birim yön (dünya ekseni, kamera +z'de). z eksi = ışık arkadan gelir.
                             renk/guc: toon.js'teki uRim / uRimAmt karşılığı. zemin/zeminGuc: yerden seken sıcak ışık. golge: temas gölgesinin rengi
 isikKur(S)                  S.isik({...}) ile eklenen bütün ışıltı, hüzme ve yansımalar TEK çizim çağrısı olur
 temasKur(scene)             ayak ve pota dibindeki temas gölgeleri, TEK çizim çağrısı: basla() / ekle(x, z, en, yukseklik) / bitir()
 onPlan(S, ctx, ust, alt)    ekranın köşelerine oturan ön plan. Üsttekiler topun ARKASINDA (z = -1.5), alttakiler ayak hizasının altında kalır */
import {T} from './toon.js';
const {PI, min, max, sin, cos, exp, tan} = Math;
const yon = (x, y, z) => { const l = Math.hypot(x, y, z); return [+(x / l).toFixed(3), +(y / l).toFixed(3), +(z / l).toFixed(3)]; };

export const KENAR = {
  sokak: {renk: 0xffb45e, guc: .55, yon: yon(.35, .5, -.8), zemin: 0xff8a5c, zeminGuc: .22, golge: 0x3a1048},   // alçak güneş, arkadan
  plaj:  {renk: 0xfff2c0, guc: .42, yon: yon(.6, .75, -.35), zemin: 0xffd08a, zeminGuc: .28, golge: 0x6a3a2a},  // tepede güneş, kumdan sekme
  cati:  {renk: 0xff6fc8, guc: .60, yon: yon(-.75, .25, -.6), zemin: 0x3fd8e0, zeminGuc: .20, golge: 0x0c0628}, // soldaki pembe neon, yerden camgöbeği
  ay:    {renk: 0x9fd0ff, guc: .55, yon: yon(-.6, .6, -.55), zemin: 0xb9b0f0, zeminGuc: .16, golge: 0x1c1440}, // Dünya'nın mavi ışığı
  kapadokya: {renk: 0xffe0a0, guc: .45, yon: yon(.6, .45, -.6), zemin: 0xffb878, zeminGuc: .24, golge: 0x5a2438},  // sağda alçak sabah güneşi
  lunapark:  {renk: 0xffc060, guc: .58, yon: yon(.3, .6, -.7), zemin: 0xff7a8a, zeminGuc: .20, golge: 0x08203a},   // arkadaki ampuller
  kar:       {renk: 0xffe8d8, guc: .40, yon: yon(-.5, .6, -.5), zemin: 0xcfe4ff, zeminGuc: .26, golge: 0x2f4a80}}; // kardan seken soğuk ışık

/* ---------- ışıltı dokusu: 0 hare, 1 hüzme (üstten alta söner), 2 yansıma (yatay kırıklı şerit), 3 parıltı ---------- */
let ortakDoku;
function isiltiDoku() {
  if (ortakDoku) return ortakDoku; const N = 128, c = document.createElement('canvas'); c.width = N * 4; c.height = N; const x = c.getContext('2d'), im = x.createImageData(N * 4, N), d = im.data;
  for (let j = 0; j < N; j++) for (let k = 0; k < 4; k++) for (let i = 0; i < N; i++) {
    const u = (i + .5) / N * 2 - 1, v = (j + .5) / N, w = v * 2 - 1, r = Math.hypot(u, w), sf = q => { q = max(0, min(1, q)); return q * q * (3 - 2 * q); }; let a;
    if (k == 0) a = sf(1 - r) ** 1.15; else if (k == 1) a = sf((1 - Math.abs(u)) * 1.35) * sf(v * 7) * (1 - v) ** 1.1;
    else if (k == 2) { const e = .62 + .3 * sin(v * 23) * v + .08 * sin(v * 61); a = sf((e - Math.abs(u + .1 * sin(v * 31))) * 2.4) * sf(v * 6) * (1 - v) ** .8 * (.72 + .28 * sin(v * 44)); }
    else a = max(sf(1 - Math.abs(u) * 9 - Math.abs(w)), sf(1 - Math.abs(w) * 9 - Math.abs(u)), sf(1 - r * 2.6));
    a = a ** 1.9; const o = (j * N * 4 + k * N + i) * 4; d[o] = d[o + 1] = d[o + 2] = 255 * a;   // ekranda düzgün sönsün diye eğri baştan uygulanır
    d[o + 3] = 255; }
  x.putImageData(im, 0, 0); ortakDoku = new T.CanvasTexture(c); ortakDoku.colorSpace = T.NoColorSpace; ortakDoku.generateMipmaps = false; ortakDoku.minFilter = T.LinearFilter; return ortakDoku;
}
const TUR = {hare: 0, huzme: 1, yansi: 2, pirilti: 3};
/** Toplamalı ışık malzemesi: derleme öncesi hazırlıkta da kullanılır */
export const isiltiMat = () => new T.MeshBasicMaterial({map: isiltiDoku(), vertexColors: true, transparent: true, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide, fog: false});

export function isikKur(S) {
  const L = [], C = new T.Color(); let m, col, poz;
  /** o: {yer: [x,y,z], en, boy, renk, guc, tur, aci, yatik, f(t, sv) -> çarpan, don(t) -> açı}. hüzme ve yansıma üst kenarından tutulur. f yoksa sabittir */
  S.isik = o => { L.push({tur: 'hare', guc: 1, aci: 0, boy: o.en, ...o, no: L.length}); return L.at(-1); };
  const boya = (o, k) => { C.set(o.renk).multiplyScalar(max(0, k)); for (let j = 0; j < 4; j++) col.setXYZ(o.no * 4 + j, C.r, C.g, C.b); };
  const yerlestir = (o, aci) => { const [x, y, z] = o.yer, k = TUR[o.tur], ust = k == 1 || k == 2, c = cos(aci), s = sin(aci), a = o.en / 2, y1 = ust ? 0 : o.boy / 2, y0 = ust ? -o.boy : -o.boy / 2;
    for (let j = 0; j < 4; j++) { const u = j == 0 || j == 3 ? -a : a, v = j < 2 ? y0 : y1, X = u * c - v * s, Y = u * s + v * c; o.yatik ? poz.setXYZ(o.no * 4 + j, x + X, y, z - Y) : poz.setXYZ(o.no * 4 + j, x + X, y + Y, z); } };
  S.isikBitir = () => { if (!L.length) return; const uv = [], ix = []; col = new T.Float32BufferAttribute(new Float32Array(L.length * 12), 3); poz = new T.Float32BufferAttribute(new Float32Array(L.length * 12), 3);
    for (const o of L) { const k = TUR[o.tur], u0 = (k + .015) / 4, u1 = (k + .985) / 4, i = o.no * 4; yerlestir(o, o.aci); boya(o, o.guc); uv.push(u0, .01, u1, .01, u1, .99, u0, .99); ix.push(i, i + 1, i + 2, i, i + 2, i + 3); }
    const g = new T.BufferGeometry(); col.setUsage(T.DynamicDrawUsage); g.setAttribute('position', poz); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setAttribute('color', col); g.setIndex(ix);
    m = new T.Mesh(g, isiltiMat()); m.frustumCulled = false; m.renderOrder = 1; m.userData.ortakDoku = true; S.tak(m); S.isikM = m;
    const can = L.filter(o => o.f), donen = L.filter(o => o.don);
    S.canli.push((t, dt, sv) => { for (const o of can) boya(o, o.guc * o.f(t, sv)); if (can.length) col.needsUpdate = true; for (const o of donen) yerlestir(o, o.don(t)); if (donen.length) poz.needsUpdate = true; }); };
}

/* ---------- temas gölgeleri ---------- */
export function temasKur(scene, N = 9) {
  const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 2, 32, 32, 32); g.addColorStop(0, '#ffffffff'); g.addColorStop(.45, '#ffffffb0'); g.addColorStop(1, '#ffffff00'); x.fillStyle = g; x.fillRect(0, 0, 64, 64);
  const geo = new T.PlaneGeometry(1, 1); geo.rotateX(-PI / 2); const m = new T.InstancedMesh(geo, new T.MeshBasicMaterial({map: new T.CanvasTexture(c), color: 0x3a1048, transparent: true, opacity: .62, depthWrite: false, fog: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2}), N), M = new T.Matrix4(); m.frustumCulled = false; m.renderOrder = -1; m.count = 0; scene.add(m); let n = 0;
  return {m, renk(r) { m.material.color.set(r); }, basla() { n = 0; },
    /** en: gölgenin yarı genişliği; yukseklik: yerden kesilince gölge küçülür */
    ekle(x, z, en, yukseklik = 0) { if (n >= N) return; const k = en * 2 / (1 + yukseklik * .55); M.makeScale(k, 1, k * .5).setPosition(x, .02, z); m.setMatrixAt(n++, M); },
    bitir() { m.count = n; m.visible = n > 0; m.instanceMatrix.needsUpdate = true; }};
}

/* ---------- ön plan ---------- */
/** ust/alt: {sol, sag} mesh'leri; kendi köşelerinde (0,0) noktası ekran köşesine gelir. sahne.js boyutla ile aynı kadraj hesabı */
export function onPlan(S, {ust = {}, alt = {}}) {
  const TH = tan(28 * PI / 360);
  S.boyutla.push(a => { const yari = min(8, max(3.95, a * 4.75)), boy = yari * 2 / a, taban = a < 1 ? boy * .13 : .95, uz = boy / 2 / TH, ky = boy / 2 - taban + 1.1, o = a < 1 ? 1 : .8;
    const z2 = uz * taban / (ky + taban) - .12;   // zeminin ekranın alt kenarına değdiği derinlik
    for (const [L, z, y] of [[ust, -1.5, boy - taban], [alt, z2, 0]]) for (const s of [-1, 1]) { const m = s < 0 ? L.sol : L.sag; if (!m) continue; const k = (uz - z) / uz; m.position.set(s * yari * k, y ? ky + (y - ky) * k : 0, z); m.scale.setScalar(o); m.userData.x0 = m.position.x; } });
  for (const m of [ust.sol, ust.sag]) if (m) S.katman(m, -1.2); for (const m of [alt.sol, alt.sag]) if (m) S.katman(m, -1.6);
}
