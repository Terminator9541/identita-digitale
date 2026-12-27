'use strict';
/* Scene di identità, autenticazione, SPID e le domande finali. */
const batti = async (e, t, io, ms = 60) => { for (let i = 1; i <= t.length; i++) { e.textContent = t.slice(0, i); if (!await io.asp(ms)) return false; } return true; };

/* ---------- username e password ---------- */
SCENE.tagliando = s => {
  const [A, B] = tutti('.tagliando>div', s), [u, p] = tutti('output', s), T = s.querySelector('.timbro');
  return { async passo(k, io) {
    T.style.opacity = 0; u.textContent = p.textContent = ''; A.classList.toggle('no', k === 1); B.classList.toggle('no', k === 0); if (k === 1) u.textContent = 'marta.rossi'; if (!await io.asp(700)) return;
    if (k !== 1 && !await batti(u, 'marta.rossi', io, 85)) return; if (k && (!await io.asp(300) || !await batti(p, '••••••••••', io, 85))) return;
    if (k === 2) { if (!await io.asp(500)) return; T.style.opacity = 1; if (!calmo) T.animate([{ transform: 'scale(2.4)', opacity: 0 }, { transform: 'scale(.94)', opacity: 1, offset: .7 }, { transform: 'none', opacity: 1 }], { duration: 320, easing: 'ease-in' }); }
  } };
};

/* ---------- quanta identità serve ---------- */
SCENE.modulo = s => {
  const CAMPI = [['Nome', 'Marta Rossi'], ['Username', 'marta.rossi'], ['Password', '••••••••••'], ['Email', 'marta@posta.example'], ['Indirizzo', 'via Magnolie 4'], ['Pagamento', 'carta, finisce con 0000'], ['Codice fiscale', 'XXXXXX00X00X000X'], ['Documento', 'CD 0080 648 A'], ['Firma digitale', 'verificata'], ['Stato di salute', 'allergica ai gatti'], ['Gusti', 'pizza con l\'ananas'], ['Acquisti fatti', 'tre libri, una lampada']], USA = [[], [1, 2, 3], [0, 1, 2, 3, 4, 5], [0, 6, 7, 8]];
  const m = s.querySelector('.modulo'); m.innerHTML = CAMPI.map(([k, v], i) => `<div>${k}<b style="--i:${i}">${v}</b></div>`).join(''); const campi = [...m.children];
  return { async passo(k, io) { campi.forEach((d, i) => d.classList.toggle('via-b', !USA[k].includes(i))); } };
};

/* ---------- ritratto lenticolare ---------- */
SCENE.lenticolare = s => {
  const L = s.querySelector('.lenticolare'), [ka, kb] = tutti('canvas', s), N = s.querySelector('.len-nomi b'), D = s.querySelector('.len-nomi span'); let oggi = null;
  const inclina = v => { v = cl(v); L.style.setProperty('--m', v.toFixed(3)); const o = v > .5; if (o !== oggi) { oggi = o; N.textContent = o ? 'Fido Bianchi' : 'utente_misterioso_42'; D.textContent = o ? 'È un cane di 4 anni e abita a Torino. Ama le palline, segue tre macellerie e ha altri cinque account collegati.' : 'Non si conoscono né il nome vero né la città. Potrebbe essere chiunque, anche un cane.'; } }, m = molla(0, inclina, { r: 44, a: 12 }); inclina(0);
  const fondo = (c, w, h, tinte, p) => { c.strokeStyle = iride(c, 0, 0, w, h, tinte); c.lineWidth = .8; c.globalAlpha = .6; rosone(c, w / 2, h * .33, w * .74, { linee: 26, p, q: p * 2 + 3, dentro: .16, mossa: .05, passi: 620 }, 2); c.globalAlpha = 1; };
  bustiPronti.then(b => {
    scena(ka, (c, w, h) => { fondo(c, w, h, ['#6a55d6', '#2a86c4', '#6a55d6'], 6); c.fillStyle = '#f3f1ff'; incidi(c, b.persona, w * .06, h * .03, w * .88, { righe: 108, pieno: true }); c.fillStyle = INK; incidi(c, b.persona, w * .06, h * .03, w * .88, { righe: 108 }); const bh = w * .88 * BUSTI.h / BUSTI.w; c.fillStyle = INK; c.fillRect(w * (.06 + .88 * .27), h * .03 + bh * .312, w * .88 * .5, bh * .085); }, { ferma: true });
    scena(kb, (c, w, h) => { fondo(c, w, h, ['#e2567c', '#d98a1f', '#2f9e6d'], 7); c.fillStyle = '#fff3ea'; incidi(c, b.cane, w * .06, h * .03, w * .88, { righe: 108, pieno: true }); c.fillStyle = '#5a1030'; incidi(c, b.cane, w * .06, h * .03, w * .88, { righe: 108 }); }, { ferma: true });
  });
  return { async passo(k, io, nuova) { if (nuova && k) { m.salta(0); if (!await io.asp(1200)) return; } m.verso(k); if (calmo) return; for (;;) { if (!await io.asp(3600)) return; m.verso(k ? .72 : .3); if (!await io.asp(900)) return; m.verso(k); } } };
};

/* ---------- tante maschere, o una sola ---------- */
SCENE.maschere = s => {
  const una = s.dataset.modo === 'una', COL = ['#d4123e', '#c96a12', '#0f8f6b', '#2070ae', '#6a55d6'], NOMI = ['fumetti_rari', 'condottiera', 'solo_lettrice', 'cuoca_disperata', 'marta.rossi']; let largo = una ? 0 : 1, rotto = 0, timbri = null, lato0 = 0; const m = molla(largo, v => { largo = v; }, { r: 26, a: 8 }), mr = molla(0, v => { rotto = cl(v); }, { r: 30, a: 10 });
  bustiPronti.then(b => scena(s.querySelector('canvas'), (c, w, h, t) => {
    const lato = Math.round(Math.min(w * .52, h * .6)), alto = lato * BUSTI.h / BUSTI.w, d = Math.min(2, devicePixelRatio || 1);
    if (!timbri || lato !== lato0) { lato0 = lato; timbri = COL.map(col => { const k = document.createElement('canvas'), x = k.getContext('2d'); k.width = lato * d; k.height = alto * d; x.scale(d, d); x.fillStyle = '#fffaf6'; incidi(x, b.persona, 0, 0, lato, { righe: 66, pieno: true }); x.fillStyle = col; incidi(x, b.persona, 0, 0, lato, { righe: 66 }); return k; }); }
    const cx = w / 2, cy = h * .5, Rx = Math.max(0, w / 2 - lato * .4), Ry = Math.max(0, h / 2 - alto * .42), l = cl(largo, 0, 1.1); c.strokeStyle = iride(c, 0, 0, w, h, SU_CARTA); c.globalAlpha = .5; c.lineWidth = .9; rosone(c, cx, cy, Math.min(w, h) * .45, { linee: 20, p: 5, q: 12, dentro: .5, mossa: .1, passi: 460 }, t * 1.4); c.globalAlpha = 1;
    const posti = COL.map((_, i) => { const a = i / 5 * TAU + t * .22 * l; return [i, cx + Math.cos(a) * Rx * l, cy + Math.sin(a) * Ry * l, Math.sin(a), Math.sin(a) + (i === 4 ? 4 * (1 - cl(l * 1.4)) : 0)]; }).sort((a, b) => a[4] - b[4]), posa = ([i, x, y, z], f2) => { const f = mix(1.22, .68 + z * .1, cl(l)); c.save(); c.translate(x, y); c.rotate(rotto * Math.sin(t * 3 + i * 2) * .16); c.scale(f, f); f2(i, f); c.restore(); };
    posti.forEach(p => posa(p, i => {
      if (rotto > .02) { const n = 7; for (let q = 0; q < n; q++) c.drawImage(timbri[i], 0, timbri[i].height * q / n, timbri[i].width, timbri[i].height / n, -lato / 2 + Math.sin(t * 2.4 + q * 1.9 + i) * rotto * lato * .1, -alto / 2 + alto * q / n, lato, alto / n + .6); } else c.drawImage(timbri[i], -lato / 2, -alto / 2, lato, alto);
    }));
    posti.forEach(p => posa(p, (i, f) => {
      if (l > .25 || i === 4) { const px = Math.max(12, lato * .062) / f * (l > .5 ? 1 : 1.2), tx = i === 4 && l < .5 ? 'Marta Rossi' : NOMI[i]; c.font = carattere(620, px); const g = c.measureText(tx).width / 2 + px * .7; c.globalAlpha = l > .25 ? cl(l * 1.6 - .4) : 1 - l * 3; c.fillStyle = COL[i]; tondo(c, -g, alto * .4, g * 2, px * 1.9, px * .95); c.fill(); c.fillStyle = '#fff'; c.textAlign = 'center'; c.fillText(tx, 0, alto * .4 + px * 1.3); c.globalAlpha = 1; } }));
  }));
  return { async passo(k, io, nuova) { mr.verso(!una && k ? 1 : 0); if (!una) { if (nuova && !calmo) { m.salta(0); if (!await io.asp(500)) return; } m.verso(1); return; } if (calmo) return m.salta(k); if (k === 0) { m.salta(1); if (!await io.asp(1400)) return; } m.verso(k); } };
};

/* ---------- tre fattori e un ladro ---------- */
const OMINO = (c, r) => { c.beginPath(); c.arc(0, -r * .15, r * .15, 0, TAU); c.fill(); c.beginPath(); c.arc(0, r * .31, r * .27, Math.PI, 0); c.closePath(); c.fill(); };
SCENE.fattori = s => {
  const SEGNI = {
    tu: OMINO,
    ladro(c, r) { c.beginPath(); c.moveTo(-r * .42, -r * .13); c.quadraticCurveTo(0, -r * .27, r * .42, -r * .13); c.quadraticCurveTo(r * .43, r * .21, r * .19, r * .19); c.quadraticCurveTo(r * .06, r * .16, 0, r * .05); c.quadraticCurveTo(-r * .06, r * .16, -r * .19, r * .19); c.quadraticCurveTo(-r * .43, r * .21, -r * .42, -r * .13); for (const x of [-.2, .2]) { c.moveTo(r * (x + .09), 0); c.ellipse(r * x, 0, r * .09, r * .055, 0, 0, TAU, true); } c.fill(); },
    password(c, r) { for (const x of [-.27, 0, .27]) { c.beginPath(); c.arc(r * x, 0, r * .095, 0, TAU); c.fill(); } },
    telefono(c, r) { c.lineWidth = r * .07; tondo(c, -r * .21, -r * .38, r * .42, r * .76, r * .09); c.stroke(); c.beginPath(); c.moveTo(-r * .06, r * .26); c.lineTo(r * .06, r * .26); c.stroke(); },
    impronta(c, r) { c.lineWidth = r * .05; for (let i = 0; i < 5; i++) { const q = r * (.05 + i * .085), giu = r * (.14 + .05 * (i % 2)); c.beginPath(); c.moveTo(-q, giu + (i === 4 ? -r * .12 : 0)); c.lineTo(-q, 0); c.arc(0, 0, q, Math.PI, 0); c.lineTo(q, giu + r * (i % 2 ? .06 : i === 4 ? -.08 : .14)); c.stroke(); } },
  };
  const TINTE = { tu: ['#7ef0c0', FLUO.ciano], ladro: ['#ff8fa6', ROSSO], password: ['#b9a8ff', '#7a63ff'], telefono: [FLUO.lime, '#4ddb9a'], impronta: ['#ffc56b', FLUO.arancio] };
  tutti('canvas', s).forEach((k, i) => { const x = k.dataset.segno; scena(k, (c, w, h, t) => medaglia(c, w / 2, h / 2, w * .48, SEGNI[x], TINTE[x], t, i % 3), { ferma: i > 1 }); });
  const righe = tutti('.f-prova', s), fine = s.querySelector('.f-fine'), [io1, lui] = fine.querySelectorAll('em'), E = s.querySelector('.esito');
  const SI = '<svg viewBox="0 0 24 24"><path d="M5 12.500l4.500 4.500L19 7.500"/></svg>', NO = '<svg viewBox="0 0 24 24"><path d="M7 7l10 10M17 7L7 17"/></svg>', SERVE = [[0], [0, 1], [0, 2], [0, 1, 2]];
  const FRASI = ['Con la sola password, chi la scopre riesce a entrare.', 'Il ladro conosce la password, ma non ha il telefono.', 'Il ladro conosce la password, ma non ha la tua impronta.', 'Con tre controlli diversi la password da sola non basta.'];
  return { async passo(k, io) {
    tutti('.su', s).forEach(e => e.classList.remove('su')); righe.forEach((r, i) => r.classList.toggle('no', !SERVE[k].includes(i))); E.textContent = FRASI[k]; if (!await io.asp(700)) return;
    for (const i of SERVE[k]) { const [a, b] = righe[i].querySelectorAll('.f-s'); a.innerHTML = SI; a.className = 'f-s ok su'; if (!await io.asp(320)) return; b.innerHTML = i ? NO : SI; b.className = `f-s ${i ? 'ko' : 'ok'} su`; if (!await io.asp(620)) return; }
    io1.classList.add('su'); lui.textContent = k ? 'Bloccato' : 'Entra'; lui.className = k ? 'su' : 'male su';
  } };
};

/* ---------- quante password possibili ---------- */
SCENE.rulli = s => {
  const rulli = s.querySelector('.rulli'), P = s.querySelector('.p-num p'), casella = s.querySelector('.p-caselle'), TIPI = ['abcdefghijkmnpqrstuvwxyz', 'ABCDEFGHJKLMNPQRSTUVWXYZ', '23456789', '!?@#%&*+']; let esempio = '';
  const mostra = (l, tipi) => {
    const a = [26, 52, 62, 95][tipi - 1]; let t, esp = ''; const tot = a ** l; if (tot < 1e15) t = num(tot); else { const e = Math.floor(l * Math.log10(a) + 1e-9); t = (10 ** (l * Math.log10(a) - e)).toLocaleString('it-IT', { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + ' × 10'; esp = String(e); }
    const unita = [...t].reduce((q, c) => q + (/\d/.test(c) ? .62 : c === '×' ? .66 : .28), 0) + esp.length * .36; rulli.style.setProperty('--corpo', Math.min((rulli.clientHeight || 101) / 1.15, (rulli.clientWidth || 560) / unita * .97) + 'px');
    const vecchi = [...rulli.children]; [...t].forEach((c, i) => { let k = vecchi[i]; const cifra = /\d/.test(c); if (!k || k.tagName !== 'SPAN' || k.classList.contains('rullo') !== cifra) { const n = document.createElement('span'); if (cifra) { n.className = 'rullo'; n.innerHTML = '<i>0<br>1<br>2<br>3<br>4<br>5<br>6<br>7<br>8<br>9</i>'; } k ? k.replaceWith(n) : rulli.append(n); k = n; } if (cifra) { const x = `translateY(${-c * 1.15}em)`; if (k.firstChild.style.transform !== x) { k.offsetHeight; k.firstChild.style.transform = x; } } else k.textContent = c; });
    [...rulli.children].slice(t.length).forEach(k => k.remove()); if (esp) { const x = document.createElement('sup'); x.textContent = esp; rulli.append(x); } P.innerHTML = `password possibili, cioè ${a}<sup>${l}</sup>`; tutti('.p-tipi li', s).forEach((e, i) => e.classList.toggle('su', i < tipi)); s.querySelector('.p-barra').style.setProperty('--q', l * Math.log10(a) / 32.200 * 100 + '%');
    const tipo = i => (i * 7 + (i > 2)) % tipi, car = i => { const g = TIPI[tipo(i)]; return g[(i * 11 + 5) % g.length]; }; esempio = Array.from({ length: l }, (_, i) => car(i)); while (casella.children.length > l) casella.lastChild.remove(); esempio.forEach((c, i) => { let e = casella.children[i]; if (!e) { e = document.createElement('i'); casella.append(e); } e.className = 't' + tipo(i); if (e.textContent !== c) { e.textContent = c; if (!calmo) e.animate([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 300 }); } });
  };
  const GIRI = [[[8, 1]], [[8, 1], [8, 2], [8, 3], [8, 4]], [[8, 4], [12, 4], [16, 4]]];
  return { async passo(k, io) { if (calmo) return mostra(...GIRI[k].at(-1)); for (const [l, t] of GIRI[k]) { mostra(l, t); if (!await io.asp(1900)) return; } } };
};

/* ---------- SPID: da tante credenziali a una ---------- */
SCENE.pila = s => {
  const S = ['Fascicolo INPS', 'Prestazioni sanitarie', 'Bollo auto', 'TASI-IMU', 'Scuola'], T = ['#e2567c', '#d98a1f', '#2f9e6d', '#2a86c4', '#6a55d6'], P = [[8, 16, -9], [25, 8, 5], [44, 14, -4], [63, 7, 7], [82, 15, -6], [95, 34, 9], [6, 50, 6], [20, 38, -12], [80, 44, 5], [12, 82, -5], [30, 88, 8], [50, 93, -3], [69, 87, 6], [88, 78, -8], [33, 30, 9], [68, 31, -7], [94, 62, 3], [23, 65, 4]];
  const pila = s.querySelector('.pila'); s.querySelector('.pila-carte').innerHTML = P.map(([x, y, r], i) => `<div class="login" style="--x:${x}%;--y:${y}%;--r:${r}deg;--z:${(i * 37) % 90 - 50}px;--i:${(i * 7) % 18};--c:${T[i % 5]}"><b>${S[i % 5]}</b><span>nome.cognome${i + 1}</span><span>•••••••••</span><em></em></div>`).join('');
  const G = [[.2, .2], [.8, .18], [.17, .68], [.83, .7], [.5, .9]], GS = [[.27, .1], [.66, .24], [.21, .77], [.79, .75], [.5, .91]]; let aperto = 0; // GS: schermo stretto
  s.querySelector('.pila-servizi').innerHTML = S.map((n, i) => `<b style="--x:${G[i][0]};--y:${G[i][1]};--sx:${GS[i][0]};--sy:${GS[i][1]};--i:${i}">${n}</b>`).join('');
  const quadro = scena(s.querySelector('canvas'), (c, w, h, t) => { if (aperto < .005) return; const q = cl(aperto, 0, 1.2), cx = w / 2, cy = h / 2, R = Math.min(w * .46, h * .47); (w < 560 ? GS : G).forEach(([x, y], i) => { const X = mix(cx, x * w, cl(q)), Y = mix(cy, y * h, cl(q)); c.strokeStyle = T[i]; c.lineWidth = 2.5; c.beginPath(); c.moveTo(cx, cy); c.lineTo(X, Y); c.stroke(); const u = (t * .45 + i * .2) % 1; c.fillStyle = T[i]; c.beginPath(); c.arc(mix(cx, X, u), mix(cy, Y, u), 6 * cl(q), 0, TAU); c.fill(); }); c.globalAlpha = cl(q); c.strokeStyle = iride(c, cx - R, cy - R, cx + R, cy + R, SU_CARTA); c.lineWidth = .9; rosone(c, cx, cy, R * q, { linee: 24, p: 5, q: 16, dentro: .3, mossa: .09, passi: 420 }, t * 1.5); c.globalAlpha = 1; });
  const m = molla(0, v => { aperto = v; if (calmo) quadro.disegna(); }, { r: 60, a: 10 });
  return { async passo(k, io, nuova) { if (nuova && k) { pila.classList.remove('ordine'); if (!await io.asp(900)) return; } pila.classList.toggle('ordine', !!k); if (k && !await io.asp(650)) return; m.verso(k ? 1 : 0); }, esci() { pila.classList.remove('ordine'); m.salta(0); } };
};
SCENE.vantaggi = s => {
  const SEGNI = {
    cittadini: OMINO,
    pa(c, r) { c.beginPath(); c.moveTo(-r * .4, -r * .13); c.lineTo(0, -r * .4); c.lineTo(r * .4, -r * .13); c.closePath(); c.fill(); for (const x of [-.26, 0, .26]) c.fillRect(r * (x - .05), -r * .06, r * .1, r * .28); c.fillRect(-r * .38, r * .27, r * .76, r * .1); },
    imprese(c, r) { c.lineWidth = r * .07; tondo(c, -r * .14, -r * .34, r * .28, r * .2, r * .05); c.stroke(); tondo(c, -r * .4, -r * .2, r * .8, r * .54, r * .08); c.fill(); c.globalCompositeOperation = 'destination-out'; c.fillRect(-r * .4, r * .02, r * .8, r * .045); c.globalCompositeOperation = 'source-over'; tondo(c, -r * .06, -r * .02, r * .12, r * .13, r * .03); c.fill(); },
  }, TINTE = { cittadini: ['#7ef0c0', FLUO.ciano], pa: ['#b9a8ff', '#7a63ff'], imprese: ['#ffc56b', FLUO.arancio] };
  tutti('canvas', s).forEach((k, i) => { const x = k.dataset.segno; scena(k, (c, w, h, t) => medaglia(c, w / 2, h / 2, w * .48, SEGNI[x], TINTE[x], t, i), { ferma: true }); });
  const luce = s.querySelector('.v-luce'), R = tutti('.v-riga', s);
  return { passo(k) { luce.style.setProperty('--k', k); R.forEach(r => [...r.children].forEach((c, i) => c.classList.toggle('su', i === k + 1))); } };
};

/* ---------- SPID: tre livelli sul telefono ---------- */
SCENE.telefono = s => {
  const [U, W] = tutti('.acc-c', s), q = x => s.querySelector(x), O = q('.acc-o'), D = q('.acc-d'), N = q('.avviso-otp'), ok = q('.acc-ok'), cifre = tutti('.acc-o b', s), campo = async (c, t, io) => { c.classList.add('on'); const r = await batti(c.lastElementChild, t, io, 60); c.classList.remove('on'); return r; };
  return { async passo(n, io) {
    q('.acc-l').textContent = `livello ${n + 1}`; [U, W].forEach(c => { c.classList.remove('on'); c.lastElementChild.textContent = ''; }); [O, D, N, ok].forEach(e => e.classList.remove('su', 'tocca')); cifre.forEach(c => { c.textContent = ''; }); O.hidden = n === 2;
    if (!await io.asp(900) || !await campo(U, 'marta.rossi', io) || !await io.asp(150) || !await campo(W, '••••••••••', io) || !await io.asp(400)) return;
    if (n === 1) { O.classList.add('su'); if (!await io.asp(600)) return; N.classList.add('su'); if (!await io.asp(1300)) return; for (let i = 0; i < 6; i++) { cifre[i].textContent = '482913'[i]; if (!await io.asp(180)) return; } N.classList.remove('su'); if (!await io.asp(300)) return; }
    if (n === 2) { D.classList.add('su'); if (!await io.asp(700)) return; D.classList.add('tocca'); if (!await io.asp(1800)) return; }
    ok.classList.add('su');
  } };
};

/* ---------- dieci domande ---------- */
SCENE.esame = s => {
  const DOMANDE = [
    ['Un nativo digitale è sempre competente con la tecnologia?', ['Sì, sempre', 'No, serve anche la formazione', 'Solo se possiede un tablet'], 1, 'Essere nati con la tecnologia non basta. Le competenze si imparano.'],
    ['Che cos\'è la netiquette?', ['Un programma per navigare', 'L\'insieme delle regole di buona educazione in Rete', 'Un tipo di malware'], 1, 'Rispettare la netiquette è uno dei doveri di chi usa la Rete.'],
    ['Quale malware sembra un programma utile?', ['Il trojan', 'Il worm', 'Lo spyware'], 0, 'Il trojan viene avviato dall\'utente, che lo crede un programma normale.'],
    ['Che cos\'è il phishing?', ['Un virus molto veloce', 'Un firewall per la posta', 'Una truffa che copia siti o email veri'], 2, 'Il phishing non è un virus. Cerca di convincere l\'utente a consegnare i propri dati.'],
    ['Un file viene modificato senza autorizzazione. Quale proprietà è stata violata?', ['La disponibilità', 'L\'integrità', 'Il non ripudio'], 1, 'L\'integrità protegge i dati dalle modifiche non autorizzate.'],
    ['Giulia nega di aver inviato un messaggio che in realtà ha inviato. Quale proprietà manca?', ['La confidenzialità', 'La disponibilità', 'Il non ripudio'], 2, 'Con il non ripudio, né il mittente né il destinatario possono negare lo scambio.'],
    ['Nella crittografia simmetrica, quante chiavi servono per 5 utenti?', ['5', '10', '25'], 1, 'La formula è n(n−1)/2, quindi 5 × 4 / 2 = 10.'],
    ['Alice vuole che solo Bob possa leggere il messaggio. Quale chiave usa per cifrarlo?', ['La chiave pubblica di Bob', 'La chiave privata di Bob', 'La chiave pubblica di Alice'], 0, 'Un messaggio cifrato con la chiave pubblica di Bob si decifra solo con la sua chiave privata.'],
    ['Quali fattori si usano con una password e un\'impronta digitale?', ['Qualcosa che sai e qualcosa che hai', 'Qualcosa che hai e qualcosa che sei', 'Qualcosa che sai e qualcosa che sei'], 2, 'La password è qualcosa che sai, l\'impronta è qualcosa che sei.'],
    ['Che cosa si aggiunge nel secondo livello di SPID?', ['Un codice valido una sola volta', 'Una seconda carta d\'identità', 'Un antivirus'], 0, 'Oltre alla password serve un codice OTP, che si può usare una sola volta.'],
  ];
  const q = x => s.querySelector(x), tac = q('.tacche'), D = q('.q-d'), R = q('.risposte'), E = q('.esito'), B = q('.btn'); let i = 0, punti = 0; tac.innerHTML = '<i></i>'.repeat(10); const tacche = [...tac.children];
  const mostra = fuoco => {
    B.hidden = true; E.textContent = '';
    if (i === 10) { D.textContent = `Hai dato ${punti} ${punti === 1 ? 'risposta giusta' : 'risposte giuste'} su 10`; R.innerHTML = ''; E.textContent = punti > 7 ? 'Hai superato la prova.' : 'Per superare la prova servono almeno otto risposte giuste. Puoi ripassare gli argomenti e riprovare.'; B.textContent = 'Ricomincia'; B.hidden = false; }
    else { const d = DOMANDE[i]; tacche[i].className = 'ora'; D.textContent = d[0]; R.innerHTML = d[1].map((r, k) => `<button data-r="${k}">${r}</button>`).join(''); }
    if (fuoco) D.focus({ preventScroll: true });
  };
  R.addEventListener('click', e => { const b = e.target.closest('button'); if (!b || b.disabled) return; const d = DOMANDE[i], ok = +b.dataset.r === d[2]; if (ok) { punti++; CARTA.faccia += 2; CARTA.avvia(); } tacche[i].className = ok ? 'si' : 'no'; [...R.children].forEach((x, k) => { x.disabled = true; x.className = k === d[2] ? 'si' : x === b ? 'no' : ''; }); E.textContent = (ok ? 'Risposta giusta. ' : 'Risposta sbagliata. ') + d[3]; B.textContent = i === 9 ? 'Vedi il risultato' : 'Avanti'; B.hidden = false; });
  B.addEventListener('click', () => { if (i === 10) { i = punti = 0; tacche.forEach(t => { t.className = ''; }); } else i++; mostra(true); }); mostra();
  return { prove(misura) { const ora = [D, R, E].map(x => x.innerHTML); DOMANDE.forEach(d => { D.textContent = d[0]; R.innerHTML = d[1].map(r => `<button>${r}</button>`).join(''); E.textContent = 'Risposta sbagliata. ' + d[3]; misura(); }); [D, R, E].forEach((x, k) => { x.innerHTML = ora[k]; }); } };
};
