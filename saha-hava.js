/* Son Saniye: Plaj, Çatı ve Ay'ın ışık, yansıma, seyirci ve ön plan katmanları. createSaha, saha kurulunca HAVA[id](S, ctx) çağırır.
   Sokak kendi dosyasında kurar. Her saha en çok 5 çizim çağrısı ekler: ışıltılar 1, seyirciler 1, ön plan 2 veya 3. */
import {T} from './toon.js';
import {yigin} from './saha-arac.js';
import {onPlan} from './saha-isik.js';
import {seyirciKur} from './saha-seyirci.js';
const {PI, sin, cos, abs, min, max} = Math, TAU = PI * 2;
const yuvar = (a, b, r, n = 10, e = 1) => Array.from({length: n}, (_, i) => [a + cos(i / n * TAU) * r, b + sin(i / n * TAU) * r * e]);

export const HAVA = {
  plaj(S) {
    // denizde güneş yolu ve parıltılar
    S.isik({yer: [4.6, .05, -39], en: 5, boy: 25, yatik: true, renk: 0xfff0b0, guc: .41, tur: 'yansi', f: (t, sv) => .85 + .15 * sin(t * 1.3) + .5 * sv});
    for (let i = 0; i < 16; i++) { const a = i * 2.399, z = -15 - (i * 7 % 16) * 1.35, x = i < 9 ? 3.6 + sin(a) * (2 + i * .3) : sin(a * 1.7) * 15; S.isik({yer: [x, .28, z], en: .95, renk: 0xffffff, guc: 1.14, tur: 'pirilti', f: (t, sv) => max(0, sin(t * (1.1 + i % 4 * .22) + a)) ** (5 - 3 * sv)}); }
    // güneşten inen yumuşak hüzmeler, kumda ışık gölü
    for (const [x, en, a, g] of [[3.6, 2.6, -.62, .1], [4.6, 2, -.3, .08], [5.6, 2.4, .1, .07]]) S.isik({yer: [x, 14.6, -38.5], en, boy: 13, aci: a, renk: 0xfff0c0, guc: g, tur: 'huzme', f: (t, sv) => .8 + .2 * sin(t * .4 + x) + sv});
    S.isik({yer: [1.8, .03, -4.6], en: 11, boy: 5, yatik: true, renk: 0xffd080, guc: .19, f: (t, sv) => 1 + .8 * sv});
    seyirciKur(S, [{tip: 'cocuk', bicim: 'sapka', ten: '#c98a60', ust: '#ffd27a', alt: '#2f86b0', sac: '#3a1c2a', sapka: '#ff6f8f', ayak: '#c98a60'}, {tip: 'cocuk', bicim: 'at', ten: '#8f5a3e', ust: '#fff0d8', alt: '#ff7a92', sac: '#2b1626', ayak: '#8f5a3e'}, {tip: 'cocuk', bicim: 'kivircik', ten: '#e0a47c', ust: '#3fb0a8', alt: '#e0a848', sac: '#c8703a', ayak: '#e0a47c'}, {tip: 'yengec', renk: '#f07a5a'}],
      [{t: 0, x: -4.35, y: 0, z: -7.2, boy: 1.6}, {t: 1, x: 3.05, y: 0, z: -7.4, boy: 1.5, ayna: -1}, {t: 3, x: -.7, y: 0, z: -6.9, boy: 1.05, tut: .6}, {t: 2, x: -7.6, y: 0, z: -7, boy: 1.55}, {t: 1, x: -8.6, y: 0, z: -7.2, boy: 1.5}, {t: 0, x: 8.6, y: 0, z: -7, boy: 1.6, ayna: -1}, {t: 2, x: 9.6, y: 0, z: -7.2, boy: 1.5}, {t: 3, x: 6.6, y: 0, z: -6.6, boy: .9, tut: .6}], {ton: 0xf4efe6, isik: '#fff0c0', golge: '#7a4a2a'});
    // ön plan: sağ üstte palmiye yaprağı, altta deniz kabuğu ve yıldızı
    const y = yigin(), dal = (a, l, eg, c, c2) => { const n = 13, P = q => [.45 - cos(a) * l * q, -1.45 - sin(a) * l * q - eg * q * q]; for (let i = 0; i < n; i++) { const q = i / n, [x, v] = P(q), [X, V] = P((i + 1) / n), t = Math.atan2(V - v, X - x), k = .52 * sin(PI * (.22 + q * .72)); y.cokgen([[x, v + .03], [x, v - .03], [X, V - .02], [X, V + .02]], c); for (const s of [-1, 1]) { const u = t + s * .85, uc = [x + cos(u) * k, v + sin(u) * k - k * .18], p = [[x, v], [X + (X - x) * .25, V + (V - v) * .25], uc]; y.cokgen(p, s > 0 ? c : c2, s * .005); } } };
    dal(.05, 1.75, .35, 0x146e58, 0x0f5a52); dal(.5, 1.8, .5, 0x1a7a5c, 0x0f5a52); dal(1, 1.35, .5, 0x146e58, 0x0c4c4a);
    const kab = s => { const y = yigin(), c = s < 0 ? [0xe0a878, 0xffd2b0, 0xff9a9a] : [0xc98a5a, 0xf0c090, 0xffb0a0]; y.cokgen(yuvar(-s * .1, -.18, .5, 12, .42), c[0]); y.cokgen(yuvar(-s * .28, .02, .24, 9, .85), 0x6a3a3a, .01).cokgen(yuvar(-s * .28, .02, .2, 9, .85), c[2], .02); for (let i = -2; i <= 2; i++) y.cokgen([[-s * .28 + i * .02 - .012, -.12], [-s * .28 + i * .02 + .012, -.12], [-s * .28 + i * .075 + .012, .16], [-s * .28 + i * .075 - .012, .16]], c[1], .03); return y; };
    const ust = S.duzDekor(y), a1 = S.duzDekor(kab(-1)), a2 = S.duzDekor(kab(1)); ust.material.side = T.DoubleSide; onPlan(S, {ust: {sag: ust}, alt: {sol: a1, sag: a2}}); S.canli.push(t => { ust.rotation.z = sin(t * .8) * .03 - S.fizik.ruzgar * .05; });
  },
  cati(S) {
    // ıslak zeminde neon yansımaları: tabelayla aynı anda titrer
    const N = S.neonlar || [], yans = (x, en, boy, renk, guc, f, z = -7.3) => S.isik({yer: [x, .035, z], en, boy, yatik: true, renk, guc, tur: 'yansi', f});
    const k0 = () => N[0]?.k ?? 1, k1 = () => N[1]?.k ?? 1, k2 = () => N[2]?.k ?? 1;
    yans(-2.55, 2.6, 12, 0xff8a3a, .5, (t, sv) => k0() * (1 + .7 * sv)); yans(-3.7, 1.5, 11, 0x38e8e0, .5, (t, sv) => k0() * (1 + .7 * sv)); yans(-1.4, 1.2, 9.5, 0x38e8e0, .4, (t, sv) => k0() * (1 + .7 * sv));
    yans(6.9, 2.6, 12, 0xff4fa8, .55, (t, sv) => k1() * (1 + .7 * sv)); yans(-9.2, 3, 12, 0x4ff0ea, .5, (t, sv) => k2() * (1 + .7 * sv));
    for (const [x, c, i] of [[1.1, 0xffc060, 0], [2.6, 0xff7ac0, 1], [4.2, 0xffd27a, 2], [9.6, 0xffc060, 3], [-6.2, 0xff8ac0, 4]]) yans(x, .8, 8, c, .3, (t, sv) => .8 + .2 * sin(t * 1.7 + i * 2) + .6 * sv);
    S.isik({yer: [-3.3, 6.2, -9.4], en: 7, boy: 6, renk: 0xb04ad8, guc: .19, f: (t, sv) => k0() * (1 + 1.2 * sv)});
    // ampul haleleri
    for (let i = 0; i < 45; i++) { const s = ((i % 9) / 8 - .5) * 2, x = (i - 22) * .95; if (abs(x) < 14) S.isik({yer: [x, 5.55 + s * s * .8, -7.36], en: .85, renk: [0xffb84a, 0xff4fa8, 0x3fe0e8][i % 3], guc: .50, f: (t, sv) => .75 + .25 * sin(t * 2.2 + i) + sv * (.5 + .5 * sin(t * 8 - i * 1.1))}); }
    // projektörler: seri uzadıkça gökte belirir, yavaşça gezer
    for (const [x, c, i] of [[-.6, 0x8a6bff, 0], [7.8, 0xff5fb0, 1], [-10, 0x4ff0ea, 2]]) S.isik({yer: [x, 1.5, -31], en: 2.5, boy: 21, renk: c, guc: .60, tur: 'huzme', don: t => PI + .22 * sin(t * .5 + i * 2.2), f: (t, sv) => .16 + .84 * sv});
    seyirciKur(S, [{tip: 'cocuk', bicim: 'kisa', ten: '#b97a56', ust: '#e0458f', alt: '#2f2a6e', sac: '#4ff0ea'}, {tip: 'cocuk', bicim: 'topuz', ten: '#e0a47c', ust: '#4a5ad0', alt: '#23a0b0', sac: '#ff7ac0'}, {tip: 'cocuk', bicim: 'sapka', ten: '#8f5a3e', ust: '#ffd27a', alt: '#5a3a9a', sac: '#1b1238', sapka: '#7a5ad8'}, {tip: 'kedi', tuy: '#5a4a86', koyu: '#3a2c66', ak: '#b9aee0'}],
      [{t: 0, x: -4.4, y: 0, z: -6.2, boy: 1.6}, {t: 1, x: 2.35, y: 0, z: -6.7, boy: 1.5}, {t: 2, x: 4.65, y: 0, z: -6.4, boy: 1.62, ayna: -1}, {t: 3, x: -1.5, y: 1.27, z: -6.6, boy: 1.25, tut: .5}, {t: 1, x: -5.6, y: 0, z: -6.4, boy: 1.5}, {t: 2, x: -8, y: 0, z: -6.2, boy: 1.6}, {t: 0, x: 10.4, y: 0, z: -6.2, boy: 1.6, ayna: -1}, {t: 3, x: 8.8, y: 1.6, z: -5.9, boy: 1.2, tut: .5}], {ton: 0xc4b8ee, isik: '#ff6fc8', golge: '#150a3a'});
    // ön plan: sol üstte sarkan kablo ve fenerler, altta boru ile saksı
    const y = yigin(), kab = (x0, y0, x1, y1, s) => { for (let i = 0; i < 10; i++) { const p = q => [x0 + (x1 - x0) * q, y0 + (y1 - y0) * q - s * 4 * q * (1 - q)], a = p(i / 10), b = p((i + 1) / 10); y.cokgen([[a[0], a[1] - .03], [b[0], b[1] - .03], [b[0], b[1] + .03], [a[0], a[1] + .03]], 0x0c0628); } };
    kab(-.6, -1.35, 1.25, -.2, .55); kab(-.6, -2.3, .75, -1.05, .3); for (const [a, b, c] of [[.02, -1.75, 0xff7ac0], [.62, -1.42, 0x6ff0ea], [.12, -2.32, 0xffd27a]]) { y.cokgen([[a - .02, b], [a + .02, b], [a + .02, b + .22], [a - .02, b + .22]], 0x0c0628).cokgen(yuvar(a, b - .13, .2, 12, 1.1), 0x0c0628, .01).cokgen(yuvar(a, b - .13, .155, 12, 1.1), c, .02).cokgen([[a - .1, b + .05], [a + .1, b + .05], [a + .07, b + .1], [a - .07, b + .1]], 0x0c0628, .03); }
    const sak = s => { const y = yigin(), x = -s * .22; y.cokgen([[x - .16, -.3], [x + .16, -.3], [x + .23, .06], [x - .23, .06]], 0x7a2f78).cokgen([[x - .26, .04], [x + .26, .04], [x + .26, .13], [x - .26, .13]], 0xa0459a, .01); if (s < 0) { y.cokgen(yuvar(x, .38, .14, 10, 2), 0x1f6f78, -.01).cokgen(yuvar(x - .18, .4, .07, 8, 1.8), 0x1f6f78, -.02).cokgen(yuvar(x + .18, .32, .07, 8, 1.8), 0x1f6f78, -.02); } else for (let i = 0; i < 5; i++) { const a = (i - 2) * .38; y.cokgen([[x - .05, .1], [x + .05, .1], [x + sin(a) * .55 + .02, .1 + cos(a) * .55], [x + sin(a) * .5 - .04, .1 + cos(a) * .5]], i % 2 ? 0x1f6f78 : 0x2a8a88, -.01 - i * .001); } return y; };
    const ust = S.duzDekor(y), a1 = S.duzDekor(sak(-1)), a2 = S.duzDekor(sak(1)); onPlan(S, {ust: {sol: ust}, alt: {sol: a1, sag: a2}}); S.canli.push(t => { ust.rotation.z = sin(t * .7) * .025; });
  },
  ay(S) {
    // Dünya'dan gelen mavi ışık ve zemindeki izi
    for (const [x, en, a, g] of [[-2.6, 3, .1, .1], [-1.6, 2.4, .42, .09]]) S.isik({yer: [x, 12, -35.5], en, boy: 12, aci: a, renk: 0x6fb8ff, guc: g, tur: 'huzme', f: (t, sv) => .85 + .15 * sin(t * .5 + x) + .8 * sv});
    S.isik({yer: [-3.4, .03, -3.4], en: 9, boy: 6, yatik: true, renk: 0x5a9cff, guc: .24, f: (t, sv) => 1 + sv}); S.isik({yer: [1.5, .035, -8.6], en: 4.6, boy: 2.6, yatik: true, renk: 0xffb04a, guc: .36, f: (t, sv) => .85 + .15 * sin(t * 3) + .5 * sv});
    // ufukta kutup ışıkları: seriyle yükselir
    for (let i = 0; i < 13; i++) { const x = -15 + i * 2.5; S.isik({yer: [x, 5.6 + sin(i * .9) * 1.3, -39], en: 4.6, boy: 8 + 2 * sin(i * 2.3), aci: PI, renk: [0x2fd8a0, 0x3f9ae8, 0x9a5af0][i % 3], guc: .74, tur: 'huzme', don: t => PI + .1 * sin(t * .35 + i * .8), f: (t, sv) => sv * (.6 + .4 * sin(t * .9 + i * 1.7)) + .05}); }
    for (let i = 0; i < 12; i++) { const a = i * 2.399, x = i < 7 ? sin(a) * 7.6 : sin(a) * 22, y = i < 7 ? 9 + (i * 5 % 12) : 6 + (i * 5 % 9); S.isik({yer: [x, y, -38.8], en: 1.5, renk: 0xcfe4ff, guc: 1.08, tur: 'pirilti', f: (t, sv) => max(0, sin(t * (.8 + i % 3 * .2) + a)) ** (6 - 4 * sv) * (.7 + .5 * sv)}); }
    seyirciKur(S, [{tip: 'uzayli', renk: '#6fcf98'}, {tip: 'uzayli', renk: '#d888c8', uc: '#8ff0ff'}, {tip: 'cocuk', bicim: 'kisa', kask: true, ten: '#c98a60', ust: '#e6e2fa', alt: '#b8b0e0', sac: '#3a1c2a', ayak: '#ff8a5a'}, {tip: 'uzayli', renk: '#7aa8f0', uc: '#ffb07a'}],
      [{t: 0, x: -4.4, y: 0, z: -6.3, boy: 1.35, tut: 1.7}, {t: 2, x: 3.4, y: 0, z: -7, boy: 1.55, tut: 1.7}, {t: 1, x: 4.75, y: 0, z: -6.4, boy: 1.15, tut: 1.7}, {t: 3, x: -6.4, y: 0, z: -6.6, boy: 1.5, tut: 1.7}, {t: 1, x: -7.6, y: 0, z: -6.2, boy: 1.15, tut: 1.7}, {t: 0, x: 8.6, y: 0, z: -6.2, boy: 1.4, tut: 1.7}, {t: 2, x: 10, y: 0, z: -6.6, boy: 1.6, tut: 1.7}], {ton: 0xdcd8f4, isik: '#9fd0ff', golge: '#2a1c5a'});
    // ön plan: köşelerde kaya ve kristal
    const kay = s => { const y = yigin(), q = -s; const n = [[q * -.4, -.4], [q * .62, -.4], [q * .5, -.12], [q * .22, .12], [q * -.12, .2], [q * -.4, .1]]; y.cokgen(s > 0 ? n.reverse() : n, 0x4a4080);
      for (const [x, h, w, c, c2] of [[.05, .62, .09, 0x5ad0e0, 0x9ff0f4], [.24, .42, .075, 0x9a7af0, 0xc8b4ff], [-.12, .4, .07, 0x9a7af0, 0xc8b4ff]]) { const X = q * x, e = q * x * .5; y.cokgen([[X - w, 0], [X + w, 0], [X + w + e, h * .72], [X + e, h], [X - w + e, h * .72]], c, .01).cokgen([[X - w, 0], [X - w * .1, 0], [X - w * .1 + e, h * .78], [X + e, h], [X - w + e, h * .72]], c2, .02); } return y; };
    const a1 = S.duzDekor(kay(-1)), a2 = S.duzDekor(kay(1)); onPlan(S, {alt: {sol: a1, sag: a2}});
  }
};
