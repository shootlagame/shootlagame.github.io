/* Son Saniye: seyirciler. Tuvalde bir kez çizilen, üç duruşlu küçük resimler (0 bekler, 1 el çırpar, 2 kollar havada).
   Saha başına TEK çizim çağrısı ve TEK doku; gölgeleri de aynı ağın içindedir.
 seyirciKur(S, turler, kisiler, {ton, isik})
   turler : [{tip: 'cocuk'|'kedi'|'yengec'|'uzayli'|'tay'|'ayi'|'penguen', ...renkler}]   dokunun sütunları
   kisiler: [{t: sütun, x, y, z, boy, ayna, tut}]   x,y: ayağın yeri. boy: dünya birimi (kol dahil 1.28 katı). tut: en çok zıplama
 S.tepki(v) ile sevinirler, S.seviye(v) yükseldikçe kendiliğinden daha hareketli olurlar. */
import {T, INK} from './toon.js';
import {doku, duz} from './saha-arac.js';
const {PI, sin, cos, abs, min, max} = Math, KO = '#1b0f2b', CW = 170, CH = 256;

function kalem(x) { // mürekkep konturlu çizim yardımcıları; y yukarı
  const K = {
    sekil(yol, renk, k = 9) { x.beginPath(); yol(); x.lineJoin = 'round'; if (k) { x.strokeStyle = KO; x.lineWidth = k; x.stroke(); } x.fillStyle = renk; x.fill(); },
    elips(a, b, r, q, renk, k, d = 0) { K.sekil(() => x.ellipse(a, b, r, q, d, 0, 7), renk, k); },
    kol(n, w, renk) { x.lineCap = x.lineJoin = 'round'; for (const [c, g] of [[KO, w + 9], [renk, w]]) { x.strokeStyle = c; x.lineWidth = g; x.beginPath(); n.forEach((p, i) => i ? x.lineTo(...p) : x.moveTo(...p)); x.stroke(); } },
    cizgi(renk, w, f) { x.strokeStyle = renk; x.lineWidth = w; x.lineCap = 'round'; x.beginPath(); f(); x.stroke(); }}; return K;
}
const CIZ = {
  cocuk(x, o, p) { const K = kalem(x), {ten = '#d99a6c', ust = '#22a6a1', alt = '#3a2a6e', sac = '#3a1c2a', ayak = '#fff3dc', bicim = 'kisa', kask} = o, yy = p == 2 ? 4 : 0;
    for (const s of [-1, 1]) { K.kol([[s * 14, 62 + yy], [s * (p == 2 ? 20 : 15), 16]], 19, alt); K.elips(s * (p == 2 ? 24 : 19), 11, 16, 9, ayak); }
    if (bicim == 'at') K.sekil(() => { x.moveTo(-26, 176); x.bezierCurveTo(-72, 190, -74, 130, -56, 112); x.bezierCurveTo(-44, 126, -40, 140, -24, 150); }, sac);
    const kol = s => p == 2 ? [[s * 24, 106], [s * 47, 142], [s * 55, 196]] : p == 1 ? [[s * 24, 106], [s * 40, 82], [s * 7, 92]] : [[s * 25, 106], [s * 36, 84], [s * 33, 64]];
    if (p != 1) for (const s of [-1, 1]) K.kol(kol(s), 15, ten);
    K.sekil(() => x.roundRect(-30, 54 + yy, 60, 64, 24), ust); K.cizgi('#ffffff50', 6, () => { x.moveTo(-20, 82); x.lineTo(20, 82); });
    for (const s of [-1, 1]) K.kol(kol(s).slice(0, 2), 19, ust); if (p == 1) for (const s of [-1, 1]) K.kol(kol(s).slice(1), 15, ten);
    for (const s of [-1, 1]) { const e = kol(s).at(-1); K.elips(e[0], e[1] + (p == 2 ? 8 : 0), 11, 11, ten); }
    const by = 158 + yy;
    if (bicim == 'kivircik') for (let i = 0; i < 9; i++) { const a = -.25 + i / 8 * (PI + .5); K.elips(cos(a) * 36, by + 10 + sin(a) * 34, 17, 17, sac); }
    if (bicim == 'topuz') for (const s of [-1, 1]) K.elips(s * 33, by + 36, 17, 17, sac); if (bicim == 'tepe') K.elips(0, by + 48, 17, 16, sac);
    for (const s of [-1, 1]) K.elips(s * 40, by - 4, 9, 11, ten); K.elips(0, by, 41, 40, ten);
    const kes = (y, f) => { x.save(); x.beginPath(); x.ellipse(0, by, 41, 40, 0, 0, 7); x.clip(); f(); x.restore(); };
    kes(0, () => { x.fillStyle = sac; x.beginPath(); if (bicim == 'sapka' || bicim == 'bere') x.rect(-50, by + 12, 100, 60); else { x.moveTo(-50, by + 2); x.quadraticCurveTo(-34, by + 26, -8, by + 18); x.quadraticCurveTo(20, by + 12, 32, by + 22); x.quadraticCurveTo(38, by + 12, 50, by + 2); x.lineTo(50, by + 60); x.lineTo(-50, by + 60); } x.fill(); x.fillStyle = '#ff6f7a55'; for (const s of [-1, 1]) { x.beginPath(); x.ellipse(s * 25, by - 15, 9, 6, 0, 0, 7); x.fill(); } });
    if (bicim == 'sapka') { K.sekil(() => { x.moveTo(-41, by + 10); x.bezierCurveTo(-42, by + 60, 42, by + 60, 41, by + 10); x.closePath(); }, o.sapka); K.sekil(() => x.roundRect(-46, by + 4, 78, 12, 6), o.sapka); }
    if (bicim == 'bere') { K.sekil(() => { x.moveTo(-41, by + 12); x.bezierCurveTo(-40, by + 58, 40, by + 58, 41, by + 12); x.closePath(); }, o.sapka); K.sekil(() => x.roundRect(-46, by + 5, 92, 15, 7), o.atki); K.elips(0, by + 50, 13, 12, o.atki); }
    if (o.atki) { K.sekil(() => x.roundRect(-31, by - 48, 62, 16, 8), o.atki, 7); K.sekil(() => x.roundRect(8, by - 76, 16, 34, 6), o.atki, 7); }
    if (p == 2) { for (const s of [-1, 1]) K.cizgi(KO, 6, () => x.arc(s * 15, by - 1, 8, .3, PI - .3)); K.sekil(() => { x.moveTo(-15, by - 11); x.quadraticCurveTo(0, by - 8, 15, by - 11); x.quadraticCurveTo(12, by - 32, 0, by - 32); x.quadraticCurveTo(-12, by - 32, -15, by - 11); }, '#8a1f3e', 4); }
    else { for (const s of [-1, 1]) { K.elips(s * 15, by + 1, 9.5, 11.5, '#ffffff', 4); K.elips(s * 15 + 2, by, 4.5, 6, KO, 0); } K.cizgi(KO, 5, () => x.arc(0, by - 9, 10, PI + .45, TAU - .45)); }
    if (kask) { x.beginPath(); x.ellipse(0, by, 55, 53, 0, 0, 7); x.fillStyle = '#bfe6ff38'; x.fill(); x.strokeStyle = KO; x.lineWidth = 13; x.stroke(); x.strokeStyle = '#f2efff'; x.lineWidth = 6; x.stroke(); K.cizgi('#ffffffcc', 7, () => x.arc(0, by, 41, .5, 1.1)); } },
  kedi(x, o, p) { const K = kalem(x), {tuy = '#e8955a', koyu = '#b8623c', ak = '#fff0d8'} = o; // oturan kedi
    const kuy = p == 0 ? [[30, 16], [62, 18], [66, 44], [54, 58]] : p == 1 ? [[30, 16], [60, 22], [58, 60], [72, 80]] : [[28, 24], [54, 50], [50, 96], [62, 124]]; K.kol(kuy, 14, tuy); K.kol(kuy.slice(-1).concat([kuy.at(-1)]), 14, koyu); const y = p == 2 ? 14 : 0;
    K.sekil(() => { x.moveTo(-34, 6); x.bezierCurveTo(-42, 60, -26, 88 + y, 0, 88 + y); x.bezierCurveTo(26, 88 + y, 42, 60, 34, 6); x.closePath(); }, tuy); K.elips(0, 34, 15, 24, ak, 0); for (const s of [-1, 1]) K.elips(s * 13, 9, 13, 9, ak, 6);
    const by = 108 + y; for (const s of [-1, 1]) { K.sekil(() => { x.moveTo(s * 36, by + 8); x.lineTo(s * 33, by + 46); x.lineTo(s * 6, by + 28); x.closePath(); }, tuy); K.sekil(() => { x.moveTo(s * 28, by + 16); x.lineTo(s * 28, by + 34); x.lineTo(s * 14, by + 24); x.closePath(); }, '#ff9aa0', 0); }
    K.elips(0, by, 38, 32, tuy); K.elips(0, by - 13, 18, 12, ak, 0); for (const u of [-10, 0, 10]) K.cizgi(koyu, 6, () => { x.moveTo(u, by + 28); x.lineTo(u * .8, by + 17); });
    for (const s of [-1, 1]) { if (p == 1) K.cizgi(KO, 5, () => x.arc(s * 17, by, 7, .3, PI - .3)); else { K.elips(s * 17, by + 2, 8.5, 10, '#e6f58a', 4); K.elips(s * 17, by + 2, 3, 7.5, KO, 0); } K.cizgi('#fff3dc', 3, () => { x.moveTo(s * 24, by - 11); x.lineTo(s * 47, by - 7); x.moveTo(s * 24, by - 16); x.lineTo(s * 46, by - 19); }); }
    K.sekil(() => { x.moveTo(-5, by - 7); x.lineTo(5, by - 7); x.lineTo(0, by - 13); x.closePath(); }, '#d8506a', 0); if (p == 2) K.elips(0, by - 20, 7, 6, '#8a1f3e', 3); else K.cizgi(KO, 4, () => { x.arc(-5, by - 14, 5, PI, TAU); x.moveTo(10, by - 14); x.arc(5, by - 14, 5, 0, PI, true); }); },
  yengec(x, o, p) { const K = kalem(x), r = o.renk || '#ff6a4a'; for (const s of [-1, 1]) { for (let i = 0; i < 3; i++) K.kol([[s * 34, 34], [s * (58 + i * 5), 30 - i * 4], [s * (56 + i * 7), 8]], 8, r); const c = p == 2 ? [s * 58, 112] : p == 1 ? [s * 40, 92] : [s * 66, 62]; K.kol([[s * 40, 44], [s * 60, 58], c], 10, r); K.elips(c[0], c[1] + 8, 19, 17, r); K.sekil(() => { x.moveTo(c[0], c[1] + 8); x.lineTo(c[0] - 9, c[1] + 30); x.lineTo(c[0] + 9, c[1] + 30); x.closePath(); }, KO, 0); K.kol([[s * 14, 60], [s * 15, 84]], 7, r); K.elips(s * 15, 90, 11, 11, '#ffffff', 6); K.elips(s * 13, 91, 5, 6, KO, 0); }
    K.elips(0, 40, 48, 30, r); K.elips(-14, 52, 14, 6, '#ffffff50', 0, .3); p == 2 ? K.elips(0, 32, 13, 9, '#8a1f3e', 4) : K.cizgi(KO, 5, () => x.arc(0, 40, 13, PI + .4, TAU - .4)); },
  uzayli(x, o, p) { const K = kalem(x), r = o.renk || '#6fd08a', y = p == 2 ? 8 : 0; for (const s of [-1, 1]) { K.kol([[s * 14, 40], [s * 18, 12]], 15, r); K.elips(s * 21, 9, 14, 8, r); K.kol(p == 2 ? [[s * 30, 78], [s * 56, 112], [s * 54, 164]] : p == 1 ? [[s * 30, 78], [s * 46, 62], [s * 10, 66]] : [[s * 30, 78], [s * 50, 58], [s * 52, 38]], 12, r); K.kol([[s * 16, 136 + y], [s * 26, 172 + y]], 6, r); K.elips(s * 27, 178 + y, 10, 10, o.uc || '#ffe27a', 7); }
    K.sekil(() => { x.moveTo(-40, 36); x.bezierCurveTo(-58, 90, -50, 146 + y, 0, 148 + y); x.bezierCurveTo(50, 146 + y, 58, 90, 40, 36); x.quadraticCurveTo(0, 14, -40, 36); }, r); K.elips(0, 52, 22, 17, '#ffffff30', 0);
    K.elips(0, 106 + y, 26, 24, '#ffffff', 6); K.elips(2, 105 + y, 12, 14, '#3a2a8a', 0); K.elips(6, 111 + y, 4.5, 5, '#ffffff', 0); p == 2 ? K.elips(0, 66 + y, 15, 10, '#7a1f4e', 4) : K.cizgi(KO, 5, () => x.arc(0, 74, 13, PI + .4, TAU - .4)); },
  tay(x, o, p) { const K = kalem(x), {tuy = '#b8714a', koyu = '#5a2f34', ak = '#f8e4c8'} = o, y = p == 2 ? 6 : 0; // yandan duran tay, başı bize dönük
    K.kol(p ? [[52, 84], [74, 92], [76, 62]] : [[52, 84], [70, 72], [68, 40]], 13, koyu);
    for (const [a, b] of [[44, p == 2 ? 54 : 46], [24, 26], [-6, -8], [-26, p == 2 ? -44 : -26]]) { K.kol([[a, 56 + y], [b, 14]], 13, tuy); K.elips(b, 9, 10, 7, koyu, 6); }
    K.sekil(() => { x.moveTo(-36, 62 + y); x.bezierCurveTo(-30, 40 + y, 30, 42 + y, 54, 54 + y); x.bezierCurveTo(66, 76 + y, 54, 98 + y, 30, 96 + y); x.lineTo(-10, 98 + y); x.bezierCurveTo(-10, 120, -8, 130, -14, 146 + y); x.lineTo(-52, 140 + y); x.bezierCurveTo(-46, 110, -44, 90, -36, 62 + y); }, tuy);
    K.sekil(() => { x.moveTo(-6, 90 + y); x.lineTo(34, 92 + y); x.lineTo(36, 66 + y); x.lineTo(-4, 64 + y); x.closePath(); }, '#b8443f', 6); K.cizgi('#f6e3c0', 5, () => { x.moveTo(-3, 73 + y); x.lineTo(34, 75 + y); });
    const by = 162 + y * 2, bx = -30; for (const s of [-1, 1]) K.sekil(() => { x.moveTo(bx + s * 27, by + 18); x.lineTo(bx + s * 30, by + 56); x.lineTo(bx + s * 8, by + 34); x.closePath(); }, tuy);
    K.elips(bx, by, 33, 36, tuy); K.elips(bx, by - 32, 25, 20, ak); K.sekil(() => { x.moveTo(bx - 6, by + 44); x.quadraticCurveTo(bx + 24, by + 44, bx + 12, by + 8); x.quadraticCurveTo(bx, by + 18, bx - 12, by + 10); x.quadraticCurveTo(bx - 20, by + 40, bx - 6, by + 44); }, koyu, 6);
    for (const s of [-1, 1]) { if (p == 1) K.cizgi(KO, 5, () => x.arc(bx + s * 18, by - 4, 7, .3, PI - .3)); else { K.elips(bx + s * 18, by - 1, 8, 10, '#ffffff', 4); K.elips(bx + s * 18 + 1, by - 2, 4.5, 6.5, KO, 0); } K.elips(bx + s * 9, by - 28, 3, 4, KO, 0); }
    if (p == 2) K.elips(bx, by - 41, 9, 7, '#8a1f3e', 4); else K.cizgi(KO, 4, () => x.arc(bx, by - 35, 8, PI + .4, TAU - .4)); },
  ayi(x, o, p) { const K = kalem(x), {tuy = '#e8a45c', ak = '#ffe6c0', kravat = '#e2504f', balon = '#ff5f8a'} = o, y = p == 2 ? 6 : 0; // lunaparkın pelüş ayısı, elinde balon
    const el = p == 2 ? [52, 160] : p == 1 ? [40, 104] : [52, 96], bl = [56, p == 2 ? 224 : 208]; K.cizgi('#fff3dc', 4, () => { x.moveTo(...el); x.quadraticCurveTo(el[0] + 10, 170, bl[0], bl[1] - 22); }); K.elips(bl[0], bl[1], 21, 24, balon, 8); K.elips(bl[0] - 7, bl[1] + 9, 5, 7, '#ffffff90', 0, .5);
    for (const s of [-1, 1]) { K.elips(s * 24, 18, 21, 15, tuy); K.elips(s * 26, 16, 10, 7, ak, 0); } K.elips(0, 58 + y, 41, 44, tuy); K.elips(0, 54 + y, 25, 29, ak, 0); K.kol([[-32, 80 + y], p == 2 ? [-60, 136] : p == 1 ? [6, 78] : [-50, 50]], 21, tuy); K.kol([[32, 80 + y], el], 21, tuy);
    const by = 130 + y; for (const s of [-1, 1]) { K.elips(s * 34, by + 32, 17, 17, tuy); K.elips(s * 34, by + 32, 8, 8, '#ff9aa0', 0); } K.elips(0, by, 45, 39, tuy); K.elips(0, by - 13, 21, 16, ak, 0); K.elips(0, by - 5, 8, 6, KO, 0);
    for (const s of [-1, 1]) p == 2 ? K.cizgi(KO, 6, () => x.arc(s * 20, by + 6, 7, .3, PI - .3)) : (K.elips(s * 20, by + 8, 5.5, 7.5, KO, 0), K.elips(s * 20 + 2, by + 11, 2, 2.5, '#ffffff', 0)); p == 2 ? K.elips(0, by - 20, 10, 8, '#8a1f3e', 4) : K.cizgi(KO, 4, () => x.arc(0, by - 13, 8, PI + .4, TAU - .4));
    for (const s of [-1, 1]) K.sekil(() => { x.moveTo(0, 91 + y); x.lineTo(s * 23, 102 + y); x.lineTo(s * 23, 80 + y); x.closePath(); }, kravat, 6); K.elips(0, 91 + y, 7, 7, '#ffd84d', 5); },
  penguen(x, o, p) { const K = kalem(x), {tuy = '#33507e', ak = '#ffffff', atki = '#e2504f'} = o, y = p == 2 ? 8 : 0; for (const s of [-1, 1]) K.elips(s * 19, 10, 18, 9, '#ffa63c');
    for (const s of [-1, 1]) K.sekil(() => { x.moveTo(s * 36, 96 + y); if (p == 2) { x.quadraticCurveTo(s * 62, 120, s * 70, 156); x.quadraticCurveTo(s * 40, 140, s * 34, 74); } else if (p == 1) { x.quadraticCurveTo(s * 62, 90, s * 48, 62); x.quadraticCurveTo(s * 34, 60, s * 34, 74); } else { x.quadraticCurveTo(s * 60, 74, s * 58, 40); x.quadraticCurveTo(s * 40, 44, s * 34, 74); } x.closePath(); }, tuy);
    K.sekil(() => { x.moveTo(-42, 34); x.bezierCurveTo(-56, 90, -46, 164 + y, 0, 166 + y); x.bezierCurveTo(46, 164 + y, 56, 90, 42, 34); x.quadraticCurveTo(0, 2, -42, 34); }, tuy); K.elips(0, 58, 32, 42, ak, 0); for (const s of [-1, 1]) K.elips(s * 14, 122 + y, 18, 20, ak, 0);
    for (const s of [-1, 1]) { p == 1 ? K.cizgi(KO, 5, () => x.arc(s * 15, 122 + y, 7, .3, PI - .3)) : K.elips(s * 15, 124 + y, 5.5, 7.5, KO, 0); K.elips(s * 26, 108 + y, 8, 5, '#ff8f9a90', 0); }
    p == 2 ? (K.elips(0, 104 + y, 11, 10, '#8a1f3e', 5), K.sekil(() => { x.moveTo(-13, 112 + y); x.lineTo(13, 112 + y); x.lineTo(0, 100 + y); x.closePath(); }, '#ffa63c', 5)) : K.sekil(() => { x.moveTo(-12, 114 + y); x.lineTo(12, 114 + y); x.lineTo(0, 99 + y); x.closePath(); }, '#ffa63c', 5);
    K.sekil(() => x.roundRect(-45, 78 + y, 90, 15, 7), atki, 7); K.sekil(() => x.roundRect(14, 48 + y, 17, 38, 6), atki, 7); }};
const TAU = PI * 2;

export function seyirciKur(S, turler, kisiler, {ton = 0xffffff, isik = '#ffb46a', golge = '#3a1048'} = {}) {
  const n = turler.length, W = n * CW + 86, H = CH * 3, dk = doku(W, H, x => {
    turler.forEach((o, i) => { for (let p = 0; p < 3; p++) { x.save(); x.beginPath(); x.rect(i * CW + 1, p * CH + 1, CW - 2, CH - 2); x.clip(); x.setTransform(1, 0, 0, -1, (i + .5) * CW, (p + 1) * CH - 6); CIZ[o.tip](x, o, p);
      x.globalCompositeOperation = 'source-atop'; const g = x.createLinearGradient(-60, 40, 60, 90); g.addColorStop(0, golge + '66'); g.addColorStop(.55, golge + '00'); g.addColorStop(.72, isik + '00'); g.addColorStop(1, isik + '99'); x.fillStyle = g; x.fillRect(-85, 0, 170, 256); x.restore(); } });
    const c = n * CW + 43, g = x.createRadialGradient(c, 40, 2, c, 40, 38); g.addColorStop(0, golge + 'c0'); g.addColorStop(.6, golge + '80'); g.addColorStop(1, golge + '00'); x.fillStyle = g; x.fillRect(c - 40, 0, 80, 80); });
  const N = kisiler.length, p = new Float32Array(N * 24), uv = new Float32Array(N * 16), ix = []; for (let i = 0; i < N * 2; i++) ix.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3);
  const uvYaz = (i, a, b, c, d) => { const q = i * 8; uv[q] = uv[q + 6] = a / W; uv[q + 2] = uv[q + 4] = c / W; uv[q + 1] = uv[q + 3] = 1 - d / H; uv[q + 5] = uv[q + 7] = 1 - b / H; };
  const g = new T.BufferGeometry(), ap = new T.BufferAttribute(p, 3), au = new T.BufferAttribute(uv, 2); ap.setUsage(T.DynamicDrawUsage); au.setUsage(T.DynamicDrawUsage); g.setAttribute('position', ap); g.setAttribute('uv', au); g.setIndex(ix);
  const m = new T.Mesh(g, duz({map: dk, transparent: true, depthWrite: false, color: ton})); m.frustumCulled = false; S.tak(m); const faz = new Float32Array(N); // faz ayrı ilerler: tempo değişince sıçrama olmaz
  const D = kisiler.map((k, i) => ({tut: 1, boy: 1.5, ayna: 1, ...k, son: -1, a: i * 2.399, hiz: .85 + (i * 7 % 5) * .08})); D.forEach((d, i) => { uvYaz(i, n * CW + 4, 2, n * CW + 82, 78); faz[i] = d.a; });
  S.canli.push((t, dt, sv, tp) => { let uvd = false; const e = min(1, tp + sv * .45);
    for (let i = 0; i < N; i++) { const d = D[i], k = d.boy / 200, y0 = d.y; faz[i] += dt * d.hiz * (2.2 + e * 7.5); const f = faz[i], s = abs(sin(f)), zip = d.tut * (tp * .42 + sv * .1) * s * d.boy * .55, ez = 1 + (e > .04 ? (s - .5) * .09 * e : sin(f * .8) * .012);
      const poz = tp > .34 + (i % 4) * .05 || sv > .75 && sin(t * .9 + d.a) > .35 ? 2 : (e > .12 ? sin(f * 1.6) > 0 : sin(t * .7 + d.a * 1.7) > .93) ? 1 : 0;
      if (poz != d.son) { d.son = poz; d.ayna < 0 ? uvYaz(N + i, (d.t + 1) * CW, poz * CH, d.t * CW, (poz + 1) * CH) : uvYaz(N + i, d.t * CW, poz * CH, (d.t + 1) * CW, (poz + 1) * CH); uvd = true; }
      const w = CW / 2 * k / ez, h = CH * k * ez, eg = sin(f * .5) * .05 * (.3 + e) * d.boy, q = i * 12, r = (N + i) * 12, gw = 58 * k / (1 + zip * .6), gz = d.z - .03, y = y0 + zip - 6 * k;
      p[q] = p[q + 9] = d.x - gw; p[q + 3] = p[q + 6] = d.x + gw; p[q + 1] = p[q + 4] = y0 - gw * .26; p[q + 7] = p[q + 10] = y0 + gw * .3; p[q + 2] = p[q + 5] = p[q + 8] = p[q + 11] = gz;
      p[r] = d.x - w; p[r + 3] = d.x + w; p[r + 6] = d.x + w + eg; p[r + 9] = d.x - w + eg; p[r + 1] = p[r + 4] = y; p[r + 7] = p[r + 10] = y + h; p[r + 2] = p[r + 5] = p[r + 8] = p[r + 11] = d.z; }
    ap.needsUpdate = true; if (uvd) au.needsUpdate = true; });
  return m;
}
