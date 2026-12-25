import assert from "node:assert/strict";
import { test } from "node:test";
import { motivos } from "../src/logica.js";
import { ler } from "../src/acervo.js";
import { ENIGMAS } from "../src/enigmas.js";
import { DIARIOS, NIVEIS } from "../src/niveis.js";
import { conferir, estadoPista, linhaColuna, navegar, CICLO, VAZIO } from "../src/regras.js";

const VALORES = (n) => (n > 4 ? [0, 1, 2, 3, 4] : [0, 1, 2, 3]);
const cabe = () => true;

// Parte das casas prontas. Conta soluções (para em 2) tentando valor por valor, a casa com menos opções primeiro.
function contar(nivel) {
  const { n, pistas } = nivel, v = nivel.solucao.map((x, j) => (nivel.dadas.includes(j) ? x : VAZIO)), ps = Object.entries(pistas).map(([j, p]) => [+j, p]);
  let achou = 0;
  const livre = (j) => { const u = new Set(linhaColuna(n, j).map((k) => v[k])); return VALORES(n).filter((x) => !u.has(x)); };
  (function rec(falta) {
    if (achou > 1) return;
    if (!falta) { achou++; return; }
    let casa = -1, ops = null;
    for (let j = 0; j < n * n; j++) if (v[j] === VAZIO) { const o = livre(j); if (!ops || o.length < ops.length || (o.length === ops.length && pistas[j] !== undefined && pistas[casa] === undefined)) { casa = j; ops = o; } }
    for (const x of ops) {
      v[casa] = x;
      if (ps.every(([j, p]) => estadoPista(n, v, j, p) !== "erro" && cabe(n, v, j, p))) rec(falta - 1);
      v[casa] = VAZIO;
    }
  })(v.filter((x) => x === VAZIO).length);
  return achou;
}

test("sai, cai no redemoinho ou gira para sempre", () => {
  assert.deepEqual(navegar(2, [1, 1, VAZIO, VAZIO], 0), { casas: [0, 1], fim: "sai", passos: 2 });
  assert.equal(navegar(2, [1, 4, VAZIO, VAZIO], 0).fim, "redemoinho");
  assert.equal(navegar(2, [1, 2, 0, 3], 0).passos, CICLO);
  assert.equal(navegar(2, [1, VAZIO, VAZIO, VAZIO], 0).fim, "aberto");
});

// Enigmas depois da trilha: um a cada 25 (todos, com TUDO=1). As outras provas deles estão em enigmas.test.mjs.
const ENIGMA = ENIGMAS.flatMap(({ n, casas }, c) => casas.match(new RegExp(`.{${n * n}}`, "g")).map((t, q) => [`capítulo ${c + 1}, enigma ${q + 9}`, t, n])).filter((_, q) => process.env.TUDO || q % 25 === 7).map(([nome, t, n]) => [nome, ler(n, t)]);
const TODOS = [...NIVEIS.map((v, i) => [`nível ${i + 1}`, v]), ...DIARIOS.map((v, i) => [`diário ${i + 1}`, v]), ...ENIGMA];

test("toda solução gravada passa nas regras", () => {
  for (const [nome, nivel] of TODOS) assert.ok(conferir(nivel, nivel.solucao).ok, nome);
});

test("cada nível tem uma única solução (busca independente do gerador)", () => {
  for (const [nome, nivel] of TODOS) assert.equal(contar(nivel), 1, nome);
});

test("nenhum nível se repete", () => {
  assert.equal(new Set(TODOS.map(([, v]) => JSON.stringify([v.pistas, v.solucao]))).size, TODOS.length);
});

test("nenhum motivo pede valor zero ou negativo", () => {
  for (const [nome, nivel] of TODOS) for (let vez = 0; vez < 10; vez++) {
    const v = nivel.solucao.map((x, j) => (nivel.dadas.includes(j) || Math.random() < vez / 14 ? x : VAZIO)), porque = motivos(nivel, v);
    for (let j = 0; j < v.length; j++) if (v[j] === VAZIO) for (const x of VALORES(nivel.n)) assert.doesNotMatch(porque(j, x)?.texto ?? "", /(valer|vale|daria) (-|0 )|undefined|NaN|255/, `${nome}, casa ${j}`);
  }
});

test("antes do 5×5, nenhum motivo de dica fala em redemoinho", () => {
  for (const [nome, nivel] of TODOS.filter(([, x]) => x.n < 5)) for (let vez = 0; vez < 30; vez++) {
    const v = nivel.solucao.map((x, j) => (nivel.dadas.includes(j) || Math.random() < vez / 40 ? x : VAZIO)), porque = motivos(nivel, v);
    for (let j = 0; j < v.length; j++) if (v[j] === VAZIO) for (const x of VALORES(nivel.n)) assert.doesNotMatch(porque(j, x)?.texto ?? "", /redemoinho|afund/, `${nome}, casa ${j}`);
  }
});
