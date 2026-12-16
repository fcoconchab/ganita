import type { Lesson } from "./types";

export const dsqLesson: Lesson = {
  id: "dsq",
  techniqueId: "mul.diferencia-de-cuadrados",
  path: "vedico",
  icon: "a²",
  title: "Diferencia de cuadrados",
  subtitle: "Dos números a la misma distancia de un centro",
  minutes: 8,
  targetMs: 6000,
  steps: [
    {
      type: "hook",
      title: "47 × 53 con un cuadrado",
      body: "47 y 53 están a 3 de 50. Eleva el centro al cuadrado y resta la distancia al cuadrado: 2.500 − 9 = 2.491.",
      visual: "dsq-hook",
    },
    {
      type: "why",
      title: "Por qué funciona",
      body: "El rectángulo de 47 × 53 tiene una franja de 47 × 3 que sobresale de 50. Gírala y pégala al costado: casi armas un cuadrado de 50 × 50. Solo le falta una esquina de 3 × 3. Por eso 47 × 53 = 2.500 − 9.",
      visual: "dsq-area",
    },
    {
      type: "rule",
      title: "Centros en 5 y en 100",
      body: "El centro es la mitad de la suma. 63 × 67 tiene centro 65, y 65² sale con la lección de los terminados en 5: 4.225 − 4 = 4.221. Con centro 100 resuelves un número bajo 100 por otro sobre 100: 97 × 103 = 10.000 − 9 = 9.991.",
      visual: "dsq-rule",
    },
    {
      type: "guided",
      title: "Tu turno, con ayuda",
      body: "La guía muestra el centro y los dos cuadrados. Escribe el resultado completo.",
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
      targetMs: 8000,
    },
  ],
};
