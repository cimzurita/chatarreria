// Chatarrería: sobrevive 15 minutos a la chatarra con tu robot de Tuercas.
(function () {
'use strict';
const SP = window.CHA_SP;
const $ = s => document.querySelector(s);
const cv = $('#cv'), g = cv.getContext('2d');
const Q = new URLSearchParams(location.search);
const PRUEBA = Q.has('prueba');
const DURA = 900, JEFE1 = 300, JEFE2 = 600, HORDAS = [180, 450, 720];
let W = 0, H = 0, DPR = 1, ESC = 1;
function medir() {
  DPR = Math.min(2, devicePixelRatio || 1); W = innerWidth; H = innerHeight;
  cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR);
  ESC = Math.max(.72, Math.min(1.2, Math.min(W, H) / 600));
}
addEventListener('resize', medir); medir();

const TAM = { robot: [46, 49], lata: [32, 32], tornillo: [24, 24], dron: [36, 32], chatarra: [54, 54], aspiradora: [124, 114], compactadora: [146, 134],
  engrane: [30, 30], sierra: [40, 40], tuerca: [15, 15], gema0: [13, 13], gema1: [17, 17], gema2: [22, 22], bala: [18, 18], aceite: [26, 26], iman: [26, 26], cofre: [36, 32],
  llanta: [64, 64], tubo: [80, 40], caja: [52, 52] };
for (const k in TAM) SP.carga(k, TAM[k][0], TAM[k][1]);
const S = SP.S;

// ---------- armas y mejoras ----------
const A = {
  tuercas: { n: 'Lanzatuercas', ic: 'i_tuercas', niv: [
    { cd: .75, d: 10, n: 1, p: 1, tx: 'Lanza tuercas al enemigo más cercano.' },
    { cd: .68, d: 12, n: 1, p: 1, tx: 'Más rápido y con más daño.' },
    { cd: .7, d: 14, n: 2, p: 1, tx: 'Lanza 2 tuercas a la vez.' },
    { cd: .6, d: 17, n: 2, p: 2, tx: 'Cada tuerca atraviesa a 2 enemigos.' },
    { cd: .5, d: 20, n: 3, p: 2, tx: 'Lanza 3 tuercas a la vez.' }],
    evo: { con: 'potencia', n: 'Metralla', st: { cd: .3, d: 24, n: 5, p: 4 }, tx: 'Una lluvia de tuercas que atraviesa todo.' } },
  chispa: { n: 'Chispa', ic: 'i_chispa', niv: [
    { cd: 2.2, d: 14, j: 3, r: 1, tx: 'Un rayo que salta entre 3 enemigos.' },
    { cd: 2, d: 17, j: 4, r: 1, tx: 'Salta a 4 enemigos.' },
    { cd: 1.8, d: 20, j: 5, r: 1, tx: 'Salta a 5 enemigos y pega más.' },
    { cd: 1.6, d: 23, j: 6, r: 1, tx: 'Salta a 6 enemigos.' },
    { cd: 1.3, d: 27, j: 8, r: 1, tx: 'Salta a 8 enemigos, más seguido.' }],
    evo: { con: 'iman', n: 'Tormenta magnética', st: { cd: .9, d: 34, j: 12, r: 2 }, tx: 'Dos rayos a la vez que saltan a 12 enemigos.' } },
  engranes: { n: 'Engranes', ic: 'i_engranes', niv: [
    { n: 2, d: 8, r: 70, tx: 'Engranes que giran a tu alrededor.' },
    { n: 2, d: 10, r: 78, tx: 'Más daño y más alcance.' },
    { n: 3, d: 11, r: 82, tx: 'Un engrane más.' },
    { n: 3, d: 13, r: 88, tx: 'Más daño y más alcance.' },
    { n: 4, d: 15, r: 95, tx: 'Cuatro engranes.' }],
    evo: { con: 'blindaje', n: 'Sierra circular', st: { n: 6, d: 24, r: 112 }, tx: 'Seis sierras que lo cortan todo.' } },
  aceite: { n: 'Mancha de aceite', ic: 'i_aceite', niv: [
    { cd: 3, dps: 12, r: 42, n: 1, tx: 'Charcos de aceite que dañan y frenan.' },
    { cd: 2.8, dps: 15, r: 48, n: 1, tx: 'Charcos más grandes.' },
    { cd: 2.6, dps: 18, r: 52, n: 2, tx: 'Dos charcos a la vez.' },
    { cd: 2.3, dps: 22, r: 58, n: 2, tx: 'Más daño.' },
    { cd: 2, dps: 27, r: 66, n: 3, tx: 'Tres charcos a la vez.' }],
    evo: { con: 'ruedas', n: 'Derrame', st: { cd: .22, dps: 34, r: 48, n: 1, rastro: 1 }, tx: 'Vas dejando un río de aceite por donde pasas.' } },
  pulso: { n: 'Pulso', ic: 'i_pulso', niv: [
    { cd: 4, d: 16, r: 110, tx: 'Una onda que daña y empuja a tu alrededor.' },
    { cd: 3.6, d: 20, r: 125, tx: 'Más seguido y más grande.' },
    { cd: 3.2, d: 24, r: 140, tx: 'Más daño.' },
    { cd: 2.8, d: 28, r: 155, tx: 'Más seguido y más grande.' },
    { cd: 2.4, d: 34, r: 175, tx: 'La onda más fuerte.' }],
    evo: { con: 'turbo', n: 'Sobrecarga', st: { cd: 1.5, d: 48, r: 210 }, tx: 'Una onda enorme cada segundo y medio.' } }
};
const P = {
  blindaje: { n: 'Blindaje', ic: 'i_blindaje', tx: '+20 de vida máxima y recibes 1 menos de daño.' },
  ruedas: { n: 'Ruedas', ic: 'i_ruedas', tx: '+10 % de velocidad.' },
  iman: { n: 'Imán', ic: 'i_iman', tx: 'Recoges tuercas desde más lejos (+35 %).' },
  turbo: { n: 'Turbo', ic: 'i_turbo', tx: 'Las armas se recargan 8 % más rápido.' },
  potencia: { n: 'Potencia', ic: 'i_potencia', tx: '+12 % de daño.' },
  reparacion: { n: 'Reparación', ic: 'i_reparacion', tx: 'Recuperas 0.5 de vida por segundo.' }
};
const MAXN = 5, RANURAS = 4;
const E = {
  lata: { n: 'Lata oxidada', hp: 9, v: 52, dmg: 5, xp: 1, r: 14 },
  tornillo: { n: 'Tornillo loco', hp: 6, v: 98, dmg: 4, xp: 1, r: 10 },
  dron: { n: 'Dron', hp: 16, v: 78, dmg: 7, xp: 2, r: 14 },
  chatarra: { n: 'Montón de chatarra', hp: 75, v: 38, dmg: 14, xp: 5, r: 24 },
  aspiradora: { n: 'Aspiradora gigante', hp: 1800, v: 62, dmg: 18, xp: 0, r: 50, jefe: 1 },
  compactadora: { n: 'La Compactadora', hp: 5000, v: 42, dmg: 22, xp: 0, r: 58, jefe: 1 }
};

// ---------- estado ----------
let J = null, ultimo = 0, joy = null;
const teclas = new Set();
const sig = n => Math.floor(4 + n * 3.5 + n * n * .25);
let idn = 0;
function nueva() {
  J = { t: 0, pj: { x: 0, y: 0, vida: 100, max: 100, niv: 1, xp: 0, sig: sig(1), inv: 0, dir: 1, mov: 0, ix: 0, iy: 0 },
    armas: { tuercas: { n: 1, cd: .3, evo: false, ang: 0 } }, pas: {}, en: [], ba: [], eb: [], ge: [], ch: [], pk: [], fx: [], tx: [], pt: [], av: [],
    kills: 0, jefe: null, jefes: 0, cam: { x: 0, y: 0 }, sacude: 0, rojo: 0, pausa: false, fin: false, acc: 0, hordas: 0, pend: 0, cofres: 0, dano: 0 };
  if (PRUEBA && Q.get('t')) {
    J.t = +Q.get('t');
    ['chispa', 'engranes', 'pulso'].forEach(k => J.armas[k] = { n: 3, cd: 0, evo: false, ang: 0 });
    J.armas.tuercas.n = 4; J.pas.potencia = 2; J.pas.blindaje = 1; J.pj.niv = 14; J.pj.sig = sig(14); J.jefes = J.t >= JEFE2 ? 1 : J.t > JEFE1 + 5 ? 1 : 0; J.hordas = HORDAS.filter(h => h < J.t).length;
  }
}
const mod = () => ({ dmg: 1 + .12 * (J.pas.potencia || 0), cd: 1 - .08 * (J.pas.turbo || 0), vel: 1 + .1 * (J.pas.ruedas || 0), iman: 1 + .35 * (J.pas.iman || 0), arm: J.pas.blindaje || 0, reg: .5 * (J.pas.reparacion || 0) });
const st = k => { const a = J.armas[k]; return a.evo ? A[k].evo.st : A[k].niv[a.n - 1]; };
const d2 = (a, b) => (a.x - b.x) ** 2 + (a.y - b.y) ** 2;

// rejilla para buscar enemigos cercanos rápido
const CEL = 64, red = new Map();
const llave = (cx, cy) => (cx + 30000) * 60000 + (cy + 30000);
function rehacer() {
  red.clear();
  for (const e of J.en) { const k = llave(Math.floor(e.x / CEL), Math.floor(e.y / CEL)); let a = red.get(k); if (!a) red.set(k, a = []); a.push(e); }
}
function cerca(x, y, r, f) {
  const x0 = Math.floor((x - r - 60) / CEL), x1 = Math.floor((x + r + 60) / CEL), y0 = Math.floor((y - r - 60) / CEL), y1 = Math.floor((y + r + 60) / CEL);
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

// ---------- aparecer ----------
function radioFuera() { return Math.hypot(W, H) / ESC / 2 + 40; }
function crear(k, x, y) {
  const b = E[k], f = b.jefe ? 1 : 1 + J.t / 150;
  const e = { id: idn++, k, x, y, hp: b.hp * f, max: b.hp * f, v: b.v * (b.jefe ? 1 : 1 + Math.min(.35, J.t / 2400)), dmg: b.dmg * (b.jefe ? 1 : 1 + J.t / 600), xp: b.xp, r: b.r, golpe: 0, flash: 0, kx: 0, ky: 0, lento: 0, eng: -9, fase: 'anda', reloj: 3, tiro: 3, tgx: 0, tgy: 0, dx: 0, dy: 0 };
  J.en.push(e);
  return e;
}
function enAnillo(k, rad) { const a = Math.random() * Math.PI * 2; return crear(k, J.pj.x + Math.cos(a) * rad, J.pj.y + Math.sin(a) * rad); }
function elegir(t) {
  const r = Math.random();
  if (t > 240 && r < .12) return 'chatarra';
  if (t > 150 && r < .3) return 'dron';
  if (t > 60 && r < .5) return 'tornillo';
  return 'lata';
}
function aparecer(dt) {
  const t = J.t;
  let rate = Math.min(12, .9 + t / 45);
  if (J.jefe) rate *= .55;
  J.acc += rate * dt;
  while (J.acc >= 1) { J.acc--; if (J.en.length < 360) enAnillo(elegir(t), radioFuera()); }
  if (J.hordas < HORDAS.length && t >= HORDAS[J.hordas]) {
    J.hordas++; aviso('¡Horda de tornillos!');
    const n = 30, rad = radioFuera() * .8;
    for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; crear(i % 3 ? 'tornillo' : 'lata', J.pj.x + Math.cos(a) * rad, J.pj.y + Math.sin(a) * rad); }
  }
  if (J.jefes === 0 && t >= JEFE1) { J.jefes = 1; J.jefe = enAnillo('aspiradora', radioFuera()); aviso('¡Llegó la Aspiradora gigante!', 1); }
  if (J.jefes === 1 && t >= JEFE2) { J.jefes = 2; J.jefe = enAnillo('compactadora', radioFuera()); aviso('¡La Compactadora viene por ti!', 1); }
}

// ---------- daño ----------
function herir(e, d, kx = 0, ky = 0) {
  if (e.muerto) return;
  e.hp -= d; e.flash = .09; J.dano += d;
  if (!E[e.k].jefe) { e.kx += kx; e.ky += ky; }
  if (J.tx.length < 70) J.tx.push({ x: e.x + (Math.random() - .5) * 10, y: e.y - e.r - 4, v: Math.round(d), vida: .6 });
  if (e.hp <= 0) morir(e);
}
function morir(e) {
  e.muerto = true; J.kills++;
  const n = E[e.k].jefe ? 30 : 5;
  for (let i = 0; i < n && J.pt.length < 320; i++) { const a = Math.random() * 6.28, v = 40 + Math.random() * 120; J.pt.push({ x: e.x, y: e.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 40, vida: .5 + Math.random() * .4, c: ['#b5562a', '#9aa6b2', '#6e2e12', '#c3ccd5'][i % 4], s: 2 + Math.random() * 3 }); }
  if (E[e.k].jefe) {
    J.pk.push({ x: e.x, y: e.y, k: 'cofre' }); J.jefe = null; J.sacude = .5;
    aviso(`¡Derrotaste a ${E[e.k].n}!`);
    return;
  }
  if (e.xp) J.ge.push({ x: e.x, y: e.y, v: e.xp, k: e.xp >= 5 ? 'gema2' : e.xp >= 2 ? 'gema1' : 'gema0', at: false, vv: 0 });
  const r = Math.random();
  if (r < 1 / 90) J.pk.push({ x: e.x, y: e.y, k: 'aceite' });
  else if (r < 1 / 90 + 1 / 350) J.pk.push({ x: e.x, y: e.y, k: 'iman' });
  // muchas tuercas sueltas: se juntan en una grande
  if (J.ge.length > 450) { const a = J.ge.shift(), b = J.ge.shift(); J.ge.push({ x: b.x, y: b.y, v: a.v + b.v, k: 'gema2', at: false, vv: 0 }); }
}
function danar(d) {
  const p = J.pj;
  if (p.inv > 0 || J.fin) return;
  d = Math.max(1, d - mod().arm);
  p.vida -= d; p.inv = .5; J.rojo = .3; J.sacude = Math.max(J.sacude, .15);
  if (p.vida <= 0) { p.vida = 0; terminar(false); }
}

// ---------- armas ----------
function armas(dt, m) {
  const p = J.pj;
  for (const k in J.armas) {
    const a = J.armas[k], s = st(k);
    if (k === 'engranes') {
      a.ang += dt * (a.evo ? 4 : 3.2);
      for (let i = 0; i < s.n; i++) {
        const an = a.ang + i * Math.PI * 2 / s.n, x = p.x + Math.cos(an) * s.r, y = p.y + Math.sin(an) * s.r;
        cerca(x, y, a.evo ? 18 : 13, e => { if (J.t - e.eng > .45) { e.eng = J.t; herir(e, s.d * m.dmg, Math.cos(an) * 60, Math.sin(an) * 60); } });
      }
      continue;
    }
    a.cd -= dt;
    if (a.cd > 0) continue;
    if (k === 'tuercas') {
      const obj = masCercanos(p.x, p.y, s.n, 520);
      if (!obj.length) { a.cd = .1; continue; }
      for (let i = 0; i < s.n; i++) {
        const e = obj[i % obj.length], an = Math.atan2(e.y - p.y, e.x - p.x) + (i >= obj.length ? (Math.random() - .5) * .5 : 0);
        J.ba.push({ x: p.x, y: p.y - 10, vx: Math.cos(an) * 430, vy: Math.sin(an) * 430, d: s.d * m.dmg, p: s.p, vida: 1.3, rot: 0, hit: new Set() });
      }
    } else if (k === 'chispa') {
      let alguno = false;
      for (let rr = 0; rr < s.r; rr++) {
        const usados = new Set();
        let cur = masCercanos(p.x, p.y, 1, 280, usados)[0];
        if (!cur) break;
        alguno = true;
        const pts = [[p.x, p.y - 14]];
        for (let j = 0; j < s.j && cur; j++) {
          usados.add(cur); pts.push([cur.x, cur.y]);
          herir(cur, s.d * m.dmg);
          cur = masCercanos(cur.x, cur.y, 1, 160, usados)[0];
        }
        J.fx.push({ k: 'rayo', pts, vida: .22 });
      }
      if (!alguno) { a.cd = .15; continue; }
    } else if (k === 'aceite') {
      if (s.rastro) J.ch.push({ x: p.x, y: p.y + 8, r: s.r, dps: s.dps * m.dmg, vida: 2.6, tick: 0, t0: J.t });
      else {
        const obj = masCercanos(p.x, p.y, s.n * 3, 300);
        for (let i = 0; i < s.n; i++) {
          const e = obj.length ? obj[Math.floor(Math.random() * obj.length)] : null;
          const x = e ? e.x : p.x + (Math.random() - .5) * 200, y = e ? e.y : p.y + (Math.random() - .5) * 200;
          J.ch.push({ x, y, r: s.r, dps: s.dps * m.dmg, vida: 3, tick: 0, t0: J.t });
        }
      }
    } else if (k === 'pulso') {
      J.fx.push({ k: 'onda', x: p.x, y: p.y, r: s.r, vida: .4, max: .4 });
      cerca(p.x, p.y, s.r, e => { const an = Math.atan2(e.y - p.y, e.x - p.x); herir(e, s.d * m.dmg, Math.cos(an) * 220, Math.sin(an) * 220); });
    }
    a.cd = s.cd * m.cd;
  }
}

// ---------- jefes ----------
function jefe(e, dt) {
  const p = J.pj, an = Math.atan2(p.y - e.y, p.x - e.x);
  e.reloj -= dt;
  if (e.k === 'aspiradora') {
    if (e.fase === 'anda') {
      e.x += Math.cos(an) * e.v * dt; e.y += Math.sin(an) * e.v * dt;
      // succiona las tuercas sueltas cercanas
      for (const t of J.ge) if (!t.at && d2(t, e) < 200 * 200) { const a2 = Math.atan2(e.y - t.y, e.x - t.x); t.x += Math.cos(a2) * 50 * dt; t.y += Math.sin(a2) * 50 * dt; }
      if (e.reloj <= 0) { e.fase = 'apunta'; e.reloj = .8; e.dx = Math.cos(an); e.dy = Math.sin(an); }
    } else if (e.fase === 'apunta') {
      if (e.reloj <= 0) { e.fase = 'carga'; e.reloj = .65; }
    } else {
      e.x += e.dx * 440 * dt; e.y += e.dy * 440 * dt;
      if (e.reloj <= 0) { e.fase = 'anda'; e.reloj = 3.2; }
    }
  } else {
    e.x += Math.cos(an) * e.v * dt; e.y += Math.sin(an) * e.v * dt;
    e.tiro -= dt;
    if (e.tiro <= 0) {
      e.tiro = 3; const n = 12, d = Math.random();
      for (let i = 0; i < n; i++) { const a = (i + d) / n * Math.PI * 2; J.eb.push({ x: e.x, y: e.y - 20, vx: Math.cos(a) * 150, vy: Math.sin(a) * 150, d: 10, vida: 5, rot: 0 }); }
    }
    if (e.fase === 'anda' && e.reloj <= 0) { e.fase = 'golpe'; e.reloj = 1.1; e.tgx = p.x; e.tgy = p.y; }
    else if (e.fase === 'golpe' && e.reloj <= 0) {
      e.fase = 'anda'; e.reloj = 7; J.sacude = .4;
      J.fx.push({ k: 'onda', x: e.tgx, y: e.tgy, r: 120, vida: .35, max: .35, c: '#ffbe2e' });
      if ((p.x - e.tgx) ** 2 + (p.y - e.tgy) ** 2 < 120 * 120) danar(26);
    }
  }
}

// ---------- paso del juego ----------
function paso(dt) {
  J.t += dt;
  const m = mod(), p = J.pj;
  // movimiento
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
  }
  const l = Math.hypot(ix, iy); if (l > 1) { ix /= l; iy /= l; }
  const v = 150 * m.vel;
  p.x += ix * v * dt; p.y += iy * v * dt; p.mov = Math.min(1, l); p.ix = ix;
  if (Math.abs(ix) > .1) p.dir = ix < 0 ? -1 : 1;
  p.vida = Math.min(p.max, p.vida + m.reg * dt);
  if (p.inv > 0) p.inv -= dt;
  J.cam.x += (p.x - J.cam.x) * Math.min(1, dt * 9); J.cam.y += (p.y - J.cam.y) * Math.min(1, dt * 9);

  aparecer(dt);
  rehacer();
  armas(dt, m);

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
      if (e.k === 'dron') ox = Math.sin(J.t * 4 + e.id) * .7;
      e.x += (Math.cos(an) - Math.sin(an) * ox) * vv * dt + e.kx * dt;
      e.y += (Math.sin(an) + Math.cos(an) * ox) * vv * dt + e.ky * dt;
      e.kx *= Math.pow(.02, dt); e.ky *= Math.pow(.02, dt);
      // que no se encimen
      cerca(e.x, e.y, e.r * .6, o => { if (o === e || E[o.k].jefe) return; const dx = e.x - o.x, dy = e.y - o.y, dd = Math.hypot(dx, dy) || 1, push = (e.r + o.r - dd) * .5; if (push > 0) { e.x += dx / dd * push * .5; e.y += dy / dd * push * .5; } });
      // si se quedó muy lejos, reaparece delante
      if (d2(e, p) > lejos) { const a = Math.atan2(iy || Math.random() - .5, ix || Math.random() - .5) + (Math.random() - .5) * 1.4, rad = radioFuera(); e.x = p.x + Math.cos(a) * rad; e.y = p.y + Math.sin(a) * rad; }
    }
    const rr = e.r + 15;
    if (e.golpe <= 0 && d2(e, p) < rr * rr) { danar(e.dmg); e.golpe = .6; }
  }

  // tuercas lanzadas
  for (const b of J.ba) {
    b.x += b.vx * dt; b.y += b.vy * dt; b.vida -= dt; b.rot += dt * 14;
    if (b.p <= 0) continue;
    cerca(b.x, b.y, 7, e => { if (b.p <= 0 || b.hit.has(e)) return; b.hit.add(e); b.p--; herir(e, b.d, b.vx * .12, b.vy * .12); });
    if (b.p <= 0) b.vida = 0;
  }
  J.ba = J.ba.filter(b => b.vida > 0);
  // balas de los jefes
  for (const b of J.eb) {
    b.x += b.vx * dt; b.y += b.vy * dt; b.vida -= dt; b.rot += dt * 5;
    if ((b.x - p.x) ** 2 + (b.y - p.y) ** 2 < 18 * 18) { danar(b.d); b.vida = 0; }
  }
  J.eb = J.eb.filter(b => b.vida > 0);
  // charcos
  for (const c of J.ch) {
    c.vida -= dt; c.tick -= dt;
    if (c.tick <= 0) { c.tick = .25; cerca(c.x, c.y, c.r, e => { e.lento = .4; herir(e, c.dps * .25); }); }
  }
  J.ch = J.ch.filter(c => c.vida > 0);
  J.en = J.en.filter(e => !e.muerto);

  // tuercas para subir de nivel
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
      if (k.k === 'aceite') { p.vida = Math.min(p.max, p.vida + 30); flota('+30', '#9dff9d'); }
      else if (k.k === 'iman') { J.ge.forEach(t => t.at = true); flota('¡Imán!', '#ff8a94'); }
      else { J.cofres++; p.vida = Math.min(p.max, p.vida + 30); J.pend++; J.cofre = true; }
    }
  }
  J.pk = J.pk.filter(k => !k.ok);

  // efectos
  for (const f of J.fx) f.vida -= dt;
  J.fx = J.fx.filter(f => f.vida > 0);
  for (const t of J.tx) { t.vida -= dt; t.y -= 30 * dt; }
  J.tx = J.tx.filter(t => t.vida > 0);
  for (const q of J.pt) { q.vida -= dt; q.x += q.vx * dt; q.y += q.vy * dt; q.vy += 300 * dt; }
  J.pt = J.pt.filter(q => q.vida > 0);
  if (J.sacude > 0) J.sacude -= dt;
  if (J.rojo > 0) J.rojo -= dt;

  if (J.pend > 0 && !J.fin) abrirMejora();
  if (J.t >= DURA && !J.fin) terminar(true);
}
function ganar(v) {
  const p = J.pj; p.xp += v;
  while (p.xp >= p.sig) { p.xp -= p.sig; p.niv++; p.sig = sig(p.niv); J.pend++; }
}
function flota(tx, c) { J.tx.push({ x: J.pj.x, y: J.pj.y - 40, v: tx, vida: .9, c }); }

// ---------- subir de nivel ----------
function opciones() {
  const L = [], evos = [];
  const na = Object.keys(J.armas).length, np = Object.keys(J.pas).length;
  for (const k in J.armas) {
    const a = J.armas[k];
    if (a.evo) continue;
    if (a.n < MAXN) L.push({ k, t: 'arma' });
    else if (J.pas[A[k].evo.con]) evos.push({ k, t: 'evo' });
  }
  if (na < RANURAS) for (const k in A) if (!J.armas[k]) L.push({ k, t: 'arma' });
  for (const k in P) { const n = J.pas[k] || 0; if (n < MAXN && (n > 0 || np < RANURAS)) L.push({ k, t: 'pas' }); }
  for (let i = L.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [L[i], L[j]] = [L[j], L[i]]; }
  let r = [...evos, ...L].slice(0, 3);
  if (J.cofre) r = evos.length ? [evos[0]] : r;
  if (!r.length) r = [{ t: 'cura' }];
  return r;
}
function tarjeta(o) {
  if (o.t === 'cura') return { ic: 'aceite', n: 'Lata de aceite', et: 'Extra', tx: 'Recupera 40 de vida.' };
  if (o.t === 'evo') { const a = A[o.k]; return { ic: a.ic, n: a.evo.n, et: '¡Evolución!', tx: `${a.n} + ${P[a.evo.con].n}: ${a.evo.tx}`, evo: 1 }; }
  if (o.t === 'arma') { const a = A[o.k], cur = J.armas[o.k]; const n = cur ? cur.n + 1 : 1; return { ic: a.ic, n: a.n, et: cur ? `Nivel ${n}` : 'Nueva arma', tx: a.niv[n - 1].tx }; }
  const p = P[o.k], n = (J.pas[o.k] || 0) + 1;
  return { ic: p.ic, n: p.n, et: n === 1 ? 'Nueva mejora' : `Nivel ${n}`, tx: p.tx };
}
function aplicar(o) {
  if (o.t === 'cura') J.pj.vida = Math.min(J.pj.max, J.pj.vida + 40);
  else if (o.t === 'evo') { J.armas[o.k].evo = true; aviso(`¡${A[o.k].evo.n}!`); }
  else if (o.t === 'arma') { if (J.armas[o.k]) J.armas[o.k].n++; else J.armas[o.k] = { n: 1, cd: 0, evo: false, ang: 0 }; }
  else { J.pas[o.k] = (J.pas[o.k] || 0) + 1; if (o.k === 'blindaje') { J.pj.max += 20; J.pj.vida += 20; } }
  pintarArmas();
}
let ops = [];
function abrirMejora() {
  J.pausa = true;
  ops = opciones();
  const cofre = J.cofre;
  $('#mTit').textContent = cofre ? '¡Abriste un cofre!' : `¡Nivel ${J.pj.niv - J.pend + 1}!`;
  $('#mSub').textContent = cofre ? (ops[0].t === 'evo' ? 'Tu arma evolucionó.' : 'Elige una mejora. Recuperaste 30 de vida.') : 'Elige una mejora';
  $('#ops').innerHTML = ops.map((o, i) => { const c = tarjeta(o); return `<button class="op${c.evo ? ' evo' : ''}" data-op="${i}"><span class="ic">${SP.icono(c.ic)}</span><span class="tx"><small>${c.et}</small><b>${c.n}</b><span>${c.tx}</span></span><kbd>${i + 1}</kbd></button>`; }).join('');
  $('#mejora').hidden = false;
  setTimeout(() => { const b = $('#ops button'); if (b) b.focus(); }, 50);
  if (PRUEBA && !Q.has('manual')) setTimeout(() => elegirOp(0), 200);
}
function elegirOp(i) {
  if ($('#mejora').hidden || !ops[i]) return;
  aplicar(ops[i]);
  J.pend--; if (J.cofre) { J.cofre = false; }
  $('#mejora').hidden = true;
  if (J.pend > 0) abrirMejora(); else { J.pausa = false; ultimo = performance.now(); }
}
$('#ops').addEventListener('click', e => { const b = e.target.closest('[data-op]'); if (b) elegirOp(+b.dataset.op); });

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
  x.globalAlpha = .22; x.fillStyle = "#0d1116"; x.beginPath(); x.ellipse(70, 180, 34, 16, .3, 0, 7); x.fill(); x.beginPath(); x.ellipse(200, 60, 18, 9, -.4, 0, 7); x.fill();
  x.globalAlpha = .12; x.fillStyle = "#b5562a"; x.beginPath(); x.ellipse(170, 200, 14, 8, 0, 0, 7); x.fill(); x.beginPath(); x.ellipse(40, 50, 9, 6, 0, 0, 7); x.fill();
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
  const s = ESC, sh = J.sacude > 0 ? J.sacude * 14 : 0;
  const ox = W / 2 - J.cam.x * s + (Math.random() - .5) * sh, oy = H / 2 - J.cam.y * s + (Math.random() - .5) * sh;
  g.setTransform(DPR * s, 0, 0, DPR * s, DPR * ox, DPR * oy);
  const vx0 = J.cam.x - W / 2 / s - 60, vy0 = J.cam.y - H / 2 / s - 60, vx1 = J.cam.x + W / 2 / s + 60, vy1 = J.cam.y + H / 2 / s + 60;
  if (!piso) hacerPiso();
  g.fillStyle = piso; g.fillRect(vx0, vy0, vx1 - vx0, vy1 - vy0);
  // adornos del piso
  const T = 230;
  for (let i = Math.floor(vx0 / T); i <= Math.floor(vx1 / T); i++) for (let j = Math.floor(vy0 / T); j <= Math.floor(vy1 / T); j++) {
    const h = hash(i, j); if (h > .3) continue;
    const x = i * T + hash(j, i) * T * .8, y = j * T + hash(i + 7, j - 3) * T * .8, k = h < .1 ? 'llanta' : h < .2 ? 'caja' : 'tubo';
    sombra(x, y + 16, 30); spr(k, x, y, { a: .85, rot: (hash(i * 3, j) - .5) * .6 });
  }
  // charcos
  for (const c of J.ch) {
    const a = Math.min(1, c.vida * 2, (J.t - c.t0) * 6);
    g.globalAlpha = .8 * a; g.fillStyle = '#0b0e13'; g.beginPath(); g.ellipse(c.x, c.y, c.r, c.r * .6, 0, 0, 7); g.fill();
    g.globalAlpha = .35 * a; g.fillStyle = '#5a4bff'; g.beginPath(); g.ellipse(c.x - c.r * .25, c.y - c.r * .15, c.r * .35, c.r * .12, -.2, 0, 7); g.fill();
    g.fillStyle = '#3fcf7a'; g.beginPath(); g.ellipse(c.x + c.r * .2, c.y + c.r * .1, c.r * .2, c.r * .07, .3, 0, 7); g.fill();
    g.globalAlpha = 1;
  }
  // avisos de los jefes
  for (const e of J.en) {
    if (e.k === 'aspiradora' && e.fase === 'apunta') {
      g.strokeStyle = 'rgba(255,77,94,.6)'; g.lineWidth = e.r * 1.6; g.lineCap = 'round'; g.globalAlpha = .25 + .25 * Math.sin(J.t * 30);
      g.beginPath(); g.moveTo(e.x, e.y); g.lineTo(e.x + e.dx * 290, e.y + e.dy * 290); g.stroke(); g.globalAlpha = 1;
    }
    if (e.k === 'compactadora' && e.fase === 'golpe') {
      const k = 1 - e.reloj / 1.1;
      g.fillStyle = 'rgba(255,190,46,.18)'; g.strokeStyle = '#ffbe2e'; g.lineWidth = 3;
      g.beginPath(); g.ellipse(e.tgx, e.tgy, 120, 72, 0, 0, 7); g.fill(); g.stroke();
      g.fillStyle = 'rgba(255,77,94,.3)'; g.beginPath(); g.ellipse(e.tgx, e.tgy, 120 * k, 72 * k, 0, 0, 7); g.fill();
    }
  }
  // cosas para recoger
  for (const t of J.ge) spr(t.k, t.x, t.y, { rot: (t.x + t.y) * .05 });
  for (const k of J.pk) { const b = Math.sin(J.t * 4 + k.x) * 3; sombra(k.x, k.y + 12, 12); if (k.k === 'cofre') { g.fillStyle = 'rgba(255,210,63,.25)'; g.beginPath(); g.arc(k.x, k.y, 30 + Math.sin(J.t * 5) * 4, 0, 7); g.fill(); } spr(k.k, k.x, k.y - 6 + b); }
  // sombras y figuras, de atrás hacia adelante (2.5D)
  const lista = J.en.slice(); lista.push({ pj: 1, y: J.pj.y });
  lista.sort((a, b) => a.y - b.y);
  const p = J.pj;
  for (const e of lista) {
    if (e.pj) {
      sombra(p.x, p.y + 20, 20);
      const bob = p.mov ? Math.abs(Math.sin(J.t * 12)) * 3 : Math.sin(J.t * 3) * 1;
      if (!(p.inv > 0 && Math.floor(J.t * 20) % 2)) spr('robot', p.x, p.y - bob, { rot: p.ix * .12 });
      // vida bajo el robot
      g.fillStyle = '#0b0f14'; g.fillRect(p.x - 20, p.y + 28, 40, 5);
      g.fillStyle = p.vida / p.max < .3 ? '#ff6b5b' : '#5fd39a'; g.fillRect(p.x - 19, p.y + 29, 38 * p.vida / p.max, 3);
      continue;
    }
    const b = E[e.k], sz = S[e.k];
    sombra(e.x, e.y + (sz ? sz.h * .38 : e.r), e.r * (b.jefe ? 1.1 : 1.05));
    const vuela = e.k === 'dron' ? -10 + Math.sin(J.t * 6 + e.id) * 3 : 0;
    const ey = 1 + Math.sin(J.t * 10 + e.id) * (b.jefe ? .02 : .06);
    spr(e.k, e.x, e.y + vuela, { ey, fx: J.pj.x < e.x, blanco: e.flash > 0, rot: e.k === 'aspiradora' && e.fase === 'carga' ? Math.sin(J.t * 40) * .08 : 0 });
  }
  // engranes
  if (J.armas.engranes) {
    const a = J.armas.engranes, s2 = st('engranes');
    for (let i = 0; i < s2.n; i++) { const an = a.ang + i * Math.PI * 2 / s2.n; spr(a.evo ? 'sierra' : 'engrane', p.x + Math.cos(an) * s2.r, p.y + Math.sin(an) * s2.r * .85 - 8, { rot: J.t * 8 }); }
  }
  for (const b of J.ba) spr('tuerca', b.x, b.y, { rot: b.rot });
  for (const b of J.eb) spr('bala', b.x, b.y, { rot: b.rot });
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
    }
  }
  for (const q of J.pt) { g.globalAlpha = Math.min(1, q.vida * 2); g.fillStyle = q.c; g.fillRect(q.x - q.s / 2, q.y - q.s / 2, q.s, q.s); }
  g.globalAlpha = 1;
  g.font = '800 13px Nunito, system-ui, sans-serif'; g.textAlign = 'center'; g.lineWidth = 3; g.strokeStyle = '#0b0f14';
  for (const t of J.tx) { g.globalAlpha = Math.min(1, t.vida * 3); g.fillStyle = t.c || '#fff'; g.strokeText(t.v, t.x, t.y); g.fillText(t.v, t.x, t.y); }
  g.globalAlpha = 1;
  // pantalla: palanca y golpe
  g.setTransform(DPR, 0, 0, DPR, 0, 0);
  if (joy && !J.pausa) {
    const jx = joy.x - joy.x0, jy = joy.y - joy.y0, l = Math.hypot(jx, jy), k = l > 50 ? 50 / l : 1;
    g.fillStyle = 'rgba(255,255,255,.08)'; g.strokeStyle = 'rgba(255,255,255,.25)'; g.lineWidth = 2;
    g.beginPath(); g.arc(joy.x0, joy.y0, 52, 0, 7); g.fill(); g.stroke();
    g.fillStyle = 'rgba(255,176,46,.7)'; g.beginPath(); g.arc(joy.x0 + jx * k, joy.y0 + jy * k, 22, 0, 7); g.fill();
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
  const jb = $('#jefeBar');
  if (J.jefe) { jb.hidden = false; $('#jefeN').textContent = E[J.jefe.k].n; $('#jefeV').style.width = (100 * Math.max(0, J.jefe.hp) / J.jefe.max) + '%'; }
  else jb.hidden = true;
}
function pintarArmas() {
  const L = [...Object.keys(J.armas).map(k => ({ ic: A[k].ic, n: J.armas[k].evo ? '★' : J.armas[k].n, evo: J.armas[k].evo, t: J.armas[k].evo ? A[k].evo.n : A[k].n })),
    ...Object.keys(J.pas).map(k => ({ ic: P[k].ic, n: J.pas[k], t: P[k].n, pas: 1 }))];
  $('#armasHud').innerHTML = L.map(z => `<span class="slot${z.evo ? ' evo' : ''}${z.pas ? ' pas' : ''}" title="${z.t}">${SP.icono(z.ic)}<b>${z.n}</b></span>`).join('');
}
let avisoT = 0;
function aviso(tx, jefe) {
  const a = $('#aviso'); a.textContent = tx; a.className = 'on' + (jefe ? ' jefe' : '');
  clearTimeout(avisoT); avisoT = setTimeout(() => a.className = '', 2600);
}

// ---------- partidas y récords ----------
const RK = 'chatarreria-records';
const records = () => { try { return JSON.parse(localStorage.getItem(RK)) || []; } catch (e) { return []; } };
function guardar(r) { const L = records(); L.push(r); L.sort((a, b) => b.t - a.t || b.kills - a.kills); localStorage.setItem(RK, JSON.stringify(L.slice(0, 10))); return L.indexOf(r); }
function pintarRecords() {
  const L = records();
  $('#records').innerHTML = L.length ? `<ol>${L.map(r => `<li><b>${reloj(r.t)}</b>${r.gano ? ' 🏆' : ''} <span>Nv ${r.niv} · ⚙ ${r.kills}</span><small>${new Date(r.fecha).toLocaleDateString('es-MX', { day: 'numeric', month: 'short' })}</small></li>`).join('')}</ol>` : '<p class="mute">Todavía no hay partidas. ¡Aguanta lo más que puedas!</p>';
}
function empezar() {
  nueva(); pintarArmas(); hud();
  ['#menu', '#fin', '#pausa', '#mejora'].forEach(s => $(s).hidden = true);
  $('#hud').hidden = false;
  ultimo = performance.now();
  aviso('¡Sobrevive 15 minutos!');
}
function terminar(gano) {
  J.fin = true; J.pausa = true;
  const r = { t: Math.min(DURA, J.t), niv: J.pj.niv, kills: J.kills, gano, fecha: Date.now() };
  const pos = guardar(r);
  $('#fTit').textContent = gano ? '¡Sobreviviste a la chatarrería!' : 'Tu robot quedó hecho chatarra';
  $('#fDatos').innerHTML = `<div><b>${reloj(r.t)}</b><small>tiempo</small></div><div><b>${r.niv}</b><small>nivel</small></div><div><b>${r.kills}</b><small>chatarra</small></div><div><b>${Math.round(J.dano / 1000)}k</b><small>daño</small></div>`;
  $('#fPos').textContent = pos === 0 ? '¡Nuevo récord!' : pos > 0 && pos < 10 ? `Lugar ${pos + 1} de tus mejores partidas` : '';
  $('#fArmas').innerHTML = $('#armasHud').innerHTML;
  setTimeout(() => { $('#fin').hidden = false; $('#hud').hidden = true; }, gano ? 300 : 900);
}
function pausar(si) {
  if (!J || J.fin || !$('#mejora').hidden) return;
  J.pausa = si; $('#pausa').hidden = !si;
  if (si) $('#pArmas').innerHTML = $('#armasHud').innerHTML;
  ultimo = performance.now();
}
function menu() {
  J = null; ['#fin', '#pausa', '#mejora', '#hud'].forEach(s => $(s).hidden = true);
  $('#menu').hidden = false; pintarRecords();
}

// ---------- controles ----------
addEventListener('keydown', e => {
  const k = e.key.toLowerCase();
  if (!$('#mejora').hidden && /^[1-4]$/.test(k)) { elegirOp(+k - 1); return; }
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
$('#bSalir').onclick = () => { if (J && !J.fin) terminar(false); };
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
pintarRecords();
SP.listo().then(() => {
  requestAnimationFrame(ciclo);
  if (!PRUEBA) return;
  empezar();
  // ?prueba&sim=N: simula N segundos de golpe (para revisar sin esperar)
  const n = +(Q.get('sim') || 0) * 60;
  for (let i = 0; i < n && !J.fin; i++) { if (!$('#mejora').hidden) { if (Q.has('manual')) break; elegirOp(0); } paso(1 / 60); }
  if (n) { hud(); document.title = `sim t=${J.t.toFixed(0)} niv=${J.pj.niv} kills=${J.kills} vida=${J.pj.vida.toFixed(0)} en=${J.en.length} fin=${J.fin}`; }
});
if (PRUEBA) addEventListener('error', e => { document.title = 'ERROR ' + e.message; });
window.CHA = { get J() { return J; }, empezar, opciones };
})();
