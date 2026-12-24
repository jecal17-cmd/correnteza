// Água de papel, setas de espuma e o barquinho. Só desenha; as regras estão em regras.js.
import { Quadro, carregar, limitar, quique, sorteio, suave } from "./quadro.js";
import { navegar, CICLO, REDEMOINHO, VAZIO } from "./regras.js";
import barco from "../assets/barco.webp";
import boia from "../assets/boia.webp";
import farol from "../assets/farol.webp";
import pedras from "../assets/pedras.webp";
import peixe from "../assets/peixe.webp";
import redemoinho from "../assets/redemoinho.webp";
import seta from "../assets/seta.webp";
import vitoria_regia from "../assets/vitoria_regia.webp";

export const { img, pronto } = carregar({ barco, boia, farol, pedras, peixe, redemoinho, seta, vitoria_regia });

// seta de papel apontando para cima, num quadro de 100 por 100
export const SETA = "M0-38 34 0Q37 5 30 5H13V32Q13 38 7 38H-7Q-13 38-13 32V5H-30Q-37 5-34 0Z";
const PASSO = 0.42;                         // segundos por casa
const DX = [0, 1, 0, -1], DY = [-1, 0, 1, 0];
const PAPEL = ["#ff7a35", "#fff", "#8fd6d6", "#0e4a5c", "#ffb37d"];

export class Visual extends Quadro {
  constructor(...a) {
    super(...a);
    this.mini = !!a[3];
    this.fonte = '"Fredoka Variable", sans-serif';
    this.nasceu = this.nivel.solucao.map(() => -9);
    this.giro = this.nivel.solucao.map(() => 0);
    this.viagens = [];
    this.forma = new Path2D(SETA);
    const r = sorteio(19 + this.n);
    this.riscos = this.nivel.solucao.map(() => Array.from({ length: 4 }, () => [0.16 + r() * 0.68, r(), 0.5 + r() * 0.6]));
    this.borda = Array.from({ length: 64 }, () => r());
  }
  medir(larg, alt) {
    const n = this.n, m = this.mini ? 0.5 : 0.62, c = Math.min(larg / (n + m * 2), alt / (n + m * 2), 92);
    this.c = c; this.m = m * c;
    return this.dimensionar((n + m * 2) * c, (n + m * 2) * c);
  }
  casa(j) { return { x: this.m + (j % this.n) * this.c, y: this.m + Math.floor(j / this.n) * this.c, w: this.c, h: this.c }; }
  meio(j) { const r = this.casa(j); return [r.x + this.c / 2, r.y + this.c / 2]; }

  por(e) {
    super.por(e);
    e.v.forEach((x, j) => {
      if (x === (this.antes?.v[j] ?? VAZIO)) return;
      this.nasceu[j] = this.t;
      if (x >= 0 && x < REDEMOINHO) { const alvo = x * Math.PI / 2; let d = (alvo - this.giro[j]) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; this.giro[j] = this.antes?.v[j] >= 0 ? alvo - d : alvo - 1.2; }
    });
    if (this.festa === undefined) {
      if (e.sel < 0 || e.v[e.sel] === VAZIO) this.viagens = [];
      else if (this.viagens[0]) this.viagens = [{ ...this.viagens[0], ...navegar(this.n, e.v, e.sel) }];
    }
  }
  animar(j) {
    this.viagens = this.e.sel === j && this.e.v[j] !== VAZIO ? [{ de: j, t0: this.t + 0.15, conta: this.nivel.pistas[j] !== undefined || !Object.keys(this.nivel.pistas).length, ...navegar(this.n, this.e.v, j) }] : [];
  }
  vitoria() {
    this.festa = this.t;
    const r = sorteio(7), ordem = this.e.v.map((_, j) => j).filter((j) => this.e.v[j] < REDEMOINHO).sort(() => r() - 0.5).slice(0, 5);
    this.viagens = ordem.map((j, i) => ({ de: j, t0: this.t + i * 0.25, ...navegar(this.n, this.e.v, j) }));
    this.soltar(Array.from({ length: 70 }, (_, i) => ({ t0: this.t + r() * 1.2, x: r() * this.w, y: -10 - r() * 30, vx: (r() - 0.5) * 50, vy: 60 + r() * 80, g: 60, r: 4 + r() * 4, vida: 3.4, papel: true, giro: r() * 6, gira: 2 + r() * 4, cor: PAPEL[i % 5] })));
  }

  // folha de papel recortada com borda ondulada
  folha(recuo, cor, semente) {
    const { g, w, h, c } = this, lados = 13, amp = c * 0.055, p = [];
    const o = (i) => (this.borda[(i * 7 + semente) % 64] - 0.5) * 2 * amp;
    for (let i = 0; i < lados; i++) p.push([recuo + ((w - 2 * recuo) * i) / lados, recuo + o(i)]);
    for (let i = 0; i < lados; i++) p.push([w - recuo + o(i + 13), recuo + ((h - 2 * recuo) * i) / lados]);
    for (let i = 0; i < lados; i++) p.push([w - recuo - ((w - 2 * recuo) * i) / lados, h - recuo + o(i + 26)]);
    for (let i = 0; i < lados; i++) p.push([recuo + o(i + 39), h - recuo - ((h - 2 * recuo) * i) / lados]);
    g.beginPath();
    p.forEach(([x, y], i) => { const [a, b] = p[(i + 1) % p.length]; g[i ? "quadraticCurveTo" : "moveTo"](...(i ? [x, y, (x + a) / 2, (y + b) / 2] : [(x + a) / 2, (y + b) / 2])); });
    g.closePath(); g.fillStyle = cor; g.fill();
  }

  desenhar() {
    const { g, n, c, m, e, t } = this;
    this.folha(c * 0.1, "#4ba6b1", 3); this.folha(c * 0.22, "#2b8797", 11); this.folha(c * 0.36, "#166a7c", 29);
    if (!this.mini) this.peixinho();
    g.fillStyle = "#0b4254"; this.caixa(m - c * 0.05, m - c * 0.05, n * c + c * 0.1, n * c + c * 0.1, c * 0.16); g.fill();
    for (let j = 0; j < n * n; j++) this.agua(j);
    this.rastro();
    if (!this.mini) {
      this.sprite(img.pedras, m * 0.55, m * 0.6, c * 0.62); this.sprite(img.vitoria_regia, this.w - m * 0.55, m * 0.58, c * 0.6, Math.sin(t * 0.5) * 0.15);
      this.sprite(img.farol, m * 0.55, this.h - m * 0.57, c * 0.62); this.sprite(img.boia, this.w - m * 0.58, this.h - m * 0.6 + Math.sin(t * 1.4) * 2, c * 0.5, Math.sin(t) * 0.1);
    }
    for (let j = 0; j < n * n; j++) this.marcaPista(j);
    this.contornos();
    for (const b of this.viagens) this.barquinho(b);
    this.andarParticulas();
  }

  agua(j) {
    const { g, c, e, t } = this, { x, y } = this.casa(j), v = e.v[j], f = c * 0.028, nasc = t - this.nasceu[j];
    this.caixa(x + f, y + f, c - 2 * f, c - 2 * f, c * 0.13);
    g.fillStyle = v === VAZIO ? "#c4e6e4" : v === REDEMOINHO ? "#0e5063" : "#1f7e90"; g.fill();
    if (v === VAZIO) {
      g.strokeStyle = "rgba(20,100,116,.35)"; g.lineWidth = 1.5;
      for (const k of [0.36, 0.64]) { g.beginPath(); for (let a = 0; a <= 8; a++) { const px = x + c * (0.24 + a * 0.065), py = y + c * k + Math.sin(a * 1.3 + t * 1.2 + j) * c * 0.022; g[a ? "lineTo" : "moveTo"](px, py); } if (!e.notas[j]) g.stroke(); }
      this.notas(j, x, y);
      return;
    }
    if (v === REDEMOINHO) {
      const k = this.calmo ? 1 : quique(nasc / 0.5);
      this.sprite(img.redemoinho, x + c / 2, y + c / 2, c * 0.84 * Math.max(0.05, k), this.calmo ? 0 : -t * 1.5);
    } else {
      const alvo = v * Math.PI / 2;
      this.giro[j] = this.calmo ? alvo : this.giro[j] + (alvo - this.giro[j]) * Math.min(1, this.dt * 12);
      g.save(); g.clip();
      g.translate(x + c / 2, y + c / 2); g.rotate(this.giro[j]);
      g.lineCap = "round";
      for (const [a, b, vel] of this.riscos[j]) {           // riscos de corrente correm no sentido da seta
        const s = this.calmo ? b : (b + t * vel * 0.75) % 1, py = c * (0.62 - s * 1.24), px = (a - 0.5) * c;
        g.strokeStyle = `rgba(190,236,238,${0.6 * Math.sin(s * Math.PI)})`; g.lineWidth = c * 0.03;
        g.beginPath(); g.moveTo(px, py); g.lineTo(px, py + c * 0.2); g.stroke();
      }
      const k = this.calmo ? 1 : Math.max(0.05, quique(nasc / 0.4)), balanco = this.calmo ? 0 : Math.sin(t * 2.4 + j) * c * 0.018;
      this.sprite(img.seta, 0, balanco * 2, c * 0.98 * k, 0, 0.5, true);
      g.translate(0, balanco); g.scale(c * 0.0078 * k, c * 0.0078 * k);
      g.lineJoin = "round";
      g.save(); g.rotate(-this.giro[j]); g.translate(0, 5); g.rotate(this.giro[j]); g.fillStyle = "rgba(5,44,58,.5)"; g.fill(this.forma); g.restore();
      g.strokeStyle = "#0d5265"; g.lineWidth = 7; g.stroke(this.forma);
      g.fillStyle = "#fffdf4"; g.fill(this.forma);
      g.restore();
    }
    if (e.repetidas.has(j)) { g.fillStyle = "rgba(224,54,36,.5)"; this.caixa(x + f, y + f, c - 2 * f, c - 2 * f, c * 0.13); g.fill(); }
  }

  notas(j, x, y) {                          // setas pequenas, cada uma no lado para onde aponta
    const m = this.e.notas[j], { g, c } = this;
    if (!m) return;
    const cx = x + c * 0.55, cy = y + c * 0.57, k = c * 0.0031, longe = c * 0.235;
    for (let v = 0; v < 4; v++) if (m & (1 << v)) {
      g.save();
      g.translate(cx + DX[v] * longe, cy + DY[v] * longe); g.rotate(v * Math.PI / 2); g.scale(k, k);
      g.fillStyle = "#0d5265"; g.fill(this.forma);
      g.restore();
    }
    if (m & (1 << REDEMOINHO)) this.sprite(img.redemoinho, cx, cy, c * 0.24);
  }

  marcaPista(j) {
    const r = this.casa(j);
    this.cadeado(j, r.x + this.c * 0.17, r.y + this.c * 0.82, this.c * 0.2);
    const p = this.nivel.pistas[j];
    if (p === undefined) return;
    const { g, c, e } = this, { x, y } = this.casa(j), est = e.estados[j], h = Math.max(20, c * 0.34), w = p === CICLO ? h * 1.25 : h * (p > 9 ? 1.25 : 1), foco = e.foco?.pistas.includes(j);
    this.caixa(x - c * 0.01, y - c * 0.01, w, h, [c * 0.13, 0, c * 0.13, 0]);
    g.fillStyle = est === "erro" ? "#d8361f" : est === "ok" ? "#0a3a4a" : "#fffdf4"; g.fill();
    g.strokeStyle = foco ? "#ffd23f" : est === "aberta" ? "#0b4254" : "#fffdf4"; g.lineWidth = foco ? 3.5 : 1.6; g.stroke();
    this.texto(p === CICLO ? "∞" : p, x + w / 2 - c * 0.01, y + h * 0.53, h * (p === CICLO ? 0.95 : 0.74), est === "aberta" ? "#0b3b4b" : "#fff", null, 0, 700);
  }

  contornos() {
    const { g, c, e, t } = this, um = (j, cor, l) => { const q = this.casa(j); g.strokeStyle = cor; g.lineWidth = l; this.caixa(q.x + 1.5, q.y + 1.5, c - 3, c - 3, c * 0.12); g.stroke(); };
    for (const j of e.foco?.casas ?? []) um(j, e.foco.erro ? "#d8361f" : `rgba(255,210,63,${this.calmo ? 1 : 0.6 + 0.4 * Math.sin(t * 5)})`, 5);
    if (e.sel >= 0) { um(e.sel, "rgba(6,40,52,.6)", 6); um(e.sel, "#fff", 3); }
  }

  // posição do barco depois de `s` casas percorridas
  posicao(b, s) {
    const { casas, fim, volta } = b, L = casas.length, i = Math.floor(s), f = suave(s - i);
    const idx = (k) => (k < L ? k : fim === "ciclo" ? volta + ((k - volta) % (L - volta)) : -1);
    const a = idx(i);
    if (a < 0) return null;
    const [x, y] = this.meio(casas[a]), d = this.e.v[casas[a]];
    const p = idx(i + 1), dp = p >= 0 ? this.e.v[casas[p]] : d;
    let dif = (dp - d) * Math.PI / 2; if (dif > Math.PI) dif -= Math.PI * 2; if (dif < -Math.PI) dif += Math.PI * 2;
    return { x: x + DX[d] * this.c * f, y: y + DY[d] * this.c * f, giro: d * Math.PI / 2 + dif * suave((f - 0.55) / 0.45), dir: d };
  }

  barquinho(b) {
    const { c, t } = this, L = b.casas.length;
    if (!L) { if (b.conta && b.fim === "redemoinho") this.contar(b, 0, this.meio(b.de)); return; }
    const fimEm = b.fim === "ciclo" ? Infinity : L, pausa = 1.5;
    let s = this.calmo ? (b.fim === "ciclo" ? L : L - 0.01) : (t - b.t0) / PASSO;
    if (s < 0) s = 0;
    if (fimEm < Infinity && s > fimEm + pausa / PASSO) { b.t0 = t; b.deu = true; s = 0; }
    b.s = Math.min(s, fimEm);
    let p = this.posicao(b, Math.min(s, fimEm - 0.001)), alfa = 1, tam = c * 0.6;
    if (!p) return;
    if (s >= fimEm) {                                        // chegou: sai de cena, afunda no redemoinho ou para
      const k = limitar((s - fimEm) * PASSO / 0.7);
      if (b.fim === "sai") { alfa = 1 - k; p.x += DX[p.dir] * c * 0.2 * k; p.y += DY[p.dir] * c * 0.2 * k; }
      if (b.fim === "redemoinho") { const [cx, cy] = this.meio(b.em); p.x = cx + Math.cos(k * 9) * c * 0.2 * (1 - k); p.y = cy + Math.sin(k * 9) * c * 0.2 * (1 - k); p.giro += k * 9; tam *= 1 - k * 0.9; alfa = 1 - k * k; }
    }
    if (this.calmo) alfa = 1;
    this.sprite(img.barco, p.x, p.y, tam, p.giro + (this.calmo ? 0 : Math.sin(t * 5) * 0.05), alfa, true);
    if (b.conta) this.contar(b, b.fim === "ciclo" && s >= L ? CICLO : Math.min(L, Math.floor(s) + (s % 1 > 0.5 || s >= fimEm ? 1 : 0)), [p.x, p.y]);
  }

  contar(b, qtd, [x, y]) {
    if (qtd === 0 && b.fim !== "redemoinho") return;
    const c = this.c, est = this.e.estados[b.de], fim = b.fim === "ciclo" ? qtd === CICLO : qtd >= b.casas.length && b.fim !== "aberto";
    this.etiqueta(qtd === CICLO ? "∞" : String(qtd), x + c * 0.36, y - c * 0.36, Math.max(14, c * 0.27), fim && est === "ok" ? "#0a6b52" : fim && est === "erro" ? "#d8361f" : "#ff7a35", fim && est ? "#fff" : "#3b1606");
  }

  rastro() {
    const { g, c } = this;
    g.lineCap = g.lineJoin = "round";
    for (const b of this.viagens) {
      if (!b.casas.length || b.s === undefined) continue;
      const ini = b.fim === "ciclo" ? Math.max(0, b.s - Math.max(3, b.casas.length - b.volta)) : 0;
      for (let k = 0; k < 2; k++) {
        g.beginPath();
        let ok = false;
        for (let s = ini; s <= b.s - 0.02; s += 0.12) { const p = this.posicao(b, Math.min(s, b.casas.length - 0.001 + (b.fim === "ciclo" ? 1e6 : 0))); if (!p) break; g[ok ? "lineTo" : "moveTo"](p.x, p.y); ok = true; }
        g.strokeStyle = k ? "rgba(255,255,255,.92)" : "rgba(255,122,53,.5)"; g.lineWidth = c * (k ? 0.05 : 0.17); g.setLineDash(k ? [c * 0.1, c * 0.12] : []); g.stroke();
      }
      g.setLineDash([]);
    }
  }

  peixinho() {
    if (this.calmo) return;
    const { w, h, m, t } = this, d = m * 0.5, P = 2 * (w + h - 4 * d), s = ((t * 16) % P + P) % P, a = w - 2 * d, b = h - 2 * d;
    const [x, y, r] = s < a ? [d + s, d, 1] : s < a + b ? [w - d, d + s - a, 2] : s < 2 * a + b ? [w - d - (s - a - b), h - d, 3] : [d, h - d - (s - 2 * a - b), 0];
    this.sprite(img.peixe, x, y, this.c * 0.36, r * Math.PI / 2 + Math.sin(t * 6) * 0.12, 0.9, true);
  }
}
