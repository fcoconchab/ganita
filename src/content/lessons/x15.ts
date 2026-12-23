import type { Lesson } from "./types";

export const x15Lesson: Lesson = {
  id: "x15",
  techniqueId: "mul.x15-y-x1-5",
  path: "nucleo",
  icon: "×15",
  title: "×15 y ×1,5",
  subtitle: "El número y su mitad",
  minutes: 5,
  targetMs: 5000,
  steps: [
    {
      type: "hook",
      title: "46 × 15: 460 y su mitad",
      body: "Multiplica por 10 y súmale la mitad de eso: 460 + 230 = 690.",
      visual: "x15-hook",
    },
    {
      type: "why",
      title: "Por qué funciona",
      body: "15 es 10 + 5, y 5 es la mitad de 10. Entonces el segundo pedazo no se calcula: es la mitad del primero.",
      visual: "x15-why",
    },
    {
      type: "rule",
      title: "×1,5 es más corto todavía",
      body: "84 × 1,5 es 84 y su mitad: 84 + 42 = 126. Y el 15% sale igual, corriendo la coma: 15% de 46 = 6,9.",
      visual: "x15-rule",
    },
    {
      type: "guided",
      title: "Tu turno, con ayuda",
      body: "La guía muestra el primer pedazo. Súmale su mitad y escribe el total.",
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
