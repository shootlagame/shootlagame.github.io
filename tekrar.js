/* Haftanın sahası: her takvim haftasında (pazartesi 00.00, Türkiye saati) herkese aynı dizi, aynı karakter, aynı saha.
   Ağ yok; oyuncunun o haftaki en iyisi telefonda durur. İleride çevrim içi sıralamaya gönderilecek kayıt liderKaydi() ile alınır.

   haftaNo(ms)            hafta numarası (tam sayı)       haftaTanimi(h)   {tur: 'hafta', hafta, tohum, kar, saha}
   haftaAdi(h)            '28 Aralık - 3 Ocak'            haftaKalan(ms)   'Son gün' | '3 gün kaldı'
   haftaEnIyi(h)          {puan, basket, deneme, kod} ya da null
   haftaBitti(h, o)       oyunu işler; o: {puan, basket, kod}. {yeni, onceki, puan} döner. Hafta oyun sürerken değişirse başladığı haftaya yazılır
   liderKaydi(h)          {surum, hafta, tohum, kar, saha, puan, basket, kod} | null. kod çizelgeyi taşır; kesin denetim sunucunun işidir

   Telefonun saati değiştirilerek başka haftanın sahası önceden oynanabilir: sıralama kurulursa haftayı sunucu saati belirlemeli. */
import {kaydet} from './sekme.js';
import {t, ham} from './dil.js';
import {karistir, TOHUM_EN} from './dizi.js';
import {KARLAR, SAHALAR} from './kod.js';
const DEPO = 'shootladeneme-hafta', GUN = 864e5, SAAT3 = 3 * 36e5, PZT = 4 * GUN, HAFTA = 7 * GUN;   // 1970-01-05 pazartesi
export const HAFTA_SURUM = 2, sayiKar = 6, sayiSaha = 4;      // sonradan eklenen karakter ve sahalar geçmiş haftaları değiştirmesin diye sabit
export const haftaNo = (ms = Date.now()) => Math.floor((ms + SAAT3 - PZT) / HAFTA);
export function haftaTanimi(h = haftaNo()) { const i = ((h * 7) % 24 + 24) % 24; return {tur: 'hafta', hafta: h, tohum: karistir(h, 0x4a7a + HAFTA_SURUM) % TOHUM_EN, kar: KARLAR[i % sayiKar], saha: SAHALAR[i / sayiKar | 0]}; }
export function haftaAdi(h = haftaNo()) { const a = new Date(h * HAFTA + PZT), b = new Date(h * HAFTA + PZT + 6 * GUN), g = d => t('takvim.gunAy', {gun: d.getUTCDate(), ay: ham('takvim.aylar')[d.getUTCMonth()]}); return `${g(a)} - ${g(b)}`; }
export function haftaKalan(ms = Date.now()) { const g = Math.floor(((haftaNo(ms) + 1) * HAFTA + PZT - SAAT3 - ms) / GUN); return g < 1 ? t('takvim.sonGun') : t('takvim.gunKaldi', {n: g}); }

const sayi = v => Number.isFinite(+v) && +v >= 0 ? Math.floor(+v) : 0;
function oku() {
  let v = {}; try { v = JSON.parse(localStorage.getItem(DEPO)) || {}; } catch {}
  const l = {}; try { for (const [h, k] of Object.entries(v.haftalar || {}).slice(-20)) if (/^\d{1,6}$/.test(h) && k && sayi(k.puan) <= 4095) l[h] = {puan: sayi(k.puan), basket: sayi(k.basket), deneme: sayi(k.deneme), kod: /^m-[0-9A-Za-z]{18,240}$/.test(k.kod) ? k.kod : ''}; } catch {}
  return l;
}
const L = oku();
function yaz() { const s = Object.keys(L).map(Number).sort((a, b) => a - b); while (s.length > 12) delete L[s.shift()]; kaydet(DEPO, JSON.stringify({v: 1, haftalar: L})); }
export const haftaEnIyi = (h = haftaNo()) => L[h]?.puan ? L[h] : null;
export function haftaBitti(h, o) {
  const k = L[h] ||= {puan: 0, basket: 0, deneme: 0, kod: ''}, onceki = k.puan, yeni = o.puan > onceki; k.deneme++;
  if (yeni) { k.puan = o.puan; k.basket = o.basket; k.kod = o.kod || ''; } yaz(); return {yeni, onceki, puan: k.puan};
}
export function liderKaydi(h = haftaNo()) { const k = haftaEnIyi(h); if (!k) return null; const {tohum, kar, saha} = haftaTanimi(h); return {surum: HAFTA_SURUM, hafta: h, tohum, kar, saha, puan: k.puan, basket: k.basket, kod: k.kod}; }
