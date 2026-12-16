// Chatarrería: sobrevive a la chatarra con tu avatar; el robot de Tuercas es el jefe final.
// 6 ataques y 6 soportes; ataque al nivel máximo + su soporte = fusión; dos fusiones = súper fusión.
(function () {
'use strict';
const SP = window.CHA_SP;
const $ = s => document.querySelector(s);
const cv = $('#cv'), g = cv.getContext('2d');
const Q = new URLSearchParams(location.search);
const PRUEBA = Q.has('prueba');
const CICLO_JEFE = 150, REY = 900, ROBOT = 1800, MAXN = 5, RANURAS = 6;
let W = 0, H = 0, DPR = 1, ESC = 1;
function medir() {
  DPR = Math.min(2, devicePixelRatio || 1); W = innerWidth; H = innerHeight;
  cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR);
  ESC = Math.max(.72, Math.min(1.2, Math.min(W, H) / 600));
}
addEventListener('resize', medir); medir();

const TAM = { robot: [150, 160], lata: [32, 32], tornillo: [24, 24], dron: [36, 32], chatarra: [54, 54], resorte: [34, 34],
  aspiradora: [124, 114], compactadora: [146, 134], grua: [140, 130], rey: [190, 190],
  engrane: [30, 30], sierra: [40, 40], tuerca: [15, 15], clavo: [26, 8], misil: [28, 12], mina: [24, 24], martillo: [46, 46], llave: [26, 26],
  gema0: [13, 13], gema1: [17, 17], gema2: [22, 22], bala: [18, 18], aceite: [26, 26], iman: [26, 26], cofre: [36, 32],
  llanta: [64, 64], tubo: [80, 40], caja: [52, 52] };
for (const k in TAM) SP.carga(k, TAM[k][0], TAM[k][1]);
// tu avatar de la cuenta de juegos (el mismo de Monstruos, Tercia y Tuercas); sin cuenta, uno al azar fijo
function miReceta() {
  const lee = k => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } };
  const ses = lee('juegos-sesion'), x = lee('juegos-avatar'), A = window.Avatar;
  if (!A) return null;
  if (x && x.r && (!x.id || !ses || x.id === ses.id)) return x.r;
  return A.deNombre(ses && ses.nombre || 'Chatarrero');
}
const YO = { w: 40, h: 68 };
try {
  const r = miReceta();
  if (r) SP.carga('yo', YO.w, YO.h, window.Avatar.dibujar(r, { quieto: true, sinMarca: true }).replace('<svg ', `<svg xmlns="http://www.w3.org/2000/svg" width="${YO.w * 2}" height="${YO.h * 2}" `));
} catch (e) { console.warn('avatar', e); }
const S = SP.S;

// ---------- ataques ----------
// comp: cómo funciona. d daño, dps daño por segundo, cd recarga, n cantidad, p atraviesa, r radio, v velocidad, dur duración, j saltos, w grosor
const ARM = {
  tuercas: { n: 'Lanzatuercas', ic: 'i_tuercas', comp: 'proy', tx: 'Lanza tuercas al enemigo más cercano.', niv: [
    { d: 10, cd: .75, n: 1, p: 1, v: 430 }, { d: 12, cd: .68, n: 1, p: 1, v: 430 }, { d: 14, cd: .62, n: 2, p: 1, v: 450 }, { d: 17, cd: .56, n: 2, p: 2, v: 450 }, { d: 20, cd: .5, n: 3, p: 2, v: 470 }] },
  chispa: { n: 'Chispa', ic: 'i_chispa', comp: 'cadena', tx: 'Un rayo que salta de enemigo en enemigo.', niv: [
    { d: 14, cd: 2.2, j: 3, n: 1 }, { d: 17, cd: 2, j: 4, n: 1 }, { d: 20, cd: 1.8, j: 5, n: 1 }, { d: 23, cd: 1.6, j: 6, n: 1 }, { d: 27, cd: 1.3, j: 8, n: 1 }] },
  engranes: { n: 'Engranes', ic: 'i_engranes', comp: 'orbita', tx: 'Engranes que giran a tu alrededor.', niv: [
    { d: 8, n: 2, r: 70 }, { d: 10, n: 2, r: 78 }, { d: 11, n: 3, r: 82 }, { d: 13, n: 3, r: 88 }, { d: 15, n: 4, r: 95 }] },
  aceite: { n: 'Mancha de aceite', ic: 'i_aceite', comp: 'charco', tx: 'Charcos de aceite que dañan y frenan.', niv: [
    { dps: 12, cd: 3, r: 42, n: 1, dur: 3 }, { dps: 15, cd: 2.8, r: 48, n: 1, dur: 3 }, { dps: 18, cd: 2.6, r: 52, n: 2, dur: 3 }, { dps: 22, cd: 2.3, r: 58, n: 2, dur: 3 }, { dps: 27, cd: 2, r: 66, n: 3, dur: 3 }] },
  pulso: { n: 'Pulso', ic: 'i_pulso', comp: 'onda', tx: 'Una onda que daña y empuja a tu alrededor.', niv: [
    { d: 16, cd: 4, r: 110 }, { d: 20, cd: 3.6, r: 125 }, { d: 24, cd: 3.2, r: 140 }, { d: 28, cd: 2.8, r: 155 }, { d: 34, cd: 2.4, r: 175 }] },
  llave: { n: 'Llave bumerán', ic: 'i_llave', comp: 'bumeran', tx: 'Lanza una llave que va y regresa, golpeando todo a su paso.', niv: [
    { d: 14, cd: 1.6, n: 1, v: 360, dur: 1.4 }, { d: 17, cd: 1.5, n: 1, v: 360, dur: 1.4 }, { d: 20, cd: 1.4, n: 2, v: 380, dur: 1.5 }, { d: 24, cd: 1.3, n: 2, v: 380, dur: 1.5 }, { d: 28, cd: 1.2, n: 3, v: 400, dur: 1.6 }] },
  laser: { n: 'Láser', ic: 'i_laser', comp: 'laser', tx: 'Un rayo recto que atraviesa a todos.', niv: [
    { d: 20, cd: 2.6, w: 14, len: 520, n: 1 }, { d: 25, cd: 2.4, w: 16, len: 540, n: 1 }, { d: 30, cd: 2.2, w: 18, len: 560, n: 1 }, { d: 36, cd: 2, w: 20, len: 580, n: 1 }, { d: 44, cd: 1.8, w: 24, len: 620, n: 1 }] },
  clavos: { n: 'Clavos', ic: 'i_clavos', comp: 'abanico', tx: 'Un abanico de clavos hacia donde miras.', niv: [
    { d: 7, cd: 1, n: 3, p: 1, v: 520, ab: .5 }, { d: 8, cd: .95, n: 4, p: 1, v: 520, ab: .55 }, { d: 9, cd: .9, n: 5, p: 1, v: 540, ab: .6 }, { d: 10, cd: .85, n: 6, p: 2, v: 540, ab: .65 }, { d: 12, cd: .8, n: 7, p: 2, v: 560, ab: .7 }] },
  misiles: { n: 'Misiles', ic: 'i_misiles', comp: 'misil', tx: 'Misiles que persiguen y explotan.', niv: [
    { d: 18, cd: 2.4, n: 1, r: 55, v: 260 }, { d: 22, cd: 2.3, n: 1, r: 60, v: 260 }, { d: 26, cd: 2.2, n: 2, r: 65, v: 270 }, { d: 30, cd: 2.1, n: 2, r: 70, v: 270 }, { d: 36, cd: 2, n: 3, r: 80, v: 280 }] },
  fuego: { n: 'Lanzallamas', ic: 'i_fuego', comp: 'cono', tx: 'Llamas frente a ti que queman a los cercanos.', niv: [
    { dps: 30, cd: 2.5, dur: 1.2, r: 110, ang: .6 }, { dps: 36, cd: 2.4, dur: 1.3, r: 120, ang: .6 }, { dps: 44, cd: 2.3, dur: 1.4, r: 130, ang: .65 }, { dps: 52, cd: 2.2, dur: 1.5, r: 140, ang: .65 }, { dps: 62, cd: 2, dur: 1.6, r: 155, ang: .7 }] },
  minas: { n: 'Minas', ic: 'i_minas', comp: 'mina', tx: 'Dejas minas que explotan cuando las pisan.', niv: [
    { d: 30, cd: 1.6, n: 1, r: 60 }, { d: 36, cd: 1.5, n: 1, r: 65 }, { d: 44, cd: 1.4, n: 2, r: 70 }, { d: 52, cd: 1.3, n: 2, r: 75 }, { d: 62, cd: 1.2, n: 3, r: 85 }] },
  martillo: { n: 'Martillo', ic: 'i_martillo', comp: 'golpe', tx: 'Martillazos que caen sobre los enemigos.', niv: [
    { d: 28, cd: 2, n: 1, r: 50 }, { d: 32, cd: 1.9, n: 2, r: 52 }, { d: 38, cd: 1.8, n: 2, r: 55 }, { d: 44, cd: 1.7, n: 3, r: 58 }, { d: 52, cd: 1.6, n: 4, r: 62 }] },
  // fusiones: ataque al nivel 5 + soporte
  metralla: { n: 'Metralla', ic: 'i_tuercas', comp: 'proy', de: ['tuercas', 'potencia'], tx: 'Una lluvia de tuercas que atraviesa todo.', st: { d: 24, cd: .3, n: 5, p: 4, v: 520 } },
  tormenta: { n: 'Tormenta magnética', ic: 'i_chispa', comp: 'cadena', de: ['chispa', 'iman'], tx: 'Dos rayos a la vez que saltan a 12 enemigos.', st: { d: 34, cd: .9, j: 12, n: 2 } },
  sierra: { n: 'Sierra circular', ic: 'i_engranes', comp: 'orbita', spr: 'sierra', de: ['engranes', 'blindaje'], tx: 'Seis sierras que lo cortan todo.', st: { d: 24, n: 6, r: 112, vel: 4 } },
  derrame: { n: 'Derrame', ic: 'i_aceite', comp: 'charco', de: ['aceite', 'ruedas'], tx: 'Vas dejando un río de aceite por donde pasas.', st: { dps: 34, cd: .22, r: 48, n: 1, dur: 2.6, rastro: 1 } },
  sobrecarga: { n: 'Sobrecarga', ic: 'i_pulso', comp: 'onda', de: ['pulso', 'escudo'], tx: 'Una onda enorme cada segundo y medio.', st: { d: 48, cd: 1.5, r: 210 } },
  cohete: { n: 'Llave cohete', ic: 'i_llave', comp: 'bumeran', de: ['llave', 'propulsor'], tx: 'Cuatro llaves rapidísimas que vuelan lejos.', st: { d: 32, cd: .9, n: 4, v: 540, dur: 1.7 } },
  precision: { n: 'Láser de precisión', ic: 'i_laser', comp: 'laser', de: ['laser', 'mira'], tx: 'Dos rayos gruesos al frente y atrás; siempre críticos.', st: { d: 60, cd: 1.4, w: 30, len: 720, n: 2, crit: 1 } },
  lluvia: { n: 'Lluvia de clavos', ic: 'i_clavos', comp: 'abanico', de: ['clavos', 'duplicador'], tx: 'Clavos en todas direcciones.', st: { d: 14, cd: .45, n: 14, p: 3, v: 560, ab: 6.28 } },
  bombardeo: { n: 'Bombardeo', ic: 'i_misiles', comp: 'misil', de: ['misiles', 'bateria'], tx: 'Cinco misiles con explosiones enormes.', st: { d: 44, cd: 1.2, n: 5, r: 95, v: 300 } },
  soplete: { n: 'Soplete turbo', ic: 'i_fuego', comp: 'cono', de: ['fuego', 'turbo'], tx: 'Llamas que nunca se apagan, más largas y anchas.', st: { dps: 90, cd: 99, dur: 99, r: 170, ang: .85, siempre: 1 } },
  campo: { n: 'Campo minado', ic: 'i_minas', comp: 'mina', de: ['minas', 'suerte'], tx: 'Minas de racimo: cada una suelta más explosiones.', st: { d: 70, cd: .6, n: 2, r: 90, racimo: 1 } },
  mazo: { n: 'Mazo de forja', ic: 'i_martillo', comp: 'golpe', de: ['martillo', 'reparacion'], tx: 'Martillazos enormes; cada golpe te repara un poco.', st: { d: 70, cd: 1.1, n: 4, r: 75, cura: .5 } },
  // súper fusiones: dos fusiones
  acero: { n: 'Tormenta de acero', ic: 'i_tuercas', comp: 'abanico', de: ['metralla', 'lluvia'], tx: 'Un remolino de tuercas y clavos sin fin.', st: { d: 30, cd: .12, n: 3, p: 6, v: 640, ab: 6.28, gira: 1, spr: 'tuerca' } },
  riel: { n: 'Cañón de riel', ic: 'i_laser', comp: 'laser', de: ['tormenta', 'precision'], tx: 'Cuatro rayos eléctricos que giran a tu alrededor.', st: { d: 140, cd: 1, w: 44, len: 900, n: 4, crit: 1, gira: 1 } },
  trituradora: { n: 'Trituradora', ic: 'i_engranes', comp: 'orbita', spr: 'sierra', de: ['sierra', 'mazo'], tx: 'Ocho sierras gigantes que además te reparan.', st: { d: 50, n: 8, r: 135, vel: 5, e: 1.4, cura: .2 } },
  mar: { n: 'Mar de fuego', ic: 'i_fuego', comp: 'charco', de: ['derrame', 'soplete'], tx: 'Dejas un río de aceite en llamas.', st: { dps: 80, cd: .18, r: 62, n: 1, dur: 3.5, rastro: 1, fuego: 1 } },
  demolicion: { n: 'Demolición', ic: 'i_misiles', comp: 'misil', de: ['bombardeo', 'campo'], tx: 'Seis misiles con explosiones de racimo.', st: { d: 90, cd: .7, n: 6, r: 130, v: 320, racimo: 1 } },
  remolino: { n: 'Remolino', ic: 'i_pulso', comp: 'vortice', de: ['sobrecarga', 'cohete'], tx: 'Remolinos que jalan a los enemigos y los muelen.', st: { dps: 70, cd: 2.4, r: 190, dur: 3, n: 2 } }
};
for (const k in ARM) { const a = ARM[k]; a.clase = a.niv ? 'base' : ARM[a.de[0]].niv ? 'fusion' : 'super'; }
const BASES = Object.keys(ARM).filter(k => ARM[k].clase === 'base');
const FUSIONES = Object.keys(ARM).filter(k => ARM[k].clase === 'fusion');
const SUPERS = Object.keys(ARM).filter(k => ARM[k].clase === 'super');
const CLASE = { base: 'Ataque', fusion: 'Fusión', super: 'Súper fusión' };

// ---------- soportes ----------
const SOP = {
  blindaje: { n: 'Blindaje', ic: 'i_blindaje', tx: '+20 de vida máxima y recibes 1 menos de daño.' },
  ruedas: { n: 'Ruedas', ic: 'i_ruedas', tx: '+10 % de velocidad.' },
  iman: { n: 'Imán', ic: 'i_iman', tx: 'Recoges tuercas desde más lejos (+35 %).' },
  turbo: { n: 'Turbo', ic: 'i_turbo', tx: 'Los ataques se recargan 8 % más rápido.' },
  potencia: { n: 'Potencia', ic: 'i_potencia', tx: '+12 % de daño.' },
  reparacion: { n: 'Reparación', ic: 'i_reparacion', tx: 'Recuperas 0.5 de vida por segundo.' },
  bateria: { n: 'Batería', ic: 'i_bateria', tx: '+10 % de área y de duración.' },
  duplicador: { n: 'Duplicador', ic: 'i_duplicador', tx: 'Más proyectiles: +1 en los niveles 1, 3 y 5.' },
  mira: { n: 'Mira', ic: 'i_mira', tx: '+6 % de probabilidad de crítico (doble daño).' },
  propulsor: { n: 'Propulsor', ic: 'i_propulsor', tx: 'Proyectiles 12 % más rápidos y con más alcance.' },
  suerte: { n: 'Tornillo de la suerte', ic: 'i_suerte', tx: '+10 % de suerte: más objetos; desde el nivel 3, una opción más al subir.' },
  escudo: { n: 'Escudo de energía', ic: 'i_escudo', tx: 'Bloquea un golpe; se recarga más rápido con cada nivel.' }
};

// ---------- enemigos ----------
const E = {
  lata: { n: 'Lata oxidada', hp: 9, v: 52, dmg: 5, xp: 1, r: 14 },
  tornillo: { n: 'Tornillo loco', hp: 6, v: 98, dmg: 4, xp: 1, r: 10 },
  dron: { n: 'Dron', hp: 16, v: 78, dmg: 7, xp: 2, r: 14 },
  chatarra: { n: 'Montón de chatarra', hp: 75, v: 38, dmg: 14, xp: 5, r: 24 },
  resorte: { n: 'Resorte', hp: 22, v: 70, dmg: 9, xp: 2, r: 14 },
  aspiradora: { n: 'Aspiradora gigante', hp: 1500, v: 62, dmg: 14, r: 50, jefe: 1 },
  compactadora: { n: 'La Compactadora', hp: 4000, v: 42, dmg: 22, r: 58, jefe: 1 },
  grua: { n: 'Grúa magnética', hp: 6500, v: 55, dmg: 20, r: 55, jefe: 1 },
  rey: { n: 'Rey Chatarra', hp: 45000, v: 50, dmg: 30, r: 75, jefe: 1 },
  robot: { n: 'Robot de Tuercas', hp: 320000, v: 64, dmg: 42, r: 62, jefe: 1 }
};
const ORDEN_JEFES = ['aspiradora', 'compactadora', 'grua'];

// ---------- ajustes y sonido ----------
const AK = 'chatarreria-ajustes';
const AJ = Object.assign({ mu: .35, fx: .6, sacude: true, numeros: true }, (() => { try { return JSON.parse(localStorage.getItem(AK)); } catch (e) { return null; } })() || {});
const guardaAj = () => localStorage.setItem(AK, JSON.stringify(AJ));
const AU = { ctx: null, gm: null, gf: null, sig: 0, paso: 0, tmr: 0 };
function audio() {
  if (AU.ctx) { if (AU.ctx.state === 'suspended') AU.ctx.resume(); return; }
  try {
    AU.ctx = new (window.AudioContext || window.webkitAudioContext)();
    AU.gf = AU.ctx.createGain(); AU.gm = AU.ctx.createGain();
    AU.gf.connect(AU.ctx.destination); AU.gm.connect(AU.ctx.destination);
    volumen(); AU.tmr = setInterval(musica, 60);
  } catch (e) { AU.ctx = null; }
}
function volumen() { if (!AU.ctx) return; AU.gf.gain.value = AJ.fx * .5; AU.gm.gain.value = AJ.mu * .25; }
function tono(f, dur, tipo = 'square', vol = .2, desliza = 0, dest = AU.gf, t0 = AU.ctx.currentTime) {
  const o = AU.ctx.createOscillator(), v = AU.ctx.createGain();
  o.type = tipo; o.frequency.setValueAtTime(f, t0);
  if (desliza) o.frequency.exponentialRampToValueAtTime(Math.max(30, f * desliza), t0 + dur);
  v.gain.setValueAtTime(vol, t0); v.gain.exponentialRampToValueAtTime(.001, t0 + dur);
  o.connect(v); v.connect(dest); o.start(t0); o.stop(t0 + dur + .02);
}
let ruidoBuf = null;
function ruido(dur, vol) {
  if (!ruidoBuf) { ruidoBuf = AU.ctx.createBuffer(1, AU.ctx.sampleRate * .5, AU.ctx.sampleRate); const d = ruidoBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  const s = AU.ctx.createBufferSource(), v = AU.ctx.createGain(), f = AU.ctx.createBiquadFilter(), t0 = AU.ctx.currentTime;
  s.buffer = ruidoBuf; f.type = 'lowpass'; f.frequency.value = 900;
  v.gain.setValueAtTime(vol, t0); v.gain.exponentialRampToValueAtTime(.001, t0 + dur);
  s.connect(f); f.connect(v); v.connect(AU.gf); s.start(t0); s.stop(t0 + dur);
}
const ultSon = {};
function son(k) {
  if (!AU.ctx || AJ.fx <= 0 || AU.ctx.state !== 'running') return;
  const ahora = performance.now(), lim = { tuerca: 45, golpe: 70, disparo: 110, boom: 90 }[k] || 40;
  if (ahora - (ultSon[k] || 0) < lim) return; ultSon[k] = ahora;
  const t = AU.ctx.currentTime;
  switch (k) {
    case 'tuerca': tono(900 + Math.random() * 300, .06, 'triangle', .1, 1.6); break;
    case 'golpe': tono(180, .06, 'square', .05, .5); break;
    case 'disparo': tono(700, .05, 'square', .03, .6); break;
    case 'boom': ruido(.3, .35); tono(90, .25, 'sine', .25, .5); break;
    case 'dano': tono(140, .22, 'sawtooth', .18, .4); break;
    case 'nivel': [523, 659, 784, 1046].forEach((f, i) => tono(f, .16, 'triangle', .16, 1, AU.gf, t + i * .07)); break;
    case 'fusion': [392, 523, 659, 784, 1046, 1318].forEach((f, i) => tono(f, .22, 'square', .1, 1, AU.gf, t + i * .06)); break;
    case 'jefe': tono(70, .9, 'sawtooth', .22, .6); tono(105, .9, 'sawtooth', .14, .6); break;
    case 'escudo': tono(1200, .2, 'sine', .15, .5); break;
    case 'cura': tono(660, .12, 'sine', .14, 1.5); break;
  }
}
// música sencilla (bajo y arpegio en la menor; más tensa con un jefe)
const BAJO = [45, 45, 48, 48, 43, 43, 40, 40], ARPE = [[57, 60, 64], [57, 60, 64], [60, 64, 67], [60, 64, 67], [55, 59, 62], [55, 59, 62], [52, 55, 59], [52, 56, 59]];
const hz = m => 440 * Math.pow(2, (m - 69) / 12);
function musica() {
  if (!AU.ctx || AJ.mu <= 0 || !J || J.pausa || J.fin) return;
  const paso = 60 / 132 / 2;
  if (AU.sig < AU.ctx.currentTime) AU.sig = AU.ctx.currentTime + .05;
  while (AU.sig < AU.ctx.currentTime + .25) {
    const i = AU.paso, comp = Math.floor(i / 8) % 8, tiempo = i % 8, tensa = J.jefesVivos.length > 0;
    if (tiempo % 2 === 0) tono(hz(BAJO[comp] - (tensa ? 1 : 0)), paso * 1.8, 'triangle', .5, 0, AU.gm, AU.sig);
    tono(hz(ARPE[comp][tiempo % 3] + 12), paso * .9, 'square', .12, 0, AU.gm, AU.sig);
    if (tensa && tiempo % 4 === 0) tono(hz(33), paso * 1.5, 'sawtooth', .25, .5, AU.gm, AU.sig);
    AU.sig += paso; AU.paso++;
  }
}

// ---------- estado ----------
let J = null, ultimo = 0, joy = null, idn = 0;
const teclas = new Set();
const sig = n => Math.floor(3 + n * 3 + n * n * .22);
function nueva() {
  J = { t: 0, pj: { x: 0, y: 0, vida: 100, max: 100, niv: 1, xp: 0, sig: sig(1), inv: 0, mov: 0, ix: 0, fx: 1, fy: 0, esc: 0 },
    armas: {}, sop: {}, en: [], ba: [], eb: [], ge: [], ch: [], pk: [], fx: [], tx: [], pt: [], minas: [], golpes: [], vort: [],
    kills: 0, jefesVivos: [], jefeN: 0, cam: { x: 0, y: 0 }, sacude: 0, rojo: 0, pausa: false, fin: false, acc: 0, hordas: 0, pend: 0, cofres: 0, eliteN: 0, modoCofre: false, lleno: false, ban: new Set(), rr: { cambiar: 3, saltar: 3, vetar: 3 },
    est: { dano: 0, recibido: 0, curado: 0, tuercas: 0, elites: 0, jefes: 0, bloqueos: 0, fusiones: 0 } };
  darArma('tuercas');
  if (PRUEBA) {
    if (Q.get('t')) { J.t = +Q.get('t'); J.jefeN = Math.floor(J.t / CICLO_JEFE); J.eliteN = Math.floor(J.t / 60); J.hordas = Math.floor((J.t + 75) / CICLO_JEFE); J.pj.niv = 1 + Math.floor(J.t / 25); J.pj.sig = sig(J.pj.niv); }
    const ar = (Q.get('armas') || '').split(',').filter(k => ARM[k]);
    if (ar.length && !ar.includes('tuercas')) delete J.armas.tuercas;
    ar.forEach(k => { darArma(k); if (ARM[k].niv) J.armas[k].n = MAXN; });
    (Q.get('sop') || '').split(',').filter(k => SOP[k]).forEach(k => { J.sop[k] = 3; });
  }
}
function darArma(k) { J.armas[k] = { n: 1, cd: .2, ang: 0, adq: J.t, dmg: 0, fuego: 0 }; }
let M = null;
function mods() {
  const s = J.sop;
  M = { dmg: 1 + .12 * (s.potencia || 0), cd: 1 - .08 * (s.turbo || 0), vel: 1 + .1 * (s.ruedas || 0), iman: 1 + .35 * (s.iman || 0), arm: s.blindaje || 0, reg: .5 * (s.reparacion || 0),
    area: 1 + .1 * (s.bateria || 0), cant: Math.ceil((s.duplicador || 0) / 2), crit: .05 + .06 * (s.mira || 0), vp: 1 + .12 * (s.propulsor || 0), suerte: 1 + .1 * (s.suerte || 0),
    escudo: s.escudo ? 24 - 3 * s.escudo : 0 };
  return M;
}
const st = k => { const a = J.armas[k], d = ARM[k]; return d.niv ? d.niv[a.n - 1] : d.st; };
const d2 = (a, b) => (a.x - b.x) ** 2 + (a.y - b.y) ** 2;
// dificultad: con el tiempo, los enemigos son más rápidos, pegan más y aguantan más
const dif = t => ({ hp: 1 + t / 100 + (t / 240) ** 2, v: Math.min(2.2, 1 + Math.max(0, t - 60) / 600), dmg: 1 + Math.max(0, t - 120) / 240 + (t / 380) ** 2 });

// rejilla para buscar enemigos cercanos rápido
const CEL = 64, red = new Map();
const llave = (cx, cy) => (cx + 30000) * 60000 + (cy + 30000);
function rehacer() {
  red.clear();
  for (const e of J.en) { const k = llave(Math.floor(e.x / CEL), Math.floor(e.y / CEL)); let a = red.get(k); if (!a) red.set(k, a = []); a.push(e); }
}
function cerca(x, y, r, f) {
  const x0 = Math.floor((x - r - 80) / CEL), x1 = Math.floor((x + r + 80) / CEL), y0 = Math.floor((y - r - 80) / CEL), y1 = Math.floor((y + r + 80) / CEL);
  for (let cx = x0; cx <= x1; cx++) for (let cy = y0; cy <= y1; cy++) {
    const a = red.get(llave(cx, cy)); if (!a) continue;
    for (const e of a) { if (e.muerto) continue; const rr = r + e.r; if ((e.x - x) ** 2 + (e.y - y) ** 2 <= rr * rr) f(e); }
  }
}
function masCercanos(x, y, n, rango, fuera) {
  const L = [];
  for (const e of J.en) { if (e.muerto || (fuera && fuera.has(e))) continue; const dd = (e.x - x) ** 2 + (e.y - y) ** 2; if (dd < rango * rango) L.push([dd, e]); }
  L.sort((a, b) => a[0] - b[0]);
  return L.slice(0, n).map(z => z[1]);
}
function alAzar(n, rango) {
  const L = J.en.filter(e => !e.muerto && d2(e, J.pj) < rango * rango);
  const r = []; for (let i = 0; i < n && L.length; i++) r.push(L.splice(Math.floor(Math.random() * L.length), 1)[0]);
  return r;
}

// ---------- aparecer ----------
const radioFuera = () => Math.hypot(W, H) / ESC / 2 + 40;
function crear(k, x, y, elite) {
  const b = E[k], D = dif(J.t), ciclo = Math.floor(Math.max(0, J.jefeN - 1) / 3);
  const fe = elite === 2 ? 14 + J.eliteN : elite ? 8 : 1, fd = elite === 2 ? 2 : elite ? 1.5 : 1, fr = elite === 2 ? 1.8 : elite ? 1.4 : 1;
  const fh = b.jefe ? (k === 'rey' || k === 'robot' ? 1 : 1 + ciclo * 1.8) : D.hp * fe;
  const e = { id: idn++, k, x, y, hp: b.hp * fh, max: b.hp * fh, v: Math.min(210, b.v * (b.jefe ? 1 + ciclo * .15 : D.v)), dmg: b.dmg * (b.jefe ? 1 + J.t / 400 : D.dmg) * fd,
    xp: elite === 2 ? 40 : elite ? 20 : (b.xp || 0), r: b.r * fr, elite: b.jefe ? 0 : elite || 0, golpe: 0, flash: 0, kx: 0, ky: 0, lento: 0, eng: {}, fase: 'anda', reloj: 3, tiro: 3, llama: 4, tgx: 0, tgy: 0, dx: 0, dy: 0, salto: Math.random() };
  J.en.push(e);
  if (b.jefe) J.jefesVivos.push(e);
  return e;
}
function enAnillo(k, rad, elite) { const a = Math.random() * Math.PI * 2; return crear(k, J.pj.x + Math.cos(a) * rad, J.pj.y + Math.sin(a) * rad, elite); }
function elegir(t) {
  const r = Math.random();
  if (t > 240 && r < .12) return 'chatarra';
  if (t > 420 && r < .24) return 'resorte';
  if (t > 150 && r < .36) return 'dron';
  if (t > 60 && r < .56) return 'tornillo';
  return 'lata';
}
const topeBasicos = t => Math.round(Math.min(150, 70 + t / 12));
const contarBasicos = () => { let n = 0; for (const e of J.en) if (!e.muerto && !e.elite && !E[e.k].jefe) n++; return n; };
function aparecer(dt) {
  const t = J.t;
  let rate = Math.min(18, .8 + t / 50 + (t / 300) ** 2);
  if (J.jefesVivos.length) rate *= .6;
  // tope de enemigos básicos: al llenarse deja de salir chatarra; cuando derrotas la mitad, llega otra oleada (más rápido)
  const tope = topeBasicos(t), basicos = contarBasicos();
  if (!J.lleno && basicos >= tope) J.lleno = true;
  else if (J.lleno && basicos <= tope * .5) { J.lleno = false; J.oleada = 4; }
  if (J.oleada > 0) { J.oleada -= dt; rate *= 3; }
  if (J.lleno) J.acc = 0; else J.acc += rate * dt;
  while (J.acc >= 1) { J.acc--; if (J.en.length < 400) enAnillo(elegir(t), radioFuera(), t > 300 && Math.random() < .025); }
  // cada minuto, un élite con más vida y daño que deja un cofre
  if (t >= (J.eliteN + 1) * 60) {
    J.eliteN++;
    const k = t > 420 ? ['chatarra', 'resorte', 'dron'][J.eliteN % 3] : t > 240 ? ['chatarra', 'dron'][J.eliteN % 2] : t > 150 ? 'dron' : 'lata';
    enAnillo(k, radioFuera(), 2);
    aviso('¡Apareció un élite! Destrúyelo para ganar un cofre');
  }
  // hordas a la mitad entre jefes
  if (t >= J.hordas * CICLO_JEFE + 75) {
    J.hordas++; aviso('¡Horda!');
    const n = Math.max(12, Math.min(26 + J.hordas * 6, Math.round(topeBasicos(t) * 1.3) - contarBasicos())), rad = radioFuera() * .8, k = J.hordas % 2 ? 'tornillo' : t > 420 ? 'resorte' : 'dron';
    for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; crear(i % 3 ? k : 'lata', J.pj.x + Math.cos(a) * rad, J.pj.y + Math.sin(a) * rad); }
  }
  // un jefe cada 2:30; a los 15:00, el Rey Chatarra; a los 30:00, el Robot de Tuercas (jefe final)
  if (t >= (J.jefeN + 1) * CICLO_JEFE) {
    J.jefeN++;
    const k = t >= ROBOT && !J.robotVino ? 'robot' : t >= REY && !J.reyVino ? 'rey' : ORDEN_JEFES[(J.jefeN - 1) % 3];
    if (k === 'rey') J.reyVino = true;
    if (k === 'robot') J.robotVino = true;
    enAnillo(k, radioFuera());
    aviso(k === 'robot' ? '¡El Robot de Tuercas! Derrótalo para ganar' : k === 'rey' ? '¡El Rey Chatarra!' : `¡${E[k].n}${J.jefeN > 3 ? ' (más fuerte)' : ''}!`, 1);
    son('jefe');
  }
}

// ---------- daño ----------
function herir(e, d, src, kx = 0, ky = 0, siempreCrit) {
  if (e.muerto) return;
  const crit = siempreCrit || Math.random() < M.crit;
  if (crit) d *= 2;
  e.hp -= d; e.flash = .09; J.est.dano += d;
  if (src && J.armas[src]) J.armas[src].dmg += d;
  if (!E[e.k].jefe) { e.kx += kx; e.ky += ky; }
  if (AJ.numeros && J.tx.length < 70) J.tx.push({ x: e.x + (Math.random() - .5) * 10, y: e.y - e.r - 4, v: Math.round(d), vida: .6, c: crit ? '#ffd23f' : null, g: crit });
  son('golpe');
  if (e.hp <= 0) morir(e);
}
function morir(e) {
  e.muerto = true; J.kills++;
  const jefe = E[e.k].jefe, n = jefe ? 30 : 5;
  for (let i = 0; i < n && J.pt.length < 320; i++) { const a = Math.random() * 6.28, v = 40 + Math.random() * 120; J.pt.push({ x: e.x, y: e.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 40, vida: .5 + Math.random() * .4, c: ['#b5562a', '#9aa6b2', '#6e2e12', '#c3ccd5'][i % 4], s: 2 + Math.random() * 3 }); }
  if (jefe) {
    J.jefesVivos = J.jefesVivos.filter(j => j !== e); J.est.jefes++;
    J.pk.push({ x: e.x, y: e.y, k: 'cofre' }); J.sacude = .5; son('boom');
    if (e.k === 'robot') { aviso('¡Venciste al Robot de Tuercas!'); setTimeout(() => J && !J.fin && terminar(true), 1200); }
    else aviso(`¡Derrotaste a ${E[e.k].n}!`);
    return;
  }
  if (e.elite) { J.est.elites++; if (Math.random() < .3) J.pk.push({ x: e.x + 10, y: e.y, k: 'aceite' }); }
  if (e.elite === 2) { J.pk.push({ x: e.x, y: e.y, k: 'cofre' }); aviso('¡Élite destruido! Dejó un cofre'); son('boom'); }
  if (e.xp) { const v = e.xp * (Math.random() < .04 * M.suerte ? 3 : 1); J.ge.push({ x: e.x, y: e.y, v, k: v >= 5 ? 'gema2' : v >= 2 ? 'gema1' : 'gema0', at: false, vv: 0 }); }
  const r = Math.random() / M.suerte;
  if (r < 1 / 90) J.pk.push({ x: e.x, y: e.y, k: 'aceite' });
  else if (r < 1 / 90 + 1 / 320) J.pk.push({ x: e.x, y: e.y, k: 'iman' });
  if (J.ge.length > 450) { const a = J.ge.shift(), b = J.ge.shift(); J.ge.push({ x: b.x, y: b.y, v: a.v + b.v, k: 'gema2', at: false, vv: 0 }); }
}
function danar(d, fuente = '?') {
  const p = J.pj;
  if (p.inv > 0 || J.fin) return;
  if (M.escudo && p.esc <= 0) { p.esc = M.escudo; p.inv = .4; J.est.bloqueos++; son('escudo'); J.fx.push({ k: 'onda', x: p.x, y: p.y, r: 50, vida: .3, max: .3, c: '#7ff3ff' }); return; }
  d = Math.max(1, d - M.arm);
  p.vida -= d; p.inv = .45; J.rojo = .3; J.est.recibido += d; J.est.por = J.est.por || {}; J.est.por[fuente] = (J.est.por[fuente] || 0) + d; son('dano');
  if (AJ.sacude) J.sacude = Math.max(J.sacude, .15);
  if (p.vida <= 0) { p.vida = 0; terminar(false); }
}
function curar(v) { const p = J.pj, antes = p.vida; p.vida = Math.min(p.max, p.vida + v); J.est.curado += p.vida - antes; }
function explosion(x, y, r, d, src, racimo) {
  cerca(x, y, r, e => { const an = Math.atan2(e.y - y, e.x - x); herir(e, d, src, Math.cos(an) * 120, Math.sin(an) * 120); });
  J.fx.push({ k: 'boom', x, y, r, vida: .3, max: .3 }); son('boom');
  if (racimo) for (let i = 0; i < 3; i++) { const a = Math.random() * 6.28, dd = r * .7; J.golpes.push({ x: x + Math.cos(a) * dd, y: y + Math.sin(a) * dd, t: .2 + i * .1, d: d * .5, r: r * .55, src, sin: 1 }); }
}

// ---------- ataques ----------
function mira() { const p = J.pj, e = masCercanos(p.x, p.y, 1, 450)[0]; return e ? Math.atan2(e.y - p.y, e.x - p.x) : Math.atan2(p.fy, p.fx); }
function atacar(dt) {
  const p = J.pj, m = M;
  for (const k in J.armas) {
    const a = J.armas[k], s = st(k), def = ARM[k], comp = def.comp;
    if (comp === 'orbita') {
      a.ang += dt * (s.vel || 3.2);
      const n = s.n + m.cant, r = s.r * m.area;
      for (let i = 0; i < n; i++) {
        const an = a.ang + i * Math.PI * 2 / n, x = p.x + Math.cos(an) * r, y = p.y + Math.sin(an) * r;
        cerca(x, y, 13 * (s.e || 1) * (def.spr ? 1.3 : 1), e => { if (J.t - (e.eng[k] || -9) > .45) { e.eng[k] = J.t; herir(e, s.d * m.dmg, k, Math.cos(an) * 60, Math.sin(an) * 60); if (s.cura) curar(s.cura); } });
      }
      continue;
    }
    if (comp === 'cono') {
      if (s.siempre) a.fuego = 1;
      if (a.fuego > 0) {
        a.fuego -= dt; a.tick = (a.tick || 0) - dt;
        const an = mira(), r = s.r * m.area;
        if (J.pt.length < 320) for (let i = 0; i < 3; i++) { const aa = an + (Math.random() - .5) * s.ang * 2, v = r * (1.6 + Math.random()); J.pt.push({ x: p.x + Math.cos(an) * 14, y: p.y - 8 + Math.sin(an) * 14, vx: Math.cos(aa) * v, vy: Math.sin(aa) * v, vida: .45, c: Math.random() < .5 ? '#ff7a2e' : '#ffd23f', s: 5 + Math.random() * 6, llama: 1 }); }
        if (a.tick <= 0) {
          a.tick = .12;
          cerca(p.x, p.y, r, e => { let da = Math.atan2(e.y - p.y, e.x - p.x) - an; da = Math.atan2(Math.sin(da), Math.cos(da)); if (Math.abs(da) < s.ang) herir(e, s.dps * .12 * m.dmg, k); });
        }
        continue;
      }
    }
    a.cd -= dt;
    if (a.cd > 0) continue;
    let ok = true;
    if (comp === 'proy') {
      const n = s.n + m.cant, obj = masCercanos(p.x, p.y, n, 520);
      if (!obj.length) ok = false;
      else for (let i = 0; i < n; i++) {
        const e = obj[i % obj.length], an = Math.atan2(e.y - p.y, e.x - p.x) + (i >= obj.length ? (Math.random() - .5) * .5 : 0), v = s.v * m.vp;
        J.ba.push({ spr: 'tuerca', x: p.x, y: p.y - 10, vx: Math.cos(an) * v, vy: Math.sin(an) * v, d: s.d * m.dmg, p: s.p, vida: 1.3, rot: 0, gira: 14, hit: new Set(), src: k });
      }
      if (ok) son('disparo');
    } else if (comp === 'abanico') {
      const n = s.n + m.cant, v = s.v * m.vp;
      if (s.gira) a.ang += 0.5;
      const base = s.gira ? a.ang : Math.atan2(p.fy, p.fx);
      for (let i = 0; i < n; i++) {
        const an = s.ab >= 6.2 ? base + i * Math.PI * 2 / n : base + (n > 1 ? (i / (n - 1) - .5) * s.ab : 0);
        J.ba.push({ spr: s.spr || 'clavo', x: p.x, y: p.y - 10, vx: Math.cos(an) * v, vy: Math.sin(an) * v, d: s.d * m.dmg, p: s.p, vida: s.gira ? 1 : .9, rot: s.spr ? 0 : an, gira: s.spr ? 14 : 0, hit: new Set(), src: k });
      }
      son('disparo');
    } else if (comp === 'cadena') {
      let alguno = false;
      for (let rr = 0; rr < s.n; rr++) {
        const usados = new Set();
        let cur = masCercanos(p.x, p.y, 1 + rr, 300 * m.area).pop();
        if (!cur) break;
        alguno = true;
        const pts = [[p.x, p.y - 14]];
        for (let j = 0; j < s.j && cur; j++) { usados.add(cur); pts.push([cur.x, cur.y]); herir(cur, s.d * m.dmg, k); cur = masCercanos(cur.x, cur.y, 1, 160 * m.area, usados)[0]; }
        J.fx.push({ k: 'rayo', pts, vida: .22 });
      }
      ok = alguno; if (ok) son('disparo');
    } else if (comp === 'charco') {
      const n = s.n + (s.rastro ? 0 : m.cant), r = s.r * m.area, dur = s.dur * m.area;
      if (s.rastro) J.ch.push({ x: p.x, y: p.y + 8, r, dps: s.dps * m.dmg, vida: dur, tick: 0, t0: J.t, fuego: s.fuego, src: k });
      else {
        const obj = masCercanos(p.x, p.y, n * 3, 300);
        for (let i = 0; i < n; i++) {
          const e = obj.length ? obj[Math.floor(Math.random() * obj.length)] : null;
          J.ch.push({ x: e ? e.x : p.x + (Math.random() - .5) * 200, y: e ? e.y : p.y + (Math.random() - .5) * 200, r, dps: s.dps * m.dmg, vida: dur, tick: 0, t0: J.t, src: k });
        }
      }
    } else if (comp === 'onda') {
      const r = s.r * m.area;
      J.fx.push({ k: 'onda', x: p.x, y: p.y, r, vida: .4, max: .4 });
      cerca(p.x, p.y, r, e => { const an = Math.atan2(e.y - p.y, e.x - p.x); herir(e, s.d * m.dmg, k, Math.cos(an) * 220, Math.sin(an) * 220); });
    } else if (comp === 'bumeran') {
      const n = s.n + m.cant, obj = masCercanos(p.x, p.y, n, 450), v = s.v * m.vp;
      for (let i = 0; i < n; i++) {
        const an = obj[i] ? Math.atan2(obj[i].y - p.y, obj[i].x - p.x) : Math.random() * 6.28;
        J.ba.push({ spr: 'llave', x: p.x, y: p.y - 10, vx: Math.cos(an) * v, vy: Math.sin(an) * v, v, d: s.d * m.dmg, p: 999, vida: s.dur * m.vp * 1.6, t: 0, ida: s.dur * m.vp * .45, rot: 0, gira: 16, hitT: new Map(), src: k, bum: 1 });
      }
    } else if (comp === 'laser') {
      const n = s.n, len = s.len * m.area, w = s.w * m.area;
      if (s.gira) a.ang += .4;
      const base = s.gira ? a.ang : mira();
      for (let i = 0; i < n; i++) {
        const an = base + i * Math.PI * 2 / n, cx = Math.cos(an), cy = Math.sin(an), x0 = p.x, y0 = p.y - 12;
        for (const e of J.en) {
          if (e.muerto) continue;
          const rx = e.x - x0, ry = e.y - y0, t = rx * cx + ry * cy;
          if (t < 0 || t > len) continue;
          if (Math.abs(rx * cy - ry * cx) < w / 2 + e.r) herir(e, s.d * m.dmg, k, cx * 80, cy * 80, s.crit);
        }
        J.fx.push({ k: 'laser', x: x0, y: y0, a: an, len, w, vida: .25, max: .25, c: s.gira ? '#7ff3ff' : '#ff4d5e' });
      }
      son('disparo');
    } else if (comp === 'misil') {
      const n = s.n + m.cant, v = s.v * m.vp;
      for (let i = 0; i < n; i++) {
        const an = -Math.PI / 2 + (n > 1 ? (i / (n - 1) - .5) * 2.2 : 0);
        J.ba.push({ spr: 'misil', x: p.x, y: p.y - 14, vx: Math.cos(an) * v * .6, vy: Math.sin(an) * v * .6, v, d: s.d * m.dmg, r: s.r * m.area, p: 1, vida: 3, rot: an, src: k, misil: 1, racimo: s.racimo, obj: null });
      }
      son('disparo');
    } else if (comp === 'cono') {
      a.fuego = s.dur * m.area;
    } else if (comp === 'mina') {
      const n = s.n + m.cant;
      for (let i = 0; i < n; i++) { const an = Math.random() * 6.28, dd = 20 + Math.random() * 60; J.minas.push({ x: p.x + Math.cos(an) * dd, y: p.y + Math.sin(an) * dd + 10, arm: .5, d: s.d * m.dmg, r: s.r * m.area, src: k, racimo: s.racimo, t0: J.t }); }
      while (J.minas.length > 30) J.minas.shift();
    } else if (comp === 'golpe') {
      const obj = alAzar(s.n + m.cant, 380);
      if (!obj.length) ok = false;
      obj.forEach((e, i) => J.golpes.push({ x: e.x, y: e.y, t: .3 + i * .06, d: s.d * m.dmg, r: s.r * m.area, src: k, cura: s.cura }));
    } else if (comp === 'vortice') {
      const obj = alAzar(s.n + m.cant, 360);
      if (!obj.length) ok = false;
      obj.forEach(e => J.vort.push({ x: e.x, y: e.y, r: s.r * m.area, dps: s.dps * m.dmg, vida: s.dur * m.area, max: s.dur * m.area, tick: 0, src: k }));
    }
    a.cd = ok ? s.cd * m.cd : .15;
  }
}

// ---------- jefes ----------
function jefe(e, dt) {
  const p = J.pj, an = Math.atan2(p.y - e.y, p.x - e.x), dist = Math.sqrt(d2(e, p));
  e.reloj -= dt; e.tiro -= dt; e.llama -= dt;
  const anda = (f = 1) => { e.x += Math.cos(an) * e.v * f * dt; e.y += Math.sin(an) * e.v * f * dt; };
  const carga = cada => {
    if (e.fase === 'anda') { anda(); if (e.reloj <= 0) { e.fase = 'apunta'; e.reloj = .95; e.dx = Math.cos(an); e.dy = Math.sin(an); } }
    else if (e.fase === 'apunta') { if (e.reloj <= 0) { e.fase = 'carga'; e.reloj = .65; } }
    else if (e.fase === 'carga') { e.x += e.dx * 460 * dt; e.y += e.dy * 460 * dt; if (e.reloj <= 0) { e.fase = 'anda'; e.reloj = cada; } }
  };
  const rafaga = (n, v, d) => { const off = Math.random(); for (let i = 0; i < n; i++) { const a = (i + off) / n * Math.PI * 2; J.eb.push({ x: e.x, y: e.y - 20, vx: Math.cos(a) * v, vy: Math.sin(a) * v, d, vida: 5, rot: 0 }); } };
  const db = 1 + J.t / 400;
  if (e.k === 'aspiradora') {
    carga(3.2);
    if (e.fase === 'anda') for (const t of J.ge) if (!t.at && d2(t, e) < 200 * 200) { const a2 = Math.atan2(e.y - t.y, e.x - t.x); t.x += Math.cos(a2) * 50 * dt; t.y += Math.sin(a2) * 50 * dt; }
  } else if (e.k === 'compactadora') {
    if (e.fase !== 'golpe') anda();
    if (e.tiro <= 0) { e.tiro = 3; rafaga(12, 150, 10 * db); }
    if (e.fase === 'anda' && e.reloj <= 0) { e.fase = 'golpe'; e.reloj = 1.1; e.tgx = p.x; e.tgy = p.y; }
    else if (e.fase === 'golpe' && e.reloj <= 0) {
      e.fase = 'anda'; e.reloj = 7; if (AJ.sacude) J.sacude = .4;
      J.fx.push({ k: 'onda', x: e.tgx, y: e.tgy, r: 120, vida: .35, max: .35, c: '#ffbe2e' }); son('boom');
      if ((p.x - e.tgx) ** 2 + (p.y - e.tgy) ** 2 < 120 * 120) danar(e.dmg * 1.2, 'aplastar');
    }
  } else if (e.k === 'grua') {
    // se mantiene a distancia, dispara tornillos que persiguen, llama drones y te jala con su imán
    const lejos = dist > 280 ? 1 : dist < 200 ? -1 : 0;
    e.x += (Math.cos(an) * lejos - Math.sin(an) * .6) * e.v * dt; e.y += (Math.sin(an) * lejos + Math.cos(an) * .6) * e.v * dt;
    if (e.tiro <= 0) { e.tiro = 2.2; for (let i = -1; i <= 1; i++) { const a = an + i * .5; J.eb.push({ x: e.x + 50, y: e.y - 40, vx: Math.cos(a) * 170, vy: Math.sin(a) * 170, d: 9 * db, vida: 4, rot: 0, sigue: 1 }); } }
    if (e.reloj <= 0) { e.reloj = 7; for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; crear('dron', e.x + Math.cos(a) * 70, e.y + Math.sin(a) * 70); } }
    if (dist < 360) { p.x -= Math.cos(an) * 28 * dt; p.y -= Math.sin(an) * 28 * dt; }
  } else if (e.k === 'rey') {
    carga(5);
    if (e.tiro <= 0) { e.tiro = 2.6; rafaga(18, 170, 14 * db); }
    if (e.llama <= 0) { e.llama = 9; for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; crear('chatarra', e.x + Math.cos(a) * 110, e.y + Math.sin(a) * 110, true); } }
  } else if (e.k === 'robot') {
    // jefe final: embiste, dispara anillos de tuercas y tornillos que persiguen, y llama élites; a media vida se enfurece
    const furia = e.hp < e.max / 2, f = furia ? .65 : 1;
    if (furia && !e.furia) { e.furia = true; aviso('¡El Robot de Tuercas se enfureció!', 1); son('jefe'); e.v *= 1.25; }
    carga(4 * f);
    if (e.tiro <= 0) { e.tiro = 2.4 * f; rafaga(furia ? 28 : 20, 180, 16 * db); }
    if (e.fase === 'anda' && e.reloj > 1 && Math.random() < dt / (1.6 * f)) for (let i = -2; i <= 2; i++) { const a = an + i * .35; J.eb.push({ x: e.x, y: e.y - 40, vx: Math.cos(a) * 190, vy: Math.sin(a) * 190, d: 12 * db, vida: 4, rot: 0, sigue: 1 }); }
    if (e.llama <= 0) { e.llama = 11 * f; for (let i = 0; i < 4; i++) { const a = i / 4 * Math.PI * 2; crear(['chatarra', 'resorte', 'dron', 'chatarra'][i], e.x + Math.cos(a) * 120, e.y + Math.sin(a) * 120, true); } }
  }
}

// ---------- paso del juego ----------
function paso(dt) {
  J.t += dt;
  const m = mods(), p = J.pj;
  let ix = 0, iy = 0;
  if (teclas.has('a') || teclas.has('arrowleft')) ix--;
  if (teclas.has('d') || teclas.has('arrowright')) ix++;
  if (teclas.has('w') || teclas.has('arrowup')) iy--;
  if (teclas.has('s') || teclas.has('arrowdown')) iy++;
  if (joy) { const jx = joy.x - joy.x0, jy = joy.y - joy.y0, l = Math.hypot(jx, jy); if (l > 6) { ix = jx / Math.max(l, 50); iy = jy / Math.max(l, 50); } }
  if (PRUEBA) {
    // piloto automático para pruebas: huye de los enemigos cercanos y va por las tuercas
    const a = J.t * .3; ix = Math.cos(a) * .3; iy = Math.sin(a) * .3;
    for (const e of J.en) { const dx = p.x - e.x, dy = p.y - e.y, dd = dx * dx + dy * dy; if (dd < 170 * 170) { const w = (E[e.k].jefe ? 9000 : 1400) / Math.max(dd, 100); ix += dx * w / 100; iy += dy * w / 100; } }
    for (const k of J.eb) { const dx = p.x - k.x, dy = p.y - k.y, dd = dx * dx + dy * dy; if (dd < 90 * 90) { ix += dx / 40; iy += dy / 40; } }
    let gm = null, gd = 260 * 260; for (const t of J.ge) { const dd = d2(t, p); if (dd < gd) { gd = dd; gm = t; } }
    if (gm) { const l0 = Math.sqrt(gd) || 1; ix += (gm.x - p.x) / l0 * .6; iy += (gm.y - p.y) / l0 * .6; }
    if (Q.has('quieto')) ix = iy = 0;
  }
  const l = Math.hypot(ix, iy); if (l > 1) { ix /= l; iy /= l; }
  const v = 150 * m.vel;
  p.x += ix * v * dt; p.y += iy * v * dt; p.mov = Math.min(1, l); p.ix = ix;
  if (l > .1) { const ll = Math.hypot(ix, iy); p.fx = ix / ll; p.fy = iy / ll; }
  if (m.reg) curar(m.reg * dt);
  if (p.inv > 0) p.inv -= dt;
  if (p.esc > 0) p.esc -= dt;
  J.cam.x += (p.x - J.cam.x) * Math.min(1, dt * 9); J.cam.y += (p.y - J.cam.y) * Math.min(1, dt * 9);

  aparecer(dt);
  rehacer();
  atacar(dt);

  // enemigos
  const lejos = (radioFuera() + 260) ** 2;
  for (const e of J.en) {
    if (e.muerto) continue;
    if (e.flash > 0) e.flash -= dt;
    if (e.golpe > 0) e.golpe -= dt;
    if (e.lento > 0) e.lento -= dt;
    if (E[e.k].jefe) jefe(e, dt);
    else {
      const an = Math.atan2(p.y - e.y, p.x - e.x);
      let vv = e.v * (e.lento > 0 ? .5 : 1), ox = 0;
      if (e.k === 'dron') {
        ox = Math.sin(J.t * 4 + e.id) * .7;
        // desde los 5 minutos, los drones disparan: quedarse quieto ya no es seguro
        if (J.t > 300) { e.tiro -= dt; if (e.tiro <= 0) { e.tiro = 2.5 + Math.random() * 2; if (d2(e, p) < 380 * 380) J.eb.push({ x: e.x, y: e.y - 10, vx: Math.cos(an) * 160, vy: Math.sin(an) * 160, d: e.dmg * .8, vida: 3, rot: 0 }); } }
      }
      if (e.k === 'resorte') { e.salto = (e.salto + dt) % 1.1; vv *= e.salto < .35 ? 3.2 : .15; }
      e.x += (Math.cos(an) - Math.sin(an) * ox) * vv * dt + e.kx * dt;
      e.y += (Math.sin(an) + Math.cos(an) * ox) * vv * dt + e.ky * dt;
      e.kx *= Math.pow(.02, dt); e.ky *= Math.pow(.02, dt);
      cerca(e.x, e.y, e.r * .6, o => { if (o === e || E[o.k].jefe) return; const dx = e.x - o.x, dy = e.y - o.y, dd = Math.hypot(dx, dy) || 1, push = (e.r + o.r - dd) * .5; if (push > 0) { e.x += dx / dd * push * .5; e.y += dy / dd * push * .5; } });
      if (d2(e, p) > lejos) { const a = Math.atan2(iy || Math.random() - .5, ix || Math.random() - .5) + (Math.random() - .5) * 1.4, rad = radioFuera(); e.x = p.x + Math.cos(a) * rad; e.y = p.y + Math.sin(a) * rad; }
    }
    const rr = e.r + 15;
    if (e.golpe <= 0 && d2(e, p) < rr * rr) { danar(e.dmg, e.k); e.golpe = .6; }
  }

  // proyectiles
  for (const b of J.ba) {
    b.vida -= dt; b.rot += dt * (b.gira || 0);
    if (b.bum) {
      b.t += dt;
      if (b.t > b.ida) { const an = Math.atan2(p.y - b.y, p.x - b.x); b.vx += Math.cos(an) * b.v * 4 * dt; b.vy += Math.sin(an) * b.v * 4 * dt; const sp = Math.hypot(b.vx, b.vy); if (sp > b.v * 1.3) { b.vx *= b.v * 1.3 / sp; b.vy *= b.v * 1.3 / sp; } if (b.t > b.ida * 1.5 && d2(b, p) < 24 * 24) b.vida = 0; }
      else { b.vx *= Math.pow(.35, dt); b.vy *= Math.pow(.35, dt); }
      cerca(b.x, b.y, 12, e => { if (J.t - (b.hitT.get(e) || -9) > .4) { b.hitT.set(e, J.t); herir(e, b.d, b.src, b.vx * .1, b.vy * .1); } });
    } else if (b.misil) {
      if (!b.obj || b.obj.muerto) b.obj = masCercanos(b.x, b.y, 1, 600)[0] || null;
      if (b.obj) { const an = Math.atan2(b.obj.y - b.y, b.obj.x - b.x); b.vx += Math.cos(an) * b.v * 5 * dt; b.vy += Math.sin(an) * b.v * 5 * dt; }
      const sp = Math.hypot(b.vx, b.vy); if (sp > b.v) { b.vx *= b.v / sp; b.vy *= b.v / sp; }
      b.rot = Math.atan2(b.vy, b.vx);
      if (J.pt.length < 320 && Math.random() < .6) J.pt.push({ x: b.x - b.vx * .04, y: b.y - b.vy * .04, vx: 0, vy: 0, vida: .3, c: '#9aa6b2', s: 4 });
      let toca = false; cerca(b.x, b.y, 8, () => { toca = true; });
      if (toca || b.vida <= 0) { explosion(b.x, b.y, b.r, b.d, b.src, b.racimo); b.vida = 0; }
    } else if (b.p > 0) {
      cerca(b.x, b.y, 7, e => { if (b.p <= 0 || b.hit.has(e)) return; b.hit.add(e); b.p--; herir(e, b.d, b.src, b.vx * .12, b.vy * .12); });
      if (b.p <= 0) b.vida = 0;
    }
    b.x += b.vx * dt; b.y += b.vy * dt;
  }
  J.ba = J.ba.filter(b => b.vida > 0);
  for (const b of J.eb) {
    if (b.sigue) { const an = Math.atan2(p.y - b.y, p.x - b.x); b.vx += Math.cos(an) * 260 * dt; b.vy += Math.sin(an) * 260 * dt; const sp = Math.hypot(b.vx, b.vy); if (sp > 190) { b.vx *= 190 / sp; b.vy *= 190 / sp; } }
    b.x += b.vx * dt; b.y += b.vy * dt; b.vida -= dt; b.rot += dt * 5;
    if ((b.x - p.x) ** 2 + (b.y - p.y) ** 2 < 18 * 18) { danar(b.d, 'bala'); b.vida = 0; }
  }
  J.eb = J.eb.filter(b => b.vida > 0);
  for (const c of J.ch) {
    c.vida -= dt; c.tick -= dt;
    if (c.tick <= 0) { c.tick = .25; cerca(c.x, c.y, c.r, e => { e.lento = .4; herir(e, c.dps * .25, c.src); }); }
  }
  J.ch = J.ch.filter(c => c.vida > 0);
  for (const n of J.minas) {
    n.arm -= dt;
    if (n.arm > 0) continue;
    let toca = false; cerca(n.x, n.y, 10, () => { toca = true; });
    if (toca) { n.ok = true; explosion(n.x, n.y, n.r, n.d, n.src, n.racimo); }
  }
  J.minas = J.minas.filter(n => !n.ok);
  for (const h of J.golpes) {
    h.t -= dt;
    if (h.t > 0) continue;
    h.ok = true; let n = 0;
    cerca(h.x, h.y, h.r, e => { n++; herir(e, h.d, h.src); });
    if (h.cura && n) curar(Math.min(6, n * h.cura));
    J.fx.push({ k: 'boom', x: h.x, y: h.y, r: h.r, vida: .25, max: .25, c: h.sin ? null : '#c3ccd5' });
    if (AJ.sacude && !h.sin) J.sacude = Math.max(J.sacude, .08);
    son('boom');
  }
  J.golpes = J.golpes.filter(h => !h.ok);
  for (const o of J.vort) {
    o.vida -= dt; o.tick -= dt;
    cerca(o.x, o.y, o.r, e => { if (E[e.k].jefe) return; const an = Math.atan2(o.y - e.y, o.x - e.x); e.x += Math.cos(an) * 140 * dt; e.y += Math.sin(an) * 140 * dt; });
    if (o.tick <= 0) { o.tick = .2; cerca(o.x, o.y, o.r * .6, e => herir(e, o.dps * .2, o.src)); }
  }
  J.vort = J.vort.filter(o => o.vida > 0);
  J.en = J.en.filter(e => !e.muerto);

  // recoger
  const rad = 62 * m.iman;
  for (const t of J.ge) {
    const dd = d2(t, p);
    if (!t.at && dd < rad * rad) t.at = true;
    if (t.at) {
      t.vv = Math.min(700, t.vv + 1100 * dt);
      const an = Math.atan2(p.y - t.y, p.x - t.x); t.x += Math.cos(an) * t.vv * dt; t.y += Math.sin(an) * t.vv * dt;
      if (dd < 16 * 16) { t.ok = true; ganar(t.v); }
    }
  }
  J.ge = J.ge.filter(t => !t.ok);
  for (const k of J.pk) {
    if (d2(k, p) < 26 * 26) {
      k.ok = true;
      if (k.k === 'aceite') { curar(30); flota('+30', '#9dff9d'); son('cura'); }
      else if (k.k === 'iman') { J.ge.forEach(t => t.at = true); flota('¡Imán!', '#ff8a94'); }
      else { curar(20); J.cofres++; }
    }
  }
  J.pk = J.pk.filter(k => !k.ok);

  for (const f of J.fx) f.vida -= dt;
  J.fx = J.fx.filter(f => f.vida > 0);
  for (const t of J.tx) { t.vida -= dt; t.y -= 30 * dt; }
  J.tx = J.tx.filter(t => t.vida > 0);
  for (const q of J.pt) { q.vida -= dt; q.x += q.vx * dt; q.y += q.vy * dt; if (!q.llama) q.vy += 300 * dt; else { q.vx *= .9; q.vy *= .9; } }
  J.pt = J.pt.filter(q => q.vida > 0);
  if (J.sacude > 0) J.sacude -= dt;
  if (J.rojo > 0) J.rojo -= dt;

  if ((J.pend > 0 || J.cofres > 0) && !J.fin) abrirMejora();
}
function ganar(v) {
  const p = J.pj; p.xp += v; J.est.tuercas += v; son('tuerca');
  while (p.xp >= p.sig) { p.xp -= p.sig; p.niv++; p.sig = sig(p.niv); J.pend++; }
}
function flota(tx, c) { J.tx.push({ x: J.pj.x, y: J.pj.y - 40, v: tx, vida: .9, c }); }

// ---------- subir de nivel ----------
const nAt = () => Object.keys(J.armas).length, nSo = () => Object.keys(J.sop).length;
function fusionesListas() {
  const L = [];
  for (const k of FUSIONES) { const [a, s] = ARM[k].de; if (J.armas[a] && J.armas[a].n >= MAXN && J.sop[s]) L.push({ k, t: 'fus' }); }
  for (const k of SUPERS) { const [a, b] = ARM[k].de; if (J.armas[a] && J.armas[b]) L.push({ k, t: 'fus' }); }
  return L;
}
// un ataque que ya se fusionó no vuelve a salir
function contiene(f, k) { const d = ARM[f]; return !!d.de && d.de.some(x => x === k || (ARM[x] && contiene(x, k))); }
const tuvo = k => Object.keys(J.armas).some(a => ARM[a].clase !== 'base' && contiene(a, k));
function opciones() {
  const L = [], fus = J.modoCofre ? fusionesListas() : [];
  for (const k in J.armas) if (ARM[k].niv && J.armas[k].n < MAXN && !J.ban.has(k)) L.push({ k, t: 'arma' });
  if (nAt() < RANURAS) for (const k of BASES) if (!J.armas[k] && !tuvo(k) && !J.ban.has(k)) L.push({ k, t: 'arma' });
  for (const k in SOP) { const n = J.sop[k] || 0; if (n < MAXN && (n > 0 || nSo() < RANURAS) && !J.ban.has(k)) L.push({ k, t: 'sop' }); }
  for (let i = L.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [L[i], L[j]] = [L[j], L[i]]; }
  const cuantas = (J.sop.suerte || 0) >= 3 ? 4 : 3;
  let r = [...fus, ...L].slice(0, cuantas);
  if (!r.length) r = [{ t: 'cura' }];
  return r;
}
function mejoraTx(a, b) {
  const L = [];
  if (b.d > a.d) L.push(`+${b.d - a.d} daño`);
  if (b.dps > a.dps) L.push(`+${b.dps - a.dps} daño/s`);
  if (b.n > a.n) L.push(`+${b.n - a.n} cantidad`);
  if (b.p > a.p) L.push('atraviesa a uno más');
  if (b.j > a.j) L.push(`+${b.j - a.j} saltos`);
  if (b.r > a.r || b.len > a.len) L.push('más alcance');
  if (b.w > a.w) L.push('más grueso');
  if (b.dur > a.dur) L.push('dura más');
  if (b.cd < a.cd) L.push(`recarga ${Math.round((1 - b.cd / a.cd) * 100)} % más rápida`);
  return L.join(' · ');
}
const nombreDe = k => ARM[k] ? ARM[k].n : SOP[k].n;
function tarjeta(o) {
  if (o.t === 'cura') return { ic: 'aceite', n: 'Lata de aceite', et: 'Extra', tx: 'Recupera 40 de vida.' };
  if (o.t === 'fus') { const a = ARM[o.k]; return { ic: a.ic, n: a.n, et: `¡${CLASE[a.clase]}!`, tx: `${nombreDe(a.de[0])} + ${nombreDe(a.de[1])}: ${a.tx}`, fus: a.clase, ic2: SOP[a.de[1]] ? SOP[a.de[1]].ic : ARM[a.de[1]].ic }; }
  if (o.t === 'arma') {
    const a = ARM[o.k], cur = J.armas[o.k], n = cur ? cur.n + 1 : 1;
    const fz = FUSIONES.find(f => ARM[f].de[0] === o.k);
    let pista = null;
    if (fz) {
      const sp = ARM[fz].de[1];
      pista = J.sop[sp] ? (n >= MAXN ? { ok: 2, tx: `¡Tienes ${SOP[sp].n}! Llega al nivel 5: abre un cofre para fusionarlo en ${ARM[fz].n}` } : { ok: 1, tx: `Tienes ${SOP[sp].n}: al nivel 5 se fusiona en ${ARM[fz].n}` })
        : { ok: 0, tx: `Para fusionarlo (${ARM[fz].n}) te falta el soporte ${SOP[sp].n}` };
    }
    return { ic: a.ic, n: a.n, et: cur ? `Ataque · nivel ${n}` : 'Nuevo ataque', tx: cur ? mejoraTx(a.niv[n - 2], a.niv[n - 1]) : a.tx, pista, ic2: fz && pista.ok ? SOP[ARM[fz].de[1]].ic : null };
  }
  const p = SOP[o.k], n = (J.sop[o.k] || 0) + 1;
  const fz = FUSIONES.find(f => ARM[f].de[1] === o.k);
  let pista = null;
  if (fz) {
    const at = ARM[fz].de[0], cur = J.armas[at];
    pista = cur ? (cur.n >= MAXN ? { ok: 2, tx: `¡Tienes ${ARM[at].n} al nivel 5! Abre un cofre para fusionarlos en ${ARM[fz].n}` } : { ok: 1, tx: `Tienes ${ARM[at].n} (nivel ${cur.n}/5): al nivel 5 se fusionan en ${ARM[fz].n}` })
      : tuvo(at) ? null : { ok: 0, tx: `Se fusiona con el ataque ${ARM[at].n} (no lo tienes)` };
  }
  return { ic: p.ic, n: p.n, et: n === 1 ? 'Nuevo soporte' : `Soporte · nivel ${n}`, tx: p.tx, sop: 1, pista, ic2: pista && pista.ok ? ARM[ARM[fz].de[0]].ic : null };
}
function aplicar(o) {
  if (o.t === 'cura') curar(40);
  else if (o.t === 'fus') {
    const d = ARM[o.k];
    delete J.armas[d.de[0]]; if (d.clase === 'super') delete J.armas[d.de[1]];
    darArma(o.k); J.est.fusiones++;
    aviso(`¡${d.n}!`); son('fusion');
  } else if (o.t === 'arma') { if (J.armas[o.k]) J.armas[o.k].n++; else darArma(o.k); }
  else { J.sop[o.k] = (J.sop[o.k] || 0) + 1; if (o.k === 'blindaje') { J.pj.max += 20; J.pj.vida += 20; } }
  pintarArmas();
}
let ops = [];
function abrirMejora() {
  J.pausa = true;
  const cofre = J.modoCofre = J.cofres > 0;
  ops = opciones();
  const hayFus = ops.some(o => o.t === 'fus');
  $('#mejora').classList.toggle('cofre', cofre);
  $('#mTit').textContent = cofre ? '📦 ¡Abriste un cofre!' : `¡Nivel ${J.pj.niv - J.pend + 1}!`;
  $('#mSub').textContent = (cofre ? (hayFus ? '¡Puedes fusionar! O elige una mejora.' : 'Elige una mejora. (Para fusionar: ataque al nivel 5 + su soporte.)') : 'Elige una mejora') + ` · Ataques ${nAt()}/${RANURAS} · Soportes ${nSo()}/${RANURAS}`;
  vetando = false; pintarOps();
  $('#mejora').hidden = false;
  son('nivel');
  setTimeout(() => { const b = $('#ops button'); if (b) b.focus(); }, 50);
  if (PRUEBA && !Q.has('manual')) setTimeout(() => elegirOp(0), 200);
}
let vetando = false;
function pintarOps() {
  $('#mejora').classList.toggle('vetando', vetando);
  $('#ops').innerHTML = ops.map((o, i) => { const c = tarjeta(o); return `<button class="op${c.fus ? ' ' + c.fus : ''}${c.sop ? ' sop' : ''}" data-op="${i}"><span class="ic">${SP.icono(c.ic)}${c.ic2 ? `<span class="ic2">${SP.icono(c.ic2)}</span>` : ''}</span><span class="tx"><small>${c.et}</small><b>${c.n}</b><span>${c.tx}</span>${c.pista ? `<em class="pista p${c.pista.ok}">${['🔧', '✅', '⚡'][c.pista.ok]} ${c.pista.tx}</em>` : ''}</span><kbd>${i + 1}</kbd></button>`; }).join('');
  const r = J.rr, hayVetable = ops.some(o => o.t === 'arma' || o.t === 'sop');
  $('#acc').innerHTML = vetando
    ? `<p class="aviso-veto">🚫 Toca la mejora que ya no quieres ver en esta partida</p><button class="btn" data-acc="nover">Cancelar</button>`
    : `<button class="btn" data-acc="cambiar" ${r.cambiar ? '' : 'disabled'} title="Tecla R">🎲 Cambiar <b>${r.cambiar}</b></button>`
    + `<button class="btn" data-acc="saltar" ${r.saltar ? '' : 'disabled'} title="Tecla X">⏭ Saltar <b>${r.saltar}</b></button>`
    + `<button class="btn" data-acc="vetar" ${r.vetar && hayVetable ? '' : 'disabled'} title="Tecla B">🚫 Vetar <b>${r.vetar}</b></button>`;
  $('#vetados').textContent = J.ban.size ? 'Vetadas: ' + [...J.ban].map(nombreDe).join(', ') : '';
}
function accion(a) {
  if ($('#mejora').hidden) return;
  const r = J.rr;
  if (a === 'cambiar' && r.cambiar > 0) { r.cambiar--; vetando = false; ops = opciones(); pintarOps(); son('nivel'); }
  else if (a === 'saltar' && r.saltar > 0) { r.saltar--; vetando = false; cerrarOp(); }
  else if (a === 'vetar' && r.vetar > 0) { vetando = !vetando; pintarOps(); }
  else if (a === 'nover') { vetando = false; pintarOps(); }
}
function vetar(i) {
  const o = ops[i]; if (!o || (o.t !== 'arma' && o.t !== 'sop')) return;
  J.ban.add(o.k); J.rr.vetar--; vetando = false;
  aviso(`🚫 ${nombreDe(o.k)} ya no saldrá en esta partida`);
  const nueva = opciones().find(x => x.t !== 'cura' && !ops.some(y => y.k === x.k));
  if (nueva) ops[i] = nueva; else ops.splice(i, 1);
  if (!ops.length) ops = [{ t: 'cura' }];
  vetando = false; pintarOps();
}
function elegirOp(i) {
  if ($('#mejora').hidden || !ops[i]) return;
  if (vetando) { vetar(i); return; }
  aplicar(ops[i]);
  cerrarOp();
}
function cerrarOp() {
  if (J.modoCofre) J.cofres--; else J.pend--;
  J.modoCofre = false;
  $('#mejora').hidden = true;
  if (J.pend > 0 || J.cofres > 0) abrirMejora(); else { J.pausa = false; ultimo = performance.now(); }
}
$('#ops').addEventListener('click', e => { const b = e.target.closest('[data-op]'); if (b) elegirOp(+b.dataset.op); });
$('#acc').addEventListener('click', e => { const b = e.target.closest('[data-acc]'); if (b && !b.disabled) accion(b.dataset.acc); });

// ---------- pantalla ----------
let piso = null;
function hacerPiso() {
  const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d');
  x.fillStyle = '#1c242e'; x.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) {
    const px = i * 128, py = j * 128;
    x.fillStyle = (i + j) % 2 ? '#1f2833' : '#1a222b'; x.fillRect(px + 2, py + 2, 124, 124);
    x.fillStyle = '#2a3542'; x.fillRect(px + 2, py + 2, 124, 3); x.fillStyle = '#121820'; x.fillRect(px + 2, py + 123, 124, 3);
    x.fillStyle = '#3a4757'; [[10, 10], [118, 10], [10, 118], [118, 118]].forEach(([a, b]) => { x.beginPath(); x.arc(px + a, py + b, 2.6, 0, 7); x.fill(); });
  }
  x.globalAlpha = .22; x.fillStyle = '#0d1116'; x.beginPath(); x.ellipse(70, 180, 34, 16, .3, 0, 7); x.fill(); x.beginPath(); x.ellipse(200, 60, 18, 9, -.4, 0, 7); x.fill();
  x.globalAlpha = .12; x.fillStyle = '#b5562a'; x.beginPath(); x.ellipse(170, 200, 14, 8, 0, 0, 7); x.fill(); x.beginPath(); x.ellipse(40, 50, 9, 6, 0, 0, 7); x.fill();
  piso = g.createPattern(c, 'repeat');
}
const hash = (a, b) => { let h = (a * 374761393 + b * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177 | 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
function spr(nombre, x, y, opt = {}) {
  const s = S[nombre]; if (!s || !s.c) return;
  const w = s.w * (opt.e || 1), h = s.h * (opt.e || 1) * (opt.ey || 1);
  g.save(); g.translate(x, y);
  if (opt.rot) g.rotate(opt.rot);
  if (opt.fx) g.scale(-1, 1);
  if (opt.a != null) g.globalAlpha = opt.a;
  g.drawImage(s.c, -w / 2, -h / 2, w, h);
  if (opt.blanco && s.b) { g.globalAlpha = .75; g.drawImage(s.b, -w / 2, -h / 2, w, h); }
  g.restore();
}
function sombra(x, y, rx) { g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(x, y, rx, rx * .32, 0, 0, 7); g.fill(); }
function dibujar() {
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.fillStyle = '#141a22'; g.fillRect(0, 0, cv.width, cv.height);
  if (!J) return;
  const s = ESC, sh = AJ.sacude && J.sacude > 0 ? J.sacude * 14 : 0;
  const ox = W / 2 - J.cam.x * s + (Math.random() - .5) * sh, oy = H / 2 - J.cam.y * s + (Math.random() - .5) * sh;
  g.setTransform(DPR * s, 0, 0, DPR * s, DPR * ox, DPR * oy);
  const vx0 = J.cam.x - W / 2 / s - 60, vy0 = J.cam.y - H / 2 / s - 60, vx1 = J.cam.x + W / 2 / s + 60, vy1 = J.cam.y + H / 2 / s + 60;
  if (!piso) hacerPiso();
  g.fillStyle = piso; g.fillRect(vx0, vy0, vx1 - vx0, vy1 - vy0);
  const T = 230;
  for (let i = Math.floor(vx0 / T); i <= Math.floor(vx1 / T); i++) for (let j = Math.floor(vy0 / T); j <= Math.floor(vy1 / T); j++) {
    const h = hash(i, j); if (h > .3) continue;
    const x = i * T + hash(j, i) * T * .8, y = j * T + hash(i + 7, j - 3) * T * .8, k = h < .1 ? 'llanta' : h < .2 ? 'caja' : 'tubo';
    sombra(x, y + 16, 30); spr(k, x, y, { a: .85, rot: (hash(i * 3, j) - .5) * .6 });
  }
  // charcos y remolinos
  for (const c of J.ch) {
    const a = Math.min(1, c.vida * 2, (J.t - c.t0) * 6);
    if (c.fuego) {
      // fuego: brillo translúcido que parpadea, sin mancha oscura para que no se encimen
      const f = .5 + .5 * Math.sin(J.t * 18 + c.x * .1);
      g.globalAlpha = .22 * a; g.fillStyle = '#ff7a2e'; g.beginPath(); g.ellipse(c.x, c.y, c.r, c.r * .6, 0, 0, 7); g.fill();
      g.globalAlpha = .25 * a * f; g.fillStyle = '#ffd23f'; g.beginPath(); g.ellipse(c.x, c.y, c.r * .5, c.r * .3, 0, 0, 7); g.fill();
      if (J.pt.length < 300 && Math.random() < .08) J.pt.push({ x: c.x + (Math.random() - .5) * c.r, y: c.y, vx: 0, vy: -40, vida: .4, c: '#ff7a2e', s: 4 + Math.random() * 4, llama: 1 });
    } else {
    g.globalAlpha = .55 * a; g.fillStyle = '#0b0e13'; g.beginPath(); g.ellipse(c.x, c.y, c.r, c.r * .6, 0, 0, 7); g.fill(); g.globalAlpha = .35 * a; g.fillStyle = '#5a4bff'; g.beginPath(); g.ellipse(c.x - c.r * .25, c.y - c.r * .15, c.r * .35, c.r * .12, -.2, 0, 7); g.fill(); g.fillStyle = '#3fcf7a'; g.beginPath(); g.ellipse(c.x + c.r * .2, c.y + c.r * .1, c.r * .2, c.r * .07, .3, 0, 7); g.fill(); }
    g.globalAlpha = 1;
  }
  for (const o of J.vort) {
    const a = Math.min(1, o.vida * 2, (o.max - o.vida) * 4);
    g.save(); g.translate(o.x, o.y); g.scale(1, .65); g.globalAlpha = a;
    for (let i = 0; i < 4; i++) { g.strokeStyle = i % 2 ? '#7ff3ff' : '#b06bff'; g.lineWidth = 6 - i; g.beginPath(); g.arc(0, 0, o.r * (1 - i * .22), J.t * 6 + i * 1.6, J.t * 6 + i * 1.6 + 3.6); g.stroke(); }
    g.fillStyle = '#0b0f14'; g.beginPath(); g.arc(0, 0, o.r * .15, 0, 7); g.fill();
    g.restore();
  }
  // minas y avisos de los jefes
  for (const n of J.minas) { spr('mina', n.x, n.y, { a: n.arm > 0 ? .6 : 1 }); if (n.arm <= 0 && Math.floor((J.t - n.t0) * 4) % 2) { g.fillStyle = '#ff4d5e'; g.beginPath(); g.arc(n.x, n.y - 3, 4, 0, 7); g.fill(); } }
  for (const e of J.en) {
    if ((e.k === 'aspiradora' || e.k === 'rey' || e.k === 'robot') && e.fase === 'apunta') {
      g.strokeStyle = 'rgba(255,77,94,.6)'; g.lineWidth = e.r * 1.6; g.lineCap = 'round'; g.globalAlpha = .25 + .25 * Math.sin(J.t * 30);
      g.beginPath(); g.moveTo(e.x, e.y); g.lineTo(e.x + e.dx * 300, e.y + e.dy * 300); g.stroke(); g.globalAlpha = 1;
    }
    if (e.k === 'compactadora' && e.fase === 'golpe') {
      const k = 1 - e.reloj / 1.1;
      g.fillStyle = 'rgba(255,190,46,.18)'; g.strokeStyle = '#ffbe2e'; g.lineWidth = 3;
      g.beginPath(); g.ellipse(e.tgx, e.tgy, 120, 72, 0, 0, 7); g.fill(); g.stroke();
      g.fillStyle = 'rgba(255,77,94,.3)'; g.beginPath(); g.ellipse(e.tgx, e.tgy, 120 * k, 72 * k, 0, 0, 7); g.fill();
    }
  }
  for (const h of J.golpes) { if (h.sin) continue; g.strokeStyle = 'rgba(255,210,63,.5)'; g.lineWidth = 2; g.beginPath(); g.ellipse(h.x, h.y, h.r, h.r * .6, 0, 0, 7); g.stroke(); }
  // cosas para recoger
  for (const t of J.ge) spr(t.k, t.x, t.y, { rot: (t.x + t.y) * .05 });
  for (const k of J.pk) { const b = Math.sin(J.t * 4 + k.x) * 3; sombra(k.x, k.y + 12, 12); if (k.k === 'cofre') { g.fillStyle = 'rgba(255,210,63,.25)'; g.beginPath(); g.arc(k.x, k.y, 30 + Math.sin(J.t * 5) * 4, 0, 7); g.fill(); } spr(k.k, k.x, k.y - 6 + b); }
  // figuras de atrás hacia adelante (2.5D)
  const lista = J.en.slice(); lista.push({ pj: 1, y: J.pj.y });
  lista.sort((a, b) => a.y - b.y);
  const p = J.pj;
  for (const e of lista) {
    if (e.pj) {
      sombra(p.x, p.y + 20, 20);
      if (M && M.escudo && p.esc <= 0) { g.strokeStyle = `rgba(127,243,255,${.35 + .15 * Math.sin(J.t * 4)})`; g.lineWidth = 2.5; g.beginPath(); g.ellipse(p.x, p.y - 4, 30, 32, 0, 0, 7); g.stroke(); }
      const bob = p.mov ? Math.abs(Math.sin(J.t * 12)) * 3 : Math.sin(J.t * 3) * 1;
      if (!(p.inv > 0 && Math.floor(J.t * 20) % 2)) { if (S.yo && S.yo.c) spr('yo', p.x, p.y - 12 - bob, { rot: p.ix * .08 }); else spr('robot', p.x, p.y - bob, { e: .31, rot: p.ix * .12 }); }
      g.fillStyle = '#0b0f14'; g.fillRect(p.x - 20, p.y + 28, 40, 5);
      g.fillStyle = p.vida / p.max < .3 ? '#ff6b5b' : '#5fd39a'; g.fillRect(p.x - 19, p.y + 29, 38 * p.vida / p.max, 3);
      continue;
    }
    const b = E[e.k], sz = S[e.k], es = e.elite === 2 ? 1.8 : e.elite ? 1.4 : 1;
    if (e.elite) { g.fillStyle = e.elite === 2 ? `rgba(255,${120 + 60 * Math.sin(J.t * 6)},40,.35)` : 'rgba(255,210,63,.22)'; g.beginPath(); g.ellipse(e.x, e.y + 6, e.r * 1.3, e.r * .6, 0, 0, 7); g.fill(); }
    if (e.elite === 2) { const w = e.r * 2; g.fillStyle = '#0b0f14'; g.fillRect(e.x - w / 2, e.y - e.r * 1.9, w, 6); g.fillStyle = '#ffb02e'; g.fillRect(e.x - w / 2 + 1, e.y - e.r * 1.9 + 1, (w - 2) * Math.max(0, e.hp) / e.max, 4); }
    sombra(e.x, e.y + (sz ? sz.h * .38 * es : e.r), e.r * (b.jefe ? 1.1 : 1.05));
    const vuela = e.k === 'dron' ? -10 + Math.sin(J.t * 6 + e.id) * 3 : e.k === 'resorte' && e.salto < .35 ? -Math.sin(e.salto / .35 * Math.PI) * 18 : 0;
    const ey = 1 + Math.sin(J.t * 10 + e.id) * (b.jefe ? .02 : .06);
    spr(e.k, e.x, e.y + vuela, { e: es, ey, fx: J.pj.x < e.x, blanco: e.flash > 0, rot: (e.k === 'aspiradora' || e.k === 'rey' || e.k === 'robot') && e.fase === 'carga' ? Math.sin(J.t * 40) * .08 : 0 });
  }
  // armas que giran
  for (const k in J.armas) {
    if (ARM[k].comp !== 'orbita') continue;
    const a = J.armas[k], s2 = st(k), n = s2.n + M.cant, r = s2.r * M.area;
    for (let i = 0; i < n; i++) { const an = a.ang + i * Math.PI * 2 / n; spr(ARM[k].spr || 'engrane', p.x + Math.cos(an) * r, p.y + Math.sin(an) * r * .85 - 8, { rot: J.t * 8, e: s2.e || 1 }); }
  }
  for (const b of J.ba) spr(b.spr, b.x, b.y, { rot: b.rot });
  for (const b of J.eb) spr('bala', b.x, b.y, { rot: b.rot });
  for (const h of J.golpes) { if (h.sin) continue; const k = Math.max(0, h.t / .3); spr('martillo', h.x + 10, h.y - 20 - k * 80, { rot: -.6 + (1 - k) * 1.2, a: 1 - k * .3 }); }
  // efectos
  for (const f of J.fx) {
    if (f.k === 'rayo') {
      g.lineCap = g.lineJoin = 'round';
      for (const [w, c] of [[7, 'rgba(255,210,63,.35)'], [2.5, '#fff7c2']]) {
        g.strokeStyle = c; g.lineWidth = w; g.beginPath();
        f.pts.forEach(([x, y], i) => { if (!i) { g.moveTo(x, y); return; } const [x0, y0] = f.pts[i - 1]; for (let q = 1; q <= 3; q++) { const k = q / 4; g.lineTo(x0 + (x - x0) * k + (Math.random() - .5) * 16, y0 + (y - y0) * k + (Math.random() - .5) * 16); } g.lineTo(x, y); });
        g.stroke();
      }
    } else if (f.k === 'onda') {
      const k = 1 - f.vida / f.max;
      g.strokeStyle = f.c || '#7ff3ff'; g.globalAlpha = 1 - k; g.lineWidth = 10 * (1 - k) + 2;
      g.beginPath(); g.ellipse(f.x, f.y, f.r * k, f.r * k * .75, 0, 0, 7); g.stroke(); g.globalAlpha = 1;
    } else if (f.k === 'boom') {
      const k = 1 - f.vida / f.max;
      g.globalAlpha = (1 - k) * .8; g.fillStyle = f.c || '#ff7a2e'; g.beginPath(); g.ellipse(f.x, f.y, f.r * (.5 + k * .5), f.r * (.5 + k * .5) * .7, 0, 0, 7); g.fill();
      g.fillStyle = '#ffe36a'; g.beginPath(); g.ellipse(f.x, f.y, f.r * .4 * (1 - k), f.r * .28 * (1 - k), 0, 0, 7); g.fill(); g.globalAlpha = 1;
    } else if (f.k === 'laser') {
      const k = f.vida / f.max;
      g.save(); g.translate(f.x, f.y); g.rotate(f.a); g.lineCap = 'round';
      g.globalAlpha = k * .5; g.strokeStyle = f.c; g.lineWidth = f.w * 1.6; g.beginPath(); g.moveTo(0, 0); g.lineTo(f.len, 0); g.stroke();
      g.globalAlpha = k; g.strokeStyle = '#fff'; g.lineWidth = f.w * .4; g.beginPath(); g.moveTo(0, 0); g.lineTo(f.len, 0); g.stroke();
      g.restore(); g.globalAlpha = 1;
    }
  }
  for (const q of J.pt) { g.globalAlpha = Math.min(1, q.vida * 2); g.fillStyle = q.c; if (q.llama) { g.beginPath(); g.arc(q.x, q.y, q.s * (q.vida / .45 + .3), 0, 7); g.fill(); } else g.fillRect(q.x - q.s / 2, q.y - q.s / 2, q.s, q.s); }
  g.globalAlpha = 1;
  g.textAlign = 'center'; g.lineWidth = 3; g.strokeStyle = '#0b0f14';
  for (const t of J.tx) { g.font = `800 ${t.g ? 16 : 13}px Nunito, system-ui, sans-serif`; g.globalAlpha = Math.min(1, t.vida * 3); g.fillStyle = t.c || '#fff'; g.strokeText(t.v, t.x, t.y); g.fillText(t.v, t.x, t.y); }
  g.globalAlpha = 1;
  g.setTransform(DPR, 0, 0, DPR, 0, 0);
  if (joy && !J.pausa) {
    const jx = joy.x - joy.x0, jy = joy.y - joy.y0, l = Math.hypot(jx, jy), k = l > 50 ? 50 / l : 1;
    g.fillStyle = 'rgba(255,255,255,.08)'; g.strokeStyle = 'rgba(255,255,255,.25)'; g.lineWidth = 2;
    g.beginPath(); g.arc(joy.x0, joy.y0, 52, 0, 7); g.fill(); g.stroke();
    g.fillStyle = 'rgba(255,176,46,.7)'; g.beginPath(); g.arc(joy.x0 + jx * k, joy.y0 + jy * k, 22, 0, 7); g.fill();
  }
  for (const e of J.en) {
    if (e.elite !== 2 && !E[e.k].jefe) continue;
    const sx = W / 2 + (e.x - J.cam.x) * s, sy = H / 2 + (e.y - J.cam.y) * s;
    if (sx > 0 && sx < W && sy > 0 && sy < H) continue;
    const an = Math.atan2(sy - H / 2, sx - W / 2), m2 = 26, k = Math.min((W / 2 - m2) / Math.abs(Math.cos(an) || 1e-6), (H / 2 - m2) / Math.abs(Math.sin(an) || 1e-6));
    const ax = W / 2 + Math.cos(an) * k, ay = H / 2 + Math.sin(an) * k;
    g.save(); g.translate(ax, ay); g.rotate(an); g.fillStyle = E[e.k].jefe ? '#ff4d5e' : '#ffb02e'; g.strokeStyle = '#0b0f14'; g.lineWidth = 2;
    g.beginPath(); g.moveTo(14, 0); g.lineTo(-8, -10); g.lineTo(-4, 0); g.lineTo(-8, 10); g.closePath(); g.fill(); g.stroke(); g.restore();
  }
  if (J.rojo > 0) { const gr = g.createRadialGradient(W / 2, H / 2, Math.min(W, H) * .3, W / 2, H / 2, Math.max(W, H) * .7); gr.addColorStop(0, 'rgba(255,40,40,0)'); gr.addColorStop(1, `rgba(255,40,40,${J.rojo})`); g.fillStyle = gr; g.fillRect(0, 0, W, H); }
}

// ---------- marcador ----------
const reloj = t => { t = Math.max(0, Math.floor(t)); return `${String(Math.floor(t / 60)).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`; };
let hudT = 0;
function hud() {
  const p = J.pj;
  $('#xpb').style.width = (100 * p.xp / p.sig) + '%';
  $('#hNiv').textContent = `Nv ${p.niv}`;
  $('#hT').textContent = reloj(J.t);
  $('#hK').textContent = `⚙ ${J.kills}`;
  $('#vidaB').style.width = (100 * p.vida / p.max) + '%';
  $('#vidaT').textContent = `${Math.ceil(p.vida)} / ${p.max}`;
  const jb = $('#jefeBar'), j = J.jefesVivos[0];
  if (j) { jb.hidden = false; $('#jefeN').textContent = E[j.k].n + (J.jefesVivos.length > 1 ? ` (+${J.jefesVivos.length - 1})` : ''); $('#jefeV').style.width = (100 * Math.max(0, j.hp) / j.max) + '%'; }
  else jb.hidden = true;
  $('#hSig').textContent = (J.robotVino ? '' : `Jefe en ${reloj((J.jefeN + 1) * CICLO_JEFE - J.t)} · `) + `Élite en ${reloj((J.eliteN + 1) * 60 - J.t)}`;
}
const slot = (ic, n, t, cls) => `<span class="slot ${cls}" title="${t}">${SP.icono(ic)}<b>${n}</b></span>`;
function pintarArmas() {
  $('#hAt').innerHTML = Object.keys(J.armas).map(k => { const d = ARM[k]; return slot(d.ic, d.niv ? J.armas[k].n : d.clase === 'super' ? '✦' : '★', d.n, d.clase); }).join('');
  $('#hSo').innerHTML = Object.keys(J.sop).map(k => slot(SOP[k].ic, J.sop[k], SOP[k].n, 'pas')).join('');
}
let avisoT = 0;
function aviso(tx, jefe) {
  const a = $('#aviso'); a.textContent = tx; a.className = 'on' + (jefe ? ' jefe' : '');
  clearTimeout(avisoT); avisoT = setTimeout(() => a.className = '', 2600);
}

// ---------- pausa ----------
const fmt = n => n >= 10000 ? (n / 1000).toFixed(1) + 'k' : Math.round(n).toLocaleString('es-MX');
function pintarPausa() {
  const p = J.pj, m = mods();
  const tot = Object.values(J.armas).reduce((t, a) => t + a.dmg, 0) || 1;
  const prox = (J.robotVino ? '' : `<span>👹 Jefe en ${reloj((J.jefeN + 1) * CICLO_JEFE - J.t)}</span>`) + `<span>📦 Élite en ${reloj((J.eliteN + 1) * 60 - J.t)}</span>`;
  $('#pRes').innerHTML = `<span>⏱ ${reloj(J.t)}</span><span>Nv ${p.niv}</span><span>⚙ ${J.kills} chatarra</span>${prox}`;
  const pips = n => `<i class="pips">${[1, 2, 3, 4, 5].map(i => `<i class="${i <= n ? 'on' : ''}"></i>`).join('')}</i>`;
  // ataques: ranuras con barra de daño
  const filas = Object.keys(J.armas).sort((x, y) => J.armas[y].dmg - J.armas[x].dmg).map(k => {
    const a = J.armas[k], d = ARM[k], dps = a.dmg / Math.max(1, J.t - a.adq), pc = Math.round(100 * a.dmg / tot);
    return `<div class="ranura ${d.clase}"><span class="caja-ic">${SP.icono(d.ic)}</span><div class="info"><div class="nom"><b>${d.n}</b><span class="chip ${d.clase}">${CLASE[d.clase]}</span>${d.niv ? pips(a.n) : ''}</div>
      <div class="barra"><i style="width:${pc}%"></i></div><div class="nums"><span>${fmt(a.dmg)} daño</span><span>${fmt(dps)}/s</span><span>${pc} %</span></div></div></div>`;
  });
  for (let i = nAt(); i < RANURAS; i++) filas.push('<div class="ranura vacia"><span class="caja-ic"></span><div class="info"><span class="mute">Ranura libre</span></div></div>');
  const dpsT = Object.values(J.armas).reduce((t, a) => t + a.dmg / Math.max(1, J.t - a.adq), 0);
  $('#pAtN').textContent = `${nAt()}/${RANURAS} · ${fmt(tot)} daño · ${fmt(dpsT)}/s`;
  $('#pAt').innerHTML = filas.join('');
  // soportes: tuercas con su nivel
  const so = Object.keys(J.sop).map(k => `<div class="hexa"><span class="hx">${SP.icono(SOP[k].ic)}</span><b>${SOP[k].n}</b>${pips(J.sop[k])}</div>`);
  for (let i = nSo(); i < RANURAS; i++) so.push('<div class="hexa vacia"><span class="hx"></span><b class="mute">Libre</b></div>');
  $('#pSoN').textContent = `${nSo()}/${RANURAS}`;
  $('#pSo').innerHTML = so.join('');
  // planos de fusión
  const ic = i => `<span class="pic">${SP.icono(i)}</span>`;
  const rec = [];
  for (const k of FUSIONES) {
    const [a, sp] = ARM[k].de; if (!J.armas[a]) continue;
    const okA = J.armas[a].n >= MAXN, okS = !!J.sop[sp], ok = okA && okS;
    const falta = ok ? '¡Lista! Abre un cofre' : [!okA && `${ARM[a].n} Nv ${J.armas[a].n}/${MAXN}`, !okS && `falta ${SOP[sp].n}`].filter(Boolean).join(' · ');
    rec.push(`<li class="${ok ? 'lista' : ''}">${ic(ARM[a].ic)}<em>+</em>${ic(SOP[sp].ic)}<em>→</em>${ic(ARM[k].ic)}<div><b>${ARM[k].n}</b><small>${falta}</small></div></li>`);
  }
  for (const k of SUPERS) {
    const [a, b2] = ARM[k].de; if (!J.armas[a] && !J.armas[b2]) continue;
    const ok = J.armas[a] && J.armas[b2];
    rec.push(`<li class="sup ${ok ? 'lista' : ''}">${ic(ARM[a].ic)}<em>+</em>${ic(ARM[b2].ic)}<em>→</em>${ic(ARM[k].ic)}<div><b>${ARM[k].n}</b><small>${ok ? '¡Lista! Abre un cofre' : `falta ${J.armas[a] ? ARM[b2].n : ARM[a].n}`}</small></div></li>`);
  }
  $('#pFu').innerHTML = rec.length ? `<ul class="planos">${rec.join('')}</ul>` : '<p class="nota">Sube un ataque al nivel 5 y consigue su soporte. Al abrir un cofre podrás fusionarlos.</p>';
  // medidores del robot
  const med = [['❤️', 'Vida', `${Math.ceil(p.vida)}/${p.max}`, p.vida / p.max], ['🛡️', 'Armadura', m.arm], ['🔧', 'Regeneración', `${m.reg}/s`], ['💥', 'Daño', `×${m.dmg.toFixed(2)}`], ['🎯', 'Crítico', `${Math.round(m.crit * 100)} %`], ['⏱️', 'Recarga', `${Math.round((m.cd - 1) * 100)} %`],
    ['🔋', 'Área', `+${Math.round((m.area - 1) * 100)} %`], ['🔩', 'Proyectiles', `+${m.cant}`], ['🛞', 'Velocidad', Math.round(150 * m.vel)], ['🧲', 'Imán', `+${Math.round((m.iman - 1) * 100)} %`], ['🍀', 'Suerte', `+${Math.round((m.suerte - 1) * 100)} %`], ['🔵', 'Escudo', m.escudo ? `cada ${m.escudo} s` : '—']];
  const tiles = L => L.map(([e, a, b, f]) => `<div class="med"><span class="e">${e}</span><span class="l">${a}</span><b>${b}</b>${f != null ? `<i class="mb"><i style="width:${Math.round(f * 100)}%"></i></i>` : ''}</div>`).join('');
  $('#pEst').innerHTML = tiles(med);
  const D = dif(J.t);
  const golpe = Object.entries(J.est.por || {}).sort((a, b) => b[1] - a[1]).slice(0, 2).map(([k]) => k === 'bala' ? 'disparos' : k === 'aplastar' ? 'aplastón' : E[k] ? E[k].n : k).join(', ') || '—';
  const run = [['⏱', 'Tiempo', reloj(J.t)], ['⭐', 'Nivel', p.niv], ['⚙', 'Chatarra derrotada', J.kills], ['📦', 'Élites', J.est.elites], ['👹', 'Jefes derrotados', J.est.jefes], ['✨', 'Fusiones', J.est.fusiones],
    ['💥', 'Daño hecho', fmt(J.est.dano)], ['🩹', 'Daño recibido', fmt(J.est.recibido)], ['🔧', 'Vida recuperada', fmt(J.est.curado)], ['🔵', 'Golpes bloqueados', J.est.bloqueos], ['🔩', 'Tuercas', J.est.tuercas], ['🤕', 'Lo que más te golpeó', golpe]];
  const ene = [['❤️', 'Vida de los enemigos', `×${D.hp.toFixed(1)}`], ['💨', 'Velocidad de los enemigos', `×${D.v.toFixed(2)}`], ['💢', 'Daño de los enemigos', `×${D.dmg.toFixed(1)}`]];
  $('#vEs').innerHTML = `<section class="placa ancha"><h3 class="etq">📋 Bitácora de la partida</h3><div class="medidores">${tiles(run)}</div></section><section class="placa ancha peligro"><h3 class="etq">⚠️ Qué tan fuerte viene la chatarra</h3><div class="medidores">${tiles(ene)}</div></section>`;
}
function vista(v) {
  ['vPrin', 'vAj', 'vEs'].forEach(id => $('#' + id).hidden = id !== v);
  document.querySelectorAll('[data-vista]').forEach(b => b.classList.toggle('on', b.dataset.vista === v));
}
document.querySelectorAll('[data-vista]').forEach(b => b.onclick = () => vista($('#' + b.dataset.vista).hidden ? b.dataset.vista : 'vPrin'));
function ajustesUI() {
  $('#aMu').value = Math.round(AJ.mu * 100); $('#aFx').value = Math.round(AJ.fx * 100);
  $('#aSa').checked = AJ.sacude; $('#aNu').checked = AJ.numeros;
}
$('#aMu').oninput = e => { AJ.mu = e.target.value / 100; volumen(); guardaAj(); };
$('#aFx').oninput = e => { AJ.fx = e.target.value / 100; volumen(); guardaAj(); };
$('#aFx').onchange = () => { audio(); son('nivel'); };
$('#aSa').onchange = e => { AJ.sacude = e.target.checked; guardaAj(); };
$('#aNu').onchange = e => { AJ.numeros = e.target.checked; guardaAj(); };

// ---------- partidas y récords ----------
const RK = 'chatarreria-records';
const records = () => { try { return JSON.parse(localStorage.getItem(RK)) || []; } catch (e) { return []; } };
function guardar(r) { const L = records(); L.push(r); L.sort((a, b) => (b.gano ? 1 : 0) - (a.gano ? 1 : 0) || b.t - a.t || b.kills - a.kills); localStorage.setItem(RK, JSON.stringify(L.slice(0, 10))); return L.indexOf(r); }
function pintarRecords() {
  const L = records();
  $('#records').innerHTML = L.length ? `<ol>${L.map(r => `<li><b>${reloj(r.t)}</b>${r.gano ? ' 👑' : ''} <span>Nv ${r.niv} · ⚙ ${r.kills}</span><small>${new Date(r.fecha).toLocaleDateString('es-MX', { day: 'numeric', month: 'short' })}</small></li>`).join('')}</ol>` : '<p class="mute">Todavía no hay partidas. ¡Aguanta lo más que puedas!</p>';
}
function pintarGuia() {
  const ic = i => `<span class="mini">${SP.icono(i)}</span>`;
  $('#guia').innerHTML = `<h4>Fusiones (en un cofre): ataque al nivel 5 + su soporte</h4><ul class="recetas">${FUSIONES.map(k => { const [a, s] = ARM[k].de; return `<li>${ic(ARM[a].ic)}${ARM[a].n} + ${ic(SOP[s].ic)}${SOP[s].n} → <b>${ARM[k].n}</b></li>`; }).join('')}</ul>
    <h4>Súper fusiones (en un cofre): dos fusiones</h4><ul class="recetas">${SUPERS.map(k => { const [a, b] = ARM[k].de; return `<li>${ARM[a].n} + ${ARM[b].n} → <b class="sup">${ARM[k].n}</b></li>`; }).join('')}</ul>`;
}
function empezar() {
  audio();
  nueva(); mods(); pintarArmas(); hud();
  ['#menu', '#fin', '#pausa', '#mejora'].forEach(s => $(s).hidden = true);
  $('#hud').hidden = false;
  ultimo = performance.now();
  aviso('¡Sobrevive! Llega un jefe cada 2:30');
}
function terminar(gano) {
  J.fin = true; J.pausa = true;
  const r = { t: J.t, niv: J.pj.niv, kills: J.kills, gano, fecha: Date.now() };
  const pos = guardar(r);
  $('#fTit').textContent = gano ? '¡Venciste al Robot de Tuercas!' : 'Quedaste hecho chatarra';
  $('#fDatos').innerHTML = `<div><b>${reloj(r.t)}</b><small>tiempo</small></div><div><b>${r.niv}</b><small>nivel</small></div><div><b>${r.kills}</b><small>chatarra</small></div><div><b>${fmt(J.est.dano)}</b><small>daño</small></div>`;
  $('#fPos').textContent = pos === 0 ? '¡Nuevo récord!' : pos > 0 && pos < 10 ? `Lugar ${pos + 1} de tus mejores partidas` : '';
  $('#fArmas').innerHTML = $('#hAt').innerHTML + $('#hSo').innerHTML;
  setTimeout(() => { $('#fin').hidden = false; $('#hud').hidden = true; }, gano ? 300 : 900);
}
function pausar(si) {
  if (!J || J.fin || !$('#mejora').hidden) return;
  J.pausa = si; $('#pausa').hidden = !si;
  if (si) { pintarPausa(); ajustesUI(); vista('vPrin'); }
  else audio();
  ultimo = performance.now();
}
function menu() {
  J = null; ['#fin', '#pausa', '#mejora', '#hud'].forEach(s => $(s).hidden = true);
  $('#menu').hidden = false; pintarRecords();
}

// ---------- controles ----------
addEventListener('keydown', e => {
  const k = e.key.toLowerCase();
  if (!$('#mejora').hidden) { if (/^[1-4]$/.test(k)) { elegirOp(+k - 1); return; } const a = { r: 'cambiar', x: 'saltar', b: 'vetar', escape: 'nover' }[k]; if (a) { accion(a); return; } }
  if ((k === 'escape' || k === 'p') && J && !J.fin) { pausar(!J.pausa); return; }
  teclas.add(k);
});
addEventListener('keyup', e => teclas.delete(e.key.toLowerCase()));
addEventListener('blur', () => { teclas.clear(); joy = null; });
cv.addEventListener('pointerdown', e => { if (!J || J.pausa) return; cv.setPointerCapture(e.pointerId); joy = { id: e.pointerId, x0: e.clientX, y0: e.clientY, x: e.clientX, y: e.clientY }; });
cv.addEventListener('pointermove', e => { if (joy && e.pointerId === joy.id) { joy.x = e.clientX; joy.y = e.clientY; } });
const suelta = e => { if (joy && e.pointerId === joy.id) joy = null; };
cv.addEventListener('pointerup', suelta); cv.addEventListener('pointercancel', suelta);
document.addEventListener('visibilitychange', () => { if (document.hidden) pausar(true); });
$('#bJugar').onclick = empezar;
$('#bOtra').onclick = empezar;
$('#bMenu').onclick = menu;
$('#bPausa').onclick = () => pausar(true);
$('#bSigue').onclick = () => pausar(false);
$('#bSalir').onclick = () => { if (J && !J.fin) { $('#pausa').hidden = true; terminar(false); } };
$('#bComo').onclick = () => { $('#como').hidden = !$('#como').hidden; };

// ---------- ciclo ----------
function ciclo(ahora) {
  if (J && !J.pausa) {
    let dt = Math.min(.05, (ahora - ultimo) / 1000);
    while (dt > 0) { const d = Math.min(dt, 1 / 60); paso(d); dt -= d; if (J.pausa) break; }
    if (ahora - hudT > 90) { hud(); hudT = ahora; }
  }
  ultimo = ahora;
  dibujar();
  requestAnimationFrame(ciclo);
}
$('#logo').innerHTML = SP.icono('robot');
pintarRecords(); pintarGuia();
SP.listo().then(() => {
  requestAnimationFrame(ciclo);
  if (!PRUEBA) return;
  empezar();
  // ?prueba&sim=N: simula N segundos de golpe (para revisar sin esperar)
  const n = +(Q.get('sim') || 0) * 60;
  for (let i = 0; i < n && !J.fin; i++) { if (!$('#mejora').hidden) { if (Q.has('manual')) break; elegirOp(0); } paso(1 / 60); }
  if (n) { hud(); document.title = `sim t=${J.t.toFixed(0)} niv=${J.pj.niv} kills=${J.kills} vida=${J.pj.vida.toFixed(0)} en=${J.en.length} fin=${J.fin} por=${JSON.stringify(J.est.por||{}).replace(/(\.\d)\d+/g,'$1')} armas=${Object.keys(J.armas).join('/')} sop=${Object.keys(J.sop).join('/')}`; }
  if (Q.has('pausa')) pausar(true);
});
if (PRUEBA) addEventListener('error', e => { document.title = 'ERROR ' + e.message + ' @' + e.lineno; });
window.CHA = { get J() { return J; }, empezar, opciones };
})();
