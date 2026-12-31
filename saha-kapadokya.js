/* Shootla: KAPADOKYA. Gün doğumunda vadi: peribacaları, ışıklı mağara evleri, süzülen balonlar, nazar ağacı, kilimler, güvercinler.
   Fiziği Sokak ile aynıdır. Tepki: balonların alevi parlar ve hafifçe yükselirler, güvercinler havalanır, nazarlar sallanır. */
import {T, toon, outline, INK} from './toon.js';
import {tohumlu, duz, yigin, kutu, silindir, kure, iskelet, M4, E, Q, P3, S3} from './saha-arac.js';
import {onPlan} from './saha-isik.js';
import {seyirciKur} from './saha-seyirci.js';
const {PI, sin, cos, abs, min, max} = Math, TAU = PI * 2;

/** Balon: 12 dilim x 5 kuşak, desen(dilim, kuşak) -> renk. Yarıçap 1, orta nokta kubbenin ortası */
function balonGeo(desen) {
  const y = yigin(), P = [[.02, 1.16], [.42, 1.08], [.74, .84], [.95, .5], [1, .14], [.95, -.2], [.82, -.55], [.62, -.88], [.42, -1.14], [.27, -1.32], [.2, -1.42]].map(p => new T.Vector2(p[0], p[1])).reverse(), N = 12;
  for (let k = 0; k < 5; k++) for (let i = 0; i < N; i++) y.ekle(new T.LatheGeometry(P.slice(k * 2, k * 2 + 3), 1, i / N * TAU, TAU / N), desen(i, 4 - k));
  y.ekle(kutu(.34, .28, .34), 0x9a5a34, [0, -1.92, 0], [0, .5, 0]).ekle(kutu(.4, .07, .4), 0x6b3a28, [0, -1.77, 0], [0, .5, 0]); for (const s of [-1, 1]) y.ekle(kutu(.025, .4, .025), 0x6b3a28, [s * .17, -1.58, 0]);
  return y.geo();
}

export function kapadokya(ctx) {
  const r1 = tohumlu(211), S = iskelet(ctx, {id: 'kapadokya', sicak: [.1, .04, -.04], havuz: ['#fff2b838', '#8a3a4a4a'], isik: {ust: 0xfbe9e4, alt: 0xb87a72, h: 1.35, gun: 0xffe6bc, g: 2.5, yer: [8, 13, 10], sis: [0xf4c6ae, 38, 112]}, kenar: {rim: 0xffd98a, rimAmt: .3},
    renk: {direk: 0x7a4a3a, ayak: 0x2f8f98, kol: 0x7a4a3a, lamba: 0x5a2440, nokta: 0xfff6d8, noktaKontur: true, toz: '#f3d2a2', tozY: 1, kutlama: ['#ffc44d', '#e2574c', '#2f9aa6', '#fff3dc', '#f08aa0'], tema: '#4f79b8'}});
  let tepki = 0; S.canli.push((t, dt, sv, tp) => { tepki = tp; });
  /* ---------- gök: sabah mavisinden şeftaliye, alçak güneş, uzak masa dağları ve minik balonlar ---------- */
  S.gok(x => { const g = x.createLinearGradient(0, 27, 0, 2); [[0, '#3f6fb4'], [.25, '#5f93cb'], [.48, '#93b8d8'], [.68, '#dcc3cc'], [.84, '#f8c3a6'], [1, '#ffe0a4']].forEach(([a, b]) => g.addColorStop(a, b)); x.fillStyle = g; x.fillRect(-37, -14, 74, 46);
    const SX = 3.7, SY = 6.4; x.save(); x.beginPath(); x.rect(-37, 0, 74, 32); x.clip(); for (const [a, w] of [[.4, .07], [.85, .06], [1.25, .09], [1.7, .05], [2.05, .09], [2.5, .06]]) { const q = x.createRadialGradient(SX, SY, 2, SX, SY, 17); q.addColorStop(0, '#fff0b848'); q.addColorStop(.5, '#fff0b820'); q.addColorStop(1, '#fff0b800'); x.fillStyle = q; x.beginPath(); x.moveTo(SX, SY); x.lineTo(SX + cos(a - w) * 26, SY + sin(a - w) * 26); x.lineTo(SX + cos(a + w) * 26, SY + sin(a + w) * 26); x.fill(); } x.restore();
    for (const [r, c] of [[5.4, '#fff0b824'], [3.9, '#fff0b838'], [2.7, '#fff0b85c'], [1.75, '#fff6cf']]) { x.fillStyle = c; x.beginPath(); x.arc(SX, SY, r, 0, 7); x.fill(); }
    const ser = (cx, cy, w, h, c, c2) => { for (const [d, k] of [[c2, 0], [c, h * .55]]) { x.fillStyle = d; x.beginPath(); for (let i = 0; i < 7; i++) { const u = (i - 3) / 3, q = (1 - u * u) * .6 + .4; x.moveTo(cx, cy + k); x.ellipse(cx + u * w * .75, cy + k + (i % 2 ? h * .4 : 0), w * .34 * q + .3, h * q, 0, 0, 7); } x.fill(); } };
    ser(-4.8, 19.8, 3.6, .5, '#a9c8e4', '#82a9d2'); ser(5.6, 15.6, 3.4, .42, '#e6dbe4', '#b6bfd8'); ser(-3.2, 12.2, 4.2, .4, '#f3d6d2', '#d0b9cb'); ser(1.4, 23, 3, .4, '#86aed8', '#6592c8'); ser(-17, 13.4, 6, .7, '#f3d6d2', '#c9b9cf'); ser(17, 11.6, 6, .7, '#f8d8c8', '#dcb8c0'); ser(28, 15, 5, .6, '#e6dbe4', '#b6bfd8'); ser(-29, 9.4, 6, .6, '#fbd9c2', '#e4b6b4');
    // uzak tepeler: katman katman, güneşe doğru açılır
    const dag = (taban, c, c2, n) => { x.fillStyle = c; x.beginPath(); x.moveTo(-37, -14); for (const [u, v] of n) x.lineTo(u, taban + v); x.lineTo(37, -14); x.fill(); x.strokeStyle = c2; x.lineWidth = .14; x.lineJoin = 'round'; x.beginPath(); n.forEach(([u, v], i) => i ? x.lineTo(u, taban + v) : x.moveTo(u, taban + v)); x.stroke(); };
    dag(3.4, '#dfa3a8', '#f6c8b4', [[-37, 1.8], [-29, 1.6], [-26, 3], [-20, 3.1], [-18, 1.4], [-12, 1.2], [-9.4, 3.4], [-8.6, 4.4], [-7.4, 4.5], [-6.6, 3.3], [-4.6, 1.3], [-1, .9], [2, .5], [6, .7], [9, 2.2], [15, 2.4], [17, 1], [24, 1.3], [27, 3], [32, 3.1], [37, 1.6]]);
    dag(1.6, '#cf8490', '#eaa79e', [[-37, 2.4], [-31, 1.2], [-25, 2.2], [-20, 1], [-14, 2.3], [-8, 1.4], [-3, 2], [1, 1.1], [5, 1.8], [10, 1], [16, 2.4], [22, 1.2], [29, 2.2], [37, 1.4]]);
    // minik balonlar: uzakta asılı dururlar
    for (const [a, b, s, c, c2] of [[-6.9, 16.2, .34, '#c96a78', '#efc7b8'], [6.9, 11.2, .4, '#5a86b4', '#e6d6c8'], [-1.2, 15.8, .26, '#d08a5e', '#f2d8ae'], [2.2, 12.6, .3, '#a8628e', '#eec4c0'], [-3.6, 10.2, .26, '#5f9aa4', '#ecd9c4'], [7.4, 19.6, .3, '#c97a5e', '#f0d2b0'], [-13, 12.6, .4, '#5a86b4', '#e6d6c8'], [-21, 11, .5, '#c96a78', '#efc7b8'], [12.6, 13.4, .42, '#d08a5e', '#f2d8ae'], [19.6, 9, .36, '#a8628e', '#eec4c0'], [24.6, 12, .5, '#5f9aa4', '#ecd9c4'], [-17, 8, .3, '#d08a5e', '#f2d8ae']]) {
      x.save(); x.translate(a, b); x.scale(s, s); x.beginPath(); x.moveTo(-.25, -1.35); x.bezierCurveTo(-.5, -.8, -1, -.5, -1, .15); x.arc(0, .15, 1, PI, 0, true); x.bezierCurveTo(1, -.5, .5, -.8, .25, -1.35); x.closePath(); x.fillStyle = c; x.fill(); x.save(); x.clip(); x.fillStyle = c2; for (const u of [-.62, 0, .62]) x.fillRect(u - .15, -2, .3, 4); x.restore(); x.fillStyle = '#8a5a50'; x.fillRect(-.2, -1.95, .4, .34); x.restore(); }
  });
  /* ---------- zemin: ılık kesme taş, ortada kilim madalyonu ---------- */
  S.zemin(x => { x.fillStyle = '#c98f64'; x.fillRect(-16, -8, 32, 17); const TS = ['#e6b680', '#dfac78', '#ebbf8a', '#e2b07e', '#d9a474'];
    for (let j = 0, z = -8; z < 9; j++) { const h = 1.15 + (j % 3) * .18; for (let u = -16.6 + (j % 2) * .8; u < 16;) { const w = 1.4 + r1() * 1.3; x.fillStyle = TS[r1() * 5 | 0]; x.beginPath(); x.roundRect(u + .04, z + .04, w - .08, h - .08, .16); x.fill(); x.fillStyle = '#fff0cc30'; x.fillRect(u + .16, z + .09, w - .34, .07); u += w; } z += h; }
    const CZ = 2.42, halka = (r, c) => { x.fillStyle = c; x.beginPath(); x.arc(0, CZ, r, 0, 7); x.fill(); }, dis = (n, ic, ds, c) => { x.fillStyle = c; x.beginPath(); for (let i = 0; i < n; i++) { const a = i / n * TAU, b = PI / n; x.moveTo(cos(a - b) * ic, CZ + sin(a - b) * ic); x.lineTo(cos(a) * ds, CZ + sin(a) * ds); x.lineTo(cos(a + b) * ic, CZ + sin(a + b) * ic); } x.fill(); };
    halka(5.15, '#c04a40'); halka(4.55, '#a83a3c'); dis(40, 4.56, 4.92, '#a83a3c'); halka(3.35, '#e9a94e'); dis(28, 3.34, 3.72, '#e9a94e'); halka(3.05, '#c04a40'); halka(2.65, '#2b7f8c'); halka(2.3, '#23707e');
    const baklava = (a, b, w, h, c) => { x.fillStyle = c; x.beginPath(); x.moveTo(a - w, b); x.lineTo(a, b - h); x.lineTo(a + w, b); x.lineTo(a, b + h); x.fill(); };
    for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; baklava(cos(a) * 4.02, CZ + sin(a) * 4.02, .26, .26, i % 2 ? '#e9a94e' : '#f6e3c0'); }
    baklava(0, CZ, 1.9, 1.9, '#f6e3c0'); baklava(0, CZ, 1.6, 1.6, '#c04a40'); baklava(0, CZ, 1.05, 1.05, '#e9a94e'); baklava(0, CZ, .62, .62, '#2b7f8c'); x.strokeStyle = '#f6e3c0'; x.lineWidth = .16; x.lineCap = x.lineJoin = 'round'; for (const [s, q] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const a = s * 1.52, b = CZ + q * 1.52; x.beginPath(); x.arc(a + (q ? -.2 : 0), b + (s ? -.2 : 0), .2, 0, 7); x.arc(a + (q ? .2 : 0), b + (s ? .2 : 0), .2, 0, 7); x.stroke(); }
    x.strokeStyle = '#fff3dc'; x.lineWidth = .19; x.beginPath(); x.arc(0, CZ, 5.15, 0, 7); x.moveTo(-16, -4.3); x.lineTo(16, -4.3); x.moveTo(0, -4.3); x.lineTo(0, -2.73); x.stroke();
    for (let i = 0; i < 1500; i++) { x.fillStyle = r1() < .5 ? '#ffffff1c' : '#6a2a2016'; x.fillRect(-16 + r1() * 32, -7.5 + r1() * 16, .03 + r1() * .08, .03 + r1() * .05); }
  }, 0xd8a077, 0x8a5048);

  /* ---------- peribacaları: katmanlı taş, koyu şapka ---------- */
  const KAT = [0xe9b98c, 0xf2cfa0, 0xe2a585, 0xf0c596, 0xd99a80, 0xf4d8ae], dalga = (a, y, k) => 1 + .07 * sin(a * 3 + k + y * .9) + .035 * sin(a * 5 - k * 2 + y * 2.1);
  const boru = (r0, r1, y0, y1, k, n = 11) => { const g = new T.CylinderGeometry(r1, r0, y1 - y0, n, 1, true); g.translate(0, (y0 + y1) / 2, 0); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const X = p.getX(i), Z = p.getZ(i), Y = p.getY(i), q = dalga(Math.atan2(Z, X), Y, k); p.setXYZ(i, X * q, Y, Z * q); } return g; };
  const yari = (r, u) => r * (1 - .66 * u ** .85 + .05 * sin(u * 13));
  const peri = (y, x, z, h, r, k, sapka = 1) => { const n = 7, H = h * (sapka ? .8 : 1); for (let i = 0; i < n; i++) y.ekle(boru(yari(r, i / n), yari(r, (i + 1) / n), H * i / n, H * (i + 1) / n, k), KAT[(i + (k | 0)) % 6], [x, 0, z]); const s = yari(r, 1);
    if (sapka) y.ekle(boru(s * 1.05, s * 1.75, H, H + h * .035, k), 0x7a4a4c, [x, 0, z]).ekle(boru(s * 1.75, s * 1.2, H + h * .035, H + h * .11, k), 0x9a6258, [x, 0, z]).ekle(boru(s * 1.2, .03, H + h * .11, h, k), 0xa86c5e, [x, 0, z]); else y.ekle(kure(s, 10, 6), KAT[k % 6 | 0], [x, H, z], [0, 0, 0], [1, .5, 1]); };
  const e = yigin(), yan = yigin(), CAM = [0xffd06a, 0xffba5c, 0xffe29a];
  /** Kayaya oyulmuş kemerli açıklık; isik: yanan pencere */
  const kemer = (w, h) => { const s = new T.Shape(); s.moveTo(-w, 0); s.lineTo(w, 0); s.lineTo(w, h - w); s.absarc(0, h - w, w, 0, PI, false); s.closePath(); return s; };
  const oyuk = (x, y, z, w, h, isik = true, kapi) => { e.ekle(new T.ExtrudeGeometry(kemer(w + .1, h + .16), {depth: .5, bevelEnabled: false, curveSegments: 3}), 0xfbe6c4, [x, y - .06, z - .42]); const n = [[-w, 0], [w, 0], [w, h - w]]; for (let i = 1; i <= 6; i++) n.push([cos(i / 6 * PI) * w, h - w + sin(i / 6 * PI) * w]); const m = n.map(([a, b]) => [x + a, y + b]); if (isik) yan.cokgen(m, CAM[r1() * 3 | 0], z + .1); else e.cokgen(m, 0x6b3a4c, z + .1);
    if (kapi) e.ekle(kutu(w * 1.7, h * .62, .08), 0x3f8a92, [x, y + h * .31, z + .14]); else if (isik) e.ekle(kutu(.05, h, .05), 0x8a4a3c, [x, y + h / 2, z + .12]).ekle(kutu(w * 2, .05, .05), 0x8a4a3c, [x, y + h * .5, z + .12]); };
  const pencere = (x, z, h, r, k, L) => { for (const [dx, y, w, b, isik, kapi] of L) { const q = yari(r, y / (h * .8)), kz = q * dalga(PI / 2, y, k); oyuk(x + dx, y, z + Math.sqrt(max(.01, kz * kz - dx * dx)) - .04, w, b, isik, kapi); } };
  // dikey ekranda görünenler: solda üçlü ev, sağda ikili; orta açık kalır
  peri(e, -5, -13.4, 9.4, 2.35, 1); pencere(-5, -13.4, 9.4, 2.35, 1, [[.5, 1.5, .34, 1, true], [-.1, 3.5, .28, .8, true], [.45, 5, .2, .55, true]]);
  peri(e, -2.35, -14.6, 6.2, 1.35, 3); pencere(-2.35, -14.6, 6.2, 1.35, 3, [[0, 2.4, .24, .7, true]]);
  peri(e, 5.3, -13.6, 8, 2.1, 5); pencere(5.3, -13.6, 8, 2.1, 5, [[-.5, 1.7, .32, .95, true], [-.2, 3.8, .24, .7, true]]);
  peri(e, 3.05, -15, 5.1, 1.15, 2); peri(e, 1.6, -16.5, 3.5, .85, 4, 0);
  // yanlar: yatay ekranda
  for (const [x, z, h, r, k] of [[-9.6, -14.5, 7.2, 1.9, 2], [-12.6, -13, 8.6, 2.5, 4], [-16.4, -15, 6.4, 1.9, 1], [8.8, -15, 6.2, 1.6, 3], [11.8, -13, 9, 2.5, 1], [15.4, -14.5, 6.8, 2, 4], [18.6, -15, 5, 1.6, 2], [-7.4, -16.5, 4.8, 1.2, 5]]) { peri(e, x, z, h, r, k); if (r > 1.8) pencere(x, z, h, r, k, [[-.3, h * .2, .32, .95, true], [.3, h * .42, .24, .7, r1() < .7]]); }
  // vadi duvarı: oyma avlu
  for (let i = 0, u = -17; u < 17; i++) { const w = 1.5 + r1() * .8, h = 1.15 + (i % 3) * .1; e.ekle(kutu(w - .03, h, .7), KAT[i % 6], [u + w / 2, h / 2, -8.5], [0, 0, 0], 1, 0xc98a72); u += w; }
  // çanak çömlek
  const CP = [[.14, 0], [.24, .12], [.31, .34], [.29, .5], [.14, .66], [.13, .76], [.19, .86]].map(p => new T.Vector2(p[0], p[1])), comlek = (x, z, s, c, c2) => e.ekle(new T.LatheGeometry(CP, 9), c, [x, 0, z], [0, 0, 0], s).ekle(new T.CylinderGeometry(.315, .325, .1, 9, 1, true), c2, [x, .4 * s, z], [0, 0, 0], s).ekle(new T.CircleGeometry(.17, 8), 0x5a2a30, [x, .84 * s, z], [-PI / 2, 0, 0], s);
  for (const [x, z, s, c, c2] of [[-2.35, -7.5, 1.35, 0xc8603f, 0xf6e3c0], [-1.75, -7.25, .95, 0x2f8f98, 0xf6e3c0], [-2.9, -7.15, .85, 0xe0a04a, 0xa83a3c], [4.55, -7.3, 1.2, 0xc8603f, 0xe9a94e], [6.8, -7.3, 1.5, 0x2f8f98, 0xe9a94e], [7.5, -7.1, 1, 0xc8603f, 0xf6e3c0], [-9.8, -7.3, 1.6, 0xc8603f, 0xf6e3c0], [-9, -7, 1, 0xe0a04a, 0x2f8f98], [12, -7.2, 1.3, 0xe0a04a, 0xa83a3c]]) comlek(x, z, s, c, c2);
  // kilim askısı: direkler ve ip
  const AS = [[.35, 3.05, -7.75], [3.95, 3.05, -7.75]]; for (const [x, y, z] of AS) e.ekle(silindir(.07, .09, y + .1, 7), 0x7a4a3a, [x, y / 2, z]).ekle(kure(.12, 7, 5), 0xe9a94e, [x, y + .1, z]); e.ekle(silindir(.03, .03, 3.6, 5), 0x7a4a3a, [2.15, 2.95, -7.75], [0, 0, PI / 2]);
  // nazar ağacı: kuru gövde ve dallar
  const AX = -4.15, AZ = -7.9, dalU = []; { const D = (x, y, a, l, r, n) => { const X = x + sin(a) * l, Y = y + cos(a) * l; e.ekle(silindir(r * .62, r, l * 1.06, 7), n > 2 ? 0x8a5a48 : 0x9a6a52, [(x + X) / 2, (y + Y) / 2, AZ + (3 - n) * .06], [0, 0, -a]); if (n < 3) dalU.push([(x + X) / 2, (y + Y) / 2 - r]); if (n) { D(X, Y, a - .42 - n * .04, l * .74, r * .62, n - 1); D(X, Y, a + .5 - n * .03, l * .7, r * .6, n - 1); } else dalU.push([X, Y]); }; D(AX, -.1, .06, 1.75, .22, 3); }
  S.dekor(e, 3.2); const yanM = S.duzDekor(yan); S.canli.push((t, dt, sv, tp) => yanM.material.color.setScalar(.9 + .22 * sv + .12 * tp + .02 * sin(t * 3.1)));
  // uzak peribacaları: sisli silüet, kendi derinliğinde
  const u = yigin(); const sil = (x, h, r, c, z) => { const q = [[-r, -4], [r, -4], [r * .78, h * .3], [r * .5, h * .62], [r * .36, h * .8], [-r * .36, h * .8], [-r * .5, h * .62], [-r * .78, h * .3]]; u.cokgen(q.map(([a, b]) => [x + a, b]), c, z).cokgen([[x - r * .62, h * .82], [x - r * .36, h * .78], [x + r * .36, h * .78], [x + r * .62, h * .82], [x + r * .04, h], [x - r * .04, h]], 0xb06a74, z + .01); };
  for (let x = -26; x < 26; x += 1.5 + r1() * 1.3) sil(x, 2.8 + r1() * 3.1 - (abs(x - .4) < 2.6 ? 1.3 : 0), .8 + r1() * .5, 0xe0a298, 0); for (let x = -26; x < 26; x += 2 + r1() * 1.8) sil(x, 1.6 + r1() * 2, .7 + r1() * .5, 0xd08d8c, .2);
  const uz = S.duzDekor(u); uz.position.z = -28; uz.renderOrder = 8; S.katman(uz, 1.8);

  /* ---------- kilimler: hafifçe salınır ---------- */
  const km = yigin(), kilim = (x, w, h, a, b, c) => { const q = (x0, y0, x1, y1, r, z) => km.cokgen([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], r, z); q(x - .05, -h - .05, x + w + .05, .06, INK, 0); q(x, -h, x + w, 0, a, .02); for (const y of [-.1, -h + .22]) q(x, y - .12, x + w, y, b, .03); const n = 3, dh = (h - .56) / n; for (let i = 0; i < n; i++) { const X = x + w / 2, Y = -.28 - dh * (i + .5); for (const [k, r] of [[1, b], [.66, c], [.3, b]]) km.cokgen([[X - w * .4 * k, Y], [X, Y - dh * .48 * k], [X + w * .4 * k, Y], [X, Y + dh * .48 * k]], r, .04 + (1 - k) * .02); } for (let i = 0; i < 6; i++) q(x + w * (i + .3) / 6, -h - .2, x + w * (i + .6) / 6, -h - .05, 0xf6e3c0, .01); };
  kilim(-1.6, .85, 1.75, 0xb8443f, 0xf6e3c0, 0x2b7f8c); kilim(-.5, 1.05, 1.5, 0x2b7f8c, 0xe9a94e, 0xb8443f); kilim(.8, .8, 1.8, 0xe0963f, 0xf6e3c0, 0xa83a5c);
  const kmM = S.duzDekor(km); kmM.position.set(2.15, 2.93, -7.68); S.canli.push((t, dt, sv, tp) => { kmM.rotation.x = .04 + sin(t * 1.2) * .05 + sin(t * 2.7) * .025 + tp * .12 * sin(t * 9); });
  /* ---------- nazar boncukları ---------- */
  const nb = yigin(); nb.ekle(kutu(.018, .3, .018), 0xf6e3c0, [0, -.12, 0]); nb.ekle(silindir(.15, .15, .06, 10), 0x1f4fb0, [0, -.4, 0], [PI / 2, 0, 0]); for (const [r, d, c] of [[.1, .034, 0xffffff], [.066, .04, 0x69bfe8], [.034, .046, 0x1b0f2b]]) nb.ekle(new T.CircleGeometry(r, 9), c, [0, -.4, d]);
  const NZ = dalU.filter((_, i) => i % 2 == 0).slice(0, 14), nm = new T.InstancedMesh(nb.geo(), toon(0xffffff, {vertexColors: true, rimAmt: 0}), NZ.length); outline(nm, 2.2); nm.frustumCulled = nm.children[0].frustumCulled = false; S.tak(nm);
  S.canli.push((t, dt, sv, tp) => { NZ.forEach(([x, y], i) => nm.setMatrixAt(i, M4.compose(P3.set(x, y, AZ + .24), Q.setFromEuler(E.set(0, sin(t * 1.3 + i) * .5, sin(t * 1.7 + i * 1.9) * (.1 + tp * .5))), S3.setScalar(.95 + (i % 3) * .16)))); nm.instanceMatrix.needsUpdate = true; });

  /* ---------- balonlar: üç desen, on balon ---------- */
  const DS = [(i, k) => k == 2 ? 0xffe2a8 : i % 2 ? 0xd9504c : 0xf5ead2, (i, k) => k == 0 || k == 4 ? 0x2f7fa8 : (i + k) % 2 ? 0xf0b046 : 0x3a94b4, (i, k) => [0xe88a4a, 0xf5d27a, 0xc8527c, 0x7a5aa8, 0x5a4a98][(k + (i % 2)) % 5]];
  const DIK = [[-4.2, 13.8, -20, 1.8], [5, 12.9, -24, 1.55], [.8, 17.3, -30, 1.3], [-1.9, 11.2, -33, .95], [5.4, 18.4, -34, 1.05], [-6.2, 10.4, -34, 1], [-15, 12, -26, 1.6], [13, 12, -26, 1.6], [20, 10, -30, 1.4], [-21, 9, -30, 1.4]], YAT = [[-6.9, 10.2, -21, 1.7], [8.3, 9.6, -24, 1.6], [2.2, 12.4, -32, 1.35], [-1.8, 9.2, -35, .9], [13.6, 11.8, -30, 1.3], [-12.2, 7.6, -33, 1.15], [-16.4, 10.8, -27, 1.6], [16.6, 8, -27, 1.4], [21, 11.8, -33, 1.4], [-21, 7.6, -33, 1.3]];
  const BL = DIK.map((p, i) => ({p: [...p], tur: i % 3, alev: 0, L: S.isik({yer: [0, 0, 0], en: 1, renk: 0xffb050, guc: 1, don: () => 0, f: () => BL[i].alev}), y: 0})); S.boyutla.push(a => { (a < 1 ? DIK : YAT).forEach((p, i) => { BL[i].p = p; BL[i].L.en = BL[i].L.boy = p[3] * 2.7; }); });
  const bm = DS.map((d, k) => { const m = new T.InstancedMesh(balonGeo(d), toon(0xffffff, {vertexColors: true, rim: 0xffd98a, rimAmt: .22}), BL.filter(b => b.tur == k).length); outline(m, 2.6); m.frustumCulled = m.children[0].frustumCulled = false; m.renderOrder = 5; return S.tak(m); });
  let kal = 0; const no = [0, 0, 0]; S.canli.push((t, dt, sv, tp) => { kal += (tp - kal) * min(1, dt * 1.6); no[0] = no[1] = no[2] = 0; for (let i = 0; i < 10; i++) { const b = BL[i], [x, y, z, s] = b.p, X = x + sin(t * .09 + i * 1.9) * .75, Y = y + sin(t * .23 + i * 2.3) * .4 + kal * (.5 + i % 3 * .25) + sv * .3;
    bm[b.tur].setMatrixAt(no[b.tur]++, M4.compose(P3.set(X, Y, z), Q.setFromEuler(E.set(0, t * .06 + i, sin(t * .5 + i) * .025)), S3.setScalar(s))); b.L.yer[0] = X; b.L.yer[1] = Y - s * .55; b.L.yer[2] = z + s * 1.05; b.alev = .1 + .42 * max(0, sin(t * .8 + i * 2.1)) ** 10 + .2 * sv * (.6 + .4 * sin(t * 2 + i)) + .32 * tp; } for (const m of bm) m.instanceMatrix.needsUpdate = true; });

  /* ---------- güvercinler ---------- */
  const gg = yigin().ekle(kure(.16, 6, 4), 0xf4ede6, [0, 0, 0], [0, 0, 0], [1.7, .8, .8]).ekle(kure(.09, 5, 4), 0xf4ede6, [.28, .07, 0]).ekle(new T.ConeGeometry(.035, .12, 5), 0xe08a4a, [.4, .06, 0], [0, 0, -PI / 2]).ekle(kutu(.26, .03, .16), 0xb9a8b8, [-.32, .01, 0]); for (const s of [-1, 1]) gg.ekle(kure(.24, 6, 3), s < 0 ? 0xe2d6d4 : 0xf4ede6, [-.02, .16, s * .26], [s * -.5, 0, 0], [.6, .14, 1.25]);
  const GN = 7, gv = new T.InstancedMesh(gg.geo(), toon(0xffffff, {vertexColors: true, rimAmt: 0}), GN); outline(gv, 2); gv.frustumCulled = gv.children[0].frustumCulled = false; S.tak(gv); let gf = 0;
  S.canli.push((t, dt, sv, tp) => { gf += dt * (.36 + tp * .5 + sv * .16); const yat = S.gokM && (ctx.cam?.aspect || 1) > 1; for (let i = 0; i < GN; i++) { const a = gf + i * .27 + (i % 2) * .09, R = 5.2 + (i % 3) * .55, x = (yat ? 1.5 : 0) + cos(a) * R * (yat ? 1.7 : 1), z = -17 + sin(a) * 3, y = (yat ? 7.6 : 9) + sin(a * 2 + i) * .4 + (i % 4) * .34 + kal * 1.3; gv.setMatrixAt(i, M4.compose(P3.set(x, y, z), Q.setFromEuler(E.set(.3, -a - PI / 2, 0)), S3.set(1, .55 + sin(t * 13 + i * 2) * (.5 + tp * .3), 1).multiplyScalar(1.15))); } gv.instanceMatrix.needsUpdate = true; });

  /* ---------- ışık ---------- */
  for (const [x, en, a, g] of [[3.5, 1.3, -.95, .05], [4.1, 1.5, -.5, .055], [4.8, 1.1, .3, .04]]) S.isik({yer: [x, 6.4, -27], en, boy: 9, aci: a, renk: 0xffd890, guc: g, tur: 'huzme', f: (t, sv) => .85 + .15 * sin(t * .45 + x) + .8 * sv});
  S.isik({yer: [1.6, .04, -4.8], en: 11, boy: 5, yatik: true, renk: 0xffc878, guc: .17, f: (t, sv) => 1 + .8 * sv}); for (const [x, z] of [[-4.6, -10.4], [5, -10.9]]) S.isik({yer: [x, 2.2, z], en: 3.6, renk: 0xffa040, guc: .26, f: (t, sv) => .85 + .1 * sin(t * 2.3 + x) + .7 * sv});
  seyirciKur(S, [{tip: 'cocuk', bicim: 'sapka', ten: '#c98a60', ust: '#e9a94e', alt: '#3a5a8a', sac: '#3a1c2a', sapka: '#b8443f'}, {tip: 'cocuk', bicim: 'at', ten: '#e0a47c', ust: '#2f8f98', alt: '#8a3a5c', sac: '#6a3424'}, {tip: 'tay'}, {tip: 'kedi', tuy: '#f0e2cc', koyu: '#c99a6a', ak: '#ffffff'}],
    [{t: 0, x: -3.35, y: 0, z: -6.7, boy: 1.6}, {t: 2, x: 4.4, y: 0, z: -6.5, boy: 2, ayna: -1, tut: .5}, {t: 1, x: 3.2, y: 0, z: -6.8, boy: 1.5}, {t: 3, x: -.75, y: 1.25, z: -8.1, boy: 1.2, tut: .5}, {t: 1, x: -6, y: 0, z: -6.8, boy: 1.5}, {t: 0, x: -7, y: 0, z: -6.5, boy: 1.6, ayna: -1}, {t: 0, x: 8.6, y: 0, z: -6.5, boy: 1.55}, {t: 1, x: 9.6, y: 0, z: -6.8, boy: 1.5, ayna: -1}, {t: 2, x: -10.8, y: 0, z: -6.6, boy: 2, tut: .5}], {ton: 0xf6ece2, isik: '#ffe0a0', golge: '#6a2a4a'});
  /* ---------- ön plan: üstte sarkan boncuklar, altta kır çiçekleri ---------- */
  const y = yigin(), dv = (a, b, r, c, z, n = 12) => y.cokgen(Array.from({length: n}, (_, i) => [a + cos(i / n * TAU) * r, b + sin(i / n * TAU) * r]), c, z); for (const [a, l, r] of [[-.14, 2.2, .19], [-.62, 1.75, .15]]) { y.cokgen([[a - .02, -l], [a + .02, -l], [a + .02, .4], [a - .02, .4]], 0x5a2a3a); for (const [k, c] of [[1.24, INK], [1, 0x1f4fb0], [.68, 0xffffff], [.44, 0x69bfe8], [.22, INK]]) dv(a, -l - r, r * k, c, .01 + (1.3 - k) * .02, 16); dv(a, -l + .16, .075, 0xe9a94e, .02, 8); dv(a, -l + .34, .06, 0xb8443f, .02, 8); }
  const ot = s => { const y = yigin(); for (let i = 0; i < 8; i++) { const x = -s * (i * .12 - .25), h = .6 - i * .05 + (i % 2) * .12, e = (i % 3 - 1) * .1 - s * .05; y.cokgen([[x - .05, -.3], [x + .05, -.3], [x + e, h]], i % 2 ? 0x8a6a3a : 0xa8843f, i * .001); } for (const [i, c] of [[1, 0xd9504c], [3.6, 0xf0b046], [5.6, 0xd9504c]]) { const x = -s * (i * .13 - .14), h = .68 - i * .05; for (let k = 0; k < 5; k++) y.cokgen(Array.from({length: 6}, (_, q) => [x + cos(k * TAU / 5) * .07 + cos(q * TAU / 6) * .062, h + sin(k * TAU / 5) * .07 + sin(q * TAU / 6) * .062]), c, .02); y.cokgen(Array.from({length: 6}, (_, q) => [x + cos(q * TAU / 6) * .045, h + sin(q * TAU / 6) * .045]), 0x4a1f3a, .03); } return y; };
  const ust = S.duzDekor(y), a1 = S.duzDekor(ot(-1)), a2 = S.duzDekor(ot(1)); onPlan(S, {ust: {sag: ust}, alt: {sol: a1, sag: a2}}); S.canli.push(t => { ust.rotation.z = sin(t * .9) * .05 + tepki * .05 * sin(t * 8); a1.rotation.z = sin(t * 1.1) * .03; a2.rotation.z = sin(t * 1.1 + 1) * .03; });
  return S;
}
