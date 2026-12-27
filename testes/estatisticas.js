// node testes/estatisticas.js : números, taças e recuperação de jogos salvos antes das estatísticas
const fs = require('fs'), path = require('path'), le = f => fs.readFileSync(path.join(__dirname, '../js', f), 'utf8');
new Function(le('dados.js') + le('motor.js') + le('partida.js') + `
const certo = (t, a, b) => { a = JSON.stringify(a); b = JSON.stringify(b); if (a !== b) throw Error(t + ': ' + a + ' x ' + b); };
const ordena = o => Object.fromEntries(Object.entries(o).sort());
const compara = (t, x, y) => { for (const q of ['k','casa','fora','gol','pior','mVit','mInv','vit','inv']) certo(t + ' ' + q, x[q], y[q]); certo(t + ' gols', ordena(Object.fromEntries(Object.entries(x.art).filter(a => a[1][1]))), ordena(Object.fromEntries(Object.entries(y.art).filter(a => a[1][1])))); };
criaClube({ n:'Teste', s:'TST', uf:'SP', c1:'#f00', c2:'#fff', e:'s' });
S.jog.forEach(p => { p.a = p.a.map(() => 82); p.pot = 82; }); let feitos = 0, n = 0;
for (let a = 0; a < 4; a++) { let j;
  while ((j = ateMeuJogo())) { const P = abrePartida(j), eu = j.m[0] === S.eu ? 0 : 1; P.ateOFim(); encerraPartida(j, P); feitos += P.gol[eu]; n++; S.cx = 1e9;
    if (a === 0 && n === 7) { const v = JSON.parse(JSON.stringify(S)); delete v.est; delete v.tro; delete v.posT; atualizaSalvo(v); compara('recuperado', v.est, S.est); certo('taças', v.tro, S.tro); } }
  terminaTemporada(); const antes = trofeus(); viraAno(); certo('virada', trofeus(), antes); }
const t = Object.values(S.est.k); certo('jogos', t.reduce((s, x) => s + x[0], 0), n); certo('gols pró', t.reduce((s, x) => s + x[4], 0), feitos); certo('V+E+D', t.every(x => x[0] === x[1] + x[2] + x[3]), true);
certo('gols dos artilheiros', Object.values(S.est.art).reduce((s, x) => s + x[1], 0) <= feitos, true); certo('taças por ano', Object.values(S.tro).flat().reduce((a, b) => a + b), 4 * (7 + 27));
const v = JSON.parse(JSON.stringify(S)); delete v.tro; delete v.est; atualizaSalvo(v); const antigas = t => ordena(Object.fromEntries(Object.entries(t).map(([i, l]) => [i, TACAS.map((k, n) => 'LABCD'.includes(k) ? l[n] : 0)]).filter(x => x[1].some(Boolean)))); certo('taças pelo histórico', antigas(v.tro), antigas(S.tro));
console.log('ok', n, 'jogos', feitos, 'gols; topo:', trofeus().slice(0, 4).map(x => T(x.id).n + ' ' + x.p).join(', '), '| salvo', JSON.stringify(S).length >> 10, 'KB');
`)();
