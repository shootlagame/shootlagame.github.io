/* Çılgın kurallar: tek oyun içinde kural her 3 baskette bir değişir (11 sn basket gelmezse yine değişir). On kural, hepsi başka görünür, hepsi olağan nişanla girer.
   Kendi rekoru vardır (K.cilgin); ranka ve ana rekora dokunmaz. Oyuncunun seçtiği sahada oynanır. Savunmacı, havadaki ödül ve seri topu bu kipte yoktur.

     const C = cilginKur({scene, toplar, pota, pota2, pota2Ciz, nisanUstte, tane, ses, ekrana, derle, cizim, isilti, gorulen, ben: () => ben, G, D, Z, hedef})
                             isilti(k): sahanın ışıklarını kısar (1 olağan)    gorulen: kartı daha önce görülmüş kurallar; ilk kez gelen kuralın kartı daha uzun durur
     C.ac() / C.kapat()      oyun başında / kipten çıkınca: kapat() değiştirdiği her şeyi eski haline getirir
     C.acik  C.id  C.kural   kip açık mı, süren kural (KURAL tablosundaki anahtar) ve ayarları
     C.fizik  C.saha         saha.fizik ve saha.kural yerine geçer; nişan noktaları da bunu okur, yol hep gerçek yoldur
     C.yerles(ilk, sabit)    potanın ve oyuncunun yeni yeri; gerekiyorsa önce kuralı değiştirir
     C.sayildi()             atış girdi (Üç top'ta üçü birden bir sayılır)
     C.adim(dt, ben, ucan)   süre dolduysa true döner: oyun.js yerles() çağırır. ucan: havada girebilecek top var mı; nişan alınırken de beklenir
     C.ciz(dt, ben)          yalnız görünüş       C.dilYenile()
   Yeni kural: KURAL'a bir satır, IKON'a bir resim, altı sözlüğe cilgin.kural.<ad> ile cilgin.ne.<ad> (ne yapılacağını söyleyen tek satır). Ölçüm: deneme/cilgin.js */
import {T, toon, outline, INK} from './toon.js';
import {TOP, CEM, PX, cl, mix, rnd, yayEgimi, enAzHiz} from './fizik.js';
import {t as yazi} from './dil.js';
const {PI, sin, cos, abs, min, max, exp, sqrt, floor} = Math;
export const KAC = 3, BEKLE = 11;                    // kaç baskette bir değişir; basketsiz kaç saniyede değişir

/* r: top yarıçapı, k: pota boyu, g: yerçekimi, ruzgar: yatay ivme, zipla: yerden dönüş, sek: top yere kaçıncı değişte ölür, olc: oyuncunun boyu, uc: üç topun arasındaki açı
   nokta: nişan noktalarının boyu, ek: basketin kazandırdığı süreye çarpan, css: kartın rengi, arka: [desen, renk, renk, güç] */
export const KURAL = {
  devpota: {k: 2, ek: .85, css: '#ff9ecb', arka: [1, 0xff5fa8, 0xffa6d0, .62]},
  devtop:  {r: .55, k: 1.4, css: '#ffc44d', arka: [1, 0xff9a2e, 0xffcf5a, .62]},
  ay:      {g: 5.5, zipla: .8, ek: 1.3, css: '#c3b1ff', arka: [2, 0x150d45, 0x5a3aa8, .94]},
  firtina: {ruzgar: 2.3, nokta: 1.7, ek: 1.1, css: '#a9d3e8', arka: [3, 0x2f4968, 0x5d7f9e, .8]},
  balon:   {ek: 1.1, css: '#9fe0ff', arka: [6, 0x4fb9f2, 0x8fd8ff, .75]},
  ikipota: {css: '#ffb38a', arka: [4, 0xff6a4a, 0x3f8cff, .55]},
  uctop:   {uc: .075, ek: .9, css: '#b8ec8c', arka: [5, 0x2fae62, 0x86dd6a, .6]},
  zipzip:  {zipla: .9, yuvarlan: 1, sek: 4, nokta: 1.75, ek: 1.1, css: '#ff9edf', arka: [6, 0xc44fd6, 0xe88af0, .58]},
  minik:   {olc: .42, css: '#ffe27a', arka: [1, 0x37b9b0, 0x86e3cf, .58]},
  gece:    {gece: true, css: '#9aa4e8', arka: null},
};
export const SIRA = Object.keys(KURAL), KOLAY = ['devpota', 'devtop'], ZOR = ['firtina', 'balon'];

/* ---------- resimler ---------- */
const M_ = '#1b0f2b', c_ = (x, y, r, f = '#ff7a2c', w = 3) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="${M_}" stroke-width="${w}"/>`, p_ = (d, f = 'none', w = 3, s = M_) => `<path d="${d}" fill="${f}" stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const top_ = (x, y, r, w = 3) => c_(x, y, r, '#ff7a2c', w) + p_(`M${x - r} ${y}h${2 * r}M${x} ${y - r}v${2 * r}M${x - r * .68} ${y - r * .72}q${r * .72} ${r * .72} 0 ${r * 1.44}M${x + r * .68} ${y - r * .72}q${-r * .72} ${r * .72} 0 ${r * 1.44}`, 'none', w * .6);
const cem_ = (x, y, r) => p_(`M${x - r} ${y}l${r * .35} ${r}h${r * 1.3}l${r * .35} ${-r}M${x - r * .45} ${y}l${r * .25} ${r}M${x + r * .45} ${y}l${-r * .25} ${r}`, '#fff', 2) + `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * .26}" fill="#fff3dc" stroke="${M_}" stroke-width="6"/><ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * .26}" fill="none" stroke="#ff4b2e" stroke-width="2.600"/>`;
const adam_ = (x, y, s) => c_(x, y - 5 * s, 3.4 * s, '#ffcf9f', 2.4) + p_(`M${x - 3 * s} ${y + 5 * s}v${-4 * s}q${3 * s} ${-3.4 * s} ${6 * s} 0v${4 * s}z`, '#ffc44d', 2.4);
const kutu_ = s => `<svg viewBox="0 0 48 48" aria-hidden="true">${s}</svg>`;
/** Aynı kalemle çizilen kip resimleri: kip sayfası, ana sayfa düğmesi ve açılış kartı (arayuz.js) */
export const KIP_RESIM = {
  ana: kutu_(p_('M19 4h10M24 4v6M39 11l3 3', 'none', 4) + c_(24, 27, 17, '#fff6e6') + `<path d="M24 27V13a14 14 0 0 1 13.300 18.300z" fill="#ff5a36"/>` + p_('M24 27V15M24 27l7 4', 'none', 3) + top_(11, 38, 7.5, 2.4)),
  mac: kutu_(top_(24, 9, 7, 2.4) + adam_(12, 34, 1.7) + adam_(36, 34, 1.7).replace('#ffc44d', '#4f97ea').replace('#ffcf9f', '#b5764c')),
  hafta: kutu_(`<rect x="4" y="8" width="40" height="36" rx="7" fill="#fff6e6" stroke="${M_}" stroke-width="3"/><path d="M5.500 19v-4a5.500 5.500 0 0 1 5.500-5.500h26a5.500 5.500 0 0 1 5.500 5.500v4z" fill="#ff5a36"/>` + p_('M4 19h40M14 4v8M34 4v8', 'none', 3) + cem_(24, 28, 10)),
  cilgin: kutu_(p_('M39 27h4V13', 'none', 3) + c_(43, 10, 4, '#ff4b5a', 2.4) + `<rect x="4" y="7" width="35" height="37" rx="8" fill="#c23fd6" stroke="${M_}" stroke-width="3"/><rect x="9" y="15" width="25" height="19" rx="4" fill="#fff6e6" stroke="${M_}" stroke-width="2.600"/>` + top_(21.5, 24.5, 7, 2.2) + p_('M13 39h17', 'none', 3, '#ffc44d')),
  serbest: kutu_(c_(24, 24, 20, 'none', 7) + `<circle cx="24" cy="24" r="20" fill="none" stroke="#3fd36c" stroke-width="3.400"/>` + top_(24, 24, 12.5, 2.8)),
};
/** Kip kartındaki ve ilk açılıştaki büyük resimler: her biri o kipte ne yapıldığını gösterir */
const sahne_ = (zemin, s) => `<svg viewBox="0 0 120 80" aria-hidden="true"><rect width="120" height="80" fill="${zemin}"/>${s}</svg>`, yazi_ = (y, x, b, m, r = '#fff6e6') => `<text x="${x}" y="${b}" font-family="Titan,sans-serif" font-size="${m}" text-anchor="middle" fill="${r}" stroke="${M_}" stroke-width="${m * .2}" paint-order="stroke" stroke-linejoin="round">${y}</text>`, pano_ = (x, y, s) => `<rect x="${x - 9 * s}" y="${y - 21 * s}" width="${18 * s}" height="${15 * s}" rx="${2 * s}" fill="#fff6e6" stroke="${M_}" stroke-width="3"/>` + cem_(x, y, 9 * s), kol_ = (d, r) => p_(d, 'none', 13) + p_(d, 'none', 7, r), tel_ = (x, n) => `<rect x="${x - 17}" y="7" width="34" height="60" rx="7" fill="#4b2f7a" stroke="${M_}" stroke-width="3.500"/>` + pano_(x, 33, 1.1) + yazi_(n, x, 61, 15, '#ffc44d');
export const KIP_SAHNE = {
  ana: sahne_('#ffe3a1', p_('M36 6h12M42 6v8', 'none', 4) + c_(42, 44, 27, '#fff6e6', 4) + `<path d="M42 44V21a23 23 0 0 1 21.900 30z" fill="#ff5a36"/>` + p_('M42 44V24M42 44l12 7', 'none', 4) + pano_(96, 46, 1.5) + top_(84, 13, 8, 2.4) + yazi_('+', 86, 77, 19, '#7ff09a') + p_('M101 60v3', 'none', 3) + c_(101, 70, 7, '#7ff09a', 2.6) + p_('M101 70v-4M101 70h3', 'none', 2)),
  mac: sahne_('#ffc9bb', kol_('M20 66L12 46M36 66L46 40', '#ffcf9f') + adam_(27, 60, 3.5) + top_(49, 31, 9.5, 2.6) + kol_('M84 66L76 24M102 66L109 24', '#b5764c') + adam_(93, 60, 3.5).replace('#ffc44d', '#4f97ea').replace('#ffcf9f', '#b5764c') + yazi_('VS', 60, 72, 19)),
  cilgin: sahne_('#d9a2f5', p_('M0 80L60 40 24 80zM120 80L60 40 92 80zM0 0L60 40 0 34zM120 0L60 40 120 34zM44 0L60 40 78 0z', '#c77df0', 0) + cem_(60, 38, 38) + top_(60, 15, 11, 2.6) + top_(30, 14, 8, 2.4) + top_(90, 14, 8, 2.4)),
  hafta: sahne_('#b6efe5', tel_(31, 24) + tel_(89, 31) + yazi_('?', 60, 50, 26)),
  serbest: sahne_('#cdf3a8', c_(42, 40, 29, 'none', 9) + `<circle cx="42" cy="40" r="29" fill="none" stroke="#3fd36c" stroke-width="5"/>` + top_(42, 40, 18, 3) + p_('M93 40c-6-9-17-9-17 0s11 9 17 0 17-9 17 0-11 9-17 0z', 'none', 9) + p_('M93 40c-6-9-17-9-17 0s11 9 17 0 17-9 17 0-11 9-17 0z', 'none', 4, '#fff6e6')),
};
export const IKON = {
  devpota: kutu_(top_(24, 9, 5.5, 2.4) + cem_(24, 22, 19)),
  devtop: kutu_(top_(24, 24, 20)),
  ay: kutu_(c_(27, 27, 17, '#d9d3ff') + c_(21, 24, 3.6, '#a99be6', 2) + c_(33, 33, 4.6, '#a99be6', 2) + top_(11, 11, 7, 2.4) + p_('M39 5v6M36 8h6', 'none', 2.6)),
  firtina: kutu_(p_('M4 17h25a6.500 6.500 0 1 0-6-8.500M4 26h35M8 35h23a5.500 5.500 0 1 1-5 7.500', 'none', 7) + p_('M4 17h25a6.500 6.500 0 1 0-6-8.500M4 26h35M8 35h23a5.500 5.500 0 1 1-5 7.500', 'none', 2.6, '#fff')),
  balon: kutu_(p_('M14 21l8 10M24 19v12M34 21l-8 10', 'none', 2) + c_(13, 13, 8, '#ff4b5a') + c_(35, 13, 8, '#4f97ea') + c_(24, 11, 9, '#ffd23f') + cem_(24, 33, 12)),
  ikipota: kutu_(cem_(12, 14, 9) + cem_(36, 24, 9) + top_(17, 37, 6.5, 2.4)),
  uctop: kutu_(top_(24, 13, 9.5, 2.6) + top_(13, 33, 9.5, 2.6) + top_(35, 33, 9.5, 2.6)),
  zipzip: kutu_(p_('M3 41q21-9 42 0v4H3z', '#ff8fe0') + p_('M7 14q8 1 14 22Q27 12 40 11', 'none', 2.8) .replace('/>', ' stroke-dasharray="1 5.500"/>') + top_(38, 12, 7.5, 2.4)),
  minik: kutu_(top_(31, 17, 14) + adam_(11, 35, 1.5)),
  gece: kutu_(`<rect x="3" y="3" width="42" height="42" rx="11" fill="#1f1950" stroke="${M_}" stroke-width="3"/>` + c_(24, 25, 15, '#ffe27a', 0) + top_(24, 25, 9.5, 2.6)),
};

/* ---------- arkadaki resim ve öndeki karanlık: birer dörtgen ---------- */
const ARKA = `uniform vec3 uA,uB;uniform float uG,uT,uM;uniform vec2 uO;varying vec2 vP;
float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}
void main(){vec2 p=vP;float k=0.;vec3 c;
 if(uM<1.5){vec2 q=p-uO;float a=atan(q.y,q.x)*2.546+uT*.12;k=step(.5,fract(a));c=mix(uA,uB,k);}
 else if(uM<2.5){c=mix(uB,uA,floor(clamp(p.y/11.+.1*sin(p.x*.5),0.,1.)*4.+.5)/4.);vec2 g=floor(p*1.25),f=fract(p*1.25)-.5;float r=h(g);if(r>.62){vec2 o=(vec2(h(g+3.),h(g+7.))-.5)*.55;vec2 d=abs(f-o);float s=(.05+.13*h(g+11.))*(.75+.25*sin(uT*2.+r*40.));if(d.x+d.y+3.*sqrt(d.x*d.y)<s)c=vec3(1.,.95,.72);}}
 else if(uM<3.5){float b=floor(clamp(p.y/11.+.06*sin(p.x*1.1+uT*2.),0.,1.)*4.+.5)/4.;c=mix(uB,uA,b);}
 else if(uM<4.5){float e=p.x+.35*sin(p.y*2.4);c=e<0.?uB:uA;if(abs(e)<.09)c=vec3(1.,.95,.86);}
 else if(uM<5.5){vec2 q=mat2(.707,-.707,.707,.707)*p*1.7+vec2(uT*.25,0.);float d=length(fract(q)-.5);c=d<.1+.03*p.y?uB:uA;}
 else {float y=p.y*.62-uT*.28+.28*sin(p.x*1.15+uT*.5);c=fract(y)<.5?uA:uB;}
 float a=uG*smoothstep(.35,3.2,p.y);if(a<.01)discard;gl_FragColor=vec4(c,a);
 #include <colorspace_fragment>
}`;
const KARA = `uniform vec4 uL[5];uniform float uG;varying vec2 vP;
void main(){float a=1.;for(int i=0;i<5;i++){float d=distance(vP,uL[i].xy)/max(uL[i].z,1e-3);a=min(a,d<1.?0.:d<1.28?.45:1.);}
 gl_FragColor=vec4(.012,.008,.06,a*uG);}`;

export function cilginKur(o) {
  const {scene, toplar, pota, pota2, G, D, Z, hedef, ses} = o, $ = i => document.getElementById(i);
  const fizik = {yercekimi: 17, zipla: .7, yuvarlan: .86, sek: 0, r: 0, get ruzgar() { return this.r; }, set ruzgar(_) {}}, sahaK = {potaErken: 0, sureEk: 0, basketEk: 0, hizCarpan: 1};
  let torba = [], adet = 0, tur = 0, say = 0, bos = 0, saat = 0, k = KURAL.devpota, kurulu = null, guc = 0, dondur = 0, donT = -1, kgV = 0, karaG = 0, ucusG = 0, kartSn = 1.9;
  /** Olağan bir yay çemberin ön kenarına çarpmadan girer mi. Alçaktan atan (Nine) yakındaki yüksek ya da geniş potaya giremezdi: orada oyuncu uzaklaşır, sonra pota alçalır */
  function acikYay(hx, hy, bx, yon, b) {
    const s = k.olc || 1, pay = (k.r || TOP) - TOP, dx = abs(hx - bx - yon * (b.x * s + pay * .8)), dy = hy - (b.y * s + pay), g = fizik.yercekimi, x = dx - CEM * pota.k, e = yayEgimi(dx, dy, enAzHiz(dx, dy, g) * 1.07, g), q = (dx * e - dy) / dx / dx, az = ((k.r || TOP) + .05 * pota.k + .07) ** 2; if (x < .4) return false;
    for (let i = 1; i < 40; i++) { const X = dx * i / 40, u = X - x, w = X * e - X * X * q - dy; if (u * u + w * w < az) return false; } return true;
  }
  const C = {acik: false, id: '', no: 0, fizik, saha: sahaK, sayac: 0, get kural() { return k; }, get topR() { return C.acik && k.r || TOP; }, get uc() { return C.acik && k.uc || 0; }, get sek() { return C.acik && k.sek || 0; }, get nokta() { return .72 * (k.nokta || 1); }, get iki() { return C.acik && k == KURAL.ikipota; }};

  /* ---------- parçalar: ilk açılışta bir kez kurulur ---------- */
  function kur() {
    const P = kurulu = {}, ekle = m => { m.visible = false; m.frustumCulled = false; scene.add(m); return m; }, duz = (renk, ek) => new T.MeshBasicMaterial({color: renk, fog: false, ...ek}), Q = new T.Matrix4(), V = 'varying vec2 vP;';
    P.arka = ekle(new T.Mesh(new T.PlaneGeometry(44, 24), new T.ShaderMaterial({transparent: true, depthWrite: false, uniforms: {uA: {value: new T.Color()}, uB: {value: new T.Color()}, uG: {value: 0}, uT: {value: 0}, uM: {value: 1}, uO: {value: new T.Vector2()}}, vertexShader: V + 'void main(){vP=position.xy+vec2(0.,12.);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: V + ARKA.replace('varying vec2 vP;', '')}))); P.arka.position.set(0, 12, -2.9); P.arka.renderOrder = -2;
    P.kara = ekle(new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({transparent: true, depthTest: false, depthWrite: false, uniforms: {uL: {value: Array.from({length: 5}, () => new T.Vector4(9, 9, 0, 0))}, uG: {value: 0}, uE: {value: 1}}, vertexShader: 'uniform float uE;' + V + 'void main(){vP=vec2(position.x*uE,position.y);gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: KARA}))); P.kara.renderOrder = 15;
    // fırtına: yatay hız çizgileri
    P.ruz = ekle(new T.InstancedMesh(new T.SphereGeometry(1, 8, 6), duz(0xffffff), 20)); outline(P.ruz, 2.5); P.ruzL = Array.from({length: 20}, (_, i) => ({x: rnd(-6, 6), y: .5 + i * .5 + rnd(0, .3), z: -rnd(1, 2.4), v: rnd(13, 20), s: rnd(.5, 1.15)}));
    // balonlar ve ipleri
    P.bal = ekle(new T.InstancedMesh(new T.SphereGeometry(.56, 18, 14), toon(0xffffff), 3)); [0xff4b5a, 0xffd23f, 0x4f97ea].forEach((c, i) => P.bal.setColorAt(i, new T.Color(c))); outline(P.bal, 4.5); P.ip = ekle(new T.InstancedMesh(new T.CylinderGeometry(.022, .022, 1, 5), duz(INK), 3));
    // esnek zemin: üst yüz ve ön kenar tek ağ
    const c = document.createElement('canvas'); c.width = 512; c.height = 128; const x = c.getContext('2d'); x.fillStyle = '#ff7fd0'; x.fillRect(0, 0, 512, 128); x.fillStyle = '#ffd0f0'; for (let i = 0; i < 4; i++) { x.beginPath(); x.moveTo(i * 128 + 12, 8); x.lineTo(i * 128 + 60, 8); x.lineTo(i * 128 + 92, 50); x.lineTo(i * 128 + 60, 92); x.lineTo(i * 128 + 12, 92); x.lineTo(i * 128 + 44, 50); x.fill(); } x.fillStyle = '#c23f9a'; x.fillRect(0, 98, 512, 30); x.fillStyle = '#1b0f2b'; x.fillRect(0, 0, 512, 5); x.fillRect(0, 94, 512, 6); x.fillRect(0, 122, 512, 6);
    const d = new T.CanvasTexture(c); d.colorSpace = T.SRGBColorSpace; d.wrapS = T.RepeatWrapping; const N = 56, yer = new Float32Array((N + 1) * 9), uv = [], ix = []; for (let j = 0; j < 3; j++) for (let i = 0; i <= N; i++) uv.push(i / N * 4, [1, .25, 0][j]); for (let j = 0; j < 2; j++) for (let i = 0; i < N; i++) { const a = j * (N + 1) + i, b = a + N + 1; ix.push(a, b, a + 1, a + 1, b, b + 1); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(yer, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(ix); P.zem = ekle(new T.Mesh(g, duz(0xffffff, {map: d}))); P.zemN = N; P.dal = {x: 0, t: 9, g: 0}; zeminKur(true);
    // Ay başlığı: yüze dönük yuvarlak cam
    P.kask = ekle(new T.Group()); const cam = new T.Mesh(new T.CircleGeometry(.76, 36), duz(0xbfe8ff, {transparent: true, opacity: .2, depthWrite: false})), hal = new T.Mesh(new T.RingGeometry(.74, .81, 40), duz(INK)), ic = new T.Mesh(new T.RingGeometry(.69, .745, 40), duz(0xe9f7ff)), par = new T.Mesh(new T.RingGeometry(.52, .6, 16, 1, 1.9, .75), duz(0xffffff)), yaka = new T.Mesh(new T.TorusGeometry(.42, .1, 8, 20), toon(0xe9f7ff)); outline(yaka, 3.5); yaka.rotation.x = PI / 2; yaka.position.set(0, -.68, -.7); cam.renderOrder = 3; P.kask.add(cam, hal, ic, par, yaka);
    // Üç top: eldeki topun yanındaki iki eş
    P.yan = [0, 1].map(() => { const m = toplar[0].m.clone(true); return ekle(m); }); P.Q = Q;
    // kart ve rozet
    const e = document.createElement('div'); e.id = 'cilgin'; e.innerHTML = '<div id="cRozet"><i></i><b></b><u><s></s><s></s><s></s></u></div><div id="cKart" role="status" hidden><div><i></i></div><p><b></b><span></span></p><em></em></div>'; $('sozler').before(e); P.dom = e;
    // gölgelendiriciler ve dokular şimdi hazırlansın: kural ilk kez değişirken oyun takılmasın
    pota2.acik = true; o.pota2Ciz(); o.nisanUstte(true); const gizle = o.derle(); o.cizim(); gizle(); pota2.acik = false; o.pota2Ciz(); o.nisanUstte(false); o.cizim();
  }
  let isikN = 0, en = 1; function isik(x, y, r) { if (isikN > 4) return; const p = o.ekrana(x, y); kurulu.kara.material.uniforms.uL.value[isikN++].set(p.x * en, p.y, r * 2 / D.boy, 0); }
  function zeminKur() {
    const P = kurulu, A = P.zem.geometry.attributes.position, N = P.zemN, d = P.dal, en = D.yari + 3; for (let i = 0; i <= N; i++) { const x = (i / N * 2 - 1) * en, q = x - d.x, y = .06 + (d.t < 1.2 ? max(-.05, d.g * exp(-q * q * .9) * sin(d.t * 24 - abs(q) * 2.2) * exp(-d.t * 4.5)) : 0); A.setXYZ(i, x, y, -1.5); A.setXYZ(N + 1 + i, x, y, 1.15); A.setXYZ(2 * N + 2 + i, x, 0, 1.2); } A.needsUpdate = true;
  }

  /* ---------- kural seçimi ---------- */
  function karistirT() { const L = SIRA.slice(); for (let i = L.length - 1; i > 0; i--) { const j = Z.r() * (i + 1) | 0; [L[i], L[j]] = [L[j], L[i]]; } return L; }
  function sec() {
    Z.yer(9000 + ++tur); if (!torba.length) { torba = karistirT(); if (torba[0] == C.id) torba.push(torba.shift()); if (tur == 1) { const i = torba.findIndex(a => KOLAY.includes(a)); torba.unshift(...torba.splice(i, 1)); while (ZOR.includes(torba[1])) torba.push(...torba.splice(1, 1)); } }
    uygula(torba.shift());
  }
  function uygula(id) {
    C.id = id; k = KURAL[id]; C.no++; C.sayac = say = 0; bos = 0; Object.assign(fizik, {yercekimi: k.g || 17, zipla: k.zipla || .7, yuvarlan: k.yuvarlan || .86, sek: k.sek || 0, r: 0}); sahaK.hizCarpan = k.g ? sqrt(k.g / 17) : 1;
    pota.k = k.k || 1; pota.balon = id == 'balon'; pota2.acik = id == 'ikipota'; if (G.top) G.top.r = C.topR; if (G.hizli) return; const P = kurulu; guc = 0; if (k.arka) { const u = P.arka.material.uniforms; u.uM.value = k.arka[0]; u.uA.value.set(k.arka[1]); u.uB.value.set(k.arka[2]); } if (k.gece) o.nisanUstte(true); else o.nisanUstte(false); kartAc();
  }
  /* ---------- yazı: kol çekilmiş gibi dönen kart, sonra saatin altında küçük rozet ---------- */
  const yazR = () => { const [i, b, u] = kurulu.dom.children[0].children; i.innerHTML = IKON[C.id]; kurulu.dom.children[0].classList.toggle('sol', fizik.r < 0); b.textContent = yazi('cilgin.kural.' + C.id); [...u.children].forEach((s, j) => { s.className = j < C.sayac ? 'd' : ''; }); kurulu.dom.style.setProperty('--ck', k.css); };
  function kartAc() {
    const P = kurulu, r = P.dom.children[0], e = P.dom.children[1], son = donT >= 0, ilk = C.no == 1, yeni = !o.gorulen.includes(C.id); if (yeni) o.gorulen.push(C.id); kartSn = ilk ? 3.2 : yeni ? 2.8 : 1.9; P.dom.hidden = false; P.dom.style.setProperty('--ck', k.css); r.classList.add('bekle'); const L = SIRA.filter(a => a != C.id).sort(() => Math.random() - .5).slice(0, 6); e.querySelector('i').innerHTML = L.map(a => IKON[a]).join('') + IKON[C.id]; e.querySelector('b').textContent = yazi('cilgin.kural.' + C.id); e.querySelector('span').textContent = yazi('cilgin.ne.' + C.id); e.querySelector('em').textContent = ilk ? yazi('kip.cilgin.ne') : '';
    e.hidden = false; e.className = ''; void e.offsetWidth; e.className = 'v'; e.style.setProperty('--ks', kartSn + 's'); e.classList.toggle('sol', fizik.r < 0); donT = 0; dondur = 0; if (!son) yazR();
  }
  function kartAdim(dt) {
    if (donT < 0) return; const once = donT; donT += dt; for (const a of [.02, .11, .21, .33]) if (once < a && donT >= a) ses.dugme();
    if (once < .5 && donT >= .5) { ses.gorev(); yazR(); } const son = kartSn; if (once < son - .2 && donT >= son - .2) kurulu.dom.children[0].classList.remove('bekle'); if (donT >= son) { donT = -1; kurulu.dom.children[1].hidden = true; }
  }

  /* ---------- oyunun çağırdıkları ---------- */
  Object.assign(C, {
    ac() { if (!kurulu) kur(); C.temiz(); C.acik = true; torba = []; adet = tur = C.no = 0; C.id = ''; },
    /** Bir kuralın bıraktığı her iz silinir */
    temiz() {
      pota.k = pota.kg = 1; pota.balon = pota2.acik = false; if (pota2.g) o.pota2Ciz(); Object.assign(fizik, {yercekimi: 17, zipla: .7, yuvarlan: .86, sek: 0, r: 0}); sahaK.hizCarpan = 1; for (const t of toplar) { t.r = TOP; t.m.scale.setScalar(1); } guc = karaG = ucusG = kgV = 0; donT = -1;
      const P = kurulu; if (!P) return; for (const m of [P.arka, P.kara, P.ruz, P.bal, P.ip, P.zem, P.kask, ...P.yan]) m.visible = false; P.dom.hidden = true; P.dom.children[1].hidden = true; o.nisanUstte(false); o.isilti(1);
    },
    kapat(ben) { if (ben) { ben.olc = 1; ben.topPay = 0; } if (!C.acik) return; C.acik = false; C.temiz(); k = KURAL.devpota; },
    yerles(ilk, sabit) {
      if (!sabit) { adet++; if (ilk || C.sayac >= KAC || bos >= BEKLE) sec(); } Z.yer(5000 + adet); const id = C.id, Y = D.yari, dik = innerWidth < innerHeight, K = pota.k, s = id == 'ikipota' ? 1 : Z.r() < .5 ? 1 : -1;
      const tavan = D.boy - D.taban - D.ust - (dik ? innerHeight < 700 ? 118 : 132 : 104) / D.px - (id == 'balon' ? 3.9 : 1.6 * K), hy = (a, b) => { b = cl(b, 3, max(3, tavan)); return mix(min(a, b), b, Z.r()); }, en = Y - PX * K - (K > 1.7 ? .75 : id == 'balon' ? .75 : .4);
      pota.yon = s; pota.mx = pota.my = 0; pota.hz = 1; pota.hx = s * Z.ar(min(1.3, en - .3), en); pota.hy = hy(3.2, 5.2); let hx = -s * Z.ar(.6, min(Y - .9, 1.5 + C.no * .35));
      if (id == 'devpota') pota.hy = hy(3.7, 4.7); else if (id == 'devtop') pota.hy = hy(3.4, 4.8); else if (id == 'minik') pota.hy = hy(3.3, 4.7);
      else if (id == 'balon') { pota.hy = hy(4, 5.2); pota.my = 1.7; pota.mx = .35; pota.hz = .6; if (!sabit) pota.t = Z.ar(0, 40); }
      else if (id == 'ikipota') { const a = hy(3, 3.7), b = hy(4.3, 5.6), u = Z.r() < .5, q = pota.x < 0 ? -1 : 1; pota.yon = q; pota.hx = q * Z.ar(2.2, 2.55); pota.hy = u ? a : b; pota2.hx = -q * Z.ar(2.2, 2.55); pota2.hy = u ? b : a; pota2.yon = -q; hx = Z.ar(-.3, .3);   // her pota kendi yanında kalır: yakin() ikisini değiştirmiş olabilir
        if (C.sayac == 0 && !sabit) { pota2.x = -q * (Y + 2); pota2.y = pota2.hy; pota2.don = q > 0 ? PI - .5 : .5; } }
      if (id == 'firtina' && !sabit) { fizik.r = (Z.r() < .5 ? -1 : 1) * k.ruzgar; kurulu.dom.children[0].classList.toggle('sol', fizik.r < 0); kurulu.dom.children[1].classList.toggle('sol', fizik.r < 0); }
      if (id != 'ikipota' && abs(hx - pota.hx) < 3.2) hx = pota.hx - s * 3.2; hedef.x = cl(hx, -Y + .7, Y - .7); const b = o.ben().birakma();
      if (id == 'ikipota') { for (const p of [pota, pota2]) for (let i = 0; i < 24 && !acikYay(p.hx, p.hy, hedef.x, p.yon, b); i++) if (abs(p.hx) < Y - PX - .4) p.hx += p.yon * .1; else p.hy = max(2.9, p.hy - .15); }
      else for (let i = 0; i < 40 && !acikYay(pota.hx, pota.hy, hedef.x, s, b); i++) if (abs(hedef.x) < Y - .7) hedef.x = -s * min(Y - .7, abs(hedef.x) + .1); else pota.hy = max(2.9, pota.hy - .15);
    },
    /** Çift potada hangisine yakınsa o "pota" olur: basket, efekt ve sallanma hep doğru yerde çıkar. İkisi eş olduğu için değişim görünmez */
    yakin(x) { if (!pota2.acik || abs(x - pota2.x) >= abs(x - pota.x)) return; for (const a of ['x', 'y', 'hx', 'hy', 'yon', 'don']) { const b = pota[a]; pota[a] = pota2[a]; pota2[a] = b; } for (const t of toplar) { const b = t.alt, c = t.yk; t.alt = t.alt2; t.alt2 = b; t.yk = t.yk2; t.yk2 = c; } },
    sayildi() { C.sayac++; bos = 0; if (!G.hizli) yazR(); },
    adim(dt, ben, ucan) {
      saat += dt; const a = 1 - exp(-dt * 12); ben.olc += ((k.olc || 1) - ben.olc) * a; ben.topPay += ((k.r || TOP) - TOP - ben.topPay) * a;
      // Ay'da hafifçe havada durur, esnek zeminde yaylanır; nişan alırken yatışır ki noktalar oynamasın
      const h = G.cek ? .25 : 1; ucusG += ((k.g ? 1 : k.sek ? h : 0) - ucusG) * (1 - exp(-dt * 7)); C.taban = k.g ? ucusG * (.42 + .16 * sin(saat * 1.9)) : k.sek ? ucusG * .2 * abs(sin(saat * 5.2)) : ucusG * .3;
      if (pota2.acik) { pota2.x += (pota2.hx - pota2.x) * (1 - exp(-dt * 9)); pota2.y += (pota2.hy - pota2.y) * (1 - exp(-dt * 9)); pota2.don = mix(pota2.don, pota2.yon > 0 ? .5 : PI - .5, 1 - exp(-dt * 9)); }
      if (G.hal == 'oyun') bos += dt; return bos >= BEKLE && G.hal == 'oyun' && !G.cek && !G.sakli && !G.duduk && !ucan;
    },
    /** Oyun bitti: rozet kalkar, bitiş kartının arkasında kural görünür kalır */
    bitti() { if (kurulu && C.acik) { donT = -1; kurulu.dom.hidden = true; } },
    sekti(t, v) { if (kurulu) { const d = kurulu.dal; if (v > 2) { d.x = t.p.x; d.t = 0; d.g = min(.5, v * .04); } } },
    ciz(dt, ben) {
      const P = kurulu, id = C.id, Q = P.Q; kartAdim(dt); { const h = min(dt, .033); kgV += ((pota.k - pota.kg) * 260 - kgV * 15) * h; pota.kg += kgV * h; if (abs(pota.k - pota.kg) < .002 && abs(kgV) < .02) { pota.kg = pota.k; kgV = 0; } } o.pota2Ciz();
      guc += ((k.arka ? 1 : 0) - guc) * (1 - exp(-dt * 7)); P.arka.visible = !!k.arka && guc > .02; o.isilti(1 - .9 * guc); if (P.arka.visible) { const u = P.arka.material.uniforms; u.uG.value = k.arka[3] * guc; u.uT.value = saat % 600; u.uO.value.set(pota.x, pota.y); }
      if (P.ruz.visible = id == 'firtina') { const y = fizik.r > 0 ? 1 : -1, en = D.yari + 2.5; for (let i = 0; i < 20; i++) { const r = P.ruzL[i]; r.x += y * r.v * dt; if (r.x * y > en) { r.x = -y * en - y * rnd(0, 2); r.y = rnd(.6, 10); } Q.makeScale(r.s, .03, .03).setPosition(r.x, r.y + sin(r.x * 1.3 + i) * .12, r.z); P.ruz.setMatrixAt(i, Q); } P.ruz.instanceMatrix.needsUpdate = true; if (random() < dt * 9) o.tane(-y * en, rnd(.5, 7), rnd(-1.4, .5), y * rnd(8, 13), rnd(-1.5, 1.5), 0, rnd(.06, .12), 1.1, 1, random() < .5 ? '#8fcf5a' : '#ffb347'); }
      if (P.bal.visible = P.ip.visible = pota.balon) { const X = pota.x + pota.ox + cos(pota.don) * PX * .55, Yy = pota.y + pota.oy + 1.55, z = -sin(pota.don) * PX * .8; for (let i = 0; i < 3; i++) { const x = (i - 1) * .74 + sin(saat * 1.6 + i) * .06, y = 1.15 + (i == 1 ? .42 : 0) + sin(saat * 2.1 + i * 2) * .05; P.bal.setMatrixAt(i, Q.makeScale(1, 1.14, 1).setPosition(X + x, Yy + y, z + (i == 1 ? -.3 : 0))); const u = y - .6, l = Math.hypot(x, u), a = Math.atan2(-x, u); Q.makeRotationZ(a); Q.scale(vS.set(1, l, 1)).setPosition(X + x / 2, Yy + u / 2, z); P.ip.setMatrixAt(i, Q); } P.bal.instanceMatrix.needsUpdate = P.ip.instanceMatrix.needsUpdate = true; }
      if (P.zem.visible = !!k.sek) { P.dal.t += dt; zeminKur(); }
      if (P.kask.visible = !!k.g) { const b = ben.kemik.bas.position, s = max(1, (ben.olcu.carp.basR + .34) / .76); P.kask.position.set(ben.x + ben.yon * b.x * ben.olc, (b.y + .04) * ben.olc, .72); P.kask.scale.set(ben.yon * s, s, s); }
      const y3 = !!k.uc && !!G.top; for (let i = 0; i < 2; i++) { const m = P.yan[i]; if (!(m.visible = y3)) continue; const t = G.top, q = t.m.scale.x * .92; m.material = t.m.material; m.scale.setScalar(q); m.position.set(t.p.x + (i ? .36 : -.36), t.p.y + .4, -.12); m.rotation.set(0, .8 + i, .5); }
      karaG += ((k.gece ? 1 : 0) - karaG) * (1 - exp(-dt * 9)); if (P.kara.visible = karaG > .02) { const u = P.kara.material.uniforms, L = u.uL.value; en = innerWidth / innerHeight; u.uE.value = en; u.uG.value = .9 * karaG; isikN = 0; isik(pota.x, pota.y + .25, 1.25 + .04 * sin(saat * 5)); for (const t of toplar) if (t.canli && !t.olu) isik(t.p.x, t.p.y, t.elde ? 1.35 : 1.15); if (!G.top) isik(ben.x, 1.6, .9); while (isikN < 5) L[isikN++].z = 0; }
    },
    dilYenile() { if (kurulu && C.acik) { yazR(); kurulu.dom.children[1].hidden = true; } },
    /** Deneme için: sıradaki kural bu olsun */
    zorla(id) { torba.unshift(id); C.sayac = KAC; },
  });
  C.taban = 0; const vS = new T.Vector3(), random = Math.random; return C;
}
