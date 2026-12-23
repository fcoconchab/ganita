import type { Lesson } from "./types";

export const cua50Lesson: Lesson = {
  id: "cua50",
  techniqueId: "pot.cuadrados-cerca-de-50",
  path: "vedico",
  icon: "50²",
  title: "Cuadrados cerca de 50",
  subtitle: "53² es 28 | 09",
  minutes: 6,
  targetMs: 6000,
  steps: [
    {
      type: "hook",
      title: "53² en dos mitades",
      body: "53 es 50 y 3 más. A la izquierda, 25 + 3 = 28. A la derecha, 3 × 3 = 09, siempre en dos cifras. Júntalas: 2.809.",
      visual: "cua50-hook",
    },
    {
      type: "why",
      title: "Dos franjas hacen centenas justas",
      body: "50 × 50 son 25 centenas. Al crecer 3 agregas dos franjas de 50 × 3 = 150, que juntas son 3 centenas. La esquina de 3 × 3 es la derecha.",
      visual: "cua50-why",
    },
    {
      type: "rule",
      title: "Bajo 50 se resta, y con 500 es igual",
      body: "47²: 25 − 3 = 22 y 3 × 3 = 09: 2.209. Cerca de 500 partes de 250 y la derecha lleva tres cifras: 512² es 262 | 144, o sea 262.144.",
      visual: "cua50-rule",
    },
    {
      type: "guided",
      title: "Tu turno, con ayuda",
      body: "La guía muestra la izquierda y la derecha. Escribe el resultado completo.",
      count: 4,
      hard: [false, false, true, true],
    },
    {
      type: "practice",
      title: "Ahora sin ayuda",
      body: "Ocho cuadrados mezclados, sin reloj. Con 500, la derecha lleva tres cifras.",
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
