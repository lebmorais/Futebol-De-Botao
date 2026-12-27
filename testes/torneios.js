// node testes/torneios.js [carreiras] [anos] : estaduais, Copa do Brasil, Mundial, travas do estádio, torcida e jogos salvos antigos
const fs = require('fs'), path = require('path'), le = f => fs.readFileSync(path.join(__dirname, '../js', f), 'utf8');
new Function('CAR', 'ANOS', le('dados.js') + le('motor.js') + le('partida.js') + `
const certo = (t, a, b = true) => { a = JSON.stringify(a); b = JSON.stringify(b); if (a !== b) throw Error(t + ': ' + a + ' x ' + b); };
const funda = (uf, f) => { criaClube({ n:'Teste', s:'TST', uf, c1:'#f00', c2:'#fff', e:'s' }); if (f) S.jog.forEach(p => { p.a = p.a.map(() => f); p.pot = f; }); };
const joga = (fim = () => 0) => { let j; while ((j = ateMeuJogo())) { const P = abrePartida(j), eu = j.m[0] === S.eu ? 0 : 1; P.ateOFim(); const pub = S.tor.ano[1], r = encerraPartida(j, P); fim(j, P, r, eu);
  certo('público cabe', r.pub <= r.cap); certo('humor', S.tor.h >= 0 && S.tor.h <= 100); if (ehNeutro(j.k, j.r)) certo('sem renda em campo neutro', r.pub, 0); } terminaTemporada(); };
const vezes = (c, de, ate, id) => { let n = 0; for (let r = de; r < ate; r++) n += c.r[r].filter(m => m[0] === id || m[1] === id).length; return n; };
// todo estado: elite par, o clube dentro, sete jogos para cada um, um campeão da casa
for (const uf of UFS) { funda(uf); const E = S.c.E, g = E.uf.indexOf(uf); certo(uf + ' clube no estadual', E.g[g].includes(S.eu)); certo(uf + ' tamanho', E.g[g].length, ELITE[uf].length);
  E.t.forEach(id => certo(uf + ' sete jogos ' + T(id).n, vezes(E, 0, 7, id), 7)); }
// temporadas inteiras: 128 na Copa, 16 no Mundial com 14 do exterior
funda('SP', 80); for (let a = 0; a < 3; a++) { joga(); const { E, K, M, L } = S.c;
  certo('campeões estaduais', Object.entries(E.camps).every(([u, id]) => T(id).uf === u) && Object.keys(E.camps).length, 27); certo('Copa', [K.t.length, new Set(K.t).size, K.r.map(r => r.length)], [128, 128, [64, 32, 16, 8, 8, 4, 4, 2, 2, 1]]);
  certo('campeões estaduais na Copa', Object.values(E.camps).every(i => K.t.includes(i))); certo('clube na Copa', K.t.includes(S.eu) || S.div.D.includes(S.eu));
  certo('Mundial', [new Set(M.t).size, M.t.filter(i => DIV0.W.includes(i)).length, M.r.map(r => r.length)], [16, 14, [8, 8, 8, 4, 2, 1]]); certo('campeão da América no Mundial', M.t.includes(L.camp)); certo('tudo decidido', TACAS.every(k => campsDe(k).length));
  const q = quemSobeCai(); certo('vaga da Copa', q.lib.includes(K.camp) && new Set(q.lib).size === 7); viraAno(); }
// humor: o mesmo placar pesa conforme o adversário
funda('SP'); const reage = (dif, a, b) => { S.tor.h = 50; const id = DIV0.D[3] === S.eu ? DIV0.D[4] : DIV0.D[3]; S.f[id] = forcaMeu() + dif; const r = reageTorcida({ k:'D', r:0, m:[S.eu, id] }, true, a, b); return +(r.para - r.de).toFixed(1); };
const h = { 'empate com favorito': reage(25, 1, 1), 'empate com azarão': reage(-15, 1, 1), 'derrota para azarão': reage(-15, 0, 1), 'derrota para favorito': reage(25, 0, 1), 'vitória sobre favorito': reage(25, 1, 0), 'vitória sobre azarão': reage(-15, 1, 0) };
certo('empate com favorito anima', h['empate com favorito'] > 0 && h['empate com azarão'] < 0); certo('perder para azarão dói mais', h['derrota para azarão'] < h['derrota para favorito']); certo('ordem das vitórias', h['vitória sobre favorito'] > h['vitória sobre azarão'] && h['vitória sobre azarão'] > 0);
S.tor.h = 10; const pouco = procura('D', 0, DIV0.D[3]); S.tor.h = 90; certo('humor muda o público', procura('D', 0, DIV0.D[3]) > pouco * 2);
// estádio: cada divisão tem seu teto
for (const [d, teto] of [['D', 12000], ['C', 20000], ['B', 32000], ['A', 65000]]) { funda('RJ'); DIVS.forEach(k => S.div[k] = S.div[k].filter(i => i !== S.eu)); S.div[d].push(S.eu); S.cx = 1e12; while (!constroi('est')); certo('teto ' + d, capacidade(), teto); if (d === 'A') { daTaca(S.tro, S.eu, 'A'); while (!constroi('est')); certo('elite', capacidade(), 90000); } }
// jogo salvo da versão anterior: segue no meio da temporada e entra nos torneios novos no ano seguinte
const antigo = dias => { funda('MG', 75); daTaca(S.tro, 3, 'A'); let n = 0, j; const s = JSON.parse(JSON.stringify(S)); s.regra = 2; delete s.tor; ['E','K','M'].forEach(k => delete s.c[k]); s.cal = s.cal.map(d => d.filter(x => !'EKM'.includes(x[0]))).filter(d => d.length); s.f = s.f.slice(0, DIV0.X[0]); s.tro = { 3: [0, 1, 0, 0, 0] }; s.obra.est = 3; s.dia = dias;
  if (dias) { for (let i = 0; i < dias; i++) s.cal[i].forEach(([k, r]) => s.c[k].r[r].forEach(m => { m[2] = 1; m[3] = 0; })); } S = null; S = atualizaSalvo(s); cache = {}; certo('taça migrada', trofeus()[0].p, 60); certo('lugares mantidos', capacidade() >= 35000); certo('estadual já', S.c.E.r.length > 0, !dias);
  joga(); certo('Mundial no ano', S.c.M.camp !== undefined); viraAno(); joga(); certo('todos no ano seguinte', TACAS.every(k => campsDe(k).length)); viraAno(); }; antigo(0); antigo(3);
// carreiras para olhar a economia
for (let c = 0; c < CAR; c++) { funda(['SP', 'CE', 'RO'][c % 3]); const L = [];
  for (let y = 0; y < ANOS; y++) { const d = minhaDiv(); let bil = 0; joga((j, P, r) => { autoXI(); bil += r.fin.find(x => x[0] === 'Bilheteria')?.[1] || 0; if (S.prop) { vende(S.prop.id, S.prop.v, S.prop.c); S.prop = null; }
      for (let k = 0; k < 2; k++) { const o = S.merc.filter(x => x.v <= S.cx * .8).map(x => { const t = S.xi.map(i => S.jog.find(p => p.id === i)).filter(p => p && p.p === x.p.p).sort((a, b) => nota(a) - nota(b))[0]; return [t ? nota(x.p) - nota(t) : 0, x]; }).sort((a, b) => b[0] - a[0])[0]; if (o && o[0] > 1.5) { if (S.jog.length >= 24) vende(S.jog.filter(p => !S.xi.includes(p.id)).sort((a, b) => nota(a) - nota(b))[0].id); compra(o[1].p.id); autoXI(); } }
      for (const q in OBRAS) if (OBRAS[q].custo[S.obra[q]] < S.cx * .45 && (q !== 'est' || r.quer > r.cap)) constroi(q); });
    const a = S.tor.ano; L.push([d, ateOnde(), 'f' + Math.round(forcaMeu()), 'humor ' + Math.round(S.tor.h), S.tor.n + ' torc', 'média ' + Math.round(a[1] / a[0]) + '/' + capacidade(), 'lotou ' + a[3] + '/' + a[0], 'bilh ' + (bil / 1e6).toFixed(1) + 'M', 'cx ' + (S.cx / 1e6).toFixed(1) + 'M', copasMinhas().map(k => k + ' ' + ateOnde(k)).join(', '), (JSON.stringify(S).length >> 10) + 'K'].join(' | ')); viraAno(); }
  console.log('carreira', c + 1, '\\n ' + L.join('\\n ')); }
console.log('ok', JSON.stringify(h));
`)(...[1, 6].map((v, i) => +(process.argv[i + 2] ?? v)));
