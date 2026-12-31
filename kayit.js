/* Kalıcı ilerleme: rekor, yıldızlar, açılanlar, görevler. Her şey bu telefonda durur, ağa çıkmaz.
   Depo kapalıysa oyun yine çalışır, yalnız kapatınca unutur. */
import {KARAKTERLER} from './karakter.js';
import {SAHALAR} from './saha.js';
import {haftaNo} from './tekrar.js';
import {t, yaziBagla} from './dil.js';
import {kaydet} from './sekme.js';
const REKOR = 'shootladeneme', DEPO = 'shootladeneme-ilerleme';  // REKOR eski sürümün anahtarıdır, aynen okunur
/** Deneme sürümü: her şey açık (karakter, saha, forma, top, iz, desen, kolluk, rakip, bütün düğmeler). Kayıtlı ilerlemeye dokunmaz; oyunculara açılırken false yap.
    Soran yerler: karAcik, sahaAcik, ozellik (burada), F.sahip (forma-kayit.js) */
export const DENEME = true;
const oku = k => { try { return localStorage.getItem(k); } catch { return null; } };
const yazDepo = kaydet;
const sayi = (v, b = 0) => Number.isFinite(+v) && +v >= 0 ? Math.floor(+v) : b;

/* tek: bir oyun içinde yapılmalı, oyun başında sıfırlanır. Yazısı sözlükte 'gorev.<kimlik>', not: true ise bir de 'gorev.<kimlik>Not' */
export const GOREV = {
  temiz:  {hedef: [5, 8, 12], odul: [3, 3, 5], not: true},
  seri:   {hedef: [4, 6, 9], odul: [3, 4, 5], tek: true},
  yildiz: {hedef: [2, 4, 6], odul: [2, 3, 4]},
  son:    {hedef: [1, 2, 3], odul: [3, 5, 6]},
  super:  {hedef: [2, 4, 6], odul: [2, 3, 4]},
  uzak:   {hedef: [3, 6, 10], odul: [3, 3, 5]},
  basket: {hedef: [10, 14, 20], odul: [3, 4, 6], tek: true},
  pano:   {hedef: [2, 4, 7], odul: [2, 3, 4]},
  saat:   {hedef: [1, 3, 5], odul: [2, 3, 4]},
  puan:   {hedef: [40, 80, 120], odul: [3, 4, 6], tek: true},
};
/** Oyun kipleri; K.kip en son oynanan */
export const KIPLER = yaziBagla({}, {ana: 'kip.ana.ad', mac: 'kip.mac.ad', hafta: 'kip.hafta.ad', cilgin: 'kip.cilgin.ad', serbest: 'kip.serbest.ad'});
/** Sahalar yalnız görünüştür; ayrı kuralları yalnız haftanın sahasında ve eski meydan kodlarında geçerlidir */
/* K.cilgin: Çılgın kurallar'ın kendi rekoru. K.kartlar: kartı en az bir kez görülmüş kurallar (cilgin.js) */
export const KURALLAR = yaziBagla({}, {sokak: 'kural.sokak', plaj: 'kural.plaj', cati: 'kural.cati', ay: 'kural.ay', kapadokya: 'kural.sokak', lunapark: 'kural.sokak', kar: 'kural.sokak'});
/** Haftalık görev: haftada bir, her hafta sıradaki. Ödülü elmas */
const HAFTALIK = [['basket', 150, 'gorev.haftaBasket'], ['temiz', 50, 'gorev.haftaTemiz'], ['uzak', 25, 'gorev.haftaUzak'], ['super', 25, 'gorev.haftaSuper']];
export const HAFTALIK_ELMAS = 5;
/** Yeni oyuncuya özellikler teker teker açılır: kaç oyun bitince görünür */
/* KARAR (kullanıcı): bütün modlar ve sayfalar baştan açık; yalnız karakter, saha ve eşya kilitlidir. Sayı: kaç oyun sonra açılır */
export const ESIK = {gorev: 0, dukkan: 0, hediye: 0, kip: 0, rank: 0, meydan: 0};
const SIRA = Object.keys(GOREV), icinde = (o, k) => typeof k == 'string' && Object.prototype.hasOwnProperty.call(o, k);

function yukle() {
  let v = {}; try { v = JSON.parse(oku(DEPO)) || {}; } catch {}
  try { return topla(v); } catch { return topla({}); }      // tanınmayan kayıt oyunu kilitlemesin; rekor ayrı anahtarda, yine okunur
}
function topla(v) {
  const acik = Array.isArray(v.acik) ? [...new Set(v.acik.filter(k => icinde(KARAKTERLER, k)))] : []; if (!acik.includes('yedi')) acik.unshift('yedi');
  const K = {rekor: sayi(oku(REKOR)), cilgin: sayi(v.cilgin), yildiz: sayi(v.yildiz), acik, toplam: sayi(v.toplam), oyun: sayi(v.oyun), kademe: {}, gorev: [], sira: sayi(v.sira),
    kar: (DENEME ? icinde(KARAKTERLER, v.kar) : acik.includes(v.kar)) ? v.kar : 'yedi', saha: 'sokak', ses: v.ses !== false, titresim: v.titresim !== false, ogrendi: v.ogrendi === true, ders: Array.isArray(v.ders) ? [...new Set(v.ders.filter(x => typeof x == 'string' && x.length < 12))].slice(0, 20) : [],
    tanit: Array.isArray(v.tanit) ? [...new Set(v.tanit.filter(x => icinde(KIPLER, x)))] : [],   // ilk kez açılırken anlatılmış kipler
    sahaOz: v.sahaOz === true,      // oyuncu sahayı kendi seçti: deneme sürümünde kendiliğinden değişmez
    kartlar: Array.isArray(v.kartlar) ? [...new Set(v.kartlar.filter(x => typeof x == 'string' && x.length < 12))].slice(0, 40) : [],
    kip: icinde(KIPLER, v.kip) ? v.kip : 'ana', gorulen: Array.isArray(v.gorulen) ? v.gorulen.filter(x => icinde(ESIK, x)) : Object.keys(ESIK).filter(x => ESIK[x] <= sayi(v.oyun)),
    sahalar: [], hafta: {no: sayi(v.hafta?.no), n: sayi(v.hafta?.n), al: v.hafta?.al === true}};
  // eskiden sahalar toplam basketle açılırdı: o kayıtta açılmış olan açık kalır. Artık yalnız alınanlar listeye girer
  K.sahalar = SAHALAR.filter(s => s.id != 'sokak' && (Array.isArray(v.sahalar) ? v.sahalar.includes(s.id) : K.toplam >= s.kilit)).map(s => s.id);
  const s = SAHALAR.find(s => s.id == v.saha); if (s && (DENEME || K.sahalar.includes(s.id))) K.saha = s.id;
  for (const k of SIRA) K.kademe[k] = Math.min(2, sayi(v.kademe?.[k]));
  if (Array.isArray(v.gorev)) for (const g of v.gorev) if (g && icinde(GOREV, g.id) && !K.gorev.some(x => x.id == g.id) && K.gorev.length < 3) K.gorev.push({id: g.id, n: Math.min(sayi(g.n), GOREV[g.id].hedef[K.kademe[g.id]] - 1)});
  return K;
}
export const K = yukle();
export function yaz() { yazDepo(REKOR, K.rekor); yazDepo(DEPO, JSON.stringify({ders: K.ders, tanit: K.tanit, sahaOz: K.sahaOz, yildiz: K.yildiz, acik: K.acik, toplam: K.toplam, oyun: K.oyun, kademe: K.kademe, gorev: K.gorev, sira: K.sira, kar: K.kar, saha: K.saha, ses: K.ses, titresim: K.titresim, ogrendi: K.ogrendi, kip: K.kip, gorulen: K.gorulen, sahalar: K.sahalar, hafta: K.hafta, cilgin: K.cilgin, kartlar: K.kartlar})); }
function yeniGorev() { for (let i = 0; i < SIRA.length; i++) { const id = SIRA[K.sira++ % SIRA.length]; if (!K.gorev.some(g => g.id == id)) return {id, n: 0}; } }
while (K.gorev.length < 3) K.gorev.push(yeniGorev());

export const gorevHedef = g => GOREV[g.id].hedef[K.kademe[g.id]], gorevOdul = g => GOREV[g.id].odul[K.kademe[g.id]], gorevYazi = g => t('gorev.' + g.id, {n: gorevHedef(g)}), gorevNot = g => GOREV[g.id].not ? t(`gorev.${g.id}Not`) : '';
/** Oyun başında bir oyunluk görevler sıfırlanır */
export function gorevBasla() { for (const g of K.gorev) if (GOREV[g.id].tek) g.n = 0; }
/** Oyunda olan biteni göreve işler. tek görevlerde n o oyundaki toplam, ötekilerde eklenen. haber(g, bitti, odul) */
export function gorevIsle(id, n, haber) {
  for (let i = 0; i < 3; i++) { const g = K.gorev[i]; if (g.id != id) continue; const tek = GOREV[id].tek, h = gorevHedef(g), eski = g.n;
    g.n = Math.min(h, tek ? Math.max(g.n, n) : g.n + n); if (g.n == eski) return;
    if (g.n < h) { haber?.(`${gorevYazi(g)}`, g.n, h, 0, tek); return; }
    const o = gorevOdul(g), y = gorevYazi(g); K.yildiz += o; K.kademe[id] = Math.min(2, K.kademe[id] + 1); K.gorev[i] = yeniGorev(); haber?.(y, h, h, o, tek); return; }
}

/** Bu haftanın görevi: {id, yaz, n, hedef, al}. Saat geri alınırsa eski hafta geri gelmez */
export function haftalik() {
  const no = haftaNo(); if (no > K.hafta.no) K.hafta = {no, n: 0, al: false};
  const [id, hedef, yazi] = HAFTALIK[K.hafta.no % HAFTALIK.length]; return {id, yaz: t(yazi, {n: hedef}), n: Math.min(hedef, K.hafta.n), hedef, al: K.hafta.al};
}
/** Oyunda olanı haftalık göreve ekler; bu dokunuşta bittiyse ödülü (elmas) döner */
export function haftalikIsle(id) { const h = haftalik(); if (h.id != id || h.al) return 0; if (++K.hafta.n < h.hedef) return 0; K.hafta.al = true; return HAFTALIK_ELMAS; }

/** Oyun sonu yıldızı: her oyuna beş, çok baskete biraz fazla, yeni rekora iki fazla */
export const oyunYildizi = (basket, rekor) => (basket ? 5 : 0) + Math.min(3, Math.floor(basket / 12)) + (rekor ? 2 : 0);
export const ozellik = ad => DENEME || K.oyun >= ESIK[ad];
/** Kırmızı nokta: yalnız en son açılan özellikte, dokununca gider. Hepsi birden yanarsa hiçbiri seçilmez */
const enYeni = () => Object.keys(ESIK).filter(a => a != 'hediye' && ESIK[a] <= K.oyun).pop();
export const yeniMi = ad => !DENEME && ad == enYeni() && !K.gorulen.includes(ad);
export function goruldu(ad) { if (DENEME || K.gorulen.includes(ad) || !ozellik(ad)) return; K.gorulen.push(ad); yaz(); }
export const gercekAcik = {kar: id => K.acik.includes(id), saha: id => id == 'sokak' || K.sahalar.includes(id)};
export const karSira = Object.keys(KARAKTERLER);
export const karAcik = id => DENEME || K.acik.includes(id);
export const sahaAcik = id => DENEME || gercekAcik.saha(id);
/** Alınan saha listeye girer; parasını forma-kayit.js öder */
export function sahaAc(id) { if (gercekAcik.saha(id)) return false; K.sahalar.push(id); yaz(); return true; }
export function karAc(id) { const f = KARAKTERLER[id].fiyat; if (K.acik.includes(id) || K.yildiz < f) return false; K.yildiz -= f; K.acik.push(id); K.kar = id; yaz(); return true; }
/** Kapalı karakterlerden ilki: hepsi aynı fiyat, oyuncu istediğini açar */
export const siradaki = () => karSira.find(k => !karAcik(k));
