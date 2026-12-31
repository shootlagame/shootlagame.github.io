/* Kaydın tek sahibi. Oyun iki sekmede açıksa yalnız son açılan yazar; yoksa eski sekme kapanırken yeni ilerlemeyi eskisiyle ezerdi.
   Bütün sonsaniye* anahtarları kaydet() ile yazılır. Sahipliği kaybeden sekme yeniden görününce kendini yeniler ve güncel kaydı okur. */
const ANAHTAR = 'shootladeneme-sekme', ben = Math.random().toString(36).slice(2) + Date.now().toString(36);
try { localStorage.setItem(ANAHTAR, ben); } catch {}
/** Depo kapalıysa ya da silindiyse soru yoktur: bu sekme sahiptir */
export function sahibi() { try { const s = localStorage.getItem(ANAHTAR); return s == null || s === ben; } catch { return true; } }
export function kaydet(anahtar, deger) { if (!sahibi()) return false; try { localStorage.setItem(anahtar, deger); return true; } catch { return false; } }
if (typeof document != 'undefined') {
  const bak = () => { if (!document.hidden && !sahibi()) location.reload(); };
  document.addEventListener('visibilitychange', bak); addEventListener('focus', bak); addEventListener('pageshow', bak);
}
