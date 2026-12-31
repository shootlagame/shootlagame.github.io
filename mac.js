/* Karşılaşmanın sahnesi ve girdisi: kuralları (mac-kural.js) akıtır, iki karakteri ve topları çizer, parmağı girdiye çevirir.
   Karşı taraf bir "kaynak"tır: {dusun()} her tikten önce çağrılır ve m.girdi(...) yazar. Bugün bilgisayar, ileride ağdaki insan.

     const M = createMac({ben: () => ben, kur: () => {...}, cik: () => {...}, bitti: sonuc => 'yazı' | ''});
     M.sec()                      rakip listesini açar
     M.basla(rakipId)             maçı başlatır (rakipId boşsa uyarlanan rakip)
     M.ilerlet(dt); M.ciz(dt)     oyun döngüsünden, yalnız M.acik iken
     M.odak, M.sars               kamera için
     M.super(), M.tus(e), M.boyut()
     M.sonKayit                   {kur, kayit}: son maçın tekrarı (mac-kural.js tekrarla)

     o.renk()                     oyuncunun ana rengi; rakip buna göre forma seçer      o.giydir(k, takım, guc)  rakibi giydirir
     o.kim_() -> {ad, forma}      tabela ve sonuç kartı için oyuncunun adı, küçük forması
     o.iz(top, dt), o.patla(x, y) oyuncunun top izi ve kutlaması; false dönerse buradaki çizilir      o.her(dt)
     o.basladi(guc)               ilk şuttan sonra bir kez: bundan sonra bırakılan maç yenilgidir

   sonuc: {birakti, rakipGuc (0..18), sonuc: 1 | 0 | .5, puan: [ben, rakip], rakip, blok, isabet, deneme, sonAtis, sure, seri}. bitti'nin döndürdüğü yazı sonuç kartında ödül satırı olur. */
import {T} from './toon.js';
import {cekisBoyu, cekisYolu, enAzHiz} from './fizik.js';
import {KARAKTERLER, createKarakter} from './karakter.js';
import {scene, D, pota, toplar, topM, saha, potaCiz, tane, tanelerCiz, nisanCiz, ekrana} from './sahne.js';
import {ses, sesBaslat, titre} from './ses.js';
import * as A from './arayuz.js';
import {createKural, BUYUK, KIT, KURAL, TIK, DT, G, HIZ_EN, HIZ_AZ} from './mac-kural.js';
import {gosterAdim, DAR, TOPAR, createRakip, macBecerisi, sureAz, rakipSec, rakipBul, ayarla, ayarliGuc, yeniGuc, rakipTakimi, takimRozeti, rankGuc} from './mac-rakip.js';
import {sirtDurus} from './forma-ciz.js';
import {MK, macYaz} from './mac-kayit.js';
import {macArayuz} from './mac-arayuz.js';
import {t as yaz} from './dil.js';
import {zamanKur, PAY} from './zaman.js';
import {TOP, CEM, PX} from './fizik.js';
const {min, max, abs, hypot, exp, sin, sqrt, random, sign} = Math, cl = (x, a, b) => min(b, max(a, x)), mix = (a, b, k) => a + (b - a) * k, rnd = (a, b) => a + random() * (b - a);
const FIZIK = {yercekimi: G, ruzgar: 0};                 // maçta her saha aynı oynar: rüzgar ve ay çekimi yok
const RENK = ['#38d6c8', '#ff6a55'], ALEV = ['#ff4a1c', '#ffb02c'], IZ = ['#fff3dc', '#ffc44d'], YILDIZ = ['#ffe27a', '#fff6d0'];
const FEYK_ESIK = .11, DEGME = .07;                                   // bundan kısa çekişten top çıkmaz: feyk sayılır

export function createMac(o) {
  let m = null, s = null, kaynak = null, rakip = null, ayar = 0, ben = null, kar = null, acik = false, durdu = false, birikim = 0, kalan = 0, zaman = 0, sars = 0, bitisT = 0, sonT = 0, sonSaat = 9, sutSonu = null, alcak = 0, bildirildi = false, sirt = false, ciddi = false, takim = null, zipT = -99, yargi = '', halkaT = 0, afisT = 0, afis = null, iz_ = null; const izT = {p: {x: 0, y: 0}, v: {x: 0, y: 0}, izT: 0};
  let isinKim = 0, sers = 0, BEN = 0, AY = 1;                                   // hangi oyuncuyum ve ayna: ekranda ben hep soldayım
  const H = [0, 0], P = [null, null], hop = [{y: 0, v: 0}, {y: 0, v: 0}], top = toplar[toplar.length - 1]; let topB = 0;
  const halkalar = RENK.map(r => { const h = new T.Mesh(new T.RingGeometry(.46, .62, 36), new T.MeshBasicMaterial({color: r, fog: false, transparent: true, opacity: .9, depthWrite: false})); h.rotation.x = -Math.PI / 2; h.position.y = .03; h.visible = false; scene.add(h); return h; });
  const iz = new T.Mesh(new T.TorusGeometry(.6, .05, 6, 28), new T.MeshBasicMaterial({color: 0xfff3dc, fog: false, transparent: true, opacity: .75, depthWrite: false})); iz.rotation.x = Math.PI / 2; iz.visible = false; scene.add(iz);   // potanın gideceği yer
  const U = macArayuz({basla: id => basla(id), kapat: () => { U.secKapat(); if (!acik || bittiMi()) cik(); }, devam: () => dur(false), dur: () => dur(true), bastan: () => { birak(); basla(rakip.id); }, rovans: () => basla(rakip.id), sec: () => sec(), ev: () => cik(), ses: () => { document.getElementById('durSes').click(); U.sesCiz(); }});
  const bittiMi = () => !!m && s.faz == 'bitti';

  /* ---------- akış ---------- */
  function sec() { sesBaslat(); ses.dugme(); const r = rakipSec(MK.g.guc, MK.son, KARAKTERLER[o.kim()] ? o.kim() : ''); U.sec(r.rakip); hazirla(r.rakip); }
  /** Rakibin gövdesini önceden kurar: maç başlarken takılma olmasın */
  function hazirla(r) { const id = r.gorunum || r.kit; if (kar?.id != id) { if (kar) kar.dispose(); kar = createKarakter(id, scene); kar.g.visible = false; } takim = rakipTakimi(r, o.renk()); o.giydir(kar, takim, r.guc); }
  /** Başlamış maçı bırakmak yenilgidir; ilk şuttan önce bırakılan sayılmaz */
  function birak() { if (!acik || !m || bittiMi() || !ciddi) return; ciddi = false; MK.g = yeniGuc(MK.g, ayarliGuc(rakip, ayar), 0); MK.mac++; MK.seri = 0; MK.son = [rakip.id, ...MK.son.filter(x => x != rakip.id)].slice(0, 2); MK.rakip[rakip.id][1]++; macYaz(); const a = s.o[BEN], b = s.o[1 - BEN];
    o.bitti?.({birakti: true, sonuc: 0, puan: [a.puan, b.puan], rakip: rakip.id, rakipGuc: rankGuc(ayarliGuc(rakip, ayar)), blok: a.blok, isabet: a.isabet, deneme: a.deneme, sonAtis: s.son, sure: s.t / TIK, seri: 0}); }
  function basla(id) {
    const g = MK.g.guc; if (id) { rakip = rakipBul(id); ayar = ayarla(g, rakip); } else ({rakip, ayar} = rakipSec(g, MK.son, o.kim()));
    const ilkGiris = !acik; ciddi = false; if (ilkGiris) o.kur(); ben = o.ben(); hazirla(rakip); const kit = KIT[ben.id] ? ben.id : 'yedi', tohum = (random() * 2147483646 | 0) + 1;
    const acemi = MK.mac < 1;   // ilk maç: feyk yok, rakip ağır sıçrar. İlk iki maçta önce oyuncu atar; sonra hep o kovalar, maçın son topu onun olur
    const kurulum = {tohum, kit: [kit, rakip.kit], ilk: MK.mac < 2 ? 0 : 1, kalkAz: [0, acemi ? .6 : sureAz(rakip, ayar)], cabuk: [1 + rakip.uzan, 0], dar: [acemi ? 0 : DAR, 0], topar: [TOPAR, 1], gelis: [0, MK.mac < 2 ? 7 : 5]};
    m = s = null; m = createKural({...kurulum, olay}); s = m.s; kaynak = createRakip(m, 1, macBecerisi(rakip, ayar, acemi), tohum + 1); kaynak.beceri.goster = MK.goster; baglan(0, ilkGiris);
  }
  function baglan(benNo, sicra) {
    BEN = benNo; AY = BEN ? -1 : 1; P[BEN] = ben; P[1 - BEN] = kar; acik = true; durdu = false; birikim = 0; sars = 0; dok = null; sonT = 0; topB = 0; zipT = -99; yargi = ''; afisT = 0; iz_ = null; bildirildi = sirt = false; sonAim = sonGit = -99; sonSaat = 9;
    for (let i = 0; i < 2; i++) { const k = P[i]; k.g.visible = true; k.yat = 0; k.yuk = 1; k.zip = 0; k.vitrin = 0; k.ifade = 'notr'; hop[i].y = hop[i].v = 0; if (sicra || k == kar) k.x = AY * s.o[i].x + (k == kar ? 3 : 0); k.com = k.kos = k.y = 0; k.donus = 0; k.durus(null); H[i] = k.x; halkalar[i == BEN ? 0 : 1].visible = true; }
    for (const t of toplar) { t.canli = t.elde = false; t.m.visible = false; } pota.gor = true; pota.x = AY * s.pota.x; pota.y = s.pota.y; pota.vur = pota.fil = pota.sal = 0; o.efekt.temizle();
    A.superKur(KARAKTERLER[ben.id]); U.ac(true); U.ad(rakip, o.kim_()); hucumYaz(s.hucum, true);
  }
  function dur(a) { if (!acik || bittiMi() || durdu == a) return; durdu = a; dok = null; U.ara(a); }
  function cik() { birak(); for (const t of toplar) t.canli = t.izsiz = false; o.efekt.temizle(); if (ben) ben.z = 0; acik = durdu = false; dok = null; m = s = kaynak = null; U.ac(false); for (const h of halkalar) h.visible = false; iz.visible = false; if (kar) { kar.dispose(); kar = null; } o.potaDur?.(); if (ben) ben.yat = 0; if (top) { top.m.visible = false; top.m.scale.setScalar(1); } nisanCiz(null, null); o.cik(); }

  /* ---------- kuralların haber verdikleri ---------- */
  const X = t => AY * t.x, soz = (y, x, h, tur, alt) => A.soz(y, ekrana(x, h), tur, alt);
  /** Saatin altındaki satır: ikinci devrede kaç sayı eksik olduğu hep görünür */
  function turYaz() { const a = s.o[BEN].puan, b = s.o[1 - BEN].puan; U.tur(s.son ? yaz('mac.sonAtis') : s.hucum == s.ilk ? yaz('mac.devre1') : s.hucum != BEN ? yaz('mac.devre2') : b >= a ? yaz('mac.lazim', {n: b - a + 1}) : yaz('mac.ondesin')); }
  function hucumYaz(h, ilk) {
    const bana = h == BEN, sav = m.savunmaVar(), son = s.son, ikinci = h != s.ilk, a = s.o[BEN].puan, b = s.o[1 - BEN].puan; turYaz();
    const fark = b - a, alt = son ? yaz('mac.tekSut') : bana ? (ikinci ? (fark > 0 ? yaz('mac.gecmen', {n: b}) : yaz('mac.farkiAc')) : yaz('mac.hepSen')) : ikinci ? yaz('mac.koru', {n: a}) : yaz('mac.blokla');
    // son saniyede havada kalan top düşene kadar (en çok .4 sn) afiş bekler; girdi beklemez
    afis = () => U.rol(bana, sav, yaz(bana ? 'mac.hucum' : sav ? 'mac.savunma' : 'mac.bekle'), alt); afisT = !ilk && s.top.some(t => t.c && !t.bitik) ? .4 : 0; if (!afisT) { afis(); afis = null; } document.body.classList.toggle('savunmada', !bana); ipucu();
  }
  function ipucu() {
    const i = MK.ipucu, bana = s.hucum == BEN; if (bana) U.ipucu(i.h < 2 ? yaz('oyun.ipucu') : m.savunmaVar() && i.f < 2 && !s.o[BEN].feykAra ? yaz('mac.ipucuFeyk') : ''); else U.ipucu(m.savunmaVar() && i.s < 3 && MK.mac < 5 ? yaz('mac.ipucuSavun') : '');
  }
  /** Rakibin şutu bitti: elinin ne kadar erken göründüğü oyuncunun tepkisine uyar */
  function gosterUy(blok) { if (!sutSonu || !kaynak?.beceri) return; sutSonu = null; MK.goster = kaynak.beceri.goster = gosterAdim(MK.goster, blok); }
  function olay(ad, a, b) {
    if (!s) return;                                      // kurulurken gelen ilk haber
    if (ad == 'yer') { (saha.id == 'plaj' ? ses.kum : ses.yer)(cl(b / 12, .1, 1)); if (b > 5) for (let i = 0; i < 4; i++) tane(X(a), .1, rnd(-.2, .3), rnd(-1.6, 1.6), rnd(.3, 1), rnd(0, .8), rnd(.06, .13), .35, 0, saha.renk.toz); return; }
    if (ad == 'cember') { ses.cember(cl(b / 9, .15, 1)); pota.vur = min(.3, b * .025); o.efekt.cember(b); return; } if (ad == 'pano') { ses.pano(cl(b / 10, .2, 1)); pota.vur = min(.25, b * .02); o.efekt.pano(b); return; }
    if (ad == 'hucum') { if (s.t > 0) { if (dok) { dok.x = dok.sx; dok.y = dok.sy; dok.dx = dok.dy = 0; dok.t = -1; dok.o = a == BEN ? yol(dok.sy) : 0; dok.taban = s.o[BEN].aralik; } hucumYaz(a); } topB = 0; sonSaat = 9; return; }
    if (ad == 'top') { topB = 0; if (a == BEN) Zk.yeni(); return; }
    if (ad == 'kalkis') { if (a == BEN) { ses.at(); titre(8); for (let i = 0; i < 6; i++) tane(P[a].x, .1, .2, rnd(-2.2, 2.2), rnd(.4, 1.3), rnd(0, .8), rnd(.06, .12), .35, 2, saha.renk.toz); } else halkaT = .3; return; }
    if (ad == 'blok') gosterUy(b == BEN); else if ((ad == 'sayi' || ad == 'kacti') && a == sutSonu) gosterUy(false);
    if (ad == 'at' && a.sahip != BEN && a.yan <= 0 && m.savunmaVar() && kaynak?.beceri) sutSonu = a;
    if (ad == 'at') { if (a.sahip == BEN) { tamTop = tamAt ? a : null; tamAt = false; } if (a.yan <= 0 && a.sahip != BEN) ses.at(); const b = s.o[BEN]; if (a.sahip != BEN && b.hal == 1 && !yargi && b.vy > 0) yargi = yaz('mac.gec'); if (!ciddi && a.sahip == BEN) { ciddi = true; o.basladi?.(rankGuc(ayarliGuc(rakip, ayar))); } return; }
    if (ad == 'zipla') { ses.at(); if (a == BEN) { const r = s.o[1 - BEN]; yargi = r.feyk ? yaz('mac.feykYedin') : r.kalkis ? '' : yaz(s.top.some(t => t.c && !t.bitik) ? 'mac.gec' : 'mac.erken'); } return; }
    if (ad == 'dustu') { if (a == BEN && yargi) soz(yargi, P[a].x, 2.9, 'sure'); if (a == BEN) yargi = ''; if (b) { P[a].tepki('saskin', .7); if (a != BEN && s.hucum == BEN) soz(yaz('mac.dustu'), P[a].x, 2.6, 'sure'); for (let i = 0; i < 6; i++) tane(P[a].x, .1, .2, rnd(-2, 2), rnd(.5, 1.6), rnd(0, .8), rnd(.06, .12), .4, 2, saha.renk.toz); } return; }
    if (ad == 'feyk') { if (a == BEN) { MK.ipucu.f++; ipucu(); } else halkaT = .3; return; }
    if (ad == 'doldu') { if (a == BEN) { ses.dolu(); titre(15); } return; }
    if (ad == 'geri') { ses.odul(); soz(yaz('oyun.birDaha'), X(a), max(2.4, a.y + .8), a.sahip == BEN ? 'odul' : 'kotu'); return; }
    if (ad == 'serildi') { P[a].tepki('saskin', 2.5); return; }
    if (ad == 'super') { (o.superSes || ses.super)(b); titre(b == 'kukre' ? [60, 20, 90] : [20, 30, 20]); P[a].tepki(b == 'kukre' ? 'kukre' : 'mutlu', .8); o.superGor?.(b, P[a]); isinKim = a; const k = KARAKTERLER[P[a].id]; if (a != BEN) soz((k || KARAKTERLER[b == 'alev' ? 'yedi' : 'firtina']).super.ad, P[a].x, 3.4, 'kotu'); for (let i = 0; i < 14; i++) tane(P[a].x, 1.5, 0, rnd(-4, 4), rnd(-1, 5), rnd(-1, 1), rnd(.06, .12), rnd(.4, .8), 6, i % 2 ? '#ffc44d' : '#fff3dc'); return; }
    if (ad == 'sayi') {
      const bana = a.sahip == BEN, x = AY * s.pota.x, y = s.pota.y; pota.fil = 1; pota.sal = cl(AY * a.vx * .06, -.3, .3); ses.file(); ses.basket(bana ? min(9, s.o[a.sahip].isabet) : 0); if (bana) titre(18); P[a.sahip].sevin(); U.puan(s.o[BEN].puan, s.o[1 - BEN].puan, bana ? 0 : 1); turYaz();
      soz('+' + b, x, y + 1.1, bana ? 'puan' : 'puan macKotu', a.sahip != s.hucum || s.sure <= 0 ? yaz('oyun.sonSaniye') : a.alev ? KARAKTERLER.yedi.super.ad : a.uzak && KIT[s.o[a.sahip].kit].uzakEk ? yaz('mac.uzaktan') : '');
      const i = s.top.indexOf(a); if (i >= 0) { esle(i); saha.tepki(bana ? .9 : .5); efO.x = x; efO.y = y; efO.kat = a.alev ? 3 : 1; efO.temiz = bana && !a.degdi && !a.pano; efO.uzak = !!a.uzak && bana; efO.son = a.sahip != s.hucum || s.sure <= 0; efO.renk = saha.renk.kutlama; o.efekt.sayi(toplar[i], efO); } return;
    }
    if (ad == 'blok') {
      const bana = b == BEN, x = X(a), y = a.y; if (bana) yargi = ''; ses.blok(); titre(bana ? [30, 30, 50] : 30); sars = .16; { let i = -1, u = 1.2; s.top.forEach((t, j) => { const q = Math.hypot(X(t.x) - x, t.y - y); if (t.c && q < u) { u = q; i = j; } }); if (i >= 0) { esle(i); o.efekt.blok(toplar[i], P[b]); } } U.puan(s.o[BEN].puan, s.o[1 - BEN].puan, bana ? 0 : 1); turYaz(); P[b].tepki('mutlu', .9); P[1 - b].uzul(); soz(yaz('oyun.blok'), x, y + 2.5, bana ? 'blok' : 'kotu', '+' + KURAL.blokPuan); if (bana && MK.ipucu.s < 3) { MK.ipucu.s++; ipucu(); }
      return;
    }
    if (ad == 'blokcu') { if (a != BEN) { ses.hayir(); titre(20); U.rol(true, true, yaz('mac.blokcu'), yaz('mac.ustunden')); ipucu(); } return; }
    if (ad == 'sonu') { ses.dolu(); U.rol(a == BEN, m.savunmaVar(), yaz('mac.sonlar'), yaz('mac.ucSayi')); return; }
    if (ad == 'duduk') { ses.hayir(); return; }
    if (ad == 'sonatis') { sars = .2; ses.son(); return; }
    if (ad == 'bitti') { if (a == BEN && o.kim_().ad) { sirt = true; ben.durus(sirtDurus(ben, false)); ben.tepki('mutlu', 2); }   // kazanan, kart gelene kadar sırtındaki adı gösterir
      afis = null; ses.duduk(); titre([60, 40, 90]); bitisT = 0; dok = null; U.ipucu(''); document.body.classList.remove('savunmada'); }
  }
  /** Maç sonu: kayıt hemen işlenir, kart son topun yarım saniye ardından gelir */
  function sonuclandir() {
    bildirildi = true; ciddi = false; const a = s.o[BEN], b = s.o[1 - BEN], so = s.kazanan < 0 ? .5 : s.kazanan == BEN ? 1 : 0; MK.g = yeniGuc(MK.g, ayarliGuc(rakip, ayar), so); MK.mac++; MK.son = [rakip.id, ...MK.son.filter(x => x != rakip.id)].slice(0, 2);
    if (so == 1) { MK.kazan++; MK.seri++; MK.enSeri = max(MK.enSeri, MK.seri); MK.rakip[rakip.id][0]++; } else if (so == 0) { MK.seri = 0; MK.rakip[rakip.id][1]++; } macYaz();
    const son = {rakipGuc: rankGuc(ayarliGuc(rakip, ayar)), sonuc: so, puan: [a.puan, b.puan], rakip: rakip.id, blok: a.blok, isabet: a.isabet, deneme: a.deneme, sonAtis: s.son, sure: s.t / TIK, seri: MK.seri}; let odul = null; try { odul = o.bitti?.(son) || null; } catch (e) { console.error(e); }
    if (so == 1) { ses.ac(); ben.sevin(); kar.uzul(); } else if (so == 0) { kar.sevin(); ben.uzul(); }
    M.sonKayit = {kur: m.kur, kayit: m.kayit}; const y = p => p.deneme ? yaz('sayi.yuzde', {n: Math.round(p.isabet / p.deneme * 100)}) : yaz('sayi.yuzde', {n: 0});
    const r = rakip, tk = takim; U.son(() => ({sonuc: so, baslik: yaz(so == 1 ? 'mac.kazandin' : so ? 'mac.berabere' : 'mac.kaybettin'), puan: son.puan, rakip: r, forma: takimRozeti(r, tk), soz: so == 1 ? r.kaybet : so ? yaz('mac.sozBerabere') : r.kazan, sayilar: [[yaz('mac.yuzde'), y(a), y(b)], [yaz('mac.blok'), a.blok, b.blok]], odul}));
  }

  /* ---------- parmak ----------
     Hücumda çek bırak, savunmada dokun ve kaydır. Rol parmak ekrandayken değişirse hareket oradan yeni role geçer. */
  let dok = null; const nis = {x: 0, y: 0, k: 0}, gir = (type, x, y) => m.girdi({t: s.t, player: BEN, type, x, y}), hucumda = () => s.hucum == BEN;
  /** Parmağın değdiği yere göre tam güç yolu (fizik.js cekisYolu); rol değişince parmak aynı kalırsa yeniden sorulur */
  function yol(y) { const c = m.cikis(BEN); return cekisYolu(y, (1.3 * enAzHiz((s.potaBos ? s.pota.hx : s.pota.nx) - c.x, max(0, (s.potaBos ? s.pota.hy : s.pota.ny) + .3 - c.y), G) - HIZ_AZ) / (HIZ_EN - HIZ_AZ)); }
  function hiz(dx, dy) { const w = dok?.o || cekisBoyu(), l = hypot(dx, dy); if (l < 5) return null; const k = cl(l / w, 0, 1), c = m.cikis(BEN), v = min(HIZ_AZ + (HIZ_EN - HIZ_AZ) * k, max(10, 1.55 * enAzHiz(s.pota.x - c.x, max(0, s.pota.y - c.y), G))); nis.x = -dx / l * v * AY; nis.y = dy / l * v; nis.k = k; return nis; }
  /* Yeşil halka: şut hem girecek hem de savunmacı ne yaparsa yapsın yetişemeyecekse yanar. Hayalet top potanın salınımıyla uçar; savunmacı için o ana kadar çıkabileceği en yüksek yer sayılır.
     Kural modülü bunu bilmez: düzeltilen hız olağan bir şut girdisidir, tekrar ve eşitleme bozulmaz */
  const Zk = zamanKur({scene, topR: TOP}), yv = {x: 0, y: 0}; let tamAt = false, tamTop = null, bakV = null; const DALGA = u => { u -= u | 0; return u < .5 ? 16 * u * (.5 - u) : -16 * (u - .5) * (1 - u); };
  function hayalet(vx, vy, blokBak) {
    const c = m.cikis(BEN), a = s.o[BEN], d = s.o[1 - BEN], k = KIT[a.kit], q = KIT[d.kit], O = s.pota, sav = blokBak && m.savunmaVar() && !a.alev, uk = a.sup && k.sup == 'uzunkol', bu = a.sup && k.sup == 'buyuk', kuk = a.sup && k.sup == 'kukre', kalk = a.kalkis || m.kalkSure(BEN), g = KURAL.zipG;
    let x = c.x, y = c.y, px = O.x, py = O.y, faz = O.faz, b = O.b, R = CEM * b; const h = DT * k.topZaman / 2;
    for (let n = 1; n < 220; n++) {
      { const gb = bu && a.supT > n + kalk ? BUYUK : 1; b += (gb - b) * .08; R = CEM * b; }                       // Zuzu'nun ışını sürerken çember geniş, bitince daralır
      if (!uk) { if (!kuk || a.supT <= n + kalk) faz += DT / 3.6; px += (O.hx - px) * .0722565; py += (O.hy + DALGA(faz) * O.oy - py) * .0722565; }
      for (let i = 0; i < 2; i++) {
        const y0 = y; vy -= G * h; x += vx * h; y += vy * h; if (y < TOP) return false;
        if (hypot(x - px + R, y - py) < TOP + .07 || hypot(x - px - R, y - py) < TOP + .07) return false;
        if (abs(x - px - O.yon * PX * b) < TOP + .07 && y > py - .1 && y < py + 1.55 * b + .05) return false;
        if (y0 > py && y <= py) return abs(x - px) < R - .15;
      }
      if (sav && !(d.yat && d.dus > n + kalk)) {                                                                 // Dino'nun yere serdiği savunmacı topa dokunmaz
        const T_ = (n + kalk) * DT, com = d.hal == 2 ? .8 : .12, by = q.kalca - com * q.cok; let yuk;
        if (d.hal == 1) { const u = max(0, T_ - d.gec * DT); yuk = max(0, d.y + d.vy * u - g * u * u / 2); if (!yuk) yuk = .2; } else { const u = min(q.zip / g, max(0, T_ - (d.hal == 2 ? d.dus * DT : 0))); yuk = q.zip * u - g * u * u / 2; }
        const yap = (cx, cy, r) => hypot(x - cx, y - cl(y, cy, cy + yuk)) < r + TOP + .13, ex = d.x + d.yon * q.eX, r = q.eR + (d.hal == 2 ? 0 : q.blokR + rakip.uzan);
        if (yap(ex, by + q.eY - com * q.eCom, r) || yap(d.x + d.yon * q.bX, by + q.bY, q.bR) || yap(d.x, by + q.gBoy, q.gR)) return false;
      }
    }
    return false;
  }
  /** v ekrandaki yöne göredir (hiz() nesnesi) */
  function yesil(v, blokBak = true) {
    if (!v || v.y <= 0 || !s.elde || !s.potaBos || (v.x > 0) != (s.pota.x > m.cikis(BEN).x)) return null;
    for (const o of PAY) { const x = v.x * o, y = v.y * o; if (hypot(x, y) <= HIZ_EN && hayalet(x, y, blokBak)) { yv.x = x; yv.y = y; return yv; } } return null;
  }
  const bak = () => !!yesil(bakV); window.Mz_ = () => Zk.tamMi() && bak();
  const oynar = () => acik && !durdu && !bittiMi() && !U.acik;
  function basildi(e) {
    if (!oynar() || e.target.closest?.('button,.ortu')) return; sesBaslat();
    if (dok) { if (!hucumda()) zipla(); return; }         // ikinci parmak: kaydırırken zıpla
    dok = {id: e.pointerId, x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY, dx: 0, dy: 0, t: e.timeStamp, taban: s.o[BEN].aralik, zipladi: false, o: hucumda() ? yol(e.clientY) : 0};
    // rakip sıçrarken (ya da feykte) parmak .07 sn yana kaymazsa zıplanır (parmak()): kalkmasını beklemek pencerenin üçte birini yerdi, değer değmez zıplamak da kaydırmayı bozardı. Öteki anda dokunuş kaydırma da olabilir, kalkınca karar verilir
    const r = s.o[1 - BEN]; if (!hucumda() && (r.kalkis || r.feyk || r.cek > .2)) dok.bekler = DEGME;
  }
  /** Yerde değilken gelen dokunuş .12 sn saklanır */
  function zipla() { if (s.o[BEN].hal) zipT = s.t; else gir('jump'); }
  function surukle(e) {
    if (!dok || dok.id != e.pointerId || !oynar()) return; dok.sx = e.clientX; dok.sy = e.clientY; dok.dx = e.clientX - dok.x; dok.dy = e.clientY - dok.y;
    if (hucumda()) return; if (!dok.zipladi && !dok.git && dok.dy < -54 && abs(dok.dy) > abs(dok.dx) * 2) { dok.zipladi = true; zipla(); }
    if (abs(dok.dx) > 16) { dok.git = true; dok.bekler = 0; }
  }
  function birakildi(e) {
    if (!dok || dok.id != e.pointerId) return; const d = dok; dok = null; if (!oynar()) return;
    if (hucumda()) { const v = hiz(e.clientX - d.x, e.clientY - d.y); if (v && v.y < 0) { if (s.o[BEN].cek) gir('aim', 0, 0); } else if (v && v.k >= FEYK_ESIK) { tamAt = Zk.tamMi() && !!yesil(v); const z = tamAt ? yv : yesil(v, false); if (z) { v.x = z.x; v.y = z.y; } if (tamAt) { const e = P[BEN].elde; Zk.parla(e.x, e.y); titre(18); } gir('shoot', v.x, v.y); iz_ = {x: v.x, y: v.y}; if (MK.ipucu.h < 2) { MK.ipucu.h++; ipucu(); } } else gir('aim', 0, 0); }
    else if (!d.zipladi && d.t > 0 && e.timeStamp - d.t < 450 && hypot(e.clientX - d.x, e.clientY - d.y) < 18) zipla();
  }
  addEventListener('pointerdown', basildi); addEventListener('pointermove', surukle); addEventListener('pointerup', birakildi); addEventListener('pointercancel', e => { if (dok?.id == e.pointerId) { dok = null; if (oynar() && hucumda()) gir('aim', 0, 0); } });
  document.addEventListener('visibilitychange', () => { if (document.hidden) dur(true); });
  let sonAim = 0, sonGit = 0;
  /** Süren parmağı saniyede en çok 30 girdiye indirir */
  function parmak(dt) {
    if (!dok) return; if (dok.bekler > 0 && !hucumda() && (dok.bekler -= min(dt, .025)) <= 0 && abs(dok.dx) < 9) { dok.zipladi = true; zipla(); } if (hucumda()) { if (s.t - sonAim >= 4) { sonAim = s.t; const v = hiz(dok.dx, dok.dy); if (v && v.k > .03 && v.y >= 0) gir('aim', v.x, v.y);   // aşağı atış yoktur: rol değişirken yukarı kaydıran parmak topu yere atmasın
      } }
    else if (dok.git && s.t - sonGit >= 4) { sonGit = s.t; gir('move', dok.taban - dok.dx / D.px * 1.25); }
  }
  function tus(e) {
    const k = e.key, bas = k == ' ' || k == 'Enter', kac = k == 'Escape' || k == 'p';
    if (U.secAcik) { if (bas) basla(); else if (kac) { U.secKapat(); if (!acik || bittiMi()) cik(); } return; } if (U.sonAcik) { if (bas && sonT > .4) basla(rakip.id); else if (kac) cik(); return; }
    if (durdu) { if (bas || kac) dur(false); return; } if (kac) { dur(true); return; } if (!oynar()) return;
    if (k == ' ') { if (hucumda()) sup(); else zipla(); } else if (k == 'ArrowUp') zipla(); else if (!hucumda() && (k == 'ArrowLeft' || k == 'ArrowRight')) gir('move', s.o[BEN].aralik + (k == 'ArrowLeft' ? .3 : -.3));
  }
  function sup() { if (!oynar() || !hucumda() || s.o[BEN].guc < 1) return false; gir('super'); return true; }

  /* ---------- kare ---------- */
  function ilerlet(dt) {
    if (!acik || durdu || !m) return; dt = min(dt, .1); zaman += dt; birikim += dt; parmak(dt);
    while (birikim >= DT) { birikim -= DT; if (s.faz != 'bitti') kaynak.dusun(); if (zipT >= 0 && !s.o[BEN].hal) { if (s.t - zipT < 15 && !hucumda()) gir('jump'); zipT = -99; } m.adim(); }
    if (afis && ((afisT -= dt) <= 0 || !s.top.some(t => t.c && !t.bitik))) { afis(); afis = null; } halkaT = max(0, halkaT - dt);
    kalan = birikim; if (bittiMi()) { bitisT += dt; if (!bildirildi && bitisT > .55) sonuclandir(); if (bildirildi) sonT += dt; }
    goster(dt);
  }
  /** Kuralın topunu çizim topuna aktarır: efektler ve file onu okur */
  const GY = {x: 0, y: 0};
  /** Topun ekrandaki yeri. İkinci şansta (Maske) kaçtığı yerden ele doğru süzülür */
  function geriYer(t) {
    if (!t.geri) { GY.x = AY * (t.x + t.vx * kalan); GY.y = max(.3, t.y + t.vy * kalan); return; }
    const e = P[t.sahip].elde, u = min(1, (s.t - t.geri + kalan * TIK) / (.3 * TIK)), k = u * u * (3 - 2 * u); GY.x = mix(AY * t.x, e.x, k); GY.y = mix(t.y, e.y, k) + sin(u * Math.PI) * .9;
  }
  const efO = {}, efK = {kat: 1, alev: false, nisan: false};
  function esle(i) {
    const t = s.top[i], g = toplar[i]; if (!g || g == top) return; g.canli = !!t.c; g.tam = t == tamTop; if (!t.c) return; g.elde = false; geriYer(t); g.p.x = GY.x; g.p.y = GY.y; g.v.x = AY * t.vx; g.v.y = t.vy; g.yas = t.yas; g.sayi = !!t.sayi; g.sayiT = t.sayiT; g.olu = !!t.bitik && !t.sayi; g.alev = !!t.alev; g.yan = 0; g.kat = 1; g.izsiz = t.sahip != BEN;
  }
  function goster(dt) {
    const a9 = 1 - exp(-dt * 9), sp = s.o[s.hucum], gucTur = sp.sup ? KIT[sp.kit].sup : '';
    pota.t += dt; pota.x = AY * s.pota.x; pota.y = s.pota.y; pota.b = s.pota.b; pota.yon = AY * s.pota.yon; pota.vur *= exp(-dt * 7); pota.fil *= exp(-dt * 3.2); pota.sal *= exp(-dt * 4);
    for (let i = 0; i < s.top.length; i++) esle(i); topKoy(dt); efK.nisan = !!dok; o.efekt.her(dt, efK);
    potaCiz(a9, s.faz == 'oyun' && s.sure < 3 * TIK && sin(zaman * 14) > 0 ? 1 : 0, gucTur, sp.supT ? KIT[sp.kit].supSure - sp.supT / TIK : 0);
    for (let i = 0; i < 2; i++) karakterCiz(i, dt);
    const ik = P[isinKim]; o.isinCiz?.(ik.x + ik.yon * .1, ik.y + ik.boy * .95, dt);
    iz.visible = !s.potaBos && s.faz == 'gecis'; if (iz.visible) { iz.position.set(AY * s.pota.nx, s.pota.ny, 0); iz.scale.setScalar(1 + .08 * sin(zaman * 14)); }
    o.her(dt); tanelerCiz(dt);
  }
  function topKoy(dt) {
    // toplar
    for (let i = 0; i < s.top.length; i++) {
      const t = s.top[i], g = toplar[i].m; if (!t.c) { g.visible = false; continue; } g.visible = true; g.scale.setScalar(t.yas > 2.3 && t.bitik ? max(.01, (2.6 - t.yas) / .3) : 1); g.material = t.alev ? topM.alev : topM.duz; geriYer(t); g.position.set(GY.x, GY.y, 0); if (t.geri) tane(GY.x, GY.y, -.2, rnd(-.4, .4), rnd(-.4, .4), 0, .16, .35, 0, YILDIZ[i & 1]); g.rotation.z += AY * t.don * dt;
      if (!t.bitik && t.yas < 2 && !(!t.alev && t.sahip == BEN && !t.yan && izle(t, dt))) { const c = t.alev ? ALEV : IZ; for (let j = t.alev ? 3 : 1; j--;) tane(AY * t.x + rnd(-.12, .12), t.y + rnd(-.12, .12), -.1, -AY * t.vx * .08, rnd(.3, 1), 0, rnd(.08, t.alev ? .26 : .15), .3, 0, c[j & 1]); }
    }
  }
  function izle(t, dt) { izT.p.x = AY * t.x; izT.p.y = t.y; izT.v.x = AY * t.vx; izT.v.y = t.vy; return o.iz(izT, dt); }
  /* Ellerin kalkışı hep aynı hızda başlar. Gerçek şutta tam yukarı gider, feykte yarıda kalıp iner: acele etmeyen ayırt eder */
  const KALKAR = .22 * TIK, gecenTik = p => p.kalkis ? p.kalkT - p.kalkis : p.feyk ? p.feykT - p.feyk : -1, kalkisTop = p => max(1, p.kalkT);
  const cizimHal = p => { const n = gecenTik(p); return n < 0 ? -1 : p.kalkis ? min(1, n / min(KALKAR, kalkisTop(p))) : min(.32, n / KALKAR); };
  function karakterCiz(i, dt) {
    const p = s.o[i], k = P[i], q = KIT[p.kit], h = hop[i], hu = i == s.hucum && !bittiMi(), sav = !hu && m.savunmaVar() && !bittiMi(), a = 1 - exp(-dt * 18); k.z = sav ? -.45 : 0;   // savunan yarım adım geride: atanın elleri ve topu önde görünsün
    // gövdenin yeri kuraldan gelir; ilk girişte kenardan koşarak yaklaşır
    const hx = AY * (p.x + p.vx * kalan), fark = hx - k.x; let nx = abs(fark) > .6 ? k.x + sign(fark) * min(abs(fark), 14 * dt) : hx; const v = dt > 0 ? (nx - k.x) / dt : 0; k.x = nx; k.kos += (cl(abs(v) / 5, 0, 1) - k.kos) * (1 - exp(-dt * 14)); k.faz += abs(v) * dt * 2.6; k.yon = AY * p.yon; if (sirt && i == BEN) { const w = 1 - exp(-dt * 16); k.vitrin += (1 - k.vitrin) * w; k.donus += (Math.PI + k.yon * .12 - k.donus) * w; }
    if (hu) { k.yat = max(0, k.yat - dt / .3);
      const u = min(1, cizimHal(p)), ck = u >= 0 ? 0 : p.sakli ? .5 : p.cek, elde = s.elde || p.kalkis;
      if (u >= 0) { const as = cl((gecenTik(p) / TIK - .3) / .3, 0, 1); h.y = KURAL.hop * (1 - (1 - u) ** 3) * (1 - .8 * as * as * (3 - 2 * as));   // uzun beklerken ayağı yere iner, elleri yukarıda kalır
        // yükselişin çoğu ilk .12 sn'de: hem dokunuş karşılık bulur hem savunan erken görür
        h.v = 2.2; } else if (h.y > 0 || h.v > 0) { h.y += h.v * dt; h.v -= 15 * dt; if (h.y <= 0) h.y = h.v = 0; }
      k.y = h.y; k.com += ((h.y > 0 ? 0 : ck * .95 + .06) - k.com) * a; if (!elde) topB = 0; else topB = min(1, topB + dt * 9);
      k.yuk = mix(k.yuk, elde ? 0 : 1, 1 - exp(-dt * (elde ? 12 : 26))); k.canlan(dt); k.tut(ck, k.yuk, zaman);
      // rakip nişanda topu göğsünde tutar: elin kalkışı böyle açıkça görünür (oyuncunun kendi duruşu değişmez)
      if (i != BEN) { alcak += ((elde && u < 0 ? 1 : 0) - alcak) * (1 - exp(-dt * (u < 0 ? 14 : 60))); const gy = k.y + q.kalca - k.com * q.cok + q.bY * .42, gx = q.tx * .95 + .12, w = u >= 0 ? 1 : alcak; if (elde) { const dx = (gx - (k.elde.x - k.x) * k.yon) * w, dy = (gy - k.elde.y) * w; k.elde.x += dx * k.yon; k.elde.y += dy; k.elL.x += dx; k.elR.x += dx; k.elL.y += dy; k.elR.y += dy; } }
      if (u >= 0) { const e = 1 - (1 - u) ** 2, cy = q.cikY || q.ty + KURAL.hop, dx = (q.tx - (k.elde.x - k.x) * k.yon) * e, dy = (cy - k.elde.y) * e; k.elde.x += dx * k.yon; k.elde.y += dy; k.elL.x += dx; k.elR.x += dx; k.elL.y += dy; k.elR.y += dy; }   // eller topla birlikte çıkış yerine yükselir
      k.kur(.14 + ck * .12);
      const g = top.m; g.visible = !!elde; if (elde) { g.material = p.alev ? topM.alev : topM.duz; g.scale.setScalar(max(.01, topB * (2 - topB))); g.position.copy(k.elde); g.rotation.set(0, .4, .2); }
    } else {
      h.y = h.v = 0; k.yuk = 1; k.yat = cl(k.yat + (p.yat && p.dus > 40 ? dt / .22 : -dt / .3), 0, 1); if (k.yat > .9 && (sers -= dt) <= 0) { sers = .07; o.efekt.sersem(k.x - k.yon * k.boy * .62, 1.15, zaman * 7); } const yer = p.hal == 2 && !p.yat, gec = p.hal == 1 && p.gec > 0; k.y = max(0, p.y + (p.hal == 1 && !p.gec ? p.vy * kalan : 0)); k.com += ((yer ? .8 : gec ? .4 : p.hal == 1 ? 0 : sav ? .12 + .05 * sin(zaman * 5 + i) : .06) - k.com) * (yer ? 1 - exp(-dt * 26) : a); k.canlan(dt);
      if (sav) { k.savun(zaman, i); const e = k.y + q.kalca - k.com * q.cok + q.eY - k.com * q.eCom - (yer ? .7 : i == BEN && m.kur.dar[0] && p.hal == 1 && !p.gec ? .7 * cl((m.kur.dar[0] + .6 - p.vy) / 2.4, 0, 1) : 0); k.elL.y = e; k.elR.y = e + .04; } else { k.tut(0, 1, zaman); const e = k.y + q.kalca + .25; k.elL.set(.42, e, .3); k.elR.set(-.28, e, -.34); }
      k.kur(.1); if (bittiMi() && i == s.hucum) top.m.visible = false;
    }
    const r = halkalar[i == BEN ? 0 : 1], sc = (1 - min(.45, k.y * .35)) * (i == BEN ? 1 : 1 + 1.6 * halkaT);   // rakip sıçrayınca (feykte de) halkası atar
    r.position.z = k.z;  r.position.x = k.x; r.scale.set(sc, sc * .8, 1);
  }
  function ciz(dt) {
    if (!acik || !m) return; sars *= exp(-dt * 6); const bana = hucumda() && !bittiMi(), v = bana && dok && !durdu && !s.o[BEN].kalkis && hiz(dok.dx, dok.dy);
    if (v && v.y >= 0 && v.k >= FEYK_ESIK) {
      const p = s.o[BEN], q = KIT[p.kit], c = m.cikis(BEN), tam = p.sup && q.sup == 'gorus', u = v.y * v.y - 2 * G * (s.pota.y - c.y), son = u > 0 ? (v.y + sqrt(u)) / G : 2 * max(.3, v.y / G), t = s.son ? 2 : s.asama; c.x *= AY; v.x *= AY;
      nisanCiz(c, v, tam ? son : [.74, .66, .6][t] * q.nokta, tam ? 34 : q.nokta > 1 ? 22 : 16, zaman * 2 % 1, FIZIK, 0);
    } else if (iz_ && s.o[BEN].kalkis) {                    // bırakınca noktalar birden kaybolmaz, sıçrama boyunca kısalır
      const p = s.o[BEN], q = KIT[p.kit], c = m.cikis(BEN), kal = p.kalkis / kalkisTop(p); c.x *= AY; nisanCiz(c, {x: iz_.x * AY, y: iz_.y}, .6 * q.nokta * kal, 16, 0, FIZIK, 0);
    } else nisanCiz(null, null);
    if (v) { bakV = {x: v.x * AY, y: v.y}; } Zk.kare(durdu ? 0 : dt, !!v && v.y >= 0 && v.k >= FEYK_ESIK && !!s.elde && topB > .8, P[BEN].elde, bak);
    const n = s.sure / TIK, dondu = s.o[s.hucum].sup && KIT[s.o[s.hucum].kit].sup == 'cay'; U.saat(bittiMi() ? 0 : n, dondu ? 'dondu' : s.faz == 'gecis' ? 'bekler' : n < 3 ? 'az' : '');
    if (bana && s.faz == 'oyun' && n < 3 && n > 0) { const c = Math.ceil(n); if (c < sonSaat) { sonSaat = c; ses.tik(); } }
    const b = s.o[BEN]; A.superYaz(b.sup ? (b.supT > 0 ? b.supT / TIK / KIT[b.kit].supSure : 1) : b.guc, b.sup ? 'acik' : b.guc >= 1 ? 'dolu' : '');
  }
  /** Dil değişti: tabela, rakibin formasındaki ad, ipucu ve açık kartlar yeniden yazılır; kısa süreli yazılar kendi biter */
  function dilYenile() { if (kar && rakip) { takim = rakipTakimi(rakip, o.renk()); o.giydir(kar, takim, rakip.guc); } if (acik && m) { U.adYaz(rakip, o.kim_()); turYaz(); if (!bittiMi()) ipucu(); if (afis) hucumYaz(s.hucum); } U.dilYenile(); }
  const karsiL = [null], BOS = [];
  const M = {dilYenile, sec, basla, ilerlet, ciz, super: sup, tus, dur, cik, boyut() {}, sonKayit: null, get acik() { return acik; }, get durdu() { return durdu; }, get odak() { return pota.x + (ben ? ben.x : 0) * .5; }, get sars() { return sars * sin(zaman * 70) * .5; }, get m() { return m; }, get karsi() { karsiL[0] = kar; return kar ? karsiL : BOS; }, get rakip() { return rakip; }, get kaynak() { return kaynak; }, U};
  return M;
}
