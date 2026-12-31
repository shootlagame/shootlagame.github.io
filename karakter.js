/* Karakterler: dokuz oyuncu ve savunmacılar. Lastik kollu çizgi film iskeleti.

   KULLANIM
     import {KARAKTERLER, SAVUNMACILAR, createKarakter} from './karakter.js';
     const ben = createKarakter('yedi', scene);          // Titan yazı tipi yüklendikten sonra çağırın (forma numarası için)

   HER KARE (sıra önemli)
     ben.x, ben.y, ben.com, ben.yon, ben.kos, ben.faz    // eski kisi() ile aynı anlamda: yer, zıplama, çömelme 0..1, yön 1/-1, koşu 0..1, adım
     ben.canlan(dt);                                     // istenirse: saç, göz kırpma, ifade ve sevinç katmanı. Girdiyi ve top yerini hiç etkilemez
     ben.tut(cekis, bos, zaman);                         // topu tutan eller. cekis 0..1, bos: 0 top elde, 1 top atıldı. Sonuç: ben.elde (dünya, topun yeri)
     ben.kur(egim);                                      // iskeleti yerleştirir. egim: başın eğimi (oyuncu .14 + cekis * .12, savunmacı .1)
     Savunmacıda tut yerine: d.savun(zaman, i) sonra d.kur(.1)
     elL / elR elle de doldurulabilir (yerel uzay: +x yüzün baktığı yer, z kameraya doğru).

   ÖLÇÜLER
     ben.birakma(cekis, com, y) -> {x, y}                // topun elden çıktığı yer, karaktere göre (x yön ile çarpılmamış)
     ben.carpisma() -> [govde, bas, el]                  // {tur:'kapsul', ax, ay, bx, by, r, e} ya da {tur:'daire', x, y, r, e}. Dizi yeniden kullanılır, saklamayın
     ben.boy                                             // saç dahil yaklaşık boy (kamera ve yazı yerleştirmek için)

   CANLILIK (hepsi isteğe bağlı, hiçbiri beklemez)
     ben.ifade = 'notr' | 'mutlu' | 'hirs' | 'saskin' | 'uzgun'
     ben.tepki('mutlu', .9)                              // süreli ifade, bitince ben.ifade değerine döner
     ben.sevin()  ben.uzul()                             // basket / blok sonrası kısa katman; eller ancak top elde değilken katılır
     ben.vitrin = 0..1                                   // ana sayfa duruşu. 1 iken ben.vitrinTop (dünya) topun duracağı yer. Oyunda 0 olmalı
     ben.donus                                           // ek dönme açısı (ana sayfada kaydırırken)
     ben.durus({L, R, dL, dR, top, omuz})                 // ana sayfa duruşunu değiştirir (null: kendisininki). omuz > 0: kollar iki yandan çıkar, sırt açık kalır
     ben.yat = 0..1                                      // yere serilme (Dino'nun kükremesi): 1 iken sırtüstü yatar. Yerini ve çarpışmayı değiştirmez
     ben.dispose()

   KARAKTERLER[id]     ad, slogan, arti [iyi yan], eksi [zayıf yan] (tam birer tane), fiyat (yıldız; hepsi aynı: pahalı olan güçlü sanılmasın), super {ad, tur, metin, sure}, oyun {...}. Yedi eski sayılarla birebir.
   SAVUNMACILAR[id]    sav {per, vz, g, gez, takip, hizMax}: zıplama yüksekliği y = vz*q - g*q*q (q: .3 sn çömelmeden sonra). Uçuş .75 sn'yi geçmez.

   Çizim: karakter başına 3 çağrı (gövde, kontur, numara) + gölgede 1. Bütün parçalar tek ağda; her köşe tek kemiğe bağlı. */
import {T, toon, inkMat, sculpt} from './toon.js';
import {t as yaz, yaziBagla} from './dil.js';
const {PI, sin, cos, abs, min, max, exp} = Math;
const cl = (x, a, b) => min(b, max(a, x)), mix = (a, b, k) => a + (b - a) * k;

/* ================= oyun sayıları ================= */
/* oyun:
   hizMax     en çok atış hızı            kosuKat/kosuMax  yeni yere koşma (hız = fark*kosuKat, en çok kosuMax)
   bekle      atıştan sonra yeni top (sn) belirme          topun elde büyüme hızı
   topZaman   topun zaman katsayısı (yörünge aynı, uçuş yavaş)
   nokta      nişan noktalarının uzunluk katsayısı
   uzakEk     uzak atışa ek puan          saat             süre akış katsayısı
   miknatis   çembere hafif çekim 0..1    temizEk          temiz şutun ek puanı (false: yok)
   savYer     savunmacı ne kadar uzakta durur  savZip          savunmacının zıplama katsayısı    supHiz  süperin dolma hızı    sureKat  basketin kazandırdığı süre
   Sayılar yayındaki sürümle aynıdır. Ölçü: deneme/dengeli.js ve insan.js */
const oyunS = {hizMax: 18.5, kosuKat: 9, kosuMax: 11, bekle: .28, belirme: 7, topZaman: 1, nokta: 1, uzakEk: 0, saat: 1, miknatis: 0, temizEk: true, savYer: 0, savZip: 1, supHiz: 1, sureKat: 1};
export const KARAKTERLER = {
  yedi:    {fiyat: 0,
            super: {tur: 'alev', sure: 0}, oyun: {...oyunS, supHiz: .75}},
  kule:    {fiyat: 100,
            super: {tur: 'uzunkol', sure: 4}, oyun: {...oyunS, kosuKat: 4.5, kosuMax: 5, supHiz: 1.2, sureKat: .99}},
  firtina: {fiyat: 100,
            super: {tur: 'uclu', sure: 0}, oyun: {...oyunS, kosuKat: 14, kosuMax: 18, bekle: .08, belirme: 14, nokta: .8, supHiz: 1.6, savYer: .1, sureKat: .9}},
  keskin:  {fiyat: 100,
            super: {tur: 'gorus', sure: 6}, oyun: {...oyunS, topZaman: .88, nokta: 1.35, uzakEk: 1, sureKat: .74, supHiz: 1}},
  nine:    {fiyat: 100,
            super: {tur: 'cay', sure: 5}, oyun: {...oyunS, hizMax: 18.2, saat: .88, kosuKat: 6, kosuMax: 7, savYer: .22, savZip: .1, sureKat: .82, supHiz: 1.2, temizEk: 2}},
  robo:    {fiyat: 100,
            super: {tur: 'miknatis', sure: 3}, oyun: {...oyunS, miknatis: .035, nokta: .82, temizEk: false, supHiz: 1.2, sureKat: 1.02}},
  dino:    {fiyat: 100,
            super: {tur: 'kukre', sure: 5}, oyun: {...oyunS, bekle: .6, savYer: .2, savZip: .5, supHiz: 1.1}},
  zuzu:    {fiyat: 100,
            super: {tur: 'buyuk', sure: 5}, oyun: {...oyunS, nokta: 1.5, topZaman: .78}},
  maske:   {fiyat: 100,
            super: {tur: 'sans', sure: 4}, oyun: {...oyunS, supHiz: 1.7, nokta: .75, sureKat: .88}},
};
/* yazılar o anki dilin sözlüğünden: 'kar.<kimlik>' */
for (const id in KARAKTERLER) { const k = KARAKTERLER[id], y = 'kar.' + id + '.'; yaziBagla(k, {ad: y + 'ad', slogan: y + 'slogan'}); yaziBagla(k.super, {ad: y + 'super', metin: y + 'metin'}); for (const a of ['arti', 'eksi']) Object.defineProperty(k, a, {enumerable: true, get: () => [yaz(y + a)]}); }
const savS = {per: 2.1, vz: 6.2, g: 8.4, gez: .35, takip: 6, hizMax: 9};
export const SAVUNMACILAR = {
  mavi:  {sav: {...savS}},
  pembe: {sav: {...savS, per: 2.55}},
  iri:   {sav: {per: 2.8, vz: 3.4, g: 4.6, gez: .2, takip: 3.5, hizMax: 5}},
  yay:   {sav: {per: 1.7, vz: 9, g: 12, gez: .6, takip: 8, hizMax: 12}},
};

/* ================= yontma yardımcıları ================= */
let SADE = 1;                                         // savunmacılar hep küçük görünür: onlar kurulurken bölmeler seyrelir
const az = (n, k = .82) => max(6, Math.round(n * k * SADE)); // telefonda fark edilmeyen bölmeleri kısar
const kure = (r, a = 16, b = 12) => new T.SphereGeometry(r, r > .13 ? az(a, 1) : az(a), r > .13 ? az(b, 1) : max(5, az(b)));
const kaps = (r, l, a = 4, b = 10) => new T.CapsuleGeometry(r, l, min(a, 3), az(b, .9));
const halka = (r, k, a = 7, b = 22, yay = PI * 2) => new T.TorusGeometry(r, k, min(a, 6), az(b), yay);
const sil = (r1, r2, h, a = 16, ustu = false) => new T.CylinderGeometry(r1, r2, h, a, 1, ustu);
/** Köşeleri yuvarlak kutu */
function kutu(w, h, d, r) {
  const g = new T.BoxGeometry(2, 2, 2, 5, 5, 5), p = g.attributes.position, n = g.attributes.normal, Y = [w / 2, h / 2, d / 2], v = [0, 0, 0], c = [0, 0, 0];
  for (let i = 0; i < p.count; i++) {
    let l = 0;
    for (let j = 0; j < 3; j++) { const t = p.array[i * 3 + j], q = r / Y[j], k = Math.round(abs(t) * 2.5 - .5); v[j] = Math.sign(t) * [1 - q, 1 - q * .45, 1][k] * Y[j]; c[j] = cl(v[j], r - Y[j], Y[j] - r); l += (v[j] - c[j]) ** 2; }
    l = Math.sqrt(l) || 1; for (let j = 0; j < 3; j++) { n.array[i * 3 + j] = (v[j] - c[j]) / l; p.array[i * 3 + j] = c[j] + n.array[i * 3 + j] * r; }
  }
  return g;
}
/** Sivri tutam: a'dan b'ye incelen koni, dibi yuvarlak */
function diken(k, kemik, a, b, r, renk, w = 3.5) {
  const d = new T.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), l = d.length(), e = new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize()));
  k.ek(kemik, new T.LatheGeometry([[0, -r * .8], [r * .75, -r * .55], [r, 0], [r * .78, l * .35], [r * .42, l * .7], [r * .1, l * .96], [0, l]].map(p => new T.Vector2(...p)), 12), renk, {p: a, r: [e.x, e.y, e.z], w, yum: 1});
}
/** Sert kenarlarda kontur kopmasın diye aynı yerdeki köşelerin normallerini ortalar */
function yumusakNormal(g) {
  const p = g.attributes.position.array, n = g.attributes.normal.array, h = new Map(), o = new Float32Array(n.length), key = i => Math.round(p[i] * 1e3) + ',' + Math.round(p[i + 1] * 1e3) + ',' + Math.round(p[i + 2] * 1e3);
  for (let i = 0; i < p.length; i += 3) { const k = key(i), v = h.get(k) || [0, 0, 0]; v[0] += n[i]; v[1] += n[i + 1]; v[2] += n[i + 2]; h.set(k, v); }
  for (let i = 0; i < p.length; i += 3) { const v = h.get(key(i)), l = Math.hypot(...v) || 1; o[i] = v[0] / l; o[i + 1] = v[1] / l; o[i + 2] = v[2] / l; }
  return o;
}
const _m = new T.Matrix4(), _q = new T.Quaternion(), _e = new T.Euler(), _p = new T.Vector3(), _s = new T.Vector3();

/** Parça toplayıcı: her parça bir kemiğe bağlanır, sonunda tek ağ olur.
    ek(kemik, geometri, renk, {w: kontur kalınlığı, p: yer, r: dönme, s: ölçek, duz: ışıksız renk}) */
function toplayici(kemikler) {
  const L = []; let kv = 0, kn = 0;
  return {
    ek(kemik, g, renk, {w = 4, p = [0, 0, 0], r = [0, 0, 0], s = [1, 1, 1], duz = 0, yum = /Cylinder|Cone/.test(g.type)} = {}) {
      const ki = kemikler.indexOf(kemik); if (ki < 0) throw Error('kemik yok: ' + kemik);
      if (typeof s == 'number') s = [s, s, s];
      g.applyMatrix4(_m.compose(_p.set(...p), _q.setFromEuler(_e.set(...r)), _s.set(...s)));
      g.computeBoundingSphere(); L.push({g, ki, iri: w > 0 && !duz && !/Torus|Lathe/.test(g.type) && g.boundingSphere.radius > .2, c: new T.Color(renk), w, duz, kn: yum ? yumusakNormal(g) : g.attributes.normal.array}); kv += g.attributes.position.count; kn += g.index.count;
    },
    bitir() {
      L.sort((a, b) => b.iri - a.iri); let golge = 0;                           // iri parçalar başta: gölgeye yalnız onlar çizilir
      const P = new Float32Array(kv * 3), N = new Float32Array(kv * 3), M = new Float32Array(kv * 3), C = new Float32Array(kv * 3), D = new Float32Array(kv * 2), S = new Uint16Array(kv * 4), W = new Float32Array(kv * 4), I = [], J = []; let v = 0;
      for (const {g, ki, c, w, duz, kn, iri} of L) {
        const n = g.attributes.position.count; P.set(g.attributes.position.array, v * 3); N.set(g.attributes.normal.array, v * 3); M.set(kn, v * 3);
        for (let i = v; i < v + n; i++) { C[i * 3] = c.r; C[i * 3 + 1] = c.g; C[i * 3 + 2] = c.b; D[i * 2] = w; D[i * 2 + 1] = duz; S[i * 4] = ki; W[i * 4] = 1; }
        for (const i of g.index.array) { I.push(i + v); if (w) J.push(i + v); } if (iri) golge = I.length; v += n; g.dispose();
      }
      const yap = ix => { const b = new T.BufferGeometry(); for (const [a, d, k] of [['position', P, 3], ['normal', N, 3], ['konN', M, 3], ['color', C, 3], ['ozel', D, 2], ['skinIndex', S, 4], ['skinWeight', W, 4]]) b.setAttribute(a, new T.BufferAttribute(d, k)); b.setIndex(ix); b.boundingSphere = new T.Sphere(new T.Vector3(), 9); return b; };
      const ana = yap(I), kontur = new T.BufferGeometry(); for (const a in ana.attributes) kontur.setAttribute(a, ana.attributes[a]); kontur.setIndex(J); kontur.boundingSphere = ana.boundingSphere; // köşeler ortak, yalnız dizin ayrı
      return {ana, kontur, golge, ucgen: (I.length + J.length) / 3};
    }};
}

/* ortak malzemeler: köşe rengi, ışıksız bölge (göz, ekran) ve parça başına kontur kalınlığı */
const TERS = 'mat3 kM=mat3(skinMatrix);mat3 kN=mat3(cross(kM[1],kM[2]),cross(kM[2],kM[0]),cross(kM[0],kM[1]));'; // esneyen uzuvlarda doğru normal
let govM, konM, golM; // golM: iskeletli gölge ayrı malzeme, yoksa three her karede program değiştirir
function malzeme() {
  if (govM) return;
  govM = toon(0xffffff, {vertexColors: true}); const e1 = govM.onBeforeCompile;
  govM.onBeforeCompile = s => { e1(s);
    s.vertexShader = 'attribute vec2 ozel;varying float vDuz;\n' + s.vertexShader.replace('#include <skinnormal_vertex>', `mat4 skinMatrix=bindMatrixInverse*boneMatX*bindMatrix;${TERS}objectNormal=kN*objectNormal;vDuz=ozel.y;`);
    s.fragmentShader = 'varying float vDuz;\n' + s.fragmentShader.replace('#include <opaque_fragment>', 'outgoingLight=mix(outgoingLight,diffuseColor.rgb,vDuz);\n#include <opaque_fragment>'); };
  govM.customProgramCacheKey = () => 'karakter';
  golM = new T.MeshDepthMaterial({depthPacking: T.RGBADepthPacking});
  konM = inkMat(1); const e2 = konM.onBeforeCompile;
  konM.onBeforeCompile = s => { e2(s); s.vertexShader = 'attribute vec2 ozel;attribute vec3 konN;\n' + s.vertexShader.replace('nI=(skinMatrix*vec4(normal,0.)).xyz;', TERS + 'nI=kN*konN;').replace('nV*uW*', 'nV*uW*ozel.x*'); };
  konM.customProgramCacheKey = () => 'karakterkontur';
}

/* ================= kemikler =================
   gov ve bas gövdeye, uzuvlar (ust alt el but bal ay) iki yana; gözler, kaşlar, ağızlar başa bağlı.
   k1 k2 k3 sallanan zincir (saç, bant ucu, anten), etek ve yayL/R yalnız kullananlarda. */
const YAN = ['L', 'R'], UZUV = ['ust', 'alt', 'el', 'but', 'bal', 'ay'];
const KEMIK = ['gov', 'bas', 'goz', 'bebek', 'kasL', 'kasR', 'gulus', 'acik', 'yuvarlak', 'uzgun', 'k1', 'k2', 'k3', 'etek', 'yayL', 'yayR', ...YAN.flatMap(s => UZUV.map(u => u + s))];
const EBEVEYN = {goz: 'bas', bebek: 'goz', kasL: 'bas', kasR: 'bas', gulus: 'bas', acik: 'bas', yuvarlak: 'bas', uzgun: 'bas', k1: 'bas', k2: 'k1', k3: 'k2', yayL: 'ayL', yayR: 'ayR'};

/* ================= ortak vücut parçaları ================= */
const KARA = 0x1b0f2b, KREM = 0xfff3dc, BEYAZ = 0xffffff;
/** Kollar, bacaklar, eller, ayakkabılar */
function uzuvlar(k, o) {
  const {ten, kolR = [.1, .09], bacR = [.17, .1], elR = .15, ayR = .2, but = ten, bal = ten, ust = ten, alt = ten, el = ten, ay = KREM, ayS = [1.45, .72, .9]} = o;
  for (const s of YAN) {
    k.ek('ust' + s, kaps(kolR[0], 1, 5, 12), ust); k.ek('alt' + s, kaps(kolR[1], 1, 5, 12), alt); k.ek('but' + s, kaps(bacR[0], 1, 5, 12), but); k.ek('bal' + s, kaps(bacR[1], 1, 5, 12), bal);
    k.ek('el' + s, kure(elR, 14, 10), el); if (ayR) k.ek('ay' + s, kure(ayR, 14, 10), ay, {s: ayS});
  }
}
/** Bant, çorap, kolluk: uzvun üstüne halka. u: -.5 alt uç, .5 üst uç */
const sargi = (k, kemik, r, u0, u1, renk, w = 3) => k.ek(kemik, sil(r, r, u1 - u0, 14), renk, {p: [0, (u0 + u1) / 2, 0], w});
/** Çizgi film gözleri. Yedi'nin gözleri varsayılan ölçüdür. */
function gozler(k, {x = .17, ara = .1, z = .3, dz = .07, r = .095, br = .05, renk = KARA, w = 3} = {}) {
  for (const s of [-1, 1]) { const X = x + s * ara, Z = z - (s > 0 ? dz : 0); k.ek('goz', kure(r, 14, 10), BEYAZ, {p: [X, 0, Z], s: [.85, 1.15, .6], w, duz: 1}); k.ek('bebek', kure(br, 10, 8), renk, {p: [X + .02, 0, Z + .045 * r / .095], w: 0, duz: 1}); }
}
/** Kaşlar ve dört ağız. Parçalar kemik uzayında; yerleri tanımdaki agiz / kas ayarından gelir. */
function yuzParca(k, {kas = KARA, kasR = .022, kasL = .1, ag = .085, cizgi = KARA, ic = 0x7a1238, dil = 0xff6f8f, dis = true} = {}) {
  for (const s of YAN) k.ek('kas' + s, kaps(kasR, kasL, 3, 8), kas, {r: [0, 0, PI / 2], w: 1.5, duz: cizgi == KARA ? 0 : 1});
  const uc = (kem, y, r) => { for (const s of [-1, 1]) k.ek(kem, kure(.017, 6, 4), cizgi, {p: [s * r, y, 0], w: 0, duz: 1}); };
  k.ek('gulus', halka(ag, .017, 5, 9, PI), cizgi, {r: [0, 0, PI], p: [0, ag * .55, 0], s: [1, .8, 1], w: 0, duz: 1}); uc('gulus', ag * .55, ag);
  k.ek('uzgun', halka(ag * .8, .017, 5, 9, PI), cizgi, {p: [0, -ag * .45, 0], s: [1, .75, 1], w: 0, duz: 1}); uc('uzgun', -ag * .45, ag * .8);
  const yarim = r => new T.CircleGeometry(r, 18, PI, PI), A = ag * 1.25;
  k.ek('acik', yarim(A + .022), cizgi, {p: [0, A * .5 + .012, .012], w: 0, duz: 1}); k.ek('acik', yarim(A), ic, {p: [0, A * .5, .017], w: 0, duz: 1});
  if (dil != null) k.ek('acik', new T.CircleGeometry(A * .42, 14), dil, {p: [0, -A * .16, .021], s: [1.15, .62, 1], w: 0, duz: 1}); if (dis) k.ek('acik', new T.PlaneGeometry(A * 1.5, A * .24), BEYAZ, {p: [0, A * .37, .023], w: 0, duz: 1});
  k.ek('yuvarlak', new T.CircleGeometry(ag * .72 + .02, 18), cizgi, {p: [0, 0, .012], w: 0, duz: 1}); k.ek('yuvarlak', new T.CircleGeometry(ag * .72, 18), ic, {p: [0, 0, .017], w: 0, duz: 1});
}
const kulak = (k, ten, x, y, z, r = .08) => k.ek('bas', kure(r, 10, 8), ten, {p: [x, y, z], s: [.8, 1.1, .6], w: 3});

/* ================= karakter tanımları =================
   Uzunluklar yerden ya da kalçadan. Varsayılan iskelet ölçüsü eski oyuncunun ölçüsüdür. */
const TEMEL = {
  kalca: .98, cok: .42, omuz: .72, govY: .34, basX: .04, basY: 1.18, kalcaZ: .2, omuzZ: 1.7, adim: .5, kaldir: .34, bilek: .15, ayX: .09, durus: [-.14, .16], diz: .1,
  dirsek: [.2, -.24, .9], dirsekCek: null, yuzAcik: true,                      // dirsekCek: kameraya yakın dirseğin yeri, kol yüzü kapatmasın diye. yuzAcik: top eldeyken hep, atınca da önden (Yedi'de yalnız nişanda)
  tut: {x: .46, y: 2.86, cekX: .2, com: .62, L: [-.05, -.12, .27], R: [-.02, -.14, -.27], sonL: [.62, .28], sonR: [.5, .12]},
  carp: {com: .4, govBoy: .6, govR: .33, basX: .04, basY: 1.18, basR: .35, elX: .3, elY: 1.95, elCom: .4, elR: .2}, savEl: [.36, .24],
  no: {p: [.03, .08, .37], r: .1, b: .5}, agiz: {p: [.2, -.2, .285], r: [.42, .5, 0]}, kas: {y: .13, x: [.08, .275], z: [.355, .28]}, notr: null, kasYok: false,
  zincir: null, zincirAci: [0, 0, 0], boy: 2.75, suz: 0, parmakUcu: 0,         // suz: havada süzülürken gövdenin inip çıkması, parmakUcu: ayağın sarkması
  bos: {L: [.42, 1.0, .5], R: [-.3, 1.06, -.42], dL: [0, -.05, 1], dR: [-.25, 0, 1.2], top: [.55, .8, .5]},
};
const HAZIR = {g: 1};                                                           // hafif gülümseme

/** Eski kisi(): Yedi, Mavi ve Pembe aynı kalıptan */
function kisiParca(k, forma, sort, ten, sac, yuz) {
  uzuvlar(k, {ten, but: sort});
  k.ek('gov', kure(.42, 22, 16), forma, {s: [.88, 1.08, .82], w: 4.5}); k.ek('gov', kure(.4, 20, 14), sort, {s: [.9, .62, .84], p: [0, -.36, 0]});
  k.ek('bas', kure(.37, 24, 18), ten, {s: [1, .98, .94], w: 4.5}); k.ek('bas', halka(.345, .055, 8, 28), KREM, {r: [PI / 2 - .1, 0, 0], p: [0, .14, 0], w: 3});
  k.ek('bas', new T.SphereGeometry(.375, 20, 12, 0, 7, 0, 1.12), sac, {p: [0, .04, 0]}); for (let i = 0; i < 4; i++) k.ek('bas', kure(.14, 10, 8), sac, {p: [-.2 + i * .13, .36 + .05 * sin(i * 2), 0], w: 3.5});
  gozler(k); k.ek('bas', kure(.065, 10, 8), ten, {p: [.3, -.09, .22], w: 3}); yuzParca(k, {kas: sac, ...yuz});
}

const TANIM = {
  /* ---- 1 Yedi: eski kahraman, ölçüler ve parçalar aynı ---- */
  yedi: {numara: '7', T: {dirsekCek: [-.5, .02, .95], yuzAcik: false, kasYok: true, boy: 2.75,
      bos: {L: [.86, 1.74, .32], R: [-.3, 1.08, -.44], dL: [.2, -.12, .9], dR: [-.3, .02, 1.3], top: [.88, 2.17, .3], don: 7}},
    kur: k => kisiParca(k, 0xffc44d, 0x7a3f98, 0xc98252, 0x2c1836)},

  /* ---- 2 Kule: incecik, upuzun; düz tepeli saç, dize kadar çorap ---- */
  kule: {numara: '22', T: {kalca: 1.5, cok: .62, omuz: .84, govY: .42, basX: .08, basY: 1.5, kalcaZ: .15, omuzZ: 1.75, adim: .72, kaldir: .5, diz: .14, ayX: .11, boy: 3.95,
      dirsek: [.22, -.3, 1], dirsekCek: [-.52, .05, 1.2], tut: {x: .56, y: 3.86, cekX: .22, com: .85, L: [-.05, -.14, .25], R: [-.02, -.16, -.25], sonL: [1.06, .22], sonR: [.86, .1]},
      carp: {com: .6, govBoy: .7, govR: .26, basX: .08, basY: 1.5, basR: .34, elX: .3, elY: 2.4, elCom: .3, elR: .18},
      no: {p: [.03, .12, .305], r: .1, b: .4}, agiz: {p: [.17, -.24, .265], r: [.3, .5, 0]}, kas: {y: .17, x: [.05, .235], z: [.325, .255]}, notr: {g: 1, goz: .62, kasY: .01},
      bos: {L: [.52, 1.38, .46], R: [-.34, 1.62, -.36], dL: [.14, -.02, 1.2], dR: [-.3, 0, 1.2], top: [.56, 1.14, .5]}},
    kur(k) {
      const ten = 0x8a5236, sac = 0x35204a, yes = 0x35b56a, kr = 0xfff3dc, tur = 0xff8a3c;
      uzuvlar(k, {ten, kolR: [.078, .072], bacR: [.125, .078], elR: .15, but: kr, ay: tur, ayR: .21, ayS: [1.55, .7, .85]});
      k.ek('gov', kaps(.29, .42, 6, 20), yes, {s: [.92, 1, .9], w: 4.5}); k.ek('gov', kaps(.27, .12, 5, 18), kr, {p: [0, -.4, 0], s: [1, .9, .95]}); k.ek('gov', halka(.262, .025, 6, 22), tur, {r: [PI / 2, 0, 0], p: [0, -.26, 0], w: 2, s: [1, .95, 1]});
      k.ek('gov', kaps(.1, .26), ten, {p: [.02, .62, 0]}); k.ek('gov', halka(.125, .03, 6, 16), kr, {r: [PI / 2, 0, 0], p: [.01, .47, 0], w: 2});
      for (const s of YAN) { sargi(k, 'bal' + s, .098, -.5, .28, BEYAZ); sargi(k, 'bal' + s, .106, .1, .19, yes, 0); sargi(k, 'alt' + s, .095, .2, .42, tur); }
      k.ek('bas', kure(.33, 24, 18), ten, {s: [.98, 1.24, .94], w: 4.5});
      k.ek('bas', sil(.4, .32, .36, 22), sac, {p: [-.03, .5, 0], w: 4.5}); k.ek('bas', new T.SphereGeometry(.335, 20, 8, 0, 7, 0, 1.02), sac, {p: [-.03, .08, 0], r: [0, 0, .16], s: [1, 1.13, .97], w: 3.5});
      kulak(k, ten, -.17, -.03, .28, .085); gozler(k, {x: .15, ara: .095, z: .275, dz: .06}); k.ek('bas', kaps(.05, .07), ten, {p: [.29, -.1, .2], r: [0, 0, .3], w: 3});
      yuzParca(k, {kas: sac});
    }},

  /* ---- 3 Fırtına: kısa, tıknaz; arkaya savrulan sarı saç, uçuşan bant ---- */
  firtina: {numara: '3', T: {kalca: .64, cok: .26, omuz: .62, govY: .34, basX: .1, basY: 1.13, kalcaZ: .24, omuzZ: 1.9, adim: .52, kaldir: .3, bilek: .16, diz: .12, durus: [-.2, .22], boy: 2.35,
      dirsek: [.24, -.26, 1], dirsekCek: [-.6, -.02, 1.1], tut: {x: .56, y: 2.56, cekX: .2, com: .46, L: [-.05, -.13, .29], R: [-.02, -.15, -.29], sonL: [1.1, .1], sonR: [.94, 0]},
      carp: {com: .26, govBoy: .5, govR: .42, basX: .1, basY: 1.13, basR: .42, elX: .3, elY: 1.95, elCom: .2, elR: .2},
      no: {p: [.05, .06, .49], r: .1, b: .54}, agiz: {p: [.24, -.215, .325], r: [.36, .52, 0]}, kas: {y: .165, x: [.09, .32], z: [.41, .315]}, notr: {a: .72, kasA: .22}, zincir: [[-.4, .12, -.02], [0, -.24, 0], [0, -.22, 0]], zincirAci: [-1.0, -.1, -.1],
      bos: {L: [.8, 1.0, .4], R: [-.5, 1.12, -.5], dL: [.1, .12, 1], dR: [-.16, -.12, 1.3], top: [.84, .7, .42], sek: .55}},
    kur(k) {
      const ten = 0xf6b98a, sar = 0xffd23f, kir = 0xe8394a, lac = 0x2b3380;
      uzuvlar(k, {ten, kolR: [.135, .12], bacR: [.21, .14], elR: .18, but: lac, ay: sar, ayR: .235, ayS: [1.45, .74, .95]});
      k.ek('gov', kure(.5, 24, 16), kir, {s: [.98, .94, .9], w: 4.5}); k.ek('gov', kure(.47, 20, 14), lac, {p: [0, -.32, 0], s: [.96, .6, .9]}); k.ek('gov', halka(.2, .035, 6, 18), sar, {r: [PI / 2, 0, 0], p: [.03, .42, 0], w: 2});
      for (const s of YAN) { sargi(k, 'alt' + s, .14, -.3, .05, sar); sargi(k, 'bal' + s, .16, -.5, .05, BEYAZ); }
      k.ek('bas', kure(.43, 26, 18), ten, {s: [1, .94, .94], w: 4.5});
      // rüzgarla geriye yatan sivri saç
      k.ek('bas', new T.SphereGeometry(.437, 20, 10, 0, 7, 0, 1.3), sar, {p: [-.02, .03, 0], r: [0, 0, .12], s: [1, .97, .97]});
      for (const [a, b, r] of [[[.2, .3, .1], [.06, .84, .12], .17], [[.02, .34, -.06], [-.3, 1.0, -.06], .2], [[-.1, .32, .12], [-.66, .84, .14], .2], [[-.2, .2, -.08], [-.9, .56, -.06], .2], [[-.22, .1, .16], [-.86, .24, .18], .18], [[-.24, -.06, .06], [-.7, -.12, .08], .16]]) diken(k, 'bas', a, b, r, sar);
      k.ek('bas', halka(.418, .05, 8, 28), kir, {r: [PI / 2 - .1, 0, 0], p: [0, .13, 0], s: [1, 1, .97], w: 3});
      k.ek('k1', kaps(.055, .2), kir, {p: [0, -.12, 0], s: [1, 1, .6], w: 3}); k.ek('k2', kaps(.055, .18), kir, {p: [0, -.11, 0], s: [1.1, 1, .6], w: 3}); k.ek('k3', kaps(.05, .14), kir, {p: [0, -.09, 0], s: [1.25, 1, .6], w: 3});
      gozler(k, {x: .205, ara: .115, z: .355, dz: .08, r: .11, br: .056}); k.ek('bas', kure(.075, 10, 8), ten, {p: [.37, -.07, .24], w: 3});
      k.ek('bas', kaps(.026, .1), 0xfff0c8, {p: [.385, -.045, .305], r: [0, .7, 1.4], w: 1.5}); yuzParca(k, {kas: 0xb56a1c, kasR: .036, kasL: .12, ag: .1});
    }},

  /* ---- 4 Keskin: ince kız; uzun at kuyruğu, tek kolda atıcı kolluğu ---- */
  keskin: {numara: '10', T: {kalca: 1.08, cok: .46, omuz: .62, govY: .34, basX: .05, basY: 1.13, kalcaZ: .15, omuzZ: 1.65, adim: .6, kaldir: .4, bilek: .13, diz: .12, durus: [-.13, .15], boy: 2.75,
      dirsek: [.2, -.24, .9], dirsekCek: [-.5, .02, 1.1], tut: {x: .5, y: 2.9, cekX: .2, com: .66, L: [-.05, -.12, .26], R: [-.02, -.14, -.26], sonL: [.98, .18], sonR: [.82, .06]},
      carp: {com: .44, govBoy: .6, govR: .26, basX: .05, basY: 1.13, basR: .35, elX: .3, elY: 1.95, elCom: .4, elR: .18},
      no: {p: [.03, .1, .268], r: .1, b: .38}, agiz: {p: [.2, -.195, .275], r: [.42, .5, 0]}, kas: {y: .15, x: [.08, .27], z: [.33, .255]}, notr: {g: .85, kasA: .05}, zincir: [[-.36, .25, 0], [0, -.33, 0], [0, -.32, 0]], zincirAci: [-1.05, .5, .3],
      bos: {L: [-.02, 1.42, .52], R: [.98, 1.86, -.2], dL: [-.24, .1, 1.3], dR: [0, -.05, .7], top: [.1, 1.2, .5]}},
    kur(k) {
      const ten = 0xe8a878, sac = 0xc43a2c, tur = 0x18b9b4, gece = 0x2f2a6b, sar = 0xffd23f;
      uzuvlar(k, {ten, kolR: [.075, .068], bacR: [.115, .078], elR: .125, but: gece, ay: BEYAZ, ayR: .175, ayS: [1.5, .72, .85]});
      k.ek('gov', sculpt([{c: [0, .16, 0], e: [.265, .24, .24], k: .1}, {a: [0, .1, 0], b: [0, -.22, 0], r: .2, r2: .2, k: .12}, {c: [0, -.3, 0], e: [.26, .12, .25], k: .1}], {res: .06}), tur, {w: 4.5});
      k.ek('gov', sil(.265, .37, .3, 20), gece, {p: [0, -.42, 0], s: [1, 1, .9]}); k.ek('gov', sil(.278, .295, .065, 20), sar, {p: [0, -.29, 0], s: [1, 1, .92], w: 2}); k.ek('gov', kaps(.075, .18), ten, {p: [.02, .44, 0], w: 3.5});
      sargi(k, 'altL', .085, -.45, .5, BEYAZ); sargi(k, 'ustL', .09, -.5, -.05, BEYAZ); for (const s of YAN) { sargi(k, 'bal' + s, .092, -.5, .12, BEYAZ); sargi(k, 'bal' + s, .1, .0, .08, tur, 0); }
      k.ek('bas', kure(.355, 24, 18), ten, {s: [1, 1, .94], w: 4.5});
      k.ek('bas', sculpt([{c: [-.04, .07, 0], e: [.375, .355, .365], k: .03}, {c: [.24, -.2, .24], e: [.3, .37, .36], cut: true, k: .02}, {a: [.02, .27, .25], b: [.26, .13, .285], r: .1, r2: .035, k: .05}, {a: [-.06, .1, .32], b: [-.05, -.2, .3], r: .07, r2: .03, k: .05}], {res: .052}), sac, {w: 4});
      k.ek('bas', kure(.12, 12, 9), sar, {p: [-.35, .26, 0], w: 3.5, s: [.9, 1.1, 1.1]});
      k.ek('k1', kaps(.15, .24, 5, 12), sac, {p: [0, -.18, 0]}); k.ek('k2', kaps(.155, .2, 5, 12), sac, {p: [0, -.15, 0]}); diken(k, 'k3', [0, -.02, 0], [0, -.46, 0], .15, sac, 4);
      gozler(k, {x: .175, ara: .1, z: .285, dz: .07, r: .1, br: .056}); for (const [x, zz, a] of [[.005, .33, .7], [.335, .235, -.5]]) k.ek('goz', kaps(.016, .06, 3, 6), KARA, {p: [x, .075, zz], r: [0, 0, a], w: 0, duz: 1});
      k.ek('bas', kure(.045, 10, 8), ten, {p: [.315, -.09, .19], w: 3}); k.ek('bas', kure(.05, 10, 8), 0xff8f7a, {p: [.06, -.13, .305], s: [1.2, .7, .3], w: 0, duz: .5}); kulak(k, ten, -.07, -.04, .32, .065); k.ek('bas', halka(.055, .014, 6, 14), sar, {p: [-.07, -.16, .35], w: 1.5}); yuzParca(k, {kas: 0x7c2018, ag: .075, kasR: .018});
    }},

  /* ---- 5 Nine: topuz, gözlük, hırka, uzun etek; topu iki elle alttan atar ---- */
  nine: {numara: '65', alttan: true, T: {kalca: .86, cok: .26, omuz: .62, govY: .32, basX: .2, basY: 1.08, kalcaZ: .15, omuzZ: 1.9, adim: .36, kaldir: .2, bilek: .13, diz: .06, durus: [-.12, .14], boy: 2.5,
      dirsek: [.02, -.16, 1.1], tut: {x: .76, y: 1.24, cekX: .26, com: .5, L: [-.04, -.1, .28], R: [0, -.12, -.28], sonL: [1.12, 1.12], sonR: [1.02, 1.02]},
      carp: {com: .24, govBoy: .45, govR: .38, basX: .2, basY: 1.08, basR: .38, elX: .5, elY: .5, elCom: .2, elR: .18},
      no: {p: [.1, .0, .432], r: .16, b: .36}, agiz: {p: [.2, -.215, .285], r: [.42, .5, 0]}, kas: {y: .17, x: [.08, .285], z: [.35, .27]}, notr: {g: 1.1, goz: .9},
      bos: {L: [.56, .98, .34], R: [.6, .96, -.3], dL: [-.05, -.12, 1], dR: [-.05, -.12, 1], top: [.62, 1.1, .1]}},
    kur(k) {
      const ten = 0xf3c6a0, kir = 0xd9d4e6, lila = 0x9a78d8, bor = 0xb8324f, alt = 0xffc93c;
      uzuvlar(k, {ten, kolR: [.12, .11], bacR: [.1, .085], elR: .135, ust: lila, alt: lila, but: bor, bal: 0xd9a27c, ay: 0xe8647c, ayR: .185, ayS: [1.4, .72, .95]});
      k.ek('gov', sculpt([{c: [.06, .02, 0], e: [.39, .36, .37], k: .1}, {c: [-.06, .22, 0], e: [.3, .22, .32], k: .15}], {res: .072}), lila, {w: 4.5});
      k.ek('gov', kure(.36, 20, 14), KREM, {p: [.09, .0, .075], s: [.86, .97, .945], w: 2.5}); // hırkanın önündeki forma
      for (let i = 0; i < 7; i++) { const a = -.5 + i * .42; k.ek('gov', kure(.038, 8, 6), BEYAZ, {p: [.13 + .2 * sin(a), .33 - .05 * sin(i / 6 * PI), .22 * cos(a) + .06], w: 1.5}); }
      k.ek('etek', sil(.33, .48, .5, 24), bor, {p: [0, -.23, 0], s: [1, 1, .92], w: 4.5}); k.ek('etek', sil(.478, .495, .08, 24), alt, {p: [0, -.44, 0], s: [1, 1, .92], w: 2});
      for (let i = 0; i < 12; i++) { const a = i * PI / 6 + (i % 2) * .1, y = i % 2 ? -.36 : -.18, r = .33 + (-y + .02) * .3; k.ek('etek', kure(.04, 6, 5), 0xffb3c4, {p: [sin(a) * r, y, cos(a) * r * .92], s: [1, 1, .5], r: [0, a, 0], w: 0}); }
      for (const s of YAN) { sargi(k, 'bal' + s, .105, -.5, .1, KREM); k.ek('ay' + s, kure(.055, 8, 6), KREM, {p: [.2, .1, 0], w: 2}); sargi(k, 'alt' + s, .125, -.5, -.36, KREM, 2.5); }
      k.ek('bas', kure(.37, 24, 18), ten, {s: [1, .98, .94], w: 4.5});
      k.ek('bas', sculpt([{c: [-.05, .07, 0], e: [.39, .37, .375], k: .03}, {c: [.24, -.18, .22], e: [.32, .4, .4], cut: true, k: .02}, {a: [.08, .33, .1], b: [-.06, .06, .33], r: .09, r2: .06, k: .05}, {a: [.12, .33, .1], b: [.3, .16, .2], r: .075, r2: .04, k: .05}], {res: .068}), kir, {w: 4});
      k.ek('bas', kure(.2, 16, 12), kir, {p: [-.2, .46, 0], s: [1.05, .92, 1.05]}); k.ek('bas', halka(.13, .03, 6, 18), 0xb9b2cf, {p: [-.2, .5, .1], r: [.5, 0, 0], w: 0}); for (const a of [.75, -.75]) { k.ek('bas', kaps(.018, .62, 3, 6), alt, {p: [-.2, .48, 0], r: [0, 0, a], w: 2}); k.ek('bas', kure(.048, 8, 6), bor, {p: [-.2 - sin(a) * .33, .48 + cos(a) * .33, 0], w: 2}); }
      gozler(k, {x: .18, ara: .115, z: .3, dz: .075, r: .085, br: .046});
      for (const [x, z, ry] of [[.065, .37, .12], [.3, .295, .5]]) k.ek('bas', halka(.118, .02, 6, 20), alt, {p: [x, 0, z], r: [0, ry, 0], w: 1.8}); k.ek('bas', kaps(.016, .03, 3, 6), alt, {p: [.183, .02, .365], r: [0, 0, PI / 2], w: 1.5}); k.ek('bas', kaps(.014, .2, 3, 6), alt, {p: [-.11, .02, .345], r: [0, .25, PI / 2], w: 1.5});
      kulak(k, ten, -.13, -.03, .32, .075); k.ek('bas', kure(.065, 10, 8), ten, {p: [.33, -.1, .22], w: 3}); for (const [x, z] of [[.02, .335], [.33, .18]]) k.ek('bas', kure(.06, 10, 8), 0xff8f7a, {p: [x, -.155, z - .02], s: [1.1, .75, .4], w: 0, duz: .4});
      yuzParca(k, {kas: kir, kasR: .026, ag: .08, dis: false});
    }},

  /* ---- 6 Robo: köşeli gövde, ekran yüz, tepesinde mıknatıs ---- */
  robo: {numara: '01', T: {kalca: .94, cok: .4, omuz: .74, govY: .38, basX: .04, basY: 1.24, kalcaZ: .22, omuzZ: 2.1, bilek: .17, durus: [-.18, .2], boy: 3.1,
      dirsek: [.22, -.22, 1.1], dirsekCek: [.5, -.3, 1.25], tut: {x: .62, y: 2.92, cekX: .22, com: .6, L: [-.06, -.14, .29], R: [-.03, -.16, -.29], sonL: [1.06, .16], sonR: [.92, .04]},
      carp: {com: .4, govBoy: .6, govR: .38, basX: .04, basY: 1.24, basR: .38, elX: .3, elY: 1.95, elCom: .4, elR: .22},
      no: {p: [.02, -.02, .345], r: 0, b: .4}, agiz: {p: [.07, -.13, .352], r: [0, .12, 0]}, kas: {y: .15, x: [-.05, .2], z: [.367, .337]}, notr: {g: .8}, zincir: [[-.02, .33, 0], [0, .1, 0], [0, 0, 0]],
      bos: {L: [.52, 1.12, .62], R: [-.46, 1.12, -.6], dL: [.14, .06, 1.6], dR: [-.2, .06, 1.6], top: [.02, 3.52, 0], ucar: 1, don: 1.5}},
    kur(k) {
      const ak = 0xe6ecf7, koyu = 0x4a4478, tur = 0xff8a3c, kir = 0xf0384a, isik = 0x6ff5ec;
      uzuvlar(k, {ten: ak, kolR: [.07, .115], bacR: [.075, .13], elR: .16, ust: koyu, alt: ak, but: koyu, bal: ak, el: tur, ayR: 0});
      for (const s of YAN) { k.ek('ay' + s, kutu(.58, .28, .36, .1), tur, {p: [.02, -.02, 0]}); k.ek('el' + s, kaps(.05, .1), koyu, {p: [.1, .1, 0], r: [0, 0, -.5], w: 3}); k.ek('el' + s, kaps(.05, .1), koyu, {p: [-.08, .12, 0], r: [0, 0, .4], w: 3}); k.ek('ust' + s, kure(.15, 12, 9), tur, {p: [0, -.45, 0], w: 3.5}); sargi(k, 'alt' + s, .125, -.3, -.1, tur, 2); k.ek('but' + s, kure(.13, 12, 9), koyu, {p: [0, .5, 0], w: 3.5}); }
      k.ek('gov', kutu(.8, .72, .62, .14), ak, {w: 4.5}); k.ek('gov', kutu(.6, .22, .5, .09), koyu, {p: [0, -.42, 0]}); k.ek('gov', kutu(.54, .4, .06, .03), koyu, {p: [.02, -.02, .3], w: 2}); k.ek('gov', sil(.12, .14, .2, 14), koyu, {p: [.02, .45, 0], w: 3.5});
      for (let i = 0; i < 3; i++) k.ek('gov', kure(.035, 8, 6), [kir, 0xffd23f, isik][i], {p: [-.14 + i * .12, .27, .3], w: 1.5, duz: 1});
      k.ek('bas', kutu(.84, .64, .64, .15), ak, {w: 4.5}); k.ek('bas', kutu(.64, .44, .1, .05), 0x241a48, {p: [.07, -.01, .3], r: [0, .12, 0], w: 2.5, duz: 1}); for (const s of [-1, 1]) k.ek('bas', sil(.13, .13, .1, 16), tur, {p: [s * .44, -.02, 0], r: [0, 0, PI / 2], w: 3.5});
      k.ek('k1', kaps(.045, .12), koyu, {p: [0, .03, 0], w: 3}); // tepedeki at nalı mıknatıs
      k.ek('k2', halka(.2, .085, 9, 18, PI), kir, {r: [0, 0, PI], p: [0, .24, 0]}); for (const s of [-1, 1]) { k.ek('k2', sil(.085, .085, .14, 12), kir, {p: [s * .2, .3, 0]}); k.ek('k2', sil(.09, .09, .12, 12), BEYAZ, {p: [s * .2, .42, 0]}); }
      for (const [x, z] of [[-.05, .365], [.2, .335]]) { k.ek('goz', kutu(.13, .19, .03, .014), isik, {p: [x, 0, z], r: [0, .12, 0], w: 0, duz: 1}); k.ek('bebek', kutu(.045, .06, .02, .008), BEYAZ, {p: [x + .025, .045, z + .018], w: 0, duz: 1}); }
      yuzParca(k, {kas: isik, kasR: .017, cizgi: isik, ic: 0x159a9a, dil: null, ag: .075, dis: false});
    }},

  /* ---- 7 Dino: dinozor tulumlu çocuk; kapüşonda dişler, sırtta dikenler, sallanan kuyruk ----
     salla: karakterin kendi huyu. Kuyruk, anten, pelerin burada oynar; S (createKarakter) her karede yenilenir */
  dino: {numara: '8', ebeveyn: {k1: 'gov'}, T: {kalca: .7, cok: .28, omuz: .6, govY: .36, basX: .08, basY: 1.2, kalcaZ: .24, omuzZ: 1.75, adim: .46, kaldir: .3, bilek: .17, ayX: .1, diz: .1, durus: [-.19, .21], boy: 2.75,
      dirsek: [.24, -.24, 1], dirsekCek: [-.56, -.02, 1.15], tut: {x: .58, y: 2.66, cekX: .2, com: .48, L: [-.05, -.13, .28], R: [-.02, -.15, -.28], sonL: [1.06, .12], sonR: [.9, .02]},
      carp: {com: .28, govBoy: .5, govR: .4, basX: .08, basY: 1.2, basR: .44, elX: .3, elY: 1.95, elCom: .2, elR: .2},
      no: {p: [.05, .04, .46], r: .1, b: .5}, agiz: {p: [.215, -.235, .315], r: [.36, .5, 0]}, kas: {y: .115, x: [.09, .28], z: [.375, .29]}, notr: {a: .7, goz: 1.05}, zincir: [[-.32, -.22, 0], [0, -.32, 0], [0, -.3, 0]], zincirAci: [-1.05, -.3, -.42],
      bos: {L: [.68, .84, .3], R: [.7, .84, -.3], dL: [-.02, -.2, 1.5], dR: [-.1, -.14, 1.2], top: [.84, .98, .04], don: .6}},
    salla({B, g, t, sx, sy, kos, faz, sev, uz, v, com, hav, bos}) {
      const w = sin(t * 3.1) * (.1 + .08 * v) + sin(t * 21) * .42 * sev + sin(faz) * .22 * kos, k = .75 * uz - .4 * com - .35 * hav; // sevinince köpek gibi sallar, üzülünce kuyruk yere iner, nişanda diklenir
      B.k1.rotation.z = -1.05 + w * .6 + sx * .35 + k * .7 - sy * .4; B.k2.rotation.z = -.3 + sin(t * 3.1 - .8) * .12 + w * .5 + k * .3; B.k3.rotation.z = -.42 + sin(t * 3.1 - 1.6) * .16 + w * .6 + k * .3; B.k1.rotation.y = sin(t * 3.1 + .6) * .25 + sin(t * 21 + 1) * .5 * sev;
      if (sev) g.position.y = abs(sin((1 - sev) * 14)) * .2 * sev * bos;
    },
    kur(k) {
      const ten = 0xf4b98c, yes = 0x86cc3c, dik = 0xff9a2c, mor = 0x7446d6, sort = 0x3f2a94;
      uzuvlar(k, {ten: yes, kolR: [.13, .125], bacR: [.2, .165], elR: .165, but: sort, ay: yes, ayR: .23, ayS: [1.45, .72, .98]});
      for (const s of YAN) { for (let i = 0; i < 3; i++) k.ek('ay' + s, kure(.07, 8, 6), KREM, {p: [.29 - abs(i - 1) * .06, -.04, (i - 1) * .14], s: [1.35, 1, 1], w: 2.5}); sargi(k, 'alt' + s, .14, -.5, -.36, dik, 2.5); }
      k.ek('gov', kure(.47, 24, 16), mor, {s: [.94, 1.02, .9], w: 4.5}); k.ek('gov', kure(.45, 20, 14), sort, {p: [0, -.32, 0], s: [.97, .62, .92]}); k.ek('gov', halka(.2, .06, 7, 18), yes, {r: [PI / 2, 0, 0], p: [.03, .44, 0], w: 3});
      for (const [a, b, r] of [[[-.38, .24, 0], [-.72, .42, 0], .13], [[-.42, -.04, 0], [-.74, .02, 0], .12]]) diken(k, 'gov', a, b, r, dik);
      // kuyruk: üç boğum, üstünde iki iri diken (küçükleri uzaktan yalnız çizgi olurdu)
      k.ek('k1', sculpt([{a: [0, .06, 0], b: [0, -.34, 0], r: .25, r2: .19}], {res: .085}), yes); k.ek('k2', sculpt([{a: [0, 0, 0], b: [0, -.32, 0], r: .19, r2: .135}], {res: .075}), yes); diken(k, 'k3', [0, -.02, 0], [0, -.42, 0], .15, yes, 4);
      diken(k, 'k1', [-.03, -.17, 0], [-.52, -.1, 0], .15, dik); diken(k, 'k2', [-.02, -.17, 0], [-.42, -.12, 0], .115, dik);
      // yüz, kapüşonun açık ağzından bakar
      k.ek('bas', kure(.36, 24, 18), ten, {p: [.03, -.04, .03], s: [1, .98, .94], w: 3});
      k.ek('bas', sculpt([{c: [-.06, .07, -.02], e: [.47, .47, .46], k: .03}, {c: [.3, -.2, .26], e: [.35, .35, .4], cut: true, k: .02}, {c: [.24, .3, .1], e: [.37, .18, .34], k: .14}, {c: [.46, .27, .12], e: [.17, .13, .27], k: .1}], {res: .07}), yes, {w: 4.5});
      for (const s of [-1, 1]) { const Z = s * .2 + .02; k.ek('bas', kure(.135, 14, 10), yes, {p: [.1, .5, Z], w: 4}); k.ek('bas', kure(.1, 12, 10), 0xffe04a, {p: [.165, .53, Z + .045], w: 2.5, duz: 1}); k.ek('bas', kaps(.022, .07, 3, 6), KARA, {p: [.235, .535, Z + .115], w: 0, duz: 1}); k.ek('bas', kure(.028, 6, 5), 0x3f7a1c, {p: [.58, .36, .12 + s * .13], w: 0, duz: 1}); }
      for (const [x, z, b] of [[.57, .19, .13], [.51, .33, .13], [.38, .42, .12], [.23, .46, .11], [.08, .455, .1], [.59, .04, .11]]) k.ek('bas', new T.ConeGeometry(.052, b, 8), BEYAZ, {p: [x, .165 + (x < .2 ? -.02 : 0), z], r: [PI + (z > .3 ? .15 : 0), 0, x > .5 ? -.15 : 0], w: 2});
      for (const [a, b, r] of [[[-.12, .46, 0], [-.18, .84, 0], .13], [[-.36, .32, 0], [-.66, .62, 0], .14], [[-.48, .06, 0], [-.84, .18, 0], .135]]) diken(k, 'bas', a, b, r, dik);
      gozler(k, {x: .185, ara: .1, z: .325, dz: .07, r: .1, br: .058}); k.ek('bas', kure(.05, 10, 8), ten, {p: [.33, -.13, .27], w: 2.5}); for (const [x, z] of [[.03, .345], [.36, .19]]) k.ek('bas', kure(.055, 10, 8), 0xff8f7a, {p: [x, -.18, z], s: [1.1, .7, .35], w: 0, duz: .5});
      yuzParca(k, {kas: 0x7a4a22, kasR: .024, kasL: .08, ag: .085});
    }},

  /* ---- 8 Zuzu: minik gövdeli, koca kafalı uzaylı; yere basmaz, ışık halkasının üstünde süzülür ---- */
  zuzu: {numara: '51', ebeveyn: {k2: 'bas'}, T: {kalca: 1.08, cok: .4, omuz: .5, govY: .27, basX: .04, basY: 1.1, kalcaZ: .12, omuzZ: 1.9, adim: .1, kaldir: .04, bilek: .36, ayX: .05, diz: .1, durus: [-.1, .1], boy: 3.2, suz: .045, parmakUcu: .45,
      dirsek: [.2, -.26, 1], dirsekCek: [-.5, -.08, 1.6], tut: {x: .6, y: 2.98, cekX: .2, com: .6, L: [-.05, -.12, .26], R: [-.02, -.14, -.26], sonL: [1.06, .2], sonR: [.9, .08]},
      carp: {com: .38, govBoy: .45, govR: .26, basX: .04, basY: 1.16, basR: .46, elX: .3, elY: 1.95, elCom: .4, elR: .17},
      no: {p: [.03, .01, .28], r: .1, b: .37}, agiz: {p: [.235, -.2, .345], r: [.3, .5, 0]}, kasYok: true, notr: {g: 1}, zincir: [[.14, .5, .14], [-.24, .5, -.12], [0, 0, 0]],
      bos: {L: [.62, 1.62, .36], R: [-.4, 1.42, -.4], dL: [.12, -.2, 1.2], dR: [-.1, -.16, 1.3], top: [.8, 2.0, .42], ucar: 1, don: 1.2}},
    salla({B, g, t, sx, sy, kos, sev, uz, v, com, hav, bos}) {
      for (let i = 0; i < 2; i++) { const b = i ? B.k2 : B.k1, s = i ? -1 : 1, f = t * (2.3 + i * .35); b.rotation.z = s * -.2 + sin(f) * .1 + sx * .9 - sy * .3 + .35 * com + sin(t * 24 + i * 2) * .22 * sev - 1.5 * s * uz; b.rotation.x = s * (.24 + sin(f + 1) * .05 + .3 * sev + .3 * uz); }
      const u = 1 + sin(t * 4.2) * .07 - hav * .3 + sev * .3; B.etek.position.set(sx * .12, .1 + hav * .5, 0); B.etek.scale.set(u, 1, u); B.etek.rotation.z = sx * .3; B.gov.rotation.z += -kos * .22; B.bas.rotation.z += -kos * .1; // koşmaz, öne yatıp kayar
      if (sev && bos > .5) g.rotation.y += min(1, (1 - sev) * 1.7) * PI * 2;   // sevinince kendi çevresinde döner
    },
    kur(k) {
      const ten = 0xb89cff, koyu = 0x8a63e6, pem = 0xff5f9d, lac = 0x3a3aa0, isik = 0x7dfff0;
      uzuvlar(k, {ten, ust: 0x8c69e6, alt: 0x8c69e6, kolR: [.06, .055], bacR: [.085, .062], elR: .125, but: lac, ay: 0xffe04a, ayR: .155, ayS: [1.4, .74, .9]});
      for (const s of YAN) { for (let i = 0; i < 3; i++) k.ek('el' + s, kaps(.036, .06, 3, 7), ten, {p: [(i - 1) * .075, .115 - abs(i - 1) * .025, 0], r: [0, 0, (1 - i) * .45], w: 3}); k.ek('ay' + s, sil(.1, .115, .12, 12), 0xffe04a, {p: [-.05, .1, 0], w: 3}); }
      k.ek('gov', sculpt([{c: [0, .1, 0], e: [.235, .2, .23], k: .08}, {c: [.01, -.1, 0], e: [.29, .22, .27], k: .1}], {res: .06}), pem, {w: 4.5}); k.ek('gov', kure(.27, 18, 12), lac, {p: [0, -.25, 0], s: [1.02, .62, .95]}); k.ek('gov', sil(.075, .085, .24, 12), ten, {p: [.02, .36, 0], w: 3.5}); k.ek('gov', halka(.11, .03, 6, 16), isik, {r: [PI / 2, 0, 0], p: [.01, .29, 0], w: 2});
      k.ek('bas', sculpt([{c: [-.03, .17, 0], e: [.55, .43, .5], k: .1}, {c: [.05, -.12, .02], e: [.38, .3, .36], k: .24}], {res: .074}), ten, {w: 4.5});
      for (const [x, y, z, r] of [[-.36, .36, .28, .07], [-.46, .2, .2, .045], [-.24, .5, .2, .04]]) k.ek('bas', kure(r, 10, 8), koyu, {p: [x, y, z], s: [1, 1, .5], r: [0, -.6, 0], w: 0});
      for (const [a, s] of [['k1', 1], ['k2', -1]]) { k.ek(a, sculpt([{a: [0, -.06, 0], b: [-.04 * s, .22, 0], r: .045, r2: .036, k: .02}, {a: [-.04 * s, .22, 0], b: [.08 * s, .43, 0], r: .036, r2: .032, k: .03}], {res: .034}), ten, {w: 3}); k.ek(a, kure(.105, 12, 10), isik, {p: [.1 * s, .5, 0], w: 3.5, duz: .85}); }
      for (const s of [-1, 1]) { const x = .2 + s * .185, z = s > 0 ? .3 : .475, a = s * -.18; k.ek('goz', kure(.17, 18, 14), 0x1b1236, {p: [x, .06, z - .02], r: [0, s > 0 ? .55 : .05, a], s: [.86, 1.22, .5], w: 2.5, duz: 1}); k.ek('goz', kure(.155, 16, 12), 0x35d6c8, {p: [x, .0, z - .004], r: [0, s > 0 ? .55 : .05, a], s: [.7, .72, .5], w: 0, duz: 1}); k.ek('bebek', kure(.12, 14, 10), 0x1b1236, {p: [x + .005, .055, z + .014], r: [0, s > 0 ? .55 : .05, a], s: [.8, 1.1, .5], w: 0, duz: 1}); k.ek('bebek', kure(.05, 10, 8), BEYAZ, {p: [x + .04, .14, z + .062], s: [1, 1.1, .5], w: 0, duz: 1}); k.ek('bebek', kure(.024, 8, 6), BEYAZ, {p: [x - .035, -.01, z + .07], s: [1, 1, .5], w: 0, duz: 1}); }
      for (const [x, z] of [[.02, .39], [.42, .23]]) k.ek('bas', kure(.06, 10, 8), 0xff8fc4, {p: [x, -.15, z - .02], s: [1.15, .7, .35], w: 0, duz: .5}); yuzParca(k, {ag: .075, kas: koyu});
      k.ek('etek', halka(.3, .032, 6, 26), isik, {r: [PI / 2, 0, 0], w: 2.5, duz: .85}); k.ek('etek', halka(.17, .022, 6, 20), isik, {r: [PI / 2, 0, 0], p: [0, .07, 0], w: 2, duz: .85});
    }},

  /* ---- 9 Maske: tıknaz güreşçi; maske, altın kemer, dalgalanan pelerin ---- */
  maske: {numara: '99', ebeveyn: {k1: 'gov'}, T: {kalca: .84, cok: .32, omuz: .82, govY: .44, basX: .08, basY: 1.36, kalcaZ: .24, omuzZ: 2.15, adim: .44, kaldir: .26, bilek: .17, diz: .1, durus: [-.24, .24], boy: 2.7,
      dirsek: [.26, -.22, .9], dirsekCek: [-.62, -.02, .9], tut: {x: .62, y: 2.84, cekX: .22, com: .54, L: [-.06, -.14, .3], R: [-.03, -.16, -.3], sonL: [1.08, .16], sonR: [.92, .04]},
      carp: {com: .32, govBoy: .7, govR: .46, basX: .08, basY: 1.36, basR: .35, elX: .3, elY: 1.95, elCom: .3, elR: .22},
      no: {p: [.06, .1, .49], r: .1, b: .56}, agiz: {p: [.215, -.19, .315], r: [.36, .5, 0]}, kas: {y: .15, x: [.08, .27], z: [.36, .28]}, kasYok: true, notr: {g: 1, goz: .82}, zincir: [[-.3, .4, 0], [-.01, -.36, 0], [-.01, -.34, 0]], zincirAci: [-.5, .06, -.12],
      bos: {L: [-.3, 1.0, .52], R: [.72, 1.12, -.14], dL: [-.34, .04, 1.1], dR: [.1, .06, .8], top: [.8, .78, -.1], sek: .5, uzakEl: 1}},
    salla({B, g, t, sx, sy, kos, faz, sev, uz, v, com, hav, bos, sirt}) {
      const e = sin(t * 2.2) * .05, d = kos * sin(faz * 1.5) * .12, r = sin(t * 17) * .16 * sev; // pelerin: dururken nefes alır, koşunca ve zıplayınca açılır, üzülünce düşer; sırtını dönünce yana savrulur ki ad ve numara açık kalsın
      B.k1.rotation.z = -.5 + e + sx * .75 - hav * .5 - .35 * sev + .26 * uz + com * .1 - .85 * sirt; B.k2.rotation.z = .06 + sin(t * 2.2 - .9) * .08 + sx * .35 - hav * .3 + d + r - .1 * uz + .45 * sirt; B.k3.rotation.z = -.12 + sin(t * 2.2 - 1.8) * .12 + sx * .3 - hav * .25 + d * 1.6 + r * 1.4 - .12 * uz;
      if (sev) { B.gov.scale.x *= 1 + .1 * sev; B.gov.rotation.z += .16 * sev * bos; } if (uz) B.gov.rotation.z -= .16 * uz;                         // göğsünü kabartır / omuzları çöker
    },
    kur(k) {
      const ten = 0xc98252, mav = 0x2456d8, kir = 0xe2304a, alt = 0xffc93c, koyu = 0x241a5c;
      uzuvlar(k, {ten, kolR: [.175, .155], bacR: [.2, .15], elR: .195, but: koyu, bal: alt, ay: alt, ayR: .23, ayS: [1.42, .74, .95]});
      for (const s of YAN) { sargi(k, 'alt' + s, .172, -.42, .02, BEYAZ); k.ek('bal' + s, halka(.16, .05, 6, 16), BEYAZ, {r: [PI / 2, 0, 0], p: [0, .34, 0], s: [1, 1, 1], w: 2.5}); }
      k.ek('gov', sculpt([{c: [.05, .2, 0], e: [.5, .34, .5], k: .1}, {c: [0, -.14, 0], e: [.37, .3, .38], k: .22}, {c: [-.02, .4, 0], e: [.34, .18, .44], k: .12}], {res: .08}), mav, {w: 4.5}); k.ek('gov', kure(.4, 20, 14), koyu, {p: [0, -.38, 0], s: [.98, .56, .95]}); k.ek('gov', sil(.15, .19, .18, 14), ten, {p: [.05, .56, 0], w: 3.5});
      // kemer: altın kuşak, kameraya ve öne bakan iki plaka
      k.ek('gov', sil(.4, .415, .15, 24), 0x5a2f1c, {p: [0, -.3, 0], w: 3}); for (const [x, z, a, r] of [[.11, .39, .27, .17], [.38, -.12, 1.85, .12]]) { k.ek('gov', sil(r, r, .07, 18), 0xffd84a, {p: [x, -.3, z], r: [PI / 2, 0, -a], w: 3.5}); k.ek('gov', sil(r * .52, r * .52, .04, 12), 0xf0384a, {p: [x + sin(a) * .045, -.3, z + cos(a) * .045], r: [PI / 2, 0, -a], w: 1.5}); }
      // pelerin: üç boğum, aşağı doğru genişler, ucu dilimli
      k.ek('gov', halka(.25, .085, 7, 20), kir, {r: [PI / 2, .22, 0], p: [-.03, .52, 0], s: [1.1, 1.35, 1], w: 3.5}); k.ek('gov', kure(.075, 10, 8), 0xffd84a, {p: [.2, .47, .24], w: 2.5});
      k.ek('k1', sculpt([{a: [.02, .04, 0], b: [0, -.38, 0], r: .13, r2: .2}], {res: .075}), kir, {s: [1, 1, 2.3]}); k.ek('k2', sculpt([{a: [0, .02, 0], b: [0, -.34, 0], r: .19, r2: .26}], {res: .085}), kir, {s: [1, 1, 2]});
      k.ek('k3', sculpt([{a: [0, .02, 0], b: [0, -.22, 0], r: .25, r2: .31}, ...[-.2, .02, .24].map((x, i) => ({a: [x, -.3, 0], b: [x * 1.25, -.66 + abs(i - 1) * .05, 0], r: .13, r2: .025, k: .06}))], {res: .072}), kir, {s: [1, 1, 1.8]});
      // maske: göz ve ağız çevresi krem, tepesinde altın şerit, arkada bağcık
      k.ek('bas', kure(.36, 26, 18), kir, {s: [1, 1.04, .95], w: 4.5}); k.ek('bas', halka(.365, .085, 7, 18, PI * .92), alt, {r: [0, 0, .28], s: [1, 1.05, .9], w: 3.5}); for (const [x, y] of [[.355, .1], [-.27, -.27]]) k.ek('bas', kure(.08, 9, 7), alt, {p: [x, y, 0], w: 3});
      for (const [x, z, ry, s] of [[.075, .325, .1, -1], [.285, .245, .62, 1]]) { k.ek('bas', kure(.13, 14, 10), KREM, {p: [x, .02, z - .01], r: [0, ry, s * .5], s: [.95, 1.18, .3], w: 1.8, duz: .3}); diken(k, 'bas', [x + s * .045, .08, z - .02], [x + s * .15, .24, z - .075], .06, KREM, 1.8); }
      gozler(k, {x: .18, ara: .1, z: .325, dz: .075, r: .088, br: .05}); k.ek('bas', kure(.055, 10, 8), kir, {p: [.325, -.08, .23], w: 2.5}); k.ek('bas', kure(.155, 14, 10), KREM, {p: [.188, -.2, .245], r: [.2, .5, 0], s: [1.12, .7, .4], w: 1.8, duz: .3});
      for (const a of [.9, -.9]) k.ek('bas', kaps(.026, .2, 3, 7), alt, {p: [-.36, -.02, 0], r: [a, 0, .1], w: 2}); for (const s of [-1, 1]) k.ek('bas', kaps(.035, .16, 3, 7), alt, {p: [-.44, -.2, s * .07], r: [0, 0, -.5], w: 2.5});
      yuzParca(k, {ag: .08, kas: kir});
    }},

  /* ---- savunmacılar ---- */
  mavi: {numara: '13', T: {yuzAcik: false, kasYok: true}, kur: k => kisiParca(k, 0x4f97ea, 0x2f3f8f, 0xffcf9f, 0xb5442e)},
  pembe: {numara: '4', T: {yuzAcik: false, kasYok: true}, kur: k => kisiParca(k, 0xff6f8f, 0x8f2f52, 0x8a5236, 0x1f1228)},
  /* geniş, ağır: kocaman gövde, minik kel kafa, gür sakal */
  iri: {numara: '50', T: {kalca: .9, cok: .3, omuz: .98, govY: .5, basX: .14, basY: 1.5, kalcaZ: .3, omuzZ: 1.9, adim: .4, kaldir: .24, bilek: .17, durus: [-.24, .26], boy: 2.8, dirsek: [.24, -.2, .8],
      carp: {com: .3, govBoy: .85, govR: .6, basX: .14, basY: 1.5, basR: .33, elX: .72, elY: 2.05, elCom: .3, elR: .24}, savEl: [1.0, .44],
      no: {p: [.06, .1, .6], r: .1, b: .62}, agiz: {p: [.19, -.17, .35], r: [.2, .5, 0]}, kas: {y: .13, x: [.06, .24], z: [.325, .255]}, notr: {u: .8, kasA: .3, goz: .8}},
    kur(k) {
      const ten = 0xd99468, sak = 0x5a2a1c, yes = 0x2f7f93, har = 0xf0b43c;
      uzuvlar(k, {ten, kolR: [.18, .165], bacR: [.25, .15], elR: .22, but: har, ay: 0x5a2a4c, ayR: .26, ayS: [1.4, .7, .95]});
      k.ek('gov', sculpt([{c: [.06, -.06, 0], e: [.66, .56, .58], k: .1}, {c: [0, .36, 0], e: [.52, .3, .54], k: .25}], {res: .105}), yes, {w: 5}); k.ek('gov', kure(.58, 22, 14), har, {p: [0, -.5, 0], s: [1, .5, .92]}); k.ek('gov', halka(.27, .045, 6, 20), har, {p: [.06, .62, 0], r: [PI / 2, .15, 0], w: 2});
      for (const s of YAN) sargi(k, 'alt' + s, .185, -.35, .1, KREM);
      k.ek('bas', kure(.33, 24, 18), ten, {s: [1, .98, .94], w: 4.5}); k.ek('bas', sculpt([{c: [.06, -.16, .03], e: [.33, .26, .32], k: .04}, {c: [.12, -.36, .05], e: [.2, .16, .2], k: .1}, {c: [.24, .06, .2], e: [.26, .2, .3], cut: true, k: .02}, {c: [-.2, .16, 0], e: [.4, .26, .5], cut: true, k: .02}], {res: .07}), sak, {w: 4});
      kulak(k, ten, -.08, .02, .29, .08); gozler(k, {x: .15, ara: .09, z: .265, dz: .06, r: .08, br: .044}); k.ek('bas', kure(.085, 10, 8), ten, {p: [.29, -.05, .2], w: 3}); yuzParca(k, {kas: sak, kasR: .035, kasL: .11, cizgi: 0xffe0c0, ag: .07});
    }},
  /* ufak, zıpzıp: iki topuz saç, yaylı ayakkabı */
  yay: {numara: '1', T: {kalca: .92, cok: .5, omuz: .5, govY: .24, basX: .06, basY: .94, kalcaZ: .19, omuzZ: 1.6, adim: .42, kaldir: .3, bilek: .46, diz: .12, durus: [-.16, .18], boy: 2.3, dirsek: [.2, -.2, 1],
      carp: {com: .5, govBoy: .36, govR: .28, basX: .06, basY: .94, basR: .36, elX: .56, elY: 1.62, elCom: .3, elR: .17}, savEl: [.72, .4],
      no: {p: [.03, -.03, .305], r: .1, b: .36}, agiz: {p: [.2, -.2, .285], r: [.42, .5, 0]}, kas: {y: .15, x: [.08, .275], z: [.35, .275]}, notr: {a: .75, kasA: .18}},
    kur(k) {
      const ten = 0x9c5f3c, sac = 0x33184a, mor = 0xffe04a, sort = 0x3a9b52;
      uzuvlar(k, {ten, kolR: [.085, .08], bacR: [.13, .085], elR: .14, but: sort, ay: 0xff5a7a, ayR: .18, ayS: [1.45, .72, .95]});
      k.ek('gov', kure(.34, 22, 16), mor, {s: [.92, 1.02, .85], w: 4.5}); k.ek('gov', kure(.32, 20, 14), sort, {p: [0, -.26, 0], s: [.95, .62, .88]});
      for (const s of YAN) { for (let i = 0; i < 3; i++) k.ek('yay' + s, halka(.12, .026, 6, 16), 0xc9d2ea, {p: [.02, -.06 - i * .085, 0], r: [PI / 2 + .16, 0, 0], w: 2.5}); k.ek('yay' + s, sil(.18, .2, .07, 16), 0x4a4478, {p: [.02, -.3, 0], w: 3.5}); sargi(k, 'bal' + s, .1, -.5, .0, BEYAZ); }
      k.ek('bas', kure(.37, 24, 18), ten, {s: [1, .98, .94], w: 4.5}); k.ek('bas', new T.SphereGeometry(.38, 20, 12, 0, 7, 0, 1.2), sac, {p: [-.02, .04, 0]}); for (const s of [-1, 1]) { k.ek('bas', kure(.2, 14, 10), sac, {p: [-.06 + s * .3, .4, 0]}); k.ek('bas', kure(.085, 10, 8), 0xff5a7a, {p: [-.04 + s * .2, .3, .08], w: 2.5}); }
      gozler(k, {r: .105, br: .058}); k.ek('bas', kure(.055, 10, 8), ten, {p: [.31, -.09, .22], w: 3}); yuzParca(k, {kas: sac, ag: .09});
    }},
};

/* ================= ifadeler =================
   g gülüş, a açık ağız, o yuvarlak, u üzgün (ölçek); goz göz açıklığı; kasY, kasA kaş yüksekliği ve çatıklığı; kas kaş görünürlüğü */
const IFADE = {
  kukre: {g: 0, a: 1.7, o: 0, u: 0, goz: .8, kasY: 0, kasA: .5, kas: 1}, mutlu: {g: 0, a: 1, o: 0, u: 0, goz: .9, kasY: .03, kasA: -.12, kas: 1}, hirs: {g: .8, a: 0, o: 0, u: 0, goz: .78, kasY: -.02, kasA: .42, kas: 1},
  saskin: {g: 0, a: 0, o: 1, u: 0, goz: 1.18, kasY: .055, kasA: -.1, kas: 1}, uzgun: {g: 0, a: 0, o: 0, u: 1, goz: .8, kasY: .01, kasA: -.42, kas: 1},
};
const notrYap = n => ({g: 0, a: 0, o: 0, u: 0, goz: 1, kasY: 0, kasA: 0, kas: n ? 1 : 0, ...(n || {})});
const AGIZ = [['gulus', 'g'], ['acik', 'a'], ['yuvarlak', 'o'], ['uzgun', 'u']];

/* ================= kurulum ================= */
const onbellek = {}, yukari = new T.Vector3(0, 1, 0), tv = new T.Vector3(), va = new T.Vector3(), vb = new T.Vector3(), vc = new T.Vector3(), vd = new T.Vector3(), ve = new T.Vector3();
/** a ile b arasına uzuv gerer */
function ger(k, a, b) { tv.subVectors(b, a); const l = max(.02, tv.length()); k.position.addVectors(a, b).multiplyScalar(.5); k.scale.set(1, l, 1); k.quaternion.setFromUnitVectors(yukari, tv.multiplyScalar(1 / l)); }

export function createKarakter(id, scene) {
  const tanim = TANIM[id]; if (!tanim) throw Error('karakter yok: ' + id); malzeme();
  const O = {...TEMEL, ...tanim.T}, oz = !(id in KARAKTERLER);
  const agac = onbellek[id] ||= (() => { const k = toplayici(KEMIK); SADE = oz ? .75 : 1; tanim.kur(k); SADE = 1; return k.bitir(); })();
  // iskelet
  const g = new T.Group(), B = {}, liste = KEMIK.map(ad => { const b = new T.Bone(); b.name = ad; return B[ad] = b; }); for (const ad of KEMIK) (B[tanim.ebeveyn?.[ad] || EBEVEYN[ad]] || g).add(B[ad]);
  const isk = new T.Skeleton(liste, liste.map(() => new T.Matrix4())), govde = new T.SkinnedMesh(agac.ana, govM), kontur = new T.SkinnedMesh(agac.kontur, konM);
  for (const m of [govde, kontur]) { m.frustumCulled = false; m.bind(isk, new T.Matrix4()); g.add(m); } govde.castShadow = true; govde.customDepthMaterial = golM; govde.onBeforeShadow = () => agac.ana.setDrawRange(0, agac.golge); govde.onAfterShadow = () => agac.ana.setDrawRange(0, Infinity); kontur.name = 'ink'; kontur.raycast = () => {};
  // forma numarası: ayrı durur, iki yönde de düz okunur
  const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); x.font = `${tanim.numara.length > 1 ? 86 : 92}px Titan`; if (oz || id == 'yedi') x.font = '92px Titan'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = {nine: '#b8324f', robo: '#6ff5ec', yay: '#3a2560'}[id] || '#fff3dc'; x.fillText(tanim.numara, 64, 70);
  const doku = new T.CanvasTexture(c); doku.colorSpace = T.SRGBColorSpace; doku.anisotropy = 4; const noK = new T.Group(), noM = new T.Mesh(new T.PlaneGeometry(O.no.b, O.no.b), new T.MeshBasicMaterial({map: doku, transparent: true})); noM.position.set(...O.no.p); noM.rotation.y = O.no.r; noK.add(noM); g.add(noK);
  scene.add(g);

  const notr = notrYap(O.notr), Y = {...notr}, U = O.tut, C = O.carp, carpL = [{tur: 'kapsul', ax: 0, ay: 0, bx: 0, by: 0, r: C.govR, e: .45}, {tur: 'daire', x: 0, y: 0, r: C.basR, e: .6}, {tur: 'daire', x: 0, y: 0, r: C.elR, e: .35}];
  const Z = O.zincir; if (Z) ['k1', 'k2', 'k3'].forEach((k, i) => B[k].position.set(...Z[i]));
  for (const [k] of AGIZ) B[k].rotation.set(O.agiz.r[0], O.agiz.r[1], 0, 'YXZ');
  let t = Math.random() * 9, kirp = 2, sureli = null, sureT = 0, sev = 0, uz = 0, bos = 1, cek = 0, sx = 0, sy = 0, svx = 0, ox = 0, oy = 0, dc = O.yuzAcik ? 1 : 0, canli = false; // canlılık katmanının iç durumu
  const DUR = ['L', 'R', 'dL', 'dR', 'top'], vt = {}; let vh = O.bos;                                       // vh: istenen duruş, vt: ona doğru akan duruş
  const durusAl = k => { for (const a of DUR) for (let i = 0; i < 3; i++) vt[a][i] += (vh[a][i] - vt[a][i]) * k; vt.omuz += ((vh.omuz || 0) - vt.omuz) * k; vt.sek = vh.sek; vt.ucar = vh.ucar; vt.uzakEl = vh.uzakEl; vt.don = vh.don; };
  for (const a of DUR) vt[a] = [0, 0, 0]; vt.omuz = 0; durusAl(1);
  const S = {B, g, t: 0, sx: 0, sy: 0, kos: 0, faz: 0, sev: 0, uz: 0, v: 0, com: 0, hav: 0, bos: 1, yn: 1, sirt: 0};   // salla() bunu okur, her karede aynı nesne

  /** Sola bakarken kameraya yakın el sağ eldir; önde o dursun ki yüz kapanmasın */
  const yakinOne = () => { if (O.yuzAcik && K.yon < 0) { const a = K.elL.x, b = K.elL.y; K.elL.x = K.elR.x; K.elL.y = K.elR.y; K.elR.x = a; K.elR.y = b; } };
  const K = {id, g, x: 0, y: 0, z: 0, com: 0, yon: 1, kos: 0, faz: 0, blk: 0, elL: new T.Vector3(), elR: new T.Vector3(), elde: new T.Vector3(), vitrinTop: new T.Vector3(), topDon: 0,
    boy: O.boy, govde, kemik: B, numara: noK, olcu: O, durus(p) { vh = p || O.bos; if (!canli) durusAl(1); }, stat: KARAKTERLER[id] || SAVUNMACILAR[id], ifade: 'notr', vitrin: 0, donus: 0, yat: 0, ucgen: agac.ucgen, olc: 1, topPay: 0,   // olc: boy çarpanı, topPay: büyük top elde ne kadar yukarıda (Çılgın kurallar)

    birakma(cekis = 0, com = 0, y = 0) { return {x: U.x - cekis * U.cekX, y: U.y - com * U.com + y}; },
    tut(cekis, bosluk, zaman = 0) {
      cek = cekis; bos = bosluk; const nx = U.x - cekis * U.cekX, ny = U.y - K.com * U.com + K.y, sl = sin(zaman * 3) * .02; K.elde.set(K.x + K.yon * (nx * K.olc + K.topPay * .8), ny * K.olc + K.topPay, 0);
      K.elL.set(mix(nx + U.L[0], U.sonL[0], bosluk), mix(ny + U.L[1] + sl, ny + U.sonL[1], bosluk), U.L[2]); K.elR.set(mix(nx + U.R[0], U.sonR[0], bosluk), mix(ny + U.R[1] + sl, ny + U.sonR[1], bosluk), U.R[2]); yakinOne(); return K.elde;
    },
    savun(zaman, i = 0) { cek = 0; bos = 1; const e = K.y + O.kalca - K.com * C.com + C.elY - K.com * C.elCom, w = sin(zaman * 9 + i) * .1; K.elL.set(O.savEl[0] + w, e, O.kalcaZ + .1); K.elR.set(O.savEl[1] - w, e + .04, -O.kalcaZ - .1); yakinOne(); },
    carpisma() {
      const by = K.y + O.kalca - K.com * C.com, [a, b, e] = carpL; a.ax = a.bx = K.x; a.ay = by; a.by = by + C.govBoy; b.x = K.x + K.yon * C.basX; b.y = by + C.basY; e.x = K.x + K.yon * C.elX; e.y = by + C.elY - K.com * C.elCom; return carpL;
    },

    /* --- canlılık: hiçbir şeyi bekletmez --- */
    tepki(ad, sure = .8) { sureli = ad; sureT = sure; }, sevin() { sev = 1; uz = 0; K.tepki('mutlu', 1); }, uzul() { uz = 1; sev = 0; K.tepki('uzgun', .9); },
    canlan(dt) {
      canli = true; t += dt; durusAl(1 - exp(-dt * 11)); sev = max(0, sev - dt / .9); uz = max(0, uz - dt / .8); if (sureT > 0 && (sureT -= dt) <= 0) sureli = null;
      const h = IFADE[sureli || (cek > .12 && !oz && K.ifade == 'notr' && O.notr ? 'hirs' : K.ifade)] || notr, a = 1 - exp(-dt * 16); for (const i in Y) Y[i] += (h[i] - Y[i]) * a;
      if (!O.yuzAcik) dc += (cl(cek * 3.5, 0, 1) - dc) * (1 - exp(-dt * 22));
      if ((kirp -= dt) < -.13) kirp = 1.8 + Math.random() * 3;
      if (dt > 0) { const vx = cl((K.x - ox) / dt * K.yon, -14, 14), vy = cl((K.y - oy) / dt, -8, 8); ox = K.x; oy = K.y; const ivme = (-vx * .075 - sx) * 130 - svx * 11; svx += ivme * min(dt, .033); sx = cl(sx + svx * min(dt, .033), -1.1, 1.1); sy += (cl(-vy * .09, -.6, .6) - sy) * (1 - exp(-dt * 12)); }
    },

    kur(egim = 0) { // yerel uzay: +x yüzün baktığı yer. Sola dönünce bütün gövde aynalanır, yalnız numara düz kalır
      if (!canli) Object.assign(Y, IFADE[sureli || K.ifade] || notr);
      const yn = K.yon > 0 ? 1 : -1, v = K.vitrin, com = K.com, kos = K.kos, y = K.y; g.position.set(K.x, 0, K.z); g.scale.set(yn * K.olc, K.olc, K.olc); g.rotation.y = yn * -.12 + K.donus; g.rotation.z = 0;
      const nefes = canli ? sin(t * 2.4) * (.012 + .012 * v) * (1 - kos) : 0, sev2 = sev * (1 - v), sal = sev2 ? sin((1 - sev2) * 19) * sev2 : 0, hayir = uz ? sin((1 - uz) * 20) * uz : 0;
      const h = O.kalca - com * O.cok + y + (O.suz && canli ? sin(t * 2.1) * O.suz : 0), hav = cl(y * 2, 0, 1), eg = com * .16 + kos * .16;
      B.gov.position.set(eg * .4, h + O.govY + nefes * .5, 0); B.gov.rotation.z = -eg * .7 + sal * .09; B.gov.scale.set(1 + com * .08 - nefes * .6, 1 - com * .1 + hav * .05 + nefes, 1);
      noK.position.copy(B.gov.position); noK.rotation.z = B.gov.rotation.z; noK.scale.copy(B.gov.scale); noM.scale.x = yn; // aynalı gövdede yazıyı geri çevirir
      B.bas.position.set(eg + O.basX, h + O.basY - com * .1 + nefes * 1.6 + abs(sal) * .06, 0); B.bas.rotation.set(0, hayir * .35, egim * (1 - v * .6) + sal * .1 - uz * .16 + v * sin(t * 1.3) * .035);
      if (O.zincir) { const A = O.zincirAci; for (let i = 0; i < 3; i++) B['k' + (i + 1)].rotation.z = A[i] + (sx + (canli ? sin(t * 2.2 - i * .9) * .035 : 0)) * (id == 'robo' ? .22 : [.55, .4, .4][i]) - (id == 'robo' ? 0 : sy * .5); }
      if (tanim.alttan) { B.etek.position.set(eg * .3, h - .02, 0); B.etek.scale.y = cl((h - .2) / (O.kalca - .2), .45, 1.4) * (1 - hav * .06); B.etek.rotation.z = -eg * .3 - sx * .12 + kos * sin(K.faz) * .08; }
      if (tanim.salla) { S.t = t; S.sx = sx; S.sy = sy; S.kos = kos; S.faz = K.faz; S.sev = sev2; S.uz = uz; S.v = v; S.com = com; S.hav = hav; S.bos = bos; S.yn = yn; S.sirt = v * min(1, vt.omuz * 5); tanim.salla(S); }
      // yüz
      const kp = kirp < 0 ? .12 : 1, G = B.goz; G.scale.y = max(.1, Y.goz * kp); B.bebek.position.set(v * sin(t * .7) * .012, 0, 0);
      for (let i = 0; i < 2; i++) { const b = i ? B.kasR : B.kasL, q = Y.kas > .05; b.position.set(O.kas.x[i], O.kas.y + Y.kasY, q ? O.kas.z[i] : 0); b.scale.setScalar(max(.01, Y.kas)); if (!q || O.kasYok) { b.position.set(0, 0, 0); b.scale.setScalar(.01); } b.rotation.z = (i ? 1 : -1) * Y.kasA; b.rotation.y = i ? .6 : .15; }
      for (const [ad, i] of AGIZ) { const b = B[ad], q = Y[i]; if (q > .08) b.position.set(...O.agiz.p); else b.position.set(0, 0, 0); b.scale.setScalar(max(.01, q)); }
      // uzuvlar. Aynalı gövdede sağ ve sol yer değiştirir ki kollar eski oyundaki derinlikte kalsın
      const omx = eg * .8, omy = h + O.omuz - com * .06, kc = O.dirsekCek ? (canli ? dc : O.yuzAcik ? 1 : cl(cek * 3.5, 0, 1)) * (1 - bos) * (1 - v) : 0, sk = sev2 * bos * (oz ? 0 : 1), so = max(O.yuzAcik ? bos * (1 - v) : 0, min(1, sk * 1.6));
      for (const s of YAN) {
        const L = s == 'L', z = (L ? O.kalcaZ : -O.kalcaZ) * yn, f = K.faz + (L ? 0 : PI), yk = z > 0; // yk: kameraya yakın taraf
        const ax = kos * sin(f) * O.adim + (L ? O.durus[0] : O.durus[1]) * (1 - kos) - hav * .12, ay = O.bilek + (K.yat ? abs(sin(t * 8 + f)) * .1 * K.yat : 0) + kos * max(0, cos(f)) * O.kaldir + max(0, y - .05) * (L ? .92 : 1.06);
        va.set(0, h - .06, z * .8); vb.set(ax, ay, z); vc.set((va.x + vb.x) / 2 + O.diz + com * .3 + kos * .1, (va.y + vb.y) / 2 + .02, z * 1.1); ger(B['but' + s], va, vc); ger(B['bal' + s], vc, vb); B['ay' + s].position.set(ax + O.ayX, ay, z); B['ay' + s].rotation.z = -hav * .5 - O.parmakUcu;
        if (id == 'yay') { const b = B['yay' + s], u = 1 + hav * .55 - com * .38; b.scale.y = u; B['ay' + s].position.y -= com * .1; }
        // el hedefi: oyunun verdiği yer, üstüne vitrin duruşu ve sevinç
        const el = K['el' + s]; ve.set(el.x, el.y, el.z * yn); let dx = O.dirsek[0] - com * .05, dy = O.dirsek[1], dz = O.dirsek[2];
        if (kc && yk) { dx = mix(dx, O.dirsekCek[0], kc); dy = mix(dy, O.dirsekCek[1], kc); dz = mix(dz, O.dirsekCek[2], kc); }
        if (so && yk) { dx = mix(dx, O.basX + eg + C.basR + .2 - (omx + ve.x) / 2, so); dy = mix(dy, omy + .1 - (omy + ve.y) / 2, so); }
        if (sk) { ve.x = mix(ve.x, yk ? O.basX + C.basR + .5 : -.1, min(1, sk * 1.3)); ve.y += sk * (yk ? -.1 + abs(sin((1 - sev2) * 11)) * .3 : .1); }
        if (v) { const on = yk, H = on ? vt.L : vt.R, D = on ? vt.dL : vt.dR; let hy = H[1]; if (vt.sek && on != !!vt.uzakEl) hy += vt.sek * .5 * (abs(cos(t * 5)) - .75); if (vt.ucar) hy += sin(t * 2) * .04; ve.set(mix(ve.x, H[0], v), mix(ve.y, hy + nefes, v), mix(ve.z, H[2], v)); dx = mix(dx, D[0], v); dy = mix(dy, D[1], v); dz = mix(dz, D[2], v); }
        va.set(omx, omy, z * O.omuzZ); if (v && vt.omuz) { va.x = mix(va.x, (yk ? 1 : -1) * vt.omuz, v); va.y -= v * vt.omuz * .3; va.z = mix(va.z, .1, v); } vd.set((va.x + ve.x) / 2 + dx, (va.y + ve.y) / 2 + dy, (va.z + ve.z) / 2 + z * dz); ger(B['ust' + s], va, vd); ger(B['alt' + s], vd, ve); B['el' + s].position.copy(ve);
      }
      if (v) { let ty = vt.top[1]; if (vt.sek) ty = .3 + (vt.top[1] + .06 - .3 + vt.sek * .12) * abs(cos(t * 5)); if (vt.ucar) ty += sin(t * 2.6) * .07; const dn = vt.omuz ? g.rotation.y * min(1, vt.omuz * 5) : 0, tx = yn * vt.top[0]; K.vitrinTop.set(K.x + tx * cos(dn) + vt.top[2] * sin(dn), ty + y, vt.top[2] * cos(dn) - tx * sin(dn)); /* sırt duruşunda top eldeyle birlikte döner */ K.topDon = t * (vt.don || 0); }
      if (K.yat > 0) { const q = K.yat; g.rotation.z = yn * q * 1.5; g.position.x += yn * q * O.kalca * .8; g.position.y = q * (C.govR + .06) + sin(q * PI) * .25; }   // sırtüstü, geriye
      g.updateMatrixWorld(true); isk.update(); // three iskeleti gölgesiz karelerde yenilemiyor; burada yenilenmezse gövde iki karede bir kıpırdar
    },
    dispose() { scene.remove(g); isk.dispose(); doku.dispose(); noM.geometry.dispose(); noM.material.dispose(); }
  };
  K.kur(0); return K;
}
