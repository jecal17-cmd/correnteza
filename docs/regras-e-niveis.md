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

## Nenhum nível exige chute

A garantia do jogo: **em qualquer momento da partida existe pelo menos uma casa que se decide pelo que está à vista**. Não é preciso supor um valor para ver no que dá, nem guardar possibilidades de cabeça.

Isso é verificado por `src/logica.js`, que só aceita uma jogada quando todas as outras opções caem por um motivo que cabe numa frase. São quatro raciocínios, do mais simples ao mais trabalhoso:

| Técnica | Raciocínio | Motivo |
|---|---|---|
| 1 | Linha e coluna | A seta é a única que ainda não apareceu na linha nem na coluna da casa. |
| 2 | Seguir uma pista | As outras setas fariam o barco andar de mais ou de menos. |
| 3 | Só cabe aqui | Nas outras casas da linha ou da coluna, essa seta (ou o redemoinho) não serve. |
| 4 | Juntar pistas | Uma pista elimina umas setas, outra elimina o resto. |

O mesmo arquivo escreve as dicas do jogo. Por isso a dica explica o porquê em qualquer ponto da partida, e não só na ordem em que o programa resolveria.

`npm test` confere, em todos os níveis e desafios do dia, que:

- o tabuleiro sai do começo ao fim só com essas jogadas;
- em momentos sorteados da partida sempre há uma jogada com motivo, e ela está certa;
- nenhum motivo descarta a resposta certa.

Antes da versão 0.3.0 não era assim. O gerador media a dificuldade enxergando de uma vez todas as consequências de uma pista, coisa que gente não faz. Pela régua nova, só 16 dos 24 níveis e nenhum desafio do dia passavam. No nível 17 havia três pistas para 25 casas.

## Como a dificuldade cresce

`tools/plano.mjs` define a medida de cada nível, e `tools/ajustar.mjs` procura as pistas e as casas prontas que chegam mais perto dela:

- **Casas prontas:** mais no começo do capítulo, menos no fim. Aparecem com um cadeado.
- **Teto:** o raciocínio mais difícil que o nível pode pedir.
- **Treino:** o raciocínio que o nível precisa pedir ao menos uma vez.
- **Aperto:** em quantos momentos pode haver um lugar só para olhar.
- **Peso das pistas:** parte das jogadas tem de depender de pista, para o jogo não virar só "não repita".

A solução de cada nível nunca muda, então quem tem partida salva continua de onde parou. Os campos `tecnica`, `passos` e `aperto` de cada nível guardam o que saiu.

## Tutorial

As aulas ficam em `src/aulas.js`. Cada uma ensina uma dedução num tabuleiro pequeno, na ordem em que o jogo precisa dela. `npm test` confere, contra todos os tabuleiros possíveis, que cada resposta pedida é a única que serve com o que está à vista, e que as aulas de cruzamento precisam mesmo das duas pistas.

## Garantia de solução única

O gerador compara o tabuleiro com todos os possíveis. Depois, `npm test` confere tudo de novo com outro algoritmo, escrito à parte.

## Gerar níveis novos

```bash
pip install numpy
python3 tools/gerar_niveis.py src/niveis.js
node tools/ajustar.mjs
npm test
```

Para outra leva, troque a semente em `random.Random(2026)`. Para mudar a medida dos níveis, altere `tools/plano.mjs`. Para mudar a quantidade, altere as linhas `c1`, `c2`, `c3` no fim do arquivo.
