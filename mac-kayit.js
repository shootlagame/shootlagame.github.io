/* Karşılaşma kaydı: gizli güç puanı, rakiplerle geçmiş, öğretilen ipuçları. Kendi anahtarında durur, oyunun öteki kaydına dokunmaz. */
import {kaydet} from './sekme.js';
import {RAKIPLER, YENI, GOSTER} from './mac-rakip.js';
const DEPO = 'shootladeneme-karsilasma', V = 1, sayi = (v, b = 0) => Number.isFinite(+v) && +v >= 0 ? Math.floor(+v) : b, ara = (v, a, b, y) => typeof v == 'number' && Number.isFinite(v) ? Math.min(b, Math.max(a, v)) : y;
/** Bozuk ya da eski kaydı da tanır; tanımadığı alanı atar */
export function macTopla(v) {
  if (!v || typeof v != 'object' || Array.isArray(v)) v = {}; const g = v.g && typeof v.g == 'object' ? v.g : {}, r = {}, i = v.ipucu && typeof v.ipucu == 'object' ? v.ipucu : {};
  for (const {id} of RAKIPLER) { const x = v.rakip?.[id]; r[id] = [sayi(x?.[0]), sayi(x?.[1])]; }
  const eski = v.olcek !== 2 && typeof g.guc == 'number' ? x => (x + 116) * .53 - 116 : x => x;   // rakiplerin gücü yeniden ölçüldü: eski puan yeni cetvele çevrilir
  return {v: V, olcek: 2, goster: ara(v.goster, GOSTER.az, GOSTER.cok, GOSTER.bas), g: {guc: ara(eski(g.guc), -420, 700, YENI.guc), adim: ara(g.adim, 18, 170, YENI.adim), son: [0, 1].includes(g.son) ? g.son : -1}, mac: sayi(v.mac), kazan: sayi(v.kazan), seri: sayi(v.seri), enSeri: sayi(v.enSeri), son: (Array.isArray(v.son) ? v.son : [v.son]).filter(k => RAKIPLER.some(x => x.id == k)).slice(0, 2), rakip: r, ipucu: {h: sayi(i.h), s: sayi(i.s), f: sayi(i.f)}};
}
let ham = null; try { ham = JSON.parse(localStorage.getItem(DEPO)); } catch {}
export const MK = macTopla(ham);
export function macYaz() { kaydet(DEPO, JSON.stringify(MK)); }
