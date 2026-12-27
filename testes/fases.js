// node testes/fases.js [pasta] : em toda formação e largura, nenhum ícone de fase pode ficar coberto ou cortado
const { chromium } = require('playwright'), path = require('path'), out = process.argv[2] || '.';
(async () => { const b = await chromium.launch(), ruim = [];
  for (const w of [320, 360, 390, 768, 1280]) { const p = await (await b.newContext({ viewport: { width: w, height: 1600 } })).newPage(); p.on('pageerror', e => ruim.push(e.message));
    await p.goto('file://' + path.join(__dirname, '../index.html')); await p.fill('#fn', 'Unidos da Vila'); await p.click('.funda .cta'); await p.click('[data-aba=elenco]');
    for (const f of ['4-4-2', '4-3-3', '4-2-3-1', '3-5-2', '5-3-2']) { await p.selectOption('#for', f);
      const r = await p.$$eval('.campinho button', l => { const c = document.querySelector('.campinho').getBoundingClientRect(); return l.filter(x => { const i = x.querySelector('.icf').getBoundingClientRect(); return i.top < c.top || i.right > c.right || [[.5, .5], [.2, .5], [.8, .5], [.5, .2], [.5, .8]].some(([a, d]) => document.elementFromPoint(i.x + i.width * a, i.y + i.height * d)?.closest('button') !== x); }).map(x => x.getAttribute('aria-label')); });
      if (r.length) ruim.push([w, f, ...r].join(' | ')); if (w === 320 || w === 390) await p.screenshot({ path: `${out}/fase-${w}-${f}.png` }); } }
  console.log(ruim.length ? ruim.join('\n') : 'todos os ícones visíveis'); await b.close(); process.exitCode = ruim.length ? 1 : 0; })();
