# Correnteza: contexto do projeto

Quebra-cabeça de lógica para celular, da Bentevi Apps. Descubra as setas da corrente e leve o barquinho até a saída. Estado: protótipo jogável no navegador e em APK de teste, ainda fora da Play Store.

Ao terminar uma mudança, explique em português simples o que mudou e diga o comando exato para testar.

## Regra do jogo (não mude sem combinar)

1. Cada linha e cada coluna tem uma seta de cada direção, sem repetir. No 5×5 há também um redemoinho por linha e coluna.
2. A pista diz quantas setas o barco segue, a partir dali, até sair do tabuleiro ou cair num redemoinho.
3. Pista ∞: o barco gira para sempre. Pista 0: a própria casa é o redemoinho.

## Princípios

- Regra fixa. O que evolui de um nível para o outro é o raciocínio exigido, não a regra.
- Todo tabuleiro tem solução única e sai por dedução. Nunca publique nível que falhe em `npm test`.
- Sem pegadinha, sem cronômetro, sem anúncio no meio da partida.
- A pessoa aprende jogando, não lendo. Cada aula ensina uma dedução, e o que ela pede sempre sai por lógica (os testes conferem).
- A animação ensina a regra: ela sempre mostra o resultado verdadeiro do que está no tabuleiro.

## Como o código se divide

- `src/regras.js`: funções puras. Não pode importar nada de tela. O jogo e os testes usam as mesmas.
- `src/visual.js`: classe `Visual`, só desenha. Recebe o estado por `por()`, o toque por `animar(j)` e o fim por `vitoria()`. agua() desenha a casa e a seta, barquinho() a viagem, rastro() o caminho, folha() as bordas de papel, peixinho() o peixe que dá a volta.
- `src/aulas.js`: tabuleiros e falas do tutorial deste jogo. Os campos estão explicados no começo do arquivo. Falas com até 125 letras, para caber em 360 px.
- `src/tutorial.js`: conduz as aulas. As básicas (`antes: 0`) aparecem antes da primeira partida; as outras, na estreia do nível em que a ideia surge. O que foi feito (1) ou pulado (2) fica em `aulas`, no salvamento.
- `src/tabuleiro.js`: casas, teclas, encaixe e escolha da dica, usados pela partida e pelo tutorial.
- `src/cena.js`: o que se mexe na tela inicial, nas coordenadas do cenário (900 × 1600). `src/abertura.js` cuida da escala.
- `src/base.js`: tudo que é igual nos três jogos (Vertente, Cobertura e Correnteza). O que varia entra pelo objeto `cfg` montado em `src/jogo.js`.
- `base.js`, `tutorial.js`, `tabuleiro.js`, `abertura.js`, `quadro.js`, `som.js`, `estilo.css`, `android.js`, `index.html`, `tools/montar.mjs`, `tools/suavizar.mjs` e `tools/testar_apk.mjs` são cópias idênticas nos três repositórios. Ao corrigir um, avise que os outros dois precisam da mesma correção.
- `src/android.js`: só entra no app Android. Trata o botão Voltar e repete cada gravação no armazenamento nativo, porque o localStorage do Android demora a ir para o disco.
- `src/niveis.js` é gerado. Para mudar níveis, altere `tools/gerar_niveis.py` e rode `python3 tools/gerar_niveis.py src/niveis.js && node tools/suavizar.mjs` (precisa de Python com numpy). O segundo comando põe pistas a mais nos capítulos de uma pista por vez, até saírem com o raciocínio de `tools/gente.mjs`.

Não troque a solução de um nível já entregue: quem tem partida salva nele ficaria com um tabuleiro impossível. Acrescentar pista pode.

Formato de um nível: `n` (tamanho), `pistas` (casa: valor), `solucao`, `dicas` (casa e as pistas que a decidem, na ordem), `grau` (quantas pistas se cruza de uma vez), `passos`. As casas são numeradas de 0, da esquerda para a direita e de cima para baixo.

## Convenções

- Nomes, comentários e textos em português. JavaScript puro, sem framework.
- Cores e fontes só em `src/tema.css`; textos de tela só em `src/textos.js`, `src/jogo.js` e `src/aulas.js`.
- Respeite `calmo` (pessoa que pediu menos movimento): tudo precisa ser legível parado.
- Alvos de toque com 44 px ou mais. A tela precisa caber em 360 × 640.
- O código precisa rodar no Chrome 80 (Android antigo). Evite `gap` em flex e funções de JavaScript mais novas que isso; o esbuild só converte a sintaxe.
- Salvamento em localStorage na chave `correnteza:v1`. Se mudar o formato, converta o que já existe.

## Antes de dizer que terminou

1. `npm test`
2. `npm run build` (o `dist/index.html` vai no commit, porque é o que se abre com dois cliques)
3. Abra e jogue um nível de cada capítulo, em tela de celular. Se mexeu no tutorial, faça as aulas inteiras, errando de propósito.
4. Depois do envio, confira se o fluxo **App Android** passou: é ele que gera o APK (ver `docs/android.md`)
