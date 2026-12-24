// Aulas do tutorial: tabuleiros e falas. Não importa nada, para os testes lerem direto.
//
// Cada aula: id, nome, resumo, `antes` (0 = básica, antes da primeira partida; N = aparece antes do nível N + 1),
// `nivel` (n, pistas, solucao), `v` (como o tabuleiro começa, -1 é vazio) e `passos`. Tipos de passo:
//   toque: casa                    a pessoa toca na casa marcada (com `procure`, ela precisa achar a casa sozinha)
//   ponha: [casa, valor]           escolhe o valor da casa; `erros` explica cada engano, com um `exemplo` de tabuleiro se ajudar
//   conta: [casa, opções, certa]   prevê um número
//   anote: [casa, valores]         escreve anotações
//   marque: { casas, valor }       marca várias casas com o mesmo valor
//   leia: true                     só lê; `casas` e `pistas` ficam em destaque
//   livre: true                    termina o tabuleiro sozinha, com o botão "Me ajude"
// Em qualquer passo: `fala`, `certo` (o que dizer depois), `errado`, `pistas` em destaque, `so` (pistas visíveis),
// `v` (troca o tabuleiro), `casas` (outras casas em destaque), `depois` (casas que aparecem após o acerto),
// `anima` (casa animada após o acerto, -1 para nenhuma; o normal é a casa preenchida), `mostra` (casa animada
// depois da festa de um tabuleiro livre) e `cruza` (nenhuma pista sozinha decide: os testes conferem).
export const AULAS = [
  {
    id: "corrente", antes: 0, nome: "A correnteza", resumo: "Siga as setas com o barquinho",
    nivel: { n: 4, pistas: {}, solucao: [0, 1, 3, 2, 3, 0, 2, 1, 2, 3, 1, 0, 1, 2, 0, 3] },
    v: [0, 1, 3, 2, 3, 0, 2, 1, 2, 3, 1, 0, 1, 2, 0, 3],
    passos: [
      { fala: "Toque na casa marcada e siga o barquinho.", toque: 8, tempo: 1900, certo: "Ele obedece cada seta até sair do tabuleiro. Daqui, seguiu 3 setas." },
      { fala: "Tente prever: saindo daqui, quantas setas ele segue? Ande com o dedo.", conta: [15, [3, 4, 5, 6], 5],
        errado: "Quase. Comece nesta casa e conte cada seta do caminho.", certo: "Isso, 5 setas. Veja o barquinho." },
      { fala: "Agora solte o barco aqui.", toque: 1, tempo: 2200, certo: "Uma seta manda para a outra e ele nunca sai. Isso se escreve ∞." },
    ],
  },
  {
    id: "linhas", antes: 0, nome: "Sem repetir", resumo: "Uma seta de cada por linha e coluna",
    nivel: { n: 4, pistas: {}, solucao: [0, 1, 3, 2, 3, 0, 2, 1, 2, 3, 1, 0, 1, 2, 0, 3] },
    v: [0, 1, -1, 2, 3, -1, -1, -1, 2, -1, -1, -1, -1, -1, -1, -1],
    passos: [
      { fala: "Cada linha tem as quatro direções, sem repetir. Qual falta aqui?", ponha: [2, 3], casas: [0, 1, 3], anima: -1, certo: "Faltava a seta para a esquerda." },
      { fala: "Nas colunas vale a mesma regra. E aqui?", ponha: [12, 1], casas: [0, 4, 8], anima: -1, certo: "Faltava a seta para a direita." },
      { fala: "Cruze: à linha faltam para cima e para baixo. À coluna, para cima e para a esquerda.", ponha: [5, 0], casas: [4, 6, 7, 1, 9, 13], anima: -1,
        v: [0, 1, 3, 2, 3, -1, -1, 1, 2, -1, -1, -1, 1, 2, -1, -1], certo: "Casa sem pista se decide assim: cruzando linha e coluna. O caminho do barco não importa." },
    ],
  },
  {
    id: "pistas", antes: 0, nome: "As pistas", resumo: "Quantas setas até sair",
    nivel: { n: 4, pistas: { 5: 255, 6: 255, 8: 2, 9: 3, 10: 255, 11: 1, 13: 1, 14: 3 }, solucao: [0, 1, 2, 3, 1, 0, 3, 2, 2, 3, 0, 1, 3, 2, 1, 0] },
    v: [-1, -1, -1, -1, -1, -1, -1, -1, 2, -1, -1, -1, 3, -1, -1, -1],
    passos: [
      { fala: "A pista diz quantas setas o barco segue até sair. Aqui é só 1. Para onde ela aponta?", ponha: [13, 2], pistas: [13], so: [13],
        errado: "Por ali o barco continua dentro do tabuleiro.", certo: "Uma seta e ele já está fora." },
      { fala: "Pista 3: depois desta seta, faltam 2. Qual vizinha vale 2?", ponha: [9, 3], pistas: [9], so: [5, 8, 9, 10, 13],
        errado: "A vizinha desse lado não vale 2.", certo: "Cada pista vale 1 a mais que a próxima casa do caminho." },
      { fala: "Pista ∞: o barco nunca sai. Qual vizinha também nunca sai?", ponha: [10, 0], pistas: [10], so: [6, 9, 10, 11, 14],
        v: [-1, 1, 2, -1, -1, 0, 3, -1, 2, 3, -1, -1, 3, 2, -1, -1],
        errado: "Por esse lado o barco acaba saindo.", certo: "De um ∞ só se vai para outro ∞." },
    ],
  },
  {
    id: "vez", antes: 0, nome: "Sua vez", resumo: "Metade do rio já está pronta",
    nivel: { n: 4, pistas: { 4: 1, 5: 255, 10: 3, 15: 1 }, solucao: [1, 2, 0, 3, 3, 0, 2, 1, 2, 3, 1, 0, 0, 1, 3, 2] },
    v: [1, 2, 0, 3, -1, -1, -1, -1, 2, -1, -1, -1, -1, 1, 3, -1],
    passos: [
      { fala: "Agora é com você. Metade já está pronta. Comece pelas pistas 1.", livre: true, certo: "Você já sabe jogar. Agora, o tabuleiro inteiro." },
    ],
  },
  {
    id: "anotar", antes: 3, nome: "Anotar", resumo: "Guarde as dúvidas em vez de decorar",
    nivel: { n: 4, pistas: { 12: 1, 13: 1 }, solucao: [2, 3, 0, 1, 1, 0, 3, 2, 0, 1, 2, 3, 3, 2, 1, 0] },
    v: [-1, -1, 0, 1, -1, -1, -1, -1, 0, 1, 2, 3, -1, -1, -1, 0],
    passos: [
      { fala: "Pista 1 no canto: o barco sai por baixo ou pela esquerda. Anote as duas setas.", anote: [12, [2, 3]], so: [12], pistas: [12],
        errado: "Por ali ele continua dentro do tabuleiro.", certo: "Anotação é só um lembrete. Não conta como resposta." },
      { fala: "Outra pista 1. Por onde o barco sai daqui?", ponha: [13, 2], pistas: [13], errado: "Por ali ele continua dentro do tabuleiro.",
        certo: "Viu? A seta para baixo sumiu da anotação ao lado, porque já está nesta linha." },
      { fala: "Então, no canto, só sobrou…", ponha: [12, 3], pistas: [12], errado: "Olhe a anotação que ficou.", certo: "No jogo, use o botão Anotar para escrever assim." },
    ],
  },
  {
    id: "redemoinho", antes: 8, nome: "O redemoinho", resumo: "Outro jeito de terminar a viagem",
    nivel: { n: 5, pistas: { 7: 0, 8: 1, 17: 4 }, solucao: [0, 1, 3, 2, 4, 2, 0, 4, 3, 1, 4, 2, 1, 0, 3, 3, 4, 0, 1, 2, 1, 3, 2, 4, 0] },
    v: [-1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, 1, 0, -1, -1, -1, 0, -1, -1, -1, -1, -1, -1, -1],
    passos: [
      { fala: "Agora há um redemoinho por linha e por coluna. Pista 0: nenhuma seta. O que fica aqui?", ponha: [7, 4], pistas: [7], so: [7],
        errado: "Com uma seta aqui, a pista já seria 1 ou mais.", certo: "Quem cai no redemoinho também terminou a viagem." },
      { fala: "Pista 1, mas longe da borda. Para onde esta seta aponta?", ponha: [8, 3], pistas: [8], so: [7, 8],
        errado: "Por ali o barco nem sai nem afunda.", certo: "Direto para o redemoinho." },
      { fala: "Solte o barco aqui e conte as setas.", toque: 17, tempo: 2600, certo: "4 setas até afundar. Por isso a pista é 4." },
      { fala: "Ache sempre os redemoinhos primeiro: um por linha e coluna. Onde fica o que falta?", toque: 23, procure: true,
        v: [-1, -1, -1, -1, 4, -1, -1, 4, 3, -1, 4, -1, 1, 0, -1, -1, 4, 0, -1, -1, -1, -1, -1, -1, -1], errado: "Essa linha ou coluna já tem o dela.", certo: "Sem ver número nenhum, só pela linha e pela coluna." },
    ],
  },
  {
    id: "cruzar", antes: 16, nome: "Cruzar duas pistas", resumo: "Quando uma sozinha não decide",
    nivel: { n: 4, pistas: { 1: 1, 5: 255 }, solucao: [1, 0, 3, 2, 0, 1, 2, 3, 2, 3, 0, 1, 3, 2, 1, 0] },
    v: [-1, -1, 3, 2, -1, -1, -1, 3, 2, 3, 0, 1, 3, -1, -1, -1],
    passos: [
      { fala: "Pista ∞: para baixo, o barco sairia. Para a esquerda, a seta repete na linha. Sobram para cima e para a direita.", leia: true, casas: [5], pistas: [5] },
      { fala: "A pista 1 de cima só sai para cima, e essa seta não se repete na coluna. Então aqui fica…", ponha: [5, 1], pistas: [1, 5], cruza: true, depois: { 6: 2 },
        errado: "Essa direção já foi descartada por uma das pistas.", certo: "Uma pista deixou duas setas. A outra cortou uma." },
    ],
  },
];
