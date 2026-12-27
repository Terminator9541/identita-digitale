'use strict';
/* Strumenti comuni: molle, scene su canvas, arabeschi, incisione a linee. */
const $ = id => document.getElementById(id);
const tutti = (s, r = document) => [...r.querySelectorAll(s)];
const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
const TAU = Math.PI * 2;
const cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const mix = (a, b, t) => a + (b - a) * t;
const num = n => n.toLocaleString('it-IT', { useGrouping: 'always' });
const dorme = ms => new Promise(r => setTimeout(r, calmo ? 0 : ms));
const INK = '#17133f', ROSSO = '#d4123e';
const FLUO = { lime: '#d6ff45', ciano: '#49ecff', arancio: '#ff7d47', rosa: '#ff63b8' };

/* Una molla: insegue il traguardo e si ferma da sola. */
const molla = (v, scrivi, { r = 170, a = 26 } = {}) => {
  let x = v, vel = 0, meta = v, id = 0, prima = 0;
  const passo = ora => {
    const dt = Math.min(.034, (ora - prima) / 1000 || .016) / 2; prima = ora;
    for (let i = 0; i < 2; i++) { vel += (r * (meta - x) - a * vel) * dt; x += vel * dt; }
    if (Math.abs(meta - x) < .0008 && Math.abs(vel) < .004) { x = meta; vel = 0; id = 0; } else id = requestAnimationFrame(passo);
    scrivi(x);
  };
  const sveglia = () => { if (calmo) { x = meta; vel = 0; scrivi(x); } else if (!id) { prima = performance.now(); id = requestAnimationFrame(passo); } };
  return { verso(n) { meta = n; sveglia(); }, salta(n) { x = meta = n; vel = 0; scrivi(x); }, spinta(d) { vel += d; sveglia(); }, get v() { return x; }, get meta() { return meta; } };
};

/* Un canvas che si misura da solo e gira soltanto quando la sua slide è accesa. Da spento libera la memoria. */
const scena = (canvas, disegna, { ferma = false } = {}) => {
  const c = canvas.getContext('2d'); let w = 0, h = 0, vista = false, id = 0, t = 0, prima = 0, costo = 0, salta = false, libera = 0;
  const s = { ferma, get w() { return w; }, get h() { return h; }, get t() { return t; } };
  const giro = ora => {
    id = 0; if (!w || !h) return;
    if (costo > 7 && (salta = !salta) && vista && !s.ferma) { id = requestAnimationFrame(giro); return; } // dispositivi lenti: un quadro sì e uno no
    const dt = Math.min(.05, Math.max(0, (ora - prima) / 1000)); prima = ora; t += dt;
    const inizio = performance.now(); c.clearRect(0, 0, w, h); disegna(c, w, h, t, dt); costo = mix(costo, performance.now() - inizio, .15);
    if (vista && !calmo && !s.ferma) id = requestAnimationFrame(giro);
  };
  s.disegna = () => { if (!id && w) { prima = performance.now(); id = requestAnimationFrame(giro); } };
  const misura = () => {
    if (!vista || !canvas.clientWidth || !canvas.clientHeight) return; const d = Math.min(2, devicePixelRatio || 1), W = Math.round(canvas.clientWidth * d), H = Math.round(canvas.clientHeight * d);
    w = canvas.clientWidth; h = canvas.clientHeight; if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; } c.setTransform(d, 0, 0, d, 0, 0); s.disegna();
  };
  s.mostra = si => { if (si === vista) return; vista = si; clearTimeout(libera); if (si) misura(); else libera = setTimeout(() => { w = h = 0; canvas.width = canvas.height = 1; }, 900); };
  new ResizeObserver(misura).observe(canvas); canvas._scena = s; const slide = canvas.closest('.slide'); s.mostra(!slide || slide.classList.contains('on')); return s;
};

const iride = (c, x0, y0, x1, y1, tinte) => { const g = c.createLinearGradient(x0, y0, x1, y1); tinte.forEach((t, i) => g.addColorStop(i / (tinte.length - 1), t)); return g; };

/* Arabesco a rosone: una matassa di curve chiuse, sfasate fra loro, come sulle banconote. */
const rosone = (c, cx, cy, R, { linee = 24, p = 8, q = 14, dentro = .4, fuori = 1, mossa = .1, passi = 480, gira = 0 } = {}, t = 0, quanto = 1) => {
  const n = Math.max(2, Math.round(passi * quanto));
  const bordo = new Float32Array((n + 1) * 5);
  for (let i = 0; i <= n; i++) {
    const a = i / passi * TAU, o = Math.cos(p * a + t * .35), e = fuori * (1 + mossa * o), d = dentro * (1 - mossa * 1.7 * o);
    bordo.set([Math.cos(a + gira), Math.sin(a + gira), (e + d) / 2 * R, (e - d) / 2 * R, q * a + t * .22], i * 5);
  }
  c.beginPath();
  for (let k = 0; k < linee; k++) {
    const f = k / linee * TAU;
    for (let i = 0; i <= n; i++) { const j = i * 5, r = bordo[j + 2] + bordo[j + 3] * Math.sin(bordo[j + 4] + f), x = cx + r * bordo[j], y = cy + r * bordo[j + 1]; i ? c.lineTo(x, y) : c.moveTo(x, y); }
  }
  c.stroke();
};

/* Arabesco a fascia: la stessa matassa stesa in orizzontale. */
const fascia = (c, x0, x1, y, alt, { linee = 16, onde = 6, pancia = 2, passo = 5 } = {}, t = 0) => {
  c.beginPath();
  for (let k = 0; k < linee; k++) {
    const f = k / linee * TAU;
    for (let x = x0; ; x += passo) {
      const fine = x >= x1, u = ((fine ? x1 : x) - x0) / (x1 - x0), env = .35 + .65 * Math.sin(u * Math.PI * pancia + t * .12) ** 2;
      const yy = y + alt / 2 * env * Math.sin(u * TAU * onde + f + t * .2); x === x0 ? c.moveTo(x, yy) : c.lineTo(fine ? x1 : x, yy);
      if (fine) break;
    }
  }
  c.stroke();
};

/* Busti: si scompattano una volta sola. */
const bustiPronti = (async () => {
  const apri = async s => {
    const b = Uint8Array.from(atob(s), x => x.charCodeAt(0));
    return new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('deflate'))).arrayBuffer());
  };
  const [persona, cane] = await Promise.all([apri(BUSTI.persona), apri(BUSTI.cane)]);
  return { persona, cane };
})();

/* Incisione: ogni riga segue la forma del volto e si ingrossa dove c'è ombra. */
const incidi = (c, busto, x, y, w, { righe = 96, forza = 1, curva = .1, trama = true, soglia = .03, negativo = false, pieno = false, rada = 1 } = {}) => {
  const W = BUSTI.w, H = BUSTI.h, h = w * H / W, N = W * H;
  const leggi = (u, v, base) => { // bilineare
    const fx = cl(u * W - .5, 0, W - 1.001), fy = cl(v * H - .5, 0, H - 1.001), i = fx | 0, j = fy | 0, a = fx - i, b = fy - j, o = base + j * W + i;
    return (busto[o] * (1 - a) + busto[o + 1] * a) * (1 - b) + (busto[o + W] * (1 - a) + busto[o + W + 1] * a) * b;
  };
  const passata = (ang, passo, spessore, k) => {
    const dx = Math.cos(ang), dy = Math.sin(ang), nx = -dy, ny = dx, M = Math.hypot(w, h) / 2 + passo, sp = Math.max(1.1, w / 260) * rada;
    c.beginPath();
    for (let r = -M - h * k; r < M + h * k; r += passo) {
      let su = [], giu = [];
      const chiudi = () => { if (su.length > 2) { c.moveTo(su[0], su[1]); for (let i = 2; i < su.length; i += 2) c.lineTo(su[i], su[i + 1]); for (let i = giu.length - 2; i >= 0; i -= 2) c.lineTo(giu[i], giu[i + 1]); c.closePath(); } su = []; giu = []; };
      for (let s = -M; s <= M; s += sp) {
        let px = w / 2 + dx * s + nx * r, py = h / 2 + dy * s + ny * r;
        if (px < -9 || px > w + 9 || py < -h * k - 9 || py > h + h * k + 9) { if (su.length) chiudi(); continue; }
        if (k) { const z = leggi(cl(px / w), cl(py / h), N) / 255; py -= (z - .45) * k * h; }
        const u = px / w, v = py / h; if (u < 0 || u > 1 || v < 0 || v > 1) { chiudi(); continue; }
        const l = leggi(u, v, 0); if (l < 6) { chiudi(); continue; }
        const g = spessore(negativo ? (l - 8) / 240 * 1.05 : 1 - (l - 8) / 240) * passo * .5; if (g < soglia * passo) { chiudi(); continue; }
        su.push(x + px - nx * g, y + py - ny * g); giu.push(x + px + nx * g, y + py + ny * g);
      }
      chiudi();
    }
    c.fill();
  };
  const passo = h / righe;
  passata(0, passo, pieno === 'sagoma' ? o => o > .06 ? 1.12 : 0 : pieno ? () => 1.12 : o => cl((o - .1) * 1.02 * forza, 0, .94), curva);
  if (trama && !pieno) { passata(-.95, passo * 1.15, o => cl((o - .56) * 1.5 * forza, 0, .8), 0); }
};

/* Stato: resta solo in questo browser. `fatti` sono gli elementi già comparsi sulla carta, li decide la regia. */
const CHIAVE = 'carta-digitale';
const ELEMENTI = { foto: 'Fotografia', firma: 'Firma', filigrana: 'Filigrana', timbro: 'Timbro', arabesco: 'Fondo decorato', mrz: 'Codice ottico', ologramma: 'Ologramma', chip: 'Chip' };
const stato = { nome: '', fatti: [] };
try { const v = JSON.parse(localStorage.getItem(CHIAVE) || '{}'); stato.nome = String(v.nome || '').slice(0, 26); } catch {}
const salva = () => { try { localStorage.setItem(CHIAVE, JSON.stringify({ nome: stato.nome })); } catch {} };

/* Ogni scena si registra qui: riceve la slide e restituisce passo(k, { vivo, asp }, nuova) ed eventualmente esci() e tinta(k).
   vivo() dice se siamo ancora su quel passaggio, asp(ms) aspetta e risponde la stessa cosa. */
const SCENE = {};
