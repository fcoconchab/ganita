import type { Lesson } from "./types";

export const diviLesson: Lesson = {
  id: "divi",
  techniqueId: "div.reglas-de-divisibilidad",
  path: "nucleo",
  icon: "÷?",
  title: "¿Divide justo?",
  subtitle: "Mira las cifras antes de dividir",
  minutes: 6,
  targetMs: 9000,
  steps: [
    {
      type: "hook",
      title: "¿711 se divide justo por 9?",
      body: "Suma las cifras: 7 + 1 + 1 = 9. Como 9 está en la tabla del 9, sí: 711 ÷ 9 = 79. Sirve para simplificar fracciones y repartir sin decimales.",
      visual: "divi-hook",
    },
    {
      type: "why",
      title: "Se van los nueves",
      body: "700 son 7 veces 99 y sobran 7. 10 es 9 y sobra 1. Si quitas todos los nueves justos, solo quedan las cifras: 7 + 1 + 1. Con el 3 pasa lo mismo.",
      visual: "divi-why",
    },
    {
      type: "rule",
      title: "El final o la suma",
      body: "Por 4 mira las dos últimas cifras y por 8, las tres. Por 6, par y también por 3. Por 11, suma de a dos cifras: 1.848 da 18 + 48 = 66. Por 7, bajo mil: 371 da 2 × 3 + 71 = 77.",
      visual: "divi-rule",
    },
    {
      type: "guided",
      title: "Tu turno, con ayuda",
      body: "La guía muestra la prueba del que sí divide. Toca tu respuesta.",
      count: 4,
      hard: [false, false, true, true],
    },
    {
      type: "practice",
      title: "Ahora sin ayuda",
      body: "Ocho números, sin reloj. Uno solo de los tres divide justo.",
      count: 8,
    },
    {
      type: "boss",
      title: "El jefe",
      body: "Diez problemas con reloj. Necesitas 9 correctos para dominar la técnica.",
      count: 10,
      pass: 9,
      targetMs: 11000,
    },
  ],
};
