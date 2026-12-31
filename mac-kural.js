/* Karşılaşma kuralları. Ekran, ses, DOM, saat ve Math.random bilmez; hiçbir şeyi içe aktarmaz.
   Aynı tohum + aynı girdiler = birebir aynı maç. Tarayıcıdan tarayıcıya da aynı kalsın diye yalnız + - * / ve
   Math.sqrt kullanılır (sin, exp, hypot tarayıcılarda son basamakta ayrışır). Node'da da aynen çalışır (sunucu için).

   KULLANIM
     const m = createKural({tohum: 123, kit: ['yedi', 'kule'], ilk: 0, kalkAz: [0, .46], acik: 0, gelis: [0, 5], olay});
         cabuk   [1, 0]: ilk oyuncunun topu parmak kalkınca hemen çıkar (sıçrama beklenmez)
         kalkAz  her oyuncunun şut sıçramasının en kısa süresi (sn). Bilgisayara .46 verilir: insan görüp dokunana kadar en az o kadar geçer
         gelis   savunmacının oyuna girdiği an (hücumun kaçıncı saniyesi): [oyuncu 0 savunurken, oyuncu 1 savunurken]. O ana kadar atanın önü boştur
     Maç iki devredir: önce biri hücumda kalır, sonra öteki. Devrenin son KURAL.sonuS saniyesinde basket 3 sayı
     m.girdi({t: m.s.t, player: 0, type: 'aim', x, y});   // t: tik (saniyede 120). Geleceğe yazılabilir, geçmişe yazılan "şimdi" sayılır
     m.adim();                                            // 1 tik ilerletir
     m.s            bütün durum, düz veri (JSON'a çevrilebilir)
     m.kayit        uygulanan girdiler: {t, player, type, x, y}
     m.al() / m.koy(anlik)                                // durumu kopyala / geri koy (geri sarma için)
     tekrarla(kur, kayit) -> bitmiş maç                   // tohum + girdilerden baştan oynatır

   GİRDİLER (iki oyuncu için de aynı)
     aim    x, y: atış hızı (dünya birimi/sn). 0,0: çekiş bırakıldı. Top eldeyken 0,0 "şut feyki"dir
     shoot  x, y: atış. Top daha gelmediyse saklanır, gelince çıkar
     jump   savunmada zıpla
     move   x: savunmacının şutöre uzaklığı (ALAN_EN..), şutör yer değiştirince kendiliğinden korunur
     super  süper güç (yalnız hücumda ve doluyken)

   OYUNCU 0 hep solda durur ve sağdaki potaya atar, OYUNCU 1 hep sağda durur ve soldakine atar.

   olay(ad, a, b)   'hucum' (oyuncu) | 'top' (oyuncu) | 'kalkis' (oyuncu) | 'at' (top) | 'feyk' (oyuncu) | 'zipla' (oyuncu) | 'dustu' (oyuncu, boş mu)
                    'sayi' (top, puan) | 'kacti' (top) | 'blok' (top, savunmacı) | 'cember' (top, hız) | 'pano' (top, hız) | 'yer' (top, hız)
                    'super' (oyuncu, tür) | 'doldu' (oyuncu) | 'duduk' (oyuncu) | 'serildi' (oyuncu) | 'geri' (top: ikinci şans) | 'blokcu' (savunmacı oyuna girdi) | 'sonu' (son saniyeler) | 'sonatis' (kaçıncı) | 'bitti' (kazanan 0, 1 ya da -1) */
const {sqrt, imul} = Math;
export const SURUM = 6, TIK = 120, DT = 1 / TIK, H = DT / 2;
export const TOP = .3, CEM = .6, PX = CEM + .26, YARI = 3.95, G = 17;    // fizik.js ile aynı ölçüler; saha hep telefon eninde ki iki taraf aynı sahada oynasın
export const HIZ_EN = 18.5, HIZ_AZ = 4.5;
const sn = s => (s * TIK + .5) | 0;
export const KURAL = {
  sure: sn(24), sonuS: sn(6), sonSure: sn(6), enSon: 4, // devre süresi, basketin 3 sayı olduğu son bölüm, son atış süresi, en çok son atış turu
  asama: [sn(5), sn(13)],                               // devre içinde potanın hareketlendiği anlar
  gecis: sn(1), ilkGecis: sn(1.6),                     // yer değişirken saatin beklediği süre: oyuncu bu arada da nişan alabilir, atarsa saat başlar
  puan: 2, sonuPuan: 3, blokPuan: 1,
  oynak: [0, .16, .32],                              // potanın aşağı yukarı salınımı
  kalkis: sn(.4), kalkisAcik: sn(.2), hop: .2,         // parmak kalkınca topun elden çıkmasına kadar geçen sıçrama: savunmacının görüp zıplayabildiği süre budur
  cabuk: sn(.08),                                      // kalkis'in 'cabuk' oyuncudaki karşılığı: yalnız ellerin yukarı fırlaması
  feyk: sn(.4), feykAra: sn(7),   // feykAra: iki feyk arası
   feykEsik: .06,
  bekle: sn(.28), ilkBekle: sn(.1), potaBek: sn(1.5), blokBekle: sn(.6), zipG: 21, bosDus: sn(.75), yorgun: sn(.3), iyiDus: sn(.2),        // boşa zıplayan düşer; aynı hücumda her boş zıplama daha uzun yatırır
  // ilkBekle: rol değişince topun ele gelişi. potaBek: pota, havadaki eski topu en çok bu kadar bekler
  aralik: 1.7, potaPay: 1.5, uzakSinir: 5.1,
};
/** Atan, topu yukarıda ne kadar tutacağını seçebilir (girdi: b tik; şutta ve feykte). Boşsa olağan süre. Savunmacı ellerin kalktığını görür, topun ne zaman çıkacağını bilmez */
const BEKLET = [sn(.1), sn(1.3)];
const cl = (x, a, b) => x < a ? a : x > b ? b : x, abs = x => x < 0 ? -x : x;
/** Parabolden dalga: sin yerine, her tarayıcıda aynı */
const dalga = u => { u -= u | 0; return u < .5 ? 16 * u * (.5 - u) : -16 * (u - .5) * (1 - u); };

/* ---------- oyuncu kitleri ----------
   Gövde ölçüleri karakter.js'teki TANIM ile aynıdır (deneme/mac-olcu.js bunu denetler): görünen neyse çarpan odur.
   tx ty cekX tcom   topun elden çıktığı yer      kalca cok gBoy gR bX bY bR eX eY eCom eR   gövde, baş, eller
   MAÇ SAYILARI (denge buradan ayarlanır; güç satılmaz, forma ve görünüş bunlara dokunmaz)
   kosu   yeni yerine koşma hızı            sav    savunmada kayma hızı          zip   zıplama hızı (yükseklik = zip²/42)
   blokR  zıplarken elin kapattığı ek yarıçap
   dus    düşünce toparlanma katsayısı      alan   savunmacının girebileceği en yakın uzaklık
   bekle  yeni topun geliş katsayısı        topZaman topun akışı                 saat  hücum saatinin akışı
   nokta  nişan noktalarının uzunluğu       miknatis çembere çekim               uzakEk uzak basket ek puanı
   kalk   şut sıçramasının süre katsayısı    zipGec zıplama düğmesinden ayağın kesilmesine kadar (sn)    cikY topun çıktığı yükseklik (boşsa ty + hop)
   supHiz süperin dolma hızı                sup    süper tür, supSure saniye
   SÜPERLER  alev, uclu: sonraki şut     uzunkol pota iner     gorus yolu gösterir     cay saat durur     miknatis çember çeker
             kukre: savunmacı yere serilir (yat), pota kıpırdamaz     buyuk: çember büyür (pota.b)     sans: kaçan top geri gelir, giden süre iade edilir */
export const BUYUK = 1.4, GERI = sn(.3), SANS_AZ = sn(1);
const temel = {kalca: .98, cok: .4, tx: .46, ty: 2.86, cekX: .2, tcom: .62, gBoy: .6, gR: .33, bX: .04, bY: 1.18, bR: .35, eX: .3, eY: 1.95, eCom: .4, eR: .2,
  kosu: 9, sav: 5.2, zip: 7.3, blokR: .1, dus: 1, alan: 1.7, bekle: 1, topZaman: 1, saat: 1, nokta: 1, miknatis: 0, uzakEk: 0, supHiz: 1, sup: 'alev', supSure: 0, kalk: 1.12, zipGec: .023};
export const KIT = {
  yedi:    {...temel},
  kule:    {...temel, kalca: 1.5, cok: .6, tx: .56, ty: 3.86, cekX: .22, tcom: .85, gBoy: .7, gR: .26, bX: .08, bY: 1.5, bR: .34, eY: 1.6, eCom: .3, eR: .18, kosu: 5.5, sav: 3.2, zip: 5.4, sup: 'uzunkol', supSure: 4, cikY: 3.4, kalk: 0.83, zipGec: 0.074},
  firtina: {...temel, kalca: .64, cok: .26, tx: .56, ty: 2.56, cekX: .2, tcom: .46, gBoy: .5, gR: .42, bX: .1, bY: 1.13, bR: .42, eY: 2.15, kosu: 14, sav: 7.5, zip: 8.2, dus: .8, bekle: .4, nokta: .8, sup: 'uclu', cikY: 3, kalk: 0.93, zipGec: 0.007},
  keskin:  {...temel, kalca: 1.08, cok: .44, tx: .5, ty: 2.9, cekX: .2, tcom: .66, gR: .26, bX: .05, bY: 1.13, eR: .18, topZaman: .9, nokta: 1.5, uzakEk: 1, sup: 'gorus', supSure: 6, kalk: 0.88, zipGec: 0.061},
  nine:    {...temel, kalca: .86, cok: .24, tx: .76, ty: 1.24, cekX: .26, tcom: .5, gBoy: .45, gR: .38, bX: .2, bY: 1.08, bR: .38, eX: .36, eR: .18, kosu: 7, sav: 4.2, zip: 7.8, blokR: .2, saat: .95, sup: 'cay', supSure: 3, cikY: 3.2, kalk: 1, zipGec: 0.008},
  robo:    {...temel, kalca: .94, tx: .62, ty: 2.92, cekX: .22, tcom: .6, gR: .38, bX: .04, bY: 1.24, bR: .38, eR: .22, miknatis: .08, sup: 'miknatis', supSure: 4, kalk: 0.89, zipGec: 0.041},
  dino:    {...temel, kalca: .7, cok: .28, tx: .58, ty: 2.66, cekX: .2, tcom: .48, gBoy: .5, gR: .4, bX: .08, bY: 1.2, bR: .44, eCom: .2, eY: 2.1, alan: 2.1, bekle: 2.1, sup: 'kukre', supSure: 5, cikY: 3.05, kalk: .985, zipGec: .02},
  zuzu:    {...temel, kalca: 1.08, cok: .4, tx: .6, ty: 2.98, cekX: .2, tcom: .6, gBoy: .45, gR: .26, bX: .04, bY: 1.16, bR: .46, eR: .17, nokta: 1.5, topZaman: .84, sup: 'buyuk', supSure: 5, kalk: .9, zipGec: .04},
  maske:   {...temel, kalca: .84, cok: .32, tx: .62, ty: 2.84, cekX: .22, tcom: .54, gBoy: .7, gR: .46, bX: .08, bY: 1.36, eY: 2.08, eCom: .3, eR: .22, zip: 7.5, supHiz: 1.7, nokta: .8, sup: 'sans', supSure: 4, cikY: 3.12, kalk: .935, zipGec: .02},
  /* yalnız bilgisayarın oynadığı iki kişi */
  iri:     {...temel, kalca: .9, cok: .3, gBoy: .85, gR: .6, bX: .14, bY: 1.5, bR: .33, eX: .72, eY: 2.05, eCom: .3, eR: .24, kosu: 5.5, sav: 3.2, zip: 6.2, sup: 'alev', kalk: 0.91, zipGec: 0.08},
  yay:     {...temel, kalca: .92, cok: .5, gBoy: .36, gR: .28, bX: .06, bY: .94, bR: .36, eX: .56, eY: 1.86, eCom: .3, eR: .18, kosu: 11, sav: 6.4, zip: 8.6, sup: 'uclu', kalk: 0.96, zipGec: 0.025},
};

/* Çift dengesi: kimi beden kimine tersten gelir (uzun kısaya, dipten atan uzun kolluya). Sayı artıysa ilk yazılanın şutu o kadar
   ağır, ikincinin o kadar çabuk çıkar (oran). deneme/mac-denge.mjs hesaplar; eşit iki akılda hiçbir çift yüzde 57'yi geçmesin diye */
export const CIFT = {'yedi-kule': -0.038, 'yedi-firtina': 0.001, 'yedi-keskin': -0.038, 'yedi-nine': 0.038, 'yedi-robo': -0.03, 'yedi-iri': -0.098, 'yedi-yay': -0.033, 'kule-firtina': -0.013, 'kule-keskin': -0.033, 'kule-nine': 0.035, 'kule-robo': -0.006, 'kule-iri': -0.07, 'kule-yay': -0.035, 'firtina-keskin': 0.021, 'firtina-nine': 0.014, 'firtina-robo': 0.013, 'firtina-iri': -0.053, 'firtina-yay': -0.002, 'keskin-nine': 0.012, 'keskin-robo': -0.005, 'keskin-iri': -0.007, 'keskin-yay': 0.002, 'nine-robo': 0.013, 'nine-iri': 0.012, 'nine-yay': 0.015, 'robo-iri': 0.013, 'robo-yay': -0.012, 'iri-yay': 0.035,
  'yedi-dino': -0.097, 'yedi-maske': -0.027, 'kule-dino': 0.05, 'kule-maske': 0.012, 'firtina-dino': -0.003, 'firtina-maske': -0.011, 'keskin-dino': 0.018, 'keskin-maske': -0.01, 'nine-dino': -0.028, 'nine-maske': -0.019, 'robo-dino': 0.002, 'robo-maske': -0.003, 'dino-zuzu': 0, 'dino-maske': 0.017, 'dino-iri': -0.022, 'dino-yay': -0.025, 'zuzu-maske': -0.002, 'maske-iri': 0.028, 'maske-yay': 0.008, 'yedi-zuzu': -0.048, 'kule-zuzu': 0.025, 'firtina-zuzu': 0.006, 'keskin-zuzu': 0.002, 'nine-zuzu': -0.007, 'robo-zuzu': 0.004, 'zuzu-iri': 0.025, 'zuzu-yay': 0.014};
export const ciftDenge = (a, b, C = CIFT) => C[a + '-' + b] || -(C[b + '-' + a] || 0);

/** 0..1 arası tohumlu sayı; a, b aynıysa sonuç hep aynı */
export function zar(tohum, a, b) { let h = (tohum | 0) ^ imul(a + 1, 0x9E3779B1) ^ imul(b + 1, 0x85EBCA6B); h = imul(h ^ (h >>> 15), 0x2C1B3C6D); h = imul(h ^ (h >>> 12), 0x297A2D39); return ((h ^ (h >>> 15)) >>> 0) / 4294967296; }
/** Turun n'inci atış yeri. İki oyuncu da aynı turda aynı yerleri, aynı sırayla görür: şans payı yok */
export function yer(tohum, tur, n, o) {
  const z = i => zar(tohum, tur * 64 + n, i), kolay = n == 0;
  o.px = 1.55 + z(0) * .95; o.py = 3.05 + z(1) * (kolay ? .6 : 1.35); o.d = (kolay ? 4.1 : 4) + z(2) * (kolay ? .7 : 1.75); if (o.d > o.px + 3.2) o.d = o.px + 3.2; o.fz = z(3); return o;
}

const yeniOyuncu = (kit, x, yon) => ({kit, x, y: 0, vx: 0, vy: 0, yon, hal: 0, dus: 0, gec: 0, sutGordu: 0, bloklu: 0, bosZip: 0, yat: 0, hedef: x, aralik: KURAL.aralik, ax: 0, ay: 0, cek: 0, kalkis: 0, kalkT: 0, feykT: 0, qb: 0, sx: 0, sy: 0, feyk: 0, feykAra: 0, sakli: 0, qx: 0, qy: 0,
  puan: 0, isabet: 0, deneme: 0, blok: 0, guc: 0, sup: 0, supT: 0, alev: 0, uclu: 0});
const yeniTop = () => ({c: 0, sahip: 0, x: 0, y: 0, vx: 0, vy: 0, yas: 0, zaman: 1, sans: 0, saat: 0, geri: 0, don: 0, alev: 0, yan: 0, sayi: 0, sayiT: 0, olu: 0, blok: 0, bitik: 0, degdi: 0, pano: 0, alt: 0, yk: 9, uzak: 0, grup: 0, mik: 0});

export function createKural({tohum = 1, kit = ['yedi', 'yedi'], ilk = 0, kalkAz = [0, 0], cabuk = [0, 0], dar = [0, 0], topar = [1, 1], gelis = [0, 0], olay = null, kitler = KIT, cift = CIFT} = {}) {
  const K = kit.map((k, i) => kitler[k] && {...kitler[k], kalk: kitler[k].kalk * (1 + ciftDenge(k, kit[1 - i], cift))}); if (!K[0] || !K[1]) throw Error('kit yok: ' + kit);
  // dar[i]: savunan i'nin blok süresi dar mı (0 hayır)   topar[i]: boşa zıplayınca yerde kalma katsayısı
  for (let i = 0; i < 2; i++) { const az = kalkAz[i] * TIK / KURAL.kalkis; if (K[i].kalk < az) K[i].kalk = az; }
  for (let i = 0; i < 2; i++) if (cabuk[1 - i]) { K[i].zipGec = 0; K[i].blokR += cabuk[1 - i] === true ? 0 : cabuk[1 - i] - 1; }   // karşısındaki çabuk atıyorsa ayağı beklemez; 1'in üstü ek uzanıştır (rakip başına ayar)
  const nk = {px: 0, py: 0, d: 0, fz: 0}, ver = (a, b, c) => { if (olay) olay(a, b, c); };
  /* hal: 0 yerde ayakta, 1 havada, 2 düştü. faz: 'gecis' saat bekliyor, 'oyun', 'bekle' son top havada, 'bitti' */
  const s = {t: 0, faz: 'gecis', asama: 0, sav: 0, sonu: 0, son: 0, hucum: ilk, ilk, n: 0, sure: KURAL.sure, gecis: KURAL.ilkGecis, elde: 0, bekle: KURAL.ilkBekle, grup: 0, kazanan: -2, potaBos: 1, potaBek: 0,
    pota: {x: 2, y: 3.4, b: 1, hx: 2, hy: 3.4, oy: 0, faz: 0, yon: 1, nx: 2, ny: 3.4}, o: [yeniOyuncu(kit[0], -2.6, 1), yeniOyuncu(kit[1], 2.6, -1)], top: Array.from({length: 6}, yeniTop)};
  const kuyruk = [], kayit = [];
  /* şut sıçraması (tik). cabuk oyuncunun topu parmak kalkınca hemen çıkar; kazandığı süreyi erken() söyler ki karşıdaki akıl o kadar önce davransın, blok oranı değişmesin */
  const kalkEski = p => ((savunmaVar() ? KURAL.kalkis : KURAL.kalkisAcik) * K[p].kalk) | 0, kalkSure = p => cabuk[p] ? KURAL.cabuk : kalkEski(p), erken = p => cabuk[p] ? kalkEski(p) - KURAL.cabuk : 0;
  const savunmaVar = () => s.sav > 0, KK = p => K[p];

  /* ---------- yerleşim ---------- */
  function yerles() {
    const h = s.hucum, a = s.o[h], b = s.o[1 - h], y = a.yon; yer(tohum, s.son ? 8 + s.son : 0, s.n, nk);
    s.pota.hx = y * nk.px; s.pota.hy = nk.py; s.pota.oy = KURAL.oynak[s.son ? 1 : s.asama]; s.pota.faz = nk.fz; s.pota.yon = y; a.hedef = y * (nk.px - nk.d);
    if (!savunmaVar()) b.hedef = y * 3.3;
  }
  function baslat() {                                     // yeni hücum
    const h = s.hucum, a = s.o[h], b = s.o[1 - h]; s.n = 0; s.sure = s.son ? KURAL.sonSure : KURAL.sure; s.asama = s.sonu = 0; s.sav = s.son || !gelis[1 - h] ? 1 : 0; s.elde = 0; s.bekle = KURAL.ilkBekle; s.potaBos = 0; s.potaBek = KURAL.potaBek;
    for (const p of s.o) { p.kalkis = p.feyk = p.feykAra = p.sakli = p.ax = p.ay = p.cek = 0; p.sup = p.supT = p.alev = p.uclu = p.bosZip = p.yat = 0; }
    a.hal = a.hal == 2 ? 0 : a.hal; b.aralik = KURAL.aralik > K[h].alan ? KURAL.aralik : K[h].alan;
    const y = a.yon; yer(tohum, s.son ? 8 + s.son : 0, 0, nk); a.hedef = y * (nk.px - nk.d); b.hedef = y * 3.3; s.pota.nx = y * nk.px; s.pota.ny = nk.py;   // oyuncular hemen koşar ve nişan alır; pota havadaki eski topu bekler, gideceği yer (nx, ny) baştan bellidir
    ver('hucum', h);
  }
  function hucumBitti() {
    const sonuncu = s.hucum != s.ilk;
    if (sonuncu) { if (canliTop()) { s.faz = 'bekle'; s.elde = 0; return; } karar(); return; }
    s.hucum = 1 - s.hucum; s.faz = 'gecis'; s.gecis = KURAL.gecis; baslat();
  }
  function karar() {
    const f = s.o[0].puan - s.o[1].puan;
    if (f || s.son >= KURAL.enSon) { s.faz = 'bitti'; s.elde = 0; s.kazanan = f > 0 ? 0 : f < 0 ? 1 : -1; for (const p of s.o) p.kalkis = p.feyk = p.ax = p.ay = p.cek = 0; ver('bitti', s.kazanan); return; }
    s.son++; s.hucum = s.ilk; s.faz = 'gecis'; s.gecis = KURAL.gecis; ver('sonatis', s.son); baslat();
  }
  function canliTop() { for (const t of s.top) if (t.c && !t.bitik) return true; return false; }

  /* ---------- girdiler ---------- */
  const say = v => { v = +v; if (!(v > -64 && v < 64)) return 0; v *= 256; return (v < 0 ? (v - .5) | 0 : (v + .5) | 0) / 256; };
  /** Girdiyi sıraya koyar. Tanınmayan ya da bozuk girdi atılır (false) */
  function girdi(g) {
    const p = g.player, ty = g.type; if ((p !== 0 && p !== 1) || !(ty == 'aim' || ty == 'shoot' || ty == 'jump' || ty == 'move' || ty == 'super') || s.faz == 'bitti') return false;
    const e = {t: g.t > s.t ? g.t | 0 : s.t, player: p, type: ty}; if (ty == 'aim' || ty == 'shoot') { e.x = say(g.x); e.y = say(g.y); if (g.b > 0) e.b = cl(g.b | 0, BEKLET[0], BEKLET[1]); } else if (ty == 'move') e.x = say(g.x);
    let i = kuyruk.length; while (i > 0 && (kuyruk[i - 1].t > e.t || kuyruk[i - 1].t == e.t && kuyruk[i - 1].player > p)) i--; kuyruk.splice(i, 0, e); return true;   // aynı tikte önce oyuncu 0: varış sırası sonucu değiştirmesin
  }
  function sinirla(p, x, y) { const l = sqrt(x * x + y * y), k = l > HIZ_EN ? HIZ_EN / l : 1; p.ax = x * k; p.ay = y * k; p.cek = l ? cl((l - HIZ_AZ) / (HIZ_EN - HIZ_AZ), 0, 1) : 0; }
  function uygula(g) {
    const p = s.o[g.player], hucumda = g.player == s.hucum && (s.faz == 'oyun' || s.faz == 'gecis');
    if (g.type == 'aim') {
      if (!hucumda) return; const eski = p.cek; sinirla(p, g.x, g.y);
      if (!p.cek && eski > KURAL.feykEsik && s.elde && !p.kalkis && !p.feyk && !p.feykAra) { p.feyk = p.feykT = g.b || (KURAL.feyk * KK(g.player).kalk) | 0; p.feykAra = KURAL.feykAra; ver('feyk', g.player); }
    } else if (g.type == 'shoot') {
      if (!hucumda || p.kalkis || !(g.x || g.y)) return; sinirla(p, g.x, g.y); p.sakli = 1; p.qb = g.b || 0; p.qx = p.ax; p.qy = p.ay; p.ax = p.ay = 0;
    } else if (g.type == 'jump') {
      if (hucumda || p.hal || s.faz == 'bitti') return; p.hal = 1; p.vy = KK(g.player).zip; p.gec = sn(KK(g.player).zipGec); p.sutGordu = p.bloklu = 0; ver('zipla', g.player);
    } else if (g.type == 'move') { if (!hucumda) p.aralik = cl(g.x, KK(s.hucum).alan, 3.2); }
    else if (g.type == 'super') {
      if (!hucumda || p.guc < 1 || p.sup) return; const k = KK(g.player); p.guc = 0; p.sup = 1; p.supT = sn(k.supSure); if (k.sup == 'alev') p.alev = 1; if (k.sup == 'uclu') p.uclu = 1; ver('super', g.player, k.sup);
    }
  }
  function doldur(p, n) { const o = s.o[p]; if (o.sup || o.guc >= 1) return; o.guc += n * KK(p).supHiz; if (o.guc >= 1) { o.guc = 1; ver('doldu', p); } }

  /* ---------- top ---------- */
  /** Topun elden çıkacağı yer */
  const cikisX = p => s.o[p].x + s.o[p].yon * KK(p).tx, cikisY = p => KK(p).cikY || KK(p).ty + KURAL.hop;
  function bosTop() { let b = s.top[0]; for (const t of s.top) { if (!t.c) return t; if (t.bitik && (!b.bitik || t.yas > b.yas)) b = t; } return b; }
  function firlat(h) {
    const p = s.o[h], k = KK(h), n = p.uclu ? 3 : 1, x = cikisX(h), y = cikisY(h), uz = abs(s.pota.hx - p.x) > KURAL.uzakSinir ? 1 : 0; s.grup++; p.deneme++; s.elde = 0;
    for (let i = 0; i < n; i++) {
      const t = bosTop(), yan = n == 1 ? 0 : i - 1, c = yan ? .99639 : 1, z = yan * .08490;      // cos ve sin(.085)
      t.c = 1; t.sahip = h; t.x = x; t.y = y; t.vx = p.sx * c - p.sy * z; t.vy = p.sx * z + p.sy * c; t.yas = t.sayi = t.sayiT = t.olu = t.blok = t.bitik = t.degdi = t.pano = t.alt = t.geri = 0; t.yk = y - s.pota.y; t.sans = p.sup && k.sup == 'sans' ? 1 : 0; t.saat = s.sure; t.don = -t.vx * .9; t.zaman = k.topZaman; t.alev = p.alev; t.yan = yan; t.uzak = uz; t.grup = s.grup; ver('at', t);
    }
    if (p.alev || p.uclu) { p.alev = p.uclu = p.sup = p.supT = 0; } doldur(h, .07);
    const d = s.o[1 - h]; if (d.hal == 1) d.sutGordu = 1; if (s.faz == 'gecis') { s.faz = 'oyun'; }
  }
  /** Top ile daire: çarpma hızı, değmediyse 0 */
  function carp(t, x, y, r, e) {
    const dx = t.x - x, dy = t.y - y, m = r + TOP, q = dx * dx + dy * dy; if (q >= m * m || q < 1e-12) return 0;
    const d = sqrt(q), nx = dx / d, ny = dy / d; t.x = x + nx * m; t.y = y + ny * m; const vn = t.vx * nx + t.vy * ny; if (vn >= 0) return .01;
    t.vx -= (1 + e) * vn * nx; t.vy -= (1 + e) * vn * ny; t.don += (t.vx * ny - t.vy * nx) * -.5; return -vn;
  }
  const dik = (t, x, y0, y1, r, e) => carp(t, x, cl(t.y, y0, y1), r, e);
  function bitir(t) {                                     // bu topun işi bitti
    t.bitik = 1; if (t.sahip != s.hucum || s.faz == 'bekle') return; for (const o of s.top) if (o.c && !o.bitik && o.grup == t.grup) return;
    if (t.sans && !t.sayi) { t.sans = 0; t.geri = s.t; s.bekle = GERI; const az = t.saat > SANS_AZ ? t.saat : SANS_AZ; if (s.sure < az) s.sure = az; ver('geri', t); return; }   // ikinci şans: top ele döner, giden süre iade
    s.bekle = t.blok ? KURAL.blokBekle : (KURAL.bekle * KK(t.sahip).bekle) | 0;
    if (s.son) s.sure = 0;                                // son atışta tek hak
  }
  function kacti(t) { if (t.olu || t.sayi) return; t.olu = 1; ver('kacti', t); bitir(t); }
  function topAdim(t) {
    if (t.geri) { if (s.t - t.geri > GERI) t.c = 0; return; } const P = s.pota, X = P.x, Y = P.y, R = CEM * P.b, h = H * t.zaman, y0 = t.y; t.vy -= G * h;
    const sup = s.o[t.sahip].sup && KK(t.sahip).sup == 'miknatis' && t.sahip == s.hucum, mk = sup ? 1 : KK(t.sahip).miknatis;
    if (mk && !t.sayi && !t.olu && t.y > Y && t.y < Y + 4 && t.vy < 2) {
      const ux = X - t.x; if (abs(ux) < (sup ? 3.2 : 1.15)) { let q = (t.vy + sqrt(t.vy * t.vy + 2 * G * (t.y - Y))) / G; if (q < .05) q = .05; const u = h * mk * 11; t.vx += (ux / q - t.vx) * (u / (1 + u)); }
    }
    t.x += t.vx * h; t.y += t.vy * h; t.yas += h;
    if (t.y < TOP) { t.y = TOP; if (t.vy < -.6) ver('yer', t, -t.vy); t.vy *= -.7; t.vx *= .86; t.don = -t.vx / TOP; kacti(t); }
    if (t.sayi && t.yas - t.sayiT < .12) return;
    const c0 = carp(t, X - R, Y, .05, .5), c1 = carp(t, X + R, Y, .05, .5), c = c0 > c1 ? c0 : c1; if (c > .5) { t.degdi++; ver('cember', t, c); }
    const pc = dik(t, X + P.yon * PX * P.b, Y - .1, Y + 1.55 * P.b, .06, .55); if (pc > .5) { t.pano = 1; ver('pano', t, pc); }
    // savunmacı: eller, baş, gövde. Yalnız bu hücumun topuna, potaya varmadan
    if (!t.alev && !t.blok && !t.sayi && !t.olu && t.sahip == s.hucum && savunmaVar() && !s.o[1 - t.sahip].yat && t.yas < 1.6) {
      const d = s.o[1 - t.sahip], k = KK(1 - t.sahip), com = d.hal == 2 ? .8 : .12, by = d.y + k.kalca - com * k.cok, r = k.eR + (d.hal == 1 ? k.blokR : 0);
      const inis = dar[1 - t.sahip] && d.hal == 1 && d.vy < dar[1 - t.sahip];   // dar: elleri yalnız yükselirken topa yetişir, inerken aşağıdadır; değer, ellerin indiği dikey hız
      const a0 = inis ? 0 : carp(t, d.x + d.yon * k.eX, by + k.eY - com * k.eCom, r, .35), a1 = carp(t, d.x + d.yon * k.bX, by + k.bY, k.bR, .6), a2 = dik(t, d.x, by, by + k.gBoy, k.gR, .45);
      if (a0 > 1 || a1 > 1 || a2 > 1) { t.blok = 1; t.olu = 1; let ilk = 1; for (const o of s.top) if (o != t && o.c && o.grup == t.grup && o.blok) ilk = 0; if (ilk) { d.blok++; d.puan += KURAL.blokPuan; doldur(1 - t.sahip, .22); } d.bloklu = 1; if (ilk) ver('blok', t, 1 - t.sahip); bitir(t); }
    }
    if (t.olu) return;
    const yk = t.y - Y, once = t.yk; t.yk = yk; if (yk < -.35 && abs(t.x - X) < R) t.alt = 1; if (yk > .25) t.alt = 0;       // yükseklik çembere göre: pota oynarken geçiş kaçmaz (fizik.js potaSay)
    if (once > 0 && yk <= 0 && abs(t.x - X) < R - .08 && !t.alt && !t.sayi) sayi(t);
    else if (!t.sayi && t.vy < 0 && t.y < Y - .45) kacti(t);        // artık giremez: beklenmez
    if (t.sayi && abs(t.x - X) < R && t.y < Y && t.y > Y - .8) { t.vx *= 1 - h * 8.8; if (t.vy < -6.5) t.vy = -6.5; }
  }
  function sayi(t) {
    const p = s.o[t.sahip], n = ((s.sonu ? KURAL.sonuPuan : KURAL.puan) + (t.uzak ? KK(t.sahip).uzakEk : 0)) * (t.alev ? 2 : 1);
    t.sayi = 1; t.sayiT = t.yas; p.puan += n; p.isabet++; doldur(t.sahip, .25); ver('sayi', t, n);
    const surer = t.sahip == s.hucum && s.faz != 'bekle'; bitir(t); if (surer && !s.son) { s.n++; if (!grupSurer(t)) yerles(); }
  }
  function grupSurer(t) { for (const o of s.top) if (o.c && !o.bitik && o.grup == t.grup) return true; return false; }

  /* ---------- bir tik ---------- */
  function adim() {
    if (s.faz == 'bitti') { s.t++; for (const t of s.top) if (t.c) { topAdim(t); topAdim(t); if (t.yas > 2.6) t.c = 0; } hareket(); return; }
    while (kuyruk.length && kuyruk[0].t <= s.t) { const g = kuyruk.shift(); g.t = s.t; kayit.push(g); uygula(g); }
    s.t++; const h = s.hucum, p = s.o[h], P = s.pota;
    // saat
    if (!s.potaBos) { let var_ = false; for (const t of s.top) if (t.c && !t.bitik && t.sahip != h) { if (s.potaBek <= 0) kacti(t); else var_ = true; } s.potaBek--; if (!var_) { s.potaBos = 1; yerles(); } }
    if (s.faz == 'gecis' && s.potaBos && --s.gecis <= 0) s.faz = 'oyun';
    if (p.supT > 0 && --p.supT <= 0) p.sup = 0;
    if (s.faz == 'oyun' && s.sure > 0 && !(p.sup && KK(h).sup == 'cay')) { s.sure -= KK(h).saat; if (s.sure <= 0) { s.sure = 0; if (!s.son || !canliTop()) ver('duduk', h); } }
    // devrenin akışı: savunmacı gelir, pota hareketlenir, son saniyelerde basket değerlenir
    if (!s.son && s.faz == 'oyun') { const g = KURAL.sure - s.sure; if (!s.sav && !p.kalkis && g >= gelis[1 - h] * TIK) { s.sav = 1; ver('blokcu', 1 - h); } s.asama = g >= KURAL.asama[1] ? 2 : g >= KURAL.asama[0] ? 1 : 0; P.oy = KURAL.oynak[s.asama]; if (!s.sonu && s.sure <= KURAL.sonuS) { s.sonu = 1; ver('sonu', h); } }
    // pota
    const kukre = p.sup && KK(h).sup == 'kukre', gb = p.sup && KK(h).sup == 'buyuk' ? BUYUK : 1; if (P.b != gb) { P.b += (gb - P.b) * .08; if (abs(gb - P.b) < .004) P.b = gb; }
    if (kukre && savunmaVar()) { const d = s.o[1 - h]; if (d.hal == 1) { d.gec = 0; if (d.vy > 0) d.vy = 0; } else { d.hal = 2; d.dus = p.supT > 1 ? p.supT : 1; } if (!d.yat) { d.yat = 1; ver('serildi', 1 - h); } }
    if (!p.kalkis && !kukre) P.faz += DT / 3.6;   // sıçrama sürerken pota kıpırdamaz: nişan alınan yer aynı kalsın
    let gx = P.hx, gy = P.hy + dalga(P.faz) * P.oy;
    if (p.sup && KK(h).sup == 'uzunkol') { gy = 2.95; let u = abs(P.hx - p.hedef) - 3.2; u = cl(u * .6, 0, 1.6); gx -= P.yon * u; }
    P.x += (gx - P.x) * .0722565; P.y += (gy - P.y) * .0722565;
    hareket();
    // şut: önce sıçrama, sonra top çıkar
    if (s.faz == 'oyun' || s.faz == 'gecis') {
      if (!s.elde && !p.kalkis && !canliBu(h) && --s.bekle <= 0) { s.elde = 1; ver('top', h); }
      if (p.feykAra) p.feykAra--; if (p.feyk) p.feyk--;
      if (p.kalkis) { if (--p.kalkis == 0) firlat(h); }
      else if (p.sakli && s.elde && s.potaBos && (!p.feyk || cabuk[h]) && s.sure > 0) { p.sakli = p.feyk = 0; p.kalkis = p.kalkT = cabuk[h] ? kalkSure(h) : p.qb || kalkSure(h); p.sx = p.qx; p.sy = p.qy; p.cek = 0; ver('kalkis', h); }
    }
    for (const t of s.top) if (t.c) { topAdim(t); topAdim(t); if (t.yas > 2.6 || abs(t.x) > YARI + 3) { kacti(t); t.c = 0; } }
    if (s.faz == 'oyun' && s.sure <= 0 && !p.kalkis && !(s.son && canliTop()) && !sansTop()) hucumBitti(); else if (s.faz == 'bekle' && !canliTop()) karar();
  }
  const sansTop = () => { for (const t of s.top) if (t.c && !t.bitik && t.sans) return true; return false; };
  const canliBu = h => { for (const t of s.top) if (t.c && !t.bitik && t.sahip == h) return true; return false; };
  function hareket() {
    for (let i = 0; i < 2; i++) {
      const p = s.o[i], k = K[i], sav = i != s.hucum && s.faz != 'bitti'; let hd = p.hedef, v = k.kosu;
      if (sav && savunmaVar()) { const a = s.o[s.hucum], en = abs(s.pota.hx - a.hedef) - KURAL.potaPay, d = p.aralik < en || !s.potaBos ? p.aralik : en; hd = a.hedef + a.yon * d; if (abs(hd - p.x) < 1.4) v = k.sav; }
      if (p.hal == 1) v *= .35; else if (p.hal == 2 || p.kalkis) v = 0;
      p.vx = cl((hd - p.x) * 11, -v, v); p.x += p.vx * DT;
      if (p.hal == 1 && p.gec > 0) p.gec--; else if (p.hal == 1) { p.y += p.vy * DT; p.vy -= KURAL.zipG * DT; if (p.y <= 0) { p.y = 0; p.vy = 0; const bos = !p.sutGordu && !p.bloklu; if (sav && savunmaVar()) { p.hal = 2; p.dus = ((p.bloklu ? .06 * TIK : bos ? KURAL.bosDus + KURAL.yorgun * (p.bosZip < 3 ? p.bosZip : 3) : KURAL.iyiDus) * k.dus * topar[i]) | 0; if (bos) p.bosZip++; else p.bosZip = 0; ver('dustu', i, bos); } else p.hal = 0; } }
      else if (p.hal == 2 && --p.dus <= 0) p.hal = p.yat = 0;
    }
  }
  baslat(); s.gecis = KURAL.ilkGecis; s.potaBos = 1; yerles(); s.pota.x = s.pota.hx; s.pota.y = s.pota.hy; for (const p of s.o) p.x = p.hedef;
  return {s, kayit, girdi, adim, kur: {tohum, kit: [...kit], ilk, kalkAz: [...kalkAz], cabuk: [...cabuk], dar: [...dar], topar: [...topar], gelis: [...gelis], surum: SURUM}, kalk: p => K[p].kalk, kalkSure, erken, cikis: p => ({x: cikisX(p), y: cikisY(p)}), savunmaVar,
    al: () => JSON.stringify([s, kuyruk, kayit.length]),
    koy(a) { const [d, q, n] = JSON.parse(a); derin(s, d); kuyruk.length = 0; kuyruk.push(...q); kayit.length = n; },
    ozet: () => karma(JSON.stringify(s))};
}
function derin(a, b) { for (const k in b) if (b[k] && typeof b[k] == 'object') derin(a[k], b[k]); else a[k] = b[k]; }
/** Yazının kısa parmak izi: iki tarafın durumu aynı mı diye bakılır */
export function karma(y) { let h = 0x811c9dc5; for (let i = 0; i < y.length; i++) h = imul(h ^ y.charCodeAt(i), 0x01000193); return (h >>> 0).toString(16).padStart(8, '0'); }
/** Maçı tohum ve girdilerden yeniden oynatır; bitene kadar (en çok "enCok" tik) */
export function tekrarla(kur, kayit, enCok = 120 * 200, ek = {}) { const m = createKural({...kur, ...ek}); for (const g of kayit) m.girdi(g); while (m.s.faz != 'bitti' && m.s.t < enCok) m.adim(); return m; }
