/* "Mükemmel atış": bütün modlarda, her topta TEK HAK. Parmak çekilince topun çevresinde bir halka bir kez daralır; topa oturduğu anda nişan da girecekse yeşil yanar.
   O an bırakılırsa top yeşil alevle gider (gösteriş, süper biraz dolar, Serbest atış'ta +1). Kaçarsa halka bu top için söner: yeşili bekleyerek oynanamaz.
   İsabete hiç yardımı yoktur: iyi çekilmiş şut (güç en çok PAY kadar şaşmış) halkasız da girer, kötü çekilmişse yeşil hiç yanmaz.
     const Zm = zamanKur({scene, topR})    Zm.yeni()  yeni top ele geldi    Zm.kare(dt, acik, {x, y}, bak)  her karede; bak(): nişan girecek mi, yalnız tam anda sorulur    Zm.tamMi() -> an doğru mu    Zm.parla(x, y) */
import {T, INK} from './toon.js';
export const ZAMAN = {tur: .85, en: 1.25, once: .12, sonra: .06}, PAY = [1, .99, 1.01, .98, 1.02];     // daralma (sn), başlangıç yarıçapı, tam ana ne kadar kala / geçe sayılır (sn); iyi nişanda düzeltilen küçük güç hataları
export function zamanKur({scene, topR}) {
  const halka = (ic, dis, renk, sira) => { const m = new T.Mesh(new T.RingGeometry(ic, dis, 48), new T.MeshBasicMaterial({color: renk, fog: false, depthTest: false, transparent: true})); m.renderOrder = sira; m.visible = false; scene.add(m); return m; };
  const R = topR + .09, hedefI = halka(R - .055, R + .055, INK, 20), hedef = halka(R - .028, R + .028, 0xfff3dc, 21), disI = halka(.9, 1.1, INK, 22), dis = halka(.945, 1.055, 0xffc44d, 23), L = [hedefI, hedef, disI, dis], isik = halka(0, 1, 0x52ff7a, 19); isik.material.opacity = .4;   // isik: yeşil anda topun üstüne düşen parlaklık; Dino gibi yeşil karakterde de belli olsun
  const SARI = new T.Color(0xffc44d), YESIL = new T.Color(0x52e07c); const tur = ZAMAN.tur; let t = 0, par = 0;
  const icinde = () => t >= tur - ZAMAN.once && t <= tur + ZAMAN.sonra;
  return {
    yeni() { t = 0; },
    kare(dt, acik, p, bak) {
      isik.visible = false;
      if (par > 0) { par -= dt; const u = 1 - Math.max(0, par) / .28; for (const m of [disI, dis]) { m.visible = par > 0; m.scale.setScalar(R + u * .9); m.material.opacity = 1 - u; } hedef.visible = hedefI.visible = false; if (par > 0) return; for (const m of L) { m.visible = false; m.material.opacity = 1; } }
      if (!acik || t > tur + ZAMAN.sonra) { if (dis.visible) for (const m of L) m.visible = false; return; }   // t sıfırlanmaz: bırakıp yeniden çekmek ikinci hak vermez
      t += dt;
      const u = Math.min(1, t / tur), tam = icinde() && !!bak(), r = R + (ZAMAN.en - R) * (1 - u) ** 1.15; dis.material.color.copy(tam ? YESIL : SARI); hedef.material.color.set(tam ? 0xffffff : 0xfff3dc);
      for (const m of L) { m.visible = true; m.position.set(p.x, p.y, .4); } for (const m of [disI, dis]) m.scale.setScalar(r * (tam ? 1.35 : 1));
      if (tam) { isik.visible = true; isik.position.set(p.x, p.y, .4); isik.scale.setScalar(r * 1.35); }
    },
    tamMi: () => dis.visible && par <= 0 && icinde(),
    parla(x, y) { par = .28; dis.material.color.copy(YESIL); for (const m of L) m.position.set(x, y, .4); },
  };
}
