// Resolve como uma pessoa começando: segue o que já está no tabuleiro a partir de uma pista e pergunta
// para onde pode ir a próxima seta. Se este resolvedor chega ao fim, ninguém precisa imaginar o caminho inteiro.
import { CICLO, conferir, linhaColuna, navegar, proxima, REDEMOINHO } from "../src/regras.js";

export const CAPITULOS_SUAVES = 15;                         // último nível de "uma pista por vez" (Riacho e Rio)
export const FOLGA = [1, 1, 1, 1];                          // pistas a mais nos primeiros níveis
export const pistaDe = ({ n, solucao }, j) => navegar(n, solucao, j).passos;
export const simpatia = (p) => (p === CICLO ? -4 : -Math.abs(p - 1));   // 1 e 0 são as mais fáceis; as longas, as piores

export function resolver({ n, pistas }) {
  const n2 = n * n, cand = Array.from({ length: n2 }, () => new Set(Array.from({ length: n }, (_, i) => i)));
  const usou = cand.map(() => new Set()), dicas = [], feitas = new Set();
  let passos = 0;
  const ps = Object.entries(pistas).map(([j, p]) => [+j, p]).sort((x, y) => simpatia(y[1]) - simpatia(x[1]));

  function linhas() {                                       // linha e coluna: o que sobra na casa, ou o único lugar de uma seta
    let mudou = true;
    while (mudou) {
      mudou = false;
      for (let j = 0; j < n2; j++) {
        const viz = linhaColuna(n, j);
        if (cand[j].size > 1) for (const x of cand[j]) {
          const [lin, col] = [viz.filter((k) => Math.floor(k / n) === Math.floor(j / n)), viz.filter((k) => k % n === j % n)];
          if (!lin.some((k) => cand[k].has(x)) || !col.some((k) => cand[k].has(x))) { cand[j] = new Set([x]); mudou = true; break; }
        }
        if (cand[j].size === 1) {
          const [x] = cand[j];
          if (!feitas.has(j)) { feitas.add(j); dicas.push([j, [...usou[j]].sort((a, b) => a - b)]); }
          for (const k of viz) if (cand[k].delete(x)) mudou = true;
        }
      }
    }
  }
  const sai = (j) => [0, 1, 2, 3].some((d) => cand[j].has(d) && proxima(n, j, d) < 0);
  // o barco chegou à casa `b`, que ainda não se conhece: dá para faltarem `r` setas daqui?
  function cabe(b, r) {
    if (pistas[b] !== undefined) return pistas[b] === r;
    if (r === CICLO) return [...cand[b]].some((d) => d !== REDEMOINHO && proxima(n, b, d) >= 0);
    if (r === 0) return cand[b].has(REDEMOINHO);
    if (r === 1) return sai(b) || [0, 1, 2, 3].some((d) => cand[b].has(d) && proxima(n, b, d) >= 0 && cand[proxima(n, b, d)].has(REDEMOINHO));
    return r > 0;
  }
  function aplicar(a, p) {
    let u = a, r = p;
    const visto = new Set();
    while (cand[u].size === 1) {                            // anda pelas setas já conhecidas
      const [d] = cand[u];
      if (d === REDEMOINHO || visto.has(u)) return false;
      visto.add(u);
      u = proxima(n, u, d);
      if (u < 0) return false;
      if (r !== CICLO) r--;
    }
    const fica = new Set([...cand[u]].filter((d) => {
      if (d === REDEMOINHO) return r === 0;
      if (r === 0) return false;
      const b = proxima(n, u, d), resto = r === CICLO ? CICLO : r - 1;
      if (b < 0) return resto === 0;
      if (visto.has(b)) return resto === CICLO;
      return cabe(b, resto);
    }));
    if (fica.size === cand[u].size) return false;
    cand[u] = fica; usou[u].add(a);
    return true;
  }

  linhas();
  for (let i = 0; i < ps.length; i++) if (aplicar(...ps[i])) { passos++; linhas(); i = -1; }
  const falta = cand.reduce((s, c) => s + c.size - 1, 0);
  if (!falta && !conferir({ n, pistas }, cand.map((c) => [...c][0])).ok) throw new Error("chegou a uma solução errada");
  return { falta, passos, dicas };
}
