'use strict';
/* Scene di crittografia: minacce in diretta, garanzie, cifrario, tabella ASCII, rete di chiavi, lucchetto a due chiavi, Alice e Bob. */
const RUMORE = 'x9$k#2&zQ7%vW4+hR8@jL3=p';
/* Una chiave disegnata a tratti, uguale in tutte le scene. */
const penna = () => { const s = []; return { beginPath() {}, stroke() {}, moveTo: (x, y) => s.push(`M${x.toFixed(1)} ${y.toFixed(1)}`), lineTo: (x, y) => s.push(`L${x.toFixed(1)} ${y.toFixed(1)}`), get d() { return s.join(''); } }; };
const FORMA_CHIAVE = (() => {
  const barra = (x, y, w, h, r) => `M${x + r} ${y}h${w - r * 2}a${r} ${r} 0 0 1 ${r} ${r}v${h - r * 2}a${r} ${r} 0 0 1 ${-r} ${r}h${r * 2 - w}a${r} ${r} 0 0 1 ${-r} ${-r}v${r * 2 - h}a${r} ${r} 0 0 1 ${r} ${-r}Z`, a = penna(); let testa = '';
  for (let i = 0; i <= 120; i++) { const u = i / 120 * TAU, r = 42.5 + 2 * Math.cos(u * 10); testa += `${i ? 'L' : 'M'}${(46 + r * Math.cos(u)).toFixed(1)} ${(46 + r * Math.sin(u)).toFixed(1)}`; }
  rosone(a, 46, 46, 35.5, { linee: 9, p: 10, q: 9, dentro: .56, mossa: .05, passi: 200 }, 1);
  return {
    corpo: testa + 'Z' + barra(80, 38.5, 166, 15, 7) + barra(93, 32, 8, 28, 3) + barra(105, 34.5, 5, 23, 2.5) + barra(184, 46, 13, 32, 3) + barra(202, 46, 9, 21, 3) + barra(216, 46, 18, 32, 3) + 'M46 33.5a12.5 12.5 0 1 0 0 25a12.5 12.5 0 0 0 0-25Z',
    ombra: 'M110 47H241a5 5 0 0 1-2 6.500H110ZM93 47h8v10a3 3 0 0 1-3 3h-2a3 3 0 0 1-3-3ZM222 60h6v18h-6Z',
    luce: 'M113 42.300H238M96.500 35.500V44', tratti: a.d, fori: 'M46 28.500a17.500 17.500 0 1 0 0 35a17.500 17.500 0 0 0 0-35Z',
  };
})();
const CHIAVE_SVG = `<path fill="currentColor" d="${FORMA_CHIAVE.corpo}"/><path fill="#0b0626" opacity=".26" d="${FORMA_CHIAVE.ombra}"/><path fill="none" stroke="#fff" stroke-width=".8" opacity=".9" d="${FORMA_CHIAVE.tratti}"/><path fill="none" stroke="#fff" stroke-width="1.2" opacity=".8" d="${FORMA_CHIAVE.fori}"/><path fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" opacity=".7" d="${FORMA_CHIAVE.luce}"/>`;
/* La stessa chiave su canvas, centrata in x e y e lunga L. Vuota mostra solo il posto dove andrà. */
const chiaveTela = (() => {
  let P = null; return (c, x, y, L, col, { a = 1, vuota = false, bordo = false } = {}) => {
    if (a <= .01) return; P ??= Object.fromEntries(Object.entries(FORMA_CHIAVE).map(([k, d]) => [k, new Path2D(d)])); const z = L / 250; c.save(); c.translate(x - L / 2, y - 46 * z); c.scale(z, z); c.lineJoin = c.lineCap = 'round'; c.globalAlpha = a;
    if (vuota) { c.globalAlpha = a * .5; c.setLineDash([1.6 / z, 4.5 / z]); c.strokeStyle = INK; c.lineWidth = 1.5 / z; tondo(c, 0, 0, 250, 92, 20); c.stroke(); c.restore(); return; }
    if (bordo) { c.strokeStyle = '#fff'; c.lineWidth = 7 / z; c.stroke(P.corpo); }
    c.fillStyle = col; c.fill(P.corpo); c.fillStyle = '#0b0626'; c.globalAlpha = a * .26; c.fill(P.ombra); c.strokeStyle = '#fff'; c.globalAlpha = a * .9; c.lineWidth = Math.max(.8, .55 / z); c.stroke(P.tratti); c.globalAlpha = a * .7; c.lineWidth = 1.8; c.stroke(P.luce); c.lineWidth = 1.2; c.stroke(P.fori); c.restore();
  };
})();
/* Una persona o un oggetto: un'iniziale, oppure un segno disegnato, dentro un rosone. */
const medaglia = (c, x, y, r, lettera, tinte, t, n = 0) => {
  c.save(); c.fillStyle = '#0b0626'; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.strokeStyle = iride(c, x - r, y - r, x + r, y + r, tinte); c.lineWidth = Math.max(.7, r / 62); rosone(c, x, y, r * .915, { linee: 14, p: 6 + n, q: 11 + n * 2, dentro: .5, mossa: .06, passi: 300 }, t); c.lineWidth = 1.5; c.beginPath(); c.arc(x, y, r, 0, TAU); c.stroke();
  if (typeof lettera === 'function') { c.translate(x, y); c.fillStyle = c.strokeStyle = '#fff'; c.lineCap = c.lineJoin = 'round'; lettera(c, r); c.restore(); return; }
  c.fillStyle = tinte[0]; c.font = carattere(650, r * .72); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(lettera, x, y + r * .03); c.restore();
};

/* ---------- le quattro minacce ---------- */
SCENE.minacce = s => {
  const linea = s.querySelector('.linea'), [T, S, C, pacco] = linea.children, chatT = T.querySelector('.chat'), chatC = C.querySelector('.chat'), log = S.querySelector('.log');
  const di = (chat, testo, cls = '', da = '') => () => { const b = document.createElement('div'); b.className = 'bolla ' + cls; if (da) { const i = document.createElement('i'); i.textContent = da; b.append(i); } b.append(testo); chat.append(b); if (!calmo) b.animate([{ opacity: 0, transform: 'translateY(16px) scale(.92)' }, { opacity: 1, transform: 'none' }], { duration: 480, easing: 'cubic-bezier(.22,1.2,.36,1)' }); };
  const scrive = (testo, cls = '') => async io => { const p = document.createElement('p'); p.className = cls; log.append(p); if (calmo) { p.textContent = testo; return; } for (let i = 2; i <= testo.length + 1 && io.vivo(); i += 2) { p.textContent = testo.slice(0, i); await dorme(18); } };
  const centro = el => { const a = linea.getBoundingClientRect(), b = el.getBoundingClientRect(), z = a.width / linea.offsetWidth || 1; return `translate(${(b.left - a.left + b.width / 2) / z - 29}px,${(b.top - a.top + b.height / 2) / z - 21}px)`; };
  const vola = (da, a, tinta = '#fff') => async () => { if (calmo) return; pacco.querySelector('rect').setAttribute('fill', tinta); const x = centro(da), y = centro(a); await pacco.animate([{ transform: x + ' scale(.4)', opacity: 0 }, { transform: x + ' scale(1)', opacity: 1, offset: .22 }, { transform: y + ' scale(1)', opacity: 1, offset: .8 }, { transform: y + ' scale(.4)', opacity: 0 }], { duration: 1050, easing: 'cubic-bezier(.5,0,.3,1)' }).finished.catch(() => {}); };
  const G = '#ffb08d', ATTI = [
    [[di(chatT, 'Ci vediamo alle 18 in piazza', 'mia'), 500], [vola(T, S), 100], [scrive('Messaggio intercettato'), 300], [scrive('«Ci vediamo alle 18 in piazza»', 'v'), 700], [scrive('Ora so dove si incontrano.'), 400], [vola(S, C), 50], [di(chatC, 'Ci vediamo alle 18 in piazza', '', 'Giulia'), 900], [di(chatC, 'Va bene, a dopo!', 'mia'), 500]],
    [[di(chatT, 'Ti devo 100 €', 'mia'), 500], [vola(T, S), 100], [scrive('Messaggio intercettato'), 300], [scrive('«Ti devo 100 €»', 'v'), 600], [scrive('Lo cambio in 900 €', 'm'), 700], [vola(S, C, G), 50], [di(chatC, 'Ti devo 900 €', 'falsa', 'Giulia'), 900], [di(chatC, 'Va bene, grazie Giulia.', 'mia'), 500]],
    [[scrive('Scrivo un messaggio a Luca'), 500], [scrive('Mi firmo come Giulia', 'm'), 600], [scrive('«Mi mandi la password?»', 'v'), 600], [vola(S, C, G), 50], [di(chatC, 'Mi mandi la password?', 'falsa', 'Giulia'), 900], [di(chatC, 'Certo Giulia, eccola.', 'mia'), 700], [scrive('Ho ricevuto la password.', 'm'), 500]],
    [[di(chatT, 'Compro la tua bici per 200 €', 'mia'), 500], [vola(T, C), 50], [di(chatC, 'Compro la tua bici per 200 €', '', 'Giulia'), 800], [scrive('Questa volta non ho fatto niente.'), 900], [di(chatT, 'Non ho mai inviato quel messaggio.', 'mia falsa'), 1000], [di(chatC, 'Non ho mai ricevuto niente.', 'mia falsa'), 900], [scrive('Senza una prova non si sa chi ha ragione.', 'v'), 600]],
  ];
  return { async passo(k, io) {
    T.style.transition = 'opacity .5s'; T.style.opacity = k === 2 ? .45 : 1;
    chatT.innerHTML = chatC.innerHTML = log.innerHTML = ''; if (!await io.asp(700)) return; for (const [f, ms] of ATTI[k]) { await f(io); if (!await io.asp(ms)) return; }
  } };
};

/* ---------- le quattro garanzie: un anello alla volta attorno alla busta ---------- */
SCENE.requisiti = s => {
  const NOMI = ['Confidenzialità', 'Integrità', 'Autenticità', 'Non ripudio'], COL = ['#6a55d6', '#0f8f6b', '#c96a12', '#d4123e'], F = [0, 0, 0, 0], m = F.map((_, i) => molla(0, v => { F[i] = v; }, { r: 60, a: 11 })); let pieno = 0; const mp = molla(0, v => { pieno = cl(v); }, { r: 40, a: 12 });
  scena(s.querySelector('canvas'), (c, w, h, t) => {
    const cx = w / 2, cy = h / 2, R = Math.min(w, h) * .49;
    F.forEach((f, i) => { const q = .5 + i * .165; c.globalAlpha = .3; c.strokeStyle = COL[i]; c.lineWidth = 1.2; c.setLineDash([3, 7]); c.beginPath(); c.arc(cx, cy, R * (q - .035), 0, TAU); c.stroke(); c.setLineDash([]); if (f > .02) { c.globalAlpha = cl(f); c.lineWidth = 1.2; rosone(c, cx, cy, R * q * (.86 + .14 * f), { linee: 11, p: 12 + i * 3, q: 25 + i * 8, dentro: .89, mossa: .012, passi: 380, gira: t * (i % 2 ? -.05 : .05) }, t); } });
    c.globalAlpha = 1; const b = R * .27, y = cy + Math.sin(t * 1.1) * 4; c.fillStyle = '#fffdf9'; c.strokeStyle = INK; c.lineWidth = 3; c.lineJoin = 'round'; tondo(c, cx - b, y - b * .68, b * 2, b * 1.36, 10); c.fill(); c.stroke(); c.beginPath(); c.moveTo(cx - b, y - b * .6); c.lineTo(cx, y + b * .16); c.lineTo(cx + b, y - b * .6); c.stroke();
    if (pieno > .01) { c.fillStyle = ROSSO; c.beginPath(); c.arc(cx, y + b * .16, b * .34 * pieno, 0, TAU); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = .8; rosone(c, cx, y + b * .16, b * .3 * pieno, { linee: 8, p: 6, q: 8, dentro: .3, passi: 140 }, t); }
    c.textAlign = 'center'; c.textBaseline = 'middle'; F.forEach((f, i) => { if (f < .3) return; const q = .5 + i * .165 - .03, a = [-Math.PI / 2, Math.PI / 2, -Math.PI / 2, Math.PI / 2][i], px = Math.max(12, R * .056), Y = cy + Math.sin(a) * R * q; c.font = carattere(620, px); const l = c.measureText(NOMI[i]).width / 2 + px * .8; c.globalAlpha = cl(f * 1.4 - .4); c.fillStyle = COL[i]; tondo(c, cx - l, Y - px * .95, l * 2, px * 1.9, px); c.fill(); c.fillStyle = '#fff'; c.fillText(NOMI[i], cx, Y + 1); }); c.globalAlpha = 1; c.textBaseline = 'alphabetic';
  });
  return { passo(k) { m.forEach((x, i) => x.verso(i <= k ? 1 : 0)); mp.verso(k === 4 ? 1 : 0); } };
};

/* ---------- dal testo al rumore e ritorno ---------- */
SCENE.tubo = s => {
  const testo = 'ci vediamo alle 18', [A, B, C] = tutti('.velo-t', s), V = tutti('.valvola', s), svg = V.map(v => v.querySelector('svg')); svg.forEach(x => { x.innerHTML = CHIAVE_SVG; });
  [A, B, C].forEach(r => { r.innerHTML = [...testo].map(() => '<span>&nbsp;</span>').join(''); }); const cella = (r, i, x, cls = '') => { const e = r.children[i]; e.textContent = x === ' ' ? '\u00a0' : x; e.className = cls; }, rumore = () => RUMORE[Math.floor(Math.random() * RUMORE.length)]; let n = 0, fisse = 0, vive = 0;
  const VERDE = '#0b7a5a', chiavi = (a, b) => { svg[0].style.color = a; svg[1].style.color = b; };
  return { async passo(k, io) {
    chiavi(INK, INK); V.forEach(v => { v.classList.remove('su'); v.lastElementChild.textContent = v === V[0] ? 'cifrare' : 'decifrare'; });
    if (k === 2) (async () => { for (;;) { chiavi(VERDE, VERDE); V[0].lastElementChild.textContent = 'chiave segreta'; V[1].lastElementChild.textContent = 'la stessa chiave'; V.forEach(v => v.classList.add('su')); if (calmo || !await io.asp(4600)) return; chiavi(VERDE, '#c90f3a'); V[0].lastElementChild.textContent = 'chiave pubblica'; V[1].lastElementChild.textContent = 'chiave privata'; if (!await io.asp(4600)) return; } })();
    n = 0; vive = 0; fisse = 0; for (let i = 0; i < testo.length; i++) { cella(A, i, testo[i]); cella(B, i, ' '); cella(C, i, ' '); } if (!await io.asp(900)) return; if (k === 1) V[0].classList.add('su');
    for (let i = 0; i < testo.length; i++) { cella(A, i, testo[i], 'x'); vive = i + 1; for (let j = 0; j < vive; j++) if (j > i - 3) cella(B, j, rumore()); if (!await io.asp(95)) return; }
    for (let q = 0; q < 14 && !calmo; q++) { cella(B, Math.floor(Math.random() * testo.length), rumore()); if (!await io.asp(110)) return; } if (k === 1) { V[0].classList.remove('su'); V[1].classList.add('su'); }
    for (let i = 0; i < testo.length; i++) { cella(C, i, testo[i]); if (i + 1 < testo.length) cella(C, i + 1, rumore(), 'x'); if (!await io.asp(95)) return; } for (let i = 0; i < testo.length; i++) cella(A, i, testo[i]);
  } };
};

/* ---------- il disco di Cesare ---------- */
SCENE.disco = s => {
  const AZ = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', num2 = s.querySelector('.disco-n'), da = s.querySelector('.c-da'), a = s.querySelector('.c-a'); let N = 1, giro = 0;
  const quadro = scena(s.querySelector('canvas'), (c, w, h) => {
    const m = w / 2, R = w * .49, P = TAU / 26; c.save(); c.translate(m, m); c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillStyle = 'rgba(255,253,249,.86)'; c.beginPath(); c.arc(0, 0, R, 0, TAU); c.fill(); c.strokeStyle = INK; c.lineWidth = 2; c.stroke();
    c.save(); c.rotate(-giro * P); c.fillStyle = INK; c.beginPath(); c.arc(0, 0, R * .8, 0, TAU); c.fill(); c.strokeStyle = iride(c, -R, -R, R, R, [FLUO.rosa, FLUO.arancio, FLUO.lime, FLUO.ciano]); c.lineWidth = .8; rosone(c, 0, 0, R * .59, { linee: 22, p: 13, q: 26, dentro: .56, mossa: .05, passi: 640 }, 0);
    c.font = carattere(620, w * .046); for (let i = 0; i < 26; i++) { c.save(); c.rotate(i * P); c.fillStyle = i === N % 26 ? FLUO.lime : '#fff'; c.fillText(AZ[i], 0, -R * .7); c.restore(); } c.restore();
    c.fillStyle = '#fffdf9'; c.beginPath(); c.arc(0, 0, R * .31, 0, TAU); c.fill();
    c.font = carattere(620, w * .046); for (let i = 0; i < 26; i++) { c.save(); c.rotate(i * P); c.fillStyle = i ? INK : ROSSO; c.fillText(AZ[i], 0, -R * .9); c.strokeStyle = 'rgba(23,19,63,.35)'; c.lineWidth = 1; c.rotate(P / 2); c.beginPath(); c.moveTo(0, -R); c.lineTo(0, -R * .8); c.stroke(); c.restore(); }
    c.strokeStyle = ROSSO; c.lineWidth = 3; c.beginPath(); c.arc(0, 0, R, -Math.PI / 2 - P / 2, -Math.PI / 2 + P / 2); c.lineTo(Math.cos(-Math.PI / 2 + P / 2) * R * .6, Math.sin(-Math.PI / 2 + P / 2) * R * .6); c.arc(0, 0, R * .6, -Math.PI / 2 + P / 2, -Math.PI / 2 - P / 2, true); c.closePath(); c.stroke(); c.restore();
  }, { ferma: true });
  const m = molla(0, v => { giro = v; quadro.disegna(); }, { r: 70, a: 15 }), cesare = (t, n) => [...t].map(x => { const c = x.charCodeAt(0); return c > 64 && c < 91 ? String.fromCharCode((c - 65 + n + 26) % 26 + 65) : x; }).join('');
  const metti = n => { N = n; m.verso(n); num2.textContent = n; }, scrivi = (x, y) => { da.textContent = x; a.textContent = y; };
  return { async passo(k, io) {
    if (k === 0) for (;;) { metti(5); scrivi('CI VEDIAMO', 'chiave 5'); if (!await io.asp(1700)) return; scrivi('testo cifrato', cesare('CI VEDIAMO', 5)); if (!await io.asp(2700)) return; scrivi('testo decifrato', 'CI VEDIAMO'); if (calmo || !await io.asp(2700)) return; }
    if (k === 1) for (;;) for (const n of [3, 7, 13, 1]) { metti(n); scrivi('A B C D E', cesare('A B C D E', n)); if (calmo || !await io.asp(3000)) return; }
    metti(3); for (;;) { scrivi('M = CIAO, C = 3', 'M\' = ' + cesare('CIAO', 3)); if (calmo || !await io.asp(3400)) return; metti(0); scrivi('M\' = FLDR, C = 3', 'M = CIAO'); if (!await io.asp(3400)) return; metti(3); }
  } };
};

/* ---------- la tabella ASCII ---------- */
SCENE.ascii = s => {
  const tab = s.querySelector('.c-tab'), testo = [...'sono un documento'.slice(0, innerWidth > 860 ? 17 : 7)], cod = testo.map(x => x.charCodeAt(0)), R = [['Messaggio', testo], ['Codice ASCII', cod], ['Codice + 1', cod.map(x => x + 1)], ['Cifrato', cod.map(x => String.fromCharCode(x + 1))]];
  tab.innerHTML = R.map(([t, r]) => `<tr><th scope="row">${t}</th>${r.map(x => `<td class="no"><i>${x === ' ' ? '␣' : x}</i></td>`).join('')}</tr>`).join(''); const righe = [...tab.rows].map(r => [...r.cells].slice(1));
  return { async passo(k, io) {
    const nuove = [[0, 1], [2], [3]][k];
    righe.forEach((r, i) => r.forEach(c => { c.classList.remove('su'); c.classList.toggle('no', i > k || nuove.includes(i)); })); if (!await io.asp(700)) return;
    for (const r of nuove) for (let i = 0; i < testo.length; i++) { const c = righe[r][i], sopra = r ? righe[r - 1][i] : null; c.classList.remove('no'); c.classList.add('su'); sopra?.classList.add('su'); setTimeout(() => { c.classList.remove('su'); sopra?.classList.remove('su'); }, calmo ? 0 : 300); if (!await io.asp(150)) return; }
  } };
};

/* ---------- quante chiavi servono ---------- */
SCENE.chiavi = s => {
  const K = s.querySelector('.conta-k strong'), E = s.querySelector('.conta-k span'), VERDE = '#0b7a5a'; let modo = 0, n = 2, spia = 0, inizio = 0; const mn = molla(2, v => { n = Math.max(2, v); }, { r: 46, a: 13 }), ms = molla(0, v => { spia = cl(v); }, { r: 60, a: 15.5 });
  const liscio = v => v * v * (3 - 2 * v), curva = (a, m, b, e) => [0, 1].map(i => (1 - e) ** 2 * a[i] + 2 * e * (1 - e) * m[i] + e * e * b[i]);
  const q = scena(s.querySelector('canvas'), (c, w, h, t) => {
    const cx = w / 2, cy = h / 2; c.lineCap = 'round';
    if (modo < 2) {
      const r = Math.min(w * .085, h * .13, 54), L = Math.min(w * .25, h * .42, 170), px = cl(r * .4, 13, 19), y = mix(h * .4, r + h * .05, spia), ax = Math.max(L / 2 + 2, w * .15), bx = w - ax, ys = y + r + px * 1.9 + L * .2, yd = h * .73, dopo = calmo ? 99 : t - inizio, dx = cx + r + 14 + L / 2;
      const nome = (tx, x, Y, al = 'center') => { c.fillStyle = INK; c.font = carattere(620, px); c.textAlign = al; c.fillText(tx, x, Y); };
      c.save(); c.beginPath(); c.rect(ax + r, 0, bx - ax - r * 2, h); c.clip(); c.strokeStyle = iride(c, ax, 0, bx, 0, SU_CARTA); c.lineWidth = 1.2; c.globalAlpha = .85; fascia(c, ax, bx, y, r * mix(1.25, .8, spia), { linee: 9, onde: 4, pancia: 3, passo: 5 }, t * 5); c.restore();
      medaglia(c, ax, y, r, 'G', [FLUO.rosa, FLUO.arancio], t); medaglia(c, bx, y, r, 'L', [FLUO.lime, FLUO.ciano], t, 1); nome('Giulia', ax, y + r + px * 1.35); nome('Luca', bx, y + r + px * 1.35); chiaveTela(c, ax, ys, L, VERDE);
      if (!modo) { // stessa chiave per tutti e due, i messaggi passano veloci
        chiaveTela(c, bx, ys, L, VERDE); const l = r * .42;
        for (let i = 0; i < 3; i++) { const u = calmo ? .22 + i * .28 : (t * .62 + i / 3) % 1, x = mix(ax + r + l * 1.4, bx - r - l * 1.4, u); c.globalAlpha = cl(Math.min(u, 1 - u) * 9); c.fillStyle = '#fffdf9'; c.strokeStyle = INK; c.lineWidth = 2; c.lineJoin = 'round'; tondo(c, x - l, y - l * .7, l * 2, l * 1.4, 4); c.fill(); c.stroke(); c.beginPath(); c.moveTo(x - l * .92, y - l * .56); c.lineTo(x, y + l * .14); c.lineTo(x + l * .92, y - l * .56); c.stroke(); } c.globalAlpha = 1; return;
      }
      // la chiave viaggia sul canale: Davide ne prende una copia, poi arriva anche a Luca
      const va = liscio(cl((dopo - .9) / 1.5)), copia = liscio(cl((dopo - 2.6) / 1.1)), arriva = liscio(cl((dopo - 3.5) / 1.5));
      c.globalAlpha = spia; c.strokeStyle = ROSSO; c.lineWidth = 2.5; c.setLineDash([3, 8]); c.beginPath(); c.moveTo(cx, y + r * .45); c.lineTo(cx, yd - r - 4); c.stroke(); c.setLineDash([]); medaglia(c, cx, yd, r, 'D', ['#ff8fa6', ROSSO], t, 2); c.globalAlpha = spia; nome('Davide', cx - r - 14, yd + px * .35, 'right');
      chiaveTela(c, dx, yd, L, INK, { vuota: true, a: spia * (1 - copia) }); chiaveTela(c, bx, ys, L, INK, { vuota: true, a: spia * (1 - arriva) }); c.globalAlpha = cl(copia * 3 - 2); c.fillStyle = ROSSO; c.font = carattere(620, px); c.textAlign = 'center'; c.fillText('Davide ha copiato la chiave', cx, yd + r + px * 1.7); c.globalAlpha = 1;
      const meta = [cx, y]; if (copia > 0) { const [x, Y] = curva(meta, [dx, mix(y, yd, .4)], [dx, yd], copia); chiaveTela(c, x, Y, L, ROSSO, { bordo: copia < 1 }); }
      if (va > 0) { const [x, Y] = arriva ? curva(meta, [mix(cx, bx, .75), y], [bx, ys], arriva) : curva([ax, ys], [mix(ax, cx, .25), y], meta, va); chiaveTela(c, x, Y, L, VERDE, { bordo: arriva < 1 }); }
      return;
    }
    const R = Math.min(w, h) * .46, tot = Math.ceil(n - .001), p = Array.from({ length: tot }, (_, i) => { const a = i / Math.max(n, 1) * TAU - Math.PI / 2 + t * .04; return [cx + Math.cos(a) * R, cy + Math.sin(a) * R]; });
    c.strokeStyle = iride(c, cx - R, cy - R, cx + R, cy + R, SU_CARTA); c.lineWidth = n < 8 ? 3 : n < 16 ? 1.8 : n < 40 ? .8 : .4; c.beginPath(); for (let i = 0; i < tot; i++) for (let j = i + 1; j < tot; j++) { c.moveTo(...p[i]); c.lineTo(...p[j]); } c.stroke(); c.fillStyle = INK; p.forEach(([x, y]) => { c.beginPath(); c.arc(x, y, n < 12 ? 12 : n < 40 ? 6 : 3.4, 0, TAU); c.fill(); });
  });
  const metti = v => { K.textContent = num(v * (v - 1) / 2); E.textContent = v === 2 ? 'chiave segreta per 2 utenti' : `chiavi segrete per ${v} utenti`; mn.verso(v); if (calmo) q.disegna(); };
  return { async passo(k, io) { modo = k; inizio = q.t; ms.verso(k === 1 ? 1 : 0); if (k < 2) { mn.salta(2); K.textContent = '1'; E.textContent = k ? 'chiave, da consegnare di persona' : 'chiave segreta per 2 utenti'; q.disegna(); return; } if (calmo) return metti(100); for (const v of [5, 10, 20, 100]) { metti(v); if (!await io.asp(v === 100 ? 4200 : 2300)) return; } } };
};

/* ---------- il lucchetto a due chiavi ---------- */
SCENE.serratura = s => {
  const box = s.querySelector('.serratura'), [pub, pri] = tutti('.chiave', s), luc = s.querySelector('.lucchetto'), buco = s.querySelector('.luc-b'), E = s.querySelector('.esito'), TINTA = { pu: '#74e8bd', pr: '#ff8fa6' };
  [pub, pri].forEach(x => { x.firstChild.innerHTML = CHIAVE_SVG; }); const f = penna(); rosone(f, 110, 190, 62, { linee: 13, p: 8, q: 13, dentro: .58, mossa: .06, passi: 320 }, 2); s.querySelector('.luc-r').setAttribute('d', f.d); let volo = null;
  const copie = document.createElement('div'); copie.className = 'copie-k'; pub.prepend(copie); copie.innerHTML = Array(4).fill('<svg viewBox="0 0 250 92" style="opacity:0"></svg>').join(''); [...copie.children].forEach(x => { x.innerHTML = CHIAVE_SVG; });
  // la chiave arriva con la punta nella serratura, poi gira su sé stessa: mezzo giro se apre o chiude, un piccolo scatto se è quella sbagliata
  const usa = async (k, gira) => {
    if (calmo) return; const t = k === 'pu' ? pub : pri, v = t.querySelector(':scope>svg'), z = box.getBoundingClientRect().width / box.offsetWidth || 1, a = v.getBoundingClientRect(), b = luc.getBoundingClientRect(), lato = k === 'pu' ? '' : ' scaleX(-1)', dx = (b.left + b.width / 2 - (k === 'pu' ? a.right - 5 * z : a.left + 5 * z)) / z, dy = (b.top + b.height * .704 - a.top - a.height / 2) / z, base = `translate(0px,0px)${lato} scaleY(1)`, la = `translate(${dx}px,${dy}px)${lato}`;
    volo = v.animate([{ transform: base }, { transform: la + ' scaleY(1)', offset: .55 }, { transform: la + ' scaleY(1)', offset: .66 }, { transform: la + ` scaleY(${gira ? -1 : .6})`, offset: gira ? 1 : .82 }, ...(gira ? [] : [{ transform: la + ' scaleY(1)' }])], { duration: 1250, easing: 'cubic-bezier(.35,0,.25,1)', fill: 'forwards' }); await volo.finished.catch(() => {}); return () => { volo?.cancel(); v.animate([{ transform: la + ` scaleY(${gira ? -1 : 1})` }, { transform: base }], { duration: 760, easing: 'cubic-bezier(.22,1,.36,1)' }); };
  };
  const trema = () => { if (!calmo) luc.animate([0, -9, 9, -6, 6, 0].map(x => ({ transform: `translateX(${x}px)` })), { duration: 420 }); }, reset = () => { box.classList.remove('chiuso'); buco.style.fill = ''; };
  return { async passo(k, io) {
    volo?.cancel(); reset(); E.textContent = ''; box.classList.toggle('chiuso', k < 2); pri.classList.toggle('no', k === 1); [...copie.children].forEach((x, i) => { x.style.transitionDelay = i * 90 + 'ms'; x.style.opacity = k === 1 ? 1 - i * .16 : 0; x.style.translate = k === 1 ? `calc(${i + 1}*var(--dx)) calc(${i + 1}*var(--dy))` : '0 0'; });
    if (k === 0) { E.textContent = 'Le due chiavi sono collegate tra loro.'; return; }
    if (k === 1) { E.textContent = 'Chiunque può prendere una copia della chiave pubblica.'; return; }
    const [chiude, apre, N1, N2] = k === 2 ? ['pu', 'pr', 'pubblica', 'privata'] : ['pr', 'pu', 'privata', 'pubblica'];
    reset(); E.textContent = 'Il messaggio non è ancora cifrato.'; if (!await io.asp(1100)) return; let via = await usa(chiude, true); if (!io.vivo()) return; box.classList.add('chiuso'); buco.style.fill = TINTA[chiude]; E.textContent = `Il messaggio viene cifrato con la chiave ${N1}.`; if (!await io.asp(500)) return; via?.(); if (!await io.asp(1300)) return;
    via = await usa(chiude, false); if (!io.vivo()) return; trema(); E.textContent = `La chiave ${N1} non può decifrarlo.`; if (!await io.asp(1100)) return; via?.(); if (!await io.asp(1300)) return;
    via = await usa(apre, true); if (!io.vivo()) return; reset(); E.textContent = `Si decifra solo con la chiave ${N2}.`; if (!await io.asp(700)) return; via?.();
  }, esci() { volo?.cancel(); } };
};

/* ---------- Alice e Bob ---------- */
SCENE.teatro = s => {
  const K = { ap: ['#ffd76a', 'pubblica di Alice'], as: ['#ff9db0', 'privata di Alice'], bp: ['#8df0c0', 'pubblica di Bob'], bs: ['#9cc4ff', 'privata di Bob'] }, S = [[['bp'], ['bs'], 'la riservatezza e la certezza del destinatario'], [['as'], ['ap'], 'la certezza del mittente'], [['as', 'bp'], ['bs', 'ap'], 'la riservatezza e la certezza del mittente e del destinatario']];
  const cap = s.querySelector('.capsula'), corsia = cap.parentNode, T = s.querySelector('.teatro-t'), dice = t => { T.textContent = t; }, MSG = 'Ciao Bob!'; let lato = 0;
  const posa = anima => { cap.style.transition = anima && !calmo ? 'transform 1.5s cubic-bezier(.6,0,.25,1)' : anima === 0 && !calmo ? 'transform .4s cubic-bezier(.22,1,.36,1)' : 'none'; cap.style.transform = `translate(${lato * (corsia.clientWidth - cap.offsetWidth)}px,-50%)`; };
  const testo = async cifrato => { const f = cap.querySelector('.foglietto'); for (let i = 1; i <= MSG.length; i++) { f.textContent = [...MSG].map((c, j) => (j < i) === cifrato ? RUMORE[(j * 5 + 2) % RUMORE.length] : c).join(''); await dorme(28); } };
  const avvolgi = async k => { const d = document.createElement('div'); d.className = 'strato'; d.style.background = K[k][0]; d.innerHTML = `<span>Chiave ${K[k][1]}</span>`; d.append(cap.firstElementChild); cap.append(d); posa(0); if (!calmo) d.animate([{ transform: 'scale(1.35)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 520, easing: 'cubic-bezier(.22,1.2,.36,1)' }); dice(`Alice cifra con la chiave ${K[k][1]}.`); if (cap.querySelectorAll('.strato').length === 1) await testo(true); };
  const svolgi = async k => { const d = cap.firstElementChild, dentro = d.lastElementChild; dice(`Bob decifra con la chiave ${K[k][1]}.`); if (!calmo) await d.animate([{ transform: 'none', opacity: 1 }, { transform: 'scale(1.3)', opacity: 0 }], { duration: 420, easing: 'ease-in' }).finished.catch(() => {}); if (d.parentNode !== cap) return; d.replaceWith(dentro); posa(0); if (dentro.classList.contains('foglietto')) await testo(false); };
  const [A, B] = tutti('.medaglia canvas', s); [[A, 'A', [FLUO.rosa, FLUO.arancio]], [B, 'B', [FLUO.lime, FLUO.ciano]]].forEach(([k, lettera, tinte], i) => scena(k, (c, w, h, t) => medaglia(c, w / 2, h / 2, w * .47, lettera, tinte, t, i)));
  return { async passo(n, io) {
    const [chiude, apre, g] = S[n];
    cap.innerHTML = `<div class="foglietto">${MSG}</div>`; lato = 0; posa(); dice('Alice scrive il messaggio.'); if (!await io.asp(1500)) return;
    for (const k of chiude) { await avvolgi(k); if (!await io.asp(1700)) return; }
    lato = 1; posa(1); dice('Il messaggio attraversa la Rete. ' + (n === 1 ? 'Tutti possono decifrarlo con la chiave pubblica di Alice.' : 'Chi lo intercetta vede solo caratteri senza senso.')); if (!await io.asp(3000)) return;
    for (const k of apre) { await svolgi(k); if (!await io.asp(1900)) return; } dice(`Questo schema garantisce ${g}.`);
  } };
};
