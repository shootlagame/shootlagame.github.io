/* Forma: eşya tabloları ve takım (kit) nesnesi. Ekran, three.js, depo bilmez; node'da da çalışır.

   TAKIM  düz nesne, her alanı metin ya da sayı; JSON'a ve kısa metne çevrilir:
     {no: null | 0..99, ad: '', f, f2, s, a, b, d, t, k, n, p, r}
     no  numara (null: karakterin kendi numarası)      ad  en çok 10 harf, yazıldığı gibi
     f forma  f2 şerit ve desen  s şort  a ayakkabı  b bant: RENK kimliği, '' ise karakterin kendi rengi
     d DESEN   t TOP   k KUYRUK (topun izi)   n FILE   p KUTLAMA   r KOLLUK kimliği

     takimTemizle(nesne) -> takım     tanınmayan her şey varsayılana döner; dışarıdan gelen takımı HEP bundan geçirin
     takimYaz(takım) -> 'A…'          14..25 karakter, bağlantıya olduğu gibi konur (harf, rakam, - ve _)
     takimOku(metin) -> takım | null  bozuk ya da yeni sürüm metin null döner
     adTemizle(metin) -> ad           Türkçe harfler; İ -> i, şapkalı harfler düz harfe iner

   EŞYA   {kod, nadir, al, ...}
     kod   metinde yazılan sayı: ASLA değiştirmeyin, yeni eşyaya yeni sayı verin (0..63)
     ad    dil sözlüğünden (en alttaki yaziBagla)
     nadir 0 sıradan, 1 nadir, 2 destansı, 3 efsane
     al    0 baştan açık | ['yildiz', n] | ['elmas', n] | ['basarim', rank-veri.js BASARIMLAR kimliği] | ['sezon', rank] */

import {t as yaz, yaziBagla} from './dil.js';
export const NADIR = [{renk: '#b9a9c4'}, {renk: '#4fb7ea'}, {renk: '#b57bf0'}, {renk: '#ffb21e'}];

/* Renkler bir kez açılır, her parçada kullanılır. parlak: metal gibi ışık bandı */
export const RENK = {
  kirmizi:  {kod: 1, hex: 0xe8394a, nadir: 0, al: 0},
  mavi:     {kod: 2, hex: 0x3d7be0, nadir: 0, al: 0},
  yesil:    {kod: 3, hex: 0x35b56a, nadir: 0, al: 0},
  sari:     {kod: 4, hex: 0xffc44d, nadir: 0, al: 0},
  mor:      {kod: 5, hex: 0x7a3f98, nadir: 0, al: 0},
  krem:     {kod: 6, hex: 0xfff3dc, nadir: 0, al: 0},
  turuncu:  {kod: 7, hex: 0xff7a2c, nadir: 0, al: ['yildiz', 20]},
  turkuaz:  {kod: 8, hex: 0x1fb5ad, nadir: 0, al: ['yildiz', 20]},
  pembe:    {kod: 9, hex: 0xff7f9f, nadir: 0, al: ['yildiz', 20]},
  gok:      {kod: 10, hex: 0x86d0fa, nadir: 0, al: ['yildiz', 25]},
  bordo:    {kod: 11, hex: 0xa3234a, nadir: 1, al: ['yildiz', 35]},
  lacivert: {kod: 12, hex: 0x34459f, nadir: 1, al: ['yildiz', 35]},
  duman:    {kod: 13, hex: 0x5d5788, nadir: 1, al: ['yildiz', 40]},
  lavanta:  {kod: 14, hex: 0xb9a2ff, nadir: 1, al: ['yildiz', 45]},
  nane:     {kod: 15, hex: 0xa0f0cc, nadir: 1, al: ['yildiz', 45]},
  limon:    {kod: 16, hex: 0xd4ff3a, nadir: 2, al: ['yildiz', 70]},
  fusya:    {kod: 17, hex: 0xff3fa8, nadir: 2, al: ['yildiz', 70]},
  gumus:    {kod: 18, hex: 0xc4cfe6, nadir: 2, al: ['yildiz', 100], parlak: 1},
  safak:    {kod: 20, hex: 0xff6f61, nadir: 3, al: ['basarim', 'gunluk-28'], parlak: 1},   // günlük ödülün 28. günü
  altin:    {kod: 19, hex: 0xffb514, nadir: 3, al: ['basarim', 'seri-10'], parlak: 1},
};
export const DESEN = {
  duz:      {kod: 0, nadir: 0, al: 0},
  cizgili:  {kod: 1, nadir: 0, al: 0},
  bant:     {kod: 2, nadir: 0, al: ['yildiz', 30]},
  capraz:   {kod: 3, nadir: 0, al: ['yildiz', 40]},
  damali:   {kod: 4, nadir: 1, al: ['yildiz', 60]},
  yildizli: {kod: 5, nadir: 1, al: ['yildiz', 80]},
  degrade:  {kod: 6, nadir: 1, al: ['yildiz', 90]},
  simsek:   {kod: 7, nadir: 2, al: ['yildiz', 140]},
  retro:    {kod: 8, nadir: 1, al: ['basarim', 'basket-250']},
  alev:     {kod: 9, nadir: 2, al: ['basarim', 'puan-300']},
};
export const TOP = {
  klasik:   {kod: 0, nadir: 0, al: 0},
  sampiyon: {kod: 1, nadir: 0, al: ['elmas', 20]},
  sut:      {kod: 2, nadir: 0, al: ['elmas', 20]},
  karpuz:   {kod: 3, nadir: 1, al: ['elmas', 30]},
  pizza:    {kod: 4, nadir: 1, al: ['elmas', 35]},
  yildizli: {kod: 12, nadir: 1, al: ['elmas', 45]},   // seri yaptıkça yıldızları parlar
  seker:    {kod: 5, nadir: 1, al: ['elmas', 35]},
  buz:      {kod: 6, nadir: 2, al: ['elmas', 60]},
  gece:     {kod: 7, nadir: 2, al: ['elmas', 100]},
  disko:    {kod: 8, nadir: 3, al: ['elmas', 150]},
  lav:      {kod: 9, nadir: 2, al: ['basarim', 'son-10']},
  gezegen:  {kod: 10, nadir: 2, al: ['basarim', 'gezgin']},
  altin:    {kod: 11, nadir: 3, al: ['basarim', 'kadro']},
};
/* Kuyruk: sekil parçacık biçimi, ara iki tane arası sn, boy [en az, en çok], omur sn, vy yükselme, g düşme, don dönme, sal sarmal genişliği */
export const KUYRUK = {
  klasik:   {kod: 0, nadir: 0, al: 0, renk: ['#ffc93c', '#ff7a1c']},
  duman:    {kod: 1, nadir: 0, al: ['elmas', 15], sekil: 'daire', renk: ['#f4eefc', '#cfc3e6', '#ffffff'], ara: .03, boy: [.13, .24], omur: .5, vy: 1, g: 0, don: 0, sal: 0, buyu: 1},
  kar:      {kod: 2, nadir: 0, al: ['elmas', 20], sekil: 'kar', renk: ['#ffffff', '#c9ecff'], ara: .032, boy: [.12, .19], omur: .75, vy: -.2, g: 1.2, don: 2, sal: 0},
  yildiz:   {kod: 3, nadir: 1, al: ['elmas', 30], sekil: 'yildiz', renk: ['#ffe27a', '#ffc44d', '#fff6d0'], ara: .034, boy: [.12, .21], omur: .55, vy: .4, g: 3, don: 5, sal: 0},
  baloncuk: {kod: 4, nadir: 1, al: ['elmas', 30], sekil: 'halka', renk: ['#8fe3f0', '#ffffff', '#ffb3d6'], ara: .036, boy: [.1, .2], omur: .7, vy: 1.6, g: -1, don: 0, sal: 0},
  kalp:     {kod: 5, nadir: 1, al: ['elmas', 40], sekil: 'kalp', renk: ['#ff5f8d', '#ff9ac0', '#e8394a'], ara: .04, boy: [.13, .2], omur: .6, vy: .8, g: 0, don: 0, sal: 0},
  gokkusagi: {kod: 6, nadir: 2, al: ['elmas', 60], sekil: 'daire', renk: ['#ff4b5c', '#ff9a3c', '#ffe14d', '#4fd67a', '#4fb7ea', '#a77bf0'], ara: .012, boy: [.11, .11], omur: .42, vy: 0, g: 0, don: 0, serit: 1, sal: 0},
  simsek:   {kod: 7, nadir: 2, al: ['elmas', 60], sekil: 'simsek', renk: ['#fff27a', '#8ff6ff', '#ffffff'], ara: .032, boy: [.17, .27], omur: .3, vy: 0, g: 0, don: 0, sal: 0},
  neon:     {kod: 8, nadir: 2, al: ['basarim', 'uzak-100'], sekil: 'daire', renk: ['#35f2ff', '#ff4fc0'], ara: .008, boy: [.075, .075], omur: .5, vy: 0, g: 0, don: 0, sal: .24},
};
export const FILE = {
  klasik:   {kod: 0, nadir: 0, al: 0, renk: ['#fffaf0']},
  iki:      {kod: 1, nadir: 0, al: ['elmas', 15], renk: ['#ff4b5c', '#ffffff', '#3d7be0']},
  seker:    {kod: 2, nadir: 0, al: ['elmas', 20], renk: ['#ffb3d6', '#c9b4ff', '#a8ecff']},
  zincir:   {kod: 3, nadir: 1, al: ['elmas', 35], renk: ['#dfe6f5'], zincir: 1},
  neon:     {kod: 4, nadir: 1, al: ['elmas', 40], renk: ['#35f2ff', '#ff4fc0']},
  gokkusagi: {kod: 5, nadir: 2, al: ['elmas', 60], renk: ['#ff4b5c', '#ff9a3c', '#ffe14d', '#4fd67a', '#4fb7ea', '#a77bf0']},
  altin:    {kod: 6, nadir: 3, al: ['basarim', 'temiz-150'], renk: ['#ffd23f', '#ffb21e', '#fff0a8'], zincir: 1},
};
/* Kutlama: basket anındaki patlama. tur: sac saçılır, halka çember çember açılır, yagmur yukarıdan iner */
export const KUTLAMA = {
  klasik:   {kod: 0, nadir: 0, al: 0, renk: ['#ffc44d', '#23a39b', '#ff6f8f', '#fff3dc', '#4f97ea']},
  konfeti:  {kod: 1, nadir: 0, al: ['elmas', 20], tur: 'yagmur', sekil: 'kare', renk: ['#ff5a36', '#ffc44d', '#22a6a1', '#ff6f8f', '#ffffff', '#a77bf0'], n: 26, boy: [.09, .15], omur: 1.15, g: 5},
  yildiz:   {kod: 2, nadir: 1, al: ['elmas', 30], tur: 'sac', sekil: 'yildiz', renk: ['#ffe27a', '#ffb21e', '#fff6d0'], n: 20, boy: [.13, .26], omur: .95, g: 8},
  kalp:     {kod: 3, nadir: 1, al: ['elmas', 50], tur: 'sac', sekil: 'kalp', renk: ['#ff5f8d', '#ff9ac0', '#e8394a'], n: 18, boy: [.15, .28], omur: 1.05, g: -1.5},
  baloncuk: {kod: 4, nadir: 1, al: ['elmas', 50], tur: 'sac', sekil: 'halka', renk: ['#8fe3f0', '#ffffff', '#ffb3d6'], n: 20, boy: [.12, .3], omur: 1.05, g: -2.5},
  simsek:   {kod: 5, nadir: 2, al: ['elmas', 100], tur: 'halka', sekil: 'simsek', renk: ['#fff27a', '#8ff6ff', '#ffffff'], n: 18, boy: [.26, .44], omur: .6, g: 0},
  fisek:    {kod: 6, nadir: 3, al: ['elmas', 150], tur: 'halka', sekil: 'daire', renk: ['#ff4fc0', '#35f2ff', '#ffe14d'], n: 42, boy: [.09, .15], omur: .95, g: 2.5, kat: 3},
  para:     {kod: 7, nadir: 3, al: ['basarim', 'super-40'], tur: 'yagmur', sekil: 'para', renk: ['#ffd23f', '#ffb21e', '#fff0a8'], n: 24, boy: [.13, .19], omur: 1.15, g: 8},
};

/* Kolluk: üst koldaki arma. rank: rank-arma.js'teki kimlik; sezon sonunda rank.js verir */
export const KOLLUK = {
  oto: {kod: 0, nadir: 0, al: 0}, yok: {kod: 1, nadir: 0, al: 0},
  ...Object.fromEntries(['', 'mac-'].flatMap((m, j) => [['bronz', 0], ['gumus', 1], ['altin', 2], ['platin', 2], ['yildiz', 3], ['efsane', 3]].map(([id, nadir], i) => [m + id, {kod: 2 + j * 6 + i, nadir, rank: id, mac: !!m, al: ['sezon', id]}]))),
};
/* Sahalar da eşyadır: yalnız görünüş, fizik hepsinde aynı. Takımın parçası değildir (bağlantı koduna girmez), bu yüzden TURLER'de durmaz.
   Aldıkları kayit.js'te K.sahalar listesinde. not: karttaki tek satır */
export const SAHA = {
  sokak: {nadir: 0, al: 0}, plaj: {nadir: 1, al: ['elmas', 250]},
  cati: {nadir: 2, al: ['elmas', 300]}, ay: {nadir: 3, al: ['elmas', 400]},
  kapadokya: {nadir: 3, al: ['elmas', 400]}, lunapark: {nadir: 2, al: ['elmas', 350]}, kar: {nadir: 2, al: ['elmas', 300]},
};
/* Bedava elmas AZDIR (karar, plan 18): düzenli oyuncu haftada 20-25. Oyun ya da basket başına elmas yok. Kaynaklar: başlangıç hediyesi, günlük ödülün
   7. günü (gunluk.js), haftalık görev (kayit.js), rank ve başarımlar bir kez, sezon ödülü (rank-veri.js). Ölçü: deneme/ekonomi.js
   KARAR (kullanıcı): yıldızla karakterler, forma renkleri ve desenler; elmasla sahalar, toplar ve efektler (iz, file, kutlama). Başarımla gelenler ayrı */
export const ELMAS = {baslangic: 30};

export const TURLER = {renk: RENK, desen: DESEN, top: TOP, kuyruk: KUYRUK, file: FILE, kutlama: KUTLAMA, kolluk: KOLLUK};
/* adlar o anki dilin sözlüğünden: esya.<tür>.<kimlik>, nadir.n<sıra>, saha.<kimlik> */
NADIR.forEach((n, i) => yaziBagla(n, {ad: 'nadir.n' + i})); for (const id in SAHA) yaziBagla(SAHA[id], {ad: `saha.${id}.ad`, not: `saha.${id}.not`});
for (const t in TURLER) for (const id in TURLER[t]) { const e = TURLER[t][id]; if (!e.rank) yaziBagla(e, {ad: `esya.${t}.${id}`}); else Object.defineProperty(e, 'ad', {enumerable: true, get: () => { const ad = yaz(`rank.${e.rank}.ad`); return e.mac ? yaz('esya.kolluk.mac', {ad}) : ad; }}); }
/** Takım alanı -> eşya türü */
export const ALAN = {f: 'renk', f2: 'renk', s: 'renk', a: 'renk', b: 'renk', d: 'desen', t: 'top', k: 'kuyruk', n: 'file', p: 'kutlama', r: 'kolluk'};
const ALANLAR = Object.keys(ALAN), var_ = (o, k) => typeof k == 'string' && Object.prototype.hasOwnProperty.call(o, k);
const bas = {f: '', f2: '', s: '', a: '', b: '', d: 'duz', t: 'klasik', k: 'klasik', n: 'klasik', p: 'klasik', r: 'oto'};
export const bosTakim = () => ({no: null, ad: '', ...bas});

/* ---------- ad ---------- */
/* dil: muaf (oyuncunun yazabildiği harfler) */ const HARF = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZçğıöşüÇĞÖŞÜ ', DUZ = {'İ': 'i', 'ß': 's', 'â': 'a', 'î': 'i', 'û': 'u', 'Â': 'A', 'Î': 'I', 'Û': 'U'};
export const AD_EN = 10;
/** yazarken: true ise sondaki boşluk kalır ki iki kelime yazılabilsin */
export function adTemizle(m, yazarken = false) {
  let s = ''; for (let h of String(m ?? '').normalize('NFC')) { h = DUZ[h] || h; if (!HARF.includes(h)) h = h.normalize('NFD')[0]; if (!HARF.includes(h) || h == ' ' && (!s || s.endsWith(' '))) continue; s += h; if (s.length == AD_EN) break; }
  return yazarken ? s : s.trimEnd();
}

/* ---------- takım ---------- */
export function takimTemizle(o) {
  const t = bosTakim(); if (!o || typeof o != 'object') return t;
  if (Number.isInteger(o.no) && o.no >= 0 && o.no <= 99) t.no = o.no; t.ad = typeof o.ad == 'string' ? adTemizle(o.ad) : '';
  for (const k of ALANLAR) if (var_(TURLER[ALAN[k]], o[k])) t[k] = o[k]; return t;
}
const S64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_', KODDAN = {};
for (const [t, o] of Object.entries(TURLER)) { KODDAN[t] = {}; for (const k in o) { if (KODDAN[t][o[k].kod]) throw Error('ayni kod: ' + t + ' ' + k); KODDAN[t][o[k].kod] = k; } }
const ozet = s => { let h = 7; for (const c of s) h = h * 31 + c.charCodeAt(0) & 0xffff; return S64[h & 63]; };
/** 'A' + numara(2) + on bir eşya + ad + denetim harfi. Renkte 0: karakterin kendi rengi */
export function takimYaz(o) {
  const t = takimTemizle(o), n = t.no == null ? 0 : t.no + 1; let s = 'A' + S64[n >> 6] + S64[n & 63];
  for (const k of ALANLAR) s += S64[TURLER[ALAN[k]][t[k]]?.kod ?? 0]; for (const h of t.ad) s += S64[HARF.indexOf(h)]; return s + ozet(s);
}
export function takimOku(s) {
  if (typeof s != 'string' || s.length < 15 || s.length > 15 + AD_EN || s[0] != 'A' || ozet(s.slice(0, -1)) != s.at(-1)) return null;
  const d = [...s.slice(1, -1)].map(c => S64.indexOf(c)); if (d.includes(-1)) return null; const n = d[0] * 64 + d[1], t = {no: n ? n - 1 : null, ad: d.slice(13).map(i => HARF[i]).join('')};
  ALANLAR.forEach((k, i) => { t[k] = KODDAN[ALAN[k]][d[i + 2]] ?? ''; }); return takimTemizle(t);
}

/* ---------- renk hesapları ---------- */
/** Karakterin uzaktan görünen rengi: Nine'de hırka, Dino'da tulum, ötekilerde forma */
export const anaAlan = kar => kar == 'nine' || kar == 'dino' ? 'f2' : 'f';
export const css = n => '#' + n.toString(16).padStart(6, '0');
const dogru = v => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4;
/** Göze görünen parlaklık 0..1 */
export const parlaklik = n => .2126 * dogru(n >> 16) + .7152 * dogru(n >> 8 & 255) + .0722 * dogru(n & 255);
/** İki rengin karşıtlığı 1..21 */
export const karsitlik = (a, b) => { const x = parlaklik(a), y = parlaklik(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
export const karistir = (a, b, k) => { let r = 0; for (const i of [16, 8, 0]) r |= Math.round((a >> i & 255) * (1 - k) + (b >> i & 255) * k) << i; return r; };
/** Renk algı uzaklığı (kabaca): aynı parlaklıkta ayrı renkler de ayrı sayılsın */
export const uzaklik = (a, b) => { const d = [16, 8, 0].map(i => (a >> i & 255) - (b >> i & 255)); return Math.hypot(d[0] * .55, d[1] * .77, d[2] * .33); };
/** Desen rengi formaya çok yakınsa seçilecek kadar açar ya da koyultur */
export const ayir = (zemin, renk) => uzaklik(zemin, renk) >= 34 ? renk : karistir(zemin, parlaklik(zemin) > .3 ? 0x1b0f2b : 0xffffff, .3);
const YAZI = [0xfff3dc, 0x1b0f2b, 0xffd23f];
/** Numara rengi: altındaki bütün renklere karşı en okunaklısı; ikisi de okunuyorsa formaya yakışan krem öne geçer. Dönen: [yazı, kenar] */
export function yaziRengi(...zemin) { let en = 0, r = YAZI[0]; for (const y of YAZI) { const k = Math.min(...zemin.map(z => karsitlik(z, y))) * (y == YAZI[0] ? 1.6 : y == YAZI[2] ? .8 : 1); if (k > en) { en = k; r = y; } } return [r, r == YAZI[1] ? 0xfff3dc : 0x1b0f2b]; }
