/* Oynarken öğreten ipuçları ve resimli rehber.
   Her ipucu, konusu ilk kez karşına çıktığında bir kez görünür: hedefini halka ve okla gösterir, saat o sırada bekler, oyun durmaz, girdi hiç engellenmez.
     const O = ogreticiKur({G, K, yaz, pota, sav, ben: () => ben, ekrana, kat, izin: () => bool, tekrar: () => {}})
     O.her(dt)      her karede (yalnız çizilen oyunda)      O.dondu   saat beklesin mi      O.basla()   yeni oyunda      O.sil()   ana sayfaya dönünce
     O.rehber()     resimli rehberi açar
   Görülenler K.ders listesinde tutulur. */
import {t as yazi_, dil, dilUygula} from './dil.js';
const $ = i => document.getElementById(i), cl = (x, a, b) => Math.min(b, Math.max(a, x));
const el = i => { const e = $(i), r = e?.getBoundingClientRect(); return r?.width ? [r.left + r.width / 2, r.top + r.height / 2, r.height / 2 + 7, r.width / 2 + 7] : null; };

export const DERSLER = ['sut', 'basket', 'seri', 'yildiz', 'saat', 'ikiKat', 'super', 'savunma', 'carpan'];
/** Sayfa resmi Türkçede rehber-<ad>.webp (içinde yazı var), öteki dillerde rehber-<ad>-genel.webp (yazısız); yazıları sözlükte rehber.<ad>.b ve .m */
const SAYFA = ['sut', 'sure', 'seri', 'odul', 'super', 'mac'];

export function ogreticiKur(o) {
  const {G, K} = o, kutu = document.createElement('div'); kutu.id = 'ders'; kutu.hidden = true; kutu.innerHTML = '<u></u><p role="status"></p><i></i>'; document.body.insertBefore(kutu, $('bekle') || $('ev'));
  const [halka, yazi, ok] = kutu.children, var_ = id => K.ders.includes(id); let acik = null, t = 0, ara = 0, ilk = 0;
  const dunya = (x, y, r = 34) => { const p = o.ekrana(x, y); return [(p.x * .5 + .5) * innerWidth, (.5 - p.y * .5) * innerHeight, r]; };
  const odul = tur => G.odul?.tur == tur, odulYer = () => G.odul ? dunya(G.odul.g.position.x, G.odul.g.position.y) : null;
  /* sira önem sırasıdır. ne: ne zaman gösterilir, yer: [x, y, yarı boy, yarı en], bitti: erken kapanma, en: en çok kaç sn */
  const L = {
    sut:     {ne: () => G.basket == 0 && G.hal == 'oyun', yer: () => dunya(o.pota.x, o.pota.y, 44), bitti: () => G.basket > 0, en: 40},
    basket:  {ne: () => G.basket >= 1, yer: () => el('sure'), en: 4},
    yildiz:  {ne: () => odul('yildiz'), yer: odulYer, bitti: () => !odul('yildiz'), en: 8},
    saat:    {ne: () => odul('saat'), yer: odulYer, bitti: () => !odul('saat'), en: 8},
    ikiKat:  {ne: () => odul('ikiKat'), yer: odulYer, bitti: () => !odul('ikiKat'), en: 8},
    savunma: {ne: () => o.sav.some(d => d.acik), yer: () => { const d = o.sav.find(d => d.acik); return d ? dunya(d.x, 2.6, 46) : null; }, en: 4},
    super:   {ne: () => G.guc >= 1 && !G.sup, yer: () => el('super'), bitti: () => G.guc < 1, en: 7},
    seri:    {ne: () => G.basket >= 2 && G.seri >= 1, yer: () => el('seriTop'), en: 4.5},
    carpan:  {ne: () => o.kat() > 1, yer: () => el('seri'), en: 4},
  };
  function kapat() { if (!acik) return; if (!K.ders.includes(acik)) K.ders.push(acik); o.yaz(); acik = null; ara = 1.4; kutu.hidden = true; }
  function ac(id) { acik = id; t = 0; ilk = 1; yazi.textContent = yazi_('ders.' + id); kutu.hidden = false; kutu.classList.remove('v'); void kutu.offsetWidth; kutu.classList.add('v'); }
  /** Balonun yeri */
  function koy() {
    const p = L[acik].yer(); if (!p) { kutu.style.visibility = 'hidden'; return; } kutu.style.visibility = ''; const [x, y, r, e = r] = p, w = yazi.offsetWidth, tepe = y < 130;   // saat, puan ve seri topları yukarıda: balon hemen altlarına, okla
    // ötekilerde balon hep gökyüzünde durur: topu, nişanı ve oyuncuları örtmez; hedefi yalnız halka gösterir
    const s = $('oyunUst').getBoundingClientRect(), dar = innerHeight < 480, kx = tepe ? cl(x - w / 2, 10, innerWidth - w - 10) : dar ? 14 : (innerWidth - w) / 2, ky = tepe ? y + r + 18 : s.bottom + (dar ? 26 : 34); ok.hidden = !tepe;
    halka.style.transform = `translate(${x - e}px,${y - r}px)`; halka.style.width = e * 2 + 'px'; halka.style.height = r * 2 + 'px'; halka.style.borderRadius = e > r * 1.2 ? '20px' : '50%'; yazi.style.transform = `translate(${kx}px,${ky}px)`;
    ok.style.transform = `translate(${cl(x, kx + 24, kx + w - 24) - 11}px,${ky - 12}px) rotate(45deg)`; ilk = 0;
  }
  const O = {
    get dondu() { return !!acik; }, get acik() { return acik; },
    her(dt) {
      if (!o.izin() || G.durdu || G.duduk || G.hal != 'oyun') { if (acik && (G.hal != 'oyun' || G.duduk)) kapat(); else if (acik) kutu.hidden = true; return; }
      if (acik) { kutu.hidden = false; t += dt; const d = L[acik]; if (t > 1.1 && d.bitti?.() || t > d.en) return kapat(); return koy(); }
      if ((ara -= dt) > 0 || K.ders.filter(x => !x.startsWith('halka')).length >= DERSLER.length) return; for (const id in L) if (!var_(id) && L[id].ne()) { ac(id); return koy(); }
    },
    basla() { ara = .25; acik = null; kutu.hidden = true; }, sil() { acik = null; kutu.hidden = true; },
    rehber() { kur(); R.hidden = false; S.scrollLeft = 0; git(0, true); }, rehberKapat() { if (R) R.hidden = true; }, get rehberAcik() { return !!R && !R.hidden; },
    dilYenile() { if (acik) yazi.textContent = yazi_('ders.' + acik); if (R) { isaret(); R.querySelectorAll('img').forEach((e, i) => { e.src = resim(SAYFA[i]); }); } },
  };

  /* ---------- resimli rehber ---------- */
  let R = null, S = null, no = 0;
  function git(n, hemen) { no = cl(n, 0, SAYFA.length - 1); S.scrollTo({left: no * S.clientWidth, behavior: hemen ? 'auto' : 'smooth'}); isaret(); }
  function isaret() { R.querySelectorAll('#rhNokta i').forEach((e, i) => { e.className = i == no ? 'v' : ''; }); R.querySelector('[data-r=ileri]').textContent = yazi_(no == SAYFA.length - 1 ? 'rehber.basla' : 'rehber.sonraki'); }
  const resim = r => `rehber-${r}${dil() == 'tr' ? '' : '-genel'}.webp`;
  function kur() {
    if (R) return; R = document.createElement('div'); R.id = 'pRehber'; R.className = 'ortu'; R.hidden = true;
    R.innerHTML = `<section class="panel"><h2 data-t="rehber.baslik"></h2><div id="rhSerit" class="kaydir" tabindex="0">${SAYFA.map(r => `<article><img src="${resim(r)}" alt="" width="640" height="480"><h3 data-t="rehber.${r}.b"></h3><p data-t="rehber.${r}.m"></p></article>`).join('')}</div><div id="rhNokta" aria-hidden="true">${SAYFA.map(() => '<i></i>').join('')}</div><button class="ana" data-r="ileri"></button><button class="ikinci" data-r="kapat" data-t="genel.kapat"></button></section>`; dilUygula(R);
    document.body.insertBefore(R, $('bekle') || kutu); S = R.querySelector('#rhSerit');
    S.addEventListener('scroll', () => { const n = Math.round(S.scrollLeft / S.clientWidth); if (n != no) { no = n; isaret(); } }, {passive: true});
    R.addEventListener('click', e => { const b = e.target.closest('button')?.dataset.r; if (b == 'ileri') { if (no == SAYFA.length - 1) { O.rehberKapat(); o.tekrar(); } else git(no + 1); } else if (b == 'kapat' || e.target == R) O.rehberKapat(); });
    addEventListener('keydown', e => { if (!O.rehberAcik) return; if (e.key == 'ArrowRight') git(no + 1); else if (e.key == 'ArrowLeft') git(no - 1); else if (e.key == 'Escape') O.rehberKapat(); else return; e.preventDefault(); e.stopPropagation(); }, true);
    addEventListener('resize', () => { if (O.rehberAcik) git(no, true); });
  }
  return O;
}
