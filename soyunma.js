/* Dükkan: oyundaki her görünüşün tek girişi. Üstte dönen karakter, altta beş bölüm: Karakter, Saha, Forma, Top, Efekt.
   Dokunulan şey hemen üstte görünür (kilitliyse de); bilgi satırı nasıl açıldığını yazar. Saha bölümünde oda gider, sahanın kendisi görünür.

   const soy = soyunmaKur(b)     b: {scene, isik, toplar, topM, pota, evKadraj, saha(), ben(), giy(takım), takimDegisti(takım), evOlc(hemen), kutla(), ses, titre, sesBaslat, yildiz(), K,
                                    karSec(id), sahaSec(id) -> oyuncununsa seçer ve true, değilse yalnız gösterir; karResim(id) -> svg}
   soy.ac(sekme)  soy.kapat()  soy.acik  soy.don (karakterin dönüşü)
   soy.adim(dt)                  ana sayfa karesinde, kamera hesabından önce
   soy.kadraj(ek)                kamerayı sahnenin yerine göre ayarlar
   Numara sekmesinde karakter sırtını döner; telefonda ad yazılırken yalnız sırt, kutu, sayaç ve Tamam kalır (klavye.js, css'te #soy.yaziyor).
   Kendi dokunuşlarını kendisi dinler; oyun açıkken hiçbir şey çalışmaz. */
import {T, toon, outline} from './toon.js';
import {SIMGE} from './saha.js';
import {RENK, DESEN, KOLLUK, SAHA, TURLER, ALAN, NADIR, AD_EN, adTemizle, css, takimTemizle, uzaklik, karsitlik} from './forma.js';
import {OZ, bolgeSay, sirtDurus, desenResim, topResim, fileResim, kuyrukResim, kutlamaResim} from './forma-ciz.js';
import {F} from './forma-kayit.js';
import {KARAKTERLER} from './karakter.js';
import {etiketler} from './arayuz.js';
import {ARMA_RENK, armaSVG} from './rank-arma.js';
import {durum as rankDurum} from './rank.js';
import {t as yazi, dil, dilUygula} from './dil.js';
import {yazimKur, ekranBoyu} from './klavye.js';
const {PI, sin, cos, min, max, exp, abs, random} = Math;
const s24 = (d, dolu) => `<svg viewBox="0 0 24 24" aria-hidden="true" ${dolu ? 'fill="currentColor" stroke="currentColor" stroke-width="1.4"' : 'fill="none" stroke="currentColor" stroke-width="2.5"'} stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const FORMA = 'M8.500 3L4 5 2 9.500l3.300 1.700V21h13.400v-9.800L22 9.500 20 5l-4.500-2c-.7 2-1.900 3-3.500 3s-2.800-1-3.500-3z';
export const IKON = {
  elmas: '<svg viewBox="0 0 24 24" aria-hidden="true" stroke="#1b0f2b" stroke-width="2" stroke-linejoin="round"><path d="M6.500 3.500h11L22 9.500 12 21.500 2 9.500z" fill="#38d6e8"/><path d="M8.200 9.500L12 21l3.800-11.500L12 4z" fill="#a8f6ff" stroke="none"/><path d="M2 9.500h20" fill="none" stroke-width="1.500"/></svg>',
  forma: s24(`<path d="${FORMA}"/>`, 1), no: s24('<path d="M9.500 4L7 20M17 4l-2.500 16M4.500 9h16M3.500 15h16"/>'), renk: s24('<path d="M12 3.200S5.500 10 5.500 14.500a6.500 6.500 0 0 0 13 0C18.500 10 12 3.200 12 3.200z"/><path d="M9 15a3 3 0 0 0 3 3"/>'),
  desen: s24('<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M4 13L13 4M7 20L20 7M14.500 20l5.500-5.500"/>'), kuyruk: s24('<circle cx="16.500" cy="7.500" r="4.500" fill="currentColor"/><path d="M11 11.500L3.500 19M9 7L3 13M16 14l-6 6.500"/>'),
  file: s24('<ellipse cx="12" cy="6" rx="8.500" ry="2.600"/><path d="M4 7l3.500 13h9L20 7M8 8.500l7 11.500M16 8.500L9 20"/>'), kutlama: s24('<path d="M12 2.500v4M12 17.500v4M2.500 12h4M17.500 12h4M5.300 5.300l2.800 2.800M15.900 15.900l2.800 2.800M5.300 18.700l2.800-2.800M15.900 8.100l2.800-2.800"/><circle cx="12" cy="12" r="1.500" fill="currentColor"/>'),
  dukkan: s24('<path d="M4.500 10.500V20h15v-9.500"/><path d="M3 8.500L5 3.500h14l2 5a2.300 2.300 0 0 1-4.500.5 2.300 2.300 0 0 1-4.500 0 2.300 2.300 0 0 1-4.500 0A2.300 2.300 0 0 1 3 8.500z" fill="currentColor"/><path d="M9.500 20v-5.500h5V20"/>'),
  kisi: s24('<circle cx="12" cy="7.500" r="4.500" fill="currentColor"/><path d="M3.500 21c.5-5 3.500-7 8.500-7s8 2 8.500 7z" fill="currentColor"/>'),
  zar: s24('<rect x="3.500" y="3.500" width="17" height="17" rx="4"/><g fill="currentColor" stroke-width="1.600"><circle cx="8.300" cy="8.300" r="1"/><circle cx="15.700" cy="8.300" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="8.300" cy="15.700" r="1"/><circle cx="15.700" cy="15.700" r="1"/></g>'),
  tamam: s24('<path d="M4.500 12.500l5 5L19.500 7"/>'), sil: s24('<path d="M9 5h11.500v14H9l-6-7zM12 9.500l5 5M17 9.500l-5 5"/>'),
};
/* Bölümler ve altlarındaki sekmeler; adları sözlükte dukkan.<kimlik>. ALANI: sekmenin takımdaki alanı ('renk' sekmesinde parçaya göre değişir) */
const GRUP = [['kar', 'kisi', ['kar']], ['saha', 'saha', ['saha']], ['forma', 'forma', ['no', 'renk', 'desen']], ['top', 'top', ['top']], ['efekt', 'kutlama', ['kuyruk', 'file', 'kutlama']]];
const ALANI = {kar: 'kar', saha: 'saha', desen: 'd', top: 't', kuyruk: 'k', file: 'n', kutlama: 'p'};
const grubu = s => GRUP.find(g => g[2].includes(s));
IKON.saha = SIMGE.saha;
/** Saha kartı resimleri: yalnız css */
/** Kart resmi: 170 x 58'lik küçük çizim. Kontur rengi sahalarla aynı */
const cizim = ic => `url(data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 170 58" preserveAspectRatio="xMidYMid slice" stroke-linejoin="round">${ic}</svg>`).replace(/[()']/g, c => '%' + c.charCodeAt(0).toString(16))}) center/cover`;
const gokR = (id, ...r) => `<linearGradient id="${id}" x2="0" y2="1">${r.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</linearGradient><path fill="url(#${id})" d="M0 0h170v58H0z"/>`;
const balonR = (x, y, s, a, b) => `<g transform="translate(${x} ${y}) scale(${s})" stroke="#1b0f2b" stroke-width="1.6"><path d="M-3 14h6v5h-6z" fill="#9a5a34"/><path d="M-3.500 12C-6 6-11 4-11-3a11 11 0 0 1 22 0c0 7-5 9-7.500 15z" fill="${a}"/><path d="M-1.800 12C-3 6-5 3-5-3c0-6 2-10 5-11 3 1 5 5 5 11 0 6-2 9-3.200 15z" fill="${b}"/></g>`;
const periR = (x, h, w) => `<path d="M${x - w} 50L${x - w * .42} ${50 - h * .72}h${w * .84}L${x + w} 50z" fill="#edbf90" stroke="#1b0f2b" stroke-width="1.8"/><path d="M${x - w * .8} ${50 - h * .7}L${x} ${50 - h}l${w * .8} ${h * .3}z" fill="#9a6258" stroke="#1b0f2b" stroke-width="1.8"/>`;
const camR = (x, s) => `<g transform="translate(${x} 50) scale(${s})" stroke="#1b0f2b" stroke-width="1.6"><path d="M-12 0L0-19 12 0z" fill="#2f7f74"/><path d="M-9.500-11L0-27l9.500 16z" fill="#3a8f7e"/><path d="M-5.500-19.500L0-30l5.500 10.500-3-1.500-2.500 2-2.500-2z" fill="#f0f6fd"/></g>`;
export const RESIM = {
  sokak: cizim(gokR('s', [0, '#55389a'], [.5, '#e36c82'], [1, '#ffc07a']) + '<circle cx="86" cy="32" r="13" fill="#ffe0a0"/><path d="M0 50V24h12v-6h14v32zM170 50V20h-14v8h-12v22z" fill="#88407f"/><path d="M0 34h170v16H0z" fill="#5b4a9a" stroke="#1b0f2b" stroke-width="1.8"/><path d="M58 45c4-8 26-9 32-1-8 4-26 4-32 1zM60 44l-8-5 1 7z" fill="#46a8ae" stroke="#1b0f2b" stroke-width="1.6"/><g stroke="#1b0f2b" stroke-width="1.8"><path d="M26 50V26" stroke-width="5"/><path d="M12 24a9 9 0 0 1 6-14 10 10 0 0 1 18 1 9 9 0 0 1 3 15c-6 5-22 5-27-2z" fill="#2f9470"/><path d="M112 32h34v18h-34z" fill="#2a8f8c"/><path d="M118 35h22v9h-22z" fill="#ffd27a"/><path d="M108 32l4-9h34l4 9z" fill="#fff0d8"/></g><path d="M116.500 32l2-8h7l-1 8zM133 32l-1-8h7l2 8z" fill="#e25a72"/><path d="M0 48h170v10H0z" fill="#e8674f"/><path d="M0 48h170v2.500H0z" fill="#fff3dc"/>'),
  plaj: cizim(gokR('p', [0, '#1c86cc'], [.6, '#8fd8ec'], [1, '#d5f2ee']) + '<circle cx="124" cy="14" r="8" fill="#fff6c0"/><path d="M44 15a6 6 0 0 1 11-3 5 5 0 0 1 9 3zM138 25a5 5 0 0 1 9-2 4 4 0 0 1 7 2z" fill="#fff"/><path d="M0 28h170v24H0z" fill="#25a8bf"/><path d="M0 28h170v1.500H0zM60 36h22v1.500H60zM100 41h18v1.500h-18z" fill="#c9f2ec"/><g stroke="#1b0f2b" stroke-width="1.6"><path d="M98 34V14l13 20z" fill="#ff6f8f"/><path d="M95 34V18l-9 16z" fill="#ffc44d"/><path d="M84 35h30l-5 6H89z" fill="#ff5a36"/><path d="M22 52c0-14 2-22 8-30l4 2c-5 8-6 16-6 28z" fill="#b8763f"/><path d="M32 23C22 12 12 14 6 24c8-3 16-3 26-1zM32 23c-4-12-14-17-23-13 9 2 16 6 23 13zM32 23c4-12 14-15 23-10-9 1-16 4-23 10zM32 23c10-6 20-3 24 8-7-5-14-7-24-8z" fill="#2fa866"/></g><path d="M0 48c40-4 120-4 170 0v10H0z" fill="#f6cf86"/><g stroke="#1b0f2b" stroke-width="1.6"><path d="M146 54V34"/><path d="M130 38a16 14 0 0 1 32 0z" fill="#ff5a6e"/><path d="M141 38c0-8 2-12 5-14 3 2 5 6 5 14z" fill="#fff3dc"/></g>'),
  cati: cizim(gokR('c', [0, '#140d3a'], [.6, '#4a2a86'], [1, '#b43c8c']) + '<circle cx="128" cy="14" r="8" fill="#ffe9b0"/><path d="M4 50V24h26v26zM38 50V14h28v36zM74 50V28h22v22zM104 50V32h24v18zM136 50V20h28v30z" fill="#2c1a60" stroke="#1b0f2b" stroke-width="1.8"/>' + [[9, 30, 0], [19, 36, 1], [44, 32, 2], [54, 38, 0], [44, 20, 1], [80, 34, 1], [110, 38, 0], [118, 37, 2], [142, 38, 2], [152, 38, 0]].map(([x, y, c]) => `<path d="M${x} ${y}h5v6h-5z" fill="${['#ffd27a', '#6fd8e8', '#ff8ac0'][c]}"/>`).join('') + '<g fill="none" stroke-width="2.200"><circle cx="52" cy="14" r="9" stroke="#4ff0ea"/><path d="M43 14h18M52 5v18M46 8c4 4 4 8 0 12M58 8c-4 4-4 8 0 12" stroke="#ff9a4a" stroke-width="1.500"/><path d="M152 5l-6 12h6l-3 11 10-14h-7l4-9z" stroke="#ffe066"/></g><path d="M0 48h170v10H0z" fill="#5b3a9a"/><path d="M0 48h170v2.500H0z" fill="#8ff6f0"/>'),
  ay: cizim(gokR('a', [0, '#07061a'], [1, '#3a2a70']) + [[12, 8], [70, 14], [92, 6], [110, 20], [136, 8], [160, 18], [76, 30], [20, 32], [148, 28]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${1 + i % 3 * .4}" fill="#fff"/>`).join('') + '<g stroke="#1b0f2b" stroke-width="1.8"><circle cx="44" cy="19" r="15" fill="#2f86e0"/><path d="M34 12c4-6 12-5 13 0s-6 4-6 9-8 0-7-9zM50 22c4-3 8 0 7 4s-9 3-7-4z" fill="#5fbe5e" stroke="none"/><path d="M0 46c30-9 60-6 90-1s60-3 80-2v15H0z" fill="#a9a3cc"/><path d="M114 40l-9 11M134 40l9 11" stroke-width="4"/><path d="M110 32h28l-3 10h-22z" fill="#ffc44d"/><path d="M115 32l3-12h12l3 12z" fill="#e6e2fa"/><circle cx="124" cy="26" r="3.200" fill="#3b2f78"/></g><ellipse cx="60" cy="51" rx="11" ry="2.500" fill="#7a72a8"/><ellipse cx="156" cy="52" rx="8" ry="2" fill="#7a72a8"/>'),
  kapadokya: cizim(gokR('k', [0, '#5f93cb'], [.6, '#f3c4b4'], [1, '#ffe0a4']) + '<circle cx="104" cy="37" r="9" fill="#fff6cf"/>' + periR(16, 40, 15) + periR(44, 25, 9) + periR(156, 34, 14) + periR(130, 20, 8) + '<path d="M0 48h170v10H0z" fill="#c04a40"/><path d="M0 48h170v2.500H0z" fill="#fff3dc"/>' + balonR(70, 21, 1.15, '#d9504c', '#f5ead2') + balonR(118, 15, .78, '#3a94b4', '#f0b046') + balonR(38, 12, .55, '#c8527c', '#f5d27a')),
  lunapark: cizim(gokR('l', [0, '#12406f'], [.6, '#3f8a9c'], [1, '#ffbe7e']) + `<g stroke="#9fd8dc" stroke-width="2" fill="none"><circle cx="86" cy="25" r="19.500"/><path d="M66 25h40M86 5v40M72 11l28 28M100 11L72 39" stroke-width="1.300"/><path d="M86 25L75 52M86 25l11 27" stroke="#2a6a8c" stroke-width="3"/></g>` + Array.from({length: 8}, (_, i) => `<circle cx="${86 + 19.5 * Math.cos(i * Math.PI / 4)}" cy="${25 + 19.5 * Math.sin(i * Math.PI / 4)}" r="3.600" fill="${['#f0606e', '#ffd45a', '#5fe6dc', '#ff9a4a'][i % 4]}" stroke="#1b0f2b" stroke-width="1.400"/>`).join('') + [[24, '#d8455a'], [146, '#2fa6a8']].map(([x, c]) => `<g transform="translate(${x} 50)" stroke="#1b0f2b" stroke-width="1.8"><path d="M-18 0v-13h36V0z" fill="#f6dfba"/><path d="M-22-12L0-34l22 22z" fill="${c}"/><path d="M-9-12L0-34 9-12z" fill="#f6dfba"/><path d="M-10 0v-12h7V0zM4 0v-12h7V0z" fill="${c}" stroke="none"/></g>`).join('') + '<path d="M0 48h170v10H0z" fill="#d8485c"/><path d="M0 48h170v2.500H0z" fill="#fff3dc"/>'),
  kar: cizim(gokR('n', [0, '#3f76b8'], [.7, '#aec6e6'], [1, '#f0c9cc']) + '<path d="M56 50l28-32 26 32z" fill="#93b2dc"/><path d="M72 32l12-14 11 14-6-2-5 4-5-4z" fill="#f0f6fd"/>' + camR(20, 1.35) + camR(44, .85) + camR(156, 1.2) + '<path d="M0 50c20-7 40-5 60-1s60 4 110-2v11H0z" fill="#e6f0fb"/><g stroke="#1b0f2b" stroke-width="1.8" fill="#f0f6fd"><circle cx="122" cy="42" r="10"/><circle cx="122" cy="25" r="7.500"/><path d="M113.500 18.500h17M116.500 18V9h11v9z" fill="#33406e"/><path d="M115 31.500h14v4h-14z" fill="#e2504f"/></g><path d="M123 25l9 1.500-9 2z" fill="#ff8a3a"/><circle cx="119.500" cy="23.500" r="1.200"/><circle cx="125" cy="23.500" r="1.200"/><path d="M0 53h170v5H0z" fill="#5b8fd0"/><g fill="#fff"><circle cx="62" cy="10" r="1.600"/><circle cx="96" cy="8" r="1.300"/><circle cx="140" cy="14" r="1.600"/><circle cx="35" cy="6" r="1.300"/><circle cx="104" cy="30" r="1.300"/><circle cx="68" cy="27" r="1.300"/></g>'),
};
IKON.top = SIMGE.serbest;
const PARCA = ['f', 'f2', 's', 'a', 'b', 'r'];
const kollukRank = id => id == 'oto' ? rankDurum('tek').rank : KOLLUK[id].rank || null;
const para = (tur, n) => `<span class="yil"><i>${tur == 'elmas' ? IKON.elmas : SIMGE.yildiz}</i><b>${n}</b></span>`;

/* ================= oda: duvar, zemin, kürsü ================= */
function odaKur(scene) {
  const g = new T.Group(); g.visible = false; g.name = 'soyunma'; scene.add(g);
  const c = document.createElement('canvas'); c.width = 1024; c.height = 1024; const x = c.getContext('2d'), M = '#1b0f2b';
  x.fillStyle = '#4b3a86'; x.fillRect(0, 0, 1024, 1024);
  // üst bant: krem duvar, turuncu şerit
  x.fillStyle = '#6a55a8'; x.fillRect(0, 0, 1024, 250); x.fillStyle = '#ff9a5c'; x.fillRect(0, 168, 1024, 26); x.fillStyle = '#ffd08a'; x.fillRect(0, 200, 1024, 12);
  for (let i = 0; i < 4; i++) { const X = i * 256, r = ['#3a9e9b', '#5c4797', '#3a9e9b', '#5c4797'][i], k = ['#2c7f80', '#4a387f', '#2c7f80', '#4a387f'][i]; x.fillStyle = M; x.fillRect(X, 250, 256, 774); x.fillStyle = k; x.fillRect(X + 7, 257, 242, 760); x.fillStyle = r; x.beginPath(); x.roundRect(X + 20, 272, 216, 732, 14); x.fill();
    x.strokeStyle = M; x.lineWidth = 7; x.lineCap = 'round'; for (let j = 0; j < 4; j++) { x.beginPath(); x.moveTo(X + 78, 312 + j * 22); x.lineTo(X + 178, 312 + j * 22); x.stroke(); } x.fillStyle = '#ffffff20'; x.fillRect(X + 34, 420, 14, 540);
    x.fillStyle = '#ffd98a'; x.strokeStyle = M; x.lineWidth = 6; x.beginPath(); x.roundRect(X + 188, 610, 22, 76, 11); x.fill(); x.stroke();
    x.fillStyle = '#fff3dc'; x.beginPath(); x.roundRect(X + 84, 440, 88, 54, 10); x.fill(); x.stroke(); x.fillStyle = M; x.font = '36px Titan'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(['7', '22', '10', '3'][i], X + 128, 469); }
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.wrapS = T.RepeatWrapping; t.repeat.set(5, 1); t.anisotropy = 4;
  const d = new T.Mesh(new T.PlaneGeometry(40, 8), new T.MeshBasicMaterial({map: t, fog: false})); d.position.set(0, 3.75, -3.4); g.add(d);
  const ust = new T.Mesh(new T.PlaneGeometry(60, 20), new T.MeshBasicMaterial({color: 0x6a55a8, fog: false})); ust.position.set(0, 17.7, -3.42); g.add(ust);
  // arkada yumuşak ışık yuvarlağı: karakter duvardan ayrılsın
  const ic = document.createElement('canvas'); ic.width = ic.height = 128; const ix = ic.getContext('2d'), gr = ix.createRadialGradient(64, 64, 6, 64, 64, 64); gr.addColorStop(0, '#fff0c8cc'); gr.addColorStop(.45, '#ffd98a66'); gr.addColorStop(1, '#ffd98a00'); ix.fillStyle = gr; ix.fillRect(0, 0, 128, 128); const it = new T.CanvasTexture(ic); it.colorSpace = T.SRGBColorSpace;
  const ay = new T.Mesh(new T.PlaneGeometry(8.5, 8.5), new T.MeshBasicMaterial({map: it, transparent: true, fog: false, depthWrite: false})); ay.position.set(0, 1.9, -3.3); g.add(ay);
  const z = new T.Mesh(new T.PlaneGeometry(60, 30), toon(0xc9824e, {rimAmt: 0})); z.rotation.x = -PI / 2; z.position.set(0, -.25, 9); z.receiveShadow = true; g.add(z);
  const k = new T.Mesh(new T.CylinderGeometry(1.3, 1.42, .25, 40), toon(0x7a3f98)); outline(k, 4.5, true); k.position.y = -.125; g.add(k);
  const h = new T.Mesh(new T.CylinderGeometry(1.12, 1.12, .012, 40), toon(0xffc44d, {rimAmt: 0})); h.position.y = .002; h.receiveShadow = true; g.add(h);
  return g;
}

export function soyunmaKur(b) {
  const oda = odaKur(b.scene), kok = document.createElement('section'); kok.id = 'soy'; kok.hidden = true; kok.setAttribute('role', 'dialog'); kok.dataset.tL = 'dukkan.baslik';
  kok.innerHTML = `<header id="soyUst"><button id="soyGeri" class="yuv" data-t-l="dukkan.geri">${SIMGE.sol}</button><h2 class="kon" data-t="dukkan.baslik"></h2><div class="soyPara"><span class="cip" id="soyYil" data-t-l="genel.yildizlarin"><i>${SIMGE.yildiz}</i><b></b></span><span class="cip" id="soyElm" data-t-l="genel.elmaslarin"><i>${IKON.elmas}</i><b></b></span></div></header>
    <div id="soySahne"><div id="soyTakim" role="group" data-t-l="dukkan.takimlar"></div><button id="soyZar" data-t-l="dukkan.rastgeleAd">${IKON.zar}<span data-t="dukkan.rastgele"></span></button></div>
    <div id="soyAlt"><div id="soyBilgi" role="status"></div><div id="soyAltSekme" role="tablist"></div><div id="soyIc"></div><nav id="soySekme" role="tablist">${GRUP.map(([id, i]) => `<button role="tab" data-g="${id}"><i>${IKON[i]}</i><span data-t="dukkan.${id}"></span></button>`).join('')}</nav></div>
    <div id="soyOnay" class="ortu" hidden><div class="panel" role="alertdialog" data-t-l="dukkan.onay"><div id="soyOnayIc"></div><div class="sira"><button class="ikinci" data-o="0" data-t="dukkan.vazgec"></button><button class="ana" data-o="1"></button></div></div></div>`;
  document.body.append(kok); dilUygula(document); const $ = s => kok.querySelector(s), ic = $('#soyIc'), bilgi = $('#soyBilgi');
  let sekme = 'kar', alan = 'f', on = 0, deneme = null, geriAl = null, surukle = null, hiz = 0, bekle = 0, t = 0, yer = 0, demoT = 0, girdi = false, elm = null, kx = 0, ky = 0, hx = 0, hy = 0;   // kx, ky: görüntünün kayması; hx, hy: varacağı yer
  const S = {acik: false, don: 0}, sonAlt = {forma: 'renk', efekt: 'kuyruk'}, vitrin = () => sekme == 'kar' || sekme == 'saha';   // vitrin: takım değil, karakter ya da saha seçiliyor
  const yazim = yazimKur(kok, () => { if (S.acik) b.evOlc(false); });
  const simdiki = () => sekme == 'renk' ? alan : ALANI[sekme], secili = a => a == 'kar' ? b.ben().id : a == 'saha' ? b.saha().id : gorunen()[a];
  const gorunen = () => deneme && ALAN[deneme.alan] ? {...F.aktif(), [deneme.alan]: deneme.id} : F.aktif(), turu = a => ALAN[a] || a, esya = (a, id) => F.esya(turu(a), id);
  const oz = () => OZ[b.ben().id] || OZ.yedi, hex = (a, tk = gorunen()) => tk[a] ? RENK[tk[a]].hex : oz()[a];
  const parcaRenk = a => { if (a != 'r') return css(hex(a)); const r = kollukRank(gorunen().r); return r && r != 'mahalle' ? ARMA_RENK[r].orta : 'transparent'; };
  const demo = () => ['kuyruk', 'file', 'kutlama'].includes(sekme);

  /* ---------- çizim ---------- */
  const paraCiz = () => { $('#soyYil b').textContent = b.yildiz(); $('#soyElm b').textContent = F.elmas(); };
  const giy = () => { b.giy(gorunen()); poz(); };
  /** Forma seçilirken sade duruş: yakın el belde, top yanda; göğüs açık kalır */
  function poz() { const k = b.ben(), o = k.olcu, r = k.govde.geometry.userData.kutu.rx, y = o.kalca; if (!['no', 'renk', 'desen'].includes(sekme) || !S.acik) { k.durus(null); return; }
    if (sekme == 'no') { k.durus(sirtDurus(k)); return; }
    k.durus({L: [-r * .95, y + .16, o.kalcaZ + .06], R: [r + .42, y + .3, -.32], dL: [-r * .5 - .3, -.02, .5], dR: [.02, -.16, .9], top: [r + .62, y + .42, -.1]}); }
  function takimCiz() { $('#soyTakim').hidden = vitrin(); $('#soyZar').hidden = grubu(sekme)[0] != 'forma'; $('#soyTakim').innerHTML = F.takimlar().map((k, i) => { const r = css(k.f ? RENK[k.f].hex : oz().f), v = i == F.secili(); return `<button data-t="${i}" class="${v ? 'v' : ''}" aria-pressed="${v}" aria-label="${yazi('dukkan.takim', {n: i + 1})}"><svg viewBox="0 0 24 24"><path d="${FORMA}" fill="${r}" stroke="#1b0f2b" stroke-width="1.8" stroke-linejoin="round"/></svg><b>${i + 1}</b></button>`; }).join(''); }
  const yeniVar = s => s != 'no' && (F.yeniler(s).length > 0 || s == 'renk' && F.yeniler('kolluk').length > 0);
  function sekmeCiz() {
    const g = grubu(sekme); $('#soyAlt').dataset.s = sekme; for (const e of kok.querySelectorAll('#soySekme button')) { const v = e.dataset.g == g[0]; e.classList.toggle('v', v); e.setAttribute('aria-selected', v); e.classList.toggle('nokta', GRUP.find(x => x[0] == e.dataset.g)[2].some(yeniVar)); }
    const k = $('#soyAltSekme'); k.hidden = g[2].length < 2; k.innerHTML = g[2].length < 2 ? '' : g[2].map(s => `<button role="tab" data-s="${s}" class="${s == sekme ? 'v' : ''} ${yeniVar(s) ? 'nokta' : ''}" aria-selected="${s == sekme}">${yazi('dukkan.' + s)}</button>`).join('');
  }
  const kilitIz = (tur, id) => { const d = F.durum(tur, id); return d.acik ? '' : `<em>${d.para ? para(d.para, d.fiyat) : `<i class="kup">${SIMGE.kilit}</i>`}</em>`; };
  const resimler = new Map(), resim = (anahtar, yap) => { if (!resimler.has(anahtar)) { if (resimler.size > 160) resimler.clear(); resimler.set(anahtar, yap().toDataURL()); } return resimler.get(anahtar); };
  function icCiz(kaydir = false) {
    const ust = kaydir ? 0 : ic.querySelector('.liste')?.scrollTop || 0, tk = gorunen();
    if (sekme == 'no') { const n = tk.no;
      yazim.bitir(); ic.innerHTML = `<div class="adSat"><input id="soyAd" maxlength="${AD_EN + 4}" autocomplete="off" autocorrect="off" autocapitalize="words" spellcheck="false" enterkeyhint="done" placeholder="${yazi('genel.adinYaz')}" aria-label="${yazi('dukkan.formadaAd')}"><span class="adSay"></span><button id="soyTamam" class="ana">${yazi('genel.tamam')}</button></div><div class="tus">${[1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map(i => `<button data-r="${i}">${i}</button>`).join('')}</div><div class="sira"><button class="ikinci" data-r="kendi" aria-pressed="${n == null}">${yazi('dukkan.kendiNo')}</button><button class="ikinci" data-r="sil"><i>${IKON.sil}</i>${yazi('dukkan.sil')}</button></div>`;
      const g = $('#soyAd'); yazim.bagla(g); g.value = tk.ad; $('.adSay').textContent = `${tk.ad.length}/${AD_EN}`; return; }
    let h = '';
    if (sekme == 'kar') { h = '<div class="liste kartlar karlar">'; for (const id in KARAKTERLER) h += `<button data-e="${id}" class="${id == b.ben().id ? 'v' : ''} ${F.sahip('kar', id) ? '' : 'k'}" style="--n:#b9a9c4"><i>${b.karResim(id)}</i><span>${KARAKTERLER[id].ad}</span>${kilitIz('kar', id)}</button>`; }
    else if (sekme == 'saha') { h = '<div class="liste sahalar">'; for (const id in SAHA) h += `<button data-e="${id}" class="saha ${id == b.saha().id ? 'v' : ''} ${F.sahip('saha', id) ? '' : 'k'}"><i style="background:${RESIM[id]}"></i><b>${SAHA[id].ad}</b><span>${SAHA[id].not}</span>${kilitIz('saha', id)}</button>`; }
    else if (sekme == 'renk') { const adlar = {b: oz().bant, s: oz().sort, f2: oz().serit};
      h = `<div class="parcalar">${PARCA.map(a => `<button data-p="${a}" class="${a == alan ? 'v' : ''}" aria-pressed="${a == alan}"><i style="background:${parcaRenk(a)}"></i>${yazi('parca.' + (adlar[a] || a))}</button>`).join('')}</div><div class="liste ${alan == 'r' ? 'kartlar' : 'renkler'}">`;
      if (alan == 'r') for (const id in KOLLUK) { const e = KOLLUK[id], r = kollukRank(id); h += `<button data-e="${id}" class="${tk.r == id ? 'v' : ''} ${F.sahip('kolluk', id) ? '' : 'k'}" style="--n:${NADIR[e.nadir].renk}"><i class="kolRes ${e.mac ? 'mac' : ''}">${r ? armaSVG(r) : IKON.sil}</i><span>${e.ad}</span>${kilitIz('kolluk', id)}</button>`; }
      else {
      h += `<button data-e="" class="${tk[alan] ? '' : 'v'}" aria-label="${yazi('dukkan.kendiRengi')}"><s style="background:${css(oz()[alan])}"><u>${yazi('dukkan.kendi')}</u></s></button>`;
      for (const id in RENK) { const r = RENK[id]; h += `<button data-e="${id}" class="${tk[alan] == id ? 'v' : ''} ${F.sahip('renk', id) ? '' : 'k'}" aria-label="${r.ad}"><s class="${r.parlak ? 'parlak' : ''}" style="background-color:${css(r.hex)}"></s>${kilitIz('renk', id)}</button>`; } }
    } else { const a = simdiki(), tur = turu(a); h = '<div class="liste kartlar">';
      for (const id in TURLER[tur]) { const e = TURLER[tur][id], f = hex('f'), f2 = hex('f2'), src = resim([tur, id, tur == 'desen' ? f + '_' + f2 : tur == 'kuyruk' ? tk.t : ''].join(), () => ({desen: () => desenResim(id, f, f2), top: () => topResim(id), file: () => fileResim(id), kuyruk: () => kuyrukResim(id, tk.t), kutlama: () => kutlamaResim(id)})[tur]());
        h += `<button data-e="${id}" class="${tk[a] == id ? 'v' : ''} ${F.sahip(tur, id) ? '' : 'k'}" style="--n:${NADIR[e.nadir].renk}"><img src="${src}" alt=""><span>${e.ad}</span>${kilitIz(tur, id)}</button>`; } }
    ic.innerHTML = h + '</div>'; const l = ic.querySelector('.liste'); if (kaydir) { const v = l.querySelector('.v'); l.scrollTop = v ? max(0, v.offsetTop - l.clientHeight / 2 + v.offsetHeight / 2) : 0; } else l.scrollTop = ust;
  }
  /** Bu karakterde şerit yalnız desende mi görünüyor */
  const bosSerit = a => a == 'f2' && gorunen().d == 'duz' && !(k => k[2] + k[7])(bolgeSay(b.ben()));
  /** Seçili eşyanın adı, nasıl açıldığı ve tek düğme */
  function bilgiCiz() {
    const a = simdiki();
    if (geriAl) { bilgi.className = ''; bilgi.innerHTML = `<div><b>${yazi('dukkan.rastgeleAd')}</b><small>${yazi('dukkan.rastgeleNe')}</small></div><button class="ikinci" data-b="geri">${yazi('dukkan.geriAl')}</button>`; return; }
    if (sekme == 'no') { const tk = F.aktif(); bilgi.className = ''; bilgi.innerHTML = `<div><b>${yazi(tk.ad ? 'dukkan.adNo' : 'dukkan.adYok')}</b><small>${yazi('dukkan.adNe', {n: AD_EN})}</small></div>`; return; }
    const id = secili(a), e = id ? esya(a, id) : null; if (!e) { bilgi.className = ''; bilgi.innerHTML = `<div><b>${yazi('dukkan.kendiRengi')}</b><small>${yazi('dukkan.ilkHali')}</small></div><span class="ustunde">${yazi('dukkan.ustunde')}</span>`; return; }
    const d = F.durum(turu(a), id), nd = NADIR[e.nadir]; let alt = '', sag = `<span class="ustunde">${yazi(vitrin() ? 'dukkan.secili' : 'dukkan.ustunde')}</span>`;
    if (d.kosul) { alt = `<small>${d.yaz}</small>${d.hedef > 1 ? `<u><s style="width:${d.n / d.hedef * 100}%"></s><b>${d.n}/${d.hedef}</b></u>` : ''}`; sag = `<span class="kilitli">${SIMGE.kilit}</span>`; }
    else if (d.para) { const el = d.para == 'elmas'; alt = `<small>${d.eksik ? yazi(el ? 'dukkan.eksikElmas' : a == 'kar' ? 'dukkan.eksikYildizKisa' : 'dukkan.eksikYildiz', {n: d.eksik}) : yazi('dukkan.deniyorsun')}</small>`; sag = `<button class="ana al" data-b="al" ${d.eksik ? 'aria-disabled="true"' : ''}>${d.eksik ? '' : yazi('dukkan.ac') + ' '}${para(d.para, d.fiyat)}</button>`; }
    else if (d.deneme) { const g = F.durum(turu(a), id, true); alt = `<small>${yazi('dukkan.deneme', {yol: g.para ? yazi('genel.' + g.para, {n: g.fiyat}) : dil() == 'tr' ? g.yaz[0].toLocaleLowerCase('tr') + g.yaz.slice(1) : g.yaz})}</small>`; }
    else if (a == 'r') alt = `<small>${yazi('dukkan.' + (id == 'oto' ? kollukRank('oto') == 'mahalle' ? 'bronzaCik' : 'rankla' : id == 'yok' ? 'kolBos' : 'kazandigin'))}</small>`;
    else if (a == 'saha') alt = `<small>${yazi('dukkan.yalnizGorunus', {not: e.not})}</small>`;
    else if (a != 'kar') alt = `<small>${yazi('dukkan.' + (bosSerit(a) ? 'desenSec' : turu(a) == 'renk' ? 'herParca' : 'senin'))}</small>`;
    bilgi.className = d.acik ? '' : 'kapali'; bilgi.innerHTML = `<div><b>${e.ad}${a == 'kar' ? '' : `<mark style="background:${nd.renk}">${nd.ad}</mark>`}</b>${a == 'kar' ? `<ul>${etiketler(id)}</ul>` : ''}${alt}</div>${sag}`;
  }
  const hepsi = kaydir => { paraCiz(); takimCiz(); sekmeCiz(); icCiz(kaydir); bilgiCiz(); };

  /* ---------- seçimler ---------- */
  /** Karakter ya da saha: hemen gösterilir, oyuncununsa seçilir */
  function vitrinSec(a, id) { geriAl = null; const benim = a == 'kar' ? b.karSec(id) : b.sahaSec(id); deneme = benim ? null : {alan: a, id}; if (a == 'saha') b.scene.background.set(b.saha().renk.tema); if (a == 'kar') { S.don = 0; hiz = 0; bekle = 1.6; poz(); b.evOlc(false); } }
  /** Alınmamış karakter ya da sahadan seçiliye döner */
  function vitrinBirak() { if (deneme?.alan == 'kar') b.karSec(b.K.kar); else if (deneme?.alan == 'saha') b.sahaSec(b.K.saha); if (vitrin()) deneme = null; }
  function sec(a, id) {
    if (vitrin()) { vitrinSec(a, id); b.ses[deneme ? 'tik' : 'dugme'](); secimIsle(a, id); bilgiCiz(); return; }
    if (grubu(sekme)[0] == 'forma') on = 2.2;   // giysi seçerken ön yüz görünür
    geriAl = null; const tur = turu(a); if (id === '' || F.sahip(tur, id)) { deneme = null; b.takimDegisti(F.degistir({[a]: id})); b.ses.dugme(); } else { deneme = {alan: a, id}; b.ses.tik(); }
    giy(); if (demo()) demoT = 0; if (sekme == 'renk' && alan == 'f' || !deneme) takimCiz(); secimIsle(a, id); bilgiCiz();
    if (sekme == 'renk') for (const e of ic.querySelectorAll('[data-p]')) e.firstElementChild.style.background = parcaRenk(e.dataset.p);
  }
  const secimIsle = (a, id) => { for (const e of ic.querySelectorAll('[data-e]')) e.classList.toggle('v', e.dataset.e === id); };
  function sekmeSec(s, sessiz) { if (sekme == s && !sessiz) return; $('#soyAd')?.blur(); yazim.bitir(); vitrinBirak(); if (deneme || geriAl) { deneme = geriAl = null; giy(); } sekme = s; sonAlt[grubu(s)[0]] = s; if (grubu(s)[0] == 'forma') on = 2.2; sahneKur(); if (s != 'no' && !vitrin()) { F.goruldu(s); if (s == 'renk') { if (F.yeniler('kolluk').length) alan = 'r'; F.goruldu('kolluk'); } } else bekle = 0; demoT = 0; poz(); hepsi(true); b.evOlc(false); if (!sessiz) b.ses.dugme(); }
  function onayCiz() { const {alan: a, id} = deneme, d = F.durum(turu(a), id); $('#soyOnayIc').innerHTML = `<h2>${esya(a, id).ad}</h2><p>${yazi('dukkan.onaySoru', {n: d.fiyat, var: F.elmas()})}</p>`; $('#soyOnay .ana').innerHTML = para('elmas', d.fiyat); }
  function satinAl(onayli) {
    if (!deneme) return; const {alan: a, id} = deneme, tur = turu(a), d = F.durum(tur, id); if (!d.para) return;
    if (d.eksik) { b.ses.hayir(); const e = $('.al'); e?.classList.remove('salla'); void e?.offsetWidth; e?.classList.add('salla'); return; }
    if (d.para == 'elmas' && !onayli) { onayCiz(); $('#soyOnay').hidden = false; b.ses.tik(); return; }
    if (!F.al(tur, id)) return; deneme = null; if (vitrin()) vitrinSec(a, id); else b.takimDegisti(F.degistir({[a]: id})); giy(); b.ses.ac(); b.titre([20, 30, 50]); b.ben().sevin(); b.kutla(); hepsi();
  }
  function rastgele() {
    if (sekme == 'no') $('#soyAd')?.blur(); const eski = {...F.takimlar()[F.secili()]}, renk = Object.keys(RENK).filter(k => F.sahip('renk', k)), des = Object.keys(DESEN).filter(k => F.sahip('desen', k)), pick = L => L[random() * L.length | 0]; let y;
    for (let i = 0; i < 40; i++) { y = {f: pick(renk), f2: pick(renk), s: pick(renk), a: pick(renk), b: pick(renk), d: pick(des)}; const h = k => RENK[y[k]].hex; if (y.f != eski.f && uzaklik(h('f'), h('f2')) > 60 && karsitlik(h('f'), h('f2')) > 1.5 && uzaklik(h('f'), h('s')) > 45 && uzaklik(h('s'), h('a')) > 40) break; }
    deneme = null; geriAl = eski; b.takimDegisti(F.degistir(y)); giy(); b.ses.at(); b.titre(12); hiz = 9; bekle = 1; hepsi();
  }
  function rakam(r) { const tk = F.aktif(); let n = tk.no; if (r == 'kendi') n = null; else if (r == 'sil') n = n == null || n < 10 ? null : Math.floor(n / 10); else { r = +r; n = n == null || n > 9 || !girdi ? r : n * 10 + r; } girdi = r !== 'kendi' && r !== 'sil'; b.takimDegisti(F.degistir({no: n})); giy(); b.ses.dugme(); ic.querySelector('[data-r=kendi]').setAttribute('aria-pressed', n == null); }

  /* ---------- dokunuş ---------- */
  kok.addEventListener('click', e => {
    const d = e.target.closest('button'); if (!d) { if (e.target.id == 'soyOnay') $('#soyOnay').hidden = true; return; } if (document.activeElement == d) d.blur(); const s = d.dataset;
    if (d.id == 'soyTamam') { $('#soyAd').blur(); b.ses.dugme(); } else if (d.id == 'soyGeri') S.kapat(); else if (d.id == 'soyZar') rastgele(); else if (s.o) { $('#soyOnay').hidden = true; if (s.o == '1') satinAl(true); else b.ses.dugme(); }   // önce: Vazgeç'te çeviri için data-t de var
    else if (s.t != null) { geriAl = deneme = null; b.takimDegisti(F.takimSec(+s.t)); giy(); hiz = 7; bekle = 1; b.ses.dugme(); hepsi(); }
    else if (s.g) { if (grubu(sekme)[0] != s.g) sekmeSec(sonAlt[s.g] || GRUP.find(g => g[0] == s.g)[2][0]); } else if (s.s) sekmeSec(s.s); else if (s.p) { if (s.p == 'r') { hiz = 0; bekle = 4; S.don = -.35; } if (deneme || geriAl) { deneme = geriAl = null; giy(); } alan = s.p; b.ses.dugme(); icCiz(true); bilgiCiz(); }
    else if (s.e != null) sec(simdiki(), s.e); else if (s.r) rakam(s.r);
    else if (s.b == 'al') satinAl(false); else if (s.b == 'geri') { b.takimDegisti(F.degistir(geriAl)); geriAl = null; giy(); b.ses.dugme(); hepsi(); }
  });
  ic.addEventListener('input', e => { if (e.target.id != 'soyAd' || e.isComposing) return; adAl(e.target, true); });
  ic.addEventListener('compositionend', e => adAl(e.target, true)); ic.addEventListener('focusout', e => { if (e.target.id == 'soyAd') { adAl(e.target, false); bilgiCiz(); } });
  function adAl(g, yazarken) { const y = adTemizle(g.value, yazarken); if (g.value != y) { const i = g.selectionStart; g.value = y; try { g.setSelectionRange(i, i); } catch {} } const s = adTemizle(y); $('.adSay').textContent = `${s.length}/${AD_EN}`; if (s != F.aktif().ad) { b.takimDegisti(F.degistir({ad: s})); giy(); } }
  // çevirme: yalnız sahnede; bırakınca hızıyla döner, sonra ağır ağır kendi kendine
  const sahne = $('#soySahne');
  kok.addEventListener('pointerdown', e => { b.sesBaslat(); e.stopPropagation(); const yz = yazim.acik; if (e.target.closest('button,input') || !e.target.closest('#soySahne')) { if (!yz && !e.target.closest('input')) $('#soyAd')?.blur(); return; } if (!yz) $('#soyAd')?.blur(); if (surukle) return; surukle = {id: e.pointerId, x: e.clientX, z: e.timeStamp}; hiz = on = 0; try { sahne.setPointerCapture(e.pointerId); } catch {} });
  kok.addEventListener('pointermove', e => { if (surukle?.id != e.pointerId) return; const dx = e.clientX - surukle.x, dt = max(4, e.timeStamp - surukle.z) / 1000; S.don += dx * .0125; hiz = hiz * .5 + dx * .0125 / dt * .5; surukle.x = e.clientX; surukle.z = e.timeStamp; });
  const birak = e => { if (surukle?.id == e.pointerId) { if (e.timeStamp - surukle.z > 90) hiz = 0; hiz = max(-14, min(14, hiz)); surukle = null; bekle = 1.6; } }; kok.addEventListener('pointerup', birak); kok.addEventListener('pointercancel', birak);
  for (const n of ['mousedown', 'touchend']) kok.addEventListener(n, e => { if (yazim.acik && e.cancelable && !e.target.closest('input,button')) e.preventDefault(); }, {passive: false}); // yazarken sahneye dokunmak klavyeyi kapatmasın: karakter çevrilebilir
  for (const n of ['touchmove', 'touchstart']) kok.addEventListener(n, e => { e.stopPropagation(); if (n == 'touchmove' && e.cancelable && !e.target.closest('.liste')) e.preventDefault(); }, {passive: false});
  addEventListener('keydown', e => { if (!S.acik) return; e.stopImmediatePropagation(); if (e.key == 'Escape') { if (!$('#soyOnay').hidden) $('#soyOnay').hidden = true; else S.kapat(); } else if (e.key == 'Enter' && e.target.id == 'soyAd') e.target.blur(); }, true);

  /* ---------- sahne ---------- */
  /** Saha bölümünde sahanın kendisi, ötekilerde soyunma odası */
  function sahneKur() {
    const s = sekme == 'saha'; if (S.saha === s) return; S.saha = s; oda.visible = !s; b.scene.background = s ? new T.Color(b.saha().renk.tema) : null; if (s) { b.saha().ac(); return; } b.saha().kapat();
    const {hemi, gunes} = b.isik; hemi.color.set(0xfff0e0); hemi.groundColor.set(0x8a6aa8); hemi.intensity = 1.5; gunes.color.set(0xfff3dc); gunes.intensity = 2.4; gunes.position.set(-6, 13, 12);
  }
  /** Numara sekmesi: sırt yakından. Yazarken yer azsa baş da kadrajdan çıkar */
  function sirtKadraj(r) { const o = b.ben().olcu, az = r.height < 170, a = o.kalca - (az ? 0 : yazim.acik ? .12 : .34), u = min(b.ben().boy, o.kalca + o.basY + (az ? -.25 : r.height < 260 ? .12 : .62)); return {x: 0, y: (a + u) / 2, h: u - a, w: yazim.acik ? 1.75 : 2.35}; }
  const p0 = new T.Vector3(), HX = 2.75, HY = 3.05, TM = {k: 1};
  Object.assign(S, {
    ac(s = null) {
      if (S.acik) return; S.acik = true; S.saha = null; deneme = geriAl = null; if (s) sekme = s == 'kolluk' ? 'renk' : s; kok.hidden = false; document.body.classList.add('soyunmada');
      S.don = grubu(sekme)[0] == 'forma' ? -.3 : 0; on = 2.2; hiz = 0; bekle = 0; t = 0; giy(); sekmeSec(sekme, true); if (sekme == 'kar' && !F.sahip('kar', b.ben().id)) { deneme = {alan: 'kar', id: b.ben().id}; bilgiCiz(); } b.evOlc(true); b.ses.dugme();
    },
    kapat() {
      if (!S.acik) return; $('#soyAd')?.blur(); yazim.bitir(); vitrinBirak(); S.acik = false; $('#soyOnay').hidden = true; surukle = null; deneme = geriAl = null; kok.hidden = true; document.body.classList.remove('soyunmada'); oda.visible = false; b.ctx.cam.clearViewOffset(); b.scene.background = null; b.saha().ac(); b.pota.gor = false; b.pota.fil = b.pota.sal = 0; b.toplar[0].m.scale.setScalar(1); b.efekt.sil(); F.yaz(); b.takimDegisti(F.aktif()); giy(); b.kapandi(); b.evOlc(true); b.ses.dugme();
    },
    kadraj(ek, hemen) {
      const r = sahne.getBoundingClientRect(), dm = demo(), C = sekme == 'saha' ? {x: .75, y: 2.35, h: 5, w: 5.4} : dm ? (sekme == 'kuyruk' ? {x: 1.25, y: 1.95, h: 5.1, w: 5.5} : {x: HX + .1, y: 3.05, h: 3.3, w: 3.6}) : sekme == 'no' ? sirtKadraj(r) : {x: .1, y: (b.ben().boy - .1) / 2, h: b.ben().boy + (sekme == 'top' ? 1.5 : .45), w: 3.4};
      const p = min(r.height / C.h, r.width / C.w), [W, H] = ekranBoyu(); hx = r.left + r.width / 2 - W / 2; hy = r.top + r.height / 2 - H / 2; if (hemen) { kx = hx; ky = hy; }
      // kamera sahnenin ortasına bakar, görüntü kaydırılır: yoksa kamera zeminin altına inerdi
      b.ctx.cam.setViewOffset(W, H, -kx, -ky, W, H); return b.evKadraj(W, H, W / 2 - C.x * p, H / 2 + C.y * p, p, 1, ek);
    },
    adim(dt) {
      if (abs(hx - kx) + abs(hy - ky) > .2) { const a = 1 - exp(-dt * 10), [W, H] = ekranBoyu(); kx += (hx - kx) * a; ky += (hy - ky) * a; b.ctx.cam.setViewOffset(W, H, -kx, -ky, W, H); } // kamerayla aynı hızda kayar
      t += dt; bekle -= dt; if (!surukle) { S.don += hiz * dt; on -= dt; const onde = sekme == 'no' || sekme == 'top' || on > 0; if (onde && bekle <= 0) { const y = sekme == 'no' ? PI + .12 + .2 * sin(t * .9) : -.3 + .28 * sin(t * .9), e = Math.atan2(sin(S.don - y), cos(S.don - y)); S.don -= e * (1 - exp(-dt * 7)); hiz = 0; } const h = bekle > 0 || onde ? 0 : .55; // Numara sekmesinde sırt, öteki giysilerde bir süre ön yüz görünür
         hiz += (h - hiz) * (1 - exp(-dt * (bekle > 0 ? 3.2 : 2))); }
      const ben = b.ben(), m = b.toplar[0].m, P = b.pota; P.gor = demo() || sekme == 'saha'; if (sekme == 'saha') { P.x = 2.1; P.y = 3.2; P.yon = 1; P.don = .5; } yer += ((sekme == 'top' ? 1 : 0) - yer) * (1 - exp(-dt * 12));
      if (demo()) { // top elden çıkar, çemberden geçer, düşer: kuyruk, file ve kutlama aynı gösteride
        P.x = HX; P.y = HY; P.yon = 1; P.don = .5; demoT += dt; P.fil *= exp(-dt * 3.2); P.sal *= exp(-dt * 4); const U = .95, g = 11, tt = b.toplar[0]; p0.set(ben.vitrinTop.x, min(2.4, ben.vitrinTop.y), 0); const vx = (HX - p0.x) / U, vy = (HY - p0.y) / U + g * U / 2, u = demoT - .35;
        m.scale.setScalar(1); if (u < 0) { m.position.lerp(p0, min(1, dt * 20)); m.scale.setScalar(max(.01, min(1, demoT * 6))); TM.k = 1; }
        else { const X = u < U ? p0.x + vx * u : HX + (u - U) * .5, Y = p0.y + vy * u - g * u * u / 2; if (u >= U && TM.k) { TM.k = 0; P.fil = 1; P.sal = .15; if (!b.efekt.patla(HX, HY, 2)) b.klasikPatla(HX, HY); ben.tepki('mutlu', 1); }
          m.position.set(X, max(.3, Y), 0); m.rotation.z -= dt * 7; tt.p.set(X, Y, 0); tt.v.set(u < U ? vx : .5, vy - g * u, 0); if (u < U && !b.efekt.iz(tt, dt, 2)) b.klasikIz(tt); if (Y < .3) m.scale.setScalar(max(.01, 1 - (u - U) * 1.6)); }
        if (demoT > 2.5) demoT = 0;
      } else if (yer > .01) { // top sekmesi: top karakterin YANINDA büyür ve ağır ağır döner ki her yanı görünsün; karakteri kapatmaz, sürükleyince o da döner
        const k = yer * yer * (3 - 2 * yer); p0.set(1.12, 1.62, .9); m.position.lerp(p0, k); m.scale.setScalar(1 + .95 * k); m.rotation.set(.28 * k, S.don * 1.4 + t * .5, .12 * k); }
      else m.scale.setScalar(1);
      b.efekt.her(dt); const n = F.elmas(); if (n != elm) { elm = n; paraCiz(); }
    },
    yenile() { if (!S.acik) return; hepsi(); if (!$('#soyOnay').hidden && deneme) onayCiz(); },
  });
  return S;
}
