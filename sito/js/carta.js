'use strict';
/* La carta: i disegni delle due facce e il motore che la mostra in tre dimensioni. */
const CW = 1400, CH = 883;
const IRIDE = ['#ffb9c9', '#ffdba3', '#c9f0c0', '#a8e4f4', '#c9c0ff'];
const FIRMA_TIPO = [[[.02, .7], [.08, .2], [.13, .18], [.1, .6], [.07, .85], [.16, .5], [.2, .42], [.21, .66], [.27, .42], [.29, .68], [.35, .4], [.36, .66], [.43, .38], [.46, .64], [.52, .3], [.5, .72], [.58, .5], [.66, .46], [.98, .34]], [[.4, .22], [.62, .14]]];
const carattere = (p, px, fam = 'Inter') => `${p} ${px}px ${fam}, system-ui, sans-serif`;
const MONO = '"Cascadia Mono","SF Mono",Menlo,Consolas,ui-monospace,monospace';
const tondo = (c, x, y, w, h, r) => { c.beginPath(); c.roundRect(x, y, w, h, r); };
const pulisci = s => s.normalize('NFD').replace(/[^A-Za-z ]/g, '').trim().toUpperCase();

const tratto = (c, segni, x, y, w, h) => { c.lineCap = c.lineJoin = 'round'; segni.forEach(s => { c.beginPath(); s.forEach(([u, v], i) => { const X = x + u * w, Y = y + v * h; if (!i) c.moveTo(X, Y); else { const [a, b] = s[i - 1]; c.quadraticCurveTo(x + a * w, y + b * h, (X + x + a * w) / 2, (Y + y + b * h) / 2); } }); c.stroke(); }); };

const leggiMrz = nome => {
  const p = pulisci(nome || 'Il tuo nome').split(/\s+/).filter(Boolean), cog = p.length > 1 ? p.pop() : '', n = p.join('<');
  return [`C<RETE${(cog ? cog + '<<' : '') + n}`.padEnd(38, '<').slice(0, 38), `CD0080648A7RET2016031${stato.fatti.length}<<<<<<<<<<<<<<<<`.slice(0, 38)];
};

const vuoto = (c, x, y, w, h, testo) => { c.save(); c.setLineDash([9, 9]); c.lineWidth = 2; c.strokeStyle = 'rgba(23,19,63,.34)'; tondo(c, x, y, w, h, 14); c.stroke(); c.fillStyle = 'rgba(23,19,63,.6)'; c.font = carattere(500, 24); c.textAlign = 'center'; c.fillText(testo, x + w / 2, y + h / 2 + 8); c.restore(); };

/* Faccia davanti. `ha(k)` dice se un elemento c'è già. */
const fronte = (c, busti, { nome, firma, ha, modello }) => {
  c.save(); c.clearRect(0, 0, CW, CH);
  c.fillStyle = '#fbfaff'; c.fillRect(0, 0, CW, CH);
  if (ha('arabesco')) {
    c.globalAlpha = .62; c.fillStyle = iride(c, 0, 0, CW, CH * .5, IRIDE); c.fillRect(0, 0, CW, CH); c.globalAlpha = 1;
    c.lineWidth = 1.1; c.strokeStyle = iride(c, 0, 0, CW, 0, ['#e2567c', '#d98a1f', '#2f9e6d', '#2a86c4', '#6a55d6']); c.globalAlpha = .5;
    rosone(c, 1010, 430, 560, { linee: 30, p: 6, q: 19, dentro: .46, mossa: .07, passi: 700 }, 1);
    rosone(c, 1010, 430, 262, { linee: 22, p: 11, q: 12, dentro: .3, mossa: .09, passi: 520 }, 3);
    fascia(c, -10, CW + 10, 108, 170, { linee: 14, onde: 9, pancia: 4 }, 4);
    fascia(c, -10, CW + 10, 712, 120, { linee: 12, onde: 11, pancia: 5 }, 9);
    c.globalAlpha = 1;
  }
  if (ha('filigrana')) { c.save(); c.globalAlpha = .8; c.fillStyle = '#fff'; incidi(c, busti.persona, 560, 232, 330, { righe: 46, forza: 1.3, trama: false, curva: .06 }); c.restore(); }
  c.fillStyle = INK; c.textBaseline = 'alphabetic';
  c.font = carattere(650, 46); c.fillText('Carta del cittadino digitale', 64, 98);
  c.font = carattere(500, 25); c.fillText('Documento di esempio', 64, 136);
  if (modello) { c.save(); c.fillStyle = ROSSO; c.font = carattere(650, 30); c.textAlign = 'right'; c.fillText('Facsimile', CW - 64, 96); c.restore(); }
  // fotografia
  if (ha('foto')) {
    c.save(); tondo(c, 64, 178, 348, 440, 14); c.clip(); c.fillStyle = iride(c, 64, 178, 412, 618, ['#ffe3ec', '#e9e4ff', '#d8f3f6']); c.fillRect(64, 178, 348, 440);
    c.strokeStyle = 'rgba(23,19,63,.28)'; c.lineWidth = .9; rosone(c, 236, 338, 330, { linee: 20, p: 7, q: 15, dentro: .14 }, 2);
    c.fillStyle = '#f3f0fd'; incidi(c, busti.persona, 64, 178, 348, { righe: 104, pieno: true }); c.fillStyle = INK; incidi(c, busti.persona, 64, 178, 348, { righe: 104 }); c.restore();
  } else vuoto(c, 64, 178, 348, 440, 'fotografia');
  if (ha('timbro')) { // sull'angolo della fotografia, come sui documenti veri
    c.save(); c.translate(404, 600); c.rotate(-.16); c.fillStyle = 'rgba(255,255,255,.86)'; c.strokeStyle = ROSSO; c.lineWidth = 5; c.beginPath(); c.arc(0, 0, 88, 0, TAU); c.fill(); c.stroke(); c.lineWidth = 1.3; rosone(c, 0, 0, 80, { linee: 9, p: 14, q: 23, dentro: .74, mossa: .03, passi: 420 }, 1);
    c.fillStyle = ROSSO; c.beginPath(); c.moveTo(0, -50); c.quadraticCurveTo(22, -36, 42, -35); c.quadraticCurveTo(43, 26, 0, 52); c.quadraticCurveTo(-43, 26, -42, -35); c.quadraticCurveTo(-22, -36, 0, -50); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 9; c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.moveTo(-19, 0); c.lineTo(-4, 17); c.lineTo(21, -15); c.stroke(); c.restore();
  }
  // campi
  const campo = (et, v, x, y, col = INK, max = 480) => { c.fillStyle = 'rgba(23,19,63,.78)'; c.font = carattere(500, 23); c.fillText(et, x, y); c.fillStyle = col; let px = 42; do c.font = carattere(620, px); while (c.measureText(v).width > max && (px -= 2) > 20); c.fillText(v, x, y + 45); };
  campo('Nome e cognome', nome || 'Il tuo nome', 460, 214, INK, 560);
  campo('Stato', modello || stato.fatti.length === 8 ? 'Cittadino digitale' : 'In formazione', 460, 318);
  campo('Documento', 'CD 0080 648 A', 460, 422, ROSSO);
  c.fillStyle = 'rgba(23,19,63,.78)'; c.font = carattere(500, 23); c.fillText('Firma', 460, 526);
  if (ha('firma')) { c.strokeStyle = '#241b8c'; c.lineWidth = 4.6; tratto(c, firma || FIRMA_TIPO, 460, 532, 400, 92); } else vuoto(c, 460, 540, 400, 78, 'firma');
  if (ha('chip')) {
    c.fillStyle = '#d9b25c'; tondo(c, 1140, 190, 186, 148, 24); c.fill(); c.strokeStyle = 'rgba(70,44,0,.75)'; c.lineWidth = 3; tondo(c, 1196, 226, 74, 76, 14); c.stroke();
    c.beginPath(); [[1140, 240, 1196, 240], [1140, 288, 1196, 288], [1270, 240, 1326, 240], [1270, 288, 1326, 288], [1233, 190, 1233, 226], [1233, 302, 1233, 338]].forEach(([a, b, d, e]) => { c.moveTo(a, b); c.lineTo(d, e); }); c.stroke();
  } else vuoto(c, 1140, 190, 186, 148, 'chip');
  if (!ha('ologramma')) vuoto(c, 1012, 388, 314, 230, 'ologramma');
  if (ha('mrz')) {
    c.fillStyle = 'rgba(255,255,255,.62)'; c.fillRect(0, 700, CW, 183); c.fillStyle = INK; c.font = carattere(500, 52, MONO.split(',')[0]).replace(', system-ui, sans-serif', ',' + MONO);
    const r = leggiMrz(nome), w = c.measureText(r[0]).width, k = (CW - 128) / w; c.save(); c.translate(64, 772); c.scale(k, 1); c.fillText(r[0], 0, 0); c.fillText(r[1], 0, 68); c.restore();
  } else vuoto(c, 64, 712, CW - 128, 120, 'codice a lettura ottica');
  c.restore();
};

/* Faccia dietro. */
const retro = c => {
  c.save(); c.fillStyle = iride(c, 0, 0, CW, CH, [...IRIDE].reverse()); c.fillRect(0, 0, CW, CH); c.fillStyle = 'rgba(255,255,255,.45)'; c.fillRect(0, 0, CW, CH);
  c.strokeStyle = iride(c, 0, 0, CW, 0, ['#6a55d6', '#2a86c4', '#2f9e6d', '#d98a1f', '#e2567c']); c.lineWidth = 1.1; c.globalAlpha = .55;
  rosone(c, CW / 2, 500, 640, { linee: 34, p: 5, q: 23, dentro: .3, mossa: .08, passi: 760 }, 5); c.globalAlpha = 1;
  c.fillStyle = '#17133f'; c.fillRect(0, 70, CW, 130);
  c.fillStyle = 'rgba(255,255,255,.8)'; tondo(c, 64, 260, 780, 420, 20); c.fill();
  c.fillStyle = INK; c.font = carattere(650, 40); c.fillText('Elementi della carta', 100, 326);
  Object.entries(ELEMENTI).forEach(([k, t], i) => { const x = 100 + (i > 3 ? 390 : 0), y = 396 + (i % 4) * 66, si = stato.fatti.includes(k); c.font = carattere(si ? 620 : 450, 27); c.fillStyle = si ? INK : 'rgba(23,19,63,.6)'; c.fillText(t, x + 40, y); c.lineWidth = 3; c.strokeStyle = si ? ROSSO : 'rgba(23,19,63,.5)'; c.beginPath(); c.arc(x + 14, y - 9, 11, 0, TAU); c.stroke(); if (si) { c.fillStyle = ROSSO; c.beginPath(); c.arc(x + 14, y - 9, 5.5, 0, TAU); c.fill(); } });
  c.font = carattere(500, 27); c.fillStyle = INK; c.fillText('Questa carta è solo un esempio e non è un documento valido.', 64, 770);
  c.save(); c.translate(1130, 440); c.strokeStyle = ROSSO; c.lineWidth = 2; rosone(c, 0, 0, 170, { linee: 18, p: 8, q: 13, dentro: .34 }, 2); c.restore(); c.restore();
};

/* Maschera: rosso = pellicola olografica, verde = metallo. */
const maschera = (c, busti, ha) => {
  c.save(); c.fillStyle = '#000'; c.fillRect(0, 0, CW, CH); c.globalCompositeOperation = 'lighter';
  if (ha('ologramma')) {
    c.fillStyle = '#5a0000'; c.beginPath(); for (let i = 0; i <= 360; i += 2) { const a = i / 360 * TAU, r = 150 + 9 * Math.cos(a * 18); c.lineTo(1169 + r * Math.cos(a), 503 + r * Math.sin(a)); } c.fill();
    c.strokeStyle = '#ff0000'; c.lineWidth = 2.4; rosone(c, 1169, 503, 146, { linee: 14, p: 9, q: 11, dentro: .5, mossa: .08 }, 1);
    c.fillStyle = '#ff0000'; incidi(c, busti.persona, 1098, 408, 142, { righe: 44, forza: 1.2, trama: false });
    c.strokeStyle = '#8a0000'; c.lineWidth = 2; fascia(c, 440, CW, 672, 84, { linee: 10, onde: 6, pancia: 3 }, 2);
  }
  if (ha('chip')) { c.fillStyle = '#00ff00'; tondo(c, 1140, 190, 186, 148, 24); c.fill(); }
  c.restore();
};

const VERTICE = `#version 300 es
in vec2 p; void main(){gl_Position=vec4(p,0.,1.);}`;
const PIXEL = `#version 300 es
precision highp float; uniform vec2 uR; uniform mat3 uM; uniform float uT,uF; uniform vec2 uL; uniform sampler2D tF,tB,tM; out vec4 o;
const vec2 B=vec2(1.586,1.); const float H=.017,C=.118,E=.008;
float sd(vec3 p){vec2 q=abs(p.xy)-(B-C);float a=length(max(q,0.))+min(max(q.x,q.y),0.)-C;vec2 w=vec2(a,abs(p.z)-H)+E;return min(max(w.x,w.y),0.)+length(max(w,0.))-E;}
vec3 bump(vec3 x){return max(1.-x*x,0.);}
vec3 spettro(float w){float x=(w-400.)/300.;if(x<0.||x>1.)return vec3(0.);return clamp(bump(vec3(3.5454,2.8667,2.2942)*(x-vec3(.6955,.4942,.2827)))-vec3(.0232,.1594,.5352),0.,1.)+clamp(bump(vec3(3.9031,3.2118,3.9659)*(x-vec3(.1175,.8676,.6608)))-vec3(.8489,.8845,.7395),0.,1.);}
float banda(float x,float c,float l,float s){return smoothstep(l+s,l,abs(x-c));}
vec3 studio(vec3 d){float a=banda(d.x*.75+d.y*.66,.52,.10,.05)*smoothstep(-.2,.4,d.z);float b=banda(d.x*.75+d.y*.66,.16,.025,.03);float c=banda(d.x,-.72,.07,.12);return vec3(.30,.31,.38)+vec3(1.)*(a*1.25+b*.75+c*.6)+vec3(.95,.8,1.)*smoothstep(-.3,1.,d.y)*.3;}
bool orlo;
vec4 raggio(vec2 fc){
 orlo=false; vec2 s=(fc-.5*uR)/uR.y; vec3 ro=uM*vec3(0.,0.,7.2),rd=uM*normalize(vec3(s*uF,-1.));
 float t=5.2,m=9.,tm=5.2; for(int i=0;i<60;i++){vec3 q=ro+rd*t;float d=sd(q);if(d<m){m=d;tm=t;}if(d<.0006||t>9.6)break;t+=d*.96;}
 float px=uF/uR.y*tm; orlo=m<px*2.; if(m>px*.5)return vec4(0.); float k=1.;
 vec3 p=ro+rd*tm; vec2 e=vec2(.0015,0.); vec3 n=normalize(vec3(sd(p+e.xyy)-sd(p-e.xyy),sd(p+e.yxy)-sd(p-e.yxy),sd(p+e.yyx)-sd(p-e.yyx)));
 bool avanti=p.z>0.; vec2 uv=p.xy/B*.5+.5; if(!avanti)uv.x=1.-uv.x; uv.y=1.-uv.y;
 float faccia=smoothstep(.8,.97,abs(n.z)); orlo=faccia<.999||sd(vec3(p.xy,0.))>-.03&&(length(max(abs(p.xy)-(B-C),0.))>C-.022); vec3 col=avanti?texture(tF,uv).rgb:texture(tB,uv).rgb; vec4 mk=avanti?texture(tM,uv):vec4(0.);
 col=mix(mix(vec3(.93,.92,.97),vec3(.42,.36,.78),banda(p.z,0.,.004,.002)),col,faccia);
 vec3 V=-rd, L1=uM*normalize(vec3(-.5,.75,.85)), L2=uM*normalize(vec3(.8,.25,.7)), L3=uM*normalize(vec3(uL*1.1,.9));
 vec3 r=reflect(rd,n), amb=studio(transpose(uM)*r); float dif=.66+.40*max(dot(n,L1),0.);
 col*=dif; float fr=.035+.6*pow(1.-max(dot(n,V),0.),4.); col=mix(col,amb,fr); col+=pow(max(dot(r,L1),0.),60.)*.22+smoothstep(.9,1.5,amb.g)*.10*faccia;
 // pellicola olografica: reticolo di diffrazione, direzione del solco diversa in ogni punto
 float ol=mk.r*faccia; if(ol>.01){
  vec2 c=p.xy-vec2(1.063,-.139); float a=atan(c.y,c.x), g=a+1.57+.55*sin(length(c)*46.)+step(.55,mk.r)*.9; vec2 G=vec2(cos(g),sin(g)); vec3 f=vec3(0.);
  for(int i=0;i<3;i++){vec3 L=i==0?L1:i==1?L2:L3;float u=abs(dot((L+V).xy,G))*1500.;for(float q=1.;q<4.;q++)f+=spettro(u/q)*(1.15-q*.2);}
  col=mix(col,col*.55+vec3(.16,.17,.22),ol*.55)+f*ol*.62;}
 float me=mk.g*faccia; col=mix(col,col*(.45+amb*1.25),me);
 return vec4(clamp(col,0.,1.)*k,k);
}
void main(){vec2 f=gl_FragCoord.xy; o=raggio(f); if(orlo){o=raggio(f+vec2(.125,.375))+raggio(f+vec2(-.125,-.375))+raggio(f+vec2(.375,-.125))+raggio(f+vec2(-.375,.125)); o*=.25;}}`;

class Scheda {
  constructor(canvas, { dati, zoom = .5, zona = canvas }) {
    Object.assign(this, { canvas, dati, zoom, zona, girata: 0, gx: 0, gy: 0, px: 0, py: 0, extra: 0, trascina: null, vista: false, t: 0, faccia: 0 });
    this.tele = ['tF', 'tB', 'tM'].map(() => Object.assign(document.createElement('canvas'), { width: CW, height: CH }));
    this.y = molla(-.5, () => {}, { r: 46, a: 8.5 }); this.x = molla(.18, () => {}, { r: 60, a: 10 });
    const gl = this.gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false });
    if (gl) this.prepara(gl); else canvas.classList.add('piatta');
    zona.addEventListener('pointermove', e => { const r = canvas.getBoundingClientRect(); this.px = cl((e.clientX - r.left) / r.width * 2 - 1, -1.4, 1.4); this.py = cl((e.clientY - r.top) / r.height * 2 - 1, -1.4, 1.4); if (this.trascina) { this.extra = (e.clientX - this.trascina[0]) / r.width * 4.2; this.mossa = Math.max(this.mossa, Math.abs(e.clientX - this.trascina[0])); } });
    canvas.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') return; this.trascina = [e.clientX]; this.mossa = 0; canvas.setPointerCapture?.(e.pointerId); });
    const lascia = e => { if (!this.trascina) return; this.trascina = null; if (e.type === 'pointerup' && this.mossa < 6) this.faccia++; else this.faccia += Math.round(this.extra / Math.PI); this.extra = 0; };
    canvas.addEventListener('pointerup', lascia); canvas.addEventListener('pointercancel', lascia);
    canvas._scena = this;
    new ResizeObserver(() => { if (!canvas.clientWidth) return; const d = Math.min(1.75, devicePixelRatio || 1); const W = Math.round(canvas.clientWidth * d), H = Math.round(canvas.clientHeight * d); if (canvas.width === W && canvas.height === H) return; canvas.width = W; canvas.height = H; this.avvia(); }).observe(canvas);
  }
  prepara(gl) {
    const p = gl.createProgram(); [[gl.VERTEX_SHADER, VERTICE], [gl.FRAGMENT_SHADER, PIXEL]].forEach(([t, s]) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(x)); gl.attachShader(p, x); });
    gl.linkProgram(p); gl.useProgram(p); this.u = n => gl.getUniformLocation(p, n);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const a = gl.getAttribLocation(p, 'p'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
    const an = gl.getExtension('EXT_texture_filter_anisotropic'); this.tex = this.tele.map((_, i) => { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(([k, v]) => gl.texParameteri(gl.TEXTURE_2D, k, v)); if (an) gl.texParameterf(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, 8); return t; });
    ['tF', 'tB', 'tM'].forEach((n, i) => gl.uniform1i(this.u(n), i)); this.um = Object.fromEntries(['uR', 'uM', 'uT', 'uF', 'uL'].map(n => [n, this.u(n)]));
  }
  async aggiorna(solo) {
    const b = await bustiPronti, d = this.dati(), [f, r, m] = this.tele.map(t => t.getContext('2d'));
    fronte(f, b, d); if (!solo) { retro(r); maschera(m, b, d.ha); }
    const gl = this.gl;
    if (gl) this.tele.forEach((t, i) => { if (solo && i) return; gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, this.tex[i]); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, t); gl.generateMipmap(gl.TEXTURE_2D); });
    this.pronta = true; this.canvas.classList.add('pronta'); this.avvia();
  }
  mostra(si) { this.vista = si; if (si) this.avvia(); }
  volta(n) { if (Math.abs(this.faccia - n) % 2) this.faccia++; this.avvia(); }
  gira() { this.faccia++; this.avvia(); }
  avvia() { if (!this.id && this.pronta) { this.prima = performance.now(); this.id = requestAnimationFrame(o => this.giro(o)); } }
  giro(ora) {
    this.id = 0; const dt = Math.min(.05, (ora - this.prima) / 1000); this.prima = ora; if (!calmo) this.t += dt;
    const { canvas: k, gl, t } = this; this.y.verso(this.faccia * Math.PI + this.extra + this.px * .42 + Math.sin(t * .55) * .16 - .1); this.x.verso(-this.py * .24 - .06 + Math.cos(t * .43) * .06);
    const a = this.y.v, b = this.x.v, z = -.055 + Math.sin(t * .37) * .02, ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b), cz = Math.cos(z), sz = Math.sin(z);
    if (gl) {
      // colonne della matrice inversa: porta la camera nello spazio della carta
      const R = [ca * cz + sa * sb * sz, cb * sz, -sa * cz + ca * sb * sz, -ca * sz + sa * sb * cz, cb * cz, sa * sz + ca * sb * cz, sa * cb, -sb, ca * cb];
      const inv = new Float32Array([R[0], R[3], R[6], R[1], R[4], R[7], R[2], R[5], R[8]]);
      gl.viewport(0, 0, k.width, k.height); gl.uniform2f(this.um.uR, k.width, k.height); gl.uniformMatrix3fv(this.um.uM, false, inv); gl.uniform1f(this.um.uT, t);
      gl.uniform1f(this.um.uF, Math.max(this.zoom, this.zoom * 1.36 * k.height / k.width)); gl.uniform2f(this.um.uL, this.px, -this.py); gl.drawArrays(gl.TRIANGLES, 0, 3);
    } else { const c = k.getContext('2d'), w = k.width * .8, h = w * CH / CW; c.clearRect(0, 0, k.width, k.height); c.drawImage(this.tele[this.faccia % 2], (k.width - w) / 2, (k.height - h) / 2, w, h); }
    if (this.vista && !calmo) this.avvia(); else if (this.vista && Math.abs(this.y.meta - this.y.v) > .001) this.avvia();
  }
}
