/* Deneme sürümünün sayacı. Yalnız OLCUM açıkken çalışır (deneme/paket.js açar; asıl oyunda kapalıdır ve düğmesi görünmez).
   Hiçbir yere kendiliğinden veri göndermez: sayılar telefonda durur, oyuncu Ayarlar'da "Sonucumu gönder" deyince özeti okur, kopyalar ve kendisi yollar.
     olcumKur({ses, evde(), ozet()})   ozet(): {kar, karToplam, rekor, cilgin, rank, yildiz, elmas, macKazan, mac, evde}
     say.basla(kip, kar, saha)  ilk şut atıldı     say.bitti(kip)  oyun sonuna kadar oynandı     say.hata(mesaj) */
import {kaydet} from './sekme.js';
import {t, dil, dilDinle} from './dil.js';
import {DENEME} from './kayit.js';
export const OLCUM = true;
const DEPO = 'shootladeneme-olcum', $ = i => document.getElementById(i), KIP = ['ana', 'mac', 'hafta', 'cilgin', 'serbest', 'meydan'], n0 = v => Number.isFinite(+v) && +v > 0 ? Math.floor(+v) : 0;
const iki = n => String(n).padStart(2, '0'), bugun = () => { const d = new Date(); return `${d.getFullYear()}-${iki(d.getMonth() + 1)}-${iki(d.getDate())}`; }, kisa = g => `${g.slice(8)}.${g.slice(5, 7)}`;
let O = null, tutar = true;
function oku() {
  let v = {}; try { v = JSON.parse(localStorage.getItem(DEPO)) || {}; } catch {} if (typeof v != 'object' || Array.isArray(v)) v = {};
  const say = (o, izin) => Object.fromEntries(Object.entries(o && typeof o == 'object' ? o : {}).filter(([k]) => izin(k)).map(([k, x]) => [k, n0(x)]));
  const gun = {}; for (const [g, x] of Object.entries(v.gun && typeof v.gun == 'object' ? v.gun : {})) if (/^\d{4}-\d\d-\d\d$/.test(g) && Array.isArray(x)) gun[g] = [n0(x[0]), n0(x[1])];
  return {gun, ac: n0(v.ac), basla: say(v.basla, k => KIP.includes(k)), bitti: say(v.bitti, k => KIP.includes(k)), kar: say(v.kar, k => /^[a-z]{1,12}$/.test(k)), saha: say(v.saha, k => /^[a-z]{1,12}$/.test(k)), hata: n0(v.hata), sonHata: String(v.sonHata || '').slice(0, 90), sor: n0(v.sor), gonder: n0(v.gonder)};
}
const yaz = () => kaydet(DEPO, JSON.stringify(O)), gun = () => O.gun[bugun()] ||= [0, 0], art = (o, k) => { o[k] = (o[k] || 0) + 1; };
export const say = {
  basla(kip, kar, saha) { if (!O) return; art(O.basla, kip); art(O.kar, kar); art(O.saha, saha); gun()[0]++; yaz(); },
  bitti(kip) { if (!O) return; art(O.bitti, kip); yaz(); },
  hata(m) { if (!O) return; O.hata++; O.sonHata = String(m).slice(0, 90); yaz(); },
};
/** İlk günden bugüne kaç gün geçti (ilk gün 1) */
const gecen = () => { const g = Object.keys(O.gun).sort(); return g.length ? Math.round((new Date(bugun()) - new Date(g[0])) / 864e5) + 1 : 1; };
function metin(ozet) {
  const o = ozet(), G = Object.keys(O.gun).sort(), top = f => G.reduce((a, g) => a + f(O.gun[g]), 0), dk = s => s && Math.max(1, Math.round(s / 60)), say_ = k => Math.max(O.basla[k] || 0, O.bitti[k] || 0), tum = L => L.reduce((a, b) => a + b, 0), L = [];
  L.push(t('genel.oyunAd') + ' · ' + kisa(bugun())); L.push(t('olcum.gun', {n: G.filter(g => O.gun[g][0]).length, hepsi: gecen(), ac: O.ac})); L.push(t('olcum.sure', {n: dk(top(x => x[1]))}));
  L.push(t('olcum.oyun', {n: tum(KIP.map(say_)), k: tum(KIP.filter(k => k != 'serbest').map(k => say_(k) - (O.bitti[k] || 0)))}));
  for (const k of KIP) if (say_(k)) L.push(`- ${k == 'meydan' ? t('meydan.baslik') : t(`kip.${k}.ad`)}: ${say_(k)}`);
  for (const [o_, g] of [[O.kar, 'kar'], [O.saha, 'saha']]) { const s = Object.entries(o_).sort((a, b) => b[1] - a[1]).slice(0, 9); if (s.length) L.push(t('olcum.' + g, {ad: s.map(([k, n]) => `${t(`${g}.${k}.ad`)} ${n}`).join(', ')})); }
  if (!DENEME) L.push(t('olcum.acik', {n: o.kar, hepsi: o.karToplam})); L.push(`${t('genel.rekor', {n: o.rekor})}, ${t('kip.cilgin.ad')} ${o.cilgin}`); if (o.mac) L.push(t('olcum.mac', {n: o.macKazan, hepsi: o.mac}));
  L.push(o.rank); L.push(`${t('genel.yildiz', {n: o.yildiz})}, ${t('genel.elmas', {n: o.elmas})}`);
  L.push(G.slice(-10).map(g => `${kisa(g)}: ${O.gun[g][0]} / ${dk(O.gun[g][1])}`).join('; ') + ` (${t('olcum.gunGun')})`);
  const u = navigator.userAgent, os = (/iPhone OS [\d_]+|iPad|Android [\d.]+/.exec(u) || ['?'])[0].replace(/_/g, '.'); L.push(`${os}, ${innerWidth}x${innerHeight}, ${dil()}`); if (O.hata) L.push(`! ${O.hata}: ${O.sonHata}`);
  if (!tutar) L.push('! ' + t('olcum.kayitYok')); return L.join('\n');
}
export function olcumKur(I) {
  if (!OLCUM) return; O = oku(); O.ac++; gun(); yaz(); try { tutar = !!localStorage.getItem(DEPO); } catch { tutar = false; } let son = performance.now(), sayac = 0, gitti = 0;
  setInterval(() => { const s = performance.now(), d = Math.min(6, (s - son) / 1000); son = s; if (document.hidden) return; gun()[1] += Math.round(d); if (++sayac % 3 == 0) yaz(); }, 5000);
  addEventListener('error', e => { if (e.message) say.hata(e.message); }); addEventListener('unhandledrejection', e => say.hata(e.reason?.message || e.reason)); document.addEventListener('visibilitychange', () => { son = performance.now(); if (document.hidden) { gitti = Date.now(); yaz(); } else if (gitti && Date.now() - gitti > 18e5) { O.ac++; gun(); yaz(); } });   // yarım saatten uzun ara yeni açılış sayılır
  const kapat = () => { $('pOlcum').hidden = true; }, ac = hatir => { $('olMetin').value = metin(I.ozet); $('olNot').textContent = t(hatir === true ? 'olcum.hatirlat' : 'olcum.ne'); $('olGonder').textContent = t('olcum.gonder'); $('pAyar').hidden = true; $('pOlcum').hidden = false; };
  $('ayarOlcum').hidden = false; $('ayarOlcum').addEventListener('click', e => { e.currentTarget.blur(); I.ses.dugme(); ac(); });
  $('pOlcum').addEventListener('click', e => { if (e.target.id == 'pOlcum' || e.target.closest('[data-kapat]')) { I.ses.dugme(); kapat(); } });
  $('olGonder').addEventListener('click', async () => {      // sayfanın çerçevesi paylaşma penceresine izin vermez: kopyalar, o da olmazsa yazı seçili kalır
    const m = $('olMetin').value; try { await Promise.race([navigator.clipboard.writeText(m), new Promise((_, r) => setTimeout(r, 1500))]); O.gonder++; yaz(); $('olGonder').textContent = t('gonder.kopyalandi'); $('olNot').textContent = t('olcum.kopyalandi'); I.ses.gorev(); }
    catch { $('olMetin').focus(); $('olMetin').setSelectionRange(0, m.length); $('olNot').textContent = t('gonder.izinYok'); }
  });
  dilDinle(() => { if (!$('pOlcum').hidden) ac(); });
  // üçüncü ve yedinci günde özet sayfasını bir kez kendiliğinden açar; bir şey açıksa kapanmasını bekler
  const sor = setInterval(() => { const s = gecen(), k = s >= 7 ? 2 : s >= 3 ? 1 : 0; if (k <= O.sor) return; if (I.evde()) { O.sor = k; yaz(); ac(true); clearInterval(sor); } }, 2500);
}
