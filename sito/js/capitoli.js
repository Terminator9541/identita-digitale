'use strict';
/* Scene dalla copertina alle cinque proprietà. Vanno avanti da sole: il testo decide soltanto quale momento mostrare. */

/* ---------- copertina ---------- */
SCENE.copertina = s => {
  scena(s.querySelector('.fondale'), (c, w, h, t) => {
    const q = calmo ? 1 : 1 - (1 - cl(t / 2.6)) ** 3, R = Math.min(w * .455, h * .455); c.strokeStyle = iride(c, w / 2 - R, h / 2 - R, w / 2 + R, h / 2 + R, SU_CARTA); c.globalAlpha = .5; c.lineWidth = .75;
    rosone(c, w / 2, h / 2, R, { linee: 38, p: 6, q: 21, dentro: .5, mossa: .085, passi: 780, gira: t * .015 }, t, q); rosone(c, w / 2, h / 2, R * .5, { linee: 24, p: 9, q: 14, dentro: .3, mossa: .08, passi: 460 }, 4 + t, q); c.globalAlpha = 1;
  });
  const n = $('nome'); n.value = stato.nome; let attesa = 0; n.addEventListener('input', () => { stato.nome = n.value; clearTimeout(attesa); attesa = setTimeout(() => { salva(); dispatchEvent(new Event('nome')); }, 160); });
  return { async passo(k, io) { CARTA.volta(0); while (await io.asp(9000) && !calmo) { CARTA.volta(1); if (!await io.asp(4500)) return; CARTA.volta(0); } } };
};

/* ---------- 1. le quattro capacità ---------- */
SCENE.capacita = s => {
  const box = s.querySelector('.ante'), ante = [...box.children], o = [0, 0, 0, 0], stretto = matchMedia('(max-width:860px)');
  const DISEGNI = [
    (c, w, h, t) => { const L = [w * .5 + Math.cos(t * .5) * w * .13, h * .45 + Math.sin(t * .7) * h * .12], R = Math.min(w, h) * .3; c.beginPath(); for (let y = 8; y < h; y += 11) for (let x = 0; x <= w; x += 7) { let X = x, Y = y + Math.sin(x * .02 + y * .05) * 3; const dx = X - L[0], dy = Y - L[1], d = Math.hypot(dx, dy); if (d < R) { const k = 1 + .75 * (1 - (d / R) ** 2); X = L[0] + dx * k; Y = L[1] + dy * k; } x ? c.lineTo(X, Y) : c.moveTo(X, Y); } c.stroke(); c.lineWidth = 3; c.beginPath(); c.arc(...L, R * 1.05, 0, TAU); c.stroke(); },
    (c, w, h, t) => { for (let i = 0; i < 4; i++) fascia(c, -10, w + 10, h * (.16 + i * .175), h * .33, { linee: 11, onde: 2.5 + i * 1.5, pancia: 1 + i, passo: 6 }, t * 3.4 + i * 9); },
    (c, w, h, t) => { const cx = w * .5, cy = h * .45, S = Math.min(w, h) * .36; for (let k = 0; k < 26; k++) { const s = S * (.12 + k / 26 * .95), f = Math.sin(t * .9 - k * .28) * .06; c.beginPath(); for (let i = 0; i <= 90; i++) { const a = i / 90 * TAU, x = Math.sin(a), y = -Math.cos(a), r = 1 / Math.pow(Math.abs(x) ** 3.2 + Math.abs(y) ** 3.2, 1 / 3.2), giu = y > 0 ? 1 - .55 * y ** 1.4 : 1; c.lineTo(cx + x * r * s * giu * .86 * (1 + f), cy + y * r * s * (y > 0 ? 1.24 : .9) * (1 + f)); } c.stroke(); } },
    (c, w, h, t) => { const cx = w * .5, cy = h * .45, R = Math.min(w, h) * .38; rosone(c, cx, cy, R, { linee: 18, p: 9, q: 14, dentro: .74, mossa: .04 }, t * 2); c.save(); c.beginPath(); c.arc(cx, cy, R * .4, .75, TAU - .75); c.arc(cx, cy, R * .22, TAU - .75, .75, true); c.closePath(); c.clip(); c.beginPath(); for (let i = -40; i < 40; i++) { c.moveTo(cx - R, cy + i * 7 + Math.sin(t) * 4); c.lineTo(cx + R, cy + i * 7 + 60 + Math.sin(t) * 4); } c.lineWidth = 3.4; c.stroke(); c.restore(); },
  ];
  const TINTE = [[FLUO.ciano, '#a58bff', FLUO.rosa], [FLUO.arancio, FLUO.rosa, '#ffe08a'], [FLUO.lime, FLUO.ciano, '#7fb2ff'], ['#ffe08a', FLUO.lime, FLUO.ciano]];
  const scene = ante.map((a, i) => scena(a.firstChild, (c, w, h, t) => { c.strokeStyle = iride(c, w * .3, 0, w, h * .8, TINTE[i]); c.lineWidth = 1.15; DISEGNI[i](c, w, h, t); }));
  const scrivi = () => { box.style.gridTemplateColumns = o.map(v => `minmax(0,${(.19 + Math.max(0, v)).toFixed(4)}fr)`).join(' '); };
  const molle = o.map((v, i) => molla(v, x => { o[i] = x; scrivi(); }, { r: 90, a: 17 })), misura = () => box.style.setProperty('--largo', Math.round((box.clientWidth - (stretto.matches ? 18 : 30)) * 1.19 / 1.76) + 'px');
  new ResizeObserver(misura).observe(box); misura();
  return { passo(k) { molle.forEach((m, i) => m.verso(i === k ? 1 : 0)); ante.forEach((a, i) => { a.classList.toggle('on', i === k); scene[i].ferma = i !== k; }); scene[k].disegna(); } };
};

/* ---------- 2. il patto ---------- */
SCENE.patto = s => {
  const CASI = { d: [['Decidere chi può vedere le tue foto.', 'Sapere chi usa i tuoi dati e per quale motivo.'], ['Pubblicare la tua opinione su un film o su una legge.', 'Aprire un blog per parlare di quello che ti interessa.'], ['Essere protetto da insulti e minacce.', 'Chiedere la rimozione di un contenuto offensivo su di te.']], o: [['Chiedere il permesso prima di pubblicare la foto di un amico.', 'Non diffondere i messaggi di una chat privata.'], ['Citare l\'autore di un testo o di un\'immagine.', 'Usare solo la musica e le immagini consentite dalla licenza.'], ['Usare un tono adatto alla situazione.', 'Non scrivere tutto in maiuscolo, perché equivale a gridare.']] }[s.dataset.lato];
  const mazzo = s.querySelector('.mazzo'), nome = s.dataset.lato === 'd' ? 'Diritto' : 'Dovere'; let n = 0;
  const carta = testo => {
    const d = document.createElement('div'), i = n++; d.className = 'mazzo-c'; d.innerHTML = `<canvas></canvas><b>${nome}</b><p>${testo}</p>`; mazzo.append(d);
    scena(d.firstChild, (c, w, h, t) => { c.strokeStyle = iride(c, 0, 0, w, h * .7, [...SU_CARTA.slice(i % 5), ...SU_CARTA.slice(0, i % 5)]); c.lineWidth = .9; rosone(c, w * .5, h * .36, w * .42, { linee: 20, p: 4 + i % 6, q: 9 + i % 6 * 2, dentro: .3, mossa: .1, passi: 420 }, i + t); }); return d;
  };
  const lancia = (d, su, verso) => calmo ? (su || d.remove(), null) : d.animate(su ? [{ transform: `translate(${verso * 60}px,560px) rotate(${verso * 16}deg)`, opacity: 0 }, { transform: `rotate(${(n % 3 - 1) * 2.4}deg)`, opacity: 1 }] : [{ transform: 'none', opacity: 1 }, { transform: `translate(${verso * 420}px,-60px) rotate(${verso * 22}deg)`, opacity: 0 }], { duration: su ? 760 : 480, easing: su ? 'cubic-bezier(.2,1,.32,1)' : 'cubic-bezier(.5,0,.8,.6)', fill: 'both' }).finished.then(() => { if (!su) d.remove(); }).catch(() => {});
  const sgombra = () => [...mazzo.children].forEach((d, i) => lancia(d, false, i % 2 ? 1 : -1));
  const firma = async io => {
    const d = document.createElement('div'); d.className = 'foglio'; d.innerHTML = '<h4>Diritti e doveri in Rete</h4><ul><li>La mia privacy<span>diritto</span></li><li>La privacy degli altri<span>dovere</span></li><li>Esprimere le mie idee<span>diritto</span></li><li>Citare gli autori<span>dovere</span></li><li>Essere rispettato<span>diritto</span></li></ul><canvas></canvas>'; mazzo.append(d); lancia(d, true, 1); let segni = [];
    const q = scena(d.querySelector('canvas'), (c, w, h) => { c.strokeStyle = '#241b8c'; c.lineWidth = 3.4; tratto(c, segni, 0, h * .1, w * .86, h * .84); }, { ferma: true }); if (calmo) { segni = FIRMA_TIPO; q.disegna(); return; }
    if (await io.asp(1300)) { segni = []; for (const f of FIRMA_TIPO) { const t = []; segni.push(t); for (let i = 1; i < f.length; i++) for (let u = 0; u < 5; u++) { t.push([mix(f[i - 1][0], f[i][0], u / 5), mix(f[i - 1][1], f[i][1], u / 5)]); q.disegna(); if (!await io.asp(17)) return; } t.push(f[f.length - 1]); } q.disegna(); }
  };
  return { async passo(k, io) {
    sgombra(); if (k === 3) return firma(io);
    for (let i = 0; ; i++) { const d = carta(CASI[k][i % 2]); lancia(d, true, i % 2 ? 1 : -1); if (!await io.asp(1050)) return; const b = d.querySelector('b'); b.style.opacity = 1; if (calmo) return; b.animate([{ transform: 'scale(2.6)', opacity: 0 }, { transform: 'scale(.94)', opacity: 1, offset: .7 }, { transform: 'none', opacity: 1 }], { duration: 300, easing: 'ease-in' }); if (!await io.asp(3900)) return; lancia(d, false, i % 2 ? -1 : 1); }
  }, esci: () => { mazzo.innerHTML = ''; } };
};

/* ---------- 3. chi controlla ---------- */
SCENE.filtro = s => {
  const k = s.querySelector('canvas'), F = []; let modo = 0, muro = 1, uguali = 0, conta = 0, seme = 0; const mM = molla(1, v => { muro = v; }), mU = molla(0, v => { uguali = cl(v); }, { r: 40, a: 13 }), COL = [73, 90, 214];
  scena(k, (c, w, h, t, dt) => {
    const X = w * .5, st = w < 700, fw = st ? 44 : 78, fh = st ? 56 : 98, y0 = h * .14, y1 = h * .9; conta += dt * (st ? 1.7 : 2.6);
    while (conta > 1) { conta--; seme++; F.push({ x: -fw, y: mix(y0 + fh * .6, y1 - fh * .6, (seme * .381966) % 1), v: w * (.13 + seme * .618 % .05), falso: seme % 5 < 3, a: 1, giu: 0, r: (seme * .7 % 1 - .5) * .24, s: seme }); }
    if (muro > .02) { c.save(); c.translate(X, (y0 + y1) / 2); c.rotate(Math.PI / 2); c.globalAlpha = cl(muro); c.strokeStyle = iride(c, -h * .4, 0, h * .4, 0, SU_CARTA); c.lineWidth = 1.1; fascia(c, -(y1 - y0) / 2 * muro, (y1 - y0) / 2 * muro, 0, st ? 34 : 64, { linee: 14, onde: 7, pancia: 4, passo: 4 }, t * 4); c.restore(); }
    for (let i = F.length - 1; i >= 0; i--) {
      const f = F[i]; if (!f.giu && !f.ok && f.x > X - fw * .6) { if (f.falso && muro > .5) f.giu = 1; else f.ok = 1; }
      if (f.giu) { f.giu += dt; f.y += f.giu * f.giu * 260 * dt; f.x -= 40 * dt; f.r -= dt * 1.6; f.a = cl(1.9 - f.giu * 1.5); } else f.x += f.v * dt; if (f.x > w + fw || f.a <= 0) { F.splice(i, 1); continue; }
      const rosso = f.falso ? 1 - uguali : 0; c.save(); c.globalAlpha = f.a * cl(f.x / fw + .1) * cl((w - f.x) / fw + .1); c.translate(f.x, f.y + Math.sin(t + f.s) * 4); c.rotate(f.r + Math.sin(t * .8 + f.s) * .03);
      c.shadowColor = 'rgba(23,19,63,.2)'; c.shadowBlur = 14; c.shadowOffsetY = 6; c.fillStyle = '#fffdf9'; tondo(c, -fw / 2, -fh / 2, fw, fh, 7); c.fill(); c.shadowColor = 'transparent'; c.lineWidth = 1.5; c.strokeStyle = rosso > .5 ? ROSSO : INK; c.stroke();
      c.fillStyle = `rgb(${mix(COL[0], 212, rosso)},${mix(COL[1], 18, rosso)},${mix(COL[2], 62, rosso)})`; c.fillRect(-fw * .36, -fh * .36, fw * .72, fh * .24); c.fillStyle = 'rgba(23,19,63,.5)'; for (let q = 0; q < 4; q++) c.fillRect(-fw * .36, fh * (.0 + q * .1), fw * (q === 3 ? .4 : .72), Math.max(2, fh * .028));
      if (f.giu) { c.strokeStyle = ROSSO; c.lineWidth = 5; c.beginPath(); c.moveTo(-fw * .4, -fh * .4); c.lineTo(fw * .4, fh * .4); c.moveTo(fw * .4, -fh * .4); c.lineTo(-fw * .4, fh * .4); c.stroke(); } c.restore();
    }
    c.globalAlpha = 1; c.fillStyle = INK; c.font = carattere(620, st ? 14 : 19); c.textAlign = 'left'; c.fillText('Chi scrive', 0, h * .06); c.textAlign = 'right'; c.fillText('Chi legge', w, h * .06); c.textAlign = 'center'; c.fillText(modo ? 'Nessun controllo' : 'Redazione', X, h * .06);
    if (!st) { c.font = carattere(500, 15); c.textAlign = 'left'; const leg = (x, col, tx) => { c.fillStyle = col; c.fillRect(x, h - 13, 13, 13); c.fillStyle = INK; c.fillText(tx, x + 20, h - 1); }; c.globalAlpha = 1 - uguali; leg(0, `rgb(${COL})`, 'notizia verificata'); leg(170, ROSSO, 'notizia falsa'); c.globalAlpha = uguali; if (uguali > .02) { c.fillStyle = INK; c.fillText('Le notizie vere e quelle false hanno lo stesso aspetto.', 0, h - 1); } c.globalAlpha = 1; }
  });
  return { passo(n) { modo = n; mM.verso(n ? 0 : 1); mU.verso(n === 2 ? 1 : 0); } };
};

/* ---------- 3. notizie ---------- */
const NOTIZIE = [ // chi scrive, com'è il profilo, titolo, testo, che cosa vuole davvero, spiegazione, pulsante
  ['Video Virali Ora', 'profilo creato tre giorni fa', 'Guarda subito questo video incredibile', 'Per vederlo devi installare il nostro lettore e concedere tutti i permessi.', 'Voglio entrare nel tuo telefono.', 'Il video non esiste. Serve solo a farti installare un programma dannoso.', 'Scarica il lettore'],
  ['Curiosità Pazzesche', 'contenuto sponsorizzato', 'Dieci trucchi che nessuno ti ha mai raccontato', 'Sei a pagina 1 di 40. Vai avanti per leggere il primo trucco.', 'Voglio farti vedere tanti annunci.', 'Ogni pagina contiene pubblicità. Più pagine apri, più il sito guadagna.'],
  ['anonimo_terzo_piano', 'profilo senza foto', 'Il mio vicino è un ladro', 'Lo sanno tutti nel palazzo. Fate girare questo messaggio.', 'Voglio vendicarmi del mio vicino.', 'Chi scrive ha litigato con il vicino per il parcheggio e non ha nessuna prova.'],
  ['La Voce Arrabbiata', 'pagina politica', 'Il partito avversario vuole abolire la domenica', 'È una vergogna. Condividi se anche tu sei arrabbiato.', 'Voglio portarti dalla mia parte.', 'La notizia non cita nessun documento. Serve a far arrabbiare chi legge.'],
  ['Istituto Studi Cremosi', 'pagina di ricerca', 'Uno studio dimostra che solo la nostra crema funziona', 'Tutte le altre creme sono inutili. Ordina subito la tua.', 'Voglio venderti la mia crema.', 'Lo studio è stato pagato dall\'azienda che produce la crema.'],
];
const pubblica = (s, i) => {
  const [chi, che, t, x, verso, perche, tasto] = NOTIZIE[i], q = z => s.querySelector(z); q('.n-conta').textContent = `${i + 1} di 5`;
  q('.faccia').innerHTML = `<div class="chi-e"><canvas></canvas><div>${chi}<span>${che}</span></div></div><h4>${t}</h4><p>${x}</p>${tasto ? `<p class="premi">${tasto}</p>` : ''}<p class="numeri"><span>${num(12400 + i * 7300)} condivisioni</span><span>0 fonti</span></p>`; q('.rovescio').innerHTML = `<small>Che cosa vuole davvero</small><h4>«${verso}»</h4><p>${perche}</p>`;
  scena(q('.faccia canvas'), (c, w, h) => { c.fillStyle = SU_CARTA[i]; c.beginPath(); c.arc(w / 2, h / 2, w / 2, 0, TAU); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = .8; rosone(c, w / 2, h / 2, w * .44, { linee: 7, p: 5 + i, q: 8, dentro: .3, passi: 140 }, i); }, { ferma: true });
};
SCENE.post = s => {
  const p = s.querySelector('.post3d'), gira = si => p.classList.toggle('gira', si);
  return { async passo(k, io, nuova) { if (p.classList.contains('gira') && !nuova) { gira(false); if (!await io.asp(450)) return; } gira(false); pubblica(s, k); if (calmo) return; for (;;) { if (!await io.asp(3600)) return; gira(true); if (!await io.asp(4800)) return; gira(false); } } };
};
SCENE.lente = s => {
  const l = s.querySelector('.lente'), t = s.querySelector('.tel'); let k = 0; pubblica(s, 0);
  const MIRE = [['.chi-e', 10, 9], ['.numeri span:first-child', 10, 6], ['.premi', 8, 8], ['.numeri span:last-child', 10, 6]]; // che cosa indicare, margine ai lati, margine sopra e sotto
  // il riquadro sta dentro il telefono e usa le sue misure, quindi si ingrandisce insieme a lui
  const punta = () => { const [dove, x, y] = MIRE[k], a = t.getBoundingClientRect(), z = a.width / t.offsetWidth || 1, b = s.querySelector(dove).getBoundingClientRect(); l.style.translate = `${(b.left - a.left) / z - x}px ${(b.top - a.top) / z - y}px`; l.style.width = b.width / z + x * 2 + 'px'; l.style.height = b.height / z + y * 2 + 'px'; };
  const pulsa = () => { const w = l.offsetWidth, h = l.offsetHeight; l.animate([{ scale: '1 1' }, { scale: `${1 + 8 / w} ${1 + 8 / h}` }, { scale: '1 1' }], { duration: 620, easing: 'ease-in-out' }); };
  new ResizeObserver(() => { if (l.classList.contains('su')) punta(); }).observe(s.querySelector('.chi-e'));
  return { async passo(n, io, nuova) { k = n; if (nuova) { l.classList.remove('su'); if (!await io.asp(900)) return; } punta(); l.offsetWidth; l.classList.add('su'); for (;;) { if (calmo || !await io.asp(1900)) return; pulsa(); } } };
};

/* ---------- 4. difese ---------- */
SCENE.muro = s => {
  const k = s.querySelector('canvas'), P = []; let acceso = true, respinti = 0, entrati = 0, male = 0, conta = 0, forza = 1; const colpi = [], mf = molla(1, v => { forza = v; });
  scena(k, (c, w, h, t, dt) => {
    const X = w * .54, N = [w * .82, h * .54], R = Math.min(h * .33, w * .13); c.globalCompositeOperation = 'lighter';
    conta += dt * (w < 700 ? 13 : 24); while (conta > 1) { conta--; const cattivo = Math.random() < .58; P.push({ x: -10, y: h * (.1 + Math.random() * .84), vx: 130 + Math.random() * 150, vy: 0, k: cattivo, a: 1, d: 0, s: Math.random() * 9 }); }
    // rete pubblica: maglia che ondeggia
    c.strokeStyle = iride(c, 0, 0, X, 0, ['rgba(255,99,184,.0)', 'rgba(165,120,255,.42)', 'rgba(165,120,255,.1)']); c.lineWidth = .8; for (let i = 0; i < 3; i++) fascia(c, 0, X, h * (.25 + i * .27), h * .42, { linee: 7, onde: 2 + i, pancia: 2, passo: 14 }, t * 2 + i * 4);
    // parete
    const F = cl(forza); if (F > .02) { c.save(); c.translate(X, 0); c.rotate(Math.PI / 2); c.globalAlpha = .25 + .75 * F; c.strokeStyle = FLUO.ciano; c.lineWidth = 1; fascia(c, 0, h * F, 0, 46, { linee: 12, onde: h / 46, pancia: 3, passo: 4 }, t * 6); c.restore(); const g = c.createLinearGradient(X - 70, 0, X + 70, 0); g.addColorStop(0, 'transparent'); g.addColorStop(.5, `rgba(73,236,255,${.26 * F})`); g.addColorStop(1, 'transparent'); c.fillStyle = g; c.fillRect(X - 70, 0, 140, h); }
    // rete privata
    male = Math.max(0, male - dt * .35); c.strokeStyle = male > .05 ? `color-mix(in oklab,${FLUO.arancio} ${cl(male) * 100}%,${FLUO.ciano})` : FLUO.ciano; c.lineWidth = 1; rosone(c, N[0] + (male > .3 ? Math.sin(t * 40) * male * 2 : 0), N[1], R, { linee: 16, p: 6, q: 13, dentro: .42, mossa: .08, passi: 270 }, t); rosone(c, ...N, R * .36, { linee: 9, p: 5, q: 8, dentro: .2, passi: 160 }, -t);
    for (let i = P.length - 1; i >= 0; i--) {
      const p = P[i]; p.x += p.vx * dt; p.y += p.vy * dt + Math.sin(t * 2 + p.s) * .25;
      if (!p.d && p.x > X - 14) { if (p.k && forza > .5) { p.d = 2; p.vx = -p.vx * .7; p.vy = (Math.random() - .5) * 220; respinti++; colpi.push([X - 12, p.y, 0]); } else p.d = 1; }
      if (p.d === 1) { const dx = N[0] - p.x, dy = N[1] - p.y, d = Math.hypot(dx, dy) || 1; p.vx += dx / d * 520 * dt; p.vy += dy / d * 520 * dt; if (d < R * .55) { if (p.k) { male = Math.min(1.3, male + .22); entrati++; } P.splice(i, 1); continue; } }
      if (p.d === 2) p.a -= dt * .8; if (p.a <= 0 || p.x > w + 20) { P.splice(i, 1); continue; }
      c.globalAlpha = p.a; c.strokeStyle = c.fillStyle = p.k ? FLUO.arancio : FLUO.ciano; c.lineWidth = 2; c.beginPath(); c.moveTo(p.x, p.y); c.lineTo(p.x - p.vx * .09, p.y - p.vy * .09); c.stroke(); c.beginPath(); if (p.k) { c.moveTo(p.x + 6, p.y); c.lineTo(p.x, p.y - 6); c.lineTo(p.x - 6, p.y); c.lineTo(p.x, p.y + 6); } else c.arc(p.x, p.y, 4, 0, TAU); c.fill();
    }
    for (let i = colpi.length - 1; i >= 0; i--) { const k = colpi[i]; k[2] += dt * 2.6; if (k[2] > 1) { colpi.splice(i, 1); continue; } c.globalAlpha = 1 - k[2]; c.strokeStyle = FLUO.arancio; c.lineWidth = 1.6; c.beginPath(); c.arc(k[0], k[1], 4 + k[2] * 26, 0, TAU); c.stroke(); }
    c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; c.font = carattere(600, 15); c.textAlign = 'right'; c.fillStyle = '#efeaff'; c.fillText(acceso ? `${num(respinti)} accessi bloccati` : `${num(entrati)} accessi non autorizzati`, X - 38, h - 12);
  });
  const metti = si => { if (si === acceso) return; acceso = si; mf.verso(si ? 1 : 0); entrati = 0; };
  return { async passo(n, io) { metti(true); if (n < 2) return; for (;;) { if (!await io.asp(500)) return; metti(false); if (calmo || !await io.asp(6500)) return; metti(true); if (!await io.asp(3800)) return; } } };
};
{
  const SPECIE = {
    virus(c, w, h, t) {
      const cx = w / 2, cy = h / 2, m = Math.min(w, h), R = m * .19, q = m * .1, tot = (t * 3.2) % 44; let n = 0;
      for (let j = -3; j <= 3; j++) for (let i = -3; i <= 3; i++) { if (Math.hypot(i, j) < 2.2) continue; const preso = (i * 13 + j * 29 + 200) % 37 < tot; c.strokeStyle = preso ? FLUO.arancio : 'rgba(165,140,255,.55)'; c.lineWidth = 1.2; const x = cx + i * q * 1.3 - q / 2, y = cy + j * q * 1.3 - q / 2; c.strokeRect(x, y, q, q); if (preso) rosone(c, x + q / 2, y + q / 2, q * .42, { linee: 4, p: 6, q: 5, dentro: .3, passi: 60 }, t); n++; }
      lume(c, FLUO.arancio, .9, () => { rosone(c, cx, cy, R, { linee: 8, p: 7, q: 11, dentro: .35, mossa: .06 + .03 * Math.sin(t * 2), passi: 260 }, t * 3); c.beginPath(); for (let i = 0; i < 14; i++) { const a = i / 14 * TAU + t * .25, l = R * (1.32 + .07 * Math.sin(t * 3 + i * 2)); c.moveTo(cx + Math.cos(a) * R, cy + Math.sin(a) * R); c.lineTo(cx + Math.cos(a) * l, cy + Math.sin(a) * l); c.moveTo(cx + Math.cos(a) * (l + 8), cy + Math.sin(a) * (l + 8)); c.arc(cx + Math.cos(a) * (l + 4), cy + Math.sin(a) * (l + 4), 4, a, a + TAU); } c.stroke(); });
    },
    // Un cavallo di legno inciso, che da fuori sembra un regalo. Si apre lo sportello e ne escono i malware.
    trojan(c, w, h, t, dt, k) {
      const m = Math.min(w, h), alto = m * .8, lato = alto * BUSTI.w / BUSTI.h, u = lato / BUSTI.w, x0 = w / 2 - lato / 2, y0 = h / 2 - alto * .54, d = Math.min(2, devicePixelRatio || 1), giro = calmo ? 9 : k.eta;
      const liscio = v => v * v * (3 - 2 * v), apre = liscio(cl((giro - 1) / .7)), X = x => x0 + x * u, Y = y => y0 + y * u;
      if (!k.cavallo && !k.attesa) { k.attesa = true; figura('cavallo').then ? figura('cavallo').then(f => { k.cavallo = f; }) : k.cavallo = figura('cavallo'); }
      if (!k.cavallo) return;
      if (k.misura !== Math.round(lato * d)) {
        k.misura = Math.round(lato * d); const T = k.tela ||= document.createElement('canvas'), g = T.getContext('2d'), righe = cl(Math.round(alto / 5.2), 46, 104); T.width = Math.ceil(lato * d); T.height = Math.ceil(alto * d); g.setTransform(d, 0, 0, d, 0, 0);
        g.fillStyle = '#0d0730'; incidi(g, k.cavallo, 0, 0, lato, { righe, pieno: 'sagoma' }); g.fillStyle = iride(g, 0, 0, lato, alto, [FLUO.ciano, '#8f8bff']); incidi(g, k.cavallo, 0, 0, lato, { righe, trama: false });
      }
      c.globalCompositeOperation = 'source-over'; c.drawImage(k.tela, x0, y0, lato, alto);
      const [sx, sy, sw, sh] = [X(108), Y(172), 58 * u, 50 * u], bx = sx + sw / 2, by = sy + sh / 2;
      c.save(); c.beginPath(); c.rect(sx, sy, sw, sh); c.fillStyle = '#0b0626'; c.fill(); c.clip(); c.globalCompositeOperation = 'lighter'; const lume2 = c.createRadialGradient(bx, sy + sh, 0, bx, sy + sh, sw * 1.15); lume2.addColorStop(0, `rgba(255,125,71,${.95 * apre})`); lume2.addColorStop(1, 'rgba(255,125,71,0)'); c.fillStyle = lume2; c.fillRect(sx, sy, sw, sh); c.restore();
      // sportello: ruota sul lato basso e scende come una rampa
      const ang = apre * 2.5, ex = Math.cos(ang) * sh, largo = sw * (.5 + .13 * Math.sin(ang)), py = sy + sh; c.beginPath(); c.moveTo(sx, py); c.lineTo(bx - largo, py - ex); c.lineTo(bx + largo, py - ex); c.lineTo(sx + sw, py); c.closePath(); c.fillStyle = '#150b45'; c.fill();
      c.strokeStyle = FLUO.ciano; c.lineWidth = Math.max(1, m * .0022); c.lineJoin = 'round'; c.stroke(); c.beginPath(); for (let i = 1; i < 6; i++) { const f = i / 6; c.moveTo(sx + sw * f, py); c.lineTo(bx - largo + largo * 2 * f, py - ex); } c.globalAlpha = .55; c.stroke(); c.globalAlpha = 1; c.strokeRect(sx, sy, sw, sh);
      // i malware escono uno alla volta e restano sospesi attorno al cavallo
      const POSTI = [[-.33, -.2], [-.17, -.33], [.36, .02], [-.39, .05], [.36, -.24], [.37, .2]];
      POSTI.forEach(([px, py], i) => {
        const e = 1 - (1 - cl((giro - 1.5 - i * .16) / 1.3)) ** 3; if (e <= 0) return;
        const tx = w / 2 + px * m, ty = h / 2 + py * m, qx = mix(bx, tx, .5) + (i % 2 ? 1 : -1) * m * .04, qy = Math.max(by, ty) + m * .06, a = 1 - e, x = a * a * bx + 2 * a * e * qx + e * e * tx + Math.sin(t * 1.1 + i * 2) * m * .008 * e, y = a * a * by + 2 * a * e * qy + e * e * ty + Math.cos(t * 1.3 + i) * m * .01 * e, R = m * .042 * (.35 + .65 * e);
        lume(c, FLUO.arancio, .9, () => { rosone(c, x, y, R, { linee: 6, p: 7, q: 6, dentro: .32, mossa: .08, passi: 90 }, t * 3 + i); c.beginPath(); for (let n = 0; n < 9; n++) { const b = n / 9 * TAU + t * .4 + i, l = R * 1.42, g = Math.max(1.4, R * .1); c.moveTo(x + Math.cos(b) * R * 1.04, y + Math.sin(b) * R * 1.04); c.lineTo(x + Math.cos(b) * l, y + Math.sin(b) * l); c.moveTo(x + Math.cos(b) * (l + g) + g, y + Math.sin(b) * (l + g)); c.arc(x + Math.cos(b) * (l + g), y + Math.sin(b) * (l + g), g, 0, TAU); } c.stroke(); });
      });
      c.font = carattere(600, Math.max(14, m * .034)); c.textAlign = 'center'; const base = Y(364) + Math.max(26, m * .06);
      c.globalAlpha = 1 - cl(apre * 2.5); c.fillStyle = '#efeaff'; c.fillText('Sembra un programma utile', w / 2, base); c.globalAlpha = cl(apre * 2.5 - 1.5); c.fillStyle = FLUO.arancio; c.fillText('Contiene un malware', w / 2, base); c.globalAlpha = 1;
    },
    worm(c, w, h, t) {
      const cx = w / 2, cy = h / 2, A = w * .31, B = h * .29, via = a => [cx + Math.cos(a) * A, cy + Math.sin(a) * B + Math.sin(a * 3) * h * .035], testa = t * 1.15, m = Math.min(w, h);
      c.setLineDash([4, 7]); c.strokeStyle = 'rgba(165,140,255,.7)'; c.lineWidth = 1.2; c.beginPath(); for (let i = 0; i <= 60; i++) c.lineTo(...via(i / 60 * TAU)); c.stroke(); c.setLineDash([]);
      for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + .4, [x, y] = via(a), d = ((testa - a) % TAU + TAU) % TAU, preso = d < 2.4, q = m * .115; c.fillStyle = '#0b0626'; c.fillRect(x - q, y - q * .75, q * 2, q * 1.5); lume(c, preso ? FLUO.arancio : FLUO.ciano, 1.3, () => { c.strokeRect(x - q, y - q * .75, q * 2, q * 1.3); c.beginPath(); for (let k = 1; k < 6; k++) { c.moveTo(x - q * .8, y - q * .75 + k * q * .21); c.lineTo(x - q * .8 + q * 1.6 * (preso ? (Math.sin(k * 7 + t * 9) * .5 + .5) : (.9 - k * .1)), y - q * .75 + k * q * .21); } c.moveTo(x - q * .5, y + q * .75); c.lineTo(x + q * .5, y + q * .75); c.stroke(); }); }
      lume(c, FLUO.rosa, 1.3, () => { for (let i = 15; i >= 0; i--) { const [x, y] = via(testa - i * .085), r = m * (.052 - i * .0021) * (1 + .1 * Math.sin(t * 8 - i)); c.beginPath(); c.arc(x, y, r, 0, TAU); c.moveTo(x + r * .55, y); c.arc(x, y, r * .55, 0, TAU); c.stroke(); } });
    },
    spyware(c, w, h, t, dt, k) {
      const cx = w / 2, cy = h / 2, m = Math.min(w, h), dx = Math.sin(t * .9), dy = Math.sin(t * .6) * .6;
      k.sx = mix(k.sx || 0, dx, .1); k.sy = mix(k.sy || 0, dy, .1); const f = (t % 4.6) / .26, ap = f < 1 ? Math.abs(f * 2 - 1) : 1, L = m * .43, K = m * .5 * ap, x = cx + k.sx * m * .13, y = cy + k.sy * m * .08;
      const palp = z => { c.moveTo(cx - L, cy); c.quadraticCurveTo(cx, cy - K * z, cx + L, cy); c.quadraticCurveTo(cx, cy + K * z, cx - L, cy); };
      c.save(); c.beginPath(); palp(1); c.clip(); lume(c, FLUO.lime, .85, () => rosone(c, x, y, m * .185, { linee: 9, p: 12, q: 9, dentro: .42, mossa: .05, passi: 320 }, t)); c.fillStyle = FLUO.lime; c.beginPath(); c.arc(x, y, m * (.055 + .012 * Math.sin(t * 1.7)), 0, TAU); c.fill(); c.restore();
      lume(c, FLUO.ciano, 1.2, () => { c.beginPath(); for (let i = 0; i < 7; i++) palp(1 + i * .1 * ap); c.stroke(); });
    },
  };
  SCENE.malware = s => {
    const ORDINE = ['virus', 'trojan', 'worm', 'spyware']; let ora = 'virus', prima = '', q = 1; const m = molla(1, v => { q = cl(v); }, { r: 60, a: 15.5 }); m.eta = 0; const cambia = x => { if (x === ora) return; prima = ora; ora = x; m.eta = 0; m.salta(0); m.verso(1); };
    scena(s.querySelector('canvas'), (c, w, h, t, dt) => { m.eta += dt; const R = Math.min(w, h) * .49, disegna = (x, a) => { c.save(); const z = .8 + .2 * a, l = Math.min(w, h * 1.1); c.translate(w / 2, h / 2); c.scale(z, z); c.translate(-l / 2, -h / 2); c.filter = 'none'; SPECIE[x](c, l, h, t + 2, dt, m); c.restore(); }; c.globalCompositeOperation = 'lighter'; if (q < .5 && prima) disegna(prima, 1 - q * 2); else disegna(ora, q * 2 - 1); if (q < 1) { c.globalCompositeOperation = 'destination-in'; c.fillStyle = `rgba(0,0,0,${Math.abs(q * 2 - 1)})`; c.fillRect(0, 0, w, h); } // sfuma solo il disegno, lo sfondo resta com'è
      c.globalCompositeOperation = 'destination-over'; c.strokeStyle = 'rgba(140,110,255,.3)'; c.lineWidth = .8; rosone(c, w / 2, h / 2, R, { linee: 14, p: 9, q: 20, dentro: .9, mossa: .02, passi: 420 }, t); c.globalCompositeOperation = 'source-over'; });
    return { async passo(k, io) { if (k) return cambia(ORDINE[k - 1]); for (let i = 0; ; i++) { cambia(ORDINE[i % 4]); if (calmo || !await io.asp(3000)) return; } } };
  };
}
SCENE.esca = s => {
  const q = z => s.querySelector(z), V = q('.vera'), C = q('.copia'), M = q('.posta'), L = q('.ladro'), F = q('.freccia'), U = q('.e-u'), P = q('.e-p'), cop = L.querySelector('span'), posa = (e, x, y, z = 1) => { e.style.setProperty('--x', x + 'px'); e.style.setProperty('--y', y + 'px'); e.style.setProperty('--q', z); }, via = (e, si) => e.classList.toggle('via', si);
  const batti = async (e, t, io) => { for (let i = 1; i <= t.length; i++) { e.textContent = t.slice(0, i); if (!await io.asp(70)) return false; } return true; }, tasto = (e, x, y, z) => { const b = e.querySelector('em'), W = e.offsetWidth / 2, H = e.offsetHeight / 2; posa(F, x + W + (b.offsetLeft + b.offsetWidth * .6 - W) * z - 3.4, y + H + (b.offsetTop + b.offsetHeight * .62 - H) * z - 2.3); }; // la punta della freccia finisce sul pulsante, dovunque sia la finestra
  const premi = async (e, io) => { const x = [F, e.querySelector('em')]; x.forEach(v => v.classList.add('giu')); const si = await io.asp(190); x.forEach(v => v.classList.remove('giu')); return si; };
  return { async passo(k, io) {
    U.textContent = P.textContent = cop.textContent = ''; via(L, k < 2); via(M, k === 0); via(F, k === 0); via(V, k === 1); via(C, k === 1);
    if (k === 0) { posa(V, 155, 110); posa(C, 155, 110); via(C, true); if (!await io.asp(1100)) return; via(C, false); posa(V, 0, 20, .96); posa(C, 306, 200, .96); }
    if (k === 1) { posa(M, 155, 620, .7); posa(C, 300, 190, .8); posa(F, 560, 520); if (!await io.asp(calmo ? 0 : 120)) return; posa(M, 155, 120, 1.12); if (!await io.asp(1500)) return; tasto(M, 155, 120, 1.12); if (!await io.asp(1250)) return; if (!await premi(M, io) || calmo || !await io.asp(420)) return; via(C, false); posa(C, 300, 150, .92); posa(M, 10, 60, .92); posa(F, 520, 482); }
    if (k === 2) { via(V, true); via(M, true); posa(C, 180, 0, 1.06); posa(F, 520, 380); if (!await io.asp(1000)) return; if (!await batti(U, 'marta.rossi', io) || !await batti(P, '••••••••••', io)) return; tasto(C, 180, 0, 1.06); if (!await io.asp(1250)) return; if (!await premi(C, io) || !await io.asp(380)) return; await batti(cop, 'marta.rossi\ncaffe2008', io); }
  } };
};
SCENE.lampada = s => {
  const box = s.querySelector('.lettera'), r = s.querySelector('.raggio'), I = tutti('.ind', s), ordine = [0, 1, I.findIndex(e => e.dataset.o === '2'), I.findIndex(e => e.dataset.o === '3'), I.findIndex(e => e.dataset.o === '4'), I.findIndex(e => e.dataset.o === '5')];
  const centro = e => { const a = box.getBoundingClientRect(), z = a.width / box.offsetWidth || 1, b = e.getBoundingClientRect(); return [(b.left + b.width / 2 - a.left) / z, (b.top + b.height / 2 - a.top) / z]; }, va = (x, y) => { r.style.transform = `translate(${x}px,${y}px)`; };
  return { async passo(k, io, nuova) {
    I.forEach(e => e.classList.remove('su')); ordine.forEach((o, i) => I[o].classList.toggle('ok', i < k)); if (nuova && !calmo) { va(box.offsetWidth * .9, box.offsetHeight * .9); if (!await io.asp(500)) return; }
    const e = I[ordine[k]]; for (;;) { const [x, y] = centro(e); va(x, y); if (!await io.asp(650)) return; e.classList.add('su'); if (calmo || !await io.asp(2400)) return; va(x + 26, y - 18); if (!await io.asp(1300)) return; va(x - 30, y + 14); if (!await io.asp(1300)) return; }
  } };
};

/* ---------- 5. cinque corde reggono la carta ---------- */
SCENE.corde = s => {
  const etichette = tutti('.cavi li', s), sis = s.querySelector('.stato-sis'), S = 11, TAGLIO = 4; let corde = [], ang = [], tagliate = new Set(), W = 0, H = 0, terra = 0, dim = '', resto = 0;
  const p = (x, y, m = 1) => ({ x, y, px: x, py: y, m });
  const monta = (w, h) => {
    dim = w + 'x' + h; W = Math.min(w * .74, h * .52 * CW / CH); H = W * CH / CW; const x0 = (w - W) / 2, y0 = h * .3; terra = y0 + H * 1.11;
    ang = [p(x0, y0, .12), p(x0 + W, y0, .12), p(x0 + W, y0 + H, .12), p(x0, y0 + H, .12)];
    corde = etichette.map((_, i) => { const ax = w * (.1 + i * .2), u = .05 + i * .225, bx = x0 + W * u, pt = Array.from({ length: S + 1 }, (_, k) => p(mix(ax, bx, k / S), mix(0, y0, k / S))); pt[0].m = 0; return { u, pt, l: Math.hypot(bx - ax, y0) / S * 1.004, rotta: tagliate.has(i) }; });
    if (tagliate.size) { for (let i = 0; i < 460; i++) fisica(1 / 120); [...ang, ...corde.flatMap(c => c.pt)].forEach(q => { q.px = q.x; q.py = q.y; }); } // si apre già ferma, senza rifare la caduta
  };
  const lega = (a, b, l) => { const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1e-6, m = a.m + b.m; if (!m) return; const f = (d - l) / d / m; a.x += dx * f * a.m; a.y += dy * f * a.m; b.x -= dx * f * b.m; b.y -= dy * f * b.m; };
  const fisica = dt => {
    const g = 1700 * dt * dt, muovi = q => { if (!q.m) return; const vx = (q.x - q.px) * .994, vy = (q.y - q.py) * .994; q.px = q.x; q.py = q.y; q.x += vx; q.y += vy + g; };
    ang.forEach(muovi); corde.forEach(c => c.pt.forEach(muovi)); const D = Math.hypot(W, H);
    for (let n = 0; n < 16; n++) {
      corde.forEach(c => {
        for (let k = 0; k < S; k++) if (!(c.rotta && k === TAGLIO)) { const a = c.pt[k], b = c.pt[k + 1], d = Math.hypot(b.x - a.x, b.y - a.y); if (d > c.l) lega(a, b, c.l); }
        const e = c.pt[S], [A, B] = ang, u = c.u, tx = mix(A.x, B.x, u), ty = mix(A.y, B.y, u), wa = (1 - u) * A.m, wb = u * B.m, s = (1 - u) * wa + u * wb + e.m, dx = (e.x - tx) / s, dy = (e.y - ty) / s; A.x += dx * wa; A.y += dy * wa; B.x += dx * wb; B.y += dy * wb; e.x -= dx * e.m; e.y -= dy * e.m;
      });
      lega(ang[0], ang[1], W); lega(ang[1], ang[2], H); lega(ang[2], ang[3], W); lega(ang[3], ang[0], H); lega(ang[0], ang[2], D); lega(ang[1], ang[3], D); ang.forEach(a => { if (a.y > terra) a.y = terra; });
    }
    ang.forEach(a => { if (a.y > terra - .5) { a.px = mix(a.px, a.x, .3); a.py = mix(a.py, a.y, .6); } }); // il pavimento frena
  };
  const quadro = scena(s.querySelector('canvas'), (c, w, h, t, dt) => {
    if (dim !== w + 'x' + h) monta(w, h); resto += Math.min(dt, .034); while (resto > 0) { fisica(1 / 120); resto -= 1 / 120; }
    c.lineJoin = c.lineCap = 'round';
    corde.forEach(k => [k.rotta ? [0, TAGLIO] : [0, S], ...(k.rotta ? [[TAGLIO + 1, S]] : [])].forEach(([a, b]) => { const via = () => { c.beginPath(); c.moveTo(k.pt[a].x, k.pt[a].y); for (let i = a + 1; i < b; i++) c.quadraticCurveTo(k.pt[i].x, k.pt[i].y, (k.pt[i].x + k.pt[i + 1].x) / 2, (k.pt[i].y + k.pt[i + 1].y) / 2); c.lineTo(k.pt[b].x, k.pt[b].y); }; via(); c.strokeStyle = k.rotta ? ROSSO : INK; c.lineWidth = 6; c.stroke(); via(); c.setLineDash([2, 6]); c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 3; c.stroke(); c.setLineDash([]); }));
    const [A, B, , D] = ang; if (A.y < h + 300) { c.save(); c.transform((B.x - A.x) / W, (B.y - A.y) / W, (D.x - A.x) / H, (D.y - A.y) / H, A.x, A.y); c.save(); c.shadowColor = 'rgba(23,19,63,.35)'; c.shadowBlur = 34; c.shadowOffsetY = 22; c.fillStyle = '#fff'; tondo(c, 0, 0, W, H, W * .037); c.fill(); c.restore(); c.save(); tondo(c, 0, 0, W, H, W * .037); c.clip(); c.imageSmoothingQuality = 'high'; if (CARTA.pronta) c.drawImage(CARTA.tele[0], 0, 0, W, H); c.restore(); c.lineWidth = 1.5; c.strokeStyle = INK; tondo(c, 0, 0, W, H, W * .037); c.stroke(); c.fillStyle = INK; corde.forEach(k => { c.beginPath(); c.arc(W * k.u, 0, 6, 0, TAU); c.fill(); }); c.restore(); }
  });
  const stampa = () => { const n = tagliate.size; etichette.forEach((k, i) => k.classList.toggle('no', tagliate.has(i))); sis.textContent = n ? 'Sistema non sicuro' : 'Sistema sicuro'; sis.classList.toggle('no', !!n); };
  const taglia = k => { if (tagliate.has(k) || !corde[k]) return; tagliate.add(k); corde[k].rotta = true; corde[k].pt[TAGLIO].px += 5; corde[k].pt[TAGLIO + 1].px -= 5; ang.forEach((a, j) => { a.py -= j % 3 ? 1.4 : -.8; }); quadro.disegna(); stampa(); };
  const mostra = n => { tagliate = new Set(Array.from({ length: n }, (_, i) => i)); dim = ''; quadro.disegna(); stampa(); };
  return { async passo(k, io, nuova) { // a ogni passaggio si stacca un cavo in più, e quelli staccati restano così
    if (calmo || (k && tagliate.size !== k) || (!k && !nuova)) return mostra(Math.min(k + 1, 5)); if (nuova) mostra(0); if (k < 5 && await io.asp(nuova ? 1500 : 700)) taglia(k);
  }, esci: () => { tagliate = new Set(); dim = ''; stampa(); } };
};
