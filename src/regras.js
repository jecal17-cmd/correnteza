// Regras puras da Correnteza: sem tela, sem estado. Usadas pelo jogo e pelos testes.
// Valores: -1 vazio, 0 cima, 1 direita, 2 baixo, 3 esquerda, 4 redemoinho.
export const VAZIO = -1, REDEMOINHO = 4, CICLO = 255;

export function proxima(n, j, seta) {
  const r = Math.floor(j / n) + [-1, 0, 1, 0][seta], c = (j % n) + [0, 1, 0, -1][seta];
  return r >= 0 && r < n && c >= 0 && c < n ? r * n + c : -1;
}

// Guarda o resultado de uma função de (n, j): a vizinhança de cada casa é pedida milhares de vezes por dica.
const guardar = (f) => { const g = []; return (n, j) => (g[n * 64 + j] ??= f(n, j)); };

export const linhaColuna = guardar((n, j) => {
  const r = Math.floor(j / n), c = j % n, s = [];
  for (let k = 0; k < n; k++) {
    if (k !== c) s.push(r * n + k);
    if (k !== r) s.push(k * n + c);
  }
  return s;
});

// Segue as setas a partir de `j`. fim: "sai", "redemoinho", "ciclo" ou "aberto" (parou numa casa vazia).
export function navegar(n, v, j) {
  const casas = [], visto = new Map();
  let a = j;
  while (a >= 0) {
    if (v[a] === VAZIO) return { casas, fim: "aberto", passos: casas.length, em: a };
    if (v[a] === REDEMOINHO) return { casas, fim: "redemoinho", passos: casas.length, em: a };
    if (visto.has(a)) return { casas, fim: "ciclo", passos: CICLO, volta: visto.get(a) };
    visto.set(a, casas.length);
    casas.push(a);
    a = proxima(n, a, v[a]);
  }
  return { casas, fim: "sai", passos: casas.length };
}

// Número que uma pista mostra nesta casa.
export const valorDaPista = (n, solucao, j) => navegar(n, solucao, j).passos;

export function estadoPista(n, v, j, pista) {
  const r = navegar(n, v, j);
  if (r.fim === "aberto") return r.passos > pista ? "erro" : "aberta";   // já andou mais do que devia
  return r.passos === pista ? "ok" : "erro";
}

export function conferir({ n, pistas }, v) {
  const repetidas = new Set();
  v.forEach((x, j) => { if (x !== VAZIO) for (const k of linhaColuna(n, j)) if (v[k] === x) repetidas.add(j); });
  const estados = {};
  for (const [j, p] of Object.entries(pistas)) estados[j] = estadoPista(n, v, +j, p);
  const completo = v.every((x) => x !== VAZIO);
  return { repetidas, estados, completo, ok: completo && !repetidas.size && Object.values(estados).every((e) => e === "ok") };
}

// Casa que já vem pronta no começo do nível não muda.
export const editavel = ({ dadas }, j) => !dadas?.includes(j);
