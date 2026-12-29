// Telas e fluxo do jogo.
{
const $ = (q, e = document) => e.querySelector(q), app = $('#app'), folhaD = $('#folha'), CHAVE = 'brasileirao-botao-v1', RASC = CHAVE + '-rascunho';
const din = v => { const a = Math.abs(v), s = v < 0 ? '-' : ''; return s + 'R$ ' + (a >= 1e6 ? (a / 1e6).toLocaleString('pt-BR', { maximumFractionDigits: a >= 1e8 ? 0 : 1 }) + ' mi' : a >= 1e3 ? Math.round(a / 1e3) + ' mil' : Math.round(a)); };
let aba = 'inicio', sub = 'geral', tab = { k: null, v: 'tab', g: null, r: null }, filtro = { pos: '', ord: 'f', fase: '' }, mesa = null, tRec;
const recado = t => { const e = $('#recado'); e.textContent = t; e.classList.add('on'); clearTimeout(tRec); tRec = setTimeout(() => e.classList.remove('on'), 2800); };

/* ---------- salvar ---------- */
const nuvem = { doc: null, pronta: false, grava: false, pend: false, est: 'procurando' };
const leLocal = () => { try { return JSON.parse(localStorage.getItem(CHAVE)); } catch { return null; } };
function salva() { if (!S) return; S.ts = Date.now(); const j = JSON.stringify(S); try { localStorage.setItem(CHAVE, j); } catch {} mandaNuvem(); }
async function mandaNuvem() {
  if (!nuvem.pronta || !S) return; if (nuvem.grava) { nuvem.pend = true; return; } nuvem.grava = true;
  try { await nuvem.doc.set({ json: JSON.stringify(S), ts: S.ts || Date.now() }); nuvem.est = 'ok'; } catch (e) { nuvem.est = 'erro'; if (['invalid_argument', 'revoked', 'not_granted'].includes(e?.code)) nuvem.pronta = false; }
  nuvem.grava = false; if (nuvem.pend) { nuvem.pend = false; mandaNuvem(); }
}
async function ligaNuvem() {
  try {
    const [db, us] = await Promise.all([window.claude?.use?.('db'), window.claude?.use?.('user')]), id = await us?.id(); if (!db || !id) { nuvem.est = 'local'; return; }
    nuvem.doc = db.doc('data/users/' + id + '/jogo'); const s = await nuvem.doc.get(); let d = s.exists ? s.data() : null;
    if (!s.exists && s.metadata?.fromCache) { nuvem.est = 'local'; return; }
    let g = null; try { g = d && JSON.parse(d.json); } catch {}
    if (g?.v === 1 && (!S || d.ts > (S.ts || 0) + 1500)) { ofereceNuvem(g); return; }
    nuvem.pronta = true; nuvem.est = 'ok'; if (S) mandaNuvem();
  } catch { nuvem.est = 'local'; }
}
function ofereceNuvem(g) {
  nuvem.outro = g;
  const q = `${esc(g.clube.n)}, temporada ${+g.ano}`, usa = () => { S = atualizaSalvo(g); cache = {}; nuvem.pronta = true; nuvem.est = 'ok'; try { localStorage.setItem(CHAVE, JSON.stringify(S)); } catch {} fechaFolha(); vai('inicio'); };
  if (!S) { nuvem.pronta = true; const e = $('#retoma'); if (e) { e.innerHTML = `<div class="retoma"><span>Jogo salvo: <b>${q}</b></span><button class="sec" id="usa">Continuar</button></div>`; $('#usa').onclick = usa; } return; }
  abreFolha(`<h2>Há um jogo mais recente na sua conta</h2><p>${q}. Qual você quer usar?</p><button class="cta" id="usa">Usar o da conta</button><button class="sec" id="fica">Ficar com o deste aparelho</button>`);
  $('#usa').onclick = usa; $('#fica').onclick = () => { nuvem.pronta = true; mandaNuvem(); fechaFolha(); };
}

/* ---------- folha ---------- */
function abreFolha(h) { folhaD.innerHTML = h; if (!folhaD.open) folhaD.showModal(); folhaD.scrollTop = 0; }
const fechaFolha = () => folhaD.open && folhaD.close();
folhaD.addEventListener('click', e => { if (e.target === folhaD || e.target.closest('[data-x]')) fechaFolha(); });
const confirma = (t, p, ok, f) => { abreFolha(`<h2>${t}</h2><p>${p}</p><button class="cta" id="sim">${ok}</button><button class="sec" data-x>Cancelar</button>`); $('#sim').onclick = () => { fechaFolha(); f(); }; };

/* ---------- fundação ---------- */
const PALETA = [['Vermelho','#d3202f'],['Grená','#7a1230'],['Laranja','#f07a1b'],['Amarelo','#ffcf1a'],['Verde','#0b7a3e'],['Verde-claro','#58c46b'],['Celeste','#6db7e8'],['Azul','#1553b5'],['Marinho','#14224f'],['Roxo','#5b2a86'],['Rosa','#f078a8'],['Preto','#17181b'],['Branco','#ffffff'],['Cinza','#8d979e'],['Marrom','#5f3418']];
const ESTAMPAS = [['s','Lisa'],['v','Listras verticais'],['h','Listras horizontais'],['d','Faixa diagonal'],['m','Metade'],['c','Anel']];
const NOMEUF = { AC:'Acre',AL:'Alagoas',AP:'Amapá',AM:'Amazonas',BA:'Bahia',CE:'Ceará',DF:'Distrito Federal',ES:'Espírito Santo',GO:'Goiás',MA:'Maranhão',MT:'Mato Grosso',MS:'Mato Grosso do Sul',MG:'Minas Gerais',PA:'Pará',PB:'Paraíba',PR:'Paraná',PE:'Pernambuco',PI:'Piauí',RJ:'Rio de Janeiro',RN:'Rio Grande do Norte',RS:'Rio Grande do Sul',RO:'Rondônia',RR:'Roraima',SC:'Santa Catarina',SP:'São Paulo',SE:'Sergipe',TO:'Tocantins' };
const siglaDe = n => { const l = n.normalize('NFD').replace(/[^A-Za-z ]/g, '').toUpperCase().trim().split(/\s+/); return (l.length > 2 ? l.slice(0, 3).map(x => x[0]).join('') : l.join('').slice(0, 3)) || '???'; };
function telaFunda() {
  let d = { n: '', s: '', uf: 'SP', c1: '#f07a1b', c2: '#14224f', e: 'd' }; try { d = { ...d, ...JSON.parse(localStorage.getItem(RASC)) }; } catch {}
  const cor = (k, t) => `<fieldset><legend>${t}</legend><div class="cores" data-k="${k}">${PALETA.map(([n, c]) => `<button type="button" id="${k}-${c.slice(1)}" style="background:${c}" data-c="${c}" aria-label="${n}"></button>`).join('')}</div></fieldset>`;
  app.innerHTML = `<div class="funda"><div class="esq"><h1>Brasileirão de botão</h1><p>Funde um clube, comece na Série D e suba até a Libertadores.</p><div id="retoma"></div><button type="button" class="sec" id="tenho">Já tenho um jogo em outro aparelho</button><div class="vitrine" id="vit"></div></div>
  <form id="ff"><label class="campo"><span>Nome do clube</span><input type="text" id="fn" maxlength="22" autocomplete="off" placeholder="Ex.: Atlético do Bairro" required></label>
  <div class="dupla"><label class="campo"><span>Sigla</span><input type="text" id="fs" maxlength="3" autocomplete="off"></label><label class="campo"><span>Estado</span><select id="fu">${Object.keys(NOMEUF).sort((a, b) => NOMEUF[a].localeCompare(NOMEUF[b])).map(u => `<option value="${u}">${NOMEUF[u]}</option>`).join('')}</select></label></div>
  ${cor('c1', 'Cor principal')}${cor('c2', 'Segunda cor')}<fieldset><legend>Estampa do botão</legend><div class="estampas" id="est"></div></fieldset><button class="cta">Fundar clube</button></form></div>`;
  $('#tenho').onclick = () => { abreFolha(`<h2>Trazer de outro aparelho</h2><p>No outro aparelho, toque no escudo do clube e em “Copiar save”.</p>${colaHTML}<button class="sec" data-x>Cancelar</button>`); ligaCola(); };
  const fn = $('#fn'), fs = $('#fs'), fu = $('#fu'); fn.value = d.n; fs.value = d.s; fu.value = d.uf;
  const pinta = () => { const sg = (d.s || siglaDe(d.n || 'Meu time')).toUpperCase(); fs.placeholder = siglaDe(d.n || 'Meu time'); $('#vit').innerHTML = botao({ ...d, s: sg }, 172);
    $('#est').innerHTML = ESTAMPAS.map(([e, n]) => `<button type="button" id="est-${e}" data-e="${e}" aria-label="${n}" aria-pressed="${d.e === e}">${botao({ ...d, e }, 38, '')}</button>`).join('');
    app.querySelectorAll('.cores button').forEach(b => b.setAttribute('aria-pressed', d[b.parentElement.dataset.k] === b.dataset.c)); try { localStorage.setItem(RASC, JSON.stringify(d)); } catch {} };
  fn.oninput = () => { d.n = fn.value; pinta(); }; fs.oninput = () => { d.s = fs.value; pinta(); }; fu.onchange = () => { d.uf = fu.value; pinta(); };
  $('#ff').onclick = e => { const c = e.target.closest('[data-c]'), t = e.target.closest('[data-e]'); if (c) { const k = c.parentElement.dataset.k, o = k === 'c1' ? 'c2' : 'c1'; if (d[o] === c.dataset.c) d[o] = d[k]; d[k] = c.dataset.c; pinta(); } if (t) { d.e = t.dataset.e; pinta(); $('#est-' + d.e).focus(); } };
  $('#ff').onsubmit = e => { e.preventDefault(); const n = d.n.trim(); if (n.length < 2) { fn.focus(); return recado('Dê um nome ao clube.'); } criaClube({ n, s: (d.s.trim() || siglaDe(n)).toUpperCase(), uf: d.uf, c1: d.c1, c2: d.c2, e: d.e }); try { localStorage.removeItem(RASC); } catch {} salva(); vai('inicio'); };
  pinta();
}

/* ---------- casca ---------- */
const IC = { inicio:'<path d="M3 11 12 4l9 7v9h-6v-6H9v6H3z"/>', elenco:'<circle cx="8" cy="8" r="4"/><circle cx="17" cy="9" r="3"/><path d="M2 20c0-4 3-6 6-6s6 2 6 6M16 14c3 0 6 2 6 5"/>', mercado:'<path d="M4 8h14l-3-4M20 16H6l3 4"/>', tabelas:'<path d="M4 5h16M4 12h16M4 19h16M9 5v14"/>', clube:'<path d="M12 3 4 6v6c0 5 4 8 8 9 4-1 8-4 8-9V6z"/>' };
const ABAS = [['inicio','Início'],['elenco','Elenco'],['mercado','Mercado'],['tabelas','Tabelas'],['clube','Clube']];
function casca(h, duas) {
  const k = minhaDiv(); app.innerHTML = `<header class="topo"><button class="esc" id="cfg" aria-label="Configurações" title="Configurações">${botao(S.clube, 42)}</button><div><b>${esc(S.clube.n)}</b><small>${NOMEC[k]}, ${S.ano}</small></div><button class="atu" id="atu" aria-label="Atualizar a página" title="Atualizar a página"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 11a8 8 0 1 0-2 6M20 4v7h-7"/></svg></button><div class="cx"><small>Caixa</small><b>${din(S.cx)}</b></div></header><main class="${duas ? 'duas' : ''}">${h}</main>
  <nav class="menu" aria-label="Principal">${ABAS.map(([i, n]) => `<button data-aba="${i}" ${aba === i ? 'aria-current="page"' : ''}><svg viewBox="0 0 24 24" aria-hidden="true">${IC[i]}</svg>${n}</button>`).join('')}</nav>`;
  $('#atu').onclick = atualizaPagina; $('#cfg').onclick = () => vai('config');
  $('.menu').onclick = e => { const b = e.target.closest('[data-aba]'); if (b) vai(b.dataset.aba); };
}
function vai(a, fica) { mesa?.fecha(); mesa = null; const y = fica ? scrollY : 0; aba = a; ({ inicio: telaInicio, elenco: telaElenco, mercado: telaMercado, tabelas: telaTabelas, clube: telaClube, config: telaConfig })[a](); scrollTo(0, y); }

// Baixa de novo os arquivos do jogo (o navegador pode ter guardado uma versão antiga) e recarrega na mesma aba.
const VERSAO = 9; // aumentar a cada mudança no jogo
async function atualizaPagina(e) {
  const b = e.currentTarget; b.disabled = true; b.classList.add('gira'); try { sessionStorage.setItem(CHAVE + '-aba', aba); } catch {}
  const arq = [...document.querySelectorAll('link[rel=stylesheet],script[src]')].map(e => e.href || e.src).filter(u => u.startsWith(location.origin) && location.protocol !== 'file:');
  await Promise.race([Promise.allSettled(arq.map(u => fetch(u, { cache: 'reload' }))), new Promise(r => setTimeout(r, 4000))]);
  for (let i = 0; nuvem.grava && i < 20; i++) await new Promise(r => setTimeout(r, 100)); // espera a cópia na conta terminar
  location.reload();
}

/* ---------- peças ---------- */
const nv = p => 'n' + nivel(p);
const botaoJog = (t, p, tam, txt, n = 0) => `<em class="nv ${nv(p)}" style="--d:${(-n * .37).toFixed(2)}s">${botao(t, tam, txt)}</em>`; // botão com o aro do nível e o brilho que passa
const legNivel = () => `<div class="leg">${NIVEL.slice(1).map((n, i) => `<span><i class="fo n${i + 1}"></i>${n}</span>`).join('')}</div>`;
const energia = p => `<div class="en" title="Energia ${Math.round(p.en)}%"><i class="${p.en < 50 ? 'c' : p.en < 72 ? 'b' : ''}" style="width:${p.en}%"></i></div>`;
const estado = p => p.les ? `machucado, ${p.les} ${p.les > 1 ? 'jogos' : 'jogo'}` : p.sus ? 'suspenso' : '';
const ICF = { prom: '⇈', evo: '↑', auge: '★', dec: '↓' };
const selo = p => { const f = fase(p); return `<span class="selo s-${f}">${ICF[f]} ${FASE_N[f]}</span>`; };
const efeito = p => { const d = Math.round((pesoFase(p) - 1) * 100); return `<p class="lado" style="justify-content:flex-start"><span style="flex:none">${selo(p)}</span><span class="mut">${d ? `${d > 0 ? '+' : '−'}${Math.abs(d)}% no valor` : 'Sem efeito no valor'}</span></p>`; };
const linhaJog = (p, pos, dir, sub, at) => `<button class="jg" ${at}><span class="fo ${nv(p)}">${ovr(p, pos || p.p)}<small>${p.p}</small></span><span><b>${esc(p.n)}</b><small>${sub}</small>${p.en !== undefined ? energia(p) : ''}</span><span class="dir">${dir}</span></button>`;
const time = (id, tam = 22) => `${botao(T(id), tam, '')}<em>${esc(T(id).n)}</em>`;
const zona = (k, i) => k === 'E' ? i < 4 ? 'z2' : '' : k === 'A' ? i < 5 ? 'z1' : i > 15 ? 'z3' : '' : k === 'B' ? i < 2 ? 'z4' : i < 6 ? 'z2' : i > 15 ? 'z3' : '' : k === 'C' ? i < 8 ? 'z2' : i > 19 ? 'z3' : '' : k === 'C2' ? i < 2 ? 'z4' : '' : k === 'D' ? i < 4 ? 'z2' : '' : i < 2 ? 'z1' : '';
const LEG = { A:[['z1','Libertadores'],['z3','Rebaixamento']], B:[['z4','Acesso'],['z2','Playoff'],['z3','Rebaixamento']], C:[['z2','Segunda fase'],['z3','Rebaixamento']], C2:[['z4','Acesso']], D:[['z2','Segunda fase']], L:[['z1','Oitavas']], E:[['z2','Semifinal']], M:[['z1','Quartas']] };
function tabHTML(l, z, parte) {
  const v = parte ? (i => { const a = clamp(i - 2, 0, Math.max(0, l.length - 5)); return l.map((x, n) => [x, n]).slice(a, a + 5); })(l.findIndex(x => x.id === S.eu)) : l.map((x, n) => [x, n]);
  return `<table class="clas"><thead><tr><th class="t">Time</th><th>P</th><th>J</th><th>V</th><th>E</th><th>D</th><th>SG</th></tr></thead><tbody>${v.map(([x, i]) => `<tr class="${x.id === S.eu ? 'eu' : ''}"><td class="t"><span><i class="pos ${zona(z, i)}" style="font-style:normal">${i + 1}</i>${time(x.id)}</span></td><td class="p">${x.p}</td><td>${x.j}</td><td>${x.v}</td><td>${x.e}</td><td>${x.d}</td><td>${x.gp - x.gc}</td></tr>`).join('')}</tbody></table>${parte ? '' : `<div class="leg">${LEG[z].map(([c, n]) => `<span><i class="${c}"></i>${n}</span>`).join('')}</div>`}`;
}
function jogoHTML(k, r, i) {
  const m = S.c[k].r[r][i], [a, b, x, y, p, q] = m, meu = a === S.eu || b === S.eu; let ex = '';
  if (p !== undefined) ex = `pên. ${p} a ${q}`; else if (ehVolta(k, r)) { const v = S.c[k].r[r - 1][i]; if (v[2] !== null) ex = x === null ? `ida ${v[3]} a ${v[2]}` : `soma ${x + v[3]} a ${y + v[2]}`; }
  return `<div class="jogo ${meu ? 'eu' : ''}"><span>${esc(T(a).n)}${botao(T(a), 24, '')}</span><b>${x === null ? 'x' : x + ' - ' + y}${ex ? `<small>${ex}</small>` : ''}</b><span>${botao(T(b), 24, '')}${esc(T(b).n)}</span></div>`;
}
const jogosHTML = (k, r, g = meuGrupo(k)) => { const l = S.c[k].r[r].map((m, i) => [m, i]).filter(([m]) => k !== 'E' || S.c.E.g[g].includes(m[0])); l.sort((a, b) => (b[0][0] === S.eu || b[0][1] === S.eu) - (a[0][0] === S.eu || a[0][1] === S.eu)); return `<div class="jogos larga">${l.map(([, i]) => jogoHTML(k, r, i)).join('')}</div>`; };
const mil = n => n.toLocaleString('pt-BR');
const cara = (h, t = 40) => `<svg class="cara h${HUMOR.findIndex(x => h >= x[0])}" width="${t}" height="${t}" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11"/><path d="M8.500 8.500v1.500M15.500 8.500v1.500M7.500 ${(15.5 - (h - 50) / 40).toFixed(1)}Q12 ${(15.5 + (h - 50) / 10).toFixed(1)} 16.500 ${(15.5 - (h - 50) / 40).toFixed(1)}"/></svg>`;
const nomeGrupo = (k, g) => k === 'E' ? '' : k === 'D' ? `, grupo ${g + 1}` : S.c[k].g ? `, grupo ${'ABCDEFGH'[g]}` : '';
const meuGrupo = k => S.c[k].g ? Math.max(0, S.c[k].g.findIndex(g => g.includes(S.eu))) : 0;
const formaHTML = () => S.res.length ? `<div class="forma" aria-label="Últimos resultados">${S.res.map(r => `<i class="${r}">${r}</i>`).join('')}</div>` : '';

/* ---------- início ---------- */
const selRival = t => `<span class="rival ${t === 'carrasco' ? 'car' : 'fre'}">${t[0].toUpperCase() + t.slice(1)}</span>`;
function telaInicio() {
  const antes = S.dia, j = S.dia < S.cal.length ? ateMeuJogo() : null; if (S.dia !== antes) salva();
  const k = j && 'EM'.includes(j.k) ? j.k : minhaDiv(); let h;
  if (j) { const casa = j.m[0] === S.eu, adv = casa ? j.m[1] : j.m[0], fr = i => i === S.eu ? forcaMeu() : S.f[i];
    let v = ''; if (ehVolta(j.k, j.r)) { const w = S.c[j.k].r[j.r - 1][j.i], a = casa ? w[3] : w[2], b = casa ? w[2] : w[3]; v = a === b ? `Empate por ${a} a ${b} na ida` : `${a > b ? 'Vantagem' : 'Desvantagem'} de ${a} a ${b} da ida`; }
    h = `<section class="prox todo"><div><h2>${casa ? 'Em casa contra' : 'Fora contra'} ${esc(T(adv).n)}</h2><p>${NOMEC[j.k]}, ${nomeRodada(j.k, j.r).toLowerCase()}${v ? '. ' + v : ''}</p><p class="tor">${cara(S.tor.h, 24)}<span>Torcida ${humorN(S.tor.h).toLowerCase()}${ehNeutro(j.k, j.r) ? '. Campo neutro' : casa ? `. Público previsto: ${mil(Math.min(capacidade(), procura(j.k, j.r, adv)))} de ${mil(capacidade())}` : ''}</span></p></div>
    <div class="duelo">${j.m.slice(0, 2).map(i => `<div>${botao(T(i), 120)}<b>${esc(T(i).n)}</b>${i === adv && tipoRival(i) ? selRival(tipoRival(i)) : ''}<small>Força ${Math.round(fr(i))}</small></div>`).join('')}</div><button class="cta" id="joga">Jogar</button></section>`;
  } else { const f = S.dia >= S.cal.length; h = `<section class="prox todo"><h2>${f ? `A temporada ${S.ano} acabou` : 'Seu calendário acabou'}</h2><p>${f ? 'Veja quem subiu, quem caiu e quem levantou taça.' : 'O clube não tem mais jogos este ano. As outras competições seguem até o fim.'}</p><button class="cta" id="fimt">Ver o fim da temporada</button></section>`; }
  const g = meuGrupo(k), c2 = k === 'C' && S.c.C.g2?.findIndex(x => x.includes(S.eu)), l = k === 'C' && c2 >= 0 ? tabelaC2(c2) : tabela(k, g);
  const off = S.prop && S.jog.find(p => p.id === S.prop.id);
  casca(h + `<div class="col">${off ? `<section class="cx1"><h3>Proposta por ${esc(off.n)}</h3><p>${esc(S.prop.c)} oferece <b>${din(S.prop.v)}</b>. O valor de mercado é ${din(valor(off))}.</p><div class="lado"><button class="cta" id="ac">Vender</button><button class="sec" id="rec">Recusar</button></div></section>` : ''}
  <section class="cx1"><div class="cab"><h3>${NOMEC[k]}${k === 'C' ? c2 >= 0 ? ', segunda fase' : '' : nomeGrupo(k, g)}</h3>${formaHTML()}</div>${tabHTML(l, k === 'C' && c2 >= 0 ? 'C2' : k, true)}<button class="sec" id="vt">Ver tabelas</button></section></div>
  <section class="cx1"><h3>Notícias do clube</h3><ul class="avisos">${S.av.slice(0, 8).map(a => `<li>${esc(a)}</li>`).join('')}</ul></section>`, true);
  $('#joga')?.addEventListener('click', () => { Som.liga(); telaPartida(j); });
  $('#fimt')?.addEventListener('click', () => { terminaTemporada(); salva(); telaFinal(); });
  $('#vt').onclick = () => { tab = { k, v: 'tab', g: null, r: null }; vai('tabelas'); };
  $('#ac')?.addEventListener('click', () => { const e = vende(S.prop.id, S.prop.v, S.prop.c); recado(e || 'Venda fechada.'); salva(); vai('inicio', true); });
  $('#rec')?.addEventListener('click', () => { S.prop = null; salva(); vai('inicio', true); });
}

/* ---------- elenco ---------- */
function treinoHTML() {
  const x = OBRAS.ti, n = S.obra.ti;
  return `<section class="cx1" id="ti"><div class="cab"><h3>Treino intensivo</h3><span class="mut">${n} de 3 vagas</span></div><p class="mut">Quem está aqui e não entra em campo evolui como se tivesse jogado, mas cansa a cada jogo. Abaixo de ${EXAUSTO}% de energia, para de evoluir: reveze os jogadores.</p><div class="lista">${x.custo.map((c, i) => {
    if (i < n) { const p = S.jog.find(q => q.id === S.treino[i]); return p ? linhaJog(p, null, 'Trocar', `${POSN[p.p]}, ${p.id0} anos${p.les ? ' <b class="per" style="display:inline">machucado, sem treinar</b>' : S.xi.includes(p.id) ? ' <b class="per" style="display:inline">titular, sem treinar</b>' : p.en < EXAUSTO ? ' <b class="per" style="display:inline">cansado, sem evoluir</b>' : ''} ${selo(p)}`, `data-t="${i}"`) : `<button class="vaga" data-t="${i}">Escolher jogador para a vaga ${i + 1}</button>`; }
    const t = travaTreino(i); return `<div class="trava"><span><b>Vaga ${i + 1}</b><small class="mut">${t || (i > n ? 'Compre antes a vaga anterior' : S.cx < c ? `Faltam ${din(c - S.cx)} no caixa` : 'Disponível')}</small></span>${i === n && !t ? `<button class="sec" id="ct" ${S.cx < c ? 'disabled style="opacity:.5"' : ''}>Comprar por ${din(c)}</button>` : `<b class="num mut">${din(c)}</b>`}</div>`; }).join('')}</div></section>`;
}
function folhaTreino(vaga) {
  const l = S.jog.filter(p => !S.xi.includes(p.id) && !S.treino.includes(p.id) && podeCrescer(p)).sort((a, b) => (a.en < EXAUSTO) - (b.en < EXAUSTO) || margem(b) - margem(a) || nota(b) - nota(a)), atual = S.jog.find(p => p.id === S.treino[vaga]);
  const poe = id => { const e = poeTreino(vaga, id); fechaFolha(); recado(e || (id ? `${S.jog.find(p => p.id === id).n} entrou no treino intensivo.` : 'Vaga liberada.')); salva(); vai('elenco', true); };
  abreFolha(`<h2>${atual ? `Quem treina no lugar de ${esc(atual.n)}?` : 'Quem vai treinar?'}</h2><p class="mut">Só reservas que ainda podem evoluir, começando por quem tem mais a crescer.</p><div class="lista">${l.map(p => linhaJog(p, null, '', `${POSN[p.p]}, ${p.id0} anos${estado(p) ? ' <b class="per" style="display:inline">' + estado(p) + '</b>' : ''} ${selo(p)}`, `data-q="${p.id}"`)).join('') || '<p>Nenhum reserva pode evoluir agora. Jovens da base e do mercado são boas opções.</p>'}</div>${atual ? '<button class="sec" id="lv">Deixar a vaga livre</button>' : ''}<button class="sec" data-x>Cancelar</button>`);
  $('.lista', folhaD).onclick = e => { const b = e.target.closest('[data-q]'); if (b) poe(b.dataset.q); }; $('#lv')?.addEventListener('click', () => poe(null));
}
function telaElenco() {
  completaXI(); const F = FORMA[S.forma], pj = id => S.jog.find(p => p.id === id), fora = S.jog.filter(p => !S.xi.includes(p.id)).sort((a, b) => POS.indexOf(a.p) - POS.indexOf(b.p) || nota(b) - nota(a));
  casca(`<section class="cx1"><div class="cab"><h3>Titulares</h3><span class="num">Força ${Math.round(forcaMeu())}</span></div>
  <div class="opc"><label class="campo"><span>Formação</span><select id="for">${Object.keys(FORMA).map(f => `<option ${f === S.forma ? 'selected' : ''}>${f}</option>`).join('')}</select></label><label class="campo"><span>Postura</span><select id="men">${[[-1, 'Defensiva'], [0, 'Equilibrada'], [1, 'Ofensiva']].map(([v, n]) => `<option value="${v}" ${v === S.ment ? 'selected' : ''}>${n}</option>`).join('')}</select></label></div>
  <div class="campinho">${F.map(([pos, x, y], i) => { const p = pj(S.xi[i]); return `<button data-i="${i}" style="left:${7 + x * 86}%;top:${94 - y * 100}%" aria-label="${esc(p.n)}, ${POSN[pos]}, força ${ovr(p, pos)}, ${NIVEL[nivel(p)].toLowerCase()}, ${FASE_N[fase(p)].toLowerCase()}">${botaoJog(S.clube, p, 50, ovr(p, pos), i)}<i class="icf i-${fase(p)}">${ICF[fase(p)]}</i><span>${esc(p.n.split(' ').pop())}</span></button>`; }).join('')}</div>
  <p class="mut legt">Aro do botão: nível</p>${legNivel()}<p class="mut legt">Ícone: fase</p><div class="leg">${Object.entries(FASE_N).map(([f, n]) => `<span><i class="icf i-${f}">${ICF[f]}</i>${n}</span>`).join('')}</div>
  <div class="lado"><button class="sec" id="auto">Escalar os melhores</button><button class="sec" id="resv">Escalar os reservas</button></div></section>
  <div class="col">${treinoHTML()}<section class="cx1"><div class="cab"><h3>Reservas</h3><span class="mut">${S.jog.length} de ${LIMITE} no elenco</span></div><div class="lista">${fora.map(p => linhaJog(p, null, din(valor(p)), `${POSN[p.p]}, ${p.id0} anos${estado(p) ? ' <b class="per" style="display:inline">' + estado(p) + '</b>' : ''}${S.treino.includes(p.id) ? ' <b class="s-evo" style="display:inline">em treino</b>' : ''} ${selo(p)}`, `data-p="${p.id}"`)).join('')}</div></section></div>`, true);
  $('#ct')?.addEventListener('click', () => { const n = S.obra.ti; confirma(`Comprar a vaga ${n + 1} do treino intensivo?`, `Custa ${din(OBRAS.ti.custo[n])}. A vaga é do clube para sempre, mesmo se ele cair de divisão.`, 'Comprar', () => { recado(constroi('ti') || 'Vaga comprada. Escolha quem vai treinar.'); salva(); vai('elenco', true); }); });
  $('#for').onchange = e => { S.forma = e.target.value; autoXI(); salva(); vai('elenco', true); }; $('#men').onchange = e => { S.ment = +e.target.value; salva(); };
  $('#auto').onclick = () => { autoXI(); salva(); vai('elenco', true); recado('Time escalado.'); };
  $('#resv').onclick = () => { const n = escalaReservas(); salva(); vai('elenco', true); recado(n ? `Reservas escalados. ${n > 1 ? `${n} titulares completam` : '1 titular completa'} o time.` : 'Reservas escalados.'); };
  $('main').onclick = e => { const b = e.target.closest('[data-i]'), c = e.target.closest('[data-p]'); if (b) folhaJog(pj(S.xi[+b.dataset.i]), +b.dataset.i); if (c) folhaJog(pj(c.dataset.p)); const t = e.target.closest('[data-t]'); if (t) folhaTreino(+t.dataset.t); };
}
const LIVRE = { c1: '#8d979e', c2: '#51645a', e: 's', s: '' };
const fichaHTML = (p, t = S.clube) => `<div class="lado" style="justify-content:flex-start">${botaoJog(t, p, 76, ovr(p))}<div><h2>${esc(p.n)}</h2><p class="mut">${POSN[p.p]}, ${p.id0} anos</p><p><b class="tag ${nv(p)}">${NIVEL[nivel(p)]}</b></p></div></div>${p.ex ? '<p class="mut">Talento fora da curva: evolui em dobro e pode passar de 92 de força. Em troca, ganha 2,5 vezes o salário de um jogador da mesma força.</p>' : ''}
  <div>${ATR.map((n, i) => (i === 0) !== (p.p === 'GOL') && i === 0 ? '' : `<div class="atr"><span>${n}</span><div><i style="width:${p.a[i]}%"></i></div><span class="num">${p.a[i]}</span></div>`).join('')}</div>`;
function folhaJog(p, vaga) {
  abreFolha(`${fichaHTML(p)}<div class="fatos"><div><b>${din(valor(p))}</b><span>Valor</span></div><div><b>${din(salario(p))}</b><span>Salário por jogo</span></div><div><b>${Math.round(p.en)}%</b><span>Energia</span></div><div><b>${p.j}</b><span>Jogos</span></div><div><b>${p.g}</b><span>Gols</span></div><div><b>${FASE_N[fase(p)]}</b><span>Fase</span></div></div>${estado(p) ? `<p class="per"><b>Fora: ${estado(p)}</b></p>` : ''}
  ${vaga !== undefined ? '<button class="cta" id="tr">Trocar titular</button>' : apto(p) ? '<button class="cta" id="tr">Colocar no time</button>' : ''}${vaga === undefined && S.obra.ti && podeCrescer(p) ? `<button class="sec" id="pt">${S.treino.includes(p.id) ? 'Tirar do treino intensivo' : 'Pôr no treino intensivo'}</button>` : ''}<button class="sec per" id="vd">Vender por ${din(precoVenda(p))}</button><button class="sec" data-x>Fechar</button>`);
  $('#pt')?.addEventListener('click', () => { const n = S.treino.indexOf(p.id), livre = S.treino.indexOf(null), poe = i => { const e = poeTreino(i, n < 0 ? p.id : null); fechaFolha(); recado(e || `${p.n} ${n < 0 ? 'entrou no' : 'saiu do'} treino intensivo.`); salva(); vai('elenco', true); };
    if (n >= 0) return poe(n); if (livre >= 0) return poe(livre);
    abreFolha(`<h2>${esc(p.n)} treina no lugar de quem?</h2><div class="lista">${S.treino.map((id, i) => linhaJog(S.jog.find(q => q.id === id), null, '', 'Em treino', `data-v="${i}"`)).join('')}</div><button class="sec" data-x>Cancelar</button>`); $('.lista', folhaD).onclick = e => { const b = e.target.closest('[data-v]'); if (b) poe(+b.dataset.v); }; });
  $('#tr')?.addEventListener('click', () => vaga !== undefined ? escolhe(`Quem entra no lugar de ${esc(p.n)}?`, S.jog.filter(q => apto(q) && !S.xi.includes(q.id)), FORMA[S.forma][vaga][0], q => { S.xi[vaga] = q.id; })
    : escolheVaga(p));
  $('#vd').onclick = () => confirma(`Vender ${esc(p.n)}?`, `O clube recebe ${din(precoVenda(p))} agora. Propostas de outros clubes costumam pagar mais.`, 'Vender', () => { const e = vende(p.id); recado(e || 'Venda fechada.'); salva(); vai('elenco', true); });
}
function escolhe(t, l, pos, f) {
  l = l.filter(q => (pos === 'GOL') === (q.p === 'GOL')).sort((a, b) => nota(b, pos) - nota(a, pos));
  abreFolha(`<h2>${t}</h2><p class="mut">A força mostrada é a de cada um como ${POSN[pos].toLowerCase()}.</p><div class="lista">${l.map(q => linhaJog(q, pos, '', POSN[q.p], `data-q="${q.id}"`)).join('') || '<p>Ninguém disponível para essa posição.</p>'}</div><button class="sec" data-x>Cancelar</button>`);
  $('.lista', folhaD).onclick = e => { const b = e.target.closest('[data-q]'); if (!b) return; f(l.find(q => q.id === b.dataset.q)); fechaFolha(); salva(); vai('elenco', true); };
}
function escolheVaga(p) {
  const l = S.xi.map((id, i) => [S.jog.find(q => q.id === id), i, FORMA[S.forma][i][0]]).filter(x => (x[2] === 'GOL') === (p.p === 'GOL')).sort((a, b) => (nota(p, b[2]) - nota(b[0], b[2])) - (nota(p, a[2]) - nota(a[0], a[2])));
  abreFolha(`<h2>${esc(p.n)} entra no lugar de quem?</h2><div class="lista">${l.map(([q, i, pos]) => linhaJog(q, pos, `${ovr(q, pos)} → ${ovr(p, pos)}`, 'Joga de ' + POSN[pos].toLowerCase(), `data-v="${i}"`)).join('')}</div><button class="sec" data-x>Cancelar</button>`);
  $('.lista', folhaD).onclick = e => { const b = e.target.closest('[data-v]'); if (!b) return; S.xi[+b.dataset.v] = p.id; fechaFolha(); salva(); vai('elenco', true); };
}

/* ---------- mercado ---------- */
const conta1 = n => `${n} ${n === 1 ? 'jogo' : 'jogos'}`;
function telaMercado() {
  const craques = S.merc.filter(x => x.p.ex), l = S.merc.filter(x => !x.p.ex).filter(x => !filtro.pos || x.p.p === filtro.pos)  .filter(x => !filtro.fase || fase(x.p) === filtro.fase).filter(x => !filtro.cabe || x.v <= S.cx).sort({ f: (a, b) => nota(b.p) - nota(a.p), v: (a, b) => a.v - b.v, i: (a, b) => a.p.id0 - b.p.id0 }[filtro.ord]);
  const tit = pos => S.xi.map((id, i) => [S.jog.find(p => p.id === id), FORMA[S.forma][i][0]]).filter(x => x[1] === pos).map(x => ovr(x[0], pos)).sort((a, b) => a - b)[0];
  casca(`${craques.map(x => `<section class="craque todo"><button data-m="${x.p.id}">${botaoJog(T(x.t), x.p, 84, ovr(x.p))}<span><small>Extraordinário no mercado</small><b>${esc(x.p.n)}</b><small>${POSN[x.p.p]}, ${x.p.id0} anos, ${esc(T(x.t).n)}</small></span><span class="dir"><b class="num">${din(x.v)}</b><small>${din(salario(x.p))} por jogo</small></span></button><p>${S.fimMeu || S.dia >= S.cal.length ? '' : `Fica no mercado por mais ${conta1(faltaLista() + (x.fica - 1) * LISTA)}.`}</p></section>`).join('')}<section class="cx1 todo"><div class="cab"><h2>Mercado</h2><span class="mut">${S.fimMeu || S.dia >= S.cal.length ? 'A lista muda na virada do ano' : `A lista muda em ${conta1(faltaLista())}`}</span></div><div class="seg" id="fp">${['', ...POS].map(p => `<button data-p="${p}" aria-pressed="${filtro.pos === p}">${p || 'Todos'}</button>`).join('')}</div>
  <div class="opc tres"><label class="campo"><span>Ordem</span><select id="ord">${[['f', 'Força'], ['v', 'Preço'], ['i', 'Idade']].map(([v, n]) => `<option value="${v}" ${filtro.ord === v ? 'selected' : ''}>${n}</option>`).join('')}</select></label><label class="campo"><span>Fase</span><select id="fas"><option value="">Todas</option>${Object.entries(FASE_N).map(([v, n]) => `<option value="${v}" ${filtro.fase === v ? 'selected' : ''}>${n}</option>`).join('')}</select></label><label class="campo"><span>Preço</span><select id="cab"><option value="">Todos</option><option value="1" ${filtro.cabe ? 'selected' : ''}>Posso pagar</option></select></label></div>
  <div class="lista">${l.map(x => { const t = tit(x.p.p), d = t === undefined ? null : ovr(x.p) - t; return linhaJog(x.p, null, `<span class="${x.v > S.cx ? 'per' : ''}">${din(x.v)}</span>${d > 0 ? `<br><span style="color:var(--vd)">+${d} no time</span>` : ''}`, `${x.p.id0} anos, ${x.t === null ? 'sem clube' : esc(T(x.t).n)} ${selo(x.p)}`, `data-m="${x.p.id}"`); }).join('') || '<p>Nenhum jogador com esse filtro.</p>'}</div></section>`);
  $('#fp').onclick = e => { const b = e.target.closest('[data-p]'); if (b) { filtro.pos = b.dataset.p; vai('mercado', true); } }; $('#ord').onchange = e => { filtro.ord = e.target.value; vai('mercado', true); }; $('#fas').onchange = e => { filtro.fase = e.target.value; vai('mercado', true); }; $('#cab').onchange = e => { filtro.cabe = e.target.value; vai('mercado', true); };
  $('main').onclick = e => { const b = e.target.closest('[data-m]'); if (!b) return; const x = S.merc.find(m => m.p.id === b.dataset.m), t = tit(x.p.p), semCaixa = x.v > S.cx;
    abreFolha(`${fichaHTML(x.p, x.t === null ? LIVRE : T(x.t))}${efeito(x.p)}<div class="fatos"><div><b>${din(x.v)}</b><span>Preço</span></div><div><b>${din(salario(x.p))}</b><span>Salário por jogo</span></div><div><b>${t ?? 'sem vaga'}</b><span>${t === undefined ? 'Nessa formação' : 'Seu pior titular'}</span></div></div>${semCaixa ? `<p class="per"><b>Faltam ${din(x.v - S.cx)} no caixa.</b></p>${podePedir() >= x.v - S.cx ? '<button class="sec" id="pe">Pedir empréstimo</button>' : ''}` : ''}<button class="cta" id="cp" ${semCaixa ? 'disabled' : ''}>Contratar</button><button class="sec" data-x>Fechar</button>`);
    $('#pe')?.addEventListener('click', () => folhaEmp(x.v - S.cx, 'mercado'));
    $('#cp').onclick = () => { const e = compra(x.p.id); fechaFolha(); recado(e || `${x.p.n} é do ${S.clube.n}.`); salva(); vai('mercado', true); }; };
}

/* ---------- tabelas ---------- */
const taca = k => `<svg class="taca t-${k}" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 3h10v6a5 5 0 0 1-10 0zM10 14h4v4h-4zM7 18h10v3H7z"/><path class="asa" d="M7 5H3c0 4 2 6 4.500 6M17 5h4c0 4-2 6-4.500 6"/></svg>`;
let soBR = false;
function rankingHTML() {
  const l = prestigio().filter(x => !soBR || brasileiro(x.id)), era = {}; l.filter(x => S.posT[x.id]).sort((a, b) => S.posT[a.id] - S.posT[b.id]).forEach((x, n) => era[x.id] = n + 1); // posição no ano passado dentro do mesmo filtro
  const i = l.findIndex(x => x.id === S.eu), mov = (x, n) => { const a = era[x.id]; return a === undefined || a === n ? '' : a > n ? `<small class="mv s-prom">↑${a - n}</small>` : `<small class="mv s-dec">↓${n - a}</small>`; };
  const lin = (x, n) => `<li class="${x.id === S.eu ? 'eu' : ''}"><i class="pos">${n}</i>${botao(T(x.id), 38, '')}<div><b>${esc(T(x.id).n)}</b> ${mov(x, n)}<p class="pres"><span>Taças <b>${x.t}</b></span><span>Competitividade <b>${x.c}</b></span></p>${x.t ? `<p>${x.l.map((q, c) => q ? `<span title="${NOMEC[TACAS[c]]}">${taca(TACAS[c])}${{ L: 'Lib.', M: 'Mundial', K: 'Copa', E: 'Estadual' }[TACAS[c]] || TACAS[c]} ${q > 1 ? '× ' + q : ''}</span>` : '').join('')}${(S.tx[x.id] || []).map((q, c) => q ? `<span>${taca('AKL'[c])}${['Liga', 'Copa nac.', 'Continental'][c]} ${q > 1 ? '× ' + q : ''}</span>` : '').join('')}</p>` : ''}</div><strong class="num">${x.p}<small>pts</small></strong></li>`;
  const anos = S.hist.slice(0, 15);
  return `<h2>Ranking de prestígio</h2><div class="seg" id="br">${[['', 'Todos'], ['1', 'Brasileiros']].map(([v, n]) => `<button data-b="${v}" aria-pressed="${soBR === !!v}">${n}</button>`).join('')}</div><p class="mut">Prestígio é a soma das taças com a competitividade. A competitividade muda no fim da temporada: guarda ${GUARDA * 100}% do que o clube tinha e soma a campanha do ano. Ficar na Série A e ir longe nas copas é o que mais rende.</p>
  <details><summary>Quanto vale cada coisa</summary><div class="linhas"><p><span>Taças</span><b>${TACAS.map(k => `${k === 'E' ? 'Estadual' : NOMEC[k]} ${PESO_T[k]}`).join('<br>')}</b></p><p><span>Campanha na divisão</span><b>Série A 30 a 59<br>Série B 14 a 24<br>Série C 7 a 12<br>Série D 1 a 7</b></p><p><span>Campanha nas copas</span><b>Libertadores 12 a 50<br>Mundial 12 a 42<br>Copa do Brasil 1 a 26<br>Estadual até 4</b></p></div><p class="mut">Os clubes do exterior ganham todo ano taças fictícias, sorteadas conforme a força. Nas ligas mais fortes da Europa, a liga vale ${PESO_T.A} e a copa nacional ${PESO_T.K}, como a Série A e a Copa do Brasil. Na Argentina, na Holanda e em Portugal, 30 e 25; nos outros países, 15 e 10. A Copa da Europa vale ${PESO_T.L}, como a Libertadores, e as dos outros continentes, 25. A competitividade deles é estimada pela força. As taças contam a partir de 2027.</p></details>
  <ol class="rank">${l.slice(0, 40).map((x, n) => lin(x, n + 1)).join('')}${i >= 40 ? lin(l[i], i + 1) : ''}</ol><p class="mut">Os 40 primeiros de ${l.length} clubes${i >= 40 ? ' e o seu' : ''}.</p>
  ${S.fora.length && !soBR ? `<details><summary>Campeões no exterior em ${S.ano - 1}</summary><div class="linhas">${S.fora.map(([n, id]) => `<p class="adv">${botao(T(id), 26, '')}<span>${n}</span><b>${esc(T(id).n)}</b></p>`).join('')}</div><p class="mut">Não aparecem as taças vencidas por clubes que não estão no jogo.</p></details>` : ''}
  ${anos.length ? `<h3>Campeões por ano</h3><div class="linhas">${anos.map(x => `<div class="ano"><b>${x.ano}</b><ul>${TACAS.filter(k => x.camp[k]).map(k => `<li>${taca(k)}<span>${NOMEC[k]}</span><b>${esc(x.camp[k])}</b></li>`).join('')}</ul></div>`).join('')}</div>` : ''}`;
}
const COMPS = ['E', 'A', 'B', 'C', 'D', 'K', 'L', 'M', 'T'], ESPERA = { E: 'Os estaduais começam na próxima temporada.', K: 'O sorteio sai quando os estaduais terminam. Séries A, B e C têm vaga garantida; as outras 64 vão para os campeões, os vices e os melhores dos estaduais.', M: 'Os 16 clubes são definidos depois da final da Libertadores: campeão, vice e 14 tradicionais do exterior.' };
function telaTabelas() {
  const k = tab.k ??= minhaDiv(), muda = x => { tab = { k: x, v: 'tab', g: null, r: null }; vai('tabelas', true); };
  const abasT = `<div class="seg todo" id="tk">${COMPS.map(x => `<button data-k="${x}" aria-pressed="${x === k}">${x === 'E' ? 'Estaduais' : x === 'T' ? 'Prestígio' : NOMEC[x]}</button>`).join('')}</div>`;
  const pronto = () => { const t = $('#tk'), b = $('[aria-pressed=true]', t); t.scrollLeft = b.offsetLeft - t.offsetLeft - (t.clientWidth - b.offsetWidth) / 2; };
  if (k === 'T' || !S.c[k].r.length) { casca(`${abasT}<section class="cx1 todo">${k === 'T' ? rankingHTML() : `<h2>${k === 'E' ? 'Estaduais' : NOMEC[k]}</h2><p>${k === 'K' && !S.c.E.r.length ? 'A Copa do Brasil começa na próxima temporada.' : k === 'M' && S.c.L.camp !== undefined ? 'O Mundial começa na próxima temporada.' : ESPERA[k]}</p>`}</section>`); pronto(); $('#tk').onclick = e => { const b = e.target.closest('[data-k]'); if (b) muda(b.dataset.k); }; $('#br')?.addEventListener('click', e => { const b = e.target.closest('[data-b]'); if (b) { soBR = !!b.dataset.b; vai('tabelas', true); } }); return; }
  const c = S.c[k], ng = c.g?.length, g = tab.g ??= meuGrupo(k), vs = [['tab', 'Classificação'], ['jogos', 'Jogos'], ['art', 'Artilharia']].filter(x => k !== 'K' || x[0] !== 'tab'), v = k === 'K' && tab.v === 'tab' ? 'jogos' : tab.v;
  let ult = -1; c.r.forEach((r, i) => { if (r[0][2] !== null) ult = i; }); const r = tab.r ??= Math.max(0, ult); let h;
  const estado = k === 'E' ? `<label class="campo"><span>Estado</span><select id="uf">${c.uf.map((u, i) => [NOMEUF[u], i]).sort((a, b) => a[0].localeCompare(b[0])).map(([n, i]) => `<option value="${i}" ${i === g ? 'selected' : ''}>${n}</option>`).join('')}</select></label>${c.camps ? `<p class="lado campeao">${taca('E')}<span>Campeão ${NOMEE[c.uf[g]].toLowerCase()}: <b>${esc(T(c.camps[c.uf[g]]).n)}</b></span></p>` : ''}` : '';
  if (v === 'tab') h = `${c.g2 ? `<h3>Segunda fase</h3>${[0, 1].map(i => `<h3 class="mut">Grupo ${'AB'[i]}</h3>${tabHTML(tabelaC2(i), 'C2')}`).join('')}<h3>Primeira fase</h3>` : ''}${ng && k !== 'E' ? `<div class="passa"><button data-g="-1" aria-label="Grupo anterior">‹</button><h3>Grupo ${k === 'D' ? g + 1 : 'ABCDEFGH'[g]}</h3><button data-g="1" aria-label="Próximo grupo">›</button></div>` : ''}${tabHTML(tabela(k, g), k)}`;
  else if (v === 'jogos') h = `<div class="passa"><button data-r="-1" aria-label="Rodada anterior" ${r ? '' : 'disabled'}>‹</button><h3>${nomeRodada(k, r)}</h3><button data-r="1" aria-label="Próxima rodada" ${r < c.r.length - 1 ? '' : 'disabled'}>›</button></div>${jogosHTML(k, r, g)}`;
  else { const l = Object.values(c.art).filter(x => k !== 'E' || c.g[g].includes(x[1])).sort((a, b) => b[2] - a[2]).slice(0, 20), segue = 'ALKM'.includes(k) || k === minhaDiv() || (k === 'E' && c.uf[g] === S.clube.uf); h = segue ? l.length ? `<table><thead><tr><th class="t">Jogador</th><th>Gols</th></tr></thead><tbody>${l.map(([n, id, q], i) => `<tr class="${id === S.eu ? 'eu' : ''}"><td class="t"><span><i class="pos" style="font-style:normal">${i + 1}</i>${botao(T(id), 22, '')}<em>${esc(n)} <span class="mut">${esc(T(id).n)}</span></em></span></td><td class="p">${q}</td></tr>`).join('')}</tbody></table>` : '<p>Ninguém marcou ainda.</p>' : '<p>A artilharia é acompanhada na sua divisão, no seu estadual, na Série A e nas copas.</p>'; }
  casca(`${abasT}<section class="cx1 todo">${estado}<div class="seg" id="tv">${vs.map(([x, n]) => `<button data-v="${x}" aria-pressed="${v === x}">${n}</button>`).join('')}</div>${h}</section>`); pronto();
  $('#uf')?.addEventListener('change', e => { tab.g = +e.target.value; vai('tabelas', true); });
  $('main').onclick = e => { const b = e.target.closest('button'); if (!b) return; const d = b.dataset; if (d.k) return muda(d.k); if (d.v) tab.v = d.v; else if (d.g) tab.g = (g + +d.g + ng) % ng; else if (d.r) tab.r = clamp(r + +d.r, 0, c.r.length - 1); else return; vai('tabelas', true); };
}

/* ---------- empréstimos ---------- */
function empHTML() {
  const d = divida(), pode = podePedir();
  return `<section class="cx1"><div class="cab"><h3>Empréstimos</h3><span class="mut">Prestígio ${meuPrestigio()}</span></div><div class="fatos"><div><b>${din(limiteEmp())}</b><span>Limite</span></div><div><b>${din(d)}</b><span>Dívida</span></div><div><b>${din(parcelas())}</b><span>Parcelas por jogo</span></div></div>
    ${S.emp.length ? `<div class="linhas">${S.emp.map((x, i) => `<p class="emp"><span>${din(x.p)} por jogo<small class="mut copas">${x.n === 1 ? 'Falta 1 jogo' : `Faltam ${x.n} jogos`}</small></span><button class="sec" data-q="${i}" ${S.cx < resta(x) ? 'disabled style="opacity:.5"' : ''}>Quitar por ${din(resta(x))}</button></p>`).join('')}</div>` : ''}
    <button class="sec" id="pemp" ${pode ? '' : 'disabled style="opacity:.5"'}>${pode ? 'Pedir empréstimo' : 'Limite todo usado'}</button><p class="mut">O limite cresce com o prestígio do clube.</p></section>`;
}
function folhaEmp(quer = 0, volta = 'clube') {
  const max = podePedir(), N = 20, val = i => i >= N ? max : redondo(max * i / N) || max; let i = quer ? Math.min(N, Math.max(1, Math.ceil(quer / max * N))) : 10, z = 1; while (quer && i < N && val(i) < quer) i++;
  abreFolha(`<h2>Pedir empréstimo</h2><label class="campo"><span>Valor</span><input type="range" id="ev" min="1" max="${N}" value="${i}"></label><div class="heroi"><b id="et"></b></div><fieldset><legend>Prazo</legend><div class="seg prazo">${PRAZOS.map(([n, j], k) => `<button type="button" data-z="${k}">${n} jogos<small>juros de ${Math.round(j * 100)}%</small></button>`).join('')}</div></fieldset>
    <div class="linhas" id="er"></div><p class="mut">As parcelas saem do caixa a cada jogo do clube. Se o caixa virar o ano no vermelho, a diretoria vende jogadores.</p><button class="cta" id="ep">Pegar empréstimo</button><button class="sec" data-x>Cancelar</button>`);
  const pinta = () => { const v = val(i), p = parcela(v, z), k = econ(minhaDiv()); $('#et').textContent = din(v); $('#ev').setAttribute('aria-valuetext', din(v)); folhaD.querySelectorAll('[data-z]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.z === z));
    const sobra = k.tv - folha() - parcelas() - p; $('#er').innerHTML = `<p><span>Parcela por jogo</span><b>${din(p)}</b></p><p><span>Total a pagar</span><b>${din(p * PRAZOS[z][0])}</b></p><p><span>Cota de TV menos folha e parcelas<small class="mut copas">por jogo na ${NOMEC[minhaDiv()]}, sem bilheteria nem prêmios</small></span><b class="${sobra < 0 ? 'per' : ''}">${din(sobra)}</b></p>`; };
  $('#ev').oninput = e => { i = +e.target.value; pinta(); }; $('.prazo').onclick = e => { const b = e.target.closest('[data-z]'); if (b) { z = +b.dataset.z; pinta(); } };
  $('#ep').onclick = () => { const v = val(i), e = pedeEmp(v, z); fechaFolha(); recado(e || `${din(v)} entraram no caixa.`); salva(); vai(volta, true); }; pinta();
}

/* ---------- clube ---------- */
const jogosDe = n => `${n.toLocaleString('pt-BR')} ${n === 1 ? 'jogo' : 'jogos'}`;
function estatHTML() {
  const e = S.est, k = Object.entries(e.k), t = [0, 1, 2, 3, 4, 5].map(i => k.reduce((s, x) => s + x[1][i], 0)), pc = (a, b) => b ? Math.round(a / b * 100) + '%' : '-', r = prestigio(), eu = r.findIndex(x => x.id === S.eu), meu = r[eu].l;
  const pl = Object.entries(e.art).map(([i, x]) => ({ n: x[0], g: x[1], j: x[2], aqui: S.jog.some(p => p.id === i) }));
  const top = (c, un) => { const l = pl.filter(p => p[c]).sort((a, b) => b[c] - a[c] || (c === 'g' ? a.j - b.j : b.g - a.g)).slice(0, 5), m = l[0]?.[c]; return l.length ? `<div class="barras">${l.map(p => `<div><span>${esc(p.n)}${p.aqui ? '' : ' <small class="mut">saiu</small>'}</span><b class="num">${p[c]} <small class="mut">${c === 'g' ? 'em ' + jogosDe(p.j) : p.j === 1 ? 'jogo' : 'jogos'}</small></b><i><u style="width:${p[c] / m * 100}%"></u></i></div>`).join('')}</div>` : `<p>${un}</p>`; };
  const placar = x => `${x[0]} a ${x[1]} <small class="mut">${esc(T(x[2]).n)}, ${x[3]}</small>`, rec = [['Maior vitória', e.gol && placar(e.gol)], ['Pior derrota', e.pior && placar(e.pior)], ['Vitórias seguidas', e.mVit || null], ['Jogos sem perder', e.mInv || null], ['Maior público', e.pub && `${e.pub[0].toLocaleString('pt-BR')} <small class="mut">${esc(T(e.pub[1]).n)}, ${e.pub[2]}</small>`], ['Contratação mais cara', e.comp && `${din(e.comp[1])} <small class="mut">${esc(e.comp[0])}</small>`], ['Maior venda', e.vend && `${din(e.vend[1])} <small class="mut">${esc(e.vend[0])}</small>`], ['Acessos', S.hist.filter(x => x.sobe).length || null]].filter(x => x[1]);
  const ved = [['V', 'Vitórias', t[1]], ['E', 'Empates', t[2]], ['D', 'Derrotas', t[3]]];
  const riv = rivais(), lista = (t, l, vazio) => `<section class="cx1"><h3>${t}</h3>${l.length ? `<div class="linhas">${l.map(({ id, x }) => `<p class="adv">${botao(T(id), 30, '')}<span>${esc(T(id).n)}</span><b>${x[0]}V ${x[1]}E ${x[2]}D</b></p>`).join('')}</div>` : `<p class="mut">${vazio}</p>`}</section>`;
  return `<section class="cx1 todo"><div class="cab"><h3>História do clube</h3><span class="mut">${S.hist.length ? `${S.hist.length} ${S.hist.length === 1 ? 'temporada' : 'temporadas'}` : ''}</span></div>${S.hist.length ? '<button class="cta" id="vh">Ver a história em gráfico</button>' : '<p>O gráfico aparece quando a primeira temporada terminar.</p>'}</section>
  <div class="col"><section class="cx1"><div class="cab"><h3>Desempenho</h3><span class="mut">${jogosDe(t[0])}</span></div>${e.desde > 2027 ? `<p class="mut">Números contados desde ${e.desde}. As taças valem desde a fundação.</p>` : ''}
    ${t[0] ? `<div class="heroi"><b>${pc(t[1], t[0])}</b><span>de vitórias</span></div><div class="ved" role="img" aria-label="${ved.map(x => `${x[1]}: ${x[2]}`).join(', ')}">${ved.filter(x => x[2]).map(x => `<i class="${x[0]}" style="flex:${x[2]}"></i>`).join('')}</div><div class="leg">${ved.map(x => `<span><i class="${x[0]}"></i>${x[1]} <b>${x[2]}</b></span>`).join('')}</div>
    <div class="fatos"><div><b>${pc(t[1] * 3 + t[2], t[0] * 3)}</b><span>Pontos ganhos</span></div><div><b>${pc(e.casa[1], e.casa[0])}</b><span>Vitórias em casa</span></div><div><b>${pc(e.fora[1], e.fora[0])}</b><span>Vitórias fora</span></div><div><b>${t[4]}</b><span>Gols marcados</span></div><div><b>${t[5]}</b><span>Gols sofridos</span></div><div><b>${(t[4] / t[0]).toLocaleString('pt-BR', { maximumFractionDigits: 1 })}</b><span>Gols por jogo</span></div></div>
    <table class="porc"><thead><tr><th class="t">Competição</th><th>J</th><th>V</th><th>E</th><th>D</th><th>% vit.</th></tr></thead><tbody>${TACAS.filter(c => e.k[c]).map(c => { const x = e.k[c]; return `<tr><td class="t">${NOMEC[c]}</td><td>${x[0]}</td><td>${x[1]}</td><td>${x[2]}</td><td>${x[3]}</td><td class="p">${pc(x[1], x[0])}</td></tr>`; }).join('')}</tbody></table>` : '<p>Jogue a primeira partida para ver os números do clube.</p>'}</section>
    <section class="cx1"><h3>Maiores artilheiros</h3>${top('g', 'Ninguém marcou pelo clube ainda.')}</section></div>
  <div class="col"><section class="cx1"><div class="cab"><h3>Sala de troféus</h3><span class="mut">${r[eu].t} pontos em taças</span></div><div class="sala">${TACAS.map((c, i) => `<div class="${meu[i] ? '' : 'sem'}">${taca(c)}<b class="num">${meu[i]}</b><span>${NOMEC[c]}</span></div>`).join('')}</div></section>
    <section class="cx1"><div class="cab"><h3>Prestígio</h3><span class="mut">${eu + 1}º no mundo, ${r.filter(x => brasileiro(x.id)).findIndex(x => x.id === S.eu) + 1}º no Brasil</span></div><div class="fatos"><div><b>${r[eu].p}</b><span>Prestígio</span></div><div><b>${r[eu].t}</b><span>Taças</span></div><div><b>${r[eu].c}</b><span>Competitividade</span></div></div><button class="sec" id="vr">Ver ranking de prestígio</button></section>
    ${lista('Carrascos', riv.car, 'Ninguém ainda. Entra quem vencer o clube duas vezes ou mais e tiver vantagem no confronto. Times mais fortes têm preferência.')}${lista('Fregueses', riv.fre, 'Ninguém ainda. Entra quem perder para o clube duas vezes ou mais e estiver em desvantagem no confronto. Times mais fortes têm preferência.')}
    <section class="cx1"><h3>Quem mais jogou</h3>${top('j', 'Ninguém jogou pelo clube ainda.')}</section>
    <section class="cx1"><h3>Recordes</h3><div class="linhas">${rec.map(([n, v]) => `<p><span>${n}</span><b>${v}</b></p>`).join('') || '<p>Os recordes aparecem depois dos primeiros jogos.</p>'}</div></section></div>`;
}
// Gráfico da história: uma faixa por divisão, um ponto por temporada, e embaixo as taças de cada ano
const tacasDoAno = x => [x.fim === 'Campeão' ? x.k : '', ...['E', 'K', 'L', 'M'].filter(k => x.copas ? x.copas.some(q => q[0] === NOMEC[k] && q[1] === 'Campeão') : k === 'L' && x.lib)].filter(Boolean);
function alturaHist(x) { // 0 é o topo da faixa da divisão e 1 o fundo
  const p = x.fim === 'Campeão' ? 1 : x.fim === 'Vice-campeão' ? 2 : parseInt(x.fim); if (x.k !== 'D') return ((p || 10) - 1) / (x.k === 'C' ? 23 : 19);
  return { Campeão: 0, 'Vice-campeão': .08, Semifinal: .18, Quartas: .32, Oitavas: .46, '16 avos': .6, 'Segunda fase': .74 }[x.fim] ?? .8 + .04 * (p || 4);
}
function folhaHist() {
  const l = [...S.hist].reverse(), n = l.length, B = 60, PAD = 9, TOPO = 4, tacas = l.map(tacasDoAno), faixaT = Math.max(1, ...tacas.map(t => t.length)) * 22 + 8, ANO = TOPO + B * 4, H = ANO + 24 + faixaT, calmo = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const ganhas = TACAS.filter(k => tacas.some(t => t.includes(k)));
  abreFolha(`<h2>A história do ${esc(S.clube.n)}</h2><div class="hcap" id="hc"></div><div class="hist"><div class="hdiv" style="padding-top:${TOPO}px" aria-hidden="true">${DIVS.map(k => `<b style="height:${B}px">${k}</b>`).join('')}<b style="height:24px"></b><b style="height:${faixaT}px">${taca('A')}</b></div><div class="hrol" id="hr" tabindex="0"></div></div>
    ${ganhas.length ? `<div class="leg">${ganhas.map(k => `<span>${taca(k)}${NOMEC[k]} <b data-c="${k}"></b></span>`).join('')}</div>` : '<p class="mut">As taças vão aparecer embaixo do ano em que forem ganhas.</p>'}
    ${n > 1 ? '<div class="hctl"><button class="sec" id="hp"></button><input type="range" id="hs" min="0" step="1" aria-label="Temporada"></div>' : ''}<button class="sec" data-x>Fechar</button>`);
  const rol = $('#hr'), W = rol.clientWidth, passo = Math.max(48, (W - 56) / Math.max(1, n - 1)), larg = Math.max(W, passo * (n - 1) + 56), X = i => n === 1 ? W / 2 : 28 + i * passo, Y = i => TOPO + DIVS.indexOf(l[i].k) * B + PAD + clamp(alturaHist(l[i]), 0, 1) * (B - PAD * 2);
  rol.innerHTML = `<svg width="${larg}" height="${H}" viewBox="0 0 ${larg} ${H}" role="img" aria-label="${esc(l.map((x, i) => `${x.ano}: ${NOMEC[x.k]}, ${x.fim}${tacas[i].length ? ', taças: ' + tacas[i].map(k => NOMEC[k]).join(', ') : ''}`).join('. '))}">${DIVS.map((k, i) => `<rect class="hf${i % 2}" y="${TOPO + i * B}" width="${larg}" height="${B}"/>`).join('')}
    ${l.slice(1).map((x, i) => { const s = DIVS.indexOf(x.k) - DIVS.indexOf(l[i].k); return `<path class="hl ${s < 0 ? 'sobe' : s > 0 ? 'cai' : ''}" data-l="${i}" pathLength="1" d="M${X(i)} ${Y(i)}L${X(i + 1)} ${Y(i + 1)}"/>`; }).join('')}
    ${l.map((x, i) => `<g data-h="${i}"><rect x="${X(i) - passo / 2}" width="${passo}" height="${H}" fill="transparent"/><text x="${X(i)}" y="${ANO + 17}">${x.ano}</text><g class="hp"><circle cx="${X(i)}" cy="${Y(i)}" r="5.500"/>${tacas[i].map((k, q) => `<g transform="translate(${X(i) - 10} ${ANO + 26 + q * 22}) scale(.83)"><g class="taca t-${k}">${taca(k).replace(/^<svg[^>]*>|<\/svg>$/g, '')}</g></g>`).join('')}</g></g>`).join('')}
    <g id="hb">${botao(S.clube, 32, '')}</g></svg>`;
  const linhas = [...rol.querySelectorAll('[data-l]')], pontos = [...rol.querySelectorAll('.hp')], cab = $('#hb'), hp = $('#hp'), hs = $('#hs'); let t = 0, anda = false, vi = -1, ts = 0, raf = 0;
  const desenha = segue => {
    const i = Math.min(n - 1, Math.floor(t + 1e-6)), f = i < n - 1 ? clamp((t - i - .4) / .6, 0, 1) : 0, x = f ? X(i) + (X(i + 1) - X(i)) * f : X(i), y = f ? Y(i) + (Y(i + 1) - Y(i)) * f : Y(i); // para no ano e depois anda até o próximo
    linhas.forEach((e, q) => e.style.strokeDashoffset = q < i ? 0 : q === i ? 1 - f : 1); pontos.forEach((e, q) => e.classList.toggle('on', q <= i)); cab.setAttribute('transform', `translate(${x - 16} ${y - 16})`); if (segue) rol.scrollLeft = x - W * .6;
    if (i === vi) return; vi = i; const h = l[i]; if (hs) { hs.value = i; hs.setAttribute('aria-valuetext', `${h.ano}, ${NOMEC[h.k]}`); }
    folhaD.querySelectorAll('[data-c]').forEach(e => e.textContent = tacas.slice(0, i + 1).filter(t => t.includes(e.dataset.c)).length); // a conta anda junto com os anos
    $('#hc').innerHTML = `<b>${+h.ano}</b><div><strong>${NOMEC[h.k]}: ${esc(String(h.fim).toLowerCase())}</strong> ${h.sobe ? '<span class="s-evo">↑ Subiu</span>' : h.cai ? '<span class="per">↓ Caiu</span>' : ''}<p>${tacas[i].map(k => `<span>${taca(k)}${NOMEC[k]}</span>`).join('') || '<span class="mut">Sem taças neste ano</span>'}</p></div>`;
  };
  const rotulo = () => { if (!hp) return; const f = t >= n - 1, q = anda ? 'pausa' : 'segue'; hp.innerHTML = icp(q); rot(hp, anda ? 'Pausar' : f ? 'Ver de novo' : 'Continuar'); };
  const DUR = clamp(26000 / n, 550, 1300), quadro = z => { if (!anda || !cab.isConnected || !folhaD.open) return; t = Math.min(n - 1, t + Math.min(60, z - (ts || z)) / DUR); ts = z; desenha(true); if (t >= n - 1) { anda = false; rotulo(); return; } raf = requestAnimationFrame(quadro); };
  const toca = () => { cancelAnimationFrame(raf); ts = 0; anda = true; rotulo(); raf = requestAnimationFrame(quadro); }, vaiA = i => { anda = false; t = i; desenha(false); rotulo(); };
  if (hs) { hs.max = n - 1; hs.oninput = () => { vaiA(+hs.value); rol.scrollLeft = X(t) - W * .6; }; hp.onclick = () => { if (anda) { anda = false; rotulo(); } else { if (t >= n - 1) t = 0; toca(); } }; }
  rol.onclick = e => { const g = e.target.closest('[data-h]'); if (g) vaiA(+g.dataset.h); };
  if (calmo || n === 1) { t = n - 1; desenha(true); rotulo(); } else { desenha(true); toca(); }
}
function torcidaHTML() {
  const t = S.tor, n = S.obra.est, x = OBRAS.est, c = x.custo[n], cap = capacidade(), a = t.ano, pr = Math.round(t.n * .2 * fatorHumor(t.h)), trava = c ? travaEst(n + 1) : '', ef = Math.round((fatorHumor(t.h) - 1) * 100);
  return `<div class="col"><section class="cx1"><h3>Humor da torcida</h3><div class="humor">${cara(t.h, 64)}<div><b>${humorN(t.h)}</b><span class="mut">${ef ? `${ef > 0 ? '+' : '−'}${Math.abs(ef)}% de público` : 'Público normal'}</span></div></div>
    <div class="termo" role="img" aria-label="Humor ${Math.round(t.h)} de 100"><i style="left:${t.h}%"></i></div>
    <div class="fatos"><div><b>${mil(t.n)}</b><span>Torcedores</span></div><div><b>${mil(pr)}</b><span>Querem ir a um jogo comum</span></div><div><b>${a[2] ? Math.round(a[1] / a[2] * 100) + '%' : '-'}</b><span>Ocupação em ${S.ano}</span></div></div>
    <p class="mut">A torcida compara o placar com a força do adversário: empatar com um favorito anima, perder para um azarão irrita. Vencer um carrasco alegra ainda mais, e perder para um freguês irrita ainda mais.</p></section>
    <section class="cx1"><h3>O que mexeu com ela</h3><div class="linhas">${t.log.map(([x, d]) => `<p><span>${esc(x)}</span><b class="${d < 0 ? 'per' : 's-evo'}">${d > 0 ? '+' : d < 0 ? '−' : ''}${Math.abs(d)}</b></p>`).join('') || '<p>As reações aparecem depois do primeiro jogo.</p>'}</div></section></div>
  <div class="col"><section class="cx1"><div class="cab"><h3>Estádio</h3><span class="mut">Nível ${n + 1} de ${x.cap.length}</span></div><div class="heroi"><b>${mil(cap)}</b><span>lugares</span></div>
    ${c ? `<p>${pr >= cap ? 'Há mais gente querendo ir do que lugares. Vale ampliar.' : `Num jogo comum sobram uns ${mil(Math.max(10, Math.round((cap - pr) / 10) * 10))} lugares. Ampliar agora só rende se o humor ou a torcida crescerem.`}</p><button class="cta" data-o="est" ${trava || S.cx < c ? 'disabled' : ''}>Ampliar por ${din(c)}</button>${trava ? `<p class="per"><b>${trava}.</b></p>` : S.cx < c ? `<p class="mut">Faltam ${din(c - S.cx)} no caixa.</p>` : ''}` : '<p>É o maior estádio possível.</p>'}
    <ol class="niveis">${x.cap.map((q, i) => `<li class="${i < n ? 'foi' : i === n ? 'on' : ''}"><i>${i <= n ? '✓' : i + 1}</i><span><b>${x.nome[i]}</b><small class="mut">${i <= n ? i === n ? 'O seu hoje' : 'Construído' : i === 7 ? 'Série A e Libertadores do ano ou título da Série A' : x.req[i] === 'D' ? 'Qualquer divisão' : `${NOMEC[x.req[i]]}${x.req[i] === 'A' ? '' : ' ou acima'}`}</small></span><b class="num">${mil(q)}${i > n ? `<small class="mut">${din(x.custo[i - 1])}</small>` : ''}</b></li>`).join('')}</ol></section></div>`;
}
function telaClube() {
  const abasC = `<div class="seg todo" id="sc">${[['geral', 'Geral'], ['tor', 'Torcida'], ['est', 'Estatísticas']].map(([v, n]) => `<button data-u="${v}" aria-pressed="${sub === v}">${n}</button>`).join('')}</div>`, liga = () => { $('#sc').onclick = e => { const b = e.target.closest('[data-u]'); if (b) { sub = b.dataset.u; vai('clube'); } }; };
  if (sub === 'est') { casca(abasC + estatHTML(), true); liga(); $('#vh')?.addEventListener('click', folhaHist); $('#vr').onclick = () => { tab = { k: 'T', v: 'tab', g: null, r: null }; vai('tabelas'); }; return; }
  const obras = () => $('main').addEventListener('click', e => { const b = e.target.closest('[data-o]'); if (b) { const er = constroi(b.dataset.o); recado(er || 'Obra concluída.'); salva(); vai('clube', true); } });
  if (sub === 'tor') { casca(abasC + torcidaHTML(), true); liga(); obras(); return; }
  const o = q => { const x = OBRAS[q], n = S.obra[q], c = x.custo[n], ds = q === 'ct' ? 'Jogadores evoluem mais e se recuperam antes' : 'Jovens melhores sobem todo ano';
    return `<div class="obra"><div class="cab"><b>${x.n}</b><span class="mut">Nível ${n + 1} de ${x.custo.length + 1}</span></div><div class="nivel">${Array.from({ length: x.custo.length + 1 }, (_, i) => `<i class="${i <= n ? 'on' : ''}"></i>`).join('')}</div><p class="mut">${ds}.</p>${c ? `<button class="sec" data-o="${q}" ${S.cx < c ? 'disabled style="opacity:.5"' : ''}>Ampliar por ${din(c)}</button>` : ''}</div>`; };
  casca(`${abasC}<div class="col"><section class="cx1"><h3>Estrutura</h3><div>${['ct', 'base'].map(o).join('')}</div><button class="sec" id="vest">Estádio: ${mil(capacidade())} lugares</button><button class="sec" id="vti">Treino intensivo: ${S.obra.ti} de 3 vagas</button></section>${empHTML()}</div>
  <div class="col"><section class="cx1"><h3>Contas de ${S.ano}</h3><div class="linhas">${S.ext.map(([t, v]) => `<p><span>${t}</span><b class="${v < 0 ? 'per' : ''}">${din(v)}</b></p>`).join('') || '<p>Nada entrou nem saiu ainda.</p>'}${S.ext.length ? (b => `<p class="balanco"><span>Balanço até agora</span><b class="${b < 0 ? 'per' : 's-evo'}">${b > 0 ? '+' : ''}${din(b)}</b></p>`)(S.ext.reduce((s, x) => s + x[1], 0)) : ''}<p><span>Folha por jogo<small class="mut copas">40% no estadual e na Copa do Brasil</small></span><b>${din(folha())}</b></p></div></section>
  <section class="cx1"><h3>História</h3><div class="linhas">${S.hist.map(x => `<p><span>${x.ano}, ${NOMEC[x.k]}${!x.copas && x.lib ? ' e campeão da Libertadores' : ''}${x.copas ? `<small class="mut copas">${x.copas.map(q => q.join(': ')).join('; ')}</small>` : ''}</span><b>${x.fim}${x.sobe ? ', subiu' : x.cai ? ', caiu' : ''}</b></p>`).join('') || '<p>A primeira temporada está em andamento.</p>'}</div></section></div>`, true);
  liga();
  $('#pemp').onclick = () => folhaEmp(); app.querySelectorAll('[data-q]').forEach(b => b.onclick = () => { const x = S.emp[+b.dataset.q]; confirma('Quitar o empréstimo?', `Saem ${din(resta(x))} do caixa agora, sem os juros das parcelas que faltam.`, 'Quitar', () => { recado(quitaEmp(+b.dataset.q) || 'Empréstimo quitado.'); salva(); vai('clube', true); }); });
  obras(); $('#vti').onclick = () => { vai('elenco'); $('#ti').scrollIntoView({ block: 'center' }); }; $('#vest').onclick = () => { sub = 'tor'; vai('clube'); };
}

/* ---------- configurações e save em texto ---------- */
// O save vira "BDB2" + base32 do JSON compactado + ";". Base32 não distingue maiúsculas de minúsculas, que alguns apps trocam no caminho.
// Sem dois-pontos no começo: o iOS trata "BDB2:" como link e passa para minúsculas ao colar. Os textos antigos, com dois-pontos, continuam abrindo.
// O ponto e vírgula e a soma do gzip acusam texto cortado. BDB3 é o mesmo sem compactar; BDB1 e BDB0 são os antigos, em base64.
const A32 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
const b32 = u => { let t = '', n = 0, k = 0; for (const x of u) { n = (n << 8 | x) & 4095; k += 8; while (k >= 5) t += A32[n >> (k -= 5) & 31]; } return k ? t + A32[n << (5 - k) & 31] : t; };
const de32 = t => { const u = []; let n = 0, k = 0; for (const c of t.toUpperCase()) { const v = A32.indexOf(c); if (v < 0) throw 0; n = (n << 5 | v) & 4095; k += 5; if (k >= 8) u.push(n >> (k -= 8) & 255); } return Uint8Array.from(u); };
const passa = (u, f) => new Response(new Blob([u]).stream().pipeThrough(f)).arrayBuffer().then(x => new Uint8Array(x));
async function saveEmTexto(s) {
  const u = new TextEncoder().encode(JSON.stringify(s)); if (!window.CompressionStream) return `BDB3${b32(u)};`;
  return `BDB2${b32(await passa(u, new CompressionStream('gzip')))};`;
}
// O texto pode ter vindo de outra pessoa: nada que vire marcação entra no jogo.
const limpa = x => typeof x === 'string' ? x.replace(/[<>"`]/g, '') : Array.isArray(x) ? x.map(limpa) : x && typeof x === 'object' ? Object.fromEntries(Object.entries(x).map(([k, v]) => [limpa(k), limpa(v)])) : x;
async function textoEmSave(t) {
  t = t.replace(/[\s\u200b-\u200d\u2060\ufeff]/g, ''); if (!t) throw Error('Cole o texto do save primeiro.');
  const m = t.match(/BDB(\d):?([A-Z0-9+/=]+)(;?)/i); if (!m) throw Error('Esse texto não é um save do jogo.');
  if (m[1] > 3) throw Error('Esse save é de uma versão mais nova do jogo. Toque em Atualizar o jogo e cole de novo.');
  if (!m[3]) throw Error('O texto veio incompleto. Copie de novo no outro aparelho e cole inteiro.');
  const zip = m[1] === '1' || m[1] === '2', velho = m[1] < 2;
  if (velho && (m[2] === m[2].toLowerCase() || m[2] === m[2].toUpperCase())) throw Error('As maiúsculas e minúsculas do texto se perderam no caminho. Atualize a página no outro aparelho e copie de novo.');
  if (zip && !window.DecompressionStream) throw Error('Este navegador é antigo demais para abrir o save. Atualize-o e tente de novo.');
  let g; try { let u = velho ? Uint8Array.from(atob(m[2]), c => c.charCodeAt(0)) : de32(m[2]); if (zip) u = await passa(u, new DecompressionStream('gzip')); g = limpa(JSON.parse(new TextDecoder().decode(u))); } catch { throw Error('O texto está danificado. Copie de novo no outro aparelho.'); }
  if (g?.regra > REGRA) throw Error('Esse save é de uma versão mais nova do jogo. Toque em Atualizar o jogo e cole de novo.');
  const era = S;
  try { // converte e exercita o save antes de aceitar
    const c = g.clube; if (g.v !== 1 || !c.n || !c.s || ![c.c1, c.c2].every(x => /^#[0-9a-f]{6}$/i.test(x)) || !NOMEUF[c.uf] || !TIMES[g.eu] || !(g.ano > 2000) || !Number.isFinite(g.cx)) throw 0;
    g = atualizaSalvo(g); S = g; cache = {}; if (!FORMA[S.forma] || !minhaDiv() || S.jog.length < 11 || !(forcaMeu() > 0)) throw 0; DIVS.forEach(k => tabela(k)); prestigio(); divida(); limpaTreino(); S.merc.forEach(x => valor(x.p)); rivais(); meuJogo(S.dia); ladoMeu();
  } catch { throw Error('Esse save não pôde ser aberto.'); } finally { S = era; cache = {}; }
  return g;
}
const resumo = g => `${esc(g.clube.n)} (${NOMEC[DIVS.find(k => g.div[k].includes(g.eu))]}, ${+g.ano})`;
const colaHTML = `<label class="campo"><span>Texto do save</span><textarea id="tx" rows="4" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Cole aqui o texto copiado no outro aparelho"></textarea></label><p class="per" id="tm" role="alert"></p><button class="cta" id="tc">Carregar save</button><button type="button" class="sec" id="ta">Atualizar o jogo</button><p class="mut">Versão ${VERSAO}. Os dois aparelhos precisam estar na mesma versão.</p>`;
function ligaCola() {
  $('#ta').onclick = atualizaPagina;
  $('#tc').onclick = async () => {
    const m = $('#tm'), b = $('#tc'); m.textContent = ''; b.disabled = true; let g; try { g = await textoEmSave($('#tx').value); } catch (e) { m.textContent = e.message; return; } finally { b.disabled = false; }
    const atual = S || leLocal() || nuvem.outro, usa = () => { S = g; cache = {}; tab = { k: null, v: 'tab', g: null, r: null }; try { localStorage.removeItem(RASC); } catch {} fechaFolha(); salva(); vai('inicio'); recado(`${S.clube.n} carregado.`); };
    if (atual?.clube) confirma('Trocar o jogo atual?', `${resumo(atual)} será substituído por ${resumo(g)}. Não dá para desfazer.`, 'Trocar', usa); else usa();
  };
}
function telaConfig() {
  const est = { ok: 'Salvo neste aparelho e na sua conta.', local: 'Salvo só neste navegador.', procurando: 'Salvo neste navegador. Conectando à sua conta…', erro: 'Salvo neste navegador. A cópia na conta falhou e será refeita no próximo jogo.' }[nuvem.est];
  casca(`<h2 class="todo tc">Configurações</h2><div class="col"><section class="cx1"><h3>Levar para outro aparelho</h3><p>Copie o save e envie para você mesmo, por mensagem ou e-mail. No outro aparelho, abra o jogo e cole o texto.</p>
    <textarea id="sv" rows="3" readonly aria-label="Save do jogo em texto">Preparando…</textarea><button class="cta" id="cs" disabled>Copiar save</button><p class="mut">O texto é uma cópia do jogo de agora. O que você jogar depois não passa sozinho para o outro aparelho.</p></section>
    <section class="cx1"><h3>Trazer de outro aparelho</h3>${colaHTML}</section></div>
  <div class="col"><section class="cx1"><h3>Este jogo</h3><p class="mut">${est}</p><div class="lado"><claude-share></claude-share><claude-comment></claude-comment></div><button class="sec per" id="nv">Começar outro clube</button><p class="mut">Clubes, divisões e estaduais são os de 2027 (Amapá e Roraima, 2026). As forças são estimativas a partir dos resultados de 2026 e os jogadores são fictícios.</p></section></div>`, true);
  ligaCola();
  // o texto fica pronto antes do toque: alguns navegadores só deixam copiar na hora do clique
  const sv = $('#sv'), cs = $('#cs'); saveEmTexto(S).then(t => { sv.value = t; cs.disabled = false; }).catch(() => { sv.value = 'Não foi possível gerar o texto neste navegador.'; });
  cs.onclick = async () => { let ok = false; try { await navigator.clipboard.writeText(sv.value); ok = true; } catch { sv.focus(); sv.select(); sv.setSelectionRange(0, sv.value.length); try { ok = document.execCommand('copy'); } catch {} }
    recado(ok ? 'Save copiado.' : 'O texto está selecionado. Toque nele e escolha Copiar.'); };
  $('#nv').onclick = () => confirma('Começar outro clube?', `${esc(S.clube.n)} só é apagado quando você fundar o novo.`, 'Continuar', () => { const velho = S; S = null; telaFunda(); $('#retoma').innerHTML = `<div class="retoma"><span>${esc(velho.clube.n)} continua salvo.</span><button class="sec" id="volta">Voltar</button></div>`; $('#volta').onclick = () => { S = velho; cache = {}; vai('inicio'); }; });
}

/* ---------- partida ---------- */
const ICP = { pausa: '<path class="ch" d="M6 4h4v16H6zM14 4h4v16h-4z"/>', segue: '<path class="ch" d="M7 4v16l13-8z"/>', veloz: '<path class="ch" d="M3 5v14l9-7zM12 5v14l9-7z"/>', time: IC.elenco, troca: '<path d="M7 20V5M3 9l4-4 4 4M17 4v15M13 15l4 4 4-4"/>',
  som: '<path class="ch" d="M3 9h4l5-5v16l-5-5H3z"/><path d="M15.500 9a4 4 0 0 1 0 6M18 6a8.500 8.500 0 0 1 0 12"/>', mudo: '<path class="ch" d="M3 9h4l5-5v16l-5-5H3z"/><path d="m16 9 6 6M22 9l-6 6"/>', fim: '<path class="ch" d="M4 4v16l12-8z"/><path d="M19 4v16"/>' };
const icp = k => `<svg viewBox="0 0 24 24" aria-hidden="true">${ICP[k]}</svg>`, rot = (b, t) => { b.setAttribute('aria-label', t); b.title = t; };
function telaPartida(j) {
  const P = abrePartida(j), eu = j.m[0] === S.eu ? 0 : 1, V = [1, 2, 4]; let fechado = false; Som.on = S.som;
  app.innerHTML = `<div class="arena"><div class="placar"><div><span>${esc(T(j.m[0]).n)}</span>${botao(T(j.m[0]), 36)}</div><strong><span id="pl">0 - 0</span><small id="rl">0'</small></strong><div>${botao(T(j.m[1]), 36)}<span>${esc(T(j.m[1]).n)}</span></div></div>
  <div class="palco"><canvas id="cv" role="img" aria-label="Mesa de botão com a partida em andamento"></canvas><div class="grito" id="gr"></div></div><div class="lance" id="la" aria-live="polite">Seu time ataca para cima</div>
  <div class="ctl"><button id="bp" aria-label="Pausar" title="Pausar">${icp('pausa')}</button><button id="bv"></button><button id="bt" aria-label="Mexer no time" title="Mexer no time">${icp('time')}</button><button id="bc">${icp('troca')}<i id="nc"></i></button><button id="bs"></button><button id="bf" aria-label="Ir ao fim da partida" title="Ir ao fim da partida">${icp('fim')}</button></div></div>`;
  const pl = $('#pl'), rl = $('#rl'), la = $('#la'), gr = $('#gr'), bp = $('#bp'), bv = $('#bv'), bs = $('#bs');
  const poeV = () => { mesa.vel = S.vel; bv.innerHTML = icp('veloz') + `<small>${S.vel}x</small>`; rot(bv, `Velocidade ${S.vel}x`); }, poeS = () => { Som.on = S.som; bs.innerHTML = icp(S.som ? 'som' : 'mudo'); rot(bs, S.som ? 'Desligar o som' : 'Ligar o som'); };
  const cansou = () => { const n = P.fim || P.pen ? 0 : P.cansados(eu).length, b = $('#bc'); if (b) { b.disabled = !n; $('#nc').textContent = n || ''; rot(b, n ? `Trocar ${n} ${n > 1 ? 'cansados' : 'cansado'}` : 'Ninguém cansado para trocar'); } };
  const placar = () => { pl.textContent = P.gol.join(' - '); rl.textContent = P.pen ? 'pênaltis' : P.rel() + "'"; };
  const pens = () => `<div>${[0, 1].map(l => `<div class="pens" aria-label="${esc(T(j.m[l]).n)}">${Array.from({ length: Math.max(5, P.pen.n[0], P.pen.n[1]) }, (_, i) => `<i class="${P.pen.log[l][i] === undefined ? '' : P.pen.log[l][i] ? 's' : 'n'}"></i>`).join('')}</div>`).join('<div style="height:5px"></div>')}</div>`;
  const pausa = v => { mesa.pausa = v; bp.innerHTML = icp(v ? 'segue' : 'pausa'); rot(bp, v ? 'Continuar' : 'Pausar'); bp.classList.toggle('on', v); };
  const fim = () => { if (fechado) return; fechado = true; fechaFolha(); mesa.fecha(); Som.apito(3); const r = encerraPartida(j, P); salva(); telaPos(j, P, r); };
  mesa = new Mesa($('#cv'), P, (d, f) => {
    cansou();
    if (d.t === 'acabou') return setTimeout(fim, 700);
    if (!f) { if (d.t !== 'gol') gr.classList.remove('on'); if (d.t === 'saida') Som.apito(); if (d.para && d.txt) la.textContent = d.txt; if (d.t !== 'gol' && !P.pen) placar(); return; }
    if (P.pen) { la.innerHTML = pens() + (d.txt ? `<span>${esc(d.txt)}</span>` : ''); rl.textContent = 'pênaltis'; if (d.t === 'pkgol') Som.gol(); return; }
    if (d.txt) la.textContent = d.txt;
    if (d.t === 'gol') { placar(); Som.gol(); gr.innerHTML = `<b>Gol!</b><span>${esc(d.ev.p.n)}, ${esc(T(j.m[d.l]).n)}</span>`; gr.classList.add('on'); }
    if (d.t === 'intervalo') { Som.apito(2); placar(); }
  });
  poeV(); poeS(); cansou(); document.fonts?.ready.then(() => { if (mesa) mesa.sujo = true; });
  bp.onclick = () => pausa(!mesa.pausa); bv.onclick = () => { S.vel = V[(V.indexOf(S.vel) + 1) % 3]; poeV(); }; bs.onclick = () => { S.som = !S.som; poeS(); };
  $('#bf').onclick = () => { pausa(true); mesa.fecha(); P.ateOFim(); placar(); fim(); };
  $('#bt').onclick = () => { if (P.fim || P.pen) return recado('Não dá para mexer agora.'); pausa(true); painel(); };
  $('#bc').onclick = () => {
    const l = P.cansados(eu), antes = mesa.pausa; if (!l.length) return; pausa(true);
    abreFolha(`<h2>Trocar cansados</h2><p class="mut">Desmarque quem deve continuar. Restam ${5 - P.subs[eu]} trocas.</p><div class="lista">${l.map((x, n) => `<label class="par"><input type="checkbox" data-n="${n}" checked><span><small>Sai</small><b>${esc(x.sai.n)}</b><small>${x.pos}, força ${ovr(x.sai, x.pos)}, energia ${Math.round(x.sai.en)}%</small></span><span><small>Entra</small><b>${esc(x.entra.n)}</b><small>${x.entra.p}, força ${ovr(x.entra, x.pos)}, energia ${Math.round(x.entra.en)}%</small></span></label>`).join('')}</div><button class="cta" id="ft">Fazer trocas</button><button class="sec" data-x>Voltar ao jogo</button>`);
    folhaD.onclose = () => { folhaD.onclose = null; if (!fechado) pausa(antes); };
    const marcados = () => [...folhaD.querySelectorAll('[data-n]:checked')].map(c => l[+c.dataset.n]);
    folhaD.querySelectorAll('[data-n]').forEach(c => c.onchange = () => { $('#ft').disabled = !marcados().length; });
    $('#ft').onclick = () => { const q = marcados().filter(x => P.troca(eu, x.i, P.T[eu].banco.indexOf(x.entra))); fechaFolha(); mesa.sujo = true; cansou(); recado(q.length === 1 ? `Entrou ${q[0].entra.n}.` : `${q.length} trocas feitas.`); };
  };
  const painel = () => { const t = P.T[eu]; abreFolha(`<h2>${esc(S.clube.n)}</h2><fieldset><legend>Postura</legend><div class="seg" style="margin:0;padding:0">${[[-1, 'Defensiva'], [0, 'Equilibrada'], [1, 'Ofensiva']].map(([v, n]) => `<button class="sec" data-me="${v}" aria-pressed="${t.ment === v}" style="${t.ment === v ? 'background:var(--am);color:#1d1600' : 'background:var(--pl2);color:var(--ink)'}">${n}</button>`).join('')}</div></fieldset>
    <div class="cab"><h3>Quem sai?</h3><span class="mut">${5 - P.subs[eu]} trocas restantes</span></div><div class="lista">${t.xi.map((x, i) => x.fora ? '' : linhaJog(x.p, x.s[0], Math.round(x.p.en) + '%', POSN[x.s[0]], `data-s="${i}" ${P.subs[eu] >= 5 ? 'disabled' : ''}`)).join('')}</div><button class="cta" data-x>Voltar ao jogo</button>`);
    folhaD.onclose = () => { folhaD.onclose = null; if (!fechado) pausa(false); };
    folhaD.querySelectorAll('[data-me]').forEach(b => b.onclick = () => { t.ment = +b.dataset.me; painel(); });
    folhaD.querySelectorAll('[data-s]').forEach(b => b.onclick = () => { const i = +b.dataset.s, pos = t.xi[i].s[0], l = t.banco.map((p, n) => [p, n]).filter(([p]) => (p.p === 'GOL') === (pos === 'GOL')).sort((a, b) => nota(b[0], pos) - nota(a[0], pos));
      abreFolha(`<h2>Sai ${esc(t.xi[i].p.n)}. Quem entra?</h2><div class="lista">${l.map(([p, n]) => linhaJog(p, pos, Math.round(p.en) + '%', POSN[p.p], `data-e="${n}"`)).join('') || '<p>Ninguém no banco para essa posição.</p>'}</div><button class="sec" id="vp">Voltar</button>`);
      $('#vp').onclick = painel; folhaD.querySelectorAll('[data-e]').forEach(z => z.onclick = () => { P.troca(eu, i, +z.dataset.e); cansou(); mesa.sujo = true; painel(); }); }); };
}

/* ---------- depois do jogo ---------- */
function telaPos(j, P, r) {
  mesa = null; const eu = j.m[0] === S.eu ? 0 : 1, m = j.m, k = j.k, g = l => P.ev.filter(e => e.l === l && ['gol', 'ver'].includes(e.t)).map(e => `<p>${esc(e.p.n)} ${e.m}'${e.pen ? ' (p)' : ''}${e.t === 'ver' ? ' <b class="per">expulso</b>' : ''}</p>`).join(''), po = P.st.map(s => s.po), pp = Math.round(po[0] / (po[0] + po[1]) * 100);
  let tit = r.res === 'V' ? 'Vitória!' : r.res === 'E' ? 'Empate' : 'Derrota', passou; if (P.o.decide) { passou = r.passou; const f = r.final; tit = f ? passou ? 'Campeão!' : 'Vice-campeão' : passou ? 'Classificado!' : 'Eliminado'; }
  const cor = [0, 1].map(l => { const c = T(m[l]); return luz(c.c1) > .85 || luz(c.c1) < .12 ? luz(c.c2) > .85 || luz(c.c2) < .12 ? (l ? '#8d979e' : 'var(--ink)') : c.c2 : c.c1; });
  const cmp = (n, a, b, s = '') => `<b class="num">${a}${s}</b><span>${n}</span><b class="num">${b}${s}</b><div class="barra"><i style="flex:${a || .01};background:${cor[0]}"></i><i style="flex:${b || .01};background:${cor[1]}"></i></div>`;
  const comps = [...S.ult].map(x => x[0]).sort((a, b) => (b === k) - (a === k)); let vk = k;
  const desenha = () => { const [, rr] = S.ult.find(x => x[0] === vk); return `<div class="cab"><h3>Outros resultados</h3><span class="mut">${nomeRodada(vk, rr)}</span></div>${comps.length > 1 ? `<div class="seg" id="ot">${comps.map(x => `<button data-k="${x}" aria-pressed="${x === vk}">${NOMEC[x]}</button>`).join('')}</div>` : ''}${jogosHTML(vk, rr)}`; };
  const gr = S.c[k].g ? S.c[k].g.findIndex(x => x.includes(S.eu)) : 0, c2 = k === 'C' && j.r >= 23 ? S.c.C.g2.findIndex(x => x.includes(S.eu)) : -1;
  app.innerHTML = `<main class="duas"><section class="fimj todo"><h2>${tit}</h2><div class="grande">${[0, 1].map(l => `<div>${botao(T(m[l]), 84)}<span>${esc(T(m[l]).n)}</span></div>`).join(`<div><strong>${P.gol[0]} - ${P.gol[1]}</strong>${P.pen ? `<span>Pênaltis: ${P.pen.s[0]} a ${P.pen.s[1]}</span>` : ''}</div>`)}</div><div class="gols"><div>${g(0)}</div><div style="text-align:left">${g(1)}</div></div><button class="cta" id="cont">Continuar</button></section>
  <div class="col"><section class="cx1" id="or">${desenha()}</section></div><div class="col">${ehMata(k, j.r) ? '' : `<section class="cx1"><h3>${NOMEC[k]}${nomeGrupo(k, gr)}</h3>${tabHTML(c2 >= 0 ? tabelaC2(c2) : tabela(k, gr), c2 >= 0 ? 'C2' : k)}</section>`}
  <section class="cx1"><h3>Torcida</h3><div class="humor">${cara(r.tor.para, 48)}<div><b>${humorN(r.tor.para)} <small class="${r.tor.para < r.tor.de ? 'per' : 's-evo'}">${Math.round(r.tor.para - r.tor.de) ? (r.tor.para < r.tor.de ? '−' : '+') + Math.abs(Math.round(r.tor.para - r.tor.de)) : ''}</small></b><span class="mut">${esc(r.tor.txt)}</span></div></div>${r.casa ? `<p>${mil(r.pub)} pagantes, ${Math.round(r.pub / r.cap * 100)}% do estádio.${r.quer - r.cap > 50 ? ` <b>${mil(r.quer - r.cap)} ficaram de fora.</b>` : ''}</p>` : ''}</section>
  <section class="cx1"><h3>Como foi</h3><div class="cmp">${cmp('Posse', pp, 100 - pp, '%')}${cmp('Chutes', P.st[0].ch, P.st[1].ch)}${cmp('No gol', P.st[0].al, P.st[1].al)}${cmp('Faltas', P.st[0].fa, P.st[1].fa)}</div></section>
  <section class="cx1"><h3>Caixa do jogo</h3><div class="linhas">${r.fin.map(([t, v]) => `<p><span>${t}${t === 'Bilheteria' ? ` (${mil(r.pub)} pagantes)` : ''}</span><b class="${v < 0 ? 'per' : ''}">${din(v)}</b></p>`).join('')}</div></section></div></main>`;
  $('#or').onclick = e => { const b = e.target.closest('[data-k]'); if (b) { vk = b.dataset.k; $('#or').innerHTML = desenha(); } };
  $('#cont').onclick = () => vai('inicio'); scrollTo(0, 0);
}

/* ---------- fim da temporada ---------- */
function telaFinal() {
  const q = quemSobeCai(), k = minhaDiv(), sobe = q[k].sobe?.includes(S.eu), cai = q[k].cai?.includes(S.eu), li = l => `<ul>${l.map(i => `<li>${botao(T(i), 24, '')}${esc(T(i).n)}</li>`).join('')}</ul>`;
  const tit = S.c.M.camp === S.eu ? 'Campeão do mundo!' : S.c.L.camp === S.eu ? 'Campeão da América!' : S.c[k].camp === S.eu ? `Campeão da ${NOMEC[k]}!` : S.c.K.camp === S.eu ? 'Campeão do Brasil!' : sobe ? 'Subiu!' : cai ? 'Rebaixado' : `Fim de ${S.ano}`;
  app.innerHTML = `<main><section class="final">${botao(S.clube, 150)}<h2>${tit}</h2><p>${NOMEC[k]}: ${ateOnde().toLowerCase()}${q.lib.includes(S.eu) ? '. Vaga na próxima Libertadores' : ''}</p>${copasMinhas().map(x => `<p>${NOMEC[x]}: ${ateOnde(x).toLowerCase()}</p>`).join('')}<button class="cta" id="ano">Começar ${S.ano + 1}</button></section>
  <section class="cx1"><h3>Campeões de ${S.ano}</h3><div class="linhas">${TACAS.map(x => [x, x === 'E' ? S.c.E.camps?.[S.clube.uf] : S.c[x].camp]).filter(x => x[1] !== undefined).map(([x, id]) => `<p><span>${NOMEC[x]} <small class="mut">+${PESO_T[x]} de prestígio</small></span><b style="display:flex;gap:8px;align-items:center">${esc(T(id).n)}${botao(T(id), 26, '')}</b></p>`).join('')}</div></section>
  <section class="cx1"><div class="cab"><h3>Prestígio do clube</h3><span class="mut">Campanha do ano: ${Math.round(campanhasDoAno()[S.eu] || 0)} pontos</span></div><div class="linhas"><p><span>Competitividade</span><b>${S.comp[S.eu]} → ${compAnoQueVem()[S.eu]}</b></p><p><span>Limite de empréstimo</span><b>${din(limiteEmp())} → ${din(limiteEmp(meuPrestigio() - S.comp[S.eu] + compAnoQueVem()[S.eu]))}</b></p></div></section>
  <section class="cx1"><h3>Quem sobe</h3><div class="mov">${['B', 'C', 'D'].map(x => `<div><span class="mut">Da ${NOMEC[x]}</span>${li(q[x].sobe)}</div>`).join('')}</div></section><section class="cx1"><h3>Quem cai</h3><div class="mov">${['A', 'B', 'C'].map(x => `<div><span class="mut">Da ${NOMEC[x]}</span>${li(q[x].cai)}</div>`).join('')}</div></section>
  <section class="cx1"><h3>Brasileiros na Libertadores de ${S.ano + 1}</h3><div class="mov"><div>${li(q.lib.slice(0, 4))}</div><div>${li(q.lib.slice(4))}</div></div></section></main>`;
  scrollTo(0, 0);
  $('#ano').onclick = () => { const r = viraAno(); tab = { k: null, v: 'tab', g: null, r: null }; salva(); vai('inicio'); if (r.premio.length || r.forcadas.length) abreFolha(`<h2>Temporada ${S.ano}</h2>${r.premio.length ? `<p>A premiação do ano passado entrou no caixa.</p><div class="linhas">${r.premio.map(([t, v]) => `<p><span>${t}</span><b>${din(v)}</b></p>`).join('')}</div>` : ''}${r.forcadas.length ? `<p class="per">O caixa estava negativo e a diretoria vendeu ${esc(r.forcadas.join(', '))}.</p>` : ''}<button class="cta" data-x>Montar o time</button>`); };
}

/* ---------- partida inicial ---------- */
const g0 = leLocal(); if (g0?.v === 1) { S = atualizaSalvo(g0); cache = {}; let a = 'inicio'; try { a = sessionStorage.getItem(CHAVE + '-aba') || a; sessionStorage.removeItem(CHAVE + '-aba'); } catch {} vai(a === 'config' || ABAS.some(x => x[0] === a) ? a : 'inicio'); } else telaFunda();
ligaNuvem();
}
