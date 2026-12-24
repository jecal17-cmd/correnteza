// O que se mexe na tela inicial da Correnteza: a espuma do redemoinho, as correntes e os peixes. Coordenadas do cenário (900 × 1600).
import { noCaminho, sprite } from "./abertura.js";
import { sorteio } from "./quadro.js";
import { img } from "./visual.js";

const CORRENTES = [
  [[400, 720], [350, 800], [215, 880], [165, 960], [170, 1080], [235, 1230], [330, 1370], [470, 1440], [620, 1470]],
  [[500, 830], [470, 960], [440, 1090], [455, 1220], [520, 1350], [640, 1420]],
  [[790, 640], [690, 720], [640, 840], [560, 930], [480, 1010]],
];
const CENTRO = [640, 1262];
const r = sorteio(31), ESPUMA = Array.from({ length: 26 }, () => [r() * 6.28, r(), 0.35 + r() * 0.5, 3 + r() * 4]);

export function cena(g, t) {
  g.lineCap = "round";
  // peixes no trecho calmo, por baixo da água
  [[330, 0, 46, 0.5], [470, 610, 34, 0.36], [215, 980, 40, 0.42]].forEach(([y, atraso, vel, alfa], i) => {
    const s = (t * vel + atraso) % 1300, ida = i !== 1, x = ida ? s - 200 : 1100 - s;
    sprite(g, img.peixe, x, y + Math.sin(t * 0.7 + i * 2) * 22, 54, (ida ? 1 : -1) * Math.PI / 2 + Math.sin(t * 6 + i) * 0.14, alfa);
  });
  // bolhas de espuma descem as correntes
  CORRENTES.forEach((rio, q) => {
    for (let i = 0; i < 18; i++) {
      const s = (i / 18 + t * 0.05 + q * 0.03) % 1, [x, y, a] = noCaminho(rio, s), d = Math.sin(i * 2.7 + q + t * 0.5) * 24, raio = 3 + (i % 4) * 1.7;
      g.fillStyle = `rgba(255,255,255,${0.9 * Math.min(1, 4 * s, 4 * (1 - s))})`;
      g.beginPath(); g.ellipse(x - Math.sin(a) * d, y + Math.cos(a) * d, raio * 1.35, raio, a, 0, 7); g.fill();
    }
  });
  // espuma que gira para o centro do redemoinho
  for (const [ini, fase, vel, larg] of ESPUMA) {
    const s = (fase + t * 0.07 * vel * 2) % 1, raio = 18 + 215 * (1 - s) ** 1.25, a = ini - t * 0.35 - 5.2 * s;
    g.strokeStyle = `rgba(255,255,255,${0.75 * Math.min(1, s * 5) * Math.min(1, (1 - s) * 4)})`; g.lineWidth = larg * (0.5 + 0.5 * (1 - s));
    g.beginPath(); g.arc(CENTRO[0], CENTRO[1], raio, a, a + 0.42 + s * 0.3); g.stroke();
  }
}
