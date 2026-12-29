// node testes/rivais.js [pasta] : carrascos e fregueses, reação da torcida, jogo salvo antigo e telas
const fs = require('fs'), path = require('path'), le = f => fs.readFileSync(path.join(__dirname, '../js', f), 'utf8'), { chromium } = require('playwright'), out = process.argv[2] || '.';
new Function(le('dados.js') + le('motor.js') + le('partida.js') + `
const certo = (t, c) => { if (!c) throw Error(t); };
const funda = () => criaClube({ n:'Teste', s:'TST', uf:'SP', c1:'#f00', c2:'#fff', e:'s' });
funda(); const ids = DIV0.D.filter(i => i !== S.eu).slice(0, 10), poe = (id, a, b) => registra(S.est, 'D', S.eu, [S.eu, id, a, b], 2027);
poe(ids[0], 0, 1); certo('uma derrota não basta', !rivais().car.length);
ids.slice(0, 4).forEach((id, n) => { for (let i = 0; i < 2 + n; i++) poe(id, 0, 1); });
certo('três carrascos', rivais().car.length === 3 && rivais().car[0].id === ids[3]);
for (let i = 0; i < 2; i++) poe(ids[5], 3, 0); certo('freguês', rivais().fre.length === 1 && tipoRival(ids[5]) === 'freguês');
for (let i = 0; i < 2; i++) poe(ids[6], 1, 0), poe(ids[6], 0, 1); certo('confronto equilibrado não conta', tipoRival(ids[6]) === '');
const reage = (rival, a, b) => { S.tor.h = 50; S.f[ids[7]] = forcaMeu(); const r = reageTorcida({ k:'D', r:0, m:[S.eu, ids[7]] }, true, a, b, undefined, false, rival); return r.para - r.de; };
certo('vencer carrasco alegra mais', reage('carrasco', 1, 0) > reage('', 1, 0) + 5); certo('perder para freguês irrita mais', reage('freguês', 0, 1) < reage('', 0, 1) - 5);
certo('perder para carrasco é normal', reage('carrasco', 0, 1) === reage('', 0, 1));
// time bom tem preferência: 50 vitórias sobre um fraco de estadual não tiram a vaga de duas sobre um forte
funda(); { const f = [30, 60, 62, 64], t = ids.slice(0, 4); t.forEach((id, i) => { S.f[id] = f[i]; for (let q = 0; q < (i ? 2 : 50); q++) poe(id, 1, 0); }); const r = rivais().fre.map(o => o.id); certo('fraco fica fora', r.length === 3 && !r.includes(t[0])); certo('mais forte na frente', r[0] === t[3]); delete S.est.adv[t[3]]; certo('sem concorrência ele ainda vale', rivais().fre.some(o => o.id === t[0]));
  S.est.adv = {}; t.forEach((id, i) => { for (let q = 0; q < (i ? 2 : 50); q++) poe(id, 0, 1); }); certo('carrasco também', !rivais().car.some(o => o.id === t[0])); S.est.adv = {}; S.f[t[1]] = 75; S.f[t[2]] = 78; for (let q = 0; q < 9; q++) poe(t[1], 1, 0); for (let q = 0; q < 2; q++) poe(t[2], 1, 0); certo('entre parecidos conta o retrospecto', rivais().fre[0].id === t[1]); }
funda(); let j, n = 0; while (n < 12 && (j = ateMeuJogo())) { const P = abrePartida(j); P.ateOFim(); encerraPartida(j, P); n++; }
const v = JSON.parse(JSON.stringify(S)); delete v.est.adv; atualizaSalvo(v);
const ordena = o => JSON.stringify(Object.entries(o).sort()); certo('salvo antigo recupera a temporada', ordena(v.est.adv) === ordena(S.est.adv));
console.log('regra ok');`)();
(async () => { const b = await chromium.launch(), er = [];
  for (const [w, tema] of [[390, 'light'], [320, 'dark']]) { const p = await (await b.newContext({ viewport: { width: w, height: 1100 }, colorScheme: tema })).newPage(); p.on('pageerror', e => er.push(e.message));
    await p.goto('file://' + path.join(__dirname, '../index.html')); await p.fill('#fn', 'Unidos da Vila'); await p.click('.funda .cta');
    for (const [tipo, x] of [['Carrasco', [0, 0, 3]], ['Freguês', [3, 0, 0]]]) {
      await p.evaluate(x => { const j = meuJogo(S.dia), id = j.m.slice(0, 2).find(i => i !== S.eu); S.est.adv = { [id]: x }; }, x);
      await p.click('[data-aba=elenco]'); await p.click('[data-aba=inicio]');
      if ((await p.textContent('.duelo .rival').catch(() => '')) !== tipo) er.push('sem selo ' + tipo); await p.screenshot({ path: `${out}/rival-${tipo[0]}-${w}.png` }); }
    await p.click('[data-aba=clube]'); await p.click('[data-u=est]'); if (!(await p.$('.adv'))) er.push('sem lista'); await p.screenshot({ path: `${out}/rival-stat-${w}.png`, fullPage: true });
    if (await p.evaluate(() => document.documentElement.scrollWidth > innerWidth)) er.push('largura ' + w); }
  console.log('tela erros', er); await b.close(); process.exitCode = er.length ? 1 : 0; })();
