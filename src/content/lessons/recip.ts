import type { Lesson } from "./types";

export const recipLesson: Lesson = {
  id: "recip",
  techniqueId: "fun.reciprocos-1-2-a-1-20",
  path: "nucleo",
  icon: "1/n",
  title: "De 1/11 a 1/19",
  subtitle: "La mitad de uno que ya sabes",
  minutes: 7,
  targetMs: 9000,
  steps: [
    {
      type: "hook",
      title: "1/16 es la mitad de 1/8",
      body: "Ya sabes que 1/8 = 12,5%. La mitad es 6,25%, y eso es 1/16. Entonces dividir por 16 es sacar 6,25%, y 5/16 son 5 veces eso: 31,25%.",
      visual: "recip-hook",
    },
    {
      type: "why",
      title: "Si no tiene mitad, acércate a 100",
      body: "¿Cuánto es 1/17? Diecisiete pedazos de 6 llegan a 102: te pasas en 2. Achica el 6 en 2% y queda 6 − 0,12 = 5,88. Es 1/17 en %.",
      visual: "recip-why",
    },
    {
      type: "rule",
      title: "Cuatro mitades, cuatro vecinos y un tercio",
      body: "Mitades: 12, 14, 16 y 18. Vecinos de 100: 11 × 9 = 99, 13 × 8 = 104, 17 × 6 = 102 y 19 × 5 = 95. Corrige en el % que falte o sobre. Y 1/15 es un tercio de 20%: 6,67%.",
      visual: "recip-rule",
    },
    {
      type: "guided",
      title: "Tu turno, con ayuda",
      body: "La guía muestra de dónde sale el pedazo. Escribe el % y toca Listo.",
      count: 4,
      hard: [false, false, true, true],
    },
    {
      type: "practice",
      title: "Ahora sin ayuda",
      body: "Ocho fracciones mezcladas, sin reloj. Primero un pedazo, después cuántos.",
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
