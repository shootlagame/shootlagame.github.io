/* Rank, sezon, rekorlar ve başarımlar: kurallar ve kayıt. Ekranı bilmez (rank-ekran.js), ağa çıkmaz.
   Kayıt: localStorage 'shootladeneme-rank' {v: 1, ...}. Depo kapalı ya da bozuksa oyun yine çalışır.

   KURULUM   rankKur({basket, rekor, oyun, haber, odul, karsilasma, simdi})
               basket/rekor/oyun  eski kayıttan (K.toplam, K.rekor, K.oyun); yalnız ilk açılışta tohum olarak alınır
               haber(basarim)     oyun sırasında kazanılan başarım, hemen (beklemeden)
               karsilasma: true   karşılaşma merdiveni ve başarımları ekranda görünsün
             odulBagla(f, {elmas: true, kolluk: true})
                                  f({tur: 'elmas', n, neden}) | f({tur: 'kozmetik', id, neden, sezon}) -> true dönerse ödül teslim sayılır.
                                  | f({tur: 'esya', id: 'top.lav', neden})   başarımın açtığı eşya
                                  Bağlanana kadar ödüller kayıtta birikir, kaybolmaz; ekranda ödülden söz edilmez.
   OYUN      oyunBasla({kar, saha, oran, rankli, benim}) -> hedef
               rankli: false      meydan okuma ve haftanın sahası: sayaçlar işler, merdiven ve rekor tablosu etkilenmez, hedef 0 döner
               benim: {kar, saha} oyuncunun gerçekten açtığı karakter ya da saha mı (deneme sürümünde başarım sayılmasın diye)
             say('super' | 'gunluk', n?)                         öteki başarım sayaçları; n verilirse en büyüğü tutulur
             basket({puan, seri, son, temiz, uzak, oran})        her baskette
             oyunBitti({puan, basket, seri}) -> SONUC            süre bitti
             oyunBirak({puan, basket, seri}) -> SONUC | null     baştan başla / ana sayfa (oyun yoksa zararsız)
             araKayit({puan, basket, seri})                      sayfa kapanabilir: skor bir sonraki açılışta rekorlara girer
   KARŞILAŞMA  macBitti({kazandi, berabere, rakipGuc, fark}) -> SONUC
               rakipGuc: rakibin guc('mac') değeri, 0..18 (Efsane'de 18+). Verilmezse eşit sayılır. fark: skor farkı / kazananın skoru, 0..1
               macBasla(rakipGuc)   maç ciddileşince (ilk şuttan sonra); sonuç gelmeden sayfa kapanırsa açılışta yenilgi yazılır
   OKUMA     durum('tek' | 'mac'), hedefBul(kar, saha, oran), guc(m), rekorlar(), sezon(), basarimVar(id), basarimlar()
   SONUC     {m, kazandi, degisim, hedef, puan, once, simdi, olay, yeni: [başarım], rekor}
               once/simdi: durum() çıktıları.  olay: '' | 'basamak' | 'terfi' | 'seriBasla' | 'seri' | 'seriKayip' | 'koruma' | 'dustu' | 'sayilmaz' */
import {kaydet} from './sekme.js';
import {RANKLAR, AYAR, CARPAN, SEZON_ODUL, BASARIMLAR, ayAd, kollukId} from './rank-veri.js';
const {min, max, floor, round} = Math, cl = (x, a, b) => min(b, max(a, x)), DEPO = 'shootladeneme-rank', SON = 18;
const sayi = (v, b = 0, en = 1e9) => typeof v == 'number' && Number.isFinite(v) && v >= 0 ? min(en, floor(v)) : b, yazi = (v, b = '') => typeof v == 'string' && v.length < 40 ? v : b, nesne = v => v && typeof v == 'object' && !Array.isArray(v) ? v : {};
let simdi = () => Date.now(), haber = null, odulVer = null, D = null, O = null, bozuk = false;

/* ---------- kayıt ---------- */
const bosMerdiven = () => ({i: 0, p: 0, kor: 0, seri: null, en: 0, sEn: 0, sOyun: 0});
const bos = () => ({v: 1, tohum: false, sezon: '', sonZaman: 0, tek: bosMerdiven(), mac: bosMerdiven(), geri: null, kapanan: null, odullenen: {}, bekleyen: [], acik: {}, yarim: null, macYarim: null,
  t: {basket: 0, temiz: 0, uzak: 0, son: 0, super: 0, gunluk: 0, oyun: 0, puan: 0, enSeri: 0, enSon: 0, enPuan: 0, kar: {}, saha: {}, rank: 0, macG: 0, macO: 0, sezon: 0},
  liste: [], kar: {}, saha: {}, ay: null, seri: null, son: null});
function merdivenOku(v) { v = nesne(v); const i = sayi(v.i, 0, SON), m = {i, p: sayi(v.p, 0, i == SON ? 1e6 : 100), kor: sayi(v.kor, 0, 9), seri: null, en: max(i, sayi(v.en, 0, SON)), sEn: max(i, sayi(v.sEn, 0, SON)), sOyun: sayi(v.sOyun)};
  if (v.seri && i < SON && i % 3 == 2) { m.seri = {g: sayi(v.seri.g, 0, AYAR.terfiGalibiyet - 1), k: sayi(v.seri.k, 0, AYAR.terfiKayip - 1)}; m.p = 100; } else if (i < SON && m.p > 99) m.p = 99; return m; }
const kayitOku = v => { v = nesne(v); return v.p > 0 ? {p: sayi(v.p), b: sayi(v.b), s: sayi(v.s), k: yazi(v.k), c: yazi(v.c), t: sayi(v.t, 0, 1e14), n: sayi(v.n)} : null; };
const haritaOku = (v, f) => { const o = {}; for (const [k, x] of Object.entries(nesne(v)).slice(0, 200)) { const y = f(x); if (y) o[k] = y; } return o; };
/** Kayıttan okunanı tanıdığı biçime sokar; tanımadığını atar */
function topla(h) {
  h = nesne(h); const d = bos(); if (h.v !== 1) return d;
  d.tohum = h.tohum === true; d.sezon = /^\d{4}-\d\d$/.test(h.sezon) ? h.sezon : ''; d.sonZaman = sayi(h.sonZaman, 0, 1e14); d.tek = merdivenOku(h.tek); d.mac = merdivenOku(h.mac);
  if (h.geri && /^\d{4}-\d\d$/.test(h.geri.sezon)) d.geri = {sezon: h.geri.sezon, tek: merdivenOku(h.geri.tek), mac: merdivenOku(h.geri.mac)};
  if (h.kapanan && /^\d{4}-\d\d$/.test(h.kapanan.sezon)) d.kapanan = {sezon: h.kapanan.sezon, tek: sayi(h.kapanan.tek, 0, SON), odul: Array.isArray(h.kapanan.odul) ? h.kapanan.odul.map(odulOku).filter(Boolean).slice(0, 4) : []};
  d.odullenen = haritaOku(h.odullenen, x => sayi(x, 0, 7)); d.bekleyen = Array.isArray(h.bekleyen) ? h.bekleyen.map(odulOku).filter(Boolean).slice(0, 200) : []; d.acik = haritaOku(h.acik, x => sayi(x, 1, 1e14) || 1); d.yarim = kayitOku(h.yarim); if (d.yarim) d.yarim.h = sayi(h.yarim.h); d.macYarim = typeof h.macYarim == 'number' && Number.isFinite(h.macYarim) ? cl(h.macYarim, 0, 40) : null;
  const t = nesne(h.t); for (const k in d.t) d.t[k] = k == 'kar' || k == 'saha' ? haritaOku(t[k], x => sayi(x)) : sayi(t[k]); d.t.rank = min(6, d.t.rank);
  if (Array.isArray(h.liste)) d.liste = h.liste.map(kayitOku).filter(Boolean).sort((a, b) => b.p - a.p).slice(0, 10);
  d.kar = haritaOku(h.kar, kayitOku); d.saha = haritaOku(h.saha, kayitOku); d.seri = kayitOku(h.seri); d.son = kayitOku(h.son); if (h.ay && /^\d{4}-\d\d$/.test(h.ay.a)) { const k = kayitOku(h.ay); if (k) d.ay = {...k, a: h.ay.a}; } return d;
}
const odulOku = o => o?.tur == 'elmas' && sayi(o.n) ? {tur: 'elmas', n: sayi(o.n, 0, 1000), neden: yazi(o.neden)} : o?.tur == 'kozmetik' && yazi(o.id) ? {tur: 'kozmetik', id: o.id, neden: yazi(o.neden), sezon: yazi(o.sezon)} : o?.tur == 'esya' && yazi(o.id) ? {tur: 'esya', id: o.id, neden: yazi(o.neden)} : null;
function yaz() { if (D && !bozuk) kaydet(DEPO, JSON.stringify(D)); }

export function rankKur(o = {}) {
  haber = o.haber || null; if (o.simdi) simdi = o.simdi; ayar.karsilasma = !!o.karsilasma; let h = null; bozuk = false;
  try { h = JSON.parse(localStorage.getItem(DEPO)); } catch {}
  if (h && h.v > 1) bozuk = true;                        // daha yeni sürümün kaydı: üstüne yazma, bu açılışta bellekte çalış
  try { D = topla(h); } catch { D = bos(); }
  if (!D.tohum) { D.tohum = true; D.t.basket = max(D.t.basket, sayi(o.basket)); D.t.oyun = max(D.t.oyun, sayi(o.oyun)); const r = sayi(o.rekor); if (r) { D.t.enPuan = max(D.t.enPuan, r); D.liste.push({p: r, b: 0, s: 0, k: '', c: '', t: 0, n: 0}); } }
  if (D.yarim) { const y = D.yarim, h = y.h; D.yarim = null; delete y.h; rekorYaz(y); D.t.oyun++; if (h && (y.p >= h || y.b >= AYAR.yarimSayilir)) tekIsle(y.p, h); }   // sayfa kapanınca da ana sayfaya dönmekle aynı sonuç
  if (D.macYarim != null) macBitti({kazandi: false, rakipGuc: D.macYarim}); sezonBak(); basarimBak(); yaz(); return D;
}
/** Ekranda neyin adı geçsin: takılacak yer ve cüzdan bağlanmadan kolluk ve elmas gösterilmez */
export const ayar = {karsilasma: false, elmas: false, kolluk: false};
export function odulBagla(f, {elmas = true, kolluk = true} = {}) { odulVer = f; ayar.elmas = elmas; ayar.kolluk = kolluk; teslim(); yaz(); }
function teslim() { if (!odulVer || !D || bozuk) return;   // yeni sürümün kaydı korunurken ödül verilmez: her açılışta yeniden verilirdi
  D.bekleyen = D.bekleyen.filter(o => { try { return odulVer(o) !== true; } catch { return true; } }); }

/* ---------- basamaklar ---------- */
const rankNo = i => min(6, floor(i / 3)), basamak = i => i >= SON ? 0 : 3 - i % 3;
export const adYaz = i => { const b = basamak(i); return RANKLAR[rankNo(i)].ad + (b ? ' ' + b : ''); };
function hamHedef(i, p) { const r = RANKLAR[rankNo(i)]; return i >= SON ? r.hedef[0] * (1 + p / AYAR.efsaneBuyume) : r.hedef[i % 3]; }
const cevir = (h, c) => c ? h * c[0] * (h / 200) ** c[1] : h;
/** oran: ekranın en / boy oranı. Dikte (<= .9) 1, genişte (>= 1.7) tam çarpan */
export function hedefBul(kar, saha, oran = .5, m = 'tek') {
  const l = D[m], h = hamHedef(l.i, l.p); let ln = Math.log(cevir(h, CARPAN.kar[kar]) / h) + cl((oran - .9) / .8, 0, 1) * Math.log(cevir(h, CARPAN.genis) / h);
  return max(4, round(h * Math.exp(ln)));
}
export function durum(m = 'tek') { const l = D[m], r = rankNo(l.i); return {m, i: l.i, rank: RANKLAR[r].id, no: r, basamak: basamak(l.i), get ad() { return adYaz(this.i); }, p: l.p, efsane: l.i >= SON, seri: l.seri && {...l.seri}, koruma: l.kor, en: l.en, sezonEn: l.sEn, oyun: l.sOyun}; }
/** Eşleşme ve rakip gücü için tek sayı: 0 Mahalle 3 .. 18 Efsane, Efsane'de her 100 puan +1 */
export const guc = (m = 'mac') => D[m].i + (D[m].i >= SON ? D[m].p / 100 : min(.99, D[m].p / 100));
/** İki merdivenin ortak motoru. d: işaretli puan. Döner: olay adı */
function isle(l, kazandi, d) {
  let olay = ''; l.sOyun++;
  if (l.seri) {
    if (kazandi) l.seri.g++; else l.seri.k++;
    if (l.seri.g >= AYAR.terfiGalibiyet) { l.i++; l.p = 0; l.seri = null; l.kor = AYAR.koruma; olay = 'terfi'; }
    else if (l.seri.k >= AYAR.terfiKayip) { l.seri = null; l.p = AYAR.terfiSonrasi; olay = 'seriKayip'; } else olay = 'seri';
  } else {
    const t = l.p + (kazandi ? d : round(d * RANKLAR[rankNo(l.i)].kayip));
    if (l.i < SON && t >= 100) { if (l.i % 3 == 2) { l.p = 100; l.seri = {g: 0, k: 0}; olay = 'seriBasla'; } else { l.i++; l.p = min(AYAR.tasima, t - 100); olay = 'basamak'; } }
    else if (t < 0) { l.p = 0; if (l.i == 0 || l.i == AYAR.taban) olay = ''; else if (l.i % 3 == 0 && l.kor > 0) { l.kor--; olay = 'koruma'; } else { l.i--; l.p = AYAR.dusunce; olay = 'dustu'; } }
    else l.p = t;
  }
  l.en = max(l.en, l.i); l.sEn = max(l.sEn, l.i); return olay;
}
const ara = (a, k) => round(a[0] + (a[1] - a[0]) * cl(k, 0, 1));
export const puanDegisimi = (puan, hedef) => puan >= hedef ? ara(AYAR.kazanc, (puan / hedef - 1) / (AYAR.kazancTam - 1)) : -ara(AYAR.kayip, (1 - puan / hedef) / (1 - AYAR.kayipTam));

/* ---------- sezon: takvim ayı ---------- */
const ayAnahtar = t => { const d = new Date(t); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0'); };
const yumusak = i => i >= SON ? 14 : i >= 9 ? i - 3 : i >= 6 ? i - 1 : i;
/** Ay değiştiyse sezonu kapatır. Telefonun saati oynarsa:
    - geri giden saat sezon kapatmaz; iki günden az geri giderse (saat dilimi) hiçbir şey olmaz
    - yanlışlıkla ileri alınıp düzeltilen saat, arada oynanmadıysa eski rankı geri getirir
    - her ayın ödülü bir kez verilir; aynı ay yeniden biterse yalnız aradaki fark verilir */
export function sezonBak() {
  const z = simdi(), a = ayAnahtar(z); if (!D.sezon) D.sezon = a;
  if (a > D.sezon) {
    const once = {sezon: D.sezon, tek: {...D.tek}, mac: {...D.mac}}, odul = []; let oynandi = false;
    for (const m of ['tek', 'mac']) { const l = D[m]; if (l.sOyun >= AYAR.sezonEnAz) odul.push(...sezonOdulu(m, D.sezon, rankNo(l.sEn))); if (!l.sOyun) continue; oynandi = true;   // oynanmayan ay rank düşürmez
      l.i = yumusak(l.i); l.p = min(l.p, 30); l.seri = null; l.kor = AYAR.koruma; l.sEn = l.i; l.sOyun = 0; }
    if (oynandi) { D.geri = once; D.kapanan = {sezon: D.sezon, tek: once.tek.sEn, odul}; } D.sezon = a; teslim();
  } else if (a < D.sezon && z < D.sonZaman - 2 * 864e5) {
    if (D.geri && D.geri.sezon >= a && !D.tek.sOyun && !D.mac.sOyun) { D.tek = D.geri.tek; D.mac = D.geri.mac; D.kapanan = null; }
    D.geri = null; D.sezon = a; D.sonZaman = z;
  }
  D.sonZaman = max(D.sonZaman, z); return D.sezon;
}
function sezonOdulu(m, s, r) {
  const k = m + s, eski = D.odullenen[k] ? D.odullenen[k] - 1 : -1; if (r <= eski) return []; D.odullenen[k] = r + 1;   // 0 "ödül yok" demektir, o yüzden bir fazlası yazılır
  const L = [], n = SEZON_ODUL[RANKLAR[r].id].elmas - (eski >= 0 ? SEZON_ODUL[RANKLAR[eski].id].elmas : 0), id = kollukId(m, RANKLAR[r].id);
  if (id) L.push({tur: 'kozmetik', id, neden: 'sezon', sezon: s}); if (n > 0) L.push({tur: 'elmas', n, neden: 'sezon'}); D.bekleyen.push(...L); return L;
}
/** Ekran için: {ad: 'Aralık', gun: ayın bitmesine kalan gün, kapanan, odul: bu sezonki en iyi rankın ödülü} */
export function sezon(m = 'tek') {
  const z = new Date(simdi()), son = new Date(z.getFullYear(), z.getMonth() + 1, 0).getDate(), r = RANKLAR[rankNo(D[m].sEn)].id, sonraki = RANKLAR[min(6, rankNo(D[m].sEn) + 1)].id;
  const p = k => ({rank: k, kolluk: kollukId(m, k), elmas: SEZON_ODUL[k].elmas}); return {ad: ayAd(+D.sezon.slice(5) - 1), gun: son - z.getDate() + 1, en: D[m].sEn, enAd: adYaz(D[m].sEn), oyun: D[m].sOyun, eksik: max(0, AYAR.sezonEnAz - D[m].sOyun), odul: p(r), sonraki: p(sonraki), kapanan: D.kapanan && {...D.kapanan, ad: ayAd(+D.kapanan.sezon.slice(5) - 1), enAd: adYaz(D.kapanan.tek), rank: RANKLAR[rankNo(D.kapanan.tek)].id}};
}
export function sezonGoruldu() { D.kapanan = null; yaz(); }

/* ---------- rekorlar ---------- */
/** e: {p, b, s, k, c, t, n}. İlk 10'a girdiyse sırasını (1..10) döner, girmediyse 0 */
function rekorYaz(e) {
  if (!e.p) return 0; const L = D.liste, a = ayAnahtar(e.t || simdi()); L.push(e); L.sort((x, y) => y.p - x.p || y.t - x.t); const s = L.indexOf(e) + 1; if (L.length > 10) L.length = 10;
  if (e.k && !(D.kar[e.k]?.p >= e.p)) D.kar[e.k] = e; if (e.c && !(D.saha[e.c]?.p >= e.p)) D.saha[e.c] = e;
  if (D.ay?.a != a || D.ay.p < e.p) D.ay = {...e, a}; if (e.s && !(D.seri?.s >= e.s)) D.seri = e; if (e.n && !(D.son?.n >= e.n)) D.son = e; D.t.enPuan = max(D.t.enPuan, e.p); D.t.enSeri = max(D.t.enSeri, e.s); return s > 10 ? 0 : s;
}
export function rekorlar() { return {liste: D.liste, kar: D.kar, saha: D.saha, ay: D.ay?.a == D.sezon ? D.ay : null, seri: D.seri, son: D.son, t: D.t}; }

/* ---------- başarımlar ---------- */
/** Yeni kazanılanları işler ve döner. Oyun sırasında da çağrılır: yeni yoksa dizi kurmaz */
const YOK = Object.freeze([]);
function basarimBak() {
  let y = YOK; for (const b of BASARIMLAR) if (!D.acik[b.id] && b.say(D.t) >= b.hedef) { D.acik[b.id] = simdi(); if (b.elmas) D.bekleyen.push({tur: 'elmas', n: b.elmas, neden: b.id}); if (b.esya) D.bekleyen.push({tur: 'esya', id: b.esya, neden: b.id}); (y = y == YOK ? [] : y).push(b); }
  if (y != YOK) teslim(); return y;
}
export const basarimVar = id => !!D?.acik[id];
/** Tek başarımın ilerlemesi: {metin, n, hedef} */
export const basarimDurum = id => { const b = BASARIMLAR.find(b => b.id == id); return {metin: b.metin, n: D ? min(b.hedef, b.say(D.t)) : 0, hedef: b.hedef}; };
export function say(ad, n) { if (!D || typeof D.t[ad] != 'number') return; D.t[ad] = n == null ? D.t[ad] + 1 : max(D.t[ad], n); for (const b of basarimBak()) { O?.yeni.push(b); haber?.(b); } }
export const basarimlar = () => BASARIMLAR.filter(b => !b.mac || ayar.karsilasma).map(b => ({id: b.id, ad: b.ad, metin: b.metin, rank: b.rank, hedef: b.hedef, elmas: b.elmas, esya: b.esya, n: min(b.hedef, b.say(D.t)), acik: D.acik[b.id] || 0}));

/* ---------- oyunun haber verdikleri ---------- */
export function oyunBasla({kar, saha, oran, rankli = true, benim = null}) { sezonBak(); O = {kar, saha, rankli, benim: benim || {kar: true, saha: true}, hedef: rankli ? hedefBul(kar, saha, oran) : 0, son: 0, yeni: []}; return O.hedef; }
export const oyunHedefi = () => O ? O.hedef : 0;
export function basket({puan = 0, seri = 0, son = false, temiz = false, uzak = false, oran}) {
  if (!O) return; const t = D.t; t.basket++; if (temiz) t.temiz++; if (uzak) t.uzak++; if (son) { t.son++; O.son++; if (O.son > t.enSon) t.enSon = O.son; } if (seri > t.enSeri) t.enSeri = seri; if (O.rankli && puan > t.enPuan) t.enPuan = puan;
  if (O.rankli && oran > 0) O.hedef = max(O.hedef, hedefBul(O.kar, O.saha, oran));       // oyun ortasında telefonu çevirmek hedefi kolaylaştırmasın
  for (const b of basarimBak()) { O.yeni.push(b); haber?.(b); }
}
/** Tek kişilik merdivende bir oyunun etkisi: olay adı */
function tekIsle(p, hedef) { if (!D.tek.sOyun && !D.mac.sOyun) D.t.sezon++; const o = isle(D.tek, p >= hedef, puanDegisimi(p, hedef)); D.t.rank = max(D.t.rank, rankNo(D.tek.i)); return o; }
const giris = g => ({p: sayi(g.puan), b: sayi(g.basket), s: sayi(g.seri), k: O.kar, c: O.saha, t: simdi(), n: O.son});
function bitir(g, yarim) {
  if (!O) return null; const o = O, e = giris(g); O = null; D.yarim = null; if (yarim && !e.b) return null; D.t.oyun++; D.t.puan += e.p; if (o.benim.kar) D.t.kar[o.kar] = (D.t.kar[o.kar] || 0) + 1; if (o.benim.saha) D.t.saha[o.saha] = (D.t.saha[o.saha] || 0) + 1;
  if (!o.rankli) { o.yeni.push(...basarimBak()); yaz(); return null; }
  const once = durum(), kazandi = e.p >= o.hedef, say = !yarim || kazandi || e.b >= AYAR.yarimSayilir; const olay = say ? tekIsle(e.p, o.hedef) : 'sayilmaz';
  const rekor = rekorYaz(e), s = {m: 'tek', kazandi, degisim: degisim(once, durum()), hedef: o.hedef, puan: e.p, once, simdi: durum(), olay, yeni: o.yeni, rekor}; s.yeni.push(...basarimBak()); yaz(); return s;
}
/** Ekranda görünen puan farkı; terfi serisinde 0 */
const degisim = (a, b) => a.seri || b.seri && a.i == b.i && a.p == 100 ? 0 : a.i == b.i ? b.p - a.p : (b.i - a.i) * 100 + b.p - a.p;
export const oyunBitti = g => bitir(g, false);
export const oyunBirak = g => bitir(g, true);
export function araKayit(g) { if (!D) return; D.yarim = O?.rankli && g.puan ? {...giris(g), h: O.hedef} : null; yaz(); }

/* ---------- karşılaşma ---------- */
export function macBasla(rakipGuc = 0) { D.macYarim = cl(+rakipGuc || 0, 0, 40); yaz(); }
export function macBitti({kazandi = false, berabere = false, rakipGuc, fark = 0}) {
  D.macYarim = null; sezonBak(); const l = D.mac, once = durum('mac'), A = AYAR.mac, ust = (typeof rakipGuc == 'number' && Number.isFinite(rakipGuc) ? cl(rakipGuc, 0, 40) : guc('mac')) - guc('mac'); let olay = '';
  if (!l.sOyun && !D.tek.sOyun) D.t.sezon++; D.t.macO++;
  if (berabere) l.sOyun++;                               // berabere terfi serisini de ilerletmez
  else { if (kazandi) D.t.macG++; const f = A.fark * cl(+fark || 0, 0, 1); olay = isle(l, kazandi, kazandi ? round(cl(A.kazanc + ust * A.egim + f, A.enAz, A.enCok)) : -round(cl(A.kayip - ust * A.egim + f, A.enAz / 2, A.enCok * .75))); D.t.rank = max(D.t.rank, rankNo(l.i)); }
  const s = {m: 'mac', kazandi, berabere, degisim: degisim(once, durum('mac')), hedef: 0, puan: 0, once, simdi: durum('mac'), olay, yeni: [...basarimBak()], rekor: 0}; yaz(); return s;
}
if (typeof document != 'undefined') { const k = () => yaz(); document.addEventListener('visibilitychange', () => { if (document.hidden) k(); }); addEventListener('pagehide', k); }
/** Deneme betikleri için: bütün kayıt */
export const _kayit = () => D;
