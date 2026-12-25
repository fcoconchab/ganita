import type { Lesson } from "./types";

export const mismaLesson: Lesson = {
  id: "misma",
  techniqueId: "mul.decenas-iguales-caso-general",
  path: "estimador",
  icon: "6_",
  title: "Mismas decenas",
  subtitle: "61 × 68 es 69 × 60 y 8 más",
  minutes: 6,
  targetMs: 9000,
  steps: [
    {
      type: "hook",
      title: "61 × 68: pasa el 8",
      body: "Pásale el 8 al 61 y quedan 69 y 60: 69 × 60 = 4.140. Falta multiplicar las unidades: 1 × 8 = 8. Total: 4.148.",
      visual: "misma-hook",
    },
    {
      type: "why",
      title: "La franja cambia de lado",
      body: "El rectángulo de 61 × 68 tiene abajo una franja de 60 × 8. Ponla al costado y queda uno de 69 × 60. Solo sobra la esquina de 1 × 8.",
      visual: "misma-why",
    },
    {
      type: "rule",
      title: "Del 11 al 99",
      body: "17 × 14: 17 + 4 = 21, por 10 son 210, más 7 × 4 = 28: 238. Cuando las unidades suman 10 llegas a la decena que sigue: 43 × 47 es 50 × 40 más 21.",
      visual: "misma-rule",
    },
    {
      type: "guided",
      title: "Tu turno, con ayuda",
      body: "La guía muestra la suma, la decena y las unidades.",
      count: 4,
      hard: [false, false, true, true],
    },
    {
      type: "practice",
      title: "Ahora sin ayuda",
      body: "Ocho problemas mezclados, sin reloj. Suma, multiplica por la decena y agrega las unidades.",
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
