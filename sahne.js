/* Çizim: çizici, kamera, pota, toplar, tanecikler, nişan noktaları. Kuralları bilmez; oyun.js yerleri söyler. */
import {T, toon, outline} from './toon.js';
import {createSaha, sahaHazirla, createOdul} from './saha.js';
import {temasKur} from './saha-isik.js';
import {TOP, CEM, PX, mix} from './fizik.js';
const {PI, sin, cos, min, max, exp, tan, sqrt, floor} = Math;
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);

export const R = new T.WebGLRenderer({canvas: document.getElementById('c'), antialias: true, powerPreference: 'high-performance'});
R.shadowMap.enabled = true; R.shadowMap.type = T.PCFShadowMap;
export const scene = new T.Scene(), cam = new T.PerspectiveCamera(28, 1, 1, 140);
export const ctx = {scene, R, cam};
sahaHazirla(ctx);
const doku = (w, h, ciz) => { const c = document.createElement('canvas'); c.width = w; c.height = h; ciz(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; };
const parca = (g, m, w = 4, golge = true) => { const o = new T.Mesh(g, m.isMaterial ? m : toon(m)); if (w) outline(o, w); o.castShadow = golge; return o; };

/* ---------- top ---------- */
const topDoku = doku(512, 256, (x, w, h) => { x.fillStyle = '#ff7a2c'; x.fillRect(0, 0, w, h); x.strokeStyle = '#4a1a2c'; x.lineWidth = 9; const c = (a, b, d, e) => { x.beginPath(); x.moveTo(a, b); x.lineTo(d, e); x.stroke(); }; c(0, h / 2, w, h / 2); for (const i of [0, .5, 1]) c(w * i, 0, w * i, h); for (const i of [.25, .75]) { x.beginPath(); x.ellipse(w * i, h / 2, w * .11, h * .36, 0, 0, 7); x.stroke(); } });
const topG = new T.SphereGeometry(TOP, 28, 20);
/** Top görünüşleri: düz, alev (Yedi'nin süperi), altın (iki kat) */
export const topM = {duz: toon(0xffffff, {map: topDoku}), alev: toon(0xff9a70, {map: topDoku, emissive: 0xb02a00}), altin: toon(0xffffff, {map: topDoku, emissive: 0x9a6a00})};
export const toplar = [];
for (let i = 0; i < 9; i++) { const m = parca(topG, topM.duz, 4.5); m.visible = false; scene.add(m); toplar.push({m, canli: false, elde: false, p: V(), v: V(), don: 0, yas: 0, zaman: 1, grup: 0, kat: 1, alev: false, r: TOP, sekme: 0}); }

/* ---------- pota ---------- */
export const pota = {g: new T.Group(), x: 4, y: 4, b: 1, hx: 4, hy: 4, mx: 0, my: 0, hz: 1, yon: 1, sal: 0, vur: 0, t: 0, fil: 0, don: .5, gor: true, ox: 0, oy: 0, tut: false, egim: 0, panoE: 0, k: 1, kg: 1, balon: false};   // k: boy çarpanı (fizik), kg: çizilen boy, b: Zuzu'nun ışını (fizik ve çizim), balon: direksiz, havada
scene.add(pota.g);
const don = new T.Group(); pota.g.add(don);
const cember = parca(new T.TorusGeometry(CEM, .055, 10, 36), toon(0xff4b2e, {emissive: 0x3a0800}), 3.5); cember.rotation.order = 'ZYX'; cember.rotation.x = PI / 2; pota.g.add(cember);
const panoD = doku(256, 192, (x, w, h) => { x.fillStyle = '#fff6e6'; x.fillRect(0, 0, w, h); x.strokeStyle = '#ff4b2e'; x.lineWidth = 11; x.strokeRect(7, 7, w - 14, h - 14); x.strokeRect(w * .32, h * .4, w * .36, h * .42); });
const pano = parca(new T.BoxGeometry(.12, 1.7, 2.3), toon(0xffffff, {rimAmt: 0}), 4); pano.position.set(PX, .72, 0); don.add(pano);
const panoY = new T.Mesh(new T.PlaneGeometry(2.24, 1.64), toon(0xffffff, {map: panoD, rimAmt: 0})); panoY.rotation.y = -PI / 2; panoY.position.set(PX - .066, .72, 0); don.add(panoY);
const kol = parca(new T.BoxGeometry(.3, .1, .3), 0xff4b2e, 3); kol.position.set(CEM + .12, 0, 0); don.add(kol);
const lambaM = new T.MeshBasicMaterial({color: 0x5a2440}), lamba = parca(new T.BoxGeometry(.14, .12, 2.3), lambaM, 3); lamba.position.set(PX, 1.66, 0); don.add(lamba);
const kol2 = parca(new T.BoxGeometry(.8, .16, .16), 0x3b1f58, 3); kol2.position.set(PX + .42, .5, 0); don.add(kol2);
const direk = parca(new T.CylinderGeometry(.13, .13, 1, 12), 0x3b1f58, 3.5), ayak = parca(new T.CylinderGeometry(.5, .62, .28, 18), 0xffc44d, 4); scene.add(direk, ayak);
const fileD = doku(512, 256, (x, w, h) => { x.clearRect(0, 0, w, h); for (const [c, k] of [['#1b0f2b', 23], ['#fffaf0', 13]]) { x.strokeStyle = c; x.lineWidth = k; for (let i = -4; i <= 12; i++) { x.beginPath(); x.moveTo(i * 64, 0); x.lineTo(i * 64 + 256, h); x.moveTo(i * 64, 0); x.lineTo(i * 64 - 256, h); x.stroke(); } x.fillStyle = c; x.fillRect(0, h - k * .8, w, k * .8); } });
const fileG = new T.CylinderGeometry(CEM, CEM * .62, .95, 20, 6, true), file0 = fileG.attributes.position.array.slice(), fileO = new T.Mesh(fileG, new T.MeshBasicMaterial({map: fileD, alphaTest: .4, side: T.DoubleSide})); fileO.position.y = -.49; export const fileM = fileO.material; fileO.castShadow = true; pota.g.add(fileO);
/** Efekt modülünün oynattığı parçalar (efekt.js) */
export const potaP = {fileG};
function fileKur() {
  const a = fileG.attributes.position, k = pota.fil;
  for (let i = 0; i < a.count; i++) { const x = file0[i * 3], y = file0[i * 3 + 1], z = file0[i * 3 + 2], u = .5 - y / .95, w = sin(pota.t * 17 - u * 4) * k, g = 1 + k * .3 * sin(u * PI); a.setXYZ(i, x * g + pota.sal * u * u, y + w * .28 * u, z * g); }
  a.needsUpdate = true;
}
/** lamba: 0 sönük, 1 uyarı, 2 süre bitti */
const halkaG = new T.TorusGeometry(CEM, .05, 6, 30); halkaG.rotateX(PI / 2); const halka = new T.InstancedMesh(halkaG, new T.MeshBasicMaterial({color: 0xffffff, fog: false}), 2); halka.frustumCulled = false; halka.visible = false; pota.g.add(halka);
const GUC = {miknatis: [0x38e8dc, 0x0a7a80, 0x8ff0df], uzunkol: [0xffd23f, 0x8a5a00, 0xffe27a], buyuk: [0x7dfff0, 0x1a7a90, 0xd8fffa], sans: [0xffd23f, 0x8a5a00, 0xffe27a], kukre: [0xff9a2c, 0x7a3000, 0xffd23f]}; let gucS = '';
/** Çemberde süren süper: mıknatısta halkalar içe çekilir, uzun kolda yukarıdan aşağı iner. gt: başlayalı kaç saniye oldu */
function gucCiz(guc, gt) {
  const g = GUC[guc] ? guc : ''; if (g != gucS) { gucS = g; const c = GUC[g]; cember.material.color.set(c ? c[0] : 0xff4b2e); cember.material.emissive.set(c ? c[1] : 0x3a0800); if (c) halka.material.color.set(c[2]); }
  halka.visible = g == 'miknatis' || g == 'uzunkol' && gt < 1.1 || g == 'buyuk' && gt < .9; if (!halka.visible) return;
  for (let i = 0; i < 2; i++) { const u = (gt * 1.3 + i * .5) % 1, k = g == 'miknatis' ? 1.15 + 1.5 * (1 - u) : g == 'buyuk' ? 1 + .9 * u : 1.1, y = g == 'miknatis' ? .5 * (1 - u) : g == 'buyuk' ? 0 : 2.2 * (1 - u), v = u < .15 ? u / .15 : 1; pM.makeScale(k * v, v, k * v).setPosition(0, y, 0); halka.setMatrixAt(i, pM); }
  halka.instanceMatrix.needsUpdate = true;
}
export function potaCiz(a, isik, guc = '', gt = 0) {
  pota.g.visible = pota.gor; direk.visible = ayak.visible = pota.gor && !pota.balon; if (!pota.gor) return;
  const X = pota.x + pota.ox, Y = pota.y + pota.oy; pota.g.position.set(X, Y, 0); if (!pota.tut) pota.don = mix(pota.don, pota.yon > 0 ? .5 : PI - .5, a); don.rotation.y = pota.don; don.rotation.z = pota.panoE; { const e = pota.egim * (pota.don < PI / 2 ? 1 : -1); cember.rotation.z = e; cember.position.set((pota.don < PI / 2 ? CEM : -CEM) * (1 - cos(e)), -CEM * sin(pota.egim), 0); }
  const K = pota.kg * pota.b, kk = K > 1 ? .5 + K * .5 : 1; pota.g.scale.setScalar(K); const dx = X + cos(pota.don) * (PX + .8) * K, dz = -sin(pota.don) * (PX + .8) * K; direk.position.set(dx, (Y + .6 * K) / 2, dz); direk.scale.set(kk, Y + .6 * K, kk); ayak.position.set(dx, .14, dz); ayak.scale.set(kk, 1, kk); if (!potaP.dis) fileKur();
  gucCiz(guc, gt); lambaM.color.set(isik == 2 ? 0xff2a1a : isik ? 0xff7a4a : saha.renk.lamba);
}

/* ---------- ikinci pota: yalnız Çılgın kurallar'da. Aynı parçaların eşi; ilk kez gerekince kurulur ---------- */
export const pota2 = {g: null, x: 0, y: 0, hx: 0, hy: 0, yon: -1, don: PI - .5, k: 1, get b() { return pota.b; }, acik: false}; let don2, direk2, ayak2;
export function pota2Ciz() {
  if (!pota2.g) { if (!pota2.acik) return; pota2.g = pota.g.clone(true); don2 = pota2.g.children[pota.g.children.indexOf(don)]; pota2.g.children[pota.g.children.indexOf(halka)].visible = false; const c = pota2.g.children[pota.g.children.indexOf(cember)]; c.rotation.set(PI / 2, 0, 0, 'ZYX'); c.position.set(0, 0, 0); direk2 = direk.clone(true); ayak2 = ayak.clone(true); scene.add(pota2.g, direk2, ayak2); }
  pota2.g.visible = direk2.visible = ayak2.visible = pota2.acik; if (!pota2.acik) return; const X = pota2.x, Y = pota2.y; pota2.g.position.set(X, Y, 0); const K = pota2.b, kk = K > 1 ? .5 + K * .5 : 1; pota2.g.scale.setScalar(K); don2.rotation.set(0, pota2.don, 0);
  const dx = X + cos(pota2.don) * (PX + .8) * K, dz = -sin(pota2.don) * (PX + .8) * K; direk2.position.set(dx, (Y + .6 * K) / 2, dz); direk2.scale.set(kk, Y + .6 * K, kk); ayak2.position.set(dx, .14, dz); ayak2.scale.set(kk, 1, kk);
}

/* ---------- ışın: Zuzu'dan çembere, yarım saniye ---------- */
const isin = new T.InstancedMesh(new T.CylinderGeometry(1, 1, 1, 10, 1, true), new T.MeshBasicMaterial({color: 0xffffff, fog: false}), 6), iQ = new T.Quaternion(), iY = V(0, 1), iA = V(), iB = V(), iS = V(); isin.frustumCulled = false; isin.visible = false; [0x1b0f2b, 0x35d6c8, 0xe8fffb, 0x1b0f2b, 0x35d6c8, 0xe8fffb].forEach((c, i) => isin.setColorAt(i, new T.Color(c))); scene.add(isin); let isinK = 0;
export const isinAt = () => { isinK = .5; }, isinSil = () => { isinK = 0; isin.visible = false; };
/** x, y: ışının çıktığı yer (Zuzu'nun antenleri). Çembere kadar uzanır, titrer, incelip söner. Çifte potada iki çembere birden gider */
export function isinCiz(x, y, dt) {
  isin.visible = isinK > 0; if (!isin.visible) return; isinK -= dt; const u = 1 - max(0, isinK) / .5, uz = min(1, u * 5), en = (u < .6 ? 1 : max(.02, (1 - u) / .4)) * (1 + .22 * sin(u * 60));
  const kac = isin.count = pota2.acik ? 6 : 3;
  for (let j = 0; j < kac; j += 3) { const p = j ? pota2 : pota; iA.set(x, y, 0); iB.set(p.x - x, p.y - y, 0).multiplyScalar(uz); const l = iB.length() || .01; iA.addScaledVector(iB, .5); iQ.setFromUnitVectors(iY, iB.multiplyScalar(1 / l));
    for (let i = 0; i < 3; i++) { iA.z = -.5 + i * .16; pM.compose(iA, iQ, iS.set(IK[i] * en, l, .1 * en)); isin.setMatrixAt(j + i, pM); } }
  isin.instanceMatrix.needsUpdate = true;
}
const IK = [.24, .18, .08];

/* ---------- saha ---------- */
export let saha = null;
/** Sahayı değiştirir; pota direği ve nişan noktaları sahanın rengini alır */
export function sahaKur(id) {
  if (saha?.id == id) return saha; saha?.dispose(); saha = createSaha(id, ctx); const r = saha.renk;
  direk.material.color.set(r.direk); ayak.material.color.set(r.ayak); kol2.material.color.set(r.kol); nis.material.color.set(r.nokta); temas.renk(saha.kenar.golge);
  document.documentElement.style.setProperty('--gok', r.tema); document.querySelector('meta[name=theme-color]')?.setAttribute('content', r.tema); return saha;
}

/* ---------- temas gölgeleri: ayakların ve pota tabanının dibi ---------- */
const temas = temasKur(scene);
export function temasCiz(ben, sav) {
  temas.basla(); temas.ekle(ben.x, 0, .74, ben.y); for (const d of sav) if (d.g.visible) temas.ekle(d.x, 0, .74, d.y); if (ayak.visible) temas.ekle(ayak.position.x, ayak.position.z + .06, .98); temas.bitir();
}

/* ---------- tanecikler ---------- */
const PN = 190, pM = new T.Matrix4(), pC = new T.Color(), ps = Array.from({length: PN}, () => ({o: 0, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, s: 0, g: 0, b: 1, c: new T.Color()})); let pi = 0;
const pm = new T.InstancedMesh(new T.IcosahedronGeometry(1, 1), new T.MeshBasicMaterial({fog: false}), PN); pm.frustumCulled = false; scene.add(pm);
for (let i = 0; i < PN; i++) { pm.setMatrixAt(i, pM.makeScale(0, 0, 0)); pm.setColorAt(i, pC); }
/** Bir tanecik: yer, hız, boy, ömür, yerçekimi, renk */
export function tane(x, y, z, vx, vy, vz, s, b, g, renk) { const p = ps[pi]; p.x = x; p.y = y; p.z = z; p.vx = vx; p.vy = vy; p.vz = vz; p.s = s; p.b = p.o = b; p.g = g; p.c.set(renk); pi = (pi + 1) % PN; }
/** Yalnız yaşayan tanecikler çizilir */
export function tanelerCiz(dt) {
  let en = 0;
  for (let i = 0; i < PN; i++) { const p = ps[i]; if (p.o <= 0) continue;
    p.o -= dt; p.vy -= p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; if (p.y < .05 && p.g > 0) { p.y = .05; p.vy *= -.4; p.vx *= .7; }
    const s = p.s * max(0, min(1, p.o / p.b * 1.6)); pM.makeScale(s, s, s).setPosition(p.x, p.y, p.z); pm.setMatrixAt(en, pM); pm.setColorAt(en, p.c); en++; }
  pm.visible = en > 0; pm.count = en; if (en) pm.instanceMatrix.needsUpdate = pm.instanceColor.needsUpdate = true;
}

/* ---------- nişan noktaları ---------- */
const NN = 34, nis = new T.InstancedMesh(new T.SphereGeometry(1, 8, 6), new T.MeshBasicMaterial({color: 0xfff6d8, fog: false}), NN); nis.frustumCulled = false; nis.visible = false; scene.add(nis);
const nisK = outline(nis, 2.5);   // koyu çizgi: açık gökte de seçilsin
/** e: çıkış yeri, v: hız, sure: kaç saniyelik yol, n: nokta sayısı, akis: noktaların yürüyüşü */
export function nisanCiz(e, v, sure, n, akis, f, dibi, r = 0, yan = 0) {   // r: topun yarıçapı, verilirse yerden seker. yan: yelpaze açısı, üç yol çizilir
  nis.visible = !!v; if (!v) return; const ana = yan ? 11 : n, yn = yan ? 5 : 0; n = ana + yn * 2; nis.count = nisK.count = n;   // yan yollar seyrek ve küçük noktalıdır, elin dibinde hiç çizilmez: üç yol birbirine karışmaz
  for (let i = 0; i < n; i++) { const orta = i < ana, m = orta ? ana : yn, j = orta ? i : (i - ana) % yn, a = orta ? 0 : i < ana + yn ? -yan : yan, c = a ? cos(a) : 1, s = a ? sin(a) : 0, vx = v.x * c - v.y * s, vy = v.x * s + v.y * c;
    const t = (j + .6 + akis) / m * sure; let x = e.x + vx * t + f.ruzgar * t * t / 2, y = e.y + vy * t - f.yercekimi * t * t / 2;
    if (r && y < r) { let u = t, w = vy, h = e.y, hx = vx, X = e.x; for (let k = 0; k < 4; k++) { const q = (w + sqrt(w * w + 2 * f.yercekimi * max(0, h - r))) / f.yercekimi; if (u < q) break; X += hx * q; u -= q; w = (f.yercekimi * q - w) * f.zipla; hx *= f.yuvarlan; h = r; } x = X + hx * u; y = h + w * u - f.yercekimi * u * u / 2; }
    const b = !r && y < dibi ? 0 : (.085 - .05 * j / m) * (a ? .6 * max(0, min(1, (t * Math.hypot(v.x, v.y) * yan - .16) * 12)) : 1); pM.makeScale(b, b, b).setPosition(x, y, 0); nis.setMatrixAt(i, pM); }
  nis.instanceMatrix.needsUpdate = true;
}
/** Karanlıkta noktalar karartmanın üstünde kalır */
export function nisanUstte(a) { nis.material.transparent = a; nis.renderOrder = a ? 30 : 0; nis.material.needsUpdate = true; }

/* ---------- havadaki ödüller ---------- */
export const oduller = {}; for (const t of ['yildiz', 'saat', 'ikiKat']) { const o = oduller[t] = createOdul(t); o.g.visible = false; scene.add(o.g); }

/* ---------- kamera ---------- */
export const D = {yari: 7, boy: 9, oran: 1.6, taban: .95, ust: 0, uz: 20, px: 50};
const TH = tan(cam.fov * PI / 360), kl = V(), kp = V(), hp = V();
/** guvenli: {ust, alt} telefonun çentik ve çizgi payı (piksel); altPay: süper düğmesinin istediği yükseklik */
export function boyutla(w, h, oranPx, guvenli, altPay) {
  const a = w / h; R.setPixelRatio(oranPx); R.setSize(w, h, false); cam.aspect = a; cam.updateProjectionMatrix();
  D.oran = a; D.yari = min(8, max(3.95, a * 4.75)); D.boy = D.yari * 2 / a; D.uz = D.boy / 2 / TH; D.px = h / D.boy;
  D.taban = max(a < 1 ? D.boy * .13 : .95, (guvenli.alt + altPay) / D.px); D.ust = guvenli.ust / D.px;
}
/** ev: ana sayfa kamerasının payı 0..1; ek: ana sayfa kadrajı {uz, x, y} */
export function kameraCiz(dt, ev, ek, odak, sars) {   // sars: {x, y, z} küçük kamera vuruşu
  const y = D.boy / 2 - D.taban, s = min(1, dt * 3), k = ev * ev * (3 - 2 * ev); kl.x = mix(kl.x, odak * .04, s);
  kp.set(kl.x * 2 + sars.x, y + 1.1 + sars.y, D.uz + sars.z); hp.set(kl.x + sars.x, y + sars.y, 0);
  if (k > 0) { kp.x = mix(kp.x, ek.x, k); kp.y = mix(kp.y, ek.y + .5, k); kp.z = mix(kp.z, ek.uz, k); hp.x = mix(hp.x, ek.x, k); hp.y = mix(hp.y, ek.y, k); }
  cam.position.copy(kp); cam.lookAt(hp);
}
/** Ana sayfada karakterin ayağı (px, py) noktasında, boyu "yuk" piksele sığsın */
export function evKadraj(w, h, px, py, yuk, boy, ek) { const p = yuk / boy; ek.uz = h / (2 * p * TH); ek.x = (w / 2 - px) / p; ek.y = (py - h / 2) / p; return ek; }
/* gölge haritası iki karede bir yenilenir: göze görünmez, telefonun üçgen yükünü azaltır */
R.shadowMap.autoUpdate = false; let tek = 0;
export function cizim() { R.shadowMap.needsUpdate = (tek ^= 1) == 1; R.render(scene, cam); }
const pv = V(); export const ekrana = (x, y) => pv.set(x, y, 0).project(cam);
/** Bütün gölgelendiricileri önden derler: gizli duranlar da dahil */
export function derle() { const g = []; scene.traverse(o => { if (!o.visible && !o.isLight) { g.push(o); o.visible = true; } }); toplar[1].m.material = topM.alev; toplar[2].m.material = topM.altin; R.compile(scene, cam); return () => { for (const o of g) o.visible = false; for (const t of toplar) t.m.material = topM.duz; }; }
export function golgeKucult() { const g = ctx.isik.gunes; if (g.shadow.mapSize.x <= 512) return false; g.shadow.mapSize.set(512, 512); g.shadow.map?.dispose(); g.shadow.map = null; tek = 0; return true; }
