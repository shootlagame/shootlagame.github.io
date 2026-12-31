/* Sesler (hepsi anında üretilir, dosya yok) ve titreşim. */
const {max, min, random} = Math;
let ac = null, gur = null, kisik = null;
export const ayar = {ses: true, titresim: true};
export const titresimVar = typeof navigator != 'undefined' && typeof navigator.vibrate == 'function';
/** Kısa titreşim; telefon desteklemiyorsa sessizce geçer */
export function titre(d) { if (ayar.titresim && titresimVar) try { navigator.vibrate(d); } catch {} }
/** İlk dokunuşta çağrılır: tarayıcı sesi ancak o zaman açar */
export function sesBaslat() {
  try {
    ac ||= new (window.AudioContext || window.webkitAudioContext)(); if (ac.state != 'running') ac.resume();
    if (!gur) { kisik = ac.createDynamicsCompressor(); kisik.connect(ac.destination); gur = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = gur.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = random() * 2 - 1; }
  } catch {}
}
export function sesDurdur() { try { ac?.suspend(); } catch {} }
function ton(f, f2, s, g, tip = 'sine', gec = 0) {
  if (!gur || !ayar.ses) return; const t = ac.currentTime + gec, o = ac.createOscillator(), a = ac.createGain(); o.type = tip;
  o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(max(20, f2), t + s); a.gain.setValueAtTime(g, t); a.gain.exponentialRampToValueAtTime(.0008, t + s);
  o.connect(a).connect(kisik); o.start(t); o.stop(t + s + .02);
}
function hisir(f, q, s, g, f2 = f, gec = 0) {
  if (!gur || !ayar.ses) return; const t = ac.currentTime + gec, b = ac.createBufferSource(), k = ac.createBiquadFilter(), a = ac.createGain(); b.buffer = gur; k.type = 'bandpass'; k.Q.value = q;
  k.frequency.setValueAtTime(f, t); k.frequency.exponentialRampToValueAtTime(f2, t + s); a.gain.setValueAtTime(.0008, t); a.gain.linearRampToValueAtTime(g, t + s * .15); a.gain.exponentialRampToValueAtTime(.0008, t + s);
  b.connect(k).connect(a).connect(kisik); b.start(t, random() * .3, s + .05);
}
export const ses = {
  yer: g => { ton(150, 62, .13, .5 * g); hisir(420, 1, .05, .16 * g); },
  kum: g => hisir(520, .7, .12, .34 * g, 260),
  cember: g => { ton(520, 470, .28, .16 * g, 'triangle'); ton(1310, 1240, .2, .07 * g); },
  pano: g => { ton(210, 120, .1, .4 * g, 'triangle'); hisir(900, 1, .05, .2 * g); },
  file: () => hisir(2600, .8, .3, .5, 900),
  at: () => hisir(700, .8, .16, .16, 1700),
  blok: () => { ton(120, 50, .18, .6, 'triangle'); hisir(600, 1, .09, .4); },
  basket: n => { const b = 392 * 2 ** (min(n, 9) / 12 * 1.5); ton(b, b, .2, .12, 'triangle'); ton(b * 1.5, b * 1.5, .3, .11, 'triangle', .07); },
  tik: () => ton(980, 900, .06, .13, 'square'),
  duduk: () => { for (const f of [196, 247, 294]) ton(f, f * .98, .95, .1, 'sawtooth'); },
  son: () => { [523, 659, 784, 1047].forEach((f, i) => ton(f, f, .32, .14, 'triangle', i * .08)); hisir(1100, .5, 1.4, .3, 1700); },
  odul: () => { ton(988, 988, .1, .1, 'triangle'); ton(1319, 1319, .26, .12, 'triangle', .07); },
  dolu: () => { ton(440, 880, .22, .09, 'triangle'); ton(880, 1175, .2, .07, 'triangle', .12); },
  super: () => { ton(220, 880, .3, .16, 'sawtooth'); hisir(500, .6, .4, .35, 2600); },
  kukre: () => { ton(190, 58, .75, .3, 'sawtooth'); ton(118, 44, .8, .32, 'square'); hisir(330, .8, .75, .5, 120); },
  isin: () => { for (let i = 0; i < 4; i++) ton(520 + i * 260, 900 + i * 330, .1, .09, 'square', i * .075); ton(300, 1500, .5, .1, 'sine'); },
  gong: () => { ton(740, 700, .7, .16, 'triangle'); ton(1110, 1090, .5, .08); ton(740, 700, .8, .16, 'triangle', .16); },
  gorev: () => [659, 784, 988].forEach((f, i) => ton(f, f, .22, .1, 'triangle', i * .07)),
  ac: () => { [523, 659, 784, 1047, 1319].forEach((f, i) => ton(f, f, .3, .12, 'triangle', i * .07)); },
  dugme: () => ton(420, 560, .07, .1, 'triangle'), hayir: () => ton(220, 160, .14, .14, 'triangle'),
};
