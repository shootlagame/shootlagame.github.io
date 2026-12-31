/* Son Saniye: sahalar, havadaki ödüller, arayüz simgeleri.  Yalnızca toon.js'e dayanır, ağa çıkmaz.

 SAHALAR                     [{id, ad, yazi, kilit}]  kilit = eski kayıtlarda sahayı açık bırakan toplam basket; sonradan eklenenlerde yok (sonsuz)
 sahaHazirla(ctx)            Açılışta BİR KEZ. Ortak ışıkları kurar, sahaların kullandığı bütün gölgelendirici türlerini
                             önceden derler; sonra saha değişirken yeni derleme olmaz. createSaha bunu kendisi de çağırır.
 createSaha(id, ctx) -> saha ctx: {scene, R, cam}  R: WebGLRenderer. (ctx.isik = {hemi, gunes} buraya yazılır, sahalar paylaşır;
                             oyun kendi ışığını EKLEMEMELİ, ışık sayısı değişirse her şey yeniden derlenir.)
   saha.grup                 sahneye eklenmiş T.Group (gök, zemin, süsler)
   saha.her(dt)              her karede; ucuz canlı ayrıntılar. dt = 0 verilirse durur
   saha.renk                 {direk, ayak, kol, lamba, nokta, noktaKontur, toz, tozY, kutlama[5], tema}
                             direk/ayak/kol: pota direği, tabanı, bağlantı kolu. nokta: nişan noktaları, noktaKontur: true ise
                             noktalara outline(nis, 3) gerekir. toz: top yere değince çıkan taneler. tema: sayfa rengi (css)
   saha.fizik                {yercekimi, zipla, yuvarlan, ruzgar}   yercekimi: GR yerine. zipla: yere çarpınca dikey hız payı (.7)
                             yuvarlan: yatay hız payı (.86). ruzgar: yatay ivme (+ sağa), birim/sn², en çok 1.25; Plaj'da her(dt) yavaşça değiştirir,
                             her adımda t.v.x += ruzgar * h; nişan noktalarına da + ruzgar * t * t / 2 eklenir
   saha.kural                {potaErken, sureEk, basketEk, hizCarpan}  potaErken: pota kaç basket daha erken oynamaya başlar,
                             sureEk: başlangıç süresine eklenen sn, basketEk: her baskette fazladan sn,
                             hizCarpan: atış hızı çarpanı (Ay'da yerçekimi azken yay aynı kalsın diye)
   saha.ac() / saha.kapat()  hazır tutulan sahayı göster (ışık ve sis dahil) / gizle. createSaha ac() ile gelir
   saha.seviye(0..1)         coşku: seri uzadıkça ışıklar parlar, gök ısınır, seyirciler kıpırdanır. Yumuşak geçer, her karede çağrılabilir
   saha.tepki(0..1)          anlık sevinç: seyirciler zıplar, yaklaşık iki saniyede yatışır
   saha.kenar                karakterler için kenar ışığı verisi (KENAR, saha-isik.js)
   saha.boyut(oran)          en/boy oranı. her(dt) bunu ctx.cam.aspect'ten kendi izler, çağırmak şart değil
   saha.dispose()            sahneden çıkarır, bellek boşaltır (ortak ışıklar ve derlenmiş türler kalır)
 createOdul(tur) -> odul     tur: 'yildiz' | 'saat' | 'ikiKat'
   odul.g                    T.Group, yarıçap ODUL_R (.42). Yerini siz verirsiniz: odul.g.position.set(x, y, 0)
   odul.her(dt)              boşta salınım ve dönüş (iç gruba uygulanır, sizin konumunuz bozulmaz)
   odul.renk                 toplanınca saçılacak tane rengi
   Geometri ve malzeme ortaktır: aynı türden çok sayıda üretmek ucuzdur, dispose gerekmez, sahneden çıkarmak yeter.
 SIMGE                       {ad: '<svg ...>'} 24x24, renk = currentColor. element.innerHTML = SIMGE.ev gibi kullanılır        */
import {T, toon, outline, INK} from './toon.js';
import {yaziBagla} from './dil.js';
import {tohumlu, doku, duz, yigin, kutu, silindir, kure, iskelet, M4, E, Q, P3, S3, RC, RD} from './saha-arac.js';
import {KENAR, isiltiMat} from './saha-isik.js';
import {sokak} from './saha-sokak.js';
import {kapadokya} from './saha-kapadokya.js';
import {lunapark} from './saha-lunapark.js';
import {kar} from './saha-kar.js';
import {HAVA} from './saha-hava.js';
export {KENAR};
const {PI, sin, cos, abs, min, max, hypot} = Math, TAU = PI * 2;

export const SAHALAR = [
  {id: 'sokak', kilit: 0},
  {id: 'plaj', kilit: 25},
  {id: 'cati', kilit: 80},
  {id: 'ay', kilit: 160},
  {id: 'kapadokya', kilit: Infinity},
  {id: 'lunapark', kilit: Infinity},
  {id: 'kar', kilit: Infinity}];
for (const s of SAHALAR) yaziBagla(s, {ad: `saha.${s.id}.ad`});
export const ODUL_R = .42;

/** Ortak ışıklar + gölgelendirici türlerini önceden derleme (saha değişince takılma olmasın) */
export function sahaHazirla(ctx) {
  if (ctx.isik) return ctx.isik; const hemi = new T.HemisphereLight(0xffd9c4, 0x6a3f7e, 1.35), gunes = new T.DirectionalLight(0xfff0d4, 2.5); gunes.position.set(-7, 15, 10); gunes.castShadow = true; gunes.shadow.mapSize.set(1024, 1024); Object.assign(gunes.shadow.camera, {left: -13, right: 13, top: 15, bottom: -6, near: 1, far: 45}); gunes.shadow.normalBias = .04; gunes.shadow.bias = -.001;
  ctx.scene.add(hemi, gunes); ctx.scene.fog ||= new T.Fog(0xf59a7c, 34, 95); ctx.isik = {hemi, gunes};
  if (ctx.R && ctx.cam) { // bu malzemeler atılmaz: program sayacı sıfıra inmez, derlenmiş türler bellekte kalır
    const y = yigin().ekle(kutu(1, 1, 1), 0xffffff).geo(), t = doku(2, 2, () => {}), g = new T.Group(), ek = (m, geo = y) => { const o = new T.Mesh(geo, m); g.add(o); return o; }, cok = m => { const o = new T.InstancedMesh(y, m, 1); g.add(o); return o; };
    outline(ek(toon(0xffffff))); ek(toon(0xffffff, {map: t})).receiveShadow = true; ek(toon(0xffffff, {map: t, fog: false})); ek(toon(0xffffff, {vertexColors: true})); ek(duz({map: t})); ek(duz({map: t, transparent: true})); ek(new T.MeshBasicMaterial({map: t, transparent: true})); ek(duz({vertexColors: true})); ek(duz()); outline(cok(toon(0xffffff, {vertexColors: true}))); cok(duz());
    ek(isiltiMat()); ek(duz({vertexColors: true, side: T.DoubleSide})); cok(duz({side: T.DoubleSide})); ek(duz({map: t, transparent: true, vertexColors: true})); { const o = cok(toon(0xffffff, {vertexColors: true})); o.setColorAt(0, RC.set(0xffffff)); outline(o); }   // ışıltılar, seyirciler, ağaç yaprakları
    ctx.R.compile(g, ctx.cam, ctx.scene); ctx.sicak = g;
  }
  return ctx.isik;
}
export function createSaha(id, ctx) {
  sahaHazirla(ctx); const S = (KUR[id] || KUR.sokak)(ctx); HAVA[S.id]?.(S, ctx); S.isikBitir(); ctx.scene.add(S.grup); S.ac(); S.her(0);
  if (ctx.R) S.grup.traverse(m => m.material?.map && ctx.R.initTexture(m.material.map)); return S;
}

const KUR = {sokak, kapadokya, lunapark, kar,
/* ================= PLAJ ================= */
plaj(ctx) {
  const r1 = tohumlu(41), S = iskelet(ctx, {id: 'plaj', sicak: [.12, .02, -.14], havuz: ['#fff0b040', '#a8602a48'], isik: {ust: 0xe6f4ff, alt: 0xc98a5a, h: 1.5, gun: 0xfff3d2, g: 2.6, yer: [6, 15, 10], sis: [0xf0d9a8, 50, 160]}, kenar: {rim: 0xfff0c0, rimAmt: .25},
    renk: {direk: 0x8a4a2c, ayak: 0xff6f8f, kol: 0x8a4a2c, lamba: 0x5a2440, nokta: 0xfff6d8, noktaKontur: true, toz: '#f7deb0', tozY: 3, kutlama: ['#ffc44d', '#ffffff', '#ff6f8f', '#7fe3d8', '#ff7a2c'], tema: '#0c4f9e'}, fizik: {zipla: .2, yuvarlan: .55}});
  S.gok(x => {
    const g = x.createLinearGradient(0, 32, 0, 3); [[0, '#0a3f8f'], [.3, '#1160b4'], [.62, '#1c86cc'], [.88, '#36a6d6'], [1, '#6cc6dc']].forEach(([a, b]) => g.addColorStop(a, b)); x.fillStyle = g; x.fillRect(-37, -14, 74, 46);
    // güneş ve halkaları
    for (const [r, c] of [[6.2, '#ffffff12'], [4.4, '#ffffff1c'], [3, '#fff6c840'], [1.9, '#fff3b8']]) { x.fillStyle = c; x.beginPath(); x.arc(5.2, 16.2, r, 0, 7); x.fill(); }
    // üç tonlu kabarık bulutlar: gölge, gövde, ışık
    const bulut = (cx, cy, s, tohum) => { const r = tohumlu(tohum), top = []; for (let i = 0; i < 9; i++) { const u = i / 8 * 2 - 1; top.push([u * 3.1, (1 - u * u) * (.75 + r() * .7), .62 + (1 - u * u) * (.55 + r() * .35)]); }
      x.save(); x.translate(cx, cy); x.scale(s, s); x.beginPath(); x.rect(-6, -.35, 12, 9); x.clip(); for (const [c, dx, dy, k] of [['#7fbfe4', 0, 0, 1], ['#d8f0f6', .1, .22, .93], ['#ffffff', .24, .5, .74]]) { x.fillStyle = c; x.beginPath(); for (const [a, b, q] of top) { x.moveTo(a + dx + q * k, b + dy); x.arc(a + dx, b + dy, q * k, 0, 7); } x.fill(); } x.restore(); };
    bulut(-4.6, 13.2, 1.15, 11); bulut(7.4, 11.2, .72, 23); bulut(-1.2, 19.6, .7, 31); bulut(-17, 10.4, 1.7, 47); bulut(17.5, 9.4, 1.9, 59); bulut(28.5, 13.2, 1.2, 71); bulut(-29, 7.4, 1.3, 83); bulut(9, 22.2, .9, 97);
    // deniz ufku ve adalar
    const ada = (cx, w, h, c1, c2) => { x.fillStyle = c1; x.beginPath(); x.moveTo(cx - w, 3); x.bezierCurveTo(cx - w * .5, 3 + h * .3, cx - w * .45, 3 + h, cx - w * .05, 3 + h); x.bezierCurveTo(cx + w * .3, 3 + h, cx + w * .4, 3 + h * .35, cx + w, 3); x.fill(); x.fillStyle = c2; x.beginPath(); x.moveTo(cx - w * .05, 3 + h); x.bezierCurveTo(cx + w * .3, 3 + h, cx + w * .4, 3 + h * .35, cx + w, 3); x.lineTo(cx + w * .2, 3); x.bezierCurveTo(cx + w * .1, 3 + h * .5, cx + w * .1, 3 + h * .7, cx - w * .05, 3 + h); x.fill(); };
    ada(-11, 7, 3.4, '#2b8a9c', '#3fa39c'); ada(-5.6, 4.2, 1.9, '#1f7690', '#2f9294'); ada(20, 9, 2.8, '#2b8a9c', '#3fa39c');
    const dg = x.createLinearGradient(0, 3, 0, 0); dg.addColorStop(0, '#157fae'); dg.addColorStop(1, '#1aa5bb'); x.fillStyle = dg; x.fillRect(-37, -14, 74, 17); x.fillStyle = '#c9f2ec'; x.fillRect(-37, 2.93, 74, .12); x.fillStyle = '#49b9cd'; for (let i = 0; i < 90; i++) { const v = r1(); x.fillRect(-37 + r1() * 74, 2.7 - v * 3.2, .8 + v * 2.4, .05 + v * .06); }
  });
  S.zemin(x => { // kum üstüne bantla çizilmiş saha
    x.fillStyle = '#f2cf8e'; x.fillRect(-16, -8, 32, 17); for (let i = 0; i < 60; i++) { x.fillStyle = r1() < .5 ? '#f8dca4' : '#e8bf7a'; x.beginPath(); x.ellipse(-16 + r1() * 32, -7.5 + r1() * 16, 1 + r1() * 2.4, .12 + r1() * .22, 0, 0, 7); x.globalAlpha = .7; x.fill(); } x.globalAlpha = 1;
    x.lineCap = 'round'; const bant = (c, w) => { x.strokeStyle = c; x.lineWidth = w; x.beginPath(); x.arc(0, 2.42, 5.15, 0, 7); x.stroke(); x.beginPath(); x.moveTo(-15, -4.3); x.lineTo(15, -4.3); x.moveTo(0, -4.3); x.lineTo(0, 9); x.stroke(); }; x.save(); x.translate(.03, .08); bant('#c9975a', .24); x.restore(); bant('#1a9fb0', .2);
    x.fillStyle = '#ff6f8f'; x.beginPath(); x.arc(0, 2.42, 2.3, 0, 7); x.fill(); x.fillStyle = '#ffe7a8'; x.beginPath(); for (let i = 0; i < 10; i++) { const a = i * PI / 5 - PI / 2, r = i % 2 ? .75 : 1.75; x.lineTo(cos(a) * r, 2.42 + sin(a) * r); } x.fill();
    x.fillStyle = '#d9ab66'; for (const [sx, sz, a] of [[-13, 6, -.35], [2, -6.8, .12], [6, 7.6, -.8]]) for (let i = 0; i < 12; i++) { const u = i * .62, v = i % 2 ? .16 : -.16; x.beginPath(); x.ellipse(sx + cos(a) * u - sin(a) * v, sz + sin(a) * u + cos(a) * v, .17, .08, a, 0, 7); x.fill(); }
    for (let i = 0; i < 1500; i++) { x.fillStyle = r1() < .5 ? '#fff4d050' : '#b9834530'; x.fillRect(-16 + r1() * 32, -7.5 + r1() * 16, .04 + r1() * .05, .04); }
  }, 0xecc684, 0xc98f52);
  // deniz: kayan dokulu tek levha + kıyıda gidip gelen iki köpük şeridi
  const su = doku(512, 512, (x, w, h) => { x.fillStyle = '#1aa5bb'; x.fillRect(0, 0, w, h); for (let i = 0; i < 26; i++) { const cx = r1() * w, cy = (i + .5) / 26 * h, l = 24 + r1() * 58; x.lineCap = 'round'; x.lineWidth = 5; x.strokeStyle = i % 3 ? '#3cc0cb' : '#a8ece6'; for (const o of [-w, 0, w]) { x.beginPath(); x.moveTo(cx + o - l, cy); x.quadraticCurveTo(cx + o, cy - 9, cx + o + l, cy); x.stroke(); } } });
  su.wrapS = su.wrapT = T.RepeatWrapping; su.repeat.set(7, 2.2); const deniz = new T.Mesh(new T.PlaneGeometry(90, 27.5), duz({map: su})); deniz.rotation.x = -PI / 2; deniz.position.set(0, .0, -26.5); S.tak(deniz);
  const serit = (c, en, faz) => { const p = [], ix = [], col = []; RC.set(c); for (let i = 0; i <= 90; i++) { const u = -45 + i, a = sin(u * .55 + faz) * .3 + sin(u * 1.3 + faz * 2) * .16; p.push(u, 0, a, u, 0, a - en * (.8 + .4 * sin(u * .9 + faz))); col.push(RC.r, RC.g, RC.b, RC.r, RC.g, RC.b); if (i) { const k = i * 2; ix.push(k - 2, k, k - 1, k, k + 1, k - 1); } } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.setIndex(ix); const m = new T.Mesh(g, duz({vertexColors: true})); m.frustumCulled = false; return S.tak(m); };
  const islak = serit(0xd2a262, 3, 0), sig = serit(0x5fd2cf, 2.6, 0), kop = serit(0xffffff, .5, 0), kop2 = serit(0xd4f7f0, .3, 2);
  S.canli.push(t => { su.offset.set(sin(t * .23) * .05, -t * .018); const a = sin(t * .75); islak.position.set(0, .012, -12.05); sig.position.set(0, .024, -12.9 + a * .5); kop.position.set(0, .036, -12.8 + a * .5); kop.scale.z = 1 + a * .25; const u = t * .11 % 1; kop2.position.set(0, .03, -20 + u * 6.4); kop2.scale.z = .3 + sin(u * PI) * 1.3; });
  // palmiyeler: gövde ve yapraklar tek geometri, hafifçe salınır
  const yaprak = kure(1, 10, 6); { yaprak.scale(1.75, .1, .42); yaprak.translate(1.6, 0, 0); const a = yaprak.attributes.position; for (let i = 0; i < a.count; i++) { const u = a.getX(i); a.setY(i, a.getY(i) + u * .42 - u * u * .24 - abs(a.getZ(i)) * .35); } yaprak.computeVertexNormals(); }
  const palmiye = (x, z, boy, egim, olc) => { const y = yigin(), n = 9; let px = 0, py = -.1; for (let i = 0; i < n; i++) { const u = (i + .5) / n, a = egim * u * 1.5, h = boy / n; px += sin(a) * h * .5; py += cos(a) * h * .5; y.ekle(silindir(.2 - u * .07, .27 - u * .07, h * 1.04, 9), i % 2 ? 0xa8683a : 0xc07f48, [px, py, 0], [0, 0, -a]); px += sin(a) * h * .5; py += cos(a) * h * .5; }
    for (let i = 0; i < 9; i++) y.ekle(yaprak, i % 2 ? 0x2fa866 : 0x1d8a5c, [px, py, 0], [.1 * (i % 3), i / 9 * TAU + .3, i % 2 ? .22 : -.12], .92 + .16 * (i % 3) / 2, i % 2 ? 0x1f8f5a : 0x146e50); for (let i = 0; i < 3; i++) y.ekle(kure(.2, 9, 7), 0x7a4425, [px + cos(i * 2.1) * .24, py - .2, sin(i * 2.1) * .24]);
    const m = S.dekor(y, 4); m.position.set(x, 0, z); m.scale.setScalar(olc); S.canli.push(t => { m.rotation.z = sin(t * .9 + x) * .014 - S.fizik.ruzgar * .02; }); };
  palmiye(-6.2, -11.5, 9, .32, 1.05); palmiye(8.8, -11.5, 8, -.36, 1.05); yaprak.dispose();
  // kıyı eşyası
  const e = yigin(), semsiye = (x, z, c) => { e.ekle(silindir(.06, .06, 3, 6), 0xfff3dc, [x, 1.5, z], [0, 0, .12]); for (let i = 0; i < 8; i++) e.ekle(new T.ConeGeometry(1.55, .75, 3, 1, true, i * PI / 4, PI / 4), i % 2 ? 0xfff3dc : c, [x - .2, 3.05, z], [0, 0, .12]); e.ekle(kure(.1, 8, 6), c, [x - .25, 3.5, z]); };
  semsiye(-9.4, -8.7, 0xff5a6e); semsiye(12.2, -8.6, 0x4f97ea);
  e.ekle(kutu(1.1, .16, 2.4), 0xffc44d, [-10.9, .32, -8.2], [0, .3, 0]).ekle(kutu(1.1, .16, 1), 0xffc44d, [-11.15, .72, -9.4], [-.75, .3, 0]);
  for (const [x, c, c2, a] of [[4.1, 0xff6f8f, 0xb8407a, -.1], [5.05, 0xffc44d, 0x22a6a1, .1]]) e.ekle(kure(1, 14, 12), c, [x, 1.15, -8.2], [0, 0, a], [.4, 1.45, .09], c2);
  e.ekle(kure(.42, 14, 10), 0xfff3dc, [-3.4, .4, -8]).ekle(new T.SphereGeometry(.43, 14, 10, 0, 1.1), 0xff5a36, [-3.4, .4, -8], [.3, -1.9, .4]).ekle(new T.SphereGeometry(.43, 14, 10, 2.2, 1.1), 0x22a6a1, [-3.4, .4, -8], [.3, -1.9, .4]);
  for (const [x, h] of [[1.2, .5], [1.75, .8], [2.3, .5]]) e.ekle(silindir(.24, .3, h, 10), 0xe2b26a, [x, h / 2, -8.1]).ekle(new T.ConeGeometry(.3, .36, 10), 0xd59c50, [x, h + .17, -8.1]);
  for (const [x, z, s] of [[-13, -8.4, 2.6], [15, -8, 3], [-7.5, -8.9, 1.5], [7, -8.7, 1.7]]) e.ekle(kure(1, 16, 8), 0xf6d79c, [x, -.1, z], [0, 0, 0], [s, .42, .9], 0xe4b975);
  // cankurtaran kulesi (yalnız yatay ekranda görünür)
  for (const s of [-1, 1]) for (const q of [-1, 1]) e.ekle(silindir(.09, .09, 2.9, 6), 0xfff3dc, [-14.2 + s * .85, 1.4, -10.2 + q * .7], [q * -.06, 0, s * .06]); e.ekle(kutu(2.3, .18, 2), 0xfff3dc, [-14.2, 2.85, -10.2]).ekle(kutu(1.7, 1.3, 1.4), 0xff5a6e, [-14.2, 3.55, -10.3]).ekle(kutu(.9, .6, .1), 0x3b1f58, [-14.2, 3.7, -9.58]).ekle(new T.ConeGeometry(1.75, .8, 4), 0xfff3dc, [-14.2, 4.6, -10.3], [0, PI / 4, 0]);
  S.dekor(e, 4);
  // yelkenli
  const yl = yigin().ekle(kutu(2.6, .5, .7), 0xff5a36, [0, .25, 0]).ekle(kutu(3.1, .16, .8), 0xfff3dc, [0, .56, 0]).ekle(silindir(.06, .06, 4, 6), 0x7a4425, [0, 2.4, 0]); const yel = (a, c) => { const s = new T.Shape(); a.forEach(([u, v], i) => i ? s.lineTo(u, v) : s.moveTo(u, v)); return yl.ekle(new T.ExtrudeGeometry(s, {depth: .08, bevelEnabled: false}), c); }; yel([[.15, .9], [1.9, .9], [.15, 4.2]], 0xf0567a); yel([[-.15, 1], [-.15, 3.7], [-1.4, 1]], 0xe08a2c);
  const tekne = S.dekor(yl, 3, {golge: false}); S.canli.push(t => { const g = 28; tekne.position.set((t * .22 + g + 5.2) % (g * 2) - g, sin(t * 1.1) * .09, -34); tekne.rotation.z = sin(t * .8) * .05; });
  // martılar: tek örnekli geometri, kanat çırpma dikey ölçekle
  const mg = yigin().ekle(kure(.2, 8, 6), 0xffffff, [0, 0, 0], [0, 0, 0], [1.7, .75, .8]); for (const s of [-1, 1]) for (const [a, b, c] of [[.55, .22, 0xffffff], [1.25, .2, 0x4a5a78]]) mg.ekle(kure(.36, 8, 6), c, [-s * .02, a * .42, s * a], [s * -.38, 0, 0], [.5, .16, 1.15]); mg.ekle(new T.ConeGeometry(.07, .22, 6), 0xffa030, [.42, 0, 0], [0, 0, -PI / 2]);
  const marti = new T.InstancedMesh(mg.geo(), toon(0xffffff, {vertexColors: true, rimAmt: 0}), 5); outline(marti, 2.5); marti.frustumCulled = marti.children[0].frustumCulled = false; S.tak(marti);
  S.canli.push(t => { for (let i = 0; i < 5; i++) { const yon = i % 2 ? -1 : 1, hz = .7 + i * .12, g = 15, x = ((t * hz + i * 6.7 + 4) % (g * 2) - g) * yon, k = sin(t * 5.2 + i * 2) * (sin(t * .5 + i * 1.7) > .1 ? 1 : .25); marti.setMatrixAt(i, M4.compose(P3.set(x, 9.4 + i * 1.15 + sin(t * .7 + i) * .4, -16), Q.setFromEuler(E.set(.35, yon > 0 ? -.55 : PI + .55, 0)), S3.set(1, .9 + k * .5, 1))); } marti.instanceMatrix.needsUpdate = true; });
  // rüzgar bayrağı: esinti yönünü ve gücünü gösterir (fizik.ruzgar ile aynı değer)
  const by = yigin().ekle(silindir(.08, .1, 7.2, 8), 0xfff3dc, [0, 3.6, 0]).ekle(kure(.17, 10, 8), 0xffc44d, [0, 7.25, 0]), dr = S.dekor(by, 3), BO = .65; dr.position.set(-3.3, 0, -10.8); dr.scale.setScalar(BO); // geride ve küçük: şut yolunu ve ödülleri kapatmaz
  const BX = 10, BY = 3, SU = BX * 2, bN = SU * (BY + 1), bp = new Float32Array(bN * 6), bc = new Float32Array(bN * 6), bi = []; // ilk kat kumaş, ikinci kat koyu kenar; her dilimin kendi köşeleri var, şeritler keskin kalır
  for (let k = 0; k < 2; k++) for (let s = 0; s < SU; s++) for (let j = 0; j <= BY; j++) { const v = k * bN + s * (BY + 1) + j; RC.set(INK); bc.set([RC.r, RC.g, RC.b], v * 3); if (s % 2 && j) { const a = v, b = v - 1, c = v - BY - 1, d = c - 1; bi.push(a, b, c, b, d, c, a, c, b, b, c, d); } }
  const bg = new T.BufferGeometry(); bg.setAttribute('position', new T.BufferAttribute(bp, 3)); bg.setAttribute('color', new T.BufferAttribute(bc, 3)); bg.setIndex(bi); const bez = new T.Mesh(bg, duz({vertexColors: true})); bez.frustumCulled = false; bez.position.set(-3.3, 6.3 * BO, -10.8); bez.scale.setScalar(BO); S.tak(bez); const k1 = new T.Color(0xe0607f), k2 = new T.Color(0xf3e6cf);
  S.ruzgarAl = t => +(.95 * sin(t * .21 + .6) + .3 * sin(t * .53)).toFixed(3);   // S.ruzgarT verilirse esinti oyun süresine bağlanır: aynı maçta herkese aynı rüzgar
  S.canli.push(t => { const w = S.fizik.ruzgar = S.ruzgarAl(S.ruzgarT ?? t), g = min(1, abs(w)), yon = w < 0 ? -1 : 1, EN = 2.5, faz = u => u * 7 - t * (3.5 + 2.5); // esinti azaldıkça bayrak sarkar
    for (let k = 0; k < 2; k++) for (let s = 0; s < SU; s++) { const i = (s + 1) >> 1, u = i / BX, dal = sin(faz(u)) * u * (.35 + .65 * g), dilim = s >> 1, c = dilim % 4 < 2 ? k1 : k2, kk = cos(faz((dilim + .5) / BX)) > .2 ? .8 : 1; for (let j = 0; j <= BY; j++) { const v = j / BY, q = (k * bN + s * (BY + 1) + j) * 3, kx = k ? (i == BX ? .09 : i ? 0 : -.05) : 0, ky = k ? (j == BY ? .09 : j ? 0 : -.09) : 0; bp[q] = yon * (u * EN * (.3 + .7 * g) + kx); bp[q + 1] = v * 1.5 - .75 + ky + dal * .13 - u * u * (1 - g) * 1.7; bp[q + 2] = dal * .2 - k * .06; if (!k) { bc[q] = c.r * kk; bc[q + 1] = c.g * kk; bc[q + 2] = c.b * kk; } } }
    bg.attributes.position.needsUpdate = bg.attributes.color.needsUpdate = true; });
  return S;
},

/* ================= ÇATI ================= */
cati(ctx) {
  const r1 = tohumlu(97), S = iskelet(ctx, {id: 'cati', sicak: [.35, .1, .22], havuz: ['#b46aff30', '#0a042878'], isik: {ust: 0xb9b6ff, alt: 0x7a3a8a, h: 1.75, gun: 0xeae2ff, g: 2.45, yer: [6, 15, 10], sis: [0x3a1f66, 34, 100]}, kenar: {rim: 0xff6fc0, rimAmt: .3},
    renk: {direk: 0x6f5bd0, ayak: 0x23c2c8, kol: 0x6f5bd0, lamba: 0x5a2440, nokta: 0xfff6d8, noktaKontur: true, toz: '#b9a8ff', tozY: 0, kutlama: ['#ff5fb0', '#4ff0ea', '#ffe066', '#ffffff', '#9a7bff'], tema: '#0f0c33'}, kural: {potaErken: 6, sureEk: 6, basketEk: .2}});
  S.gok(x => {
    const g = x.createLinearGradient(0, 28, 0, 0); [[0, '#0b0a2b'], [.35, '#1b1450'], [.62, '#3b1d74'], [.82, '#74298a'], [1, '#b43c8c']].forEach(([a, b]) => g.addColorStop(a, b)); x.fillStyle = g; x.fillRect(-37, -14, 74, 46);
    for (let i = 0; i < 260; i++) { const u = -37 + r1() * 74, v = 8 + r1() * 24, r = .035 + r1() * r1() * .1; x.fillStyle = r1() < .2 ? '#ffd9f0' : '#ffffff'; x.globalAlpha = .35 + r1() * .65; x.beginPath(); x.arc(u, v, r, 0, 7); x.fill(); } x.globalAlpha = 1;
    // ay
    const mx = 5.1, my = 12.4; for (const [r, c] of [[4.6, '#c9b8ff0e'], [3.3, '#c9b8ff1a'], [2.4, '#d9ccff28']]) { x.fillStyle = c; x.beginPath(); x.arc(mx, my, r, 0, 7); x.fill(); } x.fillStyle = '#fff0cf'; x.beginPath(); x.arc(mx, my, 1.7, 0, 7); x.fill(); x.save(); x.clip(); x.fillStyle = '#ecd3b4'; for (const [a, b, r] of [[-.6, .5, .42], [.5, -.3, .55], [-.35, -.8, .3], [.75, .8, .25], [-1.2, -.3, .25]]) { x.beginPath(); x.arc(mx + a, my + b, r, 0, 7); x.fill(); } x.fillStyle = '#c9a9b855'; x.beginPath(); x.arc(mx + .5, my - .4, 2.1, 0, 7); x.arc(mx - .35, my + .3, 1.75, 0, 7, true); x.fill(); x.restore();
    // ince bulut şeritleri
    const ser = (cx, cy, w, h, c) => { x.fillStyle = c; x.beginPath(); for (let i = 0; i < 6; i++) { const u = (i - 2.5) / 2.5; x.moveTo(cx, cy); x.ellipse(cx + u * w * .7, cy + (i % 2 ? h * .5 : 0), w * .42, h, 0, 0, 7); } x.fill(); }; ser(-5, 16.4, 4.2, .34, '#4a2a8a88'); ser(6.6, 10.6, 4.4, .3, '#7a3a9ecc'); ser(-3, 10.3, 6, .32, '#8a3a9888'); ser(-20, 11.5, 8, .5, '#5a2f92aa'); ser(21, 13.4, 8, .5, '#4a2a8aaa'); ser(4, 19.4, 4, .26, '#30206c');
    // uzak şehir, iki kat
    const sira = (renk, isik, mn, mx, bw, p0) => { let p = -37; while (p < 37) { const b = bw * (.6 + r1() * .9), h = mn + r1() * (mx - mn); x.fillStyle = renk; x.fillRect(p, -14, b, 14 + h); if (r1() < .4) x.fillRect(p + b * .45, h, .12, 1.1); x.fillStyle = isik; for (let j = h - .5; j > -1; j -= .62) for (let i = p + .28; i < p + b - .4; i += .5) if (r1() < p0) x.fillRect(i, j, .2, .28); p += b; } }; sira('#7c2c86', '#ffb0a055', 3, 7.6, 2.4, .3); sira('#4b2070', '#ffc98a70', 1.6, 5.6, 3, .3);
  });
  S.zemin(x => {
    x.fillStyle = '#3a2f7c'; x.fillRect(-16, -8, 32, 17); x.fillStyle = '#4a3b94'; for (let i = -16; i < 16; i += 4) for (let j = -8; j < 9; j += 4) if ((i + j) / 4 % 2) x.fillRect(i, j, 4, 4);
    x.fillStyle = '#1b8f9c'; x.beginPath(); x.arc(0, 2.42, 5.15, 0, 7); x.fill(); x.fillStyle = '#e0458f'; x.beginPath(); x.arc(0, 2.42, 2.65, 0, 7); x.fill(); x.fillStyle = '#1b8f9c'; x.beginPath(); x.moveTo(.5, .3); x.lineTo(-1.15, 2.75); x.lineTo(-.1, 2.75); x.lineTo(-.5, 4.5); x.lineTo(1.2, 2); x.lineTo(.12, 2); x.closePath(); x.fillStyle = '#ffd84d'; x.fill();
    for (const [c, w] of [['#4ff0ea30', .55], ['#4ff0ea55', .34], ['#d8fffb', .15]]) { x.strokeStyle = c; x.lineWidth = w; x.beginPath(); x.arc(0, 2.42, 5.15, 0, 7); x.moveTo(-16, -4.3); x.lineTo(16, -4.3); x.moveTo(0, -4.3); x.lineTo(0, -2.73); x.stroke(); }
    for (let i = 0; i < 1800; i++) { x.fillStyle = r1() < .5 ? '#ffffff10' : '#0a062018'; x.fillRect(-16 + r1() * 32, -7.5 + r1() * 16, .04 + r1() * .09, .04 + r1() * .05); }
  }, 0x1c1244, 0x241850);
  // orta uzaklıktaki gökdelenler: gövdeler tek geometri, pencereler tek geometri
  const bn = yigin(), pn = yigin(), PR = [0xffd27a, 0xffa86a, 0x6fd8e8, 0xff8ac0], bina = (x, z, w, h, c, k = .34) => { bn.ekle(kutu(w, h + 9, 3), c, [x, (h - 9) / 2, z], [0, 0, 0], 1, 0x6a2a80).ekle(kutu(w + .24, .28, 3.2), 0x6a4ab0, [x, h, z]); if (r1() < .6) bn.ekle(kutu(w * .35, .8, 1.4), c, [x + w * .15, h + .4, z]); for (let j = h - .9; j > -1; j -= .85) for (let i = -w / 2 + .42; i < w / 2 - .3; i += .72) if (r1() < k) { const q = x + i; pn.cokgen([[q, j], [q + .32, j], [q + .32, j + .42], [q, j + .42]], PR[r1() * 4 | 0], z + 1.52); } };
  bina(-3.5, -20, 4.4, 6.3, 0x2c1a60, .3); bina(1.5, -23, 4.2, 5, 0x33206c, .24); bina(6, -21, 4, 4.6, 0x2a185a, .22); bina(-9, -23, 4.6, 5.6, 0x33206c); bina(-14.6, -20, 5, 6.4, 0x2c1a60); bina(11.2, -21, 5, 6.6, 0x2c1a60); bina(16.8, -23, 4.6, 5.2, 0x33206c); bina(-20.6, -22, 5, 4.4, 0x2a185a); bina(22, -21, 5, 6, 0x2a185a); S.dekor(bn, 0, {golge: false}); S.duzDekor(pn);
  // neonlar: her tabela tek düz geometri, titreme malzeme renginden
  const boru = (nk, r, kapali) => new T.TubeGeometry(new T.CatmullRomCurve3(nk.map(p => new T.Vector3(p[0], p[1], 0)), kapali, 'catmullrom', .02), nk.length * 4, r, 6, kapali), yay = (r, a, b, n = 14) => Array.from({length: n + 1}, (_, i) => [r * cos(a + (b - a) * i / n), r * sin(a + (b - a) * i / n)]);
  const hare = doku(128, 128, x => { const g = x.createRadialGradient(64, 64, 4, 64, 64, 64); g.addColorStop(0, '#ffffff90'); g.addColorStop(.5, '#ffffff30'); g.addColorStop(1, '#ffffff00'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); });
  const neon = (y, x, yy, z, s, hr, hw, hh, titre) => { const m = S.duzDekor(y); m.position.set(x, yy, z); m.scale.setScalar(s); const h = new T.Mesh(new T.PlaneGeometry(hw, hh), duz({map: hare, transparent: true, depthWrite: false, color: hr})); h.position.set(x, yy, z - .1); S.tak(h); const kayit = {x, y: yy, z, renk: hr, k: 1}; (S.neonlar ||= []).push(kayit); S.canli.push((t, dt, sv) => { const k = kayit.k = titre(t); m.material.color.setScalar((.25 + .75 * k) * (1 + .35 * sv)); h.material.opacity = min(1, (.15 + .75 * k) * (1 + .5 * sv)); }); };
  const kir = (t, a) => { const u = (t + a) % 7.3; return u > 5.9 && u < 6.6 ? (sin(u * 61) > .1 ? 1 : .1) : .94 + .06 * sin(t * 9 + a); }; // ara sıra göz kırpan tüp
  const tp = yigin().ekle(new T.TorusGeometry(1, .075, 6, 36), 0xff9a4a).ekle(boru([[-1, 0], [1, 0]], .055), 0xff9a4a).ekle(boru([[0, -1], [0, 1]], .055), 0xff9a4a).ekle(boru(yay(.85, -.95, .95).map(p => [p[0] - 1.32, p[1]]), .055), 0xff9a4a).ekle(boru(yay(.85, PI - .95, PI + .95).map(p => [p[0] + 1.32, p[1]]), .055), 0xff9a4a).ekle(new T.TorusGeometry(1.32, .06, 6, 40), 0x4ff0ea); for (const [a, b] of [[-1.9, .55], [-2.15, 0], [-1.9, -.55]]) tp.ekle(boru([[a - .5, b], [a + .35, b]], .06), 0xff5fb0);
  neon(tp, -3.3, 8.5, -19.6, .95, 0x8a6bff, 6.4, 5.4, t => kir(t, 0));
  const sm = yigin().ekle(boru([[.35, 1.5], [-.75, -.1], [-.02, -.1], [-.35, -1.5], [.8, .3], [.05, .3], [.35, 1.5]], .09), 0xffe066).ekle(boru([[-1.15, -1.9], [1.15, -1.9], [1.15, 1.9], [-1.15, 1.9], [-1.15, -1.9]], .07), 0xff5fb0); neon(sm, 11.2, 9.2, -19.4, .9, 0xff5fb0, 5.4, 6.4, t => kir(t, 3.1));
  const pl = yigin().ekle(boru([[-1.8, .5], [0, 1.3], [1.8, .5]], .08), 0x4ff0ea).ekle(boru([[-1.8, -.1], [0, .7], [1.8, -.1]], .08), 0xff5fb0).ekle(boru([[-1.8, -.7], [0, .1], [1.8, -.7]], .08), 0xffe066); neon(pl, -14.6, 7.9, -18.4, .9, 0x4ff0ea, 6, 4.4, t => .4 + .6 * +(t * 1.5 % 3 > .6));
  const tasi = yigin(); for (const [x, a, b, z] of [[-3.3, 6, 7.3, -19.8], [11.2, 6.4, 7.5, -19.7], [-14.6, 6.2, 7.6, -18.7]]) for (const s of [-.8, .8]) tasi.ekle(kutu(.12, b - a + .4, .12), 0x120b30, [x + s, (a + b) / 2, z]); S.dekor(tasi, 0, {golge: false});
  // çatının kendisi: korkuluk, havalandırma, su deposu
  const e = yigin(); e.ekle(kutu(46, 1.15, .5), 0x4c3a92, [0, .55, -7.9], [0, 0, 0], 1, 0x2e2064).ekle(kutu(46, .22, .8), 0x7a62cc, [0, 1.2, -7.9]); for (let i = -4; i <= 4; i++) e.ekle(silindir(.08, .08, 4.3, 8), 0x5a48a8, [i * 5.5 + 2.75, 3.2, -7.9]);
  e.ekle(kutu(1.7, 1.25, 1.1), 0x9a93c8, [-1.9, .65, -6.7], [0, .12, 0], 1, 0x6a62a0).ekle(silindir(.47, .47, .1, 20), 0x1b1238, [-1.78, .72, -6.12], [PI / 2, 0, -.12]);
  e.ekle(silindir(.28, .28, 1.5, 12), 0x9a93c8, [6.6, .75, -6.9]).ekle(new T.SphereGeometry(.42, 12, 8, 0, TAU, 0, PI / 2), 0xb7b0de, [6.6, 1.5, -6.9]).ekle(silindir(.22, .22, 1, 12), 0x9a93c8, [7.5, .5, -6.7]).ekle(new T.SphereGeometry(.34, 12, 8, 0, TAU, 0, PI / 2), 0xb7b0de, [7.5, 1, -6.7]);
  e.ekle(kutu(1.1, .9, 1), 0xe0458f, [8.9, .45, -6], [0, .4, 0]).ekle(kutu(.9, .7, .8), 0x23c2c8, [8.8, 1.25, -6], [0, -.2, 0]);
  e.ekle(silindir(1.45, 1.5, 2.6, 18), 0x8a4a78, [-9.2, 4.7, -10.4], [0, 0, 0], 1, 0x5a2f6a).ekle(new T.ConeGeometry(1.75, 1.1, 18), 0x5b3a9a, [-9.2, 6.5, -10.4]); for (const y of [3.7, 4.7, 5.7]) e.ekle(new T.TorusGeometry(1.49, .06, 5, 24), 0x3a2060, [-9.2, y, -10.4], [PI / 2, 0, 0]); for (const s of [-1, 1]) for (const q of [-1, 1]) e.ekle(silindir(.1, .1, 4.4, 6), 0x5a48a8, [-9.2 + s, 1.3, -10.4 + q]);
  e.ekle(silindir(.05, .09, 5.4, 6), 0x8a7bd0, [3.6, 3.7, -8.6]).ekle(kutu(1.3, .07, .07), 0x8a7bd0, [3.6, 5.5, -8.6]).ekle(kutu(.9, .07, .07), 0x8a7bd0, [3.6, 5, -8.6]); S.dekor(e, 3.5);
  const tel = doku(128, 128, x => { x.clearRect(0, 0, 128, 128); x.strokeStyle = '#8a78e0'; x.lineWidth = 5; for (let i = -128; i <= 256; i += 64) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i + 128, 128); x.moveTo(i + 128, 0); x.lineTo(i, 128); x.stroke(); } }); tel.wrapS = tel.wrapT = T.RepeatWrapping; tel.repeat.set(35, 3.2); const f = new T.Mesh(new T.PlaneGeometry(46, 4.1), duz({map: tel, transparent: true, opacity: .32})); f.position.set(0, 3.2, -7.9); S.tak(f);
  // pervane
  const pv = yigin(); for (let i = 0; i < 4; i++) pv.ekle(kutu(.36, .15, .03), 0xc8c0f0, [cos(i * PI / 2) * .22, sin(i * PI / 2) * .22, 0], [.4, 0, i * PI / 2]); pv.ekle(kure(.08, 8, 6), 0xff5fb0); const per = S.dekor(pv, 0, {golge: false}); per.position.set(-1.77, .72, -6.02); per.rotation.y = .12; S.canli.push(t => { per.rotation.z = t * 5; });
  // renkli ampuller iki dizi, antende yanıp sönen kırmızı
  [0xffe08a, 0xff7ac0, 0x6ff0ea].forEach((c, k) => { const a = new T.InstancedMesh(kure(.12, 8, 6), duz({color: c}), 15); for (let i = 0; i < 15; i++) { const n = i * 3 + k, s = ((n % 9) / 8 - .5) * 2; a.setMatrixAt(i, M4.makeTranslation((n - 22) * .95, 5.55 + s * s * .8, -7.5)); } S.tak(a); });
  const kz = new T.Mesh(kure(.15, 10, 8), duz()); kz.position.set(3.6, 6.5, -8.6); S.tak(kz); S.canli.push(t => kz.material.color.set(t % 1.6 < .5 ? 0xff3a4a : 0x5a1a3a));
  // geçen uçak ve ışıkları
  const uc = yigin().ekle(kure(.3, 10, 8), 0xc9bdf5, [0, 0, 0], [0, 0, 0], [2.6, .8, .8]).ekle(kutu(.5, .06, 2.2), 0x6a5bb0).ekle(kutu(.4, .6, .06), 0x6a5bb0, [-.7, .3, 0]).ekle(kure(.09, 6, 5), 0xffe08a, [.8, 0, .1]), ucak = S.dekor(uc, 0, {golge: false}), ui = new T.Mesh(kure(.14, 8, 6), duz()); ucak.add(ui); ui.position.set(0, -.2, .5);
  S.canli.push(t => { const u = (t * .9 + 24) % 60 - 30; ucak.position.set(u, 15.2 + u * .06, -34); ucak.rotation.z = .06; ui.material.color.set(t % 1 < .25 ? 0xffffff : 0xff3a4a); });
  return S;
},

/* ================= AY ================= */
ay(ctx) {
  const r1 = tohumlu(131), S = iskelet(ctx, {id: 'ay', sicak: [.15, .2, .35], havuz: ['#cfe0ff48', '#2a1c6a80'], isik: {ust: 0xc9c6ff, alt: 0x5d5488, h: 1.25, gun: 0xffffff, g: 2.8, yer: [8, 14, 10], sis: [0x4a4274, 40, 130]}, kenar: {rim: 0x9fc6ff, rimAmt: .35},
    renk: {direk: 0xd9d6f0, ayak: 0xff7a4a, kol: 0xd9d6f0, lamba: 0x5a2440, nokta: 0xffe45c, noktaKontur: true, toz: '#d5d0ee', tozY: 1.5, kutlama: ['#ffe27a', '#8fe3f0', '#ffffff', '#ff9ac0', '#b6a4ff'], tema: '#0a0820'}, fizik: {yercekimi: 8.5, zipla: .8, yuvarlan: .93}, kural: {hizCarpan: .75, sureEk: 5, basketEk: .4}});
  S.gok(x => {
    const g = x.createLinearGradient(0, 30, 0, 0); [[0, '#07061a'], [.5, '#120d33'], [.8, '#241a55'], [1, '#3a2a70']].forEach(([a, b]) => g.addColorStop(a, b)); x.fillStyle = g; x.fillRect(-37, -14, 74, 46);
    // samanyolu: yumuşak lekeler + yıldız tozu
    const leke = (cx, cy, r, c) => { const q = x.createRadialGradient(cx, cy, 0, cx, cy, r); q.addColorStop(0, c); q.addColorStop(1, c.slice(0, 7) + '00'); x.fillStyle = q; x.fillRect(cx - r, cy - r, r * 2, r * 2); }; for (let i = 0; i < 26; i++) { const u = -30 + i * 2.4; leke(u + r1() * 2, 13 + u * .42 + r1() * 2.4 - 1.2, 3 + r1() * 2.4, ['#5a3a9a30', '#7a3f9828', '#2f5fb028'][i % 3]); }
    for (let i = 0; i < 620; i++) { const bant = i < 300, u = -37 + r1() * 74, v = bant ? 13 + u * .42 + (r1() + r1() - 1) * 4 : 4 + r1() * 28, r = bant ? .025 + r1() * .04 : .035 + r1() ** 3 * .12; x.globalAlpha = .4 + r1() * .6; x.fillStyle = ['#ffffff', '#cfe0ff', '#ffe6c4'][r1() * 3 | 0]; x.beginPath(); x.arc(u, v, r, 0, 7); x.fill(); } x.globalAlpha = 1;
    for (const [a, b, s] of [[6.6, 18.6, .5], [-6.8, 9.4, .4], [3.2, 10.6, .34], [14, 9.8, .5], [-18, 12.6, .45], [23, 7.6, .4]]) { x.fillStyle = '#ffffff'; x.beginPath(); for (let i = 0; i < 8; i++) { const q = i * PI / 4, r = i % 2 ? s * .18 : s; x.lineTo(a + cos(q) * r, b + sin(q) * r); } x.fill(); }
    // halkalı gezegen
    x.save(); x.translate(4.9, 14.3); x.rotate(.4); x.lineWidth = .16; x.strokeStyle = '#ffb68a'; x.beginPath(); x.ellipse(0, 0, 1.75, .45, 0, 0, 7); x.stroke(); x.fillStyle = '#e0608a'; x.beginPath(); x.arc(0, 0, .95, 0, 7); x.fill(); x.save(); x.clip(); x.fillStyle = '#ff8f9a'; x.fillRect(-1, .1, 2, .3); x.fillRect(-1, .6, 2, .2); x.fillStyle = '#8a3a7a80'; x.beginPath(); x.arc(-.5, -.35, 1.05, 0, 7); x.arc(.3, .15, .95, 0, 7, true); x.fill(); x.restore(); x.strokeStyle = '#ffd0a0'; x.beginPath(); x.ellipse(0, 0, 1.75, .45, 0, PI, TAU); x.stroke(); x.restore();
    // uzak tepeler
    const tepe = (taban, boy, c, c2, k, faz) => { const f = u => taban + boy * (.5 + .28 * sin(u * k + faz) + .22 * sin(u * k * 2.3 + faz * 3)); for (const [r, dy] of [[c2, 0], [c, -.28]]) { x.fillStyle = r; x.beginPath(); x.moveTo(-37, -14); for (let u = -37; u <= 37; u += .4) x.lineTo(u, f(u) + dy); x.lineTo(37, -14); x.fill(); } }; tepe(2.4, 3.6, '#4b4080', '#7a6cb8', .33, 1); const yg = x.createLinearGradient(0, 2.6, 0, 0); yg.addColorStop(0, '#6a5fa0'); yg.addColorStop(1, '#8f86c0'); tepe(.4, 3, yg, '#a79ad8', .24, 4);
  });
  S.zemin(x => {
    x.fillStyle = '#a9a3cc'; x.fillRect(-16, -8, 32, 17); for (let i = 0; i < 50; i++) { x.fillStyle = r1() < .5 ? '#b6b0d8' : '#9c95c2'; x.beginPath(); x.ellipse(-16 + r1() * 32, -7.5 + r1() * 16, .8 + r1() * 2.2, .3 + r1() * .5, 0, 0, 7); x.fill(); }
    const krater = (a, b, r) => { x.fillStyle = '#d3cdee'; x.beginPath(); x.ellipse(a, b, r * 1.16, r * .9, 0, 0, 7); x.fill(); x.fillStyle = '#7a72a8'; x.beginPath(); x.ellipse(a, b, r, r * .74, 0, 0, 7); x.fill(); x.fillStyle = '#928ac0'; x.beginPath(); x.ellipse(a - r * .1, b + r * .14, r * .84, r * .56, 0, 0, 7); x.fill(); }; for (const [a, b, r] of [[-3.1, -6, .8], [2.6, -5.8, .5], [-8.8, 0, 1.2], [9.2, -2, .9], [-12.6, 5, 1.5], [12.6, 4.2, 1.4], [7.4, 6.9, .7], [-6.8, -5.9, .6], [-6.6, 7.4, .6], [13, -6, .9], [3.9, .1, .35], [-3.6, 5.4, .4]]) krater(a, b, r);
    x.fillStyle = '#4a7fe0'; x.beginPath(); x.arc(0, 2.42, 2.65, 0, 7); x.fill(); x.fillStyle = '#ffe27a'; x.beginPath(); x.arc(-.1, 2.42, 1.75, 0, 7); x.fill(); x.fillStyle = '#4a7fe0'; x.beginPath(); x.arc(.75, 2.2, 1.45, 0, 7); x.fill(); x.strokeStyle = '#ffffff'; x.lineWidth = .19; x.beginPath(); x.arc(0, 2.42, 5.15, 0, 7); x.moveTo(-16, -4.3); x.lineTo(16, -4.3); x.moveTo(0, -4.3); x.lineTo(0, -2.73); x.moveTo(2.65, 2.42); x.arc(0, 2.42, 2.65, 0, 7); x.stroke();
    x.fillStyle = '#857db4'; for (let i = 0; i < 44; i++) for (const v of [-.35, .35]) { const u = -16 + i * .4; x.fillRect(u, -6.6 + sin(u * .4) * .4 + v, .22, .24); } // araç izi
    for (let i = 0; i < 1500; i++) { x.fillStyle = r1() < .5 ? '#ffffff20' : '#4a407820'; x.fillRect(-16 + r1() * 32, -7.5 + r1() * 16, .04 + r1() * .08, .04 + r1() * .05); }
  }, 0x8a82b4, 0x5d5488);
  // dünya: yavaşça döner, dikeyde ve yatayda ayrı yerde durur
  const kt = doku(1024, 512, (x, w, h) => { x.fillStyle = '#2f86e0'; x.fillRect(0, 0, w, h); const r = tohumlu(17), obek = (cx, cy, s, c, n = 12) => { x.fillStyle = c; for (const o of [-w, 0, w]) { x.beginPath(); const q = tohumlu(cx * 7 + cy | 0); for (let i = 0; i < n; i++) { const a = q() * TAU, d = q() * s, rr = s * (.3 + q() * .35); x.moveTo(cx + o + cos(a) * d * 1.3 + rr, cy + sin(a) * d); x.arc(cx + o + cos(a) * d * 1.3, cy + sin(a) * d, rr, 0, 7); } x.fill(); } };
    for (const [a, b, s] of [[150, 170, 70], [230, 330, 58], [520, 190, 66], [560, 330, 72], [740, 160, 88], [900, 350, 46]]) { obek(a, b, s * 1.12, '#58b8f0'); obek(a, b, s, '#3fae62'); obek(a + 10, b - 8, s * .55, '#8ccc5a', 7); } x.fillStyle = '#ffffff'; x.fillRect(0, 0, w, 34); x.fillRect(0, h - 40, w, 40); for (let i = 0; i < 24; i++) { x.beginPath(); x.ellipse(r() * w, 30 + r() * 10, 50, 16, 0, 0, 7); x.fill(); }
    x.fillStyle = '#ffffffe0'; for (let i = 0; i < 22; i++) { const a = r() * w, b = 70 + r() * (h - 150), l = 34 + r() * 60; for (const o of [-w, 0, w]) { x.beginPath(); x.ellipse(a + o, b, l, 8, 0, 0, 7); x.ellipse(a + o + l * .4, b + 11, l * .7, 7, 0, 0, 7); x.fill(); } } });
  const dunya = new T.Group(), top = new T.Mesh(kure(1, 40, 28), toon(0xffffff, {map: kt, fog: false, rim: 0xa8e4ff, rimAmt: .55})), hr = new T.Mesh(new T.PlaneGeometry(3.5, 3.5), duz({transparent: true, color: 0x6fc0ff, map: doku(256, 256, x => { const g = x.createRadialGradient(128, 128, 60, 128, 128, 128); g.addColorStop(0, '#ffffffb0'); g.addColorStop(.12, '#ffffff80'); g.addColorStop(.45, '#ffffff28'); g.addColorStop(1, '#ffffff00'); x.fillStyle = g; x.fillRect(0, 0, 256, 256); })})); hr.position.z = -1.1; top.rotation.z = -.4; outline(top, 4); dunya.add(hr, top); S.tak(dunya);
  S.boyutla.push(a => { if (a < 1) { dunya.position.set(-3, 14.6, -36); dunya.scale.setScalar(3.5); } else { dunya.position.set(-11.5, 8.8, -36); dunya.scale.setScalar(3.4); } }); S.canli.push(t => { top.rotation.y = t * .06 + 2.2; });
  // ay yüzeyi: krater halkaları, kayalar, üs, iniş aracı
  const e = yigin(), kaya = (x, z, s, c = 0x8f87ba) => { const g = new T.IcosahedronGeometry(1, 1), a = g.attributes.position; for (let i = 0; i < a.count; i++) { const X = a.getX(i), Y = a.getY(i), Z = a.getZ(i), k = .86 + .2 * sin(X * 5 + x) * cos(Z * 4 + z) + .1 * sin(Y * 7); a.setXYZ(i, X * k, Y * k, Z * k); } g.computeVertexNormals(); e.ekle(g, c, [x, s * .3, z], [0, x * 3, 0], [s * 1.2, s * .8, s], 0x6a6198); };
  for (const [x, z, s] of [[-3.9, -8.3, .75], [-4.7, -8, .42], [4.4, -8.6, .9], [3.5, -8.1, .4], [-9.6, -9, 1.3], [8.4, -8, .55], [14.4, -9, 1.2], [-15, -8.4, 1], [.3, -9.4, .5]]) kaya(x, z, s);
  for (const [x, z, r] of [[-2, -13.5, 2.4], [8, -15, 3], [-15, -15, 3.4]]) e.ekle(new T.TorusGeometry(r, .5, 7, 26), 0xb7b0dc, [x, -.1, z], [PI / 2, 0, 0], [1, .8, 1.1], 0x7d75aa);
  // kubbe üs
  e.ekle(new T.SphereGeometry(2.3, 22, 10, 0, TAU, 0, PI / 2), 0xf2efff, [10.6, 0, -11.5], [0, 0, 0], 1, 0xbfb8e4).ekle(silindir(2.45, 2.5, .4, 22), 0xff7a4a, [10.6, .2, -11.5]).ekle(silindir(.75, .75, 1.6, 14), 0xf2efff, [8.3, .7, -10.4], [PI / 2, 0, -.9]).ekle(silindir(.55, .55, .1, 14), 0x3b2f78, [7.7, .75, -9.75], [PI / 2, 0, -.65]); e.ekle(silindir(.05, .05, 1.6, 6), 0xd9d6f0, [11.6, 2.8, -11.5]).ekle(new T.SphereGeometry(.55, 14, 6, 0, TAU, 0, 1.1), 0xd9d6f0, [11.6, 3.7, -11.4], [2.2, 0, .5]);
  // iniş aracı: dikey ekranda sahanın arkasında görünür
  { const X = 1.5, Z = -10.6; e.ekle(silindir(.95, 1.15, .7, 8), 0xffc44d, [X, 1.35, Z], [0, .39, 0], 1, 0xd98a3a).ekle(silindir(.62, .9, .95, 8), 0xe6e2fa, [X, 2.15, Z], [0, .39, 0]).ekle(kure(.3, 12, 8), 0x3b2f78, [X, 2.2, Z + .62], [0, 0, 0], [1, 1, .5]).ekle(new T.ConeGeometry(.42, .5, 12, 1), 0x6a6198, [X, .85, Z]).ekle(silindir(.03, .03, 1, 5), 0xd9d6f0, [X + .3, 3, Z]); for (let i = 0; i < 4; i++) { const a = i * PI / 2 + PI / 4, c = cos(a), s = sin(a); e.ekle(silindir(.06, .06, 1.7, 6), 0xd9d6f0, [X + c * 1.35, .75, Z + s * 1.35], [s * .62, 0, -c * -.62]).ekle(silindir(.26, .3, .12, 10), 0xffc44d, [X + c * 1.75, .08, Z + s * 1.75]); } }
  // kıpırtısız bayrak (rüzgar yok)
  e.ekle(silindir(.05, .05, 3.4, 6), 0xf2efff, [-2.5, 1.7, -8.2]).ekle(kutu(1.5, .48, .05), 0xffc44d, [-1.72, 3.09, -8.2]).ekle(kutu(1.5, .48, .05), 0x22a6a1, [-1.72, 2.61, -8.2]); S.dekor(e, 3.5);
  const ik = new T.InstancedMesh(kure(.12, 8, 6), duz({color: 0xffe27a}), 9); [[8.95, 1.3, -9.2], [10, 1.5, -9.7], [11.3, 1.45, -9.7], [12.2, .9, -10], [1.5, 1.36, -9.55], [.85, 1.36, -9.78], [2.15, 1.36, -9.78], [1.8, 3.5, -10.6], [11.75, 3.95, -11]].forEach((p, i) => ik.setMatrixAt(i, M4.makeTranslation(...p))); S.tak(ik); S.canli.push(t => ik.material.color.set(t % 2 < 1.1 ? 0xffe27a : 0xff9a4a));
  // süzülen toz ve parıldayan yıldızlar
  const TZ = 34, tz = new T.InstancedMesh(new T.IcosahedronGeometry(.042, 0), duz({color: 0xa79fd6}), TZ), to = Array.from({length: TZ}, () => [r1() * 22 - 11, r1() * 6, -3 - r1() * 4, r1() * TAU, .5 + r1()]); tz.frustumCulled = false; S.tak(tz);
  const YN = 14, yz = new T.InstancedMesh(new T.OctahedronGeometry(.17, 0), duz({color: 0xffffff}), YN), yo = Array.from({length: YN}, (_, i) => [i < 7 ? r1() * 15 - 7.5 : r1() * 50 - 25, i < 7 ? 10 + r1() * 12 : 7 + r1() * 7, r1() * TAU]); yz.frustumCulled = false; S.tak(yz);
  const kay = new T.Mesh(yigin().ekle(new T.ConeGeometry(.09, 3.4, 6), 0x8f9cff, [0, 0, 0], [0, 0, PI / 2]).ekle(kure(.13, 8, 6), 0xffffff, [1.7, 0, 0]).geo(), duz({vertexColors: true})); kay.rotation.z = -.42; S.tak(kay); // kayan yıldız, 9 sn'de bir
  S.canli.push(t => { to.forEach(([x, y, z, f, h], i) => { const v = (y + t * .12 * h) % 6.4; tz.setMatrixAt(i, M4.makeScale(1, 1, 1).multiplyScalar(min(1, v * 2, (6.4 - v) * 2)).setPosition(x + sin(t * .3 * h + f) * .8, v + .15, z)); }); tz.instanceMatrix.needsUpdate = true;
    yo.forEach(([x, y, f], i) => { const s = max(.05, sin(t * 1.3 + f)) ** 2; yz.setMatrixAt(i, M4.makeScale(s * .7, s * 1.3, .1).setPosition(x, y, -39)); }); yz.instanceMatrix.needsUpdate = true;
    const u = t % 9 / .9; kay.visible = u < 1; if (kay.visible) { const n = Math.floor(t / 9) % 3; kay.position.set(-9 + n * 3 + u * 15, 21 - n * 3 - u * 6.7, -38); } });
  return S;
}};

/* ================= Havadaki ödüller ================= */
const ortak = {}; // tür başına bir kez kurulur
function odulModel(tur) {
  if (ortak[tur]) return ortak[tur]; const ince = []; let y = yigin(), renk; // ince: kontur almayan küçük parçalar
  if (tur == 'saat') { renk = '#7ff0e4'; y.ekle(silindir(.33, .33, .17, 26), 0x22a6a1, [0, 0, 0], [PI / 2, 0, 0]).ekle(silindir(.255, .255, .02, 26), 0xfff3dc, [0, 0, .09], [PI / 2, 0, 0]).ekle(silindir(.255, .255, .02, 26), 0xfff3dc, [0, 0, -.09], [PI / 2, 0, 0]);
    for (const s of [-1, 1]) y.ekle(new T.SphereGeometry(.12, 12, 6, 0, TAU, 0, PI / 2), 0xff5a36, [s * .22, .29, 0], [0, 0, -s * .62]).ekle(silindir(.035, .05, .16, 7), 0x22a6a1, [s * .2, -.33, 0], [0, 0, s * .5]), ince.push([kutu(.05, .19, .02), INK, [0, .07, s * .115]], [kutu(.15, .05, .02), INK, [s * .055, -.01, s * .115]]); y.ekle(silindir(.05, .05, .1, 8), 0xff5a36, [0, .38, 0]); }
  else if (tur == 'ikiKat') { renk = '#ff8ad0'; y.ekle(silindir(.37, .37, .15, 28), 0xe0458f, [0, 0, 0], [PI / 2, 0, 0]).ekle(new T.TorusGeometry(.35, .06, 8, 28), 0xffc93c); // iki yüzünde kabartma "2×"
    const iki = []; for (let i = 0; i <= 9; i++) { const a = PI * .95 - i / 9 * PI * 1.18; iki.push([cos(a) * .1, .08 + sin(a) * .1]); } iki.push([-.1, -.18], [.11, -.18]);
    const cizgi = (p, yuz, dx) => { for (let i = 1; i < p.length; i++) { const [a, b] = p[i - 1], [c, d] = p[i], l = hypot(c - a, d - b); ince.push([kutu(l + .05, .075, .05), 0xfff3dc, [((a + c) / 2 + dx) * yuz, (b + d) / 2, .09 * yuz], [0, yuz < 0 ? PI : 0, (yuz < 0 ? -1 : 1) * Math.atan2(d - b, c - a)]]); } }; for (const s of [1, -1]) { cizgi(iki, s, -.12); cizgi([[-.07, -.11], [.07, .03]], s, .15); cizgi([[-.07, .03], [.07, -.11]], s, .15); } }
  else { renk = '#ffd84d'; const s = new T.Shape(); for (let i = 0; i < 10; i++) { const a = i * PI / 5 + PI / 2, r = i % 2 ? .19 : .36; i ? s.lineTo(cos(a) * r, sin(a) * r) : s.moveTo(cos(a) * r, sin(a) * r); } const g = new T.ExtrudeGeometry(s, {depth: .1, bevelEnabled: true, bevelThickness: .06, bevelSize: .06, bevelSegments: 2}); g.translate(0, 0, -.05); y.ekle(g, 0xffd23c, [0, 0, 0], [0, 0, 0], 1, 0xff9f2c); }
  const govde = y.geo(); for (const p of ince) y.ekle(...p); const geo = y.geo(), m = new T.Mesh(govde, toon(0xffffff, {vertexColors: true, rim: 0xfff3dc, rimAmt: .5, emissive: 0x2a1408})); const k = outline(m, 4.5, true); return ortak[tur] = {geo, mat: m.material, kGeo: k.geometry, kMat: k.material, renk};
}
let odulNo = 0;
export function createOdul(tur) {
  const o = odulModel(tur), g = new T.Group(), ic = new T.Group(), a = new T.Mesh(o.geo, o.mat), k = new T.Mesh(o.kGeo, o.kMat); k.name = 'ink'; k.raycast = () => {}; a.castShadow = true; ic.add(a, k); g.add(ic); let t = odulNo++ * 1.7;
  return {tur, g, renk: o.renk, her(dt) { t += dt; ic.position.y = sin(t * 2.2) * .09; ic.rotation.y = sin(t * 1.6) * .75; ic.rotation.z = sin(t * 1.3) * .08; if (tur == 'saat') ic.rotation.z += t % 2.4 < .45 ? sin(t * 42) * .13 : 0; ic.scale.setScalar(1 + sin(t * 4.4) * .03); }};
}

/* ================= SİMGELER ================= */
const svg = (ic, dolu) => `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" ${dolu ? 'fill="currentColor" stroke="currentColor" stroke-width="1.6"' : 'fill="none" stroke="currentColor" stroke-width="2.6"'} stroke-linecap="round" stroke-linejoin="round">${ic}</svg>`;
const HOP = '<path d="M4 9.500v5h3.500L12 19V5L7.500 9.500z" fill="currentColor"/>', TELEFON = '<rect x="8" y="3.500" width="8" height="17" rx="2"/><path d="M11.500 17.200h1"/>';
export const SIMGE = {
  yildiz: svg('<path d="M12 2.800l2.800 5.900 6.400.8-4.700 4.500 1.200 6.400L12 17.200l-5.700 3.200 1.200-6.400L2.800 9.500l6.400-.8z"/>', 1),
  saat: svg('<circle cx="12" cy="13" r="8"/><path d="M12 8.500V13l3 2M9.500 2.500h5"/>'),
  saha: svg('<rect x="2.500" y="5" width="19" height="14" rx="2"/><path d="M12 5v14M2.500 9.500h2.500a2.500 2.500 0 0 1 0 5H2.500M21.500 9.500H19a2.500 2.500 0 0 0 0 5h2.500"/>'),
  gorev: svg('<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4.300"/><circle cx="12" cy="12" r=".6" fill="currentColor"/>'),
  sesAcik: svg(HOP + '<path d="M15.500 9a4.200 4.200 0 0 1 0 6M18.300 6.500a8 8 0 0 1 0 11"/>'),
  sesKapali: svg(HOP + '<path d="M16 9.500l5 5M21 9.500l-5 5"/>'),
  titresim: svg(TELEFON + '<path d="M4.500 8.500v7M1.500 10.500v3M19.500 8.500v7M22.500 10.500v3"/>'),
  titresimKapali: svg(TELEFON + '<path d="M3 3l18 18"/>'),
  ev: svg('<path d="M3 11.500L12 4l9 7.500"/><path d="M5.500 10v10h13V10"/><path d="M12 20v-5"/>'),
  kilit: svg('<rect x="5" y="11" width="14" height="10" rx="2.500" fill="currentColor"/><path d="M8 11V7.500a4 4 0 0 1 8 0V11"/>'),
  ayar: svg('<circle cx="12" cy="12" r="3.200"/><path d="M10.300 2.800h3.400l.6 2.700 1.900 1.100 2.600-.9 1.700 2.900-2 1.900v2.200l2 1.900-1.700 2.900-2.600-.9-1.900 1.100-.6 2.700h-3.400l-.6-2.700-1.900-1.100-2.600.9-1.700-2.900 2-1.900v-2.200l-2-1.900 1.700-2.900 2.600.9 1.900-1.100z"/>'),
  sol: svg('<path d="M15 4.500L7.500 12l7.500 7.500"/>'), sag: svg('<path d="M9 4.500l7.500 7.500L9 19.500"/>'),
  oyna: svg('<path d="M7 4.500v15L19.500 12z"/>', 1), dur: svg('<path d="M8 5v14M16 5v14" stroke-width="4.500"/>'),
  serbest: svg('<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3v18M5.800 5.500c3 3.600 3 9.400 0 13M18.200 5.500c-3 3.600-3 9.400 0 13"/>')};
