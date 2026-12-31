/* Tohumlu saha dizisi. Potanın yeri ve oynayışı, savunmacılar, havadaki ödüller ve rüzgar tek bir tohumdan (28 bit) çıkar.
   Ekran, ses, three bilmez; Node'da da çalışır.

   KURAL  n. basketten sonraki yerleşim yalnız (tohum, n) çiftine bağlıdır. Üreteç her yerleşimde baştan tohumlanır; bu yüzden kare hızı,
          atılan top sayısı, taneciklerin harcadığı rastgelelik sırayı değiştirmez. Görsel rastgelelik Math.random ile kalır.

   Z.basla({serbest})      oyun başında; Z.tur 'oyun' ya da 'cilgin' ise yeni tohum çeker, 'meydan'/'hafta' ise aynı tohumla baştan alır
   Z.yer(n)                n. yerleşimin üretecini kurar; ardından Z.r() 0..1, Z.ar(a, b) a..b
   Z.yon(n, esik)          n. yerleşimde potanın yanı (1/-1): "esik"ten sonra her baskette .45 olasılıkla değişir
   Z.sec(m) / Z.birak()    m: {tur, tohum, kar, saha}  belli bir diziyi oynamaya hazırlar / olağan oyuna döner
   Z.isle(puan)            basketi zaman çizelgesine yazar.  Z.olay: [[saniye, puan], ...]   Z.gecen: oyun süresi (sn; duraklatmada durur)
   Z.uygun                 bu oyun ortak sahada mı oynandı (dik telefonda her zaman). Değilse meydan okuma gönderilemez
   Z.kilit                 ortak saha zorla kuruldu (yan çevrilmiş telefon ve bilgisayarda da aynı saha)
   Z.cilgin                sahanın kendi kuralları geçerli mi (rüzgar, kum, düşük yerçekimi). Değilse saha yalnız görünüştür.
                           Haftanın sahası ve eski meydan kodları kullanır; Çılgın kurallar kipinin (tur 'cilgin') kendi kuralları cilgin.js'tedir
   Z.kar                   bu maçın karakteri ('' ise oyuncununki) */
const {imul, floor, min, max, abs} = Math;
export const TOHUM_BIT = 28, TOHUM_EN = 2 ** TOHUM_BIT;
/** Dik telefonların ortak ölçüsü: yarı genişlik, potanın çıkabildiği en yüksek yer, ödülün en yüksek yeri */
export const ORTAK = {yari: 3.95, ust: 7.2, tavan: 8.6, bos: 3.1};

/** İki sayıyı 32 bitlik tek sayıya karıştırır */
export function karistir(a, b) { let h = (a ^ imul(b + 0x9e3779b9 | 0, 0x85ebca6b)) | 0; h = imul(h ^ h >>> 16, 0x7feb352d); h = imul(h ^ h >>> 15, 0x846ca68b); return (h ^ h >>> 16) >>> 0; }
export function tohumYeni() { try { return crypto.getRandomValues(new Uint32Array(1))[0] >>> (32 - TOHUM_BIT); } catch { return floor(Math.random() * TOHUM_EN); } }

let s = 1;
const Z = {
  tur: 'oyun', tohum: 1, kar: '', kilit: false, cilgin: false, uygun: false, gecen: 0, olay: [], ruzgar0: 0,
  sec(m) { Z.tur = m.tur; Z.tohum = m.tohum >>> 0; Z.kar = m.kar; Z.kilit = true; Z.cilgin = m.tur == 'hafta' || !!m.cilgin; },
  birak() { Z.tur = 'oyun'; Z.kar = ''; Z.kilit = Z.cilgin = false; },
  basla() { if (Z.tur == 'oyun' || Z.tur == 'cilgin') Z.tohum = tohumYeni(); Z.gecen = 0; Z.olay = []; Z.uygun = true; Z.ruzgar0 = karistir(Z.tohum, 0x52) % 3000 / 10; },
  yer(n) { s = karistir(Z.tohum, n + 1); },
  r() { s = (s + 0x6d2b79f5) | 0; let t = imul(s ^ s >>> 15, 1 | s); t = (t + imul(t ^ t >>> 7, 61 | t)) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; },   // mulberry32
  ar(a, b) { return a + Z.r() * (b - a); },
  yon(n, esik) { let y = 1; for (let i = esik; i <= n; i++) if (karistir(Z.tohum, 0x40000 + i) / 4294967296 < .45) y = -y; return y; },
  isle(p) { Z.olay.push([Z.gecen, p]); },
};
export {Z};

/** Bu ekran boyu zaten ortak saha mı (D: sahne.js ölçüleri) */
export const ortakMi = D => D.oran < 1 && abs(D.yari - ORTAK.yari) < 1e-6 && D.boy - D.taban - D.ust - ORTAK.bos >= ORTAK.ust;
/** Her ekranda ortak sahayı kurar; boyutla()'dan hemen sonra çağrılır. Saha sığmıyorsa kamera uzaklaşır. fov: kameranın dikey açısı */
export function ortakKur(D, w, h, guvenli, altPay, fov) {
  const alt = max(.13, (guvenli.alt + altPay) / h), ust = guvenli.ust / h;
  D.yari = ORTAK.yari; D.boy = max(ORTAK.yari * 2 / (w / h), (ORTAK.ust + ORTAK.bos + .05) / max(.3, 1 - alt - ust)); D.oran = min(w / h, .9);
  D.px = h / D.boy; D.taban = alt * D.boy; D.ust = ust * D.boy; D.uz = D.boy / 2 / Math.tan(fov * Math.PI / 360);
}
