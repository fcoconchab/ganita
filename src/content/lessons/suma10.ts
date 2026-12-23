import type { Lesson } from "./types";

export const suma10Lesson: Lesson = {
  id: "suma10",
  techniqueId: "mul.decenas-iguales-unidades-que-suman-10",
  path: "vedico",
  icon: "4|4",
  title: "Mismas decenas, suman 10",
  subtitle: "43 × 47 en dos tablas",
  minutes: 6,
  targetMs: 5000,
  steps: [
    {
      type: "hook",
      title: "43 × 47 en dos tablas",
      body: "Mismas decenas, y 3 + 7 = 10. A la izquierda, 4 por el que sigue: 4 × 5 = 20. A la derecha, 3 × 7 = 21. Pega: 2.021.",
      visual: "suma10-hook",
    },
    {
      type: "why",
      title: "Por qué funciona",
      body: "Parte el rectángulo de 47 × 43 y mueve la franja de abajo al costado. Como 7 y 3 suman 10, el lado de 40 crece justo a 50: 40 × 50 = 2.000. Solo queda la esquina de 7 × 3 = 21.",
      visual: "suma10-why",
    },
    {
      type: "rule",
      title: "La derecha lleva dos cifras",
      body: "En 41 × 49, a la derecha va 1 × 9 = 9, escrito 09: 2.009. Y sirve con tres cifras: 112 × 118 es 11 × 12 = 132 y 2 × 8 = 16, o sea 13.216. Los cuadrados terminados en 5 son este mismo truco.",
      visual: "suma10-rule",
    },
    {
      type: "guided",
      title: "Tu turno, con ayuda",
      body: "La guía muestra las dos tablas. Escribe el resultado completo.",
      count: 4,
      hard: [false, false, true, true],
    },
    {
      type: "practice",
      title: "Ahora sin ayuda",
      body: "Ocho problemas mezclados, sin reloj. Si fallas, verás el camino.",
      count: 8,
    },
    {
      type: "boss",
      title: "El jefe",
      body: "Diez problemas con reloj. Necesitas 9 correctos para dominar la técnica.",
      count: 10,
      pass: 9,
      targetMs: 7000,
    },
  ],
};
