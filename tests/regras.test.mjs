import assert from "node:assert/strict";
import { test } from "node:test";
import { DIARIOS, NIVEIS } from "../src/niveis.js";
import { conferir, estadoPista, linhaColuna, navegar, CICLO, VAZIO } from "../src/regras.js";

const VALORES = (n) => (n > 4 ? [0, 1, 2, 3, 4] : [0, 1, 2, 3]);
const cabe = () => true;

// Conta soluções (para em 2) tentando valor por valor, a casa com menos opções primeiro.
function contar(nivel) {
  const { n, pistas } = nivel, v = Array(n * n).fill(VAZIO), ps = Object.entries(pistas).map(([j, p]) => [+j, p]);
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
  })(n * n);
  return achou;
}

test("sai, cai no redemoinho ou gira para sempre", () => {
  assert.deepEqual(navegar(2, [1, 1, VAZIO, VAZIO], 0), { casas: [0, 1], fim: "sai", passos: 2 });
  assert.equal(navegar(2, [1, 4, VAZIO, VAZIO], 0).fim, "redemoinho");
  assert.equal(navegar(2, [1, 2, 0, 3], 0).passos, CICLO);
  assert.equal(navegar(2, [1, VAZIO, VAZIO, VAZIO], 0).fim, "aberto");
});

const TODOS = [...NIVEIS.map((v, i) => [`nível ${i + 1}`, v]), ...DIARIOS.map((v, i) => [`diário ${i + 1}`, v])];

test("toda solução gravada passa nas regras", () => {
  for (const [nome, nivel] of TODOS) assert.ok(conferir(nivel, nivel.solucao).ok, nome);
});

test("cada nível tem uma única solução (busca independente do gerador)", () => {
  for (const [nome, nivel] of TODOS) assert.equal(contar(nivel), 1, nome);
});

test("as dicas apontam casas e pistas que existem", () => {
  for (const [nome, nivel] of TODOS) for (const [casa, pistas] of nivel.dicas) {
    assert.ok(casa >= 0 && casa < nivel.n ** 2, nome);
    for (const p of pistas) assert.ok(nivel.pistas[p] !== undefined, nome);
  }
});

test("nenhum nível se repete", () => {
  assert.equal(new Set(TODOS.map(([, v]) => JSON.stringify([v.pistas, v.solucao]))).size, TODOS.length);
});
