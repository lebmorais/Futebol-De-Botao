// node testes/calibra.js [partidas] [carreiras] [anos] : confere a partida contra o modelo de placares e joga carreiras inteiras
const fs = require('fs'), path = require('path'), le = f => fs.readFileSync(path.join(__dirname, '../js', f), 'utf8');
const [N, CAR, ANOS] = [400, 1, 8].map((v, i) => +(process.argv[i + 2] ?? v));
new Function('N', 'CAR', 'ANOS', le('dados.js') + le('motor.js') + le('partida.js') + `
criaClube({ n:'Teste', s:'TST', uf:'SP', c1:'#f00', c2:'#fff', e:'s' });
for (const dif of [0, 5, 10, 15, -10]) { let g=[0,0],v=0,e=0,pa=0,ch=0,am=0,ver=0,pas=0,q=[0,0];
  for (let i=0;i<N;i++){ const a=DIV0.B[5], b=DIV0.B[6]; S.f[a]=66+dif; S.f[b]=66; S.sem=i; cache={}; const m=new Partida(ladoIA(a),ladoIA(b)); while(!m.fim&&pas++<1e7)m.passo(); g[0]+=m.gol[0];g[1]+=m.gol[1];v+=m.gol[0]>m.gol[1];e+=m.gol[0]===m.gol[1];ch+=m.st[0].ch+m.st[1].ch;am+=m.ev.filter(x=>x.t==='am').length;ver+=m.ev.filter(x=>x.t==='ver').length;
    q[0]+=poisson(gols(66+dif+3,66-3)); q[1]+=poisson(gols(63,69+dif)); }
  const f=x=>(x/N).toFixed(2); console.log('dif',dif,'lance a lance',f(g[0]),f(g[1]),'V',f(v),'E',f(e),'| poisson',f(q[0]),f(q[1]),'| chutes',f(ch),'am',f(am),'ver',f(ver),'passos',f(pas)); }
for (let c=0;c<CAR;c++){ criaClube({ n:'Teste', s:'TST', uf:'SP', c1:'#f00', c2:'#fff', e:'s' }); const L=[];
  for (let y=0;y<ANOS;y++){ let j, n=0; const div=minhaDiv();
    while((j=ateMeuJogo())){ autoXI(); const m=abrePartida(j); m.ateOFim(); encerraPartida(j,m); n++;
      if(S.prop){ vende(S.prop.id,S.prop.v,S.prop.c); S.prop=null; }
      // robô: troca o titular mais fraco por alguém melhor que o caixa cubra
      for(let k=0;k<2;k++){ const o=S.merc.filter(x=>x.v<=S.cx*.9).map(x=>{const t=S.xi.map(i=>S.jog.find(p=>p.id===i)).filter(p=>p&&p.p===x.p.p).sort((a,b)=>nota(a)-nota(b))[0];return[t?nota(x.p)-nota(t):0,x]}).sort((a,b)=>b[0]-a[0])[0]; if(o&&o[0]>1.5){ if(S.jog.length>=24) { const w=[...S.jog].filter(p=>!S.xi.includes(p.id)).sort((a,b)=>nota(a)-nota(b))[0]; vende(w.id);} compra(o[1].p.id); autoXI(); } }
      for(const q in OBRAS) if(OBRAS[q].custo[S.obra[q]]<S.cx*.35) constroi(q); }
    terminaTemporada(); const fim=ateOnde(), cx=S.cx, fo=forcaMeu(); const tam=JSON.stringify(S).length; const q=quemSobeCai(); const z=[q.A.cai,q.B.sobe,q.B.cai,q.C.sobe,q.C.cai,q.D.sobe]; if(z.some(l=>new Set(l).size!==4)) throw Error('acesso errado '+JSON.stringify(z)); viraAno();
    if(S.div.A.length!==20||S.div.B.length!==20||S.div.C.length!==24||S.div.D.length!==96||new Set(DIVS.flatMap(k=>S.div[k])).size!==160) throw Error('divisões');
    L.push(div+' '+fim+' f'+fo.toFixed(0)+' R$'+(cx/1e6).toFixed(1)+'M '+n+'j '+(tam/1024|0)+'K'); }
  console.log('carreira',c+1,L.join(' > ')); }
`)(N, CAR, ANOS);
