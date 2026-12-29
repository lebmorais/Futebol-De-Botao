// Motor da temporada: elencos, calendário, competições, dinheiro. Não toca na tela.
let S = null;
const rnd = Math.random, ri = (a, b) => a + Math.floor(rnd() * (b - a + 1));
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const semente = str => { let h = 1779033703; for (const c of String(str)) h = Math.imul(h ^ c.charCodeAt(0), 3432918353), h = h << 13 | h >>> 19;
  return () => { h |= 0; h = h + 0x6D2B79F5 | 0; let t = Math.imul(h ^ h >>> 15, 1 | h); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
const gauss = (r = rnd) => (r() + r() + r() + r() - 2) * 1.73;
const mistura = a => { a = [...a]; for (let i = a.length; i > 1;) { const j = Math.floor(rnd() * i--); [a[i], a[j]] = [a[j], a[i]]; } return a; };

const T = id => id === S?.eu ? S.clube : TIMES[id];
const NOMEC = { A:'Série A', B:'Série B', C:'Série C', D:'Série D', L:'Libertadores', K:'Copa do Brasil', M:'Mundial', get E() { return NOMEE[S.clube.uf]; } };
const daComp = k => (k === 'E' || k === 'M' ? 'do ' : 'da ') + NOMEC[k];
const MEDIA = { A:76, B:66, C:57, D:47 };

/* ---------- jogadores ---------- */
const nota = (p, pos = p.p) => { let s = 0; PESO[pos].forEach((w, i) => s += w * p.a[i]); return pos === p.p ? s : s * .95; };
const ovr = (p, pos) => Math.round(nota(p, pos));
function criaJogador(r, pos, alvo, idade, id, es) {
  const base = PERFIL[pos].map(o => alvo + o + gauss(r) * 4.5);
  let a = base.map(v => clamp(v, 5, 99));
  for (let k = 0; k < 4; k++) { const d = alvo - nota({ p: pos, a }); a = a.map((v, i) => PESO[pos][i] ? clamp(v + d, 5, 99) : v); }
  const u = r(), pick = l => l[Math.floor(r() * l.length)];
  const n = es ? pick(FORA[es][0]) + ' ' + pick(FORA[es][1]) : u < .16 ? pick(APELIDOS) : u < .24 ? pick(NOMES) + ' ' + pick(APELIDOS) : pick(NOMES) + ' ' + pick(SOBRE);
  const pot = Math.round(alvo + Math.max(0, (27 - idade) * (.4 + r() * 1.5)));
  return { id, n, p: pos, a: a.map(Math.round), id0: idade, pot: Math.min(97, pot) };
}
// Fase da carreira: a mesma regra define o rótulo nas telas e o peso no valor.
const FASE_N = { prom: 'Muito a evoluir', evo: 'Pode evoluir', auge: 'No auge', dec: 'Em declínio' };
const margem = p => p.id0 < 30 ? Math.max(0, p.pot - ovr(p)) : 0; // quanto ainda pode crescer (a evolução para aos 30)
const fase = p => p.id0 > 30 ? 'dec' : margem(p) >= 8 ? 'prom' : margem(p) >= 3 ? 'evo' : 'auge';
const pesoFase = p => { const f = fase(p);
  if (f === 'dec') return [.75, .6, .45, .3][p.id0 - 31] ?? .15;
  if (f === 'auge') return p.id0 > 28 ? 1 : 1.15;
  return 1.05 + .05 * Math.min(20, margem(p)); };
const valor = p => Math.round(60e3 * Math.exp(.19 * (nota(p) - 45)) * pesoFase(p) * (p.ex ? 1.2 : 1) / 1000) * 1000;
const salario = p => Math.round(60e3 * Math.exp(.17 * (nota(p) - 45)) * .004 * (p.ex ? 2.5 : 1) / 10) * 10;
// Nível do botão. Extraordinário (p.ex) não depende da força do momento: é um talento à parte.
const NIVEL = ['', 'Bronze', 'Prata', 'Ouro', 'Diamante', 'Extraordinário'];
const nivel = p => { const o = ovr(p); return p.ex ? 5 : o >= 80 ? 4 : o >= 68 ? 3 : o >= 56 ? 2 : 1; };
const novo = p => Object.assign(p, { en: 100, les: 0, sus: 0, am: 0, g: 0, j: 0 });

const VAGAS = ['GOL','ZAG','ZAG','LAT','LAT','VOL','VOL','MEI','MEI','ATA','ATA','GOL','ZAG','LAT','VOL','MEI','ATA','MEI','ATA'];
let cache = {};
function elenco(id) { // elenco de clube da máquina: gerado por semente, estável durante a temporada
  const k = id + '-' + S.ano; if (cache[k]) return cache[k];
  const f = S.f[id], t = TIMES[id];
  return cache[k] = VAGAS.map((pos, i) => {
    const era = Math.floor((S.ano + i % 4) / 4), passou = (S.ano + i % 4) % 4;
    let pid = `${id}.${i}.${era}`; if (S.foi[pid]) pid += 'x';
    const r = semente(pid + '|' + S.sem);
    return criaJogador(r, pos, clamp(f + gauss(r) * 2.4 - (i > 10 ? 4 : 0), 25, 96), 18 + Math.floor(r() * 13) + passou, pid, t.ext);
  });
}
function escala(jog, forma, serve = () => true) { // melhor onze para a formação
  const livres = jog.filter(serve), xi = Array(11).fill(null), F = FORMA[forma];
  const pares = [];
  F.forEach((s, i) => livres.forEach(p => pares.push([nota(p, s[0]) * (.8 + .2 * Math.min(1, (p.en ?? 100) / 85)), i, p])));
  pares.sort((a, b) => b[0] - a[0]);
  const usado = new Set();
  // primeiro quem joga na própria posição, depois os improvisos
  for (const so of [true, false]) for (const [, i, p] of pares) if (!xi[i] && !usado.has(p.id) && (!so || p.p === F[i][0])) { xi[i] = p; usado.add(p.id); }
  return xi;
}
const apto = p => !p.les && !p.sus;
function ladoIA(id) {
  const forma = ['4-4-2','4-3-3','4-2-3-1','3-5-2','4-3-3','4-4-2'][id % 6], e = elenco(id).map(p => ({ ...p, en: 100 })), xi = escala(e, forma);
  return { id, forma, ment: 0, xi: xi.map((p, i) => ({ p, s: FORMA[forma][i] })), banco: e.filter(p => !xi.includes(p)) };
}
function ladoMeu() {
  completaXI();
  const F = FORMA[S.forma], xi = S.xi.map(i => S.jog.find(p => p.id === i));
  return { id: S.eu, eu: true, forma: S.forma, ment: S.ment, xi: xi.map((p, i) => ({ p, s: F[i] })), banco: S.jog.filter(p => apto(p) && !xi.includes(p)).sort((a, b) => nota(b) - nota(a)).slice(0, 9) };
}
function autoXI() { S.xi = escala(S.jog, S.forma, apto).map(p => p?.id ?? null); if (S.xi.includes(null)) completaXI(); }
// Para descansar o time: escala quem fica fora do melhor onze (medido sem olhar a energia, para não alternar a cada toque).
// Faltando reserva, completam os titulares mais descansados. Devolve quantos titulares ficaram.
function escalaReservas() {
  const titulares = new Set(escala(S.jog.filter(apto).map(p => ({ ...p, en: 100 })), S.forma).map(p => p?.id));
  const xi = escala(S.jog, S.forma, p => apto(p) && !titulares.has(p.id)).map(p => p?.id ?? null);
  xi.forEach((id, i) => { if (id) return; const pos = FORMA[S.forma][i][0];
    xi[i] = S.jog.filter(p => apto(p) && !xi.includes(p.id) && (pos === 'GOL') === (p.p === 'GOL')).sort((a, b) => b.en - a.en || nota(b, pos) - nota(a, pos))[0]?.id ?? null; });
  S.xi = xi; completaXI(); return S.xi.filter(id => titulares.has(id)).length;
}
function completaXI() { // tira indisponíveis e preenche buracos; sobe júnior se faltar gente
  S.xi = S.xi.map(i => { const p = S.jog.find(q => q.id === i); return p && apto(p) ? i : null; });
  S.xi.forEach((id, i) => { if (id) return; const pos = FORMA[S.forma][i][0];
    let c = S.jog.filter(p => apto(p) && !S.xi.includes(p.id) && (pos === 'GOL') === (p.p === 'GOL')).sort((a, b) => nota(b, pos) - nota(a, pos))[0];
    if (!c) { c = novo(criaJogador(rnd, pos, forcaMeu() - 8, 17, 'j' + S.prox++)); S.jog.push(c); aviso(`${c.n} subiu dos juniores para completar o time.`); }
    S.xi[i] = c.id; });
}
function forcaMeu() { const v = S.xi.map((id, i) => { const p = S.jog.find(q => q.id === id); return p ? nota(p, FORMA[S.forma][i][0]) : 0; }).filter(Boolean); return v.length ? v.reduce((a, b) => a + b) / v.length : 46; }
const aviso = t => { S.av.unshift(t); S.av.length = Math.min(S.av.length, 14); };

/* ---------- competições ---------- */
// partida: [mandante, visitante, golsM, golsV, pênaltisM, pênaltisV]
function turnos(ids, dois) {
  const l = [...ids], n = l.length, out = [];
  for (let r = 0; r < n - 1; r++) {
    const j = [];
    for (let i = 0; i < n / 2; i++) { const a = l[i], b = l[n - 1 - i]; j.push((i ? i % 2 : r % 2) ? [b, a, null] : [a, b, null]); }
    out.push(j); l.splice(1, 0, l.pop());
  }
  return dois ? out.concat(out.map(j => j.map(([a, b]) => [b, a, null]))) : out;
}
const junta = gs => gs[0].map((_, r) => gs.flatMap(g => g[r]));
function conta(c, ids, de, ate) {
  const t = {}; ids.forEach(i => t[i] = { id: i, p: 0, j: 0, v: 0, e: 0, d: 0, gp: 0, gc: 0 });
  for (let r = de; r < ate && r < c.r.length; r++) for (const [a, b, x, y] of c.r[r]) {
    if (x === null || !t[a] || !t[b]) continue;
    const A = t[a], B = t[b]; A.j++; B.j++; A.gp += x; A.gc += y; B.gp += y; B.gc += x;
    if (x > y) A.p += 3, A.v++, B.d++; else if (x < y) B.p += 3, B.v++, A.d++; else A.p++, B.p++, A.e++, B.e++;
  }
  return Object.values(t).sort((a, b) => b.p - a.p || b.v - a.v || (b.gp - b.gc) - (a.gp - a.gc) || b.gp - a.gp || S.f[b.id] - S.f[a.id]);
}
const FASE1 = { A:38, B:38, C:23, D:10, L:6, E:7, M:3 };
const tabela = (k, g = 0) => { const c = S.c[k]; return conta(c, c.g ? c.g[g] : c.t, 0, FASE1[k]); };
const tabelaC2 = g => conta(S.c.C, S.c.C.g2[g], 23, 29);
const campanha = c => { const o = {}; conta(c, c.t, 0, 99).forEach((x, i) => o[x.id] = i); return o; };
function mata(c, pares, unico) { // cada par vira ida e volta; melhor campanha decide em casa
  const o = campanha(c);
  pares = pares.map(([a, b]) => o[a] < o[b] ? [b, a] : [a, b]);
  c.r.push(pares.map(([a, b]) => [a, b, null]));
  if (!unico) c.r.push(pares.map(([a, b]) => [b, a, null]));
}
function venceu(c, r2, i, unico) { // vencedor do confronto i cuja volta é a rodada r2
  const [a, b, x, y, pa, pb] = c.r[r2][i];
  let ga = x, gb = y; if (!unico) { const v = c.r[r2 - 1][i]; ga += v[3]; gb += v[2]; }
  return ga > gb ? a : gb > ga ? b : pa > pb ? a : b;
}
const vencedores = (c, r2, u) => c.r[r2].map((_, i) => venceu(c, r2, i, u));
const vizinhos = l => { const o = []; for (let i = 0; i < l.length; i += 2) o.push([l[i], l[i + 1]]); return o; };
const FASES = {
  B:{ 38:'Playoff, ida', 39:'Playoff, volta' }, C:{ 29:'Final, ida', 30:'Final, volta' },
  D:{ 10:'Segunda fase, ida', 11:'Segunda fase, volta', 12:'16 avos, ida', 13:'16 avos, volta', 14:'Oitavas, ida', 15:'Oitavas, volta', 16:'Quartas, ida', 17:'Quartas, volta', 18:'Semifinal, ida', 19:'Semifinal, volta', 20:'Final, ida', 21:'Final, volta' },
  L:{ 6:'Oitavas, ida', 7:'Oitavas, volta', 8:'Quartas, ida', 9:'Quartas, volta', 10:'Semifinal, ida', 11:'Semifinal, volta', 12:'Final' },
  E:{ 7:'Semifinal, ida', 8:'Semifinal, volta', 9:'Final, ida', 10:'Final, volta' },
  K:{ 0:'Primeira fase', 1:'Segunda fase', 2:'Terceira fase', 3:'Oitavas, ida', 4:'Oitavas, volta', 5:'Quartas, ida', 6:'Quartas, volta', 7:'Semifinal, ida', 8:'Semifinal, volta', 9:'Final' },
  M:{ 3:'Quartas', 4:'Semifinal', 5:'Final' } };
const nomeRodada = (k, r) => FASES[k]?.[r] ?? (k === 'C' && r >= 23 ? `Segunda fase, rodada ${r - 22}` : `Rodada ${r + 1}`);
const ehMata = (k, r) => !!FASES[k]?.[r];
const ehVolta = (k, r) => /volta/.test(FASES[k]?.[r] || '');
const ehUnico = (k, r) => ehMata(k, r) && !FASES[k][r].includes(','); // mata-mata decidido num jogo só
const ehNeutro = (k, r) => k === 'M' || ((k === 'L' || k === 'K') && FASES[k][r] === 'Final');
const campsDe = k => { const c = S.c[k]; return k === 'E' ? Object.values(c.camps || {}) : c.camp === undefined ? [] : [c.camp]; };
const perdeu = (c, r, i, u) => c.r[r][i].slice(0, 2).find(x => x !== venceu(c, r, i, u));

function fechaRodada(k, r) { // gera a fase seguinte quando a atual acaba
  const c = S.c[k];
  if (k === 'B' && r === 37) { const t = tabela('B').map(x => x.id); mata(c, [[t[2], t[5]], [t[3], t[4]]]); }
  if (k === 'C') {
    if (r === 22) { const t = tabela('C').map(x => x.id); c.g2 = [[t[0], t[3], t[4], t[7]], [t[1], t[2], t[5], t[6]]]; c.r.push(...junta(c.g2.map(g => turnos(g, true)))); }
    if (r === 28) mata(c, [[tabelaC2(0)[0].id, tabelaC2(1)[0].id]]);
    if (r === 30) c.camp = venceu(c, 30, 0);
  }
  if (k === 'D') {
    if (r === 9) { const p = []; const g = c.g.map((_, i) => tabela('D', i).map(x => x.id));
      for (let i = 0; i < 16; i += 2) p.push([g[i][0], g[i + 1][3]], [g[i][1], g[i + 1][2]], [g[i + 1][0], g[i][3]], [g[i + 1][1], g[i][2]]); mata(c, p); }
    if ([11, 13, 15, 17, 19].includes(r)) mata(c, vizinhos(vencedores(c, r)));
    if (r === 21) c.camp = venceu(c, 21, 0);
  }
  if (k === 'L') {
    if (r === 5) { const o = campanha(c), g = c.g.map((_, i) => tabela('L', i).map(x => x.id));
      const a = g.map(x => x[0]).sort((x, y) => o[x] - o[y]), b = g.map(x => x[1]).sort((x, y) => o[y] - o[x]);
      mata(c, [0, 7, 3, 4, 1, 6, 2, 5].map(i => [a[i], b[i]])); }
    if (r === 7 || r === 9) mata(c, vizinhos(vencedores(c, r)));
    if (r === 11) mata(c, vizinhos(vencedores(c, r)), true);
    if (r === 12) { c.camp = venceu(c, 12, 0, true); montaMundial(c.camp, perdeu(c, 12, 0, true)); }
  }
  if (k === 'E') { // os confrontos ficam na ordem dos estados: dois por estado na semifinal, um na final
    if (r === 6) mata(c, c.g.flatMap((_, i) => { const t = tabela('E', i).map(x => x.id); return [[t[0], t[3]], [t[1], t[2]]]; }));
    if (r === 8) mata(c, vizinhos(vencedores(c, r)));
    if (r === 10) { c.camps = Object.fromEntries(vencedores(c, r).map((id, i) => [c.uf[i], id])); sorteiaCopa(); }
  }
  if (k === 'K') {
    if (r < 2) mata(c, vizinhos(mistura(vencedores(c, r, true))), true);
    if (r === 2) mata(c, vizinhos(mistura(vencedores(c, r, true))));
    if (r === 4 || r === 6) mata(c, vizinhos(mistura(vencedores(c, r))));
    if (r === 8) mata(c, vizinhos(vencedores(c, r)), true);
    if (r === 9) c.camp = venceu(c, 9, 0, true);
  }
  if (k === 'M') {
    if (r === 2) { const g = c.g.map((_, i) => tabela('M', i).map(x => x.id)); mata(c, [[g[0][0], g[1][1]], [g[2][0], g[3][1]], [g[1][0], g[0][1]], [g[3][0], g[2][1]]], true); }
    if (r === 3 || r === 4) mata(c, vizinhos(vencedores(c, r, true)), true);
    if (r === 5) c.camp = venceu(c, 5, 0, true);
  }
  if ((k === 'A') && r === 37) c.camp = tabela('A')[0].id;
  if (k === 'B' && r === 37) c.camp = tabela('B')[0].id;
}
// Copa do Brasil: Séries A, B e C, mais 64 vagas dos estaduais (campeões, vices e depois as melhores forças)
function sorteiaCopa() {
  const E = S.c.E, base = [...S.div.A, ...S.div.B, ...S.div.C], ja = new Set(base), por = (a, b) => S.f[b] - S.f[a];
  const camp = vencedores(E, 10), vice = E.r[10].map((_, i) => perdeu(E, 10, i)), semi = E.r[8].map((_, i) => perdeu(E, 8, i)).sort(por), resto = E.t.filter(i => ![...camp, ...vice, ...semi].includes(i)).sort(por);
  const vagas = [...camp, ...vice, ...semi, ...resto].filter(i => !ja.has(i)).slice(0, 64), a = mistura(base), b = mistura(vagas);
  S.c.K = { t: [...base, ...vagas], r: [], art: {} }; mata(S.c.K, a.map((x, i) => [x, b[i]]), true); // o mais fraco joga em casa
}
// Mundial: campeão e vice da Libertadores e 14 tradicionais do exterior, sorteados a cada ano
function montaMundial(camp, vice) {
  const de = f => mistura(DIV0.W.filter(f)), cont = i => Object.keys(CONT).find(c => CONT[c].includes(TIMES[i].uf));
  const ids = [camp, vice, ...de(i => !cont(i)).slice(0, 8), ...Object.keys(CONT).flatMap(c => de(i => cont(i) === c).slice(0, 2))];
  const g = sorteiaGrupos(ids, 4, i => i === camp || i === vice ? 'SUL' : cont(i) || T(i).uf);
  S.c.M = { t: ids, g, r: junta(g.map(x => turnos(mistura(x)))), art: {} };
}
const sorteiaLib = ids => sorteiaGrupos(ids, 8, i => T(i).uf.length === 2 ? 'BRA' : T(i).uf);
function sorteiaGrupos(ids, N, pais) { // quatro potes por força, sem repetir país no grupo quando dá
  const o = [...ids].sort((a, b) => S.f[b] - S.f[a]);
  for (let k = 0; k < 300; k++) {
    const g = Array.from({ length: N }, () => []); let ok = true;
    for (let p = 0; p < 4 && ok; p++) for (const id of mistura(o.slice(p * N, p * N + N))) {
      const l = g.filter(x => x.length === p && !x.some(y => pais(y) === pais(id)));
      if (!l.length) { ok = false; break; } l[Math.floor(rnd() * l.length)].push(id);
    }
    if (ok) return g;
  }
  return Array.from({ length: N }, (_, i) => [0, 1, 2, 3].map(p => o[p * N + i]));
}
const vazia = () => ({ t: [], r: [], art: {} });
function eliteDe(uf) { // no estado do clube, ele joga no lugar do mais fraco se a vaga que herdou não era da elite
  const l = [...ELITE[uf]]; if (uf === S.clube.uf && !l.includes(S.eu)) l[l.indexOf([...l].sort((a, b) => S.f[a] - S.f[b])[0])] = S.eu; return l; }
function montaTemporada() {
  cache = {}; const uf = Object.keys(ELITE), grE = uf.map(eliteDe);
  const d = S.div, mis = k => mistura(d[k]);
  const grD = [], ord = mistura(d.D).sort((a, b) => UFS.indexOf(T(a).uf) - UFS.indexOf(T(b).uf));
  for (let i = 0; i < 96; i += 6) grD.push(mistura(ord.slice(i, i + 6)));
  const lib = [...S.lib, ...DIV0.L], grL = sorteiaLib(lib);
  S.c = {
    A:{ t: d.A, r: turnos(mis('A'), true), art: {} }, B:{ t: d.B, r: turnos(mis('B'), true), art: {} },
    C:{ t: d.C, r: turnos(mis('C')), art: {} }, D:{ t: d.D, g: grD, r: junta(grD.map(g => turnos(g, true))), art: {} },
    L:{ t: lib, g: grL, r: junta(grL.map(g => turnos(g, true))), art: {} },
    E:{ t: grE.flat(), g: grE, uf, r: junta(grE.map(g => turnos(mistura(g)).slice(0, 7))), art: {} }, K: vazia(), M: vazia() };
  const datas = {}, poe = (k, r, w) => (datas[w] ??= []).push([k, r]);
  for (let r = 0; r < 38; r++) poe('A', r, r); for (let r = 0; r < 40; r++) poe('B', r, r);
  for (let r = 0; r < 31; r++) poe('C', r, r + 5); for (let r = 0; r < 22; r++) poe('D', r, r + 8);
  [3, 5, 7, 9, 11, 13, 20, 22, 25, 27, 30, 32, 37].forEach((w, r) => poe('L', r, w + .5));
  for (let r = 0; r < 11; r++) poe('E', r, r - 11); [.5, 2.5, 4.5, 14.5, 16.5, 18.5, 21.5, 28.5, 31.5, 35.5].forEach((w, r) => poe('K', r, w)); for (let r = 0; r < 6; r++) poe('M', r, r + 41);
  S.cal = Object.keys(datas).map(Number).sort((a, b) => a - b).map(w => datas[w]);
  S.dia = 0; S.fimMeu = false; S.ult = [];
  S.jog.forEach(p => { p.g = p.j = p.am = p.sus = p.les = 0; p.en = 100; });
  autoXI(); renovaMercado();
}
const minhaDiv = () => DIVS.find(k => S.div[k].includes(S.eu));
const DIVS = ['A', 'B', 'C', 'D'];
const meuJogo = dia => { for (const [k, r] of S.cal[dia] || []) { const i = S.c[k].r[r]?.findIndex(m => m[0] === S.eu || m[1] === S.eu) ?? -1; if (i >= 0) return { k, r, i, m: S.c[k].r[r][i], dia }; } return null; };

/* ---------- placares dos outros jogos ---------- */
const poisson = l => { const e = Math.exp(-l); let k = 0, p = rnd(); while (p > e) { k++; p *= rnd(); } return k; };
const gols = (fa, fb) => clamp(1.2 * Math.exp(.041 * (fa - fb)), .15, 5.5);
function artilheiro(k, id, n) { // sorteia quem marcou, para a artilharia
  const e = elenco(id).slice(0, 11), w = e.map(p => ({ GOL:0, ZAG:.5, LAT:.4, VOL:.6, MEI:1.8, ATA:4 })[p.p] * (p.a[4] / 60)), tot = w.reduce((a, b) => a + b);
  while (n--) { let u = rnd() * tot, i = 0; while ((u -= w[i]) > 0 && i < 10) i++; marca(k, e[i], id); }
}
const marca = (k, p, id) => { const a = S.c[k].art; (a[p.id] ??= [p.n, id, 0])[2]++; };
const simulaPen = () => { for (;;) { let a = 0, b = 0; for (let i = 0; i < 5; i++) { a += rnd() < .76; b += rnd() < .76; } while (a === b) { a += rnd() < .76; b += rnd() < .76; } return [a, b]; } };
function precisaPen(k, r, i) {
  const m = S.c[k].r[r][i]; if (!ehMata(k, r)) return false;
  if (ehUnico(k, r)) return m[2] === m[3];
  if (!ehVolta(k, r)) return false;
  const v = S.c[k].r[r - 1][i]; return m[2] + v[3] === m[3] + v[2];
}
function simulaRodada(k, r) {
  const c = S.c[k], sempre = k === minhaDiv() || 'LAKM'.includes(k), neutro = ehNeutro(k, r) ? 0 : 1; if (!c.r[r]) return;
  c.r[r].forEach((m, i) => {
    if (m[2] !== null) return;
    const detalha = sempre || (k === 'E' && T(m[0]).uf === S.clube.uf), fa = S.f[m[0]] + 3 * neutro, fb = S.f[m[1]] - 3 * neutro;
    m[2] = poisson(gols(fa, fb)); m[3] = poisson(gols(fb, fa));
    if (detalha) { artilheiro(k, m[0], m[2]); artilheiro(k, m[1], m[3]); }
    if (precisaPen(k, r, i)) m.push(...simulaPen());
  });
  fechaRodada(k, r);
}
function simulaDia() { for (const [k, r] of S.cal[S.dia]) simulaRodada(k, r); S.ult = S.cal[S.dia]; S.dia++;
  S.jog.forEach(p => { p.en = Math.min(100, p.en + 5); }); }
function ateMeuJogo() { // corre o calendário até a próxima partida do clube
  while (S.dia < S.cal.length && !meuJogo(S.dia)) { if (!aindaJogo()) { S.fimMeu = true; return null; } simulaDia(); }
  return meuJogo(S.dia);
}
function aindaJogo() { // há chance de o clube ainda entrar em campo?
  const k = minhaDiv();
  for (const x of [k, 'E', 'K', 'L', 'M']) { const c = S.c[x]; if (!c.t.includes(S.eu)) continue;
    for (let d = S.dia; d < S.cal.length; d++) for (const [q, r] of S.cal[d]) if (q === x) {
      if (c.r[r]) { if (c.r[r].some(m => m[0] === S.eu || m[1] === S.eu)) return true; }
      else { const ultima = c.r[c.r.length - 1]; // fase futura: só se a atual ainda não o eliminou
        if (ultima?.some(m => (m[0] === S.eu || m[1] === S.eu) && m[2] === null)) return true; } } }
  return false;
}
function terminaTemporada() { while (S.dia < S.cal.length) simulaDia(); }

/* ---------- dinheiro ---------- */
const ECON = { D:{ tv:55e3, ing:15, vit:20e3 }, C:{ tv:260e3, ing:25, vit:60e3 }, B:{ tv:1.1e6, ing:40, vit:250e3 }, A:{ tv:4.6e6, ing:60, vit:1e6 }, L:{ tv:5e6, ing:80, vit:2e6 }, M:{ tv:7e6, ing:0, vit:5e6 } };
const COTA_K = { 0:200e3, 1:300e3, 2:600e3, 3:1.5e6, 5:3e6, 7:6e6, 9:15e6 }; // por fase alcançada
const econ = k => { const b = ECON[minhaDiv()]; return k === 'E' ? { tv: b.tv * .4, ing: b.ing * .8, vit: b.vit * .4 } : k === 'K' ? { tv: b.tv * .4, ing: b.ing, vit: b.vit * .5 } : ECON[k]; };
const OBRAS = {
  // req: divisão mínima para chegar a cada nível; o último também pede vaga na Libertadores do ano ou um título da Série A
  est:{ n:'Estádio', cap:[3000, 6000, 12000, 20000, 32000, 45000, 65000, 90000], nome:['Campo de bairro', 'Estádio municipal', 'Estádio regional', 'Estádio médio', 'Estádio grande', 'Arena', 'Arena nacional', 'Arena de elite'], req:['D', 'D', 'D', 'C', 'B', 'A', 'A', 'A'], custo:[350e3, 1.5e6, 6e6, 22e6, 60e6, 120e6, 220e6] },
  ct:{ n:'Centro de treinamento', custo:[300e3, 1.5e6, 8e6, 40e6] },
  base:{ n:'Categorias de base', custo:[250e3, 1.2e6, 6e6, 30e6] },
  ti:{ n:'Treino intensivo', req:['C', 'B', 'A'], custo:[1.5e6, 8e6, 40e6] } }; // uma vaga por nível
const capacidade = () => OBRAS.est.cap[S.obra.est];
function travaEst(n) { // por que o nível n ainda não pode ser construído; vazio se pode
  const q = OBRAS.est.req[n]; if (!q) return '';
  if (minhaDiv() > q) return `Exige a ${NOMEC[q]}${q === 'A' ? '' : ' ou acima'}`;
  return n === 7 && !S.c.L.t.includes(S.eu) && !S.tro[S.eu]?.[TACAS.indexOf('A')] ? 'Exige estar na Libertadores do ano ou já ter vencido a Série A' : '';
}

/* ---------- treino intensivo ---------- */
// S.treino: ids de quem treina. Se o jogador não entrou em campo, a partida conta para a evolução dele (e só para ela).
// O treino gasta energia a cada jogo; abaixo de EXAUSTO ele não evolui até descansar, para valer a pena revezar.
const EXAUSTO = 50, GASTO = 12;
const travaTreino = n => { const q = OBRAS.ti.req[n]; return q && minhaDiv() > q ? `Exige a ${NOMEC[q]}${q === 'A' ? '' : ' ou acima'}` : ''; };
const podeCrescer = p => p.id0 < 30 && nota(p) < p.pot;
function poeTreino(vaga, id) { // id nulo deixa a vaga livre
  if (vaga < 0 || vaga >= S.obra.ti) return 'Essa vaga ainda não foi comprada.'; const p = S.jog.find(q => q.id === id);
  if (id) { if (!p) return 'Jogador não encontrado.'; if (!podeCrescer(p)) return `${p.n} já não tem como evoluir.`; if (S.xi.includes(id)) return `${p.n} é titular. O treino é para quem está no banco.`; if (S.treino.includes(id)) return `${p.n} já está no treino.`; }
  S.treino[vaga] = id || null; return null;
}
function limpaTreino() { // libera a vaga de quem saiu do clube ou chegou ao limite
  S.treino = Array.from({ length: S.obra.ti }, (_, i) => { const id = S.treino[i], p = id && S.jog.find(q => q.id === id); if (!p) return null; if (podeCrescer(p)) return id; aviso(`${p.n} chegou ao limite e deixou o treino intensivo.`); return null; });
}

/* ---------- torcida ---------- */
// S.tor: n torcedores, h humor de 0 a 100, log das últimas mudanças, ano [jogos em casa, público, lugares, lotações]
const TORC = { D:9000, C:27000, B:75000, A:190000 };
const torNova = (n = 8000, h = 50) => ({ n, h, log: [], ano: [0, 0, 0, 0] });
const HUMOR = [[82, 'Em festa'], [64, 'Empolgada'], [42, 'Tranquila'], [24, 'Desconfiada'], [0, 'Revoltada']];
const humorN = h => HUMOR.find(x => h >= x[0])[1];
const fatorHumor = h => .35 + 1.3 * h / 100; // 50 é neutro: de 35% a 165% do público normal
const procura = (k, r, adv) => Math.round(S.tor.n * .2 * fatorHumor(S.tor.h) * ({ E:.8, K:1.15, L:1.35 }[k] || 1) * (ehMata(k, r) ? 1.25 : 1) * clamp(1 + (S.f[adv] - MEDIA[minhaDiv()]) / 50, .8, 1.5));
const esperado = d => 1 / (1 + Math.exp(-d / 11)); // aproveitamento que a diferença de força promete
function reageTorcida(j, casa, gp, gc, passou, taca, rival = '') { // compara o resultado com o que se esperava dele
  const adv = j.m[casa ? 1 : 0], x = esperado(forcaMeu() - S.f[adv] + (ehNeutro(j.k, j.r) ? 0 : casa ? 6 : -6)), v = gp > gc ? 1 : gp < gc ? 0 : .5, t = S.tor;
  let d = (v - x) * 13 + clamp(gp - gc, -4, 4) * .8; if (passou !== undefined) d += passou ? 5 : -5 * x; if (taca) d += 15;
  if (rival === 'carrasco' && v === 1) d += 6; if (rival === 'freguês' && !v) d -= 6;
  const antes = t.h; t.h = clamp(t.h + d - (t.h - 50) * .05, 0, 100); if (v === 1 && passou !== false) t.h = Math.max(t.h, antes); if (!v && !passou) t.h = Math.min(t.h, antes);
  const nivel = x < .42 ? 'favorito' : x > .58 ? 'azarão' : 'do mesmo nível', txt = taca ? 'Título ' + daComp(j.k) : `${v === 1 ? 'Vitória' : v ? 'Empate' : 'Derrota'} por ${gp} a ${gc} contra ${T(adv).n} (${rival ? rival + ', ' : ''}${nivel})${passou === undefined ? '' : passou ? '. Classificado' : '. Eliminado'}`;
  t.log.unshift([txt, Math.round(t.h - antes)]); t.log.length = Math.min(t.log.length, 8);
  const alvo = TORC[minhaDiv()] * (.6 + .8 * t.h / 100) * (1 + Math.min(.35, pontosT(S.tro[S.eu] || []) / 1000)); t.n = Math.round(t.n + (alvo - t.n) * (alvo > t.n ? .02 : .01));
  return { de: antes, para: t.h, txt };
}
const parteFolha = k => k === 'E' || k === 'K' ? .4 : 1; // estadual e Copa pagam cota menor e custam folha menor
const folha = () => S.jog.reduce((s, p) => s + salario(p), 0);
function lanca(t, v) { S.cx += v; const e = S.ext; const l = e.find(x => x[0] === t); l ? l[1] += v : e.push([t, v]); }

/* ---------- fim de partida ---------- */
function encerraPartida(j, P) { // P é a Partida já terminada
  const { k, r, m } = j, eu = m[0] === S.eu ? 0 : 1, E = econ(k), casa = eu === 0 && !ehNeutro(k, r);
  m[2] = P.gol[0]; m[3] = P.gol[1]; if (P.pen) m.push(P.pen.s[0], P.pen.s[1]);
  P.ev.filter(e => e.t === 'gol').forEach(e => marca(k, e.p, m[e.l]));
  const rival = tipoRival(m[1 - eu]); // como estava antes deste jogo
  registra(S.est, k, S.eu, m, S.ano);
  const res = P.gol[eu] > P.gol[1 - eu] ? 'V' : P.gol[eu] < P.gol[1 - eu] ? 'D' : 'E';
  S.res.push(res); if (S.res.length > 5) S.res.shift();
  const fin = []; const soma = (t, v) => { fin.push([t, v]); lanca(t, v); };
  soma('Cotas de TV e patrocínio', E.tv);
  if (k === 'K' && COTA_K[r]) soma('Cota da Copa do Brasil', COTA_K[r]);
  let pub = 0, quer = 0; const cap = capacidade();
  if (casa) { quer = Math.round(procura(k, r, m[1]) * (.94 + rnd() * .12)); pub = Math.min(cap, quer); soma('Bilheteria', Math.round(pub * E.ing)); if (pub > (S.est.pub?.[0] || 0)) S.est.pub = [pub, m[1], S.ano];
    const a = S.tor.ano; a[0]++; a[1] += pub; a[2] += cap; a[3] += quer >= cap; }
  if (res === 'V') soma('Prêmio por vitória', E.vit);
  soma('Salários', -Math.round(folha() * parteFolha(k)));
  const parc = pagaParcelas(); if (parc) soma('Parcelas de empréstimo', -parc);
  const passou = P.o.decide ? venceu(S.c[k], r, j.i, ehUnico(k, r)) === S.eu : undefined, final = P.o.decide && /^Final/.test(FASES[k][r]);
  const tor = reageTorcida(j, eu === 0, P.gol[eu], P.gol[1 - eu], passou, final && passou, rival);
  // cartões, lesões, energia e evolução
  const jogaram = new Set(P.jogou[eu]), cresc = [], treinou = new Set(S.treino.filter(id => id && !jogaram.has(id) && !S.jog.find(p => p.id === id)?.les));
  S.jog.forEach(p => {
    if (p.sus) p.sus--; if (p.les) p.les--;
    if (jogaram.has(p.id)) { p.j++; (S.est.art[p.id] ??= [p.n, 0, 0])[2]++; }
    if (jogaram.has(p.id) || (treinou.has(p.id) && p.en >= EXAUSTO)) {
      if (podeCrescer(p) && rnd() < (.2 + .09 * S.obra.ct) * (p.id0 < 24 ? 1.3 : .75) * (p.ex ? 2 : 1)) {
        const w = PESO[p.p], i = w.map((x, i) => [x * rnd(), i]).sort((a, b) => b[0] - a[0])[0][1], antes = ovr(p);
        p.a[i] = Math.min(99, p.a[i] + 1); if (ovr(p) > antes) cresc.push(p); }
    }
    const en = p.en; p.en = clamp(p.en + (jogaram.has(p.id) ? 11 : treinou.has(p.id) ? -GASTO : 22) + S.obra.ct, 20, 100);
    if (treinou.has(p.id) && en >= EXAUSTO && p.en < EXAUSTO) aviso(`${p.n} cansou no treino intensivo e parou de evoluir. Ponha outro no lugar.`);
  });
  P.ev.filter(e => e.l === eu).forEach(e => { const p = S.jog.find(q => q.id === e.p.id); if (!p) return;
    if (e.t === 'gol') { p.g++; (S.est.art[p.id] ??= [p.n, 0, 0])[1]++; }
    if (e.t === 'am' && ++p.am >= 3) { p.am = 0; p.sus = 1; aviso(`${p.n} levou o terceiro amarelo e está suspenso.`); }
    if (e.t === 'ver') { p.sus = 1; aviso(`${p.n} foi expulso e cumpre suspensão.`); }
    if (e.t === 'les') { p.les = ri(1, 5); aviso(`${p.n} se machucou e para por ${p.les} ${p.les > 1 ? 'jogos' : 'jogo'}.`); } });
  cresc.forEach(p => aviso(`${p.n} evoluiu para ${ovr(p)} de força${treinou.has(p.id) ? ' no treino intensivo' : ''}.`)); limpaTreino();
  for (const [q, x] of S.cal[S.dia]) simulaRodada(q, x);
  S.ult = S.cal[S.dia]; S.dia++; S.jogos++;
  if (S.jogos % LISTA === 0) renovaMercado();
  talvezProposta();
  return { res, fin, pub, cresc, casa, quer, cap, tor, passou, final };
}

/* ---------- estatísticas do clube e ranking de troféus ---------- */
// por competição: [jogos, vitórias, empates, derrotas, gols pró, gols contra]
const estNova = desde => ({ desde, k: {}, casa: [0, 0], fora: [0, 0], art: {}, adv: {}, gol: null, pior: null, vit: 0, inv: 0, mVit: 0, mInv: 0, pub: null, comp: null, vend: null });
function registra(e, k, eu, m, ano) { // soma uma partida; pior e melhor placar: [pró, contra, adversário, ano, competição]
  const c = m[0] === eu ? 0 : 1, a = m[2 + c], b = m[3 - c], l = e.k[k] ??= [0, 0, 0, 0, 0, 0], v = a > b, lc = c ? e.fora : e.casa;
  const x = (e.adv ??= {})[m[1 - c]] ??= [0, 0, 0]; x[v ? 0 : a === b ? 1 : 2]++; // confronto direto: [vitórias, empates, derrotas]
  l[0]++; l[v ? 1 : a === b ? 2 : 3]++; l[4] += a; l[5] += b; lc[0]++; lc[1] += v;
  e.vit = v ? e.vit + 1 : 0; e.inv = a >= b ? e.inv + 1 : 0; e.mVit = Math.max(e.mVit, e.vit); e.mInv = Math.max(e.mInv, e.inv);
  const maior = (x, p, q) => !x || p - q > Math.abs(x[0] - x[1]) || (p - q === Math.abs(x[0] - x[1]) && p > Math.max(x[0], x[1]));
  if (v && maior(e.gol, a, b)) e.gol = [a, b, m[1 - c], ano, k]; if (a < b && maior(e.pior, b, a)) e.pior = [a, b, m[1 - c], ano, k];
}
// Carrasco: quem nos vence. Freguês: quem vencemos. Valem a partir de dois e só com saldo naquele sentido.
// Entre os que valem, pesa mais a força do time que a quantidade: 50 vitórias sobre um time fraco de estadual perdem para duas sobre um grande.
const pesoRival = (id, saldo) => Math.log2(1 + saldo) * Math.exp(S.f[id] / 10);
function rivais(e = S.est) {
  const tres = (a, b) => Object.entries(e.adv).map(([id, x]) => ({ id: +id, x })).filter(o => o.x[a] >= 2 && o.x[a] > o.x[b]).sort((p, q) => pesoRival(q.id, q.x[a] - q.x[b]) - pesoRival(p.id, p.x[a] - p.x[b])).slice(0, 3);
  return { car: tres(2, 0), fre: tres(0, 2) };
}
const tipoRival = id => { const r = rivais(); return r.car.some(o => o.id === id) ? 'carrasco' : r.fre.some(o => o.id === id) ? 'freguês' : ''; };
function enxugaArt(s) { // guarda o elenco atual e os 40 maiores em gols e em jogos, para o jogo salvo não inchar
  const l = Object.entries(s.est.art), fica = new Set(s.jog.map(p => p.id)); [1, 2].forEach(i => [...l].sort((a, b) => b[1][i] - a[1][i]).slice(0, 40).forEach(x => fica.add(x[0])));
  s.est.art = Object.fromEntries(l.filter(x => fica.has(x[0]))); }
const TACAS = ['M', 'L', 'A', 'K', 'B', 'C', 'D', 'E'], PESO_T = { M: 150, L: 100, A: 60, K: 50, B: 20, C: 10, D: 5, E: 3 };
const daTaca = (t, id, k) => (t[id] ??= TACAS.map(() => 0))[TACAS.indexOf(k)]++;
const pontosT = l => l.reduce((s, n, i) => s + n * PESO_T[TACAS[i]], 0);
function trofeus() { // taças já guardadas mais as decididas na temporada em curso
  const t = Object.fromEntries(Object.entries(S.tro).map(([i, l]) => [i, [...l]])); TACAS.forEach(k => campsDe(k).forEach(id => daTaca(t, id, k)));
  return Object.entries(t).map(([i, l]) => ({ id: +i, l, p: pontosT(l) })).sort((a, b) => b.p - a.p || b.l.map((n, i) => n - a.l[i]).find(Boolean) || T(a.id).n.localeCompare(T(b.id).n));
}
// Prestígio = taças + competitividade. A competitividade guarda 70% do ano anterior e soma as campanhas do ano:
// posição na divisão e até onde o time foi em cada copa. Ficar na Série A e ir longe todo ano a mantém alta.
const GUARDA = .7, CAMP = { K: { 'Primeira fase': 1, 'Segunda fase': 2, 'Terceira fase': 4, Oitavas: 7, Quartas: 12, Semifinal: 18, Final: 26 }, L: { '': 12, Oitavas: 20, Quartas: 28, Semifinal: 38, Final: 50 },
  M: { '': 12, Quartas: 20, Semifinal: 30, Final: 42 }, E: { '': 0, Semifinal: 2, Final: 4 }, D: { '': 1, 'Segunda fase': 2, '16 avos': 3, Oitavas: 4, Quartas: 5, Semifinal: 6, Final: 7 } };
const ptLiga = (k, pos) => k === 'A' ? 30 + (20 - pos) * 1.5 : k === 'B' ? 14 + (20 - pos) * .5 : 7 + (24 - pos) * .2;
const ptExt = f => Math.max(0, f - 50) * 1.2 + Math.max(0, f - 70) * 1.5; // o ano dos clubes do exterior não é simulado: sai da força
function campanhasDoAno() { // pontos de competitividade de cada clube na temporada
  const t = {}, soma = (id, n) => t[id] = (t[id] || 0) + n;
  for (const k of ['A', 'B', 'C']) tabela(k).forEach((x, i) => soma(x.id, ptLiga(k, i + 1)));
  for (const k in CAMP) { const c = S.c[k], m = {}; if (!c.r.length) continue; c.t.forEach(id => m[id] = CAMP[k][''] || 0);
    c.r.forEach((r, i) => { if (ehMata(k, i)) r.forEach(x => [x[0], x[1]].forEach(id => m[id] = Math.max(m[id] || 0, CAMP[k][nomeRodada(k, i).split(',')[0]]))); }); for (const id in m) soma(id, m[id]); }
  [...DIV0.L, ...DIV0.W].forEach(id => soma(id, DIV0.W.includes(id) ? ptExt(S.f[id]) : Math.max(0, S.f[id] - 50) * 1.2)); return t;
}
function compAnoQueVem() { const c = campanhasDoAno(); return TIMES.map((_, i) => Math.round((S.comp[i] || 0) * GUARDA + (c[i] || 0))); }
function compInicial() { // parte do que cada clube costuma fazer; o clube novo começa do zero
  const c = TIMES.map(() => 0), por = (a, b) => S.f[b] - S.f[a], est = 1 / (1 - GUARDA);
  for (const k of ['A', 'B', 'C', 'D']) [...S.div[k]].sort(por).forEach((id, i) => { if (id !== S.eu) c[id] = Math.round((k === 'D' ? 1 + Math.max(0, 4 - i / 12) : ptLiga(k, i + 1) + Math.max(0, S.f[id] - 70) * 1.5) * est); });
  [...DIV0.L, ...DIV0.W].forEach(id => c[id] = Math.round((DIV0.W.includes(id) ? ptExt(S.f[id]) : Math.max(0, S.f[id] - 50) * 1.2 + 16) * est));
  // jogos salvos de antes: refaz a do clube pelas campanhas da História
  [...S.hist].reverse().forEach(x => { const fase = (k, t) => CAMP[k][/ampeão/.test(t) ? 'Final' : t] ?? CAMP[k][''] ?? 0, copa = Object.entries({ E: NOMEC.E, K: NOMEC.K, L: NOMEC.L, M: NOMEC.M });
    let p = x.k === 'D' ? fase('D', x.fim) : ptLiga(x.k, x.fim === 'Campeão' ? 1 : x.fim === 'Vice-campeão' ? 2 : parseInt(x.fim) || 8);
    (x.copas || []).forEach(([n, t]) => { const k = copa.find(q => q[1] === n)?.[0]; if (k) p += fase(k, t); }); c[S.eu] = Math.round(c[S.eu] * GUARDA + p); });
  return c;
}
// Taças do exterior: sorteadas no fim do ano conforme a força, com valor equivalente ao das brasileiras. S.tx: clube -> [ligas, copas nacionais, continentais]
const FORTE = ['ENG', 'ESP', 'GER', 'ITA', 'FRA'], MEDIA_X = ['ARG', 'NED', 'PTG'], brasileiro = id => T(id).uf.length === 2;
const contDe = uf => Object.keys(CONT).find(c => CONT[c].includes(uf)) || 'EU'; // só para DIV0.W; os sul-americanos disputam a Libertadores do jogo
const PESO_X = id => { const uf = TIMES[id].uf, l = FORTE.includes(uf) ? [PESO_T.A, PESO_T.K] : MEDIA_X.includes(uf) ? [30, 25] : [15, 10]; return [...l, contDe(uf) === 'EU' ? PESO_T.L : 25]; };
const pontosX = id => { const l = S.tx[id], p = l && PESO_X(id); return l ? l.reduce((s, n, i) => s + n * p[i], 0) : 0; };
function tacasFora() { // devolve [[nome da taça, clube]] do ano; quando vence um clube que não está no jogo, a taça não entra
  const l = [], paises = {}, conts = {}, peso = f => Math.exp(f / 6); [...DIV0.L, ...DIV0.W].forEach(id => (paises[TIMES[id].uf] ??= []).push(id)); DIV0.W.forEach(id => (conts[contDe(TIMES[id].uf)] ??= []).push(id));
  const da = (nome, ids, i, outros) => { const topo = Math.max(...ids.map(id => S.f[id])), w = ids.map(id => peso(S.f[id])); let u = rnd() * (w.reduce((a, b) => a + b) + (outros ? peso(topo - 4) : 0));
    const v = ids.find((_, k) => (u -= w[k]) < 0); if (v === undefined) return; (S.tx[v] ??= [0, 0, 0])[i]++; l.push([nome, v]); };
  for (const uf in paises) { da('Liga ' + PAIS[uf], paises[uf], 0, true); da('Copa ' + PAIS[uf], paises[uf], 1, true); }
  for (const c in conts) da('Copa ' + CONTN[c], conts[c], 2, c !== 'EU'); return l;
}
function prestigio() { // todos os clubes, do maior para o menor: l taças, t pontos de taças, c competitividade, p soma
  const tr = Object.fromEntries(trofeus().map(x => [x.id, x]));
  return TIMES.map((_, id) => { const t = (tr[id]?.p || 0) + pontosX(id), c = S.comp[id] || 0; return { id, l: tr[id]?.l || TACAS.map(() => 0), t, c, p: t + c }; }).sort((a, b) => b.p - a.p || b.t - a.t || S.f[b.id] - S.f[a.id]);
}
const meuPrestigio = () => (trofeus().find(x => x.id === S.eu)?.p || 0) + (S.comp[S.eu] || 0);

/* ---------- empréstimos ---------- */
// S.emp: [{ v: valor pedido, n: jogos que faltam, de: jogos no total, p: parcela por jogo }]
const PRAZOS = [[15, .08], [30, .15], [60, .28]]; // jogos do clube e juros no total
const redondo = v => { const e = 10 ** Math.max(3, Math.floor(Math.log10(Math.max(1, v))) - 1); return Math.floor(v / e) * e; };
const limiteEmp = (p = meuPrestigio()) => redondo(500e3 + 20e3 * p ** 1.5);
const resta = x => Math.ceil(x.v * x.n / x.de); // para quitar: só o que falta do valor pedido, sem os juros futuros
const divida = () => S.emp.reduce((s, x) => s + resta(x), 0);
const podePedir = () => { const v = limiteEmp() - divida(); return v < 50e3 ? 0 : redondo(v); };
const parcela = (v, i) => Math.ceil(v * (1 + PRAZOS[i][1]) / PRAZOS[i][0]);
const parcelas = () => S.emp.reduce((s, x) => s + x.p, 0);
function pedeEmp(v, i) {
  if (!PRAZOS[i] || !(v > 0)) return 'Escolha um valor e um prazo.'; if (v > podePedir()) return 'O banco não libera esse valor.';
  S.emp.push({ v, n: PRAZOS[i][0], de: PRAZOS[i][0], p: parcela(v, i) }); lanca('Empréstimos', v); return null;
}
function pagaParcelas() { let t = 0; S.emp.forEach(x => { t += x.p; x.n--; }); const n = S.emp.length; S.emp = S.emp.filter(x => x.n > 0); if (n > S.emp.length) aviso('Um empréstimo foi quitado.'); return t; }
function quitaEmp(i) { const x = S.emp[i]; if (!x) return 'Esse empréstimo já foi quitado.'; if (S.cx < resta(x)) return 'O caixa não cobre a quitação.'; lanca('Quitação de empréstimo', -resta(x)); S.emp.splice(i, 1); return null; }
// jogos salvos antes das estatísticas: refaz as taças pelo histórico e os números pela temporada em curso
function recupera(s) {
  if (s.est && !s.est.adv) { const adv = {}; s.cal.slice(0, s.dia).forEach(d => d.forEach(([k, r]) => s.c[k]?.r[r]?.forEach(m => { const c = m[0] === s.eu ? 0 : m[1] === s.eu ? 1 : -1; if (c < 0 || m[2] === null) return; const a = m[2 + c], b = m[3 - c]; (adv[m[1 - c]] ??= [0, 0, 0])[a > b ? 0 : a === b ? 1 : 2]++; }))); s.est.adv = adv; }
  if (!s.tro) { s.tro = {}; s.posT = {}; s.hist.forEach(x => TACAS.forEach(k => { const meu = k === 'L' ? x.lib : k === x.k && x.fim === 'Campeão', id = meu ? s.eu : TIMES.findIndex((t, i) => i !== s.eu && t.n === x.camp[k]); if (id >= 0) daTaca(s.tro, id, k); })); }
  if (!s.est) { const e = s.est = estNova(s.ano);
    s.cal.slice(0, s.dia).forEach(d => d.forEach(([k, r]) => s.c[k].r[r].forEach(m => { if ((m[0] === s.eu || m[1] === s.eu) && m[2] !== null) registra(e, k, s.eu, m, s.ano); })));
    s.jog.forEach(p => { if (p.j) e.art[p.id] = [p.n, 0, p.j]; }); for (const k in s.c) for (const [i, [n, id, g]] of Object.entries(s.c[k].art)) if (id === s.eu) (e.art[i] ??= [n, 0, 0])[1] += g; }
}

/* ---------- mercado ---------- */
const LISTA = 3, faltaLista = () => LISTA - S.jogos % LISTA; // a lista do mercado muda a cada LISTA jogos do clube
const TETO = { D:58, C:67, B:77, A:99 };
function renovaMercado() {
  const f = forcaMeu(), teto = Math.min(TETO[minhaDiv()], f + 8), todos = [...DIVS.flatMap(k => S.div[k]), ...DIV0.L, ...DIV0.W].filter(i => i !== S.eu);
  const perto = todos.filter(i => S.f[i] > f - 7 && S.f[i] < teto + 3), l = [], ja = new Set();
  for (let n = 0; n < 900 && l.length < 42; n++) {
    const id = perto[Math.floor(rnd() * perto.length)]; if (id === undefined) break;
    const e = elenco(id), p = e[Math.floor(rnd() * e.length)], o = nota(p);
    if (ja.has(p.id) || o > teto || o < f - 5 || l.filter(x => x.p.p === p.p).length >= (p.p === 'GOL' ? 4 : 8)) continue;
    ja.add(p.id); l.push({ t: id, p, v: Math.round(valor(p) * (.95 + rnd() * .3) / 1000) * 1000 });
  }
  for (let n = 0; n < 6; n++) { const p = criaJogador(rnd, POS[ri(0, 5)], f + gauss() * 2.5 - 1, ri(24, 34), 'l' + S.prox++); l.push({ t: null, p, v: Math.round(valor(p) * .45 / 1000) * 1000 }); }
  // os extraordinários ficam por três listas e aparecem de vez em quando
  const fica = S.merc.filter(x => x.p.ex && --x.fica > 0); S.merc.filter(x => x.p.ex && x.fica <= 0).forEach(x => aviso(`${x.p.n}, o extraordinário do mercado, acertou com outro clube.`));
  if (!fica.length && S.jogos && rnd() < .1) { const x = criaCraque(); fica.push(x); aviso(`Um extraordinário apareceu no mercado: ${x.p.n}, ${POSN[x.p.p].toLowerCase()} de ${x.p.id0} anos.`); }
  S.merc = [...fica, ...l];
}
// Extraordinário: já chega acima de todos na divisão, evolui em dobro e pode passar de 92. Custa mais e ganha 2,5 vezes o salário normal.
const FORCA_EX = { D: 60, C: 68, B: 76, A: 87 };
function criaCraque() {
  const id = 'x' + S.prox++, t = [...S.div.A, ...DIV0.W].filter(i => i !== S.eu), de = t[ri(0, t.length - 1)], f = Math.min(94, Math.max(FORCA_EX[minhaDiv()], forcaMeu() + 6) + rnd() * 4);
  const p = criaJogador(rnd, POS[ri(0, 5)], f, ri(18, 24), id, TIMES[de].ext); p.ex = 1; p.pot = Math.max(ovr(p) + 1, ri(92, 97)); return { t: de, p, v: Math.round(valor(p) * (.95 + rnd() * .2) / 1000) * 1000, fica: 3 };
}
// Traz jogos salvos de versões antigas para a regra atual. Regra 2: valor por fase. Regra 3: estaduais, Copa do Brasil, Mundial e torcida. Regra 4: prestígio e empréstimos. Regra 5: taças do exterior. Regra 6: treino intensivo.
const REGRA = 6;
function atualizaSalvo(s) {
  const era = S; S = s; const v = s.regra || 1;
  if (v < 2) s.merc.forEach(x => x.v = Math.round(valor(x.p) * (x.t === null ? .45 : 1.1) / 1000) * 1000);
  if (v < 3) {
    for (let i = s.f.length; i < TIMES.length; i++) s.f.push(TIMES[i].f);
    if (s.tro) for (const i in s.tro) { const [l, a, b, c, d] = s.tro[i]; s.tro[i] = [0, l, a, 0, b, c, d, 0]; }
    s.obra.est = [0, 2, 3, 5, 6][s.obra.est]; // nunca perde lugares
    s.c.E = { ...vazia(), g: [], uf: [] }; s.c.K = vazia(); s.c.M = vazia();
    if (s.c.L.camp === undefined) for (let r = 0; r < 6; r++) s.cal.push([['M', r]]); // ainda dá tempo do Mundial deste ano
    s.tor = torNova(TORC[minhaDiv()] * .9, 40 + s.res.filter(x => x === 'V').length * 6);
  }
  recupera(s); s.regra = REGRA;
  if (v < 4) { s.comp = compInicial(); s.emp = []; }
  if (v < 6) { s.obra.ti = 0; s.treino = []; }
  if (v < 5) { s.tx = {}; s.fora = []; s.posT = {}; for (let a = 2027; a < s.ano; a++) s.fora = tacasFora(); } // as dos anos já jogados são sorteadas agora
  if (v < 3 && s.dia === 0) montaTemporada(); // a temporada ainda não começou: já entra no calendário novo
  S = era; return s;
}
const LIMITE = 28, MINIMO = 16;
function compra(id) {
  const i = S.merc.findIndex(x => x.p.id === id), x = S.merc[i]; if (!x) return 'Esse jogador já saiu da lista.';
  if (S.cx < x.v) return 'O caixa não cobre esse valor.'; if (S.jog.length >= LIMITE) return `O elenco está cheio (${LIMITE}). Venda alguém antes.`;
  lanca('Contratações', -x.v); if (x.v > (S.est.comp?.[1] || 0)) S.est.comp = [x.p.n, x.v, S.ano]; S.foi[id] = 1; cache = {}; S.jog.push(novo({ ...x.p, a: [...x.p.a] })); S.merc.splice(i, 1);
  aviso(`${x.p.n} foi contratado${x.t === null ? ' (estava livre)' : ' do ' + T(x.t).n}.`); return null;
}
const precoVenda = p => Math.round(valor(p) * .8 / 1000) * 1000;
function vende(id, v, clube) {
  const p = S.jog.find(q => q.id === id); if (!p) return 'Jogador não encontrado.';
  if (S.jog.length <= MINIMO) return `Você precisa de pelo menos ${MINIMO} jogadores.`;
  if (p.p === 'GOL' && S.jog.filter(q => q.p === 'GOL').length < 2) return 'É o seu único goleiro. Contrate outro antes de vender.';
  v ??= precoVenda(p); lanca('Vendas', v); if (v > (S.est.vend?.[1] || 0)) S.est.vend = [p.n, v, S.ano]; S.jog = S.jog.filter(q => q !== p); if (S.prop?.id === id) S.prop = null; limpaTreino();
  if (S.xi.includes(id)) { S.xi = S.xi.map(x => x === id ? null : x); completaXI(); }
  aviso(`${p.n} foi vendido${clube ? ' ao ' + clube : ''}.`); return null;
}
function talvezProposta() {
  if (S.prop || S.jog.length <= MINIMO + 1 || rnd() > .14) return;
  const p = [...S.jog].sort((a, b) => valor(b) - valor(a))[ri(0, 6)], o = nota(p);
  const cl = [...S.div.A, ...S.div.B, ...S.div.C, ...S.div.D].filter(i => i !== S.eu && Math.abs(S.f[i] - o - 2) < 6); if (!cl.length) return;
  S.prop = { id: p.id, c: T(cl[Math.floor(rnd() * cl.length)]).n, v: Math.round(valor(p) * (1.05 + rnd() * .55) / 1000) * 1000 };
}
function constroi(q) { const o = OBRAS[q], n = S.obra[q], c = o.custo[n]; if (c === undefined) return 'Já está no nível máximo.'; const trava = q === 'est' ? travaEst(n + 1) : q === 'ti' ? travaTreino(n) : ''; if (trava) return trava + '.'; if (S.cx < c) return 'O caixa não cobre essa obra.'; lanca('Obras', -c); S.obra[q]++; limpaTreino(); return null; }

/* ---------- criação e virada de ano ---------- */
function criaClube(cl) {
  const f = TIMES.map(t => t.f), reg = u => Math.abs(UFS.indexOf(u) - UFS.indexOf(cl.uf));
  // o novo clube ocupa a vaga do time mais fraco da vizinhança
  const eu = [...DIV0.D].sort((a, b) => reg(TIMES[a].uf) - reg(TIMES[b].uf) || f[a] - f[b])[0];
  S = { v: 1, regra: REGRA, tor: torNova(), sem: Math.floor(rnd() * 1e9), ano: 2027, eu, clube: { ...cl, ext: false }, f, div: { A:[...DIV0.A], B:[...DIV0.B], C:[...DIV0.C], D:[...DIV0.D] },
    lib: LIB0.map(n => TIMES.findIndex(t => t.n === n)), jog: [], xi: [], forma: '4-4-2', ment: 0, cx: 500e3, ext: [], obra: { est:0, ct:0, base:0, ti:0 }, treino: [], foi: {}, prox: 1,
    av: [], res: [], hist: [], jogos: 0, merc: [], prop: null, vel: 1, som: true, est: estNova(2027), tro: {}, posT: {}, emp: [], tx: {}, fora: [] };
  f[eu] = 46; S.comp = compInicial();
  VAGAS.forEach((pos, i) => S.jog.push(novo(criaJogador(rnd, pos, 46.5 + gauss() * 2.6 - (i > 10 ? 4 : 0), i > 10 ? ri(17, 22) : ri(20, 32), 'm' + S.prox++))));
  montaTemporada(); aviso(`${cl.n} foi fundado e estreia na Série D.`);
}
function quemSobeCai() {
  const a = tabela('A').map(x => x.id), b = tabela('B').map(x => x.id), c = tabela('C').map(x => x.id), D = S.c.D;
  // sete vagas: campeões da Libertadores e da Copa do Brasil e, depois, a ordem da Série A
  const L = S.c.L.camp, K = S.c.K.camp, lib = [...new Set([...(DIVS.some(k => S.div[k].includes(L)) ? [L] : []), ...(K === undefined ? [] : [K]), ...a])].slice(0, 7);
  return { A:{ cai: a.slice(16) }, B:{ sobe: [b[0], b[1], ...vencedores(S.c.B, 39)], cai: b.slice(16) },
    C:{ sobe: [0, 1].flatMap(g => tabelaC2(g).slice(0, 2).map(x => x.id)), cai: c.slice(20) }, D:{ sobe: vencedores(D, 17) }, lib };
}
function posicaoFinal(k = minhaDiv()) { return tabela(k, S.c[k].g ? S.c[k].g.findIndex(x => x.includes(S.eu)) : 0).findIndex(x => x.id === S.eu) + 1; }
function ateOnde(k = minhaDiv()) { // descrição da campanha do clube na competição
  const c = S.c[k]; if (campsDe(k).includes(S.eu)) return 'Campeão';
  let u = -1; c.r.forEach((r, i) => { if (ehMata(k, i) && r.some(m => m[0] === S.eu || m[1] === S.eu)) u = i; });
  const p = k === 'K' ? 0 : posicaoFinal(k), f = u >= 0 && nomeRodada(k, u).split(',')[0]; return f ? (k === 'B' ? `${p}º, playoff` : f === 'Final' ? 'Vice-campeão' : f) : 'DLM'.includes(k) ? `${p}º do grupo` : `${p}º lugar`;
}
const copasMinhas = () => ['E', 'K', 'L', 'M'].filter(k => S.c[k].t.includes(S.eu));
function viraAno() {
  const q = quemSobeCai(), k = minhaDiv(), pos = posicaoFinal(), camp = {}; for (const x of TACAS) { const id = x === 'E' ? S.c.E.camps?.[S.clube.uf] : S.c[x].camp; if (id !== undefined) camp[x] = T(id).n; }
  const premio = []; const pr = (t, v) => premio.push([t, v]);
  const sobe = q[k].sobe?.includes(S.eu), cai = q[k].cai?.includes(S.eu);
  if (k === 'A') pr(`${pos}º lugar na Série A`, (21 - pos) * 2.5e6);
  if (sobe) pr('Acesso', { D:1.6e6, C:6e6, B:25e6 }[k]);
  if (S.c[k].camp === S.eu) pr('Título da ' + NOMEC[k], { D:600e3, C:2e6, B:8e6, A:40e6 }[k]);
  if (campsDe('E').includes(S.eu)) pr('Título ' + daComp('E'), { D:250e3, C:800e3, B:2e6, A:5e6 }[k]);
  if (S.c.K.camp === S.eu) pr('Título da Copa do Brasil', 45e6);
  if (S.c.L.camp === S.eu) pr('Título da Libertadores', 100e6);
  if (S.c.M.camp === S.eu) pr('Título do Mundial', 160e6);
  S.hist.unshift({ ano: S.ano, k, fim: ateOnde(), sobe, cai, camp, lib: S.c.L.camp === S.eu, copas: copasMinhas().map(x => [NOMEC[x], ateOnde(x)]) });
  S.tor.h = clamp(50 + (S.tor.h - 50) * .6 + (sobe ? 15 : cai ? -20 : 0), 5, 95); S.tor.ano = [0, 0, 0, 0]; if (sobe || cai) S.tor.log.unshift([sobe ? 'Acesso de divisão' : 'Rebaixamento', sobe ? 15 : -20]);
  premio.forEach(([, v]) => S.cx += v);
  S.posT = {}; prestigio().forEach((x, i) => S.posT[x.id] = i + 1); S.comp = compAnoQueVem(); S.fora = tacasFora(); TACAS.forEach(x => campsDe(x).forEach(id => daTaca(S.tro, id, x))); enxugaArt(S);
  const tira = (d, l) => S.div[d] = S.div[d].filter(i => !l.includes(i));
  const mov = [['A', 'B', q.A.cai], ['B', 'A', q.B.sobe], ['B', 'C', q.B.cai], ['C', 'B', q.C.sobe], ['C', 'D', q.C.cai], ['D', 'C', q.D.sobe]];
  mov.forEach(([d, , l]) => tira(d, l)); mov.forEach(([d, p, l]) => { S.div[p].push(...l); if (d > p) l.forEach(i => S.f[i] += 1.5); });
  S.lib = q.lib;
  const forcadas = []; // caixa negativo na virada: a diretoria vende os mais valiosos
  while (S.cx < 0 && S.jog.length > MINIMO + 2) { const p = S.jog.filter(p => p.p !== 'GOL').sort((a, b) => valor(b) - valor(a))[0]; S.cx += precoVenda(p); S.jog = S.jog.filter(x => x !== p); forcadas.push(p.n); }
  if (forcadas.length) aviso(`Com o caixa no vermelho, a diretoria vendeu ${forcadas.join(', ')}.`);
  DIVS.forEach(d => S.div[d].forEach(i => { const alvo = TIMES[i].f * .6 + MEDIA[d] * .4; S.f[i] = clamp(S.f[i] + (alvo - S.f[i]) * .25 + gauss() * 1.3, 38, 92); }));
  DIV0.L.forEach(i => S.f[i] = clamp(S.f[i] + (TIMES[i].f - S.f[i]) * .3 + gauss(), 60, 88));
  DIV0.W.forEach(i => S.f[i] = clamp(S.f[i] + (TIMES[i].f - S.f[i]) * .3 + gauss(), 66, 93)); DIV0.X.forEach(i => S.f[i] = clamp(S.f[i] + (TIMES[i].f - S.f[i]) * .3 + gauss(), 32, 54));
  S.ano++;
  // idade, declínio, aposentadoria, base
  const sai = [];
  S.jog.forEach(p => { p.id0++; if (p.id0 > 30) { const d = p.id0 - 30; p.a = p.a.map((v, i) => clamp(v - Math.round(rnd() * (i > 4 ? .9 : .5) * Math.min(d, 5)), 5, 99)); } p.pot = Math.max(p.id0 > 29 ? 0 : p.pot, ovr(p)); });
  S.jog = S.jog.filter(p => { const f = p.id0 >= 36 && rnd() < .5 + (p.id0 - 36) * .2 && S.jog.length > MINIMO; if (f) sai.push(p.n); return !f; });
  if (sai.length) aviso(`Penduraram as chuteiras: ${sai.join(', ')}.`);
  const f = forcaMeu(); for (let i = 0; i < 2 && S.jog.length < LIMITE; i++) { const p = novo(criaJogador(rnd, POS[ri(i ? 1 : 0, 5)], f - 10 + S.obra.base * 1.6 + gauss() * 2, ri(17, 18), 'b' + S.prox++)); p.pot = Math.min(97, Math.round(nota(p) + 8 + S.obra.base * 2.5 + rnd() * 10)); S.jog.push(p); aviso(`${p.n}, ${POSN[p.p].toLowerCase()} de ${p.id0} anos, subiu da base.`); }
  limpaTreino(); const ganho = premio.reduce((s, x) => s + x[1], 0); S.ext = ganho ? [[`Premiação de ${S.ano - 1}`, ganho]] : []; S.res = []; S.prop = null; S.xi = S.xi.map(i => S.jog.some(p => p.id === i) ? i : null);
  montaTemporada();
  return { premio, sobe, cai, forcadas };
}
