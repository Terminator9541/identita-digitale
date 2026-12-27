'use strict';
/* Figure incise: ogni oggetto è disegnato in grigio una volta sola, poi stampato a linee come una banconota.
   Passando da un oggetto all'altro le linee si assottigliano e si ricompongono. Qui stanno anche le aperture e i riepiloghi. */
const SU_CARTA = ['#e2567c', '#d98a1f', '#2f9e6d', '#2a86c4', '#6a55d6'], AL_BUIO = [FLUO.rosa, FLUO.arancio, FLUO.lime, FLUO.ciano];
const lume = (c, col, sp, f) => { c.strokeStyle = col; c.globalAlpha = .12; c.lineWidth = sp * 4.5; f(); c.globalAlpha = 1; c.lineWidth = sp; f(); };

const sfoca = (a, W, H, r) => {
  const b = new Float32Array(a.length), n = 2 * r + 1;
  for (let y = 0; y < H; y++) { let s = 0; for (let x = -r; x <= r; x++) s += a[y * W + cl(x, 0, W - 1)]; for (let x = 0; x < W; x++) { b[y * W + x] = s / n; s += a[y * W + Math.min(W - 1, x + r + 1)] - a[y * W + Math.max(0, x - r)]; } }
  for (let x = 0; x < W; x++) { let s = 0; for (let y = -r; y <= r; y++) s += b[cl(y, 0, H - 1) * W + x]; for (let y = 0; y < H; y++) { a[y * W + x] = s / n; s += b[Math.min(H - 1, y + r + 1) * W + x] - b[Math.max(0, y - r) * W + x]; } }
};
const g = v => `rgb(${v},${v},${v})`;
const luce = (c, x0, y0, x1, y1, ...v) => { const l = c.createLinearGradient(x0, y0, x1, y1); v.forEach((k, i) => l.addColorStop(i / (v.length - 1), g(k))); return l; };
const via = (c, d, col) => { c.fillStyle = col; c.fill(new Path2D(d)); };
const riga = (c, d, col, sp) => { c.strokeStyle = col; c.lineWidth = sp; c.lineCap = c.lineJoin = 'round'; c.stroke(new Path2D(d)); };
const box = (c, x, y, w, h, r, col) => { c.fillStyle = col; tondo(c, x, y, w, h, r); c.fill(); };

/* Riquadro di 300 per 380. Scuro vuol dire molto inchiostro. */
const FIGURE = {
  cucchiaio(c) { c.translate(150, 190); c.rotate(.42); c.translate(-150, -190); box(c, 139, 150, 22, 210, 11, luce(c, 139, 0, 161, 0, 190, 60)); via(c, 'M150 10c34 0 56 38 56 80s-26 82-56 82-56-40-56-82S116 10 150 10Z', luce(c, 94, 20, 206, 170, 200, 90, 40)); via(c, 'M150 28c25 0 41 30 41 64s-19 62-41 62-41-28-41-62 16-64 41-64Z', luce(c, 109, 40, 191, 150, 50, 130, 215)); },
  tablet(c) { box(c, 52, 34, 196, 312, 24, luce(c, 52, 34, 248, 346, 70, 25)); box(c, 68, 62, 164, 240, 8, luce(c, 68, 62, 232, 302, 222, 150)); for (let i = 0; i < 12; i++) box(c, 84 + i % 3 * 48, 80 + (i / 3 | 0) * 52, 34, 34, 9, g([60, 110, 85, 40][(i * 5) % 4])); c.fillStyle = g(190); c.beginPath(); c.arc(150, 324, 10, 0, TAU); c.fill(); },
  penna(c) { c.translate(150, 190); c.rotate(.62); c.translate(-150, -190); box(c, 128, 8, 44, 250, 14, luce(c, 128, 0, 172, 0, 190, 90, 25)); box(c, 126, 104, 48, 16, 4, luce(c, 126, 0, 174, 0, 235, 170)); via(c, 'M130 258h40l-13 84-7 30-7-30Z', luce(c, 130, 0, 170, 0, 220, 70)); riga(c, 'M150 268v84', g(20), 3); box(c, 172, 26, 9, 88, 4, g(60)); riga(c, 'M150 372c30 8 56-14 84 0', g(30), 5); },
  quaderno(c) { box(c, 60, 44, 192, 296, 12, luce(c, 60, 44, 252, 340, 50, 90)); box(c, 72, 52, 170, 280, 6, luce(c, 72, 52, 242, 332, 226, 190)); for (let i = 0; i < 10; i++) riga(c, `M100 ${92 + i * 23}H${i === 9 ? 170 : 226 - (i * 37) % 30}`, g(90), 4); for (let i = 0; i < 9; i++) { c.fillStyle = g(30); c.beginPath(); c.arc(74, 72 + i * 31, 6, 0, TAU); c.fill(); riga(c, `M74 ${72 + i * 31}c-34-18-34 16-4 8`, g(40), 5); } },
  tocco(c) { via(c, 'M78 176v78c0 28 144 28 144 0v-78Z', luce(c, 78, 0, 222, 0, 30, 110, 45)); via(c, 'M150 92l138 62-138 64L12 154Z', luce(c, 12, 92, 288, 218, 130, 30)); via(c, 'M150 104l112 50-112 52L38 154Z', luce(c, 38, 104, 262, 206, 190, 60)); riga(c, 'M150 154L250 176v84', g(160), 6); via(c, 'M238 256h24l6 48h-36Z', g(120)); },
  scudo(c) { via(c, 'M150 26c42 28 82 38 122 40 0 142-38 230-122 288C66 296 28 208 28 66c40-2 80-12 122-40Z', luce(c, 28, 0, 272, 0, 60, 20)); via(c, 'M150 52c34 22 66 32 98 36-2 116-32 188-98 236Z', luce(c, 150, 50, 250, 300, 110, 50)); via(c, 'M150 52c-34 22-66 32-98 36 2 116 32 188 98 236Z', luce(c, 50, 60, 150, 320, 228, 150)); riga(c, 'M104 190l34 38 62-86', g(245), 20); riga(c, 'M104 190l34 38 62-86', g(15), 10); },
  copie(c) { [[78, 24, 120], [50, 66, 80], [22, 108, 225]].forEach(([x, y, v], i) => { box(c, x, y, 200, 240, 14, g(25)); box(c, x + 6, y + 6, 188, 228, 10, luce(c, x, y, x + 200, y + 240, v, v - 45)); if (i === 2) { box(c, x + 26, y + 30, 70, 62, 6, g(70)); for (let k = 0; k < 4; k++) riga(c, `M${x + 112} ${y + 36 + k * 18}h60`, g(100), 5); for (let k = 0; k < 6; k++) riga(c, `M${x + 28} ${y + 116 + k * 18}h${k === 5 ? 80 : 144}`, g(100), 5); } }); },
  lucchetto(c) { riga(c, 'M92 180v-52a58 58 0 0 1 116 0v52', luce(c, 80, 0, 220, 0, 170, 30), 30); box(c, 46, 168, 208, 174, 28, luce(c, 46, 168, 254, 342, 120, 20)); box(c, 60, 182, 180, 146, 18, luce(c, 60, 182, 240, 328, 215, 70)); via(c, 'M150 216a22 22 0 0 1 11 41l7 38h-36l7-38a22 22 0 0 1 11-41Z', g(12)); },
  topo(c) { riga(c, 'M150 118C150 60 60 88 70 14', g(50), 9); box(c, 82, 112, 136, 238, 68, luce(c, 82, 0, 218, 0, 220, 130, 30)); riga(c, 'M150 114v98M84 212h132', g(25), 4); box(c, 139, 144, 22, 46, 11, g(20)); riga(c, 'M40 132l-22-10M46 172H18M52 208l-24 14', g(60), 7); },
  tessera(c) { c.translate(150, 190); c.rotate(-.1); c.translate(-150, -190); box(c, 8, 98, 284, 182, 18, g(25)); box(c, 14, 104, 272, 170, 14, luce(c, 14, 104, 286, 274, 230, 165)); box(c, 30, 122, 78, 100, 8, luce(c, 30, 122, 108, 222, 130, 90)); c.fillStyle = g(25); c.beginPath(); c.arc(69, 158, 19, 0, TAU); c.fill(); via(c, 'M38 222c0-30 14-40 31-40s31 10 31 40Z', g(30)); box(c, 226, 122, 42, 34, 8, luce(c, 226, 122, 268, 156, 90, 40)); [132, 154, 176, 198].forEach((y, i) => riga(c, `M124 ${y}h${[84, 60, 92, 72][i]}`, g(70), 6)); riga(c, 'M32 242h236M32 258h200', g(40), 7); },
  codice(c) { box(c, 48, 26, 210, 330, 10, luce(c, 48, 0, 258, 0, 15, 60)); box(c, 62, 20, 196, 322, 6, luce(c, 62, 20, 258, 342, 90, 40)); box(c, 82, 40, 156, 282, 4, luce(c, 82, 40, 238, 322, 236, 180)); c.fillStyle = g(20); c.font = '700 190px Georgia,serif'; c.textAlign = 'center'; c.fillText('§', 160, 222); riga(c, 'M106 270h108M106 292h80', g(90), 6); },
  sigillo(c) { via(c, 'M96 220l-34 146 52-28 36 40 4-150Z', luce(c, 60, 220, 150, 370, 60, 130)); via(c, 'M204 220l34 146-52-28-36 40-4-150Z', luce(c, 240, 220, 150, 370, 30, 90)); c.beginPath(); for (let i = 0; i <= 360; i += 2) { const a = i / 360 * TAU, r = 122 + 8 * Math.cos(a * 20); c.lineTo(150 + r * Math.cos(a), 142 + r * Math.sin(a)); } c.fillStyle = luce(c, 30, 30, 270, 250, 90, 15); c.fill(); c.beginPath(); c.arc(150, 142, 96, 0, TAU); c.fillStyle = luce(c, 60, 50, 240, 240, 238, 150); c.fill(); riga(c, 'M106 144l32 34 58-78', g(20), 17); },
  palazzo(c) { via(c, 'M150 40L286 122v18H14v-18Z', luce(c, 14, 40, 286, 140, 170, 30)); via(c, 'M150 62l84 52H66Z', luce(c, 66, 0, 234, 0, 230, 140)); box(c, 26, 144, 248, 18, 2, g(60)); for (let i = 0; i < 5; i++) box(c, 38 + i * 48, 166, 32, 128, 3, luce(c, 38 + i * 48, 0, 70 + i * 48, 0, 228, 60)); box(c, 24, 298, 252, 18, 2, g(70)); box(c, 10, 320, 280, 20, 2, luce(c, 10, 0, 290, 0, 120, 30)); },
  bilancia(c) { box(c, 143, 58, 14, 260, 6, luce(c, 143, 0, 157, 0, 170, 30)); box(c, 84, 314, 132, 24, 8, luce(c, 84, 0, 216, 0, 130, 30)); c.fillStyle = g(30); c.beginPath(); c.arc(150, 50, 18, 0, TAU); c.fill(); riga(c, 'M36 92c60-26 168-26 228 0', g(40), 13); [36, 264].forEach(x => { riga(c, `M${x} 94l-34 112M${x} 94l34 112`, g(70), 4); via(c, `M${x - 42} 206h84c0 62-84 62-84 0Z`, luce(c, x - 42, 0, x + 42, 0, 200, 30)); }); },
  scala(c) { [[18, 236, 104], [106, 156, 184], [194, 76, 264]].forEach(([x, y, h], i) => { box(c, x, y, 88, h, 5, luce(c, x, 0, x + 88, 0, 150 - i * 45, 80 - i * 28)); box(c, x, y, 88, 20, 5, g(225)); c.fillStyle = g(240); c.font = '700 58px Inter,sans-serif'; c.textAlign = 'center'; c.fillText(i + 1, x + 44, y + 82); }); },
  documento(c) { box(c, 44, 22, 212, 336, 14, g(20)); box(c, 52, 30, 196, 320, 8, luce(c, 52, 30, 248, 350, 236, 175)); box(c, 92, 56, 116, 138, 8, luce(c, 92, 56, 208, 194, 160, 110)); c.fillStyle = luce(c, 120, 80, 180, 150, 90, 15); c.beginPath(); c.arc(150, 112, 30, 0, TAU); c.fill(); via(c, 'M100 194c0-44 22-50 50-50s50 6 50 50Z', luce(c, 100, 0, 200, 0, 80, 15)); [222, 246, 270, 294].forEach((y, i) => riga(c, `M76 ${y}h${[148, 112, 136, 90][i]}`, g(70), 7)); riga(c, 'M76 326h148', g(30), 9); },
  chiave(c) { c.translate(150, 190); c.rotate(.5); c.translate(-150, -190); c.fillStyle = luce(c, 90, 20, 210, 150, 200, 20); c.beginPath(); c.arc(150, 84, 66, 0, TAU); c.arc(150, 84, 28, TAU, 0, true); c.fill('evenodd'); box(c, 137, 144, 26, 218, 8, luce(c, 137, 0, 163, 0, 200, 30)); box(c, 160, 286, 44, 22, 4, g(40)); box(c, 160, 326, 58, 24, 4, g(30)); },
  porta(c) { box(c, 44, 20, 212, 336, 6, luce(c, 44, 0, 256, 0, 60, 25)); box(c, 62, 38, 176, 318, 2, luce(c, 62, 38, 238, 356, 245, 222)); via(c, 'M62 38l104 34v274L62 356Z', luce(c, 62, 0, 166, 0, 50, 130)); via(c, 'M78 66l70 22v98l-70-2ZM78 204l70 2v104l-70 10Z', luce(c, 78, 60, 150, 320, 175, 95)); c.fillStyle = g(235); c.beginPath(); c.arc(154, 202, 8, 0, TAU); c.fill(); riga(c, 'M196 100v190', g(200), 20); },
  cavallo(c) {
    const zampa = (x, v) => { via(c, `M${x} 214h30l-3 90h-24Z`, luce(c, x, 0, x + 30, 0, v + 70, v)); };
    zampa(98, 130); zampa(158, 130); // le due zampe lontane
    riga(c, 'M66 168C36 172 30 206 38 250', luce(c, 30, 160, 66, 250, 70, 30), 17); riga(c, 'M58 176C44 186 42 214 46 240', g(170), 3);
    via(c, 'M60 182C60 152 90 144 120 148C146 152 160 142 170 124C180 102 184 74 202 54L205 28L219 48C238 54 252 72 264 92C274 104 277 114 268 122C260 129 247 125 238 116C231 112 224 114 219 120C216 142 219 160 220 180C221 202 216 214 206 224L204 304H176L172 236C150 244 122 244 100 236L96 304H68L66 226C60 212 60 198 60 182Z', luce(c, 80, 40, 210, 300, 60, 15, 70));
    riga(c, 'M66 190C90 160 130 168 164 158C190 148 200 110 214 74', g(120), 5); riga(c, 'M70 222C100 236 150 238 208 206', g(150), 3); riga(c, 'M176 136l42 14M184 108l34 16', g(170), 3); // assi di legno
    for (let i = 0; i < 6; i++) { const x = [196, 188, 182, 176, 170, 160][i], y = [46, 64, 83, 102, 121, 137][i]; via(c, `M${x + 6} ${y - 8}l-20 -5l-2 15l17 8Z`, luce(c, x - 16, y - 12, x + 8, y + 10, 40, 150)); }
    c.fillStyle = g(245); c.beginPath(); c.ellipse(226, 76, 7, 5, .5, 0, TAU); c.fill(); c.fillStyle = g(245); c.beginPath(); c.arc(262, 110, 3.4, 0, TAU); c.fill(); riga(c, 'M243 66l-14 48', g(205), 6);
    box(c, 34, 300, 226, 22, 6, luce(c, 0, 300, 0, 322, 30, 110)); riga(c, 'M44 311h206', g(190), 3);
    [82, 212].forEach(x => { c.fillStyle = luce(c, x - 28, 312, x + 28, 368, 20, 90); c.beginPath(); c.arc(x, 338, 27, 0, TAU); c.fill(); c.fillStyle = g(228); c.beginPath(); c.arc(x, 338, 18, 0, TAU); c.fill(); for (let i = 0; i < 4; i++) { const a = i / 4 * Math.PI + .3; riga(c, `M${x - 18 * Math.cos(a)} ${338 - 18 * Math.sin(a)}L${x + 18 * Math.cos(a)} ${338 + 18 * Math.sin(a)}`, g(40), 5); } c.fillStyle = g(25); c.beginPath(); c.arc(x, 338, 7, 0, TAU); c.fill(); });
  },
  chiavetta(c) {
    c.translate(150, 190); c.rotate(.42); c.translate(-150, -190); box(c, 104, 8, 92, 104, 6, luce(c, 104, 0, 196, 0, 225, 130, 70)); box(c, 112, 16, 76, 96, 3, luce(c, 112, 0, 188, 0, 245, 190)); box(c, 122, 38, 20, 22, 3, g(15)); box(c, 158, 38, 20, 22, 3, g(15));
    box(c, 88, 98, 124, 22, 7, luce(c, 88, 0, 212, 0, 150, 60, 20)); box(c, 72, 112, 156, 258, 40, luce(c, 72, 0, 228, 0, 120, 45, 12)); box(c, 86, 130, 128, 172, 22, luce(c, 86, 130, 214, 302, 238, 165));
    riga(c, 'M128 214v-22a22 22 0 0 1 44 0v22', g(25), 11); box(c, 112, 208, 76, 60, 11, luce(c, 112, 208, 188, 268, 70, 15)); via(c, 'M150 224a9 9 0 0 1 5 16.500l3 14h-16l3-14a9 9 0 0 1 5-16.500Z', g(240)); c.fillStyle = g(240); c.beginPath(); c.arc(150, 336, 14, 0, TAU); c.fill();
  },
  tesserino(c) {
    box(c, 60, 14, 180, 282, 16, g(20)); box(c, 67, 21, 166, 268, 11, luce(c, 67, 21, 233, 289, 242, 165)); box(c, 84, 40, 58, 66, 6, luce(c, 84, 40, 142, 106, 130, 60)); c.fillStyle = g(235); c.beginPath(); c.arc(113, 64, 12, 0, TAU); c.fill(); via(c, 'M92 106c0-20 9-25 21-25s21 5 21 25Z', g(235)); [48, 70, 92].forEach((y, i) => riga(c, `M158 ${y}h${[54, 38, 48][i]}`, g(80), 7));
    box(c, 108, 150, 84, 76, 13, luce(c, 108, 150, 192, 226, 110, 30)); riga(c, 'M108 174h26M108 202h26M166 174h26M166 202h26M134 150v76M166 150v76', g(225), 4); box(c, 134, 172, 32, 32, 6, g(200));
    via(c, 'M34 252h232l22 92a18 18 0 0 1-18 22H30a18 18 0 0 1-18-22Z', luce(c, 0, 252, 0, 366, 20, 60, 25)); via(c, 'M46 262h208l4 14H42Z', g(238)); riga(c, 'M36 296h228', g(120), 4); [118, 150, 182].forEach((x, i) => { c.fillStyle = g(i ? 130 : 245); c.beginPath(); c.arc(x, 328, 9, 0, TAU); c.fill(); });
  },
  generatore(c) {
    c.translate(150, 200); c.rotate(-.13); c.translate(-150, -200); c.strokeStyle = luce(c, 200, 40, 290, 120, 150, 20); c.lineWidth = 13; c.beginPath(); c.arc(232, 82, 40, 0, TAU); c.stroke(); box(c, 208, 100, 44, 40, 12, g(50));
    box(c, 6, 118, 288, 172, 66, luce(c, 6, 118, 60, 300, 110, 45, 12)); box(c, 20, 131, 260, 146, 54, luce(c, 20, 131, 280, 277, 90, 40)); box(c, 34, 152, 190, 80, 12, g(12)); box(c, 41, 159, 176, 66, 7, luce(c, 41, 159, 217, 225, 250, 215)); c.fillStyle = g(8); c.font = '700 49px Inter,sans-serif'; c.textAlign = 'center'; c.fillText('482913', 129, 210);
    c.fillStyle = g(15); c.beginPath(); c.arc(252, 192, 19, 0, TAU); c.fill(); c.fillStyle = luce(c, 238, 178, 266, 206, 245, 150); c.beginPath(); c.arc(252, 192, 13, 0, TAU); c.fill(); riga(c, 'M70 254h112', g(170), 6);
  },
  otpusb(c) {
    c.translate(150, 190); c.rotate(-.3); c.translate(-150, -190); box(c, 106, 6, 88, 104, 6, luce(c, 106, 0, 194, 0, 225, 130, 70)); box(c, 114, 14, 72, 96, 3, luce(c, 114, 0, 186, 0, 245, 190)); box(c, 124, 36, 18, 22, 3, g(15)); box(c, 158, 36, 18, 22, 3, g(15));
    box(c, 70, 100, 160, 272, 30, luce(c, 70, 0, 230, 0, 110, 40, 12)); box(c, 82, 122, 136, 78, 10, g(10)); box(c, 88, 128, 124, 66, 6, luce(c, 88, 128, 212, 194, 250, 215)); c.fillStyle = g(8); c.font = '700 50px Inter,sans-serif'; c.textAlign = 'center'; c.fillText('4829', 150, 179);
    c.fillStyle = g(230); c.beginPath(); c.arc(150, 276, 48, 0, TAU); c.fill(); c.fillStyle = luce(c, 110, 236, 190, 316, 120, 20); c.beginPath(); c.arc(150, 276, 38, 0, TAU); c.fill(); riga(c, 'M150 252v24M134 262a22 22 0 1 0 32 0', g(240), 8);
  },
  cellulare(c) {
    box(c, 56, 6, 188, 368, 34, luce(c, 56, 0, 244, 0, 70, 20)); box(c, 68, 20, 164, 340, 23, luce(c, 68, 20, 232, 360, 242, 178)); box(c, 122, 28, 56, 14, 7, g(20)); riga(c, 'M88 70h72', g(70), 9); riga(c, 'M88 90h112', g(130), 6);
    via(c, 'M96 112h108a16 16 0 0 1 16 16v110a16 16 0 0 1-16 16h-78l-26 24v-24h-4a16 16 0 0 1-16-16V128a16 16 0 0 1 16-16Z', luce(c, 80, 112, 220, 260, 60, 15)); c.fillStyle = g(248); c.font = '700 56px Inter,sans-serif'; c.textAlign = 'center'; c.fillText('482', 150, 176); c.fillText('913', 150, 232); box(c, 86, 296, 128, 36, 14, luce(c, 86, 0, 214, 0, 40, 90)); riga(c, 'M120 314h60', g(235), 7);
  },
  marchio(c) { c.fillStyle = luce(c, 20, 60, 280, 320, 80, 15); c.beginPath(); c.arc(150, 190, 134, 0, TAU); c.fill(); c.fillStyle = luce(c, 50, 90, 250, 290, 238, 165); c.beginPath(); c.arc(150, 190, 108, 0, TAU); c.fill(); c.fillStyle = g(15); c.font = '700 168px Inter,sans-serif'; c.textAlign = 'center'; c.fillText('R', 154, 250); },
};
const fatte = {};
const figura = nome => {
  if (fatte[nome]) return fatte[nome]; const W = BUSTI.w, H = BUSTI.h, N = W * H, o = new Uint8Array(N * 2);
  if (!FIGURE[nome]) return bustiPronti.then(b => { const s = b[nome]; for (let i = 0; i < N; i++) o[i] = s[i] < 6 ? 255 : Math.min(230, s[i]); o.set(s.subarray(N), N); return fatte[nome] = o; });
  const k = Object.assign(document.createElement('canvas'), { width: W, height: H }), c = k.getContext('2d', { willReadFrequently: true }), z = new Float32Array(N); FIGURE[nome](c); const d = c.getImageData(0, 0, W, H).data;
  for (let i = 0; i < N; i++) { const a = d[i * 4 + 3] / 255, l = Math.max(10, d[i * 4]); o[i] = 255 - (255 - l) * a; z[i] = a * (90 + l * .55); }
  sfoca(z, W, H, 9); sfoca(z, W, H, 7); for (let i = 0; i < N; i++) o[N + i] = z[i];
  return fatte[nome] = o;
};

SCENE.incisione = s => {
  const k = s.querySelector('canvas'), giri = k.dataset.giri.split('|').map(x => x.split(' ')), N = BUSTI.w * BUSTI.h, tela = document.createElement('canvas'), c2 = tela.getContext('2d'), buio = s.dataset.tinta === 'n';
  let da = null, a = null, q = 1, ora = '', fatta = '', giro = 0; const misto = new Uint8Array(N * 2).fill(255), forma = { p: 5 + s.id.length % 5, q: 14 + s.id.length % 9 };
  const quadro = scena(k, (c, w, h, t) => {
    const lato = Math.min(w * .84, h * .9 * BUSTI.w / BUSTI.h), alto = lato * BUSTI.h / BUSTI.w, d = Math.min(2, devicePixelRatio || 1), R = Math.min(w, h) * .5;
    c.strokeStyle = iride(c, w / 2 - R, h / 2 - R, w / 2 + R, h / 2 + R, buio ? AL_BUIO : SU_CARTA); c.globalAlpha = buio ? .6 : .72; c.lineWidth = .9; rosone(c, w / 2, h / 2, R * .92, { linee: 26, ...forma, dentro: .46, mossa: .08, passi: 520, gira: t * .03 }, t * 1.6); c.globalAlpha = 1;
    if (!a) return; const stampa = `${Math.round(lato)}|${q.toFixed(3)}|${ora}`;
    if (stampa !== fatta) {
      fatta = stampa; const e = q * q * (3 - 2 * q); if (q >= 1 || !da) misto.set(a); else for (let i = 0; i < misto.length; i++) misto[i] = da[i] + (a[i] - da[i]) * e;
      tela.width = Math.ceil(lato * d); tela.height = Math.ceil(alto * d); c2.setTransform(d, 0, 0, d, 0, 0); const righe = cl(Math.round(alto / 5.6), 46, 96), rada = q < 1 ? 2.2 : 1; // durante il passaggio da una figura all'altra il tratto è più rado: pesa la metà
      c2.fillStyle = buio ? '#0d0730' : '#fffdf9'; incidi(c2, misto, 0, 0, lato, { righe, rada, pieno: 'sagoma' }); c2.fillStyle = buio ? iride(c2, 0, 0, lato, alto, [FLUO.ciano, FLUO.lime]) : INK; incidi(c2, misto, 0, 0, lato, { righe, rada, trama: !buio });
    }
    c.save(); c.translate(w / 2, h / 2 + Math.sin(t * .9) * h * .012); c.rotate(Math.sin(t * .55) * .022); c.drawImage(tela, -lato / 2, -alto / 2, lato, alto); c.restore();
  });
  const m = molla(1, v => { q = cl(v); if (calmo) quadro.disegna(); }, { r: 26, a: 10.2 });
  const mostra = async nome => { if (nome === ora) return; const f = await figura(nome); da = a ? misto.slice() : null; a = f; ora = nome; if (da) { q = 0; m.salta(0); m.verso(1); } else q = 1; quadro.disegna(); };
  return { async passo(n, io) { const g = giri[Math.min(n, giri.length - 1)], mio = ++giro; for (let i = 0; io.vivo() && mio === giro; i++) { await mostra(g[i % g.length]); if (g.length < 2 || calmo || !await io.asp(2700)) return; } } };
};

/* ---------- aperture di capitolo: un rosone che si traccia da solo ---------- */
const FORME = [{ linee: 34, p: 5, q: 17, dentro: .28, mossa: .1 }, { linee: 30, p: 8, q: 13, dentro: .5, mossa: .09 }, { linee: 30, p: 7, q: 24, dentro: .46, mossa: .07 }, { linee: 30, p: 6, q: 21, dentro: .5, mossa: .085 }, { linee: 28, p: 5, q: 26, dentro: .56, mossa: .05 }, { linee: 26, p: 12, q: 13, dentro: .2, mossa: .06 }, { linee: 34, p: 9, q: 22, dentro: .38, mossa: .08 }, { linee: 24, p: 10, q: 31, dentro: .62, mossa: .05 }, { linee: 32, p: 3, q: 22, dentro: .34, mossa: .11 }];
SCENE.rosone = s => {
  const k = s.querySelector('canvas'), f = FORME[k.dataset.forma], buio = s.dataset.tinta === 'n', centro = s.classList.contains('centro'), destra = s.classList.contains('destra'); let via = 0;
  scena(k, (c, w, h, t) => {
    const stretto = w < 860, q = calmo ? 1 : 1 - (1 - cl((t - via) / 2.6)) ** 3, R = stretto ? Math.min(w * .62, h * .4) : centro ? Math.min(w * .5, h * .74) : Math.min(w * .36, h * .62), cx = stretto ? w * .5 : centro ? w * .5 : destra ? w * .22 : w * .78, cy = stretto ? h * .3 : h * .5;
    c.strokeStyle = iride(c, cx - R, cy - R, cx + R, cy + R, buio ? AL_BUIO : SU_CARTA); c.globalAlpha = centro && !stretto ? (buio ? .34 : .3) : .66; c.lineWidth = .9; if (buio) c.globalCompositeOperation = 'lighter';
    rosone(c, cx, cy, R, { ...f, passi: 640, gira: t * .02 }, t * 1.2, q); rosone(c, cx, cy, R * .42, { linee: 16, p: 8, q: 9, dentro: .3, passi: 320, gira: -t * .03 }, 1 + t, q); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
  });
  return { passo(n, io, nuova) { if (nuova) via = k._scena.t; } };
};

/* ---------- riepiloghi: la carta riceve il suo elemento ---------- */
SCENE.carta = () => ({ passo() { CARTA.volta(0); } });
