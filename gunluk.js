/* Günlük ödül: her gün bir ödül, yedi günlük yol, dört ayrı hafta (28 gün) dönüşümlü.
   Üç bölüm: 1) ödül tablosu  2) saf tarih mantığı (ekran ve depo bilmez, tek başına sınanır)  3) ekran.
   Para, forma ve oyun kurallarını bilmez: gunlukKur'a verilen give / owns işlevleriyle konuşur.

   KULLANIM
     const gunluk = gunlukKur({
       give(r),        // ödülü ver ve hemen kaydet. r: {tur:'yildiz',n} | {tur:'elmas',n} | {tur:'esya',id:'top.karpuz',tip:'top',kimlik:'karpuz',ad,nadir}
                       //   eşya için false dönerse yerine yıldız verilir (ikinci give çağrısı)
       owns(id),       // oyuncuda bu eşya var mı? varsa yerine yıldız verilir
       known(id),      // (isteğe bağlı) oyunda böyle bir eşya var mı? yoksa yerine yıldız verilir
       evde(),         // ana sayfa açık ve başka panel yok mu? kart yalnız o zaman kendiliğinden açılır
       kendiAc(),      // (isteğe bağlı) kart kendiliğinden açılabilir mi? örneğin ilk oyundan sonra
       alindi(liste),  // (isteğe bağlı) ödül verildikten sonra: sayaçları tazele
       ses(ad),        // (isteğe bağlı) 'ac' | 'al' | 'buyuk' | 'kapat'
       resim(id),      // (isteğe bağlı) eşyanın kendi resmi (canvas ya da html); bir kez sorulur, boş dönerse buradaki çizim kullanılır
       simdi(),        // (isteğe bağlı, deneme için) Date.now yerine
     });
     gunluk.giris()    // uygulama açıldı ya da arka plandan döndü: günde en çok bir kez kart açılabilir
     gunluk.ev()       // oyundan ana sayfaya dönüldü: kartı kapatır, yalnız noktayı tazeler, ASLA kart açmaz
     gunluk.ac() / gunluk.kapat() / gunluk.acik() / gunluk.durum() */

import {kaydet} from './sekme.js';
import {t, dilUygula, yaziBagla} from './dil.js';
/* ================= 1. ÖDÜL TABLOSU ================= */
/** Eşyalar. Anahtar 'tür.kimlik': forma.js'teki TURLER tablosuyla birebir aynı. Yalnız mağazada yıldızla ya da elmasla açılanlar seçildi;
    başarımla açılan eşyalar burada dağıtılmaz, değerleri düşmesin. renk.safak yalnız buradan gelir. yerine: oyuncuda zaten varsa verilen YILDIZ (elmas değil: elmas az gelir) */
export const ESYA = {
  'top.karpuz':       {yerine: 40},
  'desen.damali':     {yerine: 30},
  'kuyruk.gokkusagi': {yerine: 60, nadir: true},
  'top.sampiyon':     {yerine: 20},
  'kuyruk.kalp':      {yerine: 40},
  'top.buz':          {yerine: 60, nadir: true},
  'top.pizza':        {yerine: 50},
  'desen.yildizli':   {yerine: 40},
  'top.gece':         {yerine: 80, nadir: true},
  'top.seker':        {yerine: 50},
  'kuyruk.yildiz':    {yerine: 40},
  'renk.safak':       {yerine: 100, nadir: true},
};
for (const id in ESYA) yaziBagla(ESYA[id], {ad: 'gunluk.esya.' + id});
const Y = n => ({tur: 'yildiz', n}), M = n => ({tur: 'elmas', n}), E = id => ({tur: 'esya', id});
/** Dört hafta, haftada yedi gün; her gün bir ya da iki parça. Güç yok: yalnız görünüş, yıldız; elmas yalnız 7. gün ve hep 10 (plan 18) */
const E10 = M(10);
export const HAFTALAR = [
  [[Y(5)],  [Y(8)],  [E('top.karpuz')],   [Y(10)], [Y(12)],  [E('desen.damali')],   [E('kuyruk.gokkusagi'), E10]],
  [[Y(6)],  [Y(10)], [E('top.sampiyon')], [Y(12)], [Y(14)],  [E('kuyruk.kalp')],    [E('top.buz'), E10]],
  [[Y(8)],  [Y(12)], [E('top.pizza')],    [Y(14)], [Y(16)],  [E('desen.yildizli')], [E('top.gece'), E10]],
  [[Y(10)], [Y(15)], [E('top.seker')],    [Y(18)], [Y(20)],  [E('kuyruk.yildiz')],  [E('renk.safak'), E10]],
];
/** Yedi gün ve daha uzun aradan sonra dönene tek küçük hediye */
export const DONUS = [Y(15)];
export const DONUS_ARA = 7, TUR = HAFTALAR.length * 7;

/** n: bugüne dek alınan ödül sayısı (0 = ilk gün). O günün parçaları; oyuncuda olan ya da tanınmayan eşya yıldıza döner */
export function odul(n, owns = () => false, known = () => true) { return cevir(HAFTALAR[Math.floor(n / 7) % HAFTALAR.length][n % 7], owns, known); }
function cevir(parcalar, owns, known) {
  const c = []; let yildiz = 0;
  for (const p of parcalar) { if (p.tur == 'esya' && (owns(p.id) || !known(p.id))) yildiz += ESYA[p.id].yerine; else c.push(p.tur == 'esya' ? {tur: 'esya', id: p.id, tip: p.id.split('.')[0], kimlik: p.id.split('.')[1], get ad() { return ESYA[p.id].ad; }, nadir: !!ESYA[p.id].nadir} : {...p}); }
  if (yildiz) c.unshift(Y(yildiz)); return c;
}

/* ================= 2. TARİH MANTIĞI (saf) =================
   Gün, oyuncunun kendi takvimindeki gündür ve tam sayıdır (1970'ten beri kaçıncı gün).
   durum = {v, n, son, alinan, engel, gordu, donusler, donusVar, kart, cevrilen}
     n        alınan ödül sayısı; gün kaçırmak bunu hiç değiştirmez
     son      son ödülün alındığı gün
     alinan   ödül alınmış günler: aynı gün iki kez ödül vermez, saat ileri geri alınsa da
     engel    son ödülden beri saat yüzünden boş geçilen günler: en çok ikisi beklenir, oyuncu uzun süre kilitli kalmaz
     cevrilen eşyası yıldıza dönmüş son ödüllerin sırası (kart doğru göstersin diye)
     gordu    oyunun son görüldüğü an (ms) */
const DEFTER = 60, EN_BEKLE = 2, tam = v => Number.isSafeInteger(v), gunler = (v, k) => Array.isArray(v) ? [...new Set(v.filter(tam))].slice(-k) : [];
/** Yerel takvim günü. Yaz saati ve saat dilimi sorun olmaz, çünkü yalnız yıl, ay, gün kullanılır */
export function gunNo(ms) { const d = new Date(ms); return Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5); }
export const bosDurum = () => ({v: 1, n: 0, son: null, alinan: [], engel: [], gordu: null, donusler: [], donusVar: false, kart: null, cevrilen: []});
/** Bozuk, eksik ya da yabancı kayıttan kurtarılabileni kurtarır */
export function temizle(v) {
  const s = bosDurum(); if (!v || typeof v != 'object') return s;
  if (tam(v.n) && v.n >= 0) s.n = v.n; if (tam(v.son)) s.son = v.son; s.alinan = gunler(v.alinan, DEFTER); s.engel = gunler(v.engel, EN_BEKLE + 1); s.donusler = gunler(v.donusler, 20); s.cevrilen = gunler(v.cevrilen, 7);
  if (Number.isFinite(v.gordu) && Math.abs(v.gordu) < 8.64e15) s.gordu = v.gordu; s.donusVar = v.donusVar === true; if (tam(v.kart)) s.kart = v.kart;
  if (s.n > 0 && s.son === null && s.alinan.length) s.son = s.alinan.at(-1); return s;
}
/** O gün ödül alınabilir mi? */
export function hazirMi(s, g) {
  if (s.son === null) return true; if (g === s.son) return false;
  const once = s.engel.filter(e => e !== g).length, alinmis = s.alinan.includes(g);
  if (!alinmis && g > s.son) return true;                  // olağan yeni gün; kaç gün geçtiği önemsiz
  if (!alinmis) return once >= 1;                          // saat geri alınmış: o gün boş geçer, ertesi gün ödül yine açık
  return once >= EN_BEKLE;                                 // bu güne ödül verilmişti: en çok iki gün beklenir
}
/** Oyun görüldü: saat yüzünden boş geçen günü ve dönüş hediyesini işler. Yeni durum döner */
export function gor(s0, ms) {
  const s = structuredClone(s0), g = gunNo(ms); if (s.son !== null && g !== s.son && !hazirMi(s, g) && !s.engel.includes(g)) s.engel.push(g);
  if (s.gordu !== null && g - gunNo(s.gordu) >= DONUS_ARA && !s.donusler.includes(g)) { s.donusVar = true; s.donusler = [...s.donusler, g].slice(-20); }
  s.gordu = ms; return s;
}
/** Ödülü alır: {s: yeni durum, sira: alınan günün sırası ya da null, donus: hediye de alındı mı}; alınacak bir şey yoksa null */
export function al(s0, ms) {
  const s = gor(s0, ms), g = gunNo(ms), h = hazirMi(s, g); if (!h && !s.donusVar) return null; const donus = s.donusVar; s.donusVar = false; let sira = null;
  if (h) { sira = s.n++; s.son = g; s.engel = []; s.alinan = [...s.alinan.filter(x => x !== g), g].slice(-DEFTER); } return {s, sira, donus};
}
/** Kartın göstereceği hafta: ödül alındıysa o hafta kalır, yenisi ertesi gün gelir */
export function gorunum(s, g) {
  const hazir = hazirMi(s, g), bugun = hazir ? s.n : s.son === g ? s.n - 1 : -1, temel = hazir || !s.n ? s.n : s.n - 1, bas = temel - temel % 7, ertesi = temiz(s, g);
  return {hazir, donus: s.donusVar, bas, hafta: Math.floor(bas / 7) % HAFTALAR.length, bugun, sonraki: hazir ? s.n + 1 : s.n, yarin: ertesi,
    gunler: Array.from({length: 7}, (_, i) => { const n = bas + i; return {n, no: i + 1, alindi: n < s.n, bugun: n === bugun}; })};
}
const temiz = (s, g) => { const t = hazirMi(s, g) ? {...s, son: g, engel: [], alinan: [...s.alinan, g]} : g !== s.son && !s.engel.includes(g) ? {...s, engel: [...s.engel, g]} : s; return hazirMi(t, g + 1); };

/* ================= 3. EKRAN ================= */
const svg = (ic, kutu = 48) => `<svg viewBox="0 0 ${kutu} ${kutu}" aria-hidden="true" focusable="false" stroke="#1b0f2b" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">${ic}</svg>`;
const YILDIZ = 'M24 5l5.800 12 13.200 1.700-9.700 9.200 2.500 13.100L24 34.600 12.200 41l2.500-13.100L5 18.700 18.200 17z', dikis = '<path fill="none" stroke-width="2.400" d="M6 24h36M24 6v36M11 11.500c7.500 7 7.500 18 0 25M37 11.500c-7.500 7-7.500 18 0 25"/>';
const top = (c, ic = '', d = dikis) => `<circle cx="24" cy="24" r="18" fill="${c}"/>${ic}${d}<path fill="none" stroke="#fff" stroke-opacity=".7" d="M13.500 16.500a13 13 0 0 1 5-4.500"/>`;
const GOVDE = 'M14 6L6.500 10 4 19l7 3v20h26V22l7-3-2.500-9L34 6c-1.500 4.500-5 6.500-10 6.500S15.500 10.500 14 6z', forma = (c, ic) => `<path fill="${c}" d="${GOVDE}"/>${ic}`;
const iz = ic => ic + '<circle cx="33" cy="15" r="10.500" fill="#ff8a2b"/><path fill="none" stroke-width="2" d="M23 15h20M33 5v20"/>', yer = (d, c, l) => l.map(([x, y, s]) => `<path fill="${c}" stroke-width="${2.6 / s}" d="${d}" transform="translate(${x} ${y}) scale(${s})"/>`).join('');
const KALP = 'M24 41C8 30 5 22 7 15.500 9.500 8 20 7.500 24 15.500 28 7.500 38.500 8 41 15.500 43 22 40 30 24 41z';
const RESIM = {
  yildiz: `<path fill="#ffc44d" d="${YILDIZ}"/>`,
  elmas: '<path fill="#38d6e8" d="M14 8h20l9 11-19 22L5 19z"/><path fill="#a8f6ff" stroke="none" d="M15.500 10.500h7L17 18H9.500z"/><path fill="none" stroke-width="2.200" d="M5 19h38M17 19l7 21 7-21-7-10.500z"/>',
  hediye: '<rect x="8" y="21" width="32" height="21" rx="3" fill="#ff5a36"/><rect x="5" y="13.500" width="38" height="9.500" rx="3" fill="#ff7d4f"/><path fill="#ffc44d" d="M20.500 13.500h7V42h-7z"/><path fill="#ffc44d" d="M24 13.500C17 13.500 12.500 11 13 7.500s7.500-3.500 11 6c3.500-9.500 10.500-9.500 11-6s-4 6-11 6z"/>',
  tik: '<path fill="none" stroke="#fff3dc" stroke-width="7" d="M11 25l9 9 17-19"/>',
  'top.karpuz': top('#58c04c', '<path fill="none" stroke="#1f6b3a" stroke-width="3.400" d="M15 10c-3 9 2 19-1 28M33 10c3 9-2 19 1 28M8 17c2 5-1 9 1 14M40 17c-2 5 1 9-1 14"/>', '<path fill="none" stroke="#ff5a72" stroke-width="3" d="M7 24h34M24 7v34"/>'),
  'top.sampiyon': top('#fffaf0', '<path fill="#e8394a" stroke="none" d="M8 17a18 18 0 0 1 32 0z"/><path fill="#2f62d8" stroke="none" d="M8 31a18 18 0 0 0 32 0z"/><circle cx="24" cy="24" r="18" fill="none"/>'),
  'top.pizza': top('#ffcf5a', '<g fill="#e04a3a" stroke="#8a1f2a" stroke-width="2"><circle cx="17" cy="16" r="3.600"/><circle cx="32" cy="18" r="3.600"/><circle cx="15" cy="31" r="3.600"/><circle cx="31" cy="33" r="3.600"/></g>', '<path fill="none" stroke="#a04a1c" stroke-width="2.200" d="M7 24h34M24 7v34"/>'),
  'top.buz': top('#a8e2ff', '<path fill="#eafaff" stroke="none" d="M12 14l12-6v12zM26 26l13-6-4 14zM10 28l10 0-4 9z"/><circle cx="24" cy="24" r="18" fill="none"/>', dikis.replace('<path', '<path stroke="#2b64c4"')),
  'top.gece': top('#3a2f8a', '', dikis.replace('<path', '<path stroke="#4ff6ff"') + '<g fill="#ff4fc0" stroke="none"><circle cx="17" cy="17" r="2"/><circle cx="31" cy="17" r="2"/><circle cx="17" cy="31" r="2"/><circle cx="31" cy="31" r="2"/></g>'),
  'top.seker': top('#fff6fa', '<path fill="none" stroke="#ff5f9d" stroke-width="5" stroke-linecap="butt" d="M10 33L30 8.500M16.500 39.500L38 13.500M28 40.500L41 25"/><circle cx="24" cy="24" r="18" fill="none"/>', ''),
  'desen.damali': forma('#7a3f98', '<path fill="#ffc44d" stroke="none" d="M12.500 15h6v6h-6zM24.500 15h6v6h-6zM18.500 21h6v6h-6zM30.500 21h5v6h-5zM12.500 27h6v6h-6zM24.500 27h6v6h-6zM18.500 33h6v6h-6zM30.500 33h5v6h-5z"/>'),
  'desen.yildizli': forma('#22a6a1', yer(YILDIZ, '#ffc44d', [[11, 13, .3], [23, 18, .3], [12, 26, .3]]).replaceAll('<path', '<path stroke="none"')),
  'kuyruk.gokkusagi': iz(['#ff4b5c', '#ff9a3c', '#ffe14d', '#4fd67a', '#4fb7ea'].map((c, i) => `<path fill="none" stroke="${c}" stroke-width="4.600" stroke-linecap="butt" d="M4 ${24 + i * 4.300}C14 ${23 + i * 4.300} 22 ${17 + i * 4} 31 ${7 + i * 4}"/>`).join('')),
  'kuyruk.kalp': iz(yer(KALP, '#ff5f8d', [[2, 29, .33], [9, 18, .36], [18, 25, .3]])),
  'kuyruk.yildiz': iz(yer(YILDIZ, '#ffe27a', [[1, 28, .36], [8, 15, .38], [17, 24, .34]])),
  'renk.safak': forma('#ff6f61', '<path fill="#ffc0a8" stroke="none" d="M13 33L30 14h5.500L13 39z"/><text x="24" y="35" text-anchor="middle" font-size="17" fill="#fff3dc" stroke-width="3.400" paint-order="stroke">28</text>'),
};
const ciz = ad => svg(RESIM[ad] || RESIM.hediye);
/** Ödülün kısa adı: "12 yıldız ve 5 elmas" */
export const yazi = p => p.map(r => r.tur == 'esya' ? r.ad : t('genel.' + r.tur, {n: r.n})).join(t('genel.ve'));

const DEPO = 'shootladeneme-gunluk';
export function gunlukKur(o) {
  const el = i => document.getElementById(i), simdi = () => o.simdi ? o.simdi() : Date.now(), known = id => !o.known || !!o.known(id), owns = id => !!o.owns?.(id), ses = a => { try { o.ses?.(a); } catch {} };
  /* depo: kapalıysa bellekte kalır. Yazmadan önce yeniden okunur, iki sekme aynı günü iki kez almasın */
  let s = bosDurum(), depoVar = false;
  const oku = () => { try { const m = localStorage.getItem(DEPO); depoVar = true; if (m) { let v = null; try { v = JSON.parse(m); } catch {} if (v) s = temizle(v); } } catch { depoVar = false; } };
  const yaz = () => kaydet(DEPO, JSON.stringify(s));

  /* kurulum: düğme üst çubuğa, kart ana sayfanın içine; ana sayfa gizlenince kart da kendiliğinden gizlenir */
  const ev = el('ev'), oyna = el('oyna'), d = document.createElement('button'); d.id = 'bGunluk'; d.className = 'yuv'; d.innerHTML = svg(RESIM.hediye) + '<b hidden></b>'; el('evAyar').before(d);
  const k = document.createElement('div'); k.id = 'pGunluk'; k.className = 'ortu'; k.hidden = true;
  k.innerHTML = `<button id="gunOyna" tabindex="-1" aria-hidden="true"></button><div id="gunYer"><section id="gunKart" role="dialog" aria-labelledby="gunBas"><h2 id="gunBas" data-t="gunluk.baslik"></h2><p id="gunSoz" role="status"></p><p id="gunDonus" hidden></p><ol id="gunYol"></ol><button id="gunAl" class="ana"></button><p id="gunHedef"></p></section></div><div id="gunPat" aria-hidden="true"></div>`;
  ev.append(k); dilUygula(k);
  let acik = false, gun = null, parmak = 0, dokundu = false, bekle = 0, oyunSonu = -1e9, kutlama = null;

  const resimler = {}, esyaCiz = id => { if (resimler[id]) return resimler[id]; let r = null; try { r = o.resim?.(id); if (r?.toDataURL) r = `<img src="${r.toDataURL()}" alt="">`; } catch (e) { console.error(e); } return resimler[id] = r || ciz(id); };
  const parca = r => `<span class="gp ${r.nadir ? 'nadir' : ''}"><i>${r.tur == 'esya' ? esyaCiz(r.id) : ciz(r.tur)}</i><b>${r.tur == 'esya' ? r.ad : r.n}</b></span>`;
  function boya() {
    const g = gun = gunNo(simdi()), v = gorunum(s, g), var_ = v.hazir || v.donus;
    d.lastElementChild.hidden = !var_; d.classList.toggle('var', var_); d.setAttribute('aria-label', t(var_ ? 'gunluk.hazir' : 'gunluk.baslik'));
    if (!acik) return v;
    // alınmış günün parçaları: eşya artık oyuncuda diye yıldıza dönüşmüş görünmesin
    el('gunYol').innerHTML = v.gunler.map(x => { const p = x.alindi ? odul(x.n, () => s.cevrilen.includes(x.n)) : odul(x.n, owns, known), y = !x.bugun && x.n === v.sonraki, ad = x.bugun ? t('gunluk.bugun') : y ? t(v.yarin ? 'gunluk.yarin' : 'gunluk.siradaki') : t('gunluk.gun', {n: x.no});
      return `<li class="${x.alindi ? 'alindi' : ''} ${x.bugun ? 'bugun' : ''} ${y ? 'yarin' : ''} ${x.no == 7 ? 'buyuk' : ''}" aria-label="${ad}: ${x.alindi ? t('gunluk.alindi', {odul: yazi(p)}) : yazi(p)}"><em>${ad}</em><div>${p.map(parca).join('')}</div>${x.alindi ? `<u>${svg(RESIM.tik)}</u>` : ''}</li>`; }).join('');
    const yeniHafta = !v.hazir && v.sonraki % 7 == 0 && v.sonraki > 0; el('gunSoz').textContent = kutlama?.() || (yeniHafta ? t('gunluk.yeniHafta', {odul: yazi(odul(v.sonraki, owns, known))}) : t(v.hazir ? 'gunluk.surer' : 'gunluk.sende'));
    el('gunDonus').hidden = !v.donus; el('gunKart').classList.toggle('donuslu', v.donus); if (v.donus) el('gunDonus').innerHTML = `<i>${svg(RESIM.hediye)}</i><span>${t('gunluk.donus', {odul: yazi(DONUS)})}</span>`;
    const b = el('gunAl'); b.textContent = t(v.hazir ? 'gunluk.al' : v.donus ? 'gunluk.hediyeAl' : 'genel.tamam'); b.classList.toggle('mor', !var_);
    const sr = (v.hazir || !s.n ? s.n : s.n - 1) % TUR, alinan = v.hazir || !s.n ? sr : sr + 1, son = odul(TUR - 1, () => false, known).find(r => r.tur == 'esya'); el('gunHedef').hidden = !son || (owns(son.id) && alinan < TUR);
    if (son) el('gunHedef').innerHTML = `<i>${esyaCiz(son.id)}</i><span>${son.ad}</span><u><s style="width:${alinan / TUR * 100}%"></s><b>${alinan}/${TUR}</b></u>`;
    yerles(); return v;
  }
  /** Kart "Oyna" düğmesinin üstünü hiç kapatmaz: dikeyde üstünde, yatayda solunda durur. Düğme aydınlık kalır ve tek dokunuşla çalışır */
  function yerles() {
    if (!acik) return; const r = oyna.getBoundingClientRect(), W = innerWidth, H = innerHeight, yan = r.left > W * .35, y = el('gunYer'), p = el('gunKart'), sp = el('gunOyna'), c = getComputedStyle(k), n = a => parseFloat(c[a]) || 0, gor = r.width > 0;
    sp.hidden = !gor; k.classList.toggle('duz', !gor); if (gor) Object.assign(sp.style, {left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px'});
    const a = {sol: n('paddingLeft'), ust: n('paddingTop'), sag: W - n('paddingRight'), alt: H - n('paddingBottom')}; if (gor) yan ? a.sag = Math.min(a.sag, r.left - 12) : a.alt = Math.min(a.alt, r.top - 14);
    Object.assign(y.style, {left: a.sol + 'px', top: a.ust + 'px', width: a.sag - a.sol + 'px', height: a.alt - a.ust + 'px'}); y.style.setProperty('--ol', 1);
    const f = Math.min(1, (a.alt - a.ust) / (p.offsetHeight + 9)); y.style.setProperty('--ol', f);
  }
  function tazele() { const e = JSON.stringify(s); oku(); s = gor(s, simdi()); if (JSON.stringify(s) != e) yaz(); return boya(); }
  function ac(kendi) { if (acik) return; acik = true; kutlama = null; k.hidden = false; s.kart = gunNo(simdi()); tazele(); s.kart = gun; yaz(); ses('ac'); if (!kendi) el('gunAl').focus({preventScroll: true}); }
  function kapat(sessiz) { clearTimeout(bekle); if (!acik) return; acik = false; k.hidden = true; kutlama = null; el('gunPat').innerHTML = ''; if (k.contains(document.activeElement)) document.activeElement.blur(); if (!sessiz) ses('kapat'); }

  /* ödülü al: önce durum yazılır, sonra ödül verilir; yarıda kalırsa iki kez verilmez */
  function alBas() {
    oku(); const r = al(s, simdi()); if (!r) { kapat(); return; } s = r.s; yaz();
    const liste = []; const ver = p => { let ok; try { ok = o.give(p); } catch (e) { console.error(e); ok = false; } if (ok === false && p.tur == 'esya') { const y = Y(ESYA[p.id].yerine); try { o.give(y); } catch (e) { console.error(e); } liste.push(y); } else liste.push(p); };
    if (r.sira !== null) odul(r.sira, owns, known).forEach(ver); if (r.donus) cevir(DONUS, owns, known).forEach(ver);
    const e = liste.find(p => p.tur == 'esya'); if (r.sira !== null && !e) { s.cevrilen = [...s.cevrilen, r.sira].slice(-7); yaz(); } kutlama = () => { const m = e ? t('gunluk.senin', {ad: e.ad}) : `+${yazi(topla(liste))}`; return r.sira !== null && r.sira % 7 == 6 ? t('gunluk.haftaTamam', {m}) : m; }; try { o.alindi?.(liste); } catch (x) { console.error(x); }
    boya(); patlat(liste); ses(r.sira % 7 == 6 ? 'buyuk' : 'al');
  }
  const topla = l => { const c = {}; for (const p of l) c[p.tur] = (c[p.tur] || 0) + p.n; return Object.entries(c).map(([tur, n]) => ({tur, n})); };
  /** Kısa patlama: dokunuşu hiç engellemez, kendi kendini siler */
  function patlat(liste) {
    const c = el('gunYol').querySelector('.bugun') || el('gunAl'); c.classList.add('zip'); if (matchMedia('(prefers-reduced-motion:reduce)').matches) return;
    const r = c.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, P = el('gunPat'), ad = liste.map(p => p.tur == 'elmas' ? 'elmas' : 'yildiz'), renk = ['#ff5a36', '#22a6a1', '#ffc44d', '#ff7fb5', '#fff3dc'];
    P.innerHTML = '<s></s>' + Array.from({length: 20}, (_, i) => `<i class="${i % 2 ? 'kg' : ''}">${i % 2 ? '' : svg(RESIM[ad[(i / 2) % ad.length]])}</i>`).join(''); P.style.left = x + 'px'; P.style.top = y + 'px';
    P.querySelectorAll('i').forEach((e, i) => { const a = i / 20 * Math.PI * 2 + Math.random() * .3, u = 70 + Math.random() * 85, dx = Math.cos(a) * u, dy = Math.sin(a) * u - 30, t = 620 + Math.random() * 260; if (i % 2) e.style.background = renk[(i >> 1) % 5];
      e.animate?.([{transform: 'translate(-50%,-50%) scale(.3)', opacity: 1}, {transform: `translate(calc(-50% + ${dx}px),calc(-50% + ${dy}px)) scale(1.1) rotate(${dx}deg)`, opacity: 1, offset: .55, easing: 'ease-in'}, {transform: `translate(calc(-50% + ${dx * 1.15}px),calc(-50% + ${dy + 70}px)) scale(.4) rotate(${dx * 2}deg)`, opacity: 0}], {duration: t, easing: 'cubic-bezier(.1,.8,.3,1)', fill: 'forwards'}); });
    setTimeout(() => { if (P.firstChild) P.innerHTML = ''; }, 950);
  }

  /** Kendiliğinden açılış: yalnız girişte, günde bir, parmak ekranda değilken oyuncu daha hiçbir şeye dokunmadıysa ve bir dakika içinde oyundan çıkmadıysa */
  function dene() { clearTimeout(bekle); const v = tazele(); if (acik || !(v.hazir || v.donus) || s.kart === gun || dokundu || parmak || performance.now() - oyunSonu < 6e4 || !o.evde() || (o.kendiAc && !o.kendiAc())) return; ac(true); }

  d.addEventListener('click', () => { d.blur(); ac(false); });
  k.addEventListener('click', e => { const al = e.target.closest('#gunAl'), oy = e.target.closest('#gunOyna'); if (oy) { kapat(true); oyna.click(); } else if (al) alBas(); else kapat(); });
  addEventListener('pointerdown', () => { parmak++; dokundu = true; }, true); for (const n of ['pointerup', 'pointercancel']) addEventListener(n, () => { parmak = Math.max(0, parmak - 1); }, true);
  addEventListener('keydown', e => { dokundu = true; if (!acik) return; const buton = e.target === el('gunAl'); if (e.key == 'Escape') { e.stopPropagation(); kapat(); } else if (e.key == 'Enter' || e.key == ' ') { if (buton) e.stopPropagation(); else kapat(true); } else if (e.key.startsWith('Arrow')) e.stopPropagation(); }, true);
  addEventListener('resize', yerles); addEventListener('orientationchange', () => setTimeout(yerles, 300));
  setInterval(() => { if (!document.hidden && o.evde() && gunNo(simdi()) !== gun) { kutlama = null; tazele(); } }, 5000);        // ana sayfa açıkken gece yarısı: yalnız nokta ve kart tazelenir
  document.addEventListener('visibilitychange', () => { parmak = 0; if (document.hidden) { clearTimeout(bekle); return; } if (o.evde() || acik) giris(); });
  function giris() { dokundu = false; if (acik) { kutlama = null; tazele(); return; } tazele(); clearTimeout(bekle); bekle = setTimeout(dene, 450); }
  oku(); boya();
  return {giris, dilYenile: boya, ev() { oyunSonu = performance.now(); clearTimeout(bekle); kapat(true); tazele(); }, ac: () => ac(false), kapat, acik: () => acik, durum: () => ({...structuredClone(s), ...gorunum(s, gunNo(simdi())), depoVar})};
}
