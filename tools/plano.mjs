// Medida de cada nível: a ajuda diminui e o raciocínio cresce, um passo por vez.
//   dadas     casas prontas no começo
//   teto      raciocínio mais difícil permitido: 1 linha e coluna, 2 seguir uma pista, 3 só cabe aqui,
//             4 juntar pistas
//   treina    raciocínio que o nível precisa exigir (0: nenhum em especial)
//   comPista  parte mínima das jogadas que depende de pista, para não virar só "não repita"
//   largura, aperto, folga    em até `aperto` momentos pode haver menos de `largura` casas decidíveis; para isso
//                             entram até `folga` pistas a mais
//   pistas, alta              acima disso, há pistas demais ou pistas altas demais
import { CICLO, valorDaPista } from "../src/regras.js";

export const pistaDe = ({ n, solucao }, j) => valorDaPista(n, solucao, j);
export const simpatia = (p) => (p === CICLO ? -4 : -Math.abs(p - 1));   // 1 e 0 são as mais fáceis; as longas, as piores
export const podeDar = () => true;

const DADAS = [2, 2, 1, 1, 1, 0, 0, 0,  5, 4, 4, 3, 3, 2, 2, 1,  3, 2, 2, 1, 1, 1, 0, 0];
const TETO = [2, 2, 2, 2, 2, 3, 3, 3,  2, 2, 3, 3, 3, 3, 3, 3,  4, 4, 4, 4, 4, 4, 4, 4];
const base = (n) => ({ pistas: { 4: 7, 5: 11 }[n], alta: 4 });
export const TENTATIVAS = () => 300;
export const planoNivel = (i) => ({
  ...base(i < 8 ? 4 : 5), dadas: DADAS[i], teto: TETO[i], treina: TETO[i] > 2 ? TETO[i] : 0, comPista: 0.42,
  largura: 2, aperto: [0, 0, 1, 1, 2, 3, 4, 5][i % 8], folga: 2,
});
export const planoDiario = ({ n }) => ({ ...base(n), dadas: 2, teto: 4, treina: 4, comPista: 0.42, largura: 2, aperto: 3, folga: 2 });

// Para tools/gerar_enigmas.mjs: nota máxima de um enigma (0 é o plano à risca) e como sortear uma solução.
export const LIMITE = 0;
export const novaSolucao = (n, { latino }) => latino();
