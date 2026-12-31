/* Meydan: arkadaşına sunucusuz meydan okuma ve haftanın sahası. Ekranları kendisi kurar (meydan.css), kuralları oyun.js'te kalır.

   meydanKur({oyna(m), tekrar(), ev(), hal(), kar(), saha(), puan(), sonHazir(ms), ses, kimlik?, adYaz?})   açılışta bir kez
       kimlik() -> {ad, no, renk: [govde, serit, yazi]}   oyuncunun adı ve forması. Verilmezse ad burada saklanır, forma karaktere göre seçilir
       adYaz(ad)                                          ad bu ekranda değiştirilirse çağrılır
   gelenBak()          adresteki #m-... kodunu okur, davet ekranını açar (oyun sürüyorsa bitmesini bekler)
   basladi(serbest)    her oyunun başında          kare(puan)   her karede; yalnız sayı değişince ekrana yazar
   bitti(o) -> bool    oyun bitince; true ise sonuç ekranını bu dosya açtı. o: {puan, basket, yildiz, kar, saha}
   evde()              ana sayfaya dönünce         acik()       bu dosyanın bir ekranı açık mı          tus(e)  tuş bu dosyayı ilgilendiriyorsa true
   perde(yari, px)     yan ekranda ortak sahanın iki yanını örter; yari 0 ise kapalı

   Kopyalama yalnız dokunuş içinde denenir; izin verilmezse yazı seçili bırakılır. alert, prompt, paylaş menüsü, yeni pencere kullanılmaz. */
import {kaydet} from './sekme.js';
import {KARAKTERLER} from './karakter.js';
import {SAHALAR, SIMGE} from './saha.js';
import {Z, tohumYeni} from './dizi.js';
import {kodla, kisaKod, coz, adTemizle, adGoster, AD_EN} from './kod.js';
import * as H from './tekrar.js';
import {ozellik, KURALLAR} from './kayit.js';
import {IKON} from './soyunma.js';
import {t, dilUygula} from './dil.js';
import {yazimKur} from './klavye.js';

/** Oyunun herkese açık adresi (# işareti olmadan). Boşsa bağlantı yerine kod paylaşılır. Sayfa çerçeve içinde kendi adresini bilemez, tahmin etmeyin */
export const ADRES = 'https://shootlagame.github.io/';
/** Forma bilgisi verilmezse kullanılan renkler ve numara */
const FORMA = {yedi: ['#ffc44d', '#7a3f98', '#fff3dc', 7], kule: ['#35b56a', '#fff3dc', '#fff3dc', 22], firtina: ['#e8394a', '#34459f', '#fff3dc', 3], keskin: ['#22a6a1', '#ffd23f', '#fff3dc', 10], nine: ['#9a78d8', '#fff3dc', '#fff3dc', 65], robo: ['#d9d4e6', '#4a4478', '#1b0f2b', 1], dino: ['#86cc3c', '#7446d6', '#fff3dc', 8], zuzu: ['#ff5f9d', '#7dfff0', '#fff3dc', 51], maske: ['#2456d8', '#e2304a', '#fff3dc', 99]};
const hata = h => t('kodHata.' + h);   // bos, bozuk, surum, olmaz
const $ = i => document.getElementById(i), goster = (e, a) => { if (e) e.hidden = !a; };
const svg = s => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${s}</svg>`;
const FLAMA = svg('<path d="M5 21.500V3"/><path d="M5 4h13.500l-3.500 4.500 3.500 4.500H5z" fill="currentColor"/>');

/* ---------- oyuncu ---------- */
const DEPO = 'shootladeneme-meydan'; let I = null, kendi = {ad: ''};
try { kendi.ad = adTemizle(JSON.parse(localStorage.getItem(DEPO))?.ad || ''); } catch {}
function kimlik(kar) { const k = I.kimlik?.(), f = FORMA[kar] || FORMA.yedi; return {ad: adTemizle(k?.ad ?? kendi.ad), no: k?.no ?? f[3], renk: k?.renk || f.slice(0, 3)}; }
function adKaydet(ad) { kendi.ad = ad; if (I.adYaz) I.adYaz(ad); else kaydet(DEPO, JSON.stringify({v: 1, ad})); }

/** Küçük forma resmi. Renkler kod.js'ten yalnız #rgb biçiminde gelir, yine de denetlenir */
const renkOk = r => /^#[0-9a-f]{3,6}$/i.test(r) ? r : '#fff3dc';
const forma = (o, cls = '') => { const [a, b, c] = o.renk.map(renkOk), n = Math.min(99, Math.max(0, o.no | 0)); return `<svg class="mForma ${cls}" viewBox="0 0 48 48" aria-hidden="true"><path d="M14 5c1 5 2.500 7.500 10 7.500S33 10 34 5l6 2.500c-1 6 0 10 3.500 13.500L42 44H6L4.500 21C8 17.500 9 13.500 8 7.500z" fill="${a}" stroke="#1b0f2b" stroke-width="3.500" stroke-linejoin="round"/><path d="M14 5c1 5 2.500 7.500 10 7.500S33 10 34 5M7.500 39h33" fill="none" stroke="${b}" stroke-width="3.500"/><text x="24" y="34" text-anchor="middle" font-size="${n > 9 ? 19 : 22}" fill="${c}" stroke="#1b0f2b" stroke-width="3" paint-order="stroke" stroke-linejoin="round">${n}</text></svg>`; };
const yaz = (e, m) => { e.textContent = m; }, yer = o => `${t('genel.yer', {saha: SAHALAR.find(s => s.id == o.saha).ad, kar: KARAKTERLER[o.kar].ad})}${o.cilgin && o.saha != 'sokak' ? '. ' + KURALLAR[o.saha] : ''}`;
/** Hafta sonuç kartı açıkken değiştiyse "Tekrar" yeni haftayı açar */
const tekrar = () => mac?.tur == 'hafta' && mac.hafta != H.haftaNo() ? haftaOyna() : I.tekrar();

/* ---------- durum ---------- */
let mac = null;            // sürmekte olan özel maç: {tur: 'meydan' | 'hafta', tohum, kar, saha, hafta?, rakip, onceki}
let son = null;            // biten son oyun: {tohum, kar, saha, olay, sure, puan, basket, uygun}
let davet = null, bekleyen = null, gonder = null, ri = 0, rBit = false, yP = -1, yD = '';

/* ---------- kurulum ---------- */
export function meydanKur(iste) {
  I = iste; const kap = document.createElement('div'); kap.id = 'meydan';
  kap.innerHTML = `
<div id="pMeydan" class="ortu" hidden><section class="panel"><h2 data-t="meydan.baslik"></h2>
  <div class="mKod"><label for="mGiris" data-t="meydan.kodGeldi"></label><div class="sira"><input id="mGiris" type="text" data-t-p="meydan.yapistir" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" enterkeyhint="go" maxlength="4000"><button id="mAc" class="ikinci" data-t="meydan.ac"></button></div><p id="mHata" role="alert"></p></div>
  <p id="mNasil" data-t="meydan.nasil"></p>
  <div id="mHafta"><span class="mUst"><b data-t="kip.hafta.ad"></b><small id="mKalan"></small></span><p id="mNe"></p><p id="mEn"></p><button id="mHaftaOyna" class="ana">${SIMGE.oyna}<span data-t="genel.oyna"></span></button></div>
  <button class="ikinci" data-kapat data-t="genel.kapat"></button></section></div>
<div id="pDavet" class="ortu" hidden><section class="panel"><h2 id="dBas"></h2><div id="dKart" class="mKart"><i></i><span><b></b><small></small></span><strong></strong></div><p id="dNot"></p><button id="dKabul" class="ana"></button><button class="ikinci" data-kapat data-t="davet.simdiDegil"></button></section></div>
<div id="mSonuc" class="ortu" hidden><section class="panel"><h2 id="sBas"></h2><div id="sIki"><div><i></i><span></span><b></b></div><em>-</em><div><i></i><span></span><b></b></div></div><p id="sFark"></p><p id="sYil"></p>
  <button id="sAna" class="ana"></button><div class="sira"><button id="sBir" class="ikinci"></button><button id="sEv" class="ikinci" data-t="genel.anaSayfa"></button></div></section></div>
<div id="pGonder" class="ortu" hidden><section class="panel"><h2 id="gBas"></h2>
  <div id="gVar"><div class="mKart"><i id="gForma"></i><span><input id="gAd" type="text" data-t-l="gonder.adin" data-t-p="genel.adinYaz" autocomplete="off" autocorrect="off" autocapitalize="words" spellcheck="false" enterkeyhint="done" maxlength="24"><u class="gSay" aria-hidden="true"></u><small id="gYer"></small></span><strong id="gPuan"></strong><button id="gTamam" class="ana" data-t="genel.tamam"></button></div>
  <p id="gNot"></p><textarea id="gKod" readonly rows="5" data-t-l="gonder.kod"></textarea><button id="gKopya" class="ana"></button><button id="gYalniz" class="ikinci"></button><p id="gKisa"><span data-t="gonder.sozle"></span> <b></b></p></div>
  <div id="gYok"><p data-t="gonder.yanEkran"></p><button id="gBasla" class="ana" data-t="gonder.basla"></button></div>
  <button class="ikinci" data-kapat data-t="genel.kapat"></button></section></div>
<div id="mPerde" aria-hidden="true" hidden><i></i><i></i></div>`;
  dilUygula(kap); $('bekle').before(kap); document.body.prepend($('mPerde')); $('c').after($('mPerde'));
  const rak = document.createElement('div'); rak.id = 'mRakip'; rak.hidden = true; rak.innerHTML = '<i></i><span></span><b></b>'; $('saat').append(rak);
  const sn = document.createElement('button'); sn.id = 'sonMeydan'; sn.className = 'ikinci'; sn.innerHTML = `<i>${FLAMA}</i><span></span>`; $('sonSira').prepend(sn);

  const bas = (id, f) => $(id).addEventListener('click', e => { e.currentTarget.blur(); f(); });
  bas('mHaftaOyna', haftaOyna); bas('mAc', girisAc);
  $('mGiris').addEventListener('input', () => { hataYaz(''); if (/m-[0-9A-Za-z]{18,}/.test($('mGiris').value)) { const c = coz($('mGiris').value); if (!c.hata) davetAc(c); } });   // yapıştırınca kendiliğinden açılır
  bas('dKabul', () => { const d = davet; if (d) oyna({tur: 'meydan', tohum: d.tohum, kar: d.kar, saha: d.saha, cilgin: d.cilgin, rakip: d}); });
  bas('sonMeydan', () => { if (I.sonHazir(250)) { I.ses.dugme(); gonderAc(null); } });
  bas('gBasla', () => oyna({tur: 'meydan', tohum: tohumYeni(), kar: I.kar(), saha: I.saha(), cilgin: Z.cilgin, rakip: null}));
  bas('gKopya', () => kopyala()); bas('gYalniz', () => kopyala(true)); $('gKod').addEventListener('focus', () => sec());
  const say = () => { $('pGonder').querySelector('.gSay').textContent = `${adTemizle($('gAd').value).length}/${AD_EN}`; }; yazimKur($('pGonder'), say).bagla($('gAd')); bas('gTamam', () => { $('gAd').blur(); I.ses.dugme(); });   // telefonda yazarken yalnız kutu, sayaç ve Tamam kalır
  $('gAd').addEventListener('input', e => { const g = e.target; if (!e.isComposing && g.value.length > AD_EN && adTemizle(g.value).length == AD_EN) g.value = g.value.slice(0, AD_EN); say(); adKaydet(adTemizle($('gAd').value)); gonderCiz(true); }); $('gAd').addEventListener('blur', () => { const a = adTemizle($('gAd').value); $('gAd').value = a ? adGoster(a) : ''; });
  bas('sAna', () => { if (!I.sonHazir(250)) return; if (son?.basket && mac?.rakip && mac.tur == 'meydan') { gonderAc(mac.rakip); kopyala(); } else tekrar(); });
  bas('sBir', () => { if (!I.sonHazir(250)) return; if (mac?.tur == 'hafta') { I.ses.dugme(); gonderAc(null); } else tekrar(); }); bas('sEv', () => { if (I.sonHazir(400)) I.ev(); });
  for (const p of ['pMeydan', 'pDavet', 'pGonder']) $(p).addEventListener('click', e => { if (e.target.id == p && !e.target.classList.contains('yaziyor') || e.target.closest('[data-kapat]')) { kapat(p); I.ses.dugme(); } });
  addEventListener('hashchange', gelenBak);
}
const PANEL = ['pMeydan', 'pDavet', 'pGonder', 'mSonuc'];
function ac(id) { for (const p of PANEL) if (p != id && !(p == 'mSonuc' && id == 'pGonder')) goster($(p), false); goster($(id), true); }
/** Sonuç kartının üstüne davet açılmış olabilir: kapanınca kart geri gelir, yoksa ekranda düğme kalmazdı */
function kapat(id) { goster($(id), false); document.activeElement?.blur?.(); if (id != 'pGonder' && I.hal() == 'bitti' && $('son').hidden) goster($('mSonuc'), true); }
/** Meydan okuma ekranı: kod yapıştırma ve haftanın sahası */
export function sayfa() { evCiz(); ac('pMeydan'); I.ses.dugme(); }
export const acik = () => PANEL.some(p => $(p) && !$(p).hidden);
export function tus(e) {
  const g = e.target.closest?.('input,textarea'); if (!g && !acik()) return false;
  if (e.key == 'Escape') { for (const p of ['pGonder', 'pDavet', 'pMeydan']) if (!$(p).hidden) { kapat(p); return true; } if (!$('mSonuc').hidden) I.ev(); }
  else if (e.key == 'Enter' && !e.repeat) { if (g?.id == 'mGiris') girisAc(); else if (g) g.blur(); else if (e.target.tagName != 'BUTTON') (!$('mSonuc').hidden && $('pGonder').hidden ? $('sBir') : !$('pDavet').hidden ? $('dKabul') : null)?.click(); }
  return true;
}

/* ---------- gelen davet ---------- */
export function gelenBak() {
  let h = ''; try { h = decodeURIComponent(location.hash.slice(1)); } catch {} if (!/^m-|^k-/.test(h)) return;
  const c = coz(h.replace(/^k-/, '')); try { history.replaceState(null, '', location.pathname + location.search); } catch {}
  bekleyen = c; const s = I.hal(); if (s == 'ev' || s == 'bitti') bekleyenAc();
}
let sonHata = ''; const hataYaz = h => { sonHata = h; yaz($('mHata'), h ? hata(h) : ''); };
function bekleyenAc() { const c = bekleyen; bekleyen = null; if (!c) return; if (c.hata) { evCiz(); hataYaz(c.hata); ac('pMeydan'); } else davetAc(c); }
function girisAc() { const c = coz($('mGiris').value); if (c.hata) { hataYaz(c.hata); I.ses.hayir(); } else davetAc(c); }
function davetAc(c) { davet = c; $('mGiris').value = ''; $('mGiris').blur(); davetCiz(); ac('pDavet'); I.ses.dugme(); }
function davetCiz() {
  const c = davet, ad = adGoster(c.ad, t('meydan.arkadasin')), k = $('dKart'), kisa = c.tur == 'kisa';
  yaz($('dBas'), t(c.karsi ? 'davet.karsilik' : 'davet.okuyor', {ad})); k.children[0].innerHTML = kisa ? FLAMA : forma(c); k.children[0].className = kisa ? 'bos' : ''; yaz(k.querySelector('b'), ad); yaz(k.querySelector('small'), yer(c)); yaz(k.querySelector('strong'), c.puan);
  const f = c.karsi ? c.puan - c.karsi.puan : 0; yaz($('dNot'), c.karsi ? t(f > 0 ? 'davet.gecildi' : f < 0 ? 'davet.onde' : 'davet.esit', {ad: adGoster(c.karsi.ad, t('genel.sen')), puan: c.karsi.puan, n: Math.abs(f)}) : t(kisa ? 'davet.kisa' : 'davet.uzun'));
  yaz($('dKabul'), t(c.karsi ? 'mac.rovans' : 'davet.kabul'));
}

/* ---------- maç ---------- */
function oyna(m) { mac = m; for (const p of PANEL) goster($(p), false); goster($('son'), false); document.activeElement?.blur?.(); I.oyna(m); }
export function haftaOyna() { const w = H.haftaTanimi(), e = H.haftaEnIyi(w.hafta), c = e?.kod ? coz(e.kod) : null; oyna({...w, rakip: c && !c.hata ? {...c, ad: '', benim: true} : null}); }
export function basladi(serbest) {
  if (Z.tur == 'oyun' || Z.tur == 'cilgin' || serbest) mac = null; for (const p of PANEL) goster($(p), false);
  if (mac?.tur == 'hafta') { const e = H.haftaEnIyi(mac.hafta), c = e?.kod ? coz(e.kod) : null; mac.rakip = c && !c.hata ? {...c, benim: true} : null; }   // her denemede en iyi oyunla yarışılır
  const r = mac?.rakip, e = $('mRakip'); ri = 0; rBit = false; yP = -1; yD = ''; goster(e, !!r); e.className = '';
  if (r) { e.children[0].innerHTML = r.benim ? SIMGE.yildiz : r.olay ? forma(r) : FLAMA; e.children[0].className = r.benim || !r.olay ? 'bos' : ''; rakipAd(); kare(0); }
}
function rakipAd() { const r = mac?.rakip, c = $('mRakip').children; if (r) { yaz(c[1], r.benim ? t('genel.enIyin') : r.olay ? adGoster(r.ad) : t('meydan.hedef')); c[2].dataset.son = t('meydan.bitti'); } }
/** Rakibin puanı, onun oyununda aynı saniyede kaçsa o. Yalnız değişince ekrana dokunur */
export function kare(puan) {
  const r = mac?.rakip; if (!r) return; const o = r.olay, e = $('mRakip'); if (o) while (ri < o.length && o[ri][0] <= Z.gecen) ri++;
  const p = o ? ri ? o[ri - 1][1] : 0 : r.puan, d = p > puan ? 'onde' : p < puan ? 'geride' : '';
  if (p != yP) { const ilk = yP < 0; yP = p; yaz(e.children[2], p); if (!ilk) { e.children[2].className = ''; void e.offsetWidth; e.children[2].className = 'z'; } }
  if (o && !rBit && Z.gecen >= r.sure) { rBit = true; yD = '?'; } if (d != yD.split(' ')[0] || yD == '?') { yD = d + (rBit ? ' son' : ''); e.className = yD; }
}
const meydanAd = () => yaz($('sonMeydan').lastElementChild, t(!son || son.uygun ? 'meydan.meydanOku' : 'meydan.meydanMaci')); let sonucO = null;
export function bitti(o) {
  son = {tohum: Z.tohum, kar: o.kar, saha: o.saha, cilgin: Z.cilgin, olay: Z.olay.slice(), sure: Z.gecen, puan: o.puan, basket: o.basket, uygun: Z.uygun};
  goster($('sonMeydan'), o.basket > 0 && ozellik('meydan') && Z.tur != 'cilgin'); meydanAd(); if (!mac || (mac.tur == 'meydan' && !mac.rakip)) { if (bekleyen) bekleyenAc(); return false; }   // oyun sürerken gelen davet şimdi açılır, altında bitiş kartı durur
  for (const i of ['super', 'ipucu', 'el']) goster($(i), false);
  sonucO = {...o, h: mac.tur == 'hafta' ? H.haftaBitti(mac.hafta, {puan: o.puan, basket: o.basket, kod: o.basket ? kodYap(null) : ''}) : null}; sonucCiz(); goster($('mSonuc'), true); if (bekleyen) bekleyenAc(); return true;
}
/** Sonuç kartının içi; dil değişince de çağrılır, kaydı ellemez */
function sonucCiz() {
  const o = sonucO, h = o.h, ben = {...kimlik(o.kar), puan: o.puan}, r = mac.rakip, iki = $('sIki').children, taraf = (e, k, ad) => { e.children[0].innerHTML = k.svg || forma(k); e.children[0].className = k.svg ? 'bos' : ''; yaz(e.children[1], ad); yaz(e.children[2], k.puan); };
  goster(iki[1], true); goster(iki[2], true);
  if (h) {
    const f = o.puan - h.onceki;
    yaz($('sBas'), !o.basket ? t('son.girmedi') : h.yeni ? t(h.onceki ? 'sonuc.haftaEnIyi' : 'sonuc.haftaBasla') : t('kip.hafta.ad'));
    taraf(iki[0], ben, t('sonuc.buOyun')); taraf(iki[2], {svg: SIMGE.yildiz, puan: h.puan}, t('genel.enIyin')); yaz($('sFark'), h.yeni && h.onceki ? t('sonuc.gectin', {n: f}) : !h.yeni && f < 0 ? t('sonuc.kaldi', {n: -f}) : H.haftaKalan());
    if (!h.onceki) { goster(iki[1], false); goster(iki[2], false); } yaz($('sAna'), t('genel.tekrar')); yaz($('sBir'), t('meydan.meydanOku')); goster($('sBir'), o.basket > 0);
  } else {
    const f = o.puan - r.puan; yaz($('sBas'), t(f > 0 ? 'sonuc.kazandin' : f < 0 ? 'sonuc.kaybettin' : 'sonuc.berabere')); taraf(iki[0], ben, t('genel.sen')); taraf(iki[2], r.olay ? r : {svg: FLAMA, puan: r.puan}, r.olay ? adGoster(r.ad) : t('meydan.hedef'));
    yaz($('sFark'), f ? t('sonuc.fark', {n: Math.abs(f)}) : t('sonuc.esit')); yaz($('sAna'), t(o.basket ? 'sonuc.karsilik' : 'sonuc.birDaha')); yaz($('sBir'), t('sonuc.birDaha')); goster($('sBir'), o.basket > 0);
  }
  iki[0].className = o.puan >= (r ? r.puan : 0) ? 'v' : ''; iki[2].className = r && r.puan >= o.puan ? 'v' : ''; $('sYil').innerHTML = `<span class="yil"><i>${SIMGE.yildiz}</i><b>+${o.yildiz | 0}</b></span>${o.elmas ? ` <span class="yil elm"><i>${IKON.elmas}</i><b>+${o.elmas}</b></span>` : ''}`;
}
/** Dil değişti: açık olan ekranlar. Gönderilecek ileti de gönderenin yeni dilinde yazılır; kod aynı kalır */
export function dilYenile() {
  const hd = sonHata; if (!$('pMeydan').hidden) { evCiz(); hataYaz(hd); } if (davet && !$('pDavet').hidden) davetCiz(); if (!$('mSonuc').hidden && sonucO && mac) sonucCiz(); if (gonder && !$('pGonder').hidden) gonderYaz(); meydanAd(); rakipAd();
}
export function evde() { mac = null; for (const p of PANEL) goster($(p), false); goster($('mRakip'), false); if (bekleyen) bekleyenAc(); }
function evCiz() {
  const w = H.haftaTanimi(), e = H.haftaEnIyi(w.hafta); yaz($('mKalan'), H.haftaKalan()); yaz($('mNe'), yer({...w, cilgin: true})); goster($('mHafta'), ozellik('kip')); goster($('mNasil'), ozellik('kip')); yaz($('mEn'), e ? t('meydan.enIyi', {puan: e.puan, n: e.deneme}) : t('meydan.ayniSira')); hataYaz('');
}

/* ---------- gönderme ---------- */
const kodYap = karsi => kodla({...son, ...kimlik(son.kar), karsi: karsi ? {ad: karsi.ad, puan: karsi.puan} : null});
function metinYap(kod, karsi) {
  const ben = son.puan, sen = karsi?.puan, p = (karsi ? t(ben > sen ? 'mesaj.gectim' : ben == sen ? 'mesaj.berabere' : 'mesaj.yetmedi', {ben, sen}) : t('mesaj.ilk', {n: ben})) + ' ' + t(karsi && ben <= sen ? 'mesaj.rovans' : 'mesaj.gecebilir');
  return ADRES ? `${p} ${ADRES}#${kod}` : `${p} ${t('mesaj.yapistir', {kod})}`;
}
function gonderAc(karsi) {
  gonder = {karsi}; const uy = son?.uygun && son.basket > 0; goster($('gVar'), uy); goster($('gYok'), !uy); gonderYaz(true); ac('pGonder');
}
function gonderYaz(ilk) { yaz($('gBas'), t(gonder.karsi ? 'sonuc.karsilik' : 'meydan.meydanOku')); if (!$('gVar').hidden) gonderCiz(!ilk); }
function gonderCiz(yalnizKod) {
  const k = kimlik(son.kar), kod = kodYap(gonder.karsi); if (!yalnizKod) $('gAd').value = k.ad ? adGoster(k.ad) : ''; $('gForma').innerHTML = forma(k); yaz($('gYer'), yer(son)); yaz($('gPuan'), son.puan);
  $('gKod').value = metinYap(kod, gonder.karsi); yaz($('gKisa').lastElementChild, kisaKod(son)); yaz($('gNot'), t(ADRES ? 'gonder.not' : 'gonder.notKod')); yaz($('gKopya'), t('gonder.kopyala')); yaz($('gYalniz'), t('gonder.yalniz'));
}
function sec(kod) { const g = $('gKod'), i = kod ? g.value.search(/m-[0-9A-Za-z]+$/) : 0; try { g.setSelectionRange(Math.max(0, i), g.value.length); } catch {} }
let kopyaS = 0;
async function kopyala(kod) {
  const g = $('gKod'), n = ++kopyaS, dug = $(kod ? 'gYalniz' : 'gKopya'), metin = kod ? /m-[0-9A-Za-z]+/.exec(g.value)[0] : g.value; let tamam = false;
  try { await Promise.race([navigator.clipboard.writeText(metin), new Promise((_, r) => setTimeout(r, 1500))]); tamam = true; } catch {}
  if (n != kopyaS || $('pGonder').hidden) return;
  if (tamam) { yaz(dug, t('gonder.kopyalandi')); yaz($('gNot'), t('gonder.simdi')); I.ses.gorev(); setTimeout(() => { if (n == kopyaS) yaz(dug, t(kod ? 'gonder.yalniz' : 'gonder.kopyala')); }, 2200); }
  else { g.focus(); sec(kod); yaz($('gNot'), t('gonder.izinYok')); }
}

/* ---------- yan ekranda ortak saha ---------- */
export function perde(yari, px) { const e = $('mPerde'); if (!e) return; goster(e, yari > 0); if (yari > 0) e.style.setProperty('--g', Math.max(0, innerWidth / 2 - yari * px) + 'px'); }
