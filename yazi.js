/* Oyun içi çizgi roman yazıları: "+4", "Blok!", "Son saniye!". Her yazı bir kez küçük bir tuvale çizilir, sonra yalnız yeri ve boyu oynar
   (transform ve opacity): sayfa düzeni yeniden hesaplanmaz.
   yaziKur(kutu)  bir kez    yaziHazirla()  yazı tipi yüklendikten sonra sık yazıları önden çizer
   yaziGoster(metin, {x, y}, tur, alt, kat)   x, y: kameradan geçmiş yer (-1..1). tur: puan temiz son kotu odul sure   yaziSil() */
import {t} from './dil.js';
const {min, max, PI} = Math, MUR = '#1b0f2b';
// [üst renk, alt renk], punto, ömür (sn)
const TUR = {puan: [['#fff0a0', '#ffc21f'], 50, .62], puan2: [['#ffe066', '#ff8a1f'], 56, .64], puan3: [['#ffd23f', '#ff4b2e'], 62, .66], puan4: [['#d8fdff', '#38b6ff'], 68, .68], temiz: [['#ffffff', '#8ff0df'], 54, .64],
  son: [['#fff27a', '#ff5a2a'], 60, .78], kotu: [['#ffb09c', '#ff4b3a'], 32, .5], blok: [['#fff0a0', '#ffc21f'], 34, .5], odul: [['#fff6c0', '#ffc21f'], 30, .8], sure: [['#ffffff', '#7ff0e0'], 32, .8], tam: [['#eaffd0', '#3fd36c'], 54, .7]};
const HAVUZ = 10, L = []; let az = false, sira = 0;
function ciz(o, metin, tur, alt) {
  const [[ust, altR], punto] = TUR[tur], k = min(2, devicePixelRatio || 1), c = o.c, x = c.getContext('2d'), F = p => `${p}px Titan,'Arial Black',sans-serif`; x.font = F(punto); const harf = [...metin], gen = harf.map(h => x.measureText(h).width * (h == ' ' ? .7 : .94)), w = gen.reduce((a, b) => a + b, 0), ap = max(18, punto * .4); x.font = F(ap); const aw = alt ? x.measureText(alt).width : 0;
  const W = Math.ceil(max(w, aw) + punto * .5 + 14), H = Math.ceil(punto * 1.35 + (alt ? ap * 1.15 : 0) + 8); c.width = W * k; c.height = H * k; c.style.width = W + 'px'; c.style.height = H + 'px'; c.style.margin = `${-H / 2}px 0 0 ${-W / 2}px`; o.w = W; o.h = H; o.ad = metin + '|' + tur + '|' + (alt || '');
  x.setTransform(k, 0, 0, k, 0, 0); x.lineJoin = 'round'; x.textBaseline = 'alphabetic';
  const yaz = (parca, genler, tw, p, y0, renk, kalin, oyna) => { x.font = F(p); // önce bütün harflerin mürekkebi, sonra içleri: komşu harfin çizgisi üste binmez
    for (const kat of [0, 1, 2]) { let X = (W - tw) / 2; parca.forEach((h, i) => { const g = genler[i], s = oyna ? (i % 2 ? 1 : -1) : 0, orta = (i - (parca.length - 1) / 2); x.save(); x.translate(X + g / 2, y0 + (oyna ? Math.abs(orta) * p * .028 + s * p * .018 : 0)); x.rotate(oyna ? orta * .035 + s * .045 : 0); x.textAlign = 'center';
      if (kat == 0) { x.strokeStyle = MUR; x.lineWidth = kalin; x.strokeText(h, 0, 0); x.strokeText(h, 0, p * .07); } else if (kat == 1) { x.fillStyle = renk; x.fillText(h, 0, 0); }
      else if (oyna && p > 36) { x.beginPath(); x.rect(-g, -p, g * 2, p * .5); x.clip(); x.globalAlpha = .55; x.lineWidth = 1.6; x.strokeStyle = '#fff'; x.strokeText(h, 0, 0); } x.restore(); X += g; }); } };
  const g = x.createLinearGradient(0, -punto * .75, 0, 0); g.addColorStop(0, ust); g.addColorStop(.48, ust); g.addColorStop(.56, altR); g.addColorStop(1, altR); yaz(harf, gen, w, punto, punto * 1.06, g, punto * .2, true);
  if (alt) { x.font = F(ap); const ah = [...alt], ag = ah.map(h => x.measureText(h).width), at = ag.reduce((a, b) => a + b, 0); yaz(ah, ag, at, ap, punto * 1.22 + ap * .95, '#ffffff', ap * .3, false); }
}
export function yaziKur(kutu) {
  az = matchMedia('(prefers-reduced-motion:reduce)').matches;
  for (let i = 0; i < HAVUZ; i++) { const d = document.createElement('div'), c = document.createElement('canvas'); d.className = 'cizgiYazi'; d.append(c); kutu.append(d); L.push({d, c, ad: '', son: 0, anim: null, bit: 0, w: 0, h: 0}); }
}
function kare(tur, eg) {
  const d = (o, s, y, r) => ({opacity: o, transform: `translateY(${y}px) rotate(${r}deg) scale(${s})`}); if (az) return [{opacity: 0}, {opacity: 1, offset: .1}, {opacity: 1, offset: .8}, {opacity: 0}];
  const b = tur == 'son'; return [{...d(1, .2, 14, eg * 3), easing: 'cubic-bezier(.2,.9,.3,1)'}, {...d(1, b ? 1.14 : 1.22, -6, -eg * .6), offset: b ? .13 : .16}, {...d(1, b ? .96 : .95, 0, eg), offset: b ? .22 : .28}, {...d(1, 1, 0, eg), offset: .34}, {...d(1, 1.02, -3, eg), offset: .78, easing: 'ease-in'}, {...d(0, .45, -26, eg * 1.6)}];
}
const bul = ad => { let e = L[0]; for (const o of L) { if (o.ad == ad && performance.now() > o.bit) return o; if (o.son < e.son) e = o; } return e; };
/** Dil değişince de çağrılır: eski dilde çizilmiş tuvaller unutulur */
export function yaziHazirla() {
  yaziSil(); for (const o of L) o.ad = ''; const blok = t('oyun.blok'), son = t('oyun.sonSaniye');
  for (const [m, tur, a] of [['+2', 'puan'], ['+3', 'puan', t('oyun.uzaktan')], ['+3', 'temiz', t('oyun.tertemiz')], ['+4', 'puan2'], [blok, 'kotu'], [blok, 'blok', '+1'], [son, 'son', '+2'], [son, 'son', '+3']]) { const o = L.find(o => !o.ad); if (o) ciz(o, m, tur, a); }
}
export function yaziGoster(m, e, tur, alt, kat = 1) {
  if (tur == 'puan' && kat > 1) tur += min(4, kat); if (!TUR[tur]) tur = 'odul'; const ad = m + '|' + tur + '|' + (alt || ''), o = bul(ad); if (o.ad != ad) ciz(o, m, tur, alt); o.son = ++sira; if (tur == 'son') yaziSil();
  const W = innerWidth, H = innerHeight, s = tur == 'son' ? min(H < 480 ? .95 : 1.7, (W - 12) / o.w / 1.1) : H < 480 ? .82 : 1, yx = o.w * s / 2 + 5, yy = o.h * s / 2; const x = min(W - yx, max(yx, (e.x * .5 + .5) * W)), y = min(H * .9, max(yy + min(96, H * .19), (.5 - e.y * .5) * H));
  o.d.style.transform = `translate(${x | 0}px,${y | 0}px) scale(${s.toFixed(3)})`; const sure = TUR[tur][2] * 1000; o.bit = performance.now() + sure; o.anim?.cancel(); o.anim = o.c.animate(kare(tur, sira % 2 ? -4 : 4), {duration: sure});
}
export const yaziSil = () => { for (const o of L) { o.anim?.cancel(); o.bit = 0; } };
