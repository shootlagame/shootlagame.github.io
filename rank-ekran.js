/* Rank ekranları: ana sayfa düğmesi, oyun içi hedef, bitiş kartı satırı, terfi anı, Rank/Rekorlar/Başarımlar paneli.
   Bütün ögelerini kendisi kurar (index.html'e yalnız rank.css girer). Hiçbiri girdiyi tutmaz ya da bekletmez.

   ekranKur({tik, ses, titre, bildir, secili})   bir kez, arayuzKur'dan sonra. tik: düğme sesi; ses(ad): 'gorev' | 'ac'; bildir(html): köşe haberi; secili(): {kar, saha, oran}
   cipCiz()                  ana sayfadaki rank düğmesini tazeler (evCiz içinden)
   I.ad() / I.forma()        oyuncunun adı ve küçük forması (rank sayfasının başı)
   hedefGoster(h | 0)        oyun başında hedef; 0 gizler (serbest atış)
   hedefBak(puan)            her baskette
   satirCiz(SONUC | null)    bitiş kartı; null satırı kaldırır, süren kutlamayı keser
   panelAc(sekme?) / panelKapat() / panelAcik()
   sekmeEkle({id, ad, ciz})  ileride çevrimiçi sıralama için: ciz(kutu) kutunun içini doldurur. Bugün boştur, ekranda izi yoktur.
   Karşılaşma sonucu için: satirHTML(SONUC) aynı satırı başka karta koyar, ardından satirOynat(öge, SONUC). */
import {KARAKTERLER} from './karakter.js';
import {SAHALAR, SIMGE} from './saha.js';
import {ozellik, yeniMi} from './kayit.js';
import {RANKLAR} from './rank-veri.js';
import {armaSVG, ARMA_RENK, kollukCanvas} from './rank-arma.js';
import * as R from './rank.js';
import {t, ham, sayi, dilUygula} from './dil.js';
const $ = i => document.getElementById(i), yap = (html) => { const k = document.createElement('template'); k.innerHTML = html.trim(); dilUygula(k.content); return k.content.firstChild; };
const KRENK = {yedi: '#ff5a36', kule: '#3d5fc4', firtina: '#ffc44d', keskin: '#22a6a1', nine: '#d95f86', robo: '#8fa0c4', dino: '#7fbf3a', zuzu: '#a98af0', maske: '#c22f6e'};
const gun = z => { if (!z) return ''; const d = new Date(z); return t('takvim.gunAy', {gun: d.getDate(), ay: ham('takvim.kisa')[d.getMonth()]}); };
const kAd = k => KARAKTERLER[k]?.ad || '', sAd = c => SAHALAR.find(s => s.id == c)?.ad || '', az = matchMedia('(prefers-reduced-motion:reduce)');
let I = {}, sekme = 'rank', merdiven = 'tek', kutlama = null; const ek = [];
const cubuk = (d, sinif = '') => `<u class="rCub ${sinif}" style="--r:${ARMA_RENK[d.rank].orta}"><s style="width:${d.seri ? 100 : d.efsane ? 100 : d.p}%"></s></u>`;
const kutucuk = s => `<span class="rSeri" aria-label="${t('rankSatir.seriDurum', {g: s.g, k: s.k})}">${[0, 1, 2].map(i => `<i class="${i < s.g ? 'g' : i < s.g + s.k ? 'k' : ''}"></i>`).join('')}</span>`;

export function ekranKur(o) {
  I = o; const bas = (e, f) => e.addEventListener('click', f);
  $('sol').append(yap('<b id="hedefNot" hidden></b>')); $('sp').after(yap('<div id="sRank" hidden></div>'));
  document.querySelector('#pDur .panel').append(yap('<p id="durNot" data-t="dur.not" hidden></p>'));
  const p = yap(`<div id="pRank" class="ortu" hidden><section class="panel"><nav id="rSekme" role="tablist"></nav><div id="rIc" tabindex="-1"></div><button class="ikinci" data-kapat data-t="genel.kapat"></button></section></div>`); $('son').before(p);
  bas(p, e => {
    const s = e.target.closest('[data-s]'), m = e.target.closest('[data-m]'); if (s) { sekme = s.dataset.s; I.tik?.(); panelCiz(); } else if (m) { merdiven = m.dataset.m; I.tik?.(); panelCiz(); }
    else if (e.target.closest('[data-g]')) { R.sezonGoruldu(); I.tik?.(); panelCiz(); cipCiz(); } else if (e.target == p || e.target.closest('[data-kapat]')) { panelKapat(); I.tik?.(); }
  });
  $('rIc').addEventListener('touchmove', e => e.stopPropagation(), {passive: true});     // oyunun genel kaydırma engeli buraya uygulanmasın
  $('rIc').addEventListener('scroll', golge, {passive: true}); addEventListener('resize', () => panelAcik() && golge());
  document.body.append(yap('<div id="terfi" hidden aria-hidden="true"><div class="tIs"></div><div class="tArma"></div><p><b></b></p></div>'));
  // herhangi bir dokunuş terfi anını bitirir; düğmeye geldiyse düğme de aynı dokunuşla çalışır
  addEventListener('pointerdown', e => { if (!kutlama) return; terfiKapat(); if (!e.target.closest?.('button')) { e.stopPropagation(); e.preventDefault(); } }, true);
}

/* ---------- ana sayfa ---------- */
export function cipCiz() {
  const d = R.durum('tek'), b = $('bRank'), h = !!R.sezon().kapanan;   // yazı hep "Rank": yalnız "Mahalle 3" yer adı sanılıyordu
  b.innerHTML = `<i>${armaSVG(d.rank)}${d.basamak ? `<em>${d.basamak}</em>` : ''}</i><span>${t('ev.rank')}</span>${h && !yeniMi('rank') ? '<q></q>' : ''}`; b.setAttribute('aria-label', t('ev.rankin', {ad: d.ad, n: d.p}));
}
export const evdenAc = () => { I.tik?.(); panelAc(R.sezon().kapanan ? 'rank' : sekme); };

/* ---------- oyun içi hedef ---------- */
let hdf = 0, tamam = false, terfiM = false; const hedefYaz = () => { $('hedefNot').textContent = tamam ? t('rankSatir.gectin') : t(terfiM ? 'rankSatir.terfiMaci' : 'rankSatir.hedef', {n: hdf}); };
export function hedefGoster(h) { if (!ozellik('rank')) h = 0; hdf = h; tamam = false; const e = $('hedefNot'), s = h && R.durum('tek').seri; e.hidden = !h; e.className = ''; terfiM = !!s; if (h) hedefYaz(); $('durNot').hidden = !h; }
export function hedefBak(p) { const o = R.oyunHedefi(); if (!hdf) return; const e = $('hedefNot'); if (o > hdf) { hdf = o; tamam = p >= o; e.className = ''; terfiM = false; hedefYaz(); } if (!tamam && p >= hdf) { tamam = true; hedefYaz(); e.className = 'v'; } }

/* ---------- bitiş kartı ---------- */
const HAL = {basamak: s => t('rankSatir.oldun', {ad: s.simdi.ad}), terfi: s => t(`rank.${s.simdi.rank}.terfi`), seriBasla: () => t('rankSatir.seriBasla'), seriKayip: () => t('rankSatir.seriKayip'), koruma: s => t('rankSatir.koruma', {n: s.simdi.koruma}), dustu: s => t('rankSatir.dustu', {ad: s.simdi.ad}), sayilmaz: () => t('rankSatir.sayilmaz')};
const adP = d => d.efsane && d.p ? t('rankSatir.adPuan', {ad: d.ad, n: d.p}) : d.ad;
const altYazi = s => HAL[s.olay] ? HAL[s.olay](s) : s.olay == 'seri' ? t(s.kazandi ? 'rankSatir.birDaha' : 'rankSatir.seriSuruyor') : s.m == 'mac' ? t('rankSatir.' + (s.berabere ? 'macBerabere' : s.kazandi ? 'macRank' : s.degisim ? 'macKayip' : 'macKayipYok')) : s.kazandi ? t('rankSatir.hedefTamam', {n: s.hedef}) : t('rankSatir.hedefEksik', {hedef: s.hedef, n: s.hedef - s.puan});
export function satirHTML(s) {
  const d = s.simdi, f = s.degisim, b = s.yeni; return `<div class="rSat"><i class="rA">${armaSVG(s.once.rank)}</i><span class="rO"><b>${adP(s.once)}</b>${f ? `<em class="${f > 0 ? 'a' : 'e'}">${f > 0 ? '+' + f : '−' + -f}</em>` : ''}${d.seri ? kutucuk(d.seri) : cubuk(s.once)}<small>${altYazi(s)}</small></span></div>${b.length ? `<p class="rBas">${SIMGE.yildiz} <span>${t('rankSatir.basarim', {n: b.length, ad: b.slice(0, 2).map(x => x.ad).join(', ') + (b.length > 2 ? '…' : '')})}</span></p>` : ''}`;
}
/** Dil değişince: satırın son hali, oynatmadan */
export function satirYaz(kok, s) { kok.innerHTML = satirHTML(s); const c = kok.querySelector('.rCub s'), d = s.simdi; kok.querySelector('.rA').innerHTML = armaSVG(d.rank); kok.querySelector('.rO b').textContent = adP(d); if (c) { c.style.width = (d.seri || d.efsane ? 100 : d.p) + '%'; c.parentNode.style.setProperty('--r', ARMA_RENK[d.rank].orta); } }
/** Çubuğu oynatır: en çok .8 sn, kesilirse son hali zaten yazılıdır */
export function satirOynat(kok, s) {
  const c = kok.querySelector('.rCub s'), a = kok.querySelector('.rA'), ad = kok.querySelector('.rO b'), d = s.simdi, son = () => { a.innerHTML = armaSVG(d.rank); ad.textContent = adP(d); };
  const w = x => (x.seri || x.efsane ? 100 : x.p) + '%'; if (!c || az.matches || !c.animate) { son(); if (c) { c.style.width = w(d); c.parentNode.style.setProperty('--r', ARMA_RENK[d.rank].orta); } return; }
  const zipla = () => a.animate([{transform: 'scale(.6)'}, {transform: 'scale(1.3)', offset: .5}, {transform: 'none'}], {duration: 320, easing: 'ease-out'});
  if (s.once.i == d.i) { son(); c.style.width = w(d); c.animate([{width: w(s.once)}, {width: w(d)}], {duration: 550, easing: 'cubic-bezier(.2,.8,.3,1)'}); return; }
  const yuk = d.i > s.once.i; c.style.width = w(d); const g = c.animate([{width: w(s.once)}, {width: yuk ? '100%' : '0%'}], {duration: 330, easing: 'ease-in'}); g.onfinish = () => { if (!c.isConnected) return; son(); c.parentNode.style.setProperty('--r', ARMA_RENK[d.rank].orta); zipla(); c.animate([{width: yuk ? '0%' : '100%'}, {width: w(d)}], {duration: 380, easing: 'ease-out'}); };
}
let satirS = null;
export function satirCiz(s) {
  terfiKapat(); const e = $('sRank'); if (!ozellik('rank')) s = null; satirS = s; e.hidden = !s; if (!s) { e.textContent = ''; return; } e.innerHTML = satirHTML(s); satirOynat(e, s);
  if (s.olay == 'terfi') terfiAc(s.simdi); else if (s.olay == 'basamak') I.ses?.('gorev');
}

/* ---------- terfi anı: dokunulmaz katman, 2,4 sn sonra kendiliğinden gider ---------- */
export function terfiAc(d) {
  terfiKapat(); const e = $('terfi'), r = ARMA_RENK[d.rank], P = [r.orta, r.acik, '#fff3dc', '#ff5a36', '#ffc44d']; e.style.setProperty('--r', r.orta); e.style.setProperty('--ra', r.acik); e.children[1].innerHTML = armaSVG(d.rank); e.children[2].firstChild.textContent = t(`rank.${d.rank}.terfi`);
  e.querySelectorAll('.tK').forEach(k => k.remove()); for (let i = 0; i < 22; i++) { const a = i / 22 * 6.28 + Math.random() * .3, u = 120 + Math.random() * 90; e.append(yap(`<i class="tK" style="background:${P[i % 5]};--x:${Math.cos(a) * u | 0}px;--y:${Math.sin(a) * u * .8 | 0}px;--d:${Math.random() * 720 | 0}deg"></i>`)); }
  e.hidden = false; const p = $('son').hidden ? null : document.querySelector('#son .panel').getBoundingClientRect(); e.style.top = Math.max(100, p ? p.top + 24 : innerHeight * .4) + 'px'; I.ses?.('ac'); I.titre?.([20, 40, 60]); kutlama = setTimeout(terfiKapat, 2400);
}
export function terfiKapat() { if (!kutlama) return; clearTimeout(kutlama); kutlama = null; $('terfi').hidden = true; }

/* ---------- panel ---------- */
/** Dil değişti: düğme, hedef, bitiş kartının satırı ve açık sayfa */
export function dilYenile() { cipCiz(); terfiKapat(); if (hdf) hedefYaz(); if (satirS) satirYaz($('sRank'), satirS); if (panelAcik()) { const y = $('rIc').scrollTop; panelCiz(); $('rIc').scrollTop = y; } }
export const panelAcik = () => !$('pRank').hidden;
export function panelKapat() { $('pRank').hidden = true; $('rIc').textContent = ''; }
export function panelAc(s) { if (s) sekme = s; R.sezonBak(); $('pRank').hidden = false; panelCiz(); }
export function sekmeEkle(s) { ek.push(s); }
const SEKME = [{id: 'rank', get ad() { return t('rankSayfa.sekmeRank'); }, ciz: rankCiz}, {id: 'rekor', get ad() { return t('rankSayfa.sekmeRekor'); }, ciz: rekorCiz}, {id: 'basarim', get ad() { return t('rankSayfa.sekmeBasarim'); }, ciz: basarimCiz}];
function panelCiz() {
  const L = [...SEKME, ...ek], a = L.find(s => s.id == sekme) || L[0]; $('rSekme').innerHTML = L.map(s => `<button role="tab" data-s="${s.id}" aria-selected="${s == a}">${s.ad}</button>`).join(''); const k = $('rIc'); k.innerHTML = ''; a.ciz(k); k.scrollTop = 0; golge();
}
/** Aşağıda daha varsa altta solma: kaydırılacağı belli olsun */
function golge() { const k = $('rIc'); k.classList.toggle('devam', k.scrollTop + k.clientHeight < k.scrollHeight - 8); }
const yalniz = () => `<p class="rNot">${t('rankSayfa.yalniz')}</p>`;

function rankCiz(k) {
  const m = R.ayar.karsilasma ? merdiven : 'tek', d = R.durum(m), s = R.sezon(m), g = I.secili(), kp = s.kapanan, elmas = o => R.ayar.elmas && o.elmas ? `, ${t('genel.elmas', {n: o.elmas})}` : '';
  const od = o => o.kolluk ? `<b>${t('rankSayfa.kolluk', {ad: t(`rank.${o.rank}.ad`)})}</b>${elmas(o)}` : '';
  k.innerHTML = `${kp ? `<div class="rKap"><i>${armaSVG(kp.rank)}</i><span><b>${t('rankSayfa.sezonBitti', {ay: kp.ad})}</b>${t('rankSayfa.sezonEnIyi', {ad: kp.enAd})}${R.ayar.kolluk && kp.odul.some(o => o.tur == 'kozmetik') ? ' ' + t('rankSayfa.kollukHazir') : ''} ${t('rankSayfa.sezonYeni')}</span><button class="ikinci" data-g>${t('genel.tamam')}</button></div>` : ''}
  ${R.ayar.karsilasma ? `<div class="rMer"><button data-m="tek" aria-pressed="${m == 'tek'}">${t('rankSayfa.tek')}</button><button data-m="mac" aria-pressed="${m == 'mac'}">${t('rankSayfa.mac')}</button></div>` : ''}
  <div class="rSol"><div class="rBuy" style="--r:${ARMA_RENK[d.rank].orta};--ra:${ARMA_RENK[d.rank].acik}"><i>${armaSVG(d.rank)}</i>${I.ad?.() ? `<p class="rKim"><i>${I.forma()}</i>${I.ad()}</p>` : ''}<h2 style="color:${ARMA_RENK[d.rank].yazi}">${d.ad}</h2>${d.seri ? kutucuk(d.seri) : d.efsane ? '' : cubuk(d)}
  <p>${d.seri ? t('rankSayfa.terfi', {n: 2 - d.seri.g}) : d.efsane ? t('genel.puan', {n: d.p}) : t('rankSayfa.puan100', {n: d.p})}</p></div>
  ${m == 'tek' ? `<p class="rHed"><b>${t('rankSayfa.hedefin', {n: R.hedefBul(g.kar, g.saha, g.oran)})}</b><span>${t('rankSayfa.hedefNe', {kar: kAd(g.kar), saha: sAd(g.saha)})}</span></p>` : `<p class="rHed"><b>${t('rankSayfa.macBas')}</b><span>${t('rankSayfa.macNe')}</span></p>`}</div><div class="rSag">
  <ol class="rMerd">${RANKLAR.map((r, i) => `<li class="${i == d.no ? 'v' : i > d.no ? 'k' : ''}"><i>${armaSVG(r.id)}</i><span>${r.ad}</span></li>`).join('')}</ol>
  <div class="rSez"><h3>${t('rankSayfa.sezon', {ay: s.ad})} <small>${s.gun == 1 ? t('rankSayfa.sonGun') : t('takvim.gunKaldi', {n: s.gun})}</small></h3><p>${s.oyun ? t('rankSayfa.ayEnIyi', {ad: s.enAd}) : t('rankSayfa.ayYok')}</p>${R.ayar.kolluk ? `<div class="rKol"></div><p>${s.odul.kolluk ? `${t('rankSayfa.odulSenin', {odul: od(s.odul)})}${s.eksik ? `<br>${t('rankSayfa.odulOyna', {n: s.eksik})}` : ''}` : t('rankSayfa.odulBronz', {odul: od(s.sonraki)})}</p>` : ''}</div>${yalniz()}</div>`;
  const kr = s.odul.kolluk ? s.odul.rank : s.sonraki.rank; k.querySelector('.rKol')?.append(kollukCanvas(kr, {w: 512, h: 144, mac: m == 'mac'}));
}
function rekorCiz(k) {
  const r = R.rekorlar(), T = r.t, en = r.liste[0], kutu = (b, s, a = '') => `<div><b>${b}</b><span>${s}</span>${a ? `<small>${a}</small>` : ''}</div>`, yer = e => [kAd(e.k), sAd(e.c)].filter(Boolean).join(', ');
  if (!en) { k.innerHTML = `<div class="rBos"><i>${armaSVG('mahalle')}</i><h2>${t('rankSayfa.rekorYok')}</h2><p>${t('rankSayfa.rekorYokNe')}</p></div>`; return; }
  const tepe = o => Math.max(1, ...Object.values(o).map(e => e.p)), dizi = (L, o, renk) => { const u = tepe(o); return L.map(([id, ad], i) => { const e = o[id]; return `<li class="${e ? '' : 'k'}"><span>${ad}</span><u><s style="width:${e ? Math.max(6, e.p / u * 100) : 0}%;background:${renk(id, i)}"></s></u><b>${e ? e.p : '–'}</b></li>`; }).join(''); };
  k.innerHTML = `<div class="rTepe"><div><span>${t('rankSayfa.enIyiSkor')}</span><b>${en.p}</b><small>${yer(en) || t('rankSayfa.eskiRekor')}${en.t ? ' · ' + gun(en.t) : ''}</small></div><div><span>${t('rankSayfa.buAy')}</span><b>${r.ay ? r.ay.p : '–'}</b><small>${r.ay ? yer(r.ay) : t('rankSayfa.oynamadin')}</small></div></div>
  <div class="rKut">${kutu(T.enSeri, t('rankSayfa.enUzunSeri'), r.seri ? yer(r.seri) : '')}${kutu(T.enSon, t('rankSayfa.sonBasket'), t('rankSayfa.birOyunda'))}</div>
  <h3>${t('rankSayfa.enIyi10')}</h3><ol class="rLis">${r.liste.map((e, i) => `<li class="m${i}"><i>${i + 1}</i><span>${yer(e) || t('rankSayfa.eskiRekorB')}<small>${[e.b ? t('rankSayfa.basketli', {n: e.b}) : '', gun(e.t)].filter(Boolean).join(' · ')}</small></span><b>${e.p}</b></li>`).join('')}</ol>
  <h3>${t('rankSayfa.karaktere')}</h3><ul class="rCiz">${dizi(Object.entries(KARAKTERLER).map(([i, c]) => [i, c.ad]), r.kar, id => KRENK[id] || '#7a3f98')}</ul>
  <h3>${t('rankSayfa.sahaya')}</h3><ul class="rCiz">${dizi(SAHALAR.map(s => [s.id, s.ad]), r.saha, (_, i) => ['#e8674f', '#25b0c4', '#7a3f98', '#8f88bd', '#e0963f', '#1f8a94', '#5b8fd0'][i % 7])}</ul>
  <h3>${t('rankSayfa.toplam')}</h3><div class="rKut u">${kutu(sayi(T.oyun), t('rankSayfa.tOyun'))}${kutu(sayi(T.basket), t('rankSayfa.tBasket'))}${kutu(sayi(T.temiz), t('rankSayfa.tTemiz'))}${kutu(sayi(T.uzak), t('rankSayfa.tUzak'))}${kutu(sayi(T.son), t('rankSayfa.tSon'))}${kutu(sayi(T.puan), t('rankSayfa.tPuan'))}</div>${yalniz()}`;
}
function basarimCiz(k) {
  const L = R.basarimlar(), n = L.filter(b => b.acik).length, sira = [...L].sort((a, b) => !!b.acik - !!a.acik || b.n / b.hedef - a.n / a.hedef);
  k.innerHTML = `<p class="rSay">${t('rankSayfa.basarimSay', {n, hepsi: L.length})}</p><ul class="rBasL">${sira.map(b => `<li class="${b.acik ? 'v' : ''}"><i>${b.rank ? armaSVG(b.rank, {soluk: !b.acik}) : b.acik ? SIMGE.yildiz : SIMGE.kilit}</i><span><b>${b.ad}</b>${b.metin}${b.acik || b.hedef == 1 ? '' : `<u class="rCub"><s style="width:${b.n / b.hedef * 100}%"></s></u>`}</span><em>${b.acik ? gun(b.acik) : b.hedef > 1 ? `${sayi(b.n)}/${sayi(b.hedef)}` : ''}${b.esya ? `<small>${t('odulEsya.' + b.esya)}</small>` : b.elmas ? `<small>${t('genel.elmas', {n: b.elmas})}</small>` : ''}</em></li>`).join('')}</ul>`;
}
