# Correnteza: regras e níveis

## Regra

1. Cada linha e cada coluna tem uma seta de cada direção, sem repetir. No 5×5 há também um redemoinho por linha e coluna.
2. A pista diz quantas setas o barco segue, a partir dali, até sair do tabuleiro ou cair num redemoinho.
3. Pista ∞: o barco gira para sempre. Pista 0: a própria casa é o redemoinho.

## Raciocínios que o jogo ensina

| Nome | Ideia |
|---|---|
| Borda | Pista 1 na borda: a seta aponta para fora, ou para um redemoinho ao lado. |
| Escada | Uma pista vale 1 a mais que a da casa para onde a seta aponta. |
| Ciclo | Pista ∞ proíbe apontar para fora, para redemoinho e para qualquer casa com número. |
| Contagem inversa | Pista alta longe da borda desenha o caminho quase inteiro. |

## Como a dificuldade é medida

O gerador resolve cada tabuleiro como uma pessoa resolveria: tenta avançar com uma pista por vez, somada às linhas e colunas. Só quando isso não rende nada ele cruza duas, e depois três. O maior número de pistas cruzadas de uma vez é o **grau** do nível; a quantidade de avanços é o número de **passos**. Dentro do capítulo, os níveis vão do menor para o maior número de passos.

| Capítulo | Níveis | Tabuleiro | Grau |
|---|---|---|---|
| Riacho | 1 a 8 | 4×4 | 1 |
| Rio | 9 a 16 | 5×5 | 1 |
| Mar aberto | 17 a 24 | 5×5 | 2 |

## Começo suave

O gerador enxerga de uma vez todas as consequências de uma pista. Gente não: um nível de grau 1 com poucas pistas obrigava a imaginar o tabuleiro inteiro. No nível 6, por exemplo, havia uma pista só, um 7, para 16 casas; agora são cinco.

Por isso, `tools/suavizar.mjs` passa pelos capítulos de uma pista por vez (Riacho e Rio, níveis 1 a 16) com um segundo resolvedor, `tools/gente.mjs`, que segue as setas já conhecidas a partir de uma pista e pergunta para onde pode ir a próxima. Enquanto ele trava, entra mais uma pista. Os quatro primeiros níveis ganham ainda uma pista de folga. A solução não muda, e as dicas passam a seguir a ordem desse raciocínio. `npm test` confere que todos esses níveis saem assim.

## Tutorial

As aulas ficam em `src/aulas.js`. Cada uma ensina uma dedução num tabuleiro pequeno, na ordem em que o jogo precisa dela. `npm test` confere, contra todos os tabuleiros possíveis, que cada resposta pedida é a única que serve com o que está à vista, e que as aulas de cruzamento precisam mesmo das duas pistas.

Limite da medida nos outros capítulos: o programa enxerga todas as consequências de uma pista de uma vez, e gente não. Dois níveis de mesmo grau podem parecer bem diferentes para quem joga.

## Garantia de solução única

O gerador compara o tabuleiro com todos os possíveis. Depois, `npm test` confere tudo de novo com outro algoritmo, escrito à parte.

## Gerar níveis novos

```bash
pip install numpy
python3 tools/gerar_niveis.py src/niveis.js
node tools/suavizar.mjs
npm test
```

Para outra leva, troque a semente em `random.Random(2026)`. Para mudar a quantidade ou o grau, altere as linhas `c1`, `c2`, `c3` no fim do arquivo.
