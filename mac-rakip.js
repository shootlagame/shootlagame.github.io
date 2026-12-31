/* Karşılaşma rakipleri: sekiz kişilik ve onları oynatan akıl. Ekran bilmez.
   Akıl yalnız bir insanın ekranda görebileceğini, bir insan kadar GEÇ görür: rakibin yerini, çömelmesini, sıçramasını, topu ve saati.
   Rakibin nişanını, girdilerini ve tohumu bilmez. Kararı girdiye çevirir: kural modülü için karşıdaki insandan farkı yoktur.

     const b = createRakip(m, 1, beceri(R, ayar), tohum);   her tikte m.adim()'dan ÖNCE b.dusun()
     beceri(seviye 0..1, huy) -> sayılar                    seviye tek zorluk düğmesidir */
import {KIT, TIK, G, HIZ_EN, KURAL} from './mac-kural.js';
import {RENK, css, uzaklik, anaAlan} from './forma.js';
import {t as yaz, yaziBagla} from './dil.js';
const {min, max, abs, hypot, sqrt, sign} = Math, cl = (x, a, b) => min(b, max(a, x)), mix = (a, b, k) => a + (b - a) * k;

/* huy: dik yayı diklik sevgisi, feyk şut feyki isteği, atla görünce zıplama isteği, tahmin beklemeden zıplama (sn başına), ara savunma uzaklığı, sabir şutu bekletme
   gorunum: karakter.js'teki gövde (boşsa kit ile aynı; gövde ölçüleri kitinkiyle aynı olmalı)
   takim: forma.js takımı, maçta giydiği; forma: [gövde, şerit, numara] rozet, takımdan çıkar
   tempo: nişanda bekleme ağırlıkları [hızlı, olağan, uzun]; hep aynı anda zıplayan bu yüzden tutturamaz (deneme/ezber.mjs)   el: şutunun titremesi, 1 olağan
   az: zorlanan oyuncuya karşı süre buradan uzar (sureAz)
   uzan: oyuncunun şutu hemen çıktığı için savunmada eline eklenen pay
   guc: insan modelinden beş oyuncuya karşı ölçülen güç puanı (deneme/mac-turnuva.js yazar); kolaydan zora sıralı */
export const RAKIPLER = [
  {id: 'cirak', kit: 'yedi', gorunum: 'mavi', seviye: 0.4, uzan: 0.06, az: 0.5, guc: -116, zor: 1, takim: {f: 'mavi', f2: 'krem', s: 'lacivert', no: 13}, huy: {dik: .1, feyk: .08, atla: .55, tahmin: .3, ara: 1.7, sabir: 1.2, tempo: [.1, .75, .15], el: 1.9}},
  {id: 'boncuk', kit: 'nine',    seviye: 0.42, uzan: 0.2, az: 0.43, guc: -92, zor: 1, takim: {f: 'krem', f2: 'mor', s: 'bordo', a: 'pembe', no: 65}, huy: {dik: .8, feyk: .15, atla: .45, tahmin: .15, ara: 2, sabir: 1.4, tempo: [.2, .4, .4], el: 0.75}},
  {id: 'yayli', kit: 'yay',     seviye: 0.35, uzan: 0.15, az: 0.45, guc: 35, zor: 2, takim: {f: 'limon', f2: 'yesil', s: 'yesil', a: 'pembe', no: 1}, huy: {dik: .3, feyk: .12, atla: .95, tahmin: .7, ara: 1.35, sabir: .8, tempo: [.3, .5, .2], el: 1.1}},
  {id: 'dev', kit: 'iri',     seviye: 0.62, uzan: 0.05, az: 0.47, guc: 80, zor: 2, takim: {f: 'bordo', f2: 'sari', s: 'sari', a: 'duman', no: 50}, huy: {dik: .4, feyk: .18, atla: 0.6, tahmin: .2, ara: 1.3, sabir: 1.1, tempo: [.15, .55, .3], el: 1.35}},
  {id: 'simsek', kit: 'firtina', seviye: 0.22, uzan: 0.2, az: 0.42, guc: 88, zor: 3, takim: {f: 'kirmizi', f2: 'sari', s: 'lacivert', a: 'sari', no: 3, d: 'simsek'}, huy: {dik: .2, feyk: .2, atla: .85, tahmin: .45, ara: 1.5, sabir: 0.35, tempo: [.35, .35, .3], el: 0.5}},
  {id: 'teneke', kit: 'robo',    seviye: 0.72, uzan: 0.16, az: 0.45, guc: 147, zor: 3, takim: {f: 'gumus', f2: 'turuncu', s: 'duman', a: 'turuncu'}, huy: {dik: .5, feyk: .35, atla: .75, tahmin: .1, ara: 1.6, sabir: 0.7, tempo: [.3, .4, .3], el: 0.85}},
  {id: 'minare', kit: 'kule',    seviye: 0.82, uzan: 0.12, az: 0.45, guc: 168, zor: 4, takim: {f: 'yesil', f2: 'krem', s: 'krem', a: 'turuncu', no: 22}, huy: {dik: .45, feyk: .45, atla: .7, tahmin: .15, ara: 1.45, sabir: 0.5, tempo: [.35, .45, .2], el: 0.4}},
  {id: 'usta', kit: 'keskin',  seviye: 0.74, uzan: 0.18, az: 0.44, guc: 228, zor: 4, takim: {f: 'turkuaz', f2: 'sari', s: 'lacivert', no: 10, d: 'cizgili'}, huy: {dik: .5, feyk: .65, atla: .75, tahmin: .2, ara: 1.5, sabir: 0.6, tempo: [.3, .35, .35], el: 0.55}},
];
export {anaAlan};
const rozetYap = r => { const t = r.takim, a = anaAlan(r.gorunum || r.kit); return [css(RENK[t[a]].hex), css(RENK[t[a == 'f' ? 'f2' : 'f']].hex), String(t.no ?? '01')]; };
for (const r of RAKIPLER) r.forma = rozetYap(r);
/* yazılar o anki dilin sözlüğünden: rakip.<kimlik>. Formasında adı yazan rakiplerde bir de 'forma' vardır (ayağının altındaki tabela) */
for (const r of RAKIPLER) { const y = `rakip.${r.id}.`; yaziBagla(r, {ad: y + 'ad', oz: y + 'oz', soz: y + 'soz', kazan: y + 'kazan', kaybet: y + 'kaybet'}); if (!['boncuk', 'teneke'].includes(r.id)) yaziBagla(r.takim, {ad: y + 'forma'}); }
const YEDEK = [['kirmizi', 'krem', 'lacivert'], ['mavi', 'krem', 'lacivert'], ['yesil', 'krem', 'lacivert'], ['sari', 'mor', 'mor'], ['krem', 'kirmizi', 'bordo'], ['mor', 'sari', 'lacivert']], ESIK = 70;
/** Rakibin bu maçta giyeceği takım. benimRenk: oyuncunun ana rengi (0xrrggbb). Yakınsa rakip yedek formasını giyer */
export function rakipTakimi(r, benimRenk) {
  const a = anaAlan(r.gorunum || r.kit), fark = t => uzaklik(RENK[t[a]].hex, benimRenk); if (fark(r.takim) >= ESIK) return r.takim;
  const L = YEDEK.map(([ana, ek, sort]) => ({...r.takim, [a]: ana, [a == 'f' ? 'f2' : 'f']: ek, s: sort})).filter(t => t[a] != r.takim[a]); return L.find(t => fark(t) >= ESIK * 1.4) || L.sort((x, y) => fark(y) - fark(x))[0];
}
export const takimRozeti = (r, takim) => rozetYap({...r, takim});
/** Rakibin karşılaşma merdivenindeki yeri, 0..18 (rank.js guc('mac') ile aynı ölçek) */
export const rankGuc = g => Math.min(18, Math.max(0, (g + 116) / 19));
export const ZORLUK = {get 1() { return yaz('zorluk.z1'); }, get 2() { return yaz('zorluk.z2'); }, get 3() { return yaz('zorluk.z3'); }, get 4() { return yaz('zorluk.z4'); }}, rakipBul = id => RAKIPLER.find(r => r.id == id) || RAKIPLER[0];
export const GOSTER = {bas: .4, az: .17, cok: .65};
const ORTA = {dik: .4, feyk: .2, atla: .75, tahmin: .2, ara: 1.5, sabir: .9, tempo: [.3, .4, .3], el: 1, goster: GOSTER.bas};
/** Seviyeden insan sayıları. Tepki insan altına (0,24 sn) hiç inmez */
export function beceri(seviye, huy = ORTA, uzat = 0) {
  const s = cl(seviye, 0, 1.15), alt = cl(-seviye, 0, .3), h = {...ORTA, ...huy};
  return {hata: (mix(.225, .06, min(1, s ** .8)) + alt * .35) * h.el, acele: (mix(1.05, .32, s) + alt) * h.sabir, cekis: mix(.42, .2, s), tepki: mix(.42, .26, min(1, s)), oynama: .05, dik: h.dik, feyk: h.feyk * mix(.4, 1, s), atla: h.atla * mix(.6, 1, s), tahmin: h.tahmin, ara: h.ara + (1 - s) * .15,
    okur: mix(.45, .97, s), ongoru: mix(.1, .95, s), pay: mix(.05, .3, s), tempo: h.tempo, goster: h.goster, uzat, ogren: s, sup: mix(.35, .95, s)};
}

export function createRakip(m, ben, B, tohum = 7) {
  let z = (tohum * 7919 + 13) >>> 0; const r = () => { z = (z + 0x6D2B79F5) >>> 0; let t = z; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }, u = () => r() + r() - 1, iki = p => r() < p;
  const s = m.s, su = s.o[ben], o = s.o[1 - ben], k = KIT[su.kit], N = 80, g = Array.from({length: N}, () => ({hal: 0, y: 0, vy: 0, aralik: 0, cek: 0, sic: 0, px: 0, py: 0}));
  const gir = (type, x, y, b) => m.girdi({t: s.t, player: ben, type, x, y, b});
  let hucumTik = -1, plan = null, evre = 0, bek = 0, sonGit = 0, araHedef = B.ara, gordu = 0, tutus = 0, feykSay = 0, sutSay = 0, sicOnce = 0, tepki = 0, sonFeyk = 0, sonSic = -99, cekK = 1, okuSu = -1, okuD = -1, enAz = .3;
  const yeniTepki = () => max(.22, B.tepki + u() * B.oynama * 1.6) * TIK | 0; tepki = yeniTepki();
  /** Şut planı: hangi hızla, hangi yayla. gecmeli: savunmacının üstünden aşmalı mı */
  function planla(gor) {
    const P = s.pota, e = m.cikis(ben), yon = su.yon, sav = m.savunmaVar() && !su.alev; let ex = su.hedef + yon * k.tx, best = null, hx = s.potaBos ? P.hx : P.nx, hy = s.potaBos ? mix(gor.py, P.y, abs(gor.px - P.hx) < .5 ? .5 : 1) : P.ny; if (s.potaBos && abs(P.y - P.hy) > P.oy + .3) hy = P.hy;
    const alcak = su.sup && k.sup == 'uzunkol'; if (alcak) { hx = P.x; hy = P.y; }
    const d = abs(hx - ex), dy = hy - e.y, v0 = sqrt(G * (dy + hypot(d, dy))), kat = [1.03, 1.08, 1.15, 1.24, 1.36, 1.5], bas = r() < B.dik ? 2 : r() < .5 ? 1 : 0;
    for (let i = bas; i < kat.length; i++) {
      const v = min(HIZ_EN, v0 * kat[i]), A = G * d * d / (2 * v * v), q = d * d - 4 * A * (A + dy); if (q < 0) continue; const t = (d + sqrt(q)) / (2 * A), vx = v / hypot(1, t); best = {vx: vx * yon, vy: vx * t, sure: d / vx};
      if (!sav || gor.hal == 2) break;
      const o1 = KIT[o.kit], ax = gor.aralik - k.tx - o1.eX, T = max(.02, ax / vx), y = e.y + vx * t * T - G * T * T / 2, el = o1.kalca + o1.eY - .1 + (B.dik > .6 ? .75 : gor.hal == 1 ? min(1, gor.y + .3) : .35) + o1.eR + .3 + B.pay; if (y > el) break;
    }
    // oynayan potayı öngörme
    if (best && P.oy && !alcak) { const f = P.faz + best.sure / k.topZaman / 3.6, w = x => { x -= x | 0; return x < .5 ? 16 * x * (.5 - x) : -16 * (x - .5) * (1 - x); }, ek = (P.hy + w(f) * P.oy - hy) * B.ongoru; best.vy += ek / best.sure; }
    if (!best) return null; const h = B.hata * k.nokta ** -.35 * (su.sup && k.sup == 'gorus' ? .5 : 1), c = 1 + u() * h * .8, a = u() * h * .75, ca = Math.cos(a), sa = Math.sin(a); return {x: (best.vx * ca - best.vy * sa) * c, y: (best.vx * sa + best.vy * ca) * c};
  }
  /* Rakip de oyuncu gibi atar: nişan duruşunda bekler, top bir anda çıkar. Bekleme her şutta yeniden seçilir: hızlı, olağan, uzun. Ağırlıklar rakibin huyudur;
     akıllı rakip karşısındakinin alışkanlığını da sayar: erken zıplayanı bekletir ve feyk atar, bekleyene hızlı atar. */
  let erkenZ = 0, denk = 0, izT = 0, izZ = 0;
  const izle = () => { const el = s.hucum == ben && s.elde && su.cek > .2; if (el) { if (!izT) izZ = 0; izT++; if (o.hal == 1 && !izZ && izT < .6 * TIK) izZ = 1; } else if (izT) { erkenZ = erkenZ * .8 + izZ; denk = denk * .8 + 1; izT = 0; } };
  const alis = () => denk ? (erkenZ + 1) / (denk + 2) * 2 - 1 : 0;      // -1 hep bekliyor, 1 hep hemen zıplıyor
  const cikar = () => max(.12, B.goster + B.uzat + u() * .07) * TIK | 0;                    // elin kalkmasından topun çıkmasına
  function bekleme() {
    if (!m.savunmaVar() || su.alev) return r() * .15 * TIK | 0;
    const a = alis() * B.ogren * .8, w = [B.tempo[0] * (1 - a), B.tempo[1], B.tempo[2] * (1 + a)]; let x = r() * (w[0] + w[1] + w[2]);
    if ((x -= w[0]) < 0) return r() * .12 * TIK | 0; if ((x -= w[1]) < 0) return (.2 + r() * .45) * TIK | 0; return (.7 + r() * .7) * TIK | 0;
  }
  function hucum(gor) {
    if (hucumTik < 0) { hucumTik = s.t; plan = null; evre = 0; }
    if (su.guc >= 1 && !su.sup && s.faz == 'oyun' && s.elde && iki(B.sup / 60)) gir('super');
    if (!s.elde || su.kalkis) { evre = 0; bek = (B.acele * (.55 + r() * .9)) * TIK | 0; sonFeyk = 0; return; }
    const acil = s.faz == 'oyun' && s.sure < (.55 + r() * .25) * TIK, sav = m.savunmaVar() && !su.alev;
    if (evre == 0) { if (--bek > 0 && !acil && !(sav && gor.hal == 2 && iki(B.okur ** 2 / 20))) return; plan = planla(gor); if (!plan) return; cekK = .6 + r() * .9; enAz = .22 + r() * .28; evre = 1; bek = 0; }
    if (evre == 1) {                                       // çekiş büyür: rakip bunu görür
      bek++; const n = B.cekis * TIK * cekK, q = min(1, bek / n); if (bek % 6 == 0 || q == 1) { const l = hypot(plan.x, plan.y), h = q * l / l; gir('aim', plan.x * h, plan.y * h); }
      if (q >= 1) { evre = 2; bek = bekleme(); } if (!acil) return;
    }
    if (evre == 2) {
      if (!s.potaBos) return;                              // pota hala son topu bekliyor
      if (sav && !acil) {
        if (gor.hal != 1) okuSu = -1; else if (okuSu < 0) okuSu = iki(B.okur ** 2 * .6) ? 1 : 0;      // her sıçramayı bir kez okur ya da kaçırır
        if (okuSu == 1 && gor.y > .25 && gor.vy > -3) { bek = max(bek, 4); return; }   // havada: inmesini bekle
        if (gor.hal != 2) okuD = -1; else if (okuD < 0) okuD = !sonFeyk && iki(B.okur ** 2 * .5) ? 1 : 0;      // feyki yedirdikten sonra acele etmez

        if (okuD == 1) bek = 0;                       // yerde: hemen at
        else if (!sonFeyk && gor.hal == 0 && bek < .25 * TIK && s.sure > 2 * TIK && iki(B.feyk * (1 + alis() * B.ogren * .7))) { const f = (.14 + r() * .1) * TIK | 0; gir('aim', 0, 0, f); sonFeyk = 1; evre = 3; bek = f + (.3 + r() * .5) * TIK | 0; return; }
      }
      if (--bek > 0 && !acil || sav && izT < enAz * TIK && s.sure > .15 * TIK) return; if (sav) { plan = planla(gor) || plan; } gir('shoot', plan.x, plan.y, cikar()); evre = 0; bek = 9;
      return;
    }
    if (evre == 3 && --bek <= 0) { plan = planla(gor); evre = plan ? 1 : 0; bek = B.cekis * TIK * .35 | 0; }
  }
  function savun(gor) {
    hucumTik = -1; if (!m.savunmaVar()) { return; }
    if (s.t - sonGit > 40) { sonGit = s.t; if (iki(.4)) araHedef = B.ara + u() * .35; if (abs(araHedef - su.aralik) > .08) gir('move', araHedef); }
    /* şutu hemen çıkan oyuncuda sıçrama okunamayacak kadar kısa: savunmacı kazanılan süre kadar önce davranır, yani blok penceresi eskisiyle aynı kalır */
    const er = m.erken(1 - ben), sic = er ? g[(s.t - min(max(0, tepki - er), s.t) + N) % N].sic : gor.sic;
    if (sic > sicOnce && (!er || sic == 2 && sicOnce || s.t - sonSic > 40)) { sonSic = s.t; if (sicOnce) feykSay++; if (sic == 2) sutSay++; const oran = feykSay / (feykSay + sutSay + 2); tepki = yeniTepki(); if (su.hal == 0 && iki(B.atla * (sic == 1 ? B.kor ? .45 : .25 : 1) * (1 - min(.8, oran * B.ogren * 1.3)))) gir('jump'); }
    if (!sic && sicOnce == 1) feykSay++; sicOnce = sic;
    if (gor.cek > .3) tutus++; else tutus = 0;
    if (su.hal == 0 && tutus > 10 && !sic && iki(B.tahmin * 4 / TIK)) gir('jump');
  }
  return {beceri: B, dusun() {
    const y = g[s.t % N]; y.hal = o.hal; y.y = o.y; y.vy = o.vy; y.aralik = abs(o.x - su.x); y.cek = o.cek; y.sic = o.kalkis ? 2 : o.feyk ? 1 : 0; y.px = s.pota.x; y.py = s.pota.y;
    izle(); if (s.faz == 'bitti') return; const gor = g[(s.t - min(tepki, s.t) + N) % N];
    if (s.hucum == ben) { if (s.faz == 'oyun' || s.faz == 'gecis') hucum(gor); } else savun(gor);
  }};
}

/* ---------- uyarlanan eşleşme ----------
   Oyuncunun gizli bir güç puanı var; rakiplerinki turnuvadan geliyor (Elo ölçeği). Oyuncunun yüzde 60 kazanacağı rakip aranır:
   kazanınca .8, kaybedince 1.2 adım gidilir, bu iki adım ancak yüzde 60'ta dengelenir. Sonuçlar hep aynı yöndeyse adım büyür
   (iyi oyuncu çabuk yükselir), yön değişince küçülür. Kalan ince fark rakibin "formuyla" kapatılır. */
export const HEDEF = .6, FARK = 70.4, KADEME = 700,   // KADEME: bir birim ayar kaç güç puanı eder (deneme/mac-turnuva.mjs oyuncularıyla ölçüldü)
  olasilik = (a, b) => 1 / (1 + 10 ** ((b - a) / 400));
export const YENI = {guc: -60, adim: 90, son: -1};
/** {rakip, ayar}: ayar seviyeye eklenir (-.35 ... +.08) */
export function rakipSec(guc, son = [], benKit = '') {   // son: son iki maçın rakipleri, hemen yine gelmez
  const hedef = guc - FARK, r = RAKIPLER.filter(r => !son.includes(r.id)).map(r => ({r, f: abs(r.guc - hedef) + (r.kit == benKit ? 40 : 0)})).sort((a, b) => a.f - b.f)[0].r; return {rakip: r, ayar: ayarla(guc, r)};
}
/** Rakibi oyuncunun gücüne biraz yaklaştırır; rakibin kişiliği ve sırası bozulmaz */
export const ayarla = (guc, r) => cl((guc - FARK - r.guc) / KADEME, -.35, .08);
/** Zorlanan oyuncuya rakip yalnız kötü atmaz, topu daha geç de çıkarır */
export const sureAz = (r, ayar) => r.az + max(0, -ayar) * .3;
/** İlk maç: feyk yok, şutlar hep olağan sürede ve biraz geç çıkar */
export const macBecerisi = (r, ayar, acemi) => acemi ? beceri(r.seviye + ayar, {...r.huy, feyk: 0, tempo: [0, 1, 0]}, .1) : beceri(r.seviye + ayar, r.huy);
/** Blok kuralları oyuncunun yanında. DAR: elleri zıplayışın bu hızına kadar yukarıdadır (mac-kural.js dar); TOPAR: boşa zıplayınca çabuk kalkar, feyki yiyen de çoğu şuta yetişir */
export const DAR = -2, TOPAR = .5;
/** Rakibin eli kalktıktan kaç saniye sonra top çıkar (ortalama). Oyuncunun tepkisine uyar: her blokta kısalır, her bloksuz şutta yarısı kadar uzar; böylece herkes üç şuttan birini bloklar */
export const gosterAdim = (g, blok) => cl(g + (blok ? -.034 : .017), GOSTER.az, GOSTER.cok);
export const ayarliGuc = (r, ayar) => r.guc + ayar * KADEME;
/** Maçtan sonra yeni güç kaydı. g: {guc, adim, son}, sonuc: 1 kazandı, 0 kaybetti, .5 berabere */
export function yeniGuc(g, rakipGuc, sonuc) {
  if (sonuc == .5) return {...g}; const p = olasilik(g.guc, rakipGuc), adim = g.son < 0 ? g.adim : cl(g.adim * (g.son == sonuc ? 1.2 : .65), 18, 170);
  return {guc: cl(g.guc + (sonuc ? adim * .8 * cl((1 - p) / .4, .6, 1.6) : -adim * 1.2 * cl(p / .6, .4, 1.4)), -420, 700), adim, son: sonuc};
}
