/* Son Saniye: kurallar, akış ve girdi. Çizim sahne.js'te, fizik fizik.js'te, yazılar arayuz.js'te, kalıcı ilerleme kayit.js'te. */
import {KARAKTERLER, SAVUNMACILAR, createKarakter} from './karakter.js';
import {SAHALAR, ODUL_R, SIMGE} from './saha.js';
import {cekisBoyu, cekisYolu, potaBoy, topAdim, yayEgimi, enAzHiz, cl, mix, rnd, TOP, PX, H} from './fizik.js';
import {efektKur} from './efekt.js';
import {yaziKur, yaziHazirla, yaziGoster, yaziSil} from './yazi.js';
import {ekranBoyu} from './klavye.js';
import {R, scene, D, potaP, pota, toplar, topM, saha, sahaKur, potaCiz, tane, tanelerCiz, temasCiz, nisanCiz, oduller, boyutla, isinAt, isinCiz, isinSil, kameraCiz, evKadraj, cizim, ekrana, derle, golgeKucult, ctx, fileM, pota2, pota2Ciz, nisanUstte} from './sahne.js';
import {formaKur} from './forma-bagla.js';
import {DENEME, karAcik, K, yaz, karSira, sahaAcik, karAc, gorevBasla, gorevIsle, oyunYildizi, gercekAcik, haftalikIsle, KIPLER, KURALLAR, ozellik} from './kayit.js';
import {ses, sesBaslat, sesDurdur, titre, ayar} from './ses.js';
import * as A from './arayuz.js';
import {ogreticiKur} from './ogretici.js';
import {zamanKur, PAY} from './zaman.js';
import {cilginKur} from './cilgin.js';
import {createMac} from './mac.js';
import {OLCUM, olcumKur, say as sayac} from './olcum.js';
import {MK} from './mac-kayit.js';
import {rankGuc} from './mac-rakip.js';
import {RANKLAR} from './rank-veri.js';
import {adGoster} from './kod.js';
import * as Rk from './rank.js';
import * as RE from './rank-ekran.js';
import {gunlukKur} from './gunluk.js';
import {F} from './forma-kayit.js';
import {TURLER, SAHA} from './forma.js';
import {topResim, kuyrukResim, desenResim, sirtDurus} from './forma-ciz.js';
import {Z, ORTAK, ortakMi, ortakKur} from './dizi.js';
import * as M from './meydan.js';
import {t as yazi, ondalik, dilHazir, dilDinle, dilSec} from './dil.js';
await dilHazir;                                       // sözlük gelmeden hiçbir yazı kurulmaz
const {sin, cos, abs, min, max, hypot, random, exp, sqrt, PI} = Math;
const SURE = 24, KALAN_EN = 24;                       // başlangıç süresi, birikebilecek en çok süre: saat hiçbir zaman 24'ü geçmez
/** Basketin kazandırdığı süre: her baskette azalır, oyun kendiliğinden biter. Çoğu oyun 60-75 sn sürsün diye ayarlı (deneme/dengeli.js) */
const EK = {ilk: 2.5, dus: .1, en: .3, temiz: .3}, EK_CILGIN = {ilk: 2.6, dus: .11, en: .3, temiz: .2};   // çılgında saat ödülü ve savunmacı yok (deneme/cilgin.js)
/** Havadaki ödüllerin kuralı. Saat herkese: 8. ve 16. baskette, +1,5 sn. Gerisi seri yapana: üst üste 4'te yıldız, 8'de iki kat puan. 6 saniye durur */
const ODUL = {seri: 4, saat: [8, 16], dur: 6, saatSn: 1.5};
/** Bu basketle kazanılan ödüller sıraya girer; yerles() birini havaya koyar */
function odulHak() { if (G.serbest) return; if (ODUL.saat.includes(G.basket)) G.borc.push('saat'); if (G.seri % ODUL.seri == 0) G.borc.push(G.seri / ODUL.seri % 2 ? 'yildiz' : 'ikiKat'); }
const SAV_BEN = 2.2, SAV_POTA = 1.1;                 // savunmacının oyuncuya ve potaya en az uzaklığı: siluetler üst üste binmesin
const BUYUK = 1.55, SERIL = .22, KALK = .35, GERI = .34, DONUK = 3;   // Zuzu'nun büyüttüğü çember (kat), savunmacının serilme ve kalkma süresi, Maske'nin topunun ele dönüşü, Çılgın kurallar'da Dino'nun süperi (orada savunmacı yok, saat durur) (sn)
const YELPAZE = .1;                                 // Üçlü'de yan topların açısı (radyan)

/* ---------- durum ----------
   hal: 'ev' ana sayfa, 'mac' karşılaşma (mac.js yürütür), 'hazir' ilk atış bekleniyor (süre durur), 'oyun', 'bitti' */
const G = {hal: 'ev', serbest: false, durdu: false, kalan: SURE, puan: 0, seri: 0, basket: 0, enSeri: 0, yildiz: 0, elmas: 0, havada: 0, sirt: false, sirtT: 0, top: null, bekle: 0, sars: 0, zaman: 0, cek: null, sonTik: 9, bitis: 0, duduk: false, sabit: false, hizli: false, oran: 0,
  guc: 0, sup: '', supT: 0, supTop: 1, alev: false, uclu: false, grup: 0, yerT: 0, odul: null, odulS: 0, odulT: 0, borc: [], sakli: null, rekor0: K.rekor, rekorOldu: false, umutsuz: 0, agir: 0};
let ben, evId = K.kar, S = KARAKTERLER[K.kar].oyun; const sav = [];
const hedef = {x: -4}, ekEv = {uz: 18, x: 0, y: 2}, ekHedef = {uz: 18, x: 0, y: 2}, EVBOY = {robo: 4, zuzu: 3.4};
let ev = 1;                                          // kameranın ana sayfa payı
const C = cilginKur({scene, toplar, pota, pota2, pota2Ciz, nisanUstte, tane, ses, ekrana, derle, cizim, isilti: k => saha.isikM?.material.color.setScalar(k), gorulen: K.kartlar, ben: () => ben, G, D, Z, hedef});   // Çılgın kurallar
const kat = () => G.seri >= 9 ? 4 : G.seri >= 6 ? 3 : G.seri >= 3 ? 2 : 1;
const soz = (m, x, y, tur, alt) => { if (!G.hizli) yaziGoster(m, ekrana(x, y), tur, alt, kat()); }, sureEki = n => { if (!G.hizli) A.sureEk(n); };
const efekt = efektKur({scene, pota, toplar, potaP, sus: () => G.hizli}), efO = {kat: 1, alev: false, nisan: false}; potaP.dis = true; yaziKur(A.$('sozler'));
const anaOyun = () => !G.serbest, rekorlu = () => anaOyun() && Z.tur == 'oyun', kipRekor = () => C.acik ? K.cilgin : K.rekor;   // meydan okuma ve haftanın sahası rekora ve ranka girmez: aynı dizi tekrar oynanabilir
ayar.ses = K.ses; ayar.titresim = K.titresim;

/* ---------- görevler ---------- */
function haber(ne, n, h, odul, tek) {
  if (odul) { G.yildiz += odul; if (!G.hizli) { ses.gorev(); A.bildir(yazi('gorev.tamam', {gorev: ne, n: odul}), true); } }
  else if (!tek && !G.hizli) A.bildir(`${ne} <b>${n}/${h}</b>`);
}
/** Çılgın kurallar'da ölçüsü değişen görevler (üç top, dev pota) o kipte sayılmaz */
const OLCULU = ['temiz', 'seri', 'puan', 'uzak'];
const gorev = (id, n) => {
  if (!anaOyun() || C.acik && OLCULU.includes(id)) return; gorevIsle(id, n, haber); if (id == 'super') Rk.say('super');
  const e = haftalikIsle(id); if (e) { F.elmasEkle(e); G.elmas += e; if (!G.hizli) { ses.ac(); A.bildir(yazi('gorev.haftaTamam', {n: e}), true); } }
};

/* ---------- sahanın kuralı ----------
   Sahalar satılan görünüşlerdir, o yüzden fizik her yerde aynıdır (Sokak'ınki). Kum, rüzgar, düşük yerçekimi yalnız Z.cilgin maçlarda. */
const ESINTI = () => .3;   // görünüşte bayrak hafif sallanır, topa dokunmaz
function kuralKur() {
  if (C.acik) { const s = saha, a = s.asil ||= {fizik: s.fizik, kural: s.kural, ruzgarAl: s.ruzgarAl}; s.fizik = ortam.fizik = C.fizik; s.kural = C.saha; if (a.ruzgarAl) s.ruzgarAl = () => C.fizik.r || .3; return; }
  const s = saha, a = s.asil ||= {fizik: s.fizik, kural: s.kural, ruzgarAl: s.ruzgarAl};
  s.fizik = Z.cilgin ? a.fizik : {yercekimi: 17, zipla: .7, yuvarlan: .86, get ruzgar() { return 0; }, set ruzgar(_) {}}; s.kural = Z.cilgin ? a.kural : {potaErken: 0, sureEk: 0, basketEk: 0, hizCarpan: 1};
  if (a.ruzgarAl) s.ruzgarAl = Z.cilgin ? a.ruzgarAl : ESINTI; ortam.fizik = s.fizik;
}

/* ---------- yerleşim ---------- */
/** Savunmacıya adil yer: tam zıplasa bile rahat bir yay (en çok 63 derece) üstünden geçsin. Öyle yer yoksa en iyisinde durur, daha alçak zıplar */
const YAY = [2, 1.8, 1.6];
function savYeri(d, ist) {
  const b = ben.birakma(), x0 = hedef.x + pota.yon * b.x, dx = abs(pota.hx - x0), dy = pota.hy - b.y, g = saha.fizik.yercekimi, enCok = S.hizMax * saha.kural.hizCarpan, zip = d.st.vz * d.st.vz / 4 / d.st.g * S.savZip;
  d.gez = D.oran < 1 ? min(d.st.gez, .25) : d.st.gez; let T = YAY[2]; for (const e of YAY) if (sqrt(g * dx * dx * (1 + e * e) / 2 / max(.01, dx * e - dy)) <= enCok) { T = e; break; }
  const E = (dx * T - dy) / dx / dx, yarim = .55 + d.gez, acikMi = X => { const f = x => x < 0 || x > dx ? 9 : x * T - x * x * E; return b.y - TOP - d.ust0 - zip + min(f(X - yarim), f(X + yarim)); };
  const ara = abs(pota.hx - hedef.x), az = SAV_BEN + d.gez, cok = max(az, ara - SAV_POTA); let en = az, enA = -9, yakin = 9, yer = -1;
  for (let k = 0; k <= 24; k++) { const X = mix(az, cok, k / 24), a = acikMi(X - b.x); if (a > enA) { enA = a; en = X; } if (a >= .12 && abs(X - ist) < yakin) { yakin = abs(X - ist); yer = X; } }
  d.kiyak = S.savZip * (yer < 0 ? cl((zip + enA - .12) / zip, .2, 1) : 1); return yer < 0 ? en : yer;
}
/** Dino serbest atışta: süperi dolunca karşısına bir savunmacı çıkar, pota da oynar; yoksa kükremenin göstereceği bir şey olmazdı */
const kukreDene = () => G.serbest && KARAKTERLER[ben.id].super.tur == 'kukre' && (G.guc >= 1 || G.sup == 'kukre');
/** Yeni yerler. ilk: açılıştaki kolay atış; sabit: yalnız ekran boyu değişti */
function yerles(ilk, sabit) {
  if (C.acik) { G.yerT = 0; C.yerles(ilk, sabit); for (const d of sav) { d.acik = false; d.hedef = (d.x < 0 ? -1 : 1) * (D.yari + 3.4); } return; }
  const dene = kukreDene(), n = G.serbest ? min(G.basket, 3) : G.basket, np = G.serbest ? 0 : n + saha.kural.potaErken, Y = D.yari, ust = min(D.boy - D.taban - D.ust - 3.1, 3.5 + n * .14, D.oran < 1 ? 7.2 : 5.1);
  if (sabit && !G.serbest && Z.uygun && ortakMi(D)) return; if (sabit) Z.uygun = false;   // ortak sahada adres çubuğu açılıp kapanınca pota kıpırdamaz
  Z.yer(G.basket); G.yerT = 0; if (!sabit) { pota.yon = Z.yon(G.basket, G.serbest ? 3 : 4); pota.t = Z.ar(0, 40); }
  const s = pota.yon, pay = PX + .55; pota.hx = s * (ilk || sabit ? Y - pay - .3 : Z.ar(Y * .42, Y - pay)); pota.hy = ilk ? 3.7 : sabit ? cl(pota.hy, 3, max(3.1, ust)) : Z.ar(3, max(3.2, ust));
  hedef.x = -s * (ilk ? Y * .28 : sabit ? Y * .5 : Z.ar(Y * .15, Y - .9)); if (abs(hedef.x - pota.hx) < (n >= 6 || dene ? 4.4 : 3.2)) hedef.x = -s * (Y - .9);
  pota.mx = np >= 10 ? min(.35 + np * .02, .9) * (D.oran < 1 ? .5 : 1) : 0; pota.my = np >= 4 ? min(.25 + np * .035, 1) : 0; pota.hz = 1 + min(np * .03, 1); if (dene) { pota.mx = .2; pota.my = .9; }
  // savunmacılar: 6. basketten sonra biri, geniş ekranda 18'den sonra ikisi; 12'den sonra iri ve yaylı da gelir
  const sayi = G.serbest ? +dene : n >= 18 && D.oran > 1 ? 2 : n >= 6 ? 1 : 0; let ilkS = -1, ikinciS = -1;
  if (sayi) { ilkS = n >= 12 && Z.r() < .5 ? 2 + (Z.r() * 2 | 0) : 0; if (ilkS >= sav.length) { ilkS = 0; Z.uygun = false; } if (sayi > 1 && sav.length > 1) ikinciS = ilkS == 1 ? 0 : 1; }
  for (let i = 0; i < sav.length; i++) { const d = sav[i], b = i == ilkS, k = i == ikinciS; d.kiyak = S.savZip; d.acik = b || k; d.hedef = d.acik ? mix(hedef.x, pota.hx, sayi == 2 ? (k ? .62 : .32) + S.savYer * .6 : Z.ar(.38, .52) + S.savYer) : (d.x < 0 ? -1 : 1) * (Y + 3.4); if (d.acik) { d.hedef = hedef.x + s * savYeri(d, abs(d.hedef - hedef.x)); } }
  if (!sabit) for (const d of sav) { d.eskiS = d.s; d.s = Z.r() * d.st.per; d.gecis = 1; }   // zıplama sırası da diziden; eskisinden yumuşak geçilir
  if (!sabit) odulKoy(ilk); else odulKaldir();
}

/* ---------- havadaki ödüller ---------- */
function odulKaldir() { if (G.odul) { G.odul.g.visible = false; G.odul = null; } }
/** Ödülü, potaya da giden daha dik bir yayın üstüne koyar: almak isteyen riskli atar */
function odulKoy(ilk) {
  odulKaldir(); if (ilk || G.serbest || !G.borc.length) return;
  const tur = G.borc[0], b = ben.birakma(), x0 = hedef.x + pota.yon * b.x, dx = pota.hx - x0, dy = pota.hy - b.y, g = saha.fizik.yercekimi, enCok = S.hizMax * saha.kural.hizCarpan, us = D.boy - D.taban - D.ust - .5;
  for (let i = 0; i < 12; i++) {
    const v = min(enCok, enAzHiz(dx, dy, g) * Z.ar(1.08, 1.26)), e = yayEgimi(dx, dy, v, g); if (!(e > 0)) continue;
    const vx = v / sqrt(1 + e * e), t = abs(dx) / vx * Z.ar(.3, .7), x = x0 + Math.sign(dx) * vx * t, y = b.y + vx * e * t - g * t * t / 2;
    const tavan = Z.uygun ? ORTAK.tavan : us - (D.oran < 1 || abs(x) * D.px < 235 ? 84 / D.px : .1);
    if (y > tavan || y < 3.2 || hypot(x - pota.hx, y - pota.hy) < 1.7 || abs(x) > D.yari - .5) continue;
    const o = oduller[tur]; o.g.position.set(x, y, 0); o.g.scale.setScalar(.01); o.g.visible = true; G.odul = o; G.odulS = 0; G.odulT = ODUL.dur; G.borc.shift(); return;
  }
}
function odulAl(t) {
  const o = G.odul, p = o.g.position; efekt.odul(p.x, p.y, o.renk); ses.odul(); titre(12);
  if (o.tur == 'yildiz') { K.yildiz++; G.yildiz++; G.havada++; soz(yazi('oyun.yildiz'), p.x, p.y + .4, 'odul'); gorev('yildiz', 1); }
  else if (o.tur == 'saat') { if (G.duduk) { G.duduk = false; G.kalan = 0; for (const o of toplar) if (o == t || t.grup && o.grup == t.grup) o.son = true; } G.kalan = min(KALAN_EN, G.kalan + ODUL.saatSn); soz(yazi('oyun.sn', {n: ondalik(ODUL.saatSn)}), p.x, p.y + .4, 'sure'); gorev('saat', 1); }
  else { t.kat = 2; t.m.material = topM.altin; soz(yazi('oyun.ikiKat'), p.x, p.y + .4, 'odul'); }
  odulKaldir();
}

/* ---------- toplar ---------- */
function bosTop() { let b = null; for (const t of toplar) { if (!t.canli) return t; if (!t.elde && (!b || t.yas > b.yas)) b = t; } return b; }
function topHazirla(t) { t.canli = true; t.elde = false; t.yas = 0; t.sayi = t.alt = t.olu = t.pano = t.blok = t.birak = t.son = t.tam = false; t.yan = 0; t.degdi = t.sekme = 0; t.alt2 = false; t.yk = t.yk2 = null; t.geri = 0; t.saat = 0; t.sans = false; t.r = C.topR; t.grup = 0; t.kat = 1; t.alev = false; t.zaman = S.topZaman; t.b = 0; t.uzak = 0; t.m.material = topM.duz; t.m.visible = true; return t; }
function yeniTop() { const t = topHazirla(bosTop()); t.elde = true; Zm.yeni(); t.m.scale.setScalar(.01); if (G.alev) t.m.material = topM.alev; G.top = t;
  t.p.copy(ben.elde); t.v.set(0, 0, 0); t.m.position.copy(t.p);          // ilk karede eski yerinde kalmasın: o anda bırakılırsa oradan uçardı
  const s = G.sakli; G.sakli = null; if (s) at(s.x, s.y); }
/** Mükemmel atış denemesi: zaman.js */
const Zm = zamanKur({scene, topR: TOP}); let tamSeri = 0, nisanV = null; const nisanBak = () => nisanGirer(nisanV, ben.elde);
/** Parmak bırakıldı: tam andaysa güç düzelir ve top işaretlenir */
/* Yeşil yalnız gerçekten girecek şutta yanar: hayalet top aynı fizikle, potanın ve savunmacıların az sonra olacağı yerlerle sonuna kadar uçurulur.
   İyi çekilmiş ama kıl payı şaşan güç (PAY) düzeltilir; bu, halkadan bağımsız her şutta geçerlidir. Dönen {x, y} atılacak hızdır, girmeyecekse null */
const hyP = {}, hyP2 = {}, hyT = {p: {x: 0, y: 0}, v: {x: 0, y: 0}}, hyV = {x: 0, y: 0}, HYO = {yer() {}, cember() {}, pano() {}, blok() { hyT.bitti = true; }, kacti() { hyT.bitti = true; }, sayi(t) { t.sayi = true; t.bitti = true; }}, hyO = {}, HY = 1 / 60;
function hayalet(vx, vy, p) {
  Object.assign(hyP, pota); Object.assign(hyO, ortam); hyO.pota = hyP; hyO.pota2 = C.iki ? Object.assign(hyP2, pota2) : null; hyO.olay = HYO; hyO.miknatis = G.sup == 'miknatis' ? .5 : S.miknatis; const t = hyT, a = 1 - exp(-HY * 9);
  t.p.x = p.x; t.p.y = p.y; t.v.x = vx; t.v.y = vy; t.don = t.yas = t.degdi = t.sayiT = 0; t.sayi = t.alt = t.olu = t.pano = t.blok = t.bitti = false; t.alev = G.alev; t.zaman = S.topZaman; t.kat = 1; t.yan = t.grup = t.sekme = 0; t.alt2 = false; t.yk = t.yk2 = null; t.r = C.topR;
  for (const d of sav) { d.y0 = d.y; d.c0 = d.com; d.x0 = d.x; d.yat0 = d.yat; }
  let kaldi = G.supT > 0 ? G.supT : 9; const boy = G.sup == 'buyuk' ? min(BUYUK, 2.5 / pota.k) : 1;       // süper top havadayken bitebilir
  for (let n = 0; n < 240 && !t.bitti; n++) {
    for (let i = 0; i < 4 && !t.bitti; i++) topAdim(t, H, hyO); if (!C.sek && t.v.y < 0 && t.p.y < (C.iki ? min(hyP.y, hyP2.y) : hyP.y) - 1) break; const kuk = G.sup == 'kukre' && kaldi > 0;
    if (!kuk) hyP.t += HY; kaldi -= HY; if (kaldi <= 0) hyO.miknatis = S.miknatis; hyP.b += ((kaldi > 0 ? boy : 1) - hyP.b) * (1 - exp(-HY * 10)); if (C.iki) { hyP2.b = hyP.b; hyP2.x += (hyP2.hx - hyP2.x) * a; hyP2.y += (hyP2.hy - hyP2.y) * a; } potaHedef(hyP, kaldi > 0 && G.sup == 'uzunkol'); hyP.x += (GH.x - hyP.x) * a; hyP.y += (GH.y - hyP.y) * a;
    for (let i = 0; i < sav.length; i++) { const d = sav[i], s = d.st; if (!d.acik) continue; const hx = d.hedef + sin(hyP.t * .9 + d.i * 2) * d.gez; d.yat = cl(d.yat + (kuk ? HY / SERIL : -HY / KALK), 0, 1); d.x += cl((hx - d.x) * s.takip, -s.hizMax, s.hizMax) * (1 - d.yat) * HY; const z = zipla(d, (d.s + (n + 1) * HY) % s.per); d.com = z.com * (1 - d.yat); d.y = z.y * (1 - d.yat); }
  }
  for (const d of sav) { d.y = d.y0; d.com = d.c0; d.x = d.x0; d.yat = d.yat0; }
  return t.sayi;
}
function nisanGirer(v, p) {
  if (!C.iki && v.x * (pota.x - p.x) <= 0 || v.y <= 0) return null; for (const d of sav) if (d.acik && d.gecis > 0) return null;      // savunmacı yer değiştiriyor: bir an sonra yeniden sorulur
  for (const o of PAY) { if (hayalet(v.x * o, v.y * o, p)) { hyV.x = v.x * o; hyV.y = v.y * o; return hyV; } } return null;
}
/** Yeşil halkanın ne olduğu ilk üç oyunda bir satırla söylenir */
const halkaDers = () => { const a = ['halka1', 'halka2', 'halka3'].find(x => !K.ders.includes(x)); if (a) { K.ders.push(a); yaz(); } return !!a; };
function birak(v) {
  const t = G.top, h = nisanGirer(v, t.p) || v, tam = h != v && Zm.tamMi(); if (tam) { Zm.parla(t.p.x, t.p.y); }
  if (at(h.x, h.y)) tamSeri = tam ? tamSeri + 1 : 0; else return; if (tam) { t.tam = true; titre(18); }
}
const IKILI = [-1, 1], BESLI = [-1, 1, -2, 2];
const kipAdi = () => G.serbest ? 'serbest' : Z.tur == 'oyun' ? 'ana' : Z.tur;
/** Eldeki topu atar */
function at(vx, vy) {
  const t = G.top; if (!t || G.durdu || G.duduk || G.hal == 'bitti' || G.hal == 'ev') return false;
  t.elde = false; t.saat = G.kalan; t.sans = G.sup == 'sans'; t.v.set(vx, vy, 0); t.don = -vx * .9; t.uzak = abs(t.p.x - (C.iki && (pota2.x - t.p.x) * vx > 0 ? pota2 : pota).x); t.m.scale.setScalar(t.r / TOP); G.top = null; G.bekle = S.bekle;
  if (G.alev) { G.alev = false; t.alev = true; t.kat = 2; superBitti(); }
  const uc = C.uc; if (G.uclu || uc) { const sup = G.uclu, ac = uc || YELPAZE; G.uclu = false; t.grup = ++G.grup; for (const k of sup && uc ? BESLI : IKILI) { const y = topHazirla(bosTop()), c = cos(k * ac), s = sin(k * ac); y.yan = k; y.p.copy(t.p); y.v.set(vx * c - vy * s, vx * s + vy * c, 0); y.don = t.don; y.uzak = t.uzak; y.grup = t.grup; y.m.scale.setScalar(y.r / TOP); y.m.position.copy(t.p); } if (sup) superBitti(); }
  if (G.hal == 'hazir') { sayac.basla(kipAdi(), ben.id, saha.id); G.hal = 'oyun'; A.ipucu(false); A.kipGiris(''); }
  efekt.at(t); if (!ben.zip) { ben.zip = 1; ben.vz = 3.6; } ses.at();   // havadayken yeniden sıçramaz
  return true;
}
/** Maske'nin ikinci şansı: kaçan top hemen ele döner, seri de giden süre de geri gelir */
function topDon(t) {
  t.geri = GERI; t.gx = t.p.x; t.gy = t.p.y; t.sans = false; G.kalan = max(G.kalan, t.saat); if (G.duduk) { G.duduk = false; G.kalan = max(G.kalan, 2); G.sonTik = 9; G.umutsuz = G.agir = 0; }
  if (!G.hizli) { ses.odul(); soz(yazi('oyun.birDaha'), cl(t.p.x, -D.yari + 1.4, D.yari - 1.4), max(2.4, t.p.y + .8), 'odul'); }
}
function donusAdim(t, dt) {
  t.geri -= dt; const u = cl(1 - t.geri / GERI, 0, 1), k = u * u * (3 - 2 * u); t.p.x = mix(t.gx, ben.elde.x, k); t.p.y = mix(t.gy, ben.elde.y, k) + sin(u * PI) * .9; t.v.set(0, 0, 0); if (!G.hizli) tane(t.p.x, t.p.y, -.2, rnd(-.4, .4), rnd(-.4, .4), 0, .16, .35, 0, random() < .5 ? '#ffd23f' : '#fff3dc');
  if (t.geri > 0) return; t.geri = 0; if (G.top || G.hal == 'bitti') { t.canli = false; t.m.visible = false; return; }
  topHazirla(t); t.elde = true; Zm.yeni(); t.b = 1; t.m.scale.setScalar(t.r / TOP); G.top = t; const s = G.sakli; G.sakli = null; if (s) at(s.x, s.y);
}
/** Aynı üçlüden hala uçan top; ikinci şans ona geçer ki yalnız sonuncusu ele dönsün */
function ucanKardes(t) { if (t.grup) for (const o of toplar) if (o != t && o.grup == t.grup && o.canli && !o.sayi && !o.olu) return o; return null; }
/** Aynı üçlüden başka top hala uçuyor mu / sayı oldu mu */
function kardes(t, ne) { if (t.grup) for (const o of toplar) if (o != t && o.grup == t.grup && (ne == 'sayi' ? o.sayi : o.canli && !o.sayi && !o.olu)) return true; return false; }

/* ---------- fiziğin haber verdikleri ---------- */
const olay = {
  yer(t, v) {
    const kum = saha.id == 'plaj'; (kum ? ses.kum : ses.yer)(cl(v / 12, .1, 1)); efekt.yer(t, v, saha.renk); if (C.sek) C.sekti(t, v);
  },
  cember(c, t) { if (C.iki) C.yakin(t.p.x); ses.cember(cl(c / 9, .15, 1)); pota.vur = min(.3, c * .025); efekt.cember(c); },
  pano(c, t) { if (C.iki) C.yakin(t.p.x); ses.pano(cl(c / 10, .2, 1)); pota.vur = min(.25, c * .02); efekt.pano(c); },
  blok(t, d) { efekt.blok(t, d); ses.blok(); titre(30); d.tepki('mutlu', .9); if (!t.sayi && !t.olu) { soz(yazi('oyun.blok'), t.p.x, t.p.y + 2.4, 'kotu'); if (!kardes(t)) ben.uzul(); olay.kacti(t); } },
  kacti(t) { t.olu = true; if (t.sans && G.hal == 'oyun' && !kardes(t, 'sayi')) { const o = ucanKardes(t); if (o) { o.sans = true; o.saat = t.saat; t.sans = false; } else topDon(t); return; } if (kardes(t) || kardes(t, 'sayi')) return; efekt.kacti(t, G.seri); if (G.seri >= 3 && !G.hizli) A.seriNot(yazi('oyun.seriBitti')); G.seri = 0; if (!G.hizli) { A.puanYaz(G.puan, 1); if (anaOyun() && !C.acik) A.seriTop(0); } },
  sayi(t) {
    if (C.iki) C.yakin(t.p.x); const ikincil = C.acik && kardes(t, 'sayi'), sekti = C.sek && t.sekme > 0; if (sekti) t.kat *= 2; if (C.acik && !ikincil) C.sayildi();
    t.sayi = true; t.sayiT = t.yas; t.olu = false; if (!ikincil) G.basket++; G.seri++; if (!C.acik) odulHak(); G.enSeri = max(G.enSeri, G.seri);
    const temiz = !t.degdi && !t.pano, uzak = t.uzak > D.yari * 1.12, temizEk = temiz && S.temizEk, k = kat(), p = ((uzak ? 3 + S.uzakEk : 2) + (temizEk ? +S.temizEk : 0) + (t.tam && G.serbest ? 1 : 0)) * k * t.kat, x = pota.x, y = pota.y;
    G.puan += p; Z.isle(p); saha.tepki(temiz ? 1 : .62 + .04 * min(G.seri, 9)); pota.fil = 1; pota.sal = cl(t.v.x * .06, -.3, .3); ses.file(); ses.basket(G.seri); titre(18); ben.sevin();
    const sonS = !G.serbest && (G.kalan <= 0 || t.son);
    if (sonS) { G.kalan = t.son ? 8 : 6; G.duduk = false; G.sonTik = 9; soz(yazi('oyun.sonSaniye'), 0, min(D.boy - D.taban - D.ust - 2.2, y + 2.6), 'son', `+${p}`); sureEki(6); ses.son(); titre([30, 40, 60]); }
    else if (!G.serbest && !ikincil) { const E = C.acik ? EK_CILGIN : EK, n = C.acik ? C.no * 3 + C.sayac - 3 : G.basket, ek = (max(n > 36 ? .1 : E.en, E.ilk - n * E.dus) + (temizEk && n <= 36 ? E.temiz : 0) + saha.kural.basketEk) * S.sureKat * (C.acik && C.kural.ek || 1); G.kalan = min(KALAN_EN, G.kalan + ek); sureEki(ek); }
    if (t.tam) soz(`+${p}`, x - pota.yon * .5, y + 2, 'tam', yazi('oyun.mukemmel') + (tamSeri > 1 ? ' ×' + tamSeri : ''));
    else if (!sonS) soz(`+${p}`, x - pota.yon * .5, y + 2, temizEk && k == 1 ? 'temiz' : 'puan', sekti ? yazi('cilgin.sekti') : uzak ? yazi('oyun.uzaktan') : temizEk ? yazi('oyun.tertemiz') : '');
    // eski rekor oyun sürerken geçildi: bir kez kutlanır. Son saniye basketinde ekran zaten dolu, köşede söylenir
    const rekorAn = !G.rekorOldu && G.rekor0 > 0 && (rekorlu() || C.acik) && G.puan > G.rekor0; if (rekorAn) { G.rekorOldu = true; if (!G.hizli) { if (sonS) A.bildir(yazi('son.yeniRekor'), true); else { soz(yazi('son.yeniRekor'), 0, min(D.boy - D.taban - D.ust - 2.2, y + 2.6), 'son', `+${p}`); ses.ac(); titre([20, 40, 60]); } } }
    efekt.sayi(t, {x, y, seri: G.seri, kat: k, temiz: temizEk, uzak, son: sonS || rekorAn, renk: saha.renk.kutlama});
    // süper dolar, seri uzadıkça daha hızlı
    if (!G.sup) { const e = G.guc; G.guc = min(1, G.guc + (.11 + .025 * min(G.seri, 6) + (t.tam ? .04 : 0)) * S.supHiz); if (e < 1 && G.guc == 1) { ses.dolu(); titre(15); } }
    if (anaOyun() && !ikincil) { K.toplam++; gorev('basket', G.basket); gorev('seri', G.seri); gorev('puan', G.puan); if (temiz) gorev('temiz', 1); if (uzak) gorev('uzak', 1); if (t.pano) gorev('pano', 1); if (sonS) gorev('son', 1); }
    if (anaOyun() && !ikincil) { Rk.basket(C.acik ? {oran: D.oran} : {puan: G.puan, seri: G.seri, son: sonS, temiz, uzak, oran: D.oran}); if (!G.hizli && rekorlu()) RE.hedefBak(G.puan); }
    K.ogrendi = true;
    if (kardes(t)) G.yerT = .3; else if (toplar.some(o => o != t && girebilir(o))) { if (!(G.yerT > 0)) G.yerT = .5; } else yerles(false);   // havada girecek bir top daha varsa pota onu bekler
    if (!G.hizli) { A.puanYaz(G.puan, kat(), true); if (anaOyun() && !C.acik) A.seriTop(G.seri); }
  }
};
const ortam = {pota, pota2: null, sav, fizik: null, miknatis: 0, olay};

/* ---------- süper güç: oyunu hiç durdurmaz ---------- */
function superBas() {
  if (G.hal == 'mac') return Mac.super();
  if (G.guc < 1 || G.sup || G.durdu || G.duduk || (G.hal != 'oyun' && G.hal != 'hazir')) return false;
  const s = KARAKTERLER[ben.id].super; G.sup = s.tur; const sn = C.acik && s.tur == 'kukre' ? DONUK : s.sure; G.supTop = sn || 1; G.supT = sn; G.guc = 0; superSes(s.tur); titre(s.tur == 'kukre' ? [60, 20, 90] : [20, 30, 20]); gorev('super', 1); ben.tepki(s.tur == 'kukre' ? 'kukre' : 'mutlu', .8);
  if (s.tur == 'alev') { G.alev = true; if (G.top) G.top.m.material = topM.alev; } if (s.tur == 'uclu') G.uclu = true;
  if (s.tur == 'sans') for (const t of toplar) if (t.canli && !t.elde && !t.olu && !t.sayi) t.sans = true;   // havadaki top da korunur
  superGor(s.tur, ben); if (saatDonuk()) soz(yazi('oyun.saatDondu'), ben.x, ben.boy * ben.olc + 1, 'sure'); return true;
}
const saatDonuk = () => C.acik && G.sup == 'kukre';
const superSes = tur => (ses[{kukre: 'kukre', buyuk: 'isin', sans: 'gong'}[tur]] || ses.super)();
/** Süperin ilk anı; karşılaşma da bunu kullanır. k: süperi yapan */
function superGor(tur, k) { if (G.hizli) return; if (tur == 'kukre') efekt.kukre(k.x + k.yon * .3, k.boy * .72, k.yon); else if (tur == 'buyuk') isinAt(); efekt.super(k.x, 1.5, {buyuk: '#7dfff0', sans: '#e2304a', kukre: '#ff9a2c'}[tur] || '#ffc44d'); }
function superBitti() { G.sup = ''; G.supT = 0; }

/* ---------- akış ---------- */
function basla(serbest = G.serbest) {
  if (G.hal == 'oyun' || G.hal == 'hazir') { kaydetOyun(); yaz(); if (anaOyun()) rankBirak(); }     // yarıda bırakılan oyunun rekoru da sayılır
  const evden = G.hal == 'ev'; A.notSil(); if (evden) { karKur(serbest ? evId : Z.kar || K.kar); A.evAc(false); A.panelKapat(); pota.gor = true; }
  if (Z.tur == 'cilgin' && !serbest) C.ac(); else C.kapat(ben);
  G.sirt = false; if (evden && G.sirtT > 0) ben.donus = 0; G.sirtT = 0; ben.durus(null); Object.assign(G, {hal: 'hazir', borc: [], serbest, durdu: false, kalan: serbest ? SURE : SURE + saha.kural.sureEk, puan: 0, seri: 0, basket: 0, enSeri: 0, yildiz: 0, elmas: 0, havada: 0, sonTik: 9, duduk: false, cek: null, guc: 0, sup: '', supT: 0, alev: false, uclu: false, bekle: 0, sakli: null, rekor0: kipRekor(), rekorOldu: false, umutsuz: 0, agir: 0}); potaDur(); oranTazele();
  efekt.temizle(); for (const t of toplar) { t.canli = t.elde = false; t.m.visible = false; } if (!sav.length) savEkle('mavi'); if (!serbest) gorevBasla(); kuralKur();
  Z.basla(); if (!serbest && !ortakMi(D)) Z.uygun = false; saha.ruzgarT = Z.ruzgar0; M.basladi(serbest);
  const rh = serbest ? 0 : Rk.oyunBasla({kar: ben.id, saha: saha.id, oran: D.oran, rankli: rekorlu(), benim: {kar: gercekAcik.kar(ben.id), saha: Z.cilgin || C.acik || gercekAcik.saha(saha.id)}});
  yerles(true); if (evden) { pota.x = pota.hx; pota.y = pota.hy; pota.don = .5; for (const d of sav) d.x = (d.i % 2 ? 1 : -1) * (D.yari + 5); } yeniTop();
  if (G.hizli) return; A.kipCip(C.acik || Z.tur == 'meydan' ? '' : serbest ? 'serbest' : Z.tur == 'hafta' ? 'hafta' : 'ana'); ders.basla(); RE.satirCiz(null); RE.hedefGoster(rh); A.sonAc(null); A.durPanel(false); A.bildirKapat(); A.ipucu(!serbest && !Z.cilgin && !C.acik); A.superKur(KARAKTERLER[ben.id]); A.puanYaz(0, 1); A.seriTop(serbest || C.acik ? -1 : 0); if (serbest) { A.serbestYaz(); tamSeri = 0; } const halkaNe = !serbest && K.ogrendi && rekorlu() && halkaDers(), giris = serbest ? 'serbest' : Z.tur == 'hafta' ? 'hafta' : rekorlu() ? 'ana' : ''; const yeniS = sahaYeni; sahaYeni = false; A.kipGiris(giris, () => yeniS ? yazi('genel.sahaAd', {saha: SAHA[K.saha].ad}) : giris == 'hafta' ? yazi('kip.hafta.ne') : giris == 'serbest' || halkaNe ? yazi('oyun.halka') : yazi('kip.ana.ne')); if (!giris && Z.cilgin) A.bildir(yazi('oyun.kural', {saha: SAHA[saha.id].ad, kural: KURALLAR[saha.id]}));
}
const rankG = () => ({puan: G.puan, basket: G.basket, seri: G.enSeri}), rankBirak = () => Rk.oyunBirak(rankG());
/** Süperlerin bıraktığı iz kalmasın: çember olağan boyda, savunmacılar ayakta */
function potaDur() { pota.b = 1; isinSil(); for (const d of sav) d.yat = 0; }
function kaydetOyun() { if (C.acik) K.cilgin = max(K.cilgin, G.puan); if (rekorlu() && G.puan > K.rekor) K.rekor = G.puan; }
function bitir() {
  sayac.bitti(kipAdi());
  G.hal = 'bitti'; G.bitis = performance.now(); G.cek = G.sakli = null; kaydetOyun(); const eski = G.rekor0, yeni = (rekorlu() || C.acik) && G.puan > eski, y = oyunYildizi(C.acik ? min(G.basket, 24) : G.basket, yeni && !C.acik && eski > 0); K.oyun++; K.yildiz += y; G.yildiz += y; odulKaldir();
  const rs = anaOyun() ? Rk.oyunBitti(rankG()) : null;
  if (G.hizli) return; yaz(); if (yeni && G.puan) ses.ac(); G.sirt = yeni && G.puan > 0 && !!F.aktif().ad; form.kollukTazele(); A.elGoster(false); A.bildirKapat();
  C.bitti(); if (M.bitti({puan: G.puan, basket: G.basket, yildiz: G.yildiz, elmas: G.elmas, kar: ben.id, saha: saha.id})) return;
  A.sonAc({puan: G.puan, yeni: yeni && G.puan > 0, rekor: kipRekor(), kip: C.acik ? 'cilgin' : '', basket: G.basket, enSeri: G.enSeri, yildiz: G.yildiz, elmas: G.elmas}); RE.satirCiz(rs);
}
function dur() { if (G.durdu || (G.hal != 'oyun' && G.hal != 'hazir')) return; G.durdu = true; G.cek = G.sakli = null; A.elGoster(false); A.durPanel(true); kaydetOyun(); yaz(); }
/** Belli bir diziyi oynatır. m: {tur: 'meydan' | 'hafta' | 'cilgin', tohum, kar, saha, cilgin?}. Karakter ve saha kapalı olsa da bu maçta açıktır */
function meydanBasla(m) {
  form.soy.kapat(); Mac.U.secKapat();   // davet dükkan ya da rakip listesi açıkken de gelebilir
  if (G.hal == 'oyun' || G.hal == 'hazir') { kaydetOyun(); yaz(); if (anaOyun()) rankBirak(); } if (G.hal != 'ev') G.hal = 'bitti'; sesBaslat(); Z.sec(m);
  for (const id of ['mavi', 'pembe', 'iri', 'yay']) if (!sav.some(d => d.id == id)) savEkle(id); if (m.tur != 'cilgin') C.kapat(ben); sahaKur(m.saha); form.sahaDegisti(); kuralKur(); if (G.hal != 'ev') karKur(m.kar); boyut(); basla(false);
}
function devam() { if (!G.durdu) return; G.durdu = false; son = 0; A.durPanel(false); }
function evGit() {
  const oynuyor = G.hal != 'bitti' && G.hal != 'ev'; if (oynuyor) { kaydetOyun(); if (anaOyun()) rankBirak(); } yaz(); const denenen = oynuyor && G.serbest ? ben.id : K.kar; G.hal = 'ev'; G.durdu = false; G.cek = G.sakli = null; G.top = null; odulKaldir(); C.kapat(ben); A.kipGiris(''); A.kipCip(''); efekt.temizle(); for (const t of toplar) { t.canli = t.elde = false; t.m.visible = false; t.m.material = topM.duz; }
  potaDur(); for (const d of sav) { d.acik = false; d.g.visible = false; } pota.gor = false; ben.x = ben.y = ben.com = ben.kos = ben.zip = 0; ben.yon = 1; toplar[0].m.scale.setScalar(1); toplar[0].m.visible = true;
  A.elGoster(false); ders.sil(); A.bildirKapat(); yaziSil(); A.evAc(true); evId = denenen; karKur(evId); A.evCiz(evId); saha.ruzgarT = null; if (Z.kilit) { Z.birak(); sahaKur(K.saha); form.sahaDegisti(); kuralKur(); boyut(); } M.evde(); form.kollukTazele(); evOlc(true); ev = max(ev, .6); gunluk?.ev();
  G.sirtT = G.sirt ? 1 : 0; G.sirt = false; ben.durus(G.sirtT ? sirtDurus(ben) : null); if (G.sirtT) { ben.donus = PI + .12; ben.vitrin = 1; ben.tepki('mutlu', 2); }   // rekorun ya da galibiyetin ardından ana sayfada önce sırttaki ad görünür, sonra döner
}

/* ---------- öğretici: her şey ilk kez karşına çıkınca anlatılır; ortak dizili maçlarda (meydan, hafta) çıkmaz ---------- */
const ders = ogreticiKur({G, K, yaz, pota, sav, ekrana, kat, izin: () => rekorlu() && !G.hizli, tekrar: () => { K.ders = []; K.ogrendi = false; if (G.hal != 'ev') evGit(); kipBasla('ana', false); }});

/* ---------- günlük ödül: yalnız ana sayfada, oyuna karışmaz ---------- */
let gunluk = null;
function gunlukVer(r) { if (r.tur == 'yildiz') { K.yildiz += r.n; yaz(); } else if (r.tur == 'elmas') F.elmasEkle(r.n); else return F.hediye(r.tip, r.kimlik); }
/** Ödül kartında mağazadaki resmin aynısı */
function gunlukResim(id) { const [t, k] = id.split('.'), c = TURLER.renk; return t == 'top' ? topResim(k) : t == 'kuyruk' ? kuyrukResim(k) : t == 'desen' ? desenResim(k, c.mor.hex, c.sari.hex) : t == 'renk' ? desenResim('duz', c[k].hex, c[k].hex, k == 'safak' ? 28 : null) : null; }

/* ---------- karakter ve saha seçimi ---------- */
function karKur(id) { S = KARAKTERLER[id].oyun; if (ben?.id == id) return; const e = ben; ben = createKarakter(id, scene); if (e) { ben.x = e.x; ben.yon = e.yon; e.dispose(); } ben.zip = 0; ben.vz = 0; ben.yuk = 1; form.giy(ben); }
function karGez(yon) { const n = karSira.length; evId = karSira[(karSira.indexOf(evId) + yon + n) % n]; karKur(evId); ben.x = 0; ben.yon = 1; ben.donus = yon * 1.5; if (karAcik(evId) && K.kar != evId) { K.kar = evId; yaz(); } ses.dugme(); A.evCiz(evId); evOlc(); }
function karAcDene() { if (karAc(evId)) { ses.ac(); titre([20, 30, 50]); ben.sevin(); for (let i = 0; i < 50; i++) tane(rnd(-.8, .8), rnd(.5, 2.5), .5, rnd(-3, 3), rnd(1, 6), rnd(-1, 1), rnd(.04, .09), rnd(.6, 1.2), 8, saha.renk.kutlama[i % 5]); A.evCiz(evId); } else ses.hayir(); }
/** Ana sayfadaki büyük düğme: en son oynanan kipi hemen başlatır */
/** Oyna: kilitli karakterse açar, değilse kip seçimi gelir */
function oyna() { sesBaslat(); if (!karAcik(evId)) { karAcDene(); return; } A.kipAc(); ses.dugme(); }
const kipSecildi = kip => { sesBaslat(); ses.dugme(); const ilk = !K.tanit.includes(kip); A.tanitAc(kip, () => { kipBasla(kip, false); if (ilk) A.kipGiris(''); }); };   // az önce anlatılan yeniden yazılmaz
/** sec: kip sayfasından seçildiyse karşılaşma önce rakipleri gösterir */
/** Karşılaşma açılamazsa sessizce kalmasın: nedeni ekranda görünür, oyun ana sayfada sürer */
function macAc(sec) { try { sec ? Mac.sec() : Mac.basla(); } catch (e) { console.error(e); try { Mac.cik(); } catch {} if (G.hal != 'ev') evGit(); A.bildir(yazi('hata.mac', {m: String(e?.message || e).slice(0, 90).replace(/[<>&]/g, '')})); } }
/** Yalnız deneme sürümü (OLCUM; KARAR, kullanıcı): oyuncu sahayı kendi seçmediyse her yeni oyun başka sahada başlar ki yedisi de görülsün. İlk oyun Sokak'ta kalır */
const SAHA_SIRA = ['sokak', 'kapadokya', 'plaj', 'lunapark', 'cati', 'kar', 'ay'];
let sahaNo = 0, sahaYeni = false;   // sahaYeni: yeni sahanın adı oyunun açılış kartında yazar
function sahaDon() {
  if (!OLCUM || K.sahaOz || Z.kilit || G.hizli) return; if (!sahaNo++ && K.oyun < 1) return;
  sahaSec(SAHA_SIRA[(SAHA_SIRA.indexOf(K.saha) + 1) % SAHA_SIRA.length]); boyut(); sahaYeni = true;
}
/** Dükkanda ya da saha düğmesinden seçilen saha kalıcıdır */
function sahaElle(id) { const oldu = sahaSec(id); if (oldu && !K.sahaOz) { K.sahaOz = true; yaz(); } return oldu; }
function kipBasla(kip, sec) { sesBaslat(); if (kip != 'hafta' && !(kip == 'mac' && sec)) sahaDon(); if (!(kip in KIPLER)) kip = 'ana'; if (K.kip != kip && !(kip == 'mac' && sec)) { K.kip = kip; yaz(); A.evCiz(evId); } if (kip == 'mac') macAc(sec); else if (kip == 'hafta') M.haftaOyna(); else if (kip == 'cilgin') cilginBasla(); else basla(kip == 'serbest'); }
/** Çılgın kurallar (cilgin.js): oyuncunun kendi sahasında ve karakteriyle. Ranka ve ana rekora girmez, kendi rekoru vardır */
function cilginBasla() { meydanBasla({tur: 'cilgin', tohum: 0, kar: K.kar, saha: K.saha}); }
/** Dükkanın vitrini: sahayı ya da karakteri gösterir; oyuncununsa seçer de */
function sahaSec(id) { sahaKur(id); form.sahaDegisti(); kuralKur(); if (!sahaAcik(id)) return false; if (K.saha != id) { K.saha = id; yaz(); } return true; }
function karSec(id) { evId = id; karKur(id); ben.x = 0; ben.yon = 1; if (!karAcik(id)) return false; if (K.kar != id) { K.kar = id; yaz(); } return true; }
function savEkle(id) { const i = sav.length, d = createKarakter(id, scene); Object.assign(d, {i, x: (i % 2 ? 1 : -1) * 12, hedef: (i % 2 ? 1 : -1) * 12, s: i * .9, acik: false, gez: 0, kiyak: 1, st: SAVUNMACILAR[id].sav}); const c = d.carpisma(); d.ust0 = max(c[1].y + c[1].r, c[2].y + c[2].r); d.g.visible = false; sav.push(d); }

/* ---------- ekran boyu ---------- */
const TAVAN = 1.75;
function boyut() {
  const [w, h] = ekranBoyu(), c = getComputedStyle(A.$('payOlc')), g = {ust: parseFloat(c.paddingTop) || 0, alt: parseFloat(c.paddingBottom) || 0};
  const altPay = w > h ? 52 : h < 700 ? 82 : 94; boyutla(w, h, min(devicePixelRatio || 1, G.oran || TAVAN), g, altPay); if (Z.kilit) ortakKur(D, w, h, g, altPay, 28); M.perde(Z.kilit && w > h ? ORTAK.yari + .7 : 0, D.px); if (G.hal == 'ev') evOlc(true); else if (G.hal == 'mac') Mac.boyut(); else if (G.hal != 'bitti') yerles(G.hal == 'hazir' && !G.basket, true); if (G.durdu) ciz(0);
}
function evOlc(hemen) { if (!ben) return; if (form.soy.acik) { form.soy.kadraj(ekHedef, hemen); if (hemen) Object.assign(ekEv, ekHedef); return; } const y = A.evYeri(), b = EVBOY[evId] || max(2.95, ben.boy + .15); const pay = form.evPay(); evKadraj(innerWidth, innerHeight, y.x, y.alt - 14 - pay, max(80, min(y.alt - y.ust - 18 - pay, innerHeight * .74, innerWidth < innerHeight ? innerWidth * .95 : 1e4)), b, ekHedef); if (hemen) Object.assign(ekEv, ekHedef); }

/* ---------- nişan ---------- */
const NIS = {x: 0, y: 0, k: 0};
/** Çekişten atış hızı; çok kısa çekiş boş sayılır */
/** Potaya yetişen en yavaş atıştan çok daha hızlısı yalnız ekrandan uçar: orada durdur */
const potaHiz = p => enAzHiz(p.x - ben.elde.x, max(0, p.y - ben.elde.y), saha.fizik.yercekimi), sutTavan = () => max(10, 1.55 * (C.iki ? max(potaHiz(pota), potaHiz(pota2)) : potaHiz(pota)));
/** Potaya rahat bir yayla yetişen gücün oranı. Oyuncu ile potanın gittiği yere göre: ikisi de yoldayken basılsa da doğru çıkar */
const gerekGuc = () => { const b = ben.birakma(), x = hedef.x + (C.iki ? 0 : pota.yon * b.x), g = saha.fizik.yercekimi, f = p => enAzHiz(p.hx - x, max(0, p.hy + p.my * .6 - b.y), g), v = C.iki ? max(f(pota), f(pota2)) : f(pota); return (1.3 * v / saha.kural.hizCarpan - 4.5) / (S.hizMax - 4.5); };
function hiz(c) {
  const o = c.o || cekisBoyu(), l = hypot(c.dx, c.dy); if (l < 16) return null;
  const k = cl(l / o, 0, 1), v = min((4.5 + (S.hizMax - 4.5) * k) * saha.kural.hizCarpan, sutTavan()); NIS.x = -c.dx / l * v; NIS.y = c.dy / l * v; NIS.k = k; return NIS;
}

/* ---------- kare ---------- */
const ZIP = {com: 0, y: 0};
/** Savunmacının sıçrama sırasındaki yeri; faz: 0..per */
function zipla(d, faz) { const s = d.st, u = faz - s.per + 1.05; ZIP.com = .12 + .05 * sin(G.zaman * 5 + d.i); ZIP.y = 0; if (u > 0 && d.acik) { if (u < .3) ZIP.com = .12 + u / .3 * .7; else { const q = u - .3; ZIP.y = max(0, s.vz * q - s.g * q * q) * d.kiyak; ZIP.com = 0; } } return ZIP; }
/** Potanın o an gitmek istediği yer (GH) */
const GH = {x: 0, y: 0};
function potaHedef(p, alcak) {
  const lim = D.yari - PX * potaBoy(p) - .3; let gx = p.hx; if (alcak) { GH.y = 2.95; const u = p.hx - hedef.x; gx -= Math.sign(u) * cl((abs(u) - 3.2) * (p.hy < 4 ? .85 : .5), 0, 2.4); } else { gx += sin(p.t * 1.1 * p.hz) * p.mx; GH.y = max(2.9, p.hy + sin(p.t * 1.5 * p.hz) * p.my * .6); } GH.x = cl(gx, -lim, lim);
}
function adim(dt) {
  if (G.yerT > 0 && (G.yerT -= dt) <= 0) yerles(false);
  G.zaman += dt; if (G.sup != 'kukre') pota.t += dt; const oyunda = G.hal == 'oyun';
  if (C.acik && C.adim(dt, ben, ucuyor())) yerles(false);
  if (oyunda) Z.gecen += dt; if (saha.ruzgarAl) saha.fizik.ruzgar = saha.ruzgarAl(saha.ruzgarT = Z.ruzgar0 + (G.serbest ? G.zaman : Z.gecen));
  // süre
  if (G.sup && G.supT > 0 && (G.supT -= dt) <= 0) superBitti();
  if (oyunda && !G.serbest && G.kalan > 0 && G.sup != 'cay' && !saatDonuk() && !ders.dondu) {
    G.kalan -= dt * S.saat; const n = Math.ceil(G.kalan); if (n <= 5 && n < G.sonTik && n > 0) { G.sonTik = n; ses.tik(); } if (n > 5) G.sonTik = 9;
    if (G.kalan <= 0) { G.kalan = 0; G.duduk = true; G.agir = G.umutsuz = 0; G.cek = G.sakli = null; ses.duduk(); titre([60, 40, 90]); if (G.top) G.top.birak = true; }
  }
  // pota (Uzun kol'da aşağı iner; zaten alçaktaysa daha çok yaklaşır)
  pota.b += ((G.sup == 'buyuk' ? min(BUYUK, 2.5 / pota.k) : 1) - pota.b) * (1 - exp(-dt * 10)); if (G.sup != 'buyuk' && pota.b < 1.004) pota.b = 1;
  const alcak = G.sup == 'uzunkol', a = 1 - exp(-dt * 9); potaHedef(pota, alcak);
  pota.x += (GH.x - pota.x) * a; pota.y += (GH.y - pota.y) * a; pota.vur *= exp(-dt * 7); pota.fil *= exp(-dt * 3.2); pota.sal *= exp(-dt * 4);
  // ben
  const km = D.oran > 1 ? max(7.5, S.kosuMax) : S.kosuMax, h1 = cl((hedef.x - ben.x) * S.kosuKat, -km, km); ben.x += h1 * dt; ben.kos += (cl(abs(h1) / 5, 0, 1) - ben.kos) * (1 - exp(-dt * 14)); ben.faz += abs(h1) * dt * 2.6; if (!C.iki) ben.yon = pota.x > ben.x ? 1 : -1;
  const v = G.cek && hiz(G.cek), taban = C.acik ? C.taban : 0; if (C.iki && v && abs(v.x) > .8) ben.yon = v.x > 0 ? 1 : -1; const ck = v ? v.k : G.sakli ? G.sakli.k : 0; ben.com += ((ben.y > taban ? 0 : ck * .95 + .06) - ben.com) * (1 - exp(-dt * 18)); if (ben.zip) { ben.y += ben.vz * dt; ben.vz -= (C.acik && C.kural.g ? 6 : 15) * dt; if (ben.y <= taban) { ben.y = taban; ben.zip = 0; ben.com = taban ? .2 : .6; } } else if (C.acik) ben.y = taban;
  ben.yuk = mix(ben.yuk, G.top ? 0 : 1, 1 - exp(-dt * (G.top ? 12 : 26))); ben.vitrin = ben.vitrin > .01 ? ben.vitrin * exp(-dt * 14) : 0; ben.donus *= exp(-dt * 12); ben.tut(ck, ben.yuk, G.zaman);
  // savunma
  for (let i = 0; i < sav.length; i++) {
    const d = sav[i], s = d.st, hx = d.hedef + (d.acik ? sin(pota.t * .9 + d.i * 2) * d.gez : 0), serili = G.sup == 'kukre' && d.acik; d.yat = cl(d.yat + (serili ? dt / SERIL : -dt / KALK), 0, 1); const hh = cl((hx - d.x) * s.takip, -s.hizMax, s.hizMax) * (1 - d.yat); d.x += hh * dt; d.kos += (cl(abs(hh) / 5, 0, 1) - d.kos) * (1 - exp(-dt * 12)); d.faz += abs(hh) * dt * 2.6; d.yon = ben.x > d.x ? 1 : -1;
    d.g.visible = abs(d.x) < D.yari + 2.5; d.s = (d.s + dt) % s.per; let {com, y} = zipla(d, d.s); if (d.gecis > 0) { d.gecis -= dt / .3; d.eskiS = (d.eskiS + dt) % s.per; const e = zipla(d, d.eskiS), k = max(0, d.gecis); com = mix(com, e.com, k); y = mix(y, e.y, k); }
    d.com = com * (1 - d.yat); d.y = y * (1 - d.yat); d.ifade = d.yat > .1 ? 'saskin' : 'notr'; if (d.yat > .9 && !G.hizli && (d.sers = (d.sers || 0) - dt) <= 0) { d.sers = .07; efekt.sersem(d.x - d.yon * d.boy * .62, 1.15, G.zaman * 7); }
    if (d.g.visible && !G.hizli) { d.canlan(dt); d.savun(G.zaman, d.i); d.kur(.1); }
  }
  // toplar
  let ucan = false;
  for (const t of toplar) { if (!t.canli) continue;
    if (t.elde) { t.b = min(1, t.b + dt * S.belirme); t.m.scale.setScalar(max(.01, t.b * (2 - t.b)) * t.r / TOP); t.p.copy(ben.elde); t.m.rotation.set(0, .4, .2); if (t.birak) { t.birak = false; t.elde = false; t.olu = true; t.v.set(ben.yon * .6, 0, 0); G.top = null; t.m.scale.setScalar(t.r / TOP); } }
    else {
      t.m.rotation.z += t.don * dt;
      if (t.geri > 0) { donusAdim(t, dt); t.m.position.set(t.p.x, t.p.y, 0); ucan = true; continue; } if (t.sans && !t.olu && !t.sayi && t.v.y < 0 && !C.sek && t.p.y < (C.iki ? min(pota.y, pota2.y) : pota.y) - .1) { olay.kacti(t); continue; }   // ikinci şans: girmeyeceği belli olan top yere düşmeden döner
      if (t.yas > (t.sayi || t.olu ? 2.6 : saha.kural.hizCarpan < 1 ? 7 : 5) || abs(t.p.x) > D.yari + 3) { if (!t.sayi && !t.olu) olay.kacti(t); t.canli = false; t.m.visible = false; } else if (!t.olu && !t.sayi) ucan = true;
    }
    t.m.position.set(t.p.x, t.p.y, 0);
  }
  if (!G.top && !G.duduk && (oyunda || G.hal == 'hazir') && (G.bekle -= dt) <= 0) yeniTop();
  if (G.duduk && oyunda) { G.umutsuz = umutVar() || ucan && toplar.some(sansli) ? 0 : G.umutsuz + dt; if (!ucan || G.umutsuz > .5) bitir(); }   // girmeyeceği belli olan top beklenmez
  if (G.hizli) return; if (C.acik) C.ciz(dt, ben);
  // görünüş
  efO.kat = kat(); efO.alev = G.alev; efO.nisan = !!G.cek; efekt.her(dt, efO); potaCiz(a, G.duduk ? 2 : oyunda && !G.serbest && G.kalan < 5 && sin(G.zaman * 14) > 0 ? 1 : 0, G.sup, G.supTop - G.supT); ben.canlan(dt); ben.kur(.14 + ck * .12); isinCiz(ben.x + ben.yon * .1, ben.y + ben.boy * ben.olc * .95, dt);
  if (G.odul && G.hal == 'oyun' && !G.duduk && !ders.dondu && (G.odulT -= dt) <= 0) odulKaldir();
  if (G.odul) { G.odul.g.visible = G.odulT > 1.5 || G.odulT * 6 % 1 > .3; G.odulS = min(1, G.odulS + dt * 5); G.odul.g.scale.setScalar(max(.01, G.odulS * (2 - G.odulS))); G.odul.her(dt); }
  form.her(dt, kat()); tanelerCiz(dt);
}
/** Ana sayfada karakter boş durur, topuyla oynar */
function evAdim(dt) {
  G.zaman += dt; const a = 1 - exp(-dt * 10), cv = kaydir && kaydir.dx, sirt = G.sirtT > 0; if (sirt && ((G.sirtT -= dt) <= 0 || cv || form.soy.acik)) { G.sirtT = 0; if (!form.soy.acik) ben.durus(null); } ben.vitrin += (1 - ben.vitrin) * a; ben.yuk = 1; ben.x += (0 - ben.x) * a; ben.kos = 0; ben.com += (.03 - ben.com) * a; ben.donus = form.soy.acik ? form.soy.don : cv ? cl(cv * .008, -1.2, 1.2) : G.sirtT > 0 ? ben.donus : ben.donus * exp(-dt * 9);
  ben.canlan(dt); ben.tut(0, 1, G.zaman); ben.kur(.06); const m = toplar[0].m; m.position.copy(ben.vitrinTop); m.rotation.set(0, .4 + ben.topDon, .2); if (form.soy.acik) form.soy.adim(dt); for (const i in ekEv) ekEv[i] += (ekHedef[i] - ekEv[i]) * a; tanelerCiz(dt); potaCiz(1, 0);
}
/** Bu top hala girebilir mi: çember hizasına indiği yer potaya yakın mı */
function girebilir(t) {
  if (C.iki) return potayaGirer(t, pota) || potayaGirer(t, pota2); return C.sek && t.canli && !t.elde && !t.olu && !t.sayi && t.yas < 3.2 || potayaGirer(t, pota);
}
function potayaGirer(t, pota) {
  if (!t.canli || t.elde || t.olu || t.sayi) return false; const K = potaBoy(pota), g = saha.fizik.yercekimi, y = t.p.y - pota.y; if (t.v.y < 0 && y < -.05) return false;
  if (t.degdi && y > -.05 && abs(t.p.x - pota.x) < 1.25 * K) return true;      // çemberde hoplayan top bir sonraki sekişte girebilir: süre bitse de beklenir
  const u = t.v.y * t.v.y + 2 * g * (y + .5); if (u < 0) return false; const s = (t.v.y + sqrt(u)) / g, x = (t.p.x + t.v.x * s + saha.fizik.ruzgar * s * s / 2 - pota.x) * pota.yon; if (x < .9 * K) return x > K * (G.sup == 'miknatis' ? -2.4 : -1.5);
  const k = (pota.x + pota.yon * PX * K - t.p.x) / t.v.x, h = y + t.v.y * k - g * k * k / 2; return k > 0 && h > -.4 && h < 2 * K;     // uzun gidiyor: ancak panoya çarparsa döner
}
const ucuyor = () => { for (const t of toplar) if (t.canli && !t.elde && (!t.olu || t.geri > 0) && !t.sayi) return true; return false; };
const sansli = t => t.canli && !t.elde && (t.sans || t.geri > 0);
const umutVar = () => { for (const t of toplar) if (girebilir(t)) return true; return false; };
const cemberde = () => { for (const t of toplar) if (girebilir(t) && abs(t.p.x - pota.x) < 1.5 && t.p.y > pota.y && t.p.y < pota.y + 2.5) return true; return false; };
let birikim = 0;
function ilerlet(dt) {
  if (G.hal == 'ev') { evAdim(dt); return; } if (G.hal == 'mac') { Mac.ilerlet(dt); return; }
  // düdükten sonra ağır çekim: yalnız girebilecek top için, toplam en çok iki saniye
  if (G.duduk && G.hal == 'oyun' && umutVar() && G.agir < (cemberde() ? 2 : .8)) { G.agir += dt; dt *= .55; } birikim += dt; ortam.miknatis = G.sup == 'miknatis' ? .5 : S.miknatis; ortam.pota2 = C.iki ? pota2 : null;
  while (birikim >= H) { birikim -= H; for (const t of toplar) if (t.canli && !t.elde && !t.geri) { topAdim(t, H, ortam); if (G.odul && !t.olu && !t.sayi) { const p = G.odul.g.position; if (hypot(t.p.x - p.x, t.p.y - p.y) < TOP + ODUL_R) odulAl(t); } } }
  adim(dt);
}
function ciz(dt) {
  saha.seviye(G.hal == 'oyun' || G.hal == 'hazir' ? min(1, G.seri / 9) : 0); saha.her(dt); temasCiz(ben, G.hal == 'mac' ? Mac.karsi : sav); ev += ((G.hal == 'ev' ? 1 : 0) - ev) * (1 - exp(-dt * 11)); if (ev < .002) ev = 0; else if (ev > .998) ev = 1;
  if (G.hal == 'mac') { SARS.x = Mac.sars + efekt.kamera.x; SARS.y = efekt.kamera.y; SARS.z = efekt.kamera.z; kameraCiz(dt, ev, ekEv, Mac.odak, SARS); Mac.ciz(dt); cizim(); return; }
  kameraCiz(dt, ev, ekEv, pota.x + ben.x, efekt.kamera);
  const v = G.cek && G.top && !G.duduk && hiz(G.cek);
  if (v) {
    const tam = G.sup == 'gorus', g = saha.fizik.yercekimi, u = v.y * v.y - 2 * g * (pota.y - ben.elde.y), kisa = (C.acik ? C.nokta : G.basket < 3 ? .78 : max(.34, .66 - G.basket * .016)) * S.nokta / saha.kural.hizCarpan, tamS = u > 0 ? (v.y + sqrt(u)) / g : 2 * max(.3, v.y / g);
    nisanCiz(ben.elde, v, tam ? max(tamS, C.sek ? 2.4 : 0) : kisa, tam || C.uc ? 34 : S.nokta > 1 || C.sek ? 22 : 16, G.zaman * 2 % 1, saha.fizik, 0, C.sek ? G.top.r : 0, C.uc);
  } else nisanCiz(null, null);
  if (G.hal != 'ev') {
    M.kare(G.puan); if (!G.serbest) A.sureYaz(G.kalan, G.sup == 'cay' || saatDonuk() ? 'dondu' : G.kalan < 5 ? 'az' : '');
    A.superYaz(G.sup ? (G.supT > 0 ? G.supT / G.supTop : 1) : G.guc, G.sup ? 'acik' : G.guc >= 1 ? 'dolu' : '');
    if (!K.ogrendi) A.elGoster(!!G.top && !G.cek && !G.duduk && !G.durdu && G.hal != 'bitti', pota.yon);
    else A.elGoster(false);
    ders.her(dt);
  }
  nisanV = v; Zm.kare(dt, !!G.top && G.top.b > .8 && !!v, ben.elde, nisanBak);
  cizim();
}
/* akıcılık: kare süresinin ortancası yüksekse çözünürlük iner. İnince hızlanmıyorsa suç çizimde değildir
   (örneğin iPhone'un düşük güç kipi 30 karede tutar): eski netliğe dönülür, daha da yavaşlamadıkça bir daha denenmez. */
const ol = new Float32Array(40), oc = {n: 0, once: 0, kilit: 0, inis: 0}, tamOran = () => min(devicePixelRatio || 1, TAVAN);
function oranKur(o) { G.oran = o; R.setPixelRatio(o); }
function olcum(ms) {
  if (ms > 200) return; ol[oc.n++] = ms; if (oc.n < 40) return; oc.n = 0; ol.sort(); const o = ol[20], tam = tamOran(), en = min(1, tam), su = G.oran || tam;
  if (oc.once && o > oc.once * .9) { if (su > en + .01) { oranKur(en); return; } oranKur(tam); oc.kilit = o; oc.once = 0; return; }   // işe yaramadı: en düşüğü de dene, sonra geri dön
  oc.once = 0; if (o <= 21 || o < oc.kilit * 1.2) return;
  if (su > en + .01) { oc.once = o; oc.inis++; oranKur(max(en, su * .78)); } else if (o > 26) { oc.kilit = o; golgeKucult(); }
}
/** Yeni oyunda netlik bir kez daha tam denenir */
function oranTazele() { if (!G.hizli && G.oran && G.oran < tamOran() && oc.inis < 3 && !oc.once) oranKur(tamOran()); }
let son = 0; function dongu(t) { requestAnimationFrame(dongu); if (G.sabit || G.durdu) { son = 0; return; } const ms = son ? t - son : 16; son = t; olcum(ms); const dt = min(ms / 1000, .1); ilerlet(dt); ciz(dt); }

/* ---------- girdi ---------- */
/** Bitiş paneli açılalı en az ms geçti mi: son atışın parmağı düğmeye basmasın */
const sonHazir = ms => G.hal == 'bitti' && performance.now() - G.bitis > ms;
let kaydir = null; const dugme = e => e.target.closest?.('button,.ortu');
addEventListener('pointerdown', e => {
  sesBaslat(); if (dugme(e)) { if (e.target.id == 'son' && sonHazir(700)) basla(); return; }
  if (G.hal == 'ev') { if (!kaydir && !A.panelAcik() && !ders.rehberAcik && !M.acik()) kaydir = {id: e.pointerId, x: e.clientX, dx: 0}; return; }
  if (G.cek || G.durdu || G.hal == 'bitti' || G.hal == 'mac') return; G.sakli = null; G.cek = {id: e.pointerId, x: e.clientX, y: e.clientY, dx: 0, dy: 0, o: cekisYolu(e.clientY, gerekGuc())};
});
addEventListener('pointermove', e => { const c = G.cek; if (c?.id == e.pointerId) { c.dx = e.clientX - c.x; c.dy = e.clientY - c.y; } if (kaydir?.id == e.pointerId) kaydir.dx = e.clientX - kaydir.x; });
addEventListener('pointerup', e => {
  sesBaslat(); if (kaydir?.id == e.pointerId) { const d = e.clientX - kaydir.x; kaydir = null; if (abs(d) > 36 && G.hal == 'ev') karGez(d < 0 ? 1 : -1); return; }
  const c = G.cek; if (c?.id != e.pointerId) return; c.dx = e.clientX - c.x; c.dy = e.clientY - c.y; const v = hiz(c); G.cek = null; if (v) { if (G.top) birak(v); else if (!G.duduk && !G.durdu && (G.hal == 'oyun' || G.hal == 'hazir')) G.sakli = {x: v.x, y: v.y, k: v.k}; }   // top daha gelmediyse şut kaybolmaz, gelir gelmez çıkar
});
addEventListener('pointercancel', e => { if (G.cek?.id == e.pointerId) G.cek = null; if (kaydir?.id == e.pointerId) kaydir = null; });
// sayfa kaymasın, yakınlaşmasın, menü açılmasın; ekran kenarından geri kaydırma da atışı bozmasın
const engelle = e => { if (e.cancelable && !e.target.closest?.('input,textarea')) e.preventDefault(); };
document.addEventListener('touchmove', e => { if (!e.target.closest?.('button,#meydan .panel,.kaydir')) engelle(e); }, {passive: false});
document.addEventListener('touchstart', e => { const x = e.touches[0].clientX; if (!dugme(e) && (x < 26 || x > innerWidth - 26)) engelle(e); }, {passive: false});
for (const n of ['contextmenu', 'gesturestart', 'dblclick', 'selectstart', 'dragstart']) document.addEventListener(n, engelle, {passive: false});
addEventListener('keydown', e => {
  if (M.tus(e)) return;
  if (e.repeat || e.target.tagName == 'BUTTON' && (e.key == ' ' || e.key == 'Enter')) return; const bas = e.key == ' ' || e.key == 'Enter', kac = e.key == 'Escape' || e.key == 'p';
  if (G.hal == 'mac' || Mac.U.secAcik) { Mac.tus(e); return; }
  if (G.hal == 'ev') { if (A.panelAcik()) { if (bas && !A.$('pTanit').hidden) A.$('tanBasla').click(); else if (bas && !A.$('pKip').hidden) { const k = K.kip; A.panelKapat(); kipSecildi(k); } else if (kac || bas) A.panelKapat(); } else if (e.key == 'ArrowLeft') karGez(-1); else if (e.key == 'ArrowRight') karGez(1); else if (bas) oyna(); }
  else if (G.hal == 'bitti') { if (bas && sonHazir(700)) basla(); else if (kac) evGit(); }
  else if (G.durdu) { if (bas || kac) devam(); } else if (kac) dur(); else if (e.key == ' ') superBas();
});
addEventListener('resize', boyut); addEventListener('orientationchange', () => setTimeout(boyut, 250));
const kapanis = () => { if (G.hal == 'oyun' || G.hal == 'hazir') { kaydetOyun(); if (anaOyun()) Rk.araKayit(rankG()); } yaz(); };   // telefon sayfayı kapatsa da rekor kalsın
document.addEventListener('visibilitychange', () => { if (document.hidden) { if (G.hal == 'oyun') dur(); sesDurdur(); kapanis(); } else { son = 0; } }); addEventListener('pagehide', kapanis);

/* ---------- karşılaşma ---------- */
const SARS = {x: 0, y: 0, z: 0};
const Mac = createMac({efekt, superSes, superGor, isinCiz, potaDur, ben: () => ben, kim: () => K.kar, renk: () => form.kimlik(K.kar).ana, kim_: () => ({ad: form.kimlik().ad, forma: form.kimlikSVG()}),
  giydir: (k, takim, guc) => form.giy(k, takim, RANKLAR[min(6, rankGuc(guc) / 3 | 0)].id), iz: () => !efekt.klasik, her: dt => form.her(dt),
  kur() { if (K.kip != 'mac') { K.kip = 'mac'; yaz(); } G.sirt = false; G.sirtT = 0; G.hal = 'mac'; G.durdu = false; G.cek = G.sakli = null; G.top = null; G.sup = ''; if (Z.kilit) { Z.birak(); sahaKur(K.saha); form.sahaDegisti(); kuralKur(); boyut(); } C.kapat(ben); A.kipGiris(''); A.kipCip(''); karKur(K.kar); A.evAc(false); A.panelKapat(); A.sozSil(); A.bildirKapat(); odulKaldir(); for (const d of sav) { d.acik = false; d.g.visible = false; } },
  cik() { if (G.hal == 'mac') evGit(); }, basladi: guc => { sayac.basla('mac', ben.id, saha.id); return Rk.macBasla(guc); },
  bitti(r) {
    const s = Rk.macBitti({kazandi: r.sonuc == 1, berabere: r.sonuc == .5, rakipGuc: r.rakipGuc, fark: abs(r.puan[0] - r.puan[1]) / max(1, ...r.puan)}); if (r.birakti) return null; sayac.bitti('mac'); K.oyun++; G.sirt = r.sonuc == 1 && !!F.aktif().ad;
    const n = r.sonuc == 1 ? 6 : r.deneme ? 3 : 0; K.yildiz += n; yaz();   // hiç şut atmadan kaybeden yıldız almaz
    return {html: n ? `<span class="yil"><i>${SIMGE.yildiz}</i><b>+${n}</b></span>` : '', kart(kutu, yalnizYaz) { if (!ozellik('rank')) return; if (yalnizYaz) { RE.satirYaz(kutu, s); return; } kutu.innerHTML = RE.satirHTML(s); RE.satirOynat(kutu, s); if (s.olay == 'terfi') RE.terfiAc(s.simdi); }};
  }});

/* ---------- açılış: önce yalnız seçili karakter ve saha kurulur ---------- */
A.arayuzKur({oyna: () => oyna(), dene: () => { sesBaslat(); basla(true); }, kip: kipSecildi, rakip: () => kipBasla('mac', true), nasil: () => { ses.dugme(); ders.rehber(); }, meydan: () => M.sayfa(), dukkan: () => form.ac(), saha: () => form.ac('saha'), rank: () => RE.evdenAc(), karakter: karGez, super: superBas, tik: ses.dugme, dur, devam, yeniden: () => basla(), tekrar: () => { if (sonHazir(250)) { sahaDon(); basla(); } }, ev: () => { if (G.hal != 'bitti' || sonHazir(400)) evGit(); },
  dil: dilSec, ses: () => { K.ses = ayar.ses = !K.ses; yaz(); A.ayarCiz(); ses.dugme(); }, titresim: () => { K.titresim = ayar.titresim = !K.titresim; yaz(); A.ayarCiz(); titre(25); }});
Rk.rankKur({basket: K.toplam, rekor: K.rekor, oyun: K.oyun, karsilasma: true, haber: b => { if (!G.hizli) { ses.gorev(); A.bildir(yazi('oyun.basarim', {ad: b.ad}), true); } }});
const form = formaKur({efekt, scene, ctx, toplar, topM, fileM, pota, evKadraj, tane, ses, titre, sesBaslat, K, bildir: A.bildir, saha: () => saha, sahaSec: sahaElle, karSec, ben: () => ben, evOlc, tazele: () => { if (G.hal == 'ev' && ben) A.evCiz(evId); }});
/* bütün ödüller iki cüzdana akar: K.yildiz (kayit.js) ve F.elmas (forma-kayit.js) */
Rk.odulBagla(o => { if (o.tur == 'elmas') { form.F.elmasEkle(o.n); G.elmas += o.n; return true; } return form.hediye(o.tur == 'esya' ? o.id : o.id.replace('kolluk-', 'kolluk.')); }, {elmas: true, kolluk: true});
M.meydanKur({oyna: meydanBasla, tekrar: () => basla(), ev: evGit, hal: () => G.hal, kar: () => ben.id, saha: () => saha.id, puan: () => G.puan, sonHazir, ses, yildizYaz: () => A.evCiz(evId), kimlik: () => form.kimlik(), adYaz: a => form.adYaz(adGoster(a, ''))});
RE.ekranKur({tik: ses.dugme, ses: a => ses[a]?.(), titre, secili: () => ({kar: K.kar, saha: K.saha, oran: D.oran}), ad: () => form.kimlik(K.kar).ad, forma: () => form.kimlikSVG(K.kar)});
try { await Promise.race([document.fonts.load('40px Titan', '7\u015f\u011f'), new Promise(r => setTimeout(r, 1500))]); } catch {}
sahaKur(K.saha); form.sahaDegisti(); kuralKur(); A.evAc(true); karKur(evId); boyut(); A.evCiz(evId); evGit(); evOlc(true); ben.vitrin = 1; ev = 1; evAdim(1 / 60); yaziHazirla(); const gizle = derle(); ciz(1 / 60); gizle(); ciz(1 / 60);
window.Zm_ = () => Zm.tamMi(); window.Zg_ = () => { const v = hiz(G.cek); return !!v && !!nisanGirer(v, ben.elde); }; window.Zn_ = v => { const h = nisanGirer(v, ben.elde); return h && {x: h.x, y: h.y}; };
window.oyun = {C, pota2, ders, efekt, Mac, form, A, kipBasla, oyna, Rk, RE, Z, M, meydanBasla, G, D, K, pota, toplar, sav, hedef, KARAKTERLER, SAHALAR, get ben() { return ben; }, get saha() { return saha; }, get stat() { return S; }, olcum, umutVar, oduller, at, basla, ilerlet, ciz, yerles, hiz, superBas, dur, devam, evGit, karKur, karGez, sahaKur, sahaSec, evOlc, savEkle, yaz, R, scene};
A.$('bekle').classList.add('git'); setTimeout(() => A.$('bekle').remove(), 260); requestAnimationFrame(dongu); M.gelenBak();
gunluk = gunlukKur({give: gunlukVer, owns: id => F.gercek(...id.split('.')), known: id => { const [t, k] = id.split('.'); return !!TURLER[t]?.[k]; }, resim: gunlukResim,
  evde: () => G.hal == 'ev' && !A.panelAcik() && !ders.rehberAcik && !form.soy.acik && !M.acik() && !Mac.U.secAcik, kendiAc: () => K.oyun > 0 && ozellik('hediye'), alindi: () => { Rk.say('gunluk', gunluk.durum().n); A.evCiz(evId); },
  ses: a => { if (a == 'al' || a == 'buyuk') { (a == 'al' ? ses.gorev : ses.ac)(); titre(a == 'al' ? 25 : [30, 40, 60]); } else if (a == 'kapat') ses.dugme(); }});
window.oyun.gunluk = gunluk; gunluk.giris(); A.evCiz(evId);
if (OLCUM) olcumKur({ses, evde: () => G.hal == 'ev' && !A.panelAcik() && !form.soy.acik && !M.acik() && !Mac.U.secAcik && !document.querySelector('#pGunluk:not([hidden])'),
  ozet: () => { const d = Rk.durum('tek'); return {kar: karSira.filter(gercekAcik.kar).length, karToplam: karSira.length, rekor: K.rekor, cilgin: K.cilgin, rank: d.ad, yildiz: K.yildiz, elmas: F.elmas(), mac: MK.mac, macKazan: MK.kazan}; }});
/* ---------- dil: ayarlardan değişince ekranda ne varsa yeniden yazılır; oyun, maç ve kayıt kıpırdamaz ---------- */
dilDinle(() => {
  A.dilYenile(evId, KARAKTERLER[ben.id], G.serbest && G.hal != 'ev' && G.hal != 'mac'); A.bildirKapat(); yaziHazirla(); RE.dilYenile(); M.dilYenile(); Mac.dilYenile(); gunluk.dilYenile(); form.soy.yenile(); ders.dilYenile(); C.dilYenile(); if (G.hal == 'ev') evOlc(true);
});
// geri kalan karakterler boş anlarda sırayla hazırlanır; oyun sürerken beklenir
const sirada = ['mavi', ...karSira.filter(k => k != evId), 'pembe', 'iri', 'yay'];
(function hazirla() { setTimeout(() => { if (sirada.length && !G.sabit && (G.hal == 'ev' || G.hal == 'bitti') && !kaydir && !form.soy.acik) { const id = sirada.shift(); if (id in SAVUNMACILAR) { if (!sav.some(d => d.id == id)) savEkle(id); } else if (ben.id != id) createKarakter(id, scene).dispose(); } if (sirada.length) hazirla(); }, 120); })();

// deneme sürümünde beklenmeyen hata ekranda görünsün: telefondan bildirmek kolay olur
if (DENEME) addEventListener('error', e => { if (e.message) A.bildir(yazi('hata.genel', {m: String(e.message).slice(0, 90).replace(/[<>&]/g, '')})); });
