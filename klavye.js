/* Yazı yazma hali: telefonda bir kutuya yazılırken ekranda yalnız gereken kalır ve hepsi klavyenin hemen üstünde durur.

   const Y = yazimKur(kok, degisti)     Y.bagla(giris)  metin kutusunu dinler (kutu yeniden çizilince yine çağrılır)
     kok       bu hal açıkken 'yaziyor' sınıfını ve --yt (üst), --yh (boy) değerlerini alan öğe; ne gizlenir, ne kalır css'te
     degisti(acik, hemen)  yer değişince. hemen: sahne kayarak değil o anda yerleşsin
   Y.acik    Y.bitir()  (klavyenin kapanmasını beklemeden bitirir)
   yaziliyor()          herhangi bir kutuda açık mı    ekranBoyu() -> [en, boy] klavyeden etkilenmeyen sayfa boyu

   iPhone klavye açılınca sayfayı küçültmez, kimi zaman kaydırır; görünen yer yalnız visualViewport'tan bilinir. Klavye haber verene kadar
   boyu tahmin edilir ki kutu baştan görünen yerde dursun ve Safari sayfayı kaydırmasın. Fiziksel klavyede tahmin bir saniye sonra bırakılır. */
const kok_ = document.documentElement, vv = window.visualViewport, BEKLE = 1000, KAPAN = 420, ESIK = 90;
let acikSay = 0, klavye = 0;                                     // klavye: son ölçülen klavye boyu
export const yaziliyor = () => acikSay > 0;
export const ekranBoyu = () => acikSay ? [kok_.clientWidth, kok_.clientHeight] : [innerWidth, innerHeight];
const dokunmatik = () => matchMedia('(pointer:coarse)').matches || navigator.maxTouchPoints > 0 && matchMedia('(hover:none)').matches;
const gorunen = () => vv ? [vv.offsetTop, vv.height * (vv.scale || 1)] : [0, innerHeight];

export function yazimKur(kok, degisti = () => {}) {
  let acik = false, kapaniyor = false, tam = 0, en = 0, bas = 0, oldu = false, sayac = 0, ust = -1, boy = -1;
  function yerles() {
    if (!acik) return; if (kok_.clientWidth != en) { en = kok_.clientWidth; tam = kok_.clientHeight; bas = performance.now(); oldu = false; klavye = 0; clearTimeout(sayac); sayac = setTimeout(yerles, BEKLE + 20); }
    const [t, h] = gorunen(), var_ = h < tam - ESIK; if (var_) { oldu = true; klavye = tam - h; } if (kapaniyor && !var_) { bitir(); return; }
    const b = var_ ? h : !oldu && performance.now() - bas < BEKLE ? tam - (klavye || tam * (kok_.clientWidth > tam ? .56 : .5)) : h, y = Math.max(0, t); if (y == ust && b == boy) return;
    const ilk = ust < 0; ust = y; boy = b; kok.style.setProperty('--yt', y + 'px'); kok.style.setProperty('--yh', b + 'px'); if (ilk) kok.classList.add('yaziyor'); degisti(true, false);
  }
  function basla() {
    if (kapaniyor) { kapaniyor = false; clearTimeout(sayac); return; } if (acik || !dokunmatik()) return;
    acik = true; acikSay++; tam = kok_.clientHeight; en = kok_.clientWidth; bas = performance.now(); oldu = false; ust = boy = -1; yerles(); sayac = setTimeout(yerles, BEKLE + 20);
  }
  /** Klavye inerken menü altından görünmesin diye hal, klavye kapanınca biter */
  function kapan() { if (!acik || kapaniyor) return; clearTimeout(sayac); const [, h] = gorunen(); if (h >= tam - ESIK) { bitir(); return; } kapaniyor = true; sayac = setTimeout(bitir, KAPAN); }
  function bitir() {
    if (!acik) return; clearTimeout(sayac); acik = kapaniyor = false; acikSay--; kok.classList.remove('yaziyor'); kok.style.removeProperty('--yt'); kok.style.removeProperty('--yh');
    const duz = () => { if (!acikSay) { scrollTo(0, 0); kok.scrollTop = 0; } }; duz(); setTimeout(duz, 120); setTimeout(duz, 500); degisti(false, false);
  }
  vv?.addEventListener('resize', yerles); vv?.addEventListener('scroll', yerles); addEventListener('resize', yerles);
  return {get acik() { return acik; }, bitir, bagla(giris) { giris.addEventListener('focus', basla); giris.addEventListener('blur', kapan); }};
}
