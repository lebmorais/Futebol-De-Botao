// node testes/telas.js [pasta das capturas] : funda um clube, joga e percorre as telas num celular
const { chromium } = require('playwright'), path = require('path'), out = process.argv[2] || '.';
(async () => {
  const b = await chromium.launch(), cx = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true }), p = await cx.newPage(), erros = [];
  p.on('pageerror', e => erros.push(e.message)); const foto = n => p.screenshot({ path: `${out}/${n}.png` });
  const larg = async n => { const w = await p.evaluate(() => document.documentElement.scrollWidth); if (w > innerW) erros.push(n + ' largura ' + w); }; let innerW = 390;
  await p.goto('file://' + path.join(__dirname, '../index.html')); await p.waitForTimeout(500);
  await p.fill('#fn', 'Atlético <b>Bairro'); await p.fill('#fn', 'Unidos da Vila'); await foto('1-funda'); await larg('funda'); await p.click('.funda .cta'); await foto('2-inicio'); await larg('inicio');
  for (const [i, a] of ['elenco', 'mercado', 'tabelas', 'clube'].entries()) { await p.click(`[data-aba=${a}]`); await foto(3 + i + '-' + a); await larg(a); }
  await p.click('[data-aba=elenco]'); await p.click('[data-i="9"]'); await p.waitForTimeout(150); await foto('7-ficha'); await p.click('#tr'); await p.click('dialog [data-q]');
  await p.click('[data-aba=mercado]'); await p.click('[data-m]'); await p.waitForTimeout(150); await foto('17-ficha-mercado'); await p.click('dialog [data-x]');
  await p.selectOption('#fas', 'dec'); const so = await p.$$eval('.lista .selo', l => l.every(x => /declínio/.test(x.textContent))); if (!so) erros.push('filtro de fase'); await p.selectOption('#fas', '');
  await p.click('[data-aba=inicio]'); await p.click('#joga'); await p.waitForTimeout(6500); await foto('8-partida'); await p.click('#bv'); await p.click('#bv'); 
  const gol = await p.waitForSelector('.grito.on', { timeout: 40000 }).catch(() => 0); if (gol) { await p.waitForTimeout(450); await foto('9-gol'); }
  await p.click('#bt'); await p.waitForTimeout(150); await foto('10-time'); await p.click('dialog [data-s="8"]'); await p.click('dialog [data-e]'); await p.click('dialog .cta'); await p.click('#bf'); await p.waitForSelector('#cont'); await foto('11-pos'); await larg('pos');
  // corre a temporada inteira pela interface
  let n = 0; for (; n < 60; n++) { await p.click('#cont'); if (await p.$('#rec')) await p.click('#rec'); if (!(await p.$('#joga'))) break; await p.click('#joga'); await p.click('#bf'); await p.waitForSelector('#cont'); }
  await foto('12-acabou'); await p.click('#fimt'); await foto('13-final'); await larg('final'); await p.click('#ano'); await p.waitForTimeout(200); await foto('14-ano2');
  await p.reload(); await p.waitForTimeout(300); if (!(await p.$('.topo'))) erros.push('não recarregou o jogo salvo');
  for (const w of [320, 360, 720, 1280]) { innerW = w; await p.setViewportSize({ width: w, height: 800 }); for (const a of ['elenco', 'mercado', 'tabelas', 'clube', 'inicio']) { await p.click(`[data-aba=${a}]`); await larg(a + w); } } await foto('15-largo');
  await p.click('#joga'); await p.waitForTimeout(3000); await foto('16-largo-partida');
  console.log('jogos', n + 1, 'gol visto', !!gol, 'erros', erros); await b.close();
})();
