/* Formanın kaydı ve oyunun TEK elmas cüzdanı: elmas, açılan eşyalar, üç takım. Kendi anahtarında durur (sonsaniye-forma).
   Yıldız cüzdanı kayit.js'te K.yildiz; başarımlar rank.js'te. Bütün ödüller bu ikisine akar.

   F.aktif() -> takım                 seçili takım        F.degistir({f: 'mavi'})  seçili takımı değiştirir ve yazar
   F.takimSec(0..2)  F.secili()       F.takimlar()
   tür: forma.js TURLER ya da mağazadaki 'kar' (K.acik) ve 'saha' (K.sahalar)
   F.sahip(tur, id)                   kullanılabilir mi (deneme sürümünde her şey)      F.gercek(tur, id)  oyuncu gerçekten açtı mı
   F.durum(tur, id)                   {acik, deneme} | {para: 'yildiz'|'elmas', fiyat, eksik} | {kosul: true, yaz, n, hedef}
   F.al(tur, id) -> bool              parası yeterse alır. Elmasla alırken onayı ekran sorar
   F.elmas()  F.elmasEkle(n)          bütün elmas ödülleri buradan geçer
   F.hediye(tur, id)                  ödül olarak eşya açar
   F.yeniler()  F.goruldu(tur)        ana sayfadaki ve sekmedeki kırmızı nokta */
import {K, DENEME, yaz as anaYaz, gercekAcik, karAc, sahaAc} from './kayit.js';
import {KARAKTERLER} from './karakter.js';
import {kaydet} from './sekme.js';
import {TURLER, SAHA, ALAN, ELMAS, takimTemizle, bosTakim} from './forma.js';
import {basarimDurum} from './rank.js';
import {t as cevir, yaziBagla} from './dil.js';
const DEPO = 'shootladeneme-forma', SURUM = 1, sayi = v => Number.isFinite(+v) && +v >= 0 ? Math.floor(+v) : 0;
const oku = () => { try { return JSON.parse(localStorage.getItem(DEPO)) || {}; } catch { return {}; } };
const var_ = (o, k) => Object.prototype.hasOwnProperty.call(o, k), ayir = s => { const [t, id] = String(s).split('.'); return var_(TURLER, t) && var_(TURLER[t], id) ? [t, id] : null; };

function yukle() {
  const v = oku(), D = {elmas: v.elmas == null ? ELMAS.baslangic : sayi(v.elmas), sahip: new Set(), takim: [], sec: Math.min(2, sayi(v.sec)), yeni: new Set()};
  if (Array.isArray(v.sahip)) for (const s of v.sahip) if (typeof s == 'string' && s.length < 40) D.sahip.add(s); /* tanınmayan da durur: yeni sürümden dönülürse alınan eşya kaybolmasın */ if (Array.isArray(v.yeni)) for (const s of v.yeni) if (ayir(s)) D.yeni.add(s);
  D.diger = v && typeof v == 'object' && !Array.isArray(v) ? v : {}; for (let i = 0; i < 3; i++) D.takim.push(takimTemizle(v.takim?.[i])); return D;
}
const KAR = Object.fromEntries(Object.entries(KARAKTERLER).map(([id, k]) => [id, yaziBagla({nadir: 0, al: k.fiyat ? ['yildiz', k.fiyat] : 0}, {ad: `kar.${id}.ad`})]));
const D = yukle(), adi = (t, id) => t + '.' + id, esya = (t, id) => (t == 'kar' ? KAR : t == 'saha' ? SAHA : TURLER[t])?.[id];
/** Daha yeni sürümün bilinmeyen alanları da korunur */
function yaz() { kaydet(DEPO, JSON.stringify({...D.diger, v: Math.max(SURUM, sayi(D.diger.v)), elmas: D.elmas, sahip: [...D.sahip], takim: D.takim, sec: D.sec, yeni: [...D.yeni]})); }

export const F = {
  elmas: () => D.elmas, elmasEkle(n) { D.elmas = Math.max(0, D.elmas + Math.round(n)); yaz(); },
  gercek(t, id) { const e = esya(t, id); return !!e && (e.al === 0 || (t == 'kar' || t == 'saha' ? gercekAcik[t](id) : D.sahip.has(adi(t, id)))); }, esya,
  sahip: (t, id) => DENEME ? !!esya(t, id) : F.gercek(t, id),
  hediye(t, id) { if (!esya(t, id) || F.gercek(t, id)) return false; D.sahip.add(adi(t, id)); D.yeni.add(adi(t, id)); yaz(); return true; },
  /** ham: deneme sürümünde bile gerçek açılma yolu */
  durum(t, id, ham = false) {
    if (F.gercek(t, id)) return {acik: true}; if (DENEME && !ham) return {acik: true, deneme: true}; const [tur, x] = esya(t, id).al;
    if (tur == 'basarim') { const b = basarimDurum(x); return {kosul: true, yaz: b.metin, n: b.n, hedef: b.hedef}; }
    if (tur == 'sezon') return {kosul: true, yaz: cevir(esya(t, id).mac ? 'dukkan.ayiBitirMac' : 'dukkan.ayiBitir', {ad: cevir(`rank.${x}.ad`)}), n: 0, hedef: 0};
    return {para: tur, fiyat: x, eksik: Math.max(0, x - (tur == 'elmas' ? D.elmas : K.yildiz))};
  },
  al(t, id) { const d = F.durum(t, id); if (d.acik || !d.para || d.eksik) return false; if (t == 'kar') return karAc(id); if (d.para == 'elmas') D.elmas -= d.fiyat; else { K.yildiz -= d.fiyat; anaYaz(); } if (t == 'saha') sahaAc(id); else D.sahip.add(adi(t, id)); yaz(); return true; },

  /* kullanılamayan eşya (bozuk kayıt ya da deneme sürümünden kalan seçim) giyilmez, kayıtta durur */
  aktif() { const t = {...D.takim[D.sec]}, b = bosTakim(); for (const a in ALAN) if (t[a] && !F.sahip(ALAN[a], t[a])) t[a] = b[a]; return t; },
  degistir(o) { D.takim[D.sec] = takimTemizle({...D.takim[D.sec], ...o}); yaz(); return F.aktif(); },
  takimSec(i) { D.sec = Math.max(0, Math.min(2, i | 0)); yaz(); return F.aktif(); }, secili: () => D.sec, takimlar: () => D.takim,

  yeniler: (t = null) => [...D.yeni].filter(s => !t || s.startsWith(t + '.')), goruldu(t) { let d = 0; for (const s of [...D.yeni]) if (s.startsWith(t + '.')) { D.yeni.delete(s); d = 1; } if (d) yaz(); },
  yaz,
};
