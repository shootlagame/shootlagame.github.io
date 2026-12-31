/* Rank sayıları ve tabloları. Denge ayarı yalnız burada yapılır; mantık rank.js'te.
   Hedefler Yedi + Sokak + dik telefon içindir. Başka karakter ya da geniş ekran CARPAN ile çevrilir:
     hedef' = hedef * k * (hedef / 200) ** u        [k, u]: ortalama güçlük ve ustalıkla değişimi
   CARPAN'ı yenilemek: node deneme/kalibre.js 200 390 844 a.json; node deneme/kalibre.js 160 844 390 b.json; node deneme/kalibre-ozet.js a.json b.json */

import {t, ham, yaziBagla} from './dil.js';

/** Sıra önemli. ad dil sözlüğünden: rank.<kimlik>.ad */
export const RANKLAR = [
  {id: 'mahalle', hedef: [15, 22, 30], kayip: .25},
  {id: 'bronz', hedef: [39, 48, 59], kayip: .5},
  {id: 'gumus', hedef: [71, 83, 97], kayip: .75},
  {id: 'altin', hedef: [112, 129, 148], kayip: 1},
  {id: 'platin', hedef: [168, 192, 218], kayip: 1},
  {id: 'yildiz', hedef: [265, 310, 365], kayip: 1},
  {id: 'efsane', hedef: [420], kayip: 1},       // basamaksız; hedef puanla büyür
];
for (const r of RANKLAR) yaziBagla(r, {ad: `rank.${r.id}.ad`});
export const AYAR = {
  kazanc: [18, 40], kazancTam: 2,       // hedefi tam tutturmak .. kazancTam katını yapmak
  kayip: [6, 18], kayipTam: .3,         // hedefin hemen altı .. hedefin kayipTam katı ve altı
  terfiGalibiyet: 2, terfiKayip: 2,     // üç maçlık terfi
  terfiSonrasi: 65,                     // terfiyi kaçırınca kalınan puan
  dusunce: 75,                          // düşünce alt basamakta başlanan puan
  tasima: 40,                           // basamak atlarken taşınan en çok puan
  koruma: 3,                            // yeni ana rankta düşmeden önce affedilen kayıp
  taban: 3,                             // Bronz 3: bir kez gelen altına inmez
  efsaneBuyume: 800,                    // Efsane hedefi = hedef * (1 + puan / efsaneBuyume)
  yarimSayilir: 3,                      // bu kadar basketten önce bırakılan oyun rankı etkilemez
  sezonEnAz: 5,                         // sezon ödülü için gereken oyun
  mac: {kazanc: 22, kayip: 16, egim: 2.5, enAz: 8, enCok: 38, fark: 6},
};
/** Karakter güçlüğü ve geniş ekran (sahaların fiziği aynı, çarpanı yok). deneme/kalibre-ozet.js üretir */
export const CARPAN = {
  kar: {yedi: [1, 0], kule: [0.75, -0.26], firtina: [0.95, -0.11], keskin: [0.96, -0.15], nine: [0.99, 0.06], robo: [0.72, -0.17], dino: [0.93, 0.05], zuzu: [0.9, -0.11], maske: [0.96, 0]},
  genis: [.39, .33],
};
/** Sezon sonunda ulaşılan en yüksek ranka göre. Yalnız görünüş ve elmas; güç yok */
export const SEZON_ODUL = {mahalle: {elmas: 0}, bronz: {elmas: 10}, gumus: {elmas: 20}, altin: {elmas: 30}, platin: {elmas: 45}, yildiz: {elmas: 70}, efsane: {elmas: 100}};
/** Ödül kolluğunun kimliği: tek kişilik 'kolluk-altin', karşılaşma 'kolluk-mac-altin'. Dokusu: rank-arma.js kollukCanvas */
export const kollukId = (merdiven, rank) => rank == 'mahalle' ? null : `kolluk-${merdiven == 'mac' ? 'mac-' : ''}${rank}`;

/** Oyunun TEK başarım listesi. id kalıcıdır; forma.js'teki eşyalar açılma koşulu olarak bu kimlikleri kullanır.
    say(t): sayaçlardan ilerleme; t = {basket, temiz, uzak, son, super, gunluk, oyun, puan, enSeri, enSon, enPuan, kar, saha, rank, macG, macO, sezon}
    Elmas azdır ve bir kez verilir (plan 18): rank atlama 5-20, ötekiler küçük.
    elmas ve / ya da esya: 'tür.kimlik' (forma.js TURLER) kazanılınca verilir.  mac: karşılaşma açılana kadar listede görünmez */
const B = (id, hedef, say, odul = {}) => ({id, hedef, say, elmas: 0, ...odul, get ad() { return t(`basarim.${id}.ad`); }, get metin() { return t(`basarim.${id}.metin`, {n: hedef}); }});
export const BASARIMLAR = [
  B('basket-1', 1,    t => t.basket, {elmas: 1}),
  B('basket-100', 100,  t => t.basket, {elmas: 2}),
  B('basket-250', 250,  t => t.basket, {esya: 'desen.retro'}),
  B('basket-500', 500,  t => t.basket, {elmas: 4}),
  B('basket-2000', 2000, t => t.basket, {elmas: 10}),
  B('seri-5', 5,    t => t.enSeri, {elmas: 1}),
  B('seri-10', 10,   t => t.enSeri, {esya: 'renk.altin'}),
  B('seri-25', 25,   t => t.enSeri, {elmas: 5}),
  B('son-1', 1,    t => t.son, {elmas: 1}),
  B('son-3', 3,    t => t.enSon, {elmas: 3}),
  B('son-10', 10,   t => t.son, {esya: 'top.lav'}),
  B('temiz-50', 50,   t => t.temiz, {elmas: 2}),
  B('temiz-150', 150,  t => t.temiz, {esya: 'file.altin'}),
  B('uzak-100', 100,  t => t.uzak, {esya: 'kuyruk.neon'}),
  B('puan-100', 100,  t => t.enPuan, {elmas: 1}),
  B('puan-300', 300,  t => t.enPuan, {esya: 'desen.alev'}),
  B('super-40', 40,   t => t.super, {esya: 'kutlama.para'}),
  B('oyun-100', 100,  t => t.oyun, {elmas: 5}),
  B('kadro', 6, t => Object.keys(t.kar).length, {esya: 'top.altin'}),
  B('gezgin', 4,   t => Object.keys(t.saha).length, {esya: 'top.gezegen'}),
  B('gunluk-28', 28,   t => t.gunluk, {esya: 'renk.safak'}),
  B('sezon-3', 3,    t => t.sezon, {elmas: 5}),
  B('rank-bronz', 1,    t => +(t.rank >= 1), {elmas: 5, rank: 'bronz'}),
  B('rank-gumus', 1,    t => +(t.rank >= 2), {elmas: 5, rank: 'gumus'}),
  B('rank-altin', 1,    t => +(t.rank >= 3), {elmas: 10, rank: 'altin'}),
  B('rank-platin', 1,    t => +(t.rank >= 4), {elmas: 10, rank: 'platin'}),
  B('rank-yildiz', 1,    t => +(t.rank >= 5), {elmas: 15, rank: 'yildiz'}),
  B('rank-efsane', 1,    t => +(t.rank >= 6), {elmas: 20, rank: 'efsane'}),
  B('mac-1', 1,    t => t.macG, {elmas: 1, mac: true}),
  B('mac-25', 25,   t => t.macG, {elmas: 5, mac: true}),
];
/** Ayın adı, 0..11 */
export const ayAd = i => ham('takvim.aylar')[i];
