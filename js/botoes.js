// Desenho: botões em SVG para as telas e a mesa em canvas para a partida.
const hex = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
const luz = c => { const [r, g, b] = hex(c); return (r * .3 + g * .59 + b * .11) / 255; };
const difer = (a, b) => { const x = hex(a), y = hex(b); return Math.hypot(x[0] - y[0], x[1] - y[1], x[2] - y[2]); };
const tinta = c => luz(c) > .58 ? '#14161a' : '#ffffff';
let uid = 0;
function faixasSVG(e, c) {
  return e === 'v' ? `<path fill="${c}" d="M22 0h14v100H22zM64 0h14v100H64z"/>` : e === 'h' ? `<path fill="${c}" d="M0 22h100v14H0zM0 64h100v14H0z"/>`
    : e === 'd' ? `<path fill="${c}" d="M0 4 14 -6 104 92 88 104z"/>` : e === 'm' ? `<path fill="${c}" d="M50 0h50v100H50z"/>` : e === 'c' ? `<circle cx="50" cy="50" r="27" fill="none" stroke="${c}" stroke-width="9"/>` : '';
}
function botao(t, tam = 40, txt = t.s) { // o "escudo" de cada clube é o próprio botão
  const k = 'b' + uid++, liso = t.e === 's' || t.e === 'c';
  return `<svg class="bt" width="${tam}" height="${tam}" viewBox="0 0 100 104" aria-hidden="true"><defs><clipPath id="${k}"><circle cx="50" cy="50" r="38"/></clipPath></defs>
<ellipse cx="51" cy="56" rx="48" ry="47" fill="#000" opacity=".28"/><circle cx="50" cy="50" r="48" fill="${t.c2}"/><circle cx="50" cy="50" r="47" fill="none" stroke="#000" stroke-opacity=".28" stroke-width="2"/>
<g clip-path="url(#${k})"><path fill="${t.c1}" d="M0 0h100v100H0z"/>${faixasSVG(t.e, t.c2)}</g><circle cx="50" cy="50" r="38" fill="none" stroke="#000" stroke-opacity=".3" stroke-width="2"/>
<path d="M20 38A33 33 0 0 1 66 20" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="5" stroke-linecap="round"/>
${txt && tam >= 34 ? `<text x="50" y="61" text-anchor="middle" font-family="Barlow Semi Condensed,Arial Narrow,sans-serif" font-weight="800" font-size="31" fill="${tinta(t.c1)}" ${liso ? '' : `stroke="${t.c1}" stroke-width="7" paint-order="stroke" stroke-linejoin="round"`}>${esc(txt)}</text>` : ''}</svg>`;
}
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' })[c]);

const Som = {
  ctx: null, on: true,
  liga() { try { this.ctx ??= new (window.AudioContext || window.webkitAudioContext)(); this.ctx.resume?.(); } catch {} },
  ruido(d, f, v, q = 1) { if (!this.on || !this.ctx) return; const c = this.ctx, b = c.createBuffer(1, c.sampleRate * d, c.sampleRate), x = b.getChannelData(0); for (let i = 0; i < x.length; i++) x[i] = (Math.random() * 2 - 1) * (1 - i / x.length);
    const s = c.createBufferSource(), k = c.createBiquadFilter(), g = c.createGain(); s.buffer = b; k.type = 'bandpass'; k.frequency.value = f; k.Q.value = q; g.gain.value = v; s.connect(k).connect(g).connect(c.destination); s.start(); },
  clique() { this.ruido(.045, 2400 + Math.random() * 700, .5, 3); },
  gol() { this.ruido(2.2, 700, .5, .6); },
  apito(n = 1) { if (!this.on || !this.ctx) return; const c = this.ctx; for (let i = 0; i < n; i++) { const o = c.createOscillator(), g = c.createGain(), t = c.currentTime + i * .28; o.type = 'square'; o.frequency.value = 2300; g.gain.setValueAtTime(.05, t); g.gain.exponentialRampToValueAtTime(.001, t + .22); o.connect(g).connect(c.destination); o.start(t); o.stop(t + .24); } }
};

class Mesa { // anima a Partida: cada passo tem peteleco, bola correndo e botões deslizando
  constructor(cv, P, aoPasso) {
    this.cv = cv; this.P = P; this.aoPasso = aoPasso; this.g = cv.getContext('2d'); this.vel = 1; this.pausa = false; this.vira = !!P.T[1].eu; this.calmo = matchMedia('(prefers-reduced-motion:reduce)').matches; this.k = 1; this.desc = null; this.espera = 0;
    this.cor = P.T.map(t => { const x = T(t.id); return { c1: x.c1, c2: x.c2, e: x.e }; });
    const [a, b] = this.cor; if (difer(a.c1, b.c1) < 110) { [b.c1, b.c2] = [b.c2, b.c1]; if (difer(a.c1, b.c1) < 110) { b.c1 = luz(a.c1) > .5 ? '#22252b' : '#f4f4f4'; b.e = 's'; } }
    this.A = this.copia(); this.B = this.A; this.ro = new ResizeObserver(() => this.mede()); this.ro.observe(cv.parentElement); this.mede();
    this.quadro = this.quadro.bind(this); this.raf = requestAnimationFrame(this.quadro);
  }
  copia() { return { P: this.P.P.map(l => l.map(q => ({ ...q }))), b: { ...this.P.bola } }; }
  fecha() { cancelAnimationFrame(this.raf); this.ro.disconnect(); }
  mede() {
    const c = this.cv.parentElement.getBoundingClientRect(), d = Math.min(3, devicePixelRatio || 1); if (!c.width || !c.height) return;
    const raz = 1.6, w = Math.min(c.width, c.height / raz), h = Math.min(c.height, w * 1.75); this.w = w; this.h = h; this.d = d;
    this.cv.width = w * d; this.cv.height = h * d; this.cv.style.width = w + 'px'; this.cv.style.height = h + 'px';
    this.bx = w * .045; this.by = h * .052; this.cw = w - this.bx * 2; this.ch = h - this.by * 2; this.r = w * .041; this.pintaMesa(); this.sprites(); this.desenha(1);
  }
  aro(p, X, Y, i, gol) { // aro do nível, com um brilho que gira; o do extraordinário é um arco-íris em movimento
    const { g, r } = this, n = nivel(p), t = this.calmo ? 0 : performance.now() / 1000, traço = () => { g.beginPath(); gol ? g.roundRect(X - r * 1.35, Y - r * .62, r * 2.7, r * 1.24, r * .16) : g.arc(X, Y, r * 1.02, 0, 7); g.stroke(); };
    g.lineWidth = r * (n > 4 ? .24 : .17);
    if (n > 4) { const c = g.createConicGradient(t * 2.4, X, Y); for (let k = 0; k <= 6; k++) c.addColorStop(k / 6, `hsl(${k * 60} 100% 62%)`); g.strokeStyle = c; } else g.strokeStyle = ['', '#b9743f', '#d3dbe0', '#ffc928', '#7fe3ff'][n];
    traço(); if (this.calmo || n > 4) return;
    const c = g.createConicGradient(t * 1.3 + i * .9, X, Y); c.addColorStop(0, '#fff0'); c.addColorStop(.08, '#fff'); c.addColorStop(.16, '#fff0'); g.strokeStyle = c; traço();
  }
  xy(q) { return [this.bx + (this.vira ? 1 - q.x : q.x) * this.cw, this.by + (this.vira ? q.y : 1 - q.y) * this.ch]; }
  pintaMesa() {
    const { w, h, d, bx, by, cw, ch } = this, c = this.fundo = document.createElement('canvas'); c.width = w * d; c.height = h * d; const g = c.getContext('2d'); g.scale(d, d);
    g.fillStyle = '#8a4b1f'; g.beginPath(); g.roundRect(0, 0, w, h, 12); g.fill(); g.strokeStyle = '#6b3712'; g.lineWidth = 1; for (let i = 2; i < w; i += 5) { g.globalAlpha = .25; g.beginPath(); g.moveTo(i, 0); g.lineTo(i + 2, h); g.stroke(); } g.globalAlpha = 1;
    const m = 7; g.fillStyle = '#0c7a45'; g.fillRect(m, m, w - m * 2, h - m * 2); g.save(); g.beginPath(); g.rect(m, m, w - m * 2, h - m * 2); g.clip();
    for (let i = 0; i < 12; i += 2) { g.fillStyle = '#0f8850'; g.fillRect(m, by + ch * i / 12, w, ch / 12); }
    const s = g.createLinearGradient(0, 0, 0, 14); s.addColorStop(0, 'rgba(0,0,0,.35)'); s.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = s; g.fillRect(m, m, w, 12); g.restore();
    g.strokeStyle = '#f5f7f2'; g.lineWidth = Math.max(1.5, w * .005); g.strokeRect(bx, by, cw, ch); const X = v => bx + v * cw, Y = v => by + v * ch;
    g.beginPath(); g.moveTo(X(0), Y(.5)); g.lineTo(X(1), Y(.5)); g.stroke(); g.beginPath(); g.arc(X(.5), Y(.5), cw * .135, 0, 7); g.stroke(); g.fillStyle = '#f5f7f2';
    g.beginPath(); g.arc(X(.5), Y(.5), 3, 0, 7); g.fill();
    for (const t of [0, 1]) { const f = v => Y(t ? 1 - v : v); g.strokeRect(X(.2), Math.min(f(0), f(.155)), cw * .6, ch * .155); g.strokeRect(X(.36), Math.min(f(0), f(.055)), cw * .28, ch * .055); g.beginPath(); g.arc(X(.5), f(.11), 2.5, 0, 7); g.fill();
      g.beginPath(); g.arc(X(.5), f(.11), cw * .135, t ? Math.PI * 1.2 : Math.PI * .2, t ? Math.PI * 1.8 : Math.PI * .8); g.save(); g.clip(new Path2D(`M0 ${t ? 0 : f(.155)}H${w}V${t ? f(.155) : h}H0Z`)); g.stroke(); g.restore();
      const gw = cw * .19, gh = by * .72, gy = t ? Y(1) : Y(0) - gh; g.fillStyle = 'rgba(255,255,255,.22)'; g.fillRect(X(.5) - gw / 2, gy, gw, gh); g.save(); g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = .7; for (let i = 0; i <= 10; i++) { g.beginPath(); g.moveTo(X(.5) - gw / 2 + gw * i / 10, gy); g.lineTo(X(.5) - gw / 2 + gw * i / 10, gy + gh); g.stroke(); } for (let i = 1; i < 4; i++) { g.beginPath(); g.moveTo(X(.5) - gw / 2, gy + gh * i / 4); g.lineTo(X(.5) + gw / 2, gy + gh * i / 4); g.stroke(); } g.strokeStyle = '#fff'; g.lineWidth = 2.5; g.strokeRect(X(.5) - gw / 2, gy, gw, gh); g.restore(); }
  }
  sprites() { // um molde por time; o número entra na hora de desenhar
    this.sp = this.cor.map(c => [false, true].map(gol => { const r = this.r * this.d, s = document.createElement('canvas'); s.width = s.height = r * 3; const g = s.getContext('2d'); g.translate(r * 1.5, r * 1.5);
      if (gol) { const W = r * 1.35, H = r * .62; g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(-W + 2, -H + r * .22, W * 2, H * 2); g.fillStyle = c.c2; g.beginPath(); g.roundRect(-W, -H, W * 2, H * 2, r * .16); g.fill(); g.fillStyle = c.c1; g.beginPath(); g.roundRect(-W + r * .16, -H + r * .16, (W - r * .16) * 2, (H - r * .16) * 2, r * .08); g.fill(); g.strokeStyle = 'rgba(0,0,0,.4)'; g.lineWidth = r * .06; g.beginPath(); g.roundRect(-W, -H, W * 2, H * 2, r * .16); g.stroke(); g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(-W + r * .25, -H + r * .2, W * 1.5, r * .12); return s; }
      g.fillStyle = 'rgba(0,0,0,.36)'; g.beginPath(); g.arc(r * .08, r * .2, r, 0, 7); g.fill(); g.fillStyle = c.c2; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill(); g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = r * .05; g.stroke();
      g.save(); g.beginPath(); g.arc(0, 0, r * .8, 0, 7); g.clip(); g.fillStyle = c.c1; g.fillRect(-r, -r, r * 2, r * 2); g.fillStyle = c.c2; const e = c.e;
      if (e === 'v') { g.fillRect(-r * .62, -r, r * .3, r * 2); g.fillRect(r * .32, -r, r * .3, r * 2); } if (e === 'h') { g.fillRect(-r, -r * .62, r * 2, r * .3); g.fillRect(-r, r * .32, r * 2, r * .3); } if (e === 'd') { g.rotate(.8); g.fillRect(-r * 2, -r * .15, r * 4, r * .3); g.rotate(-.8); } if (e === 'm') g.fillRect(0, -r, r, r * 2); if (e === 'c') { g.strokeStyle = c.c2; g.lineWidth = r * .16; g.beginPath(); g.arc(0, 0, r * .6, 0, 7); g.stroke(); }
      g.restore(); g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = r * .05; g.beginPath(); g.arc(0, 0, r * .8, 0, 7); g.stroke();
      g.strokeStyle = 'rgba(255,255,255,.6)'; g.lineWidth = r * .1; g.lineCap = 'round'; g.beginPath(); g.arc(0, 0, r * .68, Math.PI * 1.08, Math.PI * 1.6); g.stroke(); return s; }));
  }
  quadro(ts) {
    this.raf = requestAnimationFrame(this.quadro); const dt = Math.min(60, ts - (this.ts ?? ts)); this.ts = ts; if (this.pausa) { if (this.sujo) { this.sujo = false; this.desenha(this.k); } return; }
    if (this.espera > 0) { this.espera -= dt * (this.vel > 1 ? 1.6 : 1); this.desenha(this.k); return; }
    const D = this.desc && /gol|defesa|fora|pk/.test(this.desc.t) ? 1150 : 840; this.k += dt * this.vel / D;
    if (this.k >= 1) { this.k = 1; if (this.desc && !this.desc.visto) { this.desc.visto = true; this.desenha(1); this.aoPasso(this.desc, 1); if (this.desc.t === 'gol') { this.espera = 2100; return; } if (this.desc.para || this.desc.t === 'intervalo' || this.desc.t === 'vaipen') { this.espera = 700; return; } if (/pk/.test(this.desc.t)) { this.espera = 650; return; } }
      if (this.P.fim) { this.desenha(1); this.fecha(); this.aoPasso({ t: 'acabou' }, 1); return; }
      this.A = this.copia(); this.desc = this.P.passo(); this.B = this.copia(); this.k = 0; if (this.desc) { if (this.desc.i !== undefined && !this.desc.para) Som.clique(); this.aoPasso(this.desc, 0); } }
    this.desenha(this.k);
  }
  desenha(k) {
    const { g, d, r } = this; if (!this.fundo) return; g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(this.fundo, 0, 0); g.setTransform(d, 0, 0, d, 0, 0);
    const solta = v => 1 - (1 - clamp(v, 0, 1)) ** 3, mix = (a, b, v) => ({ x: a.x + (b.x - a.x) * v, y: a.y + (b.y - a.y) * v }), D = this.desc, chuta = D && D.i !== undefined && !D.para, alvo = D?.saiu || this.B.b;
    const kb = chuta ? solta((k - .12) / .6) : solta(k), bola = mix(this.A.b, alvo, kb);
    g.textAlign = 'center'; g.textBaseline = 'middle'; let ped = null;
    for (const l of [0, 1]) this.P.T[l].xi.forEach((x, i) => { if (x.fora) return;
      const at = ((i * 7 + l * 3) % 11) / 11 * .22, a = this.A.P[l][i], b = this.B.P[l][i]; let q;
      if (chuta && l === D.l && i === D.i) { const v = clamp(k / .12, 0, 1), bat = mix(a, this.A.b, v * .7); q = k < .12 ? bat : mix(bat, b, solta((k - .3) / .65)); ped = [q, k]; } else q = mix(a, b, solta((k - .1 - at) / .62));
      const [X, Y] = this.xy(q), s = this.sp[l][i ? 0 : 1], z = r * 3; g.drawImage(s, X - z / 2, Y - z / 2, z, z); this.aro(x.p, X, Y, i + l * 11, !i);
      const c = this.cor[l]; g.font = `800 ${r * (i ? .92 : .85)}px "Barlow Semi Condensed",sans-serif`; g.lineWidth = r * .3; g.strokeStyle = c.c1; g.lineJoin = 'round'; const n = i + 1; if (i && c.e !== 's') g.strokeText(n, X, Y + r * .06); g.fillStyle = tinta(c.c1); g.fillText(n, X, Y + r * .06); });
    if (ped && ped[1] < .3) { const [X, Y] = this.xy(ped[0]), v = ped[1] / .3, [bx2, by2] = this.xy(alvo), ang = Math.atan2(by2 - Y, bx2 - X); g.save(); g.globalAlpha = .8 * (1 - v); g.translate(X - Math.cos(ang) * r * (.5 + v), Y - Math.sin(ang) * r * (.5 + v)); g.fillStyle = '#ffcf1a'; g.beginPath(); g.arc(0, 0, r * 1.05, 0, 7); g.fill(); g.strokeStyle = '#b98900'; g.lineWidth = 1.5; g.stroke(); g.restore(); } // palheta
    const [X, Y] = this.xy(bola), br = r * .42; g.fillStyle = 'rgba(0,0,0,.4)'; g.beginPath(); g.arc(X + 1, Y + br * .4, br, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(X, Y, br, 0, 7); g.fill(); g.strokeStyle = '#1a1a1a'; g.lineWidth = 1.2; g.stroke(); g.fillStyle = '#1a1a1a'; g.beginPath(); g.arc(X, Y, br * .34, 0, 7); g.fill();
  }
}
