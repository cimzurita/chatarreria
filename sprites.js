// Chatarrería: dibujos propios en SVG, con el mismo volumen (2.5D) que Tuercas.
// Cada dibujo se convierte una vez en imagen (canvas) para pintarlo rápido en el juego.
(function (root) {
'use strict';
const LUZ = '<defs><linearGradient id="chL" x1="0" y1="0" x2=".35" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset=".42" stop-color="#fff" stop-opacity="0"/><stop offset=".58" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".38"/></linearGradient></defs>';
const vol = s => s + `<g>${s.replace(/fill="(?!none)[^"]*"/g, 'fill="url(#chL)"').replace(/stroke="[^"]*"/g, 'stroke="none"')}</g>`;
const oscuro = (h, k = .35) => { const n = parseInt(h.slice(1), 16), f = c => Math.round(c * (1 - k)); return '#' + [f(n >> 16), f((n >> 8) & 255), f(n & 255)].map(x => x.toString(16).padStart(2, '0')).join(''); };

const CAB = '#3fa7ff', TOR = '#ff5a5a', BRA = '#3fcf7a', RUE = '#ffbe2e', UNI = '#b06bff', OX = '#b5562a', OXD = '#6e2e12';
const ojos = (y = 50, c = '#ffe36a') => `<path d="M30 ${y - 10} l14 6 M70 ${y - 10} l-14 6" stroke="#1b2330" stroke-width="5" stroke-linecap="round"/><circle cx="38" cy="${y}" r="6" fill="${c}"/><circle cx="62" cy="${y}" r="6" fill="${c}"/><circle cx="38" cy="${y}" r="2.5" fill="#1b2330"/><circle cx="62" cy="${y}" r="2.5" fill="#1b2330"/>`;
const engrane = (c, n = 8, r = 30) => { const d = oscuro(c); return `<g transform="translate(50 50)">${[...Array(n)].map((_, k) => `<rect x="-7" y="${-r - 12}" width="14" height="16" rx="3" fill="${c}" stroke="${d}" stroke-width="3" transform="rotate(${k * 360 / n})"/>`).join('')}<circle r="${r}" fill="${c}" stroke="${d}" stroke-width="4"/><circle r="${r * .4}" fill="#1b2330"/></g>`; };
const tuerca = (c, hueco = '#1b2330') => { const d = oscuro(c); return `<path d="M50 8 L86 29 V71 L50 92 L14 71 V29 Z" fill="${c}" stroke="${d}" stroke-width="6" stroke-linejoin="round"/><circle cx="50" cy="50" r="17" fill="${hueco}" stroke="${d}" stroke-width="4"/>`; };

// [ancho, alto del viewBox, dibujo]
const DIB = {
  robot: [128, 136, `
    <rect x="10" y="56" width="18" height="36" rx="8" fill="${BRA}" stroke="${oscuro(BRA)}" stroke-width="3"/><rect x="100" y="56" width="18" height="36" rx="8" fill="${BRA}" stroke="${oscuro(BRA)}" stroke-width="3"/>
    <path d="M12 94 l-3 9 M26 94 l3 9 M102 94 l-3 9 M116 94 l3 9" stroke="${oscuro(BRA)}" stroke-width="3.5" stroke-linecap="round"/>
    <rect x="38" y="100" width="52" height="8" rx="3" fill="${oscuro(RUE)}"/>${[48, 80].map(x => `<circle cx="${x}" cy="118" r="14" fill="#2a2f38" stroke="${oscuro(RUE)}" stroke-width="3"/><circle cx="${x}" cy="118" r="7" fill="${RUE}"/>`).join('')}
    <rect x="28" y="52" width="72" height="46" rx="12" fill="${TOR}" stroke="${oscuro(TOR)}" stroke-width="3"/><rect x="44" y="60" width="40" height="20" rx="5" fill="#1b2330"/><path d="M64 76 c-6-4-9-7-6-10 c2-2 5-1 6 1 c1-2 4-3 6-1 c3 3 0 6-6 10z" fill="#ff7a8a"/>
    <circle cx="50" cy="88" r="3" fill="#ffe36a"/><circle cx="64" cy="88" r="3" fill="#7ff3ff"/><circle cx="78" cy="88" r="3" fill="#9dff9d"/>
    <line x1="64" y1="2" x2="64" y2="12" stroke="${oscuro(CAB)}" stroke-width="3"/><circle cx="64" cy="4" r="4" fill="#ffe36a"/><rect x="38" y="12" width="52" height="36" rx="10" fill="${CAB}" stroke="${oscuro(CAB)}" stroke-width="3"/>
    <rect x="46" y="20" width="36" height="16" rx="7" fill="#1b2330"/><circle cx="56" cy="28" r="4.5" fill="#7ff3ff"/><circle cx="72" cy="28" r="4.5" fill="#7ff3ff"/><rect x="56" y="40" width="16" height="4" rx="2" fill="${oscuro(CAB)}"/>`],
  lata: [100, 100, `<rect x="22" y="20" width="56" height="70" rx="10" fill="${OX}" stroke="${OXD}" stroke-width="4"/><rect x="22" y="32" width="56" height="7" fill="#8f3f1b"/><rect x="22" y="72" width="56" height="7" fill="#8f3f1b"/>
    <ellipse cx="50" cy="20" rx="28" ry="7" fill="#d47a45" stroke="${OXD}" stroke-width="4"/>${ojos(52)}<path d="M38 66 l6-4 6 4 6-4 6 4" stroke="#1b2330" stroke-width="3.5" fill="none" stroke-linejoin="round"/>
    <circle cx="70" cy="44" r="4" fill="${OXD}"/><circle cx="30" cy="80" r="3" fill="${OXD}"/>`],
  tornillo: [100, 100, `<rect x="40" y="46" width="20" height="46" rx="4" fill="#9aa6b2" stroke="#4d5763" stroke-width="4"/><path d="M40 56 l20 6 M40 66 l20 6 M40 76 l20 6" stroke="#4d5763" stroke-width="3.5"/>
    <path d="M20 22 h60 l6 12 -6 12 h-60 l-6-12z" fill="#c3ccd5" stroke="#4d5763" stroke-width="4" stroke-linejoin="round"/><path d="M50 22 v24" stroke="#4d5763" stroke-width="5"/>
    <circle cx="36" cy="34" r="5" fill="#ff5a5a"/><circle cx="64" cy="34" r="5" fill="#ff5a5a"/>`],
  dron: [110, 100, `<path d="M20 30 L44 48 M90 30 L66 48" stroke="#4d5763" stroke-width="6" stroke-linecap="round"/>
    <ellipse cx="20" cy="26" rx="18" ry="5" fill="#c3ccd5" stroke="#4d5763" stroke-width="3" opacity=".9"/><ellipse cx="90" cy="26" rx="18" ry="5" fill="#c3ccd5" stroke="#4d5763" stroke-width="3" opacity=".9"/>
    <ellipse cx="55" cy="56" rx="30" ry="22" fill="#5b6b7d" stroke="#2e3946" stroke-width="4"/><circle cx="55" cy="56" r="11" fill="#1b2330"/><circle cx="55" cy="56" r="6" fill="#ff4d5e"/>
    <path d="M38 76 l-6 10 M72 76 l6 10" stroke="#2e3946" stroke-width="4" stroke-linecap="round"/>`],
  chatarra: [100, 100, `<path d="M14 70 L10 44 L26 24 L46 30 L60 12 L82 24 L90 48 L86 74 L64 90 L34 88 Z" fill="#7c6f63" stroke="#3b332c" stroke-width="5" stroke-linejoin="round"/>
    <path d="M26 24 l-8-12 M60 12 l4-10 M90 48 l10-4 M10 44 l-9-4" stroke="#9aa6b2" stroke-width="5" stroke-linecap="round"/>
    <rect x="22" y="50" width="22" height="16" rx="3" fill="${OX}" transform="rotate(-12 33 58)"/><circle cx="72" cy="68" r="9" fill="#2a2f38" stroke="#3b332c" stroke-width="3"/>
    <circle cx="56" cy="46" r="14" fill="#1b2330"/><circle cx="56" cy="46" r="8" fill="#ff4d5e"/><circle cx="53" cy="43" r="2.5" fill="#fff"/><path d="M40 30 l26 6" stroke="#1b2330" stroke-width="5" stroke-linecap="round"/>`],
  aspiradora: [120, 110, `<path d="M84 40 q30 -10 26 30 q-2 22 -20 26" fill="none" stroke="#4d5763" stroke-width="10" stroke-linecap="round"/><rect x="76" y="88" width="34" height="14" rx="5" fill="#2e3946"/>
    <rect x="10" y="22" width="80" height="74" rx="22" fill="#7a5cff" stroke="#3b2a8f" stroke-width="5"/><rect x="18" y="80" width="64" height="12" rx="6" fill="#3b2a8f"/>
    <rect x="22" y="34" width="56" height="24" rx="12" fill="#1b2330"/><path d="M28 40 l16 6 M72 40 l-16 6" stroke="#ff4d5e" stroke-width="5" stroke-linecap="round"/><circle cx="38" cy="50" r="5" fill="#ff4d5e"/><circle cx="62" cy="50" r="5" fill="#ff4d5e"/>
    <circle cx="30" cy="70" r="5" fill="#ffe36a"/><circle cx="46" cy="70" r="5" fill="#7ff3ff"/><rect x="56" y="66" width="20" height="8" rx="4" fill="#3b2a8f"/>
    ${[26, 74].map(x => `<circle cx="${x}" cy="98" r="9" fill="#2a2f38" stroke="#3b2a8f" stroke-width="3"/>`).join('')}`],
  compactadora: [130, 120, `<rect x="8" y="10" width="114" height="22" rx="6" fill="#ffbe2e" stroke="#6b4a00" stroke-width="5"/>${[0, 1, 2, 3, 4].map(i => `<path d="M${16 + i * 22} 30 l12 -18 h8 l-12 18z" fill="#1b2330"/>`).join('')}
    <rect x="22" y="32" width="12" height="26" fill="#9aa6b2" stroke="#4d5763" stroke-width="3"/><rect x="96" y="32" width="12" height="26" fill="#9aa6b2" stroke="#4d5763" stroke-width="3"/>
    <rect x="12" y="54" width="106" height="56" rx="10" fill="#e0a21f" stroke="#6b4a00" stroke-width="5"/><rect x="24" y="64" width="82" height="22" rx="6" fill="#1b2330"/>
    <path d="M30 68 l20 8 M100 68 l-20 8" stroke="#ff4d5e" stroke-width="5" stroke-linecap="round"/><circle cx="46" cy="79" r="5" fill="#ff4d5e"/><circle cx="84" cy="79" r="5" fill="#ff4d5e"/>
    <path d="M28 96 h74" stroke="#6b4a00" stroke-width="6" stroke-dasharray="8 6"/>`],
  engrane: [100, 100, engrane('#c3ccd5', 8, 28)],
  sierra: [100, 100, `<g transform="translate(50 50)">${[...Array(12)].map((_, k) => `<path d="M-8 -36 L0 -48 L8 -36z" fill="#e8eef3" stroke="#4d5763" stroke-width="2" transform="rotate(${k * 30})"/>`).join('')}<circle r="36" fill="#c3ccd5" stroke="#4d5763" stroke-width="4"/><circle r="12" fill="#ffbe2e" stroke="#6b4a00" stroke-width="3"/></g>`],
  tuerca: [100, 100, tuerca('#d7dee5')],
  gema0: [100, 100, tuerca('#3fa7ff', '#0d2a44')],
  gema1: [100, 100, tuerca('#3fcf7a', '#0d3a22')],
  gema2: [100, 100, tuerca('#b06bff', '#2b1247')],
  bala: [100, 100, `<path d="M30 20 L70 16 L82 50 L66 84 L28 78 L18 46 Z" fill="${OX}" stroke="${OXD}" stroke-width="6" stroke-linejoin="round"/><circle cx="48" cy="46" r="8" fill="${OXD}"/>`],
  aceite: [100, 100, `<path d="M22 44 h40 l8 8 v32 a4 4 0 0 1-4 4 h-44 a4 4 0 0 1-4-4 v-36 a4 4 0 0 1 4-4z" fill="${RUE}" stroke="#6b4a00" stroke-width="4"/>
    <path d="M62 50 l22-16 4 5-20 18z" fill="#6b4a00"/><rect x="30" y="34" width="18" height="10" rx="3" fill="#6b4a00"/><path d="M40 58 v18 M31 67 h18" stroke="#ff5a5a" stroke-width="6" stroke-linecap="round"/>`],
  iman: [100, 100, `<path d="M22 20 h18 v34 a10 10 0 0 0 20 0 v-34 h18 v34 a28 28 0 0 1-56 0z" fill="#e8505b" stroke="#8f1f28" stroke-width="4"/><rect x="22" y="20" width="18" height="12" fill="#e9eef3"/><rect x="60" y="20" width="18" height="12" fill="#e9eef3"/>
    <path d="M14 12 l6 4 M86 12 l-6 4 M50 96 v-8" stroke="#ffd23f" stroke-width="4" stroke-linecap="round"/>`],
  cofre: [110, 100, `<rect x="10" y="38" width="90" height="54" rx="6" fill="#8a5a2b" stroke="#3e260f" stroke-width="5"/><path d="M10 38 q45 -36 90 0z" fill="#a8703a" stroke="#3e260f" stroke-width="5"/>
    <rect x="10" y="50" width="90" height="8" fill="#ffd23f"/><rect x="46" y="44" width="18" height="22" rx="3" fill="#ffd23f" stroke="#6b4a00" stroke-width="3"/><circle cx="55" cy="55" r="3" fill="#3e260f"/>`],
  // adornos del piso (no estorban)
  llanta: [100, 100, `<ellipse cx="50" cy="56" rx="40" ry="26" fill="#22272e" stroke="#0f1216" stroke-width="5"/><ellipse cx="50" cy="52" rx="18" ry="11" fill="#141a22"/><path d="M18 52 q32 -22 64 0" stroke="#3a414b" stroke-width="4" fill="none"/>`],
  tubo: [120, 60, `<rect x="8" y="16" width="100" height="28" rx="6" fill="#6e7b88" stroke="#323a44" stroke-width="4"/><ellipse cx="108" cy="30" rx="8" ry="14" fill="#1b2330" stroke="#323a44" stroke-width="4"/><rect x="40" y="14" width="10" height="32" fill="${OX}" opacity=".8"/>`],
  caja: [100, 100, `<rect x="16" y="24" width="68" height="62" rx="4" fill="#5e4a36" stroke="#2c2218" stroke-width="5"/><path d="M16 24 l68 62 M84 24 l-68 62" stroke="#2c2218" stroke-width="5"/><rect x="16" y="24" width="68" height="62" rx="4" fill="none" stroke="#7a6248" stroke-width="2"/>`],
  // iconos de las mejoras
  i_tuercas: [100, 100, tuerca('#d7dee5')],
  i_chispa: [100, 100, `<path d="M58 8 L26 56 h22 l-8 36 36-52 h-22z" fill="#ffd23f" stroke="#8a6d00" stroke-width="4" stroke-linejoin="round"/><path d="M16 30 l8 4 M84 64 l-8-3 M14 72 l9-3 M86 24 l-9 5" stroke="#fff" stroke-width="4" stroke-linecap="round"/>`],
  i_engranes: [100, 100, engrane(UNI)],
  i_aceite: [100, 100, `<ellipse cx="50" cy="70" rx="40" ry="18" fill="#1b2330" stroke="#000" stroke-width="3"/><ellipse cx="40" cy="64" rx="14" ry="5" fill="#5a4bff" opacity=".7"/><path d="M50 10 q20 26 0 44 q-20 -18 0 -44z" fill="#2a2f38" stroke="#000" stroke-width="3"/><ellipse cx="45" cy="34" rx="4" ry="7" fill="#7ff3ff" opacity=".7"/>`],
  i_pulso: [100, 100, `<circle cx="50" cy="50" r="40" fill="none" stroke="#7ff3ff" stroke-width="6" opacity=".5"/><circle cx="50" cy="50" r="27" fill="none" stroke="#7ff3ff" stroke-width="7" opacity=".8"/><circle cx="50" cy="50" r="13" fill="#3fa7ff" stroke="#0d2a44" stroke-width="4"/>`],
  i_blindaje: [100, 100, `<path d="M50 8 L86 22 V50 Q86 80 50 94 Q14 80 14 50 V22 Z" fill="#8fe3ff" stroke="#2b6f8a" stroke-width="5"/><path d="M50 22 V80 M28 44 H72" stroke="#2b6f8a" stroke-width="5"/>`],
  i_ruedas: [100, 100, `<circle cx="50" cy="50" r="40" fill="#2a2f38" stroke="${oscuro(RUE)}" stroke-width="5"/><circle cx="50" cy="50" r="20" fill="${RUE}" stroke="${oscuro(RUE)}" stroke-width="4"/><circle cx="50" cy="50" r="6" fill="${oscuro(RUE)}"/>`],
  i_iman: [100, 100, `<path d="M22 20 h18 v34 a10 10 0 0 0 20 0 v-34 h18 v34 a28 28 0 0 1-56 0z" fill="#e8505b" stroke="#8f1f28" stroke-width="4"/><rect x="22" y="20" width="18" height="12" fill="#e9eef3"/><rect x="60" y="20" width="18" height="12" fill="#e9eef3"/>`],
  i_turbo: [100, 100, `<path d="M50 6 q30 30 20 56 q-6 18 -20 30 q-14 -12 -20 -30 q-10 -26 20 -56z" fill="#ff7a2e" stroke="#8a3200" stroke-width="4"/><path d="M50 40 q12 14 6 30 q-3 8 -6 12 q-3 -4 -6 -12 q-6 -16 6 -30z" fill="#ffe36a"/>`],
  i_potencia: [100, 100, `<rect x="44" y="34" width="12" height="60" rx="5" fill="#8a5a2b" stroke="#3e260f" stroke-width="4" transform="rotate(-30 50 60)"/><g transform="rotate(-30 50 30)"><rect x="18" y="14" width="64" height="30" rx="7" fill="${TOR}" stroke="${oscuro(TOR)}" stroke-width="4"/><rect x="18" y="14" width="10" height="30" rx="4" fill="${oscuro(TOR)}"/></g><path d="M78 70 l12 -4 M74 82 l12 4 M66 90 l4 9" stroke="#ffd23f" stroke-width="4" stroke-linecap="round"/>`],
  i_reparacion: [100, 100, `<path d="M70 10 a20 20 0 0 0 -24 26 L12 70 a10 10 0 0 0 14 14 L60 50 a20 20 0 0 0 26 -24 L74 38 L62 34 L58 22 Z" fill="#c3ccd5" stroke="#4d5763" stroke-width="4" stroke-linejoin="round"/><circle cx="20" cy="76" r="4" fill="#4d5763"/>`]
};

// imagen lista para pintar: {w, h, c: canvas, b: silueta blanca para el destello al recibir daño}
const S = {};
let pendientes = 0, alListo = [];
function carga(nombre, w, h) {
  const [vw, vh, dib] = DIB[nombre], k = 2;
  const s = S[nombre] = { w, h, c: null, b: null };
  const img = new Image();
  pendientes++;
  img.onload = img.onerror = () => {
    if (img.naturalWidth) {
      const c = document.createElement('canvas'); c.width = w * k; c.height = h * k;
      c.getContext('2d').drawImage(img, 0, 0, w * k, h * k); s.c = c;
      const b = document.createElement('canvas'); b.width = c.width; b.height = c.height;
      const bx = b.getContext('2d'); bx.drawImage(c, 0, 0); bx.globalCompositeOperation = 'source-in'; bx.fillStyle = '#fff'; bx.fillRect(0, 0, b.width, b.height); s.b = b;
    }
    if (--pendientes === 0) { alListo.forEach(f => f()); alListo = []; }
  };
  img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${vw} ${vh}" width="${w * k}" height="${h * k}">${LUZ}${vol(dib)}</svg>`);
  return s;
}
const listo = () => new Promise(r => { if (!pendientes) r(); else alListo.push(r); });
// para la página (tarjetas de mejora, logotipo)
const icono = nombre => { const [vw, vh, dib] = DIB[nombre]; return `<svg viewBox="0 0 ${vw} ${vh}" aria-hidden="true">${LUZ}${vol(dib)}</svg>`; };

root.CHA_SP = { S, carga, listo, icono };
})(window);
