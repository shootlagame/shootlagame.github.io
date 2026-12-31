/* Karşılaşmanın ekran yazıları ve panelleri. Kendi DOM'unu kurar (index.html'e yalnız mac.css bağlanır). Kuralları bilmez. */
import {SIMGE} from './saha.js';
import {RAKIPLER, ZORLUK} from './mac-rakip.js';
import {K} from './kayit.js';
import {MK} from './mac-kayit.js';
import {t, dilUygula, ondalik} from './dil.js';
const ekle = (h) => { const k = document.createElement('template'); k.innerHTML = h.trim(); const e = k.content.firstElementChild; dilUygula(k.content); document.body.insertBefore(e, document.getElementById('bekle')); return e; };
const kalkan = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round" aria-hidden="true"><path d="M12 2.500l8 3v6c0 5-3.400 8.300-8 10-4.600-1.700-8-5-8-10v-6z" fill="currentColor"/></svg>';
const top = '<svg viewBox="0 0 24 24" fill="none" stroke="#1b0f2b" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="9.500" fill="#ff7a2c"/><path d="M2.500 12h19M12 2.500v19M5.300 5.300c3.300 3.800 3.300 9.600 0 13.400M18.700 5.300c-3.300 3.800-3.300 9.600 0 13.400"/></svg>';
/** Rakip rozeti: numaralı forma */
export const rozet = ([g, s, n]) => `<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M14 4c1 6 5 9 10 9s9-3 10-9l6 2c-1 8 0 12 4 16v20c-13 4-27 4-40 0V22c4-4 5-8 4-16z" fill="${g}" stroke="#1b0f2b" stroke-width="3" stroke-linejoin="round"/><path d="M4.500 36v6c13 3.700 26 3.700 39 0v-6c-13 3.700-26 3.700-39 0z" fill="${s}"/><text x="24" y="33" text-anchor="middle" font-family="Titan" font-size="17" fill="#fff3dc" stroke="#1b0f2b" stroke-width="3.500" paint-order="stroke">${n}</text></svg>`;
const zor = z => `<span class="macZor z${z}">${ZORLUK[z]}</span>`;

export function macArayuz(iste) {
  const u = ekle(`<div id="macUst" hidden><div class="macKart ben"><i></i><span></span><b>0</b></div><div id="macOrta"><div id="macSaat" role="timer">8</div><small id="macTur"></small></div><div class="macKart rak"><i></i><span></span><b>0</b></div><button id="macDur" class="yuv" data-t-l="genel.duraklat">${SIMGE.dur}</button></div>`),
    rol = ekle('<div id="macRol" class="kon" role="status" hidden><b></b><span></span></div>'), ip = ekle('<p id="macIpucu" class="kon" hidden></p>'),
    ara = ekle(`<div id="macAra" class="ortu" hidden><section class="panel"><h2 data-t="dur.baslik"></h2><p class="macNot" data-t="mac.birak"></p><button class="ana" data-is="devam" data-t="dur.devam"></button><div class="sira"><button class="ikinci" data-is="bastan" data-t="dur.bastan"></button><button class="ikinci" data-is="ev" data-t="genel.anaSayfa"></button></div><button class="ikinci ayar" data-is="ses"></button></section></div>`),
    son = ekle('<div id="macSon" class="ortu" hidden><section class="panel"><h2></h2><p class="macSkor"><b></b><i>:</i><b></b></p><div class="macRank"></div><p class="macOdul"></p><p class="macSoz"></p><dl></dl><button class="ana" data-is="rovans" data-t="mac.rovans"></button><div class="sira"><button class="ikinci" data-is="sec" data-t="mac.baskaRakip"></button><button class="ikinci" data-is="ev" data-t="genel.anaSayfa"></button></div></section></div>'),
    sec = ekle('<div id="macSec" class="ortu" hidden><section class="panel genis"><h2 data-t="mac.baslik"></h2><div id="macSira"></div><div id="macListe"></div><button class="ikinci" data-is="kapat" data-t="genel.kapat"></button></section></div>');
  const [kb, kr] = u.querySelectorAll('.macKart'), saat = u.querySelector('#macSaat'), tur = u.querySelector('#macTur'); let sonS = -1, sonD = '', rolS = 0, sirada = null, acildi = 0, sonYap = null;
  const bas = (e, id) => { if (e === son && performance.now() - acildi < 300) return; iste[id]?.(); };      // son şutun parmağı düğmeye basmasın
  for (const p of [ara, son, sec]) p.addEventListener('click', e => { const b = e.target.closest('button'); if (b) { b.blur(); if (b.dataset.rakip) iste.basla(b.dataset.rakip); else if (b.dataset.is) bas(p, b.dataset.is); } else if (p === sec && e.target === sec) iste.kapat(); });
  u.querySelector('#macDur').addEventListener('click', e => { e.currentTarget.blur(); iste.dur(); });
  const ziple = e => { e.classList.remove('z'); void e.offsetWidth; e.classList.add('z'); };
  return {
    ac(a) { u.hidden = !a; document.body.classList.toggle('macta', a); if (!a) { rol.hidden = ip.hidden = ara.hidden = son.hidden = sec.hidden = true; } },
    ad(r, ben) { this.adYaz(r, ben); kb.children[2].textContent = kr.children[2].textContent = 0; sonS = -1; son.hidden = ara.hidden = sec.hidden = true; },
    puan(b, r, kim) { kb.children[2].textContent = b; kr.children[2].textContent = r; if (kim >= 0) ziple([kb, kr][kim].children[2]); },
    kart: son, /** hucum: sıra bende mi. savunma: önümde ya da onun önünde savunmacı var mı */
    rol(hucum, savunma, baslik, alt) {
      kb.classList.toggle('aktif', hucum); kr.classList.toggle('aktif', !hucum); kb.children[0].innerHTML = hucum ? top : savunma ? kalkan : ''; kr.children[0].innerHTML = !hucum ? top : savunma ? kalkan : '';
      rol.className = 'kon ' + (hucum ? 'h' : 's'); rol.children[0].textContent = baslik; rol.children[1].textContent = alt || ''; rol.hidden = false; void rol.offsetWidth; rol.classList.add('v'); clearTimeout(rolS); rolS = setTimeout(() => { rol.hidden = true; }, 1500);
    },
    tur(m) { tur.textContent = m; },
    saat(s, d) { const n = s < 3 && s > 0 ? Math.ceil(s * 10) : 100 + Math.ceil(s); if (n != sonS) { sonS = n; saat.textContent = n < 100 ? ondalik(n / 10, true) : n - 100; } if (d != sonD) { sonD = d; saat.className = d; } },
    ipucu(m) { if (!m) ip.hidden = true; else { ip.textContent = m; ip.hidden = false; } },
    ara(a) { ara.hidden = !a; if (a) this.sesCiz(); }, sesCiz() { ara.querySelector('[data-is=ses]').innerHTML = (K.ses ? SIMGE.sesAcik : SIMGE.sesKapali) + t('genel.ses'); },
    /** yap(): kartın içi, o anki dilde. yalnizYaz: dil değişti, kart yerinde yeniden yazılır */
    son(yap, yalnizYaz) {
      const o = (sonYap = yap)(); if (!yalnizYaz) acildi = performance.now(); son.dataset.hal = o.sonuc; son.querySelector('h2').textContent = o.baslik; son.querySelector('.macRank').innerHTML = ''; const b = son.querySelectorAll('.macSkor b'); b[0].textContent = o.puan[0]; b[1].textContent = o.puan[1];
      son.querySelector('.macSoz').innerHTML = `<i>${rozet(o.forma)}</i><span><u>${o.rakip.ad}</u>${o.soz}</span>`; son.querySelector('dl').innerHTML = o.sayilar.map(([a, x, y]) => `<div><dd>${x}</dd><dt>${a}</dt><dd>${y}</dd></div>`).join('');
      const od = son.querySelector('.macOdul'); od.hidden = !o.odul; od.innerHTML = o.odul?.html || ''; rol.hidden = ip.hidden = true; son.hidden = false; o.odul?.kart?.(son.querySelector('.macRank'), yalnizYaz);
    },
    sec(s) {
      sirada = s; sec.querySelector('#macSira').innerHTML = `<i>${rozet(s.forma)}</i><span><b>${s.ad}</b>${s.soz}</span>${zor(s.zor)}<button class="ana" data-rakip="${s.id}">${t('mac.hemenOyna')}</button>`;
      sec.querySelector('#macListe').innerHTML = RAKIPLER.map(r => { const [k, y] = MK.rakip[r.id]; return `<button data-rakip="${r.id}" class="${r.id == s.id ? 'v' : ''}" aria-label="${r.ad}, ${ZORLUK[r.zor]}"><i>${rozet(r.forma)}</i><b>${r.ad}</b>${zor(r.zor)}<small>${k + y ? t('mac.aranizda', {ben: k, sen: y}) : r.oz}</small></button>`; }).join(''); son.hidden = true; sec.hidden = false;
    },
    dilYenile() { sonS = -1; if (!ara.hidden) this.sesCiz(); if (!sec.hidden) this.sec(sirada); if (!son.hidden) this.son(sonYap, true); },
    adYaz(r, ben) { kr.children[1].textContent = r.ad; kb.children[1].textContent = ben?.ad || t('genel.sen'); },
    secKapat() { sec.hidden = true; }, get acik() { return !sec.hidden || !son.hidden || !ara.hidden; }, get sonAcik() { return !son.hidden; }, get secAcik() { return !sec.hidden; }
  };
}
