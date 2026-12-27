// node testes/reservas.js [pasta] : o botão de escalar os reservas, na regra e na tela
const fs = require('fs'), path = require('path'), le = f => fs.readFileSync(path.join(__dirname, '../js', f), 'utf8'), { chromium } = require('playwright'), out = process.argv[2] || '.';
new Function(le('dados.js') + le('motor.js') + le('partida.js') + `
const certo = (t, c) => { if (!c) throw Error(t); };
criaClube({ n:'Teste', s:'TST', uf:'SP', c1:'#f00', c2:'#fff', e:'s' });
for (const f of Object.keys(FORMA)) { S.forma = f; autoXI(); const tit = [...S.xi], n = escalaReservas(), res = [...S.xi];
  certo(f + ' onze', new Set(res).size === 11 && res.every(id => apto(S.jog.find(p => p.id === id))));
  certo(f + ' goleiro', res.every((id, i) => (S.jog.find(p => p.id === id).p === 'GOL') === (FORMA[f][i][0] === 'GOL')));
  certo(f + ' poucos titulares', n === res.filter(id => tit.includes(id)).length && n <= Math.max(0, 22 - S.jog.length));
  certo(f + ' repetir não muda', escalaReservas() === n && String(S.xi) === String(res));
  autoXI(); certo(f + ' volta aos melhores', String(S.xi) === String(tit)); }
S.jog = S.jog.slice(0, 16); S.forma = '4-4-2'; autoXI(); certo('elenco curto completa o time', escalaReservas() >= 6 && S.xi.every(Boolean));
console.log('regra ok');`)();
(async () => { const b = await chromium.launch(), er = [];
  for (const [w, tema] of [[390, 'light'], [320, 'dark']]) { const p = await (await b.newContext({ viewport: { width: w, height: 1100 }, colorScheme: tema })).newPage(); p.on('pageerror', e => er.push(e.message));
    await p.goto('file://' + path.join(__dirname, '../index.html')); await p.fill('#fn', 'Unidos da Vila'); await p.click('.funda .cta'); await p.click('[data-aba=elenco]');
    const nomes = () => p.$$eval('.campinho button', l => l.map(x => x.getAttribute('aria-label')).join()); const antes = await nomes();
    await p.click('#resv'); await p.waitForTimeout(300); if (await nomes() === antes) er.push('não trocou'); await p.screenshot({ path: `${out}/reservas-${w}.png` });
    await p.click('#auto'); if (await nomes() !== antes) er.push('não voltou');
    if (await p.evaluate(() => document.documentElement.scrollWidth > innerWidth)) er.push('largura ' + w); }
  console.log('tela erros', er); await b.close(); process.exitCode = er.length ? 1 : 0; })();
