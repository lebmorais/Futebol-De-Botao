// node testes/save.js [pasta] : copia o save num aparelho e cola em outro, com textos cortados, danificados e maliciosos
const { chromium } = require('playwright'), path = require('path'), zlib = require('zlib'), out = process.argv[2] || '.', url = 'file://' + path.join(__dirname, '../index.html');
const faz = o => 'BDB1:' + zlib.gzipSync(JSON.stringify(o)).toString('base64') + ';', le = t => JSON.parse(zlib.gunzipSync(Buffer.from(t.slice(5, -1), 'base64')));
(async () => { const b = await chromium.launch(), er = [], certo = (t, c) => { if (!c) er.push(t); };
  const abre = async (w = 390, tema = 'light', o = {}) => { const p = await (await b.newContext({ viewport: { width: w, height: 900 }, colorScheme: tema, ...o })).newPage(); p.on('pageerror', e => er.push(e.message)); await p.goto(url); return p; };
  const funda = async (p, n) => { await p.fill('#fn', n); await p.click('.funda .cta'); }, texto = async p => { await p.click('#cfg'); await p.waitForSelector('#cs:not([disabled])'); return p.inputValue('#sv'); };
  const largura = async (p, n) => certo(n + ' largura', await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth)), estado = p => p.evaluate(() => { const { ts, ...r } = S; return JSON.stringify(r); });
  // aparelho 1: joga duas temporadas e copia
  const a = await abre(390, 'light', { permissions: ['clipboard-read', 'clipboard-write'] }); await funda(a, "D'Ávila & Cia");
  await a.evaluate(() => { for (let y = 0; y < 2; y++) { let j; while ((j = ateMeuJogo())) { const P = abrePartida(j); P.ateOFim(); encerraPartida(j, P); } terminaTemporada(); viraAno(); } }); await a.click('[data-aba=inicio]');
  const t = await texto(a), antes = await estado(a); await a.screenshot({ path: out + '/config-390.png', fullPage: true }); await largura(a, 'config'); await a.click('#cs'); await a.waitForTimeout(100);
  certo('área de transferência', await a.evaluate(() => navigator.clipboard.readText()) === t); console.log('texto com', Math.round(t.length / 1024), 'KB, jogo com', Math.round(antes.length / 1024), 'KB');
  // aparelho 2: sem clube, cola na fundação o texto quebrado em linhas e com conversa em volta
  const c = await abre(320, 'dark'); await c.click('#tenho'); await c.screenshot({ path: out + '/colar-320.png' }); await largura(c, 'colar'); await c.fill('#tx', 'Oi, segue o save:\n' + t.match(/.{1,500}/g).join('\n') + '\nabraço'); await c.click('#tc'); await c.waitForSelector('.topo');
  certo('mesmo jogo', await estado(c) === antes); await c.reload(); certo('continua salvo', await estado(c) === antes);
  // aparelho 3: já tem clube; textos ruins não mexem nele
  const d = await abre(320, 'dark'); await funda(d, 'Outro Clube'); await d.click('#cfg'); await d.screenshot({ path: out + '/config-320.png', fullPage: true }); await largura(d, 'config 320'); const era = await estado(d);
  const ruim = async (n, x, re) => { await d.fill('#tx', x); await d.click('#tc'); await d.waitForFunction(() => document.querySelector('#tm').textContent); certo(n + ': ' + await d.textContent('#tm'), re.test(await d.textContent('#tm'))); certo(n + ' mexeu no jogo', await estado(d) === era); };
  await ruim('vazio', ' ', /Cole/); await ruim('qualquer', 'bom dia', /não é um save/); await ruim('cortado', t.slice(0, 900), /incompleto/); await ruim('danificado', t.slice(0, 900) + 'AAAA' + t.slice(904), /danificado/);
  await ruim('versão nova', faz({ ...le(t), regra: 99 }), /mais nova/); await ruim('sem elenco', faz({ ...le(t), jog: [] }), /não pôde/); await ruim('outro json', faz({ a: 1 }), /não pôde/);
  await d.fill('#tx', t); await d.click('#tc'); await d.click('dialog [data-x]'); certo('cancelar mantém', await estado(d) === era); await d.click('#tc'); await d.waitForSelector('#sim'); await d.screenshot({ path: out + '/trocar-320.png' }); await d.click('#sim'); await d.waitForSelector('#joga, #fimt'); certo('troca aceita', await estado(d) === antes);
  // save com marcação escondida em nomes e códigos
  const mau = le(t), x = '"><img src=x onerror="window.furo=1">'; mau.clube.n = 'Mau' + x; mau.clube.s = x; mau.jog.forEach(p => { p.n += x; p.p += ''; }); mau.av = [x]; mau.merc.forEach(m => m.p.n += x); mau.hist[0].fim = x; mau.tor.log = [[x, x]]; mau.jog[0].id += x;
  await d.click('#cfg'); await d.fill('#tx', faz(mau)); await d.click('#tc'); await d.waitForFunction(() => document.querySelector('#sim') && document.querySelector('dialog').open || document.querySelector('#tm').textContent); if (await d.$('dialog[open] #sim')) await d.click('#sim');
  for (const q of ['elenco', 'mercado', 'tabelas', 'clube', 'inicio']) { await d.click(`[data-aba=${q}]`); if (q === 'clube') for (const u of ['tor', 'est', 'geral']) await d.click(`[data-u=${u}]`); } await d.waitForTimeout(200); certo('marcação executou', !(await d.evaluate(() => window.furo)) && !(await d.$('#app img')));
  // sem acesso à área de transferência, o texto fica selecionado
  const f = await abre(); await f.evaluate(() => { Object.defineProperty(navigator, 'clipboard', { value: undefined }); document.execCommand = () => false; }); await funda(f, 'Sem Área'); await texto(f); await f.click('#cs'); await f.waitForTimeout(100); certo('seleciona tudo', await f.evaluate(() => { const s = document.querySelector('#sv'); return s.selectionStart === 0 && s.selectionEnd === s.value.length; }));
  await f.click('#nv'); await f.click('#sim'); await f.click('#volta'); certo('começar outro e voltar', await f.$('.topo')); await f.click('#cfg'); await f.click('#atu'); await f.waitForLoadState('load'); await f.waitForSelector('#sv');
  console.log('erros', er); await b.close(); process.exitCode = er.length ? 1 : 0; })();
