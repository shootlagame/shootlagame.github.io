/* Top fiziği. Ekran ve ses bilmez; ne olduğunu "olay" işlevleriyle haber verir. Kare başına bellek ayırmaz. */
const {abs, min, max, hypot, exp, sqrt} = Math;
export const TOP = .3, CEM = .6, PX = CEM + .26;   // top yarıçapı, çember yarıçapı, panonun çember ortasına uzaklığı
export const H = 1 / 240;                          // fizik adımı (sn)
export const cl = (x, a, b) => min(b, max(a, x)), mix = (a, b, k) => a + (b - a) * k, rnd = (a, b) => a + Math.random() * (b - a);

/** Top ile daire çarpışması. Çarpma hızını döndürür (0: değmedi). */
function carp(t, x, y, r, e) {
  const dx = t.p.x - x, dy = t.p.y - y, d = hypot(dx, dy), m = r + t.r;
  if (d >= m || d < 1e-6) return 0;
  const nx = dx / d, ny = dy / d; t.p.x = x + nx * m; t.p.y = y + ny * m;
  const vn = t.v.x * nx + t.v.y * ny; if (vn >= 0) return .01;
  t.v.x -= (1 + e) * vn * nx; t.v.y -= (1 + e) * vn * ny; t.don += (t.v.x * ny - t.v.y * nx) * -.5; return -vn;
}
function kapsulCarp(t, ax, ay, bx, by, r, e) {
  const dx = bx - ax, dy = by - ay, k = cl(((t.p.x - ax) * dx + (t.p.y - ay) * dy) / (dx * dx + dy * dy), 0, 1);
  return carp(t, ax + dx * k, ay + dy * k, r, e);
}

/** Potanın toplam büyüklüğü. k: Çılgın kurallar'ın boyu, b: Zuzu'nun ışını; ikisi de olağan 1. Çemberi CEM ya da PX ile ölçen her yer bununla çarpar */
export const potaBoy = p => (p.k || 1) * (p.b || 1);
/** Çember ve pano */
function potaCarp(t, pota, olay) {
  const X = pota.x, Y = pota.y, k = pota.k, B = potaBoy(pota), yon = pota.yon, cem = CEM * B, r = .05 * k;
  const c = max(carp(t, X - cem, Y, r, .5), carp(t, X + cem, Y, r, .5)); if (c > .5) { t.degdi++; olay.cember(c, t); }
  const px = X + yon * PX * B, pc = kapsulCarp(t, px, Y - .1 * k, px, Y + 1.55 * B, .06, .55); if (pc > .5) { t.pano = true; olay.pano(pc, t); }
}
/** Çemberden geçti mi. alt: bu potada topun gerçekten ALTTAN geldiğini tutan alan; yk: topun bir önceki adımda çembere göre yüksekliği (null: yeni atıldı).
    Yükseklik çembere göre tutulur: pota aşağı yukarı oynarken geçiş kaçmaz. Çemberde hafifçe hoplayan top alttan gelmiş sayılmaz */
function potaSay(t, pota, olay, y0, h, alt, yk) {
  const X = pota.x, Y = pota.y, k = pota.k, cem = CEM * potaBoy(pota), ic = abs(t.p.x - X) < cem, y = t.p.y - Y, once = t[yk] ?? y0 - Y; t[yk] = y;
  if (y < -.35 && ic && !t.sayi) t[alt] = true; if (y > .25) t[alt] = false;      // çemberin üstüne açıkça çıkan top yeniden girebilir
  if (once > 0 && y <= 0 && abs(t.p.x - X) < cem - .08 && !t[alt] && !t.sayi) olay.sayi(t);
  if (ic && y < 0 && y > -.8 * k && t.sayi) { t.v.x *= exp(-h * 9); t.v.y = max(t.v.y, -6.5); }
}
/** Topu h saniye ilerletir. o: {pota, pota2, sav, fizik, miknatis, olay}. pota2: ikinci pota ya da null. fizik.sek: top yere kaç kez değince ölür (yoksa ilkinde) */
export function topAdim(t, h, o) {
  const {pota, pota2, sav, fizik, olay} = o, y0 = t.p.y, X = pota2 && abs(pota2.x - t.p.x) < abs(pota.x - t.p.x) ? pota2.x : pota.x, Y = X == pota.x ? pota.y : pota2.y;
  h *= t.zaman;                                    // Keskin'in topu biraz yavaş akar, yolu aynıdır
  t.v.y -= fizik.yercekimi * h; t.v.x += fizik.ruzgar * h;
  // mıknatıs: çemberin üstünden inen topu ortaya doğru kaydırır
  if (o.miknatis && !t.sayi && !t.olu && t.p.y > Y && t.v.y < 2) {
    const ux = X - t.p.x, menzil = o.miknatis >= .3 ? 2.2 : 1;
    if (abs(ux) < menzil && t.p.y < Y + 4) {
      const g = fizik.yercekimi, sure = max(.05, (t.v.y + sqrt(t.v.y * t.v.y + 2 * g * (t.p.y - Y))) / g);
      t.v.x += (ux / sure - t.v.x) * (1 - exp(-h * o.miknatis * 11));
    }
  }
  t.p.x += t.v.x * h; t.p.y += t.v.y * h; t.yas += h;
  if (t.p.y < t.r) {
    t.p.y = t.r; if (t.v.y < -.6) olay.yer(t, -t.v.y);
    t.v.y *= -fizik.zipla; t.v.x *= fizik.yuvarlan; t.don = -t.v.x / t.r;
    if (!t.sayi && !t.olu && !(++t.sekme < fizik.sek)) olay.kacti(t);
  }
  if (t.sayi && t.yas - t.sayiT < .12) return;
  potaCarp(t, pota, olay); if (pota2) potaCarp(t, pota2, olay);
  if (!t.alev && t.yas < 3) for (let i = 0; i < sav.length; i++) {
    const d = sav[i]; if (!d.acik || d.yat > .3) continue;             // yere serilmiş savunmacı topa dokunmaz
    const v = d.carpisma(), g = v[0], k = v[1], e = v[2];
    const a = max(kapsulCarp(t, g.ax, g.ay, g.bx, g.by, g.r, g.e), carp(t, k.x, k.y, k.r, k.e), carp(t, e.x, e.y, e.r, e.e));
    if (a > 1 && !t.blok) { t.blok = true; olay.blok(t, d); }
  }
  potaSay(t, pota, olay, y0, h, 'alt', 'yk'); if (pota2) potaSay(t, pota2, olay, y0, h, 'alt2', 'yk2');
}

/** dx, dy uzağa v hızıyla yüksek yaydan giden atışın eğimi (tan); ulaşmıyorsa NaN */
export function yayEgimi(dx, dy, v, g) { const x = abs(dx), A = g * x * x / (2 * v * v), D = x * x - 4 * A * (A + dy); return D < 0 ? NaN : (x + sqrt(D)) / (2 * A); }
/** Tam güç için parmağın çekeceği yol (piksel). Kısa olursa top parmak azıcık oynayınca fırlar */
export const cekisBoyu = () => Math.min(Math.min(innerWidth, innerHeight * (innerHeight > innerWidth ? .55 : .8)) * .64, 300);
/** Bu çekişte tam güce karşılık gelen yol. y: parmağın değdiği yer, gerek: potaya rahat yetişen gücün oranı (0..1). Parmak aşağıda başladıysa ekran bitmeden o güce ulaşılsın diye yol kısalır;
    yukarıda başlayanda hiçbir şey değişmez, yani karakterlerin gücü ve denge aynıdır */
export const cekisYolu = (y, gerek) => Math.min(cekisBoyu(), Math.max(64, innerHeight - y - 26) / cl(gerek, .25, 1));
/** O uzağa yetişen en küçük hız */
export const enAzHiz = (dx, dy, g) => sqrt(g * (dy + hypot(dx, dy)));
