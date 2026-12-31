/* Topun kuyruğu ve basket kutlaması için biçimli parçacıklar (yıldız, kalp, şimşek...). İki çizim çağrısı, bellek ayırmaz.

   const E = efektKur(scene, tane)       tane: sahne.js'in tanecik işlevi (klasik görünüş onu kullanmaya devam eder)
   E.sec(takım)                          takımın k ve p alanına göre biçimleri hazırlar (oyun sırasında değil, takım değişince)
   E.iz(t, dt, kat) -> bool              her karede uçan top için. false: klasik kuyruk seçili, eski kod çizsin
   E.patla(x, y, kat, buyuk) -> bool     basket anı. false: klasik kutlama seçili, eski kod çizsin
   E.her(dt)                             her karede bir kez
   E.sil()                               ekrandakileri hemen kaldırır */
import {T} from './toon.js';
import {KUYRUK, KUTLAMA} from './forma.js';
import {SEKIL} from './forma-ciz.js';
const {PI, sin, cos, min, max, random} = Math, rnd = (a, b) => a + random() * (b - a);

export function efektKur(scene) {
  const M = new T.Matrix4(), C = new T.Color(), geo = {}, sekilGeo = ad => geo[ad] ||= (() => { const [d, ...ic] = SEKIL[ad].map(L => L.map(p => new T.Vector2(...p))), s = new T.Shape(d); for (const i of ic) s.holes.push(new T.Path(i)); return new T.ShapeGeometry(s); })();
  const malz = new T.MeshBasicMaterial({color: 0xffffff, side: T.DoubleSide, fog: false});
  const yap = (n, z) => {
    const m = new T.InstancedMesh(sekilGeo('daire'), malz, n), L = Array.from({length: n}, () => ({o: 0, b: 1, x: 0, y: 0, z: 0, vx: 0, vy: 0, g: 0, s: 0, a: 0, d: 0, tak: 0, buyu: 0, gec: 0, c: new T.Color()})); let i = 0;
    for (let k = 0; k < n; k++) m.setColorAt(k, C); m.frustumCulled = false; m.visible = false; m.name = 'forma-efekt'; scene.add(m);
    return {m, L, z, yeni() { const p = L[i]; i = (i + 1) % n; p.tak = 0; p.buyu = 0; p.gec = 0; return p; },
      her(dt) { let en = 0; for (const p of L) { if (p.o <= 0) continue; if (p.gec > 0) { p.gec -= dt; continue; } p.o -= dt; p.vy -= p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.a += p.d * dt; const u = max(0, p.o / p.b), k = p.s * min(1, u * 1.9) * (1 + p.buyu * (1 - u)); if (k <= .002) continue;
        const c = cos(p.a) * k, q = sin(p.a) * k, t = p.tak ? cos((p.b - p.o) * p.tak) : 1; M.set(c * t, -q, 0, p.x, q * t, c, 0, p.y, 0, 0, k, p.z, 0, 0, 0, 1); m.setMatrixAt(en, M); m.setColorAt(en, p.c); en++; }
        m.visible = en > 0; m.count = en; if (en) m.instanceMatrix.needsUpdate = m.instanceColor.needsUpdate = true; }};
  };
  const iz = yap(110, -.12), pat = yap(96, .3); let K = KUYRUK.klasik, P = KUTLAMA.klasik, sayac = 0;
  return {
    sec(t) { K = KUYRUK[t?.k] || KUYRUK.klasik; P = KUTLAMA[t?.p] || KUTLAMA.klasik; if (K.sekil) iz.m.geometry = sekilGeo(K.sekil); if (P.sekil) pat.m.geometry = sekilGeo(P.sekil); },
    iz(t, dt, kat = 1) {
      if (!K.sekil) return false; t.izT = (t.izT || 0) + dt; let sinir = 6; const v = Math.hypot(t.v.x, t.v.y) || 1, nx = -t.v.y / v, ny = t.v.x / v, buy = 1 + min(3, kat - 1) * .14;
      while (t.izT > K.ara && sinir--) { t.izT -= K.ara; const geri = t.izT; sayac++; // tek karede birkaç tane: yolun üstüne geriye doğru dizilir
        for (let j = 0; j < (K.serit ? K.renk.length : K.sal ? 2 : 1); j++) { if (K.serit && sayac % 2 && kat < 2) break; const p = iz.yeni(), w = K.serit ? (j - (K.renk.length - 1) / 2) * .095 : K.sal ? (j ? -1 : 1) * K.sal * sin(sayac * .33) : rnd(-.13, .13);
          p.x = t.p.x - t.v.x * geri + nx * w; p.y = t.p.y - t.v.y * geri + ny * w; p.z = iz.z - (K.sal && (j ? -1 : 1) * cos(sayac * .33) < 0 ? .1 : 0); p.vx = K.serit || K.sal ? 0 : -t.v.x * .05 + rnd(-.25, .25); p.vy = K.vy * rnd(.6, 1.2); p.g = K.g; p.s = rnd(K.boy[0], K.boy[1]) * (K.serit ? .75 : 1) * buy; p.o = p.b = K.omur * (K.serit ? 1 : rnd(.75, 1.15)); p.a = K.sekil == 'simsek' ? rnd(-.7, .7) : K.sekil == 'kalp' ? rnd(-.3, .3) : random() * 6; p.d = rnd(-1, 1) * K.don; p.buyu = K.buyu || 0; p.c.set(K.renk[K.serit || K.sal ? j : random() * K.renk.length | 0]); } }
      if (sinir < 0) t.izT = 0; return true;
    },
    patla(x, y, kat = 1, buyuk = false) {
      if (!P.sekil) return false; const n = min(96, Math.round(P.n * (buyuk ? 1.9 : 1 + (kat - 1) * .18)));
      for (let i = 0; i < n; i++) { const p = pat.yeni(), a = i / n * PI * 2; p.s = rnd(P.boy[0], P.boy[1]); p.o = p.b = P.omur * rnd(.8, 1.15); p.g = P.g; p.z = pat.z + rnd(0, .4); p.c.set(P.renk[i % P.renk.length]); p.a = rnd(-.4, .4); p.d = rnd(-3, 3);
        if (P.tur == 'halka') { const kt = P.kat || 1, h = i % kt, b = i / n * PI * 2 * kt, hiz = P.kat ? rnd(3, 3.6) : rnd(3.2, 5.2); p.gec = h * .13; p.x = x + (P.kat ? [0, -1, 1][h] * .9 : 0) + cos(b) * .3; p.y = y + (P.kat ? [.4, 1, 1][h] : .1) + sin(b) * .3; p.vx = cos(b) * hiz; p.vy = sin(b) * hiz; if (P.sekil == 'simsek') { p.a = b - PI / 2; p.d = 0; } }
        else if (P.tur == 'yagmur') { p.x = x + rnd(-1.3, 1.3); p.y = y + rnd(.4, 1.5); p.vx = rnd(-1.2, 1.2); p.vy = rnd(1.5, 4); p.tak = rnd(8, 15); p.gec = rnd(0, .12); }
        else { p.x = x + rnd(-.4, .4); p.y = y - .3; p.vx = cos(a) * rnd(1.2, 3.6); p.vy = P.g < 0 ? rnd(.4, 2.6) : rnd(1, 5.4); } }
      return true;
    },
    her(dt) { iz.her(dt); pat.her(dt); },
    sil() { for (const h of [iz, pat]) { for (const p of h.L) p.o = 0; h.m.visible = false; } },
  };
}
