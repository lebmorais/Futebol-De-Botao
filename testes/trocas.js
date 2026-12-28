// node testes/trocas.js [pasta] : o botão de trocar cansados, na regra e na tela
const fs = require('fs'), path = require('path'), le = f => fs.readFileSync(path.join(__dirname, '../js', f), 'utf8'), { chromium } = require('playwright'), out = process.argv[2] || '.';
new Function(le('dados.js') + le('motor.js') + le('partida.js') + `
const certo = (t, c) => { if (!c) throw Error(t); };
criaClube({ n:'Teste', s:'TST', uf:'SP', c1:'#f00', c2:'#fff', e:'s' });
const P = abrePartida(ateMeuJogo()), eu = P.T[0].eu ? 0 : 1, t = P.T[eu];
certo('descansado não troca', !P.cansados(eu).length);
t.xi.forEach((x, i) => x.p.en = 60 + i); const l = P.cansados(eu);
certo('até cinco', l.length === 5); certo('reservas diferentes', new Set(l.map(x => x.entra)).size === 5);
certo('mais cansado primeiro', l.every((x, i) => !i || x.sai.en >= l[i - 1].sai.en));
certo('goleiro só por goleiro', l.every(x => (x.pos === 'GOL') === (x.entra.p === 'GOL')));
l.forEach(x => certo('troca feita', P.troca(eu, x.i, t.banco.indexOf(x.entra)))); certo('sem trocas restantes', !P.cansados(eu).length && P.subs[eu] === 5);
console.log('regra ok');`)();
(async () => { const b = await chromium.launch(), er = [];
  for (const [w, h, tema] of [[390, 844, 'light'], [320, 640, 'dark'], [1280, 800, 'light']]) { const p = await (await b.newContext({ viewport: { width: w, height: h }, colorScheme: tema })).newPage(); p.on('pageerror', e => er.push(e.message));
    await p.goto('file://' + path.join(__dirname, '../index.html')); await p.fill('#fn', 'Unidos da Vila'); await p.click('.funda .cta'); await p.click('#joga');
    if (!(await p.isDisabled('#bc'))) er.push('ativo sem cansados');
    await p.evaluate(() => S.xi.forEach((id, i) => { if (i > 7) S.jog.find(x => x.id === id).en = 62; }));
    await p.waitForSelector('#bc:not([disabled])'); await p.screenshot({ path: `${out}/troca-botao-${w}.png` });
    await p.click('#bc'); await p.waitForTimeout(150); await p.screenshot({ path: `${out}/troca-folha-${w}.png` });
    if ((await p.$$('.par')).length !== 3) er.push('esperava 3 pares'); await p.click('.par >> nth=2'); await p.click('#ft'); await p.waitForTimeout(200);
    if ((await p.textContent('#nc')) !== '1') er.push('sobrou ' + await p.textContent('#nc')); if ((await p.getAttribute('#bp', 'aria-label')) !== 'Pausar') er.push('ficou pausado');
    if (await p.evaluate(() => document.documentElement.scrollWidth > innerWidth)) er.push('largura ' + w); }
  console.log('tela erros', er); await b.close(); process.exitCode = er.length ? 1 : 0; })();
