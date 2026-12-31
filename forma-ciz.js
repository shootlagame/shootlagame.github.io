/* Formanın çizimi: karakterin kendi gövdesine renk, desen, ad ve numara; top, file, küçük resimler.

   giydir(K, takım)          K: createKarakter'in döndürdüğü nesne. İlk çağrıda malzemesini kendine özel yapar, sonrakiler yalnız
                             yeniden boyar (yaklaşık 1-3 ms). Takım değişince yeniden çağırın. Her oyuncu kendi takımını giyebilir.
                             K.dispose() aynı kalır: malzeme ve doku havuza döner, yeni karakterde yeniden derleme olmaz.
   pazubant(K, resim, renk)  üst kola rütbe arması. resim: canvas / img / ImageBitmap (kare, saydam olabilir), null kaldırır. renk: bant rengi
   isimlik                   ad yazılıysa oyunda ayağın altında küçük tabela; ana sayfada (vitrin) gizlenir. K.forma.isim = false kapatır
   topBoya(malzemeler, id)   sahne.js'teki topM'nin dokusunu değiştirir (yeniden derleme yok)
   topKontur(id, koyuSaha)   topun kontur rengi: koyu sahada koyu top kaybolmasın
   fileBoya(malzeme, id)     çember filesinin dokusunu değiştirir
   desenResim / topResim / fileResim / kuyrukResim / kutlamaResim (id, ...) -> canvas   dükkan resimleri

   Göğüste yalnız numara durur. Sırtta gerçek formadaki gibi üstte hafif kavisli ad, altında büyük numara (sirtYaz).
   Sırt yazısı ayrı bir maskedir (kırmızı: harfin içi, yeşil: kenarı) ve gövdeye düz izdüşümle basılır: arkadan bakınca harf eğilmez.
   Yazının sığacağı yeri her karakterin kendi gövdesinden sirtOlc ölçer; yeni karakterde elle ayar gerekmez.
   Yazı hiç ters dönmez: gövde aynalanınca dokunun yatay yönü de çevrilir.
   Karakter eklerseniz ya da rengini değiştirirseniz BOLGE ve OZ tablolarını güncelleyin; bolgeSay(K) boş bölgeyi gösterir. */
import {T, toon} from './toon.js';
import {RENK, DESEN, TOP, KUYRUK, FILE, KUTLAMA, takimTemizle, css, karistir, ayir, yaziRengi, parlaklik, uzaklik} from './forma.js';
const {PI, sin, cos, abs, min, max, atan2, hypot} = Math;

/* ================= hangi köşe hangi parça =================
   1 forma (desen ve yazı burada)  2 şerit  3 şort  4 ayakkabı  5 bant  6 forma renginde düz parça  7 sırtında yazı taşıyan şerit (Nine'nin hırkası)
   satır: [bölge, kemik, köşe rengi, en az y, en çok y] (y: kemiğin kendi uzayı) */
const kisi = (f, s) => [[1, /^gov/, f], [3, /^(gov|but)/, s], [4, /^ay/, 0xfff3dc], [5, /^bas/, 0xfff3dc]];
const BOLGE = {
  yedi: kisi(0xffc44d, 0x7a3f98), mavi: kisi(0x4f97ea, 0x2f3f8f), pembe: kisi(0xff6f8f, 0x8f2f52),
  kule: [[1, /^gov/, 0x35b56a], [2, /^gov/, 0xff8a3c], [2, /^gov/, 0xfff3dc, .3, 1], [3, /^(gov|but)/, 0xfff3dc], [4, /^ay/, 0xff8a3c], [5, /^alt/, 0xff8a3c], [6, /^bal/, 0x35b56a]],
  firtina: [[1, /^gov/, 0xe8394a], [2, /^gov/, 0xffd23f], [3, /^(gov|but)/, 0x2b3380], [4, /^ay/, 0xffd23f], [5, /^(bas|k\d)/, 0xe8394a], [5, /^alt/, 0xffd23f]],
  keskin: [[1, /^gov/, 0x18b9b4], [2, /^gov/, 0xffd23f], [3, /^(gov|but)/, 0x2f2a6b], [4, /^ay/, 0xffffff], [5, /^bas/, 0xffd23f], [5, /^(alt|ust)/, 0xffffff], [6, /^bal/, 0x18b9b4]],
  nine: [[1, /^gov/, 0xfff3dc], [7, /^gov/, 0x9a78d8], [2, /^(ust|alt)/, 0x9a78d8], [3, /^(etek|but)/, 0xb8324f], [4, /^ay/, 0xe8647c], [5, /^bas/, 0xffc93c], [5, /^bas/, 0xb8324f]],
  robo: [[1, /^gov/, 0xe6ecf7], [1, /^gov/, 0x4a4478, -.25, .21], [3, /^gov/, 0x4a4478, -.6, -.27], [3, /^but/, 0x4a4478], [2, /^(el|ust|alt)/, 0xff8a3c], [4, /^ay/, 0xff8a3c], [5, /^bas/, 0xff8a3c], [5, /^k2/, 0xf0384a]],
  dino: [[1, /^gov/, 0x7446d6], [3, /^(gov|but)/, 0x3f2a94], [4, /^ay/, 0x86cc3c], [2, /^(gov|bas|ust|alt|el|bal|k\d)/, 0x86cc3c], [5, /^(gov|bas|k\d|alt)/, 0xff9a2c]],
  zuzu: [[1, /^gov/, 0xff5f9d], [2, /^(gov|etek)/, 0x7dfff0], [3, /^(gov|but)/, 0x3a3aa0], [4, /^ay/, 0xffe04a], [5, /^k[12]/, 0x7dfff0]],
  maske: [[1, /^gov/, 0x2456d8], [2, /^(gov|k\d)/, 0xe2304a], [3, /^(gov|but)/, 0x241a5c], [4, /^(ay|bal)/, 0xffc93c], [5, /^bas/, 0xe2304a]],
  iri: [[1, /^gov/, 0x2f7f93], [2, /^gov/, 0xf0b43c, .4, 1], [3, /^(gov|but)/, 0xf0b43c], [4, /^ay/, 0x5a2a4c], [5, /^alt/, 0xfff3dc]],
  yay: [[1, /^gov/, 0xffe04a], [3, /^(gov|but)/, 0x3a9b52], [4, /^ay/, 0xff5a7a], [5, /^bas/, 0xff5a7a]],
};
/* karakterin kendi renkleri: "Kendi rengi" düğmesi ve yazı karşıtlığı. z: yazının altındaki renk, y: kendi yazı rengi, kose: köşeli gövde, bant ve şort: düğme adları */
export const OZ = {
  yedi: {f: 0xffc44d, f2: 0x7a3f98, s: 0x7a3f98, a: 0xfff3dc, b: 0xfff3dc, no: 7}, mavi: {f: 0x4f97ea, f2: 0xfff3dc, s: 0x2f3f8f, a: 0xfff3dc, b: 0xfff3dc, no: 13}, pembe: {f: 0xff6f8f, f2: 0xfff3dc, s: 0x8f2f52, a: 0xfff3dc, b: 0xfff3dc, no: 4},
  kule: {f: 0x35b56a, f2: 0xff8a3c, s: 0xfff3dc, a: 0xff8a3c, b: 0xff8a3c, no: 22, bant: 'bileklik'}, firtina: {f: 0xe8394a, f2: 0xffd23f, s: 0x2b3380, a: 0xffd23f, b: 0xe8394a, no: 3},
  keskin: {f: 0x18b9b4, f2: 0xffd23f, s: 0x2f2a6b, a: 0xffffff, b: 0xffffff, no: 10, bant: 'kolluk'}, nine: {f: 0xfff3dc, f2: 0x9a78d8, s: 0xb8324f, a: 0xe8647c, b: 0xffc93c, no: 65, y: 0xb8324f, bant: 'gozluk', sort: 'etek', serit: 'hirka', sirt: 1},
  robo: {f: 0xe6ecf7, f2: 0xff8a3c, s: 0x4a4478, a: 0xff8a3c, b: 0xf0384a, no: '01', y: 0x6ff5ec, z: 0x4a4478, kose: 1, bant: 'miknatis', serit: 'eklem'},
  dino: {f: 0x7446d6, f2: 0x86cc3c, s: 0x3f2a94, a: 0x86cc3c, b: 0xff9a2c, no: 8, bant: 'diken', serit: 'tulum'}, zuzu: {f: 0xff5f9d, f2: 0x7dfff0, s: 0x3a3aa0, a: 0xffe04a, b: 0x7dfff0, no: 51, bant: 'anten', serit: 'halka'},
  maske: {f: 0x2456d8, f2: 0xe2304a, s: 0x241a5c, a: 0xffc93c, b: 0xe2304a, no: 99, bant: 'maske', serit: 'pelerin'},
  iri: {f: 0x2f7f93, f2: 0xf0b43c, s: 0xf0b43c, a: 0x5a2a4c, b: 0xfff3dc, no: 50}, yay: {f: 0xffe04a, f2: 0x3a9b52, s: 0x3a9b52, a: 0xff5a7a, b: 0xff5a7a, no: 1, y: 0x3a2560},
};
const sirali = ['f2', 's', 'a', 'b'], renkNo = (t, oz, k) => t[k] ? RENK[t[k]].hex : oz[k];

const _c = new T.Color();
/** Köşelere parça numarası yazar (karakter başına bir kez) ve formanın kutusunu ölçer */
function bolgele(K) {
  const g = K.govde.geometry; if (g.userData.kutu) return g.userData.kutu;
  const R = (BOLGE[K.id] || []).map(([b, k, r, y0 = -9, y1 = 9]) => { _c.set(r); return {b, k, r: _c.r, g: _c.g, m: _c.b, y0, y1}; }), P = g.attributes.position.array, C = g.attributes.color.array, S = g.attributes.skinIndex.array, D = g.attributes.ozel?.array, n = P.length / 3;
  const ad = K.govde.skeleton.bones.map(b => b.name), o = new Uint8Array(n), say = [0, 0, 0, 0, 0, 0, 0, 0], q = {rx: .01, rz: .01, y0: 9, y1: -9, kol: .06, say};
  for (let i = 0; i < n; i++) { const k = ad[S[i * 4]], y = P[i * 3 + 1];
    if (/^ust/.test(k) && y > -.3 && y < .51) q.kol = max(q.kol, hypot(P[i * 3], P[i * 3 + 2])); if (D && D[i * 2 + 1] > .9) continue;
    for (const r of R) if (abs(C[i * 3] - r.r) + abs(C[i * 3 + 1] - r.g) + abs(C[i * 3 + 2] - r.m) < .004 && y >= r.y0 && y <= r.y1 && r.k.test(k)) { o[i] = r.b; say[r.b]++; if (r.b == 1) { q.rx = max(q.rx, abs(P[i * 3])); q.rz = max(q.rz, abs(P[i * 3 + 2])); q.y0 = min(q.y0, y); q.y1 = max(q.y1, y); } break; } }
  g.setAttribute('bolge', new T.BufferAttribute(o, 1)); q.sirt = sirtOlc(K, o); return g.userData.kutu = q;
}
/** Sırtın arkadan görünen forma parçası: gövde, etek, baş ve saç küçük bir derinlik haritasına çizilir (karakter başına bir kez, 1-2 ms).
    Dönen: {en: yarım genişlik, alt, ust, yer(y) -> o yükseklikte ortadan iki yana açık yarım genişlik}; hepsi gövde kemiğinin uzayında */
const SN = 56;
function sirtOlc(K, bolge) {
  const g = K.govde.geometry, P = g.attributes.position.array, S = g.attributes.skinIndex.array, I = g.index.array, O = K.olcu, ad = K.govde.skeleton.bones.map(b => b.name), kay = {gov: [0, 0], etek: [0, -.02 - O.govY], bas: [O.basX, O.basY - O.govY]};
  let en = .05, y0 = 9, y1 = -9; for (let i = 0; i < bolge.length; i++) if ((bolge[i] == 1 || bolge[i] == 7) && P[i * 3 + 2] < 0) { en = max(en, abs(P[i * 3])); y0 = min(y0, P[i * 3 + 1]); y1 = max(y1, P[i * 3 + 1]); }
  const der = new Float32Array(SN * SN).fill(9), iz = new Uint8Array(SN * SN), px = 2 * en / SN, py = (y1 - y0) / SN;
  for (let i = 0; i < I.length; i += 3) { const a = I[i], b = I[i + 1], c = I[i + 2], k = kay[ad[S[a * 4]]]; if (!k) continue;
    const ax = P[a * 3] + k[0], ay = P[a * 3 + 1] + k[1], bx = P[b * 3] + k[0], by = P[b * 3 + 1] + k[1], cx = P[c * 3] + k[0], cy = P[c * 3 + 1] + k[1], alan = (bx - ax) * (cy - ay) - (cx - ax) * (by - ay); if (abs(alan) < 1e-9) continue;
    const i0 = max(0, Math.ceil((min(ax, bx, cx) + en) / px - .5)), i1 = min(SN - 1, Math.floor((max(ax, bx, cx) + en) / px - .5)), j0 = max(0, Math.ceil((min(ay, by, cy) - y0) / py - .5)), j1 = min(SN - 1, Math.floor((max(ay, by, cy) - y0) / py - .5)), f = bolge[a] == 1 || bolge[a] == 7 ? 1 : 0;
    for (let j = j0; j <= j1; j++) for (let n = i0; n <= i1; n++) { const x = (n + .5) * px - en, y = (j + .5) * py + y0, u = ((x - ax) * (cy - ay) - (cx - ax) * (y - ay)) / alan, v = ((bx - ax) * (y - ay) - (x - ax) * (by - ay)) / alan; if (u < -1e-4 || v < -1e-4 || u + v > 1.0001) continue;
      const z = P[a * 3 + 2] * (1 - u - v) + P[b * 3 + 2] * u + P[c * 3 + 2] * v, q = j * SN + n; if (z < der[q]) { der[q] = z; iz[q] = f; } } }
  const w = new Float32Array(SN), o = SN / 2; for (let j = 0; j < SN; j++) { let n = 0; while (n < o && iz[j * SN + o + n] && iz[j * SN + o - 1 - n]) n++; w[j] = n * px; }
  let a = SN >> 1, b; while (a > 0 && w[a] < en * .3) a++ >= SN - 1 && (a = 0); b = a; while (a > 0 && w[a - 1] > en * .3) a--; while (b < SN - 1 && w[b + 1] > en * .3) b++;
  return {en, alt: y0 + a * py, ust: y0 + (b + 1) * py, yer: y => w[max(0, min(SN - 1, Math.round((y - y0) / py - .5)))]};
}
/** Bölge başına köşe sayısı [_, forma, şerit, şort, ayakkabı, bant, düz forma]: 1, 3, 4 sıfırsa karakterin rengi değişmiş demektir */
export const bolgeSay = K => bolgele(K).say;

/* ================= malzeme ================= */
const TW = 1024, TH = 512, havuz = [], tuvalDoku = () => { const c = document.createElement('canvas'); c.width = TW; c.height = TH; const d = new T.CanvasTexture(c); d.anisotropy = 4; return [c.getContext('2d'), d]; };
/** Karakter malzemesinin üstüne parça renkleri ve forma dokusu. Bütün takımlar tek program kullanır. */
function malzemeAl(asil) {
  const h = havuz.pop(); if (h) return h;
  const [x, doku] = tuvalDoku(), [xs, sirt] = tuvalDoku(); doku.colorSpace = T.SRGBColorSpace;
  const u = {uB: {value: Array.from({length: 8}, () => new T.Vector4(0, 0, 0, 0))}, uForma: {value: doku}, uKutu: {value: new T.Vector4()}, uYon: {value: 1}, uKose: {value: 0}, uSirt: {value: sirt}, uSK: {value: new T.Vector3(1, 0, 1)}, uSY: {value: new T.Color()}, uSC: {value: new T.Color()}}, m = asil.clone(), once = asil.onBeforeCompile;
  m.onBeforeCompile = s => { once(s); Object.assign(s.uniforms, u);
    s.vertexShader = 'attribute float bolge;uniform vec4 uB[8];varying float vBol,vParlak;varying vec3 vYer;\n' + s.vertexShader.replace('#include <color_vertex>', '#include <color_vertex>\nvec4 bR=uB[int(bolge+.5)];if(bR.a>.5)vColor.rgb=bR.rgb;vBol=bolge;vParlak=step(1.5,bR.a);vYer=position;');
    s.fragmentShader = 'uniform sampler2D uForma,uSirt;uniform vec3 uSK,uSY,uSC;uniform vec4 uKutu;uniform float uYon,uKose;varying float vBol,vParlak;varying vec3 vYer;\n' + s.fragmentShader
      .replace('#include <color_fragment>', `#include <color_fragment>
      float yzi=0.;{vec2 q=vec2(vYer.x/uKutu.x,abs(vYer.z)/uKutu.y);float a=uKose>.5?(vYer.x+sign(vYer.x)*(uKutu.y-abs(vYer.z)))/(uKutu.x+uKutu.y):atan(q.x,q.y+1e-4)*.63662;
      vec2 f=vec2(.5+.5*a,(vYer.y-uKutu.z)*uKutu.w),dx=dFdx(f)*vec2(.5,1.),dy=dFdy(f)*vec2(.5,1.);float arka=step(vYer.z,0.);
      if(vBol>.5&&vBol<1.5||vBol>6.5&&arka>.5){if((uYon<0.)!=(arka>.5))f.x=1.-f.x;vec4 t=textureGrad(uForma,vec2(clamp(f.x,.004,.996)*.5+arka*.5,f.y),dx,dy);diffuseColor.rgb=mix(diffuseColor.rgb,t.rgb,t.a);
        if(arka>.5){vec2 g=vec2(.5-.5*sign(uYon)*vYer.x/uSK.x,(vYer.y-uSK.y)*uSK.z);t=textureGrad(uSirt,clamp(g,.002,.998),dFdx(g),dFdy(g));diffuseColor.rgb=mix(mix(diffuseColor.rgb,uSC,t.g),uSY,t.r);yzi=t.g;}}}`)
      // parlak kumaş: karakter döndükçe kayan iki ışık bandı
      .replace('#include <opaque_fragment>', 'if(vParlak>.5&&yzi<.5){float pq=dot(normal,normalize(vec3(-.35,.62,.7)));float pb=smoothstep(.8,.82,pq)-smoothstep(.9,.92,pq)+.6*(smoothstep(.55,.57,pq)-smoothstep(.62,.64,pq));outgoingLight+=diffuseColor.rgb*pb*.75+pb*.12;}\n#include <opaque_fragment>'); };
  m.customProgramCacheKey = () => 'karakter-forma'; return {m, u, x, doku, xs, sirt, sonSirt: '', sonDoku: ''};
}

/* ================= desenler =================
   Hepsi santimde çizer: w x h, y aşağı. o: {cx, oy, b} numaranın yeri ve boyu; c1 zemin (null: karakterin kendi rengi kalsın), c2 desen, c3 ara ton */
const cokgen = (x, L) => { x.beginPath(); L.forEach(([a, b], i) => i ? x.lineTo(a, b) : x.moveTo(a, b)); x.closePath(); x.fill(); };
const yildizYol = (x, X, Y, r, d = 0) => cokgen(x, Array.from({length: 10}, (_, i) => { const a = i * PI / 5 - PI / 2 + d, k = i % 2 ? r * .46 : r; return [X + cos(a) * k, Y + sin(a) * k]; }));
const DES = {
  duz() {},
  cizgili(x, w, h, o, c1, c2) { x.fillStyle = c2; const a = 15; for (let i = 0; i * a < w; i++) for (const s of [-1, 1]) x.fillRect(o.cx + s * (i + .5) * a - 2.9, 0, 5.8, h); },
  bant(x, w, h, o, c1, c2, c3) { const k = o.b * .56; x.fillStyle = c2; x.fillRect(0, o.oy - k / 2, w, k); x.fillStyle = c3; x.fillRect(0, o.oy - k / 2 - 5, w, 2.6); x.fillRect(0, o.oy + k / 2 + 2.4, w, 2.6); },
  capraz(x, w, h, o, c1, c2, c3) { const k = o.b * .3, e = .75, y0 = o.oy - 46, y1 = o.oy + 46, s = (d, g, c) => { x.fillStyle = c; cokgen(x, [[o.cx - 46 * e + d, y0], [o.cx - 46 * e + d + g, y0], [o.cx + 46 * e + d + g, y1], [o.cx + 46 * e + d, y1]]); }; s(-k, k * 2, c2); s(k + 2.6, 3.4, c3); s(-k - 6, 3.4, c3); for (const m of [-1, 1]) s(m * w / 2 - k / 2, k, c2); },
  damali(x, w, h, o, c1, c2) { const a = 9.5; x.fillStyle = c2; for (let j = -8; j < 9; j++) for (let i = -12; i < 12; i++) if (i + j & 1) x.fillRect(o.cx + i * a, o.oy + (j - .5) * a, a + .2, a + .2); },
  yildizli(x, w, h, o, c1, c2) { x.fillStyle = c2; const a = 15; for (let j = -4; j < 6; j++) for (let i = -7; i < 8; i++) yildizYol(x, o.cx + (i + (j & 1) / 2) * a, o.oy + j * a * .78, 5.2, .2); },
  degrade(x, w, h, o, c1, c2, c3, K) { const n = 6, y0 = o.oy - o.b * .62, y1 = o.oy + o.b * .5; for (let i = 0; i <= n; i++) { x.fillStyle = css(karistir(K.a, K.b, i / n)); const y = i ? y0 + (y1 - y0) * (i - .5) / n : 0; x.fillRect(0, y, w, h - y); } },
  simsek(x, w, h, o, c1, c2, c3) { const k = o.b / 50, cak = (X, s) => { const L = [[4, -34], [-13, 3], [-1.5, 3], [-6, 34], [13, -7], [2, -7], [11, -34]]; for (const [f, d] of [[c3, 2.6], [c2, 0]]) { x.fillStyle = f; cokgen(x, L.map(([a, b]) => [X + (a + d) * k * s * 1.05, o.oy + (b + d) * k * 1.05])); } }; cak(o.cx - 26 * k, 1); cak(o.cx + 26 * k, 1); cak(o.cx - w * .43, 1); cak(o.cx + w * .43, 1); },
  retro(x, w, h, o, c1, c2, c3) { const k = o.b * .15, y = o.oy - o.b * .33; [c2, c3, '#fff3dc', c3, c2].forEach((c, i) => { x.fillStyle = c; x.fillRect(0, y + i * k, w, k + .2); }); x.fillStyle = c2; x.fillRect(0, h - 1000, w, 1000 - h + max(0, o.oy - o.b * .72)); },
  alev(x, w, h, o, c1, c2, c3) { for (const [c, t, f, k] of [[c2, .02, 0, 1], [c3, .34, .5, .7]]) { x.fillStyle = c; x.beginPath(); const y = o.oy + o.b * (t - .02), a = 13.5; x.moveTo(-20, h + 5); for (let i = -9; i < 10; i++) { const X = o.cx + (i + f) * a, u = o.b * (i & 1 ? .5 : .24) * k; x.quadraticCurveTo(X - a * .42, y + o.b * .1, X + a * .12, y - u); x.quadraticCurveTo(X + a * .08, y + o.b * .12, X + a * .5, y + o.b * .16); } x.lineTo(w + 20, h + 5); x.fill(); } },
};
function desenCiz(x, w, h, o, d, a, b, dolu) {
  const c3 = karistir(a, b, .5), ara = d == 'alev' ? karistir(b, uzaklik(b, 0xffd23f) < 60 ? 0xffffff : 0xffd23f, .6) : d == 'retro' ? karistir(b, 0xffd23f, .5) : d == 'simsek' ? karistir(a, 0x1b0f2b, .45) : c3;
  if (dolu) { x.fillStyle = css(a); x.fillRect(0, 0, w, h); } DES[d](x, w, h, o, css(a), css(b), css(ara), {a, b});
}

/* ================= giydirme ================= */
const yazdir = (x, m, X, Y, boy, en, [y, k], kal) => { x.font = `${boy}px Titan`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; const g = x.measureText(m).width, s = min(1, en / g); x.save(); x.translate(X, Y + boy * .05); x.scale(s, 1); if (kal) { x.strokeStyle = css(k); x.lineWidth = kal; x.strokeText(m, 0, 0); } x.fillStyle = css(y); x.fillText(m, 0, 0); x.restore(); };
/** Ad ve numara, maskeye: kırmızı harfin içi, yeşil içi ve kenarı. Yer ve boy sirtOlc'tan; uzun ad önce daralır, sonra küçülür */
function sirtYaz(K, H, ad, m, yazi) {
  const S = bolgele(K).sirt, x = H.xs, B = S.ust - S.alt, W = 2 * S.en, k = 1000, u = H.u; u.uSY.value.set(yazi[0]); u.uSC.value.set(yazi[1]); u.uSK.value.set(S.en, S.alt, 1 / B);
  const is = K.id + '|' + ad + '|' + m; if (H.sonSirt == is) return; H.sonSirt = is;
  x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-over'; x.fillStyle = '#000'; x.fillRect(0, 0, TW, TH); x.setTransform(TW / W / k, 0, 0, TH / B / k, TW / 2, 0); x.textAlign = 'center'; x.textBaseline = 'alphabetic'; x.lineJoin = 'round'; x.globalCompositeOperation = 'lighter';
  const vur = (yaz, kal) => { x.strokeStyle = x.fillStyle = '#0f0'; x.globalCompositeOperation = 'lighten'; x.lineWidth = kal; yaz(1); yaz(0); x.fillStyle = '#ff0'; yaz(0); };
  let ust = .05 * B, oran = .8;
  if (ad) {
    // ad bandı: en geniş oturduğu yükseklik; harf boyu banda, genişlik gövdenin orada açık kalan enine göre
    const HB = B * .33 * k; let boy = HB, sik = 1, yay = 0, gen = 0, ark = 0; ust = B * .115;
    x.font = `${boy}px Titan`; x.letterSpacing = '0px'; const g0 = x.measureText(ad).width + boy * .04 * ad.length, acik = 2 * min(S.yer(S.ust - ust - B * .3), S.yer(S.ust - ust - B * .2)) * .87 * k; sik = min(1.08, acik / g0); if (sik < .74) { boy *= max(.6, sik / .74); sik = acik / (g0 * boy / HB); }
    gen = g0 * boy / HB * sik; ark = gen * .085; yay = gen * gen / (8 * max(1, ark)) + ark / 2; const by = ust * k + HB * .58 + boy * .2, harf = [...ad], ara = boy * .04 * sik;   // by: tepe harfinin taban çizgisi
    x.font = `${boy}px Titan`; const L = harf.map(h => x.measureText(h).width * sik + ara), top = L.reduce((a, b) => a + b, 0);
    vur(cizgi => { let s = -top / 2; harf.forEach((h, i) => { const a = (s + L[i] / 2) / yay; s += L[i]; x.save(); x.translate(sin(a) * yay, by + (1 - cos(a)) * yay); x.rotate(a * .9); x.scale(sik, 1); cizgi ? x.strokeText(h, 0, 0) : x.fillText(h, 0, 0); x.restore(); }); }, boy * .2);
    ust += B * .3 + ark / k; oran = .95;
  }
  const by = (B - ust) * oran * k * 1.02, y = (ust + (B - ust) * .5) * k; x.font = `${by}px Titan`; const o = x.measureText(m), h = o.actualBoundingBoxAscent - o.actualBoundingBoxDescent, s = min(1.05, 2 * S.yer(S.ust - ust - (B - ust) * .55) * .8 * k / o.width);
  vur(cizgi => { x.save(); x.translate(0, y + h / 2); x.scale(s, 1); cizgi ? x.strokeText(m, 0, 0) : x.fillText(m, 0, 0); x.restore(); }, by * .13); H.sirt.needsUpdate = true;
}
function ilkGiyis(K) {
  const H = malzemeAl(K.govde.material), q = bolgele(K), oz = OZ[K.id], F = K.forma = {H, isim: true, tabela: null, arma: null, takim: null};
  H.u.uKutu.value.set(q.rx, q.rz, q.y0, 1 / (q.y1 - q.y0)); H.u.uKose.value = oz.kose || 0; K.govde.material = H.m; K.numara.visible = false; K.govde.onBeforeRender = () => { H.u.uYon.value = Math.sign(K.g.scale.x); };
  const kur = K.kur, at = K.dispose;
  K.kur = e => { kur(e); if (F.tabela) tabelaYer(K); if (F.arma) armaYer(K); };
  K.dispose = () => { at(); havuz.push(H); for (const o of [F.tabela, F.arma, F.arma?.userData.yuz]) if (o) { o.geometry.dispose(); o.material.map.dispose(); o.material.dispose(); } F.tabela = F.arma = null; };
}
export function giydir(K, ham) {
  const oz = OZ[K.id]; if (!oz) return; const t = takimTemizle(ham); if (!K.forma) ilkGiyis(K); const F = K.forma, {u, x, doku} = F.H, q = bolgele(K); F.takim = t;
  const f = renkNo(t, oz, 'f'), f2 = ayir(f, renkNo(t, oz, 'f2')), dolu = !!t.f, B = u.uB.value, koy = (i, ad) => { const r = RENK[ad]; if (r) { _c.set(r.hex); B[i].set(_c.r, _c.g, _c.b, r.parlak ? 2 : 1); } else B[i].set(0, 0, 0, 0); };
  koy(1, t.f); koy(6, t.f); koy(2, t.f2); koy(7, t.f2); koy(3, t.s); koy(4, t.a); koy(5, t.b);
  // doku: sol yarı ön, sağ yarı sırt; santimde çizilir
  const w = (oz.kose ? 2 * (q.rx + q.rz) : PI * q.rx) * 100, h = (q.y1 - q.y0) * 100, no = K.olcu.no, b = no.b * 100, oy = (q.y1 - no.p[1]) * 100, ox = w / 2 + (oz.kose ? no.p[0] * 100 : atan2(no.p[0] / q.rx + .06, no.p[2] / q.rz) * q.rx * 100), m = t.no ?? oz.no;
  const zemin = t.f || t.d != 'duz' ? [f] : [oz.z ?? f]; if (t.d != 'duz' && t.d != 'simsek') zemin.push(f2);
  const kendi = !t.f && t.d == 'duz', yazi = kendi ? [oz.y || 0xfff3dc, oz.y && parlaklik(oz.z ?? f) > .3 ? 0xfff3dc : 0x1b0f2b] : yaziRengi(...zemin), sirtY = oz.sirt ? yaziRengi(t.f2 ? RENK[t.f2].hex : oz.f2) : yaziRengi(...zemin.map(z => z == oz.z ? f : z));
  const is = [K.id, t.f, t.f2, t.d, m].join(); if (F.H.sonDoku != is) { F.H.sonDoku = is; x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, TW, TH);   // ad yazılırken desen yeniden çizilmez
  for (const arka of [0, 1]) {
    x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.beginPath(); x.rect(arka * TW / 2, 0, TW / 2, TH); x.clip(); x.setTransform(TW / 2 / w, 0, 0, TH / h, arka * TW / 2, 0);
    const X = arka ? w / 2 : ox; if (!arka || !oz.sirt) desenCiz(x, w, h, {cx: X, oy, b}, t.d, f, f2, dolu);
    if (!arka) yazdir(x, String(m), X, oy, b * .74, b * 1.02, yazi, b * .1); x.restore();
  }
  doku.needsUpdate = true; } sirtYaz(K, F.H, t.ad, String(m), sirtY); tabelaKur(K, t);
}
/** Sırtını dönen karakterin duruşu (K.durus'a verilir): kollar yanda, adın ve numaranın önünde bir şey yok. top: bir elinde top durur */
export function sirtDurus(K, top = true) {
  const r = bolgele(K).rx, y = K.olcu.kalca; return {L: [r * .98, y + .14, .06], R: top ? [-r - .42, y + .3, .06] : [-r * .98, y + .14, .06], dL: [r * .5 + .26, .04, 0], dR: top ? [-.12, -.2, 0] : [-r * .5 - .26, .04, 0], top: [-r - .62, y + .42, .06], omuz: r * .93};
}
/** Ayak altındaki ad tabelası: her ekranda yaklaşık 20 piksel yüksek */
function tabelaKur(K, t) {
  const F = K.forma; if (!t.ad) { if (F.tabela) { F.tabela.visible = false; F.tabela.userData.ad = ''; } return; }
  if (!F.tabela) { const c = document.createElement('canvas'); c.width = 384; c.height = 72; const d = new T.CanvasTexture(c); d.colorSpace = T.SRGBColorSpace; d.anisotropy = 4; const m = new T.Mesh(new T.PlaneGeometry(384 / 72, 1), new T.MeshBasicMaterial({map: d, transparent: true, depthTest: false, depthWrite: false, fog: false})); m.renderOrder = 5; m.frustumCulled = false; m.userData.c = c; m.onBeforeRender = (r, s, cam) => { F.kam = cam; }; F.tabela = m; K.g.add(m); }
  const c = F.tabela.userData.c, x = c.getContext('2d'); F.tabela.userData.ad = t.ad; x.clearRect(0, 0, 384, 72); x.font = '42px Titan'; const g = min(368, x.measureText(t.ad).width + 40); x.fillStyle = '#1b0f2bd8'; x.beginPath(); x.roundRect(192 - g / 2, 5, g, 62, 31); x.fill(); yazdir(x, t.ad, 192, 36, 42, 330, [0xfff3dc, 0], 0); F.tabela.material.map.needsUpdate = true;
}
const _x = new T.Vector3(), _y = new T.Vector3(), _z = new T.Vector3(), _p = new T.Vector3(), _q = new T.Vector3(), _w = new T.Vector3(), _s = new T.Vector3();
function tabelaYer(K) {
  const F = K.forma, m = F.tabela; m.visible = F.isim && !!m.userData.ad && K.vitrin < .3 && !K.yat; if (!m.visible) return;
  const kam = F.kam, s = kam ? min(1.1, max(.2, 20 * 2 * Math.tan(kam.fov * PI / 360) * kam.position.z / innerHeight)) : .42; m.scale.set(s * K.g.scale.x, s, s); m.position.set(0, -.06 - s * .6, 0); m.rotation.y = -K.g.scale.x * K.g.rotation.y; m.updateMatrixWorld(true);
}
/** Üst kola bant ve arma. Kameraya yakın kolda durur, dönünce kol değiştirir */
export function pazubant(K, resim, renk = '#ffc44d') {
  if (!K.forma) giydir(K, null); const F = K.forma; if (!resim) { if (F.arma) F.arma.visible = F.arma.userData.yuz.visible = false; return; }
  const q = bolgele(K);
  if (!F.arma) { const r = q.kol * 1.16, A = max(.17, q.kol * 1.5), si = new T.CylinderGeometry(r, r, .17, 16, 1, true), di = new T.CircleGeometry(A, 28), uv = si.attributes.uv, uw = di.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, .1, uv.getY(i) * .9 + .05); for (let i = 0; i < uw.count; i++) uw.setX(i, .2 + uw.getX(i) * .8); // solda bandın rengi, sağda arma
    const c = document.createElement('canvas'); c.width = 160; c.height = 128; const d = new T.CanvasTexture(c); d.colorSpace = T.SRGBColorSpace; d.anisotropy = 4; const m = new T.MeshBasicMaterial({map: d, fog: false}); F.arma = new T.Mesh(si, m); F.arma.userData = {c, r: r + .015, yuz: new T.Mesh(di, m)};
    for (const o of [F.arma, F.arma.userData.yuz]) { o.frustumCulled = false; o.matrixAutoUpdate = false; K.g.add(o); } }
  F.arma.visible = F.arma.userData.yuz.visible = true; const c = F.arma.userData.c, x = c.getContext('2d'); x.fillStyle = renk; x.fillRect(0, 0, 160, 128); x.fillStyle = '#1b0f2b'; x.fillRect(0, 0, 32, 20); x.fillRect(0, 108, 32, 20); x.beginPath(); x.arc(96, 64, 64, 0, 7); x.fill(); x.fillStyle = renk; x.beginPath(); x.arc(96, 64, 55, 0, 7); x.fill(); x.drawImage(resim, 48, 16, 96, 96); F.arma.material.map.needsUpdate = true;
}
function armaYer(K) {
  const m = K.forma.arma; if (!m.visible) return; const yn = K.g.scale.x, b = K.kemik[yn > 0 ? 'ustL' : 'ustR']; // kameraya yakın kol
  const koy = (o, k) => { _x.crossVectors(_y, _z); _x.x *= yn; o.matrix.makeBasis(_x, _q.copy(_y).multiply(_s.set(yn, 1, 1)), _w.copy(_z).multiply(_s)).setPosition(k); o.updateMatrixWorld(true); };
  _y.set(0, 1, 0).applyQuaternion(b.quaternion); _p.copy(_y).multiplyScalar(-.14 * b.scale.y).add(b.position); _y.x *= yn; _z.set(0, 0, 1).addScaledVector(_y, -_y.z).normalize(); koy(m, _p);
  _y.set(0, 1, 0).addScaledVector(_z, -_z.y).normalize(); _p.addScaledVector(_w, m.userData.r); koy(m.userData.yuz, _p); // arma kol nereye dönerse dönsün dik durur
}

/* ================= toplar ================= */
const TOPW = 512, TOPH = 256, W = TOPW, H = TOPH;
const dikis = (x, r, k = 9) => { x.strokeStyle = r; x.lineWidth = k; const c = (a, b, d, e) => { x.beginPath(); x.moveTo(a, b); x.lineTo(d, e); x.stroke(); }; c(0, H / 2, W, H / 2); for (const i of [0, .5, 1]) c(W * i, 0, W * i, H); for (const i of [.25, .75]) { x.beginPath(); x.ellipse(W * i, H / 2, W * .11, H * .36, 0, 0, 7); x.stroke(); } };
const tohum = s => () => (s = s * 16807 % 2147483647) / 2147483647, daire = (x, X, Y, r, ry = r) => { for (const d of [-W, 0, W]) { x.beginPath(); x.ellipse(X + d, Y, r / max(.3, sin(Y / H * PI)), ry, 0, 0, 7); x.fill(); } };
const TOPC = {
  klasik(x) { x.fillStyle = '#ff7a2c'; x.fillRect(0, 0, W, H); dikis(x, '#4a1a2c'); },
  sampiyon(x) { x.fillStyle = '#fffaf0'; x.fillRect(0, 0, W, H); for (const i of [.25, .75]) for (const [u, c] of [[1, '#e8394a'], [-1, '#2f62d8']]) { x.fillStyle = c; x.save(); x.beginPath(); x.rect(0, u > 0 ? 0 : H / 2, W, H / 2); x.clip(); x.beginPath(); x.ellipse(W * i, H / 2, W * .11, H * .36, 0, 0, 7); x.fill(); x.restore(); } x.fillStyle = '#2f62d8'; x.fillRect(0, 0, W, H * .1); x.fillStyle = '#e8394a'; x.fillRect(0, H * .9, W, H * .1); dikis(x, '#1f1a4a', 8); },
  sut(x) { x.fillStyle = '#fffaf2'; x.fillRect(0, 0, W, H); x.fillStyle = '#3a2f45'; const r = tohum(21); for (let i = 0; i < 13; i++) { const X = (i * .618 % 1) * W, Y = H * (.14 + .72 * r()); for (let j = 0; j < 4; j++) daire(x, X + (r() - .5) * 34, Y + (r() - .5) * 24, 14 + r() * 13, 11 + r() * 10); } dikis(x, '#ff6f8f', 9); },
  karpuz(x) { x.fillStyle = '#58c04c'; x.fillRect(0, 0, W, H); x.fillStyle = '#1f6b3a'; for (let i = 0; i < 10; i++) { x.beginPath(); for (let s = 0; s < 2; s++) for (let j = 0; j <= 32; j++) { const y = (s ? 32 - j : j) / 32 * H, X = (i + .5) * W / 10 + sin(y * .11 + i * 2) * 6 + (s ? 1 : -1) * (8 + 4 * sin(y * .23 + i)); x.lineTo(X, y); } x.fill(); } dikis(x, '#1b0f2b', 13); dikis(x, '#ff5a72', 7); },
  pizza(x) { x.fillStyle = '#ffcf5a'; x.fillRect(0, 0, W, H); const r = tohum(5); x.fillStyle = '#ffe9a0'; for (let i = 0; i < 26; i++) daire(x, r() * W, r() * H, 8 + r() * 10, 6 + r() * 6); for (const [X, Y] of [[.13, .3], [.25, .56], [.37, .28], [.06, .7], [.4, .74], [.6, .32], [.74, .6], [.87, .3], [.58, .76], [.92, .72], [.25, .13], [.75, .9]]) { x.fillStyle = '#8a1f2a'; daire(x, X * W, Y * H, 22); x.fillStyle = '#e04a3a'; daire(x, X * W, Y * H, 17); x.fillStyle = '#ff8a6a'; daire(x, X * W - 5, Y * H - 5, 4); } x.fillStyle = '#2f9a4a'; for (let i = 0; i < 15; i++) { x.save(); x.translate(r() * W, H * (.15 + r() * .7)); x.rotate(r() * 6); x.beginPath(); x.ellipse(0, 0, 10, 4.5, 0, 0, 7); x.fill(); x.restore(); } dikis(x, '#a04a1c', 10); },
  seker(x) { x.fillStyle = '#fff6fa'; x.fillRect(0, 0, W, H); x.fillStyle = '#ff5f9d'; for (let i = -4; i < 9; i++) cokgen(x, [[i * 64, 0], [i * 64 + 32, 0], [i * 64 + 32 + 128, H], [i * 64 + 128, H]]); dikis(x, '#8a1650', 8); },
  buz(x) { const r = tohum(9), C = ['#d8f4ff', '#a8e2ff', '#c4ecff', '#8cd0fa', '#eafaff']; for (let j = 0; j < 6; j++) for (let i = 0; i < 12; i++) { const a = W / 12, b = H / 6, X = i * a, Y = j * b; x.fillStyle = C[r() * 5 | 0]; cokgen(x, [[X, Y], [X + a + .5, Y], [X, Y + b + .5]]); x.fillStyle = C[r() * 5 | 0]; cokgen(x, [[X + a + .5, Y], [X + a + .5, Y + b + .5], [X, Y + b + .5]]); } dikis(x, '#ffffff', 14); dikis(x, '#2b64c4', 7); },
  gece(x) { x.fillStyle = '#3a2f8a'; x.fillRect(0, 0, W, H); x.strokeStyle = '#6a55d6'; x.lineWidth = 3; for (let i = 0; i <= 16; i++) { x.beginPath(); x.moveTo(i * 32, 0); x.lineTo(i * 32, H); x.stroke(); } for (let j = 1; j < 8; j++) { x.beginPath(); x.moveTo(0, j * 32); x.lineTo(W, j * 32); x.stroke(); } x.fillStyle = '#ff4fc0'; for (let i = 0; i < 8; i++) for (const j of [2, 6]) daire(x, i * 64 + 32, j * 32, 7); dikis(x, '#1c8fb8', 17); dikis(x, '#4ff6ff', 9); },
  yildizli(x) { x.fillStyle = '#26337f'; x.fillRect(0, 0, W, H); for (const [X, Y, s] of [[.125, .27, 21], [.125, .73, 17], [.375, .3, 17], [.375, .71, 21], [.625, .27, 21], [.625, .73, 17], [.875, .3, 17], [.875, .71, 21], [.25, .33, 17], [.25, .68, 21], [.75, .33, 21], [.75, .68, 17], [.02, .5, 0], [.06, .13, 9], [.31, .12, 9], [.56, .13, 9], [.81, .12, 9], [.19, .89, 9], [.44, .88, 9], [.69, .89, 9], [.94, .88, 9]]) if (s) { x.fillStyle = '#141a4a'; yildizYol(x, X * W, Y * H, s + 5); x.fillStyle = '#ffc93c'; yildizYol(x, X * W, Y * H, s); } dikis(x, '#8fa4ff', 7); },
  disko(x) { const r = tohum(3), C = ['#ffffff', '#d9ccff', '#b49cf5', '#ffc4ec', '#a8ecff', '#8f7ae0']; for (let j = 0; j < 12; j++) { const n = max(6, Math.round(26 * sin((j + .5) / 12 * PI))); for (let i = 0; i < n; i++) { x.fillStyle = C[r() * 6 | 0]; x.fillRect(i * W / n, j * H / 12, W / n + 1, H / 12 + 1); } x.fillStyle = '#5a449c'; for (let i = 0; i < n; i++) x.fillRect(i * W / n, j * H / 12, 2.5, H / 12); x.fillRect(0, j * H / 12, W, 2.5); } dikis(x, '#35205e', 11); },
  lav(x) { x.fillStyle = '#4a2438'; x.fillRect(0, 0, W, H); const r = tohum(14); x.fillStyle = '#66304a'; for (let i = 0; i < 30; i++) daire(x, r() * W, r() * H, 9 + r() * 14, 7 + r() * 9); const yol = [], cat = () => { for (const L of yol) { x.beginPath(); L.forEach(([a, b], i) => i ? x.lineTo(a, b) : x.moveTo(a, b)); x.stroke(); } }; for (let i = 0; i < 17; i++) { let X = i * W / 17, Y = H * (.12 + r() * .6); const L = [[X, Y]]; for (let j = 0; j < 4; j++) L.push([X += 10 + r() * 16, Y += (r() - .4) * 36]); yol.push(L); } x.lineJoin = 'round'; x.lineCap = 'round'; x.strokeStyle = '#ff5a1c'; x.lineWidth = 8; cat(); x.strokeStyle = '#ffd24a'; x.lineWidth = 3; cat(); dikis(x, '#ff4a10', 17); dikis(x, '#ffd84a', 8); },
  gezegen(x) { x.fillStyle = '#2f86e0'; x.fillRect(0, 0, W, H); const r = tohum(31); for (const [c, n, a, b] of [['#6fd06a', 9, 20, 16], ['#4aa858', 6, 9, 8]]) { x.fillStyle = c; for (let i = 0; i < n; i++) { const X = (i * .618 % 1) * W, Y = H * (.2 + .6 * r()); for (let j = 0; j < 4; j++) daire(x, X + (r() - .5) * a * 2.4, Y + (r() - .5) * b * 2, a * (.6 + r() * .6), b * (.6 + r() * .5)); } } x.fillStyle = '#ffffff'; daire(x, 0, 6, W, 16); daire(x, 0, H - 6, W, 14); for (let i = 0; i < 7; i++) { const X = r() * W, Y = H * (.2 + r() * .6); for (let j = -1; j < 2; j++) daire(x, X + j * 13, Y + abs(j) * 3, 12, 5); } dikis(x, '#142c6a', 9); },
  altin(x) { const g = x.createLinearGradient(0, 0, 0, H); [[0, '#fff0a0'], [.3, '#ffcf3a'], [.31, '#fff6cc'], [.38, '#fff6cc'], [.39, '#ffbe1e'], [.7, '#f09a10'], [1, '#c87408']].forEach(([a, b]) => g.addColorStop(a, b)); x.fillStyle = g; x.fillRect(0, 0, W, H); x.fillStyle = '#fffbe0'; for (const [X, Y, s] of [[.12, .32, 13], [.25, .66, 19], [.38, .3, 11], [.62, .32, 13], [.75, .66, 19], [.88, .3, 11]]) yildizYol(x, X * W, Y * H, s); dikis(x, '#7a3d00', 9); },
};
const topDokular = {}, topCizim = {};
const topTuval = id => { if (topCizim[id]) return topCizim[id]; const c = document.createElement('canvas'); c.width = W; c.height = H; TOPC[id](c.getContext('2d', {willReadFrequently: true})); return topCizim[id] = c; };
export function topDoku(id) { if (!TOPC[id]) id = 'klasik'; if (topDokular[id]) return topDokular[id]; const t = new T.CanvasTexture(topTuval(id)); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return topDokular[id] = t; }
export function topBoya(M, id) { const d = topDoku(id); for (const k in M) M[k].map = d; return d; }
const KOYU_TOP = {gece: 1, lav: 1, yildizli: 1};
/** Açık sahalarda koyu kontur, koyu sahada koyu topa açık kontur */
export const topKontur = (id, koyuSaha) => koyuSaha && KOYU_TOP[id] ? 0xfff3dc : 0x1b0f2b;

/* ================= file ================= */
import {fileMurekkep} from './efekt.js';
const fileDokular = {}, FW = 256, FH = 128;
function fileCiz(x, id) {
  const f = FILE[id], n = f.renk.length; x.clearRect(0, 0, FW, FH); x.lineWidth = f.zincir ? 4.5 : 9;
  for (let i = -4; i <= 12; i++) { const renk = f.renk[(i + 12) % n]; // komşu ipler sırayla boyanır, dikişte de tutsun diye 8'e tam bölünmese de fark küçük kalır
    for (const s of [128, -128]) { if (f.zincir) { for (let j = 0; j < 7; j++) { const u = (j + .5) / 7; x.save(); x.translate(i * 32 + s * u, FH * u); x.rotate(Math.PI / 4 * (s > 0 ? 1 : -1)); x.strokeStyle = f.renk[(i + 12 + j) % n]; x.beginPath(); x.ellipse(0, 0, 13, j & 1 ? 2.5 : 6, 0, 0, 7); x.stroke(); x.restore(); } } else { x.strokeStyle = renk; x.beginPath(); x.moveTo(i * 32, 0); x.lineTo(i * 32 + s, FH); x.stroke(); } } }
  if (n > 2 && !f.zincir) { x.globalCompositeOperation = 'source-atop'; for (let j = 0; j < n; j++) { x.fillStyle = f.renk[j]; x.fillRect(0, j * FH / n, FW, FH / n + 1); } x.globalCompositeOperation = 'source-over'; }
  x.fillStyle = f.renk[n - 1]; x.fillRect(0, FH - 7, FW, 7);
}
export function fileBoya(M, id) { if (!FILE[id]) id = 'klasik'; if (!fileDokular[id]) { const c = document.createElement('canvas'); c.width = FW; c.height = FH; fileCiz(c.getContext('2d'), id); const t = new T.CanvasTexture(fileMurekkep(c)); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; fileDokular[id] = t; } M.map = fileDokular[id]; }

/* ================= küçük resimler ================= */
const tuval = (n, ciz) => { const c = document.createElement('canvas'); c.width = c.height = n; ciz(c.getContext('2d'), n); return c; }, MUR = '#1b0f2b';
const FORMA_YOL = new Path2D('M34 12L14 22 6 46l17 8v56h74V54l17-8-8-24L86 12c-4 11-13 17-26 17S38 23 34 12z');
/** Forma biçiminde desen resmi: a zemin, b desen rengi, no isteğe bağlı */
export const desenResim = (d, a, b, no) => tuval(120, x => { x.save(); x.clip(FORMA_YOL); x.translate(18, 8); desenCiz(x, 84, 104, {cx: 42, oy: 60, b: 58}, d, a, ayir(a, b), true); x.fillStyle = css(a); x.restore(); x.save(); x.clip(FORMA_YOL); x.globalAlpha = .16; x.fillStyle = MUR; x.fillRect(80, 0, 40, 120); x.restore(); x.lineWidth = 7; x.lineJoin = 'round'; x.strokeStyle = MUR; x.stroke(FORMA_YOL); if (no != null) yazdir(x, String(no), 60, 72, 46, 66, yaziRengi(a, ...(d == 'duz' ? [] : [ayir(a, b)])), 7); });
/** Topun küre gibi görünen resmi */
export const topResim = id => tuval(112, (x, n) => { const s = topTuval(id).getContext('2d', {willReadFrequently: true}).getImageData(0, 0, W, H).data, o = x.createImageData(n, n), r = n / 2 - 5, c = cos(.35), q = sin(.35);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const X = (i + .5 - n / 2) / r, Y = (n / 2 - j - .5) / r, l = X * X + Y * Y; if (l > 1) continue; const Z = Math.sqrt(1 - l), y = Y * c + Z * q, z = Z * c - Y * q, u = (atan2(X, z) / (2 * PI) + .33 + 1) % 1, v = Math.acos(y) / PI, k = (min(H - 1, v * H | 0) * W + (u * W | 0)) * 4, p = (j * n + i) * 4, g = X * -.45 + Y * .6 + Z * .66 > .3 ? 1 : .74; o.data[p] = s[k] * g; o.data[p + 1] = s[k + 1] * g; o.data[p + 2] = s[k + 2] * g; o.data[p + 3] = 255; }
  x.putImageData(o, 0, 0); x.lineWidth = 6; x.strokeStyle = MUR; x.beginPath(); x.arc(n / 2, n / 2, r, 0, 7); x.stroke(); });
export const fileResim = id => tuval(112, (x, n) => { const c = document.createElement('canvas'); c.width = FW; c.height = FH; fileCiz(c.getContext('2d'), id); for (const g of [1, 0]) for (let j = 0; j < 66; j++) { const u = j / 66, w = 82 - 30 * u; if (g) { x.fillStyle = MUR; x.fillRect(n / 2 - w / 2 - 4, 28 + j, w + 8, 1.2); } } x.globalCompositeOperation = 'source-over'; x.fillStyle = '#5d4a78'; for (let j = 0; j < 63; j++) { const w = 82 - 30 * j / 66; x.fillRect(n / 2 - w / 2, 28 + j, w, 1.2); } for (let j = 0; j < 63; j++) { const w = 82 - 30 * j / 66; x.drawImage(c, 20, j * 2, 190, 2, n / 2 - w / 2, 28 + j, w, 1.4); } x.lineWidth = 15; x.strokeStyle = MUR; x.beginPath(); x.ellipse(n / 2, 27, 42, 9, 0, 0, 7); x.stroke(); x.lineWidth = 8; x.strokeStyle = '#ff4b2e'; x.stroke(); });
/** Düz biçimler: hem küçük resimde hem parçacıkta aynı yol. Birim yarıçap. */
export const SEKIL = {
  daire: [Array.from({length: 14}, (_, i) => [cos(i * PI / 7), sin(i * PI / 7)])], kare: [[[-.95, -.6], [.95, -.6], [.95, .6], [-.95, .6]]],
  yildiz: [Array.from({length: 10}, (_, i) => { const a = i * PI / 5 + PI / 2, r = i % 2 ? .48 : 1; return [cos(a) * r, sin(a) * r]; })],
  kalp: [Array.from({length: 22}, (_, i) => { const a = i / 22 * PI * 2; return [sin(a) ** 3, (13 * cos(a) - 5 * cos(2 * a) - 2 * cos(3 * a) - cos(4 * a)) / 16]; })],
  simsek: [[[.18, 1], [-.55, -.12], [-.06, -.12], [-.3, -1], [.55, .22], [.05, .22], [.5, 1]]],
  halka: [Array.from({length: 18}, (_, i) => [cos(i * PI / 9), sin(i * PI / 9)]), Array.from({length: 18}, (_, i) => [cos(-i * PI / 9) * .66, sin(-i * PI / 9) * .66])],
  para: [Array.from({length: 16}, (_, i) => [cos(i * PI / 8), sin(i * PI / 8)]), Array.from({length: 4}, (_, i) => [cos(-i * PI / 2) * .42, sin(-i * PI / 2) * .42])],
  kar: [Array.from({length: 24}, (_, i) => { const a = i * PI / 12, r = i % 4 == 0 ? 1 : i % 4 == 2 ? .3 : .42; return [cos(a) * r, sin(a) * r]; })],
};
function sekilCiz(x, ad, X, Y, r, renk, don = 0) { x.save(); x.translate(X, Y); x.rotate(don); x.scale(r, -r); x.beginPath(); for (const L of SEKIL[ad]) { L.forEach(([a, b], i) => i ? x.lineTo(a, b) : x.moveTo(a, b)); x.closePath(); } x.restore(); x.lineWidth = 5; x.lineJoin = 'round'; x.strokeStyle = MUR; x.stroke(); x.fillStyle = renk; x.fill('evenodd'); }
export const kuyrukResim = (id, top = 'klasik') => tuval(112, x => { const k = KUYRUK[id], n = 7, yer = u => [16 + 60 * u, 92 - 62 * u + 16 * sin(u * PI) * -1]; for (let i = 0; i < n; i++) { const u = i / n; for (const s of k.sal ? [-1, 1] : [0]) { const [a, b] = yer(u); sekilCiz(x, k.sekil || 'daire', a + s * sin(i * 1.3) * 11, b + s * sin(i * 1.3) * 11, (k.sal ? 6 : 5 + 7 * u) * (k.sekil && k.sekil != 'daire' ? 1.25 : 1), k.renk[k.sal ? (s + 1) / 2 : i % k.renk.length], k.sekil == 'yildiz' ? i : 0); } } x.drawImage(topResim(top), 56, 6, 50, 50); });
export const kutlamaResim = id => tuval(112, x => { const k = KUTLAMA[id], n = 11; for (let i = 0; i < n; i++) { const a = i / n * PI * 2 - PI / 2, d = i % 2 ? 41 : 26; sekilCiz(x, k.sekil || 'daire', 56 + cos(a) * d, 56 + sin(a) * d, (k.sekil && !/daire|kare/.test(k.sekil) ? 12 : 8) * (i % 2 ? 1 : .85), k.renk[i % k.renk.length], k.sekil == 'simsek' ? a + PI / 2 : k.sekil == 'kare' ? i : 0); } });
