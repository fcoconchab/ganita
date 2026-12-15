import type { Lesson } from "./types";

export const complementLesson: Lesson = {
  id: "complemento",
  techniqueId: "sum.complemento-todos-de-9-el-ultimo-de-10",
  path: "vedico",
  icon: "9|10",
  title: "Complemento",
  subtitle: "Todos de 9 y el último de 10",
  minutes: 5,
  targetMs: 5000,
  steps: [
    {
      type: "hook",
      title: "1.000 − 384 sin pedir prestado",
      body: "Cada cifra se resta de 9, y la última de 10: 9 − 3 = 6, 9 − 8 = 1 y 10 − 4 = 6. Resultado: 616.",
      visual: "cmp-hook",
    },
    {
      type: "why",
      title: "Por qué funciona",
      body: "1.000 es 999 más 1. Restar de 999 nunca pide prestado, porque ninguna cifra pasa de 9: 999 − 384 = 615. El 1 que faltaba se suma al final: 615 + 1 = 616. Eso es el 10 de la última cifra.",
      visual: "cmp-why",
    },
    {
      type: "rule",
      title: "Ceros al final, y el vuelto",
      body: "Si el número termina en 0, el último de 10 es la última cifra que no es cero, y los ceros quedan: 1.000 − 470 = 530. Con 10.000 es igual, con una cifra más: pagas $3.740 con $10.000 y el vuelto es 10.000 − 3.740 = 6.260.",
      visual: "cmp-rule",
    },
    {
      type: "guided",
      title: "Tu turno, con ayuda",
      body: "La guía muestra cada resta. Escribe el resultado completo.",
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
      targetMs: 6000,
    },
  ],
};
