/* Ekrandaki yazılar, düğmeler, paneller. Kuralları bilmez; olanları "iste" işlevleriyle oyun.js'e iletir. */
import {KARAKTERLER} from './karakter.js';
import {SAHALAR, SIMGE} from './saha.js';
import {karAcik, K, KIPLER, HAFTALIK_ELMAS, haftalik, karSira, siradaki, gorevYazi, gorevHedef, gorevOdul, gorevNot, ozellik, yeniMi, goruldu, yaz} from './kayit.js';
import {F} from './forma-kayit.js';
import {MK} from './mac-kayit.js';
import {haftaTanimi, haftaEnIyi, haftaKalan} from './tekrar.js';
import {IKON, RESIM as SAHA_RESIM} from './soyunma.js';
import {titresimVar} from './ses.js';
import {cl} from './fizik.js';
import {t, ham, dil, DILLER, ondalik} from './dil.js';
import {KIP_RESIM, KIP_SAHNE} from './cilgin.js';
import * as RE from './rank-ekran.js';
export const $ = i => document.getElementById(i);
const goster = (id, a) => { $(id).hidden = !a; };
const YIL = `<i>${SIMGE.yildiz}</i>`, yil = n => `<span class="yil">${YIL}<b>${n}</b></span>`;
const ince = s => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${s}</svg>`;
/** Süper güç simgeleri */
const SUPER = {
  alev: ince('<path d="M12 2.500c1 4 6.500 6 6.500 11.700A6.500 6.500 0 0 1 12 21a6.500 6.500 0 0 1-6.500-6.800c0-2.700 1.500-4.400 2.700-6 .6 1.700 1.500 2.400 2.300 2.600C10 8 10.500 5 12 2.500z" fill="currentColor"/>'),
  uzunkol: ince('<ellipse cx="12" cy="15.500" rx="8" ry="2.600"/><path d="M6 18.500l1.500 3.500h9l1.500-3.500M12 1.800v8M8.500 6.500L12 10l3.500-3.500"/>'),
  uclu: ince('<g fill="currentColor"><circle cx="12" cy="6.500" r="4"/><circle cx="6" cy="16.500" r="4"/><circle cx="18" cy="16.500" r="4"/></g>'),
  gorus: ince('<path d="M1.800 12S5.500 5 12 5s10.200 7 10.200 7-3.700 7-10.200 7S1.800 12 1.800 12z"/><circle cx="12" cy="12" r="3" fill="currentColor"/>'),
  cay: ince('<path d="M7 9h10c0 3.500-1.800 4-1.800 6.500S16.500 19 16.500 19h-9s1.300-1 1.300-3.500S7 12.500 7 9zM4 22h16M9.500 2.500c-1 1.200 1 2 0 3.500M14.500 2.500c-1 1.200 1 2 0 3.500"/>'),
  kukre: ince('<path d="M2.500 9.500C6 4.500 12 3.500 15 7l-5.500 3.200L15 16.500c-4 3-10 1.500-12.500-2.500z" fill="currentColor"/><path d="M18 8.500c1.200 2 1.200 5 0 7M21 6c2 3.500 2 8.500 0 12"/>'),
  buyuk: ince('<ellipse cx="12" cy="12" rx="5" ry="2"/><path d="M4.500 9.500L1.800 12l2.700 2.500M19.500 9.500l2.700 2.500-2.700 2.500M8 16.500l1 5h6l1-5"/><path d="M12 8V2.500M9.500 5L12 2.500 14.500 5"/>'),
  sans: ince('<path d="M20 12a8 8 0 1 1-2.500-5.800"/><path d="M20.500 2.500v5h-5"/><circle cx="12" cy="12" r="3" fill="currentColor"/>'),
  miknatis: ince('<path d="M5 3v9a7 7 0 0 0 14 0V3h-4.500v9a2.500 2.500 0 0 1-5 0V3zM5 7.500h4.500M14.500 7.500H19"/>'),
};

/* ---------- kurulum ---------- */
let I = null, evdeki = 'yedi';
export function arayuzKur(iste) {
  I = iste; $('dur').innerHTML = SIMGE.dur; $('onceki').innerHTML = SIMGE.sol; $('sonraki').innerHTML = SIMGE.sag; $('evYildiz').firstElementChild.innerHTML = SIMGE.yildiz; $('evElmas').firstElementChild.innerHTML = IKON.elmas;
  $('bGorev').firstElementChild.innerHTML = SIMGE.gorev; $('bDukkan').firstElementChild.innerHTML = IKON.dukkan;
  $('noktalar').innerHTML = karSira.map(() => '<i></i>').join('');
  const bas = (id, f) => { $(id).addEventListener('click', e => { e.currentTarget.blur(); f(); }); };
  bas('oyna', () => iste.oyna()); bas('onceki', () => iste.karakter(-1)); bas('sonraki', () => iste.karakter(1)); for (const i of ['durSes', 'ayarSes']) bas(i, iste.ses); for (const i of ['durTit', 'ayarTit']) bas(i, iste.titresim);
  $('evAyar').innerHTML = SIMGE.ayar; $('diller').innerHTML = DILLER.map(d => `<button role="radio" data-dil="${d.id}" lang="${d.etiket}">${d.ad}</button>`).join('');
  bas('evAyar', () => { goster('pAyar', true); iste.tik(); }); bas('ayarNasil', () => { goster('pAyar', false); iste.nasil(); });
  $('diller').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { b.blur(); iste.tik(); iste.dil(b.dataset.dil); } });
  bas('bKip', () => iste.dene());
  bas('tanBasla', () => { goster('pTanit', false); K.tanit.push(tanK); yaz(); const f = tanF; tanF = null; f?.(); }); $('pTanit').addEventListener('click', e => { if (e.target.id == 'pTanit' || e.target.closest('[data-kapat]')) { goster('pTanit', false); iste.tik(); } });
  $('kipler').addEventListener('click', e => { const b = e.target.closest('[data-kip]'); if (b) { goster('pKip', false); iste.kip(b.dataset.kip); } });
  bas('bSaha', () => iste.saha()); bas('bNasil', () => iste.nasil()); bas('kipRakip', () => { goster('pKip', false); iste.rakip(); }); bas('kipKod', () => { goster('pKip', false); iste.meydan(); }); bas('bKod', () => iste.meydan());
  bas('bDukkan', () => { goruldu('dukkan'); iste.dukkan(); }); bas('bRank', () => { goruldu('rank'); iste.rank(); });
  bas('bGorev', () => { goruldu('gorev'); gorevCiz(); goster('pGorev', true); evCiz(evdeki); iste.tik(); });
  bas('dur', iste.dur); bas('devam', iste.devam); bas('yeniden', iste.yeniden); bas('durEv', iste.ev); bas('tekrar', iste.tekrar); bas('sonEv', iste.ev);
  bas('sAyr', () => { ayrAc($('sAyrIc').hidden); iste.tik(); });
  for (const p of ['pGorev', 'pKip', 'pAyar']) $(p).addEventListener('click', e => { if (e.target.id == p || e.target.closest('[data-kapat]')) { goster(p, false); evCiz(evdeki); iste.tik(); } });
  // yanıp sönen kısa yazılar işi bitince sınıfını bırakır: gizlenip açılan üst çubukta yeniden oynamasın
  for (const i of ['sureEk', 'seriNot']) $(i).addEventListener('animationend', () => $(i).classList.remove('v'));
  // süper: parmak değer değmez çalışır, başka parmakla nişan alınırken de
  $('super').addEventListener('pointerdown', e => { e.preventDefault(); iste.super(); });
  if (!titresimVar) { goster('durTit', false); goster('ayarTit', false); }
  ayarCiz();
}
export function ayarCiz() {
  const s = (K.ses ? SIMGE.sesAcik : SIMGE.sesKapali) + t(K.ses ? 'genel.ses' : 'genel.sessiz'), ti = (K.titresim ? SIMGE.titresim : SIMGE.titresimKapali) + t('genel.titresim');
  for (const i of ['durSes', 'ayarSes']) { $(i).innerHTML = s; $(i).setAttribute('aria-pressed', K.ses); } for (const i of ['durTit', 'ayarTit']) { $(i).innerHTML = ti; $(i).setAttribute('aria-pressed', K.titresim); }
  for (const b of $('diller').children) { const v = b.dataset.dil == dil(); b.className = v ? 'v' : ''; b.setAttribute('aria-checked', v); }
}
export const panelAcik = () => !$('pGorev').hidden || !$('pKip').hidden || !$('pAyar').hidden || !$('pOlcum').hidden || !$('pTanit').hidden || RE.panelAcik();
export function panelKapat() { RE.panelKapat(); for (const p of ['pGorev', 'pKip', 'pAyar', 'pOlcum', 'pTanit']) goster(p, false); }

/* ---------- ana sayfa ---------- */
export function evAc(a) { notSil(); goster('ev', a); goster('oyunUst', !a); if (a) for (const i of ['super', 'ipucu', 'el', 'son', 'pDur']) goster(i, false); document.body.classList.toggle('oyunda', !a); }
export function evCiz(id) {
  const k = KARAKTERLER[id], acik = karAcik(id), eksik = k.fiyat - K.yildiz; evdeki = id;
  $('evYildiz').lastElementChild.textContent = K.yildiz; $('evElmas').lastElementChild.textContent = F.elmas(); 
  $('kAd').textContent = k.ad; $('kSoz').textContent = k.slogan; $('kSuper').firstElementChild.innerHTML = SUPER[k.super.tur]; $('kSuper').lastElementChild.innerHTML = `<b>${k.super.ad}.</b> ${k.super.metin}`; $('kBar').innerHTML = etiketler(id);
  $('noktalar').querySelectorAll('i').forEach((n, i) => { n.className = karSira[i] == id ? 'v' : karAcik(karSira[i]) ? 'a' : ''; });
  const o = $('oyna'), kip = ozellik('kip') ? K.kip : 'ana', rk = kip == 'cilgin' ? K.cilgin : K.rekor; $('evRekor').innerHTML = (rk && kip == 'cilgin' ? `<i>${KIP_RESIM.cilgin}</i>` : '') + (rk ? t('genel.rekor', {n: rk}) : t('genel.altAd')); o.className = 'ana' + (acik ? '' : eksik <= 0 ? ' ac' : ' kap'); o.innerHTML = acik ? SIMGE.oyna + t('genel.oyna') : eksik <= 0 ? `${t('ev.ac')} ${yil(k.fiyat)}` : `<u><s style="width:${K.yildiz / k.fiyat * 100}%"></s></u>${SIMGE.kilit}${yil(K.yildiz + '/' + k.fiyat)}`;
  o.setAttribute('aria-label', acik ? t('genel.oyna') : eksik <= 0 ? t('ev.acilir', {ad: k.ad, n: k.fiyat}) : t('ev.kilitli', {ad: k.ad, n: eksik}));
  $('bKip').innerHTML = `<i>${SIMGE.serbest}</i><span>${t('ev.onceDene')}</span>`; $('bKip').className = 'dene'; $('bKip').setAttribute('aria-label', t('ev.dene', {ad: k.ad}));   // kip seçimi Oyna'dan sonra gelir
  RE.cipCiz(); $('bSaha').firstElementChild.style.background = SAHA_RESIM[K.saha];   // o anki sahanın resmi; dokununca bütün sahalar
  // yeni oyuncu: önce yalnız Oyna ve arkadaşından kod geldiyse "Kod gir"; ötekiler birer birer gelir
  $('ev').classList.toggle('sade', K.oyun < 1 && !ozellik('gorev'));
  const alt = [['bDukkan', 'dukkan'], ['bGorev', 'gorev'], ['bRank', 'rank']]; for (const [b, a] of [...alt, ['bGunluk', 'hediye'], ['evElmas', 'dukkan']]) { const e = $(b); if (e) e.hidden = !ozellik(a); }
  goster('bKip', !acik); goster('bKod', !ozellik('kip')); $('evOyna').classList.toggle('tek', $('bKip').hidden); const n = alt.filter(([, a]) => ozellik(a)).length; $('evAra').hidden = !n; $('evAra').style.setProperty('--n', n);
  $('bGorev').classList.toggle('nokta', yeniMi('gorev')); $('bRank').classList.toggle('nokta', yeniMi('rank')); $('bDukkan').classList.toggle('nokta', yeniMi('dukkan') || F.yeniler().length > 0);
}
/** Bir iyi, bir zayıf yan */
export const etiketler = id => KARAKTERLER[id].arti.map(e => `<li>${e}</li>`).join('') + KARAKTERLER[id].eksi.map(e => `<li class="e">${e}</li>`).join('');
function kipCiz() {
  const w = haftaTanimi(), h = haftaEnIyi(w.hafta), S = {
    ana: [t('kip.ana.kart'), K.rekor ? t('genel.rekor', {n: K.rekor}) : t('kip.ilk')], mac: [t('kip.mac.kart'), MK.mac ? t('kip.galibiyet', {n: MK.kazan}) : ''],
    hafta: [t('kip.hafta.kart'), h ? t('kip.enIyin', {n: h.puan}) : haftaKalan()], cilgin: [t('kip.cilgin.kart'), K.cilgin ? t('genel.rekor', {n: K.cilgin}) : t('kip.cilgin.not')], serbest: [t('kip.serbest.kart'), '']};
  $('kipler').innerHTML = Object.entries(KIPLER).map(([id, ad]) => `<button data-kip="${id}" class="k-${id}${id == K.kip ? ' v' : ''}"><i>${KIP_SAHNE[id]}</i><b>${ad}</b><em>${S[id][1]}</em><span>${S[id][0]}</span></button>`).join('');
}
/** Oyna'ya basınca gelen sayfa: ne oynanacağı burada seçilir */
export function kipAc() { goruldu(yeniMi('meydan') ? 'meydan' : 'kip'); kipCiz(); goster('pKip', true); }
/** Kip ilk kez açılıyorsa önce ne yapılacağını anlatır, sonra başlatır */
let tanK = '', tanF = null;
export function tanitAc(kip, basla) {
  if (K.tanit.includes(kip)) { basla(); return; } tanK = kip; tanF = basla; tanitCiz(); goster('pTanit', true);
}
function tanitCiz() { $('tanResim').innerHTML = KIP_SAHNE[tanK]; $('tanAd').textContent = KIPLER[tanK]; $('tanAdim').innerHTML = ham(`kip.${tanK}.adim`).map(a => `<li>${a}</li>`).join(''); $('pTanit').firstElementChild.className = 'panel k-' + tanK; }
/** Oyun sürerken hangi kipte olunduğu hep yazar. '' gizler */
export function kipCip(kip) { const e = $('kipCip'); e.hidden = !kip; if (kip) { cipK = kip; e.className = 'k-' + kip; e.innerHTML = `<i>${KIP_RESIM[kip]}</i>${KIPLER[kip]}`; } } let cipK = '';
function gorevCiz() {
  const kart = (y, not, odul, n, h, cls = '') => `<div class="gorev ${cls}"><span>${y}${not ? `<small>${not}</small>` : ''}</span>${odul}<u><s style="width:${n / h * 100}%"></s><b>${n}/${h}</b></u></div>`, w = haftalik();
  $('gorevler').innerHTML = K.gorev.map(g => kart(gorevYazi(g), gorevNot(g), yil(gorevOdul(g)), g.n, gorevHedef(g))).join('') + kart(w.yaz, w.al ? t('gorev.aldin') : haftaKalan(), `<span class="yil elm"><i>${IKON.elmas}</i><b>${HAFTALIK_ELMAS}</b></span>`, w.al ? w.hedef : w.n, w.hedef, 'hafta');
}
/** Ana sayfada karaktere kalan yer (piksel) */
export function evYeri() { const o = $('evOrta').getBoundingClientRect(); return {x: o.left + o.width / 2, ust: o.top, alt: o.bottom}; }

/* ---------- oyun içi ---------- */
const sozler = Array.from({length: 8}, () => { const e = document.createElement('b'); e.className = 'soz'; $('sozler').append(e); return e; }); let si = 0;
/** Sahnede uçan yazı; e: kameradan geçmiş yer (-1..1) */
export function soz(m, e, tur, alt) {
  const s = sozler[si = (si + 1) % 8]; s.textContent = m; if (alt) { const a = document.createElement('small'); a.textContent = alt; s.append(a); } s.className = 'soz ' + tur; const yg = s.offsetWidth * .6 + 6;
  s.style.left = cl((e.x * .5 + .5) * innerWidth, yg, innerWidth - yg) + 'px'; s.style.top = cl((.5 - e.y * .5) * 100, 17, 90) + '%'; void s.offsetWidth; s.classList.add('v');
}
/** Saatin yanında kazanılan süre, puanın altında seri haberi: potanın önünü kapatmazlar */
export const notSil = () => { for (const i of ['sureEk', 'seriNot']) { $(i).classList.remove('v'); $(i).textContent = ''; } };
const parla = (id, m) => { const e = $(id); e.textContent = m; e.classList.remove('v'); void e.offsetWidth; e.classList.add('v'); };
export const sureEk = n => parla('sureEk', '+' + ondalik(n)), seriNot = m => parla('seriNot', m);
export const sozSil = () => { for (const s of sozler) s.className = 'soz'; };
let sonK = 1;
export function puanYaz(p, k, zipla) { const e = $('puan'); e.textContent = p; $('seri').textContent = k > 1 ? `×${k}` : ''; const s = $('seri'); if (k > sonK) { s.classList.remove('z'); void s.offsetWidth; s.classList.add('z'); } sonK = k; if (zipla) { e.classList.remove('z'); void e.offsetWidth; e.classList.add('z'); } }
/** Saatin altındaki dört top: üst üste her basketle biri dolar, dördü dolunca ödül gelir. -1: gizli */
let seriS = 0;
export function seriTop(n) {
  const e = $('seriTop'); e.hidden = n < 0; clearTimeout(seriS); const d = n > 0 ? (n - 1) % 4 + 1 : 0, L = e.children, iki = n > 0 && ((n - 1) >> 2) % 2 == 1; if (n >= 0) { L[4].className = iki ? 'iki' : ''; L[4].innerHTML = iki ? '2×' : SIMGE.yildiz; } for (let i = 0; i < 4; i++) L[i].className = i < d ? (i == d - 1 ? 'd y' : 'd') : '';
  e.className = d == 4 ? 'tam' : ''; if (d == 4) seriS = setTimeout(() => { if (e.className == 'tam') { seriTop(0); if (!iki) { L[4].className = 'iki'; L[4].textContent = '2×'; } } }, 650);
}
let sonS = -1, sonD = '';
/** durum: '' olağan, 'az' son saniyeler, 'dondu' süre durdu */
export function sureYaz(s, durum) {
  const n = s < 10 ? Math.round(s * 10) : 1000 + Math.ceil(s); if (n != sonS) { sonS = n; $('sure').textContent = n < 1000 ? ondalik(n / 10, true) : n - 1000; }
  if (durum != sonD) { sonD = durum; $('sure').className = durum; }
}
export function serbestYaz() { sonS = -1; sonD = 'yazi'; $('sure').className = 'yazi'; $('sure').textContent = t('oyun.serbest'); }
/** Oyunun başında kipi tek cümleyle anlatan kart: kendiliğinden gider, ilk atışta hemen. kip '' ise kaldırır */
let girS = 0, girC = null, girK = ''; const girYaz = () => { const [b, s] = $('kipGiris').children[1].children; b.textContent = KIPLER[girK]; s.textContent = girC(); };
/** cumle: yazıyı veren işlev (dil değişince yeniden sorulur) */
export function kipGiris(kip, cumle) { const e = $('kipGiris'); clearTimeout(girS); e.hidden = true; if (!kip) return; e.children[0].innerHTML = KIP_RESIM[kip]; girK = kip; girC = cumle; girYaz(); e.className = 'k-' + kip; e.hidden = false; girS = setTimeout(() => { e.hidden = true; }, 2900); }
export const ipucu = a => goster('ipucu', a);
/** Süper düğmesi. d: dolu yüzdesi, hal: '', 'dolu', 'acik' */
let supD = -1, supH = null; const superAd = kar => { $('super').lastElementChild.textContent = kar.super.ad; $('super').setAttribute('aria-label', t('oyun.super', {ad: kar.super.ad})); };
export function superKur(kar) { $('super').firstElementChild.innerHTML = SUPER[kar.super.tur]; superAd(kar); supD = -1; supH = null; goster('super', true); }
export function superYaz(d, hal) { d = Math.round(d * 50) * 2; if (d != supD) { supD = d; $('super').style.setProperty('--d', d); } if (hal != supH) { supH = hal; $('super').className = hal; } }
let bilS = 0;
/** Köşede kısa haber */
export function bildir(html, tamam) { const b = $('bildiri'); b.innerHTML = `<i>${tamam ? SIMGE.yildiz : SIMGE.gorev}</i><span>${html}</span>`; b.className = 'v' + (tamam ? ' tamam' : ''); clearTimeout(bilS); bilS = setTimeout(() => { b.className = tamam ? 'tamam' : ''; }, tamam ? 2600 : 1500); }
export const bildirKapat = () => { clearTimeout(bilS); $('bildiri').className = ''; };
/** Çekme hareketini gösteren el; yon: potanın olduğu yan */
let elAcik = false;
export function elGoster(a, yon) {
  if (a == elAcik) return; elAcik = a; goster('el', a); if (!a) return; const w = innerWidth, h = innerHeight, e = $('el'), u = Math.min(110, h * .17), x = -yon * u * .62, y = u;
  e.style.left = w * (w < h ? .5 : .5) - 60 + yon * 14 + 'px'; e.style.top = h * (w < h ? .4 : .28) + 'px'; e.style.setProperty('--ex', x + 'px'); e.style.setProperty('--ey', y + 'px'); $('elYol').setAttribute('d', `M60 60L${60 + x} ${60 + y}`);
}
export const durPanel = a => goster('pDur', a);

/* ---------- oyun sonu ---------- */
function ayrAc(a) { goster('sAyrIc', a); $('sAyr').setAttribute('aria-expanded', a); }
let sonO = null;
export function sonAc(o) {
  sonO = o;  if (!o) { goster('son', false); return; }
  const var_ = o.basket > 0; goster('sr', var_); goster('sy', var_); goster('sp', var_); goster('sAyr', var_);   // hiç basket yoksa sıfırları değil, işe yarar bir öğüdü göster
  goster('sKip', !!o.kip); if (o.kip) { $('sKip').className = 'k-' + o.kip; $('sKip').children[0].innerHTML = KIP_RESIM[o.kip]; $('sKip').children[1].textContent = KIPLER[o.kip]; }
  $('sp').textContent = o.puan; $('sr').textContent = o.yeni ? t('son.yeniRekor') : t('genel.rekor', {n: o.rekor}); $('sr').classList.toggle('yeni', !!o.yeni); $('sb').textContent = var_ ? t('son.ozet', {n: o.basket, seri: o.enSeri}) : t('son.girmedi'); $('sb').className = var_ ? '' : 'bos';
  // rekora yaklaştıysa ne kadar kaldığı görünür; yarısına bile gelmediyse yüzüne vurulmaz
  const az = $('sAz') && var_ && !o.yeni && o.rekor > 0 && o.puan >= o.rekor / 2, fark = o.rekor - o.puan; if ($('sAz')) goster('sAz', az); if (az) { $('sp').after($('sAz')); $('sAz').firstChild.textContent = fark > 0 ? t('son.azKaldi', {n: fark}) : t('son.esit'); $('sAz').querySelector('s').style.width = Math.min(100, o.puan / o.rekor * 100) + '%'; }
  $('sy').innerHTML = yil('+' + o.yildiz) + (o.elmas && ozellik('dukkan') ? `<span class="yil elm"><i>${IKON.elmas}</i><b>+${o.elmas}</b></span>` : '');
  const n = siradaki(), sh = $('sh'), kalan = n ? KARAKTERLER[n].fiyat - K.yildiz : 0;
  if (!var_) sh.textContent = t('son.ogut');
  else if (n) sh.innerHTML = kalan > 0 ? `${t('son.kaldi', {n: kalan})}<u><s style="width:${K.yildiz / KARAKTERLER[n].fiyat * 100}%"></s></u>` : t('son.acabilirsin');
  else sh.textContent = t('son.toplam', {n: K.toplam});
  // ilk karakter açılana kadar yıldızın ne işe yaradığı açıkta durur, sonra ayrıntılara iner
  const acikta = var_ && !!n && K.acik.length < 2; if (acikta) $('sy').after(sh); else $('sAyrIc').append(sh); sh.classList.toggle('acikta', acikta);
  $('sAyr').innerHTML = `<span>${!acikta && n && kalan <= 0 ? t('son.acilabilir') : t('son.ayrinti')}</span>${SIMGE.sag}`; ayrAc(!var_);
  goster('super', false); goster('son', true);
}

/** Dil değişti: açık olan her şey yeni dilde yeniden yazılır. kar: süper düğmesi hangi karakterin; serbest: saatte yazı var */
export function dilYenile(id, kar, serbest) {
  if (!$('kipGiris').hidden) girYaz(); ayarCiz(); evCiz(id); if (!$('pKip').hidden) kipCiz(); if (!$('pTanit').hidden) tanitCiz(); if (!$('kipCip').hidden) kipCip(cipK); if (!$('pGorev').hidden) gorevCiz(); if (!$('super').hidden) superAd(kar); if (serbest) serbestYaz(); else sonS = -1;
  if (!$('son').hidden && sonO) { const a = !$('sAyrIc').hidden; sonAc(sonO); ayrAc(a); }
}
