/* Son Saniye: saha kurma araçları (doku, köşe renkli yığın, saha iskeleti). saha.js, saha-sokak.js, saha-seyirci.js ve saha-hava.js kullanır. */
import {T, toon, outline} from './toon.js';
import {isikKur, KENAR} from './saha-isik.js';
const {PI, abs, min, max, exp} = Math;

/* ---------- araçlar ---------- */
export const tohumlu = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
export const doku = (w, h, ciz, mip = true) => { const c = document.createElement('canvas'); c.width = w; c.height = h; ciz(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; if (!mip) { t.generateMipmaps = false; t.minFilter = T.LinearFilter; } return t; };
export const duz = o => new T.MeshBasicMaterial({fog: false, ...o});             // ışıktan etkilenmeyen düz renk
export const M4 = new T.Matrix4(), E = new T.Euler(), Q = new T.Quaternion(), P3 = new T.Vector3(), S3 = new T.Vector3(), RC = new T.Color(), RD = new T.Color();

/** Çok parçayı köşe renkli TEK geometride toplar: bütün dekor bir iki çizim çağrısına iner.
 ekle(geo, renk, [x,y,z], [rx,ry,rz], ölçek, altRenk): altRenk verilirse aşağıdan yukarı renk geçişi */
export function yigin() {
  const p = [], n = [], c = [], ix = []; let N = 0;
  const Y = {ekle(geo, renk, yer = [0, 0, 0], don = [0, 0, 0], olc = 1, altRenk) {
    const g = geo.clone(); S3.set(...(olc.length ? olc : [olc, olc, olc])); g.applyMatrix4(M4.compose(P3.set(...yer), Q.setFromEuler(E.set(...don)), S3));
    const a = g.attributes.position, b = g.attributes.normal; let lo = 1e9, hi = -1e9; if (altRenk != null) for (let i = 0; i < a.count; i++) { lo = min(lo, a.getY(i)); hi = max(hi, a.getY(i)); }
    for (let i = 0; i < a.count; i++) { p.push(a.getX(i), a.getY(i), a.getZ(i)); n.push(b.getX(i), b.getY(i), b.getZ(i)); RC.set(renk); if (altRenk != null) RC.lerpColors(RD.set(altRenk), RC, (a.getY(i) - lo) / (hi - lo || 1)); c.push(RC.r, RC.g, RC.b); }
    if (g.index) for (const i of g.index.array) ix.push(i + N); else for (let i = 0; i < a.count; i++) ix.push(i + N); N += a.count; g.dispose(); return Y; },
    /** Düz çokgen: [[x,y],...] saat yönünün tersine, dışbükey */
    cokgen(nk, renk, z = 0) { RC.set(renk); for (const [x, y] of nk) { p.push(x, y, z); n.push(0, 0, 1); c.push(RC.r, RC.g, RC.b); } for (let i = 1; i < nk.length - 1; i++) ix.push(N, N + i, N + i + 1); N += nk.length; return Y; },
    geo() { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(n, 3)); g.setAttribute('color', new T.Float32BufferAttribute(c, 3)); g.setIndex(ix); return g; }}; return Y;
}
export const kutu = (x, y, z) => new T.BoxGeometry(x, y, z), silindir = (a, b, h, n = 10) => new T.CylinderGeometry(a, b, h, n), kure = (r, a = 14, b = 10) => new T.SphereGeometry(r, a, b);

/** Örnekli ağda i. parçanın yalnız ölçeğini ve yerini yazar (dönmeyen kar, duman, buhar): matris kurmaktan ucuz, nesne üretmez */
export const yerYaz = (m, i, sx, sy, sz, x, y, z) => { const a = m.instanceMatrix.array, k = i * 16; a[k] = sx; a[k + 5] = sy; a[k + 10] = sz; a[k + 12] = x; a[k + 13] = y; a[k + 14] = z; a[k + 15] = 1; };

/** Saha iskeleti: grup, ortak ışık ayarı, gök, zemin, temizlik */
export function iskelet(ctx, o) {
  const grup = new T.Group(), {hemi, gunes} = ctx.isik; let oran = 0, zaman = 0, sv = 0, svH = 0, coskun = 0; const katmanlar = [];
  const S = {id: o.id, grup, gunes, renk: o.renk, fizik: {yercekimi: 17, zipla: .7, yuvarlan: .86, ruzgar: 0, ...o.fizik}, kural: {potaErken: 0, sureEk: 0, basketEk: 0, hizCarpan: 1, ...o.kural}, canli: [], boyutla: [], kenar: KENAR[o.id],
    /** Coşku 0..1 (seri uzadıkça artar): hedefe yumuşakça gider. Verilen f'ler (zaman, dt, coşku, tepki) alır */
    seviye(v) { svH = max(0, min(1, v || 0)); }, get coskuDegeri() { return sv; },
    /** Anlık sevinç 0..1: seyirciler zıplar, yaklaşık iki saniyede yatışır */
    tepki(v = 1) { coskun = max(coskun, min(1, v)); },
    /** Derinlik: kamera yana kayınca katman k kadar geç kalır. k artı = uzak, eksi = yakın */
    katman(m, k) { m.userData.x0 = m.position.x; katmanlar.push([m, k]); return m; },
    tak(m) { grup.add(m); return m; },
    /** Köşe renkli dekor; w: kontur kalınlığı (0 yok) */
    dekor(y, w = 4, {golge = true, yumusak = true, rim = {}} = {}) { const m = new T.Mesh(y.geo(), toon(0xffffff, {vertexColors: true, ...o.kenar, ...rim})); if (w) outline(m, w, yumusak); m.castShadow = golge; grup.add(m); return m; },
    duzDekor(y) { const m = new T.Mesh(y.geo(), duz({vertexColors: true})); grup.add(m); return m; },
    /** Gök: 74 x 46 birimlik levha, z = -40, y = -14..32. ciz(x) dünya biriminde çizer (y yukarı). Dikey telefonda görünen: x ±8.5, y -13..24; yatayda x ±26, y -13..15 */
    gok(ciz) { const W = 2048, k = W / 74, H = Math.round(46 * k), t = doku(W, H, x => { x.setTransform(k, 0, 0, -k, W / 2, 32 * k); ciz(x); }, false), m = new T.Mesh(new T.PlaneGeometry(74, 46), duz({map: t})); m.position.set(0, 9, -40); m.renderOrder = 9; S.gokM = S.katman(m, 3); S.canli.push((t, dt, sv) => { const [r, g, b] = o.sicak || [.08, .02, -.06]; m.material.color.setRGB(1 + r * sv, 1 + g * sv, 1 + b * sv); }); grup.add(m); return m; },
    /** Oyun zemini: 32 x 16 birim. ciz(x) dünya biriminde çizer: (x, z), z = -7.5 arka, 8.5 ön */
    zemin(ciz, arka, on) { const t = doku(2048, 1024, x => { x.setTransform(64, 0, 0, 64, 1024, 480); ciz(x); if (o.havuz) { const g = x.createRadialGradient(0, -1, 1, 0, 1, 12.5); g.addColorStop(0, o.havuz[0]); g.addColorStop(.42, o.havuz[0].slice(0, 7) + '00'); g.addColorStop(.5, o.havuz[1].slice(0, 7) + '00'); g.addColorStop(1, o.havuz[1]); x.fillStyle = g; x.fillRect(-16, -8, 32, 17); } }); const m = new T.Mesh(new T.PlaneGeometry(32, 16), toon(0xffffff, {map: t, rimAmt: 0})); m.rotation.x = -PI / 2; m.position.z = .5; m.receiveShadow = true; m.renderOrder = 6; grup.add(m);   // renderOrder: yakın olan önce çizilir, arkada kalan gök ve zemin noktaları boyanmaz
      const a = new T.Mesh(new T.PlaneGeometry(140, 60), toon(arka, {rimAmt: 0})); a.rotation.x = -PI / 2; a.position.set(0, -.04, -10); a.renderOrder = 7; grup.add(a); const f = new T.Mesh(kutu(60, 6, 1), toon(on)); f.position.set(0, -3.06, 9); grup.add(f); },
    ac() { grup.visible = true; const i = o.isik; hemi.color.set(i.ust); hemi.groundColor.set(i.alt); hemi.intensity = i.h; gunes.color.set(i.gun); gunes.intensity = i.g; gunes.position.set(...i.yer); (ctx.scene.fog ||= new T.Fog(0, 1, 2)).color.set(i.sis[0]); ctx.scene.fog.near = i.sis[1]; ctx.scene.fog.far = i.sis[2]; },
    kapat() { grup.visible = false; },
    boyut(a) { oran = a; for (const f of S.boyutla) f(a); },
    her(dt) { const a = ctx.cam?.aspect || 1.6; if (abs(a - oran) > 1e-3) S.boyut(a); zaman += dt; sv += (svH - sv) * (1 - exp(-dt * 2.4)); coskun = coskun > .01 ? coskun * exp(-dt * 1.3) : 0; gunes.intensity = o.isik.g * (1 + .1 * sv);
      for (const f of S.canli) f(zaman, dt, sv, coskun); const cx = max(-.8, min(.8, ctx.cam?.position.x || 0)); for (const [m, k] of katmanlar) m.position.x = m.userData.x0 + cx * k; },
    dispose() { grup.removeFromParent(); grup.traverse(m => { m.geometry?.dispose(); if (m.isInstancedMesh) m.dispose(); if (m.material && m.name != 'ink') { if (!m.userData.ortakDoku) m.material.map?.dispose(); m.material.dispose(); } }); grup.clear(); S.canli.length = S.boyutla.length = 0; }};
  isikKur(S); return S;
}
