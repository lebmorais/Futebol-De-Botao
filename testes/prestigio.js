// node testes/prestigio.js [anos] : prestígio, empréstimos, extraordinários e jogos salvos da regra anterior
const fs = require('fs'), path = require('path'), le = f => fs.readFileSync(path.join(__dirname, '../js', f), 'utf8');
new Function('ANOS', le('dados.js') + le('motor.js') + le('partida.js') + `
const certo = (t, a, b = true) => { a = JSON.stringify(a); b = JSON.stringify(b); if (a !== b) throw Error(t + ': ' + a + ' x ' + b); };
const joga = (fim = () => 0) => { let j; while ((j = ateMeuJogo())) { const P = abrePartida(j); P.ateOFim(); fim(encerraPartida(j, P)); } terminaTemporada(); };
const funda = () => criaClube({ n:'Teste', s:'TST', uf:'SP', c1:'#f00', c2:'#fff', e:'s' }), lugar = () => prestigio().findIndex(x => x.id === S.eu) + 1;
funda(); certo('clube novo sem prestígio', meuPrestigio(), 0); certo('todos no ranking', prestigio().length, TIMES.length); console.log('início:', prestigio().slice(0, 6).map(x => T(x.id).n + ' ' + x.p).join(', '), '| clube', lugar() + 'º');
// limite cresce com o prestígio
const lim = [0, 5, 27, 63, 150, 300, 600].map(p => limiteEmp(p)); certo('limite cresce', lim.every((v, i) => !i || v > lim[i - 1])); console.log('limite por prestígio 0, 5, 27, 63, 150, 300, 600:', lim.map(v => (v / 1e6).toFixed(1)).join(', '), 'mi');
// empréstimo: entra no caixa, desconta por jogo, acaba e respeita o limite
const cx = S.cx, max = podePedir(); certo('acima do limite', !!pedeEmp(max + 1, 0)); certo('valor inválido', !!pedeEmp(NaN, 0) && !!pedeEmp(-5, 0) && !!pedeEmp(1000, 9)); certo('caixa intacto', S.cx, cx); certo('pede', pedeEmp(max, 0), null); certo('entrou', S.cx, cx + max); certo('sem folga', podePedir(), 0); certo('dívida', divida(), max);
let pagou = 0, n = 0; S.cx = 1e8; joga(r => { const x = r.fin.find(q => q[0] === 'Parcelas de empréstimo'); if (x) { pagou -= x[1]; n++; } }); certo('parcelas', [n, S.emp.length], [15, 0]); certo('juros', pagou >= max * 1.08 && pagou < max * 1.08 + 15);
const c2 = S.cx, m2 = podePedir(); pedeEmp(m2, 2); certo('quita na hora sem juros', [quitaEmp(0), S.cx, S.emp.length], [null, c2, 0]); pedeEmp(m2, 2); S.cx = 0; certo('sem caixa não quita', !!quitaEmp(0)); S.cx = 1e8;
const antes = S.comp[S.eu], vem = compAnoQueVem(); viraAno(); certo('virada soma a campanha', S.comp, vem); certo('campanha rende', S.comp[S.eu] > antes); certo('dívida atravessa o ano', S.emp.length, 1);
// quem fica na Série A sobe; quem para de render cai
funda(); S.jog.forEach(p => { p.a = p.a.map(() => 90); p.pot = 90; p.id0 = 22; }); const L = []; for (let a = 0; a < ANOS; a++) { const d = minhaDiv(); S.cx = 1e9; joga(); L.push(d + ' ' + meuPrestigio() + ' (' + lugar() + 'º, ' + (limiteEmp() / 1e6).toFixed(1) + ' mi)'); viraAno(); } console.log('time forte:', L.join(' > ')); certo('sobe no ranking', lugar() < 30);
console.log('depois de', ANOS, 'anos:', prestigio().slice(0, 8).map(x => T(x.id).n + ' ' + x.t + '+' + x.c).join(', '), '| salvo', JSON.stringify(S).length >> 10, 'KB');
// jogo salvo da regra 3: refaz a competitividade pela História
const v = JSON.parse(JSON.stringify(S)); v.regra = 3; delete v.comp; delete v.emp; const real = S.comp[S.eu], guarda = S; S = null; S = atualizaSalvo(v); cache = {}; certo('regra nova', [S.regra, S.emp], [4, []]); certo('competitividade refeita ' + S.comp[S.eu] + ' x ' + real, Math.abs(S.comp[S.eu] - real) <= real * .12 + 3);
// extraordinários: frequência, preço e força por divisão
for (const [d, m] of [['D', 46], ['C', 58], ['B', 68], ['A', 80]]) { funda(); DIVS.forEach(k => S.div[k] = S.div[k].filter(i => i !== S.eu)); S.div[d].push(S.eu); S.jog.forEach(p => { p.a = p.a.map(() => m); }); autoXI(); const x = Array.from({ length: 300 }, criaCraque), me = (f, q) => x.map(f).sort((a, b) => a - b)[Math.floor(q * 299)], mi = z => (z / 1e6).toFixed(1);
  certo('nível', x.every(q => nivel(q.p) === 5 && q.p.pot >= 92 && ovr(q.p) >= m + 4)); console.log('extraordinário', d, 'força', me(q => ovr(q.p), 0), 'a', me(q => ovr(q.p), 1), '| preço', mi(me(q => q.v, .1)), mi(me(q => q.v, .5)), mi(me(q => q.v, .9)), 'mi | salário', Math.round(me(q => salario(q.p), .5) / 1e3), 'mil, folha', Math.round(folha() / 1e3), 'mil'); }
S.jogos = 1; let vistos = 0, quer = 0; for (let i = 0; i < 3000; i++) { const tinha = S.merc.some(x => x.p.ex); renovaMercado(); const x = S.merc.filter(x => x.p.ex); certo('um por vez', x.length <= 1); if (x[0]?.fica === 3) vistos++; quer += !!x.length; } console.log('aparece em', (vistos / 30).toFixed(1) + '% das listas; está à venda em', (quer / 30).toFixed(0) + '%'); certo('ocasional', vistos > 150 && vistos < 400);
const x = criaCraque(); S.merc.unshift(x); S.cx = 1e12; certo('contrata', compra(x.p.id), null); const eu = S.jog.find(p => p.ex); certo('segue extraordinário', nivel(eu), 5);
console.log('ok');
`)(+(process.argv[2] ?? 8));
