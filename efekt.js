/* Basket ve şut efektleri: mürekkep çizgili düz biçimler, alev, file, yaylanan çember, top esnemesi, küçük kamera vuruşu.
   Kuralları ve fiziği değiştirmez; oyun.js olanları haber verir. En çok 2 çizim çağrısı, saydam yüzey yok, oyun sırasında bellek ayırmaz.

   const E = efektKur({scene, pota, toplar, potaP, sus})      sus(): true ise (hızlı deneme) hiçbir şey yapmaz
   Olaylar   E.at(top)  E.yer(top, hiz, renk)  E.cember(c)  E.pano(c)  E.blok(top, sav)  E.kacti(top, seri)
             E.sayi(top, {x, y, seri, kat, temiz, uzak, son, renk})   E.super(x, y, renk)  E.odul(x, y, renk)
   Her kare  E.her(dt, {kat, zaman, nisan})    toplar yerleştikten sonra, potaCiz'den önce
             E.kamera  {x, y, z}               kameraCiz'e verilir; nişan alınırken sıfırdır
   Mağaza    E.tanimla({KUYRUK, KUTLAMA})  E.sec(kuyrukId, kutlamaId)     tablolar forma.js'teki biçimdedir
   E.temizle()                                 ana sayfaya dönünce, yeni oyunda */
import {T, INK} from './toon.js';
import {TOP, CEM, PX, potaBoy, cl, mix, rnd} from './fizik.js';
const {PI, sin, cos, abs, min, max, hypot, exp, sqrt, atan2, random, floor} = Math, TAU = PI * 2;

/* ================= biçimler =================
   Her biçim kapalı bir çizgidir (yerel +Y ileri / yukarı). Gölgelendirici çizgiyi mürekkep, renk ve iç renk şeritlerine açar. */
const NB = 40, NK = 12;                              // büyük ve küçük biçimlerde nokta sayısı
const kutup = (n, f) => Array.from({length: n}, (_, i) => { const a = i / n * TAU, r = f(i, a); return [sin(a) * r, cos(a) * r]; });
/** Sivri uçlar: n uç, uçların boyu biraz oynar */
const dikenli = (uc, ic, tohum) => { const k = NB / uc; return kutup(NB, i => { const q = i % k, u = abs(q / k * 2 - 1), h = 1 - .2 * abs(sin(floor(((i + k / 2) % NB) / k) * 2.4 + tohum)); return ic + (h - ic) * u ** 1.25; }); };
/** Alev: topu saran yuvarlak baş, arkada dalgalı diller. uc: [x, y] uçlar ve aralarındaki çukurlar sırayla */
function alev(dil) {
  const b = 11, P = []; for (let i = 0; i < b; i++) { const a = -PI / 2 - .25 + (PI + .5) * (i / (b - 1)); P.push([-sin(a) * -1.34, -cos(a) * 1.34]); }   // soldan sağa alttan
  const d = [P[b - 1], ...dil, P[0]], s = d.length - 1, kalan = NB - b, L = P.slice(); let say = 0;
  for (let i = 0; i < s; i++) { const n = floor(kalan * (i + 1) / s) - say; say += n; const [ax, ay] = d[i], [cx, cy] = d[i + 1], uca = i % 2 == 0, mx = uca ? ax + (cx - ax) * .12 + (ax > 0 ? .1 : -.02) : cx + (ax - cx) * .3, my = uca ? ay + (cy - ay) * .62 : cy + (ay - cy) * .42;
    for (let j = 1; j <= n; j++) { const t = j / n, q = 1 - t; if (i == s - 1 && j == n) { L.push([mix(ax, cx, .93), mix(ay, cy, .93)]); break; } L.push([q * q * ax + 2 * q * t * mx + t * t * cx, q * q * ay + 2 * q * t * my + t * t * cy]); } }
  return L;
}
const BUYUK = {
  diken8: dikenli(8, .56, .4), diken10: dikenli(10, .62, 1.3), diken20: dikenli(20, .7, 2.2),
  daire: kutup(NB, () => 1), bulut: kutup(NB, (i, a) => .8 + .2 * abs(cos(a * 2.5 + .5)) ** .6), 
  alev0: alev([[1.3, 2.1], [.86, 1.55], [.42, 3.9], [-.12, 2.05], [-.72, 2.9], [-.98, 1.45], [-1.42, 1.95]]),
  alev1: alev([[1.46, 1.75], [.9, 1.6], [.1, 3.5], [-.2, 2.2], [-.5, 3.3], [-.95, 1.5], [-1.28, 2.3]]),
  alev2: alev([[1.18, 2.45], [.78, 1.6], [.62, 3.2], [.12, 2.1], [-.3, 3.8], [-.9, 1.6], [-1.5, 1.6]]),
  kor: alev([[.62, 1.5], [.5, 1.5], [.3, 2.2], [.2, 2.4], [0, 3], [-.2, 2.4], [-.62, 1.5]]),
};
const uzun = (L) => L;                               // elle yazılmış 12 nokta
const KUCUK = {
  cizgi: uzun([[0, 0], [-.12, .22], [-.24, .45], [-.36, .7], [-.5, .97], [-.2, 1.01], [0, 1.02], [.2, 1.01], [.5, .97], [.36, .7], [.24, .45], [.12, .22]]),
  kare: uzun([[-.9, -.6], [-.3, -.6], [.3, -.6], [.9, -.6], [.9, -.2], [.9, .2], [.9, .6], [.3, .6], [-.3, .6], [-.9, .6], [-.9, .2], [-.9, -.2]]),
  daire: kutup(NK, () => 1), isik: kutup(NK, i => i % 3 ? .3 : 1),
  yildiz: (() => { const L = kutup(10, i => i % 2 ? .5 : 1); L.splice(5, 0, [L[4][0] * .5 + L[5][0] * .5, L[4][1] * .5 + L[5][1] * .5]); L.push([L[0][0] * .5 + L[10][0] * .5, L[0][1] * .5 + L[10][1] * .5]); return L; })(),
  kalp: uzun([[0, -1], [-.55, -.5], [-.95, .05], [-.98, .5], [-.68, .85], [-.3, .82], [0, .5], [.3, .82], [.68, .85], [.98, .5], [.95, .05], [.55, -.5]]),
  simsek: uzun([[.18, 1], [-.18, .44], [-.55, -.12], [-.3, -.12], [-.06, -.12], [-.18, -.56], [-.3, -1], [.12, -.4], [.55, .22], [.05, .22], [.27, .6], [.5, 1]]),
  kar: kutup(NK, i => i % 2 ? .36 : 1),
  damla: uzun([[0, -.62], [-.42, -.5], [-.62, -.12], [-.52, .3], [-.24, .72], [-.02, 1.1], [.1, 1.5], [.16, 1], [.34, .62], [.58, .2], [.6, -.15], [.42, -.5]]),
};
/** Biçimleri dokuya yazar: her satır bir biçim, RG yer, BA dışa bakan yön (köşede uzar) */
function bicimDokusu(B, n) {
  const ad = Object.keys(B), d = new Float32Array(ad.length * n * 4);
  ad.forEach((k, s) => { const L = B[k]; let alan = 0; for (let i = 0; i < n; i++) { const a = L[i], b = L[(i + 1) % n]; alan += a[0] * b[1] - b[0] * a[1]; } const y = alan > 0 ? 1 : -1;
    for (let i = 0; i < n; i++) { const p = L[(i + n - 1) % n], q = L[i], r = L[(i + 1) % n]; let ax = (q[1] - p[1]) * y, ay = (p[0] - q[0]) * y, bx = (r[1] - q[1]) * y, by = (q[0] - r[0]) * y; const la = hypot(ax, ay) || 1, lb = hypot(bx, by) || 1; ax /= la; ay /= la; bx /= lb; by /= lb;
      let mx = ax + bx, my = ay + by; const l = hypot(mx, my) || 1; mx /= l; my /= l; const uz = min(2.4, 1 / max(.3, mx * ax + my * ay)); d.set([q[0], q[1], mx * uz, my * uz], (s * n + i) * 4); } });
  const t = new T.DataTexture(d, n, ad.length, T.RGBAFormat, T.FloatType); t.needsUpdate = true; const no = {}; ad.forEach((k, i) => { no[k] = i; }); return {t, no};
}
const VS = `
uniform highp sampler2D uB; attribute vec2 kose; attribute vec4 iA,iB,iC,iD; varying vec3 vR;
vec3 ac(float f){return vec3(floor(f/65536.),mod(floor(f/256.),256.),mod(f,256.))/255.;}
void main(){
  int i=int(kose.x+.5); float k=kose.y;
  vec4 q=mix(texelFetch(uB,ivec2(i,int(iC.x+.5)),0),texelFetch(uB,ivec2(i,int(iC.y+.5)),0),iC.z);
  vec2 p=q.xy*iB.xy, n=q.zw/max(abs(iB.xy),vec2(1e-4)); n=normalize(n)*length(q.zw);
  float dolu=step(iD.w,.5), w=iB.w;
  if(k<.5)p+=n*w; else if(k>2.5){p*=iB.z; if(k>4.5)p=dolu>.5?vec2(0.):p*max(0.,1.-w/max(1e-3,iB.z*min(abs(iB.x),abs(iB.y))));}
  vR=ac(k<1.5?iD.z:k<3.5?iD.x:dolu>.5?iD.y:iD.z);
  float y=max(p.y,0.); p.x+=iC.w*y*y;
  float s=sin(iA.w),c=cos(iA.w);
  gl_Position=projectionMatrix*viewMatrix*vec4(p.x*c-p.y*s+iA.x,p.x*s+p.y*c+iA.y,iA.z,1.);
}`, FS = `varying vec3 vR; void main(){gl_FragColor=vec4(vR,1.);}`;
/** Bir havuz: aynı anda en çok "en" biçim, tek çizim çağrısı */
function havuz(scene, B, n, en) {
  const {t, no} = bicimDokusu(B, n), g = new T.InstancedBufferGeometry(), kose = new Float32Array(n * 6 * 2), ix = [];
  for (let k = 0; k < 6; k++) for (let i = 0; i < n; i++) kose.set([i, k], (k * n + i) * 2);
  for (const k of [0, 2, 4]) for (let i = 0; i < n; i++) { const j = (i + 1) % n, a = k * n; ix.push(a + i, a + j, a + n + i, a + j, a + n + j, a + n + i); }
  g.setAttribute('kose', new T.BufferAttribute(kose, 2)); g.setAttribute('position', new T.BufferAttribute(new Float32Array(n * 18), 3)); g.setIndex(ix);
  const veri = new Float32Array(en * 16), ib = new T.InstancedInterleavedBuffer(veri, 16, 1); ib.setUsage(T.DynamicDrawUsage); ['iA', 'iB', 'iC', 'iD'].forEach((a, i) => g.setAttribute(a, new T.InterleavedBufferAttribute(ib, 4, i * 4)));
  g.instanceCount = 1; const m = new T.Mesh(g, new T.ShaderMaterial({uniforms: {uB: {value: t}}, vertexShader: VS, fragmentShader: FS, side: T.DoubleSide})); m.frustumCulled = false; m.visible = false; m.name = 'efekt'; scene.add(m);
  let s = 0; return {no, m, bas() { s = 0; }, bit() { m.visible = s > 0; g.instanceCount = s; if (s) ib.needsUpdate = true; }, get say() { return s; },
    /** yer, dönüş, boy, iç oran, çizgi kalınlığı, biçimler ve geçiş, eğilme, renkler, delik */
    koy(x, y, z, a, sx, sy, ic, w, b0, b1, ge, eg, rA, rB, rI, delik) { if (s >= en) return; const o = s++ * 16, v = veri; v[o] = x; v[o + 1] = y; v[o + 2] = z - s * .0015; v[o + 3] = a; v[o + 4] = sx; v[o + 5] = sy; v[o + 6] = ic; v[o + 7] = w; v[o + 8] = b0; v[o + 9] = b1; v[o + 10] = ge; v[o + 11] = eg; v[o + 12] = rA; v[o + 13] = rB; v[o + 14] = rI; v[o + 15] = delik; }};
}

/* ================= canlı biçimler ================= */
const PAT = 0, HALKA = 1, CIZGI = 2, PARCA = 3, DUMAN = 4, LIK = 5, KIV = 6;
const cikis = u => 1 - (1 - u) ** 3, tasma = u => { const q = u - 1; return 1 + 2.9 * q * q * q + 1.9 * q * q; };
const canli = (H, en) => { const L = Array.from({length: en}, () => ({o: 0, b: 1, gec: 0, m: 0, x: 0, y: 0, z: 0, vx: 0, vy: 0, g: 0, sur: 0, a: 0, d: 0, sx: 1, sy: 1, r0: 0, r1: 0, ic: 0, w: .04, sh: 0, eg: 0, tak: 0, A: 0, B: 0, I: INK})); let i = 0;
  return {H, L, yeni(m, sekil, x, y, z, omur) { const p = L[i]; i = (i + 1) % en; p.m = m; p.sh = H.no[sekil] ?? 0; p.x = x; p.y = y; p.z = z; p.o = p.b = omur; p.gec = p.vx = p.vy = p.g = p.sur = p.a = p.d = p.ic = p.eg = p.tak = p.r0 = p.r1 = 0; p.w = .04; p.I = INK; p.A = p.B = 0xffffff; p.sx = p.sy = 1; return p; },
    her(dt) { for (let j = 0; j < en; j++) { const p = L[j]; if (p.o <= 0) continue; if (p.gec > 0) { p.gec -= dt; continue; } p.o -= dt; const u = min(1, 1 - p.o / p.b); if (u >= 1) continue;
      if (p.sur) { const k = exp(-dt * p.sur); p.vx *= k; p.vy *= k; } p.vy -= p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.a += p.d * dt; let k = 1, ic = p.ic, de = 0, A = p.A, sx = p.sx, sy = p.sy, x = p.x, y = p.y;
      if (p.m == PAT) { k = u < .24 ? .35 + .65 * tasma(u / .24) : 1 + .1 * (u - .24); if (u > .34) { const q = (u - .34) / .66; de = 1; ic = mix(p.ic * .8, 1, 1 - (1 - q) ** 2); if (ic > .95) continue; } }
      else if (p.m == HALKA) { const q = cikis(u); k = mix(p.r0, p.r1, q); de = 1; ic = mix(p.ic, 1, q); if (ic > .955) continue; }
      else if (p.m == CIZGI) { const q = cikis(u), l = u < .3 ? u / .3 : 1 - ((u - .3) / .7) ** 1.6, r = mix(p.r0, p.r1, q); x += -sin(p.a) * r; y += cos(p.a) * r; sy *= max(.02, l); sx *= .35 + .65 * l; }
      else if (p.m == PARCA) { k = min(1, (1 - u) * 4) * min(1, u * 14 + .3); if (p.tak) sx *= cos(p.tak * (p.b - p.o)); if (p.g > 0 && p.y < .08) { p.y = .08; p.vy *= -.35; p.vx *= .6; } }
      else if (p.m == DUMAN) { k = u < .4 ? .35 + .65 * cikis(u / .4) : 1 - ((u - .4) / .6) ** 1.7; }
      else if (p.m == LIK) { k = 1 - u * u; } else { k = sin(PI * sqrt(u)); }
      if (k < .02 || abs(sx * k) < .004) continue; const kal = min(p.w, max(abs(sx), abs(sy)) * k * .34);
      H.koy(x, y, p.z, p.a, sx * k, sy * k, ic, kal, p.sh, p.sh, 0, p.eg, A, p.B, p.I, de); } },
    sil() { for (const p of L) p.o = 0; }};
};

/* ================= renkler ================= */
const KREM = 0xfff3dc, SARI = 0xffd23f, TUR = 0xff8a1f, KIR = 0xff4b2e, MAVI = 0x2f6bff, BUZ = 0x9ff4ff, SU = 0x35d6c8;
/** Seri kademesine göre patlama: [biçim, dış renk, iç renk, yarıçap, çizgi sayısı, parça sayısı] */
const KADEME = [0, ['diken8', SARI, KREM, 1.2, 5, 7], ['diken10', TUR, SARI, 1.45, 7, 10], ['diken10', KIR, SARI, 1.75, 9, 13], ['diken20', MAVI, BUZ, 2.05, 11, 16]];
/** Top halleri: [biçimler, dış, iç, boy x, boy y, iç oran, çizgi] */
const HAL = {kor: ['kor', 0xffb42e, 0xffeb9a, 1.06, .62, .84, 0], alev: ['alev', KIR, 0xffc93c, .98, .78, .74, .045], mavi: ['alev', MAVI, BUZ, 1.08, .95, .74, .05], super: ['alev', 0xf0281c, 0xffb02c, 1.2, 1.12, .74, .055], tam: ['alev', 0x2fc65e, 0xd6ffb0, 1.08, .95, .74, .05], altin: ['kor', 0xffb21e, 0xfff0a8, 1, .85, .8, .04]};
const ONDALIK = new Map(), renk = c => { if (typeof c == 'number') return c; let v = ONDALIK.get(c); if (v === undefined) ONDALIK.set(c, v = parseInt(c.slice(1, 7), 16)); return v; };

/** File dokusuna mürekkep kenarı ekler (mağaza fileleri için; bir kez, takım seçilirken çalışır) */
export function fileMurekkep(c) { const o = document.createElement('canvas'); o.width = c.width * 2; o.height = c.height * 2; const x = o.getContext('2d'); for (let i = 0; i < 12; i++) x.drawImage(c, cos(i / 12 * TAU) * 5, sin(i / 12 * TAU) * 5, o.width, o.height); x.globalCompositeOperation = 'source-in'; x.fillStyle = '#1b0f2b'; x.fillRect(0, 0, o.width, o.height); x.globalCompositeOperation = 'source-over'; x.drawImage(c, 0, 0, o.width, o.height); return o; }

export function efektKur({scene, pota, toplar, potaP, sus}) {
  const HB = havuz(scene, BUYUK, NB, 26), HK = havuz(scene, KUCUK, NK, 150), B = canli(HB, 20), P = canli(HK, 140), az = matchMedia('(prefers-reduced-motion:reduce)');
  const durum = toplar.map(() => ({gx: 0, sq: 0, sqT: 9, nx: 0, ny: 1, uz: 0, al: 0, aci: 0, egim: 0, ara: 0, sayac: 0, hal: null, alt: false})), D = t => durum[toplar.indexOf(t)];
  const Q1 = new T.Quaternion(), M = new T.Matrix4(), M2 = new T.Matrix4(), kam = {x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, kis: 1};
  let tablo = {KUYRUK: {}, KUTLAMA: {}}, kuy = null, kut = null, saat = 0;

  /* ---------- küçük yapı taşları ---------- */
  /** a yönünde (0 yukarı) çizgi demeti */
  function cizgiler(x, y, z, n, a0, yay, r0, r1, boy, en, omur, c, gec = 0) { for (let i = 0; i < n; i++) { const p = P.yeni(CIZGI, 'cizgi', x, y, z, omur * rnd(.85, 1.1)); p.a = a0 + (n > 1 ? (i / (yay >= TAU ? n : n - 1) - .5) * yay : 0) + rnd(-.05, .05); p.r0 = r0; p.r1 = r1 * rnd(.92, 1.08); p.sy = boy * (i % 2 ? .66 : 1); p.sx = en; p.A = p.B = c; p.w = .034; p.gec = gec; } }
  const halka = (x, y, z, r0, r1, omur, c, gec = 0, sekil = 'daire') => { const p = B.yeni(HALKA, sekil, x, y, z, omur); p.r0 = r0; p.r1 = r1; p.ic = .55; p.A = p.B = c; p.gec = gec; p.w = .045; return p; };
  const pat = (sekil, x, y, z, r, omur, dis, ic, gec = 0) => { const p = B.yeni(PAT, sekil, x, y, z, omur); p.sx = p.sy = r; p.A = dis; p.B = ic; p.ic = .66; p.a = rnd(-.2, .2); p.gec = gec; p.w = .055; return p; };
  function isiltilar(x, y, z, n, r, c, boy = .2) { for (let i = 0; i < n; i++) { const a = i / n * TAU + rnd(-.2, .2), p = P.yeni(KIV, 'isik', x + sin(a) * r * rnd(.8, 1.15), y + cos(a) * r * rnd(.75, 1.1), z, rnd(.28, .42)); p.sx = p.sy = boy * rnd(.75, 1.25); p.A = p.B = c; p.gec = i * .022; p.w = .034; p.d = 1.4; } }
  function duman(x, y, z, n, vx, boy, c, yuk = 0) { for (let i = 0; i < n; i++) { const s = i % 2 ? 1 : -1, p = B.yeni(DUMAN, 'bulut', x + s * .12, y + rnd(0, .05), z - i * .02, rnd(.3, .4)); p.vx = s * vx * (1 - .18 * i); p.vy = rnd(.35, .7) + yuk; p.sur = 6; p.sx = boy * (1 - .13 * i); p.sy = p.sx * .8; p.ic = .001; p.A = p.B = c; p.d = -s * 1.2; p.w = .035; } }
  const itme = (x, y, z) => { if (az.matches) return; kam.vx += x; kam.vy += y; kam.vz += z; };
  function ez(d, g, nx, ny) { d.sq = min(.36, g); d.sqT = 0; d.nx = nx; d.ny = ny; }
  const enYakin = (x, y, uz) => { let e = null, m = uz; for (const t of toplar) if (t.canli && !t.elde) { const q = hypot(t.p.x - x, t.p.y - y); if (q < m) { m = q; e = t; } } return e; };

  /* ---------- kutlama parçaları (mağazadaki tablo ya da saha renkleri) ---------- */
  function parcalar(x, y, n, renkler, guc) {
    const K = kut; if (!K) { for (let i = 0; i < n; i++) { const p = P.yeni(PARCA, i % 3 == 2 ? 'daire' : 'kare', x + rnd(-.4, .4), y - .15, rnd(-.9, -.65), rnd(.55, .85)); p.vx = rnd(-3.4, 3.4) * guc; p.vy = rnd(1.2, 5.2) * guc; p.g = 11; p.sx = p.sy = i % 3 == 2 ? .075 : .11; p.a = rnd(0, 3); p.d = rnd(-7, 7); p.tak = i % 3 == 2 ? 0 : rnd(8, 15); p.A = p.B = renk(renkler[i % renkler.length]); p.w = .026; } return; }
    n = min(44, round(K.n * (.75 + .25 * guc)));
    for (let i = 0; i < n; i++) { const p = P.yeni(PARCA, K.sekil == 'halka' || K.sekil == 'para' ? 'daire' : K.sekil, x, y, rnd(-.95, -.65), K.omur * rnd(.8, 1.1)), a = i / n * TAU; p.sx = p.sy = rnd(K.boy[0], K.boy[1]); p.g = K.g; p.A = renk(K.renk[i % K.renk.length]); p.B = K.sekil == 'para' ? 0xa86a00 : K.sekil == 'halka' ? 0xffffff : p.A; p.ic = K.sekil == 'para' || K.sekil == 'halka' ? .5 : 0; p.w = .03; p.a = rnd(-.4, .4); p.d = rnd(-3, 3);
      if (K.tur == 'halka') { const kt = K.kat || 1, h = i % kt, b = i / n * TAU * kt, v = rnd(3.2, 4.8); p.gec = h * .12; p.x += (kt > 1 ? [0, -1, 1][h] * .9 : 0) + sin(b) * .3; p.y += (kt > 1 ? [.4, 1, 1][h] : 0) + cos(b) * .3; p.vx = sin(b) * v; p.vy = cos(b) * v; if (K.sekil == 'simsek') { p.a = -b; p.d = 0; } }
      else if (K.tur == 'yagmur') { p.x += rnd(-1.3, 1.3); p.y += rnd(.3, 1.3); p.vx = rnd(-1.2, 1.2); p.vy = rnd(1.5, 4); p.tak = rnd(8, 15); }
      else { p.x += rnd(-.4, .4); p.vx = sin(a) * rnd(1.2, 3.6) * guc; p.vy = K.g < 0 ? rnd(.4, 2.6) : rnd(1, 5.2) * guc; } }
  }
  const round = Math.round;

  /* ---------- olaylar ---------- */
  const E = {
    at(t) { if (sus()) return; const d = D(t), v = hypot(t.v.x, t.v.y); d.gx = 0; d.sqT = 9; d.ara = 0; if (v > 9) cizgiler(t.p.x, t.p.y, -.4, 3, atan2(-t.v.x, t.v.y) + PI, 1.1, .34, .75, .42, .13, .2, KREM); },
    yer(t, v, r) { if (sus()) return; const d = D(t), k = cl(v / 13, 0, 1); ez(d, .1 + k * .28, 0, 1); if (v < 4) return; const c = renk(r.toz); duman(t.p.x, .14, .34, v > 9 ? 4 : 2, 2.2 + 2.6 * k, .15 + .16 * k, c, r.tozY * .45); if (v > 10) cizgiler(t.p.x, .1, .1, 4, 0, 2.5, .36, .7, .3, .08, .2, KREM); },
    cember(c) { if (sus()) return; const X = pota.x + pota.ox, Y = pota.y + pota.oy, t = enYakin(pota.x, pota.y, 1.4 * potaBoy(pota)), s = t && t.p.x < pota.x ? -1 : 1; cemV += c * (s == pota.yon ? .45 : 1.05) * 1.25; panoV += c * .12; durt(s * .4, -.35 * min(1, c / 5), c * .16);
      if (t) { const R = CEM * potaBoy(pota), nx = t.p.x - (pota.x + s * R), ny = t.p.y - pota.y, l = hypot(nx, ny) || 1; ez(D(t), c * .03, nx / l, ny / l); if (c > 2.5) for (const q of [-1, 1]) cizgiler(X + s * R, Y, -.62, c > 5 ? 3 : 2, atan2(-nx, ny) + q * 1.25, .8, .34, .72, .34 + .03 * min(c, 6), .1, .22, KREM); } },
    pano(c) { if (sus()) return; panoV += c * .38; cemV += c * .3; const t = enYakin(pota.x + pota.yon * PX * potaBoy(pota), pota.y + .7 * potaBoy(pota), 1.6 * potaBoy(pota)); if (!t) return; const n = -pota.yon; ez(D(t), c * .03, n, 0); if (c > 2.5) cizgiler(pota.x + pota.ox + pota.yon * (PX * potaBoy(pota) - .1), t.p.y, .62, c > 5 ? 4 : 3, -n * .25, 1.7, .36, .72, .34 + .03 * min(c, 6), .1, .22, KREM); },
    blok(t, d) { if (sus()) return; const b = d.carpisma?.(), k = b?.[2] || b?.[1], dx = t.p.x - (k?.x ?? d.x), dy = t.p.y - (k?.y ?? t.p.y - 1), l = hypot(dx, dy) || 1, x = t.p.x - dx / l * .26, y = t.p.y - dy / l * .26; ez(D(t), .3, dx / l, dy / l);
      const p = pat('diken8', x, y, -.62, .95, .26, SARI, 0xff6a4a); p.ic = .72; halka(x, y, -.7, .5, 1.6, .3, KREM); cizgiler(x, y, -.75, 7, rnd(0, 1), TAU, .85, 1.5, .5, .14, .26, KREM); itme(-dx / l * .5, -.5, 0); },
    kacti(t, seri) { if (sus() || seri < 3) return; duman(t.p.x, t.p.y + .1, -.45, 3, 1.2, .26, 0xb9b0c9, .9); },
    sayi(t, o) {
      if (sus()) return; const {x, y, kat, temiz, uzak, son, renk: R} = o, d = D(t), K = KADEME[kat], ya = y - .05, z = -1.35; d.alt = false;
      tut.x = x; tut.y = y; tut.t = .19; cemV += temiz ? 1.1 : 2.2; for (let i = 0; i < SAT * SUT; i++) vy[i] -= .5 * (floor(i / SUT) / SAT);
      if (son) {   // oyunun en büyük anı: hepsi oyun düzleminin arkasında, yarım saniyede biter
        pat('diken20', x, y + .1, z - .5, 3.5, .56, KIR, SARI); pat('diken10', x, y + .1, z - .2, 2.35, .46, SARI, 0xffffff, .05); halka(x, y, z - .7, 1.2, 5.8, .5, KREM, .06); halka(x, y, z - .8, 1, 7.6, .55, SARI, .13);
        cizgiler(x, y, z - .9, 14, 0, TAU, 2.5, 4.6, 2.6, .34, .5, KREM, .03); isiltilar(x, y + .3, -.7, 7, 1.7, 0xffffff, .3); parcalar(x, y, 26, R, 1.75); itme(0, -2.1, -26); return; }
      if (temiz) {  // temiz: sivri patlama yerine çemberin çevresinde açılan ince halkalar ve pırıltı
        const c = kat == 4 ? BUZ : kat == 3 ? 0xffb347 : 0xbff7ee; const p = pat('daire', x, ya, z, K[3] * .86, .36, c, 0xffffff); p.ic = .72; halka(x, ya, z - .1, .7, K[3] * 1.28, .4, 0xffffff, .03); if (kat > 1) halka(x, ya, z - .2, .6, K[3] * 1.62, .46, c, .1); isiltilar(x, y + .1, -.7, 4 + kat, .95 + .12 * kat, 0xffffff, .17 + .025 * kat); }
      else { pat(K[0], x, ya, z, K[3], .33, K[1], K[2]); if (kat > 2) pat('diken20', x, ya, z - .25, K[3] * 1.25, .34, K[2], K[1], .04); cizgiler(x, ya, z + .1, K[4], 0, TAU, K[3] * .92, K[3] * 1.22, .62, .15, .28, kat == 4 ? BUZ : KREM, .03); }
      if (uzak) {   // uzak: topun geldiği yönden uzayan üç kalın iz ve potanın üstünde sıçrayan yıldızlar
        const a = atan2(-t.v.x, t.v.y) + PI; for (let i = -1; i < 2; i++) { const p = P.yeni(CIZGI, 'cizgi', x + cos(a) * i * .42, y + sin(a) * i * .42 + .1, z + .2, .4); p.a = a; p.r0 = .5; p.r1 = 1.3; p.sy = i ? 2 : 3; p.sx = .3; p.A = p.B = i ? SARI : 0xffffff; p.w = .045; }
        for (let i = -1; i < 2; i++) { const p = P.yeni(PARCA, 'yildiz', x + i * .35, y + .3, -.75, .62); p.vx = i * 2.3; p.vy = 5.6 - abs(i) * .8; p.g = 13; p.sx = p.sy = .25; p.A = SARI; p.B = 0xfff6d0; p.ic = .5; p.d = -i * 5; p.w = .042; } }
      parcalar(x, y, K[5], R, 1 + .1 * kat); if (kat == 4) itme(0, -.7, -5);
    },
    super(x, y, r) { if (sus()) return; const c = renk(r); pat('diken10', x, y, -1.2, 1.5, .36, c, KREM); halka(x, y, -1.3, .7, 2.4, .42, KREM, .05); cizgiler(x, y, -1.1, 9, 0, TAU, 1.3, 2.2, .6, .13, .3, c, .03); itme(0, .5, -3); },
    /** Dino'nun kükremesi: ağızdan dalga dalga yayılan halkalar, sahayı sarsar */
    kukre(x, y, yon) { if (sus()) return; for (let i = 0; i < 4; i++) { const p = halka(x + yon * (.5 + i * .5), y, -.4 - i * .05, .35 + i * .15, 2.2 + i * .75, .5, i % 2 ? SARI : 0xff9a2c, i * .1); p.ic = .72; } cizgiler(x + yon * .4, y, -.35, 7, -yon * PI / 2, 1.6, .7, 2.6, .9, .2, .4, KREM, .04); itme(yon * 1.6, 1.2, -12); },
    /** Yere serilenin başında dönen yıldızlar; a: açı, her çağrıda bir yıldız */
    sersem(x, y, a) { if (sus()) return; const p = P.yeni(KIV, 'yildiz', x + sin(a) * .5, y + cos(a) * .16, cos(a) > 0 ? .5 : -.5, .34); p.sx = p.sy = .15; p.A = p.B = SARI; p.w = .036; p.d = 1; },
    odul(x, y, r) { if (sus()) return; const c = renk(r); halka(x, y, -.5, .3, 1.05, .3, c); isiltilar(x, y, -.42, 6, .72, 0xffffff, .17); cizgiler(x, y, -.45, 6, .3, TAU, .5, .95, .3, .09, .24, c); },

    /* ---------- her kare ---------- */
    kamera: kam,
    her(dt, o) {
      if (sus()) return; saat += dt; HB.bas(); HK.bas();
      if (tut.t > 0) { tut.t -= dt; pota.ox = tut.x - pota.x; pota.oy = tut.y - pota.y; pota.tut = true; } else { const k = exp(-dt * 15); pota.ox *= k; pota.oy *= k; pota.tut = false; }
      // çember ve pano: hafif sönen yaylar
      for (let n = 4, h = min(dt, .05) / 4; n--;) { cemV += (-2300 * cem - 11 * cemV) * h; cem += cemV * h; panoV += (-1700 * pan - 12 * panoV) * h; pan += panoV * h; } cem = cl(cem, -.12, .24); pan = cl(pan, -.07, .07); pota.egim = cem; pota.panoE = -pan * pota.yon;
      for (let i = 0; i < toplar.length; i++) topCiz(toplar[i], durum[i], dt, o);
      file(dt); B.her(dt); P.her(dt); HB.bit(); HK.bit();
      // kamera: nişan alınırken iki karede susar
      kam.kis += ((o.nisan ? 0 : 1) - kam.kis) * (1 - exp(-dt * (o.nisan ? 60 : 12))); for (let n = 4, h = min(dt, .05) / 4; n--;) { kam.vx += (-520 * kam.px - 26 * kam.vx) * h; kam.px += kam.vx * h; kam.vy += (-520 * kam.py - 26 * kam.vy) * h; kam.py += kam.vy * h; kam.vz += (-520 * kam.pz - 26 * kam.vz) * h; kam.pz += kam.vz * h; }
      const kq = kam.kis < .03 ? 0 : kam.kis; kam.x = kam.px * kq; kam.y = kam.py * kq; kam.z = kam.pz * kq;
    },
    tanimla(t) { tablo = t; }, sec(k, p) { kuy = tablo.KUYRUK?.[k]; if (!kuy?.sekil) kuy = null; kut = tablo.KUTLAMA?.[p]; if (!kut?.sekil) kut = null; },
    temizle() { B.sil(); P.sil(); HB.m.visible = HK.m.visible = false; pota.ox = pota.oy = cem = cemV = pan = panoV = tut.t = 0; pota.tut = false; pota.egim = pota.panoE = 0; kam.x = kam.y = kam.z = kam.px = kam.py = kam.pz = kam.vx = kam.vy = kam.vz = 0; durum.forEach((d, i) => { d.al = d.gx = d.sq = d.uz = 0; d.hal = null; toplar[i].m.matrixAutoUpdate = true; }); fileDur(); },
    get klasik() { return !kuy; },
    get say() { return [HB.say, HK.say]; },
  };
  kam.px = kam.py = kam.pz = 0; pota.ox = pota.oy = pota.egim = pota.panoE = 0; pota.tut = false;
  let cem = 0, cemV = 0, pan = 0, panoV = 0; const tut = {x: 0, y: 0, t: 0};

  /* ================= top: esneme, ezilme, alev ================= */
  function olcek(x, y, k, dik) { const a = dik * (y * y) + k * x * x, b = (k - dik) * x * y, d = dik * (x * x) + k * y * y; return M2.set(a, b, 0, 0, b, d, 0, 0, 0, 0, dik, 0, 0, 0, 0, 1); }
  function topCiz(t, d, dt, o) {
    const m = t.m; if (!t.canli) { d.al = 0; d.hal = null; d.gx = 0; m.matrixAutoUpdate = true; return; }
    const v = t.elde ? 0 : hypot(t.v.x, t.v.y), yanar = !t.olu && !t.sayi, hal = !yanar ? d.hal : t.alev || t.elde && o.alev ? HAL.super : t.tam ? HAL.tam : t.kat > 1 ? HAL.altin : t.yan ? HAL.kor : o.kat == 4 ? HAL.mavi : o.kat == 3 ? HAL.alev : o.kat == 2 ? HAL.kor : null;
    // dosdoğru filenin içinden insin: yalnız görünüş, fizik aynı
    if (t.sayi && t.yas - t.sayiT < .5) { const Y = (pota.y + pota.oy - t.p.y) / .95 / potaBoy(pota), X = pota.x + pota.ox; if (Y > -.1 && Y < 1.05) { const l = mix(.16, .02, cl(Y, 0, 1)) * (potaBoy(pota) > 1.7 ? 4 : 1), h = X + cl(t.p.x - X, -l, l) - t.p.x; d.gx += (h - d.gx) * (1 - exp(-dt * 55)); } } else d.gx *= exp(-dt * 6);
    const x = t.p.x + d.gx, y = t.p.y; m.position.x = x;
    if (t.elde) m.matrixAutoUpdate = true;
    else {
      d.uz += (cl((v - 8.5) / 13, 0, 1) * .3 - d.uz) * (1 - exp(-dt * 22)); d.sqT += dt; const q = d.sqT < .5 ? d.sq * exp(-d.sqT * 11) * cos(d.sqT * 26) : 0;
      if (d.uz < .012 && abs(q) < .012) m.matrixAutoUpdate = true;
      else { m.matrixAutoUpdate = false; const s = m.scale.x; Q1.setFromEuler(m.rotation); m.matrix.makeRotationFromQuaternion(Q1); if (s != 1) m.matrix.premultiply(M.makeScale(s, s, s)); if (v > .1) m.matrix.premultiply(olcek(t.v.x / v, t.v.y / v, 1 + d.uz, 1 - d.uz * .42)); if (q) m.matrix.premultiply(olcek(d.nx, d.ny, 1 - q, 1 + q * .55)); const kay = max(0, q) * t.r; m.matrix.setPosition(x - d.nx * kay, y - d.ny * kay, 0); m.matrixWorldNeedsUpdate = true; }
    }
    // alev
    d.al += ((hal && yanar ? 1 : 0) - d.al) * (1 - exp(-dt * (yanar ? 9 : 16))); if (hal) d.hal = hal; if (d.al < .03) { if (!yanar) d.hal = null; if (!hal) return; }
    const h = d.hal; if (!h) return; const he = t.elde ? 0 : atan2(t.v.x, -t.v.y); let fa = he - d.aci; fa -= TAU * round(fa / TAU); const ak = 1 - exp(-dt * (t.elde ? 14 : 20)); d.aci += fa * ak; d.egim += (cl(fa * .5, -.35, .35) - d.egim) * (1 - exp(-dt * 12));
    const f = saat * 11 + durum.indexOf(d) * 1.7, i = floor(f), ge = f - i, g = ge * ge * (3 - 2 * ge), boy = (t.elde ? TOP * t.m.scale.x : t.r) * d.al, uz = t.elde ? .72 : .72 + .5 * cl(v / 16, 0, 1), sal = sin(saat * 17) * .16 + d.egim;
    if (h[0] == 'alev') HB.koy(x, y, -.42, d.aci, boy * h[3], boy * h[4] * uz * 1.12, h[5], h[6], HB.no['alev' + i % 3], HB.no['alev' + (i + 1) % 3], g, sal, h[1], h[2], INK, 0);
    else HB.koy(x, y, -.42, d.aci, boy * h[3] * (1 + .05 * sin(saat * 21)), boy * h[4] * (t.elde ? .62 : uz * 1.25), h[5], h[6] || .02, HB.no.kor, HB.no.kor, 0, sal * .6, h[1], h[2], h[6] ? INK : 0xff6a1a, 0);
    if (t.elde || !yanar || v < 2) return;
    // geride kalan parçalar: mağaza kuyruğu ya da alevden kopan diller
    d.ara += dt; if (kuy && !t.alev && t.kat < 2 && !t.yan) return; const ar = h == HAL.kor ? .06 : .042; if (d.ara > ar) { d.ara = 0; const c = -t.v.x / v, s = -t.v.y / v, n = rnd(-.2, .2), p = P.yeni(LIK, h[0] == 'alev' ? 'damla' : 'daire', x + c * .62 - s * n, y + s * .62 + c * n, -.5, h == HAL.kor ? .26 : .34); p.a = d.aci + rnd(-.25, .25); p.vx = -c * v * .12; p.vy = -s * v * .12 + .6; p.sx = p.sy = h[0] == 'alev' ? .15 * h[3] * rnd(.8, 1.2) : rnd(.06, .1); p.A = d.sayac++ % 2 ? h[1] : h[2]; p.B = p.A; p.ic = 0; p.w = h[6] ? .03 : .001; }
  }
  /** Mağaza kuyruğu: seri olmasa da uçan topun ardında */
  const kuyrukIz = (t, d, dt, kat) => { const K = kuy; d.izT = (d.izT || 0) + dt; const ara = K.serit ? .036 : max(K.ara, .02), v = hypot(t.v.x, t.v.y) || 1, nx = -t.v.y / v, ny = t.v.x / v; let sinir = 4;
    while (d.izT > ara && sinir--) { d.izT -= ara; const geri = d.izT; d.sayac++; const kol = K.serit ? K.renk.length : K.sal ? 2 : 1;
      for (let j = 0; j < kol; j++) { const w = K.serit ? (j - (kol - 1) / 2) * .088 : K.sal ? (j ? -1 : 1) * K.sal * sin(d.sayac * .55) : rnd(-.13, .13), p = P.yeni(LIK, K.serit ? 'kare' : K.sekil == 'halka' ? 'daire' : K.sekil, t.p.x - t.v.x * geri + nx * w, t.p.y - t.v.y * geri + ny * w, -.5 - j * .002, K.omur * (K.serit ? .8 : rnd(.75, 1.1))); const s = rnd(K.boy[0], K.boy[1]) * (1 + min(3, kat - 1) * .14);
        p.A = renk(K.renk[K.serit || K.sal ? j : random() * K.renk.length | 0]); p.B = K.sekil == 'halka' ? 0xffffff : p.A; p.ic = K.sekil == 'halka' ? .55 : 0;
        if (K.serit || K.sal) { p.a = atan2(t.v.y, t.v.x); p.sx = K.serit ? v * ara * .62 : s; p.sy = K.serit ? .078 : s; p.w = K.serit ? .001 : .022; } else { p.sx = p.sy = s; p.vx = -t.v.x * .05 + rnd(-.25, .25); p.vy = K.vy * rnd(.6, 1.2); p.g = K.g; p.a = K.sekil == 'kalp' || K.sekil == 'simsek' ? rnd(-.5, .5) : random() * 6; p.d = rnd(-1, 1) * K.don; p.w = .028; } } }
    if (sinir < 0) d.izT = 0; };
  { const eski = E.her; E.her = (dt, o) => { if (kuy && !sus()) for (let i = 0; i < toplar.length; i++) { const t = toplar[i]; if (t.canli && !t.izsiz && !t.elde && !t.olu && !t.sayi && !t.alev && t.kat < 2 && !t.yan) kuyrukIz(t, durum[i], dt, o.kat); } eski(dt, o); }; }

  /* ================= file: düğümleri olan gerçek bir ağ ================= */
  const SUT = 20, SAT = 7, N = SAT * SUT, BOY = .95, px = new Float32Array(N), py = new Float32Array(N), pz = new Float32Array(N), vx = new Float32Array(N), vy = new Float32Array(N), vz = new Float32Array(N), rx = new Float32Array(N), ry = new Float32Array(N), rz = new Float32Array(N);
  const fG = potaP.fileG, fA = fG.attributes.position, bag = []; let ox = 0, oy = 0, birik = 0, uyku = 0;
  for (let s = 0; s < SAT; s++) for (let c = 0; c < SUT; c++) { const i = s * SUT + c, u = s / (SAT - 1), a = c / SUT * TAU, r = CEM * (1 - .5 * u ** .8); rx[i] = sin(a) * r; rz[i] = cos(a) * r; ry[i] = -u * BOY; }
  const bagla = (a, b, k) => bag.push([a, b, hypot(rx[a] - rx[b], ry[a] - ry[b], rz[a] - rz[b]), k]);
  for (let s = 0; s < SAT; s++) for (let c = 0; c < SUT; c++) { const i = s * SUT + c, y = s * SUT + (c + 1) % SUT; if (s) bagla(i, y, .35); if (s < SAT - 1) { bagla(i, i + SUT, .9); bagla(i, y + SUT, .5); bagla(y, i + SUT, .5); } }
  const bA = new Uint16Array(bag.map(b => b[0])), bB = new Uint16Array(bag.map(b => b[1])), bL = new Float32Array(bag.map(b => b[2])), bK = new Float32Array(bag.map(b => b[3]));
  function fileDur() { px.set(rx); py.set(ry); pz.set(rz); vx.fill(0); vy.fill(0); vz.fill(0); ox = pota.x + pota.ox; oy = pota.y + pota.oy; uyku = 0; }
  /** Fileye itme: alt düğümler daha çok alır */
  function durt(ax, ay, g) { uyku = 0; for (let i = SUT; i < N; i++) { const u = floor(i / SUT) / (SAT - 1); vx[i] += ax * g * 6 * u; vy[i] += ay * g * 6 * u; } }
  function file(dt) {
    const X = pota.x + pota.ox, Y = pota.y + pota.oy; let dx = X - ox, dy = Y - oy; ox = X; oy = Y; if (abs(dx) + abs(dy) > .0005) uyku = 0;
    // çember yer değiştirince ağ geride kalır, ama sınırlı: kopup uzamaz
    const kx = cl(dx * .5, -.09, .09), ky = cl(dy * .5, -.07, .07); if (kx || ky) for (let i = SUT; i < N; i++) { const u = floor(i / SUT) / (SAT - 1); px[i] -= kx * u; py[i] -= ky * u; }
    let deg = false; for (let k = 0; k < toplar.length; k++) { const t = toplar[k], d = durum[k]; if (!t.canli || t.elde) continue; const bx = (t.p.x + d.gx - X) / potaBoy(pota), by = (t.p.y - Y) / potaBoy(pota); if (abs(bx) < 1.1 && by < .4 && by > -1.5) deg = true;
      if (t.sayi && !d.alt && by < -1.02) { d.alt = true; uyku = 0; const g = cl(hypot(t.v.x, t.v.y) / 7, .6, 1.3); for (let i = SUT; i < N; i++) { const u = (floor(i / SUT) / (SAT - 1)) ** 1.5; vy[i] += 4.6 * g * u; vx[i] += (px[i] * 5 + cl(t.v.x, -3, 3) * .2) * g * u; vz[i] += pz[i] * 5 * g * u; } } }
    if (deg || abs(cem) > .004) uyku = 0; if ((uyku += dt) > 1.6) return;
    birik = min(birik + dt, .05); const h = 1 / 120, ca = cos(cem), sa = sin(cem) * pota.yon; let adim = 0;
    while (birik >= h) { birik -= h; adim++;
      for (let c = 0; c < SUT; c++) { px[c] = rx[c]; py[c] = rx[c] * sa - .6 * sin(cem) * 1; pz[c] = rz[c]; }
      const so = 1 - 4.2 * h; for (let i = SUT; i < N; i++) { vx[i] = (vx[i] + (rx[i] - px[i]) * 210 * h) * so; vy[i] = (vy[i] + (ry[i] - py[i]) * 210 * h) * so; vz[i] = (vz[i] + (rz[i] - pz[i]) * 210 * h) * so; sX[i] = px[i]; sY[i] = py[i]; sZ[i] = pz[i]; px[i] += vx[i] * h; py[i] += vy[i] * h; pz[i] += vz[i] * h; }
      for (let it = 0; it < 2; it++) {
        for (let b = 0; b < bA.length; b++) { const i = bA[b], j = bB[b], ex = px[j] - px[i], ey = py[j] - py[i], ez = pz[j] - pz[i], l = sqrt(ex * ex + ey * ey + ez * ez) || 1e-4, u = l / bL[b]; if (u > .72 && u < 1.04) continue; const f = (l - bL[b] * (u > 1 ? 1.04 : .72)) / l * bK[b], wi = i < SUT ? 0 : j < SUT ? 1 : .5, wj = j < SUT ? 0 : i < SUT ? 1 : .5; px[i] += ex * f * wi; py[i] += ey * f * wi; pz[i] += ez * f * wi; px[j] -= ex * f * wj; py[j] -= ey * f * wj; pz[j] -= ez * f * wj; }
        if (deg) for (let k = 0; k < toplar.length; k++) { const t = toplar[k]; if (!t.canli || t.elde) continue; const bx = (t.p.x + durum[k].gx - X) / potaBoy(pota), by = (t.p.y - Y) / potaBoy(pota), r = t.r / potaBoy(pota) + .045; if (abs(bx) > 1.1 || by > .5 || by < -1.5) continue;
          for (let i = SUT; i < N; i++) { const ex = px[i] - bx, ey = py[i] - by, ez = pz[i], q = ex * ex + ey * ey + ez * ez; if (q >= r * r) continue; const l = sqrt(q) || 1e-3, f = (r - l) / l; px[i] += ex * f; py[i] += ey * f * .35 - (t.v.y < -2 ? .004 : 0); pz[i] += ez * f; } } }
      for (let i = SUT; i < N; i++) { vx[i] = cl((px[i] - sX[i]) / h, -16, 16); vy[i] = cl((py[i] - sY[i]) / h, -16, 16); vz[i] = cl((pz[i] - sZ[i]) / h, -16, 16); } }
    if (!adim) return; const A = fA.array; for (let s = 0; s < SAT; s++) for (let c = 0; c <= SUT; c++) { const i = s * SUT + c % SUT, k = (s * (SUT + 1) + c) * 3; A[k] = px[i]; A[k + 1] = py[i] + .49; A[k + 2] = pz[i]; } fA.needsUpdate = true;
  }
  const sX = new Float32Array(N), sY = new Float32Array(N), sZ = new Float32Array(N); fileDur(); uyku = 0;
  return E;
}
