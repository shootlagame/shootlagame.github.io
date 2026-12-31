/* Diller: ekrandaki bütün yazılar dil-xx.js sözlüklerinden gelir. Bu dosya hangi dilin konuşulduğunu bilir, sözlüğü yükler, yazıyı doldurur.
   Yalnız seçili dilin sözlüğü yüklenir. Ağ, kitaplık yok; Node'da da çalışır (denemeler: Türkçe).

   await dilHazir                    ilk sözlük geldi (oyun.js en başta bekler)
   t('ev.ac')  t('genel.yildiz', {n: 5})     yazı. {n} gibi yer tutucular dolar; sözlükte {one, other} varsa n'ye göre seçilir
   ham('takvim.aylar')               liste olduğu gibi
   sayi(1234)  ondalik(2.4)  ondalik(3, true)    1.234   2,4   3,0 (true: sıfır da yazılsın)
   dil()  DILLER  dilSec('en')       şimdiki dil, liste, değiştir (söz döner; sayfa yenilenmez)
   dilDinle(f)                       dil değişince f(); sabit yazılar o sırada zaten yenilenmiştir
   yaziBagla(nesne, {ad: 'kar.kule.ad'})     nesne.ad her okunduğunda o anki dilden gelir (tablolar için)

   SABİT YAZILAR  <b data-t="ev.dukkan"></b> içi, data-t-l aria-label, data-t-p placeholder olur. innerHTML ile kurulan kutuya bir kez dilUygula(kutu) */
import {kaydet} from './sekme.js';
/** ad: dilin kendi adı; etiket: sayfanın lang değeri ve çoğul kuralı */
export const DILLER = [
  {id: 'tr', ad: 'Türkçe', etiket: 'tr'}, {id: 'en', ad: 'English', etiket: 'en'}, {id: 'de', ad: 'Deutsch', etiket: 'de'},
  {id: 'es', ad: 'Español', etiket: 'es-419'}, {id: 'fr', ad: 'Français', etiket: 'fr'}, {id: 'pt', ad: 'Português', etiket: 'pt-BR'}];
const DEPO = 'shootladeneme-dil', ekran = typeof document != 'undefined', bul = id => DILLER.find(d => d.id == id);
let simdi = 'tr', S = new Map(), cogul = null, istek = 0; const dinleyen = [];

/** Seçilmiş dil, yoksa telefonun dili, o da bizde yoksa İngilizce */
export function dilBul() {
  if (!ekran) return 'tr'; let k = null; try { k = localStorage.getItem(DEPO); } catch {} if (bul(k)) return k;
  const n = String(navigator.language || '').toLowerCase().split(/[-_]/)[0]; return bul(n) ? n : 'en';
}
/** İç içe sözlüğü 'grup.anahtar' düzenine açar */
export function duzle(o, on = '', m = new Map()) { for (const k in o) { const v = o[k]; if (typeof v == 'string' || Array.isArray(v) || 'other' in v) m.set(on + k, v); else duzle(v, on + k + '.', m); } return m; }
async function yukle(id) { const m = await import(`./dil-${id}.js`), n = duzle(m.default); return () => { S = n; simdi = id; cogul = new Intl.PluralRules(bul(id).etiket); if (ekran) dilUygula(document); }; }

export const dil = () => simdi;
export const ham = k => S.get(k);
export function t(k, v) {
  let s = S.get(k); if (s === undefined) return k; if (typeof s != 'string') s = s[cogul.select(v?.n ?? 0)] ?? s.other;
  return v ? s.replace(/\{(\w+)\}/g, (y, a) => a in v ? v[a] : y) : s;
}
export const sayi = n => String(n).replace(/\B(?=(\d{3})+$)/g, t('sayi.binlik'));
export function ondalik(n, sifir = false) { const s = n.toFixed(1); return (sifir ? s : s.replace('.0', '')).replace('.', t('sayi.ondalik')); }

export function dilUygula(kok) {
  if (kok === document) { const h = document.documentElement; h.lang = bul(simdi).etiket; h.dataset.dil = simdi; document.title = t('genel.oyunAd'); document.querySelector('meta[name=apple-mobile-web-app-title]')?.setAttribute('content', document.title); }
  for (const e of kok.querySelectorAll('[data-t]')) e.textContent = t(e.dataset.t);
  for (const e of kok.querySelectorAll('[data-t-l]')) e.setAttribute('aria-label', t(e.dataset.tL)); for (const e of kok.querySelectorAll('[data-t-p]')) e.setAttribute('placeholder', t(e.dataset.tP));
}
export function yaziBagla(o, harita) { for (const a in harita) { const k = harita[a]; Object.defineProperty(o, a, {enumerable: true, configurable: true, get: () => t(k)}); } return o; }
export function dilDinle(f) { dinleyen.push(f); }
/** Sözlük gelmezse eski dil sürer ve false döner. Üst üste dokunuşta son seçilen kazanır */
export async function dilSec(id) {
  if (!bul(id)) return false; const no = ++istek; if (id != simdi) { let kur; try { kur = await yukle(id); } catch (e) { console.error(e); return false; } if (no != istek) return false; kur(); }
  kaydet(DEPO, id); for (const f of dinleyen) try { f(id); } catch (e) { console.error(e); } return true;
}
export const dilHazir = (async () => { for (const id of new Set([dilBul(), 'en', 'tr'])) try { (await yukle(id))(); return id; } catch (e) { console.error(e); } })();
