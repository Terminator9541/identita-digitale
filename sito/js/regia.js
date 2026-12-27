'use strict';
/* La regia: trasforma le sezioni della pagina in una presentazione a tutto schermo.
   La pagina è lunga quanto i passaggi: scorrendo si va avanti e indietro, un passaggio per gesto. */
{
  const radice = document.documentElement, deck = radice.classList.contains('deck'), slide = tutti('.slide'), barra = $('barra');
  const TAPPE = []; slide.forEach((s, i) => { s._p = tutti('.passo', s); s._da = TAPPE.length; for (let k = 0; k < Math.max(1, s._p.length); k++) TAPPE.push([i, k]); });
  const premi = slide.filter(s => s.dataset.el).map(s => [s.dataset.el, s._da + s._p.length - 1]);

  let qui = -1;
  /* ---------- la tua carta: una sola, passa da una slide all'altra ---------- */
  const pronteFont = Promise.all([450, 500, 620, 650].map(p => document.fonts.load(`${p} 40px Inter`))).catch(() => {});
  const mia = new Scheda($('carta-tua'), { zona: document.body, zoom: .43, dati: () => ({ nome: stato.nome, ha: k => stato.fatti.includes(k), modello: qui < 1 }) });
  const rinfresca = async solo => { await pronteFont; await mia.aggiorna(solo); };
  let ultimi = ''; const elementi = n => { // in copertina la carta è completa, poi riparte da zero
    const f = n ? premi.filter(p => p[1] <= n).map(p => p[0]) : Object.keys(ELEMENTI), chiave = (n ? '' : 'tutta') + f.length; if (chiave === ultimi) return; const nuovo = n && n - qui === 1 && f.length > stato.fatti.length; ultimi = chiave; stato.fatti = f;
    if (!nuovo || calmo) { setTimeout(rinfresca, n ? 0 : 320); return; } setTimeout(() => { mia.faccia += 2; mia.avvia(); setTimeout(rinfresca, 330); }, 700); // fa un giro, e torna con l'elemento nuovo
  };
  addEventListener('nome', () => rinfresca(true));
  window.CARTA = mia;

  /* ---------- misure: il testo si adatta allo spazio, come nelle presentazioni ---------- */
  const stretto = matchMedia('(max-width:860px)');
  const viste = s => tutti('.giusto', s).forEach(g => { const v = g.parentNode; g.style.setProperty('--s', Math.min(1.35, .96 * v.clientWidth / g.offsetWidth, .96 * v.clientHeight / g.offsetHeight).toFixed(4)); });
  const adatta = s => {
    if (!deck) { viste(s); return; } const chiave = innerWidth + 'x' + innerHeight; if (s._mis === chiave) { viste(s); return; } s._mis = chiave;
    const t = s.querySelector('.testo'); if (t) {
      const ora = s._p.map(p => p.className), st = getComputedStyle(s), H = s.clientHeight - parseFloat(st.paddingTop) - parseFloat(st.paddingBottom), vista = tutti('.vista', s).find(v => v.clientWidth), tetto = H * (!vista ? 1 : stretto.matches ? .64 : s.classList.contains('larga') ? .44 : 1);
      s.classList.add('misura'); s.style.setProperty('--alto', 'auto'); const alta = () => { let m = t.offsetHeight; s._p.forEach(q => { s._p.forEach(x => x.classList.toggle('ora', x === q)); m = Math.max(m, t.offsetHeight); }); s._regia?.prove?.(() => { m = Math.max(m, t.offsetHeight); }); return m; };
      let k = 1, m; do { s.style.setProperty('--k', k); m = alta(); k -= .04; } while (m > tetto && k > .64);
      s._p.forEach((p, i) => { p.className = ora[i]; }); s.style.setProperty('--alto', Math.min(m, H) + 'px'); s.offsetHeight; s.classList.remove('misura');
    }
    viste(s);
  };

  const guarda = new ResizeObserver(es => es.forEach(e => viste(e.target.closest('.slide')))); tutti('.giusto').forEach(g => guarda.observe(g)); // la scena può riempirsi dopo
  slide.filter(s => s.dataset.scena === 'esame').forEach(s => { s._regia = SCENE.esame(s); }); // serve subito, per misurare tutte le domande

  /* ---------- barra di scorrimento: un tratto per capitolo, lungo quanto i suoi passaggi. Copertina e domande, di un solo passaggio, si uniscono al tratto vicino ---------- */
  const scorri = $('scorri'), tratti = [], nome = n => { const c = slide[TAPPE[n][0]].dataset.cap; return tutti('#nav a').find(a => a.dataset.c === c)?.textContent || 'Inizio'; };
  TAPPE.forEach(([i], n) => { const c = { inizio: 'cittadino', esame: 'spid' }[slide[i].dataset.cap] || slide[i].dataset.cap; if (tratti.at(-1)?.c !== c) tratti.push({ c, da: n, n: 0 }); tratti.at(-1).n++; });
  const sfuma = (T, q) => { const x = q * (T.length - 1), i = Math.min(T.length - 2, Math.floor(x)); return `color-mix(in oklab,${T[i + 1]} ${Math.round((x - i) * 100)}%,${T[i]})`; };
  tratti.forEach((t, i) => { const e = document.createElement('i'), q = i / (tratti.length - 1); t.e = e; e.style.cssText = `flex-grow:${t.n};--giorno:${sfuma(SU_CARTA, q)};--sera:${sfuma(AL_BUIO, q)}`; scorri.insertBefore(e, scorri.querySelector('b')); });
  const segna = n => { if (!scorri.classList.contains('presa')) scorri.style.setProperty('--q', (n + .5) / TAPPE.length); tratti.forEach(t => t.e.style.setProperty('--p', cl((n + .5 - t.da) / t.n, 0, 1))); };

  /* ---------- un passaggio ---------- */
  const scrivi = (n, el) => { el.textContent = n; }; let turno = 0;
  const accendi = (s, si) => { s.classList.toggle('on', si); tutti('canvas', s).forEach(k => k._scena?.mostra(si)); };
  const mostra = n => {
    if (n === qui) return; const [i, k] = TAPPE[n], prima = qui < 0 ? -1 : TAPPE[qui][0], nuova = i !== prima, s = slide[i]; elementi(n); const io = ++turno; radice.dataset.verso = n < qui ? 'su' : 'giu'; qui = n;
    if (nuova) {
      if (prima > -1) { accendi(slide[prima], false); slide[prima]._regia?.esci?.(); }
      slide.forEach((x, j) => x.classList.toggle('passata', j < i));
      const posto = s.querySelector('.posto-carta'); if (posto) posto.append($('carta-tua'));
      adatta(s); s.classList.add('on'); s._regia ??= SCENE[s.dataset.scena]?.(s) || {}; accendi(s, true);
      const cap = s.dataset.cap; tutti('#nav a').forEach(a => a.dataset.c === cap ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
      scrivi(i + 1, $('q-ora')); $('tacchine').innerHTML = s._p.length > 1 ? '<i></i>'.repeat(s._p.length) : '';
    }
    s._p.forEach((p, j) => { p.classList.toggle('ora', j === k); p.classList.toggle('fatto', j < k); p.setAttribute('aria-current', j === k ? 'step' : 'false'); }); s.dataset.k = k;
    [...$('tacchine').children].forEach((t, j) => t.classList.toggle('si', j <= k));
    const tinta = s._regia.tinta?.(k) || s.dataset.tinta; document.body.dataset.tinta = tinta; s.classList.toggle('notte', tinta === 'n'); radice.classList.toggle('buio', tinta === 'n');
    $('filo').style.transform = `scaleX(${n / (TAPPE.length - 1)})`; segna(n); $('indietro').disabled = !n; $('avanti').disabled = n === TAPPE.length - 1;
    const vivo = () => io === turno; s._regia.passo?.(k, { vivo, asp: async ms => { await dorme(ms); return vivo(); } }, nuova);
    clearTimeout(mostra.t); mostra.t = setTimeout(() => { if (!vivo()) return; $('voce').textContent = [nuova && s.querySelector('h1,h2')?.textContent, s._p[k]?.textContent].filter(Boolean).join('. ').replace(/\s+/g, ' '); try { history.replaceState(null, '', '#' + s.id + (k ? '/' + (k + 1) : '')); } catch {} }, 350);
  };

  if (deck) {
    /* ---------- scorrimento ---------- */
    const dito = matchMedia('(pointer:coarse)').matches; let L = 0, larga = 0;
    const pista = $('pista'); if (dito) pista.innerHTML = '<i></i>'.repeat(TAPPE.length);
    const stendi = () => { larga = innerWidth; L = Math.round(innerHeight * (dito ? .8 : .6)); radice.style.setProperty('--passo', L + 'px'); pista.style.height = `calc(${(TAPPE.length - 1) * L}px + 100vh)`; };
    const vai = n => { n = cl(n, 0, TAPPE.length - 1); scrollTo(0, n * L); mostra(n); };
    const sposta = d => vai(qui + d);
    const cerca = h => { const [id, k] = decodeURIComponent(h.replace('#', '')).split('/'), s = slide.find(x => x.id === id); return s ? s._da + cl((+k || 1) - 1, 0, Math.max(0, s._p.length - 1)) : -1; };
    try { history.scrollRestoration = 'manual'; } catch {}
    stendi(); vai(Math.max(0, cerca(location.hash)));
    let attesa = 0; addEventListener('scroll', () => { if (!attesa) attesa = requestAnimationFrame(() => { attesa = 0; mostra(cl(Math.round(scrollY / L), 0, TAPPE.length - 1)); }); }, { passive: true });
    let rid = 0; addEventListener('resize', () => { clearTimeout(rid); rid = setTimeout(() => { if (dito && innerWidth === larga) return; const n = qui; stendi(); slide.forEach(s => { s._mis = ''; }); scrollTo(0, n * L); adatta(slide[TAPPE[n][0]]); }, 120); });

    /* rotella e trackpad: un gesto, un passaggio. L'inerzia del trackpad non ne fa partire altri. */
    let fermo = 0, ultimo = 0, media = 0, somma = 0, residuo = 0;
    addEventListener('wheel', e => {
      if (e.ctrlKey) return; e.preventDefault(); const d = e.deltaY * (e.deltaMode === 1 ? 33 : e.deltaMode === 2 ? innerHeight : 1); if (!d) return;
      const o = performance.now(), a = Math.abs(d), scatto = a >= 40 && Math.abs(e.wheelDeltaY || 0) % 120 === 0, nuovo = o - ultimo > 180, cresce = a > media * 1.4 + 5; ultimo = o; media = nuovo ? a : mix(media, a, .3); if (nuovo) somma = residuo = 0;
      if (o < fermo) return; somma += d; residuo += a;
      if (scatto || (Math.abs(somma) > 10 && (nuovo || cresce || residuo === a || residuo > 1100))) { fermo = o + (scatto ? 300 : 620); somma = 0; residuo = .001; media = Math.max(media, a); sposta(Math.sign(d)); }
    }, { passive: false });
    addEventListener('keydown', e => {
      if (e.altKey || e.ctrlKey || e.metaKey) return; const t = e.target, campo = t.matches?.('input'), tasto = t.matches?.('button,a'); if (campo && e.key !== 'PageDown' && e.key !== 'PageUp' && e.key !== 'Enter') return;
      const d = { ArrowDown: 1, ArrowRight: 1, PageDown: 1, ArrowUp: -1, ArrowLeft: -1, PageUp: -1 }[e.key] || (campo && e.key === 'Enter' ? 1 : e.key === ' ' && !tasto ? (e.shiftKey ? -1 : 1) : 0);
      if (d) { e.preventDefault(); if (campo) t.blur(); sposta(d); } else if (e.key === 'Home') { e.preventDefault(); vai(0); } else if (e.key === 'End') { e.preventDefault(); vai(TAPPE.length - 1); }
    });
    $('avanti').addEventListener('click', () => sposta(1)); $('indietro').addEventListener('click', () => sposta(-1));
    document.addEventListener('click', e => { const a = e.target.closest('a[href^="#"]'); if (a) { const n = cerca(a.getAttribute('href')); if (n > -1) { e.preventDefault(); vai(n); menu(false); } return; } const p = e.target.closest('.lista>.passo'); if (p && !getSelection().toString()) { const s = p.closest('.slide'); vai(s._da + s._p.indexOf(p)); } });
    /* barra di scorrimento: si trascina, oppure si fa clic nel punto in cui andare */
    let chiesto = 0, y = 0; const trova = () => { const r = scorri.getBoundingClientRect(), q = cl((y - r.top - 22) / (r.height - 44), 0, .9999), n = Math.floor(q * TAPPE.length); scorri.style.setProperty('--y', cl(y - r.top, 22, r.height - 22) + 'px'); scorri.lastElementChild.textContent = nome(n); return [q, n]; };
    const segui = () => { chiesto = 0; const [q, n] = trova(); if (scorri.classList.contains('presa')) { scorri.style.setProperty('--q', q); vai(n); } };
    scorri.addEventListener('pointermove', e => { y = e.clientY; if (!chiesto) chiesto = requestAnimationFrame(segui); });
    scorri.addEventListener('pointerdown', e => { if (e.button) return; e.preventDefault(); y = e.clientY; scorri.setPointerCapture(e.pointerId); scorri.classList.add('presa'); segui(); });
    ['pointerup', 'pointercancel'].forEach(x => scorri.addEventListener(x, () => { scorri.classList.remove('presa'); segna(qui); }));
    addEventListener('hashchange', () => { const n = cerca(location.hash); if (n > -1 && n !== qui) vai(n); });
  } else {
    /* ---------- schermi troppo bassi: pagina da leggere, le scene partono quando si vedono ---------- */
    const o = new IntersectionObserver(es => es.forEach(e => { const s = e.target, k = Math.max(0, s._p.length - 1); if (e.isIntersecting === s.classList.contains('on')) return; if (e.isIntersecting) { const n = s._da + k; if (s.querySelector('.posto-carta')) { elementi(n); s.querySelector('.posto-carta').append($('carta-tua')); } viste(s); s.classList.add('on'); s._regia ??= SCENE[s.dataset.scena]?.(s) || {}; accendi(s, true); s.dataset.k = k; let vivo = () => s.classList.contains('on'); s._regia.passo?.(k, { vivo, asp: async ms => { await dorme(ms); return vivo(); } }, true); } else { accendi(s, false); s._regia?.esci?.(); } }), { threshold: .2 });
    slide.forEach(s => { s.classList.toggle('notte', s.dataset.tinta === 'n'); o.observe(s); });
  }
  matchMedia('(max-height:479px)').addEventListener('change', () => location.reload());

  /* ---------- cornice ---------- */
  const menu = si => { barra.classList.toggle('aperta', si); $('indice').setAttribute('aria-expanded', si); $('indice').textContent = si ? 'Chiudi' : 'Indice'; };
  $('indice').addEventListener('click', () => menu(!barra.classList.contains('aperta'))); addEventListener('keydown', e => { if (e.key === 'Escape') menu(false); });
  $('q-tot').textContent = slide.length;
  scena($('tela'), (c, w, h) => { c.strokeStyle = 'rgba(23,19,63,.075)'; c.lineWidth = .8; for (let i = 0; i < 4; i++) fascia(c, -20, w + 20, h * (.12 + i * .27), h * .3, { linee: 9, onde: (3 + i) * cl(w / 1200, .34, 1), pancia: (2 + i % 3) * cl(w / 1200, .5, 1), passo: 9 }, i * 5); }, { ferma: true });
}
