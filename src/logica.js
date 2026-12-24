// Lógica que dá para ver no tabuleiro: diz por que cada opção não serve e quais jogadas já se explicam.
// Nunca supõe um valor para testar o que acontece depois. O jogo usa para as dicas; os testes, para provar
// que nenhum nível exige chute. Sem tela.
import { jogadasLatinas, repetida } from "./deducao.js";
import { CICLO, proxima, REDEMOINHO, VAZIO } from "./regras.js";

const setas = (k) => (k === 1 ? "1 seta" : `${k} setas`);

// Segue o que já está colocado a partir de `j`: até onde vai, quantas setas andou e se acabou.
function seguir(n, v, j) {
  const casas = [];
  while (true) {
    if (v[j] === VAZIO) return { casas, fim: "vazia", em: j };
    if (v[j] === REDEMOINHO) return { casas, fim: "redemoinho", em: j };
    if (casas.includes(j)) return { casas, fim: "gira", em: j };
    casas.push(j);
    const b = proxima(n, j, v[j]);
    if (b < 0) return { casas, fim: "sai", em: j };
    j = b;
  }
}

// Quanto vale cada casa que uma pista já alcança: a da pista e as seguintes no caminho conhecido.
export function valores({ n, pistas }, v) {
  const vale = new Map();
  for (const [k, p] of Object.entries(pistas)) vale.set(+k, { vale: p, pista: +k });
  for (const [k, p] of Object.entries(pistas)) {
    const c = seguir(n, v, +k), lista = c.fim === "vazia" ? [...c.casas, c.em] : c.casas;
    lista.forEach((j, i) => { if (!vale.has(j)) vale.set(j, { vale: p === CICLO ? CICLO : p - i, pista: +k }); });
  }
  return vale;
}

// Por que `x` não pode ficar em `j`? Devolve { texto, repete? , pista? } ou null.
function criarMotivo(nivel, v) {
  const { n } = nivel, vale = valores(nivel, v);
  return (j, x) => {
    const k = repetida(n, v, j, x);
    if (k !== undefined) return { repete: true, texto: Math.floor(k / n) === Math.floor(j / n) ? "já está na linha" : "já está na coluna" };
    const m = vale.get(j);
    if (!m) return null;                                    // nenhuma pista passa por aqui: o caminho do barco é livre
    const p = m.vale, nao = (texto) => ({ pista: m.pista, texto }), quer = p === CICLO ? "precisa girar para sempre" : `precisa valer ${p}`;
    if (x === REDEMOINHO) return p === 0 ? null : nao(`acabaria aqui, e a casa ${quer}`);
    if (p === 0) return nao("aqui a viagem já tem de acabar");
    const b = proxima(n, j, x);
    if (b < 0) return p === 1 ? null : nao(`sai com 1 seta, e a casa ${quer}`);
    const falta = p === CICLO ? CICLO : p - 1, q = vale.get(b)?.vale;
    if (q !== undefined) return q === falta ? null : nao(q === CICLO ? `entra num caminho ∞, e a casa ${quer}` : p === CICLO ? `leva a uma casa que vale ${q}: a viagem acabaria` : `leva a uma casa que vale ${q}: daria ${setas(q + 1)}, e a casa ${quer}`);
    const w = [...v];
    w[j] = x;
    const c = seguir(n, w, b), andou = c.casas.length + 1;
    if (c.fim === "gira" || c.casas.includes(j)) return p === CICLO ? null : nao(`gira para sempre, e a casa ${quer}`);
    if (c.fim !== "vazia") return andou === p ? null : nao(`${c.fim === "sai" ? "sai" : "cai no redemoinho"} com ${setas(andou)}, e a casa ${quer}`);
    // o caminho para numa casa vazia, que precisaria valer o que falta
    if (p === CICLO) return null;
    const u = c.em, resto = p - andou, dela = vale.get(u)?.vale;
    if (dela !== undefined) return dela === resto ? null : nao(dela === CICLO ? `entra num caminho ∞, e a casa ${quer}` : `leva a uma casa que vale ${dela}: daria ${setas(andou + dela)}, e a casa ${quer}`);
    if (resto < 0) return nao(`já passa de ${setas(p)}`);
    if (resto === 0) return podeSerRedemoinho(u, w) ? null : nao(n < 5 ? `ainda não sai do tabuleiro: daria mais de ${setas(p)}` : "depois dela teria de haver um redemoinho, e ali não cabe");
    if (resto === 1 && ![0, 1, 2, 3].some((d) => repetida(n, w, u, d) === undefined && (proxima(n, u, d) < 0 || w[proxima(n, u, d)] === REDEMOINHO || podeSerRedemoinho(proxima(n, u, d), w)))) return nao(`a casa seguinte teria de valer 1, e dali o barco não sai${n < 5 ? "" : " nem afunda"}`);
    return null;
  };
  function podeSerRedemoinho(u, w) { return n === 5 && w[u] === VAZIO && !(vale.get(u)?.vale > 0) && repetida(n, w, u, REDEMOINHO) === undefined; }
}

export function jogadas(nivel, v) {
  return jogadasLatinas(nivel.n, v, Array.from({ length: nivel.n }, (_, i) => i), criarMotivo(nivel, v));
}
export const motivos = criarMotivo;
export const dispensa = () => false;
