import type { Lesson } from "./types";

export const div5Lesson: Lesson = {
  id: "div5",
  techniqueId: "div.5-25-125",
  path: "nucleo",
  icon: "÷5",
  title: "÷5, ÷25, ÷125",
  subtitle: "Dividir multiplicando por 2, 4 u 8",
  minutes: 6,
  targetMs: 6000,
  steps: [
    {
      type: "hook",
      title: "632 ÷ 5 sin dividir",
      body: "Dobla el número y corre la coma un lugar: 632 × 2 = 1.264, y queda 126,4.",
      visual: "div5-hook",
    },
    {
      type: "why",
      title: "Por qué funciona",
      body: "En cada 10 caben dos 5. Si cambias 13 billetes de 10 por billetes de 5, terminas con el doble de billetes: 130 ÷ 5 = 26. Dividir por 5 es contar de a 10 y doblar.",
      visual: "div5-why",
    },
    {
      type: "rule",
      title: "÷25 y ÷125",
      body: "En 100 caben cuatro 25: multiplica por 4 y corre la coma dos lugares. 430 ÷ 25 = 17,2, porque 430 × 4 = 1.720. En 1.000 caben ocho 125: multiplica por 8 y corre tres. 440 ÷ 125 = 3,52, porque 440 × 8 = 3.520.",
      visual: "div5-rule",
    },
    {
      type: "guided",
      title: "Tu turno, con ayuda",
      body: "La guía muestra por cuánto multiplicar y cuánto corre la coma. Escribe el resultado completo.",
      count: 4,
      hard: [false, false, true, true],
    },
    {
      type: "practice",
      title: "Ahora sin ayuda",
      body: "Ocho divisiones mezcladas, sin reloj. Usa la tecla de coma si hace falta.",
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
