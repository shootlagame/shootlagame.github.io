/* Meydan okuma kodu: oyunu kısa bir yazıya çevirir ve geri okur. Ekran bilmez; Node'da da çalışır.

   kodla(o)   -> 'm-...'             o: {tohum, kar, saha, cilgin (sahanın kendi kuralları mı), ad, no, renk:[govde, serit, yazi], olay:[[sn, puan], ...], sure, karsi: {ad, puan} | null}
   kisaKod(o) -> 'XXXX-XXXX-XXXX'    ad ve çizelge yok, yalnız saha ile hedef puan: telefonda okunabilsin diye
   coz(yazi)  -> sonuç ya da {hata: 'bos' | 'bozuk' | 'surum' | 'olmaz'}   yazi: kod, bağlantı ya da içinde kod geçen bütün bir ileti
     sonuç: {tur: 'uzun' | 'kisa', tohum, kar, saha, cilgin, puan, ad, no, renk, basket, sure, olay: [[sn, o ana kadarki puan], ...], karsi}

   UZUNLUK  çizelge EN harfe sığana kadar kabalaşır: önce süre adımı büyür, sonra basketler kümelenir. Toplam puan hiçbir zaman değişmez.
   GÜVEN    Gelen her şey yabancıdır: harf harf tablodan okunur, sınırlar dışında kalan ya da sağlaması tutmayan kod atılır. Sağlama yalnız
            yazım yanlışını yakalar; kod imzalı DEĞİLDİR. Uğraşan biri kurallara uyan sahte bir sonuç yazabilir. Sıralamaya ödül bağlanacaksa
            sonucu sunucu denetlemeli.
   LİSTELER KARLAR ile SAHALAR'a yalnız SONA ekleme yapılır: sıra numarası kodun içindedir.
            Saha 3 bittir: en çok 8 saha sığar, 7'si dolu. Dokuzuncusu SURUM'un artmasını ister. */
import {t as yaz, dil} from './dil.js';
export const SURUM = 2, EN = 196;
export const KARLAR = ['yedi', 'kule', 'firtina', 'keskin', 'nine', 'robo', 'dino', 'zuzu', 'maske'], SAHALAR = ['sokak', 'plaj', 'cati', 'ay', 'kapadokya', 'lunapark', 'kar'];
export const AD_EN = 10, PUAN_EN = 4095, BASKET_EN = 255;
const {min, max, round, floor, ceil} = Math;

/* ---------- ad ---------- */
/* dil: muaf (kodun harf tablosu; yalnız sona eklenir) */ const HARF = 'abcçdefgğhıijklmnoöpqrsştuüvwxyz0123456789 .-_';          // 46 harf, 6 bit
const KABA = ['amk', 'amq', 'amcik', 'aminakoy', 'orospu', 'orosbu', 'siktir', 'sikerim', 'sikis', 'yarrak', 'yarak', 'gotver', 'gavat', 'kahpe', 'pezevenk', 'ibne', 'kaltak', 'yavsak', 'serefsiz', 'pust', 'fuck', 'shit', 'bitch', 'nigger', 'nigga', 'hitler', 'porno', 'cunt', 'whore', 'penis', 'vajina'];
/* dil: muaf */ const TAM = ['am', 'got', 'sik', 'pic', 'oc', 'aq', 'mk', 'sikik', 'dick', 'nazi', 'sex', 'seks', 'ass', 'taşak', 'tasak', 'bok'];
/* dil: muaf */ const sade = s => [...s].map(c => ({ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u', 0: 'o', 1: 'i', 3: 'e', 4: 'a', 5: 's', 7: 't'})[c] ?? c).join('');
export function kabaMi(ad) { const a = sade(ad), b = a.replace(/[^a-z]/g, ''), c = b.replace(/(.)\1+/g, '$1'); return KABA.some(k => b.includes(k) || c.includes(k.replace(/(.)\1+/g, '$1'))) || TAM.includes(b) || a.split(/[^a-z]+/).some(p => TAM.includes(p)); }
/** Büyük küçük harf: Türkçede ı/I ayrı, öteki dillerde i/I. Adda Türkçeye özgü harf varsa hangi dilde olunursa olunsun Türkçe kural: "Işıl" bozulmasın */
/* dil: muaf */ const kucuk = m => dil() == 'tr' || /[ığşĞİŞ]/.test(m) ? m.toLocaleLowerCase('tr') : m.toLowerCase(), buyuk = c => dil() == 'tr' ? c == 'i' ? c : c.toLocaleUpperCase('tr') : c.toUpperCase();
/** Yazılanı izinli harflere indirir (küçük harf). Kaba sözse boş döner */
export function adTemizle(m) {
  let s = ''; for (const c of kucuk(String(m ?? '').slice(0, 60)).normalize('NFC')) { const d = HARF.includes(c) ? c : c.normalize('NFD')[0]; if (HARF.includes(d) && !(d == ' ' && (!s || s.endsWith(' ')))) s += d; if (s.length >= AD_EN) break; }
  s = s.trim(); return kabaMi(s) ? '' : s;
}
/** Ekranda: kelime başları büyük; Türkçede "i" büyütülmez (yazı tipinde noktalı büyük harf kullanılmıyor) */
export const adGoster = (ad, yoksa = yaz('meydan.rakibin')) => ad ? ad.replace(/(^|[ .\-_])(\S)/g, (_, a, b) => a + buyuk(b)) : yoksa;

/* ---------- akla yatkınlık: oyunun kurallarında en çok ne olabilir ----------
   Puan kuralı değişirse yalnız burası güncellenir. */
const kat = i => i >= 9 ? 4 : i >= 6 ? 3 : i >= 3 ? 2 : 1;            // i. baskette olabilecek en yüksek seri katı
const BASKET_PUAN = 5, TOP_KAT = 2;                                   // uzak 3 + temiz 2 (Nine) ya da uzak 3 + Keskin 1 + temiz 1; alev ya da 2× top
export const enCokPuan = n => { let p = 0; for (let i = 1; i <= n; i++) p += BASKET_PUAN * TOP_KAT * kat(i); return p; };
/** olay: [sn, o olaydaki puan, o ana kadarki basket]. Olamayacak bir gidiş varsa false */
export function makul(olay, sure, pay = 0) {
  if (!olay.length) return false; let top = 0, once = -pay, bOnce = 0;
  for (let i = 0; i < olay.length; i++) {
    const [t, p, b] = olay[i], n = b - bOnce; top += p;
    if (!(t >= 0) || p < 2 * n || p > enCokPuan(b) - enCokPuan(bOnce) || top > enCokPuan(b)) return false;
    if (t - once > 75 * n + pay) return false;                        // süre 40 sn'yi geçemez: basketsiz bu kadar durulmaz
    if (b > 3 + (t + pay) / .7) return false;                         // başından beri ortalama tempo
    for (let j = i - 1; j >= 0 && t - olay[j][0] < 8; j--) if (b - olay[j][2] > 3 + (t - olay[j][0] + 2 * pay) / .4) return false;   // kısa aralıkta tempo (Üçlü bir anda üç yazar)
    once = t; bOnce = b;
  }
  return top <= PUAN_EN && sure >= once - pay && sure - once <= 75 + pay;
}

/* ---------- bitler ---------- */
function yazici() { const b = []; return {b, yaz(v, n) { for (let i = n - 1; i >= 0; i--) b.push(floor(v / 2 ** i) & 1); }, eg(v, k) { const x = v + 2 ** k, n = 32 - Math.clz32(x); for (let i = 0; i < n - 1 - k; i++) b.push(1); b.push(0); this.yaz(x - 2 ** (n - 1), n - 1); }}; }
function okuyucu(b) {
  let i = 0; const o = {kalan: () => b.length - i, oku(n) { if (i + n > b.length) throw Error('kisa'); let v = 0; while (n--) v = v * 2 + b[i++]; return v; },
    eg(k) { let n = k; while (o.oku(1)) if (++n > 14) throw Error('buyuk'); return 2 ** n + o.oku(n) - 2 ** k; }}; return o;
}
function crc(b, n) { let c = 0xffff; for (const x of b) { c ^= x << 15; c = c & 0x8000 ? (c << 1 ^ 0x1021) & 0xffff : c << 1 & 0xffff; } return c >>> (16 - n); }
const A62 = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';
function b62(b) { let v = BigInt('0b1' + b.join('')), s = ''; const n = 62n; while (v) { s = A62[Number(v % n)] + s; v /= n; } return s; }
function b62Oku(s) { let v = 0n; for (const c of s) v = v * 62n + BigInt(A62.indexOf(c)); return [...v.toString(2)].slice(1).map(Number); }

/* ---------- uzun kod ---------- */
const BIRIM = [.2, .4, .8, 1.6], KUME = [1, 2, 4, 8], DENE = [[0, 0], [1, 0], [2, 0], [2, 1], [3, 1], [3, 2], [3, 3]];
const renkOku = r => { const m = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(r || ''); if (!m) return 0xfff; const h = m[1]; return h.length == 3 ? parseInt(h, 16) : [0, 2, 4].reduce((v, i) => v * 16 + round(parseInt(h.substr(i, 2), 16) / 17), 0); };
const adYaz = (w, ad) => { const s = adTemizle(ad); w.yaz(s.length, 4); for (const c of s) w.yaz(HARF.indexOf(c), 6); };
const adOku = r => { const n = r.oku(4); if (n > AD_EN) throw Error('ad'); let s = ''; while (n > s.length) { const c = HARF[r.oku(6)]; if (!c) throw Error('ad'); s += c; } return adTemizle(s); };
function dene(o, bi, ki) {
  const w = yazici(), k = KUME[ki], u = BIRIM[bi], N = o.olay.length;
  w.yaz(SURUM, 4); w.yaz(o.tohum, 28); w.yaz(KARLAR.indexOf(o.kar), 4); w.yaz(SAHALAR.indexOf(o.saha), 3); w.yaz(o.cilgin ? 1 : 0, 1); w.yaz(min(99, max(0, o.no | 0)), 7); for (let i = 0; i < 3; i++) w.yaz(renkOku(o.renk?.[i]), 12); adYaz(w, o.ad);
  w.yaz(o.karsi ? 1 : 0, 1); if (o.karsi) { w.yaz(min(PUAN_EN, o.karsi.puan), 12); adYaz(w, o.karsi.ad); }
  w.yaz(bi, 2); w.yaz(ki, 2); w.yaz(N, 8);
  let once = 0, p1 = 2, p2 = 4;
  for (let i = 0; i < N; i += k) {
    const son = min(N, i + k); let p = 0; for (let j = i; j < son; j++) p += o.olay[j][1];
    const t = max(once, round(o.olay[son - 1][0] / u)); w.eg(t - once, u < .3 ? 3 : 2); once = t;
    if (p == p1) w.yaz(0, 1); else if (p == p2) { w.yaz(2, 2); p2 = p1; p1 = p; } else { w.yaz(3, 2); w.eg(p - 1, 2 + ki); p2 = p1; p1 = p; }
  }
  w.eg(max(0, round(o.sure / u) - once), 3); w.yaz(crc(w.b, 16), 16); return 'm-' + b62(w.b);
}
export function kodla(o) {
  if (!KARLAR.includes(o.kar) || !SAHALAR.includes(o.saha) || !o.olay?.length || o.olay.length > BASKET_EN) return '';
  for (const [b, k] of DENE) { const s = dene(o, b, k); if (s.length <= EN) return s; } return '';
}
function uzunCoz(s) {
  const b = b62Oku(s); if (b.length < 100) return {hata: 'bozuk'};
  if (crc(b.slice(0, -16), 16) != b.slice(-16).reduce((v, x) => v * 2 + x, 0)) return {hata: 'bozuk'};
  try {
    const r = okuyucu(b.slice(0, -16)); if (r.oku(4) != SURUM) return {hata: 'surum'};
    const tohum = r.oku(28), kar = KARLAR[r.oku(4)], saha = SAHALAR[r.oku(3)], cilgin = r.oku(1) == 1, no = r.oku(7), renk = [0, 0, 0].map(() => '#' + r.oku(12).toString(16).padStart(3, '0')); if (!kar || !saha) return {hata: 'surum'}; if (no > 99) return {hata: 'bozuk'};
    const ad = adOku(r), karsi = r.oku(1) ? {puan: r.oku(12), ad: adOku(r)} : null, u = BIRIM[r.oku(2)], ki = r.oku(2), k = KUME[ki], N = r.oku(8), ham = [], olay = []; let t = 0, p1 = 2, p2 = 4, puan = 0;
    for (let i = 0; i < N; i += k) {
      t += r.eg(u < .3 ? 3 : 2); let p = p1; if (r.oku(1)) { p = r.oku(1) ? r.eg(2 + ki) + 1 : p2; p2 = p1; p1 = p; }
      puan += p; ham.push([t * u, p, min(N, i + k)]); olay.push([+(t * u).toFixed(2), puan]);
    }
    const sure = +((t + r.eg(3)) * u).toFixed(2); if (r.kalan()) return {hata: 'bozuk'}; if (!makul(ham, sure, u)) return {hata: 'olmaz'};
    return {tur: 'uzun', tohum, kar, saha, cilgin, no, renk, ad, karsi, basket: N, sure, puan, olay};
  } catch { return {hata: 'bozuk'}; }
}

/* ---------- kısa kod: 60 bit, karışan harf yok ---------- */
const A32 = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';
export function kisaKod(o) {
  const w = yazici(); w.yaz(SURUM, 2); w.yaz(o.tohum, 28); w.yaz(KARLAR.indexOf(o.kar), 4); w.yaz(SAHALAR.indexOf(o.saha), 3); w.yaz(o.cilgin ? 1 : 0, 1); w.yaz(min(PUAN_EN, o.puan), 12); w.yaz(crc(w.b, 10), 10);
  let s = ''; for (let i = 0; i < 60; i += 5) s += A32[parseInt(w.b.slice(i, i + 5).join(''), 2)]; return s.replace(/(.{4})(?=.)/g, '$1-');
}
function kisaCoz(s) {
  const b = []; for (const c of s) { const v = A32.indexOf(c); for (let i = 4; i >= 0; i--) b.push(v >> i & 1); }
  const r = okuyucu(b), surum = r.oku(2), tohum = r.oku(28), kar = KARLAR[r.oku(4)], saha = SAHALAR[r.oku(3)], cilgin = r.oku(1) == 1, puan = r.oku(12); if (crc(b.slice(0, 50), 10) != r.oku(10)) return {hata: 'bozuk'};
  if (surum != SURUM || !kar || !saha) return {hata: 'surum'}; if (puan < 2 || puan > enCokPuan(BASKET_EN)) return {hata: 'olmaz'};
  return {tur: 'kisa', tohum, kar, saha, cilgin, puan, ad: '', no: 0, renk: ['#7a3f98', '#ffc44d', '#fff3dc'], basket: 0, sure: 0, olay: null, karsi: null};
}
export function coz(yazi) {
  const y = String(yazi ?? '').slice(0, 4000); if (!y.trim()) return {hata: 'bos'};
  let h = null; for (const m of [y, y.replace(/\s+/g, '')]) { const e = /(?:^|[^0-9A-Za-z])m-([0-9A-Za-z]{18,240})(?![0-9A-Za-z])/.exec(m) || /m-([0-9A-Za-z]{18,240})(?![0-9A-Za-z])/.exec(m); if (e) { const c = uzunCoz(e[1]); if (!c.hata) return c; h ||= c; } }
  if (h) return h;
  const k = /(?:^|[^0-9A-Za-z])([0-9A-Za-z]{4})[-– ]?([0-9A-Za-z]{4})[-– ]?([0-9A-Za-z]{4})(?![0-9A-Za-z])/g; let e;
  while ((e = k.exec(y))) { const s = (e[1] + e[2] + e[3]).toUpperCase().replace(/O/g, '0').replace(/[IL]/g, '1'); if (![...s].every(c => A32.includes(c))) continue; const c = kisaCoz(s); if (!c.hata) return c; h ||= c; }
  return h || {hata: 'bozuk'};
}
