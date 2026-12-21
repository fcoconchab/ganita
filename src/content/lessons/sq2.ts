import type { Lesson } from "./types";

export const sq2Lesson: Lesson = {
  id: "sq2",
  techniqueId: "pot.arriba-abajo-n-d-n-d-d",
  path: "benjamin",
  icon: "48²",
  title: "Cuadrados de 2 cifras",
  subtitle: "Sube a la decena, baja lo mismo y suma la sobra al cuadrado",
  minutes: 7,
  targetMs: 6000,
  steps: [
    {
      type: "hook",
      title: "48² sin multiplicar 48 × 48",
      body: "48 está a 2 de 50. Sube a 50, baja lo mismo hasta 46 y multiplica: 50 × 46 = 2.300. Suma 2 × 2 = 4: 2.304.",
      visual: "sq2-hook",
    },
    {
      type: "why",
      title: "Por qué funciona",
      body: "Del cuadrado de 48 de lado, corta una franja de 2 abajo y pégala al costado. Queda un rectángulo de 50 × 46, más una esquina de 2 × 2 que sobresale. Por eso 48² = 50 × 46 + 4.",
      visual: "sq2-area",
    },
    {
      type: "rule",
      title: "Se baja o se sube",
      body: "Terminado en 1, 2, 3 o 4, baja a la decena: 64² = 60 × 68 + 16 = 4.096. Terminado en 6, 7, 8 o 9, sube: 87² = 90 × 84 + 9 = 7.569. Los terminados en 5 ya los sabes: 6 × 7 y pega 25.",
      visual: "sq2-rule",
    },
    {
      type: "guided",
      title: "Tu turno, con ayuda",
      body: "La guía muestra a qué decena vas y el otro número. Escribe el resultado.",
      count: 4,
      hard: [false, false, true, true],
    },
    {
      type: "practice",
      title: "Ahora sin ayuda",
      body: "Ocho cuadrados mezclados, sin reloj. Si fallas, verás el camino.",
      count: 8,
    },
    {
      type: "boss",
      title: "El jefe",
      body: "Diez cuadrados con reloj. Necesitas 9 correctos para dominar la técnica.",
      count: 10,
      pass: 9,
      targetMs: 8000,
    },
  ],
};
