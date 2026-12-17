import type { Lesson } from "./types";

// Hito 3b·4, Valorar. Las cuentas de los textos se verifican en tests/lessons.test.ts.
export const presenteLesson: Lesson = {
  id: "presente",
  techniqueId: "fin.factores-de-descuento-ancla",
  path: "banquero",
  icon: "1,1ⁿ",
  title: "Traer al presente",
  subtitle: "× el factor ancla del 10%",
  minutes: 6,
  targetMs: 8000,
  steps: [
    {
      type: "hook",
      title: "$1.000 en 5 años valen hoy 620",
      body: "Al 10% anual, 1,1 elevado a 5 da 1,61: la plata de hoy crece 61% en 5 años. Al revés, $1.000 que llegan en 5 años valen hoy 1.000 × 0,62 = 620. El exacto es 620,92.",
      visual: "presente-hook",
    },
    {
      type: "why",
      title: "Cada año de espera divide por 1,1",
      body: "Un año antes, 1.000 valía 1.000 ÷ 1,1, que es 909. Dos años antes, 826. Cada año de espera le quita lo que habría rendido al 10%. Dividir cinco veces por 1,1 cansa; el factor ancla lo hace de una.",
      visual: "presente-why",
    },
    {
      type: "rule",
      title: "Seis anclas y una suma",
      body: "Al 10%: 1 año 0,91 · 2 años 0,83 · 3 años 0,75 · 5 años 0,62 · 7 años 0,51 · 10 años 0,39. A los 7 años vale la mitad: es la regla del 72 al revés. Si llega lo mismo cada año, suma los factores: 100 al año por 5 años valen hoy 100 × 3,79 = 379.",
      visual: "presente-rule",
    },
    {
      type: "guided",
      title: "Tu turno, con ayuda",
      body: "La guía muestra el factor. Multiplica y toca Listo; vale con 2% de margen.",
      count: 4,
      hard: [false, false, true, true],
    },
    {
      type: "practice",
      title: "Ahora sin ayuda",
      body: "Ocho problemas sin reloj: un pago en n años o un flujo parejo, siempre al 10%.",
      count: 8,
    },
    {
      type: "boss",
      title: "El jefe",
      body: "Diez problemas con reloj. Necesitas 9 correctos para dominar la técnica.",
      count: 10,
      pass: 9,
      targetMs: 10000,
    },
  ],
};
