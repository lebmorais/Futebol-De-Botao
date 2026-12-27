// Partida lance a lance. Cada passo é um peteleco: passe, drible ou chute decidido pelos atributos.
// x vai de 0 a 1 na largura; y de 0 a 1 no comprimento. O mandante (lado 0) ataca para y = 1.
const LOG = v => 1 / (1 + Math.exp(-v));
const dist = (ax, ay, bx, by) => Math.hypot(ax - bx, (ay - by) * 1.5);
const CANSADO = 80; // abaixo disso a energia começa a pesar nos atributos
class Partida {
  constructor(a, b, o = {}) {
    this.T = [a, b]; this.o = o; this.min = 0; this.tempo = 1; this.gol = [0, 0]; this.ev = [];
    this.st = [0, 1].map(() => ({ ch: 0, al: 0, po: 0, fa: 0 })); this.subs = [0, 0]; this.jogou = [a, b].map(t => t.xi.map(x => x.p.id));
    this.acr = [1 + rnd() * 2, 2 + rnd() * 3]; this.comeca = rnd() < .5 ? 0 : 1; this.lado = this.comeca; this.fase = 'saida';
    this.P = [0, 1].map(l => a && this.T[l].xi.map((x, i) => this.casa(l, i, .5, .5, true))); this.bola = { x: .5, y: .5 }; this.dono = 10; this.fim = false; this.pen = null;
  }
  pr(l, y) { return l ? 1 - y : y; }
  casa(l, i, bx, by, saida) { // posição do botão i conforme a bola
    const [pos, fx, fy] = this.T[l].xi[i].s; const p = this.pr(l, by), lx = l ? 1 - bx : bx; let x = fx, y = fy;
    if (saida) y = pos === 'GOL' ? .03 : fy * .52 + .02;
    else if (pos === 'GOL') { y = .03 + p * .04; x = .5 + (lx - .5) * .16; }
    else { const m = this.T[l].ment * .035; y = clamp(fy + (p - .5) * .5 + m + (rnd() - .5) * .07, .1, .94); x = clamp(fx + (lx - fx) * .2 + (rnd() - .5) * .08, .05, .95); }
    return l ? { x: 1 - x, y: 1 - y } : { x, y };
  }
  V(l, i, k) { const { p, s } = this.T[l].xi[i]; return p.a[k] * (.86 + .14 * Math.min(1, p.en / 80)) * (p.p === s[0] ? 1 : .94) + (l || this.o.neutro ? 0 : 1.1); }
  vivos(l) { return this.T[l].xi.map((x, i) => i).filter(i => !this.T[l].xi[i].fora); }
  perto(l, x, y, gol) { let m = null, d = 9; for (const i of this.vivos(l)) { if (!i && !gol) continue; const q = this.P[l][i], e = dist(q.x, q.y, x, y); if (e < d) d = e, m = i; } return [m, d]; }
  nome(l, i) { return this.T[l].xi[i].p.n; }
  arruma() { // todos deslizam para o novo desenho; o marcador mais próximo fecha na bola
    const { x: bx, y: by } = this.bola, l = this.lado;
    for (const s of [0, 1]) this.T[s].xi.forEach((x, i) => { if (!x.fora) this.P[s][i] = this.casa(s, i, bx, by); });
    if (this.dono !== null) this.P[l][this.dono] = { x: bx, y: by + (l ? .018 : -.018) };
    const d = this.perto(1 - l, bx, by)[0]; if (d !== null) { const q = this.P[1 - l][d]; q.x += (bx - q.x) * .6; q.y += (by + (l ? -.05 : .05) - q.y) * .6; }
    const al = []; for (const s of [0, 1]) this.vivos(s).forEach(i => al.push([this.P[s][i], !i || (s === l && i === this.dono)]));
    for (let k = 0; k < 5; k++) for (let a = 0; a < al.length; a++) for (let b = a + 1; b < al.length; b++) {
      const A = al[a][0], B = al[b][0], e = dist(A.x, A.y, B.x, B.y) || .001, f = .088 - e; if (f <= 0) continue;
      const ux = (A.x - B.x) / e || .5, uy = (A.y - B.y) / e, wa = al[a][1] ? 0 : al[b][1] ? 1 : .5, wb = al[b][1] ? 0 : al[a][1] ? 1 : .5;
      A.x = clamp(A.x + ux * f * wa, .04, .96); A.y = clamp(A.y + uy * f * wa, .02, .98); B.x = clamp(B.x - ux * f * wb, .04, .96); B.y = clamp(B.y - uy * f * wb, .02, .98); }
  }
  passaBola(l, i, x, y) { this.lado = l; this.dono = i; this.bola = { x: clamp(x, .05, .95), y: clamp(y, .04, .96) }; }
  passo() {
    if (this.fim) return null; if (this.fase === 'pen') return this.cobra();
    if (this.fase === 'saida') { for (const s of [0, 1]) this.T[s].xi.forEach((x, i) => { this.P[s][i] = this.casa(s, i, .5, .5, true); });
      const v = this.vivos(this.lado); this.dono = v[v.length - 1]; this.bola = { x: .5, y: .5 }; this.P[this.lado][this.dono] = { x: .5, y: .5 + (this.lado ? .02 : -.02) }; this.fase = 'jogo'; return { t: 'saida' }; }
    const dt = .34 + rnd() * .16; this.min += dt;
    for (const s of [0, 1]) this.T[s].xi.forEach(x => { if (!x.fora) x.p.en = Math.max(5, x.p.en - .062 * (1.35 - x.p.a[6] / 200)); });
    const lim = this.tempo === 1 ? 45 + this.acr[0] : 90 + this.acr[1];
    if (this.min >= lim && !this.falta) return this.apita();
    this.trocaIA();
    const l = this.lado, o = 1 - l; this.st[l].po++;
    if (this.falta === 'penalti') { this.falta = null; return this.chute(l, this.cobrador(l), 'penalti'); }
    if (this.falta === 'direta') { this.falta = null; return this.chute(l, this.cobrador(l), 'falta'); }
    const i = this.dono, { x, y } = this.bola, p = this.pr(l, y), centro = 1 - Math.abs(x - .5) * 1.5, m = this.T[l].ment, mo = this.T[o].ment;
    if (i && p > .68 && rnd() < clamp((p - .66) * 2.1, .04, .62) * centro * (1 + m * .15)) return this.chute(l, i, 'chute');
    const [d] = this.perto(o, x, y), bonus = .1 * m + .13 * mo + (this.vivos(l).length - this.vivos(o).length) * .16;
    if (i && rnd() < (p > .6 ? .34 : .24)) return this.drible(l, i, d, p, bonus);
    return this.passe(l, i, p, bonus);
  }
  passe(l, i, p, bonus) {
    const o = 1 - l, { x, y } = this.bola, op = this.vivos(l).filter(j => j !== i && j).map(j => { const q = this.P[l][j], d = dist(q.x, q.y, x, y); return [j, Math.exp((this.pr(l, q.y) - p) * 3.4 - Math.abs(d - .3) * 3.2), d]; });
    let u = rnd() * op.reduce((s, q) => s + q[1], 0), k = 0; while (k < op.length - 1 && (u -= op[k][1]) > 0) k++;
    const [j, , d] = op[k], q = this.P[l][j], [mk] = this.perto(o, q.x, q.y), np = this.pr(l, q.y);
    const df = (this.V(l, i, 2) * .75 + this.V(l, j, 5) * .25) - (this.V(o, mk, 1) * .7 + this.V(o, mk, 5) * .3);
    const ok = rnd() < LOG(1.85 + .016 * df - d * 1.1 - Math.max(0, np - .55) * 2.1 + bonus), de = i;
    if (ok) { this.passaBola(l, j, q.x, q.y); this.assist = i; const r = { t: 'passe', l, i: de, txt: np > .72 ? `${this.nome(l, de)} acha ${this.nome(l, j)} perto da área` : null }; this.arruma(); return r; }
    const cx = x + (q.x - x) * .8, cy = y + (q.y - y) * .8, [z] = this.perto(o, cx, cy); this.passaBola(o, z, cx, cy); this.assist = null; this.arruma(); return { t: 'corte', l, i: de, txt: p > .6 ? `${this.nome(o, z)} corta o passe` : null };
  }
  drible(l, i, d, p, bonus) {
    const o = 1 - l, { x, y } = this.bola, df = (this.V(l, i, 3) * .65 + this.V(l, i, 5) * .35) - (this.V(o, d, 1) * .65 + this.V(o, d, 6) * .35);
    if (rnd() < LOG(.55 + .016 * df + bonus - Math.max(0, p - .6) * .8)) {
      const av = .07 + rnd() * .08; this.passaBola(l, i, x + (.5 - x) * (p > .7 ? .3 : 0) + (rnd() - .5) * .14, y + (l ? -av : av)); const r = { t: 'drible', l, i, txt: p > .6 ? `${this.nome(l, i)} passa por ${this.nome(o, d)}` : null }; this.arruma(); return r; }
    if (rnd() < .42) return this.faz_falta(l, i, d, p, x);
    this.passaBola(o, d, x, y); this.assist = null; this.arruma(); return { t: 'corte', l, i, txt: p > .6 ? `${this.nome(o, d)} desarma ${this.nome(l, i)}` : null };
  }
  faz_falta(l, i, d, p, x) {
    const o = 1 - l, inf = this.T[o].xi[d]; this.st[o].fa++; let txt = `Falta de ${inf.p.n} em ${this.nome(l, i)}`, t = 'falta';
    const u = rnd(), jaAm = this.ev.some(e => e.t === 'am' && e.p.id === inf.p.id);
    if (u < .009 || (u < .3 && jaAm && rnd() < .3)) { inf.fora = true; this.ev.push({ t: 'ver', l: o, m: this.rel(), p: inf.p }); txt = `Cartão vermelho para ${inf.p.n}`; t = 'ver'; }
    else if (u < .3 && !jaAm) { this.ev.push({ t: 'am', l: o, m: this.rel(), p: inf.p }); txt = `Cartão amarelo para ${inf.p.n}`; t = 'am'; }
    const alvo = this.T[l].xi[i]; if (rnd() < .022) { this.ev.push({ t: 'les', l, m: this.rel(), p: alvo.p }); txt = `${alvo.p.n} sente a pancada e não continua`; const b = this.melhorTroca(l, i); if (b >= 0 && this.subs[l] < 5) this.troca(l, i, b); else alvo.fora = true; if (this.T[l].xi[i].fora) this.dono = this.vivos(l).pop(); }
    if (p > .87 && Math.abs(x - .5) < .3 && rnd() < .5) { this.falta = 'penalti'; txt = `Pênalti! ${inf.p.n} derruba ${alvo.p.n}`; this.bola = { x: .5, y: l ? .11 : .89 }; }
    else if (p > .72 && Math.abs(x - .5) < .34 && rnd() < .55) this.falta = 'direta';
    if (this.falta) this.dono = this.cobrador(l); this.arruma(); return { t, l, i, txt, para: true };
  }
  cobrador(l) { return this.vivos(l).filter(i => i).sort((a, b) => this.T[l].xi[b].p.a[4] - this.T[l].xi[a].p.a[4])[0]; }
  chute(l, i, tipo) {
    const o = 1 - l, { x, y } = this.bola, g = l ? 0 : 1, d = dist(x, y, .5, g), fin = this.V(l, i, 4), gol = this.T[o].xi[0].fora ? 20 : this.V(o, 0, 0), n = this.nome(l, i); this.st[l].ch++;
    const pg = tipo === 'penalti' ? clamp(.77 + (fin - gol) * .004, .55, .93) : clamp((tipo === 'falta' ? .085 : .34 * Math.exp(-d * 3.1)) * Math.exp(.017 * (fin - gol)), .015, .62);
    const u = rnd(); let gx, r;
    if (u < pg) { this.gol[l]++; this.st[l].al++; const as = tipo === 'chute' && this.assist !== null && this.assist !== i && rnd() < .8 ? this.T[l].xi[this.assist]?.p : null;
      const e = { t: 'gol', l, m: this.rel(), p: this.T[l].xi[i].p, as, pen: tipo === 'penalti' }; this.ev.push(e); gx = .5 + (rnd() < .5 ? -1 : 1) * (.03 + rnd() * .055);
      r = { t: 'gol', l, i, tipo, ev: e, txt: `Gol de ${n}${as ? ', passe de ' + as.n : ''}` }; this.bola = { x: gx, y: l ? -.022 : 1.022 }; this.dono = null; this.lado = o; this.fase = 'saida'; }
    else if (u < pg + (1 - pg) * (tipo === 'penalti' ? .7 : .36)) { this.st[l].al++; gx = .5 + (rnd() - .5) * .16; this.passaBola(o, 0, gx, l ? .045 : .955); this.P[o][0] = { x: gx, y: l ? .03 : .97 }; r = { t: 'defesa', l, i, txt: `${this.nome(o, 0)} defende o chute de ${n}` }; }
    else if (u < pg + (1 - pg) * .58 && tipo !== 'penalti') { const [z] = this.perto(o, .5 + (x - .5) * .7, y + (g - y) * .4); this.passaBola(o, z, .5 + (x - .5) * .7, y + (g - y) * .45); this.arruma(); r = { t: 'corte', l, i, txt: `${this.nome(o, z)} trava o chute de ${n}` }; }
    else { gx = .5 + (rnd() < .5 ? -1 : 1) * (.13 + rnd() * .16); r = { t: 'fora', l, i, txt: rnd() < .15 ? `${n} acerta a trave` : `${n} chuta para fora` }; this.bola = { x: gx, y: l ? -.02 : 1.02 }; this.dono = 0; this.lado = o; this.tiro = true; }
    this.assist = null; if (r.t === 'fora') { const b = this.bola; this.bola = { x: .5, y: l ? .05 : .95 }; r.saiu = b; this.arruma(); }
    return r;
  }
  rel() { const b = this.tempo === 1 ? 45 : 90; return this.min > b ? `${b}+${Math.ceil(this.min - b)}` : String(Math.max(1, Math.ceil(this.min))); }
  apita() {
    this.falta = null;
    if (this.tempo === 1) { this.tempo = 2; this.min = 45; this.lado = 1 - this.comeca; this.fase = 'saida'; return { t: 'intervalo', txt: 'Fim do primeiro tempo' }; }
    const [a, b] = this.o.antes || [0, 0]; if (this.o.decide && this.gol[0] + a === this.gol[1] + b) { this.fase = 'pen'; this.pen = { s: [0, 0], n: [0, 0], log: [[], []] }; this.lado = 0; this.poePen(); return { t: 'vaipen', txt: 'Tudo igual. A vaga sai nos pênaltis' }; }
    this.fim = true; return { t: 'fim', txt: 'Fim de jogo' };
  }
  poePen() { const l = this.lado, v = this.vivos(l).filter(i => i).sort((a, b) => this.T[l].xi[b].p.a[4] - this.T[l].xi[a].p.a[4]); this.dono = v[this.pen.n[l] % v.length]; this.bola = { x: .5, y: .89 };
    for (const s of [0, 1]) this.T[s].xi.forEach((x, i) => { this.P[s][i] = i ? { x: .1 + ((i - 1) % 5) * .2, y: (s ? .44 : .56) + (i > 5 ? .06 : 0) * (s ? -1 : 1) } : s === l ? { x: .9, y: .74 } : { x: .5, y: .975 }; }); this.P[l][this.dono] = { x: .5, y: .86 }; }
  cobra() {
    const q = this.pen, l = this.lado, i = this.dono; if (q.pronto) { q.pronto = false; this.poePen(); return { t: 'poe' }; }
    const g = rnd() < clamp(.76 + (this.V(l, i, 4) - this.V(1 - l, 0, 0)) * .004, .55, .92), z = rnd() < .5 ? -1 : 1; q.s[l] += g; q.n[l]++; q.log[l].push(g); this.bola = g ? { x: .5 + z * .07, y: 1.022 } : { x: .5 + z * .06, y: .955 }; this.P[1 - l][0] = { x: .5 + (g ? -z : z) * .06, y: .975 };
    const r = { t: g ? 'pkgol' : 'pkerro', l, i, txt: g ? `${this.nome(l, i)} converte` : `${this.nome(l, i)} perde a cobrança` };
    const [a, b] = q.s, ra = Math.max(0, 5 - q.n[0]), rb = Math.max(0, 5 - q.n[1]);
    if (a > b + rb && (q.n[0] <= 5 && q.n[1] <= 5 ? true : q.n[0] === q.n[1]) || b > a + ra && (q.n[0] <= 5 && q.n[1] <= 5 ? true : q.n[0] === q.n[1])) { this.fim = true; this.dono = null; } else { this.lado = 1 - l; q.pronto = true; }
    return r;
  }
  melhorTroca(l, i) { const pos = this.T[l].xi[i].s[0]; let m = -1, v = 0; this.T[l].banco.forEach((p, k) => { if ((pos === 'GOL') !== (p.p === 'GOL')) return; const n = nota(p, pos); if (n > v) v = n, m = k; }); return m; }
  // troca rápida: do mais cansado ao menos, o melhor reserva descansado para cada posição, dentro das trocas que restam
  cansados(l) {
    const usado = new Set(), o = [];
    for (const i of this.vivos(l).filter(i => this.T[l].xi[i].p.en < CANSADO).sort((a, b) => this.T[l].xi[a].p.en - this.T[l].xi[b].p.en)) {
      if (o.length >= 5 - this.subs[l]) break;
      const { p, s } = this.T[l].xi[i], e = this.T[l].banco.filter(q => !usado.has(q) && (q.p === 'GOL') === (s[0] === 'GOL') && q.en >= p.en + 10).sort((a, b) => nota(b, s[0]) - nota(a, s[0]))[0];
      if (e) usado.add(e), o.push({ i, pos: s[0], sai: p, entra: e });
    }
    return o;
  }
  troca(l, i, k) { const x = this.T[l].xi[i], e = this.T[l].banco[k]; if (this.subs[l] >= 5 || x.fora || !e) return false; this.subs[l]++; this.ev.push({ t: 'sub', l, m: this.rel(), p: e, sai: x.p }); x.p = e; this.T[l].banco.splice(k, 1); this.jogou[l].push(e.id); return true; }
  trocaIA() { if (this.min < 60) return; for (const l of [0, 1]) if (!this.T[l].eu && this.subs[l] < 3 && this.min > 62 + this.subs[l] * 8) { const c = this.vivos(l).filter(i => i).sort((a, b) => this.T[l].xi[a].p.en - this.T[l].xi[b].p.en)[0], k = this.melhorTroca(l, c); if (k >= 0) this.troca(l, c, k); else this.subs[l] = 3; }
    const l = this.T.findIndex(t => !t.eu); if (l >= 0) { const s = this.gol[l] - this.gol[1 - l]; this.T[l].ment = this.min > 70 ? (s < 0 ? 1 : s > 0 ? -1 : 0) : 0; } }
  ateOFim() { let n = 0; while (!this.fim && n++ < 2000) this.passo(); }
}
function abrePartida(j) {
  const c = S.c[j.k], casa = j.m[0] === S.eu, a = casa ? ladoMeu() : ladoIA(j.m[0]), b = casa ? ladoIA(j.m[1]) : ladoMeu(), unico = ehUnico(j.k, j.r), v = ehVolta(j.k, j.r) ? c.r[j.r - 1][j.i] : null;
  return new Partida(a, b, { neutro: ehNeutro(j.k, j.r), decide: !!v || unico, antes: v ? [v[3], v[2]] : null });
}
