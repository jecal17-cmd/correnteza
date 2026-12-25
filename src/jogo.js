// Liga as peças da Correnteza: níveis, regras, visual, textos e sons.
import { AULAS } from "./aulas.js";
import { iniciar } from "./base.js";
import { cena } from "./cena.js";
import { ENIGMAS } from "./enigmas.js";
import * as logica from "./logica.js";
import { NIVEIS, DIARIOS } from "./niveis.js";
import * as regras from "./regras.js";
import { SETA, Visual, img, pronto } from "./visual.js";

const fontes = document.fonts.load("700 30px 'Fredoka Variable'").catch(() => {});
const NOMES = ["para cima", "para a direita", "para baixo", "para a esquerda", "redemoinho"];

iniciar({
  id: "correnteza",
  NIVEIS, ENIGMAS, DIARIOS, AULAS, regras, logica, Visual, cena,
  pronto: Promise.all([pronto, fontes]),
  anota: true,
  capitulos: [
    { nome: "Riacho", de: 0, ate: 7, texto: "Quatro direções, uma de cada por linha e coluna." },
    { nome: "Rio", de: 8, ate: 15, texto: "O redemoinho entra em cena. No começo, parte do rio já vem pronta." },
    { nome: "Mar aberto", de: 16, ate: 23, texto: "Às vezes uma pista só não decide: junte duas." },
  ],
  licoes: {
    0: "Comece pela casa em destaque. Se travar, toque em Dica: ela mostra o porquê.",
    1: "A pista ∞ nunca sai. Se a seta apontasse para fora, sairia, então essa direção está descartada.",
    2: "Preencha uma casa com pista e toque nela: o barquinho mostra o caminho e conta as setas.",
    3: "A pista vale 1 a mais que a da casa para onde a seta aponta.",
    8: "Ache primeiro os redemoinhos: há um por linha e um por coluna.",
    10: "Em vez de perguntar o que vai na casa, pergunte: onde cabe o redemoinho desta linha?",
    16: "Daqui em diante, às vezes uma pista só não basta. Procure duas perto da mesma casa.",
  },
  textos: {
    comeco: "Toque numa casa vazia e escolha a direção.",
    repetida: "Direção repetida na linha ou na coluna.",
    fixa: "Esta casa não muda.",
    fim: "Todos os barcos chegaram aonde deviam.",
  },
  teclas: (n) => [
    ...[0, 1, 2, 3].map((v) => ({ v, nome: "Seta " + NOMES[v], html: `<svg class="seta" viewBox="-50 -50 100 100" style="transform:rotate(${v * 90}deg)"><path d="${SETA}"/></svg>` })),
    ...(n > 4 ? [{ v: 4, nome: "Redemoinho", html: `<img src="${img.redemoinho.src}" alt="">` }] : []),
  ],
  atalho: (tecla, n) => { const v = "wdsar".indexOf(tecla.toLowerCase()); return v >= 0 && v < Math.max(4, n) && (v < 4 || n > 4) ? v : undefined; },
  palavras: { pista: "a pista", pistas: "as pistas", peca: (v) => (v === 4 ? "o redemoinho" : `a seta ${NOMES[v]}`) },
  pistaTexto: (p) => (p === regras.CICLO ? "∞" : String(p)),
  valorTexto: (v) => (v === 4 ? "redemoinho" : "seta " + NOMES[v]),
  lerCasa(nivel, v, j) {
    const p = nivel.pistas[j];
    if (p === undefined) {                                  // sem número: só importa se uma pista já chega até aqui
      const k = v[j] === regras.VAZIO ? logica.valores(nivel, v).get(j)?.vale : undefined;
      if (k === undefined) return "Nenhuma pista passa por aqui agora. O barco é livre: só não repita na linha nem na coluna.";
      if (k !== regras.CICLO && (k < 0 || (k === 0 && nivel.n < 5))) return "O barco chega aqui já com mais setas do que a pista manda: confira o caminho.";
      return k === regras.CICLO ? `Um caminho ∞ chega até aqui: o barco não pode sair${nivel.n > 4 ? " nem afundar" : ""}.` : k === 0 ? "Uma pista acaba exatamente aqui: é o lugar de um redemoinho." : `O caminho de uma pista chega até aqui e ainda precisa de ${k === 1 ? "1 seta" : k + " setas"}.`;
    }
    if (p === regras.CICLO) return "Pista ∞: quem parte daqui nunca sai do tabuleiro.";
    if (p === 0) return "Pista 0: aqui fica um redemoinho.";
    if (p === 1) return `Pista 1: uma seta só e o barco já sai${nivel.n > 4 ? " ou cai no redemoinho" : ""}.`;
    return `Pista ${p}: o barco segue ${p} setas até sair${nivel.n > 4 ? " ou cair no redemoinho" : ""}.`;
  },
  sons: {
    colocar: (v) => (v === 4 ? [[520, 0, 0.5, 0.1, "sine", 130]] : [[300, 0, 0.16, 0.12, "sine", 620], [700, 0.13, 0.1, 0.06, "sine", 900]]),
    apagar: () => [[420, 0, 0.14, 0.09, "sine", 200]],
    tocar: () => [[480, 0, 0.08, 0.06, "sine", 640]],
    nota: () => [[620, 0, 0.05, 0.06, "triangle"]],
    dica: () => [[660, 0, 0.14, 0.09], [990, 0.1, 0.2, 0.08]],
    vitoria: () => [392, 523, 659, 784, 1047].map((f, i) => [f, i * 0.12, 0.55, 0.12, "triangle"]),
  },
  demo: {
    nivel: { n: 3, pistas: { 0: 1, 5: 6, 7: 0 }, solucao: Array(9).fill(0) },
    v: [0, 2, 3, 2, 3, 0, 1, 4, 2],
    casas: [5, 0, 7],
    tempo: 5.4,
    falas: ["Conte as setas que o barco segue até o redemoinho.", "Uma seta e o barco já saiu: pista 1.", "O próprio redemoinho: pista 0."],
  },
});
