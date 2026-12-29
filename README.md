# Brasileirão de botão

Jogo de gerenciar um clube de futebol, da Série D ao Mundial, passando por estaduais, Copa do Brasil e Libertadores, com partidas ao vivo em estética de futebol de botão. Feito primeiro para celular, em HTML, CSS e JavaScript puros, sem etapa de build.

## Jogar

Abra `index.html` no navegador. O jogo salva no próprio navegador. Para passar a outro aparelho, toque no escudo do clube, copie o save e cole o texto lá.

## Arquivos

- `js/dados.js`: clubes, forças, nomes, atributos e formações
- `js/motor.js`: elencos, calendário, competições, mercado e finanças
- `js/partida.js`: simulação da partida, lance a lance
- `js/botoes.js`: desenho dos botões, mesa em canvas e sons
- `js/app.js`: telas e salvamento

## Testar

```sh
node testes/calibra.js 200 0 0   # equilíbrio das partidas
node testes/calibra.js 1 1 8     # uma carreira de 8 temporadas
node testes/telas.js /tmp        # percorre as telas (requer Playwright)
node testes/penaltis.js /tmp     # disputa de pênaltis (requer Playwright)
node testes/fases.js /tmp       # ícones de fase visíveis em todas as formações (requer Playwright)
node testes/estatisticas.js       # estatísticas, taças e jogos salvos antigos
node testes/torneios.js 1 6       # estaduais, Copa do Brasil, Mundial, estádio e torcida
node testes/trocas.js /tmp        # troca rápida de jogadores cansados (requer Playwright)
node testes/reservas.js /tmp      # escalar os reservas (requer Playwright)
node testes/rivais.js /tmp        # carrascos e fregueses (requer Playwright)
node testes/prestigio.js 8          # prestígio, empréstimos e extraordinários
node testes/historia.js /tmp      # gráfico da história, balanço e aviso da lista do mercado (requer Playwright)
node testes/treino.js /tmp        # treino intensivo (requer Playwright)
node testes/niveis.js /tmp        # níveis no botão, mercado e tela de empréstimo (requer Playwright)
node testes/save.js /tmp          # copiar e colar o save (requer Playwright)
```

Os clubes e divisões são os de 2027. As forças são estimativas feitas a partir dos resultados de 2026, e os jogadores são fictícios.
