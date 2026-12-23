import type { Lesson } from "./types";

export const doblarLesson: Lesson = {
  id: "doblar",
  techniqueId: "mul.doblar-y-dividir",
  path: "nucleo",
  icon: "2·½",
  title: "Doblar y dividir",
  subtitle: "Uno al doble, el otro a la mitad",
  minutes: 6,
  targetMs: 5000,
  steps: [
    {
      type: "hook",
      title: "35 × 14 es 70 × 7",
      body: "Dobla el que termina en 5 y saca la mitad del otro. 70 × 7 = 490, y eso es una tabla.",
      visual: "doblar-hook",
    },
    {
      type: "why",
      title: "Por qué funciona",
      body: "Corta el rectángulo de 35 × 14 por la mitad y pega un pedazo al lado del otro. Mide 70 por 7 y tiene la misma superficie: no se perdió nada.",
      visual: "doblar-why",
    },
    {
      type: "rule",
      title: "Si sirve, repite",
      body: "35 × 24 = 70 × 12 = 140 × 6 = 840. Sigue mientras el segundo sea par y se ponga más fácil. Conviene cuando uno termina en 5 y el otro es par.",
      visual: "doblar-rule",
    },
    {
      type: "guided",
      title: "Tu turno, con ayuda",
      body: "La guía muestra la primera vuelta. Escribe el resultado completo.",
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
