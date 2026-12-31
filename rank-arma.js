/* Rank armaları: yedi rozet. Tek çizim tablosu hem satır içi SVG'ye hem canvas'a gider, ikisi hep aynıdır.

   armaSVG(id, {basamak, sinif, soluk})   -> '<svg ...>'      basamak 1..3: altta o kadar çentik (3 en alt basamaktır, 1 çentik; 1 en üsttür, 3 çentik)
   armaCiz(x2d, id, x, y, boy, basamak)   canvas'a çizer (x, y sol üst köşe)
   kollukCanvas(id, {w, h, mac})          -> <canvas>         kolluk (kol bandı) dokusu; yatayda kesintisiz sarar, arma ortadadır. mac: karşılaşma kolluğu, baklava yerine çapraz şerit
                                          three ile: new T.CanvasTexture(kollukCanvas('altin')), colorSpace = SRGB
   ARMA_RENK[id] {koyu, orta, acik, yazi} rank'in renkleri (çubuk, yazı, kolluk zemini)

   Bu dosya hiçbir şey içe aktarmaz. Yollarda yalnız büyük M L Q C Z kullanılır: aynalama buna dayanır. */
const M = '#1b0f2b', KREM = '#fff3dc';
export const ARMA_RENK = {
  mahalle: {koyu: '#8f4a3a', orta: '#c4694c', acik: '#e39a72', yazi: '#8f3f2c'},
  bronz:   {koyu: '#8a4a22', orta: '#cf7d3c', acik: '#f2ae6b', yazi: '#8f4715'},
  gumus:   {koyu: '#6d7ba3', orta: '#b4c0dc', acik: '#eef3ff', yazi: '#4d5a86'},
  altin:   {koyu: '#d98a12', orta: '#ffc02e', acik: '#ffe98f', yazi: '#8f5a00'},
  platin:  {koyu: '#0f7f86', orta: '#35c9c0', acik: '#b4fff0', yazi: '#0b6a70'},
  yildiz:  {koyu: '#5b35b0', orta: '#9a63f0', acik: '#d9b8ff', yazi: '#5b2fa8'},
  efsane:  {koyu: '#c01f3a', orta: '#ff4f2e', acik: '#ffb02c', yazi: '#b3182f'},
};
const n1 = v => Math.round(v * 10) / 10;
const ayna = d => { let x = true; return d.replace(/-?\d+(\.\d+)?/g, v => { const r = x ? n1(64 - v) : v; x = !x; return r; }); };
const daire = (x, y, r) => { const k = r * .5523; return `M${n1(x - r)} ${y}C${n1(x - r)} ${n1(y - k)} ${n1(x - k)} ${n1(y - r)} ${x} ${n1(y - r)}C${n1(x + k)} ${n1(y - r)} ${n1(x + r)} ${n1(y - k)} ${n1(x + r)} ${y}C${n1(x + r)} ${n1(y + k)} ${n1(x + k)} ${n1(y + r)} ${x} ${n1(y + r)}C${n1(x - k)} ${n1(y + r)} ${n1(x - r)} ${n1(y + k)} ${n1(x - r)} ${y}Z`; };
const cokgen = p => 'M' + p.map(q => q.map(n1).join(' ')).join('L') + 'Z';
const yildizNokta = (x, y, R, r, n = 5) => Array.from({length: n * 2}, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / n, q = i % 2 ? r : R; return [x + Math.cos(a) * q, y + Math.sin(a) * q]; });
const kalkan = (a, y0, y1) => { const x0 = 32 - a, x1 = 32 + a, o = y0 + (y1 - y0) * .5; return `M32 ${y0}Q${x1 - a * .45} ${y0 + 5} ${x1} ${y0 + 4}L${x1} ${o}Q${x1 - 1} ${y1 - 9} 32 ${y1}Q${x0 + 1} ${y1 - 9} ${x0} ${o}L${x0} ${y0 + 4}Q${x0 + a * .45} ${y0 + 5} 32 ${y0}Z`; };
const kalkanSol = (a, y0, y1) => { const x0 = 32 - a, o = y0 + (y1 - y0) * .5; return `M32 ${y0}L32 ${y1}Q${x0 + 1} ${y1 - 9} ${x0} ${o}L${x0} ${y0 + 4}Q${x0 + a * .45} ${y0 + 5} 32 ${y0}Z`; };
/* katman: {d: yol, f: dolgu, s: çizgi rengi, w: çizgi kalınlığı} */
const kat = (d, f, w = 0, s = M) => ({d, f, s, w}), cizgi = (d, w = 2, s = M) => ({d, f: '', s, w});
const cift = (d, f, w) => [kat(d, f, w), kat(ayna(d), f, w)];
const top = (x, y, r, renk, parlak, w = 2) => [kat(daire(x, y, r), renk, w + 1.4), kat(`M${n1(x - r * .62)} ${n1(y - r * .1)}Q${n1(x - r * .55)} ${n1(y - r * .62)} ${n1(x - r * .02)} ${n1(y - r * .66)}Q${n1(x - r * .3)} ${n1(y - r * .42)} ${n1(x - r * .62)} ${n1(y - r * .1)}Z`, parlak),
  cizgi(`M${n1(x - r)} ${y}L${n1(x + r)} ${y}`, w), cizgi(`M${x} ${n1(y - r)}L${x} ${n1(y + r)}`, w), cizgi(`M${n1(x - r * .7)} ${n1(y - r * .7)}Q${n1(x - r * .1)} ${y} ${n1(x - r * .7)} ${n1(y + r * .7)}`, w), cizgi(`M${n1(x + r * .7)} ${n1(y - r * .7)}Q${n1(x + r * .1)} ${y} ${n1(x + r * .7)} ${n1(y + r * .7)}`, w)];
/** Sol kanat, tüy tüy; n tüy sayısı */
const kanat = (n, y, renkler, uz = 1) => { const L = []; for (let i = n - 1; i >= 0; i--) { const u = (26 - i * 5) * uz, a = y + i * 7, x = 24, yu = a - 14 + i * 5; L.push(...cift(`M${x} ${n1(a + 9)}Q${n1(x - u * .55)} ${n1(a + 9)} ${n1(x - u)} ${n1(yu)}Q${n1(x - u * .5)} ${n1(a - 5)} ${x} ${n1(a - 3)}Z`, renkler[i % renkler.length], 3.2)); } return L; };
const R = ARMA_RENK;
const CIZ = {
  // duvara çizilmiş tebeşir top: en sade biçim, yuvarlak
  mahalle: [kat(daire(32, 32, 24), R.mahalle.orta, 4), kat('M11 25L53 25L55 32L9 32Z', R.mahalle.koyu), kat('M10 41L54 41L50 48L14 48Z', R.mahalle.koyu), cizgi('M22 9L22 17M42 10L42 17M32 17L32 25M13 17L51 17', 1.8, R.mahalle.koyu), kat(daire(32, 32, 24), '', 4),
    ...[daire(32, 32, 14), 'M18 32L46 32M32 18L32 46M22 22Q31 32 22 42M42 22Q33 32 42 42'].map(d => cizgi(d, 3, KREM))],
  // düz kalkan
  bronz: [kat(kalkan(22, 7, 58), R.bronz.orta, 4), kat(kalkanSol(20, 9.5, 55.5), R.bronz.acik), kat(kalkan(15, 14, 50), '#6b3216', 2.6), ...top(32, 30, 11.5, '#ff8f3d', '#ffd2a0', 2.2)],
  // yan kulaklar ve iki şerit
  gumus: [...kanat(1, 25, [R.gumus.orta], .95), kat(kalkan(21, 6, 59), R.gumus.orta, 4), kat(kalkanSol(19, 8.5, 56.5), R.gumus.acik), kat(kalkan(14.5, 13, 51), '#3f5290', 2.6), ...top(32, 26.5, 10.5, '#ff7a3a', '#ffd2a0', 2.2), cizgi('M23 41L32 46L41 41', 4, R.gumus.acik)],
  // taç ve iki tüylü kanat
  altin: [...kanat(2, 27, [R.altin.orta, R.altin.koyu], 1), kat('M19 21L15 5L25 11L32 2L39 11L49 5L45 21Z', R.altin.orta, 3.6), kat('M20.5 19L17.7 9L25 13.600L32 5.500L32 19Z', R.altin.acik), kat(kalkan(20, 16, 61), R.altin.orta, 4), kat(kalkanSol(18, 18.5, 58.5), R.altin.acik), kat(kalkan(14, 22, 54), '#c5283d', 2.6), ...top(32, 36, 10.5, '#ff8f3d', '#ffe0b0', 2.2)],
  // yontulmuş taş
  platin: [...kanat(3, 22, [R.platin.acik, R.platin.orta, R.platin.koyu], 1.02), kat('M20 7L44 7L55 24L32 61L9 24Z', R.platin.orta, 4), kat('M20 7L32 7L22 24L9 24Z', R.platin.acik), kat('M32 7L44 7L55 24L42 24Z', '#7ff0de'), kat('M9 24L22 24L32 61Z', '#5fe0d0'), kat('M55 24L42 24L32 61Z', R.platin.koyu), cizgi('M20 7L44 7L55 24L32 61L9 24Z', 4), ...top(32, 28, 11.5, '#fff3dc', '#ffffff', 2.2)],
  // patlayan yıldız
  yildiz: [...kanat(3, 25, [R.yildiz.acik, R.yildiz.orta, R.yildiz.koyu], 1.05), kat(cokgen(yildizNokta(32, 33, 31, 21, 10)), R.yildiz.koyu, 3.4), kat(cokgen(yildizNokta(32, 33.5, 28, 13.5)), '#ffc02e', 4), kat('M32 7L36 21L32 33L28 21Z M32 33L24.5 23L6.5 25L20 35Z M32 33L20 38L16 55L30 48Z', '#ffe98f'), ...top(32, 34, 10, '#ff6a3a', '#ffd2a0', 2.2)],
  // alev tacı, geniş kanat, yanan top
  efsane: [...kanat(3, 27, ['#ffd23f', '#ff8a2b', R.efsane.koyu], 1.16), kat('M32 1Q40 9 39 16Q44 14 45 7Q56 19 53 34Q51 53 32 62Q13 53 11 34Q8 19 19 7Q20 14 25 16Q24 9 32 1Z', R.efsane.orta, 4), kat('M32 9Q37 16 35 22Q42 22 44 16Q50 26 47 37Q44 51 32 56Q20 51 17 37Q14 26 20 16Q22 22 29 22Q27 16 32 9Z', '#ffb02c'), kat('M32 17Q43 24 42 37Q40 48 32 52Q24 48 22 37Q21 24 32 17Z', '#fff0a8'), ...top(32, 37, 12, '#7a2fb8', '#d9a5ff', 2.3), kat(cokgen(yildizNokta(32, 14, 5.5, 2.5)), KREM, 2)],
};
const katmanlar = id => CIZ[id] || CIZ.mahalle;
const centik = b => { const n = b ? 4 - b : 0, L = []; for (let i = 0; i < n; i++) L.push([32 + (i - (n - 1) / 2) * 13, 69]); return L; };

const saklanan = new Map();
export function armaSVG(id, {basamak = 0, sinif = '', soluk = false} = {}) {
  const k = id + basamak; let ic = saklanan.get(k);
  if (!ic) { ic = katmanlar(id).map(c => `<path d="${c.d}" fill="${c.f || 'none'}"${c.w ? ` stroke="${c.s}" stroke-width="${c.w}"` : ''}/>`).join('') + centik(basamak).map(([x, y]) => `<path d="M${x} ${y - 5.5}L${x + 5.5} ${y}L${x} ${y + 5.5}L${x - 5.5} ${y}Z" fill="${R[id].orta}" stroke="${M}" stroke-width="2.6"/>`).join(''); saklanan.set(k, ic); }
  return `<svg class="arma ${sinif}${soluk ? ' soluk' : ''}" viewBox="-3 -3 70 ${basamak ? 80 : 70}" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true" focusable="false" overflow="visible">${ic}</svg>`;
}
export function armaCiz(c, id, x, y, boy, basamak = 0) {
  c.save(); c.translate(x, y); c.scale(boy / 70, boy / 70); c.translate(3, 3); c.lineJoin = c.lineCap = 'round';
  const L = [...katmanlar(id), ...centik(basamak).map(([a, b]) => kat(`M${a} ${b - 5.5}L${a + 5.5} ${b}L${a} ${b + 5.5}L${a - 5.5} ${b}Z`, R[id].orta, 2.6))];
  for (const k of L) { const p = new Path2D(k.d); if (k.f) { c.fillStyle = k.f; c.fill(p); } if (k.w) { c.strokeStyle = k.s; c.lineWidth = k.w; c.stroke(p); } } c.restore();
}
/** Kolluk dokusu: üstte altta kenar şeridi, ortada arma, arkaya doğru küçük baklavalar */
export function kollukCanvas(id, {w = 256, h = 96, mac = false} = {}) {
  const k = document.createElement('canvas'), c = k.getContext('2d'), r = R[id] || R.mahalle; k.width = w; k.height = h;
  c.fillStyle = r.koyu; c.fillRect(0, 0, w, h); c.fillStyle = r.acik; c.fillRect(0, h * .07, w, h * .1); c.fillRect(0, h * .83, w, h * .1); c.fillStyle = M; c.fillRect(0, h * .17, w, h * .035); c.fillRect(0, h * .795, w, h * .035);
  c.fillStyle = r.orta; if (mac) { c.save(); c.beginPath(); c.rect(0, h * .205, w, h * .59); c.clip(); for (let x = -h; x < w + h; x += w / 8) { c.beginPath(); c.moveTo(x, h * .8); c.lineTo(x + w / 16, h * .8); c.lineTo(x + w / 16 + h * .3, h * .2); c.lineTo(x + h * .3, h * .2); c.fill(); } c.restore(); } else for (const u of [.04, .15, .85, .96]) { const x = w * u, y = h / 2, b = h * .15; c.beginPath(); c.moveTo(x, y - b); c.lineTo(x + b * .7, y); c.lineTo(x, y + b); c.lineTo(x - b * .7, y); c.fill(); }
  armaCiz(c, id, w / 2 - h * .47, h * .03, h * .94); return k;
}
