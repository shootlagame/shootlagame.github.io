/* Formayı oyuna bağlayan tek yer. oyun.js yalnız buradaki nesneyi tanır; ekler BIRLESTIR.md'de.

   const form = formaKur({scene, ctx, toplar, topM, fileM, pota, evKadraj, tane, ses, titre, sesBaslat, K, bildir, saha: () => saha, ben: () => ben, evOlc})
   form.giy(k, takım?)       karaktere takım giydirir; takım verilmezse oyuncunun kendi takımı. Rakibe: form.giy(rakip, takım, rankKimliği)
   form.kimlik(kar) -> {ad, no, ana, renk: [gövde, şerit, yazı]}   oyuncunun tek kimliği     form.kimlikSVG(kar)  küçük forma
   form.kollukTazele()       rank değişince koldaki arma
   form.sahaDegisti()        saha kurulunca (topun kontur rengi sahaya göre seçilir)
   form.hediye('tür.kimlik') başarım ya da sezon eşyası
   form.iz(top, dt, kat)  form.patla(x, y, kat, buyuk)   false dönerse eski kuyruk / kutlama çizilir
   form.her(dt)              oyundayken her karede       form.soy   dükkan (soyunma.js) */
import {inkMat, INK} from './toon.js';
import {F} from './forma-kayit.js';
import {armaCiz, ARMA_RENK} from './rank-arma.js';
import {durum} from './rank.js';
import {TURLER, KOLLUK, RENK, css, yaziRengi, anaAlan} from './forma.js';
import {giydir, OZ, pazubant, topBoya, topKontur, fileBoya} from './forma-ciz.js';
import {efektKur} from './forma-efekt.js';
import {soyunmaKur, IKON} from './soyunma.js';
import {t as yazi} from './dil.js';
export const KOYU_SAHA = {cati: 1, ay: 1, lunapark: 1};
const armalar = {}, arma = id => armalar[id] ||= (() => { const c = document.createElement('canvas'); c.width = c.height = 96; armaCiz(c.getContext('2d'), id, 0, 0, 96); return c; })();
/** Küçük forma resmi (svg): ana sayfa, rank ve maç kartı hep aynısını kullanır */
export const formaSVG = ([a, b, c], n) => `<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M14 5c1 5 2.500 7.500 10 7.500S33 10 34 5l6 2.500c-1 6 0 10 3.500 13.500L42 44H6L4.500 21C8 17.500 9 13.500 8 7.500z" fill="${a}" stroke="#1b0f2b" stroke-width="3.500" stroke-linejoin="round"/><path d="M14 5c1 5 2.500 7.500 10 7.500S33 10 34 5M7.500 39h33" fill="none" stroke="${b}" stroke-width="3.500"/><text x="24" y="34" text-anchor="middle" font-family="Titan" font-size="${n > 9 ? 19 : 22}" fill="${c}" stroke="#1b0f2b" stroke-width="3" paint-order="stroke" stroke-linejoin="round">${n}</text></svg>`;

export function formaKur(b) {
  const E = efektKur(b.scene), {tane, topM} = b, rnd = (a, c) => a + Math.random() * (c - a), kontur = inkMat(4.5); let takim = F.aktif();
  for (const t of b.toplar) for (const c of t.m.children) if (c.name == 'ink') c.material = kontur;
  const boya = t => { takim = t; topBoya(topM, t.t); fileBoya(b.fileM, t.n); E.sec(t); if (b.efekt) { b.efekt.tanimla({KUYRUK: TURLER.kuyruk, KUTLAMA: TURLER.kutlama}); b.efekt.sec(t.k, t.p); } kontur.color.set(b.saha() ? topKontur(t.t, KOYU_SAHA[b.saha().id] && !soy.acik) : INK); };
  /** Üst koldaki arma. id: rank kimliği; boşsa kolluk yok */
  const kolluk = (k, id) => { if (k.kolluk === id) return; k.kolluk = id; id && id != 'mahalle' ? pazubant(k, arma(id), ARMA_RENK[id].orta) : pazubant(k, null); };
  const benimArma = t => t.r == 'oto' ? durum('tek').rank : KOLLUK[t.r]?.rank || null;
  /** rakipRank: rakibin takımıyla birlikte verilen rank kimliği */
  const giy = (k, t, rakipRank) => { const tk = t === undefined ? F.aktif() : t; giydir(k, tk); kolluk(k, k == b.ben() ? benimArma(tk) : rakipRank || null); };
  /** Oyuncunun tek kimliği: oyunda, tabelada, meydan okumada ve rank sayfasında aynı ad, numara ve renk */
  const kimlik = (kar = b.ben().id) => { const t = F.aktif(), o = OZ[kar] || OZ.yedi, h = a => t[a] ? RENK[t[a]].hex : o[a], x = anaAlan(kar), y = x == 'f' ? 'f2' : 'f', z = yaziRengi(h(x))[0]; return {ad: t.ad, no: +(t.no ?? o.no), ana: h(x), renk: [css(h(x)), css(h(y)), css(z == 0x1b0f2b ? 0xfff3dc : z)]};   /* küçük formada yazının kenarı hep koyu: koyu yazı okunmaz */ };
  const haberVer = L => { for (const {tur, id} of L) b.bildir(yazi('yeni.' + tur, {ad: TURLER[tur][id].ad}), true); };
  const nokta = () => b.tazele?.();
  const soy = soyunmaKur({...b, isik: b.ctx.isik, efekt: E, yildiz: () => b.K.yildiz, karResim: id => { const o = OZ[id], x = anaAlan(id), y = x == 'f' ? 'f2' : 'f'; return formaSVG([css(o[x]), css(o[y]), '#fff3dc'], +o.no); }, giy: t => { giy(b.ben(), t); boya(t); }, takimDegisti: boya,
    klasikIz(t) { for (let i = 0; i < 2; i++) tane(t.p.x + rnd(-.15, .15), t.p.y + rnd(-.15, .15), -.1, -t.v.x * .08, rnd(.3, 1), 0, rnd(.1, .2), .32, 0, i ? '#ff7a1c' : '#ffc93c'); },
    klasikPatla(x, y) { for (let i = 0; i < 26; i++) tane(x + rnd(-.4, .4), y - .5, rnd(-.4, .4), rnd(-3, 3), rnd(0, 5), rnd(-1, 2), rnd(.05, .11), rnd(.6, 1.2), 9, TURLER.kutlama.klasik.renk[i % 5]); },
    kutla() { for (let i = 0; i < 40; i++) tane(rnd(-.8, .8), rnd(.5, 2.5), .5, rnd(-3, 3), rnd(1, 6), rnd(-1, 1), rnd(.04, .09), rnd(.6, 1.2), 8, TURLER.kutlama.klasik.renk[i % 5]); },
    kapandi() { const k = b.ben(); k.donus = Math.atan2(Math.sin(k.donus), Math.cos(k.donus)); boya(F.aktif()); nokta(); adYaz(); }});
  // ana sayfada ad, ayağın altında küçük tabela
  const adE = document.createElement('b'); adE.id = 'evFormaAd'; adE.hidden = true; document.getElementById('evOrta').append(adE); const adYaz = () => { const a = F.aktif().ad; adE.textContent = a; adE.hidden = !a; };
  let parlak = 1; boya(takim); nokta(); adYaz();
  return {soy, F, giy, boya, kimlik, kimlikSVG: kar => { const k = kimlik(kar); return formaSVG(k.renk, k.no); }, evPay: () => adE.hidden ? 0 : 28,
    ac(sekme) { const y = F.yeniler()[0]; soy.ac(sekme || (y ? y.split('.')[0] : null)); }, kollukTazele: () => kolluk(b.ben(), benimArma(F.aktif())), adYaz(a) { F.degistir({ad: a}); giy(b.ben()); adYaz(); }, sahaDegisti: () => boya(F.aktif()),
    /** Başarımın ya da sezonun açtığı eşya; köşede haber verir, oyunu bekletmez */
    hediye(id) { const i = id.indexOf('.'), t = id.slice(0, i), e = id.slice(i + 1); if (F.hediye(t, e)) { haberVer([{tur: t, id: e}]); nokta(); } return true; },
    iz: E.iz, patla: E.patla, sil: E.sil,
    /** kat: seri katı; Yıldızlı topun yıldızları seriyle parlar */
    her(dt, kat = 1) { E.her(dt); const p = takim.t == 'yildizli' ? 1 + (kat - 1) * .4 : 1; if (p != parlak) topM.duz.color.setScalar(parlak = p); }};
}
